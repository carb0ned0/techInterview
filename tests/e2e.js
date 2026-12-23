// End-to-end checks for the course. Usage: node tests/e2e.js [path-to-html] [--quick]
// Needs: npm i playwright && npx playwright install chromium (Pyodide loads from the internet).
const { chromium } = require("playwright");
const path = require("path");

const file = path.resolve(process.argv.find(a => a.endsWith(".html")) || path.join(__dirname, "..", "index.html"));
const QUICK = process.argv.includes("--quick");
const ONLY = (process.argv.find(a => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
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
  const ids = ONLY.length ? ONLY : await pg.evaluate(q => q ? ["h1", "ll1", "tr10", "x1", "st7", "pc11", "dp3", "lw1", "lw3"] : PB.map(p => p.id), QUICK);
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
  if (ONLY.length) { await browser.close(); console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed"); process.exit(failures ? 1 : 0); }

  console.log("2. Safety: endless loops, Stop, errors");
  await open(pg, "h1");
  const cases = [
    ["endless while loop → TLE with line", "def two_sum(nums, target):\n    i = 0\n    while i < 3:\n        x = 1\n", /Time Limit Exceeded[\s\S]*Line 4/],
    ["infinite recursion → friendly error", "def two_sum(nums, target):\n    return two_sum(nums, target)\n", /RecursionError/],
    ["print spam → output limit", "def two_sum(nums, target):\n    while True:\n        print('x')\n", /Output limit/],
    ["syntax error → compile error", "def two_sum(nums, target)\n    return []\n", /Compile Error/],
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
  await pg.click("#ws-tpause"); const a = await pg.textContent("#ws-timer"); await pg.waitForTimeout(1300);
  check(a === await pg.textContent("#ws-timer"), "Pause freezes the timer");
  await pg.click("#ws-tpause"); await pg.click("#ws-treset");
  check(/00:00/.test(await pg.textContent("#ws-timer")), "Reset goes back to 00:00");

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
  await open(pg, "bpy-start-1");
  await setCode(pg, "# my part 1\n" + await pg.evaluate(() => PBI["bpy-start-1"].sol));
  await pg.click("#ws-sub"); check(/Accepted/.test(await verdict(pg)), "Build-up part 1 accepted");
  // the full run already saved code for part 2 in check 1, and saved code rightly wins; clear it
  await pg.evaluate(() => store.remove("code:bpy-start-2"));
  await open(pg, "bpy-start-2");
  const carried = await pg.evaluate(() => WS.ed.get());
  check(carried.startsWith("# my part 1") && /def receipt_lines/.test(carried), "Part 2 starts from your part-1 code plus the new stub");
  { const ex = await pg.evaluate(() => { const by = {}; for (const p of PB) if (p.ser) (by[p.ser] = by[p.ser] || []).push(exampleHTML(p)); return Object.entries(by).filter(([, v]) => new Set(v).size !== v.length).map(x => x[0]); }); check(!ex.length, "every problem in a set shows its own examples" + (ex.length ? ": " + ex.join(" ") : "")); }
  check(/Part 2 of 3/.test(await pg.evaluate(() => ($("#solve .partbar") || {}).textContent || "")), "Part bar shows Part 2 of 3");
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
  check(await pg.evaluate(() => { const v = $("#solve .pvid"); return !v || !v.open; }), "The concept video on a problem page starts folded");
  await open(pg, "h2");
  await pg.evaluate(() => { store.remove("code:bpy-start-1"); store.remove("code:bpy-start-2"); });
  await open(pg, "bpy-start-2");
  check(await pg.evaluate(() => !WS.ed.get().includes(PBI["bpy-start-1"].sol.trim()) && WS.ed.get().includes(starter(PBI["bpy-start-1"]).trim().split("\n")[0])), "With no part-1 code, part 2 starts from the starter, not the reference solution");
  // a fresh learner: the drill only holds lessons they've started
  const before = await pg.evaluate(() => { const c = CI["py.vars"]; return { st: conStatus(c), pool: (DR.f = {}, DR.mode = "all", drillPool()).every(q => conStatus(CI[q.c]) >= 1) }; });
  check(before.pool, "The question drill only asks about lessons you've started");
  await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForTimeout(300);
  check(await pg.evaluate(() => conStatus(CI["py.vars"]) >= 1), "Opening a lesson marks it as started");
  const tabs = await pg.evaluate(() => [...document.querySelectorAll("#c-steps a")].map(a => a.textContent.replace(/^[\d✓]\s*/, "")).join("|"));
  check(tabs === "Learn|Practice|Test|Summary", `The lesson bar has the 4 steps: Learn, Practice, Test, Summary (${tabs})`);
  check(await pg.evaluate(() => !!$("#concept .hook") && !/Like you're 5|Prefer to watch|Going deeper|Worked example|Interview questions/.test($("#concept").textContent) && !$("#c-done") && !$("#concept .stsel")), "Lesson opens with the problem; old labels and the manual Done button are gone");
  check(await pg.evaluate(() => document.querySelectorAll("#concept .plist > li").length === lessonList(CI["py.vars"]).length && !$("#concept .lmore")), "Practice is one ordered list with lesson-named levels");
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
    for (const it of lessonList(c)) if (it.t < 2) { if (it.p) solved[it.p.id] = true; else xatt[xrKey(c, it.i)] = "a written attempt that is long enough to count"; }
    if (c.exr) solved[c.exr] = true;
    for (const q of mcqOf(c)) mcqSt[q.k] = { v: q.o ? q.a : [].concat(q.ans)[0], ok: true };
    document.dispatchEvent(new CustomEvent("tic:prog")); out.push(snap());
    return { out, hard: lessonList(c).some(x => x.t === 2), steps: lessonSteps(c).st.length };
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
    for (const c of ch.ls) { cst[c.id] = Object.assign({}, cst[c.id], { v: 1, r: 1, sm: 1 }); for (const it of lessonList(c)) if (it.t < 2) { if (it.p) solved[it.p.id] = true; else xatt[xrKey(c, it.i)] = "a written attempt that is long enough to count"; } if (c.exr) solved[c.exr] = true; for (const q of mcqOf(c)) mcqSt[q.k] = { v: q.o ? q.a : [].concat(q.ans)[0], ok: true }; }
    store.set("cst", cst); location.hash = "ch-" + ch.no; return ch.no;
  });
  await pg.waitForTimeout(400);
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
        grp: open ? [...open.querySelectorAll(".pgrp .prow2")].map(a => a.getAttribute("href").slice(7)) : [] };
    });
    check(/Chapter 9/.test(side.ch) && side.open === "9.5", "the side list shows chapter 9 with lesson 9.5 open", side);
    check(JSON.stringify(side.rows) === JSON.stringify(want), "lesson 9.5's rows are its own problems, in lesson order", side.rows);
    check(JSON.stringify(side.grp) === JSON.stringify(["blld-command-1", "blld-command-2", "blld-command-3"]), "the smart-home remote's 3 parts sit together, in order", side.grp);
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
    await pg.click("#ws-sidebtn"); await pg.waitForTimeout(350);
    const shown = await pg.evaluate(() => document.querySelector("#ws-side").getBoundingClientRect().left >= -1);
    check(hidden && shown, "on a phone the list opens as a drawer from the Chapter button", { hidden, shown });
    await pg.click(`#ws-side a[href="#solve-${want[2]}"]`); await pg.waitForTimeout(350);
    check(await pg.evaluate(() => WS.id) === want[2], "choosing a problem in the drawer opens it");
    await pg.setViewportSize({ width: 1400, height: 900 });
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
    const sc = await pg.evaluate(() => { const a = [...document.querySelectorAll("#toc-list .tocl")]; const q = i => { const r = a[i].getBoundingClientRect(); return [r.left + 60, r.top + r.height / 2]; }; return [q(0), q(2), a[2].dataset.tgt]; });
    await pg.evaluate(([p0, p1]) => {
      const el = document.elementFromPoint(p0[0], p0[1]);
      const mk = (type, x, y) => { const t = new Touch({ identifier: 3, target: el, clientX: x, clientY: y }); el.dispatchEvent(new TouchEvent(type, { touches: type === "touchend" ? [] : [t], changedTouches: [t], bubbles: true, cancelable: true })); };
      mk("touchstart", p0[0], p0[1]);
      window._scrub = () => { for (let i = 1; i <= 5; i++) mk("touchmove", p0[0], p0[1] + (p1[1] - p0[1]) * i / 5); };
      window._lift = () => mk("touchend", p1[0], p1[1]);
    }, sc);
    await pg.waitForTimeout(400); await pg.evaluate(() => _scrub()); await pg.waitForTimeout(150);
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

  check(errors.length === 0, "No page errors" + (errors.length ? ": " + errors.slice(0, 5).join(" | ") : ""));
  await browser.close();
  console.log(failures ? `\n${failures} check(s) FAILED` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
