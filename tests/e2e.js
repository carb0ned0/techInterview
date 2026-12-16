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

  console.log("6. Learning features: helpers, hints, build-ups, check yourself, checkpoints");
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
  check(/Part 2 of 3/.test(await pg.evaluate(() => ($("#solve .partbar") || {}).textContent || "")), "Part bar shows Part 2 of 3");
  await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForTimeout(300);
  const box = '#concept .chk[data-i="0"]';
  await pg.fill(box + " .chki", "4"); await pg.click(box + " .chkb");
  check(/Not quite/.test(await pg.textContent(box + " .chkr")), "Check yourself marks a wrong answer");
  await pg.fill(box + " .chki", "3"); await pg.click(box + " .chkb");
  check(/Right/.test(await pg.textContent(box + " .chkr")) && await pg.evaluate(b => document.querySelector(b).classList.contains("done"), box), "…and a right one");
  check(await pg.evaluate(() => !!document.querySelector("#concept .ladder") && !!document.querySelector("#concept .bseries")), "Lesson shows the practice ladder and the build-up");
  await pg.evaluate(() => { location.hash = "cp-1"; }); await pg.waitForTimeout(300);
  check(/Checkpoint/.test(await pg.textContent("#chapter h1")) && !!await pg.$("#cp-start"), "Chapter checkpoint page opens");
  await pg.click("#cp-start"); await pg.waitForTimeout(200);
  check(await pg.evaluate(() => document.querySelectorAll('#chapter .ladder a[href^="#solve-"]').length) >= 3, "Starting the checkpoint reveals its problems");

  check(errors.length === 0, "No page errors" + (errors.length ? ": " + errors.slice(0, 5).join(" | ") : ""));
  await browser.close();
  console.log(failures ? `\n${failures} check(s) FAILED` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
