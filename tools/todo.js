// Counts what is still left to make, and writes the numbers and lists into TODO.md (between the "list:" marks).
//   node tools/todo.js           write them
//   node tools/todo.js --check   only say if TODO.md is out of date (exit code 1)
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), src = f => fs.readFileSync(path.join(root, f), "utf8");

// the lessons as the page puts them together, in course order
function lessons() {
  const c = vm.createContext({ console });
  vm.runInContext(`var R = String.raw, CONS = [], CON = o => CONS.push(o), MORES = [], MORE = o => MORES.push(o), PATH = [], TRENDS = [], VID = {}, NOVID = {}, LC = {}, LESSONS = {};
    var P = () => {}, D = () => {}, DOM = () => {}, PRAC = () => {}, LESSON = () => {};`, c);
  const files = [...src("index.html").matchAll(/<script src="(content\/[^"]+)"/g)].map(m => m[1]).filter(f => !f.endsWith("/list.js"));
  for (const f of fs.readdirSync(path.join(root, "content/depth"))) if (f !== "list.js" && f.endsWith(".js")) files.push("content/depth/" + f);
  for (const f of files) try { vm.runInContext(src(f), c, { filename: f }); } catch { /* files that need the page: problems and the like */ }
  const by = Object.fromEntries(c.CONS.map(x => [x.id, x]));
  for (const m of c.MORES) if (by[m.id]) for (const k of ["wk", "faq", "myth", "chk", "tl", "deep"]) if (m[k]) by[m.id][k] = m[k];
  const js = src("js/course.js"), tree = js.slice(js.indexOf("function courseTree()"), js.indexOf("const courseChapters"));
  const parts = vm.runInNewContext(`let COURSE = null; ${tree}; courseTree()`, { CONS: c.CONS, PATH: c.PATH, CBYD: c.CONS.reduce((o, x) => ((o[x.d] = o[x.d] || []).push(x), o), {}) });
  return { by, chapters: parts.flatMap(p => p.ch).map((ch, i) => ({ no: i + 1, n: ch.ch.n, ids: ch.ls.map(x => x.id) })) };
}
// the interactive parts
function plays() {
  const c = vm.createContext({ console, document: undefined, window: {} });
  vm.runInContext("var R = String.raw;" + src("js/art.js") + "\n" + src("js/play.js"), c);
  for (const f of fs.readdirSync(path.join(root, "content/play"))) if (f.endsWith(".js") && f !== "list.js") vm.runInContext(src("content/play/" + f), c, { filename: f });
  return vm.runInContext("PLAYS", c);
}

const { by, chapters } = lessons(), P = plays();
const sets = {
  part: i => !P[i],                                                  // no interactive part yet
  old: i => P[i] && !P[i].task,                                      // it doesn't say what to do
  text: i => P[i] && ["watch", "got", "quiz"].some(k => !P[i][k]),   // no start and end text of its own
  depth: i => !(by[i].wk && by[i].faq && by[i].myth),
  chk: i => !(by[i].chk || []).length, tl: i => !by[i].tl, deep: i => !by[i].deep,
};
const left = k => chapters.map(c => ({ ...c, ids: c.ids.filter(sets[k]) })).filter(c => c.ids.length), count = k => left(k).reduce((n, c) => n + c.ids.length, 0);
const names = k => left(k).map(c => `- **${c.no} ${c.n} (${c.ids.length}):** ${c.ids.map(i => "`" + i + "`").join(", ")}`).join("\n") || "Nothing is left here.";
const boxes = k => left(k).map(c => `**Chapter ${c.no}, ${c.n} (${c.ids.length})**\n\n${c.ids.map(i => `- [ ] \`${i}\` ${by[i].n}`).join("\n")}`).join("\n\n") || "Nothing is left here.";
const row = (a, n) => `| ${a} | ${n.join(" | ")} |`, cols = c => [c.ids.length, c.ids.filter(i => P[i]).length, ...["part", "old", "text", "depth"].map(k => c.ids.filter(sets[k]).length)];
const all = chapters.map(cols).reduce((a, b) => a.map((x, i) => x + b[i])), say = (n, one, many = one + "s") => n === 0 ? "nothing" : `${n} ${n === 1 ? one : many}`;
const md = src("TODO.md"), open = n => { const a = md.indexOf(`\n## ${n}. `), b = md.indexOf("\n## ", a + 4); return say((md.slice(a, b).match(/^- \[ \]/gm) || []).length, "point"); };   // boxes of a section that aren't ticked
const lists = {
  short: ["| # | Work | How much is left | Priority |", "|---|---|---|---|",
    row(2, ["Decisions, releases and a look on a real phone", open(2), "first"]), row(3, ["Bring the older interactive parts to the simple style", say(count("old"), "part"), "high"]),
    row(4, ["Start and end text for the interactive parts", say(count("text"), "part"), "high"]), row(5, ["New interactive parts", say(count("part"), "lesson"), "high"]),
    row(6, ["Worked example, questions and myths for each lesson", say(count("depth"), "lesson"), "medium"]), row(7, ["Small gaps in the lesson text", open(7), "medium"]),
    row(8, ["Coding problems", open(8), "medium"]), row(9, ["App, sync, tests and documents", open(9), "medium"])].join("\n"),
  chapters: ["| Chapter | Lessons | Interactive | Still to make | Old style | Start and end text missing | Depth missing |", "|---|---|---|---|---|---|---|", ...chapters.map(c => row(`${c.no} ${c.n}`, cols(c))), row("**Total**", all.map(n => `**${n}**`))].join("\n"),
  old: names("old"), text: names("text"), parts: boxes("part"), depth: names("depth"), deep: names("deep"),
  chk: `${all[0] - count("chk")} lessons have check questions (\`chk\`) and ask one there. ${count("chk") ? `The other ${count("chk")} only ask for a rating.` : ""}`.trim(),
  tl: `${all[0] - count("tl")} lessons have a short version of their own (\`tl\`). ${count("tl") ? `In the other ${count("tl")} the plain-words opening stands in.` : ""}`.trim(),
};
let out = md;
for (const k in lists) {
  const re = new RegExp(`(<!-- list:${k} -->)[\\s\\S]*?(<!-- /list -->)`);
  if (!re.test(out)) { console.log(`TODO.md has no place for the list "${k}"`); process.exitCode = 1; continue; }
  out = out.replace(re, (_, a, b) => k === "chk" || k === "tl" ? a + lists[k] + b : `${a}\n\n${lists[k]}\n\n${b}`);
}
console.log(`left: ${count("part")} new parts, ${count("old")} in the old style, ${count("text")} without start and end text, ${count("depth")} lessons without depth`);
if (process.argv.includes("--check")) { if (out !== md) { console.log("TODO.md is out of date: node tools/todo.js"); process.exitCode = 1; } } else if (out !== md) { fs.writeFileSync(path.join(root, "TODO.md"), out); console.log("TODO.md written"); }
