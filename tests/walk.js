// Checks the lesson as a walkthrough (js/walk.js): the order of a lesson, the three forms (Quick, Read, Watch),
// the next step, "Did it land?", the warm-up, recall cards and their schedule, recall before the summary,
// Today's plan, the marks for lesson and chapter states, and that what you do in a lesson counts at once and stays.
// Usage: node tests/walk.js [path-to-html] [--only=1,3]   (the numbers of the sections below)
// Needs: npm i playwright && npx playwright install chromium.
const { browser: engine, phone } = require("./browser"), { serve } = require("./serve");
const path = require("path");

const file = path.resolve(process.argv.find(a => a.endsWith(".html")) || path.join(__dirname, "..", "index.html"));
const URL = "file://" + file, ONLY = (process.argv.find(a => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean).map(Number);
let failures = 0, section = 0;
const mine = name => { section++; const y = !ONLY.length || ONLY.includes(section); if (y) console.log(section + ". " + name); return y; };
const check = (ok, msg, extra) => { console.log((ok ? "  ✓ " : "  ✗ ") + msg + (ok || extra === undefined ? "" : "  →  " + JSON.stringify(extra))); if (!ok) failures++; };

// runs in the page: marks a lesson's practice and test as done, the way the app stores it
const SEED = `window.seed = (id, how) => { const c = CI[id]; cst[id] = Object.assign({}, cst[id], { o: 1 });
  if (how !== "test") { if (c.exr) solved[c.exr] = 1; for (const x of lessonList(c)) { if (x.t === 3 && how !== "master") continue; if (x.p) solved[x.p.id] = 1; else xatt[xrKey(c, x.i)] = "a written attempt that is long enough to count"; } }
  if (how !== "practice") mcqOf(c).forEach((q, i) => { mcqSt[q.k] = { v: q.o ? (how === "miss" && i === 0 ? (q.a + 1) % q.o.length : q.a) : [].concat(q.ans)[0], ok: !(how === "miss" && i === 0), t: 1 }; });
  if (how === "done" || how === "master") cst[id].v = cst[id].r = cst[id].sm = 1;
  store.set("cst", cst); store.set("solved", solved); store.set("mcq", mcqSt); store.set("xatt", xatt); };`;

(async () => {
  const browser = await engine.launch(), errors = [];
  const open = async (size, hash, settings) => {
    const ctx = await browser.newContext(size === "phone" ? phone(360, 690) : { viewport: { width: 1280, height: 860 } });
    await ctx.addInitScript(s => { if (!localStorage.getItem("tic:settings")) localStorage.setItem("tic:settings", JSON.stringify(Object.assign({ anim: "off" }, s))); localStorage.setItem("tic:pz", JSON.stringify({ base: "simple", open: {}, guide: 1 })); }, settings || {});
    // Saved state is checked through the store and by opening the lesson again, not by reloading: under load
    // Chromium sometimes gives a reloaded file:// page empty storage, which says nothing about the app.
    const pg = await ctx.newPage(); pg.on("pageerror", e => errors.push(hash + ": " + e.message));
    await pg.goto(URL + hash); await pg.waitForTimeout(700); await pg.addScriptTag({ content: SEED });
    const go = async h => { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(450); };
    return { ctx, pg, go };
  };
  // the filled ones among the buttons that repeat the next step and the summary's own: only one of them leads on a screen
  const lead = pg => pg.evaluate(() => { const go = getComputedStyle(document.querySelector("#c-prog .ln-b")).backgroundColor; return [...document.querySelectorAll("#concept [data-next] .ln-b, #recall1:not([hidden]) [data-rc]")].map(b => getComputedStyle(b).backgroundColor === go ? 1 : 0).join(""); });
  const next = pg => pg.evaluate(() => { const b = document.querySelector("#c-prog .ln-b"); return { l: document.querySelector("#c-prog .ln-l").textContent, t: b.textContent.trim(), to: b.dataset.jump || b.getAttribute("href") }; });

  if (mine("A lesson reads in an order a person can follow")) {
    const { ctx, pg, go } = await open("desk", "#c-dsa.bsearch");
    await pg.waitForSelector(".pz[data-play]");
    const o = await pg.evaluate(() => { const y = s => { const e = document.querySelector(s); return e && e.getClientRects().length ? Math.round(e.getBoundingClientRect().top + scrollY) : null; };
      return { forms: y(".lforms"), idea: y("#learn .cbody.basic"), bridge: y(".lbridge"), pic: y(".pz"), video: y(".lvid"), deep: y("#learn .lf-r:not(.lf-w) h2"), landed: y("#landed"), mark: y("#learn .lmark"), practice: y("#practice"), quick: y(".lquick") }; });
    check(["forms", "idea", "bridge", "pic", "video", "deep", "landed", "mark", "practice"].every((k, i, K) => o[k] !== null && (!i || o[K[i - 1]] < o[k])), "the idea in plain words, then the picture, then the video and details, then \"Did it land?\"", o);
    check(o.quick === null, "Read shows the full text, not the short version");
    const pz = await pg.evaluate(() => { const z = document.querySelector(".pz"); z.querySelector("[data-p=open]").click(); return [z.querySelector("[data-p=start]").getClientRects().length, z.querySelector(".pz-stage").getClientRects().length, [".pz-aim", ".pz-story", ".pz-wf"].map(s => z.querySelector(s).textContent.trim().length > 12), z.querySelectorAll("[data-st]").length]; });
    check(pz[0] && pz[1] && pz[2].every(Boolean) && pz[3] === 4, "the picture opens in its own window: four stages, what this is, what to watch for, the picture and Start", pz); await pg.click(".pz [data-p=close]"); await pg.waitForFunction(() => !history.state.pz);
    check(await pg.evaluate(() => /Next|Start/.test(document.querySelector("#c-prog .ln-l").textContent) && document.querySelectorAll("#concept [data-next] .ln-b").length === 3), "the next step stands at the top and at the end of Learn, Practice and Test");
    let ld = await lead(pg); check(ld === "1110", "while something else comes next, \"Show the summary\" is a quiet button", ld);
    // a press anywhere else in Learn is left alone: the page doesn't jump, and the "Watched" box under the video can be ticked
    const still = await pg.evaluate(async () => { const w = document.querySelector("#learn .vcard input[data-mark]") || document.querySelector("#learn input[data-mark]"); w.scrollIntoView({ block: "center" }); await new Promise(r => setTimeout(r, 150)); const y = scrollY; document.querySelector("#learn .cbody").click(); w.click(); await new Promise(r => setTimeout(r, 200)); return [Math.abs(scrollY - y) < 4, w.checked, lessonSteps(CI["dsa.bsearch"]).st[0].ok, document.querySelector("#learn").dataset.form]; });
    check(still[0] && still[1] && still[2] && still[3] === "read", "pressing text or ticking Watched in Learn doesn't jump or switch the form", still);
    await ctx.close();
  }

  if (mine("Three forms: Quick, Read, Watch")) {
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
    // a long lecture starts at the part on this topic: on the page, at the second address, and in a new tab
    const asked = []; await pg.route(/lecture\.example/, r => { asked.push(r.request().url().split("/").pop()); r.abort(); });
    await pg.evaluate(() => { NOVID["dsa.two"] = [{ s: "A talk", t: "A long talk", u: "https://lecture.example/a.mp4", lo: "https://lecture.example/b.mp4", m: 90, at: [22, 37] }]; });
    await go("c-dsa.two");
    const lec = await pg.evaluate(async () => {
      const d = document.querySelector(".lvid details.nvb"), row = d.querySelector(".nv"), was = [d.textContent.includes("The part on this topic: minutes 22 to 37"), row.querySelector(".nvx a").getAttribute("href")]; d.open = true;
      const src = []; new MutationObserver(ms => { for (const m of ms) if (m.target.matches && m.target.matches("video")) src.push(m.target.getAttribute("src")); }).observe(row, { subtree: true, attributes: true, attributeFilter: ["src"] });
      row.querySelector(".nvp").click(); const v = row.querySelector("video"); src.push(v && v.getAttribute("src"));
      for (let i = 0; i < 50 && !row.querySelector(".nverr"); i++) await new Promise(r => setTimeout(r, 100));
      return [...was, src, !!row.querySelector(".nverr")]; });
    check(lec[0] && lec[1].endsWith("a.mp4#t=1320") && lec[2].some(x => /a\.mp4#t=1320$/.test(x)) && lec[2].some(x => /b\.mp4#t=1320$/.test(x)) && lec[3] && asked.length >= 2, "a long lecture starts at the part on this topic, tries its second address, and says so when it can't play", [lec, asked]);
    await pg.unroute(/lecture\.example/); await go("c-dsa.bsearch");
    await pg.click("#set-btn"); await pg.click('#set-tabs [data-tab="learn"]'); await pg.click(`#set-body [data-set="form"] button[data-v='"quick"']`); await pg.keyboard.press("Escape");
    await go("c-dsa.two"); check((await vis()).form === "quick", "Settings → Learning → Lessons open as sets it too");
    const bare = await pg.evaluate(() => { SET.form = "watch"; saveSettings(); const c = CONS.find(c => !videoHTML(c)); return c ? c.id : null; });
    if (bare) { await go("c-" + bare); check(await pg.evaluate(() => { const n = document.querySelector(".lvid .novid"); return !!n && n.getClientRects().length > 0 && /no video/.test(n.textContent) && n.querySelectorAll("[data-form]").length === 2; }), `a lesson without a video or lecture (${bare}) says so in Watch, and points to the other two forms`); }
    else check(await pg.evaluate(() => CONS.every(c => videoHTML(c).length > 50)), "every lesson has a video or a lecture for Watch");
    await ctx.close();
  }

  if (mine("One next step at every moment")) {
    const { ctx, pg, go } = await open("desk", "#c-dsa.bsearch");
    let n = await next(pg);
    check(n.l === "Start" && /Read the idea/.test(n.t) && n.to === "#learn", "a new lesson starts with: read the idea", n);
    await pg.evaluate(() => document.querySelector(".lbridge").scrollIntoView({ block: "center" })); await pg.waitForTimeout(400); n = await next(pg);
    check(n.l === "Next" && /See it move/.test(n.t) && n.to === ".pz", "once the explanation has been read: see it move", n);
    await pg.click(".pz [data-p=open]"); await pg.click(".pz [data-p=start]"); await pg.click('.pz [data-st="1"]');
    for (let k = 0; k < 60 && await pg.evaluate(() => { const [a, b] = document.querySelector(".pz-n0").textContent.match(/\d+/g); return +a < +b; }); k++) { await pg.click(".pz [data-p=next]"); const o = await pg.$(".pz [data-o]"); if (o) await o.click(); }
    await pg.click(".pz [data-p=close]"); await pg.waitForFunction(() => !history.state.pz); n = await next(pg);
    check(/Did it land/.test(n.t) && n.to === "#landed" && await pg.evaluate(() => /Played/.test(document.querySelector("#c-prog .pchip.bonus.ok").textContent)), "after the picture: did it land? And the picture counts as played", n);
    await pg.click("#c-prog .ln-b"); await pg.waitForTimeout(300);
    check(await pg.evaluate(() => { const r = document.querySelector("#landed").getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight * .6; }), "the button jumps there");
    const filled = () => pg.evaluate(() => { const ac = getComputedStyle(document.querySelector("#c-prog .ln-b")).backgroundColor; return [...document.querySelectorAll("#landed button, #learn>.lnext .ln-b")].filter(b => b.checkVisibility({ visibilityProperty: true }) && getComputedStyle(b).backgroundColor === ac).map(b => b.textContent.trim()); }), f0 = await filled();
    await pg.click('#landed [data-u="2"]'); await pg.waitForTimeout(200); n = await next(pg);
    const ex = await pg.evaluate(() => CI["dsa.bsearch"].exr);
    check(/^Exercise:/.test(n.t) && n.to === "#solve-" + ex && await pg.evaluate(() => lessonSteps(CI["dsa.bsearch"]).st[0].ok && document.querySelector("#learn input[data-mark]").checked), "\"Got it\" ticks Learn, and the next step is the exercise", n);
    await pg.mouse.move(0, 0); await pg.waitForTimeout(400); const f1 = await filled(); check(!f0.length && f1.length === 1 && f1[0] === n.t, "no button under the question leads back to it; with the answer the next step is the one filled button there", [f0, f1]);
    const cnt = await pg.evaluate(id => { solved[id] = 1; document.dispatchEvent(new CustomEvent("tic:prog")); return [document.querySelector("#c-prog .ln-s").textContent, [...document.querySelectorAll("#c-prog .pchip")].map(e => e.textContent).find(t => /^Practice/.test(t))]; }, ex);
    check(/^\d+ of \d+ done$/.test(cnt[0]) && `Practice ${cnt[0]}` === cnt[1] + " done", "the words under the button and the list below it count the same", cnt);
    await pg.evaluate(() => { seed("dsa.bsearch", "practice"); document.dispatchEvent(new CustomEvent("tic:prog")); }); n = await next(pg);
    check(/Test yourself: \d+ questions left/.test(n.t) && n.to === "#test", "after the practice: the questions that are left", n);
    await pg.evaluate(() => { seed("dsa.bsearch", "test"); document.dispatchEvent(new CustomEvent("tic:prog")); }); n = await next(pg);
    check(/Recall, then read the summary/.test(n.t) && n.to === "#recap", "then the summary", n);
    ld = await lead(pg); check(ld === "0001", "now \"Show the summary\" leads, and the same step above it is quiet", ld);
    await pg.check("#recap input[data-mark]"); await pg.waitForTimeout(300); n = await next(pg);
    check(n.l === "Lesson done" && /^Next lesson:/.test(n.t) && /^#c-/.test(n.to), "a finished lesson points to the next one", n);
    await pg.evaluate(() => { for (const c of lessonInfo("dsa.bsearch").ch.ls) seed(c.id, "done"); document.dispatchEvent(new CustomEvent("tic:prog")); }); n = await next(pg);
    check(/Chapter 3 checkpoint/.test(n.t) && n.to === "#cp-patterns", "the last lesson of a chapter points to the checkpoint", n);
    await ctx.close();
  }

  if (mine("Did it land? decides when the lesson comes back")) {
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
    check(await pg.evaluate(() => [...document.querySelectorAll("#landed .ld-alt [data-form]")].map(b => b.dataset.form).join()) === "read,watch", "…and then offers the full text in its place", await pg.evaluate(() => document.querySelector("#landed .ld-alt").textContent));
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
    const same = await pg.evaluate(() => [dueQs().length, +document.querySelector("#nav .badge").textContent, +document.querySelector("#dr-mode .segn").textContent, parseInt(document.querySelector('#nav .sbst a[href="#drill"]').textContent)]);
    check(new Set(same).size === 1, "the menu counts the rated card at once, like the pile", same);
    // two devices: here the lesson turned out shaky a minute ago, there the card was reviewed an hour ago
    const sync = await pg.evaluate(k => { const keep = JSON.stringify(srs), now = Date.now(), c = CI[k.split("#")[0]], there = { [k]: { b: 4, n: 5, t: now - 3600e3, due: now + 9 * 864e5 } };
      srs[k] = { b: 3, n: 4, t: now - 7200e3, due: now + 5 * 864e5 }; scheduleRecall(c, 1); store.mergeRemote({ srs: JSON.stringify(there) }, { srs: now + 1e6 }); const a = store.get("srs")[k];
      delete srs[k]; scheduleRecall(c, 2); store.mergeRemote({ srs: JSON.stringify(there) }, { srs: 1 }); const b = store.get("srs")[k];
      srs = JSON.parse(keep); store.set("srs", srs); return [a.b, Math.round((a.due - now) / 3600e3), b.b]; }, k0);
    check(sync[0] === 0 && sync[1] === 4 && sync[2] === 4, "a sync keeps the card for today over an older review on another device, but a new card doesn't undo reviews done there", sync);
    await go("c-dsa.bsearch"); await pg.click('#landed [data-u="2"]'); await pg.waitForTimeout(150); await go("home");
    check(await pg.evaluate(() => todayList().shaky.length === 0 && !/didn't land/.test(document.querySelector("#td-keep").innerText)), "answering \"Got it\" later takes the lesson off the list");
    await ctx.close();
  }

  if (mine("Warm-up, and recall before the summary")) {
    const { ctx, pg, go } = await open("desk", "#c-dsa.bsearch");
    check(!await pg.$("#warm"), "no warm-up while the lesson before hasn't been tested");
    await pg.evaluate(() => seed("dsa.sort", "miss")); await go("c-dsa.two"); await go("c-dsa.bsearch");
    const w = await pg.evaluate(() => { const d = document.querySelector("#warm"); return d ? [d.open, d.querySelectorAll(".warm-q .mopt").length > 2, d.querySelectorAll(".warm-q").length, /Sorting/.test(d.querySelector("summary").textContent), warmQs(CI["dsa.bsearch"]).map(q => mcqSt[q.k].ok)] : null; });
    check(w && !w[0] && w[1] && w[2] === 2 && w[3] && w[4][0] === false, "the lesson offers two answered questions from the one before in one closed row, the missed one first", w);
    await pg.locator("#warm > summary").focus(); await pg.keyboard.press("Enter"); await pg.waitForTimeout(100);
    const wo = await pg.evaluate(() => [document.querySelector("#warm").open, [...document.querySelectorAll("#warm .mopt")].every(e => e.getClientRects().length > 0), document.querySelector("#warm .warm-r").innerText]);
    check(wo[0] && wo[1] && wo[2] === "", "one press opens it, and nothing is answered yet", wo);
    await pg.evaluate(() => { for (const d of document.querySelectorAll("#warm .warm-q")) { const q = warmQs(CI["dsa.bsearch"])[+d.dataset.i]; d.querySelector(`.mopt[data-j="${+d.dataset.i === 0 ? (q.a + 1) % q.o.length : q.a}"]`).click(); } }); await pg.waitForTimeout(150);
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

  if (mine("Marks: the same four everywhere, and a chapter needs two things")) {
    const { ctx, pg, go } = await open("desk", "#course");
    await pg.evaluate(() => { const ls = courseChapters()[0].ls; ls.forEach((c, i) => seed(c.id, i % 3 ? "done" : "master")); seed(courseChapters()[1].ls[0].id, "test"); }); await go("ch-1");
    const m = await pg.evaluate(() => { const st = e => { const p = e.querySelector(".lrst .pip"); return [p.className.match(/s\d/)[0], (e.querySelector(".lrlab") || {}).textContent || "", getComputedStyle(p).backgroundColor, getComputedStyle(p, "::after").maskImage.slice(0, 8) || getComputedStyle(p, "::after").webkitMaskImage.slice(0, 8)]; };
      const rows = [...document.querySelectorAll("#chapter .lrow")].map(st); return { done: rows.find(r => r[0] === "s2"), mast: rows.find(r => r[0] === "s3"), key: document.querySelectorAll("#chapter .markkey .pip").length, side: [...document.querySelectorAll("#nav .si.sub .pip")].slice(0, 2).map(p => p.className) }; });
    check(m.done[1] === "Done" && m.mast[1] === "Mastered" && m.done[2] === m.mast[2] && /^url/.test(m.done[3]) && /^url/.test(m.mast[3]), "done and mastered have the same colour, a tick or a star inside, and the word next to them", m);
    check(m.key === 4, "the chapter page explains the four marks");
    check(/s1/.test(m.side[0]) && !/s2/.test(m.side[0]), "the menu doesn't mark a chapter as finished while its checkpoint is open", m.side);
    await go("home"); check(await pg.evaluate(() => /checkpoint of Chapter 1/.test(document.querySelector("#td-keep").innerText)), "Today's plan asks for that checkpoint");
    await pg.evaluate(() => { const cp = store.get("cp", {}); cp[cpKey(courseChapters()[0])] = { pass: 1 }; store.set("cp", cp); }); await go("course"); await go("ch-1");
    check(await pg.evaluate(() => /s2/.test(document.querySelector("#nav .si.sub .pip").className) && !!document.querySelector("#chapter .donecard.chdone")), "with the checkpoint passed the chapter is finished, in the menu and on its page");
    await ctx.close();
  }

  if (mine("On a phone")) {
    const { ctx, pg, go } = await open("phone", "#c-dsa.bsearch");
    await pg.waitForSelector(".pz[data-play]");
    for (const f of ["quick", "read", "watch"]) {
      await pg.evaluate(f => document.querySelector(`.lforms [data-form="${f}"]`).click(), f); await pg.waitForTimeout(250);
      const r = await pg.evaluate(() => { const L = [...document.querySelectorAll("#concept .lforms button, #concept .ln-b, #landed [data-u], #warm .mopt, .pz [data-p=open]")].filter(e => e.getClientRects().length); return { n: L.length, wide: document.documentElement.scrollWidth - innerWidth, small: L.filter(e => e.getBoundingClientRect().height < 40).map(e => e.textContent.trim().slice(0, 20)) }; });
      check(r.n > 10 && r.wide <= 1 && !r.small.length, `${f}: the page isn't wider than the screen, and every new button is big enough to press`, r);
    }
    const top = await pg.evaluate(() => { scrollTo(0, 0); const b = document.querySelector("#c-prog .ln-b").getBoundingClientRect(); return [Math.round(b.bottom), innerHeight]; });
    check(top[0] < top[1], "the first screen shows what to do first", top);
    await go("home"); const h = await pg.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.querySelectorAll("#home .todo").length]);
    check(h[0] <= 1 && h[1] === 2, "Today's plan fits: one list to keep, one to learn", h);
    await ctx.close();
  }

  if (mine("The worked example, the questions and the mistaken ideas come when the lesson opens")) {
    const { ctx, pg, go } = await open("desk", "#home"), depth = () => pg.evaluate(() => ({ files: Object.keys(FETCHED).filter(f => /depth/.test(f)).length, wait: !!document.querySelector("#learn [data-depth]"), h: [...document.querySelectorAll("#learn h2")].filter(x => /Worked example|Questions people ask/.test(x.textContent)).length, faq: document.querySelectorAll("#learn .faq details").length, myth: document.querySelectorAll("#learn .myths dt").length, code: !!document.querySelector("#learn .wk code.py span"), toc: [...document.querySelectorAll("#toc-list .tocl")].filter(x => /Worked example|Questions people ask/.test(x.textContent)).length }));
    check(await pg.evaluate(() => CONS.every(c => !c.wk) && Object.keys(FETCHED).length === 0), "none of it loads with the page");
    await go("c-dsa.two"); await pg.waitForSelector("#learn .wk"); await pg.waitForTimeout(100); let d = await depth();
    check(d.files === 1 && !d.wait && d.h === 2 && d.faq >= 3 && d.myth >= 2 && d.code && d.toc === 2, "the lesson gets its three sections, with coloured code, and the page's contents list them", d);
    await go("c-dsa.hashing"); const n = await depth(); await go("c-dsa.two"); d = await depth();
    check(n.files === 1 && n.h === 2 && d.faq <= 5 && d.myth <= 4 && d.h === 2, "a lesson of the same file has them at once, and coming back doesn't double them", { n, d });
    await pg.evaluate(() => { const add = document.head.append; document.head.append = function (s) { setTimeout(() => add.call(this, s), /play/.test(s.src) ? 1500 : 0); }; }); await pg.setViewportSize({ width: 1440, height: 860 }); await go("c-py.vars"); await pg.waitForSelector(".pz[data-play]"); await pg.waitForTimeout(100);
    const gone = await pg.evaluate(() => TOC.filter(t => !t.el.isConnected).map(t => t.n)); await pg.click("#toc-list .tocl >> text=Play with it"); await pg.waitForTimeout(600); const pzTop = await pg.evaluate(() => [scrollY, Math.round(document.querySelector("#learn .pz h2").getBoundingClientRect().top)]);
    check(!gone.length && pzTop[0] > 300 && pzTop[1] > 0 && pzTop[1] < 200, "the interactive part comes last of all: the page's contents lead to it at once", [gone, pzTop]); await pg.setViewportSize({ width: 1280, height: 860 });
    const file = await pg.evaluate(() => { const f = DEPTHF["dsa.sort"]; DEPTHF["dsa.sort"] = "missing"; return f; }); await go("c-dsa.sort"); await pg.waitForSelector("#learn [data-depth] button");
    check(await pg.evaluate(() => /couldn't be loaded/.test(document.querySelector("#learn [data-depth]").textContent)), "a file that can't be fetched: the lesson says so");
    await pg.evaluate(f => { DEPTHF["dsa.sort"] = f; const b = document.querySelector("#learn [data-depth] button"), go = b.onclick; b.onclick = () => { go(); window.busy = !!document.querySelector("#learn [data-depth] .lgo.busy"); }; }, file); await pg.focus("#learn [data-depth] button"); await pg.keyboard.press("Enter"); await pg.waitForSelector("#learn .wk"); d = await depth();
    const at = await pg.evaluate(() => document.activeElement.textContent.trim()); check(!d.wait && d.h === 2 && at.startsWith("Worked example"), "…and Try again brings them, and the keyboard to them", [d, at]); check(await pg.evaluate(() => window.busy), "…and the logo climbs while they are on their way");
    await ctx.close();
    const ph = await open("phone", "#c-dsa.two"); await ph.pg.waitForSelector("#learn .wk");
    const wide = await ph.pg.evaluate(async () => {
      await Promise.all(Object.keys(DEPTH_AT).map(f => fetchContent(`content/depth/${f}.js`))); applyMore();
      const box = document.querySelector("#learn .wk").parentElement, bad = []; let n = 0;
      for (const c of CONS) if (c.wk) { n++; box.innerHTML = depthHTML(c); box.querySelectorAll("details").forEach(x => { x.open = true; }); const R = box.getBoundingClientRect().right;
        for (const e of box.querySelectorAll("*")) if (e.getBoundingClientRect().right > R + 1 && !e.closest("pre, table") && e.getClientRects().length) { bad.push(c.id + ": " + e.tagName); break; }
        for (const e of box.querySelectorAll("table")) if (e.scrollWidth > e.clientWidth + 1 && !/auto|scroll/.test(getComputedStyle(e).overflowX + getComputedStyle(e.parentElement).overflowX)) { bad.push(c.id + ": table"); break; } }
      return [n, bad, document.documentElement.scrollWidth - innerWidth]; });
    check(wide[0] >= 12 && !wide[1].length && wide[2] <= 1, `on a phone nothing of it is wider than the page (${wide[0]} lessons)`, wide[1].slice(0, 8));
    await ph.ctx.close();
  }

  if (mine("The coding page says what to do next (needs the internet for Python)")) for (const size of ["phone", "desk"]) {
    const { ctx, pg, go } = await open(size, "#c-dsa.bsearch");
    const pid = await pg.evaluate(() => lessonList(CI["dsa.bsearch"]).find(x => x.p).p.id); await go("solve-" + pid);
    const verdict = () => pg.waitForFunction(() => { const b = document.querySelector("#ws-sub"); return b && !b.disabled && document.querySelector("#ws-con .verdict"); }, null, { timeout: 120000 });
    const press = async id => { await pg.evaluate(id => { document.querySelector("#ws-con").innerHTML = ""; document.querySelector(id).click(); }, id); await verdict(); await pg.waitForTimeout(300); };
    await press("#ws-run"); const one = await pg.evaluate(() => !!document.querySelector("#ws-con .wnudge"));
    await press("#ws-sub"); const two = await pg.evaluate(() => { const n = document.querySelector("#ws-con .wnudge"); return n ? [n.getBoundingClientRect().top < document.querySelector("#ws-con .wcases").getBoundingClientRect().top, !!n.querySelector(".ws-hint")] : null; });
    check(!one && two && two[0] && two[1], `${size}: after a second miss, a line above the cases points to the hints and the lesson`, { one, two });
    await pg.evaluate(() => { window._py = runPy; window.runPy = async ({ tests }) => ({ tests: tests.map(([call, exp]) => ({ ok: true, call, got: exp, exp })), out: "" }); }); await press("#ws-run");
    const fine = await pg.evaluate(() => [document.querySelector("#ws-con .verdict").textContent, !!document.querySelector("#ws-con .wnudge")]); check(fine[0] === "All cases passed" && !fine[1], `${size}: a run that passed isn't told "Stuck?"`, fine);
    await pg.evaluate(() => { window.runPy = async () => ({ tests: [], err: { type: "SyntaxError", msg: "expected ':'", line: 2 }, out: "" }); }); await press("#ws-run"); await press("#ws-run");
    const slip = await pg.evaluate(() => { window.runPy = window._py; return [document.querySelector("#ws-con .verdict").textContent, document.querySelectorAll("#ws-con .wnudge").length, /expected ':'/.test(document.querySelector("#ws-con").innerText)]; }); check(slip[0] === "Syntax Error" && !slip[1] && slip[2], `${size}: a slip in the syntax shows its error, not a hint for the problem`, slip); await press("#ws-sub");
    await pg.click("#ws-con .ws-hint"); check(await pg.evaluate(() => document.querySelector('#ws-ltabs button[data-t="hints"]').classList.contains("on") && document.querySelector("#solve .ws").dataset.pane === "desc"), `${size}: it opens the hints`);
    await pg.evaluate(id => document.querySelector("#solve .edw-host")._ed.set(PBI[id].sol), pid); await press("#ws-run");
    const ran = await pg.evaluate(() => [document.querySelector("#ws-con .verdict").textContent, !!document.querySelector("#ws-con .wnudge")]); check(/passed/.test(ran[0]) && !ran[1], `${size}: a run that passes doesn't ask whether you're stuck`, ran);
    await press("#ws-sub"); await pg.waitForTimeout(600);
    if (size === "phone") { const tops = await pg.evaluate(() => [...document.querySelectorAll("#ws-con .wcases button")].map(b => Math.round(b.getBoundingClientRect().top))); check(tops.length > 6 || new Set(tops).size === 1, "phone: up to six cases stand in one line", tops); }
    const acc = await pg.evaluate(() => { const d = document.querySelector("#ws-con .wdone"), c = document.querySelector("#ws-con"), k = [...d.children], go = d.querySelector(".go"); const cr = c.getBoundingClientRect(), gr = go.getBoundingClientRect();
      return { first: go === k.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left)[0], above: d.getBoundingClientRect().top < document.querySelector("#ws-con .wcases").getBoundingClientRect().top, seen: gr.top >= cr.top && gr.bottom <= Math.min(cr.bottom, innerHeight), go: go.textContent.trim().slice(0, 40), n: k.length, nudge: !!document.querySelector("#ws-con .wnudge") }; });
    check(acc.first && acc.above && acc.seen && /^Next:/.test(acc.go) && acc.n === 3 && !acc.nudge, `${size}: after Accepted, the next problem stands first and in view, above the cases`, acc);
    await pg.click("#ws-con .wdone a[href$='/practice']"); await pg.waitForFunction(() => { const e = document.querySelector("#concept.on #practice"), t = e && e.getBoundingClientRect().top; return t > 40 && t < 260; }, null, { timeout: 15000 }).catch(() => {}); await pg.waitForTimeout(400);
    const land = await pg.evaluate(() => [curView, Math.round(document.querySelector("#practice").getBoundingClientRect().top), document.querySelectorAll("#practice .pi.ok").length]);
    check(land[0] === "c-dsa.bsearch/practice" && land[1] > 40 && land[1] < 260 && land[2] === 1, `${size}: Back to lesson lands on the practice list, with the problem ticked`, land);
    if (size === "desk") {
      await go("solve-lw6"); const bare = await pg.evaluate(() => [!!document.querySelector("#ws-addcase"), getComputedStyle(document.querySelector("#ws-case .out")).borderTopWidth]);
      check(!bare[0] && bare[1] === "0px", "a problem without inputs: no line above the only value, and no button for a case that couldn't differ", bare);
      const spoil = await pg.evaluate(() => { const T = PB.filter(p => p.kind === "trace"); return [T.length, T.filter(p => exampleHTML(p)).map(p => p.id), document.querySelector("#ws-case").textContent.trim(), !!document.querySelector("#ws-left .exm")]; });
      check(spoil[0] > 3 && !spoil[1].length && !/\d/.test(spoil[2]) && !spoil[3], "a Predict problem doesn't give its answer away as an example or as the expected value", spoil);
      await go("solve-xe26"); const cols = await pg.evaluate(() => [...document.querySelectorAll("#ws-case table")].flatMap(t => [...t.rows[0].cells].map((h, i) => [h.textContent, [...new Set([...t.rows].map(r => getComputedStyle(r.cells[i]).textAlign))].join()])));
      check(cols.length > 5 && cols.every(c => !c[1].includes(",")), "a table of an SQL problem: a column's name, its numbers and its NULLs stand at one side", cols);
    }
    await ctx.close();
  }

  if (mine("Challenges of a picture")) {
    const { ctx, pg } = await open("desk", "#c-dsa.fastslow");
    await pg.waitForSelector(".pz[data-play]");
    // the first example under Try does what the first challenge asks for: it shows the way, but only an own change earns the tick
    const r = await pg.evaluate(async () => { const z = document.querySelector(".pz"), q = s => z.querySelector(s), wait = ms => new Promise(f => setTimeout(f, ms)), end = () => { const s = q(".pz-scrub"); s.value = s.max; s.dispatchEvent(new Event("input", { bubbles: true })); }, left = () => z.querySelectorAll(".pz-goals [data-goal]").length;
      q("[data-p=open]").click(); q("[data-p=start]").click(); await wait(50); q('[data-st="2"]').click(); const all = left(); q('[data-try="0"]').click(); end(); await wait(50); const tip = q(".pz-tip"), a = [left(), !tip.hidden && tip.textContent.trim()];
      const n = q('.pz-in input[type="range"]'), was = n.value; for (const v of [+was - 1, was]) { n.value = v; n.dispatchEvent(new Event("input", { bubbles: true })); n.dispatchEvent(new Event("change", { bubbles: true })); await wait(50); } end(); await wait(50); return [all, a, left()]; });
    check(r[1][0] === r[0] && /yourself/.test(r[1][1]), "a ready example doesn't tick a challenge, and a line says why", r);
    check(r[2] === r[0] - 1, "the same thing done by the learner does", r);
    await ctx.close();
  }

  if (mine("With the keyboard and a screen reader")) {
    const { ctx, pg } = await open("desk", "#c-dsa.bsearch");
    await pg.waitForSelector(".view.on .pz[data-play]");
    const at = () => pg.evaluate(() => { const e = document.activeElement; return { tag: e.tagName, cls: e.className, in: ["#learn", "#practice", "#test", ".rc-body", ".pz-eq", "#fc-ans", ".fq"].filter(q => e.closest(q)), text: (e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 60), title: document.title, live: !!e.closest('[aria-live="polite"],[role="status"]') }; });
    const enter = async q => { await pg.locator(q).first().focus(); await pg.keyboard.press("Enter"); await pg.waitForTimeout(400); return at(); };
    const name = await pg.evaluate(() => CI["dsa.bsearch"].n);
    check((await at()).title.includes(name), "the window's title names the lesson", await at());
    // on the first page of a visit, the keyboard starts at the very top: past the top bar and the menu with one key
    await pg.evaluate(() => { scrollTo(0, 600); document.activeElement.blur(); const a = document.createElement("button"); document.body.prepend(a); a.focus(); a.remove(); }); await pg.keyboard.press("Tab"); const skip = [await pg.evaluate(() => [document.activeElement.id, +getComputedStyle(document.activeElement).opacity].join())]; await pg.keyboard.press("Enter"); await pg.waitForTimeout(200);
    skip.push(await pg.evaluate(() => { const e = document.activeElement, t = e.getBoundingClientRect().top; return [e.tagName, t > stickyOffset() - 20 && t < innerHeight, getComputedStyle(document.querySelector("#skip")).opacity].join(); })); check(skip.join() === "skip,1,H1,true,0", "the first stop of the Tab key leads past the top bar and the menu", skip);
    let r = await enter('#c-steps a[data-to="test"]'); check(r.tag === "H2" && r.in.includes("#test"), "a jump inside the page takes the keyboard along", r);
    r = await enter('#c-steps a[data-to="learn"]'); check(/hsh/.test(r.cls) && r.text === "Learn", "and to Learn, whose heading is no h2: not to the whole section", r);
    await pg.evaluate(() => { location.hash = "course"; }); await pg.waitForTimeout(400); await pg.evaluate(() => { location.hash = "c-dsa.bsearch/learn"; }); await pg.waitForTimeout(700);
    r = await at(); check(/hsh/.test(r.cls) && r.text === "Learn", "a link to that part does the same", r);
    const named = await pg.evaluate(() => [document.querySelectorAll("#test .mopts, #test .chki").length, [...document.querySelectorAll("#test .mopts, #test .chki")].filter(e => { const l = document.getElementById(e.getAttribute("aria-labelledby") || e.getAttribute("aria-describedby")); return !l || !l.closest(".mcq") || l.closest(".mcq") !== e.closest(".mcq"); }).length]);
    check(named[0] > 3 && named[1] === 0, "the answers of a question carry its text", named);
    r = await enter("#test .mopt"); check(/chkr/.test(r.cls) && /^(Right|Not this time)/.test(r.text) && !r.live, "after an answer the keyboard stands on the reason, and it is said once", r);
    r = await enter("#test .mreset"); check(/mopt/.test(r.cls), "after a reset it stands on the first answer", r);
    r = await enter("#recall1 [data-rc]"); check(r.in.includes(".rc-body"), "after Show the summary it stands on the summary", r);
    r = await enter(".view.on .pz [data-p=open]"); check(/^Start/.test(r.text), "the window of the picture takes the keyboard to Start", r);
    await enter(".view.on .pz [data-p=start]"); await enter('.view.on .pz [data-st="1"]'); await pg.keyboard.press("Enter"); await pg.waitForTimeout(100);
    r = await enter(".view.on .pz [data-p=back]"); check(/\bgo\b/.test(r.cls), "back on the first step, the keyboard stands on Next", r);
    await pg.evaluate(() => { const s = document.querySelector(".view.on .pz-scrub"); s.value = s.max; s.dispatchEvent(new Event("input", { bubbles: true })); }); await pg.waitForTimeout(100);
    r = await enter(".view.on .pz [data-eq]"); check(r.in.includes(".pz-eq") && !r.live, "after the last question of the picture it stands on the reason, which is said once", r);
    // what is written on something to press also belongs to its spoken name
    for (const id of ["dsa.bsearch", "cloud.vpc", "lld.chess", "net.routing", "web.css"]) {
      await pg.evaluate(id => { location.hash = "c-" + id; }, id); await pg.waitForSelector(`.view.on .pz[data-play="${id}"] [data-p=open]`); await pg.evaluate(() => { const q = s => document.querySelector(".view.on .pz " + s).click(); q("[data-p=open]"); q("[data-p=start]"); q('[data-st="3"]'); });
      const lack = await pg.evaluate(() => { const bare = v => " " + v.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim() + " ", out = []; let n = 0;
        for (const e of document.querySelectorAll(".view.on .pz-stage [data-tap]")) { n++; const l = bare(e.getAttribute("aria-label") || ""), w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) if (!t.parentElement.closest(".pz-sr") && bare(t.data).trim() && !l.includes(bare(t.data))) out.push([t.data, l]); } return [n, out.slice(0, 3)]; });
      check(lack[0] > 0 && !lack[1].length, `${id}: the spoken names contain the words in the picture`, lack);
    }
    await pg.click(".view.on .pz [data-p=close]"); await pg.waitForFunction(() => !history.state.pz); r = await enter('.view.on a[href="#course"]'); check(r.tag === "H1", "on a new page the keyboard stands on its heading", r);
    await pg.evaluate(() => { location.hash = "drill"; }); await pg.waitForTimeout(400);
    r = await enter('#dr-mode [data-v="all"]'); check(r.tag === "BUTTON" && r.text === "Shuffle all", "the question drill keeps the chosen kind under the keyboard", r);
    r = await enter("#fc-show"); check(r.in.includes("#fc-ans"), "after Show the answer it stands on the answer", r);
    r = await enter('.rate [data-r="2"]'); check(r.in.includes(".fq") || /nores/.test(r.cls), "after the rating it stands on the next card", r);
    // a problem you come back to can have its hints open: then the title is there only for a screen reader
    await pg.evaluate(() => { location.hash = "solve-h1"; }); await pg.waitForSelector("#solve .cm-content"); await pg.click('#ws-ltabs [data-t="hints"]');
    await pg.evaluate(() => { location.hash = "course"; }); await pg.waitForTimeout(400); await pg.goBack(); await pg.waitForTimeout(400);
    r = await at(); check(r.title.startsWith("Two Sum") && !["BODY", "H1"].includes(r.tag), "back on a problem with its hints open, the title and the keyboard's place are right", r);
    const h1s = await pg.evaluate(() => [...document.querySelectorAll("#ws-ltabs button")].map(b => { b.click(); return [...document.querySelectorAll("#solve h1")].map(h => h.textContent).join("|"); })); check(h1s.length === 6 && h1s.every(t => t === "Two Sum"), "each tab of a problem has the problem's name as its one main heading", h1s); await pg.click('#ws-ltabs [data-t="desc"]');
    // back and forward: every page where it was left. Firefox scrolls before the page changes.
    const y = () => pg.evaluate(() => Math.round(scrollY)), roll = async n => { await pg.evaluate(n => window.scrollTo(0, n), n); await pg.waitForTimeout(350); return y(); };
    await pg.evaluate(() => { location.hash = "ch-1"; }); await pg.waitForTimeout(700); const y1 = await roll(500);
    await pg.evaluate(() => { location.hash = "c-py.start"; }); await pg.waitForTimeout(900); const y2 = await roll(2500), ys = [];
    for (const go of ["goBack", "goForward", "goBack", "goForward"]) { await pg[go](); await pg.waitForTimeout(900); ys.push(await y()); }
    check(y1 > 0 && y2 > y1 && [y1, y2, y1, y2].every((v, i) => Math.abs(v - ys[i]) < 6), "back and forward return to the same place on each page", [y1, y2, ys]);
    // the keyboard goes to the link that was pressed there. When the menu led away, to the heading
    await pg.evaluate(() => { location.hash = "ch-1"; }); await pg.waitForTimeout(700); const row = await pg.evaluate(() => { const a = [...document.querySelectorAll(".view.on a[href^='#c-']")].filter(a => a.offsetHeight)[6]; a.focus(); return a.getAttribute("href"); }), up = () => pg.evaluate(() => Math.round(document.activeElement.getBoundingClientRect().top)); await pg.waitForTimeout(700); const up0 = await up();
    await pg.keyboard.press("Enter"); await pg.waitForFunction(h => "#" + curView === h, row); await pg.waitForTimeout(400); await pg.keyboard.press("Alt+ArrowLeft"); await pg.waitForTimeout(700);
    const again = [...await pg.evaluate(() => [curView, document.activeElement.getAttribute("href")]), Math.abs(await up() - up0) < 6];
    await pg.click('#side a[href="#drill"]'); await pg.waitForTimeout(500); await pg.goBack(); await pg.waitForTimeout(700); r = await at();
    check(again.join() === ["ch-python", row, true].join() && r.tag === "H1", "Back puts the keyboard on the link that was pressed there, or on the heading when the menu led away", [row, again, r]);
    // two quick presses of Back: the page in between must not send the one you end on to its own place
    const Q = [["ch-python", 500], ["ch-patterns", 300], ["ch-4", 0]]; for (const [h, n] of Q) { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(600); await roll(n); }
    await pg.evaluate(() => { window.SEEN = []; const to = window.scrollTo.bind(window), next = () => curView === "ch-patterns" ? history.back() : setTimeout(next, 5); window.scrollTo = (...p) => { if (curView === "ch-python") SEEN.push(p[1]); to(...p); }; history.back(); next(); });
    await pg.waitForFunction(() => curView === "ch-python", null, { timeout: 15000 }).catch(() => {}); await pg.waitForTimeout(900); const quick = [await y()], seen = await pg.evaluate(() => SEEN); await pg.goForward(); await pg.waitForTimeout(700); quick.push(await y());
    check(quick.join() === "500,300" && seen.includes(500) && seen.every(v => !v || v === 500), "after two quick presses of Back every page is where it was left, and no other page's place gets in", [quick, seen]);
    // and two in one go, as when the page was busy: both have happened before the app hears of the first
    await pg.evaluate(() => { history.back(); history.back(); }); await pg.waitForFunction(() => curView === "c-py.start", null, { timeout: 15000 }).catch(() => {}); await pg.waitForTimeout(900); const both = await y();
    check(Math.abs(both - y2) < 6, "two steps back in one go end at the place, too", [both, y2]);
    const tops = await pg.evaluate(() => new Promise(r => { const T = new Set(), at = performance.now(); let t0 = 0; const f = () => { const h = curView.endsWith("/practice") && document.querySelector("#practice h2"), t = h ? Math.round(h.getBoundingClientRect().top) : 999, now = performance.now(); if (t < 300) { T.add(t); t0 = t0 || now; } if (now - (t0 || at) < (t0 ? 1500 : 9000)) requestAnimationFrame(f); else r([...T]); }; location.hash = "c-dsa.two/practice"; f(); }));
    const there = await pg.waitForFunction(() => { const p = document.querySelector("#practice"); return curView === "c-dsa.two/practice" && p && Math.abs(p.getBoundingClientRect().top - stickyOffset()) < 30; }, null, { timeout: 8000 }).then(() => true, () => false); await pg.waitForTimeout(400);
    check(tops.length > 0 && Math.max(...tops) - Math.min(...tops) <= 3, "a link to the practice leads to its heading at once: the page isn't moved a second time", tops);
    check(there, "a link to a lesson's practice leads there, also when the parts above it load later"); const y3 = await y(); await pg.evaluate(() => { location.hash = "ch-2"; }); await pg.waitForTimeout(700); await pg.goBack(); await pg.waitForTimeout(900); const y4 = await y();
    check(y3 > 500 && Math.abs(y3 - y4) < 6, "also to a part of a lesson that a link led to", [y3, y4]);
    const y5 = await roll(y3 + 600); await pg.evaluate(() => { location.hash = "ch-2"; }); await pg.waitForTimeout(700);
    await pg.evaluate(() => { window.SEEN = []; const to = window.scrollTo.bind(window); window.scrollTo = (...p) => { if (curView === "c-dsa.two/practice" && (p.length > 1 || p[0].behavior !== "instant")) SEEN.push(Math.round(p.length > 1 ? p[1] : p[0].top)); to(...p); }; });
    await pg.goBack(); await pg.waitForTimeout(900); const way = await pg.evaluate(() => SEEN); check(way.length > 0 && way.every(v => Math.abs(v - y5) < 6), "after reading on there, Back goes straight to where you were, not to the start of the practice first", [y5, way]);
    // a part of any other page, reached from the page itself, as the search does it
    await pg.evaluate(() => { location.hash = "method"; }); await pg.waitForTimeout(700); const y6 = await roll(1700); await pg.evaluate(() => { location.hash = "method/" + TOC[1].part; }); await pg.waitForTimeout(700); const y7 = await y(); await pg.goBack(); await pg.waitForTimeout(700); const y8 = await y(); await pg.goForward(); await pg.waitForTimeout(700);
    check(y6 === 1700 && y7 > 100 && y7 < 1600 && y8 === y6 && await y() === y7, "a link to another part of the same page: Back returns to where you were on it", [y6, y7, y8, await y()]);
    for (const [h, v] of [["#%", "course"], ["#c-dsa.two/caf%C3", "c-dsa.two/caf%C3"]]) { const o = await open("desk", h); check(await o.pg.evaluate(v => curView === v && document.querySelectorAll("#nav a").length > 20 && !!document.querySelector(".view.on h1"), v), `a link that was cut off in the middle of a letter still opens its page (${h})`); await o.ctx.close(); }
    { const c = await browser.newContext(), p = await c.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message)); await c.addInitScript(() => { Date.prototype.toLocaleDateString = () => { throw new Error("the date on Today can't be written"); }; }); await p.goto(URL + "#home"); await p.waitForFunction(() => document.querySelectorAll("#nav a").length > 20, null, { timeout: 8000 }).catch(() => {});
      const s = await p.evaluate(() => [location.hash, curView, !!document.querySelector("#course.on h1")]); await p.click("#set-btn", { timeout: 3000 }).catch(() => {}); check(errs.length === 1 && s.join() === "#course,course,true" && await p.evaluate(() => document.querySelector("#settings").open), "a page that fails at the start is reported, and the course opens instead, with its menu and settings", [errs, s]); await c.close(); }
    { const o = await open("desk", "#course"), L = []; await o.go("method"); await o.go("cheat"); await o.pg.reload(); await o.pg.waitForTimeout(700); for (let i = 0; i < 2; i++) { await o.pg.keyboard.press("Alt+ArrowLeft"); await o.pg.waitForTimeout(500); L.push(await o.pg.evaluate(() => location.hash)); }
      check(L.join() === "#method,#course", "Alt+← knows the way back after a reload, too", L); await o.ctx.close(); }
    // the question drill: the same card, with the answer you had begun. A new visit deals new cards
    const card = () => pg.evaluate(() => document.querySelector("#drill .fq").textContent + "|" + document.querySelector("#fc-in").value), visit = async h => { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(500); };
    await visit("drill"); await pg.click('#dr-mode [data-v="all"]'); await pg.fill("#fc-in", "half an answer"); const k0 = await card(); await visit("course"); await pg.goBack(); await pg.waitForTimeout(500); const k1 = await card(); await visit("course"); await visit("drill");
    check(k0.endsWith("|half an answer") && k0 === k1 && (await card()).endsWith("|"), "Back to the question drill leads to the same card and the answer you had begun", [k0, k1]);
    // the problem page: a small menu closes when the keyboard leaves it, and while code runs the keyboard stands on Stop
    await visit("solve-h1"); await pg.waitForSelector("#solve .cm-content"); await enter("#ws-timer"); const pops = [await pg.isVisible("#ws-tpop")]; for (let i = 0; i < 12 && await pg.evaluate(() => !document.activeElement.closest("#ws-tpop")); i++) await pg.keyboard.press("Tab"); pops.push(await pg.isVisible("#ws-tpop"));
    for (let i = 0; i < 12 && await pg.evaluate(() => !!document.activeElement.closest("#ws-tpop")); i++) await pg.keyboard.press("Tab"); pops.push(!await pg.isVisible("#ws-tpop") && await pg.getAttribute("#ws-timer", "aria-expanded") === "false" && !!(await pg.evaluate(() => document.activeElement.closest("#solve")))); check(pops.every(Boolean), "a small menu closes when the keyboard leaves it", pops);
    const run = await pg.evaluate(async () => { const $ = q => document.querySelector(q), id = () => document.activeElement.id, out = [], w = ms => new Promise(r => setTimeout(r, ms)); for (const b of ["#ws-run", "#ws-sub"]) { $(b).focus(); const back = busyBtns($("#ws-run"), $("#ws-stop"), [$("#ws-sub")]); await w(600); out.push(id()); back(); out.push(id()); } return out.join(); });
    check(run === "ws-stop,ws-run,ws-stop,ws-sub", "while code runs the keyboard stands on Stop, and then on the button that started it", run);
    // the editor in full screen covers the page: the keyboard belongs into it
    await pg.click("#ws-full"); await pg.goBack(); await pg.waitForTimeout(500); await pg.goForward(); await pg.waitForTimeout(500);
    check(await pg.evaluate(() => !!document.activeElement.closest("#solve .wed") && !!document.querySelector("#solve .ws.max")), "Forward to an editor in full screen: the keyboard stands in it, not on the page behind it", await at()); await pg.click("#ws-full");
    // on a phone, a problem shows one pane at a time
    await pg.setViewportSize({ width: 390, height: 800 }); await pg.evaluate(() => { location.hash = "solve-h1"; }); await pg.waitForTimeout(400); await pg.click('#ws-ltabs [data-t="desc"]'); const lands = [];
    for (const v of ["code", "res", "desc"]) { await pg.click(`#ws-mob [data-v="${v}"]`); await pg.evaluate(() => { location.hash = "course"; }); await pg.waitForTimeout(400); await pg.goBack(); await pg.waitForTimeout(400); lands.push(await pg.evaluate(() => { const e = document.activeElement; return e.id || e.className || e.tagName; })); }
    check(lands.join() === "wed,ws-con,ptitle", "back on a problem on a phone, the keyboard goes on in the pane that shows", lands);
    // what is wider or higher than its box can be scrolled with the keyboard, also what comes a moment after the lesson: its examples, the exercise, and the list of shortcuts
    await visit("c-db.joins"); await pg.waitForSelector("#learn .wk"); await pg.waitForSelector("#learn .lexr .acts"); await pg.evaluate(() => { document.querySelectorAll("#learn details").forEach(d => { d.open = true; }); document.querySelector("#keys").showModal(); });
    const wide = () => pg.evaluate(() => { const L = [...document.querySelectorAll("#learn :is(pre,table), #keys .kgrid")].filter(e => e.offsetHeight && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) && /auto|scroll/.test(getComputedStyle(e).overflow)); return [[".cpw pre", ".helpers pre", ".sqx table", ".kgrid"].filter(q => L.some(e => e.matches(q))).length, L.filter(e => e.tabIndex < 0).map(e => e.tagName + "." + e.className + " in " + e.parentElement.className)]; });
    for (let i = 0; i < 20 && (await wide())[1].length; i++) await pg.waitForTimeout(250); const held = await wide(); check(held[0] === 4 && !held[1].length, "on a phone, code, tables, example rows and the list of shortcuts take the keyboard while they have something to scroll", held);
    // an answer, or a part of the picture, that opens below the window: after a key press the page and the keyboard go there together. After a tap nothing moves
    await pg.evaluate(() => document.querySelector("#keys").close()); await visit("c-dsa.bsearch"); await pg.waitForSelector(".view.on .pz [data-p=open]"); await pg.evaluate(() => { mcqReset(mcqOf(CI["dsa.bsearch"]).map(q => q.k)); }); await visit("course"); await visit("c-dsa.bsearch"); await pg.waitForSelector(".view.on .pz [data-p=open]");
    const low = async (q, tap) => { await pg.evaluate(([q, tap]) => { const e = document.querySelector(q); e.scrollIntoView({ block: "end" }); if (tap) document.activeElement.blur(); else e.focus({ preventScroll: true }); }, [q, tap]); const y0 = await y(); if (tap) await pg.click(q); else await pg.keyboard.press("Enter"); await pg.waitForTimeout(400);
      return [...await pg.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(); return [e.className.replace(/ .*/, ""), r.top > 60 && r.top < innerHeight - 60]; }), Math.abs(await y() - y0) > 3]; };
    const sees = [await low("#test .mopt:last-child"), await low("#test .mcq:not(.ok,.bad) .mopt:last-child", true)];
    check(sees[0].join() === "chkr,true,true" && sees[1][0] === "chkr" && !sees[1][2], "what a key press opens below the window comes into sight, with the keyboard; a tap doesn't move the page", sees);
    // in the window of the picture, a tab opened with a key shows its part below itself, and the keyboard stays on the tab
    await pg.evaluate(() => document.querySelector(".view.on .pz [data-p=open]").click()); await pg.keyboard.press("Enter"); for (const q of ["[data-p=more]", "[data-sec=think]"]) { if (!await pg.isVisible(".view.on .pz " + q) || /more/.test(q) && await pg.isVisible(".view.on .pz .pz-plus")) continue; await pg.focus(".view.on .pz " + q); await pg.keyboard.press("Enter"); await pg.waitForTimeout(400); }
    const tab = await pg.evaluate(() => { const e = document.activeElement, r = document.querySelector(".view.on .pz-think").getBoundingClientRect(); return [e.dataset.sec, e.getAttribute("aria-expanded"), r.height > 60 && r.top < innerHeight - 60 && r.top >= e.getBoundingClientRect().bottom - 1]; }); check(tab.join() === "think,true,true", "a tab opened with a key shows its part in sight, and keeps the keyboard", tab);
    await ctx.close();
  }

  if (mine("The steps, all questions at a glance, and the finish card")) {
    const { ctx, pg, go } = await open("desk", "#c-dsa.bsearch");
    await pg.waitForSelector(".pz[data-play]");
    const step = () => pg.evaluate(() => { const L = q => [...document.querySelectorAll("#c-steps " + q)].map(a => a.dataset.to).join(); const b = getComputedStyle(document.querySelector("#c-steps"), "::before"); return [L("a.on"), L('[aria-current="step"]'), +b.opacity && +(b.backgroundColor.match(/\/ ([\d.]+)\)/) || [0, 1])[1]]; });   // the last one: how much of the text below is covered
    const at = async (what, y, want) => { await pg.evaluate(([q, y]) => { if (q) document.querySelector(q).scrollIntoView(); else scrollTo(0, y); }, [what, y]); await pg.waitForTimeout(300); let s = await step(); for (let i = 0; want && i < 30 && s[0] !== want; i++) { await pg.waitForTimeout(100); s = await step(); } return s; };   // a busy computer needs longer
    const seen = [], jumps = [["", 0, "learn"], ["#explain", 0, "test"], ["#practice", 0, "practice"], ["", 1e6, "recap"], ["#test", 0, "test"], ["#recap", 0, "recap"], ["", 0, "learn"]]; for (const j of jumps) seen.push(await at(...j));
    check(seen.map(s => s[0]).join() === jumps.map(j => j[2]).join() && seen.every(s => s[0] === s[1]), "the step bar marks the step that is being read, after every kind of jump, also for a screen reader", seen);
    check(!seen[0][2] && !seen[6][2] && seen.slice(1, 6).every(s => s[2] >= .9), "it gets a background only while it covers the text, dense enough to read the names on it", seen);
    // the same lesson in a frame of another page, as in a Claude artifact: there the browser tells an observer less
    const box = await pg.evaluateHandle(u => { const f = document.createElement("iframe"); f.src = u; f.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:99"; document.body.append(f); return f; }, URL + "#c-dsa.bsearch"), fr = await box.contentFrame(); await fr.waitForSelector("#c-steps"); await pg.waitForTimeout(400);
    const inFr = []; for (const q of ["body", "#explain", "#practice", "#recap"]) { await fr.evaluate(q => document.querySelector(q).scrollIntoView(), q); await pg.waitForTimeout(300); inFr.push(await fr.evaluate(() => { const b = document.querySelector("#c-steps"); return b.querySelector("a.on").dataset.to + " " + b.classList.contains("stuck"); })); }
    check(inFr.join() === "learn false,test true,practice true,recap true", "and so it does in a frame of another page", inFr); await box.evaluate(f => f.remove());
    // a very low window, as with a zoom of 400 %: the bar starts below its edge, a jump takes it past the top in one step, and it doesn't stay in front of the few lines that fit
    const size = pg.viewportSize(); await pg.setViewportSize({ width: 320, height: 256 }); const low = [await at("", 0, "learn")], y = e => pg.evaluate(e => Math.round(document.querySelector("#c-steps").getBoundingClientRect()[e] - (e === "top" ? innerHeight : document.querySelector("header.top").offsetHeight)), e), under = await y("top");
    low.push(await at("#practice", 0, "practice")); const gone = await y("bottom"); await pg.click('#c-steps a[data-to="test"]'); await pg.waitForTimeout(1300); low.push(await step()); await pg.setViewportSize(size);
    check(under > 0 && gone <= 0 && low.map(s => s[0]).join() === "learn,practice,test", "in a very low window it scrolls away with the page and still marks the right step", [under, gone, low]);
    // the AI part belongs to no step: with its panel open it fills the screen, and the step before it stays marked
    await pg.click("#c-aitabs button"); await pg.waitForTimeout(200); const mid = await at("", await pg.evaluate(() => { scrollTo(0, 0); return document.querySelector("#explain").getBoundingClientRect().top + 200; })), room = await pg.evaluate(() => [document.querySelector("#test").getBoundingClientRect().bottom, document.querySelector("#recap").getBoundingClientRect().top / innerHeight]);
    check(mid[0] === "test" && room[0] < 0 && room[1] > .5, "a part that belongs to no step keeps the step before it marked", [mid, room]); await pg.click("#c-aitabs button.on");
    await pg.click('#c-steps a[data-to="practice"]'); const now = await step(); await pg.waitForTimeout(1300);
    const below = await pg.evaluate(() => Math.round(document.querySelector("#practice h2").getBoundingClientRect().top - document.querySelector("#c-steps").getBoundingClientRect().bottom));
    check(now[0] === "practice" && (await step())[0] === "practice" && below >= 0 && below < 80, "a press marks the step at once, and its title stands just below the bar", [now, below]);
    // a busy computer reports several moves of the page at once: a jump right after the lesson was drawn
    const busy = await pg.evaluate(async () => { const IO = window.IntersectionObserver, wait = ms => new Promise(r => setTimeout(r, ms)); window.IntersectionObserver = class extends IO { constructor(f, o) { let q = [], t = 0; super((es, me) => { q.push(...es); clearTimeout(t); t = setTimeout(() => f(q.splice(0), me), 400); }, o); } };
      location.hash = "c-dsa.two"; await wait(250); scrollTo({ top: 1e6, behavior: "instant" }); let r; for (let i = 0; i < 40; i++) { await wait(150); const b = document.querySelector("#c-steps"); r = [b.classList.contains("stuck"), b.querySelector("a.on").dataset.to]; if (i > 5 && r[0] && r[1] === "recap") break; } window.IntersectionObserver = IO; return r; });
    check(busy[0] && busy[1] === "recap", "after a jump on a busy computer too: the bar has its background, and the last step is marked", busy); await go("c-dsa.bsearch"); await pg.waitForSelector(".pz[data-play]");

    // a lesson opened at its practice, and on to another one at once: that one begins at its top
    await pg.evaluate(async () => { const on = h => { location.hash = h; return new Promise(r => addEventListener("hashchange", r, { once: true })); }; await on("c-dsa.two/practice"); await on("c-dsa.sort"); }); await pg.waitForTimeout(600);
    const y2 = await pg.evaluate(() => [scrollY, document.activeElement.tagName]); await go("#c-dsa.bsearch/practice"); const y3 = await pg.evaluate(() => Math.round(document.querySelector("#practice h2").getBoundingClientRect().top)); await go("#c-dsa.bsearch");
    check(y2.join() === "0,H1" && y3 > 0 && y3 < 200, "a lesson opened at its practice jumps there, and never the lesson after it", [y2, y3]);
    // the picture and the worked example arrive later, above it. The browser often keeps the place, but not always: here it doesn't
    const alone = await pg.addStyleTag({ content: "html{overflow-anchor:none!important}" }), kept = await pg.evaluate(async () => { const Y = [], H = []; location.hash = "c-dsa.dp/practice"; for (const t0 = performance.now(); performance.now() - t0 < 2500;) { await new Promise(requestAnimationFrame); if (curView !== "c-dsa.dp/practice") continue; Y.push(Math.round(document.querySelector("#practice h2").getBoundingClientRect().top)); H.push(document.documentElement.scrollHeight); } return [Math.min(...Y), Math.max(...Y), Math.max(...H) - H[0]]; });
    check(kept[0] > 60 && kept[1] < 200 && kept[1] - kept[0] < 5 && kept[2] > 200, "and stays there while the parts above it arrive", kept); await alone.evaluate(e => e.remove()); await go("#c-dsa.bsearch");

    const dots = () => pg.evaluate(() => [...document.querySelectorAll(".mdots .mdot")].map((b, i) => b.getAttribute("aria-label") === `Question ${i + 1}: ${["right", "wrong", "open"].find(c => b.classList.contains(c))}` ? b.className.replace(/mdot| now|\s/g, "") : "?")), only = (n, o) => Array.from({ length: n }, (_, i) => o[i] || "open").join();
    const n = await pg.evaluate(() => mcqOf(CI["dsa.bsearch"]).length);
    check(n > 2 && (await dots()).join() === only(n, {}) && await pg.evaluate(() => document.querySelector("#m-resetall").hidden), "there is one leaf for each question, all open in a new lesson", await dots());
    // a wrong answer to the first multiple choice question, then a right one to the next
    const ans = await pg.evaluate(() => { const box = document.querySelector("#test .mcqs"), qs = mcqOf(CI["dsa.bsearch"]), I = qs.map((q, i) => q.o ? i : -1).filter(i => i >= 0).slice(0, 2), out = [];
      I.forEach((i, k) => { const was = [...box.children], q = qs[i]; box.children[i].querySelector(`.mopt[data-j="${k ? q.a : (q.a + 1) % q.o.length}"]`).click(); const m = box.children[i];
        out.push([i, was.map((e, x) => box.children[x] === e ? -1 : x).filter(x => x >= 0), [...m.querySelectorAll(".mopt")].filter(o => /\(/.test(o.querySelector(".vh")?.textContent || "")).map(o => (o.classList.contains("right") ? "right" : "wrong") + o.querySelector(".vh").textContent), m.querySelectorAll(".ml svg").length]); }); return out; });
    check(ans[0][1].join() === "" + ans[0][0] && ans[1][1].join() === "" + ans[1][0], "an answer draws only its own question again", ans);
    check(ans[0][2].sort().join("|") === "right (the right answer)|wrong (your answer)" && ans[0][3] === 2 && ans[1][2].join() === "right (your answer)" && ans[1][3] === 1, "the marks stand where the letters were, and are said in words", ans);
    check((await dots()).join() === only(n, { [ans[0][0]]: "wrong", [ans[1][0]]: "right" }) && await pg.evaluate(n => document.querySelector("#m-score").textContent === `2 of ${n} answered, 1 right` && document.querySelector("#c-prog").textContent.includes(`Questions 2 of ${n}`), n), "the leaves, the score and the to-do line follow", await dots());
    await at("", 0); await pg.locator(".mdot").nth(n - 1).focus(); await pg.keyboard.press("Enter"); await pg.waitForTimeout(300);
    const way = await pg.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(); return [e.className, e.dataset.i, r.top > document.querySelector("#c-steps").getBoundingClientRect().bottom - 1 && r.top < innerHeight - 60]; });
    check(/mcq/.test(way[0]) && +way[1] === n - 1 && way[2], "a leaf leads to its question, with the keyboard too", way);
    await pg.click("#m-resetall"); check((await dots()).join() === only(n, {}) && await pg.evaluate(() => document.querySelector("#m-resetall").hidden && !document.querySelector("#test .mcq :disabled")), "Reset all opens every question again");

    for (const [q, to] of [["a.pchip[data-jump='.pz']", ".pz"], ["a.pchip[data-jump='.plvl[data-lv=\"4\"]']", '.plvl[data-lv="4"]']]) {
      await at("", 0); await pg.click("#c-prog " + q); await pg.waitForTimeout(300);
      const r = await pg.evaluate(to => { const r = document.querySelector(to).getBoundingClientRect(); return [Math.round(r.top), !!document.activeElement.closest(to)]; }, to); check(r[0] > 60 && r[0] < 300 && r[1], `the to-do line leads to ${to === ".pz" ? "the picture" : "the bonus problems of level 4"}`, r);
    }
    // the bar on the finish card shows the chapter; the staircase has a leaf for each lesson
    const card = () => pg.evaluate(() => { const d = document.querySelector("#c-fin .donecard"); if (!d) return null; const b = d.querySelector(".dcbar"), i = b && b.firstElementChild, w = b && b.getBoundingClientRect(); return { live: d.classList.contains("live"), on: d.classList.contains("on"), seen: getComputedStyle(d).opacity === "1", text: d.innerText.replace(/\s+/g, " "), part: b ? +((i.getBoundingClientRect().right - w.left) / w.width).toFixed(2) : null, pips: [d.querySelectorAll(".dcpip").length, d.querySelectorAll(".dcpip.m").length], logo: !!d.querySelector(".dcbig .lgo") }; });
    const N = await pg.evaluate(() => { seed("dsa.bsearch", "practice"); seed("dsa.bsearch", "test"); cst["dsa.bsearch"].v = cst["dsa.bsearch"].r = 1; store.set("cst", cst); return lessonInfo("dsa.bsearch").ch.ls.length; });
    await go("c-dsa.two"); await go("c-dsa.bsearch"); check(await card() === null, "no finish card while a step is open");
    await pg.check("#recap input[data-mark]"); await pg.waitForTimeout(300); let k = await card();
    check(k && k.live && k.on && k.seen && k.logo && k.part === +(1 / N).toFixed(2) && k.text.includes(`Chapter 3: 1 of ${N} lessons`) && await pg.evaluate(() => /Lesson complete/.test(document.querySelector("#toast").innerText)), "with the last tick the finish card comes, with the lesson counted in its chapter", k);
    await go("c-dsa.two"); await go("c-dsa.bsearch"); k = await card(); check(k && !k.live && k.seen && k.part === +(1 / N).toFixed(2), "later it is simply there", k);
    const ways = () => pg.evaluate(() => [document.querySelector("#c-fin .go"), ...document.querySelectorAll("#concept .cnav a")].filter(a => a.offsetWidth).map(a => a.getAttribute("href"))), one = await ways();
    await pg.evaluate(() => { const L = lessonInfo("dsa.bsearch").ch, cp = store.get("cp", {}); L.ls.forEach((c, i) => seed(c.id, i < 2 ? "master" : "done")); cp[cpKey(L)] = { pass: 1 }; store.set("cp", cp); }); await go("c-dsa.two"); await go("c-dsa.bsearch"); k = await card();
    check(k && k.pips[0] === N && k.pips[1] === 2 && k.part === null && k.text.includes(`All ${N} lessons done, 2 of them mastered, and the checkpoint passed.`) && /Start Chapter 4/.test(k.text), "a finished chapter shows a staircase with a leaf for each lesson, and the mastered ones in another colour", k);
    const two = await ways(); check(one.length === 2 && /^#c-/.test(one[0]) && one[1] !== one[0] && two.length === 3 && /^#ch-/.test(two[0]), "the card's button is the only way to the next lesson there; when it leads to the next chapter, the link to the next lesson stays below it", [one, two]);
    const onTo = async f => { await pg.evaluate(f); const out = []; for (const h of ["ch-3", "cp-3", "c-dsa.bsearch"]) { await go(h); out.push(await pg.evaluate(() => document.querySelector(".view.on .cps .go, .view.on .donecard .go").textContent.trim().replace(/ \d.*/, ""))); } return out.join(); };
    const begun = await onTo(() => seed(courseChapters()[3].ls[0].id, "done")), over = await onTo(() => { const cp = store.get("cp", {}); courseChapters()[3].ls.forEach(c => seed(c.id, "done")); cp[5] = { pass: 1 }; store.set("cp", cp); });
    check(begun === Array(3).fill("Continue with Chapter").join() && over === Array(3).fill("Go to Chapter").join(), "the button to the next chapter doesn't say Start when it's begun or finished: on the chapter, its checkpoint and the last lesson", [begun, over]);
    await ctx.close();

    // with motion: the card waits until it is seen, and the message comes where the learner is
    const mo = await open("desk", "#c-dsa.bsearch", { anim: "full" }); await mo.pg.waitForSelector(".pz[data-play]");
    await mo.pg.evaluate(() => { seed("dsa.bsearch", "practice"); seed("dsa.bsearch", "test"); cst["dsa.bsearch"].v = cst["dsa.bsearch"].r = 1; store.set("cst", cst); }); await mo.go("c-dsa.two"); await mo.go("c-dsa.bsearch");
    const state = () => mo.pg.evaluate(() => { const d = document.querySelector("#c-fin .donecard"); return [d.classList.contains("live"), d.classList.contains("on"), /Lesson complete/.test(document.querySelector("#toast").textContent), scrollY]; });
    const way2 = await mo.pg.evaluate(async () => { scrollTo({ top: 0, behavior: "auto" }); await new Promise(r => setTimeout(r, 400)); const bar = document.querySelector("#c-steps"), on = () => bar.querySelector("a.on").dataset.to, L = []; new MutationObserver(() => { if (L.at(-1) !== on()) L.push(on()); }).observe(bar, { subtree: true, attributes: true, attributeFilter: ["class"] });
      bar.querySelector('[data-to="recap"]').click(); const at = on(); await new Promise(r => setTimeout(r, 1500)); return [at, L.join(), on()]; });
    check(way2[0] === "recap" && way2[1] === "recap" && way2[2] === "recap", "with motion a press marks the step at once, and the mark doesn't visit the steps in between", way2);
    await mo.pg.evaluate(() => { scrollTo({ top: 0, behavior: "auto" }); document.querySelector("#recap input[data-mark]").click(); }); await mo.pg.waitForTimeout(700); const far = await state();
    await mo.pg.evaluate(() => document.querySelector("#c-fin").scrollIntoView({ block: "center", behavior: "auto" })); await mo.pg.waitForTimeout(1800); const near = await state(), ended = await mo.pg.evaluate(() => { const d = document.querySelector("#c-fin .donecard"), b = d.querySelector(".dcbar"); return [getComputedStyle(d).opacity, +((b.firstElementChild.getBoundingClientRect().right - b.getBoundingClientRect().left) / b.getBoundingClientRect().width).toFixed(2)]; });
    check(far[0] && !far[1] && far[2] && !far[3] && near[1] && ended[0] === "1" && ended[1] === +(1 / N).toFixed(2), "with motion the card waits until it is on the screen, and ends in the same state", [far, near, ended]);
    await mo.ctx.close();
    // on a phone the last tick stands at the end of the page: the card comes up right under it, also the tall one of a finished chapter, and the page goes along until its button is in sight
    const mp = await open("phone", "#c-dsa.bsearch", { anim: "full" }); await mp.pg.waitForSelector(".pz[data-play]"); await mp.pg.evaluate(() => { const L = lessonInfo("dsa.bsearch").ch, cp = store.get("cp", {}); L.ls.forEach(c => seed(c.id, "done")); cp[cpKey(L)] = { pass: 1 }; store.set("cp", cp); }); await mp.go("c-dsa.two"); await mp.go("c-dsa.bsearch");
    await mp.pg.evaluate(() => { mountLater(); document.querySelector("#recap input[data-mark]").click(); }); await mp.pg.waitForTimeout(400); await mp.pg.evaluate(() => scrollTo({ top: 1e6, behavior: "auto" })); await mp.pg.waitForTimeout(600); await mp.pg.tap("#recap .lmark"); await mp.pg.waitForTimeout(1500); await mp.pg.waitForFunction(() => { const d = document.querySelector("#c-fin .donecard"); return d && d.getBoundingClientRect().bottom <= innerHeight; }, null, { timeout: 6000 }).catch(() => {});
    const tall = await mp.pg.evaluate(() => { const d = document.querySelector("#c-fin .donecard"), r = d.getBoundingClientRect(); return { chapter: d.classList.contains("chdone"), on: d.classList.contains("on"), seen: getComputedStyle(d).opacity, part: +((innerHeight - r.top) / r.height).toFixed(2), toast: document.querySelector("#toast").hidden }; });
    check(tall.chapter && tall.on && tall.seen === "1" && tall.part >= 1 && tall.toast, "on a phone the finish card shows under the last tick, and all of it comes into sight", tall); await mp.ctx.close();

    const ph = await open("phone", "#c-dsa.bsearch"); await ph.pg.waitForSelector(".pz[data-play]"); await ph.pg.evaluate(() => seed("dsa.sort", "miss")); await ph.go("c-dsa.two"); await ph.go("c-dsa.bsearch"); await ph.pg.waitForSelector("#learn .wk");
    const small = await ph.pg.evaluate(() => { document.querySelectorAll("#concept details").forEach(d => { d.open = true; }); const out = []; let n = 0; for (const e of document.querySelectorAll("#c-steps a, #concept .fd > summary, #concept .mopt, #concept .mdot, #concept .chkb, #concept .lmark, #concept .ln-b, #concept .pi > a, #concept .aitabs button, #concept .relg a, #concept .cnav a, #landed [data-u]")) { const r = e.getBoundingClientRect(); if (r.width) n++; if (r.width && r.height < 44) out.push(e.className + " " + Math.round(r.height)); } return [out, document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll("#c-steps .lsn")].filter(e => e.getClientRects().length && e.scrollWidth <= e.clientWidth + 1).length, n]; });
    check(!small[0].length && small[1] <= 1 && small[2] === 4 && small[3] > 40, "on a phone everything to press is at least 44 px high, and the four steps fit with their names", small);
    await ph.ctx.close();
  }

  // On a real address (127.0.0.1), as a reload and a second tab need one
  if (mine("What you do in a lesson counts at once, everywhere, and stays")) {
    const site = await serve(path.dirname(file)), ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, serviceWorkers: "block" });
    await ctx.addInitScript(() => { if (!localStorage.getItem("tic:settings")) localStorage.setItem("tic:settings", JSON.stringify({ anim: "off", form: "read" })); localStorage.setItem("tic:pz", JSON.stringify({ base: "simple", open: {}, guide: 1 })); });
    // a stand-in for YouTube: a page that counts how often it was loaded
    let loads = 0; await ctx.route(/youtube|ytimg/, r => /\/embed\//.test(r.request().url()) ? (loads++, r.fulfill({ contentType: "text/html", body: "<p>A player" })) : r.abort());
    const tab = async h => { const p = await ctx.newPage(); p.on("pageerror", e => errors.push(h + ": " + e.message)); await p.goto(site.url + h); await p.waitForFunction(() => typeof curView !== "undefined" && curView); await p.waitForTimeout(700); await p.addScriptTag({ content: SEED }); return p; };
    const pg = await tab("#c-dsa.bsearch"), go = async h => { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(450); };
    await pg.waitForSelector(".pz[data-play]");

    // the exercise in the lesson: its row in the practice list and the count follow (Python itself is not needed for this)
    const ex = () => pg.evaluate(() => { const c = CI["dsa.bsearch"], r = document.querySelector(`#practice .pi a[href="#solve-${c.exr}"]`).closest(".pi"); return [r.classList.contains("ok"), document.querySelector("#practice .plvl .plc").textContent.trim().split(" ")[0], document.querySelector(".lexr .exst > span").textContent.trim()].join(); });
    const e1 = await ex(); await pg.evaluate(() => { window.realPy = runPy; runPy = async o => ({ tests: o.tests.map(() => ({ ok: true, got: "", out: "" })), out: "" }); mountLater(); document.querySelector('.lexr [data-a="chk"]').click(); }); await pg.waitForTimeout(500); const e2 = await ex();
    check(/^false,0,\d+ tests$/.test(e1) && e2 === "true,1,Done", "the exercise solved inside the lesson is ticked in the practice list as well", [e1, e2]);

    // another tab: a rating and a solved exercise show in the lesson that is open here
    await pg.evaluate(() => { const c = CI["dsa.bsearch"]; runPy = realPy; delete solved[c.exr]; store.set("solved", solved); document.querySelector("#concept")._upd(true); }); const o1 = await ex(), two = await tab("#c-dsa.bsearch");
    await two.click('#landed [data-u="1"]'); await two.evaluate(() => { solved[CI["dsa.bsearch"].exr] = true; store.set("solved", solved); }); await pg.bringToFront(); await pg.waitForTimeout(700);
    const o2 = await pg.evaluate(() => [...document.querySelectorAll("#landed [data-u]")].map(b => b.getAttribute("aria-pressed") === "true" ? b.dataset.u : "").join("") + "," + /come back in/.test(document.querySelector("#landed .ld-msg").textContent)); await two.close();
    check(/ tests$/.test(o1) && await ex() === "true,1,Done" && o2 === "1,true", "a rating given and an exercise solved in another tab show here too", [o1, await ex(), o2]);

    // the same written task open in two tabs: no answer takes the place of another one without a word
    { await go("c-method.framework"); const t2 = await tab("#c-method.framework"), A = "The answer of the other tab, long enough to be saved.", B = "What I had begun here is long enough to be saved as well."; t2.on("dialog", d => d.accept());
      const show = p => p.evaluate(() => { const d = document.querySelector("#concept .xr"); return [d.querySelector(".xra").value, d.querySelector(".xrmsg").textContent, !d.querySelector(".xrans").hidden].join("|"); }), open = p => p.evaluate(() => { document.querySelector("#concept .xr").open = true; }); await open(pg); await open(t2);
      await pg.fill("#concept .xra", B); await t2.fill("#concept .xra", A); await t2.click("#concept .xrsave"); await pg.waitForTimeout(400); const s1 = [await show(pg), await show(t2)];
      await pg.evaluate(() => document.querySelector("#concept .xrsave").click()); await pg.waitForTimeout(400); const s2 = [await show(pg), await show(t2)]; await pg.fill("#concept .xra", "Now I write something else."); const s3 = await show(pg);
      check(s1[0].startsWith(B + "|Not saved yet. Another tab") && s1[1] === A + "|Saved. Now compare with the model answer.|true" && s2.every(s => s.startsWith(B) && s.includes(A)) && /\|Saved, together/.test(s2[0]) && /\|Saved\.\|true$/.test(s2[1]), "a written answer begun here and one saved in another tab: Save keeps both, and both tabs say so", [s1, s2]);
      check(s3 === "Now I write something else.|Not saved yet.|true", "a saved answer that you change isn't called saved", s3);
      // begun here, saved there, and emptied here again: then the saved answer stands in the field, and "Saved." is true
      for (const p of [pg, t2]) { await p.evaluate(() => { location.hash = "c-method.process"; }); await p.waitForTimeout(500); await open(p); }
      await pg.fill("#concept .xra", "Three words only"); await t2.fill("#concept .xra", A); await t2.click("#concept .xrsave"); await pg.waitForTimeout(400); const s4 = await show(pg); await pg.fill("#concept .xra", ""); await pg.press("#concept .xra", "Control+z"); const undone = await pg.inputValue("#concept .xra"); await pg.fill("#concept .xra", ""); await pg.locator("#concept .xra").blur(); const s5 = await show(pg);
      check(s4.startsWith("Three words only|Not saved yet. Another tab") && undone === "Three words only" && s5 === A + "|Saved.|true", "what you had begun is taken out again: Ctrl+Z brings it back, and when you leave the field empty the answer saved in the other tab stands there", [s4, undone, s5]);
      for (const p of [pg, t2]) { await p.evaluate(() => { location.hash = "c-method.framework"; }); await p.waitForTimeout(500); }
      // a question answered wrongly in both tabs, one after the other: both show the same answer as yours
      const mine = p => p.evaluate(() => [...document.querySelectorAll("#concept .mcqs .mcq")[0].querySelectorAll(".mopt.mine")].map(o => o.dataset.j).join()), pick = (p, n) => p.evaluate(async n => { const q = mcqOf(CI["method.framework"])[0], j = q.o.map((_, j) => j).filter(j => j !== q.a)[n], r = document.querySelector("#concept .mcqs .mreset"); if (r) { r.click(); await new Promise(r => setTimeout(r, 50)); } document.querySelector(`#concept .mcqs .mcq .mopt[data-j="${j}"]`).click(); return String(j); }, n);
      const both = async j => { let m; for (let i = 0; i < 60; i++) { m = [await mine(pg), await mine(t2)]; if (m.every(x => x === j)) break; await pg.waitForTimeout(50); } return m; };   // a busy machine needs up to a second
      const j1 = await pick(pg, 0), m1 = await both(j1), j2 = await pick(t2, 1), m2 = await both(j2);
      check(j1 !== j2 && m1.every(x => x === j1) && m2.every(x => x === j2), "a question answered again in another tab shows that answer here too", [j1, m1, j2, m2]);
      // a challenge, and then all progress is deleted in the other tab: it counts again when it's done again
      const part = () => pg.evaluate(() => document.querySelector("#concept .pz-gn").textContent + " " + Object.keys(store.get("pzd", {})).filter(k => /#g/.test(k)).length), by = () => pg.evaluate(() => { const z = document.querySelector("#concept .pz"); for (const s of ['[data-try="0r"]', '[data-tap="ex"]', '[data-tap="test"]']) { const e = z.querySelector(s); if (e) e.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
      await pg.click("#concept .pz[data-play] [data-p=open]"); await pg.waitForSelector("#concept .pz[data-play] .pz-gn", { state: "attached" }); await by(); await pg.waitForTimeout(400); const p1 = await part(); await t2.evaluate(() => document.querySelector("#set-reset").click()); await pg.waitForTimeout(1500); const p2 = await part(); await by(); await pg.waitForTimeout(400); const p3 = await part(); await t2.close();
      check(p1 === "1/3 1" && p2 === "0/3 0" && p3 === p1, "after Reset in another tab a challenge is open again, and counts when you do it again", [p1, p2, p3]); await pg.addScriptTag({ content: SEED }); }

    // read down to "Did it land?", then loaded anew at that place
    const nx = () => pg.evaluate(() => [...new Set([...document.querySelectorAll("#concept .ln-b")].map(b => b.textContent.trim()))].join("|"));
    await pg.evaluate(() => { cst = {}; store.set("cst", cst); }); await go("c-dsa.two"); await go("c-dsa.bsearch"); await pg.waitForTimeout(500); const r0 = await nx();
    await pg.evaluate(() => document.querySelector(".lbridge").scrollIntoView({ block: "center" })); await pg.waitForTimeout(300); await pg.evaluate(() => document.querySelector("#landed").scrollIntoView({ block: "start" })); await pg.waitForTimeout(300); const r1 = await nx();
    await pg.reload(); await pg.waitForFunction(() => typeof curView !== "undefined" && curView); await pg.waitForTimeout(1200); const r2 = await nx(); await pg.addScriptTag({ content: SEED });
    check(r0 === "Read the idea" && r1 !== r0 && r2 === r1, "the explanation that was read stays read after a reload", [r0, r1, r2]);

    // how many challenges there are comes with the file of the interactive part, later than the page
    await pg.evaluate(() => { store.set("pzd", { "dsa.bsearch": 1, "dsa.bsearch#g0": 1 }); }); await pg.reload(); await pg.waitForFunction(() => typeof curView !== "undefined" && curView); const chip = () => pg.evaluate(() => (document.querySelector("#c-prog .pchip.bonus.ok") || {}).textContent || ""); for (let k = 0; k < 40 && !/ of /.test(await chip()); k++) await pg.waitForTimeout(150);
    check(/Played, 1 of \d+ challenges/.test(await chip()), "loaded again, the lesson still says how many challenges are done", await chip()); await pg.addScriptTag({ content: SEED });

    // a written answer that wasn't saved yet
    await go("c-method.framework"); const said = "I would clarify first, then write two examples. "; await pg.evaluate(() => { document.querySelector(".xr").open = true; }); await pg.fill(".xr .xra", said); await go("course"); await pg.goBack(); await pg.waitForTimeout(600);
    const wr = () => pg.evaluate(() => { const d = document.querySelector(".xr"); return [d.querySelector(".xra").value, d.querySelector(".xra").getClientRects().length > 0, d.querySelector(".xrmsg").textContent].join("|"); }), w1 = await wr();
    await pg.fill(".xr .xra", said + said); await pg.click(".xr .xrsave"); await go("course"); await pg.goBack(); await pg.waitForTimeout(600); const w2 = await wr();
    check(w1 === said + "|true|Not saved yet." && w2 === (said + said).trim() + "|true|Saved.", "a written answer that isn't saved yet is still there when you come back, in sight and marked as not saved", [w1, w2]);

    // folds opened above the place where you read: on the way back and loaded again, the same line stands at the same height
    await go("c-net.http"); await pg.evaluate(() => { SET.anim = "full"; saveSettings(); mountLater(); }); await pg.waitForTimeout(400); await pg.evaluate(() => { [...document.querySelectorAll("#concept details:not([open])")].filter(d => d.getClientRects().length).slice(0, 4).forEach(d => d.querySelector("summary").click()); }); await pg.waitForTimeout(600);
    const line = () => pg.evaluate(() => [Math.round(document.querySelector("#recap h2").getBoundingClientRect().top), [...document.querySelectorAll("#concept details")].map(d => +d.open).join("")].join()); await pg.evaluate(() => { const h = document.querySelector("#recap h2"); scrollBy({ top: h.getBoundingClientRect().top - 300, behavior: "instant" }); }); await pg.waitForTimeout(300); const p0 = await line();
    const rest = async () => { let a = "", b = await line(); while (a !== b) { a = b; await pg.waitForTimeout(250); b = await line(); } return b; };   // the blocks of the page rise first
    await go("course"); await pg.waitForTimeout(300); await pg.goBack(); await pg.waitForTimeout(700); const p1 = await rest(); await pg.reload(); await pg.waitForFunction(() => typeof curView !== "undefined" && curView); await pg.waitForTimeout(1500); const p2 = await line(); await pg.addScriptTag({ content: SEED }); await pg.evaluate(() => { SET.anim = "off"; saveSettings(); });
    check(/^300,.*1.*1/.test(p0) && p1 === p0 && p2 === p0, "folds you opened are open again when you come back or load the page again, and the same line stands there", [p0, p1, p2]);

    // a player goes on when the form changes, and stops when it goes out of sight
    await pg.evaluate(() => { SET.vsrc = "yt"; saveSettings(); }); await go("c-dsa.two"); await go("c-dsa.bsearch"); await pg.evaluate(() => [...document.querySelectorAll("#learn .lvid .vthumb")].find(b => b.getClientRects().length).click()); await pg.waitForSelector("#learn .vframe"); await pg.waitForTimeout(400); const l1 = loads;
    await pg.click('.lforms [data-form="watch"]'); await pg.waitForTimeout(400); const l2 = [loads, await pg.evaluate(() => document.querySelectorAll("#learn .vframe").length)];
    const stop = await pg.evaluate(async () => { const f = document.querySelector("#learn .vframe"), said = []; Object.defineProperty(f, "contentWindow", { value: { postMessage: m => said.push(JSON.parse(m).func) } }); document.querySelector('.lforms [data-form="read"]').click(); const n = said.length; document.querySelector('.lforms [data-form="quick"]').click(); await new Promise(r => setTimeout(r, 100)); return [n, said.join()]; });
    check(l1 === 1 && l2.join() === "1,1" && stop.join() === "0,pauseVideo", "a video plays on between Read and Watch, and stops in Quick, where it isn't shown", [l1, l2, stop]);
    // the setting for the form, while a lesson is open
    await pg.evaluate(() => { SET.form = "read"; SET.vsrc = "auto"; saveSettings(); }); await go("c-dsa.window"); await go("c-dsa.bsearch"); await pg.click("#set-btn"); await pg.click('#set-tabs [data-tab="learn"]'); await pg.click(`#set-body [data-set="form"] button[data-v='"quick"']`); await pg.keyboard.press("Escape"); await pg.waitForTimeout(400);
    await pg.click('#landed [data-u="0"]'); const fm = await pg.evaluate(() => [document.querySelector("#learn").dataset.form, document.querySelector(".lforms .on").dataset.form, [...document.querySelectorAll("#landed .ld-alt [data-form]")].map(b => b.dataset.form).join("+")]);
    check(fm[0] === "quick" && fm[1] === "quick" && fm[2].split("+").includes("read") && !fm[2].includes("quick"), "\"Lessons open as\" also changes the lesson that is open, with what it offers", fm);
    // a lecture that was folded by hand while YouTube can't be reached
    await pg.evaluate(() => { SET.form = "read"; saveSettings(); YT_OK = false; }); await go("c-dsa.window"); await go("c-dsa.two"); await pg.waitForTimeout(300); const f0 = await pg.evaluate(() => { const d = document.querySelector(".lvid details.nvb"), was = d.open; d.querySelector("summary").click(); return was; }); await pg.waitForTimeout(150);
    await pg.click('.lforms [data-form="watch"]'); await pg.waitForTimeout(250); const f1 = await pg.evaluate(() => document.querySelector(".lvid details.nvb").open); check(f0 === true && f1 === false, "a lecture you folded away stays so when a setting is saved", [f0, f1]);

    // the picture used with its buttons only
    await pg.evaluate(() => { SET.form = "read"; saveSettings(); }); await go("c-py.dicts"); await pg.waitForSelector("#concept .pz[data-play]"); await pg.click("#concept .pz [data-p=open]"); await pg.click("#concept .pz [data-p=start]"); await pg.click('#concept .pz [data-st="2"]'); await pg.waitForTimeout(150);
    for (let k = 0; k < 6; k++) { const b = pg.locator("#concept .pz [data-act]:not([disabled])"), n = await b.count(); if (!n) break; await b.nth(k % n).click(); for (let i = 0; i < 6; i++) { await pg.waitForTimeout(100); const a = pg.locator("#concept .pz [data-o]:not([disabled])"); if (await a.count()) await a.first().click(); } if (await pg.evaluate(() => "py.dicts" in store.get("pzd", {}))) break; }
    const pl = await pg.evaluate(() => [document.querySelector("#concept .pz-n0").textContent.match(/\d+/g).reduce((a, b) => a === b), "py.dicts" in store.get("pzd", {}), [...document.querySelectorAll("#c-prog .pchip")].pop().textContent.trim().slice(0, 6)]); check(pl.join() === "true,true,Played", "a picture brought to its end with the buttons counts as played", pl); await pg.click("#concept .pz [data-p=close]"); await pg.waitForFunction(() => !history.state.pz);

    // level 4 is a bonus: with everything answered the summary is still to come. And an old "I've read it" can be taken back
    await pg.evaluate(() => { seed("dsa.two", "master"); const c = CI["dsa.two"]; cst[c.id] = { o: Date.now(), v: 1 }; mcqOf(c).slice(-1).forEach(q => { delete mcqSt[q.k]; }); store.set("cst", cst); store.set("mcq", mcqSt); }); await go("course"); await go("c-dsa.two");
    const st = () => pg.evaluate(() => [document.querySelector(".lpct").textContent, document.querySelector("#recap input[data-mark]").checked].join()), b1 = await st(); await pg.evaluate(() => { const q = mcqOf(CI["dsa.two"]).at(-1), e = [...document.querySelectorAll("#test .mcq")].pop(); if (q.o) e.querySelector(`.mopt[data-j="${q.a}"]`).click(); else { e.querySelector(".chki").value = [].concat(q.ans)[0]; e.querySelector(".chkb").click(); } }); await pg.waitForTimeout(500); const b2 = await st();
    check(b1 === "72%,false" && b2 === "75%,false", "with the bonus problems solved too, the last answer doesn't tick the summary by itself", [b1, b2]);
    await pg.evaluate(() => { cst["dsa.two"] = { o: 1, r: 1 }; store.set("cst", cst); }); await go("course"); await go("c-dsa.two"); const m1 = await pg.isChecked("#learn .lmark input"); await pg.click("#learn .lmark input"); await pg.waitForTimeout(150); const m2 = await pg.isChecked("#learn .lmark input"); check(m1 && !m2, "a tick from before the lesson had a video can be taken back", [m1, m2]);

    // the numbers beside each other: a chapter with its checkpoint still open, the course with one lesson left
    await pg.setViewportSize({ width: 1600, height: 900 }); await pg.evaluate(() => { cst = {}; solved = {}; mcqSt = {}; xatt = {}; store.set("cp", {}); courseChapters()[0].ls.forEach(c => seed(c.id, "done")); }); await go("ch-1"); await pg.waitForTimeout(300);
    const num = () => pg.evaluate(() => [document.querySelector(".view.on .cphero .ring, .view.on .ring").getAttribute("aria-label"), document.querySelector("#toc .tocdo").textContent, document.querySelector("#nav .ring").getAttribute("aria-label")].map(t => (/\d+%/.exec(t) || [t])[0])), c1 = await num();
    await pg.evaluate(() => { courseLessons().slice(0, -1).forEach(l => { const c = l.c, S = store.set; store.set = () => {}; seed(c.id, "done"); store.set = S; }); store.set("cst", cst); store.set("solved", solved); store.set("mcq", mcqSt); store.set("xatt", xatt); }); await go("home"); await go("course"); await pg.waitForTimeout(500); const c2 = [...await num(), await pg.evaluate(() => appSummary().pct + "%")];   // the last one is for the Android widget
    check(c1[0] === c1[1] && c1[0] !== "100%" && c2.join() === "99%,99%,99%,99%", "the page, its contents and the menu say the same per cent, and never 100 while something is open", [c1, c2]);

    // Today, for somebody without a finished lesson: what is due comes all the same
    await pg.evaluate(() => { cst = {}; solved = {}; mcqSt = {}; xatt = {}; srs = {}; for (const k of ["cst", "mcq", "xatt", "srs"]) store.set(k, {}); for (const p of sortedPB.slice(0, 3)) { solved[p.id] = true; resolveAfterAC(p); } store.set("solved", solved); logActivity("s", 3); });
    const now = await pg.evaluate(() => Date.now()); await pg.clock.setFixedTime(new Date(now + 4 * 864e5)); await go("course"); await go("home"); const td = () => pg.evaluate(() => [...document.querySelectorAll("#home .tdo b")].map(b => b.textContent.trim()).join("|")), t1 = await td();
    await pg.evaluate(() => { solved = {}; store.set("solved", solved); store.set("rs", {}); cst["dsa.bsearch"] = { o: 1, u: 0, ut: 1 }; store.set("cst", cst); }); await go("course"); await go("home"); const t2 = await td();
    check(/Solve 3 problems again/.test(t1) && /Look again at a lesson/.test(t2), "Today shows what is due before the first lesson is finished", [t1, t2]);
    // and what was done today stays there with its tick
    await pg.evaluate(() => { localStorage.removeItem("tic-device:today"); cst = {}; srs = {}; for (const k of ["cst", "srs"]) store.set(k, {}); const p = sortedPB[0]; solved = { [p.id]: true }; resolve = { [p.id]: { n: 0, due: Date.now() - 1000 } }; store.set("solved", solved); store.set("resolve", resolve); }); await go("course"); await go("home"); const t3 = await td();
    await pg.evaluate(() => resolveAfterAC(sortedPB[0])); await go("course"); await go("home"); const t4 = [await td(), await pg.evaluate(() => [...document.querySelectorAll("#home .stats>*")].map(e => e.textContent.replace(/\s+/g, " ").trim()).join("|"))];
    check(/Solve 1 problem again/.test(t3) && /Solve 1 problem again/.test(t4[0]) && /cards? due/.test(t4[1]) && !/lessons done|solved/.test(t4[1]), "what was due and is done today stays on the page, and its numbers are about today", [t3, t4]);
    await ctx.close(); site.close();
  }

  // A lesson is drawn anew when you come back to it. What has come or gone on it since then must not move the place
  if (mine("The way back, when something on the page has changed")) {
    const site = await serve(path.dirname(file)), ctx = await browser.newContext({ ...phone(360, 740), serviceWorkers: "block" }), pg = await ctx.newPage(); let late = 0; pg.on("pageerror", e => errors.push("way back: " + e.message)); pg.on("dialog", d => d.accept());
    await ctx.addInitScript(() => { if (!localStorage.getItem("tic:settings")) localStorage.setItem("tic:settings", JSON.stringify({ anim: "off" })); });
    await pg.route(u => u.hostname !== "127.0.0.1", r => r.abort()); await pg.route(/\/content\/(learn|depth|play)\//, async r => { if (late) await new Promise(f => setTimeout(f, late)); await r.continue().catch(() => {}); });
    const ready = () => pg.waitForFunction(() => typeof curView !== "undefined" && curView), go = async h => { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(700); }, load = async () => { await pg.reload(); await ready(); await pg.waitForTimeout(900); };
    const stand = () => pg.evaluate(() => { window.runPy = async ({ tests }) => ({ tests: tests.map(([call, exp]) => ({ ok: true, call, got: exp, exp, out: "" })), out: "" }); });
    // a practice link in the middle of the screen: where does it stand, and which folds are open? (Not those of a result, which is gone on the way back)
    const mark = () => pg.evaluate(() => { const a = [...document.querySelectorAll("#practice .plist a")].find(a => !a.closest(".pi").classList.contains("ok") && a.getAttribute("href") !== "#solve-" + CI[curView.slice(2)].exr && a.getClientRects().length); a.scrollIntoView({ block: "center", behavior: "instant" }); return a.getAttribute("href"); });
    const at = h => pg.evaluate(h => { const a = document.querySelector(`#practice .plist a[href="${h}"]`), D = [...document.querySelectorAll(".view.on details")].filter(d => !d.closest(".out")); return [a && a.getClientRects().length ? Math.round(a.getBoundingClientRect().top) : "hidden", D.map(d => +d.open).join("")]; }, h);
    const near = (a, b) => Math.abs(a[0] - b[0]) < 4 && a[1] === b[1], trip = async (h, mid) => { await pg.waitForTimeout(300); const a = await at(h); await pg.evaluate(h => document.querySelector(`#practice .plist a[href="${h}"]`).click(), h); await pg.waitForTimeout(700); if (mid) await mid(); await pg.goBack(); await pg.waitForTimeout(1200 + late); let b = await at(h); for (let k = 0; k < 20 && !near(a, b); k++) { await pg.waitForTimeout(250); b = await at(h); } return [a, b]; };
    await pg.goto(site.url + "#c-dsa.two"); await ready(); await pg.waitForTimeout(900); await stand();

    // the exercise in the lesson, solved, has a result with a fold of its own; without and with folds that you opened
    await pg.evaluate(() => { mountLater(); document.querySelector('.lexr [data-a="chk"]').click(); }); await pg.waitForSelector(".lexr .exsol", { state: "attached" }); await pg.waitForTimeout(300); const w1 = await trip(await mark());
    await pg.evaluate(() => { mountLater(); [...document.querySelectorAll("#learn details:not([open]) > summary")].filter(s => s.getClientRects().length).slice(0, 4).forEach(s => s.click()); document.querySelector('.lexr [data-a="chk"]').click(); }); await pg.waitForTimeout(700); const w2 = await trip(await mark());
    check(near(...w1) && near(...w2) && /1/.test(w2[0][1]), "the exercise's result is gone on the way back: the link that you had followed stands where it stood, and your folds are open", [w1, w2]);
    // the same with a reload of the other page, and when the way out was the menu
    const solve = async () => { await pg.evaluate(() => { mountLater(); document.querySelector('.lexr [data-a="chk"]').click(); }); await pg.waitForTimeout(700); }; await solve(); const w4 = await trip(await mark(), async () => { await load(); await stand(); });
    await solve(); const h5 = await mark(); await pg.waitForTimeout(300); const a5 = await at(h5); await pg.evaluate(() => document.querySelector('#nav a[href="#course"]').click()); await pg.waitForTimeout(700); await pg.goBack(); await pg.waitForTimeout(1200); const w5 = [a5, await at(h5)];
    check(near(...w4) && near(...w5), "also when the other page was loaded again meanwhile, and when you had left by the menu", [w4, w5]);
    // a page left at its very top, by the menu, is at its top again, although something new stands above its first link by then (here the tracker's calendar, after the first thing you did)
    const top = await pg.evaluate(async () => { const was = alog, wait = ms => new Promise(r => setTimeout(r, ms)); alog = {}; location.hash = "tracker"; await wait(600); scrollTo(0, 0); await wait(150); const h0 = document.querySelector("#tracker").offsetHeight; document.querySelector('#nav a[href="#course"]').click(); await wait(600); logActivity("s", 4); history.back(); await wait(1200); const y = scrollY, h1 = document.querySelector("#tracker").offsetHeight; alog = was; store.set("alog", alog); return [curView, y, h1 > h0 + 60]; });
    check(top.join() === "tracker,0,true", "a page that you left at its very top is at its top on the way back", top); await go("c-dsa.two");
    // loaded again on the other page: the parts of the lesson come late then
    await pg.evaluate(() => mountLater()); const w3 = await trip(await mark(), async () => { late = 800; await load(); }); late = 0; check(near(...w3), "so it does when the page was loaded again and a part of the lesson comes late", w3);

    // the summary behind "what do you remember?" was opened, and a lesson that it names
    await go("course"); await go("c-dsa.two"); const gate = () => pg.evaluate(() => { const a = document.querySelector('#recap .rc-body a[href^="#c-"]'), g = document.querySelector("#recall1"); return [!!g && !g.hidden, a.getClientRects().length ? Math.round(a.getBoundingClientRect().top) : "hidden"].join(); });
    const g0 = await gate(); await pg.evaluate(() => { mountLater(); document.querySelector("#recall1 [data-rc]").click(); document.querySelector('#recap .rc-body a[href^="#c-"]').scrollIntoView({ block: "center", behavior: "instant" }); }); await pg.waitForTimeout(400); const g1 = await gate();
    await pg.evaluate(() => document.querySelector('#recap .rc-body a[href^="#c-"]').click()); await pg.waitForTimeout(700); await pg.goBack(); await pg.waitForTimeout(1000); const g2 = await gate(); await go("course"); await go("c-dsa.two"); const g3 = await gate();
    const recap = async () => { await pg.evaluate(() => { mountLater(); document.querySelector("#recall1 [data-rc]").click(); document.querySelector('#recap .rc-body a[href^="#c-"]').scrollIntoView({ block: "center", behavior: "instant" }); }); await pg.waitForTimeout(400); return gate(); }, same = (a, b) => a.startsWith("false") && b.startsWith("false") && Math.abs(a.split(",")[1] - b.split(",")[1]) < 4;
    const s0 = await recap(); await load(); const s1 = await gate(); await pg.evaluate(() => document.querySelector('#recap .rc-body a[href^="#c-"]').click()); await pg.waitForTimeout(700); await load(); await pg.goBack(); await pg.waitForTimeout(1200); const s2 = await gate();
    check(same(s0, s1) && same(s0, s2), "it is open after a reload as well, and after a reload of the lesson that it led to", [s0, s1, s2]);
    check(/^true/.test(g0) && /^false,\d/.test(g1) && Math.abs(g1.split(",")[1] - g2.split(",")[1]) < 4 && /^false/.test(g2) && /^true/.test(g3), "the summary you had opened is open on the way back, and asks again at the next visit", [g0, g1, g2, g3]);

    // the button at the top led to the exercise. Once that is solved, it names something else: the page stays at its top
    await stand(); await pg.evaluate(() => { cst["dsa.bsearch"] = { o: 1, u: 2, v: 1, r: 1 }; store.set("cst", cst); }); await go("c-dsa.bsearch"); const lead = () => pg.evaluate(() => [document.querySelector("#c-prog .ln-b").getAttribute("href"), Math.round(scrollY)]), b0 = await lead();
    await pg.evaluate(() => { mountLater(); document.querySelector("#c-prog .ln-b").click(); }); await pg.waitForTimeout(800); await pg.evaluate(() => document.querySelector("#ws-sub").click()); await pg.waitForSelector("#ws-con .verdict.ok", { state: "attached" }); await pg.goBack(); await pg.waitForTimeout(1200); const b1 = await lead();
    check(/^#solve-/.test(b0[0]) && b0[1] === 0 && b1[0] !== b0[0] && b1[1] === 0, "when the button you left by names something else by now, the page is still where you left it", [b0, b1]);
    // a part of the lesson is still on its way after a reload: a press on the step bar counts all the same
    await go("c-dsa.two"); await pg.evaluate(() => window.scrollTo(0, 1500)); await pg.waitForTimeout(400); await go("course"); late = 3000; await load(); await pg.goBack(); await pg.waitForTimeout(700); const t0 = await pg.evaluate(() => Math.round(scrollY)); await pg.tap("#c-steps .lseg[data-to=practice]"); await pg.waitForTimeout(1000); const t1 = await pg.evaluate(() => Math.round(document.querySelector("#practice").getBoundingClientRect().top)); await pg.waitForTimeout(3000); late = 0;
    const t2 = await pg.evaluate(() => Math.round(document.querySelector("#practice").getBoundingClientRect().top)); check(t0 === 1500 && [t1, t2].every(t => t > 40 && t < 260), "a press on the step bar counts while a part of the lesson is still on its way", [t0, t1, t2]);
    // the line at the top says more as soon as that part is there. The keyboard stays where it was on it
    await pg.evaluate(() => { const c = CI["dsa.two"]; cst[c.id] = { o: 1, u: 2, v: 1, r: 1, sm: 1 }; store.set("cst", cst); store.set("pzd", { [c.id]: 1 }); }); late = 2500; await pg.reload({ waitUntil: "domcontentloaded" }); await pg.waitForSelector("#c-prog .pchip.bonus.ok"); const on = () => pg.evaluate(() => document.activeElement.textContent.trim()); await pg.evaluate(() => document.querySelector("#c-prog .pchip.bonus.ok").focus()); const c0 = await on(); await pg.waitForFunction(() => /challenge/.test(document.querySelector("#c-prog").textContent), null, { timeout: 15000 }).catch(() => {}); const c1 = await on(); late = 0;
    check(c0 === "Played" && /^Played, \d of \d/.test(c1), "the keyboard stays on \"Played\" when the challenges are counted there", [c0, c1]);
    // with all animations the blocks of a page rise as it opens. That isn't a change of the page, so nothing is scrolled for it
    const anim = async a => { await pg.evaluate(a => localStorage.setItem("tic:settings", JSON.stringify({ anim: a })), a); await load(); }; await go("ch-3"); await anim("full"); await pg.evaluate(() => { const A = [...document.querySelectorAll(".view.on a.lrow")].filter(a => a.getClientRects().length); (window.ROW = A[4]).scrollIntoView({ block: "center", behavior: "instant" }); }); await pg.waitForTimeout(1200);
    const f0 = await pg.evaluate(() => Math.round(scrollY)); await pg.evaluate(() => ROW.click()); await pg.waitForTimeout(1500); const f1 = await pg.evaluate(() => new Promise(done => { const seen = new Set(), t0 = performance.now(), look = () => { if (curView === "ch-patterns") seen.add(Math.round(scrollY)); if (performance.now() - t0 < 1500) requestAnimationFrame(look); else done([...seen]); }; history.back(); requestAnimationFrame(look); })); await anim("off"); await stand();
    check(f0 > 100 && f1.length > 0 && f1.every(y => Math.abs(y - f0) < 2), "with Animations on Full, Back shows the place at once and keeps it", [f0, f1]);

    // a try that you opened among your submissions isn't the fold of the helpers
    const two = await pg.evaluate(() => { const p = sortedPB.find(p => { const d = document.createElement("div"); d.innerHTML = helpersHTML(p) + givenHTML(p) + descHTML(p); const D = [...d.querySelectorAll("details")]; return D.length === 1 && !D[0].open; }); store.set("subs:" + p.id, [{ t: Date.now(), ok: false, v: "Wrong Answer", k: 1, n: 5, c: "def f(): pass" }]); return p.id; });
    await go("solve-" + two); const helpers = () => pg.evaluate(() => [...document.querySelectorAll("#ws-left details")].map(d => +d.open).join()), h0 = await helpers(); await pg.evaluate(() => { document.querySelector('#ws-ltabs [data-t="subs"]').click(); document.querySelector(".wsubs summary").click(); }); await pg.waitForTimeout(400); await go("solve-h1"); await pg.goBack(); await pg.waitForTimeout(900); const h1 = await helpers();
    check(h0 === "0" && h1 === "0", "a try opened among your submissions doesn't open another fold on the way back", [h0, h1]);

    // a written answer that isn't saved outlasts a reload; a saved one that was changed and changed back is a saved one
    await go("c-method.framework"); const said = "I would clarify first, then write two examples. ", wr = () => pg.evaluate(() => { const d = document.querySelector(".xr"); return [d.querySelector(".xra").value, d.querySelector(".xrmsg").textContent].join("|"); });
    await pg.evaluate(() => { document.querySelector(".xr").open = true; }); await pg.fill(".xr .xra", said); await load(); const x1 = await wr(); await pg.evaluate(() => { document.querySelector(".xr").open = true; }); await pg.fill(".xr .xra", said + said); await pg.click(".xr .xrsave"); const x0 = await pg.inputValue(".xr .xra");
    await pg.fill(".xr .xra", x0 + "more"); await pg.fill(".xr .xra", x0); await go("course"); await go("c-method.framework"); const x2 = await wr();
    check(x1 === said + "|Not saved yet." && /\|Saved\.$/.test(x2), "a written answer that isn't saved outlasts a reload, and one that is as you saved it isn't called unsaved", [x1, x2]);
    // text for the AI, after a look at another page
    await go("c-dsa.two/explain"); await pg.waitForSelector("#c-ai .ai-in"); await pg.fill("#c-ai .ai-in", "Two places move towards each other."); await go("home"); await pg.goBack(); await pg.waitForTimeout(800); await pg.waitForSelector("#c-ai .ai-in"); const ai = await pg.inputValue("#c-ai .ai-in");
    // and nothing of it is left when all progress is deleted
    await pg.fill("#c-ai .ai-in", ai + " "); await go("c-method.framework"); await pg.evaluate(() => { document.querySelector(".xr").open = true; }); await pg.fill(".xr .xra", said); await pg.evaluate(() => { sessionStorage.setItem("read:dsa.two", "1"); document.querySelector("#set-reset").click(); }); await pg.waitForTimeout(1500); await ready();
    const left = await pg.evaluate(() => [Object.keys(sessionStorage).filter(k => /^(read:|sum:|xdraft)/.test(k)).length, Object.keys(XDRAFT).length, Object.keys(TYPED).length].join());
    check(ai === "Two places move towards each other." && left === "0,0,0", "what you typed for the AI waits while you look at another page, and Reset takes it all away", [ai, left]);
    await ctx.close(); site.close();
  }

  check(errors.length === 0, "no page errors", errors.slice(0, 5));
  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
})();
