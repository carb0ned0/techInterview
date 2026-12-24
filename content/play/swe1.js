// ==== swe.cli ====
// The command line: a small shell that really works (folders, pipes, redirection, PATH) on a pretend disk. The second view is the terminal.
(() => {
  const ROOM = { __proto__: null, "/": "the entrance", "/bin": "the tool room", "/kitchen": "the kitchen", "/office": "the office" }, BIN = ["cat", "grep", "head", "ls", "rm", "sort", "uniq", "wc"], OPT = { sort: /^-[rn]{1,2}$/, uniq: /^-c$/, head: /^-[1-9]\d?$/, wc: /^-l$/ };
  const DISK = { "/kitchen/orders.txt": ["soup", "soup", "pasta", "soup", "salad", "pasta"], "/kitchen/ring": ["echo Lunch is ready!"], "/office/ring": ["echo The office phone rings."] };
  const OTHER = "cp mv mkdir touch find less more tail chmod chown sudo pip python python3 git curl ssh man vim nano code cut awk sed export alias kill ps top jq tar".split(" ");
  const FIRST = "cd kitchen; uniq -c orders.txt; sort orders.txt | uniq -c | sort -rn > top.txt; cat top.txt; ring; ./ring";
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), C = t => `<code>${esc(t)}</code>`, up = t => t[0].toUpperCase() + t.slice(1);
  const norm = (cwd, p) => { const a = p[0] === "/" ? [] : cwd.split("/").filter(Boolean); for (const x of p.split("/")) if (x === "..") a.pop(); else if (x && x !== ".") a.push(x); return "/" + a.join("/"); };
  const dirOf = p => p.slice(0, p.lastIndexOf("/")) || "/", base = p => p.slice(p.lastIndexOf("/") + 1), isDir = p => p in ROOM;
  const isProg = p => base(p) === "ring" && p in DISK, box = p => dirOf(p) === "/bin" && BIN.includes(base(p));
  // the shortest way from here, as you would type it
  const rel = (cwd, p, run) => dirOf(p) === cwd ? (run ? "./" : "") + base(p) : cwd === "/" ? p.slice(1) || "." : p === "/" ? ".." : ".." + p;
  const words = t => (t.match(/(?:"[^"]*"|'[^']*'|[^\s"'])+/g) || []).map(w => w.replace(/["']/g, "")), split = line => { const m = line.match(/^(.*?)\s*(>>?)\s*(\S+)\s*$/); return { st: (m ? m[1] : line).split("|").map(words), op: m ? m[2] : "", to: m ? m[3] : "" }; };
  const cmds = t => t.split(";").map(x => x.trim()).filter(Boolean);
  // everyday names
  const paper = p => base(p).replace(/\.\w+$/, "") || "that", tool = ([n, ...a]) => ({ __proto__: null, sort: a.some(x => /n/.test(x)) ? "the sorter (by number)" : "the sorter", uniq: "the counter", head: "the cutter", grep: "the finder", wc: "the tally", cat: "the reader" })[n] || (base(n) === "ring" ? "the bell" : `the "${base(n)}"`);
  const plain = v => ROOM[v] || ROOM["/" + v] || (v === "ring" ? "the bell" : v.replace(/\.txt$/, ""));
  const tell = (s, line) => {
    const P = line.match(/^PATH=(.*)$/); if (P) return `From now on, look for machines in ${and(paths(s, P[1]).map(d => ROOM[d] || d)) || "no room at all"}.`;
    const { st, op, to } = split(line), [n, ...a] = st[0], fs = a.filter(x => x[0] !== "-").slice(n === "grep" ? 1 : 0), f = fs[fs.length - 1], call = p => paper(p) === "orders" ? "the orders" : `the paper "${paper(p)}"`, thru = st.slice(1).map(tool), w = (thru.length ? ` Put it through ${and(thru)}.` : "") + (op ? ` Write it on "${paper(to)}"${op === ">>" ? ", below what's there" : ""}.` : "");
    if (n === "cd") return a[0] === ".." ? "Go one room back." : `Go to ${ROOM[norm(s.cwd, a[0] || "/")] || `"${a[0]}"`}.`;
    if (n === "pwd") return "Where are you?" + w; if (n === "echo") return `Say: ${a.join(" ")}.` + w; if (n === "rm") return `Throw away ${base(f || "") === "ring" ? "the bell" : `"${paper(f || "")}"`}.`;
    const L = (n === "cat" || n === "ls" ? st.slice(1) : st).map(tool), what = n === "ls" ? `the names of what's ${f ? "in " + (ROOM[norm(s.cwd, f)] || `"${f}"`) : "here"}` : f ? and(fs.map(call)) : "";
    const ww = op ? ` Write it on "${paper(to)}"${op === ">>" ? ", below what's there" : ""}.` : "";
    if (!BIN.includes(n)) return (n.includes("/") ? `Use the ${n.startsWith("./") ? "bell in this room" : `bell in ${ROOM[dirOf(norm(s.cwd, n))] || "that room"}`}.` : `Use ${tool(st[0])}.`) + w;
    return (L.length ? `Put ${what} through ${and(L)}.` : n === "ls" ? `What's in ${f ? ROOM[norm(s.cwd, f)] || `"${f}"` : "this room"}?` : `Read me ${what}.`) + ww;
  };
  const paths = (s, v) => v.replace(/["']/g, "").replace(/\$PATH/g, s.path.join(":")).split(":").filter(Boolean);
  const log = (s, t, v, e) => { s.term.push({ t, v, e, k: s.n++ }); if (s.term.length > 9) s.term.shift(); };
  const groups = L => L.filter((x, i) => !i || L[i - 1].v !== x.v).length, ask = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);

  function exec(s, line, add, seen = 0) {
    s.use = []; s.flow = null; s.bell = null; s.from = s.cwd; s.out = []; s.now = line;
    log(s, "cmd", `${s.cwd} $ ${line}`, tell(s, line));
    const P = line.match(/^PATH=(.*)$/);
    if (P) {
      s.path = paths(s, P[1]); log(s, "ok", null, "OK, I changed my list.");
      return add(null, s, `Sam's list now says: ${and(s.path.map(d => ROOM[d] || d)) || "nothing"}. Sam checks those rooms in this order and takes the first machine with the right name.`, `<code>PATH</code> is now ${C(s.path.join(":"))}. The shell checks these folders from left to right. A Python virtual environment works the same way: activating it puts its folder first.`);
    }
    const { st, op, to } = split(line); let cur = null, bad = false;
    const T = op ? norm(s.cwd, to) : "";
    const fail = (c, e) => { bad = true; log(s, "err", c, e); return { c, e }; };
    if (op) {
      const why = isDir(T) ? "Is a directory" : !isDir(dirOf(T)) ? "No such file or directory" : dirOf(T) === "/bin" ? "Permission denied" : "";
      if (why) { fail(`${to}: ${why}`, "I can't write there."); return add(null, s, "Sam can't write there. The paper is made ready first, so no machine even starts.", `The shell opens the file behind ${C(op)} first. That failed, so no program was started.`); }
      s.was = s.disk[T] ? s.disk[T].slice() : null; if (op === ">" || !s.disk[T]) s.disk[T] = [];
    }
    for (let i = 0; i < st.length; i++) {
      const [n, ...a] = st[i], o = a.filter(x => x[0] === "-").join(""), F = a.filter(x => x[0] !== "-"), last = i === st.length - 1, end = last && !op, show = i >= seen;
      const word = n === "grep" ? F.shift() : "", say = (e, c, q) => { if (end) print(); if (show) add(null, s, e, c, q); }, keyed = L => L.map((v, k) => ({ v, k }));
      const print = () => { s.out = cur.map(x => x.v); if (!bad && cur.length && n !== "rm" && BIN.includes(st[0][0])) s.last = line; if (cur.length) { if (n === "ls") log(s, "out", cur.map(x => x.v).join("  "), "Here: " + cur.map(x => plain(x.v)).join(", ") + "."); else { cur.slice(0, 6).forEach((x, j) => log(s, "out", x.v, j ? null : cur.map(y => plain(y.v)).join(", ") + (/[.!?]$/.test(cur[cur.length - 1].v) ? "" : "."))); if (cur.length > 6) log(s, "out", `… ${cur.length} lines in all`); } } else if (!bad) log(s, "ok", null, "Nothing comes out."); };
      // cd, pwd and echo are part of the shell itself
      if (n === "cd") {
        const p = a[0] || "/", d = norm(s.cwd, p); cur = [];
        if (!isDir(d)) { fail(`cd: ${p}: ${d in s.disk ? "Not a directory" : "No such file or directory"}`, "There's no such room from here."); say(`Sam looks for "${p}" starting from ${ROOM[s.cwd]}, and finds no such room. So Sam stays.`, `${C(p)} is looked up from ${C(s.cwd)}, and there's no such folder. The current folder stays the same.`); continue; }
        if (d !== s.cwd) s.last = null; s.cwd = d; if (!op && last) log(s, "ok", null, `I'm at ${ROOM[d]}.`.replace("at the k", "in the k").replace("at the o", "in the o").replace("at the t", "in the t")); if (show) add(null, s, p === "/" ? "The entrance is where every way begins. From here, you name a room to go into it." : p[0] === "/" ? `You gave the way from the entrance. That works from any room.` : p.startsWith("..") ? `"One room back" depends on where Sam stands. Here it leads to ${p === ".." ? "the entrance" : `the entrance, and from there to ${ROOM[d]}`}.` : `You gave the way from where Sam stood. From now on, "orders" means a paper called orders <b>in this room</b>.`,
          p === "/" ? "<code>/</code> is the root: the one folder that all the others are in." + (a[0] ? "" : " On a real computer, <code>cd</code> alone goes to your home folder.") : p[0] === "/" ? `${C(p)} starts with a slash, so it counts from the root. An absolute path works from any folder.` : p.startsWith("..") ? `<code>..</code> is the parent folder, so the same words lead somewhere else from another folder. That's a relative path.` : `${C(p)} is a relative path: it started at ${C(s.from)}. Now every name without a slash at the front is looked up in ${C(d)}.`); s.use = [];
        continue;
      }
      if (n === "pwd" || n === "echo") { cur = keyed([n === "pwd" ? s.cwd : a.join(" ").replace(/\$PATH/g, s.path.join(":"))]); s.flow = { L: cur, n }; say(n === "pwd" ? "Sam says which room this is. Everything you say next starts from there." : "Sam simply says it back. That's useful when the words go onto a paper instead.", n === "pwd" ? "<code>pwd</code> prints the current folder: the place where relative paths start." : "<code>echo</code> prints its words. With <code>&gt;</code> behind it, they go into a file."); continue; }
      // where is the program? A name with a slash is a place; a bare name is looked up in the folders of PATH
      const here = norm(s.cwd, n), hit = n.includes("/") ? here : s.path.map(d => (d === "/" ? "" : d) + "/" + n).find(p => (dirOf(p) === "/bin" && BIN.includes(base(p))) || (p in s.disk && isProg(p)));
      const real = hit && ((dirOf(hit) === "/bin" && BIN.includes(base(hit))) || hit in s.disk), able = real && (dirOf(hit) === "/bin" || isProg(hit)), rooms = and(s.path.map(d => ROOM[d] || d)) || "no room at all";
      if (!able) {
        cur = []; s.flow = { L: cur, n };
        const near = !n.includes("/") && here in s.disk, q = near && ask(s, "path", { q: { e: `The bell stands right here, next to Sam. Sam's list of rooms with machines says: ${rooms}. What happens?`, c: `The file ${C(n)} is in this very folder, and PATH is ${C(s.path.join(":"))}. What happens?` }, opts: [{ e: "The bell rings", c: "It runs" }, { e: "Sam says there's no bell", c: "The shell says it can't find it" }, { e: "Both bells ring", c: "Every program with that name runs" }], a: 1, why: { e: "Sam only looks in the rooms on the list. This room isn't on it.", c: "A bare name is looked up in PATH and nowhere else. The current folder isn't in it." } });
        fail(n.includes("/") ? `${n}: ${real ? "Permission denied" : isDir(here) ? "Is a directory" : "No such file or directory"}` : `${n}: command not found`, n.includes("/") ? "I can't use that as a machine." : `No such machine in ${rooms}.`);
        if (show) add(null, s, n.includes("/") ? "Sam goes straight to the place you named, but there's no machine that can be used." : near ? `Sam never looks around in the room, only on the list. That's safer: a machine left here by a stranger can't jump in. Say "the one in this room", and it works.` : `Sam looked in ${rooms}. ${s.path.includes("/bin") ? "No machine there has that name: it's written wrong, or it stands in another room." : "The tool room isn't on the list any more, so even the simplest machine is gone."}`,
          n.includes("/") ? `${C(n)} is a path, so the shell went straight there. It found nothing it may run.` : near ? `The shell never searches the current folder by itself, only the folders in <code>PATH</code>. So a stranger's file in this folder can't pass for a command. ${C("./" + n)} says exactly which one you mean.` : `None of the folders in <code>PATH</code> has a program called ${C(n)}. ${s.path.includes("/bin") ? "It's misspelled, not installed, or in a folder that isn't on this list." : "Without <code>/bin</code> in it, not even <code>ls</code> is found."}`, q); continue;
      }
      s.use = s.use.concat(hit);
      if (dirOf(hit) !== "/bin") {
        cur = keyed([s.disk[hit][0].replace(/^echo /, "")]); s.flow = { L: cur, n }; s.bell = hit; const two = !n.includes("/") && s.path.filter(d => d + "/" + n in s.disk).length > 1;
        const q = two ? ask(s, "two", { q: { e: `There are two bells, and Sam's list says: ${rooms}. Which one rings?`, c: `Two folders in PATH have a ${C(n)}. PATH is ${C(s.path.join(":"))}. Which one runs?` }, opts: [{ e: "The kitchen bell", c: "/kitchen/ring" }, { e: "The office bell", c: "/office/ring" }, { e: "Both, one after the other", c: "Both, one after the other" }], a: dirOf(hit) === "/kitchen" ? 0 : 1, why: { e: "Sam stops at the first room on the list that has one.", c: "The shell stops at the first match, from left to right." } }) : null;
        say(n.includes("/") ? "You said which room, so Sam doesn't need the list. The bell rings." : `The list leads Sam to ${ROOM[dirOf(hit)]}, wherever Sam stands now. ${two ? "The other bell isn't even looked at." : "Only the name was needed."}`, n.includes("/") ? `${C(n)} has a slash, so it's a path. The shell goes straight to the file and doesn't look at <code>PATH</code>.` : `Found at ${C(hit)}, in the first folder of <code>PATH</code> that has one. ${two ? "That's how a virtual environment's <code>python</code> wins over the system's." : "It works from every folder now."}`, q); continue;
      }
      if (n === "rm") { const p = norm(s.cwd, F[0]); cur = []; s.flow = { L: cur, n }; const no = isDir(p) ? "Is a directory" : !(p in s.disk) ? (dirOf(p) === "/bin" && BIN.includes(base(p)) ? "Permission denied" : "No such file or directory") : ""; if (no) fail(`rm: ${F[0]}: ${no}`, "I can't throw that away."); else { delete s.disk[p]; if (end) log(s, "ok", null, "Gone."); } if (show) add(null, s, no ? "Sam can't throw that away, so everything stays as it was." : "It's gone at once. There's no waste bin to take it out of again.", no ? `${C("rm")} stopped with an error and removed nothing.` : `${C("rm")} deletes at once. There's no trash folder here, so look twice before you press Enter.`); continue; }
      let from = null, err = null, self = null, miss = "";
      if (n === "ls") { const p = norm(s.cwd, F[0] || "."); if (!isDir(p)) err = fail(`ls: ${F[0]}: No such file or directory`, "There's no such room."); cur = keyed(err ? [] : p === "/" ? ["bin", "kitchen", "office", ...Object.keys(s.disk).filter(f => dirOf(f) === "/").map(base)].sort() : p === "/bin" ? BIN : Object.keys(s.disk).filter(f => dirOf(f) === p).map(base).sort()); s.flow = { L: cur, n };
        say(err ? "Sam looks from here and finds no such room." : `Sam names what's in ${F[0] ? ROOM[p] : "this room"}, and nothing from the other rooms.`, err ? `${C(F[0])} is looked up from ${C(s.cwd)}. There's no such folder.` : `<code>ls</code> lists ${F[0] ? "the folder you name" : `the current folder, ${C(s.cwd)}`}. It changes nothing, so use it as often as you like.`); continue; }
      if (F.length) { from = []; for (const f of F) { const p = norm(s.cwd, f); if (n === "cat" && end === false && last && op === ">>" && p === T && s.disk[p].length) miss = f, self = err = fail(`cat: ${f}: input file is output file`, "I can't add a paper to itself."); else if (p in s.disk) from.push(...s.disk[p]); else miss = f, err = fail(`${n}: ${f}: ${isDir(p) ? "Is a directory" : box(p) ? "a program, not a text" : "No such file or directory"}`, isDir(p) ? "That's a room. I can't read a room." : box(p) ? "That's a machine, not a paper." : `There's no paper called "${paper(f)}" there.`); } cur = keyed(from); s.use = s.use.concat(F.map(f => norm(s.cwd, f))); }
      const inn = cur, f0 = F[0] || "", clash = op === ">" && F.some(f => norm(s.cwd, f) === T);
      if (err) { const same = "/" + miss in s.disk && s.seen.includes(miss), q = same ? ask(s, "rel", { q: { e: "Exactly the same words as before, but now Sam stands in another room. Does Sam find the paper?", c: `${C("cat " + miss)} worked before. Does it work from ${C(s.cwd)}?` }, opts: [{ e: "Yes, it's the same paper", c: "Yes, the file is still there" }, { e: "No, not from here", c: "No, not from this folder" }], a: 1, why: { e: "Sam starts from this room, and this room has no kitchen inside.", c: `Without a slash at the front, the shell looks for ${norm(s.cwd, miss)}. There's no such file.` } }) : null;
        if (self) { s.flow = { L: cur, n }; say("Sam would read each new line and write it down again, without end. So the reader refuses.", "<code>cat</code> would read its own new lines without end. It sees that both are the same file, and refuses."); continue; }
        const m = norm(s.cwd, miss), odd = isDir(m) || box(m); s.flow = { L: cur, n }; say(odd ? `Only papers have words on them that Sam can read. "${paper(miss)}" is a ${isDir(m) ? "room" : "machine"}.` : "Sam looks for that paper from where Sam stands, and it isn't there. Say which room it's in, or go there first.", odd ? `${C(miss)} is a ${isDir(m) ? "folder" : "program"}, and ${C(n)} needs a text file.` : `${C(miss)} is looked up from ${C(s.cwd)}. ${op ? "The error still goes to the screen, not into the file: errors have their own stream, stderr." : `That would be ${C(norm(s.cwd, miss))}, and there's no such file.`}`, q); continue; }
      if (F.length && n !== "cat" && show) { s.flow = { L: cur, n: f0, file: true }; add(null, s, clash ? `The paper is empty! Sam made it ready for writing <b>before</b> the machine could read it.` : n === "uniq" ? "The slips go into the counter in the order they were written. It joins equal slips only when they <b>touch</b>." : `The slips from "${paper(f0)}" go into ${tool(st[i])}. The paper itself stays as it is.`, clash ? `${C("> " + to)} emptied the file before ${C(n)} started. So never write into the file you're reading.` : n === "uniq" ? `${C(("uniq " + o).trim())} reads the file line by line. It only compares each line with the one just before it.` : `${C(n)} opens ${C(f0)} and reads its lines. The file itself isn't changed.`); }
      const num = v => +(/^\d+/.exec(v) || [0])[0], cmp = (x, y) => (/n/.test(o) ? num(x.v) - num(y.v) : 0) || (x.v < y.v ? -1 : x.v > y.v ? 1 : 0);
      let e = "", c = "", q = null;
      if (n === "sort") { cur = inn.slice().sort((x, y) => /r/.test(o) ? cmp(y, x) : cmp(x, y)); [e, c] = /n/.test(o) ? [`Now the slips are ordered by their number, ${/r/.test(o) ? "biggest" : "smallest"} first. The answer stands at the front.`, `<code>-n</code> compares numbers, not letters${/r/.test(o) ? ", and <code>-r</code> turns the order round. The biggest count comes first" : ""}.`] : ["The sorter puts equal slips next to each other. It has no idea what comes after it: slips in, slips out.", `<code>sort</code> makes equal lines neighbours. It reads lines and writes lines, and doesn't know who gets them.`]; }
      if (n === "uniq") { const g = groups(inn), kinds = new Set(inn.map(x => x.v)).size, N = []; inn.forEach((x, j) => { if (j && inn[j - 1].v === x.v) N[N.length - 1].c++; else N.push({ v: x.v, k: x.k, c: 1 }); }); cur = N.map(x => ({ v: o ? x.c + " " + x.v : x.v, k: x.k }));
        const O = [...new Set([kinds, g, inn.length])]; if (O.length === 3) q = ask(s, "uniq", { q: { e: "How many slips come out of the counter?", c: "How many lines come out of uniq?" }, opts: O.map(x => ({ e: `${x}`, c: `${x}` })), a: 1, why: { e: `${kinds} would be one for each dish. But some equal slips don't touch, so they are counted separately.`, c: `There are ${kinds} different lines, but uniq only joins neighbours. That's why sort comes first.` } });
        [e, c] = g > kinds ? ["The same dish comes out more than once, so this answer is useless. Equal slips have to lie side by side first.", `<code>uniq</code> only looks at neighbours, so the same dish has several lines. Put <code>sort</code> before it.`] : ["Equal slips were side by side, so now there's one slip for each dish, with its number.", "The lines were sorted, so every dish is one block and gets one line. That's why the pair <code>sort | uniq -c</code> is so common."]; if (!o) { e = e.replace(", with its number", ""); c = c.replace("uniq -c", "uniq"); } }
      if (n === "head") { cur = inn.slice(0, o ? +o.slice(1) : 10); e = `The cutter keeps only the first ${cur.length === 1 ? "slip" : cur.length + " slips"}. What came before decided which ones those are.`; c = `${C(("head " + o).trim())} keeps the first lines and drops the rest. It's only the "top" if they were sorted before.`; }
      if (n === "grep") { cur = inn.filter(x => x.v.includes(word)); e = `Only slips with "${word}" on them come through.`; c = `${C("grep " + word)} lets a line through when it contains that text.`; }
      if (n === "wc") { cur = [{ v: `${inn.length}${F.length ? " " + f0 : ""}`, k: "wc" }]; e = "The tally counts the slips and hands on one number."; c = "<code>wc -l</code> counts lines. Whatever comes in, one line goes out."; }
      if (n === "cat") { s.seen.push(f0); const away = last && f0.includes("/"); e = away ? (f0[0] === "/" ? "You said the way from the entrance. These words lead to the same paper from any room." : `You said the way from where Sam stands, ${ROOM[s.cwd]}. From another room, the same words would lead somewhere else.`) : from && from.length ? `Sam reads "${paper(f0)}" aloud. The paper itself doesn't change.` : "There's nothing on it, so there's nothing to read."; c = away ? (f0[0] === "/" ? `${C(f0)} is an absolute path: it starts at the root, so it works from every folder.` : `${C(f0)} is a relative path: it starts at the current folder, ${C(s.cwd)}.`) : from && !from.length ? "The file is empty, so there's no output." : last ? "<code>cat</code> prints the file, and the output goes to the screen because nothing else was asked for." : "<code>cat</code> prints the file, but <code>|</code> sends the lines to the next program instead of the screen."; if (!F.length) c = "Without a file, <code>cat</code> passes on what comes in."; }
      if (!inn.length && n !== "cat" && n !== "wc") { e = "Nothing came in, so nothing goes out."; c = `${C(n)} got no lines, so it prints none.`; }
      s.flow = { L: cur, n: st[i].filter(x => !F.includes(x)).join(" ") }; say(e, c, q);
    }
    if (op) {
      if (!bad || cur.length) log(s, "ok", null, "Done, it's on the paper."); s.disk[T] = s.disk[T].concat(cur.map(x => x.v)); s.new = T; s.use = [T];
      const q = cur.length ? ask(s, "redir", { q: { e: "The list is ready. What does Sam read out to you now?", c: "The last program has printed its lines. What do you see on the screen?" }, opts: [{ e: "The whole list", c: "All the lines" }, { e: "The name of the paper", c: "The name of the file" }, { e: "Nothing", c: "Nothing" }], a: 2, why: { e: "You asked for it on paper, so it goes there instead of to your ear.", c: "> sends the output into the file instead of the screen. Silence means it worked." } }) : null;
      add(null, s, !cur.length && !(op === ">" && s.was && s.was.length) ? (op === ">>" ? `Nothing came out, so nothing new stands on "${paper(to)}".` : `There's a paper "${paper(to)}" now, but it's empty. It was made ready first, and then nothing came out to write on it.`) : op === ">>" ? "The new slips are added below what was there. Nothing is lost." : s.was && s.was.length ? `What was on "${paper(to)}" before is gone. This way of writing always starts with an empty paper, and Sam doesn't ask.` : `It's written on "${paper(to)}" in ${ROOM[dirOf(T)]}. No news is good news: Sam only speaks up when something goes wrong.`,
        !cur.length && !(op === ">" && s.was && s.was.length) ? (op === ">>" ? `There was no output, so ${C(">>")} added nothing to ${C(T)}.` : `${C(T)} exists now, but it's empty. The shell creates the file before the program runs, and there was no output to put in it.`) : op === ">>" ? `${C(">>")} adds to the end of ${C(T)}. One <code>&gt;</code> would have replaced what was in it.` : s.was && s.was.length ? `${C(">")} replaced the old content of ${C(T)} without asking. Use ${C(">>")} to add to the end.` : `${C("> " + to)} creates ${C(T)} and sends the output there. ${to.includes("/") ? "The path says where it goes." : "A name without a folder means the current folder."}`, q);
    }
  }
  const out = s => ({ cwd: s.cwd, path: s.path, disk: s.disk, out: s.out });
  PLAY({
    id: "swe.cli",
    name: { e: "Guide someone through a building by phone", c: "A terminal you can't break" },
    story: { e: "Which lunch was ordered most? The orders lie in the school kitchen, and you're not there. Sam is, and does exactly what you say on the phone: go somewhere, read a paper, put slips through a machine.", c: "Which dish was ordered most? A pretend computer with real rules: folders, pipes, redirection and <code>PATH</code>. Watch the first commands, then press things or type your own." },
    second: ["Terminal", "code"],
    start: { cmds: FIRST },
    inputs: [{ k: "cmds", n: "Type", t: "text", max: 160 }],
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
      { n: { e: "Two bells, one name", c: "PATH: first match wins" }, inp: { cmds: "PATH=$PATH:/kitchen; ring; PATH=/office:$PATH; ring" } },
      { n: { e: "Two ways to say where", c: "Relative and absolute" }, inp: { cmds: "cat kitchen/orders.txt; cat /kitchen/orders.txt; cd office; cat kitchen/orders.txt; cat /kitchen/orders.txt; cat ../kitchen/orders.txt" } },
      { n: { e: "Lose all the orders", c: "Overwrite what you read" }, inp: { cmds: "cd kitchen; sort orders.txt > orders.txt; cat orders.txt" } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)], pipe = () => ` | ${p(["sort", "uniq -c", "sort -rn", "head -2", "wc -l", "grep s", "uniq", "sort -n"])}`; return { cmds: ["cd " + p(["kitchen", "office", "/kitchen", "lunch"]), ...[1, 2, 3].map(() => p(["ls", "pwd", "cd ..", "cd ../office", "ring", "./ring", "ls /", "PATH=$PATH:/office", "PATH=/kitchen:$PATH", "echo soup >> orders.txt", "rm top.txt", "cat top.txt", "cat orders.txt lost.txt"])), "cat /kitchen/orders.txt" + pipe() + pipe() + p(["", " > top.txt", pipe(), " >> /kitchen/orders.txt", " > /bin/x"]), "sort orders.txt" + pipe()].join("; ") }; },
    hint: { e: "Press a room to send Sam there, and a paper to hear it. Then add machines one by one with the plus buttons. In the box you can type the same things as real commands, with ; between them.", c: "Press a folder to <code>cd</code>, a file to <code>cat</code> it. The <code>|</code> buttons run the last command again with one more program behind it. Or type your own commands, with <code>;</code> between them." },
    run(inp, add) {
      const s = { cwd: "/", path: ["/bin"], disk: PLAYER.copy(DISK), term: [], n: 0, flow: null, use: [], last: null, new: "", out: [], asked: [], seen: [], bell: null };
      add(null, s, "Sam is at the entrance, waiting for your words. Sam doesn't guess: a room or paper you name is looked for from this very place, unless you say the whole way.", "The shell waits at its prompt. The current folder is <code>/</code>, the root: the folder that all the others are in.");
      for (const l of cmds(inp.cmds)) exec(s, l, add);
      if (inp.cmds === FIRST) add(null, s, "Now you guide Sam. Press a room or a paper, then send the slips through machines with the plus buttons.", "Your turn. Press a folder or a file, then add programs one at a time with the <code>|</code> buttons.");
      return out(s);
    },
    act(s, k, add) { const old = s.last; exec(s, k, add, old && s.now === old && k !== old && k.startsWith(old) ? split(old).st.length : 0); },
    acts(s, { code }) {
      const L = s.last, on = (n, e, x) => ({ k: L ? L + x : "x" + x, n: { e, c: x.trim() }, ic: code ? "" : "plus", off: !L || (x[1] === "|" && split(L).st.length > 5) });
      return [on(1, "Sorter", " | sort"), on(2, "Counter", " | uniq -c"), on(3, "Biggest first", " | sort -rn"), on(4, "Only the first", " | head -1"), on(5, "Write it down", " > top.txt"), { k: "ls", n: { e: "What's here?", c: "ls" }, ic: code ? "" : "eye" }, { k: "ring", n: { e: "Use the bell", c: "ring" }, ic: code ? "" : "alarm" }, { k: "PATH=$PATH:/kitchen", n: { e: "Put the kitchen on the list", c: "PATH=…:/kitchen" }, ic: code ? "" : "list", off: s.path.includes("/kitchen") }];
    },
    draw(s, { code }) {
      const X = { "/bin": 52, "/kitchen": 176, "/office": 302 }, N = [], E = [], cut = v => v.length > 11 ? v.slice(0, 10) + "…" : v;
      for (const [d, r] of Object.entries(ROOM)) { const root = d === "/", go = d === s.cwd ? { tap: "ls", lbl: code ? "ls" : "What's here?" } : { tap: "cd " + rel(s.cwd, d), lbl: code ? "cd " + rel(s.cwd, d) : "Go to " + r }; N.push({ k: d, x: root ? 176 : X[d], y: root ? 18 : 62, v: code ? (root ? "/" : base(d)) : r.replace("the ", ""), box: true, bw: root ? 84 : 92, cls: d === s.cwd ? "on" : "", ...go }); if (!root) E.push({ a: "/", b: d }); }
      let deep = 0; const put = (d, L) => L.forEach((f, i) => { deep = Math.max(deep, i); N.push({ y: 98 + i * 35, x: X[d], box: true, bw: 92, ...f }); E.push({ a: i ? L[i - 1].k : d, b: f.k }); });
      const used = p => s.use.includes(p) ? "ok" : "";
      put("/bin", [["sort", "sorter"], ["uniq", "counter"]].map(([c, e]) => ({ k: "/bin/" + c, v: code ? c : e, cls: used("/bin/" + c) })).concat({ k: "more", v: code ? "ls, cat, …" : "and more", cls: s.use.some(p => dirOf(p) === "/bin" && !/sort|uniq/.test(p)) ? "ok" : "" }));
      for (const d of ["/kitchen", "/office"]) put(d, Object.keys(s.disk).filter(f => dirOf(f) === d).map(f => { const p = isProg(f), t = (p ? "" : "cat ") + rel(s.cwd, f, p); return { k: f, v: cut(code ? base(f) : p ? "bell" : paper(f)), cls: used(f), tap: t, lbl: code ? t : p ? `Use the bell in ${ROOM[d]}` : `Read ${paper(f)}` }; }));
      Object.keys(s.disk).filter(f => dirOf(f) === "/").slice(-2).forEach((f, i) => { const t = "cat " + rel(s.cwd, f); N.push({ k: f, x: i ? 52 : 302, y: 18, box: true, bw: 88, v: cut(code ? base(f) : paper(f)), cls: used(f), tap: t, lbl: code ? t : `Read ${paper(f)}` }); E.push({ a: "/", b: f }); });
      N.push({ k: "me", x: s.cwd === "/" ? 236 : Math.min(342, X[s.cwd] + 46), y: s.cwd === "/" ? 18 : 44, r: 16, v: code ? "you" : "Sam", cls: "seen" });
      const T = s.term.filter(x => code ? x.v !== null : x.e), P = code ? s.path.join(":") : and(s.path.map(d => ROOM[d] || d)) || "nothing";
      return [
        { t: "graph", h: 117 + deep * 35, mw: 470, cap: code ? "PATH=" + P : "Sam's list of rooms with machines: " + P, alt: "Rooms with papers and machines", nodes: N, edges: E },
        { t: "cells", cap: !s.flow ? (code ? "Lines on their way" : "Slips on their way") : code ? (s.flow.file ? "Lines of " + s.flow.n : `Output of ${s.flow.n}`) : s.flow.file ? "Slips going in" : "Slips coming out", items: s.flow ? s.flow.L.slice(0, 12).map(x => ({ v: code ? x.v : plain(x.v), k: x.k })) : [], empty: s.flow ? "nothing" : code ? "no program is running" : "no machine is running" },
        code ? { t: "text", k: "scr", cap: "The screen", v: T.slice(-6).map(x => x.v).join("\n") || s.cwd + " $" } : { t: "chat", k: "scr", items: T.slice(-2).map(x => ({ who: x.t === "cmd" ? "You" : "Sam", me: x.t === "cmd", v: x.e, k: x.k, cls: x.t === "err" ? "bad" : "" })) },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Leave a paper in the office with only one line: the dish ordered most, and how often", c: "Get a file into /office with exactly one line: the most ordered dish and its count" }, ok: x => Object.entries(x.s.disk).some(([p, L]) => dirOf(p) === "/office" && L.length === 1 && L[0] === "3 soup"), by: { acts: ["cd ../office", "cat ../kitchen/orders.txt", "cat ../kitchen/orders.txt | sort", "cat ../kitchen/orders.txt | sort | uniq -c", "cat ../kitchen/orders.txt | sort | uniq -c | sort -rn", "cat ../kitchen/orders.txt | sort | uniq -c | sort -rn | head -1", "cat ../kitchen/orders.txt | sort | uniq -c | sort -rn | head -1 > top.txt"] } },
      { n: { e: "Standing in the office, ring the kitchen's bell by saying only \"the bell\"", c: "In /office, run the kitchen's ring by typing only its name" }, ok: x => x.s.cwd === "/office" && x.s.bell === "/kitchen/ring" && x.s.term.some(t => t.v === "/office $ ring"), by: { acts: ["PATH=$PATH:/kitchen", "cd ../office", "ring"] } },
      { n: { e: "Find out how many different dishes there are, as one single number (type it)", c: "Print how many different dishes there are, as one number" }, ok: x => x.end && x.s.out.length === 1 && x.s.out[0] === "3" && x.s.term.some(t => /uniq.*\| wc -l$/.test(t.v || "")), by: { inp: { cmds: "sort /kitchen/orders.txt | uniq | wc -l" } } },
    ],
    think: ["Ask first: <b>where am I?</b> A short name starts from the current folder. A path with a slash at the front starts from the root.", "Build a long command <b>one program at a time</b>. Look at what comes out, then add the next one.", "\"Command not found\" is a question of place: which folders are in <code>PATH</code>, and is the program in one of them?", "<code>&gt;</code> replaces, <code>&gt;&gt;</code> adds. Think before you write into a file that already exists."],
    life: ["Finding the most common error in a huge log file: the same <code>sort | uniq -c | sort -rn | head</code>.", "Every Python project gets its own virtual environment. Activating it puts that project's folder first in <code>PATH</code>.", "Test and release scripts are the same commands you'd type, saved in a file."],
    map: [["The building and its rooms", "The folder tree, starting at <code>/</code>"], ["Where Sam stands", "The current folder (<code>pwd</code>, <code>cd</code>)"], ["Slips falling from one machine into the next", "A pipe, <code>|</code>"], ["\"Write it on a paper\"", "<code>&gt;</code> (new) or <code>&gt;&gt;</code> (add below)"], ["The list of rooms with machines", "<code>PATH</code>"], ["\"The bell in this room\"", "<code>./ring</code>"]],
    limit: "Sam understands meaning, a shell only exact words. This terminal is a small model: it knows a few commands, shortens the error messages, and leaves out the spaces that <code>uniq -c</code> prints before a number. In a real pipe all programs run at the same time.",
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
                self = name == "cat" and op == ">>" and part is parts[-1]; data = [l for f in rest if not (self and full(f) == t) for l in disk.get(full(f), [])]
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
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], C = t => `<code>${t}</code>`, id = i => "c" + (i + 1), other = b => b === "main" ? "idea" : "main";
  const kd = L => and(L) + (L.length > 1 ? " cards" : " card"), be = (L, one, many) => L.length > 1 ? many : one, txt = L => and(L.map(x => C(x + ".txt")));
  const clash = v => v !== null && v.includes("|"), sides = v => [...new Set(v.split("|"))], show = v => clash(v) ? "both" : v;
  const head = s => s.br[s.cur], snap = s => s.commits[head(s)].snap, dirty = s => F.filter(f => s.work[f] !== s.stage[f] || s.stage[f] !== snap(s)[f]);
  // every commit you can reach by following the arrows back
  const past = (s, i, seen = new Set()) => { if (!seen.has(i)) { seen.add(i); s.commits[i].par.forEach(p => past(s, p, seen)); } return seen; };
  const ask = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);
  const cmd = (s, k) => { const [a, f] = k.split(" "); return a === "add" ? (f === "." ? "git add ." : `git add ${f}.txt`) : a === "commit" ? `git commit${s.merging ? "" : " -m …"}` : a === "switch" ? `git switch ${f in s.br ? "" : "-c "}${f}` : a === "merge" ? "git merge " + f : a === "abort" ? "git merge --abort" : a === "show" ? `git show ${id(+f)}:food.txt` : ""; };

  function press(s, key, add) {
    const [a, f, ...rest] = key.split(" "), H = snap(s), was = PLAYER.copy(s.work); s.see = null; s.three = null; s.now = []; s.last = cmd(s, key) || (a === "edit" || a === "set" ? `(edit ${f}.txt)` : "");
    if (a === "edit" || a === "set") {
      const L = VALS[f], old = s.work[f]; s.work[f] = a === "set" ? rest.join(" ") : clash(old) ? L.find(x => !sides(old).includes(x)) || L[0] : L[(L.indexOf(old) + 1) % L.length]; s.now = ["w" + f];
      const M = s.merging && s.merging.open.includes(f), D = dirty(s), again = s.said.edit++ > 0;
      return add(null, s, M ? `You decide: the ${f} card says "${s.work[f]}". Lay it on the tray to say that this one is settled.` : s.work[f] === s.stage[f] ? "Now the desk and the tray agree again on this card." : again ? `Again, only the desk changes. ${D.length > 1 ? `Now the ${and(D)} cards aren't in any photo yet.` : `The ${f} card isn't in any photo yet, so this change could still get lost.`}` : `You rewrite the ${f} card on your desk. The tray and the photos don't notice: they still have the old one.`,
        M ? `The markers are gone and ${C(f + ".txt")} says "${s.work[f]}". ${C(`git add ${f}.txt`)} tells Git that this conflict is solved.` : s.work[f] === s.stage[f] ? `${C(f + ".txt")} is the same as in the staging area again, so Git sees no change there.` : again ? `Again, only the working tree changes. ${and(D.map(x => C(x + ".txt")))} ${D.length > 1 ? "differ" : "differs"} from HEAD now, and Git hasn't saved that anywhere.` : `Only the working tree changed. Git shows ${C(f + ".txt")} as modified, and nothing is saved in the history yet.`);
    }
    if (a === "add") {
      const L = (f === "." ? F : [f]).filter(x => s.work[x] !== s.stage[x]), mess = L.some(x => clash(s.work[x])); L.forEach(x => { s.stage[x] = s.work[x]; }); s.now = L.map(x => "s" + x); if (s.merging) s.merging.open = s.merging.open.filter(x => !L.includes(x));
      const more = F.filter(x => s.work[x] !== s.stage[x]), again = s.said.add++ > 0;
      return add(null, s, !L.length ? `The tray already has the same ${f === "." ? "cards" : f + " card"} as the desk. Change something on the desk first.` : mess ? "Careful: you laid down a card with <b>both</b> answers on it. The tray takes anything, and nobody checks for you." : `A copy of the ${and(L)} ${L.length > 1 ? "cards" : "card"} is on the tray, ready for the next photo. ${more.length ? `The ${kd(more)} ${be(more, "stays", "stay")} on the desk only, because you didn't choose ${be(more, "it", "them")}.` : again ? "Everything on the desk is on the tray now, so check it once before you take the photo." : "What you write on the desk after this won't be in the photo, unless you lay it down again."}`,
        !L.length ? `${f === "." ? "No file differs" : C(f + ".txt") + " doesn't differ"} from the staging area, so there's nothing to add.` : mess ? `Git thinks the conflict is solved now, but the markers are still in the file. ${C("git add")} doesn't read what's inside.` : `${C("git add")} copies the file <b>as it is now</b> into the staging area. ${more.length ? `${txt(more)} ${be(more, "isn't", "aren't")} in it, so the next commit won't have that change.` : f === "." ? "The dot takes everything that changed, so look at <code>git status</code> first." : "If you edit it again, you have to add it again."}`);
    }
    if (a === "commit") {
      const M = s.merging, ch = F.filter(x => s.stage[x] !== H[x]);
      if (M && M.open.length) return add(null, s, `No photo yet: the ${kd(M.open)} ${be(M.open, "isn't settled. Choose what it says, then lay it", "aren't settled. Choose what they say, then lay them")} on the tray.`, `Git refuses: ${txt(M.open)} ${be(M.open, "is", "are")} still unmerged. Edit ${be(M.open, "it", "them")}, then ${C("git add")} ${be(M.open, "it", "them")}.`);
      if (!M && !ch.length) { const w = F.filter(x => s.work[x] !== s.stage[x]); return add(null, s, w.length ? `The tray looks just like the last photo, so there's nothing new to photograph. What you wrote on the ${kd(w)} is only on the desk.` : "Nothing has changed since the last photo, so there's nothing to photograph.", w.length ? `Nothing is staged. ${and(w.map(x => C(x + ".txt")))} changed only in the working tree: ${C("git add")} comes first.` : "The three areas are the same: \"nothing to commit, working tree clean\"."); }
      const left = F.filter(x => s.work[x] !== s.stage[x]), n = s.commits.length;
      const y = left[0], q = M || !left.length ? null : left.some(x => ch.includes(x)) ? (ch.includes(y) && s.stage[y] !== s.work[y] ? ask(s, "again", { q: { e: `You laid the ${y} card on the tray, and then changed it on the desk again. What will the photo say?`, c: `You edited ${C(y + ".txt")} after ${C("git add")}. What does the commit save?` }, opts: [{ e: `"${s.work[y]}", the newest one`, c: `"${s.work[y]}", the newest version` }, { e: `"${s.stage[y]}", as on the tray`, c: `"${s.stage[y]}", as you added it` }, { e: `"${H[y]}", as in the last photo`, c: `"${H[y]}", as in the last commit` }], a: 1, why: { e: "The tray has a copy from the moment you laid it down. The camera only looks there.", c: "The staging area holds a copy from the moment of <code>git add</code>. Later edits have to be added again." } }) : null) : ask(s, "half", { q: { e: `You changed the ${and(ch.concat(left))} cards, but not all are on the tray. What will the photo show?`, c: `${and(ch.concat(left).map(x => C(x + ".txt")))} are changed, but not all are staged. What does the new commit save?` }, opts: [{ e: "All these changes", c: "All these changes" }, { e: `Only the change to ${and(ch)}`, c: `Only the change to ${and(ch.map(x => x + ".txt"))}` }, { e: "No change at all", c: "Neither of them, until you push" }], a: 1, why: { e: "The camera only looks at the tray. That lets you make one clear photo for each change.", c: "A commit saves the staging area, not the working tree. That's how you make small commits." } });
      s.commits.push({ snap: PLAYER.copy(s.stage), par: M ? [head(s), M.with] : [head(s)], lane: s.cur, clash: M ? M.clash : null }); s.br[s.cur] = n; s.merging = null; s.now = F.map(x => "h" + x);
      const mess = F.some(x => clash(s.stage[x])), c = s.commits[n], o = other(s.cur), p = c.par[0], fork = s.commits.some((k, i) => i < n && k.par.includes(p)), stay = !fork && s.br[o] === p;
      const save = fork ? `Now the rows part: two photos point back to photo ${p + 1}. Each row knows nothing about the other's new card, until you <b>join</b> them.` : stay ? `Only the flag "${s.cur}" moves on to the new photo. "${o}" still stands at photo ${p + 1}, so nothing you try here can spoil that row.` : `The new photo points back to the one before it, and the flag "${s.cur}" moves along. It shows <b>all three</b> cards, not only the new one.`;
      return add(null, s, M ? (mess ? "The photo is taken, and it shows a card with two answers on it. The guests will be confused, so fix that card and take another photo." : `This photo points back to <b>two</b> photos, one from each row. Now "${s.cur}" has the work of both.`) : save,
        M ? (mess ? `The commit now contains lines like ${C("&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD")}. A program with these in it wouldn't even start. Test before you commit a merge.` : `${C(id(n))} is a merge commit: it has two parents. ${C(s.cur)} moves to it, and ${C(other(s.cur))} stays where it was.`) : fork ? `${C(id(n))} and an older commit have the same parent, ${C(id(p))}: the branches have diverged. Neither contains the other's change, until you <b>merge</b> them.` : stay ? `${C(s.cur)} moves to ${C(id(n))}, because HEAD is on it. ${C(o)} still points to ${C(id(p))}.` : `${C(id(n))} is a full snapshot with a link to its parent ${C(id(p))}. ${C(s.cur)}, the branch HEAD is on, moves to it.`, q);
    }
    if (a === "switch") {
      if (s.merging) return add(null, s, "First finish joining the two rows, or give it up. A card with two answers can't be carried along.", "Git refuses: there's a merge going on. Finish it with a commit, or use <code>git merge --abort</code>.");
      if (!(f in s.br)) { const D = dirty(s), q = ask(s, "new", { q: { e: "You start a second row for trying something out. What has to be copied for it?", c: `What does ${C("git switch -c " + f)} copy?` }, opts: [{ e: "All the cards and all the photos", c: "All files and the whole history" }, { e: "The last photo", c: "The last commit" }, { e: "Nothing: it's only a second flag", c: "Nothing: it only writes a new label" }], a: 2, why: { e: "Both flags now stand at the same photo. The rows only part when you take the next one.", c: "A branch is a tiny file with one commit's id in it. That's why making one takes no time." } });
        s.br[f] = head(s); s.cur = f; return add(null, s, `A new flag, "${f}", stands at the same photo as "main". ${D.length ? `Your unsaved ${kd(D)} ${be(D, "comes", "come")} along on the desk.` : "From now on, new photos belong to this row."}`, `${C(f)} points to the same commit, and HEAD is on ${C(f)} now. ${D.length ? `The uncommitted change in ${and(D.map(x => C(x + ".txt")))} comes along.` : "The next commit will move this label, not the other one."}`, q); }
      const T = s.commits[s.br[f]].snap, stop = F.filter(x => H[x] !== T[x] && s.stage[x] !== T[x] && (s.stage[x] !== H[x] || s.work[x] !== s.stage[x]));
      if (stop.length) return add(null, s, `Your new ${kd(stop)} ${be(stop, "isn't in any photo yet, and the other row has a different one", "aren't in any photo yet, and the other row has different ones")}. Going there would destroy your work, so you have to take a photo first.`, `Git refuses: your change to ${and(stop.map(x => C(x + ".txt")))} would be overwritten. Commit it first.`);
      const mv = F.filter(x => H[x] !== T[x] && s.stage[x] !== T[x]); mv.forEach(x => { s.stage[x] = s.work[x] = T[x]; }); s.cur = f; s.now = mv.map(x => "w" + x);
      const D = dirty(s), x = mv[0], L = x && [T[x], was[x], VALS[x].find(v => v !== T[x] && v !== was[x])].filter(v => v && !clash(v)), o = L && L.slice().sort(), q = L && L.length === 3 ? ask(s, "back", { q: { e: `You go back to "${f}". What does the ${x} card on your desk say now?`, c: `You go back to ${C(f)}. What's in ${C(x + ".txt")} in your working tree now?` }, opts: o.map(v => ({ e: v, c: v })), a: o.indexOf(T[x]), why: { e: `"${was[x]}" isn't lost. It's in the other row's photo, and comes back when you go back there.`, c: `Git puts the files back as they are in ${C(id(s.br[f]))}. "${was[x]}" is safe in the other branch's commit.` } }) : null;
      return add(null, s, D.length ? `The cards are laid out like the last photo of "${f}", except for ${and(D)}. That change isn't in any photo, so it comes along with you.` : mv.length ? `The desk and the tray are laid out like the last photo of "${f}". That's why you take a photo before you go.` : `You're at the other flag now, and its cards look the same. The next photo goes into the row "${f}".`, D.length ? `HEAD is on ${C(f)}. Your uncommitted change in ${and(D.map(y => C(y + ".txt")))} comes along, because it doesn't get in the way of what's in that branch.` : mv.length ? `HEAD is on ${C(f)}, so Git rewrites ${and(mv.map(y => C(y + ".txt")))} in your working tree to match its last commit.` : `Only HEAD moves. The files are the same in both commits, so nothing in the working tree has to change.`, q);
    }
    if (a === "merge") {
      const me = head(s), it = s.br[f];
      if (s.merging) return add(null, s, "You're already in the middle of joining the rows. Settle the open card first.", "A merge is already going on. Finish it, or use <code>git merge --abort</code>.");
      if (dirty(s).length) return add(null, s, `First take a photo with your new ${kd(dirty(s))}. Joining rows mixes cards, and unsaved work could get lost.`, `You have uncommitted changes in ${and(dirty(s).map(x => C(x + ".txt")))}. Commit them first, so that the merge can't overwrite them.`);
      const mine = past(s, me), yours = past(s, it);
      if (mine.has(it)) return add(null, s, `Nothing to do: everything from "${f}" is already in this row.`, it === me ? `"Already up to date": ${C(f)} and ${C(s.cur)} point to the same commit, ${C(id(me))}.` : `"Already up to date": following the arrows back from ${C(id(me))}, you reach ${C(id(it))}. So all of ${C(f)} is already here.`);
      if (yours.has(me)) { s.br[s.cur] = it; s.work = PLAYER.copy(s.commits[it].snap); s.stage = PLAYER.copy(s.work); s.now = F.filter(x => s.work[x] !== H[x]).map(x => "w" + x); s.kinds.push("ff");
        return add(null, s, `Nothing new happened in "${s.cur}" in the meantime. So its flag simply walks forward to the last photo of "${f}", and no new photo is needed.`, `A <b>fast-forward</b>: ${C(s.cur)} had no commits of its own, so Git only moves the label to ${C(id(it))}. There's no merge commit.`); }
      const base = Math.max(...[...mine].filter(i => yours.has(i))), B = s.commits[base].snap, T = s.commits[it].snap; s.three = { base, me, it, f };
      const both = F.filter(x => H[x] !== B[x] && T[x] !== B[x] && H[x] !== T[x]), my = F.filter(x => H[x] !== B[x] && T[x] === B[x]), its = F.filter(x => T[x] !== B[x] && H[x] === B[x]);
      add(null, s, `To join the rows, look for the last photo they <b>share</b>: number ${base + 1}. Compared with it, you can see who changed which card.`, `A three-way merge starts at the common ancestor, ${C(id(base))}. Each file is compared: base, ours (${C(s.cur)}) and theirs (${C(f)}).`);
      s.three = null; s.work = {}; s.stage = {};
      for (const x of F) { const v = H[x] === T[x] || T[x] === B[x] ? H[x] : H[x] === B[x] ? T[x] : H[x] + "|" + T[x]; s.work[x] = v; s.stage[x] = both.includes(x) ? null : v; }
      s.now = F.filter(x => s.work[x] !== H[x]).map(x => "w" + x);
      if (both.length) {
        const x = both[0]; s.merging = { with: it, open: both, clash: both.map(y => [y, H[y], T[y]]) }; s.kinds.push("clash");
        return add(null, s, `Both rows changed the ${kd(both)}, each in its own way. Nobody but you can know which one is right, so now it's <b>your turn</b>: choose, lay it on the tray, take the photo.`, `A <b>conflict</b> in ${and(both.map(y => C(y + ".txt")))}. Git writes both versions into the file, between markers. Choose or edit, then ${C("git add")} and ${C("git commit")}.`,
          ask(s, "clash", { q: { e: `The ${x} card said "${B[x]}". One row changed it to "${H[x]}", the other to "${T[x]}". What happens now?`, c: `${C(x + ".txt")}: base "${B[x]}", ours "${H[x]}", theirs "${T[x]}". What does Git do?` }, opts: [{ e: "The newer card wins", c: "It takes the newer commit" }, { e: "You are asked to decide", c: "It stops and lets you decide" }, { e: `"${s.cur}" wins, because you're standing there`, c: "It keeps ours, because HEAD is there" }], a: 1, why: { e: "Newer doesn't mean better. Choosing silently would throw away someone's work.", c: "Git never compares dates. When both sides changed the same lines, it can't know what was meant." } }));
      }
      const n = s.commits.length; s.commits.push({ snap: PLAYER.copy(s.stage), par: [me, it], lane: s.cur, clash: null }); s.br[s.cur] = n; s.kinds.push("clean");
      return add(null, s, `${my.length && its.length ? `One row changed the ${kd(my)}, the other the ${kd(its)}.` : "No card was changed in two different ways."} So nothing had to be decided, and the new photo has everything.`, `Each file was changed on one side only, or the same way on both. So Git combines them by itself: ${C(id(n))} is a merge commit with two parents.`,
        my.length && its.length ? ask(s, "clean", { q: { e: `"${s.cur}" changed the ${kd(my)}, "${f}" changed the ${kd(its)}. What will the joined photo show?`, c: `${C(s.cur)} changed ${and(my.map(x => C(x + ".txt")))}, ${C(f)} changed ${and(its.map(x => C(x + ".txt")))}. What's in the merge commit?` }, opts: [{ e: `The cards of "${f}"`, c: `The files as in ${f}` }, { e: "Both changes", c: "Both changes" }, { e: "Two answers on each card", c: "A conflict in every file" }], a: 1, why: { e: "The shared photo tells who changed what. An untouched card doesn't count as an opinion.", c: "A file that is the same as in the base wasn't changed on that side, so the other side's change is taken." } }) : null);
    }
    if (a === "abort") { s.work = PLAYER.copy(H); s.stage = PLAYER.copy(H); s.merging = null; return add(null, s, "You give up joining for now. The desk and the tray look like your last photo again, and both rows are still there.", "The working tree and the staging area go back to HEAD. Both branches are exactly as they were before the merge."); }
    if (a === "show") { s.see = +f; add(null, s, `Photo ${+f + 1} still shows every card as it was then. Old photos never change, and looking at one doesn't touch your desk.`, `${C(id(+f))} has all the files as they were. ${C(`git show ${id(+f)}:food.txt`)} prints one of them, and nothing in your folder changes.`); }
  }
  const out = s => ({ work: s.work, stage: s.stage, commits: s.commits.map(c => [c.snap, c.par]), br: s.br, cur: s.cur, open: s.merging ? s.merging.open : null });
  const GO = ["edit time", "edit food", "add time", "commit", "switch idea", "add food", "commit", "switch main", "set food fruit", "add .", "commit"];
  PLAY({
    id: "swe.git",
    name: { e: "Photos of an invitation you keep changing", c: "Three areas, commits, branches and a merge" },
    story: { e: "Your party invitation has three cards: place, time and food. You write on the desk, lay finished cards on a tray, and photograph the tray. A second row of photos is for another idea. At the end, join the two rows yourself.", c: "Three files with one line each. Edit them, stage, commit, branch and merge, and see what each command really changes. Watch the first commands, then <b>merge</b> the two branches yourself." },
    second: ["Git", "code"],
    start: { first: GO },
    tries: [
      { n: { e: "Two rows that don't clash", c: "Merge without a conflict" }, inp: { first: ["switch idea", "edit food", "add food", "commit", "switch main", "edit time", "add time", "commit", "merge idea"] } },
      { n: { e: "Only one row grew", c: "Fast-forward" }, inp: { first: ["switch idea", "edit food", "add .", "commit", "edit place", "add .", "commit", "switch main", "merge idea"] } },
      { n: { e: "Photograph the clash", c: "Commit the markers" }, inp: { first: GO.concat("merge idea", "add .", "commit") } },
      { n: { e: "Leave without a photo", c: "Switch with unsaved work" }, inp: { first: ["switch idea", "edit food", "add .", "commit", "edit food", "switch main"] } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)], first = ["switch idea"]; for (let i = 0; i < 2 + 2 * Math.floor(r() * 2); i++) first.push("edit " + p(F), r() < .8 ? "add ." : "add " + p(F), "commit", "switch " + (i % 2 ? "idea" : "main")); first.push("merge " + p(["idea", "main"])); return { first }; },
    hint: { e: "Press a card on the desk to change it, a card on the tray to lay the new one there. Press a photo to look at it again.", c: "Press a file in the working tree to edit it, in the staging area to <code>git add</code> it. Press a commit to look inside." },
    run(inp, add) {
      const c = { place: "park", time: "3 pm", food: "cake" }, s = { work: { ...c }, stage: { ...c }, commits: [{ snap: { ...c }, par: [], lane: "main", clash: null }], br: { main: 0 }, cur: "main", merging: null, three: null, see: null, now: [], asked: [], kinds: [], said: { edit: 0, add: 0 }, last: "" };
      add(null, s, "One photo is taken. So the desk, the tray and the photo all show the same three cards.", "One commit exists. The working tree, the staging area and HEAD hold the same files: \"working tree clean\".");
      for (const k of inp.first) press(s, k, add);
      return out(s);
    },
    act: (s, k, add) => press(s, k, add),
    acts(s, { code }) {
      const o = other(s.cur), M = s.merging, x = M && M.open.find(y => clash(s.work[y])), b = (k, e, ic, off) => ({ k, n: { e, c: cmd(s, k) }, ic: code ? "" : ic, off: !!off });
      return [...(x ? sides(s.work[x]).map(v => ({ k: `set ${x} ${v}`, n: { e: `Take "${v}"`, c: `Keep "${v}"` }, ic: "check" })) : []), b("add .", "All on the tray", "download"), b("commit", "Take the photo", "eye"), ...(M ? [b("abort", "Give up joining", "reset")] : [b("switch " + o, o in s.br ? `Go to "${o}"` : `Start a row "${o}"`, "flag"), b("merge " + o, `Join "${o}" into this`, "link", !(o in s.br))])];
    },
    draw(s, { code }) {
      const T = s.three, H = snap(s), n = s.commits.length, from = Math.max(0, n - 7), vis = i => i >= from, X = i => 34 + (i - from) * 49, Y = { main: 55, idea: 96 }, N = [], E = [], t = x => code ? x + ".txt" : x;
      s.commits.forEach((c, i) => { if (!vis(i)) return; N.push({ k: "c" + i, x: X(i), y: Y[c.lane], r: 17, v: code ? id(i) : i + 1, tap: "show " + i, lbl: code ? `Look inside commit ${id(i)}` : `Look at photo ${i + 1}`, cls: T ? (i === T.base ? "wait" : i === T.me || i === T.it ? "on" : "") : i === s.see ? "on" : i === head(s) ? "seen" : "" }); c.par.forEach(p => vis(p) && E.push({ a: "c" + i, b: "c" + p, dir: true, cls: T ? "" : i === n - 1 && s.now.some(k => k[0] === "h") ? "on" : "" })); });
      for (const b in s.br) { const me = b === s.cur, w = code && me ? 112 : 62, i = s.br[b], far = !vis(i); N.push({ k: "b" + b, x: far ? w / 2 + 2 : Math.max(w / 2 + 2, Math.min(358 - w / 2, X(i))), y: b === "main" ? 17 : 134, box: true, bw: w, v: far ? "← " + b : code && me ? "HEAD → " + b : b, cls: me ? "on" : "" }); if (!far) E.push({ a: "b" + b, b: "c" + i, cls: "dim" }); }
      const cell = (v, k, cls, tap, lbl) => ({ v: v === null ? "?" : show(v), cls: s.now.includes(k) ? "on" : cls, tap, lbl }), third = s.see !== null ? s.commits[s.see].snap : H;
      const G = T ? F.map(x => { const [b, m, i] = [T.base, T.me, T.it].map(c => s.commits[c].snap[x]), two = m !== b && i !== b && m !== i; return [cell(b), cell(m, "", two ? "bad" : m !== b ? "wait" : ""), cell(i, "", two ? "bad" : i !== b ? "wait" : "")]; })
        : F.map(x => [cell(s.work[x], "w" + x, clash(s.work[x]) ? "bad" : s.work[x] !== s.stage[x] ? "wait" : "", "edit " + x, `Change ${t(x)}, now ${show(s.work[x])}`), cell(s.stage[x], "s" + x, s.stage[x] !== H[x] ? "wait" : "", "add " + x, code ? `git add ${t(x)}` : `Lay the ${x} card on the tray`), cell(third[x], "h" + x)]);
      const st = []; for (const x of F) { if (s.stage[x] === null) st.push([x, "bad", "two answers, you decide", "both modified"]); else { if (s.stage[x] !== H[x]) st.push([x, "seen", "on the tray, ready for the photo", "staged, will be committed"]); if (s.work[x] !== s.stage[x]) st.push([x, "", "changed on the desk only", "modified, not staged"]); } }
      const x = s.merging && s.merging.open.find(y => clash(s.work[y])), v = x && s.merging.clash.find(y => y[0] === x).slice(1), mk = (a, b, h, t) => [`<<<<<<< ${h}`, a, "=======", b, `>>>>>>> ${t}`], own = (z, i) => !clash(z) ? [z] : code ? mk(...z.split("|"), "HEAD", "idea") : [sides(z).join(" or ")];
      return [
        { t: "graph", h: 152, mw: 480, cap: code ? "Commits (arrows point to the parent)" : "Your photos (arrows point to the one before)", alt: "The history", nodes: N, edges: E },
        { t: "grid", cap: T ? (code ? "The merge compares" : "Who changed what since the shared photo?") : code ? "Three areas (press to edit or add)" : "Your cards (press one)", cols: T ? (code ? [`base ${id(T.base)}`, "ours " + id(T.me), "theirs " + id(T.it)] : ["Shared: " + (T.base + 1), `${s.cur}: ${T.me + 1}`, `${T.f}: ${T.it + 1}`]) : [code ? "Working" : "Desk", code ? "Staged" : "Tray", s.see !== null ? (code ? id(s.see) : "Photo " + (s.see + 1)) : code ? "HEAD " + id(head(s)) : "Last photo"], rows: F.map(t), cells: G },
        x ? { t: "text", k: "cf", cap: code ? x + ".txt in the working tree" : `The ${x} card on your desk has two answers`, v: (code ? mk(own(v[0]).join("\n"), own(v[1]).join("\n"), "HEAD", other(s.cur)) : [`${own(v[0])} (from "${s.cur}")`, `${own(v[1])} (from "${other(s.cur)}")`]).join("\n") }
          : { t: "lines", k: "st", cap: code ? (s.last ? "$ " + s.last : "git status") : "Not in a photo yet", items: st.map(([y, c, e, g]) => ({ v: `${t(y)}: ${code ? g : e}`, k: y + e, cls: c })), empty: code ? "nothing to commit, working tree clean" : "nothing, everything is safe" },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Settle a clash with an answer that neither row had", c: "Solve a conflict with a value that neither side had, and commit it" }, ok: x => { const c = x.s.commits[x.s.commits.length - 1]; return !!c.clash && c.clash.some(([f, a, b]) => !clash(c.snap[f]) && c.snap[f] !== a && c.snap[f] !== b); }, by: { acts: ["merge idea", "edit food", "add food", "commit"] } },
      { n: { e: "Take photos in both rows, then join them without any clash", c: "Commit on both branches, then merge them without a conflict" }, ok: x => x.s.kinds.includes("clean"), by: { acts: ["merge idea", "set food fruit", "add food", "commit", "switch idea", "edit place", "add place", "commit", "switch main", "edit time", "add time", "commit", "merge idea"] } },
      { n: { e: "Join two rows without a new photo being taken", c: "Merge without a new commit (a fast-forward)" }, ok: x => x.s.kinds.includes("ff"), by: { acts: ["merge idea", "set food fruit", "add food", "commit", "switch idea", "merge main"] } },
    ],
    think: ["For every command, ask <b>which area it changes</b>: your files, the staging area, the commits, or only a label.", "One commit, one idea. Then each can be read, explained and taken back alone.", "A conflict isn't an error. Read both sides, ask what each one <b>wanted</b>, then write the version that is right, and test it.", "Look before you commit: <code>git status</code> and <code>git diff --staged</code> show what will really be saved."],
    life: ["Teams work on a branch each and join it with a pull request after someone has read it.", "\"What did this file look like before the release?\" One command reads it out of an old commit.", "Undoing a bad release: the version from before is still there, as a commit."],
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
  const FILE = [[1, "Max has a list of today's guests.", "from shop import cart"], [4, "{P}: a girl who sells flowers.", "def {P}(item):"], [5, "On the table lies one red {w}.", "    return item[\"{w}\"]"], [8, "The sun {w}. The hat is empty.", "total = 0  # add each {w}"], [9, "One after another, the guests come.", "for item in cart:"], [10, "{P} puts each guest's coins in the hat.", "    total += {P}(item)"], [11, "Max counts them under the {w} tree.", "print(\"{w}:\", total)"]];
  const MESSY = { 8: ["The   sun {w}.The hat is empty.", "total=0 # add each {w}"], 11: ["Mxa counts them under the {w} tree.", "print(\"{w}:\",totl)"] }, TIDY = { 11: ["Mxa counts them under the {w} tree.", "print(\"{w}:\", totl)"] };
  const NO = FILE.map(l => l[0]), HAS = t => FILE.filter(l => l[2].includes(t)).map(l => l[0]), REFS = HAS("{P}"), WORDS = HAS("{w}"), ALL = NO.filter(n => REFS.includes(n) || WORDS.includes(n)), CART = [3, 2, 4], C = t => `<code>${t}</code>`, row = n => NO.indexOf(n) + 1;
  const JOBS = [
    { s: "name", e: "The girl Rose is now called Lily. Change that in the whole play.", c: "Rename the function price to cost_of, everywhere it's used." },
    { s: "uses", e: "Where does the girl Rose appear? Not the flower, and not the sun.", c: "Who uses the function price? You want to change how it works." },
    { s: "origin", e: "You read about Rose in line 6. Where does it say who she is?", c: "You're reading line 10. Where does price come from?" },
    { s: "inside", e: "Something looks odd. What is in the hat when the third guest comes?", c: "The sum looks odd. What is in total when the third item comes?" },
    { s: "slip", e: "Someone wrote this in a hurry. Find the slip before the rehearsal.", c: "Someone typed this in a hurry. Find the mistake before you run it." },
  ];
  const LIST = [["Jump to the place where a name is made", "F12: go to definition"], ["See everybody who uses it", "Shift+F12: go to references"], ["Rename it, and check what changed", "F2: rename symbol"], ["Change three equal words at once", "Ctrl+D: select the next match too"], ["Stop a program and look at a name", "F9: breakpoint, then F5: start"], ["Have it tidied each time you save", "Setting: format on save"], ["Find any command by its name", "Ctrl+Shift+P: command palette"]];
  const words = s => ({ P: s.rep ? ["Lily", "cost_of"] : ["Rose", "price"], w: s.rep === "all" ? ["Lily", "cost_of"] : ["rose", "price"] });
  const text = (s, n, c) => { const W = words(s), M = s.messy ? MESSY : s.slip ? TIDY : {}, t = M[n] ? M[n][c] : FILE.find(l => l[0] === n)[c + 1]; return t.replace("{P}", W.P[c]).replace("{w}", W.w[c]); };
  // run it: every line it comes to, with what the names hold just before that line
  const trace = s => { const ev = []; let total = null, item = null; const at = n => ev.push([n, total, item]); at(8); total = 0; for (const p of CART) { at(9); item = p; at(10); at(5); if (s.rep === "all") return { ev, err: "KeyError: 'cost_of'", at: 5 }; total += p; } at(9); at(11); return s.messy || s.slip ? { ev, err: "NameError: name 'totl' is not defined", at: 11 } : { ev, out: `${words(s).w[1]}: ${total}` }; };
  const ask = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q), mark = (L, c) => Object.fromEntries(L.map(n => [n, c]));

  function use(s, k, add) {
    const solve = j => { const now = s.job === j && !s.done.includes(j); if (now) s.done.push(j); return now ? [` <b>Job done.</b>`, ` <b>Job done.</b>`] : s.job < 5 && !s.done.includes(s.job) ? [" It doesn't answer this job yet.", " This job is still open."] : ["", ""]; };
    const open = () => s.done.includes(s.job) ? ["", ""] : [" The job is still open.", " The job is still open."];
    s.stop = null; s.res = null; s.marks = {};
    if (k === "next" || /^job/.test(k)) {
      s.job = k === "next" ? [0, 1, 2, 3, 4, 5].find(j => !s.done.includes(j)) : +k.slice(3); s.rep = ""; s.messy = s.job === 4; s.slip = false; s.missed = s.broke = false; s.log.push(null);
      return add(null, s, s.job === 5 ? "Now the part that counts. Take a text or a program of your own, do each of these once, and press it when you've done it." : `${s.job === 4 ? "Another page of the play, written in a hurry." : "The play is back as it was."} ${["Two tools can change a name, and only one of them knows who is meant.", "Finding a word is easy. Finding a person needs somebody who understands the play.", "You could read from the top. In a play with 300 pages, you wouldn't want to.", "You could rehearse and guess. Better: press the right line, and everybody stops there.", "You could rehearse and wait until it goes wrong. Somebody can read it first."][s.job]}`,
        s.job === 5 ? "Reading about shortcuts doesn't help much. Open a real project in your own editor, try each one once, and press the line when it's done." : `${s.job === 4 ? "The same program, typed in a hurry." : "The file is back as it was."} ${["Two tools can change a name, and only one of them reads the code as Python.", "A text search finds letters. You want uses of this one function.", "You could scroll and search. In a project with 400 files, you wouldn't want to.", "You could add prints and run it again and again. Better: press the right line, and the debugger stops there.", "You could run it and wait for the crash. There's a tool that reads the file first."][s.job]}`);
    }
    if (/^tick/.test(k)) { const n = +k.slice(4); s.ticks = s.ticks.includes(n) ? s.ticks.filter(x => x !== n) : s.ticks.concat(n); s.log.push(null); const m = LIST.length - s.ticks.length; return add(null, s, m ? `Still to do: ${m}. Doing it once with your own hands is worth more than reading it ten times.` : "All tried. Pick one, and use it every day this week until you don't think about it any more.", m ? `Still to do: ${m}. These are VS Code's keys. On a Mac, press Cmd where it says Ctrl. In PyCharm, Shift+F6 renames.` : "All tried. Learn one a week: use it until your fingers know it, then take the next."); }
    if (k === "all" || k === "ren") {
      const undo = s.rep; s.rep = ""; s.missed = s.broke = false; const all = k === "all", L = all ? ALL : REFS; s.marks = all ? mark(ALL, "wait") : { ...mark(WORDS, "dim"), ...mark(REFS, "on") }; s.log.push(L);
      s.res = { e: `${L.length} places found`, c: `${L.length} ${all ? "matches" : "references"}` };
      add(null, s, all ? `${undo ? "The old text is back, and this" : "This"} way looks for the letters r-o-s-e. It finds ${ALL.length} places, and it has no idea what any of them means.` : (undo ? "The old text is back, and someone who has read the play goes through it." : "Someone who has read the play goes through it.") + " The flower, the sun and the tree have the same letters, but they aren't the girl.",
        all ? `${undo ? "After an undo, " : ""}<b>Replace all</b> compares letters. It finds <code>price</code> ${ALL.length} times: in code, in a comment, and in text between quotes.` : `${undo ? "After an undo, the" : "The"} editor's <b>language server</b> reads the file as Python. The key ${C('"price"')}, the comment and the printed text aren't this function.`,
        all ? null : ask(s, "ren", { q: { e: "This time, somebody who knows the play changes only the girl's name. Which lines will change?", c: "Now Rename symbol. Which lines will it change?" }, opts: [{ e: `All ${ALL.length} lines with the word`, c: `All ${ALL.length} lines with the word price` }, { e: `Line ${row(4)}, where she is introduced`, c: "Only line 4, the definition" }, { e: `Lines ${REFS.map(row).join(" and ")}, where the girl is meant`, c: `Lines ${REFS.join(" and ")}` }], a: 2, why: { e: "She is introduced once and comes on stage once. The other three are only the same letters.", c: "The definition and the one call belong together. The other three only look the same." } }));
      s.rep = all ? "all" : "sym"; s.marks = mark(L, all ? "wait" : "ok"); const d = all ? open() : solve(0); s.res = { e: `${L.length} places changed`, c: `${L.length} lines changed` };
      return add(null, s, all ? `Fast, but read it: "${text(s, 8, 0)}" The girl has her new name, and so has everything else.${d[0]}` : `Only the girl has a new name. The sun still rose, and the red rose is still on the table.${d[0]}`,
        all ? `Every match is changed, also the dictionary key in line 5 and the text in line 11. Neither of them is the function.${d[1]}` : `The definition and its call changed together, and nothing else did. In a real project this works across all files.${d[1]}`);
    }
    if (k === "find" || k === "refs" || k === "def") {
      const L = k === "find" ? ALL : k === "refs" ? REFS : [4], w = words(s), hits = k === "find" && s.rep === "sym" ? REFS : L; s.log.push(hits); s.marks = mark(hits, k === "find" ? "wait" : "on"); const d = k === "find" ? open() : solve(k === "refs" ? 1 : 2), nr = hits.map(row).join(", "), ln = hits.join(", ");
      s.res = { e: `Line${hits.length > 1 ? "s" : ""} ${nr}`, c: `line${hits.length > 1 ? "s" : ""} ${ln}` };
      return add(null, s, k === "find" ? `The word "${w.P[0]}" stands in ${hits.length} lines. You would still have to read each one to see if it's the girl.${d[0]}` : k === "refs" ? `Only the girl: line ${row(4)} says who she is, and in line ${row(10)} she does something. If you change her part, those are the lines to look at.${d[0]}` : `Straight to line ${row(4)}, where the play says who she is. No reading from the top.${d[0]}`,
        k === "find" ? `A text search finds ${C(w.P[1])} in ${hits.length} lines. It's right for words and messages, not for the question "who calls this?".${d[1]}` : k === "refs" ? `<b>Find references</b> lists the definition and every call, in all files. These are the places a change can break.${d[1]}` : `<b>Go to definition</b> jumps from the call in line 10 to ${C(`def ${w.P[1]}`)} in line 4. It works for libraries too, so you can read their code.${d[1]}`);
    }
    if (k === "save") {
      const was = s.messy, bad = was || s.slip; if (was) { s.messy = false; s.slip = true; } s.log.push(bad ? ["totl"] : []); s.marks = bad ? { 8: was ? "ok" : "", 11: "bad" } : {}; if (s.rep === "all") s.missed = true;
      s.res = bad ? { e: `Line ${row(11)}: who is "Mxa"?`, c: "line 11: F821 Undefined name `totl`", b: 1 } : { e: "Nothing to complain about", c: "0 problems" }; const d = bad ? solve(4) : open();
      return add(null, s, bad ? `The proofreader fixes the spaces without asking. "Mxa" stays marked: nobody in the play has that name, and only you know who was meant.${d[0]}` : s.rep === "all" ? "Every sentence is written properly, and every name is known. That the table now needs a red Lily, the proofreader doesn't notice." : `The writing is tidy, and every name belongs to somebody.${d[0]}`,
        bad ? `The <b>formatter</b> repairs the spaces. The <b>linter</b> marks ${C("totl")}: no line gives that name a value. All of this without running the program.${d[1]}` : s.rep === "all" ? `The format is fine and every name is defined, so there's nothing to report. A linter doesn't know which keys your data has: that's what tests are for.` : `The format is fine, and every name that's used is defined.${d[1]}`,
        bad ? ask(s, "save", { q: { e: "Nobody rehearses yet. Can someone find the slip just by reading?", c: "The program isn't running. Can a tool find the mistake just by reading the file?" }, opts: [{ e: "No, you only notice it on stage", c: "No, only a run shows it" }, { e: "Yes, one of the names can't be right", c: "Yes, one of the names is never defined" }, { e: "Only if the spaces are right first", c: "Only if the spaces are right first" }], a: 1, why: { e: "You don't have to play the scene to see that a name is unknown.", c: "The checker lists all names that get a value and all that are used. One of them doesn't match." } }) : null);
    }
    const T = trace(s), end = () => T.err ? { e: s.rep === "all" ? "Stop! Nobody has a red Lily" : "Stop! Nobody is called Mxa", c: T.err, b: 1 } : { e: "Played to the end: 9 coins", c: "Output: " + T.out };
    const go = k === "run" && s.done.includes(s.job) && s.done.length < 5 ? ' Your turn: press "Next job".' : "";
    const how = d => [T.err ? (s.rep === "all" ? `The play asks for a red Lily on the table, and there's only a rose. So a change that only <b>looked</b> right stops the whole evening.${d[0]}` : `Everything goes well until the last line. Then nobody knows who should count, after all that work.${d[0]}`) : `It works to the end: 3, 2 and 4 make 9 coins.${go || d[0]}`,
      T.err ? (s.rep === "all" ? `The items still have the key ${C('"price"')}, but line 5 asks for ${C('"cost_of"')}: a <code>KeyError</code>. The key was never part of the name you wanted to change.${d[1]}` : `Lines 1 to 10 run, and then line 11 uses a name that doesn't exist. In a long program you'd wait for this.${d[1]}`) : `It runs to the end and prints the sum of 3, 2 and 4.${go || d[1]}`];
    if (k === "run") {
      s.res = end(); s.log.push(T.err || T.out); s.marks = T.err ? { [T.at]: "bad" } : {}; if (T.err) s.broke = true;
      const [e, c] = how(open()); return add(null, s, e, c, s.rep === "all" ? ask(s, "run", { q: { e: "All five places say Lily now. What happens at the rehearsal?", c: "All five matches are changed. What happens when you run it?" }, opts: [{ e: "It works, only the names are new", c: "It prints cost_of: 9" }, { e: "It stops in the middle", c: "It stops with an error" }, { e: "It works, but the hat has fewer coins", c: "It prints a smaller sum" }], a: 1, why: { e: "The flower on the table isn't a name. The new text asks for a thing that nobody has.", c: "One of the five was a key in the data. The data still uses the old key." } }) : null);
    }
    // a breakpoint
    const n = +k.slice(2), hits = T.ev.filter(v => v[0] === n); s.log.push(hits.map(v => [v[1], v[2]])); s.point = n; s.stops = hits.length;
    hits.forEach(([, total, item], i) => {
      s.stop = { total, item, i: i + 1 }; s.marks = { [n]: "on" }; const third = n === 10 && i === 2, d = total === 5 && item === 4 ? solve(3) : ["", ""], over = n === 9 && i === 3;
      add(null, s, over ? "Stopped a fourth time, although only three guests came. Max has to look once more to see that nobody is left." : `Stopped just <b>before</b> line ${row(n)} is played${hits.length > 1 ? `, for the ${["first", "second", "third"][i]} time` : ""}. ${total === null ? "The hat isn't on stage yet." : third ? "The coins of the first two guests are in it, and the third guest's aren't yet." : i ? `The hat holds only what was put in before this moment: ${total}.` : "Nobody moves, so you can look at everything."}${d[0]}`,
        over ? "A fourth stop for three items. The <code>for</code> line runs once more, finds nothing left, and the loop ends." : `The debugger stops <b>before</b> line ${n} runs${hits.length > 1 ? ` (stop ${i + 1})` : ""}. ${total === null ? "<code>total</code> doesn't exist yet: this line will create it." : third ? "So <code>total</code> has 3 + 2, and the third price isn't in it yet." : i ? `<code>total</code> is ${total}: only what was added before this moment.` : "You can read every name that exists now, without a single <code>print</code>."}${d[1]}`,
        n === 10 && !i && s.rep !== "all" ? ask(s, "bp", { q: { e: "The first guest brings 3 coins. You stop everything at this line. How many coins are in the hat?", c: "The breakpoint is on line 10, which adds the first price, 3. What does total show at the first stop?" }, opts: ["3", "0", "9"], a: 1, why: { e: "Everything stops before the line is played, so the 3 coins are still in the guest's hand.", c: "A breakpoint stops before its line runs. The 3 will be in total after one step." } }) : null);
    });
    s.stop = null; s.res = end(); s.marks = T.err ? { [T.at]: "bad" } : {}; if (T.err) s.broke = true; const [e, c] = how(["", ""]); add(null, s, (hits.length ? "Now it goes on without stopping. " : `Line ${row(n)} is never played, so nothing stopped there. `) + e.split(". ")[0].replace(/\.?$/, "."), (hits.length ? "The program goes on. " : `Line ${n} is never reached, so the breakpoint had no effect. `) + c.split(". ")[0].replace(/\.?$/, "."));
  }
  PLAY({
    id: "swe.vscode",
    name: { e: "Five small jobs on a stage play", c: "Which editor tool does this job?" },
    story: { e: "You look after the text of a play with a girl called Rose. The word also means a flower, and the sun rose too. Five jobs are waiting, and there's a helper for each. First watch one done wrong, then done right.", c: "A small file, five jobs, and the tools every editor has. They really work on this file, so a wrong choice really breaks it. Watch the first job, then do the others." },
    second: ["Editor", "tool"],
    start: { job: 0, first: ["all", "run", "ren", "run"] },
    tries: [
      { n: { e: "Look into the hat", c: "Stop at line 10" }, inp: { job: 3, first: ["bp10"] } },
      { n: { e: "Written in a hurry", c: "Run, then lint" }, inp: { job: 4, first: ["run", "save"] } },
    ],
    random(r) { const T = ["all", "ren", "find", "refs", "def", "save", "run", "bp5", "bp8", "bp9", "bp10", "bp11"]; return { job: Math.floor(r() * 5), first: [1, 2, 3].map(() => T[Math.floor(r() * T.length)]) }; },
    hint: { e: "Press a number to choose a job, and a line to stop the rehearsal just before it.", c: "Press a number to choose a job, and a line to put a breakpoint on it. Empty lines aren't shown, so the numbers jump." },
    run(inp, add) {
      const s = { job: inp.job, rep: "", messy: inp.job === 4, slip: false, marks: {}, res: null, stop: null, point: 0, stops: 0, done: [], ticks: [], asked: [], log: [], missed: false, broke: false };
      add(null, s, inp.job ? "A new job, and a helper for it. Choose the one that answers the question fastest." : "The quick way first: swap the word everywhere it stands.", inp.job ? "A new job. Choose the tool that answers it with the least work." : "The quick way first: find and replace, as in any text program.");
      for (const k of inp.first) use(s, k, add);
      return s.log;
    },
    act: (s, k, add) => use(s, k, add),
    acts(s, { code }) {
      const b = (k, e, c, ic) => ({ k, n: { e, c }, ic: code ? "" : ic }), next = s.done.includes(s.job) || s.job === 5 ? s.done.length < 5 || s.job !== 5 : false;
      const nx = next ? [{ k: "next", n: { e: s.done.length < 5 ? "Next job" : "Now on your own text", c: s.done.length < 5 ? "Next job" : "Your own editor" }, ic: "fwd" }] : [];
      return (s.job === 5 ? [] : [b("all", "Swap the word", "Replace all", "repeat"), b("ren", "Rename the girl", "Rename symbol", "write"), b("find", "Find the word", "Search text", "search"), b("refs", "Find the girl", "Find references", "find"), b("def", "Who is she?", "Go to definition", "target"), b("save", "Proofread it", "Format and lint", "check"), b("run", "Rehearse it", "Run", "play")]).concat(nx);
    },
    draw(s, { code }) {
      const c = code ? 1 : 0, J = JOBS[s.job];
      return [
        { t: "cells", k: "jobs", items: JOBS.map((j, i) => ({ v: i + 1, sub: j.s, tap: "job" + i, lbl: `Job ${i + 1}: ${code ? j.c : j.e}`, cls: i === s.job ? "on" : s.done.includes(i) ? "ok" : "" })).concat({ v: "6", sub: "you", tap: "job5", lbl: "Try it yourself", cls: s.job === 5 ? "on" : "" }) },
        { t: "text", k: "job", v: J ? (code ? J.c : J.e) : code ? "Try these in your own editor (VS Code)" : "Do these on a real text of yours" },
        J ? { t: "lines", k: "file", prose: !code, cap: code ? "bill.py (press a line to pause there)" : "The play (press a line to stop there)", items: NO.map(n => ({ k: "l" + n, v: `${code ? String(n).padStart(2) : row(n) + "."} ${text(s, n, c)}`, cls: s.marks[n] || "", ...(n >= 5 ? { tap: "bp" + n, lbl: code ? `Breakpoint at line ${n}: ${text(s, n, c).trim()}` : `Stop before line ${row(n)}: ${text(s, n, c)}` } : {}) })) }
          : { t: "lines", k: "list", prose: true, cap: `Tried: ${s.ticks.length} of ${LIST.length} (press the ones you did)`, items: LIST.map((x, i) => ({ k: "t" + i, v: (s.ticks.includes(i) ? "Done: " : "") + x[c], tap: "tick" + i, cls: s.ticks.includes(i) ? "ok" : "" })) },
        !J ? null : s.stop ? { t: "vars", k: "vars", cap: code ? "Paused: the names right now" : "Everybody stands still", items: [[code ? "total" : "In the hat", s.stop.total === null ? (code ? "not defined" : "no hat yet") : s.stop.total, "on"], [code ? 'item["price"]' : (s.point === 9 || s.point === 11 ? "The last guest brought" : "This guest brings"), s.stop.item === null ? (code ? "not defined" : "nobody yet") : s.stop.item]] }
          : { t: "text", k: "res", v: s.res ? (code ? s.res.c : s.res.e) : code ? "No tool used yet" : "Nobody has done anything yet", cls: s.res && s.res.b ? "bad" : "" },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Do all five jobs, each with the right helper", c: "Finish all five jobs" }, ok: x => x.s.done.length === 5, by: { acts: ["next", "refs", "next", "def", "next", "bp10", "next", "save"] } },
      { n: { e: "Spoil the play so that the proofreader finds nothing wrong, and then show it", c: "Break the program with a change the linter doesn't notice, and prove it" }, ok: x => x.s.missed && x.s.broke, by: { acts: ["all", "save", "run"] } },
      { n: { e: "Three guests come. Find the line where everything stops four times", c: "The cart has 3 items. Find the line where a breakpoint stops 4 times" }, ok: x => x.s.stops === 4 && x.s.stop === null, by: { acts: ["bp9"] } },
    ],
    think: ["Do you mean the <b>letters</b> or the <b>thing</b>? Search finds letters. References and rename know which thing is meant.", "Before you change a function, look at everybody who uses it. Then you know what can break.", "Want to know what a program is doing? Stop it and look, before you guess.", "Checks are most useful early: on save, before a commit, and once more on the shared server."],
    life: ["Teams keep the settings for the formatter and the linter in one file, <code>pyproject.toml</code>. Then every laptop gives the same result.", "Pre-commit hooks run the same checks each time you commit, so small slips never reach a reviewer.", "A new colleague finds their way in a big project with \"go to definition\" and \"find references\"."],
    map: [["The girl called Rose", "The function <code>price</code>"], ["The flower, the sun that rose, the rose tree", "The same word in a key, a comment, a string"], ["Someone who has read the play", "The language server"], ["Everybody stands still before a line", "A breakpoint"], ["The hat", "The variable <code>total</code>"], ["The proofreader", "The formatter and the linter"], ["The rehearsal", "Running the program or its tests"]],
    limit: "The tools here know only this one file. A real editor works on whole projects, and in Python it can still miss a use that is only decided while the program runs, so read the changes and run the tests after a rename. The keys on the list are the usual ones in VS Code, and you can change them.",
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
    { who: "Mia", loyal: true, items: [25, 15], gift: false, e: "member", c: "loyal" },
    { who: "Omar", loyal: false, items: [120, 80], gift: false, e: "big order", c: "big order" },
    { who: "Tom", loyal: false, items: null, gift: false, e: "buys nothing", c: "None" },
    { who: "Lea", loyal: true, items: [40], gift: true, e: "member, box", c: "loyal, gift" }];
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
  PLAY({
    id: "swe.clean",
    name: { e: "One rule changes. Who pays the wrong price?", c: "Change one rule in messy or clean code" },
    story: { e: "A bakery has a sheet that tells helpers what to charge. It works, but it's hard to read. Now one discount goes from 10% to 20%, and someone has to change the sheet.", c: "The function returns the right totals, but the next person has to change it: one discount goes from 10% to 20%. Tidy the code or don't, then make the change." },
    start: { task: "loyal", tidy: [], change: ["m1"] },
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
      add(null, s, tidied ? "The sheet was tidied. Every price stayed exactly as it was: tidying only changes how it reads." : "Today every price is right. But could a new helper say what each line is for?", tidied ? "The code was cleaned and every total stayed the same. That is refactoring: new shape, same behaviour." : `Today every total is right. But what do <code>f</code> and <code>0.9</code> mean? The next reader has to work it out.`);
      s.phase = "new";
      add(null, s, `New rule: ${G.e} get 20% off instead of 10%. ${n ? `Someone changed the sheet in ${n === 1 ? "one place" : n + " places"}. Let's see if that was right.` : "Nobody has changed the sheet yet."}`, `New rule: 20% for ${G.c}. ${n ? `${n === 1 ? "One number was" : n + " numbers were"} changed in the code. Now run it for four customers.` : "No number in the code was changed yet."}`);
      PEOPLE.forEach((p, i) => {
        const R = price(p, inp, inp.change), w = want[i], ok = R.v === w, by = ok ? "" : R.v > w ? "too much" : "too little"; s.now = i; s.tags = R.run; s.pay.push(R.v);
        const pool = [...new Set([w, R.v, old[i], r2(w * .8), r2(w * .9)])].slice(0, 3).sort((a, b) => a - b);
        const ask = i === 1 ? { q: { e: "Omar is no club member, but his order is over 100. What will he pay for 200 of cake?", c: "Omar isn't loyal, and his items add up to 200. What will the function return?" }, opts: pool.map(String), a: pool.indexOf(R.v), why: inp.change.includes("big") ? { e: "The 10% for big orders was changed to 20%, so he pays 160. Two rules can start with the same number.", c: "The big-order number was changed, so he gets 20% off. Two rules can share a value by chance." } : { e: "His 10% belongs to big orders, and nobody changed that one.", c: "Only the big-order discount applies to him, and that one still says 10%." } }
          : i === 3 && inp.task === "loyal" ? { q: { e: "Lea is a member and wants a gift box. Will her price be right?", c: "Lea is loyal and wants a gift box. Will her total be right?" }, opts: [{ e: "Yes, exactly right", c: "Yes, exactly right" }, { e: "No, she pays too much", c: "No, it's too high" }, { e: "No, she pays too little", c: "No, it's too low" }], a: ok ? 0 : R.v > w ? 1 : 2, why: ok ? { e: "Every place that holds the members' rule was changed, so the gift box is right too.", c: "Every place that holds this rule was changed." } : { e: P > 1 ? "The members' 10% is written in two places: for the cake and for the box. They must both change." : "The members' rule still says 10%.", c: P > 1 ? "The rule lives in two places, and they weren't both changed. That's the bug from the start of this lesson." : "The loyalty constant still says 0.10." } } : null;
        const why = !p.items ? [has(inp, "guard") ? "The first line deals with him. Nobody has to read on." : "To find out what happens now, you have to go to the very last line.", has(inp, "guard") ? "The guard clause returns at once. The rest can forget about empty orders." : "The answer for an empty order is in the <code>else</code> at the very end, far from its <code>if</code>."]
          : ok ? [p.who === "Omar" && inp.task === "big" ? "The line for big orders has the new number." : p.loyal && inp.task === "loyal" ? (p.gift ? "Both the cake and the box got the new discount." : "The line for members has the new number.") : `The new rule isn't about ${p.who === "Omar" ? "big orders" : p.gift ? "the club" : "members"}, so this price must stay the same.`, p.who === "Omar" && inp.task === "big" ? "The big-order line ran, and it holds the new discount." : p.loyal && inp.task === "loyal" ? "Every line that ran for this order uses the new discount." : "This order isn't touched by the new rule, so its total must stay as it was."]
            : [inp.task === "loyal" && p.gift && inp.change.includes("m1") !== inp.change.includes("m2") ? "The cake and the box have a 10% each, and only one of them was changed." : p.who === "Omar" && inp.task === "loyal" ? "That 10% was for big orders. It looked the same, but it's another rule." : inp.change.includes("big") && inp.task === "loyal" && !inp.change.some(k => k[0] === "m") ? "The wrong 10% was changed: the club's rule is still the old one." : inp.task === "big" && p.loyal ? "The club's 10% was changed, but the new rule is only about big orders." : "The line that decides this price wasn't changed.", inp.task === "loyal" && p.gift && inp.change.includes("m1") !== inp.change.includes("m2") ? "The rule is written twice, and only one copy was changed." : p.who === "Omar" && inp.task === "loyal" ? "That number was the big-order discount. Same value, different rule." : inp.task === "big" && p.loyal ? "A loyalty number was changed, but the new rule is about big orders." : "The number that decides this total wasn't changed."];
        add(R.run.map(t => at(L, t)), s, `${p.who} pays ${R.v}${ok ? "" : `, but should pay ${w}. That's ${by}`}. ${why[0]}`, `<code>${at(L, "def") && L[at(L, "def") - 1][1].slice(4).split("(")[0]}</code> returns ${R.v}${ok ? "" : ` instead of ${w}`}. ${why[1]}`, ask);
      });
      s.now = null; s.tags = []; s.phase = "end"; const bad = res.filter((v, i) => v !== want[i]).length, same = !n;
      const ask = has(inp, "once") ? { q: { e: "Both discounts started at 10%. Should they share one line at the top?", c: "Both constants started at 0.10. Should they become one constant?" }, opts: [{ e: "Yes, one line is always better", c: "Yes, no number should appear twice" }, { e: "No, they are two rules", c: "No, they are two rules" }], a: 1, why: { e: "One changed and the other had to stay. With one shared line, you couldn't do that.", c: "They had the same value by chance, but they change for different reasons. One shared constant would tie them together." } }
        : { q: { e: "At first, 10% stood on this sheet three times. Which of them should be joined into one?", c: "At first, 0.9 stood in this code three times. Which copies should become one constant?" }, opts: [{ e: "All three", c: "All three" }, { e: "The two for members", c: "The two for loyalty" }, { e: "None of them", c: "None of them" }], a: 1, why: { e: "The cake and the box follow the same club rule, so they always change together. Big orders have their own rule.", c: "Those two are one rule written twice, so they always change together. The big-order number is another rule with the same value." } };
      add(null, s, same ? `Every 10% is still a 10%, so every price is still the old one. ${tidied ? "That's how tidying should be. Now press the 10% that has to change." : "Press a 10% on the sheet to change it."}` : bad ? `${bad === 1 ? "One customer pays" : bad + " customers pay"} a wrong price. ${P > 1 ? "Try tidying first: put each rule in one place, then change it there." : messy ? "Tidy it so that the words say what each 10% is for." : "The words now say which 10% is which. Change only the right one."}` : `Every price is right. ${P > 1 ? "But the helper had to find two places, and leave a third alone." : messy ? "But without clear words, choosing the right 10% took some thinking." : "One rule, one place, and the words say what it is."}`,
        same ? `No number was changed, so all four totals are the old ones. ${tidied ? "Cleaning first and changing afterwards keeps two kinds of mistakes apart." : "Press a number to change it."}` : bad ? `${bad} of 4 totals ${bad === 1 ? "is" : "are"} wrong. ${P > 1 ? "Remove the second copy first, then make the change once." : messy ? `Names like <code>LOYALTY_DISCOUNT</code> would show which number to change.` : "Read the names again and change only the number the rule is about."}` : `All four totals are right. ${P > 1 ? "But two numbers had to change together, and a third with the same value had to stay." : messy ? "But the code doesn't say which number is which rule." : "The change was one number with a clear name."}`, ask);
      return { got: res, deep: D };
    },
    draw(s, { inp, code }) {
      const L = build(inp), want = PEOPLE.map(p => price(p, inp, right(inp)).v), old = PEOPLE.map(p => price(p, inp, []).v), sp = spots(inp), ch = k => inp.change.includes(k);
      const lbl = (k, v) => `${v}: ${ch(k) ? "change it back to 10%" : "change it to 20%"}`;
      return [
        code ? { t: "lines", k: "sheet", cap: `Numbers you can change (${sp.length})`, items: sp.map(k => { const n = at(L, k), v = L[n - 1][1]; return { k, v, sub: `line ${n}${ch(k) ? ", changed" : ""}`, tap: k, lbl: lbl(k, v), cls: s.tags.includes(k) || s.tags.includes({ big: "dobig", m: "dom" }[k]) ? "on" : ch(k) ? "seen" : "" }; }) }
          : { t: "lines", k: "sheet", prose: true, cap: `Press a 10% to change it. Most ifs at once: ${deep(L)}`, items: sheet(inp).map(([i, v, tags, spot], j) => ({ k: (spot || tags[0] || "x" + j) + (spot ? "s" : ""), v: "\u2003".repeat(i) + v, cls: tags.some(t => s.tags.includes(t)) ? "on" : spot && ch(spot) ? "seen" : "", ...(spot ? { tap: spot, lbl: lbl(spot, v), sub: ch(spot) ? "changed" : "press" } : {}) })) },
        { t: "table", half: true, cap: s.phase === "old" ? (code ? "Totals before the change" : "Prices today") : code ? "Totals after the change" : "Prices with the new rule", cols: [code ? "order" : "Customer", "should be", code ? "returned" : "pays"], rows: PEOPLE.map((p, i) => { const w = s.phase === "old" ? old[i] : want[i], v = s.phase === "old" ? old[i] : s.pay[i]; return { k: p.who, cells: [`${p.who}, ${code ? p.c : p.e}`, w, v === undefined ? "" : v === w ? `${v} ✓` : `${v} ✗`], cls: v !== undefined && v !== w ? "bad" : i === s.now ? "on" : s.phase !== "old" && v !== undefined ? "ok" : "" }; }) },
      ].concat(code ? [{ t: "vars", half: true, items: [["deepest nesting of ifs", deep(L)]] }] : []);
    },
    tap(k, s, inp) { inp.change = spots(inp).filter(x => x === k ? !inp.change.includes(x) : inp.change.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Don't tidy anything, and still get every price right for the new club rule", c: "Leave the code messy and still get all four totals right for loyal customers" }, ok: x => x.end && !x.inp.tidy.length && x.inp.task === "loyal" && x.inp.change.join() === "m1,m2", by: { inp: { task: "loyal", tidy: [], change: ["m1", "m2"] } } },
      { n: { e: "Get the new club rule right by changing only one line", c: "Get the loyalty change right by editing one number" }, ok: x => x.end && x.inp.task === "loyal" && x.inp.change.join() === "m", by: { inp: { task: "loyal", tidy: ["names", "once"], change: ["m"] } } },
      { n: { e: "Tidy until nobody has to keep more than one \"if\" in mind", c: "Get the deepest nesting of ifs down to 1" }, ok: x => x.end && x.result.deep === 1, by: { inp: { task: "loyal", tidy: ["once", "guard"], change: [] } } },
    ],
    think: ["Before you change something, <b>tidy it first</b> so that the change becomes easy. Do these as two separate steps.", "Ask: if this rule changes, how many places must I find? The best answer is one.", "Same number doesn't mean same rule. Join two things only if they will <b>always change together</b>.", "If a word needs a comment to explain it, look for a better word."],
    life: ["When a phone number changes, one shared contact list is quicker to correct than ten notes on ten doors.", "Medicine boxes say what is inside and when to take it, so nobody has to guess from the shape of the pills.", "A form that starts with \"No children? Go to question 9\" lets people skip early, like a guard clause."],
    map: [["The price sheet", "The function <code>order_total</code>"], ["\"C\" and \"G\" without an explanation", "Names like <code>f</code> and <code>t</code>"], ["A 10% that nobody explains", "A magic number: <code>0.9</code>"], ["Each rule once, at the top of the sheet", "Named constants like <code>LOYALTY_DISCOUNT</code>"], ["\"Nothing bought: it costs 0. Done.\"", "A guard clause (early return)"], ["Tidy, and all prices stay the same", "Refactoring"]],
    limit: "This sheet is so short that you can check it all by eye. Real programs have thousands of such rules, so people use search tools, and tests that check every price again after a change.",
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
    lever: { e: "Lever test", c: "test_subtotal", ke: "one part", kc: "unit", cost: 1, on: ["lever"] },
    pad: { e: "Dry pad test", c: "test_discount", ke: "one part", kc: "unit", cost: 1, on: ["pad"] },
    wet: { e: "Wet pad test", c: "test_exactly_100", ke: "one part", kc: "unit", cost: 1, on: ["pad"] },
    join: { e: "Brake test", c: "test_total", ke: "parts together", kc: "integration", cost: 5, on: ["join", "lever", "pad"] },
    ride: { e: "Test ride", c: "test_checkout", ke: "whole bike", kc: "end-to-end", cost: 30, on: ["ride", "join", "lever", "pad"] },
  };
  const ORDER = Object.keys(T);
  // the four parts, and what is wrong with each one when it is broken
  const P = {
    ride: { e: "Whole bike", c: "checkout", x: 180, y: 22, fe: "handlebar loose", fc: "÷ 100", se: "The handlebar is loose, but you only feel it when you ride", sc: "<code>checkout</code> divides by 100, because somebody mixed up cents and whole money", oe: "At the first corner the handlebar turns, and the wheel doesn't.", oc: "Every customer is charged a hundredth of the price." },
    join: { e: "Whole brake", c: "total", x: 180, y: 88, fe: "cable loose", fc: "discount twice", se: "The cable between lever and pad is loose. Both of them are fine", sc: "<code>total</code> takes the discount off twice. <code>subtotal</code> and <code>discount</code> are fine", oe: "They pull the lever and nothing happens: the cable is loose.", oc: "Every big order gets the discount twice, and the shop loses money." },
    lever: { e: "Lever", c: "subtotal", x: 62, y: 150, fe: "bent", fc: "+ not *", se: "The lever is bent and hardly moves", sc: "<code>subtotal</code> adds price and number, instead of multiplying", oe: "They pull the lever, and it hardly moves.", oc: "Every order comes out with a wrong total." },
    pad: { e: "Pad", c: "discount", x: 298, y: 150, fe: "slips when wet", fc: "> not >=", se: "The pad grips well when it's dry, but it slips when it's wet", sc: "<code>discount</code> has <code>&gt;</code> where <code>&gt;=</code> belongs, so an order of exactly 100 gets nothing off", oe: "It's fine for days. Then it rains, and the pad slips.", oc: "Most orders are right. A customer who spends exactly 100 gets no discount." },
  };
  const fails = (t, bug, look) => {   // the real program, with or without the bug, and the check that belongs to the test
    if (look === "run") return false;
    const sub = L => L.reduce((a, [p, n]) => a + (bug === "lever" ? p + n : p * n), 0), dis = a => (bug === "pad" ? a > 100 : a >= 100) ? a * .9 : a, tot = L => bug === "join" ? dis(dis(sub(L))) : dis(sub(L)), pay = L => bug === "ride" ? tot(L) / 100 : tot(L);
    return { lever: () => sub([[40, 2]]) !== 80, pad: () => dis(200) !== 180, wet: () => dis(100) !== 90, join: () => tot([[50, 4]]) !== 180, ride: () => pay([[50, 4]]) !== 180 }[t]();
  };
  // where to look first: parts that every failed check used, without those that passed a check of their own
  const suspects = (tests, red) => { if (!red.length) return []; const all = Object.keys(P).filter(p => red.every(t => T[t].on.includes(p))), ok = tests.filter(t => !red.includes(t)).flatMap(t => T[t].on), left = all.filter(p => !ok.includes(p)); return left.length ? left : all; };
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
  const list = (a, w = "and") => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + ` ${w} ` + a[a.length - 1], cd = x => `<code>${x}</code>`;
  PLAY({
    id: "swe.testing",
    name: { e: "Every check passed. Is the bike safe?", c: "Which tests catch which bug?" },
    story: { e: "A repair shop checks every bike before the customer gets it back. Break one part of the bike, choose the checks, and see if anybody notices in time.", c: "A small shop program and its tests. Put a bug into one function, choose which tests run, and see which ones turn red. The code changes with you." },
    start: { bug: "join", tests: ["lever", "pad", "wet"], look: "check" },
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
      add(null, s, `${F ? `${F.se}. Nobody in the shop knows that.` : "This bike has no fault, but nobody in the shop knows that."} ${n === 1 ? "One check is" : n + " checks are"} planned.`, `${F ? `${F.sc}. ` : "This program has no bug. "}${n === 1 ? "One test" : n + " tests"} will run.`);
      let asked = 0;
      tests.forEach((t, i) => {
        const x = T[t], red = fails(t, bug, look), hit = F && x.on.includes(bug), units = T[t].cost === 1;
        const why = red ? { e: `This check uses the part with the fault${units ? ", and nothing else" : ", together with others"}, so it goes wrong.`, c: `${F.c} runs inside this test, and the result is wrong.` }
          : !F ? { e: "There is nothing wrong, so a good check passes.", c: "The code is right, so the test is green." }
          : weak ? { e: "It only asks if the parts can be moved. Nobody looks at how well they work.", c: "Without an assert, a test only fails when the code crashes. A wrong number doesn't crash." }
          : hit ? { e: "The pad is dry in this check, and a dry pad grips well.", c: `This test uses 200, and 200 is far from the border. The bug only shows at exactly 100.` }
          : { e: `This check never uses the part with the fault. Its own part is fine.`, c: `This test never runs ${F.c}. What it does run is right.` };
        const ask = F && asked < 2 && (i === 1 || n === 1 || x.cost > 1) && (asked++, { q: { e: `Next check: ${x.e.toLowerCase()}. Will it notice the fault?`, c: `Next: ${x.c}. Will it be green or red?` }, opts: [{ e: "Yes, it fails", c: "Red: it fails" }, { e: "No, it passes", c: "Green: it passes" }], a: red ? 0 : 1, why });
        s.now = t; s.done.push(t); s.cost += x.cost; if (red) s.red.push(t);
        const small = { lever: ["It moves the way a lever should.", "40 times 2 is 80, as it should be."], pad: ["It grips. Nothing is wrong with the pad itself.", "200 minus 10% is 180, as it should be."], wet: ["It grips, even in the wet. Rain is easy to forget, so it has a check of its own.", "Exactly 100 counts as a big order. Bugs like borders, so test them."], join: ["The parts work together, not just on their own.", "The functions work together, not just on their own."], ride: ["Everything works together on the road.", "The whole way from the items to the bank works."] }[t];
        const e = red ? units ? `It fails. Only the ${P[x.on[0]].e.toLowerCase()} was tried, so the fault must be right there.` : `It fails, but it doesn't say why. ${t === "ride" ? "The fault could be anywhere on the bike." : "It could be the lever, the pad, or what joins them."}`
          : weak ? "It moves, so the check is ticked off. Nobody looked at how well it works." : hit ? { pad: "The pad was dry, and it grips. This check can't know about rain.", join: "The wheel stops, but the pad is dry here too.", ride: "A sunny ride, and all is well. Nobody thought of rain." }[t] : small[0];
        const c = red ? units ? `Red. A unit test runs one function, so the bug is in ${cd(P[x.on[0]].c)}.` : `Red, but ${t === "ride" ? "any of the four functions could be the reason" : `the reason could be in ${cd("subtotal")}, ${cd("discount")} or ${cd("total")}`}.`
          : weak ? "Green, but there is no <code>assert</code>. The code ran, and nobody looked at the result." : hit ? { pad: "Green: 200 is far above 100, so the bug doesn't show.", join: "Green: 4 times 50 is 200 again. Two functions ran, but not with the number that matters.", ride: "Green: the whole way was used, but again with 200. A big test isn't a thorough test." }[t] : `Green. ${small[1]}`;
        add(ran(L, t), s, e, c, ask || null);
      });
      const red = s.red, W = suspects(tests, red); s.now = null; s.look = W;
      if (red.length) {
        const one = W.length === 1, right = one ? 0 : 1;
        add(null, s, `${red.length === 1 ? "One check" : red.length + " checks"} failed, so the bike stays in the shop. ${one ? `${{ ride: "The brake passed, so look at the rest of the bike.", join: "Lever and pad passed on their own, so look at what joins them.", lever: "Look at the lever first.", pad: "Look at the pad first." }[W[0]]}` : `But there are ${W.length} places to search. Small checks would narrow it down.`}`,
          `${red.length === 1 ? "One red test stops" : red.length + " red tests stop"} the release. ${one ? `Everything points at ${cd(P[W[0]].c)}.` : `But ${W.length} functions are under suspicion. Unit tests would narrow it down.`}`,
          { q: { e: "Do these checks tell the shop where to look first?", c: "Do these tests point at one function?" }, opts: [{ e: "Yes, at one place", c: "Yes, at one function" }, { e: "No, at several", c: "No, at several" }], a: right, why: one ? { e: "Take every place the failed checks used. Cross out what passed on its own. One is left.", c: "Take what every red test ran, and cross out what a green test covers. One is left." } : { e: "Big checks use many parts. When one fails, each of those parts could be the reason.", c: "A big test runs many functions. When it's red, each of them could be the reason." } });
      } else {
        s.out = true;
        add(null, s, F ? `Every check passed, so the customer rides away. ${F.oe}` : "Every check passed, and this time that's true. The customer rides home safely.", F ? `All green, so it ships. ${F.oc}` : "All green, and the program really is right. It ships.",
          F ? { q: { e: "All checks passed. What do we know about this bike now?", c: "All tests are green. What do we know now?" }, opts: [{ e: "It's safe to ride", c: "The program has no bugs" }, { e: "Its parts can't break any more", c: "Every line is right" }, { e: weak ? "Only that its parts move" : "Only what was tried works", c: weak ? "Only that nothing crashed" : "Only what was tested works" }], a: 2, why: { e: "A check can only find what it tries and looks at. Everything else is a guess.", c: "Tests show that bugs are there, never that none are left. Ask what isn't checked." } } : null);
      }
      const can = F ? ORDER.filter(t => fails(t, bug, "check")) : [];
      const last = !F ? ["Now press a part of the bike to break it, and see if the checks notice.", "Press a function to put a bug in it, and see if the tests notice."]
        : weak ? ["A check has to look at the result. Change what each check asks, and run them again.", "All this code ran, so it would count as covered. Coverage shows what isn't tested, not that the tests are good."]
        : !red.length ? [`${can.length > 1 ? "These checks" : "Only this check"} would have noticed: ${list(can.map(t => T[t].e.toLowerCase()), "or")}. Press ${can.length > 1 ? "one" : "it"} to add it.`, `${can.length > 1 ? "These" : "Only this one"} would have caught it: ${list(can.map(t => cd(T[t].c)), "or")}. Press ${can.length > 1 ? "one" : "it"} to add it.`]
        : W.length > 1 ? [`Finding the fault now takes time. Add small checks and see how the search gets shorter.`, `Add unit tests, and see how the list of suspects gets shorter.`]
        : ["Caught in time, and you know where to look. Now break another part: do the same checks still notice?", "Caught before release, with one place to look. Now put the bug in another function: do these tests still notice?"];
      add(null, s, last[0], last[1]);
      return { red: red.map(t => T[t].c) };
    },
    draw(s, { inp, code }) {
      const v = x => code ? x.c : x.e, on = s.now ? T[s.now].on : [];
      return [
        { t: "graph", h: 184, mw: 430, cap: code ? "Who calls whom (press one to put a bug in it)" : "The bike (press a part to break it)", alt: code ? "Four functions" : "Parts of the bike", nodes: Object.keys(P).map(k => { const b = inp.bug === k; return { k, x: P[k].x, y: P[k].y, v: v(P[k]) + (s.look.includes(k) ? " ?" : ""), box: true, bw: 104, tap: "p" + k, lbl: `${v(P[k])}: ${b ? (code ? "fix the bug" : "repair it") : code ? "put a bug in it" : "break it"}`, sub: b ? (code ? P[k].fc : P[k].fe) : "", cls: on.includes(k) ? "on" : b ? "bad" : s.look.includes(k) ? "wait" : "" }; }),
          edges: [["ride", "join"], ["join", "lever"], ["join", "pad"]].map(([a, b]) => ({ a, b, dir: code, cls: on.includes(a) && on.includes(b) ? "on" : "" })) },
        { t: "lines", prose: !code, cap: code ? "Tests (press to use or leave out)" : "Checks (press to use or leave out)", items: ORDER.map(k => { const u = inp.tests.includes(k), d = s.done.includes(k), r = s.red.includes(k), x = T[k]; return { k, v: v(x), sub: `${code ? x.kc : x.ke}, ${d ? (r ? "failed" : "passed") : u ? (code ? "cost " + x.cost : x.cost + " min") : "left out"}`, tap: "t" + k, lbl: `${v(x)}: ${u ? "leave it out" : "use it"}`, cls: !u ? "dim" : k === s.now && !r ? "on" : r ? "bad" : d ? "ok" : "" }; }) },
        { t: "vars", items: [[code ? "cost so far" : "minutes spent", s.cost], [code ? "result" : "the bike", s.out ? (inp.bug === "none" ? (code ? "shipped, fine" : "gone, safe") : code ? "bug shipped" : "gone, unsafe") : s.red.length ? (code ? "red" : "stays here") : code ? "not shipped yet" : "in the shop", s.out && inp.bug !== "none" ? "bad" : ""]] },
      ];
    },
    tap(k, s, inp) { const x = k.slice(1); if (k[0] === "p") inp.bug = inp.bug === x ? "none" : x; else inp.tests = ORDER.filter(t => t === x ? !inp.tests.includes(t) : inp.tests.includes(t)); return { inp }; },
    goals: [
      { n: { e: "Catch the loose cable without the slow ride, and know where to look", c: "Catch the bug in total without test_checkout, with one suspect left" }, ok: x => x.end && x.inp.bug === "join" && x.s.red.length > 0 && !x.inp.tests.includes("ride") && x.s.look.length === 1, by: { inp: { bug: "join", tests: ["lever", "pad", "join"], look: "check" } } },
      { n: { e: "Find a fault that gets past all the checks except one small one", c: "Find a bug that only one unit test catches, while all five run" }, ok: x => x.end && x.inp.tests.length === 5 && x.s.red.length === 1 && T[x.s.red[0]].cost === 1, by: { inp: { bug: "pad", tests: ORDER.slice(), look: "check" } } },
      { n: { e: "Use all five checks and still hand over a broken bike", c: "Ship a bug although all five tests ran" }, ok: x => x.end && x.inp.tests.length === 5 && x.inp.bug !== "none" && x.s.out, by: { inp: { bug: "ride", tests: ORDER.slice(), look: "run" } } },
    ],
    think: ["For every check, ask: <b>what would have to break for this to fail?</b> If you find nothing, the check is worth nothing.", "Many small checks to say where, some for how parts fit together, a few for the whole way through.", "Test the edges on purpose: nothing, exactly the limit, rain. Normal cases rarely go wrong."],
    life: ["Cars get part tests, brake tests on rollers and test drives, because each finds other faults.", "Before a concert, musicians practise alone, then together, then do one full rehearsal on the stage.", "Many software teams run their small tests on every change, and slower ones before a release."],
    map: [["Testing the lever alone, or the pad alone", "A unit test"], ["The brake test: do lever and pad work together?", "An integration test"], ["The test ride", "An end-to-end test"], ["The wet pad test", "An edge case: exactly 100"], ["\"It moves, so it's fine\"", "A test without an <code>assert</code>"], ["Riding on a quiet street first", "<code>FakeBank</code>: a simple stand-in for the real bank"]],
    limit: "The costs 1, 5 and 30 are invented. They only show that bigger tests are slower. A real integration test uses a real database, and a real end-to-end test clicks through the whole shop.",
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
  // one joint is opened: water means that everything before it is fine
  function open(s, inp, add, mid, how) {
    const { bug } = inp, before = s.hi - s.lo, water = mid <= bug, lo0 = s.lo, hi0 = s.hi;
    if (mid <= s.lo || mid >= s.hi) {
      s.checks++; s.last = mid; s.seen[mid] = water; s.wasted++;
      return add(null, s, `Joint ${mid} is ${water ? "wet, and you knew that already" : "dry, and you knew that already"}. The check cost time and ruled out nothing. Open a joint between ${s.lo} and ${s.hi}.`, `This run tells you nothing new: the culprit is in ${cd(`records[${s.lo}:${s.hi}]`)}. Choose a ${cd("mid")} between ${s.lo} and ${s.hi}.`);
    }
    const a = mid - lo0, b = hi0 - mid; if (water) s.lo = mid; else s.hi = mid;
    s.checks++; s.last = mid; s.seen[mid] = water; const left = s.hi - s.lo, gone = before - left, found = left === 1;
    const kind = water ? "water" : "dry", ask = s.asked[kind] || before < 3 ? null : (s.asked[kind] = 1, { q: { e: water ? `Water runs out of joint ${mid}. Where is the blockage?` : `Joint ${mid} is dry. Where is the blockage?`, c: water ? `${cd(`crashes(records[${lo0}:${mid}])`)} is False. Where is the bad record?` : `${cd(`crashes(records[${lo0}:${mid}])`)} is True. Where is the bad record?` }, opts: [{ e: `Before joint ${mid}`, c: `Before position ${mid}` }, { e: `After joint ${mid}`, c: `At position ${mid} or later` }, { e: "Impossible to say", c: "Impossible to say" }], a: water ? 1 : 0, why: water ? { e: "The water got this far, so everything up to here is open.", c: "That part runs without an error, so its records are all fine." } : { e: "Water never arrived here, so it's stuck somewhere on the way.", c: "The crash happens with these records alone, so the culprit is one of them." } });
    const E = found ? `Found: only piece ${s.lo + 1} is left. ${water ? "Water goes in at its start and never comes out." : "Water reaches its start and never gets to its end."}` : `${gone === 1 ? "One piece is" : gone + " pieces are"} fine after this check, and ${left} are left. ${how === "line" ? (s.checks === 1 ? "Going in a line rules out just one each time." : `At this speed, the far end is still ${chk(left - 1)} away.`) : gone * 2 >= before - 1 && left * 2 >= before - 1 ? "About half is gone, whatever the joint had shown." : gone * 2 > before ? `A lucky one. If it had been ${water ? "dry" : "wet"}, ${water ? a : b} would be left.` : `The middle joint would have ruled out about half.`}`;
    const C = found ? `Found: ${cd(`records[${s.lo}]`)}. Its price is ${cd('"1,299.00"')}, and ${cd("float()")} can't read the comma.` : `${water ? `No crash, so ${cd(`lo = ${mid}`)}` : `Crash, so ${cd(`hi = ${mid}`)}`}. ${recs(left)} left. ${how === "line" ? (s.checks === 1 ? "One step at a time rules out one record at a time." : `At this speed, the last record is still ${chk(left - 1)} away.`) : gone * 2 >= before - 1 && left * 2 >= before - 1 ? "Either answer would have removed about half." : gone * 2 > before ? `Lucky: the other answer would have left ${water ? a : b}.` : "The middle would have ruled out about half."}`;
    const L = (how === "bisect" ? [14, 15, 16] : []).concat(water ? [9, 11] : [9, 10]);
    s.found = found; add(L, s, E, C, ask);
  }
  const pick = r => { const n = r() < .7 ? 16 : 32; return { n, first: Math.floor(r() * 4), bug: Math.floor(r() * n) }; };
  PLAY({
    id: "swe.debug",
    name: { e: "No water at the end. Which piece is blocked?", c: "Find the bad record by halving" },
    story: { e: "A long garden hose is made of many short pieces. The tap is open, but nothing comes out at the end. You can open any joint to see if water gets that far, but every check takes time.", c: "An import job crashes with <code>ValueError</code>: one record has a price like \"1,299.00\". Run the job on a part of the records to learn which side the bad one is on." },
    start: { n: 16, bug: 10, first: 3 },
    inputs: [
      { k: "n", n: { e: "Pieces of hose", c: "Records" }, t: "pick", num: true, opts: [[8, "8"], [16, "16"], [32, "32"]] },
      { k: "first", n: { e: "Joints Ola tries in a line", c: "First checks, one by one" }, t: "range", min: 0, max: 6 },
    ],
    fix(n) { n.bug = Math.min(n.bug, n.n - 1); return n; },
    tries: [
      { n: { e: "Blocked near the tap", c: "Culprit near the start" }, inp: { n: 16, bug: 1, first: 3 } },
      { n: { e: "Twice as long", c: "Twice as many" }, inp: { n: 32, bug: 22, first: 0 } },
    ],
    random: r => pick(r),
    hint: { e: "Press a joint to open it. Random gives you another hose, blocked at a new place.", c: "Press a position to use it as <code>mid</code>. Random hides the bad record somewhere else." },
    code: SRC,
    run(inp, add) {
      const { n, first } = inp, s = { lo: 0, hi: n, checks: 0, last: null, seen: {}, wasted: 0, asked: {}, found: false, fixed: 0 };
      add(null, s, `The tap is open, and the end is dry. So the fault is real, and it's in one of ${n} pieces.`, `The crash comes back every time with these ${n} records. That's the first thing to make sure of: now you can test ideas.`);
      if (first) add(null, s, "Ola starts at the tap and opens one joint after the other. That works, but how long can it take?", `The first idea: test one record after the other, with ${cd("mid = lo + 1")}. It works, but how long can it take?`);
      for (let k = 0; k < first && !s.found; k++) open(s, inp, add, s.lo + 1, "line");
      if (s.found) add(null, s, `Ola was lucky: the blocked piece was close to the tap. At the far end, this way would have taken ${chk(n - 1)}.`, `Lucky: the culprit was near the start. At the far end, going one by one would take ${chk(n - 1)}.`);
      else {
        const left = s.hi - s.lo, m = Math.floor((s.lo + s.hi) / 2), o = [String(s.lo + 1), String(m), String(s.hi - 1)];
        add(null, s, `${pcs(left)} left. With the middle joint each time, ${chk(most(left))} ${most(left) === 1 ? "is" : "are"} always enough. Your turn: press a joint.`, `${recs(left)} left, and halving needs ${chk(most(left))} at most. Your turn: press a position to use it as ${cd("mid")}.`,
          left > 4 ? { q: { e: `The blocked piece is somewhere between joint ${s.lo} and joint ${s.hi}. Which joint should you open next?`, c: `The culprit is in ${cd(`records[${s.lo}:${s.hi}]`)}. Which ${cd("mid")} is the best next check?` }, opts: o, a: 1, why: { e: "In the middle, both answers help: wet or dry, about half of the pieces are ruled out.", c: "In the middle, both answers rule out about half. At the edge, one answer rules out almost nothing." } } : null);
      }
      return null;
    },
    acts: s => [
      { k: "mid", n: { e: "Middle joint", c: "Check middle" }, ic: "target", off: s.found },
      { k: "next", n: { e: "Next joint", c: "Check lo + 1" }, ic: "fwd", off: s.found },
      { k: "rest", n: { e: "Halve to end", c: "Run bisect" }, ic: "skip", off: s.found },
      { k: "fix", n: { e: "Repair it", c: "Fix and test" }, ic: "tool", off: !s.found || s.fixed > 0 },
    ],
    act(s, key, add, inp) {
      if (key[0] === "j" && s.found) return add(null, s, `You already know the answer: piece ${s.lo + 1}. ${s.fixed ? "Press Random to look for a new blockage." : "Press the repair button next."}`, `The culprit is already known: ${cd(`records[${s.lo}]`)}. ${s.fixed ? "Press Random for a new one." : "Fix it next."}`);
      if (key[0] === "j") return open(s, inp, add, +key.slice(1), "you");
      if (key === "mid") return open(s, inp, add, Math.floor((s.lo + s.hi) / 2), "you");
      if (key === "next") return open(s, inp, add, s.lo + 1, "line");
      if (key === "rest") {
        const left = s.hi - s.lo, c = s.checks; while (!s.found) open(s, inp, add, Math.floor((s.lo + s.hi) / 2), "bisect");
        return add([14, 17], s, `${chk(s.checks - c)} for ${left} pieces. A hose twice as long would need only one more, because the first check cuts it in half.`, `${cd("bisect")} returns ${s.lo} after ${chk(s.checks - c)} for ${left} records. Twice as many records need only one more.`);
      }
      s.fixed = 1;
      add(null, s, `A heavy flowerpot stands on piece ${s.lo + 1}. They move the pot and change nothing else, so they'll know what helped.`, `The parser now removes the comma before ${cd("float()")}. That's one change, at the cause.`,
        { q: { e: "A heavy flowerpot stands on the blocked piece. What is a real repair?", c: "The price \"1,299.00\" crashes the job. What is a real fix?" }, opts: [{ e: "Open the tap further", c: "Catch the error and skip the record" }, { e: "Water by hand from now on", c: "Delete this one record" }, { e: "Move the pot off the hose", c: "Teach the parser to read the comma" }], a: 2, why: { e: "The others work around the trouble. The pot would still be standing on the hose.", c: "The others only hide the symptom. The next price with a comma would be lost, or crash again." } });
      s.fixed = 2;
      add(null, s, "Water comes out at the end. They agree to look for pots on the hose before they open the tap, so this can't surprise them twice.", `The whole job runs. A new test with ${cd('"1,299.00"')} stays in the project: if the bug ever comes back, that test fails. This is a <b>regression test</b>.`);
    },
    draw(s, { inp, code }) {
      const n = inp.n, pos = i => { const r = Math.floor(i / COLS), c = i % COLS; return [24 + 52 * (r % 2 ? COLS - 1 - c : c), 22 + 48 * r]; }, left = s.hi - s.lo, done = left === 1;
      return [
        { t: "graph", h: 22 + 48 * Math.floor(n / COLS) + 22, mw: 470, cap: code ? "Positions 0 to " + n + ": press one to use it as mid" : "The hose: press a joint to open it", alt: code ? "The records in a row" : "The hose with its joints",
          nodes: Array.from({ length: n + 1 }, (_, i) => { const [x, y] = pos(i), edge = i === 0 || i === n, S = s.seen[i]; return { k: "j" + i, x, y, r: 17, v: code ? i : i === 0 ? "tap" : i === n ? "end" : i, ...(edge ? {} : { tap: "j" + i, lbl: code ? `Use ${i} as mid` : `Open joint ${i}` + (S === undefined ? "" : S ? ", it was wet" : ", it was dry") }), cls: i === n && s.fixed === 2 ? "ok" : S === true ? "ok" : S === false ? "bad" : edge ? "" : i > s.lo && i < s.hi ? "" : "dim" }; }),
          edges: Array.from({ length: n }, (_, i) => ({ k: "p" + i, a: "j" + i, b: "j" + (i + 1), cls: s.fixed === 2 ? "seen" : i >= s.lo && i < s.hi ? "on" : "dim" })) },
        { t: "vars", items: code ? [["lo", s.lo], ["hi", s.hi], ["records left", left, done ? "ok" : ""], ["checks", s.checks]] : [["could be blocked", left, done ? "ok" : ""], ["checks", s.checks]] },
        { t: "lines", prose: !code, items: [{ k: "note", v: s.fixed === 2 ? (code ? "The job runs, and a test guards the fix." : "The water runs again.") : s.fixed ? (code ? "One change at the cause. Now run it all again." : "The pot is gone. Now open the tap again.") : done ? (code ? `Culprit: records[${s.lo}], price "1,299.00"` : `Blocked: piece ${s.lo + 1}, between ${s.lo || "the tap"} and ${s.hi === n ? "the end" : s.hi}`) : code ? "Thick lines: records that could still be the bad one." : "Thick lines: pieces that could still be blocked. Check mark: wet. Cross: dry." }] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Find the blocked piece in 16 with 4 checks of your own, after Ola's 3", c: "16 records, 3 checks in a line: find the culprit with 4 more or fewer" }, ok: x => x.end && x.inp.n === 16 && x.inp.first === 3 && x.acts.length > 0 && x.s.hi - x.s.lo === 1 && x.s.checks <= 7 && x.s.checks > 3, by: { inp: { n: 16, bug: 10, first: 3 }, acts: ["j9", "j12", "j10", "j11"] } },
      { n: { e: "Find it in 32 pieces with 5 checks or fewer, without Ola", c: "Find the culprit in 32 records with 5 checks or fewer" }, ok: x => x.end && x.inp.n === 32 && x.s.hi - x.s.lo === 1 && x.s.checks <= 5 && x.inp.first === 0, by: { inp: { n: 32, bug: 22, first: 0 }, acts: ["rest"] } },
      { n: { e: "Repair the hose, and make sure the water really runs", c: "Fix the cause and add a regression test" }, ok: x => x.end && x.s.fixed === 2, by: { inp: { n: 16, bug: 10, first: 3 }, acts: ["rest", "fix"] } },
    ],
    think: ["First make sure you can see the fault <b>every time</b>. Then you can test ideas.", "Choose the check where <b>both answers teach you a lot</b>. That's usually the one in the middle.", "Change one thing at a time, or you won't know what helped.", "Ask why it broke, and leave something behind that notices if it comes back."],
    life: ["<code>git bisect</code> halves the history of a project to find the change that broke it.", "One bulb takes down an old string of lights: a test in the middle shows which half has the fault.", "If you feel ill after certain meals, a doctor may ask you to leave some out and bring them back one at a time."],
    map: [["The hose with its pieces", "<code>records</code>"], ["The pieces that could be blocked", "<code>records[lo:hi]</code>"], ["Opening a joint", "<code>crashes(records[lo:mid])</code>"], ["Dry: it's before this joint", "<code>hi = mid</code>"], ["Water: it's after this joint", "<code>lo = mid</code>"], ["Moving the flowerpot", "Fixing the cause, not the symptom"], ["Looking for pots every time", "A regression test"]],
    limit: "This works because exactly one piece is blocked, and it's blocked all the time. With several faults, or one that comes and goes, one check can point you to the wrong half. Read the error message first: it often says where to begin.",
    pre: `def process(batch):
    return sum(float(r["price"]) for r in batch)
def session(n, bug, first, acts):
    records = [{"price": "1,299.00" if i == bug else str(i * 1.5)} for i in range(n)]
    lo, hi = 0, n
    for a in ["next"] * first + acts:
        if a == "fix" or hi - lo == 1: continue
        if a == "rest":
            lo = bisect(records, lo, hi); hi = lo + 1; continue
        mid = lo + 1 if a == "next" else (lo + hi) // 2 if a == "mid" else int(a[1:])
        if lo < mid < hi: lo, hi = narrow(records, lo, hi, mid)
    return [lo, hi]`,
    py: (inp, acts) => `session(${inp.n}, ${inp.bug}, ${inp.first}, ${JSON.stringify(acts)})`,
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
  PLAY({
    id: "swe.agile",
    name: { e: "Two people, six costumes: begin them all?", c: "A Kanban board with a WIP limit" },
    story: { e: "Nia and Tom sew six costumes for a school play. Each one is three days of work for one person. If they begin many at once, everything is moving. But when is something ready to try on?", c: "Two developers build six stories for a booking app, three days each. The <b>WIP limit</b> says how many may be in progress at once. The first finished one goes to real users." },
    second: ["At work", "blocks"],
    start: { limit: 6, blocked: [], advice: "yes" },
    inputs: [
      { k: "limit", n: { e: "Begun at once, at most", c: "WIP limit" }, t: "range", min: 1, max: 6 },
      { k: "advice", n: { e: "First one tried on", c: "Feedback on the first story" }, t: "pick", opts: [["yes", { e: "Needs a change", c: "Something changes" }], ["no", { e: "All is well", c: "No changes" }]] },
    ],
    tries: [
      { n: { e: "Two at a time", c: "Limit of 2" }, inp: { limit: 2, blocked: [], advice: "yes" } },
      { n: { e: "Only one at a time", c: "Limit of 1" }, inp: { limit: 1, blocked: [], advice: "yes" } },
      { n: { e: "A zip is missing", c: "One story is blocked" }, inp: { limit: 2, blocked: [2], advice: "yes" } },
    ],
    random: r => ({ limit: 1 + Math.floor(r() * 6), blocked: N.map((_, i) => i).filter(() => r() < .2), advice: r() < .75 ? "yes" : "no" }),
    hint: { e: "Press a costume to make it wait 3 days for a zip after its first day of work. Press again to undo that. Then try another limit.", c: "Press a story to block it for 3 days after its first day: another team has to answer. Press again to undo that. Then try another limit." },
    run(inp, add) {
      const X = plan(inp), { limit, advice } = inp, s = { day: 0, cards: N.map(() => ({ need: SIZE, did: 0, a: 0, b: 0, extra: 0 })), now: [], held: [], hit: [], end: false, first: 0 };
      add(null, s, `The rule today: ${limit === 6 ? "begin as many as you like" : `no more than ${limit === 1 ? "one costume" : limit + " costumes"} begun at a time`}. A person who may begin a new one does so. Otherwise they go on with an old one.`, `WIP limit: ${limit}. ${limit === 6 ? "With six stories, that's no limit at all. " : ""}A developer pulls a new story whenever the limit allows it, and otherwise goes on with the oldest one.`);
      let idleSaid = 0, startSaid = 0;
      X.log.forEach((L, k) => {
        const was = s.cards, begun = was.filter(c => c.a && !c.b).length, left = L.cards.filter(c => !c.a).length, open = L.cards.filter(c => c.a && !c.b).length, f = L.firstOne !== undefined, idle = L.idle.map(p => WHO[p]);
        let e, c, ask = null;
        const heldE = L.held.length ? ` ${names(L.held)} ${L.held.length > 1 ? "wait" : "waits"} for a zip.` : "", heldC = L.held.length ? ` ${names(L.held, 1)} ${L.held.length > 1 ? "are" : "is"} blocked.` : "";
        if (f) {
          const n = L.hit.length, F = L.firstOne;
          e = advice === "no" ? `${names(L.fin)} ${L.fin.length > 1 ? "are ready and fit" : "is ready and fits"} well. ${open ? `Until now, nobody could know that, and ${open === 1 ? "one more was" : open + " more were"} already begun.` : "The next one can use the same pattern."}` : `${nm(F)} is tried on. It looks good, but on stage it's clear that all the others need brighter colours. ${n ? `${n === 1 ? "The one already begun takes" : `The ${n} already begun take`} a day longer.` : "None of them is begun, so they'll be bright from the start."}`;
          c = advice === "no" ? `${names(L.fin, 1)} ${L.fin.length > 1 ? "are in use and work" : "is in use and works"}. That's the first real feedback${open ? `, with ${open} more already in progress` : ""}.` : `${nm(F, 1)} goes live. Its users say that all the other screens need the weekday next to each date. ${n ? `${n === 1 ? "One story in progress needs" : n + " stories in progress need"} a day of rework.` : "Nothing is in progress, so no work is lost."} The rest will be built right.`;
          if (advice === "yes") { const o = [...new Set([0, 1, n, 5])].sort((a, b) => a - b).slice(0, 4); ask = { q: { e: `${nm(F)} is tried on. On stage it turns out that all the other costumes need brighter colours. How many of them take extra work?`, c: `${nm(F, 1)} is live, and its users want a change to all the other stories. How many of them need rework?` }, opts: o.map(v => ({ e: v === 0 ? "None" : String(v), c: v === 0 ? "None" : String(v) })), a: o.indexOf(n), why: n ? { e: "Only costumes that are already begun must be changed. The ones not begun will be made right the first time.", c: "Only stories already in progress need rework. The ones still in To do are just an idea on a card." } : { e: "None of the others is begun, so there is nothing to change.", c: "None of the others is in progress, so there is nothing to redo." } }; }
        } else if (L.fin.length) {
          e = `${names(L.fin)} ${L.fin.length > 1 ? "are" : "is"} ready. ${left && limit < 6 ? "That makes room for a new one tomorrow." : left ? "New ones can begin at any time." : open ? `Nothing new is left to begin, only ${open === 1 ? "one costume" : open + " costumes"} to finish.` : "That was the last work."}${heldE}`;
          c = `${names(L.fin, 1)} ${L.fin.length > 1 ? "are" : "is"} done. ${left && limit < 6 ? "That frees a place, so a new story can be pulled." : left ? "New stories can still be pulled." : open ? `To do is empty, with ${open === 1 ? "one story" : open + " stories"} left to finish.` : "The board is empty."}${heldC}`;
        } else if (idle.length) {
          const full = left && open >= limit, lone = open === 1 && !L.held.length;
          e = `${and(idle)} can't sew today: ${full ? `the limit is reached, and ${L.held.length ? `${names(L.held)} ${L.held.length > 1 ? "wait" : "waits"} for a zip` : "the only open costume is taken"}` : L.held.length ? `${names(L.held)} still ${L.held.length > 1 ? "wait" : "waits"} for a zip` : "the last costume is taken"}. ${!full ? "Work can't always be split." : idleSaid++ ? `Another lost day for ${and(idle)}.` : L.held.length ? "Good time to find that zip. Or is the limit too low?" : "One place for two people is too low a limit."}`;
          c = `${and(idle)} ${idle.length > 1 ? "have" : "has"} no story to work on.${heldC} ${!full ? "Nothing is left to pull." : idleSaid > 1 ? (lone ? "Still one place for two people." : `Another lost day for ${and(idle)}.`) : lone ? "A limit below the number of people leaves someone without work." : "The limit makes the trouble visible: clear the block, or ask if the limit is too low."}`;
        } else if (L.start.length) {
          const both = L.start.map(q => q[1]);
          e = startSaid++ ? `${names(both)} ${both.length > 1 ? "are" : "is"} begun too, so ${open} now lie half made. ${open > 2 ? L.go.length ? `Meanwhile, ${names(L.go.map(q => q[1]))} ${L.go.length > 1 ? "get" : "gets"} another day of work.` : "Everyone is busy, but nothing is near ready." : "Each has someone working on it."}` : `Nia and Tom both begin a costume. ${limit === 1 ? "" : limit > 2 ? "Tomorrow they may begin more, because the rule allows it." : "Now the limit is reached, so tomorrow they go on with these two."}`;
          if (limit === 1) e = `Nia begins ${nm(both[0])}.${heldE}`;
          c = startSaid > 1 ? `${names(both, 1)} ${both.length > 1 ? "are" : "is"} pulled, so ${open} are in progress. ${open > 2 ? "Two people can't work on more than two at once: the others wait." : "One for each developer."}` : limit === 1 ? `${nm(both[0], 1)} is pulled. The limit is reached.` : `Two stories are pulled. ${limit > 2 ? "The limit still allows more." : "The limit is reached: from now on, finish before you start."}`;
          if (heldE && limit > 1) { e = `${names(both)} ${both.length > 1 ? "are" : "is"} begun.${heldE} The limit left room, so nobody has to stop.`; c = `${names(both, 1)} ${both.length > 1 ? "are" : "is"} pulled.${heldC} The limit left room, so work goes on.`; }
          if (k === 1 && limit > 3) ask = { q: { e: "Both have worked for one day, and two costumes are begun. What happens on day 2?", c: "Two stories are in progress, and the limit still has room. What happens on day 2?" }, opts: [{ e: "They go on with the same two", c: "Both go on with their story" }, { e: "They begin two more", c: "Two more are pulled" }, { e: "They finish one together", c: "They finish one together" }], a: 1, why: { e: "The rule lets them begin new ones, and new things look like progress. The first two have to lie there.", c: "Nothing stops them, and starting feels like progress. So the first two stories wait." } };
        } else {
          const G = L.go.map(q => q[1]);
          e = `${names(G)} ${G.length > 1 ? "get" : "gets"} closer to being ready.${heldE} ${open > 2 ? `${open - G.length} begun ${open - G.length === 1 ? "costume lies" : "costumes lie"} there without anyone sewing.` : "Nothing begun is left lying about."}`;
          c = `Work on ${names(G, 1)}.${heldC} ${open > 2 ? `${open - G.length} more in progress ${open - G.length === 1 ? "waits" : "wait"}, and waiting counts as part of their cycle time.` : "Every story in progress has someone on it."}`;
        }
        if (heldE && !idle.length && !f && !L.fin.length && !L.start.length && open <= 2) { e = e.replace(" Nothing begun is left lying about.", ""); c = c.replace(" Every story in progress has someone on it.", ""); }
        Object.assign(s, { day: L.day, cards: L.cards, now: L.start.concat(L.go).map(q => q[1]), held: L.held, hit: L.hit }); if (f) s.first = L.day;
        add(null, s, e.trim(), c.trim(), ask);
      });
      const A = avg(X), more = X.log.reduce((n, L) => n + L.hit.length, 0), lazy = X.log.reduce((n, L) => n + L.idle.length, 0); Object.assign(s, { now: [], held: [], hit: [], end: true });
      const o = [{ e: "Less work for each costume", c: "Each story had less work in it" }, { e: "Less time lying half made", c: "Less waiting between start and done" }, { e: "Faster sewing", c: "Developers worked faster" }];
      add(null, s, limit > 2 && !inp.blocked.length ? `The first costume was ready on day ${X.first}, the last on day ${X.last}. Now lower the limit and compare: same people, same costumes.` : limit === 1 ? `With room for only one costume, ${lazy} working days were lost. Try 2.` : inp.blocked.length ? `The first was ready on day ${X.first}, the last on day ${X.last}, and ${!lazy ? "no working day was" : lazy === 1 ? "1 working day was" : lazy + " working days were"} lost. Try one more or one less: a waiting costume takes up a place.` : `The first was ready on day ${X.first}, the last on day ${X.last}. A small limit brings the first try-on early, while changes are still cheap.`,
        `First story live on day ${X.first}, all done on day ${X.last}. Average cycle time: ${days(A)}${more ? `, with ${days(more)} of rework` : ""}. ${inp.blocked.length ? "A blocked story takes up a place, so try other limits." : limit > 2 ? "Lower the limit and compare." : limit === 1 ? "Too low: one developer had nothing to pull." : more ? "Early feedback kept the rework small." : "Little waits, so each story is done soon after it starts."}`,
        limit === 1 || inp.blocked.length ? null : { q: { e: "With two at a time instead of six, a costume takes fewer days from first stitch to ready. Why?", c: "A lower WIP limit usually shortens the cycle time. Why?" }, opts: o, a: 1, why: { e: "The sewing itself is the same. What goes away is the time when nobody touches it.", c: "The work stays the same. What shrinks is the time a started story waits for someone." } });
      return { first: X.first, last: X.last, sum: X.sum };
    },
    draw(s, { inp, code }) {
      const v = i => nm(i, code), X = [60, 180, 300], head = [code ? "To do" : "Not begun", `${code ? "Doing" : "Begun"} ${s.cards.filter(c => c.a && !c.b).length} of ${inp.limit}`, code ? "Done" : "Ready"];
      const card = (c, i) => { const z = inp.blocked.includes(i), h = s.held.includes(i), no = code ? ", held" : ", no zip"; return { k: "card" + i, x: X[c.b ? 2 : c.a ? 1 : 0], y: 54 + 38 * i, box: true, bw: 112, v: v(i) + (c.b ? "" : h || z && !c.a ? no : c.a ? ` ${c.did}/${c.need}` : ""), tap: "c" + i, lbl: `${v(i)}, ${c.b ? "ready" : c.a ? `${c.did} of ${c.need} days` : "not begun"}. Press: ${z ? (code ? "no block" : "zip is there") : code ? "block it for 3 days" : "zip is missing for 3 days"}`, cls: s.hit.includes(i) || h ? "bad" : c.b ? "ok" : s.now.includes(i) ? "on" : z && !c.a ? "wait" : "" }; };
      const D = s.cards.filter(c => c.b), max = Math.max(12, plan(inp).last), mean = D.length ? Math.round(D.reduce((a, c) => a + c.b - c.a + 1, 0) / D.length * 10) / 10 : "?";
      return [
        { t: "graph", h: 266, mw: 500, cap: code ? "The board (press a story to block it)" : "The wall (press a costume: its zip is missing)", alt: code ? "Kanban board with three columns" : "A wall with three columns", nodes: head.map((h, i) => ({ k: "h" + i, x: X[i], y: 17, box: true, bw: 112, v: h, cls: "seen" })).concat(s.cards.map(card)), edges: [] },
        { t: "time", cap: code ? "From start to done, in days" : "From first stitch to ready, in days", max, tick: max > 20 ? 5 : 2, rh: 21, left: 70, mw: 500, now: s.day, lanes: s.cards.map((c, i) => ({ n: v(i), bars: c.a ? [{ a: c.a - 1, b: c.b || s.day, cls: c.b ? "seen" : "on", v: c.b ? days(c.b - c.a + 1) : "" }] : [] })) },
        { t: "vars", items: [[code ? "first one live" : "first ready", s.first ? "day " + s.first : "?"], [code ? "avg. cycle time" : "days for each", mean]] },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.blocked = N.map((_, j) => j).filter(j => j === i ? !inp.blocked.includes(j) : inp.blocked.includes(j)); return { inp }; },
    goals: [
      { n: { e: "No zip is missing: all ready by day 10, and no more than 3.5 days for each on average", c: "No blocks: all done by day 10, average cycle time 3.5 days or less" }, ok: x => x.end && !x.inp.blocked.length && x.inp.advice === "yes" && x.result.last <= 10 && x.result.sum <= 21, by: { inp: { limit: 2, blocked: [], advice: "yes" } } },
      { n: { e: "Queen's zip is missing: still have everything ready by day 10", c: "Moving is blocked: still have everything done by day 10" }, ok: x => x.end && x.inp.blocked.join() === "2" && x.inp.advice === "yes" && x.result.last <= 10, by: { inp: { limit: 3, blocked: [2], advice: "yes" } } },
    ],
    think: ["When everything is started and nothing is done, <b>stop starting and start finishing</b>.", "Ask what the smallest thing is that someone can really use. Finish that first and learn from it.", "Too low a limit leaves people without work, too high a limit hides the waiting. Begin near the number of people and adjust."],
    life: ["Kanban cards come from car factories in Japan, where they kept parts from piling up between machines.", "A cook who tastes the first pancake can still change the batter for all the others.", "Finishing one homework task before the next one means that at least something is ready by the evening."],
    map: [["A costume", "A user story"], ["The wall with three columns", "The Kanban board"], ["Begun at the same time, at most", "The WIP limit"], ["Days from first stitch to ready", "Cycle time"], ["Trying on the first costume", "Feedback from real users"], ["The missing zip", "A blocked story"]],
    limit: "This is a small model. Real stories differ in size, people help each other, and switching between tasks costs extra time, which isn't counted here. Scrum limits work in another way: a team picks a small amount for each sprint.",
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
