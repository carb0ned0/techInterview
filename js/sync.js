"use strict";
// Sync across devices with a secret sync code. No account, no sign-in.
//
// The code never leaves the device. From it the browser derives
//   - an id:  SHA-256("tic-id:" + code), the only name the server sees, and
//   - a key:  PBKDF2(code) -> AES-GCM-256, which encrypts the progress before upload.
// The server (sync/worker.js, a free Cloudflare Worker) stores unreadable blobs keyed by id.
//
// After deploying sync/ (see sync/README.md), put the Worker's address here and push.
const SYNC_URL = "https://tic-sync.carbonedo.workers.dev";

const SYNC = (() => {
  const ALPHA = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // 32 symbols, no 0/O or 1/I
  const LEN = 20;                                   // 20 x 5 bits = 100 bits
  const enc = new TextEncoder(), dec = new TextDecoder();
  const subtle = () => (globalThis.crypto && crypto.subtle) || null;
  const url = () => String((typeof window !== "undefined" && window.TIC_SYNC_URL) || SYNC_URL || "").replace(/\/+$/, "");

  // ---------- the code ----------
  function genCode() {
    const b = crypto.getRandomValues(new Uint8Array(LEN));
    return Array.from(b, x => ALPHA[x & 31]).join("");
  }
  function normalize(s) {
    const c = String(s || "").toUpperCase().replace(/[\s\-_.]/g, "");
    if (c.length !== LEN || [...c].some(ch => !ALPHA.includes(ch))) return null;
    return c;
  }
  const pretty = c => c.match(/.{1,4}/g).join("-");

  // ---------- crypto ----------
  const hex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, "0")).join("");
  async function idOf(code) { return hex(await subtle().digest("SHA-256", enc.encode("tic-id:" + code))); }
  async function keyOf(code) {
    const base = await subtle().importKey("raw", enc.encode(code), "PBKDF2", false, ["deriveKey"]);
    return subtle().deriveKey({ name: "PBKDF2", salt: enc.encode("tic-sync-v1"), iterations: 200000, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function pipe(bytes, Stream) {
    const s = new Blob([bytes]).stream().pipeThrough(new Stream("gzip"));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  // blob = [flags(1)] [iv(12)] [AES-GCM ciphertext]; flags bit 0 = gzip. The flags byte is authenticated too.
  async function seal(key, obj) {
    let body = enc.encode(JSON.stringify(obj)), flags = 0;
    if (typeof CompressionStream === "function") { body = await pipe(body, CompressionStream); flags = 1; }
    const iv = crypto.getRandomValues(new Uint8Array(12)), head = new Uint8Array([flags]);
    const ct = new Uint8Array(await subtle().encrypt({ name: "AES-GCM", iv, additionalData: head }, key, body));
    const out = new Uint8Array(13 + ct.length); out[0] = flags; out.set(iv, 1); out.set(ct, 13);
    return out;
  }
  async function unseal(key, blob) {
    const b = new Uint8Array(blob);
    if (b.length < 29) throw new Error("damaged data");
    const flags = b[0];
    let body = new Uint8Array(await subtle().decrypt({ name: "AES-GCM", iv: b.slice(1, 13), additionalData: b.slice(0, 1) }, key, b.slice(13)));
    if (flags & 1) {
      if (typeof DecompressionStream !== "function") throw new Error("this browser can't read compressed data; update it");
      body = await pipe(body, DecompressionStream);
    }
    return JSON.parse(dec.decode(body));
  }

  // ---------- state (device-only, never synced) ----------
  const st = () => (typeof store !== "undefined" && store.local("_sync")) || null;
  const save = v => store.local("_sync", v);
  let keyCache = null; // {code, id, key}
  async function creds(code) {
    if (keyCache && keyCache.code === code) return keyCache;
    keyCache = { code, id: await idOf(code), key: await keyOf(code) };
    return keyCache;
  }
  const snapshot = () => {
    const ex = store.exportAll(), stamps = store.stamps(), ts = {};
    for (const k of Object.keys(ex.data)) ts[k] = stamps[k] || 0;
    return { app: "techinterview", v: 1, data: ex.data, ts };
  };
  const same = (a, b) => { const ka = Object.keys(a); if (ka.length !== Object.keys(b).length) return false; return ka.every(k => a[k] === b[k]); };

  // ---------- network ----------
  async function get(id) {
    const r = await fetch(url() + "/v1/" + id, { cache: "no-store" });
    if (r.status === 404) return { version: "0", blob: null };
    if (!r.ok) throw new Error("server said " + r.status);
    return { version: r.headers.get("X-Version") || "0", blob: await r.arrayBuffer() };
  }
  async function put(id, version, blob, keepalive) {
    return fetch(url() + "/v1/" + id, { method: "PUT", body: blob, keepalive: !!keepalive && blob.length < 60000,
      headers: { "Content-Type": "application/octet-stream", "If-Match": version } });
  }

  // One round: pull, merge, push if this device has anything the server doesn't. Retries on a write race.
  let running = null, timer = null, dirty = false, listeners = [], seq = 0;
  // Automatic mode is thrifty: upload a while after the last change, and only check the server
  // when the app comes back if the last sync is older than FRESH.
  const AUTO_DELAY = 120000, FRESH = 5 * 60000;
  const isAuto = () => { const s = st(); return !!s && s.mode !== "manual"; };
  const stale = () => { const s = st(); return !s || !s.last || Date.now() - s.last > FRESH; };
  const emit = () => listeners.forEach(f => { try { f(); } catch (e) { /* ignore */ } });
  function now(opts) {
    if (running) { dirty = true; return running; }
    running = (async () => {
      const s = st(); if (!s || !s.code || !url() || !subtle()) return { ok: false, why: "off" };
      const c = await creds(s.code), seq0 = seq;
      const done = (extra) => { const cur = st() || {}; save(Object.assign(cur, extra, seq === seq0 ? { pend: 0 } : {})); };
      for (let attempt = 0; attempt < 4; attempt++) {
        const remote = await get(c.id);
        let rdata = null;
        if (remote.blob) {
          const doc = await unseal(c.key, remote.blob);
          if (!doc || doc.app !== "techinterview" || typeof doc.data !== "object") throw new Error("damaged data");
          rdata = doc.data;
          store.mergeRemote(doc.data, doc.ts);
        }
        const snap = snapshot();
        if (rdata && same(rdata, snap.data)) { done({ last: Date.now(), version: remote.version, err: "" }); return { ok: true, pushed: false }; }
        const res = await put(c.id, remote.version, await seal(c.key, snap), opts && opts.keepalive);
        if (res.status === 409) continue; // another device wrote in between: pull again
        if (!res.ok) throw new Error(res.status === 413 ? "your progress is too large to sync" : "server said " + res.status);
        const j = await res.json().catch(() => ({}));
        done({ last: Date.now(), version: String(j.version || ""), err: "" });
        return { ok: true, pushed: true };
      }
      throw new Error("too many devices writing at once; try again");
    })().catch(e => {
      const s = st(); if (s) save(Object.assign(s, { err: navigator.onLine === false ? "offline" : String(e.message || e) }));
      return { ok: false, why: String(e.message || e) };
    }).finally(() => {
      running = null; emit();
      if (dirty) { dirty = false; if (isAuto()) later(2000); }
    });
    emit();
    return running;
  }
  function later(ms) { clearTimeout(timer); timer = setTimeout(() => now(), ms); }

  // ---------- turning it on and off ----------
  async function turnOn() {
    const code = genCode();
    save({ code, on: Date.now(), mode: "auto" });
    const r = await now();
    if (!r.ok) { save(null); keyCache = null; throw new Error(r.why); }
    return code;
  }
  async function join(input) {
    const code = normalize(input);
    if (!code) throw new Error("That isn't a sync code. It has 20 letters and digits, like K7QM-2XPA-9RTD-4HCW-MZ3N.");
    const c = await creds(code), remote = await get(c.id);
    if (!remote.blob) throw new Error("No progress is saved under this code. Check it for typos.");
    await unseal(c.key, remote.blob); // proves the code is right before saving it
    save({ code, on: Date.now(), mode: "auto" });
    const r = await now();
    if (!r.ok) throw new Error(r.why);
  }
  async function forget(alsoServer) {
    const s = st();
    if (alsoServer && s && s.code) {
      const c = await creds(s.code);
      const r = await fetch(url() + "/v1/" + c.id, { method: "DELETE" });
      if (!r.ok && r.status !== 404) throw new Error("server said " + r.status);
    }
    save(null); keyCache = null; emit();
  }

  // ---------- automatic syncing ----------
  let started = false;
  function start() {
    if (started || typeof window === "undefined" || window.top !== window) return;
    started = true;
    store.onSet(() => {
      const s = st(); if (!s) return;
      seq++;
      if (!s.pend) { s.pend = Date.now(); save(s); emit(); }
      if (isAuto()) later(AUTO_DELAY);
    });
    document.addEventListener("visibilitychange", () => {
      if (!isAuto()) return;
      if (document.visibilityState === "visible") { if (stale()) later(300); }
      else if (st().pend) { clearTimeout(timer); timer = null; now({ keepalive: true }); }
    });
    window.addEventListener("online", () => { if (isAuto() && st().pend) later(500); });
    if (isAuto() && (stale() || st().pend)) later(600);
  }
  // "auto" (default) or "manual": manual never talks to the server unless asked.
  function setMode(m) {
    const s = st(); if (!s) return;
    s.mode = m === "manual" ? "manual" : "auto"; save(s);
    clearTimeout(timer); timer = null;
    if (s.mode === "auto" && s.pend) later(1500);
    emit();
  }
  const onChange = fn => { listeners.push(fn); };
  const pending = () => { const s = st(); return !!(s && s.pend); };
  // Before an update reload: finish any pending upload.
  function flush() { if (!st()) return Promise.resolve(); clearTimeout(timer); timer = null; return now({ keepalive: true }); }

  // ---------- Settings › Data & app ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ago = t => { if (!t) return "never"; const s = Math.round((Date.now() - t) / 1000); if (s < 45) return "just now"; const m = Math.round(s / 60); if (m < 60) return m + " min ago"; const h = Math.round(m / 60); if (h < 36) return h + " h ago"; return new Date(t).toLocaleDateString(); };
  function mount(el) {
    if (!el) return;
    let mode = "", msg = "", shown = false, fresh = "", hold = false;
    const draw = () => {
      const s = st();
      if (typeof window !== "undefined" && window.top !== window) {
        el.innerHTML = `<p class="small">Inside Claude, your progress is saved to your Claude account. Sync codes are for the website and the installed app.</p>`; return;
      }
      if (!url()) {
        el.innerHTML = `<p class="small">Sync isn't set up on this copy of the course yet. Until then, use <b>Export</b> and <b>Import</b> below to move your progress.</p>`; return;
      }
      if (!subtle()) { el.innerHTML = `<p class="small">This browser can't encrypt data, so sync is off. Use Export and Import below.</p>`; return; }
      const note = msg ? `<p class="small sync-msg" role="status">${msg}</p>` : "";
      if (!s) {
        if (mode === "join") {
          el.innerHTML = `<div class="sync-join"><label class="small" for="sync-in">Your sync code</label><input id="sync-in" class="dinp" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX"><div class="acts" style="margin:6px 0 0"><button type="button" class="pri" id="sync-join-go">Connect</button><button type="button" id="sync-cancel">Cancel</button></div></div>${note}`;
          setTimeout(() => el.querySelector("#sync-in").focus(), 0);
        } else {
          el.innerHTML = `<div class="acts" style="margin:0"><button type="button" class="pri" id="sync-on">Turn on sync</button><button type="button" id="sync-have">I have a code</button></div><p class="small">Already using sync on another device? Choose <b>I have a code</b>.</p>${note}`;
        }
        return;
      }
      const code = pretty(s.code);
      const status = s.err ? `<span class="sync-bad">${Ic("warn")} Not synced: ${esc(s.err)}</span>` : `Last synced ${ago(s.last)}`;
      el.innerHTML = `${fresh ? `<div class="sync-warn" role="alert"><b>Write this code down or save it in your password manager.</b> It is the only key to your progress: anyone with it can see your progress, and nobody can recover it if you lose it.</div>` : ""}
        <div class="sync-code"><code id="sync-code">${shown || fresh ? code : code.slice(0, 4) + "-••••-••••-••••-••••"}</code>
        <button type="button" id="sync-show">${shown || fresh ? "Hide" : "Show"}</button><button type="button" id="sync-copy">Copy</button></div>
        <p class="small" id="sync-status">${status}${s.pend && !s.err ? ` · <span class="sync-pend">changes not synced yet</span>` : ""}</p>
        <div class="sync-mode" role="radiogroup" aria-label="When to sync">
          <button type="button" role="radio" id="sync-auto" aria-checked="${s.mode !== "manual"}">Automatic</button><button type="button" role="radio" id="sync-manual" aria-checked="${s.mode === "manual"}">Manual</button>
        </div>
        <p class="small">${s.mode === "manual" ? "Syncs only when you tap the sync icon " + Ic("sync") + " at the top or <b>Sync now</b>. Uses the least data." : "Syncs a couple of minutes after you make progress, and when you come back to the app."}</p>
        <div class="acts" style="margin:0"><button type="button" id="sync-now">Sync now</button><button type="button" id="sync-off">Turn off on this device</button><button type="button" class="danger" id="sync-del">Delete from server…</button></div>${note}`;
    };
    const busy = (b, label) => { const x = el.querySelector(b); if (x) { x.disabled = true; x.textContent = label; } };
    el.addEventListener("click", async e => {
      const b = e.target.closest("button"); if (!b) return;
      msg = "";
      try {
        if (b.id === "sync-have") { mode = "join"; }
        else if (b.id === "sync-cancel") { mode = ""; }
        else if (b.id === "sync-on") { busy("#sync-on", "Turning on…"); hold = true; try { await turnOn(); fresh = "1"; } finally { hold = false; } }
        else if (b.id === "sync-join-go") { busy("#sync-join-go", "Connecting…"); hold = true; try { await join(el.querySelector("#sync-in").value); } finally { hold = false; } mode = ""; msg = Ic("check")+" Connected. Your progress from the other device is here."; }
        else if (b.id === "sync-auto" || b.id === "sync-manual") { setMode(b.id === "sync-manual" ? "manual" : "auto"); }
        else if (b.id === "sync-show") { if (fresh) { fresh = ""; shown = false; } else shown = !shown; }
        else if (b.id === "sync-copy") { await navigator.clipboard.writeText(pretty(st().code)); msg = Ic("check")+" Code copied."; }
        else if (b.id === "sync-now") { busy("#sync-now", "Syncing…"); hold = true; let r; try { r = await now(); } finally { hold = false; } msg = r.ok ? Ic("check")+" Up to date." : ""; }
        else if (b.id === "sync-off") {
          if (!confirm("Stop syncing on this device? Your progress stays here, and stays on the server for your other devices. You'll need the code to turn it back on.")) return;
          await forget(false); fresh = ""; shown = false; msg = "Sync is off on this device.";
        }
        else if (b.id === "sync-del") {
          if (!confirm("Delete your synced progress from the server? Progress on each device stays on that device, but they stop syncing and this code stops working.")) return;
          await forget(true); fresh = ""; shown = false; msg = "Deleted from the server. Sync is off.";
        }
        else return;
      } catch (err) { msg = Ic("warn")+" " + esc(err.message || err); }
      draw();
    });
    el.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "sync-in") { e.preventDefault(); el.querySelector("#sync-join-go").click(); } });
    listeners.push(() => { if (!hold && !el.querySelector("#sync-in")) draw(); });
    draw();
  }

  return { start, now, flush, mount, turnOn, join, forget, setMode, onChange, pending, busy: () => !!running, state: st, _core: { genCode, normalize, pretty, idOf, keyOf, seal, unseal, ALPHA, LEN } };
})();
if (typeof window !== "undefined" && typeof store !== "undefined") SYNC.start();
