// Checks the course content without a browser: every file parses, ids are unique,
// every concept belongs to a real domain and level, has a video and questions with answers,
// and every link (related concepts, problems, designs, extra videos) points at something real.
// Usage: node tests/content.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const files = [...html.matchAll(/<script src="(content\/[^"]+)"><\/script>/g)].map(m => m[1]);
// The app fetches the interactive parts, the depth text and the hints when a lesson or problem needs them. The list.js of each folder says which file has which lesson.
const LAZY = Object.fromEntries([["play", "PLAY_AT"], ["depth", "DEPTH_AT"], ["hints", "HINTS_AT"]].map(([dir, name]) => {
  const at = vm.runInNewContext(fs.readFileSync(path.join(root, `content/${dir}/list.js`), "utf8") + ";" + name);
  files.splice(files.indexOf(`content/${dir}/list.js`), 1, ...Object.keys(at).map(f => `content/${dir}/${f}.js`));
  return [dir, at];
}));
const ctx = { console };
vm.createContext(ctx);
vm.runInContext(`var R=String.raw, PB=[], P=o=>{if(o.lang!=="js")PB.push(o)}, DES=[], D=o=>DES.push(o);
var DOMS=[], DOM=o=>DOMS.push(o), CONS=[], CON=o=>CONS.push(o), VID={}, NOVID={}, WALK={}, HINTS=[], HZ=(id,...h)=>HINTS.push([id,h]), PRACS={}, PRAC=(id,o)=>{PRACS[id]=Object.assign(PRACS[id]||{},o)}, LC={}, PATH=[], TRENDS=[], MOREQ=[], MORE=o=>MOREQ.push(o);
var LESSON=()=>{}, LESSONS={}, PLAYED=[], PLAY=o=>PLAYED.push(o.id), PLAYER={layTree:()=>({}),copy:x=>x,say:x=>x};`, ctx);
let fails = 0;
const bad = m => { fails++; console.log("✗ " + m); };
const adds = {}, under = {};   // file -> the lessons that its PLAY and MORE calls name; problem -> the lesson that its hints stand under
for (const f of files) {
  const p = ctx.PLAYED.length, m = ctx.MOREQ.length, text = fs.readFileSync(path.join(root, f), "utf8");
  try { vm.runInContext(text, ctx, { filename: f }); }
  catch (e) { if (!/is not defined/.test(e.message) || /CON|DOM|N?VID|PATH|PRAC|WALK|LC\b|PLAY/.test(e.message)) bad(`${f}: ${e.message}`); }
  const more = ctx.MOREQ.slice(m); adds[f] = ctx.PLAYED.slice(p).concat(more.map(x => x.id));
  if (f.startsWith("content/hints/")) for (const [, c, id] of text.matchAll(/^(?:\/\/ ==== (\S+) ====$|\s*HZ\(\s*["'`]([^"'`]+))/gm)) if (c) adds[f].push(c); else under[id] = adds[f][adds[f].length - 1];
  if (!f.startsWith("content/depth/")) for (const x of more) if (x.wk || x.faq || x.myth) bad(`${f}: wk, faq and myth of ${x.id} belong in content/depth, so that they don't load with the page (python3 tools/depth.py puts them there)`);
}
const { DOMS, CONS, VID, NOVID, PB, DES, PATH, TRENDS, MOREQ, WALK, HINTS, PRACS, LC, LEVELS } = ctx;
const TOPICS = vm.runInContext("TOPICS", ctx);
// MORE({id, deep, ex, q, keys}) extends an existing lesson (same merge as applyMore in js/atlas.js).
{
  const by = Object.fromEntries(CONS.map(c => [c.id, c]));
  for (const m of MOREQ) {
    const c = by[m.id];
    if (!c) { bad(`MORE for unknown concept ${m.id}`); continue; }
    if (m.q) c.q = (c.q || []).concat(m.q);
    if (m.ex) c.ex = (c.ex || []).concat(m.ex);
    if (m.ex0) c.ex = m.ex0.concat(c.ex || []);   // as js/atlas.js does
    if (m.deep) c.deep = (c.deep || "") + m.deep;
    if (m.keys) c.keys = (c.keys || []).concat(m.keys);
    for (const k of ["faq", "myth", "chk", "mcq"]) if (m[k]) c[k] = (c[k] || []).concat(m[k]);
    for (const k of ["wk", "tl"]) if (m[k]) c[k] = m[k];
    for (const k in m.fx || {}) {
      const q = (c.q || [])[k];
      if (!q) { bad(`${m.id}: follow-ups for question ${k}, which doesn't exist`); continue; }
      for (const f of m.fx[k]) if (!Array.isArray(f) || f.length !== 2 || !f[0] || !f[1]) bad(`${m.id}: follow-up for question ${k} must be [question, answer]`);
      q.f = (q.f || []).concat(m.fx[k]);
    }
  }
  for (const c of CONS) {
    for (const [i, x] of (c.ex || []).entries()) if (!x.t || !(x.h || x.code)) bad(`${c.id}: example ${i + 1} needs a title and an explanation or code`);
    if (c.after && !by[c.after]) bad(`${c.id}: after ${c.after} doesn't exist`);
    // the lesson's own code, or its first example, stands in the box "Try it". What no browser can run is marked, and gets no box
    const m = (c.ex || [])[0], no = /\basyncio\.run\(|\bThread\(|^\s*(?:import|from) (?:pytest|multiprocessing|subprocess|socket|concurrent|requests|httpx|aiohttp|pandas|numpy|torch|sklearn|flask|fastapi|django|sqlalchemy|redis|boto3)\b/m.exec(c.code || (m && (m.lang || "py") === "py" && m.code) || "");
    if (no && !(m && (m.norun || m.run === false))) bad(`${c.id}: the box "Try it" would offer code that can't run in a browser (${no[0].trim()}): give the first example norun:true`);
  }
}
// The guided lessons are fetched too. js/lesson.js names them, each has its own file, and every problem and page they lead to exists.
{
  const named = (fs.readFileSync(path.join(root, "js/lesson.js"), "utf8").match(/fromEntries\("([\w ]+)"\.split/) || [, ""])[1].split(" ").sort(), there = fs.readdirSync(path.join(root, "content/learn")).map(f => f.replace(/\.js$/, "")).sort();
  if (named.join() !== there.join()) bad(`js/lesson.js names the guided lessons ${named}, content/learn has ${there}`);
  for (const id of there) {
    const got = []; ctx.LESSON = l => got.push(l); try { vm.runInContext(fs.readFileSync(path.join(root, `content/learn/${id}.js`), "utf8"), ctx, { filename: id }); } catch (e) { bad(`content/learn/${id}.js: ${e.message}`); continue; }
    const L = got[0]; if (got.length !== 1 || L.id !== id || L.hrs || !L.intro || !TOPICS.some(t => t.id === id && t.hrs)) { bad(`content/learn/${id}.js must have one lesson, for the topic ${id}. How many hours it takes stands in content/topics.js: the card says it before the lesson is fetched`); continue; }
    const sets = L.steps.filter(s => s.type === "practice"), to = L.steps.filter(s => s.type === "next").map(s => s.to);
    if (L.steps.filter(s => s.type === "level").length < 4 || !sets.length || sets.some(s => !(s.ids || []).length) || !to.length) bad(`content/learn/${id}.js: too few levels, an empty practice set, or no next page`);
    for (const x of sets.flatMap(s => s.ids)) if (!PB.some(p => p.id === x)) bad(`content/learn/${id}.js: problem ${x} doesn't exist`);
    for (const x of to) if (x.startsWith("t-") && !TOPICS.some(t => "t-" + t.id === x)) bad(`content/learn/${id}.js: the next page ${x} doesn't exist`);
  }
  console.log(`guided lessons: ${there.length}`);
}
for (const dir in LAZY) {
  const at = LAZY[dir], all = Object.values(at).flat(), fix = `(run python3 tools/${dir}.py)`;
  for (const f in at) if (adds[`content/${dir}/${f}.js`].join() !== at[f].join()) bad(`content/${dir}/list.js and ${f}.js don't name the same lessons ${fix}`);
  for (const id of all) if (!CONS.some(c => c.id === id)) bad(`content/${dir}: ${id} is not a lesson`);
  if (new Set(all).size !== all.length) bad(`content/${dir}: a lesson is in two files`);
  for (const f of fs.readdirSync(path.join(root, "content", dir))) if (f.endsWith(".js") && f !== "list.js" && !(f.slice(0, -3) in at)) bad(`content/${dir}/${f} isn't in list.js ${fix}`);
}
const dom = new Set(DOMS.map(d => d.id)), ids = new Set(), pb = new Set(PB.map(p => p.id)), des = new Set(DES.map(d => d.id));
// The offline app must cache every script the page loads.
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
for (const m of html.matchAll(/<script src="([^"]+)"><\/script>/g)) if (!sw.includes(`"${m[1]}"`)) bad(`sw.js SHELL_FILES is missing ${m[1]}`);
for (const f of files) if (!sw.includes(`"${f}"`)) bad(`sw.js SHELL_FILES is missing ${f} (run python3 tools/play.py)`);
for (const [f, when] of [["vendor/codemirror.js", "with the first editor"], ["js/find.js", "when the search is opened"], ["js/mypath.js", "when the path is edited"]]) if (!sw.includes(`"${f}"`)) bad(`sw.js SHELL_FILES is missing ${f}: it loads ${when}, and offline too`);
// Every problem has a written walkthrough (for people who can't watch videos): [start, idea, [steps], trap].
for (const p of PB) if (!p.w && !WALK[p.id]) bad(`problem ${p.id} has no written walkthrough in content/walk-*.js`);
for (const [k, w] of Object.entries(WALK)) {
  if (!pb.has(k)) bad(`walkthrough ${k} is for an unknown problem`);
  else if (!Array.isArray(w) || w.length !== 4 || !w[1] || !Array.isArray(w[2]) || !w[2].length) bad(`walkthrough ${k} must be [start, idea, [steps], trap]`);
}
// Every problem has its hints in one file of content/hints, under its own lesson. hz next to a problem works too, but loads with the page.
{
  const by = Object.fromEntries(PB.map(p => [p.id, p])), fix = "(python3 tools/hints.py puts them there)";
  for (const p of PB) if (p.hz) bad(`problem ${p.id}: its hints (hz) belong in content/hints, so that they don't load with the page ${fix}`);
  for (const [id, h] of HINTS) {
    if (!by[id]) bad(`content/hints: hints for an unknown problem ${id}`);
    else if (by[id].hz) bad(`problem ${id} has its hints twice`);
    else by[id].hz = h;
    if (by[id] && !(LEVELS[under[id]] || []).flat().some(x => x.k === id)) bad(`problem ${id}: its hints stand under ${under[id]}, which isn't its lesson ${fix}`);
  }
  for (const p of PB) if (!p.hz) bad(`problem ${p.id} has no hints: write hz:[what you need to know, how it fits together, the plan] next to it ${fix}`);
}
// Checkpoints are saved under a chapter's own number (cp), which must stay one of a kind.
{
  const ch = PATH.flatMap(p => p.ch), no = ch.map(c => c.cp);
  for (const c of ch) if (!(Number.isInteger(c.cp) && c.cp > 0) || no.indexOf(c.cp) !== no.lastIndexOf(c.cp)) bad(`chapter "${c.n}": cp must be a number that no other chapter has (content/atlas/path.js)`);
}
// Practice: problems link to real lessons and topics; practice sets are well formed.
{
  const cids = new Set(CONS.map(c => c.id)), tps = new Set(TOPICS.map(t => t.id)), seen = new Set();
  for (const p of PB) {
    if (seen.has(p.id)) bad(`duplicate problem id ${p.id}`); seen.add(p.id);
    if (!tps.has(p.tp)) bad(`problem ${p.id}: unknown topic ${p.tp}`);
    if (p.c && !cids.has(p.c)) bad(`problem ${p.id}: unknown lesson ${p.c}`);
    if (p.w && (!Array.isArray(p.w) || p.w.length !== 4 || !p.w[1] || !(p.w[2] || []).length)) bad(`problem ${p.id}: w must be [start, idea, [steps], trap]`);
  }
  for (const [id, o] of Object.entries(PRACS)) {
    if (!cids.has(id)) { bad(`PRAC for unknown lesson ${id}`); continue; }
    if (o.q) bad(`${id}: open-ended practice questions were replaced by runnable problems; add a P({...}) with tests instead`);
    for (const x of o.x || []) if (!Array.isArray(x) || x.length !== 3 || x.some(v => !v)) bad(`${id}: exercises must be [title, task, solution]`);
    for (const s of o.lc || []) if (!LC[s]) bad(`${id}: LeetCode problem ${s} is not in content/practice/lc.js`);
  }
  // Every lesson needs runnable problems with expected output (behavioural and career
  // lessons at least one, every other lesson at least two), counted the way the course
  // assigns them (coursePractice in js/course.js): a problem's own lesson, then rel.p links,
  // then the first lesson of its DSA topic (TPV in js/app.js).
  const TPV = JSON.parse(fs.readFileSync(path.join(root, "js/app.js"), "utf8").match(/const TPV=(\{.*?\});/)[1].replace(/(\w+):\[/g, '"$1":['));
  const CI = Object.fromEntries(CONS.map(c => [c.id, c])), PBI = Object.fromEntries(PB.map(p => [p.id, p]));
  const per = {}, taken = new Set(), put = (cid, p) => { taken.add(p.id); per[cid] = (per[cid] || 0) + 1; };
  for (const p of PB) if (p.c && CI[p.c]) put(p.c, p);
  for (const c of CONS) for (const id of (c.rel || {}).p || []) if (PBI[id] && !taken.has(id)) put(c.id, PBI[id]);
  for (const p of PB) if (!taken.has(p.id)) put((TPV[p.tp] || []).find(k => CI[k]) || "dsa.patterns", p);
  const need = c => /^(behav|career)\./.test(c.id) ? 1 : 2;
  const thin = CONS.filter(c => (per[c.id] || 0) < need(c));
  const xr = Object.values(PRACS).reduce((a, o) => a + (o.x || []).length, 0);
  const iq = CONS.reduce((a, c) => a + (c.q || []).length, 0);
  console.log(`practice: ${PB.length} runnable problems (${PB.filter(p => p.c).length} in lessons) · ${xr} written exercises · ${iq} interview questions`);
  if (PB.length <= iq) bad(`runnable problems (${PB.length}) should outnumber interview questions (${iq})`);
  if (thin.length) (process.env.PRACTICE_STRICT ? bad : console.log)(`lessons with too few runnable problems (${thin.length}): ${thin.map(c => c.id + ":" + (per[c.id] || 0)).slice(0, 12).join(", ")}${thin.length > 12 ? "…" : ""}`);
}
// Lesson structure (obj, pit, chk from MORE) and build-up series (ser/pt on problems).
{
  const by = Object.fromEntries(CONS.map(c => [c.id, c]));
  for (const m of MOREQ) {
    for (const k of ["obj", "pit"]) for (const x of m[k] || []) if (typeof x !== "string" || !x.trim()) bad(`${m.id}: ${k} entries must be non-empty strings`);
    for (const [i, q] of (m.chk || []).entries()) {
      const where = `${m.id}: check ${i + 1}`;
      if (!q.q || q.a == null || q.a === "" || !q.why) bad(`${where} needs q, a and why`);
      if (!["val", "out", "pick"].includes(q.k)) bad(`${where}: k must be val, out or pick`);
      if (q.k === "pick" && (!Array.isArray(q.o) || q.o.length < 2 || [].concat(q.a).some(a => !(+a >= 0 && +a < q.o.length)))) bad(`${where}: pick needs options o and a valid option index in a`);
    }
  }
  const field = (c, k) => { const ms = MOREQ.filter(m => m.id === c.id); const v = ms.map(m => m[k]).filter(x => x != null); return Array.isArray(v[0]) ? v.flat() : v[v.length - 1]; };
  // Practice levels (content/practice/levels.js): every problem sits in exactly one lesson, at one level.
  const PBI = Object.fromEntries(PB.map(p => [p.id, p])), lad = {}, placed = {};
  const src = fs.readFileSync(path.join(root, "js/course.js"), "utf8"), tree = src.slice(src.indexOf("function courseTree()"), src.indexOf("const courseChapters"));
  const lessons = vm.runInNewContext(`let COURSE = null; ${tree}; courseTree()`, { CONS, PATH, CBYD: CONS.reduce((o, c) => ((o[c.d] = o[c.d] || []).push(c), o), {}) }).flatMap(P => P.ch.flatMap(ch => ch.ls));
  const order = Object.fromEntries(lessons.map((c, i) => [c.id, i]));
  for (const [cid, lv] of Object.entries(LEVELS)) {
    const c = by[cid]; if (!c) { bad(`levels: unknown lesson ${cid}`); continue; }
    if (lv.length !== 4) bad(`levels: ${cid} needs four levels`);
    const all = lv.flatMap((L, t) => L.map(x => ({ ...x, t }))), at = Object.fromEntries(all.map((x, i) => [x.k, i])), exr = field(c, "exr"), nx = ((PRACS[cid] || {}).x || []).length;
    lad[cid] = all.filter(x => PBI[x.k]).map(x => PBI[x.k]);
    for (const x of all) {
      if (x.k[0] === "~") { if (!(+x.k.slice(1) < nx)) bad(`levels: ${cid} has no written task ${x.k}`); }
      else if (!PBI[x.k]) bad(`levels: ${cid} lists unknown problem ${x.k}`);
      else if (placed[x.k]) bad(`levels: ${x.k} is in both ${placed[x.k]} and ${cid}`);
      else placed[x.k] = cid;
      const p = PBI[x.k];
      if (p && (p.d === "H") !== (x.t === 3)) bad(`levels: ${x.k} in ${cid}: hard problems, and only those, go to level 4 (the bonus)`);
      if (x.t === 0 && x.also.length) bad(`levels: ${x.k} in ${cid}: level 1 uses only this lesson`);
      if (x.also.length > 3) bad(`levels: ${x.k} in ${cid}: at most 3 "also uses"`);
      for (const a of x.also) if (!(order[a] < order[cid])) bad(`levels: ${x.k} in ${cid}: also uses ${a}, which isn't an earlier lesson`);
      for (const [g] of (p && p.gv) || []) if (at[g] != null && at[g] > at[x.k]) bad(`levels: ${x.k} comes before ${g}, whose code it is given`);
    }
    for (let i = 0; i < nx; i++) if (at["~" + i] == null) bad(`levels: ${cid}: written task ~${i} isn't placed`);
    if (exr && (lv[0][0] || {}).k !== exr) bad(`levels: ${cid} should start with its exercise ${exr}`);
    if (!lv[0].length || !(lv[1].length + lv[2].length) || !lv[3].length) bad(`levels: ${cid} needs problems at level 1, level 2 or 3, and level 4`);
    const exs = {}; for (const p of lad[cid]) { const k = JSON.stringify(p.T.slice(0, 3).map(t => [t[0], t[1]])); if (exs[k]) bad(`${cid}: ${p.id} and ${exs[k]} show the same examples`); exs[k] = p.id; }
  }
  // Examples: what the page shows must be readable, not packed test code; SQL examples show their tables.
  const X = {}; vm.createContext(X); vm.runInContext(`var esc = x => x, isJS = p => p.lang === "js"; ${fs.readFileSync(path.join(root, "js/examples.js"), "utf8")}; var steps = stepsOf, sql = sqlCase;`, X);
  for (const p of PB) for (const [i, t] of p.T.slice(0, 3).entries()) {
    const q = X.sql(p, t), st = !q && X.steps(p, t), shown = st ? st.map(x => x[0]) : [t[0]];
    if (/^run\(\w+\(\)/.test(t[0]) && /^CREATE TABLE/m.test(p.setup || "") && !q) bad(`problem ${p.id}: example ${i + 1} should show its tables`);
    if (!q && shown.some(c => /^\(lambda/.test(c))) bad(`problem ${p.id}: example ${i + 1} shows packed test code: ${t[0].slice(0, 80)}`);
    if (p.T.length < 3 && p.sig !== "answer()") bad(`problem ${p.id}: needs at least 3 tests`);
  }
  for (const p of PB) {
    if (!placed[p.id]) bad(`problem ${p.id} isn't in content/practice/levels.js (tools/draft_levels.py drafts a line)`);
    if (/\bparts? \d/i.test(p.t) || /\bpart \d of\b|previous part|earlier part|next part|build-up/i.test(p.p)) bad(`problem ${p.id}: every problem stands alone; its title or text mentions a part`);
    for (const [g, names] of p.gv || []) if (!PBI[g] || !names.every(n => new RegExp(`^(?:(?:def|class) )?${n}\\b`, "m").test(p.given))) bad(`problem ${p.id}: given code from ${g} doesn't define ${names}`);
  }
  // Every lesson has objectives, common mistakes, 4+ interview questions and an Easy, a Medium and a Hard problem.
  for (const c of CONS) {
    const ms = MOREQ.filter(m => m.id === c.id), all = k => ms.flatMap(m => m[k] || []).concat(c[k] || []);
    const ds = new Set((lad[c.id] || []).map(p => p.d)), miss = ["E", "M", "H"].filter(d => !ds.has(d));
    if (all("obj").length < 3) bad(`${c.id}: needs 3 objectives (obj)`);
    if (all("pit").length < 2) bad(`${c.id}: needs common mistakes (pit)`);
    if ((c.q || []).length < 4) bad(`${c.id}: needs 4+ interview questions (has ${(c.q || []).length})`);
    if (miss.length) bad(`${c.id}: practice ladder is missing ${miss.join(", ")}`);
  }
  // The lesson layout's own content (opening problem, named levels, mixed Test yourself, exercise,
  // summary, glossary, researched video) and 3-level hints: required for every lesson.
  for (const c of CONS) {
    const hook = field(c, "hook"), mcq = field(c, "mcq") || [], gl = field(c, "gl") || [], exr = field(c, "exr"), vb = field(c, "vbest"), sum = field(c, "sum");
    if (hook && !(hook.s && hook.q && hook.a)) bad(`${c.id}: hook needs s (scenario), q (question) and a (what the lesson answers)`);
    mcq.forEach((q, i) => {
      const where = `${c.id}: question ${i + 1}`;
      if (Array.isArray(q)) { if (!q[0] || !Array.isArray(q[1]) || q[1].length < 2 || !(q[2] >= 0 && q[2] < q[1].length) || !q[3]) bad(`${where} must be [question, [2+ options], answer index, why]`); return; }
      if (!q || !["out", "val", "pick"].includes(q.k) || !q.why) { bad(`${where}: an object question needs k (out, val or pick) and why`); return; }
      if (q.k === "out" && (!q.code || q.a == null || String(q.a) === "")) bad(`${where}: an output question needs code and the printed output a`);
      if (q.k === "val" && (!q.q || q.a == null || String(q.a) === "")) bad(`${where}: a short-answer question needs q and a`);
      if (q.k === "pick" && (!q.q || !Array.isArray(q.o) || q.o.length < 2 || !(q.a >= 0 && q.a < q.o.length))) bad(`${where}: a pick question needs q, options o and a valid answer index a`);
      if (/\$\{|`/.test(q.code || "")) bad(`${where}: code must not contain backticks or \${`);
      // the page numbers the lines of the code when a question speaks of "line 4", so that line has to exist
      if (q.code) for (const [, n] of [q.q, ...(q.o || []), q.why].join(" ").matchAll(/(?<!cache )\blines? (\d+)/gi)) if (!String(String(q.code).split("\n")[n - 1] || "").trim()) bad(`${where}: speaks of line ${n}, but the code has no such line`);
    });
    gl.forEach((g, i) => { if (!Array.isArray(g) || !g[0] || !g[1]) bad(`${c.id}: glossary entry ${i + 1} must be [term, definition]`); });
    if (exr && !(PBI[exr] && ["fill", "bug"].includes(PBI[exr].kind))) bad(`${c.id}: exr must name a fill or bug problem (got ${exr})`);
    if (vb && typeof vb === "object" && !(vb.y && vb.t && vb.c)) bad(`${c.id}: vbest needs y, t and c`);
    {
      const ps = (lad[c.id] || []).filter(p => p.id !== exr);
      if (!hook) bad(`${c.id}: needs an opening problem (hook)`);
      if (!sum) bad(`${c.id}: needs a summary (sum)`);
      if (gl.length < 3) bad(`${c.id}: needs 3+ glossary terms (gl)`);
      // Test yourself mixes kinds: multiple choice, "what does this print?" and questions about code.
      const nOut = mcq.filter(q => !Array.isArray(q) && q.k === "out").length, nCode = mcq.filter(q => !Array.isArray(q) && q.k !== "out" && (q.code || q.k === "val")).length, nPick = mcq.filter(q => Array.isArray(q) || q.k === "pick").length;
      const people = /^(behav|career)$/.test(c.d);
      if (mcq.length < 6) bad(`${c.id}: Test yourself needs 6+ questions (has ${mcq.length})`);
      if (nPick < 2) bad(`${c.id}: Test yourself needs 2+ multiple-choice questions`);
      if (!people && nOut < 2) bad(`${c.id}: Test yourself needs 2+ "what does this print?" questions (k:"out")`);
      if (!people && nCode < 2) bad(`${c.id}: Test yourself needs 2+ questions about code (k:"val" or "pick" with code)`);
      if (people && nOut + nCode < 2) bad(`${c.id}: Test yourself needs 2+ short-answer or code questions besides multiple choice`);
      const lv = new Set(ps.map(p => p.d));
      if (!["E", "M", "H"].every(d => lv.has(d))) bad(`${c.id}: practice needs at least one problem at each level (E, M, H)`);
      if (!exr) bad(`${c.id}: needs an exercise (exr)`);
      if (!vb) bad(`${c.id}: needs a researched best video (vbest)`);
      if (ps.length + ((PRACS[c.id] || {}).x || []).length < 3) bad(`${c.id}: needs 3+ practice problems`);
      for (const p of ps) if ((p.hz || []).length !== 3) bad(`${c.id}: problem ${p.id} needs 3 hint levels (hz)`);
    }
  }
  for (const p of PB) { if (p.hz && !(Array.isArray(p.hz) && p.hz.length === 3 && p.hz.every(x => typeof x === "string" && x.trim()))) bad(`problem ${p.id}: hz must be 3 non-empty hints`); if (p.cons && !(Array.isArray(p.cons) && p.cons.every(x => typeof x === "string" && x.trim()))) bad(`problem ${p.id}: cons must be a list of strings`); }
  const nchk = MOREQ.reduce((a, m) => a + (m.chk || []).length, 0), nobj = new Set(MOREQ.filter(m => (m.obj || []).length).map(m => m.id)).size;
  console.log(`structure: ${Object.keys(placed).length} problems placed in four levels · ${nchk} check-yourself questions · ${nobj} lessons with objectives`);
}
// Lectures that play without YouTube (content/atlas/novid.js, built by tools/novideo.py).
{
  const cids = new Set(CONS.map(c => c.id)), okHost = /^https:\/\/[\w.-]+\/\S+\.(mp4|webm|m4v)$/;
  let n = 0;
  for (const [id, vs] of Object.entries(NOVID)) {
    if (!cids.has(id)) bad(`lecture video for unknown lesson ${id}`);
    for (const v of vs) { n++; if (!v.s || !v.t || !okHost.test(v.u || "") || (v.lo && !okHost.test(v.lo))) bad(`${id}: a lecture needs s, t and the https address of a video file`);
      if (v.at && !(v.at.length && v.at.length < 3 && v.at.every(Number.isInteger) && v.at[0] >= (v.at[1] ? 0 : 1) && v.at[0] < (v.at[1] || v.m || 999) && (v.at[1] || 0) <= (v.m || 999))) bad(`${id}: "at" of the lecture "${v.t}" must be [from] or [from, to], whole minutes inside its length`); }
  }
  if (!n) bad("content/atlas/novid.js has no lectures");
  console.log(`no-YouTube lectures: ${new Set(Object.values(NOVID).flat().map(v => v.u)).size} different ones, in ${n} places of ${Object.keys(NOVID).length} lessons`);
}
// Problem walkthrough videos must point at real problems.
for (const k of Object.keys(VID)) if (k.startsWith("p:") && !pb.has(k.slice(2))) bad(`video ${k} is for an unknown problem`);
for (const d of DOMS) if (!d.n || !d.blurb || !d.why) bad(`domain ${d.id} is missing n/blurb/why`);
let qn = 0, fn = 0, nov = 0;
for (const c of CONS) {
  if (ids.has(c.id)) bad(`duplicate concept id ${c.id}`); ids.add(c.id);
  if (!dom.has(c.d)) bad(`${c.id}: unknown domain ${c.d}`);
  if (!c.id.startsWith(c.d + ".")) bad(`${c.id}: id should start with its domain "${c.d}."`);
  if (![0, 1, 2, 3, 4].includes(c.lv)) bad(`${c.id}: level must be 0–4`);
  if (!c.n || !c.eli5) bad(`${c.id}: missing name or eli5`);
  if (!(c.q || []).length) bad(`${c.id}: no questions`);
  for (const q of c.q || []) { qn++; if (!q.q || !q.a) bad(`${c.id}: a question is missing q or a`); for (const f of q.f || []) { fn++; if (f.length !== 2 || !f[0] || !f[1]) bad(`${c.id}: bad follow-up in "${String(q.q).slice(0, 40)}"`); } }
  const vids = [c.id].concat(c.vx || []);
  for (const k of c.vx || []) if (!VID[k]) bad(`${c.id}: extra video key ${k} has no video`);
  if (!vids.some(k => VID[k])) nov++;
  const r = c.rel || {};
  for (const p of r.p || []) if (!pb.has(p)) bad(`${c.id}: unknown problem ${p}`);
  for (const l of r.lld || []) if (!des.has(l)) bad(`${c.id}: unknown design ${l}`);
}
for (const c of CONS) for (const x of (c.rel || {}).c || []) if (!ids.has(x)) bad(`${c.id}: related concept ${x} doesn't exist`);
// The course syllabus: every concept is taught in exactly one chapter.
const placed = new Map();
for (const part of PATH) for (const ch of part.ch || []) {
  if (!part.n || !ch.n) bad("every part and chapter needs a name");
  for (const s of ch.sel) {
    const [d, lv] = s.split(":"), [a, b] = (lv || "0-4").split("-").map(Number);
    if (!dom.has(d)) bad(`course selector ${s}: unknown domain`);
    for (const c of CONS) if (c.d === d && c.lv >= a && c.lv <= (b == null ? a : b) && !placed.has(c.id)) placed.set(c.id, ch.n);
  }
}
const unplaced = CONS.filter(c => !placed.has(c.id)).map(c => c.id);
if (unplaced.length) bad(`concepts in no course chapter: ${unplaced.join(", ")}`);
for (const d of DOMS) if (!CONS.some(c => c.d === d.id)) bad(`domain ${d.id} has no concepts`);
const novids = CONS.filter(c => ![c.id].concat(c.vx || []).some(k => VID[k])).map(c => c.id);
console.log(`${DOMS.length} domains · ${CONS.length} concepts · ${qn} questions · ${fn} follow-ups · ${Object.keys(VID).length} videos · ${PB.length} problems · ${TRENDS.length} trends`);
if (novids.length) console.log(`concepts without a video (${novids.length}): ${novids.join(", ")}`);
if (novids.length > Math.max(3, CONS.length * 0.03)) bad("too many concepts without a video");
// More depth (js/walk.js, depthHTML): a worked example in steps, questions people ask, mistaken ideas.
// A "<name>" in a text that is shown as HTML is a tag for the browser, so it would vanish from the page. It has to be written &lt;name&gt;.
{
  const known = new Set("a b i u p br hr em strong code pre ul ol li table caption tr th td thead tbody div span h2 h3 h4 h5 sub sup kbd small mark details summary figure figcaption blockquote dl dt dd".split(" "));
  const done = new Set(), see = (id, k, x) => { if (typeof x === "string") { if (!done.has(x)) for (const m of x.matchAll(/<\/?([a-z][\w-]*)/gi)) if (!known.has(m[1].toLowerCase()) && !/<svg/.test(x)) bad(`${id}: ${k}: the browser takes "${m[0]}…" in "${x.slice(Math.max(0, m.index - 20), m.index + 25)}" for a tag (write &lt;)`); done.add(x); } else if (Array.isArray(x)) x.forEach(y => see(id, k, y)); else if (x && typeof x === "object") for (const j in x) if (!["code", "t", "n", "u"].includes(j)) see(id, `${k}.${j}`, x[j]); };
  for (const c of [...CONS, ...MOREQ]) for (const k of ["eli5", "lead", "body", "deep", "sum", "tl", "hook", "keys", "obj", "pit", "gl", "wk", "faq", "myth", "q", "fx", "steps", "ex"]) see(c.id, k, c[k]);
  for (const c of CONS) for (const k of ["mcq", "chk"]) see(c.id, k, (c[k] || []).map(q => q.k === "out" ? [q.q, q.why] : q));   // the answer to "what does it print?" is shown as code
  for (const id in PRACS) see(id, "x", PRACS[id].x);
  // the same for problems, and there every tag must be closed in the right order: a hint like "remember <br>" is a tag too
  const nest = (id, k, x) => { if (Array.isArray(x)) return x.forEach(y => nest(id, k, y)); if (typeof x !== "string") return; const open = []; for (const m of x.matchAll(/<(\/?)([a-z][\w-]*)[^<>]*>/gi)) { const t = m[2].toLowerCase(); if (/^(br|hr)$/.test(t) && !/^[wh]/.test(k)) continue; if (!m[1]) open.push(t); else if (open.pop() !== t) return bad(`${id}: ${k}: </${t}> closes nothing in "${x.slice(Math.max(0, m.index - 30), m.index + 10)}"`); } if (open.length) bad(`${id}: ${k}: <${open.pop()}> isn't closed in "${x.slice(0, 60)}" (is it a word to be shown? then write &lt;)`); };
  for (const p of PB) for (const k of ["p", "why", "h", "hz", "w"]) { see(p.id, k, p[k]); nest(p.id, k, p[k]); }
  for (const id in WALK) { see(id, "w", WALK[id]); nest(id, "w", WALK[id]); }
}
// Every lesson must have a worked example, questions and mistaken ideas.
{
  const plain = h => String(h).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), len = (h, a, b) => { const n = plain(h).length; return n >= a && n <= b; };
  let n = 0;
  for (const c of CONS) {
    const pair = (k, x, qa, qb, aa, ab) => { if (!Array.isArray(x) || x.length !== 2) return bad(`${c.id}: ${k} entries are [a, b]`); if (!len(x[0], qa, qb)) bad(`${c.id}: ${k} "${plain(x[0]).slice(0, 40)}": the first part needs ${qa} to ${qb} letters`); if (!len(x[1], aa, ab)) bad(`${c.id}: ${k} "${plain(x[0]).slice(0, 40)}": the second part needs ${aa} to ${ab} letters (it has ${plain(x[1]).length})`); };
    if (c.faq) { n++; if (c.faq.length < 3 || c.faq.length > 5) bad(`${c.id}: faq needs 3 to 5 questions`); c.faq.forEach(x => pair("faq", x, 12, 110, 80, 560)); }
    if (c.myth) { if (c.myth.length < 2 || c.myth.length > 4) bad(`${c.id}: myth needs 2 to 4 entries`); c.myth.forEach(x => pair("myth", x, 12, 110, 50, 360)); }
    if (c.wk) { const w = c.wk; if (!w.t || !len(w.t, 10, 80)) bad(`${c.id}: wk needs a title of 10 to 80 letters`); if (!Array.isArray(w.steps) || w.steps.length < 3 || w.steps.length > 7) bad(`${c.id}: wk needs 3 to 7 steps`); else { w.steps.forEach(x => pair("wk step", x, 6, 70, 60, 1400)); if (/^(behav|career)$/.test(c.d)) { if (!w.steps.some(x => /class="trace"|<blockquote>/.test(x[1]))) bad(`${c.id}: a worked example without code shows the thing itself, before and after (<blockquote> or a table class="trace")`); } else { if (!w.steps.some(x => /<pre><code class="py">/.test(x[1]))) bad(`${c.id}: a worked example shows its code`); if (!w.steps.some(x => /class="trace"|<code>[^<]*=/.test(x[1]))) bad(`${c.id}: a worked example traces its input step by step`); } } }
    if (!c.tl || !len(c.tl, 80, 700)) bad(`${c.id}: tl (the short version) needs 80 to 700 letters`);
    for (const k of ["faq", "myth", "wk", "chk"]) { if (!c[k]) bad(`${c.id}: every lesson needs ${k} (MORE({id, wk, faq, myth, chk}))`); if (c[k] && /undefined|\$\{|\[object/.test(JSON.stringify(c[k]))) bad(`${c.id}: ${k} has "undefined" or an unfilled \${...}`); }
  }
  console.log(`more depth (worked example, questions people ask, mistaken ideas): ${n} lessons`);
}
// Chapters have numbers that change when one moves. So each has a name and a checkpoint number that never change, and nothing that is written down goes by the number.
{
  const all = PATH.flatMap(P => P.ch), names = all.map(c => c.at), cps = all.map(c => c.cp), readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
  for (const c of all) if (!/^[a-z][a-z-]+$/.test(c.at || "") || !(c.cp > 0)) bad(`the chapter "${c.n}" needs a name for its address (at) and a number for its checkpoint (cp)`);
  if (new Set(names).size < names.length || new Set(cps).size < cps.length) bad("two chapters have the same at or the same cp");
  // the first 29, as they are in saved links and saved progress. A new chapter comes behind them
  const FIRST = "method python tools patterns python-depth trees advanced oop lld-cases computers os networks databases languages system-design distributed design-cases web mobile cloud security engineering data ml llm graphics hardware behavioural career".split(" ");
  FIRST.forEach((at, i) => { const c = all.find(c => c.cp === i + 1); if (!c || c.at !== at) bad(`the chapter with the checkpoint number ${i + 1} must keep the name ${at}: saved links have it`); });
  const shown = readme.slice(readme.indexOf("| Colour |"), readme.indexOf("\n\n", readme.indexOf("| Colour |"))); for (const P of PATH) if (!/^AI/.test(P.n) && !shown.includes(P.n)) bad(`README: the table of icon colours doesn't know the part "${P.n}"`);
  for (const m of readme.matchAll(/Continue (\d+\.\d+) ([A-Z]\w+)/g)) { const i = CONS.filter(c => c.d === "py").sort((a, b) => a.lv - b.lv).findIndex(c => c.n.startsWith(m[2])); if (i < 0 || m[1] !== `${names.indexOf("python") + 1}.${i + 1}`) bad(`README: "${m[0]}" isn't that lesson's number`); }
  for (const f of fs.readdirSync(path.join(root, "content/practice")).filter(f => /^cons-\d/.test(f))) if (/chapters? \d/.test(fs.readFileSync(path.join(root, "content/practice", f), "utf8").split("\n")[0])) bad(`${f}: name its chapters, their numbers change`);
}
// A first visit downloads everything that index.html names. Text that only an open lesson or problem needs belongs in content/play, content/depth or content/hints.
{
  const LIMIT = 4.7, first = ["index.html", ...[...html.matchAll(/(?:<script src|<link rel="stylesheet" href)="([^":]+)"/g)].map(m => m[1])];
  const mb = first.reduce((a, f) => a + require("zlib").gzipSync(fs.readFileSync(path.join(root, f))).length, 0) / 1e6;
  console.log(`first visit: ${first.length} files, ${mb.toFixed(2)} MB compressed (limit ${LIMIT})`);
  if (mb > LIMIT) bad(`a first visit downloads ${mb.toFixed(2)} MB, more than ${LIMIT}: load what only an open lesson or problem needs when it opens (tools/shelf.py)`);
}
// The start screen stands in index.html itself: it counts the page's scripts for its line, and has the logo's endless stairs from js/motion.js.
{
  const all = +(html.match(/\bALL=(\d+)/) || [])[1], have = (html.match(/<script src=/g) || []).length;
  if (!(Math.abs(all - have) <= have * .03)) bad(`index.html: the start screen counts to ALL=${all}, but the page has ${have} scripts`);
  if (!html.includes(`d="${vm.runInNewContext(fs.readFileSync(path.join(root, "js/motion.js"), "utf8") + ";STAIRS")}"`)) bad("index.html: the start screen's stairs are not STAIRS from js/motion.js");
}
// The pages stand side by side in index.html: each tag closes in its own page, and a page has each of its headings once. (A merge once left a list of the cheat sheet
// there twice, with one </div> too many: its finish bar fell out of the page and stood under every page of the app.)
{
  const text = html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/g, m => m.replace(/[^\n]/g, " ")), open = [];
  const at = i => text.slice(0, i).split("\n").length;
  let page = "", heads = null;
  for (const m of text.matchAll(/<(\/?)([a-z][a-z0-9]*)\b([^>]*)>/g)) {
    const [, end, t, rest] = m; if (/^(meta|link|br|hr|img|input|path|stop|rect|circle)$/.test(t) || /\/$/.test(rest)) continue;
    if (end) { const o = open.pop(); if (!o || o.t !== t) { bad(`index.html:${at(m.index)}: </${t}> closes the <${o && o.t}> of line ${o && at(o.i)} (page ${page || "none"})`); break; } if (/^h[1-6]$/.test(t) && heads) { const h = text.slice(o.i, m.index).replace(/<[^>]+>/g, "").trim(); if (h && h !== "Quiz" && heads.has(h)) bad(`index.html:${at(m.index)}: the page ${page} has the heading "${h}" twice`); heads.add(h); } continue; }
    if (t === "section" && /class="view"/.test(rest)) { page = (rest.match(/id="([^"]+)"/) || [])[1]; heads = new Set(); if ((open[open.length - 1] || {}).t !== "main") bad(`index.html:${at(m.index)}: the page ${page} doesn't stand in <main> itself`); }
    open.push({ t, i: m.index });
  }
}
// The interface uses icons (js/icons.js), never emojis. Ticks in comments and lesson text are fine.
{
  const ui = ["index.html", "css/site.css", "content/atlas/domains.js"].concat(fs.readdirSync(path.join(root, "js")).map(f => "js/" + f), fs.readdirSync(path.join(root, "content/learn")).map(f => "content/learn/" + f));
  for (const f of ui) fs.readFileSync(path.join(root, f), "utf8").split("\n").forEach((l, i) => {
    const m = l.replace(/(^|\s)\/\/.*$/, "").match(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{2705}\u{270D}\u{270F}\u{274C}\u{23E9}-\u{23FF}\u{2B50}]/u);
    if (f.startsWith("js/") && /[\w$]Ic\("/.test(l)) bad(`${f}:${i + 1}: a word runs into Ic(...)`);
    if (m) bad(`${f}:${i + 1} has an emoji (${m[0]}): use Ic("...") from js/icons.js`);
    const late = f.startsWith("js/") && l.match(/\.(at|findLast|findLastIndex|toSorted|toReversed)\(/);
    if (late) bad(`${f}:${i + 1}: ${late[1]}() stops the page on a phone that gets no more updates (before Chrome 97 or Safari 15.4)`);
  });
}
// On a phone or a tablet 100vh is the screen without the browser's address bar: what is that high ends below the edge while the bar shows.
{
  const at = fs.readFileSync(path.join(root, "css/site.css"), "utf8").split("\n").flatMap((l, i) => /\b100vh\b(?![^;{}]*;[a-z-]+:[^;{}]*\b100dvh\b)/.test(l) ? i + 1 : []);
  if (at.length) bad(`css/site.css, line ${at.join(", ")}: 100vh is too high while the address bar shows, use 100dvh (100vh may stand before it, for older browsers)`);
}
if (fails) { console.log(`${fails} problem(s)`); process.exit(1); } else console.log("content OK");
