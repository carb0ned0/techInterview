// Checks progress sync: the crypto, the merge rules, and the Worker in sync/worker.js.
// Two "devices" (separate storage) talk to the real Worker code over an in-memory database.
// Usage: node tests/sync.js   (Node 20+; no browser needed)
const fs = require("fs");
const path = require("path");
const vm = require("vm");

let failures = 0;
const check = (ok, msg, extra) => { console.log((ok ? "  ✓ " : "  ✗ ") + msg + (ok || extra === undefined ? "" : "  →  " + JSON.stringify(extra))); if (!ok) failures++; };
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");

// ---------- an in-memory stand-in for Cloudflare D1, enough for worker.js ----------
function fakeD1() {
  const rows = new Map();
  return {
    rows,
    prepare(sql) {
      return {
        bind(...a) {
          return {
            async first() {
              const r = rows.get(a[0]); if (!r) return null;
              // like D1: a BLOB comes back as a plain array of numbers, TEXT as a string
              const data = r.data instanceof Uint8Array ? Array.from(r.data) : r.data;
              return /SELECT data/.test(sql) ? { data, updated: r.updated } : { updated: r.updated };
            },
            async run() {
              let changes = 0;
              if (/^INSERT/.test(sql)) { if (!rows.has(a[0])) { rows.set(a[0], { data: a[1], updated: a[2] }); changes = 1; } }
              else if (/^UPDATE/.test(sql)) { const r = rows.get(a[2]); if (r && r.updated === a[3]) { rows.set(a[2], { data: a[0], updated: a[1] }); changes = 1; } }
              else if (/^DELETE/.test(sql)) { changes = rows.delete(a[0]) ? 1 : 0; }
              return { meta: { changes } };
            },
          };
        },
      };
    },
  };
}

// ---------- a device: store.js + sync.js in their own context ----------
function device(name, fetchImpl, had) {   // had: what is in the storage already, which is then full
  // like the browser's: items are own properties, so Object.keys(localStorage) lists them
  const proto = { getItem(k) { return Object.prototype.hasOwnProperty.call(this, k) ? this[k] : null; }, setItem(k, v) { if (ctx.full) throw new Error("QuotaExceededError"); this[k] = String(v); }, removeItem(k) { delete this[k]; } };
  const ls = Object.assign(Object.create(proto), had);
  const ctx = {
    full: !!had,
    console, setTimeout, clearTimeout, TextEncoder, TextDecoder, Blob, Response, Headers, Uint8Array, CompressionStream, DecompressionStream,
    crypto: globalThis.crypto, navigator: { onLine: true }, localStorage: ls, fetch: fetchImpl,
    TIC_SYNC_URL: "https://sync.test",
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  // store.js reads window.claude; sync.js's auto-start needs window+document, which a device here doesn't have.
  vm.runInContext("var window = { TIC_SYNC_URL: 'https://sync.test' };", ctx);
  vm.runInContext(read("js/store.js") + "\n;globalThis.store = store;", ctx);
  vm.runInContext(read("js/sync.js") + "\n;globalThis.SYNC = SYNC;", ctx);
  ctx.name = name;
  ctx.ls = ls;
  return ctx;
}


// A device that runs sync.js's automatic triggers, with fake timers and a fake page.
function liveDevice(fetchImpl) {
  const proto = { getItem(k) { return Object.prototype.hasOwnProperty.call(this, k) ? this[k] : null; }, setItem(k, v) { this[k] = String(v); }, removeItem(k) { delete this[k]; } };
  const ls = Object.create(proto), timers = new Map(), on = {};
  let tid = 0;
  const ctx = {
    console, TextEncoder, TextDecoder, Blob, Response, Headers, Uint8Array, CompressionStream, DecompressionStream,
    crypto: globalThis.crypto, navigator: { onLine: true }, localStorage: ls, fetch: fetchImpl,
    setTimeout: (fn, ms) => { timers.set(++tid, { fn, ms }); return tid; },
    clearTimeout: id => { timers.delete(id); },
    document: { visibilityState: "visible", addEventListener: (t, f) => { (on[t] = on[t] || []).push(f); } },
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext("var window = globalThis; window.top = window; window.TIC_SYNC_URL = 'https://sync.test'; window.addEventListener = (t, f) => document.addEventListener(t, f);", ctx);
  vm.runInContext(read("js/store.js") + "\n;globalThis.store = store;", ctx);
  vm.runInContext(read("js/sync.js") + "\n;globalThis.SYNC = SYNC;", ctx);
  ctx.timers = timers;
  ctx.fire = (t, vis) => { if (vis) ctx.document.visibilityState = vis; (on[t] || []).forEach(f => f()); };
  ctx.runTimers = async () => { const all = [...timers.values()]; timers.clear(); for (const t of all) await t.fn(); await ctx.SYNC.now(); };
  return ctx;
}

(async () => {
  const worker = (await import(path.join(__dirname, "..", "sync", "worker.js"))).default;
  const env = { DB: fakeD1(), ALLOWED_ORIGINS: "https://carb0ned0.github.io" };
  let requests = 0;
  const fetchImpl = async (u, init = {}) => {
    requests++;
    const req = new Request(u, { method: init.method || "GET", body: init.body, headers: Object.assign({ Origin: "https://carb0ned0.github.io" }, init.headers || {}) });
    return worker.fetch(req, env);
  };

  console.log("1. Codes and crypto");
  const A = device("A", fetchImpl), B = device("B", fetchImpl);
  const core = A.SYNC._core;
  const code = core.genCode();
  check(code.length === 20 && [...code].every(c => core.ALPHA.includes(c)), "a code is 20 symbols from the safe alphabet", code);
  check(core.ALPHA.length === 32 && !/[01IO]/.test(core.ALPHA), "the alphabet has 32 symbols and no 0/O/1/I");
  check(core.normalize(core.pretty(code).toLowerCase()) === code, "codes are read with dashes and in lower case");
  check(core.normalize("ABCD-EFGH") === null && core.normalize(code.slice(0, 19) + "0") === null, "short codes and look-alike characters are rejected");
  const id = await core.idOf(code);
  check(/^[0-9a-f]{64}$/.test(id) && !id.includes(code.toLowerCase()), "the server id is a 64-hex hash");
  const key = await core.keyOf(code);
  const obj = { app: "techinterview", data: { solved: JSON.stringify({ h1: 1 }), "code:h1": JSON.stringify("print('hi')\n".repeat(50)) } };
  const blob = await core.seal(key, obj);
  check(!Buffer.from(blob).toString("latin1").includes("print"), "the sealed blob doesn't contain the plain text");
  check(blob[0] === 1 && blob.length < JSON.stringify(obj).length, "it is compressed", blob.length);
  check(JSON.stringify(await core.unseal(key, blob)) === JSON.stringify(obj), "unsealing with the right code gives the data back");
  let wrong = false; try { await core.unseal(await core.keyOf(core.genCode()), blob); } catch (e) { wrong = true; }
  check(wrong, "a different code can't unseal it");
  const tampered = blob.slice(); tampered[0] = 0; let tamp = false; try { await core.unseal(key, tampered); } catch (e) { tamp = true; }
  check(tamp, "changing the flags byte is detected");

  console.log("2. Merge rules (store.mergeRemote)");
  {
    const D = device("D", fetchImpl);
    D.store.set("solved", { a: 1 }); D.store.set("note", "local");
    const t = Date.now();
    D.store.mergeRemote({ solved: JSON.stringify({ b: 1 }), note: JSON.stringify("old"), fresh: JSON.stringify(5) }, { solved: t + 5000, note: 1, fresh: 1 });
    check(JSON.stringify(D.store.get("solved")) === JSON.stringify({ b: 1, a: 1 }), "solved marks from both devices are kept", D.store.get("solved"));
    check(D.store.get("note") === "local", "the newer value wins (local was newer)");
    check(D.store.get("fresh") === 5, "keys only on the other device are copied");
    {
      const tr = (t, v) => ({ t, v });
      D.store.set("subs:h1", [tr(5, "b"), tr(1, "a")]);
      D.store.mergeRemote({ "subs:h1": JSON.stringify([tr(9, "c"), tr(5, "b")]) }, { "subs:h1": 1 });
      check(D.store.get("subs:h1").map(x => x.t).join() === "9,5,1", "submissions from two devices are combined, newest first");
    }
    D.store.mergeRemote({ note: JSON.stringify("newer") }, { note: Date.now() + 10000 });
    check(D.store.get("note") === "newer", "the newer value wins (remote was newer)");
    {
      // an open editor stores what it is shown. Code from another device must not count as written here just now
      const E = device("E", fetchImpl), t0 = Date.now() - 60000, from = (v, t) => E.store.mergeRemote({ "code:h1": JSON.stringify(v) }, { "code:h1": t });
      from("v = 1\n", t0); E.store.set("code:h1", "v = 1\n");
      check(E.store.stamps()["code:h1"] === t0, "code from another device keeps its time when it is stored again unchanged", E.store.stamps()["code:h1"] - t0);
      from("v = 2\n", t0 + 30000); check(E.store.get("code:h1") === "v = 2\n", "so what is written there next arrives as well", E.store.get("code:h1"));
    }
    {
      // two devices each finish a different lesson before they sync: both lessons must survive, whichever saved last
      const M = device("M", fetchImpl), j = JSON.stringify, far = Date.now() + 60000;
      const mine = { cst: { lessonA: { r: 1, sm: 1 }, both: { v: 1 } }, mcq: { "a#m0": { v: 1, ok: true, t: 50 }, "x#m0": { v: 0, ok: false, t: 90 } }, srs: { "a#0": { b: 3, t: 70 } }, xatt: { "a#1": "my answer" }, alog: { "2026-01-01": { l: 2, r: 1 } } };
      const theirs = { cst: { lessonB: { r: 1 }, both: { sm: 1 } }, mcq: { "b#m0": { v: 2, ok: true, t: 60 }, "x#m0": { v: 1, ok: true, t: 80 } }, srs: { "b#0": { b: 1, t: 40 }, "a#0": { b: 1, t: 20 } }, xatt: { "b#1": "their answer" }, alog: { "2026-01-01": { l: 1, x: 4 }, "2026-01-02": { l: 1 } } };
      for (const older of [true, false]) {
        for (const [k, v] of Object.entries(mine)) M.store.set(k, v);
        M.store.mergeRemote(Object.fromEntries(Object.entries(theirs).map(([k, v]) => [k, j(v)])), Object.fromEntries(Object.keys(theirs).map(k => [k, older ? 1 : far])));
        const w = older ? "(the other device saved earlier)" : "(the other device saved later)", cst = M.store.get("cst"), mcq = M.store.get("mcq"), al = M.store.get("alog");
        check(!!cst.lessonA && !!cst.lessonB, "lesson ticks from both devices are kept " + w, cst);
        check(cst.both.v === 1 && cst.both.sm === 1, "ticks on the same lesson are joined " + w, cst.both);
        check(!!mcq["a#m0"] && !!mcq["b#m0"] && mcq["x#m0"].t === 90, "answers from both devices are kept, and the later answer to the same question wins " + w, mcq);
        check(M.store.get("srs")["a#0"].b === 3 && !!M.store.get("srs")["b#0"], "the review schedule keeps both, and the later rating of a card " + w, M.store.get("srs"));
        check(M.store.get("xatt")["a#1"] === "my answer" && M.store.get("xatt")["b#1"] === "their answer", "written answers from both devices are kept " + w);
        check(al["2026-01-01"].l === 2 && al["2026-01-01"].x === 4 && al["2026-01-01"].r === 1 && !!al["2026-01-02"], "activity days are joined " + w, al);
      }
      // the same content in another order must settle, not bounce between the devices for ever
      for (const older of [true, false]) { const Q = device("Q" + older, fetchImpl); Q.store.set("cp", { 1: { start: 5, pass: 9 }, 2: { start: 7 } }); Q.store.mergeRemote({ cp: j({ 1: { start: 20 }, 3: { start: 8 } }) }, { cp: older ? 1 : far });
        const cp = Q.store.get("cp"); check(cp[1].pass === 9 && cp[2] && cp[3], "a passed checkpoint stays passed after a sync " + (older ? "(the other device saved earlier)" : "(the other device saved later)"), cp); }
      const N = device("N", fetchImpl); N.store.set("cst", { p: { r: 1 }, q: { r: 1 } });
      const changed = N.store.mergeRemote({ cst: j({ q: { r: 1 }, p: { r: 1 } }) }, { cst: far });
      check(JSON.stringify(N.store.get("cst")) === j({ q: { r: 1 }, p: { r: 1 } }) && N.store.stamps().cst === far, "equal progress in another order is taken as it is", { changed, cst: N.store.get("cst") });
      check(N.store.mergeRemote({ cst: j({ q: { r: 1 }, p: { r: 1 } }) }, { cst: far }) === false, "and a second sync changes nothing");
      // a reset answer stays reset, although the other device still has it
      N.store.set("mcq", {}); N.store.set("mcqx", { "x#m0": 100 });
      N.store.mergeRemote({ mcq: j({ "x#m0": { v: 1, ok: true, t: 80 }, "y#m0": { v: 1, ok: true, t: 120 } }), mcqx: j({ "y#m0": 110, "x#m0": 30 }) }, { mcq: far, mcqx: 1 });
      vm.runInContext("var mcqLive = " + /const mcqLive = ([^\n]+);\n/.exec(read("js/atlas.js"))[1], N);
      const live = vm.runInContext("mcqLive()", N);
      check(!live["x#m0"] && !!live["y#m0"] && N.store.get("mcqx")["x#m0"] === 100, "a reset answer doesn't come back from the other device, and one given after a reset stays", { live, x: N.store.get("mcqx") });
    }
    { // settings from a version that didn't know some of them
      const S = device("S", async () => { throw new Error("no network"); }), j = JSON.stringify, now = Date.now(), get = () => S.store.get("settings");
      S.store.set("settings", { theme: "dark", icons: "colour", spot: "drill home", sk_problem: false, nav_res: false }); S.store.mergeRemote({ settings: j({ theme: "sepia", font: "serif" }) }, { settings: now + 5000 }); const a = j(get());
      check(a === j({ theme: "sepia", font: "serif", icons: "colour", spot: "drill home", sk_problem: false }), "newer settings from an older version win, and what that version didn't know stays", a);
      S.store.mergeRemote({ settings: j({ theme: "light", icons: "one", spot: "" }) }, { settings: now + 9e6 }); const b = j(get()); check(b === j({ theme: "light", icons: "one", spot: "", font: "serif" }), "settings that were reset on the other device are reset here", b);
      const O = device("O", async () => { throw new Error("no network"); }); O.store.set("settings", { theme: "sepia" }); O.store.mergeRemote({ settings: j({ theme: "dark", icons: "colour", spot: "drill" }) }, { settings: 5 }); const c = j(O.store.get("settings"));
      check(c === j({ theme: "sepia", icons: "colour", spot: "drill" }), "and the other way round, when this device was the one with the older version", c);
    }
    D.store.mergeRemote({ _sync: JSON.stringify({ code: "X" }), bad: "{not json" }, { _sync: 9e15, bad: 9e15 });
    check(D.store.local("_sync") === null && D.store.get("bad", "none") === "none", "internal keys and broken values are ignored");
  }

  console.log("3. Two devices through the Worker");
  A.store.set("solved", { h1: 1 });
  A.store.set("code:h1", "def solve():\n    return 42\n");
  A.store.set("settings", { theme: "dark" });
  const aCode = await A.SYNC.turnOn();
  check(env.DB.rows.size === 1, "turning on sync stores one blob");
  const stored = [...env.DB.rows.values()][0];
  check(!Buffer.from(stored.data).toString("latin1").includes("solve"), "the server only has ciphertext");
  check(!A.store.exportAll().data._sync && !JSON.stringify(A.store.exportAll()).includes(aCode), "the code is never exported or uploaded");

  let joinErr = ""; try { await B.SYNC.join(core.genCode()); } catch (e) { joinErr = e.message; }
  check(/No progress/.test(joinErr) && !B.SYNC.state(), "an unknown code is refused and not saved", joinErr);
  let badErr = ""; try { await B.SYNC.join("hello"); } catch (e) { badErr = e.message; }
  check(/isn't a sync code/.test(badErr), "a malformed code gets a clear message");

  B.store.set("solved", { b7: 1 });
  await B.SYNC.join(core.pretty(aCode).toLowerCase());
  check(B.store.get("code:h1") === "def solve():\n    return 42\n", "device B gets device A's code");
  check(B.store.get("solved").h1 === 1 && B.store.get("solved").b7 === 1, "device B keeps its own solved marks too", B.store.get("solved"));
  check(B.SYNC.state() && B.SYNC.state().last > 0, "B records the last sync time");

  B.store.set("code:h2", "x = 1\n");
  await B.SYNC.now();
  await A.SYNC.now();
  check(A.store.get("code:h2") === "x = 1\n" && A.store.get("solved").b7 === 1, "A pulls what B did");

  const before = requests; const r = await A.SYNC.now();
  check(r.ok && r.pushed === false && requests - before === 1, "with nothing new, a sync is one read and no write", { r, n: requests - before });

  console.log("4. Write races and limits");
  // A and B both change something, then both write from the same base version
  A.store.set("solved", Object.assign(A.store.get("solved"), { a9: 1 }));
  B.store.set("solved", Object.assign(B.store.get("solved"), { b9: 1 }));
  await Promise.all([A.SYNC.now(), B.SYNC.now()]);
  await A.SYNC.now(); await B.SYNC.now();
  const sa = A.store.get("solved"), sb = B.store.get("solved");
  check(sa.a9 && sa.b9 && sb.a9 && sb.b9, "simultaneous changes on two devices both survive", { sa, sb });
  const dead = device("N", async () => { throw new TypeError("Failed to fetch"); }), no = []; for (const on of [true, false]) { dead.navigator.onLine = on; no.push(await dead.SYNC.turnOn().then(() => "on", e => e.message)); }
  check(no.join("|") === "the sync server doesn't answer|you seem to be offline", "without an answer the reason is one plain sentence, not the browser's words", no);

  const sid = [...env.DB.rows.keys()][0], ver = String(env.DB.rows.get(sid).updated);
  const call = (method, p, init = {}) => worker.fetch(new Request("https://sync.test" + p, Object.assign({ method }, init)), env);
  check((await call("PUT", "/v1/" + sid, { body: new Uint8Array(40), headers: { "If-Match": "1" } })).status === 409, "a stale If-Match gets 409");
  check((await call("PUT", "/v1/" + sid, { body: new Uint8Array(40) })).status === 428, "a write without If-Match is refused");
  check((await call("PUT", "/v1/" + "a".repeat(64), { body: new Uint8Array(1024 * 1024 + 1), headers: { "If-Match": "0" } })).status === 413, "more than 1 MB is refused");
  check((await call("PUT", "/v1/" + "b".repeat(64), { body: new Uint8Array(5), headers: { "If-Match": "0" } })).status === 400, "an empty body is refused");
  check((await call("GET", "/v1/NOT-AN-ID")).status === 404 && (await call("GET", "/v1/" + "A".repeat(64))).status === 404, "bad ids are refused");
  check((await call("POST", "/v1/" + sid)).status === 405, "other methods are refused");
  check(String(env.DB.rows.get(sid).updated) === ver, "refused writes changed nothing");

  console.log("5. CORS");
  const pre = await worker.fetch(new Request("https://sync.test/v1/" + sid, { method: "OPTIONS", headers: { Origin: "https://carb0ned0.github.io" } }), env);
  check(pre.status === 204 && pre.headers.get("Access-Control-Allow-Origin") === "https://carb0ned0.github.io" && /If-Match/.test(pre.headers.get("Access-Control-Allow-Headers")), "the course's site may call it");
  const evil = await worker.fetch(new Request("https://sync.test/v1/" + sid, { headers: { Origin: "https://evil.example" } }), env);
  check(evil.status === 403 && !evil.headers.get("Access-Control-Allow-Origin"), "other sites are refused");
  const local = await worker.fetch(new Request("https://sync.test/v1/" + sid, { headers: { Origin: "http://localhost:8080" } }), env);
  check(local.status === 200 && local.headers.get("Access-Control-Expose-Headers") === "X-Version", "localhost works for testing, and X-Version is readable");

  console.log("6. Turning off and deleting");
  await B.SYNC.forget(false);
  check(!B.SYNC.state() && B.store.get("code:h1") && env.DB.rows.size === 1, "turning off on one device keeps its progress and the server copy");
  await A.SYNC.forget(true);
  check(!A.SYNC.state() && env.DB.rows.size === 0, "delete from server removes the blob");
  check(A.store.get("solved").h1 === 1, "deleting from the server keeps progress on the device");
  for (const server of [false, true]) {   // in the middle of a round, while the server is slow to answer
    let open; const gate = new Promise(r => { open = r; }), n = env.DB.rows.size;
    let slow = false; const S = device("S", async (u, init = {}) => { if (slow && init.method !== "DELETE") await gate; return fetchImpl(u, init); });
    S.store.set("solved", { s1: 1 }); await S.SYNC.turnOn(); S.store.set("solved", { s1: 1, s2: 1 }); slow = true;
    const round = S.SYNC.now(), off = S.SYNC.forget(server); open(); const r = await round; await off;
    check(r.why === "off" && S.store.local("_sync") === null && env.DB.rows.size === n + (server ? 0 : 1), server ? "deleted in the middle of a round, it stays deleted" : "turned off in the middle of a round, it stays off", { r, left: S.store.local("_sync"), rows: env.DB.rows.size - n });
    S.store.local("_sync", { last: 1, err: "" }); check(!S.SYNC.state(), "what an earlier version left behind without a code counts as off");
    env.DB.rows.clear();
  }


  console.log("7. Automatic and manual syncing");
  {
    const C = liveDevice(fetchImpl);
    const settle = () => new Promise(r => setImmediate(r));
    C.store.set("solved", { m1: 1 });
    await C.SYNC.turnOn();
    check(C.SYNC.state().mode === "auto" && !C.SYNC.pending(), "sync starts in automatic mode, with nothing waiting");
    C.SYNC.setMode("manual");
    C.timers.clear();
    let n = requests;
    C.store.set("solved", { m1: 1, m2: 1 });
    C.fire("visibilitychange", "hidden"); C.fire("visibilitychange", "visible"); C.fire("online");
    await settle();
    check(requests === n && C.timers.size === 0, "manual: changes, leaving, coming back and going online make no requests", { req: requests - n, timers: C.timers.size });
    check(C.SYNC.pending(), "manual: the change is marked as waiting to sync");
    const r = await C.SYNC.now();
    check(r.ok && r.pushed && !C.SYNC.pending() && requests - n === 2, "manual: a tap syncs it in one read and one write", { r, req: requests - n });

    C.SYNC.setMode("auto");
    C.timers.clear();
    C.store.set("solved", { m1: 1, m2: 1, m3: 1 });
    const t = [...C.timers.values()];
    check(t.length === 1 && t[0].ms === 120000, "auto: a change uploads two minutes later, not straight away", t.map(x => x.ms));
    C.store.set("solved", { m1: 1, m2: 1, m3: 1, m4: 1 });
    check(C.timers.size === 1, "auto: more changes reuse the same pending upload");
    n = requests;
    C.fire("visibilitychange", "hidden");
    await settle(); await C.SYNC.now();
    check(!C.SYNC.pending() && requests - n >= 2, "auto: leaving the app uploads waiting changes", requests - n);
    C.timers.clear(); n = requests;
    C.fire("visibilitychange", "visible");
    check(C.timers.size === 0 && requests === n, "auto: coming back within 5 minutes of a sync makes no request");
    const s0 = C.SYNC.state(); s0.last = Date.now() - 6 * 60000; C.store.local("_sync", s0);
    C.fire("visibilitychange", "visible");
    const t2 = [...C.timers.values()];
    check(t2.length === 1 && t2[0].ms <= 1000, "auto: coming back after more than 5 minutes checks the server", t2.map(x => x.ms));
    C.timers.clear();
    C.fire("visibilitychange", "hidden");
    check(requests === n, "auto: leaving with nothing new makes no request");
    await C.SYNC.forget(true);
  }

  console.log("8. A full storage, and a file to import");
  {
    const F = device("F", fetchImpl, { "tic:solved": '{"h1":true}' }), S = F.store, dump = () => JSON.stringify(S.exportAll().data);
    check(S.get("solved", {}).h1 === true, "a start with a full storage finds the progress in it", S.get("solved"));
    F.full = false; S.set("note:h1", "old"); F.full = true; S.set("note:h1", "new"); S.set("code:h1", "x = 1");
    check(S.get("note:h1") === "new" && S.get("code:h1") === "x = 1" && /"code:h1"/.test(dump()) && /new/.test(dump()), "what doesn't fit any more is kept until the page is closed, and can be exported", dump());
    S.remove("code:h1"); check(S.get("code:h1", "none") === "none" && !S.keys().includes("code:h1"), "and it can be removed");
    F.full = false; S.set("note:h1", "newest"); check(S.get("note:h1") === "newest" && F.ls["tic:note:h1"] === '"newest"', "with room again it is saved as always", F.ls["tic:note:h1"]);
    const file = data => ({ app: "techinterview", version: 1, data });
    S.importAll(file({ solved: '{"h2":true}', _sync: JSON.stringify({ code }), _ts: "{}" })); check(S.get("solved").h2 && !F.SYNC.state() && S.local("_sync") === null && S.stamps().solved > 0, "an imported file brings progress, but never a sync code", S.local("_sync"));
    const errs = [], was = dump(); for (const d of [{ "note:h1": '"from the file"', solved: "{broken" }, null]) try { S.importAll(file(d)); errs.push(""); } catch (e) { errs.push(e.message); }
    check(errs[0] && /not a progress file/.test(errs[1]) && dump() === was, "a damaged file changes nothing", errs);
    // a lesson's answers were reset after the file was made: the file brings them back
    S.set("mcq", {}); S.set("mcqx", { "a#m0": 100 }); S.importAll(file({ mcq: '{"a#m0":{"v":1,"ok":true,"t":50}}' })); const live = [S.get("mcq")["a#m0"].t > S.get("mcqx")["a#m0"], S.get("mcq")["a#m0"].ok]; check(live.join() === "true,true", "answers in an imported file count, also those that were reset since", live);
  }

  console.log("9. When nothing answers");
  {
    const N = device("N", () => Promise.reject(new TypeError("Failed to fetch"))), said = []; try { await N.SYNC.turnOn(); } catch (e) { said.push(e.message); }
    check(N.SYNC.state() === null, "sync stays off when it can't be turned on");
    N.store.local("_sync", { code: "ABCDEFGHJKMNPQRSTVWX", mode: "manual" }); said.push((await N.SYNC.now()).why, N.SYNC.state().err);
    N.navigator.onLine = false; said.push((await N.SYNC.now()).why);
    check(said.length === 4 && said.slice(0, 3).every(t => t === "the sync server doesn't answer") && said[3] === "you seem to be offline", "the learner reads plain words, not the browser's own", said);
  }

  console.log(failures ? `\n${failures} check(s) failed` : "\nAll sync checks passed");
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
