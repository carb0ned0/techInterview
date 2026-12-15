// The course: every lesson on one page, in order, read from top to bottom.
// Structure comes from PATH (content/atlas/path.js): parts → chapters → lessons (concepts).
// Each lesson shows its video, explanation, runnable code, interview questions and the practice
// problems and design exercises that belong to it. Lesson bodies render as they scroll into view.

let COURSE = null, CPRAC = null, courseDrawn = false, courseIO = null, courseAtIO = null;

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
    return { ch, no: ++chapterNo, ls };
  }) }));
  const left = CONS.filter(c => !seen.has(c.id));   // a concept no chapter selects still gets taught
  if (left.length) COURSE[COURSE.length - 1].ch.push({ ch: { n: "More topics", why: "" }, no: ++chapterNo, ls: left });
  return COURSE;
}
const courseLessons = () => courseTree().flatMap(P => P.ch.flatMap(ch => ch.ls.map((c, i) => ({ c, P, ch, num: ch.no + "." + (i + 1) }))));

// practice problems for each lesson: the ones a concept lists itself, then every other problem
// goes to the main lesson of its topic, so each problem appears exactly once
function coursePractice() {
  if (CPRAC) return CPRAC;
  CPRAC = {};
  const taken = new Set(), put = (cid, p) => { taken.add(p.id); (CPRAC[cid] = CPRAC[cid] || []).push(p); };
  for (const { c } of courseLessons()) for (const id of (c.rel || {}).p || []) if (PBI[id] && !taken.has(id)) put(c.id, PBI[id]);
  for (const p of sortedPB) if (!taken.has(p.id)) put((TPV[p.tp] || []).find(k => CI[k]) || "dsa.patterns", p);
  return CPRAC;
}
// the lesson that hosts a topic's guided lesson
const guideFor = cid => Object.keys(TPV).filter(tp => TPV[tp].find(k => CI[k]) === cid && typeof LESSONS !== "undefined" && LESSONS[tp] && TP[tp]);

const lessonDone = c => conStatus(c) >= 2;

function drawCourse() {
  const el = $("#course"), all = courseLessons(), prac = coursePractice();
  const done = all.filter(l => lessonDone(l.c)).length;
  el.innerHTML = `<header class="chero">
    <h1>Tech Interview Course</h1>
    <p class="lede">One course, in order. Start at the top and work your way down. Each lesson has a video, an explanation, code you can run, interview questions and practice problems. Press <b>Done</b> at the end of a lesson to move on to the next one.</p>
    <div class="cprog"><span id="cprog-t">${done} of ${all.length} lessons done</span>${pbar(done, all.length)}</div>
    <p class="acts"><a class="btn go" id="c-continue" href="#course-part-1">▶ Start the course</a></p>
    <details class="ctoc" ${done ? "" : "open"}><summary>Contents: ${COURSE.length} parts · ${COURSE.reduce((a, P) => a + P.ch.length, 0)} chapters · ${all.length} lessons · ${PB.length} practice problems</summary>
    <ol class="tocp">${COURSE.map(P => `<li><a href="#course-part-${P.pi + 1}"><b>Part ${P.pi + 1}</b> ${esc(P.p.n)}</a>
      <ol class="tocc">${P.ch.map(ch => `<li><a href="#course-ch-${ch.no}">${ch.no}. ${esc(ch.ch.n)}</a> <span class="small" data-chc="${ch.no}"></span></li>`).join("")}</ol></li>`).join("")}</ol></details>
  </header>
  ${COURSE.map(P => `<section class="cpart" id="course-part-${P.pi + 1}">
    <div class="parth"><span>Part ${P.pi + 1}</span><h2>${esc(P.p.n)}</h2><p>${esc(P.p.why)}</p></div>
    ${P.ch.map(ch => { const np = ch.ls.reduce((a, c) => a + (prac[c.id] || []).length, 0); return `<section class="chap" id="course-ch-${ch.no}">
      <div class="chaph"><span>Chapter ${ch.no}</span><h2>${esc(ch.ch.n)}</h2>${ch.ch.why ? `<p>${esc(ch.ch.why)}</p>` : ""}<p class="small">${ch.ls.length} lessons${np ? ` · ${np} practice problems` : ""}</p></div>
      ${ch.ls.map((c, i) => `<article class="lesson" id="course-L-${c.id}" data-c="${c.id}">
        <header class="lh"><span class="lnum">${ch.no}.${i + 1}</span><h3>${esc(c.n)}</h3><span class="ldone" aria-label="Done">✓</span></header>
        <div class="lb" data-lazy="1"></div></article>`).join("")}
    </section>`; }).join("")}
  </section>`).join("")}
  <footer class="cend"><h2>🎉 That's the whole course</h2><p>You've reached the end. Keep what you learned fresh: review the questions that are due in the <a href="#drill">Question drill</a>, and solve a problem a day in the <a href="#arena">Practice arena</a>.</p></footer>`;
  courseDrawn = true;
  if (courseIO) courseIO.disconnect();
  courseIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { courseIO.unobserve(e.target); fillLesson(e.target); } }), { rootMargin: "900px 0px 900px 0px" });
  $$(".lesson", el).forEach(a => courseIO.observe(a));
  if (courseAtIO) courseAtIO.disconnect();
  // remember the lesson being read, so the course reopens there
  courseAtIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && curView && curView.startsWith("course")) store.set("courseAt", e.target.dataset.c); }), { rootMargin: "-80px 0px -75% 0px" });
  $$(".lesson", el).forEach(a => courseAtIO.observe(a));
  el.addEventListener("click", e => { const a = e.target.closest(".lesson"); if (a) store.set("courseAt", a.dataset.c); });
  refreshCourse();
}

function fillLesson(art) {
  const c = CI[art.dataset.c], box = $(".lb", art); if (!c || !box || !box.dataset.lazy) return;
  delete box.dataset.lazy;
  const vids = videosOf(c), qs = conQs(c), probs = coursePractice()[c.id] || [], rel = c.rel || {};
  const des = (rel.lld || []).map(x => DES.find(z => z.id === x)).filter(Boolean), guides = guideFor(c.id);
  box.innerHTML = `<div class="pmeta">${lvBadge(c.lv)}${c.pr ? pill(c.pr) : ""}<span class="small">${esc(DI[c.d].n)}</span></div>
  ${vids.length ? `<h4>🎬 Watch</h4><div class="vids">${vids.map((v, k) => vidCard(v, k ? null : c.id)).join("")}</div>` : ""}
  ${c.eli5 && SET.eli5 !== false ? `<div class="eli5"><b>Like you're 5</b>${c.eli5}</div>` : ""}
  ${c.body ? `<h4>📖 Learn</h4><div class="cbody">${c.body}</div>` : ""}
  ${c.keys ? `<div class="call tip"><b>Remember:</b><ul>${c.keys.map(k => `<li>${k}</li>`).join("")}</ul></div>` : ""}
  ${c.steps ? `<h4>🪜 Step by step</h4><ol class="csteps">${c.steps.map(([t, h], k) => `<li><details ${k === 0 ? "open" : ""}><summary><b>${esc(t)}</b></summary><div>${h}</div></details></li>`).join("")}</ol>` : ""}
  ${c.code ? `<h4>▶️ Try it (runs in your browser)</h4><div class="scratch" data-scratch="con-${c.id}" data-seed="con:${c.id}"></div>` : ""}
  ${qs.length ? `<h4>❓ Check yourself <span class="small">(${qs.length} interview question${qs.length > 1 ? "s" : ""})</span></h4>
   <p class="meta">Answer each one out loud before you reveal it, then rate yourself. Hard ones come back for review sooner.</p>
   <div class="iqs">${qs.map(qCard).join("")}</div>` : ""}
  ${guides.length || probs.length || des.length ? `<h4>🛠️ Practise</h4>
   ${guides.map(tp => `<p><a class="btn" href="#t-${tp}">📖 Guided lesson: ${esc(TP[tp].n)}</a> <span class="small">step-by-step exercises for this pattern</span></p>`).join("")}
   ${probs.length ? probList(probs) : ""}
   ${des.length ? `<p class="small">Design it yourself:</p><ul class="lprobs">${des.map(z => `<li>${done["d-" + z.id] ? "✅" : "▫️"} <a href="#d-${z.id}">${esc(z.t)}</a></li>`).join("")}</ul>` : ""}` : ""}
  <div class="lfoot"><button type="button" class="go" data-done>✓ Done, next lesson</button><a class="small" href="#c-${c.id}/explain">Practise this lesson with AI ↗</a></div>`;
  if (c.code) { C["con:" + c.id] = c.code; $$("[data-scratch]", box).forEach(scratch); }
  $$("pre[data-c]", box).forEach(p => codeBlock(p, C[p.dataset.c] || "", "py"));
  $$("pre:not([data-c]) > code.py", box).forEach(x => { x.innerHTML = hl(x.textContent, "py"); });
  wireQCards(box);
  $("[data-done]", box).addEventListener("click", () => {
    setStatus(c.id, Math.max(2, (cst[c.id] || {}).s || 0));
    refreshCourse(); drawNav(curView);
    const next = art.nextElementSibling && art.nextElementSibling.classList.contains("lesson") ? art.nextElementSibling
      : $$(".lesson", $("#course"))[$$(".lesson", $("#course")).indexOf(art) + 1];
    if (next) { store.set("courseAt", next.dataset.c); fillLesson(next); next.scrollIntoView({ behavior: "smooth", block: "start" }); }
    else $(".cend").scrollIntoView({ behavior: "smooth" });
  });
}

// must-do problems first and visible; the rest folded away, so a lesson stays finishable
function probList(probs) {
  const li = p => `<li>${solved[p.id] ? "✅" : "▫️"} <a href="#solve-${p.id}">${esc(p.t)}</a> <span class="df ${p.d}">${DFN[p.d]}</span></li>`;
  let core = probs.filter(p => p.pr === 1), more = probs.filter(p => p.pr !== 1);
  if (core.length < 3) { core = probs.slice(0, Math.min(probs.length, 6)); more = probs.slice(core.length); }
  return `<p class="small">Solve these before you press Done:</p><ul class="lprobs">${core.map(li).join("")}</ul>
   ${more.length ? `<details class="lmore"><summary>More practice (${more.length}, optional)</summary><ul class="lprobs">${more.map(li).join("")}</ul></details>` : ""}`;
}

// progress, ticks and the Continue button, without redrawing lessons
function refreshCourse() {
  if (!courseDrawn) return;
  const all = courseLessons(), done = all.filter(l => lessonDone(l.c)).length, next = all.find(l => !lessonDone(l.c));
  $("#cprog-t").textContent = `${done} of ${all.length} lessons done`;
  const bar = $(".cprog .pbar span"); if (bar) bar.style.width = (all.length ? done / all.length * 100 : 0) + "%";
  const cont = $("#c-continue");
  if (next) { cont.href = done ? "#course-L-" + next.c.id : "#course-part-1"; cont.textContent = done ? `▶ Continue: ${next.num} ${next.c.n}` : "▶ Start the course"; }
  else { cont.href = "#course"; cont.textContent = "🎉 Course complete"; }
  for (const l of all) { const a = document.getElementById("course-L-" + l.c.id); if (a) a.classList.toggle("done", lessonDone(l.c)); }
  for (const P of COURSE) for (const ch of P.ch) { const s = $(`[data-chc="${ch.no}"]`); if (s) { const d = ch.ls.filter(lessonDone).length; s.textContent = d === ch.ls.length ? "✓" : d ? `${d}/${ch.ls.length}` : ""; } }
}

function courseGo(id) {
  if (!courseDrawn) drawCourse();
  const el = document.getElementById(id); if (!el) return;
  if (el.classList.contains("lesson")) fillLesson(el);
  setTimeout(() => el.scrollIntoView({ block: "start" }), 30);
}

function courseBoot() {
  $("#course")._onShow = () => {
    if (!courseDrawn) drawCourse(); else refreshCourse();
    if (location.hash === "" || location.hash === "#course") {
      const at = store.get("courseAt"); if (at && CI[at]) courseGo("course-L-" + at);
    }
  };
  XROUTES.push({ pre: "course-", sec: "course", ok: id => /^(part-\d+|ch-\d+|L-.+)$/.test(id), open: id => courseGo("course-" + id) });
}
