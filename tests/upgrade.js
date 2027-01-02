// Does progress that was made with an older version still count in this one?
//   git worktree add /tmp/old origin/main && node tests/upgrade.js /tmp/old
// Three made-up learners use the older version: two have done everything (one of them without the two ticks, as before December 2026), the other about half, on a path of their own. Then this version opens their
// saved data. A problem, a card, a challenge or an answer that no longer counts is a fault. A lesson or a chapter in another
// state is only listed, because a lesson that gets one more problem really has one more thing to do.
const path = require("path"), { name, browser } = require("./browser"), { serve } = require("./serve");
const old = process.argv[2], here = path.join(__dirname, "..");
if (!old) { console.error("Which folder holds the older version? See the first lines of this file."); process.exit(2); }

const OWN = ["method", "db", "py", "behav"];   // the learner about halfway has a path of their own
// In the older version: tick, answer, solve and rate, with the app's own keys. Returns everything that is saved then.
const learn = ([all, ticks, own]) => {
  let s = 7; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, yes = p => all || rnd() < p, now = Date.now(), pzd = {}, xt = {}, xd = {}, at = {}, cp = {}, sv = {}, ct = {}, mq = {}, sr = {};
  for (const c of CONS) {
    if (!yes(.7)) continue;
    ct[c.id] = ticks ? { o: now, [learnKey(c)]: yes(.8) ? 1 : 0, sm: yes(.5) ? 1 : 0 } : { o: Date.UTC(2026, 11, 30) };
    for (const q of mcqOf(c)) if (yes(.6)) { const ok = yes(.7); mq[q.k] = { v: q.o ? (ok ? q.a : (q.a + 1) % q.o.length) : ok ? [].concat(q.ans)[0] : "wrong", ok, t: now }; }
    for (const x of lessonList(c)) if (yes(.6)) { if (x.p) sv[x.p.id] = true; else { xt[xrKey(c, x.i)] = "my text"; xd[xrKey(c, x.i)] = 1; } }
    if (c.exr && PBI[c.exr] && yes(.7)) sv[c.exr] = true;
    if (PLAYER.has(c.id) && yes(.5)) { pzd[c.id] = now; for (const g of [0, 1, 2]) if (yes(.5)) pzd[c.id + "#g" + g] = now; }
    for (const q of conQs(c).concat(recallQs(c))) if (yes(.4)) sr[q.k] = { b: 2, n: 3, l: 2, t: now, due: now + (rnd() - .6) * 9e8 };
  }
  courseLessons(); for (const ch of COURSE.flatMap(p => p.ch)) if (yes(.5)) cp[typeof cpKey === "function" ? cpKey(ch) : ch.no] = { start: now - 9e5, pass: now };
  for (const id in sv) at[id] = now;
  for (const [k, v] of Object.entries({ cst: ct, mcq: mq, solved: sv, solvedAt: at, srs: sr, pzd, xatt: xt, xdone: xd, cp, ...(all ? {} : { mypath: { c: own } }) })) store.set(k, v);
  return Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)]));
};
// In either version: what the app makes of the saved data
const state = () => {
  const lessons = {}, chapters = {}, no = [], cards = new Set(), qs = {};
  for (const c of CONS) { const g = lessonProg(c); lessons[c.id] = [STN[conStatus(c)], g.p, g.x, g.q, g.e].join(" · "); for (const q of conQs(c).concat(recallQs(c))) cards.add(q.k); for (const q of mcqOf(c)) qs[q.k] = q; }
  courseLessons(); for (const ch of COURSE.flatMap(p => p.ch)) { const x = chState(ch); chapters[ch.ch.sel] = [x.d + " of " + x.n, x.cp, x.done].join(" · "); }
  for (const id in solved) if (!PBI[id]) no.push(`the solved problem ${id} no longer exists`);
  for (const k in srs) if (!cards.has(k)) no.push(`the review card ${k} has no question any more`);
  for (const k in mcqSt) { const q = qs[k], a = mcqSt[k]; if (!q) no.push(`the question ${k} that was answered no longer exists`); else if (a.ok && !(q.o ? a.v === q.a : chkOK(q, a.v))) no.push(`the answer to ${k} was right and isn't any more: keep the right option in its place`); }
  for (const k in store.get("pzd", {})) { const [id, g] = k.split("#g"); if (!PLAYER.has(id)) no.push(`the interactive part of ${id} is gone`); }
  const passed = COURSE.flatMap(p => p.ch).filter(ch => cpPassed(ch)).map(ch => String(ch.ch.sel));
  return { lessons, chapters, passed, path: typeof myPath === "function" ? myPath().ch.map(ch => String(ch.ch.sel)).join(" ") : "", no, n: [Object.keys(solved).length, Object.keys(srs).length, Object.keys(mcqSt).length] };
};
(async () => {
  const a = await serve(old), b = await serve(here), br = await browser.launch(), faults = [], t0 = Date.now();
  const open = async (url, data) => {
    const c = await br.newContext({ serviceWorkers: "block" }), p = await c.newPage(), err = []; p.on("pageerror", e => err.push(e.message)); await p.route(u => u.hostname !== "127.0.0.1", r => r.abort());
    await c.addInitScript(o => { if (o && !localStorage.getItem("tic:solved")) for (const k in o) localStorage.setItem(k, o[k]); }, data || null);
    await p.goto(url); await p.waitForFunction(() => typeof CONS !== "undefined" && typeof PLAYER !== "undefined" && document.readyState === "complete"); return { c, p, err };
  };
  for (const [all, ticks] of [[true, true], [false, true], [true, false]]) {
    const who = !ticks ? "a learner who has done everything without the two ticks" : all ? "a learner who has done everything" : "a learner about halfway";
    const o = await open(a.url), data = await o.p.evaluate(learn, [all, ticks, OWN]); await o.p.reload(); await o.p.waitForFunction(() => typeof CONS !== "undefined" && document.readyState === "complete"); const was = await o.p.evaluate(state); await o.c.close();
    const n = await open(b.url, data), is = await n.p.evaluate(state);
    for (const x of is.no) if (!was.no.includes(x)) faults.push(`${who}: ${x}`);
    for (const id in was.lessons) if (!is.lessons[id]) faults.push(`${who}: the lesson ${id} is gone`);
    // a chapter may have another number now, but its checkpoint stays passed, and your own path keeps its chapters and their order
    for (const k of was.passed) if (is.chapters[k] && !is.passed.includes(k)) faults.push(`${who}: the checkpoint of the chapter ${k} isn't passed any more`);
    for (const k of is.passed) if (was.chapters[k] && !was.passed.includes(k)) faults.push(`${who}: the checkpoint of the chapter ${k} was never passed`);
    if (!all && is.path !== OWN.join(" ")) faults.push(`${who}: the own path has changed: ${OWN.join(" ")} => ${is.path}`);
    const moved = [["lessons", was.lessons, is.lessons], ["chapters", was.chapters, is.chapters]].map(([w, x, y]) => [w, Object.keys(x).filter(k => y[k] && x[k] !== y[k]).map(k => `${k}: ${x[k]}  =>  ${y[k]}`), Object.keys(x).length]);
    if (!ticks) for (const l of moved[0][1]) faults.push(`${who}: the lesson is no longer finished: ${l}`);
    // every sixth lesson page, and the pages that show progress
    const ids = Object.keys(is.lessons).filter((_, i) => i % 6 === (all ? 0 : 3));
    for (const h of [...ids.map(id => "c-" + id), "home", "today", "course", "tracker", "drill"]) { await n.p.evaluate(h => { location.hash = h; }, h); await n.p.waitForTimeout(60); }
    for (const e of new Set(n.err)) faults.push(`${who}: ${e}`);
    console.log(`${who}: ${is.n[0]} solved problems, ${is.n[1]} cards, ${is.n[2]} answers · in another state: ${moved.map(([w, L, m]) => `${L.length} of ${m} ${w}`).join(", ")}`);
    for (const [, L] of moved) for (const l of L.slice(0, 8)) console.log("   " + l);
    await n.c.close();
  }
  await br.close(); a.close(); b.close();
  for (const f of faults.slice(0, 30)) console.log("✗ " + f);
  console.log(faults.length ? `${faults.length} fault(s)` : `upgrade OK (${name}, ${Math.round((Date.now() - t0) / 1000)} s)`); process.exit(faults.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
