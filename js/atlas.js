"use strict";
// Tech Atlas: every domain of tech, from level 0 to expert.
// Domains (DOMS) hold concepts (CONS). Each concept has a plain explanation, a verified
// video, interview questions with follow-ups, and links to practice. Questions feed a
// spaced-repetition drill; everything you do feeds the tracker and the Today plan.
// Loaded before app.js; atlasBoot() runs from app.js once the shared helpers exist.

const LV = [
  ["L0", "Zero", "Never seen it. What is it, in plain words?"],
  ["L1", "Foundations", "You can explain it and use it in simple cases."],
  ["L2", "Interview-ready", "What SDE-1/SDE-2 interviews ask: trade-offs, edge cases, follow-ups."],
  ["L3", "Deep", "How it works inside. Senior interviews and real production work."],
  ["L4", "Expert", "Frontier and specialist knowledge."],
];
const STN = ["Not started", "In progress", "Done", "Mastered"];
const STI = ["○", "◔", "◕", "●"];
const DAY = 864e5, IVL = [0, 1, 3, 7, 16, 35, 90]; // days per box

let CI = {}, DI = {}, CBYD = {};
let cst = {}, srs = {}, alog = {}, aiq = {};

function atlasLoad() {
  PROGC = new Map();   // the remembered progress (course.js) belongs to the old data
  cst = store.get("cst", {}); srs = store.get("srs", {}); alog = store.get("alog", {}); aiq = store.get("aiq", {});
  if (typeof mcqSt !== "undefined") { mcqSt = mcqLive(); xatt = store.get("xatt", {}); xdone = store.get("xdone", {}); }
}
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
function logActivity(kind, n = 1) {
  const t = today(); alog[t] = alog[t] || {}; alog[t][kind] = (alog[t][kind] || 0) + n; store.set("alog", alog);
}
function streak() {
  let n = 0; const d = new Date();
  if (!alog[today()]) d.setDate(d.getDate() - 1);
  for (;;) {
    const k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    if (!alog[k]) break; n++; d.setDate(d.getDate() - 1);
  }
  return n;
}

// ---------- questions & scores ----------
function conQs(c) {
  const base = (c.q || []).map((q, i) => Object.assign({ k: c.id + "#" + i, c: c.id }, q));
  const extra = (aiq[c.id] || []).map((q, i) => Object.assign({ k: c.id + "#ai" + i, c: c.id, ai: true }, q));
  return base.concat(extra);
}
function qScore(k) { const s = srs[k]; return s ? Math.min(s.b, 4) / 4 : 0; }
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
// Lessons finished under the old rule (every item done) keep their Learn and Summary ticks until unticked.
const learnKey = c => bestVideo(c)[0] ? "v" : "r";
const itemDone = (c, x) => x.p ? !!solved[x.p.id] : xrDone(c, x.i);
function lessonSteps(c) {
  const g = lessonProg(c), s = cst[c.id] || {}, L = lessonList(c), old = g.total > 0 && g.done === g.total;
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
const conScore = c => lessonSteps(c).f;
// 0 not started · 1 in progress · 2 done (all 4 steps) · 3 mastered (done, level 4 too, every question right)
function conStatus(c, S = lessonSteps(c)) {
  if (S.done) return S.hard[0] === S.hard[1] && S.q[2] === S.q[1] ? 3 : 2;
  return S.f > 0 || visited(c) ? 1 : 0;
}
// a progress ring: f from 0 to 1, with the percentage (or a ✓) in the middle
function ringSVG(f, size = 56, label) {
  const r = 15.5, C = 2 * Math.PI * r, done = f >= 1;
  return `<span class="ring${done ? " done" : ""}" style="width:${size}px;height:${size}px;font-size:${Math.round(size * .25)}px" role="img" aria-label="${label || Math.round(f * 100) + "% done"}" data-f="${Math.round(f * 100)}"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="${r}" class="rbg"/><circle cx="18" cy="18" r="${r}" class="rfg" stroke-dasharray="${(C * Math.min(1, f)).toFixed(2)} ${C.toFixed(2)}"/></svg><b>${done ? Ic("check") : Math.round(f * 100) + "%"}</b></span>`;
}
// tick or untick one of a lesson's boxes (v watched, r read it, sm read the summary)
function setMark(id, k, on) {
  const was = conStatus(CI[id]) >= 2;
  cst[id] = Object.assign({}, cst[id], { [k]: on ? 1 : 0 }); store.set("cst", cst);
  if (on) logActivity(k === "v" ? "v" : "l");
  $$(`input[data-mark="${k}"][data-cid="${id}"]`).forEach(x => { x.checked = !!on; });
  if (typeof haptic === "function") haptic("press");
  document.dispatchEvent(new CustomEvent("tic:prog", { detail: { id, was } }));
}
function domScore(d) { const cs = CBYD[d.id] || []; return cs.length ? cs.reduce((a, c) => a + progOf(c).S.f, 0) / cs.length : 0; }
function domLevel(d) {
  let lv = -1;
  for (let L = 0; L <= 4; L++) {
    const cs = (CBYD[d.id] || []).filter(c => c.lv === L);
    if (!cs.length) { if (lv === L - 1) lv = L; continue; }
    if (cs.every(c => conStatus(c) >= 2)) lv = L; else break;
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
const nextIn = (k, r) => { const b = (srs[k] || { b: 0 }).b; if (r === 0) return "5 min"; if (r === 1) return Math.max(1, IVL[Math.max(1, b)] / 2) + "d"; const nb = Math.min(6, b + (r === 3 ? 2 : 1)); return IVL[nb] + "d"; };
function setStatus(id, s) { cst[id] = Object.assign({}, cst[id], { s, t: Date.now() }); store.set("cst", cst); if (s >= 2) logActivity("l"); }

// ---------- the learning path ----------
// [part, concept, chapter] in course order (js/course.js builds the syllabus)
function pathList() { return courseLessons().map(l => [l.P.p, l.c, l.ch]); }
function nextConcept() { const p = pathList().find(([, c]) => conStatus(c) < 2); return p ? p[1] : null; }

// ---------- small render helpers ----------
const lvBadge = lv => `<span class="lvb l${lv}" title="${LV[lv][2]}">${LV[lv][0]} · ${LV[lv][1]}</span>`;
// the one mark for a lesson's state: empty ring, part-filled ring, green tick (done), green star (mastered)
const stDot = (s, f) => `<i class="pip std s${s}" style="--f:${s >= 2 ? 1 : f !== undefined ? f.toFixed(2) : s ? .5 : 0}" role="img" aria-label="${STN[s]}" title="${STN[s]}"></i>`;
const pct = x => Math.round(x * 100) + "%";
// Video cards. Not everyone can reach YouTube (blocked at work, school or in their country), so:
//  - every card links to YouTube AND to an Invidious mirror (an open-source front-end that streams the
//    same video from its own servers), and Settings → Learning → Videos picks which one a click plays;
//  - on "Automatic" the site checks once whether YouTube is reachable and switches to the mirror if not;
//  - every video has a written summary next to it (concept key points, problem walkthroughs), opened
//    automatically when YouTube is unreachable or videos are set to "Text only".
// Inside the Claude artifact remote images and other sites' iframes are blocked, so cards are plain links.
const inArtifact = () => !!(window.claude && typeof window.claude.use === "function");
const INV_HOSTS = ["yewtu.be", "inv.nadeko.net", "invidious.nerdvpn.de", "invidious.tiekoetter.com"];
let YT_OK = null;            // null = not checked yet, true / false after the check
const vSet = k => (typeof SET !== "undefined" && SET[k]) || "";
function invHost() { const h = String(vSet("vinst") || INV_HOSTS[0]).trim().replace(/^https?:\/\//, "").replace(/\/.*$/, ""); return /^[a-z0-9.-]+(:\d+)?$/i.test(h) ? h : INV_HOSTS[0]; }
// "lec" = YouTube is out of reach: university lectures (Harvard CS50, MIT OCW) that play on the page itself.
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
  <div class="vmeta"><b>${esc(v.t)}</b><span class="small">${esc(v.c)}${v.m ? " · " + esc(v.m) : ""}</span><span class="acts vlinks" style="margin:6px 0 0"><a class="btn vyt" href="${ytUrl(v.y)}" target="_blank" rel="noopener">YouTube${Ic("ext")}</a><a class="btn vinv" href="${invUrl(v.y)}" target="_blank" rel="noopener" title="Watch the same video through an Invidious mirror. Volunteer mirrors are often down or ask for a bot check: the university lectures on this page are the reliable option.">Mirror${Ic("ext")}</a>${cid ? `<label class="small vw"><input type="checkbox" data-mark="v" data-cid="${esc(cid)}" ${CI[cid] && lessonSteps(CI[cid]).st[0].ok ? "checked" : ""}> Watched</label>` : ""}</span></div></div>`;
}
// ---------- Lectures that play without YouTube ----------
// NOVID (content/atlas/novid.js, built by tools/novideo.py) maps a lesson to full university lectures
// served as plain MP4 files by cdn.cs50.net and archive.org, so they play in a <video> tag on this page.
// keys: lesson ids, best first; open: start expanded; max: how many lectures to list.
function novidItems(keys, max) {
  const seen = new Set(), out = [];
  for (const k of keys || []) for (const v of (typeof NOVID !== "undefined" && NOVID[k]) || []) if (!seen.has(v.u)) { seen.add(v.u); out.push(v); }
  return out.slice(0, max || 4);
}
function novidHTML(keys, open, max) {
  const vs = novidItems(keys, max); if (!vs.length) return "";
  return `<details class="nvb" data-nv${open || lecFirst() ? " open" : ""}><summary>${Ic("lecture")} Watch without YouTube: ${vs.length === 1 ? "a university lecture" : vs.length + " university lectures"} on this</summary>
  <p class="small">Full lectures from Harvard CS50 and MIT OpenCourseWare, served by their own sites (cdn.cs50.net and archive.org), not YouTube. Press play to watch here. Lectures are long: use the timeline to skip to the part you need.</p>
  <div class="nvl">${vs.map(v => `<div class="nv" data-u="${esc(v.u)}"${v.lo ? ` data-lo="${esc(v.lo)}"` : ""}><button type="button" class="nvp" aria-label="Play: ${esc(v.t)}">${Ic("play")}</button><div class="nvm"><b>${esc(v.t)}</b><span class="small">${esc(v.s)}</span><span class="small nvx"><a href="${esc(v.u)}" target="_blank" rel="noopener">Open video${Ic("ext")}</a>${v.lo ? ` · <a href="${esc(v.lo)}" target="_blank" rel="noopener" title="360p: a much smaller download for slow connections">Small file${Ic("ext")}</a>` : ""}${v.pg ? ` · <a href="${esc(v.pg)}" target="_blank" rel="noopener">Course page${Ic("ext")}</a>` : ""}</span></div></div>`).join("")}</div></details>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest(".nvp"); if (!b) return;
  const row = b.closest(".nv"), slow = navigator.connection && /(^|-)2g$/.test(navigator.connection.effectiveType || "");
  const v = document.createElement("video");
  v.controls = true; v.autoplay = true; v.preload = "metadata"; v.playsInline = true; v.className = "nvv";
  v.src = (slow && row.dataset.lo) || row.dataset.u;
  v.onerror = () => {   // e.g. the Claude artifact blocks other sites' media: keep the links, explain
    if (row.dataset.lo && v.src !== row.dataset.lo && !v.dataset.retry) { v.dataset.retry = 1; v.src = row.dataset.lo; return; }
    v.replaceWith(Object.assign(document.createElement("p"), { className: "small nverr", textContent: "This page can't play the video here. Use “Open video” to watch it in a new tab." }));
  };
  b.replaceWith(v); row.classList.add("on");
  for (const o of document.querySelectorAll("video.nvv")) if (o !== v) o.pause();
});

// A written stand-in for a video, shown under it: summary = HTML, open = start expanded
function vidSummary(title, html, auto) {
  return `<details class="vsum"${auto ? " data-auto" : ""}${auto && vidOpen() ? " open" : ""}><summary>${Ic("note")} ${title}</summary><div class="vsumb">${html}</div></details>`;
}
// Called when the YouTube check finishes or the video setting changes: re-point every card on the page.
function refreshVids() {
  document.body.classList.toggle("vtext", vSrc() === "text" || vSrc() === "lec");
  document.body.classList.toggle("vnone", vSrc() === "text");
  document.body.classList.toggle("ytblocked", YT_OK === false);
  for (const card of document.querySelectorAll(".vcard[data-y]")) {
    const y = card.dataset.y, a = card.querySelector(".vthumb"), inv = card.querySelector(".vinv");
    if (a) a.href = vidUrl(y);
    if (inv) inv.href = invUrl(y);
  }
  if (vidOpen()) for (const d of document.querySelectorAll("details.vsum[data-auto]")) d.open = true;
  if (lecFirst()) for (const d of document.querySelectorAll("details.nvb[data-nv]")) d.open = true;
  for (const n of document.querySelectorAll(".vnote")) n.hidden = !(YT_OK === false && (vSet("vsrc") || "auto") === "auto");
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
  f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(y) + "?autoplay=1&rel=0";
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.title = "Video"; f.className = "vframe";
  b.replaceWith(f);
});
const vnote = () => `<p class="call warn vnote"${YT_OK === false && (vSet("vsrc") || "auto") === "auto" ? "" : " hidden"}><b>YouTube doesn't seem reachable from here.</b> Where a university lecture covers the topic, it plays on the page below (Harvard CS50 or MIT, no YouTube needed), and the written summary is open. You can change this in <button type="button" class="lnk" data-open-settings>Settings → Learning → Videos</button>.</p>`;
document.addEventListener("change", e => {
  const w = e.target.closest("input[data-mark]"); if (!w || !CI[w.dataset.cid]) return;
  setMark(w.dataset.cid, w.dataset.mark, w.checked);
});
// Long lists: draw the first rows, and add more as the reader gets near the end. `after` is the element the
// invisible end marker goes behind. A list redrawn with the same key keeps the rows it had reached, so Back
// can return to the same spot.
const LAZYN = {};
function lazyRows(box, after, items, row, id, key = "", head = "", step = 60) {
  const st = LAZYN[id] && LAZYN[id].key === key ? LAZYN[id] : (LAZYN[id] = { key, n: step });
  if (!("IntersectionObserver" in window)) st.n = Infinity;
  if (st.io) st.io.disconnect(); if (st.end) st.end.remove();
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
function drawHome() {
  const el = $("#home"), nc = nextConcept(), T = todayList(), due = T.due.length, t = alog[today()] || {};
  const nextP = sortedPB.find(p => !solved[p.id] && p.pr === 1) || sortedPB.find(p => !solved[p.id]);
  const learned = CONS.filter(c => conStatus(c) >= 2).length;
  const conf = CONS.filter(c => conStatus(c) >= 2); const expl = conf.length ? conf[(new Date().getDate()) % conf.length] : nc;
  const item = (ok, ic, title, sub, href, btn) => `<li class="tdo ${ok ? "ok" : ""}"><span class="tck">${ok ? Ic("check") : ic}</span><div><b>${title}</b><span class="small">${sub}</span></div>${href ? `<a class="btn ${ok ? "" : "go"}" href="${href}">${btn}</a>` : ""}</li>`;
  const ph = nc ? pathList().find(([, c]) => c === nc)[0] : PATH[PATH.length - 1], names = (L, f) => L.slice(0, 3).map(f).join(", ") + (L.length > 3 ? ` and ${L.length - 3} more` : "");
  const mins = Math.max(1, Math.round(due * .6 + T.rsd.length * 12 + T.shaky.length * 3)), s = n => n === 1 ? "" : "s";
  // what keeps it: each row disappears from tomorrow's list when it's done today
  const keep = [
    due ? item(false, Ic("drill"), `Review ${due} card${s(due)}`, `${T.rc ? `${T.rc} key point${s(T.rc)} and term${s(T.rc)}` : ""}${T.rc && due - T.rc ? ", " : ""}${due - T.rc ? `${due - T.rc} interview question${s(due - T.rc)}` : ""} from ${T.les} lesson${s(T.les)}, mixed. Say each answer before you show it.`, "#drill", "Start") : "",
    T.rsd.length ? item(false, Ic("repeat"), `Solve ${T.rsd.length} problem${s(T.rsd.length)} again, from a blank editor`, `You solved ${T.rsd.length === 1 ? "it" : "them"} before, and ${T.rsd.length === 1 ? "it is" : "they are"} due: ${names(T.rsd, p => esc(p.t))}.`, "#solve-" + T.rsd[0].id, "Start") : "",
    T.shaky.length ? item(false, Ic("eye"), `Look again at ${T.shaky.length === 1 ? "a lesson" : T.shaky.length + " lessons"} that didn't land`, `You marked ${T.shaky.length === 1 ? "it" : "them"} Shaky or Lost: ${names(T.shaky, c => `<a href="#c-${c.id}">${esc(c.n)}</a>`)}. Take the short version or the picture, then answer "Did it land?" again.`, "#c-" + T.shaky[0].id, "Open") : "",
    T.cps.length ? item(false, Ic("flag"), `Take the checkpoint of Chapter ${T.cps[0].no}`, `Every lesson of “${esc(T.cps[0].ch.n)}” is done. The checkpoint is the last thing it needs${T.cps.length > 1 ? `, and ${T.cps.length - 1} more chapter${s(T.cps.length - 1)} wait${T.cps.length === 2 ? "s" : ""} for theirs` : ""}.`, "#cp-" + T.cps[0].no, "Open") : "",
  ].filter(Boolean);
  el.innerHTML = `<div class="hero home-hero">
   <h1>Today</h1>
   <p class="lede">${T.n ? `Go through this list from the top. The first part keeps what you've already learned: about ${mins} minute${s(mins)} today. Then comes one new lesson.` : "Nothing you've learned is due today, so go straight to something new."}</p>
   <div class="stats">
    <div class="stat"><b>${streak()}${Ic("fire")}</b><span>day streak</span></div>
    <div class="stat"><b>${due}</b><span>cards due</span></div>
    <div class="stat"><b>${learned}/${CONS.length}</b><span>concepts learned</span></div>
    <div class="stat"><b>${PB.filter(p => solved[p.id]).length}</b><span>problems solved</span></div>
   </div></div>
  <h2 class="hsh tdh">${Sh("keep")}Keep what you've learned</h2>
  <ol class="todo" id="td-keep">
   ${keep.join("") || item(true, "", "Nothing is due", (t.r || 0) ? `You reviewed ${t.r} card${s(t.r)} today. The next ones come back by themselves when it's time.` : learned || Object.keys(srs).length ? "Everything you've learned is on schedule. It comes back here just before you'd forget it." : "When you finish a lesson, its key points come back here after a day, then after 3, 7, 16 and 35 days.", "", "")}
  </ol>
  <h2 class="hsh tdh">${Sh("read")}Learn something new</h2>
  <ol class="todo" id="td-new">
   ${nc ? item((t.l || 0) > 0, Ic("course"), "Lesson: " + esc(nc.n), `${esc(DI[nc.d].n)} · ${LV[nc.lv][0]} ${LV[nc.lv][1]}. The lesson tells you what to do next at every step.`, "#c-" + nc.id, conStatus(nc) ? "Continue" : "Start") : item(true, "", "You've learned every lesson on the path", "Keep reviewing, and use the AI coach for new questions.", "", "")}
   ${nextP ? item((t.s || 0) > 0, Ic("arena"), "Code: " + esc(nextP.t), "Use the method: clarify, examples, brute force, improve, code, test. Talk out loud.", "#solve-" + nextP.id, "Solve") : ""}
   ${expl ? item((t.x || 0) > 0, Ic("speak"), "Explain out loud: " + esc(expl.n), "Two minutes, as if to an interviewer. Explaining shows you the gaps that reading hides.", "#c-" + expl.id + "/explain", "Explain") : ""}
  </ol>
  <div class="grid2 home-g">
   <div><h2>Where you are on the path</h2><div id="home-path"></div></div>
   <div><h2>Domains</h2><div class="dbars">${DOMS.map(d => `<a class="dbar" href="#dom-${d.id}"><span>${Ic("d-" + d.id)} ${esc(d.n)}</span><span class="pbar"><span style="width:${pct(domScore(d))}"></span></span><em>${pct(domScore(d))}</em></a>`).join("")}</div>
   <p class="acts"><a class="btn" href="#atlas">${Ic("atlas")} Whole tech map</a><a class="btn" href="#tracker">${Ic("tracker")} Tracker</a><a class="btn" href="#dom-method">${Ic("plan")} Interview method</a></p></div>
  </div>
  <p class="small">You're in phase: <b>${esc(ph.n)}</b>. ${learned ? "" : "New here? Start with <a href=\"#dom-method\">The interview method</a>: how to approach a problem and talk through it."}</p>`;
  const pl = pathList();
  $("#home-path").innerHTML = PATH.map(p => {
    const cs = pl.filter(([q]) => q === p).map(([, c]) => c), d = cs.filter(c => conStatus(c) >= 2).length;
    return `<div class="phase ${p === ph ? "cur" : ""}"><div class="row"><b>${esc(p.n)}</b><span class="small">${d}/${cs.length}</span></div><p class="small">${esc(p.why)}</p>${pbar(d, cs.length)}</div>`;
  }).join("");
}

// ---------- Tech map ----------
function drawAtlas() {
  const groups = [...new Set(DOMS.map(d => d.grp))];
  $("#atlas").innerHTML = `<h1>The tech map</h1>
  <p class="lede">All of tech in ${DOMS.length} domains and ${CONS.length} concepts. Every domain climbs the same five levels, so you always know where you stand and what comes next.</p>
  <div class="lvlegend">${LV.map((l, i) => `<div>${lvBadge(i)}<span class="small">${l[2]}</span></div>`).join("")}</div>
  ${groups.map(g => `<h2>${esc(g)}</h2><div class="dgrid">${DOMS.filter(d => d.grp === g).map(dcard).join("")}</div>`).join("")}`;
}
function dcard(d) {
  const cs = CBYD[d.id] || [], lv = domLevel(d), sc = domScore(d);
  return `<a class="dcard" href="#dom-${d.id}"><div class="row"><b>${Ic("d-" + d.id)} ${esc(d.n)}</b><span class="small">${cs.length} concepts</span></div><p>${esc(d.blurb)}</p>
   <div class="lvdots">${[0, 1, 2, 3, 4].map(L => { const n = cs.filter(c => c.lv === L); const k = n.filter(c => conStatus(c) >= 2).length; return `<span class="lvd ${n.length ? (k === n.length ? "full" : k ? "part" : "") : "none"}" title="${LV[L][0]} ${LV[L][1]}: ${k}/${n.length}">${LV[L][0]}</span>`; }).join("")}</div>
   <div class="row small"><span>${lv >= 0 ? "Reached " + LV[lv][0] + " · " + LV[lv][1] : "Not started"}</span><span>${pct(sc)}</span></div>${pbar(Math.round(sc * 100), 100)}</a>`;
}

// ---------- Domain ----------
function openDomain(id) {
  const d = DI[id], cs = CBYD[id] || [], el = $("#domain");
  const nx = cs.slice().sort((a, b) => a.lv - b.lv || a.pr - b.pr).find(c => conStatus(c) < 2);
  el.innerHTML = `<p class="crumb"><a href="#atlas">Tech map</a> › ${esc(d.grp)}</p>
  <h1>${Ic("d-" + d.id)} ${esc(d.n)}</h1><p class="lede">${esc(d.blurb)}</p>
  <div class="call imp"><b>Why it matters in interviews:</b> ${d.why}</div>
  <div class="acts">${nx ? `<a class="btn go" href="#c-${nx.id}">Continue: ${esc(nx.n)} →</a>` : ""}<button type="button" id="dom-drill">${Ic("drill")} Drill this domain</button>${d.links ? d.links.map(([t, h]) => `<a class="btn" href="${h}">${t}</a>`).join("") : ""}</div>
  ${LV.map((l, L) => { const xs = cs.filter(c => c.lv === L).sort((a, b) => a.pr - b.pr); if (!xs.length) return ""; return `<h2>${lvBadge(L)} ${esc(l[2])}</h2><div class="clist">${xs.map(crow).join("")}</div>`; }).join("")}
  ${d.tutors ? `<h2>The best teachers for this domain</h2><ul class="tutors">${d.tutors.map(([n, w, h]) => `<li><b>${h ? `<a href="${h}" target="_blank" rel="noopener">${esc(n)}${Ic("ext")}</a>` : esc(n)}</b><span>${w}</span></li>`).join("")}</ul>` : ""}`;
  $("#dom-drill").addEventListener("click", () => { DR.f = { d: id }; DR.mode = "all"; location.hash = "drill"; });
}
function crow(c) {
  const s = progOf(c).s, qn = mcqOf(c).length, v = videosOf(c).length;
  return `<a class="crow" href="#c-${c.id}">${stDot(s)}<span class="cn">${esc(c.n)}</span><span class="small cx">${v ? Ic("film")+" " : ""}${qn} Q${c.steps ? " · step-by-step" : ""}</span>${c.pr ? pill(c.pr) : ""}<span class="pbar sm"><span style="width:${pct(conScore(c))}"></span></span></a>`;
}

// ---------- Test yourself: questions that lock once answered (reset one, or all) ----------
// Multiple choice from c.mcq ([question, [options], answer index, why]); until a lesson has those,
// its check questions stand in (pick = multiple choice, val/out = type the answer).
const normAns = x => String(x).trim().toLowerCase().replace(/^["'](.*)["']$/, "$1").replace(/\s+/g, " ").replace(/\s*([,()[\]{}:])\s*/g, "$1");
function chkOK(q, v) {
  const ans = [].concat(q.ans);
  return ans.some(a => { if (normAns(a) === normAns(v)) return true; const x = parseFloat(String(v).replace(/[, _%]/g, "")), y = parseFloat(String(a).replace(/[, _%]/g, "")); return q.typed !== "out" && isFinite(x) && isFinite(y) && /^[-+\d.,_%\s]+$/.test(String(v).trim()) && Math.abs(x - y) <= 1e-9 + Math.abs(y) * 0.005; });
}
function mcqHTML(q, i) {
  const st = mcqSt[q.k], lock = !!st;
  const body = q.o ? `<div class="mopts" role="group">${q.o.map((o, j) => `<button type="button" class="mopt${lock && j === q.a ? " right" : ""}${lock && j === st.v && !st.ok ? " wrong" : ""}${lock && j === st.v ? " mine" : ""}" data-j="${j}"${lock ? " disabled" : ""}><span class="ml">${"ABCDEFGH"[j]}</span><span>${o}</span></button>`).join("")}</div>`
    : q.typed === "out" && q.code ? `<div class="mtyped mout"><textarea class="chki" rows="${Math.min(6, String([].concat(q.ans)[0]).split("\n").length + 1)}" autocomplete="off" spellcheck="false" placeholder="Type exactly what is printed, one line per print" aria-label="What the code prints"${lock ? " disabled" : ""}>${lock ? esc(st.v) : ""}</textarea><button type="button" class="chkb"${lock ? " disabled" : ""}>Lock in answer</button></div>`
    : `<div class="mtyped"><input type="text" class="chki" autocomplete="off" spellcheck="false" placeholder="${q.typed === "out" ? "Exactly what is printed" : "Your answer"}" aria-label="Your answer"${lock ? ` value="${esc(st.v)}" disabled` : ""}><button type="button" class="chkb"${lock ? " disabled" : ""}>Lock in answer</button></div>`;
  const kind = q.typed === "out" ? Ic("output")+" What's the output?" : q.code ? Ic("read")+" Read the code" : q.o ? "" : Ic("write")+" Short answer";
  const code = q.code ? `<pre class="mcode"><code>${typeof hl === "function" ? hl(q.code, "py") : esc(q.code)}</code></pre>` : "";
  const fb = lock ? `<div class="call ${st.ok ? "tip" : "trap"}">${st.ok ? "<b>Right.</b> " : `<b>Not this time.</b> ${q.o ? "" : `The answer is <code>${esc([].concat(q.ans)[0])}</code>. `}`}${q.why}</div>` : "";
  return `<div class="mcq${lock ? (st.ok ? " ok" : " bad") : ""}" data-i="${i}">${kind ? `<div class="mkind">${kind}</div>` : ""}<div class="chkq"><b>${i + 1}.</b> ${q.q}</div>${code}${body}<div class="chkr" aria-live="polite">${fb}</div>${lock ? `<button type="button" class="mreset small">${Ic("reset")} Reset this question</button>` : ""}</div>`;
}
function testHTML(c) {
  const qs = mcqOf(c); if (!qs.length) return "";
  const g = lessonProg(c);
  return `<section id="test" class="lsec">${H2("check", "Test yourself")}
  <p class="meta">${qs.every(q => q.o) ? "Pick one answer for each question." : "A mix of multiple choice, \"what does this print?\" and questions about code: pick an answer or type it."} Your first answer locks in and is marked straight away, with the reason. To try again, reset one question or all of them.</p>
  <div class="mhead"><span id="m-score">${g.q[0]} / ${g.q[1]} answered · ${g.q[2]} right</span><button type="button" id="m-resetall" class="small"${g.q[0] ? "" : " hidden"}>${Ic("reset")} Reset all</button></div>
  <div class="mcqs">${qs.map(mcqHTML).join("")}</div></section>`;
}
function wireTest(root, c, onChange) {
  const box = $(".mcqs", root); if (!box) return;
  const qs = mcqOf(c);
  const redraw = () => { box.innerHTML = qs.map(mcqHTML).join(""); const g = lessonProg(c); $("#m-score", root).textContent = `${g.q[0]} / ${g.q[1]} answered · ${g.q[2]} right`; $("#m-resetall", root).hidden = !g.q[0]; onChange(); };
  const answer = (q, v, ok) => { if (typeof haptic === "function") haptic(ok ? "tick" : "warn"); mcqSt[q.k] = { v, ok, t: Date.now() }; store.set("mcq", mcqSt); logActivity("x"); redraw(); };
  box.addEventListener("click", e => {
    const el = e.target.closest(".mcq"); if (!el) return; const q = qs[+el.dataset.i];
    const o = e.target.closest(".mopt");
    if (o && !mcqSt[q.k]) return answer(q, +o.dataset.j, +o.dataset.j === q.a);
    if (e.target.closest(".chkb") && !mcqSt[q.k]) { const v = $(".chki", el).value; if (v.trim() === "") return; return answer(q, v, chkOK(q, v)); }
    if (e.target.closest(".mreset")) { mcqReset([q.k]); redraw(); }
  });
  box.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.classList.contains("chki") && (e.target.tagName !== "TEXTAREA" || e.ctrlKey || e.metaKey)) { const b = $(".chkb", e.target.closest(".mcq")); if (b) b.click(); } });
  $("#m-resetall", root).addEventListener("click", () => { mcqReset(qs.map(q => q.k)); redraw(); });
}
// the lesson's section bar: jump to a section, and highlight the one you're reading
function wireSteps(root) {
  const bar = $("#c-steps", root); if (!bar) return;
  bar.addEventListener("click", e => { const a = e.target.closest("a[data-to]"); if (!a) return; e.preventDefault(); const t = document.getElementById(a.dataset.to); if (!t) return;
    if (typeof haptic === "function") haptic("tick");
    if (typeof jumpTo === "function") return jumpTo(t);
    window.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + scrollY - 140), behavior: "smooth" }); });
  if (!("IntersectionObserver" in window)) return;
  const secs = $$("a[data-to]", bar).map(a => document.getElementById(a.dataset.to)).filter(Boolean);
  const io = new IntersectionObserver(ents => { for (const en of ents) if (en.isIntersecting) $$("a[data-to]", bar).forEach(a => a.classList.toggle("on", a.dataset.to === en.target.id)); }, { rootMargin: "-30% 0px -60% 0px" });
  secs.forEach(x => io.observe(x));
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
const hookHTML = h => h ? `<div class="hook"><p class="hk-tag">${Sh("start")}The problem</p><div class="hk-s">${h.s}</div>${h.q ? `<p class="hk-q">${h.q}</p>` : ""}${h.a ? `<p class="hk-a"><b>This lesson:</b> ${h.a}</p>` : ""}</div>` : "";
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
  ${rest.length ? `<details class="watch"><summary>Other videos on this (${rest.length})</summary><div class="vids">${rest.map(v => vidCard(v, null)).join("")}</div></details>` : ""}${nv}`;
}
// ---------- Practice: one list, four levels ----------
function pracHTML(c) {
  const L = lessonList(c), ex = c.exr && PBI[c.exr];
  if (!L.length && !ex) return `<section id="practice" class="lsec">${H2("solve", "Practice")}<p class="meta">No practice problems for this lesson yet. Use the questions below, then the AI section to explain it in your own words.</p></section>`;
  const st = ok => `<span class="pst" aria-label="${ok ? "solved" : "not solved yet"}">${ok ? Ic("check") : ""}</span>`;
  const row = it => {
    if (it.x) { const [t, task, sol] = it.x, k = xrKey(c, it.i), mine = xatt[k] || "", ok = xrDone(c, it.i);
      return `<li class="pi pxr${ok ? " ok" : ""}"><details class="xr" data-k="${esc(k)}" data-i="${it.i}"><summary>${st(ok)}<span class="pmain"><span class="ptt">${t}</span></span><span class="pk"><span class="pwr">Written</span></span></summary><div class="xrb"><div class="xrt">${task}</div>
      <textarea class="xra" rows="5" aria-label="Your answer" placeholder="Write your answer here first: a plan, a calculation, a sketch in words.">${esc(mine)}</textarea>
      <div class="acts"><button type="button" class="xrsave">Save my attempt</button><span class="small xrmsg">${mine ? "Saved." : "Write at least a few sentences; then the model answer opens."}</span></div>
      <div class="xrans"${mine ? "" : " hidden"}><button type="button" class="reveal">Compare with a model answer</button><div class="ans" hidden>${sol}</div></div></div></details></li>`; }
    const p = it.p, ok = solved[p.id], tag = it.ex ? "Exercise" : p.kind && KIND[p.kind] ? KIND[p.kind][1] : "";
    return `<li class="pi${ok ? " ok" : ""}"><a href="#solve-${p.id}">${st(ok)}<span class="pmain"><span class="ptt">${esc(shortT(p))}</span>${tag || (it.also || []).length ? `<span class="psub">${tag ? `<span>${tag}</span>` : ""}${alsoHTML(it.also)}</span>` : ""}</span><span class="pk"><span class="df ${p.d}">${DFN[p.d]}</span></span></a></li>`;
  };
  const lv = PLEVELS.map(([n, d], t) => { const xs = (t === 0 && ex ? [{ p: ex, t, ex: 1 }] : []).concat(L.filter(x => x.t === t)); if (!xs.length) return "";
    const k = xs.filter(x => itemDone(c, x)).length;
    return `<div class="plvl${k === xs.length ? " ok" : ""}" data-lv="${t + 1}"><div class="plh"><span class="pln" aria-hidden="true">${k === xs.length ? Ic("check") : t + 1}</span><div><h3>${n}</h3><p>${d}</p></div><span class="plc"><b>${k}</b> of ${xs.length} solved</span></div><ol class="plist">${xs.map(row).join("")}</ol></div>`; }).join("");
  return `<section id="practice" class="lsec">${H2("solve", "Practice")}
  <p class="meta">Like getting good with a tool: first learn it, then use it, then combine it with others. Start at the top. Every problem runs in your browser and is checked by tests, with three hints if you're stuck.</p>
  <div class="plvls">${lv}</div></section>`;
}
// the "2 of 3 solved" counts, after a written task is saved on the page
function drawLevels(root, c) {
  $$(".plvl", root).forEach(b => { const xs = $$(".plist > .pi", b), k = xs.filter(x => x.classList.contains("ok")).length, all = k === xs.length;
    $(".plc b", b).textContent = k; b.classList.toggle("ok", all); $(".pln", b).innerHTML = all ? Ic("check") : b.dataset.lv; });
}
function wirePrac(root, c, onChange) {
  $$(".xr", root).forEach(d => {
    const k = d.dataset.k, ta = $(".xra", d), msg = $(".xrmsg", d);
    $(".xrsave", d).addEventListener("click", () => {
      const v = ta.value.trim();
      if (v.length < 40) { msg.textContent = "Write a little more first (a few sentences), then save."; return; }
      const first = !xatt[k]; xatt[k] = v; store.set("xatt", xatt); if (first) logActivity("x");
      msg.textContent = "Saved. Now compare with the model answer."; $(".xrans", d).hidden = false;
      $(".pst", d).innerHTML = Ic("check"); d.closest(".pi").classList.add("ok"); onChange(); drawLevels(root, c);
    });
    $(".reveal", d).addEventListener("click", e => { e.target.hidden = true; $(".ans", d).hidden = false; });
  });
}
// ---------- the lesson's progress: the 4-step bar, the to-do line and the finish card ----------
function stepBarHTML(c) {
  const S = lessonSteps(c);
  return `<div class="lsegs">${S.st.map((x, i) => `<a href="#c-${c.id}" data-to="${x.k}" class="lseg${x.ok ? " ok" : ""}" style="--f:${x.f.toFixed(3)}" aria-label="Step ${i + 1}, ${x.n}: ${x.ok ? "done" : Math.round(x.f * 100) + "% done"}"><span class="lsf"></span><span class="lsl"><span class="lsi${x.ok ? "" : " lsh"}">${x.ok ? Ic("check") : Sh(STEPSH[x.k])}</span><span class="lsn">${x.k === "test" ? "Test" : x.n}</span></span></a>`).join("")}<span class="lpct" title="This lesson: ${pct(S.f)} done">${pct(S.f)}</span></div><div class="lscroll" aria-hidden="true"><span></span></div>`;
}
function progHTML(c) {
  const S = lessonSteps(c), s = conStatus(c), by = k => S.st.find(x => x.k === k), bits = [];
  const chip = (x, t) => { if (x) bits.push(`<span class="pchip${x.ok ? " ok" : ""}">${x.ok ? Ic("check")+" " : ""}${t}</span>`); };
  const pr = by("practice"), ts = by("test");
  chip(by("learn"), "Learn the idea");
  chip(pr, `Practice ${pr ? pr.d + "/" + pr.t : ""}`);
  chip(ts, `Answer all questions ${ts ? ts.d + "/" + ts.t : ""}`);
  chip(by("recap"), "Read the summary");
  const hard = S.hard[1] ? `<span class="pchip bonus${S.hard[0] === S.hard[1] ? " ok" : ""}">${Ic("star")} Level 4: ${S.hard[0]}/${S.hard[1]} (bonus)</span>` : "";
  return `<div class="lnext">${nextHTML(c)}</div><div class="lneed"><b>${s >= 2 ? (s === 3 ? Ic("trophy")+" Mastered" : Ic("done")+" Lesson done") : "To finish this lesson:"}</b> ${bits.join("")}${hard}${playChip(c)}</div>`;
}
function markHTML(c, k, label) {
  const on = k === "sm" ? lessonSteps(c).st.find(x => x.k === "recap").ok : lessonSteps(c).st[0].ok;
  return `<label class="lmark"><input type="checkbox" data-mark="${k}" data-cid="${esc(c.id)}"${on ? " checked" : ""}><span class="lmbox" aria-hidden="true"></span><span>${label}</span></label>`;
}
function doneHTML(c) {
  if (conStatus(c) < 2) return "";
  const L = lessonInfo(c.id), nx = L && L.next && L.next.c;
  if (L && L.ch.ls.every(x => conStatus(x) >= 2)) {
    const chs = courseChapters(), nch = chs[chs.indexOf(L.ch) + 1], X = chState(L.ch);
    // the lessons are one of the two things a chapter needs: the checkpoint is the other
    if (!X.done) return `<div class="donecard" role="status"><div class="dctop"><span class="dcbig" aria-hidden="true">${Ic("done")}</span><div><p class="dctag">Lesson complete</p><h2>${esc(c.n)}</h2><p class="small">All ${L.ch.ls.length} lessons of Chapter ${L.ch.no} are done. One thing left to finish the chapter: its checkpoint, ${cpList(L.ch).length} mixed problems without the lessons open.</p></div></div>
    <p class="acts"><a class="btn go" href="#cp-${L.ch.no}">${Ic("flag")} Take the checkpoint</a>${nch ? `<a class="btn" href="#ch-${nch.no}">Chapter ${nch.no}: ${esc(nch.ch.n)} →</a>` : ""}</p></div>`;
    return `<div class="donecard chdone" role="status"><div class="dctop"><span class="dcbig" aria-hidden="true">${Ic("party")}</span><div><p class="dctag">Chapter ${L.ch.no} complete</p><h2>${esc(L.ch.ch.n)}</h2><p class="small">All ${L.ch.ls.length} lessons done${X.cp ? ", and the checkpoint passed" : ""}.${conStatus(c) < 3 ? " The level 4 problems are still there as a bonus." : ""}</p></div></div>
    <div class="dcpips" aria-hidden="true">${L.ch.ls.map((x, i) => `<span class="dcpip${conStatus(x) === 3 ? " m" : ""}" style="--i:${i}">${Ic(conStatus(x) === 3 ? "star" : "check")}</span>`).join("")}</div>
    <p class="acts">${nch ? `<a class="btn go" href="#ch-${nch.no}">Start Chapter ${nch.no}: ${esc(nch.ch.n)} →</a>` : `<a class="btn go" href="#course">${Ic("flag")} Course complete: see it all</a>`}</p></div>`;
  }
  return `<div class="donecard" role="status"><div class="dctop"><span class="dcbig" aria-hidden="true">${Ic("done")}</span><div><p class="dctag">Lesson complete</p><h2>${esc(c.n)}</h2>${L ? `<p class="small">Chapter ${L.ch.no}: ${L.ch.ls.filter(x => conStatus(x) >= 2).length} of ${L.ch.ls.length} lessons done.</p>` : ""}</div></div>
  ${nx ? `<p class="acts"><a class="btn go" href="#c-${nx.id}">Next lesson: ${esc(nx.n)} →</a></p>` : ""}</div>`;
}
// ---------- Concept / lesson page ----------
// A lesson's code editors are built just after it appears (LATER); mountLater builds the rest at once.
let LATER = [], laterT = 0;
function mountLater() { clearTimeout(laterT); const l = LATER; LATER = []; l.forEach(f => f()); }
function laterNext() { clearTimeout(laterT); const f = LATER.shift(); if (f) { f(); laterT = setTimeout(laterNext, 30); } }
function openConcept(id, sub) {
  const c = CI[id], d = DI[c.d], el = $("#concept");
  if (!(cst[c.id] || {}).o) { cst[c.id] = Object.assign({}, cst[c.id], { o: Date.now() }); store.set("cst", cst); }
  // a lesson of the course: previous / next follow the course order
  const L = lessonInfo(c.id), prev = L && L.prev && L.prev.c, next = L && L.next && L.next.c;
  const rel = c.rel || {}, guides = guideFor(c.id), lc = (c.lc || []).filter(s => LC[s]);
  const objs = (c.obj || []).length ? c.obj : (c.keys || []).slice(0, 3);
  const pre = c.after && CI[c.after] ? CI[c.after] : null;
  const hk = hookOf(c), qs = mcqOf(c), ex = c.ex || [], main = ex[0], exr = c.exr && PBI[c.exr];
  const lead = hk && hk.from === "lead" ? String(c.lead).replace(/^\s*<p>[\s\S]*?<\/p>/, "") : c.lead || "";
  const tryCode = c.code || (main && main.code && (main.lang || "py") === "py" ? main.code : "");
  const wmin = Math.max(5, Math.round((((c.body || "") + (c.deep || "") + (c.lead || "")).replace(/<[^>]+>/g, " ").split(/\s+/).length) / 180 + ex.length * 4 + lessonList(c).filter(x => x.p).length * 10 + qs.length));
  const play = typeof PLAYER !== "undefined" && PLAYER.has(c.id), vid = videoHTML(c), gate = recallGate(c);
  const exHTML = (x, k) => { const key = "ex:" + c.id + ":" + k; C[key] = x.code || ""; return `<div class="wex">${x.t ? `<h3>${esc(x.t)}</h3>` : ""}${x.h || ""}${x.code ? `<pre data-c="${key}" data-l="${x.lang || "py"}"></pre>` : ""}${x.after || ""}</div>`; };
  el.innerHTML = `<p class="crumb"><a href="#course">Course</a> › ${L ? `<a href="#ch-${L.ch.no}">Chapter ${L.ch.no}: ${esc(L.ch.ch.n)}</a> › Lesson ${L.num}` : `<a href="#dom-${d.id}">${Ic("d-" + d.id)} ${esc(d.n)}</a>`}</p>
  <h1>${L ? `<span class="lnum">${L.num}</span> ` : ""}${esc(c.n)}</h1>
  <div class="pmeta">${lvBadge(c.lv)}${c.pr ? pill(c.pr) : ""}<span class="small">${Ic("clock")} about ${wmin} min</span></div>
  <nav class="lbar" id="c-steps" aria-label="Lesson steps and progress">${stepBarHTML(c)}</nav>
  <div class="lprog" id="c-prog">${progHTML(c)}</div>
  ${hookHTML(hk)}
  <div class="lgoal"><b>What you'll learn</b><ul>${objs.map(o => `<li>${o}</li>`).join("")}</ul>${pre ? `<p class="small">Builds on: ${stDot(conStatus(pre))} <a href="#c-${pre.id}">${esc(pre.n)}</a></p>` : ""}</div>
  ${warmHTML(c)}
  <section id="learn" class="lsec" data-form="${formOf()}">
  ${formsHTML(c)}
  <span class="lvid-a"></span>
  ${quickHTML(c, exHTML)}
  <div class="lf lf-r">
  ${c.eli5 && !(hk && hk.from === "eli5") ? `<div class="cbody basic">${c.eli5}</div>` : ""}
  ${lead ? `<div class="cbody">${lead}</div>` : ""}
  ${c.body ? `<div class="cbody">${c.body}</div>` : ""}
  </div>
  ${play ? `<p class="lbridge">${Sh("play")}<span><b>Now see it move.</b> The same idea as a picture you step through. It starts by saying what to do and what to look for.</span></p>${PLAYER.slot(c.id)}` : ""}
  <span class="lvid-b"></span>
  <div class="lvid lf lf-r lf-w">${vid || `<p class="call tip novid"><b>This lesson has no video.</b> The <button type="button" class="linkb" data-form="quick">short version</button> and the <button type="button" class="linkb" data-form="read">full text</button> teach the same thing${play ? ", and so does the picture below" : ""}.</p>`}</div>
  <div class="lf lf-r">
  ${c.deep || c.steps ? `${H2("read", "Detailed explanation")}${c.deep ? `<div class="cbody">${c.deep}</div>` : ""}${c.steps ? `<ol class="csteps">${c.steps.map(([t, h], k) => `<li><details ${k === 0 ? "open" : ""}><summary><b>${esc(t)}</b></summary><div>${h}</div></details></li>`).join("")}</ol>` : ""}` : ""}
  ${main ? `${H2("read", "Example")}${exHTML(main, 0)}${ex.length > 1 ? `<details class="watch"><summary>More examples (${ex.length - 1})</summary>${ex.slice(1).map((x, k) => exHTML(x, k + 1)).join("")}</details>` : ""}` : ""}
  ${depthHTML(c)}
  </div>
  ${tryCode ? `${H2("solve", "Try it")}<p class="meta">Change the code and run it. Break it on purpose, predict what happens, then check.</p><div class="scratch" data-scratch="con-${c.id}" data-seed="con:${c.id}"></div>` : ""}
  ${exr ? `${H2("solve", "Exercise")}<div class="lexr" data-exr="${esc(exr.id)}"></div>` : ""}
  ${(c.pit || []).length ? `<div class="call trap wsh lf lf-r">${Sh("careful", "wm")}<b>Common mistakes</b><ul>${c.pit.map(x => `<li>${x}</li>`).join("")}</ul></div>` : ""}
  ${guides.map(tp => `<p><a class="btn" href="#t-${tp}">${Ic("course")} Step-by-step lesson: ${esc(TP[tp].n)}</a> <span class="small">the same pattern, taught one small step at a time</span></p>`).join("")}
  ${landHTML(c)}
  ${markHTML(c, learnKey(c), "I've been through it: read, watched or the short version (step 1 done)")}
  <div class="lnext" data-next></div>
  </section>
  ${pracHTML(c).replace(/<\/section>$/, `<div class="lnext" data-next></div></section>`)}
  ${testHTML(c).replace(/<\/section>$/, `<div class="lnext" data-next></div></section>`)}
  <section id="explain" class="lsec aisec">${H2("say", "Practise with AI")}
  <p class="small">${inArtifact() ? "Claude answers right here, using this whole lesson as context." : "Each button builds a prompt from this whole lesson. Press <b>Copy prompt</b> and paste it into any AI chat you like."}</p>
  <div class="aitabs seg" id="c-aitabs"><button data-m="explain">${Ic("behav")} Grade my explanation</button><button data-m="simpler">${Ic("sync")} Explain it differently</button><button data-m="new">${Ic("plus")} New question</button><button data-m="fups">${Ic("reply")} Follow-ups</button><button data-m="real">${Ic("world")} Real-world example</button></div>
  <div class="fold" id="c-aiw" inert><div><div id="c-ai"></div></div></div></section>
  <section id="recap" class="lsec">${H2("keep", "Summary")}
  ${gate ? recallHTML() : ""}
  <div class="rc-body"${gate ? " hidden" : ""}>
  ${c.sum ? `<div class="cbody">${c.sum}</div>` : ""}
  ${c.keys ? `<div class="call tip wsh">${Sh("keep", "wm")}<b>Remember these</b><ul>${c.keys.map(k => `<li>${k}</li>`).join("")}</ul></div>` : ""}
  ${(c.gl || []).length ? `<h3>Glossary</h3><dl class="gloss">${c.gl.map(([t, x]) => `<dt>${t}</dt><dd>${x}</dd>`).join("")}</dl>` : ""}
  ${(rel.lld || []).length || (rel.c || []).length ? `<div class="relg">
    ${(rel.lld || []).length ? `<div><h3>Designs to build</h3><ul>${rel.lld.map(x => DES.find(z => z.id === x)).filter(Boolean).map(z => `<li><a href="#d-${z.id}">${esc(z.t)}</a></li>`).join("")}</ul></div>` : ""}
    ${(rel.c || []).length ? `<div><h3>Related lessons</h3><ul>${rel.c.filter(x => CI[x]).map(x => `<li>${stDot(conStatus(CI[x]))} <a href="#c-${x}">${esc(CI[x].n)}</a></li>`).join("")}</ul></div>` : ""}
  </div>` : ""}
  ${lc.length ? `<details class="watch"><summary>Want more practice? ${lc.length} free LeetCode problem${lc.length > 1 ? "s" : ""}</summary><ul class="lprobs lcl">${lc.map(s => `<li><a href="https://leetcode.com/problems/${s}/" target="_blank" rel="noopener">${esc(LC[s][0])}${Ic("ext")}</a></li>`).join("")}</ul></details>` : ""}
  </div>
  ${markHTML(c, "sm", "I've read the summary")}
  </section>
  <div id="c-fin">${doneHTML(c)}</div>
  <div class="cnav">${prev ? `<a class="btn" href="#c-${prev.id}">← ${esc(prev.n)}</a>` : "<span></span>"}${next ? `<a class="btn go" href="#c-${next.id}">${esc(next.n)} →</a>` : `<a class="btn" href="#course">Back to the course</a>`}</div>`;
  if (tryCode) C["con:" + c.id] = tryCode;
  if (typeof PLAYER !== "undefined") PLAYER.fill(el, c.id);
  // the lesson appears first; its code editors, the slowest part, follow a moment later, one at a time
  const later = [...$$("[data-scratch]", el).map(d => () => scratch(d))];
  $$("pre[data-c]", el).forEach(p => { const l = p.dataset.l || "py"; if (l === "py" || l === "js") codeBlock(p, C[p.dataset.c] || "", l); else { p.classList.add("plain"); p.textContent = C[p.dataset.c] || ""; addCopy(p); } });
  $$("pre:not([data-c]) > code.py", el).forEach(x => { x.innerHTML = hl(x.textContent, "py"); });
  let wasDone = conStatus(c) >= 2;
  const upd = quiet => {   // quiet: the change came from another device, so nothing to celebrate
    if (curView !== "c-" + c.id && !String(curView).startsWith("c-" + c.id + "/")) return false;
    const p = $("#c-prog", el); if (p) p.innerHTML = progHTML(c);
    const S = lessonSteps(c);
    $$(".lseg", el).forEach(a => { const x = S.st.find(y => y.k === a.dataset.to); if (!x) return; a.style.setProperty("--f", x.f.toFixed(3)); a.classList.toggle("ok", x.ok); { const i = $(".lsi", a); i.innerHTML = x.ok ? Ic("check") : Sh(STEPSH[x.k]); i.classList.toggle("lsh", !x.ok); } a.setAttribute("aria-label", `Step ${S.st.indexOf(x) + 1}, ${x.n}: ${x.ok ? "done" : Math.round(x.f * 100) + "% done"}`); });
    const pc = $(".lpct", el); if (pc) pc.textContent = pct(S.f);
    $$("[data-next]", el).forEach(x => { x.innerHTML = nextHTML(c); });
    $$("input[data-mark]", el).forEach(x => { x.checked = x.dataset.mark === "sm" ? S.st.find(y => y.k === "recap").ok : S.st[0].ok; });
    const now = conStatus(c) >= 2, box = $("#c-fin", el); box.innerHTML = doneHTML(c);
    if (now && !wasDone && quiet !== true) { const card = $(".donecard", box); if (card) { card.classList.add("pop"); if (typeof burst === "function") burst($(".dcbig", card) || card); toast(card.classList.contains("chdone") ? "Chapter complete!" : "Lesson complete!"); if (typeof haptic === "function") haptic(card.classList.contains("chdone") ? "celebrate" : "success"); } }
    wasDone = now; navSoon(); setTimeout(() => { if (typeof drawToc === "function") drawToc(); }, 40);   // after the tick has been drawn
  };
  el._upd = upd;
  if (exr && typeof mountExercise === "function") { const box = $(".lexr", el); later.unshift(() => mountExercise(box, exr, upd)); }
  LATER = later; clearTimeout(laterT); laterT = setTimeout(laterNext, 170); if (sub) mountLater();
  wireTest(el, c, upd); wirePrac(el, c, upd); wireSteps(el); wireWalk(el, c, upd); $$("[data-next]", el).forEach(x => { x.innerHTML = nextHTML(c); });
  $("#c-aitabs").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const shut = b.classList.contains("on"), box = $("#c-aiw");
    $$("#c-aitabs button").forEach(x => { x.classList.toggle("on", x === b && !shut); x.setAttribute("aria-expanded", x === b && !shut); });
    if (!shut) mountConceptAI(c, b.dataset.m);   // clicking the open one again folds it away
    box.classList.toggle("open", !shut); box.inert = shut; });
  if (sub === "explain") setTimeout(() => { $("#c-aitabs button").click(); $("#explain").scrollIntoView(); }, 50);
  // back from a problem: land on the practice list, where the problem is ticked and the next one stands
  if (sub === "practice") setTimeout(() => { const t = $("#practice", el); if (t) jumpTo(t); }, 50);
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
const LEARNER = "The learner is preparing for software engineering interviews and codes in Python. Reward structure and clear communication, and point out rambling.";
function mountConceptAI(c, m) {
  const box = $("#c-ai"), ctx = lessonContext(c), short = lessonContext(c, 3000);
  if (m === "explain") mountAI(box, {
    title: "Explain it like you would to an interviewer", input: true, rows: 6, button: "Grade my explanation",
    placeholder: "Type (or dictate) your explanation of “" + c.n + "”. Aim for 1–2 minutes of speech: what it is, why it exists, how it works, a trade-off, an example.",
    prompt: t => t ? `${LEARNER}\n\nHere is the full lesson the learner just finished:\n"""\n${ctx}\n"""\n\nThe learner explained the topic in their own words:\n"""${t}"""\n\nGrade it like a friendly senior interviewer, judging it against everything the lesson covers. Give:\n1. A score out of 10 for correctness and one for clarity/structure.\n2. What was right (brief).\n3. What was missing or wrong, most important first, pointing to the part of the lesson it comes from.\n4. A model 60-second answer they could say out loud.\n5. One follow-up question an interviewer would ask next.\nKeep it under 400 words.` : "",
    onAnswer: () => logActivity("x"),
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
const DR = { mode: "due", f: {}, q: [], i: 0, cur: null };
function drillPool() {
  const f = DR.f, now = Date.now();
  // only lessons you've started: the drill reviews what you've learned, it doesn't teach
  const okC = c => conStatus(c) >= 1 && (!f.d || c.d === f.d) && (!f.c || c.id === f.c) && (f.lv == null || f.lv === "" || c.lv <= +f.lv);
  let qs = CONS.filter(okC).flatMap(c => conQs(c).concat(recallOf(c)));
  if (DR.mode === "due") qs = interleave(qs.filter(q => srs[q.k] && srs[q.k].due <= now).sort((a, b) => srs[a.k].due - srs[b.k].due));
  else if (DR.mode === "new") { const order = new Map(pathList().map(([, c], i) => [c.id, i])); qs = qs.filter(q => !srs[q.k]).sort((a, b) => order.get(a.c) - order.get(b.c)); }
  else if (DR.mode === "weak") qs = qs.filter(q => srs[q.k] && srs[q.k].b <= 1);
  else qs = qs.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return qs;
}
function drawDrill() {
  const el = $("#drill"), f = DR.f;
  const counts = { due: dueQs().length };
  if (DR.mode === "due" && !counts.due && !DR.picked) DR.mode = "new";
  el.innerHTML = `<h1 class="hsh">${Sh("check")}Question drill</h1>
  <p class="lede">Key points, terms and interview questions from the lessons you've started, as flashcards. Say the answer out loud, reveal, try the follow-ups, rate yourself. The app brings each card back just before you'd forget it, with the lessons mixed.</p>
  <div class="filters">
   <div class="seg" id="dr-mode">${[["due", `Due (${counts.due})`], ["new", "New"], ["weak", "Weak spots"], ["all", "Shuffle all"]].map(([v, l]) => `<button data-v="${v}" class="${DR.mode === v ? "on" : ""}">${l}</button>`).join("")}</div>
   <select id="dr-d" aria-label="Domain"><option value="">All domains</option>${DOMS.map(d => `<option value="${d.id}" ${f.d === d.id ? "selected" : ""}>${esc(d.n)}</option>`).join("")}</select>
   <select id="dr-c" aria-label="Concept"><option value="">All concepts</option>${CONS.filter(c => !f.d || c.d === f.d).map(c => `<option value="${c.id}" ${f.c === c.id ? "selected" : ""}>${esc(c.n)}</option>`).join("")}</select>
   <select id="dr-lv" aria-label="Level"><option value="">Any level</option>${LV.map((l, i) => `<option value="${i}" ${String(f.lv) === String(i) ? "selected" : ""}>Up to ${l[0]} ${l[1]}</option>`).join("")}</select>
  </div><div id="dr-card"></div>`;
  $("#dr-mode").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; DR.mode = b.dataset.v; DR.picked = true; startDrill(); });
  $("#dr-d").addEventListener("change", e => { DR.f = { d: e.target.value, lv: DR.f.lv }; startDrill(); });
  $("#dr-c").addEventListener("change", e => { DR.f.c = e.target.value; startDrill(); });
  $("#dr-lv").addEventListener("change", e => { DR.f.lv = e.target.value; startDrill(); });
  DR.q = drillPool(); DR.i = 0; drawCard();
}
function startDrill() { drawDrill(); }
function drawCard(swap) {
  const box = $("#dr-card"); if (!box) return;
  if (swap) { DR.cur = swap; } else DR.cur = DR.q[DR.i];
  const q = DR.cur;
  if (!q) {
    box.innerHTML = !CONS.some(c => conStatus(c) >= 1) ? `<div class="call tip"><b>No questions yet.</b> The drill only asks about lessons you've started. Open a lesson in the <a href="#course">course</a>, and its interview questions appear here.</div>`
      : `<div class="call tip"><b>${DR.mode === "due" ? "Nothing is due right now." : "No cards match."}</b> ${DR.mode === "due" ? "Try <b>New</b> to learn fresh questions, or come back tomorrow. Reviewing a little every day is the whole trick." : "Change the filters above. Only lessons you've started are included."}</div>`;
    return;
  }
  const c = CI[q.c], d = DI[c.d];
  box.innerHTML = `<div class="fcard">
   <div class="row small"><span><a href="#dom-${d.id}">${Ic("d-" + d.id)} ${esc(d.n)}</a> › <a href="#c-${c.id}">${esc(c.n)}</a> ${lvBadge(c.lv)}</span><span>${swap ? "another question" : `card ${DR.i + 1} of ${DR.q.length}`}</span></div>
   <div class="fq">${q.ai ? '<span class="aitag">AI</span>' : ""}${q.rc ? '<span class="aitag rc">Recall</span>' : ""}${q.q}</div>
   <div class="acts"><button type="button" id="fc-timer">${Ic("speak")} 60-second answer timer</button><span class="fct" id="fc-t"></span></div>
   <textarea id="fc-in" rows="3" placeholder="Optional: type your answer, then let the AI grade it."></textarea>
   <div class="acts"><button type="button" class="go" id="fc-show">Show the answer</button><button type="button" id="fc-other">${Ic("shuffle")} Another question on this concept</button><button type="button" id="fc-skip">Skip ${Ic("skip")}</button></div>
   <div id="fc-ans" hidden><div class="ans">${q.a}</div>
    ${(q.f || []).length ? `<div class="fups"><b>Now the follow-ups. Answer each before opening it.</b>${q.f.map(([fq, fa]) => `<details class="fu"><summary>${fq}</summary><div>${fa}</div></details>`).join("")}</div>` : ""}
    <div class="rate"><span class="small">How did you do?</span>${["Again", "Hard", "Good", "Easy"].map((n, r) => `<button type="button" data-r="${r}" class="r${r}">${n}<em>${nextIn(q.k, r)}</em></button>`).join("")}</div>
    <div id="fc-ai"></div></div>
  </div>`;
  let tmr = null;
  $("#fc-timer").addEventListener("click", () => {
    clearInterval(tmr); let left = 60; const t = $("#fc-t"); t.textContent = "1:00";
    tmr = setInterval(() => { left--; t.innerHTML = left > 0 ? "0:" + String(left).padStart(2, "0") : Ic("alarm")+" time"; if (left <= 0) clearInterval(tmr); if (!document.body.contains(t)) clearInterval(tmr); }, 1000);
  });
  $("#fc-show").addEventListener("click", () => {
    $("#fc-ans").hidden = false; $("#fc-show").hidden = true;
    mountAI($("#fc-ai"), {
      title: "Grade my answer", button: "Grade it",
      prompt: () => { const t = $("#fc-in").value.trim(); if (!t) { $("#fc-in").focus(); return ""; }
        return `${LEARNER}\n\nInterview question (${c.n}): ${q.q.replace(/<[^>]+>/g, "")}\nModel answer: ${q.a.replace(/<[^>]+>/g, "")}\n\nThe learner answered:\n"""${t}"""\n\nGrade it: score /10, what's right, what's missing (most important first), and one sharper follow-up question. Under 200 words.`; },
    });
  });
  $("#fc-skip").addEventListener("click", () => { DR.i++; drawCard(); });
  $("#fc-other").addEventListener("click", () => {
    const others = conQs(c).filter(x => x.k !== q.k);
    if (!others.length) { toast("This concept has only one question so far. Generate more on its page with AI."); return; }
    drawCard(others[Math.floor(Math.random() * others.length)]);
  });
  $$(".rate button", box).forEach(b => b.addEventListener("click", () => {
    rate(q.k, +b.dataset.r);
    if (+b.dataset.r === 0 && DR.mode !== "due") DR.q.push(q);
    if (!swap) DR.i++; else DR.i++;
    drawCard();
  }));
}

// ---------- Tracker ----------
function drawTracker() {
  const el = $("#tracker"), now = Date.now();
  const cnt = s => CONS.filter(c => progOf(c).s === s).length;
  const days = []; const d0 = new Date(); d0.setDate(d0.getDate() - 7 * 16 + 1 - d0.getDay());
  for (let i = 0; i < 7 * 16 + d0.getDay() + 1 && i < 7 * 17; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); if (d > new Date()) break; days.push(d); }
  const key = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const act = d => { const a = alog[key(d)] || {}; return Object.values(a).reduce((x, y) => x + y, 0); };
  const weak = CONS.filter(c => conQs(c).some(q => srs[q.k] && srs[q.k].b <= 1)).slice(0, 12);
  el.innerHTML = `<h1>Tracker</h1>
  <p class="lede">Everything you've done, in one place. To keep the same progress on your phone and computer, tap the sync button ${Ic("sync")} at the top.</p>
  <div class="stats">
   <div class="stat"><b>${streak()}${Ic("fire")}</b><span>day streak</span></div>
   <div class="stat"><b>${cnt(3)}</b><span>mastered</span></div>
   <div class="stat"><b>${cnt(2)}</b><span>confident</span></div>
   <div class="stat"><b>${cnt(1)}</b><span>learning</span></div>
   <div class="stat"><b>${Object.keys(srs).length}</b><span>questions practised</span></div>
   <div class="stat"><b>${dueQs().length}</b><span>due now</span></div>
   <div class="stat"><b>${PB.filter(p => solved[p.id]).length}/${PB.length}</b><span>coding problems</span></div>
   <div class="stat"><b>${DES.filter(z => done["d-" + z.id]).length}/${DES.length}</b><span>LLD designs</span></div>
  </div>
  <h2>Activity (last 16 weeks)</h2>
  <div class="heat">${days.map(d => { const a = act(d); return `<i class="h${a ? Math.min(4, 1 + Math.floor(a / 6)) : 0}" title="${key(d)}: ${a} actions"></i>`; }).join("")}</div>
  <h2>By domain</h2>
  <div class="scroll"><table class="plist dtab"><tr><th>Domain</th><th>Level reached</th><th>Progress</th><th>Due</th><th>Next up</th></tr>
  ${DOMS.map(d => { const nx = (CBYD[d.id] || []).slice().sort((a, b) => a.lv - b.lv || a.pr - b.pr).find(c => progOf(c).s < 2); const lv = domLevel(d);
    return `<tr><td><a href="#dom-${d.id}">${Ic("d-" + d.id)} ${esc(d.n)}</a></td><td>${lv >= 0 ? lvBadge(lv) : '<span class="small">—</span>'}</td><td style="min-width:120px">${pbar(Math.round(domScore(d) * 100), 100)}<span class="small">${pct(domScore(d))}</span></td><td>${dueQs(c => c.d === d.id).length || ""}</td><td>${nx ? `<a href="#c-${nx.id}">${esc(nx.n)}</a>` : Ic("check")+" all learned"}</td></tr>`; }).join("")}</table></div>
  ${weak.length ? `<h2>Weak spots</h2><p class="meta">Concepts with questions you rated Again or Hard. Re-watch the video, then drill them.</p><div class="clist">${weak.map(crow).join("")}</div><p><button type="button" id="tr-weak" class="go">${Ic("drill")} Drill weak spots</button></p>` : ""}
  <h2>All concepts</h2>
  <div class="seg" id="tr-st"><button data-v="" class="on">All</button>${STN.map((n, k) => `<button data-v="${k}">${stDot(k)} ${n} (${cnt(k)})</button>`).join("")}</div>
  <div class="clist" id="tr-list"></div>`;
  const list = $("#tr-list"), drawList = v => lazyRows(list, list, CONS.filter(c => v === "" || progOf(c).s === +v).sort((a, b) => a.d.localeCompare(b.d) || a.lv - b.lv), crow, "tracker", v);
  drawList("");
  $("#tr-st").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $$("#tr-st button").forEach(x => x.classList.toggle("on", x === b)); drawList(b.dataset.v); });
  const w = $("#tr-weak"); if (w) w.addEventListener("click", () => { DR.mode = "weak"; DR.f = {}; location.hash = "drill"; });
}

// ---------- AI coach ----------
const COACH = {
  concept: { n: Ic("target")+" Concept interview", d: "The AI interviews you on a concept, asks follow-ups based on your answers, then scores you.",
    p: (c) => `${LEARNER}\n\nYou are a senior engineer running a ${c ? "focused" : "mixed"} technical interview${c ? ` on "${c.n}" (${DI[c.d].n})` : " across core CS topics"}. Ask ONE question at a time and wait for my answer. After each answer, give one line of feedback, then ask a deeper follow-up that builds on what I said (like a real interviewer drilling down). After 5 questions, stop and give a scorecard: technical depth, correctness, clarity/structure, communication (each /5), my top 3 gaps, and what to study next. Start now with the first question.` },
  coding: { n: Ic("code")+" Coding round (DSA)", d: "A 45-minute style coding interview. The AI plays the interviewer and pushes you to use the method out loud.",
    p: (c, p) => `${LEARNER}\n\nYou are a friendly but realistic interviewer at a product company running a 45-minute coding interview in Python. ${p ? `Use this problem: "${p.t}": ${p.p.replace(/<[^>]+>/g, "")}` : "Pick a medium problem from a common pattern (hash map, two pointers, sliding window, BFS/DFS, heap, binary search or DP)."}\nRun it like a real round: state the problem briefly; wait for me to ask clarifying questions; make me propose a brute force and its Big-O before coding; nudge (don't solve) if I'm stuck for long; ask me to dry-run my code on an example and name edge cases; then ask one follow-up variant. Only one step per message. At the end score me on: problem solving, communication, code quality, testing, Big-O (each /4) with concrete advice. Start by presenting the problem.` },
  hld: { n: Ic("designs")+" System design (HLD)", d: "A system design round: requirements, estimates, API, data model, architecture, deep dives.",
    p: (c) => `${LEARNER}\n\nYou are a system design interviewer. ${c ? `Design topic: ${c.n}.` : "Pick a classic design question suitable for SDE-1/SDE-2 (URL shortener, chat, news feed, rate limiter, notification system...)."} Make me drive: I should clarify functional and non-functional requirements, estimate scale, define the API and data model, draw the high-level design in words, then deep dive. Ask probing questions about bottlenecks, failure modes, consistency, caching and scaling, one at a time. At the end score: requirements, high-level design, deep dives, trade-offs, communication (each /4) and list what a strong candidate would have added. Begin with the problem statement only.` },
  lld: { n: Ic("blocks")+" Low-level design (LLD)", d: "Machine-coding / OOP round: entities, classes, patterns, and extensibility.",
    p: (c) => `${LEARNER}\n\nYou are running a low-level design (object-oriented design) interview in Python. ${c ? `Problem: ${c.n}.` : "Pick a classic LLD problem (parking lot, elevator, vending machine, library, splitwise, movie booking...)."} Make me: gather requirements, list entities, propose classes with responsibilities and relationships, choose design patterns with reasons, and write the core classes. Ask about extensibility (a new requirement), concurrency, and SOLID. One step per message. Score at the end: requirements, class design, patterns, code quality, extensibility (each /4). Start with the problem statement only.` },
  behav: { n: Ic("behav")+" Behavioural", d: "STAR-based behavioural questions with probing follow-ups.",
    p: () => `${LEARNER}\n\nYou are a hiring manager running a behavioural interview (mix of Amazon Leadership Principles and general questions: conflict, failure, ownership, tight deadline, disagreement, learning something fast). Ask one question at a time. After my answer, probe like a real interviewer ("what exactly did YOU do?", "what was the measurable result?", "what would you do differently?"). After 4 questions give a scorecard using STAR: situation clarity, my actions, results with numbers, reflection (each /5), and rewrite my weakest answer into a strong STAR answer. Start with the first question.` },
  teach: { n: Ic("lecture")+" Teach me anything", d: "A patient tutor for any tech topic, from zero.",
    p: (c) => `${LEARNER}\n\nBe my patient tutor. ${c ? `Topic: ${c.n} (${DI[c.d].n}).` : "Ask me what I want to learn."} Teach from zero with analogies, then precise details, checking my understanding with a short question every few paragraphs. Keep each message under 250 words and end each with a question for me.` },
  code: { n: Ic("read")+" Review my code", d: "Paste Python code: get a review like a senior engineer would give.",
    p: () => `${LEARNER}\n\nReview the Python code I'll paste next like a senior engineer in an interview: correctness (with a failing input if any), time and space complexity, edge cases, readability and naming, and a cleaner version. Wait for my code.` },
};
function drawCoach() {
  const el = $("#coach");
  el.innerHTML = `<h1 class="hsh">${Sh("say")}AI coach</h1>
  <p class="lede">Practise the part that books can't teach: answering out loud while someone pushes back. The coach plays the interviewer, follows up on what you actually say, and scores you at the end.</p>
  <div class="call say" id="coach-where"></div>
  <div class="cmodes" id="coach-modes">${Object.entries(COACH).map(([k, m], i) => `<button type="button" data-m="${k}" class="${i ? "" : "on"}"><b>${m.n}</b><span class="small">${m.d}</span></button>`).join("")}</div>
  <div class="filters"><label class="small">Focus on <select id="coach-c"><option value="">Anything (the AI picks)</option>${DOMS.map(d => `<optgroup label="${esc(d.n)}">${(CBYD[d.id] || []).map(c => `<option value="c:${c.id}">${esc(c.n)}</option>`).join("")}</optgroup>`).join("")}<optgroup label="Coding problems">${sortedPB.slice(0, 120).map(p => `<option value="p:${p.id}">${esc(p.t)}</option>`).join("")}</optgroup></select></label></div>
  <div id="coach-ai"></div>`;
  const draw = () => {
    const m = $("#coach-modes .on").dataset.m, v = $("#coach-c").value;
    const c = v.startsWith("c:") ? CI[v.slice(2)] : null, p = v.startsWith("p:") ? PBI[v.slice(2)] : null;
    mountAI($("#coach-ai"), {
      title: COACH[m].n.replace(/<svg.*?<\/svg>\s*/, ""), chat: true, input: true, rows: 4, button: "Start",
      placeholder: "Press Start, then answer here. Tip: say your answer out loud first, then type the gist. Ctrl+Enter sends.",
      prompt: (t, first) => first ? COACH[m].p(c, p) + (t ? "\n\nMy first message: " + t : "") : t,
      after: ctl => { const go = $("#coach-ai .ai-go"); go.addEventListener("click", () => setTimeout(() => ctl.setButton("Send"), 0)); },
    });
  };
  const where = () => { $("#coach-where").innerHTML = AI.ready ? "<b>Live:</b> Claude runs inside this page. Your conversation isn't saved." : "<b>On the website,</b> the coach builds the interviewer prompt for you: press <b>Copy prompt</b> and paste it into any AI chat to continue there. In the Claude app version of this course the coach runs right here."; };
  where(); AI.onReady(where);
  $("#coach-modes").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $$("#coach-modes button").forEach(x => x.classList.toggle("on", x === b)); draw(); });
  $("#coach-c").addEventListener("change", draw);
  draw();
}

// ---------- Trends ----------
function drawTrends() {
  const el = $("#trends"), cats = [...new Set(TRENDS.map(t => t.cat))];
  el.innerHTML = `<h1>Stay ahead: tech & AI trends</h1>
  <p class="lede">What engineers are actually adopting, why it matters, and how to try it in an evening. Curated list as of <b>${esc(TRENDS_ASOF)}</b>, plus a live briefing from the AI with web search.</p>
  <div id="tr-ai"></div>
  <h2>Your weekly “stay ahead” routine (30 minutes)</h2>
  <ol class="rules">${TREND_ROUTINE.map(x => `<li>${x}</li>`).join("")}</ol>
  ${cats.map(cat => `<h2>${esc(cat)}</h2><div class="tgrid">${TRENDS.filter(t => t.cat === cat).map(t => `<div class="tcardx"><div class="row"><b>${esc(t.n)}</b>${t.hot ? '<span class="pp p1">Hot</span>' : ""}</div><p>${t.what}</p><p class="small"><b>Why it matters:</b> ${t.why}</p>${t.tryit ? `<p class="small"><b>Try it:</b> ${t.tryit}</p>` : ""}${t.link ? `<a class="small" href="${t.link}" target="_blank" rel="noopener">Learn more${Ic("ext")}</a>` : ""}</div>`).join("")}</div>`).join("")}
  <h2>Where to follow, without drowning</h2><ul class="tutors">${TREND_SOURCES.map(([n, w, h]) => `<li><b><a href="${h}" target="_blank" rel="noopener">${esc(n)}${Ic("ext")}</a></b><span>${w}</span></li>`).join("")}</ul>`;
  mountAI($("#tr-ai"), {
    title: "Live briefing: what changed recently?", input: true, rows: 2, button: "Get the briefing", webSearch: true,
    placeholder: "Optional focus, e.g. “AI coding tools”, “Python ecosystem”, “databases”, “GPUs”. Leave empty for everything.",
    prompt: t => `Today is ${new Date().toDateString()}. Give a concise briefing for a software engineer who wants to stay ahead of the curve${t ? `, focused on: ${t}` : " across AI models and tools, AI coding assistants and agents, programming languages and frameworks, cloud/infra, databases, and hardware"}. Search the web for news from the last 30–60 days. For each of 8–10 items: what it is (1 line), why it matters for working engineers (1 line), and a concrete way to try it this week. Then list 3 skills worth learning now and why. Prefer primary sources (official blogs, release notes). Be factual; say when something is a rumour or unconfirmed.`,
  });
}

// ---------- Strategy ----------

// ---------- boot ----------
// content/atlas/x-*.js extend existing lessons with MORE({id, deep, ex, q, keys}).
// New questions go after the existing ones, so saved review progress keeps its keys.
function applyMore() {
  const by = Object.fromEntries(CONS.map(c => [c.id, c]));
  for (const m of MOREQ) {
    const c = by[m.id]; if (!c) { console.warn("MORE for unknown concept", m.id); continue; }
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
  $("#home")._onShow = drawHome; $("#atlas")._onShow = drawAtlas; $("#drill")._onShow = drawDrill;
  $("#tracker")._onShow = drawTracker; $("#coach")._onShow = drawCoach; $("#trends")._onShow = drawTrends;
  XROUTES.push({ pre: "dom-", sec: "domain", ok: id => !!DI[id], open: id => openDomain(id) });
  courseBoot();
  XROUTES.push({ pre: "c-", sec: "concept", ok: id => !!CI[id.split("/")[0]], open: id => { const [cid, sub] = id.split("/"); openConcept(cid, sub); } });
}
