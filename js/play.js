"use strict";
// The interactive part of a lesson: one picture that moves step by step, in two views.
// "Everyday" tells it as a scene from daily life, "Code" shows the same picture with the real names and the line that runs.
// Each lesson's own part is a small file in content/play/ that calls PLAY({...}); the format is explained in content/play/README.md.
const PLAYS = {}, PLAY = o => { PLAYS[o.id] = o; };
const PLAYER = (() => {
  // ---------- running it (no page needed, so tests can run it too) ----------
  const copy = v => v === null || typeof v !== "object" ? v : Array.isArray(v) ? v.map(copy) : v instanceof Map ? new Map([...v].map(([k, x]) => [k, copy(x)])) : v instanceof Set ? new Set(v) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, copy(x)]));
  // text for one of the two views: a plain string is the same in both
  const say = (x, code) => x === null || x === undefined ? "" : typeof x === "object" ? (code ? x.c : x.e) : String(x);
  const codeOf = (P, inp) => typeof P.code === "function" ? P.code(copy(inp)) : P.code;   // some lessons change the code with the input
  const recorder = (steps, g) => (line, s, e, c, ask) => { steps.push({ l: line === null || line === undefined ? [] : [].concat(line), s: copy(s), e, c: c === undefined ? e : c, ask: ask || null, g }); };
  function run(P, inp) {
    const steps = [], result = P.run(copy(inp), recorder(steps, 0));
    return { inp: copy(inp), steps, result, acts: [] };
  }
  // the learner presses one of the action buttons: continue from the end of the action they are looking at
  function act(P, R, i, key) {
    const g = R.steps[i].g;
    let last = i; while (last + 1 < R.steps.length && R.steps[last + 1].g === g) last++;
    const skipped = i < last;   // they pressed in the middle of something: a lesson can say that it was finished first
    R.steps.length = last + 1; R.acts.length = g;
    const s = copy(R.steps[last].s);
    const made = []; P.act(s, key, recorder(made, g + 1), copy(R.inp), { skipped });
    if (!made.length) return last;
    R.steps.push(...made); R.acts.push(key);
    return last + 1;
  }
  const goalCtx = (P, R, i) => ({ inp: R.inp, s: R.steps[i].s, i, steps: R.steps, end: i === R.steps.length - 1, result: R.result, acts: R.acts.slice(0, R.steps[i].g) });

  // ---------- boards: plain data in, HTML out ----------
  const at = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const CLS = { on: "current", seen: "done", ok: "correct", bad: "wrong", dim: "ruled out", wait: "waiting" };
  const mark = c => c === "ok" ? Ic("check", "pz-mk") : c === "bad" ? Ic("close", "pz-mk") : "";
  const tapA = (k, lbl) => `data-tap="${at(k)}" aria-label="${at(lbl)}"`;
  const cap = b => b.cap ? `<div class="pz-cap">${at(b.cap)}</div>` : "";
  const state = c => CLS[c] ? `<span class="pz-sr">, ${CLS[c]}</span>` : "";
  const B = {
    // a row of cells: arrays, strings, tokens, rows of people. ptr: {lo: 2, hi: 5} puts labels under cells
    cells(b, id) {
      const P = {}; for (const [n, i] of Object.entries(b.ptr || {})) if (i !== null && i !== undefined) (P[i] = P[i] || []).push(n);
      const has = b.ptr && Object.keys(b.ptr).length, cell = (x, i) => {
        const k = id + "-" + (x.k === undefined ? i : x.k), v = `<span class="pz-v">${at(x.v === undefined ? "" : x.v)}</span>${x.sub !== undefined ? `<small>${at(x.sub)}</small>` : ""}${mark(x.cls)}${state(x.cls)}`;
        return `<div class="pz-cw" data-k="${at(k)}" data-f><${x.tap ? `button type="button" ${tapA(x.tap, x.lbl || x.v)}` : "div"} class="pz-c ${x.cls || ""}">${v}</${x.tap ? "button" : "div"}>${b.idx ? `<i class="pz-i">${b.idx === true ? i : at(b.idx[i])}</i>` : ""}${has ? `<div class="pz-ps">${(P[i] || []).map(n => `<span class="pz-p" data-k="${at(id + "-p-" + n)}" data-f>${at(n)}</span>`).join("")}</div>` : ""}</div>`; };
      return `${cap(b)}<div class="pz-cells${b.big ? " big" : ""}${b.join ? " join" : ""}">${b.items.map(cell).join("") || `<span class="pz-empty">${at(b.empty || "empty")}</span>`}${P[b.items.length] ? `<div class="pz-cw"><div class="pz-c ghost"><span class="pz-v">end</span></div>${b.idx ? `<i class="pz-i">${b.items.length}</i>` : ""}<div class="pz-ps">${P[b.items.length].map(n => `<span class="pz-p" data-k="${at(id + "-p-" + n)}" data-f>${at(n)}</span>`).join("")}</div></div>` : ""}</div>`;
    },
    // a stack (last in, first out) or a queue (first in, first out)
    list(b, id) {
      const it = b.items.map((x, i) => typeof x === "object" ? x : { v: x }), st = b.kind === "stack";
      const one = (x, i) => `<div class="pz-li ${x.cls || ""}" data-k="${at(id + "-" + (x.k === undefined ? x.v : x.k))}" data-f><b>${at(x.v)}</b>${x.sub !== undefined ? `<small>${at(x.sub)}</small>` : ""}${state(x.cls)}</div>`;
      return `${cap(b)}<div class="pz-list ${st ? "stack" : b.kind === "plain" ? "" : "queue"}">${it.length ? (st ? it.slice().reverse() : it).map(one).join("") : `<span class="pz-empty">${at(b.empty || "empty")}</span>`}</div>`;
    },
    // names and values
    vars(b, id) { return `${cap(b)}<div class="pz-vars">${b.items.map(([n, v, c]) => `<span class="pz-var ${c || ""}" data-k="${at(id + "-" + n)}"><i>${at(n)}</i><b>${at(v)}</b></span>`).join("")}</div>`; },
    grid(b, id) {
      return `${cap(b)}<div class="pz-scroll"><div class="pz-grid" style="--cols:${(b.cols || b.cells[0]).length}${b.rows ? ";--rl:auto" : ""}">${b.cols ? `${b.rows ? "<i></i>" : ""}${b.cols.map(x => `<i>${at(x)}</i>`).join("")}` : ""}${b.cells.map((r, y) => (b.rows ? `<i class="r">${at(b.rows[y])}</i>` : "") + r.map((x, i) => `<${x.tap ? `button type="button" ${tapA(x.tap, x.lbl || x.v)}` : "div"} class="pz-g ${x.cls || ""}">${at(x.v === undefined ? "" : x.v)}${mark(x.cls)}${state(x.cls)}</${x.tap ? "button" : "div"}>`).join("")).join("")}</div></div>`;
    },
    table(b, id) {
      return `${cap(b)}<div class="pz-scroll"><table class="pz-t"><thead><tr>${b.cols.map(c => `<th>${at(c)}</th>`).join("")}${b.rows.some(r => r.tap) ? "<th></th>" : ""}</tr></thead><tbody>${b.rows.map((r, i) => `<tr class="${r.cls || ""}" data-k="${at(id + "-" + (r.k === undefined ? i : r.k))}" data-f>${r.cells.map(c => c === null ? `<td class="nul">NULL</td>` : `<td>${at(c)}</td>`).join("")}${r.tap ? `<td class="pz-tt"><button type="button" ${tapA(r.tap, r.lbl)}>${Ic(r.ic || "close")}</button></td>` : ""}</tr>`).join("")}</tbody></table>${b.rows.length ? "" : `<span class="pz-empty">${at(b.empty || "no rows")}</span>`}</div>`;
    },
    // circles or boxes joined by lines. Positions are in a picture 360 wide and b.h high.
    graph(b, id) {
      const N = Object.fromEntries(b.nodes.map(n => [n.k, n])), W = b.w || 360;
      const box = n => n.box ? [n.bw || Math.max(56, String(n.v).length * 7.4 + 18), n.ic ? 50 : 34] : null, r = n => n.r || 19;
      // the point where a line from n towards m leaves n's shape
      const edge = (n, m, gap = 0) => { const dx = m.x - n.x, dy = m.y - n.y, d = Math.hypot(dx, dy) || 1, q = box(n), t = q ? Math.min(dx ? q[0] / 2 / Math.abs(dx) : 9, dy ? q[1] / 2 / Math.abs(dy) : 9) * d : r(n); return [n.x + dx / d * (t + gap), n.y + dy / d * (t + gap)]; };
      const f = v => v.toFixed(1);
      const E = (b.edges || []).map(e => { const p = edge(N[e.a], N[e.b]), q = edge(N[e.b], N[e.a], e.dir ? 5 : 0), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, k = e.k || e.a + "-" + e.b, t = e.v === undefined ? "" : String(e.v), w = t.length * 7.5 + 10;
        return `<g class="pz-e ${e.cls || ""}" data-k="${at(id + "-e-" + k)}" ${e.tap ? `role="button" tabindex="0" ${tapA(e.tap, e.lbl || `${N[e.a].v} to ${N[e.b].v}${t ? ", " + t : ""}`)}` : ""}>${e.tap ? `<line class="hit" x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}"/>` : ""}<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}"/>${e.dir ? `<path class="ah" d="M-7,-4.5L1,0L-7,4.5Z" transform="translate(${f(q[0])},${f(q[1])}) rotate(${f(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI)})"/>` : ""}${t ? `<rect class="lb" x="${f(mx - w / 2)}" y="${f(my - 9)}" width="${f(w)}" height="18" rx="6"/><text x="${f(mx)}" y="${f(my + 4.3)}">${at(t)}</text>` : ""}</g>`; }).join("");
      const ND = b.nodes.map(n => { const q = box(n), sy = q ? q[1] / 2 + 14 : r(n) + 14;
        return `<g class="pz-n ${n.cls || ""}" data-k="${at(id + "-n-" + n.k)}" style="transform:translate(${f(n.x)}px,${f(n.y)}px)" ${n.tap ? `role="button" tabindex="0" ${tapA(n.tap, n.lbl || (n.sub ? n.v + ", " + n.sub : n.v))}` : ""}>${q ? `<rect x="${-q[0] / 2}" y="${-q[1] / 2}" width="${q[0]}" height="${q[1]}" rx="9"/>` : `<circle r="${r(n)}"/>`}${n.ic ? Ic(n.ic).replace("<svg ", '<svg x="-9" y="-20" width="18" height="18" ') : ""}<text y="${n.ic ? 16 : 4.6}">${at(n.v)}</text>${n.sub !== undefined && n.sub !== "" ? `<text class="sub" y="${sy}">${at(n.sub)}</text>` : ""}${n.cls === "ok" || n.cls === "bad" ? `<g class="mk" transform="translate(${q ? q[0] / 2 - 2 : r(n) * .74},${q ? -q[1] / 2 + 2 : -r(n) * .74})"><circle r="7"/><path d="${n.cls === "ok" ? "M-3,0L-1,2.4L3,-2.4" : "M-2.4,-2.4L2.4,2.4M2.4,-2.4L-2.4,2.4"}"/></g>` : ""}</g>`; }).join("");
      // messages travelling along a line; the key must be new each time one is sent, so that it moves again
      const M = (b.msgs || []).map(m => { const p = edge(N[m.a], N[m.b], 6), q = edge(N[m.b], N[m.a], 13), w = String(m.v).length * 6.8 + 14, z = m.stop ? [p[0] + (q[0] - p[0]) * m.stop, p[1] + (q[1] - p[1]) * m.stop] : q, cx = Math.max(w / 2 + 1, Math.min(W - w / 2 - 1, z[0]));
        return `<g class="pz-m ${m.cls || ""}" data-k="${at(id + "-m-" + m.k)}" style="--ax:${f(p[0])}px;--ay:${f(p[1])}px;transform:translate(${f(cx)}px,${f(z[1])}px)"><rect x="${f(-w / 2)}" y="-11" width="${f(w)}" height="22" rx="11"/><text y="4">${at(m.v)}</text></g>`; }).join("");
      const h = b.h || Math.max(...b.nodes.map(n => n.y)) + 40;
      return `${cap(b)}<svg class="pz-svg" viewBox="0 0 ${W} ${h}" style="--mw:${b.mw || Math.round(W * 1.5)}px" role="group" aria-label="${at(b.alt || b.cap || "Diagram")}">${E}${ND}${M}</svg>`;
    },
    // lanes with bars along time
    time(b, id) {
      const L = b.left || 62, W = 360, rh = b.rh || 30, end = Math.max(1, b.max), X = t => L + (W - L - 8) * t / end, H = b.lanes.length * rh + 24, st = b.tick || Math.max(1, Math.ceil(end / 10));
      let g = ""; for (let t = 0; t <= end; t += st) g += `<line class="tk" x1="${X(t).toFixed(1)}" y1="0" x2="${X(t).toFixed(1)}" y2="${H - 20}"/><text class="sub" x="${X(t).toFixed(1)}" y="${H - 6}">${t}</text>`;
      return `${cap(b)}<svg class="pz-svg pz-time" viewBox="0 0 ${W} ${H}" style="--mw:${b.mw || 620}px" role="group" aria-label="${at(b.alt || b.cap || "Timeline")}">${g}${b.lanes.map((l, y) => `<text class="ln" x="0" y="${y * rh + rh / 2 + 4}">${at(l.n)}</text>${l.bars.map((r, i) => { const w = Math.max(1, X(r.b) - X(r.a) - 1); return `<g class="pz-n ${r.cls || ""}" data-k="${at(id + "-" + y + "-" + (r.k === undefined ? i : r.k))}"><rect x="${X(r.a).toFixed(1)}" y="${y * rh + 4}" width="${w.toFixed(1)}" height="${rh - 8}" rx="4"/>${r.v !== undefined && w > String(r.v).length * 7 ? `<text x="${(X(r.a) + w / 2).toFixed(1)}" y="${y * rh + rh / 2 + 4}">${at(r.v)}</text>` : ""}</g>`; }).join("")}`).join("")}${b.now !== undefined && b.now !== null ? `<line class="now" data-k="${id}-now" x1="0" x2="0" y1="0" y2="${H - 20}" style="transform:translate(${X(b.now).toFixed(1)}px,0)"/>` : ""}</svg>`;
    },
    // a chart: lines of [x, y] points and labelled dots. tap: true lets the learner press anywhere on it
    plot(b, id) {
      const W = 360, H = b.h || 220, l = 34, bt = 26, [x0, x1] = b.x, [y0, y1] = b.y, X = v => l + (W - l - 10) * (v - x0) / (x1 - x0), Y = v => 8 + (H - bt - 8) * (1 - (v - y0) / (y1 - y0)), n = v => String(+v.toFixed(2)), cl = v => Math.max(-20, Math.min(H + 20, v));
      const tx = b.xt || [x0, (x0 + x1) / 2, x1], ty = b.yt || [y0, (y0 + y1) / 2, y1];
      return `${cap(b)}<svg class="pz-svg pz-plot" viewBox="0 0 ${W} ${H}" style="--mw:${b.mw || 600}px" role="group" aria-label="${at(b.alt || b.cap || "Chart")}"><clipPath id="${id}-cp"><rect x="${l}" y="0" width="${W - l}" height="${H - bt + 4}"/></clipPath>${tx.map(v => `<line class="tk" x1="${X(v).toFixed(1)}" x2="${X(v).toFixed(1)}" y1="8" y2="${H - bt}"/><text class="sub" x="${X(v).toFixed(1)}" y="${H - bt + 13}">${n(v)}</text>`).join("")}${ty.map(v => `<line class="tk" x1="${l}" x2="${W - 10}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="sub e" x="${l - 5}" y="${(Y(v) + 4).toFixed(1)}">${n(v)}</text>`).join("")}<g clip-path="url(#${id}-cp)">${(b.lines || []).map((q, i) => `<path class="pl ${q.cls || ""}" data-k="${id}-l${i}" d="${q.pts.map((p, j) => (j ? "L" : "M") + X(p[0]).toFixed(1) + "," + cl(Y(p[1])).toFixed(1)).join("")}"/>`).join("")}${(b.dots || []).map((d, i) => `<g class="pz-n ${d.cls || ""}" data-k="${at(id + "-d-" + (d.k === undefined ? i : d.k))}" style="transform:translate(${X(d.x).toFixed(1)}px,${cl(Y(d.y)).toFixed(1)}px)"><circle r="${d.r || 7}"/>${d.v !== undefined ? `<text class="sub" x="${X(d.x) > W - 60 ? -12 : 12}" y="-9" style="text-anchor:${X(d.x) > W - 60 ? "end" : "start"}">${at(d.v)}</text>` : ""}</g>`).join("")}</g>${b.xn ? `<text class="sub" x="${(l + W) / 2}" y="${H - 1}">${at(b.xn)}</text>` : ""}${b.tap ? `<rect class="pz-hit" data-plot='${JSON.stringify([l, W - 10, 8, H - bt, x0, x1, y0, y1])}' x="${l}" y="8" width="${W - l - 10}" height="${H - bt - 8}"/>` : ""}</svg>`;
    },
    text(b) { return `${cap(b)}<div class="pz-text ${b.cls || ""}">${at(b.v)}</div>`; },
  };
  const boardsHTML = list => list.filter(Boolean).map((b, i) => { const id = "b" + (b.k || i); return `<div class="pz-b t-${b.t}${b.half ? " half" : ""}" data-k="${at(id)}">${B[b.t](b, id)}</div>`; }).join("");

  // ---------- drawing: change only what is different, so that things glide instead of jumping ----------
  function morph(a, b, top) {   // top: only the contents, not the element itself
    if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
    if (!top) for (const t of [...b.attributes]) if (a.getAttribute(t.name) !== t.value) a.setAttribute(t.name, t.value);
    if (!top) for (const t of [...a.attributes]) if (!b.hasAttribute(t.name)) a.removeAttribute(t.name);
    const key = n => n.nodeType === 1 && n.getAttribute("data-k"), K = new Map();
    for (const c of a.children) if (key(c)) K.set(key(c), c);
    let cur = a.firstChild;
    for (const n of [...b.childNodes]) {
      const k = key(n); let m = null;
      if (k) { m = K.get(k); if (m && m.nodeName !== n.nodeName) m = null; }
      else if (cur && !key(cur) && cur.nodeType === n.nodeType && cur.nodeName === n.nodeName) m = cur;
      if (m) { if (m === cur) cur = cur.nextSibling; else a.insertBefore(m, cur); morph(m, n); }
      else { a.insertBefore(n, cur); if (k) n._new = true; }
    }
    while (cur) { const x = cur.nextSibling; cur.remove(); cur = x; }
  }
  const calm = () => typeof smooth === "function" && !smooth();
  function paint(stage, html, first) {
    const box = document.createElement("div"); box.innerHTML = html;
    if (first || calm()) { morph(stage, box, true); return; }
    const old = new Map(); stage.querySelectorAll("[data-f]").forEach(e => old.set(e.dataset.k, e.getBoundingClientRect()));
    const wasNew = new Set([...stage.querySelectorAll("[data-k]")]);
    const s0 = stage.getBoundingClientRect(); morph(stage, box, true); const s1 = stage.getBoundingClientRect();
    const mv = new Map(), jobs = [];
    stage.querySelectorAll("[data-f]").forEach(e => {
      const o = old.get(e.dataset.k); if (!o) { if (!wasNew.has(e)) jobs.push([e, null]); return; }
      const r = e.getBoundingClientRect(), up = e.parentElement.closest("[data-f]"), u = up && mv.get(up) || [0, 0];
      const d = [o.left - s0.left - (r.left - s1.left), o.top - s0.top - (r.top - s1.top)]; mv.set(e, d);
      const x = d[0] - u[0], y = d[1] - u[1]; if (Math.abs(x) > 1 || Math.abs(y) > 1) jobs.push([e, x, y]);
    });
    for (const [e, x, y] of jobs) e.animate(x === null ? [{ opacity: 0, transform: "scale(.85)" }, { opacity: 1, transform: "none" }] : [{ transform: `translate(${x}px,${y}px)` }, { transform: "none" }], { duration: x === null ? 200 : 320, easing: "cubic-bezier(.2,.7,.3,1)" });
  }

  // ---------- the box in the lesson ----------
  let CODE = false, QUIZ = true, SPEED = 1;            // kept while the app is open
  const MEM = {};                                       // each lesson's input and step, so that coming back continues
  const SP = [.6, 1, 1.8], SPN = { .6: "Slow", 1: "Normal", 1.8: "Fast" };
  function html(P) {
    const li = L => `<ul>${L.map(x => `<li>${x}</li>`).join("")}</ul>`;
    return `<section class="pz" data-play="${P.id}" aria-label="Interactive part">
  <h2>Play with it</h2>
  <div class="pz-box" tabindex="-1">
    <div class="pz-top"><div><b class="pz-name"></b><p class="pz-story"></p></div>
      <div class="seg pz-view" role="group" aria-label="View"><button type="button" data-view="e">${Ic("eye")} Everyday</button><button type="button" data-view="c">${Ic("code")} Code</button></div></div>
    <div class="pz-main"><div class="pz-left">
      <div class="pz-stage"></div>
      <div class="pz-acts" hidden></div>
      <p class="pz-say" aria-live="polite"></p>
      <div class="pz-ask" hidden></div>
      <div class="pz-ctl"><button type="button" class="icon" data-p="first" aria-label="Back to the start" title="Back to the start">${Ic("first")}</button><button type="button" class="icon" data-p="back" aria-label="Step back" title="Step back">${Ic("back")}</button><button type="button" class="go" data-p="next">Next ${Ic("fwd")}</button><button type="button" class="icon" data-p="play" aria-label="Play" title="Play">${Ic("play")}</button><input type="range" class="pz-scrub" min="0" value="0" aria-label="Step"><span class="pz-n0"></span></div>
      <div class="pz-opt"><button type="button" data-p="speed" class="pz-link"></button><label><input type="checkbox" data-p="quiz"> Ask me what happens next</label></div>
    </div>
    <div class="pz-side"><div class="pz-code"></div></div></div>
    <div class="pz-chg"><b>${Ic("sliders")} Change it</b><div class="pz-in"></div></div>
    ${(P.goals || []).length ? `<div class="pz-goals"><b>${Ic("target")} Challenges</b><ul></ul></div>` : ""}
  </div>
  <div class="pz-foot"><div><h3>How to think</h3>${li(P.think)}</div><div><h3>Where you meet this in life</h3>${li(P.life)}</div></div>
  <details class="pz-map"><summary>How the everyday picture matches the code</summary><table class="pz-t"><thead><tr><th>In daily life</th><th>In code</th></tr></thead><tbody>${P.map.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</tbody></table>${P.limit ? `<p class="small"><b>Where the picture stops being true:</b> ${P.limit}</p>` : ""}</details>
  <p class="pz-go"><button type="button" class="btn" data-p="practice">${Ic("practice")} Go to the practice</button> <span class="small">or read on to see why it works</span></p>
</section>`;
  }
  function mount(root, P) {
    const q = s => root.querySelector(s), stage = q(".pz-stage"), scrub = q(".pz-scrub"), mem = MEM[P.id] = MEM[P.id] || { inp: copy(P.start), i: 0, goals: {}, right: 0, asked: 0 };
    let R = mem.R || run(P, mem.inp), i = Math.min(mem.i, R.steps.length - 1), timer = 0, playing = false, asking = false, verdict = "", err = "", tall = 0, tallSay = 0, viewDrawn = null;
    const answered = mem.answered = mem.answered || new Set();
    let codeDrawn = "";
    const drawCode = () => {
      const src = CODE ? codeOf(P, R.inp) : ""; if (src === codeDrawn) return; codeDrawn = src;
      q(".pz-code").innerHTML = src ? `<div class="pz-cap">${P.lang === "sql" ? "SQL" : "Python"}</div><pre>${(typeof hl === "function" && P.lang !== "sql" ? hl(src, "py") : at(src)).split("\n").map((l, k) => `<span class="pz-l" data-l="${k + 1}">${l || " "}</span>`).join("")}</pre>` : "";
    };
    const stop = () => { playing = false; clearTimeout(timer); timer = 0; const b = q("[data-p=play]"); b.innerHTML = Ic("play"); b.setAttribute("aria-label", "Play"); b.title = "Play"; };
    const show = first => {
      const st = R.steps[i], last = i === R.steps.length - 1, dir = CODE;
      mem.R = R; mem.i = i;
      if (viewDrawn !== CODE) {
        viewDrawn = CODE; root.querySelectorAll("[data-view]").forEach(b => { const on = (b.dataset.view === "c") === CODE; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
        q(".pz-box").classList.toggle("code", CODE); q(".pz-name").textContent = say(P.name, CODE); q(".pz-story").innerHTML = say(P.story, CODE);
        inputs(); tall = tallSay = 0; stage.style.minHeight = q(".pz-say").style.minHeight = "";
      }
      drawCode();
      paint(stage, boardsHTML(P.draw(copy(st.s), { inp: R.inp, code: CODE, i, end: last })), first);
      // the picture never shrinks while you step, so the buttons under it stay where your finger is
      const h = stage.offsetHeight; if (h > tall) { tall = h; stage.style.minHeight = h + "px"; }
      const s = q(".pz-say"); s.setAttribute("aria-live", playing ? "off" : "polite"); s.innerHTML = say(st, CODE);
      if (s.offsetHeight > tallSay) { tallSay = s.offsetHeight; s.style.minHeight = tallSay + "px"; }
      if (CODE) { const box = q(".pz-code pre"); box.querySelectorAll(".pz-l").forEach(l => l.classList.toggle("on", st.l.includes(+l.dataset.l))); const on = box.querySelector(".on"); if (on && box.scrollHeight > box.clientHeight) box.scrollTop = Math.max(0, on.offsetTop - box.clientHeight / 2); }
      const ask = q(".pz-ask");
      if (asking) { const A = R.steps[i + 1].ask; ask.innerHTML = `<b>${Ic("predict")} ${say(A.q, CODE)}</b><div class="pz-opts">${A.opts.map((o, k) => `<button type="button" data-o="${k}">${at(say(o, CODE))}</button>`).join("")}</div>`; }
      else ask.innerHTML = verdict;
      ask.hidden = !ask.innerHTML; ask.classList.toggle("open", asking);
      const acts = P.acts ? P.acts(copy(R.steps[lastOf(i)].s), { inp: R.inp, code: CODE }) : [], ab = q(".pz-acts"); ab.hidden = !acts.length;
      paint(ab, acts.map(a => `<button type="button" data-k="a-${at(a.k)}" data-act="${at(a.k)}" ${a.off ? "disabled" : ""}>${a.ic ? Ic(a.ic) : ""} ${at(say(a.n, CODE))}</button>`).join(""), true);
      scrub.max = R.steps.length - 1; scrub.value = i; scrub.setAttribute("aria-valuetext", `Step ${i + 1} of ${R.steps.length}`); q(".pz-n0").textContent = `${i + 1} / ${R.steps.length}`;
      scrub.style.setProperty("--f", R.steps.length > 1 ? i / (R.steps.length - 1) : 1);
      q("[data-p=first]").disabled = q("[data-p=back]").disabled = !i && !asking; const nx = q("[data-p=next]"); nx.disabled = last && !!P.acts; nx.innerHTML = last && !P.acts ? `${Ic("repeat")} Again` : asking ? `Skip ${Ic("fwd")}` : `Next ${Ic("fwd")}`; q("[data-p=play]").disabled = last && !!P.acts;
      goals();
    };
    const lastOf = k => { while (k + 1 < R.steps.length && R.steps[k + 1].g === R.steps[k].g) k++; return k; };
    const goals = () => {
      if (!(P.goals || []).length) return;
      const ctx = goalCtx(P, R, i); let fresh = false;
      P.goals.forEach((g, k) => { if (!mem.goals[k] && !mem.showing && g.ok(ctx)) { mem.goals[k] = 1; fresh = true; } });
      const html = P.goals.map((g, k) => `<li class="${mem.goals[k] ? "ok" : ""}"><span class="pz-gt">${mem.goals[k] ? Ic("check") : ""}</span><span>${say(g.n, CODE)}${mem.goals[k] ? '<span class="pz-sr"> (done)</span>' : ""}</span>${mem.goals[k] ? "" : `<button type="button" class="pz-link" data-goal="${k}">Show me</button>`}</li>`).join("");
      const ul = q(".pz-goals ul"); if (ul._h !== html) { ul._h = html; ul.innerHTML = html; }
      if (fresh && typeof haptic === "function") haptic("success");
    };
    const go = (k, by) => { asking = false; if (by !== "answer") verdict = ""; i = Math.max(0, Math.min(R.steps.length - 1, k)); show(); };
    const next = () => {
      if (i >= R.steps.length - 1) { stop(); if (!P.acts) go(0); return; }
      const A = R.steps[i + 1].ask;
      if (A && QUIZ && !asking && !answered.has(i + 1)) { clearTimeout(timer); asking = true; verdict = ""; show(); return; }
      if (asking) answered.add(i + 1);
      go(i + 1); if (playing) tick();
    };
    // time to read the sentence, then on to the next step; leaving the page or the tab stops it
    const tick = () => { clearTimeout(timer); if (i >= R.steps.length - 1) return stop(); timer = setTimeout(() => { if (!root.isConnected || root.offsetParent === null || document.hidden) { if (root.isConnected) stop(); return; } next(); }, (900 + Math.min(110, q(".pz-say").textContent.length) * 24) / SPEED); };
    const play = () => { if (playing) return stop(); playing = true; const b = q("[data-p=play]"); b.innerHTML = Ic("pause"); b.setAttribute("aria-label", "Pause"); b.title = "Pause"; if (i >= R.steps.length - 1) go(0); next(); };
    const load = (inp, keep) => {
      const e = P.check ? P.check(inp) : ""; err = e || ""; const box = q(".pz-err"); if (box) { box.textContent = err; box.hidden = !err; }
      if (err) return false;
      stop(); asking = false; verdict = ""; answered.clear(); mem.showing = 0; mem.inp = copy(inp);
      // changing the data on the last step shows the new end at once; anywhere else it starts again, unless the lesson wants to keep its place
      const atEnd = i > 0 && i === R.steps.length - 1; R = run(P, inp); i = keep && atEnd && !P.acts ? R.steps.length - 1 : keep && P.keep ? Math.min(i, R.steps.length - 1) : 0; tall = tallSay = 0; stage.style.minHeight = q(".pz-say").style.minHeight = ""; show(); return true;
    };
    const doAct = key => { stop(); asking = false; verdict = ""; mem.showing = 0; const k = act(P, R, i, key); [...answered].forEach(x => { if (x >= k) answered.delete(x); }); i = Math.min(k, R.steps.length - 1);
      if (QUIZ && R.steps[i].ask && i > 0 && R.steps[i].g !== R.steps[i - 1].g) { i--; asking = true; }   // the very first thing it does is a question
      show(); if (R.steps.length - 1 > i) { playing = true; const b = q("[data-p=play]"); b.innerHTML = Ic("pause"); b.setAttribute("aria-label", "Pause"); b.title = "Pause"; tick(); } };

    // the learner's own input
    function inputs() {
      const F = P.inputs || [], box = q(".pz-in"), v = mem.inp;
      const one = f => { const n = say(f.n, CODE), id = `pz-${P.id.replace(/\W/g, "-")}-${f.k}`, val = v[f.k];
        if (f.t === "pick") return `<div class="pz-f"><span id="${id}">${at(n)}</span><div class="seg" role="group" aria-labelledby="${id}">${f.opts.map(([k, l]) => `<button type="button" data-pick="${f.k}" data-v="${at(k)}" class="${String(val) === String(k) ? "on" : ""}" aria-pressed="${String(val) === String(k)}">${at(say(l, CODE))}</button>`).join("")}</div></div>`;
        if (f.t === "range") return `<div class="pz-f wide"><label for="${id}">${at(n)}</label><input type="range" id="${id}" data-in="${f.k}" min="${f.min}" max="${f.max}" step="${f.step || 1}" value="${at(val)}"><output>${at(f.fmt ? f.fmt(val, CODE) : val)}</output></div>`;
        if (f.t === "num") return `<div class="pz-f"><label for="${id}">${at(n)}</label><div class="pz-num"><button type="button" data-dec="${f.k}" aria-label="Less">${Ic("minus")}</button><input type="text" inputmode="numeric" id="${id}" data-in="${f.k}" value="${at(val)}"><button type="button" data-inc="${f.k}" aria-label="More">${Ic("plus")}</button></div></div>`;
        return `<div class="pz-f wide"><label for="${id}">${at(n)}</label><input type="text" id="${id}" data-in="${f.k}" maxlength="${f.max || 60}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${at(Array.isArray(val) ? val.join(", ") : val)}"></div>`; };
      box.innerHTML = `${F.length ? `<div class="pz-fs">${F.map(one).join("")}</div>` : ""}<p class="pz-err" role="alert" ${err ? "" : "hidden"}>${at(err)}</p><div class="pz-tries"><span>Try:</span>${(P.tries || []).map((t, k) => `<button type="button" data-try="${k}">${at(say(t.n, CODE))}</button>`).join("")}${P.random ? `<button type="button" data-try="r">${Ic("dice")} Random</button>` : ""}<button type="button" data-try="0r">${Ic("reset")} Start over</button></div>${P.hint ? `<p class="small pz-hint">${Ic("idea")} ${say(P.hint, CODE)}</p>` : ""}`;
    }
    const field = k => (P.inputs || []).find(f => f.k === k);
    const read = (f, raw) => f.t === "num" || f.t === "range" ? (raw.trim() === "" || !isFinite(+raw) ? NaN : Math.max(f.min, Math.min(f.max, f.step && f.step % 1 ? +raw : Math.round(+raw)))) : f.t === "list" ? raw.split(/[\s,;]+/).filter(Boolean).map(x => isFinite(+x) ? +x : x) : raw;
    const set = (k, val, redraw) => { const n = Object.assign(copy(mem.inp), { [k]: val }); if (typeof val === "number" && isNaN(val)) { err = "Type a number."; const b = q(".pz-err"); b.textContent = err; b.hidden = false; return; } if (load(P.fix ? P.fix(n, k) : n, true) && redraw) inputs(); };
    const tap = (key, xy) => { if (!P.tap) return; const r = P.tap(key, copy(R.steps[lastOf(i)].s), copy(mem.inp), xy); if (!r) return; if (typeof haptic === "function") haptic("tick"); if (r.act !== undefined) doAct(r.act); else if (load(r.inp, true)) inputs(); };

    root.addEventListener("click", e => {
      const t = e.target.closest("[data-p],[data-view],[data-o],[data-act],[data-tap],[data-try],[data-pick],[data-inc],[data-dec],[data-goal],[data-plot]"); if (!t || t.disabled) return; const d = t.dataset;
      { const a = document.activeElement; if (a && a !== t && a.matches && a.matches(".pz-in input[type=text]") && root.contains(a)) a.blur(); }   // some phones leave the box focused: apply what was typed first
      if (d.p === "next") { if (playing && !asking) stop(); next(); }
      else if (d.p === "back") { stop(); if (asking) { asking = false; show(); } else go(i - 1); }
      else if (d.p === "first") { stop(); go(0); }
      else if (d.p === "play") play();
      else if (d.p === "speed") { SPEED = SP[(SP.indexOf(SPEED) + 1) % SP.length]; t.innerHTML = `Speed: <b>${SPN[SPEED]}</b>`; if (playing && !asking) tick(); }
      else if (d.p === "quiz") { QUIZ = t.checked; if (!QUIZ && asking) { asking = false; show(); if (playing) tick(); } }
      else if (d.p === "practice") { stop(); const x = document.getElementById("practice"); if (x && typeof jumpTo === "function") jumpTo(x); else if (x) x.scrollIntoView(); }
      else if (d.view) { const c = d.view === "c"; if (c !== CODE) { CODE = c; show(true); } }
      else if (d.o !== undefined) {
        const A = R.steps[i + 1].ask, ok = +d.o === A.a; answered.add(i + 1); mem.asked++; if (ok) mem.right++;
        verdict = `<p class="${ok ? "ok" : "bad"}">${Ic(ok ? "check" : "close")} <span><b>${ok ? "Right." : `Not quite. It's: ${at(say(A.opts[A.a], CODE))}.`}</b> ${say(A.why, CODE)}</span></p>`;
        if (typeof haptic === "function") haptic(ok ? "success" : "warn"); go(i + 1, "answer"); if (playing) tick(); else q("[data-p=next]").focus({ preventScroll: true });
      }
      else if (d.act !== undefined) doAct(d.act);
      else if (d.tap !== undefined) tap(d.tap);
      else if (d.plot) { const a = JSON.parse(d.plot), v = t.ownerSVGElement, r = v.getBoundingClientRect(), k = v.viewBox.baseVal.width / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k; tap("plot", [a[4] + (x - a[0]) / (a[1] - a[0]) * (a[5] - a[4]), a[7] - (y - a[2]) / (a[3] - a[2]) * (a[7] - a[6])]); }
      else if (d["try"] !== undefined) { load(d["try"] === "r" ? P.random(Math.random) : d["try"] === "0r" ? P.start : P.tries[+d["try"]].inp); inputs(); }
      else if (d.pick) set(d.pick, field(d.pick).num ? +d.v : d.v, true);
      else if (d.inc || d.dec) { const f = field(d.inc || d.dec); set(f.k, Math.max(f.min, Math.min(f.max, +mem.inp[f.k] + (d.inc ? 1 : -1) * (f.step || 1))), true); }
      else if (d.goal) { const g = P.goals[+d.goal]; load(g.by.inp || P.start); mem.showing = 1; for (const a of g.by.acts || []) { act(P, R, R.steps.length - 1, a); } if (g.by.acts) i = R.steps.length - 1; else i = g.by.at === undefined ? R.steps.length - 1 : g.by.at; inputs(); show(); stage.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" }); }
    });
    root.addEventListener("keydown", e => {
      const t = e.target; if ((e.key === "Enter" || e.key === " ") && t.matches("g[data-tap]")) { e.preventDefault(); tap(t.dataset.tap); return; }
      if (e.key === "Enter" && t.dataset.in) { e.preventDefault(); t.blur(); return; }   // leaving the box applies it
      if (t.closest("input,.pz-in,.pz-foot,.pz-map") || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") { e.preventDefault(); stop(); if (i < R.steps.length - 1) next(); } else if (e.key === "ArrowLeft") { e.preventDefault(); stop(); if (asking) { asking = false; show(); } else go(i - 1); }
    });
    root.addEventListener("input", e => { const t = e.target;
      if (t === scrub) { stop(); go(+t.value); }
      else if (t.type === "range" && t.dataset.in) { const f = field(t.dataset.in); set(f.k, +t.value); t.nextElementSibling.textContent = f.fmt ? f.fmt(+t.value, CODE) : t.value; } });
    root.addEventListener("change", e => { const t = e.target; if (t.dataset.in && t.type !== "range") { const f = field(t.dataset.in); set(f.k, read(f, t.value)); if (!err) for (const x of root.querySelectorAll(".pz-in [data-in]")) { const v = mem.inp[x.dataset.in]; x.value = Array.isArray(v) ? v.join(", ") : v; } } });
    q("[data-p=speed]").innerHTML = `Speed: <b>${SPN[SPEED]}</b>`; q("[data-p=quiz]").checked = QUIZ;
    show(true);
  }
  // the same thing in words, for the AI prompts
  const words = P => { const t = h => String(h).replace(/<[^>]+>/g, ""); return `Interactive part: ${t(say(P.name))}. ${t(say(P.story))}\nHow it matches the code:\n- ${P.map.map(m => m.map(t).join(" = ")).join("\n- ")}`; };
  return { run, act, say, codeOf, copy, goalCtx, boardsHTML, html, mount, words, BOARDS: Object.keys(B) };
})();
