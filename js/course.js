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

// practice problems for each lesson: the ones a concept lists itself, then every other problem
// goes to the main lesson of its topic, so each problem appears exactly once
function coursePractice() {
  if (CPRAC) return CPRAC;
  CPRAC = {};
  const taken = new Set(), put = (cid, p) => { taken.add(p.id); (CPRAC[cid] = CPRAC[cid] || []).push(p); };
  for (const p of sortedPB) if (p.c && CI[p.c] && !taken.has(p.id)) put(p.c, p);
  for (const { c } of courseLessons()) for (const id of (c.rel || {}).p || []) if (PBI[id] && !taken.has(id)) put(c.id, PBI[id]);
  for (const p of sortedPB) if (!taken.has(p.id)) put((TPV[p.tp] || []).find(k => CI[k]) || "dsa.patterns", p);
  return CPRAC;
}
// guided lessons (step-by-step exercises) hosted by a lesson
const guideFor = cid => Object.keys(TPV).filter(tp => TPV[tp].find(k => CI[k]) === cid && typeof LESSONS !== "undefined" && LESSONS[tp] && TP[tp]);
// The practice ladder for a lesson: Step 1 warm-up (easiest), Step 2 core, Step 3 challenge
// (hardest), then the rest folded away. Build-up series (problems with ser/pt) are kept apart.
const DRANK = { E: 0, M: 1, H: 2 };
function ladderOf(probs) {
  const ps = probs.filter(p => !p.ser).slice().sort((a, b) => DRANK[a.d] - DRANK[b.d] || a.pr - b.pr);
  if (!ps.length) return { steps: [], more: [] };
  const used = new Set(), take = p => { if (p) used.add(p.id); return p; };
  const s1 = take(ps[0]);
  const rest = ps.filter(p => !used.has(p.id));
  const s3 = rest.length > 1 ? take(rest.slice().reverse().find(p => p.d === "H") || null) : null;
  const s2 = take(ps.find(p => !used.has(p.id) && p.d !== "E") || ps.find(p => !used.has(p.id)) || null);
  const s3b = s3 || take(ps.slice().reverse().find(p => !used.has(p.id) && DRANK[p.d] >= DRANK[(s2 || s1).d]) || null);
  const steps = [["Warm-up", s1], ["Core", s2], ["Challenge", s3b]].filter(x => x[1]);
  return { steps, more: ps.filter(p => !used.has(p.id)) };
}
function seriesOf(probs) {
  const by = {};
  for (const p of probs) if (p.ser) (by[p.ser] = by[p.ser] || []).push(p);
  return Object.values(by).map(ps => ps.sort((a, b) => a.pt - b.pt));
}
const seriesName = ps => ps.find(p => p.sn) ? ps.find(p => p.sn).sn : ps[0].t;
// A lesson's problems in the order the lesson teaches them: the exercise, then understand (E) →
// use (M, then build-up parts together) → hard (H). Used by the problem page's ‹ › and side list.
function lessonProblems(c) {
  const T = tierNames(c), out = [], seen = new Set();
  const add = (p, lab, g, gl) => { if (p && !seen.has(p.id)) { seen.add(p.id); out.push({ p, lab, g: g || "", gl: gl || "" }); } };
  if (c.exr && PBI[c.exr]) add(PBI[c.exr], "Exercise");
  for (const x of lessonList(c)) {
    if (!x.p) continue;
    if (x.p.ser) { const ps = seriesParts(x.p); add(x.p, `Part ${x.p.pt} of ${ps.length}`, x.p.ser, seriesName(ps)); }
    else add(x.p, T[{ E: 0, M: 1, H: 2 }[x.p.d] ?? 1]);
  }
  return out;
}
// Every lesson's problems in a chapter, lesson by lesson.
const CHPROBS = {};
function chapterProblems(ch) {
  if (!CHPROBS[ch.no]) CHPROBS[ch.no] = ch.ls.flatMap(c => lessonProblems(c).map(x => Object.assign({ L: lessonInfo(c.id) }, x)));
  return CHPROBS[ch.no];
}
const lessonDone = c => conStatus(c) >= 2;
const chDone = ch => ch.ls.filter(lessonDone).length;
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
const RULE = `A lesson is done when you've finished its 4 steps: <b>Learn</b> (tick “Watched”), <b>Practice</b> (the exercise, Easy and Medium problems; Hard is a bonus), <b>Test yourself</b> (answer every question) and <b>Summary</b> (tick “I've read it”). A chapter is done when all its lessons are.`;
function drawCourse() {
  const el = $("#course"), all = courseLessons(), M = progMap(all.map(l => l.c)), done = all.filter(l => M.get(l.c.id).s >= 2).length, nx = all.find(l => M.get(l.c.id).s < 2);
  const f = avgF(all.map(l => l.c), M), chs = courseChapters(), chd = chs.filter(ch => ch.ls.every(c => M.get(c.id).s >= 2)).length;
  const sv = typeof PB !== "undefined" ? PB.filter(p => solved[p.id]).length : 0;
  el.innerHTML = `<header class="chero">
    <h1>Tech Interview Course</h1>
    <p class="lede">One course, in order: ${COURSE.length} parts, ${chs.length} chapters, ${all.length} lessons. Each lesson opens with a real problem, then teaches it: an explanation, the best video on it, an example, code to try, practice problems from easy to hard, questions to test yourself, and a summary. Nothing is locked: start anywhere.</p>
    <div class="cphero">${ringSVG(f, 92, "Course " + pct(f) + " done")}<div class="cpstats"><b>${pct(f)} of the course</b><span>${done} of ${all.length} lessons done · ${chd} of ${chs.length} chapters</span><span>${sv} problems solved</span>
    ${nx ? `<a class="btn go" href="#c-${nx.c.id}">${done || f > 0 ? `▶ Continue: ${nx.num} ${esc(nx.c.n)}` : "▶ Start the course"}</a>` : `<span class="btn">🎉 Course complete</span>`}</div></div>
    <details class="lrule"><summary>What counts as done?</summary><p class="small">${RULE}</p></details>
  </header>
  ${COURSE.map(P => { const pcs = P.ch.flatMap(ch => ch.ls), pf = avgF(pcs, M), pd = pcs.filter(c => M.get(c.id).s >= 2).length; return `<section class="cpart">
    <div class="parth"><span>Part ${P.pi + 1}</span><h2>${esc(P.p.n)}</h2><p>${esc(P.p.why)}</p></div>
    <div class="partprog"><div class="small"><b>${pct(pf)}</b> · ${pd} of ${pcs.length} lessons done</div><div class="pbar sm"><span style="width:${pct(pf)}"></span></div></div>
    <div class="chcards">${P.ch.map(ch => { const d = ch.ls.filter(c => M.get(c.id).s >= 2).length, cf = avgF(ch.ls, M), full = d === ch.ls.length; return `<a class="chcard ${full ? "done" : cf > 0 ? "going" : ""}" href="#ch-${ch.no}">
      <span class="chtop"><span class="chno">Chapter ${ch.no}</span>${full ? `<span class="chbadge">✓ Complete</span>` : cf > 0 ? `<span class="chpct">${pct(cf)}</span>` : ""}</span><b>${esc(ch.ch.n)}</b>${ch.ch.why ? `<span class="small">${esc(ch.ch.why)}</span>` : ""}
      <span class="chmeta"><span class="small">${d} of ${ch.ls.length} lessons done</span>${pipsHTML(ch.ls, M)}</span></a>`; }).join("")}</div>
  </section>`; }).join("")}`;
}

// ---------- one chapter ----------
const segsHTML = S => `<span class="msegs" aria-hidden="true">${S.st.map(x => `<i class="${x.ok ? "ok" : ""}" style="--f:${x.f.toFixed(2)}" title="${x.n}: ${x.ok ? "done" : Math.round(x.f * 100) + "%"}"></i>`).join("")}</span>`;
function openChapter(no) {
  const chs = courseChapters(), ch = chs.find(x => x.no === +no), el = $("#chapter"); if (!ch) return;
  const prac = coursePractice(), np = ch.ls.reduce((a, c) => a + (prac[c.id] || []).length, 0), M = progMap(ch.ls);
  const nx = ch.ls.find(c => M.get(c.id).s < 2), d = ch.ls.filter(c => M.get(c.id).s >= 2).length, f = avgF(ch.ls, M), prev = chs[chs.indexOf(ch) - 1], next = chs[chs.indexOf(ch) + 1];
  el.innerHTML = `<p class="crumb"><a href="#course">Course</a> › Part ${ch.P.pi + 1}: ${esc(ch.P.p.n)}</p>
  <h1><span class="chno">Chapter ${ch.no}</span> ${esc(ch.ch.n)}</h1>
  ${ch.ch.why ? `<p class="lede">${esc(ch.ch.why)}</p>` : ""}
  ${nx ? `<div class="cphero sm">${ringSVG(f, 72, "Chapter " + pct(f) + " done")}<div class="cpstats"><b>${pct(f)} of this chapter</b><span>${d} of ${ch.ls.length} lessons done${np ? ` · ${np} practice problems` : ""}</span>
    <a class="btn go" href="#c-${nx.id}">${d || f > 0 ? "▶ Continue: " + esc(nx.n) : "▶ Start this chapter"}</a></div></div>`
    : `<div class="donecard chdone"><div class="dctop"><span class="dcbig" aria-hidden="true">🎉</span><div><p class="dctag">Chapter ${ch.no} complete</p><h2>${esc(ch.ch.n)}</h2><p class="small">All ${ch.ls.length} lessons done.</p></div></div>
    <div class="dcpips" aria-hidden="true">${ch.ls.map(c => `<span class="dcpip${M.get(c.id).s === 3 ? " m" : ""}">✓</span>`).join("")}</div>
    <p class="acts">${next ? `<a class="btn go" href="#ch-${next.no}">Start Chapter ${next.no}: ${esc(next.ch.n)} →</a>` : `<a class="btn go" href="#course">🏁 Course complete</a>`}</p></div>`}
  <details class="lrule"><summary>What counts as done?</summary><p class="small">${RULE}</p></details>
  <ol class="llist">${ch.ls.map((c, i) => { const x = M.get(c.id), q = mcqOf(c).length, pn = (prac[c.id] || []).length; return `<li><a class="lrow ${x.s >= 2 ? "done" : x.S.f > 0 ? "going" : ""}" href="#c-${c.id}">
    <span class="lnum">${ch.no}.${i + 1}</span><span class="lt"><b>${esc(c.n)}</b><span class="small">${LV[c.lv][0]} ${LV[c.lv][1]} · ${videosOf(c).length ? "🎬 video · " : ""}${typeof NOVID !== "undefined" && NOVID[c.id] ? "🎓 lecture · " : ""}${q} question${q === 1 ? "" : "s"}${pn ? ` · ${pn} problem${pn === 1 ? "" : "s"}` : ""}</span>${segsHTML(x.S)}</span><span class="lrst">${x.s >= 2 ? stDot(x.s) : `<span class="lrpct">${pct(x.S.f)}</span>`}</span></a></li>`; }).join("")}</ol>
  ${cpProbs(ch).length >= 3 ? `<div class="cpcard"><b>🏁 Chapter checkpoint</b><p class="small">${cpProbs(ch).length} problems mixed from across this chapter, in no particular order, so you have to recognise which idea each one needs. Take it when you finish the chapter, or right now to see how much you already know. It's a bonus: it doesn't affect whether the chapter is done.</p><a class="btn go" href="#cp-${ch.no}">${cpState(ch.no).start ? "Continue the checkpoint" : "Take the checkpoint"}</a></div>` : ""}
  <div class="cnav">${prev ? `<a class="btn" href="#ch-${prev.no}">← Chapter ${prev.no}: ${esc(prev.ch.n)}</a>` : "<span></span>"}${next ? `<a class="btn" href="#ch-${next.no}">Chapter ${next.no}: ${esc(next.ch.n)} →</a>` : `<a class="btn" href="#course">Back to the course</a>`}</div>`;
}

// ---------- chapter checkpoint: mixed problems from the whole chapter (interleaved practice) ----------
// One core problem per lesson where possible, mixed so neighbours come from different lessons.
function cpProbs(ch) {
  const per = ch.ls.map(c => { const { steps } = ladderOf(coursePractice()[c.id] || []); const pick = (steps[1] || steps[0] || [])[1]; return pick; }).filter(Boolean);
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
  const nd = ps.filter(done).length, need = Math.ceil(ps.length * 5 / 6), passed = st.start && nd >= need;
  const mins = st.start ? Math.round((Date.now() - st.start) / 60000) : 0;
  el.innerHTML = `<p class="crumb"><a href="#course">Course</a> › <a href="#ch-${ch.no}">Chapter ${ch.no}: ${esc(ch.ch.n)}</a> › Checkpoint</p>
  <h1>🏁 Checkpoint: ${esc(ch.ch.n)}</h1>
  <p class="lede">${ps.length} problems from across the chapter, mixed up. Solve them without the lesson open: deciding which idea a problem needs is the skill an interview tests. Aim for about ${ps.length * 15} minutes. Pass with ${need} of ${ps.length}.</p>
  ${st.start ? `<div class="cprog"><span>${nd} of ${ps.length} solved since you started${mins ? ` · ${mins < 120 ? mins + " min" : Math.round(mins / 60) + " h"} ago` : ""}</span>${pbar(nd, ps.length)}</div>` : ""}
  ${!st.start ? `<p class="acts"><button type="button" class="go" id="cp-start">▶ Start the checkpoint</button></p>` : ""}
  <ol class="ladder">${ps.map((p, i) => `<li class="${done(p) ? "ok" : ""}"><span class="lstep">Problem ${i + 1}</span>${st.start ? `<a href="#solve-${p.id}">${done(p) ? "✅ " : ""}${esc(p.t)}</a>` : `<span class="small">Hidden until you start</span>`}<span class="df ${p.d}">${DFN[p.d]}</span></li>`).join("")}</ol>
  ${passed ? `<div class="call tip"><b>Passed.</b> ${ch.ls.every(lessonDone) ? "Every lesson in this chapter is done too." : `You know this chapter's ideas. Lessons still count as done only once you've done everything in them: ${ch.ls.filter(c => !lessonDone(c)).length} to go.`}</div>` : ""}
  ${st.start ? `<p class="small">Problems you solved before you started don't count: solve them again here. <button type="button" id="cp-reset">Start over</button></p>` : ""}
  <div class="cnav"><a class="btn" href="#ch-${ch.no}">← Back to the chapter</a><span></span></div>`;
  const save = v => { all[no] = v; store.set("cp", all); openCheckpoint(no); };
  const b = $("#cp-start"); if (b) b.addEventListener("click", () => save({ start: Date.now() }));
  const r = $("#cp-reset"); if (r) r.addEventListener("click", () => save({ start: Date.now() }));
}

function courseBoot() {
  $("#course")._onShow = drawCourse;
  XROUTES.push({ pre: "ch-", sec: "chapter", ok: id => courseChapters().some(x => x.no === +id), open: id => openChapter(id) });
  XROUTES.push({ pre: "cp-", sec: "chapter", ok: id => courseChapters().some(x => x.no === +id), open: id => openCheckpoint(id) });
}
