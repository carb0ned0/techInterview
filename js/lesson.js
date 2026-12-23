// Guided lessons: from the plain idea to expert, one staircase per topic.
// A lesson file (content/learn/<topic>.js) calls LESSON({id, steps:[...]}).
// Step types: level, story, problem, try, ask, idea, viz, code, check, practice, expert, recap, next, html.
// Rendering needs helpers from js/app.js ($, esc, hl, C, scratch, mountQuiz, PBI, solved...), so it runs from buildTopics().
const LESSONS = {};
function LESSON(l) { LESSONS[l.id] = l; }

const KIND = {
  fill: [Ic("fill"), "Fill the blanks"], bug: [Ic("bug"), "Fix the bug"], trace: [Ic("read"), "Predict"], build: [Ic("blocks"), "Build it"],
};
const kindBadge = p => { const k = KIND[p.kind]; return (p.ser ? `<span class="kind k-build">${Ic("blocks")} Part ${p.pt}</span>` : "") + (k ? `<span class="kind k-${p.kind}">${k[0]} ${k[1]}</span>` : ""); };
const LVNAME = { 1: "Warm-up", 2: "Core", 3: "Challenge" };

const Lx = {
  levels(L) { return L.steps.filter(s => s.type === "level"); },
  // Problems listed in a lesson's practice sets get a practice level (for the arena filter).
  tagLevels() {
    for (const L of Object.values(LESSONS)) for (const s of L.steps)
      if (s.type === "practice") for (const id of s.ids || []) if (PBI[id] && !PBI[id].lv) PBI[id].lv = s.lv;
    for (const p of PB) if (!p.lv) p.lv = { E: 1, M: 2, H: 3 }[p.d] || 2;
  },
  practiceIds(L) { return L.steps.filter(s => s.type === "practice").flatMap(s => s.ids || []); },
  levelOf(L, step) { let lv = null; for (const s of L.steps) { if (s.type === "level") lv = s; if (s === step) return lv; } return lv; },
};

function lessonHTML(t, L) {
  let n = 0, html = "";
  // the rest of this topic's problems live in one ordered list on the host lesson's page
  const steps = L.steps;
  const host = typeof CI !== "undefined" && CI[(TPV[t.id] || []).find(k => CI[k])], T = host && host.lvn && host.lvn.length === 3 ? host.lvn : null;
  const lvName = lv => T ? T[lv - 1] : LVNAME[lv];
  for (const s of steps) {
    n++;
    const key = `${t.id}-${n}`;
    const head = (ic, def) => `<div class="lhead"><span class="lic">${ic}</span><span>${s.t || def}</span></div>`;
    switch (s.type) {
      case "level":
        html += `<div class="lstep llevel" id="lv-${t.id}-${s.n}" data-level="${s.n}"><span class="lvn">Level ${s.n}</span><h2>${s.t}</h2>${s.sub ? `<p class="lede">${s.sub}</p>` : ""}</div>`;
        break;
      case "story":
        html += `<div class="lstep eli5 lstory">${head(Ic("idea"), "The idea")}${s.html}</div>`;
        break;
      case "problem":
        html += `<div class="lstep lcard lproblem">${head(Ic("blocks"), "The problem")}${s.html}</div>`;
        break;
      case "idea":
        html += `<div class="lstep lcard lidea">${head(Ic("idea"), "The new idea")}${s.html}</div>`;
        break;
      case "expert":
        html += `<div class="lstep lcard lexpert">${head(Ic("brain"), "Expert level")}${s.html}</div>`;
        break;
      case "html":
        html += `<div class="lstep">${s.html}</div>`;
        break;
      case "try": {
        C["try-" + key] = s.code;
        html += `<div class="lstep lcard ltry">${head(Ic("slow"), "Try the obvious way first")}${s.html || ""}<div class="scratch" data-scratch="try-${key}" data-seed="try-${key}" data-lang="${s.lang || "py"}"></div>${s.after || ""}</div>`;
        break;
      }
      case "ask":
        html += `<div class="lstep lask"><div class="lhead"><span class="lic">${Ic("think")}</span><span>Ask yourself</span></div><p class="askq">${s.q}</p>${s.hint ? `<p class="small">Hint: ${s.hint}</p>` : ""}<button type="button" class="askbtn" data-ask>I've thought about it. Show me ${Ic("eye")}</button><div class="askans reveal-body" hidden>${s.a}</div></div>`;
        break;
      case "viz":
        html += `<div class="lstep lcard lviz">${head(Ic("film"), "Watch it step by step")}${s.html || ""}<div class="viz" data-viz="${key}"></div></div>`;
        VIZDATA[key] = s;
        break;
      case "code": {
        C["code-" + key] = s.code;
        const notes = s.notes ? `<ol class="cnotes">${s.notes.map(x => `<li>${x}</li>`).join("")}</ol>` : "";
        html += `<div class="lstep lcard lcode">${head(Ic("tool"), "Build it")}${s.html || ""}<pre data-c="code-${key}" data-lang="${s.lang || "py"}"></pre>${notes}${s.after || ""}${s.tryit === false ? "" : `<details class="tryit"><summary>${Ic("play")} Try it</summary><div class="scratch" data-lazy="1" data-scratch="code-${key}" data-seed="code-${key}" data-lang="${s.lang || "py"}"></div></details>`}</div>`;
        break;
      }
      case "check":
        if (s.qs) QZ["L-" + key] = s.qs;
        html += `<div class="lstep lcard lcheck">${head(Ic("done"), "Check yourself")}${s.html || ""}<div class="quiz" data-quiz="${s.quiz || "L-" + key}"></div></div>`;
        break;
      case "practice":
        html += `<div class="lstep lpractice ${s.extra ? "extra" : ""}" data-pset="${key}" data-ids="${(s.ids || []).join(",")}"><div class="lhead"><span class="lic">${s.extra ? Ic("box") : Ic("practice")}</span><span>${s.t || lvName(s.lv)}</span><span class="sp"></span><span class="pscount"></span></div>${s.html ? `<p>${s.html}</p>` : ""}<div class="pslist"></div></div>`;
        break;
      case "recap":
        html += `<div class="lstep lcard lrecap"><div class="lhead"><span class="lic">${Ic("bookmark")}</span><span>Recap card</span></div>
          <div class="trig"><b>${Ic("target")} When you see:</b> ${t.trig}</div>
          <h3>Key ideas</h3><ul>${t.ideas.map(i => `<li>${i}</li>`).join("")}</ul>
          <h3>Template to remember</h3><pre data-c="tpl-${t.id}" data-lang="${t.id === "js" ? "js" : "py"}"></pre>${s.html || ""}</div>`;
        break;
      case "next":
        html += `<div class="lstep lnext"><div class="lhead"><span class="lic">${Ic("fwd")}</span><span>${s.t || "What can't this do?"}</span></div>${s.html}${s.to ? `<a class="btn pri" href="#${s.to}">Next: ${esc(viewName(s.to))} →</a>` : ""}</div>`;
        break;
    }
  }
  const lv = Lx.levels(L);
  const rail = `<nav class="lrail" aria-label="Lesson levels">${lv.map(s => `<a href="#t-${t.id}" data-goto="lv-${t.id}-${s.n}" data-rail="${s.n}"><b>${s.n}</b><span>${esc(s.short || s.t)}</span></a>`).join("")}</nav>`;
  return `<div class="lesson" data-lesson="${t.id}">${rail}${html}</div>`;
}

const VIZDATA = {};
function mountLesson(sec, t, L) {
  // ask yourself
  sec.addEventListener("click", e => {
    const b = e.target.closest("[data-ask]");
    if (b) { const a = b.nextElementSibling; a.hidden = false; b.remove(); return; }
    const g = e.target.closest("[data-goto]");
    if (g) { e.preventDefault(); const el = document.getElementById(g.dataset.goto); if (el) el.scrollIntoView({ behavior: document.documentElement.dataset.anim === "off" ? "auto" : "smooth", block: "start" }); }
  });
  $$(".viz", sec).forEach(v => mountViz(v, VIZDATA[v.dataset.viz]));
  // runnable copies inside "Try it" only start when opened
  sec.addEventListener("toggle", e => { const d = e.target; if (d.open && d.matches("details.tryit")) { const sc = $("[data-lazy]", d); if (sc && !sc._m) { sc._m = true; scratch(sc); } } }, true);
  drawPractice(sec, t, L);
  sec._onLessonShow = () => drawPractice(sec, t, L);
}

function drawPractice(sec, t, L) {
  $$(".lpractice", sec).forEach(ps => {
    const ids = ps.dataset.ids.split(",").filter(id => PBI[id]);
    const n = ids.filter(id => solved[id]).length;
    $(".pscount", ps).innerHTML = `${n} / ${ids.length} solved`;
    ps.classList.toggle("complete", ids.length > 0 && n === ids.length);
    $(".pslist", ps).innerHTML = ids.map(id => {
      const p = PBI[id];
      return `<a class="pitem ${solved[id] ? "done" : ""}" href="#solve-${id}"><span class="pst">${solved[id] ? Ic("check") : ""}</span><span class="ptl">${esc(p.t)}</span>${kindBadge(p)}<span class="df ${p.d}">${DFN[p.d]}</span></a>`;
    }).join("");
  });
  // level rail: a level is done when every practice set inside it is solved
  const done = {};
  let cur = null;
  for (const s of L.steps) {
    if (s.type === "level") { cur = s.n; done[cur] = done[cur] ?? null; }
    if (s.type === "practice" && cur != null) {
      const ok = (s.ids || []).filter(id => PBI[id]).every(id => solved[id]);
      done[cur] = (done[cur] ?? true) && ok;
    }
  }
  $$(".lrail a", sec).forEach(a => a.classList.toggle("done", done[a.dataset.rail] === true));
}

// ---------- step-by-step visualizer ----------
// A frame: {arr, ptr:{name:index}, hi:[i...], ok:[i...], dim:[i...], win:[l,r], map:{k:v}|[[k,v]], mapHi:key,
//           stack:[...], queue:[...], vars:{name:value}, note:"html"}
function mountViz(el, s) {
  if (!s) return;
  const F = s.frames;
  let i = 0, timer = null;
  el.innerHTML = `<div class="vstage"></div><div class="vnote" aria-live="polite"></div>
    <div class="vctl"><button type="button" data-v="first" title="Start" aria-label="Start">${Ic("first")}</button><button type="button" data-v="prev" aria-label="Previous step">${Ic("chevl")} Back</button>
    <button type="button" class="pri" data-v="play">${Ic("play")} Play</button><button type="button" data-v="next" aria-label="Next step">Next ${Ic("play")}</button><span class="vstep"></span></div>`;
  const stage = $(".vstage", el), note = $(".vnote", el), cnt = $(".vstep", el), play = $('[data-v="play"]', el);
  const len = Math.max(...F.map(f => (f.arr || []).length), 1);
  const cell = s.cell || (len > 10 ? 38 : 48);
  stage.style.setProperty("--cw", cell + "px");
  const val = v => typeof v === "string" ? v : JSON.stringify(v);
  function draw() {
    const f = F[i], arr = f.arr || [];
    const cls = j => [(f.hi || []).includes(j) ? "hi" : "", (f.ok || []).includes(j) ? "ok" : "", (f.dim || []).includes(j) ? "dim" : "", (f.bad || []).includes(j) ? "bad" : ""].join(" ");
    let h = "";
    if (arr.length) {
      h += `<div class="varr" style="--n:${arr.length}">`;
      if (f.win) h += `<div class="vwin" style="left:calc(${f.win[0]} * var(--cw));width:calc(${f.win[1] - f.win[0] + 1} * var(--cw))"></div>`;
      h += arr.map((v, j) => `<div class="vcell ${cls(j)}"><span>${esc(val(v))}</span><small>${j}</small></div>`).join("");
      const ptrs = Object.entries(f.ptr || {});
      const stack = {};
      h += ptrs.map(([name, j]) => { const lvl = stack[j] = (stack[j] || 0) + 1; return `<div class="vptr" style="left:calc(${j} * var(--cw));--lvl:${lvl - 1}"><i>▲</i>${esc(name)}</div>`; }).join("");
      h += `</div>`;
    }
    const side = [];
    if (f.vars) side.push(`<div class="vbox"><b>variables</b>${Object.entries(f.vars).map(([k, v]) => `<div class="vvar"><code>${esc(k)}</code> = <span>${esc(val(v))}</span></div>`).join("")}</div>`);
    if (f.map) {
      const ent = Array.isArray(f.map) ? f.map : Object.entries(f.map);
      side.push(`<div class="vbox"><b>${esc(s.mapName || "dictionary")}</b>${ent.length ? ent.map(([k, v]) => `<div class="vkv ${String(k) === String(f.mapHi) ? "new" : ""}"><span>${esc(val(k))}</span>→<span>${esc(val(v))}</span></div>`).join("") : `<div class="small">empty</div>`}</div>`);
    }
    if (f.stack) side.push(`<div class="vbox"><b>${esc(s.stackName || "stack")} (top ↑)</b><div class="vstack">${f.stack.length ? [...f.stack].reverse().map((v, k) => `<div class="vsi ${k === 0 ? "top" : ""}">${esc(val(v))}</div>`).join("") : `<div class="small">empty</div>`}</div></div>`);
    if (f.queue) side.push(`<div class="vbox"><b>queue (front →)</b><div class="vqueue">${f.queue.length ? f.queue.map((v, k) => `<div class="vsi ${k === 0 ? "top" : ""}">${esc(val(v))}</div>`).join("") : `<div class="small">empty</div>`}</div></div>`);
    if (f.str != null) side.push(`<div class="vbox"><b>${esc(s.strName || "result")}</b><div class="vstr">${esc(f.str) || "&nbsp;"}</div></div>`);
    if (side.length) h += `<div class="vside">${side.join("")}</div>`;
    stage.innerHTML = h;
    note.innerHTML = f.note || "";
    cnt.textContent = `Step ${i + 1} / ${F.length}`;
    $('[data-v="prev"]', el).disabled = $('[data-v="first"]', el).disabled = i === 0;
    $('[data-v="next"]', el).disabled = i === F.length - 1;
  }
  const stop = () => { clearInterval(timer); timer = null; play.innerHTML = Ic("play")+" Play"; };
  el.addEventListener("click", e => {
    const b = e.target.closest("[data-v]"); if (!b) return;
    const a = b.dataset.v;
    if (a === "play") {
      if (timer) return stop();
      if (i === F.length - 1) i = 0;
      play.innerHTML = Ic("pause")+" Pause";
      timer = setInterval(() => { if (i < F.length - 1) { i++; draw(); } else stop(); }, s.speed || 1400);
      draw(); return;
    }
    stop();
    if (a === "next" && i < F.length - 1) i++;
    if (a === "prev" && i > 0) i--;
    if (a === "first") i = 0;
    draw();
  });
  el.tabIndex = 0;
  el.addEventListener("keydown", e => { if (e.key === "ArrowRight") { stop(); if (i < F.length - 1) { i++; draw(); } } if (e.key === "ArrowLeft") { stop(); if (i > 0) { i--; draw(); } } });
  draw();
}
