// Checks the practice pages and the reference pages: the question drill, the AI coach, the mock interview's clock,
// trends, folds and code blocks, the guided lessons, the look of the interactive parts, that every page keeps to the settings for animations and spacing, and that fields stand out in every theme.
// Usage: node tests/pages.js [path-to-html] [--only=1,3]   (the numbers of the sections below)
// Needs: npm i playwright && npx playwright install chromium.
const { browser: engine, phone, name } = require("./browser");
const path = require("path");

const file = path.resolve(process.argv.find(a => a.endsWith(".html")) || path.join(__dirname, "..", "index.html"));
const URL = "file://" + file, ONLY = ((process.argv.find(a => a.startsWith("--only=")) || "").slice(7) || "").split(",").filter(Boolean).map(Number);
let failures = 0, section = 0;
const check = (ok, msg, extra) => { console.log((ok ? "  ✓ " : "  ✗ ") + msg + (ok || extra === undefined ? "" : "  →  " + JSON.stringify(extra))); if (!ok) failures++; };
const mine = name => { section++; const y = !ONLY.length || ONLY.includes(section); if (y) console.log(section + ". " + name); return y; };

(async () => {
  const browser = await engine.launch(), errors = [];
  // learned: lessons that count as started, so that the drill has cards. saved: everything another page had saved, for a second visit
  // (not a plain reload: Chromium writes what a file:// page saves to the disk seconds later, and a reload now and then reads the disk)
  const open = async (size, hash, settings, learned, saved) => {
    const ctx = await browser.newContext(size === "phone" ? phone(360, 740) : { viewport: { width: 1280, height: 860 } });
    await ctx.addInitScript(([s, l, all]) => { if (localStorage.getItem("tic:settings")) return; for (const k in all) localStorage.setItem(k, all[k]); if (all) return; localStorage.setItem("tic:settings", JSON.stringify(Object.assign({ anim: "off" }, s))); localStorage.setItem("tic:pz", JSON.stringify({ base: "simple", open: {}, guide: 1 })); if (l) localStorage.setItem("tic:cst", JSON.stringify(Object.fromEntries(l.map(id => [id, { o: 1, v: 1, r: 1 }])))); }, [settings || {}, learned || null, saved || null]);
    const pg = await ctx.newPage(); pg.on("pageerror", e => errors.push(hash + ": " + e.message));
    // the text of a guided lesson is fetched when its page opens: on a busy computer that takes longer than a fixed wait
    const there = () => pg.waitForFunction(() => { const v = document.querySelector(".view.on.guided"); return !v || v.querySelector(".lvl, .lwait button"); }, null, { timeout: 20000 });
    await pg.route(/^https?:/, r => r.abort()); await pg.goto(URL + hash); await pg.waitForTimeout(600); await there();
    return { ctx, pg, there, saved: () => pg.evaluate(() => Object.assign({}, localStorage)), go: async h => { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(400); await there(); } };
  };

  if (mine("The question drill: a pile of cards"))
  {
    const { ctx, pg } = await open("desk", "#drill", {}, ["dsa.two", "dsa.bsearch", "dsa.window"]);
    const st = () => pg.evaluate(() => { const q = s => document.querySelector(s), a = document.activeElement, ans = q("#fc-ans"); return { k: DR.cur && DR.cur.k, at: q("#dr-at").textContent, bar: +(q("#dr-prog i").style.transform.match(/[\d.]+/) || [0])[0], shown: !!ans && !ans.hidden && ans.getBoundingClientRect().height > 20, words: [...document.querySelectorAll(".rate em")].map(e => e.textContent),
      titles: [...document.querySelectorAll(".rate button")].map(e => e.title), in: ["#fc-ans", ".fq", ".nores"].filter(s => a.closest(s)).join(), on: q("#dr-mode .on").dataset.v, pressed: q('#dr-mode [aria-pressed="true"]').dataset.v, end: q("#dr-card .nores") ? q("#dr-card .nores").innerText.replace(/\s+/g, " ") : "" }; });
    await pg.click('#dr-mode [data-v="new"]'); const a = await st();
    check(a.on === "new" && a.pressed === "new" && /^1 of \d+$/.test(a.at) && a.bar === 0 && !a.shown, "it starts with the first card, its answer closed", a);
    await pg.evaluate(() => { DR.q = DR.q.slice(0, 3); drawCard(); document.querySelector("#dr-card .fq").tabIndex = -1; document.querySelector("#dr-card .fq").focus(); });
    const a1 = await st(); await pg.keyboard.press("3"); check((await st()).k === a1.k, "a number key does nothing while the answer is closed");
    await pg.keyboard.press("Space"); const b = await st();
    check(b.shown && b.in === "#fc-ans", "Space shows the answer, and the keyboard stands on it", b);
    check(b.words.join() === "in 5 minutes,tomorrow,tomorrow,in 3 days" && b.titles.every((t, i) => t.includes("key " + (i + 1))), "each rating says when the card comes back, and which key it has", [b.words, b.titles]);
    await pg.focus("#fc-in"); await pg.keyboard.type("2 pointers"); const c = await st();
    check(c.k === b.k && await pg.inputValue("#fc-in") === "2 pointers", "a number that is typed as an answer isn't a rating", c);
    await pg.evaluate(() => document.querySelector("#fc-ans").focus()); await pg.keyboard.press("3"); const d = await st();
    check(d.k !== b.k && d.in === ".fq" && d.at === "2 of 3" && Math.abs(d.bar - 1 / 3) < .01 && !d.shown && await pg.evaluate(k => srs[k].b, b.k) === 1, "3 rates it Good: it is saved, the next card is there, the line has moved on", d);
    await pg.keyboard.press("Space"); await pg.keyboard.press("1"); await pg.keyboard.press("Space"); const e = await st();
    check(e.at === "3 of 4" && await pg.evaluate(k => srs[k].b, d.k) === 0, "1 rates it Again: the card goes back under the pile", e);
    await pg.keyboard.press("4"); await pg.keyboard.press("Space"); await pg.keyboard.press("3"); const f = await st();
    check(f.in === ".nores" && /All 4 cards done/.test(f.end) && /You knew 3 of them/.test(f.end) && /2 cards come back tomorrow/.test(f.end) && f.bar === 1 && await pg.locator('.nores .lgo.join, .nores a.go[href^="#c-"]').count() === 2, "the end says how many, how many you knew, and when the next ones come, with a link to something new", f);
    const w = await pg.evaluate(() => { const nx = nextConcept(), S = progOf(nx).S, box = document.createElement("div"), say = f => { PROGC.set(nx.id, { S: { ...S, f }, s: f ? 1 : 0 }); drawPileEnd(box); return box.querySelector(".go").textContent.replace(nx.n, "").trim(); }, out = [say(0), say(.5)]; PROGC.delete(nx.id); return out; });
    check(w.join() === "Learn something new:,Continue:", "a lesson you've begun isn't called something new there", w);
    await pg.click('.nores [data-mode="all"]'); const g = await st(); check(g.on === "all" && g.in === ".fq", "and Shuffle all goes on from there", g);

    await pg.focus("#dr-more"); await pg.keyboard.press("Enter"); await pg.waitForTimeout(400);
    check(await pg.getAttribute("#dr-more", "aria-expanded") === "true" && await pg.evaluate(() => !document.querySelector("#dr-panel").inert), "the filters open under their button");
    await pg.selectOption("#dr-c", "dsa.two"); const n1 = await pg.evaluate(() => [DR.q.length, DR.q.every(q => q.c === "dsa.two"), document.querySelector("#dr-n").textContent, document.activeElement.id, [...document.querySelectorAll("#dr-c option")].length]);
    check(n1[0] > 0 && n1[1] && n1[2] === "1" && n1[4] === 4, "a lesson can be chosen, among the ones you've started", n1);
    await pg.selectOption("#dr-d", "os"); const h = await st(); check(/No cards match/.test(h.end), "a domain without started lessons says so", h);
    await pg.click(".nores .go"); const i = await st(); check(i.in === ".fq" && await pg.isHidden("#dr-n"), "and its button clears the filters", i);
    const keep = await pg.evaluate(() => { const k = DR.cur.k; document.querySelector("#fc-other").click(); return [k.split("#")[0], DR.cur.k.split("#")[0], DR.cur.k !== k, DR.q[DR.i].k === k]; });
    check(keep[0] === keep[1] && keep[2] && keep[3], "Another question stays on the same lesson and keeps the place in the pile", keep);
    const sq = await pg.evaluate(() => { const q = CONS.flatMap(c => conQs(c)).find(q => (q.f || []).some(f => /<code/.test(f[0]))); drawCard(q); document.querySelector("#fc-show").click(); const R = [...document.querySelectorAll(".rate button>span")];
      return [[...document.querySelectorAll(".fups summary")].filter(s => s.childNodes.length > 1).map(s => s.textContent), R.length, R.filter(s => getComputedStyle(s, "::after").content !== "none").length]; });
    check(!sq[0].length && sq[1] === 4 && !sq[2], "a follow-up with code in it reads as one sentence, and each rating has one leaf", sq); await pg.evaluate(() => drawCard());
    await pg.click("#fc-timer"); await pg.waitForTimeout(1600); const t = await pg.textContent("#fc-t"); check(/^0:5[789]$/.test(t), "the answer timer counts down from a minute", t);
    // a screen reader hears its beginning, the last ten seconds and the end, and the button's name stands still meanwhile
    const heard = () => pg.evaluate(() => [document.querySelector("#fc-said").textContent, document.querySelector("#fc-timer").getAttribute("aria-label")]), skip = ms => pg.evaluate(async ms => { const n = window._now = window._now || Date.now; Date.now = () => n() + ms; await new Promise(r => setTimeout(r, 400)); }, ms), H = [await heard()];
    await skip(51000); H.push(await heard()); await skip(60000); H.push(await heard()); await pg.evaluate(() => { Date.now = window._now; });
    check(H.map(x => x[0]).join() === "The minute has begun.,10 seconds left.,Time is up." && H.every(x => x[1] === H[0][1] && x[1].startsWith("1:00")), "and says when it begins, when ten seconds are left, and when it is over", H);
    await pg.click("#fc-timer"); await pg.evaluate(() => { window.BUZZ = []; haptic = k => BUZZ.push(k); location.hash = "course"; }); await pg.waitForTimeout(300); await skip(61000); const away = await pg.evaluate(() => { Date.now = window._now; return [curView, document.querySelector("#fc-timer").className, BUZZ.join()]; });
    check(away[0] === "course" && /over/.test(away[1]) && !/warn/.test(away[2]), "a minute that ends after you've gone to another page doesn't buzz there", away);
    const one = await pg.evaluate(() => { drawCard(Object.assign({}, DR.cur, { f: [["What comes after <code>return</code> here?", "Nothing."]] })); document.querySelector("#fc-show").click();
      const c = document.querySelector(".fups summary code"), r = document.createRange(); r.selectNodeContents(c.previousSibling); return [Math.round(c.getBoundingClientRect().left - r.getBoundingClientRect().right), ...[...document.querySelectorAll(".rate span")].map(e => getComputedStyle(e, "::after").content)]; });
    check(one.join() === "0,none,none,none,none", "a follow-up with code in it reads as one sentence, and each rating has one leaf, at its left", one);
    await ctx.close();

    // "Review 3 cards" on Today and "3 to review" in the menu mean the cards that are due, whatever pile was chosen last
    const du = await open("desk", "#home", {}, ["dsa.two", "dsa.bsearch"]), D = []; await du.pg.evaluate(() => { conQs(CI["dsa.two"]).slice(0, 3).forEach(q => { srs[q.k] = { b: 1, n: 1, t: 1, due: Date.now() - 1e6 }; }); store.set("srs", srs); navSoon(); });
    const pile = async () => { await du.pg.waitForTimeout(300); D.push(await du.pg.evaluate(() => [curView, DR.mode, DR.q.length, document.querySelector("#dr-mode .on").dataset.v].join(" "))); };
    await du.go("#dom-dsa"); await du.pg.click("#dom-drill"); await pile(); await du.go("#home"); await du.pg.click("#td-keep .tdl"); await pile(); await du.pg.click('#dr-mode [data-v="all"]'); await pile(); await du.pg.click("#side .sbst a"); await pile();
    check(/^drill all \d+ all$/.test(D[0]) && D[1] === "drill due 3 due" && /^drill all/.test(D[2]) && D[3] === "drill due 3 due", "a link that names the cards to review opens them, after another pile as well", D); await du.ctx.close();

    const n = await open("phone", "#drill"); const none = await n.pg.evaluate(() => [document.querySelector("#dr-card").innerText, !!document.querySelector('#dr-card a.go[href^="#c-"]'), document.documentElement.scrollWidth <= innerWidth]);
    check(/No cards yet/.test(none[0]) && none[1] && none[2], "a new learner reads why there are no cards, and where to start", none); await n.ctx.close();

    // with every animation on, the keys never wait: five cards as fast as the keyboard goes
    const m = await open("desk", "#drill", { anim: "full" }, ["dsa.two", "dsa.bsearch"]); await m.pg.click('#dr-mode [data-v="new"]');
    const n0 = await m.pg.evaluate(() => { landOn(document.querySelector("#dr-card .fq")); return DR.q.length; }); for (let k = 0; k < 5; k++) { await m.pg.keyboard.press("Space"); await m.pg.keyboard.press("3"); }
    const q = await m.pg.evaluate(() => [DR.i, DR.log.length, DR.q.length]); check(q[0] === 5 && q[1] === 5 && q[2] === n0, "five cards in a row, each rated once, without waiting for an animation", q);
    await m.pg.waitForTimeout(900); check(await m.pg.locator("body > .fcard.gone").count() === 0, "the cards that left are gone"); await m.ctx.close();
  }

  if (mine("The AI coach: choose a kind, then one form"))
  {
    const { ctx, pg } = await open("desk", "#coach");
    await pg.evaluate(() => { navigator.clipboard.writeText = t => { window._clip = t; return Promise.resolve(); }; });
    const st = () => pg.evaluate(() => { const q = s => document.querySelector(s), on = [...document.querySelectorAll('#coach-modes [aria-pressed="true"]')]; return { on: on.map(b => b.dataset.m).join(), name: q("#coach-n").textContent, f: !q("#coach-f").hidden, opts: q("#coach-c").options.length, first: (q("#coach-c").options[1] || {}).value || "", go: [...document.querySelectorAll("#coach .go")].filter(b => b.offsetParent).map(b => b.className.replace(/^.*(ai-\w+).*$/, "$1")).join() }; });
    const a = await st(); check(a.on === "concept" && a.name === "Concept interview" && a.f && /^c:/.test(a.first) && a.go === "ai-copy", "one kind is chosen from the start, and its form has one filled button", a);
    await pg.focus('#coach-modes [data-m="coding"]'); await pg.keyboard.press("Enter"); const b = await st();
    check(b.on === "coding" && b.name === "Coding round (DSA)" && /^p:/.test(b.first) && b.opts > 100 && await pg.evaluate(() => document.activeElement.dataset.m) === "coding", "the keyboard chooses another one: the form follows, and offers problems instead of lessons", b);
    await pg.selectOption("#coach-c", { index: 1 }); await pg.fill("#coach-ai .ai-in", "I apply for a backend job"); await pg.click("#coach-ai .ai-copy");
    const c = await pg.evaluate(() => { const p = PBI[document.querySelector("#coach-c").value.slice(2)]; return [window._clip.includes('"' + p.t + '"'), window._clip.includes("I apply for a backend job"), document.querySelector("#coach-ai .ai-copy").textContent.trim()]; });
    check(c[0] && c[1] && c[2] === "Copied", "Copy prompt takes the problem and what you wrote with it, and says so", c);
    await pg.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("no")); }); await pg.focus("#coach-ai .ai-copy"); await pg.keyboard.press("Enter"); await pg.waitForTimeout(250);
    const no = await pg.evaluate(() => [String(getSelection()).includes("I apply for a backend job"), document.querySelector("#toast-t").textContent.slice(0, 13), document.querySelector("#said").textContent.slice(0, 13), document.querySelector("#coach-ai .ai-out").getAttribute("aria-live"), document.activeElement.className]);
    check(no.join() === "true,Couldn't copy,Couldn't copy,off,ai-copy go", "where the browser refuses to copy, that is said in words, and the prompt is selected", no); await pg.evaluate(() => { document.querySelector("#toast").hidden = true; });
    await pg.click('#coach-modes [data-m="behav"]'); const d = await st(); check(d.on === "behav" && !d.f, "a kind that has nothing to choose shows no empty field", d);
    const typed = () => pg.inputValue("#coach-ai .ai-in"), visit = async h => { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(400); }, kept = [await typed()]; await pg.fill("#coach-ai .ai-in", "Ask about a conflict"); await pg.click('#coach-modes [data-m="coding"]'); kept.push(await typed()); await visit("home"); await visit("coach"); kept.push(await typed()); await pg.click('#coach-modes [data-m="behav"]'); kept.push(await typed());
    check(kept.join("|") === "|I apply for a backend job|I apply for a backend job|Ask about a conflict", "what you wrote stays with its kind of interview, also after another page", kept);
    const h = await pg.evaluate(async () => { AI.ready = true; let asked = null; AI.ask = async m => { asked = m; return { text: "**Good.** Next question?", sources: [] }; }; drawCoach(); const q = s => document.querySelector("#coach-ai " + s), live = getComputedStyle(q(".ai-go")).display !== "none", t0 = q(".ai-go").textContent; q(".ai-in").value = "My answer"; q(".ai-go").click(); await new Promise(r => setTimeout(r, 60)); return [live, t0, q(".ai-go").textContent, q(".ai-me").textContent, q(".ai-turn").textContent, asked.length]; });
    check(h[0] && h[1] === "Start" && h[2] === "Send" && h[3] === "My answer" && /Good\. Next question/.test(h[4]) && h[5] === 1, "where Claude answers in the page, Start becomes Send and the talk stands under it", h);
    // another topic while the answer is still on its way
    const t = await pg.evaluate(async () => { const q = s => document.querySelector("#coach-ai " + s), c = document.querySelector("#coach-c"), wait = ms => new Promise(r => setTimeout(r, ms)); let asked = null; AI.ask = async m => { asked = m; await wait(200); return { text: "Late answer", sources: [] }; }; document.querySelector('#coach-modes [data-m="concept"]').click(); q(".ai-go").click(); await wait(50); c.selectedIndex = 3; c.dispatchEvent(new Event("change")); await wait(300); const out = q(".ai-out").textContent; q(".ai-go").click(); await wait(20); const r = [out, q(".ai-go").textContent, asked.length, asked[0].content.includes(CI[c.value.slice(2)].n)]; await wait(300); return r; });   // until this answer is there, too: Send works again only then
    check(t.join() === ",Send,1,true", "another topic starts a new talk, also while the answer to the last one is on its way", t);
    const g = await pg.evaluate(async () => { const q = s => document.querySelector("#coach-ai " + s), w = ms => new Promise(r => setTimeout(r, ms)), out = q(".ai-out"), heard = [], at = []; let end;
      AI.ask = (m, o) => new Promise(r => { ["One", "One two"].forEach((t, i) => setTimeout(() => o.onText({ text: t }), 60 * i + 60)); end = () => r({ text: "One two three", sources: [] }); });
      new MutationObserver(() => { if (out.getAttribute("aria-live") === "polite") heard.push(q(".ai-turn:last-child").textContent); }).observe(out, { childList: true, subtree: true });
      q(".ai-in").value = "Go on"; q(".ai-go").focus(); q(".ai-go").click(); await w(700); at.push(document.activeElement.className); end(); await w(100); at.push(document.activeElement.className); return [heard.join("|"), at.join("|")]; });
    check(g[0] === "Thinking…|One two three" && g[1] === "ai-stop|go ai-go", "an answer that grows is read out once, and the keyboard goes to Stop and back", g);
    await ctx.close();
    const n = await open("phone", "#coach"), w = await n.pg.evaluate(() => [document.documentElement.scrollWidth <= innerWidth, Math.min(...[...document.querySelectorAll("#coach-modes button")].map(b => b.getBoundingClientRect().height)), document.querySelector(".cform").getBoundingClientRect().top]);
    check(w[0] && w[1] >= 44 && w[2] < 740, "on a phone all seven fit above the form, each at least 44 px high", w); await n.ctx.close();
  }

  if (mine("The mock interview: a ring that empties, four parts, a scorecard"))
  {
    let { ctx, pg, go, saved } = await open("desk", "#mock");
    const visit = async () => { const d = await saved(); await ctx.close(); ({ ctx, pg, go, saved } = await open("desk", "#mock", {}, null, d)); };
    const at = min => pg.evaluate(m => { mk = m < 0 ? { start: null, acc: -m * 6e4 } : { start: Date.now() - m * 6e4, acc: 0 }; store.set("mock", mk); drawMock(); }, min);
    const st = () => pg.evaluate(() => { const q = s => document.querySelector(s), li = [...document.querySelectorAll("#mk-phases>li")]; return { t: q("#mk-clock").textContent, say: q("#mk-phase").textContent, go: q("#mk-go").textContent, chip: q("#hc-mock").hidden ? "" : q("#hc-mock").textContent.trim(), cur: li.map(x => x.getAttribute("aria-current") ? 1 : 0).join(""), ok: li.map(x => x.classList.contains("ok") && x.querySelector(".nleaf svg") ? 1 : 0).join(""), f: li.map(x => +x.style.getPropertyValue("--f")),
      ring: [...document.querySelectorAll("#mk-ring .f")].map(a => a.style.visibility === "hidden" ? 0 : +(+a.getAttribute("stroke-dasharray").split(" ")[0]).toFixed(1)), filled: [...document.querySelectorAll(".mockw .go")].map(b => b.id).join(), reset: !q("#mk-reset").disabled, last: q("#mk-box").classList.contains("last") }; });
    const a = await st(); check(a.t === "60:00" && a.say === "Ready when you are" && a.go === "Start" && !a.chip && a.cur === "0000" && a.ring.join() === "3.4,23.4,23.4,3.4" && a.filled === "mk-go" && !a.reset, "before the start: a full ring, no part is current, Start is the one filled button", a);
    await pg.focus("#mk-go"); await pg.keyboard.press("Enter"); await pg.waitForTimeout(1300); const b = await st();
    check(/^59:5\d$/.test(b.t) && b.go === "Pause" && b.say === "Intro and small talk" && b.cur === "1000" && /Mock 59:5\d/.test(b.chip) && b.reset, "Start runs the clock, in the page and in the top bar", b);
    await at(17.5); const c = await st(); check(/^42:(30|2\d)$/.test(c.t) && c.cur === "0100" && c.ok === "1000" && c.f.join() === "1,0.5,0,0" && c.ring.join() === "0,11.7,23.4,3.4" && c.filled === "mk-code", "in the middle of the coding part: its line and its arc are half gone, the part before is ticked, its button leads", c);
    await pg.click("#mk-go"); const d = await st(); await pg.waitForTimeout(1200); const d2 = await st();
    check(d.go === "Resume" && d.say === "Paused" && !d.chip && d.t === d2.t && d.cur === "0100", "Pause holds the time", d);
    await visit(); const d3 = await st(); check(d3.t === d.t && d3.go === "Resume", "and it is still there on the next visit", [d3, d.t]);
    await at(59.4); const e = await st(); check(e.last && e.ring[3] > 0 && e.cur === "0001", "in the last minute there is still a rest on the ring", e);
    await at(-60); const f = await st(); check(f.t === "00:00" && /Time's up/.test(f.say) && f.go === "Start again" && f.ok === "1111" && f.ring.every(x => !x) && !f.last, "at the end every part is ticked and it sends you to the scorecard", f);
    const chips = []; for (const m of [65, 75, 900]) { await at(m); chips.push((await st()).chip); } check(chips.join() === "Mock 00:00,,", "ten minutes after the hour the top bar forgets a mock that was left running", chips); await at(-60);
    await pg.click("#mk-go"); const g = await st(); check(g.t === "60:00" || /^59:5/.test(g.t) && g.go === "Pause", "Start again begins a new hour", g);
    await pg.evaluate(() => { window.said = []; new MutationObserver(() => said.push(document.querySelector("#mk-phase").textContent)).observe(document.querySelector("#mk-phase"), { childList: true, characterData: true, subtree: true }); }); await pg.waitForTimeout(2200); await at(17.5); await pg.waitForTimeout(1200);
    await pg.focus("#mk-reset"); await pg.keyboard.press("Enter"); const h = await st(); check(h.t === "60:00" && h.go === "Start" && !h.chip && await pg.evaluate(() => document.activeElement.id) === "mk-go", "Reset goes back to the beginning, and the keyboard to Start", h);
    const said = await pg.evaluate(() => [document.querySelector("#mk-phase").getAttribute("role"), ...said]); check(said.join() === "status,Coding problem,Ready when you are", "a screen reader says each new part once, not every second", said);
    await pg.click("#mk-lld"); check(/^Design: .+/.test(await pg.textContent("#mk-lldp h3")), "a design prompt stands under its part");
    for (const i of [0, 2, 5]) await pg.click(`#score [data-sc="${i}"]`);
    await pg.click('#mock [data-done] input'); const s1 = await pg.evaluate(() => [document.querySelector("#sctot").textContent, document.querySelector("#mock [data-done] .next").classList.contains("go")]);
    check(/^3 of 10 Focus on the habits/.test(s1[0]) && s1[1], "the scorecard counts, and a finished page shows the way on", s1);
    await visit(); const s2 = await pg.evaluate(() => [document.querySelectorAll("#score :checked").length, document.querySelector("#mock [data-done] input").checked, document.querySelector("#mock [data-done] .next").classList.contains("go")]);
    check(s2[0] === 3 && s2[1] && s2[2], "both are still there on the next visit", s2);
    await pg.click("#mk-code"); await pg.waitForTimeout(700); const k = await pg.evaluate(() => { const p = PBI[location.hash.slice(7)]; return [!!p && p.pr <= 2, document.querySelector("#hc-mock").hidden, document.querySelector("#solve").classList.contains("on")]; });
    check(k[0] && !k[1] && k[2], "a coding problem opens in the workspace, and the clock runs in the top bar", k);
    await pg.waitForTimeout(1100); const chip = await pg.textContent("#hc-mock"); await go("#mock"); const m = await st(); check(/59:5\d/.test(chip) && /^59:5\d$/.test(m.t) && m.go === "Pause", "back on the page the ring is up to date", [chip, m.t]);
    await ctx.close();
    { const m = await open("desk", "#mock", { anim: "full" }); await m.pg.evaluate(() => { mk = { start: Date.now() - 17.5 * 6e4, acc: 0 }; store.set("mock", mk); drawMock(); }); await m.pg.waitForTimeout(2500);
      const mv = await m.pg.evaluate(async () => { const s = new Set(); for (let i = 0; i < 24; i++) { document.getAnimations().forEach(x => x.playState === "running" && s.add((x.effect.target.id || x.effect.target.className) + (x.effect.pseudoElement || ""))); await new Promise(r => setTimeout(r, 100)); } return [...s]; });
      check(!mv.length, "while the clock runs nothing is animated: an hour is long for a phone's battery", mv); await m.ctx.close(); }
    // started on a device whose clock is a minute ahead, paused on this one: no time has passed yet, and none is won
    const ah = await open("desk", "#mock"); const hh = await ah.pg.evaluate(() => { mk = { start: Date.now() + 6e4, acc: 0 }; store.set("mock", mk); drawMock(); const b = document.querySelector("#mk-go"), r = [document.querySelector("#mk-clock").textContent]; b.click(); r.push(document.querySelector("#mk-clock").textContent, mk.acc); b.click(); r.push(document.querySelector("#mk-clock").textContent); return r; });
    check(hh.join() === "60:00,60:00,0,60:00", "a mock started on a device whose clock is ahead can be paused here", hh); await ah.ctx.close();
    const n = await open("phone", "#mock"), w = await n.pg.evaluate(() => [document.documentElement.scrollWidth <= innerWidth, document.querySelector("#mk-go").getBoundingClientRect().height, document.querySelector("#mk-go").getBoundingClientRect().bottom]);
    check(w[0] && w[1] >= 44 && w[2] < 740, "on a phone the clock and Start are on the first screen", w);
    // held sideways: the menu button, then how far one thing in the bar reaches into the next, with a date alone and with a running clock
    await n.pg.setViewportSize({ width: 640, height: 360 }); const bar = await n.pg.evaluate(async () => { const out = []; SET.date = "2099-01-01"; drawCountdown(); for (const on of [false, true]) { mk = { start: on ? Date.now() : null, acc: 0 }; drawMock(); await new Promise(r => setTimeout(r, 100));
      const L = [...document.querySelectorAll(".hbar :is(#sb-toggle, .brand-t, .hchip, #find-btn, #sync-btn, #set-btn)")].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect()).sort((a, b) => a.left - b.left); out.push([Math.round(L[0].width), Math.max(...L.slice(1).map((r, i) => Math.round(L[i].right - r.left)))]); } return out; });
    check(bar.every(([w, over]) => w >= 44 && over <= 1), "held sideways, the clock and the days to the interview stand beside the name, not over it", bar); await n.ctx.close();
  }

  if (mine("Trends: a page to read"))
  {
    const { ctx, pg } = await open("desk", "#trends");
    const a = await pg.evaluate(() => { const S = [...document.querySelectorAll("#trends .mag")]; return { secs: S.length, dated: S.every(s => /\d{4}/.test(s.querySelector(".magh .small").textContent)), n: document.querySelectorAll("#trends .tcardx").length, all: TRENDS.length, src: [...document.querySelectorAll("#trends .srcl")].every(x => /^https:/.test(x.href) && x.target === "_blank" && x.textContent.trim() === new URL(x.href).hostname.replace(/^www\./, "")), src1: document.querySelectorAll("#trends .srcl").length, toc: [...document.querySelectorAll("#toc-list .tocl")].some(x => /Hot$/.test(x.textContent.trim())), steps: document.querySelectorAll("#trends .rules>li").length }; });
    check(a.secs > 4 && a.dated && a.n === a.all && a.src && a.src1 > 15 && !a.toc && a.steps >= 4, "every trend is there, each section with its date, each source as a link with its name", a);
    await pg.click("[data-live]"); await pg.waitForTimeout(700); const y = await pg.evaluate(() => { const r = document.querySelector("#tr-ai").getBoundingClientRect(); return [r.top, innerHeight]; });
    check(y[0] > 0 && y[0] < y[1] - 80, "the live briefing is one press away", y); await ctx.close();
  }

  if (mine("Reference pages: groups, folds, code to copy, quizzes, paper"))
  {
    const { ctx, pg, go } = await open("desk", "#topics"), solve = () => pg.evaluate(() => { for (const id of ["h1", "s1"]) solved[id] = 1; });
    const a = await pg.evaluate(() => [document.querySelectorAll("#topics .tcard").length === TOPICS.length, document.querySelectorAll("#topics .tcard .pp").length, document.querySelectorAll("#topics .tier").length > 1 && [...document.querySelectorAll("#topics .tier")].every(t => t.querySelectorAll(".pp").length === 1), [...document.querySelectorAll("#topics .tcard")].every(c => /\d+ of \d+ solved/.test(c.textContent))]);
    check(a[0] && a[1] === 0 && a[2] && a[3], "topics: each group says once how much it matters, each card how far you are", a);
    const bare = await pg.evaluate(() => [...document.querySelectorAll(".side .nm")].filter(e => e.scrollWidth > e.clientWidth && !e.closest("[title]")).map(e => e.textContent));
    check(!bare.length, "a name the menu has to cut off is whole in its tooltip", bare);
    await solve(); await go("#roadmap"); const b = await pg.evaluate(() => { const L = [...document.querySelectorAll("#rm-top a")]; return [L.length, L.filter(x => x.querySelector(".tn svg")).map(x => x.hash).join(), [...document.querySelectorAll("#roadmap .go")].map(x => x.textContent.trim()).join(), document.querySelector("#rm-stats").textContent, document.querySelectorAll("#roadmap .tcard .pp").length]; });
    check(b[0] === 30 && b[1] === "#solve-h1,#solve-s1" && /^Next problem: /.test(b[2]) && !b[2].includes(",") && /^2 of 2,\d+ problems solved$/.test(b[3]) && b[4] === 0, "roadmap: thirty questions with a tick on the solved ones, and one button that leads", b);

    // a fold opens smoothly to its own height, with the keyboard too
    await go("#lld"); const F = "#lld .fd >> nth=1"; await pg.focus(F + " >> summary"); await pg.keyboard.press("Enter");
    const c = await pg.evaluate(() => { const d = document.querySelectorAll("#lld .fd")[1], p = d.querySelector("p"); return [d.open, p.getBoundingClientRect().height > 20, d.getBoundingClientRect().bottom > p.getBoundingClientRect().bottom]; });
    check(c.every(Boolean), "a fold opens with the keyboard, without animations at once", c);
    await pg.evaluate(() => { document.documentElement.dataset.anim = "full"; }); await pg.keyboard.press("Enter"); await pg.waitForTimeout(500);
    const h = await pg.evaluate(async () => { const d = document.querySelectorAll("#lld .fd")[1], H = () => Math.round(d.getBoundingClientRect().height), h0 = H(), out = []; d.open = true; for (const t = performance.now(); performance.now() - t < 600;) { await new Promise(r => requestAnimationFrame(r)); out.push(H()); } return { h0, can: CSS.supports("interpolate-size", "allow-keywords"), end: out.at(-1), steps: new Set(out).size, down: out.some((x, i) => i && x < out[i - 1] - 1) }; });
    const grows = await pg.evaluate(() => CSS.supports("interpolate-size", "allow-keywords"));   // Firefox can't do that yet: there it opens at once
    check(h.end > h.h0 + 40 && (grows ? h.steps > 4 : h.steps === 1) && !h.down, "with animations it grows in small steps to the same height", h);
    await pg.evaluate(() => { document.documentElement.dataset.anim = "off"; });

    await go("#method"); await pg.mouse.move(5, 5); await pg.evaluate(() => { navigator.clipboard.writeText = t => { window._clip = t; return Promise.resolve(); }; });
    const cp = pg.locator("#method .cp").first(), seen = () => cp.evaluate(b => +getComputedStyle(b).opacity), s0 = await seen(); await pg.locator("#method .cpw pre").first().hover(); const s1 = await seen(); await cp.click();
    const d = await cp.evaluate(b => [b.getAttribute("aria-label"), !!b.querySelector(".tickin"), window._clip === b.previousElementSibling.textContent]); await pg.mouse.move(5, 5); await pg.evaluate(() => document.activeElement.blur()); await pg.waitForTimeout(1800);
    check(s0 === 0 && s1 === 1 && d[0] === "Copied" && d[1] && d[2] && await cp.getAttribute("aria-label") === "Copy" && await seen() === 0, "the copy button appears over its code, copies all of it, answers with a tick and goes again", [s0, s1, d]);
    await cp.focus(); await pg.keyboard.press("Shift+Tab"); await pg.keyboard.press("Tab"); check(await seen() === 1, "and it shows when the keyboard reaches it");

    const q = await pg.evaluate(() => { const Q = QZ.method, out = {}, D = document.querySelector("#method [data-quiz]"), at = i => D.querySelectorAll(".q")[i], pick = (i, right) => [...at(i).querySelectorAll("[data-opt]")].find(b => (+b.dataset.opt === Q[i].a) === right).click();
      pick(0, true); out.right = [at(0).querySelectorAll(".right svg").length, at(0).querySelectorAll(".wrong").length, at(0).querySelector(".why").textContent.startsWith("Correct."), document.activeElement === at(0).querySelector(".why")];
      pick(1, false); out.wrong = [at(1).querySelectorAll(".right svg").length, at(1).querySelectorAll(".wrong svg").length, at(1).querySelector(".why").textContent.startsWith("Not quite."), [...at(1).querySelectorAll("[data-opt]")].every(b => b.disabled)];
      out.off = [...D.querySelectorAll(".right svg,.wrong svg")].map(s => { const t = document.createRange(), mid = r => r.top + r.height / 2; t.selectNodeContents(s.closest("button").lastElementChild); return Math.abs(mid(s.getBoundingClientRect()) - mid(t.getClientRects()[0])); });
      out.score = D.querySelector(".sc").innerText.split("\n")[0]; const draw = mountQuiz; let n = 0; mountQuiz = d => { n++; draw(d); }; D.querySelector("[data-qreset]").click(); out.reset = [D.querySelectorAll(".right,.wrong").length, D.querySelector(".sc").textContent];
      const first = document.activeElement === at(0).querySelector("[data-opt]"); pick(0, true); D.querySelector("[data-qreset]").click(); mountQuiz = draw; out.again = [first, n, document.getElementById(at(0).querySelector(".opts").getAttribute("aria-labelledby")).textContent.startsWith("1. ")]; return out; });
    check(q.right.join() === "1,0,true,true" && q.wrong.join() === "1,1,true,true" && q.score === "1 of " + 5 + " right." && q.reset.join() === "0,", "a quiz marks your answer and the right one, explains, counts, and can be reset", q);
    check(q.again.join() === "true,2,true", "after a reset the keyboard stands on the first answer, the quiz is drawn once, and the answers belong to their question", q.again);
    const skips = []; for (const h of ["python", "method", "topics", "oop", "patterns", "lld", "designs", "behav", "mock", "cheat", "res", "trends", "roadmap"]) { await go("#" + h); skips.push(...await pg.evaluate(() => { let last = 0;
      return [...document.querySelectorAll(".view.on :is(h1,h2,h3,h4)")].filter(e => e.getClientRects().length).filter(e => { const l = +(e.getAttribute("aria-level") || e.tagName[1]), bad = l > last + 1; last = l; return bad; }).map(e => curView + ": " + e.textContent.trim().slice(0, 40)); })); }
    check(!skips.length, "no page leaves out a level of headings", skips);
    const outs = await pg.evaluate(() => [...document.querySelectorAll('#res a[href^="http"], #trends a[href^="http"]')].map(a => [a.target === "_blank" && a.rel === "noopener" && !!a.querySelector("svg"), a.textContent]));
    check(outs.length > 20 && outs.every(o => o[0]), "a link that leads out of the course has an arrow, and a tab of its own", outs.filter(o => !o[0]).slice(0, 4));
    check(q.off.length === 3 && q.off.every(x => x < 1.5), "its tick and its cross stand on the line of the answer, as in a lesson", q.off);
    // all designs have the same headings, and the one you left is still in the document
    await go("#d-vending"); await go("#d-locker"); await pg.click("#toc-btn"); await pg.waitForTimeout(300); await pg.focus('#toc-list .tocl[data-key^="step-4"]'); await pg.keyboard.press("Enter"); await pg.waitForTimeout(500);
    const led = await pg.evaluate(() => { const a = document.activeElement, ids = [...document.querySelectorAll("[id]")].map(e => e.id); return [document.querySelector("#d-locker").contains(a), a.textContent.trim().slice(0, 6), a.getBoundingClientRect().top < 120, ids.length - new Set(ids).size]; });
    check(led.join() === "true,Step 4,true,0", "a link of the contents leads to the page you are on, although the page before had the same headings", led);

    // a topic with everything solved, while solved problems are hidden: no empty table
    await pg.evaluate(() => { SET.hideSolved = true; sortedPB.forEach(p => { if (p.tp === "heap") solved[p.id] = 1; }); }); await go("#t-heap");
    const hid = () => pg.evaluate(() => { const d = document.querySelector("#t-heap [data-plist]"); return [d.querySelectorAll("table").length, d.querySelectorAll("tr.pr").length, d.innerText.trim().split(".")[0], document.activeElement.matches("#t-heap tr.pr:first-child .pt,#t-heap .ptab .pt")]; });
    const h1 = await hid(); await pg.click("#t-heap [data-plist] button"); const h2 = await hid(); await pg.evaluate(() => { SET.hideSolved = false; solved = {}; });
    check(!h1[0] && /^All \d+ solved$/.test(h1[2]) && h2[0] === 1 && h2[1] === +h1[2].match(/\d+/)[0] && h2[3], "a topic with everything solved and hidden says so, and can show them", [h1, h2]);

    // the way on, and the setting that hides the roadmap's buttons
    const way = await pg.evaluate(() => { solved = {}; const v = document.querySelector("#t-heap"), n = () => { v._onShow(); const a = v.querySelectorAll("a.go"); return a.length + " " + (a[0] ? a[0].getAttribute("href") : ""); }, L = sortedPB.filter(p => p.tp === "heap").map(p => p.id), out = [n()]; solved[L[0]] = 1; out.push(n()); L.forEach(id => { solved[id] = 1; }); out.push(n()); solved = {}; return [out.join(), `1 #solve-${L[0]},1 #solve-${L[1]},0 `]; });
    check(way[0] === way[1], "a topic leads to its next unsolved problem, and to none when all are solved", way);
    await go("#roadmap"); const intro = () => pg.evaluate(() => ["#roadmap h1", "#roadmap .lede", "#rm-next", "#rm-top"].map(s => +(document.querySelector(s).getClientRects().length > 0)).join("")), i1 = await intro(); await pg.evaluate(() => { SET.hero = false; saveSettings(); }); const i2 = await intro(); await pg.evaluate(() => { SET.hero = true; saveSettings(); });
    check(i1 === "1111" && i2 === "1101", "the setting for the roadmap's buttons hides them, and nothing else", [i1, i2]);
    await go("#arena"); const cols = () => pg.evaluate(() => [...document.querySelectorAll("#af-table th")].filter(x => x.getClientRects().length).map(x => x.textContent).join()), c1 = await cols(); await pg.evaluate(() => { SET.prio = SET.diff = false; saveSettings(); }); const c2 = await cols(); await pg.evaluate(() => { SET.prio = SET.diff = true; saveSettings(); });
    check(c1 === "Solved,Problem,Topic,Priority,Difficulty" && c2 === "Solved,Problem,Topic", "hidden priorities and difficulties leave no empty column", [c1, c2]);

    // a rule like ".view:has(> .x) > *" makes the browser style the whole page again for every element that is added to it. One that ends in a named part is harmless. Read from the file: Chromium doesn't show its rules to a page that was opened as a file
    { const fs = require("fs"), ids = await pg.evaluate(() => [...document.querySelectorAll(".view")].map(v => "#" + v.id)), sheet = path.join(path.dirname(file), "css/site.css"), wide = [], ask = list => { let d = 0, x = ""; for (const ch of list + ",") { if (ch === "," && !d) { let s = x.trim(), b; x = ""; do { b = s; s = s.replace(/\([^()]*\)/g, ""); } while (s !== b); const L = s.split(/[\s>+~]+/), [el] = L[0].split(/[.:\[]/); if (/:has/.test(L[0]) && (/^(html|body|main|\.view|\.wrap)/.test(L[0]) || ids.includes(el)) && !/[.#\[]/.test(L[L.length - 1])) return s; continue; } d += ch === "(" ? 1 : ch === ")" ? -1 : 0; x += ch; } return ""; };
    if (fs.existsSync(sheet)) for (const [, s] of fs.readFileSync(sheet, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{/g)) if (ask(s)) wide.push(ask(s));
    check(ids.length > 20 && ask(".a,.view:has(>.lesson)>*") && ask("#concept:has(.x:not([hidden])) p") && !ask("#concept:has(.x) .b"), "a rule that asks a whole page what is inside it is found", ids.length);
    check(!wide.length, "no rule asks a whole page what is inside it", wide); }

    const raw = []; for (const id of ["roadmap", "python", "method", "topics", "oop", "patterns", "lld", "designs", "behav", "mock", "res", "trends"]) { await go("#" + id);
      raw.push(...await pg.evaluate(() => { const o = [], w = document.createTreeWalker(document.querySelector(".view.on"), NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.data.includes("`") && !w.currentNode.parentElement.closest("code, pre, script, style, textarea, .cmw")) o.push(location.hash + " " + w.currentNode.data.trim().slice(0, 60)); return o; })); }
    check(!raw.length, "code in a sentence is set as code, not between backticks", raw);
    const words = []; for (const [h, q] of [["python", "pre"], ["c-dsa.two", "#practice code, #learn pre"], ["solve-h1", "#ws-left .io"], ["cheat", "pre"]]) { await go("#" + h); words.push(...await pg.evaluate(q => { const L = [...document.querySelectorAll(".view.on :is(pre, code, kbd, .io)")], n = L.filter(e => e.translate).length; return document.querySelector(".view.on").querySelector(q) && !n ? [] : [[location.hash, L.length, n]]; }, q)); }
    check(!words.length, "the browser's translation leaves code, keys and values alone", words);
    // translated into Arabic or Hebrew the page may be turned round. Code and values still read from left to right: ":def two_sum(nums, target)" isn't Python
    // turned round by a translation into Arabic or Hebrew, the lines that join the signs still run through them, and no words lie on a mark
    { const ph = await open("phone", "#home", {}, ["dsa.two"]), at = (h, f) => ph.go(h).then(() => ph.pg.evaluate(async f => { document.documentElement.dir = "rtl"; await new Promise(r => setTimeout(r, 300)); const box = e => { const r = e.getBoundingClientRect(); return [r.left, r.right]; }, mid = e => { const [a, b] = box(e); return (a + b) / 2; }, r = new Function("box", "mid", "return (" + f + ")()")(box, mid); document.documentElement.removeAttribute("dir"); return r; }, f.toString()));
      const T = [await at("#home", () => [...document.querySelectorAll("#home .tdo")].slice(0, 3).map(l => { const s = getComputedStyle(l, "::before"), sign = l.querySelector(".tck,.lgo"); return Math.abs(l.getBoundingClientRect().left + parseFloat(s.left) + .5 - mid(sign)) < 2; })), await at("#tracker", () => [...document.querySelectorAll("#tracker .dtab td:first-child a")].slice(0, 3).map(a => Math.abs(box(a)[1] - box(a.closest("td"))[1]) < 3)),
        await at("#c-dsa.two", () => [...document.querySelectorAll("#c-steps .lseg")].map(a => { const l = a.querySelector(".lsf"), m = box(a.querySelector(".lsi")), b = l && box(l); return !b || b[1] <= b[0] || b[1] <= m[0] + 1 || b[0] >= m[1] - 1; }))];
      check(T.every(L => L.length && L.every(Boolean)), "turned round by a translation, the lines still run through the signs, and names stand at their side", T); await ph.ctx.close(); }
    await go("#c-dsa.two"); const onSign = await pg.evaluate(async () => { const h = document.documentElement, out = []; for (const dir of ["ltr", "rtl"]) { h.dir = dir; await new Promise(r => setTimeout(r, 300)); let n = 0, hit = 0; for (const s of document.querySelectorAll("#concept .sh.wm")) { const g = s.getBoundingClientRect(), w = document.createTreeWalker(s.parentElement, NodeFilter.SHOW_TEXT); if (!g.width) continue; n++;
      while (w.nextNode()) { if (!w.currentNode.data.trim()) continue; const r = document.createRange(); r.selectNodeContents(w.currentNode); for (const q of r.getClientRects()) if (Math.min(q.right, g.right) - Math.max(q.left, g.left) > 2 && Math.min(q.bottom, g.bottom) - Math.max(q.top, g.top) > 2) hit++; } } out.push(n > 0, hit); } h.removeAttribute("dir"); return out; });
    check(onSign.join() === "true,0,true,0", "the big sign of a box and its words stay apart, also in a page that is turned round", onSign);
    await go("#solve-h1"); const turned = await pg.evaluate(async () => { const h = document.documentElement; h.dir = "rtl"; await new Promise(r => setTimeout(r, 400)); const bad = [...document.querySelectorAll("#solve :is(.io, .wins, .cm-line, code)")].filter(e => e.getClientRects().length && e.textContent.trim().length > 1).filter(e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), T = []; while (w.nextNode()) if (w.currentNode.data.trim()) T.push(w.currentNode); const at = (n, i) => { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 1); return g.getBoundingClientRect(); }, a = at(T[0], T[0].data.search(/\S/)), z = at(T[T.length - 1], T[T.length - 1].data.trimEnd().length - 1); return z.top < a.bottom && z.left < a.left; }).map(e => e.textContent.trim().slice(0, 30)); h.removeAttribute("dir"); return bad; });
    check(!turned.length, "and in a page that is turned from right to left they still read from left to right", turned);
    const cut = await pg.evaluate(() => Object.keys(SHAPES).filter(k => { const e = document.body.appendChild(document.createElement("span")); e.innerHTML = Sh(k); const b = e.firstChild.getBBox(); e.remove(); return b.x < 0 || b.y < 0 || b.x + b.width > 48 || b.y + b.height > 48; }));
    check(!cut.length, "every sign fits into its frame, so none is cut off at an edge", cut);
    // a filled button is what leads: on a screen of 1080 pixels there are never two of them
    const lead = []; for (const id of ["patterns", "python", "mock", "designs", "d-parking", "coach", "roadmap"]) { await go("#" + id); await pg.waitForTimeout(300);
      const F = await pg.evaluate(() => { const i = document.body.appendChild(document.createElement("i")); i.style.color = "var(--ac)"; const ac = getComputedStyle(i).color; i.remove(); return [...document.querySelectorAll(".view.on :is(button,.btn)")].filter(e => e.offsetParent && e.offsetWidth > 50 && getComputedStyle(e).backgroundColor === ac).map(e => [Math.round(e.getBoundingClientRect().top + scrollY), e.textContent.trim()]); });
      F.forEach((f, i) => { if (i && f[0] - F[i - 1][0] < 1000) lead.push([id, F[i - 1][1], f[1], f[0] - F[i - 1][0]]); }); }
    check(!lead.length, "one filled button on a screen, also where a page has several editors", lead);
    await go("#oop"); const dt = await pg.evaluate(() => { const L = [...document.querySelectorAll("#toc-list .tocl")], x = k => new Set(L.filter(a => a.matches(k)).map(a => { const s = getComputedStyle(a); return s.paddingLeft + " " + s.fontWeight; })); return [[...x(".k0")], [...x(".k1")]]; });
    check(dt[0].length === 1 && dt[1].length === 1 && parseInt(dt[1][0]) > parseInt(dt[0][0]), "the contents set the parts of a part further in than its name", dt);

    const see = () => pg.evaluate(() => { const v = s => { const e = document.querySelector(s); return !!e && e.getBoundingClientRect().height > 0; }; return [v("header.top"), v("#side"), v("#cheat .cp"), v("#cheat [data-done]"), v("#cheat pre"), getComputedStyle(document.querySelector("#cheat pre")).color]; });
    await go("#oop"); const row = pg.locator("#oop [data-plist] [data-open]").nth(2), id = await row.getAttribute("data-open"); await row.scrollIntoViewIfNeeded(); await pg.waitForTimeout(300); const y0 = await pg.evaluate(() => scrollY); await row.locator("a.pt").click(); await pg.waitForTimeout(700);
    await pg.evaluate(id => { solved[id] = 1; store.set("solved", solved); }, id); await pg.goBack(); await pg.waitForTimeout(900);
    const r = await row.evaluate(e => [scrollY, e.dataset.open, e.classList.contains("from"), !!e.querySelector(".smk.ok svg")]); check(Math.abs(r[0] - y0) < 3 && r[1] === id && r[2] && r[3], "back from a problem of a page's list: the same place, the row marked with its new tick", [y0, id, r]);
    await go("#cheat"); const scr = await see(); await pg.emulateMedia({ media: "print" }); const p = await see();
    check(scr.slice(0, 5).every(Boolean) && p.slice(0, 4).every(x => !x) && p[4] && p[5] === "rgb(0, 0, 0)", "on paper there is only the page itself, black on white", [scr, p]);
    if (name === "chromium") { const pdf = (await pg.pdf({ format: "A4", margin: { top: "12mm", bottom: "12mm", left: "12mm", right: "12mm" } })).toString("latin1"); check((pdf.match(/\/Type\s*\/Page[^s]/g) || []).length === 1, "the cheat sheet is one sheet of paper"); }
    // an editor and the page of a problem scroll on the screen; on paper what was below would be lost. And a dark theme's boxes would be black on black
    const sheets = []; await pg.emulateMedia({ media: "screen" }); await pg.evaluate(() => { SET.theme = "amoled"; saveSettings(); });
    // printed with Settings or a message open: the page comes out, not the window on top of it
    const on = []; for (const q of ["#settings", "#keys", "#toast"]) { await pg.evaluate(q => { const e = document.querySelector(q); if (e.showModal) e.showModal(); else e.hidden = false; }, q); await pg.emulateMedia({ media: "print" }); if (await pg.isVisible(q)) on.push(q); await pg.emulateMedia({ media: null }); if (!await pg.isVisible(q)) on.push(q + " isn't there"); await pg.evaluate(q => { const e = document.querySelector(q); if (e.close) e.close(); else e.hidden = true; }, q); }
    check(!on.length, "a window that is open isn't printed over the page", on);
    for (const [h, lines] of [["d-parking", 100], ["patterns", 20], ["solve-h1", 2]]) { await go("#" + h); await pg.waitForSelector(".view.on .cm-content"); await pg.emulateMedia({ media: "print" }); await pg.waitForTimeout(500);
      const no = await pg.evaluate(n => { const o = [], v = document.querySelector(".view.on"), $a = q => [...v.querySelectorAll(q)].filter(e => e.offsetHeight), S = $a(".cm-scroller"), dark = e => parseInt(getComputedStyle(e).backgroundColor.slice(4)) < 200;
        if (!S.length || S.some(e => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) || Math.max(...S.map(e => e.querySelectorAll(".cm-line").length)) < n) o.push("code is cut off"); if (S.some(e => getComputedStyle(e.querySelector(".cm-content")).color !== "rgb(0, 0, 0)")) o.push("pale code");
        if ($a(".eli5, .call.imp, .call.say").some(dark)) o.push("a dark box"); if ($a(".wsbar, .wact, .wtabs, .wstat").length) o.push("a bar"); const L = v.querySelector("#ws-left"); if (L && (L.scrollHeight > L.clientHeight + 1 || document.body.offsetHeight < L.offsetHeight)) o.push("the text of the problem is cut off"); return o; }, lines);
      if (no.length) sheets.push([h, ...no]); await pg.emulateMedia({ media: "screen" }); }
    // a note and a story of forty lines: the field shows a few of them, the paper all
    if (name === "chromium") for (const [h, q, tab] of [["solve-h1", "#ws-notes", '#ws-ltabs [data-t="notes"]'], ["behav", "[data-story]"]]) { await go("#" + h); if (tab) await pg.click(tab); await pg.fill(q, Array.from({ length: 40 }, (_, i) => "Line " + (i + 1)).join("\n")); await pg.emulateMedia({ media: "print" }); await pg.waitForTimeout(200);
      const cut = await pg.evaluate(q => { const e = document.querySelector(q); return e.scrollHeight - e.clientHeight; }, q); if (cut > 1) sheets.push([h, "what is written there is cut off", cut]); await pg.emulateMedia({ media: "screen" }); await pg.fill(q, ""); }
    check(!sheets.length, "a design's code and a problem come out whole on paper, dark on light also from a dark theme", sheets);
    // folds that are closed on the screen are open on paper, whatever is set for the animations
    const shut = []; for (const anim of ["full", "off"]) { await pg.evaluate(a => { SET.anim = a; SET.theme = "light"; saveSettings(); }, anim); await go("#c-dsa.window"); await pg.waitForTimeout(500); await pg.emulateMedia({ media: "print" }); await pg.waitForTimeout(100);
      shut.push(await pg.evaluate(() => { const L = [...document.querySelectorAll(".view.on .fd:not([open])")].filter(d => d.getClientRects().length), H = L.map(d => d.offsetHeight - d.querySelector("summary").offsetHeight); return [L.length > 5, H.every(h => h > 20), H.join()].join("|"); })); await pg.emulateMedia({ media: "screen" }); }
    if (name === "chromium") check(shut[0].startsWith("true|true") && shut[0] === shut[1], "closed folds are printed with what is in them, with animations as without", shut);
    // rows reach a little past the text beside them: on paper that may not be past the sheet
    const vp = pg.viewportSize(), over = [], roomy = await pg.evaluate(() => SET.density); await pg.setViewportSize({ width: 718, height: 1000 }); for (const h of ["ch-4", "tracker", "dom-dsa", "t-arrays", "c-dsa.two"]) { await go("#" + h); await pg.waitForTimeout(300); for (const d of ["compact", roomy]) { await pg.evaluate(d => { SET.density = d; applySettings(); }, d); await pg.emulateMedia({ media: "print" }); await pg.waitForTimeout(100); over.push(await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await pg.emulateMedia({ media: null }); } }
    await pg.setViewportSize(vp); check(over.every(x => x <= 0), "on paper no row reaches past the sheet, with every spacing", over);
    await pg.evaluate(() => { SET.theme = "nord"; saveSettings(); }); await go("#solve-h1"); await pg.emulateMedia({ media: "print" });
    const fills = await pg.evaluate(() => { const k = getComputedStyle(document.querySelector("#solve .df.E")).color.match(/\d+/g).slice(0, 3).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return [getComputedStyle(document.querySelector(".view.on")).printColorAdjust, 1.05 / (.2126 * k[0] + .7152 * k[1] + .0722 * k[2] + .05) >= 4.5]; }); await pg.emulateMedia({ media: null });
    check(fills.join() === "exact,true", "on paper bars, ticks and small leaves keep their fill, and words are dark enough for white", fills);
    await ctx.close();
    const n = await open("phone", "#method"), w = await n.pg.evaluate(() => { const b = document.querySelector("#method .cp"), r = b.getBoundingClientRect(); b.scrollIntoView({ block: "center" }); const q = b.getBoundingClientRect(); return [+getComputedStyle(b).opacity, [[-5, -5], [5, 5]].every(([x, y]) => document.elementFromPoint(x < 0 ? q.left + x : q.right + x, y < 0 ? q.top + y : q.bottom + y) === b), document.documentElement.scrollWidth <= innerWidth]; });
    check(w[0] === 1 && w[1] && w[2], "on a phone the copy button is always there, and a finger finds it", w);
    await n.go("#python"); const foot = await n.pg.evaluate(() => { const d = document.querySelector("#python [data-done]"); return [Math.round(d.getBoundingClientRect().width - d.querySelector(".next").getBoundingClientRect().width), [...document.querySelectorAll("#python [data-keys]")].filter(e => e.offsetParent).length]; });
    check(foot.join() === "0,0", "the way on at the end is as wide as the page, and nothing speaks of keys that a phone doesn't have", foot);
    await n.go("#lld"); const air = await n.pg.evaluate(() => { const c = [...document.querySelectorAll("#lld .card")].find(x => x.querySelector(":scope > p")), r = c.getBoundingClientRect(), a = c.firstElementChild.getBoundingClientRect(), z = c.lastElementChild.getBoundingClientRect(); return [a.left - r.left, a.top - r.top, r.bottom - z.bottom].map(Math.round); });
    check(Math.max(...air) - Math.min(...air) <= 4, "a card with paragraphs has the same air on every side", air);
    await n.go("#t-window"); await n.pg.waitForSelector("#t-window .vfold summary b", { state: "attached" }); const fold = await n.pg.evaluate(() => { const b = document.querySelector("#t-window .vfold summary b"), s = b.nextElementSibling, g = document.createRange(); g.selectNodeContents(b); return [g.getClientRects().length, s.getBoundingClientRect().top >= b.getBoundingClientRect().bottom - 1]; });
    check(fold[0] === 1 && fold[1], "a fold's title keeps one line, and its note stands under it", fold);
    await n.go("#t-heap"); const mid = await n.pg.evaluate(() => [...document.querySelectorAll("#t-heap tr.pr:not(:has(.kind))")].slice(0, 6).map(r => { const a = r.getBoundingClientRect(), b = r.querySelector(".pt").getBoundingClientRect(); return Math.round((a.top + a.bottom - b.top - b.bottom) / 2); }));
    check(mid.length > 3 && mid.every(x => Math.abs(x) <= 2), "a problem's name without a kind stands in the middle of its row", mid);
    // where a topic with a long name and a kind of problem share a line, the topic gives way (the mark at the end once covered the last letters of "Fix the bug")
    await n.go("#arena"); const run = await n.pg.evaluate(async () => { const q = document.querySelector("#af-q"), k = document.querySelector("#af-k"); k.value = "bug"; k.dispatchEvent(new Event("change", { bubbles: true })); q.value = "vehicle"; q.dispatchEvent(new Event("input", { bubbles: true })); await new Promise(r => setTimeout(r, 500));
      return [...document.querySelectorAll("#af-table tr.pr:has(.kind)")].map(r => { const g = document.createRange(); g.selectNodeContents(r.querySelector(".kind")); return Math.round(r.querySelector(".prm").getBoundingClientRect().left - g.getBoundingClientRect().right); }); });
    check(run.length && run.every(x => x >= 4), "the kind of a problem stands clear of the mark at the end of its row", run);
    // a long value in the examples of an exercise ('public, max-age=31536000, immutable') once ran out of its box and off the screen
    await n.go("#c-web.perf"); await n.pg.waitForSelector("#concept .exs"); const box = await n.pg.evaluate(() => [...document.querySelectorAll("#concept .exs")].map(x => { const g = document.createRange(); g.selectNodeContents(x); return Math.round(x.getBoundingClientRect().right - Math.max(...[...g.getClientRects()].map(r => r.right))); }));
    check(box.length && box.every(x => x >= 0), "the values in an exercise's examples stay in their box", box);
    // whatever is too wide, the windows over the page keep the width of the screen, with the button that closes them
    const win = await n.pg.evaluate(async () => { const e = document.createElement("div"), k = document.querySelector("#keys"); e.style.width = "600px"; e.style.height = "9px"; document.querySelector("#concept").append(e); await new Promise(r => setTimeout(r, 300)); k.showModal(); const w = Math.round(k.getBoundingClientRect().right); k.close(); e.remove(); return w; });
    check(win === 360, "a page that is too wide doesn't make the windows over it wider than the screen", win);
    // the Android app takes over the phone's text size, up to 200 %: every font size grows, the lengths stay. Nothing may run off the screen or into its neighbour
    const css = require("fs").readFileSync(require("path").join(__dirname, "../css/site.css"), "utf8").replace(/@font-face\s*{[^}]*}/g, ""), grew = [];
    const grow = k => n.pg.evaluate(t => { const s = document.querySelector("#grown") || document.body.appendChild(document.createElement("style")); s.id = "grown"; s.textContent = t; }, css.replace(/(font(?:-size)?:[^;}]*?)(\d*\.?\d+)px/g, (m, a, x) => a + x * k + "px") + `:root{--tfs:${16.5 * k}px!important}`);
    for (const k of [1.3, 2]) { await grow(k); for (const id of ["home", "course", "atlas", "trends", "coach", "ch-4", "c-dsa.two"]) { await n.go("#" + id); grew.push(...(await n.pg.evaluate(() => { const R = e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); }, v = document.querySelector(".view.on"), out = [], w = document.documentElement.scrollWidth; if (w > 360) out.push("wide " + w);
        const nm = document.querySelector(".brand-t").getBoundingClientRect(), ic = document.querySelector("#find-btn .ic").getBoundingClientRect(); if (nm.right > ic.left) out.push("the name is on the search button");
        const L = [...v.querySelectorAll(".lseg .lsn")].map(R); L.forEach((r, i) => { if (i && r.left < L[i - 1].right + 1) out.push("step " + i); }); for (const b of v.querySelectorAll("#coach-modes b,.cnav .btn>span")) if (R(b).right > b.closest("button,a").getBoundingClientRect().right + 1) out.push(b.textContent); return out; })).map(x => k + " " + id + ": " + x)); } }
    check(!grew.length, "with the largest text of a phone nothing runs off the screen or into its neighbour", grew); await n.ctx.close();

    // a finger is about 44 px wide: how far above and below its middle does each thing to press answer? (Links in a sentence and names in a row that is pressed as a whole may be lower)
    const f = await open("phone", "#home", null, ["dsa.two", "dsa.ll"]), low = [];
    const LOW = `(() => { const root = document.querySelector("dialog[open]") || document, S = "a[href],button,summary,input,select,textarea,label.tick"; return [...root.querySelectorAll(S)].filter(e => !e.disabled && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" && !e.closest("tr.pr,.fsrc,[inert]") && !e.matches("label input") && !(getComputedStyle(e).display === "inline" && e.closest("p,li,.small,.call,.lede"))).filter(e => {
      e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(), x = r.left + Math.min(r.width / 2, 40), y = r.top + r.height / 2, on = d => { const t = document.elementFromPoint(x, y + d); return !!t && t.closest(S) === e; }; let n = 1;
      for (const k of [-1, 1]) for (let d = 1; d < 40 && on(d * k); d++) n++; return on(0) && n < 43; }).map(e => (e.id || e.className || e.tagName) + ": " + (e.getAttribute("aria-label") || e.textContent).trim().slice(0, 24)); })()`;
    if (await f.pg.evaluate(() => matchMedia("(pointer:coarse)").matches)) {
      for (const id of ["home", "course", "tracker", "arena", "drill", "coach", "mock", "trends", "topics", "t-heap", "t-window", "designs", "d-parking", "roadmap", "python", "method", "patterns", "lld", "cheat", "res"]) { await f.go("#" + id); if (id === "arena") await f.pg.click("#af-more"); low.push(...(await f.pg.evaluate(LOW)).map(x => id + " " + x)); }
      for (const [w, how] of [["shortcuts", () => document.querySelector("#keys").showModal()], ["settings", () => OPEN_SETTINGS("learn")]]) { await f.pg.evaluate(how); await f.pg.waitForTimeout(200); low.push(...(await f.pg.evaluate(LOW)).map(x => w + " " + x)); await f.pg.evaluate(() => document.querySelector("dialog[open]").close()); }
    }
    check(!low.length, "on a phone everything to press gives a finger at least 43 px", low.slice(0, 12));
    // the editor's search box comes from CodeMirror. Its words are ours, it fits, a finger finds it, and nothing stands alone in a line
    const seek = async o => { await o.go("#solve-h1"); await o.pg.waitForSelector("#solve .cm-editor", { state: "attached" }); await o.pg.evaluate(() => { document.querySelector('#ws-mob [data-v="code"]').click(); document.querySelector("#ws-find").click(); }); await o.pg.waitForSelector(".cm-search"); return o.pg.evaluate(() => { const s = document.querySelector(".cm-search"), R = [...s.querySelectorAll("input:not([type=checkbox]),button,label")].map(e => [e.textContent, e.getBoundingClientRect()]), rows = {}; for (const [, r] of R) { const y = Math.round((r.top + r.bottom) / 2); rows[y] = (rows[y] || 0) + 1; }
      return { words: R.map(x => x[0]).filter(Boolean).join(), low: Math.min(...R.map(x => x[1].height)), wide: Math.round(Math.max(...R.map(x => x[1].right)) - s.getBoundingClientRect().right), rows: Object.values(rows).join() }; }); };
    const small = await seek(f);
    // examples: "Input" stands beside the first line of its value, however long that is, and a wide table moves by itself, with a shade where it goes on
    await f.go("#c-behav.star"); await f.pg.waitForSelector(".view.on .exl > span", { state: "attached" }); const far = await f.pg.evaluate(() => { const top = n => { const r = document.createRange(); r.selectNodeContents(n); return r.getClientRects()[0].top; }; return [...document.querySelectorAll(".view.on .exl > span")].map(l => Math.round(top(l.nextElementSibling) - top(l))); });
    await f.go("#c-db.joins"); await f.pg.waitForSelector(".view.on .sqx table", { state: "attached" }); const tabs = await f.pg.evaluate(() => { const over = e => e.scrollWidth > e.clientWidth + 1; return [[...document.querySelectorAll(".view.on .sqx, .view.on .sqx figure")].filter(over).length, [...document.querySelectorAll(".view.on .sqx table")].filter(t => over(t) && getComputedStyle(t).overflowX === "auto" && /gradient/.test(getComputedStyle(t).backgroundImage)).length]; });
    check(far.length > 5 && far.every(x => Math.abs(x) < 5) && tabs[0] === 0 && tabs[1] > 0, "on a phone an example's labels stand beside the first line, and a wide table shows that it goes on", [far, tabs]);
    await f.go("#d-parking"); const outl = await f.pg.evaluate(() => [...document.querySelectorAll("#d-parking .outl>span:not(.c2)")].map(e => { const r = document.createRange(); r.selectNodeContents(e); const L = [...r.getClientRects()]; return L.length > 1 && Math.round(Math.min(...L.slice(1).map(x => x.left)) - L[0].left); }).filter(x => x !== false));
    check(outl.length > 3 && outl.every(x => x > 20), "in a class outline only the classes begin at the left, the rest of a long line stands one step in", outl);
    // a finger has no tooltip: in the menu and in the contents every name can be read to its end
    await f.go("#ch-24"); const lost = []; for (const w of ["side", "toc"]) { await f.pg.evaluate(w => { if (w === "toc") drawToc(); DRAWER.open(w); }, w); await f.pg.waitForTimeout(600);
      lost.push(await f.pg.evaluate(w => { const L = [...document.querySelectorAll(w === "toc" ? "#toc-list .tocl>span:first-child, .tocnext b" : "#side .nm, .sbgo b")].filter(e => e.getClientRects().length); return [L.length, L.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)]; }, w)); await f.pg.evaluate(() => DRAWER.close()); await f.pg.waitForTimeout(500); }
    check(lost.every(([n, L]) => n > 15 && !L.length), "on a phone no name in the menu or the contents is cut off", lost);
    // the next lesson is offered once: "Up next" in the pinned contents steps back while the page shows its own button to it
    const nx = await open("desk", "#course", {}, ["dsa.two"]), offer = [], say = () => nx.pg.evaluate(() => { const a = document.querySelector(".tocnext"), b = [...document.querySelectorAll(".view.on a.btn")].find(x => x.getAttribute("href") === a.getAttribute("href")), r = b && b.getBoundingClientRect(); return getComputedStyle(a).visibility + (r && r.bottom > 60 && r.top < innerHeight ? " with" : " without"); });
    await nx.pg.setViewportSize({ width: 1440, height: 900 });
    for (const h of ["course", "ch-4"]) { await nx.go("#" + h); offer.push(await say()); await nx.pg.evaluate(() => window.scrollTo(0, 900)); await nx.pg.waitForTimeout(250); offer.push(await say()); }
    await nx.pg.evaluate(() => window.scrollTo(0, 0)); await nx.pg.waitForTimeout(250); offer.push(await say()); await nx.pg.click(".tocpin"); await nx.pg.waitForTimeout(300); await nx.pg.evaluate(() => DRAWER.open("toc")); await nx.pg.waitForTimeout(400); offer.push(await say());
    check(offer.join() === "hidden with,visible without,hidden with,visible without,hidden with,visible with", "the pinned contents offer the next lesson only while the page's own button to it is out of sight", offer); await nx.ctx.close();
    const pc = await open("desk", "#home"), big = await seek(pc), W = "Next,Previous,Select all,Match case,Regex,Whole words,Replace,Replace all,×";
    // pinned beside the text of a tablet the contents are narrower: the number of the next lesson doesn't give way to its name
    await f.pg.setViewportSize({ width: 1180, height: 820 }); await f.go("#c-dsa.ll"); await f.pg.evaluate(() => { drawToc(); DRAWER.open("toc"); document.querySelector(".tocpin").click(); }); await f.pg.waitForTimeout(600);
    const tno = await f.pg.evaluate(() => { const b = document.querySelector(".tocnext b"), at = n => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect(); }; return [document.body.classList.contains("toc-pinned"), Math.round(at(b.lastChild).left - at(b.firstChild).right)]; });
    check(tno[0] && tno[1] >= 3, "in pinned contents the number of the next lesson keeps clear of its name", tno);
    await f.pg.evaluate(() => FOCUS.set(true)); await f.pg.waitForTimeout(500); const fx = await f.pg.evaluate(() => { const b = document.querySelector("#focus-x"), r = b.getBoundingClientRect(); return [Math.min(r.width, r.height), b.innerText.trim()]; }); await f.pg.evaluate(() => FOCUS.set(false)); await f.pg.waitForTimeout(500);
    check(fx[0] >= 44 && !fx[1], "on a tablet the way out of the focus mode has room for a finger, and no name of a key", fx);
    // a touch screen keeps "hover" on what was tapped last: it must not look as if it were chosen (--rowhov is the colour of a row in the contents)
    if (await f.pg.evaluate(() => matchMedia("(hover:none)").matches)) { await f.pg.evaluate(() => OPEN_SETTINGS("learn")); const row = f.pg.locator("#settings .srow.sw:visible").first(); await row.tap(); await f.pg.waitForTimeout(400);
      const tint = await row.evaluate(e => [e.matches(":hover"), getComputedStyle(e).backgroundColor, getComputedStyle(e).getPropertyValue("--rowhov")]); await row.tap(); await f.pg.evaluate(() => document.querySelector("#settings").close());
      check(tint.join() === "true,rgba(0, 0, 0, 0),transparent", "what was tapped doesn't stay grey: a setting, a row of the contents", tint);
      await f.go("#c-dsa.ll"); const step = f.pg.locator(".view.on .lbar a.lseg").nth(1); await step.tap(); await f.pg.waitForFunction(() => document.querySelectorAll(".view.on .lbar a.lseg")[1].classList.contains("on"), null, { timeout: 8000 }).catch(() => {}); await f.pg.waitForTimeout(500); await step.hover();   // the page went on under the finger: the browser takes the step for pointed at only if it is still there
      const dark = await step.evaluate(e => { const c = x => getComputedStyle(x).color, on = c(e); e.classList.remove("on"); const r = [e.matches(":hover"), c(e) === on, c(e) === c([...e.parentNode.querySelectorAll(".lseg")].pop())]; e.classList.add("on"); return r; });
      check(dark.join() === "true,false,true", "a step of a lesson that was tapped is dark only as long as it is the current one", dark); }
    // there the page is as narrow as a phone's in a wide window: the levels of the tech map, a domain's head, the cards and the cheat sheet go by the page
    const slim = [], tall = s => { const h = document.querySelector(s); return h.offsetHeight / parseFloat(getComputedStyle(h).lineHeight) > 2.2; }; await f.pg.evaluate(() => { const was = chState; chState = ch => ({ ...was(ch), done: true }); });
    for (const [id, how, s] of [["ch-1", tall, "#chapter .chdone h2"], ["atlas", () => [...document.querySelectorAll(".lvlegend b")].filter(e => e.scrollWidth > e.clientWidth).length], ["dom-dsa", tall, "#domain h1"],
      ["topics", () => [...document.querySelectorAll("#topics .tcf span")].filter(e => e.offsetHeight > 26).length], ["cheat", () => document.querySelector("#cheat pre").offsetWidth < 400]]) { await f.go("#" + id); slim.push(id + " " + await f.pg.evaluate(how, s)); }
    check(slim.join() === "ch-1 false,atlas 0,dom-dsa false,topics 0,cheat false", "beside the menu and pinned contents no word is cut and no short line breaks", slim);
    // opened and closed again with a finger, a button and a fold look as before. And the tip over a picture keeps clear of its edges
    await f.pg.setViewportSize({ width: 390, height: 844 }); if (await f.pg.evaluate(() => matchMedia("(hover:none)").matches)) {
      await f.go("#c-dsa.bsearch"); await f.pg.waitForSelector("#concept .pz[data-play]"); await f.pg.evaluate(() => { mountLater(); document.querySelector("#concept .pz [data-p=open]").click(); const s = document.querySelector("#concept .pz [data-p=start]"); if (s && s.getClientRects().length) s.click(); }); await f.pg.waitForTimeout(300);
      const twice = async (q, how) => { const e = f.pg.locator(q).first(); await e.scrollIntoViewIfNeeded(); await f.pg.waitForTimeout(250); const a = await e.evaluate(how); await e.tap(); await f.pg.waitForTimeout(350); await e.tap(); await f.pg.waitForTimeout(450); return a === await e.evaluate(how); };
      const same = [await twice(".pz-ctl [data-p=more]", e => getComputedStyle(e).backgroundColor + getComputedStyle(e).color)];
      await f.pg.locator("#concept .pz-pic").tap({ position: { x: 6, y: 6 } }); await f.pg.waitForTimeout(150); const tip = await f.pg.evaluate(() => { const t = document.querySelector("#concept .pz-tip"); if (!t || !t.getClientRects().length) return null; const r = t.getBoundingClientRect(), p = t.parentNode.getBoundingClientRect(); return [Math.round(r.left - p.left), Math.round(p.right - r.right)]; });
      await f.go("#course"); same.push(await twice(".shkey summary", e => getComputedStyle(e.querySelector("b")).color));
      check(same.join() === "true,true", "a button under a picture and a fold that were tapped twice look as before", same); check(tip === null || tip.every(x => x >= 8), "the tip over a picture keeps clear of its edges", tip); }
    // enlarged to 400 per cent a window has 320 x 256 px left: the name of the next lesson is whole, there is room for the list, and every word stands inside its button
    await f.pg.setViewportSize({ width: 320, height: 256 }); await f.go("#c-dsa.bsearch"); await f.pg.evaluate(() => { drawToc(); DRAWER.open("toc"); }); await f.pg.waitForTimeout(500);
    const mini = await f.pg.evaluate(() => { const b = document.querySelector(".tocnext b"), t = document.querySelector("#toc").getBoundingClientRect(), r = b.getBoundingClientRect(), l = document.querySelector("#toc-list").parentNode.getBoundingClientRect(); return [b.scrollWidth <= b.clientWidth + 1 && r.bottom <= t.bottom + 1, Math.round(l.height)]; }); await f.pg.evaluate(() => DRAWER.close());
    await f.go("#solve-h1"); await f.pg.waitForTimeout(300); mini.push(await f.pg.evaluate(() => [...document.querySelectorAll("#ws-mob button")].filter(b => { const r = document.createRange(); r.selectNodeContents(b); const t = r.getBoundingClientRect(), o = b.getBoundingClientRect(); return t.left < o.left + 2 || t.right > o.right - 2; }).map(b => b.textContent.trim()).join()));
    check(mini[0] && mini[1] >= 40 && mini[2] === "", "enlarged to 400 per cent the contents have room, and Problem, Code and Tests stand inside their buttons", mini);
    // the tracker's small facts on two lines: the second one begins under the first, and its divider is outside the part that shows
    await f.pg.setViewportSize({ width: 640, height: 800 }); await f.go("#tracker"); const facts = await f.pg.evaluate(() => { const x = document.querySelector("#tracker h1").getBoundingClientRect().left, b = document.querySelector("#tracker .tmore"), L = [...b.children].map(e => e.getBoundingClientRect()); return [new Set(L.map(r => Math.round(r.top))).size, L.filter((r, i) => !i || r.top > L[i - 1].top + 4).map(r => Math.round(r.left + 17 - x)).join(), getComputedStyle(b).clipPath]; });
    check(facts.join("|") === "2|0,0|inset(0px 0px 0px 17px)", "a line of small facts never begins with a divider", facts); await f.ctx.close();
    check(small.words === W && big.words === W && small.low >= 43 && small.wide <= 0 && big.wide <= 0 && small.rows === "4,3,4" && big.rows === "4,3,4", "the editor's search box: plain words, three full lines, and all of it within reach", [small, big]);
    const nums = await pc.pg.evaluate(async () => { PB.slice(0, 1200).forEach(p => { solved[p.id] = 1; }); drawHeader(); const out = [];
      for (const h of ["home", "course", "tracker", "arena", "roadmap"]) { location.hash = h; await new Promise(r => setTimeout(r, 400)); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let t; t = w.nextNode();) if (t.parentElement.getClientRects().length && /(^|[^\d.,])\d{4,}/.test(t.data) && !/\b20\d\d\b/.test(t.data)) out.push(h + ": " + t.data.trim()); }
      return [document.querySelector("#hc-solved").textContent.trim(), out]; });
    check(/^1,200 \/ 2,\d+ solved$/.test(nums[0]) && !nums[1].length, "from a thousand on every number has its comma, on every page", nums);
    // the mouse on the number in the bar, and on a page among the search's rows: neither is a link in a text. And Compact never gives a title more room
    const line = e => getComputedStyle(e).textDecorationLine, und = []; await pc.go("#course"); await pc.pg.hover("#hc-solved"); und.push(await pc.pg.locator("#hc-solved").evaluate(line)); await pc.pg.keyboard.press("Control+k"); await pc.pg.waitForSelector("#find[open] .frow"); await pc.pg.keyboard.type("drill"); await pc.pg.waitForTimeout(400); const fr = pc.pg.locator("#find .frow").first(); await fr.hover(); und.push(await fr.evaluate(line)); await pc.pg.keyboard.press("Escape");
    check(und.join() === "none,none", "the solved number in the bar and the rows of the search aren't underlined under the mouse", und);
    const room = []; for (const d of ["comfy", "compact"]) { await pc.pg.evaluate(d => { SET.density = d; saveSettings(); }, d); const L = []; for (const h of ["course", "atlas", "home", "ch-4", "tracker"]) { await pc.go("#" + h); L.push(...await pc.pg.evaluate(() => [...document.querySelectorAll(".view.on h1, .view.on h2")].filter(e => e.getClientRects().length).map(e => { const c = getComputedStyle(e); return parseFloat(c.marginTop) + parseFloat(c.marginBottom); }))); } room.push(L); }
    check(room[0].length > 8 && room[0].length === room[1].length && room[1].every((x, i) => x <= room[0][i]), "in Compact no title has more room around it than otherwise", room.map(x => x.join())); await pc.ctx.close();
    // a browser from before dvh (Chrome 107, Safari 15.3) drops what has it: a problem's buttons, the menu, the contents and the search still end inside the window
    const oldCss = require("fs").readFileSync(require("path").join(__dirname, "../css/site.css"), "utf8").replace(/@supports not \(height:100dvh\)\{((?:[^{}]*\{[^{}]*\})+)\}/g, "$1").replace(/(^|[{;])\s*[-a-z]+:[^;{}]*dvh[^;{}]*(?=[;}])/gm, "$1"), ends = [];
    for (const [kind, size] of [["phone", { width: 360, height: 640 }], ["desk", { width: 1440, height: 700 }]]) { const o = await open(kind, "#course"); await o.pg.setViewportSize(size); await o.pg.evaluate(css => { const s = document.createElement("style"); s.textContent = css; document.querySelector('link[href*="site.css"]').replaceWith(s); }, oldCss);
      await o.go("#solve-h1"); await o.pg.waitForTimeout(300); const end = q => o.pg.evaluate(q => { const e = document.querySelector(q), r = e && e.getBoundingClientRect(); return !!r && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight + 1; }, q); ends.push(await end("#ws-sub")); await o.pg.keyboard.press("Control+k"); await o.pg.waitForSelector("#find[open] .frow"); ends.push(await end("#find")); await o.pg.keyboard.press("Escape");
      if (kind === "desk") { await o.go("#c-dsa.bsearch"); await o.pg.waitForTimeout(300); ends.push(await end("#side"), await end("#toc")); } await o.ctx.close(); }
    check(ends.length === 6 && ends.every(Boolean), "in a browser that doesn't know dvh nothing that is needed ends below the window", ends);
  }

  if (mine("Guided lessons: one level at a time, on a line of steps"))
  {
    const { ctx, pg, go, saved } = await open("desk", "#t-arrays", { anim: "full" });
    const st = () => pg.evaluate(() => { const v = document.querySelector("#t-arrays"), q = s => v.querySelector(s), top = e => Math.round(e.getBoundingClientRect().top), a = document.activeElement, cur = q(".lvl.cur"), end = cur.querySelector(".lvend");
      return { shown: [...v.querySelectorAll(".lvl")].filter(x => x.offsetHeight).map(x => x.dataset.lv).join(), now: [...v.querySelectorAll('.lrail [aria-current="step"]')].map(x => x.dataset.goto).join(), says: [...v.querySelectorAll(".lrail a")].map(x => x.getAttribute("aria-label")), onHead: a === cur.querySelector("h2"),
        gap: top(cur.querySelector("h2")) - Math.round(q(".lrail").getBoundingClientRect().bottom), h2: top(cur.querySelector("h2")), end: end && [end.querySelector(".lvst").textContent, end.querySelector(".btn").textContent.trim(), end.querySelector(".btn").classList.contains("go")], y: Math.round(scrollY), fin: !q(".lfin").hidden }; });
    const a = await st(), vids = await pg.evaluate(() => { const d = document.querySelector("#t-arrays .vfold"); return [!!d && !d.open, d && d.querySelectorAll(".vcard").length]; });
    check(a.shown === "0" && a.now === "0" && a.says.length === 5 && a.says[1] === "Level 1: Remember" && a.end[1] === "Next: Remember" && a.end[2] && vids[0] && vids[1] > 0, "a new learner starts with level 0 alone, the videos wait in one row above it", [a, vids]);
    await pg.focus('#t-arrays .lrail [data-goto="1"]'); await pg.keyboard.press("Enter"); await pg.waitForTimeout(700); const b = await st();
    check(b.shown === "1" && b.now === "1" && b.onHead && b.gap > 0 && b.says[0] === "Level 0: Like you're 5, done" && b.end.join() === "7 problems left in this level,Next: Count & group,false", "a step of the line opens its level, the keyboard stands on its heading, and level 0 has its tick", b);
    await pg.locator("#t-arrays .lvl.cur .lvend .btn").click(); await pg.waitForTimeout(700); const c = await st();
    check(c.shown === "2" && c.onHead && c.gap > 0 && c.h2 < 260, "Next at the end of a level starts the next one at its heading, clear of the line of steps", c);

    // to a problem and back: the same level, the same place, the row marked, and a new tick draws itself
    await pg.click('#t-arrays .lrail [data-goto="1"]'); const row = pg.locator('#t-arrays [data-open="la1"]'); await row.scrollIntoViewIfNeeded(); await pg.waitForTimeout(500); const y0 = (await st()).y;
    await row.click(); await pg.waitForTimeout(700); await pg.evaluate(() => { solved.la1 = 1; store.set("solved", solved); }); await pg.goBack(); await pg.waitForTimeout(900); const d = await st();
    const r1 = await row.evaluate(e => [e.classList.contains("from"), e.classList.contains("fresh"), !!e.querySelector(".smk.ok svg"), e.closest(".lpractice").querySelector(".pscount").textContent]);
    check(d.shown === "1" && Math.abs(d.y - y0) < 3 && r1[0] && r1[1] && r1[2] && r1[3] === "1 of 7 solved" && d.end[0] === "6 problems left in this level", "back from a problem: the same level and place, the row marked with its new tick", [y0, d, r1]);
    await pg.evaluate(() => { for (const p of document.querySelectorAll('#t-arrays [data-lv="1"] .pitem')) solved[p.dataset.open] = 1; document.querySelector("#t-arrays")._onShow(); }); const e = await st();
    check(e.says[1] === "Level 1: Remember, done" && e.end.join() === "Level 1 done,Next: Count & group,true" && await pg.locator('#t-arrays .lrail [data-goto="1"] .tickin').count() === 1 && !e.fin, "with its last problem solved a level gets its tick, and Next is the filled button", e);
    // every problem of the lesson: the leaves join, once
    await pg.click('#t-arrays .lrail [data-goto="4"]'); await pg.evaluate(() => { for (const p of document.querySelectorAll("#t-arrays .pitem")) solved[p.dataset.open] = 1; store.set("solved", solved); document.querySelector("#t-arrays")._onShow(); });
    const f = [await st(), await pg.locator("#t-arrays .lfin .lgo.join").count()]; await pg.locator("#t-arrays .lfin").scrollIntoViewIfNeeded(); await pg.waitForTimeout(300); f.push(await pg.locator("#t-arrays .lfin .lgo.join").count(), await pg.textContent("#t-arrays .lfin"));
    check(f[0].fin && f[1] === 0 && f[2] === 1 && /All 25 problems/.test(f[3]), "the whole lesson solved: the leaves join when you see it", f);
    check(await pg.evaluate(() => { const n = document.querySelector("#t-arrays [data-done] .next"); return n.getAttribute("href") === "#t-strings" && document.querySelectorAll('#t-arrays a.btn[href^="#t-strings"]').length === 1; }), "the end of the lesson has one way on");
    // a lesson that is opened for the first time is fetched, and its title is drawn a second time
    await go("#topics"); await pg.focus('#topics a[href="#t-window"]'); await pg.keyboard.press("Enter"); await pg.waitForSelector("#t-window .lesson", { timeout: 15000 }); await pg.waitForTimeout(200);
    const on = await pg.evaluate(() => [document.activeElement.tagName, document.activeElement.textContent]); check(on.join() === "H1,Sliding window", "the keyboard stands on the title of a lesson that had to be fetched first", on);
    const m = await open("desk", "#t-arrays", null, null, await saved()), g = await m.pg.evaluate(() => { const v = document.querySelector("#t-arrays"); return [v.querySelector(".lvl.cur").dataset.lv, v.querySelector(".lfin").hidden, v.querySelectorAll(".lgo.join").length]; });
    check(g.join() === "4,false,0", "the next visit opens the level you were at, and the finish is quiet", g); await m.ctx.close();

    // ask yourself, and the pictures that move step by step
    await go("#t-window"); await pg.click('#t-window .lrail [data-goto="2"]'); await pg.click("#t-window .lvl.cur [data-ask]");
    check(await pg.evaluate(() => document.activeElement.matches("#t-window .lvl.cur .askans") && document.activeElement.offsetHeight > 0), "Show me puts the keyboard on the answer");
    const vz = pg.locator("#t-window .lvl.cur .viz"); await vz.scrollIntoViewIfNeeded(); await pg.waitForTimeout(600); await vz.focus();
    const at = () => vz.evaluate(e => ({ n: +e.querySelector(".vstep").textContent.match(/\d+/)[0], h: e.offsetHeight, dots: e.querySelectorAll(".vdots .ok,.vdots .on").length, off: [...e.querySelectorAll("button:disabled")].map(b => b.dataset.v).join(), in: e.contains(document.activeElement) })), S = [await at()];
    for (let k = 0; k < 5; k++) { await pg.keyboard.press("ArrowRight"); S.push(await at()); }
    check(S.every((s, i) => s.n === i + 1 && s.dots === i + 1 && s.h === S[0].h) && S[0].off === "prev,first" && S[5].off === "next", "the arrow keys go through the steps, a leaf fills for each, and the card keeps its height", S);
    await vz.locator('[data-v="first"]').click(); const v1 = await at(); check(v1.n === 1 && v1.in, "Start over goes back to the first step and keeps the keyboard", v1); await ctx.close();

    // every level of all six lessons on a small phone: nothing wider than the page, the steps easy to press
    const n = await open("phone", "#t-warm"), wide = [], low = []; let levels = 0;
    for (const id of ["warm", "arrays", "strings", "two", "window", "stack"]) { await n.go("#t-" + id); for (const lv of await n.pg.$$eval(`#t-${id} .lrail a`, L => L.map(x => x.dataset.goto))) { await n.pg.click(`#t-${id} .lrail [data-goto="${lv}"]`); await n.pg.waitForTimeout(60); levels++;
      const r = await n.pg.evaluate(id => { const L = document.querySelector(`#t-${id} .lrail`), on = L.querySelector("a.on>span").getBoundingClientRect(), nx = L.querySelector("a.on+a"); return [document.documentElement.scrollWidth - innerWidth, Math.min(...[...L.querySelectorAll("a")].map(a => a.offsetHeight)), on.width > 20 && (!nx || on.right <= nx.getBoundingClientRect().left)]; }, id);
      if (r[0] > 0) wide.push([id, lv, r[0]]); if (r[1] < 44 || !r[2]) low.push([id, lv, r]); } }
    const two = await n.pg.evaluate(() => { const I = [...document.querySelectorAll("[id]")].map(e => e.id); return I.filter((x, i) => I.indexOf(x) < i); }); check(!two.length, "with all six open, no two things of the app have the same name (id)", two);
    check(!wide.length && levels === 28, "none of the 28 levels of the six lessons is wider than a phone", [levels, wide]); check(!low.length, "the steps are 44 px high, and the name of the current one has room", low); await n.ctx.close();

    // its text is fetched when the page opens for the first time. Without a connection it says so, and can be tried again
    if (name === "chromium") {
      const k = await open("desk", "#topics"), got = []; let off = true; await k.pg.route(/content\/learn\//, r => { got.push(r.request().url().split("/").pop()); return off ? r.abort() : r.continue(); });
      const w = () => k.pg.evaluate(() => { const v = document.querySelector("#t-two"), e = v.querySelector(".lwait"); return [v.querySelectorAll(".lvl").length, e ? e.innerText.replace(/\s+/g, " ") : "", v.querySelectorAll(".lwait button").length]; });
      const about = sel => k.pg.evaluate(sel => document.querySelector(sel).textContent.match(/about \d+ h/)[0], sel), card = '#topics .tcard[href="#t-two"]', h1 = await about(card);
      await k.go("#t-two"); const w1 = await w(); off = false; await k.pg.click("#t-two .lwait button"); await k.pg.waitForTimeout(500); const w2 = await w(), ed = await k.pg.evaluate(() => [...document.querySelectorAll("#t-two .ltry .scratch")].map(e => !!e.querySelector("textarea,.cm-editor"))); await k.go("#topics"); const h2 = await about(card); await k.go("#t-two"); const h3 = await about("#t-two .pmeta");
      check(!w1[0] && /couldn't be loaded/.test(w1[1]) && w1[2] === 1 && w2[0] === 5 && !w2[1] && got.join() === "two.js,two.js", "a lesson is fetched when it is opened, once; offline it says so and can be tried again", [w1, w2, got]);
      check(ed.length > 0 && ed.every(Boolean), "and its editors are there on the first visit", ed);
      check(h1 === h2 && h2 === h3, "its card says the same hours before and after, and so does its page", [h1, h2, h3]); await k.ctx.close();
      // on a slow connection: the keyboard keeps its place while the page is drawn again and again, an impatient second press does no harm
      const z = await open("desk", "#topics"), foc = () => z.pg.evaluate(() => document.activeElement.tagName), F = []; let ms = 0; await z.pg.route(/content\/learn\//, async r => { if (!ms) return r.abort(); await new Promise(f => setTimeout(f, ms)); r.continue().catch(() => {}); });
      await z.pg.focus('#topics a[href="#t-stack"]'); await z.pg.keyboard.press("Enter"); await z.pg.waitForSelector("#t-stack .lwait button"); F.push(await foc()); ms = 500; await z.pg.focus("#t-stack .lwait button"); await z.pg.keyboard.press("Enter"); await z.pg.keyboard.press("Enter"); await z.pg.waitForTimeout(300); F.push(await foc()); await z.there(); F.push(await foc());
      await z.pg.click("#t-stack .lvl.cur .lvend .btn"); await z.pg.evaluate(() => { window.N = 0; const o = lvGo; lvGo = (...a) => { N++; o(...a); }; }); await z.pg.click('#t-stack .lrail [data-goto="2"]'); F.push(await z.pg.evaluate(() => N)); check(F.join() === "H1,H1,H1,1", "the keyboard stays on its heading when the text comes late, and Try again can be pressed twice", F);
      // it arrives when you're already on a problem that you opened from a list: that list still marks where you were
      ms = 2500; await z.pg.evaluate(() => { location.hash = "t-window"; }); await z.pg.waitForTimeout(100); await z.go("#arena"); await z.pg.click("#af-table tr.pr:nth-child(3) .pt"); const early = await z.pg.locator("#t-window .lvl").count() === 0; await z.pg.waitForFunction(() => document.querySelector("#t-window .lvl")); await z.pg.goBack(); await z.pg.waitForTimeout(400); check(early && await z.pg.locator("#af-table tr.pr.seen").count() === 1, "a lesson that arrives late doesn't take the mark from the list you come back to"); await z.ctx.close();
    }
  }

  if (mine("The interactive parts: one thing leads, and a leaf for each step"))
  {
    for (const size of ["desk", "phone"]) {
      const { ctx, pg } = await open(size, "#c-dsa.ll"); await pg.waitForSelector(".view.on .pz [data-p=open]"); const box = pg.locator(".view.on .pz").first(); await box.locator("[data-p=open]").click();
      // the stage, what is filled (the way on), where the leaves are, and what the end says
      const st = () => box.evaluate(z => { const q = s => z.querySelector(s), on = e => !!e && !!e.getClientRects().length, m = z.appendChild(document.createElement("i")); m.style.background = "var(--ac)"; const ac = getComputedStyle(m).backgroundColor; m.remove();
        const fill = [...z.querySelectorAll(".pz-box button:not(.pz-bar *)")].filter(b => on(b) && getComputedStyle(b).backgroundColor === ac).map(b => b.dataset.p), d = q(".pz-dots"), D = d.getBoundingClientRect(), B = d.firstChild.getBoundingClientRect(), S = q(".pz-pic").getBoundingClientRect(), T = q(".pz-say").getBoundingClientRect(), [n, of] = (q(".pz-n0").textContent.match(/\d+/g) || [0, 0]).map(Number);
        return { stage: +q(".pz-bar .on").dataset.st + 1, fill, n, of, leaf: on(d) ? [Math.round((B.left - D.left) / D.width * of) + 1, +d.style.getPropertyValue("--of")] : 0, clear: D.top >= S.bottom && (D.bottom <= T.top + 1 || T.right <= S.left) && D.left >= S.left && D.right <= S.right + 1, ask: !!q("[data-o]"), mark: on(q(".pz-ask p>.ic")), end: on(q(".pz-end")), eq: z.querySelectorAll("[data-eq]").length }; });
      const settle = async () => { if (size === "desk") await pg.mouse.move(2, 2); await pg.waitForTimeout(260); return st(); };   // a button under the mouse has another colour, and a change takes a moment
      const c = await settle(); check(c.stage === 1 && c.fill.join() === "start", `${size}: before the demonstration one button leads: Start watching`, c);
      await box.locator("[data-p=start]").click(); const a = await settle(); check(a.fill.join() === "next" && a.leaf.join() === "1," + a.of && a.clear, `${size}: Next leads, and there is a leaf for each step under the picture`, a);
      const walk = async () => { const L = []; let q = null, ans = null, end = null; for (let k = 0; k < 40 && !end; k++) { const x = await st(); L.push(x); if (x.end) { end = await settle(); break; } if (x.ask) { q = q || await settle(); await box.locator("[data-o]").first().click(); ans = ans || await settle(); } else await box.locator("[data-p=next]").click(); } return { L, q, ans, end }; };
      const w = await walk(); check(w.L.every(x => x.leaf[0] === x.n && x.leaf[1] === x.of && x.clear), `${size}: the leaf goes along with every step`, w.L.filter(x => x.leaf[0] !== x.n || !x.clear));
      check(!w.q && w.end && w.end.fill.join() === "on", `${size}: the demonstration asks nothing, and at its end Your turn leads`, [w.q, w.end]);
      await box.locator("[data-p=on]").click(); const t = await walk(); check(t.L[0].stage === 2 && t.q && !t.q.fill.length && t.ans.fill.join() === "next" && t.ans.mark, `${size}: in Your turn nothing else is filled while a question is open; the answer has its mark, and Next leads again`, [t.L[0], t.q, t.ans]);
      await box.locator("[data-eq]").first().click(); const e = await settle(); check(t.end && (!t.end.fill.length || size === "phone" && t.end.fill.join() === "on") && t.end.eq > 1 && e.fill.join() === "on", `${size}: at the end the question leads (on a phone a button brings it into sight), then the way to Change it`, [t.end, e]); await ctx.close();
    }
  }

  if (mine("Animations: everything, only fades, or nothing"))
  {
    // what moves right after each action. A fade changes opacity or a colour; anything else is a movement
    const MOVES = `(() => { const F = /^(opacity|color|fill|stroke|background-?color|border-?\\w*-?color|outline-?color|text-?decoration-?color|box-?shadow|(content-?)?visibility|display|overlay|offset|computedOffset|easing|composite)$/i, out = [];
      for (const a of document.getAnimations()) { const e = a.effect, t = e && e.target; if (!t || !e.getComputedTiming().duration) continue;   // without a duration it changes at once
 const K = e.getKeyframes(), P = new Set(K.flatMap(k => Object.keys(k)).filter(p => new Set(K.map(k => String(k[p]))).size > 1)); const T = a.transitionProperty;   // Chromium shows a fold that grows as "0px to 0px": there the name of the property has to do
 out.push([a.animationName || T || "js", [...P].filter(p => !F.test(p)).join("+") || (T && !F.test(T) ? T : ""), (t.className.baseVal ?? t.className) || t.tagName].join("|")); } return out; })()`;
    const ACTS = [["#arena", "#sb-toggle", "the menu goes"], ["#arena", "#sb-toggle", "the menu comes back"], ["#arena", "#side summary", "a part of the menu"], ["#arena", "#set-btn", "Settings"], ["#arena", "#settings .stab:not([hidden]) .swi button", "a switch"], ["#arena", "#settings .setx", "Settings close"], ["#arena", "#af-more", "Filters"], ["#arena", "#af-d button:nth-child(3)", "a filter"], ["#drill", "#fc-show", "Show the answer"], ["#drill", ".rate button:nth-child(3)", "a rating"], ["#coach", "#coach-modes button:nth-child(2)", "another interview"], ["#mock", "#mk-go", "the clock"], ["#lld", "#lld summary", "a fold"],
      ["#t-arrays", '#t-arrays .lrail [data-goto="1"]', "a level"], ["#t-arrays", "#t-arrays .lvl.cur [data-opt]", "a quiz"], ["#t-window", '#t-window .lrail [data-goto="2"]', "the next level"], ["#t-window", "#t-window .lvl.cur [data-ask]", "a thought"], ["#t-window", "#t-window .lvl.cur .viz [data-v=next]", "a step of a drawing"], ["#c-dsa.ll", ".view.on [data-p=open]", "the window of a picture"], ["#c-dsa.ll", ".view.on [data-p=start]", "Start"], ["#c-dsa.ll", ".view.on [data-p=next]", "Next"], ["#c-dsa.ll", '.view.on [data-st="1"]', "the next stage"], ["#c-dsa.ll", ".view.on [data-o]", "an answer"], ["#c-dsa.ll", ".view.on [data-p=more]", "the panel beside it"], ["#c-dsa.ll", ".view.on [data-sec=think]", "a tab of the panel"], ["#c-dsa.ll", ".view.on [data-p=close]", "back to the lesson"],
      ["#c-dsa.ll", ".view.on .lmark", "a tick"], ["#c-dsa.ll", "#recall1 [data-rc]", "the summary"], ["#c-dsa.ll", "#toc-btn", "the contents"], ["#c-dsa.ll", "#toc-list .toctog", "a part of them"], ["#solve-h1", "#ws-sidebtn", "the chapter's problems"], ["#solve-h1", "#ws-list .plesson:not([open])>summary", "a lesson of that list"], ["#solve-h1", "#ws-ltabs button:nth-child(2)", "another tab"]];
    const seen = {}, byHand = {};
    for (const anim of ["full", "reduced", "off"]) {
      const { ctx, pg, there } = await open("desk", "#arena", { anim }, ["dsa.two", "dsa.bsearch"]); let at = "#arena"; seen[anim] = {};
      for (const [page, sel, what] of ACTS) {
        if (at !== page) { await pg.evaluate(h => { location.hash = h; }, page); await pg.waitForTimeout(60); const first = await pg.evaluate(MOVES); await pg.waitForTimeout(700); await there(); seen[anim][page] = first; at = page; }
        if (what === "an answer") for (let k = 0; k < 20 && !await pg.locator(sel).count(); k++) { await pg.locator(".view.on [data-p=next]").first().evaluate(e => e.click()); await pg.waitForTimeout(40); }   // up to the first question, wherever the lesson has it
        const b = pg.locator(sel).first(); await b.waitFor({ state: "attached", timeout: 8000 }).catch(() => {}); if (!await b.count()) { seen[anim][what] = null; continue; }
        await b.evaluate(e => { e.scrollIntoView({ block: "center" }); e.click(); }); seen[anim][what] = await pg.evaluate(async js => { await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return (0, eval)(js); }, MOVES); await pg.waitForTimeout(450);
      }
      // while something loads
      seen[anim].loading = await pg.evaluate(js => { const d = document.createElement("div"); d.innerHTML = Lgo("busy", 40) + '<span class="spin"></span>'; document.querySelector(".view.on").append(d); const r = (0, eval)(js); d.remove(); return r; }, MOVES);
      // what a script moves by hand: a column that goes, a jump down the page. Where does it stand two pictures later, and where at the end?
      await pg.evaluate(() => { location.hash = "c-dsa.ll"; }); await pg.waitForTimeout(900);
      byHand[anim] = await pg.evaluate(async () => { const soon = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), wait = ms => new Promise(r => setTimeout(r, ms)), W = () => document.querySelector("main.wrap").offsetWidth, w = [W()], y = [scrollY];
        document.querySelector("#sb-toggle").click(); await soon(); w.push(W()); await wait(700); w.push(W()); jumpTo(document.querySelector("#recap")); await soon(); y.push(Math.round(scrollY)); await wait(1200); y.push(Math.round(scrollY)); return { w, y }; });
      // the pages without an action of their own: what moves while they arrive
      for (const page of ["#topics", "#roadmap", "#designs", "#python", "#patterns", "#trends", "#cheat"]) { await pg.evaluate(h => { solved.h1 = 1; location.hash = h; }, page); await pg.waitForTimeout(60); seen[anim][page] = await pg.evaluate(MOVES); }
      byHand[anim].next = await pg.evaluate(() => new Promise(res => { addEventListener("hashchange", () => res(document.querySelector("#concept").getAnimations({ subtree: true }).length), { once: true }); location.hash = "c-dsa.two"; }));   // a lesson in the place of a lesson
      seen[anim].still = await pg.evaluate(() => { const v = document.querySelector(".view.on"); return [...v.querySelectorAll("*")].filter(e => e.getClientRects().length && getComputedStyle(e).opacity === "0" && e.textContent.trim() && !e.matches(".cp,.vh,.pz-sr")).map(e => e.className).slice(0, 5); });
      await ctx.close();
    }
    const all = Object.keys(seen.full), missing = Object.keys(seen).flatMap(a => Object.keys(seen[a]).filter(k => seen[a][k] === null).map(k => a + ": " + k));
    check(!missing.length, "every action of this check exists", missing);
    check(all.filter(k => (seen.full[k] || []).length).length > 14, `Full: things answer with a movement (${all.filter(k => (seen.full[k] || []).length).length} of ${all.length})`, seen.full);
    // left, top and width only for the tint or the line that glides to the choice you press: it is placed by its button. A fold (filters, a card's answer) makes its own room. And the menu's sign fills, which paints 20 px
    const dear = Object.entries(seen.full).flatMap(([k, L]) => (L || []).filter(x => { const [, p, c] = x.split("|"); return p && !/^(transform|strokeDash(offset|array)|clipPath|border\w*Radius)(\+|$)/.test(p) && !/^(seg|lrail|cmodes|lsegs|wtl|fold)\b/.test(c) && x !== "background-size|backgroundSize|ic"; }).map(x => k + ": " + x));
    check(!dear.length && seen.full["a step of a drawing"].some(x => /transform\|vwin/.test(x)), "and only by moving or drawing a line, never by laying out the page again", dear);
    const moved = Object.entries(seen.reduced).flatMap(([k, L]) => (L || []).filter(x => x.split("|")[1]).map(x => k + ": " + x)); check(!moved.length, "Gentle: only fades", moved.slice(0, 12));
    check(["reduced", "off"].every(k => { const { w, y } = byHand[k]; return w[1] === w[2] && w[2] > w[0] && y[1] === y[2] && y[2] > y[0]; }), "and the page itself neither glides nor scrolls there: it is there", byHand);
    check(byHand.full.next && byHand.reduced.next && !byHand.off.next, "the next lesson arrives like any other page: it rises, fades in, or is there", byHand);
    const some = Object.entries(seen.off).flatMap(([k, L]) => (k === "still" ? L : L || []).map(x => k + ": " + x)); check(!some.length, "Off: nothing moves or waits, and nothing is left invisible", some.slice(0, 12));
    // switched off while a bar further down still waits to be seen for its move
    const { ctx, pg } = await open("desk", "#tracker", { anim: "full" }, ["dsa.two", "dsa.bsearch"]), late = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), P = document.getAnimations().filter(a => a.playState === "paused"), T = P.map(a => a.effect.target); SET.anim = "off"; applySettings(); for (const t of T) { t.scrollIntoView({ block: "center" }); await wait(120); } return [P.length > 0, P.filter(a => a.playState !== "finished" && a.playState !== "idle").map(a => a.playState)]; });
    check(late[0] && !late[1].length, "switched off on an open page, what waited further down doesn't move any more", late); await ctx.close();
  }

  if (mine("Compact spacing fits more on the screen, on every page"))
  {
    const PAGES = ["arena", "drill", "coach", "mock", "trends", "topics", "t-heap", "t-window", "designs", "d-parking", "roadmap", "python", "method", "oop", "patterns", "lld", "behav", "cheat", "res"], R = [];
    for (const density of ["comfy", "compact"]) {
      const { ctx, pg, go } = await open("desk", "#home", { density }, ["dsa.two"]), one = {}; R.push(one);
      for (const id of PAGES) { await go("#" + id); one[id] = await pg.evaluate(() => { const v = document.querySelector(".view.on"); return { h: v.offsetHeight, gaps: [...v.querySelectorAll("h1,h2,h3,p,li,.card,.tcard")].filter(e => e.getClientRects().length).map(e => { const s = getComputedStyle(e); return [e.tagName + "." + e.className + " in " + e.parentElement.className, ...["marginTop", "marginBottom", "paddingTop", "paddingLeft"].map(k => parseFloat(s[k]))]; }) }; }); }
      await ctx.close();
    }
    const [A, B] = R, tall = PAGES.filter(id => B[id].h >= A[id].h), loose = PAGES.flatMap(id => A[id].gaps.length !== B[id].gaps.length ? [id + ": not the same parts"] : B[id].gaps.filter((b, i) => b.some((n, k) => k && n > A[id].gaps[i][k] + .6)).map(b => id + ": " + b[0]));
    check(!tall.length, "every page is shorter than with the comfortable spacing", tall.map(id => [id, A[id].h, B[id].h]));
    check(!loose.length, "and no gap in it is wider: a heading stays with its label, a list stays together", [...new Set(loose)].slice(0, 10));
  }

  if (mine("The problem page: what belongs to one problem stays with it, and no page stays behind in memory"))
  {
    const { ctx, pg, go } = await open("desk", "#c-dsa.bsearch"), P = await pg.evaluate(() => { const L = chapterProblems(lessonInfo("dsa.bsearch").ch).map(x => x.p.id); return [CI["dsa.bsearch"].exr, ...L.filter(id => id !== CI["dsa.bsearch"].exr)].slice(0, 12); });
    const tabs = () => pg.evaluate(() => { const q = t => document.querySelector(`#ws-ltabs [data-t="${t}"]`); return [WS.id, q("notes").classList.contains("has"), q("subs").textContent, q("sol").dataset.ic].join(); });
    // a note, and on to the next problem before it has said "Saved": the note is kept, and the next problem's tabs are its own
    await pg.evaluate(id => { solved[id] = true; store.set("subs:" + id, [{ t: 1, ok: true, v: "Accepted", k: 3, n: 3, c: "" }]); }, P[1]); await go("#solve-" + P[1]); await pg.click('#ws-ltabs [data-t="notes"]'); await pg.focus("#ws-notes"); await pg.keyboard.type("two pointers");
    const kept = await pg.evaluate(id => { const n = document.querySelector("#ws-notes"); n.value += "!"; n.dispatchEvent(new Event("input")); return store.get("note:" + id, ""); }, P[1]); check(kept === "two pointers!", "each letter of a note is kept at once, also when the tab is closed right after it", kept);
    await go("#solve-" + P[2]); await pg.waitForTimeout(300); const n2 = await tabs(); await go("#solve-" + P[1]); const n1 = await tabs();
    check(n1 === P[1] + ",true,Submissions1,done" && n2 === P[2] + ",false,Submissions,lock", "a note that saves itself marks the tabs of its own problem", [n1, n2]);
    // solved in its lesson after it was opened here
    await go("#solve-" + P[0]); await go("#c-dsa.bsearch"); await pg.evaluate(id => { solved[id] = true; store.set("solved", solved); }, P[0]); await go("#solve-" + P[0]);
    const back = await pg.evaluate(() => [/Solved/.test(document.querySelector("#ws-left .wchips").textContent), document.querySelector('#ws-ltabs [data-t="sol"]').dataset.ic, document.querySelector("#ws-count").textContent.split("/")[0], document.querySelector("#ws-done").textContent.split(" ")[0]]);
    check(back.join() === "true,done,2,2", "back on a problem that was solved in its lesson meanwhile, all of the page knows it", back);
    // opened again from another place, the way through the problems is the one you came by; the page itself (clock, result, undo) stays. Back shows it as it was
    const by = () => pg.evaluate(() => { const L = WS.nav, n = L[L.findIndex(p => p.id === WS.id) + 1]; return [L.length > 1000 ? "arena" : "chapter", !!document.querySelector("#ws-sidebtn"), !!document.querySelector("#ws-side"), document.querySelector("#ws-next").getAttribute("href") === "#solve-" + n.id, WS.mine].join(); }), ways = []; await pg.evaluate(() => { WS.mine = true; });
    for (const h of ["#arena", "#c-dsa.bsearch", "#arena"]) { await go(h); await go("#solve-" + P[0]); ways.push(await by()); } await go("#home"); await pg.goBack(); await pg.waitForTimeout(300); ways.push(await by());
    check(ways.join(" ") === "arena,false,false,true,true chapter,true,true,true,true arena,false,false,true,true arena,false,false,true,true", "the arrows and the list follow the way you came, also for the problem that was open last", ways);
    {
      // Back to it after a look at its lesson or at the arena, and the page loaded again
      const t = await ctx.newPage(), W = [], rest = () => t.waitForTimeout(400), at = async (...L) => { for (const h of L) { await t.evaluate(h => { location.hash = h; }, h); await rest(); } }, p0 = "#solve-" + P[0]; t.on("pageerror", e => errors.push("way: " + e.message));
      const say = async () => { await rest(); W.push(await t.evaluate(() => [location.hash.slice(0, 7), WS.nav.length > 1000 ? "arena" : "chapter", !!document.querySelector("#ws-sidebtn")].join())); };
      await t.goto(URL + "#arena"); await t.waitForFunction(() => curView === "arena"); await at(p0, "#c-dsa.bsearch"); await t.goBack(); await say(); await t.click("#ws-next"); await say(); await at("#c-dsa.bsearch", p0, "#arena"); await t.goBack(); await say(); await at("#arena", p0); await t.reload(); await t.waitForFunction(() => window.WS || typeof WS !== "undefined" && WS); await say();
      check(W.join(" ") === "#solve-,arena,false #solve-,arena,false #solve-,chapter,true #solve-,arena,false", "Back to a problem, the next one from there, and a reload keep the way it was opened by", W);
      // a long chapter with its list pinned: the last problem stands in sight when it is opened
      await t.setViewportSize({ width: 1500, height: 800 }); const far = await t.evaluate(() => { localStorage.setItem("tic-device:list", "1"); const L = courseChapters().map(chapterProblems).sort((a, b) => b.length - a.length)[0], x = L[L.length - 1]; return ["#c-" + x.L.c.id, "#solve-" + x.p.id]; }); await at(...far);
      const sees = await t.evaluate(() => { const b = document.querySelector("#ws-list").getBoundingClientRect(), r = document.querySelector("#ws-list .prow2.cur").getBoundingClientRect(); return [LIST.pinned, r.height > 0 && r.top >= b.top && r.bottom <= b.bottom + 1, Math.round(r.top - b.top), Math.round(b.height)]; }); check(sees[0] && sees[1], "a pinned list shows the open problem at once, at the end of a long chapter too", sees);
      await t.evaluate(() => localStorage.removeItem("tic-device:list")); await t.close();
    }
    // a lecture, and a video from YouTube (stand-ins that only note what they are told)
    await go("#c-dsa.bsearch"); const quiet = await pg.evaluate(async () => { const v = document.createElement("video"), f = document.createElement("iframe"), said = []; f.className = "vframe"; v.pause = () => said.push(curView === "c-dsa.bsearch" || "lecture"); document.querySelector("#learn").append(v, f); Object.defineProperty(f, "contentWindow", { value: { postMessage: (m, to) => said.push(JSON.parse(m).func + " " + new URL(to).host) } });
      location.hash = "home"; await new Promise(r => setTimeout(r, 300)); v.remove(); f.remove(); return said; });
    check(quiet.join() === "true,pauseVideo www.youtube-nocookie.com", "a video waits when you leave its page", quiet);
    await pg.route(/youtube-nocookie/, r => setTimeout(() => r.fulfill({ contentType: "text/html", body: "<p>A player" }).catch(() => {}), 600)); await go("#c-dsa.bsearch"); const soon = await pg.evaluate(async () => { SET.vsrc = "yt"; saveSettings(); const said = []; [...document.querySelectorAll(".view.on .vcard:not([data-ne]) .vthumb")].pop().click(); const f = document.querySelector(".view.on .vframe"); if (!f) return "no player"; Object.defineProperty(f, "contentWindow", { value: { postMessage: m => said.push(JSON.parse(m).func) } });
      location.hash = "home"; await new Promise(r => setTimeout(r, 300)); const n = said.length; for (let i = 0; i < 40 && said.length === n; i++) await new Promise(r => setTimeout(r, 200)); SET.vsrc = "auto"; saveSettings(); return [n > 0, said.length > n].join(); });
    check(soon === "true,true", "and is told again when its player was still loading then", soon); await go("#solve-" + P[0]);
    // by keyboard: the clock's menu is still open when you go on to another problem, and Escape has a meaning of its own there
    await pg.focus("#ws-timer"); await pg.keyboard.press("Enter"); const menu = await pg.isVisible("#ws-tpop"); await go("#solve-" + P[1]); await pg.focus("#ws-full"); await pg.keyboard.press("Enter"); const big = () => pg.evaluate(() => !!document.querySelector("#solve .max")), wide = await big(); await pg.keyboard.press("Escape");
    check(menu && wide && !await big(), "a menu that was left open doesn't take the next page's Escape", [menu, wide, await big()]);
    // Python takes long to load (a stand-in: it answers None to everything). Run here, then Run on another problem
    await pg.evaluate(() => { const w = { terminate() {}, postMessage: m => setTimeout(() => w._cb({ id: m.id, r: JSON.stringify({ tests: JSON.parse(m.job).tests.map(t => ({ call: t[0], exp: t[1], got: "None", ok: false })), err: null, out: "" }) }), 20) }, p = new Promise(ok => { window.pyComes = () => { W = w; pyIsReady = true; ok(w); }; }); bootPy = () => p; });
    const says = () => pg.evaluate(() => document.querySelector("#ws-con").innerText.split("\n")[0]); await go("#solve-" + P[3]); await pg.click("#ws-sub"); await go("#solve-" + P[4]); await pg.click("#ws-run"); await pg.waitForTimeout(300); const r = [await says()]; await pg.evaluate(() => pyComes()); await pg.waitForFunction(() => !ACTIVE, null, { timeout: 8000 }); await pg.waitForTimeout(100); r.push(await says());
    await pg.click("#ws-sub"); await pg.waitForFunction(() => !ACTIVE); await pg.waitForTimeout(100); r.push(await pg.evaluate(() => WS.miss)); await pg.click("#ws-sub"); await go("#solve-" + P[5]); r.push(await pg.evaluate(() => WS.miss || 0));
    check(r.join() === "Getting Python ready,Wrong Answer,2,0", "Run works at once while Python still loads for another problem, and a miss counts where it happened", r);
    // from the problem before it the text comes in from the side; from another page the parts rise
    await pg.evaluate(() => { document.documentElement.dataset.anim = "full"; }); const slides = () => pg.evaluate(() => document.querySelector("#ws-left").getAnimations().length), W = []; for (const h of ["#solve-" + P[6], "#course", "#solve-" + P[6]]) { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(80); W.push(await slides()); await pg.waitForTimeout(500); }
    check(W[0] === 1 && W[2] === 0, "a problem slides in from its neighbour only", W); await ctx.close();
    if (name === "chromium") {
      const m = await open("desk", "#home"), cdp = await m.ctx.newCDPSession(m.pg), size = async () => { for (let i = 0; i < 3; i++) { await cdp.send("HeapProfiler.collectGarbage"); await m.pg.waitForTimeout(60); } return cdp.send("Memory.getDOMCounters"); }, left = [];
      for (const [H, anim] of [[P.map(id => "#solve-" + id), "off"], [["#c-dsa.bsearch", "#c-dsa.two", "#c-dsa.sort", "#c-dsa.stack"], "off"], [["#coach", "#home"], "off"], [["#atlas", "#tracker"], "full"]]) { await m.pg.evaluate(a => { document.documentElement.dataset.anim = a; }, anim);   // full: the bars further down still wait to move
        const round = async () => { for (const h of H) { await m.pg.evaluate(h => { location.hash = h; }, h); await m.pg.waitForTimeout(120); await m.pg.evaluate(() => { const a = document.querySelectorAll("#concept.on #c-steps a[data-to]")[1]; if (a) a.click(); }); } if (/^#c-/.test(H[0])) await m.pg.waitForTimeout(1000); return size(); };   // a step that was pressed keeps its mark until the page is at rest
        await round(); const R = []; for (let i = 0; i < 4; i++) R.push(await round());   // what really stays grows with every round; a round that ends within an animation has more only once
        left.push(["nodes", "jsEventListeners"].map(k => Math.round(Math.min(...R.slice(1).map((r, i) => r[k] - R[i][k])) / H.length))); }
      check(left.every(([n, l]) => n < 60 && l < 5), "a problem, a lesson, the coach or the map leaves nothing behind when you go on (nodes and listeners for each)", left); await m.ctx.close();
    }
  }

  if (mine("Fields and marks stand out in every theme"))
  {
    const { ctx, pg, go } = await open("desk", "#arena", {}, ["dsa.two"]), weak = []; let n = 0;
    const PLACES = [["#arena", ["#af-q", "#af-tp", "#af-table .smk:not(.ok)"]], ["#drill", ["#fc-in"]], ["#coach", ["#coach-c", "#coach-ai textarea"]], ["#mock", ["#score .tick input:not(:checked)"]], ["#method", ["#method .tick input"]]];
    for (const [hash, sels] of PLACES) {
      await go(hash);
      for (const theme of ["light", "dark", "amoled", "nord", "sepia", "forest"]) {
        const L = await pg.evaluate(([theme, sels]) => {
          applySettings(Object.assign(SET, { theme }));
          // any colour as red, green, blue and how much of it covers what is behind it
          const rgba = c => { const v = c.match(/[\d.]+/g).map(Number), k = c.startsWith("color(") ? 1 : 255; return [v[0] / k, v[1] / k, v[2] / k, v[3] ?? 1]; }, over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
          const behind = e => { const L = []; for (; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); L.push(c); if (c[3] === 1) break; } return L.reverse().reduce((a, c) => over(c, a), [1, 1, 1, 1]); };
          const lum = c => { const [r, g, b] = c.map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
          return sels.map(sel => { const e = document.querySelector(sel); if (!e) return [sel, 0]; const line = rgba(getComputedStyle(e).borderBottomColor), out = behind(e.parentElement); return [sel, +Math.min(con(over(line, out), out), con(over(line, behind(e)), behind(e))).toFixed(2)]; });
        }, [theme, sels]);
        for (const [sel, c] of L) { n++; if (c < 3) weak.push(theme + " " + sel + ": " + c); }
      }
    }
    check(n === 6 * PLACES.flatMap(x => x[1]).length && !weak.length, "the line of every field, and of every mark you can fill, has a contrast of at least 3 to 1", weak); await ctx.close();
  }

  if (mine("Storage that is full or blocked: what you do lasts for the visit")) {
  for (const how of ["full at the start", "full later", "blocked"]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    await ctx.addInitScript(how => { if (how === "blocked") return Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } });
      localStorage.setItem("tic:settings", '{"anim":"off"}'); localStorage.setItem("tic:solved", '{"w2":1,"h1":1}'); const set = Storage.prototype.setItem; window.full = how !== "full later"; Storage.prototype.setItem = function (k, v) { if (window.full) throw new DOMException("full", "QuotaExceededError"); return set.call(this, k, v); }; }, how);
    const pg = await ctx.newPage(); pg.on("pageerror", e => errors.push(how + ": " + e.message)); await pg.route(/^https?:/, r => r.abort()); await pg.goto(URL + "#solve-w1"); await pg.waitForTimeout(600);
    const go = async h => { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(400); }, note = async () => { await pg.click('#ws-ltabs [data-t="notes"]'); return pg.evaluate(() => document.querySelector("#ws-notes").value); }, was = await pg.evaluate(() => { window.full = true; return Object.keys(solved).length; });
    await note(); await pg.focus("#ws-notes"); await pg.keyboard.type("two pointers"); await pg.evaluate(() => WS.ed.set("mine = 42")); await pg.waitForTimeout(700);
    await pg.waitForSelector("#toast:not([hidden])", { timeout: 9000 }).catch(() => {}); const told = await pg.evaluate(() => [document.querySelector("#toast").innerText.replace(/\s+/g, " ").trim(), document.querySelector("#ws-saved").textContent.trim(), document.querySelector("#ws-nst").textContent]);
    check((how === "blocked" ? /blocks its storage/ : /no storage left/).test(told[0]) && /is lost when you close the page.*Open Settings/.test(told[0]) && told[1] === "Not saved" && /^Kept only until/.test(told[2]), how + ": it is said once that progress goes with the page, and nothing calls itself saved", told);
    await pg.click("#toast-a"); await pg.waitForTimeout(300); const way = await pg.evaluate(() => { const e = document.querySelector("#set-export"); return document.querySelector("#settings").open && e.getClientRects().length > 0; }); await pg.keyboard.press("Escape"); await pg.waitForSelector("#settings", { state: "hidden" });
    await pg.click('#ws-ltabs [data-t="desc"]'); const n = await note();
    await go("#cp-1"); await pg.click("#cp-start"); const cp = await pg.evaluate(() => !!document.querySelector("#cp-reset")); await go("#solve-w2"); await go("#solve-w1");
    const end = [was, n, cp, await pg.evaluate(() => WS.ed.get().trim()), await pg.evaluate(() => /two pointers/.test(JSON.stringify(store.exportAll())))]; check(way && await pg.isHidden("#toast"), how + ": the message leads to the export, and doesn't come a second time", way);
    check(end.join() === (how === "blocked" ? 0 : 2) + ",two pointers,true,mine = 42,true", how + ": the progress that is stored shows, and a note, code and a checkpoint are kept, also for an export", end);
    let said = ""; pg.on("dialog", d => { said = d.message(); d.accept(); }); await pg.click("#set-btn"); await pg.setInputFiles("#set-file", { name: "progress.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ app: "techinterview", data: { solved: '{"w1":1,"w3":1}' } })) }); await pg.waitForTimeout(900);
    const came = await pg.evaluate(() => typeof solved === "undefined" ? "loaded again" : Object.keys(solved).join()); check(came === "w1,w3" && /full or blocked/.test(said), how + ": a progress file is there for the visit too, and the app doesn't promise more", [came, said]); await ctx.close();
  }
    // in a Claude artifact the browser may block its storage and progress still has a place: found a few seconds after the start
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    // the artifact's storage lives out here: the browser may forget sessionStorage when a file:// page loads again
    const docs = {}; await ctx.exposeFunction("docsAll", () => Object.values(docs)); await ctx.exposeFunction("docsSet", (k, v) => { docs[k] = v; });
    await ctx.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } }); window.sent = {}; const wait = ms => new Promise(r => setTimeout(r, ms));
      window.claude = { use: async what => what === "user" ? { id: async () => "me" } : { collection: () => ({ get: async () => { const D = await window.docsAll(); await wait(D.length ? 300 : 5000); return { docs: D.map(v => ({ data: () => v })) }; } }), doc: k => ({ set: async v => { await wait(300); window.sent[k] = v.v; await window.docsSet(k, v); } }) } }; });
    const pg = await ctx.newPage(); pg.on("pageerror", e => errors.push("artifact: " + e.message)); await pg.route(/^https?:/, r => r.abort()); await pg.goto(URL + "#solve-w1"); await pg.waitForTimeout(600);
    await pg.evaluate(() => WS.ed.set("mine = 42")); await pg.waitForFunction(() => Object.keys(window.sent).some(k => /code/.test(k)), null, { timeout: 20000 }).catch(() => {}); await pg.waitForTimeout(1500); const line = await pg.textContent("#ws-saved"); await pg.evaluate(() => WS.ed.set("mine = 43")); await pg.waitForTimeout(900);
    const at = await pg.evaluate(() => [document.querySelector("#toast").hidden, document.querySelector("#ws-saved").textContent.trim(), /mine = 4[23]/.test(Object.values(window.sent).join())]);
    check(at.join() === "true,Saved,true", "with a place of its own for progress, as in a Claude artifact, a blocked storage is no reason for a warning", at); check(line.trim() === "Saved", "and the line under the editor says so as soon as that place is found", line);
    // the contents can be put away for the visit, and a progress file is there when the page has loaded again
    await pg.setViewportSize({ width: 1500, height: 860 }); await pg.evaluate(() => { location.hash = "cheat"; }); await pg.waitForTimeout(700); const pin = []; for (let i = 0; i < 3; i++) { pin.push(await pg.evaluate(() => document.body.classList.contains("toc-pinned"))); if (i < 2) await pg.click("#toc-btn"); await pg.waitForTimeout(500); }
    check(pin[0] !== pin[1] && pin[0] === pin[2], "with a blocked storage the contents beside the page can be put away and brought back", pin);
    pg.on("dialog", d => d.accept()); await pg.click("#set-btn"); await pg.setInputFiles("#set-file", { name: "progress.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ app: "techinterview", data: { solved: '{"w1":1,"w3":1}', "note:h1": '"my note"' } })) });
    const came = await pg.waitForFunction(() => performance.getEntriesByType("navigation")[0].type === "reload" && typeof solved !== "undefined" && Object.keys(solved).sort().join() === "w1,w3" && store.get("note:h1") === "my note", null, { timeout: 15000, polling: 100 }).then(() => true, () => false);
    check(came, "a progress file that is loaded there has arrived before the page loads again", came || await pg.evaluate(() => [performance.getEntriesByType("navigation")[0].type, Object.keys(solved).join()])); await ctx.close();
  }

  if (mine("Saved data that is damaged: every page opens, and what you do is kept"))
  for (const [how, v] of [["every record is a number", 5], ["every record is a list", [1, "a", null]], ["every entry is empty", null]]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } }), seen = [], dull = [];
    await ctx.addInitScript(v => { if (localStorage.getItem("tic:was")) return; localStorage.setItem("tic:was", "1");
      const all = v === null ? Object.fromEntries("h1 w1 dsa.two dsa.two#0 1 arrays start acc code date indent base open".split(" ").map(k => [k, null])) : v;
      for (const k of "_ts _sync settings solved done cst srs mcq mcqx alog aiq cp quiz score mock lvat pz pzd xatt xdone solvedAt resolve subs:h1 cases:h1 note:h1 code:h1".split(" ")) localStorage.setItem("tic:" + k, JSON.stringify(all)); }, v);
    const pg = await ctx.newPage(); pg.on("pageerror", e => seen.push(e.message)); await pg.route(/^https?:/, r => r.abort()); await pg.goto(URL + "#home"); await pg.waitForTimeout(600);
    for (const h of ["home", "course", "drill", "tracker", "mock", "c-dsa.two", "ch-1", "cp-1", "t-arrays", "solve-h1"]) { await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(300); await pg.waitForFunction(() => document.querySelector(".view.on").innerText.length > 200, null, { timeout: 5000 }).catch(() => {});   // a guided lesson is fetched
      const t = await pg.evaluate(() => [...document.querySelectorAll(".view.on")].map(v => v.innerText).join("\n") + document.querySelector("header.top").innerText); if (t.length < 200 || /\bNaN|undefined|\[object/.test(t)) dull.push(h + ": " + t.slice(0, 80)); }
    const kept = await pg.evaluate(() => { solved.w1 = 1; store.set("solved", solved); logActivity("p"); return [JSON.parse(localStorage.getItem("tic:solved")).w1, streak()]; });
    check(!seen.length && !dull.length && kept.join() === "1,1", how + ": the app starts, ten pages show, and what is solved now is written down", [seen.slice(0, 3), dull, kept]); await ctx.close();
  }

  if (mine("A progress file from somebody else: its text is text, and the sync code stays"))
  {
    // a link that was cut off, or never was one: the course opens, and the app runs
    { const o = await open("desk", "#constructor"), lost = [], at = () => o.pg.evaluate(() => [document.querySelector(".view.on").id, document.querySelector(".view.on").innerText.length > 200, typeof curView].join()); if (await at() !== "course,true,string") lost.push(await at());
      for (const h of ["", "%", "%E0%A4%A", "solve-", "solve-nothing", "c-", "c-dsa", "ch-99", "cp-", "chapter", "concept", "solve-constructor", "c-constructor", "dom-__proto__"]) { await o.go("#home"); await o.go("#" + h); const r = await at(); if (r !== "course,true,string") lost.push([h, r]); }
      check(!lost.length, "a broken link opens the course", lost); await o.ctx.close(); }
    const { ctx, pg, go } = await open("desk", "#home"), T = k => `<img src=x onerror="window.ran=(window.ran||'')+'${k} '">`;
    await pg.evaluate(D => { store.local("_sync", { code: "mine" }); store.importAll({ app: "techinterview", data: Object.fromEntries(Object.entries(D).map(([k, v]) => [k, JSON.stringify(v)])) }); }, { "note:w1": T("note"), "code:w1": T("code"), "subs:w1": [{ t: 1, ok: true, v: T("v"), k: T("k"), n: T("n"), ms: T("ms"), c: T("c") }], aiq: { "dsa.two": [{ q: "Mine? " + T("q"), a: T("a"), f: [[T("f"), T("fa")]] }] }, srs: { "dsa.two#ai0": { b: 0, due: 0 } }, cst: { "dsa.two": { o: 1, v: 1, r: 1 } }, "story:conflict": T("story"), alog: { "2026-12-28": { x: T("day"), r: 2 }, "2026-12-29": { r: 1 } }, settings: { vsrc: "inv", vinst: "evil.example" }, solvedAt: { w1: T("at") }, _sync: { code: "theirs" } });
    await go("#behav"); await go("#solve-w1"); for (const t of ["notes", "subs"]) { await pg.click(`#ws-ltabs [data-t="${t}"]`); await pg.waitForTimeout(150); } await pg.click(".wsubs summary"); const took = await pg.evaluate(() => document.querySelector(".wsubs .wsub").textContent);
    await go("#drill"); const card = await pg.evaluate(() => document.querySelector("#drill").textContent); await pg.click("#fc-show"); await pg.waitForTimeout(200); await go("#tracker"); await pg.waitForTimeout(300); const days = await pg.evaluate(() => [/with 2 things/.test(document.querySelector("#tracker .hfoot").textContent), invHost()].join()); check(days === "true,yewtu.be", "a count that isn't a number is left out of the calendar, and videos come only from the mirrors in the list", days); const end = await pg.evaluate(() => [window.ran || "", store.local("_sync").code]);
    check(end.join() === ",mine" && /Mine\? <img/.test(card) && /Took/.test(took), "nothing in it runs, a question of its own shows as it was written, and this device keeps its sync code", [end, card.slice(0, 200), took.slice(0, 80)]); await ctx.close();
  }

  if (mine("Progress from another device while the app is open"))
  {
    const { ctx, pg, go } = await open("desk", "#solve-w1"), sync = d => pg.evaluate(d => { const D = {}, T = {}; for (const k in d) { D[k] = JSON.stringify(d[k]); T[k] = Date.now() + 1000; } store.mergeRemote(D, T); }, d), kept = k => pg.evaluate(k => store.get(k, null), k);
    // the notes of this problem stand open here, with the keyboard in them, while the phone writes a note and solves it
    await pg.click('#ws-ltabs [data-t="notes"]'); await pg.focus("#ws-notes"); await sync({ solved: { w1: 1 }, "note:w1": "from the phone", "cases:w1": [{ a: ["'phone'"] }] });
    const w = await pg.evaluate(() => { const r = [document.querySelector("#ws-notes").value, document.querySelector('#ws-ltabs [data-t="sol"]').dataset.ic, document.querySelector("#ws-count").textContent.split("/")[0]]; document.activeElement.blur(); return r; }); w.push(await kept("note:w1"));
    await pg.focus("#ws-notes"); await pg.keyboard.press("End"); await pg.keyboard.type(", and here"); await pg.evaluate(() => document.activeElement.blur()); w.push(await kept("note:w1"));
    await pg.click("#ws-addcase"); w.push((await kept("cases:w1")).map(c => c.a[0]).join());
    check(w.join("|") === "from the phone|done|1|from the phone|from the phone, and here|'phone','hello'", "an open problem takes over what was done elsewhere, and never saves its old note or test cases over newer ones", w);
    const S = await pg.evaluate(() => document.querySelector("[data-story]").dataset.story);
    await sync({ ["story:" + S]: "A whole story", score: { 0: true }, quiz: { "patterns-0": 0 }, done: { patterns: true }, mock: { start: Date.now() - 6e5, acc: 0 } });
    await go("#behav"); await pg.focus("[data-story]"); await pg.keyboard.press("End"); await pg.keyboard.type("!"); const story = await kept("story:" + S);
    await go("#mock"); await pg.click('#score [data-sc="1"]'); const m = await pg.evaluate(() => [document.querySelector("#mk-clock").textContent.slice(0, 3), document.querySelector("#mk-go").textContent]), sc = Object.keys(await kept("score")).join();
    await go("#patterns"); const q = await pg.evaluate(() => [document.querySelectorAll('#patterns [data-q="patterns-0"] .right').length, document.querySelector("#patterns [data-done] input").checked]);
    check(story === "A whole story!" && sc === "0,1" && /^(49|50)/.test(m[0]) && m[1] === "Pause" && q.join() === "1,true", "stories, the scorecard, the clock, a quiz and a finished page follow too, without loading the app again", [story, sc, m, q]);
    // a written answer, saved and then emptied to write a better one: progress from elsewhere doesn't bring the old one back into the field
    await go("#c-" + await pg.evaluate(() => CONS.find(c => lessonList(c).some(x => x.w || !x.p)).id)); await pg.evaluate(() => { if (typeof mountLater === "function") mountLater(); const d = document.querySelector("#concept .xr"); for (let p = d; p; p = p.parentElement) if (p.localName === "details") p.open = true; }); await pg.waitForTimeout(300);
    const xr = await pg.evaluate(async () => { const d = document.querySelector("#concept .xr"), t = d.querySelector(".xra"); t.value = "A first answer, long enough to be saved here."; d.querySelector(".xrsave").click(); const saved = xatt[d.dataset.k]; t.value = ""; store.tell(); await new Promise(r => setTimeout(r, 200)); return [saved, document.querySelector("#concept .xra").value]; });
    check(xr.join("|") === "A first answer, long enough to be saved here.|", "a written answer that was emptied to be written anew stays empty", xr); await ctx.close();
  }

  if (mine("What the app remembers, and what it says about today"))
  {
    const { ctx, pg, go } = await open("desk", "#drill", {}, ["dsa.two", "net.http"]), at = t => pg.clock.setFixedTime(new Date(t));
    const cards = s => pg.evaluate(s => { srs = {}; for (const k in s) srs[k] = Object.assign({ n: 1, t: 1, b: 1, l: 2 }, s[k], { due: Date.now() + s[k].due * 36e5 }); store.set("srs", srs); }, s), drill = async () => { await go("#course"); await go("#drill"); return say(); };
    const say = () => pg.evaluate(() => [DR.mode, document.querySelector("#dr-at").textContent, (document.querySelector("#dr-card .nores h2") || {}).textContent || ""].join("|"));
    await cards({}); const m1 = await drill(); await cards({ "dsa.two#0": { due: -1 } }); const m2 = await drill();
    check(/^new\|1 of/.test(m1) && m2 === "due|1 of 1|", "the drill that began with new cards, because nothing was due, begins with what is due the next morning", [m1, m2]);
    await cards({ "os.process#0": { due: -1 } }); const m3 = await drill(); check(m3 === "due|1 of 1|", "a card that is due comes, also when its lesson was never opened (progress from an early version)", m3);
    await cards({ "dsa.two#0": { due: -3 }, "dsa.two#1": { due: -2 }, "net.http#0": { due: -1 } }); await drill(); for (let i = 0; i < 3; i++) { await pg.click("#fc-skip"); await pg.waitForTimeout(250); } const m4 = await say(); await pg.click(".nores [data-mode]", { timeout: 3000 }).catch(() => {}); const m5 = await say();
    check(/\|All skipped$/.test(m4) && m5 === "due|1 of 3|", "cards that were all skipped aren't called done, and can be gone through again", [m4, m5]);
    // weak: the last rating counts, Again or Hard, not how far the card has come. Practised: rated at least once, not only scheduled by "Got it"
    await cards({ "dsa.two#0": { due: 24 }, "net.http#0": { b: 4, l: 1, due: 24 }, "dsa.two#k": { n: 0, l: undefined, due: 24 } }); await go("#tracker");
    const wk = await pg.evaluate(() => { DR.mode = "weak"; DR.f = {}; const L = drillPool().map(q => q.k), h = [...document.querySelectorAll("#tracker h2")].find(h => h.textContent === "Weak spots"); DR.mode = "due"; return [L.join("+"), h ? [...h.parentNode.querySelectorAll('a[href^="#c-"]')].filter(a => h.compareDocumentPosition(a) & 4).slice(0, 1).map(a => a.hash).join() : "", document.querySelector("#tracker .tmore").textContent.match(/(\d+) questions practised/)[1]]; });
    check(wk.join() === "net.http#0,#c-net.http,2", "weak spots are the cards rated Again or Hard last time, and a card counts as practised when it was rated", wk);
    const T = []; for (const [now, due] of [["2027-03-09T22:00", "2027-03-10T08:00"], ["2027-03-10T06:30", "2027-03-10T20:00"], ["2027-03-09T07:00", "2027-03-10T14:00"]]) { await at(now); T.push(await pg.evaluate(d => { srs = { "dsa.two#0": { b: 1, n: 1, l: 2, t: 1, due: +new Date(d) } }; return /back (.*)\.$/.exec(nextCards())[1]; }, due)); }
    check(T.join() === "tomorrow,later today,tomorrow", "when the next cards come is said by the calendar, not by the hours until then", T);
    const land = []; for (const [now, due] of [["2027-03-10T21:00", "2027-03-11T01:00"], ["2027-03-12T12:00", "2027-03-14T12:00"], ["2027-03-12T09:00", "2027-03-12T13:00"], ["2027-03-12T09:00", "2027-03-12T08:00"]]) { await at(now); land.push(await pg.evaluate(d => { const c = CI["dsa.two"]; cst[c.id] = Object.assign({}, cst[c.id], { u: 2 }); srs = {}; recallQs(c).forEach(q => { srs[q.k] = { b: 1, n: 0, t: 1, due: +new Date(d) }; }); return /Today's plan<\/a> (.*?), then after/.exec(landMsg(c))[1]; }, due)); }
    check(land.join() === "tomorrow,in 2 days,later today,today", "\"Did it land?\" names the day its key points really come back, on a later visit as well", land);
    const cd = []; for (const t of ["2027-03-09T10:00", "2027-03-10T08:20", "2027-03-10T20:00", "2027-03-11T08:30"]) { await at(t); cd.push(await pg.evaluate(() => { SET.date = "2027-03-10"; drawCountdown(); const e = document.querySelector("#hc-cd"); return e.hidden ? "" : /luck/.test(e.textContent) ? "good luck" : e.textContent.trim().replace(/^.*? in /, "in "); })); }
    check(/^in \d+h$/.test(cd[0]) && cd.slice(1).join() === "good luck,good luck,", "the interview day is the whole day, and over with it", cd); await pg.evaluate(() => { SET.date = ""; drawCountdown(); }); await at(new Date());
    // the tracker's list: its choice stays on the way back and when another tab saves something, and a new visit starts with all
    await pg.evaluate(() => { courseLessons().slice(200, 260).forEach(x => { cst[x.c.id] = { o: Date.now() }; }); store.set("cst", cst); srs = {}; }); await go("#tracker"); await pg.click('#tr-st [data-v="1"]'); const on = () => pg.evaluate(() => document.querySelector("#tr-st .on").dataset.v), ts = [];
    await pg.locator("#tr-list .crow").nth(8).click(); await pg.waitForTimeout(500); await pg.goBack(); await pg.waitForTimeout(500); ts.push(await on()); await pg.evaluate(() => store.tell()); ts.push(await on()); await go("#course"); await go("#tracker"); ts.push(await on()); check(ts.join() === "1,1,", "the tracker's list keeps what you chose on the way back from a lesson", ts);
    // a problem for the mock is one to be solved, not a short exercise
    await go("#mock"); const kinds = await pg.evaluate(() => { const R = Math.random, K = new Set(); for (let i = 0; i < 60; i++) { Math.random = () => i / 60; document.querySelector("#mk-code").click(); K.add(PBI[location.hash.slice(7)].kind || "code"); } Math.random = R; return [...K]; }); check(kinds.join() === "code", "the mock gives problems to solve, no fill-in or reading exercises", kinds);
    await pg.waitForTimeout(500); await go("#home");
    // text typed for the AI is there after a look at another kind of help. The explanation counts when its prompt is copied, too: on the website that is how it is given
    await go("#coach"); await pg.click('#coach-modes [data-m="code"]'); await pg.fill("#coach-ai .ai-in", "def f(): pass"); await pg.click('#coach-modes [data-m="lld"]'); const other = await pg.inputValue("#coach-ai .ai-in").catch(() => ""); await pg.click('#coach-modes [data-m="code"]'); const ai = [other, await pg.inputValue("#coach-ai .ai-in")];
    await pg.evaluate(() => { alog = {}; navigator.clipboard.writeText = async () => {}; }); await go("#c-dsa.two"); await pg.evaluate(() => { if (typeof mountLater === "function") mountLater(); document.querySelector("#concept .mcqs .mopt").click(); }); const l1 = await pg.evaluate(() => Object.keys(alog[today()] || {}).join());
    await go("#c-dsa.two/explain"); await pg.waitForSelector("#c-ai .ai-in"); await pg.fill("#c-ai .ai-in", "Two places in the list move towards each other."); await pg.click("#c-ai .ai-copy"); await pg.waitForTimeout(100); ai.push(l1, await pg.evaluate(() => "e" in (alog[today()] || {})));
    check(ai.join("|") === "|def f(): pass|x|true", "text typed for the AI stays with its kind of help, and an explanation counts as one", ai);
    // the search: light and dark by hand after the device has changed by itself, and the arena shows as many problems as the row said, from the top
    const find = async (t, row) => { await pg.keyboard.press("Control+k"); await pg.waitForSelector("#find[open] .frow"); if (t) await pg.keyboard.type(t); await pg.waitForTimeout(400); const r = pg.locator("#find .frow", { hasText: row }).first(), w = (await r.innerText()).replace(/\s+/g, " "); await r.click(); await pg.waitForTimeout(500); return w; }, look = () => pg.evaluate(() => document.documentElement.dataset.theme);
    await pg.evaluate(() => { SET.theme = "system"; saveSettings(); }); await pg.emulateMedia({ colorScheme: "dark" }); await pg.waitForTimeout(300); const th = [await look()]; await find("", /Switch to light/); th.push(await look()); await pg.emulateMedia({ colorScheme: "light" }); await pg.waitForTimeout(300); await find("", /Switch to dark/); th.push(await look()); await pg.evaluate(() => { SET.theme = "light"; saveSettings(); });
    check(th.join() === "dark,light,dark", "\"Switch to dark\" does so, also after the device went from night to day", th);
    await go("#arena"); await pg.evaluate(() => window.scrollTo(0, 9000)); await pg.waitForTimeout(300); const rw = await find("number", /problems with/), nb = await pg.evaluate(() => [document.querySelector("#af-count").textContent.split(" ")[0], scrollY < 300]); check(rw.includes("All " + nb[0] + " problems") && nb[1], "the arena shows as many problems as the search said, from the first one", [rw, nb]);
    await pg.evaluate(() => afSet({ d: "E", tp: "heap" })); await go("#c-dsa.bsearch"); await go("#solve-" + await pg.evaluate(() => CI["dsa.bsearch"].exr)); await pg.click("#ws-sidebtn"); await pg.fill("#ws-side input", "course schedule"); await pg.waitForTimeout(300); await pg.click("#ws-side .pnone a"); await pg.waitForTimeout(500);
    const every = await pg.evaluate(() => [curView, document.querySelector("#af-q").value, document.querySelectorAll("#af-table tr.pr").length > 0, AF.d || "all"]); check(every.join() === "arena,course schedule,true,all", "\"Search every problem\" does, whatever filter was left on in the arena", every);
    // the menu: reference pages that were folded by hand say that you are in there, and open when you come to another one
    await go("#atlas"); await pg.click("#nav .smore>summary"); const nav = () => pg.evaluate(() => { const d = document.querySelector("#nav .smore"); return [d.open, d.classList.contains("here")].join(); }), nv = [await nav()]; await go("#course"); nv.push(await nav()); await go("#trends"); nv.push(await nav()); check(nv.join(" ") === "false,true false,false true,true", "a folded part of the menu is marked when you are in it, and opens when you come there", nv); await ctx.close();
    // a backup made in the evening has that day's date, not tomorrow's in London
    const ny = await browser.newContext({ timezoneId: "America/New_York" }), ev = await ny.newPage(); await ev.clock.setFixedTime(new Date("2027-01-05T01:30:00Z")); await ev.goto(URL + "#course"); await ev.waitForTimeout(500);
    const nm = await ev.evaluate(() => { HTMLAnchorElement.prototype.click = function () { window.dl = this.download; }; document.querySelector("#set-export").click(); return window.dl; }); check(nm === "techinterview-progress-2027-01-04.json", "an exported file has the date of the place where you are", nm); await ny.close();
  }

  if (mine("Coloured icons: a choice, and every icon stands out at every strength"))
  {
    const { ctx, pg, go } = await open("desk", "#course", {}, ["dsa.two"]);
    // every icon and chapter number in sight, with the contrast to what is behind it. tile: the darker ground that some rows get under the mouse
    const look = (theme, str) => pg.evaluate(([theme, str]) => {
      applySettings(Object.assign(SET, { theme, icons: str ? "colour" : "one", icoStr: str || 70 }));
      const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), C = new Map(), rgba = c => { let v = C.get(c); if (!v) { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; C.set(c, v = [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255]); } return v; };
      const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), lin = x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4, lum = c => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]), con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
      const behind = e => { const L = []; for (; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3]) L.push(c); if (c[3] === 1) break; } return L.reverse().reduce((a, c) => over(c, a), [1, 1, 1, 1]); };
      const faint = e => { let o = 1; for (; e; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; }, weak = [], fam = new Set(); let n = 0, own = 0;
      for (const e of document.querySelectorAll(".ic[class*=' i-'],.chno[class*=' i-']")) {
        if (!e.checkVisibility({ visibilityProperty: true })) continue; const num = e.matches(".chno"), cs = getComputedStyle(e), ink = num ? cs.color : cs.stroke, o = faint(e); n++;
        if (num ? 0 : ink !== cs.color) { own++; fam.add([...e.classList].find(c => c.startsWith("i-")) + " " + ink); if (e.closest(".go,:disabled,.hbar,.wed,.pz") || e.parentElement.matches("p")) weak.push("coloured where it shouldn't be: " + e.parentElement.className); }
        if (o < 1) continue;   // half seen: it can't be used now
        const g = behind(e), c = con(over(rgba(ink), g), g); if (c < (num ? 4.5 : 3)) weak.push([theme, str, c.toFixed(2), e.getAttribute("class"), e.parentElement.className || e.parentElement.localName].join(" "));
      }
      // every family on every ground there is, mixed with the palest and the strongest words
      if (str) for (const f of Object.keys(ICFAM)) for (const word of ["--mute", "--ink", "--actext"]) for (const ground of ["--bg", "--card", "--side", "--soft", "--hover", "--acsoft", "--sparksoft", "--l-tile", "tile"]) {
        const d = window.icprobe || (window.icprobe = document.body.appendChild(document.createElement("div"))); d.innerHTML = Ic(ICFAM[f].split(" ")[0]); d.style.cssText = `color:var(${word});background:${ground === "tile" ? "color-mix(in srgb,var(--ink) 12%,var(--bg))" : `var(${ground})`}`;
        const g = over(rgba(getComputedStyle(d).backgroundColor), [1, 1, 1, 1]), c = con(rgba(getComputedStyle(d.firstChild).stroke), g); if (c < 3) weak.push([theme, str, c.toFixed(2), f, word, ground].join(" ")); d.innerHTML = "";
      }
      return { n, own, fam: [...fam].map(x => x.split(" ")[0]), weak };
    }, [theme, str]);
    const PLACES = ["#course", "#home", "#atlas", "#dom-dsa", "#ch-1", "#cp-1", "#c-dsa.two", "#t-two", "#coach", "#drill", "#tracker", "#arena", "#solve-h1", "settings"], weak = new Set(), plain = [], fam = new Set(); let n = 0;
    for (const at of PLACES) {
      if (at === "settings") await pg.evaluate(() => OPEN_SETTINGS("learn")); else await go(at);
      const one = await look("light", 0); if (one.own) plain.push([at, one.own]);
      for (const theme of ["light", "dark", "amoled", "nord", "sepia", "forest"]) for (const str of [20, 60, 100]) { const r = await look(theme, str); n += r.own; r.weak.forEach(x => weak.add(at + " " + x)); r.fam.forEach(f => fam.add(f)); }
    }
    check(!plain.length, "One colour: no icon has a colour of its own", plain);
    check(n > 500 && !weak.size, `Coloured: at every strength and in every theme each icon has a contrast of at least 3 to 1, and a chapter's number 4.5 (${n} measured)`, [...weak].slice(0, 12));
    check(fam.size === 9, "all nine families are met on these pages", [...fam]);
    for (const accent of ["blue", "teal", "violet", "pink", "orange"]) { await pg.evaluate(a => { SET.accent = a; }, accent); for (const theme of ["light", "dark", "sepia", "nord"]) for (const str of [20, 100]) (await look(theme, str)).weak.forEach(x => weak.add(accent + " " + x)); }
    check(!weak.size, "and with every accent colour", [...weak].slice(0, 12));
    // the same thing has the same colour: in the menu, in the search, on its page
    await pg.evaluate(() => { document.querySelectorAll("dialog[open]").forEach(d => d.close()); applySettings(Object.assign(SET, { theme: "light", accent: "deep", icoStr: 100 })); location.hash = "atlas"; }); await pg.waitForTimeout(300);
    await pg.keyboard.press("Control+k"); await pg.waitForSelector("#find[open] .frow"); await pg.keyboard.type("arena"); await pg.waitForTimeout(400);
    const same = await pg.evaluate(() => { const s = q => { const e = document.querySelector(q); return e ? getComputedStyle(e).stroke : "none"; }; return [s("#find a[href='#arena'] .ic"), s("#nav a[href='#arena'] .ic"), s("#atlas a[href='#dom-dsa'] .ic"), s("#nav [data-f='1']>summary .ic")]; });
    check(new Set(same).size === 1 && same[0] !== "none", "practising and algorithms have one colour in the search, the menu and on the map", same);
    await pg.keyboard.press("Escape");
    const paper = async o => { await pg.emulateMedia(o); return pg.evaluate(() => [...document.querySelectorAll(".ic[class*=' i-']")].filter(e => getComputedStyle(e).stroke !== getComputedStyle(e).color).length); };
    const P = [await paper({ media: "print" }), await paper({ media: "screen", forcedColors: "active" }), await paper({ media: "screen", forcedColors: "none" })];
    check(!P[0] && !P[1] && P[2] > 0, "on paper and in forced colours the icons have the colour of the text", P); await ctx.close();
  }

  check(errors.length === 0, "no page errors", errors.slice(0, 5));
  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
})();
