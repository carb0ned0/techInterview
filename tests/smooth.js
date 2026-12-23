// Smoothness and "nothing jumps" checks on a phone-size page, with real touch input.
// Usage: node tests/smooth.js [path-to-html] [--seeds=1,2,3]
const path = require("path"), { chromium } = require("playwright");
const URL = "file://" + path.resolve(process.argv.find(a => a.endsWith(".html")) || path.join(__dirname, "..", "index.html"));
const SEEDS = ((process.argv.find(a => a.startsWith("--seeds=")) || "").slice(8) || "1,2").split(",").map(Number);
let failures = 0;
const check = (ok, name, info) => { console.log((ok ? "  ✓ " : "  ✗ ") + name + (ok || info === undefined ? "" : " " + JSON.stringify(info))); if (!ok) failures++; };

(async () => {
  const browser = await chromium.launch(), errors = [];
  const phone = async hash => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await ctx.route(/^https?:/, r => r.abort());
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

  console.log("Swipes");
  {
    const { ctx, pg, drag } = await phone("#c-py.vars");
    await pg.evaluate(() => window.scrollTo(0, 600)); await pg.waitForTimeout(200);
    await drag(350, 600, 120, .8, () => pg.evaluate(() => {
      window._op = []; addEventListener("touchend", () => { const f = () => { _op.push(+getComputedStyle(document.querySelector("#toc .tocgrp")).opacity); if (_op.length < 15) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { once: true, capture: true });
    }));
    await pg.waitForTimeout(600);
    const r = await pg.evaluate(() => ({ y: scrollY, d: DRAWER.which(), op: Math.min(..._op) }));
    check(r.d === "toc", "a slanted swipe opens the contents", r);
    check(Math.abs(r.y - 600) < 3, "the page doesn't scroll during the swipe", r.y);
    check(r.op > .95, "the entries don't fade out and in again on release", r.op);
    await pg.evaluate(() => DRAWER.close()); await pg.waitForTimeout(400);

    // a busy phone passes on only a few finger moves: the panel must still open, and a held finger isn't a fling
    const few = async (xs, wait) => {
      const c = await ctx.newCDPSession(pg), send = (type, x) => c.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: 500 }] });
      await send("touchStart", 350); for (const x of xs) { await send("touchMove", x); await pg.waitForTimeout(wait); } await send("touchEnd"); await pg.waitForTimeout(500);
      const w = await pg.evaluate(() => DRAWER.which()); await pg.evaluate(() => DRAWER.close()); await pg.waitForTimeout(400); return w;
    };
    const f1 = await few([160, 130], 300), f2 = await few([330, 290, 270], 200);
    check(f1 === "toc" && f2 === null, "two finger moves are enough to open; a short drag that stops springs back", [f1, f2]);

    const code = await pg.evaluate(async () => {
      const p = [...document.querySelectorAll("#concept pre")].find(p => p.scrollWidth <= p.clientWidth + 40 && p.offsetHeight > 50) || document.querySelector("#concept pre");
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

  console.log("Long lists");
  {
    const { ctx, pg } = await phone("#arena");
    const a = await pg.evaluate(async () => {
      const rows = () => document.querySelectorAll("#af-table tr.pr").length, n0 = rows(), total = PB.length, count = parseInt(document.querySelector("#af-count").textContent);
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
    await pg.fill("#af-q", ""); await pg.evaluate(() => { location.hash = "tracker"; }); await pg.waitForTimeout(400);
    const t = await pg.evaluate(async () => { const n = () => document.querySelectorAll("#tr-list .crow").length, a = n(); for (let i = 0; i < 30 && n() < CONS.length; i++) { window.scrollTo(0, 1e7); await new Promise(r => setTimeout(r, 80)); } return [a, n(), CONS.length]; });
    check(t[0] < t[2] && t[1] === t[2], "the tracker's list reaches every lesson", t);
    await ctx.close();
  }

  console.log("Lesson editors, Back and section links");
  {
    const { ctx, pg } = await phone("#c-py.vars");
    await pg.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight - 1600)); await pg.waitForTimeout(300);
    const y0 = await pg.evaluate(() => scrollY); check(await pg.evaluate(() => !!document.querySelector("#concept .lexr .cm-editor, #concept .scratch .cm-editor")), "the lesson's code editors are built");
    await pg.evaluate(() => { location.hash = "arena"; }); await pg.waitForTimeout(500); await pg.evaluate(() => histGo(-1)); await pg.waitForTimeout(900);
    const y1 = await pg.evaluate(() => scrollY); check(Math.abs(y1 - y0) < 5, "Back returns to the same place in a lesson", [y0, y1]);
    await ctx.close();
  }

  console.log("Progress arriving from another device");
  {
    const { ctx, pg } = await phone("#c-py.vars");
    const far = d => pg.evaluate(d => { const t = Date.now() + 5000, ts = {}, o = {}; for (const k in d) { o[k] = JSON.stringify(d[k]); ts[k] = t; } store.mergeRemote(o, ts); }, d);
    await pg.waitForTimeout(500); await pg.evaluate(() => { window.scrollTo(0, 3000); window._el = document.querySelector("#concept").firstElementChild; }); await pg.waitForTimeout(200);
    await far({ solved: { h1: 1 } }); await pg.waitForTimeout(500);
    const r = await pg.evaluate(() => ({ y: scrollY, same: document.querySelector("#concept").firstElementChild === _el, s: !!solved.h1 }));
    check(r.y === 3000 && r.same && r.s, "a lesson stays exactly where it was, and has the new progress", r);
    await pg.evaluate(() => { location.hash = "course"; }); await pg.waitForTimeout(400);
    const pct0 = await pg.evaluate(() => { window.scrollTo(0, 900); return document.querySelector(".cphero .ring").dataset.f; });
    await far({ solved: await pg.evaluate(() => Object.fromEntries(PB.map(p => [p.id, 1]))) }); await pg.waitForTimeout(300);
    const cr = await pg.evaluate(() => [document.querySelector(".cphero .ring").dataset.f, scrollY]);
    check(+cr[0] > +pct0 && cr[1] === 900, "the course page shows the new percentage without moving", [pct0, cr]);
    await pg.evaluate(() => { location.hash = "solve-w1"; }); await pg.waitForTimeout(700);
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
    await ctx.close();
  }

  console.log("Panels at the screen edge (mouse)");
  for (const width of [1366, 800]) {
    const ctx = await browser.newContext({ viewport: { width, height: 800 } }); await ctx.route(/^https?:/, r => r.abort());
    const pg = await ctx.newPage(); pg.on("pageerror", e => errors.push("edge: " + e.message)); await pg.goto(URL + "#c-py.vars"); await pg.waitForTimeout(900);
    const mv = async (x, y = 400, ms = 700) => { await pg.mouse.move(x, y, { steps: 4 }); await pg.waitForTimeout(ms); };
    const st = () => pg.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), s = r("#side"), t = r("#toc"); return { w: DRAWER.which(), side: getComputedStyle(document.querySelector("#side")).visibility === "visible" && s.width > 0 && s.left >= 0, toc: Math.round(t.right) <= innerWidth && getComputedStyle(document.querySelector("#toc")).visibility === "visible", dim: +getComputedStyle(document.querySelector("#scrim")).opacity, y: scrollY, foc: document.activeElement.id }; });
    const mid = width / 2;
    await mv(mid); await mv(3, 700); check((await st()).w === null, `${width}px: off by default, the left edge does nothing`);
    await mv(mid); await mv(width - 3, 760); check((await st()).w === null, `${width}px: off by default, nor does the right edge away from the dashes`);
    // the rail of dashes: always there, one per section, opens the contents
    const rail = () => pg.evaluate(() => { const r = document.querySelector("#toc-rail"), b = r.getBoundingClientRect(), on = r.querySelector(".on"); return { n: r.children.length, toc: TOC.length, x: b.left + b.width / 2, y: b.top + b.height / 2, on: on && on.dataset.tgt, clear: Math.min(...[...r.children].map(i => i.getBoundingClientRect().left)) >= document.querySelector("#concept").getBoundingClientRect().right - 2 }; });
    const r0 = await rail(); check(r0.n === r0.toc && r0.n > 5 && r0.on && r0.clear, `${width}px: a dash for every section, clear of the text`, r0);
    await mv(r0.x, r0.y, 700); const o = await st(); check(o.w === "toc" && o.toc && o.dim === 0, `${width}px: pointing at the dashes opens the contents`, o);
    const names = await pg.evaluate(() => [...document.querySelectorAll("#toc-list .tocl")].map(a => a.textContent.trim())); check(new Set(names).size === names.length, `${width}px: no section is listed twice`, names);
    for (const want of ["Exercise", "Glossary", "Learn"]) {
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
      await mv(mid); await pg.evaluate(() => { location.hash = "solve-w1"; }); await pg.waitForTimeout(700); await pg.evaluate(() => { WS.ed.set(""); WS.ed.focus(); });
      await mv(3); await pg.keyboard.type("x = 1"); const t = await st(); check(t.w === "side" && await pg.evaluate(() => WS.ed.get()) === "x = 1", "typing carries on in the editor while the menu is out", t);
      await mv(mid); await pg.click("#sb-toggle"); await pg.waitForTimeout(300); check(await pg.evaluate(() => !document.body.classList.contains("sb-hidden") && getComputedStyle(document.querySelector("#side")).position === "sticky"), "☰ pins the menu open");
      await pg.click("#sb-toggle"); await pg.click("#set-btn"); await pg.click('[data-set="edge"] button[data-v="false"]'); await pg.keyboard.press("Escape");
      check(await pg.evaluate(() => SET.sb && !SET.edge && !document.body.classList.contains("sb-hidden")), "turning it off brings the menu back");
    }
    await ctx.close();
  }

  console.log("Random taps");
  for (const seed of SEEDS) {
    const { ctx, pg } = await phone("#course");
    const n = await pg.evaluate(async seed => {
      let s = seed * 7919 + 1; const rnd = k => (s = (s * 48271) % 2147483647) % k; let n = 0;
      confirm = () => false; alert = () => {}; prompt = () => null; window.open = () => null;
      const pages = ["course", "arena", "tracker", "atlas", "drill", "mock", "topics", "roadmap", "coach", "trends", "solve-w1", "c-py.vars", "ch-2"];
      const t0 = performance.now();
      while (performance.now() - t0 < 12000) {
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
  check(!errors.length, "no page errors", [...new Set(errors)].slice(0, 6));
  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed"); process.exit(failures ? 1 : 0);
})();
