"use strict";
// The lesson as a walkthrough: at every moment there is one next thing to do, and nothing counts as learned until
// it has been pulled back out of memory. What is here follows the learning research summarised in the README
// ("How the course makes things stick"):
//  - forms: the same idea as a short version, the full text or a video; then as a picture to step through
//  - "Did it land?": one question from memory and an honest rating, which decide when the lesson comes back
//  - warm-up: two questions from the lesson before, asked again after a gap
//  - recall cards: a lesson's key points and terms, reviewed at growing gaps with the drill's schedule
//  - recall first: try to say the summary before reading it
//  - the next step: one button that always names what to do next
// The page itself is drawn by openConcept (js/atlas.js), which calls these.

const LWALK = {};   // what happened on a lesson's page since the app was opened: { read: the explanation has been scrolled past, miss: the question under "Did it land?" was answered wrong }
const walkOf = id => LWALK[id] || (LWALK[id] = {});

// ---------- one small question with its answer (warm-up, "Did it land?") ----------
// q: { q, o: [options], a: index, why } or { q, code, typed: "val" | "out", ans, why }. done(ok) is called once.
function miniQuiz(box, q, done) {
  let st = null; const id = "mq" + ++MQN;
  const draw = () => {
    box.innerHTML = `<div class="mcq mq${st ? (st.ok ? " ok" : " bad") + " now" : ""}"><div class="chkq" id="${id}">${q.q}</div>${qCode(q)}
    ${q.o ? optsHTML(q, st, id)
      : `<div class="mtyped"><input type="text" class="chki" autocomplete="off" spellcheck="false" placeholder="${q.typed === "out" ? "Exactly what is printed" : "Your answer"}" aria-label="Your answer" aria-describedby="${id}"${st ? ` value="${esc(st.v)}" disabled` : ""}>${st ? typedMark(st) : `<button type="button" class="chkb">Check</button>`}</div>`}
    ${whyHTML(q, st)}</div>`;
    wideKeys(box);
  };
  const answer = (v, ok) => { if (st) return; st = { v, ok }; if (typeof haptic === "function") haptic(ok ? "tick" : "warn"); draw(); landOn($(".chkr", box), true); done(ok); };
  box.onclick = e => { const o = e.target.closest(".mopt"); if (o) return answer(+o.dataset.j, +o.dataset.j === q.a); if (e.target.closest(".chkb")) { const v = $(".chki", box).value; if (v.trim()) answer(v, chkOK(q, v)); } };
  box.onkeydown = e => { if (e.key === "Enter" && e.target.classList.contains("chki")) { e.preventDefault(); $(".chkb", box).click(); } };
  draw();
}
// a lesson's check questions (c.chk), in the shape miniQuiz takes
const chkQs = c => (c.chk || []).map(x => x.k === "pick" ? { q: x.q, o: x.o, a: +[].concat(x.a)[0], why: x.why || "" } : { q: x.q, code: x.code, typed: x.k, ans: x.a, why: x.why || "" });

// ---------- forms: how do you want to take this in? ----------
// Quick (two minutes, built from what every lesson has), Read (the full text) or Watch (the video).
// The choice is a setting (Settings → Learning → Lessons open as), so the next lesson opens the same way.
const FORMS = [["quick", "Quick", "quick"], ["read", "Read", "read"], ["watch", "Watch", "film"]];
const formOf = () => FORMS.some(f => f[0] === SET.form) ? SET.form : "read";
const readMin = c => Math.max(2, Math.round((((c.eli5 || "") + (c.lead || "") + (c.body || "") + (c.deep || "")).replace(/<[^>]+>/g, " ").split(/\s+/).length) / 180 + (c.ex || []).length));
function formsHTML(c) {
  const f = formOf(), v = bestVideo(c)[0], t = { quick: "2 min", read: readMin(c) + " min", watch: v ? (v.m || "video") : "no video" };
  return `<div class="lforms" role="group" aria-label="How do you want to learn this?"><span class="lf-ask">Learn it your way</span><div class="seg">${FORMS.map(([k, n, ic]) => `<button type="button" data-form="${k}" aria-pressed="${k === f}" class="${k === f ? "on" : ""}">${Ic(ic)} ${n} <em>${t[k]}</em></button>`).join("")}</div></div>`;
}
// Quick: the plain-words idea, the few things to know, one example and the mistake most people make.
// c.tl is a short version written for this.
function quickHTML(c, exHTML) {
  const ex = (c.ex || [])[0], pit = (c.pit || [])[0], keys = (c.keys || []).slice(0, 4);
  return `<div class="lquick lf lf-q">
  <div class="lq-b"><b class="lq-h">In plain words</b><div class="cbody">${c.tl || c.eli5 || (c.sum || "")}</div></div>
  ${keys.length ? `<div class="lq-b"><b class="lq-h">The ${keys.length === 1 ? "one thing" : keys.length + " things"} to know</b><ol class="lq-keys">${keys.map(k => `<li>${k}</li>`).join("")}</ol></div>` : ""}
  ${ex ? `<details class="lq-b lq-ex fd"><summary><span><b class="lq-h">One example</b>${ex.t ? `<span class="small">${esc(ex.t)}</span>` : ""}</span></summary>${exHTML(ex, "q")}</details>` : ""}
  ${pit ? `<div class="lq-b"><b class="lq-h">${Sh("careful")}The mistake most people make</b>${pit}</div>` : ""}
  <p class="small lq-more">That's the short version. <button type="button" class="linkb" data-form="read">Read the full lesson</button> for the reasons, the details and more examples.</p></div>`;
}
function setForm(el, c, f, save) {
  const L = $("#learn", el); if (!L) return; L.dataset.form = f;
  $$(".lforms [data-form]", el).forEach(b => { b.classList.toggle("on", b.dataset.form === f); b.setAttribute("aria-pressed", b.dataset.form === f); });
  // the video leads in Watch, and follows the picture in Read
  const v = $(".lvid", L), a = $(f === "watch" ? ".lvid-a" : ".lvid-b", L);
  if (v && a && a.nextElementSibling !== v) { if (a.parentNode.moveBefore) a.parentNode.moveBefore(v, a.nextSibling); else if (!$(".vframe", v)) a.after(v); }   // a player that is moved the old way begins again: it stays where it is until the lesson is opened next time
  if (f === "quick") pauseVids("#learn .lvid");   // it goes out of sight there, and its sound with it
  // the new text fades in; what is above it, and so the place on the page, stays
  if (save && Motion.some()) $$(":scope>.lf", L).forEach(x => { if (x.getClientRects().length) x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }); });
  if (save) { if (SET.form !== f) { SET.form = f; saveSettings(); } const o = $(".ld-alt", el); if (o) o.innerHTML = landAlt(c); }
  if (save && typeof drawToc === "function") setTimeout(drawToc, 40);   // the page's contents follow what is shown
}

// ---------- more depth: a worked example step by step, questions people ask, mistaken ideas ----------
// MORE({id, wk: {t, h, steps: [[title, html]]}, faq: [[question, answer]], myth: [[what people think, what is true]]})
// Up to 8 lessons of one domain share a file in content/depth/ (its list.js says which), fetched when one of them opens.
const DEPTHF = {}; if (typeof DEPTH_AT !== "undefined") for (const f in DEPTH_AT) for (const id of DEPTH_AT[f]) DEPTHF[id] = f;
const depthWait = () => `${Lgo("busy", 22)} Loading the worked example…`;
function depthHTML(c) {
  if (!c.wk && !c.faq && !c.myth) return DEPTHF[c.id] ? `<p class="small wwait" role="status" data-depth>${depthWait()}</p>` : "";
  const wk = c.wk, faq = c.faq || [], myth = c.myth || [];
  return `${wk ? `${H2("read", "Worked example, step by step")}<div class="wex wk"><h3>${wk.t}</h3>${wk.h || ""}${cstepsHTML(wk.steps, t => t)}</div>` : ""}
  ${faq.length ? `${H2("say", "Questions people ask")}<div class="faq">${faq.map(([q, a]) => `<details class="fd"><summary><span>${q}</span></summary><div class="cbody">${a}</div></details>`).join("")}</div>` : ""}
  ${myth.length ? `<div class="call trap slips myths"><b>${Sh("careful")}Mistaken ideas</b><dl>${myth.map(([w, r]) => `<div><dt>${/^["“]|["”]$/.test(w) ? w : `“${w}”`}</dt><dd>${r}</dd></div>`).join("")}</dl></div>` : ""}`;
}
function fillDepth(el, c) {
  const z = $("[data-depth]", el); if (!z) return;
  fetchContent(`content/depth/${DEPTHF[c.id]}.js`).then(() => {
    applyMore(); if (!z.isConnected) return;
    swapIn(z, depthHTML(c), n => { paintCode(n); wideKeys(n); }); if (typeof drawToc === "function") drawToc();
  }, () => { z.innerHTML = `The worked example couldn't be loaded. <button type="button" class="btn">Try again</button>`; $("button", z).onclick = () => { z.innerHTML = depthWait(); landOn(z); fillDepth(el, c); }; });
}

// ---------- recall cards: a lesson's key points and terms come back at growing gaps ----------
// They use the drill's schedule (srs, rate(), IVL), so "cards due" on Today counts them with the interview questions.
// One card asks for all the key points from memory; up to four ask for a term in your own words.
const recallQs = c => {
  const out = [];
  if ((c.keys || []).length) out.push({ k: c.id + "#k", c: c.id, rc: 1, q: `From memory: the ${c.keys.length} things to remember about <b>${esc(c.n)}</b>.`, a: `<ul>${c.keys.map(k => `<li>${k}</li>`).join("")}</ul>` });
  (c.gl || []).slice(0, 4).forEach(([t, d], i) => out.push({ k: c.id + "#g" + i, c: c.id, rc: 1, q: `In your own words: what is <b>${t}</b>?`, a: `<p>${d}</p>` }));
  return out;
};
const recallOn = c => !!(srs[c.id + "#k"] || srs[c.id + "#g0"]);          // has this lesson been scheduled?
const recallOf = c => recallOn(c) ? recallQs(c).filter(q => srs[q.k]) : [];
// lvl 2 (it landed): the first review is tomorrow. lvl 1 (shaky, or a wrong answer): later today, also for cards already scheduled.
// A sync keeps the later of two entries by their time t (js/store.js). A card sent back to today gets the time of that, so an older
// review on another device doesn't undo it. A new card has none: a review done elsewhere counts for more than starting again.
function scheduleRecall(c, lvl) {
  const now = Date.now(), soon = now + 4 * 3600e3; let n = 0;
  for (const q of recallQs(c)) {
    const s = srs[q.k];
    if (!s) { srs[q.k] = lvl === 2 ? { b: 1, n: 0, due: now + DAY } : { b: 0, n: 0, due: soon }; n++; }
    else if (lvl < 2 && s.due > soon) { s.b = 0; s.due = soon; s.t = now; n++; }
  }
  if (n) store.set("srs", srs);
  return n;
}
// neighbours in a review come from different lessons: mixing is harder in the moment and holds better
function interleave(qs) {
  const by = new Map(); for (const q of qs) { if (!by.has(q.c)) by.set(q.c, []); by.get(q.c).push(q); }
  const rows = [...by.values()], out = []; for (let i = 0; out.length < qs.length; i++) for (const r of rows) if (r[i]) out.push(r[i]);
  return out;
}

// ---------- "Did it land?": the end of Learn ----------
// One question from memory (when the lesson has check questions), then an honest rating. Got it and Shaky tick Learn;
// Lost doesn't, and offers the idea in another form. The rating, and whether the question was right, decide when
// the lesson's recall cards first come back. cst[id].u: 2 got it · 1 shaky · 0 lost.
const LANDN = [[2, "Got it"], [1, "Shaky"], [0, "Lost"]];
// the other ways to the same idea: all but the one that is shown
function landAlt(c) {
  const play = typeof PLAYER !== "undefined" && PLAYER.has(c.id);
  return `${formOf() !== "quick" ? `<button type="button" class="btn" data-form="quick">${Ic("quick")} The short version</button>` : `<button type="button" class="btn" data-form="read">${Ic("read")} The full text</button>`}${play ? `<button type="button" class="btn" data-jump=".pz">${Ic("toy")} See it move</button>` : ""}${bestVideo(c)[0] && formOf() !== "watch" ? `<button type="button" class="btn" data-form="watch">${Ic("film")} Watch the video</button>` : ""}<button type="button" class="btn" data-ai="simpler">${Ic("sync")} Ask an AI to explain it differently</button>`;
}
function landMsg(c) {
  const s = cst[c.id] || {}, w = walkOf(c.id), other = `<span class="ld-alt">${landAlt(c)}</span>`;
  if (s.u === undefined) return "";
  if (s.u === 0) return `<p><b>That's fine.</b> One explanation doesn't work for everyone. Try the same idea another way, then answer again:</p>${other}`;
  // the day of the cards themselves: the lesson can be opened again much later, and "in four hours" can be tomorrow
  const due = recallOf(c).map(q => srs[q.k].due), at = due.length ? Math.min(...due) : Date.now() + DAY, n = Math.round((plusDays(new Date(at), 0) - plusDays(new Date(), 0)) / DAY);
  return `<p>${s.u === 2 && !w.miss ? "<b>Good.</b>" : s.u === 2 ? "<b>Good, with one miss.</b> You got the question wrong, so it comes back sooner." : "<b>That's normal the first time.</b>"} This lesson's key points come back in <a href="#home">Today's plan</a> ${n > 0 ? inWords(n) : at > Date.now() ? "later today" : "today"}, then after longer and longer gaps.${s.u === 1 ? " One more pass in another form helps:" : ""}</p>${s.u === 1 ? other : ""}`;
}
function landHTML(c) {
  const s = cst[c.id] || {}, q = chkQs(c)[0];
  return `<div class="landed" id="landed"><div class="ld-h"><b class="hsh">${Sh("check")}Did it land?</b><span class="small">Your honest answer decides when this lesson comes back for review.</span></div>
  ${q ? `<div class="ld-q"><p class="small">First, one question. Answer from memory, without scrolling up.</p><div class="ld-qb"></div></div>` : ""}
  <div class="ld-seg" role="group" aria-label="Did it land?">${LANDN.map(([v, l]) => `<button type="button" data-u="${v}" aria-pressed="${s.u === v}" class="${s.u === v ? "on" : ""}">${l}</button>`).join("")}</div>
  <div class="ld-msg" aria-live="polite">${landMsg(c)}</div></div>`;
}
function wireLand(el, c, upd) {
  const box = $("#landed", el); if (!box) return;
  const q = chkQs(c)[0]; if (q) miniQuiz($(".ld-qb", box), q, ok => { walkOf(c.id).miss = !ok; });
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-u]"); if (!b) return; const u = +b.dataset.u;
    cst[c.id] = Object.assign({}, cst[c.id], { u, ut: Date.now() }); store.set("cst", cst);
    $$("[data-u]", box).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    if (u >= 1) { scheduleRecall(c, u === 2 && !walkOf(c.id).miss ? 2 : 1); if (!lessonSteps(c).st[0].ok) setMark(c.id, learnKey(c), true); }
    const m = $(".ld-msg", box); m.innerHTML = landMsg(c); if (Motion.some()) m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }); upd();
  });
  return () => {   // rated in another tab or on another device
    const u = (cst[c.id] || {}).u, on = $(".on[data-u]", box); if ((on ? +on.dataset.u : undefined) === u) return;
    $$("[data-u]", box).forEach(x => { x.classList.toggle("on", +x.dataset.u === u); x.setAttribute("aria-pressed", +x.dataset.u === u); }); $(".ld-msg", box).innerHTML = landMsg(c);
  };
}

// ---------- warm-up: two questions from the lesson before, asked again after a gap ----------
// Only questions already answered there, so nothing in its test is given away; the ones missed come first.
const warmFrom = c => { const L = lessonInfo(c.id); return (c.after && CI[c.after]) || (L && L.prev && L.prev.c) || null; };
function warmQs(c) {
  const p = warmFrom(c); if (!p) return [];
  const qs = mcqOf(p).filter(q => q.o && mcqSt[q.k]), day = Math.floor(Date.now() / DAY);
  const miss = qs.filter(q => !mcqSt[q.k].ok), rest = qs.filter(q => mcqSt[q.k].ok), turn = L => L.length ? L.slice(day % L.length).concat(L.slice(0, day % L.length)) : L;
  return miss.concat(turn(rest)).slice(0, 2);
}
function warmHTML(c) {
  const qs = warmQs(c), p = warmFrom(c); if (!qs.length) return "";
  return `<details class="warm fd" id="warm"><summary>${Sh("check")}<span><b>Warm-up: ${qs.length} question${qs.length > 1 ? "s" : ""} from “${esc(p.n)}”</b><span class="small">Half a minute. Getting it back out of your head is what keeps it there.</span></span></summary>
  <div class="warm-qs">${qs.map((q, i) => `<div class="warm-q" data-i="${i}"></div>`).join("")}</div><p class="small warm-r" role="status"></p></details>`;
}
function wireWarm(el, c) {
  const box = $("#warm", el); if (!box) return; const qs = warmQs(c), p = warmFrom(c); let n = 0, right = 0;
  $$(".warm-q", box).forEach((d, i) => miniQuiz(d, qs[i], ok => {
    n++; if (ok) right++; if (n < qs.length) return;
    logActivity("r");
    if (right < qs.length) scheduleRecall(p, 1);
    $(".warm-r", box).innerHTML = right === qs.length ? `<b>${right} of ${qs.length}.</b> It's still there. On to the new lesson.` : `<b>${right} of ${qs.length}.</b> That lesson's key points will come back in <a href="#home">Today's plan</a> later today. On to the new one.`;
  }));
}

// ---------- recall first: say the summary before reading it ----------
// The summary that you opened is still open after a reload. n: 1 opened, 0 ask again, nothing: as it was in this tab
const sumSeen = (c, n) => { const w = walkOf(c.id), k = "sum:" + c.id; if (n != null) w.sum = n; try { if (n == null) w.sum = +sessionStorage.getItem(k) || 0; else if (n) sessionStorage.setItem(k, "1"); else sessionStorage.removeItem(k); } catch (e) { /* then only as long as the page is open */ } };
// Shown until the summary is ticked. Settings → Learning → "Recall before the summary" turns it off.
const recallGate = c => { const w = walkOf(c.id); if (!HIST.move && (history.state || {}).tic == null) sumSeen(c, 0); else if (!w.sum) sumSeen(c); return SET.recall !== false && !w.sum && !lessonSteps(c).st.find(x => x.k === "recap").ok; };   // on the way back it is as you left it
const recallHTML = () => `<div class="recall1" id="recall1"><b>Before you read it: what do you remember?</b><p class="small">Say out loud, or type, the two or three things you would tell a friend about this lesson. Trying first, even badly, makes the summary stick much better than reading it straight away.</p>
  <textarea rows="3" class="rc-t" aria-label="What you remember" placeholder="Optional. It isn't saved or marked."></textarea><p class="acts"><button type="button" class="go" data-rc="1">Show the summary</button></p></div>`;
function wireRecall(el, c) {
  const g = $("#recall1", el), b = $(".rc-body", el); if (!g || !b) return;
  const show = () => { sumSeen(c, 1); g.hidden = true; b.hidden = false; if (typeof drawToc === "function") setTimeout(drawToc, 40); };
  g.addEventListener("click", e => { if (e.target.closest("[data-rc]")) { show(); landOn(b, true); logActivity("x"); } });
  // ticking "I've read the summary" opens it too
  const t = $('#recap input[data-mark="sm"]', el); if (t) t.addEventListener("change", () => { if (t.checked) show(); });
}

// ---------- the next step: one answer at any moment ----------
// { t: what to do, s: a few words more, to: a place on this page (CSS selector) or href: another page }
function nextStep(c) {
  const S = lessonSteps(c), by = k => S.st.find(x => x.k === k), L = lessonInfo(c.id), w = walkOf(c.id);
  const lr = by("learn"), pr = by("practice"), ts = by("test"), rc = by("recap");
  const pp = typeof PLAYER !== "undefined" && PLAYER.has(c.id) ? PLAYER.progress(c.id) : null;
  if (lr && !lr.ok) {
    const f = formOf();
    if (!w.read) return { t: f === "quick" ? "Read the short version" : f === "watch" ? "Watch the video" : "Read the idea", s: pp ? "then see it move" : "then say if it landed", to: "#learn", first: 1 };
    if (pp && !pp.done) return { t: "See it move", s: "the same idea as a picture you step through", to: ".pz" };
    return { t: "Did it land?", s: "one question, then on to the practice", to: "#landed" };
  }
  if (pr && !pr.ok) {
    const ex = c.exr && PBI[c.exr]; if (ex && !solved[ex.id]) return { t: "Exercise: " + shortT(ex), s: "fill the blanks or fix the bug", href: "#solve-" + ex.id };
    const x = lessonList(c).find(x => x.t < 3 && !itemDone(c, x));
    if (x && x.p) return { t: `Level ${x.t + 1}: ${shortT(x.p)}`, s: pr.d ? `${pr.d} of ${pr.t} done` : `the first of ${pr.t}`, href: "#solve-" + x.p.id };
    if (x) return { t: `Level ${x.t + 1}: ${String(x.x[0]).replace(/<[^>]+>/g, "")}`, s: "a written task", to: `.xr[data-i="${x.i}"]` };
  }
  if (ts && !ts.ok) return { t: `Test yourself: ${ts.t - ts.d} question${ts.t - ts.d === 1 ? "" : "s"} left`, s: "your first answer counts", to: ts.d ? "#test .mcq:not(.ok):not(.bad)" : "#test" };
  if (rc && !rc.ok) return { t: "Recall, then read the summary", s: "the last step", to: "#recap" };
  if (L) { const X = chState(L.ch); if (X.all && !X.done) return { t: `Chapter ${L.ch.no} checkpoint`, s: "the last thing this chapter needs", href: "#cp-" + L.ch.no, done: 1 }; }
  const nx = around(c.id).next; if (nx) return { t: "Next lesson: " + nx.c.n, s: "lesson " + nx.num, href: "#c-" + nx.c.id, done: 1 };
  return { t: "Back to the course", s: "", href: "#course", done: 1 };
}
function nextHTML(c) {
  const n = nextStep(c);
  return `<span class="ln-l vh">${n.done ? "Lesson done" : n.first ? "Start" : "Next"}</span><a class="btn go ln-b${n.done ? " fin" : ""}" href="${esc(n.href || "#c-" + c.id)}"${n.to ? ` data-jump="${esc(n.to)}"` : ""}>${esc(n.t)} ${Ic("fwd")}</a>${n.s ? `<span class="small ln-s">${esc(n.s)}</span>` : ""}`;
}
// the interactive part's place in the lesson's to-do line (it isn't one of the four steps: a bonus, like level 4)
function playChip(c) {
  if (typeof PLAYER === "undefined" || !PLAYER.has(c.id)) return "";
  const p = PLAYER.progress(c.id);
  return `<a href="#c-${c.id}" class="pchip bonus${p.done ? " ok" : ""}" data-jump=".pz">${p.done ? `${Ic("check")}Played${p.of ? `, ${p.goals} of ${p.of} challenges` : ""}` : "See it move"}</a>`;
}
// everything on the lesson page that the walkthrough adds: called once, after the page is drawn
function wireWalk(el, c, upd) {
  const far = wireLand(el, c, upd); wireWarm(el, c); wireRecall(el, c);
  setForm(el, c, formOf());
  el.onclick = e => {
    // only the buttons: the Learn section carries data-form too, for the styles
    const f = e.target.closest("button[data-form]"); if (f) { setForm(el, c, f.dataset.form, true); if (!f.closest(".lforms")) jumpTo($("#learn", el)); upd(); return; }
    const j = e.target.closest("[data-jump]"); if (j) { e.preventDefault(); let t = null; try { t = $(j.dataset.jump, el); } catch (x) { /* a selector that fits nothing */ } if (t) { if (t.tagName === "DETAILS") t.open = true; jumpTo(t); } return; }
    const a = e.target.closest("[data-ai]"); if (a) { const b = $(`#c-aitabs [data-m="${a.dataset.ai}"]`, el); if (b) { if (!b.classList.contains("on")) b.click(); jumpTo($("#explain", el)); } }
  };
  // "Read the idea" is done once the explanation has been scrolled past: then the next step is the picture, or "Did it land?"
  const mark = $(".lbridge", el) || $("#landed", el), w = walkOf(c.id), rk = "read:" + c.id;
  try { if (sessionStorage.getItem(rk)) w.read = 1; } catch (e) { /* no storage: it is asked for once more */ }   // a reload keeps it
  if (mark && !w.read && "IntersectionObserver" in window) { const io = new IntersectionObserver(L => { if (L.some(x => x.isIntersecting)) { io.disconnect(); w.read = 1; try { sessionStorage.setItem(rk, "1"); } catch (e) { /* the same */ } upd(true); } }, { rootMargin: "0px 0px -35% 0px" }); io.observe(mark); }
  return far;
}
document.addEventListener("tic:play", () => { const el = $("#concept"); if (el && el._upd) el._upd(true); });
