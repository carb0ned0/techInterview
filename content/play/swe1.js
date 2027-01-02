// ==== swe.cli ====
// The command line: a small shell that really works (folders, pipes, redirection, PATH) on a pretend disk. The second view is the terminal.
(() => {
  const ROOM = { __proto__: null, "/": "the entrance", "/bin": "the tool room", "/kitchen": "the kitchen", "/office": "the office" }, BIN = ["cat", "grep", "head", "ls", "rm", "sort", "uniq", "wc"], OPT = { sort: /^-[rn]{1,2}$/, uniq: /^-c$/, head: /^-[1-9]\d?$/, wc: /^-l$/ };
  const DISK = { "/kitchen/orders.txt": ["soup", "soup", "pasta", "soup", "salad", "pasta"], "/kitchen/ring": ["echo Lunch is ready!"], "/office/ring": ["echo The office phone rings."] };
  const PICS = { "/": "door", "/bin": "tool", "/kitchen": "pan", "/office": "desktop" }, FOOD = { soup: "bowl", pasta: "pasta", salad: "salad" };
  // what the typed commands are about: the start card, the end card and the first buttons follow it
  const about = ({ cmds: t }) => /PATH=|\bring\b/.test(t) ? "list" : t.includes("|") ? "pipe" : t.includes(">") ? "paper" : "where";
  const OTHER = "cp mv mkdir touch find less more tail chmod chown sudo pip python python3 git curl ssh man vim nano code cut awk sed export alias kill ps top jq tar".split(" ");
  const FIRST = "cd kitchen; uniq -c orders.txt; sort orders.txt | uniq -c | sort -rn > top.txt; cat top.txt";
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), C = t => `<code>${esc(t)}</code>`, up = t => t[0].toUpperCase() + t.slice(1);
  const norm = (cwd, p) => { const a = p[0] === "/" ? [] : cwd.split("/").filter(Boolean); for (const x of p.split("/")) if (x === "..") a.pop(); else if (x && x !== ".") a.push(x); return "/" + a.join("/"); };
  const dirOf = p => p.slice(0, p.lastIndexOf("/")) || "/", base = p => p.slice(p.lastIndexOf("/") + 1), isDir = p => p in ROOM;
  const isProg = p => base(p) === "ring" && p in DISK, box = p => dirOf(p) === "/bin" && BIN.includes(base(p));
  // the shortest way from here, as you would type it
  const rel = (cwd, p, run) => dirOf(p) === cwd ? (run ? "./" : "") + base(p) : cwd === "/" ? p.slice(1) || "." : p === "/" ? ".." : ".." + p;
  const words = t => (t.match(/(?:"[^"]*"|'[^']*'|[^\s"'])+/g) || []).map(w => w.replace(/["']/g, "")), split = line => { const m = line.match(/^(.*?)\s*(>>?)\s*(\S+)\s*$/); return { st: (m ? m[1] : line).split("|").map(words), op: m ? m[2] : "", to: m ? m[3] : "" }; };
  const cmds = t => t.split(";").map(x => x.trim()).filter(Boolean);
  // everyday names
  const paper = p => base(p).replace(/\.\w+$/, "") || "that", tool = ([n, ...a]) => ({ __proto__: null, sort: a.some(x => /^-.*n/.test(x)) ? "the sorter (by number)" : "the sorter", uniq: "the counter", head: "the cutter", grep: "the finder", wc: "the tally", cat: "the reader" })[n] || (base(n) === "ring" ? "the bell" : `the "${base(n)}"`);
  const inRoom = p => (p === "/" ? "at " : "in ") + ROOM[p];
  const plain = v => ROOM[v] || ROOM["/" + v] || (v === "ring" ? "the bell" : v.replace(/\.txt$/, ""));
  // the way to a paper, as you say it: the sentences speak of it, so the words have to show it
  const wayTo = p => { const top = p[0] === "/", L = p.split("/").filter(x => x && x !== ".").slice(0, -1).map(x => x === ".." ? "one room back" : (ROOM["/" + x] || x).replace("the ", "")); return top || L.length ? ` The way from ${top ? "the entrance" : "here"}: ${L.join(", then ") || "right there"}.` : ""; };
  const tell = (s, line) => {
    const P = line.match(/^PATH=(.*)$/); if (P) return `From now on, look for machines in ${and(paths(s, P[1]).map(d => ROOM[d] || d)) || "no room at all"}.`;
    const { st, op, to } = split(line), [n, ...a] = st[0], fs = a.filter(x => x[0] !== "-").slice(n === "grep" ? 1 : 0), f = fs[fs.length - 1], call = p => paper(p) === "orders" ? "the orders" : `the paper "${paper(p)}"`, thru = st.slice(1).map(tool), w = (thru.length ? ` Put it through ${and(thru)}.` : "") + (op ? ` Write it on "${paper(to)}"${op === ">>" ? ", below what's there" : ""}.${wayTo(to)}` : "");
    if (n === "cd") { const p = a[0] || "/", L = p.split("/").filter(x => x && x !== ".").map(x => x === ".." ? "one room back" : `to ${ROOM["/" + x] || `"${x}"`}`); return !L.length ? (p[0] === "/" ? "Go to the entrance." : "Stay where you are.") : `${p[0] === "/" ? "From the entrance, go" : "Go"} ${L.join(", then ")}.`; }
    if (n === "pwd") return "Where are you?" + w; if (n === "echo") return `Say: ${a.join(" ")}.` + w; if (n === "rm") return `Throw away ${base(f || "") === "ring" ? "the bell" : `"${paper(f || "")}"`}.${wayTo(f || "")}`;
    const L = (n === "cat" || n === "ls" ? st.slice(1) : st).map(tool), what = n === "ls" ? `the names of what's ${f ? (isDir(norm(s.cwd, f)) ? inRoom(norm(s.cwd, f)) : `in "${f}"`) : "here"}` : f ? and(fs.map(call)) : "";
    // the same way for reading and writing is said only once
    const R = n === "ls" ? [] : [...new Set(fs.map(wayTo))], W = op ? wayTo(to) : "", once = W && R.length === 1 && R[0] === W;
    const ww = (once ? "" : R.join("")) + (op ? ` Write it on "${paper(to)}"${op === ">>" ? ", below what's there" : ""}.${once && !fs.includes(to) ? W.replace("The way from", "The way to both, from") : W}` : "");
    if (!BIN.includes(n)) return (n.includes("/") ? `Use the ${n.startsWith("./") ? "bell in this room" : `bell in ${ROOM[dirOf(norm(s.cwd, n))] || "that room"}`}.` : `Use ${tool(st[0])}.`) + w;
    return (L.length ? `Put ${what} through ${and(L)}.` : n === "ls" ? `What's ${f ? (isDir(norm(s.cwd, f)) ? inRoom(norm(s.cwd, f)) : `in "${f}"`) : "in this room"}?` : `Read me ${what}.`) + ww;
  };
  const paths = (s, v) => v.replace(/["']/g, "").replace(/\$PATH/g, s.path.join(":")).split(":").filter(Boolean);
  const log = (s, t, v, e) => { s.term.push({ t, v, e, k: s.n++ }); if (s.term.length > 9) s.term.shift(); };
  const groups = L => L.filter((x, i) => !i || L[i - 1].v !== x.v).length, ask = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);

  function exec(s, line, add, seen = 0) {
    s.use = []; s.flow = null; s.bell = null; s.from = s.cwd; s.out = []; s.now = line; s.said = { e: tell(s, line), c: `${s.cwd} $ ${line}` };
    log(s, "cmd", s.said.c, s.said.e);
    const P = line.match(/^PATH=(.*)$/);
    if (P) {
      s.path = paths(s, P[1]); log(s, "ok", null, "(changes the list and says nothing)");
      return add(null, s, `Sam has a new list now. ${s.path.length ? "Sam checks these rooms in order and takes the first machine with the right name." : "There's no room on it, so Sam won't find any machine."}`, `<code>PATH</code> is now ${C(s.path.join(":"))}. The shell checks these folders from left to right. A Python virtual environment works the same way: activating it puts its folder first.`);
    }
    const { st, op, to } = split(line); let cur = null, bad = false;
    const T = op ? norm(s.cwd, to) : "";
    const fail = (c, e) => { bad = true; log(s, "err", c, e); return { c, e }; };
    if (op) {
      const why = isDir(T) ? "Is a directory" : !isDir(dirOf(T)) ? "No such file or directory" : dirOf(T) === "/bin" ? "Permission denied" : "";
      if (why) { fail(`${to}: ${why}`, "I can't write there."); return add(null, s, "Sam can't write there. The paper is made ready first, so no machine even starts.", `The shell opens the file behind ${C(op)} before it starts ${st.length > 1 ? "the last program" : "the program"}. That failed, so ${st.length > 1 ? "the last program" : "it"} never ran.`); }
      s.was = s.disk[T] ? s.disk[T].slice() : null; if (op === ">" || !s.disk[T]) s.disk[T] = [];
    }
    for (let i = 0; i < st.length; i++) {
      const [n, ...a] = st[i], o = a.filter(x => x[0] === "-").join(""), F = a.filter(x => x[0] !== "-"), last = i === st.length - 1, end = last && !op, show = i >= seen;
      const word = n === "grep" ? F.shift() : "", say = (e, c, q) => { if (end) print(); if (show) add(null, s, e, c, q); }, keyed = L => L.map((v, k) => ({ v, k }));
      const print = () => { s.out = cur.map(x => x.v); if (!bad && cur.length && n !== "rm" && BIN.includes(st[0][0])) s.last = line; if (cur.length) { if (n === "ls") log(s, "out", cur.map(x => x.v).join("  "), "Here: " + cur.map(x => plain(x.v)).join(", ") + "."); else { cur.slice(0, 6).forEach((x, j) => log(s, "out", x.v, j ? null : cur.map(y => plain(y.v)).join(", ") + (/[.!?]$/.test(cur[cur.length - 1].v) ? "" : "."))); if (cur.length > 6) log(s, "out", `… ${cur.length} lines in all`); } } else if (!bad) log(s, "ok", null, "(nothing comes out)"); };
      // cd, pwd and echo are part of the shell itself
      if (n === "cd") {
        const p = a[0] || "/", d = norm(s.cwd, p); cur = [];
        if (!isDir(d)) { fail(`cd: ${p}: ${d in s.disk ? "Not a directory" : "No such file or directory"}`, "There's no such room from here."); say(`Sam looks for "${p}" starting from ${ROOM[s.cwd]}, and finds no such room. So Sam stays.`, `${C(p)} is looked up from ${C(s.cwd)}, and there's no such folder. The current folder stays the same.`); continue; }
        if (d !== s.cwd) s.last = null; s.cwd = d; if (!op && last) log(s, "ok", null, "(goes there and says nothing)"); if (show) add(null, s, p === "/" ? "The entrance is where every way begins. From here, you name a room to go into it." : p[0] === "/" ? `You gave the way from the entrance. That works from any room.` : p.startsWith("..") ? `"One room back" depends on where Sam stands. Here it leads to ${p === ".." ? "the entrance" : `the entrance, and from there to ${ROOM[d]}`}.` : `Sam goes ${d === "/" ? "to the entrance" : `to ${ROOM[d]}`}. From now on, "orders" means a paper called orders <b>in this room</b>.`,
          p === "/" ? "<code>/</code> is the root: the one folder that all the others are in." + (a[0] ? "" : " On a real computer, <code>cd</code> alone goes to your home folder.") : p[0] === "/" ? `${C(p)} starts with a slash, so it counts from the root. An absolute path works from any folder.` : p.startsWith("..") ? `<code>..</code> is the parent folder, so the same words lead somewhere else from another folder. That's a relative path.` : `${C(p)} is a relative path: it started at ${C(s.from)}. Now every file name without a slash at the front is looked up in ${C(d)}.`); s.use = [];
        continue;
      }
      if (n === "pwd" || n === "echo") { cur = keyed([n === "pwd" ? s.cwd : a.join(" ").replace(/\$PATH/g, s.path.join(":"))]); s.flow = { L: cur, n }; say(n === "pwd" ? "Sam says which room this is. Everything you say next starts from there." : "Sam says it back. That's useful when the words go onto a paper instead.", n === "pwd" ? "<code>pwd</code> prints the current folder: the place where relative paths start." : "<code>echo</code> prints its words. With <code>&gt;</code> behind it, they go into a file."); continue; }
      // where is the program? A name with a slash is a place; a bare name is looked up in the folders of PATH
      const here = norm(s.cwd, n), hit = n.includes("/") ? here : s.path.map(d => (d === "/" ? "" : d) + "/" + n).find(p => (dirOf(p) === "/bin" && BIN.includes(base(p))) || (p in s.disk && isProg(p)));
      const real = hit && ((dirOf(hit) === "/bin" && BIN.includes(base(hit))) || hit in s.disk), able = real && (dirOf(hit) === "/bin" || isProg(hit)), rooms = and(s.path.map(d => ROOM[d] || d)) || "no room at all";
      if (!able) {
        cur = []; s.flow = { L: cur, n };
        const near = !n.includes("/") && isProg(here) && here in s.disk, q = near && ask(s, "path", { q: { e: `The bell stands right here, next to Sam. Sam's list of rooms with machines says: ${rooms}. What happens?`, c: `The file ${C(n)} is in this very folder, and PATH is ${C(s.path.join(":"))}. What happens?` }, opts: [{ e: "The bell rings", c: "It runs" }, { e: "Sam says there's no bell", c: "The shell says it can't find it" }, { e: "Both bells ring", c: "Every program with that name runs" }], a: 1, why: { e: "Sam only looks in the rooms on the list. This room isn't on it.", c: "With a bare name, the shell looks for a program only in the folders of PATH. The current folder isn't one of them." } });
        fail(n.includes("/") ? `${n}: ${real ? "Permission denied" : isDir(here) ? "Is a directory" : "No such file or directory"}` : `${n}: command not found`, n.includes("/") ? "I can't use that as a machine." : `No such machine in ${rooms}.`);
        if (show) add(null, s, n.includes("/") ? "Sam goes straight to the place you named, but there's no machine that can be used." : near ? `Sam goes by the list only. That's safer: a stranger could leave a false bell here. Say "the bell in this room", and it works.` : `Sam looked in ${rooms}. ${s.path.includes("/bin") ? "No machine there has that name: it's written wrong, or it stands in another room." : "The tool room isn't on the list any more, so even the simplest machine is gone."}`,
          n.includes("/") ? `${C(n)} is a path, so the shell went straight there. It found nothing it may run.` : near ? `The shell never searches the current folder by itself, only the folders in <code>PATH</code>. So a stranger's file in this folder can't pass for a command. ${C("./" + n)} says exactly which one you mean.` : `None of the folders in <code>PATH</code> has a program called ${C(n)}. ${s.path.includes("/bin") ? "It's misspelled, not installed, or in a folder that isn't on this list." : "Without <code>/bin</code> in it, not even <code>ls</code> is found."}`, q); continue;
      }
      s.use = s.use.concat(hit);
      if (dirOf(hit) !== "/bin") {
        cur = keyed([s.disk[hit][0].replace(/^echo /, "")]); s.flow = { L: cur, n }; s.bell = hit; const two = !n.includes("/") && new Set(s.path.filter(d => d + "/" + n in s.disk)).size > 1;
        const q = two ? ask(s, "two", { q: { e: `There are two bells, and Sam's list says: ${rooms}. Which one rings?`, c: `Two folders in PATH have a ${C(n)}. PATH is ${C(s.path.join(":"))}. Which one runs?` }, opts: [{ e: "The kitchen bell", c: "/kitchen/ring" }, { e: "The office bell", c: "/office/ring" }, { e: "Both, one after the other", c: "Both, one after the other" }], a: dirOf(hit) === "/kitchen" ? 0 : 1, why: { e: "Sam stops at the first room on the list that has one.", c: "The shell stops at the first match, from left to right." } }) : null;
        say(n.includes("/") ? "You said which room, so Sam doesn't need the list. The bell rings." : `The list leads Sam to ${ROOM[dirOf(hit)]}, wherever Sam stands now. ${two ? "The other bell isn't even looked at." : "Only the name was needed."}`, n.includes("/") ? `${C(n)} has a slash, so it's a path. The shell goes straight to the file and doesn't look at <code>PATH</code>.` : `Found at ${C(hit)}, in the first folder of <code>PATH</code> that has one. ${two ? "That's how a virtual environment's <code>python</code> wins over the system's." : "It works from every folder now."}`, q); continue;
      }
      if (n === "rm") { const p = norm(s.cwd, F[0]); cur = []; s.flow = { L: cur, n }; const no = isDir(p) ? "Is a directory" : !(p in s.disk) ? (dirOf(p) === "/bin" && BIN.includes(base(p)) ? "Permission denied" : "No such file or directory") : ""; if (no) fail(`rm: ${F[0]}: ${no}`, "I can't throw that away."); else { delete s.disk[p]; if (end) log(s, "ok", null, "(throws it away and says nothing)"); } if (show) add(null, s, no ? "Sam can't throw that away, so everything stays as it was." : "It's gone at once. There's no waste bin to take it out of again.", no ? `${C("rm")} stopped with an error and removed nothing.` : `${C("rm")} deletes at once. There's no trash folder here, so look twice before you press Enter.`); continue; }
      let from = null, err = null, self = null, miss = "";
      if (n === "ls") { const p = norm(s.cwd, F[0] || "."); if (!isDir(p)) err = fail(`ls: ${F[0]}: No such file or directory`, "There's no such room."); cur = keyed(err ? [] : p === "/" ? ["bin", "kitchen", "office", ...Object.keys(s.disk).filter(f => dirOf(f) === "/").map(base)].sort() : p === "/bin" ? BIN : Object.keys(s.disk).filter(f => dirOf(f) === p).map(base).sort()); s.flow = { L: cur, n };
        say(err ? "Sam looks from here and finds no such room." : `Sam names what's ${F[0] ? inRoom(p) : "in this room"}, and nothing from the other rooms.`, err ? `${C(F[0])} is looked up from ${C(s.cwd)}. There's no such folder.` : `<code>ls</code> lists ${F[0] ? "the folder you name" : `the current folder, ${C(s.cwd)}`}. It changes nothing, so use it as often as you like.`); continue; }
      if (F.length) { from = []; for (const f of F) { const p = norm(s.cwd, f); if ((n === "cat" || n === "grep") && last && op === ">>" && p === T && s.disk[p].length) miss = f, self = err = fail(`${n}: ${f}: input file is ${n === "cat" ? "output file" : "also the output"}`, "I can't add a paper to itself."); else if (p in s.disk) from.push(...s.disk[p]); else miss = f, err = fail(`${n}: ${f}: ${isDir(p) ? "Is a directory" : box(p) ? "a program, not a text" : "No such file or directory"}`, isDir(p) ? "That's a room. I can't read a room." : box(p) ? "That's a machine, not a paper." : `There's no paper called "${paper(f)}" there.`); } cur = keyed(from); s.use = s.use.concat(F.map(f => norm(s.cwd, f))); }
      const inn = cur, f0 = F[0] || "", clash = op === ">" && F.some(f => norm(s.cwd, f) === T), emptied = n => st.length > 1 ? `${C("> " + to)} emptied the file before ${C(n)} could read it. In a pipe that's a matter of luck, so never write into the file you're reading.` : `${C("> " + to)} emptied the file before ${C(n)} started. So never write into the file you're reading.`;
      if (err) { const same = "/" + miss in s.disk && s.seen.includes(miss), q = same ? ask(s, "rel", { q: { e: "Exactly the same words as before, but now Sam stands in another room. Does Sam find the paper?", c: `${C("cat " + miss)} worked before. Does it work from ${C(s.cwd)}?` }, opts: [{ e: "Yes, it's the same paper", c: "Yes, the file is still there" }, { e: "No, not from here", c: "No, not from this folder" }], a: 1, why: { e: "Sam starts from this room, and this room has no kitchen inside.", c: `Without a slash at the front, the shell looks for ${norm(s.cwd, miss)}. There's no such file.` } }) : null;
        if (self) { s.flow = { L: cur, n }; say(`Sam would read each new line and write it down again, without end. So ${tool(st[i])} refuses.`, `${C(n)} would read its own new lines without end. It sees that both are the same file, and refuses.`); continue; }
        const m = norm(s.cwd, miss), odd = isDir(m) || box(m); s.flow = { L: cur, n }; say(odd ? `Only papers have words on them that Sam can read. "${paper(miss)}" is a ${isDir(m) ? "room" : "machine"}.` : "Sam looks for that paper from where Sam stands, and it isn't there. Say which room it's in, or go there first.", odd ? `${C(miss)} is a ${isDir(m) ? "folder" : "program"}, and ${C(n)} needs a text file.` : `${C(miss)} is looked up from ${C(s.cwd)}. ${op ? "The error still goes to the screen, not into the file: errors have their own stream, stderr." : `That would be ${C(norm(s.cwd, miss))}, and there's no such file.`}`, q); continue; }
      if (F.length && n !== "cat" && show) { s.flow = { L: cur, n: f0, file: true }; add(null, s, clash ? `The paper is empty! Sam made it ready for writing <b>before</b> the machine could read it.` : n === "uniq" ? "The slips go into the counter in the order they were written. It joins equal slips only when they <b>touch</b>." : `The slips from "${paper(f0)}" go into ${tool(st[i])}. The paper itself stays as it is.`, clash ? emptied(n) : n === "uniq" ? `${C(("uniq " + o).trim())} reads the file line by line. It only compares each line with the one just before it.` : `${C(n)} opens ${C(f0)} and reads its lines. The file itself isn't changed.`); }
      const num = v => +(/^\d+/.exec(v) || [0])[0], cmp = (x, y) => (/n/.test(o) ? num(x.v) - num(y.v) : 0) || (x.v < y.v ? -1 : x.v > y.v ? 1 : 0);
      let e = "", c = "", q = null;
      if (n === "sort") { const twice = new Set(inn.map(x => x.v.replace(/^\d+ /, ""))).size < inn.length, big = /r/.test(o) ? "first" : "last"; cur = inn.slice().sort((x, y) => /r/.test(o) ? cmp(y, x) : cmp(x, y)); [e, c] = /n/.test(o) && !inn.some(x => /^\d/.test(x.v)) ? ["There's no number on these slips yet, so only the letters decide. Put them through the counter first.", "<code>-n</code> finds no numbers in these lines and takes each one as 0, so the letters decide. Count them first, with <code>sort | uniq -c</code>."] : /n/.test(o) && twice ? [`The biggest number is ${big} now. But the same dish is on several slips, so no slip has its whole count. Sort first, then count.`, `The biggest number is ${big} now. But the same dish is on several lines, so no line has its whole count. Put <code>sort</code> before <code>uniq -c</code>.`] : /n/.test(o) ? [`Now the slips are ordered by their number, ${/r/.test(o) ? "biggest first. The answer stands at the front" : "smallest first. The answer stands at the end"}.`, `<code>-n</code> compares numbers, not letters${/r/.test(o) ? ", and <code>-r</code> turns the order round. The biggest count comes first" : ""}.`] : ["The sorter puts equal slips next to each other. It has no idea what comes after it: slips in, slips out.", `<code>sort</code> makes equal lines neighbours. It reads lines and writes lines, and doesn't know who gets them.`]; }
      if (n === "sort" && /n/.test(o) && !/^-.*n.*n/.test(o) && inn.length > 2 && inn.every(x => /^\d+ /.test(x.v)) && new Set(inn.map(x => num(x.v))).size === inn.length && new Set(inn.map(x => x.v.replace(/^\d+ /, ""))).size === inn.length) { const O = inn.slice(0, 3).map(x => x.v); if (O.includes(cur[0].v)) q = ask(s, "front", { q: { e: `The sorter gets ${and(inn.map(x => `"${x.v}"`))}, and puts the ${/r/.test(o) ? "biggest" : "smallest"} number first. Which slip stands at the front?`, c: `These lines come in: ${inn.map(x => x.v).join(", ")}. Which one comes out first of sort ${o}?` }, opts: O.map(v => ({ e: v, c: v })), a: O.indexOf(cur[0].v), why: { e: `It compares the numbers, and ${num(cur[0].v)} is the ${/r/.test(o) ? "biggest" : "smallest"}.`, c: `-n compares the numbers${/r/.test(o) ? ", and -r puts the biggest first" : ", and the smallest comes first"}.` } }); }
      if (n === "uniq") { const g = groups(inn), kinds = new Set(inn.map(x => x.v)).size, N = []; inn.forEach((x, j) => { if (j && inn[j - 1].v === x.v) N[N.length - 1].c++; else N.push({ v: x.v, k: x.k, c: 1 }); }); cur = N.map(x => ({ v: o ? x.c + " " + x.v : x.v, k: x.k }));
        const O = [...new Set([kinds, g, inn.length])]; if (O.length === 3) q = ask(s, "uniq", { q: { e: "How many slips come out of the counter?", c: "How many lines come out of uniq?" }, opts: O.map(x => ({ e: `${x}`, c: `${x}` })), a: 1, why: { e: `${kinds} would be one for each dish. But some equal slips don't touch, so they are counted separately.`, c: `There are ${kinds} different lines, but uniq only joins neighbours. That's why sort comes first.` } });
        else if (g === kinds && kinds > 1 && kinds < inn.length && !inn.some(x => /^\d/.test(x.v))) q = ask(s, "side", { q: { e: `${inn.length} slips go into the counter, and equal ones lie side by side now. How many come out?`, c: `${inn.length} lines go into uniq, and equal ones are neighbours now. How many come out?` }, opts: [inn.length, kinds, 1].map(x => ({ e: `${x}`, c: `${x}` })), a: 1, why: { e: `The counter joins equal slips that touch. So each of the ${kinds} dishes gets one slip.`, c: `uniq joins equal neighbours. So each of the ${kinds} dishes gets one line.` } });
        const counted = inn.some(x => /^\d+ /.test(x.v)); [e, c] = inn.length === 1 ? ["Only one slip came in, so there was nothing to join.", "Only one line came in, so there was nothing to join."] : counted ? (o ? ["These slips had a number already, so the counter counted numbered slips, not orders. Count once, right after sorting.", "These lines had a count already, so <code>uniq -c</code> counted the counted lines, not the orders. Use it once, right after <code>sort</code>."] : ["These slips have numbers, so only slips with the same dish <b>and</b> the same number count as equal.", "<code>uniq</code> compares whole lines, so only lines with the same count and the same text are equal."]) : g > kinds ? ["The same dish comes out more than once, so this answer is useless. Equal slips have to lie side by side first.", `<code>uniq</code> only looks at neighbours, so the same dish has several lines. Put <code>sort</code> before it.`] : ["Equal slips were side by side, so now there's one slip for each dish, with its number.", "The lines were sorted, so every dish is one block and gets one line. That's why the pair <code>sort | uniq -c</code> is so common."]; if (!o) { e = e.replace(", with its number", ""); c = c.replace("uniq -c", "uniq"); } }
      if (n === "head") { cur = inn.slice(0, o ? +o.slice(1) : 10); e = `The cutter keeps only the first ${cur.length === 1 ? "slip" : cur.length + " slips"}. What came before decided which ${cur.length === 1 ? "one that is" : "ones those are"}.`; c = `${C(("head " + o).trim())} keeps the first ${cur.length === 1 ? "line" : cur.length + " lines"} and drops the rest. That's only the "top" if the lines were sorted before.`; }
      if (n === "grep") { cur = inn.filter(x => x.v.includes(word)); e = `Only slips with "${word}" on them come through.`; c = `${C("grep " + word)} lets a line through when it contains that text.`; }
      if (n === "wc") { cur = [{ v: `${inn.length}${F.length ? " " + f0 : ""}`, k: "wc" }]; e = "The tally counts the slips and hands on one number."; c = "<code>wc -l</code> counts lines. Whatever comes in, one line goes out."; }
      if (n === "cat") { s.seen.push(f0); const away = last && f0.includes("/"); e = away ? (f0[0] === "/" ? "You said the way from the entrance. These words lead to the same paper from any room." : `You said the way from where Sam stands, ${ROOM[s.cwd]}. From another room, the same words would lead somewhere else.`) : from && from.length ? `Sam reads "${paper(f0)}" aloud. The paper itself doesn't change.` : "There's nothing on it, so there's nothing to read."; c = away ? (f0[0] === "/" ? `${C(f0)} is an absolute path: it starts at the root, so it works from every folder.` : `${C(f0)} is a relative path: it starts at the current folder, ${C(s.cwd)}.`) : from && !from.length ? "The file is empty, so there's no output." : last ? "<code>cat</code> prints the file, and the output goes to the screen because nothing else was asked for." : "<code>cat</code> prints the file, but <code>|</code> sends the lines to the next program instead of the screen."; if (!F.length) c = "Without a file, <code>cat</code> passes on what comes in."; if (clash && !inn.length) { e = "The paper is empty! Sam made it ready for writing <b>before</b> reading it."; c = emptied(n); } }
      if (!inn.length && n !== "cat" && n !== "wc") { e = "Nothing came in, so nothing goes out."; c = `${C(n)} got no lines, so it prints none.`; }
      s.flow = { L: cur, n: st[i].filter(x => !F.includes(x)).join(" ") }; say(e, c, q);
    }
    if (op) {
      if (!bad || cur.length) log(s, "ok", null, "(writes it down and says nothing)"); s.disk[T] = s.disk[T].concat(cur.map(x => x.v)); s.new = T; s.use = [T];
      const q = cur.length ? ask(s, "redir", { q: { e: "The last machine is done. What does Sam read out to you now?", c: "The last program has printed its lines. What do you see on the screen?" }, opts: [{ e: "All the slips", c: "All the lines" }, { e: "The name of the paper", c: "The name of the file" }, { e: "Nothing", c: "Nothing" }], a: 2, why: { e: "You asked for it on paper, so it goes there instead of to your ear.", c: "> sends the output into the file instead of the screen. Silence means it worked." } }) : null;
      add(null, s, !cur.length && !(op === ">" && s.was && s.was.length) ? (op === ">>" ? `Nothing came out, so nothing new stands on "${paper(to)}".` : `There's a paper "${paper(to)}" now, but it's empty. It was made ready first, and then nothing came out to write on it.`) : op === ">>" ? "The new slips are added below what was there. Nothing is lost." : s.was && s.was.length ? `What was on "${paper(to)}" before is gone. This way of writing always starts with an empty paper, and Sam doesn't ask.` : `It's written on "${paper(to)}" ${inRoom(dirOf(T))}. No news is good news: Sam only speaks up when something goes wrong.`,
        !cur.length && !(op === ">" && s.was && s.was.length) ? (op === ">>" ? `There was no output, so ${C(">>")} added nothing to ${C(T)}.` : `${C(T)} exists now, but it's empty. The shell creates the file before the program runs, and there was no output to put in it.`) : op === ">>" ? `${C(">>")} adds to the end of ${C(T)}. One <code>&gt;</code> would have replaced what was in it.` : s.was && s.was.length ? `${C(">")} replaced the old content of ${C(T)} without asking. Use ${C(">>")} to add to the end.` : `${C("> " + to)} creates ${C(T)} and sends the output there. ${to.includes("/") ? "The path says where it goes." : "A name without a folder means the current folder."}`, q);
    }
  }
  const out = s => ({ cwd: s.cwd, path: s.path, disk: s.disk, out: s.out });
  PLAY({
    id: "swe.cli",
    name: { e: "Guide someone through a building by phone", c: "A terminal you can't break" },
    aim: { e: "See how a few small machines in the right order answer a question that none of them could alone.", c: "Work out what each program in a pipe prints, and put them in the right order." },
    link: { e: "Sam is the shell, which does what you type. The rooms are folders, the papers are files, the machines are programs. Slips that go from one machine into the next are a pipe.", c: "The sign <code>|</code>, a pipe, hands the lines of one program to the next. So small programs with one job each, in the right order, answer a big question." },
    story: inp => about(inp) === "list" ? { e: "Sam is in the school, and you are on the phone. Two rooms have a bell. Which one rings when you only say \"the bell\"?", c: "Two folders hold a program called <code>ring</code>. Which one runs when you type only its name?" }
      : about(inp) === "where" ? { e: "You guide Sam by phone. The lunch orders lie on a paper in the school kitchen. Does Sam find it from every room?", c: "The lunch orders are in the file <code>/kitchen/orders.txt</code>. Does the same path lead to it from every folder?" }
      : about(inp) === "paper" ? { e: "You guide Sam by phone. The lunch orders lie on a paper in the school kitchen. What if Sam writes on that same paper?", c: "<code>orders.txt</code> holds the lunch orders. What happens when a command writes into a file that has something in it?" }
      : { e: "How often was each lunch ordered? By phone, you tell Sam where the order slips are and which machines to put them through.", c: "How often was each dish ordered? A pretend computer with real rules: folders, files, programs, pipes and <code>PATH</code>." },
    task: inp => ({
      pipe: { e: "Find out what each machine does to the slips, and which order brings the answer.", c: "Find out what each program does to the lines, and which order brings the answer." },
      list: { e: "Find out which bell rings, and why Sam takes that one.", c: "Find out which ring runs, and why the shell takes that one." },
      where: { e: "Find out from which room Sam finds the paper, and from which one not.", c: "Find out from which folder the path leads to the file, and from which one not." },
      paper: { e: "Find out what is left on the paper, and when it gets empty.", c: "Find out what is left in the file, and when it gets empty." },
    })[about(inp)],
    press: { e: "Press a room to send Sam there. Press a paper to hear it, or a bell to ring it.", c: "Press a folder to go there (cd), a file to print it (cat), or ring to run it." },
    watch: inp => ({
      pipe: { e: "The slips. What does each machine change about them before the next one gets them?", c: "The lines. What does each program change before the next one gets them?" },
      list: { e: "The rooms on Sam's list, 1st, 2nd and so on. Where does Sam's search end?", c: "The folders in PATH, 1st, 2nd and so on. Where does the search end?" },
      where: { e: "The room where Sam stands each time you name a paper.", c: "The current folder each time a command names a file." },
      paper: { e: "How many slips the machine still finds on the paper when it starts.", c: "How many lines the program still finds in the file when it starts." },
    })[about(inp)],
    got: inp => ({
      pipe: { e: "Each machine does one small job: slips in, slips out. Put in the right order, a few of them answer a question that none of them could answer alone.", c: "Each program does one small job: it reads lines and prints lines. <code>|</code> hands the output of one to the next, so a few small programs in the right order answer a big question." },
      list: { e: "Sam looks for a machine only in the rooms on the list, in that order, and takes the first one with the right name. The room where Sam stands only counts if it is on the list.", c: "A program's bare name is looked up in the folders of <code>PATH</code>, from left to right, and the first match runs. The current folder is only searched if it is one of them." },
      where: { e: "The name of a paper is looked for from where Sam stands. So the same words can lead to it in one room and to nothing in another. The whole way from the entrance works everywhere.", c: "A relative path starts at the current folder, so the same words can work in one folder and fail in another. An absolute path starts at <code>/</code> and works from everywhere." },
      paper: { e: "\"Write it on\" begins with an empty paper, before any machine starts. So never write on the paper you are reading. \"Below what's there\" keeps the old lines.", c: "<code>&gt;</code> empties the file before the program starts, so never write into the file you are reading. <code>&gt;&gt;</code> adds at the end and keeps what was there." },
    })[about(inp)],
    quiz: inp => ({
      pipe: { q: { e: "200 name cards lie in a mess. You want the three names that come first in the alphabet. What do you tell Sam?", c: "<code>names.txt</code> holds 200 names in no order. Which line prints the three that come first in the alphabet?" },
        opts: [{ e: "Take the top three cards, then sort them", c: "head -3 names.txt | sort" }, { e: "Sort the cards, then take the top three", c: "sort names.txt | head -3" }, { e: "Either way, the same three come out", c: "Both print the same three names" }], a: 1,
        why: { e: "A machine only gets what the one before it hands on. If you take three cards first, the sorter never sees the other 197. You get three names in order, but most likely the wrong three.", c: "A program only gets what the one before it prints. With <code>head</code> first, <code>sort</code> never sees the other 197 names: three names in order, but most likely the wrong three." } },
      list: { q: { e: "Sam gets a new list with only the kitchen on it. The sorter stands in the tool room. You say: \"Use the sorter.\" What happens?", c: "You type <code>PATH=/kitchen</code> and then <code>sort orders.txt</code>. The program is <code>/bin/sort</code>. What happens?" },
        opts: [{ e: "Sam says there is no sorter", c: "The shell says: command not found" }, { e: "Sam goes to the tool room, as always", c: "It runs, because sort is always there" }, { e: "Sam puts the tool room back on the list", c: "The shell adds /bin to PATH again" }], a: 0,
        why: { e: "The list is all that Sam goes by. The sorter is still there, but nobody looks in the tool room any more. So add a room to the old list, don't write a new one.", c: "The shell only looks in the folders of <code>PATH</code>, and <code>/bin</code> isn't one of them any more. So add to the old value: <code>PATH=$PATH:/kitchen</code>." } },
      where: { q: { e: "You leave Sam a note for tomorrow: \"Read me the orders.\" You don't know in which room Sam will be then. How do you say where the paper is?", c: "The file <code>orders.txt</code> lies in <code>/kitchen</code>. A script has to print it, whatever folder it is started from. Which line works?" },
        opts: [{ e: "Only its name: orders", c: "cat orders.txt" }, { e: "The way from the room where Sam is today", c: "cat kitchen/orders.txt" }, { e: "The way from the entrance", c: "cat /kitchen/orders.txt" }], a: 2,
        why: { e: "The entrance never moves, so the way from there is right in every room. The other two are only right if Sam happens to stand in the right place.", c: "Only a path with a slash at the front starts at the root, so it means the same file from every folder. The other two depend on the current folder." } },
      paper: { q: { e: "Every evening you tell Sam: \"Count the orders. Write it on the paper called count.\" What is on that paper after a week?", c: "Every evening, a script runs <code>wc -l orders.txt &gt; count.txt</code>. What is in <code>count.txt</code> after a week?" },
        opts: [{ e: "Seven numbers, one below the other", c: "Seven lines" }, { e: "Only the last number", c: "One line, from the last evening" }, { e: "All seven numbers added up", c: "One line with the sum of the week" }], a: 1,
        why: { e: "\"Write it on\" starts with an empty paper every time, so only the newest number is left. To keep them all, say: below what's there.", c: "<code>&gt;</code> empties the file each time, so only the newest line is left. <code>&gt;&gt;</code> would add a line every evening." } },
    })[about(inp)],
    second: ["Terminal", "code"],
    start: { cmds: FIRST },
    turn: { inp: { cmds: "cd kitchen; sort orders.txt | uniq -c | sort -n > rare.txt; cat rare.txt" }, e: "Which lunch was ordered least often? The same machines, but the last one works the other way round.", c: "Which dish was ordered least often? The same programs, but the last one sorts the other way round." },
    inputs: [{ k: "cmds", n: "Type", t: "text", max: 200 }],
    check({ cmds: t }) {
      const L = cmds(t); if (!L.length) return "Type at least one command, like: ls"; if (L.length > 10) return "At most 10 commands at once, please.";
      for (const l of L) {
        if (/^PATH=/.test(l)) { if (/^PATH=(\$PATH|\/[\w/]*)(:(\$PATH|\/[\w/]*))*$/.test(l)) continue; return "PATH needs folders with : between them, like PATH=$PATH:/kitchen"; } const bad = l.replace(/\$PATH/g, "").match(/&&|\|\||[$&*?~`(){}\[\]\\=<#]|\d>/); if (bad) return `This small terminal doesn't know ${bad[0]} yet. It knows ; | > >> and $PATH.`;
        if (l.replace(/"[^"]*"|'[^']*'/g, "").match(/["']/)) return "A quote mark is open. Close it, and keep ; | and > outside the quotes.";
        const { st, op, to } = split(l); if (/"[^"]*[|>][^"]*"|'[^']*[|>][^']*'/.test(l)) return "This small terminal can't read | or > between quotes. Leave them out there."; if (/'[^']*\$/.test(l)) return "Between single quotes, $PATH stays as it is. Use double quotes or none."; if (/>/.test(st.flat().join(" "))) return "Only one > for each command, and a file name after it, please."; if (op && !/^[\w./-]{1,24}$/.test(to)) return "Use letters, digits, dots and slashes in the file name."; if (op && base(norm("/", to)) === "ring") return "ring is a program. Choose another file name to write into."; if (st.length > 1 && st.some(x => x[0] === "cd")) return "Use cd alone, without a |.";
        for (let i = 0; i < st.length; i++) { const [n, ...a] = st[i]; if (n === undefined) return "There's a | with nothing before or after it."; if (st[i].includes("")) return "Put something between the quotes."; if (OTHER.includes(n)) return `${n} is a real command, but this small terminal only knows: cd, pwd, echo, ${BIN.join(", ")}.`; if (n === "cd" && (a.length > 1 || (a[0] || "")[0] === "-")) return "cd takes one folder, like: cd kitchen"; if (n === "echo" && /^-[neE]+$/.test(a[0])) return "Here, echo knows no options."; if (["cd", "pwd", "echo"].includes(n) || !BIN.includes(n)) continue;
          const o = a.filter(x => x[0] === "-"), F = a.filter(x => x[0] !== "-"); if (o.some(x => !OPT[n] || !OPT[n].test(x)) || o.length > 1) return `Here, ${n} knows ${{ sort: "-r, -n and -rn", uniq: "-c", head: "-1, -2, -3 …", wc: "-l" }[n] || "no options"}.`;
          if (n === "wc" && !o.length) return "Use wc -l, which counts lines."; if (n === "grep" && !F.length) return "grep needs a word to look for."; const f = F.length - (n === "grep" ? 1 : 0); if (n === "rm" && f !== 1) return "rm needs the name of one file."; if (f > 1 && n !== "cat") return `Give ${n} one file at a time here.`; if (!i && !f && !["ls", "rm"].includes(n)) return `${n} without a file would wait for you to type lines. Give it a file.`; }
      }
      return "";
    },
    tries: [
      { n: { e: "The bell in this room", c: "Why ./ring and not ring?" }, inp: { cmds: "cd kitchen; ring; ./ring" } },
      { n: { e: "Two bells, one name", c: "PATH: first match wins" }, inp: { cmds: "PATH=$PATH:/kitchen; ring; PATH=/office:$PATH; ring" } },
      { n: { e: "Two ways to say where", c: "Relative and absolute" }, inp: { cmds: "cat kitchen/orders.txt; cat /kitchen/orders.txt; cd office; cat kitchen/orders.txt; cat /kitchen/orders.txt; cat ../kitchen/orders.txt" } },
      { n: { e: "Lose all the orders", c: "Overwrite what you read" }, inp: { cmds: "cd kitchen; sort orders.txt > orders.txt; cat orders.txt" } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)], pipe = () => ` | ${p(["sort", "uniq -c", "sort -rn", "head -2", "wc -l", "grep s", "uniq", "sort -n"])}`; return { cmds: ["cd " + p(["kitchen", "office", "/kitchen", "lunch"]), ...[1, 2, 3].map(() => p(["ls", "pwd", "cd ..", "cd ../office", "ring", "./ring", "ls /", "PATH=$PATH:/office", "PATH=/kitchen:$PATH", "echo soup >> orders.txt", "rm top.txt", "cat top.txt", "cat orders.txt lost.txt"])), "cat /kitchen/orders.txt" + pipe() + pipe() + p(["", " > top.txt", pipe(), " >> /kitchen/orders.txt", " > /bin/x"]), "sort orders.txt" + pipe()].join("; ") }; },
    hint: { e: "Press a room to send Sam there, and a paper to hear it. Then add machines one by one with the plus buttons. In the box you can type the same things as real commands, with ; between them.", c: "Press a folder to <code>cd</code>, a file to <code>cat</code> it. The <code>|</code> buttons run the last command again with one more program behind it. Or type your own commands, with <code>;</code> between them." },
    run(inp, add) {
      const s = { cwd: "/", path: ["/bin"], disk: PLAYER.copy(DISK), term: [], n: 0, flow: null, use: [], last: null, new: "", out: [], asked: [], seen: [], bell: null };
      add(null, s, "Sam waits at the entrance and never guesses: a room or paper you name is looked for from right here.", "The shell waits at its prompt. The current folder is <code>/</code>, the root: the folder that all the others are in.");
      for (const l of cmds(inp.cmds)) exec(s, l, add);
      if (inp.cmds === FIRST) add(null, s, "Soup was ordered most: 3 times. No machine could find that out alone. But three small ones could, because the slips were sorted before they were counted.", "The answer is soup, 3 times. No program could find that out alone. But three small ones in a pipe could, because <code>sort</code> came before <code>uniq -c</code>.");
      return out(s);
    },
    act(s, k, add) { const old = s.last; exec(s, k, add, old && s.now === old && k !== old && k.startsWith(old) ? split(old).st.length : 0); },
    acts(s, { inp, code }) {
      const first = { pipe: [0, 1, 2], list: [5, 6], where: [5], paper: [5] }[about(inp)];   // the buttons the task speaks of
      const L = s.last, on = (n, e, x) => ({ k: L ? L + x : "x" + x, n: { e, c: x.trim() }, ic: code ? "" : "plus", off: !L || (x[1] === "|" && split(L).st.length > 5) });
      return [on(1, "Sorter", " | sort"), on(2, "Counter", " | uniq -c"), on(3, "Biggest first", " | sort -rn"), on(4, "Only the first", " | head -1"), on(5, "Write it down", " > top.txt"), { k: "ls", n: { e: "What's here?", c: "ls" }, ic: code ? "" : "eye" }, { k: "ring", n: { e: "Use the bell", c: "ring" }, ic: code ? "" : "alarm" }, { k: "PATH=$PATH:/kitchen", n: { e: "Put the kitchen on the list", c: "PATH=…:/kitchen" }, ic: code ? "" : "list", off: s.path.includes("/kitchen") }].map((b, i) => first.includes(i) ? b : { ...b, more: true });
    },
    draw(s, { code }) {
      // three columns, one for each room: the drawing, its name on the right, and what is in it below
      const X = { "/": 128, "/bin": 4, "/kitchen": 124, "/office": 244 }, N = [], E = [], cut = v => v.length > 11 ? v.slice(0, 10) + "…" : v;
      const turn = d => { const i = s.path.indexOf(d); return i < 0 ? "" : s.path.length < 2 ? (code ? "in PATH" : "on the list") : (["1st", "2nd", "3rd"][i] || i + 1 + "th") + (code ? " in PATH" : " on list"); };
      for (const [d, r] of Object.entries(ROOM)) { const root = d === "/", go = d === s.cwd ? { tap: "ls", lbl: code ? "ls" : "What's here?" } : { tap: "cd " + rel(s.cwd, d), lbl: code ? "cd " + rel(s.cwd, d) : "Go to " + r }; N.push({ k: d, x: X[d] + 20, y: root ? 20 : 75, v: code ? (root ? "/" : base(d)) : r.replace("the ", ""), sub: turn(d), pic: code ? "folder" : PICS[d], pw: 40, lab: "right", cls: d === s.cwd ? "on" : "", ...go }); if (!root) E.push({ a: "/", b: d }); }
      let deep = 0; const put = (d, L) => L.forEach((f, i) => { deep = Math.max(deep, i); N.push({ y: 116 + i * 35, x: X[d] + 54, box: true, bw: 104, ...f }); E.push({ a: i ? L[i - 1].k : d, b: f.k }); });
      const used = p => s.use.includes(p) ? "ok" : "";
      put("/bin", [["sort", "sorter"], ["uniq", "counter"]].map(([c, e]) => ({ k: "/bin/" + c, v: code ? c : e, cls: used("/bin/" + c) })).concat({ k: "more", v: code ? "ls, cat, …" : "and more", cls: s.use.some(p => dirOf(p) === "/bin" && !/sort|uniq/.test(p)) ? "ok" : "" }));
      for (const d of ["/kitchen", "/office"]) put(d, Object.keys(s.disk).filter(f => dirOf(f) === d).map(f => { const p = isProg(f), t = (p ? "" : "cat ") + rel(s.cwd, f, p); return { k: f, v: cut(code ? base(f) : p ? "bell" : paper(f)), cls: used(f), tap: t, lbl: code ? t : p ? `Use the bell in ${ROOM[d]}` : `Read ${paper(f)}` }; }));
      const top = Object.keys(s.disk).filter(f => dirOf(f) === "/").slice(-2); top.forEach((f, i) => { const t = "cat " + rel(s.cwd, f); N.push({ k: f, x: i ? 46 : 312, y: 18, box: true, bw: 88, v: cut(code ? base(f) : paper(f)), cls: used(f), tap: t, lbl: code ? t : `Read ${paper(f)}` }); E.push({ a: "/", b: f }); });
      N.push({ k: "me", x: s.cwd === "/" ? 106 : X[s.cwd] + 62, y: s.cwd !== "/" ? 43 : top.length > 1 ? 45 : 20, pic: "person", pw: 30, lab: s.cwd === "/" ? "left" : "right", v: code ? "you" : "Sam", cls: "seen" });
      const T = s.term.filter(x => code ? x.v !== null : x.e), dish = v => { const m = v.match(/^(?:(\d+) )?(soup|pasta|salad)$/); return m && { pic: FOOD[m[2]], v: m[1] || "", sub: m[2] }; };
      const all = s.flow ? s.flow.L : [], F = all.length > 8 ? all.slice(0, 7) : all, draws = F.length < 7 && (F.length < 5 || F.every(x => dish(x.v)));   // many slips: only the words, so that the picture stays on one screen
      return [
        { t: "graph", h: 135 + deep * 35, mw: 470, cap: code ? "PATH=" + s.path.join(":") : "", can: code ? "Press a folder or a file" : "Press a room, a paper or a bell", alt: code ? "Folders with files and programs" : "Rooms with papers and machines", nodes: N, edges: E },
        { t: "cells", cap: s.said ? (code ? s.said.c : "You: " + s.said.e) : code ? s.cwd + " $" : "You haven't said anything yet", items: F.map(x => ({ k: x.k, ...(!code && draws && dish(x.v) || { v: code ? x.v : plain(x.v) }) })).concat(all.length > F.length ? [{ k: "rest", v: `+ ${all.length - F.length} more` }] : []), empty: s.flow ? "nothing" : code ? "no program is running" : "no machine is running" },
        code ? { t: "text", k: "scr", more: true, cap: "The screen", v: T.slice(-6).map(x => x.v).join("\n") || s.cwd + " $" } : { t: "chat", k: "scr", more: true, items: T.slice(-2).map(x => ({ who: x.t === "cmd" ? "You" : "Sam", me: x.t === "cmd", v: x.e, k: x.k, cls: x.t === "err" ? "bad" : "" })) },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Leave a paper in the office with only one line: the dish ordered most, and how often", c: "Get a file into /office with exactly one line: the most ordered dish and its count" }, hint: { e: "Which machine leaves only one slip? And where must Sam stand when it's written down?", c: "Which program leaves only one line? And which folder do you have to be in for <code>&gt;</code>?" }, how: { e: "It stands in the office, but reads the kitchen's paper. It sorts, counts, puts the biggest first and keeps one slip. So the new paper in the office says only \"3 soup\".", c: "It goes to /office and reads the kitchen's file with a path. sort, uniq -c, sort -rn and head -1 leave one line, and &gt; writes it into the current folder." }, ok: x => Object.entries(x.s.disk).some(([p, L]) => dirOf(p) === "/office" && L.length === 1 && L[0] === "3 soup"), by: { acts: ["cd ../office", "cat ../kitchen/orders.txt", "cat ../kitchen/orders.txt | sort", "cat ../kitchen/orders.txt | sort | uniq -c", "cat ../kitchen/orders.txt | sort | uniq -c | sort -rn", "cat ../kitchen/orders.txt | sort | uniq -c | sort -rn | head -1", "cat ../kitchen/orders.txt | sort | uniq -c | sort -rn | head -1 > top.txt"] } },
      { n: { e: "Standing in the office, ring the kitchen's bell by saying only \"the bell\"", c: "In /office, run the kitchen's ring by typing only its name" }, hint: { e: "Sam only looks in the rooms on the list. Which button changes the list?", c: "The shell only looks in the folders of <code>PATH</code>. Which button changes it?" }, how: { e: "It puts the kitchen on the list before Sam goes to the office. Now Sam finds the kitchen's bell by its name, wherever Sam stands.", c: "It adds /kitchen to PATH and then goes to /office. Now the shell finds /kitchen/ring by its name from every folder." }, ok: x => x.s.cwd === "/office" && x.s.bell === "/kitchen/ring" && x.s.term.some(t => t.v === "/office $ ring"), by: { acts: ["PATH=$PATH:/kitchen", "cd ../office", "ring"] } },
      { n: { e: "Find out how many different dishes there are, as one single number (type it)", c: "Print how many different dishes there are, as one number" }, hint: { e: "Get one slip for each dish: type sort, then uniq. The tally that counts slips is wc -l.", c: "First get one line for each dish. Then let a program count the lines." }, how: { e: "It sorts the orders, joins equal slips and lets the tally count what is left. That's 3 slips, one for each dish.", c: "It sorts the orders, so uniq leaves one line for each dish. wc -l counts these lines: 3." }, ok: x => x.end && x.s.out.length === 1 && x.s.out[0] === "3" && x.s.term.some(t => /uniq.*\| wc -l$/.test(t.v || "")), by: { inp: { cmds: "sort /kitchen/orders.txt | uniq | wc -l" } } },
    ],
    think: ["Ask first: <b>where am I?</b> A short name starts from the current folder. A path with a slash at the front starts from the root.", "Build a long command <b>one program at a time</b>. Look at what comes out, then add the next one.", "\"Command not found\" is a question of place: which folders are in <code>PATH</code>, and is the program in one of them?", "<code>&gt;</code> replaces, <code>&gt;&gt;</code> adds. Think before you write into a file that already exists."],
    life: ["Finding the most common error in a huge log file: the same <code>sort | uniq -c | sort -rn | head</code>.", "Python projects usually get their own virtual environment. Activating it puts the environment's own folder of programs first in <code>PATH</code>.", "Test and release scripts are the same commands you'd type, saved in a file."],
    map: [["The building and its rooms", "The folder tree, starting at <code>/</code>"], ["Where Sam stands", "The current folder (<code>pwd</code>, <code>cd</code>)"], ["Slips falling from one machine into the next", "A pipe, <code>|</code>"], ["\"Write it on a paper\"", "<code>&gt;</code> (new) or <code>&gt;&gt;</code> (add below)"], ["The list of rooms with machines", "<code>PATH</code>"], ["\"The bell in this room\"", "<code>./ring</code>"]],
    limit: "Sam understands meaning, a shell only exact words. This terminal is a small model: it knows a few commands, shortens the error messages, and leaves out the spaces that <code>uniq -c</code> prints before a number. In a real pipe all programs run at the same time, so it's luck whether the first one reads a file before <code>&gt;</code> empties it.",
    pre: R`import re, copy, shlex
DIRS, BIN = ["/", "/bin", "/kitchen", "/office"], "cat grep head ls rm sort uniq wc".split()
DISK = ${JSON.stringify(DISK)}
def sh(text, more):
    cwd, path, disk, out = "/", ["/bin"], copy.deepcopy(DISK), []
    X = ["/kitchen/ring", "/office/ring"]
    def full(p):
        parts = [] if p.startswith("/") else [x for x in cwd.split("/") if x]
        for x in p.split("/"):
            if x == "..": parts = parts[:-1]
            elif x not in ("", "."): parts.append(x)
        return "/" + "/".join(parts)
    up = lambda p: p.rsplit("/", 1)[0] or "/"
    for line in [x.strip() for x in text.split(";") if x.strip()] + more:
        out = []
        if line.startswith("PATH="):
            path = [x for x in line[5:].replace("$PATH", ":".join(path)).split(":") if x]; continue
        m = re.match(r"^(.*?)\s*(>>?)\s*(\S+)$", line); body, op, to = m.groups() if m else (line, "", "")
        if op:
            t = full(to)
            if t in DIRS or up(t) not in DIRS or up(t) == "/bin": continue
            if op == ">" or t not in disk: disk[t] = []
        parts = body.split("|")
        for part in parts:
            name, *args = shlex.split(part); opts = "".join(a for a in args if a[0] == "-"); rest = [a for a in args if a[0] != "-"]; data, out = out, []
            if name == "cd":
                d = full(rest[0] if rest else "/"); cwd = d if d in DIRS else cwd; continue
            if name == "pwd": out = [cwd]; continue
            if name == "echo": out = [" ".join(args).replace("$PATH", ":".join(path))]; continue
            spots = [full(name)] if "/" in name else [d.rstrip("/") + "/" + name for d in path]
            hit = next((p for p in spots if (up(p) == "/bin" and p[5:] in BIN) or (p in X and p in disk)), None)
            if not hit: continue
            if hit in X: out = [disk[hit][0][5:]]; continue
            name = hit[5:]; word = rest.pop(0) if name == "grep" else ""
            if name == "ls":
                d = full(rest[0] if rest else "."); out = sorted(["bin", "kitchen", "office"] + [f[1:] for f in disk if up(f) == "/"]) if d == "/" else BIN if d == "/bin" else sorted(f.rsplit("/", 1)[1] for f in disk if up(f) == d) if d in DIRS else []; continue
            if name == "rm": disk.pop(full(rest[0]), None); continue
            if rest:
                self = name in ("cat", "grep") and op == ">>" and part is parts[-1]; data = [l for f in rest if not (self and full(f) == t) for l in disk.get(full(f), [])]
                if name != "cat" and full(rest[0]) not in disk: continue
            if name == "cat": out = data
            if name == "sort": out = sorted(data, key=lambda v: (float((re.match(r"\d+", v) or ["0"])[0]) if "n" in opts else 0, v), reverse="r" in opts)
            if name == "grep": out = [l for l in data if word in l]
            if name == "head": out = data[:int(opts[1:] or 10)]
            if name == "wc": out = [str(len(data)) + (" " + rest[0] if rest else "")]
            if name == "uniq":
                g = []
                for l in data:
                    if g and g[-1][0] == l: g[-1][1] += 1
                    else: g.append([l, 1])
                out = [f"{n} {l}" if opts else l for l, n in g]
        if op: disk[t], out = disk[t] + out, []
    return {"cwd": cwd, "path": path, "disk": disk, "out": out}`,
    py: (inp, acts) => `sh(${JSON.stringify(inp.cmds)}, ${JSON.stringify(acts)})`,
    out: Q => out(Q.steps[Q.steps.length - 1].s),
  });
})();
// ==== swe.git ====
// Git: three areas, commits that point back, branches as labels, and a real three-way merge. The second view shows the commands.
(() => {
  const F = ["place", "time", "food"], VALS = { place: ["park", "beach", "hall"], time: ["3 pm", "4 pm", "5 pm"], food: ["cake", "pizza", "fruit", "buns"] };
  const PICS = { park: "tree", beach: "island", hall: "stage", "3 pm": "clock", "4 pm": "clock", "5 pm": "clock", cake: "cake", pizza: "pizza", fruit: "fruit", buns: "bread" };
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], C = t => `<code>${t}</code>`, id = i => "c" + (i + 1), other = b => b === "main" ? "idea" : "main";
  const kd = L => and(L) + (L.length > 1 ? " cards" : " card"), kn = L => L.length > 2 ? "three new cards" : "new " + kd(L), be = (L, one, many) => L.length > 1 ? many : one, txt = L => and(L.map(x => C(x + ".txt")));
  const clash = v => v !== null && v.includes("|"), sides = v => [...new Set(v.split("|"))], show = (v, code) => clash(v) ? (code ? "both" : sides(v).join(" / ")) : v;
  const head = s => s.br[s.cur], snap = s => s.commits[head(s)].snap, dirty = s => F.filter(f => s.work[f] !== s.stage[f] || s.stage[f] !== snap(s)[f]);
  // every commit you can reach by following the arrows back
  const past = (s, i, seen = new Set()) => { if (!seen.has(i)) { seen.add(i); s.commits[i].par.forEach(p => past(s, p, seen)); } return seen; };
  const ask = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);
  const cmd = (s, k) => { const [a, f] = k.split(" "); return a === "add" ? (f === "." ? "git add ." : `git add ${f}.txt`) : a === "commit" ? `git commit${s.merging ? "" : " -m …"}` : a === "switch" ? `git switch ${f in s.br ? "" : "-c "}${f}` : a === "merge" ? "git merge " + f : a === "abort" ? "git merge --abort" : a === "show" ? `git show ${id(+f)}:food.txt` : ""; };

  function press(s, key, add) {
    const [a, f, ...rest] = key.split(" "), H = snap(s), was = PLAYER.copy(s.work); s.see = null; s.three = null; s.now = []; s.last = cmd(s, key) || (a === "edit" || a === "set" ? `(edit ${f}.txt)` : "");
    if (a === "edit" || a === "set") {
      const L = VALS[f], old = s.work[f]; s.work[f] = a === "set" ? rest.join(" ") : clash(old) ? L.find(x => !sides(old).includes(x)) || L[0] : L[(L.indexOf(old) + 1) % L.length]; s.now = ["w" + f];
      const M = s.merging && s.merging.open.includes(f), D = F.filter(x => s.work[x] !== H[x]), again = s.said.edit++ > 0;
      return add(null, s, M ? `You decide: the ${f} card says "${s.work[f]}". Lay it on the tray to say that this one is settled.` : s.work[f] === s.stage[f] ? "Now the desk and the tray agree again on this card." : again ? `Again, only the desk changes. ${D.length > 1 ? `Now the ${kd(D)} are different from the last photo.` : D.length ? `The ${kd(D)} isn't like the last photo any more, and this change could still get lost.` : "The card is like the last photo again, but the tray still has another one."}` : `You rewrite the ${f} card on your desk. The tray and the photos don't notice: they still have the old one.`,
        M ? `The markers are gone and ${C(f + ".txt")} says "${s.work[f]}". ${C(`git add ${f}.txt`)} tells Git that this conflict is solved.` : s.work[f] === s.stage[f] ? `${C(f + ".txt")} is the same as in the staging area again, so Git sees no change there.` : again ? `Again, only the working tree changes. ${D.length ? `${and(D.map(x => C(x + ".txt")))} ${be(D, "differs", "differ")} from HEAD now, and Git hasn't saved that anywhere.` : `${C(f + ".txt")} is the same as in HEAD again, but the staging area still has another version.`}` : `Only the working tree changed. Git shows ${C(f + ".txt")} as modified, and nothing is saved in the history yet.`);
    }
    if (a === "add") {
      const L = (f === "." ? F : [f]).filter(x => s.work[x] !== s.stage[x]), mess = L.some(x => clash(s.work[x])); L.forEach(x => { s.stage[x] = s.work[x]; }); s.now = L.map(x => "s" + x); if (s.merging) s.merging.open = s.merging.open.filter(x => !L.includes(x));
      const more = F.filter(x => s.work[x] !== s.stage[x]), again = s.said.add++ > 0;
      return add(null, s, !L.length ? `The tray already has the same ${f === "." ? "cards" : f + " card"} as the desk. Change something on the desk first.` : mess ? "Careful: you laid down a card with <b>both</b> answers on it. The tray takes anything, and nobody checks for you." : `A copy of the ${kd(L)} is on the tray${more.length || again || L.length > 1 ? "" : " for the next photo"}. ${more.length ? `${more.length > 1 ? "The other new cards stay" : `The new ${kd(more)} stays`} on the desk, because you didn't choose ${be(more, "it", "them")}.` : again ? "Now the tray matches the desk. Look it over before the photo." : `If you change ${be(L, "it", "them")} on the desk again, lay ${be(L, "it", "them")} down again too.`}`,
        !L.length ? `${f === "." ? "No file differs" : C(f + ".txt") + " doesn't differ"} from the staging area, so there's nothing to add.` : mess ? `Git thinks the conflict is solved now, but the markers are still in the file. ${C("git add")} doesn't read what's inside.` : `${C("git add")} copies the file <b>as it is now</b> into the staging area. ${more.length ? `${txt(more)} ${be(more, "isn't", "aren't")} in it, so the next commit won't have that change.` : f === "." ? "The dot means every change in this folder, so look at <code>git status</code> first." : "If you edit it again, you have to add it again."}`);
    }
    if (a === "commit") {
      const M = s.merging, ch = F.filter(x => s.stage[x] !== H[x]);
      if (M && M.open.length) return add(null, s, `No photo yet: the ${kd(M.open)} ${be(M.open, "isn't settled. Choose what it says, then lay it", "aren't settled. Choose what they say, then lay them")} on the tray.`, `Git refuses: ${txt(M.open)} ${be(M.open, "is", "are")} still unmerged. Edit ${be(M.open, "it", "them")}, then ${C("git add")} ${be(M.open, "it", "them")}.`);
      if (!M && !ch.length) { const w = F.filter(x => s.work[x] !== s.stage[x]); return add(null, s, w.length ? `Nothing new is on the tray, so there's nothing to photograph. Your ${kn(w)} ${be(w, "is", "are")} only on the desk.` : "Nothing has changed since the last photo, so there's nothing to photograph.", w.length ? `Nothing is staged. ${and(w.map(x => C(x + ".txt")))} changed only in the working tree: ${C("git add")} comes first.` : "The three areas are the same: \"nothing to commit, working tree clean\"."); }
      const left = F.filter(x => s.work[x] !== s.stage[x]), n = s.commits.length;
      const y = left[0], q = M || !left.length ? null : left.some(x => ch.includes(x)) ? (ch.includes(y) && s.stage[y] !== s.work[y] ? ask(s, "again", { q: { e: `You laid the ${y} card on the tray, and then changed it on the desk again. What will the photo say?`, c: `You edited ${C(y + ".txt")} after ${C("git add")}. What does the commit save?` }, opts: [{ e: `"${s.work[y]}", the newest one`, c: `"${s.work[y]}", the newest version` }, { e: `"${s.stage[y]}", as on the tray`, c: `"${s.stage[y]}", as you added it` }, { e: `"${H[y]}", as in the last photo`, c: `"${H[y]}", as in the last commit` }], a: 1, why: { e: "The tray has a copy from the moment you laid it down. The camera only looks there.", c: "The staging area holds a copy from the moment of <code>git add</code>. Later edits have to be added again." } }) : null) : ask(s, "half", { q: { e: `You changed the ${and(ch.concat(left))} cards, but not all are on the tray. What will the photo show?`, c: `${and(ch.concat(left).map(x => C(x + ".txt")))} are changed, but not all are staged. What does the new commit save?` }, opts: [{ e: "All these changes", c: "All these changes" }, { e: `Only the change to ${and(ch)}`, c: `Only the change to ${and(ch.map(x => x + ".txt"))}` }, { e: "No change at all", c: "Neither of them, until you push" }], a: 1, why: { e: "The camera only looks at the tray. That lets you make one clear photo for each change.", c: "A commit saves the staging area, not the working tree. That's how you make small commits." } });
      s.commits.push({ snap: PLAYER.copy(s.stage), par: M ? [head(s), M.with] : [head(s)], lane: s.cur, clash: M ? M.clash : null }); s.br[s.cur] = n; s.merging = null; s.now = F.map(x => "h" + x);
      const mess = F.some(x => clash(s.stage[x])), c = s.commits[n], o = other(s.cur), p = c.par[0], fork = s.commits.some((k, i) => i < n && k.par.includes(p)), stay = !fork && s.br[o] === p;
      const save = fork ? `Now the rows part: two photos point back to photo ${p + 1}. Neither row has the other's new card, until you <b>join</b> them.` : stay ? `Only the flag "${s.cur}" moves to the new photo. "${o}" still stands at photo ${p + 1}, so nothing you try here can spoil it.` : `The new photo shows <b>all three</b> cards, not only the new one. It points back to the one before, and "${s.cur}" moves along.`;
      return add(null, s, M ? (mess ? "Now a photo shows a card with two answers, and nobody warned you. Fix the card, then take another photo." : `This photo points back to <b>two</b> photos, one from each row. Now "${s.cur}" has the work of both.`) : save,
        M ? (mess ? `The commit now contains lines like ${C("&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD")}. Most programs with these in them wouldn't even start. Test before you commit a merge.` : `${C(id(n))} is a merge commit: it has two parents. ${C(s.cur)} moves to it, and ${C(other(s.cur))} stays where it was.`) : fork ? `${C(id(n))} and an older commit have the same parent, ${C(id(p))}: the branches have diverged. Neither contains the other's change, until you <b>merge</b> them.` : stay ? `${C(s.cur)} moves to ${C(id(n))}, because HEAD is on it. ${C(o)} still points to ${C(id(p))}.` : `${C(id(n))} is a full snapshot with a link to its parent ${C(id(p))}. ${C(s.cur)}, the branch HEAD is on, moves to it.`, q);
    }
    if (a === "switch") {
      if (s.merging) return add(null, s, "First finish joining the two rows, or give it up. A card with two answers can't be carried along.", "Git refuses: there's a merge going on. Finish it with a commit, or use <code>git merge --abort</code>.");
      if (!(f in s.br)) { const D = dirty(s), q = ask(s, "new", { q: { e: "You start a second row for trying something out. What has to be copied for it?", c: `What does ${C("git switch -c " + f)} copy?` }, opts: [{ e: "All the cards and all the photos", c: "All files and the whole history" }, { e: "The last photo", c: "The last commit" }, { e: "Nothing: it's only a second flag", c: "Nothing: it only writes a new label" }], a: 2, why: { e: "Both flags now stand at the same photo. The rows only part when you take the next one.", c: "A branch is a tiny file with one commit's id in it. That's why making one takes no time." } });
        s.br[f] = head(s); s.cur = f; return add(null, s, `A new flag, "${f}", stands at the same photo as "main". ${D.length ? `Your unsaved ${kd(D)} ${be(D, "comes", "come")} along on the desk.` : "From now on, new photos belong to this row."}`, `${C(f)} points to the same commit, and HEAD is on ${C(f)} now. ${D.length ? `The uncommitted change in ${and(D.map(x => C(x + ".txt")))} comes along.` : "The next commit will move this label, not the other one."}`, q); }
      const T = s.commits[s.br[f]].snap, stop = F.filter(x => H[x] !== T[x] && s.stage[x] !== T[x] && (s.stage[x] !== H[x] || s.work[x] !== s.stage[x]));
      if (stop.length) return add(null, s, `Your ${kn(stop)} ${be(stop, "isn't", "aren't")} in a photo yet, and ${be(stop, "the one", "those")} of "${f}" would cover ${be(stop, "it", "them")}. Take a photo first.`, `Git refuses: your change to ${and(stop.map(x => C(x + ".txt")))} would be overwritten. Commit it first.`);
      const mv = F.filter(x => H[x] !== T[x] && s.stage[x] !== T[x]); mv.forEach(x => { s.stage[x] = s.work[x] = T[x]; }); s.cur = f; s.now = mv.map(x => "w" + x);
      const D = dirty(s), x = mv[0], L = x && [T[x], was[x], VALS[x].find(v => v !== T[x] && v !== was[x])].filter(v => v && !clash(v)), o = L && L.slice().sort(), q = L && L.length === 3 ? ask(s, "back", { q: { e: `You go back to "${f}". What does the ${x} card on your desk say now?`, c: `You go back to ${C(f)}. What's in ${C(x + ".txt")} in your working tree now?` }, opts: o.map(v => ({ e: v, c: v })), a: o.indexOf(T[x]), why: { e: `"${was[x]}" isn't lost. It's in the other row's photo, and comes back when you go back there.`, c: `Git puts the files back as they are in ${C(id(s.br[f]))}. "${was[x]}" is safe in the other branch's commit.` } }) : null;
      return add(null, s, D.length ? `The last photo of "${f}" is laid out${D.length > 2 ? ", but your three new cards come" : `. Only your ${kd(D)} ${be(D, "comes", "come")}`} along: you haven't photographed ${be(D, "it", "them")} yet.` : mv.length ? `The desk and the tray are laid out like the last photo of "${f}". That's why you take a photo before you go.` : `You're at the other flag now, and its cards look the same. The next photo goes into the row "${f}".`, D.length ? `HEAD is on ${C(f)}. Your uncommitted change in ${and(D.map(y => C(y + ".txt")))} comes along, because it doesn't get in the way of what's in that branch.` : mv.length ? `HEAD is on ${C(f)}, so Git rewrites ${and(mv.map(y => C(y + ".txt")))} in your working tree to match its last commit.` : `Only HEAD moves. The files are the same in both commits, so nothing in the working tree has to change.`, q);
    }
    if (a === "merge") {
      const me = head(s), it = s.br[f];
      if (s.merging) return add(null, s, "You're already in the middle of joining the rows. Settle the open card first.", "A merge is already going on. Finish it, or use <code>git merge --abort</code>.");
      if (dirty(s).length) return add(null, s, `First take a photo with your ${kn(dirty(s))}. Joining rows mixes cards, and unsaved work could get lost.`, `You have uncommitted changes in ${and(dirty(s).map(x => C(x + ".txt")))}. Commit them first, so that the merge can't overwrite them.`);
      const mine = past(s, me), yours = past(s, it);
      if (mine.has(it)) return add(null, s, `Nothing to do: everything from "${f}" is already in this row.`, it === me ? `"Already up to date": ${C(f)} and ${C(s.cur)} point to the same commit, ${C(id(me))}.` : `"Already up to date": following the arrows back from ${C(id(me))}, you reach ${C(id(it))}. So all of ${C(f)} is already here.`);
      if (yours.has(me)) { s.br[s.cur] = it; s.work = PLAYER.copy(s.commits[it].snap); s.stage = PLAYER.copy(s.work); s.now = F.filter(x => s.work[x] !== H[x]).map(x => "w" + x); s.kinds.push("ff");
        return add(null, s, `"${f}" has every photo of "${s.cur}". So the flag "${s.cur}" walks forward to the last photo of "${f}", without a new photo.`, `A <b>fast-forward</b>: ${C(s.cur)} has no commit that ${C(f)} lacks, so Git only moves the label to ${C(id(it))}. There's no merge commit.`); }
      const base = Math.max(...[...mine].filter(i => yours.has(i))), B = s.commits[base].snap, T = s.commits[it].snap; s.three = { base, me, it, f };
      const both = F.filter(x => H[x] !== B[x] && T[x] !== B[x] && H[x] !== T[x]), my = F.filter(x => H[x] !== B[x] && T[x] === B[x]), its = F.filter(x => T[x] !== B[x] && H[x] === B[x]);
      add(null, s, `First, look for the last photo that both rows <b>share</b>: number ${base + 1}. Compared with it, you see who changed which card.`, `A three-way merge starts at the common ancestor, ${C(id(base))}. Each file is compared: base, ours (${C(s.cur)}) and theirs (${C(f)}).`);
      s.three = null; s.work = {}; s.stage = {};
      for (const x of F) { const v = H[x] === T[x] || T[x] === B[x] ? H[x] : H[x] === B[x] ? T[x] : H[x] + "|" + T[x]; s.work[x] = v; s.stage[x] = both.includes(x) ? null : v; }
      s.now = F.filter(x => s.work[x] !== H[x]).map(x => "w" + x);
      if (both.length) {
        const x = both[0]; s.merging = { with: it, open: both, clash: both.map(y => [y, H[y], T[y]]) }; s.kinds.push("clash");
        return add(null, s, `Both rows changed the ${kd(both)}, and only <b>you</b> can know what is right. Choose, then lay ${be(both, "it", "them")} on the tray.`, `A <b>conflict</b> in ${and(both.map(y => C(y + ".txt")))}. Git writes both versions into the file, between markers. Choose or edit, then ${C("git add")} and ${C("git commit")}.`,
          ask(s, "clash", { q: { e: `The ${x} card said "${B[x]}". One row changed it to "${H[x]}", the other to "${T[x]}". What happens now?`, c: `${C(x + ".txt")}: base "${B[x]}", ours "${H[x]}", theirs "${T[x]}". What does Git do?` }, opts: [{ e: "The newer card wins", c: "It takes the newer commit" }, { e: "You are asked to decide", c: "It stops and lets you decide" }, { e: `"${s.cur}" wins, because you're standing there`, c: "It keeps ours, because HEAD is there" }], a: 1, why: { e: "Newer doesn't mean better. Choosing silently would throw away someone's work.", c: "A merge doesn't look at dates. When both sides changed the same lines, Git can't know what was meant." } }));
      }
      const n = s.commits.length; s.commits.push({ snap: PLAYER.copy(s.stage), par: [me, it], lane: s.cur, clash: null }); s.br[s.cur] = n; s.kinds.push("clean");
      return add(null, s, my.length && its.length ? `One row changed the ${kd(my)}, the other the ${kd(its)}. Nobody has to choose: the new photo has both.` : "No card was changed in two different ways. Nobody has to choose, so the new photo has it all.", `Each file was changed on one side only, or the same way on both. So Git combines them by itself: ${C(id(n))} is a merge commit with two parents.`,
        my.length && its.length ? ask(s, "clean", { q: { e: `"${s.cur}" changed the ${kd(my)}, "${f}" changed the ${kd(its)}. What will the joined photo show?`, c: `${C(s.cur)} changed ${and(my.map(x => C(x + ".txt")))}, ${C(f)} changed ${and(its.map(x => C(x + ".txt")))}. What's in the merge commit?` }, opts: [{ e: `The cards of "${f}"`, c: `The files as in ${f}` }, { e: "Both changes", c: "Both changes" }, { e: "Two answers on each card", c: "A conflict in every file" }], a: 1, why: { e: "The shared photo tells who changed what. An untouched card doesn't count as an opinion.", c: "A file that is the same as in the base wasn't changed on that side, so the other side's change is taken." } }) : null);
    }
    if (a === "abort") { s.work = PLAYER.copy(H); s.stage = PLAYER.copy(H); s.merging = null; return add(null, s, "You give up joining for now. The desk and the tray look like your last photo again, and both rows are still there.", "The working tree and the staging area go back to HEAD. Both branches are exactly as they were before the merge."); }
    if (a === "show") { s.see = +f; add(null, s, `Photo ${+f + 1} still shows every card as it was then. Old photos never change, and looking at one doesn't touch your desk.`, `${C(id(+f))} has all the files as they were. ${C(`git show ${id(+f)}:food.txt`)} prints one of them, and nothing in your folder changes.`); }
  }
  const fresh = () => { const c = { place: "park", time: "3 pm", food: "cake" }; return { work: { ...c }, stage: { ...c }, commits: [{ snap: { ...c }, par: [], lane: "main", clash: null }], br: { main: 0 }, cur: "main", merging: null, three: null, see: null, now: [], asked: [], kinds: [], said: { edit: 0, add: 0 }, last: "" }; };
  // what the pressed buttons came to: the texts at the start and at the end speak of that
  const kind = ({ first: L }) => { const s = fresh(), z = L[L.length - 1] || ""; L.forEach(k => press(s, k, () => {})); return s.kinds[s.kinds.length - 1] || (z.startsWith("switch") && z !== "switch " + s.cur ? "stay" : "two"); };
  const ABOUT = {
    two: { task: { e: "Find out which column changes each time, and when a flag moves.", c: "Find out which area changes each time, and when a label moves." },
      got: { e: "A photo keeps what lies on the tray, and points back to the photo before. A flag only marks where a row ends. So a second row copies nothing, and it can't harm the first one.", c: "A commit saves the staging area, not the working tree, and points to its parent. A branch is only a label on one commit. So a new branch copies nothing, and it can't harm the old one." },
      quiz: { q: { e: "You have joined \"idea\" into \"main\". Now you take the flag \"idea\" away. What happens to its photos?", c: "After <code>git merge idea</code> on <code>main</code>, you delete the branch <code>idea</code>. What happens to its commits?" }, opts: [{ e: "They are thrown away, together with their flag", c: "Git deletes them, together with their branch" }, { e: "They stay, because \"main\" leads back to them", c: "They stay, because main leads back to them" }, { e: "They move over to the end of the row \"main\"", c: "Git moves them over to the end of main" }], a: 1,
        why: { e: "A flag is only a sign at one photo. From the newest photo of \"main\", the arrows lead back to all the photos of \"idea\", so nothing is lost.", c: "Deleting a branch only removes a label. Following the parents from <code>main</code>, you still reach every commit of <code>idea</code>, so nothing is lost." } } },
    clean: { task: { e: "Find out what the joined photo shows, and why nobody has to choose.", c: "Find out what is in the merge commit, and why there is no conflict." },
      got: { e: "The last photo that both rows share tells who changed which card. No card was changed in two different ways, so every change was taken over, and nobody had to choose.", c: "A three-way merge compares both branches with their common ancestor. No file was changed in two different ways, so Git took every change into one merge commit with two parents." },
      quiz: { q: { e: "Two people had the same shopping list. Now only one of them has \"milk\" on it. What tells you if milk was added or crossed out?", c: "A line is in <code>main</code>, but not in <code>idea</code>. How does Git know if <code>main</code> added it or <code>idea</code> deleted it?" }, opts: [{ e: "The list as it was before they changed it", c: "It looks at the common ancestor" }, { e: "The date: the list written last is right", c: "It believes the branch with the newer commit" }, { e: "Nothing: they always have to talk about it", c: "It can't know, so it reports a conflict" }], a: 0,
        why: { e: "If milk was on the old list, one of them crossed it out. If it wasn't, one of them added it. The two new lists alone can't tell you that.", c: "If the ancestor has the line, <code>idea</code> deleted it. If not, <code>main</code> added it. That's why a merge needs three versions and not only two." } } },
    ff: { task: { e: "Find out why no new photo is needed to join these two rows.", c: "Find out why this merge needs no new commit." },
      got: { e: "Only one row had new photos, so nothing had to be mixed. The other flag walked forward to the same photo, and no new photo was taken.", c: "One branch had no commits of its own, so the merge only moved its label forward to the other one: a fast-forward. Nothing was combined, and no merge commit was made." },
      quiz: { q: { e: "This time, \"main\" gets a new photo of its own while you work on \"idea\". Is it still enough to move the flag?", c: "<code>main</code> gets a commit of its own while you work on <code>idea</code>. Can <code>git merge idea</code> still be a fast-forward?" }, opts: [{ e: "Yes: joining always only moves a flag forward", c: "Yes: a merge always only moves the label" }, { e: "Yes: the last photo of \"idea\" has everything anyway", c: "Yes: Git puts that commit behind those of idea" }, { e: "No: the new photo of \"main\" would be left out", c: "No: moving the label would leave it out" }], a: 2,
        why: { e: "From the last photo of \"idea\", no arrow leads back to the new one of \"main\". So a joined photo is needed that points back to both.", c: "A fast-forward needs all of <code>main</code> to be in <code>idea</code> already. Now each has a commit that the other lacks, so Git has to combine them." } } },
    clash: { task: { e: "Find out what happens when both rows have changed the same card.", c: "Find out what happens when both branches have changed the same file." },
      got: { e: "Both rows changed the same card, each in its own way. Newer isn't better, so a person has to choose. Nobody checks that choice, so read the card before you take the photo.", c: "Both branches changed the same line in different ways, so Git wrote both versions into the file and waited. <code>git add</code> only says \"solved\", and nobody checks that. So test before you commit." },
      quiz: { q: { e: "One row moves the party from the hall to the beach. The other adds a card: \"Ring at the hall door\". They join without a clash. Is all well?", c: "One branch renames a function everywhere. The other adds a call with the old name. The merge has no conflict. Does the program work?" }, opts: [{ e: "Yes: without a clash, the cards fit together", c: "Yes: no conflict means that the code fits together" }, { e: "No: one card still speaks of the hall", c: "No: the new call uses a name that is gone" }, { e: "Yes: the new card is changed to \"beach\" by itself", c: "Yes: Git changes the name in the new call too" }], a: 1,
        why: { e: "A clash only shows up when both rows change the same card. If different cards fit together, only somebody who reads them all can tell.", c: "Git compares lines, not what they mean. The two changes are in different places, so it takes both. You only find the problem when you build and test the result." } } },
    stay: { task: { e: "Find out why you are stopped when you want to go to the other row.", c: "Find out why Git refuses to switch branches." },
      got: { e: "What lies only on the desk or the tray is in no photo yet. Going to the other row would lay other cards over it, so take a photo before you leave.", c: "Uncommitted work isn't in the history yet. So <code>git switch</code> refuses when it would overwrite such work, unless you force it. Commit first, or put it aside with <code>git stash</code>." },
      quiz: { q: { e: "You changed the time card without a photo. The last photos of both rows show the same time. What happens if you go to the other row now?", c: "You edited <code>time.txt</code> without a commit. Its committed version is the same on both branches. What does <code>git switch</code> do?" }, opts: [{ e: "The change is thrown away when you leave", c: "It switches and throws your edit away" }, { e: "You are stopped: you always need a photo first", c: "It refuses: you always have to commit first" }, { e: "Your new card comes along on the desk", c: "It switches, and your edit comes along" }], a: 2,
        why: { e: "Nothing can get lost, because the other row has no other time card to lay over yours. You are only stopped when your work would be covered.", c: "Git only refuses when it would have to overwrite your edit. This file is the same in both commits, so Git leaves it as it is." } } },
  };
  const out = s => ({ work: s.work, stage: s.stage, commits: s.commits.map(c => [c.snap, c.par]), br: s.br, cur: s.cur, open: s.merging ? s.merging.open : null });
  const GO = ["edit time", "edit food", "add time", "commit", "switch idea", "add food", "commit", "switch main", "set food fruit", "add .", "commit"];
  PLAY({
    id: "swe.git",
    name: { e: "Photos of an invitation you keep changing", c: "Three areas, commits and two branches" },
    aim: { e: "See what a photo (a commit) keeps, and why a second row (a branch) copies nothing.", c: "See what a commit saves, and why a new branch copies nothing." },
    link: { e: "The desk is your folder of files, and the tray is the staging area. A photo is a commit, a row of photos is a branch, and the flag is the branch's label.", c: "<code>git add</code> copies files to the staging area, and <code>git commit</code> saves that as a snapshot that never changes. A branch is only a label on one commit." },
    story: { e: "Your party invitation has three cards. You write on the desk, and photograph the tray. A second row of photos is for another idea.", c: "Three files with one line each. See what <code>git add</code>, <code>commit</code>, <code>switch</code> and <code>merge</code> really change." },
    task: inp => ABOUT[kind(inp)].task,
    press: { e: "Press a card on the desk to rewrite it, on the tray to lay the new one there, or a photo to see it again.", c: "Press a working file to edit it, a staged file to <code>git add</code> it, or a commit to look inside." },
    watch: { e: "The flags \"main\" and \"idea\": what makes a flag move to another photo, and when does it stay where it is?", c: "The labels <code>main</code> and <code>idea</code>: which commands move a label to another commit, and which leave both in place?" },
    got: inp => ABOUT[kind(inp)].got,
    quiz: inp => ABOUT[kind(inp)].quiz,
    second: ["Git", "code"],
    start: { first: GO },
    turn: { inp: { first: ["switch idea", "edit place", "add place", "commit", "switch main", "edit food", "edit time", "add food", "commit"] }, e: "Now you begin with the second row and change the place. What does each photo show, and which flag moves?", c: "This time you begin with the branch <code>idea</code>. What does each commit save, and which label moves?" },
    tries: [
      { n: { e: "Two rows that don't clash", c: "Merge without a conflict" }, inp: { first: ["switch idea", "edit food", "add food", "commit", "switch main", "edit time", "add time", "commit", "merge idea"] } },
      { n: { e: "Only one row grew", c: "Fast-forward" }, inp: { first: ["switch idea", "edit food", "add .", "commit", "edit place", "add .", "commit", "switch main", "merge idea"] } },
      { n: { e: "Photograph the clash", c: "Commit the markers" }, inp: { first: GO.concat("merge idea", "add .", "commit") } },
      { n: { e: "Leave without a photo", c: "Switch with unsaved work" }, inp: { first: ["switch idea", "edit food", "add .", "commit", "edit food", "switch main"] } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)], first = ["switch idea"]; for (let i = 0; i < 2 + 2 * Math.floor(r() * 2); i++) first.push("edit " + p(F), r() < .8 ? "add ." : "add " + p(F), "commit", "switch " + (i % 2 ? "idea" : "main")); const s = fresh(); first.forEach(k => press(s, k, () => {})); first.push("merge " + other(s.cur)); return { first }; },
    hint: { e: "Press a card on the desk to change it, a card on the tray to lay the new one there. Press a photo to look at it again.", c: "Press a file in the working tree to edit it, in the staging area to <code>git add</code> it. Press a commit to look inside." },
    run(inp, add) {
      const s = fresh();
      add(null, s, "One photo is taken, and the flag \"main\" marks it as the newest. The desk, the tray and the photo all show the same three cards.", "One commit exists, and the branch <code>main</code> points to it. The working tree, the staging area and HEAD hold the same files: \"working tree clean\".");
      for (const k of inp.first) press(s, k, add);
      return out(s);
    },
    act: (s, k, add) => press(s, k, add),
    acts(s, { code }) {
      const o = other(s.cur), M = s.merging, x = M && M.open.find(y => clash(s.work[y])), join = o in s.br && !past(s, head(s)).has(s.br[o]), b = (k, e, ic, more, off) => ({ k, n: { e, c: cmd(s, k) }, ic: code ? "" : ic, more: !!more, off: !!off });
      // the simple view shows three at most: first the choice when there is a clash, and joining only when the other row has something new
      return [...(x ? sides(s.work[x]).map(v => ({ k: `set ${x} ${v}`, n: { e: `Take "${v}"`, c: `Keep "${v}"` }, ic: "check" })) : []), b("add .", "All on the tray", "download", x), b("commit", "Take the photo", "eye", x), ...(M ? [b("abort", "Give up joining", "reset", x)] : [b("switch " + o, o in s.br ? `Go to "${o}"` : `Start a row "${o}"`, "flag", join), b("merge " + o, `Join "${o}" here`, "link", !join, !(o in s.br))])];
    },
    draw(s, { code }) {
      const T = s.three, H = snap(s), n = s.commits.length, from = Math.max(0, n - 7), vis = i => i >= from, X = i => 34 + (i - from) * 49, Y = { main: 51, idea: 86 }, N = [], E = [], t = x => code ? x + ".txt" : x;
      s.commits.forEach((c, i) => { if (!vis(i)) return; N.push({ k: "c" + i, x: X(i), y: Y[c.lane], r: 17, v: code ? id(i) : i + 1, tap: "show " + i, lbl: code ? `Look inside commit ${id(i)}` : `Look at photo ${i + 1}`, cls: T ? (i === T.base ? "wait" : i === T.me || i === T.it ? "on" : "") : i === s.see ? "on" : i === head(s) ? "seen" : "" }); c.par.forEach(p => vis(p) && E.push({ a: "c" + i, b: "c" + p, dir: true, cls: T ? "" : i === n - 1 && s.now.some(k => k[0] === "h") ? "on" : "" })); });
      for (const b in s.br) { const me = b === s.cur, w = code && me ? 112 : 62, i = s.br[b], far = !vis(i); N.push({ k: "b" + b, x: far ? w / 2 + 2 : Math.max(w / 2 + 2, Math.min(358 - w / 2, X(i))), y: b === "main" ? 17 : 119, box: true, bw: w, v: far ? "← " + b : code && me ? "HEAD → " + b : b, cls: me ? "on" : "" }); if (!far) E.push({ a: "b" + b, b: "c" + i, cls: "dim" }); }
      const cell = (v, k, cls, tap, lbl) => ({ v: v === null ? "?" : show(v, code), pic: code ? undefined : PICS[v], cls: s.now.includes(k) ? "on" : cls, tap, lbl }), third = s.see !== null ? s.commits[s.see].snap : H;
      const G = T ? F.map(x => { const [b, m, i] = [T.base, T.me, T.it].map(c => s.commits[c].snap[x]), two = m !== b && i !== b && m !== i; return [cell(b), cell(m, "", two ? "bad" : m !== b ? "wait" : ""), cell(i, "", two ? "bad" : i !== b ? "wait" : "")]; })
        : F.map(x => [cell(s.work[x], "w" + x, clash(s.work[x]) ? "bad" : s.work[x] !== s.stage[x] ? "wait" : "", "edit " + x, `Change ${t(x)}, now ${show(s.work[x], code)}`), cell(s.stage[x], "s" + x, s.stage[x] !== H[x] ? "wait" : "", "add " + x, code ? `git add ${t(x)}` : `Lay the ${x} card on the tray`), cell(third[x], "h" + x)]);
      const st = []; for (const x of F) { if (s.stage[x] === null) st.push([x, "bad", "two answers, you decide", "both modified"]); else { if (s.stage[x] !== H[x]) st.push([x, "seen", "on the tray, ready for the photo", "staged, will be committed"]); if (s.work[x] !== s.stage[x]) st.push([x, "", "changed on the desk only", "modified, not staged"]); } }
      const x = s.merging && s.merging.open.find(y => clash(s.work[y])), v = x && s.merging.clash.find(y => y[0] === x).slice(1), mk = (a, b, h, t) => [`<<<<<<< ${h}`, a, "=======", b, `>>>>>>> ${t}`], own = (z, i) => !clash(z) ? [z] : code ? mk(...z.split("|"), "HEAD", "idea") : [sides(z).join(" or ")];
      return [
        { t: "graph", h: 137, mw: 480, more: code && !!x, can: code ? "Press a commit to look inside" : "Press a photo to see it again", cap: n > 6 ? "" : code ? "Commits (arrows point to the parent)" : "Your photos (arrows point to the one before)", alt: "The history", nodes: N, edges: E },
        { t: "grid", cap: T ? (code ? "The merge compares" : "Who changed what since the shared photo?") : code ? "Three areas" : "", cols: T ? (code ? [`base ${id(T.base)}`, "ours " + id(T.me), "theirs " + id(T.it)] : ["Shared", s.cur, T.f]) : [code ? "Working" : "Desk", code ? "Staged" : "Tray", s.see !== null ? (code ? id(s.see) : "Photo " + (s.see + 1)) : code ? "HEAD " + id(head(s)) : "Last photo"].map(n => code ? `\u00a0${n}\u00a0` : n), rows: F.map(t), cells: G },
        x ? { t: "text", k: "cf", more: !code, cap: code ? x + ".txt in the working tree" : `The ${x} card on your desk has two answers`, v: (code ? mk(own(v[0]).join("\n"), own(v[1]).join("\n"), "HEAD", other(s.cur)) : [`${own(v[0])} (from "${s.cur}")`, `${own(v[1])} (from "${other(s.cur)}")`]).join("\n") }
          : { t: "lines", k: "st", more: true, cap: code ? (s.last ? "$ " + s.last : "git status") : "Not in a photo yet", items: st.map(([y, c, e, g]) => ({ v: `${t(y)}: ${code ? g : e}`, k: y + e, cls: c })), empty: code ? "nothing to commit, working tree clean" : "nothing, everything is safe" },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Settle a clash with an answer that neither row had", c: "Solve a conflict with a value that neither side had, and commit it" }, hint: { e: "Join the rows first. Then the card with two answers can say something else.", c: "Merge first. Then the file with both versions can say something else." }, how: { e: "It joins the rows, and both had changed the food card. It writes \"cake\" on it, lays it on the tray and takes the photo. You may choose any answer, also a third one.", c: "It merges, and food.txt has a conflict. It writes \"cake\", a version that neither branch had, then adds and commits. Git takes whatever you stage." }, ok: x => { const c = x.s.commits[x.s.commits.length - 1]; return !!c.clash && c.clash.some(([f, a, b]) => !clash(c.snap[f]) && c.snap[f] !== a && c.snap[f] !== b); }, by: { acts: ["merge idea", "edit food", "add food", "commit"] } },
      { n: { e: "Take photos in both rows, then join them without any clash", c: "Commit on both branches, then merge them without a conflict" }, hint: { e: "Two changes clash only if they are on the same card.", c: "Two changes clash only if they are in the same file." }, how: { e: "It settles the old clash first. Then one row changes the place and the other the time. No card was changed in both rows, so the joined photo takes both changes.", c: "It solves the old conflict first. Then idea changes place.txt and main changes time.txt. No file was changed on both sides, so Git combines them alone." }, ok: x => x.s.kinds.includes("clean"), by: { acts: ["merge idea", "set food fruit", "add food", "commit", "switch idea", "edit place", "add place", "commit", "switch main", "edit time", "add time", "commit", "merge idea"] } },
      { n: { e: "Join two rows without a new photo being taken", c: "Merge without a new commit (a fast-forward)" }, hint: { e: "One row must have all the photos of the other. Which flag can then walk forward?", c: "One branch must contain all commits of the other. Which label can then move forward?" }, how: { e: "It joins \"idea\" into \"main\", so \"main\" has all the photos. Then it goes to \"idea\" and joins \"main\": only the flag walks forward.", c: "It merges idea into main, so main has every commit of idea. Then it merges main into idea: only the label moves, a fast-forward." }, ok: x => x.s.kinds.includes("ff"), by: { acts: ["merge idea", "set food fruit", "add food", "commit", "switch idea", "merge main"] } },
    ],
    think: ["For every command, ask <b>which area it changes</b>: your files, the staging area, the commits, or only a label.", "One commit, one idea. Then each can be read, explained and taken back alone.", "A conflict isn't an error. Read both sides, ask what each one <b>wanted</b>, then write the version that is right, and test it.", "Look before you commit: <code>git status</code> and <code>git diff --staged</code> show what will really be saved."],
    life: ["In a team, each change gets its own branch. A pull request joins it with the rest, after somebody else has read it.", "\"What did this file look like before the release?\" One command reads it out of an old commit.", "Undoing a bad release: the version from before is still there, as a commit."],
    map: [["The cards on your desk", "The working tree"], ["The tray", "The staging area (<code>git add</code>)"], ["A photo of all the cards", "A commit: a snapshot"], ["The arrow to the photo before", "The parent"], ["A flag at the end of a row", "A branch: a label on one commit"], ["The flag you stand at", "HEAD"], ["A card with two answers", "A merge conflict"]],
    limit: "Here each file has one line, so any two different changes to it clash. Real Git compares line by line, so two changes to one file often fit together. Real commits are named by a hash of their content, not c1, c2. Real Git also allows some merges with uncommitted changes, where this page always asks for a commit first.",
    pre: R`F = ["place", "time", "food"]
VALS = ${JSON.stringify(VALS)}
def play(keys):
    base = {"place": "park", "time": "3 pm", "food": "cake"}
    work, stage, commits, br, cur, merging = dict(base), dict(base), [[dict(base), []]], {"main": 0}, "main", None
    def past(i):
        found, todo = set(), [i]
        while todo:
            j = todo.pop()
            if j not in found: found.add(j); todo += commits[j][1]
        return found
    for key in keys:
        verb, _, rest = key.partition(" "); head = commits[br[cur]][0]
        if verb == "edit":
            old, L = work[rest], VALS[rest]
            work[rest] = next((v for v in L if v not in old.split("|")), L[0]) if "|" in old else L[(L.index(old) + 1) % len(L)]
        elif verb == "set": f, _, v = rest.partition(" "); work[f] = v
        elif verb == "add":
            for f in F if rest == "." else [rest]:
                stage[f] = work[f]
                if merging and f in merging[1]: merging[1].remove(f)
        elif verb == "commit":
            if merging and not merging[1] or not merging and stage != head:
                commits.append([dict(stage), [br[cur]] + ([merging[0]] if merging else [])]); br[cur] = len(commits) - 1; merging = None
        elif verb == "abort": work, stage, merging = dict(head), dict(head), None
        elif verb == "switch" and not merging:
            if rest not in br: br[rest] = br[cur]; cur = rest; continue
            new = commits[br[rest]][0]; differ = [f for f in F if head[f] != new[f] and stage[f] != new[f]]
            if all(work[f] == stage[f] == head[f] for f in differ):
                for f in differ: work[f] = stage[f] = new[f]
                cur = rest
        elif verb == "merge" and not merging and work == stage == head:
            mine, theirs = br[cur], br[rest]; A, B = past(mine), past(theirs)
            if theirs in A: continue
            if mine in B: br[cur] = theirs; work, stage = dict(commits[theirs][0]), dict(commits[theirs][0]); continue
            old, new, open_ = commits[max(A & B)][0], commits[theirs][0], []
            for f in F:
                if head[f] in (old[f], new[f]): work[f] = stage[f] = new[f]
                elif new[f] != old[f]: work[f] = head[f] + "|" + new[f]; stage[f] = None; open_.append(f)
            if open_: merging = [theirs, open_]
            else: commits.append([dict(stage), [mine, theirs]]); br[cur] = len(commits) - 1
    return {"work": work, "stage": stage, "commits": commits, "br": br, "cur": cur, "open": merging[1] if merging else None}`,
    py: (inp, acts) => `play(${JSON.stringify(inp.first.concat(acts))})`,
    out: Q => out(Q.steps[Q.steps.length - 1].s),
  });
})();
// ==== swe.vscode ====
{
// The editor: five jobs on one small file, and tools that really work on it: replace all against rename, find references, a breakpoint, a checker.
(() => {
  // line number in the file, what it says in each view. {P}: the function (the girl). {w}: only the same word
  const FILE = [[1, "Max has a list of guests.", "from shop import cart"], [4, "{P}: a girl who sells flowers.", "def {P}(item):"], [5, "On the table lies one red {w}.", "    return item[\"{w}\"]"], [8, "The sun {w}. The hat is empty.", "total = 0  # add each {w}"], [9, "Guests come, one by one.", "for item in cart:"], [10, "{P} puts the coins in the hat.", "    total += {P}(item)"], [11, "Max counts under the {w} tree.", "print(\"{w}:\", total)"]];
  const PIC = { 1: "man", 4: "woman", 5: "flower", 8: "sun", 9: "people", 10: "woman", 11: "tree" };
  const MESSY = { 8: ["The   sun {w}.The hat is empty.", "total=0 # add each {w}"], 11: ["Mxa counts under the {w} tree.", "print(\"{w}:\",totl)"] }, TIDY = { 11: ["Mxa counts under the {w} tree.", "print(\"{w}:\", totl)"] };
  const NO = FILE.map(l => l[0]), HAS = t => FILE.filter(l => l[2].includes(t)).map(l => l[0]), REFS = HAS("{P}"), WORDS = HAS("{w}"), ALL = NO.filter(n => REFS.includes(n) || WORDS.includes(n)), CART = [3, 2, 4], C = t => `<code>${t}</code>`, row = n => NO.indexOf(n) + 1;
  const JOBS = [
    { s: "name", cap: "The girl Rose is now called Lily.", e: "The girl Rose is now called Lily, in the whole play.", c: "Rename the function price to cost_of, everywhere it's used.", h: ["Two helpers can do it, but only one knows who is meant.", "Two tools can change a name, and only one of them reads the code as Python."] },
    { s: "uses", cap: "Where does the girl Rose appear?", e: "Where does the girl Rose appear? Not the flower, and not the sun.", c: "Who uses the function price? You want to change how it works.", h: ["Finding a word is easy, finding her isn't.", "A text search finds letters, but you want uses of this one function."] },
    { s: "origin", cap: "Where does it say who Rose is?", e: `You read about Rose in line ${row(10)}. Where does it say who she is?`, c: "You're reading line 10. Where does price come from?", h: ["In a play of 300 pages, you can't start at the top.", "You could scroll and search, but in a project with 400 files you wouldn't want to."] },
    { s: "inside", cap: "What's in the hat when guest three comes?", e: "Something looks odd. What is in the hat when the third guest comes?", c: "The sum looks odd. What is in total when the third item comes?", h: ["Press a line, and everybody stops there.", "No need to add prints: press the right line, and the debugger stops there."] },
    { s: "typo", cap: "Find the mistake before the rehearsal.", e: "This was written in a hurry. Find the mistake before the actors rehearse.", c: "Someone typed this in a hurry. Find the mistake before you run it.", h: ["A proofreader can check it first.", "You could run it and wait for the crash, but there's a tool that reads the file first."] },
  ];
  const LIST = [["Jump to the place where a name is made", "F12: go to definition"], ["See everybody who uses it", "Shift+F12: go to references"], ["Rename it, and check what changed", "F2: rename symbol"], ["Change three equal words at once", "Ctrl+D: select the next match too"], ["Stop a program and look at a name", "F9: breakpoint, then F5: start"], ["Have it tidied each time you save", "Setting: format on save"], ["Find any command by its name", "Ctrl+Shift+P: command palette"]];
  const words = s => ({ P: s.rep ? ["Lily", "cost_of"] : ["Rose", "price"], w: s.rep === "all" ? ["Lily", "cost_of"] : ["rose", "price"] });
  const text = (s, n, c) => { const W = words(s), M = s.messy ? MESSY : s.slip ? TIDY : {}, t = M[n] ? M[n][c] : FILE.find(l => l[0] === n)[c + 1]; return t.replace("{P}", W.P[c]).replace("{w}", W.w[c]); };
  // run it: every line it comes to, with what the names hold just before that line
  const trace = s => { const ev = []; let total = null, item = null; const at = n => ev.push([n, total, item]); at(8); total = 0; for (const p of CART) { at(9); item = p; at(10); at(5); if (s.rep === "all") return { ev, err: "KeyError: 'cost_of'", at: 5 }; total += p; } at(9); at(11); return s.messy || s.slip ? { ev, err: "NameError: name 'totl' is not defined", at: 11 } : { ev, out: `${words(s).w[1]}: ${total}` }; };
  const ask = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q), mark = (L, c) => Object.fromEntries(L.map(n => [n, c]));

  const tell = (j, h = JOBS[j].h) => [`<b>Job ${j + 1}:</b> ${JOBS[j].e} ${h[0]}`, `<b>Job ${j + 1}:</b> ${JOBS[j].c} ${h[1]}`];

  function use(s, k, add) {
    const solve = j => { const now = s.job === j && !s.done.includes(j); if (now) s.done.push(j); return now ? [` <b>Job done.</b>`, ` <b>Job done.</b>`] : s.job < 5 && !s.done.includes(s.job) ? [" The job is still open.", " This job is still open."] : ["", ""]; };
    const open = () => s.done.includes(s.job) ? ["", ""] : [" The job is still open.", " The job is still open."];
    s.stop = null; s.res = null; s.marks = {};
    if (k === "next" || /^job/.test(k)) {
      s.job = k === "next" ? [0, 1, 2, 3, 4, 5].find(j => !s.done.includes(j)) : +k.slice(3); s.rep = ""; s.messy = s.job === 4; s.slip = false; s.missed = s.broke = false; s.log.push(null);
      return add(null, s, s.job === 5 ? "Now the part that counts. Take a text or program of your own, do each of these once, and press it when it's done." : tell(s.job)[0],
        s.job === 5 ? "Reading about shortcuts doesn't help much. Open a real project in your own editor, try each one once, and press the line when it's done." : tell(s.job)[1]);
    }
    if (/^tick/.test(k)) { const n = +k.slice(4); s.ticks = s.ticks.includes(n) ? s.ticks.filter(x => x !== n) : s.ticks.concat(n); s.log.push(null); const m = LIST.length - s.ticks.length; return add(null, s, m ? `Still to do: ${m}. Doing it once with your own hands is worth more than reading it ten times.` : "All tried. Pick one, and use it every day this week until you don't think about it any more.", m ? `Still to do: ${m}. These are VS Code's keys. On a Mac, press Cmd where it says Ctrl. In PyCharm, Shift+F6 renames.` : "All tried. Learn one a week: use it until your fingers know it, then take the next."); }
    if (k === "all" || k === "ren") {
      const undo = s.rep; s.rep = ""; s.missed = s.broke = false; const all = k === "all", L = all ? ALL : REFS; s.marks = all ? mark(ALL, "wait") : { ...mark(WORDS, "dim"), ...mark(REFS, "on") }; s.log.push(L);
      s.res = { e: `${L.length} places found`, c: `${L.length} ${all ? "matches" : "references"}` };
      add(null, s, all ? `${undo ? "The old text is back. This" : "This"} way looks for the letters r-o-s-e. It finds ${ALL.length} places, but can't tell what they mean.` : undo ? "The old text is back. Somebody who knows the play reads it: the flower, the sun and the tree aren't the girl." : "Somebody who knows the play reads it: the flower, the sun and the tree have the same letters, but they aren't the girl.",
        all ? `${undo ? "After an undo, " : ""}<b>Replace all</b> compares letters. It finds <code>price</code> ${ALL.length} times: in code, in a comment, and in text between quotes.` : `${undo ? "After an undo, the" : "The"} editor's <b>language server</b> reads the file as Python. The key ${C('"price"')}, the comment and the printed text aren't this function.`,
        all ? null : ask(s, "ren", { q: { e: "Now somebody who knows the play changes only the girl's name. Which lines will change?", c: "Now Rename symbol. Which lines will it change?" }, opts: [{ e: `All ${ALL.length} lines with the word`, c: `All ${ALL.length} lines with the word price` }, { e: `Line ${row(4)}, where she is introduced`, c: "Only line 4, the definition" }, { e: `Lines ${REFS.map(row).join(" and ")}, where the girl is meant`, c: `Lines ${REFS.join(" and ")}` }], a: 2, why: { e: "She is introduced once and comes on stage once. The other three are only the same letters.", c: "The definition and the one call belong together. The other three only look the same." } }));
      s.rep = all ? "all" : "sym"; s.marks = mark(L, all ? "wait" : "ok"); const d = all ? open() : solve(0); s.res = { e: `${L.length} places changed`, c: `${L.length} lines changed` };
      return add(null, s, all ? `Fast, but read line ${row(8)}: "${text(s, 8, 0).split(".")[0]}." Everything has her new name, not only the girl.${d[0]}` : `Only the girl has a new name. The sun still rose, and the red rose is still on the table.${d[0]}`,
        all ? `Every match is changed, also the dictionary key in line 5 and the text in line 11. Neither of them is the function.${d[1]}` : `The definition and its call changed together, and nothing else did. In a real project this works across all files.${d[1]}`);
    }
    if (k === "find" || k === "refs" || k === "def") {
      const L = k === "find" ? ALL : k === "refs" ? REFS : [4], w = words(s), hits = k === "find" && s.rep === "sym" ? REFS : L; s.log.push(hits); s.marks = mark(hits, k === "find" ? "wait" : "on"); const d = k === "find" ? open() : solve(k === "refs" ? 1 : 2), nr = hits.map(row).join(", "), ln = hits.join(", ");
      s.res = { e: `Line${hits.length > 1 ? "s" : ""} ${nr}`, c: `line${hits.length > 1 ? "s" : ""} ${ln}` };
      return add(null, s, k === "find" ? `The word "${w.P[0]}" stands in ${hits.length} lines. You'd still have to read each one to see if it's the girl.${d[0]}` : k === "refs" ? `Only the girl: line ${row(4)} says who she is, in line ${row(10)} she acts. If her part changes, read those.${d[0]}` : `Straight to line ${row(4)}, where the play says who she is. No reading from the top.${d[0]}`,
        k === "find" ? `A text search finds ${C(w.P[1])} in ${hits.length} lines. It's right for words and messages, not for the question "who calls this?".${d[1]}` : k === "refs" ? `<b>Find references</b> lists the definition and every call, in all files. These are the places a change can break.${d[1]}` : `<b>Go to definition</b> jumps from the call in line 10 to ${C(`def ${w.P[1]}`)} in line 4. It usually works for libraries too, so you can read their code.${d[1]}`,
        s.rep || s.messy || s.slip ? null : k === "find" ? ask(s, "find", { q: { e: "This helper looks for the word \"Rose\", with a big or a small letter. Which lines does it find?", c: "A text search looks for <code>price</code>. Which lines does it find?" }, opts: [{ e: `Lines ${REFS.map(row).join(" and ")}, with the girl`, c: `Lines ${REFS.join(" and ")}, with the function` }, { e: `Line ${row(4)}, where the girl is introduced`, c: "Line 4, the definition" }, { e: `All ${ALL.length} lines with the word`, c: `All ${ALL.length} lines with the word` }], a: 2, why: { e: "It only compares letters, so it also brings the flower, the sun and the tree.", c: "It only compares letters, so it also brings the key, the comment and the printed text." } })
          : k === "refs" ? ask(s, "refs", { q: { e: "Now somebody who knows the play looks for the girl. How many lines does that give?", c: "Now Find references on the function. How many lines does it give?" }, opts: [`${ALL.length}`, `${REFS.length}`, "1"], a: 1, why: { e: `She is introduced in line ${row(4)} and acts in line ${row(10)}. The flower, the sun and the tree aren't the girl.`, c: "There's the definition in line 4 and the call in line 10. The other three only look the same." } })
            : ask(s, "def", { q: { e: `You are at line ${row(10)}, where Rose puts coins in the hat, and ask who she is. Where does the helper lead you?`, c: "You are at the call in line 10 and use Go to definition. Where does it jump?" }, opts: [{ e: `To line ${row(4)}, where she is introduced`, c: "To line 4, with def" }, { e: "To line 1, where the play begins", c: "To line 1, the top of the file" }, { e: `To line ${row(5)}, with the red rose`, c: "To line 5, with the key" }], a: 0, why: { e: "That's the line that says who she is. The helper goes straight there.", c: "That's where the name is made. The tool goes straight there." } }));
    }
    if (k === "save") {
      const was = s.messy, bad = was || s.slip; if (was) { s.messy = false; s.slip = true; } s.log.push(bad ? ["totl"] : []); s.marks = bad ? { 8: was ? "ok" : "", 11: "bad" } : {}; if (s.rep === "all") s.missed = true;
      s.res = bad ? { e: `Line ${row(11)}: who is "Mxa"?`, c: "line 11: F821 Undefined name `totl`", b: 1 } : { e: "Nothing to complain about", c: "0 problems" }; const d = bad ? solve(4) : open();
      return add(null, s, bad ? `The proofreader fixes the spaces and marks "Mxa", a name nobody has. Only you know who was meant.${d[0]}` : s.rep === "all" ? "The spelling is right, and every name is known. That nobody has a red Lily, the proofreader doesn't notice." : `The writing is tidy, and every name belongs to somebody.${d[0]}`,
        bad ? `The <b>formatter</b> repairs the spaces. Without running the program, the <b>linter</b> marks ${C("totl")}: no line gives that name a value.${d[1]}` : s.rep === "all" ? `The format is fine and every name is defined, so there's nothing to report. A linter doesn't know which keys your data has: that's what tests are for.` : `The format is fine, and every name that's used is defined.${d[1]}`,
        bad ? ask(s, "save", { q: { e: "Before the actors play it, can somebody find the mistake just by reading?", c: "The program isn't running. Can a tool find the mistake just by reading the file?" }, opts: [{ e: "No, you only notice it on stage", c: "No, only a run shows it" }, { e: "Yes, one of the names can't be right", c: "Yes, one of the names is never defined" }, { e: "Only if the spaces are right first", c: "Only if the spaces are right first" }], a: 1, why: { e: "You don't have to play the scene to see that a name is unknown.", c: "The checker lists all names that get a value and all that are used. One of them doesn't match." } }) : null);
    }
    const T = trace(s), end = () => T.err ? { e: s.rep === "all" ? "Stop! Nobody has a red Lily" : "Stop! Nobody is called Mxa", c: T.err, b: 1 } : { e: "Played to the end: 9 coins", c: "Output: " + T.out };
    const go = k === "run" && s.rep === "sym" && !T.err;
    const how = d => [T.err ? (s.rep === "all" ? `Line ${row(5)} asks for a red Lily, and nobody has one. So the change stops the whole evening.${d[0]}` : `All goes well until the last line. Then nobody knows who should count.${d[0]}`) : `It works to the end: 3, 2 and 4 make 9 coins.${go ? " The helper who knows who is meant changed only the girl's lines, so nothing else broke." : d[0]}`,
      T.err ? (s.rep === "all" ? `The items still have the key ${C('"price"')}, but line 5 asks for ${C('"cost_of"')}: a <code>KeyError</code>. The key was never part of the name you wanted to change.${d[1]}` : `Lines 1 to 10 run, and then line 11 uses a name that doesn't exist. In a long program you'd wait for this.${d[1]}`) : `It runs to the end and prints the sum of 3, 2 and 4.${go ? " Rename only changed the function, so the key in the data still fits." : d[1]}`];
    if (k === "run") {
      s.res = end(); s.log.push(T.err || T.out); s.marks = T.err ? { [T.at]: "bad" } : {}; if (T.err) s.broke = true;
      const [e, c] = how(open()); return add(null, s, e, c, s.rep === "all" ? ask(s, "run", { q: { e: "All five places say Lily now. What happens at the rehearsal, when the actors practise the play?", c: "All five matches are changed. What happens when you run it?" }, opts: [{ e: "It works, only the names are new", c: "It prints cost_of: 9" }, { e: "It stops in the middle", c: "It stops with an error" }, { e: "It works, but the hat has fewer coins", c: "It prints a smaller sum" }], a: 1, why: { e: "The flower on the table isn't a name. The new text asks for a thing that nobody has.", c: "One of the five was a key in the data. The data still uses the old key." } }) : null);
    }
    // a breakpoint
    const n = +k.slice(2), hits = T.ev.filter(v => v[0] === n); s.log.push(hits.map(v => [v[1], v[2]])); s.point = n; s.stops = hits.length;
    hits.forEach(([, total, item], i) => {
      s.stop = { total, item, i: i + 1 }; s.marks = { [n]: "on" }; const third = (n === 10 || n === 5) && i === 2, d = total === 5 && item === 4 ? solve(3) : ["", ""], over = n === 9 && i === 3;
      add(null, s, over ? "Stopped a fourth time, although only three guests came. Max has to look once more to see that nobody is left." : n === 5 && !i ? `Line ${row(5)} belongs to ${words(s).P[0]}'s part, so it's played each time she comes on in line ${row(10)}. Everybody stops just <b>before</b> it.` : `${i ? `Stopped a ${["", "second", "third"][i]} time <b>before</b> line ${row(n)}` : `Stopped just <b>before</b> line ${row(n)} is played`}. ${total === null ? "The hat isn't on stage yet." : third ? `The hat holds ${total}, from two guests, and the third is next.` : i ? `The hat holds only what was put in before this moment: ${total}.` : "Nobody moves, so you can look at everything."}${d[0]}`,
        over ? "A fourth stop for three items. The <code>for</code> line runs once more, finds nothing left, and the loop ends." : n === 5 && !i ? `Line 5 is inside ${C(words(s).P[1])}, so it runs each time line 10 calls it. The debugger stops just <b>before</b> it (stop 1).` : `The debugger stops <b>before</b> line ${n} runs${hits.length > 1 ? ` (stop ${i + 1})` : ""}. ${total === null ? "<code>total</code> doesn't exist yet: this line will create it." : third ? "So <code>total</code> has 3 + 2, and the third price isn't in it yet." : i ? `<code>total</code> is ${total}: only what was added before this moment.` : "You can read every name that exists now, without a single <code>print</code>."}${d[1]}`,
        n === 10 && !i && s.rep !== "all" ? ask(s, "bp", { q: { e: `The first guest brings 3 coins. You stop everything at line ${row(10)}. How many coins are in the hat?`, c: "The breakpoint is on line 10, which adds the first price, 3. What does total show at the first stop?" }, opts: ["3", "0", "9"], a: 1, why: { e: "Everything stops before the line is played, so the 3 coins are still in the guest's hand.", c: "A breakpoint stops before its line runs. The 3 will be in total after one step." } }) : null);
    });
    s.stop = null; s.res = end(); s.marks = T.err ? { [T.at]: "bad" } : {}; if (T.err) s.broke = true; const [e, c] = how(["", ""]); add(null, s, (hits.length ? "Now it goes on without stopping. " : `Line ${row(n)} is never played, so nothing stopped there. `) + e.split(". ")[0].replace(/\.?$/, "."), (hits.length ? "The program goes on. " : `Line ${n} is never reached, so the breakpoint had no effect. `) + c.split(". ")[0].replace(/\.?$/, "."));
  }
  // the texts at the start and at the end, for the job that the input begins with
  const LETTERS = { watch: { e: "Which lines get marked: all with the letters \"rose\", or only those about the girl?", c: "Which lines get marked: all with the letters <code>price</code>, or only those that use the function?" } };
  const ABOUT = [
    { ...LETTERS, task: ["Find out which lines each helper changes, and if the play still works.", "Find out which lines each tool changes, and if the program still runs."],
      got: { e: "The same letters don't always mean the same thing. Swapping a word changes all of them, and that can break the play. A helper who knows who is meant changes only her lines.", c: "<b>Replace all</b> changes letters: in code, keys, comments and text. <b>Rename symbol</b> changes one name and its uses, because the language server reads the file as Python." },
      quiz: { q: { e: "The word \"theatre\" is spelt wrong in twelve places of a play. Which helper do you ask?", c: "A message to users is spelt wrong in twelve files. Which tool do you choose?" }, opts: [{ e: "The one who knows which person is meant", c: "Rename symbol, because it never hits too much" }, { e: "The one who swaps a word everywhere", c: "Replace all, after a look at the matches" }, { e: "The one who finds where a person is introduced", c: "Go to definition, to repair it in one place" }], a: 1,
        why: { e: "A spelling mistake is about letters, and not about who is meant. So here the quick way is right. Look at the twelve places first, all the same.", c: "The mistake is in text between quotes, and that is no name that a language server can follow. Here you mean the letters, so a text search is right." } } },
    { ...LETTERS, task: ["Find out which lines each helper finds, and if the girl is in all of them.", "Find out which lines each tool finds, and if they really use the function."],
      got: { e: "Finding a word gives you every line with the same letters. Finding the girl gives you only the lines where she is meant: the ones to read when her part changes.", c: "A text search lists every match, and you have to sort them yourself. <b>Find references</b> lists the definition and the calls: the places that a change can break." },
      quiz: { q: { e: "You ask for every line about one person. The answer is a single line: the one that introduces him. What does that tell you?", c: "<b>Find references</b> shows only the definition of a function, and nothing else. What does that tell you?" }, opts: [{ e: "The helper has missed the other lines", c: "The tool has missed the calls" }, { e: "He is the most important person", c: "It's called only from inside itself" }, { e: "He never comes on stage", c: "Nothing in the project calls it by its name" }], a: 2,
        why: { e: "He is introduced, and then no line needs him. He may be left over from an older play, so ask if he can go.", c: "It may be left over from older code, so ask if it can go. First make sure that no other project and no text in a setting uses its name." } } },
    { ...LETTERS, task: ["Find out where the helper leads you when you ask who Rose is.", "Find out where the tool leads you when you ask where <code>price</code> comes from."],
      got: { e: "You don't have to read from the top. Somebody who knows the play leads you from any line with the girl to the line that says who she is.", c: "<b>Go to definition</b> jumps from a use of a name to the place where it is made. So you can follow a question through many files without searching." },
      quiz: { q: { e: "Two plays each have a girl called Rose. You point at a line of this play and ask who she is. What do you get?", c: "Two files each define a function <code>price</code>. You use go to definition on a call. Where does it jump?" }, opts: [{ e: "The Rose of this play", c: "To the function that this call uses" }, { e: "The Rose who was written down first", c: "To the first price in the project" }, { e: "Both, because the name is the same", c: "To both, because the name is the same" }], a: 0,
        why: { e: "You asked about the person in your line, not about the name. Only a search for the word would bring you both.", c: "The language server follows the names as Python does: what this file defines or imports. Only a text search would show you both." } } },
    { task: ["Find out how many coins are in the hat each time everybody stops.", "Find out what <code>total</code> holds each time the program stops."],
      watch: { e: "The line where everybody stops: is this guest's money in the hat already, or not yet?", c: "The line where it pauses: does <code>total</code> already have this price in it, or not yet?" },
      got: { e: "Stop the play just before a line, and you can look at everything as it is at that moment. The end only shows that something went wrong, not where.", c: "A breakpoint pauses the program just before its line runs. Then you can read every value at that moment, in each round of a loop, without adding a single <code>print</code>." },
      quiz: { q: { e: "Guests put coins in a hat, one after another. Then somebody counts them. You want to look into the full hat. Where do you stop the play?", c: "A loop adds prices to <code>total</code>. You want to see <code>total</code> with all of them in it. Where do you set the breakpoint?" }, opts: [{ e: "Just before the last guest's coins go in", c: "On the line that adds a price" }, { e: "Just before the counting", c: "On the first line after the loop" }, { e: "Just before the first guest comes", c: "On the line that sets total to 0" }], a: 1,
        why: { e: "A stop comes before its line. If you stop at the last guest, those coins aren't in the hat yet.", c: "A breakpoint stops before its line runs. On the adding line, the last price would still be missing at the last stop." } } },
    { task: ["Find out who notices the mistake, and how early.", "Find out which tool notices the mistake, and how early."],
      watch: { e: "The last line: who notices the mistake, and how early?", c: "Line 11: which tool notices the mistake, and how early?" },
      got: { e: "A name that nobody has can be found just by reading. On stage it only shows up when its line comes, after all the work. So let somebody read the play first.", c: "A linter finds a name that was never defined, without running anything. A run only shows it when that line is reached. So let the tools check each time you save." },
      quiz: { q: { e: "The proofreader finds nothing wrong. But a line says \"The sun sets\", and it should say \"rises\". Why wasn't it marked?", c: "A function should add two numbers, but it says <code>a - b</code>. The linter reports 0 problems. Why?" }, opts: [{ e: "The proofreader only looks at names", c: "A linter only looks at names" }, { e: "The proofreader has to read it twice", c: "It only checks functions that are called" }, { e: "The sentence itself is good English", c: "The line itself is good Python" }], a: 2,
        why: { e: "A proofreader sees if the words are right, but not what you wanted to say. For that, somebody has to play the scene and compare.", c: "A linter knows the rules of the language, not what you wanted. A test that knows the right answer finds such a mistake." } } },
  ];
  PLAY({
    id: "swe.vscode",
    name: { e: "Five small jobs on a stage play", c: "Which editor tool does this job?" },
    aim: { e: "See why a helper who knows who is meant does better than one who only sees letters.", c: "Pick the right editor tool for a job: replace, rename, find references, breakpoint or linter." },
    link: { e: "The play is your code, and the girl is a function. Swapping the word is \"replace all\", the helper who knows her is \"rename\". The rehearsal is running the program.", c: "An editor reads your file as code, not as letters. So it can jump to where a name is made, show who uses it, and rename it without touching the rest." },
    story: { e: "A play with a girl called Rose. The word also means a flower, and the sun rose too. There are five jobs, and a helper for each.", c: "A small file, five jobs, and tools that many editors have. They really work on this file, so a wrong choice really breaks it." },
    task: ({ job }) => ({ e: ABOUT[job].task[0], c: ABOUT[job].task[1] }),
    press: { e: "Press a line of the play. When the actors practise, they stop just before that line.", c: "Press a line of the program to put a breakpoint on it: the program pauses just before that line." },
    watch: ({ job }) => ABOUT[job].watch,
    got: ({ job }) => ABOUT[job].got,
    quiz: ({ job }) => ABOUT[job].quiz,
    second: ["Editor", "tool"],
    start: { job: 0, first: ["all", "run", "ren", "run"] },
    turn: { inp: { job: 1, first: ["find", "refs", "job2", "def"] }, e: "Two other jobs: find the girl, and find the line that says who she is. Where does each helper lead you?", c: "Two other jobs: who uses <code>price</code>, and where does it come from? Which lines does each tool find?" },
    tries: [
      { n: { e: "Look into the hat", c: "Stop at line 10" }, inp: { job: 3, first: ["bp10"] } },
      { n: { e: "Written in a hurry", c: "Run, then lint" }, inp: { job: 4, first: ["run", "save"] } },
    ],
    random(r) { const T = ["all", "ren", "find", "refs", "def", "save", "run", "bp5", "bp8", "bp9", "bp10", "bp11"]; return { job: Math.floor(r() * 5), first: [1, 2, 3].map(() => T[Math.floor(r() * T.length)]) }; },
    hint: { e: "Press a line to stop the rehearsal just before it. Under Details, you can choose another job.", c: "Press a line to put a breakpoint on it. Empty lines aren't shown, so the numbers jump. Under Details, you can choose another job." },
    run(inp, add) {
      const s = { job: inp.job, rep: "", messy: inp.job === 4, slip: false, marks: {}, res: null, stop: null, point: 0, stops: 0, done: [], ticks: [], asked: [], log: [], missed: false, broke: false };
      add(null, s, ...(inp.job || inp.first[0] !== "all" ? tell(inp.job) : tell(0, ["First the quick way: swap the word everywhere.", "First the quick way: find and replace, as in any text program."])));
      for (const k of inp.first) use(s, k, add);
      return s.log;
    },
    act: (s, k, add) => use(s, k, add),
    acts(s, { code }) {
      const few = [["all", "ren", "run"], ["find", "refs", "def"], ["find", "def", "refs"], ["run", "save"], ["run", "save", "find"], []][s.job].slice(0, s.done.includes(s.job) ? 2 : 3);
      const b = (k, e, c, ic) => ({ k, n: { e, c }, ic: code ? "" : ic, more: !few.includes(k) }), next = s.done.includes(s.job) || s.job === 5 ? s.done.length < 5 || s.job !== 5 : false;
      const nx = next ? [{ k: "next", n: { e: s.done.length < 5 ? "Next job" : "Now on your own text", c: s.done.length < 5 ? "Next job" : "Your own editor" }, ic: "fwd" }] : [];
      return (s.job === 5 ? [] : [b("all", "Swap the word", "Replace all", "repeat"), b("ren", "Rename the girl", "Rename symbol", "write"), b("find", "Find the word", "Search text", "search"), b("refs", "Find the girl", "Find references", "find"), b("def", "Who is she?", "Go to definition", "target"), b("save", "Proofread it", "Format and lint", "check"), b("run", "Rehearse it", "Run", "play")]).concat(nx);
    },
    draw(s, { code }) {
      const c = code ? 1 : 0, J = JOBS[s.job];
      return [
        { t: "cells", k: "jobs", more: true, can: "Press a number to choose a job", items: JOBS.map((j, i) => ({ v: i + 1, sub: j.s, tap: "job" + i, lbl: `Job ${i + 1}: ${code ? j.c : j.e}`, cls: i === s.job ? "on" : s.done.includes(i) ? "ok" : "" })).concat({ v: "6", sub: "you", tap: "job5", lbl: "Try it yourself", cls: s.job === 5 ? "on" : "" }) },
        J ? { t: "lines", k: "file", prose: !code, cap: code ? `bill.py, job ${s.job + 1}: ${J.c}` : `Job ${s.job + 1}: ${J.cap}`, items: NO.map(n => ({ k: "l" + n, pic: code ? undefined : PIC[n], v: `${code ? String(n).padStart(2) : row(n) + "."} ${text(s, n, c)}${!code && s.stop && n === s.point ? `\n${s.stop.total === null ? "There is no hat yet." : `In the hat: ${s.stop.total}.`} ${s.stop.item === null ? "No guest is here yet." : `${n === 9 || n === 11 ? "The last guest had" : "This guest has"}: ${s.stop.item}.`}` : ""}`, cls: s.marks[n] || "", ...(n >= 5 ? { tap: "bp" + n, lbl: code ? `Breakpoint at line ${n}: ${text(s, n, c).trim()}` : `Stop before line ${row(n)}: ${text(s, n, c)}` } : {}) })) }
          : { t: "lines", k: "list", prose: true, can: "Press the ones you have tried", cap: `${code ? "In your own editor (VS Code)" : "On a real text of your own"}. Tried: ${s.ticks.length} of ${LIST.length}`, items: LIST.map((x, i) => ({ k: "t" + i, v: (s.ticks.includes(i) ? "Done: " : "") + x[c], tap: "tick" + i, cls: s.ticks.includes(i) ? "ok" : "" })) },
        !J ? null : s.stop ? { t: "vars", k: "vars", more: !code, cap: code ? "Paused: the names right now" : "Everybody stands still", items: [[code ? "total" : "In the hat", s.stop.total === null ? (code ? "not defined" : "no hat yet") : s.stop.total, "on"], [code ? 'item["price"]' : (s.point === 9 || s.point === 11 ? "The last guest brought" : "This guest brings"), s.stop.item === null ? (code ? "not defined" : "nobody yet") : s.stop.item]] }
          : { t: "text", k: "res", more: true, v: s.res ? (code ? s.res.c : s.res.e) : code ? "No tool used yet" : "Nobody has done anything yet", cls: s.res && s.res.b ? "bad" : "" },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Do all five jobs, each with the right helper", c: "Finish all five jobs" }, hint: { e: "Each job asks for something else: her lines, her first line, one moment, or a wrong word.", c: "Each job asks for something else: the uses, the definition, one moment, or an unknown name." }, how: { e: "It lets the one who knows the play find her lines and her introduction. It stops at line 6 to look into the hat, and lets the proofreader look for the wrong word.", c: "It uses find references, go to definition, a breakpoint on line 10, and the linter. Each tool answers the one question that its job asks." }, ok: x => x.s.done.length === 5, by: { acts: ["next", "refs", "next", "def", "next", "bp10", "next", "save"] } },
      { n: { e: "Spoil the play so that the proofreader finds nothing wrong, and then show it", c: "Break the program with a change the linter doesn't notice, and prove it" }, hint: { e: "The proofreader only asks if a name is known. Which helper also changes the flower?", c: "The linter only checks that names are defined. Which tool also changes the key?" }, how: { e: "It swaps the word everywhere. Every name is known, so the proofreader marks nothing. But nobody has a red Lily, so the rehearsal stops.", c: "It replaces all matches, also the key in line 5. Every name is defined, so the linter reports nothing. But the run stops with a KeyError." }, ok: x => x.s.missed && x.s.broke, by: { acts: ["all", "save", "run"] } },
      { n: { e: "Three guests come. Find the line where everything stops four times", c: "The cart has 3 items. Find the line where a breakpoint stops 4 times" }, hint: { e: "Which line is played once more, to see that no other guest is coming?", c: "Which line runs once more, to see that no item is left?" }, how: { e: "It stops at line 5, \"Guests come, one by one\". That line is played before each of the three guests, and once more to see that nobody is left.", c: "It sets the breakpoint on line 9, the for line. It runs before each of the 3 items, and once more to find that none is left." }, ok: x => x.s.stops === 4 && x.s.stop === null, by: { acts: ["bp9"] } },
    ],
    think: ["Do you mean the <b>letters</b> or the <b>thing</b>? Search finds letters. References and rename know which thing is meant.", "Before you change a function, look at everybody who uses it. Then you know what can break.", "Want to know what a program is doing? Stop it and look, before you guess.", "Checks are most useful early: on save, before a commit, and once more on the shared server."],
    life: ["Teams keep the settings for the formatter and the linter in one file, <code>pyproject.toml</code>. Then every laptop checks by the same rules.", "Pre-commit hooks run the same checks each time you commit, so mistakes that a tool can find rarely reach a reviewer.", "A new colleague finds their way in a big project with \"go to definition\" and \"find references\"."],
    map: [["The girl called Rose", "The function <code>price</code>"], ["The flower, the sun that rose, the rose tree", "The same word in a key, a comment, a string"], ["Someone who has read the play", "The language server"], ["Everybody stands still before a line", "A breakpoint"], ["The hat", "The variable <code>total</code>"], ["The proofreader", "The formatter and the linter"], ["The rehearsal", "Running the program or its tests"]],
    limit: "In a play, the lines come once and in order. In a program, a loop or a call brings lines back. The tools here know only this one file. A real editor works on whole projects, and in Python it can still miss a use that is only decided while the program runs, so read the changes and run the tests after a rename. The keys on the list are the usual ones in VS Code, and you can change them.",
    pre: R`import ast, builtins, re, sys, types
SRC = ${JSON.stringify([...Array(11)].map((_, i) => { const l = FILE.find(x => x[0] === i + 1); return l ? l[2].replace(/\{.\}/, "price") : ""; }).join("\n"))}
FAST = SRC.replace("total = 0  #", "total=0 #").replace('"price:", total', '"price:",totl')
class Item(dict): pass
def refs(src, name):
    return sorted({n.lineno for n in ast.walk(ast.parse(src)) if getattr(n, "id", getattr(n, "name", None)) == name and isinstance(n, (ast.Name, ast.FunctionDef))})
def run(src, stop=None):
    seen, out = [], []
    g = {"__name__": "bill", "print": lambda *a: out.append(" ".join(map(str, a)))}
    def tr(f, e, a):
        if f.f_code.co_filename != "<bill>": return None
        if e == "line" and f.f_lineno == stop:
            item = f.f_locals.get("item") or g.get("item"); seen.append([g.get("total"), item and item["price"]])
        return tr
    shop = types.ModuleType("shop"); shop.cart = [Item(price=p) for p in ${JSON.stringify(CART)}]
    old, keep = sys.gettrace(), sys.modules.get("shop"); sys.modules["shop"] = shop
    try: code = compile(src, "<bill>", "exec"); sys.settrace(tr); exec(code, g)
    except Exception as x: out = [f"{type(x).__name__}: {x}"]
    finally:
        sys.settrace(old); sys.modules.pop("shop")
        if keep: sys.modules["shop"] = keep
    return seen if stop else out[0]
def play(job, keys):
    src, name, log, done = FAST if job == 4 else SRC, "price", [], set()
    for k in keys:
        if k == "all" or k == "ren":
            src = src if name == "price" else src.replace("cost_of", "price"); L = [i + 1 for i, l in enumerate(src.split("\n")) if "price" in l] if k == "all" else refs(src, "price")
            src = "\n".join(l.replace("price", "cost_of") if i + 1 in L else l for i, l in enumerate(src.split("\n"))); name = "cost_of"; log.append(L)
        elif k == "find": log.append([i + 1 for i, l in enumerate(src.split("\n")) if name in l])
        elif k == "refs": log.append(refs(src, name))
        elif k == "def": log.append([n.lineno for n in ast.walk(ast.parse(src)) if isinstance(n, ast.FunctionDef)])
        elif k == "save":
            names = [n for n in ast.walk(ast.parse(src)) if isinstance(n, ast.Name)]; known = {n.id for n in names if isinstance(n.ctx, ast.Store)} | {name, "cart", "item"} | set(dir(builtins))
            log.append(sorted({n.id for n in names} - known)); src = src.replace("total=0 #", "total = 0  #").replace('",totl', '", totl')
        elif k == "run": log.append(run(src))
        elif k[:2] == "bp": log.append(run(src, int(k[2:])))
        else:
            log.append(None)
            if k[:3] == "job": job = int(k[3:])
            elif k != "next": continue
            else: job = next(j for j in range(6) if j not in done)
            src, name = FAST if job == 4 else SRC, "price"
        if (job, k) in ((0, "ren"), (1, "refs"), (2, "def"), (3, "bp10"), (3, "bp5"), (4, "save")): done.add(job)
    return log`,
    py: (inp, acts) => `play(${inp.job}, ${JSON.stringify(inp.first.concat(acts))})`,
    out: Q => Q.steps[Q.steps.length - 1].s.log,
  });
})();
}
// ==== swe.clean ====
// Clean code: a price sheet that works, until one rule changes. Tidy it or not, change it, and see who pays the wrong price.
(() => {
  const TIDY = ["names", "once", "guard"], PEOPLE = [
    { who: "Mia", loyal: true, items: [25, 15], gift: false, e: "member", c: "loyal", pic: "woman" },
    { who: "Omar", loyal: false, items: [120, 80], gift: false, e: "big order", c: "big order", pic: "man" },
    { who: "Tom", loyal: false, items: null, gift: false, e: "buys nothing", c: "None", pic: "person" },
    { who: "Lea", loyal: true, items: [40], gift: true, e: "member, box", c: "loyal, gift", pic: "child" }];
  const TASK = { loyal: { e: "club members", c: "loyal customers" }, big: { e: "big orders", c: "big orders" } };
  const has = (inp, k) => inp.tidy.includes(k), spots = inp => has(inp, "once") ? ["big", "m"] : ["big", "m1", "m2"], r2 = x => Math.round(x * 100) / 100;
  const right = inp => inp.task === "big" ? ["big"] : has(inp, "once") ? ["m"] : ["m1", "m2"];
  // the program itself, line by line: [indent, text, tag]
  function build(inp) {
    const N = has(inp, "names"), O = has(inp, "once"), G = has(inp, "guard"), o = N ? "order" : "o", f = N ? "is_loyal_customer" : "f", T = N ? "total" : "t", b = G ? 1 : 2, L = [];
    const x = k => inp.change.includes(k) ? "0.8" : "0.9", d = k => inp.change.includes(k) ? "0.20" : "0.10", BD = N ? "BIG_ORDER_DISCOUNT" : "D1", LD = N ? "LOYALTY_DISCOUNT" : "D2", BO = N ? "BIG_ORDER" : "X", GB = N ? "GIFT_BOX" : "Y";
    const p = (i, t, tag) => L.push([i, t, tag]);
    if (O) { p(0, `${BD} = ${d("big")}`, "big"); p(0, `${LD} = ${d("m")}`, "m"); p(0, `${BO}, ${GB} = 100, 5`); p(0, ""); }
    p(0, `def ${N ? "order_total" : "proc"}(${o}, ${f}):`, "def");
    if (G) { p(1, `if not ${o}:`, "empty"); p(2, "return 0", "zero"); } else p(1, `if ${o}:`, "empty");
    p(b, `${T} = sum(${o}["items"])`, "sum"); p(b, `if ${T} > ${O ? BO : 100}:`, "ifbig"); p(b + 1, O ? `${T} *= 1 - ${BD}` : `${T} = ${T} * ${x("big")}`, O ? "dobig" : "big");
    if (O) { p(b, `if ${o}["gift"]:`, "ifgift"); p(b + 1, `${T} += ${GB}`, "gift"); p(b, `if ${f}:`, "ifm"); p(b + 1, `${T} *= 1 - ${LD}`, "dom"); }
    else { p(b, `if ${f}:`, "ifm"); p(b + 1, `${T} = ${T} * ${x("m1")}`, "m1"); p(b, `if ${o}["gift"]:`, "ifgift"); p(b + 1, `if ${f}:`, "ifm2"); p(b + 2, `${T} = ${T} + 5 * ${x("m2")}`, "m2"); p(b + 1, "else:"); p(b + 2, `${T} = ${T} + 5`, "gift"); }
    p(b, `return round(${T}, 2)`, "ret"); if (!G) { p(1, "else:"); p(2, "return 0", "zero"); }
    return L;
  }
  const at = (L, t) => L.findIndex(l => l[2] === t) + 1, text = L => L.map(l => "    ".repeat(l[0]) + l[1]).join("\n");
  // how deep the "if inside if" goes, counted in the program's own indents
  const deep = L => Math.max(...L.map(l => l[0])) - 1;
  // what one customer pays, and the tags of the lines that ran
  function price(p, inp, ch) {
    const O = has(inp, "once"), k = s => ch.includes(s) ? .8 : .9, run = ["empty"]; if (!p.items) return { v: 0, run: run.concat("zero") };
    let t = p.items.reduce((a, b) => a + b, 0); run.push("sum", "ifbig"); if (t > 100) { t *= k("big"); run.push(O ? "dobig" : "big"); }
    if (O) { run.push("ifgift"); if (p.gift) { t += 5; run.push("gift"); } run.push("ifm"); if (p.loyal) { t *= k("m"); run.push("dom"); } }
    else { run.push("ifm"); if (p.loyal) { t *= k("m1"); run.push("m1"); } run.push("ifgift"); if (p.gift) { run.push("ifm2"); if (p.loyal) { t += 5 * k("m2"); run.push("m2"); } else { t += 5; run.push("gift"); } } }
    return { v: r2(t), run: run.concat("ret") };
  }
  // the same sheet in everyday words: [indent, words, tags of the program lines it stands for, spot]
  function sheet(inp) {
    const N = has(inp, "names"), O = has(inp, "once"), G = has(inp, "guard"), b = G ? 0 : 1, L = [], q = k => inp.change.includes(k) ? "20%" : "10%";
    if (O) L.push([0, `${N ? "Big order discount" : "d1"} = ${q("big")}`, ["dobig"], "big"], [0, `${N ? "Club discount" : "d2"} = ${q("m")}`, ["dom"], "m"]);
    if (G) L.push([0, "Nothing bought: it costs 0. Done.", ["zero"]], [0, "Add it all up.", ["sum"]]); else L.push([0, "If something is bought: add it all up.", ["sum"]]);
    const big = N ? "Big order (over 100)" : "Over 100", m = N ? "Club member" : "C";
    if (O) L.push([b, `${big}: ${N ? "big order discount" : "minus d1"}.`, ["dobig"]], [b, `${N ? "Gift box" : "G"}: plus 5.`, ["gift"]], [b, `${m}: ${N ? "club discount" : "minus d2"}.`, ["dom"]]);
    else L.push([b, `${big}: ${q("big")} off.`, ["big"], "big"], [b, `${m}: ${q("m1")} off.`, ["m1"], "m1"], [b, `${N ? "Gift box" : "G"}:`, []], [b + 1, `${N ? "club member" : "if C"}: plus 5 with ${q("m2")} off`, ["m2"], "m2"], [b + 1, `${N ? "everyone else" : "if not"}: plus 5`, ["gift"]]);
    if (!G) L.push([0, "If not: it costs 0.", ["zero"]]);
    return L;
  }
  const TX = { names: { e: "Say what it means", c: "Clear names" }, once: { e: "Each rule in one place", c: "One named constant" }, guard: { e: "Easy case first", c: "Guard clause" } };
  // what the learner saw depends on how tidy the sheet is: one place for each rule, clear names, both, or neither
  const GOT = {
    none: { e: "One rule stood in two places, and two rules used the same number. So a small change was easy to get wrong. Give each rule one place and a clear name first, and the change becomes easy.", c: "One rule was written twice, and two rules used the same value. So a small change was easy to get wrong. Give each rule one named constant first, and the change becomes one edit." },
    names: { e: "The words say whose discount it is, but the club's rule still stands in two places. Change only one of them, and some prices are wrong. So give each rule one place as well.", c: "The names say what each part is for, but the loyalty rule is still written twice. Change only one copy, and some totals are wrong. So move each rule into one constant as well." },
    once: { e: "Each rule has one place now, but d1 and d2 don't say whose discount they are. One place is only half of it: the words must also say what the number is for.", c: "Each rule is one constant now, but <code>D1</code> and <code>D2</code> don't say which is which. One place is only half of it: the name must also say what the number means." },
    both: { e: "Each rule has one place, and the words say what it is. So a new rule means one change, and nobody has to search or guess.", c: "Each rule is one constant with a clear name. So a new rule means one edit, and nobody has to search or guess." },
  };
  const PLACES = { q: { e: "Ten helpers each carry a note with the price of bread, and it will change soon. Which first step makes that change safe?", c: "The delivery fee <code>4.9</code> stands in 14 files, and it will change soon. Which first step makes that change safe?" },
    opts: [{ e: "Tell all ten in time, and ask if they changed it", c: "Replace every 4.9 with the new number" }, { e: "Let everyone write today's date next to the price", c: "Put a comment next to each copy: \"change all 14\"" }, { e: "Hang up one list for all, and drop the notes", c: "Move it into one constant with a clear name" }], a: 2,
    why: { e: "Then there is only one price to change. With ten notes, sooner or later somebody forgets one, and a customer pays the wrong price.", c: "Then the change is one edit, and no copy can be forgotten. Another 4.9 in those files may be a different rule, so replacing them all could break it." } };
  const WORDS = { q: { e: "A note at the top of a long sheet says: \"d2 is the club discount\". What would help a reader of the last line most?", c: "<code>D2 = 0.10  # loyalty discount</code> stands at the top of a long file. What would help a reader near the end most?" },
    opts: [{ e: "A longer note at the top", c: "A longer comment at the top" }, { e: "The words \"club discount\" in the last line itself", c: "The name LOYALTY_DISCOUNT instead of D2" }, { e: "A second sheet that explains all of the short names", c: "A separate page that explains all short names" }], a: 1,
    why: { e: "A note stands in one place only, and has to be found first. Clear words are there in every line that uses the number.", c: "A comment stands in one line only. A clear name goes along to every line that uses the number, so nobody has to look it up." } };
  PLAY({
    id: "swe.clean",
    name: { e: "One rule changes. Who pays the wrong price?", c: "Change one rule in messy or clean code" },
    aim: { e: "See why a rule that stands in two places makes a small change go wrong.", c: "See why clear names and one place for each rule make a change safe." },
    link: { e: "The price sheet is your code. \"C\" is a bad name, and a rule in two places is duplicated code. Tidying the sheet without changing a price is called refactoring.", c: "Code is read far more often than written. Clear names and one place for each rule don't change what it does, but they make the next change small and safe." },
    story: ({ tidy }) => tidy.length ? { e: "A bakery's price sheet tells helpers what to charge. It was hard to read, so somebody tidied it. Now one discount has to change.", c: "This function was hard to read, so somebody cleaned it. Now one discount changes, and the code has to be edited." }
      : { e: "A bakery's price sheet tells helpers what to charge. It works, but it's hard to read. Now one discount has to change.", c: "This function returns the right totals, but it's hard to read. Now one discount changes, and somebody has to edit the code." },
    task: { e: "Find out if every price is still right after the change, and how many lines had to change.", c: "Find out if every total is still right after the change, and how many numbers had to change." },
    press: { e: "Press a line with 10% to make it 20%. Press it again to change it back.", c: "Press a line with a number to change that number in the code. Press it again to change it back." },
    watch: { e: "Compare the two columns of prices. Where they differ, which line of the sheet made the mistake?", c: "Compare the two columns of totals. Where they differ, which line of the code made the mistake?" },
    got: inp => GOT[has(inp, "once") ? has(inp, "names") ? "both" : "once" : has(inp, "names") ? "names" : "none"],
    quiz: inp => has(inp, "once") && !has(inp, "names") ? WORDS : PLACES,
    start: { task: "loyal", tidy: [], change: ["m1"] },
    turn: { inp: { task: "big", tidy: ["names", "once"], change: ["big"] }, e: "Now the sheet is tidied first, and big orders get 20% off. How many lines have to change this time?", c: "Now the code is cleaned first, and big orders get 20% off. How many numbers have to change this time?" },
    inputs: [
      { k: "task", n: { e: "Who gets 20% now?", c: "Discount that changes" }, t: "pick", opts: [["loyal", { e: "Club members", c: "Loyal customers" }], ["big", { e: "Big orders", c: "Big orders" }]] },
      { k: "tidy", n: { e: "Tidy the sheet", c: "Clean the code" }, t: "many", opts: TIDY.map(k => [k, TX[k]]) },
    ],
    fix(n, key) {   // the two copies of the member rule become one, or the one becomes two again
      const s = spots(n), c = n.change, all = c.includes("m") || c.includes("m1") && c.includes("m2");
      n.change = s.filter(k => c.includes(k) || all && k[0] === "m"); return n;
    },
    tries: [
      { n: { e: "Change every 10%", c: "Replace all 0.9" }, inp: { task: "loyal", tidy: [], change: ["big", "m1", "m2"] } },
      { n: { e: "One place, no clear words", c: "Constants with bad names" }, inp: { task: "loyal", tidy: ["once"], change: ["big"] } },
    ],
    random(r) { const n = { task: r() < .6 ? "loyal" : "big", tidy: TIDY.filter(() => r() < .5), change: [] }; n.change = spots(n).filter(() => r() < .5); return n; },
    hint: { e: "Press a line with 10% on the sheet to change it to 20%, and again to change it back.", c: "Press a number in the picture to change it, and again to change it back. The buttons clean the code without changing what it does." },
    code: inp => text(build(inp)),
    run(inp, add) {
      const L = build(inp), s = { pay: [], now: null, tags: [], phase: "old" }, n = inp.change.length, G = TASK[inp.task], good = right(inp), messy = !has(inp, "names"), P = good.length, D = deep(L);
      const want = PEOPLE.map(p => price(p, inp, good).v), old = PEOPLE.map(p => price(p, inp, []).v), res = PEOPLE.map(p => price(p, inp, inp.change).v), tidied = inp.tidy.length;
      add(null, s, tidied ? "The sheet was tidied. Every price stayed exactly as it was: good tidying only changes how it reads." : "Today every price is right. But the sheet is hard to read: nobody says what C and G mean, and 10% stands there three times.", tidied ? "The code was cleaned first, and every total stayed the same. That is refactoring: new shape, same behaviour." : n ? "Before the change, every total was right. But nothing in the code says what <code>f</code> and <code>0.9</code> mean." : "Today every total is right. But what do <code>f</code> and <code>0.9</code> mean? The next reader has to work it out.");
      s.phase = "new";
      add(null, s, `New rule: ${G.e} get 20% off, not 10%. ${n ? `Someone changed the sheet in ${n === 1 ? "one place" : n + " places"}. Was that right?` : "Nobody has changed the sheet yet."}`, `New rule: 20% for ${G.c}. ${n ? `${n === 1 ? "One number was" : n + " numbers were"} changed in the code. Now run it for four customers.` : "No number in the code was changed yet."}`);
      PEOPLE.forEach((p, i) => {
        const R = price(p, inp, inp.change), w = want[i], ok = R.v === w, by = ok ? "" : R.v > w ? "too much" : "too little"; s.now = i; s.tags = R.run; s.pay.push(R.v);
        const pool = [...new Set([w, R.v, old[i], r2(w * .8), r2(w * .9)])].slice(0, 3).sort((a, b) => a - b);
        const ask = i === 1 ? { q: { e: "Omar is no club member. His cakes cost 200 together, and that is over 100. What will he pay?", c: "Omar isn't loyal, and his items add up to 200. What will the function return?" }, opts: pool.map(String), a: pool.indexOf(R.v), why: inp.change.includes("big") ? { e: "The 10% for big orders was changed to 20%, so he pays 160. Two rules can start with the same number.", c: "The big-order number was changed, so he gets 20% off. Two rules can share a value by chance." } : { e: "His 10% belongs to big orders, and nobody changed that one.", c: "Only the big-order discount applies to him, and that one still says 10%." } }
          : i === 0 && inp.task === "big" ? { q: { e: "Mia is a club member, and her cakes cost 40 together. The new rule is for big orders. What will she pay?", c: "Mia is loyal, and her items add up to 40. The big-order discount was the one to change. What will the function return?" }, opts: ["32", "36", "40"], a: ["32", "36", "40"].indexOf(String(R.v)), why: ok ? { e: "Her order isn't big, so only the club's rule counts for her. It still says 10%: 40 − 4 = 36.", c: "Only the loyalty discount applies to her, and it still says 10%: 40 − 4 = 36." } : { e: "The club's 10% was changed to 20%, so she gets 8 off. But the new rule was for big orders.", c: "The loyalty number was changed, so she gets 20% off. But the new rule was for big orders." } }
          : i === 3 && inp.task === "loyal" ? { q: { e: "Lea is a member and wants a gift box. Will her price be right?", c: "Lea is loyal and wants a gift box. Will her total be right?" }, opts: [{ e: "Yes, exactly right", c: "Yes, exactly right" }, { e: "No, she pays too much", c: "No, it's too high" }, { e: "No, she pays too little", c: "No, it's too low" }], a: ok ? 0 : R.v > w ? 1 : 2, why: ok ? { e: "Every place that holds the members' rule was changed, so the gift box is right too.", c: "Every place that holds this rule was changed." } : { e: P > 1 ? "The members' 10% is written in two places: for the cake and for the box. They must both change." : "The members' rule still says 10%.", c: P > 1 ? "The rule lives in two places, and they weren't both changed. That's the bug from the start of this lesson." : "The loyalty constant still says 0.10." } } : null;
        const why = !p.items ? [has(inp, "guard") ? 'One line is enough for him: "Nothing bought: it costs 0. Done."' : "To find out what happens now, you have to go to the very last line.", has(inp, "guard") ? "The guard clause returns at once. The rest can forget about empty orders." : "The answer for an empty order is in the <code>else</code> at the very end, far from its <code>if</code>."]
          : ok ? [p.who === "Omar" && inp.task === "big" ? "The line for big orders has the new number." : p.loyal && inp.task === "loyal" ? (p.gift ? "Both the cake and the box got the new discount." : "The line for members has the new number.") : `The new rule isn't about ${p.who === "Omar" ? "big orders" : p.gift ? "the club" : "members"}, so this price must stay the same.`, p.who === "Omar" && inp.task === "big" ? "The big-order line ran, and it holds the new discount." : p.loyal && inp.task === "loyal" ? "Every line that ran for this order uses the new discount." : "This order isn't touched by the new rule, so its total must stay as it was."]
            : [inp.task === "loyal" && p.gift && inp.change.includes("m1") !== inp.change.includes("m2") ? "The cake and the box have a 10% each, and only one was changed." : p.who === "Omar" && inp.task === "loyal" ? "That 10% was for big orders. It looked the same, but it's another rule." : inp.change.includes("big") && inp.task === "loyal" && !inp.change.some(k => k[0] === "m") ? "The wrong 10% was changed: the club's rule is still the old one." : inp.task === "big" && p.loyal ? "The club's 10% was changed, but the new rule is only about big orders." : "The line that decides this price wasn't changed.", inp.task === "loyal" && p.gift && inp.change.includes("m1") !== inp.change.includes("m2") ? "The rule is written twice, and only one copy was changed." : p.who === "Omar" && inp.task === "loyal" ? "That number was the big-order discount. Same value, different rule." : inp.task === "big" && p.loyal ? "A loyalty number was changed, but the new rule is about big orders." : "The number that decides this total wasn't changed."];
        add(R.run.map(t => at(L, t)), s, `${p.who} pays ${R.v}${ok ? "" : `, ${by}: ${w} is right`}. ${why[0]}`, `<code>${at(L, "def") && L[at(L, "def") - 1][1].slice(4).split("(")[0]}</code> returns ${R.v}${ok ? "" : ` instead of ${w}`}. ${why[1]}`, ask);
      });
      s.now = null; s.tags = []; s.phase = "end"; const bad = res.filter((v, i) => v !== want[i]).length, same = !n;
      const ask = has(inp, "once") ? { q: { e: "Both discounts started at 10%. Should they share one line at the top?", c: "Both constants started at 0.10. Should they become one constant?" }, opts: [{ e: "Yes, one line is always better", c: "Yes, no number should appear twice" }, { e: "No, they are two rules", c: "No, they are two rules" }], a: 1, why: { e: "The new rule changes one and leaves the other alone. With one shared line, you couldn't do that.", c: "They had the same value by chance, but they change for different reasons. One shared constant would tie them together." } }
        : { q: { e: "At first, 10% stood on this sheet three times. Which of them should be joined into one?", c: "At first, 0.9 stood in this code three times. Which copies should become one constant?" }, opts: [{ e: "All three", c: "All three" }, { e: "The two for members", c: "The two for loyalty" }, { e: "None of them", c: "None of them" }], a: 1, why: { e: "The cake and the box follow the same club rule, so they always change together. Big orders have their own rule.", c: "Those two are one rule written twice, so they always change together. The big-order number is another rule with the same value." } };
      add(null, s, same ? `No 10% was changed, so every price is still the old one. ${tidied ? "That's how tidying should be." : "The new rule isn't on the sheet yet."}` : bad ? `${bad === 1 ? "One customer pays" : bad + " customers pay"} a wrong price. ${P > 1 ? "The club's rule stands in two places, and a third line has the same number for another rule. If each rule stood in one place, with clear words, one change would be enough." : messy ? "The sheet doesn't say clearly which line is for which rule, so it's easy to change the wrong one." : "The words now say whose discount each line is. Only the right one should say 20%."}` : `Every price is right. ${P > 1 ? "But the helper had to find two places, and leave a third alone." : messy ? "But without clear words, choosing the right 10% took some thinking." : "One rule, one place, and the words say what it is."}`,
        same ? `No number was changed, so all four totals are the old ones. ${tidied ? "Cleaning first and changing afterwards keeps two kinds of mistakes apart." : "The new rule isn't in the code yet."}` : bad ? `${bad} of 4 totals ${bad === 1 ? "is" : "are"} wrong. ${P > 1 ? "The loyalty rule is written twice, and a third number has the same value for another rule. With one named constant for each rule, one edit would be enough." : messy ? `A name like <code>${inp.task === "big" ? "BIG_ORDER" : "LOYALTY"}_DISCOUNT</code> would show which number to change.` : "Only the number that the rule is about should change."}` : `All four totals are right. ${P > 1 ? "But two numbers had to change together, and a third with the same value had to stay." : messy ? "But the code doesn't say which number is which rule." : has(inp, "once") ? "The change was one number with a clear name." : "This rule stands in one place only, and the names around it show where."}`, ask);
      return { got: res, deep: D };
    },
    draw(s, { inp, code }) {
      const L = build(inp), want = PEOPLE.map(p => price(p, inp, right(inp)).v), old = PEOPLE.map(p => price(p, inp, []).v), sp = spots(inp), ch = k => inp.change.includes(k);
      const lbl = (k, v) => `${v}: ${ch(k) ? "change it back to 10%" : "change it to 20%"}`;
      return [
        code ? { t: "lines", k: "sheet", cap: `Numbers you can change (${sp.length})`, items: sp.map(k => { const n = at(L, k), v = L[n - 1][1]; return { k, v, sub: `line ${n}${ch(k) ? ", changed" : ""}`, tap: k, lbl: lbl(k, v), cls: s.tags.includes(k) || s.tags.includes({ big: "dobig", m: "dom" }[k]) ? "on" : ch(k) ? "seen" : "" }; }) }
          : { t: "lines", k: "sheet", prose: true, cap: "", items: sheet(s.phase === "old" ? { ...inp, change: [] } : inp).map(([i, v, tags, spot], j) => ({ k: (spot || tags[0] || "x" + j) + (spot ? "s" : ""), v: "\u2003".repeat(i) + v, cls: tags.some(t => s.tags.includes(t)) ? "on" : spot && ch(spot) ? "seen" : "", ...(spot ? { tap: spot, lbl: lbl(spot, v), sub: !ch(spot) ? undefined : s.phase === "old" ? "will be 20%" : "changed" } : {}) })) },
        { t: "table", half: true, cap: !code ? "" : s.phase === "old" ? "Totals before the change" : "Totals after the change", cols: [code ? "order" : "Customer", "should be", code ? "returned" : "pays"], rows: PEOPLE.map((p, i) => { const w = s.phase === "old" ? old[i] : want[i], v = s.phase === "old" ? old[i] : s.pay[i]; return { k: p.who, pic: code ? undefined : p.pic, cells: [`${p.who}, ${code ? p.c : p.e}`, w, v === undefined ? "" : v === w ? `${v} ✓` : `${v} ✗`], cls: v !== undefined && v !== w ? "bad" : i === s.now ? "on" : s.phase !== "old" && v !== undefined ? "ok" : "" }; }) },
        { t: "vars", half: true, more: true, items: [[code ? "deepest nesting of ifs" : "most ifs at once", deep(L)]] },
      ];
    },
    tap(k, s, inp) { inp.change = spots(inp).filter(x => x === k ? !inp.change.includes(x) : inp.change.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Don't tidy anything, and still get every price right for the new club rule", c: "Leave the code messy and still get all four totals right for loyal customers" }, hint: { e: "The club's 10% is on two lines. Lea's price shows if you have found both.", c: "The loyalty rule is written twice. Lea's total shows if you have found both." }, how: { e: "It changes the members' line for the cake and the one for the box. The 10% for big orders is another rule, so it stays. Now Mia pays 32, Omar 180 and Lea 36.", c: "It changes both copies of the loyalty discount. The third 0.9 is the big-order rule, so it stays. Now the totals are 32, 180, 0 and 36." }, ok: x => x.end && !x.inp.tidy.length && x.inp.task === "loyal" && x.inp.change.join() === "m1,m2", by: { inp: { task: "loyal", tidy: [], change: ["m1", "m2"] } } },
      { n: { e: "Get the new club rule right by changing only one line", c: "Get the loyalty change right by editing one number" }, hint: { e: "Which way of tidying brings the club's two lines together?", c: "Which way of cleaning turns the two copies into one?" }, how: { e: "It gives each rule one place first. Then the club's discount is one line at the top, and changing it sets the right price for the cake and the box.", c: "It gives each rule one constant first. Then the loyalty discount is one number at the top, and both the items and the gift box use it." }, ok: x => x.end && x.inp.task === "loyal" && x.inp.change.join() === "m", by: { inp: { task: "loyal", tidy: ["names", "once"], change: ["m"] } } },
      { n: { e: "Tidy until nobody has to keep more than one \"if\" in mind", c: "Get the deepest nesting of ifs down to 1" }, hint: { e: "Look for an \"if\" that stands inside another \"if\". Which ways of tidying take it away?", c: "Look for an if inside another if. Which ways of cleaning take it away?" }, how: { e: "It puts the easy case first, so the rest doesn't stand inside an \"if\". And with one place for the club's rule, the gift box needs only one \"if\".", c: "The guard clause returns early, so the rest isn't inside an if. And with one constant for loyalty, the gift box needs only one if." }, ok: x => x.end && x.result.deep === 1, by: { inp: { task: "loyal", tidy: ["once", "guard"], change: [] } } },
    ],
    think: ["Before you change something, <b>tidy it first</b> so that the change becomes easy. Do these as two separate steps.", "Ask: if this rule changes, how many places must I find? The best answer is one.", "Same number doesn't mean same rule. Join two things only if they will <b>always change together</b>.", "If a word needs a comment to explain it, look for a better word."],
    life: ["When a phone number changes, one shared contact list is quicker to correct than ten notes on ten doors.", "A medicine box says what is inside, so nobody has to guess from the look of the pills.", "A form that starts with \"No children? Go to question 9\" lets people skip early, like a guard clause."],
    map: [["The price sheet", "The function <code>order_total</code>"], ["\"C\" and \"G\" without an explanation", "Names like <code>f</code> and <code>t</code>"], ["A 10% that nobody explains", "A magic number: <code>0.9</code>"], ["Each rule once, at the top of the sheet", "Named constants like <code>LOYALTY_DISCOUNT</code>"], ["\"Nothing bought: it costs 0. Done.\"", "A guard clause (early return)"], ["Tidy, and all prices stay the same", "Refactoring"]],
    limit: "This sheet is so short that you can check it all by eye. A big program can have thousands of such rules. So people use search tools, and tests that check the most important cases again after every change.",
    py: inp => { const L = build(inp), f = L[at(L, "def") - 1][1].slice(4).split("(")[0]; return `RESULT = {"got": [${PEOPLE.map(p => `${f}(${p.items ? `{"items": [${p.items}], "gift": ${p.gift ? "True" : "False"}}` : "None"}, ${p.loyal ? "True" : "False"})`).join(", ")}], "deep": depth(${JSON.stringify(text(L))})}\n`; },
    pre: `def depth(source):
    return max((len(l) - len(l.lstrip())) // 4 for l in source.split("\\n")) - 1`,
  });
})();
// ==== swe.testing ====
// Testing: break one part of a bike (or a shop program), choose the checks, and see which ones notice.
(() => {
  // name, kind, cost, parts it touches
  const T = {
    lever: { e: "Lever test", pic: "hand", c: "test_subtotal", ke: "one part", kc: "unit", cost: 1, on: ["lever"] },
    pad: { e: "Dry pad test", pic: "sun", c: "test_discount", ke: "one part", kc: "unit", cost: 1, on: ["pad"] },
    wet: { e: "Wet pad test", pic: "rain", c: "test_exactly_100", ke: "one part", kc: "unit", cost: 1, on: ["pad"] },
    join: { e: "Brake test", pic: "puzzle", c: "test_total", ke: "parts together", kc: "integration", cost: 5, on: ["join", "lever", "pad"] },
    ride: { e: "Test ride", pic: "bike", c: "test_checkout", ke: "whole bike", kc: "end-to-end", cost: 30, on: ["ride", "join", "lever", "pad"] },
  };
  const ORDER = Object.keys(T);
  // the four parts, and what is wrong with each one when it is broken
  const P = {
    ride: { e: "Whole bike", c: "checkout", x: 180, y: 22, fe: "handlebar loose", fc: "÷ 100", se: "The handlebar is loose, but you only feel it when you ride", sc: "<code>checkout</code> divides by 100, because somebody mixed up cents and euros", oe: "At the first corner the handlebar turns, and the wheel doesn't.", oc: "Every customer is charged a hundredth of the price." },
    join: { e: "Whole brake", c: "total", x: 180, y: 88, fe: "cable loose", fc: "discount twice", se: "Lever and pad are fine, but the cable between them is loose", sc: "<code>total</code> calls <code>discount</code> twice. On their own, <code>subtotal</code> and <code>discount</code> are fine", oe: "They pull the lever and nothing happens: the cable is loose.", oc: "Big orders can get the discount twice, and the shop loses money." },
    lever: { e: "Lever", c: "subtotal", x: 62, y: 150, fe: "bent", fc: "+ not *", se: "The lever is bent and hardly moves", sc: "<code>subtotal</code> adds price and number, instead of multiplying", oe: "They pull the lever, and it hardly moves.", oc: "Almost every order comes out with a wrong total." },
    pad: { e: "Pad", c: "discount", x: 298, y: 150, fe: "slips when wet", fc: "> not >=", se: "The pad grips well when it's dry, but it slips when it's wet", sc: "<code>discount</code> has <code>&gt;</code> where <code>&gt;=</code> belongs, so an order of exactly 100 gets nothing off", oe: "It's fine for days. Then it rains, and the pad slips.", oc: "Most orders are right. A customer who spends exactly 100 gets no discount." },
  };
  const fails = (t, bug, look) => {   // the real program, with or without the bug, and the check that belongs to the test
    if (look === "run") return false;
    const sub = L => L.reduce((a, [p, n]) => a + (bug === "lever" ? p + n : p * n), 0), dis = a => (bug === "pad" ? a > 100 : a >= 100) ? a * .9 : a, tot = L => bug === "join" ? dis(dis(sub(L))) : dis(sub(L)), pay = L => bug === "ride" ? tot(L) / 100 : tot(L);
    return { lever: () => sub([[40, 2]]) !== 80, pad: () => dis(200) !== 180, wet: () => dis(100) !== 90, join: () => tot([[50, 4]]) !== 180, ride: () => pay([[50, 4]]) !== 180 }[t]();
  };
  // where to look first: parts that every failed check used, without those that passed a check of their own
  const suspects = (tests, red) => { if (!red.length) return []; const all = Object.keys(P).filter(p => red.every(t => T[t].on.includes(p))), ok = tests.filter(t => !red.includes(t)).flatMap(t => T[t].on), left = all.filter(p => !ok.includes(p)); return left.length ? left : all; };
  // what the learner saw: was the fault missed, and why, or was it found, and does the shop know where?
  const outcome = ({ bug, look, tests }) => {
    if (bug === "none") return "fine"; if (look === "run") return "weak";
    const red = tests.filter(t => fails(t, bug, look)), big = bug === "join" || bug === "ride";
    if (red.length) return suspects(tests, red).length > 1 ? "where" : bug === "pad" ? "special" : big ? "both" : "part";
    return tests.some(t => T[t].on.includes(bug)) ? "edge" : big ? "apart" : "unused";
  };
  const GOT = {
    apart: { e: "Each part can be fine on its own, and together they still don't work. A check only finds faults in what it tries, so a few checks must use the parts together.", c: "Each function can pass its own unit test while the code that joins them is wrong. A test only finds bugs in the code it runs, so you also need a few bigger tests." },
    unused: { e: "Every check passed, because none of them used the broken part. A check tells you about what it tried, and nothing about the rest.", c: "Every test was green, because none of them ran the function with the bug. A test tells you about the code it runs, and nothing about the rest." },
    edge: { e: "The pad was tried, but never in the wet. Some faults only show in a special case, so a check has to try that case on purpose.", c: "<code>discount</code> ran, but never with the number that matters. Some bugs only show at the border, so a test has to use the border value on purpose." },
    special: { e: "Only a check that tries the pad in the wet can notice this fault. A bigger check isn't a better one: what counts is the case that it tries.", c: "Only a test with the border value itself can notice this bug. A bigger test isn't a better one: what counts is the case that it tries." },
    weak: { e: "These checks only asked if a part moves, so even a bent or loose one would pass. A check is only worth something if a fault can make it fail.", c: "Without an <code>assert</code>, nobody compares the result, so a wrong number stays green. Every line can run in some test, and the bug still ships." },
    where: { e: "A big check notices faults that small ones can't see, but it doesn't say where they are. Smaller checks use fewer parts, so they show where to look.", c: "A big test notices bugs that small ones can't see, but any function it runs can be the reason. Smaller tests run less code, so they show where to look." },
    part: { e: "A fault is found by a check that uses the broken part and looks at the result. The fewer parts it uses, the better it shows where to look.", c: "A bug is found by a test that runs the wrong code and compares the result. The less code it runs, the better it shows where to look." },
    both: { e: "The big check showed that something is wrong. Smaller checks that passed pointed away from their own parts. So one place was left to look at first.", c: "The big test showed that something is wrong. Smaller tests that were green pointed away from the code they ran. So one function was left to look at first." },
    fine: { e: "All checks passed, and this time the bike really is fine. The checks alone can't prove that: they only tell you about what they tried.", c: "All tests are green, and this time the program really is right. The tests alone can't prove that: they only tell you about the cases they ran." },
  };
  const JOIN = { q: { e: "You buy a new lock and a new key. The lock works with a test key, and the key opens a test lock. What do you have to try next?", c: "<code>price()</code> returns cents, but <code>pay(amount)</code> expects euros. Both have green unit tests. Which test can show the problem?" },
    opts: [{ e: "Nothing: both of them work", c: "None: both functions are right" }, { e: "The new key in the new lock", c: "A test that passes the price on to pay" }, { e: "The lock again, with a second test key", c: "One more unit test for each of the two" }], a: 1,
    why: { e: "Each was only tried with something else. Whether the two fit each other shows only when you use them together.", c: "Each function does what its own test expects. The misunderstanding sits between them, so only a test that runs both together can show it." } };
  const EDGE = { q: { e: "Children under 12 travel for free. You tried the ticket machine with the ages 5 and 40. Which age should you try next?", c: "<code>if age &lt; 12</code> gives a free ticket. The tests use 5 and 40. Which value should the next test use?" },
    opts: [{ e: "Exactly 12", c: "Exactly 12" }, { e: "30, because most people are adults", c: "30, because most people are adults" }, { e: "6, to have a second child", c: "6, to have a second child" }], a: 0,
    why: { e: "If the machine takes a 12-year-old for a child by mistake, only the age 12 can show it. With 6 or 30, everything looks right.", c: "If somebody writes <code>&lt;=</code> by mistake, only 12 gives another answer. With 5, 6, 30 and 40, the tests stay green." } };
  const WEAK = { q: { e: "You test kitchen scales: you put a bag on them, see a number appear, and write \"works\". Which fault can you never find this way?", c: "A report says that the tests cover 100% of the lines. What do you know for sure?" },
    opts: [{ e: "The battery is empty", c: "Every result was compared" }, { e: "The display is broken", c: "There is no bug in these lines" }, { e: "The number is wrong", c: "Every line ran in some test" }], a: 2,
    why: { e: "You only look if there is a number. To find a wrong one, you need a bag whose weight you know, and you have to compare.", c: "Coverage counts the lines that ran. It doesn't see if a test compared the result with anything, or if it tried the cases that matter." } };
  const WHERE = { q: { e: "A lamp, its cable and the socket: you press the switch, and it stays dark. What shows you soonest where the fault is?", c: "After a change in 30 files, <code>test_checkout</code> is red. Which tests tell you soonest where the bug is?" },
    opts: [{ e: "Press the switch a few more times", c: "The same test, a few more times" }, { e: "Try each of the three on its own", c: "Unit tests for the changed functions" }, { e: "Change all three at once", c: "More end-to-end tests that use the whole shop" }], a: 1,
    why: { e: "Tried on its own, each part shows if it's the broken one. Change all three, and the lamp may shine again, but you still don't know what it was.", c: "An end-to-end test runs so much code that the reason can be anywhere. A unit test runs only a little code, so a red one shows you where to look." } };
  const program = ({ bug, look, tests }) => {
    const L = [], p = (t, k) => L.push([t, k]), A = (call, want) => look === "run" ? "    " + call : `    assert ${call} == ${want}`;
    p("def subtotal(items):"); p(`    return sum(p ${bug === "lever" ? "+" : "*"} n for p, n in items)`, "lever"); p("");
    p("def discount(amount):"); p(`    rate = 0.9 if amount ${bug === "pad" ? ">" : ">="} 100 else 1`, "pad"); p("    return amount * rate", "pad2"); p("");
    p("def total(items):"); p(bug === "join" ? "    return discount(discount(subtotal(items)))" : "    return discount(subtotal(items))", "join"); p("");
    p("def checkout(items, bank):"); p(`    return bank.charge(total(items)${bug === "ride" ? " / 100" : ""})`, "ride"); p("");
    for (const t of tests) {
      p(`def ${T[t].c}():  # ${T[t].kc}`);
      if (t === "lever") p(A("subtotal([(40, 2)])", 80), "t" + t); else if (t === "pad") p(A("discount(200)", 180), "t" + t); else if (t === "wet") p(A("discount(100)", 90), "t" + t); else if (t === "join") p(A("total([(50, 4)])", 180), "t" + t);
      else { p("    bank = FakeBank()", "b1"); p("    checkout([(50, 4)], bank)", "b2"); if (look !== "run") p("    assert bank.money == 180", "b3"); }
    }
    return L;
  };
  const ln = (L, ...k) => k.map(x => L.findIndex(l => l[1] === x) + 1).filter(Boolean);
  const ran = (L, t) => t === "ride" ? ln(L, "b1", "b2", "ride", "join", "lever", "pad", "pad2", "b3") : t === "join" ? ln(L, "tjoin", "join", "lever", "pad", "pad2") : ln(L, "t" + t, T[t].on[0], ...(T[t].on[0] === "pad" ? ["pad2"] : []));
  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1], cd = x => `<code>${x}</code>`;
  PLAY({
    id: "swe.testing",
    name: { e: "Every check passed. Is the bike safe?", c: "Which tests catch which bug?" },
    aim: { e: "See why every small check can pass on a broken bike, and which kind of check finds the fault.", c: "Choose tests so that no bug slips through between them, and a red test shows where to look." },
    link: { e: "The bike is your program, and its parts are functions. A check of one part is a unit test, the brake test is an integration test, the test ride is an end-to-end test.", c: "Unit tests run one function, are fast, and show where a bug is. A few integration and end-to-end tests check that the functions work together." },
    story: { e: "A repair shop checks each bike before the customer gets it back. If a part is broken, will the checks notice?", c: "A small shop program and its tests. If there is a bug in one function, which tests turn red? The code changes with you." },
    task: ({ bug, look }) => bug === "none" ? { e: "Find out what the checks say about a bike without a fault.", c: "Find out what the tests say about a program without a bug." }
      : look === "run" ? { e: "Find out why checks that only ask if a part moves miss the fault.", c: "Find out why tests without an <code>assert</code> miss the bug." }
      : { e: "Find out which checks notice the fault, and if the shop then knows where to look.", c: "Find out which tests turn red, and if you then know where to look." },
    press: { e: "Press a part of the bike to break or repair it. Press a check to use it or leave it out.", c: "Press a function to put a bug in or take it out. Press a test to run it or leave it out." },
    watch: ({ bug }) => bug === "none" ? { e: "Which parts of the bike light up at each check, and which checks use more than one part.", c: "Which functions light up at each test, and which tests run more than one function." }
      : { e: "Which parts of the bike light up at each check. Is the broken part one of them?", c: "Which functions light up at each test. Is the one with the bug among them?" },
    got: inp => GOT[outcome(inp)],
    quiz: inp => ({ edge: EDGE, special: EDGE, weak: WEAK, where: WHERE, part: WHERE })[outcome(inp)] || JOIN,
    start: { bug: "join", tests: ["lever", "pad", "wet"], look: "check" },
    turn: { inp: { bug: "lever", tests: ["lever", "pad", "join"], look: "check" }, e: "Another bike: this time the lever is bent. Which checks notice it, and does the shop know where to look?", c: "Now the bug is in <code>subtotal</code>. Which tests turn red, and do you then know where to look?" },
    inputs: [{ k: "look", n: { e: "What each check asks", c: "What each test does" }, t: "pick", opts: [["check", { e: "Does it work well?", c: "Checks the result" }], ["run", { e: "Can it be moved?", c: "Only runs the code" }]] }],
    check: ({ tests }) => tests.length ? "" : "Keep at least one check. With none at all, the customer finds every fault.",
    tries: [
      { n: { e: "Only the ride", c: "Only end-to-end" }, inp: { bug: "join", tests: ["ride"], look: "check" } },
      { n: { e: "Slips when wet", c: "Bug at the border" }, inp: { bug: "pad", tests: ["lever", "pad", "join", "ride"], look: "check" } },
      { n: { e: "Checks that don't look", c: "Tests with no assert" }, inp: { bug: "lever", tests: ORDER.slice(), look: "run" } },
    ],
    random(r) { const t = ORDER.filter(() => r() < .6); return { bug: ["none", "ride", "join", "lever", "pad"][Math.floor(r() * 5)], tests: t.length ? t : ["pad"], look: r() < .85 ? "check" : "run" }; },
    hint: { e: "Press a part of the bike to break it, and again to repair it. Press a check to use it or leave it out.", c: "Press a function to put a bug in it, and again to fix it. Press a test to run it or leave it out." },
    code: inp => program(inp).map(l => l[0]).join("\n"),
    run(inp, add) {
      const { bug, tests, look } = inp, L = program(inp), s = { done: [], red: [], now: null, cost: 0, out: false, look: [] }, F = P[bug], weak = look === "run", n = tests.length;
      add(null, s, `${F ? `${F.se}. Nobody in the shop knows.` : "This bike has no fault, but nobody in the shop knows that."} ${n === 1 ? "One check is" : n + " checks are"} planned.`, `${F ? `${F.sc}. ` : "This program has no bug. "}${n === 1 ? "One test" : n + " tests"} will run.`);
      let asked = 0;
      tests.forEach((t, i) => {
        const x = T[t], red = fails(t, bug, look), hit = F && x.on.includes(bug), units = T[t].cost === 1;
        const why = red ? { e: `This check uses the part with the fault${units ? ", and nothing else" : ", together with others"}, so it goes wrong.`, c: `${F.c} runs inside this test, and the result is wrong.` }
          : !F ? { e: "There is nothing wrong, so a good check passes.", c: "The code is right, so the test is green." }
          : weak ? { e: "It only asks if the parts can be moved. Nobody looks at how well they work.", c: "Without an assert, a test only fails when the code crashes. A wrong number doesn't crash." }
          : hit ? { e: "The pad is dry in this check, and a dry pad grips well.", c: `This test uses 200, and 200 is far from the border. The bug only shows at exactly 100.` }
          : { e: "This check never uses the part with the fault. What it does use is fine.", c: `This test never runs ${F.c}. What it does run is right.` };
        const ask = F && asked < 2 && (i === 1 || n === 1 || x.cost > 1) && (asked++, { q: { e: `Next check: ${x.e.toLowerCase()}. Will it notice the fault?`, c: `Next: ${x.c}. Will it be green or red?` }, opts: [{ e: "Yes, it fails", c: "Red: it fails" }, { e: "No, it passes", c: "Green: it passes" }], a: red ? 0 : 1, why });
        s.now = t; s.done.push(t); s.cost += x.cost; if (red) s.red.push(t);
        const small = { lever: ["It moves the way a lever should.", "40 times 2 is 80, as it should be."], pad: ["It grips. Nothing is wrong with the pad itself.", "200 minus 10% is 180, as it should be."], wet: ["It grips, even in the wet. Rain is easy to forget, so it has a check of its own.", "Exactly 100 counts as a big order. Bugs like borders, so test them."], join: ["Lever, cable and pad work together, not just on their own.", "The functions work together, not just on their own."], ride: ["Everything works together on the road.", "The whole way from the items to the bank works."] }[t];
        const e = red ? units ? `It fails. Only the ${P[x.on[0]].e.toLowerCase()} was tried, so the fault must be right there.` : `It fails, but it doesn't say why. ${t === "ride" ? "The fault could be anywhere on the bike." : "It could be the lever, the pad, or what joins them."}`
          : weak ? "It moves, so the check is ticked off. Nobody looked at how well it works." : hit ? { pad: "The pad was dry, and it grips. This check can't know about rain.", join: "The wheel stops, because the pad is dry here.", ride: "A sunny ride, and all is well. The pad only slips when it's wet." }[t] : small[0];
        const c = red ? units ? `Red. This test runs only ${cd(P[x.on[0]].c)}, so the bug must be there.` : `Red, but ${t === "ride" ? "any of the four functions could be the reason" : `the reason could be in ${cd("subtotal")}, ${cd("discount")} or ${cd("total")}`}.`
          : weak ? "Green, but there is no <code>assert</code>. The code ran, and nobody looked at the result." : hit ? { pad: "Green: 200 is far above 100, so the bug doesn't show.", join: "Green: 4 times 50 is 200, far above 100. More functions ran, but not with the number that matters.", ride: "Green: the whole way was used, but with 200. A big test isn't always a thorough one." }[t] : `Green. ${small[1]}`;
        add(ran(L, t), s, `<b>${x.e}:</b> ${e}`, `${cd(x.c)}: ${c}`, ask || null);
      });
      const red = s.red, W = suspects(tests, red); s.now = null; s.look = W;
      if (red.length) {
        const one = W.length === 1, right = one ? 0 : 1;
        add(null, s, `${red.length === 1 ? "One check" : red.length + " checks"} failed, so the bike stays in the shop. ${one ? `${{ ride: "The brake passed, so look at the rest of the bike.", join: "Lever and pad passed on their own, so look at what joins them.", lever: "Look at the lever first.", pad: "Look at the pad first." }[W[0]]}` : `But there are ${W.length} places to search. Smaller checks would narrow it down.`}`,
          `${red.length === 1 ? "One red test stops" : red.length + " red tests stop"} the release. ${one ? `Everything points at ${cd(P[W[0]].c)}.` : `But ${W.length} functions are under suspicion. Smaller tests would narrow it down.`}`,
          { q: { e: "Do these checks tell the shop where to look first?", c: "Do these tests point at one function?" }, opts: [{ e: "Yes, at one place", c: "Yes, at one function" }, { e: "No, at several", c: "No, at several" }], a: right, why: one && red.some(t => T[t].cost === 1) ? { e: "A failed check that used only one part leaves no doubt: the fault is in that part.", c: "A red test that ran only one function leaves no doubt: the bug is in that function." } : one ? { e: "Take every place the failed checks used. Cross out what passed on its own. One is left.", c: "Take what every red test ran, and cross out what a green test covers. One is left." } : { e: "Big checks use many parts. When one fails, each of those parts could be the reason.", c: "A big test runs many functions. When it's red, each of them could be the reason." } });
      } else {
        s.out = true;
        add(null, s, F ? `Every check passed, so the customer rides away. ${F.oe}` : "Every check passed, and this time that's true. The customer rides home safely.", F ? `All green, so it ships. ${F.oc}` : "All green, and the program really is right. It ships.",
          F ? { q: { e: "All checks passed. What do we know about this bike now?", c: "All tests are green. What do we know now?" }, opts: [{ e: "It's safe to ride", c: "The program has no bugs" }, { e: "Its parts can't break any more", c: "Every line is right" }, { e: weak ? "Only that its parts move" : "Only that it passed these checks", c: weak ? "Only that nothing crashed" : "Only that these tests pass" }], a: 2, why: { e: "A check can only find what it tries and looks at. Everything else is a guess.", c: "Tests show that bugs are there, never that none are left. Ask what isn't checked." } } : null);
      }
      const can = F ? ORDER.filter(t => fails(t, bug, "check")) : [];
      const last = !F ? ["The checks gave the right answer. But would they also notice a fault? You only know that after trying them on a broken bike.", "The tests gave the right answer. But would they also notice a bug? You only know that after seeing them turn red."]
        : weak ? ["A bent or loose part can still be moved, so these checks can't fail. A check has to ask how well the part works.", "Every line that ran counts as covered, although nobody checked its result. Coverage shows what isn't tested, not that the tests are good."]
        : !red.length ? [`${can.length > 1 ? "These checks" : "Only this check"} would have noticed: ${list(can.map(t => T[t].e.toLowerCase()))}. ${F === P.join ? "Only they use the parts together." : bug === "ride" ? "Only there the whole bike is used." : bug === "pad" ? "Only there the pad is wet." : "They use the lever."}`, `${can.length > 1 ? "These" : "Only this one"} would have caught it: ${list(can.map(t => cd(T[t].c)))}. ${F === P.join ? "Only they run the code that joins the functions." : bug === "ride" ? "Only there the whole way is used." : bug === "pad" ? "Only there the amount is exactly 100." : "They run subtotal."}`]
        : W.length > 1 ? ["Finding the fault now takes time, because the failed checks use many parts. Smaller checks would show which parts are fine.", "Finding the bug now takes time, because the red tests run many functions. Smaller tests would show which ones are fine."]
        : red.some(t => T[t].cost === 1) ? ["The fault was caught in time, and the shop knows where to look, because a check that failed used only this one part.", "The bug was caught before release, with one place to look, because a red test ran only this one function."]
        : ["The fault was caught in time, and the shop knows where to look, because other checks showed which parts are fine.", "The bug was caught before release, with one place to look, because green tests cleared the other functions."];
      add(null, s, last[0], last[1]);
      return { red: red.map(t => T[t].c) };
    },
    draw(s, { inp, code }) {
      const v = x => code ? x.c : x.e, on = s.now ? T[s.now].on : [];
      return [
        { t: "graph", h: 184, mw: 430, cap: code ? "Who calls whom" : "The bike and its brake", alt: code ? "Four functions" : "Parts of the bike", nodes: Object.keys(P).map(k => { const b = inp.bug === k, bike = k === "ride" && !code; return { k, x: P[k].x, y: bike ? 28 : P[k].y, v: v(P[k]) + (s.look.includes(k) ? " ?" : ""), ...(bike ? { pic: "bike", lab: "right" } : { box: true, bw: 104 }), tap: "p" + k, lbl: `${v(P[k])}: ${b ? (code ? "fix the bug" : "repair it") : code ? "put a bug in it" : "break it"}`, sub: b ? (code ? P[k].fc : P[k].fe) : "", cls: on.includes(k) ? "on" : b ? "bad" : s.look.includes(k) ? "wait" : "" }; }),
          edges: [["ride", "join"], ["join", "lever"], ["join", "pad"]].map(([a, b]) => ({ a, b, dir: code, cls: on.includes(a) && on.includes(b) ? "on" : "" })) },
        { t: "lines", prose: !code, cap: code ? "The tests" : "The checks", items: ORDER.map(k => { const u = inp.tests.includes(k), d = s.done.includes(k), r = s.red.includes(k), x = T[k]; return { k, pic: code ? undefined : x.pic, v: v(x), sub: `${code ? x.kc : x.ke}, ${d ? (r ? "failed" : "passed") : u ? (code ? "cost " + x.cost : x.cost + " min") : "left out"}`, tap: "t" + k, lbl: `${v(x)}: ${u ? "leave it out" : "use it"}`, cls: !u ? "dim" : k === s.now && !r ? "on" : r ? "bad" : d ? "ok" : "" }; }) },
        { t: "vars", more: true, items: [[code ? "cost so far" : "minutes spent", s.cost], [code ? "result" : "the bike", s.out ? (inp.bug === "none" ? (code ? "shipped, fine" : "gone, safe") : code ? "bug shipped" : "gone, unsafe") : s.red.length ? (code ? "red" : "stays here") : code ? "not shipped yet" : "in the shop", s.out && inp.bug !== "none" ? "bad" : ""]] },
      ];
    },
    tap(k, s, inp) { const x = k.slice(1); if (k[0] === "p") inp.bug = inp.bug === x ? "none" : x; else inp.tests = ORDER.filter(t => t === x ? !inp.tests.includes(t) : inp.tests.includes(t)); return { inp }; },
    goals: [
      { n: { e: "Catch the loose cable without the slow ride, and know where to look", c: "Catch the bug in total without test_checkout, with one suspect left" }, hint: { e: "Which check pulls the lever, moves the cable and presses the pad, all at once?", c: "Which test runs subtotal, discount and total, but not checkout?" }, how: { e: "It adds the brake test, which uses lever, cable and pad together. It fails. But lever and pad passed on their own, so only the cable between them is left.", c: "It adds test_total, and that one turns red. subtotal and discount are green on their own, so only total itself is left." }, ok: x => x.end && x.inp.bug === "join" && x.s.red.length > 0 && !x.inp.tests.includes("ride") && x.s.look.length === 1, by: { inp: { bug: "join", tests: ["lever", "pad", "join"], look: "check" } } },
      { n: { e: "Find a fault that gets past all the checks except one small one", c: "Find a bug that only one unit test catches, while all five run" }, hint: { e: "One part is fine in most checks and only fails in special weather. Which one?", c: "One bug only shows with one special amount. Which function has it?" }, how: { e: "It breaks the pad, which slips when it's wet. Four checks never try it in the wet, so they pass. Only the wet pad test tries the case that matters.", c: "It puts the bug in discount. Four tests never use exactly 100, so they stay green. Only test_exactly_100 tries the value that matters." }, ok: x => x.end && x.inp.tests.length === 5 && x.s.red.length === 1 && T[x.s.red[0]].cost === 1, by: { inp: { bug: "pad", tests: ORDER.slice(), look: "check" } } },
      { n: { e: "Use all five checks and still hand over a broken bike", c: "Ship a bug although all five tests ran" }, hint: { e: "It depends on what each check asks. When would even a loose part pass?", c: "It depends on what each test does. When does a wrong number stay green?" }, how: { e: "It loosens the handlebar, and the checks only ask if a part can be moved. A loose part moves too, so all five pass, and the broken bike goes out.", c: "It puts the bug in checkout, and the tests only run the code. Nobody compares the result, so all five stay green, and the bug ships." }, ok: x => x.end && x.inp.tests.length === 5 && x.inp.bug !== "none" && x.s.out, by: { inp: { bug: "ride", tests: ORDER.slice(), look: "run" } } },
    ],
    think: ["For every check, ask: <b>what would have to break for this to fail?</b> If you find nothing, the check is worth nothing.", "Many small checks to say where, some for how parts fit together, a few for the whole way through.", "Test the edges on purpose: nothing, exactly the limit, rain. The normal case gets tried every day anyway."],
    life: ["Cars get part tests, brake tests on rollers and test drives, because each finds other faults.", "Before a concert, musicians practise alone, then together, then do one full rehearsal on the stage.", "Many software teams run their small tests on every change, and slower ones before a release."],
    map: [["Testing the lever alone, or the pad alone", "A unit test"], ["The brake test: do lever and pad work together?", "An integration test"], ["The test ride", "An end-to-end test"], ["The wet pad test", "An edge case: exactly 100"], ["\"It moves, so it's fine\"", "A test without an <code>assert</code>"], ["Riding on a quiet street first", "<code>FakeBank</code>: a simple stand-in for the real bank"]],
    limit: "The costs 1, 5 and 30 are invented. They only show that bigger tests are slower. The program is tiny, so many people would call <code>test_total</code> a unit test too. Real integration tests often use a real database, and real end-to-end tests go through the whole shop like a customer.",
    pre: `class FakeBank:
    def __init__(self): self.money = 0
    def charge(self, amount):
        self.money += amount
        return True
def red(tests):
    out = []
    for t in tests:
        try: t()
        except AssertionError: out.append(t.__name__)
    return {"red": out}`,
    py: ({ tests }) => `red([${tests.map(t => T[t].c).join(", ")}])`,
  });
})();
// ==== swe.debug ====
// Debugging: no water at the end of a long hose. Every joint you open tells you which side the blockage is on.
(() => {
  const COLS = 7, SRC = R`def crashes(batch):
    try:
        process(batch)
        return False
    except ValueError:
        return True

def narrow(records, lo, hi, mid):
    if crashes(records[lo:mid]):
        return lo, mid
    return mid, hi

def bisect(records, lo, hi):
    while hi - lo > 1:
        mid = (lo + hi) // 2
        lo, hi = narrow(records, lo, hi, mid)
    return lo`;
  const cd = x => `<code>${x}</code>`, pcs = n => n === 1 ? "1 piece" : n + " pieces", recs = n => n === 1 ? "1 record" : n + " records", most = n => Math.ceil(Math.log2(n)), chk = n => n === 1 ? "1 check" : n + " checks";
  // did Ola find it already, or does the learner have to go on?
  const lucky = inp => inp.bug < inp.first, joint = (i, n) => i === 0 ? "the tap" : i === n ? "the end" : "joint " + i;
  const GOT = {
    line: { e: "In a line, each check rules out one piece. In the middle, each check rules out about half, whatever it shows. So even a very long hose needs only a few checks.", c: "One by one, each run rules out one record. With <code>mid</code> in the middle, each run rules out about half, whatever it shows. So twice as many records need only one run more." },
    lucky: { e: "Going in a line is quick only when the fault is near the start. In the middle, each check rules out about half, wherever the fault is. Then you don't need luck.", c: "Going one by one is quick only when the bad record is near the start. With <code>mid</code> in the middle, each run rules out about half, wherever it is. Then you don't need luck." },
    zero: { e: "You can't see the fault, but every check can rule out pieces. In the middle, it rules out about half, whatever it shows. So even a very long hose needs only a few checks.", c: "You can't see the bad record, but every run can rule out records. With <code>mid</code> in the middle, it's about half, whatever the run shows. So twice as many records need only one run more." },
  };
  // one joint is opened: water means that everything before it is fine
  function open(s, inp, add, mid, how) {
    const { bug } = inp, before = s.hi - s.lo, water = mid <= bug, lo0 = s.lo, hi0 = s.hi;
    if (mid <= s.lo || mid >= s.hi) {
      s.checks++; s.last = mid; s.seen[mid] = water; s.wasted++;
      return add(null, s, `Joint ${mid} is ${water ? "wet" : "dry"}, but you knew that already: nothing new is ruled out. Open one between ${joint(s.lo, inp.n)} and ${joint(s.hi, inp.n)}.`, `This run tells you nothing new: the culprit is in ${cd(`records[${s.lo}:${s.hi}]`)}. Choose a ${cd("mid")} between ${s.lo} and ${s.hi}.`);
    }
    const a = mid - lo0, b = hi0 - mid; if (water) s.lo = mid; else s.hi = mid;
    s.checks++; s.last = mid; s.seen[mid] = water; const left = s.hi - s.lo, gone = before - left, found = left === 1;
    const kind = water ? "water" : "dry", ask = s.asked[kind] || before < 3 ? null : (s.asked[kind] = 1, { q: { e: water ? `Water runs out of joint ${mid}. Where is the blockage?` : `Joint ${mid} is dry. Where is the blockage?`, c: water ? `${cd(`crashes(records[${lo0}:${mid}])`)} is False. Where is the bad record?` : `${cd(`crashes(records[${lo0}:${mid}])`)} is True. Where is the bad record?` }, opts: [{ e: `Before joint ${mid}`, c: `Before position ${mid}` }, { e: `After joint ${mid}`, c: `At position ${mid} or later` }, { e: "Impossible to say", c: "Impossible to say" }], a: water ? 1 : 0, why: water ? { e: "The water got this far, so everything up to here is open.", c: "That part runs without an error, so its records are all fine." } : { e: "Water never arrived here, so it's stuck somewhere on the way.", c: "The crash happens with these records alone, so the culprit is one of them." } });
    const E = found ? `Found: only piece ${s.lo + 1} is left. ${water ? "Water goes in at its start and never comes out." : "Water reaches its start and never gets to its end."}` : `Joint ${mid} is ${water ? "wet" : "dry"}, so ${gone === 1 ? "one" : gone}${before < inp.n ? " more" : ""} ${gone === 1 ? "piece is" : "pieces are"} ruled out. ${left} are left. ${how === "line" ? (s.checks === 1 ? "Going in a line rules out just one each time." : `At this speed, it can still take ${chk(left - 1)}.`) : gone * 2 >= before - 1 && left * 2 >= before - 1 ? "About half is gone, whatever the joint had shown." : gone * 2 > before ? `A lucky one. If it had been ${water ? "dry" : "wet"}, ${water ? a : b} would be left.` : `The middle joint would have ruled out about half.`}`;
    const C = found ? `Found: ${cd(`records[${s.lo}]`)}. Its price is ${cd('"1,299.00"')}, and ${cd("float()")} can't read the comma.` : `${water ? `No crash, so ${cd(`lo = ${mid}`)}` : `Crash, so ${cd(`hi = ${mid}`)}`}. ${recs(left)} left. ${how === "line" ? (s.checks === 1 ? "One by one, each run rules out just one record." : `At this speed, it can still take ${chk(left - 1)}.`) : gone * 2 >= before - 1 && left * 2 >= before - 1 ? "Either answer would have removed about half." : gone * 2 > before ? `Lucky: the other answer would have left ${water ? a : b}.` : "The middle would have ruled out about half."}`;
    const L = (how === "bisect" ? [14, 15, 16] : []).concat(water ? [9, 11] : [9, 10]);
    s.found = found; add(L, s, E, C, ask);
  }
  const pick = r => { const n = r() < .7 ? 16 : 32; return { n, first: Math.floor(r() * 4), bug: Math.floor(r() * n) }; };
  PLAY({
    id: "swe.debug",
    name: { e: "No water at the end. Which piece is blocked?", c: "Find the bad record by halving" },
    aim: { e: "Find a hidden fault with few checks, because each one rules out half of the places.", c: "Find one bad record with few runs, because each run rules out half of the records." },
    link: { e: "The hose is your program or your data, and the blocked piece is the bug. Opening a joint is a test that answers one question. Always taking the middle is a binary search.", c: "Debugging means one question at a time: make the crash happen every time, then choose the run where both answers rule out a lot. That is a binary search." },
    story: { e: "A garden hose is made of many pieces. The tap is open, but the end stays dry. Open a joint to see if water gets that far.", c: "An import job crashes with <code>ValueError</code>. One record has a bad price. Run the job on some of the records to learn where it is." },
    task: { e: "Find the blocked piece, and open as few joints as you can.", c: "Find the bad record with as few runs as you can." },
    press: { e: "Press a joint to open it and see if water gets that far.", c: "Press a position to use it as <code>mid</code> and run that part of the records." },
    watch: { e: "The number of pieces that could be blocked. After which checks does it fall fastest?", c: "The number of <code>records left</code>. After which runs does it fall fastest?" },
    got: inp => GOT[!inp.first ? "zero" : lucky(inp) ? "lucky" : "line"],
    quiz: { q: { e: "The photo page of a website broke on some day of last month. You have a copy of every day. Which copy do you open first?", c: "One of 1,000,000 records is bad. How many times does <code>bisect</code> have to run the job at most?" },
      opts: [{ e: "The newest, because most faults are new", c: "About 1,000 times" }, { e: "The one from the middle of the month", c: "20 times" }, { e: "The oldest, and then day by day", c: "About 500,000 times" }], a: 1,
      why: { e: "If that copy is fine, the page broke later. If not, it broke on that day or before. Either way, one look rules out about half of the days.", c: "Each run halves the records that are left, and after 20 halvings of a million only one is left. Going one by one could take 999,999 runs." } },
    start: { n: 16, bug: 10, first: 2, go: 1 },
    turn: { inp: { n: 16, bug: 3, first: 0, go: 1 }, e: "Another hose, and this time you begin in the middle at once. Which half is ruled out at each joint?", c: "Other records, and this time you halve from the first run on. Which half is ruled out each time?" },
    inputs: [
      { k: "n", n: { e: "Pieces of hose", c: "Records" }, t: "pick", num: true, opts: [[8, "8"], [16, "16"], [32, "32"]] },
      { k: "first", n: { e: "Joints Ola tries in a line", c: "First checks, one by one" }, t: "range", min: 0, max: 6 },
    ],
    fix(n) { n.go = 0; n.bug = 3 + (n.bug * 7 + 5) % (n.n - 3); return n; },   // another hose for every change, and now the learner opens the joints
    tries: [
      { n: { e: "Blocked near the tap", c: "Culprit near the start" }, inp: { n: 16, bug: 1, first: 3 } },
      { n: { e: "Twice as long", c: "Twice as many" }, inp: { n: 32, bug: 22, first: 0 } },
    ],
    random: r => pick(r),
    hint: { e: "Press a joint to open it. Random gives you another hose, blocked at a new place.", c: "Press a position to use it as <code>mid</code>. Random hides the bad record somewhere else." },
    code: SRC,
    run(inp, add) {
      const { n, first, go } = inp, s = { lo: 0, hi: n, checks: 0, last: null, seen: {}, wasted: 0, asked: {}, found: false, fixed: 0 };
      add(null, s, `The tap is open, and the end is dry. So one of the ${n} pieces is blocked. If a joint is wet, all pieces before it are fine. If it's dry, the blocked piece is before it.`, `The crash comes back every time with these ${n} records. That's the first thing to make sure of: now you can test ideas.`);
      if (first) add(null, s, "Your friend Ola starts at the tap and opens one joint after the other. That works, but how long can it take?", `The first idea: test one record after the other, with ${cd("mid = lo + 1")}. It works, but how long can it take?`);
      for (let k = 0; k < first && !s.found; k++) open(s, inp, add, s.lo + 1, "line");
      if (s.found) add(null, s, `Ola was lucky: the blocked piece was close to the tap. At the far end, this way would have taken ${chk(n - 1)}.`, `Lucky: the culprit was near the start. At the far end, going one by one would take ${chk(n - 1)}.`);
      else {
        const left = s.hi - s.lo, m = Math.floor((s.lo + s.hi) / 2), o = [String(s.lo + 1), String(m), String(s.hi - 1)];
        add(null, s, `${first ? "There is a quicker way: always open the middle joint" : "Always open the middle joint"}. Then ${chk(most(left))} ${most(left) === 1 ? "is" : "are"} always enough for ${pcs(left)}.`, `${recs(left)} left, and halving needs ${chk(most(left))} at most: ${cd("mid")} is always the middle.`,
          left > 4 ? { q: { e: `The blocked piece is somewhere between ${joint(s.lo, n)} and ${joint(s.hi, n)}. Which joint should you open next?`, c: `The culprit is in ${cd(`records[${s.lo}:${s.hi}]`)}. Which ${cd("mid")} is the best next check?` }, opts: o, a: 1, why: { e: "In the middle, both answers help: wet or dry, about half of the pieces are ruled out.", c: "In the middle, both answers rule out about half. At the edge, one answer rules out almost nothing." } } : null);
        if (go) {
          const c = s.checks; while (!s.found) open(s, inp, add, Math.floor((s.lo + s.hi) / 2), "bisect");
          add([14, 17], s, `${chk(s.checks - c)} ${s.checks - c === 1 ? "was" : "were"} enough for ${pcs(left)}. One after the other, it could have taken ${left - 1}. A hose twice as long needs only one more, because the first check cuts it in half.`, `${cd("bisect")} returns ${s.lo} after ${chk(s.checks - c)} for ${recs(left)}. One by one, it could have taken ${left - 1}. Twice as many records need only one more.`);
        }
      }
      return null;
    },
    acts: s => [
      { k: "mid", n: { e: "Middle joint", c: "Check middle" }, ic: "target", off: s.found, more: s.found },
      { k: "next", n: { e: "Next joint", c: "Check lo + 1" }, ic: "fwd", off: s.found, more: s.found },
      { k: "rest", n: { e: "Halve to end", c: "Run bisect" }, ic: "skip", off: s.found, more: true },
      { k: "fix", n: { e: "Repair it", c: "Fix and test" }, ic: "tool", off: !s.found || s.fixed > 0, more: !s.found },
    ],
    act(s, key, add, inp) {
      if (key[0] === "j" && s.found) return add(null, s, `You already know the answer: piece ${s.lo + 1}. ${s.fixed ? "Random blocks a new piece." : "Press \"Repair it\" next."}`, `The culprit is already known: ${cd(`records[${s.lo}]`)}. ${s.fixed ? "Random hides a new one." : "Press \"Fix and test\" next."}`);
      if (key[0] === "j") return open(s, inp, add, +key.slice(1), "you");
      if (key === "mid") return open(s, inp, add, Math.floor((s.lo + s.hi) / 2), "you");
      if (key === "next") return open(s, inp, add, s.lo + 1, "line");
      if (key === "rest") {
        const left = s.hi - s.lo, c = s.checks; while (!s.found) open(s, inp, add, Math.floor((s.lo + s.hi) / 2), "bisect");
        return add([14, 17], s, `${chk(s.checks - c)} for ${left} pieces. A hose twice as long would need only one more, because the first check cuts it in half.`, `${cd("bisect")} returns ${s.lo} after ${chk(s.checks - c)} for ${left} records. Twice as many records need only one more.`);
      }
      s.fixed = 1;
      add(null, s, `A heavy flowerpot stands on piece ${s.lo + 1}. You move the pot and change nothing else, so you know what helped.`, `The parser now removes the comma before ${cd("float()")}. That's one change, at the cause.`,
        { q: { e: "A heavy flowerpot stands on the blocked piece. What is a real repair?", c: "The price \"1,299.00\" crashes the job. What is a real fix?" }, opts: [{ e: "Open the tap further", c: "Catch the error and skip the record" }, { e: "Water by hand from now on", c: "Delete this one record" }, { e: "Move the pot off the hose", c: "Teach the parser to read the comma" }], a: 2, why: { e: "The others work around the trouble. The pot would still be standing on the hose.", c: "The others only hide the symptom. The next price with a comma would be lost, or crash again." } });
      s.fixed = 2;
      add(null, s, "Water comes out at the end. From now on, look for pots on the hose first. Then this fault can't surprise you again.", `The whole job runs. A new test with ${cd('"1,299.00"')} stays in the project: if the bug ever comes back, that test fails. This is a <b>regression test</b>.`);
    },
    draw(s, { inp, code }) {
      const n = inp.n, top = code ? 22 : 38, pos = i => { const r = Math.floor(i / COLS), c = i % COLS; return [24 + 52 * (r % 2 ? COLS - 1 - c : c), top + 48 * r]; }, left = s.hi - s.lo, done = left === 1;
      return [
        { t: "graph", h: top + 48 * Math.floor(n / COLS) + (code ? 22 : 40), mw: 470, can: code ? "Press a position to use it as mid" : "Press a joint to open it", cap: s.fixed === 2 ? (code ? "All records can be read" : "The hose: water runs through every piece") : code ? "Thick lines: records that could be bad" : "The hose: thick pieces could be blocked", alt: code ? "The records in a row" : "The hose with its joints",
          nodes: Array.from({ length: n + 1 }, (_, i) => { const [x, y] = pos(i), edge = i === 0 || i === n, S = s.seen[i]; return { k: "j" + i, x, y, r: 17, v: code ? i : i === 0 ? "tap" : i === n ? "end" : i, ...(edge && !code ? { pic: i ? "flower" : "tap", pw: 38, lab: i ? "" : "top" } : {}), ...(edge ? {} : { tap: "j" + i, lbl: code ? `Use ${i} as mid` : `Open joint ${i}` + (S === undefined || s.fixed === 2 ? "" : S ? ", it was wet" : ", it was dry") }), cls: s.fixed === 2 ? (i === n ? "ok" : "") : S === true ? "ok" : S === false ? "bad" : edge ? "" : i > s.lo && i < s.hi ? "" : "dim" }; }),
          edges: Array.from({ length: n }, (_, i) => ({ k: "p" + i, a: "j" + i, b: "j" + (i + 1), cls: s.fixed === 2 ? "seen" : i >= s.lo && i < s.hi ? "on" : "dim" })) },
        { t: "vars", items: code ? [["lo", s.lo], ["hi", s.hi], ["records left", left, done ? "ok" : ""], ["checks", s.checks]] : [["could be blocked", s.fixed === 2 ? 0 : left, done ? "ok" : ""], ["checks", s.checks]] },
        { t: "lines", more: true, prose: !code, items: [{ k: "note", v: s.fixed === 2 ? (code ? "The job runs, and a test guards the fix." : "The water runs again.") : s.fixed ? (code ? "One change at the cause. Now run it all again." : "The pot is gone. Now open the tap again.") : done ? (code ? `Culprit: records[${s.lo}], price "1,299.00"` : `Blocked: piece ${s.lo + 1}, between ${s.lo || "the tap"} and ${s.hi === n ? "the end" : s.hi}`) : code ? "Check mark: no crash up to here. Cross: a crash before here." : "Check mark: this joint is wet. Cross: it's dry." }] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "16 pieces, and Ola tries 3 joints in a line first: find the blocked piece with at most 4 more checks", c: "16 records, 3 checks in a line: find the culprit with 4 more or fewer" }, hint: { e: "Only 13 pieces are left after Ola. Which joint leaves about half, wet or dry?", c: "Only 13 records are left after the line. Which mid leaves about half, crash or no crash?" }, how: { e: "After Ola's three joints, 13 pieces are left. It opens the middle one each time: 9, 12, 14 and 13. Each check rules out about half, so 4 are enough.", c: "After three runs in a line, 13 records are left. It takes the middle each time: 9, 12, 14 and 13. Each run rules out about half, so 4 are enough." }, ok: x => x.end && x.inp.n === 16 && x.inp.first === 3 && x.acts.length > 0 && x.s.hi - x.s.lo === 1 && x.s.checks <= 7 && x.s.checks > 3, by: { inp: { n: 16, bug: 13, first: 3, go: 0 }, acts: ["j9", "j12", "j14", "j13"] } },
      { n: { e: "Find the blocked one of 32 pieces yourself with at most 5 checks, and let Ola try none", c: "Find the culprit in 32 records with 5 checks or fewer" }, hint: { e: "32, 16, 8, 4, 2: after how many checks is one piece left?", c: "32, 16, 8, 4, 2: after how many runs is one record left?" }, how: { e: "It opens the middle joint each time, so 32 pieces become 16, 8, 4, 2 and then 1. That's 5 checks, for any blocked piece.", c: "It takes the middle each time, so 32 records become 16, 8, 4, 2 and then 1. That's 5 runs, for any bad record." }, ok: x => x.end && x.inp.n === 32 && x.s.hi - x.s.lo === 1 && x.s.checks <= 5 && x.inp.first === 0 && x.acts.length > 0, by: { inp: { n: 32, bug: 22, first: 0, go: 0 }, acts: ["j16", "j24", "j20", "j22", "j23"] } },
      { n: { e: "Repair the hose, and make sure the water really runs", c: "Fix the cause and add a regression test" }, hint: { e: "The blocked piece is found already. What is left to do?", c: "The bad record is found already. What is left to do?" }, how: { e: "It takes away what stood on piece 11, and changes nothing else. Then it opens the tap again. Only the water at the end shows that the repair worked.", c: "It changes one thing, at the cause: the parser reads the comma now. Then it runs the whole job again and keeps a test, so the bug can't come back unseen." }, ok: x => x.end && x.s.fixed === 2, by: { acts: ["fix"] } },
    ],
    think: ["First make sure you can see the fault <b>every time</b>. Then you can test ideas.", "Choose the check where <b>both answers teach you a lot</b>. That's usually the one in the middle.", "Change one thing at a time, or you won't know what helped.", "Ask why it broke, and leave something behind that notices if it comes back."],
    life: ["<code>git bisect</code> halves the history of a project to find the change that broke it.", "One bulb takes down an old string of lights: a test in the middle shows which half has the fault.", "If you feel ill after certain meals, a doctor may ask you to leave some out and bring them back one at a time."],
    map: [["The hose with its pieces", "<code>records</code>"], ["The pieces that could be blocked", "<code>records[lo:hi]</code>"], ["Opening a joint", "<code>crashes(records[lo:mid])</code>"], ["Dry: it's before this joint", "<code>hi = mid</code>"], ["Water: it's after this joint", "<code>lo = mid</code>"], ["Moving the flowerpot", "Fixing the cause, not the symptom"], ["Looking for pots every time", "A regression test"]],
    limit: "Here one piece is blocked, and it's blocked all the time. With two blocked pieces, halving finds the first one: repair it and search again. If a fault comes and goes, one check can point you to the wrong half. Read the error message first: it often says where to begin.",
    pre: `def process(batch):
    return sum(float(r["price"]) for r in batch)
def session(n, bug, first, go, acts):
    records = [{"price": "1,299.00" if i == bug else str(i * 1.5)} for i in range(n)]
    lo, hi = 0, n
    for a in ["next"] * first + ["rest"] * go + acts:
        if a == "fix" or hi - lo == 1: continue
        if a == "rest":
            lo = bisect(records, lo, hi); hi = lo + 1; continue
        mid = lo + 1 if a == "next" else (lo + hi) // 2 if a == "mid" else int(a[1:])
        if lo < mid < hi: lo, hi = narrow(records, lo, hi, mid)
    return [lo, hi]`,
    py: (inp, acts) => `session(${inp.n}, ${inp.bug}, ${inp.first}, ${inp.go ? 1 : 0}, ${JSON.stringify(acts)})`,
    out: X => { const s = X.steps[X.steps.length - 1].s; return [s.lo, s.hi]; },
  });
})();
// ==== swe.agile ====
// Agile and Kanban: six costumes, two people. How many may be begun at the same time?
(() => {
  const N = [["Pirate", "Search"], ["Wizard", "Booking"], ["Queen", "Moving"], ["Robot", "Cancel"], ["Lion", "Reminder"], ["Clown", "Payment"]], WHO = ["Nia", "Tom"], SIZE = 3, WAIT = 3;
  const nm = (i, c) => N[i][c ? 1 : 0], and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], names = (L, c) => and(L.map(i => nm(i, c))), days = n => n === 1 ? "1 day" : n + " days";
  // one plan from the first to the last day. Every day each person begins something new if the limit allows it, or goes on with the oldest free one
  function plan({ limit, blocked, advice }) {
    const C = N.map(() => ({ need: SIZE, did: 0, a: 0, b: 0, extra: 0 })), log = []; let day = 0, first = 0;
    while (C.some(c => !c.b)) {
      day++; const L = { day, start: [], go: [], idle: [], fin: [], hit: [], held: [] }, busy = i => C[i].a && !C[i].b, held = i => busy(i) && blocked.includes(i) && day > C[i].a && day <= C[i].a + WAIT, today = new Set();
      L.held = C.map((_, i) => i).filter(held);
      WHO.forEach((w, p) => {
        const open = C.map((_, i) => i).filter(busy), next = C.findIndex(c => !c.a); let i;
        if (next >= 0 && open.length < limit) { i = next; C[i].a = day; L.start.push([p, i]); }
        else { i = open.find(k => !today.has(k) && !held(k)); if (i === undefined) return L.idle.push(p); L.go.push([p, i]); }
        today.add(i); C[i].did++;
      });
      const ready = C.map((_, i) => i).filter(i => busy(i) && C[i].did >= C[i].need);
      if (ready.length && !first) { first = day; if (advice === "yes") { L.hit = C.map((_, i) => i).filter(i => i !== ready[0] && busy(i)); for (const i of L.hit) { C[i].need++; C[i].extra = 1; } } L.firstOne = ready[0]; }
      L.fin = ready.filter(i => C[i].did >= C[i].need); for (const i of L.fin) C[i].b = day;
      L.cards = C.map(c => ({ ...c })); log.push(L);
    }
    return { log, first, last: day, sum: C.reduce((a, c) => a + c.b - c.a + 1, 0) };
  }
  const avg = r => Math.round(r.sum / N.length * 10) / 10;
  // where things stand in the picture (a wall with three columns): the cards, the two people beside them, and the row at the bottom for a person without work
  const PIC = ["ship", "owl", "castle", "robot", "lion", "balloon"], ICON = ["magnifier", "calendar", "clock", "hand", "bell", "card"], FACE = ["woman", "man"], ROW = i => 59 + 43 * i;
  const are = L => L.length > 1 ? "are" : "is", one = (L, a, b) => L.length > 1 ? a : b;
  // which text fits this input
  const kind = inp => inp.blocked.length ? "held" : inp.limit === 1 ? "one" : inp.limit > 2 ? "many" : "few";
  const GOT = {
    many: { e: "Two people can only sew two costumes at a time. Whatever else is begun lies there untouched. It takes longer to get ready, and when a change comes, it has to be changed too.", c: "Two developers can only work on two stories at a time. Whatever else is in progress waits: its cycle time grows, and when feedback brings a change, it needs rework too." },
    few: { e: "With one costume for each person, none of them lies there untouched. The first one is ready early, and what you learn from it costs little, because most of the others aren't begun.", c: "With a <b>WIP limit</b> near the number of developers, started stories don't wait. The first one brings feedback early, and a change means little rework." },
    one: { e: "With one place for two people, nothing lies there untouched, but somebody always has no work. A good first limit gives everybody one thing to do. Then try it out and change it.", c: "With a <b>WIP limit</b> of 1, no story waits for hands, but a developer waits for a story. A good first limit is about one story for each developer. Then adjust it." },
    held: { e: "A costume that waits for a zip still takes up a place. With a low limit, somebody soon has no work, so the trouble can't hide. Find the zip first, or leave a little room.", c: "On most boards, a blocked story still counts towards the <b>WIP limit</b>. With a low limit, somebody soon has no work, so the block can't hide. Clear it first, or leave a little room." },
  };
  PLAY({
    id: "swe.agile",
    name: { e: "Two people, six costumes: begin them all?", c: "A Kanban board with a WIP limit" },
    aim: { e: "See why finishing a few things early beats beginning everything at once.", c: "See why a small WIP limit brings feedback early and makes changes cheap." },
    link: { e: "Getting one costume ready, trying it on and learning from it: that is agile. How many may be begun at once is the WIP limit, and the picture is a Kanban board.", c: "Agile means: finish a small piece, show it, learn from it. A WIP limit helps: with few stories in progress, the first goes live early, and a change costs little." },
    story: { e: "Nia and Tom sew six costumes for a school play. Each is three days of work for one person. How many should they begin at once?", c: "Nia and Tom build six user stories for a booking app, three days each. The <b>WIP limit</b> says how many may be in progress at once." },
    task: { e: "Find out when the costumes are ready, and how much work the change costs.", c: "Find out when the stories are done, and how much rework the feedback costs." },
    press: { e: "Press a number to change how many may be begun at once. Press a costume, and its zip is missing.", c: "Press a number to change the WIP limit. Press a story to block it for 3 days after its first day." },
    watch: { e: "Costumes in the middle with nobody next to them. How many are there each day?", c: "Stories in the middle with nobody next to them. How many are there each day?" },
    got: inp => GOT[kind(inp)],
    quiz: { q: { e: "Two friends repair eight bikes. Each bike is an hour of work for one person. How do they get the first one ready soonest?", c: "A team has 12 stories in progress, and users still have nothing. What brings them something soonest?" }, a: 2,
      opts: [{ e: "Do a little work on every bike in turn", c: "Give each of the 12 stories a little time every day" }, { e: "It makes no difference: the work is the same", c: "Pull a few more stories, so that nobody is ever idle" }, { e: "Finish one each, then take the next", c: "Pull nothing new, finish what is nearly done" }],
      why: { e: "The work stays the same, but not the moment when something is ready. One by one, two bikes are ready after an hour. In turn, nothing is ready until near the end.", c: "Work on a story that is nearly done brings it to users. A new story only adds to the queue. And if each one gets a little time, all 12 are done late." } },
    second: ["At work", "blocks"],
    start: { limit: 6, blocked: [], advice: "yes" },
    turn: { inp: { limit: 4, blocked: [], advice: "yes" }, e: "The same costumes, but at most 4 may be begun at once. How many need extra work after the first is tried on?", c: "The same stories, but at most 4 may be in progress. How many need rework after the first feedback?" },
    inputs: [
      { k: "limit", n: { e: "Begun at once, at most", c: "WIP limit" }, t: "range", min: 1, max: 6 },
      { k: "advice", n: { e: "First one tried on", c: "Feedback on the first story" }, t: "pick", opts: [["yes", { e: "Needs a change", c: "Something changes" }], ["no", { e: "All is well", c: "No changes" }]] },
    ],
    tries: [
      { n: { e: "All at once, and no change comes", c: "Limit of 6, no changes" }, inp: { limit: 6, blocked: [], advice: "no" } },
      { n: { e: "Only one at a time", c: "Limit of 1" }, inp: { limit: 1, blocked: [], advice: "yes" } },
      { n: { e: "A zip is missing", c: "One story is blocked" }, inp: { limit: 2, blocked: [2], advice: "yes" } },
    ],
    random: r => ({ limit: 1 + Math.floor(r() * 6), blocked: N.map((_, i) => i).filter(() => r() < .2), advice: r() < .75 ? "yes" : "no" }),
    hint: { e: "Press a costume to make it wait 3 days for a zip after its first day of work. Press again to undo that. Then try another limit.", c: "Press a story to block it for 3 days after its first day: another team has to answer. Press again to undo that. Then try another limit." },
    run(inp, add) {
      const X = plan(inp), { limit, advice, blocked } = inp, s = { day: 0, cards: N.map(() => ({ need: SIZE, did: 0, a: 0, b: 0, extra: 0 })), at: [null, null], free: [], held: [], hit: [], end: false, first: 0 };
      add(null, s, `The rule: ${limit === 1 ? "only one costume" : `up to ${limit} costumes`} begun at once. ${!blocked.length ? "Each morning, both begin a new one if allowed, or go on with an old one." : `${names(blocked)} ${one(blocked, "have", "has")} no zip yet: after a day of work, ${one(blocked, "each", "it")} waits 3 days.`}`,
        `WIP limit ${limit}: ${limit === 1 ? "only one story" : `up to ${limit} stories`} in progress. ${!blocked.length ? "Each morning, both pull a new story if allowed, or go on with an old one." : `${names(blocked, 1)} ${are(blocked)} blocked: after one day of work, ${one(blocked, "each", "it")} waits 3 days for another team.`}`);
      let lost = 0, more = 0;
      X.log.forEach((L, k) => {
        const left = L.cards.filter(c => !c.a).length, busy = L.cards.map((_, i) => i).filter(i => L.cards[i].a && !L.cards[i].b), open = busy.length, f = L.firstOne !== undefined, idle = L.idle.map(p => WHO[p]), H = L.held, still = H.every(i => s.held.includes(i)) ? "still " : "";
        const begun = L.start.map(q => q[1]), on = L.go.map(q => q[1]), work = begun.concat(on), lie = busy.filter(i => !work.includes(i) && !H.includes(i)).length;   // lie: begun, but nobody is there, and no zip is missing
        const zip = one(H, "wait for zips", "waits for a zip"), heldE = H.length ? ` ${names(H)} ${zip}.` : "", heldC = H.length ? ` ${names(H, 1)} ${are(H)} blocked.` : "";
        let e, c, ask = null;
        if (f) {
          const n = L.hit.length, F = L.firstOne, fin = L.fin;
          e = advice === "no" ? `${names(fin)} ${are(fin)} ready and ${one(fin, "fit", "fits")} well. ${open ? `Until now, nobody could know that, and ${open === 1 ? "one more was" : open + " more were"} already begun.` : "The next one can use the same pattern."}` : `${nm(F)} is tried on, and on stage it's clear: all the others need brighter colours. ${n > 1 ? `The ${n} already begun take a day longer.` : n ? "The one already begun takes a day longer." : "None of them is begun, so no work is lost."}`;
          c = advice === "no" ? `${names(fin, 1)} ${are(fin)} live and ${one(fin, "work", "works")} well. That's the first real feedback${open ? `, with ${open} more already in progress` : ""}.` : `${nm(F, 1)} goes live. Its users want the weekday next to each date on all the other screens too. ${n > 1 ? `${n} stories in progress need a day of rework.` : n ? "One story in progress needs a day of rework." : "Nothing is in progress, so no work is lost."}`;
          if (advice === "yes") { const o = [...new Set([0, 1, n, 5])].sort((a, b) => a - b).slice(0, 4); ask = { q: { e: `${nm(F)} is tried on. On stage it turns out that all the other costumes need brighter colours. How many of them take extra work?`, c: `${nm(F, 1)} is live, and its users want a change to all the other stories. How many of them need rework?` }, opts: o.map(v => ({ e: v === 0 ? "None" : String(v), c: v === 0 ? "None" : String(v) })), a: o.indexOf(n), why: n ? { e: "Only costumes that are already begun must be changed. The ones not begun will be made right the first time.", c: "Only stories already in progress need rework. The ones still in To do are just an idea on a card." } : { e: "None of the others is begun, so there is nothing to change.", c: "None of the others is in progress, so there is nothing to redo." } }; }
        } else if (L.fin.length) {
          const room = Math.min(2, left, limit - open);
          e = `${names(L.fin)} ${are(L.fin)} ready. ${room > 1 ? "Tomorrow there is room for two new ones." : left ? "Tomorrow there is room for a new one." : open ? `Now only ${open === 1 ? nm(busy[0]) + " is" : open + " costumes are"} left to finish.` : L.fin.length > 1 ? "Those were the last two." : "That was the last one."}${heldE}`;
          c = `${names(L.fin, 1)} ${are(L.fin)} done. ${room > 1 ? "That frees two places in progress." : left ? "That frees a place, so a new story can be pulled." : open ? `To do is empty, and only ${open === 1 ? nm(busy[0], 1) + " is" : open + " stories are"} left to finish.` : "The board is empty."}${heldC}`;
        } else if (idle.length) {
          const all = idle.length > 1, W = WHO[1 - L.idle[0]], full = left && open >= limit, does = i => `${W} ${begun.length ? "begins" : "goes on with"} ${i}.`, again = all ? "Two more working days are lost." : "Another working day is lost.";
          e = H.length ? full ? lost ? `${names(H)} ${still}${zip}. ${again}` : `${and(idle)} can't sew today: ${names(H)} ${one(H, "wait for zips, but still take up places", "waits for a zip, but still takes up a place")}. Time to find that zip?` : `${and(idle)} can't sew today: ${names(H)} ${still}${zip}, and nothing else is free.`
            : limit === 1 ? `${does(nm(work[0]))} ${lost ? begun.length ? `${idle[0]} still has no work.` : `${idle[0]} waits: another working day is lost.` : `${idle[0]} has no work, because only one may be begun. One place is too few for two people.`}`
            : `Only ${nm(busy[0])} is left, and ${W} is on it. ${idle[0]} can't help: one costume is work for one person.`;
          c = H.length ? `${and(idle)} ${one(idle, "have", "has")} no story to work on.${heldC} ${!full ? "Nothing else is free." : lost ? again : one(H, "They still count towards the limit: clear a block, or ask if the limit is too low.", "It still counts towards the limit: clear the block, or ask if the limit is too low.")}`
            : limit === 1 ? `${W} ${begun.length ? "pulls" : "works on"} ${nm(work[0], 1)}. ${lost ? begun.length ? `${idle[0]} still has nothing to pull.` : `${idle[0]} waits: another working day is lost.` : `${idle[0]} may not pull anything. A limit below the number of people leaves somebody without work.`}`
            : `Only ${nm(busy[0], 1)} is left, and ${W} is on it. Nothing is left to pull.`;
          lost += idle.length;
        } else if (begun.length) {
          e = !k ? `Nia and Tom each begin a costume. ${limit > 2 ? `The rule allows ${limit > 3 ? limit - 2 : "one"} more.` : "That's all the rule allows: before a new one is begun, one of these must be ready."}`
            : H.length ? `${names(begun)} ${are(begun)} begun.${heldE} The rule left some room, so nobody has to stop.`
            : lie ? more++ ? `${names(begun)} ${are(begun)} begun too, so ${open} are begun now. Everyone is busy, but ${lie > 1 ? lie + " lie" : "one lies"} there untouched.` : `${names(begun)} ${are(begun)} begun too. That makes ${open}, but two people can only sew two at a time: ${lie > 1 ? lie + " lie" : "one lies"} there untouched.`
            : `${names(begun)} ${are(begun)} begun. Every costume in the middle has somebody sewing it.`;
          c = !k ? `Two stories are pulled. ${limit > 2 ? `The limit allows ${limit > 3 ? limit - 2 : "one"} more.` : "That's the limit: from now on, finish before you start."}`
            : H.length ? `${names(begun, 1)} ${are(begun)} pulled.${heldC} The limit left some room, so work goes on.`
            : lie ? `${names(begun, 1)} ${are(begun)} pulled, so ${open} are in progress. Two developers can only work on two: ${lie > 1 ? lie + " wait" : "one waits"}.`
            : `${names(begun, 1)} ${are(begun)} pulled. Every story in progress has someone on it.`;
          if (k === 1 && limit > 3) ask = { q: { e: "Both have worked for one day, and two costumes are begun. What happens on day 2?", c: "Two stories are in progress, and the limit still has room. What happens on day 2?" }, opts: [{ e: "They go on with the same two", c: "Both go on with their story" }, { e: "They begin two more", c: "Two more are pulled" }, { e: "They finish one together", c: "They finish one together" }], a: 1, why: { e: "The rule lets them begin new ones, and new things look like progress. So the first two lie there untouched.", c: "Nothing stops them, and starting feels like progress. So the first two stories wait." } };
        } else {
          e = `${names(on)} ${one(on, "get", "gets")} another day of work.${heldE}${lie ? ` ${lie > 1 ? lie + " more lie" : "One more lies"} there untouched.` : H.length ? "" : " Nothing else is begun, so nothing has to wait."}`;
          c = `Work on ${names(on, 1)}.${heldC}${lie ? ` ${lie > 1 ? lie + " more in progress wait" : "One more in progress waits"}, and that counts as part of the cycle time.` : H.length ? "" : " Every story in progress has someone on it."}`;
        }
        Object.assign(s, { day: L.day, cards: L.cards, at: WHO.map((_, p) => { const q = L.start.concat(L.go).find(q => q[0] === p); return q ? q[1] : null; }), free: L.idle, held: H, hit: L.hit }); if (f) s.first = L.day;
        add(null, s, e, c, ask);
      });
      const A = avg(X), redo = X.log.reduce((n, L) => n + L.hit.length, 0), lazy = X.log.reduce((n, L) => n + L.idle.length, 0), wd = !lazy ? "no working day" : lazy === 1 ? "1 working day" : lazy + " working days"; Object.assign(s, { at: [null, null], free: [], held: [], hit: [], end: true });
      const o = [{ e: "Less work for each costume", c: "Each story had less work in it" }, { e: "Less time lying there untouched", c: "Less waiting between start and done" }, { e: "Faster sewing", c: "Developers worked faster" }], days2 = `First ready on day ${X.first}, last on day ${X.last}`, K = kind(inp);
      add(null, s, K === "many" ? `${days2}. Two people can only sew two at a time, so the other costumes that were begun lay there untouched.${advice === "yes" ? " And the change made extra work on each of them." : ""}` : K === "one" ? `${days2}, with ${wd} lost: two people had only one place, so somebody always had no work.` : K === "held" ? `${days2}, with ${wd} lost. A costume that waits for a zip still takes up a place.` : `${days2}. With few begun at once, the first try-on comes early, while a change still costs little.`,
        `First story live on day ${X.first}, all done on day ${X.last}. Average cycle time: ${days(A)}${redo ? `, with ${days(redo)} of rework` : ""}. ${K === "held" ? "A blocked story still takes up a place." : K === "many" ? "Each story is 3 days of work: the rest was waiting." : K === "one" ? "Too low: one developer had nothing to pull." : redo ? "Early feedback kept the rework small." : "Nothing waits, so each story is done soon after it starts."}`,
        limit === 1 || blocked.length ? null : { q: { e: "If fewer are begun at once, a costume takes fewer days from first stitch to ready. What is the main reason?", c: "A lower WIP limit usually shortens the cycle time. What is the main reason?" }, opts: o, a: 1, why: { e: "Each costume is still about three days of sewing. What goes away is the time when nobody touches it.", c: "A story is still about three days of work. What shrinks is the time it waits for someone after it was started." } });
      return { first: X.first, last: X.last, sum: X.sum };
    },
    draw(s, { inp, code }) {
      const v = i => nm(i, code), busy = s.cards.filter(c => c.a && !c.b).length, sews = i => WHO[s.at.indexOf(i)];
      const head = [[39, 74, code ? "To do" : "Not begun"], [163, 164, code ? `Doing: ${busy}, limit ${inp.limit}` : `Begun: ${busy}, at most ${inp.limit}`], [304, 108, code ? "Done" : "Ready"]].map(([x, bw, t], i) => ({ k: "h" + i, x, y: 17, box: true, bw, v: t, cls: "seen" }));
      const card = (c, i) => { const z = inp.blocked.includes(i), h = s.held.includes(i), no = code ? "blocked" : "no zip", sub = c.b ? `took ${days(c.b - c.a + 1)}` : h || z && !c.a ? no : c.a ? `${c.did} of ${c.need}` : "";
        return { k: "card" + i, x: c.b ? 270 : c.a ? 102 : 25, y: ROW(i), pic: (code ? ICON : PIC)[i], pw: 34, lab: "right", v: v(i), sub, tap: "c" + i, lbl: `${v(i)}, ${c.b ? "ready, " + sub : c.a ? `${c.did} of ${c.need} days of work, ${h ? no : sews(i) ? sews(i) + " is on it" : "nobody is on it"}` : "not begun"}. Press: ${z ? (code ? "no block" : "zip is there") : code ? "block it for 3 days" : "zip is missing for 3 days"}`, cls: s.hit.includes(i) || h ? "bad" : c.b ? "ok" : sews(i) ? "on" : "" }; };
      const people = WHO.map((w, p) => { const i = s.at[p]; return { k: "p" + p, x: i === null && !p ? 102 : 200, y: i === null ? ROW(N.length) : ROW(i), pic: FACE[p], pw: 30, lab: "right", v: w, sub: s.free.includes(p) ? "no work" : "" }; });
      const D = s.cards.filter(c => c.b), max = Math.max(12, plan(inp).last), mean = D.length ? Math.round(D.reduce((a, c) => a + c.b - c.a + 1, 0) / D.length * 10) / 10 : "?";
      return [
        { t: "cells", k: "limit", can: code ? "Press a number to change the WIP limit" : "Press how many may be begun at once", items: [1, 2, 3, 4, 5, 6].map(n => ({ k: n, v: n, tap: "n" + n, cls: n === inp.limit ? "on" : "", lbl: code ? `WIP limit ${n}` : `At most ${n} begun at once` })) },
        { t: "graph", k: "wall", h: 338, mw: 460, cap: s.day ? (code ? `The board on day ${s.day}` : `The wall on day ${s.day}`) : code ? "The board before day 1" : "The wall before day 1", alt: code ? "Kanban board with three columns" : "A wall with three columns", nodes: head.concat(s.cards.map(card), people), edges: [] },
        { t: "time", more: true, cap: code ? "From start to done, in days" : "From first stitch to ready, in days", max, tick: max > 20 ? 5 : 2, rh: 21, left: 70, mw: 500, now: s.day, lanes: s.cards.map((c, i) => ({ n: v(i), bars: c.a ? [{ a: c.a - 1, b: c.b || s.day, cls: c.b ? "seen" : "on", v: c.b ? days(c.b - c.a + 1) : "" }] : [] })) },
        { t: "vars", more: true, items: [[code ? "first one live" : "first ready", s.first ? "day " + s.first : "?"], [code ? "avg. cycle time" : "days for each", mean]] },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); if (k[0] === "n") inp.limit = i; else inp.blocked = N.map((_, j) => j).filter(j => j === i ? !inp.blocked.includes(j) : inp.blocked.includes(j)); return { inp }; },
    goals: [
      { n: { e: "Have all six ready by day 10, and let none of them take longer than 4 days", c: "Have all six done by day 10, and no cycle time longer than 4 days" }, hint: { e: "Two people can sew only two at a time. What happens to the others that are begun?", c: "Two developers can work on only two at a time. What happens to the other stories in progress?" }, how: { e: "It allows only two at once, one for each person. So none lies there untouched, and when the change comes, only one costume needs an extra day.", c: "It sets the limit to 2, one story for each developer. So none of them waits, and when the feedback comes, only one story needs rework." }, ok: x => x.end && x.result.last <= 10 && x.s.cards.every(c => c.b - c.a + 1 <= 4), by: { inp: { limit: 2, blocked: [], advice: "yes" } } },
      { n: { e: "Queen's zip is missing, and the first try-on brings a change: still have all six ready by day 10", c: "Moving is blocked, and the first feedback brings a change: still have all six done by day 10" }, hint: { e: "A costume without a zip still takes up a place. How many places leave work for both?", c: "A blocked story still counts towards the limit. Which limit leaves work for both?" }, how: { e: "It allows three at once. While Queen waits for its zip and takes up one place, there are two places left. So both always have something to sew.", c: "It sets the limit to 3. While Moving is blocked and takes up one place, two places are left. So both developers can go on working." }, ok: x => x.end && x.inp.blocked.join() === "2" && x.inp.advice === "yes" && x.result.last <= 10, by: { inp: { limit: 3, blocked: [2], advice: "yes" } } },
    ],
    think: ["When everything is started and nothing is done, <b>stop starting and start finishing</b>.", "Ask what the smallest thing is that someone can really use. Finish that first and learn from it.", "Too low a limit leaves people without work, too high a limit hides the waiting. Begin near the number of people and adjust."],
    life: ["Kanban cards come from car factories in Japan, where they kept parts from piling up between machines.", "A cook who tastes the first pancake can still change the batter for all the others.", "Finishing one homework task before the next one means that at least something is ready by the evening."],
    map: [["A costume", "A user story"], ["The wall with three columns", "The Kanban board"], ["Begun at the same time, at most", "The WIP limit"], ["Days from first stitch to ready", "Cycle time"], ["Trying on the first costume", "Feedback from real users"], ["The missing zip", "A blocked story"]],
    limit: "This is a small model: both people begin something new whenever the limit allows it, even when older work isn't finished. Real stories differ in size, people help each other, and switching between tasks costs extra time, which isn't counted here. Scrum limits work in another way: a team picks a small amount for each sprint.",
    pre: `def plan(limit, blocked, advice):
    cards = [dict(need=${SIZE}, did=0, a=0, b=0) for _ in range(${N.length})]
    day = first = 0
    while any(not c["b"] for c in cards):
        day += 1
        today = []
        for person in range(2):
            doing = [i for i, c in enumerate(cards) if c["a"] and not c["b"]]
            todo = [i for i, c in enumerate(cards) if not c["a"]]
            if todo and len(doing) < limit:
                i = todo[0]; cards[i]["a"] = day
            else:
                free = [i for i in doing if i not in today and not (i in blocked and cards[i]["a"] < day <= cards[i]["a"] + ${WAIT})]
                if not free: continue
                i = free[0]
            today.append(i); cards[i]["did"] += 1
        ready = [i for i, c in enumerate(cards) if c["a"] and not c["b"] and c["did"] >= c["need"]]
        if ready and not first:
            first = day
            if advice:
                for i, c in enumerate(cards):
                    if i != ready[0] and c["a"] and not c["b"]: c["need"] += 1
        for i in ready:
            if cards[i]["did"] >= cards[i]["need"]: cards[i]["b"] = day
    return {"first": first, "last": day, "sum": sum(c["b"] - c["a"] + 1 for c in cards)}`,
    py: ({ limit, blocked, advice }) => `plan(${limit}, ${JSON.stringify(blocked)}, ${advice === "yes" ? "True" : "False"})`,
  });
})();
// ==== swe.gitadv ====
// Rebase and merge as jars of slime: a jar can't be changed, only made again, and whoever has a piece of an old jar brings everything in it back.
(() => {
  const TH = { start: { e: "plain", c: "start" }, blue: { e: "blue", c: "theme" }, glit: { e: "glitter", c: "debug" }, bead: { e: "beads", c: "search" }, lemon: { e: "lemon", c: "login" }, mix: { e: "mixed", c: "merge" } };
  const ALL = ["lemon", "blue", "glit", "bead"], ROW = [38, 108, 188];
  // where each jar stands: row, x in the everyday view, x in the code view, side of its label. Two numbers: Kim's old piece came from jar 3, or from jar 2
  const AT = { start: [0, 72, 88, "top"], blue: [1, 114, 88], glit: [1, 176, 167, "right"], bead: [2, [246, 214], [227, 147]], lemon: [0, 240, 246, "top"], f0: [1, 278, 246, "right"], f1: [1, 332, 325, "top"], last: [2, 335, 325] };
  const BAD = { blue: "it comes off on your fingers", glit: "it sticks to everything" };   // why you leave it out
  const cd = x => `<code>${x}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], up = t => t[0].toUpperCase() + t.slice(1);
  const e_ = L => and(L.map(x => TH[x].e)), c_ = L => and(L.map(x => cd(TH[x].c))), be = (L, one, many) => L.length > 1 ? many : one, jars = L => (L.length > 1 ? "jars " : "jar ") + and(L);
  // a jar and all the jars behind it, along the arrows
  const past = (s, id, seen = new Set()) => { if (!seen.has(id)) { seen.add(id); s.jars[id - 1].par.forEach(p => past(s, p, seen)); } return seen; };
  // what is in a jar: each thing, with the jars where it was mixed in
  const inside = (s, id) => { const L = {}; [...past(s, id)].sort((a, b) => a - b).forEach(i => { const t = s.jars[i - 1].t; (L[t] = L[t] || []).push(i); }); return L; };

  // the program that is shown: the last lines are the story that the learner has chosen
  const program = ({ you, leave, kim, from }) => { const late = kim === "late", seen = ["    seen = mine    # Kim pulls this", "seen"]; return [
    ["commits = {}    # id -> (change, parents)"], [""],
    ["def commit(change, *parents):"], ["    new = len(commits) + 1", "c1"], ["    commits[new] = (change, parents)", "c2"], ["    return new", "c3"], [""],
    ["def history(tip):    # this one and all before"], ["    found = {tip}"], ["    for parent in commits[tip][1]:"], ["        found |= history(parent)"], ["    return found"], [""],
    ["def rebase(tip, since, onto, drop=()):"], ["    for c in sorted(history(tip) - history(since)):", "r1"], ["        if commits[c][0] not in drop:", "r2"], ["            onto = commit(commits[c][0], onto)", "r3"], ["    return onto", "r4"], [""],
    ["def story():"], ['    main = commit("start")', "start"], ["    mine = main    # your branch", "branch"], ['    mine = commit("theme", mine)', "blue"], !late && from === "2" && seen, ['    mine = commit("debug", mine)', "glit"], !late && from === "3" && seen,
    !late && ['    kim = commit("search", seen)', "bead"], ['    main = commit("login", main)', "lemon"],
    [you === "both" ? '    mine = commit("merge", mine, main)' : `    mine = rebase(mine, main, main${leave.length ? `, [${leave.map(x => `"${TH[x].c}"`).join(", ")}]` : ""})`, "you"],
    [kim === "both" ? '    kim = commit("merge", kim, mine)' : kim === "own" ? "    kim = rebase(kim, seen, mine)" : '    kim = commit("search", mine)', "kim"], ["    return kim", "end"],
  ].filter(Boolean); };

  function story(inp, add) {
    const { you, leave, kim, from } = inp, P = program(inp), ln = (...k) => k.map(x => P.findIndex(l => l[1] === x) + 1), made = k => ln(k, "c1", "c2", "c3");
    const s = { jars: [], main: null, mine: null, kim: null, now: null, you: false, did: false, back: [] }, late = kim === "late", out = you === "again" ? leave : [];
    const jar = (t, par, at) => { s.jars.push({ t, par, at }); return s.now = s.jars.length; };
    s.main = s.mine = jar("start", [], "start");
    add(made("start").concat(ln("branch")), s, "Your club has one jar of plain slime for the school fair. You have an idea for a better one, so you take a piece. The number next to a name shows which jar the next piece will come from.", `${cd("main")} has one commit. Your own branch starts there: ${cd("mine")} is a second name for commit 1. A commit never changes. A new one only points back to its parent.`);
    s.mine = jar("blue", [1], "blue");
    add(made("blue"), s, "You mix in blue: jar 2. The arrow leads to the jar that your piece came from. That one is still plain.", `Commit 2 saves your theme and the number of its parent, 1. Nothing changes in commit 1. Only ${cd("mine")} moves on, to 2.`);
    s.mine = jar("glit", [2], "glit");
    add(made("glit"), s, "You take a piece of jar 2 and mix in glitter: jar 3. It's blue as well, because it came from jar 2.", `Commit 3 adds some debug prints. Its parent is 2, so ${cd("history(3)")} has the theme as well.`);
    if (!late) {
      s.kim = jar("bead", [+from], "bead");
      add((from === "3" ? ln("seen") : []).concat(made("bead")), s, from === "3" ? "Kim likes it. She takes a piece of jar 3 and mixes in beads: jar 4." : "Kim likes the blue, but not the glitter. So she takes a piece of jar 2 and mixes in beads: jar 4.", from === "3" ? "Kim has pulled your branch and goes on from there: commit 4, a search box, with parent 3." : "Kim pulled your branch when it still ended at 2, and goes on from there: commit 4, a search box, with parent 2.");
    }
    const lem = s.main = jar("lemon", [1], "lemon");
    add(made("lemon"), s, `Meanwhile, the club mixes lemon into a piece of its own slime: jar ${lem}. That's the one for the fair now, and yours doesn't smell of lemon.`, `Meanwhile, somebody repairs the login on ${cd("main")}: commit ${lem}. Your branch started before that, so it doesn't have the fix.`);
    // you want the lemon too
    if (you === "both") {
      s.you = true; s.mine = jar("mix", [3, lem], "f0");
      add(made("you"), s, `You mix your slime with a piece of the club's: jar ${s.mine}. It has everything from both: the lemon and the blue, and the glitter too.`, `${cd("git merge main")} adds commit ${s.mine} with two parents, 3 and ${lem}. Your old commits stay part of the branch, the debug prints too.`,
        { q: { e: "You want the lemon too, so you mix your slime with a piece of the club's. What happens to your glitter?", c: `You want the login fix and type ${cd("git merge main")}. What happens to your commits 2 and 3?` }, opts: [{ e: "It stays in the slime", c: "Nothing: they stay as they are" }, { e: "It goes, because the club's slime has none", c: `They are made again, behind ${lem}` }, { e: "It gets into the club's jar as well", c: "They are squashed into one commit" }], a: 0, why: { e: "Mixing two together keeps everything from both. And you only took a piece, so the club's jar stays as it is.", c: "A merge only adds one commit, and that one points to both sides. So it's safe for a branch that others have." } });
    } else {
      const keep = ["blue", "glit"].filter(x => !out.includes(x)), o = out[0], no = o === "glit" ? 3 : 2, ask = out.length > 1
        ? { q: { e: "You want the lemon too, but the blue and the glitter have to go. What do you do?", c: `You want the login fix, but none of your own commits any more. In ${cd("git rebase -i main")}, you mark both with ${cd("drop")}. Where does ${cd("mine")} point then?` }, opts: [{ e: "You pick them both out of jar 3", c: "To 3: there is nothing to do" }, { e: "You go back to jar 1", c: "To 1, where your branch began" }, { e: `You take a piece of jar ${lem}`, c: `To ${lem}, just like main` }], a: 2, why: { e: `What's mixed in never comes out. Jar 1 has no glitter, but no lemon either. Jar ${lem} has just what you want.`, c: `A rebase starts at the end of ${cd("main")} and puts your commits on top. If none is left, ${cd("mine")} ends up where ${cd("main")} is.` } }
        : o ? { q: { e: `You want the lemon too, and the ${TH[o].e} has to go. How do you get it out of your slime?`, c: `You want the login fix, and the ${o === "glit" ? "debug prints have" : "theme has"} to go. In ${cd("git rebase -i main")}, you mark commit ${no} with ${cd("drop")}. What does git do?` }, opts: [{ e: "You pick it out of jar 3", c: `It takes the ${o === "glit" ? "prints" : "theme"} out of commit ${no}` }, { e: "You mix more plain slime into jar 3", c: `It deletes commit ${no} and leaves the rest alone` }, { e: "You start again without it", c: "It makes new commits, without this one" }], a: 2, why: { e: `What's mixed in never comes out, and more slime only spreads it. So you need a new jar, made from one without ${TH[o].e}.`, c: `A commit can't be changed, and nothing is deleted. A rebase makes your commits again on top of ${cd("main")}, and ${cd("drop")} means: not this one.` } } : null;
      s.you = true;
      if (!keep.length) {
        s.mine = s.main; s.now = lem;
        add(ln("you", "r1", "r2"), s, `Without the blue and the glitter, there is nothing of yours to mix in. So you just take a piece of the club's jar ${lem}.`, `${cd("drop")} for both commits: nothing is left to make again, so the rebase returns ${lem}.`, ask);
      }
      keep.forEach((x, i) => {
        s.mine = jar(x, [i ? s.mine : lem], "f" + i);
        const L = (i ? [] : ln("you")).concat(ln("r1", "r2", "r3", "c1", "c2", "c3"));
        if (i) return add(L, s, `Then the glitter, just as before: jar ${s.mine}. It has to go in again too, because jar ${s.mine - 1} has nothing from jar 3 in it.`, `Then the debug prints, as commit ${s.mine}. Their parent is ${s.mine - 1} now, not 2, so this has to be a new commit too.`);
        add(L, s, o ? `So you take a piece of the club's jar ${lem} and mix in only the ${TH[x].e}: jar ${s.mine}. This time, you leave the ${TH[o].e} out: ${BAD[o]}.` : `You want the lemon too, so you start again. You take a piece of the club's jar ${lem} and mix in blue: jar ${s.mine}. Now it's blue and smells of lemon.`,
          o ? `The rebase starts at ${lem} and makes your commits again. ${cd("pick")} for ${cd(TH[x].c)}: that gives commit ${s.mine}. ${cd("drop")} for ${cd(TH[o].c)}: that one isn't made again.` : `You want the login fix, so you rebase. Git starts at ${lem} and makes your commits again, the oldest first. The theme becomes commit ${s.mine}, with a new parent.`, ask);
      });
      const f = keep.length ? lem + 1 : 0, w = keep[0] === "glit" ? 3 : 2;
      add(ln("r4", "you"), s, `${f ? `Jar ${s.mine} is yours from now on.` : `You go on from jar ${lem} now, like the club.`} Jars 2 and 3 are still on the shelf, as full as before. You just don't use them any more.`,
        `${cd("mine")} points to ${s.mine} now${f ? "" : ", just like " + cd("main")}. Commits 2 and 3 still exist: only the name has left them. ${late ? `If they are on the server already, you need ${cd("git push --force-with-lease")} now.` : `A normal push is refused now, because ${s.mine} doesn't lead back to them. So you need ${cd("git push --force-with-lease")}.`}`,
        f ? { q: { e: `Is jar ${f} just jar ${w}, standing in a new place?`, c: `Is commit ${f} just commit ${w}, moved to a new place?` }, opts: [{ e: `No, jar ${w} is still there as well`, c: `No, ${w} is still there as well` }, { e: `Yes, so jar ${w} is gone now`, c: `Yes, so ${w} is gone now` }], a: 0, why: { e: `Jar ${f} started with a piece of jar ${lem}, so it has lemon in it. Nobody has touched jar ${w}.`, c: "A commit's id is worked out from everything in it, and its parent is a part of that. With another parent, it's another commit." } } : null);
    }
    // Kim wants it too
    s.did = true; const old = s.kim, own = s.mine !== s.main;   // own: you have a jar of your own, not just a piece of the club's
    if (kim === "both") {
      s.kim = jar("mix", [old, s.mine], "last");
      const L = inside(s, s.kim), back = out.filter(x => L[x]), twice = ALL.filter(x => (L[x] || []).length > 1), n = s.kim, d = twice[0], first = twice.map(x => L[x][0]), again = twice.map(x => L[x][1]);
      s.back = back.flatMap(x => L[x]);
      const Q = back.length ? { q: { e: `Kim wants the lemon too, so she mixes her slime with yours. Where ${be(back, "does", "do")} the ${e_(back)} in the new mix come from?`, c: `Kim merges your new branch. Which way ${be(back, "does", "do")} ${c_(back)} still get into ${cd("history(kim)")}?` },
        opts: [own ? { e: `From your new jar ${s.mine}`, c: `Through your new commit ${s.mine}` } : { e: `From your piece of jar ${lem}`, c: `Through your side, ${lem}` }, { e: `From her own piece of jar ${from}`, c: `Through Kim's own commit ${old}` }, own ? { e: `From the club's jar ${lem}`, c: `Through commit ${lem} on main` } : { e: "From jar 1, the first of all", c: "Through commit 1, the first of all" }], a: 1,
        why: { e: `Her slime comes from jar ${from}, so the ${e_(back)} ${be(back, "was", "were")} in it all the time. Yours has ${be(back, "none", "neither")}, but mixing two together keeps everything from both.`, c: `Commit ${old} still leads back to ${from}. Your side doesn't, but a merge keeps everything that either side can reach.` } }
        : d ? { q: { e: `Kim wants the lemon too. She mixes her slime with yours. How often has ${TH[d].e} gone into jar ${n}, if you follow all the arrows back?`, c: `Kim merges your new branch. How often is ${cd(TH[d].c)} in ${cd("history(kim)")} then?` }, opts: [{ e: `Once: it's the same ${TH[d].e}`, c: "Once: it's the same change" }, { e: `Once: jar ${L[d][1]} replaces jar ${L[d][0]}`, c: `Once: ${L[d][1]} replaces ${L[d][0]}` }, { e: `Twice: in ${jars(L[d])}`, c: `Twice: as ${L[d][0]} and as ${L[d][1]}` }], a: 2, why: { e: `Kim's slime comes from the old jar ${L[d][0]}, and yours from the new jar ${L[d][1]}. Both are in there now.`, c: `Commit ${L[d][1]} has the same change as ${L[d][0]}, but it's another commit. The merge leads back to both.` } } : null;
      add(made("kim"), s, you === "both" ? `Kim wants the lemon too, so she mixes her slime with yours: jar ${n}. Each thing has gone in only once, because her slime and yours both come from the same jar ${from}.`
        : back.length ? `The ${e_(back)} ${be(back, "is", "are")} back! Follow the arrows from jar ${n}: they also lead to ${jars(s.back)}.${d ? ` And ${TH[d].e} has gone in twice, in jar ${L[d][0]} and in jar ${L[d][1]}.` : ""}` : `Jar ${n} has everything from both. ${up(e_(twice))} ${be(twice, "has", "have both")} gone in twice: in the old ${jars(first)}, and again in your new ${jars(again)}.`,
        you === "both" ? `Kim merges too: commit ${n}, with parents ${old} and ${s.mine}. Both sides lead back to the same commit ${from}, so each change is there once.`
          : back.length ? `${c_(back)} ${be(back, "is", "are")} back! Commit ${n} has two parents, ${old} and ${s.mine}, and through ${old} it leads back to ${and(s.back)}.${d ? ` And ${cd(TH[d].c)} is there twice, as ${and(L[d])}.` : ""}` : `Commit ${n} has two parents, ${old} and ${s.mine}. So ${c_(twice)} ${be(twice, "is", "are both")} in the history twice: as ${and(first)}, and again as ${and(again)}.`, Q);
      add(ln("end"), s, you === "both" ? "You mixed, Kim mixed, and nobody started again. So all the old jars still count. The price: nothing was left out, and the glitter is still in it."
        : back.length ? `Kim still had a piece of jar ${from}, and mixing keeps everything. You can leave something out of your own slime, but not out of hers. So start again only before you give a piece away.` : `Kim still had a piece of the old jar ${from}, and you mixed the same ${be(twice, "thing", "things")} in again. That makes ${be(twice, "a new jar, not the old one", "new jars, not the old ones")} once more. So start again only before you give a piece away.`,
        you === "both" ? `You merged, Kim merged, and nobody rewrote anything. So both of you still share the old commits. The price: nothing is tidied up, and ${cd("debug")} is still there.`
          : back.length ? `Kim still had the old commits, and a merge keeps everything that either side leads to. A rebase replaces <b>your</b> commits, not the copies that others have. So rewrite only commits that nobody else has.` : `Kim still had ${be(twice, "commit", "commits")} ${and(first)}, and your rebase made the same ${be(twice, "change", "changes")} again. With another parent, ${be(twice, "that's a new commit", "those are new commits")}. So rewrite only commits that nobody else has.`);
    } else if (kim === "own") {
      s.kim = jar("bead", [s.mine], "last"); const n = s.kim, all = from === "3" ? "theme, debug and search" : "theme and search";
      add(ln("kim", "r1", "r2", "r3", "c1", "c2", "c3"), s, `Kim takes a piece of ${own ? "your " : ""}jar ${s.mine}${own ? "" : " as well"} and mixes in only what is hers, the beads: jar ${n}. ${you === "both" ? `Only her old jar ${old} isn't used any more.` : `No arrow leads from there to jars 2, 3 and ${old}.`}`, `${cd("git pull --rebase")}: only Kim's own commit is made again, as ${n}, on top of ${s.mine}. ${you === "both" ? `Only her old commit ${old} isn't used any more.` : `Nothing leads from there to 2, 3 and ${old}.`}`,
        { q: { e: `Kim starts again${you === "both" ? "" : " too"}, with a piece of ${own ? "your " : ""}jar ${s.mine}. What does she have to mix in?`, c: `Kim types ${cd("git pull --rebase")}. Which commits are made again on top of ${s.mine}?` }, opts: [{ e: `Everything that is in jar ${old}`, c: "All that Kim has: " + all }, { e: "Only her own beads", c: "Only Kim's own: search" }, { e: `Jar ${old} itself`, c: "None: the name just moves" }], a: 1,
          why: you === "both" ? { e: `The rest is in your jar ${s.mine} already: you mixed it all together. Only her beads are missing.`, c: `${from === "3" ? "Commits 2 and 3 are" : "Commit 2 is"} in the history of ${s.mine} already. Only Kim's own commit is missing there.` }
            : { e: `Jar ${s.mine} has the rest already, just as you want it. With anything from jar ${old}, your old jars would be in it again.`, c: "Git remembers where your branch was at Kim's last pull. What it had then is yours, so that isn't made again." } });
      add(ln("end"), s, you === "both" ? "Kim started again, with only her own beads. It works, but it wasn't needed: you had only mixed, so her old jar would still have fitted." : "Kim started again too, with only her own beads. So each thing went in once, and nothing came in from the old jars. It works, but she had to do it because you did.",
        you === "both" ? "Kim made her own commit again. It works, but it wasn't needed: you had only merged, so her old commit would still have fitted." : "Only Kim's own commit was made again, on top of your branch. So each change is there once, and nothing came in from the old commits. It works, but Kim had to do it because you did.");
    } else {
      s.kim = jar("bead", [s.mine], "last"); const n = s.kim, no = out.map(x => x === "glit" ? 3 : 2);
      add(made("kim"), s, `Only now does Kim come along. She takes a piece of ${own ? "your " : ""}jar ${s.mine}${own ? "" : " as well"} and mixes in beads: jar ${n}.`, `Only now does Kim pull your branch, and adds a search box: commit ${n}, with parent ${s.mine}.`,
        out.length ? { q: { e: `Only now does Kim come along. She takes a piece of ${own ? "your " : ""}jar ${s.mine} and mixes in beads. ${be(out, "Is", "Are")} the ${e_(out)} in her slime then?`, c: `Only now does Kim pull your branch and add a commit. ${be(out, "Is", "Are")} ${c_(out)} in ${cd("history(kim)")} then?` }, opts: [{ e: `Yes, because ${jars(no)} ${be(no, "is", "are")} still on the shelf`, c: `Yes, because ${and(no)} still ${be(no, "exists", "exist")}` }, { e: "No, because nobody brings the old jars in", c: `No, because no arrow leads there` }, { e: `Yes, because you had ${be(out, "it", "them")} in there once`, c: `Yes, because you had ${be(out, "it", "them")} once` }], a: 1, why: { e: "An old jar only comes back through somebody who has a piece of it. Here, that's nobody.", c: "An old commit only comes back through somebody whose branch still leads to it. Here, that's nobody." } } : null);
      add(ln("end"), s, you === "both" ? "Kim only came along when you had finished, so nobody else had a piece of jar 2 or 3. Then you could just as well have started again and left something out." : "Kim only came along when you had finished. Nobody had a piece of your old jars, so starting again was no trouble for anyone. Each thing is in there once.",
        you === "both" ? `Kim pulled only when you had finished, so nobody else had commits 2 and 3. Then a rebase would have been safe too.` : "Kim pulled only when you had finished. Nobody else had your old commits, so the rebase was no trouble for anyone. Each change is there once.");
    }
    return s;
  }
  // how it ends: the texts at the start and at the end speak of that
  const backs = inp => { const s = story(inp, () => {}); return ALL.filter(x => s.back.some(i => s.jars[i - 1].t === x)); };   // what you left out and Kim brings back
  const ends = inp => inp.you === "both" ? "merged" : inp.kim !== "both" ? inp.kim : backs(inp).length ? "back" : "twice";
  const GOT = {
    back: { e: "You can't change a jar, you can only make a new one. The old ones stay, and whoever has a piece of one brings back everything that is in it. So start again only while nobody else has a piece.", c: "A rebase changes no commit: it makes new ones. Kim still had the old ones, and a merge keeps everything that either side leads to. So only rewrite commits that nobody else has." },
    twice: { e: "The same thing, mixed in again, makes a new jar. The old one stays, and Kim had a piece of it, so now both count. Start again only while nobody else has a piece.", c: "The same change with another parent is another commit. Kim still had the old one, and now the history has both. So only rewrite commits that nobody else has." },
    own: { e: "Kim mixed in only her own thing again, in a new jar. So nothing got in through her old one. That works, but everybody who has a piece of an old jar has to do it.", c: "Only Kim's own commit was made again, on top of your branch, so nothing leads back to the old ones. That works, but everybody who has pulled the old branch has to do it." },
    late: { e: "Nobody had a piece of your old jars, so starting again was no trouble for anyone. That's the time to tidy up: before you give something away, not afterwards.", c: "Nobody had pulled your old commits, so nobody noticed that you replaced them. That's the time to tidy up a branch: before others have it, not afterwards." },
    merged: { e: "Mixing two jars replaces none of them. That's the safe way when others have a piece of yours. The price: nothing can be left out, and there is one more jar.", c: "A merge replaces no commit, so it's safe for a branch that others have. The price: nothing is tidied up, and there is one more commit, with two parents." },
  };
  const WHEN = { q: { e: "You want to make your last two jars again, without the glitter. When is that no trouble for anybody?", c: "You want to tidy the last three commits of your branch with <code>git rebase -i</code>. When is that no trouble for anybody?" },
    opts: [{ e: "As long as nobody else has a piece of them", c: "As long as nobody else has these commits" }, { e: "If you throw your old jars away at once", c: "If you delete your old commits at once" }, { e: "If the new jars look just like the old ones", c: "If the files are the same afterwards" }], a: 0,
    why: { e: "You can only throw away what is yours. A piece that somebody took is still theirs. And a new jar is a new jar, even if it looks like the old one.", c: "You can't delete the copies that others have. And even with the same files, the new commits have new ids, so the old copies don't fit any more." } };
  const LOST = { q: { e: "You started again and forgot the blue. You only notice it in the evening. Is your blue slime lost?", c: "In a rebase, you dropped the wrong commit. You only notice it in the evening. Is the work lost?" },
    opts: [{ e: "Yes: a new jar takes the place of the old one", c: "Yes: a rebase deletes the old commits" }, { e: "No: the old jar is still on the shelf", c: "No: the reflog still leads to the old commit" }, { e: "Only if nobody else has a piece of it", c: "Only if no teammate has pulled it" }], a: 1,
    why: { e: "You made new jars, but you emptied none. As long as nobody clears the shelf, you can go back to the old one.", c: "Git keeps the old commits for some weeks. <code>git reflog</code> shows where your branch was before, so you can go back or copy the lost commit." } };
  const SAFE = { q: { e: "Your slime needs the lemon too, but three friends already have a piece of yours. What makes the least trouble?", c: "Your branch is far behind <code>main</code>, and two teammates have pulled it and work on it. How do you get the new commits from <code>main</code>?" },
    opts: [{ e: "Start again from the lemon slime", c: "Rebase the branch, so that it looks tidy" }, { e: "Mix some of the lemon slime into yours", c: "Merge main into the branch" }, { e: "Throw yours away and make a new one", c: "Delete the branch and start a new one" }], a: 1,
    why: { e: "Then all the old jars still count, and what your friends have made from their pieces still fits. If you start again, they all have to start again too.", c: "A merge replaces no commit, so the copies of your teammates still fit. After a rebase, each of them would have to repair their own branch." } };
  PLAY({
    id: "swe.gitadv",
    name: inp => { const b = backs(inp), x = b.includes("glit") ? "glit" : b[0] || (inp.leave.includes("glit") ? "glit" : inp.leave[0]); return { e: inp.you === "again" && x ? `You left the ${TH[x].e} out. ${b.length ? "Why is it back?" : "Does it stay out?"}` : "What ends up in the slime, and how often?", c: inp.you === "both" ? "A merge adds one commit and leaves the others alone" : inp.kim === "late" ? "Rebase makes new commits, before Kim has the old ones" : "Rebase makes new commits, and Kim still has the old ones" }; },
    aim: { e: "See why you start again only as long as nobody else has a piece of your work.", c: "See why a rebase is only safe for commits that nobody else has." },
    link: { e: "A jar is a commit, and its arrow leads to the parent. Starting again from the club's newest jar is a rebase, and mixing two jars is a merge. No jar is ever changed.", c: "Commits never change. A rebase makes new ones on top of another branch, and a merge adds one with two parents. Old ones come back through anyone who has them." },
    story: inp => ({ e: "You make slime for the school fair. Each new jar starts with a piece of an older one. What you mix in never comes out again.", c: inp.you === "both" ? "You want the new commits from <code>main</code> in your branch. Commits never change: a merge only adds one more." : `You tidy your branch with a rebase, ${inp.kim === "late" ? "before Kim pulls it" : "but Kim has already pulled it"}. Commits never change: a rebase can only make new ones.` }),
    task: inp => ends(inp) === "back" ? { e: `Find out how the ${e_(backs(inp))} ${be(backs(inp), "gets", "get")} back into the slime, although you left ${be(backs(inp), "it", "them")} out.`, c: `Find out how ${c_(backs(inp))} ${be(backs(inp), "comes", "come")} back, although you dropped ${be(backs(inp), "it", "them")}.` }
      : { e: "Find out what is in Kim's slime at the end, and how often it went in.", c: "Find out what is in Kim's history at the end, and how often." },
    press: { e: "Press jar 2 to leave the blue out, and jar 3 for the glitter. Press yourself or Kim to choose another way.", c: "Press mine or kim to choose another way. Press commit 2 or 3 to drop it, or to keep it." },
    watch: inp => inp.you === "both" ? { e: "The arrows of each new jar: how many are there, and where do they lead?", c: "The arrows of each new commit: how many parents does it have, and which ones?" }
      : { e: "Which jars are still there after you have started again, and which one Kim's piece comes from.", c: "Which commits still exist after the rebase, and which one Kim's commit points to." },
    got: inp => GOT[ends(inp)],
    quiz: inp => ({ own: LOST, late: LOST, merged: SAFE })[ends(inp)] || WHEN,
    start: { you: "again", leave: ["glit"], kim: "both", from: "3" },
    turn: { inp: { you: "again", leave: [], kim: "both", from: "2" }, e: "Now you leave nothing out, and Kim has a piece of jar 2. How often does the blue go into her last jar?", c: "Now you drop nothing, and Kim had pulled only commit 2. How often is theme in her history at the end?" },
    inputs: [
      { k: "kim", n: { e: "What Kim does", c: "What Kim does" }, t: "pick", opts: [["both", { e: "Mixes hers with yours", c: "git merge" }], ["own", { e: "Makes only hers again", c: "git pull --rebase" }], ["late", { e: "Comes only afterwards", c: "Pulls only afterwards" }]] },
      { k: "from", n: { e: "Before that, she took a piece of", c: "Kim had pulled" }, t: "pick", opts: [["3", { e: "Jar 3, with glitter", c: "Commits 2 and 3" }], ["2", { e: "Jar 2, only blue", c: "Commit 2" }]] },
      { k: "you", n: { e: "How you get the lemon", c: "How you get the login fix" }, t: "pick", opts: [["again", { e: "Start again", c: "git rebase -i main" }], ["both", { e: "Mix both together", c: "git merge main" }]] },
      { k: "leave", n: { e: "If you start again, leave out", c: "In a rebase, drop" }, t: "many", opts: [["blue", { e: "Blue", c: "theme" }], ["glit", { e: "Glitter", c: "debug" }]] },
    ],
    tries: [
      { n: { e: "Nobody had a piece yet", c: "Nobody had pulled it yet" }, inp: { you: "again", leave: ["glit"], kim: "late", from: "3" } },
      { n: { e: "Mix, and don't start again", c: "A merge and no rebase" }, inp: { you: "both", leave: [], kim: "both", from: "3" } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)]; return { you: r() < .75 ? "again" : "both", leave: p([["glit"], ["glit"], [], ["blue"], ["blue", "glit"]]), kim: p(["both", "both", "both", "own", "late"]), from: p(["3", "3", "2"]) }; },
    hint: { e: "Here you can also choose which jar Kim took her first piece from. In the picture, press yourself, Kim, jar 2 or jar 3.", c: "Here you can also choose what Kim had pulled before you changed anything. In the picture, press <code>mine</code>, <code>kim</code>, commit 2 or commit 3." },
    code: inp => program(inp).map(l => l[0]).join("\n"),
    run(inp, add) { const s = story(inp, add), L = inside(s, s.kim); return Object.fromEntries(Object.entries(L).map(([t, ids]) => [TH[t].c, ids])); },
    draw(s, { inp, code, end }) {
      const alive = new Set([s.main, s.mine, s.kim].filter(Boolean).flatMap(id => [...past(s, id)])), L = inside(s, s.now), out = s.you && inp.you === "again" ? inp.leave : [], two = inp.you === "again" && !inp.leave.length, N = [], E = [];
      const head = (k, row, pic, name, sub, tap, lbl) => N.push({ k: "h" + k, x: 27, y: ROW[row], pic, pw: 38, v: name, sub, cls: "", ...(tap && end ? { tap, lbl } : {}) });
      const YOU = inp.you === "again" ? ["again", "rebase"] : ["mixes", "merge"], KIM = { both: ["mixes", "merge"], own: ["again", "rebase"], late: ["later", "later"] }[inp.kim];
      head("main", 0, code ? "server" : "people", code ? "main: " + s.main : "Club: " + s.main, "");
      head("mine", 1, code ? "laptop" : "person", (code ? "mine" : "You") + (s.mine ? ": " + s.mine : ""), s.you ? YOU[+code] : "", "you", inp.you === "again" ? (code ? "mine: rebase. Press to merge main instead" : "You start again. Press to mix instead") : code ? "mine: merge. Press to rebase instead" : "You mix. Press to start again instead");
      head("kim", 2, code ? "laptop" : "woman", (code ? "kim" : "Kim") + (s.kim ? ": " + s.kim : ""), s.did ? KIM[+code] : "", "kim", code ? `kim: ${KIM[1]}. Press for another way` : `Kim: ${KIM[0]}. Press for another way`);
      s.jars.forEach((j, i) => {
        const id = i + 1, off = id < 4 && out.includes(j.t), t = TH[j.t], mine = id === 2 || id === 3, cls = s.back.includes(id) ? "bad" : id === s.now ? "on" : alive.has(id) ? "" : "dim";
        const [row, xe, xc, side] = AT[j.at], x = [code ? xc : xe].flat(), lab = j.at === "f0" && two ? "" : side;   // with two new jars, the second one needs the space beside the first
        N.push({ k: "j" + id, x: x[inp.from === "2" ? x.length - 1 : 0], y: ROW[row], cls, v: id + " " + (code ? t.c : t.e), ...(code ? { box: true, bw: 60, sub: off ? "drop" : "" } : { pic: "jar", pw: 38, sub: off ? "left out" : "", ...(lab ? { lab } : {}) }),
          ...(mine && end ? { tap: "j" + id, lbl: code ? `Commit ${id}, ${t.c}: ${off ? "keep it" : "drop it"} in the rebase` : `Jar ${id}, ${t.e}: ${off ? "mix it in again" : "leave it out"} when you start again` } : {}) });
        const here = past(s, s.now); j.par.forEach(p => E.push({ k: id + "-" + p, a: "j" + id, b: "j" + p, dir: true, ...(!code && j.at === "f0" && p === 3 ? { bend: 40 } : {}), cls: here.has(id) ? "on" : alive.has(id) ? "" : "dim" }));
      });
      const things = ALL.filter(x => L[x]);
      return [
        { t: "graph", k: "g", h: 238, mw: 520, can: code ? "Press mine, kim, or commit 2 or 3" : "Press yourself, Kim, or jar 2 or 3", cap: code ? "Each arrow leads to the parent" : "Each arrow leads to the jar the piece came from", alt: code ? "The commits of main, mine and kim" : "The jars of the club, you and Kim", nodes: N, edges: E },
        { t: "cells", k: "in", cap: code ? `In history(${s.now}), with the commits` : `In jar ${s.now}, and where it was mixed in`, items: things.map(x => ({ k: x, v: TH[x][code ? "c" : "e"], sub: code ? L[x].join(", ") : jars(L[x]), cls: s.back.length && L[x].some(i => s.back.includes(i)) ? "bad" : L[x].length > 1 ? "wait" : "" })), empty: code ? "only the start" : "only plain slime" },
      ];
    },
    tap(k, s, inp) {
      if (k === "you") inp.you = inp.you === "again" ? "both" : "again";
      else if (k === "kim") inp.kim = { both: "own", own: "late", late: "both" }[inp.kim];
      else { const t = k === "j2" ? "blue" : "glit", off = inp.you === "again" && inp.leave.includes(t); inp.leave = ["blue", "glit"].filter(x => x === t ? !off : inp.leave.includes(x)); inp.you = "again"; }
      return { inp };
    },
    goals: [
      { n: { e: "Kim mixes her slime with yours, and still there is no glitter in it", c: "Kim merges your new branch, and still debug isn't in her history" }, hint: { e: "Kim's first piece brings along what was in it. Which jar had no glitter yet?", c: "Kim's first pull brings along what was in it. Which commit came before debug?" }, how: { e: "Kim took her first piece from jar 2, before the glitter went in. So no arrow from her last jar leads to jar 3, and the glitter stays out.", c: "Kim had pulled only commit 2, before debug was made. So nothing in her history leads to commit 3, and debug stays out." }, ok: x => x.end && x.inp.kim === "both" && !x.result.debug, by: { inp: { you: "again", leave: ["glit"], kim: "both", from: "2" } } },
      { n: { e: "Get lemon, blue, glitter and beads into Kim's slime, and use only six jars in all", c: "Get login, theme, debug and search into Kim's history, with only six commits in all" }, hint: { e: "Starting again makes extra jars. How else can you get the lemon, and when should Kim come?", c: "A rebase makes extra commits. How else can you get login, and when should Kim pull?" }, how: { e: "You mix your slime with the club's, and Kim comes only afterwards. So nothing goes in twice: plain, blue, glitter, lemon, the mix and the beads are six jars.", c: "You merge main, and Kim pulls only afterwards. So no change is made twice: start, theme, debug, login, the merge and search are six commits." }, ok: x => x.end && x.s.jars.length <= 6 && ["login", "theme", "debug", "search"].every(t => x.result[t]), by: { inp: { you: "both", leave: ["glit"], kim: "late", from: "3" } } },
      { n: { e: "Blue comes back although you left it out, and there is no glitter", c: "theme comes back although you dropped it, and debug isn't there" }, hint: { e: "Leave out both. Then the blue can only come from Kim. Which first piece has blue, but no glitter?", c: "Drop both. Then theme can only come from Kim. What had she pulled, if debug wasn't in it?" }, how: { e: "You leave out the blue and the glitter. But Kim's first piece came from jar 2, and that one is blue without glitter. So her slime brings back only the blue.", c: "You drop both commits. But Kim had pulled commit 2, which has theme and not debug. So her side of the merge brings back only theme." }, ok: x => x.end && x.inp.you === "again" && x.inp.leave.includes("blue") && !!x.result.theme && !x.result.debug, by: { inp: { you: "again", leave: ["blue", "glit"], kim: "both", from: "2" } } },
    ],
    think: ["Before you tidy up commits, ask: <b>does anybody else have them?</b> If nobody does, change what you like. If somebody does, only add new ones.", "Is the mistake already shared? <code>git revert</code> adds a new commit that takes it back. Then nobody has to start again.", "Somebody else has rewritten a branch that you use? Put only <b>your own</b> commits on top of the new one. <code>git pull --rebase</code> can usually work out which ones those are.", "Has a rebase gone wrong? The old commits are still there for some weeks. <code>git reflog</code> shows where your branch was before."],
    life: ["You delete a paragraph and send the text round again. A colleague is still writing in the old file. Somebody puts both together, and the paragraph is back.", "You correct a mistake in your recipe. Your aunt still cooks with the copy that you gave her last year.", "In many teams, the server refuses a force push to <code>main</code>, because everybody has a copy of it."],
    map: [["A jar", "A commit: it never changes"], ["The arrow to the jar that the piece came from", "The parent"], ["What was mixed in", "The change"], ["The number next to a name", "A branch: a name for one commit"], ["Starting again from the club's jar", "<code>git rebase main</code>: the same changes as new commits"], ["Leaving something out", "<code>drop</code> in <code>git rebase -i</code>"], ["Mixing two together", "A merge commit: it has two parents"], ["Kim's piece of an old jar", "The old commits, on Kim's computer"]],
    limit: "Slime can't be undone. Git can take a change back with <code>git revert</code>, which adds a new commit. A real commit holds all your files, and Git finds the change by comparing it with its parent. When Git joins two versions, it compares lines: if both sides changed the same place in different ways, it stops with a conflict. If both made the same change, the files usually have it once, and only the history shows it twice. Real ids aren't 1, 2, 3, but long fingerprints of what is in the commit.",
    pre: `def log(tip):
    result = {}
    for c in sorted(history(tip)): result.setdefault(commits[c][0], []).append(c)
    return result`,
    py: () => "log(story())",
  });
})();
