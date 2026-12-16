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
function probList(probs) {
  const li = p => `<li>${solved[p.id] ? "✅" : "▫️"} <a href="#solve-${p.id}">${esc(p.t)}</a> <span class="df ${p.d}">${DFN[p.d]}</span></li>`;
  const { steps, more } = ladderOf(probs);
  const series = seriesOf(probs);
  return `${steps.length ? `<ol class="ladder">${steps.map(([lab, p], i) => `<li class="${solved[p.id] ? "ok" : ""}"><span class="lstep">Step ${i + 1} · ${lab}</span><a href="#solve-${p.id}">${solved[p.id] ? "✅ " : ""}${esc(p.t)}</a><span class="df ${p.d}">${DFN[p.d]}</span></li>`).join("")}</ol>
   <p class="small">Do the steps in order. Steps 1 and 2 are what this lesson expects; Step 3 stretches you.</p>` : ""}
   ${series.map(ps => { const n = ps.filter(p => solved[p.id]).length; return `<div class="bseries"><h4>🧩 Build it step by step: ${esc(seriesName(ps))} <span class="small">(${n} / ${ps.length} parts)</span></h4><p class="small">One bigger program built in parts. Each part starts from your code for the part before and adds one thing; earlier tests keep running so nothing breaks.</p><ol class="parts">${ps.map(p => `<li class="${solved[p.id] ? "ok" : ""}">${solved[p.id] ? "✅" : "▫️"} <a href="#solve-${p.id}">Part ${p.pt}: ${esc(p.t)}</a> <span class="df ${p.d}">${DFN[p.d]}</span></li>`).join("")}</ol></div>`; }).join("")}
   ${more.length ? `<details class="lmore"><summary>More practice (${more.length}, optional)</summary><ul class="lprobs">${more.map(li).join("")}</ul></details>` : ""}`;
}
// the problems a lesson expects before Done: ladder steps 1 and 2
const coreProbs = cid => ladderOf(coursePractice()[cid] || []).steps.slice(0, 2).map(x => x[1]);

const lessonDone = c => conStatus(c) >= 2;
const chDone = ch => ch.ls.filter(lessonDone).length;
const nextLesson = () => courseLessons().find(l => !lessonDone(l.c));

// ---------- the outline ----------
function drawCourse() {
  const el = $("#course"), all = courseLessons(), done = all.filter(l => lessonDone(l.c)).length, nx = nextLesson();
  el.innerHTML = `<header class="chero">
    <h1>Tech Interview Course</h1>
    <p class="lede">One course, in order: ${COURSE.length} parts, ${courseChapters().length} chapters, ${all.length} lessons. Work through the chapters from the top. Each lesson has a video, an explanation, worked examples, code you can run, interview questions with answers, and practice problems. Press <b>Done</b> at the end of a lesson and you go straight to the next one.</p>
    <div class="cprog"><span>${done} of ${all.length} lessons done</span>${pbar(done, all.length)}</div>
    <p class="acts">${nx ? `<a class="btn go" href="#c-${nx.c.id}">${done ? `▶ Continue: ${nx.num} ${esc(nx.c.n)}` : "▶ Start the course"}</a>` : `<span class="btn">🎉 Course complete</span>`}</p>
  </header>
  ${COURSE.map(P => `<section class="cpart">
    <div class="parth"><span>Part ${P.pi + 1}</span><h2>${esc(P.p.n)}</h2><p>${esc(P.p.why)}</p></div>
    <div class="chcards">${P.ch.map(ch => { const d = chDone(ch); return `<a class="chcard ${d === ch.ls.length ? "done" : ""}" href="#ch-${ch.no}">
      <span class="chno">Chapter ${ch.no}</span><b>${esc(ch.ch.n)}</b>${ch.ch.why ? `<span class="small">${esc(ch.ch.why)}</span>` : ""}
      <span class="chmeta"><span class="small">${d ? `${d} / ` : ""}${ch.ls.length} lessons</span>${pbar(d, ch.ls.length)}</span></a>`; }).join("")}</div>
  </section>`).join("")}`;
}

// ---------- one chapter ----------
function openChapter(no) {
  const chs = courseChapters(), ch = chs.find(x => x.no === +no), el = $("#chapter"); if (!ch) return;
  const prac = coursePractice(), np = ch.ls.reduce((a, c) => a + (prac[c.id] || []).length, 0);
  const nx = ch.ls.find(c => !lessonDone(c)), d = chDone(ch), prev = chs[chs.indexOf(ch) - 1], next = chs[chs.indexOf(ch) + 1];
  el.innerHTML = `<p class="crumb"><a href="#course">Course</a> › Part ${ch.P.pi + 1}: ${esc(ch.P.p.n)}</p>
  <h1><span class="chno">Chapter ${ch.no}</span> ${esc(ch.ch.n)}</h1>
  ${ch.ch.why ? `<p class="lede">${esc(ch.ch.why)}</p>` : ""}
  <div class="cprog"><span>${d} of ${ch.ls.length} lessons done${np ? ` · ${np} practice problems` : ""}</span>${pbar(d, ch.ls.length)}</div>
  <p class="acts">${nx ? `<a class="btn go" href="#c-${nx.id}">${d ? "▶ Continue: " + esc(nx.n) : "▶ Start this chapter"}</a>` : `<span class="btn">✓ Chapter complete</span>`}</p>
  <ol class="llist">${ch.ls.map((c, i) => { const s = conStatus(c), q = conQs(c).length, pn = (prac[c.id] || []).length; return `<li><a class="lrow ${s >= 2 ? "done" : ""}" href="#c-${c.id}">
    <span class="lnum">${ch.no}.${i + 1}</span><span class="lt"><b>${esc(c.n)}</b><span class="small">${LV[c.lv][0]} ${LV[c.lv][1]} · ${videosOf(c).length ? "🎬 video · " : ""}${typeof NOVID !== "undefined" && NOVID[c.id] ? "🎓 lecture · " : ""}${q} question${q === 1 ? "" : "s"}${c.code ? " · runnable code" : ""}${pn ? ` · ${pn} problem${pn === 1 ? "" : "s"}` : ""}</span></span>${stDot(s)}</a></li>`; }).join("")}</ol>
  ${cpProbs(ch).length >= 3 ? `<div class="cpcard"><b>🏁 Chapter checkpoint</b><p class="small">${cpProbs(ch).length} problems mixed from across this chapter, in no particular order, so you have to recognise which idea each one needs. Take it when you finish the chapter, or right now if you think you already know this material: pass it and you can mark the whole chapter as known.</p><a class="btn go" href="#cp-${ch.no}">${cpState(ch.no).start ? "Continue the checkpoint" : "Take the checkpoint"}</a></div>` : ""}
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
  ${passed ? `<div class="call tip"><b>Passed.</b> ${ch.ls.every(lessonDone) ? "Every lesson in this chapter is already done." : `<button type="button" class="go" id="cp-known">Mark all ${ch.ls.length} lessons as known</button>`}</div>` : ""}
  ${st.start ? `<p class="small">Problems you solved before you started don't count: solve them again here. <button type="button" id="cp-reset">Start over</button></p>` : ""}
  <div class="cnav"><a class="btn" href="#ch-${ch.no}">← Back to the chapter</a><span></span></div>`;
  const save = v => { all[no] = v; store.set("cp", all); openCheckpoint(no); };
  const b = $("#cp-start"); if (b) b.addEventListener("click", () => save({ start: Date.now() }));
  const r = $("#cp-reset"); if (r) r.addEventListener("click", () => save({ start: Date.now() }));
  const k = $("#cp-known"); if (k) k.addEventListener("click", () => { ch.ls.forEach(c => { if (!lessonDone(c)) setStatus(c.id, 2); }); drawNav(curView); location.hash = "ch-" + ch.no; });
}

function courseBoot() {
  $("#course")._onShow = drawCourse;
  XROUTES.push({ pre: "ch-", sec: "chapter", ok: id => courseChapters().some(x => x.no === +id), open: id => openChapter(id) });
  XROUTES.push({ pre: "cp-", sec: "chapter", ok: id => courseChapters().some(x => x.no === +id), open: id => openCheckpoint(id) });
}
