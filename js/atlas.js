"use strict";
// Tech Atlas: every domain of tech, from level 0 to expert.
// Domains (DOMS) hold concepts (CONS). Each concept has a plain explanation, a verified
// video, interview questions with follow-ups, and links to practice. Questions feed a
// spaced-repetition drill; everything you do feeds the tracker and the Today plan.
// Loaded before app.js; atlasBoot() runs from app.js once the shared helpers exist.

const LV = [
  ["L0", "Zero", "Never seen it. What is it, in plain words?"],
  ["L1", "Foundations", "You can explain it and use it in simple cases."],
  ["L2", "Interview-ready", "What interviews ask junior and mid-level engineers: trade-offs, edge cases, follow-ups."],
  ["L3", "Deep", "How it works inside. Senior interviews and real production work."],
  ["L4", "Expert", "Frontier and specialist knowledge."],
];
const STN = ["Not started", "In progress", "Done", "Mastered"];
const DAY = 864e5, IVL = [0, 1, 3, 7, 16, 35, 90]; // days per box

let CI = {}, DI = {}, CBYD = {};
let cst = {}, srs = {}, alog = {}, aiq = {};

function atlasLoad() {
  PROGC = new Map(); CHST = new Map();   // the remembered progress of lessons and chapters (course.js) belongs to the old data
  cst = store.get("cst", {}); srs = store.get("srs", {}); alog = store.get("alog", {}); aiq = store.get("aiq", {});
  if (typeof mcqSt !== "undefined") { mcqSt = mcqLive(); xatt = store.get("xatt", {}); xdone = store.get("xdone", {}); }
}
const dayKey = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"), today = () => dayKey(new Date());
function logActivity(kind, n = 1) {
  const t = today(); alog[t] = alog[t] || {}; alog[t][kind] = (alog[t][kind] || 0) + n; store.set("alog", alog);
}
function streak() {
  let n = 0; const d = new Date();
  if (!alog[today()]) d.setDate(d.getDate() - 1);
  for (;;) {
    if (!alog[dayKey(d)]) break; n++; d.setDate(d.getDate() - 1);
  }
  return n;
}

// ---------- questions & scores ----------
function conQs(c) {
  const base = (c.q || []).map((q, i) => Object.assign({ k: c.id + "#" + i, c: c.id }, q));
  // saved with its special characters written out already; in an imported file there could be anything, so no tag of its own gets through
  const text = s => String(s).replace(/[<>"']/g, esc), extra = (aiq[c.id] || []).map((q, i) => ({ k: c.id + "#ai" + i, c: c.id, ai: true, q: text(q.q), a: text(q.a), f: (q.f || []).map(x => x.map(text)) }));
  return base.concat(extra);
}
// ---------- lesson progress: a lesson is done when everything in it is done ----------
// Items: every practice problem (coding problems pass their tests, written tasks have an attempt),
// the Learn exercise (if the lesson has one), and every Test-yourself question answered.
// Test-yourself answers. A reset is written down (mcqx: question -> when), so that after a sync an answer another
// device still has doesn't come back: answers given before the reset are left out.
const mcqLive = () => { const m = store.get("mcq", {}), x = store.get("mcqx", {}); for (const k in x) if (m[k] && (+m[k].t || 0) <= x[k]) delete m[k]; return m; };
const mcqReset = ks => { const x = store.get("mcqx", {}), now = Date.now(); for (const k of ks) { delete mcqSt[k]; x[k] = now; } store.set("mcqx", x); store.set("mcq", mcqSt); };
let mcqSt = mcqLive(), xatt = store.get("xatt", {});
// The four levels of practice, like getting good with a tool. Which problem sits where: content/practice/levels.js.
const PLEVELS = [["Learn the tool", "Just this lesson's idea, on its own."], ["Use it", "The same idea in a new situation."],
  ["Combine it", "This lesson plus earlier ones."], ["Master it", "Unusual uses, few clues. A bonus."]];
// short names for the "also uses" chips
const ALSO = { "dsa.recursion": "Recursion", "dsa.bits": "Bits", "dsa.queue": "Queues", "dsa.stack": "Stacks", "dsa.sort": "Sorting", "dsa.hashing": "Hash maps", "dsa.bsearch": "Binary search",
  "dsa.heap": "Heaps", "dsa.matrix": "Grids", "dsa.graph": "Graphs", "dsa.dp": "Dynamic programming", "dsa.unionfind": "Union-find", "dsa.prefix": "Prefix sums", "dsa.ll": "Linked lists", "dsa.trie": "Tries",
  "swe.regex": "Regular expressions", "py.sorting": "Sorting", "py.dicts": "Dictionaries", "py.comprehension": "Comprehensions", "py.strings": "Strings", "py.errors": "Exceptions", "py.collections": "Collections",
  "py.classes": "Classes", "py.files": "Files", "db.joins": "Joins", "db.groupby": "GROUP BY", "db.window": "Window functions", "db.sql": "SQL basics", "db.cte": "CTEs", "sec.hashing": "Hashing",
  "pydeep.generators": "Generators", "pydeep.decorators": "Decorators", "pydeep.typing": "Dataclasses" };
// lists show the kind of problem as a tag, so the title doesn't need to repeat it
const shortT = p => p.t.replace(/ \((?:fill the blanks|fix the bugs?)\)$/i, "");
const alsoHTML = (ids, link) => (ids || []).filter(k => CI[k]).map(k => { const n = esc(ALSO[k] || CI[k].n); return link ? `<a class="chip also" href="#c-${k}" title="Also uses: ${esc(CI[k].n)}">+ ${n}</a>` : `<span class="also" title="Also uses: ${esc(CI[k].n)}">+ ${n}</span>`; }).join("");
// Test yourself: the lesson's multiple-choice questions, or (until written) its check questions.
function mcqOf(c) {
  // c.mcq mixes three kinds: [question, [options], answer, why] (multiple choice), {k:"out", q, code, a, why}
  // (type what the code prints) and {k:"val", q, code, a, why} (a short typed answer about the code);
  // {k:"pick", q, code, o, a, why} is multiple choice about a code snippet.
  if ((c.mcq || []).length) return c.mcq.map((x, i) => Array.isArray(x) ? { k: c.id + "#m" + i, q: x[0], o: x[1], a: +x[2], why: x[3] || "" }
    : x.k === "pick" ? { k: c.id + "#m" + i, q: x.q, code: x.code, o: x.o, a: +x.a, why: x.why || "" }
    : { k: c.id + "#m" + i, q: x.q || (x.k === "out" ? "What does this print?" : ""), code: x.code, typed: x.k, ans: x.a, why: x.why || "" });
  return (c.chk || []).map((x, i) => x.k === "pick" ? { k: c.id + "#c" + i, q: x.q, o: x.o, a: +[].concat(x.a)[0], why: x.why || "" }
    : { k: c.id + "#c" + i, q: x.q, typed: x.k, ans: x.a, why: x.why || "" });
}
// The lesson's practice in one order, level by level (t: 0 to 3), without the exercise (it has its own place in Learn).
function lessonList(c) {
  const out = [], xr = c.xr || [], seen = new Set();
  const addX = (i, t) => { if (xr[i] && !seen.has("~" + i)) { seen.add("~" + i); out.push({ x: xr[i], i, t }); } };
  coursePractice();
  (typeof LEVELS !== "undefined" && LEVELS[c.id] || []).forEach((L, t) => L.forEach(({ k, also }) => {
    if (k[0] === "~") return addX(+k.slice(1), t);
    if (k !== c.exr && PBI[k]) { seen.add(k); out.push({ p: PBI[k], t, also }); }
  }));
  // anything not placed by hand yet: by difficulty
  for (const p of coursePractice()[c.id] || []) if (!seen.has(p.id) && p.id !== c.exr) out.push({ p, t: { E: 0, M: 1, H: 3 }[p.d] ?? 1, also: [] });
  xr.forEach((x, i) => addX(i, 2));
  return out.map((x, i) => [x, i]).sort((a, b) => a[0].t - b[0].t || a[1] - b[1]).map(x => x[0]);
}
const xrKey = (c, i) => c.id + "#" + i;
const xrDone = (c, i) => !!(xatt[xrKey(c, i)] || xdone[xrKey(c, i)]);
function lessonProg(c) {
  const L = lessonList(c), pr = L.filter(x => x.p), xr = L.filter(x => x.x);
  const qs = mcqOf(c), ans = qs.filter(q => mcqSt[q.k]), right = ans.filter(q => mcqSt[q.k].ok);
  const ex = c.exr && PBI[c.exr] ? PBI[c.exr] : null;
  const r = { p: [pr.filter(x => solved[x.p.id]).length, pr.length], x: [xr.filter(x => xrDone(c, x.i)).length, xr.length],
    q: [ans.length, qs.length, right.length], e: ex ? [solved[ex.id] ? 1 : 0, 1] : [0, 0] };
  r.done = r.p[0] + r.x[0] + r.q[0] + r.e[0]; r.total = r.p[1] + r.x[1] + r.q[1] + r.e[1];
  return r;
}
const visited = c => { const s = cst[c.id] || {}; return !!(s.o || s.s || s.v || s.r || s.sm); };
// ---------- the 4 steps of a lesson: what "done" means ----------
// Learn: tick "Watched" (or "I've read it" when the lesson has no video).
// Practice: the exercise plus levels 1 to 3, written tasks included (level 4 is a bonus).
// Test yourself: answer every question.  Summary: tick "I've read the summary".
// Each step is an equal share of the lesson's bar; a step with nothing in it is left out.
// Unticking a box or resetting answers takes the bar back down.
// Lessons opened before this version went live (1 January 2027) and finished under the old rule (every item done) keep their Learn and Summary ticks until unticked.
const learnKey = c => bestVideo(c)[0] ? "v" : "r";
const itemDone = (c, x) => x.p ? !!solved[x.p.id] : xrDone(c, x.i);
function lessonSteps(c) {
  const g = lessonProg(c), s = cst[c.id] || {}, L = lessonList(c), old = !(s.o > Date.UTC(2027, 0, 1, 6)) && g.total > 0 && g.done === g.total;
  const tick = k => s[k] === undefined ? (old ? 1 : 0) : (s[k] ? 1 : 0);
  const lk = learnKey(c), core = L.filter(x => x.t < 3), hard = L.filter(x => x.t === 3), ex = c.exr && PBI[c.exr];
  const st = [
    { k: "learn", n: "Learn", d: lk === "v" ? Math.max(tick("v"), s.r ? 1 : 0) : tick("r"), t: 1 },
    { k: "practice", n: "Practice", d: core.filter(x => itemDone(c, x)).length + (ex && solved[ex.id] ? 1 : 0), t: core.length + (ex ? 1 : 0) },
    { k: "test", n: "Test yourself", d: g.q[0], t: g.q[1] },
    { k: "recap", n: "Summary", d: tick("sm"), t: 1 },
  ].filter(x => x.t > 0);
  st.forEach(x => { x.f = x.d / x.t; x.ok = x.d >= x.t; });
  return { st, lk, f: st.reduce((a, x) => a + x.f, 0) / st.length, done: st.every(x => x.ok),
    hard: [hard.filter(x => itemDone(c, x)).length, hard.length], q: g.q };
}
// 0 not started · 1 in progress · 2 done (all 4 steps) · 3 mastered (done, level 4 too, every question right)
function conStatus(c, S = lessonSteps(c)) {
  if (S.done) return S.hard[0] === S.hard[1] && S.q[2] === S.q[1] ? 3 : 2;
  return S.f > 0 || visited(c) ? 1 : 0;
}
// ---------- progress that moves ----------
// Rings, bars, numbers and marks have a name (data-g) and a value (data-v). The first time one is in view it fills in the logo's two
// steps; later it moves only when it has changed, from the value seen last (SHOWN) to the new one. The page itself holds the true value.
const SHOWN = new Map(), RC = 2 * Math.PI * 15.5;
const p100 = f => f >= 1 ? 100 : Math.min(99, Math.round(f * 100));   // 100 only when it's really finished
const MOVES = (() => {
  const go = (e, frames, duration, delay, o) => e.animate(frames, { duration, delay, fill: "backwards", easing: "ease-out", ...o }), soft = { easing: Motion.EASE };
  const two = (e, f, a, b) => go(e, [[0, 0], [.44, .56], [.52, .6], [1, 1]].map(([offset, x]) => ({ ...f(a + (b - a) * x), offset, ...soft })), 1050, 160);
  const size = (k, offset, opacity = 1) => ({ opacity, transform: `scale(${k})`, offset });
  return {
    ring: (e, a = 0, b) => { const n = $(".num", e), tick = $("b", e); return [b && two($(".rfg", e), x => ({ strokeDasharray: `${x / 100 * RC} ${RC}` }), a, b), n ? MOVES.num(n, a, b)[0] : tick && go(tick, [size(.4, 0, 0), size(.4, .6, 0), size(1, 1)], 1150, 160)]; },
    pbar: (e, a = 0, b) => [b && two(e.firstElementChild, x => ({ transform: `scaleX(${x / b})` }), a, b)],
    num: (e, a = 0, b) => [two(e, x => ({ "--n": Math.round(x) }), a, b)],
    stairs: (e, a) => [a === undefined && go(e, [[100, 0], [42, .44], [38, .52], [-4, 1]].map(([x, offset]) => ({ clipPath: `inset(-9px ${x}% -9px -4px)`, offset })), 900, 160, soft)],
    // From here on only a change moves: the course page has 398 marks. A mark: the old one shrinks, the new one steps out of it
    pip: (e, a, b) => {
      if (a === undefined) return [];
      const look = (x, k, offset) => ({ ...size(k, offset), borderColor: x >= 2 ? "var(--ok)" : "var(--pipbd)", background: x >= 2 ? "var(--ok)" : `conic-gradient(var(--ok) ${Math.round(x * 360)}deg,transparent 0)` });
      return [go(e, [look(a, 1, 0), look(a, .6, .3), look(b, .6, .31), look(b, 1.35, .64), look(b, 1, 1)], 700, 620), b >= 2 && go(e, [size(.2, 0, 0), size(.2, .31, 0), size(1, .7), size(1, 1)], 700, 620, { pseudoElement: "::after" })];
    },
    // a thing on today's list is done: its sign gives way to a tick that draws itself
    tick: (e, a, b) => a === undefined || !b ? [] : [go(e, [size(.7, 0), size(1.12, .5), size(1, 1)], 520, 360), go($("path", e), [-23, 0].map(x => ({ strokeDasharray: "23 23", strokeDashoffset: x })), 420, 520)],
    // one more leaf of a checkpoint's rule steps in from the lower left
    leaf: (e, a, b) => a === undefined || !b ? [] : [go(e.firstChild, [[0, 9, .3], [1, 2, .8, .44], [1, 0, 1]].map(([opacity, x, k, offset]) => ({ opacity, transform: `translate(${-x}px,${x}px) scale(${k})`, ...(offset ? { offset } : {}) })), 640, 420, soft)],
  };
})();
let growIO = null, growA = [];   // growA: the moves. One that still waits when its page is drawn anew is dropped, or it would keep the old drawing in memory
function grow(root) {
  if (growIO) growIO.disconnect(); growIO = null; growA.forEach(x => x.playState === "paused" && x.cancel()); growA = [];
  const full = Motion.full() && "IntersectionObserver" in window, wait = new Map();
  for (const e of $$("[data-g]", root)) {
    const k = e.dataset.g, v = +e.dataset.v, was = SHOWN.get(k); if (was === v) continue;
    const a = full ? MOVES[e.dataset.mv || e.classList[0]](e, was, v).filter(Boolean) : [];
    if (a.length) { growA.push(...a); a.forEach(x => x.pause()); wait.set(e, () => { SHOWN.set(k, v); a.forEach(x => Motion.full() ? x.play() : x.finish()); }); } else SHOWN.set(k, v);
  }
  if (!wait.size) return;
  const io = growIO = new IntersectionObserver(L => { for (const x of L) if (x.isIntersecting && wait.has(x.target)) { io.unobserve(x.target); wait.get(x.target)(); wait.delete(x.target); } });
  // on the way Back the page first goes to where it was: what lies above that spot keeps its move for later
  setTimeout(() => { if (growIO === io) for (const e of wait.keys()) io.observe(e); }, HIST.lock ? 360 : 0);
}
addEventListener("beforeprint", () => { if (growIO) document.getAnimations().forEach(a => { if (a.playState === "paused") a.cancel(); }); });   // paper shows the true values
// a number for grow(): it counts from the last value to n. The text itself is always n. The counter of the styles knows no commas, so from 1,000 on the number stands still
const Cnt = (n, key) => n > 999 ? `<span data-v="${n}">${nf(n)}</span>` : `<span class="num by"${key ? ` data-g="${key}" data-v="${n}"` : ""} style="--to:${n}"><span class="vh">${n}</span></span>`;
// a progress ring: f from 0 to 1, with the percentage in it (from 30 pixels on) or a tick. key: its name for grow(). sub: a few words under the number
function ringSVG(f, size = 56, label, key, sub) {
  const done = f >= 1, p = p100(f);
  return `<span class="ring${done ? " done" : ""}" style="--rs:${size}px;--f:${Math.min(1, f).toFixed(3)}" role="img" aria-label="${label || p + "% done"}" data-f="${p}"${key ? ` data-g="${key}" data-v="${p}"` : ""}><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.5" class="rbg"/><circle cx="18" cy="18" r="15.5" class="rfg" stroke-dasharray="${(RC * Math.min(1, f)).toFixed(2)} ${RC.toFixed(2)}"/></svg>${done ? `<b>${Ic("check")}</b>` : size < 30 ? "" : `<b>${key ? Cnt(p) : p}%</b>`}${sub && !done ? `<small>${sub}</small>` : ""}</span>`;
}
// tick or untick one of a lesson's boxes (v watched, r read it, sm read the summary)
function setMark(id, k, on) {
  const was = conStatus(CI[id]) >= 2;
  cst[id] = Object.assign({}, cst[id], { [k]: on ? 1 : 0 }, k === "v" && !on ? { r: 0 } : {}); store.set("cst", cst);
  if (on) logActivity(k === "v" ? "v" : "l");
  $$(`input[data-mark="${k}"][data-cid="${id}"]`).forEach(x => { x.checked = !!on; });
  if (typeof haptic === "function") haptic("press");
  document.dispatchEvent(new CustomEvent("tic:prog", { detail: { id, was } }));
}
function domScore(d) { const cs = CBYD[d.id] || []; return cs.length ? cs.reduce((a, c) => a + progOf(c).S.f, 0) / cs.length : 0; }
// The highest level whose lessons are all done. A level without lessons doesn't count: nobody has reached anything before the first lesson.
function domLevel(d) {
  let lv = -1;
  for (let L = 0; L <= 4; L++) {
    const cs = (CBYD[d.id] || []).filter(c => c.lv === L);
    if (!cs.length) continue;
    if (cs.every(c => progOf(c).s >= 2)) lv = L; else break;
  }
  return lv;
}
function dueQs(filter) {
  const now = Date.now(), out = [];
  for (const c of CONS) { if (filter && !filter(c)) continue; for (const q of conQs(c).concat(recallOf(c))) { const s = srs[q.k]; if (s && s.due <= now) out.push(q); } }
  return out.sort((a, b) => srs[a.k].due - srs[b.k].due);
}
function rate(k, r) { // r: 0 again, 1 hard, 2 good, 3 easy
  const s = srs[k] || { b: 0, n: 0 }; const now = Date.now();
  if (r === 0) { s.b = 0; s.due = now + 5 * 60e3; }
  else if (r === 1) { s.b = Math.max(1, s.b); s.due = now + Math.max(1, IVL[s.b] / 2) * DAY; }
  else { s.b = Math.min(6, s.b + (r === 3 ? 2 : 1)); s.due = now + IVL[s.b] * DAY; }
  s.n = (s.n || 0) + 1; s.l = r; s.t = now; srs[k] = s; store.set("srs", srs); logActivity("r");
}
// a gap in days, as people say it; and what a rating means for a card
const inWords = d => d <= 1.2 ? "tomorrow" : d < 14 ? Math.round(d) === 7 ? "in a week" : `in ${Math.round(d)} days` : d < 60 ? `in ${Math.round(d / 7)} weeks` : `in ${Math.round(d / 30)} months`;
const nextIn = (k, r) => { const b = (srs[k] || { b: 0 }).b; return r === 0 ? "in 5 minutes" : inWords(r === 1 ? Math.max(1, IVL[Math.max(1, b)] / 2) : IVL[Math.min(6, b + (r === 3 ? 2 : 1))]); };

// ---------- the learning path ----------
// [part, concept, chapter] in course order (js/course.js builds the syllabus)
function pathList() { return courseLessons().map(l => [l.P.p, l.c, l.ch]); }
// the two buttons at the end of a lesson: on your own path, the neighbours there
function lessonNav(c) { const A = around(c.id), prev = A.prev && A.prev.c, next = A.next && A.next.c; return `${prev ? `<a class="btn" href="#c-${prev.id}">${Ic("back")}<span><small>Previous lesson</small>${esc(prev.n)}</span></a>` : "<span></span>"}${next ? `<a class="btn" href="#c-${next.id}"><span><small>Next lesson</small>${esc(next.n)}</span>${Ic("fwd")}</a>` : `<a class="btn" href="#course">Back to the course</a>`}`; }
const nextConcept = () => (nextLesson() || {}).c || null;

// ---------- small render helpers ----------
// a name in a card or a row, as text without tags: no line ends in the middle of "real-world" or "mid-level", and none begins with a slash
const oneWord = t => t.replace(/\S+-\w\S*/g, '<span class="nb">$&</span>').replace(/ \/ /g, "&nbsp;/ ");
// the one mark for a lesson's state: empty ring, part-filled ring, green tick (done), green star (mastered). id: the lesson, for grow()
const pipG = (id, s, f) => ` data-g="p:${id}" data-v="${s >= 2 ? s : f.toFixed(2)}"`;
const stDot = (s, f, id) => `<i class="pip std s${s}" style="--f:${s >= 2 ? 1 : f !== undefined ? f.toFixed(2) : s ? .5 : 0}" role="img" aria-label="${STN[s]}" title="${STN[s]}"${id ? pipG(id, s, f) : ""}></i>`;
const eyeDot = (...a) => stDot(...a).replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"');   // where the word stands beside the dot: a screen reader would say it twice
const pct = x => Math.round(x * 100) + "%";
// Video cards. Not everyone can reach YouTube (blocked at work, school or in their country), so:
//  - every card links to YouTube AND to an Invidious mirror (an open-source front-end that streams the
//    same video from its own servers), and Settings → Learning → Videos picks which one a click plays;
//  - on "Automatic" the site checks once whether YouTube is reachable, and opens lectures from open archives on the page if not;
//  - every video has a written summary next to it (concept key points, problem walkthroughs), opened
//    automatically when YouTube is unreachable or videos are set to "Text only".
// Inside the Claude artifact remote images and other sites' iframes are blocked, so cards are plain links.
const inArtifact = () => !!(window.claude && typeof window.claude.use === "function");
const INV_HOSTS = ["yewtu.be", "inv.nadeko.net", "invidious.nerdvpn.de", "invidious.tiekoetter.com"];
let YT_OK = null;            // null = not checked yet, true / false after the check
const vSet = k => (typeof SET !== "undefined" && SET[k]) || "";
function invHost() { const h = vSet("vinst"); return INV_HOSTS.includes(h) ? h : INV_HOSTS[0]; }
// "lec" = YouTube is out of reach: lectures and talks from open archives that play on the page itself.
function vSrc() { const s = vSet("vsrc") || "auto"; return s === "auto" ? (YT_OK === false ? "lec" : "yt") : s; }
const ytUrl = y => "https://www.youtube.com/watch?v=" + encodeURIComponent(y);
const invUrl = y => "https://" + invHost() + "/watch?v=" + encodeURIComponent(y);
const vidUrl = y => vSrc() === "inv" ? invUrl(y) : ytUrl(y);
const vidOpen = () => vSrc() === "text" || vSrc() === "lec" || YT_OK === false;   // open the written summaries by default?
const lecFirst = () => vSrc() === "lec" || vSrc() === "inv" || YT_OK === false;   // open the lecture block by default?
function vidCard(v, cid) {
  if (!v) return "";
  const url = vidUrl(v.y), inv = vSrc() === "inv";
  const img = inArtifact() ? "" : `<img loading="lazy" alt="" src="${inv ? "https://" + invHost() + "/vi/" : "https://i.ytimg.com/vi/"}${esc(v.y)}/mqdefault.jpg" onerror="this.remove()">`;
  return `<div class="vcard" data-y="${esc(v.y)}"${v.ne ? ' data-ne="1"' : ""}><a class="vthumb" href="${url}" target="_blank" rel="noopener" aria-label="Play: ${esc(v.t)}"><span class="vcover"><b>${esc(v.c)}</b><span>${esc(v.t)}</span></span>${img}<span class="vplay">${Ic("play")}</span>${v.m ? `<span class="vlen">${esc(v.m)}</span>` : ""}</a>
  <div class="vmeta"><div class="vt"><b>${esc(v.t)}</b><span class="small">${esc(v.c)}${v.m ? "&nbsp;· " + esc(v.m) : ""}</span></div><div class="vlinks"><a class="btn vyt" href="${ytUrl(v.y)}" target="_blank" rel="noopener">YouTube${Ic("ext")}</a><a class="btn vinv" href="${invUrl(v.y)}" target="_blank" rel="noopener" title="Watch the same video through an Invidious mirror. Volunteer mirrors are often down or ask for a bot check: the university lectures on this page are the reliable option.">Mirror${Ic("ext")}</a>${cid ? `<label class="small vw"><input type="checkbox" data-mark="v" data-cid="${esc(cid)}" ${CI[cid] && lessonSteps(CI[cid]).st[0].ok ? "checked" : ""}> Watched</label>` : ""}</div></div></div>`;
}
// ---------- Lectures that play without YouTube ----------
// NOVID (content/atlas/novid.js, built by tools/novideo.py) maps a lesson to full lectures and talks.
// Their own archives serve them as plain video files, so they play in a <video> tag on this page.
// keys: lesson ids, best first; open: start expanded; max: how many lectures to list.
function novidItems(keys, max) {
  const seen = new Set(), out = [];
  for (const k of keys || []) for (const v of (typeof NOVID !== "undefined" && NOVID[k]) || []) if (!seen.has(v.u)) { seen.add(v.u); out.push(v); }
  return out.slice(0, max || 4);
}
const novidUni = v => /^(Harvard|MIT|UC Berkeley|CMU|ETH|University|Washington University)\b|NPTEL/.test(v.s) && !/\b(talk|seminar|interview)\b/.test(v.s);   // a lecture of a university course? otherwise a talk
function novidWhat(vs) {
  const n = vs.length, u = vs.filter(novidUni).length;
  return u === n ? (n === 1 ? "a university lecture" : n + " university lectures") : u ? n + " lectures and talks" : n === 1 ? "a talk" : n + " talks";
}
// at: [from, to] or [from], in minutes: the part of a long lecture that fits the lesson. The video starts there.
const novidAt = v => v.at && v.at[0] ? "#t=" + v.at[0] * 60 : "";
const novidPart = v => !v.at[1] ? `from minute ${v.at[0]}` : v.at[0] ? `minutes ${v.at[0]} to ${v.at[1]}` : `the first ${v.at[1]} minutes`;
function novidHTML(keys, open, max) {
  const vs = novidItems(keys, max); if (!vs.length) return "";
  return `<details class="nvb fd" data-nv${open || lecFirst() ? " open" : ""}><summary>${Ic("lecture")}<span>Watch without YouTube: ${novidWhat(vs)} on this</span></summary>
  <p class="small">Full lectures and talks from universities, conferences and other open archives. They play from there, not from YouTube. Press play to watch here.${vs.some(v => v.at) ? " Where the part on this topic is named, the video starts there." : vs.some(v => !v.m || v.m > 40) ? " They are long: use the timeline to skip to the part you need." : ""}</p>
  <div class="nvl">${vs.map(v => `<div class="nv" data-u="${esc(v.u)}"${v.lo ? ` data-lo="${esc(v.lo)}"` : ""}${v.alt ? ` data-alt="${esc(v.alt)}"` : ""}${v.at ? ` data-at="${novidAt(v)}"` : ""}><button type="button" class="nvp" aria-label="Play: ${esc(v.t)}${v.at ? ", " + novidPart(v) : ""}">${Ic("play")}</button><div class="nvm"><b>${esc(v.t)}</b><span class="small">${esc(v.s)}${v.m ? `&nbsp;· ${v.m} min` : ""}</span>${v.at ? `<span class="small">The part on this topic: <b>${novidPart(v)}</b></span>` : ""}<span class="small nvx"><a href="${esc(v.u) + novidAt(v)}" target="_blank" rel="noopener">Open video${Ic("ext")}</a>${v.lo ? `&nbsp;· <a href="${esc(v.lo) + novidAt(v)}" target="_blank" rel="noopener" title="360p: a much smaller download for slow connections">Small file${Ic("ext")}</a>` : ""}${v.pg ? `&nbsp;· <a href="${esc(v.pg)}" target="_blank" rel="noopener">${novidUni(v) ? "Course page" : "More about it"}${Ic("ext")}</a>` : ""}</span></div></div>`).join("")}</div></details>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest(".nvp"); if (!b) return;
  const row = b.closest(".nv"), at = row.dataset.at || "", slow = navigator.connection && /(^|-)2g$/.test(navigator.connection.effectiveType || "");
  const v = document.createElement("video");
  v.controls = true; v.autoplay = true; v.preload = "metadata"; v.playsInline = true; v.className = "nvv";
  const from = [row.dataset.u, row.dataset.lo, row.dataset.alt].filter(Boolean); if (slow && row.dataset.lo) from.reverse();
  v.src = from.shift() + at;
  // some archives need a minute before the first picture: say so, instead of only a turning circle
  const wait = setTimeout(() => v.insertAdjacentHTML("afterend", '<p class="small nvwait" role="status">This archive answers slowly right now, so it can take a minute. Read on, it starts by itself.</p>'), 8000);
  const came = () => { clearTimeout(wait); const w = row.querySelector(".nvwait"); if (w) w.remove(); };
  v.onloadeddata = came;
  v.onerror = () => {   // the next address, then only the links: the Claude artifact, for example, blocks other sites' media
    if (from.length) { v.src = from.shift() + at; return; }
    came();
    v.replaceWith(Object.assign(document.createElement("p"), { className: "small nverr", textContent: "This page can't play the video here. Use “Open video” to watch it in a new tab." }));
  };
  b.replaceWith(v); row.classList.add("on");
  for (const o of document.querySelectorAll("video.nvv")) if (o !== v) o.pause();
});

// A written stand-in for a video, shown under it: summary = HTML, open = start expanded
function vidSummary(title, html, auto) {
  return `<details class="vsum fd"${auto ? " data-auto" : ""}${auto && vidOpen() ? " open" : ""}><summary>${Ic("note")}<span>${title}</span></summary><div class="vsumb">${html}</div></details>`;
}
// Called when the YouTube check finishes or the video setting changes: re-point every card on the page.
function refreshVids() {
  const at = readingSpot(stickyOffset()), y = at && at.getBoundingClientRect().top;   // pictures go and folds open: what you're reading below them stays where it is
  document.body.classList.toggle("vtext", vSrc() === "text" || vSrc() === "lec");
  document.body.classList.toggle("vnone", vSrc() === "text");
  document.body.classList.toggle("ytblocked", YT_OK === false);
  for (const card of document.querySelectorAll(".vcard[data-y]")) {
    const y = card.dataset.y, a = card.querySelector(".vthumb"), inv = card.querySelector(".vinv");
    if (a) a.href = vidUrl(y);
    if (inv) inv.href = invUrl(y);
  }
  const how = vidOpen() + "|" + lecFirst(), turned = how !== refreshVids.how; refreshVids.how = how;   // only when it has changed: what you closed by hand stays closed
  if (turned && vidOpen()) for (const d of document.querySelectorAll("details.vsum[data-auto]")) d.open = true;
  if (turned && lecFirst()) for (const d of document.querySelectorAll("details.nvb[data-nv]")) d.open = true;
  for (const n of document.querySelectorAll(".vnote")) n.hidden = !(YT_OK === false && (vSet("vsrc") || "auto") === "auto");
  const d = at && at.offsetParent ? at.getBoundingClientRect().top - y : 0; if (Math.abs(d) > 1) scrollBy({ top: d, behavior: "instant" });
}
// One quiet check per visit: can this browser load anything from youtube.com?
function checkYouTube() {
  if (inArtifact() || (vSet("vsrc") || "auto") !== "auto") return;
  let cached = null; try { cached = sessionStorage.getItem("ytok"); } catch (e) {}
  if (cached !== null) { YT_OK = cached === "1"; refreshVids(); return; }
  if (navigator.onLine === false) return;
  const img = new Image(); let done = false;
  const finish = ok => { if (done) return; done = true; YT_OK = ok; try { sessionStorage.setItem("ytok", ok ? "1" : "0"); } catch (e) {} refreshVids(); };
  img.onload = () => finish(true); img.onerror = () => finish(false);
  setTimeout(() => finish(false), 8000);
  img.src = "https://www.youtube.com/favicon.ico?check=" + Date.now();
}
document.addEventListener("click", e => {
  const b = e.target.closest(".vthumb"); if (!b || inArtifact() || vSrc() !== "yt" || b.closest(".vcard").dataset.ne) return;   // otherwise follow the link (ne: the owner turned off embedding)
  e.preventDefault();
  const card = b.closest(".vcard"), y = card.dataset.y;
  const f = document.createElement("iframe");
  f.src = YTE + "/embed/" + encodeURIComponent(y) + "?autoplay=1&rel=0&enablejsapi=1";   // the last one: it listens to pauseVids
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.title = "Video"; f.className = "vframe";
  f.onload = () => { for (const ms of [200, 1000, 3000]) setTimeout(() => { if (f.isConnected) pauseVids(); }, ms); };   // left while the player was loading: it couldn't hear that yet
  b.replaceWith(f);
});
// A video waits when you leave its page: nobody would see it there, or could stop its sound. One in a small window of its own (picture in picture) plays on
const YTE = "https://www.youtube-nocookie.com", pauseVids = (at = ".view:not(.on)") => {
  for (const v of document.querySelectorAll(at + " video")) if (v !== document.pictureInPictureElement) v.pause();
  for (const f of document.querySelectorAll(at + " .vframe")) f.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', YTE);
};
const vnote = () => `<p class="call warn vnote"${YT_OK === false && (vSet("vsrc") || "auto") === "auto" ? "" : " hidden"}><b>YouTube doesn't seem reachable from here.</b> Where an open archive has a lecture or talk on the topic, it plays on the page below (no YouTube needed), and the written summary is open. You can change this in <button type="button" class="lnk" data-open-settings="learn">Settings → Learning → Videos</button>.</p>`;
document.addEventListener("change", e => {
  const w = e.target.closest("input[data-mark]"); if (!w || !CI[w.dataset.cid]) return;
  setMark(w.dataset.cid, w.dataset.mark, w.checked);
});
// Long lists: draw the first rows, and add more as the reader gets near the end. `after` is the element the
// invisible end marker goes behind. A list redrawn with the same key keeps the rows it had reached, so Back
// can return to the same spot.
const LAZYN = {};
function lazyRows(box, after, items, row, id, key = "", head = "", step = 60) {
  const old = LAZYN[id], st = old && old.key === key ? old : (LAZYN[id] = { key, n: step });
  if (!("IntersectionObserver" in window)) st.n = Infinity;
  if (old && old.io) old.io.disconnect(); if (old && old.end) old.end.remove();   // the list before this one may still be waiting to add its rows
  box.innerHTML = head + items.slice(0, st.n).map(row).join("");
  if (st.n >= items.length) return;
  const end = st.end = document.createElement("div"); end.className = "lazyend"; end.setAttribute("aria-hidden", "true"); after.after(end);
  const io = st.io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    box.insertAdjacentHTML("beforeend", items.slice(st.n, st.n + step).map(row).join("")); st.n += step;
    io.unobserve(end); if (st.n < items.length) io.observe(end); else end.remove();
  }, { rootMargin: "1400px 0px" });
  io.observe(end);
}
document.addEventListener("tic:prog", () => { const el = $("#concept"); if (!(el && el._upd && el._upd() !== false) && typeof drawNav === "function") drawNav(curView); });
// the thin line under the lesson bar: how far down the page you are
let scrollRaf = 0;
addEventListener("scroll", () => {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = 0; const ln = document.querySelector("#concept.on .lscroll span"); if (!ln) return;
    const h = document.documentElement.scrollHeight - innerHeight;
    ln.style.transform = `scaleX(${h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0})`;
  });
}, { passive: true });
const videosOf = c => [c.id].concat(c.vx || []).map(k => VID[k]).filter(Boolean);

// ---------- Today ----------
// One list to go through from the top. First "Keep what you've learned": everything that is due so that what you
// did before doesn't fade (cards, problems to solve again, lessons that didn't land, chapter checkpoints). Then
// "Learn something new". Reviews come first on purpose: a few minutes just before something fades are worth more
// than a new lesson on top of it.
function todayList() {
  const due = dueQs(), rsd = typeof resolveDue === "function" ? resolveDue() : [];
  const shaky = CONS.filter(c => { const s = cst[c.id]; return s && s.u !== undefined && s.u < 2; }).sort((a, b) => (cst[a.id].ut || 0) - (cst[b.id].ut || 0));
  const cps = courseChapters().filter(ch => { const X = chState(ch); return X.all && !X.done; });
  return { due, rc: due.filter(q => q.rc).length, les: new Set(due.map(q => q.c)).size, rsd, shaky, cps, n: due.length + rsd.length + shaky.length + cps.length };
}
// What was on the list when the day began, on this device only: a thing that gets done keeps its place and gets its tick.
// A list grows during the day (more can become due), a single thing (the lesson, the problem) stays the one it was.
function dayPlan(now, path, ok) {
  const K = "tic-device:today", d = today(); let P = null;
  try { P = JSON.parse(localStorage.getItem(K)); } catch (e) { /* storage blocked */ }
  if (!P || P.d !== d) P = { d };
  if (P.path !== undefined && P.path !== path) for (const k of ["les", "code", "expl"]) if (P[k] && !ok(k, P[k])) delete P[k];   // the path was changed today: what isn't done is chosen again
  P.path = path;
  for (const k in now) P[k] = Array.isArray(now[k]) ? [...new Set([].concat(P[k] || [], now[k]))] : typeof now[k] === "number" ? Math.max(P[k] || 0, now[k]) : P[k] || now[k];
  try { localStorage.setItem(K, JSON.stringify(P)); } catch (e) { /* then a thing leaves the list when it's done */ }
  return P;
}
// The logo as two things to do: Today's two lists, or a chapter's lessons and its checkpoint. The one that is done fills its leaf, both together join.
const dayMark = (a, b, still, label) => `<svg class="daymark${still ? " still" : ""}" viewBox="14 -3 86 86" role="img" aria-label="${label || (a && b ? "Everything on today's list is done" : a ? "The first part of today's list is done" : b ? "The second part of today's list is done" : "Today's list has two parts")}">${!a === !b ? `<path class="dm0" d="${MARK}"/>` : ""}${LEAVES.map((d, i) => `<path class="dl${i + 1}${[a, b][i] ? " on" : ""}" d="${d}"/>`).join("")}${a && b ? `<path class="dm1" d="${MARK}"/>` : ""}<g class="dnx"><path transform="translate(70.4 -7) scale(.34)" d="${LEAVES[1]}"/></g></svg>`;
const Stat = (n, key, label, more = "") => `<div class="stat"><b>${Cnt(n, key)}${more}</b><span>${label}</span></div>`;
// What stands on Today's list now. The page draws it, and the button on the course page says it in a few words.
function todayPlan() {
  const stOf = c => progOf(c).s, MP = myPath(), nl = nextLesson(), nc = nl && nl.c, T = todayList(), due = T.due.length, t = alog[today()] || {};
  const onP = MP.own && new Set(MP.ls.flatMap(l => (coursePractice()[l.c.id] || []).map(p => p.id))), PS = onP ? sortedPB.filter(p => onP.has(p.id)) : sortedPB;   // your own path: its problems only
  const nowP = onP && nl && new Set(nl.ch.ls.flatMap(c => (coursePractice()[c.id] || []).map(p => p.id)));   // there, from the chapter you're in first
  const nextP = (nowP && PS.find(p => !solved[p.id] && nowP.has(p.id))) || PS.find(p => !solved[p.id] && p.pr === 1) || PS.find(p => !solved[p.id]);
  const conf = CONS.filter(c => stOf(c) >= 2), expl = conf.length ? conf[(new Date().getDate()) % conf.length] : nc;
  const s = n => n === 1 ? "" : "s", names = (L, f) => L.slice(0, 3).map(f).join(", ") + (L.length > 3 ? ` and ${L.length - 3} more` : "");
  const had = (() => { try { const P = JSON.parse(localStorage.getItem("tic-device:today")); return P.d === today() && [P.again, P.shaky, P.cp].some(L => L && L.length); } catch (e) { return false; } })();   // what was done today keeps its row and its tick
  const starting = !conf.length && !Object.keys(srs).length && !T.n && !had;   // no lesson finished yet: a welcome with one first step, not four zeros
  const P = starting ? {} : dayPlan({ cards: due, again: T.rsd.map(p => p.id), shaky: T.shaky.map(c => c.id), cp: T.cps.map(cpKey), les: nc && nc.id, code: nextP && nextP.id, expl: expl && expl.id }, MP.ch.map(chKey).join("|"), (k, id) => k === "code" ? solved[id] : k === "les" ? CI[id] && stOf(CI[id]) >= 2 : t.e > 0);
  // ---- the first part: what keeps it. A row is here when it's due, or was due earlier today
  const probs = (P.again || []).map(id => PBI[id]).filter(Boolean), shk = (P.shaky || []).map(id => CI[id]).filter(Boolean), cpc = T.cps[0] || courseChapters().find(ch => (P.cp || []).includes(cpKey(ch)) && chState(ch).done);   // not one with a lesson that was opened again
  const keep = [
    due ? { k: "cards", ic: "drill", t: `Review ${nf(due)} card${s(due)}`, sub: `${T.rc ? `${nf(T.rc)} key point${s(T.rc)} and term${s(T.rc)}` : ""}${T.rc && due - T.rc ? ", " : ""}${due - T.rc ? `${nf(due - T.rc)} interview question${s(due - T.rc)}` : ""} from ${T.les} lesson${s(T.les)}, mixed. Say each answer before you show it.`, href: "#drill", btn: "Start" }
      : P.cards && { k: "cards", ok: 1, t: "Review your cards", sub: t.r ? `You reviewed ${t.r} today.` : "None are left for today.", href: "#drill" },
    T.rsd.length ? { k: "again", ic: "repeat", t: `Solve ${T.rsd.length} problem${s(T.rsd.length)} again, from a blank editor`, sub: `You solved ${T.rsd.length === 1 ? "it" : "them"} before, and ${T.rsd.length === 1 ? "it is" : "they are"} due: ${names(T.rsd, p => esc(p.t))}.`, href: "#solve-" + T.rsd[0].id, btn: "Start" }
      : probs.length && { k: "again", ok: 1, t: `Solve ${probs.length} problem${s(probs.length)} again`, sub: names(probs, p => esc(p.t)) + ".", href: "#solve-" + probs[0].id },
    T.shaky.length ? { k: "shaky", ic: "eye", t: `Look again at ${T.shaky.length === 1 ? "a lesson" : T.shaky.length + " lessons"} that didn't land`, sub: `You marked ${T.shaky.length === 1 ? "it" : "them"} Shaky or Lost: ${names(T.shaky, c => `<a href="#c-${c.id}">${esc(c.n)}</a>`)}. Take the short version or the picture, then answer “Did it land?” again.`, href: "#c-" + T.shaky[0].id, btn: "Open" }
      : shk.length && { k: "shaky", ok: 1, t: `Look again at ${shk.length === 1 ? "a lesson" : shk.length + " lessons"}`, sub: names(shk, c => esc(c.n)) + ".", href: "#c-" + shk[0].id },
    T.cps.length ? { k: "cp", ic: "flag", t: `Take the checkpoint of Chapter ${cpc.no}`, sub: `Every lesson of “${esc(cpc.ch.n)}” is done. The checkpoint is the last thing it needs${T.cps.length > 1 ? `, and ${T.cps.length - 1} more chapter${s(T.cps.length - 1)} wait${T.cps.length === 2 ? "s" : ""} for theirs` : ""}.`, href: "#cp-" + cpc.at, btn: "Open" }
      : cpc && { k: "cp", ok: 1, t: `Take the checkpoint of Chapter ${cpc.no}`, sub: `Passed: “${esc(cpc.ch.n)}” is finished.`, href: "#ch-" + cpc.at },
  ].filter(Boolean);
  // ---- the second part: something new. The lesson and the problem stay the ones the day began with
  const les = lessonInfo(P.les) || nl, lesOk = les && stOf(les.c) >= 2, cod = PBI[P.code] || nextP, codOk = cod && solved[cod.id], exc = CI[P.expl] || expl;
  const news = [
    les && { k: "les:" + les.c.id, ok: lesOk, ic: "course", t: "Lesson: " + esc(les.c.n), sub: `${les.num} · ${esc(DI[les.c.d].n)}, ${LV[les.c.lv][0]} ${LV[les.c.lv][1]}${lesOk ? "" : stOf(les.c) ? ` · ${pct(progOf(les.c).S.f)} done` : ". It tells you what to do next at every step."}`, href: "#c-" + les.c.id, btn: stOf(les.c) ? "Continue" : "Start", more: nc && ["#c-" + nc.id, `Next: ${nl.num} ${Ic("fwd")}`] },
    cod && { k: "code:" + cod.id, ok: codOk, ic: "arena", t: "Code: " + esc(cod.t), sub: codOk ? "Solved. Every test passes." : 'Use the <a href="#c-method.framework">method</a>: clarify, examples, brute force, improve, code, test. Talk out loud.', href: "#solve-" + cod.id, btn: "Solve", more: nextP && ["#solve-" + nextP.id, `Another one ${Ic("fwd")}`] },
    exc && { k: "expl:" + exc.id, ok: t.e > 0, ic: "speak", t: "Explain out loud: " + esc(exc.n), sub: "Two minutes, as if to an interviewer. Explaining shows you the gaps that reading hides.", href: "#c-" + exc.id + "/explain", btn: "Explain" },
  ].filter(Boolean);
  return { stOf, MP, nl, nc, T, due, t, s, starting, keep, news, lesOk };
}
function todayWords() {
  const { T, due, starting, news } = todayPlan(), open = k => news.some(x => !x.ok && x.k.startsWith(k)) ? 1 : 0;
  if (starting) return "Your first step, and how it works";
  return [[due, "review"], [T.cps.length, "checkpoint"], [T.shaky.length + open("les:"), "lesson"], [T.rsd.length + open("code:"), "problem"]].filter(x => x[0]).map(([n, w]) => `${nf(n)}\u00a0${w}${n === 1 ? "" : "s"}`).join(", ") || (open("expl:") ? "1 idea to explain" : "All done for today");
}
function drawHome() {
  const el = $("#home"), { stOf, MP, nl, nc, T, due, t, s, starting, keep, news, lesOk } = todayPlan();
  // One row: k its name for grow(), ok done, more: another link once it's done. The whole row is one link, named by its title; the button is a picture of it.
  // Only the first open row has the filled button.
  let first = true;
  const item = ({ k, ok, ic, t, sub, href, btn, more }) => {
    const now = !ok && href && first; if (now) first = false;
    return `<li class="tdo${ok ? " ok" : now ? " now" : ""}"><span class="tck" aria-hidden="true" data-mv="tick" data-g="td:${k}" data-v="${ok ? 1 : 0}">${Ic(ok ? "check" : ic)}</span><div>${href ? `<a class="tdl" href="${href}"${k === "cards" ? " data-due" : ""}><b>${t}</b></a>` : `<b>${t}</b>`}${ok ? `<span class="vh"> (done)</span>` : ""}<span class="small">${sub}</span></div>${ok ? more ? `<a class="btn" href="${more[0]}">${more[1]}</a>` : "" : href ? `<span class="btn${now ? " go" : ""}" aria-hidden="true">${btn}</span>` : ""}</li>`;
  };
  const kept = keep.length > 0 && keep.every(x => x.ok);
  const newed = news.every(x => x.ok), mins = Math.max(1, Math.round(due * .6 + T.rsd.length * 12 + T.shaky.length * 3));
  const nToday = dayActs(dayKey(new Date())).n;
  // the logo joins once, when the first part has just become done
  const joined = SHOWN.get("td:end") === 0; if (!starting) SHOWN.set("td:end", kept ? 1 : 0);
  const say = starting ? (nl && stOf(nc) ? "You've begun your first lesson. Finish it, and this page starts to look after what you've learned." : "Welcome. Every day this page has a short list for you, and today there is one thing on it: your first lesson.")
    : keep.every(x => x.ok) && newed ? `You've done everything on today's list. Come back tomorrow${nl ? ", or take one more lesson" : ""}.`
    : !nl ? `You've finished ${MP.own ? "your path" : "every lesson"}. A few minutes of review a day keep ${MP.own ? "it" : "them"}.` : kept ? "Your review for today is done. What's left is new."
    : !T.n ? "Nothing you've learned is due today, so go straight to something new." : T.n === T.cps.length ? "A checkpoint is waiting, then one new lesson." : `About ${mins > 99 ? nf(Math.round(mins / 60)) + " hours" : `${mins} minute${s(mins)}`} of review, then one new lesson.`;
  el.innerHTML = `<header class="hero home-hero">
   <div class="hht"><p class="hhd">${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p><h1>Today</h1><p class="lede">${say}</p></div>
   ${dayMark(!starting && keep.every(x => x.ok), !starting && newed, Motion.view === el)}
   ${starting ? "" : `<div class="stats">${Stat(streak(), "td:streak", "day streak", streak() ? Ic("fire") : "")}${Stat(due, "td:due", `card${s(due)} due`)}${Stat(nToday, "td:act", "done today")}</div>`}</header>${movedNote()}
  ${starting ? `<section class="tds"><h2 class="tdh">${Sh("start")}Your first step</h2>
  <ol class="todo" id="td-new">${item({ k: "les:" + nc.id, ic: "course", t: `${nl.num} ${esc(nc.n)}`, sub: `Chapter ${nl.ch.no}, ${esc(nl.ch.ch.n)}: ${esc((nl.ch.ch.why || "").replace(/^[A-Z](?=[a-z ])/, x => x.toLowerCase()))}`, href: "#c-" + nc.id, btn: stOf(nc) ? "Continue" : "Start here" })}</ol></section>
  <section class="hiw"><h2 class="vh">How it works</h2><ol class="todo" id="td-keep">${[["read", "Learn", "One lesson at a time, from zero. It tells you what to do next at every step."], ["solve", "Practise", "Write code in the page, from easy to hard, and explain ideas out loud."], ["keep", "Keep", "When you finish a lesson, its key points come back here after a day, then after 3, 7, 16 and 35 days."]].map(([k, n, x]) => `<li>${Sh(k)}<b>${n}</b><span class="small">${x}</span></li>`).join("")}</ol></section>`
  : `<section class="tds"><h2 class="tdh">${Sh("keep")}Keep what you've learned</h2>
  <ol class="todo" id="td-keep">${keep.map(item).join("")}${kept ? `<li class="tdo end">${Lgo(joined ? "join" : "", 40)}<div role="status"><b>That's all of today's review</b><span class="small">The next cards come back by themselves when it's time.</span></div></li>`
    : keep.length ? "" : item({ k: "none", ok: 1, t: "Nothing is due", sub: t.r ? `You reviewed ${t.r} card${s(t.r)} today. The next ones come back by themselves when it's time.` : "Everything you've learned is on schedule. It comes back here just before you'd forget it." })}</ol></section>
  <section class="tds"><h2 class="tdh">${Sh("read")}Learn something new</h2>
  <ol class="todo" id="td-new">${nl || lesOk ? "" : item({ k: "every", ok: 1, t: `You've learned every lesson on ${MP.own ? "your" : "the"} path`, sub: MP.own ? `Keep reviewing, or <button type="button" class="lnk" data-path-edit>add more chapters</button>.` : `Keep reviewing, and use the <a href="#coach">AI coach</a> for new questions.` })}${news.map(item).join("")}</ol></section>`}
  ${lineOn("today") ? pathLine("today") : ""}`;
  grow(el);
}

// ---------- the five levels ----------
// They are the logo's staircase: each step stands a little higher than the one before. A filled step is reached (all its lessons are
// done), a part-filled one is begun, a dashed one has no lessons in this domain. mini: small and without L0 to L4, for beside the name of a level.
function stairsHTML(cs, key, mini) {
  const S = LV.map((l, L) => { const x = cs.filter(c => c.lv === L), k = x.filter(c => progOf(c).s >= 2).length; return { t: l[0] + " " + l[1], n: x.length, k, f: x.length ? x.reduce((a, c) => a + progOf(c).S.f, 0) / x.length : 0 }; });
  return `<span class="stairs${mini ? " mini" : ""}"${key ? ` data-g="${key}" data-v="${S.reduce((a, x) => a + x.k, 0)}"` : ""} role="img" aria-label="${S.filter(x => x.n).map(x => `${x.t}: ${x.k} of ${x.n} done`).join(", ")}">${S.map((x, L) => `<i class="${!x.n ? "none" : x.k === x.n ? "full" : x.f > 0 ? "part" : ""}" style="--i:${L};--f:${x.f.toFixed(2)}" title="${x.t}: ${x.n ? `${x.k} of ${x.n} lessons done` : "no lessons here"}">${mini ? "" : LV[L][0]}</i>`).join("")}</span>`;
}
const lvText = (lv, f) => lv >= 0 ? `Reached ${LV[lv][0]} ${LV[lv][1]}` : f > 0 ? "First level begun" : "Not started";

// ---------- Tech map ----------
function drawAtlas() {
  const el = $("#atlas"), groups = [...new Set(DOMS.map(d => d.grp))];
  el.innerHTML = `<h1>The tech map</h1>
  <p class="lede">All of tech in ${DOMS.length} domains and ${CONS.length} concepts. Every domain climbs the same five levels, so you always know where you stand and what comes next.</p>
  <ol class="lvlegend">${LV.map((l, i) => `<li style="--i:${i}"><span class="stairs mini" aria-hidden="true">${LV.map((x, L) => `<i class="${L <= i ? "full" : ""}" style="--i:${L}"></i>`).join("")}</span><b><i>${l[0]}</i> ${l[1]}</b><span class="small">${oneWord(l[2])}</span></li>`).join("")}</ol>
  ${groups.map(g => { const ds = DOMS.filter(d => d.grp === g); return `<section class="idx"><h2>${esc(g)}</h2><div class="dgrid">${ds.map(dcard).join("")}</div></section>`; }).join("")}`;
  grow(el);
}
function dcard(d) {
  const cs = CBYD[d.id] || [], f = domScore(d);
  return `<a class="dcard" href="#dom-${d.id}"><span class="ltile">${Ic("d-" + d.id)}</span><b>${oneWord(esc(d.n))}</b><em>${f > 0 ? p100(f) + "%" : ""}</em><p>${esc(d.blurb)}</p><span class="dcf">${stairsHTML(cs, "st:" + d.id)}<span class="small lfacts"><span>${lvText(domLevel(d), f)}</span> <span>${cs.length} concepts</span></span></span></a>`;
}

// ---------- Domain ----------
// the lesson to go on with in a domain: one you've begun, or else the first by level and importance
const domNext = cs => { const L = cs.filter(c => progOf(c).s < 2).sort((a, b) => a.lv - b.lv || a.pr - b.pr); return L.find(c => progOf(c).S.f > 0) || L[0]; };
function openDomain(id) {
  const d = DI[id], cs = CBYD[id] || [], el = $("#domain"), f = domScore(d), k = cs.filter(c => progOf(c).s >= 2).length;
  const nx = domNext(cs);
  el.innerHTML = `<p class="crumb"><a href="#atlas">Tech map</a>&nbsp;› ${esc(d.grp)}</p>
  <header class="domh"><span class="ltile" aria-hidden="true">${Ic("d-" + d.id)}</span><div><h1>${esc(d.n)}</h1><p class="lede">${esc(d.blurb)}</p></div>
   <div class="domst">${stairsHTML(cs, "st:" + d.id)}<span class="small"><b>${lvText(domLevel(d), f)}</b><br>${k} of ${cs.length} lessons done · ${p100(f)}%</span></div></header>
  <div class="domw"><b>Why it matters in interviews</b><p>${d.why}</p></div>
  <div class="acts">${nx ? `<a class="btn go" href="#c-${nx.id}">${f > 0 ? "Continue" : "Start"}: ${esc(nx.n)} ${Ic("fwd")}</a>` : ""}<button type="button" id="dom-drill">${Ic("drill")} Drill this domain</button></div>${d.links ? `<p class="acts domgo">${d.links.map(([t, h]) => `<a class="btn qbtn" href="${h}">${t} ${Ic("fwd")}</a>`).join("")}</p>` : ""}
  ${LV.map((l, L) => { const xs = cs.filter(c => c.lv === L).sort((a, b) => a.pr - b.pr), n = xs.filter(c => progOf(c).s >= 2).length; return xs.length ? `<section class="idx"><div class="ixh"><h2>${l[0]} <span class="nb">${l[1]}</span></h2><p class="small">${oneWord(l[2])}</p><p class="small">${n === xs.length ? Ic("check") + (n === 1 ? " Done" : ` All ${n} done`) : `${n} of ${xs.length} done`}</p></div><div class="clist">${xs.map(crow).join("")}</div></section>` : ""; }).join("")}
  ${d.tutors ? `<section class="idx"><h2>The best teachers for this domain</h2><ul class="tutors">${d.tutors.map(([n, w, h]) => `<li><b>${h ? `<a href="${h}" target="_blank" rel="noopener">${esc(n)}${Ic("ext")}</a>` : esc(n)}</b><span>${w}</span></li>`).join("")}</ul></section>` : ""}`;
  $("#dom-drill").addEventListener("click", () => { DR.f = { d: id }; DR.mode = "all"; location.hash = "drill"; });
  grow(el);
}
// one concept as a row: its mark, its name, what's in it, how important it is, how far you are
function crow(c) {
  const x = progOf(c), qn = mcqOf(c).length;
  return `<a class="crow" href="#c-${c.id}">${stDot(x.s, x.S.f)}<span class="cn">${oneWord(esc(c.n))}${c.steps ? ` <span class="small">step by step</span>` : ""}</span><span class="small cx">${qn} questions</span>${c.pr ? pill(c.pr) : "<i></i>"}<em>${x.s < 2 && x.S.f > 0 ? p100(x.S.f) + "%" : ""}</em></a>`;
}

// ---------- Test yourself: questions that lock once answered (reset one, or all) ----------
// Multiple choice from c.mcq ([question, [options], answer index, why]); until a lesson has those,
// its check questions stand in (pick = multiple choice, val/out = type the answer).
const normAns = x => String(x).trim().toLowerCase().replace(/^["'](.*)["']$/, "$1").replace(/\s+/g, " ").replace(/\s*([,()[\]{}:])\s*/g, "$1");
function chkOK(q, v) {
  const ans = [].concat(q.ans);
  return ans.some(a => { if (normAns(a) === normAns(v)) return true; const x = parseFloat(String(v).replace(/[, _%]/g, "")), y = parseFloat(String(a).replace(/[, _%]/g, "")); return q.typed !== "out" && isFinite(x) && isFinite(y) && /^[-+\d.,_%\s]+$/.test(String(v).trim()) && Math.abs(x - y) <= 1e-9 + Math.abs(y) * 0.005; });
}
// The order in which a question shows its options: mixed, but the same every time, so that the right one has no usual place.
// Lines, labels and numbers keep their own order; "both", "none of them" and the like stay at the end. Saved answers keep the option's own number.
function optOrder(o, seed) {
  const T = o.map(t => String(t).replace(/<[^>]*>/g, "").trim()), end = t => /^(both|all|none|neither|either|any)\b/i.test(t);
  if (T.every(t => /^([a-h]$|(\w+ )?[\d.,]*\d)/i.test(t))) return o.map((_, j) => j);
  const mix = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619); x = Math.imul(x ^ x >>> 15, 2246822507); return (x ^ x >>> 13) >>> 0; };
  return T.map((t, j) => [end(t) ? 1 : 0, mix(j + "|" + seed), j]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
}
// The code of a question. Its lines are numbered when the question, an option or the reason speaks of "line 4" (a few codes bring their own numbers).
const namesLine = q => /(?<!cache )\blines? [1-9]/i.test([q.q, ...(q.o || []), q.why].join(" ")) && !/^1\W.*\n2\W/.test(q.code);
function qCode(q) {
  if (!q.code) return "";
  const h = typeof hl === "function" ? hl(q.code, "py") : esc(q.code);
  if (!namesLine(q)) return `<pre class="mcode"><code>${h}</code></pre>`;
  let open = "";   // a text over several lines keeps its colour: it is closed at the end of a line and opened again in the next one
  return `<pre class="mcode nums"><code>${h.split("\n").map(l => { const s = open + l; for (const m of l.matchAll(/<(\/?)span[^>]*>/g)) open = m[1] ? "" : m[0]; return `<span class="nl">${s}${open && "</span>"}\n</span>`; }).join("")}</code></pre>`;
}
let MQN = 0;   // the options and the box to type in name their question, for screen readers
// The options, and the reason under them (js/walk.js uses them too). The reason gets the focus, so it is read out: a live region would say it twice. st: the answer that was given; then a mark takes the place of the letter.
const optsHTML = (q, st, id) => `<div class="mopts" role="group" aria-labelledby="${id}">${optOrder(q.o, q.q).map((j, n) => {
  const mine = st && j === st.v, right = st && j === q.a, wrong = mine && !st.ok;
  return `<button type="button" class="mopt${right ? " right" : ""}${wrong ? " wrong" : ""}${mine ? " mine" : ""}" data-j="${j}"${st ? " disabled" : ""}><span class="ml"><i>${"ABCDEFGH"[n]}</i>${right ? Ic("check") : wrong ? Ic("close") : ""}</span><span class="mt">${q.o[j]}${right || wrong ? `<span class="vh"> (${mine ? "your answer" : "the right answer"})</span>` : ""}</span></button>`; }).join("")}</div>`;
const typedMark = st => `<span class="ml">${Ic(st.ok ? "check" : "close")}</span>`;
const whyHTML = (q, st, more = "") => `<div class="mend"><div><div class="chkr">${st ? `<b>${st.ok ? "Right." : "Not this time."}</b> ${st.ok || q.o ? "" : `The answer is <code>${esc([].concat(q.ans)[0])}</code>. `}${q.why || ""}` : ""}</div>${more}</div></div>`;
// now: it was answered a moment ago, so the mark and the reason arrive
function mcqHTML(q, i, now) {
  const st = mcqSt[q.k], lock = !!st, id = "mq" + ++MQN, btn = lock ? typedMark(st) : `<button type="button" class="chkb">Lock in answer</button>`;
  const body = q.o ? optsHTML(q, st, id)
    : q.typed === "out" && q.code ? `<div class="mtyped mout"><textarea class="chki" rows="${Math.min(6, String([].concat(q.ans)[0]).split("\n").length + 1)}" autocomplete="off" spellcheck="false" placeholder="Type exactly what is printed, one line per print" aria-label="What the code prints" aria-describedby="${id}"${lock ? " disabled" : ""}>${lock ? esc(st.v) : ""}</textarea>${btn}</div>`
    : `<div class="mtyped"><input type="text" class="chki" autocomplete="off" spellcheck="false" placeholder="${q.typed === "out" ? "Exactly what is printed" : "Your answer"}" aria-label="Your answer" aria-describedby="${id}"${lock ? ` value="${esc(st.v)}" disabled` : ""}>${btn}</div>`;
  const kind = q.typed === "out" ? Ic("output")+" What's the output?" : q.code ? Ic("read")+" Read the code" : q.o ? "" : Ic("write")+" Short answer";
  return `<div class="mcq${lock ? (st.ok ? " ok" : " bad") : ""}${lock && now === true ? " now" : ""}" data-i="${i}">${kind ? `<div class="mkind">${kind}</div>` : ""}<div class="chkq" id="${id}"><b>${i + 1}.</b> ${q.q}</div>${qCode(q)}${body}${whyHTML(q, st, lock ? `<button type="button" class="mreset">${Ic("reset")} Reset this question</button>` : "")}</div>`;
}
const scoreText = g => `${g.q[0]} of ${g.q[1]} answered${g.q[0] ? `, ${g.q[2]} right` : ""}`;
// one leaf per question: how it went, and the way to it
function dotHTML(q, i, now) {
  const s = mcqSt[q.k], w = s ? (s.ok ? "right" : "wrong") : "open";
  return `<button type="button" class="mdot ${w}${now === true ? " now" : ""}" data-q="${i}" title="Question ${i + 1}" aria-label="Question ${i + 1}: ${w}"><i>${s ? Ic(s.ok ? "check" : "close") : ""}</i></button>`;
}
function testHTML(c) {
  const qs = mcqOf(c); if (!qs.length) return "";
  const g = lessonProg(c);
  return `<section id="test" class="lsec">${H2("check", "Test yourself")}
  <p class="meta">${qs.every(q => q.o) ? "Pick one answer for each question." : "A mix of multiple choice, \"what does this print?\" and questions about code: pick an answer or type it."} Your first answer locks in and is marked straight away, with the reason. To try again, reset one question or all of them.</p>
  <div class="mhead"><span id="m-score">${scoreText(g)}</span><div class="mdots" role="group" aria-label="All questions">${qs.map(dotHTML).join("")}</div><button type="button" id="m-resetall"${g.q[0] ? "" : " hidden"}>${Ic("reset")} Reset all</button></div>
  <div class="mcqs">${qs.map(mcqHTML).join("")}</div></section>`;
}
function wireTest(root, c, onChange) {
  const box = $(".mcqs", root); if (!box) return;
  const qs = mcqOf(c), dots = $(".mdots", root);
  // only the questions that changed are drawn again
  const draw = (L, now) => {
    for (const q of L) { const i = qs.indexOf(q); box.children[i].outerHTML = mcqHTML(q, i, now); wideKeys(box.children[i]); dots.children[i].outerHTML = dotHTML(q, i, now); }
    const g = lessonProg(c); $("#m-score", root).textContent = scoreText(g); $("#m-resetall", root).hidden = !g.q[0];
  };
  const answer = (q, v, ok) => { if (typeof haptic === "function") haptic(ok ? "tick" : "warn"); mcqSt[q.k] = { v, ok, t: Date.now() }; store.set("mcq", mcqSt); logActivity("x"); redraw([q], true); landOn($(".chkr", box.children[qs.indexOf(q)]), true); };
  const redraw = (L, now) => { draw(L, now); onChange(); };
  box.addEventListener("click", e => {
    const el = e.target.closest(".mcq"); if (!el) return; const q = qs[+el.dataset.i];
    const o = e.target.closest(".mopt");
    if (o && !mcqSt[q.k]) return answer(q, +o.dataset.j, +o.dataset.j === q.a);
    if (e.target.closest(".chkb") && !mcqSt[q.k]) { const v = $(".chki", el).value; if (v.trim() === "") return; return answer(q, v, chkOK(q, v)); }
    if (e.target.closest(".mreset")) { mcqReset([q.k]); redraw([q]); landOn($(".mopt,.chki", box.children[qs.indexOf(q)])); }
  });
  box.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.classList.contains("chki") && (e.target.tagName !== "TEXTAREA" || e.ctrlKey || e.metaKey)) { const b = $(".chkb", e.target.closest(".mcq")); if (b) b.click(); } });
  dots.addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (b) jumpTo(box.children[+b.dataset.q]); });
  $("#m-resetall", root).addEventListener("click", () => { mcqReset(qs.map(q => q.k)); redraw(qs); landOn($(".mopt,.chki", box)); });
  // Answered or reset in another tab or on another device: a question that still looked open here would take no answer.
  return () => { const L = qs.filter((q, i) => { const s = mcqSt[q.k], el = box.children[i], m = $(".mine", el), t = $(".chki", el); return !el.matches(!s ? ":not(.ok):not(.bad)" : s.ok ? ".ok" : ".bad") || s && (m ? +m.dataset.j !== s.v : t && t.value !== String(s.v)); }); if (L.length) draw(L); };
}
// The lesson's step bar: jump to a step, and mark the one you're reading.
let restick = null;   // full screen takes the top bar away: from then on the steps stick to another height
let stepIO = [];   // what watches the steps of the open lesson. An observer whose root is the document lives, with the page it belongs to, until it's told to stop
function wireSteps(root) {
  stepIO.forEach(o => o.disconnect()); stepIO = []; restick = null; const bar = $("#c-steps", root); if (!bar) return;
  const go = $$("a[data-to]", bar), mark = k => go.forEach(a => { a.classList.toggle("on", a.dataset.to === k); if (a.dataset.to === k) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current"); });
  const secs = go.map(a => document.getElementById(a.dataset.to)).filter(Boolean); if (!secs.length) return;
  let end = false, hold = 0; const begun = new Set();   // hold: after a press the mark goes straight there, and stays until the page is at rest or the reader moves it
  // the step being read: the last one that has begun; at the end of the page always the last
  const read = () => { if (!hold) mark((end ? secs : secs.filter((s, i) => !i || begun.has(s))).slice(-1)[0].id); };
  const moves = ["wheel", "touchmove", "keydown"], free = () => { clearTimeout(hold); hold = 0; moves.forEach(k => removeEventListener(k, free)); read(); };
  const rest = (y, n) => { hold = setTimeout(() => { if (scrollY !== y) rest(scrollY, 0); else if (n < 3) rest(y, n + 1); else free(); }, 160); };
  bar.addEventListener("click", e => { const a = e.target.closest("a[data-to]"); if (!a) return; e.preventDefault(); const t = document.getElementById(a.dataset.to); if (!t) return;
    if (typeof haptic === "function") haptic("tick");
    clearTimeout(hold); rest(-1, 0); mark(a.dataset.to); jumpTo(t); moves.forEach(k => addEventListener(k, free, { passive: true })); });
  if (!("IntersectionObserver" in window)) return;
  // the field reaches from far above the page to its middle: a step stays inside once it has begun, wherever the page jumps
  // (root: document, because in a frame of another page, as a Claude artifact is, the browser drops the margins of a field without a root and doesn't say where it is)
  const watch = (f, o) => { const io = new IntersectionObserver(f, o); stepIO.push(io); return io; };
  const io = watch(L => { for (const x of L) begun[x.isIntersecting ? "add" : "delete"](x.target); read(); }, { root: document, rootMargin: "99999px 0px -50% 0px" }), nav = $(".cnav", root); secs.forEach(s => io.observe(s));
  if (nav) watch(L => { end = L[L.length - 1].isIntersecting; read(); }, { threshold: 1 }).observe(nav);   // on a busy computer several reports come at once: the last one counts
  // it needs a background only while it covers the text. Below the window counts as visible: in a low one a jump goes past it in one step
  const at = $(".lbar0", root); let st = null; if (!at) return;
  (restick = () => { if (st) { st.disconnect(); stepIO = stepIO.filter(o => o !== st); } st = watch(L => bar.classList.toggle("stuck", !L[L.length - 1].isIntersecting), { root: document, rootMargin: `-${(parseFloat(getComputedStyle(bar).top) || 0) + 1}px 0px 99999px` }); st.observe(at); })();
}
// ---------- the opening: a scenario, the problem it raises, and what this lesson answers ----------
// c.hook = {s: scenario, q: the question, a: what the lesson teaches about it}.
// Until a lesson has one, its plain-words opening (eli5, else the first paragraph of lead) is the scenario.
function hookOf(c) {
  if (c.hook) return { s: c.hook.s, q: c.hook.q, a: c.hook.a, from: null };
  if (c.eli5) return { s: c.eli5, from: "eli5" };
  const m = String(c.lead || "").match(/^\s*<p>[\s\S]*?<\/p>/);
  if (m) return { s: m[0], from: "lead" };
  return null;
}
const hookHTML = h => h ? `<div class="hook">${Sh("start", "wm")}<p class="hk-tag">The problem</p><div class="hk-s">${h.s}</div>${h.q ? `<p class="hk-q">${h.q}</p>` : ""}${h.a ? `<p class="hk-a"><b>This lesson:</b> ${h.a}</p>` : ""}</div>` : "";
// ---------- Here's the video: the best one, the teacher's other free material, the rest folded ----------
// c.vbest = {y, t, c, m} (a researched pick) or a YouTube id already in VID; c.vmore = [[title, url, note]].
function bestVideo(c) {
  const vids = videosOf(c);
  if (c.vbest && typeof c.vbest === "object") return [c.vbest, vids.filter(v => v.y !== c.vbest.y)];
  const b = (c.vbest && vids.find(v => v.y === c.vbest)) || vids[0];
  return [b, vids.filter(v => v !== b)];
}
function videoHTML(c) {
  const [b, rest] = bestVideo(c), nv = novidHTML([c.id].concat(c.vx || []), !b);
  if (!b) return nv ? `${H2("watch", "Here's the video")}${nv}` : "";
  const T = typeof TEACH !== "undefined" && TEACH[b.c];
  const more = (c.vmore || []).concat(T && !(c.vmore || []).length ? T.l || [] : []);
  return `${H2("watch", "Here's the video")}${vnote()}<div class="vids vbest">${vidCard(b, c.id)}</div>
  ${T ? `<p class="small vwho"><b>${esc(b.c)}</b>: ${T.w}</p>` : ""}
  ${more.length ? `<div class="vmore"><b>More from this teacher</b><ul>${more.map(([t, u, n]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}${Ic("ext")}</a>${n ? ` <span class="small">${n}</span>` : ""}</li>`).join("")}</ul></div>` : ""}
  <div class="folds">${rest.length ? `<details class="watch fd"><summary>Other videos on this (${rest.length})</summary><div class="vids">${rest.map(v => vidCard(v, null)).join("")}</div></details>` : ""}${nv}</div>`;
}
// Numbered steps. The style draws the number, so the one in the title goes.
const cstepsHTML = (L, title) => `<ol class="csteps">${L.map(([t, h], k) => `<li><details class="fd"${k ? "" : " open"}><summary><b>${title(t).replace(/^\s*\d+\s*[.·:)]\s*/, "")}</b></summary><div>${h}</div></details></li>`).join("")}</ol>`;
// ---------- Practice: one list, four levels ----------
const pipOf = ok => `<i class="pip s${ok ? 2 : 0}"></i>`;
const lvlNo = (all, n) => all ? Ic("check") : n;
function pracHTML(c) {
  const L = lessonList(c), ex = c.exr && PBI[c.exr];
  if (!L.length && !ex) return `<section id="practice" class="lsec">${H2("solve", "Practice")}<p class="meta">No practice problems for this lesson yet. Use the questions below, then the AI section to explain it in your own words.</p></section>`;
  const st = ok => `<span class="pst" role="img" aria-label="${ok ? "solved" : "not solved yet"}">${pipOf(ok)}</span>`;
  const row = it => {
    if (it.x) { const [t, task, sol] = it.x, k = xrKey(c, it.i), mine = xatt[k] || "", ok = xrDone(c, it.i);
      return `<li class="pi pxr${ok ? " ok" : ""}"><details class="xr fd" data-k="${esc(k)}" data-i="${it.i}"><summary>${st(ok)}<span class="pmain"><span class="ptt">${t}</span></span><span class="pk"><span class="pwr">Written</span></span></summary><div class="xrb"><div class="xrt">${task}</div>
      <textarea class="xra" rows="5" aria-label="Your answer" placeholder="Write your answer here first: a plan, a calculation, a sketch in words.">${esc(mine)}</textarea>
      <div class="acts"><button type="button" class="xrsave">Save my attempt</button><span class="small xrmsg" role="status">${mine ? "Saved." : XRASK}</span></div>
      <div class="xrans"${mine ? "" : " hidden"}><button type="button" class="reveal">Compare with a model answer</button><div class="ans" hidden>${sol}</div></div></div></details></li>`; }
    const p = it.p, ok = solved[p.id], tag = it.ex ? "Exercise" : p.kind && KIND[p.kind] ? KIND[p.kind][1] : "";
    return `<li class="pi${ok ? " ok" : ""}"><a href="#solve-${p.id}">${st(ok)}<span class="pmain"><span class="ptt">${esc(shortT(p))}</span>${tag || (it.also || []).length ? `<span class="psub">${tag ? `<span>${tag}</span>` : ""}${alsoHTML(it.also)}</span>` : ""}</span><span class="pk"><span class="df ${p.d}">${DFN[p.d]}</span></span></a></li>`;
  };
  const lv = PLEVELS.map(([n, d], t) => { const xs = (t === 0 && ex ? [{ p: ex, t, ex: 1 }] : []).concat(L.filter(x => x.t === t)); if (!xs.length) return "";
    const k = xs.filter(x => itemDone(c, x)).length, all = k === xs.length;
    return `<div class="plvl${all ? " ok" : ""}" data-lv="${t + 1}"><div class="plh"><span class="pln" aria-hidden="true">${lvlNo(all, t + 1)}</span><div><h3>${n}</h3><p>${d}</p></div><span class="plc"><i class="pip s${all ? 2 : 1}" style="--f:${(k / xs.length).toFixed(3)}" aria-hidden="true"></i><span><b>${k}</b> of ${xs.length}<span class="vh"> solved</span></span></span></div><ol class="plist">${xs.map(row).join("")}</ol></div>`; }).join("");
  return `<section id="practice" class="lsec">${H2("solve", "Practice")}
  <p class="meta">Like getting good with a tool: first learn it, then use it, then combine it with others. Start at the top. Every problem runs in your browser and is checked by tests, with three hints if you're stuck.</p>
  <div class="plvls">${lv}</div></section>`;
}
// the "2 of 3" counts, after a written task is saved on the page
function drawLevels(root, c) {
  $$(".plvl", root).forEach(b => { const xs = $$(".plist > .pi", b), k = xs.filter(x => x.classList.contains("ok")).length, all = k === xs.length, was = b.classList.contains("ok"), p = $(".plc .pip", b);
    $(".plc b", b).textContent = k; p.className = "pip s" + (all ? 2 : 1); p.style.setProperty("--f", (k / xs.length).toFixed(3)); b.classList.toggle("ok", all);
    if (all !== was) { const n = $(".pln", b); n.innerHTML = lvlNo(all, b.dataset.lv); n.classList.toggle("now", all); } });
}
const XDRAFT = (() => { try { return JSON.parse(sessionStorage.getItem("xdraft")) || {}; } catch (e) { return {}; } })();   // written answers not saved yet, each with the saved one it was begun on: they wait here when you leave the lesson, and outlast a reload
const setDraft = (k, v, on) => { if (v) XDRAFT[k] = [v, on]; else delete XDRAFT[k]; try { sessionStorage.setItem("xdraft", JSON.stringify(XDRAFT)); } catch (e) { /* then only as long as the page is open */ } };
const XRASK = "Write at least a few sentences; then the model answer opens.";
function wirePrac(root, c, onChange) {
  const news = new Map();   // per written task: take in what another tab or device saved
  $$(".xr", root).forEach(d => {
    const k = d.dataset.k, ta = $(".xra", d), msg = $(".xrmsg", d), own = () => ta.value.trim() !== ta.defaultValue.trim(); let on = ta.defaultValue, seen = on;   // on: the saved answer that the text in the field was begun on. seen: the last one this page knows of
    const say = () => { const was = xatt[k] || "", t = !own() && was === on ? was ? "Saved." : XRASK : was && was !== on ? "Not saved yet. Another tab or device has saved an answer too: Save keeps both." : was || ta.value.trim().length >= 40 ? "Not saved yet." : XRASK;
      if (msg.textContent !== t) msg.textContent = t; };
    if (XDRAFT[k]) { [ta.value, on] = XDRAFT[k]; say(); for (let e = d; e; e = e.parentElement.closest("details")) e.open = true; }
    ta.addEventListener("input", () => { setDraft(k, own() ? ta.value : "", on); say(); });
    ta.addEventListener("blur", () => { if (own() || (xatt[k] || "") === on) return; ta.value = ta.defaultValue = on = xatt[k] || ""; say(); });   // left empty again: what was saved elsewhere meanwhile stands here. Not while you type, or Ctrl+Z would be lost
    // what was typed here stays as it is. A field where nothing was typed takes the saved text
    news.set(d, () => { const v = xatt[k] || ""; if (v === seen) return; seen = v; if (!own() || ta.value.trim() === v) { ta.value = ta.defaultValue = on = v; setDraft(k); } $(".xrans", d).hidden = !v; say(); });
    $(".xrsave", d).addEventListener("click", () => {
      const mine = ta.value.trim(), was = xatt[k] || "", other = was !== on && !mine.includes(was) ? was : "";
      if (mine.length < 40) { msg.textContent = "Write a little more first (a few sentences), then save."; return; }
      // another tab or device saved its own answer meanwhile: neither of the two is lost
      const v = !other ? mine : other.includes(mine) ? other : mine + "\n\n[Saved in another tab or on another device]\n" + other, first = !was;
      xatt[k] = ta.value = ta.defaultValue = on = seen = v; setDraft(k); store.set("xatt", xatt); if (first) logActivity("x");
      msg.textContent = `Saved${v === mine ? "" : ", together with your other answer"}. Now compare with the model answer.`; $(".xrans", d).hidden = false;
      const m = $(".pst", d); m.innerHTML = pipOf(true); m.setAttribute("aria-label", "solved"); if (first) m.classList.add("now"); d.closest(".pi").classList.add("ok"); onChange(); drawLevels(root, c);
    });
    $(".reveal", d).addEventListener("click", e => { e.target.hidden = true; $(".ans", d).hidden = false; });
  });
  // Solved in another tab or on another device (many open a problem in a new tab): its row and its level. A text written there goes in where nothing was typed here.
  return () => {
    let n = 0;
    $$(".plist > .pi", root).forEach(r => {
      const d = $(".xr", r), m = $(".pst", r), ok = d ? xrDone(c, +d.dataset.i) : !!solved[$("a", r).getAttribute("href").slice(7)];
      if (d) news.get(d)();
      if (r.classList.contains("ok") !== ok) { n++; r.classList.toggle("ok", ok); m.innerHTML = pipOf(ok); m.setAttribute("aria-label", ok ? "solved" : "not solved yet"); }
    });
    if (n) drawLevels(root, c);
  };
}
// ---------- the lesson's progress: the step bar, the to-do line and the finish card ----------
const stepSay = (S, x) => `Step ${S.st.indexOf(x) + 1}, ${x.n}: ${x.ok ? "done" : Math.round(x.f * 100) + "% done"}`;
const stepMark = x => x.ok ? Ic("check") : Sh(STEPSH[x.k]);
function stepBarHTML(c) {
  const S = lessonSteps(c);
  return `<div class="lsegs">${S.st.map((x, i) => `<a href="#c-${c.id}" data-to="${x.k}" class="lseg${x.ok ? " ok" : ""}${i ? "" : " on"}"${i ? "" : ' aria-current="step"'} style="--f:${x.f.toFixed(3)}" aria-label="${stepSay(S, x)}"><span class="lsi">${stepMark(x)}</span><span class="lsn">${x.k === "test" ? "Test" : x.n}</span><span class="lsf"></span></a>`).join("")}<span class="lpct" title="This lesson: ${pct(S.f)} done">${pct(S.f)}</span></div><div class="lscroll" aria-hidden="true"><span></span></div>`;
}
function progHTML(c) {
  const S = lessonSteps(c), s = conStatus(c), by = k => S.st.find(x => x.k === k), pr = by("practice"), ts = by("test");
  const bit = (x, t) => x ? `<span class="pchip${x.ok ? " ok" : ""}">${x.ok ? Ic("check") : ""}${t}</span>` : "";
  const todo = bit(by("learn"), "The idea") + bit(pr, pr && `Practice ${pr.d} of ${pr.t}`) + bit(ts, ts && `Questions ${ts.d} of ${ts.t}`) + bit(by("recap"), "Summary");
  const hard = S.hard[1] ? `<a href="#c-${c.id}" class="pchip bonus${S.hard[0] === S.hard[1] ? " ok" : ""}" data-jump='.plvl[data-lv="4"]'>${S.hard[0] === S.hard[1] ? Ic("check") + "Bonus done" : `Bonus, level 4: ${S.hard[0]} of ${S.hard[1]}`}</a>` : "";
  return `<div class="lnext">${nextHTML(c)}</div><p class="lneed"><span><b${s >= 2 ? "" : ' class="vh"'}>${s === 3 ? Ic("trophy")+" Mastered" : s === 2 ? Ic("done")+" Lesson done" : "To finish this lesson:"}</b> ${todo}</span> <span>${hard}${playChip(c)}</span></p>`;
}
function markHTML(c, k, label) {
  const on = k === "sm" ? lessonSteps(c).st.find(x => x.k === "recap").ok : lessonSteps(c).st[0].ok;
  return `<label class="lmark"><input type="checkbox" data-mark="${k}" data-cid="${esc(c.id)}"${on ? " checked" : ""}><span class="lmbox" aria-hidden="true">${Ic("check")}</span><span>${label}</span></label>`;
}
// The finish card. live: it has happened just now (see finish in openConcept). Later it is simply there.
const chapBar = (d, n) => `<div class="dcbar" style="--f:${(d / n).toFixed(4)};--a:${(Math.max(0, d - 1) / n).toFixed(4)}" aria-hidden="true"><i></i></div>`;
function doneHTML(c, live) {
  if (conStatus(c) < 2) return "";
  const L = lessonInfo(c.id), nx = (around(c.id).next || {}).c, ls = L ? L.ch.ls : [], d = ls.filter(x => conStatus(x) >= 2).length;
  const card = (cls, tag, name, body, acts) => `<div class="donecard${cls}${live ? " live" : ""}"><div class="dctop"><span class="dcbig" aria-hidden="true">${Lgo(live ? "join" : "", cls ? 72 : live ? 56 : 44)}</span><div><p class="dctag">${tag}</p><h2>${esc(name)}</h2></div></div>${body}${acts ? `<p class="acts">${acts}</p>` : ""}</div>`;
  if (L && d === ls.length) {
    const nch = aroundCh(L.ch).next, X = chState(L.ch), top = ls.filter(x => conStatus(x) === 3).length;
    // the lessons are one of the two things a chapter needs: the checkpoint is the other
    if (!X.done) return card("", "Lesson done", c.n, `${chapBar(d, d)}<p class="small">All ${d} lessons of Chapter ${L.ch.no} are done. One thing left to finish the chapter: its checkpoint, ${cpList(L.ch).length} mixed problems without the lessons open.</p>`,
      `<a class="btn go" href="#cp-${L.ch.at}">${Ic("flag")} Take the checkpoint</a>${nch ? `<a class="btn" href="#ch-${nch.at}">Chapter ${nch.no}: ${esc(nch.ch.n)} ${Ic("fwd")}</a>` : ""}`);
    return card(" chdone", `Chapter ${L.ch.no} complete`, L.ch.ch.n, `<div class="dcpips" aria-hidden="true" style="--of:${d}">${ls.map((x, i) => `<span class="dcpip${conStatus(x) === 3 ? " m" : ""}" style="--i:${i}">${Ic(conStatus(x) === 3 ? "star" : "check")}</span>`).join("")}</div>
    <p class="small">All ${d} lessons done${top ? `, ${top === d ? "all" : top} of them mastered` : ""}${X.cp ? ", and the checkpoint passed" : ""}.${conStatus(c) < 3 ? " The level 4 problems are still there as a bonus." : ""}</p>`,
      nch ? toChapter(nch) : pathEnd());
  }
  return card("", "Lesson done", c.n, L ? `${chapBar(d, ls.length)}<p class="small">Chapter ${L.ch.no}: ${d} of ${ls.length} lessons</p>` : "", nx ? `<a class="btn go" href="#c-${nx.id}">Next lesson: ${esc(nx.n)} ${Ic("fwd")}</a>` : "");
}
// ---------- Concept / lesson page ----------
// A lesson's code editors are built just after it appears (LATER); mountLater builds the rest at once.
let LATER = [], laterT = 0;
function mountLater() { clearTimeout(laterT); const l = LATER; LATER = []; l.forEach(f => f()); }
function laterNext() { clearTimeout(laterT); const f = LATER.shift(); if (f) { f(); laterT = setTimeout(laterNext, 30); } }
const paintCode = el => $$("pre:not([data-c]) > code.py", el).forEach(x => { x.innerHTML = hl(x.textContent, "py"); });   // code inside lesson text
function openConcept(id, sub) {
  const c = CI[id], d = DI[c.d], el = $("#concept");
  if (!(cst[c.id] || {}).o) { cst[c.id] = Object.assign({}, cst[c.id], { o: Date.now() }); store.set("cst", cst); }
  // a lesson of the course: previous / next follow your path, or the course order
  const L = lessonInfo(c.id);
  const rel = c.rel || {}, guides = guideFor(c.id), lc = (c.lc || []).filter(s => LC[s]);
  const objs = (c.obj || []).length ? c.obj : (c.keys || []).slice(0, 3);
  const pre = c.after && CI[c.after] ? CI[c.after] : null;
  const hk = hookOf(c), qs = mcqOf(c), ex = c.ex || [], main = ex[0], exr = c.exr && PBI[c.exr];
  const lead = hk && hk.from === "lead" ? String(c.lead).replace(/^\s*<p>[\s\S]*?<\/p>/, "") : c.lead || "";
  const tryCode = main && (main.norun || main.run === false) ? "" : c.code || (main && main.code && (main.lang || "py") === "py" ? main.code : "");   // not where the lesson itself says that its example can't run in a browser
  const mins = ((c.body || "") + (c.deep || "") + (c.lead || "")).replace(/<[^>]+>/g, " ").split(/\s+/).length / 180 + ex.length * 4 + lessonList(c).filter(x => x.p).length * 10 + qs.length;
  const wmin = Math.max(5, 5 * Math.round(mins / 5)), wh = Math.floor(wmin / 60), wm = wmin % 60;
  const play = typeof PLAYER !== "undefined" && PLAYER.has(c.id), vid = videoHTML(c), gate = recallGate(c);
  const exHTML = (x, k) => { const key = "ex:" + c.id + ":" + k; C[key] = x.code || ""; return `<div class="wex">${x.t ? `<h3>${esc(x.t)}</h3>` : ""}${x.h || ""}${x.code ? `<pre data-c="${key}" data-l="${x.lang || "py"}"></pre>` : ""}${x.after || ""}</div>`; };
  el.innerHTML = `<p class="crumb"><a href="#course">Course</a>&nbsp;› ${L ? `<a href="#ch-${L.ch.at}">Chapter ${L.ch.no}: ${esc(L.ch.ch.n)}</a>&nbsp;› Lesson ${L.num}` : `<a href="#dom-${d.id}">${Ic("d-" + d.id)} ${esc(d.n)}</a>`}</p>
  <h1>${L ? `<span class="lnum">${L.num}</span> ` : ""}${esc(c.n)}</h1>
  <p class="lmeta">${c.pr ? pill(c.pr) : ""}<span title="${LV[c.lv][2]}">${LV[c.lv][0]} ${LV[c.lv][1]}</span><span>about ${wh ? wh + " h" : ""}${wh && wm ? " " : ""}${wm ? wm + " min" : ""}</span></p>
  <i class="lbar0" aria-hidden="true"></i>
  <nav class="lbar" id="c-steps" aria-label="Lesson steps and progress">${stepBarHTML(c)}</nav>
  <div class="lprog" id="c-prog"></div>
  ${hookHTML(hk)}
  <div class="lgoal"><b>What you'll learn</b><ul>${objs.map(o => `<li>${o}</li>`).join("")}</ul>${pre ? `<p class="small">Builds on: ${stDot(conStatus(pre))} <a href="#c-${pre.id}">${esc(pre.n)}</a></p>` : ""}</div>
  ${warmHTML(c)}
  <section id="learn" class="lsec" data-form="${formOf()}">
  <div class="lstart"><div class="hsh" role="heading" aria-level="2">${Sh("read")}Learn</div>${formsHTML(c)}</div>
  <span class="lvid-a"></span>
  ${quickHTML(c, exHTML)}
  <div class="lf lf-r">
  ${c.eli5 && !(hk && hk.from === "eli5") ? `<div class="cbody basic">${c.eli5}</div>` : ""}
  ${lead ? `<div class="cbody">${lead}</div>` : ""}
  ${c.body ? `<div class="cbody">${c.body}</div>` : ""}
  </div>
  ${play ? `<p class="lbridge">${Sh("play")}<span><b>Now see it move.</b> The same idea as a picture you step through, in a window of its own.</span></p>${PLAYER.slot(c.id)}` : ""}
  <span class="lvid-b"></span>
  <div class="lvid lf lf-w${vid ? " lf-r" : ""}">${vid || `<p class="novid"><b>This lesson has no video.</b> The <button type="button" class="linkb" data-form="quick">short version</button> and the <button type="button" class="linkb" data-form="read">full text</button> teach the same thing${play ? ", and so does the picture below" : ""}.</p>`}</div>
  <div class="lf lf-r">
  ${c.deep || c.steps ? `${H2("read", "Detailed explanation")}${c.deep ? `<div class="cbody">${c.deep}</div>` : ""}${c.steps ? cstepsHTML(c.steps, esc) : ""}` : ""}
  ${main ? `${H2("read", "Example")}${exHTML(main, 0)}${ex.length > 1 ? `<details class="watch fd"><summary>More examples (${ex.length - 1})</summary>${ex.slice(1).map((x, k) => exHTML(x, k + 1)).join("")}</details>` : ""}` : ""}
  ${depthHTML(c)}
  </div>
  ${tryCode ? `${H2("solve", "Try it")}<p class="meta">Change the code and run it. Break it on purpose, predict what happens, then check.</p><div class="scratch" data-name="Try it" data-scratch="con-${c.id}" data-seed="con:${c.id}"></div>` : ""}
  ${exr ? `${H2("solve", "Exercise")}<div class="lexr" data-exr="${esc(exr.id)}"></div>` : ""}
  ${(c.pit || []).length ? `<div class="call trap slips lf lf-r"><b>${Sh("careful")}Common mistakes</b><ul>${c.pit.map(x => `<li>${x}</li>`).join("")}</ul></div>` : ""}
  ${guides.map(tp => `<p class="lguide"><a class="btn" href="#t-${tp}">${Ic("course")} Step-by-step lesson: ${esc(TP[tp].n)}</a> <span class="small">the same pattern, taught one small step at a time</span></p>`).join("")}
  ${landHTML(c)}
  ${markHTML(c, learnKey(c), "I've been through it: read, watched or the short version (step 1 done)")}
  <div class="lnext" data-next></div>
  </section>
  ${pracHTML(c).replace(/<\/section>$/, `<div class="lnext" data-next></div></section>`)}
  ${testHTML(c).replace(/<\/section>$/, `<div class="lnext" data-next></div></section>`)}
  <section id="explain" class="lsec aisec">${H2("say", "Practise with AI")}
  <p class="small">${inArtifact() ? "Claude answers right here, using this whole lesson as context." : "Each button builds a prompt from this whole lesson. Press <b>Copy prompt</b> and paste it into any AI chat you like."}</p>
  <div class="aitabs" id="c-aitabs">${[["explain", "behav", "Grade my explanation"], ["simpler", "sync", "Explain it differently"], ["new", "plus", "New question"], ["fups", "reply", "Follow-ups"], ["real", "world", "Real-world example"]].map(([m, ic, t]) => `<button type="button" data-m="${m}" aria-expanded="false" aria-controls="c-aiw">${Ic(ic)}<span>${t}</span></button>`).join("")}</div>
  <div class="fold" id="c-aiw" inert><div><div id="c-ai"></div></div></div></section>
  <section id="recap" class="lsec">${H2("keep", "Summary")}
  ${gate ? recallHTML() : ""}
  <div class="rc-body"${gate ? " hidden" : ""}>
  ${c.sum ? `<div class="cbody">${c.sum}</div>` : ""}
  ${c.keys ? `<div class="call tip wsh">${Sh("keep", "wm")}<b>Remember these</b><ul>${c.keys.map(k => `<li>${k}</li>`).join("")}</ul></div>` : ""}
  ${(c.gl || []).length ? `<h3>Glossary</h3><dl class="gloss">${c.gl.map(([t, x]) => `<dt>${t}</dt><dd>${x}</dd>`).join("")}</dl>` : ""}
  ${(rel.lld || []).length || (rel.c || []).length ? `<div class="relg">
    ${(rel.lld || []).length ? `<div><h3>Designs to build</h3><ul>${rel.lld.map(x => DES.find(z => z.id === x)).filter(Boolean).map(z => `<li><a href="#d-${z.id}">${Sh("solve")}<span>${esc(z.t)}</span></a></li>`).join("")}</ul></div>` : ""}
    ${(rel.c || []).length ? `<div><h3>Related lessons</h3><ul>${rel.c.filter(x => CI[x]).map(x => `<li><a href="#c-${x}">${stDot(conStatus(CI[x]))}<span>${esc(CI[x].n)}</span></a></li>`).join("")}</ul></div>` : ""}
  </div>` : ""}
  ${lc.length ? `<details class="watch fd"><summary>Want more practice? ${lc.length} free LeetCode problem${lc.length > 1 ? "s" : ""}</summary><ul class="lprobs lcl">${lc.map(s => `<li><a href="https://leetcode.com/problems/${s}/" target="_blank" rel="noopener">${esc(LC[s][0])}${Ic("ext")}</a></li>`).join("")}</ul></details>` : ""}
  </div>
  ${markHTML(c, "sm", "I've read the summary")}
  </section>
  <div id="c-fin"></div>
  <div class="cnav">${lessonNav(c)}</div>`;
  if (tryCode) C["con:" + c.id] = tryCode;
  if (typeof PLAYER !== "undefined") PLAYER.fill(el, c.id);
  fillDepth(el, c);
  // the lesson appears first; its code editors, the slowest part, follow a moment later, one at a time
  const later = [...$$("[data-scratch]", el).map(d => () => scratch(d))];
  $$("pre[data-c]", el).forEach(p => { const l = p.dataset.l || "py"; if (l === "py" || l === "js") codeBlock(p, C[p.dataset.c] || "", l); else { p.classList.add("plain"); p.textContent = C[p.dataset.c] || ""; addCopy(p); } });
  paintCode(el);
  wideKeys(el);
  let wasDone = conStatus(c) >= 2, far = [];   // far: what brings the questions, the practice list, the rating and the exercise up to date
  const put = (z, h) => {   // only a line that has changed is drawn again, and the focus stays on its button
    if (!z || z._h === h) return; const first = z._h === undefined, all = () => $$("a,button", z), i = all().indexOf(document.activeElement), k = i < 0 ? "" : kindOf(all()[i]); z._h = h; z.innerHTML = h;
    if (i >= 0) { const n = all()[i]; landOn(n && kindOf(n) === k ? n : $(".ln-b", z)); } if (!first && Motion.some()) z.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
  };
  const upd = quiet => {   // quiet: the change came from another device, so nothing to celebrate
    if (curView !== "c-" + c.id && !String(curView).startsWith("c-" + c.id + "/")) return false;
    far.forEach(f => f && f());   // also after the exercise in the lesson, which stands in the practice list too
    put($("#c-prog", el), progHTML(c));
    const S = lessonSteps(c);
    $$(".lseg", el).forEach(a => { const x = S.st.find(y => y.k === a.dataset.to); if (!x) return; a.style.setProperty("--f", x.f.toFixed(3)); a.setAttribute("aria-label", stepSay(S, x));
      if (x.ok !== a.classList.contains("ok")) { a.classList.toggle("ok", x.ok); $(".lsi", a).innerHTML = stepMark(x); a.classList.toggle("now", x.ok && quiet !== true); } });
    const pc = $(".lpct", el); if (pc) { pc.textContent = pct(S.f); pc.title = `This lesson: ${pct(S.f)} done`; }
    $$("[data-next]", el).forEach(x => put(x, nextHTML(c)));
    $$("input[data-mark]", el).forEach(x => { x.checked = x.dataset.mark === "sm" ? S.st.find(y => y.k === "recap").ok : S.st[0].ok; });
    const now = conStatus(c) >= 2, box = $("#c-fin", el), h = doneHTML(c);
    if (now && !wasDone && quiet !== true) finish(box, doneHTML(c, true)); else if (box._h !== h) box.innerHTML = h;
    box._h = h; wasDone = now; navSoon(); setTimeout(() => { if (typeof drawToc === "function") drawToc(); }, 40);   // after the tick has been drawn
  };
  // Just finished. The card celebrates when it is seen: the leaves join, leaves fly up, the chapter's bar moves up.
  const finish = (box, h) => {
    box.innerHTML = h; const card = $(".donecard", box), chap = card.classList.contains("chdone"), word = chap ? "Chapter complete!" : "Lesson complete!"; let told = false; if (typeof haptic === "function") haptic(chap ? "celebrate" : "success");
    const say = () => { told = true; toast(word); }, go = () => { card.classList.add("on"); if (!told) { speak(word); follow(); } setTimeout(() => Motion.burst($(".dcbig", card)), 620); };
    const follow = () => { const r = card.getBoundingClientRect(), d = Math.min(r.bottom + 24 - innerHeight, r.top - stickyOffset()); if (d > 0 && smooth()) scrollBy({ top: d, behavior: "smooth" }); };   // the last tick stands at the end of the page: it goes along until the way on is in sight too
    if (!Motion.some()) { card.classList.add("on"); return say(); }
    let seen = false; const io = new IntersectionObserver(L => { if (L.some(x => x.isIntersecting)) { seen = true; io.disconnect(); go(); } }, { threshold: .6 }); io.observe($(".dctop", card));   // its head is enough: under the last tick there is seldom room for all of it, and it would leave a hole in the page
    setTimeout(() => { if (!seen) say(); }, 350);   // it is further down: say so where the learner is
  };
  el._upd = upd;
  if (exr && typeof mountExercise === "function") { const box = $(".lexr", el); later.unshift(() => mountExercise(box, exr, upd)); }
  LATER = later; clearTimeout(laterT); laterT = setTimeout(laterNext, 170); if (sub) mountLater();
  far = [wireTest(el, c, upd), wirePrac(el, c, upd)]; wireSteps(el); far.push(wireWalk(el, c, upd), () => { const b = $(".lexr", el); if (b && b._tick) b._tick(); }); put($("#c-prog", el), progHTML(c)); $$("[data-next]", el).forEach(x => put(x, nextHTML(c))); { const f = $("#c-fin", el); f.innerHTML = f._h = doneHTML(c); }
  $("#c-aitabs").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const shut = b.classList.contains("on"), box = $("#c-aiw");
    $$("#c-aitabs button").forEach(x => { x.classList.toggle("on", x === b && !shut); x.setAttribute("aria-expanded", x === b && !shut); });
    if (!shut) mountConceptAI(c, b.dataset.m);   // clicking the open one again folds it away
    box.classList.toggle("open", !shut); box.inert = shut; });
  // back from a problem: land on the practice list, where the problem is ticked and the next one stands. After Back, the place where you were counts
  if (sub === "explain" || sub === "practice") setTimeout(() => { if (curView !== `c-${id}/${sub}`) return; if (sub === "explain") $("#c-aitabs button").click(); if (!HIST.lock) jumpTo($(`#${sub} h2`, el) || $("#" + sub, el)); }, 50);   // to the heading, as the contents do
}
// The whole lesson as plain text, for the AI prompts (Grade my explanation reads all of it).
function lessonContext(c, max = 12000) {
  const t = h => String(h || "").replace(/<(td|th)[^>]*>/g, " | ").replace(/<\/(p|li|tr|h\d|div)>/g, "\n").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
  const hk = hookOf(c), parts = [`LESSON: ${c.n} (${DI[c.d].n}, level ${LV[c.lv][0]} ${LV[c.lv][1]})`];
  if (hk) parts.push("Opening problem: " + t(hk.s) + (hk.q ? " " + t(hk.q) : "") + (hk.a ? " " + t(hk.a) : ""));
  if ((c.obj || []).length) parts.push("Objectives:\n- " + c.obj.map(t).join("\n- "));
  if (typeof PLAYS !== "undefined" && PLAYS[c.id]) parts.push(PLAYER.words(PLAYS[c.id]));
  for (const k of ["eli5", "lead", "body", "deep"]) if (c[k]) parts.push(t(c[k]));
  for (const x of (c.ex || []).slice(0, 3)) parts.push(`Example: ${t(x.t)}\n${t(x.h)}${x.code ? "\n```\n" + x.code + "\n```" : ""}`);
  if ((c.pit || []).length) parts.push("Common mistakes:\n- " + c.pit.map(t).join("\n- "));
  if (c.sum) parts.push("Summary: " + t(c.sum));
  if ((c.keys || []).length) parts.push("Key points:\n- " + c.keys.map(t).join("\n- "));
  if ((c.gl || []).length) parts.push("Glossary:\n" + c.gl.map(([a, b]) => `- ${t(a)}: ${t(b)}`).join("\n"));
  const s = parts.join("\n\n");
  return s.length > max ? s.slice(0, max) + "\n[…lesson continues]" : s;
}
const LEARNER = "The learner is preparing for software engineering interviews and codes in Python. Reward structure and clear communication.";
function mountConceptAI(c, m) {
  const box = $("#c-ai"), ctx = lessonContext(c), short = lessonContext(c, 3000);
  if (m === "explain") mountAI(box, {
    title: "Explain it like you would to an interviewer", input: true, rows: 6, button: "Grade my explanation",
    placeholder: "Type (or dictate) your explanation of “" + c.n + "”. Aim for 1–2 minutes of speech: what it is, why it exists, how it works, a trade-off, an example.",
    prompt: t => t ? `${LEARNER}\n\nHere is the full lesson the learner just finished:\n"""\n${ctx}\n"""\n\nThe learner explained the topic in their own words:\n"""${t}"""\n\nGrade it like a friendly senior interviewer, judging it against everything the lesson covers. Give:\n1. A score out of 10 for correctness and one for clarity/structure.\n2. What was right (brief).\n3. What was missing or wrong, most important first, pointing to the part of the lesson it comes from.\n4. A model 60-second answer they could say out loud.\n5. One follow-up question an interviewer would ask next.\nKeep it under 400 words.` : "",
    onAnswer: () => logActivity("e"), onCopy: () => logActivity("e"),
  });
  else if (m === "simpler") mountAI(box, {
    title: "Explain it differently", input: true, rows: 2, button: "Explain", placeholder: "Optional: what confuses you?",
    prompt: t => `${LEARNER}\n\nThe lesson:\n"""\n${ctx}\n"""\n\nExplain "${c.n}" again from zero, differently from the lesson: a fresh everyday analogy, then the precise technical version, then a tiny Python example if it helps. ${t ? "They're confused about: " + t : ""} Under 300 words.`,
  });
  else if (m === "real") mountAI(box, {
    title: "Where this shows up in real systems", button: "Show me",
    prompt: () => `${short}\n\nGive 3 concrete real-world examples of "${c.n}" in well-known products or systems (what, where, why it was the right choice), and one common mistake engineers make with it. Under 250 words.`,
  });
  else if (m === "fups") { let fctl = null; mountAI(box, {
    title: "Follow-up questions, one at a time", input: true, rows: 3, chat: true, button: "Start",
    placeholder: "Press Start for the first question. Then type your answer here and send it.",
    web: "Optional: your own explanation. It goes into the prompt, and the AI asks on from there.",
    prompt: (t, first) => first ? `${LEARNER}\n\nThe lesson:\n"""\n${ctx}\n"""\n\nAct as an interviewer. The candidate has just explained "${c.n}". Ask the follow-up questions an interviewer would ask next, ONE at a time, getting harder each time. After each answer I give, say briefly what was right and what was missing, then ask the next follow-up. Start now with the first follow-up only.${t ? "\n\nMy explanation was: " + t : ""}` : t,
    after: ctl => { fctl = ctl; }, onAnswer: () => fctl && fctl.setButton("Send answer"),
  }); }
  else if (m === "new") mountAI(box, {
    title: "A new question (saved to your Question drill)", button: "Generate",
    prompt: () => `${short}\n\nExisting questions (don't repeat them): ${conQs(c).map(q => q.q.replace(/<[^>]+>/g, "")).join(" | ")}\n\nWrite ONE new interview question on "${c.n}" at ${LV[c.lv][1]} level, as an interviewer would ask it, with a model answer and 2 follow-up questions with short answers. Answer in exactly this format:\nQ: <question>\nA: <answer, 2-5 sentences>\nF1: <follow-up>\nA1: <answer>\nF2: <follow-up>\nA2: <answer>`,
    onAnswer: text => {
      const g = k => { const m2 = text.match(new RegExp("^" + k + ":\\s*([\\s\\S]*?)(?=\\n(?:Q|A|F1|A1|F2|A2):|$)", "m")); return m2 ? m2[1].trim() : ""; };
      const q = { q: g("Q"), a: esc(g("A")), f: [[g("F1"), esc(g("A1"))], [g("F2"), esc(g("A2"))]].filter(x => x[0]) };
      if (!q.q || !q.a) return;
      q.q = esc(q.q); q.f = q.f.map(([a, b]) => [esc(a), b]);
      aiq[c.id] = (aiq[c.id] || []).concat([q]); store.set("aiq", aiq);
      toast("Saved to your Question drill.");
    },
  });
}
let xdone = store.get("xdone", {});

// ---------- Drill (flashcards with spaced repetition) ----------
// f: the filters (domain, lesson, level); i: where in the pile q you are; log: what you rated in this pile
const DR = { mode: "due", f: {}, q: [], i: 0, cur: null, log: [] };
// "3 to review" in the menu and on Today means what is due, not the pile that was chosen last
addEventListener("click", e => {
  if (e.ctrlKey || e.metaKey || !e.target.closest("a[data-due]") || DR.mode === "due" && !Object.values(DR.f).some(Boolean) && (curView !== "drill" || $("#fc-in"))) return;
  Object.assign(DR, { mode: "due", f: {}, picked: false }); if (curView === "drill") startDrill();
}, true);
const begun = c => conStatus(c) >= 1 || conQs(c).some(q => srs[q.k]);   // or its cards were rated before the drill asked for a started lesson
function drillPool() {
  const f = DR.f, now = Date.now();
  // only lessons you've started: the drill reviews what you've learned, it doesn't teach
  const okC = c => begun(c) && (!f.d || c.d === f.d) && (!f.c || c.id === f.c) && (f.lv == null || f.lv === "" || c.lv <= +f.lv);
  let qs = CONS.filter(okC).flatMap(c => conQs(c).concat(recallOf(c)));
  if (DR.mode === "due") qs = interleave(qs.filter(q => srs[q.k] && srs[q.k].due <= now).sort((a, b) => srs[a.k].due - srs[b.k].due));
  else if (DR.mode === "new") { const order = new Map(pathList().map(([, c], i) => [c.id, i])); qs = qs.filter(q => !srs[q.k]).sort((a, b) => order.get(a.c) - order.get(b.c)); }
  else if (DR.mode === "weak") qs = qs.filter(q => srs[q.k] && srs[q.k].l < 2);
  else qs = qs.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return qs;
}
function drawDrill() {
  const el = $("#drill");
  if (DR.auto && DR.mode === "new" && !DR.picked) DR.mode = "due";   // it began with new cards by itself, because nothing was due. That was then
  DR.auto = DR.mode === "due" && !dueQs().length && !DR.picked; if (DR.auto) DR.mode = "new";
  el.innerHTML = `<h1 class="hsh">${Sh("check")}Question drill</h1>
  <p class="lede">Key points, terms and interview questions from the lessons you've started, mixed. Say the answer out loud, then look and rate yourself: each card comes back just before you'd forget it.</p>
  <div class="dwrap"><div class="dtop">
   <div class="seg" id="dr-mode" role="group" aria-label="Which cards">${[["due", "Due"], ["new", "New"], ["weak", "Weak spots"], ["all", "Shuffle all"]].map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join("")}</div>
   <div class="dprog" id="dr-prog"><span id="dr-at"></span><span class="dpl" aria-hidden="true"><i></i></span></div>
   <button type="button" class="fbtn" id="dr-more" aria-expanded="${!!DR.open}" aria-controls="dr-panel">${Ic("sliders")} Filters<b class="fnum" id="dr-n" hidden></b></button></div>
  <div class="fold ffold${DR.open ? " open" : ""}" id="dr-panel"${DR.open ? "" : " inert"}><div><div class="fgrid three">${[["d", "Domain"], ["c", "Lesson"], ["lv", "Level"]].map(([k, l]) => `<label class="fg"><span>${l}</span><span class="sel"><select id="dr-${k}"></select>${Ic("chevd")}</span></label>`).join("")}</div></div></div>
  <div id="dr-card"></div></div>`;
  $("#dr-mode").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; DR.mode = b.dataset.v; DR.picked = true; startDrill(); });
  foldBtn($("#dr-more"), $("#dr-panel")); $("#dr-more").addEventListener("click", () => { DR.open = !DR.open; });
  $("#dr-d").addEventListener("change", e => { DR.f = { d: e.target.value, lv: DR.f.lv }; startDrill(); });
  $("#dr-c").addEventListener("change", e => { DR.f.c = e.target.value; startDrill(); });
  $("#dr-lv").addEventListener("change", e => { DR.f.lv = e.target.value; startDrill(); });
  startDrill();
}
// a new pile: the line above it shows what is chosen
function startDrill() {
  const f = DR.f, put = (k, any, h) => { const s = $("#dr-" + k); s.innerHTML = `<option value="">${any}</option>${h}`; s.value = f[k] == null ? "" : f[k]; };
  $$("#dr-mode button").forEach(b => { const on = b.dataset.v === DR.mode; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  put("d", "All domains", DOMS.map(d => `<option value="${d.id}">${esc(d.n)}</option>`).join(""));
  put("c", "All lessons", CONS.filter(c => (!f.d || c.d === f.d) && (begun(c) || c.id === f.c)).map(c => `<option value="${c.id}">${esc(c.n)}</option>`).join(""));
  put("lv", "Any level", LV.map((l, i) => `<option value="${i}">Up to ${l[0]} ${l[1]}</option>`).join(""));
  const k = ["d", "c", "lv"].filter(k => f[k] != null && f[k] !== "").length; $("#dr-n").hidden = !k; $("#dr-n").textContent = k || "";
  DR.q = drillPool(); DR.i = 0; DR.log = []; drawCard();
}
// when the next cards come back: "12 cards come back tomorrow"
function nextCards() {
  const now = Date.now(), L = CONS.filter(begun).flatMap(c => conQs(c).concat(recallOf(c))).map(q => srs[q.k] && srs[q.k].due).filter(t => t > now).sort((a, b) => a - b); if (!L.length) return "";
  const soon = L[0] < now + 36e5, end = soon ? now + 36e5 : L[0] + DAY / 2, n = L.filter(t => t <= end).length, d = Math.round((plusDays(new Date(L[0]), 0) - plusDays(new Date(), 0)) / DAY);
  return `${n === 1 ? "One card comes" : nf(n) + " cards come"} back ${soon ? `in ${Math.max(1, Math.round((L[0] - now) / 6e4))} minutes` : d ? inWords(d) : "later today"}.`;
}
function drawCard(swap) {
  const box = $("#dr-card"); if (!box) return;
  DR.cur = swap || DR.q[DR.i];
  const q = DR.cur, n = DR.q.length, at = Math.min(DR.i, n), due = dueQs().length;
  $("#dr-mode [data-v=due]").innerHTML = `Due${due ? ` <span class="segn">${nf(due)}</span>` : ""}`;
  $("#dr-prog").classList.toggle("none", !n); $("#dr-at").textContent = q ? swap ? "Another question" : `${nf(at + 1)} of ${nf(n)}` : `${nf(n)} of ${nf(n)}`; $("#dr-prog i").style.transform = `scaleX(${n ? at / n : 0})`;
  if (!q) return drawPileEnd(box);
  const c = CI[q.c], d = DI[c.d], long = q.q.replace(/<[^>]+>/g, "").length > 110;
  box.innerHTML = `<article class="fcard">
   <div class="fsrc"><span><a href="#dom-${d.id}">${esc(d.n)}</a> <span aria-hidden="true">›</span> <a href="#c-${c.id}">${esc(c.n)}</a></span>${q.ai ? '<span class="aitag">AI</span>' : ""}${q.rc ? '<span class="aitag rc">Recall</span>' : `<span title="${esc(LV[c.lv][2])}">${LV[c.lv][0]} · ${LV[c.lv][1]}</span>`}</div>
   <h2 class="fq${long ? " long" : ""}">${q.q}</h2>
   <div class="fsay"><textarea id="fc-in" rows="1" aria-label="Your answer" placeholder="Say it, or type it here"></textarea><button type="button" id="fc-timer" aria-label="1:00 timer for your answer" title="60 seconds for your answer">${Ic("clock")}<span class="fct" id="fc-t">1:00</span></button><span class="vh" id="fc-said" role="status"></span></div>
   <div class="facts"><button type="button" class="go" id="fc-show" title="Show the answer (Space)">Show the answer</button>
   <div class="fold" id="fc-fold" hidden><div><div id="fc-ans" hidden><div class="fans">${q.a}</div>
    ${(q.f || []).length ? `<div class="fups"><p class="small">Now the follow-ups. Answer each before opening it.</p>${q.f.map(([fq, fa]) => `<details class="fd"><summary><span>${fq}</span></summary><div>${fa}</div></details>`).join("")}</div>` : ""}
    <div class="rate" role="group" aria-label="How well did you know it?"><b>How well did you know it?</b>${["Again", "Hard", "Good", "Easy"].map((t, r) => `<button type="button" data-r="${r}" class="r${r}" title="${t} (key ${r + 1})"><span>${t}</span><em>${nextIn(q.k, r)}</em></button>`).join("")}</div>
    <details class="fd fgrade"><summary>Let an AI grade what you typed</summary><div id="fc-ai"></div></details></div></div></div>
   <button type="button" class="qbtn" id="fc-other">${Ic("shuffle")} Another on this lesson</button><button type="button" class="qbtn" id="fc-skip">Skip ${Ic("skip")}</button></div>
  </article>`;
  const card = box.firstElementChild, inp = $("#fc-in"), next = () => { DR.i++; drawCard(); arrive(box); };
  let tmr = null;
  $("#fc-timer").addEventListener("click", () => {
    clearInterval(tmr); const b = $("#fc-timer"), t = $("#fc-t"), end = Date.now() + 6e4, say = x => { const z = $("#fc-said"); if (z && z.textContent !== x) z.textContent = x; }; b.classList.add("on"); t.textContent = "1:00"; say("The minute has begun.");
    // the button's name stays as it is: one that changed every second would be read out every second. The three moments that count are said
    tmr = setInterval(() => { if (!document.body.contains(t)) return clearInterval(tmr); const left = Math.max(0, Math.round((end - Date.now()) / 1e3)); t.textContent = left > 59 ? "1:00" : left ? "0:" + String(left).padStart(2, "0") : "Time"; if (left < 11) say(left ? "10 seconds left." : "Time is up."); if (!left) { clearInterval(tmr); b.classList.replace("on", "over"); if (curView === "drill") haptic("warn"); } }, 250);
  });
  $("#fc-show").addEventListener("click", () => {
    clearInterval(tmr); const fo = $("#fc-fold"); $("#fc-ans").hidden = fo.hidden = false; $("#fc-show").hidden = $("#fc-timer").hidden = true; void fo.offsetHeight; fo.classList.add("open"); landOn($("#fc-ans"), true);
    if (Motion.full()) Motion.rise($("#fc-ans"), 0, .8);
    $(".fgrade", card).open = !!inp.value.trim();
    mountAI($("#fc-ai"), {
      title: "Grade my answer", button: "Grade it",
      prompt: () => { const t = inp.value.trim(); if (!t) { inp.focus(); return ""; }
        return `${LEARNER}\n\nInterview question (${c.n}): ${q.q.replace(/<[^>]+>/g, "")}\nModel answer: ${q.a.replace(/<[^>]+>/g, "")}\n\nThe learner answered:\n"""${t}"""\n\nGrade it: score /10, what's right, what's missing (most important first), and one sharper follow-up question. Under 200 words.`; },
    });
  });
  $("#fc-skip").addEventListener("click", () => { leaveCard(card, -1); next(); });
  $("#fc-other").addEventListener("click", () => {
    const others = conQs(c).filter(x => x.k !== q.k);
    if (!others.length) { toast("This lesson has only one question so far. Generate more on its page with AI."); return; }
    drawCard(others[Math.floor(Math.random() * others.length)]); arrive(box);
  });
  $$(".rate button", card).forEach(b => b.addEventListener("click", () => {
    const r = +b.dataset.r; rate(q.k, r); DR.log.push(r); haptic("tick"); navSoon();   // the menu counts what is due, too
    if (r === 0 && DR.mode !== "due") DR.q.push(q);
    leaveCard(card, r); next();
  }));
}
// The pile is done, or there was nothing in it.
function drawPileEnd(box) {
  const none = !CONS.some(begun), set = Object.values(DR.f).some(x => x != null && x !== ""), due = DR.mode === "due" && !dueQs().length, nx = nextConcept(), soon = nextCards(), say = (sign, h, p, acts) => { box.innerHTML = `<div class="nores">${sign}<h2>${h}</h2><p>${p}</p><div class="acts">${acts}</div></div>`; };
  const lesson = nx ? `<a class="btn${none || DR.log.length || due ? " go" : ""}" href="#c-${nx.id}">${none ? "Start with" : progOf(nx).S.f > 0 ? "Continue:" : "Learn something new:"} ${esc(nx.n)}</a>` : "", mode = (m, t) => `<button type="button" class="btn" data-mode="${m}">${t}</button>`;
  if (DR.log.length) { const k = DR.log.filter(r => r > 1).length, n = DR.log.length;
    say(Lgo("join", 72), n === 1 ? "One card done" : `All ${Num(n)} cards done`, `You knew ${k === n ? n === 1 ? "it" : "all of them" : k ? k + " of them" : "none of them yet, and that's what the drill is for"}. ${soon}`, lesson + (DR.mode === "all" ? "" : mode("all", "Shuffle all")));
    if (Motion.full()) setTimeout(() => Motion.burst($(".lgo", box)), 620);
  } else if (DR.q.length) say(`<span class="leaft">${Ic("skip")}</span>`, DR.q.length === 1 ? "Skipped" : "All skipped", "Nothing was rated, so they are still in the pile.", mode(DR.mode, "Go through them again") + lesson);
  else if (none) say(`<span class="leaft">${Ic("drill")}</span>`, "No cards yet", `The drill only asks about lessons you've started. Open a lesson in the <a href="#course">course</a>, and its questions appear here.`, lesson);
  else if (due) say(`<span class="leaft">${Ic("check")}</span>`, "Nothing is due right now", `${soon} Reviewing a little every day is the whole trick.`, lesson + mode("new", "Try new cards"));
  else say(`<span class="leaft">${Ic("search")}</span>`, DR.mode === "weak" ? "No weak spots here" : "No cards match", DR.mode === "weak" ? "Cards you rate Again or Hard are collected here." : "Only lessons you've started are included.", set ? `<button type="button" class="btn go" data-mode="">Clear the filters</button>` : lesson);
  $$("[data-mode]", box).forEach(b => b.addEventListener("click", () => { if (b.dataset.mode) { DR.mode = b.dataset.mode; DR.picked = true; } else DR.f = {}; startDrill(); landOn($(".fq", box) || box.firstElementChild); }));
}
// The card leaves: up and to the right when you knew it, down when you didn't, aside when you skip it. Only its picture flies, the next card is already there.
function leaveCard(card, r) {
  if (!Motion.full()) return;
  const b = card.getBoundingClientRect(), g = card.cloneNode(true); g.querySelectorAll("[id]").forEach(e => e.removeAttribute("id")); g.inert = true; g.setAttribute("aria-hidden", "true"); g.classList.add("gone");
  g.style.cssText = `left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`; document.body.append(g);
  const [x, y, t] = r > 1 ? [70, -76, 3] : r < 0 ? [90, 0, 0] : [-8, 84, 0], k = g.animate([{ opacity: 1, transform: "none" }, { opacity: .9, transform: `translate(${x * .45}px,${y * .45}px) rotate(${t * .45}deg)`, offset: .5 }, { opacity: 0, transform: `translate(${x}px,${y}px) rotate(${t}deg)` }], { duration: 180, easing: "ease-in", fill: "forwards" });
  k.onfinish = k.oncancel = () => g.remove();
}
// the next one steps in from the lower left; the keyboard stands on its question
function arrive(box) {
  const card = box.firstElementChild, over = card.getBoundingClientRect().top - topH() - 12; if (over < 0) window.scrollBy(0, over);
  landOn($(".fq", box) || card); if (Motion.full()) Motion.rise(card, 3, 1.5);
}
// Space shows the answer, 1 to 4 rate it, as long as nothing else has the keyboard
document.addEventListener("keydown", e => {
  if (curView !== "drill" || e.altKey || e.ctrlKey || e.metaKey || e.repeat || $("dialog[open]") || e.target.closest("input,textarea,select,[contenteditable]")) return;
  const show = $("#fc-show"), b = $("#fc-ans") && !$("#fc-ans").hidden && /^[1-4]$/.test(e.key) && $(`#dr-card .rate [data-r="${e.key - 1}"]`);
  if (b) { e.preventDefault(); b.click(); } else if (e.key === " " && show && show.offsetHeight && !e.target.closest("button,a,summary")) { e.preventDefault(); show.click(); }
});

// ---------- Tracker ----------
// ---- the activity calendar: a column per week, Monday first
// It begins with the week of the first activity and goes on into the weeks to come (small dots) until a year is full; then it shows the
// last year. A narrower page shows fewer weeks: a column carries the widths it belongs to (.w53 .w40 .w27 .w18, css/site.css picks).
const ACTS = [["r", "card", "cards"], ["x", "answer", "answers"], ["e", "explanation", "explanations"], ["s", "problem", "problems"], ["l", "lesson step", "lesson steps"], ["v", "video", "videos"]];
const dayActs = k => { const a = alog[k] || {}; return { n: Object.values(a).reduce((x, y) => x + y, 0), t: ACTS.filter(([k]) => a[k]).map(([k, one, many]) => `${a[k]} ${a[k] === 1 ? one : many}`).join(", ") }; };
const dayName = (d, long) => d.toLocaleDateString("en-GB", { weekday: long ? "long" : undefined, day: "numeric", month: "long", year: d.getFullYear() === new Date().getFullYear() ? undefined : "numeric" });
const things = n => `${n} thing${n === 1 ? "" : "s"}`;
const plusDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
function heatHTML() {
  const used = Object.keys(alog).filter(k => k <= today() && dayActs(k).n).sort();   // a day that another device has reached already waits until it comes here
  if (!used.length) return `<p class="hnone">Your first square is still to come. Each day you do something, a card, an answer, a problem or a lesson step, fills one here.</p>`;
  const monday = d => plusDays(d, -(d.getDay() + 6) % 7), at = k => new Date(k + "T12:00"), now = plusDays(new Date(), 0), w0 = monday(at(used[0]));
  const have = Math.max(1, Math.round((monday(now) - w0) / (7 * DAY)) + 1), from = N => Math.max(0, have - N), start = plusDays(w0, 7 * from(53)), t = Math.round((now - start) / DAY);
  const cols = Array.from({ length: 53 }, (_, i) => {
    let m = ""; const w = i + from(53), days = Array.from({ length: 7 }, (_, r) => { const d = plusDays(start, i * 7 + r), n = dayActs(dayKey(d)).n; if (d.getDate() === 1) m = d.toLocaleDateString("en-GB", { month: "short" }); return `<i class="${i * 7 + r > t ? "fu" : "h" + (n ? Math.min(4, 1 + Math.floor(n / 6)) : 0)}${i * 7 + r === t ? " td" : ""}"></i>`; }).join("");
    return `<span class="hw ${[53, 40, 27, 18].filter(N => w >= from(N) && w < from(N) + N).map(N => "w" + N).join(" ")}"><b>${m}</b>${days}</span>`;
  }).join("");
  let run = 0, best = 0, prev = null; for (const k of used) { const d = plusDays(at(k), 0); run = prev && Math.round((d - prev) / DAY) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  const top = used.reduce((a, k) => dayActs(k).n > dayActs(a).n ? k : a), n = used.length;
  return `<div class="heatw"><div class="heat" role="slider" tabindex="0" aria-label="Activity, day by day" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${t}" aria-valuetext="Today" data-from="${dayKey(start)}" data-mv="stairs" data-g="heat" data-v="${n}"><span class="hd"><b></b>${[..."MTWTFSS"].map(x => `<i>${x}</i>`).join("")}</span>${cols}</div>
   <div class="htip" hidden></div></div>
  <div class="hfoot"><p class="small">Active on ${n} day${n === 1 ? "" : "s"} so far.${n > 1 ? ` Longest run: ${best} day${best === 1 ? "" : "s"}. Fullest day: ${dayName(at(top))}, with ${things(dayActs(top).n)}.` : ""}</p>
   <p class="hleg small" aria-hidden="true">Things in a day${["0", "1", "6", "12", "18+"].map((x, i) => `<span><i class="h${i}"></i>${x}</span>`).join("")}</p></div>`;
}
// Which day is it, and what happened? Point at a square, tap it, or walk through the days with the arrow keys
function wireHeat(root) {
  const h = $(".heat", root); if (!h) return;
  const tip = $(".htip", root), cols = $$(".hw", h), start = new Date(h.dataset.from + "T12:00"), max = +h.getAttribute("aria-valuemax"), cell = i => $$("i", cols[Math.floor(i / 7)])[i % 7]; let at = max, on = null;
  const hide = () => { tip.hidden = true; if (on) on.classList.remove("on"); on = null; };
  const show = i => {
    const c = cell(i), d = plusDays(start, i), a = dayActs(dayKey(d)); at = i; if (on) on.classList.remove("on"); on = c; c.classList.add("on");
    tip.innerHTML = `<b>${i === max ? "Today, " : ""}${dayName(d, i !== max)}</b><span>${a.n ? things(a.n) + ": " + a.t : i === max ? "Nothing yet" : "A day off"}</span>`; tip.hidden = false;
    const B = tip.parentElement.getBoundingClientRect(), r = c.getBoundingClientRect(), x = r.left - B.left + r.width / 2 - tip.offsetWidth / 2;
    tip.style.left = Math.round(Math.max(0, Math.min(B.width - tip.offsetWidth, x))) + "px"; tip.style.top = Math.round(r.top - B.top - tip.offsetHeight - 8) + "px";
    h.setAttribute("aria-valuenow", i); h.setAttribute("aria-valuetext", tip.innerText.replace(/\n+/g, ": "));
  };
  const of = e => { const c = e.target.closest(".hw i"); if (!c) return -1; const i = cols.indexOf(c.parentElement) * 7 + $$("i", c.parentElement).indexOf(c); return i > max ? -1 : i; };
  h.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const i = of(e); if (i < 0) hide(); else if (cell(i) !== on) show(i); });
  h.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hide(); });
  h.addEventListener("click", e => { const i = of(e); if (i < 0) hide(); else show(i); });
  h.addEventListener("focus", () => { if (h.matches(":focus-visible")) show(at); });
  h.addEventListener("blur", hide);
  h.addEventListener("keydown", e => {
    if (e.key === "Escape" && on) { e.stopPropagation(); return hide(); }
    const first = cols.findIndex(c => c.lastChild.offsetWidth) * 7, by = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1, PageUp: -28, PageDown: 28, Home: first - at, End: max - at }[e.key]; if (by === undefined) return;
    e.preventDefault(); show(Math.max(first, Math.min(max, at + by)));
  });
}
// Where you are in the big picture: the nine parts of the course, or the chapters of your own path in your order
function pathRows() {
  const P = myPath(), now = pathNow(), stOf = c => progOf(c).s;
  const row = (key, to, name, why, chs) => { const cs = chs.flatMap(ch => ch.ls), d = cs.filter(c => stOf(c) >= 2).length, cur = chs.includes(now);
    return `<a class="phase${cur ? " cur" : ""}" href="#ch-${to.at}"${cur ? ' aria-current="step"' : ""}>${stDot(chs.every(ch => chState(ch).done) ? 2 : d || cs.some(c => progOf(c).S.f > 0) ? 1 : 0, Math.min(.95, avgF(cs, progMap(cs))))}<span><b>${esc(name)}</b><span class="small">${esc(why)}</span></span>${pbar(d, cs.length, key)}<em>${P.own && d === cs.length && !chState(to).done ? "checkpoint left" : d ? `${d} of ${cs.length}` : cs.length + " lessons"}</em></a>`; };
  return P.own ? P.ch.map(ch => row("phc:" + ch.no, ch, ch.ch.n, ch.ch.why || "", [ch])).join("") : courseTree().map(p => row("ph:" + p.pi, p.ch.find(ch => !chState(ch).done) || p.ch[0], p.p.n, p.p.why, p.ch)).join("");
}
let trSt = "";   // which concepts the tracker lists. Kept on the way back and when the page is drawn anew
function drawTracker() {
  if (!HIST.move && (history.state || {}).tic == null) trSt = "";
  const el = $("#tracker"), by = [0, 0, 0, 0], dueIn = {}, due = dueQs();
  for (const c of CONS) by[progOf(c).s]++;
  for (const q of due) { const d = CI[q.c].d; dueIn[d] = (dueIn[d] || 0) + 1; }
  const weak = CONS.filter(c => conQs(c).some(q => srs[q.k] && srs[q.k].l < 2)).slice(0, 12), sv = PB.filter(p => solved[p.id]).length;
  el.innerHTML = `<h1>Tracker</h1>
  <p class="lede">Everything you've done, in one place.${typeof SYNC !== "undefined" && SYNC.state() ? "" : ' To keep the same progress on your phone and computer, <button type="button" class="lnk" data-open-settings="data">turn on sync</button>.'}</p>
  <div class="stats big">${Stat(streak(), "td:streak", "day streak", streak() ? Ic("fire") : "")}${Stat(by[2] + by[3], "td:les", `of ${CONS.length} lessons done`)}${Stat(sv, "td:sv", `of ${nf(PB.length)} problems solved`)}</div>
  <p class="tmore">${[[by[3], "mastered"], [by[1], "in progress"], [Object.values(srs).filter(s => s.n).length, "questions practised"], [due.length, "due now"], [DES.filter(z => done["d-" + z.id]).length, `of ${DES.length} LLD designs`]].map(([k, t]) => `<span><b>${nf(k)}</b> ${t}</span>`).join("")}</p>
  <h2>Activity</h2>
  ${heatHTML()}
  <div class="plt"><h2>${myPath().own ? "Your path" : "The whole course"}</h2><button type="button" class="plb" data-path-edit aria-label="Edit your path">${Ic("write")}<span>Edit your path</span></button></div>
  <div id="tr-path">${pathRows()}</div>
  <h2>By domain</h2>
  <div class="scroll"><table class="dtab"><tr><th>Domain</th><th>Level reached</th><th>Progress</th><th>Due</th><th>Next up</th></tr>
  ${DOMS.map(d => { const cs = CBYD[d.id] || [], nx = domNext(cs), lv = domLevel(d), p = p100(domScore(d));
    return `<tr><td><a href="#dom-${d.id}"><span class="ltile">${Ic("d-" + d.id)}</span>${esc(d.n)}</a></td><td>${stairsHTML(cs, "", 1)}<span>${lv >= 0 ? LV[lv][0] + " " + LV[lv][1] : p ? "None yet" : ""}</span></td><td>${pbar(p, 100, "dom:" + d.id)}<span>${p ? p + "%" : ""}</span></td><td>${dueIn[d.id] || ""}</td><td>${nx ? `<a href="#c-${nx.id}">${esc(nx.n)}</a>` : Ic("check") + " All learned"}</td></tr>`; }).join("")}</table></div>
  ${weak.length ? `<h2>Weak spots</h2><p class="meta">Concepts with questions you rated Again or Hard. Watch the video again, then drill them.</p><div class="clist">${weak.map(crow).join("")}</div><p class="acts"><button type="button" id="tr-weak" class="go">${Ic("drill")} Drill weak spots</button></p>` : ""}
  <h2>All concepts</h2>
  <div class="seg" id="tr-st" role="group" aria-label="Show">${[["", "All", CONS.length], ...STN.map((x, k) => [k, x, by[k]])].map(([v, x, k]) => `<button type="button" data-v="${v}" class="${String(v) === trSt ? "on" : ""}" aria-pressed="${String(v) === trSt}">${v === "" ? "" : eyeDot(v)}${x} <span>${k}</span></button>`).join("")}</div>
  <div class="clist" id="tr-list"></div>`;
  const list = $("#tr-list"), drawList = v => { const cs = pathList().map(([, c]) => c).filter(c => v === "" || progOf(c).s === +v); lazyRows(list, list, cs, crow, "tracker", v); if (!cs.length) list.innerHTML = `<p class="hnone">${["Every lesson is begun.", "No lesson is half done.", "Lessons you finish are listed here.", "Mastered is done, plus the level 4 problems and every question right."][v]}</p>`; };
  drawList(trSt);
  $("#tr-st").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $$("#tr-st button").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); drawList(trSt = b.dataset.v); });
  const w = $("#tr-weak"); if (w) w.addEventListener("click", () => { DR.mode = "weak"; DR.f = {}; location.hash = "drill"; });
  wireHeat(el); grow(el);
}

// ---------- AI coach ----------
const COACH = {
  concept: { n: "Concept interview", ic: "target", f: "c", d: "The AI interviews you on a concept, asks follow-ups based on your answers, then scores you.",
    p: (c) => `${LEARNER}\n\nYou are a senior engineer running a ${c ? "focused" : "mixed"} technical interview${c ? ` on "${c.n}" (${DI[c.d].n})` : " across core CS topics"}. Ask ONE question at a time and wait for my answer. After each answer, give one line of feedback, then ask a deeper follow-up that builds on what I said (like a real interviewer drilling down). After 5 questions, stop and give a scorecard: technical depth, correctness, clarity/structure, communication (each /5), my top 3 gaps, and what to study next. Start now with the first question.` },
  coding: { n: "Coding round (DSA)", ic: "code", f: "p", d: "A 45-minute style coding interview. The AI plays the interviewer and pushes you to use the method out loud.",
    p: (c, p) => `${LEARNER}\n\nYou are a friendly but realistic interviewer at a software company running a 45-minute coding interview in Python. ${p ? `Use this problem: "${p.t}": ${p.p.replace(/<[^>]+>/g, "")}` : "Pick a medium problem from a common pattern (hash map, two pointers, sliding window, BFS/DFS, heap, binary search or DP)."}\nRun it like a real round: state the problem briefly; wait for me to ask clarifying questions; make me propose a brute force and its Big-O before coding; nudge (don't solve) if I'm stuck for long; ask me to dry-run my code on an example and name edge cases; then ask one follow-up variant. Only one step per message. At the end score me on: problem solving, communication, code quality, testing, Big-O (each /4) with concrete advice. Start by presenting the problem.` },
  hld: { n: "System design (HLD)", ic: "d-hld", f: "c", d: "A system design round: requirements, estimates, API, data model, architecture, deep dives.",
    p: (c) => `${LEARNER}\n\nYou are a system design interviewer. ${c ? `Design topic: ${c.n}.` : "Pick a classic design question suitable for an entry-level or mid-level interview (URL shortener, chat, news feed, rate limiter, notification system...)."} Make me drive: I should clarify functional and non-functional requirements, estimate scale, define the API and data model, draw the high-level design in words, then deep dive. Ask probing questions about bottlenecks, failure modes, consistency, caching and scaling, one at a time. At the end score: requirements, high-level design, deep dives, trade-offs, communication (each /4) and list what a strong candidate would have added. Begin with the problem statement only.` },
  lld: { n: "Low-level design (LLD)", ic: "blocks", f: "c", d: "Object-oriented design round: entities, classes, patterns, and extensibility.",
    p: (c) => `${LEARNER}\n\nYou are running a low-level design (object-oriented design) interview in Python. ${c ? `Problem: ${c.n}.` : "Pick a classic LLD problem (parking lot, elevator, vending machine, library, splitwise, movie booking...)."} Make me: gather requirements, list entities, propose classes with responsibilities and relationships, choose design patterns with reasons, and write the core classes. Ask about extensibility (a new requirement), concurrency, and SOLID. One step per message. Score at the end: requirements, class design, patterns, code quality, extensibility (each /4). Start with the problem statement only.` },
  behav: { n: "Behavioural", ic: "behav", f: "", d: "STAR-based behavioural questions with probing follow-ups.",
    p: () => `${LEARNER}\n\nYou are a hiring manager running a behavioural interview (a mix of questions about the company's values and general ones: conflict, failure, ownership, tight deadline, disagreement, learning something fast). Ask one question at a time. After my answer, probe like a real interviewer ("what exactly did YOU do?", "what was the measurable result?", "what would you do differently?"). After 4 questions give a scorecard using STAR: situation clarity, my actions, results with numbers, reflection (each /5), and rewrite my weakest answer into a strong STAR answer. Start with the first question.` },
  teach: { n: "Teach me anything", ic: "lecture", f: "c", d: "A patient tutor for any tech topic, from zero.",
    p: (c) => `${LEARNER}\n\nBe my patient tutor. ${c ? `Topic: ${c.n} (${DI[c.d].n}).` : "Ask me what I want to learn."} Teach from zero with analogies, then precise details, checking my understanding with a short question every few paragraphs. Keep each message under 250 words and end each with a question for me.` },
  code: { n: "Review my code", ic: "read", f: "", d: "Paste Python code: get a review like a senior engineer would give.",
    p: () => `${LEARNER}\n\nReview the Python code I'll paste next like a senior engineer in an interview: correctness (with a failing input if any), time and space complexity, edge cases, readability and naming, and a cleaner version. Wait for my code.` },
};
let coachM = "concept";   // the kind of interview you chose last
function drawCoach() {
  const el = $("#coach");
  el.innerHTML = `<h1 class="hsh">${Sh("say")}AI coach</h1>
  <p class="lede">Practise the part that books can't teach: answering out loud while someone pushes back. The coach plays the interviewer, follows up on what you actually say, and scores you at the end.</p>
  <div class="cwrap"><div class="cgrid"><div class="cmodes" id="coach-modes" role="group" aria-label="Kind of interview">${Object.entries(COACH).map(([k, m]) => `<button type="button" data-m="${k}"><span class="cmt">${Ic(m.ic)}</span><span class="cmn"><b>${m.n}</b><span class="small">${m.d}</span></span>${Ic("check", "cmk")}</button>`).join("")}</div>
  <section class="cform" aria-labelledby="coach-n"><h2 id="coach-n"></h2><p id="coach-d"></p>
   <label class="fg" id="coach-f"><span>Focus on</span><span class="sel"><select id="coach-c"></select>${Ic("chevd")}</span></label>
   <div id="coach-ai"></div><p class="small" id="coach-where"></p></section></div></div>`;
  const LIST = { c: DOMS.map(d => `<optgroup label="${esc(d.n)}">${(CBYD[d.id] || []).map(c => `<option value="c:${c.id}">${esc(c.n)}</option>`).join("")}</optgroup>`).join(""), p: sortedPB.slice(0, 120).map(p => `<option value="p:${p.id}">${esc(p.t)}</option>`).join("") };
  let kind = null, ctl = null;
  const draw = () => {
    const m = coachM, M = COACH[m], sel = $("#coach-c");
    $$("#coach-modes button").forEach(b => { const on = b.dataset.m === m; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $("#coach-n").textContent = M.n; $("#coach-d").textContent = M.d; $("#coach-f").hidden = !M.f;
    if (M.f && M.f !== kind) { kind = M.f; sel.innerHTML = `<option value="">Anything (the AI picks)</option>${LIST[kind]}`; }
    mountAI($("#coach-ai"), {
      title: M.n, chat: true, input: true, rows: 4, button: "Start",
      placeholder: m === "code" ? "Paste your Python code here, then press Start." : m === "teach" ? "What would you like to learn? Write it here, then press Start." : "Press Start, then answer here. Tip: say your answer out loud first, then type the gist. Ctrl+Enter sends.",
      web: m === "code" ? "Paste your Python code here. It goes into the prompt." : m === "teach" ? "What would you like to learn? It goes into the prompt." : "Optional: what your interviewer should know, for example the job you're applying for. It goes into the prompt.",
      prompt: (t, first) => { const v = M.f ? sel.value : ""; return first ? M.p(v.startsWith("c:") ? CI[v.slice(2)] : null, v.startsWith("p:") ? PBI[v.slice(2)] : null) + (t ? "\n\nMy first message: " + t : "") : t; },
      after: k => { ctl = k; $("#coach-ai .ai-go").addEventListener("click", () => setTimeout(() => k.setButton("Send"), 0)); },
    });
  };
  const where = () => { $("#coach-where").innerHTML = AI.ready ? "<b>Live:</b> Claude runs inside this page. Your conversation isn't saved." : "The coach writes the interviewer's prompt for you. Copy it, paste it into any AI chat, and the interview goes on there. In the Claude app version of this course the coach runs right here."; };
  where(); AI.onReady(where);
  $("#coach-modes").addEventListener("click", e => { const b = e.target.closest("button"); if (!b || b.dataset.m === coachM) return; coachM = b.dataset.m; draw(); if (Motion.full()) for (const x of [$("#coach-n"), $("#coach-d")]) Motion.rise(x, 0, .5); });
  $("#coach-c").addEventListener("change", () => { ctl.reset(); ctl.setButton("Start"); });   // another topic is a new conversation; what you typed stays
  draw();
}

// ---------- Trends: a magazine page ----------
function drawTrends() {
  const el = $("#trends"), cats = [...new Set(TRENDS.map(t => t.cat))], site = h => new URL(h).hostname.replace(/^www\./, ""), code = x => x.replace(/`([^`]+)`/g, "<code>$1</code>");
  const piece = t => `<article class="tcardx"><div><div class="tch"><h3>${esc(t.n)}</h3>${t.hot ? '&nbsp;<span class="aitag">Hot</span>' : ""}</div><p>${code(t.what)}</p></div><div><p class="small"><b>Why it matters.</b> ${code(t.why)}</p>${t.tryit ? `<p class="small"><b>Try it.</b> ${code(t.tryit)}</p>` : ""}${t.link ? `<a class="srcl" href="${t.link}" target="_blank" rel="noopener" aria-label="${esc(t.n)}: ${site(t.link)}">${site(t.link)}${Ic("ext")}</a>` : ""}</div></article>`;
  el.innerHTML = `<h1>Stay ahead: tech and AI trends</h1>
  <p class="lede">What engineers are actually adopting, why it matters, and how to try it in an evening. For the last few weeks, ask for a <button type="button" class="lnk" data-live>live briefing</button>.</p>
  ${cats.map(cat => `<section class="mag"><div class="magh"><h2>${esc(cat)}</h2><span class="small">${esc(TRENDS_ASOF)}</span></div><div class="tgrid">${TRENDS.filter(t => t.cat === cat).map(piece).join("")}</div></section>`).join("")}
  <h2>Your weekly “stay ahead” routine</h2>
  <ol class="rules">${TREND_ROUTINE.map(x => `<li>${x}</li>`).join("")}</ol>
  <h2>Live briefing</h2><div id="tr-ai"></div>
  <h2>Where to follow, without drowning</h2><ul class="res">${TREND_SOURCES.map(([n, w, h]) => `<li><a href="${h}" target="_blank" rel="noopener">${esc(n)}${Ic("ext")}</a><span>${w}</span></li>`).join("")}</ul>`;
  $("[data-live]", el).addEventListener("click", () => jumpTo($("#tr-ai").previousElementSibling));
  mountAI($("#tr-ai"), {
    title: "What changed recently?", input: true, rows: 3, button: "Get the briefing", webSearch: true,
    placeholder: "Optional focus, e.g. “AI coding tools”, “Python ecosystem”, “databases”, “GPUs”. Leave empty for everything.",
    prompt: t => `Today is ${new Date().toDateString()}. Give a concise briefing for a software engineer who wants to stay ahead of the curve${t ? `, focused on: ${t}` : " across AI models and tools, AI coding assistants and agents, programming languages and frameworks, cloud/infra, databases, and hardware"}. Search the web for news from the last 30–60 days. For each of 8–10 items: what it is (1 line), why it matters for software engineers (1 line), and a concrete way to try it this week. Then list 3 skills worth learning now and why. Prefer primary sources (official blogs, release notes). Be factual; say when something is a rumour or unconfirmed.`,
  });
}

// ---------- boot ----------
// content/atlas/x-*.js extend existing lessons with MORE({id, deep, ex, q, keys}).
// New questions go after the existing ones, so saved review progress keeps its keys.
// It runs again when a lesson's depth text arrives (js/walk.js, fillDepth) and then adds only what is new in the queue.
let MOREN = 0;
function applyMore() {
  const by = Object.fromEntries(CONS.map(c => [c.id, c]));
  while (MOREN < MOREQ.length) {
    const m = MOREQ[MOREN++], c = by[m.id]; if (!c) { console.warn("MORE for unknown concept", m.id); continue; }
    if (m.q) c.q = (c.q || []).concat(m.q);
    if (m.ex) c.ex = (c.ex || []).concat(m.ex);
    if (m.deep) c.deep = (c.deep || "") + m.deep;
    if (m.keys) c.keys = (c.keys || []).concat(m.keys);
    if (m.ex0) c.ex = m.ex0.concat(c.ex || []);
    if (m.lead) c.lead = (c.lead || "") + m.lead;
    for (const k of ["obj", "pit", "chk", "mcq", "gl", "vmore", "faq", "myth"]) if (m[k]) c[k] = (c[k] || []).concat(m[k]);
    for (const k of ["hook", "sum", "exr", "vbest", "wk", "tl"]) if (m[k]) c[k] = m[k];
    for (const k in m.fx || {}) { const q = (c.q || [])[k]; if (q) q.f = (q.f || []).concat(m.fx[k]); else console.warn("MORE fx: no question", m.id, k); }
  }
}
// content/practice/*.js: PRAC(id, {q: [[question, answer]], x: [[title, task, solution]], lc: [LeetCode slugs]}).
function applyPrac() {
  const by = Object.fromEntries(CONS.map(c => [c.id, c]));
  for (const id in PRACS) { const c = by[id], o = PRACS[id]; if (!c) { console.warn("PRAC for unknown concept", id); continue; } c.xr = o.x || []; c.lc = o.lc || []; }
}
function atlasBoot() {
  atlasLoad(); applyMore(); applyPrac();
  CI = Object.fromEntries(CONS.map(c => [c.id, c])); DI = Object.fromEntries(DOMS.map(d => [d.id, d]));
  CBYD = {}; for (const c of CONS) (CBYD[c.d] = CBYD[c.d] || []).push(c);
  $("#home")._onShow = drawHome; $("#atlas")._onShow = drawAtlas; $("#drill")._onShow = () => { if ($("#fc-in") && (HIST.move || (history.state || {}).tic != null)) return; drawDrill(); };
  $("#tracker")._onShow = drawTracker; $("#coach")._onShow = drawCoach; $("#trends")._onShow = drawTrends;
  XROUTES.push({ pre: "dom-", sec: "domain", ok: id => !!DI[id], open: id => openDomain(id) });
  courseBoot();
  XROUTES.push({ pre: "c-", sec: "concept", ok: id => !!CI[id.split("/")[0]], open: id => { const [cid, sub] = id.split("/"); openConcept(cid, sub); } });
}
