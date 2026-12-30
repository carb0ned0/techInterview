// End-to-end checks for the course. Usage: node tests/e2e.js [path-to-html] [--quick] [--part=1/4]
// --part=1/4 checks only the solutions (and starters) of every fourth problem, so four parts can run side by side; --quick covers the rest.
// Needs: npm i playwright && npx playwright install chromium (Pyodide loads from the internet).
const { chromium } = require("playwright");
const path = require("path");

const file = path.resolve(process.argv.find(a => a.endsWith(".html")) || path.join(__dirname, "..", "index.html"));
const QUICK = process.argv.includes("--quick");
const ONLY = (process.argv.find(a => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const PART = ((process.argv.find(a => a.startsWith("--part=")) || "").slice(7) || "").split("/").map(Number);
if (PART.length === 2 && !(PART[0] >= 1 && PART[0] <= PART[1])) { console.error("--part=k/n needs 1 <= k <= n"); process.exit(1); }
const URL = "file://" + file;
let failures = 0;
const check = (ok, msg) => { console.log((ok ? "  ✓ " : "  ✗ ") + msg); if (!ok) failures++; };

async function verdict(pg) {
  await pg.waitForFunction(() => { const b = document.querySelector("#ws-sub"); return b && !b.disabled && document.querySelector("#ws-con .verdict"); }, null, { timeout: 90000 });
  return pg.evaluate(() => document.querySelector("#ws-con").innerText);
}
async function open(pg, id) {
  await pg.evaluate(id => { location.hash = "solve-" + id; }, id);
  await pg.waitForFunction(id => typeof WS !== "undefined" && WS && WS.id === id, id);
}
const setCode = (pg, code) => pg.evaluate(c => $("#solve .edw-host")._ed.set(c), code);

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on("pageerror", e => errors.push(e.message));
  pg.on("console", m => { if (m.type() === "error" && !/favicon|fonts\.g/.test(m.text())) errors.push(m.text()); });
  await pg.goto(URL);
  await pg.waitForTimeout(500);

  console.log("1. Every reference solution passes Submit");
  let ids = ONLY.length ? ONLY : await pg.evaluate(q => q ? ["h1", "ll1", "tr10", "x1", "st7", "pc11", "dp3", "lw1", "lw3"] : PB.map(p => p.id), QUICK);
  if (PART.length === 2) ids = ids.filter((_, i) => i % PART[1] === PART[0] - 1);
  const bad = [];
  const t0 = Date.now();
  for (const id of ids) {
    await open(pg, id);
    await pg.evaluate(id => $("#solve .edw-host")._ed.set(PBI[id].sol), id);
    await pg.click("#ws-sub");
    const v = await verdict(pg);
    if (!/Accepted/.test(v)) bad.push(id + ": " + v.slice(0, 200).replace(/\n+/g, " | "));
  }
  check(bad.length === 0, `${ids.length - bad.length}/${ids.length} accepted in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  bad.forEach(b => console.log("     " + b));

  console.log("1b. Fill-in, fix-the-bug and predict exercises can't be passed as given");
  const starters = await pg.evaluate(ids => PB.filter(p => p.kind && p.st && ids.includes(p.id)).map(p => p.id), ids);
  const easy = [];
  for (const id of starters) {
    await open(pg, id);
    await pg.evaluate(id => $("#solve .edw-host")._ed.set(PBI[id].st), id);
    await pg.click("#ws-sub");
    if (/Accepted/.test(await verdict(pg))) easy.push(id);
  }
  check(easy.length === 0, `${starters.length} starter(s) all fail until fixed`, easy.join(", "));
  if (PART.length === 2) check(errors.length === 0, "No page errors" + (errors.length ? ": " + errors.slice(0, 5).join(" | ") : ""));
  if (ONLY.length || PART.length === 2) { await browser.close(); console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed"); process.exit(failures ? 1 : 0); }

  console.log("2. Safety: endless loops, Stop, errors");
  await open(pg, "h1");
  const cases = [
    ["endless while loop → TLE with line", "def two_sum(nums, target):\n    i = 0\n    while i < 3:\n        x = 1\n", /Time Limit Exceeded[\s\S]*Line 4/],
    ["infinite recursion → friendly error", "def two_sum(nums, target):\n    return two_sum(nums, target)\n", /RecursionError/],
    ["print spam → output limit", "def two_sum(nums, target):\n    while True:\n        print('x')\n", /Output limit/],
    ["syntax error → compile error", "def two_sum(nums, target)\n    return []\n", /Syntax Error/],
    ["missing return → hint", "def two_sum(nums, target):\n    pass\n", /forget[\s\S]*return/],
  ];
  for (const [name, code, re] of cases) { await setCode(pg, code); await pg.click("#ws-run"); check(re.test(await verdict(pg)), name); }
  await setCode(pg, "def two_sum(nums, target):\n    return sum(range(10**13))\n");
  await pg.click("#ws-run"); await pg.waitForTimeout(1200); await pg.click("#ws-stop");
  check(/Stopped/.test(await verdict(pg)), "Stop button ends a stuck run");
  await pg.evaluate(() => $("#solve .edw-host")._ed.set(PBI.h1.sol)); await pg.click("#ws-run");
  check(/passed/.test(await verdict(pg)), "Python works again after Stop");

  console.log("3. Editor shortcuts (CodeMirror)");
  await open(pg, "w1");
  await setCode(pg, "a = 1\nb = 2\n");
  await pg.click("#solve .cm-content");
  await pg.keyboard.press("Control+Home");
  await pg.keyboard.press("Alt+ArrowDown");
  check((await pg.evaluate(() => WS.ed.get())).startsWith("b = 2\na = 1"), "Alt+↓ moves a line down");
  await pg.keyboard.press("Control+/");
  check(/#\s?a = 1/.test(await pg.evaluate(() => WS.ed.get())), "Ctrl+/ toggles a comment");
  await pg.keyboard.press("Shift+Alt+ArrowDown");
  check((await pg.evaluate(() => WS.ed.get())).split("\n").filter(l => /a = 1/.test(l)).length === 2, "Shift+Alt+↓ copies a line");
  await pg.keyboard.press("Control+Shift+ArrowUp");
  check(await pg.evaluate(() => WS.ed.view.state.selection.ranges.length) === 2, "Ctrl+Shift+↑ adds a cursor");
  await pg.keyboard.press("Escape");

  console.log("4. Timer pause / resume / reset");
  await pg.click("#ws-timer");   // pause, restart and countdown live in the timer's menu
  await pg.click("#ws-tpause"); const a = await pg.textContent("#ws-timer"); await pg.waitForTimeout(1300);
  check(a === await pg.textContent("#ws-timer"), "Pause freezes the timer");
  await pg.click("#ws-tpause"); await pg.click("#ws-treset");
  check(/00:00/.test(await pg.textContent("#ws-timer")), "Reset goes back to 00:00");
  await pg.click('#ws-tmode [data-v="25"]');
  check(/2[45]:\d\d/.test(await pg.textContent("#ws-timer")), "the timer can count down from 25 minutes");
  await pg.click('#ws-tmode [data-v="0"]'); await pg.keyboard.press("Escape");
  check(await pg.evaluate(() => document.querySelector("#ws-tpop").hidden), "Escape closes the timer menu");

  console.log("4b. A right answer is never marked wrong");
  { const v = await pg.evaluate(async () => {
      const r = await runPy({ src: "def run(x): return x / 3\ndef f(x): return (run(x), [0.1 + 0.2])", tests: [["f(1)", "[0.3333333333, [0.3]]"], ["f(1)", "[0.34, [0.3]]"]], setup: "def run(x): return f(x)" });
      const j = await runJS({ src: "const f = () => [0.1 + 0.2]", tests: [["f()", "[0.3]"], ["f()", "[0.4]"]] });
      const marks = PB.filter(p => p.T && !isJS(p)).flatMap(p => p.T.slice(0, 3).map(t => caseHTML({ call: t[0], exp: t[1], got: t[1].replace(/(\d\.\d+)(?![\de])/g, "$10000000001"), ok: true }, p))).filter(h => /class="no"|badv/.test(h)).length;
      return { py: r.err || r.tests.map(t => t.ok), js: j.err || j.tests.map(t => t.ok), marks }; });
    check(JSON.stringify(v) === '{"py":[true,false],"js":[true,false],"marks":0}', "Rounding, a tuple for a list and own helper names are accepted, and shown as right " + JSON.stringify(v)); }

  console.log("5. Progress survives a reload");
  await open(pg, "h2");
  await setCode(pg, "# my saved attempt\n" + await pg.evaluate(() => PBI.h2.sol));
  await pg.click("#ws-sub"); await verdict(pg);
  await pg.evaluate(() => { location.hash = "python"; });
  await pg.click('#python [data-done] input');
  await pg.reload(); await pg.waitForTimeout(500);
  check(await pg.evaluate(() => !!solved.h2 && !!solved.h1), "Solved problems are remembered");
  check(await pg.evaluate(() => !!done.python), "'I finished this module' is remembered");
  await open(pg, "h2");
  check((await pg.evaluate(() => WS.ed.get())).startsWith("# my saved attempt"), "Your code is remembered");
  const exported = await pg.evaluate(() => store.exportAll());
  check(exported.data.solved && JSON.parse(exported.data.solved).h2 === true, "Export contains progress");

  console.log("6. Learning features: helpers, hints, build-ups, lesson layout, test yourself, auto-done, checkpoints");
  await open(pg, "lm4");
  check(/def measure/.test(await pg.evaluate(() => ($("#solve details.helpers") || {}).textContent || "")), "Problem page shows the helpers the tests use");
  await pg.click('#ws-ltabs button[data-t="hints"]');
  const nh = await pg.evaluate(() => hintsOf(PBI.lm4).length);
  for (let i = 0; i < nh; i++) { if (await pg.$("#ws-hint")) await pg.click("#ws-hint"); }
  check(nh >= 3 && await pg.evaluate(() => document.querySelectorAll("#solve .hintc").length) === nh, `Hints open one level at a time (${nh} levels)`);
  // progress saved before the sets became separate problems: everything still opens
  { const v = await pg.evaluate(() => { const old = PBI["bpy-start-1"].sol + "\n\n# Part 2: add this\n" + PBI["bpy-start-2"].sol; store.set("code:bpy-start-2", old); store.set("note:bpy-start-2", "my note"); solved["bpy-start-2"] = true; store.set("solved", solved); return old; });
    await open(pg, "bpy-start-2"); await pg.click("#ws-sub"); const a = await verdict(pg);
    check(/Accepted/.test(a) && await pg.evaluate(o => WS.ed.get() === o && /Solved/.test($("#ws-left .wchips").textContent), v), "Code, notes and solved marks saved by an earlier version still open and still pass", a);
    await pg.evaluate(() => { store.remove("note:bpy-start-2"); delete solved["bpy-start-2"]; store.set("solved", solved); }); await open(pg, "h2"); }
  // problems of a set stand alone: a clean editor, own examples, and the earlier function is given
  await pg.evaluate(() => { store.remove("code:bpy-start-2"); store.set("code:bpy-start-1", "# my own code"); });
  await open(pg, "bpy-start-2");
  { const g = await pg.evaluate(() => { const p = PBI["bpy-start-2"], el = $("#ws-left .given"); return { ed: WS.ed.get(), st: starter(p), sig: el ? $("pre", el).textContent : "", all: el ? el.textContent : "", body: PBI["bpy-start-1"].sol.split("\n").pop().trim() }; });
    check(g.ed.trim() === g.st.trim(), "A problem of a set starts from its own clean editor");
    check(/line_total\(/.test(g.sig) && !g.all.includes(g.body), "The function it needs is listed as already written, without its code", [g.sig, g.body]); }
  await setCode(pg, await pg.evaluate(() => PBI["bpy-start-2"].sol));
  await pg.click("#ws-sub"); check(/Accepted/.test(await verdict(pg)), "The given function is there when the code runs");
  { const v = await pg.evaluate(async () => { const out = []; for (const id of ["bpy-start-3", "bdsa-graph-3", "bhld-uber-3", "blld-template-3"]) { const p = PBI[id], r = await runPy({ src: p.sol, tests: p.T, norm: p.norm || "", setup: p.setup || "", pre: preOf(p) }); if (r.err || r.tests.some(t => !t.ok)) out.push(id); } return out; }); check(!v.length, "Given functions and classes work in the browser for other sets too", v); }
  { const ex = await pg.evaluate(() => { const by = {}; for (const p of PB) if (p.set) (by[p.set] = by[p.set] || []).push(exampleHTML(p)); return Object.entries(by).filter(([, v]) => new Set(v).size !== v.length).map(x => x[0]); }); check(!ex.length, "every problem in a set shows its own examples" + (ex.length ? ": " + ex.join(" ") : "")); }
  // examples read like steps, and SQL examples show tables; the result panel compares them the same way
  await open(pg, "bhld-caching-2");
  check(await pg.evaluate(() => /c = StatsLRU\(2\)\nc\.put/.test($("#ws-left .exs .pre code").textContent) && $("#ws-left .exs .exo").textContent.includes("(2, 1, 0.67)") && !/lambda/.test($("#ws-left").textContent)), "An example with several calls is shown step by step");
  await open(pg, "sq2");
  check(await pg.evaluate(() => { const e = $("#ws-left .exm"); return $("figcaption", e).textContent === "customers" && $(".sqout", e).textContent.includes("Cara") && !$("#ws-left .sqdoc"); }), "An SQL example shows its tables and the result");
  await setCode(pg, "def query():\n    return 'SELECT name FROM customers ORDER BY name'"); await pg.click("#ws-run"); await pg.waitForSelector("#ws-con .sqcmp", { timeout: 30000 }).catch(() => {});
  check(await pg.evaluate(() => { const f = $$(".sqcmp figure", $("#ws-con")).slice(0, 2); return f.length === 2 && f[0].className === "no" && /Dev/.test(f[0].textContent) && !/Dev/.test(f[1].textContent); }), "A wrong query shows your rows beside the expected ones");
  await pg.evaluate(() => store.remove("code:sq2"));
  // the reference solution is locked until the problem is solved, then shown with its walkthrough
  await pg.evaluate(() => { delete solved["lm4"]; });
  await open(pg, "lm4");
  await pg.click('#ws-ltabs button[data-t="sol"]');
  check(await pg.evaluate(() => !!$("#ws-left .sollock") && !$("#ws-left .solcode") && $('#ws-ltabs button[data-t="sol"]').dataset.ic === "lock"), "Before solving, the Solution tab is locked and shows no code");
  await setCode(pg, await pg.evaluate(() => PBI.lm4.sol));
  await pg.click("#ws-sub"); await verdict(pg);
  check(await pg.evaluate(() => $('#ws-ltabs button[data-t="sol"]').dataset.ic === "done" && !!$("#ws-con .ws-showsol")), "Passing every test unlocks the Solution tab straight away");
  await pg.click("#ws-con .ws-showsol");
  check(await pg.evaluate(() => { const c = $("#ws-left .solcode"); return !!c && c.textContent.includes(PBI.lm4.sol.split("\n")[0].trim()); }), "Once solved, the Solution tab shows the reference solution");
  check(await pg.evaluate(() => hintsOf(PBI.lm4).every(h => /What you need|fits together|plan/.test(h[0]))), "Hints are labelled by level: what you need, how it fits, the plan");
  await pg.click('#ws-ltabs button[data-t="desc"]');
  const descVid = await pg.evaluate(() => !!$("#ws-left .pvid"));
  await pg.click('#ws-ltabs button[data-t="learn"]');
  check(!descVid && await pg.evaluate(() => !!$("#ws-left .pvid") && !!$('#ws-left a[href="#c-' + lessonOfProb("lm4").c.id + '"]')), "The video and the lesson link sit in the Learn tab, not in the description");
  await open(pg, "h2");
  // a fresh learner: the drill only holds lessons they've started
  const before = await pg.evaluate(() => { const c = CI["py.vars"]; return { st: conStatus(c), pool: (DR.f = {}, DR.mode = "all", drillPool()).every(q => conStatus(CI[q.c]) >= 1) }; });
  check(before.pool, "The question drill only asks about lessons you've started");
  await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForTimeout(300);
  check(await pg.evaluate(() => conStatus(CI["py.vars"]) >= 1), "Opening a lesson marks it as started");
  const tabs = await pg.evaluate(() => [...document.querySelectorAll("#c-steps a")].map(a => a.textContent.replace(/^[\d✓]\s*/, "")).join("|"));
  check(tabs === "Learn|Practice|Test|Summary", `The lesson bar has the 4 steps: Learn, Practice, Test, Summary (${tabs})`);
  check(await pg.evaluate(() => !!$("#concept .hook") && !/Like you're 5|Prefer to watch|Going deeper|Worked example|Interview questions/.test($("#concept").textContent) && !$("#c-done") && !$("#concept .stsel")), "Lesson opens with the problem; old labels and the manual Done button are gone");
  { const v = await pg.evaluate(() => { const c = CI["py.vars"], b = [...document.querySelectorAll("#practice .plvl")]; return { n: document.querySelectorAll("#practice .plist > li").length, want: lessonList(c).length + 1, h: b.map(x => $("h3", x).textContent), first: $("#practice .plist a").getAttribute("href"), ex: "#solve-" + c.exr,
      seq: b.flatMap(x => [...x.querySelectorAll(".pi > a")].map(a => a.getAttribute("href").slice(7))), prob: lessonProblems(c).map(x => x.p.id) }; });
    check(v.n === v.want && v.h.join("|") === "Learn the tool|Use it|Combine it|Master it".split("|").filter(x => v.h.includes(x)).join("|") && v.h.length >= 3, "Practice is grouped into the four levels, in order", v.h);
    check(v.first === v.ex, "Level 1 starts with the lesson's exercise", v.first);
    check(JSON.stringify(v.seq) === JSON.stringify(v.prob), "The lesson's list and the problem page's ‹ › use the same order"); }
  { const v = await pg.evaluate(() => { const c = CI["py.vars"], keep = Object.assign({}, solved), S0 = lessonSteps(c).st.find(x => x.k === "practice"); lessonList(c).filter(x => x.p && x.t < 3).concat({ p: PBI[c.exr] }).forEach(x => { solved[x.p.id] = true; }); (c.xr || []).forEach((x, i) => { xatt[xrKey(c, i)] = "x"; });
      const S = lessonSteps(c).st.find(x => x.k === "practice"), hard = lessonSteps(c).hard; (c.xr || []).forEach((x, i) => { delete xatt[xrKey(c, i)]; }); for (const k in solved) if (!keep[k]) delete solved[k]; return { ok: S.ok, hard, was: S0.ok }; });
    check(v.ok && v.hard[1] > 0, "Levels 1 to 3 finish the practice step; level 4 is a bonus", v); }
  // the lesson's first typed question (its position depends on the lesson's mix of kinds)
  const tq = await pg.evaluate(() => { const qs = mcqOf(CI["py.vars"]), i = qs.findIndex(q => q.typed); return { i, a: String([].concat(qs[i].ans)[0]) }; });
  const box = `#concept .mcq[data-i="${tq.i}"]`;
  await pg.fill(box + " .chki", "definitely-not-the-answer"); await pg.click(box + " .chkb");
  check(/Not this time/.test(await pg.textContent(box + " .chkr")) && await pg.evaluate(b => document.querySelector(b + " .chki").disabled, box), "A wrong answer is marked and locks the question");
  await pg.click(box + " .mreset");
  await pg.fill(box + " .chki", tq.a); await pg.click(box + " .chkb");
  check(/Right/.test(await pg.textContent(box + " .chkr")) && await pg.evaluate(b => document.querySelector(b).classList.contains("ok"), box), "…reset one question, and a right answer");
  await pg.click("#m-resetall");
  check(await pg.evaluate(() => !document.querySelector("#concept .mcq.ok, #concept .mcq.bad")), "Reset all clears every answer");
  await pg.click('#c-aitabs button[data-m="explain"]');
  check(await pg.evaluate(() => !!$("#c-ai .ai-copy") && !$("#c-ai .ai-open") && !/Open in Claude/.test($("#concept").textContent)), "AI on the website: Copy prompt only, no Open in Claude");
  await pg.click('#c-aitabs button[data-m="explain"]'); await pg.waitForTimeout(500);
  check(await pg.evaluate(() => $("#c-aiw").offsetHeight === 0 && !$("#c-aitabs .on")), "clicking the open AI option again closes it");
  check(await pg.evaluate(() => { const c = CI["py.vars"]; return lessonContext(c).length > 1500 && lessonContext(c).includes(c.keys[0].replace(/<[^>]+>/g, "").slice(0, 20)); }), "Grade my explanation gets the whole lesson as context");
  const auto = await pg.evaluate(() => {
    const c = CI["py.vars"], was = conStatus(c);
    for (const it of lessonList(c)) { if (it.p) solved[it.p.id] = true; else xatt[xrKey(c, it.i)] = "a written attempt that is long enough to count"; }
    if (c.exr) solved[c.exr] = true;
    for (const q of mcqOf(c)) mcqSt[q.k] = { v: q.o ? q.a : [].concat(q.ans)[0], ok: true };
    return [was, conStatus(c)];
  });
  check(auto[0] < 2 && auto[1] >= 2, `A lesson finished under the old rule (everything in it) still counts as done (${auto})`);
  // the 4-step rule: Learn tick, core practice (Hard is a bonus), every question answered, Summary tick
  await pg.evaluate(() => { location.hash = "c-py.strings"; }); await pg.waitForTimeout(400);
  const four = await pg.evaluate(() => {
    const c = CI["py.strings"], out = [], snap = () => [conStatus(c), Math.round(lessonSteps(c).f * 100)];
    // start this lesson from nothing (the full run solves every problem earlier)
    for (const it of lessonList(c)) { if (it.p) delete solved[it.p.id]; else { delete xatt[xrKey(c, it.i)]; delete xdone[xrKey(c, it.i)]; } }
    if (c.exr) delete solved[c.exr];
    for (const q of mcqOf(c)) delete mcqSt[q.k];
    cst[c.id] = { o: 1 }; document.dispatchEvent(new CustomEvent("tic:prog"));
    out.push(snap());
    for (const it of lessonList(c)) if (it.t < 3) { if (it.p) solved[it.p.id] = true; else xatt[xrKey(c, it.i)] = "a written attempt that is long enough to count"; }
    if (c.exr) solved[c.exr] = true;
    for (const q of mcqOf(c)) mcqSt[q.k] = { v: q.o ? q.a : [].concat(q.ans)[0], ok: true };
    document.dispatchEvent(new CustomEvent("tic:prog")); out.push(snap());
    return { out, hard: lessonList(c).some(x => x.t === 3), steps: lessonSteps(c).st.length };
  });
  check(four.out[0][0] < 2 && four.out[1][0] < 2 && four.out[1][1] > four.out[0][1], `Practice and questions fill the bar but don't finish the lesson alone (${JSON.stringify(four)})`);
  await pg.check("#learn input[data-mark]"); await pg.waitForTimeout(150);
  await pg.check("#recap input[data-mark]"); await pg.waitForTimeout(400);
  const fin = await pg.evaluate(() => [conStatus(CI["py.strings"]), document.querySelector(".lpct").textContent, document.querySelectorAll("#c-steps .lseg.ok").length, !!document.querySelector("#c-fin .donecard"), document.querySelector("#c-fin").innerText]);
  check(fin[0] >= 2 && fin[1] === "100%" && fin[2] === four.steps && fin[3], `Ticking Watched and the summary finishes the lesson, with Hard as a bonus (${fin.slice(0, 4)})`);
  check(/Next lesson|Start Chapter/.test(fin[4]), "The finished lesson offers the next lesson (or next chapter)", fin[4].slice(0, 80));
  await pg.uncheck("#recap input[data-mark]"); await pg.waitForTimeout(300);
  const back = await pg.evaluate(() => [conStatus(CI["py.strings"]), document.querySelector(".lpct").textContent, !!document.querySelector("#c-fin .donecard")]);
  check(back[0] < 2 && back[1] !== "100%" && !back[2], `Unticking a step takes the lesson back down (${back})`);
  // a whole chapter done: the chapter page says so and points to the next chapter
  const chd = await pg.evaluate(() => {
    const ch = courseChapters()[0];
    for (const c of ch.ls) { cst[c.id] = Object.assign({}, cst[c.id], { v: 1, r: 1, sm: 1 }); for (const it of lessonList(c)) if (it.t < 3) { if (it.p) solved[it.p.id] = true; else xatt[xrKey(c, it.i)] = "a written attempt that is long enough to count"; } if (c.exr) solved[c.exr] = true; for (const q of mcqOf(c)) mcqSt[q.k] = { v: q.o ? q.a : [].concat(q.ans)[0], ok: true }; }
    store.set("cst", cst); location.hash = "ch-" + ch.no; return ch.no;
  });
  await pg.waitForTimeout(400);
  // a chapter needs two things: its lessons and its checkpoint
  const left = await pg.evaluate(() => { const X = chState(courseChapters()[0]), h = document.querySelector("#chapter .cpleft"); return [X.all, X.done, !!document.querySelector("#chapter .donecard"), h ? h.innerText : "", !!(h && h.querySelector('a[href="#cp-1"]'))]; });
  check(left[0] && !left[1] && !left[2] && /checkpoint/i.test(left[3]) && left[4], "With every lesson done the chapter isn't finished yet: it asks for the checkpoint", left.slice(0, 4));
  await pg.evaluate(() => { location.hash = "course"; }); await pg.waitForTimeout(300);
  const half = await pg.evaluate(() => { const c = document.querySelector('#course .chcard[href="#ch-1"]'); return [c.classList.contains("done"), /Checkpoint left/.test(c.innerText), /chapters/.test(document.querySelector("#course .cpstats").innerText) && /· 0 of/.test(document.querySelector("#course .cpstats").innerText)]; });
  check(!half[0] && half[1] && half[2], "The course page marks that chapter as 'Checkpoint left', not complete", half);
  await pg.evaluate(() => { const cp = store.get("cp", {}); cp[1] = { pass: Date.now() }; store.set("cp", cp); location.hash = "ch-1"; }); await pg.waitForTimeout(400);
  const cht = await pg.evaluate(() => document.querySelector("#chapter .donecard") ? document.querySelector("#chapter .donecard").innerText : "");
  check(/complete/i.test(cht) && /Start Chapter 2/.test(cht), "A finished chapter shows a Chapter complete card with a button to the next chapter", cht.slice(0, 100));
  await pg.evaluate(() => { location.hash = "course"; }); await pg.waitForTimeout(400);
  const cp = await pg.evaluate(() => [!!document.querySelector("#course .cphero .ring"), document.querySelectorAll("#course .chcard .lpips").length, document.querySelectorAll("#course .partprog").length, !!document.querySelector("#course .chcard.done .chbadge")]);
  check(cp[0] && cp[1] === await pg.evaluate(() => courseChapters().length) && cp[2] === await pg.evaluate(() => COURSE.length) && cp[3], `The course page shows overall, part and chapter progress (${cp})`);
  // Test yourself mixes kinds: a "what does this print?" question takes a typed answer, shows the code, and locks
  await pg.evaluate(() => { location.hash = "c-pydeep.names"; }); await pg.waitForTimeout(300);
  const mix = await pg.evaluate(() => { const qs = mcqOf(CI["pydeep.names"]); return { i: qs.findIndex(q => q.typed === "out" && q.code), kinds: new Set(qs.map(q => q.typed || "mc")).size }; });
  check(mix.kinds >= 3, `A reworked lesson mixes question kinds (${mix.kinds} kinds)`);
  const ob = `#concept .mcq[data-i="${mix.i}"]`;
  check(await pg.evaluate(b => !!document.querySelector(b + " pre.mcode") && /output/i.test(document.querySelector(b + " .mkind").textContent), ob), "An output question shows its code and kind label");
  await pg.fill(ob + " textarea", await pg.evaluate(i => [].concat(mcqOf(CI["pydeep.names"])[i].ans)[0], mix.i));
  await pg.click(ob + " .chkb");
  check(await pg.evaluate(b => document.querySelector(b).classList.contains("ok") && document.querySelector(b + " textarea").disabled, ob), "…a typed output answer is marked right and can't be edited");
  await pg.click(ob + " .mreset");
  await pg.evaluate(() => { location.hash = "cp-1"; }); await pg.waitForTimeout(300);
  check(/Checkpoint/.test(await pg.textContent("#chapter h1")) && !!await pg.$("#cp-start"), "Chapter checkpoint page opens");
  await pg.click("#cp-start"); await pg.waitForTimeout(200);
  check(await pg.evaluate(() => document.querySelectorAll('#chapter .ladder a[href^="#solve-"]').length) >= 3, "Starting the checkpoint reveals its problems");
  {
    // passing it: enough of its problems solved again after the start. It stays passed after "Start over".
    const r = await pg.evaluate(async () => {
      const ch = courseChapters()[1], cp = store.get("cp", {}), at = store.get("solvedAt", {}), ps = cpProbs(ch), need = Math.ceil(ps.length * 5 / 6);
      cp[ch.no] = { start: Date.now() - 1000 }; store.set("cp", cp); const before = cpPassed(ch);
      ps.slice(0, need - 1).forEach(p => { at[p.id] = Date.now(); }); store.set("solvedAt", at); const short = cpPassed(ch);
      at[ps[need - 1].id] = Date.now(); store.set("solvedAt", at); const pass = cpPassed(ch);
      openCheckpoint(ch.no); const said = /Passed/.test(document.querySelector("#chapter").innerText), kept = !!store.get("cp", {})[ch.no].pass;
      document.querySelector("#cp-reset").click(); return [before, short, pass, said, kept, cpPassed(ch), chState(ch).done];
    });
    check(!r[0] && !r[1] && r[2] && r[3] && r[4] && r[5] && !r[6], "A checkpoint is passed with 5 of 6 solved again, stays passed, and alone doesn't finish the chapter", r);
  }

  console.log("7. Problem pages follow the lesson and its chapter");
  {
    const want = await pg.evaluate(() => lessonProblems(CI["lld.command"]).map(x => x.p.id));
    const next96 = await pg.evaluate(() => lessonProblems(CI["lld.template"])[0].p.id);
    await pg.evaluate(() => { location.hash = "c-lld.command"; }); await pg.waitForTimeout(250);
    await pg.evaluate(id => { location.hash = "solve-" + id; }, want[0]); await pg.waitForTimeout(350);
    const side = await pg.evaluate(() => {
      const open = document.querySelector("#ws-side details[open]");
      return { ch: (document.querySelector("#ws-side .psh") || {}).textContent || "", open: open ? open.querySelector(".pnum").textContent : "",
        rows: open ? [...open.querySelectorAll(".prow2")].map(a => a.getAttribute("href").slice(7)) : [],
lv: open ? [...open.querySelectorAll(".pgh")].map(x => x.textContent) : [] };
    });
    check(/Chapter 9/.test(side.ch) && side.open === "9.5", "the side list shows chapter 9 with lesson 9.5 open", side);
    check(JSON.stringify(side.rows) === JSON.stringify(want), "lesson 9.5's rows are its own problems, in lesson order", side.rows);
    check(side.lv.length >= 3 && side.lv[0] === "1 · Learn the tool", "the side list groups them by level", side.lv);
    const seen = [await pg.evaluate(() => WS.id)];
    for (let i = 0; i < want.length; i++) { await pg.click("#ws-next"); await pg.waitForTimeout(220); seen.push(await pg.evaluate(() => WS.id)); }
    check(JSON.stringify(seen) === JSON.stringify(want.concat([next96])), "› walks the lesson in order, then into lesson 9.6", seen);
    await pg.click("#ws-prev"); await pg.waitForTimeout(220);
    check(await pg.evaluate(() => WS.id) === want[want.length - 1], "‹ from lesson 9.6 comes back to 9.5's last problem");
    // the arena keeps its own order and shows no side list
    await pg.evaluate(() => { location.hash = "arena"; }); await pg.waitForTimeout(300);
    const rows = await pg.evaluate(() => [...document.querySelectorAll("#af-table tr.pr a[href^='#solve-']")].slice(0, 2).map(a => a.getAttribute("href").slice(7)));
    await pg.click(`#af-table a[href="#solve-${rows[0]}"]`); await pg.waitForTimeout(300);
    check(!(await pg.$("#ws-side")), "from the arena, the problem page has no chapter list");
    await pg.click("#ws-next"); await pg.waitForTimeout(220);
    check(await pg.evaluate(() => WS.id) === rows[1], "from the arena, › goes to the arena's next row", rows);
    // narrow screen: the list is a drawer behind the Chapter button
    await pg.setViewportSize({ width: 420, height: 860 });
    await pg.evaluate(() => { location.hash = "c-lld.command"; }); await pg.waitForTimeout(250);
    await pg.evaluate(id => { location.hash = "solve-" + id; }, want[1]); await pg.waitForTimeout(350);
    const hidden = await pg.evaluate(() => { const r = document.querySelector("#ws-side").getBoundingClientRect(); return r.right <= 0; });
    await pg.click("#ws-sidebtn"); await pg.waitForFunction(() => document.querySelector("#ws-side").getBoundingClientRect().left >= -1, null, { timeout: 3000 }).catch(() => {});
    const shown = await pg.evaluate(() => document.querySelector("#ws-side").getBoundingClientRect().left >= -1);
    check(hidden && shown, "on a phone the list opens as a drawer from the Chapter button", { hidden, shown });
    await pg.click(`#ws-side a[href="#solve-${want[2]}"]`); await pg.waitForTimeout(350);
    check(await pg.evaluate(() => WS.id) === want[2], "choosing a problem in the drawer opens it");
    await pg.setViewportSize({ width: 1400, height: 900 });
  }

  console.log("7b. The coding page: panes, own test cases, submissions, notes, editor menu, reviews");
  {
    await pg.evaluate(() => { localStorage.removeItem("tic-device:split"); }); await open(pg, "w1"); await open(pg, "h1");
    const desc = await pg.evaluate(() => [...document.querySelectorAll("#ws-left > *")].map(e => e.className || e.tagName));
    const at = c => desc.findIndex(x => x.split(" ").includes(c));
    check(at("ptitle") === 0 && at("wchips") === 1 && at("wprob") === 2 && at("exm") === 3 && (at("cons") < 0 || at("cons") > at("exm")), "description order: title, chips, problem, examples, constraints", desc);
    check(/nums = \[2, 7, 11, 15\], target = 9/.test(await pg.innerText("#ws-left .exm")), "examples name the inputs");
    check(await pg.evaluate(() => { const t = i => { const d = document.createElement("div"); d.innerHTML = exampleHTML(PBI[i]); return d.textContent; }; return /203\.0\.113\.0\/24/.test(t("sc12")) && !/RULES/.test(t("sc12")) && /LAT = list\(range\(1, 101\)\)/.test(t("sd34")) && /SETTERS\['count'\]/.test(t("wb11")); }), "examples show the data itself, not only its name");
    const odd = await pg.evaluate(() => PB.filter(p => { const a = namedArgs(p, p.T[0][0]); return a && a.some(([n, v]) => !/^\w+$/.test(n) || !v); }).map(p => p.id));
    check(!odd.length && await pg.evaluate(() => PB.filter(p => namedArgs(p, p.T[0][0])).length > 1000 && namedArgs(PBI[CI["py.vars"].exr], PBI[CI["py.vars"].exr].T[0][0]) === null), "input names are clean, and left out when a problem has several functions", odd.slice(0, 5));
    check(await pg.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(); return r("#ws-sub").top >= r(".wed").bottom && r(".wed").left >= r(".wl").right && document.documentElement.scrollHeight <= innerHeight; }), "Run and Submit sit under the editor and the page itself never scrolls");
    const box = q => pg.evaluate(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]; }, q);
    const drag = async (q, dx, dy) => { const [x, y] = await box(q); await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + dx, y + dy, { steps: 6 }); await pg.mouse.up(); await pg.waitForTimeout(60); };
    const w0 = (await box(".wl"))[2], h0 = (await box(".wed"))[3];
    await drag('.wdiv[data-ax="x"]', 150, 0); await drag('.wdiv[data-ax="y"]', 0, -120);
    const w1 = (await box(".wl"))[2], h1 = (await box(".wed"))[3];
    check(Math.abs(w1 - w0 - 150) < 8 && Math.abs(h0 - h1 - 120) < 8, "both dividers follow the mouse", [w0, w1, h0, h1]);
    await open(pg, "w1"); await open(pg, "h1");
    check(Math.abs((await box(".wl"))[2] - w1) < 2, "the sizes are remembered");
    await pg.dblclick('.wdiv[data-ax="x"]'); await pg.dblclick('.wdiv[data-ax="y"]');
    check(Math.abs((await box(".wl"))[2] - w0) < 2 && Math.abs((await box(".wed"))[3] - h0) < 2, "a double-click puts them back");
    await pg.focus('.wdiv[data-ax="x"]'); await pg.keyboard.press("ArrowRight");
    check((await box(".wl"))[2] > w0 + 10, "the arrow keys move a divider too"); await pg.keyboard.press("Home");
    // your own test case
    await setCode(pg, await pg.evaluate(() => PBI.h1.sol));
    await pg.click("#ws-addcase"); await pg.fill('#ws-con textarea[data-k="0"]', "[5, 1, 4]"); await pg.fill('#ws-con textarea[data-k="1"]', "9");
    await pg.click("#ws-run"); await verdict(pg);
    check(await pg.evaluate(() => { const b = document.querySelector("#ws-con .cases button:last-child"); return /Yours 1/.test(b.textContent) && b.classList.contains("ok") && b.classList.contains("on"); }), "your own case runs with the others and is the one shown");
    await setCode(pg, "def two_sum(nums, target):\n    print('looking')\n    return [0, 1]\n"); await pg.click("#ws-run"); await verdict(pg);
    await pg.click("#ws-con .cases button:last-child");
    const yours = await pg.evaluate(() => [...document.querySelectorAll("#ws-con .casebox:not([hidden]) .wins > div")].map(d => d.innerText.replace(/\s+/g, " ").trim()));
    check(yours.includes("nums = [5, 1, 4]") && yours.includes("Your output [0, 1]") && yours.includes("Expected [0, 2]") && yours.includes("Printed looking"), "a wrong answer shows inputs, output, the right answer and what was printed", yours);
    await pg.click('#ws-ctabs [data-t="cases"]'); await pg.click('#ws-con [data-c="3"]'); await pg.fill('#ws-con textarea[data-k="0"]', "[5, 1"); await pg.click("#ws-run"); await verdict(pg);
    check(/Your case 1 was skipped/.test(await pg.innerText("#ws-con")), "a case that can't be read is skipped with the reason");
    await open(pg, "w1"); await open(pg, "h1");
    check(await pg.evaluate(() => document.querySelectorAll("#ws-con .wcases [data-c]").length) === 4, "your case is still there later");
    await pg.click('#ws-con [data-c="3"]'); await pg.click("#ws-delcase");
    check(await pg.evaluate(() => document.querySelectorAll("#ws-con .wcases [data-c]").length === 3 && !store.get("cases:h1", []).length), "Remove takes it away");
    // submissions and notes
    await pg.evaluate(() => { store.remove("subs:h1"); });
    await setCode(pg, "# first try\ndef two_sum(nums, target):\n    return []\n"); await pg.click("#ws-sub"); await verdict(pg);
    await setCode(pg, await pg.evaluate(() => PBI.h1.sol)); await pg.click("#ws-sub"); await verdict(pg);
    await pg.click('#ws-ltabs button[data-t="subs"]');
    const subs = await pg.evaluate(() => [...document.querySelectorAll(".wsubs summary b")].map(b => b.textContent));
    check(subs.join() === "Accepted,Wrong Answer", "every Submit is kept, newest first", subs);
    pg.once("dialog", d => d.accept());
    await pg.click(".wsubs details:last-child summary"); await pg.click(".wsubs details:last-child .wload");
    check((await pg.evaluate(() => WS.ed.get())).startsWith("# first try"), "an earlier try goes back into the editor");
    check(await pg.evaluate(() => { for (let i = 0; i < 30; i++) KEEP.addSub("w9", { t: i, ok: false, v: "x", c: "y".repeat(30000) }); const n = KEEP.subs("w9"), size = store.keys().filter(k => k.startsWith("subs:")).reduce((s, k) => s + JSON.stringify(store.get(k)).length, 0); store.remove("subs:w9"); return n.length <= 20 && n[0].t === 29 && size <= 200000; }), "old tries are dropped so the saved data stays small");
    await pg.click('#ws-ltabs button[data-t="notes"]'); await pg.fill("#ws-notes", "Store what I have seen."); await pg.waitForTimeout(450);
    await open(pg, "w1"); await open(pg, "h1"); await pg.click('#ws-ltabs button[data-t="notes"]');
    check(await pg.inputValue("#ws-notes") === "Store what I have seen.", "notes save by themselves");
    // the editor's own menu, full screen, suggestions
    const fs = () => pg.evaluate(() => getComputedStyle(document.querySelector("#solve .cm-content")).fontSize), f0 = await fs();
    await pg.click("#ws-edset"); await pg.click(`#ws-edpop [data-k="fs"] button:last-child`);
    check(await fs() !== f0, "text size changes from the editor's menu"); await pg.evaluate(() => { SET.fs = "m"; saveSettings(); }); await pg.keyboard.press("Escape");
    await pg.click("#ws-full"); const big = (await box(".wed"))[2]; await pg.keyboard.press("Escape");
    check(big === 1400 && (await box(".wed"))[2] < 1000, "full screen fills the window and Escape leaves it");
    await setCode(pg, "nums = []\n"); await pg.click("#solve .cm-content"); await pg.keyboard.press("Control+End"); await pg.keyboard.type("nums.app", { delay: 40 });
    await pg.waitForSelector(".cm-tooltip-autocomplete", { timeout: 3000 }).catch(() => {});
    check(/append/.test(await pg.evaluate(() => (document.querySelector(".cm-tooltip-autocomplete") || {}).textContent || "")), "suggestions appear while typing"); await pg.keyboard.press("Escape");
    // a review that is due says so, and finishing it works
    for (const n of [0, 9]) {
      await pg.evaluate(n => { resolve.h1 = { due: Date.now() - 1000, n, i: n, step: n }; }, n); await open(pg, "w1"); await open(pg, "h1");
      await setCode(pg, await pg.evaluate(() => PBI.h1.sol)); await pg.click("#ws-sub");
      check(/Accepted/.test(await verdict(pg)), "a due review can be finished (" + n + ")");
    }
  }

  console.log("8. Phone layout: drawers, no tab bar, contents of a lesson");
  {
    await pg.setViewportSize({ width: 390, height: 844 });
    await pg.evaluate(() => { location.hash = "home"; }); await pg.waitForTimeout(350);
    check(!(await pg.$("#tabbar")), "phones have no bottom tab bar");
    check(!(await pg.isVisible("#nav-back")) && !(await pg.isVisible("#nav-fwd")), "phones have no ← → arrows: Back does that");
    const tgt = await pg.evaluate(() => ["#sb-toggle", "#sync-btn", "#set-btn"].every(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.width >= 44 && r.height >= 44; }));
    check(tgt, "the top bar's buttons are easy targets (at least 44 px)");
    await pg.click("#sb-toggle"); await pg.waitForTimeout(400);
    const side = await pg.evaluate(() => { const s = document.querySelector("#side"), r = s.getBoundingClientRect(), card = document.querySelector("#side .sbcard"); return [document.body.classList.contains("sb-open"), document.querySelector("#sb-toggle").getAttribute("aria-expanded"), r.left, r.bottom <= innerHeight + 1, !!card && /lessons/.test(card.textContent) && !!card.querySelector(".ring, .sbgo")]; });
    check(side[0] && side[1] === "true" && Math.abs(side[2]) < 2 && side[3], "☰ opens the menu from the left, full height, nothing covering it", side);
    check(side[4], "the menu starts with your progress and what to do next", side);
    await pg.click("#scrim", { position: { x: 380, y: 400 } }); await pg.waitForTimeout(400);
    check(await pg.evaluate(() => !document.body.classList.contains("sb-open")), "tapping outside closes the menu");
    // the lesson's contents on the right
    await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForTimeout(500);
    check(await pg.isVisible("#toc-btn"), "a lesson has a Contents button");
    const swipe = (x0, x1, sel) => pg.evaluate(([x0, x1, sel]) => {
      const el = document.querySelector(sel) || document.body, y = Math.min(innerHeight - 50, Math.max(150, el.getBoundingClientRect().top + 10));
      const mk = (type, x) => { const t = new Touch({ identifier: 1, target: el, clientX: x, clientY: y }); el.dispatchEvent(new TouchEvent(type, { touches: type === "touchend" ? [] : [t], changedTouches: [t], bubbles: true })); };
      mk("touchstart", x0); for (let i = 1; i <= 8; i++) mk("touchmove", x0 + (x1 - x0) * i / 8); mk("touchend", x1);
    }, [x0, x1, sel]);
    await pg.evaluate(() => window.scrollTo(0, 0));
    await swipe(340, 60, "#concept .hook"); await pg.waitForTimeout(450);
    check(await pg.evaluate(() => DRAWER.which()) === "toc", "swiping right to left opens the lesson's contents");
    const toc = await pg.evaluate(() => [...document.querySelectorAll("#toc .tocstep")].map(x => x.textContent).join("|"));
    check(/Learn/.test(toc) && /Practice/.test(toc) && /Summary/.test(toc), "the contents are grouped by the lesson's steps", toc);
    await swipe(60, 340, "#toc"); await pg.waitForTimeout(450);
    check(await pg.evaluate(() => DRAWER.which()) === null, "swiping it back closes it");
    await swipe(40, 330, "#concept .hook"); await pg.waitForTimeout(450);
    check(await pg.evaluate(() => DRAWER.which()) === "side", "swiping left to right opens the menu");
    check(await pg.evaluate(() => { const a = document.querySelector("#side a.sl.on"); return !!a && a.getAttribute("href") === "#c-py.vars"; }), "the menu shows the chapter's lessons, with this one highlighted");
    await pg.evaluate(() => DRAWER.close()); await pg.waitForTimeout(350);
    await pg.evaluate(() => document.querySelector("#concept pre").scrollIntoView({ block: "center" }));
    await swipe(340, 60, "#concept pre"); await pg.waitForTimeout(400);
    check(await pg.evaluate(() => DRAWER.which()) === null, "a swipe on code is left alone (code scrolls sideways)");
    await pg.click("#toc-btn"); await pg.waitForTimeout(400);
    await pg.click("#toc-list .tocl >> text=Summary"); await pg.waitForTimeout(1600);
    const jump = await pg.evaluate(() => { const r = document.querySelector("#recap h2").getBoundingClientRect(), bar = document.querySelector("#c-steps").getBoundingClientRect(); return [DRAWER.which(), Math.round(r.top), Math.round(bar.bottom)]; });
    check(jump[0] === null && jump[1] >= jump[2] - 2 && jump[1] < jump[2] + 80, "a contents link closes the drawer and scrolls to that heading, just under the lesson bar", jump);
    check(await pg.evaluate(() => { const s = document.querySelector(".lscroll span").style.transform; return /scaleX\(0\.[1-9]|scaleX\(1/.test(s); }), "the thin line under the lesson bar shows how far down you've read");
    // The Android app's Back button calls window.TICBack()
    await pg.evaluate(() => { location.hash = "home"; }); await pg.waitForTimeout(200);
    await pg.evaluate(() => { location.hash = "course"; }); await pg.waitForTimeout(200);
    await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForTimeout(300);
    await pg.click("#toc-btn"); await pg.waitForTimeout(150);
    const b0 = await pg.evaluate(() => [TICBack(), DRAWER.which(), location.hash]);
    await pg.click("#sb-toggle"); await pg.waitForTimeout(150);
    const b1 = await pg.evaluate(() => [TICBack(), DRAWER.which(), location.hash]);
    await pg.click("#set-btn"); await pg.waitForTimeout(150);
    const b2 = await pg.evaluate(() => [TICBack(), document.querySelector("#settings").open, location.hash]);
    const b3 = await pg.evaluate(() => TICBack()); await pg.waitForTimeout(300);
    const h3 = await pg.evaluate(() => location.hash);
    check(b0[0] && b0[1] === null && b1[0] && b1[1] === null && b1[2] === "#c-py.vars" && b2[0] && !b2[1] && b3 && h3 === "#course",
      "app Back closes the contents, the menu, then Settings, then goes to the previous page", { b0, b1, b2, b3, h3 });
    let n = 0; while (await pg.evaluate(() => TICBack()) && n < 400) { n++; await pg.waitForTimeout(30); }
    check(n < 400 && (await pg.evaluate(() => TICBack())) === false, "at the first page Back reports there's nowhere left, so the app closes");
    // drawers open below the top bar, which stays visible and usable
    await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForTimeout(400);
    await pg.evaluate(() => { window._hap = []; window.haptic = k => _hap.push(k); });
    await pg.click("#toc-btn"); await pg.waitForTimeout(450);
    const below = await pg.evaluate(() => { const h = document.querySelector("header.top").getBoundingClientRect(), t = document.querySelector("#toc").getBoundingClientRect(), e = document.elementFromPoint(20, h.top + h.height / 2); return [Math.round(t.top), Math.round(h.bottom), !!(e && e.closest("header")), document.querySelector("#toc-btn").getAttribute("aria-expanded")]; });
    check(below[0] >= below[1] - 1 && below[2] && below[3] === "true", "the contents open below the top bar, which stays visible and clickable", below);
    check(await pg.evaluate(() => !!document.querySelector("#toc .tochead .ring, #toc .tochead svg") && /of 4 steps/.test(document.querySelector("#toc .tochead").textContent)), "the contents start with the lesson's progress ring and steps done");
    // press and hold, then slide: scrub to an entry and jump there on release
    const sc = await pg.evaluate(() => { document.querySelector("#toc").scrollTop = 0; const a = [...document.querySelectorAll("#toc-list .tocl")]; const q = i => { const r = a[i].getBoundingClientRect(); return [r.left + 60, r.top + r.height / 2]; }; return [q(0), q(2), a[2].dataset.tgt]; });
    await pg.evaluate(([p0, p1]) => {
      const el = document.elementFromPoint(p0[0], p0[1]);
      const mk = (type, x, y) => { const t = new Touch({ identifier: 3, target: el, clientX: x, clientY: y }); el.dispatchEvent(new TouchEvent(type, { touches: type === "touchend" ? [] : [t], changedTouches: [t], bubbles: true, cancelable: true })); };
      mk("touchstart", p0[0], p0[1]);
      window._scrub = () => { for (let i = 1; i <= 5; i++) mk("touchmove", p0[0], p0[1] + (p1[1] - p0[1]) * i / 5); };
      window._lift = () => mk("touchend", p1[0], p1[1]);
    }, sc);
    await pg.waitForFunction(() => document.querySelector("#toc").classList.contains("scrubbing"), null, { timeout: 3000 }).catch(() => {});
    await pg.evaluate(() => _scrub()); await pg.waitForTimeout(150);
    const mid = await pg.evaluate(() => [document.querySelector("#toc").classList.contains("scrubbing"), (document.querySelector("#toc-list .tocl.scr") || {}).dataset?.tgt, !document.querySelector(".scrubtip").hidden]);
    check(mid[0] && mid[1] === sc[2] && mid[2], "holding an entry and sliding picks the entry under the finger, with a bubble", { mid, want: sc[2] });
    await pg.evaluate(() => _lift()); await pg.waitForTimeout(1800);
    const land = await pg.evaluate(t => [DRAWER.which(), Math.round(document.getElementById(t).getBoundingClientRect().top), Math.round(stickyOffset()), _hap.slice()], sc[2]);
    check(land[0] === null && Math.abs(land[1] - land[2]) < 40, "letting go closes the contents and jumps to that entry" + (land[0] === null && Math.abs(land[1] - land[2]) < 40 ? "" : " " + JSON.stringify(land)));
    check(land[3].includes("tick") && land[3].includes("success"), "scrubbing gives a light tick per entry and a confirm on release", land[3]);
    // no sideways scrolling on a small phone
    await pg.setViewportSize({ width: 360, height: 760 });
    const over = [];
    for (const h of ["course", "ch-2", "c-py.vars", "arena", "tracker", "drill"]) { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(450); if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) over.push(h); }
    check(!over.length, "no page scrolls sideways at 360 px", over);
    // the reminder and app-version settings show only inside the Android app
    check(await pg.evaluate(() => document.querySelector("#set-daily").closest(".srow").hidden && document.querySelector("#set-appver").closest(".srow").hidden), "the website hides the app-only settings (daily reminder, app version)");
    await pg.setViewportSize({ width: 1400, height: 900 });
    await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForTimeout(400);
    check(await pg.isVisible("#nav-back") && await pg.isVisible("#side .sbcard"), "wider screens keep the ← → arrows and the menu as a column");
    const vw = await pg.evaluate(() => { const v = document.querySelector("#concept .vbest .vcard"); return v ? [v.offsetWidth, document.querySelector("#concept").offsetWidth] : null; });
    check(!vw || vw[0] >= Math.min(900, vw[1] * 0.9), "the lesson's video fills the column", vw);
  }

  // the interactive part: the first-visit guide, the plus buttons by keyboard, no pulse with animations off
  {
    const cx = await browser.newContext({ viewport: { width: 390, height: 800 } }), g = await cx.newPage(); g.on("pageerror", e => errors.push(e.message));
    await g.route(/^https?:/, r => r.abort());
    const open = async () => { await g.goto(pg.url().split("#")[0] + "#c-dsa.graph"); await g.waitForSelector(".pz-box"); if (await g.isVisible("[data-p=start]")) await g.click("[data-p=start]"); await g.waitForSelector(".pz-stage > *"); await g.evaluate(() => document.querySelector(".pz-pic").scrollIntoView({ block: "center" })); await g.waitForTimeout(600); };
    await open(); check(await g.isVisible(".pz-guide"), "the first visit starts the guide of the interactive part");
    for (let k = 0; k < 4; k++) await g.click(".pz-guide [data-g=next]");
    check(!await g.$(".pz-guide") && !await g.$(".pz-ring"), "the guide ends after four steps and cleans up");
    const sg = await g.evaluate(() => { const v = document.querySelector("#concept"), k = [...document.querySelectorAll("[class*='sh-']")].filter(e => !e.innerHTML.trim()).length; return { bare: [...v.querySelectorAll(".lsec>h2,.pz-h h2")].filter(h => !h.querySelector("svg.sh")).map(h => h.textContent), empty: k, steps: v.querySelectorAll(".lseg .sh").length, toc: document.querySelectorAll("#toc-list .sh").length }; });
    check(!sg.bare.length && !sg.empty && sg.steps >= 3 && sg.toc >= 5, "every part of a lesson has its shape, in the page, the step bar and the contents", sg);
    await g.reload(); await open(); check(!await g.$(".pz-guide"), "the guide shows only once");
    await g.click("[data-p=how]"); await g.click("[data-d=tour]"); check(await g.isVisible(".pz-guide"), "How to play opens the guide again");
    await g.click(".pz-guide [data-g=end]"); check(!await g.$(".pz-guide"), "the guide can be skipped");
    await g.focus("[data-sec=code]"); await g.keyboard.press("Enter"); check(await g.isVisible(".pz-code pre") && await g.getAttribute("[data-sec=code]", "aria-expanded") === "true", "the keyboard opens the code");
    await g.reload(); await open(); check(await g.isVisible(".pz-code pre"), "an open part stays open after a reload");
    await g.focus("[data-sec=code]"); await g.keyboard.press("Space"); check(!await g.isVisible(".pz-code pre"), "and the keyboard closes it");
    await g.evaluate(() => { SET.anim = "off"; saveSettings(); }); await g.click("[data-p=which]");
    check(await g.evaluate(() => { const e = document.querySelector(".pz-stage .pulse"); return !!e && getComputedStyle(e).animationName === "none"; }), "with animations off, nothing pulses");
    await g.evaluate(() => { SET.play = "all"; saveSettings(); PLAYER.refresh(); }); check(await g.isVisible(".pz-in") && await g.isVisible(".pz-foot"), "the setting Everything opens all parts");
    await cx.close();
  }

  check(errors.length === 0, "No page errors" + (errors.length ? ": " + errors.slice(0, 5).join(" | ") : ""));
  await browser.close();
  console.log(failures ? `\n${failures} check(s) FAILED` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
