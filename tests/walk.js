// Checks the lesson as a walkthrough (js/walk.js): the order of a lesson, the three forms (Quick, Read, Watch),
// the next step, "Did it land?", the warm-up, recall cards and their schedule, recall before the summary,
// Today's plan, and the marks for lesson and chapter states.
// Usage: node tests/walk.js [path-to-html]
// Needs: npm i playwright && npx playwright install chromium.
const { chromium } = require("playwright");
const path = require("path");

const file = path.resolve(process.argv.find(a => a.endsWith(".html")) || path.join(__dirname, "..", "index.html"));
const URL = "file://" + file;
let failures = 0;
const check = (ok, msg, extra) => { console.log((ok ? "  ✓ " : "  ✗ ") + msg + (ok || extra === undefined ? "" : "  →  " + JSON.stringify(extra))); if (!ok) failures++; };

// runs in the page: marks a lesson's practice and test as done, the way the app stores it
const SEED = `window.seed = (id, how) => { const c = CI[id]; cst[id] = Object.assign({}, cst[id], { o: 1 });
  if (how !== "test") { if (c.exr) solved[c.exr] = 1; for (const x of lessonList(c)) { if (x.t === 3 && how !== "master") continue; if (x.p) solved[x.p.id] = 1; else xatt[xrKey(c, x.i)] = "a written attempt that is long enough to count"; } }
  if (how !== "practice") mcqOf(c).forEach((q, i) => { mcqSt[q.k] = { v: q.o ? (how === "miss" && i === 0 ? (q.a + 1) % q.o.length : q.a) : [].concat(q.ans)[0], ok: !(how === "miss" && i === 0), t: 1 }; });
  if (how === "done" || how === "master") cst[id].v = cst[id].r = cst[id].sm = 1;
  store.set("cst", cst); store.set("solved", solved); store.set("mcq", mcqSt); store.set("xatt", xatt); };`;

(async () => {
  const browser = await chromium.launch(), errors = [];
  const open = async (size, hash, settings) => {
    const ctx = await browser.newContext(size === "phone" ? { viewport: { width: 360, height: 690 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 860 } });
    await ctx.addInitScript(s => { if (!localStorage.getItem("tic:settings")) localStorage.setItem("tic:settings", JSON.stringify(Object.assign({ anim: "off" }, s))); localStorage.setItem("tic:pz", JSON.stringify({ base: "simple", open: {}, guide: 1 })); }, settings || {});
    // Saved state is checked through the store and by opening the lesson again, not by reloading: under load
    // Chromium sometimes gives a reloaded file:// page empty storage, which says nothing about the app.
    const pg = await ctx.newPage(); pg.on("pageerror", e => errors.push(hash + ": " + e.message));
    await pg.goto(URL + hash); await pg.waitForTimeout(700); await pg.addScriptTag({ content: SEED });
    const go = async h => { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(450); };
    return { ctx, pg, go };
  };
  const next = pg => pg.evaluate(() => { const b = document.querySelector("#c-prog .ln-b"); return { l: document.querySelector("#c-prog .ln-l").textContent, t: b.textContent.trim(), to: b.dataset.jump || b.getAttribute("href") }; });

  console.log("1. A lesson reads in an order a person can follow");
  {
    const { ctx, pg, go } = await open("desk", "#c-dsa.bsearch");
    await pg.waitForSelector(".pz[data-play]");
    const o = await pg.evaluate(() => { const y = s => { const e = document.querySelector(s); return e && e.getClientRects().length ? Math.round(e.getBoundingClientRect().top + scrollY) : null; };
      return { forms: y(".lforms"), idea: y("#learn .cbody.basic"), bridge: y(".lbridge"), pic: y(".pz"), video: y(".lvid"), deep: y("#learn .lf-r:nth-of-type(n) h2"), landed: y("#landed"), mark: y("#learn .lmark"), practice: y("#practice"), quick: y(".lquick") }; });
    check(o.forms < o.idea && o.idea < o.bridge && o.bridge < o.pic && o.pic < o.video && o.video < o.landed && o.landed < o.mark && o.mark < o.practice, "the idea in plain words, then the picture, then the video and details, then \"Did it land?\"", o);
    check(o.quick === null, "Read shows the full text, not the short version");
    const pz = await pg.evaluate(() => { const z = document.querySelector(".pz"); return [!z.querySelector(".pz-intro").hidden, z.querySelector(".pz-stage").getClientRects().length, [...z.querySelectorAll("[data-b]")].map(e => e.textContent.trim().length > 12)]; });
    check(pz[0] && !pz[1] && pz[2].length === 4 && pz[2].every(Boolean), "the picture starts with a card: what this is, what you do, what to watch for, when you're done", pz);
    check(await pg.evaluate(() => /Next|Start/.test(document.querySelector("#c-prog .ln-l").textContent) && document.querySelectorAll("#concept [data-next] .ln-b").length === 3), "the next step stands at the top and at the end of Learn, Practice and Test");
    // a press anywhere else in Learn is left alone: the page doesn't jump, and the "Watched" box under the video can be ticked
    const still = await pg.evaluate(async () => { const w = document.querySelector("#learn .vcard input[data-mark]") || document.querySelector("#learn input[data-mark]"); w.scrollIntoView({ block: "center" }); await new Promise(r => setTimeout(r, 150)); const y = scrollY; document.querySelector("#learn .cbody").click(); w.click(); await new Promise(r => setTimeout(r, 200)); return [Math.abs(scrollY - y) < 4, w.checked, lessonSteps(CI["dsa.bsearch"]).st[0].ok, document.querySelector("#learn").dataset.form]; });
    check(still[0] && still[1] && still[2] && still[3] === "read", "pressing text or ticking Watched in Learn doesn't jump or switch the form", still);
    await ctx.close();
  }

  console.log("2. Three forms: Quick, Read, Watch");
  {
    const { ctx, pg, go } = await open("desk", "#c-dsa.bsearch");
    const all = await pg.evaluate(() => { const t = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), bad = []; for (const c of CONS) { const h = quickHTML(c, x => x.h || ""), n = t(h).length; if (n < 200 || !/In plain words/.test(h) || !/to know/.test(h) || /undefined|\[object/.test(t(h))) bad.push(c.id + ":" + n); } return [CONS.length, bad]; });
    check(all[1].length === 0, `every one of the ${all[0]} lessons has a short version with the idea and the things to know`, all[1].slice(0, 8));
    const vis = () => pg.evaluate(() => { const v = s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }; return { form: document.querySelector("#learn").dataset.form, quick: v(".lquick"), text: v("#learn .cbody.basic"), deep: v("#learn .lf-r h2"), video: v(".lvid"), pic: v(".pz"), mistakes: v("#learn .call.trap.lf"), land: v("#landed"), pressed: [...document.querySelectorAll(".lforms [aria-pressed=true]")].map(b => b.dataset.form).join() }; });
    await pg.click('.lforms [data-form="quick"]'); let v = await vis();
    check(v.form === "quick" && v.quick && !v.text && !v.deep && !v.video && v.pic && v.land && v.pressed === "quick", "Quick shows the short version, keeps the picture and \"Did it land?\", and folds the rest away", v);
    await go("c-dsa.two"); v = await vis();
    check(v.form === "quick" && v.quick && await pg.evaluate(() => store.get("settings", {}).form === "quick"), "the choice is saved, and the next lesson opens the same way", v);
    await go("c-dsa.bsearch");
    await pg.click('.lforms [data-form="watch"]'); v = await vis();
    const before = await pg.evaluate(() => document.querySelector(".lvid").getBoundingClientRect().top < document.querySelector(".pz").getBoundingClientRect().top);
    check(v.form === "watch" && v.video && !v.quick && !v.text && before, "Watch puts the video first and folds the text away", v);
    await pg.click(".lquick [data-form=read], .lforms [data-form=read]"); v = await vis();
    check(v.form === "read" && v.text && v.video && !v.quick && await pg.evaluate(() => document.querySelector(".lvid").getBoundingClientRect().top > document.querySelector(".pz").getBoundingClientRect().top), "Read brings the full text back, with the video after the picture", v);
    await pg.click("#set-btn"); await pg.click('#set-tabs [data-tab="learn"]'); await pg.click(`#set-body [data-set="form"] button[data-v='"quick"']`); await pg.keyboard.press("Escape");
    await go("c-dsa.two"); check((await vis()).form === "quick", "Settings → Learning → Lessons open as sets it too");
    const bare = await pg.evaluate(() => { SET.form = "watch"; saveSettings(); const c = CONS.find(c => !videoHTML(c)); return c ? c.id : null; });
    if (bare) { await go("c-" + bare); check(await pg.evaluate(() => { const n = document.querySelector(".lvid .novid"); return !!n && n.getClientRects().length > 0 && /no video/.test(n.textContent) && n.querySelectorAll("[data-form]").length === 2; }), `a lesson without a video or lecture (${bare}) says so in Watch, and points to the other two forms`); }
    else check(await pg.evaluate(() => CONS.every(c => videoHTML(c).length > 50)), "every lesson has a video or a lecture for Watch");
    await ctx.close();
  }

  console.log("3. One next step at every moment");
  {
    const { ctx, pg, go } = await open("desk", "#c-dsa.bsearch");
    let n = await next(pg);
    check(n.l === "Start" && /Read the idea/.test(n.t) && n.to === "#learn", "a new lesson starts with: read the idea", n);
    await pg.evaluate(() => document.querySelector(".lbridge").scrollIntoView({ block: "center" })); await pg.waitForTimeout(400); n = await next(pg);
    check(n.l === "Next" && /See it move/.test(n.t) && n.to === ".pz", "once the explanation has been read: see it move", n);
    await pg.click(".pz [data-p=start]");
    for (let k = 0; k < 60 && await pg.evaluate(() => { const [a, b] = document.querySelector(".pz-n0").textContent.split(" / "); return +a < +b; }); k++) { await pg.click(".pz [data-p=next]"); const o = await pg.$(".pz [data-o]"); if (o) await o.click(); }
    n = await next(pg);
    check(/Did it land/.test(n.t) && n.to === "#landed" && await pg.evaluate(() => /Played/.test(document.querySelector("#c-prog .pchip.bonus.ok").textContent)), "after the picture: did it land? And the picture counts as played", n);
    await pg.click("#c-prog .ln-b"); await pg.waitForTimeout(300);
    check(await pg.evaluate(() => { const r = document.querySelector("#landed").getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight * .6; }), "the button jumps there");
    await pg.click('#landed [data-u="2"]'); await pg.waitForTimeout(200); n = await next(pg);
    const ex = await pg.evaluate(() => CI["dsa.bsearch"].exr);
    check(/^Exercise:/.test(n.t) && n.to === "#solve-" + ex && await pg.evaluate(() => lessonSteps(CI["dsa.bsearch"]).st[0].ok && document.querySelector("#learn input[data-mark]").checked), "\"Got it\" ticks Learn, and the next step is the exercise", n);
    await pg.evaluate(() => { seed("dsa.bsearch", "practice"); document.dispatchEvent(new CustomEvent("tic:prog")); }); n = await next(pg);
    check(/Test yourself: \d+ questions left/.test(n.t) && n.to === "#test", "after the practice: the questions that are left", n);
    await pg.evaluate(() => { seed("dsa.bsearch", "test"); document.dispatchEvent(new CustomEvent("tic:prog")); }); n = await next(pg);
    check(/Recall, then read the summary/.test(n.t) && n.to === "#recap", "then the summary", n);
    await pg.check("#recap input[data-mark]"); await pg.waitForTimeout(300); n = await next(pg);
    check(n.l === "Lesson done" && /^Next lesson:/.test(n.t) && /^#c-/.test(n.to), "a finished lesson points to the next one", n);
    await pg.evaluate(() => { for (const c of lessonInfo("dsa.bsearch").ch.ls) seed(c.id, "done"); document.dispatchEvent(new CustomEvent("tic:prog")); }); n = await next(pg);
    check(/Chapter 4 checkpoint/.test(n.t) && n.to === "#cp-4", "the last lesson of a chapter points to the checkpoint", n);
    await ctx.close();
  }

  console.log("4. Did it land? decides when the lesson comes back");
  {
    const { ctx, pg, go } = await open("desk", "#c-dsa.bsearch");
    const cards = await pg.evaluate(() => recallQs(CI["dsa.bsearch"]).map(q => q.k));
    check(cards.length >= 2 && cards.length <= 5 && cards[0] === "dsa.bsearch#k", "a lesson has one card for its key points and up to four for its terms", cards);
    check(await pg.evaluate(() => dueQs().length === 0 && !recallOn(CI["dsa.bsearch"])), "nothing is scheduled before the lesson is learned");
    check(await pg.evaluate(() => !!document.querySelector("#landed .ld-qb .chki, #landed .ld-qb .mopt")), "it starts with one question to answer from memory");
    await pg.click('#landed [data-u="0"]'); await pg.waitForTimeout(150);
    const lost = await pg.evaluate(() => [lessonSteps(CI["dsa.bsearch"]).st[0].ok, recallOn(CI["dsa.bsearch"]), document.querySelectorAll("#landed .ld-alt .btn").length, cst["dsa.bsearch"].u]);
    check(!lost[0] && !lost[1] && lost[2] >= 3 && lost[3] === 0, "\"Lost\" doesn't tick Learn: it offers the idea in other forms", lost);
    await pg.click('#landed .ld-alt [data-form="quick"]'); await pg.waitForTimeout(250);
    check(await pg.evaluate(() => document.querySelector("#learn").dataset.form === "quick" && document.querySelector(".lquick").getClientRects().length > 0), "…and one press opens the short version");
    await pg.click('#landed [data-u="1"]'); await pg.waitForTimeout(150);
    const shaky = await pg.evaluate(() => { const s = srs["dsa.bsearch#k"]; return [lessonSteps(CI["dsa.bsearch"]).st[0].ok, !!s, s && Math.round((s.due - Date.now()) / 3600e3), dueQs().length]; });
    check(shaky[0] && shaky[1] && shaky[2] === 4 && shaky[3] === 0, "\"Shaky\" ticks Learn and brings the cards back the same day (in 4 hours)", shaky);
    await go("c-dsa.sort"); await go("c-dsa.bsearch");
    check(await pg.evaluate(() => document.querySelector('#landed [data-u="1"]').getAttribute("aria-pressed") === "true" && store.get("cst", {})["dsa.bsearch"].u === 1 && !!store.get("srs", {})["dsa.bsearch#k"]), "the rating and the schedule are saved, and shown when the lesson is opened again");
    // another lesson, "Got it": the first review is a day away, then the gaps grow
    await go("c-dsa.two"); await pg.click('#landed [data-u="2"]'); await pg.waitForTimeout(150);
    const got = await pg.evaluate(() => Math.round((srs["dsa.two#k"].due - Date.now()) / 3600e3));
    check(got === 24, "\"Got it\" brings them back tomorrow", got);
    const clock = h => pg.evaluate(h => { window.__now = window.__now || Date.now; const real = window.__now; Date.now = () => real() + h * 3600e3; }, h);
    await clock(5); let due = await pg.evaluate(() => dueQs().map(q => q.k));
    check(due.length === cards.length && due.every(k => k.startsWith("dsa.bsearch#")) && new Set(due).size === due.length, "five hours later the shaky lesson's cards are due, each once", due);
    await clock(25); due = await pg.evaluate(() => dueQs().map(q => q.c));
    check(due.includes("dsa.two") && due.includes("dsa.bsearch"), "a day later the other lesson's cards are due too");
    await go("home"); const home = await pg.evaluate(() => [document.querySelector("#td-keep").innerText, document.querySelectorAll("#td-keep .tdo").length, todayList().shaky.map(c => c.id)]);
    check(/Review \d+ cards/.test(home[0]) && /key points and terms/.test(home[0]) && /didn't land/.test(home[0]) && home[2].join() === "dsa.bsearch", "Today's plan lists the cards and the lesson that didn't land", home);
    await go("drill"); const card = await pg.evaluate(() => ({ mode: DR.mode, n: DR.q.length, rc: !!document.querySelector("#dr-card .aitag.rc"), q: document.querySelector("#dr-card .fq").innerText, mixed: DR.q[0].c !== DR.q[1].c }));
    check(card.mode === "due" && card.rc && /From memory|In your own words/.test(card.q) && card.mixed, "the drill shows them as recall cards, with the two lessons mixed", card);
    const k0 = await pg.evaluate(() => DR.cur.k); await pg.click("#fc-show"); await pg.click('#dr-card .rate [data-r="2"]');
    const after = await pg.evaluate(k => [srs[k].b, Math.round((srs[k].due - Date.now()) / 864e5), dueQs().some(q => q.k === k)], k0);
    check(after[0] >= 1 && after[1] >= 1 && !after[2], "rating a card moves it on to a longer gap", after);
    await go("c-dsa.bsearch"); await pg.click('#landed [data-u="2"]'); await pg.waitForTimeout(150); await go("home");
    check(await pg.evaluate(() => todayList().shaky.length === 0 && !/didn't land/.test(document.querySelector("#td-keep").innerText)), "answering \"Got it\" later takes the lesson off the list");
    await ctx.close();
  }

  console.log("5. Warm-up, and recall before the summary");
  {
    const { ctx, pg, go } = await open("desk", "#c-dsa.bsearch");
    check(!await pg.$("#warm"), "no warm-up while the lesson before hasn't been tested");
    await pg.evaluate(() => seed("dsa.sort", "miss")); await go("c-dsa.two"); await go("c-dsa.bsearch");
    const w = await pg.evaluate(() => { const d = document.querySelector("#warm"); return d ? [d.open, d.querySelectorAll(".warm-q .mopt").length > 2, d.querySelectorAll(".warm-q").length, /Sorting/.test(d.querySelector("summary").textContent), warmQs(CI["dsa.bsearch"]).map(q => mcqSt[q.k].ok)] : null; });
    check(w && w[0] && w[1] && w[2] === 2 && w[3] && w[4][0] === false, "the lesson opens with two answered questions from the one before, the missed one first", w);
    await pg.evaluate(() => { for (const d of document.querySelectorAll("#warm .warm-q")) { const q = warmQs(CI["dsa.bsearch"])[+d.dataset.i]; d.querySelectorAll(".mopt")[+d.dataset.i === 0 ? (q.a + 1) % q.o.length : q.a].click(); } }); await pg.waitForTimeout(150);
    const wr = await pg.evaluate(() => [document.querySelector("#warm .warm-r").innerText, recallOn(CI["dsa.sort"]), Math.round((srs["dsa.sort#k"].due - Date.now()) / 3600e3), document.querySelectorAll("#warm .mopt.right").length]);
    check(/1 of 2/.test(wr[0]) && wr[1] && wr[2] === 4 && wr[3] === 2, "a miss shows the right answer and brings that lesson's cards back the same day", wr);
    const rc = await pg.evaluate(() => { const v = s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }; return [v("#recall1"), v("#recap .rc-body"), v("#recap input[data-mark]") || v("#recap .lmark")]; });
    check(rc[0] && !rc[1] && rc[2], "the summary is folded behind \"what do you remember?\"", rc);
    await pg.click("#recall1 [data-rc]");
    check(await pg.evaluate(() => document.querySelector("#recall1").hidden && document.querySelector("#recap .rc-body").getClientRects().length > 0 && /Remember these/.test(document.querySelector("#recap .rc-body").innerText)), "one press shows it");
    await pg.evaluate(() => { SET.recall = false; saveSettings(); }); await go("c-dsa.two");
    check(await pg.evaluate(() => !document.querySelector("#recall1") && document.querySelector("#recap .rc-body").getClientRects().length > 0), "the setting turns the recall step off");
    await ctx.close();
  }

  console.log("6. Marks: the same four everywhere, and a chapter needs two things");
  {
    const { ctx, pg, go } = await open("desk", "#course");
    await pg.evaluate(() => { const ls = courseChapters()[0].ls; ls.forEach((c, i) => seed(c.id, i % 3 ? "done" : "master")); seed(courseChapters()[1].ls[0].id, "test"); }); await go("ch-1");
    const m = await pg.evaluate(() => { const st = e => { const p = e.querySelector(".lrst .pip"); return [p.className.match(/s\d/)[0], (e.querySelector(".lrlab") || {}).textContent || "", getComputedStyle(p).backgroundColor, getComputedStyle(p, "::after").maskImage.slice(0, 8) || getComputedStyle(p, "::after").webkitMaskImage.slice(0, 8)]; };
      const rows = [...document.querySelectorAll("#chapter .lrow")].map(st); return { done: rows.find(r => r[0] === "s2"), mast: rows.find(r => r[0] === "s3"), key: document.querySelectorAll("#chapter .markkey .pip").length, side: [...document.querySelectorAll("#nav .si.sub .pip")].slice(0, 2).map(p => p.className) }; });
    check(m.done[1] === "Done" && m.mast[1] === "Mastered" && m.done[2] === m.mast[2] && /^url/.test(m.done[3]) && /^url/.test(m.mast[3]), "done and mastered have the same colour, a tick or a star inside, and the word next to them", m);
    check(m.key === 4, "the chapter page explains the four marks");
    check(/s1/.test(m.side[0]) && !/s2/.test(m.side[0]), "the menu doesn't mark a chapter as finished while its checkpoint is open", m.side);
    await go("home"); check(await pg.evaluate(() => /checkpoint of Chapter 1/.test(document.querySelector("#td-keep").innerText)), "Today's plan asks for that checkpoint");
    await pg.evaluate(() => { const cp = store.get("cp", {}); cp[1] = { pass: 1 }; store.set("cp", cp); }); await go("course"); await go("ch-1");
    check(await pg.evaluate(() => /s2/.test(document.querySelector("#nav .si.sub .pip").className) && !!document.querySelector("#chapter .donecard.chdone")), "with the checkpoint passed the chapter is finished, in the menu and on its page");
    await ctx.close();
  }

  console.log("7. On a phone");
  {
    const { ctx, pg, go } = await open("phone", "#c-dsa.bsearch");
    await pg.waitForSelector(".pz[data-play]");
    for (const f of ["quick", "read", "watch"]) {
      await pg.evaluate(f => document.querySelector(`.lforms [data-form="${f}"]`).click(), f); await pg.waitForTimeout(250);
      const r = await pg.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll("#concept .lforms button, #concept .ln-b, #landed [data-u], #warm .mopt, .pz [data-p=start]")].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 40).map(e => e.textContent.trim().slice(0, 20)) }));
      check(r.wide <= 1 && !r.small.length, `${f}: the page isn't wider than the screen, and every new button is big enough to press`, r);
    }
    const top = await pg.evaluate(() => { scrollTo(0, 0); const b = document.querySelector("#c-prog .ln-b").getBoundingClientRect(); return [Math.round(b.bottom), innerHeight]; });
    check(top[0] < top[1], "the first screen shows what to do first", top);
    await go("home"); const h = await pg.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.querySelectorAll("#home .todo").length]);
    check(h[0] <= 1 && h[1] === 2, "Today's plan fits: one list to keep, one to learn", h);
    await ctx.close();
  }

  console.log("8. The coding page says what to do next (needs the internet for Python)");
  for (const size of ["phone", "desk"]) {
    const { ctx, pg, go } = await open(size, "#c-dsa.bsearch");
    const pid = await pg.evaluate(() => lessonList(CI["dsa.bsearch"]).find(x => x.p).p.id); await go("solve-" + pid);
    const verdict = () => pg.waitForFunction(() => { const b = document.querySelector("#ws-sub"); return b && !b.disabled && document.querySelector("#ws-con .verdict"); }, null, { timeout: 120000 });
    const press = async id => { await pg.evaluate(id => { document.querySelector("#ws-con").innerHTML = ""; document.querySelector(id).click(); }, id); await verdict(); await pg.waitForTimeout(300); };
    await press("#ws-run"); const one = await pg.evaluate(() => !!document.querySelector("#ws-con .wnudge"));
    await press("#ws-sub"); const two = await pg.evaluate(() => { const n = document.querySelector("#ws-con .wnudge"); return n ? [n.getBoundingClientRect().top < document.querySelector("#ws-con .wcases").getBoundingClientRect().top, !!n.querySelector(".ws-hint")] : null; });
    check(!one && two && two[0] && two[1], `${size}: after a second miss, a line above the cases points to the hints and the lesson`, { one, two });
    await pg.click("#ws-con .ws-hint"); check(await pg.evaluate(() => document.querySelector('#ws-ltabs button[data-t="hints"]').classList.contains("on") && document.querySelector("#solve .ws").dataset.pane === "desc"), `${size}: it opens the hints`);
    await pg.evaluate(id => document.querySelector("#solve .edw-host")._ed.set(PBI[id].sol), pid); await press("#ws-sub"); await pg.waitForTimeout(600);
    const acc = await pg.evaluate(() => { const d = document.querySelector("#ws-con .wdone"), c = document.querySelector("#ws-con"), k = [...d.children], go = d.querySelector(".go"); const cr = c.getBoundingClientRect(), gr = go.getBoundingClientRect();
      return { first: go === k.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left)[0], above: d.getBoundingClientRect().top < document.querySelector("#ws-con .wcases").getBoundingClientRect().top, seen: gr.top >= cr.top && gr.bottom <= Math.min(cr.bottom, innerHeight), go: go.textContent.trim().slice(0, 40), n: k.length, nudge: !!document.querySelector("#ws-con .wnudge") }; });
    check(acc.first && acc.above && acc.seen && /^Next:/.test(acc.go) && acc.n === 3 && !acc.nudge, `${size}: after Accepted, the next problem stands first and in view, above the cases`, acc);
    await pg.click("#ws-con .wdone a[href$='/practice']"); await pg.waitForTimeout(1300);
    const land = await pg.evaluate(() => [curView, Math.round(document.querySelector("#practice").getBoundingClientRect().top), document.querySelectorAll("#practice .pi.ok").length]);
    check(land[0] === "c-dsa.bsearch/practice" && land[1] > 40 && land[1] < 260 && land[2] === 1, `${size}: Back to lesson lands on the practice list, with the problem ticked`, land);
    await ctx.close();
  }

  check(errors.length === 0, "no page errors", errors.slice(0, 5));
  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
})();
