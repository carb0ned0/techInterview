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
  const INTERNAL = new Set(["_ts", "_migrated", "_sync", "_daily"]);
  // keys whose values are merged (both sides kept) instead of newest-wins
  const UNION = new Set(["solved", "done", "quiz", "score", "solvedAt", "pzd"]);
  // keys that hold one entry per lesson, question or day. Two devices can each add entries before they sync, so
  // entries from both are kept. An entry both have: the one with the later time (t) wins, and without a time the
  // device that saved the key later. Lesson ticks (cst) are joined field by field, day counts (alog) take the higher.
  const MAPS = new Set(["cst", "mcq", "mcqx", "srs", "xatt", "xdone", "alog", "cp"]);
  const isObj = x => !!x && typeof x === "object" && !Array.isArray(x);
  // the other device's order of keys comes first, so that equal content gives the same text on both
  const both = (r, l, f) => { const m = {}; for (const k of Object.keys(r)) m[k] = k in l ? f(l[k], r[k], k) : r[k]; for (const k of Object.keys(l)) if (!(k in r)) m[k] = l[k]; return m; };
  function mergeMap(k, l, r, remoteNewer) {
    const newer = (a, b) => remoteNewer ? b : a;
    return both(r, l, (a, b) => {
      if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
      if (!isObj(a) || !isObj(b)) return newer(a, b);
      if (k === "alog") return both(b, a, (x, y) => Math.max(+x || 0, +y || 0));
      if (k === "cst" || k === "cp") return both(b, a, newer);   // cp: a checkpoint passed on one device stays passed
      const ta = +a.t || 0, tb = +b.t || 0;
      return ta === tb ? newer(a, b) : ta > tb ? a : b;
    });
  }

  // one-time migration from the first version of the course
  if (ls && !raw("_migrated")) {
    for (const k of Object.keys(ls)) if (k.startsWith(OLD) && raw(k.slice(OLD.length)) == null) put(k.slice(OLD.length), ls.getItem(k));
    put("_migrated", "1");
  }
  const ts = () => { try { return JSON.parse(raw("_ts") || "{}"); } catch (e) { return {}; } };
  const touch = k => { const t = ts(); t[k] = Date.now(); put("_ts", JSON.stringify(t)); return t[k]; };

  const listeners = [], setters = [];
  // A mistake while redrawing the page must not look like a failed sync: report it, and carry on.
  const tell = () => listeners.forEach(f => { try { f(); } catch (e) { setTimeout(() => { throw e; }, 0); } });
  let remote = null; // {push(key, value, time)}

  // Merge one remote value into local storage. `stamps` is the local _ts map (mutated).
  // Returns "same" | "local" (local kept) | "taken" (remote copied) | "merged" (union of both).
  function mergeKey(k, rv, rt, stamps) {
    if (INTERNAL.has(k) || typeof rv !== "string") return "local";
    try { JSON.parse(rv); } catch (e) { return "local"; }
    const lv = raw(k), lt = stamps[k] || 0;
    if (lv === rv) return "same";
    if (UNION.has(k) && lv != null) {
      try {
        const r = JSON.parse(rv), l = JSON.parse(lv);
        if (!r || !l || typeof r !== "object" || typeof l !== "object") throw 0;
        const m = Object.assign({}, r, l);
        for (const [kk, vv] of Object.entries(r)) if (vv && !m[kk]) m[kk] = vv;
        const s = JSON.stringify(m); put(k, s);
        if (s === rv) { stamps[k] = Math.max(lt, rt); return "taken"; }
        stamps[k] = Math.max(lt, rt, Date.now()); return "merged";
      } catch (e) { return "local"; }
    }
    if (MAPS.has(k) && lv != null) {
      try {
        const r = JSON.parse(rv), l = JSON.parse(lv);
        if (!isObj(r) || !isObj(l)) throw 0;
        const s = JSON.stringify(mergeMap(k, l, r, rt > lt)); put(k, s);
        if (s === rv) { stamps[k] = Math.max(lt, rt); return "taken"; }
        if (s === lv && lt >= rt) return "local";
        stamps[k] = Math.max(lt, rt, Date.now()); return "merged";
      } catch (e) { /* not a map after all: the newer one wins, below */ }
    }
    if (k.startsWith("subs:") && lv != null) {   // past submissions: keep both devices' tries, newest first
      try {
        const seen = new Set(), all = JSON.parse(lv).concat(JSON.parse(rv)).filter(x => x && !seen.has(x.t) && seen.add(x.t)).sort((a, b) => b.t - a.t).slice(0, 20);
        const s = JSON.stringify(all); put(k, s);
        if (s === rv) { stamps[k] = Math.max(lt, rt); return "taken"; }
        if (s === lv && lt >= rt) return "local";
        stamps[k] = Math.max(lt, rt, Date.now()); return "merged";
      } catch (e) { return "local"; }
    }
    if (lv == null || rt > lt) { put(k, rv); stamps[k] = rt; return "taken"; }
    return "local";
  }

  const api = {
    persistent: !!ls,
    get(k, d) { try { const v = raw(k); if (v == null) return d; const p = JSON.parse(v); return p == null ? d : p; } catch (e) { return d; } },
    set(k, v) { const s = JSON.stringify(v); put(k, s); const t = touch(k); if (remote) remote.push(k, s, t); setters.forEach(f => f(k)); },
    remove(k) { del(k); },
    keys: () => keys().filter(k => !INTERNAL.has(k)),
    onChange(fn) { listeners.push(fn); },
    onSet(fn) { setters.push(fn); },
    // device-only values (never exported or synced): local("_sync") / local("_sync", value)
    local(k, v) { if (arguments.length < 2) { try { return JSON.parse(raw(k)); } catch (e) { return null; } } if (v == null) del(k); else put(k, JSON.stringify(v)); },
    stamps: ts,
    // Merge a snapshot from another device: {data:{key:jsonString}, ts:{key:time}}. Returns true if anything changed here.
    mergeRemote(data, times) {
      const stamps = ts(); let changed = false; times = times || {};
      for (const [k, v] of Object.entries(data || {})) { const r = mergeKey(k, v, +times[k] || 0, stamps); if (r === "taken" || r === "merged") changed = true; }
      put("_ts", JSON.stringify(stamps));
      if (changed) tell();
      return changed;
    },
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
      setters.forEach(f => f("*"));
      tell();
    },
    clearAll(keep = []) { for (const k of keys()) if (!keep.includes(k) && k !== "_migrated") del(k); },
  };

  // ---------- Layer 2: Claude artifact per-person storage ----------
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
    const stamps = ts(); let changed = false; const toPush = new Set(api.keys());
    for (const d of (snap.docs || [])) {
      const doc = d.data ? d.data() : null; if (!doc || typeof doc.k !== "string" || typeof doc.v !== "string") continue;
      const r = mergeKey(doc.k, doc.v, +doc.t || 0, stamps);
      if (r === "same" || r === "taken") toPush.delete(doc.k);
      if (r === "taken" || r === "merged") changed = true;
    }
    put("_ts", JSON.stringify(stamps));
    remote = { push };
    // A cached read may be older than another device's data: only upload local-only keys after a fresh read.
    const fresh = !(snap.metadata && snap.metadata.fromCache);
    if (fresh) { const t = ts(); for (const k of toPush) push(k, raw(k), t[k] || Date.now()); }
    if (changed) tell();
  }
  setTimeout(() => connect().catch(e => console.warn("sync", e)), 0);
  return api;
})();
