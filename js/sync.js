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
  const st = () => { const s = typeof store !== "undefined" && store.local("_sync"); return s && typeof s.code === "string" && s.code ? s : null; };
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
  // no answer: each browser says it in words of its own ("Failed to fetch", "Load failed"), the learner gets one plain sentence
  const ask = (id, o) => fetch(url() + "/v1/" + id, o).catch(() => { throw new Error(navigator.onLine === false ? "you seem to be offline" : "the sync server doesn't answer"); });
  async function get(id) {
    const r = await ask(id, { cache: "no-store" });
    if (r.status === 404) return { version: "0", blob: null };
    if (!r.ok) throw new Error("server said " + r.status);
    return { version: r.headers.get("X-Version") || "0", blob: await r.arrayBuffer() };
  }
  async function put(id, version, blob, keepalive) {
    return ask(id, { method: "PUT", body: blob, keepalive: !!keepalive && blob.length < 60000,
      headers: { "Content-Type": "application/octet-stream", "If-Match": version } });
  }

  // One round: pull, merge, push if this device has anything the server doesn't. Retries on a write race.
  let running = null, timer = null, dirty = false, ending = false, merged = false, listeners = [], seq = 0;
  // Automatic mode is thrifty: upload a while after the last change, and only check the server
  // when the app comes back if the last sync is older than FRESH.
  const AUTO_DELAY = 120000, FRESH = 5 * 60000;
  const isAuto = () => { const s = st(); return !!s && s.mode !== "manual"; };
  const stale = () => { const s = st(); return !s || !s.last || Date.now() - s.last > FRESH; };
  const emit = () => listeners.forEach(f => { try { f(); } catch (e) { /* ignore */ } });
  function now(opts) {
    if (running) { dirty = true; return running; }
    running = (async () => {
      const s = st(); if (!s || !url() || !subtle()) return { ok: false, why: "off" };
      const c = await creds(s.code), seq0 = seq;
      // Sync can be turned off while a round is under way, here or in another tab: the round then stops before it writes anything.
      const still = async p => { const r = await p, cur = st(); if (ending || !cur || cur.code !== s.code) throw new Error("off"); return r; };
      const done = (extra) => { const cur = st() || {}; save(Object.assign(cur, extra, seq === seq0 ? { pend: 0 } : {})); };
      for (let attempt = 0; attempt < 4; attempt++) {
        const remote = await still(get(c.id));
        let rdata = null;
        if (remote.blob) {
          const doc = await still(unseal(c.key, remote.blob));
          if (!doc || doc.app !== "techinterview" || typeof doc.data !== "object") throw new Error("damaged data");
          rdata = doc.data;
          store.mergeRemote(doc.data, doc.ts); merged = true;
        }
        const snap = snapshot();
        if (rdata && same(rdata, snap.data)) { done({ last: Date.now(), version: remote.version, err: "" }); return { ok: true, pushed: false }; }
        const res = await put(c.id, remote.version, await still(seal(c.key, snap)), opts && opts.keepalive);
        if (res.status === 409) continue; // another device wrote in between: pull again
        if (!res.ok) throw new Error(res.status === 413 ? "your progress is too large to sync" : "server said " + res.status);
        const j = await still(res.json().catch(() => ({})));
        done({ last: Date.now(), version: String(j.version || ""), err: "" });
        return { ok: true, pushed: true };
      }
      throw new Error("too many devices writing at once; try again");
    })().catch(e => {
      const s = st(), why = String(e.message || e); if (s && why !== "off") save(Object.assign(s, { err: navigator.onLine === false ? "offline" : why }));
      return { ok: false, why };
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
    await running; // a round for an earlier code has to end first
    save({ code, on: Date.now(), mode: "auto" });
    const r = await now();
    if (!r.ok) { if ((st() || {}).code === code) { save(null); keyCache = null; } throw new Error(r.why); }   // not the code that another tab made meanwhile
    return code;
  }
  // job.off: cancelled. job.on: this code is saved here by now, so whoever cancels has to turn sync off again
  async function join(input, job = {}) {
    const code = normalize(input);
    if (!code) throw new Error("That isn't a sync code. It has 20 letters and digits, like ABCD-EFGH-JKLM-NPQR-STUV.");
    const c = await creds(code), remote = await get(c.id);
    if (!remote.blob) throw new Error("No progress is saved under this code. Check it for typos.");
    await unseal(c.key, remote.blob); // proves the code is right before saving it
    await running;
    if (job.off) throw new Error("off"); // cancelled meanwhile: nothing has been taken over yet
    job.on = true; merged = false; save({ code, on: Date.now(), mode: "auto" });
    const r = await now();
    if (!r.ok) throw new Error(r.why);
  }
  async function forget(alsoServer) {
    const s = st();
    if (alsoServer && s) {
      const c = await creds(s.code);
      ending = true; // a round under way has to end first, or it would put the progress back
      try {
        await running;
        const r = await ask(c.id, { method: "DELETE" });
        if (!r.ok && r.status !== 404) throw new Error("server said " + r.status);
      } finally { ending = false; }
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
    window.addEventListener("storage", e => { if (e.key === "tic:_sync") emit(); }); // turned on or off, or synced, in another tab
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
  const ago = t => { if (!t) return "never"; const s = Math.round((Date.now() - t) / 1000); if (s < 45) return "just now"; const m = Math.round(s / 60); if (m < 60) return m + " min ago"; const h = Math.round(m / 60); if (h < 36) return h + " h ago"; return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); };
  function mount(el) {
    if (!el) return;
    el.innerHTML = `<div id="set-syncb"></div><p class="small sync-msg" role="status"></p>`;
    const box = el.firstChild, note = el.lastChild, q = id => id && el.querySelector("#" + id);
    // what a press leads to, when its button is gone afterwards: the keyboard goes on from there
    const NEXT = { "sync-on": "sync-copy", "sync-cancel": "sync-have", "sync-join-go": "sync-now", "sync-off": "sync-on", "sync-del": "sync-on" };
    let mode = "", msg = "", shown = false, fresh = "", hold = false, last = "", wrong = false, quiet = false, job = {};
    const view = s => {
      if (typeof window !== "undefined" && window.top !== window) return `<p class="small">Inside Claude, your progress is saved to your Claude account. Sync codes are for the website and the installed app.</p>`;
      if (!url()) return `<p class="small">Sync isn't set up on this copy of the course yet. Until then, use <b>Export</b> and <b>Import</b> below to move your progress.</p>`;
      if (!subtle()) return `<p class="small">This browser can't encrypt data, so sync is off. Use Export and Import below.</p>`;
      if (!s && mode === "join") return `<div class="sync-join"><label class="small" for="sync-in">Your sync code</label><div class="acts"><input id="sync-in" class="dinp" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX"><button type="button" class="go" id="sync-join-go">Connect</button><button type="button" id="sync-cancel">Cancel</button></div></div>`;
      if (!s) return `<div class="acts"><button type="button" class="${document.documentElement.hasAttribute("data-upd") ? "" : "go"}" id="sync-on">Turn on sync</button><button type="button" id="sync-have">I have a code</button></div><p class="small">Already using sync on another device? Choose <b class="nb">I have a code</b>.</p>`;
      const code = pretty(s.code), open = shown || fresh, run = !!running, when = "Last synced " + ago(s.last);
      return `${fresh ? `<div class="sync-warn" role="alert"><b>Write this code down or save it in your password manager.</b> It is the only key to your progress: anyone with it can see your progress, and nobody can recover it if you lose it.</div>` : ""}
        <div class="syncc${fresh ? " fresh" : ""}">
        <div class="srow"><div class="syncs">${run ? `<span class="spin"></span>` : s.err ? `<i class="sleaf bad">${Ic("warn")}</i>` : s.pend ? `<i class="sleaf wait">${Ic("clock")}</i>` : `<i class="sleaf">${Ic("check")}</i>`}
          <div class="sinfo"><b id="sync-status">${run ? "Syncing…" : s.err ? "Not synced: " + esc(s.err) : when}</b><span class="shelp">${run ? "This takes a few seconds." : s.err ? when + ". Your progress is safe on this device." : s.pend ? "There are changes that aren't synced yet." : "Everything on this device is synced."}</span></div></div>
          <button type="button" id="sync-now">${s.err ? "Try again" : "Sync now"}</button></div>
        <div class="srow scode"><div class="sinfo"><b>Your sync code</b><code id="sync-code">${(open ? code : code.slice(0, 4) + "-••••-••••-••••-••••").split("-").map(g => `<span>${esc(g)}</span>`).join("-")}</code></div>
          <div class="acts"><button type="button" id="sync-show">${open ? "Hide" : "Show"}</button><button type="button" id="sync-copy"${fresh ? ` class="go"` : ""}>Copy</button></div></div>
        <div class="srow opt"><div class="sinfo"><b>When to sync</b><span class="shelp"><span data-o="auto">A couple of minutes after you make progress, and when you come back to the app.</span><span data-o="manual">Only when you tap the sync icon ${Ic("sync")} at the top or <b>Sync now</b>. Uses the least data.</span></span></div>
          <div class="seg sync-mode" role="radiogroup" aria-label="When to sync"><button type="button" role="radio" id="sync-auto">Automatic</button><button type="button" role="radio" id="sync-manual">Manual</button></div></div>
        <div class="synco"><button type="button" id="sync-off">Turn off on this device</button><button type="button" class="danger" id="sync-del">Delete from server…</button></div></div>`;
    };
    const paintMode = () => { const s = st(), m = s && s.mode === "manual" ? "manual" : "auto";
      el.querySelectorAll(".sync-mode button").forEach(b => { const on = b.id === "sync-" + m; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; });
      el.querySelectorAll("[data-o]").forEach(x => x.classList.toggle("on", x.dataset.o === m)); };
    const draw = () => {
      const a = document.activeElement, id = el.contains(a) && a.id || last, typed = q("sync-in") && q("sync-in").value; last = "";
      box.innerHTML = view(st()); paintMode(); note.innerHTML = msg; note.classList.toggle("bad", wrong); note.classList.toggle("vh", quiet);
      const to = q("sync-in") || q(id) || q(NEXT[id]); if (id && to) to.focus({ preventScroll: true });
      if (typed && q("sync-in")) q("sync-in").value = typed;   // a typing mistake is corrected, not typed again
    };
    const busy = (b, label) => { const x = q(b); if (x) { x.disabled = true; x.innerHTML = `<span class="spin"></span>${label}`; } };
    el.addEventListener("click", async e => {
      const b = e.target.closest("button"); if (!b) return;
      msg = ""; wrong = quiet = false; last = b.id; hold = true;
      try {
        if (b.id === "sync-cancel") { mode = ""; job.off = true; if (job.on) { await forget(false); if (merged) msg = "Sync is off. The progress from the other device had arrived already, and it stays here."; } }   // also when the code was right and its progress is on its way: that round stops too
        else if (!q("sync-code") !== !st()) { mode = fresh = ""; shown = false; if (!st()) msg = "Sync is off on this device."; }   // turned on or off since this was drawn: only show what is
        else if (b.id === "sync-have") { mode = "join"; }
        else if (b.id === "sync-on") { busy("sync-on", "Turning on…"); await turnOn(); fresh = "1"; mode = ""; }
        else if (b.id === "sync-join-go") { busy("sync-join-go", "Connecting…"); const j = job = {}; await join(q("sync-in").value, j).catch(e => { throw j.off ? new Error("off") : e; }).finally(() => { j.on = false; }); mode = ""; msg = Ic("check")+" Connected. Your progress from the other device is here."; }
        else if (b.id === "sync-auto" || b.id === "sync-manual") { setMode(b.id === "sync-manual" ? "manual" : "auto"); paintMode(); return; }
        else if (b.id === "sync-show") { if (fresh) { fresh = ""; shown = false; } else shown = !shown; }
        else if (b.id === "sync-copy") { await navigator.clipboard.writeText(pretty(st().code)); msg = "Code copied."; quiet = true; }
        else if (b.id === "sync-now") { busy("sync-now", "Syncing…"); const r = await now(); msg = r.ok ? "Up to date." : ""; quiet = true; }
        else if (b.id === "sync-off") {
          if (!confirm("Stop syncing on this device? Your progress stays here, and stays on the server for your other devices. You'll need the code to turn it back on.")) return;
          await forget(false); fresh = ""; shown = false; msg = "Sync is off on this device.";
        }
        else if (b.id === "sync-del") {
          if (!confirm("Delete your synced progress from the server? Progress on each device stays on that device, but they stop syncing and this code stops working.")) return;
          await forget(true); fresh = ""; shown = false; msg = "Deleted from the server. Sync is off.";
        }
        else return;
      } catch (err) { const t = String(err.message || err);
        if (t === "off") { if (b.isConnected) { mode = ""; msg = st() ? "" : "Sync is off on this device."; draw(); } return; }   // turned off in another tab meanwhile. After Cancel the button is gone, and all is said
        msg = Ic("warn")+" " + esc(t[0].toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? "" : ".")); wrong = true; quiet = false; } finally { hold = false; }   // a reason that elsewhere follows "Couldn't sync:" stands alone here
      draw();
      const c = b.id === "sync-copy" && !wrong && q("sync-copy"); if (c) { c.innerHTML = Ic("check") + "Copied"; setTimeout(() => { c.textContent = "Copy"; }, 1600); }   // the button itself says that it worked
    });
    el.addEventListener("keydown", e => {
      if (e.key === "Enter" && e.target.id === "sync-in") { e.preventDefault(); q("sync-join-go").click(); }
      if (/^Arrow/.test(e.key) && e.target.matches("[role=radio]")) { e.preventDefault(); const b = q(e.target.id === "sync-auto" ? "sync-manual" : "sync-auto"); b.click(); b.focus(); }   // two radio buttons: an arrow key chooses the other one
    });
    listeners.push(() => { if (!hold && !q("sync-in")) { last = ""; draw(); } });
    draw();
  }

  return { start, now, flush, mount, turnOn, join, forget, setMode, onChange, pending, busy: () => !!running, state: st, _core: { genCode, normalize, pretty, idOf, keyOf, seal, unseal, ALPHA, LEN } };
})();
if (typeof window !== "undefined" && typeof store !== "undefined") SYNC.start();
