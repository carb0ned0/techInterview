// Checks the pages that show the way (js/course.js, js/atlas.js): Today, the course, a chapter, a checkpoint, the tech map and
// the tracker. One thing leads on each page, a finished thing stays in its place with a tick, progress moves only when it has
// changed, the calendar works with the keyboard, and the pages fit a phone, large text and marks that are switched off.
// Usage: node tests/path.js [path-to-html]
// Needs: npm i playwright && npx playwright install chromium.
const { browser: engine, phone } = require("./browser");
const path = require("path");

const file = path.resolve(process.argv.find(a => a.endsWith(".html")) || path.join(__dirname, "..", "index.html"));
// over http, as people use it: when a file:// page loads again, the browser sometimes forgets everything it had stored
const TYPE = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" }, root = require("path").dirname(file);
const server = require("http").createServer((q, a) => { const f = require("path").join(root, decodeURIComponent(q.url.split(/[?#]/)[0])); require("fs").readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { "content-type": TYPE[require("path").extname(f)] || "application/octet-stream" }); a.end(d); }); });
let URL;
let failures = 0;
const check = (ok, msg, extra) => { console.log((ok ? "  ✓ " : "  ✗ ") + msg + (ok || extra === undefined ? "" : "  →  " + JSON.stringify(extra))); if (!ok) failures++; };

// runs in the page: learn(ids) finishes lessons, due(id) makes a lesson's cards due, solve(problems) solves now, all the way the app stores it
const SEED = `window.chap = n => courseChapters().find(c => c.no === n);
window.learn = ids => { for (const id of ids) { const c = CI[id]; if (c.exr) solved[c.exr] = 1; for (const x of lessonList(c)) if (x.t < 3) { if (x.p) solved[x.p.id] = 1; else xatt[xrKey(c, x.i)] = "a written attempt that is long enough to count"; }
  mcqOf(c).forEach(q => { mcqSt[q.k] = { v: q.o ? q.a : [].concat(q.ans)[0], ok: true, t: 1 }; }); cst[id] = Object.assign({}, cst[id], { o: 1, v: 1, r: 1, sm: 1 }); }
  store.set("solved", solved); store.set("xatt", xatt); store.set("mcq", mcqSt); store.set("cst", cst); };
window.due = id => { conQs(CI[id]).forEach(q => { srs[q.k] = { b: 1, n: 1, t: Date.now() - 2 * DAY, due: Date.now() - 36e5 }; }); store.set("srs", srs); };
window.solve = ps => { const at = store.get("solvedAt", {}); ps.forEach(p => { solved[p.id] = 1; at[p.id] = Date.now() + 5; }); store.set("solved", solved); store.set("solvedAt", at); };
window.pass = no => { const cp = store.get("cp", {}); cp[cpKey(chap(no))] = { start: 1, pass: Date.now() }; store.set("cp", cp); };
window.seen = e => !!e && e.getClientRects().length > 0;
window.filled = sec => $$(sec + " .go").filter(seen);
// what moves because of its value: a ring that arrives with the page isn't meant
window.moving = sec => [...new Set(document.getAnimations().map(a => a.effect.target).filter(e => e && !e.matches(".ring")).map(e => e.closest(sec + " [data-g]")).filter(Boolean).map(e => e.dataset.g))].sort();`;

(async () => {
  const browser = await engine.launch(), errors = [];
  await new Promise(ok => server.listen(0, "127.0.0.1", ok)); URL = `http://127.0.0.1:${server.address().port}/${require("path").basename(file)}`;
  const open = async (size, hash, settings) => {
    const ctx = await browser.newContext(Object.assign({ serviceWorkers: "block" }, size === "phone" ? phone(360, 740) : { viewport: { width: 1440, height: 900 } }));
    await ctx.addInitScript(s => { if (!localStorage.getItem("tic:settings")) localStorage.setItem("tic:settings", JSON.stringify(Object.assign({ anim: "off" }, s))); if (!localStorage.getItem("tic-device:order")) localStorage.setItem("tic-device:order", "new 1"); }, settings || {});   // order: not a device from before the first chapter moved
    const pg = await ctx.newPage(); pg.on("pageerror", e => errors.push(hash + ": " + e.message));
    await pg.goto(URL + hash); await pg.waitForTimeout(700); await pg.addScriptTag({ content: SEED });
    const go = async (h, ms = 450) => { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(ms); };
    return { ctx, pg, go };
  };

  console.log("1. Today: one thing leads, and what is done stays");
  {
    const { ctx, pg, go } = await open("desk", "#home");
    const a = await pg.evaluate(() => ({ filled: filled("#home").map(b => b.textContent.trim()), stats: $$("#home .stat").length, rows: $$("#td-new .tdo").length, how: $$("#home .hiw li b").map(b => b.textContent), parts: $$("#home .pls i").length, cur: $$("#home .pls .now").length, list: $$("#home .phase").length, say: $("#home .lede").textContent }));
    check(a.filled.length === 1 && a.filled[0] === "Start here" && a.rows === 1 && a.stats === 0 && /^Welcome/.test(a.say), "somebody new gets one first step, and no row of zeros", a);
    check(a.how.join() === "Learn,Practise,Keep" && a.parts === 29 && a.cur === 1 && !a.list, "with how it works in three words, and the way ahead as one small line, not a list", a);

    // chapter 1 is learned, two of its lessons have cards due, and its checkpoint waits
    const ids = await pg.evaluate(() => { const L = chap(1).ls.map(c => c.id); learn(L); due(L[0]); due(L[1]); return L; });
    await go("tracker"); await go("home");
    const today = () => pg.evaluate(() => ({ keep: $$("#td-keep .tdo").map(r => (r.classList.contains("ok") ? "✓ " : r.classList.contains("now") ? "> " : "") + r.querySelector("b").textContent), next: $$("#td-new .tdo").map(r => (r.classList.contains("ok") ? "✓ " : r.classList.contains("now") ? "> " : "") + r.querySelector("b").textContent), filled: filled("#home").length, say: $("#home .lede").textContent, mark: $("#home .daymark").getAttribute("aria-label") }));
    let t = await today();
    check(/^> Review \d+ cards$/.test(t.keep[0]) && t.keep[1] === "Take the checkpoint of Chapter 1" && t.keep.length === 2 && t.filled === 1 && /^About \d+ minutes? of review/.test(t.say), "the first thing due has the only filled button, and the page says how long it takes", t);
    const hit = await pg.evaluate(() => { const r = $("#td-keep .tdo").getBoundingClientRect(); return [.02, .5, .97].map(x => { const e = document.elementFromPoint(r.left + r.width * x, r.top + r.height / 2).closest("a"); return e && e.hash; }); });
    check(hit.every(h => h === "#drill"), "the whole row is one link", hit);

    await pg.evaluate(() => dueQs().forEach(q => rate(q.k, 3))); await go("tracker"); await go("home"); t = await today();
    const said = await pg.evaluate(() => [".small", ".vh"].map(s => ($("#td-keep .tdo " + s) || {}).textContent || ""));
    check(t.keep[0] === "✓ Review your cards" && t.keep[1] === "> Take the checkpoint of Chapter 1" && t.filled === 1 && /^You reviewed \d+ today/.test(said[0]) && /done/.test(said[1]), "reviewed cards keep their row, with a tick, and the next thing takes the filled button", [t, said]);
    check(!/first part/.test(t.mark), "the first leaf of the mark waits for the whole first part", t.mark);

    await pg.evaluate(() => pass(1)); await go("tracker"); await go("home"); t = await today();
    check(t.keep.length === 3 && t.keep.slice(0, 2).every(x => /^✓/.test(x)) && t.keep[2] === "That's all of today's review" && /^> Lesson/.test(t.next[0]) && t.filled === 1 && t.mark === "The first part of today's list is done", "when the whole first part is done the page says so, and the new lesson leads", t);
    const first = await pg.evaluate(() => { const c = lessonInfo($("#td-new .tdl").hash.slice(3)).c; learn([c.id]); return c.n; });
    await go("tracker"); await go("home"); t = await today();
    const more = await pg.evaluate(() => { const r = $("#td-new .tdo"), a = r.querySelector("a.btn"); return [a && a.textContent.trim(), a && a.hash, "#c-" + nextLesson().c.id]; });
    check(t.next[0] === "✓ Lesson: " + first && /^Next: \d+\.\d+/.test(more[0] || "") && more[1] === more[2] && t.filled === 1, "a finished lesson stays on the list too, with a way on to the next one", [t.next, more]);

    await pg.evaluate(() => { const k = "tic-device:today", P = JSON.parse(localStorage.getItem(k)); P.d = "2020-01-01"; localStorage.setItem(k, JSON.stringify(P)); }); await go("tracker"); await go("home"); t = await today();
    check(t.keep.length === 1 && t.keep[0] === "✓ Nothing is due" && !t.next.some(x => x.includes(first)), "the next day begins with a new list", t);
    const night = await pg.evaluate(async () => { const D = Date, at = () => [$("#home .hhd").textContent, JSON.parse(localStorage.getItem("tic-device:today")).d], a = at(), y = 9 * 36e5 + 864e5; logActivity("r"); $("#home").focus();
      window.Date = class extends D { constructor(...x) { if (x.length) super(...x); else super(D.now() + y); } static now() { return D.now() + y; } }; const b = at(); document.dispatchEvent(new Event("visibilitychange")); await new Promise(r => setTimeout(r, 100)); const c = at(); window.Date = D; $("#home")._onShow(); return [a, b, c].map(String); });
    check(night[0] === night[1] && night[2] !== night[0] && night[2].split(",")[0] !== night[0].split(",")[0], "a tab that was left open over night: when you come back, the page is today's", night);
    await pg.evaluate(() => { const P = JSON.parse(localStorage.getItem("tic-device:today")); learn([P.les]); solved[P.code] = 1; store.set("solved", solved); logActivity("e"); }); await go("tracker"); await go("home"); t = await today();
    check(t.keep.join() === "✓ Nothing is due" && t.next.length === 3 && t.next.every(x => /^✓/.test(x)) && /^You've done everything/.test(t.say) && t.mark === "Everything on today's list is done", "a day with nothing to review can be finished too, and says so", t);

    // a checkpoint that waits, and then a lesson of its chapter is opened again: it hasn't been passed, so nothing says so
    await pg.evaluate(() => learn(chap(2).ls.map(c => c.id))); await go("tracker"); await go("home"); const wait = (await today()).keep.join();
    await pg.evaluate(() => mcqReset(mcqOf(chap(2).ls[0]).map(q => q.k))); await go("tracker"); await go("home"); const gone = await pg.evaluate(() => $("#td-keep").innerText);
    check(/Take the checkpoint of Chapter 2/.test(wait) && !/Chapter 2|Passed/.test(gone), "a checkpoint that isn't due any more leaves the list, without a tick", [wait, gone]);
    await ctx.close();
  }

  console.log("2. The course and a chapter: where you are");
  {
    const { ctx, pg, go } = await open("desk", "#home");
    await pg.evaluate(() => { learn([1, 2].flatMap(n => chap(n).ls.map(c => c.id))); learn(chap(3).ls.slice(0, 2).map(c => c.id)); pass(1); }); await go("course");
    const course = () => pg.evaluate(() => { const look = e => { const s = getComputedStyle(e); return s.backgroundColor + s.backgroundImage + s.borderTopColor + s.borderLeftWidth; }, rest = $("#course .chcard:not(.done,.now)");
      return { filled: filled("#course").map(b => b.hash), now: $$("#course .chcard[aria-current=step]").map(c => c.hash), badge: $$("#course .chbadge").map(b => b.closest(".chcard").hash), calm: $$("#course .chcard.done").every(c => look(c) === look(rest)), part: $("#course .partprog .small").textContent, bar: $("#course .partprog .pbar").getAttribute("aria-valuenow") || $("#course .partprog .pbar span").style.width, left: $("#course .chcard[href='#ch-tools']").innerText }; });
    let c = await course();
    check(c.filled.length === 1 && c.now.join() === "#ch-patterns", "the chapter with the next lesson is the only one marked, and Continue is the only filled button", c);
    check(c.badge.join() === "#ch-python" && c.calm, "a finished chapter has a small tick, and otherwise looks like the others", c);
    check(/^99%/.test(c.part) && /24 of 24 lessons done, a checkpoint left/.test(c.part) && /Checkpoint left/.test(c.left), "a part isn't full while a checkpoint is missing, and says what is missing", c);
    const rows = await pg.evaluate(() => { const by = {}; for (const e of $$("#course .chcard")) { const r = e.getBoundingClientRect(); (by[Math.round(r.top + scrollY)] = by[Math.round(r.top + scrollY)] || []).push([Math.round(r.height), Math.round(e.querySelector(".chno").getBoundingClientRect().top - r.top), Math.round(e.querySelector(".lpips").getBoundingClientRect().top - r.top), Math.round(e.querySelector(".chmeta").getBoundingClientRect().bottom - r.top)].join()); } return [Object.values(by).filter(x => x.length > 1).length, Object.values(by).filter(x => new Set(x).size > 1)]; });
    check(rows[0] > 5 && rows[1].length === 0, "cards in a row are equally high, with their numbers, marks and counts on one line", rows);
    await pg.evaluate(() => pass(2)); await go("home"); await go("course"); c = await course();
    check(/^100%/.test(c.part) && !/left/.test(c.part) && c.badge.length === 2, "with that checkpoint passed the part is full", c);
    await pg.waitForFunction(() => $("#toc-list .pip.s2")); const says = await pg.evaluate(() => $$("#toc-list .tocl").map(a => [$(".pip", a).className.slice(-2), a.textContent.trim().replace(/^.*?(, done|\d+%)?$/, "$1")]));
    check(says[0].join() === "s2,, done" && /^s1,\d+%$/.test(says[1].join()) && says.slice(2).every(x => x.join() === "s0,"), "beside the course a finished part has its tick, one that has begun its percent, never both", says);

    await go("ch-3");
    const ch = await pg.evaluate(() => ({ filled: filled("#chapter").map(b => b.hash), next: $$("#chapter .lrow[aria-current=step]").map(r => r.hash + " " + r.querySelector(".lrlab").textContent.trim()), want: "#c-" + chap(3).ls[2].id, n: $$("#chapter .llist > li").length, les: chap(3).ls.length, last: $("#chapter .llist > li:last-child a").hash, dash: $("#chapter .mk4").textContent.trim(), labels: $$("#chapter .lrow").slice(0, 2).map(r => r.querySelector(".lrlab").textContent.trim()) }));
    check(ch.next.join() === ch.want + " Next" && ch.filled.join() === ch.want, "a chapter marks its next lesson, and Continue leads to it", ch);
    check(ch.n === ch.les + 1 && ch.last === "#cp-patterns" && ch.labels.every(l => /Done|Mastered/.test(l)), "the checkpoint is the last station of the same list", ch);
    check(ch.dash === "Learn, practise, test, summary", "the key says what the four dashes are", ch.dash);
    const rings = await pg.evaluate(() => [[.5, 27], [1, 27], [.5, 46]].map(([f, size]) => { const e = document.createElement("p"); e.innerHTML = ringSVG(f, size); return e.textContent.trim() + (e.querySelector("b .ic") ? "tick" : ""); }));
    check(rings.join() === ",tick,50%", "a small ring has no number in it, only a tick when it's full", rings);
    // the menu stands beside the page: only the page's own button is filled. In the drawer of a small window Continue is the filled one
    await pg.evaluate(() => { const p = document.createElement("i"); p.id = "ac"; p.hidden = true; p.style.color = "var(--ac)"; document.body.append(p); });
    const full = () => pg.evaluate(() => { const ac = getComputedStyle($("#ac")).color; return $$("a,button,.btn").filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return seen(e) && s.visibility === "visible" && +s.opacity && s.backgroundColor === ac && r.height > 30 && r.top < innerHeight && r.bottom > 0 && r.right > 0; }).map(e => e.textContent.trim().slice(0, 40)); });
    const each = {}; for (const h of ["home", "course", "ch-3", "c-dsa.two"]) { await go(h); each[h] = await full(); }
    check(Object.values(each).every(x => x.length === 1), "each page has one filled button, menu and contents included", each);
    const odd = []; for (const h of ["nothing-here", "100%", "ch-3/%E0%A4%A"]) { const p2 = await ctx.newPage(); p2.on("pageerror", e => errors.push(h + ": " + e.message)); await p2.goto(URL + "#" + h); await p2.waitForTimeout(700); odd.push(await p2.evaluate(() => ($(".view.on") || {}).id)); await p2.close(); }
    check(odd.join() === "course,course,chapter", "an address that leads nowhere, or is cut off in the middle, still opens the app", odd);
    // the column with the contents takes or leaves its room before a page is painted: nothing is pushed aside a moment later
    const aside = []; for (const h of ["course", "tracker", "c-dsa.two", "drill", "python", "home", "ch-3", "solve-h1"]) { const [was, is] = await pg.evaluate(async h => { const at = () => { const r = $(".view.on").getBoundingClientRect(); return [r.x, r.width].map(Math.round).join("+"); }, there = new Promise(r => addEventListener("hashchange", r, { once: true })); location.hash = h; await there; const a = at(); await new Promise(r => setTimeout(r, 500)); return [a, at()]; }, h); if (was !== is) aside.push([h, was, is]); }
    check(!aside.length, "a page stands in its place at once, with contents beside it or without", aside);
    await pg.setViewportSize({ width: 900, height: 800 }); await go("tracker"); await pg.click("#sb-toggle"); await pg.waitForTimeout(400); const drawer = await full();
    check(drawer.length === 1 && /^(Continue|Start here)/.test(drawer[0]), "in the drawer Continue is the filled button", drawer);
    await ctx.close();
  }

  console.log("3. A checkpoint");
  {
    const { ctx, pg, go } = await open("desk", "#cp-3");
    const cp = () => pg.evaluate(() => { const I = $$("#chapter .cprule i"); return { leaves: I.length, spare: I.findIndex(i => i.classList.contains("spare")), full: $$("#chapter .cprule b").length, say: $("#chapter .cpstats b").textContent, filled: filled("#chapter").map(b => b.hash || b.id), named: cpList(chap(3)).filter(p => $("#chapter").textContent.includes(p.t)).length, mark: $("#chapter .daymark").getAttribute("aria-label"), focus: document.activeElement.hash || document.activeElement.id }; });
    let s = await cp(); const ps = await pg.evaluate(() => cpList(chap(3)).map(p => "#solve-" + p.id));
    check(s.leaves === 6 && s.spare === 5 && s.full === 0 && /5 of 6/.test(s.say) && s.filled.join() === "cp-start", "the rule stands there as leaves: five to pass, one to spare", s);
    check(s.named === 0, "no problem is named before the start", s);
    await pg.focus("#cp-start"); await pg.keyboard.press("Enter"); await pg.waitForTimeout(300); s = await cp();
    check(s.named === 6 && s.filled.join() === ps[0] && s.focus === ps[0], "with the keyboard, Start hands the focus on to the first problem", s);
    await pg.evaluate(() => solve(cpList(chap(3)).slice(0, 2))); await go("home"); await go("cp-3"); s = await cp();
    check(s.full === 2 && s.say === "2 of 6 solved, 3 more to pass" && s.filled.join() === ps[2] && /not passed yet/.test(s.mark), "each solved problem fills a leaf, and the button leads to the next one", s);
    await pg.evaluate(() => solve(cpList(chap(3)).slice(2, 5))); await go("home"); await go("cp-3"); s = await cp();
    check(s.full === 5 && /^Passed\./.test(s.say) && s.filled.length === 1 && /checkpoint: passed/.test(s.mark) && /12 to go/.test(s.mark), "five leaves pass it, and the mark shows which half of the chapter is done", s);
    await pg.focus("#cp-reset"); await pg.keyboard.press("Enter"); await pg.waitForTimeout(300); s = await cp();
    const kept = await pg.evaluate(() => [!!store.get("cp", {})[4].pass, $("#chapter .cpstats").textContent]);
    check(s.full === 0 && s.focus === "cp-reset" && /^Passed\./.test(s.say) && kept[0] && /0 of 6 solved/.test(kept[1]), "Start over begins the count again, keeps the pass, and keeps the focus", [s, kept]);
    // a sync brings what another device has passed, here while the page is open
    const far = no => pg.evaluate(no => { store.mergeRemote({ cp: JSON.stringify({ [cpKey(chap(no))]: { start: 1, pass: 5 } }) }, { cp: Date.now() + 1e6 }); return $(`#course .chcard[href='#ch-${chap(no).at}']`).innerText; }, no);
    await go("course"); const one = await far(1); await go("cp-4"); await far(2); await pg.click("#cp-start"); const all = await pg.evaluate(() => Object.keys(store.get("cp", {})).join());
    check(/Checkpoint passed/.test(one) && all === "2,3,4,5", "a checkpoint passed on another device shows at once, and a start on this one leaves it alone", [one, all]);
    await ctx.close();
  }

  console.log("4. The five levels are a staircase");
  {
    const { ctx, pg, go } = await open("desk", "#home");
    const d = await pg.evaluate(() => { const cs = CBYD.dsa.slice().sort((a, b) => a.lv - b.lv || a.pr - b.pr), L0 = cs.filter(c => c.lv === 0), L1 = cs.find(c => c.lv === 1); learn(L0.map(c => c.id)); learn([L1.id]); return { l0: L0.length, l1: cs.filter(c => c.lv === 1).length, n: cs.length }; });
    await go("atlas");
    const m = await pg.evaluate(() => { const L = $$("#atlas .lvlegend li").map(e => Math.round(e.getBoundingClientRect().top)), k = $("#atlas .dcard[href='#dom-dsa']"), S = $$(".stairs i", k); return { rise: L.every((y, i) => !i || y < L[i - 1] - 10), n: L.length, names: $$("#atlas .lvlegend b").map(b => b.textContent), steps: S.map(i => i.className + " " + i.textContent), up: S.every((e, i) => !i || e.getBoundingClientRect().top < S[i - 1].getBoundingClientRect().top), label: $(".stairs", k).getAttribute("aria-label"), text: k.innerText, fresh: $("#atlas .dcard[href='#dom-gfx']").innerText, cards: $$("#atlas .dcard").length, doms: DOMS.length }; });
    check(m.n === 5 && m.rise && m.names.join() === "L0 Zero,L1 Foundations,L2 Interview-ready,L3 Deep,L4 Expert", "each level stands higher than the one before", m);
    check(m.cards === m.doms && m.up && /^full L0/.test(m.steps[0]) && /^part L1/.test(m.steps[1]) && /^ L2/.test(m.steps[2]), "a domain's steps are full, part-full or empty", m.steps);
    check(m.label.startsWith(`L0 Zero: ${d.l0} of ${d.l0} done, L1 Foundations: 1 of ${d.l1} done`) && /Reached L0 Zero/.test(m.text) && /Not started/.test(m.fresh), "and say the same in words", [m.label, m.text]);
    await pg.evaluate(() => learn(courseLessons().map(l => l.c).filter(c => c.d === "eng" && c.lv < 2).map(c => c.id))); await go("home"); await go("atlas");
    const lv = await pg.evaluate(() => { const by = {}, y = (s, c, r) => Math.round($(s, c).getBoundingClientRect().top - r.top); for (const c of $$("#atlas .dcard")) { const r = c.getBoundingClientRect(), k = Math.round(r.top + scrollY); (by[k] = by[k] || []).push([Math.round(r.height), y(".ltile", c, r), y(".stairs", c, r), y(".lfacts", c, r)].join()); } return Object.values(by).filter(x => new Set(x).size > 1); });
    check(!lv.length, "neighbours on the tech map stand level: their icons, their steps and what is said under them", lv);
    await go("dom-dsa");
    const g = await pg.evaluate(() => ({ filled: filled("#domain").map(b => b.hash.slice(3)), open: filled("#domain").map(b => !lessonDone(CI[b.hash.slice(3)])), rows: $$("#domain .crow").length, heads: $$("#domain .idx h2").map(h => h.textContent).filter(t => /^L\d/.test(t)) }));
    check(g.filled.length === 1 && g.open[0] && g.rows === d.n && g.heads.length === 5, "a domain has one filled button, for its next lesson, and every lesson under its level", g);
    const here = {}; for (const h of ["atlas", "dom-dsa", "t-heap", "d-parking", "cp-3", "python"]) { await go(h); here[h] = await pg.evaluate(() => $$("#nav [aria-current]").filter(seen).map(a => a.hash.slice(1)).join()); }
    check(here.atlas === "atlas" && here["dom-dsa"] === "atlas" && here["t-heap"] === "t-heap" && here["d-parking"] === "d-parking" && here["cp-3"] === "ch-patterns" && here.python === "python", "the menu marks where you are on every kind of page, on a domain of the tech map too", here); await go("dom-dsa");
    const on = await pg.evaluate(() => { const c = CBYD.dsa.filter(c => c.lv === 1 && !lessonDone(c)).sort((a, b) => a.pr - b.pr).pop(); cst[c.id] = { o: 1, r: 1, v: 1 }; store.set("cst", cst); return c.id; }); await go("tracker");
    const tr = await pg.evaluate(() => ({ next: $("#tracker .dtab a[href='#dom-dsa']").closest("tr").lastElementChild.firstChild.hash.slice(3), list: $$("#tr-list .crow").slice(0, 40).map(a => a.hash.slice(3)), path: courseLessons().slice(0, 40).map(l => l.c.id) })); await go("dom-dsa");
    const to = await pg.evaluate(() => filled("#domain")[0].hash.slice(3)); check(to === on && tr.next === on, "Continue there, and Next up in the tracker, mean the lesson you've begun", [on, to, tr.next]);
    check(tr.list.join() === tr.path.join(), "the tracker lists the lessons in the order of the course", tr.list.slice(0, 5));
    await ctx.close();
  }

  console.log("5. The tracker's calendar");
  {
    const { ctx, pg, go } = await open("desk", "#tracker");
    const none = await pg.evaluate(() => [!!$("#tracker .heat"), ($("#tracker .hnone") || {}).textContent]);
    check(!none[0] && /first square/.test(none[1] || ""), "with no activity yet there is a sentence instead of an empty grid", none);
    const ahead = await pg.evaluate(() => { const at = n => dayKey(plusDays(new Date(), n)), R = []; alog[at(8)] = { r: 1 }; drawTracker(); R.push(!!$("#tracker .heat")); alog[at(0)] = { r: 1 }; drawTracker(); R.push($("#tracker .hfoot p").textContent.trim(), $$("#tracker .td").length); return R; });
    check(ahead.join() === "false,Active on 1 day so far.,1", "a day that another device has reached before this one doesn't count yet", ahead);
    const fill = p => p.evaluate(() => { const at = n => dayKey(plusDays(new Date(), -n)); for (const k in alog) delete alog[k]; Object.assign(alog, { [at(0)]: { r: 3, s: 1 }, [at(1)]: { r: 13 }, [at(2)]: { l: 1 }, [at(9)]: { v: 1 } }); return [1, 9].map(n => dayName(plusDays(new Date(), -n), true)); });
    const [yesterday, nine] = await fill(pg); await go("home"); await go("tracker");
    const cal = await pg.evaluate(() => { const h = $("#tracker .heat"), T = $(".td", h), all = $$(".hw i", h), i = all.indexOf(T); return { sum: $("#tracker .hfoot p").textContent, cls: [0, 1, 2, 3].map(n => all[i - n].className), today: $$(".td", h).length, wide: Math.round(all[all.length - 1].getBoundingClientRect().right - $("#tracker h1").getBoundingClientRect().right), days: $$(".hd i", h).map(x => x.textContent).join(""), months: $$(".hw b", h).filter(b => b.textContent).length }; });
    check(/^Active on 4 days so far\. Longest run: 3 days\. Fullest day: .+, with 13 things\.$/.test(cal.sum), "it says how many days, the longest run and the fullest day", cal.sum);
    check(cal.today === 1 && cal.cls.join() === "h1 td,h3,h1,h0" && cal.days === "MTWTFSS" && cal.months >= 11, "today is marked, more things give a deeper colour, and days and months have names", cal);
    check(Math.abs(cal.wide) <= 2, "its last week ends where the page ends", cal.wide);
    const tip = () => pg.evaluate(() => { const t = $("#tracker .htip"), h = $("#tracker .heat"), b = t.getBoundingClientRect(), w = t.parentElement.getBoundingClientRect(); return { on: !t.hidden, text: t.innerText.replace(/\n+/g, ": "), aria: h.getAttribute("aria-valuetext"), inside: b.left >= w.left - 1 && b.right <= w.right + 1, focus: document.activeElement === h }; });
    // to the calendar with Tab, as somebody without a mouse would
    await pg.evaluate(() => { const b = $$("#tracker a, #tracker button").find(e => $("#tracker .heat").compareDocumentPosition(e) & 4); b.focus(); }); await pg.keyboard.press("Shift+Tab"); let k = await tip();
    check(k.focus && k.on && /^Today, .+: 4 things: 3 cards, 1 problem$/.test(k.text) && k.aria === k.text, "with the keyboard it opens on today and reads out what was done", k);
    await pg.keyboard.press("ArrowUp"); k = await tip();
    check(k.text === yesterday + ": 13 things: 13 cards" && k.aria === k.text, "the arrow keys walk through the days", [k, yesterday]);
    await pg.keyboard.press("Home"); k = await tip(); const home = k; await pg.keyboard.press("End"); k = await tip();
    check(home.on && home.inside && home.text !== k.text && /^Today/.test(k.text) && k.inside, "Home and End go to its two ends, and the note stays inside", [home, k]);
    await pg.keyboard.press("Escape"); k = await tip(); check(!k.on && k.focus, "Escape closes the note and keeps the place", k);
    const at = await pg.evaluate(() => { const all = $$("#tracker .hw i"), r = all[all.indexOf($("#tracker .td")) - 9].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await pg.mouse.move(...at); k = await tip(); await pg.mouse.move(at[0], at[1] + 400); const off = await tip();
    check(k.on && k.text === nine + ": 1 thing: 1 video" && !off.on, "pointing at a square shows its day, and moving away hides it", [k, off]);
    await ctx.close();
  }

  console.log("6. Progress moves from the last value to the new one, and only then");
  {
    const { ctx, pg, go } = await open("desk", "#home", { anim: "full" });
    const id = await pg.evaluate(() => { learn(chap(1).ls.slice(0, 3).map(c => c.id)); return chap(1).ls[3].id; });
    await go("course", 260); const first = await pg.evaluate(() => moving("#course"));
    check(first.includes("course") && first.includes("part:0") && !first.some(x => /^p:/.test(x)), "the ring and the part's bar fill when they are seen for the first time, the 398 marks stand still", first);
    await pg.waitForTimeout(1500); await go("tracker", 900); await go("course", 260); const again = await pg.evaluate(() => moving("#course"));
    check(again.length === 0, "a second visit without a change moves nothing", again);
    await pg.waitForTimeout(1200); await pg.evaluate(id => learn([id]), id); await go("tracker", 900); await go("course", 260);
    const after = await pg.evaluate(() => [moving("#course"), $("#course .ring .num .vh").textContent, $("#course .ring").dataset.f]);
    check(after[0].includes("p:" + id) && after[0].filter(x => /^p:/.test(x)).length === 1 && after[1] === after[2], "after a lesson only its own mark moves, and the page already says the new number", after);
    // the leaves for a checkpoint that has just been passed: where it stands, not on the page you've gone on to meanwhile
    const leaves = await pg.evaluate(async () => { const L = [], wait = ms => new Promise(r => setTimeout(r, ms)); new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.className === "leaf") L.push(curView); }).observe(document.body, { childList: true });
      for (const [no, stay] of [[3, 1200], [4, 300]]) { const cp = store.get("cp", {}); cp[cpKey(chap(no))] = { start: Date.now() - 1000 }; store.set("cp", cp); solve(cpList(chap(no))); location.hash = "cp-" + no; await wait(stay); location.hash = "home"; await wait(1200); } return [L.filter(v => v === "cp-patterns").length, L.filter(v => v !== "cp-patterns")]; });
    check(leaves[0] > 5 && !leaves[1].length, "a passed checkpoint is celebrated on its own page only", leaves);
    await ctx.close();
    const o = await open("desk", "#home"); await o.pg.evaluate(() => learn(chap(1).ls.slice(0, 3).map(c => c.id))); await o.go("course", 120);
    const still = await o.pg.evaluate(() => [moving("#course"), $("#course .rfg").getAttribute("stroke-dasharray"), +$("#course .ring").dataset.f]);
    check(still[0].length === 0 && still[2] > 0 && Math.abs(parseFloat(still[1]) / (2 * Math.PI * 15.5) * 100 - still[2]) < 1, "with animations off everything has its last value at once", still);
    await o.ctx.close();
  }

  console.log("7. A phone, large text, and marks that are switched off");
  {
    const { ctx, pg, go } = await open("phone", "#home");
    await pg.evaluate(() => { learn(chap(1).ls.map(c => c.id)); learn(chap(3).ls.slice(0, 2).map(c => c.id)); due(chap(1).ls[0].id); const k = n => dayKey(plusDays(new Date(), -n)); Object.assign(alog, { [k(0)]: { r: 3 }, [k(1)]: { r: 13 } }); });
    const bad = [], low = [], odd = [], EDGE = ["h1", ".stat:first-child > span", ".cpart h2", ".parth p", ".lrow", ".crow", ".ladder li", ".lvlegend li"], met = new Set();
    // where an element's text begins, and how many lines it has
    await pg.evaluate(() => { window.text = e => { const g = document.createRange(); g.selectNodeContents(e); const R = [...g.getClientRects()].filter(r => r.width); return { left: Math.min(...R.map(r => r.left)), lines: new Set(R.map(r => Math.round(r.bottom))).size }; }; });
    for (const h of ["tracker", "home", "course", "ch-1", "ch-3", "cp-1", "atlas", "dom-dsa"]) {
      await go(h);
      const r = await pg.evaluate(() => { const v = $("main .view.on"), low = []; for (const e of $$("a, button, summary, [role=slider]", v)) { const b = e.getBoundingClientRect(), af = getComputedStyle(e, "::after"); if (!b.height) continue;
        const hgt = Math.max(b.height, af.content !== "none" && af.position === "absolute" ? parseFloat(af.height) || 0 : 0); if (hgt < 43.5 && !(getComputedStyle(e).display === "inline" && e.closest("p,.small"))) low.push((e.id || e.className || e.tagName) + " " + Math.round(hgt)); } return [document.documentElement.scrollWidth - innerWidth, [...new Set(low)]]; });
      if (r[0] > 1) bad.push([h, r[0]]); if (r[1].length) low.push([h, r[1]]);
      const o = await pg.evaluate(S => { const v = $("main .view.on"), edge = text($(".lede", v)).left, L = $$(S.join(), v).filter(e => seen(e) && !e.closest(".domh")); return [L.filter(e => Math.abs(text(e).left - edge) > 1).map(e => (e.className || e.tagName) + " " + Math.round(text(e).left - edge)), S.filter(s => L.some(e => e.matches(s)))]; }, EDGE);
      if (o[0].length) odd.push([h, [...new Set(o[0])]]); o[1].forEach(s => met.add(s));
    }
    check(!bad.length, "nothing scrolls sideways at 360 pixels", bad);
    check(!low.length, "everything to press is at least 44 pixels high", low);
    check(!odd.length && met.size === EDGE.length, "titles, sentences, numbers and rows begin on one edge", [odd, EDGE.filter(s => !met.has(s))]);
    await go("tracker"); const beg = await (async () => { await go("course"); return pg.evaluate(() => [$("#course .cphero").innerText, myPath().own]); })(); check(beg[1] || !/your path/i.test(beg[0]), "without a path of your own the course page doesn't speak of one", beg); await go("tracker"); const under = await pg.evaluate(() => $$("#tr-path .phase").filter(e => { const [b, bar, em] = ["b", ".pbar", "em"].map(s => $(s, e).getBoundingClientRect()); return em.bottom > bar.top || em.left < b.right || Math.abs(bar.right - em.right) > 1; }).map(e => e.innerText));
    check(!under.length, "on the way through the course the count stands beside a part's name, not under its bar", under);
    await go("tracker"); const short = await pg.evaluate(() => { const at = new Map(), end = $("#tr-st").getBoundingClientRect().right; for (const b of $$("#tr-st button")) { const r = b.getBoundingClientRect(); at.set(Math.round(r.top), Math.round(end - r.right)); } return [...at.values()]; });
    check(short.length > 0 && short.every(x => x < 5), "the choice of concepts fills each of its lines", short);
    // each fact brings its own dot in front, and the first dot of a line falls outside the row
    const dots = []; for (const h of ["ch-3", "ch-1", "atlas"]) { await go(h); dots.push(...await pg.evaluate(() => $$("main .view.on .lfacts").filter(seen).flatMap(f => { const l = f.getBoundingClientRect().left, top = e => e.getBoundingClientRect().top, L = [...f.children].filter(seen);
      return L.filter((e, i) => { const first = !i || top(e) > top(L[i - 1]) + 3, out = e.getBoundingClientRect().left - l < 1.5 && getComputedStyle(f).clipPath !== "none"; return first !== out || getComputedStyle(e, "::before").content !== '"·"' || getComputedStyle(e, "::after").content !== "none"; }).map(e => e.innerText); }))); }
    check(!dots.length, "between the facts of a row there are dots, none at the beginning of a line and none after the last one that is shown", dots.slice(0, 5));
    await go("course"); const lines = await pg.evaluate(() => [(r => r.height < 60 && r.right < innerWidth ? 1 : 2)($("#course h1").getBoundingClientRect()), text($("#course .shkey b")).lines]); await go("tracker"); lines.push(...await pg.evaluate(() => $$("#tracker .stat > span").map(e => text(e).lines)));
    check(lines[0] === 1 && lines[1] === 1 && lines.length === 5 && lines.slice(2).every(n => n < 3), "the course's title keeps to one line, and what the large numbers mean to two", lines);
    await go("tracker"); const box = await pg.evaluate(() => { const c = $$("#tracker .hw i"), r = c[c.indexOf($("#tracker .td")) - 1].getBoundingClientRect(); scrollBy(0, r.top - 300); const q = c[c.indexOf($("#tracker .td")) - 1].getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
    await pg.touchscreen.tap(...box); await pg.waitForTimeout(120); const tapped = await pg.evaluate(() => [!$("#tracker .htip").hidden, $("#tracker .htip").innerText]);
    check(tapped[0] && /13 things/.test(tapped[1]), "a tap on a square of the calendar shows its day", tapped);
    await ctx.close();

    const b = await open("desk", "#home", { ts: "xl", diff: false, prio: false });
    await b.pg.evaluate(() => { learn(chap(1).ls.map(c => c.id)); const cp = store.get("cp", {}); cp[4] = { start: Date.now() }; store.set("cp", cp); }); await b.go("course");
    const over = await b.pg.evaluate(() => $$("#course .cpart").map(p => { const R = e => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()]; }, A = R($(".parth p", p)), B = R($(".partprog .small", p)); return A.some(a => B.some(b => a.left < b.right && b.left < a.right && a.top < b.bottom - 1 && b.top < a.bottom - 1)) ? $("h2", p).textContent : ""; }).filter(Boolean));
    check(!over.length, "in the largest text a part's description leaves room for its count", over);
    const t = await open("desk", "#course"); await t.pg.setViewportSize({ width: 1024, height: 768 }); await t.pg.evaluate(() => learn(chap(1).ls.map(c => c.id))); await t.go("home");
    const tight = await t.pg.evaluate(() => $$("#home .stat > span").map(e => { const r = document.createRange(); r.selectNodeContents(e); return [new Set([...r.getClientRects()].map(x => Math.round(x.top))).size, e.innerText]; })); await t.ctx.close();
    check(tight.length === 3 && tight.every(x => x[0] === 1), "beside the menu of a tablet what a number means has room", tight.filter(x => x[0] > 1));
    await b.go("cp-3"); const edge = await b.pg.evaluate(() => { const right = $("#chapter .cphero").getBoundingClientRect().right; return $$("#chapter .ladder li").map(l => Math.round(right - $(".pip", l).getBoundingClientRect().right)); });
    check(edge.length === 6 && edge.every(x => Math.abs(x) <= 1), "without the difficulty the marks still end at the right edge", edge);
    await b.ctx.close();
  }

  console.log("8. Somebody who has done a great deal");
  {
    const { ctx, pg, go } = await open("desk", "#home"), bare = [];
    await pg.evaluate(() => { solve(PB.slice(0, 1812)); const L = courseLessons().slice(0, 250).map(l => l.c.id); learn(L); L.forEach(due); drawHeader(); });
    for (const h of ["course", "tracker", "arena", "drill", "home"]) { await go(h);
      const l = await pg.evaluate(() => { const o = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const e = w.currentNode.parentElement; if (/\d{4}/.test(w.currentNode.data) && !e.closest("script, style, dialog, code") && e.checkVisibility()) o.push(w.currentNode.data.trim().slice(0, 60)); } return o; });
      if (l.length) bare.push([h, l]); }
    const n = await pg.evaluate(() => [$("#hc-solved").innerText.replace(/\s+/g, " ").trim(), dueQs().length, $("#nav .badge").textContent, $("#home .lede").textContent]);
    check(!bare.length && /^\d,\d{3} \/ \d,\d{3} solved$/.test(n[0]) && n[1] > 1000 && n[2] === n[1].toLocaleString("en"), "numbers from a thousand on have their comma on every page", [bare, n]);
    check(/^About \d+ hours of review, then/.test(n[3]), "a long review is counted in hours, not in hundreds of minutes", n[3]);
    const old = await pg.evaluate(() => { const t = new Date(2024, 11, 28, 12).getTime(); store.local("_sync", { code: "ABCDEFGHJKLMNPQRSTUV", mode: "manual", last: t }); SYNC.mount($("#set-sync")); return [ago(t), $("#sync-status").textContent]; });
    check(old[0] === "28 Dec 2024" && old[1] === "Last synced 28 Dec 2024", "a date from long ago is written like every other date, in every browser", old);
    await ctx.close();
  }

  console.log("12. Your own path: chosen, put in order, followed everywhere, and only if you want it");
  for (const size of ["desk", "phone"]) {
    const { ctx, pg, go } = await open(size, "#home"), nos = () => pg.evaluate(() => myPath().ch.map(chKey)), tell = () => pg.evaluate(() => document.querySelector("#pd-n").textContent);
    const edit = async () => { await pg.evaluate(() => editPath()); await pg.waitForFunction(() => { const d = document.querySelector("#pathdlg"); return d && d.open; }); };
    await pg.evaluate(() => { const L = chap(27).ls.map(c => c.id); learn(L); pass(27); }); await go("course"); await go("home");
    const clash = await pg.evaluate(() => { const [a, b, c] = [...$("#home .plhd").children].map(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }); return [b.left - a.right, c.left - b.right, a.height].map(Math.round); });
    check(clash[0] > 4 && clash[1] > 0 && clash[2] < 32, size + ": the line's heading, its count and its button stand beside each other", clash);
    await pg.click("#home [data-path-edit]"); await pg.waitForSelector("#pathdlg[open]");
    const whole = await pg.evaluate(() => [$$("#pathdlg [data-ch]:checked").length, $$("#pathdlg .pdo li").length, $("#pathdlg [data-goal].on").textContent]);
    check(whole.join() === "29,29,Everything", size + ": it opens with the whole course", whole);
    await pg.click('#pathdlg [data-goal="6"]'); const few = await pg.evaluate(() => $$("#pathdlg .pdo b").map(b => b.textContent)); check(few.length === 3, size + ": a goal picks its chapters", few);
    await pg.evaluate(() => { for (const b of $$("#pathdlg [data-ch]:checked")) b.click(); });
    check(await pg.evaluate(() => $("#pathdlg [data-save]").disabled) && /at least one/.test(await tell()), size + ": an empty path can't be saved, and it says why");
    await pg.click('#pathdlg [data-goal="6"]'); await pg.evaluate(() => $$("#pathdlg [data-ch]").find(x => x.parentNode.textContent.includes("Computer networks")).click());
    if (size === "phone") { const hid = await pg.evaluate(() => $("#pathdlg .pdo").getClientRects().length); await pg.click('#pathdlg [data-tab="1"]'); check(!hid && await pg.evaluate(() => $("#pathdlg .pdo").getClientRects().length > 0 && !$("#pathdlg .pdall").getClientRects().length), "phone: choosing and ordering are two views, so neither is far down"); }
    // the buttons: the keyboard stays on its row. Then the handle
    await pg.focus('#pathdlg .pdo li:nth-child(2) [data-mv="-1"]'); await pg.keyboard.press("Enter"); const kb = await pg.evaluate(() => [document.activeElement.closest("li").querySelector("b").textContent, $$("#pathdlg .pdo li").indexOf(document.activeElement.closest("li")), $("#pd-s").textContent]);
    check(kb[0] === "How to solve and explain a problem" && kb[1] === 0 && /number 1 of 4/.test(kb[2]), size + ": a button moves a chapter, the keyboard goes with it, and it's read out", kb);
    await pg.evaluate(() => $("#pathdlg .pdo").scrollIntoView({ block: "center" })); const g = await pg.locator("#pathdlg .pdo li:nth-child(4) .pdgrip").boundingBox(), t = await pg.locator("#pathdlg .pdo li:nth-child(2)").boundingBox();
    await pg.mouse.move(g.x + 8, g.y + 20); await pg.mouse.down(); await pg.mouse.move(g.x + 8, t.y + 6, { steps: 6 }); await pg.waitForTimeout(120); await pg.mouse.up(); await pg.waitForTimeout(60);
    const drag = await pg.evaluate(() => $$("#pathdlg .pdo b").map(b => b.textContent)); check(drag[1] === "Career and learning" && drag.length === 4, size + ": a chapter can be dragged to its place", drag);
    const fit = await pg.evaluate(() => { const d = $("#pathdlg"), f = $(".pdf", d).getBoundingClientRect(), r = d.getBoundingClientRect(); return [d.scrollHeight - d.clientHeight, d.scrollWidth - d.clientWidth, Math.round(r.bottom - f.bottom), $(".pdb", d).scrollWidth - $(".pdb", d).clientWidth]; }); check(fit.every(x => Math.abs(x) <= 1), size + ": the window fits, with its buttons at the bottom", fit);
    await pg.evaluate(() => $("#pathdlg .pdo").scrollIntoView({ block: "center" })); { const h = await pg.locator("#pathdlg .pdo li:nth-child(1) .pdgrip").boundingBox(); await pg.mouse.move(h.x + 8, h.y + 20); await pg.mouse.down(); await pg.mouse.move(h.x + 8, h.y + 160, { steps: 4 }); await pg.waitForTimeout(80); await pg.keyboard.press("Escape"); }
    const esc = await pg.evaluate(() => [$("#pathdlg").open, $$("#pathdlg .drag").length, $("#pathdlg .pdo b").textContent]); await pg.mouse.up(); check(esc.join() === "true,0,How to solve and explain a problem", size + ": Escape while dragging puts the row back and keeps the window", esc);
    if (size === "desk") { await pg.mouse.move(10, 10); await pg.mouse.down(); await pg.mouse.up(); check(await pg.evaluate(() => $("#pathdlg").open), "desk: a click beside the window doesn't throw away what you chose"); }
    await pg.click("#pathdlg .pdh [data-x]"); check((await nos()).length === 29, size + ": closing without saving changes nothing");
    await edit(); await pg.click('#pathdlg [data-goal="6"]'); await pg.evaluate(() => { $$("#pathdlg [data-ch]").find(x => x.parentNode.textContent.includes("Computer networks")).click(); $$('#pathdlg .pdo li [data-mv="-1"]')[3].click(); }); await pg.click("#pathdlg [data-save]"); await pg.waitForTimeout(300);
    const own = await pg.evaluate(() => { drawNavNow(); return { p: myPath().ch.map(chKey), nx: nextLesson().c.d, les: $("#td-new .tdl").hash, go: $(".sbgo").hash, n: $("#nav .sbtop").textContent, sum: appSummary(), stops: $$("#home .pls i").length, head: $("#home .plhd h2").textContent, code: lessonOfProb($$("#td-new .tdl")[1].hash.slice(7)).c.d }; });
    check(own.p.join() === "net,method,career,behav" && own.nx === "net" && own.les === own.go && own.les === "#c-" + own.sum.next.id && /^11 of \d+ lessons$/.test(own.n) && own.sum.total < 80 && own.stops === 4 && own.head === "Your path" && own.code === "net", size + ": Today, its problem, Continue, the menu and the widget all follow it", own);
    // dragged and saved; then the same day back to the whole course. Today and Continue must not part
    await edit(); if (size === "phone") await pg.click('#pathdlg [data-tab="1"]'); await pg.evaluate(() => $("#pathdlg .pdo").scrollIntoView({ block: "center" }));
    { const h = await pg.locator("#pathdlg .pdo li:nth-child(1) .pdgrip").boundingBox(), z = await pg.locator("#pathdlg .pdo li:nth-child(4)").boundingBox(); await pg.mouse.move(h.x + 8, h.y + 20); await pg.mouse.down(); for (let y = h.y + 20; y < z.y + z.height; y += 9) await pg.mouse.move(h.x + 8, y); await pg.mouse.move(h.x + 8, z.y + z.height); await pg.mouse.up(); }
    await pg.click("#pathdlg [data-save]"); await pg.waitForTimeout(200); const kept = await nos(), foc = await pg.evaluate(() => document.activeElement !== document.body); check(kept.join() === "method,career,behav,net" && foc, size + ": what you drag is what is saved, and the keyboard keeps its place", [kept, foc]);
    const both = async goal => { await edit(); await pg.click(`#pathdlg [data-goal="${goal}"]`); await pg.click("#pathdlg [data-save]"); await pg.waitForTimeout(200); return pg.evaluate(() => { drawNavNow(); return [$("#td-new .tdl").hash, $(".sbgo").hash, (nextConcept() || {}).id]; }); };
    const sw = [await both(0), await both(5), await both(6)]; check(sw.every(([a, b, c]) => a === b && a === "#c-" + c) && new Set(sw.map(x => x[0])).size > 1, size + ": a path changed in the middle of the day: Today, Continue and the drill agree", sw);
    await pg.evaluate(() => { store.set("mypath", { c: ["net", "method", "behav", "career"] }); }); await go("course"); await go("home");
    await pg.reload(); await pg.waitForTimeout(700); await pg.addScriptTag({ content: SEED }); check((await nos()).join() === "net,method,behav,career", size + ": it's still there after a reload");
    const ends = await pg.evaluate(() => { const L = myPath().ch[0].ls, a = around(L[L.length - 1].id).next, z = myPath().ls, off = lessonInfo("py.vars"); return [a && a.c.d, around(z[z.length - 1].c.id).next === undefined, around("py.vars").next === off.next, aroundCh(chap(2)).next === chap(3)]; });
    check(ends.join() === "method,true,true,true", size + ": after a chapter comes the next one of the path; a lesson beside the path keeps the course's order", ends);
    await go("tracker"); const tr = await pg.evaluate(() => $$("#tr-path .phase b").map(b => b.textContent)); check(tr.length === 4 && tr[0] === "Computer networks", size + ": the tracker lists the path's chapters in their order", tr);
    await pg.evaluate(() => { for (const ch of myPath().ch) { learn(ch.ls.map(c => c.id)); pass(ch.no); } localStorage.removeItem("tic-device:today"); }); await go("course"); await go("home");
    const end = await pg.evaluate(() => { drawNavNow(); return [$("#home").innerText, $("#nav .sbcard").textContent, !!$("#td-new [data-path-edit]")]; }); check(/finished your path|every lesson on your path/.test(end[0]) && /your path is finished/i.test(end[1]) && end[2], size + ": a finished path says so, and offers more chapters", end);
    // where the line is shown
    const where = []; for (const v of ["today", "side", "both", "off"]) where.push(await pg.evaluate(v => { SET.line = v; saveSettings(); followSet("line"); drawNavNow(); return [$$("#home .pline").length, $$("#nav .pline").length].join(""); }, v)); check(where.join() === "10,01,11,00", size + ": the line is on Today, in the menu, in both or nowhere", where);
    // data from elsewhere: damaged, unknown, twice the same
    const odd = await pg.evaluate(() => [{ c: "x" }, { c: 5 }, { c: [null, {}, "nothing"] }, {}, { c: [] }, { c: ["net", "net", "gone"] }, { c: ["hw:0-1"] }].map(v => { store.set("mypath", v); drawNavNow(); return myPath().ch.length; })); check(odd.join() === "29,29,29,29,29,1,1", size + ": a damaged path is the whole course, an unknown chapter is left out, and one that teaches more by now is still there", odd);
    await ctx.close();
  }

  // what a page writes must be there to be read: the letters of the name once took the lesson titles along, as both had the same class
  for (const size of ["desk", "phone"]) { const { ctx, pg, go } = await open(size, "#home"), un = [];
    for (const id of ["home", "course", "ch-1", "ch-13", "cp-1", "tracker", "atlas", "dom-py", "c-py.vars", "arena", "drill", "topics", "t-heap", "designs", "coach", "mock", "trends", "roadmap"]) { await go(id); await pg.waitForTimeout(700);
      un.push(...(await pg.evaluate(() => { const see = e => { for (let x = e; x && x !== document.body; x = x.parentElement) if (+getComputedStyle(x).opacity < .2) return false; return true; }, v = document.querySelector(".view.on"); return [...v.querySelectorAll("h1,h2,h3,b,a,button,p,span.small")].filter(e => e.textContent.trim() && e.getClientRects().length && !e.closest("[inert],[aria-hidden=true],[hidden],.pz,.vh,.live:not(.on)") && getComputedStyle(e).visibility === "visible" && !see(e)).map(e => e.textContent.trim().slice(0, 30)).slice(0, 3); })).map(x => id + ": " + x)); }
    check(!un.length, size + ": no words on a page are invisible", un); await ctx.close(); }

  console.log("13. The name: TI, and the whole of it when you point at it");
  {
    const at = pg => pg.evaluate(() => { const r = e => e.getBoundingClientRect(), o = [...document.querySelectorAll(".brand .ti-l")].map(e => +getComputedStyle(e).opacity); return { show: o.filter(x => x > .9).length, hid: o.filter(x => x < .05).length, n: o.length, find: Math.round(r(document.querySelector("#find-btn")).left), right: Math.round(Math.max(...[...document.querySelectorAll(".brand .ti path")].filter(e => !e.matches(".ti-l") || getComputedStyle(e).opacity > .5).map(e => r(e).right))), name: document.querySelector(".brand").innerText.trim(), logo: !!document.querySelector(".brand .logo") }; });
    for (const w of [1440, 1024, 800]) {
      const { ctx, pg } = await open("desk", "#home"); await pg.setViewportSize({ width: w, height: 800 }); await pg.mouse.move(600, 500); await pg.waitForTimeout(500); const a = await at(pg);
      await pg.evaluate(() => { document.documentElement.dataset.anim = "full"; }); await pg.hover(".brand .logo"); await pg.waitForTimeout(250); const lg = await pg.evaluate(() => document.querySelector(".brand .logo").getAnimations({ subtree: true }).length); await pg.waitForTimeout(700); const lo = await at(pg);
      check(lg > 0 && lo.hid === lo.n, w + ": pointing at the logo moves the logo and leaves TI as it is", [lg, lo]);
      await pg.hover(".brand-t"); await pg.waitForTimeout(250); check(!await pg.evaluate(() => document.querySelector(".brand .logo").getAnimations({ subtree: true }).length), w + ": pointing at TI leaves the logo alone"); await pg.waitForTimeout(650); const b = await at(pg); await pg.mouse.move(600, 500); await pg.waitForTimeout(600); const c = await at(pg);
      check(a.hid === a.n && a.n === 11 && a.logo && a.name === "Tech Interview" && b.show === 11 && c.hid === 11, w + ": TI beside the logo; pointing at it opens the whole name, leaving closes it; a screen reader always hears it", [a, b, c]);
      check(a.find === b.find && b.right > a.right + 80 && b.right < b.find, w + ": nothing in the bar moves, and the open name has its room", [a, b]);
      await pg.evaluate(() => document.querySelector("#sb-toggle").focus()); await pg.keyboard.press("Tab"); await pg.waitForTimeout(800); check((await at(pg)).show === 11, w + ": the keyboard opens it too");
      await pg.evaluate(() => { location.hash = "course"; }); await pg.waitForTimeout(700); const big = () => pg.evaluate(() => [document.querySelector("#course h1").innerText.trim(), [...document.querySelectorAll("#course .ti-l")].filter(e => +getComputedStyle(e).opacity > .9).length, document.documentElement.scrollWidth <= innerWidth && Math.max(...[...document.querySelectorAll("#course .ti path")].map(e => e.getBoundingClientRect().right)) < (r => r.top < 260 ? r.left : innerWidth)(document.querySelector("#course .ring").getBoundingClientRect())]); await pg.mouse.move(600, 700); await pg.waitForTimeout(400); const s0 = await big(); await pg.hover("#course .tiw"); await pg.waitForTimeout(900); const s1 = await big();
      check(s0.join() === "Tech Interview,0,true" && s1.join() === "Tech Interview,11,true", w + ": the front page of the course has the same name, large, and it opens the same way", [s0, s1]); await ctx.close();
    }
    const { ctx, pg } = await open("phone", "#home"); await pg.waitForTimeout(300); const p = await at(pg); check(p.hid === 11 && p.right < p.find, "a phone shows TI", p);
    await pg.evaluate(() => { location.hash = "course"; }); await pg.waitForTimeout(700); const f = await pg.evaluate(() => { const e = [...document.querySelectorAll("#course .ti-l")], r = e[e.length - 1].getBoundingClientRect(); return [e.filter(x => +getComputedStyle(x).opacity > .9).length, r.right < innerWidth - 10]; }); check(f.join() === "11,true", "with nothing to point with, the front page writes the name out, and it fits", f); await ctx.close();
  }

  console.log("14. The front page: Continue and Today");
  for (const size of ["desk", "phone"]) {
    const { ctx, pg, go } = await open(size, "#course");
    const two = () => pg.evaluate(() => { const A = $$("#course .cgos a"), R = A.map(a => a.getBoundingClientRect()); return { to: A.map(a => a.hash), say: A.map(a => a.textContent.replace(/\s+/g, " ").trim()), lead: A.map(a => a.matches(".go")).join(), all: $$("#course .cphero a.btn, #course .cphero button").length,
      row: R[0].top === R[1].top && R[0].height === R[1].height && Math.abs(R[0].width - R[1].width) < 1 && R[1].left > R[0].right, fit: R.every(r => r.height >= 44 && r.bottom < innerHeight && r.right <= innerWidth) && A.every(a => a.scrollWidth <= a.clientWidth) }; });
    // what Today's page itself shows: the cards due, and its open rows
    const list = () => pg.evaluate(() => { const o = s => $$(s).filter(r => !r.matches(".ok,.end")).map(r => r.querySelector("b").textContent), all = o("#td-keep .tdo").concat(o("#td-new .tdo")), num = re => all.reduce((a, t) => { const m = re.exec(t); return a + (m ? +(m[1] || 1) : 0); }, 0);
      return [[num(/^Review (\d+) card/), "review"], [num(/^Take the checkpoint/), "checkpoint"], [num(/^Lesson:|^Look again at (?:a|(\d+)) lesson/), "lesson"], [num(/^Code:|^Solve (\d+) problem/), "problem"]].filter(x => x[0]).map(([a, w]) => a + " " + w + (a === 1 ? "" : "s")).join(", "); });
    let t = await two();
    check(t.all === 2 && t.to.join() === "#c-py.start,#home" && /^Start the course: 1\.1 What programming is/.test(t.say[0]) && t.say[1] === "Today: Your first step, and how it works" && t.lead === "true,false", size + ": somebody new gets two buttons, the first lesson and Today", t);
    check(t.row && t.fit, size + ": they stand side by side, equally large, on the first screen", t);
    await pg.evaluate(() => { const L = chap(1).ls.map(c => c.id); learn(L); due(L[0]); cst[L[3]].u = 1; store.set("cst", cst); }); await go("home"); const l1 = await list(); await go("course"); t = await two();
    check(/^Continue: 2\.1 /.test(t.say[0]) && t.to[0] === await pg.evaluate(() => "#c-" + nextLesson().c.id) && t.say[1] === "Today: " + l1 && /review.*checkpoint.*lessons.*problem/.test(l1) && t.row && t.fit, size + ": later, Today says what waits there, the same as its page", [t, l1]);
    await pg.focus("#course .cgos a:last-child"); await pg.keyboard.press("Enter"); await pg.waitForTimeout(400); check(await pg.evaluate(() => curView) === "home", size + ": and opens it, also by keyboard");
    await pg.evaluate(() => { dueQs().forEach(q => rate(q.k, 3)); cst[chap(1).ls[3].id].u = 2; store.set("cst", cst); pass(1); const P = JSON.parse(localStorage.getItem("tic-device:today")); learn([P.les]); solved[P.code] = 1; store.set("solved", solved); }); await go("course"); t = await two(); const left = t.say[1];
    await pg.evaluate(() => logActivity("e")); await go("home"); await go("course"); t = await two(); check(left === "Today: 1 idea to explain" && t.say[1] === "Today: All done for today" && t.lead === "true,false", size + ": with the list done it says so, and Continue still leads", [left, t]);
    await pg.evaluate(() => { learn(CONS.map(c => c.id)); }); await go("home"); await go("course"); t = await two(); check(t.to.join() === "#cp-tools,#home" && t.say[0] === "Continue: Checkpoint of Chapter 2", size + ": when only checkpoints are left, Continue leads to the next one", t);
    await pg.evaluate(() => { courseChapters().forEach(ch => pass(ch.no)); }); await go("home"); await go("course"); t = await two(); check(t.all === 2 && t.to.join() === "#home,#arena" && t.lead.split(",").filter(x => x === "true").length === 1 && t.row, size + ": with the whole course done there are still two: Today and the arena", t);
    await ctx.close();
  }
  {
    const { ctx, pg } = await open("desk", "#course");
    const at = await pg.evaluate(() => { const P = COURSE[COURSE.length - 1]; return [courseLessons()[0].c.id, P.ch[0].ch.sel.join(), lessonInfo("method.framework").num, P.p.n]; });
    check(at.join() === "py.start,method,27.1,Interviews and career", "the course begins with Python, and the interview part with how to solve and explain a problem", at);
    // saved before that chapter moved, when it was number 1
    const was = await pg.evaluate(() => { store.set("cp", { 1: { start: 1, pass: 5 }, 4: { start: 1, pass: 5 } }); return courseChapters().filter(cpPassed).map(ch => ch.no + " " + chKey(ch)).join(); });
    check(was === "3 dsa:0-1,27 method", "a checkpoint that was passed stays with its chapter when the numbers change", was); await ctx.close();
  }

  console.log("15. Chapters change places, and what was saved finds them");
  {
    // as the version before left it: numbers in the address, in the way back, in the list of pages visited last
    const before = async (seed, hash = "") => { const ctx = await browser.newContext({ serviceWorkers: "block" }), pg = await ctx.newPage(); pg.on("pageerror", e => errors.push("moved: " + e.message)); await pg.route("**/*", r => r.fulfill({ contentType: "text/html", body: "<title>before</title>" })); await pg.goto(URL + hash); await pg.evaluate(seed || (() => {}));
      await pg.unroute("**/*"); return { ctx, pg, load: async () => { await pg.reload(); await pg.waitForFunction(() => typeof curView !== "undefined" && curView, null, { timeout: 20000 }); await pg.waitForTimeout(900); } }; };
    const at = pg => pg.evaluate(() => location.hash + " " + ($(".view.on h1") || {}).textContent.trim());
    const walked = () => { const H = ["ch-3", "ch-5", "cp-5"]; localStorage.setItem("tic:settings", '{"anim":"off"}'); localStorage.setItem("tic:cp", JSON.stringify({ 5: { start: Date.now() - 5e5 } })); localStorage.setItem("tic-device:recent", '["cp-5","ch-1","c-dsa.two"]');
      H.forEach((h, i) => { history[i ? "pushState" : "replaceState"]({ tic: i + 1 }, "", "#" + h); }); sessionStorage.setItem("tic:hist", JSON.stringify({ s: H.map((h, i) => ({ h, u: "#" + h, y: 0, k: i + 1, p: "lesson" })), n: 3 })); };
    const d = await before(walked), L = []; await d.load(); L.push(await at(d.pg), /You started/.test(await d.pg.innerText("#chapter"))); for (let i = 0; i < 2; i++) { await d.pg.goBack(); await d.pg.waitForTimeout(500); L.push(await at(d.pg)); }
    check(/^#cp-python-depth .*Python in depth$/.test(L[0]) && L[1] && /^#ch-python-depth .*Python in depth$/.test(L[2]) && /^#ch-tools .*Tools of the trade$/.test(L[3]), "after the update a reload and Back open the chapters that were open before, not the ones that have their numbers now", L);
    const last = () => d.pg.evaluate(() => recents().join()), l1 = await last(); await d.load(); await d.load(); const l2 = await last(), h2 = await at(d.pg);
    check(l1.startsWith("cp-python-depth,ch-method,c-dsa.two") && /ch-tools/.test(h2) && /cp-python-depth/.test(l2) && /ch-method/.test(l2) && !/c[hp]-\d/.test(l2), "the pages visited last are turned into names once, and stay right with every further reload", [l1, l2, h2]);
    await d.pg.evaluate(() => { location.hash = "ch-5"; }); await d.pg.waitForTimeout(500); const typed = await at(d.pg); await d.load(); const typed2 = await at(d.pg);
    check(/^#ch-trees /.test(typed) && typed2 === typed, "a number that is typed from now on means the chapter that has it now, and its address becomes the name", [typed, typed2]); await d.ctx.close();
    // the update itself notes the place. A second tab is still from before, though the device has been through it
    const u = await before(() => { localStorage.setItem("tic:settings", '{"anim":"off"}'); localStorage.setItem("tic-device:order", "old 1700000000000"); history.replaceState({ tic: 1 }, "", "#ch-28"); history.replaceState({ tic: 1 }, "", "#ch-9"); const s = [{ h: "ch-9", u: "#ch-9", y: 0, k: 1, p: "lesson" }]; sessionStorage.setItem("tic:updPlace", JSON.stringify({ t: Date.now() + 1e4, h: "#ch-9", y: 0, o: "", w: 0, s, i: 0, n: 1 })); });
    await u.load(); const up = await at(u.pg); check(/^#ch-lld-cases /.test(up), "an update comes back to the same chapter, in every tab", up); await u.ctx.close();
    const saved = await before(() => localStorage.setItem("tic:settings", "{}"), "#ch-2"); await saved.load(); const s1 = await at(saved.pg); await saved.ctx.close();
    const anew = await before(null, "#ch-2"); await anew.load(); const s2 = await at(anew.pg); await anew.load(); const s3 = await at(anew.pg); await anew.ctx.close();
    check(/^#ch-python /.test(s1) && /^#ch-tools /.test(s2) && s3 === s2, "a saved link that starts the new version is from before; for somebody new a number is the chapter's number now", [s1, s2, s3]);
    // who had begun the chapter that moved reads where it is now: once, in one line that can be closed
    const begun = () => { localStorage.setItem("tic:settings", '{"anim":"off"}'); localStorage.setItem("tic:cst", JSON.stringify({ "method.framework": { o: 1767000000000, sm: 1 } })); }, note = p => p.evaluate(() => $$(".view.on .mvd").map(x => x.innerText.trim() + "|" + $("a", x).hash).join()), show = async (p, h) => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(450); return note(p); };
    const say = "“How to solve and explain a problem” is now Chapter 27. Your progress there is kept. Go to Chapter 27|#ch-method", m = await before(begun); await m.load(); const N = [await note(m.pg), await show(m.pg, "home"), await show(m.pg, "tracker")];
    const word = await m.pg.evaluate(() => { location.hash = "course"; return $("#nav .sbgo small").textContent; }); await m.pg.waitForTimeout(450); const btn = (await m.pg.innerText("#course .cgos a")).replace(/\s+/g, " ");
    check(N.join("/") === [say, say, ""].join("/"), "who had begun the chapter that moved reads in one line where it is now, on the course page and on Today", N);
    check(word === "Start here" && /^Start here ?: 1\.1 /.test(btn), "a first lesson that was never opened isn't called Continue", [word, btn]);
    await m.pg.click("#course .mvd button"); const shut = [await note(m.pg), await m.pg.evaluate(() => document.activeElement.tagName)]; await m.load(); shut.push(await note(m.pg)); check(shut.join() === ",H1,", "closed, the line stays away", shut); await m.ctx.close();
    const w = await before(begun); await w.load(); await w.pg.evaluate(() => localStorage.setItem("tic-device:moved", Date.now() - 8 * 864e5)); const old = [await show(w.pg, "home"), await show(w.pg, "course")]; await w.ctx.close();
    const f = await before(); await f.load(); const none = await note(f.pg); await f.pg.evaluate(() => { cst["method.framework"] = { o: Date.now() }; store.set("cst", cst); }); const none2 = await show(f.pg, "home");
    await f.pg.evaluate(() => store.mergeRemote({ cst: JSON.stringify({ "method.bigo": { o: 1767000000000 } }) }, { cst: Date.now() + 1e4 })); const far = [await show(f.pg, "course"), await f.pg.click("#course .mvd a").then(() => f.pg.waitForTimeout(400)).then(() => f.pg.evaluate(() => curView)), await show(f.pg, "home")]; await f.ctx.close();
    check(old.join("") === "" && none + none2 === "" && far.join() === [say, "ch-method", ""].join(), "it goes by itself after a week and once it was followed; somebody new never sees it, unless a sync brings progress from before the move", [old, none, none2, far]);
  }

  check(errors.length === 0, "no page errors", errors.slice(0, 5));
  server.close();
  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll fine");
  process.exit(failures ? 1 : 0);
})();
