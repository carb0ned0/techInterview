// Checks the interactive parts of lessons (content/play/*.js):
//  1. their data is complete, every challenge can be done and isn't done already at the start;
//  2. on the starting input, every "Try" button and many random inputs, the picture ends with the same result as the
//     Python shown next to it, and the highlighted lines follow the lines Python really runs;
//  3. in a browser, on a phone and on a computer: every button works, nothing overflows, nothing throws, every control shows the
//     value that the picture works with, "Show me" ticks nothing, and a press never takes the focus away from the keyboard.
// Usage: node tests/play.js [--only=dsa.bsearch,...] [--no-browser] [--part=1/4] [--seed=7] [--random=25] [--every] [--dir=folder with <lesson id>.js files that aren't in the app yet]
// Random inputs, random presses and the "Random" button use a fixed seed, so a failure shows up again on the next run: --seed=N tries others.
// --random=N looks at the picture of N more random inputs for each lesson, view and screen size: use it after changing how something is drawn.
// --every looks for names over each other and for tables that are cut off at every single step, not only at the start and the end. With --only it's on by itself.
const fs = require("fs"), path = require("path"), vm = require("vm"), { spawnSync } = require("child_process");
const root = path.join(__dirname, ".."), opt = n => (process.argv.find(a => a.startsWith("--" + n + "=")) || "").split("=")[1];
let fails = 0; const seenMsg = new Set(); const perId = {}, bad = m => { if (seenMsg.has(m)) return; seenMsg.add(m); fails++; const id = m.split(":")[0]; perId[id] = (perId[id] || 0) + 1; if (perId[id] <= 8) console.log("✗ " + m); else if (perId[id] === 9) console.log(`✗ ${id}: more of these`); };
const ctx = { console };
vm.createContext(ctx); vm.runInContext("var R = String.raw, Ic = k => '<svg class=\"ic\" data-ic=\"' + k + '\"></svg>';", ctx);
const only = opt("only") && opt("only").split(","), EVERY = !!only || process.argv.includes("--every"), dir = opt("dir"), src = f => fs.readFileSync(path.join(root, f), "utf8"), go = (code, f) => { try { vm.runInContext(code, ctx, { filename: f }); } catch (e) { bad(`${f}: ${e.message}`); } };
go(src("content/play/list.js") + ";var AT = PLAY_AT;", "content/play/list.js"); go(src("js/art.js"), "js/art.js"); go(src("js/play.js"), "js/play.js");
const known = new Set(Object.keys(ctx));   // the names that are there before the first part is loaded
const draft = {};   // lesson id -> file, for parts that are still being written
if (dir) for (const f of fs.readdirSync(dir)) if (f.endsWith(".js") && (!only || only.includes(f.slice(0, -3)))) { draft[f.slice(0, -3)] = path.join(dir, f); const t = fs.readFileSync(path.join(dir, f), "utf8"); go(/^(const|let|var|function|class) /m.test(t) ? "{" + t + "}" : t, f); }
if (!dir) for (const f of Object.keys(ctx.AT)) go(src(`content/play/${f}.js`), f);
for (const p of Object.values(vm.runInContext("PLAYS", ctx))) if (p.act) { const real = p.act; p.act = (s, key, add, ...a) => { let was = JSON.stringify(s); const r = real(s, key, (l, st, ...x) => { was = JSON.stringify(s); return add(l, st, ...x); }, ...a); if (JSON.stringify(s) !== was) bad(`${p.id}: act("${key}") changes the state (${Object.keys(s).filter(x => JSON.stringify(s[x]) !== JSON.stringify((JSON.parse(was) || {})[x])).join(", ")}) after its last add(), and that change is lost`); return r; }; }
const PLAYS = vm.runInContext("PLAYS", ctx), PLAYER = vm.runInContext("PLAYER", ctx), arts = new Set(vm.runInContext("Object.keys(ART)", ctx)), icons = new Set([...src("js/icons.js").matchAll(/^\s*"?([\w-]+)"?:/gm)].map(m => m[1]));
const [part, parts] = (opt("part") || "1/1").split("/").map(Number), L = Object.values(PLAYS).filter(p => !only || only.includes(p.id)).filter((_, i) => i % parts === part - 1);
for (const id of only || []) if (!PLAYS[id]) bad(`${id}: not found`);
for (const id of Object.keys(draft)) if (!PLAYS[id]) bad(`${draft[id]}: must call PLAY({ id: "${id}", ... })`);
const SEED = +(opt("seed") || 0);
const rnd = seed => () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
// options are shown as plain text: a tag like <code> would be readable
const noTag = (id, where, o) => { for (const code of [false, true]) { const t = PLAYER.say(o, code); if (/<\/?(code|em|strong|sub|sup|br)>|<\/[bi]>/i.test(t)) bad(`${id}: ${where}: options are plain text, so "${t.slice(0, 60)}" would show the tag`); } };
const EMO = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{2705}\u{274C}\u{2B50}]/u, plain = h => String(h).replace(/<\/?[a-z][^>]*>/gi, "");
const N = 150, jobs = [];
const text = (id, where, x, max) => { if (typeof x === "function") { const P = PLAYS[id]; for (const inp of [P.start, ...(P.tries || []).map(t => t.inp)]) text(id, where, x(PLAYER.copy(inp)), max); return; } for (const code of [false, true]) { const t = PLAYER.say(x, code); if (typeof t !== "string" || !t.trim()) { bad(`${id}: ${where} has no ${code ? "code" : "everyday"} text`); continue; } if (/undefined|NaN|\$\{|\[object|null\b/.test(plain(t)) && !(code && /null|NULL/.test(t))) bad(`${id}: ${where} says "${plain(t).slice(0, 90)}"`); if (EMO.test(t)) bad(`${id}: ${where} has an emoji`); const odd = t.replace(/<\/?(b|i|em|code|br|sub|sup)>/g, "").match(/<[a-z\/!][^<]{0,20}/i); if (odd) bad(`${id}: ${where} has "${odd[0]}": in text write &lt; for a "less than" sign (only b, i, code, sub, sup are tags)`); if (max && plain(t).length > max) bad(`${id}: ${where} is too long (${plain(t).length} letters, at most ${max}): ${plain(t).slice(0, 60)}…`); } };
function checkBoards(P, list, where) {
  if (!Array.isArray(list) || !list.filter(Boolean).length) return bad(`${P.id}: ${where}: draw() gave nothing`);
  for (const b of list.filter(Boolean)) if (!PLAYER.BOARDS.includes(b.t)) return bad(`${P.id}: ${where}: unknown board "${b.t}"`);
  for (const b of list.filter(Boolean)) if (b.t === "graph") for (const n of b.nodes) { if (n.hide) continue; const half = n.pic ? (n.pw || 50) / 2 : n.box ? (n.bw || Math.max(56, String(n.v).length * 7.4 + 18)) / 2 : n.r || 19; if (n.x - half < -2 || n.x + half > (b.w || 360) + 2) bad(`${P.id}: ${where}: "${n.v}" sticks out at the side of the picture`); }
  const pics = x => { if (x && typeof x === "object") { if (typeof x.pic === "string" && !arts.has(x.pic)) bad(`${P.id}: there is no drawing called "${x.pic}" (js/art.js)`); Object.values(x).forEach(pics); } }; pics(list);
  // the simple view: at most two pictures, and never none
  { const few = list.filter(b => b && !b.more).length; if (few > 2) bad(`${P.id}: ${where}: the simple view shows ${few} pictures. Two at most: mark the others more: true`); if (!few) bad(`${P.id}: ${where}: the simple view has no picture`); }
  let h; try { h = PLAYER.boardsHTML(list); } catch (e) { return bad(`${P.id}: ${where}: ${e.message}`); }
  const t = h.replace(/<[^>]+>/g, " ") + (h.match(/(aria-label|style|d|x|y|x1|y1)="[^"]*"/g) || []).join(" ");
  if (/undefined|NaN|\$\{|\[object|Infinity/.test(t)) bad(`${P.id}: ${where}: the picture has "${t.match(/.{0,40}(undefined|NaN|\[object|Infinity).{0,20}/)[0]}"`);
  for (const m of h.matchAll(/data-ic="([^"]*)"/g)) if (!icons.has(m[1])) bad(`${P.id}: icon "${m[1]}" doesn't exist`);
  const ks = [...h.matchAll(/data-k="([^"]+)"/g)].map(m => m[1]), dup = ks.find((k, i) => ks.indexOf(k) !== i); if (dup) bad(`${P.id}: ${where}: two things share the key ${dup}`);
  const n = (h.match(/data-k=/g) || []).length; if (n > 140) bad(`${P.id}: ${where}: ${n} moving things, too many for a phone`);
}
function checkRun(P, R, where) {
  if (!R.steps.length) return bad(`${P.id}: ${where}: no steps`);
  if (R.steps.length > 160) bad(`${P.id}: ${where}: ${R.steps.length} steps is too many to follow`);
  const lines = P.code ? PLAYER.codeOf(P, R.inp).split("\n").length : 0;
  R.steps.forEach((s, i) => {
    text(P.id, `${where} step ${i + 1}`, { e: s.e, c: s.c }, 330);
    for (const l of s.l) if (!Number.isInteger(l) || l < 1 || l > lines) bad(`${P.id}: ${where} step ${i + 1}: line ${l} doesn't exist`);
    if (s.ask) { const A = s.ask; text(P.id, `${where} question before step ${i + 1}`, A.q, 200); text(P.id, `${where} reason at step ${i + 1}`, A.why, 260); if (!(A.opts || []).length || A.opts.length < 2 || A.opts.length > 5 || !(A.a >= 0 && A.a < A.opts.length)) bad(`${P.id}: ${where} step ${i + 1}: a question needs 2 to 5 options and a right one`); else for (const code of [false, true]) { const o = A.opts.map(x => PLAYER.say(x, code)); if (new Set(o).size !== o.length) bad(`${P.id}: ${where} step ${i + 1}: two options read the same (${o.join(" | ")})`); } for (const o of A.opts || []) noTag(P.id, `${where} step ${i + 1}`, o); if (!i) bad(`${P.id}: the first step can't have a question`); }
    for (const code of [false, true]) checkBoards(P, P.draw(PLAYER.copy(s.s), { inp: R.inp, code, i, end: i === R.steps.length - 1 }), `${where} step ${i + 1} (${code ? "code" : "everyday"})`);
  });
}
const close = (a, b, tol) => typeof a === "number" && typeof b === "number" ? Math.abs(a - b) <= tol + 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)) : a && b && typeof a === "object" && typeof b === "object" ? Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => k in b && close(a[k], b[k], tol)) : a === b;
let jsRuns = 0;
function jsJob(P, R, where) {   // the JavaScript shown next to the picture, really run
  jsRuns++;
  try {
    const c = vm.createContext({ console: { log() {} } }), got = JSON.parse(JSON.stringify(vm.runInContext(`${P.pre || ""}\n${P.lang === "js" ? PLAYER.codeOf(P, R.inp) : ""}\n;${P.js(PLAYER.copy(R.inp), R.acts.slice())}`, c, { timeout: 2000 }) ?? null)), want = JSON.parse(JSON.stringify((P.out ? P.out(R) : R.result) ?? null));
    if (!close(got, want, P.tol || 0)) bad(`${P.id}: ${where}: JavaScript gives ${JSON.stringify(got).slice(0, 200)}, the picture gives ${JSON.stringify(want).slice(0, 200)}`);
  } catch (e) { bad(`${P.id}: ${where}: JavaScript error ${e.message}`); }
}
const isPy = P => !P.lang || P.lang === "py";
const pyJob = (P, R, where) => { if (P.js) jsJob(P, R, where); if (P.py) jobs.push({ id: P.id, where, pre: P.pre || "", code: isPy(P) && P.code ? PLAYER.codeOf(P, R.inp) : "", sql: P.lang === "sql" ? PLAYER.codeOf(P, R.inp) : "", py: P.py(PLAYER.copy(R.inp), R.acts.slice()), want: P.out ? P.out(R) : R.result === undefined ? null : R.result, lines: !isPy(P) || !P.code ? null : R.steps.filter(s => !s.free).flatMap(s => s.l), tol: P.tol || 0 }); };
for (const P of L) {
  const id = P.id;
  for (const k of ["name", "story"]) text(id, k, P[k], k === "name" ? 60 : 330);
  // what the learner is told at the start
  text(id, "task", P.task, 110); if (P.tap && !P.press) bad(`${id}: say what pressing the picture does (press)`); if (P.press) text(id, "press", P.press, 110); for (const code of [false, true]) if ([P.start, ...(P.tries || []).map(t => t.inp)].some(x => plain(PLAYER.say(PLAYER.now(P.story, x), code)).length > 130)) bad(`${id}: story is longer than 130 letters (${code ? "code" : "everyday"})`);
  // the start and end cards: what to look for, what you just saw, and one question that needs no picture
  text(id, "watch", P.watch, 110); text(id, "got", P.got, 220); if (!P.quiz) bad(`${id}: ask one question at the end (quiz)`);
  for (const Q of P.quiz ? (typeof P.quiz === "function" ? [P.start, ...(P.tries || []).map(t => t.inp)].map(x => P.quiz(PLAYER.copy(x))) : [P.quiz]) : []) { text(id, "quiz question", Q.q, 160); text(id, "quiz reason", Q.why, 260); if (!Array.isArray(Q.opts) || Q.opts.length < 2 || Q.opts.length > 4 || !(Q.a >= 0 && Q.a < Q.opts.length)) bad(`${id}: quiz needs 2 to 4 opts and a, the index of the right one`); else Q.opts.forEach(o => { text(id, "quiz option", o, 60); noTag(id, "quiz option", o); }); }
  // the fields for the learning cycle, all optional: what you can do afterwards, how the picture is the lesson's idea, and the second example
  if (P.aim !== undefined) text(id, "aim", P.aim, 110); if (P.link !== undefined) text(id, "link", P.link, 180);
  if (P.turn !== undefined) { const T = P.turn; text(id, "turn", { e: T.e, c: T.c }, 110); const no = T.inp && P.check ? P.check(PLAYER.copy(T.inp)) : ""; if (!T.inp) bad(`${id}: turn needs inp, the second example`); else if (no) bad(`${id}: turn isn't allowed by check(): ${no}`);
    else { const A = PLAYER.run(P, P.start), B = PLAYER.run(P, T.inp); if (JSON.stringify(A.steps) === JSON.stringify(B.steps)) bad(`${id}: turn is the same example as start`); if (B.steps.length < 5) bad(`${id}: turn has only ${B.steps.length} steps, it needs at least 5`); if (!B.steps.some(s => s.ask)) bad(`${id}: turn asks nothing: in "Your turn" the learner answers questions`); } }
  (P.goals || []).forEach((g, k) => { for (const f of ["hint", "how"]) if (g[f] !== undefined) text(id, `challenge ${k + 1}, ${f}`, g[f], f === "hint" ? 110 : 180); });
  if (P.tall !== undefined && String(P.tall).length < 20) bad(`${id}: tall must say why the picture can't be smaller`);
  for (const [k, lo, hi] of [["think", 2, 4], ["life", 2, 4], ["map", 3, 8]]) if (!Array.isArray(P[k]) || P[k].length < lo || P[k].length > hi) bad(`${id}: ${k} needs ${lo} to ${hi} entries`); else P[k].flat().forEach(x => typeof x === "string" ? text(id, k, x, 260) : bad(`${id}: ${k} is shown in both views, so it can't have a text for each ({ e, c })`));
  if (P.hint !== undefined) typeof P.hint === "function" ? bad(`${id}: hint can't be a function, the page would show its source`) : text(id, "hint", P.hint, 280);
  if (P.limit && typeof P.limit !== "string") bad(`${id}: limit is shown in both views, so it can't have a text for each`);
  if (!P.limit) bad(`${id}: say where the everyday picture stops being true (limit)`);
  if (!P.py && !P.js && !(P.nopy && P.nopy.length > 20)) bad(`${id}: needs py() (or js()), so that the picture can be checked against a real program; or nopy: "why nothing here can be computed"`);
  if (!P.code && !P.second) bad(`${id}: needs code, or second: ["Interview", "chat"] when the lesson has no code`);
  if (P.second && (P.second.length !== 2 || P.second[0].length > 12 || !icons.has(P.second[1]))) bad(`${id}: second must be [a short name, an icon]`);
  if (P.lang && !["py", "sql", "js", "text", "prose"].includes(P.lang)) bad(`${id}: unknown lang ${P.lang}`);
  if (["text", "prose"].includes(P.lang) && !P.pane) bad(`${id}: say what the text on the right is (pane)`);
  for (const f of P.inputs || []) { text(id, `input ${f.k}`, f.n, 60); if (!["pick", "many", "range", "num", "list", "text"].includes(f.t)) bad(`${id}: input ${f.k}: unknown kind ${f.t}`); if (!(f.k in P.start)) bad(`${id}: input ${f.k} isn't in start`); }
  if (!P.acts && !P.random) bad(`${id}: needs random()`);
  if ((P.goals || []).length < 2) bad(`${id}: needs at least 2 challenges`);
  if (JSON.stringify(P.life.concat(P.think, P.map.flat(), P.limit)).match(EMO)) bad(`${id}: has an emoji`);
  const max = P.lang === "prose" ? 170 : 62; for (const l of P.code ? PLAYER.codeOf(P, P.start).split("\n") : []) if (l.length > max) bad(`${id}: code line longer than ${max} letters: ${l}`);
  try {
    const inputs = [["start", P.start], ...(P.turn && P.turn.inp ? [["turn", P.turn.inp]] : []), ...(P.tries || []).map((t, k) => ["try " + (k + 1), t.inp])];
    if (P.random) { const r = rnd(7 + SEED); for (let k = 0; k < N; k++) inputs.push(["random " + JSON.stringify(k), P.random(r)]); }
    for (const [w, inp] of inputs) {
      const err = P.check ? P.check(PLAYER.copy(inp)) : ""; if (err) { bad(`${id}: ${w} isn't allowed by check(): ${err}`); continue; }
      for (const f of P.inputs || []) if (f.t === "list" || f.t === "text") { const v = inp[f.k], n = (Array.isArray(v) ? v.join(", ") : String(v)).length, m = f.max || 60; if (n > m) bad(`${id}: ${w.slice(0, 40)}: the box for ${f.k} takes ${m} letters and shows ${n}, so nothing can be typed into it`); }
      const before = JSON.stringify(inp), R = PLAYER.run(P, inp); checkRun(P, R, w.startsWith("random") ? w + " " + before.slice(0, 160) : w); if (JSON.stringify(inp) !== before) bad(`${id}: run() changed its input`);
      if (JSON.stringify(PLAYER.run(P, inp).steps) !== JSON.stringify(R.steps)) bad(`${id}: the same input gives a different run the second time`);
      pyJob(P, R, w + " " + before.slice(0, 200));
      if (w === "start" || w === "turn") for (const code of [false, true]) R.steps.forEach((s, i) => { if (i && PLAYER.say(s, code) === PLAYER.say(R.steps[i - 1], code)) bad(`${id}: step ${i + 1} says the same as the step before (${code ? "code" : "everyday"}), so Next seems to do nothing. Say what is different: "${plain(PLAYER.say(s, code)).slice(0, 80)}"`); });
    }
    const S = PLAYER.run(P, P.start);
    (P.goals || []).forEach((g, k) => {
      text(id, `challenge ${k + 1}`, g.n, 120); if (/[.!?]$/.test(g.n)) bad(`${id}: challenge ${k + 1}: no full stop at the end`);
      if (S.steps.some((_, i) => g.ok(PLAYER.goalCtx(P, S, i)))) bad(`${id}: challenge ${k + 1} is already done by the starting input`);
      const no = P.check && P.check(PLAYER.copy(g.by.inp || P.start)); if (no) bad(`${id}: the example of challenge ${k + 1} isn't allowed by check(), so "Show me" can't load it: ${no}`);
      const R = PLAYER.run(P, g.by.inp || P.start); for (const a of g.by.acts || []) PLAYER.act(P, R, R.steps.length - 1, a);
      const i = g.by.at === undefined ? R.steps.length - 1 : g.by.at; if (!g.ok(PLAYER.goalCtx(P, R, i))) bad(`${id}: "Show me" doesn't do challenge ${k + 1}`);
      checkRun(P, R, `challenge ${k + 1}`); pyJob(P, R, `challenge ${k + 1}`);
    });
    // lessons with action buttons: press them at random
    if (P.acts) for (let k = 0; k < 60; k++) {
      const r = rnd(k + 11 + 1000 * SEED), R = PLAYER.run(P, P.random && k % 3 ? P.random(r) : P.start);
      for (let j = 0; j < 14; j++) { const s = R.steps[R.steps.length - 1].s, A = P.acts(PLAYER.copy(s), { inp: R.inp, code: false }).filter(a => !a.off); if (!A.length) break; { const all = P.acts(PLAYER.copy(s), { inp: R.inp, code: false }), few = all.filter(a => !a.more).length; if (all.length > 3 && few > 3) bad(`${id}: ${few} action buttons in the simple view. Three at most: mark the others more: true`); if (!few && !P.tap) bad(`${id}: every action button is marked more: true`); } for (const a of A) { text(id, "action button", a.n, 40); if (a.ic && !icons.has(a.ic)) bad(`${id}: icon "${a.ic}" doesn't exist`); } PLAYER.act(P, R, R.steps.length - 1, A[Math.floor(r() * A.length)].k); }
      checkRun(P, R, `random presses ${k + 1} (${R.acts.join(" ")})`); pyJob(P, R, `random presses ${k + 1}: ${R.acts.join(" ")}`);
    }
    // lessons whose picture can be pressed: press it at random too
    if (P.tap) for (let k = 0; k < 40; k++) {
      const r = rnd(k + 71 + 1000 * SEED); let R = PLAYER.run(P, P.random && k % 3 ? P.random(r) : P.start); const did = [];
      for (let j = 0; j < 9; j++) {
        const s = R.steps[R.steps.length - 1].s, on = k % 4 === 3 ? Math.floor(r() * R.steps.length) : R.steps.length - 1, g = R.steps[on].g, last = on === R.steps.length - 1 || R.steps[on + 1].g !== g, h = PLAYER.boardsHTML(P.draw(PLAYER.copy(R.steps[on].s), { inp: R.inp, code: !!(k % 2), i: on, end: last })),   // now and then an older step is on screen
          T = [...h.matchAll(/data-tap="([^"]*)"/g)].map(m => m[1].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")).map(x => [x])
            .concat([...h.matchAll(/data-plot='([^']*)'/g)].map(m => { const [, , , , x0, x1, y0, y1, name] = JSON.parse(m[1]); return [name || "plot", [x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)]]; })); if (!T.length) break;   // charts and grids say where they were pressed
        const [t, xy] = T[Math.floor(r() * T.length)], a = P.tap(t, PLAYER.copy(s), PLAYER.copy(R.inp), xy); if (!a) continue; did.push(xy ? `${t} ${xy.map(v => v.toFixed(1))}` : t);
        if (a.act !== undefined) PLAYER.act(P, R, R.steps.length - 1, a.act); else if (!(P.check && P.check(PLAYER.copy(a.inp)))) R = PLAYER.run(P, a.inp);
      }
      if (did.length) { checkRun(P, R, `pressing the picture ${k + 1} (${did.join(" ")})`); pyJob(P, R, `pressing the picture ${k + 1}: ${did.join(" ")}`); }
    }
    // "Change it": the learner's own input, one change after another, read the way js/play.js reads it
    if ((P.inputs || []).length) for (let k = 0; k < 24; k++) {
      const r = rnd(k + 131 + 1000 * SEED), did = [], own = P.random && k % 3 ? () => P.random(r) : () => P.start; let inp = PLAYER.copy(own()), R = null;
      for (let j = 0; j < 5; j++) {
        const f = P.inputs[Math.floor(r() * P.inputs.length)], o = f.opts ? f.opts[Math.floor(r() * f.opts.length)][0] : 0, v = P.random ? P.random(r)[f.k] : inp[f.k], st = f.step || 1;
        const val = f.t === "pick" ? f.num ? +o : String(o) : f.t === "many" ? f.opts.map(x => x[0]).filter(x => x === o ? !inp[f.k].includes(o) : inp[f.k].includes(x)) : f.t === "list" ? [].concat(v).join(", ").split(/[\s,;]+/).filter(Boolean).map(x => !f.raw && isFinite(+x) ? +x : x) : f.t === "text" ? String(v)
          : +Math.min(f.max, f.min + Math.floor(r() * ((f.max - f.min) / st + 1)) * st).toFixed(6);
        const n = Object.assign(PLAYER.copy(inp), { [f.k]: val }), m = P.fix ? P.fix(n, f.k) : n; did.push(`${f.k} = ${JSON.stringify(val)}`);
        if (!m || typeof m !== "object" || Object.keys(P.start).some(x => m[x] === undefined && P.start[x] !== undefined)) { bad(`${id}: fix() has to return the whole input (after ${did.join(", ")})`); R = null; break; }
        if (P.check && P.check(PLAYER.copy(m))) continue;   // the learner reads why, and the input stays as it was
        inp = m; R = PLAYER.run(P, inp);
      }
      if (R) { checkRun(P, R, `own input ${k + 1} (${did.join(", ")})`); pyJob(P, R, `own input ${k + 1}: ${JSON.stringify(inp).slice(0, 200)}`); }
    }
    // the smallest and the largest of each box. And what is typed is text: "<b>" in it must never become a part of the page
    for (const f of P.inputs || []) {
      const own = v => { const n = Object.assign(PLAYER.copy(P.start), { [f.k]: v }), m = P.fix ? P.fix(n, f.k) : n; return m && !(P.check && P.check(PLAYER.copy(m))) ? m : null; };
      for (const v of f.t === "num" || f.t === "range" ? [f.min, f.max] : f.t === "list" ? [1, 2].map(k => [].concat(P.start[f.k]).slice(0, k)) : []) { const m = own(v); if (m) { const R = PLAYER.run(P, m), w = `${f.k} = ${JSON.stringify(v)}`; checkRun(P, R, w); pyJob(P, R, w); } }
      if (f.t === "text" || f.t === "list") for (const raw of ["Q<b>qz", "a<b", "<img src=x>"]) {
        const m = own(f.t === "list" ? raw.split(/[\s,;]+/).filter(Boolean) : raw); if (!m) continue;
        const look = (x, where) => { for (const code of [false, true]) if (/<(b>qz|b(?![>a-z])|img src=x)/i.test(PLAYER.say(x, code))) bad(`${id}: what is typed for ${f.k} gets into ${where} as HTML: write &lt; for <`); };
        for (const k of ["name", "story", "task", "watch", "got", "press"]) if (P[k]) look(PLAYER.now(P[k], m), k);
        PLAYER.run(P, m).steps.forEach((s, i) => { look(s, `the sentence of step ${i + 1}`); if (s.ask) { look(s.ask.q, `the question before step ${i + 1}`); look(s.ask.why, `the reason at step ${i + 1}`); } });
      }
    }
  } catch (e) { bad(`${id}: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); }
  // a name without const or let belongs to the whole page: it can replace something of the browser, like window.open
  for (const k of Object.keys(ctx)) if (!known.has(k)) { known.add(k); bad(`${id}: "${k}" is set without const or let`); }
}
// ---------- the same runs in Python ----------
const PY = `
import sys, json
def close(a, b, tol):
    if isinstance(a, bool) or isinstance(b, bool): return a is b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)): return abs(a - b) <= (tol or 0) + 1e-9 * max(1, abs(a), abs(b))
    if isinstance(a, list) and isinstance(b, list): return len(a) == len(b) and all(close(x, y, tol) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict): return a.keys() == b.keys() and all(close(a[k], b[k], tol) for k in a)
    return a == b
out, cache = [], {}
for j in json.load(sys.stdin):
    g, ran = {"SQL": j["sql"], "__name__": "play"}, []
    seen = {}
    def tr(f, e, a):
        if f.f_code.co_filename != "<shown>": return None
        # Python 3.14 reports a line reached by a loop running out only as the function's return, not as a line
        if (e == "line" or e == "return" and seen.get(f) != f.f_lineno) and len(ran) < 200000: ran.append(f.f_lineno)
        if e == "return":
            seen.pop(f, None)
            if f.f_back and f.f_back.f_code.co_filename == "<shown>": ran.append(f.f_back.f_lineno)   # back in the line that made the call
        else: seen[f] = f.f_lineno
        return tr
    try:
        exec(j["pre"], g)
        k = j["code"]
        if k not in cache: cache[k] = compile(k, "<shown>", "exec")
        exec(cache[k], g)
        got = None
        sys.settrace(tr)
        try:
            src = j["py"]
            if "\\n" in src: exec(compile(src, "<call>", "exec"), g); got = g.get("RESULT")
            else: got = eval(compile(src, "<call>", "eval"), g)
        finally: sys.settrace(None)
        got = json.loads(json.dumps(got))
        if not close(got, j["want"], j["tol"]): out.append(f"{j['id']}: {j['where']}: Python gives {json.dumps(got)[:200]}, the picture gives {json.dumps(j['want'])[:200]}")
        elif j["lines"] is not None:
            it, src = iter(ran), j["code"].split("\\n")
            for n, l in enumerate(j["lines"]):
                if 0 < l <= len(src) and src[l - 1].strip() == "else:": continue   # Python doesn't report a bare else
                if not any(x == l for x in it): out.append(f"{j['id']}: {j['where']}: the highlighted lines don't follow the real run, at line {l} (highlight number {n + 1}: {j['lines'][max(0, n - 6):n + 3]})"); break
    except Exception as e: out.append(f"{j['id']}: {j['where']}: Python error {type(e).__name__}: {e}")
print(json.dumps(out))`;
{
  const r = spawnSync(process.env.PYTHON || "python3", ["-c", PY], { input: JSON.stringify(jobs), maxBuffer: 1 << 28, encoding: "utf8" });
  if (r.status !== 0) bad("Python: " + r.stderr.slice(-600)); else JSON.parse(r.stdout).forEach(bad);
}
console.log(`${L.length} interactive lessons · ${jobs.length} runs compared with Python${jsRuns ? ` · ${jsRuns} with JavaScript` : ""}${fails ? "" : " · all the same"}`);

// ---------- in a browser ----------
(async () => {
  if (!process.argv.includes("--no-browser")) {
    const { name, browser, phone: small } = require("./browser"), { serve } = require("./serve"), b = await browser.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
    const half = async (phone) => {
      const c = await b.newContext(phone ? small(360, 780) : { viewport: { width: 1366, height: 860 } }), p = await c.newPage(); await c.addInitScript(f => { if (f) localStorage.setItem('tic:settings', JSON.stringify({ anim: 'off', play: 'simple' })); localStorage.setItem('tic:pz', JSON.stringify({ base: 'simple', open: {}, guide: 1 })); }, phone);
      await c.addInitScript(seed => { let s = seed; Math.random = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; }, +(opt("seed") || 20260101)); const who = phone ? "phone" : "computer";
      let at = ""; p.on("pageerror", e => bad(`${at} (${who}): ${e.message}`)); await p.route(/^https?:/, r => r.abort());
      await p.goto("file://" + path.join(root, "index.html")); await p.waitForTimeout(500);
      for (const f of Object.values(draft)) await p.addScriptTag({ content: "{" + fs.readFileSync(f, "utf8") + "}" });
      for (const P of L) {
        at = P.id; await p.evaluate(id => { location.hash = "#c-" + id; }, P.id); await p.waitForSelector(`.view.on .pz[data-play="${P.id}"]`, { timeout: 20000 }).catch(() => bad(`${at} (${who}): isn't on the lesson page`));
        // the card in the lesson: small, calm, one button. It opens the window
        for (const m of await p.evaluate(async ([id, phone]) => {
          const out = [], r = document.querySelector(`.view.on .pz[data-play="${id}"]`), b = r.querySelector("[data-p=open]"), h = r.getBoundingClientRect().height, most = phone ? 420 : 380, wait = t => new Promise(f => setTimeout(f, t)); await wait(60);
          if (h >= most) out.push(`the card in the lesson is ${Math.round(h)}px high (under ${most})`);
          if (!r.querySelector(".pz-mini").firstElementChild || !r.querySelector(".pz-mini").inert || r.querySelector(".pz-mini").offsetHeight < 20) out.push("the card shows no picture, or one that can be pressed"); if (r.querySelector(".pz-look [data-tap],.pz-look [tabindex]")) out.push("something in the card's picture can be pressed");
          if (r.querySelector(".pz-one").textContent.trim().length < 12 || /undefined|NaN|\[object/.test(r.textContent)) out.push("the card doesn't say what it is"); if (b.textContent.trim() !== "Play" || [...r.querySelectorAll("button")].filter(x => x.getClientRects().length && !x.closest("[inert]")).length !== 1) out.push("the card doesn't have the one button Play");
          r.scrollIntoView({ block: "center", behavior: "instant" }); await wait(20); window.topWas = b.getBoundingClientRect().top; b.click(); document.getAnimations().forEach(x => { try { x.finish(); } catch (e) { /* one that never ends */ } }); const w = r.querySelector("dialog.pz-win"); if (!w || !w.open) return [...out, "Play opens no window"];
          const s = w.getBoundingClientRect(); if (s.left > .5 || s.top > .5 || s.right < innerWidth - .5 || s.bottom < innerHeight - .5) out.push("the window doesn't fill the screen");
          return out;
        }, [P.id, phone]).catch(e => [e.message.split("\n")[0]])) bad(`${P.id} (${who}): ${m}`);
        // the simple view is what people meet first
        for (const m of await p.evaluate(async ([id, tidy, phone]) => {
          const out = [], z = document.querySelector(`.view.on .pz[data-play="${id}"] dialog.pz-win`), q = s => z.querySelector(s), vis = e => !!e && e.getClientRects().length > 0, sec = s => q(`[data-sec=${s}]`), P = PLAYS[id];
          const num = () => q(".pz-n0").textContent.match(/\d+/g).map(Number), last = () => num()[0] === num()[1], bar = k => q(`[data-st="${k}"]`), words = h => { const d = document.createElement("div"); d.innerHTML = h; return d.textContent.replace(/\s+/g, " ").trim(); }, said = e => e.textContent.replace(/\s+/g, " ").trim(), to = k => { const s = q(".pz-scrub"); s.value = k; s.dispatchEvent(new Event("input", { bubbles: true })); };
          // stage 1, before the first step: what you will be able to do, what this is, what to watch for, the picture, and one button
          { const W = q(".pz-what"), st = q("[data-p=start]");
            if (!vis(st) || !vis(W)) out.push("no beginning before step 1");
            else { for (const e of [".pz-aim", ".pz-story", ".pz-wf"]) if (!q(e) || said(q(e)).length < 12) out.push(`the beginning doesn't say: ${e}`); if (/undefined|NaN|\[object/.test(W.textContent)) out.push("the beginning says undefined"); if (!vis(q(".pz-stage"))) out.push("the picture isn't there from the beginning");
              const go = [...z.querySelectorAll(".pz-ctl button")].filter(vis); if (go.length !== 1 || go[0] !== st) out.push("more than one button leads on at the beginning"); { const a = st.getBoundingClientRect(); if (a.bottom > innerHeight || a.top < 0) out.push("Start isn't in sight"); }
              st.click(); if (vis(st) || !vis(q("[data-p=next]"))) out.push("Start doesn't begin the demonstration"); if (document.hasFocus() && document.activeElement !== q("[data-p=next]")) out.push("Start doesn't move the focus to Next, but to " + document.activeElement.outerHTML.slice(0, 80)); } }
          if ([0, 1, 2, 3].some(k => !vis(bar(k)) || bar(k).disabled) || z.querySelectorAll('[data-st][aria-current="step"]').length !== 1) out.push("the four stages can't all be opened, or none is marked as the current one");
          for (const s of [".pz-code pre", ".pz-in", ".pz-goals", ".pz-think", ".pz-scrub", ".pz-acts"]) if (vis(q(s))) out.push(`the demonstration shows ${s}`);
          // the sentence and Next are always in sight, without scrolling, and so is the picture (a tall one scrolls inside its place)
          // before anything is changed, the challenge is what has to be in sight; the sentence of the last step stands under it
          const high = w => { const S = q(q(".pz-box").matches(".fresh") && q(".pz-what .g") ? ".pz-what .g" : ".pz-say").getBoundingClientRect(), W = q(".pz-words").getBoundingClientRect(), N = q("[data-p=next]").getBoundingClientRect(), c = q(".pz-scr"), C = c.getBoundingClientRect();
            { const e = [...z.querySelectorAll(".pz-what h3,.pz-what .g,.pz-what .g~p,.pz-note")].find(e => { const b = e.getBoundingClientRect(); return b.height && b.top < W.top - 2 && b.bottom > W.top + 2; }); const w1 = q(".pz-words"); if (e && !q(".pz-ask:not(.open) p") && w1.scrollHeight - w1.clientHeight - w1.scrollTop > 2) out.push(`${w}: the words are cut in the middle of "${said(e).slice(0, 30)}"`); }
            const V = q(".pz-ask:not(.open) p"), v = V && V.getBoundingClientRect(), told = v && v.height && v.bottom <= W.bottom + 1;   // after an answer, whether it was right comes first
            if (S.bottom > W.bottom + 1 || S.bottom > innerHeight + 1 || S.top < W.top - 1 && !told) out.push(`${w}: the sentence isn't all in sight (${Math.round(S.bottom - W.bottom)}px hidden)`); if (N.bottom > innerHeight + 1 || N.top < 0) out.push(`${w}: Next isn't in sight`);
            if (C.height < Math.min(q(".pz-stage").offsetHeight, phone ? 130 : 300) - 1) out.push(`${w}: the picture has only ${Math.round(C.height)}px`);
            if (tidy && phone && !P.tall && !q(".pz-box").matches(".ended,.asking") && c.scrollHeight > c.clientHeight + 40) out.push(`${w}: ${c.scrollHeight - c.clientHeight}px of the picture don't fit on the phone`); };
          const look = w => { high(w); const n = z.querySelectorAll(".pz-stage .pz-b").length; if (!n) out.push(`${w}: the simple view has no picture`); if (tidy && n > 2) out.push(`${w}: the simple view shows ${n} pictures`); if (z.querySelectorAll(".pz-acts [data-act]").length > 3) out.push(`${w}: more than 3 action buttons in the simple view`);
            for (const b of z.querySelectorAll(".pz-stage .pz-b")) { const can = b.querySelector("[data-tap],[data-plot]"), sign = b.querySelector(".pz-can") || b.querySelector(".hd") && !b.matches(".many") || b.querySelector("button[data-tap]"); if (can && !sign) out.push(`${w}: something can be pressed, but nothing shows it`); if (!can && b.querySelector(".pz-can,.hd")) out.push(`${w}: a hand on something that can't be pressed`); } };
          const walk = (w, quiz) => { let n = 0; for (let k = 0; k < 400 && !last(); k++) { q("[data-p=next]").click(); if (q("[data-o]")) { n++; if (!quiz) out.push(`${w}: a question in the demonstration`); if (vis(q(".pz-turn"))) out.push("the action buttons stay while a question is open"); if (!q(".pz-plus").inert) out.push("the tools stay active while a question is open"); q("[data-o]").click(); if (!q(".pz-ask p")) out.push(`${w}: no answer after a question`); } (k % 5 ? high : look)(`${w}, step ${k + 2}`); if (q(".pz-stage [data-tap],.pz-stage [data-plot]")) out.push(`${w}: something in the picture can be pressed`); } return n; };
          const saved = k => !!store.get("pzd", {})[id + (k === undefined ? "" : "#g" + k)], on = () => q("[data-p=on]");
          look("watch"); walk("watch", false); if (!vis(q(".pz-end")) || said(q(".pz-got")).length < 40) out.push("the demonstration doesn't end with what you just saw"); if (/undefined|NaN|\[object/.test(q(".pz-end").textContent)) out.push("its end says undefined"); if (saved() ) out.push("only watching is saved as played");
          if (P.link && !said(q(".pz-end")).includes(words(PLAYER.say(PLAYER.now(P.link, P.start))))) out.push("the end of the demonstration doesn't say what it means for the lesson");
          // so far: the sentences before this one, the newest on top. Each leads back
          { const L = PLAYER.run(P, P.start).steps.map(s => words(PLAYER.say(s, false))), B = [...z.querySelectorAll(".pz-past [data-step]")]; if (B.length !== L.length - 1 || B.some((b, j) => +b.dataset.step !== L.length - 2 - j || !said(b).endsWith(L[L.length - 2 - j]))) out.push("So far doesn't show the steps before this one"); else if (B[0]) { B[0].click(); if (num()[0] !== L.length - 1) out.push("a sentence under So far doesn't lead back to its step"); to(L.length - 1); } }
          // stage 2: another example, questions with their answers, one question about the idea. Then it counts as played
          if (!vis(on()) || on().dataset.to !== "1") out.push("the end of the demonstration doesn't lead to Your turn"); else { on().click(); if (num()[0] !== 1 || vis(q(".pz-end")) || vis(q(".pz-past"))) out.push("Your turn shows something of the demonstration"); if (said(q(".pz-what")).length < 30) out.push("Your turn doesn't say what to do"); if (P.turn && !said(q(".pz-what")).includes(words(PLAYER.say(P.turn, false)))) out.push("Your turn doesn't say its own sentence");
            look("your turn"); const n = walk("your turn", true), E = q(".pz-end"); if (!vis(E)) out.push("your turn has no end"); if (n && !new RegExp(`\\d+ of ${n} right`).test(E.textContent)) out.push("the end of your turn doesn't say how many were right"); if (/undefined|NaN|\[object/.test(E.textContent)) out.push("the end of your turn says undefined"); if (E.getBoundingClientRect().right > q(".pz-words").getBoundingClientRect().right + 1) out.push("the end sticks out of its place");
            if (P.quiz) { const inp = P.turn ? P.turn.inp : ((P.tries || []).find(t => { const S = (!P.check || !P.check(PLAYER.copy(t.inp))) && PLAYER.run(P, t.inp).steps; return S && S.length > 4 && S.some(s => s.ask); }) || { inp: P.start }).inp, Q = PLAYER.now(P.quiz, inp), o = E.querySelectorAll("[data-eq]"); if (vis(on()) && on().dataset.to !== "quiz") out.push("the next stage is offered before the question at the end is answered"); if (o.length !== Q.opts.length) out.push("the end doesn't ask its question"); else { [...o].find(b => +b.dataset.eq === Q.a).click(); const v = q(".pz-eq p"); if (!v || !v.classList.contains("ok")) out.push("the right answer to the end question isn't marked right"); } } }
          if (!saved() || !PLAYER.progress(id).done) out.push("the end of Your turn isn't saved as played"); if (!vis(on()) || on().dataset.to !== "2") out.push("the end of Your turn doesn't lead to Change it"); else on().click();
          // stages 3 and 4: a challenge, a hint, and the controls right there. Nothing old on the left
          const old = w => { for (const e of [".pz-end", ".pz-got", ".pz-eq p"]) if (vis(q(e))) out.push(`${w}: what was said at the end of the last run stays (${e})`); }, tools = () => vis(q(".pz-in")) || vis(q(".pz-acts [data-act]")) || !!q(".pz-stage [data-tap],.pz-stage [data-plot]") || phone && vis(q("[data-p=more]")) && q("[data-p=more]").matches(".lead"), lead = () => { const b = q(".pz-ctl .lead"); return b && vis(b) && vis(b.querySelector("span")) && b.querySelector("span").offsetWidth > 20 ? b.dataset.p : ""; };
          const say = PLAYER.say; P.goals.forEach((g, k) => { bar(k ? 3 : 2).click(); for (let j = 0; j < 4 && !said(q(".pz-what")).includes(words(say(g.n, false))); j++) if (q("[data-p=other]")) q("[data-p=other]").click(); old("challenge " + (k + 1)); if (!said(q(".pz-what")).includes(words(say(g.n, false)))) out.push(`challenge ${k + 1} isn't named on the left`); if (said(q(".pz-what .pz-hint")).length < 12) out.push(`challenge ${k + 1} has no hint`); if (g.hint && !said(q(".pz-what")).includes(words(say(g.hint, false)))) out.push(`challenge ${k + 1} doesn't show its hint`); if (!tools()) out.push(`challenge ${k + 1}: nothing to change it with is in sight`);
            // the way to do it is what the page offers: what is done by pressing isn't found under Change it
            { const by = g.by.inp || {}, off = Object.keys(by).filter(x => JSON.stringify(by[x]) !== JSON.stringify(P.start[x])), F = (P.inputs || []).filter(f => off.includes(f.k)), press = !!(P.tap || P.acts) && (!!g.by.acts || off.length > F.length); if (press && !F.length) { if (phone && lead() !== "which") out.push(`challenge ${k + 1} is done by pressing, but the large button says "${q(".pz-ctl .lead") ? said(q(".pz-ctl .lead")) : "nothing"}"`); if (vis(q(".pz-in"))) out.push(`challenge ${k + 1} is done by pressing, but it opens the controls`); }
              if (press && F.length && !g.hint && !/ Then: /.test(said(q(".pz-what .pz-hint")))) out.push(`challenge ${k + 1}: its hint doesn't speak of the presses it needs`); } high("challenge " + (k + 1)); });
          { const R = PLAYER.run(P, P.start), any = P.acts && P.acts(R.steps[R.steps.length - 1].s, { inp: R.inp, code: false }).some(a => !a.off); if (any && !vis(q(".pz-acts"))) out.push("no action buttons where you change something"); }
          // buttons that can do nothing now step aside: on a phone each of them as long as nothing was changed, everywhere when all of them are greyed out
          { const B = [...z.querySelectorAll(".pz-acts [data-act]")].filter(vis), off = B.filter(b => b.disabled); if (phone && off.length || B.length && off.length === B.length) out.push(`the greyed-out button "${said(off[0])}" takes the room of the text`); }
          // "Show me" shows the way from its first step; the tick is for doing it yourself. Then it leads to doing it, and on to the next one
          P.goals.forEach((g, k) => { bar(k ? 3 : 2).click(); const b = q(`.pz-goals [data-goal="${k}"]`); if (!b) return out.push(`challenge ${k + 1} is ticked by only looking on`); b.click(); const at = num()[0], m = num()[1]; if (m > 1) old("Show me " + (k + 1)); if (m > 1 && !g.by.acts && at !== 1) out.push(`Show me ${k + 1} starts at step ${at}, not at the first`); if (g.by.acts && at >= m) out.push(`Show me ${k + 1} starts at the end`);
            if (!said(q(".pz-what")).includes(words(say(g.n, false)))) out.push(`Show me ${k + 1} doesn't say what it shows`); if (!vis(q(".pz-note")) || said(q(".pz-note")).length < 6) out.push(`Show me ${k + 1} doesn't say what is done in it`); { const m = /is now (.+?)\. Pressed: (.+) \((?:2|4) times\)/.exec(said(q(".pz-note"))); if (m && m[1].includes(m[2])) out.push(`Show me ${k + 1}: "${m[2]}" in and out again says nothing`); } if (!vis(q(".pz-what h3"))) out.push(`Show me ${k + 1} doesn't say above the challenge that it is a demonstration`); high("Show me " + (k + 1));
            if (g.by.acts && !g.by.inp && !/^It begins /.test(said(q(".pz-note")))) out.push(`Show me ${k + 1} doesn't say why it begins at step ${at}`);
            { const T = said(q(".pz-note")), ids = []; for (const [f, v] of Object.entries(g.by.inp || {})) if (Array.isArray(v) && !(P.inputs || []).some(x => x.k === f)) ids.push(...v.filter(x => typeof x === "string" && /^[a-z]\w{0,7}$/.test(x))); const scene = words(q(".pz-stage").innerHTML.replace(/aria-label="([^"]*)"/g, ">$1<")).toLowerCase(), shownAs = (P.inputs || []).flatMap(f => (f.opts || []).map(o => words(say(o[1], false)).toLowerCase())), odd = ids.find(x => !shownAs.includes(x) && new RegExp(`(: |, )${x}(,|;|\\.|$)`).test(T) && !new RegExp(`\\b${x}\\b`).test(scene)); if (odd) out.push(`Show me ${k + 1} says "${odd}", a name that only the program knows: ${T}`); }
            to(0); to(m - 1); if (g.by.acts && !/^Press/.test(said(q(".pz-note")))) out.push(`Show me ${k + 1} doesn't say what is pressed`); if (saved(k)) out.push(`"Show me" ticks challenge ${k + 1} by itself`); if (g.how && !said(q(".pz-end")).includes(words(say(g.how, false)))) out.push(`the end of Show me ${k + 1} doesn't say why it works`);
            if (!vis(on()) || on().dataset.to !== "do") return out.push(`after Show me ${k + 1}, nothing leads to doing it yourself`); if (P.goals.length > 1 && !q(".pz-end [data-do]")) out.push(`after Show me ${k + 1}, nothing leads to the next challenge`); on().click(); old("Now you do it " + (k + 1)); if (!said(q(".pz-what")).includes(words(say(g.n, false))) || on().dataset.to === "do" && vis(on())) out.push(`Now you do it ${k + 1} doesn't lead to the challenge`); if (saved(k)) out.push(`Now you do it ticks challenge ${k + 1} by itself`); });
          // whatever is changed or pressed: what was said about the last run is gone, a few words say what changed, and all sentences on the left are those of this run
          { const check = P.check; let used = P.start; P.check = inp => { const e = check ? check(inp) : ""; if (!e) used = PLAYER.copy(inp); return e; };
            const same = w => { old(w); const L = PLAYER.run(P, used).steps.map(s => words(say(s, false))), now = num()[0] - 1, B = [...z.querySelectorAll(".pz-past [data-step]")]; if (num()[1] === L.length && (!said(q(".pz-say")).endsWith(L[now]) || vis(q(".pz-past")) && B.some(b => !said(b).endsWith(L[+b.dataset.step])))) out.push(`${w}: the left side shows sentences of another run`); if (!vis(q(".pz-note")) || said(q(".pz-note")).length < 6) out.push(`${w}: nothing says what changed`); };
            const first = { range: f => { const e = q(`[data-in="${f.k}"]`); e.value = +e.value === f.max ? f.min : f.max; e.dispatchEvent(new Event("input", { bubbles: true })); }, num: f => q(`[data-${P.start[f.k] >= f.max ? "dec" : "inc"}="${f.k}"]`).click(), pick: f => z.querySelector(`[data-pick="${f.k}"]:not(.on)`).click() };
            for (const st of [0, 1, 2, 3]) for (const f of (P.inputs || []).filter(f => first[f.t]).slice(0, 2)) { bar(st).click(); if (vis(q("[data-p=start]"))) q("[data-p=start]").click(); to(num()[1] - 1); const was = JSON.stringify(used); first[f.t](f); if (q(".pz-err").textContent || JSON.stringify(used) === was) continue; same(`stage ${st + 1}, after a change of ${say(f.n)}`); if (st < 2 && !bar(3).matches(".on")) out.push("a change of your own in stage " + (st + 1) + " doesn't lead to On your own"); }
            bar(3).click(); for (const t of ["0", "r", "0r"]) if (q(`[data-try="${t}"]`)) { to(num()[1] - 1); q(`[data-try="${t}"]`).click(); same("after Try " + t); if (/^Challenge done/.test(said(q(".pz-tip"))) && vis(q(".pz-tip"))) out.push(`after Try ${t}: a message about the last example stays`); }
            P.check = check; to(num()[1] - 1); { const a = [...z.querySelectorAll(".pz-acts [data-act]:not(:disabled)")][0]; if (a) { a.click(); old("after an action"); if (!vis(q(".pz-note"))) out.push("after an action, nothing says what was pressed"); } } }
          // once more, with a fresh example, and then the way to the practice
          bar(3).click(); { const b = on(); if (vis(b) && b.dataset.to === "once" || phone) { if (vis(b)) b.click(); else { b.dataset.to = "once"; b.click(); } if (num()[0] !== 1 || vis(q(".pz-end"))) out.push("a new example doesn't begin with its first step"); if (!vis(q(".pz-what h3"))) out.push("a new example doesn't say that it is one"); walk("once more", true); if (!vis(on()) || on().dataset.to !== "practice") out.push("after another example, nothing leads to the practice"); } else out.push("no new example in On your own"); }
          bar(3).click(); q("[data-try='0r']").click(); if (phone && vis(q(".pz-side"))) q("[data-p=more]").click();
          // your own turn: the sentences are new, and now there are buttons, too. All of it still has to fit on the phone (its whole height, 780)
          if (phone && P.acts) { let most = 0; for (let round = 0; round < 3; round++) { q("[data-try='0r']").click(); const s = q(".pz-scrub"); s.value = s.max; s.dispatchEvent(new Event("input", { bubbles: true }));
              for (let r = 0; r < 12; r++) { const A = [...z.querySelectorAll(".pz-acts [data-act]:not(:disabled)")].filter(vis); if (!A.length) break; A[(r * 7 + round * 5 + 3) % A.length].click(); if (q("[data-o]")) q("[data-o]").click(); most = Math.max(most, q(".pz-ctl").getBoundingClientRect().bottom, q(".pz-say").getBoundingClientRect().bottom - q(".pz-words").getBoundingClientRect().bottom + innerHeight); if (q(".pz-scr").clientHeight < Math.min(100, q(".pz-stage").offsetHeight)) out.push("your own turn: the picture has no room"); } }
            if (most > innerHeight + 1) out.push(`your own turn: the sentence or Next is ${Math.round(most - innerHeight)}px out of sight`); }
          if (tidy && phone) for (const t of [...z.querySelectorAll("[data-try]")].map(x => x.dataset["try"]).filter(x => x !== "r" && x !== "0r")) { q(`[data-try="${t}"]`).click(); look("Try button " + t); q("[data-p=next]").click(); const s = q(".pz-scrub"); for (let k = 0, m = Math.round(+s.max / 2); k <= +s.max; k++) { s.value = k; s.dispatchEvent(new Event("input", { bubbles: true })); (k === m || k === +s.max ? look : high)(`Try button ${t}, step ${k + 1}`); } }
          q("[data-try='0r']").click();
          // the tools: on a computer always there as tabs, on a phone in a sheet
          const shut = () => { const o = ["more", "code", "change", "goals", "think"].find(s => sec(s).getAttribute("aria-expanded") === "true"); if (o) sec(o).click(); }, count = () => [...z.querySelectorAll(".pz-secs>[data-s]")].filter(vis).length; shut(); if (count()) out.push("a press on the open tab doesn't close it"); if (phone) { q("[data-p=more]").click(); if (!vis(q(".pz-plus")) || !count()) out.push("the button for the tools doesn't open them"); q("[data-p=more]").click(); if (vis(q(".pz-side"))) out.push("the button for the tools doesn't close them"); } else if (!vis(q(".pz-plus"))) out.push("the tabs of the tools aren't in sight");
          for (const s of ["more", "code", "change", "goals", "think"]) { const b = sec(s), e = { more: ".pz-opt", code: P.code ? ".pz-code pre" : ".pz-real", change: ".pz-in", goals: ".pz-goals ul", think: ".pz-foot" }[s]; b.click(); if (b.getAttribute("aria-expanded") !== "true" || e && !vis(q(e))) out.push(`"${s}" doesn't open`); if (s === "change" && !(P.inputs || []).length && P.press && !vis(q(".pz-none"))) out.push("Change it is empty and doesn't say what to do instead"); if (!store.get("pz", {}).open[s] || store.get("pz", {}).tab !== s) out.push(`"${s}" isn't remembered`); for (const x of document.getAnimations()) try { x.finish(); } catch (e) { /* one that never ends */ } if ([...z.querySelectorAll(".pz-secs>[data-s]")].filter(vis).length !== 1) out.push(`"${s}" isn't alone in the panel`); { const r = q(".pz-side").getBoundingClientRect(), N = q("[data-p=next]").getBoundingClientRect(), C = q(".pz-pic").getBoundingClientRect(); if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || N.bottom > innerHeight + 1 || C.height < 70) out.push(`"${s}": the panel pushes something out`); if (Math.min(r.right, N.right) - Math.max(r.left, N.left) > 1 && Math.min(r.bottom, N.bottom) - Math.max(r.top, N.top) > 1) out.push(`"${s}": the panel lies on Next`); } b.click(); if (b.getAttribute("aria-expanded") !== "false" || e && vis(q(e))) out.push(`"${s}" doesn't close`); }
          q("[data-p=how]").click(); { const d = q("dialog.pz-dlg"); if (!d || !d.open || d.querySelectorAll("li").length < 4) out.push("no How to play card"); else if (/undefined|NaN|\[object/.test(d.textContent)) out.push("How to play says undefined"); else if (d.scrollTop) out.push("How to play opens below its title"); else if (/Press (Press|On your|On the last|At the)\b/.test(d.textContent)) out.push("How to play says Press twice"); if (d) d.querySelector("[data-d=ok]").click(); }
          if (vis(q(".pz-plus"))) { const H = [...z.querySelectorAll(".pz-plus button")].map(b => Math.round(b.getBoundingClientRect().top)); if (Math.max(...H) - Math.min(...H) > 4) out.push("the tabs of the tools don't fit into one row"); }
          if (q("[data-p=which]")) { q("[data-p=which]").click(); const t = q(".pz-tip"); if (t.hidden || t.textContent.trim().length < 6) out.push(`What can I press? says "${t.textContent.trim()}"`); }
          { const many = v => { SET.play = v; saveSettings(); PLAYER.refresh(); }; many("all"); if (!vis(q(".pz-in")) || !vis(q(".pz-foot")) || P.code && !vis(q(".pz-code pre"))) out.push("the setting Everything open doesn't open everything"); if (!phone) high("everything open"); }
          if (phone) for (const e of z.querySelectorAll(".pz-in .pz-ed input")) if (e.offsetWidth < 120) out.push(`the text field "${e.closest(".pz-f").textContent.trim()}" is only ${e.offsetWidth}px wide: make its label shorter`);
          return [...new Set(out)];
        }, [P.id, !!P.task, phone]).catch(e => [e.message.split("\n")[0]])) bad(`${P.id} (${who}): ${m}`);
        for (const m of await p.evaluate(async ([id, codeShown, more, every]) => {
          const out = [], z = document.querySelector(`.view.on .pz[data-play="${id}"] dialog.pz-win`), q = s => z.querySelector(s), n = () => q(".pz-n0").textContent.replace("Step ", ""), wait = t => new Promise(r => setTimeout(r, t)), settle = async (a, b) => { await wait(a); for (const x of document.getAnimations()) try { x.finish(); } catch (e) { /* one that never ends */ } await wait(b); }, land = () => settle(20, 10), quick = () => settle(0, 0);   // things glide to their place: finish that at once
          // where a text, a small drawing or a group is, from its own measures: getBoundingClientRect is too big for them in Firefox
          const drawn = e => { const b = e.getBBox(), v = e.viewBox && e.viewBox.baseVal, k = v ? e.width.baseVal.value / v.width : 1, m = (v ? e.parentNode : e).getScreenCTM(), X = x => (v ? e.x.baseVal.value + (x - v.x) * k : x) * m.a + m.e, Y = y => (v ? e.y.baseVal.value + (y - v.y) * k : y) * m.d + m.f;
            return { left: X(b.x), right: X(b.x + b.width), top: Y(b.y), bottom: Y(b.y + b.height), width: b.width * k * m.a, height: b.height * k * m.d }; };
          // spaces at the beginning of a name aren't drawn: they move it out from under a small hand
          const inked = e => { const b = drawn(e), n = e.textContent.search(/\S/), m = e.getScreenCTM(); if (n > 0) b.left = Math.max(b.left, e.getExtentOfChar(n).x * m.a + m.e); return b; };
          const fit = w => { for (const e of z.querySelectorAll(".pz-stage .pz-scroll")) if (e.scrollWidth > e.clientWidth + 2) out.push(`${w}: a table or grid is ${e.scrollWidth - e.clientWidth}px too wide and is cut off`); if (z.scrollWidth > innerWidth + 1 || q(".pz-box").scrollWidth > innerWidth + 1) out.push(`${w}: the window is wider than the screen`); if (q(".pz-scr").scrollWidth > q(".pz-scr").clientWidth + 1) out.push(`${w}: the picture scrolls sideways`); const box = q(".pz-box").getBoundingClientRect(), st = q(".pz-stage").getBoundingClientRect();
            for (const e of z.querySelectorAll(".pz-stage .pz-c,.pz-stage .pz-li,.pz-stage .pz-var,.pz-stage svg text,.pz-stage .pz-m rect,.pz-stage .pz-card,.pz-stage .pz-bub,.pz-stage .pz-ln,.pz-stage .pz-br,.pz-stage .pz-fr,.pz-stage .note rect,.pz-acts button,.pz-ctl>*,.pz-in button")) { if (e.closest(".pz-scroll")) continue; const r = e.getBoundingClientRect(); if (r.width && (r.right > box.right + 1 || r.left < box.left - 1)) { out.push(`${w}: "${(e.textContent || "").trim().slice(0, 24)}" sticks out of the box`); break; } }
            for (const e of z.querySelectorAll("button,summary,[role=button]")) { const r = e.getBoundingClientRect(); if (r.height && r.height < 23 && !e.querySelector(".hit")) { out.push(`${w}: "${(e.textContent || e.ariaLabel || "").trim().slice(0, 24)}" is too small to press (${r.height.toFixed(0)}px)`); break; } }
            for (const e of z.querySelectorAll(".pz-stage .lh")) if (getComputedStyle(e).stroke !== "none") { out.push(`${w}: a frame shows around the name beside a drawing`); break; }
            for (const e of z.querySelectorAll(".pz-stage .pz-n .art")) { const a = drawn(e), t = [...e.closest("svg.pz-svg").querySelectorAll(".pz-n text")].find(t => { if (t.closest(".pz-n") === e.closest(".pz-n") || !t.textContent.trim()) return false; const c = drawn(t); return Math.min(a.right, c.right) - Math.max(a.left, c.left) > 4 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 5; }); if (t) { out.push(`${w}: a drawing lies on the name "${t.textContent}"`); break; } }
            const T = [...z.querySelectorAll(".pz-stage svg text")].map(e => [e.textContent, inked(e), e.closest("svg"), e.closest(".pz-m")]).filter(x => x[0].trim());
            const big = Math.max(1, +getComputedStyle(q(".pz-stage")).getPropertyValue("--z") || 1);   // an enlarged picture has larger gaps, and its boxes of text touch by more
            for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const [s, a, g, m] = T[i], [t, c, h, k] = T[j]; if (g !== h || m || k) continue; const x = Math.min(a.right, c.right) - Math.max(a.left, c.left), y = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (x > 3 * big && y > 5 * big) { out.push(`${w}: "${s}" and "${t}" are drawn over each other`); i = 1e9; break; } } };
          // whoever works with the keyboard keeps a place in the part, whatever a press changes
          const place = (w, e) => { const a = document.activeElement; if (!document.hasFocus() || a !== document.body && z.contains(a) && a.getClientRects().length && !a.disabled && !a.closest("[inert]")) return; out.push(`${w}: a press on "${(e.ariaLabel || e.textContent || e.dataset.in || "").trim().slice(0, 30)}" loses the focus`); };
          // the controls show what the picture works with, also when fix() moves a second one
          const P = PLAYS[id], own = P.check; let used = P.start; P.check = inp => { const e = own ? own(inp) : ""; if (!e) used = JSON.parse(JSON.stringify(inp)); return e; };
          const same = (w, code) => { if (!q(".pz-err").hidden) return; for (const f of P.inputs || []) { const x = used[f.k], e = q(`[data-in="${f.k}"]`), on = [...z.querySelectorAll(`[data-pick="${f.k}"].on,[data-many="${f.k}"].on`)].map(b => b.dataset.v), got = e ? e.value : on.sort().join(", "), want = Array.isArray(x) && f.t !== "pick" ? (f.t === "many" ? x.map(String).sort() : x).join(", ") : String(x);
            if (got !== want) out.push(`${w}: "${PLAYER.say(f.n, code)}" shows ${got}, the picture works with ${want}`); else if (f.t === "range" && e.nextElementSibling.textContent !== String(f.fmt ? f.fmt(x, code) : x)) out.push(`${w}: the words beside "${PLAYER.say(f.n, code)}" say ${e.nextElementSibling.textContent}`); } };
          const turnAll = code => { for (const f of P.inputs || []) { const press = (e, x) => { e.focus({ preventScroll: true }); if (x === undefined) e.click(); else { e.value = x; e.dispatchEvent(new Event(e.type === "range" ? "input" : "change", { bubbles: true })); } const w = `"${PLAYER.say(f.n, code)}" at ${x === undefined ? e.dataset.v || "one more" : x}`; same(w, code); place(w, e); };
            if (f.t === "pick" || f.t === "many") for (const [k] of f.opts) press(q(`[data-${f.t}="${f.k}"][data-v="${CSS.escape(String(k))}"]`)); else if (f.t === "range" || f.t === "num") { for (const x of [f.max, f.min, P.start[f.k]]) press(q(`[data-in="${f.k}"]`), x); if (f.t === "num") press(q(`[data-inc="${f.k}"]`)); } } q("[data-try='0r']").click(); same("Start over", code); };
          for (const v of ["c", "e"]) {
            // first with everything open and the real names, then the everyday view with one tab
            if (v === "c") { q('[data-st="3"]').click(); } else { SET.play = "simple"; saveSettings(); PLAYER.refresh(); q('[data-st="3"]').click(); if (q("[data-sec=more]").getAttribute("aria-expanded") !== "true") q("[data-sec=more]").click(); } await land(); q("[data-try='0r']").click(); if (!q("[data-p=quiz]").checked) q("[data-p=quiz]").click(); await land(); fit(v + " start");
            if (v === "c" && codeShown && !q(".pz-code pre")) out.push("no code in the code view");
            let k = 0, asked = 0; const total = +n().split(" of ")[1];
            while (k++ < 400) { const o = q("[data-o]"); if (o) { asked++; o.click(); if (!q(".pz-ask p")) out.push("no answer after a question"); } else { if (+n().split(" of ")[0] === +n().split(" of ")[1]) break; q("[data-p=next]").click(); } if (every) { await quick(); fit(`${v} step ${n()}`); } }
            await land(); fit(v + " end"); if (k > 390) out.push("Next never reached the end");
            if (total > 1) { q("[data-p=back]").click(); if (+n().split(" of ")[0] !== +n().split(" of ")[1] - 1) out.push("Back didn't go one step back"); q("[data-p=first]").click(); if (!n().startsWith("1 ")) out.push("Back to the start didn't"); }
            q("[data-p=quiz]").click();
            if (v === "e") q("[data-sec=change]").click(); turnAll(v === "c"); if (v === "e") { await land(); fit("e change"); q("[data-sec=more]").click(); }
            const left = () => z.querySelectorAll(".pz-goals [data-goal]").length, was = left();
            for (const t of [...z.querySelectorAll("[data-try]")].map(x => x.dataset["try"])) { q(`[data-try="${t}"]`).click(); if (q(".pz-err") && !q(".pz-err").hidden) out.push(`Try button ${t}: ${q(".pz-err").textContent}`); await land(); fit(`${v} try ${t}`); for (let j = 0; j < 400 && +n().split(" of ")[0] < +n().split(" of ")[1]; j++) { q("[data-p=next]").click(); if (every) { await quick(); fit(`${v} try ${t} step ${n()}`); } } await land(); fit(`${v} try ${t} end`); }
            if (left() !== was) out.push(`${v}: an example under Try ticks a challenge`);
            for (let i = 0; i < more && q("[data-try='r']"); i++) { q("[data-try='r']").click(); const s = q(".pz-scrub"), inp = [...z.querySelectorAll(".pz-in input,.pz-in select,.pz-in textarea")].map(e => e.type === "checkbox" ? e.checked : e.value).join(" ");
              for (const k of every ? [...Array(+s.max + 1).keys()] : [Math.floor(+s.max * (i * 37 % 100) / 100), +s.max]) { s.value = k; s.dispatchEvent(new Event("input", { bubbles: true })); await (every ? quick : land)(); fit(`${v} random (${inp}), step ${k + 1}`); } }
            q("[data-try='0r']").click();
            for (let r = 0; r < 12; r++) { const A = [...z.querySelectorAll(".pz-acts button:not(:disabled),.pz-stage [data-tap],.pz-stage [data-plot],.pz-in [data-pick],.pz-in [data-many],.pz-in [data-inc],.pz-in [data-dec]")]; if (!A.length) break; const e = A[(r * 7 + 3) % A.length]; const b = e.getBoundingClientRect(); e.focus({ preventScroll: true }); const on = document.activeElement === e; e.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: b.left + b.width * ((r * 37 % 100) / 100), clientY: b.top + b.height / 2 })); await wait(20); if (on) place(v, e); same(`${v}: after a press on "${(e.ariaLabel || e.textContent).trim().slice(0, 30)}"`, v === "c"); }
            await land(); fit(v + " after pressing things"); q("[data-try='0r']").click();
            // what a real finger meets: nothing may lie on top of a thing that can be pressed
            await land(); { const covered = new Set(); for (const e of z.querySelectorAll(".pz-stage [data-tap],.pz-stage [data-plot]")) { e.scrollIntoView({ block: "center" }); const b = e.tagName === "g" ? drawn(e) : e.getBoundingClientRect(), all = e.dataset.plot !== undefined, N = all ? 12 : 1;
              for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { const X = b.left + b.width * (x + .5) / N, Y = b.top + b.height * (y + .5) / N, h = document.elementFromPoint(X, Y); if (h && q(".pz-stage").contains(h) && !h.closest("[data-tap],[data-plot]")) covered.add((e.ariaLabel || e.textContent || "drawing").trim().slice(0, 30)); } }
              if (covered.size) out.push(`${v}: something lies on top of ${[...covered].slice(0, 3).join(", ")}, so a press there does nothing`); }
            // with the keyboard, too, you have to see where you are: a thick line around a drawn thing, a line under a word
            { const kinds = new Set(); for (const e of z.querySelectorAll(".pz-stage svg [data-tap]")) { const k = e.getAttribute("class").replace(/\b(on|ok|bad|seen|dim|ghost)\b/g, "").trim(); if (kinds.has(k)) continue; kinds.add(k); e.focus({ focusVisible: true }); if (!e.matches(":focus-visible")) continue; await land();
              const seen = [...e.children].some(x => { const s = getComputedStyle(x); return !x.matches(".hit") && (parseFloat(s.strokeWidth) >= 4 && !/^none|transparent|, 0\)$/.test(s.stroke) || x.tagName === "text" && s.textDecorationLine.includes("underline")); }); if (!seen) out.push(`${v}: nothing shows that the keyboard is on "${(e.ariaLabel || e.textContent).trim().slice(0, 30)}"`); e.blur(); } }
            // a press that check() refuses must say why, where it can be seen
            { const tap = P.tap, check = P.check; if (tap) { let r; P.tap = (...a) => r = tap(...a); P.check = () => "Not allowed (test)."; for (const e of [...z.querySelectorAll(".pz-stage [data-tap]")].slice(0, 12)) { r = null; e.dispatchEvent(new MouseEvent("click", { bubbles: true })); if (r && r.act !== undefined) break; if (r) { const m = q(".pz-ask .no"); if (!m || !m.getBoundingClientRect().height) out.push(`${v}: a refused press shows no reason`); break; } } P.tap = tap; P.check = check; } q("[data-try='0r']").click(); }
            for (const g of [...z.querySelectorAll("[data-goal]")].map(x => x.dataset.goal)) { const b = q(`[data-goal="${g}"]`); if (b) b.click(); await wait(20); }
          }
          P.check = own; { const o = ["more", "code", "change", "goals", "think"].find(s => q(`[data-sec=${s}]`).getAttribute("aria-expanded") === "true"); if (o) q(`[data-sec=${o}]`).click(); } if (!q(".pz-side").matches(".shut")) out.push("the tools don't close");
          q('[data-st="3"]').click(); if (q(".pz-side").matches(":not(.shut)")) q("[data-sec=change]").click(); q("[data-try='0r']").click(); q("[data-p=play]").click(); await wait(50); if (q("[data-p=play]").getAttribute("aria-label") === "Pause") q("[data-p=play]").click();   // simple again for the next lesson
          return [...new Set(out)];
        }, [P.id, !!P.code, +(opt("random") || 0), EVERY]).catch(e => [e.message.split("\n")[0]])) bad(`${P.id} (${who}): ${m}`);
        // closing brings back the place, the focus and the step
        for (const m of await p.evaluate(async id => {
          const out = [], r = document.querySelector(`.view.on .pz[data-play="${id}"]`), b = r.querySelector("[data-p=open]"), w = r.querySelector("dialog.pz-win"), q = s => w.querySelector(s), wait = t => new Promise(f => setTimeout(f, t)), y = window.topWas, off = () => Math.round(b.getBoundingClientRect().top - y), s = q(".pz-scrub"); if (+s.max > 1) { s.value = 1; s.dispatchEvent(new Event("input", { bubbles: true })); } const at = q(".pz-n0").textContent, st = q("[data-st].on").dataset.st;
          q("[data-p=close]").click(); for (let k = 0; k < 40 && (w.open || (history.state || {}).pz); k++) await wait(20); await wait(80); if (w.open) out.push("Close doesn't close"); if (Math.abs(off()) > 1) out.push(`after closing, the page is ${off()}px away from where it was`); if (document.hasFocus() && document.activeElement !== b) out.push("after closing, the focus isn't on the button"); if ((history.state || {}).pz) out.push("closing leaves a step in the browser's history");
          if (+s.max > 1 && b.textContent.trim() !== "Continue") out.push(`the button says "${b.textContent.trim()}", not Continue`); if (!r.querySelector(".pz-did.ok")) out.push("the card doesn't show that it was played"); b.click(); if (!w.open) out.push("the window doesn't open again"); if (+s.max > 1 && q(".pz-n0").textContent !== at) out.push("the step is gone after closing"); if (q("[data-st].on").dataset.st !== st) out.push("the stage is gone after closing"); return out;
        }, P.id).catch(e => [e.message.split("\n")[0]])) bad(`${P.id} (${who}): ${m}`);
        // the two sizes of a phone, and a phone held sideways: picture, sentence and Next on one screen
        if (phone) for (const [w, h] of [[390, 844], [360, 640], [740, 360]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(40);
          for (const m of await p.evaluate(([id, w, h]) => { const z = document.querySelector(`.view.on .pz[data-play="${id}"] dialog.pz-win`), q = s => z.querySelector(s), out = [], s = q(".pz-scrub");
            for (const k of new Set([0, Math.round(+s.max / 3), Math.round(+s.max / 2), +s.max])) { s.value = k; s.dispatchEvent(new Event("input", { bubbles: true })); const S = q(".pz-say").getBoundingClientRect(), W = q(".pz-words").getBoundingClientRect(), N = q("[data-p=next]").getBoundingClientRect(), C = q(".pz-pic").getBoundingClientRect();
              if (S.bottom > Math.min(W.bottom, h) + 1) out.push(`${w}x${h}, step ${k + 1}: ${Math.round(S.bottom - Math.min(W.bottom, h))}px of the sentence are hidden`); if (N.bottom > h + 1 || N.right > w + 1) out.push(`${w}x${h}, step ${k + 1}: Next isn't in sight`); if (C.height < Math.min(130, q(".pz-stage").offsetHeight) - 1 || C.bottom > h + 1) out.push(`${w}x${h}, step ${k + 1}: the picture has only ${Math.round(C.height)}px`); if (q(".pz-box").scrollWidth > w + 1) out.push(`${w}x${h}: wider than the screen`); }
            return out.slice(0, 3); }, [P.id, w, h])) bad(`${P.id} (${who}): ${m}`);
          // at the end the words take room from the picture: it gets smaller, so that all of it stays in sight. What is too tall even at 72% fades at the edge
          await p.waitForTimeout(40); const m = await p.evaluate(id => { const c = document.querySelector(`.view.on .pz[data-play="${id}"] .pz-scr`), k = +(/scale\((.+?)\)/.exec(c.firstElementChild.style.transform) || [0, 1])[1], o = c.scrollHeight - c.clientHeight; const tap = [...c.querySelectorAll("[data-tap]")].some(e => e.getBoundingClientRect().height < 26); return o > 8 && (k > .725 && !tap || c.classList.contains("cut") !== o - c.scrollTop > 8) ? `${o}px of the picture are cut off at the end, at ${k}` : ""; }, P.id); if (m) bad(`${P.id} (${who}) ${w}x${h}: ${m}`); }
        // the sheet on a phone: the whole picture stays in sight above it, before and after a change
        if (phone && !P.tall) for (const [VW, VH] of [[390, 844], [360, 640], [740, 360]]) { await p.setViewportSize({ width: VW, height: VH }); await p.waitForTimeout(60); for (const m of await p.evaluate(async id => { const z = document.querySelector(`.view.on .pz[data-play="${id}"] dialog.pz-win`), q = s => z.querySelector(s), w = t => new Promise(r => setTimeout(r, t)), out = [], P = PLAYS[id];
            const see = t => { const c = q(".pz-scr"), o = c.scrollHeight - c.clientHeight, k = +(/scale\((.+?)\)/.exec(q(".pz-stage").style.transform) || [0, 1])[1]; if (o > 8 && k > .59 && ![...c.querySelectorAll("[data-tap]")].some(e => e.getBoundingClientRect().height < 25)) out.push(`${innerWidth}x${innerHeight}, with the sheet open, ${t}: ${o}px of the picture are cut off, at ${k}`); };
            if (!q(".pz-side").matches(".shut")) q("[data-p=more]").click(); q('[data-st="2"]').click(); await w(30); if (q(".pz-side").matches(".shut")) q("[data-p=more]").click(); await w(60); see("before a change"); const e = q(".pz-in [data-pick]:not(.on),.pz-in [data-inc],.pz-in [data-many]"), r = q(".pz-in input[type=range]"); if (r) { r.value = +r.value === +r.max ? r.min : r.max; r.dispatchEvent(new Event("input", { bubbles: true })); } else if (e) e.click(); await w(60); see("after one"); const S = q(".pz-say").getBoundingClientRect(), W = q(".pz-words").getBoundingClientRect(); const E = q(".pz-err"); if (E && E.getClientRects().length) { const a = E.getBoundingClientRect(), c = q("[data-p=on]").closest(".pz-ctl").getBoundingClientRect(); if (a.bottom > c.top + 1) out.push(`${innerWidth}x${innerHeight}: why a change isn't possible stands out of sight`); } else if ((r || e) && (S.height < 10 || S.bottom > W.bottom + 1)) out.push(`${innerWidth}x${innerHeight}, with the sheet open, the sentence after a change isn't all in sight`); q("[data-p=more]").click();
            // the words take no room that they don't need while the picture is cut
            await w(60); { const c = q(".pz-scr"), o = c.scrollHeight - c.clientHeight, W = q(".pz-words"), last = [...W.querySelectorAll(".pz-what,.pz-say")].reduce((n, e) => Math.max(n, e.getBoundingClientRect().bottom), 0), free = W.getBoundingClientRect().bottom - last; if (innerWidth < 600 && o > 8 && free > 40) out.push(`${innerWidth}x${innerHeight}, after a change: ${o}px of the picture are cut off, and ${Math.round(free)}px beside the words are empty`); }
            return out; }, P.id)) bad(`${P.id} (${who}): ${m}`); }
        if (phone) await p.setViewportSize({ width: 360, height: 780 });
        // the ways out and the keyboard, with real keys: for the first lessons of a part
        if (P === L[0] || P === L[1]) { const W = `.view.on .pz[data-play="${P.id}"] `, n = () => p.evaluate(s => document.querySelector(s).textContent.replace("Step ", ""), W + ".pz-n0"), say = m => bad(`${P.id} (${who}): ${m}`), isOpen = () => p.evaluate(s => document.querySelector(s).open, W + "dialog.pz-win"), label = () => p.getAttribute(W + "[data-p=play]", "aria-label");
          await p.click(W + "[data-p=close]"); await p.waitForTimeout(150); const back = async how => { const top = () => p.$eval(W + "[data-p=open]", e => e.getBoundingClientRect().top), y = await top(), url = p.url(); await p.click(W + "[data-p=open]"); if (await p.$eval(W + ".pz-n0", e => /^Step 1 /.test(e.textContent))) await p.keyboard.press("ArrowRight"); if (await p.$(W + "[data-o]")) await p.click(W + "[data-o]"); const k = await n(); await how(); await p.waitForTimeout(250);
            const r = await p.evaluate(([s, y]) => [document.querySelector(s + "dialog.pz-win").open, Math.round(document.querySelector(s + "[data-p=open]").getBoundingClientRect().top - y), document.activeElement === document.querySelector(s + "[data-p=open]"), (history.state || {}).pz || ""], [W, y]); if (r[0] || Math.abs(r[1]) > 1 || !r[2] || r[3] || p.url() !== url) say("doesn't come back to the same place: " + r); return k; };
          const k1 = await back(() => p.keyboard.press("Escape")), k2 = await back(() => p.goBack()), k3 = await back(() => p.evaluate(() => TICBack())); if (k1 !== k2 || k2 !== k3) say(`the step isn't kept: ${k1}, ${k2}, ${k3}`);
          if (phone) { await p.click(W + "[data-p=open]"); await p.click(W + '[data-st="2"]'); if (!await p.isVisible(W + ".pz-side")) await p.click(W + "[data-p=more]"); await p.keyboard.press("Escape"); await p.waitForTimeout(150); const one = [await isOpen(), await p.isVisible(W + ".pz-side")]; await p.keyboard.press("Escape"); await p.waitForTimeout(250); if (!one[0] || one[1] || await isOpen()) say("Escape doesn't close the sheet first and then the window: " + one + "," + await isOpen());
            await p.click(W + "[data-p=open]"); await p.click(W + '[data-st="0"]'); if (await p.isVisible(W + "[data-p=start]")) await p.click(W + "[data-p=start]"); await p.click(W + "[data-p=close]"); await p.waitForTimeout(250); }
          await p.click(W + "[data-p=open]"); await p.evaluate(s => { const e = document.querySelector(s); if (e.checked) e.click(); }, W + "[data-p=quiz]"); for (let i = 0; i < 400 && !(await n()).startsWith("1 "); i++) await p.keyboard.press("ArrowLeft"); const of = +(await n()).split(" of ")[1];
          if (of > 2) { await p.keyboard.press("ArrowRight"); const a = await n(); await p.keyboard.press("ArrowLeft"); const b = await n(); if (!a.startsWith("2 ") || !b.startsWith("1 ")) say(`the arrow keys give ${a}, ${b}`); await p.keyboard.press("Space"); const c = await label(); await p.keyboard.press("Space"); if (c !== "Pause" || await label() !== "Play") say("Space doesn't play and pause"); }
          if (phone && !await p.isVisible(W + ".pz-plus")) await p.click(W + "[data-p=more]"); if (await p.getAttribute(W + "[data-sec=change]", "aria-expanded") !== "true") await p.click(W + "[data-sec=change]"); const f = await p.$(W + ".pz-in input[type=text]"); if (f) { const a = await n(); await f.click(); await p.keyboard.press("ArrowRight"); await p.keyboard.press("Space"); if (await n() !== a || await label() !== "Play") say("the keys move the picture while something is typed"); await p.evaluate(s => document.querySelector(s).click(), W + "[data-try='0r']"); }
          await p.click(W + "[data-p=close]"); await p.waitForTimeout(150); await p.click(W + "[data-p=open]"); if (await p.getAttribute(W + "[data-sec=change]", "aria-expanded") !== "true") say("the open tab isn't remembered"); await p.click(W + "[data-sec=change]"); }
        await p.evaluate(s => document.querySelector(s).close(), `.view.on .pz[data-play="${P.id}"] dialog.pz-win`); await p.waitForFunction(() => !(history.state || {}).pz, null, { timeout: 3000 }).catch(() => bad(`${P.id} (${who}): the window leaves its step in the history`));
      }
      await c.close();
    };
    // what a beginner runs into: small phones, the keyboard, messages, a reload. With the first lesson of this part, over http, so that the browser keeps what belongs to the tab
    const ways = async () => {
      const srv = await serve(root), P = L[0], say = m => bad(`${P.id} (ways): ${m}`), go = async (o, seed) => { const c = await b.newContext(o), p = await c.newPage(); await p.route(u => u.hostname !== "127.0.0.1", r => r.abort()); await c.addInitScript(s => { if (!localStorage.getItem("tic:settings")) localStorage.setItem("tic:settings", JSON.stringify({ anim: "off", play: "simple" })); if (s && !localStorage.getItem("tic:pz")) localStorage.setItem("tic:pz", JSON.stringify({ base: "simple", open: {}, guide: 1 })); }, seed);
        p.setDefaultTimeout(15000); await p.goto(srv.url + "#c-" + P.id); await p.click(".view.on [data-p=open]"); await p.click("dialog.pz-win[open] [data-p=start]"); await p.click('dialog.pz-win[open] [data-st="1"]'); return p; }, W = "dialog.pz-win[open] ", n = p => p.$eval(W + ".pz-n0", e => parseInt(e.textContent.replace("Step ", ""))).catch(() => 0);
      // a narrow window: the whole question at the end is in sight, or a button leads to it
      const desk = async () => { const p = await go({ viewport: { width: 1024, height: 600 } });
        (await p.evaluate(async () => { const q = s => document.querySelector("dialog.pz-win[open] " + s), w = m => new Promise(r => setTimeout(r, m)), out = []; for (let i = 0; i < 300 && !q(".pz-box.ended"); i++) { (q(".pz-ask.open [data-o]") || q("[data-p=next]")).click(); await w(15); } await w(100);
          const far = () => { const o = [...document.querySelectorAll("dialog.pz-win[open] [data-eq]")].pop(); return !!o && o.getBoundingClientRect().bottom > q(".pz-words").getBoundingClientRect().bottom + 2; }, b = q("[data-p=on]"); if (far()) { if (!b.getClientRects().length || b.dataset.to !== "quiz") out.push("in a narrow window nothing leads to the question at the end"); else { b.click(); await w(120); if (b.getClientRects().length) out.push("in a narrow window the button to the question stays"); } } return out; })).forEach(say); await p.context().close(); };
      const phone = async () => { const p = await go(small(360, 640), true);
        const r = await p.evaluate(async () => { const q = s => document.querySelector("dialog.pz-win[open] " + s), w = m => new Promise(r => setTimeout(r, m)), seen = e => { const a = e.getBoundingClientRect(), c = q(".pz-words").getBoundingClientRect(); return Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); }, out = [];
          for (let i = 0; i < 300 && !q(".pz-box.ended"); i++) { const o = q(".pz-ask.open [data-o]"); (o || q("[data-p=next]")).click(); await w(25); const v = o && q(".pz-ask p"); if (v && seen(v) < 20) out.push(`on a small phone you don't see whether the answer was right (step ${q(".pz-n0").textContent})`); }
          const e = q("[data-eq]"); if (e && seen(e) < 20) { const b = q("[data-p=on]"); if (!b.getClientRects().length || b.dataset.to !== "quiz") out.push("on a small phone nothing leads to the question at the end"); else { b.click(); await w(120); if (seen(e) < 20) out.push("the button doesn't lead to the question at the end"); if (b.getClientRects().length) out.push("the button to the question stays when the question is in sight"); } } if (e) { e.click(); await w(250); const v = q(".pz-eq p"); if (!v || seen(v) < 20) out.push("on a small phone you don't see whether the answer at the end was right"); } const b = q("[data-p=on]"), g = b.getBoundingClientRect(); if (!g.height || g.bottom > innerHeight || g.top < 0) out.push("on a small phone the way on is out of sight at the end"); return out.slice(0, 3); }); r.forEach(say);
        await p.evaluate(() => toast("A long message about the storage of this browser, which needs more than one line", "Open Settings", () => {}, "warn")); if (await p.evaluate(s => document.querySelector("#toast").getBoundingClientRect().bottom > document.querySelector(s).getBoundingClientRect().top, W + ".pz-ctl")) say("a message covers the buttons");
        await p.click("#toast-x"); await p.evaluate(s => document.querySelector(s).click(), W + "[data-p=how]"); await p.evaluate(() => toast("Another message", "Open Settings", () => {}, "warn")); await p.evaluate(() => document.querySelector("[data-d=ok]").click()); await p.waitForTimeout(60); if (!await p.evaluate(() => { const t = document.querySelector("#toast"); return t && t.parentNode.matches(".pz-win"); })) say("a message is gone after How to play closes");
        await p.evaluate(s => { const e = document.querySelector(s); e.value = 1; e.dispatchEvent(new Event("input", { bubbles: true })); }, W + ".pz-scrub"); const a = await n(p), at = () => p.evaluate(s => [document.querySelector(s + "[data-st].on").dataset.st, document.querySelector(s + ".pz-say").textContent, document.querySelector(s + ".pz-what").textContent].join("|"), W), b = await at(); await p.reload(); await p.waitForSelector(W + ".pz-n0"); if (a !== 2 || await n(p) !== 2) say(`after a reload it isn't at the same step: ${a}, ${await n(p)}`); if (b[0] !== "1" || await at() !== b) say(`after a reload it isn't the same stage and example: ${b} / ${await at()}`); };
      const keys = async () => { const p = await go({ viewport: { width: 1366, height: 860 } }, false); if (await p.$(W + ".pz-guide")) say("the guide stands in front of the demonstration"); await p.click(W + "[data-p=how]"); await p.click(W + "[data-d=tour]"); await p.waitForSelector(W + ".pz-guide"); await p.keyboard.press("Escape"); await p.waitForTimeout(60); if (!await n(p) || await p.$(W + ".pz-guide")) return say("Esc doesn't close only the small guide");
        await p.evaluate(s => { const e = document.querySelector(s); e.value = 2; e.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("dialog.pz-win[open] [data-p=next]").focus(); }, W + ".pz-scrub"); const a = await n(p); await p.keyboard.press("Shift+Tab"); await p.keyboard.press("Space"); await p.waitForTimeout(60); if (await n(p) !== a - 1 || await p.getAttribute(W + "[data-p=play]", "aria-label") !== "Play") say("Space on “Step back” doesn't go back");
        // another address and back: the window opens again, and the page behind it stays where it is
        await p.keyboard.press("Escape"); await p.waitForTimeout(200); await p.click(".view.on [data-p=open]");
        // pressed at once after closing: the page goes there and stays there
        if (await p.evaluate(async () => { const w = m => new Promise(r => setTimeout(r, m)); document.querySelector("dialog.pz-win[open] [data-p=close]").click(); while ((history.state || {}).pz) await w(1); dispatchEvent(new PointerEvent("pointerdown")); jumpTo(document.querySelector("#landed")); await w(300); const t = document.querySelector("#landed").getBoundingClientRect().top; return t < 0 || t > innerHeight * .6; })) say("what is pressed right after closing is undone");
        await p.evaluate(() => scrollTo(0, 0)); await p.click(".view.on [data-p=open]"); await p.waitForSelector(W + ".pz-n0");
        const top = () => p.$eval(".view.on [data-p=open]", e => Math.round(e.getBoundingClientRect().top)), y = await top(); await p.evaluate(h => { location.hash = h; }, "#c-" + P.id + "/practice"); await p.waitForTimeout(700); await p.goBack(); await p.waitForSelector(W + ".pz-n0"); await p.waitForTimeout(700); if (await p.evaluate(() => getComputedStyle(document.documentElement).overflowY) !== "hidden") say("the page behind the window can be scrolled"); await p.keyboard.press("Escape"); await p.waitForTimeout(300); const z = await top(); if (Math.abs(z - y) > 2) say(`after another address and back, the page is ${z - y}px away`); };
      try { await phone(); await desk(); await keys(); } catch (e) { say(e.message.split("\n")[0]); } await srv.close();
    };
    await ways();
    if (name === "firefox") { await half(false); await half(true); } else await Promise.all([half(false), half(true)]);   // Firefox gives the focus to one window only
    await b.close();
  }
  if (fails) { console.log(`${fails} problem(s)`); process.exit(1); } else console.log("interactive lessons OK");
})();
