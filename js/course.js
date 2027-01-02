// The course: parts → chapters → lessons, in order (syllabus in content/atlas/path.js).
// Pages: #course (the outline), #ch-<name> (one chapter and its lessons; #ch-<number> leads there too), #c-<concept id> (one lesson,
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
    return { ch, no: ++chapterNo, at: ch.at, ls };
  }) }));
  const left = CONS.filter(c => !seen.has(c.id));   // a concept no chapter selects still gets taught
  if (left.length) COURSE[COURSE.length - 1].ch.push({ ch: { n: "More topics", why: "" }, no: ++chapterNo, at: "more", ls: left });
  return COURSE;
}
const partFam = P => ICF["d-" + P.p.ch[0].sel[0].split(":")[0]] || "";   // the colour of a part, when icons are coloured: that of its first subject
const courseChapters = () => courseTree().flatMap(P => P.ch.map(ch => Object.assign(ch, { P })));
const courseLessons = () => courseTree().flatMap(P => P.ch.flatMap(ch => ch.ls.map((c, i) => ({ c, P, ch, num: ch.no + "." + (i + 1) }))));
// A chapter by its name in an address ("python"), or by its number now. Every link has the name: it stays right when a chapter moves.
const chAt = x => courseChapters().find(ch => ch.at === x || ch.no === +x);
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
// ---------- when is a chapter finished? Two things: every lesson done, and its checkpoint passed ----------
// The checkpoint mixes problems from the whole chapter, to solve without the lesson open. Doing it after the lessons
// is what shows the chapter stuck. s: 0 not started · 1 in progress · 2 finished. cp: true (passed), false (not yet),
// null (the chapter has too few problems for a checkpoint). p: how full to draw it (never 100% before it's finished).
let CHST = new Map(); const CPLIST = {};
store.onSet(() => { CHST = new Map(); });
const cpKey = ch => ch.ch.cp || chKey(ch);   // what its checkpoint is saved under (cp in content/atlas/path.js): the number on the page changes when a chapter moves
const cpList = ch => CPLIST[ch.no] || (CPLIST[ch.no] = cpProbs(ch));
const cpNeed = ps => Math.ceil(ps.length * 5 / 6);
function cpPassed(ch) {
  const st = cpState(ch); if (st.pass) return true; if (!st.start) return false;
  const ps = cpList(ch), at = store.get("solvedAt", {});
  return ps.filter(p => (at[p.id] || 0) >= st.start).length >= cpNeed(ps);
}
function chState(ch) {
  let x = CHST.get(ch.no); if (x) return x;
  const M = progMap(ch.ls), d = ch.ls.filter(c => M.get(c.id).s >= 2).length, f = avgF(ch.ls, M), all = d === ch.ls.length, cp = cpList(ch).length >= 3 ? cpPassed(ch) : null, done = all && cp !== false;
  x = { d, n: ch.ls.length, f, all, cp, done, s: done ? 2 : f > 0 || cp ? 1 : 0, p: done ? 1 : Math.min(f, .95) };
  CHST.set(ch.no, x); return x;
}
// the button to the next chapter names what is left there: to start it, to go on with it, or only to look
const toChapter = (ch, s = chState(ch).s) => `<a class="btn go" href="#ch-${ch.at}">${s > 1 ? "Go to" : s ? "Continue with" : "Start"} Chapter ${ch.no}: ${esc(ch.ch.n)} ${Ic("fwd")}</a>`;
// what the marks mean, in one line: the same four marks are used in the menu, the course, chapters and the tracker
const markKeyHTML = more => `<p class="markkey small">${[0, 1, 2, 3].map(s => `<span${s === 3 ? ' title="Done, plus the level 4 problems and every question right"' : ""}>${eyeDot(s)} ${STN[s]}</span>`).join("")}${more || ""}</p>`;
const nextLesson = () => pathLessons().find(l => !lessonDone(l.c));
const unbegun = l => l === pathLessons()[0] && !progOf(l.c).S.f;   // the way begins with it: to "continue" there would be wrong, whatever was done further on
// ---------- your path: the chapters you want to do, in your order (edited in js/mypath.js) ----------
// Saved as mypath: { c: [chapter keys] }. A key is what the chapter teaches (its `sel`), not its number, which changes when a chapter is added.
// Nothing saved, or nothing in it that still exists: the whole course in its own order. Today, Continue and "next" follow the path; every lesson stays open.
const chKey = ch => (ch.ch.sel || ["more"]).join(",");
let MYP = null, MYPK = null;
// A chapter that now teaches something else than when it was chosen has another key: then the chapter with most of the lessons the old key names
function movedTo(key, all) {
  const S = String(key).split(",").map(x => /^([a-z]+)(?::(\d)-(\d))?$/.exec(x)).filter(Boolean), n = ch => ch.ls.filter(c => S.some(([, d, a = 0, b = 9]) => c.d === d && c.lv >= a && c.lv <= b)).length;
  let to = null, most = 0; for (const ch of all) { const k = n(ch); if (k > most) { most = k; to = ch; } } return to;
}
// the path was changed while a lesson or a passed checkpoint is open: its way on is drawn anew
let NAVK = "";
function freshNav() {
  myPath(); if (NAVK === MYPK) return; NAVK = MYPK;
  const id = (curView || "").split("/")[0], c = id.startsWith("c-") && CI[id.slice(2)], nav = $("#concept .cnav");
  if (c && nav) nav.innerHTML = lessonNav(c); else if (id.startsWith("cp-") && cpState(chAt(id.slice(3))).pass) openCheckpoint(id.slice(3), 1);
}
function myPath() {
  const want = store.get("mypath", {}).c, k = Array.isArray(want) ? want.join("|") : "";
  if (MYP && MYPK === k) return MYP;
  const all = courseChapters(), by = new Map(all.map(ch => [chKey(ch), ch])), L = Array.isArray(want) ? [...new Set(want)].map(x => by.get(x) || movedTo(x, all)).filter((x, i, a) => x && a.indexOf(x) === i) : [];
  const own = L.length > 0 && !(L.length === all.length && L.every((ch, i) => ch === all[i])), ch = own ? L : all;
  MYPK = k; return MYP = { own, ch, ls: ch.flatMap(c => c.ls.map(x => lessonInfo(x.id))) };
}
const pathLessons = () => myPath().ls;
// The neighbours of a lesson or a chapter: on your own path those of the path, anywhere else those of the course
function around(cid) { const P = myPath(), L = lessonInfo(cid), i = L && P.own ? P.ls.indexOf(L) : -1; return !L ? {} : i < 0 ? { prev: L.prev, next: L.next } : { prev: P.ls[i - 1], next: P.ls[i + 1] }; }
function aroundCh(ch) { const P = myPath().ch, L = P.includes(ch) ? P : courseChapters(), i = L.indexOf(ch); return { prev: L[i - 1], next: L[i + 1] }; }
const pathEnd = () => { const nl = nextLesson(); return myPath().own && nl ? `<a class="btn go" href="#c-${nl.c.id}">Back to your path: ${nl.num} ${esc(nl.c.n)} ${Ic("fwd")}</a>` : pathLast(); };   // from a chapter beside the path
const pathLast = () => myPath().own ? `<a class="btn go" href="#home">${Ic("flag")} The end of your path: today's list</a>` : `<a class="btn go" href="#course">${Ic("flag")} Course complete</a>`;
// The chapter you're in: the one with the next lesson, or else the first that only needs its checkpoint
const pathNow = () => { const nl = nextLesson(); return nl ? nl.ch : myPath().ch.find(ch => !chState(ch).done); };
// The path as one small line: a stop for each chapter, and a word about where you are. On Today, in the menu, or nowhere (Settings → Layout)
const lineOn = where => SET.line === where || SET.line === "both";
function pathLine(where) {
  const P = myPath(), now = pathNow(), n = P.ch.length, d = P.ch.filter(ch => chState(ch).done).length, i = P.ch.indexOf(now), X = now && chState(now), nx = P.ch.slice(i + 1).find(ch => !chState(ch).done);
  const side = where === "side", H = side ? "span" : "h2";
  return `<section class="pline${side ? " inmenu" : ""}" aria-labelledby="pl-${where}"><div class="plhd"><${H} id="pl-${where}">${P.own ? "Your path" : "The whole course"}</${H}><span class="small">${d} of ${n}<span class="wd"> chapter${n === 1 ? "" : "s"} done</span></span><button type="button" class="plb" data-path-edit aria-label="${P.own || d || side ? "Edit your path" : "Make it yours: edit your path"}">${Ic("write")}<span>${P.own || d ? "Edit" : "Make it yours"}</span></button></div>
  <div class="pls${n > 16 ? " many" : ""}" role="img" aria-label="${d} of ${n} chapters done${now ? `. You are at chapter ${i + 1} on the line, ${esc(now.ch.n)}` : ""}">${P.ch.map(ch => { const x = chState(ch); return `<i class="${x.done ? "ok" : x.s ? "part" : ""}${ch === now ? " now" : ""}" title="${esc(ch.ch.n)}${x.done ? ": finished" : x.d ? `: ${x.d} of ${x.n} lessons` : ""}"></i>`; }).join("")}</div>
  <p class="plw">${now ? `<a href="#ch-${now.at}"><b>${esc(now.ch.n)}</b></a> <span class="small">· ${X.all ? "checkpoint left" : `${X.d} of ${X.n} lessons`}${nx && !side ? `, then ${esc(nx.ch.n)}` : ""}</span>` : `<b>Every chapter on ${P.own ? "your path" : "the path"} is finished</b>`}</p></section>`;
}
document.addEventListener("click", e => { const b = e.target.closest("[data-path-edit]"); if (b) { const s = $("#settings"); if (s && s.open) s.close(); if (typeof DRAWER !== "undefined" && DRAWER.which()) { DRAWER.close(); $("#sb-toggle").focus({ preventScroll: true }); } editPath(); } });

// The first chapter moved to the interview part in January 2027. Who had begun it by then reads once where it is now, in one line on the course page and on Today.
// Closed on one device it is closed on all of them (done). It also goes when its link was used, when the chapter is finished, and after a week.
function movedNote() {
  const ch = chAt("method"), K = "tic-device:moved", by = MOVE.old ? MOVE.t : Math.min(MOVE.t, Date.UTC(2027, 0, 4)); if (!ch || done.moved || chState(ch).done || !ch.ls.some(c => cst[c.id] && cst[c.id].o < by)) return "";   // a device that is new gets old progress by a sync
  let t = Date.now(); try { t = +localStorage.getItem(K) || t; localStorage.setItem(K, t); } catch (e) { /* then it stays until it's closed */ }
  return Date.now() - t > 7 * 864e5 ? "" : `<p class="mvd"><span>“${esc(ch.ch.n)}” is now Chapter ${ch.no}. Your progress there is kept. <a href="#ch-${ch.at}">Go to Chapter ${ch.no}</a></span><button type="button" class="icon" aria-label="Close this note">${Ic("close")}</button></p>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest(".mvd a,.mvd button"); if (!b) return; done.moved = true; store.set("done", done);
  if (b.localName === "button") { $$(".mvd").forEach(x => x.remove()); landOn($(".view.on h1")); }
});

// ---------- the outline ----------
// Progress for many lessons at once: each lesson's 4 steps worked out once per drawing.
// Worked out lessons are remembered until something is saved, as every page needs them (menu, course, tracker).
let PROGC = new Map();
store.onSet(() => { PROGC = new Map(); });
const progOf = c => { let x = PROGC.get(c.id); if (!x) { const S = lessonSteps(c); x = { S, s: conStatus(c, S) }; PROGC.set(c.id, x); } return x; };
function progMap(cs) { const m = new Map(); for (const c of cs) m.set(c.id, progOf(c)); return m; }
const pipsHTML = (cs, M) => `<span class="lpips" aria-hidden="true">${cs.map(c => { const x = M.get(c.id), f = x.S.f; return `<i class="pip s${x.s >= 2 ? x.s : f > 0 ? 1 : 0}" style="--f:${f.toFixed(2)}" title="${esc(c.n)}: ${x.s >= 2 ? STN[x.s] : p100(f) + "%"}"${pipG(c.id, x.s, f)}></i>`; }).join("")}</span>`;
const avgF = (cs, M) => cs.length ? cs.reduce((a, c) => a + M.get(c.id).S.f, 0) / cs.length : 0;
const SIGN = [".logo", ".ti"].map(s => document.querySelector(".brand " + s).outerHTML.replace(/<defs>.*?<\/defs>/s, ""));   // the logo and the name of the top bar, for the head of this page
function drawCourse() {
  const el = $("#course"), all = courseLessons(), M = progMap(all.map(l => l.c)), done = all.filter(l => M.get(l.c.id).s >= 2).length, nx = nextLesson() || all.find(l => M.get(l.c.id).s < 2);
  const f = avgF(all.map(l => l.c), M), chs = courseChapters(), chd = chs.filter(ch => chState(ch).done).length;
  const sv = typeof PB !== "undefined" ? PB.filter(p => solved[p.id]).length : 0;
  // one chapter is "where you are": the one with the next lesson, or else the first that only needs its checkpoint
  const now = nx ? nx.ch : chs.find(ch => !chState(ch).done);
  // the two ways on: the next lesson leads, and Today says what waits there. With nothing left to continue, Today leads
  const go = (h, i, t, x, main) => `<a class="btn cgo${main ? " go" : ""}" href="#${h}">${Ic(i)}<small>${t}<span class="vh">: </span></small><b>${x}</b></a>`, tw = todayWords(), due = tw !== "All done for today";
  const ways = nx ? [`c-${nx.c.id}`, "play", f > 0 ? unbegun(nx) ? "Start here" : "Continue" : nx.c === all[0].c ? "Start the course" : "Start your path", `${nx.num} ${esc(nx.c.n)}`] : now ? ["cp-" + now.at, "flag", "Continue", `Checkpoint of Chapter ${now.no}`] : 0;
  el.innerHTML = `<header class="chero cphero">
    <div class="cpt"><h1 class="tih">${SIGN[0]}<span class="vh">Tech Interview</span><span class="tiw">${SIGN[1]}</span></h1>
    <p class="lede">One course, in order: ${COURSE.length} parts, ${chs.length} chapters and ${all.length} lessons. Each lesson opens with a real problem, teaches it, and ends with you using it. Nothing is locked: start anywhere.</p></div>
    ${ringSVG(f, 184, "Course " + p100(f) + "% done", "course", "of the course")}
    <div class="cgos">${ways ? go(...ways, 1) : ""}${go("home", due ? "home" : "check", "Today", tw, !ways && due)}${ways ? "" : go("arena", "arena", "Practise", "Any problem you like", !due)}</div>
    <p class="cpstats">${now ? "" : `<b>${Ic("check")} Course complete</b>`}${f > 0 ? `<span><i>${done} of ${all.length} lessons done</i><u> · </u><i>${chd} of ${chs.length} chapters</i></span><span>${nf(sv)} problems solved</span>` : `<span>${nx.c === all[0].c ? "Never programmed before? That's fine: it begins with your very first line of Python." : "Your path, in your order. Every other lesson stays open."}</span>`}</p>
  </header>${movedNote()}
  <div class="ckey">${shapesHTML()}${markKeyHTML()}</div>
  ${COURSE.map(P => { const pcs = P.ch.flatMap(ch => ch.ls), pd = pcs.filter(c => M.get(c.id).s >= 2).length, cl = P.ch.filter(ch => !chState(ch).done).length, pf = Math.min(cl ? 99 : 100, p100(avgF(pcs, M))); return `<section class="cpart">
    <div class="parth"><span>Part ${P.pi + 1}</span><h2>${esc(P.p.n)}</h2><p>${esc(P.p.why)}</p></div>
    <div class="partprog"><span class="small"><b>${pf}%</b> · ${pd} of ${pcs.length} lessons done${cl && pd === pcs.length ? `, ${cl === 1 ? "a checkpoint" : cl + " checkpoints"} left` : ""}</span>${pbar(pf, 100, "part:" + P.pi)}</div>
    <div class="chcards">${P.ch.map(ch => { const X = chState(ch); return `<a class="chcard${X.done ? " done" : ch === now ? " now" : X.s ? " going" : ""}" href="#ch-${ch.at}"${ch === now ? ' aria-current="step"' : ""}>
      <span class="chtop"><span class="chno ${partFam(P)}"><span class="vh">Chapter </span>${ch.no}</span><b>${esc(ch.ch.n)}</b>${X.done ? `<span class="chbadge" data-mv="tick" data-g="cht:${ch.no}" data-v="1">${Ic("check")}<span class="vh"> Complete</span></span>` : ""}</span><span class="small chwhy">${esc(ch.ch.why || "")}</span>
      ${pipsHTML(ch.ls, M)}<span class="small chmeta"><span>${X.d} of ${ch.ls.length} lessons${X.d || !X.s ? "" : ` · ${p100(X.p)}%`}</span>${X.done || !X.s ? "" : X.all ? `<span class="chleft">Checkpoint left</span>` : X.cp ? `<span>Checkpoint passed</span>` : ""}</span></a>`; }).join("")}</div>
  </section>`; }).join("")}`;
  for (const ch of chs) if (!chState(ch).done) SHOWN.set("cht:" + ch.no, 0);   // so that its tick draws itself once it's finished
  grow(el);
}

// ---------- one chapter ----------
const segsHTML = S => `<span class="msegs" aria-hidden="true">${S.st.map(x => `<i class="${x.ok ? "ok" : ""}" style="--f:${x.f.toFixed(2)}" title="${x.n}: ${x.ok ? "done" : Math.round(x.f * 100) + "%"}"></i>`).join("")}</span>`;
function openChapter(no) {
  const ch = chAt(no), el = $("#chapter"); if (!ch) return;
  const prac = coursePractice(), np = ch.ls.reduce((a, c) => a + (prac[c.id] || []).length, 0), M = progMap(ch.ls);
  const X = chState(ch), ncp = cpList(ch).length;
  const nx = ch.ls.find(c => M.get(c.id).s < 2), d = X.d, f = X.p, { prev, next } = aroundCh(ch);
  if (nx && typeof PLAYER !== "undefined") PLAYER.load(nx.id).catch(() => {});   // ready before the lesson is opened
  const need = ncp ? cpNeed(cpList(ch)) : 0, part = nx && M.get(nx.id).S.f > 0, some = d || f > 0;
  // the facts of a lesson in a few quiet words. With a 1 behind it: only where there's room
  const facts = c => { const q = mcqOf(c).length, pn = (prac[c.id] || []).length; return [[LV[c.lv][0] + `<i class="hide-s"> ${LV[c.lv][1]}</i>`], [q + " question" + (q === 1 ? "" : "s"), 1], pn && [pn + " problem" + (pn === 1 ? "" : "s")], typeof NOVID !== "undefined" && NOVID[c.id] && ["a lecture", 1], typeof PLAYER !== "undefined" && PLAYER.progress(c.id).done && ["picture played"]].filter(Boolean).map(([t, h]) => `<span${h ? ' class="hide-s"' : ""}>${t}</span>`).join(" "); };
  el.innerHTML = `<p class="crumb"><a href="#course">Course</a>&nbsp;› Part ${ch.P.pi + 1}: ${esc(ch.P.p.n)}</p>
  <header class="cphero sm${!nx && !X.done ? " cpleft" : ""}"><div class="cpt"><h1><span class="chno ${partFam(ch.P)}">Chapter ${ch.no}</span> ${esc(ch.ch.n)}</h1>${ch.ch.why ? `<p class="lede">${esc(ch.ch.why)}</p>` : ""}</div>
   ${X.done ? "" : ringSVG(f, 132, "Chapter " + p100(f) + "% done", "ch:" + ch.no)}
   ${nx ? `<div class="cps"><p class="cpstats"><span><i>${d} of ${ch.ls.length} lessons done</i>${np ? `<u> · </u><i>${np} practice problems</i>` : ""}<u> · </u><i>a video in each lesson</i></span>${X.cp === null ? "" : `<span>To finish the chapter: every lesson${X.cp ? ", as the checkpoint is passed" : ", then the checkpoint"}</span>`}</p>
    <a class="btn go" href="#c-${nx.id}">${Ic("play")} ${some ? "Continue: " + esc(nx.n) : "Start this chapter"}</a></div>`
    : !X.done ? `<div class="cps"><p class="cpstats"><b>All ${ch.ls.length} lessons done. One thing left: the checkpoint</b><span>${ncp} problems mixed from the whole chapter, without the lessons open. Pass ${need} of ${ncp} and the chapter is finished.</span></p>
    <a class="btn go" href="#cp-${ch.at}">${Ic("flag")} ${cpState(ch).start ? "Continue the checkpoint" : "Take the checkpoint"}</a></div>` : ""}</header>
  ${X.done ? `<div class="donecard chdone"><div class="dctop"><span class="dcbig" aria-hidden="true">${Ic("party")}</span><div><p class="dctag">Chapter ${ch.no} complete</p><h2>${esc(ch.ch.n)}</h2><p class="small">All ${ch.ls.length} lessons done${X.cp ? ", and the checkpoint passed" : ""}.</p></div></div>
    <div class="dcpips" aria-hidden="true">${ch.ls.map(c => `<span class="dcpip${M.get(c.id).s === 3 ? " m" : ""}">${Ic(M.get(c.id).s === 3 ? "star" : "check")}</span>`).join("")}</div>
    <p class="acts">${next ? toChapter(next) : pathEnd()}</p></div>` : ""}
  <ol class="llist">${ch.ls.map((c, i) => { const x = M.get(c.id), on = c === nx; return `<li><a class="lrow${x.s >= 2 ? " done" : on ? " now" : x.S.f > 0 ? " going" : ""}" href="#c-${c.id}"${on ? ' aria-current="step"' : ""}>
    <span class="lnum">${ch.no}.${i + 1}</span><span class="lt"><b>${oneWord(esc(c.n))}</b><span class="small lfacts">${facts(c)}</span></span>${segsHTML(x.S)}<span class="lrst">${(x.s >= 2 ? eyeDot : stDot)(x.s, x.S.f, c.id)}<span class="lrlab">${x.s >= 2 ? STN[x.s] : on ? `${part ? "Continue" : "Next"} ${Ic("fwd")}` : x.S.f > 0 ? p100(x.S.f) + "%" : ""}</span></span></a></li>`; }).join("")}
   ${ncp >= 3 ? `<li><a class="cpcard${X.cp ? " done" : X.all ? " now" : ""}" href="#cp-${ch.at}"><span class="ltile">${Ic("flag")}</span><span class="lt"><b>Chapter checkpoint</b><span class="small">${ncp} problems mixed from across this chapter, in no particular order, so you have to recognise which idea each one needs. Pass ${need} of ${ncp}: with that and every lesson done, the chapter is finished.</span></span><span class="lrst">${stDot(X.cp ? 2 : cpState(ch).start ? 1 : 0)}<span class="lrlab">${X.cp ? "Passed" : cpState(ch).start ? "Continue" : X.all ? `Next ${Ic("fwd")}` : "Last step"}</span></span></a></li>` : ""}</ol>
  ${markKeyHTML(`<span class="mk4"><span class="msegs" aria-hidden="true"><i></i><i></i><i></i><i></i></span> Learn, practise, test, summary</span>`)}
  <div class="cnav">${prev ? `<a class="btn" href="#ch-${prev.at}">${Ic("back")}<span><small><span class="vh">Previous: </span>Chapter ${prev.no}</small>${esc(prev.ch.n)}</span></a>` : "<span></span>"}${next ? `<a class="btn" href="#ch-${next.at}"><span><small><span class="vh">Next: </span>Chapter ${next.no}</small>${esc(next.ch.n)}</span>${Ic("fwd")}</a>` : `<a class="btn" href="#course"><span>Back to the course</span>${Ic("fwd")}</a>`}</div>`;
  grow(el);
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
  let seed = (ch.ch.cp || ch.no) * 9301 + 49297; const rnd = () => (seed = (seed * 233280 + 1) % 2147483647) / 2147483647;
  return pick.map(p => [rnd(), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
const cpState = ch => store.get("cp", {})[cpKey(ch)] || {};
function openCheckpoint(no, again) {
  const ch = chAt(no), el = $("#chapter"); if (!ch) return;
  const all = store.get("cp", {}), key = cpKey(ch), st = all[key] || {}, ps = cpProbs(ch), at = store.get("solvedAt", {});
  const done = p => st.start && (at[p.id] || 0) >= st.start;
  const nd = ps.filter(done).length, need = cpNeed(ps), passed = !!st.pass || (st.start && nd >= need), fresh = passed && !st.pass;
  if (fresh) { st.pass = Date.now(); all[key] = st; store.set("cp", all); }   // passed stays passed, also after "Start over"
  const mins = st.start ? Math.round((Date.now() - st.start) / 60000) : 0, ago = mins < 120 ? mins + " min" : mins < 2880 ? Math.round(mins / 60) + " h" : Math.round(mins / 1440) + " days";
  const open = ch.ls.filter(c => !lessonDone(c)), { next } = aroundCh(ch), nxp = st.start && ps.findIndex(p => !done(p)), go = (h, t, i = "play") => `<a class="btn go" href="${h}">${Ic(i)} ${t}</a>`;
  // the rule as leaves: one for each problem, filled for each one solved. The ones behind the gap are to spare
  const rule = `<div class="cprule" role="img" aria-label="${st.start ? `${nd} of ${ps.length} solved` : `${ps.length} problems`}, ${need} are enough to pass">${ps.map((p, i) => `<i${i === need ? ' class="spare"' : ""} data-mv="leaf" data-g="cp:${no}:${i}" data-v="${i < nd ? 1 : 0}">${i < nd ? "<b></b>" : ""}</i>`).join("")}</div>`;
  el.innerHTML = `<p class="crumb"><a href="#course">Course</a>&nbsp;› <a href="#ch-${ch.at}">Chapter ${ch.no}: ${esc(ch.ch.n)}</a>&nbsp;› Checkpoint</p>
  <header class="cphero sm cpp"><div class="cpt"><h1><span class="chno ${partFam(ch.P)}">Chapter ${ch.no}</span> Checkpoint: ${esc(ch.ch.n)}</h1>
   <p class="lede">${ps.length} problems from across the chapter, mixed up, to solve without the lessons open.${passed ? "" : " Deciding which idea a problem needs is the skill an interview tests, and getting it back out of your head is what makes it stay."}</p></div>
   ${dayMark(!open.length, passed, again, `The chapter's lessons: ${open.length ? open.length + " to go" : "all done"}. Its checkpoint: ${passed ? "passed" : "not passed yet"}.`)}
   <div class="cps">${rule}<p class="cpstats">${passed ? `<b>Passed. ${open.length ? "You know this chapter's ideas." : `Chapter ${ch.no} is finished.`}</b><span>${nd < need ? `You're going through it again: ${nd} of ${ps.length} solved. ` : ""}${open.length ? `Lessons count as done once you've done everything in them: ${open.length} to go.` : "Every lesson in it is done too."}</span>`
    : st.start ? `<b>${nd ? `${nd} of ${ps.length} solved, ${need - nd} more to pass` : `Solve ${need} of ${ps.length} to pass`}</b><span>${mins ? `You started ${ago} ago. ` : ""}Problems you solved before the checkpoint don't count: solve them again here.</span>`
    : `<b>Solve ${need} of ${ps.length} to pass</b><span>Aim for about ${ps.length * 15} minutes. The chapter is finished when every lesson is done and this is passed.</span>`}</p>
    ${passed ? open.length ? go("#c-" + open[0].id, "Continue: " + esc(open[0].n)) : next ? toChapter(next) : pathEnd() : !st.start ? "" : nxp < 0 ? "" : go("#solve-" + ps[nxp].id, `${nd ? "Continue with" : "Begin with"} problem ${nxp + 1}`)}${st.start ? "" : `<button type="button"${passed ? "" : ' class="go"'} id="cp-start">${Ic("play")} ${passed ? "Take it again" : "Start the checkpoint"}</button>`}</div></header>
  ${st.start ? "" : `<p class="small cphid">The problems stay hidden until you start.</p>`}
  <ol class="ladder">${ps.map((p, i) => `<li class="${done(p) ? "ok" : st.start ? "" : "hid"}"><span class="ldno"><span class="vh">Problem </span>${i + 1}</span>${st.start ? `<a href="#solve-${p.id}">${esc(p.t)}</a>` : `<span class="lhid" style="--w:${[46, 34, 55, 40, 62, 37][i % 6]}%"><span class="vh">Hidden until you start</span></span>`}<span class="df ${p.d}">${DFN[p.d]}</span>${st.start ? stDot(done(p) ? 2 : 0) : ""}</li>`).join("")}</ol>
  ${st.start ? `<p class="small cpre"><button type="button" id="cp-reset">${Ic("repeat")} Start over</button><span>${passed ? "The chapter keeps its pass." : "The count begins again at zero."}</span></p>` : ""}
  <div class="cnav"><a class="btn" href="#ch-${ch.at}">${Ic("back")}<span>Back to the chapter</span></a><span></span></div>`;
  // both begin the count now, in what is saved now: a sync may have brought a pass since the page was drawn.
  // The pressed button is drawn anew: the focus goes on to the first problem, or stays on "Start over"
  for (const [id, to] of [["#cp-start", ".cps .go"], ["#cp-reset", "#cp-reset"]]) { const b = $(id, el); if (b) b.addEventListener("click", () => { const now = store.get("cp", {}); now[key] = { start: Date.now(), pass: (now[key] || {}).pass }; store.set("cp", now); openCheckpoint(no, 1); const f = $(to, el); if (f) f.focus({ preventScroll: true }); }); }
  if (fresh) setTimeout(() => Motion.burst($(".daymark", el)), 700);
  grow(el);
}

function courseBoot() {
  $("#course")._onShow = drawCourse;
  XROUTES.push({ pre: "ch-", sec: "chapter", ok: id => !!chAt(id), open: id => openChapter(id) });
  XROUTES.push({ pre: "cp-", sec: "chapter", ok: id => !!chAt(id), open: id => openCheckpoint(id) });
}
