// End-to-end checks for the course. Usage: node tests/e2e.js [path-to-html] [--quick] [--part=1/4]
// --part=1/4 checks only the solutions (and starters) of every fourth problem, so four parts can run side by side; --quick covers the rest.
// Needs: npm i playwright && npx playwright install chromium (Pyodide loads from the internet).
const { name: BROWSER, browser: engine } = require("./browser");
const path = require("path");
const { serve } = require("./serve.js");

const file = process.argv.find(a => a.endsWith(".html"));   // another build of the page, opened as a file
const QUICK = process.argv.includes("--quick");
const ONLY = (process.argv.find(a => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const PART = ((process.argv.find(a => a.startsWith("--part=")) || "").slice(7) || "").split("/").map(Number);
if (PART.length === 2 && !(PART[0] >= 1 && PART[0] <= PART[1])) { console.error("--part=k/n needs 1 <= k <= n"); process.exit(1); }
let failures = 0;
const check = (ok, msg, seen) => { console.log((ok ? "  ✓ " : "  ✗ ") + msg + (ok || seen === undefined ? "" : ": " + JSON.stringify(seen))); if (!ok) failures++; };

async function verdict(pg) {
  await pg.waitForFunction(() => { const b = document.querySelector("#ws-sub"); return b && !b.disabled && document.querySelector("#ws-con .verdict"); }, null, { timeout: 90000 });
  return pg.evaluate(() => document.querySelector("#ws-con").innerText);
}
async function open(pg, id) {
  await pg.evaluate(id => { location.hash = "solve-" + id; }, id);
  await pg.waitForFunction(id => typeof WS !== "undefined" && WS && WS.id === id, id);
}
const setCode = (pg, code) => pg.evaluate(c => $("#solve .edw-host")._ed.set(c), code);
// the opened hints are the ones written for this problem. (Those put together from its lesson are three as well.)
const written = (pg, id) => pg.evaluate(id => { const d = document.createElement("div"), seen = $$("#ws-left .hintc .hb").map(x => x.textContent); return seen.length > 0 && seen.every((t, i) => { d.innerHTML = (HINTS[id] || [])[i] || "?"; return d.textContent === t; }); }, id);

(async () => {
  // Some checks reload the page. Under load Chromium sometimes gives a reloaded file:// page empty storage, so the site
  // gets a real address on this computer. The other suites open it as a file.
  const site = file ? null : await serve(path.join(__dirname, "..")), URL = site ? site.url : "file://" + path.resolve(file);
  const browser = await engine.launch(), noSW = { serviceWorkers: "block" };   // installing and updating are checked by tests/pwa.js
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, ...noSW });
  // a finger on the screen. Firefox has no touches on a computer: there the event only looks like one
  await ctx.addInitScript(() => { window.finger = (type, at) => {
    const real = !!window.Touch, t = real ? new Touch(at) : at, o = { touches: type === "touchend" ? [] : [t], changedTouches: [t] }, how = { bubbles: true, cancelable: true };
    return real ? new TouchEvent(type, { ...o, ...how }) : Object.assign(new Event(type, how), o);
  }; });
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
    ["syntax error → compile error, with its line once", "def two_sum(nums, target)\n    return []\n", /^(?![\s\S]*solution\.py)[\s\S]*Syntax Error[\s\S]*\(line 1\)/],
    ["code copied from a web page → names the character and says where it comes from", "def two_sum(nums, target):\n\u00a0\u00a0\u00a0\u00a0return []\n", /U\+00A0[\s\S]*\(line 2\)[\s\S]*copied from a web page/],
    ["missing return → hint", "def two_sum(nums, target):\n    pass\n", /forget[\s\S]*return/],
  ];
  const said = []; for (const [name, code, re] of cases) { await setCode(pg, code); await pg.click("#ws-run"); const v = await verdict(pg); said.push(v); check(re.test(v), name); }
  check(said[0].match(/Time Limit Exceeded/g).length === 1 && / · (\d{1,3} ms|\d+\.\d s)/.test(said[0]) && said[3].match(/line 1/g).length === 1, "the verdict and the line are said once, and a long run is told in seconds", [said[0].slice(0, 160), said[3].slice(0, 160)]);
  check(/^<code>input\(\)<\/code> can't ask/.test(await pg.evaluate(() => friendly("OSError: [Errno 29] I/O error"))), "a program that asks for input → says that nobody can answer");
  await setCode(pg, "def two_sum(nums, target):\n    return sum(range(10**13))\n");
  await pg.click("#ws-run"); await pg.waitForTimeout(1200); await pg.click("#ws-stop");
  check(/Stopped/.test(await verdict(pg)), "Stop button ends a stuck run");
  await pg.evaluate(() => $("#solve .edw-host")._ed.set(PBI.h1.sol)); await pg.click("#ws-run");
  check(/passed/.test(await verdict(pg)), "Python works again after Stop");
  { const c = await browser.newContext(noSW), p = await c.newPage(); let off = true; await c.route(/pyodide\.asm\.wasm|python_stdlib\.zip/, r => off ? r.abort() : r.continue());
    await p.goto(URL + "#solve-h1"); await p.waitForFunction(() => typeof WS !== "undefined" && WS && WS.id === "h1"); await p.evaluate(() => WS.ed.set(PBI.h1.sol)); await p.click("#ws-run");
    const said = await p.waitForFunction(() => /didn't load/.test(document.querySelector("#ws-con").innerText) && !document.querySelector("#ws-run").disabled, null, { timeout: 60000 }).then(() => true, () => false); off = false; if (said) await p.click("#ws-run");
    check(said && /passed/.test(await verdict(p)), "the network goes while Python is on its way: it says so, and the next Run loads it"); await c.close(); }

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

  if (!file) {   // the single file has the editor inside
    console.log("3b. The editor's file comes with the first problem");
    const c2 = await browser.newContext({ viewport: { width: 1400, height: 900 }, ...noSW }), p2 = await c2.newPage(); let go, gate = new Promise(r => { go = r; }); p2.on("pageerror", e => errors.push(e.message));
    await p2.route(/vendor\/codemirror\.js/, async r => { await gate ? r.continue() : r.abort(); });
    await p2.goto(URL + "#course", { waitUntil: "domcontentloaded" }); await p2.waitForTimeout(500);
    check(await p2.evaluate(() => !document.querySelector('script[src*="codemirror"]')), "a page without an editor doesn't fetch it");
    await open(p2, "h1"); await p2.click("#solve .cmta"); await p2.keyboard.press("Control+End"); await p2.keyboard.type("# typed early");
    check(await p2.evaluate(() => !window.CM && /# typed early$/.test(store.get("code:h1"))), "until it's there, a plain field takes the code and saves it");
    await p2.keyboard.press("Enter"); await p2.keyboard.press("Tab"); await p2.keyboard.press("Tab"); await p2.keyboard.press("Shift+Tab"); await p2.keyboard.type("x = 1");
    check(await p2.evaluate(() => /# typed early\n {4}x = 1$/.test(store.get("code:h1")) && document.activeElement.matches(".cmta")), "Tab and Shift+Tab indent in it as in the editor");
    { const two = await p2.evaluate(() => { const t = document.activeElement, v = t.value, a = v.lastIndexOf("# typed early"), b = v.indexOf("\n", a) + 1; t.setSelectionRange(a, b); return v.slice(a); }); await p2.keyboard.press("Tab"); const in4 = await p2.evaluate(() => { const v = document.activeElement.value; return v.slice(v.lastIndexOf("# typed early") - 4); }); await p2.keyboard.press("Control+z");
      check(in4 === "    " + two && await p2.evaluate(t => document.activeElement.value.endsWith("\n" + t), two), "a line that is selected with its line break is indented alone", in4); await p2.keyboard.press("Control+End"); }
    { const xk = await p2.evaluate(() => { const t = document.activeElement, n = t.value.length; document.querySelector('#solve .xkeys [aria-label="()"]').dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true })); return [t.value.slice(n), t.value.length - t.selectionStart]; });
      check(xk[0] === "()" && xk[1] === 1, "the extra keys for phones work in it " + JSON.stringify(xk)); await p2.keyboard.press("Delete"); await p2.keyboard.press("Backspace"); }
    { const xk = await p2.evaluate(async () => { const t = document.activeElement, n = t.value.length, b = document.querySelector('#solve .xkeys [aria-label="()"]'), c = d => b.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: d })), out = []; c(1); out.push(t.value.length - n); await new Promise(r => setTimeout(r, 750)); c(0); out.push(t.value.length - n); return out.join(); });
      check(xk === "0,2", "and with Enter or a screen reader, but a finger's click doesn't press them a second time", xk); await p2.keyboard.press("Delete"); await p2.keyboard.press("Backspace"); }
    { const k = await p2.evaluate(() => { const t = document.activeElement, was = t.value, key = n => document.querySelector(`#solve .xkeys [aria-label="${n}"]`).dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true })), at = (v, a, b, dir, n) => { t.value = v; t.setSelectionRange(a, b, dir); key(n); return [t.value, t.selectionStart, t.selectionEnd, t.selectionDirection].join(); };
        const r = [at("x = 1\ny", 4, 5, "forward", "Right"), at("x = 1\ny", 4, 5, "forward", "Left"), at("a\nb\nc", 2, 5, "backward", "Tab"), at("if x:\n\t\ty", 9, 9, "none", "Outdent")]; t.value = was; t.setSelectionRange(was.length, was.length); return r; });
      check(k[0] === "x = 1\ny,5,5,forward" && k[1] === "x = 1\ny,4,4,forward" && k[2] === "a\n    b\n    c,6,13,backward" && k[3].startsWith("if x:\n\ty,"), "an arrow key ends a selection, Tab keeps its direction, and a line indented with a tab can move back", k); }
    await p2.keyboard.press("Shift+ArrowLeft"); go(true); await p2.waitForSelector("#solve .cm-content");
    check(await p2.evaluate(() => { const m = WS.ed.view.state.selection.main; return m.head === m.anchor - 1; }), "a selection keeps its direction when the editor comes"); await p2.keyboard.press("End"); await p2.keyboard.type("!");
    check(await p2.evaluate(() => /# typed early\n {4}x = 1!$/.test(WS.ed.get()) && !document.querySelector(".cmta")), "then the editor takes over, with the text and the cursor");
    for (let i = 0; i < 4; i++) await p2.keyboard.press("Control+z");
    check(await p2.evaluate(() => WS.ed.get() === starter(PBI.h1)), "and Undo leads back to the code from before");
    await p2.evaluate(() => { location.hash = "#c-py.vars"; }); await p2.waitForSelector(".view.on [data-exr]");
    for (const box of [".view.on .scratch", ".view.on [data-exr]"]) { await p2.evaluate(q => document.querySelector(q).scrollIntoView(), box); await p2.waitForSelector(box + " .cm-content", { timeout: 8000 }).catch(() => {}); }   // an editor is made when its box comes into view
    { const names = await p2.evaluate(() => [...document.querySelectorAll(".view.on .cm-content")].map(e => e.getAttribute("aria-label")));
      check(names.length === 2 && new Set(names).size === 2 && names.every(n => /^Code editor: ./.test(n)), "two editors on one page have different names for a screen reader " + JSON.stringify(names)); }
    await c2.close();
    const c3 = await browser.newContext({ viewport: { width: 1400, height: 900 }, ...noSW }), p3 = await c3.newPage(); let off = true; p3.on("pageerror", e => errors.push(e.message));
    await p3.route(/vendor\/codemirror\.js/, r => off ? r.abort() : r.continue());
    await p3.goto(URL + "#solve-h1", { waitUntil: "domcontentloaded" }); await p3.waitForSelector("#solve .cmta"); await setCode(p3, await p3.evaluate(() => PBI.h1.sol)); await p3.click("#solve .cmta"); await p3.keyboard.press("Control+'");
    check(/passed/.test(await verdict(p3)), "where it can't be fetched, writing and running work in the plain field");
    off = false; await open(p3, "h2"); await p3.waitForSelector("#solve .cm-content", { timeout: 5000 }).catch(() => {});
    check(await p3.evaluate(() => !!document.querySelector("#solve .cm-content")), "the next problem tries again and gets the editor"); await c3.close();

    console.log("3c. The hints' file comes when a problem opens");   // each problem here is of another domain, so its file is new
    const c4 = await browser.newContext({ viewport: { width: 1400, height: 900 }, ...noSW }), p4 = await c4.newPage(), asked = []; let net = true, end; p4.on("pageerror", e => errors.push(e.message));
    const hold = () => { net = new Promise(r => { end = r; }); }, tab = () => p4.click('#ws-ltabs [data-t="hints"]');   // a file asked for after hold() waits for end(true), or end(false): no network
    const look = () => p4.evaluate(() => { const l = $("#ws-left"), f = document.activeElement; return { wait: /Loading the hints/.test(l.textContent), lost: /couldn't be loaded/.test(l.textContent), open: $$(".hintc", l).length, shut: $$(".hintb", l).length, focus: f.id === "ws-left" ? f.id : f.dataset.t || f.id, y: $("h2", l).getBoundingClientRect().top }; });
    await p4.route(/content\/hints\/(?!list)/, async r => { asked.push(r.request().url()); await net ? r.continue() : r.abort(); });
    await p4.goto(URL + "#course", { waitUntil: "domcontentloaded" }); await p4.waitForTimeout(500); await p4.evaluate(() => { location.hash = "c-dsa.hashing"; }); await p4.waitForSelector("#learn .wk");
    check(!asked.length, "neither the first page nor a lesson fetches it", asked);
    await open(p4, "nw1"); await p4.waitForFunction(() => HINTS.nw1, null, { timeout: 5000 }).catch(() => {});
    check(await p4.evaluate(() => !!HINTS.nw1 && !!$("#ws-left .ptitle")), "it comes in the background, and the description stays open");
    hold(); await open(p4, "h1"); await tab(); const a1 = await look(); end(true); await p4.waitForSelector("#ws-hint", { timeout: 5000 }).catch(() => {}); const a2 = await look();
    check(a1.wait && !a1.open && !a1.shut && !a2.wait && a2.shut === 3, "a tab opened before the file is there says that the hints are loading, then they appear", [a1, a2]);
    check(a1.focus === "hints" && a2.focus === "hints" && a1.y === a2.y, "nothing moves then, and the keyboard focus stays", [a1, a2]);
    for (let i = 0; i < 3; i++) await p4.click("#ws-hint"); check(await written(p4, "h1"), "they are the ones written for the problem");
    hold(); await open(p4, "sq1"); await tab(); const first = end; hold(); end(true); await open(p4, "w1"); await tab(); await p4.click("#ws-hint"); const b1 = await look(); first(true); await p4.waitForFunction(() => HINTS.sq1); const b2 = await look();
    check(b1.open === 1 && JSON.stringify(b1) === JSON.stringify(b2) && await written(p4, "w1"), "a file that comes after the next problem has opened changes nothing there", [b1, b2]);
    hold(); await open(p4, "x1"); await tab(); await p4.evaluate(() => { location.hash = "course"; }); await p4.waitForSelector("#course.on"); end(true); await p4.waitForFunction(() => HINTS.x1); await p4.goBack(); await p4.waitForSelector("#solve.on"); const c = await look();
    check(!c.wait && c.shut === 3, "whoever leaves meanwhile and comes back finds them", c);
    hold(); end(false); await open(p4, "lm4"); await tab(); await p4.waitForSelector("#ws-again"); await p4.click("#ws-hint"); const d1 = await look();
    check(d1.lost && d1.open === 1 && d1.shut === 2 && !await written(p4, "lm4"), "where it can't be fetched, the page says so, and the hints come from the lesson", d1);
    hold(); await p4.click("#ws-again"); const d2 = await look(); end(true); await p4.waitForSelector("#ws-hint"); const d3 = await look();
    check(d2.wait && !d3.lost && d3.open === 1 && await written(p4, "lm4") && d2.focus === "ws-left" && d3.focus === "ws-left", "Try again brings the written ones, and the keyboard goes on from there", [d2, d3]);
    hold(); end(false); await open(p4, "bhld-caching-1"); await tab(); await p4.waitForSelector("#ws-again"); hold(); await p4.evaluate(() => { SET.hints = "open"; }); await open(p4, "bhld-caching-2"); await tab(); const e1 = await look(); end(true); await p4.waitForSelector("#ws-left .hintc"); const e2 = await look();
    check(e1.wait && !e2.lost && e2.open === 3 && !e2.shut && await written(p4, "bhld-caching-2"), "the next problem tries again, and hints that are always open come open", [e1, e2]);
    const n = asked.length; await p4.evaluate(() => { PBI.tr10.hz = ["own one", "own two", "own three"]; }); await open(p4, "tr10"); await tab();
    check(/own one[^]*own two[^]*own three/.test(await p4.innerText("#ws-left")) && asked.length === n, "a problem with hz of its own shows those and fetches nothing"); await c4.close();
  } else check(await pg.evaluate(() => PB.every(p => hzOf(p).length === 3) && !Object.keys(FETCHED).length), "the single file has the editor and the hints of every problem inside, and fetches nothing");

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
  await pg.click('#ws-ltabs button[data-t="hints"]'); await pg.waitForSelector("#ws-hint");
  const nh = await pg.evaluate(() => hintsOf(PBI.lm4).length);
  for (let i = 0; i < nh; i++) { if (await pg.$("#ws-hint")) await pg.click("#ws-hint"); }
  check(nh >= 3 && await pg.evaluate(() => document.querySelectorAll("#solve .hintc").length) === nh && await written(pg, "lm4"), `Hints open one level at a time (${nh} levels)`);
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
  check(await pg.evaluate(() => !!$("#concept .hook") && !/Like you're 5|Prefer to watch|Going deeper|Worked example(?!, step by step)|Interview questions/.test($("#concept").textContent) && !$("#c-done") && !$("#concept .stsel")), "Lesson opens with the problem; old labels and the manual Done button are gone");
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
    const c = CI["py.vars"], was = conStatus(c); (cst[c.id] || (cst[c.id] = {})).o = 1;   // opened before the four steps came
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
  const left = await pg.evaluate(() => { const X = chState(courseChapters()[0]), h = document.querySelector("#chapter .cpleft"); return [X.all, X.done, !!document.querySelector("#chapter .donecard"), h ? h.innerText : "", !!(h && h.querySelector('a[href="#cp-python"]'))]; });
  check(left[0] && !left[1] && !left[2] && /checkpoint/i.test(left[3]) && left[4], "With every lesson done the chapter isn't finished yet: it asks for the checkpoint", left.slice(0, 4));
  await pg.evaluate(() => { location.hash = "course"; }); await pg.waitForTimeout(300);
  const half = await pg.evaluate(() => { const c = document.querySelector('#course .chcard[href="#ch-python"]'); return [c.classList.contains("done"), /Checkpoint left/.test(c.innerText), /chapters/.test(document.querySelector("#course .cpstats").innerText) && /· 0 of/.test(document.querySelector("#course .cpstats").innerText)]; });
  check(!half[0] && half[1] && half[2], "The course page marks that chapter as 'Checkpoint left', not complete", half);
  await pg.evaluate(() => { const cp = store.get("cp", {}); cp[cpKey(courseChapters()[0])] = { pass: Date.now() }; store.set("cp", cp); location.hash = "ch-1"; }); await pg.waitForTimeout(400);
  const cht = await pg.evaluate(() => { const d = document.querySelector("#chapter .donecard"); return [d ? d.innerText : "", ["Start", "Continue with", "Go to"][Math.min(2, chState(courseChapters()[1]).s)] + " Chapter 2"]; });   // the lessons above have begun it
  check(/complete/i.test(cht[0]) && cht[0].includes(cht[1]), "A finished chapter shows a Chapter complete card with a button to the next chapter", cht);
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
  // a question that speaks of "line 7" shows the numbers of the lines, but they aren't part of the code
  await pg.evaluate(() => { location.hash = "c-dsa.topo"; }); await pg.waitForTimeout(300);
  const nl = await pg.evaluate(() => { const i = mcqOf(CI["dsa.topo"]).findIndex(q => q.code && /line \d/.test(q.o)), b = document.querySelector(`#concept .mcq[data-i="${i}"] pre`), q = mcqOf(CI["dsa.topo"])[i]; return [b.querySelectorAll(".nl").length === q.code.split("\n").length, b.textContent.trim() === q.code.trim(), getComputedStyle(b.querySelector(".nl"), "::before").content]; });
  check(nl[0] && nl[1] && /counter/.test(nl[2]), "A question that names a line of its code shows line numbers", nl);
  await pg.evaluate(() => { location.hash = "cp-1"; }); await pg.waitForSelector("#cp-start", { timeout: 4000 }).catch(() => {});
  check(/Checkpoint/.test(await pg.textContent("#chapter h1")) && !!await pg.$("#cp-start"), "Chapter checkpoint page opens");
  await pg.click("#cp-start"); await pg.waitForTimeout(200);
  check(await pg.evaluate(() => document.querySelectorAll('#chapter .ladder a[href^="#solve-"]').length) >= 3, "Starting the checkpoint reveals its problems");
  {
    // passing it: enough of its problems solved again after the start. It stays passed after "Start over".
    const r = await pg.evaluate(async () => {
      const ch = courseChapters()[1], cp = store.get("cp", {}), at = store.get("solvedAt", {}), ps = cpProbs(ch), need = Math.ceil(ps.length * 5 / 6);
      cp[cpKey(ch)] = { start: Date.now() - 1000 }; store.set("cp", cp); const before = cpPassed(ch);
      ps.slice(0, need - 1).forEach(p => { at[p.id] = Date.now(); }); store.set("solvedAt", at); const short = cpPassed(ch);
      at[ps[need - 1].id] = Date.now(); store.set("solvedAt", at); const pass = cpPassed(ch);
      openCheckpoint(ch.no); const said = /Passed/.test(document.querySelector("#chapter").innerText), kept = !!store.get("cp", {})[cpKey(ch)].pass;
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
    check(/Chapter 8/.test(side.ch) && side.open === "8.5", "the side list shows chapter 8 with lesson 8.5 open", side);
    check(JSON.stringify(side.rows) === JSON.stringify(want), "lesson 8.5's rows are its own problems, in lesson order", side.rows);
    check(side.lv.length >= 3 && side.lv[0] === "1 · Learn the tool", "the side list groups them by level", side.lv);
    const seen = [await pg.evaluate(() => WS.id)];
    for (let i = 0; i < want.length; i++) { await pg.click("#ws-next"); await pg.waitForTimeout(220); seen.push(await pg.evaluate(() => WS.id)); }
    check(JSON.stringify(seen) === JSON.stringify(want.concat([next96])), "› walks the lesson in order, then into lesson 9.6", seen);
    await pg.click("#ws-prev"); await pg.waitForTimeout(220);
    check(await pg.evaluate(() => WS.id) === want[want.length - 1], "‹ from lesson 9.6 comes back to 8.5's last problem");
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
    const slip = await pg.innerText("#ws-con"); check(/Your case 1 was skipped/.test(slip) && /SyntaxError: /.test(slip) && !/<tests>/.test(slip), "a case that can't be read is skipped with the reason, without a file that nobody knows", slip.slice(0, 300));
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
    check(await pg.getAttribute('#ws-ltabs button[data-t="notes"]', "aria-label") === "Notes, you wrote one", "the tab says in words too that there is a note");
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
    await pg.click("#ws-sub"); await verdict(pg); check(await pg.evaluate(() => resolve.h1.due > 8e14 && !resolveDue().some(p => p.id === "h1") && !/comes back/.test($("#ws-con").innerText)), "a review that is complete stays complete, however often you submit", await pg.evaluate(() => resolve.h1));
  }

  console.log("7c. The chapter's list: your place in it, search, keys, pinned; tabs, hints and what a run says");
  {
    const q = (f, a) => pg.evaluate(f, a), isOpen = () => q(() => $("#ws-side").classList.contains("open")), keys = async (...k) => { for (const x of k) await pg.keyboard.press(x); }, look = v => pg.fill("#ws-q", v);
    const rows = () => q(() => [...document.querySelectorAll("#ws-list .prow2")].filter(e => !e.closest("[hidden]")).map(e => ({ id: e.getAttribute("href").slice(7), n: e.querySelector(".pnm").textContent, d: e.querySelector(".df").textContent })));
    const at = () => q(() => { const e = document.activeElement, r = e.getBoundingClientRect(), b = $("#ws-list").getBoundingClientRect(); return { is: e.id || (e.matches(".prow2") ? "row " + e.getAttribute("href").slice(7) : e.localName), cur: e.getAttribute("aria-current"), seen: r.top >= b.top - 1 && r.bottom <= b.bottom + 1 }; });
    const pull = async () => { if (!await isOpen()) await pg.click("#ws-sidebtn"); await pg.waitForFunction(() => $("#ws-side").getBoundingClientRect().left >= -1); };
    await q(() => { localStorage.removeItem("tic-device:list"); location.hash = "c-dsa.hashing"; }); await pg.waitForTimeout(300); await open(pg, "h1"); await pg.waitForTimeout(500);
    await pg.focus("#ws-sidebtn"); await keys("Enter"); await pg.waitForTimeout(500); const a1 = await at();
    check(await isOpen() && a1.is === "row h1" && a1.cur === "page" && a1.seen, "Enter on the chapter's button opens the list at the problem you are on", a1);
    check(await q(() => $("#solve .wmain").inert && $("#ws-sidebtn").getAttribute("aria-expanded") === "true" && $("#ws-side").getAttribute("aria-modal") === "true"), "the page behind it can't be reached meanwhile");
    const all = await q(() => chapterProblems(lessonOfProb("h1").ch).map(x => x.p.id)), got = (await rows()).map(x => x.id);
    check(all.length > 150 && got.length === all.length && new Set(got).size === all.length && all.every(x => got.includes(x)), "it holds every problem of the chapter once", [got.length, all.length]);
    check(await q(() => document.querySelectorAll("#ws-list .plesson").length === document.querySelectorAll('#ws-list .pback[href^="#c-"]').length && $("#ws-list").lastElementChild.getAttribute("href") === "#cp-" + lessonOfProb("h1").ch.at), "every lesson ends with a way to its page, the chapter with its checkpoint");
    await keys("ArrowDown"); const d = await at(); await keys("ArrowUp", "ArrowUp"); const u = await at(); for (let i = 0; i < 25; i++) await keys("ArrowDown"); const far = await at();
    check(d.is !== a1.is && u.is !== a1.is && u.is !== d.is && d.seen && u.seen && far.seen, "↓ and ↑ go from row to row, and the row stays in sight", [d, u, far]);
    await look(""); await pg.focus("#ws-list .prow2.cur"); await keys("ArrowLeft"); const s0 = await at(); await keys("ArrowLeft"); const shut = await q(() => !document.activeElement.closest("details").open); await keys("ArrowRight");
    check(s0.is === "summary" && shut && await q(() => document.activeElement.closest("details").open), "← goes to the lesson and folds it, → unfolds it", [s0, shut]);
    const tab = []; for (let i = 0; i < 7; i++) { await keys("Tab"); tab.push(await q(() => !!document.activeElement.closest("#ws-side"))); } check(tab.every(Boolean), "Tab goes round inside the open list", tab);
    // search: names, difficulty, a lesson; and where else to look
    await pg.focus("#ws-list .prow2.cur"); await pg.keyboard.type("sum"); const f1 = await rows(); check((await at()).is === "ws-q" && f1.length > 2 && f1.every(x => /sum/i.test(x.n)) && await q(n => $("#ws-found").textContent === n + " found", f1.length), "typing anywhere in the list searches the names", f1.map(x => x.n));
    await look("hard"); const f2 = await rows(); check(f2.length > 2 && f2.every(x => x.d === "Hard" || /hard/i.test(x.n)), "a difficulty can be searched for too", f2.length);
    await look("3.9"); check(await q(() => { const l = [...document.querySelectorAll("#ws-list .plesson")].filter(e => !e.hidden); return l.length === 1 && l[0].querySelector(".pnum").textContent === "3.9"; }), "a lesson's number brings that lesson");
    await look("zebra crossing"); check(!(await rows()).length && await pg.isVisible('#ws-list .pnone a[href="#arena"]'), "nothing found: a way to every problem");
    await look("majority"); const hit = (await rows())[0]; await keys("Enter"); await pg.waitForFunction(id => WS.id === id, hit.id); await pg.waitForTimeout(400); check(!await isOpen() && await q(() => document.activeElement.matches("#ws-left .ptitle")), "Enter opens the first hit, and you are at its title");
    // what you did in it is still there on the next problem of the chapter
    await pull(); check(await pg.inputValue("#ws-q") === "majority", "the search is kept"); await pg.click("#ws-qx");
    await pg.locator("#ws-list summary").nth(4).click(); await pg.waitForTimeout(500); await q(() => { $("#ws-list").scrollTop = 420; }); await pg.waitForTimeout(100);
    const go = await q(() => { const b = $("#ws-list").getBoundingClientRect(), r = [...document.querySelectorAll("#ws-list .plesson[open] .prow2:not(.cur)")].find(e => e.getBoundingClientRect().top > b.top + 60); return r.getAttribute("href").slice(7); });
    await pg.click(`#ws-list a[href="#solve-${go}"]`); await pg.waitForFunction(id => WS.id === id, go); await pull();
    check(await q(() => document.querySelectorAll("#ws-list .plesson")[4].open && Math.abs($("#ws-list").scrollTop - 420) < 2), "the lessons you opened and the place in the list are kept", await q(() => $("#ws-list").scrollTop));
    // To do
    await pg.click('#ws-flt [data-v="1"]'); const left = await rows(), open0 = await q(() => chapterProblems(lessonOfProb(WS.id).ch).filter(x => !solved[x.p.id]).length);
    check(await q(l => l.every(x => !solved[x.id] || x.id === WS.id), left) && await q(n => $("#ws-found").textContent === n + " to do", open0), "To do shows what isn't solved yet, and where you are", [left.length, open0]);
    const kept = await q(() => { const k = { ...solved }; for (const x of chapterProblems(lessonOfProb(WS.id).ch)) solved[x.p.id] = true; LIST.shut(); LIST.open(); return k; });
    check(!(await rows()).length && /solved all/.test(await pg.innerText("#ws-list .pnone")) && await pg.isVisible("#ws-list .pcp"), "a chapter that is all solved says so, and shows the checkpoint");
    await q(k => { for (const x in solved) if (!k[x]) delete solved[x]; LIST.shut(); LIST.open(); }, kept); await pg.click('#ws-flt [data-v="0"]');
    // ways out
    await keys("Escape"); await pg.waitForTimeout(350); check(!await isOpen() && (await q(() => document.activeElement.id)) === "ws-sidebtn" && !await q(() => $("#solve .wmain").inert), "Escape closes it, and you are back on its button");
    await pull(); await pg.mouse.click(1000, 500); await pg.waitForTimeout(350); check(!await isOpen(), "a click beside it closes it");
    await pull(); await q(() => TICBack()); await pg.waitForTimeout(350); check(!await isOpen() && !await q(() => $("#solve .wmain").inert), "the app's Back closes it, and the page works again");
    await pull(); await pg.click("#sb-toggle"); await pg.waitForTimeout(350); check(!await isOpen() && await q(() => document.body.classList.contains("sb-open")), "the menu's button puts the list away and opens the menu"); await q(() => DRAWER.close());
    // pinned
    await pull(); await pg.click("#ws-pin"); await pg.waitForTimeout(350); const col = () => q(() => ["#ws-side", "#solve .wl", "#solve .wr"].map(s => { const r = $(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; })), c0 = await col();
    check(c0[0][0] === 0 && c0[0][1] <= c0[1][0] && c0[1][1] <= c0[2][0] && c0[2][1] === 1400 && !await q(() => $("#solve .wmain").inert), "pinned, the list is a column and the panes share the rest", c0);
    const bar = await q(() => { const r = $('#solve .wdiv[data-ax="x"]').getBoundingClientRect(); return [r.left, r.top + 300]; }); await pg.mouse.move(...bar); await pg.mouse.down(); await pg.mouse.move(bar[0] + 90, bar[1], { steps: 5 }); await pg.mouse.up(); await pg.waitForTimeout(80); const c1 = await col();
    check(Math.abs(c1[1][1] - c0[1][1] - 90) < 6 && c1[0][1] === c0[0][1], "the divider follows the mouse there too", [c0, c1]);
    await pg.click("#ws-next"); await pg.waitForTimeout(600); check(await q(() => { const c = $("#ws-list .prow2.cur"), r = c.getBoundingClientRect(), b = $("#ws-list").getBoundingClientRect(); return $("#solve .ws").classList.contains("pinned") && c.getAttribute("href") === "#solve-" + WS.id && r.top > b.top && r.bottom < b.bottom; }), "› moves the mark in the pinned list, and it stays in sight");
    const tight = []; for (const w of [1440, 1366]) { await pg.setViewportSize({ width: w, height: 900 }); await pg.waitForTimeout(150);
      tight.push(await q(() => { const ws = $("#solve .ws"), sx = ws.style.getPropertyValue("--sx"); ws.style.removeProperty("--sx");   // the divider where it is at first
        const cut = [...document.querySelectorAll("#ws-list .plname, #ws-list .plesson[open] .pnm")].filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2).map(e => e.textContent), r = document.createRange(); r.selectNodeContents($("#wt-notes")); const room = Math.round($("#solve .wl").getBoundingClientRect().right - r.getBoundingClientRect().right); ws.style.setProperty("--sx", sx); return [cut, room]; })); }
    check(tight.every(([cut, room]) => !cut.length && room >= 10), "beside the pinned list no name is cut off, and all six tabs fit their pane", tight);
    await pg.setViewportSize({ width: 1200, height: 900 }); await pg.waitForTimeout(150); const thin = await q(() => $("#solve .ws").classList.contains("pinned")); await pg.setViewportSize({ width: 1400, height: 900 }); await pg.waitForTimeout(150);
    check(!thin && await q(() => $("#solve .ws").classList.contains("pinned") && localStorage.getItem("tic-device:list") === "1"), "a window that is too narrow for it puts it away; it comes back");
    await pg.click("#ws-pin"); await pg.waitForTimeout(350); check(await q(() => document.activeElement.id === "ws-sidebtn" && $("#ws-side").getBoundingClientRect().right <= 0 && localStorage.getItem("tic-device:list") === "0"), "unpinned, it is away again"); await q(() => { localStorage.removeItem("tic-device:split"); });
    // tabs with the arrow keys, hints one by one
    await open(pg, "w1"); await open(pg, "h1"); await pg.focus("#wt-desc"); await keys("ArrowRight"); const t1 = await q(() => [document.activeElement.id, $("#ws-left").dataset.t, $("#ws-left").getAttribute("aria-labelledby")]); await keys("End"); const t2 = await q(() => $("#ws-left").dataset.t); await keys("ArrowRight");
    check(t1.join() === "wt-hints,hints,wt-hints" && t2 === "notes" && await q(() => $("#ws-left").dataset.t === "desc" && document.querySelectorAll('#ws-ltabs [tabindex="0"]').length === 1), "→, ← and End go through the tabs", [t1, t2]);
    await pg.click("#wt-hints"); const h = []; for (let i = 0; i < 3; i++) { await pg.click("#ws-hint"); h.push(await q(() => { const c = document.activeElement; return c.matches(".hintc") ? c.querySelector(".hn").textContent : c.className; })); } check(h.join() === "1,2,3" && !(await pg.$("#ws-hint")), "each hint opens in its place, and the focus goes to it", h);
    // a run: what is going on, how to stop it; solved: the counts go up, and what leads is the next step
    await setCode(pg, "def two_sum(nums, target):\n    while True:\n        sum(range(2000000))\n"); await pg.click("#ws-run"); await pg.waitForSelector("#ws-con .vbusy", { timeout: 20000 }).catch(() => {}); await pg.waitForSelector("#ws-stop:visible", { timeout: 5000 }).catch(() => {});
    const busy = await q(() => [($("#ws-con .vbusy") || {}).textContent || "", !$("#ws-stop").hidden, $("#ws-run").hidden]); const seen = await q(() => $("#ws-con").innerText.slice(0, 200)); await pg.click("#ws-stop").catch(() => {}); await verdict(pg);
    check(/^(Running|Getting Python ready)$/.test(busy[0]) && busy[1] && busy[2] && await q(() => $("#ws-stop").hidden && !$("#ws-run").hidden && !$("#ws-con .vbusy")), "while the code runs a calm panel says so, and Stop is where Run was", [busy, seen]);
    const fresh = await q(() => { const id = chapterProblems(lessonOfProb("h1").ch).map(x => x.p.id).find(x => !solved[x]); return id; }), n0 = await q(() => $("#ws-count").textContent); await open(pg, fresh); await setCode(pg, await q(id => PBI[id].sol, fresh)); await pg.click("#ws-sub"); await verdict(pg);
    const after = await q(id => ({ n: $("#ws-count").textContent, row: $(`#ws-list a[href="#solve-${id}"] .pip`).className, done: $("#ws-done").textContent, sub: $("#ws-sub").classList.contains("go"), leads: document.querySelectorAll("#ws-con .go").length, facts: $("#ws-left .wchips").textContent }), fresh);
    check(+after.n.split("/")[0] === +n0.split("/")[0] + 1 && /s2/.test(after.row) && after.done.startsWith(after.n.split("/")[0] + " of") && /Solved/.test(after.facts), "solved: the count, the row's mark and the facts say so at once", [n0, after]);
    await pg.click("#solve .cm-content"); await pg.keyboard.type("#"); check(!after.sub && after.leads === 1 && await q(() => $("#ws-sub").classList.contains("go")), "then the next step leads, and Submit again as soon as you type", after);
    await q(id => { delete solved[id]; store.set("solved", solved); store.remove("subs:" + id); store.remove("code:" + id); }, fresh);
    // a lesson's exercise and its small runner speak the same way, and what comes next stays in reach
    await q(() => { location.hash = "c-py.vars"; }); const box = "#concept .lexr:has(.exst)"; await pg.waitForFunction(b => $(b + " .edh") && $(b + " .edh")._ed, box);
    const ex = await q(b => { const id = $(b + " .exst a").getAttribute("href").slice(7); delete solved[id]; $(b + " .edh")._ed.set(PBI[id].sol); $(b + ' [data-a="chk"]').click(); return id; }, box); await pg.waitForSelector(box + " .verdict", { state: "attached", timeout: 60000 }).catch(() => {});
    const done = await q(b => { const e = $(b), d = $("details.exsol", e); if (d) d.open = true; return { v: ($(".verdict", e) || {}).textContent, st: $(".exst", e).textContent, link: ($(".exst a", e) || { getAttribute() {} }).getAttribute("href"), cases: e.querySelectorAll(".cases .ok").length, sol: d ? $(".solcode", d).textContent : "" }; }, box);
    check(done.v === "Accepted" && /Done/.test(done.st) && done.link === "#solve-" + ex && done.cases === await q(id => PBI[id].T.length, ex) && done.sol.includes(await q(id => PBI[id].sol.trim().split("\n")[0], ex)), "an exercise in a lesson: the verdict, its cases, the solution, and still the way to the full page", done);
    await q(() => $("#concept [data-scratch] [data-a=run]").click()); await pg.waitForSelector("#concept [data-scratch] .conh", { state: "attached", timeout: 60000 }).catch(() => {});
    check(await q(() => { const o = $("#concept [data-scratch] .out"); return /^Finished/.test(($(".conh", o) || {}).textContent) && $("pre", o).textContent.trim().length > 3 && !$(".vbusy", o); }), "the lesson's runner says that it finished, and shows what was printed", await q(() => $("#concept [data-scratch] .out").textContent.slice(0, 80)));
    await q(id => { delete solved[id]; store.set("solved", solved); store.remove("code:" + id); }, ex);
  }

  console.log("7d. What a run gives back, whatever you do meanwhile");
  {
    const c = await browser.newContext({ viewport: { width: 1400, height: 900 }, ...noSW }), p = await c.newPage(), q = (f, a) => p.evaluate(f, a), sol = id => q(id => PBI[id].sol, id); p.on("pageerror", e => errors.push(e.message));
    // Python arrives when the test says so. The limit of 15 seconds is 3 here
    let arrive; const gate = new Promise(f => { arrive = f; }); let sql = "off"; await c.route(/pyodide\.asm\.wasm/, async r => { await gate; await r.continue(); });
    await c.route(/sqlite3/, async r => { if (sql === "off") return r.abort(); if (sql === "slow") await new Promise(f => setTimeout(f, 4500)); await r.continue(); });
    await c.addInitScript(() => { const st = window.setTimeout; window.setTimeout = (f, t, ...a) => st(f, t === 15000 ? 3000 : t, ...a); }); await p.goto(URL); await p.waitForTimeout(400);
    const idle = () => p.waitForFunction(() => !ACTIVE && !document.querySelector("#ws-sub").disabled, null, { timeout: 90000 }), run = async (code, all) => { if (code != null) await setCode(p, code); await p.click(all ? "#ws-sub" : "#ws-run"); await p.waitForTimeout(60); await idle(); return p.innerText("#ws-con"); };
    // while Python loads, the test cases can be opened and changed, and the wait is still there under Result
    await q(() => { location.hash = "c-" + lessonOfProb("h1").c.id; }); await p.waitForTimeout(400); await open(p, "h1"); await setCode(p, await sol("h1")); await p.click("#ws-run"); await p.waitForSelector("#ws-con .vbusy");
    await q(() => { window.HEARD = []; new MutationObserver(() => HEARD.push($("#ws-say").textContent)).observe($("#ws-say"), { childList: true }); });
    await p.click("#wt-cases"); await p.click("#wt-result"); const waits = await p.locator("#ws-con .vbusy").count(); await p.click("#wt-cases"); await p.click("#ws-addcase"); await p.keyboard.type("[1, 2, 3"); arrive(); await idle(); await p.waitForTimeout(200); await p.keyboard.type(", 4]");
    const kept = await q(() => [$("#ws-ctabs .on").id, (store.get("cases:h1", [])[0] || { a: [] }).a[0], $("#wt-result").dataset.r]);
    check(waits === 1 && kept.join("|") === "wt-cases|[1, 2, 3, 4]|ok", "a test case that you type while a run goes on isn't replaced by its result", [waits, kept]);
    const said = await q(() => HEARD.filter(Boolean)); check(said.filter(t => /^Running/.test(t)).length === 1 && /^All cases passed/.test(said[said.length - 1]), "a run tells a screen reader once that it runs, and once how it ended", said);
    await q(() => { store.remove("cases:h1"); }); await open(p, "w1"); await open(p, "h1");
    // a run from the full-screen editor
    await setCode(p, await sol("h1")); await p.click("#ws-full"); await p.waitForTimeout(150); await p.click("#solve .cm-content"); await p.keyboard.press("Control+'"); await p.waitForTimeout(60); await idle(); await p.waitForTimeout(200);
    check(await q(() => { const v = $("#ws-con .verdict"), r = v.getBoundingClientRect(); return v.contains(document.elementFromPoint(r.left + 3, r.top + 3)); }), "a run from the full-screen editor shows its result");
    // very much output, and code that no check can stop from inside
    const long = await run("def two_sum(nums, target):\n    return list(range(10**5))\n"); check(/more characters/.test(long) && long.length < 60000, "an answer with a hundred thousand numbers is cut short", long.length);
    await run("def two_sum(nums, target):\n    return sum(range(10**11))\n", true); await p.click("#wt-subs"); check(/Time Limit Exceeded/.test(await p.innerText("#ws-left")), "a Submit that had to be stopped is among your submissions", (await p.innerText("#ws-left")).slice(0, 200));
    { const t = await p.textContent("#ws-say"); check(/^Time Limit Exceeded Your code/.test(t), "what a screen reader hears about it has its words apart", t); }
    // what one run sets doesn't reach the next one
    await run("import sys\nsys.setrecursionlimit(60)\n" + await sol("h1")); const deep = await run("def _d(n):\n    return 0 if n == 0 else 1 + _d(n - 1)\n_d(200)\n" + await sol("h1")), far = await run("import sys\nsys.setrecursionlimit(3000)\ndef two_sum(nums, target):\n    return two_sum(nums, target)\n");
    check(/^All cases passed/.test(deep.trim()) && /itself about 3,000 times/.test(far), "a recursion limit that one run sets is gone with the next one", [deep.slice(0, 160), far.slice(0, 200)]);
    const own = await run("import copy\nclass _N:\n    def __init__(self, n):\n        self.n = n\n_h = None\nfor _ in range(3000):\n    _h = _N(_h)\ncopy.deepcopy(_h)\n" + await sol("h1")); check(/RecursionError: your data has too many levels/.test(own) && !/about 0|about \d/.test(own), "a recursion inside Python's own functions isn't blamed on your function", own.slice(0, 300));
    // calls through @lru_cache need more room than the browser has: that is an error of the code like any other, and the next run works
    const memo = await run("from functools import lru_cache\n@lru_cache(None)\ndef _d(n):\n    return 0 if n == 0 else 1 + _d(n - 1)\n_d(600)\n" + await sol("h1"), true); await p.click("#wt-subs"); const kept2 = await p.innerText("#ws-left"), next = await run(await sol("h1"));
    check(/^Runtime Error/.test(memo.trim()) && /only about 450 deep/.test(memo) && /Runtime Error/.test(kept2) && /^All cases passed/.test(next.trim()), "a recursion that is too deep for the browser is an ordinary error, and the next run works", [memo.slice(0, 200), kept2.slice(0, 120), next.slice(0, 80)]);
    // a countdown that is over says 00:00 first
    await q(() => { WS.limit = 60; WS.acc = 60300; WS.paused = true; }); await p.waitForTimeout(700); const zero = await p.textContent("#ws-time"); await q(() => { WS.limit = WS.acc = 0; WS.t0 = Date.now(); WS.paused = false; }); check(zero === "00:00", "a countdown that is over says 00:00", zero);
    // Esc closes the window that is open, and only then stops the run
    const nap = async (id, s) => `import time\ntime.sleep(${s})\n` + await sol(id);
    await setCode(p, await nap("h1", 4)); await p.click("#ws-run"); await p.waitForTimeout(300); await p.click("#set-btn"); await p.keyboard.press("Escape"); await p.waitForTimeout(150); const esc = await q(() => [!!ACTIVE, $("#settings").open]); await p.click("#solve .cm-content"); await p.keyboard.press("Control+a"); await p.keyboard.press("Escape"); await idle(); const ended = await p.innerText("#ws-con");
    check(esc.join() === "true,false" && /stopped the run/.test(ended), "Esc closes the settings and lets the run go on; pressed again in the editor, it stops it", [esc, ended.slice(0, 80)]);
    { const L = []; for (const [b, is] of [["#sb-toggle", () => !!DRAWER.which()], ["#ws-full", () => $("#solve .ws").classList.contains("max")]]) { await setCode(p, await nap("h1", 4)); await p.click("#ws-run"); await p.waitForTimeout(300); await q(b => $(b).click(), b); await p.waitForTimeout(350); if (b === "#ws-full") await p.click("#solve .cm-content");
        const a = await q(is); await p.keyboard.press("Escape"); await p.waitForTimeout(250); L.push([a, await q(is), await q(() => !!ACTIVE)].join()); await p.keyboard.press("Escape"); await idle(); }
      check(L.join("|") === "true,false,true|true,false,true", "Esc closes the menu, or leaves the full screen, and lets the run go on", L); }
    // on to the next problem before the answer is there
    await setCode(p, await sol("h1")); const n0 = await p.innerText("#ws-count"); await p.click("#ws-sub"); await p.waitForTimeout(60); await p.click("#ws-next"); await p.waitForFunction(() => WS.id !== "h1"); await idle(); await p.waitForTimeout(200);
    const went = await q(() => [!!solved.h1, $("#ws-count").textContent]); check(went[0] && /^0\//.test(n0) && /^1\//.test(went[1]), "a problem solved after you went on counts at once", [n0, went]);
    await open(p, "h1"); await setCode(p, "import time\ntime.sleep(1.2)\n" + await sol("h1")); await p.click("#ws-sub"); await p.waitForTimeout(60); await open(p, "h2"); await open(p, "h1"); await idle(); await p.waitForTimeout(200);
    const back = await q(() => [$("#ws-con").innerText.slice(0, 60), $("#wt-result").dataset.r, $("#ws-ctabs .on").id]); check(/^Accepted/.test(back[0].trim()) && back[1] === "ok" && back[2] === "wt-result", "a problem that you left and opened again meanwhile still gets its result", back);
    // everything there knows it: the open Solution tab, the note that asks for a review, the lesson's list, and the page of a lesson's exercise
    const away = async (id, ...way) => { await setCode(p, await nap(id, 1.5)); await p.click("#ws-sub"); await p.waitForTimeout(60); for (const w of way) await w(); }, late = async () => { await p.waitForFunction(() => !ACTIVE, null, { timeout: 60000 }); await p.waitForTimeout(300); };
    const key = () => p.locator("#ws-left .solcode").count(); await open(p, "h2"); await away("h2", () => open(p, "h1"), () => open(p, "h2"), () => p.click("#wt-sol")); const k0 = await key(); await late(); const k1 = await key();
    await q(() => { resolve.h1 = { n: 0, due: Date.now() - 1000 }; store.set("resolve", resolve); }); await open(p, "h1"); await p.click("#wt-desc"); const note = () => p.locator("#ws-left .wnote").count(), m0 = await note(); await away("h1", () => open(p, "h2"), () => open(p, "h1")); await late(); const m1 = await note();
    check([k0, k1, m0, m1].join() === "0,1,1,0", "the Solution tab opens and the note on the review goes when the answer arrives", [k0, k1, m0, m1]);
    const row = id => q(id => $(`#practice .plist a[href="#solve-${id}"]`).closest(".pi").classList.contains("ok"), id); await open(p, "h3"); await away("h3", () => q(() => { location.hash = "c-" + lessonOfProb("h3").c.id; }), () => p.waitForTimeout(500)); const r0 = await row("h3"); await late(); const r1 = await row("h3"); check(!r0 && r1, "a problem solved after you went to its lesson is ticked there at once", [r0, r1]);
    const exr = await q(() => { location.hash = "c-py.vars"; return CI["py.vars"].exr; }); await p.waitForSelector(".view.on [data-exr]", { state: "attached" }); await p.locator(".view.on [data-exr]").first().scrollIntoViewIfNeeded(); await p.waitForSelector(".view.on [data-exr] .cm-content");
    const was = await q(() => $(".view.on [data-exr] .edh")._ed.get()), nap2 = await nap(exr, 1.5); await q(c => { $(".view.on [data-exr] .edh")._ed.set(c); $('.view.on [data-exr] [data-a="chk"]').click(); }, nap2); await p.waitForTimeout(80); await open(p, exr); const chip = () => p.innerText("#ws-left .wchips"), c0 = await chip(); await late(); const c1 = await chip(); await q(c => { store.set("code:" + CI["py.vars"].exr, c); }, was);
    check(!/Solved/.test(c0) && /Solved/.test(c1), "an exercise solved after you went from the lesson to its page shows it there at once", [c0, c1]); await open(p, "h1");
    // one divider moved: the other one still fits the window. And a setting changed while its hints are open
    await q(() => localStorage.removeItem("tic-device:split")); await open(p, "h1"); await p.focus('.wdiv[data-ax="x"]'); await p.keyboard.press("ArrowRight"); const split = await q(() => localStorage.getItem("tic-device:split")); await p.keyboard.press("Home");
    check(Object.keys(JSON.parse(split)).join() === "x" && await q(() => localStorage.getItem("tic-device:split")) === "{}", "only the divider that you moved is remembered", split);
    await p.click("#wt-hints"); await q(() => { SET.hints = "open"; saveSettings(); WS.setHints(); }); check(await p.locator("#solve h1").count() === 1, "the page keeps its one heading when the hints are drawn again");
    // answers with dates in them, functions without inputs, and starter code that the tests can't even begin with
    await open(p, "xj19"); await setCode(p, await sol("xj19")); await p.click("#ws-addcase"); await p.keyboard.press("Control+Enter"); await p.waitForTimeout(60); await idle(); const dates = await p.innerText("#ws-con"); check(/^All cases passed/.test(dates.trim()) && !/"\[\(/.test(dates), "your own case works for answers with dates in them, and shows them as the samples do", dates.slice(0, 300));
    check(await q(() => document.activeElement.id === "wt-result"), "Ctrl+Enter in the field of your own case leaves the keyboard at the result", await q(() => document.activeElement.outerHTML.slice(0, 80)));
    await open(p, "bpd-names-1"); const none = await run(null); check(/Input\s+none/.test(none) && !/undefined/.test(none), "a function without inputs says so in the result", none.slice(0, 200));
    await open(p, "bpd-decorators-1"); const deco = await run(null); check(/^Runtime Error/.test(deco.trim()) && /TypeError/.test(deco) && !/Traceback|Could not run/.test(deco), "starter code that the tests can't begin with gives an ordinary error", deco.slice(0, 300));
    // the part of Python that SQL needs comes with the first query: it can be missing, and it can be slow
    await open(p, "sq2"); const gone = await run(await sol("sq2")); sql = "slow"; const slow = await run(null); check(/Python didn't load/.test(gone) && /^All cases passed/.test(slow.trim()), "a slow or missing part of Python isn't your query's fault", [gone.slice(0, 160), slow.slice(0, 160)]);
    // two boxes on one page: the second Run isn't lost while the first still goes on
    await q(() => { location.hash = "c-py.vars"; }); await p.waitForSelector(".view.on [data-exr]", { state: "attached" }); for (const s of ["[data-scratch]", "[data-exr]"]) { await p.locator(".view.on " + s).first().scrollIntoViewIfNeeded(); await p.waitForSelector(`.view.on ${s} .cm-content`); }
    await q(() => $(".view.on [data-scratch] .edh")._ed.set("while True:\n    pass\n")); await p.locator('.view.on [data-scratch] [data-a="run"]').first().click(); await p.waitForTimeout(80); await p.locator('.view.on [data-exr] [data-a="chk"]').first().click(); await p.waitForFunction(() => !ACTIVE, null, { timeout: 60000 }); await p.waitForTimeout(300);
    const second = await q(() => $(".view.on [data-exr] .out").innerText.trim()); check(second.length > 5, "Check in a second box works while the first one still runs", second.slice(0, 80));
    await q(() => { $(".view.on [data-scratch] .edh")._ed.set("print('so far')\nexit()\n"); $('.view.on [data-scratch] [data-a="run"]').click(); }); await p.waitForTimeout(80); await late(); const box = await p.innerText(".view.on [data-scratch] .out"); check(/^Finished/.test(box.trim()) && /so far/.test(box), "a program that ends itself with exit() is finished, not broken", box.slice(0, 120));
    { const S = []; for (const c of ['exit("No such file")', "import sys\nsys.exit(1)", "import sys\nsys.exit(0)"]) { await q(c => { $(".view.on [data-scratch] .edh")._ed.set(c + "\n"); $('.view.on [data-scratch] [data-a="run"]').click(); }, c); await p.waitForTimeout(80); await late(); S.push((await p.innerText(".view.on [data-scratch] .out")).trim().replace(/\s+/g, " ")); }
      check(/^Stopped.*No such file/.test(S[0]) && /^Stopped/.test(S[1]) && /^Finished/.test(S[2]), "a program that ends itself with a message or an error number says so", S); }
    { const none = []; for (const id of ["pydeep.threads", "pydeep.async", "pydeep.pytest", "pydeep.gil"]) { await q(id => { location.hash = "c-" + id; }, id); await p.waitForFunction(id => curView === "c-" + id && $(".view.on #practice"), id); if (await p.locator(".view.on [data-scratch]").count()) none.push(id); } check(!none.length, "no box to try a program that can't run in a browser", none); }
    // what an example shows is what the test puts in
    const ex = {}; for (const id of ["en24", "bpd-names-1", "bpd-pytest-1", "zh17"]) { await open(p, id); ex[id] = await q(() => $$("#ws-left .exs, #ws-left .exl, #ws-left .ex").map(e => e.innerText).join(" ") || $("#ws-left").innerText); }
    check(/def area/.test(ex.en24) && !/\bpass\b/.test(ex["bpd-names-1"]) && /msg\(lambda/.test(ex["bpd-pytest-1"]) && !/B = dict/.test(ex.zh17), "examples show the whole input, never your own empty starter or a value that was changed later", Object.values(ex).map(x => x.slice(0, 160)));
    const odd = await q(() => [JSON.stringify(stepsOf(PBI.xpd11, PBI.xpd11.T[5])), inputsOf(PBI.xh9, PBI.xh9.T[0][0]).where.length]); check(/fresh_cart\(\)/.test(odd[0]) && !/CART/.test(odd[0]) && odd[1] === 0, "an example never shows your starter's own code, or a value that a decorator has changed since", odd);
    await c.close();
  }

  console.log("8. Phone layout: drawers, no tab bar, contents of a lesson");
  {
    await pg.setViewportSize({ width: 390, height: 844 });
    await pg.evaluate(() => { location.hash = "home"; }); await pg.waitForTimeout(350);
    check(!(await pg.$("#tabbar")), "phones have no bottom tab bar");
    const arrows = () => pg.evaluate(() => [...document.querySelectorAll("header.top :is(a,button)")].filter(b => /^(back|forward)\b/i.test(b.getAttribute("aria-label") || b.title || b.textContent.trim())).map(b => b.outerHTML.slice(0, 80)));
    check(!(await arrows()).length, "phones have no ← → buttons: Back does that", await arrows());
    const tgt = await pg.evaluate(() => ["#sb-toggle", "#sync-btn", "#set-btn"].every(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.width >= 44 && r.height >= 44; }));
    check(tgt, "the top bar's buttons are easy targets (at least 44 px)");
    await pg.click("#sb-toggle"); await pg.waitForTimeout(400);
    const side = await pg.evaluate(() => { const s = document.querySelector("#side"), r = s.getBoundingClientRect(), card = document.querySelector("#side .sbcard"); return [document.body.classList.contains("sb-open"), document.querySelector("#sb-toggle").getAttribute("aria-expanded"), r.left, r.bottom <= innerHeight + 1, !!card && /lessons/.test(card.textContent) && !!card.querySelector(".ring, .sbgo")]; });
    check(side[0] && side[1] === "true" && Math.abs(side[2]) < 2 && side[3], "☰ opens the menu from the left, full height, nothing covering it", side);
    check(side[4], "the menu starts with your progress and what to do next", side);
    await pg.click("#scrim", { position: { x: 370, y: 400 } }); await pg.waitForTimeout(400);
    check(await pg.evaluate(() => !document.body.classList.contains("sb-open")), "tapping outside closes the menu");
    // the lesson's contents on the right
    await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForTimeout(500);
    check(await pg.isVisible("#toc-btn"), "a lesson has a Contents button");
    const swipe = (x0, x1, sel) => pg.evaluate(([x0, x1, sel]) => {
      const el = document.querySelector(sel) || document.body, y = Math.min(innerHeight - 50, Math.max(150, el.getBoundingClientRect().top + 10));
      const mk = (type, x) => { el.dispatchEvent(finger(type, { identifier: 1, target: el, clientX: x, clientY: y })); };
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
    await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForTimeout(400); await pg.evaluate(() => window.scrollTo(0, 0)); await pg.waitForTimeout(200);   // from the top: only the part you're in is laid out in the contents
    await pg.evaluate(() => { window._hap = []; window.haptic = k => _hap.push(k); });
    await pg.click("#toc-btn"); await pg.waitForTimeout(450);
    const below = await pg.evaluate(() => { const h = document.querySelector("header.top").getBoundingClientRect(), t = document.querySelector("#toc").getBoundingClientRect(), e = document.elementFromPoint(20, h.top + h.height / 2); return [Math.round(t.top), Math.round(h.bottom), !!(e && e.closest("header")), document.querySelector("#toc-btn").getAttribute("aria-expanded")]; });
    check(below[0] >= below[1] - 1 && below[2] && below[3] === "true", "the contents open below the top bar, which stays visible and clickable", below);
    check(await pg.evaluate(() => !!document.querySelector("#toc .tochead .ring, #toc .tochead svg") && /of 4 steps/.test(document.querySelector("#toc .tochead").textContent)), "the contents start with the lesson's progress ring and steps done");
    // press and hold, then slide: scrub to an entry and jump there on release
    const sc = await pg.evaluate(() => { document.querySelector("#toc .tocscr").scrollTop = 0; const a = [...document.querySelectorAll("#toc-list .tocl")]; const q = i => { const r = a[i].getBoundingClientRect(); return [r.left + 60, r.top + r.height / 2]; }; return [q(0), q(2), a[2].dataset.tgt, a[2].offsetHeight >= 44 && !a[2].classList.contains("on")]; });
    await pg.evaluate(([p0, p1]) => {
      const el = document.elementFromPoint(p0[0], p0[1]);
      const mk = (type, x, y) => { el.dispatchEvent(finger(type, { identifier: 3, target: el, clientX: x, clientY: y })); };
      mk("touchstart", p0[0], p0[1]);
      window._scrub = () => { for (let i = 1; i <= 5; i++) mk("touchmove", p0[0], p0[1] + (p1[1] - p0[1]) * i / 5); };
      window._lift = () => mk("touchend", p1[0], p1[1]);
    }, sc);
    await pg.waitForFunction(() => document.querySelector("#toc").classList.contains("scrubbing"), null, { timeout: 3000 }).catch(() => {});
    await pg.evaluate(() => _scrub()); await pg.waitForTimeout(150);
    const mid = await pg.evaluate(() => [document.querySelector("#toc").classList.contains("scrubbing"), (document.querySelector("#toc-list .tocl.scr") || {}).dataset?.tgt, !document.querySelector(".scrubtip").hidden]);
    check(mid[0] && mid[1] === sc[2] && mid[2] && sc[3], "holding an entry and sliding picks the entry under the finger, with a bubble", { mid, want: sc[2], seen: sc[3] });
    await pg.evaluate(() => _lift()); await pg.waitForTimeout(1800);
    const land = await pg.evaluate(t => [DRAWER.which(), Math.round(document.getElementById(t).getBoundingClientRect().top), Math.round(stickyOffset()), _hap.slice()], sc[2]);
    check(land[0] === null && Math.abs(land[1] - land[2]) < 40, "letting go closes the contents and jumps to that entry" + (land[0] === null && Math.abs(land[1] - land[2]) < 40 ? "" : " " + JSON.stringify(land)));
    check(land[3].includes("tick") && land[3].includes("success"), "scrubbing gives a light tick per entry and a confirm on release", land[3]);
    // every page on a small phone: no sideways scrolling, and a Copy button never covers the first line of its code
    await pg.setViewportSize({ width: 360, height: 760 });
    const over = [], under = [], mute = []; let blocks = 0;
    for (const h of ["home", "course", "ch-2", "cp-1", "c-py.vars", "arena", "topics", "t-arrays", "designs", "d-parking", "patterns", "lld", "oop", "python", "method", "behav", "mock", "cheat", "res", "roadmap", "atlas", "dom-dsa", "tracker", "drill", "coach", "trends"]) {
      await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(h.startsWith("c-") ? 450 : 200);
      await pg.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));   // two frames: by then the page knows which code boxes scroll
      const r = await pg.evaluate(() => { const v = document.querySelector(".view.on"); if (!v || !v.offsetHeight) return { none: 1 };
        const hit = [], cs = [...v.querySelectorAll(".cpw")].filter(w => w.offsetHeight);
        for (const w of cs) { const pre = w.querySelector("pre"), bt = w.querySelector(".cp").getBoundingClientRect(), box = pre.getBoundingClientRect(), t = document.createTreeWalker(pre, 4), rg = document.createRange(); let n = t.nextNode(), left = pre.textContent.split("\n", 1)[0].length;
          for (; n && left > 0; n = t.nextNode()) { const k = Math.min(left, n.length); rg.setStart(n, 0); rg.setEnd(n, k); left -= k; for (const q of rg.getClientRects()) if (Math.min(q.right, box.right) > bt.left + 1 && q.left < bt.right && q.top < bt.bottom - 2 && q.bottom > bt.top + 2) hit.push(pre.dataset.c || pre.textContent.slice(0, 30)); } }
        // what a screen reader or a keyboard would miss: code that scrolls but can't take the focus, an editor or a table column without a name, a stray button among tabs
        const seen = q => [...v.querySelectorAll(q)].filter(e => e.offsetHeight && e.checkVisibility()), bad = [["wide code out of the keyboard's reach", seen("pre").filter(p => p.scrollWidth > p.clientWidth + 1 && p.tabIndex !== 0)], ["editor without a name", seen(".cm-content:not([aria-label])")], ["empty column title", seen("th").filter(t => !t.textContent.trim())], ["a button among tabs", seen("[role=tablist]>:not([role=tab])")]].filter(x => x[1].length).map(x => x[1].length + " × " + x[0]);
        return { wide: document.documentElement.scrollWidth - innerWidth, hit: [...new Set(hit)], n: cs.length, bad }; });
      if (r.none) over.push(h + ": page doesn't open"); else { if (r.wide > 1) over.push(`${h}: ${r.wide}px`); if (r.hit.length) under.push(h + ": " + r.hit.join(", ")); if (r.bad.length) mute.push(h + ": " + r.bad.join(", ")); blocks += r.n; }
    }
    check(!over.length, "no page scrolls sideways at 360 px", over);
    check(!under.length && blocks > 20, `Copy never covers the code (${blocks} blocks)`, under);
    // the right answer must not stand at the same place most of the time
    const at = await pg.evaluate(() => { const n = {}; for (const c of CONS) for (const q of mcqOf(c).concat(chkQs(c))) if (q.o && q.o.length > 2) { const p = optOrder(q.o, q.q), k = n[q.o.length] = n[q.o.length] || Array(q.o.length).fill(0); if (new Set(p).size !== q.o.length) return { bad: q.q }; k[p.indexOf(q.a)]++; } return n; });
    const lean = at.bad ? [at.bad] : Object.values(at).filter(k => { const t = k.reduce((a, b) => a + b); return t > 200 && k.some(x => x / t > 1.35 / k.length || x / t < .65 / k.length); });
    check(!lean.length && Object.keys(at).length > 1, "the right answers are spread over all places " + JSON.stringify(at));
    check(!mute.length, "code, editors, tables and tabs can be used with a keyboard and a screen reader" + (mute.length ? ": " + mute.join("; ") : ""));
    // the reminder and app-version settings show only inside the Android app
    check(await pg.evaluate(() => document.querySelector("#set-daily").closest(".srow").hidden && document.querySelector("#set-appver").closest(".srow").hidden), "the website hides the app-only settings (daily reminder, app version)");
    await pg.setViewportSize({ width: 1400, height: 900 });
    await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForTimeout(400);
    check(!(await arrows()).length && await pg.isVisible("#side .sbcard"), "wider screens have no ← → buttons either, and the menu is a column", await arrows());
    // Alt+← and Alt+→ do what the buttons did: to the page before or after, at the very place you left it
    {
      const at = () => pg.evaluate(() => [location.hash, Math.round(scrollY)]), down = async () => { await pg.evaluate(() => window.scrollTo(0, 1200)); await pg.waitForTimeout(450); };
      await down(); const a = await at(); await pg.evaluate(() => { location.hash = "course"; }); await pg.waitForTimeout(500); await down(); const b = await at();
      await pg.keyboard.press("Alt+ArrowLeft"); await pg.waitForTimeout(900); const a2 = await at(); await pg.keyboard.press("Alt+ArrowRight"); await pg.waitForTimeout(900); const b2 = await at();
      const near = (x, y) => x[0] === y[0] && Math.abs(x[1] - y[1]) < 3;
      check(a[1] > 1100 && b[1] > 1100 && near(a, a2) && near(b, b2), "Alt+← and Alt+→ go back and forward, to the same place on the page", { a, a2, b, b2 });
      await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForTimeout(400);
    }
    const vw = await pg.evaluate(() => { const v = document.querySelector("#concept .vbest .vcard"); return v ? [v.offsetWidth, document.querySelector("#concept").offsetWidth] : null; });
    check(!vw || vw[0] >= Math.min(900, vw[1] * 0.9), "the lesson's video fills the column", vw);
  }

  console.log("9. The frame: top bar, menu and search");
  {
    const cx = await browser.newContext({ viewport: { width: 1366, height: 860 }, ...noSW }), g = await cx.newPage(); g.on("pageerror", e => errors.push(e.message));
    await g.route(u => /^https?:/.test(u.href) && !u.href.startsWith(URL), r => r.abort());
    const asked = []; g.on("request", r => { if (r.url().includes("js/find.js")) asked.push(r.url()); });
    const go = async h => { await g.evaluate(h => { location.hash = h; }, h); await g.waitForTimeout(450); }, has = s => g.evaluate(s => document.activeElement === document.querySelector(s), s);
    await g.goto(URL + "#course"); await g.evaluate(() => { SET.anim = "off"; saveSettings(); }); await g.waitForTimeout(400);
    const next = await g.evaluate(() => { const l = nextLesson(); return { id: "c-" + l.c.id, num: l.num, n: l.c.n }; });
    // the bar
    const line = () => g.evaluate(() => +getComputedStyle(document.querySelector("header.top"), "::after").opacity); const l0 = await line(); await g.evaluate(() => scrollTo(0, 500)); await g.waitForTimeout(300); const l1 = await line();
    check(l0 === 0 && l1 === 1, "the line under the top bar comes only when something has scrolled under it", [l0, l1]);
    await go("arena"); await g.click(".brand"); await g.waitForTimeout(300); check(await g.evaluate(() => location.hash) === "#course", "logo and name lead to the course");
    const wide = () => g.evaluate(() => [document.querySelector("#sb-toggle").getAttribute("aria-expanded"), document.querySelector("#side").getBoundingClientRect().right > 100]); const w0 = await wide(); await g.click("#sb-toggle"); await g.waitForTimeout(100); const w1 = await wide(); await g.click("#sb-toggle"); await g.waitForTimeout(100);
    check(w0.join() === "true,true" && w1.join() === "false,false" && (await wide()).join() === "true,true", "the menu button folds the column away and says so", { w0, w1 });
    // the menu
    const cont = await g.evaluate(() => { const a = document.querySelector("#nav .sbgo"); return [a.getAttribute("href"), a.textContent]; }); check(cont[0] === "#" + next.id && cont[1].includes(next.num), "Continue names the next lesson and leads there", cont);
    await go("c-method.testing");
    const here = () => g.evaluate(() => [...document.querySelectorAll("#nav [aria-current]")].map(a => a.getAttribute("href"))); const h0 = await here(); check(h0.join() === "#c-method.testing", "one row of the menu is marked as the page you're on", h0);
    const tint = await g.evaluate(() => { const s = getComputedStyle(document.querySelector("#nav a.sl.on"), "::before"); return s.content !== "none" && s.backgroundColor !== "rgba(0, 0, 0, 0)"; }); check(tint, "and it carries the mark");
    const fold = await g.evaluate(async () => { const wait = () => new Promise(r => setTimeout(r, 60)), d = i => document.querySelectorAll("#nav .spart")[i], last = document.querySelector("#nav").lastElementChild; d(3).querySelector("summary").click(); d(8).querySelector("summary").click(); await wait(); const a = [d(8).open, d(3).open]; cst["py.vars"] = { o: Date.now(), r: 1 }; store.set("cst", cst); drawNav(curView); await wait(); const b = [d(8).open, d(3).open], same = last === document.querySelector("#nav").lastElementChild; location.hash = "c-method.stuck"; await new Promise(r => setTimeout(r, 400)); return { a, b, same, c: d(8).open }; });
    check(fold.a.join() === "false,true" && fold.b.join() === "false,true" && fold.c, "parts stay as you folded them when something is saved; the part you go to is open", fold); check(fold.same, "a saved change draws only what it changed", fold);
    // the search: three ways in. Nothing is prepared before
    const K = await g.evaluate(() => /Mac|iP/.test(navigator.platform)) ? "Meta+k" : "Control+k", opened = () => g.evaluate(() => { const d = document.querySelector("#find"); return !!d && d.open; }), first = () => g.evaluate(() => { const i = document.querySelector("#find-q"), a = document.getElementById(i.getAttribute("aria-activedescendant")); return a && a.getAttribute("aria-selected") === "true" && document.querySelectorAll("#find [aria-selected=true]").length === 1 ? a.querySelector(".fn").firstChild && a.querySelector(".fn").textContent.replace(/, (done|started|solved)$/, "") + "|" + (a.getAttribute("href") || "") : "no row or more than one is chosen"; });
    const type = async t => { await g.fill("#find-q", t); }, marks = () => g.evaluate(() => [...document.querySelectorAll("#find [aria-selected=true] mark")].map(m => m.textContent).join("+"));
    check(!await g.$("#find") && !asked.length, "the search isn't loaded before it's asked for", asked);   // (the single file has it in it)
    await g.click("#find-btn"); await g.waitForSelector("#find[open]"); check(asked.length === (file ? 0 : 1) && await has("#find-q"), "the field in the bar opens the search, and you can type at once", asked);
    const start = await g.evaluate(() => [...document.querySelectorAll("#find-list [role=group]")].map(x => x.getAttribute("aria-label") + ": " + [...x.querySelectorAll("[role=option]")].map(a => a.getAttribute("href") || "action").join(" ")));
    check(start[0] === "Start here: #" + next.id && start[1] === "Apps and pages: #home #course #arena action #drill #mock #coach #tracker #atlas #cheat action action" && /^Actions:( action){2,3}$/.test(start[2]) && /^Last visited: #c-method\.testing #course #arena/.test(start[3]) && start.length === 4, "before you type: the way on, the apps and pages, a few actions, the pages you visited last", start);
    await g.keyboard.press("Escape"); check(!await opened() && await has("#find-btn"), "Escape closes it, and the focus is back on the button");
    await g.evaluate(() => document.activeElement.blur()); await g.keyboard.press("/"); check(await opened() && await g.inputValue("#find-q") === "", "a slash opens it and isn't typed"); await g.keyboard.press("Escape");
    await g.keyboard.press(K); check(await opened(), "Ctrl+K or ⌘K opens it"); await g.keyboard.press(K); check(!await opened(), "and closes it again"); await g.keyboard.press(K);
    // what it finds
    for (const [t, want, m, why] of [["two sum", "Two Sum|#solve-h1", "Two Sum", "by name"], ["sum two", "Two Sum|#solve-h1", "Two Sum", "in any order"], ["3.9", "Linked lists|#c-dsa.ll", null, "a lesson by its number"], ["3,9", "Linked lists|#c-dsa.ll", null, "with a comma too"], ["binray serach", "Binary search (and binary search on the answer)|#c-dsa.bsearch", "Binary search", "with small slips"], ["dp", "Dynamic programming|#c-dsa.dp", "Dynamic programming", "by its short form"], ["bigo", "Big-O: how fast is your code?|#c-method.bigo", "Big O", "written as one word"], ["elevator", "Elevator system|#d-elevator", "Elevator", "a design"], ["tracker", "Tracker|#tracker", "Tracker", "a page"], ["text size", "Text size|", "Text size", "a setting"], ["dark mode", "Switch to dark|", "dark", "an action"]]) {
      await type(t); const f = await first(), k = await marks(); check(f === want && (m === null || k.replace(/\+/g, " ") === m), `it finds ${why}: ${t}`, [f, k]); }
    await type("3.9"); check(await g.evaluate(() => document.querySelector("#find [aria-selected=true] .fno mark").textContent) === "3.9", "the number it was found by is marked");
    await type("idempotency key"); check(await g.evaluate(() => /explains idempotency key/.test(document.querySelector("#find .fgs").textContent)), "a term leads to the lesson that explains it");
    // by keyboard, then to the page
    await type("linked list"); const n = await g.locator("#find [role=option]").count(), r0 = await first(); await g.keyboard.press("ArrowDown"); const r1 = await first(); await g.keyboard.press("End"); const r2 = await first(); await g.keyboard.press("ArrowDown"); const r3 = await first(); await g.keyboard.press("ArrowUp"); const r4 = await first(); await g.keyboard.press("Home"); const r5 = await first();
    check(n > 5 && r0 !== r1 && r1 !== r2 && r3 === r0 && r4 === r2 && r5 === r0, "arrows, Home and End choose a row, round and round", [r0, r1, r2, r3, r4, r5]);
    await g.waitForFunction(() => /^\d+ results$/.test(document.querySelector("#find [role=status]").textContent), null, { timeout: 3000 }).catch(() => {}); check(/^\d+ results$/.test(await g.textContent("#find [role=status]")), "a screen reader hears how many there are", await g.textContent("#find [role=status]"));
    await g.keyboard.press("ArrowDown"); const to = (await first()).split("|")[1]; await g.keyboard.press("Enter"); await g.waitForTimeout(500);
    check(await g.evaluate(() => location.hash) === to && !await opened() && await g.evaluate(() => { const v = document.querySelector(".view.on"); return v.contains(document.activeElement) && document.activeElement !== v; }), "Enter goes to the page, the search is closed and the focus is on the page", to);
    await g.keyboard.press(K); check(await g.inputValue("#find-q") === "linked list" && await g.evaluate(() => { const i = document.querySelector("#find-q"); return i.selectionStart === 0 && i.selectionEnd === i.value.length; }), "opened again at once, it still has your words, ready to be replaced");
    await type("heaps"); await g.locator("#find .frow").nth(1).hover(); const byMouse = await first(); await g.locator("#find .frow").nth(1).click(); await g.waitForTimeout(400); check("#" + (await g.evaluate(() => curView)) === byMouse.split("|")[1], "the mouse chooses the row it points at, and a click opens it", byMouse);
    // nothing found: it says so and hands the words to the arena
    await g.keyboard.press(K); const alien = []; for (const t of ["数组", "массив", "?!"]) { await type("heap"); await type(t); alien.push((await g.textContent("#find .fgs")).includes(`Nothing here is called “${t}”`)); } check(alien.every(Boolean), "letters of another alphabet and signs: it says that nothing is called so", alien);
    await type("qwxzv"); check(/Nothing here is called “qwxzv”/.test(await g.textContent("#find .fgs")), "it says so when there is nothing"); await g.keyboard.press("Enter"); await g.waitForTimeout(400);
    check(await g.evaluate(() => curView) === "arena" && await g.inputValue("#af-q") === "qwxzv" && /^0 problems/.test(await g.textContent("#af-count")), "and hands your words to the arena's filter");
    await g.keyboard.press(K); await type("sum two"); const all = await g.evaluate(() => PB.filter(p => /two/i.test(p.t) && /sum/i.test(p.t)).length); await g.keyboard.press("Escape"); await g.fill("#af-q", "sum two"); check(await g.evaluate(() => parseInt(document.querySelector("#af-count").textContent.replace(/,/g, ""))) === all && all > 1, "the arena's filter takes words in any order too");
    await g.click("#af-d button:nth-child(2)"); await g.keyboard.press(K); await type("sum"); const said = await g.evaluate(() => { const r = [...document.querySelectorAll("#find .fmore")].find(e => /^All \d+ problems/.test(e.textContent.trim())); r.click(); return parseInt(r.textContent.trim().slice(4)); }); await g.waitForTimeout(200);
    check(said > 20 && await g.evaluate(() => parseInt(document.querySelector("#af-count").textContent.replace(/,/g, ""))) === said && await g.inputValue("#af-q") === "sum" && await g.evaluate(() => document.querySelector("#af-d button.on") === document.querySelector("#af-d button")), "“All … problems” opens the arena with exactly these, whatever was filtered before", said);
    // in the code editor, in a field, over another window
    await go("solve-h1"); await g.waitForSelector("#solve :is(.cm-content,.cmta)", { timeout: 20000 }); const code = () => g.evaluate(() => WS.ed.get()), c0 = await code(); await g.click("#solve :is(.cm-content,.cmta)"); await g.keyboard.press("/"); const typed = await code() !== c0 && !await opened(); const c1 = await code(); await g.keyboard.press(K); const inEd = await opened(); await g.keyboard.press("Escape");
    check(typed && inEd && await code() === c1 && await g.evaluate(() => !!document.activeElement.closest("#solve .cm-editor,#solve .cmta")), "in the code editor a slash is a slash, Ctrl+K opens the search, and Escape brings you back into the code");
    await g.evaluate(() => { window._esc = 0; document.addEventListener("keydown", e => { if (e.key === "Escape") _esc++; }); FIND.open(); }); await g.keyboard.press("Escape"); const e0 = await g.evaluate(() => _esc); await g.keyboard.press("Escape"); check(e0 === 0 && await g.evaluate(() => _esc) === 1 && !await opened(), "Escape closes the search and nothing behind it: code that runs goes on", e0);
    await g.click("#set-btn"); await g.keyboard.press(K); check(await opened() && !await g.evaluate(() => document.querySelector("#settings").open), "the settings make room for the search"); await type("text size"); await g.keyboard.press("Enter"); await g.waitForTimeout(200);
    check(await g.evaluate(() => { const r = document.activeElement.closest(".srow"); return document.querySelector("#settings").open && !!r && /^Text size/.test(r.textContent.trim()); }), "a setting opens at its own row"); await g.keyboard.press("Escape");
    // light and dark, and back to the look you had
    await g.evaluate(() => { SET.theme = "sepia"; saveSettings(); }); for (const t of ["dark", "light"]) { await g.keyboard.press(K); await type("switch to " + t); await g.keyboard.press("Enter"); await g.waitForTimeout(200); if (t === "dark") check(await g.evaluate(() => document.documentElement.dataset.theme) === "dark", "the search switches to dark"); } check(await g.evaluate(() => SET.theme) === "sepia", "and back to the light look you had");
    // arrows in the grid go sideways and up and down
    { await g.keyboard.press(K); await type(""); const on = () => g.evaluate(() => document.querySelector("#find [role=option][aria-selected=true]").textContent), W = []; for (const k of ["ArrowDown", "ArrowRight", "ArrowRight", "ArrowDown", "ArrowLeft", "ArrowDown", "ArrowUp", "ArrowUp"]) { await g.keyboard.press(k); W.push(await on()); }
      check([W[1], W[2], W[3], W[4], W[6]].join() === "Course,Practice,Tech map,Tracker,Tracker" && W[5].startsWith("Switch to") && W[7] === "Course", "the arrow keys walk through the grid in both directions, and a way down leads back to the same column", W);
      // only actions, only pages
      await type(">"); const acts = await g.evaluate(() => [...document.querySelectorAll("#find [role=option]")].map(e => e.textContent)); await type("> export"); const ex = await first(); await type("/"); const pages = await g.locator("#find .ft").count(); await type("/mock"); const pg1 = await first(), only = await g.locator("#find [role=option]").count(); await type("/heaps"); await g.keyboard.press("Enter"); const back = [await g.inputValue("#find-q"), await opened()];
      check(acts.length > 10 && acts.some(t => /^Larger text/.test(t)) && ex.startsWith("Export your progress") && pages === await g.evaluate(() => VIEWS.length + 4) && pg1 === "Mock interview|#mock" && only === 1 && back.join() === "heaps,true", "> finds only actions, / finds only pages, and when there is none your words can be looked for everywhere", [acts.length, ex, pages, pg1, only, back]);
      // quick answers
      const sums = await g.evaluate(() => Object.fromEntries(["2^31", "1024*8", "2**64 - 1", "1,000 x 3", "-7 % 3", "-2^2", "2^3^2", "7/2", "0.1+0.2", "sqrt(2)", "100m * 4", "0xff", "5!", "4.9", "2^", "1/0", "9^9^9", "two sum", "k8s", "3-", "15% of 200"].map(q => { const a = FIND.answer(q); return [q, a && a.alone ? a.b : null]; })));
      check(JSON.stringify(Object.values(sums)) === JSON.stringify(["2,147,483,648", "8,192", "18,446,744,073,709,551,615", "3,000", "2", "-4", "512", "3.5", "0.3", "1.41421356237", "400,000,000", "255", "120", null, null, "Can't divide by zero", null, null, null, null, null]), "a sum is worked out, whole numbers exactly, and what is no sum is left alone", sums);
      const say = await g.evaluate(() => Object.fromEntries(["what is a heap?", "dp", "heap big o", "tree", "qwxzv"].map(q => { const a = FIND.answer(q); return [q, a && [a.b, a.to, /O\(/.test(a.x)].join("|")]; })));
      check(say["what is a heap?"] === "Heap|c-dsa.heap|false" && say.dp === "Dynamic programming|c-dsa.dp|false" && /^Big-O: .*\|c-dsa\.heap\|true$/.test(say["heap big o"]) && say.tree === null && say.qwxzv === null, "a term is explained by its own lesson, with its Big-O when that is asked for; a word with another meaning isn't", say);
      await type("heap"); const top = await g.evaluate(() => [document.querySelector("#find [role=option]").classList.contains("fans"), document.querySelectorAll("#find .fans").length]); check(top.join() === "true,1" && /^Heaps/.test(await first()), "the answer stands above the results, and Enter still opens the first result", top);
      await g.evaluate(() => { window._cp = ""; navigator.clipboard.writeText = async t => { _cp = t; }; }); await type("2^31"); await g.keyboard.press("Enter"); await g.waitForTimeout(100); check(await g.evaluate(() => _cp) === "2147483648" && !await opened(), "Enter copies a sum's answer, as a plain number");
      // actions do what their names say
      const act = async t => { await g.keyboard.press(K); await type(t); await g.keyboard.press("Enter"); await g.waitForTimeout(250); }; await act("> theme sepia"); const a1 = await g.evaluate(() => SET.theme); await act("> larger text"); const a2 = await g.evaluate(() => SET.ts); await act("> smaller text"); await act("> animations off"); const a3 = await g.evaluate(() => document.documentElement.dataset.anim); await act("> animations auto");
      await go("c-dsa.heap"); await act("> next lesson"); const a4 = await g.evaluate(() => [curView, "c-" + lessonInfo("dsa.heap").next.c.id]); await act("> previous lesson"); const a5 = await g.evaluate(() => curView);
      check([a1, a2, a3, a4[0] === a4[1], a5].join() === "sepia,l,off,true,c-dsa.heap", "actions: a theme, the text size, the animations, the next and the previous lesson", [a1, a2, a3, a4, a5]);
      await g.waitForTimeout(300); await g.keyboard.press(K); await type("summary"); const part = await g.evaluate(() => { const e = document.querySelector('#find [aria-label="On this page"] .frow'); if (e) e.click(); return !!e; }); await g.waitForTimeout(1200); check(part && await g.evaluate(() => scrollY > 300), "a part of the open page is found, and the page goes there");
      await go("solve-h1"); await g.waitForSelector("#ws-timer"); await act("> timer 25"); const lim = await g.evaluate(() => [SET.tmode, WS.limit]); await g.evaluate(() => { SET.tmode = 0; saveSettings(); }); await go("home"); await act("code editor"); check(lim.join() === "25,1500" && await g.evaluate(() => curView) === "solve-h1", "the problem's timer starts, and Editor opens the last problem", lim);
      await act("start a mock interview"); const mk1 = await g.evaluate(() => [curView, mk.start != null]); await act("pause the mock"); check(mk1.join() === "mock,true" && await g.evaluate(() => mk.start) === null, "the mock interview starts and pauses", mk1); await g.evaluate(() => { mk = { start: null, acc: 0 }; store.set("mock", mk); drawMock(); SET.ts = "m"; SET.theme = "sepia"; saveSettings(); });
    }
    // an answer takes less than a frame. The best of some tries: other programs on this computer slow it down too
    const ms = await g.evaluate(() => { const out = {}; for (const q of ["s", "tree", "binary sea", "binray serach", "3.9", "how to reverse a linked list", "qwxzv"]) { let best = 1e9; for (let i = 0; i < 12; i++) { const t = performance.now(); FIND.find(q + (i % 2 ? "" : " ")); best = Math.min(best, performance.now() - t); } out[q] = +best.toFixed(1); } return out; }); check(Object.values(ms).every(x => x < 16), "every answer comes within a frame", ms);
    // the file is on its way, or there's no way: what you type goes into the search and not into your code
    if (!file) { const cs = await browser.newContext({ viewport: { width: 1000, height: 700 }, ...noSW }), s = await cs.newPage(); s.on("pageerror", e => errors.push(e.message)); let off = true;
      await s.route(u => /^https?:/.test(u.href) && !u.href.startsWith(URL), r => r.abort()); await s.route(/js\/find\.js/, async r => { if (off) return r.abort(); await new Promise(f => setTimeout(f, 900)); return r.continue(); });
      await s.goto(URL + "#solve-h1"); await s.waitForSelector("#solve .cm-content", { timeout: 20000 }); await s.click("#solve .cm-content"); const code = () => s.evaluate(() => WS.ed.get()), c0 = await code();
      await s.keyboard.press(K); await s.waitForSelector("#toast:not([hidden])", { timeout: 5000 }).catch(() => {}); check(/search couldn't load/.test(await s.textContent("#toast-t")) && !await s.$("#find"), "without a connection the search says that it can't load");
      off = false; await s.keyboard.press(K); await s.keyboard.type("heapx"); await s.keyboard.press("Backspace"); await s.waitForTimeout(300); const waits = await s.evaluate(() => !!document.querySelector("#find-btn .spin") && !document.querySelector("#find"));
      await s.waitForSelector("#find[open]", { timeout: 5000 }); check(waits && await s.inputValue("#find-q") === "heap" && await code() === c0 && await s.evaluate(() => /Heaps/.test(document.querySelector("#find .fn").textContent) && !document.querySelector("#find-btn .spin")), "on a slow one the field shows that it loads, and what you type meanwhile is in the search, not in your code");
      await s.keyboard.press("Escape"); check(await s.evaluate(() => !!document.activeElement.closest("#solve .cm-editor")), "and Escape brings you back into the code"); await cs.close(); }
    // small phones: a sheet with the field at the top; the bar has no room for the sync button, so it's in the menu
    await g.setViewportSize({ width: 360, height: 740 }); await go("c-dsa.window"); await g.click("#find-btn"); await type("idempotent"); await g.waitForTimeout(600);   // until it has risen
    const sheet = await g.evaluate(() => { const r = document.querySelector("#find").getBoundingClientRect(), f = document.querySelector("#find-q").getBoundingClientRect(), rows = [...document.querySelectorAll("#find .frow,#find .fbar button:not([hidden])")].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect()); return [r.left, r.top, Math.round(r.width), Math.round(r.height), f.bottom < 80, rows.length > 6 && rows.every(x => x.height >= 44 && x.width >= 44 && x.right <= 360), document.documentElement.scrollWidth <= innerWidth]; });
    check(sheet.join() === "0,0,360,740,true,true,true", "on a phone it's a sheet over the whole screen, with the field at the top and rows easy to touch", sheet);
    check(await g.evaluate(() => TICBack()) && !await opened() && await has("#find-btn"), "the Android app's Back closes it");
    await g.click("#find-btn"); await g.goBack(); await g.waitForTimeout(300); check(!await opened() && await g.evaluate(() => curView) !== "c-dsa.window", "with the browser's Back it doesn't stay in front of the other page");
    check(!await g.isVisible("#sync-btn"), "a small phone's bar leaves the sync button out"); await g.click("#sb-toggle"); await g.waitForTimeout(300); await g.click("#nav-sync"); await g.waitForTimeout(200); check(await g.evaluate(() => document.querySelector("#settings").open && !document.querySelector("#set-sync").closest(".stab").hidden), "the menu has it as a row, and it does the same");
    await cx.close();
  }

  // the interactive part: the guide, the tools by keyboard, no pulse with animations off
  {
    const cx = await browser.newContext({ viewport: { width: 390, height: 800 }, ...noSW }), g = await cx.newPage(); g.on("pageerror", e => errors.push(e.message));
    await g.route(u => /^https?:/.test(u.href) && !u.href.startsWith(URL), r => r.abort());
    const open = async () => { await g.goto(pg.url().split("#")[0] + "#c-dsa.graph"); await g.waitForSelector("[data-p=open]"); await g.waitForTimeout(150); if (!await g.$("dialog.pz-win[open]")) await g.click("[data-p=open]"); if (await g.isVisible("[data-p=start]")) await g.click("[data-p=start]"); await g.waitForSelector(".pz-stage > *"); await g.waitForTimeout(600); };
    await open(); check(!await g.$(".pz-guide") && await g.isVisible("[data-p=next]"), "the first visit begins with the demonstration, and nothing stands in front of it");
    const early = await g.evaluate(() => DOMS.filter(d => domLevel(d) >= 0).map(d => d.id)); check(!early.length, "nobody has reached a level before the first lesson", early);
    await g.click("[data-p=how]"); await g.click("[data-d=tour]"); check(await g.isVisible(".pz-guide"), "How to play opens the guide"); for (let k = 0; k < 4; k++) await g.click(".pz-guide [data-g=next]");
    check(!await g.$(".pz-guide") && !await g.$(".pz-ring"), "the guide ends after four steps and cleans up");
    const sg = await g.evaluate(() => { const v = document.querySelector("#concept"), k = [...document.querySelectorAll("[class*='sh-']")].filter(e => !e.innerHTML.trim()).length; return { bare: [...v.querySelectorAll(".lsec>h2,.pz-h h2")].filter(h => !h.querySelector("svg.sh")).map(h => h.textContent), empty: k, steps: v.querySelectorAll(".lseg .sh").length, toc: document.querySelectorAll("#toc-list .sh").length }; });
    check(!sg.bare.length && !sg.empty && sg.steps >= 3 && sg.toc >= 5, "every part of a lesson has its shape, in the page, the step bar and the contents", sg);
    await g.click("[data-p=how]"); await g.click("[data-d=tour]");
    await g.click(".pz-guide [data-g=end]"); check(!await g.$(".pz-guide"), "the guide can be skipped");
    await g.click('[data-st="3"]'); await g.click("[data-p=more]"); await g.focus("[data-sec=code]"); await g.keyboard.press("Enter"); check(await g.isVisible(".pz-code pre") && await g.getAttribute("[data-sec=code]", "aria-expanded") === "true", "the keyboard opens the code");
    await g.reload(); await open(); check(await g.isVisible(".pz-code pre"), "an open part stays open after a reload");
    await g.focus("[data-sec=code]"); await g.keyboard.press("Space"); check(!await g.isVisible(".pz-code pre"), "and the keyboard closes it");
    await g.evaluate(() => { SET.anim = "off"; saveSettings(); }); await g.click("[data-p=which]");
    check(await g.evaluate(() => { const e = document.querySelector(".pz-stage .pulse"); return !!e && getComputedStyle(e).animationName === "none"; }), "with animations off, nothing pulses");
    await g.evaluate(() => { SET.play = "all"; saveSettings(); PLAYER.refresh(); }); check(await g.isVisible(".pz-in") && await g.isVisible(".pz-foot"), "the setting Everything opens all parts");
    await cx.close();
  }

  // the interactive part with a real mouse, a real keyboard and real waiting: what a script's click doesn't notice
  {
    const cx = await browser.newContext({ viewport: { width: 1366, height: 860 }, ...noSW }), g = await cx.newPage(); g.on("pageerror", e => errors.push(e.message));
    await g.route(u => /^https?:/.test(u.href) && !u.href.startsWith(URL), r => r.abort());
    // what stands in the panel is reached as people reach it: More, and then its tab
    const reach = async s => { const [side, tab] = await q(s).evaluate(e => [!!e.closest(".pz-side"), (e.closest("[data-s]") || { dataset: {} }).dataset.s]); if (side && !await q(".pz-plus").isVisible()) await q("[data-p=more]").click({ timeout: 5000 }); if (tab && !await q(`[data-s=${tab}]`).isVisible()) await q(`[data-sec=${tab}]`).click({ timeout: 5000 }); };
    const z = s => ".view.on .pz[data-play] " + s, q = s => g.locator(z(s)).first(), press = async s => { await reach(s); await q(s).click({ timeout: 5000 }); }, at = async (k = 0) => +(await q(".pz-n0").textContent()).match(/\d+/g)[k], asks = () => q(".pz-ask [data-o]").isVisible(), label = () => q("[data-p=play]").getAttribute("aria-label");
    const to = async id => { await g.evaluate(id => { location.hash = "c-" + id; }, id); await g.waitForSelector(`.view.on .pz[data-play="${id}"] [data-p=open]`); if (!await q("dialog.pz-win").count() || !await q("dialog.pz-win").isVisible()) await q("[data-p=open]").click(); }, focus = s => g.evaluate(s => { const e = document.querySelector(s); return !!e && document.activeElement === e; }, z(s));
    // the last stage at its first step: questions come, and everything can be changed. And: which tools are open
    const own = async () => { if (await q("[data-p=start]").isVisible()) await press("[data-p=start]"); await press('[data-st="3"]'); if (await at() > 1) await press("[data-p=next]"); };
    const open3 = async (...ks) => { await g.evaluate(k => { SET.play = k; saveSettings(); PLAYER.refresh(); }, ks.length > 1 ? "all" : "simple"); if (ks.length === 1) { if (!await q(".pz-plus").isVisible()) await press("[data-p=more]"); if (await q(`[data-sec=${ks[0]}]`).getAttribute("aria-expanded") !== "true") await press(`[data-sec=${ks[0]}]`); } };
    await g.goto(URL + "#c-dsa.arrays"); await g.waitForSelector(z("[data-p=open]")); await to("dsa.arrays");
    // the guide, asked for while the start card is still open. On a small screen it has to scroll
    const around = async () => { await press("[data-p=how]"); await g.click("dialog.pz-dlg [data-d=tour]"); }, inGuide = () => g.evaluate(() => { const e = document.querySelector(".pz-guide"); return !!e && e.offsetHeight > 0 && e.contains(document.activeElement); });
    await g.setViewportSize({ width: 390, height: 660 }); await around();
    check(await g.evaluate(() => { const r = document.querySelector(".pz-ring"); return !!r && r.offsetHeight > 0; }) && !await q("[data-p=start]").isVisible() && await inGuide(), "Show me around opens the part first, so that it has something to point at, and takes the keyboard along");
    const over = s => g.evaluate(s => { const a = document.querySelector(".pz-guide").getBoundingClientRect(), b = document.querySelector(s).getBoundingClientRect(); return b.height > 0 && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1; }, z(s));
    await g.click(".pz-guide [data-g=next]"); await g.waitForTimeout(400); const c1 = await over(".pz-say"); check(!c1 && await inGuide(), "the words about Next don't cover the sentence they speak of");
    { const d = await g.evaluate(() => { const b = document.activeElement, t = document.getElementById(b.getAttribute("aria-describedby") || "-"); return [b.dataset.g, !!t && t === document.querySelector(".pz-guide p") && t.textContent.length > 20]; }); check(d[0] === "next" && d[1], "a screen reader reads the words together with the button that has the focus", d); }
    await g.keyboard.press("Escape"); await own(); await around(); await g.click(".pz-guide [data-g=next]"); for (let k = 0; k < 9 && !await asks(); k++) await press("[data-p=next]"); const c2 = await g.isVisible(".pz-guide"); await press("[data-o]"); check(!c2 && await g.isVisible(".pz-guide"), "while a question is open, the guide waits");
    const seen = () => g.evaluate(() => { const all = s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && document.querySelector(".view.on .pz-box").contains(document.elementFromPoint(r.left + r.width / 2, r.top + 4)); }; return all(".pz-guide") && all(".pz-ring"); });
    await g.click(".pz-guide [data-g=next]"); await g.waitForTimeout(500); const v3 = await seen(), c3 = await g.evaluate(() => { const a = document.querySelector(".pz-guide").getBoundingClientRect(), h = [...document.querySelectorAll(".view.on .pz-stage .pz-can")].map(e => e.getBoundingClientRect()); return h.some(b => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1); });
    await g.click(".pz-guide [data-g=next]"); await g.waitForTimeout(500); check(v3 && !c3 && await seen(), "the guide shows its words together with what they speak of, and never hides the small hand", [v3, c3]);
    await g.focus(".pz-guide [data-g=next]"); await g.keyboard.press("Escape"); check(!await g.$(".pz-guide") && await focus("[data-p=next]"), "Escape ends the guide, and the keyboard goes on at Next");
    await g.setViewportSize({ width: 780, height: 390 }); await to("ml.backprop"); await around(); for (let k = 0; k < 2; k++) { await g.click(".pz-guide [data-g=next]"); await g.waitForTimeout(400); }   // a phone held sideways, and a picture as high as its window
    check(await g.evaluate(() => { const r = document.querySelector(".pz-guide").getBoundingClientRect(), b = document.querySelector(".pz-guide .go"), k = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && b.contains(document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2)); }), "where the picture and the guide don't fit together, the guide's words and its button are in sight");
    await g.keyboard.press("Escape"); await g.setViewportSize({ width: 390, height: 660 }); await to("dsa.arrays"); await own();
    while (!await asks()) await press("[data-p=next]"); await around(); check(await inGuide() && !await asks(), "asked for while a question is open, the guide comes first"); await g.keyboard.press("Escape"); await g.setViewportSize({ width: 1366, height: 860 });
    check(await q(".pz-ask").evaluate(e => !!e.parentNode.closest("[aria-live=polite]")), "a screen reader is told of the question");
    // Back while How to play is open: nothing may stay in front of the next page
    await g.evaluate(() => { location.hash = "course"; }); await g.waitForSelector("#course.on"); await to("dsa.arrays"); await press("[data-p=how]"); await g.goBack(); await g.waitForTimeout(300); check(await g.evaluate(() => !document.querySelector("dialog[open]") && curView === "c-dsa.arrays") && await focus("[data-p=open]"), "Back closes the window with everything in it, and the lesson stays"); await g.goBack(); await g.waitForSelector("#course.on"); await g.waitForTimeout(400);
    check(await g.evaluate(() => !document.querySelector("dialog[open]") && document.querySelector("#course").contains(document.activeElement)) && await g.locator("#course.on a.chcard").first().click({ timeout: 5000 }).then(() => true, () => false), "the next Back leads to the page before, and it can be used");
    await to("dsa.arrays");
    // an action that begins with a question: it waits for the answer, then it plays on
    if (await asks()) await press("[data-o]"); await press('[data-st="2"]'); check(await q(".pz-acts [data-act]").isVisible(), "the stage Change it brings the buttons"); await press('[data-st="3"]');
    await open3("more"); await press("[data-p=speed]"); await press('[data-act="a"]'); const n0 = await at(); await g.waitForTimeout(5400);   // at Fast the next step comes after 5.2 seconds at the latest
    check(await asks() && await at() === n0, "a question right after a press waits for its answer"); await press("[data-o]"); await g.waitForFunction(s => new Set(document.querySelector(s).textContent.match(/\d+/g)).size === 1, z(".pz-n0"), { timeout: 15000 }).catch(() => {}); check(await at() === await at(1), "then it plays on to the end", [await at(), await at(1)]);
    // what was said about an answer, in the words of the other view
    await to("dsa.bsearch"); await own(); await open3("more"); while (!await asks()) await press("[data-p=next]"); await press("[data-o]");
    const words = code => g.evaluate(code => { const P = PLAYS["dsa.bsearch"], k = +document.querySelector(".view.on .pz-n0").textContent.match(/\d+/)[0] - 1, d = document.createElement("div"); d.innerHTML = PLAYER.say(PLAYER.run(P, P.start).steps[k].ask.why, code); return document.querySelector(".view.on .pz-ask").textContent.includes(d.textContent); }, code);
    const w1 = await words(false); await open3("code"); check(w1 && await words(true), "the answer changes its words with the view"); await open3("change");
    // typing: a refused text stays, Enter keeps the place, playing doesn't cut it off, and the first press afterwards counts
    const box = q('[data-in="a"]'), err = () => q(".pz-err").isVisible(), write = async t => { await reach('[data-in="a"]'); await box.click(); await g.keyboard.press("Control+A"); await g.keyboard.type(t); };
    await write("5, 12, 71"); await g.keyboard.press("Enter"); const e1 = await err(), f1 = await focus('[data-in="a"]'); await open3("code", "change"); check(e1 && f1 && await err() && await box.inputValue() === "5, 12, 71", "a text that is refused stays, with the reason, also in the other view"); await open3("change"); await reach('[data-in="a"]');
    await write("5, 12, 51"); await g.keyboard.press("Enter"); check(!await err() && await box.inputValue() === "5, 12, 51" && await focus('[data-in="a"]'), "repaired, it is taken, and the keyboard stays where it was");
    // two questions on, so that the next one comes only a step later
    await press('[data-try="0r"]'); for (let k = 0; k < 2; k++) { await press("[data-p=next]"); await press("[data-o]"); } await reach('[data-in="a"]'); await press("[data-p=play]"); const p1 = await label(); await box.click({ timeout: 5000 }); check(p1 === "Pause" && await label() === "Play", "typing stops the playing, so that no question cuts it off");
    await g.setViewportSize({ width: 390, height: 844 }); await open3("more"); await press("[data-p=quiz]"); for (let k = 0; k < 3; k++) await press("[data-p=next]"); await open3("change"); await write("5"); await q("[data-p=next]").evaluate(e => e.scrollIntoView({ block: "center", behavior: "instant" })); await g.waitForTimeout(300);
    const b = await q("[data-p=next]").boundingBox(); await g.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await g.mouse.down(); await g.waitForTimeout(80); await g.mouse.up(); await g.waitForTimeout(100);
    check(await box.inputValue() === "5" && await at() === 2, "the first press on Next after typing counts, although the picture starts over", await at()); await open3("more"); await press("[data-p=quiz]"); await open3("change");
    // another width: no height is left over from before
    // the room is that of the highest step, so at that one nothing is spare
    const spare = () => g.evaluate(z => { const e = document.querySelector(z + ".pz-stage"), s = document.querySelector(z + ".pz-scrub"), L = []; for (let k = +s.max; k >= 0; k--) { s.value = k; s.dispatchEvent(new Event("input", { bubbles: true })); const h = e.offsetHeight, m = e.style.minHeight; e.style.minHeight = ""; L.push(h - e.offsetHeight); e.style.minHeight = m; } return Math.min(...L); }, z(""));
    await press('[data-try="0r"]'); await g.waitForTimeout(500); const h1 = await spare(); await g.setViewportSize({ width: 1366, height: 860 }); await g.waitForTimeout(500); const h2 = await spare(); check(Math.abs(h1) < 2 && Math.abs(h2) < 2, "in another width the picture gets the height it needs there", [h1, h2]);
    // looking on isn't doing: Show me saves nothing. After Now you do it, it's the learner's own way
    const saved = () => g.evaluate(() => Object.keys(store.get("pzd", {})).filter(k => k.startsWith("dsa.bsearch"))), end = async () => { for (let k = 0; k < 60 && !await q(".pz-end").isVisible(); k++) await press(await asks() ? "[data-o]" : "[data-p=next]"); };
    await g.evaluate(() => { const d = store.get("pzd", {}); Object.keys(d).forEach(k => { if (/^dsa.bsearch/.test(k)) delete d[k]; }); store.set("pzd", d); PLAYER.refresh(); }); await open3("goals"); await press(".pz-goals [data-goal]"); await end(); const s1 = await saved(); await press("[data-p=on]"); if (await at() === await at(1)) await press("[data-p=next]"); await end(); const s2 = await saved(); check(!s1.length && s2.join() === "dsa.bsearch", "Show me saves nothing; what you do yourself after it does", [s1, s2]);
    // a value that is refused only because of a second one: both count as soon as they fit together
    await to("cloud.k8s"); await own(); await open3("change"); await q('[data-in="surge"]').focus(); await g.keyboard.press("ArrowLeft"); const r1 = await err(); await q('[data-in="free"]').focus(); await g.keyboard.press("ArrowRight");
    const r2 = await g.evaluate(z => ["surge", "free"].map(k => document.querySelector(z + `[data-in="${k}"]`).value).join(), z("")); check(r1 && !await err() && r2 === "0,1", "two values that fit only together can be set one after the other", [r1, r2]);
    // a typed text, and then something else at once: the slider moves before the text box is left
    const begin = async id => { await to(id); await own(); }, mid = async s => { await reach(s); await q(s).evaluate(e => e.scrollIntoView({ block: "center", behavior: "instant" })); await g.waitForTimeout(250); return q(s).boundingBox(); }, val = k => q(`[data-in="${k}"]`).inputValue();
    await g.setViewportSize({ width: 1366, height: 860 }); await begin("dsa.bsearch"); await open3("change", "more"); await press('[data-try="0r"]'); const t0 = await val("t"); await write("3, 12, 40"); { const b = await mid('[data-in="t"]'); await g.mouse.click(b.x + b.width * .85, b.y + b.height / 2); await g.waitForTimeout(150); }
    check(await box.inputValue() === "3, 12, 40" && await val("t") !== t0, "a typed text counts when a slider is moved next, and so does the slider", [await box.inputValue(), t0, await val("t")]);
    await write("5, 12, 71"); await g.keyboard.press("Enter"); const t1 = await val("t"); await q('[data-in="t"]').focus(); await g.keyboard.press("ArrowLeft"); check(await err() && await box.inputValue() === "5, 12, 71" && await val("t") !== t1, "a text that was refused stays with its reason while another control is used", [await err(), await box.inputValue()]);
    await press('[data-try="0r"]'); for (let k = 0; k < 4; k++) await press(await asks() ? "[data-o]" : "[data-p=next]"); if (await asks()) await press("[data-o]"); const z0 = await q("[data-p=quiz]").isChecked(); await open3("change", "more"); await write("5"); { const b = await mid("[data-p=quiz]"); await g.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await g.mouse.down(); await g.waitForTimeout(80); await g.mouse.up(); await g.waitForTimeout(100); }
    check(await q("[data-p=quiz]").isChecked() !== z0 && await box.inputValue() === "5", "so does a tick box, with the first press"); if (await q("[data-p=quiz]").isChecked() !== z0) await press("[data-p=quiz]");
    // a slider that was refused shows the same number as the text beside it, in the other view too
    await begin("cloud.k8s"); await press('[data-try="0r"]'); await open3("change"); await q('[data-in="surge"]').focus(); await g.keyboard.press("ArrowLeft"); const same = () => q('[data-in="surge"]').evaluate(e => [e.value, e.nextElementSibling.textContent.trim()]), v1 = await same(); await open3("code", "change"); const v2 = await same(); await open3("change"); check(v1[0] === "0" && v1.join() === v2.join() && parseFloat(v2[1]) === 0, "a refused slider and its number say the same after a change of the view", [v1, v2]);
    // an action that begins with a question, and before the answer a press in the picture: both count
    await begin("hld.url"); await press('[data-st="3"]'); await press('.pz-acts [data-act="new"]'); const a1 = await asks(), n1 = await at(1); await g.locator(z(".pz-stage [data-tap]")).nth(1).click(); await g.waitForTimeout(300);
    check(a1 && await at(1) > n1, "a press in the picture doesn't throw away the action whose question is still open", [a1, n1, await at(1)]);
    // Show me did the challenge: the next press on something else isn't the learner's own way to it
    await begin("db.intro"); await open3("goals"); await press('.pz-goals [data-goal="0"]'); for (let k = 0; k < 40 && !await q("[data-p=on]").isVisible(); k++) await press("[data-p=next]"); await press("[data-p=on]"); if (await q("[data-p=moreacts]").isVisible()) await press("[data-p=moreacts]"); await g.locator(z(".pz-acts [data-act]:not(:disabled)")).last().click(); for (let k = 0; k < 30 && (await asks() || await at() !== await at(1)); k++) await press(await asks() ? "[data-o]" : "[data-p=next]");
    check(!await g.evaluate(() => store.get("pzd", {})["db.intro#g0"]), "a press on another action after Show me doesn't tick the challenge");
    // with the keyboard only: what has the focus stays in the window, below the bars, also when the picture grows. After Start the part first rises to its place
    const inWin = () => g.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(); return document.querySelector(".view.on .pz-box").contains(e) && r.top >= -3 && r.bottom <= innerHeight + 3 && r.height > 0; }), out = [];
    await g.setViewportSize({ width: 1366, height: 768 }); await to("data.spark"); await q("[data-p=start]").focus(); await g.keyboard.press("Enter"); await g.waitForTimeout(600); if (!await inWin()) out.push("start"); for (let k = 0; k < 8; k++) { await g.keyboard.press("Enter"); await g.waitForTimeout(60); if (!await inWin()) out.push(k + 1); }
    check(!out.length, "with the keyboard, the control that has the focus stays in sight from step to step", out);
    await begin("data.metrics"); await open3("change", "goals"); await g.evaluate(s => { [...document.querySelectorAll(s + " button")].pop().focus(); }, z(".pz-goals")); const under = []; for (let k = 0; k < 20; k++) { await g.keyboard.press("Shift+Tab"); await g.waitForTimeout(40); if (!await g.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); const p = document.activeElement.closest(".pz-secs,.pz-scr,.pz-words"), b = p ? p.getBoundingClientRect() : { top: 0, bottom: innerHeight }; return !r.height || r.top + r.height / 3 >= b.top - 1 && r.bottom - r.height / 3 <= b.bottom + 1; })) under.push(k + 1); } check(!under.length, "Shift+Tab never ends outside what its place shows", under);
    await begin("llm.intro"); while (await at() < 7) await press(await asks() ? "[data-o]" : "[data-p=next]"); if (await asks()) await press("[data-o]"); await q("[data-p=which]").focus(); await g.keyboard.press("ArrowRight"); const f3 = await focus("[data-p=next]"); await g.keyboard.press("ArrowRight"); check(f3 && await at() >= 9, "when What can I press goes away, the keyboard goes on at Next", [f3, await at()]);
    // a highlighted thing in a drawing: its frame has another colour than its filling
    await begin("db.normalization"); await open3("more"); for (let k = 0; k < 12 && !await q(".pz-svg .on[data-tap]").isVisible(); k++) await press(await asks() ? "[data-o]" : "[data-p=next]"); await q("[data-p=next]").focus(); await g.keyboard.press("Shift+Tab"); await q(".pz-svg .on[data-tap]").evaluate(e => e.focus());
    await g.waitForTimeout(400);   // it fades in
    { const c = await q(".pz-svg .on[data-tap]").evaluate(e => { const s = e.querySelector(":scope>circle,:scope>rect:not(.lh)"), c = getComputedStyle(s); return [c.fill, c.stroke, e.matches(":focus-visible")]; }); check(c[2] && c[0] !== c[1], "the keyboard's frame can be seen on a highlighted thing", c); }
    // for a screen reader: the last sentence of a run that plays, and the reason for an answer once, not with every press
    await begin("lld.atm"); await press('[data-st="3"]'); await open3("more"); for (let k = 0; k < 3 && !/Fast/.test(await q("[data-p=speed]").textContent()); k++) await press("[data-p=speed]"); await q(".pz-say").evaluate(e => { window.said = []; new MutationObserver(() => { window.said.push(e.getAttribute("aria-live")); }).observe(e, { childList: true }); }); await press('.pz-acts [data-act="w100"]'); await g.waitForFunction(s => { const e = document.querySelector(s); return window.said.length > 1 && new Set(e.textContent.match(/\d+/g)).size === 1; }, z(".pz-n0"), { timeout: 60000 }).catch(() => {});
    const told = await g.evaluate(() => window.said); check(told.length > 1 && told.pop() === "polite", "the sentence on which a run comes to rest is read out", told);
    await begin("dsa.bsearch"); while (!await asks()) await press("[data-p=next]"); await press("[data-o]"); await q(".pz-ask").evaluate(e => { window.told = 0; new MutationObserver(m => { window.told += m.length; }).observe(e, { childList: true, subtree: true, characterData: true }); }); for (const k of ["goals", "change", "more"]) await open3(k);
    check(await g.evaluate(() => window.told) === 0, "the reason for an answer isn't read out again with every press", await g.evaluate(() => window.told));
    // Play: an open question waits for its answer, and after the end it begins with step 1
    await open3("change", "more"); await press('[data-try="0r"]'); while (!await asks()) await press("[data-p=next]"); const y0 = await at(); await press("[data-p=play]"); await g.waitForTimeout(150); const y1 = [await asks(), await at(), await label()]; await press("[data-o]");
    const on = await g.waitForFunction(([a, b, n]) => +document.querySelector(a).textContent.match(/\d+/)[0] > n + 1 || !!document.querySelector(b), [z(".pz-n0"), z(".pz-ask [data-o]"), y0], { timeout: 15000 }).then(() => true, () => false); check(y1.join() === `true,${y0},Pause` && on, "Play while a question is open: it waits for the answer, then it plays on", [y1, y0, on]);
    if (await label() === "Pause") await press("[data-p=play]"); await press("[data-p=quiz]"); for (let k = 0; k < 40 && await at() !== await at(1); k++) await press("[data-p=next]"); await press("[data-p=play]"); const y2 = await at(); check(y2 === 1, "Play at the end begins with the first step", y2); await press("[data-p=play]"); await press("[data-p=quiz]");
    // a challenge done in another tab
    { const k = await g.evaluate(() => [0, 1, 2].find(k => !store.get("pzd", {})["dsa.bsearch#g" + k])), n = parseInt(await q(".pz-gn").textContent()), t2 = await cx.newPage(); await t2.goto(URL); await t2.evaluate(k => { const d = store.get("pzd", {}); d["dsa.bsearch#g" + k] = 1; store.set("pzd", d); }, k);
      await g.waitForFunction(([s, n]) => parseInt(document.querySelector(s).textContent) === n, [z(".pz-gn"), n + 1], { timeout: 5000 }).catch(() => {}); check(parseInt(await q(".pz-gn").textContent()) === n + 1, "a challenge done in another tab is ticked here too", [n, await q(".pz-gn").textContent()]); await t2.close(); }
    // two boxes that are both refused, and then one is repaired: the reason is the other one's
    await begin("dsa.trie"); await open3("change"); const put = async (k, t) => { await q(`[data-in="${k}"]`).click(); await g.keyboard.press("Control+A"); await g.keyboard.type(t); await g.keyboard.press("Enter"); return q(".pz-err").textContent(); }, why = [await put("words", "alexander"), await put("prefix", "7"), await put("prefix", "al")];
    check(why[0] && why[1] !== why[0] && why[2] === why[0], "when one of two refused boxes is repaired, the reason that stays is the other one's", why);
    // only what runs, at a step that runs no line
    await begin("ml.knn"); await open3("code"); const off = () => q(".pz-code").evaluate(e => e.querySelectorAll(".pz-l.off").length), k0 = await off(); await press("[data-p=full]"); const k1 = await off(); await press("[data-p=full]"); check(k0 > 0 && !k1 && await off() === k0, "All functions and back to only what runs, also at a step that runs no line", [k0, k1, await off()]);
    // the same thing happens again: the sentence says so
    await begin("os.concurrency"); await open3("change", "code"); await press('[data-try="1"]'); const said = async n => { await q(".pz-scrub").evaluate((e, n) => { e.value = n - 1; e.dispatchEvent(new Event("input", { bubbles: true })); }, n); return q(".pz-say").evaluate(e => (e.querySelector(".pz-re") || { innerText: "" }).innerText.replace(/\W+$/, "")); }, re = [await said(2), await said(3), await said(4), await said(2)];
    check(re.join("|") === "|Again|3rd time|", "a step that says the same as the one before begins with Again, and then with 3rd time", re);
    await cx.close();
  }

  // the page loads the text of every lesson at the start: that must stay quick on a slow phone
  if (site && BROWSER === "chromium") {
    const cx = await browser.newContext({ viewport: { width: 390, height: 800 }, ...noSW }), g = await cx.newPage(), slow = await cx.newCDPSession(g); await slow.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    let t = Infinity;   // the best of up to three tries: other programs on this computer slow the page down too
    for (let k = 0; k < 3 && t >= 5000; k++) { await g.goto(URL); t = Math.min(t, await g.evaluate(() => Math.round(performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd))); await g.goto("about:blank"); }
    check(t < 5000, `with a processor four times slower the page is ready in ${t} ms (limit 5000, without the download)`); await cx.close();
  }

  check(errors.length === 0, "No page errors" + (errors.length ? ": " + errors.slice(0, 5).join(" | ") : ""));
  await browser.close(); if (site) site.close();
  console.log(failures ? `\n${failures} check(s) FAILED` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
