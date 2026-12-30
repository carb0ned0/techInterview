// The course: parts → chapters → lessons, in order (syllabus in content/atlas/path.js).
// Pages: #course (the outline), #ch-<n> (one chapter and its lessons), #c-<concept id> (one lesson,
// drawn by openConcept in js/atlas.js, with previous / next in course order).

let COURSE = null, CPRAC = null, LESSONIX = null;

// parts → chapters → lessons, every concept exactly once
function courseTree() {
  if (COURSE) return COURSE;
  const seen = new Set(), at = new Map(CONS.map((c, i) => [c.id, i]));
  let chapterNo = 0;
  COURSE = PATH.map((p, pi) => ({ p, pi, ch: p.ch.map(ch => {
    const ls = [];
    for (const sel of ch.sel) {
      const [d, lv] = sel.split(":"), [a, b] = (lv || "0-4").split("-").map(Number);
      for (const c of (CBYD[d] || []).filter(c => c.lv >= a && c.lv <= (b == null ? a : b)).sort((x, y) => x.lv - y.lv || at.get(x.id) - at.get(y.id)))
        if (!seen.has(c.id)) { seen.add(c.id); ls.push(c); }
    }
    // a lesson with `after` sits right after that lesson when both are in this chapter
    for (const c of ls.filter(c => c.after)) {
      const j = ls.findIndex(x => x.id === c.after);
      if (j >= 0) { ls.splice(ls.indexOf(c), 1); ls.splice(ls.findIndex(x => x.id === c.after) + 1, 0, c); }
    }
    return { ch, no: ++chapterNo, ls };
  }) }));
  const left = CONS.filter(c => !seen.has(c.id));   // a concept no chapter selects still gets taught
  if (left.length) COURSE[COURSE.length - 1].ch.push({ ch: { n: "More topics", why: "" }, no: ++chapterNo, ls: left });
  return COURSE;
}
const courseChapters = () => courseTree().flatMap(P => P.ch.map(ch => Object.assign(ch, { P })));
const courseLessons = () => courseTree().flatMap(P => P.ch.flatMap(ch => ch.ls.map((c, i) => ({ c, P, ch, num: ch.no + "." + (i + 1) }))));
// where a concept sits in the course: {c, P, ch, num, i (index in course), prev, next}
function lessonInfo(cid) {
  if (!LESSONIX) { const all = courseLessons(); LESSONIX = {}; all.forEach((l, i) => { LESSONIX[l.c.id] = Object.assign(l, { i, prev: all[i - 1], next: all[i + 1] }); }); }
  return LESSONIX[cid];
}

// practice problems for each lesson: the ones content/practice/levels.js lists. A problem that isn't listed yet
// goes to its own lesson (c), the lesson that names it, or the main lesson of its topic, so each appears exactly once.
// ALSOOF: what else a problem uses.
let ALSOOF = {};
function coursePractice() {
  if (CPRAC) return CPRAC;
  CPRAC = {};
  const taken = new Set(), put = (cid, p) => { taken.add(p.id); (CPRAC[cid] = CPRAC[cid] || []).push(p); };
  if (typeof LEVELS !== "undefined") for (const cid in LEVELS) if (CI[cid]) LEVELS[cid].forEach(L => L.forEach(({ k, also }) => { if (PBI[k] && !taken.has(k)) { put(cid, PBI[k]); ALSOOF[k] = also; } }));
  for (const p of sortedPB) if (p.c && CI[p.c] && !taken.has(p.id)) put(p.c, p);
  for (const { c } of courseLessons()) for (const id of (c.rel || {}).p || []) if (PBI[id] && !taken.has(id)) put(c.id, PBI[id]);
  for (const p of sortedPB) if (!taken.has(p.id)) put((TPV[p.tp] || []).find(k => CI[k]) || "dsa.patterns", p);
  return CPRAC;
}
// guided lessons (step-by-step exercises) hosted by a lesson
const guideFor = cid => Object.keys(TPV).filter(tp => TPV[tp].find(k => CI[k]) === cid && typeof LESSONS !== "undefined" && LESSONS[tp] && TP[tp]);
// A lesson's problems in the order the lesson teaches them: the exercise, then level by level.
// Used by the problem page's ‹ › and side list. t is the level, 1 to 4.
function lessonProblems(c) {
  const ex = c.exr && PBI[c.exr];
  return (ex ? [{ p: ex, t: 1 }] : []).concat(lessonList(c).filter(x => x.p).map(x => ({ p: x.p, t: x.t + 1 })));
}
// Every lesson's problems in a chapter, lesson by lesson.
const CHPROBS = {};
function chapterProblems(ch) {
  if (!CHPROBS[ch.no]) CHPROBS[ch.no] = ch.ls.flatMap(c => lessonProblems(c).map(x => Object.assign({ L: lessonInfo(c.id) }, x)));
  return CHPROBS[ch.no];
}
const lessonDone = c => conStatus(c) >= 2;
const chDone = ch => ch.ls.filter(lessonDone).length;
// ---------- when is a chapter finished? Two things: every lesson done, and its checkpoint passed ----------
// The checkpoint mixes problems from the whole chapter, to solve without the lesson open. Doing it after the lessons
// is what shows the chapter stuck. s: 0 not started · 1 in progress · 2 finished. cp: true (passed), false (not yet),
// null (the chapter has too few problems for a checkpoint). p: how full to draw it (never 100% before it's finished).
let CHST = new Map(); const CPLIST = {};
store.onSet(() => { CHST = new Map(); });
const cpList = ch => CPLIST[ch.no] || (CPLIST[ch.no] = cpProbs(ch));
const cpNeed = ps => Math.ceil(ps.length * 5 / 6);
function cpPassed(ch) {
  const st = cpState(ch.no); if (st.pass) return true; if (!st.start) return false;
  const ps = cpList(ch), at = store.get("solvedAt", {});
  return ps.filter(p => (at[p.id] || 0) >= st.start).length >= cpNeed(ps);
}
function chState(ch) {
  let x = CHST.get(ch.no); if (x) return x;
  const M = progMap(ch.ls), d = ch.ls.filter(c => M.get(c.id).s >= 2).length, f = avgF(ch.ls, M), all = d === ch.ls.length, cp = cpList(ch).length >= 3 ? cpPassed(ch) : null, done = all && cp !== false;
  x = { d, n: ch.ls.length, f, all, cp, done, s: done ? 2 : f > 0 || cp ? 1 : 0, p: done ? 1 : Math.min(f, .95) };
  CHST.set(ch.no, x); return x;
}
// what the marks mean, in one line: the same four marks are used in the menu, the course, chapters and the tracker
const markKeyHTML = () => `<p class="markkey small">${[0, 1, 2, 3].map(s => `<span>${stDot(s)} ${STN[s]}</span>`).join("")}<span class="mkn">Mastered is done, plus the level 4 problems and every question right.</span></p>`;
const nextLesson = () => courseLessons().find(l => !lessonDone(l.c));

// ---------- the outline ----------
// Progress for many lessons at once: each lesson's 4 steps worked out once per drawing.
// Worked out lessons are remembered until something is saved, as every page needs them (menu, course, tracker).
let PROGC = new Map();
store.onSet(() => { PROGC = new Map(); });
const progOf = c => { let x = PROGC.get(c.id); if (!x) { const S = lessonSteps(c); x = { S, s: conStatus(c, S) }; PROGC.set(c.id, x); } return x; };
function progMap(cs) { const m = new Map(); for (const c of cs) m.set(c.id, progOf(c)); return m; }
const pipsHTML = (cs, M) => `<span class="lpips" aria-hidden="true">${cs.map(c => { const x = M.get(c.id); return `<i class="pip s${x.s >= 2 ? x.s : x.S.f > 0 ? 1 : 0}" style="--f:${x.S.f.toFixed(2)}" title="${esc(c.n)}: ${x.s >= 2 ? STN[x.s] : Math.round(x.S.f * 100) + "%"}"></i>`; }).join("")}</span>`;
const avgF = (cs, M) => cs.length ? cs.reduce((a, c) => a + M.get(c.id).S.f, 0) / cs.length : 0;
function drawCourse() {
  const el = $("#course"), all = courseLessons(), M = progMap(all.map(l => l.c)), done = all.filter(l => M.get(l.c.id).s >= 2).length, nx = all.find(l => M.get(l.c.id).s < 2);
  const f = avgF(all.map(l => l.c), M), chs = courseChapters(), chd = chs.filter(ch => chState(ch).done).length;
  const sv = typeof PB !== "undefined" ? PB.filter(p => solved[p.id]).length : 0;
  el.innerHTML = `<header class="chero">
    <h1>Tech Interview Course</h1>
    <p class="lede">One course, in order: ${COURSE.length} parts, ${chs.length} chapters, ${all.length} lessons. Each lesson opens with a real problem, then teaches it: an explanation, the best video on it, an example, code to try, practice problems from easy to hard, questions to test yourself, and a summary. Nothing is locked: start anywhere.</p>
    <div class="cphero">${ringSVG(f, 92, "Course " + pct(f) + " done")}<div class="cpstats"><b>${pct(f)} of the course</b><span>${done} of ${all.length} lessons done · ${chd} of ${chs.length} chapters</span><span>${sv} problems solved</span>
    ${nx ? `<a class="btn go" href="#c-${nx.c.id}">${done || f > 0 ? `${Ic("play")} Continue: ${nx.num} ${esc(nx.c.n)}` : Ic("play")+" Start the course"}</a>` : `<span class="btn">${Ic("party")} Course complete</span>`}</div></div>
  </header>
  ${shapesHTML()}
  ${markKeyHTML()}
  ${COURSE.map(P => { const pcs = P.ch.flatMap(ch => ch.ls), pf = avgF(pcs, M), pd = pcs.filter(c => M.get(c.id).s >= 2).length; return `<section class="cpart">
    <div class="parth"><span>Part ${P.pi + 1}</span><h2>${esc(P.p.n)}</h2><p>${esc(P.p.why)}</p></div>
    <div class="partprog"><div class="small"><b>${pct(pf)}</b> · ${pd} of ${pcs.length} lessons done</div><div class="pbar sm"><span style="width:${pct(pf)}"></span></div></div>
    <div class="chcards">${P.ch.map(ch => { const X = chState(ch), d = X.d; return `<a class="chcard ${X.done ? "done" : X.s ? "going" : ""}" href="#ch-${ch.no}">
      <span class="chtop"><span class="chno">Chapter ${ch.no}</span>${X.done ? `<span class="chbadge">${Ic("check")} Complete</span>` : X.all ? `<span class="chbadge todo">${Ic("flag")} Checkpoint left</span>` : X.s ? `<span class="chpct">${pct(X.p)}</span>` : ""}</span><b>${esc(ch.ch.n)}</b>${ch.ch.why ? `<span class="small">${esc(ch.ch.why)}</span>` : ""}
      <span class="chmeta"><span class="small">${d} of ${ch.ls.length} lessons done${X.cp === null ? "" : X.cp ? " · checkpoint passed" : X.all ? " · checkpoint to do" : ""}</span>${pipsHTML(ch.ls, M)}</span></a>`; }).join("")}</div>
  </section>`; }).join("")}`;
}

// ---------- one chapter ----------
const segsHTML = S => `<span class="msegs" aria-hidden="true">${S.st.map(x => `<i class="${x.ok ? "ok" : ""}" style="--f:${x.f.toFixed(2)}" title="${x.n}: ${x.ok ? "done" : Math.round(x.f * 100) + "%"}"></i>`).join("")}</span>`;
function openChapter(no) {
  const chs = courseChapters(), ch = chs.find(x => x.no === +no), el = $("#chapter"); if (!ch) return;
  const prac = coursePractice(), np = ch.ls.reduce((a, c) => a + (prac[c.id] || []).length, 0), M = progMap(ch.ls);
  const X = chState(ch), ncp = cpList(ch).length;
  const nx = ch.ls.find(c => M.get(c.id).s < 2), d = X.d, f = X.p, prev = chs[chs.indexOf(ch) - 1], next = chs[chs.indexOf(ch) + 1];
  if (nx && typeof PLAYER !== "undefined") PLAYER.load(nx.id).catch(() => {});   // ready before the lesson is opened
  el.innerHTML = `<p class="crumb"><a href="#course">Course</a> › Part ${ch.P.pi + 1}: ${esc(ch.P.p.n)}</p>
  <h1><span class="chno">Chapter ${ch.no}</span> ${esc(ch.ch.n)}</h1>
  ${ch.ch.why ? `<p class="lede">${esc(ch.ch.why)}</p>` : ""}
  ${nx ? `<div class="cphero sm">${ringSVG(f, 72, "Chapter " + pct(f) + " done")}<div class="cpstats"><b>${pct(f)} of this chapter</b><span>${d} of ${ch.ls.length} lessons done${np ? ` · ${np} practice problems` : ""}</span>${X.cp === null ? "" : `<span>To finish the chapter: every lesson${X.cp ? ` (the checkpoint is passed ${Ic("check")})` : ", then the checkpoint"}</span>`}
    <a class="btn go" href="#c-${nx.id}">${d || f > 0 ? Ic("play")+" Continue: " + esc(nx.n) : Ic("play")+" Start this chapter"}</a></div></div>`
    : !X.done ? `<div class="cphero sm cpleft">${ringSVG(f, 72, "Chapter " + pct(f) + " done")}<div class="cpstats"><b>${Ic("check")} All ${ch.ls.length} lessons done. One thing left: the checkpoint</b><span>${ncp} problems mixed from the whole chapter, without the lessons open. Pass ${cpNeed(cpList(ch))} of ${ncp} and the chapter is finished.</span>
    <a class="btn go" href="#cp-${ch.no}">${Ic("flag")} ${cpState(ch.no).start ? "Continue the checkpoint" : "Take the checkpoint"}</a></div></div>`
    : `<div class="donecard chdone"><div class="dctop"><span class="dcbig" aria-hidden="true">${Ic("party")}</span><div><p class="dctag">Chapter ${ch.no} complete</p><h2>${esc(ch.ch.n)}</h2><p class="small">All ${ch.ls.length} lessons done${X.cp ? ", and the checkpoint passed" : ""}.</p></div></div>
    <div class="dcpips" aria-hidden="true">${ch.ls.map(c => `<span class="dcpip${M.get(c.id).s === 3 ? " m" : ""}">${Ic(M.get(c.id).s === 3 ? "star" : "check")}</span>`).join("")}</div>
    <p class="acts">${next ? `<a class="btn go" href="#ch-${next.no}">Start Chapter ${next.no}: ${esc(next.ch.n)} →</a>` : `<a class="btn go" href="#course">${Ic("flag")} Course complete</a>`}</p></div>`}
  ${markKeyHTML()}
  <ol class="llist">${ch.ls.map((c, i) => { const x = M.get(c.id), q = mcqOf(c).length, pn = (prac[c.id] || []).length; return `<li><a class="lrow ${x.s >= 2 ? "done" : x.S.f > 0 ? "going" : ""}" href="#c-${c.id}">
    <span class="lnum">${ch.no}.${i + 1}</span><span class="lt"><b>${esc(c.n)}</b><span class="small">${LV[c.lv][0]} ${LV[c.lv][1]} · ${videosOf(c).length ? Ic("film")+" video · " : ""}${typeof NOVID !== "undefined" && NOVID[c.id] ? Ic("lecture")+" lecture · " : ""}${q} question${q === 1 ? "" : "s"}${pn ? ` · ${pn} problem${pn === 1 ? "" : "s"}` : ""}${typeof PLAYER !== "undefined" && PLAYER.has(c.id) ? ` · ${Ic("toy")} interactive${PLAYER.progress(c.id).done ? " (played)" : ""}` : ""}</span>${segsHTML(x.S)}</span><span class="lrst">${x.s >= 2 ? `<span class="lrlab">${STN[x.s]}</span>${stDot(x.s)}` : x.S.f > 0 ? `<span class="lrpct">${pct(x.S.f)}</span>${stDot(1, x.S.f)}` : stDot(0)}</span></a></li>`; }).join("")}</ol>
  ${cpProbs(ch).length >= 3 ? `<div class="cpcard"><b>${Ic("flag")} Chapter checkpoint</b><p class="small">${cpProbs(ch).length} problems mixed from across this chapter, in no particular order, so you have to recognise which idea each one needs. ${X.cp ? `<b>Passed ${Ic("check")}</b> ` : ""}A chapter is finished when two things are done: every lesson, and this checkpoint (${cpNeed(cpList(ch))} of ${ncp}). Take it after the lessons, without them open: getting the answers back out of your head is what makes them stay.</p><a class="btn ${X.cp ? "" : "go"}" href="#cp-${ch.no}">${X.cp ? "Open the checkpoint" : cpState(ch.no).start ? "Continue the checkpoint" : "Take the checkpoint"}</a></div>` : ""}
  <div class="cnav">${prev ? `<a class="btn" href="#ch-${prev.no}">← Chapter ${prev.no}: ${esc(prev.ch.n)}</a>` : "<span></span>"}${next ? `<a class="btn" href="#ch-${next.no}">Chapter ${next.no}: ${esc(next.ch.n)} →</a>` : `<a class="btn" href="#course">Back to the course</a>`}</div>`;
}

// ---------- chapter checkpoint: mixed problems from the whole chapter (interleaved practice) ----------
// One core problem per lesson where possible, mixed so neighbours come from different lessons.
function cpProbs(ch) {
  const at = (L, ...ts) => { for (const t of ts) { const x = L.find(x => x.p && x.t === t); if (x) return x.p; } };
  const per = ch.ls.map(c => at(lessonList(c), 1, 2, 0)).filter(Boolean);
  const seen = new Set(), out = [];
  for (const p of per) if (!seen.has(p.id)) { seen.add(p.id); out.push(p); }
  // spread evenly across the chapter, at most 6, then shuffle deterministically by chapter
  const n = Math.min(6, out.length), pick = Array.from({ length: n }, (_, i) => out[Math.floor(i * out.length / n)]);
  let seed = ch.no * 9301 + 49297; const rnd = () => (seed = (seed * 233280 + 1) % 2147483647) / 2147483647;
  return pick.map(p => [rnd(), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
const cpState = no => (store.get("cp", {})[no] || {});
function openCheckpoint(no) {
  const chs = courseChapters(), ch = chs.find(x => x.no === +no), el = $("#chapter"); if (!ch) return;
  const all = store.get("cp", {}), st = all[no] || {}, ps = cpProbs(ch), at = store.get("solvedAt", {});
  const done = p => st.start && (at[p.id] || 0) >= st.start;
  const nd = ps.filter(done).length, need = cpNeed(ps), passed = !!st.pass || (st.start && nd >= need);
  if (passed && !st.pass) { st.pass = Date.now(); all[no] = st; store.set("cp", all); }   // passed stays passed, also after "Start over"
  const mins = st.start ? Math.round((Date.now() - st.start) / 60000) : 0;
  el.innerHTML = `<p class="crumb"><a href="#course">Course</a> › <a href="#ch-${ch.no}">Chapter ${ch.no}: ${esc(ch.ch.n)}</a> › Checkpoint</p>
  <h1>${Ic("flag")} Checkpoint: ${esc(ch.ch.n)}</h1>
  <p class="lede">${ps.length} problems from across the chapter, mixed up. Solve them without the lesson open: deciding which idea a problem needs is the skill an interview tests. Aim for about ${ps.length * 15} minutes. Pass with ${need} of ${ps.length}. The chapter is finished when every lesson is done and this is passed.</p>
  ${st.start ? `<div class="cprog"><span>${nd} of ${ps.length} solved since you started${mins ? ` · ${mins < 120 ? mins + " min" : Math.round(mins / 60) + " h"} ago` : ""}</span>${pbar(nd, ps.length)}</div>` : ""}
  ${!st.start ? `<p class="acts"><button type="button" class="go" id="cp-start">${Ic("play")} Start the checkpoint</button></p>` : ""}
  <ol class="ladder">${ps.map((p, i) => `<li class="${done(p) ? "ok" : ""}"><span class="lstep">Problem ${i + 1}</span>${st.start ? `<a href="#solve-${p.id}">${done(p) ? Ic("done")+" " : ""}${esc(p.t)}</a>` : `<span class="small">Hidden until you start</span>`}<span class="df ${p.d}">${DFN[p.d]}</span></li>`).join("")}</ol>
  ${passed ? `<div class="call tip"><b>Passed.</b> ${ch.ls.every(lessonDone) ? `Every lesson in this chapter is done too: <b>Chapter ${ch.no} is finished.</b>${chs[chs.indexOf(ch) + 1] ? ` <a href="#ch-${chs[chs.indexOf(ch) + 1].no}">Start Chapter ${chs[chs.indexOf(ch) + 1].no} →</a>` : ""}` : `You know this chapter's ideas. Lessons still count as done only once you've done everything in them: ${ch.ls.filter(c => !lessonDone(c)).length} to go.`}</div>` : ""}
  ${st.start ? `<p class="small">Problems you solved before you started don't count: solve them again here. <button type="button" id="cp-reset">Start over</button></p>` : ""}
  <div class="cnav"><a class="btn" href="#ch-${ch.no}">← Back to the chapter</a><span></span></div>`;
  const save = v => { all[no] = v; store.set("cp", all); openCheckpoint(no); };
  const b = $("#cp-start"); if (b) b.addEventListener("click", () => save({ start: Date.now(), pass: st.pass }));
  const r = $("#cp-reset"); if (r) r.addEventListener("click", () => save({ start: Date.now(), pass: st.pass }));
}

function courseBoot() {
  $("#course")._onShow = drawCourse;
  XROUTES.push({ pre: "ch-", sec: "chapter", ok: id => courseChapters().some(x => x.no === +id), open: id => openChapter(id) });
  XROUTES.push({ pre: "cp-", sec: "chapter", ok: id => courseChapters().some(x => x.no === +id), open: id => openCheckpoint(id) });
}
