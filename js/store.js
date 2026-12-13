"use strict";
// Progress store.
// Layer 1: localStorage (always). Layer 2: per-person cloud storage when the page runs
// as a Claude artifact (claude.use("db")). Everything also exports/imports as JSON.
const store = (() => {
  const P = "tic:", OLD = "isprint:";
  let ls = null;
  try { localStorage.setItem(P + "__t", "1"); localStorage.removeItem(P + "__t"); ls = localStorage; } catch (e) { /* storage blocked */ }
  const mem = {};
  const raw = k => ls ? ls.getItem(P + k) : (k in mem ? mem[k] : null);
  const put = (k, v) => { if (ls) { try { ls.setItem(P + k, v); return; } catch (e) { /* quota */ } } mem[k] = v; };
  const del = k => { if (ls) ls.removeItem(P + k); delete mem[k]; };
  const keys = () => (ls ? Object.keys(ls).filter(k => k.startsWith(P)).map(k => k.slice(P.length)) : Object.keys(mem));
  const INTERNAL = new Set(["_ts", "_migrated"]);

  // one-time migration from the first version of the course
  if (ls && !raw("_migrated")) {
    for (const k of Object.keys(ls)) if (k.startsWith(OLD) && raw(k.slice(OLD.length)) == null) put(k.slice(OLD.length), ls.getItem(k));
    put("_migrated", "1");
  }
  const ts = () => { try { return JSON.parse(raw("_ts") || "{}"); } catch (e) { return {}; } };
  const touch = k => { const t = ts(); t[k] = Date.now(); put("_ts", JSON.stringify(t)); return t[k]; };

  const listeners = [];
  let remote = null; // {push(key, value, time)}

  const api = {
    persistent: !!ls,
    get(k, d) { try { const v = raw(k); if (v == null) return d; const p = JSON.parse(v); return p == null ? d : p; } catch (e) { return d; } },
    set(k, v) { const s = JSON.stringify(v); put(k, s); const t = touch(k); if (remote) remote.push(k, s, t); },
    remove(k) { del(k); },
    keys: () => keys().filter(k => !INTERNAL.has(k)),
    onChange(fn) { listeners.push(fn); },
    exportAll() {
      const data = {};
      for (const k of api.keys()) data[k] = raw(k);
      return { app: "techinterview", version: 1, exported: new Date().toISOString(), data };
    },
    importAll(obj) {
      if (!obj || obj.app !== "techinterview" || typeof obj.data !== "object") throw new Error("This is not a progress file from this course.");
      for (const [k, v] of Object.entries(obj.data)) {
        if (typeof v !== "string") continue;
        JSON.parse(v); // validate
        put(k, v); const t = touch(k); if (remote) remote.push(k, v, t);
      }
      listeners.forEach(f => f());
    },
    clearAll(keep = []) { for (const k of keys()) if (!keep.includes(k) && k !== "_migrated") del(k); },
  };

  // ---------- Layer 2: Claude artifact per-person storage ----------
  const UNION = new Set(["solved", "done", "quiz", "score", "solvedAt"]);
  const docId = k => k.replace(/[^A-Za-z0-9_-]/g, c => "~" + c.charCodeAt(0).toString(16));
  async function connect(tries = 0) {
    if (!(window.claude && typeof window.claude.use === "function")) {
      if (tries < 10) setTimeout(() => connect(tries + 1).catch(e => console.warn("sync", e)), 300);
      return;
    }
    const db = await window.claude.use("db");
    const user = await window.claude.use("user");
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    const base = "data/users/" + id;
    const queue = {}, busy = {}, timers = {};
    async function flush(k) {
      if (busy[k] || !queue[k]) return;
      busy[k] = true; const job = queue[k]; delete queue[k];
      try { await db.doc(base + "/" + docId(k)).set({ k, v: job.v, t: job.t }); } catch (e) { console.warn("sync failed", k, e); }
      busy[k] = false; if (queue[k]) flush(k);
    }
    const push = (k, v, t) => { if (INTERNAL.has(k)) return; queue[k] = { v, t }; clearTimeout(timers[k]); timers[k] = setTimeout(() => flush(k), 800); };
    // read once, merge, then start pushing
    let snap;
    try {
      snap = await Promise.race([db.collection(base).get(), new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 10000))]);
    } catch (e) { console.warn("progress sync unavailable", e); return; }
    const local = ts(); let changed = false; const toPush = new Set(api.keys());
    for (const d of (snap.docs || [])) {
      const doc = d.data ? d.data() : null; if (!doc || typeof doc.k !== "string" || typeof doc.v !== "string") continue;
      const k = doc.k, rv = doc.v, rt = +doc.t || 0, lv = raw(k), lt = local[k] || 0;
      if (lv === rv) { toPush.delete(k); continue; }
      if (UNION.has(k) && lv != null) {
        try {
          const m = Object.assign({}, JSON.parse(rv), JSON.parse(lv));
          for (const [kk, vv] of Object.entries(JSON.parse(rv))) if (vv && !m[kk]) m[kk] = vv;
          const s = JSON.stringify(m); put(k, s); changed = true; if (s === rv) toPush.delete(k);
        } catch (e) { /* keep local */ }
      } else if (lv == null || rt > lt) { put(k, rv); const t = ts(); t[k] = rt; put("_ts", JSON.stringify(t)); changed = true; toPush.delete(k); }
    }
    remote = { push };
    // A cached read may be older than another device's data: only upload local-only keys after a fresh read.
    const fresh = !(snap.metadata && snap.metadata.fromCache);
    if (fresh) { const t = ts(); for (const k of toPush) push(k, raw(k), t[k] || Date.now()); }
    if (changed) listeners.forEach(f => f());
  }
  setTimeout(() => connect().catch(e => console.warn("sync", e)), 0);
  return api;
})();
