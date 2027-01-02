"use strict";
// The interactive part of a lesson: one picture that moves step by step, in two views.
// "Everyday" tells it as a scene from daily life, "Code" shows the same picture with the real names and the line that runs.
// Each lesson's own part is a small file in content/play/ that calls PLAY({...}); the format is explained in content/play/README.md.
const PLAYS = {}, PLAY = o => { PLAYS[o.id] = o; };
// a content file that doesn't load with the page: fetched once, when a lesson needs it. A failed try can be repeated.
const FETCHED = {};
const fetchContent = src => FETCHED[src] = FETCHED[src] || new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); delete FETCHED[src]; no(new Error("offline")); }; document.head.append(s); });
// puts html in the place of z and gets the new elements ready; whoever is reading further down keeps the place, and a keyboard that stood in z goes on from the new heading
function swapIn(z, html, ready) {
  const on = z.contains(document.activeElement), y = z.getBoundingClientRect().bottom, t = document.createElement("div"); t.innerHTML = html; const h = $("h2,h3", t), els = [...t.children]; z.replaceWith(...els); els.forEach(e => ready(e)); if (on) landOn(h);
  stayAt(els[els.length - 1], y);
}
const PLAYER = (() => {
  // ---------- running it (no page needed, so tests can run it too) ----------
  const copy = v => v === null || typeof v !== "object" ? v : Array.isArray(v) ? v.map(copy) : v instanceof Map ? new Map([...v].map(([k, x]) => [k, copy(x)])) : v instanceof Set ? new Set(v) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, copy(x)]));
  // text for one of the two views: a plain string is the same in both
  const now = (x, inp) => typeof x === "function" ? x(copy(inp)) : x;   // name, story, task and press can depend on the input
  const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const say = (x, code) => x === null || x === undefined ? "" : typeof x === "object" ? (code ? x.c : x.e) : String(x);
  const codeOf = (P, inp) => typeof P.code === "function" ? P.code(copy(inp)) : P.code;   // some lessons change the code with the input
  const view2 = P => P.second || ["Code", "code"];          // what the second view is called: code, unless the lesson has none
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
  const CLS = { on: "highlighted", seen: "done", ok: "check mark", bad: "cross", dim: "greyed out", wait: "waiting" };   // what colours and marks say to those who don't see them
  const mark = c => c === "ok" ? Ic("check", "pz-mk") : c === "bad" ? Ic("close", "pz-mk") : "";
  // the name of something to press: the words that stand on it (so "press 4 km" works by voice), what pressing does, and what its colour says
  const bare = v => ` ${String(v).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
  const tapA = (k, lbl, cls, ...seen) => {
    const l = bare(lbl), miss = seen.filter(v => v !== undefined && bare(v) !== "  " && !l.includes(bare(v))).join(", "), c = CLS[cls] && !l.includes(` ${CLS[cls]} `) ? CLS[cls] : "";
    return `data-tap="${at(k)}" aria-label="${at((miss ? miss + ": " : "") + (c ? `${String(lbl).replace(/\.$/, "")}. ${c[0].toUpperCase() + c.slice(1)}` : lbl))}"${miss ? ` data-n="${at(lbl)}"` : ""}`; };
  // a drawing from js/art.js: pic: "house"
  const pic = x => x && x.pic && typeof Art === "function" ? Art(x.pic) : "", picAt = (k, x, y, z) => typeof Art === "function" ? Art(k).replace("<svg ", `<svg x="${x}" y="${y}" width="${z}" height="${z}" `) : "";
  const HAND = (x, y) => `<g class="hd" transform="translate(${(+x).toFixed(1)},${(+y).toFixed(1)})"><path d="M1.4-8.5H6.9A1.6 1.6 0 0 1 8.5-6.9V-1.4A9.9 9.9 0 0 1-1.4 8.5H-6.9A1.6 1.6 0 0 1-8.5 6.9V1.4A9.9 9.9 0 0 1 1.4-8.5Z"/>${Ic("press").replace("<svg ", '<svg x="-5.5" y="-5.5" width="11" height="11" ')}</g>`;   // "this can be pressed"
  const cap = b => b.cap ? `<div class="pz-cap">${at(b.cap)}</div>` : "";
  const state = c => CLS[c] ? `<span class="pz-sr">, ${CLS[c]}</span>` : "";
  const B = {
    // a row of cells: arrays, strings, tokens, rows of people. ptr: {lo: 2, hi: 5} puts labels under cells
    cells(b, id) {
      const P = {}; for (const [n, i] of Object.entries(b.ptr || {})) if (i !== null && i !== undefined) (P[i] = P[i] || []).push(n);
      const has = b.ptr && Object.keys(b.ptr).length, cell = (x, i) => {
        const k = id + "-" + (x.k === undefined ? i : x.k), v = `${pic(x)}<span class="pz-v">${at(x.v === undefined ? "" : x.v)}</span>${x.sub !== undefined ? `<small>${at(x.sub)}</small>` : ""}${mark(x.cls)}${state(x.cls)}`;
        return `<div class="pz-cw" data-k="${at(k)}" data-f><${x.tap ? `button type="button" ${tapA(x.tap, x.lbl || x.v, x.cls, x.v, x.sub)}` : "div"} class="pz-c ${x.cls || ""}">${v}</${x.tap ? "button" : "div"}>${b.idx ? `<i class="pz-i">${b.idx === true ? i : at(b.idx[i])}</i>` : ""}${has ? `<div class="pz-ps">${(P[i] || []).map(n => `<span class="pz-p" data-k="${at(id + "-p-" + n)}" data-f>${at(n)}</span>`).join("")}</div>` : ""}</div>`; };
      return `${cap(b)}<div class="pz-cells${b.big ? " big" : ""}${b.join ? " join" : ""}">${b.items.map(cell).join("") || `<span class="pz-empty">${at(b.empty || "empty")}</span>`}${P[b.items.length] ? `<div class="pz-cw"><div class="pz-c ghost"><span class="pz-v">end</span></div>${b.idx ? `<i class="pz-i">${b.items.length}</i>` : ""}<div class="pz-ps">${P[b.items.length].map(n => `<span class="pz-p" data-k="${at(id + "-p-" + n)}" data-f>${at(n)}</span>`).join("")}</div></div>` : ""}</div>`;
    },
    // a stack (last in, first out) or a queue (first in, first out)
    list(b, id) {
      const it = b.items.map((x, i) => typeof x === "object" ? x : { v: x }), st = b.kind === "stack";
      const one = (x, i) => `<div class="pz-li ${x.cls || ""}" data-k="${at(id + "-" + (x.k === undefined ? x.v : x.k))}" data-f>${pic(x)}<b>${at(x.v)}</b>${x.sub !== undefined ? `<small>${at(x.sub)}</small>` : ""}${state(x.cls)}</div>`;
      return `${cap(b)}<div class="pz-list ${st ? "stack" : b.kind === "plain" ? "" : "queue"}">${it.length ? (st ? it.slice().reverse() : it).map(one).join("") : `<span class="pz-empty">${at(b.empty || "empty")}</span>`}</div>`;
    },
    // names and values
    vars(b, id) { return `${cap(b)}<div class="pz-vars">${b.items.map(([n, v, c]) => `<span class="pz-var ${c || ""}" data-k="${at(id + "-" + n)}"><i>${at(n)}</i><b>${at(v)}</b></span>`).join("")}</div>`; },
    grid(b, id) {
      return `${cap(b)}<div class="pz-scroll"><div class="pz-grid${b.cols ? " nm" : ""}${b.cells.every(r => r.every(x => String(x.v === undefined ? "" : x.v).length < 5)) && (b.cols || []).every(x => String(x).length < 7) ? " eq" : ""}" style="--cols:${(b.cols || b.cells[0]).length}${b.rows ? ";--rl:auto" : ""}">${b.cols ? `${b.rows ? "<i></i>" : ""}${b.cols.map(x => `<i>${at(x)}</i>`).join("")}` : ""}${b.cells.map((r, y) => (b.rows ? `<i class="r">${at(b.rows[y])}</i>` : "") + r.map((x, i) => `<${x.tap ? `button type="button" ${tapA(x.tap, x.lbl || x.v, x.cls, x.v)}` : "div"} class="pz-g ${x.cls || ""}">${pic(x)}${at(x.v === undefined ? "" : x.v)}${mark(x.cls)}${state(x.cls)}</${x.tap ? "button" : "div"}>`).join("")).join("")}</div></div>`;
    },
    table(b, id) {
      return `${cap(b)}<div class="pz-scroll"><table class="pz-t${b.wrap ? " wr" : ""}"><thead><tr>${b.cols.map(c => c === "" ? "<td></td>" : `<th>${at(c)}</th>`).join("")}${b.rows.some(r => r.tap) ? `<th><span class="vh">Choose</span></th>` : ""}</tr></thead><tbody>${b.rows.map((r, i) => `<tr class="${r.cls || ""}" data-k="${at(id + "-" + (r.k === undefined ? i : r.k))}" data-f>${r.cells.map((c, j) => c === null ? `<td class="nul">NULL</td>` : `<td>${j ? "" : pic(r)}${at(c)}${j ? "" : state(r.cls)}</td>`).join("")}${r.tap ? `<td class="pz-tt"><button type="button" ${tapA(r.tap, r.lbl)}>${Ic(r.ic || "close")}</button></td>` : b.rows.some(x => x.tap) ? "<td></td>" : ""}</tr>`).join("")}</tbody></table>${b.rows.length ? "" : `<span class="pz-empty">${at(b.empty || "no rows")}</span>`}</div>`;
    },
    // circles or boxes joined by lines. Positions are in a picture 360 wide and b.h high.
    graph(b, id) {
      const N = Object.fromEntries(b.nodes.map(n => [n.k, n])), W = b.w || 360;
      const box = n => n.pic ? [n.pw || 50, n.pw || 50] : n.box ? [n.bw || Math.max(56, String(n.v).length * 7.4 + 18), n.ic ? 50 : 34] : null, r = n => n.hide ? 0 : n.r || 19;
      // the point where a line from n towards m leaves n's shape
      const edge = (n, m, gap = 0) => { const dx = m.x - n.x, dy = m.y - n.y, d = Math.hypot(dx, dy) || 1, q = box(n), t = q ? Math.min(dx ? q[0] / 2 / Math.abs(dx) : 9, dy ? q[1] / 2 / Math.abs(dy) : 9) * d : r(n); return [n.x + dx / d * (t + gap), n.y + dy / d * (t + gap)]; };
      const f = v => v.toFixed(1);
      // a line that bends (two lines between the same two things), or goes from a thing back to itself
      const bent = (e, k, t, w) => {
        const A = N[e.a], Z = N[e.b]; let p, q, c1, c2, lx, ly;
        if (e.a === e.b) { const h = box(A) ? box(A)[1] / 2 : r(A), up = e.bend < 0 ? 1 : -1; p = [A.x - 11, A.y + up * h * (box(A) ? 1 : .86)]; q = [A.x + 11, p[1] + up * 4]; c1 = [A.x - 30, A.y + up * (h + 34)]; c2 = [A.x + 30, A.y + up * (h + 34)]; lx = A.x; ly = A.y + up * (h + 27); }
        else { const dx = Z.x - A.x, dy = Z.y - A.y, d = Math.hypot(dx, dy) || 1, m = { x: (A.x + Z.x) / 2 - dy / d * e.bend, y: (A.y + Z.y) / 2 + dx / d * e.bend }; p = edge(A, m); q = edge(Z, m, e.dir ? 5 : 0); c1 = [p[0] + (m.x - p[0]) * .67, p[1] + (m.y - p[1]) * .67]; c2 = [q[0] + (m.x - q[0]) * .67, q[1] + (m.y - q[1]) * .67]; lx = (p[0] + q[0]) / 8 + (c1[0] + c2[0]) * .375; ly = (p[1] + q[1]) / 8 + (c1[1] + c2[1]) * .375; }
        const D = `M${p.map(f)}C${c1.map(f)} ${c2.map(f)} ${q.map(f)}`;
        return `<g class="pz-e ${e.cls || ""}" data-k="${at(id + "-e-" + k)}" ${e.tap ? `role="button" tabindex="0" ${tapA(e.tap, e.lbl || `${A.v} to ${Z.v}${t ? ", " + t : ""}`, e.cls, t || undefined)}` : ""}>${e.tap ? `<path class="hit" d="${D}"/>` : ""}<path class="cv" d="${D}"/>${e.dir ? `<path class="ah" d="M-7,-4.5L1,0L-7,4.5Z" transform="translate(${f(q[0])},${f(q[1])}) rotate(${f(Math.atan2(q[1] - c2[1], q[0] - c2[0]) * 180 / Math.PI)})"/>` : ""}${t ? `<rect class="lb" x="${f(lx - w / 2)}" y="${f(ly - 9)}" width="${f(w)}" height="18" rx="6"/><text x="${f(lx)}" y="${f(ly + 4.3)}">${at(t)}</text>` : ""}${e.tap ? HAND(lx + (t ? w / 2 + 6 : 0), ly) : ""}</g>`; };
      const E = (b.edges || []).map(e => { if (e.bend || e.a === e.b) { const t = e.v === undefined ? "" : String(e.v); return bent(e, e.k || e.a + "-" + e.b, t, t.length * 7.5 + 10); } const p = edge(N[e.a], N[e.b]), q = edge(N[e.b], N[e.a], e.dir ? 5 : 0), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, k = e.k || e.a + "-" + e.b, t = e.v === undefined ? "" : String(e.v), w = t.length * 7.5 + 10;
        return `<g class="pz-e ${e.cls || ""}" data-k="${at(id + "-e-" + k)}" ${e.tap ? `role="button" tabindex="0" ${tapA(e.tap, e.lbl || `${N[e.a].v} to ${N[e.b].v}${t ? ", " + t : ""}`, e.cls, t || undefined)}` : ""}>${e.tap ? `<line class="hit" x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}"/>` : ""}<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}"/>${e.dir ? `<path class="ah" d="M-7,-4.5L1,0L-7,4.5Z" transform="translate(${f(q[0])},${f(q[1])}) rotate(${f(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI)})"/>` : ""}${t ? `<rect class="lb" x="${f(mx - w / 2)}" y="${f(my - 9)}" width="${f(w)}" height="18" rx="6"/><text x="${f(mx)}" y="${f(my + 4.3)}">${at(t)}</text>` : ""}${e.tap ? HAND(mx + (t ? w / 2 + 6 : 0), my) : ""}</g>`; }).join("");
      const label = (n, q) => { const two = n.sub !== undefined && n.sub !== "", up = n.lab === "top", lf = n.lab === "left", x = up ? 0 : (q[0] / 2 + 6) * (lf ? -1 : 1), y = up ? -q[1] / 2 - (two ? 20 : 6) : two ? -2 : 4.6, st = up ? "" : ` style="text-anchor:${lf ? "end" : "start"}"`, lw = Math.max(String(n.v).length * 7.4, two ? String(n.sub).length * 6.4 : 0) + 16; return `${n.tap && !up ? `<rect class="lh" x="${lf ? x - lw + 4 : x - 8}" y="-14" width="${lw}" height="28"/>` : ""}<text class="pn" x="${x}" y="${y}"${st}>${at(n.v)}</text>${two ? `<text class="sub" x="${x}" y="${y + 14}"${st}>${at(n.sub)}</text>` : ""}`; };
      const ND = b.nodes.filter(n => !n.hide).map(n => { const q = box(n), sy = q ? q[1] / 2 + (n.pic ? 28 : 14) : r(n) + 14;
        return `<g class="pz-n ${n.cls || ""}" data-k="${at(id + "-n-" + n.k)}" style="transform:translate(${f(n.x)}px,${f(n.y)}px)" ${n.tap ? `role="button" tabindex="0" ${tapA(n.tap, n.lbl || (n.sub ? n.v + ", " + n.sub : n.v), n.cls, n.v, n.sub)}` : CLS[n.cls] ? `role="img" aria-label="${at([n.v, n.sub, CLS[n.cls]].filter(x => x !== undefined && x !== "").join(", "))}"` : ""}>${q ? `<rect x="${-q[0] / 2}" y="${-q[1] / 2}" width="${q[0]}" height="${q[1]}" rx="9"/>` : `<circle r="${r(n)}"/>`}${n.ic ? Ic(n.ic).replace("<svg ", '<svg x="-9" y="-20" width="18" height="18" ') : ""}${n.pic ? picAt(n.pic, -q[0] / 2 + 6, -q[1] / 2 + 6, q[0] - 12) : ""}${n.pic && n.lab ? label(n, q) : `<text${n.pic ? ' class="pn"' : ""} y="${n.pic ? q[1] / 2 + 14 : n.ic ? 16 : 4.6}">${at(n.v)}</text>${n.sub !== undefined && n.sub !== "" ? `<text class="sub" y="${sy}">${at(n.sub)}</text>` : ""}`}${n.cls === "ok" || n.cls === "bad" ? `<g class="mk" transform="translate(${q ? q[0] / 2 - 2 : r(n) * .74},${q ? -q[1] / 2 + 2 : -r(n) * .74})"><circle r="7"/><path d="${n.cls === "ok" ? "M-3,0L-1,2.4L3,-2.4" : "M-2.4,-2.4L2.4,2.4M2.4,-2.4L-2.4,2.4"}"/></g>` : ""}${n.tap ? HAND(q ? 1 - q[0] / 2 : -r(n) * .76, q ? 1 - q[1] / 2 : -r(n) * .76) : ""}</g>`; }).join("");
      // messages travelling along a line; the key must be new each time one is sent, so that it moves again
      const M = (b.msgs || []).map(m => { const p = edge(N[m.a], N[m.b], 6), q = edge(N[m.b], N[m.a], N[m.b].pic ? 20 : 13), w = String(m.v).length * 6.8 + 14, z = m.stop ? [p[0] + (q[0] - p[0]) * m.stop, p[1] + (q[1] - p[1]) * m.stop] : q, cx = Math.max(w / 2 + 1, Math.min(W - w / 2 - 1, z[0]));
        return `<g class="pz-m ${m.cls || ""}" data-k="${at(id + "-m-" + m.k)}" style="--ax:${f(p[0])}px;--ay:${f(p[1])}px;transform:translate(${f(cx)}px,${f(z[1])}px)"><rect x="${f(-w / 2)}" y="-11" width="${f(w)}" height="22" rx="11"/><text y="4">${at(m.v)}</text></g>`; }).join("");
      const h = b.h || Math.max(...b.nodes.map(n => n.y + (n.pic ? 16 + (n.sub ? 14 : 0) : 0))) + 40;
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
      // the name of a dot stands above it, on the side with more room. If another name is there already: below it, or on the other side
      const took = [], name = d => {
        const x = X(d.x), y = cl(Y(d.y)), w = String(d.v).length * 6.6, left = x > W - 60, spots = [[left, -9], [left, 17], [!left, -9], [!left, 17]].map(([l, dy]) => [l, dy, l ? x - 12 - w : x + 12, y + dy - 10]);
        const [l, dy, bx, by] = spots.find(([, , bx, by], i) => (!i || bx > 0 && bx + w < W && by > 0 && by < H - bt - 8) && !took.some(t => Math.min(t[0] + t[2], bx + w) - Math.max(t[0], bx) > 1 && Math.abs(t[1] - by) < 12)) || spots[0]; took.push([bx, by, w]);
        return `<text class="sub" x="${l ? -12 : 12}" y="${dy}" style="text-anchor:${l ? "end" : "start"}">${at(d.v)}</text>`;
      };
      return `${cap(b)}<svg class="pz-svg pz-plot" viewBox="0 0 ${W} ${H}" style="--mw:${b.mw || 600}px" role="group" aria-label="${at(b.alt || b.cap || "Chart")}"><clipPath id="${id}-cp"><rect x="${l - 7}" y="0" width="${W - l + 7}" height="${H - bt + 8}"/></clipPath>${tx.map(v => `<line class="tk" x1="${X(v).toFixed(1)}" x2="${X(v).toFixed(1)}" y1="8" y2="${H - bt}"/><text class="sub" x="${X(v).toFixed(1)}" y="${H - bt + 13}">${n(v)}</text>`).join("")}${ty.map(v => `<line class="tk" x1="${l}" x2="${W - 10}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="sub e" x="${l - 5}" y="${(Y(v) + 4).toFixed(1)}">${n(v)}</text>`).join("")}<g clip-path="url(#${id}-cp)">${(b.lines || []).map((q, i) => `<path class="pl ${q.cls || ""}" data-k="${id}-l${i}" d="${q.pts.map((p, j) => (j ? "L" : "M") + X(p[0]).toFixed(1) + "," + cl(Y(p[1])).toFixed(1)).join("")}"/>`).join("")}${(b.dots || []).map((d, i) => `<g class="pz-n ${d.cls || ""}" data-k="${at(id + "-d-" + (d.k === undefined ? i : d.k))}" style="transform:translate(${X(d.x).toFixed(1)}px,${cl(Y(d.y)).toFixed(1)}px)"><circle r="${d.r ?? 7}"/>${d.v !== undefined ? name(d) : ""}</g>`).join("")}</g>${b.xn ? `<text class="sub" x="${(l + W) / 2}" y="${H - 1}">${at(b.xn)}</text>` : ""}${b.tap ? `<rect class="pz-hit" data-plot='${JSON.stringify([l, W - 10, 8, H - bt, x0, x1, y0, y1])}' x="${l}" y="8" width="${W - l - 10}" height="${H - bt - 8}"/>` : ""}</svg>`;
    },
    // columns of cards: sorting, matching, what goes where. A card glides when it changes column
    buckets(b, id) {
      return `${cap(b)}<div class="pz-bk">${b.cols.map((c, i) => `<div class="pz-bc ${c.cls || ""}" data-k="${at(id + "-c" + i)}">${c.tap ? `<button type="button" class="pz-bn" ${tapA(c.tap, c.lbl || "Put it in: " + c.n, c.cls, c.n)}>${pic(c)}${at(c.n)}</button>` : `<div class="pz-bn">${pic(c)}${at(c.n)}</div>`}${c.items.map(x => `<${x.tap ? `button type="button" ${tapA(x.tap, x.lbl || x.v, x.cls, x.v, x.sub)}` : "div"} class="pz-card ${x.pic ? "wp " : ""}${x.cls || ""}" data-k="${at(id + "-" + (x.k === undefined ? x.v : x.k))}" data-f>${pic(x)}<span>${at(x.v)}</span>${x.sub !== undefined ? `<small>${at(x.sub)}</small>` : ""}${mark(x.cls)}${state(x.cls)}</${x.tap ? "button" : "div"}>`).join("") || `<span class="pz-empty">${at(c.empty || "empty")}</span>`}</div>`).join("")}</div>`;
    },
    // people (or programs) talking: me: true is on the right
    chat(b, id) {
      return `${cap(b)}<div class="pz-chat">${b.items.map((x, i) => `<div class="pz-bub ${x.pic ? "wp " : ""}${x.me ? "me" : ""} ${x.cls || ""}" data-k="${at(id + "-" + (x.k === undefined ? i : x.k))}" data-f>${pic(x)}${x.who ? `<i>${at(x.who)}</i>` : ""}<span>${at(x.v)}</span>${x.sub !== undefined ? `<small>${at(x.sub)}</small>` : ""}${mark(x.cls)}${state(x.cls)}</div>`).join("") || `<span class="pz-empty">${at(b.empty || "nobody has spoken yet")}</span>`}</div>`;
    },
    // who sends what to whom, from top to bottom in time
    seq(b, id) {
      const W = 360, n = b.who.length, X = i => n < 2 ? W / 2 : 44 + (W - 88) * i / (n - 1), rh = b.rh || 36, H = 40 + b.msgs.length * rh + 10, f = v => v.toFixed(1);
      return `${cap(b)}<svg class="pz-svg pz-seq" viewBox="0 0 ${W} ${H}" style="--mw:${b.mw || 560}px" role="group" aria-label="${at(b.alt || b.cap || "Messages in order")}">${b.who.map((w, i) => { const q = typeof w === "object" ? w : { v: w }, bw = Math.min(n < 2 ? 200 : (W - 88) / (n - 1) - 6, Math.max(52, String(q.v).length * 7.4 + 16)); return `<line class="lf" x1="${f(X(i))}" x2="${f(X(i))}" y1="30" y2="${H}"/><g class="pz-n ${q.cls || ""}" data-k="${at(id + "-w" + i)}" style="transform:translate(${f(X(i))}px,17px)"><rect x="${f(-Math.min(bw, 86) / 2)}" y="-14" width="${f(Math.min(bw, 86))}" height="28" rx="8"/><text y="4.6">${at(q.v)}</text></g>`; }).join("")}${b.msgs.map((m, i) => { const y = 40 + i * rh + 20, k = at(id + "-" + (m.k === undefined ? i : m.k)); if (m.a === m.b || m.b === undefined) { const w = Math.min(W - 8, String(m.v).length * 6.6 + 18), x = Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, X(m.a))); return `<g class="pz-e note ${m.cls || ""}" data-k="${k}"><rect x="${f(x - w / 2)}" y="${y - 15}" width="${f(w)}" height="22" rx="7"/><text x="${f(x)}" y="${y}">${at(m.v)}</text></g>`; }
        const a = X(m.a), z0 = X(m.b), d = z0 > a ? 1 : -1, z = m.stop ? a + (z0 - a) * m.stop : z0 - d * 3, w = String(m.v).length * 6.5 / 2 + 3, x = Math.max(w, Math.min(W - w, (a + z) / 2)); return `<g class="pz-e ${m.cls || ""}" data-k="${k}"><line x1="${f(a)}" x2="${f(z)}" y1="${y}" y2="${y}"/>${m.stop ? `<path class="xx" d="M${f(z - 5)},${y - 5}L${f(z + 5)},${y + 5}M${f(z + 5)},${y - 5}L${f(z - 5)},${y + 5}"/>` : `<path class="ah" d="M-7,-4.5L1,0L-7,4.5Z" transform="translate(${f(z)},${y})${d < 0 ? " rotate(180)" : ""}"/>`}<text class="sub" x="${f(x)}" y="${y - 6}">${at(m.v)}</text></g>`; }).join("")}</svg>`;
    },
    // lengths to compare. log: true when the values are thousands of times apart (say so in cap)
    bars(b, id) {
      const mx = b.max || Math.max(...b.items.map(x => x.v), 1e-9), len = v => v <= 0 ? 0 : b.log ? Math.max(1.5, 100 * Math.log10(1 + 9 * v / (b.min || 1)) / Math.log10(1 + 9 * mx / (b.min || 1))) : Math.min(100, 100 * v / mx);
      return `${cap(b)}<div class="pz-bars">${b.items.map((x, i) => `<div class="pz-br ${x.cls || ""}" data-k="${at(id + "-" + (x.k === undefined ? i : x.k))}" data-f><span class="pz-bl">${pic(x)}${at(x.n)}</span><span class="pz-bt"><i style="width:${len(x.v).toFixed(1)}%"></i></span><b>${at(x.show === undefined ? +(+x.v).toFixed(2) : x.show)}</b>${state(x.cls)}</div>`).join("")}</div>`;
    },
    // lines of text, one under the other: a log, a file, output, the parts of an answer
    lines(b, id) {
      return `${cap(b)}<div class="pz-lines ${b.prose ? "prose" : ""}">${b.items.map((x, i) => { const q = typeof x === "object" ? x : { v: x }; return `<${q.tap ? `button type="button" ${tapA(q.tap, q.lbl || q.v, q.cls, b.num ? i + 1 : undefined, q.v, q.sub)}` : "div"} class="pz-ln ${q.cls || ""}" data-k="${at(id + "-" + (q.k === undefined ? i : q.k))}" data-f>${b.num ? `<i>${i + 1}</i>` : ""}${pic(q)}<span>${at(q.v) || " "}</span>${q.sub !== undefined ? `<small>${at(q.sub)}</small>` : ""}${state(q.cls)}</${q.tap ? "button" : "div"}>`; }).join("") || `<span class="pz-empty">${at(b.empty || "nothing yet")}</span>`}</div>`;
    },
    // memory while functions run: one box per call, with its own names. Newest on top
    frames(b, id) {
      return `${cap(b)}<div class="pz-frames">${b.items.map((x, i) => [x, i]).reverse().map(([x, i]) => `<div class="pz-fr ${x.cls || ""}" data-k="${at(id + "-" + (x.k === undefined ? i : x.k))}" data-f><div class="pz-fn">${at(x.n)}${state(x.cls)}</div><div class="pz-vars">${x.vars.map(([n, v, c]) => `<span class="pz-var ${c || ""}" data-k="${at(id + "-" + i + "-" + n)}"><i>${at(n)}</i><b>${at(v)}</b></span>`).join("") || `<span class="pz-empty">no names yet</span>`}</div></div>`).join("")}</div>`;
    },
    // free drawing in the lesson's own coordinates (y goes up, unless down: true)
    scene(b, id) {
      const W = 360, H = b.h || 260, m = b.axes ? 26 : 6, [x0, x1] = b.x, [y0, y1] = b.y, X = v => m + (W - m - 8) * (v - x0) / (x1 - x0), Y = v => b.down ? 8 + (H - m - 8) * (v - y0) / (y1 - y0) : 8 + (H - m - 8) * (1 - (v - y0) / (y1 - y0)), f = v => v.toFixed(1), n = v => String(+v.toFixed(2)), st = c => c.fill || c.line ? ` style="${c.fill ? `fill:${at(c.fill)};` : ""}${c.line ? `stroke:${at(c.line)}` : ""}"` : "";
      const sh = (c, i) => { const k = at(id + "-" + (c.k === undefined ? i : c.k)), mid = L => [L.reduce((a, p) => a + X(p[0]), 0) / L.length, L.reduce((a, p) => a + Y(p[1]), 0) / L.length], hp = () => c.pts ? mid(c.pts) : c.a ? mid([c.a, c.b]) : c.s === "pic" ? [X(c.x) + (c.r || 40) / 2 + 3, Y(c.y) + (c.r || 40) / 2 + 3] : [X(c.x) + (c.r && c.s !== "dot" ? Math.abs(X(x0 + c.r) - X(x0)) * .7 : 9), Y(c.y) + (c.r && c.s !== "dot" ? Math.abs(X(x0 + c.r) - X(x0)) * .7 : 9)],
        g = h => `<g class="pz-s ${c.cls || ""} ${c.s}" data-k="${k}"${c.k !== undefined && c.x !== undefined ? ` data-g="${f(X(c.x))},${f(Y(c.y))}"` : ""} ${c.tap ? `role="button" tabindex="0" ${tapA(c.tap, c.lbl || c.v, c.cls, c.v)}` : ""}>${h}${c.tap ? HAND(...hp()) : ""}</g>`;
        if (c.s === "poly") return g(`<path d="${c.pts.map((p, j) => (j ? "L" : "M") + f(X(p[0])) + "," + f(Y(p[1]))).join("")}${c.open ? "" : "Z"}"${c.open ? ' class="op"' : ""}${st(c)}/>`);
        if (c.s === "line" || c.s === "arrow") { const p = [X(c.a[0]), Y(c.a[1])], q = [X(c.b[0]), Y(c.b[1])]; return g(`<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}"${st(c)}/>${c.s === "arrow" ? `<path class="ah" d="M-8,-5L1,0L-8,5Z" transform="translate(${f(q[0])},${f(q[1])}) rotate(${f(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI)})"/>` : ""}${c.v !== undefined ? `<text class="sub" x="${f((p[0] + q[0]) / 2)}" y="${f((p[1] + q[1]) / 2 - 7)}">${at(c.v)}</text>` : ""}`); }
        if (c.s === "pic") { const z = c.r || 40; return g(`${c.cls || c.tap ? `<rect class="pf" x="${f(X(c.x) - z / 2 - 5)}" y="${f(Y(c.y) - z / 2 - 5)}" width="${z + 10}" height="${z + 10}" rx="10"/>` : ""}${picAt(c.pic, f(X(c.x) - z / 2), f(Y(c.y) - z / 2), z)}${c.v !== undefined ? `<text class="sub" x="${f(X(c.x))}" y="${f(Y(c.y) + z / 2 + 17)}">${at(c.v)}</text>` : ""}`); }
        if (c.s === "text") return g(`<text x="${f(X(c.x))}" y="${f(Y(c.y) + 4)}">${at(c.v)}</text>`);
        const R = c.s === "dot" ? c.r || 6 : Math.abs(X(x0 + c.r) - X(x0)); return g(`<circle cx="${f(X(c.x))}" cy="${f(Y(c.y))}" r="${f(R)}"${st(c)}/>${c.v !== undefined ? `<text class="sub" x="${f(X(c.x))}" y="${f(Y(c.y) - R - 5)}">${at(c.v)}</text>` : ""}`); };
      const tk = (a, z, t) => t || [a, (a + z) / 2, z];
      return `${cap(b)}<svg class="pz-svg pz-scene" viewBox="0 0 ${W} ${H}" style="--mw:${b.mw || 540}px" role="group" aria-label="${at(b.alt || b.cap || "Drawing")}">${b.axes ? tk(x0, x1, b.xt).map(v => `<line class="tk" x1="${f(X(v))}" x2="${f(X(v))}" y1="8" y2="${H - m}"/><text class="sub" x="${f(X(v))}" y="${H - m + 14}">${n(v)}</text>`).join("") + tk(y0, y1, b.yt).map(v => `<line class="tk" x1="${m}" x2="${W - 8}" y1="${f(Y(v))}" y2="${f(Y(v))}"/><text class="sub e" x="${m - 4}" y="${f(Y(v) + 4)}">${n(v)}</text>`).join("") : ""}${b.tap ? `<rect class="pz-hit" data-plot='${JSON.stringify([m, W - 8, 8, H - m, x0, x1, ...(b.down ? [y1, y0] : [y0, y1]), "scene"])}' x="${m}" y="8" width="${W - m - 8}" height="${H - m - 8}"/>` : ""}${b.shapes.filter(Boolean).map(sh).join("")}</svg>`;
    },
    // a small picture made of coloured squares. rows: [["#rrggbb" or null, …], …], at most 40 by 40
    pixels(b, id) {
      const h = b.rows.length, w = b.rows[0].length, z = 10; let g = "";
      b.rows.forEach((r, y) => { for (let x = 0; x < w;) { let e = x + 1; while (e < w && r[e] === r[x]) e++; if (r[x]) g += `<rect x="${x * z}" y="${y * z}" width="${(e - x) * z}" height="${z}" fill="${at(r[x])}"/>`; x = e; } });
      if (b.lines !== false && w <= 24) { let d = ""; for (let x = 0; x <= w; x++) d += `M${x * z},0V${h * z}`; for (let y = 0; y <= h; y++) d += `M0,${y * z}H${w * z}`; g += `<path class="gl" d="${d}"/>`; }
      return `${cap(b)}<svg class="pz-svg pz-pix" viewBox="0 0 ${w * z} ${h * z}" style="--mw:${b.mw || Math.min(420, w * 26)}px" role="img" aria-label="${at(b.alt || b.cap || "Picture")}" shape-rendering="crispEdges">${g}${(b.mark || []).map(([x, y]) => `<rect class="mk" x="${x * z + .5}" y="${y * z + .5}" width="${z - 1}" height="${z - 1}"/>`).join("")}${b.tap ? `<rect class="pz-hit" data-plot='${JSON.stringify([0, w * z, 0, h * z, 0, w, h, 0, "pixels"])}' width="${w * z}" height="${h * z}"/>` : ""}</svg>`;
    },
    text(b) { return `${cap(b)}<div class="pz-text ${b.cls || ""}">${at(b.v)}</div>`; },
  };
  // signs: the boards that need the sign at some step of this run, so that it doesn't come and go. few: only what the simple view shows. With more than 6 things to press, one sign above the picture replaces the small hands
  const kinds = b => {
    if (b.t === "table") return "the button in a row"; if (b.t !== "graph") return ({ cells: "any box", grid: "any square", buckets: "any card", lines: "any line", scene: "a part of the picture" })[b.t] || "any of these";
    const N = b.nodes.filter(n => n.tap), k = [N.some(n => n.pic) && "a picture", N.some(n => !n.box && !n.pic) && "a circle", N.some(n => n.box && !n.pic) && "a box", (b.edges || []).some(e => e.tap) && "a line"].filter(Boolean); return k.join(" or ");
  };
  const crowd = (b, n) => n > (b.can && (b.t === "grid" || b.t === "cells") ? 4 : 6);   // hands on small boxes side by side are in the way sooner
  const boardsHTML = (list, few, signs) => list.filter(Boolean).map((b, i) => {
    if (few && b.more) return ""; const id = "b" + (b.k || i), h = B[b.t](b, id), n = (h.match(/ data-tap=/g) || []).length, any = h.includes(" data-plot="), many = crowd(b, n) || any || n && b.t === "table" || n && signs && signs.has(id);
    return `<div class="pz-b t-${b.t}${b.half ? " half" : ""}${n || any ? " can" : ""}${many ? " many" : ""}" data-k="${at(id)}">${many ? `<div class="pz-can">${Ic("press")} ${b.can ? at(b.can) : any ? "Press anywhere in the picture" : "Press " + kinds(b)}</div>` : ""}${h}</div>`; }).join("");

  // ---------- drawing: change only what is different, so that things glide instead of jumping ----------
  const put = (a, m, cur) => { try { a.moveBefore(m, cur); } catch (e) { a.insertBefore(m, cur); } };   // moveBefore (newer browsers) lets a thing glide on while its place in the page changes
  function morph(a, b, top) {   // top: only the contents, not the element itself
    if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
    if (!top) for (const t of [...b.attributes]) if (a.getAttribute(t.name) !== t.value) a.setAttribute(t.name, t.value);
    if (!top) for (const t of [...a.attributes]) if (!b.hasAttribute(t.name)) a.removeAttribute(t.name);
    const key = n => n.nodeType === 1 && n.getAttribute("data-k"), K = new Map(), stay = new Set([...b.children].map(key));
    // what is gone goes first: otherwise everything after it would be put in again, and what is put in again jumps
    for (const c of [...a.children]) if (key(c)) { if (stay.has(key(c))) K.set(key(c), c); else c.remove(); }
    let cur = a.firstChild;
    for (const n of [...b.childNodes]) {
      const k = key(n); let m = null;
      if (k) { m = K.get(k); if (m && m.nodeName !== n.nodeName) m = null; }
      else if (cur && !key(cur) && cur.nodeType === n.nodeType && cur.nodeName === n.nodeName) m = cur;
      if (m) { if (m === cur) cur = cur.nextSibling; else put(a, m, cur); morph(m, n); }
      else { a.insertBefore(n, cur); if (k) n._new = true; }
    }
    while (cur) { const x = cur.nextSibling; cur.remove(); cur = x; }
  }
  const calm = () => typeof smooth === "function" && !smooth();
  function paint(stage, html, first) {
    const box = document.createElement("div"); box.innerHTML = html;
    if (first || calm()) { morph(stage, box, true); return; }
    const old = new Map(); stage.querySelectorAll("[data-f]").forEach(e => old.set(e.dataset.k, e.getBoundingClientRect()));
    const spot = new Map(); stage.querySelectorAll("[data-g]").forEach(e => spot.set(e.dataset.k, e.dataset.g));   // things in a scene: where they were
    const wasNew = new Set([...stage.querySelectorAll("[data-k]")]);
    const s0 = stage.getBoundingClientRect(); morph(stage, box, true); const s1 = stage.getBoundingClientRect();
    const mv = new Map(), jobs = [];
    stage.querySelectorAll("[data-f]").forEach(e => {
      const o = old.get(e.dataset.k); if (!o) { if (!wasNew.has(e)) jobs.push([e, null]); return; }
      const r = e.getBoundingClientRect(), up = e.parentElement.closest("[data-f]"), u = up && mv.get(up) || [0, 0];
      const d = [o.left - s0.left - (r.left - s1.left), o.top - s0.top - (r.top - s1.top)]; mv.set(e, d);
      const x = d[0] - u[0], y = d[1] - u[1]; if (Math.abs(x) > 1 || Math.abs(y) > 1) jobs.push([e, x, y]);
    });
    stage.querySelectorAll("[data-g]").forEach(e => { const o = spot.get(e.dataset.k); if (!o || o === e.dataset.g) return; const [a, b] = o.split(",").map(Number), [c, d] = e.dataset.g.split(",").map(Number); e.animate([{ transform: `translate(${a - c}px,${b - d}px)` }, { transform: "none" }], { duration: 350, easing: "cubic-bezier(.2,.7,.3,1)" }); });
    for (const [e, x, y] of jobs) e.animate(x === null ? [{ opacity: 0, transform: "scale(.85)" }, { opacity: 1, transform: "none" }] : [{ transform: `translate(${x / (e.currentCSSZoom || 1)}px,${y / (e.currentCSSZoom || 1)}px)` }, { transform: "none" }], { duration: x === null ? 200 : 320, easing: "cubic-bezier(.2,.7,.3,1)" });
  }

  // ---------- the box in the lesson ----------
  let QUIZ = true, SPEED = 1;                          // kept while the app is open
  // which parts are open (Details, Code, Change it, Challenges, How to think) is remembered for every lesson.
  // Settings → Interactive parts decides how it starts: "simple" is all closed, "all" is all open
  const SECS = ["more", "code", "change", "goals", "think"];
  let UI = null;
  const ui = () => { if (!UI) UI = typeof store === "undefined" ? {} : store.get("pz", {}); const base = typeof SET === "undefined" ? "simple" : SET.play; if (UI.base !== base || !UI.open) { UI.base = base; UI.open = {}; delete UI.full; } return UI; };
  const saveUI = () => { if (typeof store !== "undefined") store.set("pz", UI); };
  const open = s => { const u = ui(); return s in u.open ? !!u.open[s] : u.base === "all"; };
  const fullCode = () => { const u = ui(); return u.full === undefined ? u.base === "all" : u.full; };
  const MEM = {};                                       // each lesson's input and step, so that coming back continues
  // a reload (a phone does it by itself when it needs the room) goes on at the same step: kept for this tab only
  const KEPT = "tic-pz", starts = P => ({ goals: Object.fromEntries((P.goals || []).map((g, k) => [k, played()[P.id + "#g" + k] ? 1 : 0]).filter(x => x[1])), stage: 0, goal: -1, score: { r: 0, n: 0 } });
  const CARRY = ["stage", "goal", "round", "rounds", "score", "started", "eq", "ready", "seen", "note", "tab"];
  const kept = P => { try { const k = JSON.parse(sessionStorage.getItem(KEPT)); if (!k || k.id !== P.id) return null; const n = run(P, k.inp).steps.length, m = Object.assign(starts(P), { inp: k.inp, i: Math.min(k.i, n - 1), answered: new Set(k.answered) }); for (const c of CARRY) if (k[c] !== undefined && k[c] !== null) m[c] = k[c]; return m; } catch (e) { return null; } };
  const keepNow = () => { const m = HERE && HERE.root.isConnected && MEM[HERE.id]; try { if (!m) return; const S = (m.R || { steps: [] }).steps, W = m.showing; let i = W ? 1e6 : m.i; const g = !W && S[i] ? S[i].g : 0; while (!W && i > 0 && S[i] && S[i].g > 0) i--; const o = { id: HERE.id, inp: W ? m.before : m.inp, i, answered: [...m.answered || []].filter(x => x <= i) }; for (const c of CARRY) o[c] = m[c]; if (W || g) o.note = ""; sessionStorage.setItem(KEPT, JSON.stringify(o)); } catch (e) { /* no storage: it starts over */ } };
  if (typeof addEventListener === "function" && typeof document !== "undefined") { addEventListener("pagehide", keepNow); document.addEventListener("visibilitychange", () => { if (document.hidden) keepNow(); }); }
  const SP = [.6, 1, 1.8], SPN = { .6: "Slow", 1: "Normal", 1.8: "Fast" };
  const canPress = P => !!(P.tap || P.acts);
  // the four stages, as people learn: see it, do it with help, change one thing, then make it your own. All of them can be opened at any time
  const STAGES = ["Watch", "Your turn", "Change it", "On your own"];
  // the second example, for "Your turn": the lesson's own, or the first ready example that is long enough and asks something, or the first one again
  const turnOf = P => { const fine = inp => { if (P.check && P.check(copy(inp))) return false; const S = run(P, inp).steps; return S.length > 4 && S.some(s => s.ask); }; if (P.turn) return { inp: P.turn.inp, t: P.turn }; const t = (P.tries || []).find(t => fine(t.inp)); return t ? { inp: t.inp, name: t.n } : { inp: P.start, same: true }; };
  // a picture in which nothing can be pressed: while it is only watched, and while the questions lead
  const still = x => Array.isArray(x) ? x.map(still) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== "tap").map(([k, v]) => [k, still(v)])) : x;
  // what has been played is saved with the rest of the progress: pzd = { lesson: when its end was first reached, "lesson#g0": when challenge 0 was done }
  const played = () => typeof store === "undefined" ? {} : store.get("pzd", {});
  const keep = (k, id) => { if (typeof store === "undefined") return; const d = played(); if (d[k]) return; d[k] = Date.now(); store.set("pzd", d); if (typeof document !== "undefined") document.dispatchEvent(new CustomEvent("tic:play", { detail: { id } })); };
  const progress = id => { const d = played(), n = ((PLAYS[id] || {}).goals || []).length; return { done: !!d[id], goals: [...Array(n).keys()].filter(k => d[id + "#g" + k]).length, of: n }; };
  // in the lesson there is only a small card: the picture as it begins, one sentence on what it is, and Play. Everything else is in a window of its own
  function html(P) {
    return `<section class="pz" data-play="${P.id}" aria-label="Interactive part">
  <div class="pz-h"><h2 class="hsh">${typeof Sh === "undefined" ? "" : Sh("play")}Play with it</h2></div>
  <div class="pz-pre"><div class="pz-look" aria-hidden="true"><div class="pz-mini" inert></div></div>
    <div class="pz-abt"><b class="pz-pn"></b><p class="pz-one"></p><div class="pz-pb"><button type="button" class="go" data-p="open" aria-haspopup="dialog"></button><span class="pz-did"></span></div></div></div>
</section>`;
  }
  // the window: on the left the four stages, what is going on now, what happened before, and at the bottom the tools (Details, Code, ...); on the right the picture with its buttons. On a phone the picture is on top and the tools come in a sheet
  function winHTML(P) {
    const li = L => `<ul>${L.map(x => `<li>${x}</li>`).join("")}</ul>`, n = (P.goals || []).length, rows = P.map.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("");
    const tab = (k, name) => `<button type="button" data-sec="${k}" aria-expanded="false">${name}</button>`;
    const icon = (k, ic, t) => `<button type="button" class="icon" data-p="${k}" aria-label="${t}" title="${t}">${Ic(ic)}</button>`;
    const map = `<table class="pz-t"><thead><tr><th>In daily life</th><th>${P.second ? view2(P)[0] : "In code"}</th></tr></thead><tbody>${rows}</tbody></table>`;
    return `<div class="pz-box" tabindex="-1">
    <div class="pz-top"><b class="pz-name"></b><span class="pz-n0"></span>${icon("how", "help", "How to play")}${icon("close", "close", "Close")}</div>
    <div class="pz-bar" role="group" aria-label="The four stages">${STAGES.map((t, k) => `<button type="button" data-st="${k}"><i class="pz-lf" aria-hidden="true"></i><span>${t}</span></button>`).join("")}</div>
    <div class="pz-words">
      <div class="pz-what" aria-live="polite"></div>
      <div class="pz-now"><p class="pz-note" aria-live="polite" hidden></p><p class="pz-say" aria-live="polite"></p>
      <div aria-live="polite"><div class="pz-ask" hidden></div></div>
      <div class="pz-end" hidden><div class="pz-got"></div><div class="pz-eq" aria-live="polite"></div></div></div>
      <div class="pz-past" hidden><h3>So far</h3><ol></ol></div>
    </div>
    <div class="pz-mid">
      <div class="pz-pic"><div class="pz-scr"><div class="pz-stage"></div></div><p class="pz-tip" role="status" hidden></p></div>
      <i class="pz-dots" aria-hidden="true"><b></b></i>
      <div class="pz-turn" hidden><div class="pz-acts"></div></div>
      <div class="pz-ctl">${icon("back", "back", "Step back")}<button type="button" class="go" data-p="on" hidden></button><button type="button" class="go" data-p="next">Next ${Ic("fwd")}</button>${icon("play", "play", "Play")}<button type="button" class="go" data-p="start">${Ic("play")} Start watching</button>${canPress(P) ? `<button type="button" class="pz-link" data-p="which">${Ic("press")} <span>What can I press?</span></button>` : ""}<button type="button" class="pz-more" data-p="more" aria-expanded="false">${Ic("layout")} <span>More</span></button></div>
    </div>
    <div class="pz-side shut" role="group" aria-label="More">
      <div class="pz-plus${view2(P)[0].length > 5 ? " lg" : ""}" role="group" aria-label="What to show">${tab("more", "Details")}${tab("code", view2(P)[0])}${tab("change", "Change it")}${n ? tab("goals", `Challenges <i class="pz-gn"></i>`) : ""}${tab("think", "How to think")}</div>
      <div class="pz-secs">
        <div class="pz-chg" data-s="change" role="group" aria-label="Change it"><div class="pz-in"></div></div>
        ${n ? `<div class="pz-goals" data-s="goals" role="group" aria-label="Challenges"><ul></ul></div>` : ""}
        <div data-s="code" role="group" aria-label="${view2(P)[0]}"><div class="pz-code"></div>${P.code ? "" : `<p class="pz-real">The picture and the sentences now use the real names.</p>${map}`}</div>
        <div class="pz-opt" data-s="more" role="group" aria-label="Details"><div class="pz-row">${icon("first", "first", "Back to the start")}<input type="range" class="pz-scrub" min="0" value="0" aria-label="Step"></div><button type="button" data-p="speed" class="pz-link"></button><label><input type="checkbox" data-p="quiz"> Ask me what happens next</label></div>
        <div class="pz-think" data-s="think" role="group" aria-label="How to think"><div class="pz-foot"><div><h3>How to think</h3>${li(P.think)}</div><div><h3>Where you meet this in life</h3>${li(P.life)}</div></div>
          <details class="pz-map fd"><summary>How the everyday picture matches ${P.second ? "the real thing" : "the code"}</summary>${map}${P.limit ? `<p class="small"><b>Where the picture stops being true:</b> ${P.limit}</p>` : ""}</details></div>
      </div>
    </div>
  </div>`;
  }
  // the pieces of a Python program: every function (and every method of a long class) by itself. [[first line, last line], …], from 1
  function pieces(src) {
    const L = src.split("\n"), out = [], cut = (a, b, re) => { const at0 = []; for (let i = a; i <= b; i++) if (re.test(L[i - 1])) { let k = i; while (k > a && /^\s*(@|#)/.test(L[k - 2]) && L[k - 2].search(/\S/) === L[i - 1].search(/\S/)) k--; at0.push(k); } return at0; };
    const top = []; L.forEach((l, i) => { if (/^\S/.test(l) && !/^[)\]}]/.test(l) && (/^(def|class|async def)\b/.test(l) || i === 0 || !top.length || (/^(def|class|async def|@)/.test(L[top[top.length - 1] - 1]) && !/^@/.test(L[i - 1] || "") && !/^@/.test(L[top[top.length - 1] - 1])) || /^@/.test(l))) top.push(i + 1); });
    top.forEach((a, k) => { const b = (top[k + 1] || L.length + 1) - 1; if (/^class\b/.test(L[a - 1]) && b - a > 16) { const m = cut(a + 1, b, /^ {4}(async )?def /); if (m.length > 1) { out.push([a, m[0] - 1, "head"]); m.forEach((x, j) => out.push([x, (m[j + 1] || b + 1) - 1, a])); return; } } out.push([a, b]); });
    for (const p of out) while (p[1] > p[0] && !L[p[1] - 1].trim()) p[1]--;
    return out;
  }
  let HERE = null;                                       // the part of the lesson on the page: { id, root, win, open }
  function mount(root, P) {
    const mem = MEM[P.id] = MEM[P.id] || kept(P) || Object.assign({ inp: copy(P.start), i: 0 }, starts(P));
    const c = s => root.querySelector(s), btn = c("[data-p=open]"), first = mem.R || run(P, mem.inp), doc = document.documentElement; let win = null, W = null, hash = "", y = 0, then = null, leaving = null;
    // the card: the picture as it begins. Nothing in it can be pressed
    { const t = say(now(P.story, P.start)).replace(/<[^>]+>/g, ""), one = /^.{24,}?[.!?](?=\s|$)/.exec(t), m = c(".pz-mini"), L = P.draw(copy(first.steps[0].s), { inp: first.inp, code: false, i: 0, end: false }).filter(b => b && !b.more);
      c(".pz-pn").innerHTML = at(say(now(P.name, P.start))); c(".pz-one").textContent = one ? one[0] : t;
      const b = L.find(b => /^(graph|scene|plot|pixels|time|seq)$/.test(b.t)) || L[0]; m.innerHTML = b ? B[b.t](Object.assign({}, b, { cap: "" }), "mini").replace(/ (data-(tap|plot|f|g)|tabindex)(="[^"]*"|='[^']*'|(?=[ >]))/g, "") : ""; m.querySelectorAll(".hd").forEach(e => e.remove());
      // as large as its place allows, never smaller than can be made out: then it fades out at the bottom
      if (typeof ResizeObserver === "function") { const k = c(".pz-look"); new ResizeObserver(() => { const w = k.clientWidth, h = k.clientHeight; if (!w) return; m.style.width = Math.min(w - 24, 440) + "px"; m.style.transform = ""; const H = m.offsetHeight || 1, z = Math.max(.56, Math.min(1, (h - 20) / H)), full = H * z <= h - 18; k.classList.toggle("cut", !full); m.style.transform = `translate(-50%,${full ? Math.round((h - H * z) / 2) : 12}px) scale(${z.toFixed(3)})`; }).observe(k); } }
    const face = () => { const p = progress(P.id), n = (mem.R || first).steps.length, mid = mem.i > 0 || mem.stage > 0, h = mid ? `Continue ${Ic("fwd")}` : p.done ? `${Ic("repeat")} Play again` : `${Ic("play")} Play`, d = `${p.done ? `${Ic("check")} Played${p.of ? `, ${p.goals} of ${p.of} challenges` : ""}` : mid ? STAGES[mem.stage] + (mem.stage < 2 ? `, step ${mem.i + 1} of ${n}` : "") : ""}`;
      if (btn._h !== h) { btn._h = h; btn.innerHTML = h; } const e = c(".pz-did"); if (e._h !== d) { e._h = d; e.innerHTML = d; } e.classList.toggle("ok", p.done); };
    // it opens over the whole window and is a step in the browser's history, so that Back (of a browser or a phone) closes it and the lesson stays
    const shut = f => { then = f || null; win.close(); };
    const open1 = push => {
      if (win && win.open) return; if (leaving) { leaving.on = 1; return; }   // Play right after Close: the step back in the history comes first
      if (!win) { win = document.createElement("dialog"); win.className = "pz-win"; win.innerHTML = winHTML(P); root.append(win);
        win.addEventListener("close", e => { if (e.target !== win) return; win.querySelectorAll("dialog[open]").forEach(d => d.close()); const at = y === null ? btn.getBoundingClientRect().top : y; W.stop(); if (!document.querySelector("dialog.pz-win[open]")) doc.classList.remove("pz-on"); face(); const f = then; then = null; if (location.hash !== hash || !root.isConnected) return;   // another page came, or this one was drawn anew
          const back = () => { const d = btn.getBoundingClientRect().top - at; if (Math.abs(d) > 1) scrollBy({ top: d, behavior: "instant" }); btn.focus({ preventScroll: true }); }, go = () => { const again = leaving; leaving = null; if (again && again.on) return open1(true); if (!again || !again.went) back(); if (!f) return; if (typeof HIST !== "undefined") { clearTimeout(HIST.t); HIST.lock = 0; } f(); };   // where you go from here counts as the place on the page
          if ((history.state || {}).pz !== P.id) return go(); const L = leaving = {}, EV = ["pointerdown", "keydown", "wheel"], went = () => { L.went = 1; EV.forEach(t => removeEventListener(t, went, true)); }; EV.forEach(t => addEventListener(t, went, { capture: true, passive: true })); setTimeout(went, 5000);   // what is pressed right after closing counts: the page isn't moved back any more
          back(); addEventListener("popstate", () => setTimeout(go, 40), { once: true }); history.back(); });
        W = player(win, P, mem, shut); }
      hash = location.hash; y = push ? btn.getBoundingClientRect().top : null; doc.style.setProperty("--sbw", innerWidth - doc.clientWidth + "px"); doc.classList.add("pz-on"); HERE = here;
      if (push) try { history.pushState(Object.assign({}, history.state, { pz: P.id }), ""); } catch (e) { /* inside another page there may be no history: the window works without it */ }
      win.showModal(); W.show();
    }, here = HERE = { id: P.id, root, open: open1, shut: () => { if (win && win.open) win.close(); } };
    root.addEventListener("click", e => { if (e.target.closest("[data-p=open],.pz-look")) { open1(true); if (typeof haptic === "function") haptic("tick"); } });
    fresh = () => { if (root.isConnected) { face(); if (W) W.fresh(); } }; face();
    if (typeof history !== "undefined" && (history.state || {}).pz === P.id && root.closest(".view.on")) open1(false);   // loaded again, or drawn anew, with the window open
  }
  if (typeof addEventListener === "function" && typeof history !== "undefined") addEventListener("popstate", () => { const id = (history.state || {}).pz; if (!HERE || !HERE.root.isConnected) return; if (id === HERE.id) HERE.open(false); else HERE.shut(); });
  // what happens in the window
  function player(root, P, mem, shut) {
    const q = s => root.querySelector(s), put = (e, h) => { if (e._h !== h) { e._h = h; e.innerHTML = h; } }, N = (P.goals || []).length, stage = q(".pz-stage"), scr = q(".pz-scr"), scrub = q(".pz-scrub"), box = q(".pz-box");
    let R = mem.R || run(P, mem.inp), i = Math.min(mem.i, R.steps.length - 1), timer = 0, playing = false, asking = false, verdict = null, err = "", tried = null, tall = 0, said = 0, Z = 1, dirty = 1, fitT = 0, drag = false, viewDrawn = null, CODE = open("code"), focus = "", tipT = 0;
    const answered = mem.answered = mem.answered || new Set();
    // before the demonstration: what you will be able to do, what this is, and one button
    const intro = () => mem.stage === 0 && !i && !mem.started && R.steps.length > 1;
    const T = turnOf(P), open1 = from => { for (let k = from; k < N; k++) if (!mem.goals[k]) return k; for (let k = 0; k < Math.min(from, N); k++) if (!mem.goals[k]) return k; return -1; };
    const right = () => `${mem.score.r} of ${mem.score.n} right`, yes = (ic, t) => `<h3>${Ic(ic)} ${t}</h3>`;
    // what a challenge needs: [the controls it changes, is something pressed as well]. Most are done by pressing in the picture, and there "Change it" would lead nowhere
    const needs = k => { const g = P.goals[k], by = g && g.by.inp || {}, off = Object.keys(by).filter(x => JSON.stringify(by[x]) !== JSON.stringify(P.start[x])), F = (P.inputs || []).filter(f => off.includes(f.k)); return [F, !!g && canPress(P) && (!!g.by.acts || off.length > F.length)]; };
    const byPress = () => { const [F, p] = needs(mem.stage === 2 ? 0 : mem.goal); return p && !F.length; };
    // in words, when the lesson doesn't say it
    const nudge = k => { const g = P.goals[k]; if (g.hint) return say(g.hint, CODE); const [L, press] = needs(k), F = L.map(f => `<b>${at(say(f.n, CODE).replace(/[:?]$/, ""))}</b>`); return F.length && F.length < 4 ? `Try another value for ${F.join(" and ")}.${press ? " Then: " + (P.press ? say(now(P.press, R.inp), CODE) : "use the buttons under the picture.") : ""}` : g.by.acts && !P.press ? "Use the buttons under the picture." : P.hint ? say(P.hint, CODE) : P.press ? say(now(P.press, R.inp), CODE) : "Change something and look at the picture."; };
    // the text of the stage: what to do now, in one or two sentences
    const drawWhat = gate => {
      const S = mem.stage, W = mem.showing, wf = `<p class="pz-wf"><b>Watch for:</b> ${say(now(P.watch, R.inp), CODE)}</p>`, asks = R.steps.some(s => s.ask) && QUIZ; let h = "";
      if (W) h = `${yes("eye", "Watch how it is done")}<p class="g">${say(P.goals[W.k].n, CODE)}</p>`;
      else if (!S) h = gate ? `<h2 class="pz-aim">${say(now(P.aim || P.name, R.inp), CODE)}</h2><p class="pz-story">${say(now(P.story, R.inp), CODE)}</p>${wf}<p class="pz-hint">First just watch. ${R.steps.length} steps, and you can pause or go back at any time.</p>` : `<p class="pz-aim s">${say(now(P.aim || P.name, R.inp), CODE)}</p>${wf}`;
      else if (S === 1) h = `${yes("predict", T.same ? "Now you decide" : "Your turn, with a new example")}<p>${P.turn ? say(P.turn, CODE) : T.name ? `This time: <b>${at(say(T.name, CODE))}</b>.` : "The same picture once more, but now you lead."} ${asks ? "Before some steps you say what comes next." : "Before each Next, say to yourself what comes next."}</p>`;
      else if (mem.round) h = `${yes("dice", "Once more, with a new example")}<p>${asks ? "Before some steps you say what comes next." : "Before each Next, say to yourself what comes next."}</p>`;
      else { const k = S === 2 ? 0 : mem.goal, g = P.goals[k], ok = g && mem.goals[k], more = S === 3 ? `<div class="pz-do">${g && !ok ? `<button type="button" class="pz-link" data-goal="${k}">Show me</button>${P.goals.filter((x, j) => !mem.goals[j]).length > 1 ? `<button type="button" class="pz-link" data-p="other">Another one</button>` : ""}` : ""}<button type="button" class="pz-link" data-p="practice">Go to the practice</button></div>` : g && !ok ? `<div class="pz-do"><button type="button" class="pz-link" data-goal="${k}">Show me</button></div>` : "";
        h = !g ? `${yes("check", `All ${N} challenges done`)}<p>Now play as you like: change something, or take a new example.</p>${more}` : ok ? `${yes("check", "Challenge done")}<p class="g">${say(g.n, CODE)}</p>${g.how ? `<p class="pz-hint">${say(g.how, CODE)}</p>` : ""}${more}` : `${yes("target", S === 2 ? "Change one thing" : `Challenge ${k + 1} of ${N}`)}<p class="g">${say(g.n, CODE)}</p><p class="pz-hint">${nudge(k)}</p>${more}`; box.classList.toggle("won", !!ok || !g); }
      if (W || S < 2 || mem.round) box.classList.remove("won");
      put(q(".pz-what"), h);
    };
    // while a challenge is shown: what was changed for it, and which press comes now
    const showNote = () => { const W = mem.showing, g = R.steps[i].g, n = W.names.length, b = (t, k) => W.names[k] ? `${t}: <b>${at(W.names[k])}</b>` : t; if (g) return b(n > 1 ? `Press ${g} of ${n}` : "Pressed", g - 1);
      return [W.did, n && i === lastOf(0) ? `${W.did ? "" : "It begins where you can press: at the end. "}${W.names[0] ? b("First press", 0) : ""}` : ""].filter(Boolean).join(" "); };
    // the end of a stage: what you just saw, how many were right, one question about the idea
    const quizKey = Q => Q ? JSON.stringify([Q.q, Q.opts]) : "";
    const quizOf = () => { const Q = mem.stage === 1 ? now(P.quiz, R.inp) : null, k = Q && mem.eq && mem.eq.of === quizKey(Q) ? mem.eq.k : undefined; return [Q, k]; };   // an answer counts only for the question it was given to
    const drawEnd = on => {
      const W = mem.showing, S = mem.stage, end = q(".pz-end"); if (W) on = i >= W.to; else if (S > 1 && !mem.round) on = false; end.hidden = !on; box.classList.toggle("ended", on); if (!on) return;
      const [Q, eq] = quizOf(), link = P.link ? `<p class="pz-lk">${Ic("lesson")}<span>${say(now(P.link, R.inp), CODE)}</span></p>` : "", got = `<p>${say(now(P.got, R.inp), CODE)}</p>`;
      put(q(".pz-got"), W ? `<b>That is one way to do it.</b>${say(P.goals[W.k].how, CODE) ? `<p>${say(P.goals[W.k].how, CODE)}</p>` : ""}${open1(W.k + 1) >= 0 && open1(W.k + 1) !== W.k ? `<p><button type="button" class="pz-link" data-do="${open1(W.k + 1)}">Go to the next challenge</button></p>` : ""}` : !S ? `<b>What you just saw</b>${got}${link}` : `<b>${mem.score.n ? right() : "You reached the end"}.</b>${S === 1 ? "" : got}`);
      q(".pz-eq").setAttribute("aria-live", eq === undefined ? "polite" : "off");   // the question is announced; the reason gets the focus, and that reads it out
      put(q(".pz-eq"), !Q ? "" : eq === undefined ? `<b>${Ic("predict")} One more question. ${say(Q.q, CODE)}</b><div class="pz-opts">${optOrder(Q.opts.map(o => say(o, false)), say(Q.q, false)).map(k => `<button type="button" data-eq="${k}">${at(say(Q.opts[k], CODE))}</button>`).join("")}</div>`
        : `<p class="${eq === Q.a ? "ok" : "bad"}">${Ic(eq === Q.a ? "check" : "close")} <span><b>${eq === Q.a ? "Right." : `Not quite. It's: ${at(say(Q.opts[Q.a], CODE))}.`}</b> ${say(Q.why, CODE)}</span></p>`);
      box.classList.toggle("told", !Q || eq !== undefined);
    };
    // what happened before, the newest on top: each one leads back to its step
    const drawPast = gate => { const e = q(".pz-past"), on = i > 0 && !gate; e.hidden = !on; if (!on) return; const ol = q(".pz-past ol"), had = ol._h;
      put(ol, [...Array(i).keys()].reverse().map(k => `<li><button type="button" data-step="${k}"><i>${k + 1}</i><span>${sentence(k)}</span></button></li>`).join("")); if (had !== ol._h) ol.scrollTop = 0; };
    // the one way on: [its words, what it does, is it the thing to do now]
    const way = last => {
      const S = mem.stage, W = mem.showing; if (asking) return null; if (W) return i >= W.to ? ["Now you do it", "do", 1] : null;
      if (S === 0) return last ? ["Your turn", 1, 1] : null;
      if (S === 1) { const [Q, k] = quizOf(); return !last ? null : !Q || k !== undefined ? ["Change it", 2, 1] : ["One more question", "quiz", 1]; }
      if (S === 2) return mem.goals[0] || !N ? ["On your own", 3, 1] : last ? ["On your own", 3, 0] : null;
      if (mem.round) return last ? ["Go to the practice", "practice", 1] : null;
      const k = open1(mem.goal + 1); return mem.goal >= 0 && !mem.goals[mem.goal] ? last ? ["New example", "once", 0] : null : k >= 0 ? ["Next challenge", "other", 1] : ["New example", "once", 1];
    };
    const drawBar = () => root.querySelectorAll("[data-st]").forEach(b => { const k = +b.dataset.st, p = played(), ok = !k ? mem.seen || p[P.id] : k === 1 ? p[P.id] : k === 2 ? mem.goals[0] : N > 0 && Object.keys(mem.goals).length >= N, on = k === mem.stage; b.classList.toggle("on", on); b.classList.toggle("ok", !!ok); if (on) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); b.setAttribute("aria-label", `${k + 1}. ${STAGES[k]}${ok ? " (done)" : ""}`); put(b.firstElementChild, ok && !on ? Ic("check") : String(k + 1)); });
    // a stage begins: with its own example, and nothing of the last one
    const enter = (S, k) => { q(".pz-tip").hidden = true; mem.stage = S; mem.started = 0; mem.round = 0; mem.score = { r: 0, n: 0 }; mem.eq = null; mem.goal = S === 2 ? 0 : S === 3 ? k === undefined ? open1(1) : k : -1;
      const clear = S > 1 && stacked() && !open("code"); if (clear) pick("");   // on a phone the sheet closes, so that the challenge is in sight
      mem.tab = clear ? "" : S < 2 || stacked() || !(P.inputs || []).length || byPress() ? undefined : "change"; load(S === 1 ? T.inp : P.start, false, S === 1 ? 2 : 0); if (S > 1) i = R.steps.length - 1;   // to change something, you stand at the end: what the change does is there at once
      inputs(); sections(); show(true); first(); };
    // where the keyboard goes on: the button to press, or the words that say what to do
    const first = () => { if (!root.open) return; if (mem.stage > 1 && !mem.round && !mem.showing && i === R.steps.length - 1) landOn(q(".pz-what h3")); else toNext(); };
    // it is there only while the question is out of sight
    const toQuiz = () => { const on = q("[data-p=on]"); if (on.dataset.to !== "quiz" || !mem.stage || !box.classList.contains("ended")) return; const o = [...root.querySelectorAll("[data-eq]")].pop(), W = q(".pz-words").getBoundingClientRect(), far = !!o && o.getBoundingClientRect().bottom > W.bottom - 4 && q(".pz-eq").getBoundingClientRect().top > W.top + 20; on.hidden = !far; on.classList.toggle("main", far); box.classList.toggle("way", far); };
    // a change of one's own leaves the demonstration and the questions behind
    const mine = () => { if (mem.stage < 2) { mem.stage = 3; mem.goal = open1(1); } mem.round = 0; mem.score = { r: 0, n: 0 }; mem.eq = null; };
    let codeDrawn = null, parts = null;
    // the picture and the sentence get the room that their largest step needs, before the first one is shown: so nothing moves while you step. The picture is as large as its place allows
    const forget = () => { clearTimeout(fitT); if (drag) fitT = setTimeout(() => { fit(); if (guide) guide.place(); }, 160); else dirty = 1; };
    const stacked = () => q(".pz-words").getBoundingClientRect().top > q(".pz-pic").getBoundingClientRect().bottom - 2;
    // on a phone, what to do stands above the sentence: it gets its own room there
    const led = () => { const e = q(".pz-what"); return stacked() && e.getClientRects().length ? Math.min(e.offsetHeight, root.clientHeight * .24) + 10 : 0; };
    const ledNow = () => { const e = q(".pz-note"); root.style.setProperty("--led", led() + (!e.hidden && stacked() ? e.offsetHeight + 8 : 0) + "px"); };
    const acting = () => !!P.acts && mem.stage > 1 && !mem.showing;
    const buttons = () => acting() && P.acts(copy(R.steps[lastOf(i)].s), { inp: R.inp, code: CODE }).some(a => !a.off);
    const pressing = () => mem.stage > 1 && !mem.showing && !mem.round;
    const drawn = (k, more) => { const L = P.draw(copy(R.steps[k].s), { inp: R.inp, code: CODE, i: k, end: k === R.steps.length - 1 }); return boardsHTML(pressing() ? L : still(L), !more, pressing() ? signsOf() : null); };
    const fit = () => {
      if (!root.open || !scr.clientWidth) return; dirty = 0; clearTimeout(fitT); const more = open("more"), n = R.steps.length, gap = Math.ceil(n / 32), L = [...R.steps.keys()].filter(k => !(k % gap) || k === n - 1), sayEl = q(".pz-say"), t = document.createElement("div"), u = document.createElement("div"); t.className = u.className = "pz-try";
      t.innerHTML = L.map(k => `<div class="pz-stage">${drawn(k, more)}</div>`).join(""); u.innerHTML = [...new Set(L.map(k => sentence(k)))].map(x => `<p class="pz-say">${x}</p>`).join("");
      t.style.setProperty("--z", 1); root.style.removeProperty("--say"); scr.append(t); sayEl.after(u);
      const high = e => e.offsetHeight; said = Math.max(...[...u.children].map(high)); const one = stacked(); root.style.setProperty("--say", Math.ceil(said) + "px");
      const room = one ? q(".pz-ctl").getBoundingClientRect().top - q(".pz-pic").getBoundingClientRect().top - Math.min(said, root.clientHeight * .37) - 44 - led() - (buttons() ? Math.max(54, q(".pz-turn").offsetHeight) : 0) : scr.clientHeight - (acting() && q(".pz-turn").hidden ? 54 : 0);
      // what is measured again in each size: the highest step and the widest one
      const H = [...t.children].map(high), top = t.children[H.indexOf(Math.max(...H))], svg = !!top.querySelector(".pz-svg"), over = e => Math.max(0, ...[...e.querySelectorAll(".pz-scroll")].map(x => x.scrollWidth - x.clientWidth)), O = [...t.children].map(e => Math.max(-9999, ...[...e.querySelectorAll(".pz-scroll")].map(x => x.firstElementChild.offsetWidth / x.clientWidth))), broad = t.children[O.indexOf(Math.max(...O))]; tall = Math.max(...H); Z = 1; for (const e of [...t.children]) if (e !== top && e !== broad) e.remove();
      const wide = () => Math.max(over(top), over(broad)) > 1, was = wide();
      for (const z of was && !one ? [.92, .85, .8] : tall > room ? (svg ? [.92, .85] : []) : scr.clientWidth < 480 ? [] : [1.6, 1.45, 1.3, 1.2, 1.1]) { t.style.setProperty("--z", z); const h = Math.max(high(top), high(broad)); if (was && !one ? true : z > 1 ? h <= room && (was || !wide()) : h < tall) { Z = z; tall = h; if (was && !one ? !wide() : z > 1 || h <= room) break; } }
      t.remove(); u.remove(); stage.style.setProperty("--z", Z); stage.style.minHeight = tall + "px"; root.style.setProperty("--tall", tall + "px"); stage.style.marginTop = one ? 0 : Math.max(0, Math.round((room - tall) / 2)) + "px";   // not centred by the browser: the place grows a little while the action buttons are away
    };
    // on a phone a question, the end or the panel takes room from the picture: it gets smaller then, so that all of it stays in sight, and grows back after.
    // Not below 72%, or its words couldn't be read: what is still too tall can be scrolled. The flex basis keeps asking for the full height
    // what can be pressed stays at least 24 pixels high.
    let K = 1;
    const sheet = () => (stacked() || innerHeight <= 520) && shown().length > 0;   // the sheet is open: the picture is there to see what a change does, so all of it has to be in sight, even smaller
    const least = () => (sheet() ? 23.5 : 24.5) * K / Math.min(99, ...[...stage.querySelectorAll("[data-tap]")].filter(e => !e.querySelector(".hit")).map(e => e.getBoundingClientRect().height || 99));
    const snug = () => { if (!scr.clientWidth) return; const H = stage.offsetHeight, h = scr.clientHeight, small = (stacked() || innerHeight <= 520) && h > 0 && H > h + 1, k = small ? Math.min(1, Math.max(sheet() ? .58 : .72, h / H, least())) : 1, st = stage.style; K = k;
      st.transform = k < 1 ? `scale(${k.toFixed(3)})` : ""; st.marginBottom = k < 1 ? Math.ceil(H * k - H) + "px" : ""; scr.style.flexBasis = k < 1 ? H + "px" : ""; look(); };
    // what is still too tall: the place scrolls to what this step is about, and its edge fades where more follows
    const edge = () => scr.classList.toggle("cut", scr.scrollHeight - scr.clientHeight - scr.scrollTop > 8);
    const look = () => { const h = scr.clientHeight; if (stacked() && scr.scrollHeight > h + 8) {
        const B = [...stage.querySelectorAll("[data-k]:is(.on,.bad),[data-k]>:is(.on,.bad)")].map(e => e.getBoundingClientRect()).filter(b => b.height), y = scr.getBoundingClientRect().top - scr.scrollTop;
        if (B.length) { const t = Math.min(...B.map(b => b.top)) - y, u = Math.max(...B.map(b => b.bottom)) - y; scr.scrollTop = u - t > h - 20 ? u - h + 14 : Math.max(0, (t + u - h) / 2); } }
      edge(); };
    // what you do yourself can need more room than anything before it
    const hold = () => { const h = stage.offsetHeight; if (h > tall) { tall = h; stage.style.minHeight = h + "px"; stage.style.marginTop = Math.max(0, Math.min(parseFloat(stage.style.marginTop) || 0, scr.clientHeight - h)) + "px"; }
      // on a small phone, or where the picture wouldn't fit even at its smallest: under the words of a stage the sentence takes the room it needs now, and the picture the rest
      const top = q(".pz-pic").getBoundingClientRect().top, rest = q(".pz-ctl").getBoundingClientRect().top - top - 36 - Math.min(said, root.clientHeight * .37) - parseFloat(root.style.getPropertyValue("--led") || 0) - q(".pz-turn").offsetHeight;
      const tight = stacked() && box.classList.contains("led") && (root.clientHeight <= 700 || h * Math.min(1, Math.max(.72, least())) > rest); box.classList.toggle("tight", tight); if (tight) ledNow(); if (tight) return root.style.setProperty("--say", (box.classList.contains("noted") || !pressing() ? q(".pz-say").offsetHeight : 0) + "px"); root.style.setProperty("--say", Math.ceil(said) + "px");
      const s = q(".pz-say").offsetHeight; if (s > said) { said = s; root.style.setProperty("--say", s + "px"); } };
    // the same thing happens once more. Without a word about it, Next would seem to do nothing. "2nd time" where the sentence says "again" itself
    const sentence = k => { const t = say(R.steps[k], CODE); let n = 1; while (k >= n && say(R.steps[k - n], CODE) === t) n++; return n > 1 ? `<span class="pz-re">${n > 2 || /\bagain\b/i.test(t.replace(/<[^>]+>/g, "")) ? nth(n) + " time" : "Again"}<span class="pz-sr">: </span></span> ` + t : t; };
    // the focus never falls out of the part: when a change took away, hid or switched off what had it, it goes to the way on
    const holds = e => e.isConnected && !e.disabled && !e.closest("[inert]") && getComputedStyle(e).visibility !== "hidden" && !!e.getClientRects().length && !e.matches("g:not([tabindex])");
    const toNext = () => { if (root.open) q(intro() ? "[data-p=start]" : !q("[data-p=on]").hidden && q("[data-p=on]").classList.contains("main") ? "[data-p=on]" : R.steps.length < 2 ? ".pz-box" : "[data-p=next]").focus({ preventScroll: true }); };
    const drawCode = () => {
      const src = CODE && P.code ? codeOf(P, R.inp) : "", L = P.lang || "py", plain = L === "text" || L === "prose"; if (src === codeDrawn) return; codeDrawn = src; focus = "";
      parts = src && L === "py" ? pieces(src) : null; if (parts && (parts.length < 2 || src.split("\n").length < 9)) parts = null;
      q(".pz-code").innerHTML = src ? `<div class="pz-cap">${at(P.pane || { sql: "SQL", js: "JavaScript", py: "Python" }[L] || "")}${parts ? `<button type="button" class="pz-link" data-p="full"></button>` : ""}</div><pre class="${L === "prose" ? "prose" : ""}">${(typeof hl === "function" && L !== "sql" && !plain ? hl(src, L) : at(src)).split("\n").map((l, k) => `<span class="pz-l" data-l="${k + 1}">${l || " "}</span>`).join("")}</pre>` : "";
      if (typeof wideKeys === "function") wideKeys(q(".pz-code"));   // the keyboard can scroll it
    };
    // only the function that is running, unless "All functions" is on
    const focusCode = st => {
      if (!parts) return; const all = fullCode(), hit = l => parts.filter(([a, b]) => l >= a && l <= b);
      let L = st.l.length ? st.l : focus && focus !== "all" ? null : (R.steps.slice(i).find(x => x.l.length) || R.steps.slice(0, i).reverse().find(x => x.l.length) || { l: [1] }).l;   // no lines at this step: the next ones that run, else the last ones that ran
      const key = all ? "all" : L ? (() => { const on = new Set(L.flatMap(hit)); for (const p of [...on]) if (typeof p[2] === "number") on.add(parts.find(x => x[0] === p[2] && x[2] === "head")); return [...on].filter(Boolean).map(p => p[0] + "-" + p[1]).sort((x, y) => parseInt(x) - parseInt(y)).join(","); })() : focus;
      if (key === focus) return; focus = key; const pre = q(".pz-code pre"), on = key === "all" ? null : key.split(",").map(x => x.split("-").map(Number)); let was = false;
      const b = q("[data-p=full]"); b.textContent = all ? "Only what runs" : "All functions"; b.setAttribute("aria-pressed", all);
      pre.querySelectorAll(".pz-l").forEach((l, k) => { const off = on && !on.some(([a, z]) => k + 1 >= a && k + 1 <= z); l.classList.toggle("off", !!off); l.classList.toggle("cut", !!off && !was); was = off; });
    };
    const stop = () => { playing = false; clearTimeout(timer); timer = 0; const b = q("[data-p=play]"); b.innerHTML = Ic("play"); b.setAttribute("aria-label", "Play"); b.title = "Play"; };
    const playOn = () => { playing = true; const b = q("[data-p=play]"); b.innerHTML = Ic("pause"); b.setAttribute("aria-label", "Pause"); b.title = "Pause"; };
    // the tools: one tab at a time. With "Everything" (Settings) all of them stand under each other, and a tab leads to its part.
    // On a very wide screen the code has a column of its own, beside whatever else is open. mem.tab: what a stage opened by itself, which isn't remembered
    const wide = () => innerWidth >= 1500, all = () => SECS.every(open), tabOf = () => mem.tab !== undefined ? mem.tab : SECS.find(s => open(s) && !(s === "code" && wide()) && !(mem.stage < 2 && (s === "change" || s === "goals"))) || "";   // while you watch or answer, what belongs to changing opens only when you press it
    const shown = () => all() ? SECS.filter(s => q(`[data-s=${s}]`) && !(s === "code" && wide())) : [tabOf()].filter(s => s && q(`[data-s=${s}]`));
    const pick = s => { const u = ui(), code = wide() && u.open.code; mem.tab = s || undefined; for (const x of SECS) u.open[x] = x === s ? 1 : 0; if (wide() && code && s !== "code") u.open.code = 1; if (s) u.tab = s; saveUI(); };
    const press1 = s => { const u = ui();
      if (all()) { const e = q(`[data-s=${s}]`); if (e) e.scrollIntoView({ block: "start", behavior: calm() ? "auto" : "smooth" }); return; }
      if (s === "code" && wide()) { for (const x of SECS) u.open[x] = open(x) ? 1 : 0; u.open.code = u.open.code ? 0 : 1; if (u.open.code) u.tab = s; saveUI(); } else pick(tabOf() === s ? "" : s);
      sections(); show(true); q(".pz-secs").scrollTop = 0; if (!shown().length && stacked()) q("[data-p=more]").focus({ preventScroll: true }); };
    let wasWide = null;
    const sections = () => {
      const on = shown(), side = q(".pz-side"), mid = q(".pz-mid"), code = q("[data-s=code]"), col = wide() && open("code"), opens = root.open && side.classList.contains("shut") !== !on.length, moved = root.open && (opens && stacked() || box.classList.contains("cc") !== col), x0 = moved && mid.getBoundingClientRect(); wasWide = wide();
      { const host = wide() ? box : q(".pz-secs"); if (code.parentNode !== host) { if (host === box) box.append(code); else host.insertBefore(code, q("[data-s=more]")); } }
      for (const s of SECS) { const b = q(`[data-sec=${s}]`); if (!b) continue; const o = s === "code" && wide() ? col : on.includes(s); b.setAttribute("aria-expanded", o); b.classList.toggle("on", o && !all()); q(`[data-s=${s}]`).hidden = !o; }
      side.classList.toggle("shut", !on.length); box.classList.toggle("more", !!on.length); box.classList.toggle("cc", col); side.classList.toggle("many", on.length > 1); { const m = q("[data-p=more]"); m.setAttribute("aria-expanded", !!on.length); m.classList.toggle("on", !!on.length); }
      CODE = open("code"); if (moved) forget(); if (!opens && !moved || calm()) return;
      const o = { duration: 300, easing: Motion.EASE }, x1 = x0 && mid.getBoundingClientRect(), d = x1 && x1.width ? x0.left + x0.width / 2 - x1.left - x1.width / 2 : 0;
      if (on.length && opens) q(".pz-secs").animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], o); if (d) mid.animate([{ transform: `translateX(${d}px)` }, { transform: "none" }], o);
    };
    const show = first => {
      const st = R.steps[i], last = i === R.steps.length - 1, more = open("more"), gate = intro(), had = document.activeElement, own = root.contains(had), S = mem.stage;
      mem.R = R; mem.i = i; if (last && !S) mem.seen = 1; for (let k = 0; k < 4; k++) box.classList.toggle("s" + k, k === S); box.classList.toggle("intro", gate); box.classList.toggle("showing", !!mem.showing); box.classList.toggle("first", !i); box.classList.toggle("round", !!mem.round); box.classList.toggle("led", !gate && (S > 1 && !mem.round || !!mem.showing || S > 0 && !i)); goals(); drawWhat(gate);
      if (viewDrawn !== CODE + "|" + more) {
        viewDrawn = CODE + "|" + more; box.classList.toggle("code", CODE && !P.second); inputs(); forget();
      }
      if (dirty) fit();
      { const n = say(now(P.name, R.inp), CODE); put(q(".pz-name"), at(n)); root.setAttribute("aria-label", n); }
      drawCode(); focusCode(st);
      paint(stage, drawn(i, more), first); { const e = q(".pz-note"), on = mem.showing ? showNote() : mem.note; box.classList.toggle("noted", !!on); e.hidden = !on; put(e, on || ""); box.classList.remove("tight"); ledNow(); }
      let newly = false; { const s = q(".pz-say"), t = sentence(i);
        s.setAttribute("aria-live", playing && !last ? "off" : "polite"); if (s._h !== t) { s._h = t; s.innerHTML = t; newly = true; } }   // a step that is drawn again isn't read out again
      if (CODE && P.code) { const pre = q(".pz-code pre"); pre.querySelectorAll(".pz-l").forEach(l => l.classList.toggle("on", st.l.includes(+l.dataset.l))); const on = pre.querySelector(".on"); if (on && pre.scrollHeight > pre.clientHeight) pre.scrollTop = Math.max(0, on.offsetTop - pre.clientHeight / 2); }
      const ask = q(".pz-ask");
      let h = verdict ? verdict() : ""; if (asking) { const A = R.steps[i + 1].ask; h = `<b>${Ic("predict")} ${say(A.q, CODE)}</b><div class="pz-opts">${A.opts.map((o, k) => `<button type="button" data-o="${k}">${at(say(o, CODE))}</button>`).join("")}</div>`; }
      if (ask._h !== h) { ask._h = h; ask.innerHTML = h; }
      ask.hidden = !ask.innerHTML; ask.classList.toggle("open", asking);
      // one thing at a time: while a question is open, the rest steps aside
      box.classList.toggle("asking", asking); for (const e of root.querySelectorAll(".pz-plus,.pz-chg,.pz-goals,.pz-think,.pz-past,[data-p=which]")) e.inert = asking;
      turn(last, more); hold();   // the room is shared out when the buttons of this step are there
      { const w = q("[data-p=which]"); if (w) w.hidden = !pressing() || !pressable().length && !buttons(); }
      scrub.max = R.steps.length - 1; scrub.value = i; scrub.setAttribute("aria-valuetext", `Step ${i + 1} of ${R.steps.length}`); q(".pz-n0").innerHTML = `<span class="pz-sr">Step </span>${i + 1} of ${R.steps.length}`;
      scrub.style.setProperty("--f", R.steps.length > 1 ? i / (R.steps.length - 1) : 1);
      const one = R.steps.length < 2, nx = q("[data-p=next]"), again = last && !one, W = way(last), on = q("[data-p=on]"), lead = W && W[2], more1 = mem.round && again && !asking;
      q("[data-p=first]").disabled = q("[data-p=back]").disabled = !i && !asking; nx.disabled = one; q("[data-p=play]").disabled = one; nx.classList.toggle("soft", asking || !!lead || again);
      put(nx, more1 ? `${Ic("dice")} <span>Once more</span>` : again ? `${Ic("repeat")} <span>${!S ? "Watch again" : S > 1 && !mem.showing ? "From step 1" : "Again"}</span>` : asking ? `Skip ${Ic("fwd")}` : `Next ${Ic("fwd")}`);
      on.hidden = !W; on.classList.toggle("main", !!lead); on.classList.toggle("soft", !lead); box.classList.toggle("way", !!W); if (W) { put(on, `${W[1] === "once" ? Ic("dice") : W[1] === "practice" ? Ic("practice") : ""} <span>${W[0]}</span> ${W[1] === "once" || W[1] === "practice" ? "" : Ic(W[1] === "quiz" ? "chevd" : "fwd")}`); on.dataset.to = W[1]; }
      // on a phone the way to the controls is a button too: the thing to press while a challenge waits for a change
      { const m = q("[data-p=more]"), w = q("[data-p=which]"), ch = S > 1 && !mem.showing && !mem.round && (P.inputs || []).length > 0, now1 = !lead && last && !shown().length && !asking, press = !!w && !w.hidden && byPress(); put(m, `${Ic(ch ? "write" : "layout")} <span>${ch ? "Change" : "More"}</span>`); m.classList.toggle("lead", ch && now1 && !press); if (w) w.classList.toggle("lead", now1 && press); }
      { const d = q(".pz-dots"); d.hidden = one; d.style.cssText = `--at:${i};--of:${R.steps.length}`; }
      drawEnd(last && !one && !asking && !gate); drawPast(gate); drawBar();
      if (guide) guide.place();
      if (own && !(document.activeElement === had && holds(had))) { if (holds(had)) had.focus({ preventScroll: true }); else toNext(); }
      { const a = document.activeElement; if (own && root.contains(a) && a.matches(":focus-visible:not(input[type=text])")) a.scrollIntoView({ block: "nearest" }); }
      snug();   // what has the keyboard stays in sight
      toQuiz();
      const fresh = S > 1 && !mem.showing && !mem.round && !mem.note && last; box.classList.toggle("fresh", fresh);   // nothing changed yet: what to do comes first, and the sentence of the last step is the smaller one
      if (newly || first || fresh || box.classList.contains("noted")) { const s = q(".pz-say"), w = q(".pz-words"); w.scrollTop = 0; if (!fresh) w.scrollTop = Math.max(0, Math.min(s.offsetTop - w.offsetTop - 12, s.offsetTop + s.offsetHeight - w.offsetTop - w.clientHeight + 4)); }   // the new sentence is in sight, whatever stands above it
      if (newly && !q(".pz-end").hidden) { const w = q(".pz-words"), b = w.getBoundingClientRect(); w.scrollTop += Math.max(0, Math.min(q(".pz-end").getBoundingClientRect().bottom - b.bottom + 12, q(".pz-say").getBoundingClientRect().top - b.top - 10)); }   // and under it as much as possible of what is said at the end
      { const w = q(".pz-words"), y = w.getBoundingClientRect().top; if (w.scrollTop > 0) for (const e of w.querySelectorAll(".pz-aim,.pz-wf,.pz-what h3,.pz-what .g,.pz-what .g~p,.pz-do,.pz-note,.pz-say")) { const b = e.getBoundingClientRect(); if (b.height && b.top < y - 1 && b.bottom > y + 1 && !e.matches(".pz-say")) { const n = [...w.querySelectorAll(".pz-what h3,.pz-what .g,.pz-what .g~p,.pz-do,.pz-note,.pz-say")].map(x => x.getBoundingClientRect()).filter(x => x.height && x.top >= y); if (n.length) w.scrollTop += Math.min(...n.map(x => x.top)) - y - 2; break; } } }
      if (verdict && !asking && stacked()) { const w = q(".pz-words"), a = ask.getBoundingClientRect(), b = w.getBoundingClientRect(); if (a.bottom > b.bottom - 6) w.scrollTop += Math.min(a.bottom - b.bottom + 14, a.top - b.top - 8); }   // whether the answer was right comes before the rest
    };
    // what is different between two inputs, in a few words: the controls by their names, lists by what came and went
    const diff = (a, b) => {
      const words = bare((stage.textContent + " " + [...stage.querySelectorAll("[aria-label]")].map(e => e.getAttribute("aria-label")).join(" "))), seen = x => String(x).split("-").every(w => words.includes(bare(w)));   // only words that stand in the picture: others are names that only the program knows
      const F = P.inputs || [], same = (x, y) => JSON.stringify(x) === JSON.stringify(y), out = [], val = (f, v) => f.opts && f.t === "pick" ? at(say((f.opts.find(o => String(o[0]) === String(v)) || [0, v])[1], CODE)) : f.opts ? f.opts.filter(o => v.includes(o[0])).map(o => at(say(o[1], CODE))).join(", ") || "nothing" : f.fmt ? f.fmt(v, CODE) : at(Array.isArray(v) ? v.join(", ") : v);
      for (const k of Object.keys(b)) { if (same(a[k], b[k])) continue; const f = F.find(f => f.k === k), A = a[k], B = b[k], flat = L => Array.isArray(L) && L.every(x => typeof x !== "object" && (f || seen(x)));
        if (f) out.push(`“${at(say(f.n, CODE).replace(/[:?]$/, ""))}” is now <b>${val(f, B)}</b>`); else if (flat(A) && flat(B)) { const gone = A.filter(x => !B.includes(x)), came = B.filter(x => !A.includes(x)); if (gone.length && gone.length < 4) out.push(`taken away: <b>${gone.map(at).join(", ")}</b>`); if (came.length && came.length < 4) out.push(`added: <b>${came.map(at).join(", ")}</b>`); } else if (typeof B === "string" && /^[A-Z].{1,24}$/.test(B)) out.push(`<b>${at(B)}</b> instead of <b>${at(A)}</b>`); }
      const t = out.slice(0, 3).join("; "); return !t && !same(a, b) ? "The picture begins differently this time." : t ? t[0].toUpperCase() + t.slice(1) + "." : "";
    };
    // the way to an input as the learner goes it: first the controls, then the presses in the picture. "" for the controls alone when the presses can't be found
    const way2 = to => {
      const F = (P.inputs || []).map(f => f.k), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), part = Object.assign(copy(P.start), Object.fromEntries(Object.entries(to).filter(([k]) => F.includes(k)))), said = diff(P.start, part), rest = Object.keys(to).filter(k => !same(to[k], part[k]));
      if (!rest.length || !P.tap) return diff(P.start, to);
      // how far two values are apart, and then press after press, each one closer. A list can be places with a value each, a set, or a row that only grows and shrinks at its end
      const list = [(a, b) => a.length === b.length ? a.reduce((n, x, k) => n + far(x, b[k]), 0) : 99, (a, b) => a.filter(x => !b.some(y => same(x, y))).length + b.filter(x => !a.some(y => same(x, y))).length + .01, (a, b) => { let k = 0; while (k < a.length && k < b.length && same(a[k], b[k])) k++; return a.length + b.length - 2 * k; }];
      const far = (a, b) => same(a, b) ? 0 : typeof a === "number" && typeof b === "number" ? Math.min(20, Math.abs(a - b)) : Array.isArray(a) && Array.isArray(b) ? list[how](a, b) : a && b && typeof a === "object" && typeof b === "object" ? [...new Set([...Object.keys(a), ...Object.keys(b)])].reduce((n, k) => n + far(a[k], b[k]), 0) : 1;
      const t0 = Date.now(); let how = 0, did = [], inp = part, d = 1;
      for (; d > 0 && how < 3; how++) try { did = []; inp = part; d = far(inp, to); while (d > 0 && did.length < 12 && Date.now() - t0 < 200) { const r = run(P, inp), s = r.steps[r.steps.length - 1].s, box = document.createElement("template"); box.innerHTML = boardsHTML(P.draw(copy(s), { inp: r.inp, code: CODE, i: r.steps.length - 1, end: true }));
          let best = null; for (const e of box.content.querySelectorAll("[data-tap]")) { const x = P.tap(e.dataset.tap, copy(s), copy(inp)); if (!x || !x.inp || P.check && P.check(copy(x.inp))) continue; const n = far(x.inp, to); if (n < d && (!best || n < best.n)) best = { n, inp: x.inp, t: nameOf(e, 34) }; }
          if (!best) break; did.push(best.t); inp = best.inp; d = best.n; } } catch (e) { d = 1; }
      if (d > 0) return said ? said + " Something in the picture is changed, too." : diff(P.start, to);
      const c = new Map(); for (const t of did) c.set(t, (c.get(t) || 0) + 1); for (const [t, n] of [...c]) if (!(n % 2) && said.includes(at(t))) c.delete(t); if (!c.size) return said;   // in and out again: the list says it already
      return `${said}${said ? " " : ""}Pressed: ${[...c].map(([t, n]) => `<b>${at(t)}</b>${n > 1 ? ` (${n} times)` : ""}`).slice(0, c.size > 4 ? 3 : 4).join("; ")}${c.size > 4 ? `; and ${c.size - 3} more` : ""}`;
    };
    const pressed = n => `You pressed <b>${at(n)}</b>${/…$/.test(n) ? "" : "."}`;
    // the names of actions, as they stand on their buttons or on the things in the picture. st: the state each one was pressed in
    const actNames = (R, keys) => { const last = g => { let k = -1; R.steps.forEach((x, j) => { if (x.g <= g) k = j; }); return R.steps[k]; };
      return keys.map((a, g) => { const s = last(g).s, b = P.acts && P.acts(copy(s), { inp: R.inp, code: CODE }).find(x => x.k === a); if (b) return say(b.n, CODE); const d = document.createElement("template"); d.innerHTML = boardsHTML(P.draw(copy(s), { inp: R.inp, code: CODE, i: 0, end: true })); const T = [...d.content.querySelectorAll("[data-tap]")], e = T.find(e => e.dataset.tap === a) || P.tap && T.find(e => { try { return (P.tap(e.dataset.tap, copy(s), copy(R.inp)) || {}).act === a; } catch (x) { return false; } }); return e ? nameOf(e) : ""; }); };
    // what is pressed, in a few words: "Coin 2" of "Coin 2: exists, press to take it away", but all of "Leave out: We sorted it out somehow."
    const nameOf = (e, max = 56) => { const t = (e.dataset.n || e.getAttribute("aria-label") || "").trim(), m = /^([^:.,;(]{2,16}): (["“(]?[A-Z0-9].+)$/.exec(t); let s = m && m[1].split(" ").length < 4 ? `${m[1]}: ${m[2].split(/[.?!](\s|$)|; /)[0]}` : t.split(/[:;(]|[.,](?=\s|$)/)[0].trim(); if (s.length > max) s = s.slice(0, max - 4).replace(/[\s,]+\S*$/, "") + "…"; return s; };
    // the action buttons: once the learner changes things. The simple view shows three
    const turn = (last, more) => {
      const acts = buttons() ? P.acts(copy(R.steps[lastOf(i)].s), { inp: R.inp, code: CODE }) : [], tb = q(".pz-turn"), ab = q(".pz-acts"), live = acts.filter(a => !a.off), shownActs = stacked() && !mem.note ? live : acts;
      tb.hidden = !live.length || asking; if (tb.hidden) return;   // all greyed out: nothing to press, so the text gets the room. On a phone each one waits until it can do something
      const marked = acts.some(a => a.more), few = more || mem.moreActs ? shownActs : (marked ? shownActs.filter(a => !a.more) : shownActs).slice(0, 3), rest = shownActs.length - few.length;
      paint(ab, few.map(a => `<button type="button" data-k="a-${at(a.k)}" data-act="${at(a.k)}" ${a.off ? "disabled" : ""}>${a.ic ? Ic(a.ic) : ""} ${at(say(a.n, CODE))}</button>`).join("") + (rest ? `<button type="button" class="pz-link" data-k="more" data-p="moreacts">${Ic("plus")} More actions (${rest})</button>` : ""), true);
    };
    const lastOf = k => { while (k + 1 < R.steps.length && R.steps[k + 1].g === R.steps[k].g) k++; return k; };
    const goals = () => {
      if (!(P.goals || []).length) return;
      const ctx = goalCtx(P, R, i), had = played(); let fresh = null; P.goals.forEach((g, k) => { if (had[P.id + "#g" + k]) mem.goals[k] = 1; else if (mem.goals[k] && typeof store !== "undefined") { delete mem.goals[k]; mem.ready = 2; } });   // gone again: all progress was deleted in another tab. What the picture shows now doesn't count for it
      // an example that is ready to press isn't the learner's own work: it shows the way, the tick comes with the first own change
      P.goals.forEach((g, k) => { if (mem.goals[k] || mem.showing || mem.stage < 2 || mem.led && mem.led[k] || !g.ok(ctx)) return; if (mem.ready) { if (mem.ready === 1) { mem.ready = 2; if (!mem.round) tip(`${Ic("target")} This example does what a challenge asks for. Get there yourself for the tick.`, 3600); } return; } mem.goals[k] = 1; fresh = g; keep(P.id + "#g" + k, P.id); });
      put(q(".pz-goals ul"), P.goals.map((g, k) => `<li class="${mem.goals[k] ? "ok" : ""}"><span class="pz-gt">${mem.goals[k] ? Ic("check") : ""}</span><span>${say(g.n, CODE)}${mem.goals[k] ? '<span class="pz-sr"> (done)</span>' : ""}</span>${mem.goals[k] ? "" : `<span class="pz-gb"><button type="button" class="pz-link" data-do="${k}">Try it</button><button type="button" class="pz-link" data-goal="${k}">Show me</button></span>`}</li>`).join("")); put(q(".pz-gn"), `${Object.keys(mem.goals).length}/${N}`);
      if (fresh) { const k = P.goals.indexOf(fresh); if (typeof haptic === "function") haptic("success"); if (mem.stage === 3 && !mem.round) { if (mem.goal !== k && !mem.goals[mem.goal]) tip(`${Ic("check")} Challenge done: ${say(fresh.n, CODE)}`, 2600); } else if (k) tip(`${Ic("check")} Challenge done: ${say(fresh.n, CODE)}`, 2600); }
    };
    const go = (k, by) => { asking = false; if (by !== "answer") verdict = null; i = Math.max(0, Math.min(R.steps.length - 1, k)); show(); };
    // is a question asked? When you lead, yes; while you watch, and while you change one thing, no
    const quizzing = () => QUIZ && !mem.showing && (mem.stage === 1 || mem.stage === 3);
    // the same run once more, with its questions
    const over = () => { answered.clear(); mem.score = { r: 0, n: 0 }; mem.eq = null; };
    // a new example that asks something, as often as one likes
    const once = () => { const was = JSON.stringify(mem.inp); let inp = null; mem.rounds = (mem.rounds || 0) + 1; for (let k = 0; k < 30; k++) { const x = P.random ? P.random(Math.random) : [P.start, ...(P.tries || []).map(t => t.inp)][Math.floor(Math.random() * (1 + (P.tries || []).length))]; if (P.check && P.check(copy(x))) continue; const S = run(P, x).steps; if (inp && (JSON.stringify(x) === was || S.length < 4)) continue; inp = x; if (k > 20 || JSON.stringify(x) !== was && S.length > 3 && S.some(s => s.ask)) break; }
      mem.stage = 3; mem.round = 1; mem.score = { r: 0, n: 0 }; mem.eq = null; mem.tab = undefined; q(".pz-tip").hidden = true; load(inp || P.start, false, 2); mem.round = 1; inputs(); sections(); show(true); toNext(); };
    // "Your turn" brought to its end, or a run of one's own: played
    const ran = () => { if (i === R.steps.length - 1 && !mem.showing && mem.stage) { const was = played()[P.id]; keep(P.id, P.id); if (!was) drawBar(); } };
    // the demonstration runs by itself once it was started with a finger or a mouse. With the keyboard, a screen reader or little motion, Next leads
    let hand = false; const selfRun = () => { if (hand && !calm()) { playOn(); tick(); } };
    const next = () => {
      if (i >= R.steps.length - 1) { stop(); if (mem.round) return once(); forget(); over(); go(0); if (!mem.stage) selfRun(); return; }
      const A = R.steps[i + 1].ask;
      if (A && quizzing() && !asking && !answered.has(i + 1)) { clearTimeout(timer); asking = true; verdict = null; show(); return; }
      if (asking) answered.add(i + 1);
      go(i + 1); if (playing) tick();
      ran();
    };
    // time to read the sentence and what was said about an answer, then on to the next step; leaving the page or the tab stops it
    const tick = () => { clearTimeout(timer); if (i >= R.steps.length - 1 || mem.showing && i === mem.showing.to) return stop(); timer = setTimeout(() => { if (!root.open || document.hidden) return stop(); next(); }, (900 + (Math.min(110, q(".pz-say").textContent.length) + Math.min(240, q(".pz-ask").textContent.length) + (mem.showing && i === (mem.showing.names.length && !mem.showing.did ? lastOf(0) : 0) ? 90 : 0)) * 24) / SPEED); };
    const play = () => { if (playing) return stop(); if (asking) return playOn(); const again = i >= R.steps.length - 1; if (again) { forget(); over(); go(0); } playOn(); if (again) tick(); else next(); };
    const load = (inp, keep, ready, showing, own) => {
      const e = P.check ? P.check(inp) : ""; err = e || ""; const box = q(".pz-err"); if (box) { box.textContent = err; box.hidden = !err; if (err) box.scrollIntoView({ block: "nearest" }); }
      tried = err ? copy(inp) : null; if (err) return false;
      if (!own) q(".pz-tip").hidden = true;   // what was said about the last example
      stop(); asking = false; verdict = null; answered.clear(); mem.note = ""; if (!showing || !mem.showing) mem.before = copy(showing ? mem.inp : inp); mem.showing = showing || 0; mem.led = showing && []; mem.ready = +ready || 0; const wasInp = mem.inp; mem.inp = copy(inp);
      if (own) { mine(); mem.note = own === 1 ? (d => d && `<b>Your change:</b> ${d}`)(diff(wasInp, inp)) : own; }
      // changing the data on the last step shows the new end at once; anywhere else it starts again, unless the lesson wants to keep its place
      const atEnd = i > 0 && i === R.steps.length - 1; R = run(P, inp); i = keep && atEnd && !P.acts && !P.restart ? R.steps.length - 1 : keep && P.keep ? Math.min(i, R.steps.length - 1) : 0; forget(); show(); return true;
    };
    const from = () => asking && R.steps[i + 1].g !== R.steps[i].g ? i + 1 : i;   // while the question that an action begins with is open, that action has been pressed already: the next press comes after it
    const doAct = (key, name) => { mine(); i = from(); stop(); asking = false; verdict = null; mem.showing = mem.ready = 0; mem.note = name ? pressed(name) : ""; if (mem.led) mem.led = P.goals.map(g => g.ok(goalCtx(P, R, lastOf(i)))); const k = act(P, R, i, key); [...answered].forEach(x => { if (x >= k) answered.delete(x); }); i = Math.min(k, R.steps.length - 1);
      if (quizzing() && R.steps[i].ask && i > 0 && R.steps[i].g !== R.steps[i - 1].g) { i--; asking = true; }   // the very first thing it does is a question
      show(); if (R.steps.length - 1 > i) { playOn(); if (!asking) tick(); } else ran(); };   // a question waits for its answer, then it plays on

    // "Show me": the solution of a challenge as a demonstration, from its first step, without questions. With actions it starts where the first one is pressed
    const showMe = k => { const g = P.goals[k], a = g.by.acts || []; q(".pz-tip").hidden = true; mem.stage = k ? 3 : 2; mem.goal = k; mem.round = 0; if (stacked()) mem.tab = ""; load(g.by.inp || P.start, false, 0, { k, to: 0, names: [], did: "" }); if (!mem.showing) return;
      for (const x of a) act(P, R, R.steps.length - 1, x);
      const end = R.steps.length - 1, W = mem.showing; W.to = a.length ? end : Math.min(g.by.at === undefined ? end : g.by.at, end); W.names = actNames(R, R.acts); W.did = way2(mem.inp);
      if (a.length && !W.did) i = lastOf(0);
      forget(); inputs(); sections(); show(true); q("[data-p=next]").focus({ preventScroll: true }); if (i < mem.showing.to) selfRun(); };
    // "Now you do it": back to where the learner was before, at the end of that run
    const doIt = () => { const k = mem.showing.k, g = P.goals[k], r = run(P, mem.before), inp = r.steps.some((_, j) => g.ok(goalCtx(P, r, j))) ? P.start : copy(mem.before);   // an input that does it already is no start for it
      enter(k ? 3 : 2, k); if (JSON.stringify(inp) !== JSON.stringify(P.start)) { load(inp); i = R.steps.length - 1; inputs(); show(true); first(); } };

    // the learner's own input
    function inputs() {
      const F = P.inputs || [], box = q(".pz-in"), v = tried || mem.inp;
      const one = f => { const n = say(f.n, CODE), id = `pz-${P.id.replace(/\W/g, "-")}-${f.k}`, val = v[f.k];
        if (f.t === "pick") return `<div class="pz-f"><span id="${id}">${at(n)}</span><div class="seg" role="group" aria-labelledby="${id}">${f.opts.map(([k, l]) => `<button type="button" data-pick="${f.k}" data-v="${at(k)}" class="${String(val) === String(k) ? "on" : ""}" aria-pressed="${String(val) === String(k)}">${at(say(l, CODE))}</button>`).join("")}</div></div>`;
        if (f.t === "many") return `<div class="pz-f wide"><span id="${id}">${at(n)}</span><div class="pz-many" role="group" aria-labelledby="${id}">${f.opts.map(([k, l]) => `<button type="button" data-many="${f.k}" data-v="${at(k)}" class="${val.includes(k) ? "on" : ""}" aria-pressed="${val.includes(k)}">${val.includes(k) ? Ic("check") : Ic("plus")} ${at(say(l, CODE))}</button>`).join("")}</div></div>`;
        if (f.t === "range") return `<div class="pz-f wide"><label for="${id}">${at(n)}</label><input type="range" id="${id}" data-in="${f.k}" min="${f.min}" max="${f.max}" step="${f.step || 1}" value="${at(val)}"><output>${at(f.fmt ? f.fmt(val, CODE) : val)}</output></div>`;
        if (f.t === "num") return `<div class="pz-f"><label for="${id}">${at(n)}</label><div class="pz-num"><button type="button" data-dec="${f.k}" aria-label="Less">${Ic("minus")}</button><input type="text" inputmode="numeric" id="${id}" data-in="${f.k}" value="${at(val)}"><button type="button" data-inc="${f.k}" aria-label="More">${Ic("plus")}</button></div></div>`;
        return `<div class="pz-f wide"><label for="${id}">${at(n)}</label><span class="pz-ed"><input type="text" id="${id}" data-in="${f.k}" maxlength="${f.max || 60}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${at(Array.isArray(val) ? val.join(", ") : val)}">${Ic("write")}</span></div>`; };
      const nw = document.createElement("div"); nw.innerHTML = `${F.length ? `<div class="pz-fs">${F.map(one).join("")}</div>` : P.press ? `<p class="pz-none">${Ic("press")} ${say(now(P.press, mem.inp), CODE)}</p>` : ""}<p class="pz-err" role="alert" ${err ? "" : "hidden"}>${at(err)}</p><div class="pz-tries"><span>Try:</span>${(P.tries || []).map((t, k) => `<button type="button" data-try="${k}">${at(say(t.n, CODE))}</button>`).join("")}${P.random ? `<button type="button" data-try="r">${Ic("dice")} Random</button>` : ""}<button type="button" data-try="0r">${Ic("reset")} Start over</button></div>${P.hint ? `<p class="small pz-hint">${Ic("idea")} ${say(P.hint, CODE)}</p>` : ""}`;
      morph(box, nw, true);   // in place: what is being pressed or typed in keeps the focus
      if (!err) for (const x of box.querySelectorAll("[data-in]")) { const w = v[x.dataset.in]; x.value = Array.isArray(w) ? w.join(", ") : w; }   // a text that was refused stays, to be repaired
    }
    const field = k => (P.inputs || []).find(f => f.k === k);
    const read = (f, raw) => f.t === "num" || f.t === "range" ? (raw.trim() === "" || !isFinite(+raw) ? NaN : Math.max(f.min, Math.min(f.max, f.step && f.step % 1 ? +raw : Math.round(+raw)))) : f.t === "list" ? raw.split(/[\s,;]+/).filter(Boolean).map(x => !f.raw && isFinite(+x) ? +x : x) : raw;
    const set = (k, val) => { if (typeof val === "number" && isNaN(val)) { err = "Type a number."; const b = q(".pz-err"); b.textContent = err; b.hidden = false; b.scrollIntoView({ block: "nearest" }); return; }
      // a value that was refused is still on show: perhaps it fits together with this one. All controls are drawn again, because fix() may have moved another one
      let why = ""; const was = tried, take = m => { m = Object.assign(copy(m), { [k]: val }); return load(P.fix ? P.fix(m, k) : m, true, 0, 0, 1); };
      if (was && take(was)) inputs();
      else if (why = err, take(mem.inp)) { if (was && Object.keys(was).some(x => x !== k && String(was[x]) !== String(mem.inp[x]))) { tried = Object.assign(copy(was), { [k]: val }); err = why; } inputs(); }   // another control still shows what was refused: it stays, with the reason
      else if (was) tried = Object.assign(copy(was), { [k]: val }); };
    const tap = (key, xy, name) => { if (!P.tap) return; const r = P.tap(key, copy(R.steps[lastOf(from())].s), copy(mem.inp), xy); if (!r) return; if (typeof haptic === "function") haptic("tick"); if (r.act !== undefined) doAct(r.act, name); else if (load(r.inp, true, 0, 0, name ? pressed(name) : 1)) inputs(); else { stop(); const w = q(".pz-ask"), old = w.querySelector(".no"); if (old) old.remove(); w._h = null; w.insertAdjacentHTML("afterbegin", `<p class="bad no" role="alert">${Ic("wrong")}<span>${at(err)}</span></p>`); w.hidden = false; err = ""; tried = null; const b = q(".pz-err"); if (b) { b.textContent = ""; b.hidden = true; } } };

    // ---------- what can be pressed, how to play, and the guide (How to play, Show me around) ----------
    const tip = (h, ms = 2600) => { const t = q(".pz-tip"); clearTimeout(tipT); t.innerHTML = h; t.hidden = false; tipT = setTimeout(() => { t.hidden = true; }, ms); };
    const signsOf = () => {
      if (!P.tap) return null; const o = R.signs = R.signs || { 0: new Set(), 1: new Set(), n: [0, 0] }, c = +CODE;
      for (; o.n[c] < R.steps.length; o.n[c]++) P.draw(copy(R.steps[o.n[c]].s), { inp: R.inp, code: CODE, i: o.n[c], end: o.n[c] === R.steps.length - 1 }).filter(Boolean).forEach((b, k) => { const id = "b" + (b.k || k); if (crowd(b, (B[b.t](b, id).match(/ data-tap=/g) || []).length)) o[c].add(id); });
      return o[c];
    };
    const pressable = () => [...stage.querySelectorAll("[data-tap],[data-plot]")].filter(e => e.getClientRects().length);
    const names = L => { const n = [...new Set(L.map(e => e.dataset.plot ? "" : (e.dataset.n || e.getAttribute("aria-label") || "").split(/[:,.;(]/)[0].trim()).filter(Boolean))]; return n.slice(0, 3).map(x => `<b>${at(x)}</b>`).join(", ") + (n.length > 3 ? " and more" : ""); };
    const pressText = () => { const L = pressable(), b = !q(".pz-turn").hidden; if (P.press && L.length) return say(now(P.press, mem.inp), CODE); const n = names(L); return L.length ? (n ? `Press ${n}.` : "Press anywhere in the picture.") : b ? "Press the buttons under the picture." : "Nothing in this step. Go on with Next."; };
    const pulse = () => { const L = [...pressable(), ...(!q(".pz-turn").hidden ? q(".pz-acts").querySelectorAll("button:not(:disabled)") : [])]; for (const e of L) e.classList.remove("pulse"); void stage.offsetWidth; for (const e of L) e.classList.add("pulse"); setTimeout(() => { for (const e of L) e.classList.remove("pulse"); }, 2100); };
    function how() {
      const all = boardsWith(), pr = P.press ? say(now(P.press, mem.inp), CODE) : "Press the buttons under the picture.", own = /^Press /.test(pr), row = (ic, t, x) => x ? `<li>${Ic(ic)}<span><b>${t}</b> ${x}</span></li>` : "", F = (P.inputs || []).map(f => say(f.n, CODE)).map(at), d = document.createElement("dialog"); d.className = "pz-dlg"; d.setAttribute("aria-label", "How to play");
      d.innerHTML = `<h3 tabindex="-1" autofocus>How to play</h3><p>${say(now(P.task, mem.inp), CODE)}</p><p class="small"><b>Watch for:</b> ${say(now(P.watch, mem.inp), CODE)}</p><ul>
        ${row("layout", "Four stages", "stand at the top: watch, your turn, change it, on your own. Open any of them whenever you like.")}
        ${row("fwd", "Next", "goes one step on. <b>Play</b> does it by itself, and the arrow goes back.")}
        ${canPress(P) ? row("press", own ? "Press" : "What to press.", (own ? pr.slice(6) : pr) + (P.tap && P.acts ? " Buttons for more stand under the picture." : "") + ` From the stage “${STAGES[2]}” on.`) : ""}
        ${row("write", "Change", `what goes in: open <b>Change it</b>${F.length ? ` for ${F.slice(0, 4).map(x => `“${x}”`).join(", ")}${F.length > 4 ? " and more" : ""}` : ""}. Ready examples are there too.`)}
        ${row("eye", "Only look at", all.flat.length ? `${all.flat.slice(0, 3).map(x => `“${at(x)}”`).join(", ")}${all.flat.length > 3 ? " and more" : ""}. These show what is happening.` : canPress(P) ? "everything grey, without a hand." : "the picture. It moves by itself when you press Next.")}
        ${row("predict", "Questions", "stop the picture now and then: say what comes next. You can skip them, or turn them off in Details.")}
        </ul><p class="small pz-keys"><kbd>&larr;</kbd> <kbd>&rarr;</kbd> one step, <kbd>Space</kbd> plays and pauses, <kbd>Esc</kbd> closes</p><div class="pz-dr"><button type="button" class="btn" data-d="tour">Show me around</button><button type="button" class="go" data-d="ok">Got it</button></div>`;
      root.append(d); d.addEventListener("close", () => d.remove()); d.addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (b || e.target === d) { e.stopPropagation(); d.close(); if (b && b.dataset.d === "tour") tour(true); } }); d.showModal();
    }
    // the captions of boards on screen that only show something
    const boardsWith = () => ({ flat: [...stage.querySelectorAll(".pz-b:not(.can)>.pz-cap")].map(e => e.textContent.trim()).filter(Boolean) });
    let guide = null;
    function tour(asked) {
      if (guide) guide.end(); if (intro() || asking) { mem.started = 1; asking = false; show(true); }   // what it points at isn't there yet, or steps aside for a question
      const T = pressable()[0];
      const S = [[q(".pz-bar"), "<b>Four stages.</b> First you watch, then you lead, then you change something, then you play on your own. Open any of them whenever you like."],
        [q("[data-p=next]"), "<b>Next</b> goes one step on. The sentence beside or under the picture says what happened and why."],
        T ? [T, "Things with a <b>coloured edge and a small hand</b> can be pressed. Everything grey only shows."] : [q(".pz-pic"), canPress(P) ? "Now the picture only shows. From <b>Change it</b> on, things with a <b>coloured edge and a small hand</b> can be pressed." : "This picture only shows. In other lessons, things with a <b>coloured edge and a small hand</b> can be pressed."],
        [q(stacked() ? "[data-p=more]" : ".pz-plus"), "Want more? Here you open the <b>code</b>, <b>change</b> the numbers, or try the <b>challenges</b>. Close them again whenever you like."]];
      const g = document.createElement("div"); g.className = "pz-guide"; g.setAttribute("role", "dialog"); g.setAttribute("aria-label", "How this works"); let n = 0, on = null; box.append(g);
      // beside what it explains, and never over the sentence that it speaks of or over the small hand. While a question is open, the guide waits
      const place = () => { g.hidden = asking; if (asking) { if (on) on.classList.remove("pz-ring"); on = null; return; } const s0 = S[n][0], e = s0.isConnected && s0.getClientRects().length ? s0 : q(".pz-pic"); if (on !== e) { if (on) on.classList.remove("pz-ring"); on = e; e.scrollIntoView({ block: "nearest" }); } e.classList.add("pz-ring");
        const b = box.getBoundingClientRect(), r = e.getBoundingClientRect(), w = g.offsetWidth, h = g.offsetHeight, hand = [...stage.querySelectorAll(".pz-can")].map(x => x.getBoundingClientRect()), clear = [r, q(".pz-say").getBoundingClientRect(), ...hand], mid = Math.max(b.left + 8, Math.min(b.right - w - 8, r.left + r.width / 2 - w / 2)), up = Math.max(b.top + 8, Math.min(b.bottom - h - 8, r.top));
        const spots = [[mid, r.top - h - 12], [mid, r.bottom + 12], [r.right + 14, up], [r.left - w - 14, up], [mid, clear[1].top - h - 12], [mid, clear[1].bottom + 12]], inside = ([x, y]) => x >= b.left + 6 && x + w <= b.right - 6 && y >= b.top + 6 && y + h <= b.bottom - 6, free = ([x, y]) => !clear.some(c => c.height && Math.min(c.right, x + w) - Math.max(c.left, x) > 1 && Math.min(c.bottom, y + h) - Math.max(c.top, y) > 1);
        const [x, y] = spots.find(p => inside(p) && free(p)) || spots.find(inside) || [mid, Math.max(b.top + 8, Math.min(b.bottom, r.bottom) - h - 12)]; g.style.left = x - b.left + "px"; g.style.top = y - b.top + "px"; };
      const step = focus => { g.innerHTML = `<p id="pz-gt">${S[n][1]}</p><div class="pz-dr"><span class="small">${n + 1} of ${S.length}</span><button type="button" class="pz-link" data-g="end">Skip</button><button type="button" class="go" data-g="next" aria-describedby="pz-gt">${n === S.length - 1 ? "Start" : "OK"}</button></div>`; place(); if (focus && on) g.querySelector(".go").focus({ preventScroll: true }); };
      const end = () => { if (on) on.classList.remove("pz-ring"); g.remove(); guide = null; ui().guide = 1; saveUI(); };
      g.addEventListener("click", e => { const b = e.target.closest("[data-g]"); if (!b) return; e.stopPropagation(); if (b.dataset.g === "end" || n === S.length - 1) { end(); toNext(); } else { n++; step(true); } });
      g.addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); end(); toNext(); } });   // only the guide, not the window
      guide = { place, end }; step(!!asked);
    }

    const leave = () => shut(() => { const x = document.getElementById("practice"); if (x && typeof jumpTo === "function") jumpTo(x); else if (x) x.scrollIntoView(); });

    // a press while something is being typed: the text box keeps the focus until the click, which applies the text first. Otherwise
    // the picture would start over between the finger going down and coming up, the button would move away, and the press would be lost
    const TEXT = ".pz-in input[type=text]";
    root.addEventListener("mousedown", e => { const a = document.activeElement; if (a && a.matches(TEXT) && root.contains(a) && e.target.closest("button,label,[type=checkbox],[data-tap],[data-plot]")) e.preventDefault(); });
    root.addEventListener("focusin", e => { if (playing && e.target.matches(TEXT)) stop(); });   // a question that opens would take the box away
    root.addEventListener("click", e => {
      const t = e.target.closest("[data-p],[data-st],[data-step],[data-do],[data-sec],[data-o],[data-eq],[data-act],[data-tap],[data-try],[data-pick],[data-many],[data-inc],[data-dec],[data-goal],[data-plot]");
      if (!t) { if (stage.contains(e.target) && !String(getSelection())) { const L = pressable(); tip(L.length ? `${Ic("eye")} This only shows what happens. You can press what has a small hand.` : !pressing() && canPress(P) ? `${Ic("eye")} Just look for now. From <b>Change it</b> on you can press things here.` : `${Ic("eye")} This picture only shows. Go on with <b>Next</b>${buttons() ? ", or use the buttons under it" : ""}.`); if (L.length) pulse(); } return; }
      if (t.disabled) return; const d = t.dataset; hand = e.detail > 0;
      { const a = document.activeElement; if (a && a !== t && a.matches && a.matches(TEXT) && root.contains(a)) { a.blur(); if (!t.isConnected || t.disabled) return; t.focus({ preventScroll: true }); } }   // apply what was typed first
      if (d.p === "start") { mem.started = 1; show(true); toNext(); if (typeof haptic === "function") haptic("tick"); selfRun(); }
      else if (d.st) enter(+d.st);
      else if (d.step) { stop(); asking = false; go(+d.step); }
      else if (d["do"]) enter(+d["do"] ? 3 : 2, +d["do"]);
      else if (d.p === "on") { const w = d.to; if (typeof haptic === "function") haptic("tick"); if (w === "quiz") { const W = q(".pz-words"); W.scrollTop += q(".pz-eq").getBoundingClientRect().top - W.getBoundingClientRect().top - 8; landOn(q("[data-eq]")); toQuiz(); } else if (w === "do") doIt(); else if (w === "once") once(); else if (w === "other") enter(3, open1(mem.goal + 1)); else if (w === "practice") leave(); else enter(+w); }
      else if (d.p === "other") enter(3, open1(mem.goal + 1));
      else if (d.p === "practice") leave();
      else if (d.p === "close") shut();
      else if (d.eq !== undefined) { const Q = now(P.quiz, R.inp); mem.eq = { k: +d.eq, of: quizKey(Q) }; if (typeof haptic === "function") haptic(mem.eq.k === Q.a ? "success" : "warn"); show(); landOn(q(".pz-eq"), true); if (stacked()) { const w = q(".pz-words"); w.scrollTop += q(".pz-eq").getBoundingClientRect().top - w.getBoundingClientRect().top - 10; } }
      else if (d.p === "next") { if (playing && !asking) stop(); next(); }
      else if (d.p === "back") { stop(); if (asking) { asking = false; show(); } else go(i - 1); }
      else if (d.p === "first") { stop(); go(0); }
      else if (d.p === "play") play();
      else if (d.p === "speed") { SPEED = SP[(SP.indexOf(SPEED) + 1) % SP.length]; t.innerHTML = `Speed: <b>${SPN[SPEED]}</b>`; if (playing && !asking) tick(); }
      else if (d.p === "quiz") { QUIZ = t.checked; if (!QUIZ && asking) { asking = false; show(); if (playing) tick(); } }
      else if (d.p === "which") { tip(`${Ic("press")} ${pressText()}`, 3600); pulse(); }
      else if (d.p === "how") { stop(); how(); }
      else if (d.p === "moreacts") { mem.moreActs = 1; show(); const b = q(`.pz-acts [data-act]:nth-child(4)`); if (b) b.focus({ preventScroll: true }); }
      else if (d.p === "full") { const u = ui(); u.full = !fullCode(); saveUI(); show(); }
      else if (d.p === "more") { if (shown().length) { if (all()) for (const s of SECS) ui().open[s] = 0; pick(""); } else pick(mem.stage > 1 && (P.inputs || []).length ? "change" : q(`[data-sec=${ui().tab}]`) ? ui().tab : "change"); sections(); show(true); }
      else if (d.sec) press1(d.sec);
      else if (d.o !== undefined) {
        const A = R.steps[i + 1].ask, ok = +d.o === A.a; answered.add(i + 1); mem.score.n++; if (ok) mem.score.r++;
        verdict = () => `<p class="${ok ? "ok" : "bad"}">${Ic(ok ? "check" : "close")} <span><b>${ok ? "Right." : `Not quite. It's: ${at(say(A.opts[A.a], CODE))}.`}</b> ${say(A.why, CODE)}</span></p>`;
        if (typeof haptic === "function") haptic(ok ? "success" : "warn"); go(i + 1, "answer"); ran(); if (playing) tick(); else toNext();
      }
      else if (d.act !== undefined) doAct(d.act, t.textContent.trim());
      else if (d.tap !== undefined) tap(d.tap, undefined, nameOf(t));
      else if (d.plot) { const a = JSON.parse(d.plot), nm = a[8] || "plot", v = t.ownerSVGElement, r = v.getBoundingClientRect(), k = v.viewBox.baseVal.width / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k; tap(nm, [a[4] + (x - a[0]) / (a[1] - a[0]) * (a[5] - a[4]), a[7] - (y - a[2]) / (a[3] - a[2]) * (a[7] - a[6])]); }
      else if (d["try"] !== undefined) { const k = d["try"]; load(k === "r" ? P.random(Math.random) : k === "0r" ? P.start : P.tries[+k].inp, false, 1, 0, k === "r" ? "A new random example." : k === "0r" ? "Back to the first example." : `An example: <b>${at(say(P.tries[+k].n, CODE))}</b>.`); inputs(); }
      else if (d.pick) set(d.pick, field(d.pick).num ? +d.v : d.v);
      else if (d.many) { const f = field(d.many), v = mem.inp[f.k], k = f.opts.map(o => o[0]).find(x => String(x) === d.v); set(f.k, f.opts.map(o => o[0]).filter(x => x === k ? !v.includes(k) : v.includes(x))); }
      else if (d.inc || d.dec) { const f = field(d.inc || d.dec); set(f.k, Math.max(f.min, Math.min(f.max, +mem.inp[f.k] + (d.inc ? 1 : -1) * (f.step || 1)))); }
      else if (d.goal) showMe(+d.goal);
    });
    root.addEventListener("keydown", e => {
      if (e.key === "Escape" && guide && e.target.closest("dialog") === root) { e.preventDefault(); guide.end(); toNext(); return; }   // only the guide, not the window
      const t = e.target; if ((e.key === "Enter" || e.key === " ") && t.matches("g[data-tap]")) { e.preventDefault(); tap(t.dataset.tap, undefined, nameOf(t)); return; }
      if (e.key === "Enter" && t.dataset.in) { e.preventDefault(); t.blur(); if (matchMedia("(pointer:fine)").matches) t.focus({ preventScroll: true }); return; }   // leaving the box applies it, and puts a phone's keyboard away
      if (t.closest("dialog") !== root || t.closest("input:not([type=checkbox]),textarea,select,pre,.pz-guide") || e.altKey || e.ctrlKey || e.metaKey) return;
      // the space bar plays and pauses. A button that the keyboard has gone to keeps its own meaning. Next often gets the focus by itself: then it plays
      if (e.key === " " && !intro()) { if (t.closest("button,summary,label,input") && t.matches(":focus-visible") && !(t.matches("[data-p=play]") || t.matches("[data-p=next],[data-p=on]") && !byTab)) return; e.preventDefault(); held = true; if (!e.repeat) play(); return; }
      if (intro()) { if (e.key === "ArrowRight") { e.preventDefault(); q("[data-p=start]").click(); } return; }
      if (e.key === "ArrowRight") { e.preventDefault(); stop(); if (i < R.steps.length - 1) next(); } else if (e.key === "ArrowLeft") { e.preventDefault(); stop(); if (asking) { asking = false; show(); } else go(i - 1); }
    });
    let tabT = 0, byTab = false; root.addEventListener("keydown", e => { if (e.key === "Tab") tabT = e.timeStamp; }, true); root.addEventListener("focusin", e => { byTab = e.timeStamp - tabT < 120 && tabT > 0; });
    let held = false; root.addEventListener("keyup", e => { if (e.key === " " && held) { held = false; e.preventDefault(); } });   // or some browsers press the button as well
    root.addEventListener("input", e => { const t = e.target;
      if (t === scrub) { stop(); go(+t.value); }
      else if (t.type === "range" && t.dataset.in) { const f = field(t.dataset.in), v = t.value, a = document.activeElement; if (a && a.matches(TEXT) && root.contains(a)) { a.blur(); t.value = v; }   // the slider moves before the text box is left: what was typed counts first
        t.nextElementSibling.textContent = f.fmt ? f.fmt(+v, CODE) : v; drag = true; set(f.k, +v); drag = false; } });
    root.addEventListener("change", e => { const t = e.target; if (t.dataset.in && t.type !== "range") { const f = field(t.dataset.in); set(f.k, read(f, t.value)); } });
    q("[data-p=speed]").innerHTML = `Speed: <b>${SPN[SPEED]}</b>`; q("[data-p=quiz]").checked = QUIZ;
    // another width or height (a turned phone, another window): the picture has another size now
    if (typeof ResizeObserver === "function") { let was = ""; new ResizeObserver(() => { const now = scr.clientWidth + "|" + root.clientHeight; if (!scr.clientWidth) return; if (wasWide !== null && wasWide !== wide()) requestAnimationFrame(() => { sections(); show(true); }); if (was && was !== now) requestAnimationFrame(() => { dirty = 1; show(true); if (guide) guide.place(); }); was = now; }).observe(scr); const o = new ResizeObserver(snug); o.observe(scr); o.observe(stage); } scr.addEventListener("scroll", edge, { passive: true });
    // the words fade at the edge as well where more follows
    { const w = q(".pz-words"), more = () => w.classList.toggle("cut", stacked() && w.scrollHeight - w.clientHeight - w.scrollTop > 12), moreQ = () => { more(); toQuiz(); }; w.addEventListener("scroll", toQuiz, { passive: true }); w.addEventListener("scroll", more, { passive: true }); if (typeof ResizeObserver === "function") { const o = new ResizeObserver(moreQ); o.observe(w); for (const e of w.children) o.observe(e); } }
    // Escape, or Back on a phone, first puts the sheet with the tools away, and only then closes the window
    root.addEventListener("cancel", e => { if (e.target === root && sheet()) { e.preventDefault(); q("[data-p=more]").click(); q("[data-p=more]").focus({ preventScroll: true }); } });
    return { stop, fresh: () => { sections(); show(true); }, show: () => { dirty = 1; sections(); show(true); first(); } };
  }
  let fresh = null;
  const refresh = () => { if (fresh) fresh(); };   // the setting changed
  // the same thing in words, for the AI prompts
  const words = P => { const t = h => String(h).replace(/<\/?[a-z][^>]*>/gi, ""); return `Interactive part: ${t(say(now(P.name, P.start)))}. ${t(say(now(P.story, P.start)))}\nHow it matches the code:\n- ${P.map.map(m => m.map(t).join(" = ")).join("\n- ")}${P.link ? "\n" + t(say(now(P.link, P.start))) : ""}`; };
  // places for the nodes of a tree: { key: [x, y] }. kids(key) gives the children, left to right (null keeps a gap)
  function layTree(root, kids, o = {}) {
    const W = o.w || 360, top = o.top || 26, dy = o.dy || 54, pos = {}, deep = {}; let n = 0;
    const go = (k, d) => { const K = kids(k) || []; deep[k] = d; const xs = []; for (const c of K) xs.push(c === null ? n++ : go(c, d + 1)); const x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : n++; pos[k] = x; return x; };
    go(root, 0); const pad = o.pad || 30, sc = n > 1 ? Math.min((W - 2 * pad) / (n - 1), o.gap || 999) : 0, off = n > 1 ? (W - sc * (n - 1)) / 2 : W / 2;
    return Object.fromEntries(Object.keys(pos).map(k => [k, [off + pos[k] * sc, top + deep[k] * dy]]));
  }
  // ---------- loading: the parts of one domain share a file (content/play/list.js says which), fetched when a lesson needs it ----------
  const AT = {}; if (typeof PLAY_AT !== "undefined") for (const [f, ids] of Object.entries(PLAY_AT)) for (const id of ids) AT[id] = f;
  const has = id => id in PLAYS || id in AT;
  const load = id => id in PLAYS || !(id in AT) ? Promise.resolve() : fetchContent(`content/play/${AT[id]}.js`);
  const wait = () => (typeof Lgo === "undefined" ? "" : Lgo("busy", 44)) + "Loading the interactive part…";
  const slot = id => id in PLAYS ? html(PLAYS[id]) : `<section class="pz" data-slot="${id}" aria-label="Interactive part"><div class="pz-h"><h2 class="hsh">${typeof Sh === "undefined" ? "" : Sh("play")}Play with it</h2></div><div class="pz-pre pz-load" role="status">${wait()}</div></section>`;
  function fill(el, id) {
    const z = el.querySelector(".pz"); if (!z) return; if (id in PLAYS) return mount(z, PLAYS[id]);
    load(id).then(() => { if (!z.isConnected) return; swapIn(z, html(PLAYS[id]), n => mount(n, PLAYS[id])); if (typeof drawToc === "function") drawToc(); if (progress(id).done) document.dispatchEvent(new CustomEvent("tic:play", { detail: { id } })); }, () => { const b = z.querySelector(".pz-pre"); b.innerHTML = `The interactive part couldn't be loaded. <button type="button" class="btn">Try again</button>`; b.querySelector("button").onclick = () => { b.innerHTML = wait(); landOn(b); fill(el, id); }; });   // the contents lead to its new heading, and the lesson's end knows only now how many challenges there are
  }
  return { run, act, say, now, codeOf, copy, goalCtx, boardsHTML, html, mount, words, has, load, slot, fill, layTree, refresh, pieces, progress, BOARDS: Object.keys(B) };
})();
