// Checks the course content without a browser: every file parses, ids are unique,
// every concept belongs to a real domain and level, has a video and questions with answers,
// and every link (related concepts, problems, designs, extra videos) points at something real.
// Usage: node tests/content.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const files = [...html.matchAll(/<script src="(content\/[^"]+)"><\/script>/g)].map(m => m[1]);
const ctx = { console };
vm.createContext(ctx);
vm.runInContext(`var R=String.raw, PB=[], P=o=>{if(o.lang!=="js")PB.push(o)}, DES=[], D=o=>DES.push(o);
var DOMS=[], DOM=o=>DOMS.push(o), CONS=[], CON=o=>CONS.push(o), VID={}, NOVID={}, WALK={}, PRACS={}, PRAC=(id,o)=>{PRACS[id]=Object.assign(PRACS[id]||{},o)}, LC={}, PATH=[], TRENDS=[], MOREQ=[], MORE=o=>MOREQ.push(o);
var LESSON=()=>{}, LESSONS={};`, ctx);
let fails = 0;
const bad = m => { fails++; console.log("✗ " + m); };
for (const f of files) {
  try { vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f }); }
  catch (e) { if (!/is not defined/.test(e.message) || /CON|DOM|N?VID|PATH|PRAC|WALK|LC\b/.test(e.message)) bad(`${f}: ${e.message}`); }
}
const { DOMS, CONS, VID, NOVID, PB, DES, PATH, TRENDS, MOREQ, WALK, PRACS, LC } = ctx;
const TOPICS = vm.runInContext("TOPICS", ctx);
// MORE({id, deep, ex, q, keys}) extends an existing lesson (same merge as applyMore in js/atlas.js).
{
  const by = Object.fromEntries(CONS.map(c => [c.id, c]));
  for (const m of MOREQ) {
    const c = by[m.id];
    if (!c) { bad(`MORE for unknown concept ${m.id}`); continue; }
    if (m.q) c.q = (c.q || []).concat(m.q);
    if (m.ex) c.ex = (c.ex || []).concat(m.ex);
    if (m.deep) c.deep = (c.deep || "") + m.deep;
    if (m.keys) c.keys = (c.keys || []).concat(m.keys);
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
  }
}
const dom = new Set(DOMS.map(d => d.id)), ids = new Set(), pb = new Set(PB.map(p => p.id)), des = new Set(DES.map(d => d.id));
// The offline app must cache every script the page loads.
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
for (const m of html.matchAll(/<script src="([^"]+)"><\/script>/g)) if (!sw.includes(`"${m[1]}"`)) bad(`sw.js SHELL_FILES is missing ${m[1]}`);
// Every problem has a written walkthrough (for people who can't watch videos): [start, idea, [steps], trap].
for (const p of PB) if (!p.w && !WALK[p.id]) bad(`problem ${p.id} has no written walkthrough in content/walk-*.js`);
for (const [k, w] of Object.entries(WALK)) {
  if (!pb.has(k)) bad(`walkthrough ${k} is for an unknown problem`);
  else if (!Array.isArray(w) || w.length !== 4 || !w[1] || !Array.isArray(w[2]) || !w[2].length) bad(`walkthrough ${k} must be [start, idea, [steps], trap]`);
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
  const ser = {};
  for (const p of PB) if (p.ser || p.pt) { if (!p.ser || !(p.pt >= 1)) bad(`problem ${p.id}: build-up parts need ser and pt`); else (ser[p.ser] = ser[p.ser] || []).push(p); }
  for (const [sid, ps] of Object.entries(ser)) {
    const pts = ps.map(p => p.pt).sort((a, b) => a - b);
    if (pts.length < 3 || pts.some((v, i) => v !== i + 1)) bad(`series ${sid}: parts must be 1..n with n ≥ 3 (got ${pts.join(",")})`);
    if (new Set(ps.map(p => p.c)).size !== 1 || !by[ps[0].c]) bad(`series ${sid}: every part needs the same real lesson c`);
    const sorted = ps.slice().sort((a, b) => a.pt - b.pt);
    for (let i = 1; i < sorted.length; i++) { const prev = new Set(sorted[i - 1].T.map(t => t[0])); if (![...prev].every(x => sorted[i].T.some(t => t[0] === x))) bad(`series ${sid}: part ${sorted[i].pt} must keep part ${sorted[i - 1].pt}'s tests`); }
  }
  // Every lesson has objectives, common mistakes, 4+ interview questions and an Easy, a Medium and
  // a Hard problem in its ladder. Domains in REWORKED also keep their build-up series.
  const REWORKED = ["method", "py", "dsa", "dist", "db", "lld", "hld", "pydeep"];
  const TPV = JSON.parse(fs.readFileSync(path.join(root, "js/app.js"), "utf8").match(/const TPV=(\{.*?\});/)[1].replace(/(\w+):\[/g, '"$1":['));
  const PBI = Object.fromEntries(PB.map(p => [p.id, p])), lad = {}, taken = new Set(), put = (cid, p) => { taken.add(p.id); (lad[cid] = lad[cid] || []).push(p); };
  for (const p of PB) if (p.c && by[p.c]) put(p.c, p);
  for (const c of CONS) for (const id of (c.rel || {}).p || []) if (PBI[id] && !taken.has(id)) put(c.id, PBI[id]);
  for (const p of PB) if (!taken.has(p.id)) put((TPV[p.tp] || []).find(k => by[k]) || "dsa.patterns", p);
  for (const c of CONS) {
    const ms = MOREQ.filter(m => m.id === c.id), all = k => ms.flatMap(m => m[k] || []).concat(c[k] || []);
    const ds = new Set((lad[c.id] || []).filter(p => !p.ser).map(p => p.d)), miss = ["E", "M", "H"].filter(d => !ds.has(d));
    if (all("obj").length < 3) bad(`${c.id}: needs 3 objectives (obj)`);
    if (all("pit").length < 2) bad(`${c.id}: needs common mistakes (pit)`);
    if (all("q").length < 4) bad(`${c.id}: needs 4+ interview questions (has ${all("q").length})`);
    if (miss.length) bad(`${c.id}: practice ladder is missing ${miss.join(", ")}`);
    if (REWORKED.includes(c.d) && !(lad[c.id] || []).some(p => p.ser)) bad(`${c.id}: needs a build-up series`);
  }
  // The lesson layout's own content (opening problem, named levels, mixed Test yourself, exercise,
  // summary, glossary, researched video) and 3-level hints: required for every lesson.
  const field = (c, k) => { const ms = MOREQ.filter(m => m.id === c.id); const v = ms.map(m => m[k]).filter(x => x != null); return Array.isArray(v[0]) ? v.flat() : v[v.length - 1]; };
  for (const c of CONS) {
    const hook = field(c, "hook"), lvn = field(c, "lvn"), mcq = field(c, "mcq") || [], gl = field(c, "gl") || [], exr = field(c, "exr"), vb = field(c, "vbest"), sum = field(c, "sum");
    if (hook && !(hook.s && hook.q && hook.a)) bad(`${c.id}: hook needs s (scenario), q (question) and a (what the lesson answers)`);
    if (lvn && !(Array.isArray(lvn) && lvn.length === 3 && lvn.every(x => typeof x === "string" && x.trim() && x.length <= 24))) bad(`${c.id}: lvn needs 3 short level names`);
    mcq.forEach((q, i) => {
      const where = `${c.id}: question ${i + 1}`;
      if (Array.isArray(q)) { if (!q[0] || !Array.isArray(q[1]) || q[1].length < 2 || !(q[2] >= 0 && q[2] < q[1].length) || !q[3]) bad(`${where} must be [question, [2+ options], answer index, why]`); return; }
      if (!q || !["out", "val", "pick"].includes(q.k) || !q.why) { bad(`${where}: an object question needs k (out, val or pick) and why`); return; }
      if (q.k === "out" && (!q.code || q.a == null || String(q.a) === "")) bad(`${where}: an output question needs code and the printed output a`);
      if (q.k === "val" && (!q.q || q.a == null || String(q.a) === "")) bad(`${where}: a short-answer question needs q and a`);
      if (q.k === "pick" && (!q.q || !Array.isArray(q.o) || q.o.length < 2 || !(q.a >= 0 && q.a < q.o.length))) bad(`${where}: a pick question needs q, options o and a valid answer index a`);
      if (/\$\{|`/.test(q.code || "")) bad(`${where}: code must not contain backticks or \${`);
    });
    gl.forEach((g, i) => { if (!Array.isArray(g) || !g[0] || !g[1]) bad(`${c.id}: glossary entry ${i + 1} must be [term, definition]`); });
    if (exr && !(PBI[exr] && ["fill", "bug"].includes(PBI[exr].kind))) bad(`${c.id}: exr must name a fill or bug problem (got ${exr})`);
    if (vb && typeof vb === "object" && !(vb.y && vb.t && vb.c)) bad(`${c.id}: vbest needs y, t and c`);
    {
      const ps = (lad[c.id] || []).filter(p => p.id !== exr);
      if (!hook) bad(`${c.id}: needs an opening problem (hook)`);
      if (!lvn) bad(`${c.id}: needs its own level names (lvn)`);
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
      const lv = new Set(ps.filter(p => !p.ser).map(p => p.d));
      if (!["E", "M", "H"].every(d => lv.has(d))) bad(`${c.id}: practice needs at least one problem at each level (E, M, H)`);
      if (!exr) bad(`${c.id}: needs an exercise (exr)`);
      if (!vb) bad(`${c.id}: needs a researched best video (vbest)`);
      if (ps.length + ((PRACS[c.id] || {}).x || []).length < 3) bad(`${c.id}: needs 3+ practice problems`);
      for (const p of ps) if ((p.hz || []).length !== 3) bad(`${c.id}: problem ${p.id} needs 3 hint levels (hz)`);
    }
  }
  for (const p of PB) { if (p.hz && !(Array.isArray(p.hz) && p.hz.length === 3 && p.hz.every(x => typeof x === "string" && x.trim()))) bad(`problem ${p.id}: hz must be 3 non-empty hints`); if (p.cons && !(Array.isArray(p.cons) && p.cons.every(x => typeof x === "string" && x.trim()))) bad(`problem ${p.id}: cons must be a list of strings`); }
  const nchk = MOREQ.reduce((a, m) => a + (m.chk || []).length, 0), nobj = new Set(MOREQ.filter(m => (m.obj || []).length).map(m => m.id)).size;
  console.log(`structure: ${Object.keys(ser).length} build-up series · ${nchk} check-yourself questions · ${nobj} lessons with objectives`);
}
// Lectures that play without YouTube (content/atlas/novid.js, built by tools/novideo.py).
{
  const cids = new Set(CONS.map(c => c.id)), okHost = /^https:\/\/(cdn\.cs50\.net|archive\.org)\//;
  let n = 0;
  for (const [id, vs] of Object.entries(NOVID)) {
    if (!cids.has(id)) bad(`lecture video for unknown lesson ${id}`);
    for (const v of vs) { n++; if (!v.s || !v.t || !okHost.test(v.u || "") || (v.lo && !okHost.test(v.lo))) bad(`${id}: lecture video needs s, t and a cdn.cs50.net / archive.org URL`); }
  }
  if (!n) bad("content/atlas/novid.js has no lectures");
  console.log(`no-YouTube lectures: ${n} for ${Object.keys(NOVID).length} lessons`);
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
// The interface uses icons (js/icons.js), never emojis. Ticks in comments and lesson text are fine.
{
  const ui = ["index.html", "css/site.css", "content/atlas/domains.js"].concat(fs.readdirSync(path.join(root, "js")).map(f => "js/" + f), fs.readdirSync(path.join(root, "content/learn")).map(f => "content/learn/" + f));
  for (const f of ui) fs.readFileSync(path.join(root, f), "utf8").split("\n").forEach((l, i) => {
    const m = l.replace(/(^|\s)\/\/.*$/, "").match(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{2705}\u{270D}\u{270F}\u{274C}\u{23E9}-\u{23FF}\u{2B50}]/u);
    if (f.startsWith("js/") && /[\w$]Ic\("/.test(l)) bad(`${f}:${i + 1}: a word runs into Ic(...)`);
    if (m) bad(`${f}:${i + 1} has an emoji (${m[0]}): use Ic("...") from js/icons.js`);
  });
}
if (fails) { console.log(`${fails} problem(s)`); process.exit(1); } else console.log("content OK");
