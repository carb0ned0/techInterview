// Prints every lesson and problem as JSON, the input of tools/draft_levels.py.
// Usage: node tools/dump_problems.js > problems.json
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), ctx = { console: { log() {}, warn() {}, error() {} } };
vm.createContext(ctx);
vm.runInContext(`var R=String.raw, PB=[], P=o=>PB.push(o), DES=[], D=o=>DES.push(o), DOMS=[], DOM=o=>DOMS.push(o), CONS=[], CON=o=>CONS.push(o), VID={}, NOVID={}, WALK={}, PRACS={},
PRAC=(id,o)=>{PRACS[id]=Object.assign(PRACS[id]||{},o)}, LC={}, PATH=[], TRENDS=[], MOREQ=[], MORE=o=>MOREQ.push(o), LESSON=()=>{}, LESSONS={};`, ctx);
for (const m of fs.readFileSync(path.join(root, "index.html"), "utf8").matchAll(/<script src="(content\/[^"]+)"><\/script>/g))
  try { vm.runInContext(fs.readFileSync(path.join(root, m[1]), "utf8"), ctx, { filename: m[1] }); } catch (e) { if (!/is not defined/.test(e.message)) throw e; }
const { PB, CONS, PATH, MOREQ, PRACS, LEVELS } = ctx, src = fs.readFileSync(path.join(root, "js/course.js"), "utf8");
const CBYD = CONS.reduce((o, c) => ((o[c.d] = o[c.d] || []).push(c), o), {});
const tree = vm.runInNewContext(`let COURSE = null; ${src.slice(src.indexOf("function courseTree()"), src.indexOf("const courseChapters"))}; courseTree()`, { CONS, PATH, CBYD });
const at = {}; for (const id in LEVELS) for (const x of LEVELS[id].flat()) at[x.k] = id;
const exr = c => (MOREQ.filter(m => m.id === c.id && m.exr).pop() || c).exr || "";
const ls = tree.flatMap(P => P.ch.flatMap(ch => ch.ls.map((c, i) => ({ id: c.id, n: c.n, num: ch.no + "." + (i + 1), exr: exr(c), xr: ((PRACS[c.id] || {}).x || []).length, ps: PB.filter(p => (at[p.id] || p.c) === c.id).map(p => p.id) }))));
process.stdout.write(JSON.stringify({ ls, pb: PB.map(p => ({ id: p.id, d: p.d, t: p.t, sol: p.sol || "", js: p.lang === "js", kind: p.kind || "", p: p.p })) }));
