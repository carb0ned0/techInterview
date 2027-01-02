// Smoothness and "nothing jumps" checks on a phone-size page, with real touch input.
// Usage: node tests/smooth.js [path-to-html] [--seeds=1,2,3] [--part=1/3]   (parts can run side by side)
const path = require("path"), { chromium } = require("playwright"), { serve } = require("./serve");
const file = process.argv.find(a => a.endsWith(".html"));
const OTHERS = /^https?:\/\/(?!127\.0\.0\.1[:/])/;   // everything that isn't the site itself
const SEEDS = ((process.argv.find(a => a.startsWith("--seeds=")) || "").slice(8) || "1,2").split(",").map(Number);
const [PART, PARTS] = ((process.argv.find(a => a.startsWith("--part=")) || "").slice(7) || "1/1").split("/").map(Number);
let failures = 0, section = 0;
const mine = name => { const y = section++ % PARTS === PART - 1; if (y) console.log(name); return y; };   // is this section in our part?
const check = (ok, name, info) => { console.log((ok ? "  ✓ " : "  ✗ ") + name + (ok || info === undefined ? "" : " " + JSON.stringify(info))); if (!ok) failures++; };

(async () => {
  // One check reloads the page. Under load Chromium sometimes gives a reloaded file:// page empty storage, so the site gets a real address on this computer.
  const site = file ? null : await serve(path.join(__dirname, "..")), URL = site ? site.url : "file://" + path.resolve(file), noSW = { serviceWorkers: "block" };
  const browser = await chromium.launch(), errors = [];
  const phone = async hash => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, ...noSW });
    await ctx.route(OTHERS, r => r.abort());
    const pg = await ctx.newPage(), cdp = await ctx.newCDPSession(pg);
    pg.on("pageerror", e => errors.push(hash + ": " + e.message));
    await pg.goto(URL + hash); await pg.waitForTimeout(900);
    const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
    // slope: how far the finger drifts up or down for each pixel sideways, once the swipe is under way
    const drag = async (x0, y0, x1, slope, hold) => {
      const n = 20; await touch("touchStart", x0, y0);
      for (let i = 1; i <= n; i++) { await touch("touchMove", x0 + (x1 - x0) * i / n, y0 - Math.abs(x1 - x0) * i / n * (i > 3 ? slope : .15)); await pg.waitForTimeout(16); }
      if (hold) await hold(); await touch("touchEnd");
    };
    return { ctx, pg, drag };
  };

  if (mine("Swipes"))
  {
    const { ctx, pg, drag } = await phone("#c-py.vars");
    await pg.evaluate(() => window.scrollTo(0, 600)); await pg.waitForTimeout(200);
    await drag(350, 600, 120, .8, () => pg.evaluate(() => {
      window._op = []; addEventListener("touchend", () => { const f = () => { _op.push(+getComputedStyle(document.querySelector("#toc .tocgrp")).opacity); if (_op.length < 15) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { once: true, capture: true });
    }));
    await pg.waitForTimeout(600);
    const r = await pg.evaluate(() => ({ y: scrollY, d: DRAWER.which(), op: Math.min(..._op), n: _op.length }));
    check(r.d === "toc", "a slanted swipe opens the contents", r);
    check(Math.abs(r.y - 600) < 3, "the page doesn't scroll during the swipe", r.y);
    check(r.n > 2 && r.op > .95, "the entries don't fade out and in again on release", [r.n, r.op]);
    await pg.evaluate(() => DRAWER.close()); await pg.waitForTimeout(400);

    // a swipe may start on a code word inside a sentence (a code block is different: it scrolls sideways)
    const at = await pg.evaluate(() => { const c = [...document.querySelectorAll(".view.on p code, .view.on li code")].find(e => !e.closest("pre") && e.getBoundingClientRect().width > 20 && e.getBoundingClientRect().left > 160); c.scrollIntoView({ block: "center" }); const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, on: document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === c }; });
    await pg.waitForTimeout(200); await drag(at.x, at.y, Math.max(10, at.x - 200), .1); await pg.waitForTimeout(600);
    check(at.on && await pg.evaluate(() => DRAWER.which()) === "toc", "a swipe that starts on a code word opens the contents", at);
    await pg.evaluate(() => DRAWER.close()); await pg.waitForTimeout(400);

    // a busy phone passes on only a few finger moves: the panel must still open, and a held finger isn't a fling
    const few = async (xs, wait) => {
      const c = await ctx.newCDPSession(pg), send = (type, x) => c.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: 500 }] });
      await send("touchStart", 350); for (const x of xs) { await send("touchMove", x); await pg.waitForTimeout(wait); } await send("touchEnd"); await pg.waitForTimeout(500);
      const w = await pg.evaluate(() => DRAWER.which()); await pg.evaluate(() => DRAWER.close()); await pg.waitForTimeout(400); return w;
    };
    // three tries, as a stalled test machine can lose a whole gesture: opening must work at least twice, springing back every time
    const f1 = [], f2 = []; for (let k = 0; k < 3; k++) { f1.push(await few([160, 130], 200)); f2.push(await few([330, 290, 270], 200)); }
    check(f1.filter(x => x === "toc").length >= 2 && f2.every(x => x === null), "two finger moves are enough to open; a short drag that stops springs back", [f1, f2]);

    const code = await pg.evaluate(async () => {
      const p = [...document.querySelectorAll("#concept pre")].find(p => !p.closest("details:not([open])") && p.scrollWidth <= p.clientWidth + 40 && p.offsetHeight > 50) || document.querySelector("#concept pre");
      p.querySelector("code").style.cssText = "display:block;min-width:1200px"; p.scrollIntoView({ block: "center" }); await new Promise(r => setTimeout(r, 300));
      window._pre = p; const b = p.getBoundingClientRect(); return { y: b.top + b.height / 2 };
    });
    await drag(330, code.y, 90, .1); await pg.waitForTimeout(400);
    const cs = await pg.evaluate(() => ({ x: _pre.scrollLeft, d: DRAWER.which() }));
    check(cs.x > 80 && cs.d === null, "wide code still scrolls sideways", cs);

    // a link tapped inside the open menu: the panel closes first, then the page changes
    await pg.evaluate(() => DRAWER.open("side")); await pg.waitForTimeout(500);
    const nav = await pg.evaluate(async () => {
      const a = [...document.querySelectorAll('#nav a[href^="#c-"]')].find(a => a.offsetHeight && !a.classList.contains("on")), h = a.getAttribute("href").slice(1); a.click();
      await new Promise(r => setTimeout(r, 90)); const during = [DRAWER.which(), curView]; await new Promise(r => setTimeout(r, 700)); return { h, during, after: curView, y: scrollY };
    });
    check(nav.during[0] === null && nav.during[1] !== nav.h && nav.after === nav.h && nav.y === 0, "from the menu: it closes, then the lesson opens at the top", nav);
    await ctx.close();
  }

  if (mine("Long lists"))
  {
    const { ctx, pg } = await phone("#arena");
    const a = await pg.evaluate(async () => {
      const rows = () => document.querySelectorAll("#af-table tr.pr").length, n0 = rows(), total = PB.length, count = parseInt(document.querySelector("#af-count").textContent.replace(/,/g, ""));
      for (let i = 0; i < 4; i++) { window.scrollTo(0, 1e7); await new Promise(r => setTimeout(r, 200)); }
      const n1 = rows(), y = scrollY, q = document.querySelector("#af-q"), last = sortedPB[sortedPB.length - 1];
      return { n0, n1, total, count, y, last: last.id, t: last.t };
    });
    check(a.n0 < 200 && a.n1 > a.n0 && a.count === a.total, "the arena starts short, adds rows on scroll, and counts every problem", a);
    const y0 = await pg.evaluate(async () => { window.scrollBy(0, -900); await new Promise(r => setTimeout(r, 150)); return scrollY; });
    await pg.evaluate(() => { [...document.querySelectorAll("#af-table tr.pr .pt")].find(x => x.getBoundingClientRect().top > 200).click(); }); await pg.waitForTimeout(500);
    await pg.evaluate(() => histGo(-1)); await pg.waitForTimeout(600);
    const y1 = await pg.evaluate(() => scrollY); check(Math.abs(y1 - y0) < 5, "Back returns to the same row", [y0, y1]);
    await pg.fill("#af-q", a.t); await pg.waitForTimeout(150);
    check(await pg.locator(`#af-table [data-open="${a.last}"]`).count() === 1, "search finds a problem from the end of the list");
    await pg.waitForTimeout(400); const only = await pg.evaluate(() => [document.querySelectorAll("#af-table tr.pr").length, parseInt(document.querySelector("#af-count").textContent.replace(/,/g, ""))]);
    check(only[0] === only[1], "and the list before it adds no more rows of its own", only);
    await pg.fill("#af-q", ""); await pg.evaluate(() => { location.hash = "tracker"; }); await pg.waitForTimeout(400);
    const t = await pg.evaluate(async () => { const n = () => document.querySelectorAll("#tr-list .crow").length, a = n(); for (let i = 0; i < 30 && n() < CONS.length; i++) { window.scrollTo(0, 1e7); await new Promise(r => setTimeout(r, 80)); } return [a, n(), CONS.length]; });
    check(t[0] < t[2] && t[1] === t[2], "the tracker's list reaches every lesson", t);
    await ctx.close();
  }

  if (mine("Lesson editors, Back and section links"))
  {
    // the editor's file waits until the place on the page has been noted: before that, plain fields stand in for the editors
    const { ctx, pg } = await phone("#course"); let go; const gate = new Promise(r => { go = r; }); await pg.route(/vendor\/codemirror\.js/, async r => { await gate; await r.continue(); });
    await pg.evaluate(() => { location.hash = "c-py.vars"; }); await pg.waitForSelector("#concept .cmta", { state: "attached" }); await pg.waitForTimeout(600);
    await pg.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight - 1600)); await pg.waitForTimeout(300);
    const y0 = await pg.evaluate(() => scrollY); check(await pg.evaluate(() => !!document.querySelector("#concept .cmta") && !document.querySelector("#concept .cm-editor")), "plain fields stand in until the editor's file is there"); go(); await pg.waitForSelector("#concept .lexr .cm-editor, #concept .scratch .cm-editor", { state: "attached", timeout: 5000 }).catch(() => {});
    check(await pg.evaluate(() => !!document.querySelector("#concept .lexr .cm-editor, #concept .scratch .cm-editor")), "the lesson's code editors are built"); check(await pg.evaluate(() => scrollY) === y0, "they take the place of the plain fields without moving the page");
    await pg.evaluate(() => { location.hash = "arena"; }); await pg.waitForTimeout(500); await pg.evaluate(() => histGo(-1)); await pg.waitForTimeout(900);
    const y1 = await pg.evaluate(() => scrollY); check(Math.abs(y1 - y0) < 5, "Back returns to the same place in a lesson", [y0, y1]);
    // the page in between goes to its own place a little later once more: by then it's gone, and the last page mustn't be moved there
    for (const [h, y] of [["python", 800], ["roadmap", 1500], ["res", 0]]) { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(500); await pg.evaluate(y => window.scrollTo(0, y), y); await pg.waitForTimeout(300); }
    const to = await pg.evaluate(() => new Promise(r => { const Y = [], go = window.scrollTo; window.scrollTo = (x, y) => { if (curView === "python" && y) Y.push(Math.round(y)); go(x, y); }; histGo(-1); setTimeout(() => histGo(-1), 120); setTimeout(() => { window.scrollTo = go; r([Math.round(scrollY), ...new Set(Y)]); }, 1500); }));
    check(to.join() === "800,800", "twice Back, quickly: the page goes to its own place only", to);
    await ctx.close();
    // on a computer, a page that was loaded again still knows the way back and the places on it
    const c = await browser.newContext({ viewport: { width: 1280, height: 860 }, ...noSW }), p = await c.newPage(), visit = async (h, y) => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(900); if (y) await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(300); }, now = () => p.evaluate(() => [location.hash, Math.round(scrollY), history.scrollRestoration].join());
    await c.route(OTHERS, r => r.abort()); p.on("pageerror", e => errors.push("reload: " + e.message)); await p.goto(URL + "#course"); await p.waitForTimeout(900); await visit("method", 900); await visit("cheat");
    await p.reload(); await p.waitForTimeout(900); await p.goBack(); await p.waitForTimeout(700); const y2 = await now(); check(y2 === "#method,900,auto", "also after the page was loaded again in between", y2);
    // on a slow connection the browser scrolls to where you were once everything is there, even if you have gone on to another page by then
    let send; const slow = new Promise(r => { send = r; }); await visit("c-dsa.two", 2000); await c.route(/\/content\/play\/dsa/, async r => { await slow; await r.continue().catch(() => {}); });
    await p.reload({ waitUntil: "commit" }); await p.waitForFunction(() => document.querySelector(".view.on h1") && !document.querySelector("#boot"), null, { timeout: 20000 }); await visit("arena"); const early = await p.evaluate(() => document.readyState !== "complete");
    send(); await p.waitForLoadState("load"); await p.waitForTimeout(400); const y3 = await now(); check(early && y3 === "#arena,0,auto", "gone on to another page before the reloaded one was complete: the new page stays where it is", [early, y3]);
    // an editor that nobody ends goes on listening to the window, and keeps its whole page in memory
    const cdp = await c.newCDPSession(p), held = async () => { for (const h of ["c-py.vars", "solve-h1", "c-dsa.bsearch", "solve-sq1", "course"]) await visit(h); for (let i = 0; i < 3; i++) await cdp.send("HeapProfiler.collectGarbage"); const d = await cdp.send("Memory.getDOMCounters"); return [d.nodes, d.jsEventListeners]; };
    const m1 = await held(), m2 = await held(); check(m2[0] - m1[0] < 400 && m2[1] - m1[1] < 40, "lessons and problems you have left are let go: opening them again and again doesn't fill the memory", [m1, m2]);
    await c.close();
  }

  if (mine("The chapter's problems on a phone"))
  {
    const { ctx, pg, drag } = await phone("#c-dsa.hashing"); await pg.evaluate(() => { location.hash = "solve-h1"; }); await pg.waitForSelector("#ws-sidebtn"); await pg.waitForTimeout(500);
    const left = () => pg.evaluate(() => Math.round($("#ws-side").getBoundingClientRect().left)), isOpen = () => pg.evaluate(() => $("#ws-side").classList.contains("open")), pull = async () => { await pg.tap("#ws-sidebtn"); await pg.waitForTimeout(600); };
    await pull(); const r = await pg.evaluate(() => ({ free: innerWidth - $("#ws-side").getBoundingClientRect().right, row: $("#ws-list .prow2.cur").getBoundingClientRect().height, wide: document.documentElement.scrollWidth - innerWidth }));
    check(await isOpen() && await left() === 0 && r.free >= 44 && r.free <= 64 && r.row >= 44 && r.wide <= 0, "the list leaves a finger's breadth of the page, and its rows are easy targets", r);
    let held; await drag(280, 500, 200, .1, async () => { held = await left(); }); await pg.waitForTimeout(600);
    check(Math.abs(held + 80) < 4 && await isOpen() && await left() === 0, "it goes with the finger, and a short push springs back", [held, await left()]);
    await drag(280, 500, 60, .1); await pg.waitForTimeout(600);
    check(!await isOpen() && await left() < -300 && await pg.evaluate(() => !$("#solve .wmain").inert && document.activeElement.id === "ws-sidebtn"), "pushed further it goes away, and the page works again", await left());
    await pull(); await pg.touchscreen.tap(375, 500); await pg.waitForTimeout(600); check(!await isOpen(), "a tap beside it closes it");
    await pull(); const y0 = await pg.evaluate(() => $("#ws-list").scrollTop); await drag(200, 700, 190, 40); await pg.waitForTimeout(500);
    check(await isOpen() && await pg.evaluate(y => $("#ws-list").scrollTop > y + 100, y0), "a swipe up scrolls it and leaves it open", [y0, await pg.evaluate(() => $("#ws-list").scrollTop)]);
    await pg.evaluate(() => LIST.shut()); await pg.waitForTimeout(600);
    // held sideways, or upright with the keyboard open, the bars share a line
    const low = []; for (const [w, h, min] of [[780, 390, 200], [640, 360, 180], [390, 420, 190], [360, 340, 120]]) { await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(250);
      for (const [v, q] of [["desc", "#ws-left"], ["code", ".wed .cmw"], ["res", "#ws-con"]]) { await pg.tap(`#ws-mob [data-v="${v}"]`); await pg.waitForTimeout(120);
        const x = await pg.evaluate(q => { const R = q => $(q).getBoundingClientRect(), row = ["#ws-sidebtn", "#ws-mob", "#ws-run", "#ws-sub"].map(R); return [Math.round(R(q).height), row.every(r => r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.height >= 43.5), row.some((a, i) => row.some((b, k) => k > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1))]; }, q);
        if (x[0] < min || !x[1] || x[2]) low.push([w, h, v, ...x]); } }
    check(!low.length, "on a low screen some lines of the text and the code stay in sight, with Run beside them", low);
    await pg.setViewportSize({ width: 780, height: 390 }); await pg.evaluate(() => { location.hash = "c-dsa.hashing"; }); await pg.waitForTimeout(900); await pg.evaluate(() => scrollTo(0, 2400)); await pg.waitForTimeout(400);
    const bars = await pg.evaluate(() => { let y = 0; while (y < innerHeight && document.elementFromPoint(innerWidth / 2, y + 1).closest("header, .lbar")) y += 4; return [y, stickyOffset() - 12]; });
    check(bars[0] > 0 && bars[0] <= 52 && Math.abs(bars[0] - bars[1]) <= 4, "and in a lesson only the top bar covers the text there", bars);
    await ctx.close();
  }

  if (mine("Progress arriving from another device"))
  {
    const { ctx, pg } = await phone("#c-py.vars");
    const far = d => pg.evaluate(d => { const t = Date.now() + 5000, ts = {}, o = {}; for (const k in d) { o[k] = JSON.stringify(d[k]); ts[k] = t; } store.mergeRemote(o, ts); }, d);
    await pg.waitForTimeout(500); await pg.evaluate(() => { window.scrollTo(0, 3000); window._el = document.querySelector("#concept").firstElementChild; }); await pg.waitForTimeout(200);
    await far({ solved: { h1: 1 } }); await pg.waitForTimeout(500);
    const r = await pg.evaluate(() => ({ y: scrollY, same: document.querySelector("#concept").firstElementChild === _el, s: !!solved.h1 }));
    check(r.y === 3000 && r.same && r.s, "a lesson stays exactly where it was, and has the new progress", r);
    await pg.evaluate(() => { location.hash = "course"; }); await pg.waitForTimeout(400);
    const pct0 = await pg.evaluate(() => { window.scrollTo(0, 900); return document.querySelector(".cphero .ring").dataset.f; });
    const rows = () => pg.evaluate(() => [...document.querySelectorAll("#course .chmeta")].filter(x => /%/.test(x.textContent)).length), rows0 = await rows();   // chapters that show how far they are
    await pg.evaluate(() => document.querySelector('#course a[href="#ch-tools"]').focus({ preventScroll: true }));
    await far({ solved: await pg.evaluate(() => Object.fromEntries(PB.map(p => [p.id, 1]))) }); await pg.waitForTimeout(300);
    const cr = await pg.evaluate(() => [document.querySelector(".cphero .ring").dataset.f, scrollY]);
    check(+cr[0] > +pct0 && cr[1] === 900, "the course page shows the new percentage without moving", [pct0, cr]);
    const rows1 = await rows(); check(rows1 > rows0 + 5, "and so does each chapter's row", [rows0, rows1]);
    const kb = await pg.evaluate(() => document.activeElement.getAttribute("href")); check(kb === "#ch-tools", "the keyboard stays on the chapter it was on", kb);
    await pg.evaluate(() => { location.hash = "solve-w1"; }); await pg.waitForTimeout(700); await pg.waitForSelector("#solve .cm-editor", { state: "attached" });
    await pg.evaluate(() => { window._ed = WS.ed; WS.ed.set("mine = 1\n"); WS.ed.view.dispatch({ selection: { anchor: 4 } }); });
    await far({ solved: { h2: 1 }, "code:w1": "theirs = 2\n" }); await pg.waitForTimeout(1300);
    const w = await pg.evaluate(() => ({ same: WS && WS.ed === _ed && _ed.view.dom.isConnected, code: WS.ed.get(), pos: WS.ed.view.state.selection.main.head, ask: document.querySelector("#toast").hidden ? "" : document.querySelector("#toast-a").textContent }));
    check(w.same && w.code === "mine = 1\n" && w.pos === 4, "the editor, your code and the cursor stay", w);
    check(w.ask === "Load it", "different code from the other device is offered, not forced", w.ask);
    await pg.click("#toast-a"); check(await pg.evaluate(() => WS.ed.get()) === "theirs = 2\n", "Load it brings it in");
    await pg.evaluate(() => { location.hash = "solve-w2"; }); await pg.waitForTimeout(600);
    await far({ "code:w2": "theirs = 3\n" }); check(await pg.evaluate(() => WS.ed.get()) === "theirs = 3\n", "with nothing typed here, it's simply shown");
    const tm = await pg.evaluate(async () => { OPEN_SETTINGS("practice"); const b = document.querySelector('[data-set="tmode"] button[data-v="30"]') || [...document.querySelectorAll('[data-set="tmode"] button')].pop(); b.click(); await new Promise(r => setTimeout(r, 700)); return [+b.dataset.v * 60, WS && WS.limit]; });
    check(tm[0] > 0 && tm[0] === tm[1], "changing the default timer in Settings applies to the open problem", tm);
    // Two tabs of one browser. Each has the progress in its memory: a tick in one must not write an older copy over what the other saved
    const tabs = []; for (const h of ["#c-py.vars", "#c-dsa.two"]) { const t = await ctx.newPage(); t.on("pageerror", e => errors.push("two tabs: " + e.message)); await t.goto(URL + h); await t.waitForTimeout(900); tabs.push(t); }
    const [one, two] = tabs, tick = t => t.evaluate(() => { const x = document.querySelector("#concept input[data-mark]"); if (!x.checked) x.click(); });
    const size = v => two.evaluate(v => { SET.fs = v; saveSettings(); }, v), look = v => one.evaluate(v => { Object.defineProperty(document, "hidden", { value: !v, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }, v);
    await one.evaluate(() => window.scrollTo(0, 1500)); await tick(two); await size("l"); await one.waitForTimeout(500); await tick(one); await one.waitForTimeout(500);
    const kept = await two.evaluate(() => { const g = k => JSON.parse(localStorage.getItem("tic:" + k)), has = c => Object.keys(c).filter(k => Object.keys(c[k]).some(x => x !== "o")).sort().join(); return [has(g("cst")), g("settings").fs, has(cst)]; });
    check(kept.join(" ") === "dsa.two,py.vars l dsa.two,py.vars", "two tabs: what one saves isn't lost when the other saves", kept);
    const y0 = await one.evaluate(() => scrollY); await look(false); await size("s"); await one.waitForTimeout(500); const bg = await one.evaluate(() => SET.fs); await look(true); const fg = await one.evaluate(() => [SET.fs, document.documentElement.dataset.fs || "", scrollY]);
    check(bg === "l" && fg[0] === "s", "a tab in the background takes it in when somebody looks at it", [bg, fg, y0]);
    // a run that ends in a tab nobody looks at must not save over what was solved in the other one meanwhile
    { const ac = (t, id) => t.evaluate(id => { solved[id] = true; store.set("solved", solved); logActivity("s"); resolveAfterAC(PBI[id]); }, id); await look(false); await ac(two, "w5"); await one.waitForTimeout(300); await ac(one, "w6"); await one.waitForTimeout(200);
      const both = await two.evaluate(() => ["solved", "solvedAt", "resolve"].map(k => { const o = JSON.parse(localStorage.getItem("tic:" + k)); return ["w5", "w6"].filter(i => o[i]).join(); }).join(" ")); check(both === "w5,w6 w5,w6 w5,w6", "a run that ends in a background tab keeps what the other tab solved", both); await look(true); }
    // What stood on a page before the other tab saved something: no buttons that do nothing, and nothing older written back
    const until = (t, f, a) => t.waitForFunction(f, a, { timeout: 9000, polling: 100 }).then(() => true, () => false), both = async h => { for (const t of tabs) { await t.evaluate(h => { location.hash = h; }, h); await until(t, h => curView === h, h); } };
    await one.evaluate(() => { solved = {}; store.set("solved", solved); }); await both("c-dsa.two");
    await one.evaluate(() => { document.querySelector("#test .mopt").click(); solved[lessonList(CI["dsa.two"]).find(x => x.p).p.id] = true; store.set("solved", solved); });
    check(await until(two, () => document.querySelector("#test .mcq").matches(".ok, .bad") && document.querySelectorAll("#practice .pi.ok").length === 1), "an open lesson shows the question answered and the problem solved in the other tab");
    await both("method"); await one.click("#method [data-quiz] [data-opt]"); check(await until(two, () => document.querySelector("#method [data-quiz] .right")), "so does a quiz");
    await two.evaluate(() => document.querySelectorAll("#method [data-quiz] .q")[1].querySelector("[data-opt]").click());
    check(await until(one, () => document.querySelectorAll("#method [data-quiz] .q")[1].querySelector(".right") && document.activeElement.closest("[data-q]")), "also the quiz that is being answered here, and the keyboard stays at its question", await one.evaluate(() => document.activeElement.outerHTML.slice(0, 80)));
    await one.evaluate(() => OPEN_SETTINGS("look")); await size("l"); const big = await until(one, () => document.querySelector('#settings [data-set="fs"] .on').dataset.v === '"l"'); await size("s"); check(big && await until(one, () => document.querySelector('#settings [data-set="fs"] .on').dataset.v === '"s"'), "Settings that stand open show what was chosen in the other tab"); await one.evaluate(() => document.querySelector("#settings").close());
    const menu = (t, on) => until(t, on => !!document.querySelector('#nav a[href="#python"]') === on, on); await two.evaluate(() => { SET.nav_python = false; saveSettings(); }); const gone = await menu(one, false); await two.evaluate(() => { delete SET.nav_python; saveSettings(); }); const again = await menu(one, true);
    const left = await one.evaluate(() => { saveSettings(); return "nav_python" in JSON.parse(localStorage.getItem("tic:settings")); }); check(gone && again && !left, "a page taken out of the menu and put back in one tab: the other one doesn't take it out again", [gone, again, left]);
    await both("oop"); await one.evaluate(() => { solved[document.querySelector("#oop [data-plist] [data-open]").dataset.open] = true; store.set("solved", solved); document.querySelector("#oop [data-done] input").click(); });
    check(await until(two, () => document.querySelector("#oop [data-plist] .smk.ok") && document.querySelector("#oop [data-done] input").checked), "and so do a page's list of problems and the tick at its end");
    await both("t-two"); await two.evaluate(() => { SET.vsrc = "inv"; saveSettings(); }); check(await until(one, () => !/youtube\.com/.test(document.querySelector("#t-two .vthumb").href)), "a setting changed in one tab holds in the other, for its videos too");
    await both("behav"); await one.fill("[data-story]", "S: The server was down."); check(await until(two, () => document.querySelector("[data-story]").value === "S: The server was down."), "a story is in the other tab's box too, so the next letter there doesn't replace it");
    await both("mock"); await one.click('#score [data-sc="0"]'); await until(two, () => document.querySelector('#score [data-sc="0"]').checked); await two.click('#score [data-sc="1"]');
    const sc = await two.evaluate(() => localStorage.getItem("tic:score")); check(sc === '{"0":true,"1":true}', "ticks made on the scorecard in both tabs are kept", sc);
    await both("cp-3"); await two.evaluate(() => store.set("cp", { 1: { start: 1, pass: 2 } })); await one.waitForTimeout(400); await one.click("#cp-start");
    const cp = await one.evaluate(() => Object.keys(store.get("cp", {})).join()); check(cp === "1,4", "a checkpoint started here leaves the one passed there", cp);
    await both("solve-w3"); for (const t of tabs) { await t.waitForSelector("#solve .cm-editor", { state: "attached" }); await t.evaluate(() => document.querySelector('#ws-ltabs [data-t="notes"]').click()); }
    await one.evaluate(() => { WS.ed.set("a = 1\n"); document.querySelector("#ws-addcase").click(); const x = document.querySelector("#ws-notes"); x.value = "A set."; x.dispatchEvent(new Event("input")); }); await two.waitForTimeout(600); await two.evaluate(() => dispatchEvent(new Event("focus"))); await until(two, () => WS.ed.get() === "a = 1\n" && document.querySelector("#ws-notes").value);
    await two.evaluate(() => { const x = document.querySelector("#ws-notes"); x.focus(); x.blur(); document.querySelector("#ws-addcase").click(); WS.ed.view.dispatch({ changes: { from: 0, insert: "# " } }); });
    const own = await one.evaluate(() => [store.get("code:w3"), store.get("note:w3"), store.get("cases:w3", []).length].join()); check(own === "# a = 1\n,A set.,2", "one problem in two tabs: its code, its note and your own cases go on from the other tab's", own);
    // The other tab submits and adds a case, while this one shows the submissions and a result
    const sub = (t, n) => t.evaluate(n => { KEEP.addSub("w3", { t: n, ok: false, v: "Wrong Answer", k: 1, n: 5, ms: 3, c: "try " + n }); WS.look(); }, n);
    await sub(one, 1); await one.evaluate(() => { document.querySelector('#ws-ltabs [data-t="subs"]').click(); WS.last = resultHTML({ tests: [{ ok: false, call: "f(1)", exp: "2", got: "3" }] }, false, 3, 1, PBI.w3); document.querySelector("#wt-result").click(); });
    await sub(two, 2); await two.evaluate(() => document.querySelector("#ws-addcase").click()); await one.waitForTimeout(400);
    const seen = await one.evaluate(async () => { dispatchEvent(new Event("focus")); await new Promise(r => setTimeout(r, 300)); const l = document.querySelectorAll("#ws-left .wsubs details"); l[0].open = true; await new Promise(r => setTimeout(r, 300)); return [l.length, l[0].querySelector("pre").innerText.trim(), document.querySelector("#ws-ctabs .on").id, !!document.querySelector("#ws-case")].join(); });
    check(seen === "2,try 2,wt-result,false", "its new submission stands in the list, with its own code, and the result stays on the screen", seen);
    const asks = () => one.evaluate(() => { const x = document.querySelector("#toast"); return x.hidden ? "" : document.querySelector("#toast-a").textContent; }), a1 = await asks(); await one.evaluate(() => { location.hash = "home"; }); await one.waitForTimeout(400); const a2 = await asks();
    await one.evaluate(() => { location.hash = "solve-w3"; }); await one.waitForTimeout(400); const a3 = await asks(); check([a1, a2, a3].join() === "Load it,,Load it", "the question about different code goes with the problem's page, and is asked again there", [a1, a2, a3]);
    // the exercise of a lesson has a page of its own. The code goes to and fro in one tab, too
    const at = async (h, s) => { await one.evaluate(h => { location.hash = h; }, h); await one.waitForSelector(s + " .cm-editor", { state: "attached" }); await one.waitForTimeout(300); }, ex = await one.evaluate(() => CI["dsa.two"].exr);
    await at("solve-" + ex, "#solve"); await one.evaluate(() => WS.ed.set("a = 1\n")); await at("c-dsa.two", "#concept .lexr"); await one.evaluate(() => document.querySelector("#concept .lexr .edh")._ed.set("a = 1\nb = 2\n")); await at("solve-" + ex, "#solve");
    const full = await one.evaluate(() => [WS.ed.get(), document.querySelector("#toast").hidden]); check(full[0] === "a = 1\nb = 2\n" && full[1], "an exercise opened full screen again shows the code written in its lesson meanwhile", full);
    // Code typed there is asked about, although the lesson was open before. A number where the code should be changes nothing
    const says = t => t.evaluate(() => { dispatchEvent(new Event("focus")); const x = document.querySelector("#toast"), r = [WS.ed.get(), x.hidden ? "" : document.querySelector("#toast-a").textContent]; x.hidden = true; return r; });
    await one.evaluate(() => WS.ed.view.dispatch({ changes: { from: 0, to: WS.ed.view.state.doc.length, insert: "mine = 1\n" } })); await two.evaluate(k => store.set("code:" + k, "theirs = 1\n"), ex); await one.waitForTimeout(400); const typed = await says(one);
    await two.evaluate(k => localStorage.setItem("tic:code:" + k, "5"), ex); await one.waitForTimeout(400); const num = await says(one); check([...typed, ...num].join("|") === "mine = 1\n|Load it|mine = 1\n|", "code typed full screen isn't replaced without a question, and damaged code is left alone", [typed, num]);
    // back from another site: the browser may have kept the page as it was left, and told it nothing meanwhile
    const while_ = await one.evaluate(async () => { localStorage.setItem("tic:solved", JSON.stringify(Object.assign({}, solved, { zz5: 1 }))); dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })); await new Promise(r => setTimeout(r, 300)); solved.zz6 = 1; store.set("solved", solved); const r = Object.keys(JSON.parse(localStorage.getItem("tic:solved"))).filter(k => k.startsWith("zz")).sort().join(); delete solved.zz5; delete solved.zz6; store.set("solved", solved); return r; });
    check(while_ === "zz5,zz6", "a page that comes back from another site, kept as it was, knows what was saved meanwhile", while_);
    // The same problem in both. Then everything is reset in one, and something is pressed before that page has loaded again
    for (const t of tabs) { await t.evaluate(() => { location.hash = "solve-w1"; }); await t.waitForTimeout(700); }
    const code = (t, c) => t.evaluate(c => WS.ed.set(c), c), back = t => t.evaluate(() => { dispatchEvent(new Event("focus")); const x = document.querySelector("#toast"); return [WS.ed.get().trim(), x.hidden ? "" : x.innerText.replace(/\s+/g, " ")]; });
    await code(one, "a = 1"); await two.waitForTimeout(400); const c1 = await back(two); await code(two, "b = 2"); await code(one, "a = 3"); await two.waitForTimeout(400); const c2 = await back(two);
    check(c1.join() === "a = 1," && c2[0] === "b = 2" && /different code/.test(c2[1]) && /Load it/.test(c2[1]), "one problem in two tabs: the one you come back to shows the other's code, or asks if it has its own", [c1, c2]);
    await one.evaluate(() => { qs["patterns-0"] = 0; store.set("quiz", qs); solved.h1 = 1; store.set("solved", solved); localStorage.setItem("tic-device:today", "{}"); }); await two.waitForTimeout(500); const had = await two.evaluate(() => [qs["patterns-0"], solved.h1].join());
    one.on("dialog", d => d.accept()); await one.click("#set-btn"); await one.click('#set-tabs [data-tab="data"]'); await one.click("#set-reset"); await one.evaluate(() => { location.hash = "c-dsa.ll"; }); await one.waitForTimeout(600);
    const all = () => ["cst", "solved", "quiz"].map(k => Object.keys(JSON.parse(localStorage.getItem("tic:" + k) || "{}") || {}).join("+")).concat(localStorage.getItem("tic-device:today")).join("|"), soon = await one.evaluate(all).catch(() => "loaded again already"); await two.waitForTimeout(700); await two.evaluate(() => { qs["oop-0"] = 1; store.set("quiz", qs); });
    const later = await two.evaluate(all); check(had === "0,1" && /^(dsa\.ll\|\|\||loaded again already)$/.test(soon) && later === "dsa.ll||oop-0|", "Reset takes everything, also what both tabs have in memory: nothing old comes back with the next press", [had, soon, later]);
    await ctx.close();
  }

  if (mine("Panels at the screen edge (mouse)"))
  for (const width of [1366, 800]) {
    const ctx = await browser.newContext({ viewport: { width, height: 800 }, ...noSW }); await ctx.route(OTHERS, r => r.abort());
    await ctx.addInitScript(() => localStorage.setItem("tic-device:pin", "0"));   // unpinned here; pinning has its own checks below
    const pg = await ctx.newPage(); pg.on("pageerror", e => errors.push("edge: " + e.message)); await pg.goto(URL + "#c-py.vars"); await pg.waitForTimeout(900);
    await pg.click("#recall1 [data-rc]"); await pg.waitForTimeout(150);   // the summary is folded until asked for: these checks jump to its Glossary
    const mv = async (x, y = 400, ms = 700) => { await pg.mouse.move(x, y, { steps: 4 }); await pg.waitForTimeout(ms); };
    const st = () => pg.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), s = r("#side"), t = r("#toc"); return { w: DRAWER.which(), side: getComputedStyle(document.querySelector("#side")).visibility === "visible" && s.width > 0 && s.left >= 0, toc: Math.round(t.right) <= innerWidth && getComputedStyle(document.querySelector("#toc")).visibility === "visible", dim: +getComputedStyle(document.querySelector("#scrim")).opacity, y: scrollY, foc: document.activeElement.id }; });
    const mid = width / 2;
    await mv(mid); await mv(3, 700); check((await st()).w === null, `${width}px: off by default, the left edge does nothing`);
    await mv(mid); await mv(width - 3, 760); check((await st()).w === null, `${width}px: off by default, nor does the right edge away from the dashes`);
    // the rail of dashes: always there, one per section, opens the contents
    const rail = () => pg.evaluate(() => { const r = document.querySelector("#toc-rail"), b = r.getBoundingClientRect(), on = r.querySelector(".on"); return { n: r.children.length, toc: TOC.length, x: b.left + b.width / 2, y: b.top + b.height / 2, on: on && on.dataset.tgt, clear: Math.min(...[...r.children].map(i => i.getBoundingClientRect().left)) >= document.querySelector("#concept").getBoundingClientRect().right + 2 }; });
    const r0 = await rail(); check(r0.n === r0.toc && r0.n > 5 && r0.on && r0.clear, `${width}px: a dash for every section, clear of the text`, r0);
    await mv(r0.x, r0.y, 700); const o = await st(); check(o.w === "toc" && o.toc && o.dim === 0, `${width}px: pointing at the dashes opens the contents`, o);
    const names = await pg.evaluate(() => [...document.querySelectorAll("#toc-list .tocl")].map(a => a.textContent.trim())); check(new Set(names).size === names.length, `${width}px: no section is listed twice`, names);
    for (const want of ["Exercise", "Glossary", "Learn"]) {
      if (want !== "Learn") {   // both are in a part you aren't in at that moment: folded to its station until the chevron opens it
        const row = pg.locator(`#toc-list .tocl >> text="${want}"`), key = await row.evaluate(e => e.closest(".tocgrp").dataset.key), shut = !await row.isVisible(); await pg.click(`#toc-list .tocgrp[data-key=${key}] .toctog`); await pg.waitForTimeout(400);
        check(shut && await row.isVisible() && (await st()).w === "toc", `${width}px: ${want} is folded away until the chevron of its part is pressed`, [key, shut]);
      }
      await pg.click(`#toc-list .tocl >> text="${want}"`); await pg.waitForTimeout(1300);
      const g = await pg.evaluate(() => { const a = document.querySelector("#toc-list .tocl.on"); return { w: DRAWER.which(), on: a && a.firstChild.textContent, top: Math.round(document.getElementById(a.dataset.tgt).getBoundingClientRect().top), off: Math.round(stickyOffset()), end: innerHeight + scrollY >= document.documentElement.scrollHeight - 4 }; });
      check(g.w === "toc" && g.on === want && (Math.abs(g.top - g.off) < 60 || g.end), `${width}px: jump to ${want}, and the list stays open for the next jump`, g);
    }
    await mv(mid - 100, 400, 900); check((await st()).w === null, `${width}px: it closes when the mouse leaves`); await pg.evaluate(() => window.scrollTo(0, 0));
    await pg.click("#set-btn"); await pg.click('#set-tabs [data-tab="layout"]'); await pg.click('[data-set="edge"] button[data-v="true"]');
    await mv(3); check((await st()).w === null, `${width}px: nothing opens behind Settings`); await pg.keyboard.press("Escape");
    await mv(mid); const a0 = await st(); check(!a0.side, `${width}px: the menu is tucked away`, a0);
    await mv(3); const a = await st(); check(a.w === "side" && a.side && a.dim === 0, `${width}px: left edge slides the menu out, page not dimmed`, a);
    await mv(150); check((await st()).w === "side", `${width}px: it stays while the mouse is on it`);
    await mv(width - 200, 400, 900); const b = await st(); check(b.w === null && !b.side, `${width}px: and slides away when the mouse leaves`, b);
    await mv(width - 3); const c = await st(); check(c.w === "toc" && c.toc && c.dim === 0, `${width}px: right edge slides the contents out`, c);
    await pg.keyboard.press("Escape"); await mv(width - 5); check((await st()).w === null, `${width}px: Escape closes it, and it doesn't pop straight back`);
    await mv(mid); await pg.mouse.move(3, 400); await pg.mouse.move(mid, 400); await pg.waitForTimeout(400); check((await st()).w === null, `${width}px: brushing past the edge does nothing`);
    await pg.mouse.move(mid, 400); await pg.mouse.down(); await mv(3); check((await st()).w === null, `${width}px: selecting text to the edge does nothing`); await pg.mouse.up();
    // a link in the menu, then typing while a panel peeks
    await mv(mid); await mv(3); const h = await pg.evaluate(() => [...document.querySelectorAll('#nav a[href^="#"]')].find(a => { const r = a.getBoundingClientRect(); return r.top > 80 && r.bottom < 780 && r.height && !a.classList.contains("on"); }).getAttribute("href"));
    await pg.click(`#nav a[href="${h}"] >> visible=true`); await pg.waitForTimeout(800); check(await pg.evaluate(() => "#" + curView) === h && (await st()).w === null, `${width}px: a link in it opens the page and closes the menu`, h);
    if (width > 1000) {
      await mv(mid); await pg.evaluate(() => FOCUS.set(true)); await mv(3); const f = await st(); await mv(mid); await pg.evaluate(() => { location.hash = "solve-w1"; }); await pg.waitForTimeout(700); await pg.evaluate(() => { WS.ed.set(""); WS.ed.focus(); });
      await mv(3); await pg.keyboard.type("x = 1"); const t = await st(); check(f.w === null && t.w === null && await pg.evaluate(() => WS.ed.get()) === "x = 1", "full screen keeps the menu away at the edge, on the coding page too, and typing carries on in the editor", [f, t]);
      await mv(mid); await pg.waitForTimeout(300); const wide = await pg.evaluate(() => document.querySelector(".ws").offsetWidth);
      await pg.evaluate(() => FOCUS.set(false)); await pg.waitForTimeout(500); await pg.click("#sb-toggle"); await pg.waitForTimeout(500);
      check((await st()).w === "side" && await pg.evaluate(() => { const r = document.querySelector("#side").getBoundingClientRect(); return r.left >= 0 && document.querySelector(".ws").offsetWidth; }) === wide, "on the coding page ☰ slides the menu over it, and the panes keep their width");
      await pg.keyboard.press("Escape"); await pg.evaluate(() => { location.hash = "course"; }); await pg.waitForTimeout(700);
      await pg.click("#sb-toggle"); await pg.waitForTimeout(300); check(await pg.evaluate(() => !document.body.classList.contains("sb-hidden") && getComputedStyle(document.querySelector("#side")).position === "sticky"), "☰ pins the menu open");
      await pg.click("#sb-toggle"); await pg.click("#set-btn"); await pg.click('[data-set="edge"] button[data-v="false"]'); await pg.keyboard.press("Escape");
      check(await pg.evaluate(() => SET.sb && !SET.edge && !document.body.classList.contains("sb-hidden")), "turning it off brings the menu back");
    }
    await ctx.close();
  }

  if (mine("Pinned contents (the page makes room)"))
  {
    const ctx = await browser.newContext({ viewport: { width: 1180, height: 800 }, ...noSW }); await ctx.route(OTHERS, r => r.abort());
    const pg = await ctx.newPage(); pg.on("pageerror", e => errors.push("pin: " + e.message)); await pg.goto(URL + "#c-py.strings"); await pg.waitForTimeout(1000);
    await pg.click("#recall1 [data-rc]"); await pg.waitForTimeout(150);   // unfold the summary, for the jump to its Glossary
    const st = () => pg.evaluate(() => { const m = document.querySelector("main.wrap").getBoundingClientRect(), t = document.querySelector("#toc").getBoundingClientRect(); return { pin: PIN.on(), w: Math.round(m.width), over: Math.round(m.right - t.left), rail: getComputedStyle(document.querySelector("#toc-rail")).display !== "none", wide: document.documentElement.scrollWidth - innerWidth }; });
    // click, and on every frame note the page's width, how far the line being read has moved, how far right the pinned column is, and whether a card shows that nobody opened. The page's clock goes four times slower meanwhile, so that a busy computer shows enough frames too
    const run = (sel, toc) => pg.evaluate(([sel, toc]) => new Promise(res => {
      const real = performance.now.bind(performance), raf = requestAnimationFrame, from = real(), slow = t => from + (t - from) / 4; performance.now = () => slow(real()); requestAnimationFrame = f => raf(t => f(slow(t)));
      const m = document.querySelector("main.wrap"), a = readingSpot(stickyOffset()), y = a.getBoundingClientRect().top, ws = new Set(), t = document.querySelector("#toc"), c = getComputedStyle(t); let d = 0, far = 0, ghost = 0, n = 0, same = 0, w0 = 0; const t0 = performance.now();
      const f = () => { const w = m.offsetWidth, t1 = performance.now() - t0; n++; same = w === w0 ? same + 1 : 0; w0 = w; ws.add(w); d = Math.max(d, Math.abs(a.getBoundingClientRect().top - y)); if (PIN.on()) far = Math.max(far, t.getBoundingClientRect().left); else if (c.visibility === "visible" && +c.opacity && DRAWER.which() !== "toc") ghost++; if (t1 < 650 || (same < 4 && t1 < 5000)) requestAnimationFrame(f); else { delete performance.now; requestAnimationFrame = raf; res({ steps: ws.size, n, drift: Math.round(d), far: Math.round(far), ghost }); } };
      requestAnimationFrame(f); document.querySelector(sel).click(); if (toc) setTimeout(drawToc, toc);
    }), [sel, toc]), to = async h => { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForFunction(h => curView === h, h); await pg.waitForTimeout(300); };
    const glides = g => g.n < 8 || g.steps >= Math.min(5, g.n / 4);   // a busy computer draws only a few pictures of it
    const s0 = await st(); check(!s0.pin && s0.rail, "a medium screen starts with the dashes only", s0);
    await pg.evaluate(() => window.scrollTo(0, 2500)); await pg.waitForTimeout(200);
    const r = await pg.locator("#toc-rail").boundingBox(); await pg.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 4 }); await pg.waitForTimeout(600);
    const g1 = await run("#toc .tocpin"), s1 = await st();
    check(s1.pin && s1.w < s0.w - 200 && s1.over <= 0 && !s1.rail && s1.wide <= 0, "pinning shrinks the page: nothing is covered", s1);
    check(glides(g1) && g1.drift <= 2, "it glides, and the line you were reading stays where it was", g1); check(g1.far > 700 && g1.far <= 1180 - 240, "the card you pressed settles as the column: it never leaves the screen on the way", g1);
    await pg.click("#toc-list .tocgrp[data-key=recap] .toctog"); await pg.waitForTimeout(400); await pg.click('#toc-list .tocl >> text="Glossary"'); await pg.waitForTimeout(1300);
    check(await pg.evaluate(() => { const a = document.querySelector("#toc-list .tocl.on"); return PIN.on() && a && a.firstChild.textContent === "Glossary"; }), "jumping from the pinned contents marks the section and keeps them open");
    await pg.reload(); await pg.waitForTimeout(1000); check((await st()).pin, "it's still pinned after a reload");
    // the browser finds the place again by the block at the top of the screen: that one mustn't be on its way up at this moment (Motion.enter)
    await pg.evaluate(() => { location.hash = "roadmap"; }); await pg.waitForTimeout(900); await pg.evaluate(() => window.scrollTo(0, 300)); await pg.waitForTimeout(700); const ys = [];
    for (let i = 0; i < 2; i++) { await pg.reload(); await pg.waitForTimeout(1500); ys.push(await pg.evaluate(() => Math.round(scrollY))); }
    check(ys.every(y => Math.abs(y - 300) <= 2), "a reloaded page stands where it stood, also after the second time", ys);
    await to("ch-trees");
    const ch = await pg.evaluate(() => [document.querySelectorAll("#toc-list .tocl").length, document.querySelectorAll("#chapter .lrow").length, !!document.querySelector("#toc-list .tocnext")]);
    check(ch[0] === ch[1] && ch[0] > 5 && ch[2], "a chapter's contents are its lessons, with what's next", ch);
    await to("arena"); const ar = await st(); check(!ar.pin && ar.w > s1.w, "a page without sections has no empty column", ar);
    await to("c-py.strings"); await pg.evaluate(() => window.scrollTo(0, 2500)); await pg.waitForTimeout(200);
    const g2 = await run("#toc-btn"), s2 = await st(); check(!s2.pin && s2.w === s0.w && s2.rail && glides(g2) && g2.drift <= 2, "the button at the top unpins it and the page grows back", [s2, g2]); check(!g2.ghost, "and the column is gone with it: no card flashes up at the edge", g2);
    const g3 = await run("#sb-toggle"), s3 = await st(); check(s3.w > s2.w + 200 && glides(g3) && g3.drift <= 2, "hiding the menu glides the same way", [s3, g3]); await run("#sb-toggle");
    check((await st()).w === s2.w, "and brings it back");
    await run("#toc-btn"); const g4 = await run("#toc-btn", 30), s4 = await st();   // the contents are drawn anew just then, as when a part of the page arrives
    check(!s4.pin && s4.w === s2.w && glides(g4) && g4.drift <= 2, "the contents that are drawn while their column still goes don't cut the glide short", [s4, g4]);
    // closed, and pressed again on the way. Where it stands before and after the press is read in one go, so a slow computer gives the same answer; when it was too slow to catch it on the way, once more
    const twice = async (sel, col, side) => { for (let i = 0; i < 6; i++) { const r = await pg.evaluate(([sel, col, side]) => new Promise(res => {
      const b = document.querySelector(sel), c = document.querySelector(col), W = c.offsetWidth, at = () => Math.round(parseFloat(c.style[side]) || 0); let on = 0; const f = () => { const x = at(); if (x < -W * .2 && x > -W * .9) { b.click(); res([x, at()]); } else if (x || !on) { on = on || !!x; requestAnimationFrame(f); } else { b.click(); res(null); } };
      b.click(); requestAnimationFrame(f); }), [sel, col, side]); await pg.waitForTimeout(900); if (r) return r; } };
    const t1 = await twice("#sb-toggle", "#side", "marginLeft"), s5 = await st(); check(t1 && Math.abs(t1[0] - t1[1]) < 3 && s5.w === s2.w, "pressed again on its way, the menu turns round where it stands", [t1, s5]);
    await run("#toc-btn"); const t2 = await twice("#toc-btn", "#toc", "marginRight"), s6 = await st(); check(t2 && Math.abs(t2[0] - t2[1]) < 3 && s6.pin && s6.w === s1.w, "and so do the contents: the second press isn't lost", [t2, s6]); await run("#toc-btn");
    await pg.setViewportSize({ width: 1000, height: 800 }); await pg.waitForTimeout(300); check(!(await st()).pin, "a narrow window never squeezes the page with it");
    await ctx.close();
    const c2 = await browser.newContext({ viewport: { width: 1600, height: 900 }, ...noSW }); await c2.route(OTHERS, r => r.abort()); const p2 = await c2.newPage(); p2.on("pageerror", e => errors.push("wide: " + e.message)); await p2.goto(URL + "#c-py.vars"); await p2.waitForTimeout(900);
    check(await p2.evaluate(() => PIN.on()), "a wide screen starts with the contents pinned");
    // the contents are drawn a moment after the page. Their column mustn't be: the whole page would be laid out twice, and jump
    const wd = []; for (const h of ["course", "arena", "trends", "ch-5", "solve-h1", "c-py.vars", "home", "cheat"]) wd.push(await p2.evaluate(h => new Promise(res => { const w = () => [document.querySelector("main.wrap").offsetWidth, getComputedStyle(document.querySelector("#side .sbgo")).backgroundColor]; addEventListener("hashchange", () => { const at = w(), look = n => { const b = w(); if (h === "solve-h1" && b[1] === at[1] && n) return setTimeout(look, 100, n - 1); res([h, at[0], b[0], at[1], b[1]]); }; setTimeout(look, 400, 36); }, { once: true }); location.hash = h; }), h));
    check(wd.every(x => x[1] === x[2]) && new Set(wd.map(x => x[1])).size > 1, "a page has its width from the first picture on, with the column or without it", wd);
    check(wd.every(x => x[0] === "solve-h1" ? x[3] !== x[4] : x[3] === x[4]), "back from a problem the menu's Continue card is quiet at once: it doesn't flash in blue", wd); await c2.close();
  }

  if (mine("The contents: one path, and only the part you are in is laid out"))
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["clipboard-read", "clipboard-write"], ...noSW }); await ctx.route(OTHERS, r => r.abort());
    const open = async hash => { const p = await ctx.newPage(); p.on("pageerror", e => errors.push("contents: " + e.message)); await p.goto(hash.startsWith("#") ? URL + hash : hash); await p.waitForTimeout(1500); return p; };
    const pg = await open("#c-dsa.graph"), T = "#toc-list "; await pg.click("#recall1 [data-rc]"); await pg.evaluate(() => window.scrollTo(0, 0)); await pg.waitForTimeout(300); const go = async h => { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForFunction(h => document.querySelector("#toc-list").dataset.page === h, h, { timeout: 9000 }).catch(() => 0); await pg.waitForTimeout(700); };
    // which parts are open, the entry that's marked, how far the marker is from it, and how far its place is from the bars
    const st = (p = pg) => p.evaluate(() => { const q = s => [...document.querySelectorAll("#toc-list " + s)], mid = e => { const r = e.getBoundingClientRect(); return (r.top + r.bottom) / 2; }, on = q(".tocl.on"), a = on[0], k = e => e.closest(".tocgrp") && e.closest(".tocgrp").dataset.key;
      return { open: q(".tocgrp.open").map(k).join(), said: q("[aria-expanded=true]").map(k).join(), shown: q(".tocsub").filter(e => e.offsetHeight).map(k).join(), n: on.length, on: a && a.firstChild.textContent, part: a && k(a), cur: a && a.getAttribute("aria-current"), pill: a && Math.round(mid(q(".tocind")[0]) - mid(a)),
        far: a && Math.round(document.getElementById(a.dataset.tgt).getBoundingClientRect().top - stickyOffset()), end: innerHeight + scrollY >= document.documentElement.scrollHeight - 4 }; });
    // the line under "0 of 4 steps done" leads to the next thing to do
    const next = async () => { const want = await pg.evaluate(() => { const n = nextStep(CI["dsa.graph"]), a = document.querySelector("#toc a.tocdo"); return { to: n.to, href: n.href, says: a.textContent.endsWith(n.t), t: a.textContent }; }); await pg.click("#toc a.tocdo"); await pg.waitForTimeout(500); want.lit = await pg.evaluate(() => [...document.querySelectorAll(".tocflash")].map(e => (e.matches("h1,h2,h3,[role=heading]") ? "heading" : e.tagName) + " " + (e.offsetHeight < innerHeight * .6)).join()); await pg.waitForTimeout(1200);
      for (let y = -1, k = 0; k < 20; k++) { const n = await pg.evaluate(() => scrollY); if (n === y) break; y = n; await pg.waitForTimeout(200); }   // the page has come to rest
      return Object.assign(want, await pg.evaluate(to => { const e = to && document.querySelector("#concept " + to), r = e && e.offsetParent && e.getBoundingClientRect(); return { lit2: document.querySelectorAll(".tocflash").length, hash: "#" + curView, far: r && Math.round(r.top - stickyOffset()), end: innerHeight + scrollY >= document.documentElement.scrollHeight - 4 }; }, want.to)); };
    const n0 = await next(); check(n0.says && /^Start: /.test(n0.t) && n0.to === "#learn" && Math.abs(n0.far) < 30, "nothing done yet: the line at the top leads to the start", n0); await pg.evaluate(() => window.scrollTo(0, 0)); await pg.waitForTimeout(300);
    // read the page from top to bottom
    const odd = [], been = new Set(), folds = await pg.evaluate(() => [...document.querySelectorAll("#toc-list .tocgrp")].map(g => [g.dataset.key, !!g.querySelector(".tocsub")])); await pg.mouse.move(640, 500);
    for (let i = 0, end = false; i < 160 && !end; i++) {
      await pg.mouse.wheel(0, 210); const rest = i % 4 === 3; await pg.waitForTimeout(rest ? 520 : 60); let s = await st(); for (let k = 0; rest && k < 10 && (s.shown !== s.open || Math.abs(s.pill) > 1); k++) { await pg.waitForTimeout(200); s = await st(); } end = s.end; been.add(s.part);   // a busy computer needs longer for a fold
      const has = folds.find(f => f[0] === s.part)[1]; if (s.n !== 1 || s.cur !== "location" || s.open !== (has ? s.part : "") || s.said !== s.open || rest && (s.shown !== s.open || Math.abs(s.pill) > 1)) odd.push(s);
    }
    check(!odd.length && been.size === folds.length && folds.filter(f => f[1]).length >= 2, "reading down the page, exactly the part you're in is open and one entry is marked, with the marker beside it", { odd: odd.slice(0, 3), been: [...been], folds });
    // what the reader opens stays open, on this page
    await pg.evaluate(() => window.scrollTo(0, 0)); await pg.waitForTimeout(500); const a0 = await st(); await pg.focus(T + "[data-key=practice] .toctog"); await pg.keyboard.press("Enter"); await pg.waitForTimeout(450); const a1 = await st();
    check(a0.open === "learn" && a1.open === "learn,practice" && a1.said === a1.open && a1.shown === a1.open, "the keyboard opens another part by its chevron", [a0, a1]);
    // an answer in the lesson's test draws the contents again. A low window, so that the list has to scroll; the reader has scrolled it away from the entry that's marked
    await pg.setViewportSize({ width: 1440, height: 540 }); await pg.evaluate(() => document.querySelector("#test .mcq .mopt").scrollIntoView({ block: "center" })); await pg.waitForTimeout(700); await pg.click(T + "[data-key=learn] .toctog"); await pg.waitForTimeout(450);
    const kept = await pg.evaluate(async () => { const wait = t => new Promise(r => setTimeout(r, t)), all = () => [...document.querySelectorAll("#toc :is(.tocl, .tocgrp, .tocsub, .toctog, .tocscr, .tocind, .ring, .tocnext, .toct), #toc-rail i")], was = all(), scr = document.querySelector("#toc .tocscr"), chip = () => document.querySelector("#toc-list [data-key=test]").textContent, n = chip(), moved = new Set();
      scr.scrollTop = 0; await wait(50); const seen = document.querySelector("#toc-list .tocl.on").getBoundingClientRect().top < scr.getBoundingClientRect().bottom; document.querySelector("#test .mcq .mopt").click();
      for (const t0 = performance.now(); performance.now() - t0 < 500; await wait(16)) { for (const a of document.getAnimations()) if (a.effect.target.closest("#toc-list .tocscr") && !a.effect.pseudoElement) moved.add(a.effect.target.className); if (scr.scrollTop) moved.add("scrolled"); }
      const f = document.querySelector("#toc-list [data-key=recap] .tocl"); f.focus({ preventScroll: true }); drawToc(); const now = all(); return { same: now.length === was.length && now.every((e, i) => e === was[i]), away: !seen, moved: [...moved], foc: document.activeElement === f, n, chip: chip() }; });
    const a2 = await st(); check(a2.open === "learn,practice" && a2.part === "test" && kept.same && kept.away && !kept.moved.length && kept.foc && kept.chip !== kept.n && /1\/\d+/.test(kept.chip), "an answer draws the contents again: what was opened, scrolled and focused stays, nothing moves, only the count changes", { kept, a2 });
    await pg.click(T + "[data-key=recap] .toctog"); await pg.waitForTimeout(700); check(await pg.evaluate(() => { const g = document.querySelector("#toc-list [data-key=recap]").getBoundingClientRect(), s = document.querySelector("#toc .tocscr").getBoundingClientRect(); return g.height > 60 && g.bottom <= s.bottom && g.top >= s.top; }), "a part opened at the end of the list comes into view"); await pg.click(T + "[data-key=recap] .toctog"); await pg.click(T + "[data-key=learn] .toctog");
    await pg.setViewportSize({ width: 1440, height: 900 }); await pg.evaluate(() => window.scrollTo(0, 0)); await pg.waitForTimeout(500);
    await go("c-dsa.two"); const b0 = await st(); await go("c-dsa.graph"); const b1 = await st(); check(b0.open === "learn" && b1.open === a1.open, "another page starts folded, and this one is found as it was left", [b0.open, b1.open]);
    // a jump belongs to its page. No click in between, as with a phone's Back button: a click would let go of the place by itself
    await pg.click(T + "[data-key=practice] .tocl"); await pg.waitForTimeout(700); await go("c-dsa.two"); await pg.waitForTimeout(2300); const b3 = await st(); check(b3.on === "Learn" && b3.open === "learn" && await pg.evaluate(() => scrollY) === 0, "after a jump the next lesson opens at its top, with its first part marked", b3); await go("c-dsa.graph");
    await pg.click(T + "[data-key=learn] .toctog"); await pg.waitForTimeout(450); const b2 = await st(); check(b2.open === "practice" && b2.on === "Learn" && b2.cur === "location" && Math.abs(b2.pill) <= 1, "the part you're in can be folded too: then its station is marked", b2);
    await pg.click(T + "[data-key=learn] .toctog"); await pg.click(T + "[data-key=practice] .toctog"); await pg.waitForTimeout(450);
    await pg.evaluate(() => window.scrollTo(0, 3000)); await pg.waitForTimeout(300); const n1 = await next(); check(n1.says && /^Next: /.test(n1.t) && n1.to === ".pz" && Math.abs(n1.far) < 30, "it has been read: now the line leads to the picture to play with", n1); check(n0.lit === "heading true" && n1.lit === "heading true" && !n1.lit2 && !n0.lit2, "where you land, the heading is lit for a moment, never a whole part of the lesson", [n0.lit, n1.lit, n1.lit2]);
    const tick = await pg.evaluate(async () => { const wait = t => new Promise(r => setTimeout(r, t)), g = document.querySelector("#toc-list [data-key=learn]"), run = () => g.querySelector(".tocmk > *").getAnimations().filter(a => a.playState === "running").length, was = [g.classList.contains("ok"), document.querySelector("#toc .tochead b").textContent];
      document.querySelector('#landed [data-u="2"]').click(); await wait(60); const r = [g.classList.contains("ok"), run(), document.querySelector("#toc .tochead > b").textContent]; await wait(700); r.push(run()); drawToc(); r.push(run()); return { was, r }; });
    check(!tick.was[0] && tick.r[0] && tick.r[1] === 1 && /^1 of 4/.test(tick.r[2]) && !tick.r[3] && !tick.r[4], "a step that was just finished gets its tick with an animation, once", tick);
    const n2 = await next(); check(n2.says && /^Next: Exercise/.test(n2.t) && n2.hash === n2.href && /^#solve-/.test(n2.hash), "then the line leads to the exercise", n2);
    await go("c-dsa.graph"); await pg.evaluate(() => { const c = CI["dsa.graph"]; solved[c.exr] = 1; for (const x of lessonList(c)) if (x.p) solved[x.p.id] = 1; else xatt[xrKey(c, x.i)] = "done ".repeat(40); store.set("solved", solved); store.set("xatt", xatt); document.querySelector("#concept")._upd(true); window.scrollTo(0, 0); }); await pg.waitForTimeout(400);
    const n3 = await next(); check(n3.says && /^#test /.test(n3.to) && Math.abs(n3.far) < 30, "and after the practice to the first open question of the lesson's test", n3);
    // a link to the part you're reading opens there
    for (const [hash, key, name] of [["c-dsa.graph", "learn", "Try it"], ["c-dsa.graph", "practice", "Combine it"], ["c-dsa.graph", "", "Test yourself"], ["cheat", "", ""]]) {
      await pg.bringToFront(); await go(hash); if (key && !(await st()).open.includes(key)) { await pg.click(T + `[data-key=${key}] .toctog`); await pg.waitForTimeout(400); }
      const want = name || await pg.evaluate(() => document.querySelectorAll("#toc-list .tocl")[3].firstChild.textContent); await pg.click(T + `.tocl >> text="${want}"`); await pg.waitForTimeout(1300);
      await pg.click("#toc .toct[data-do=link]"); await pg.waitForTimeout(80); const said = await pg.evaluate(() => document.querySelector("#toc .tocsaid").textContent), url = await pg.evaluate(() => navigator.clipboard.readText()), p2 = await open(url); await p2.waitForTimeout(700); const s = await st(p2);
      check(said === "Link copied" && url.includes("#" + hash + "/") && s.on === want && (Math.abs(s.far) < 40 || s.end), `the copied link opens ${hash} at “${want}”`, { said, url, s });
      if (want === "Try it") { await p2.evaluate(() => window.scrollTo(0, 900)); await p2.waitForTimeout(700); const y = await p2.evaluate(() => Math.round(scrollY)), l = await st(p2); check(y === 900 && l.on !== want, "scrolled on with the scrollbar, the page isn't pulled back to the linked part", { y, l }); }
      await p2.close();
    }
    // focus: only the text, with the keyboard alone
    await pg.bringToFront(); await go("c-dsa.graph"); await pg.evaluate(() => window.scrollTo(0, 2500)); await pg.waitForTimeout(400);
    const seen = () => pg.evaluate(() => { const v = s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility === "visible"; }; return { panels: [v("#side"), v("#toc"), v("#toc-rail")].join(), bar: [v("#set-btn"), v("#toc-btn"), v("#sync-btn")].join(), logo: v(".logo"), back: v("#focus-x"), foc: document.activeElement.id || document.activeElement.dataset.do, wide: document.documentElement.scrollWidth - innerWidth, dy: window._ln ? Math.round(_ln[0].getBoundingClientRect().top - _ln[1]) : 0 }; });
    await pg.evaluate(() => { const e = readingSpot(stickyOffset()); window._ln = [e, e.getBoundingClientRect().top]; }); await pg.focus("#toc .toct[data-do=focus]"); const f0 = await seen(); await pg.keyboard.press("Enter"); await pg.waitForTimeout(600); let f1 = await seen(); for (let i = 0; i < 12 && f1.panels !== "false,false,false"; i++) { await pg.waitForTimeout(250); f1 = await seen(); }
    check(f0.panels === "true,true,false" && f0.bar === "true,true,true" && !f0.back && f1.panels === "false,false,false" && f1.bar === "false,false,false" && !f1.logo && f1.back && f1.foc === "focus-x" && f1.wide <= 0 && Math.abs(f1.dy) <= 2, "Enter on “Full screen” leaves only the text, the line you were reading stays where it was, and the way back has the keyboard", [f0, f1]);
    await pg.evaluate(() => { const t = document.querySelector("#test input, #concept textarea, #concept input[type=text]"); t.focus({ preventScroll: true }); }); await pg.keyboard.press("Escape"); await pg.waitForTimeout(100); const f2 = await seen(); check(f2.back && f2.panels === f1.panels, "Escape in a field belongs to the field", f2);
    await pg.focus("#focus-x"); await pg.keyboard.press("Escape"); await pg.waitForTimeout(600); const f3 = await seen(); check(f3.panels === f0.panels && f3.bar === f0.bar && !f3.back && f3.foc === "focus" && Math.abs(f3.dy) <= 2, "Escape brings everything back, and the keyboard to where it was", f3);
    await pg.keyboard.press("Enter"); await pg.waitForTimeout(600); await pg.evaluate(() => { const l = [...document.querySelectorAll("#concept #learn a[href]")].filter(a => a.checkVisibility()).sort((a, b) => Math.abs(a.getBoundingClientRect().top - 400) - Math.abs(b.getBoundingClientRect().top - 400))[0];   // not one inside a fold
      l.scrollIntoView({ block: "center", behavior: "instant" }); l.id = "here"; l.focus({ preventScroll: true }); }); await pg.keyboard.press("Escape"); await pg.waitForTimeout(600);
    const f5 = await seen(); check(f5.panels === f0.panels && f5.foc === "here", "and when it stands in the text by then, it stays there", f5); await pg.focus("#toc .toct[data-do=focus]");
    await pg.keyboard.press("Enter"); await pg.waitForTimeout(600); await pg.keyboard.press("Enter"); await pg.waitForTimeout(300); const f6 = await seen(); for (let i = 0; i < 5; i++) await pg.keyboard.press("Tab"); await pg.keyboard.press("Enter"); await pg.waitForTimeout(600); check(f6.foc === "fx-focusBar" && (await seen()).panels === f0.panels, "the button opens its small menu with the keyboard in it, and the last thing there leads out", f6); await pg.keyboard.press("Enter"); await pg.waitForTimeout(500); await pg.reload(); await pg.waitForTimeout(1200); const f4 = await seen(); check(f4.panels === f0.panels && f4.bar === f0.bar, "a page that's loaded again always has its menu", f4);
    // fewer animations: only fades. None: everything is in its place at once
    for (const how of ["reduced", "off"]) {
      await pg.waitForFunction(() => !document.getAnimations().some(a => a.playState === "running" && a.effect.target.closest("#toc")), null, { timeout: 5000 }).catch(() => {});   // the round before is over
      await pg.evaluate(how => { SET.anim = how; saveSettings(); document.documentElement.dataset.anim = how; }, how); const r = await pg.evaluate(async () => { const moves = new Set(), look = () => { for (const a of document.getAnimations()) if (a.effect.target.closest("#toc")) for (const k of a.effect.getKeyframes()) for (const p in k) if (!/^(offset|easing|composite|computedOffset)$/.test(p)) moves.add(p); };
        document.querySelector("#toc-list [data-key=practice] .toctog").click(); look(); const t = [...document.querySelectorAll("#toc-list .tocl")].find(a => a.closest("[data-key=practice] .tocsub")); t.click(); look(); await new Promise(r => setTimeout(r, 60)); look(); document.querySelector("#toc-list [data-key=practice] .toctog").click(); look(); return [...moves]; });
      const s = await st(); check(how === "off" ? !r.length : r.every(p => /^(opacity|color|backgroundColor)$/.test(p)), how === "off" ? "animations off: the contents change without any" : "fewer animations: the contents only fade", { r, s });
    }
    await ctx.close();
  }

  if (mine("Pictures of the interactive parts"))
  {
    const { ctx, pg } = await phone("#c-dsa.twoheaps"); await pg.waitForSelector('.pz[data-play="dsa.twoheaps"] button', { state: "attached" });
    // step through, and note every circle that got a new place without a transition: it jumped
    const r = await pg.evaluate(async () => {
      const z = document.querySelector('.pz[data-play="dsa.twoheaps"]'), wait = t => new Promise(r => setTimeout(r, t)), seen = e => e.offsetParent && !e.disabled, ran = new Set();
      const at = () => new Map([...z.querySelectorAll(".pz-n")].map(e => { const m = new DOMMatrix(getComputedStyle(e).transform); return [e.dataset.k, [m.e, m.f]]; }));
      z.addEventListener("transitionrun", e => { if (e.propertyName === "transform" && e.target.matches(".pz-n")) ran.add(e.target.dataset.k); });
      z.querySelector("[data-p=open]").click(); await wait(450); const start = [...z.querySelectorAll("button")].find(b => /^Start/.test(b.textContent.trim())); if (start) { start.click(); await wait(450); }
      let moved = 0; const jumps = [];
      for (let k = 0; k < 30; k++) {
        const b = [...z.querySelectorAll(".pz-q button")].find(seen) || [...z.querySelectorAll("button")].find(b => seen(b) && /^(Next|Skip)/.test(b.textContent.trim())); if (!b) break;
        const was = at(); ran.clear(); b.click(); await wait(450);
        for (const [key, [x, y]] of at()) { const o = was.get(key); if (o && Math.hypot(o[0] - x, o[1] - y) > 8) { moved++; if (!ran.has(key)) jumps.push(k + ":" + key); } }
      }
      return { moved, jumps };
    });
    check(r.moved > 3 && !r.jumps.length, "circles glide to their new place", r); await ctx.close();
  }

  if (mine("Colours, one after the other"))
  { // the page grows in the new colour for half a second: what you press meanwhile counts, and the tab stays alive (Chrome 158 crashed)
    const { ctx, pg } = await phone("#course"); let dead = false; pg.on("crash", () => { dead = true; });
    await pg.evaluate(() => OPEN_SETTINGS("look")); await pg.waitForTimeout(600); const got = [];
    for (const v of ["teal", "violet", "pink", "orange", "teal", "pink"]) { const b = await pg.evaluate(v => { const r = [...document.querySelectorAll('[data-set="accent"] button')].find(b => b.dataset.v === JSON.stringify(v)).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, v).catch(() => null); if (!b) break; await pg.mouse.click(...b).catch(() => {}); await pg.waitForFunction(v => SET.accent === v, v, { timeout: 1500, polling: 30 }).catch(() => {}); got.push(await pg.evaluate(() => SET.accent).catch(() => "crash")); }
    check(!dead && got.join() === "teal,violet,pink,orange,teal,pink", "colours pressed quickly one after the other each take effect, and nothing crashes", got); await ctx.close().catch(() => {});
  }

  if (mine("Random taps"))
  for (const seed of SEEDS) {
    const { ctx, pg } = await phone("#course");
    const n = await pg.evaluate(async seed => {
      let s = seed * 7919 + 1; const rnd = k => (s = (s * 48271) % 2147483647) % k; let n = 0;
      confirm = () => false; alert = () => {}; prompt = () => null; window.open = () => null;
      const pages = ["course", "arena", "tracker", "atlas", "drill", "mock", "topics", "roadmap", "coach", "trends", "solve-w1", "c-py.vars", "ch-2"];
      const t0 = performance.now();
      while (performance.now() - t0 < 12000 || (n <= 100 && performance.now() - t0 < 60000)) {   // a busy machine gets more time
        if (n % 25 === 0) location.hash = pages[rnd(pages.length)];
        if (n % 40 === 7) store.mergeRemote({ solved: JSON.stringify({ ["z" + n]: 1 }) }, { solved: Date.now() });
        const v = [...document.querySelectorAll("a[href^='#'],button,summary,input[type=checkbox]")].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.bottom > 0 && b.top < innerHeight && !e.disabled; });
        const e = v[rnd(v.length || 1)]; if (e) { e.click(); n++; } window.scrollBy(0, rnd(700) - 200); await new Promise(r => setTimeout(r, 25));
      }
      await new Promise(r => setTimeout(r, 1200)); return { n, wide: document.documentElement.scrollWidth - innerWidth };
    }, seed).catch(e => ({ n: 0, wide: String(e).slice(0, 160) }));
    check(n.n > 100 && n.wide <= 0, `seed ${seed}: ${n.n} taps, no sideways overflow`, n);
    await ctx.close();
  }

  if (mine("A phone with a notch, held sideways"))
  {
    const { ctx, pg } = await phone("#course"), cdp = await ctx.newCDPSession(pg), IN = 47; await pg.setViewportSize({ width: 844, height: 390 }); await pg.evaluate(() => { SET.anim = "off"; saveSettings(); });   // measured where things rest
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 0, left: IN, right: IN, bottom: 21 } });
    // what can be read or pressed and still lies under the notch or in the round corners
    const under = root => pg.evaluate(([root, IN]) => [...$(root).querySelectorAll("h1, h2, .lede, p, button, summary, input, a")].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" && !e.closest(".vh, .xkeys, [aria-hidden=true]")).filter(e => { const g = document.createRange(); g.selectNodeContents(e); const b = e.getBoundingClientRect(), r = e.matches("input, .icon, .go") ? b : g.getBoundingClientRect(), right = Math.min(r.right, b.right); return r.width && right > 0 && r.left < innerWidth && (r.left < IN - 1 || right > innerWidth - IN + 1); }).map(e => (e.id || e.className || e.tagName) + " " + e.textContent.slice(0, 20)), [root, IN]);
    const bad = []; for (const h of ["home", "ch-4", "c-dsa.hashing", "solve-h1"]) { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(700); const u = await under("main .view.on"); if (u.length) bad.push([h, u.slice(0, 4)]); }
    for (const [open, root] of [[() => DRAWER.open("side"), "#side"], [() => { drawToc(); DRAWER.open("toc"); }, "#toc"], [() => OPEN_SETTINGS("look"), "#settings"]]) { await pg.evaluate(() => { DRAWER.close(); location.hash = "c-dsa.hashing"; }); await pg.waitForTimeout(500); await pg.evaluate(open); await pg.waitForTimeout(600); const u = await under(root); if (u.length) bad.push([root, u.slice(0, 4)]); }
    check(!bad.length, "pages, menu, contents and Settings keep out of it", bad); await ctx.close();
  }
  if (mine("The scroll bars"))
  {
    const b2 = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] }), ctx = await b2.newContext({ viewport: { width: 1280, height: 760 }, ...noSW }), pg = await ctx.newPage(); pg.on("pageerror", e => errors.push(e.message)); await pg.route(OTHERS, r => r.abort());
    await pg.goto(URL + "#solve-h1"); await pg.waitForTimeout(900); await pg.evaluate(() => { SET.anim = "off"; saveSettings(); WS.ed.set(Array(60).fill("x = 1  # " + "a long line ".repeat(20)).join("\n")); });
    // one way for each bar: nothing may switch the page's own look off. How strong a bar is on its ground, and its room
    const bar = q => pg.evaluate(q => { const e = document.querySelector(q), s = getComputedStyle(e), t = getComputedStyle(e, "::-webkit-scrollbar-thumb"), c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), rgb = () => [...c.getImageData(0, 0, 1, 1).data].slice(0, 3), lum = x => x.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
      const under = []; for (let n = e; n; n = n.parentElement) under.unshift(getComputedStyle(n).backgroundColor); for (const u of under) { c.fillStyle = u; c.fillRect(0, 0, 1, 1); } const g = lum(rgb()); c.fillStyle = t.backgroundColor; c.fillRect(0, 0, 1, 1); const f = lum(rgb());
      return { own: s.scrollbarWidth + " " + s.scrollbarColor, k: (Math.max(f, g) + .05) / (Math.min(f, g) + .05), round: parseFloat(t.borderTopLeftRadius) > 4, room: getComputedStyle(e, "::-webkit-scrollbar").width }; }, q), off = [];
    for (const theme of ["light", "forest", "sepia", "nord", "dark", "amoled"]) { await pg.evaluate(t => { SET.theme = t; saveSettings(); }, theme);
      for (const [q, hash] of [[".cmw .cm-scroller", "solve-h1"], ["#ws-left", "solve-h1"], ["#side", "course"], ["body", "course"]]) { if (await pg.evaluate(() => curView) !== hash) { await pg.evaluate(h => { location.hash = h; }, hash); await pg.waitForTimeout(500); }
        if (q !== "body") { await pg.mouse.move(1270, 750); const away = await bar(q); if (away.k > 1.05) off.push([theme, q, "seen without the mouse", away]); await pg.evaluate(() => 0); const r = await pg.evaluate(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left + r.width / 2, r.top + 60]; }, q); await pg.mouse.move(...r); await pg.waitForTimeout(60); }
        const x = await bar(q); if (x.own !== "auto auto" || x.k < 2.9 || x.k > 7.5 || !x.round || x.room !== "12px") off.push([theme, q, x]); } }
    check(!off.length, "page, menu, panels and editor have the same bar in every theme: easy to see, no glow, and a panel's only while the mouse is in it", off);
    await pg.evaluate(() => { SET.theme = "light"; saveSettings(); window.scrollTo(0, 300); }); const W = () => pg.evaluate(() => [document.body.getBoundingClientRect().width, document.querySelector(".view.on").getBoundingClientRect().left].join()), w0 = await W(); await pg.evaluate(() => OPEN_SETTINGS("layout")); await pg.waitForTimeout(200); const w1 = await W(), set = await bar("#set-body"); await pg.evaluate(() => { document.querySelector("#settings").close(); document.querySelector(".view.on").style.cssText = "height:100px;overflow:hidden"; }); await pg.waitForTimeout(100); const w2 = await W();
    check(w0 === w1 && w0 === w2 && set.own === "auto auto", "the page keeps its width when a window opens and when it is too short to scroll", [w0, w1, w2, set]);
    const hid = await pg.evaluate(() => [".tocscr", ".wtabs", ".xkeys"].map(q => { const e = document.querySelector(q) || Object.assign(document.createElement("div"), { className: q.slice(1) }); if (!e.isConnected) document.body.append(e); return getComputedStyle(e).scrollbarWidth; }).join()); check(hid === "none,none,none", "lists that hide their bar on purpose still do", hid); await ctx.close();
    for (const [name, o] of [["a phone", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }], ["a high-contrast mode", { viewport: { width: 1280, height: 760 }, forcedColors: "active" }]]) { const c = await b2.newContext({ ...o, ...noSW }), p = await c.newPage(); await p.route(OTHERS, r => r.abort()); await p.goto(URL + "#course"); await p.waitForTimeout(500); const g = await p.evaluate(() => [getComputedStyle(document.documentElement).scrollbarGutter, getComputedStyle(document.body, "::-webkit-scrollbar").width].join()); check(g === "auto,auto", name + " keeps its own bars", g); await c.close(); }
    await b2.close();
  }
  check(!errors.length, "no page errors", [...new Set(errors)].slice(0, 6));
  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed"); process.exit(failures ? 1 : 0);
})();
