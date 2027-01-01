// Guided lessons: from the plain idea to expert, one staircase per topic.
// A lesson file (content/learn/<topic>.js) calls LESSON({id, steps:[...]}). It is fetched when its page opens for the first time:
// until then LESSONS only says that there is one, and where.
// Step types: level, story, problem, try, ask, idea, viz, code, check, practice, expert, recap, next, html.
// Rendering needs helpers from js/app.js ($, esc, hl, C, scratch, mountQuiz, PBI, solved...), so it runs from buildTopics().
const LESSONS = Object.fromEntries("warm arrays strings two window stack".split(" ").map(id => [id, { src: `content/learn/${id}.js` }]));
function LESSON(l) { LESSONS[l.id] = l; }

const KIND = {
  fill: [Ic("fill"), "Fill the blanks"], bug: [Ic("bug"), "Fix the bug"], trace: [Ic("read"), "Predict"], build: [Ic("blocks"), "Build it"],
};
const kindBadge = p => { const k = KIND[p.kind]; return k ? `<span class="kind k-${p.kind}">${k[0]} ${k[1]}</span>` : ""; };
// its name in a list that shows the kind beside it: "(fill the blanks)" isn't said twice
const listName = p => p.kind ? p.t.replace(/ \((fill the blanks|fix the bugs)\)$/, "") : p.t;
const LVNAME = { 1: "Learn the tool", 2: "Use it", 3: "Combine it", 4: "Master it" };

const Lx = {
  levels(L) { return L.steps.filter(s => s.type === "level"); },
  // Every problem's practice level, 1 to 4 (for the arena filter).
  tagLevels() {
    const at = {}; if (typeof LEVELS !== "undefined") for (const k in LEVELS) LEVELS[k].forEach((L, t) => L.forEach(x => { at[x.k] = t + 1; }));
    for (const p of PB) p.lv = at[p.id] || { E: 1, M: 2, H: 4 }[p.d] || 2;
  },
  practiceIds(L) { return L.steps.filter(s => s.type === "practice").flatMap(s => s.ids || []); },
  levelOf(L, step) { let lv = null; for (const s of L.steps) { if (s.type === "level") lv = s; if (s === step) return lv; } return lv; },
};

// One level is one sheet: only the level you're at is shown, and the line of steps above it leads to the others.
// Quick review shows the practice and the recap of every level instead (css: html.lesson-quick).
function lessonHTML(t, L) {
  let n = 0, html = "", lv = null;
  // the rest of this topic's problems live in one ordered list on the host lesson's page
  const steps = L.steps, lvs = Lx.levels(L), lastP = steps.filter(s => s.type === "practice").pop();
  const lvName = lv => LVNAME[lv], short = s => esc(s.short || s.t);
  const end = () => { const nx = lvs[lvs.indexOf(lv) + 1]; return (nx ? `<div class="lvend"><span class="lvst"></span><a class="btn" href="#t-${t.id}" data-goto="${nx.n}"><span>Next: ${short(nx)}</span>${Ic("fwd")}</a></div>` : "") + "</section>"; };
  for (const s of steps) {
    n++;
    const key = `${t.id}-${n}`;
    // a heading for a screen reader, but not for the page's contents: the line of steps is this page's contents
    const head = (ic, def, more = "") => `<div class="lhead" role="heading" aria-level="3"><span class="nleaf">${ic}</span><span>${s.t || def}</span>${more}</div>`;
    const name = def => (s.t || def).replace(/<[^>]*>/g, "").replace(/"/g, "&quot;");   // the same words, for the editor's spoken name
    switch (s.type) {
      case "level":
        html += (lv ? end() : "") + `<section class="lvl" data-lv="${s.n}"><div class="lstep llevel" id="lv-${t.id}-${s.n}" data-level="${s.n}"><span class="lvn">Level ${s.n}</span><h2>${s.t}</h2>${s.sub ? `<p class="lede">${s.sub}</p>` : ""}</div>`; lv = s;
        break;
      case "story":
        html += `<div class="lstep eli5 lstory">${head(Ic("idea"), "The idea")}${s.html}</div>`;
        break;
      case "problem":
        html += `<div class="lstep lproblem">${head(Ic("blocks"), "The problem")}${s.html}</div>`;
        break;
      case "idea":
        html += `<div class="lstep lidea">${head(Ic("idea"), "The new idea")}${s.html}</div>`;
        break;
      case "expert":
        html += `<div class="lstep lexpert">${head(Ic("brain"), "Expert level")}${s.html}</div>`;
        break;
      case "html":
        html += `<div class="lstep">${s.html}</div>`;
        break;
      case "try": {
        C["try-" + key] = s.code;
        html += `<div class="lstep ltry">${head(Ic("slow"), "Try the obvious way first")}${s.html || ""}<div class="scratch" data-name="${name("Try the obvious way first")}" data-scratch="try-${key}" data-seed="try-${key}" data-lang="${s.lang || "py"}"></div>${s.after || ""}</div>`;
        break;
      }
      case "ask":
        html += `<div class="lstep lask">${head(Ic("think"), "Ask yourself")}<p class="askq">${s.q}</p>${s.hint ? `<p class="small">Hint: ${s.hint}</p>` : ""}<button type="button" class="askbtn" data-ask>I've thought about it. Show me ${Ic("eye")}</button><div class="askans reveal-body" hidden>${s.a}</div></div>`;
        break;
      case "viz":
        html += `<div class="lstep lviz">${head(Ic("film"), "Watch it step by step")}${s.html || ""}<div class="viz" data-viz="${key}" role="group" aria-label="${name("Watch it step by step")}. The arrow keys go from step to step."></div></div>`;
        VIZDATA[key] = s;
        break;
      case "code": {
        C["code-" + key] = s.code;
        const notes = s.notes ? `<ol class="cnotes">${s.notes.map(x => `<li>${x}</li>`).join("")}</ol>` : "";
        html += `<div class="lstep lcode">${head(Ic("tool"), "Build it")}${s.html || ""}<pre data-c="code-${key}" data-lang="${s.lang || "py"}"></pre>${notes}${s.after || ""}${s.tryit === false ? "" : `<details class="tryit fd"><summary>Try it: change the code and run it</summary><div class="scratch" data-name="${name("Build it")}" data-lazy="1" data-scratch="code-${key}" data-seed="code-${key}" data-lang="${s.lang || "py"}"></div></details>`}</div>`;
        break;
      }
      case "check":
        if (s.qs) QZ["L-" + key] = s.qs;
        html += `<div class="lstep lcheck">${head(Ic("done"), "Check yourself")}${s.html || ""}<div class="quiz" data-quiz="${s.quiz || "L-" + key}"></div></div>`;
        break;
      case "practice":
        html += `<div class="lstep lpractice ${s.extra ? "extra" : ""}" data-pset="${key}" data-ids="${(s.ids || []).join(",")}">${head(s.extra ? Ic("box") : Ic("practice"), lvName(s.lv), `<span class="pscount"></span>`)}${s.html ? `<p>${s.html}</p>` : ""}<div class="pslist"></div></div>${s === lastP ? `<div class="lfin" hidden></div>` : ""}`;
        break;
      case "recap":
        html += `<div class="lstep lrecap">${head(Ic("bookmark"), "Recap card")}
          <div class="trig"><b>${Ic("target")} When you see:</b> ${t.trig}</div>
          <h3>Key ideas</h3><ul>${t.ideas.map(i => `<li>${i}</li>`).join("")}</ul>
          <h3>Template to remember</h3><pre data-c="tpl-${t.id}" data-lang="${t.id === "js" ? "js" : "py"}"></pre>${s.html || ""}</div>`;
        break;
      case "next":   // the end of the lesson, with the box to tick and the way on
        html += `<div class="lstep lnext">${head(Ic("fwd"), "What can't this do?")}${s.html}<div data-done="t-${t.id}"${s.to ? ` data-next="${s.to}"` : ""}></div></div>`;
        break;
    }
  }
  const rail = `<nav class="lrail" aria-label="Lesson levels">${lvs.map(s => `<a href="#t-${t.id}" data-goto="${s.n}"><b>${s.n}</b><span>${short(s)}</span></a>`).join("")}</nav>`;
  return `<div class="lesson" data-lesson="${t.id}">${rail}${html}${end()}</div>`;
}

const VIZDATA = {};
function mountLesson(sec, t, L) {
  sec.addEventListener("click", e => {
    const b = e.target.closest("[data-ask]");   // ask yourself: the answer takes the button's place
    if (b) { const a = b.nextElementSibling; a.hidden = false; b.remove(); landOn(a, true); return; }
    const g = e.target.closest("[data-goto]");
    if (g) { e.preventDefault(); lvGo(sec, t, +g.dataset.goto); }
  });
  $$(".viz", sec).forEach(v => mountViz(v, VIZDATA[v.dataset.viz]));
  // runnable copies inside "Try it" only start when opened
  sec.addEventListener("toggle", e => { const d = e.target; if (d.open && d.matches("details.tryit")) { const sc = $("[data-lazy]", d); if (sc && !sc._m) { sc._m = true; scratch(sc); } } }, true);
  sec._onLessonShow = () => {
    drawPractice(sec, t);
    if (!$(".lvl.cur", sec)) { const at = store.get("lvat", {})[t.id], a = $$(".lrail a", sec); lvShow(sec, at ? at[0] : (a.find(x => x._f < 1) || a[0]).dataset.goto); }   // where you were, or the first level that isn't done
    if (sec.matches(".on")) backAt(sec);   // not when its text arrives after you've gone on: the mark belongs to the list you'll come back to
  };
}
function lvShow(sec, n) {
  $$(".lvl", sec).forEach(v => v.classList.toggle("cur", v.dataset.lv === String(n)));
  $$(".lrail a", sec).forEach(a => { const on = a.dataset.goto === String(n); a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current"); });
}
// Go to a level: it starts at the top of the page, and the place is kept: lvat = {topic: [the level you're at, the furthest you've been]}
function lvGo(sec, t, n) {
  const P = store.get("lvat", {}); P[t.id] = [n, Math.max(n, (P[t.id] || [0, 0])[1])]; store.set("lvat", P);
  lvShow(sec, n); drawPractice(sec, t);
  const v = $(".lvl.cur", sec), y = $(".lesson", sec).getBoundingClientRect().top - $("header.top").offsetHeight;
  if (y < 0) window.scrollBy({ top: y, behavior: "instant" });   // the line of steps sticks to the top: go back up to where it starts
  landOn($("h2", v)); Motion.enter(v);
}

function drawPractice(sec, t) {
  const idsOf = ps => ps.dataset.ids.split(",").filter(id => PBI[id]), sets = v => $$(".lpractice", v).flatMap(idsOf), won = ids => ids.filter(id => solved[id]).length;
  const all = sets(sec).length, ok = won(sets(sec)), up = (store.get("lvat", {})[t.id] || [0, 0])[1];
  $$(".lpractice", sec).forEach(ps => {
    const ids = idsOf(ps);
    $(".pscount", ps).innerHTML = `<b>${won(ids)}</b> of ${ids.length} solved`;
    $(".pslist", ps).innerHTML = ids.map(id => {
      const p = PBI[id], s = solved[id];
      return `<a class="pitem" href="#solve-${id}" data-open="${id}"><span class="smk${s ? " ok" : ""}">${s ? Ic("check") + '<span class="vh">Solved</span>' : ""}</span><span class="ptl"><span>${esc(listName(p))}</span>${kindBadge(p)}</span><span class="df ${p.d}">${DFN[p.d]}</span></a>`;
    }).join("");
  });
  // A level is done when its problems are solved. One without problems is done when you have gone past it.
  $$(".lvl", sec).forEach(v => {
    const lv = v.dataset.lv, a = $(`.lrail [data-goto="${lv}"]`, sec), ids = sets(v), left = ids.length - won(ids), f = ids.length ? 1 - left / ids.length : +(up > lv || ok > 0), d = f === 1, e = $(".lvend", v);
    $("b", a).innerHTML = d ? Ic("check", a._f < 1 ? "tickin" : "") : lv; a._f = f;
    a.classList.toggle("done", d); a.style.setProperty("--f", f); a.setAttribute("aria-label", `Level ${lv}: ${$("span", a).textContent}${d ? ", done" : ""}`);
    if (e) { $(".btn", e).classList.toggle("go", d || !ids.length); $(".lvst", e).innerHTML = !ids.length ? "" : d ? `${Ic("check")}Level ${lv} done` : `${left} problem${left === 1 ? "" : "s"} left in this level`; }
  });
  // the last problem of the lesson is solved: the leaves join, once, when you see it
  const fin = $(".lfin", sec), now = all > 0 && ok === all;
  if (now && fin.hidden) {
    const draw = m => { fin.innerHTML = Lgo(m, 56) + `<div><b>You've solved the whole lesson</b><span>All ${all} problems. The recap below is what to keep.</span></div>`; };
    draw("");
    if (sec._ok < all) { const io = new IntersectionObserver(L => { if (L.some(x => x.isIntersecting)) { io.disconnect(); draw("join"); Motion.burst(fin); } }, { threshold: .7 }); io.observe(fin); }
  }
  fin.hidden = !now; sec._ok = ok;
}

// ---------- step-by-step visualizer ----------
// A frame: {arr, ptr:{name:index}, hi:[i...], ok:[i...], dim:[i...], win:[l,r], map:{k:v}|[[k,v]], mapHi:key,
//           stack:[...], queue:[...], vars:{name:value}, note:"html"}
function mountViz(el, s) {
  if (!s) return;
  const F = s.frames;
  let i = 0, was = 0, timer = null, W = 0;
  el.innerHTML = `<div class="vstage"></div><div class="vnote" aria-live="polite"></div>
    <div class="vctl"><button type="button" class="icon" data-v="prev" aria-label="Back one step" title="Back one step">${Ic("back")}</button><button type="button" class="go" data-v="next">Next ${Ic("fwd")}</button><button type="button" class="icon" data-v="play"></button>
    <span class="vdots" aria-hidden="true">${"<i></i>".repeat(F.length)}</span><span class="vstep"></span><button type="button" class="lnk" data-v="first">Start over</button></div>`;
  const stage = $(".vstage", el), note = $(".vnote", el), cnt = $(".vstep", el), play = $('[data-v="play"]', el), dots = $$(".vdots i", el);
  const len = Math.max(...F.map(f => (f.arr || []).length), 1);
  const cell = s.cell || (len > 10 ? 38 : 48);
  stage.style.setProperty("--cw", cell + "px");
  const val = v => typeof v === "string" ? v : JSON.stringify(v);
  function draw() {
    const f = F[i], arr = f.arr || [], old = F[was];
    const cls = j => [(f.hi || []).includes(j) ? "hi" : "", (f.ok || []).includes(j) ? "ok" : "", (f.dim || []).includes(j) ? "dim" : "", (f.bad || []).includes(j) ? "bad" : ""].join(" ");
    let h = "";
    if (arr.length) {
      h += `<div class="varr" style="--n:${arr.length}">`;
      if (f.win) h += `<div class="vwin" style="left:calc(${f.win[0]} * var(--cw));width:calc(${f.win[1] - f.win[0] + 1} * var(--cw) + 3px)"></div>`;   // a cell is one pixel wider than its column: the frame stands one outside them at both ends
      h += arr.map((v, j) => `<div class="vcell ${cls(j)}"><span>${esc(val(v))}</span><small>${j}</small></div>`).join("");
      const ptrs = Object.entries(f.ptr || {});
      const stack = {};
      h += ptrs.map(([name, j]) => { const lvl = stack[j] = (stack[j] || 0) + 1; return `<div class="vptr${lvl > 1 ? " more" : ""}" data-n="${esc(name)}" style="left:calc(${j} * var(--cw));--lvl:${lvl - 1}"><i>▲</i>${esc(name)}</div>`; }).join("");
      h += `</div>`;
    }
    const side = [], box = (name, body) => side.push(`<div class="vbox"><b>${name}</b>${body}</div>`), none = `<div class="small">empty</div>`, pile = (L, c) => L.length ? L.map((v, k) => `<div class="vsi ${k === 0 ? "top" : ""}">${esc(val(v))}</div>`).join("") : none;
    if (f.vars) box("variables", Object.entries(f.vars).map(([k, v]) => `<div class="vvar"><code>${esc(k)}</code> = <span>${esc(val(v))}</span></div>`).join(""));
    if (f.map) {
      const ent = Array.isArray(f.map) ? f.map : Object.entries(f.map);
      box(esc(s.mapName || "dictionary"), ent.length ? ent.map(([k, v]) => `<div class="vkv ${String(k) === String(f.mapHi) ? "new" : ""}"><span>${esc(val(k))}</span>→<span>${esc(val(v))}</span></div>`).join("") : none);
    }
    if (f.stack) box(esc(s.stackName || "stack") + " (top ↑)", `<div class="vstack">${pile([...f.stack].reverse())}</div>`);
    if (f.queue) box("queue (front →)", `<div class="vqueue">${pile(f.queue)}</div>`);
    if (f.str != null) box(esc(s.strName || "result"), `<div class="vstr">${esc(f.str) || "&nbsp;"}</div>`);
    if (side.length) h += `<div class="vside">${side.join("")}</div>`;
    stage.innerHTML = h;
    // what moved since the last step glides to its new place
    if (was !== i && Motion.full()) {
      const go = (e, a) => e && e.animate(a, { duration: 380, easing: Motion.EASE });
      $$(".vptr", stage).forEach(e => { const a = (old.ptr || {})[e.dataset.n], b = f.ptr[e.dataset.n]; if (a != null && a !== b) go(e, [{ transform: `translateX(${(a - b) * cell}px)` }, { transform: "none" }]); });
      if (f.win && old.win && String(f.win) !== String(old.win)) go($(".vwin", stage), [{ transform: `translateX(${(old.win[0] - f.win[0]) * cell}px) scaleX(${((old.win[1] - old.win[0] + 1) * cell + 3) / ((f.win[1] - f.win[0] + 1) * cell + 3)})` }, { transform: "none" }]);
    }
    was = i;
    note.innerHTML = f.note || "";
    cnt.textContent = `Step ${i + 1} of ${F.length}`;
    dots.forEach((d, j) => d.className = j < i ? "ok" : j === i ? "on" : "");
    $('[data-v="prev"]', el).disabled = $('[data-v="first"]', el).disabled = i === 0;
    $('[data-v="next"]', el).disabled = i === F.length - 1;
  }
  const playing = on => { play.innerHTML = Ic(on ? "pause" : "play"); play.title = on ? "Pause" : "Play"; play.setAttribute("aria-label", play.title); };
  const stop = () => { clearInterval(timer); timer = null; playing(false); };
  // The picture and its sentence keep the height of the tallest step, so that Next stays under your finger.
  const fit = () => { const k = i; let a = 0, b = 0; stage.style.minHeight = note.style.minHeight = ""; for (i = 0; i < F.length; i++) { was = i; draw(); a = Math.max(a, stage.getBoundingClientRect().height); b = Math.max(b, note.getBoundingClientRect().height); } was = i = k; draw(); stage.style.minHeight = a + "px"; note.style.minHeight = b + "px"; };
  if ("ResizeObserver" in window) new ResizeObserver(([x]) => { const w = Math.round(x.contentRect.width); if (w && w !== W) { W = w; fit(); } }).observe(el);
  el.addEventListener("click", e => {
    const b = e.target.closest("[data-v]"); if (!b) return;
    const a = b.dataset.v;
    if (a === "play") {
      if (timer) return stop();
      if (i === F.length - 1) i = 0;
      playing(true);
      timer = setInterval(() => { if (i < F.length - 1 && el.offsetParent) { i++; draw(); } else stop(); }, s.speed || 1400);
      draw(); return;
    }
    stop();
    if (a === "next" && i < F.length - 1) i++;
    if (a === "prev" && i > 0) i--;
    if (a === "first") i = 0;
    draw();
    if (b.disabled) el.focus({ preventScroll: true });   // the first or last step: the arrow keys still work from here
  });
  el.tabIndex = 0;
  el.addEventListener("keydown", e => { if (e.key === "ArrowRight") { stop(); if (i < F.length - 1) { i++; draw(); } } if (e.key === "ArrowLeft") { stop(); if (i > 0) { i--; draw(); } } });
  playing(false); draw();
}
