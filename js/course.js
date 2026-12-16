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
// must-do problems first and visible; the rest folded away, so a lesson stays finishable
function probList(probs) {
  const li = p => `<li>${solved[p.id] ? "✅" : "▫️"} <a href="#solve-${p.id}">${esc(p.t)}</a> <span class="df ${p.d}">${DFN[p.d]}</span></li>`;
  let core = probs.filter(p => p.pr === 1), more = probs.filter(p => p.pr !== 1);
  if (core.length < 3) { core = probs.slice(0, Math.min(probs.length, 6)); more = probs.slice(core.length); }
  return `<p class="small">Solve these before you press Done:</p><ul class="lprobs">${core.map(li).join("")}</ul>
   ${more.length ? `<details class="lmore"><summary>More practice (${more.length}, optional)</summary><ul class="lprobs">${more.map(li).join("")}</ul></details>` : ""}`;
}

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
  <div class="cnav">${prev ? `<a class="btn" href="#ch-${prev.no}">← Chapter ${prev.no}: ${esc(prev.ch.n)}</a>` : "<span></span>"}${next ? `<a class="btn" href="#ch-${next.no}">Chapter ${next.no}: ${esc(next.ch.n)} →</a>` : `<a class="btn" href="#course">Back to the course</a>`}</div>`;
}

function courseBoot() {
  $("#course")._onShow = drawCourse;
  XROUTES.push({ pre: "ch-", sec: "chapter", ok: id => courseChapters().some(x => x.no === +id), open: id => openChapter(id) });
}
