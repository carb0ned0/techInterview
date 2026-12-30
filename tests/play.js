// Checks the interactive parts of lessons (content/play/*.js):
//  1. their data is complete, every challenge can be done and isn't done already at the start;
//  2. on the starting input, every "Try" button and many random inputs, the picture ends with the same result as the
//     Python shown next to it, and the highlighted lines follow the lines Python really runs;
//  3. in a browser, on a phone and on a computer: every button works, nothing overflows, nothing throws.
// Usage: node tests/play.js [--only=dsa.bsearch,...] [--no-browser] [--part=1/4] [--seed=7] [--report] [--dir=folder with <lesson id>.js files that aren't in the app yet]
// The "Random" button is pressed with a fixed seed, so a failure shows up again on the next run: --seed=N tries other inputs.
const fs = require("fs"), path = require("path"), vm = require("vm"), { spawnSync } = require("child_process");
const root = path.join(__dirname, ".."), opt = n => (process.argv.find(a => a.startsWith("--" + n + "=")) || "").split("=")[1];
let fails = 0; const seenMsg = new Set(); const perId = {}, bad = m => { if (seenMsg.has(m)) return; seenMsg.add(m); fails++; const id = m.split(":")[0]; perId[id] = (perId[id] || 0) + 1; if (perId[id] <= 8) console.log("✗ " + m); else if (perId[id] === 9) console.log(`✗ ${id}: more of these`); };
const ctx = { console };
vm.createContext(ctx); vm.runInContext("var R = String.raw, Ic = k => '<svg class=\"ic\" data-ic=\"' + k + '\"></svg>';", ctx);
const only = opt("only") && opt("only").split(","), dir = opt("dir"), src = f => fs.readFileSync(path.join(root, f), "utf8"), go = (code, f) => { try { vm.runInContext(code, ctx, { filename: f }); } catch (e) { bad(`${f}: ${e.message}`); } };
go(src("content/play/list.js") + ";var AT = PLAY_AT;", "content/play/list.js"); go(src("js/art.js"), "js/art.js"); go(src("js/play.js"), "js/play.js");
const draft = {};   // lesson id -> file, for parts that are still being written
if (dir) for (const f of fs.readdirSync(dir)) if (f.endsWith(".js") && (!only || only.includes(f.slice(0, -3)))) { draft[f.slice(0, -3)] = path.join(dir, f); const t = fs.readFileSync(path.join(dir, f), "utf8"); go(/^(const|let|var|function|class) /m.test(t) ? "{" + t + "}" : t, f); }
if (!dir) for (const f of Object.keys(ctx.AT)) go(src(`content/play/${f}.js`), f);
for (const p of Object.values(vm.runInContext("PLAYS", ctx))) if (p.act) { const real = p.act; p.act = (s, key, add, ...a) => { let was = JSON.stringify(s); const r = real(s, key, (l, st, ...x) => { was = JSON.stringify(s); return add(l, st, ...x); }, ...a); if (JSON.stringify(s) !== was) bad(`${p.id}: act("${key}") changes the state (${Object.keys(s).filter(x => JSON.stringify(s[x]) !== JSON.stringify((JSON.parse(was) || {})[x])).join(", ")}) after its last add(), and that change is lost`); return r; }; }
const PLAYS = vm.runInContext("PLAYS", ctx), PLAYER = vm.runInContext("PLAYER", ctx), arts = new Set(vm.runInContext("Object.keys(ART)", ctx)), icons = new Set([...src("js/icons.js").matchAll(/^\s*"?([\w-]+)"?:/gm)].map(m => m[1]));
const [part, parts] = (opt("part") || "1/1").split("/").map(Number), L = Object.values(PLAYS).filter(p => !only || only.includes(p.id)).filter((_, i) => i % parts === part - 1);
for (const id of only || []) if (!PLAYS[id]) bad(`${id}: not found`);
for (const id of Object.keys(draft)) if (!PLAYS[id]) bad(`${draft[id]}: must call PLAY({ id: "${id}", ... })`);
const rnd = seed => () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const EMO = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{2705}\u{274C}\u{2B50}]/u, plain = h => String(h).replace(/<\/?[a-z][^>]*>/gi, "");
const N = 150, jobs = [];
// Lessons whose interactive part is finished in the walkthrough style (chapter 4, Core patterns). Add a lesson here once it has them all.
const FULL = new Set("arrays hashing strings two window prefix stack queue ll recursion sort bsearch".split(" ").map(x => "dsa." + x));
// node tests/play.js --report: which parts still show stand-in text on their start and end cards (nothing else is checked)
if (process.argv.includes("--report")) {
  const miss = {}; for (const P of Object.values(PLAYS)) for (const k of ["task", "press", "watch", "got", "quiz"]) if (!P[k] && !(k === "press" && !P.tap)) (miss[k] = miss[k] || []).push(P.id);
  const byDom = ids => { const d = {}; for (const id of ids) (d[id.split(".")[0]] = d[id.split(".")[0]] || []).push(id.split(".")[1]); return Object.entries(d).map(([k, v]) => `  ${k} (${v.length}): ${v.join(", ")}`).join("\n"); };
  console.log(`${Object.keys(PLAYS).length} interactive parts, ${FULL.size} finished in the walkthrough style`);
  for (const [k, why] of [["task", "the generic 'Go through it with Next' line is shown"], ["press", "'What can I press?' guesses from the picture"], ["watch", "the first 'How to think' point stands in"], ["got", "the first 'How to think' point stands in"], ["quiz", "the end card has no question"]]) console.log(`\nwithout ${k} (${(miss[k] || []).length}): ${why}\n${byDom(miss[k] || [])}`);
  process.exit(0);
}
const text = (id, where, x, max) => { if (typeof x === "function") { const P = PLAYS[id]; for (const inp of [P.start, ...(P.tries || []).map(t => t.inp)]) text(id, where, x(PLAYER.copy(inp)), max); return; } for (const code of [false, true]) { const t = PLAYER.say(x, code); if (typeof t !== "string" || !t.trim()) { bad(`${id}: ${where} has no ${code ? "code" : "everyday"} text`); continue; } if (/undefined|NaN|\$\{|\[object|null\b/.test(plain(t)) && !(code && /null|NULL/.test(t))) bad(`${id}: ${where} says "${plain(t).slice(0, 90)}"`); if (EMO.test(t)) bad(`${id}: ${where} has an emoji`); const odd = t.replace(/<\/?(b|i|em|code|br|sub|sup)>/g, "").match(/<[a-z\/!][^<]{0,20}/i); if (odd) bad(`${id}: ${where} has "${odd[0]}": in text write &lt; for a "less than" sign (only b, i, code, sub, sup are tags)`); if (max && plain(t).length > max) bad(`${id}: ${where} is too long (${plain(t).length} letters, at most ${max}): ${plain(t).slice(0, 60)}…`); } };
function checkBoards(P, list, where) {
  if (!Array.isArray(list) || !list.filter(Boolean).length) return bad(`${P.id}: ${where}: draw() gave nothing`);
  for (const b of list.filter(Boolean)) if (!PLAYER.BOARDS.includes(b.t)) return bad(`${P.id}: ${where}: unknown board "${b.t}"`);
  for (const b of list.filter(Boolean)) if (b.t === "graph") for (const n of b.nodes) { if (n.hide) continue; const half = n.pic ? (n.pw || 50) / 2 : n.box ? (n.bw || Math.max(56, String(n.v).length * 7.4 + 18)) / 2 : n.r || 19; if (n.x - half < -2 || n.x + half > (b.w || 360) + 2) bad(`${P.id}: ${where}: "${n.v}" sticks out at the side of the picture`); }
  const pics = x => { if (x && typeof x === "object") { if (typeof x.pic === "string" && !arts.has(x.pic)) bad(`${P.id}: there is no drawing called "${x.pic}" (js/art.js)`); Object.values(x).forEach(pics); } }; pics(list);
  // the simple view: at most two pictures, and never none
  if (P.task) { const few = list.filter(b => b && !b.more).length; if (few > 2) bad(`${P.id}: ${where}: the simple view shows ${few} pictures. Two at most: mark the others more: true`); if (!few) bad(`${P.id}: ${where}: the simple view has no picture`); }
  let h; try { h = PLAYER.boardsHTML(list); } catch (e) { return bad(`${P.id}: ${where}: ${e.message}`); }
  const t = h.replace(/<[^>]+>/g, " ") + (h.match(/(aria-label|style|d|x|y|x1|y1)="[^"]*"/g) || []).join(" ");
  if (/undefined|NaN|\$\{|\[object|Infinity/.test(t)) bad(`${P.id}: ${where}: the picture has "${t.match(/.{0,40}(undefined|NaN|\[object|Infinity).{0,20}/)[0]}"`);
  for (const m of h.matchAll(/data-ic="([^"]*)"/g)) if (!icons.has(m[1])) bad(`${P.id}: icon "${m[1]}" doesn't exist`);
  const ks = [...h.matchAll(/data-k="([^"]+)"/g)].map(m => m[1]), dup = ks.find((k, i) => ks.indexOf(k) !== i); if (dup) bad(`${P.id}: ${where}: two things share the key ${dup}`);
  const n = (h.match(/data-k=/g) || []).length; if (n > 130) bad(`${P.id}: ${where}: ${n} moving things, too many for a phone`);
}
function checkRun(P, R, where) {
  if (!R.steps.length) return bad(`${P.id}: ${where}: no steps`);
  if (R.steps.length > 160) bad(`${P.id}: ${where}: ${R.steps.length} steps is too many to follow`);
  const lines = P.code ? PLAYER.codeOf(P, R.inp).split("\n").length : 0;
  R.steps.forEach((s, i) => {
    text(P.id, `${where} step ${i + 1}`, { e: s.e, c: s.c }, 330);
    for (const l of s.l) if (!Number.isInteger(l) || l < 1 || l > lines) bad(`${P.id}: ${where} step ${i + 1}: line ${l} doesn't exist`);
    if (s.ask) { const A = s.ask; text(P.id, `${where} question before step ${i + 1}`, A.q, 200); text(P.id, `${where} reason at step ${i + 1}`, A.why, 260); if (!(A.opts || []).length || A.opts.length < 2 || A.opts.length > 5 || !(A.a >= 0 && A.a < A.opts.length)) bad(`${P.id}: ${where} step ${i + 1}: a question needs 2 to 5 options and a right one`); else for (const code of [false, true]) { const o = A.opts.map(x => PLAYER.say(x, code)); if (new Set(o).size !== o.length) bad(`${P.id}: ${where} step ${i + 1}: two options read the same (${o.join(" | ")})`); } if (!i) bad(`${P.id}: the first step can't have a question`); }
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
  if (P.task) { text(id, "task", P.task, 110); if (P.tap && !P.press) bad(`${id}: say what pressing the picture does (press)`); if (P.press) text(id, "press", P.press, 110); for (const code of [false, true]) if ([P.start, ...(P.tries || []).map(t => t.inp)].some(x => plain(PLAYER.say(PLAYER.now(P.story, x), code)).length > 130)) bad(`${id}: story is longer than 130 letters (${code ? "code" : "everyday"})`); } else if (dir) bad(`${id}: say what the learner has to do (task)`);
  // the start and end cards: what to look for, what you just saw, and one question that needs no picture
  if (P.watch) text(id, "watch", P.watch, 110);
  if (P.got) text(id, "got", P.got, 220);
  for (const Q of P.quiz ? (typeof P.quiz === "function" ? [P.start, ...(P.tries || []).map(t => t.inp)].map(x => P.quiz(PLAYER.copy(x))) : [P.quiz]) : []) { text(id, "quiz question", Q.q, 160); text(id, "quiz reason", Q.why, 260); if (!Array.isArray(Q.opts) || Q.opts.length < 2 || Q.opts.length > 4 || !(Q.a >= 0 && Q.a < Q.opts.length)) bad(`${id}: quiz needs 2 to 4 opts and a, the index of the right one`); else Q.opts.forEach(o => text(id, "quiz option", o, 60)); }
  // lessons finished in the walkthrough style say all of it in their own words, with no stand-in text
  if (FULL.has(id)) for (const k of ["task", "watch", "got", "quiz"].concat(P.tap ? ["press"] : [])) if (!P[k]) bad(`${id}: a finished lesson needs ${k} (see content/play/README.md, "The start and the end")`);
  if (P.tall !== undefined && String(P.tall).length < 20) bad(`${id}: tall must say why the picture can't be smaller`);
  for (const [k, lo, hi] of [["think", 2, 4], ["life", 2, 4], ["map", 3, 8]]) if (!Array.isArray(P[k]) || P[k].length < lo || P[k].length > hi) bad(`${id}: ${k} needs ${lo} to ${hi} entries`); else P[k].flat().forEach(x => text(id, k, x, 260));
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
    const inputs = [["start", P.start], ...(P.tries || []).map((t, k) => ["try " + (k + 1), t.inp])];
    if (P.random) { const r = rnd(7); for (let k = 0; k < N; k++) inputs.push(["random " + JSON.stringify(k), P.random(r)]); }
    for (const [w, inp] of inputs) {
      const err = P.check ? P.check(PLAYER.copy(inp)) : ""; if (err) { bad(`${id}: ${w} isn't allowed by check(): ${err}`); continue; }
      const before = JSON.stringify(inp), R = PLAYER.run(P, inp); checkRun(P, R, w.startsWith("random") ? w + " " + before.slice(0, 160) : w); if (JSON.stringify(inp) !== before) bad(`${id}: run() changed its input`);
      if (JSON.stringify(PLAYER.run(P, inp).steps) !== JSON.stringify(R.steps)) bad(`${id}: the same input gives a different run the second time`);
      pyJob(P, R, w + " " + before.slice(0, 200));
    }
    const S = PLAYER.run(P, P.start);
    (P.goals || []).forEach((g, k) => {
      text(id, `challenge ${k + 1}`, g.n, 120);
      if (S.steps.some((_, i) => g.ok(PLAYER.goalCtx(P, S, i)))) bad(`${id}: challenge ${k + 1} is already done by the starting input`);
      const R = PLAYER.run(P, g.by.inp || P.start); for (const a of g.by.acts || []) PLAYER.act(P, R, R.steps.length - 1, a);
      const i = g.by.at === undefined ? R.steps.length - 1 : g.by.at; if (!g.ok(PLAYER.goalCtx(P, R, i))) bad(`${id}: "Show me" doesn't do challenge ${k + 1}`);
      checkRun(P, R, `challenge ${k + 1}`); pyJob(P, R, `challenge ${k + 1}`);
    });
    // lessons with action buttons: press them at random
    if (P.acts) for (let k = 0; k < 60; k++) {
      const r = rnd(k + 11), R = PLAYER.run(P, P.random && k % 3 ? P.random(r) : P.start);
      for (let j = 0; j < 14; j++) { const s = R.steps[R.steps.length - 1].s, A = P.acts(PLAYER.copy(s), { inp: R.inp, code: false }).filter(a => !a.off); if (!A.length) break; { const all = P.acts(PLAYER.copy(s), { inp: R.inp, code: false }), few = all.filter(a => !a.more).length; if (P.task && all.length > 3 && few > 3) bad(`${id}: ${few} action buttons in the simple view. Three at most: mark the others more: true`); if (P.task && !few && !P.tap) bad(`${id}: every action button is marked more: true`); } for (const a of A) { text(id, "action button", a.n, 40); if (a.ic && !icons.has(a.ic)) bad(`${id}: icon "${a.ic}" doesn't exist`); } PLAYER.act(P, R, R.steps.length - 1, A[Math.floor(r() * A.length)].k); }
      checkRun(P, R, `random presses ${k + 1} (${R.acts.join(" ")})`); pyJob(P, R, `random presses ${k + 1}: ${R.acts.join(" ")}`);
    }
    // lessons whose picture can be pressed: press it at random too
    if (P.tap) for (let k = 0; k < 40; k++) {
      const r = rnd(k + 71); let R = PLAYER.run(P, P.random && k % 3 ? P.random(r) : P.start); const did = [];
      for (let j = 0; j < 9; j++) {
        const s = R.steps[R.steps.length - 1].s, on = k % 4 === 3 ? Math.floor(r() * R.steps.length) : R.steps.length - 1, g = R.steps[on].g, last = on === R.steps.length - 1 || R.steps[on + 1].g !== g, h = PLAYER.boardsHTML(P.draw(PLAYER.copy(R.steps[on].s), { inp: R.inp, code: !!(k % 2), i: on, end: last })),   // now and then an older step is on screen
          T = [...h.matchAll(/data-tap="([^"]*)"/g)].map(m => m[1].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); if (!T.length) break;
        const t = T[Math.floor(r() * T.length)], a = P.tap(t, PLAYER.copy(s), PLAYER.copy(R.inp)); if (!a) continue; did.push(t);
        if (a.act !== undefined) PLAYER.act(P, R, R.steps.length - 1, a.act); else if (!(P.check && P.check(PLAYER.copy(a.inp)))) R = PLAYER.run(P, a.inp);
      }
      if (did.length) { checkRun(P, R, `pressing the picture ${k + 1} (${did.join(" ")})`); pyJob(P, R, `pressing the picture ${k + 1}: ${did.join(" ")}`); }
    }
  } catch (e) { bad(`${id}: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); }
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
    const { chromium } = require("playwright"), b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
    const half = async (phone) => {
      const c = await b.newContext(phone ? { viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 860 } }), p = await c.newPage(); await c.addInitScript(f => { if (f) localStorage.setItem('tic:settings', JSON.stringify({ anim: 'off', play: 'simple' })); localStorage.setItem('tic:pz', JSON.stringify({ base: 'simple', open: {}, guide: 1 })); }, phone);
      await c.addInitScript(seed => { let s = seed; Math.random = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; }, +(opt("seed") || 20260101)); const who = phone ? "phone" : "computer";
      let at = ""; p.on("pageerror", e => bad(`${at} (${who}): ${e.message}`)); await p.route(/^https?:/, r => r.abort());
      await p.goto("file://" + path.join(root, "index.html")); await p.waitForTimeout(500);
      for (const f of Object.values(draft)) await p.addScriptTag({ content: "{" + fs.readFileSync(f, "utf8") + "}" });
      for (const P of L) {
        at = P.id; await p.evaluate(id => { location.hash = "#c-" + id; }, P.id); await p.waitForSelector(`.view.on .pz[data-play="${P.id}"]`, { timeout: 5000 }).catch(() => bad(`${at} (${who}): isn't on the lesson page`));
        // the simple view is what people meet first
        for (const m of await p.evaluate(async ([id, tidy, phone]) => {
          const out = [], z = document.querySelector(`.pz[data-play="${id}"]`), q = s => z.querySelector(s), vis = e => !!e && e.getClientRects().length > 0, sec = s => q(`[data-sec=${s}]`), P = PLAYS[id];
          // before step 1: what this is, what you do, what to watch for, when you're done. Then Start
          { const I = q(".pz-intro"), st = q("[data-p=start]");
            if (!vis(I) || !st) out.push("no start card before step 1");
            else { for (const k of ["what", "do", "watch", "done"]) if (q(`[data-b=${k}]`).textContent.trim().length < 12) out.push(`the start card doesn't say: ${k}`);
              if (/undefined|NaN|\[object/.test(I.textContent)) out.push("the start card says undefined"); if (vis(q(".pz-stage")) || vis(q(".pz-task"))) out.push("the picture shows before Start");
              if (phone && q(".pz-box").getBoundingClientRect().height > 690) out.push(`the start card needs ${Math.round(q(".pz-box").getBoundingClientRect().height)}px, more than a phone screen (690)`);
              if (document.documentElement.scrollWidth > innerWidth + 1) out.push("the start card makes the page wider than the screen");
              st.click(); if (vis(I) || !vis(q(".pz-stage")) || document.activeElement !== q("[data-p=next]")) out.push("Start doesn't open the picture and move to Next"); } }
          if (!q(".pz-tk").textContent.trim()) out.push("the simple view doesn't say what to do");
          for (const s of [".pz-code pre", ".pz-in", ".pz-goals", ".pz-think", ".pz-scrub"]) if (vis(q(s))) out.push(`the simple view shows ${s}`);
          const look = w => { const n = z.querySelectorAll(".pz-stage .pz-b").length; if (!n) out.push(`${w}: the simple view has no picture`); if (tidy && n > 2) out.push(`${w}: the simple view shows ${n} pictures`); if (z.querySelectorAll(".pz-acts [data-act]").length > 3) out.push(`${w}: more than 3 action buttons in the simple view`);
            for (const b of z.querySelectorAll(".pz-stage .pz-b")) { const can = b.querySelector("[data-tap],[data-plot]"), sign = b.querySelector(".pz-can") || b.querySelector(".hd") && !b.matches(".many") || b.querySelector("button[data-tap]"); if (can && !sign) out.push(`${w}: something can be pressed, but nothing shows it`); if (!can && b.querySelector(".pz-can,.hd")) out.push(`${w}: a hand on something that can't be pressed`); }
            if (tidy && phone) { const a = q(".pz-pic").getBoundingClientRect().top, b = q(".pz-ctl [data-p=next]").getBoundingClientRect().bottom - q(".pz-ask").offsetHeight;
              if (b - a > (P.tall ? 820 : 690) ) out.push(`${w}: picture, sentence and Next need ${Math.round(b - a)}px, more than a phone screen (690)`); } };
          look("start"); for (let k = 0; k < 400 && q(".pz-n0").textContent.split(" / ").reduce((a, b) => +a < +b); k++) { q("[data-p=next]").click(); if (q("[data-o]")) { if (vis(q(".pz-turn"))) out.push("the action buttons stay while a question is open"); if (!q(".pz-plus").inert) out.push("the plus buttons stay active while a question is open"); q("[data-o]").click(); } if (k % 5 === 0) look(`step ${k + 2}`); } look("end");
          // at the end: what you just saw, a question, the challenges, the way to the practice. And it is saved
          { const E = q(".pz-end");
            if (!vis(E)) out.push("no end card on the last step");
            else { if (q(".pz-got").textContent.trim().length < 40) out.push("the end card doesn't say what you just saw"); if (/undefined|NaN|\[object/.test(E.textContent)) out.push("the end card says undefined");
              const tall = w => { if (phone && E.getBoundingClientRect().height > 690) out.push(`the end card ${w} needs ${Math.round(E.getBoundingClientRect().height)}px, more than a phone screen (690)`); if (E.getBoundingClientRect().right > q(".pz-box").getBoundingClientRect().right + 1) out.push("the end card sticks out of the box"); };
              if (P.quiz) { const Q = PLAYER.now(P.quiz, P.start), o = E.querySelectorAll("[data-eq]"); tall("with its question"); if (vis(E.querySelector(".pz-eg")) || vis(E.querySelector("[data-p=practice]"))) out.push("the end card shows the challenge before its question is answered");
                if (o.length !== Q.opts.length) out.push("the end card doesn't ask its question"); else { o[Q.a].click(); const v = q(".pz-eq p"); if (!v || !v.classList.contains("ok")) out.push("the right answer to the end question isn't marked right"); } }
              tall("at the end"); if (P.goals.length && !vis(E.querySelector(".pz-eg li"))) out.push("the end card doesn't offer a challenge"); if (!vis(E.querySelector("[data-p=practice]"))) out.push("the end card has no way to the practice");
              if (P.goals.length > 1) { E.querySelector("[data-p=goalsopen]").click(); if (!vis(q(".pz-goals ul"))) out.push("All challenges doesn't open them"); sec("goals").click(); } }
            if (!store.get("pzd", {})[id] || !PLAYER.progress(id).done) out.push("reaching the end isn't saved as played");
            q("[data-p=next]").click(); if (vis(q(".pz-end")) || vis(q(".pz-intro"))) out.push("Again shows the end card or the start card instead of step 1"); for (let k = 0; k < 400 && q(".pz-n0").textContent.split(" / ").reduce((a, b) => +a < +b); k++) { q("[data-p=next]").click(); if (q("[data-o]")) q("[data-o]").click(); } }
          { const R = PLAYER.run(P, P.start), any = P.acts && P.acts(R.steps[R.steps.length - 1].s, { inp: R.inp, code: false }).length; if (any && !vis(q(".pz-acts"))) out.push("no action buttons at the end of the demonstration"); }
          if (tidy && phone) for (const t of [...z.querySelectorAll("[data-try]")].map(x => x.dataset["try"]).filter(x => x !== "r" && x !== "0r")) { q(`[data-try="${t}"]`).click(); look("Try button " + t); q("[data-p=next]").click(); const s = q(".pz-scrub"); for (const k of [Math.round(+s.max / 2), +s.max]) { s.value = k; s.dispatchEvent(new Event("input", { bubbles: true })); look(`Try button ${t}, step ${k + 1}`); } }
          q("[data-try='0r']").click();
          for (const s of ["more", "code", "change", "goals", "think"]) { const b = sec(s), e = { more: ".pz-opt", code: P.code ? ".pz-code pre" : null, change: ".pz-in", goals: ".pz-goals ul", think: ".pz-foot" }[s]; b.click(); if (b.getAttribute("aria-expanded") !== "true" || e && !vis(q(e))) out.push(`"${s}" doesn't open`); if (!store.get("pz", {}).open[s]) out.push(`"${s}" isn't remembered`); b.click(); if (b.getAttribute("aria-expanded") !== "false" || e && vis(q(e))) out.push(`"${s}" doesn't close`); }
          q("[data-p=how]").click(); { const d = q("dialog.pz-dlg"); if (!d || !d.open || d.querySelectorAll("li").length < 4) out.push("no How to play card"); else if (/undefined|NaN|\[object/.test(d.textContent)) out.push("How to play says undefined"); if (d) d.querySelector("[data-d=ok]").click(); }
          if (q("[data-p=which]")) { q("[data-p=which]").click(); const t = q(".pz-tip"); if (t.hidden || t.textContent.trim().length < 6) out.push(`What can I press? says "${t.textContent.trim()}"`); }
          q("[data-p=all]").click(); if (!vis(q(".pz-in")) || q("[data-p=all]").textContent !== "Simple view") out.push("Show everything doesn't open everything");
          return [...new Set(out)];
        }, [P.id, !!P.task, phone]).catch(e => [e.message.split("\n")[0]])) bad(`${P.id} (${who}): ${m}`);
        for (const m of await p.evaluate(async ([id, codeShown]) => {
          const out = [], z = document.querySelector(`.pz[data-play="${id}"]`), q = s => z.querySelector(s), n = () => q(".pz-n0").textContent, wait = t => new Promise(r => setTimeout(r, t)), land = async () => { await wait(20); for (const a of document.getAnimations()) try { a.finish(); } catch (e) { /* one that never ends */ } await wait(10); };   // things glide to their place: finish that at once
          const fit = w => { for (const e of z.querySelectorAll(".pz-stage .pz-scroll")) if (e.scrollWidth > e.clientWidth + 2) out.push(`${w}: a table or grid is ${e.scrollWidth - e.clientWidth}px too wide and is cut off`); if (document.documentElement.scrollWidth > Math.min(innerWidth, screen.width) + 1) out.push(`${w}: the page is wider than the screen`); const box = q(".pz-box").getBoundingClientRect(), st = q(".pz-stage").getBoundingClientRect();
            for (const e of z.querySelectorAll(".pz-stage .pz-c,.pz-stage .pz-li,.pz-stage .pz-var,.pz-stage svg text,.pz-stage .pz-m rect,.pz-stage .pz-card,.pz-stage .pz-bub,.pz-stage .pz-ln,.pz-stage .pz-br,.pz-stage .pz-fr,.pz-stage .note rect,.pz-acts button,.pz-ctl>*,.pz-in button")) { if (e.closest(".pz-scroll")) continue; const r = e.getBoundingClientRect(); if (r.width && (r.right > box.right + 1 || r.left < box.left - 1)) { out.push(`${w}: "${(e.textContent || "").trim().slice(0, 24)}" sticks out of the box`); break; } }
            for (const e of z.querySelectorAll("button,summary,[role=button]")) { const r = e.getBoundingClientRect(); if (r.height && r.height < 23 && !e.querySelector(".hit")) { out.push(`${w}: "${(e.textContent || e.ariaLabel || "").trim().slice(0, 24)}" is too small to press (${r.height.toFixed(0)}px)`); break; } }
            for (const e of z.querySelectorAll(".pz-stage .lh")) if (getComputedStyle(e).stroke !== "none") { out.push(`${w}: a frame shows around the name beside a drawing`); break; }
            for (const e of z.querySelectorAll(".pz-stage .pz-n .art")) { const a = e.getBoundingClientRect(), t = [...e.closest("svg.pz-svg").querySelectorAll(".pz-n text")].find(t => { if (t.closest(".pz-n") === e.closest(".pz-n") || !t.textContent.trim()) return false; const c = t.getBoundingClientRect(); return Math.min(a.right, c.right) - Math.max(a.left, c.left) > 4 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 5; }); if (t) { out.push(`${w}: a drawing lies on the name "${t.textContent}"`); break; } }
            const T = [...z.querySelectorAll(".pz-stage svg text")].map(e => [e.textContent, e.getBoundingClientRect(), e.closest("svg"), e.closest(".pz-m")]).filter(x => x[0].trim());
            for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const [s, a, g, m] = T[i], [t, c, h, k] = T[j]; if (g !== h || m || k) continue; const x = Math.min(a.right, c.right) - Math.max(a.left, c.left), y = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (x > 3 && y > 5) { out.push(`${w}: "${s}" and "${t}" are drawn over each other`); i = 1e9; break; } } };
          for (const v of ["c", "e"]) {
            { const b = q("[data-sec=code]"); if ((b.getAttribute("aria-expanded") === "true") !== (v === "c")) b.click(); } await land(); q("[data-try='0r']").click(); if (!q("[data-p=quiz]").checked) q("[data-p=quiz]").click(); await land(); fit(v + " start");
            if (v === "c" && codeShown && !q(".pz-code pre")) out.push("no code in the code view");
            let k = 0, asked = 0; const total = +n().split("/")[1];
            while (k++ < 400) { const o = q("[data-o]"); if (o) { asked++; o.click(); if (!q(".pz-ask p")) out.push("no answer after a question"); } else { if (+n().split("/")[0] === +n().split("/")[1]) break; q("[data-p=next]").click(); } }
            await land(); fit(v + " end"); if (k > 390) out.push("Next never reached the end");
            if (total > 1) { q("[data-p=back]").click(); if (+n().split("/")[0] !== +n().split("/")[1] - 1) out.push("Back didn't go one step back"); q("[data-p=first]").click(); if (!n().startsWith("1 ")) out.push("Back to the start didn't"); }
            q("[data-p=quiz]").click();
            for (const t of [...z.querySelectorAll("[data-try]")].map(x => x.dataset["try"])) { q(`[data-try="${t}"]`).click(); if (q(".pz-err") && !q(".pz-err").hidden) out.push(`Try button ${t}: ${q(".pz-err").textContent}`); await land(); fit(`${v} try ${t}`); for (let j = 0; j < 400 && +n().split("/")[0] < +n().split("/")[1]; j++) q("[data-p=next]").click(); await land(); fit(`${v} try ${t} end`); }
            q("[data-try='0r']").click();
            for (let r = 0; r < 12; r++) { const A = [...z.querySelectorAll(".pz-acts button:not(:disabled),.pz-stage [data-tap],.pz-stage [data-plot],.pz-in [data-pick],.pz-in [data-many],.pz-in [data-inc],.pz-in [data-dec]")]; if (!A.length) break; const e = A[(r * 7 + 3) % A.length]; { const b = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: b.left + b.width * ((r * 37 % 100) / 100), clientY: b.top + b.height / 2 })); } await wait(20); }
            await land(); fit(v + " after pressing things"); q("[data-try='0r']").click();
            // what a real finger meets: nothing may lie on top of a thing that can be pressed
            await land(); { const covered = new Set(); for (const e of z.querySelectorAll(".pz-stage [data-tap],.pz-stage [data-plot]")) { e.scrollIntoView({ block: "center" }); const b = e.getBoundingClientRect(), all = e.dataset.plot !== undefined, N = all ? 12 : 1;
              for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { const X = b.left + b.width * (x + .5) / N, Y = b.top + b.height * (y + .5) / N, h = document.elementFromPoint(X, Y); if (h && q(".pz-stage").contains(h) && !h.closest("[data-tap],[data-plot]")) covered.add((e.ariaLabel || e.textContent || "drawing").trim().slice(0, 30)); } }
              if (covered.size) out.push(`${v}: something lies on top of ${[...covered].slice(0, 3).join(", ")}, so a press there does nothing`); }
            // a press that check() refuses must say why, where it can be seen
            { const P = PLAYS[id], tap = P.tap, check = P.check; if (tap) { let r; P.tap = (...a) => r = tap(...a); P.check = () => "Not allowed (test)."; for (const e of [...z.querySelectorAll(".pz-stage [data-tap]")].slice(0, 12)) { r = null; e.dispatchEvent(new MouseEvent("click", { bubbles: true })); if (r && r.act !== undefined) break; if (r) { const m = q(".pz-ask .no"); if (!m || !m.getBoundingClientRect().height) out.push(`${v}: a refused press shows no reason`); break; } } P.tap = tap; P.check = check; } q("[data-try='0r']").click(); }
            for (const g of [...z.querySelectorAll("[data-goal]")].map(x => x.dataset.goal)) { const b = q(`[data-goal="${g}"]`); if (b) b.click(); await wait(20); }
          }
          if (q("[data-p=all]").textContent === "Show everything") q("[data-p=all]").click();
          q("[data-try='0r']").click(); q("[data-p=play]").click(); await wait(50); if (q("[data-p=play]").getAttribute("aria-label") === "Pause") q("[data-p=play]").click(); q("[data-p=all]").click();   // simple again for the next lesson
          return [...new Set(out)];
        }, [P.id, !!P.code]).catch(e => [e.message.split("\n")[0]])) bad(`${P.id} (${who}): ${m}`);
      }
      await c.close();
    };
    await Promise.all([half(false), half(true)]); await b.close();
  }
  if (fails) { console.log(`${fails} problem(s)`); process.exit(1); } else console.log("interactive lessons OK");
})();
