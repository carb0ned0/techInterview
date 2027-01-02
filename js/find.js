// One search for everything: lessons, problems, designs, topics, pages, settings and actions, and the place that opens the apps. app.js fetches this file when the
// search is asked for the first time (the field in the top bar, Ctrl+K or ⌘K, "/"), so a first visit doesn't pay for it.
// How it finds: every title is split into words, and each different word is kept once. What you type is compared with these few thousand
// words, not with every title, and an item takes the best mark among its words. So an answer takes a millisecond or two.
// Before you type it shows a start view: the next lesson, a grid of apps and pages (APPS), a few actions, and where you were last.
// The reader arranges it with Edit, or in Settings → Search. Saved as settings: spot (the grid's keys in order, "" is the default),
// sp_* (the groups of the start view), sk_* (the kinds that are found), spLast (pages visited last), spAns (quick answers).
//   FIND.open("hea")   opens it, with these words in its field or empty. FIND.open("", true) opens it to be arranged
//   FIND.find("bfs")   the answer itself: { groups: [[kind, items, how many in all]], n, close: true if no title has all the words }
const FIND = (() => {
  // ---------- the apps ----------
  // What can stand in the grid. A new app is one new line here, and the grid, the search and Edit know it:
  //   [key, name on its tile, icon, what opens: a page's address or a function, its full name, other words that lead to it]
  // The first 12 are the default grid. What comes after them, and every other page of the menu, can be added with Edit.
  // A page of the menu (VIEWS) has its full name and words already.
  const APPS = [
    ["home", "Today", "home", "home"],
    ["course", "Course", "course", "course"],
    ["arena", "Practice", "arena", "arena"],
    ["editor", "Editor", "keys", () => { location.hash = "solve-" + lastProblem().id; }, "Code editor: open your last problem", "resume continue python write run ide"],
    ["drill", "Drill", "drill", "drill"],
    ["mock", "Mock", "mock", "mock"],
    ["coach", "AI coach", "coach", "coach"],
    ["tracker", "Tracker", "tracker", "tracker"],
    ["atlas", "Tech map", "atlas", "atlas"],
    ["cheat", "Cheat sheet", "cheat", "cheat"],
    ["random", "Random", "dice", () => random(), "A random problem you haven't solved", "surprise unsolved exercise"],
    ["settings", "Settings", "set", () => OPEN_SETTINGS(), "Open settings", "preferences options"],
    ["path", "Your path", "write", () => editPath(), "Edit your path", "choose chapters order plan personal customise goal"],
  ], FIRST = 12;
  // the groups: name, how many rows, and a head start for what a learner most likely wants
  const GROUPS = { lesson: ["Lessons", 6, 2.5], problem: ["Problems", 6, 0], design: ["Designs", 3, .8], topic: ["Topics", 3, 0], page: ["Pages", 4, 1.2], act: ["Actions", 4, 4], part: ["On this page", 3, .6], set: ["Settings", 3, .2] };
  // words that help if a title has them, but nobody means them
  const SMALL = new Set("a about an and are at be best by do does explain for from how i if in is it learn me my no not of on or so solve the to us vs we what when why with you your".split(" "));
  // what people type → what the titles say
  const SHORT = { dp: "dynamicprogramming", ll: "linkedlist", bst: "binarysearchtree", uf: "unionfind", dsu: "unionfind", pq: "priorityqueue", hld: "systemdesign", lld: "lowleveldesign", k8s: "kubernetes", js: "javascript", ts: "typescript", db: "database", ml: "machinelearning", nn: "neuralnetwork", os: "operatingsystem", cv: "resume", tc: "timecomplexity" };
  const PAGEWORDS = { course: "outline syllabus chapters contents", home: "dashboard start", arena: "all problems exercises list filter", drill: "flashcards cards review repeat", tracker: "progress statistics streak finished", coach: "chat ask help", mock: "simulation rehearse exam timer", atlas: "areas skills", cheat: "big o complexity summary", res: "links books videos channels", trends: "news", behav: "stories star tell me about", designs: "low level design" };
  const SETWORDS = { theme: "dark mode light night colours", accent: "color", icons: "color coloured colored monochrome icon strength intensity", icoStr: "icons color intensity slider", ts: "font letters bigger zoom", edTheme: "dark mode light", anim: "motion", date: "countdown", full: "focus mode zen reading distraction free fullscreen only the text", fshow: "focus mode fullscreen hide bars" };
  // é is e and ² is 2. One letter stays one letter, so a place in the folded text is the same place in the title.
  const fold = s => s.toLowerCase().replace(/[^\x00-\x7f]/g, c => c.normalize("NFKD")[0]), WORD = /[a-z0-9+#]+/g;
  const split = s => fold(s).match(WORD) || [], plain = s => /[<&]/.test(s) ? s.replace(/<[^>]*>/g, "").replace(/&(gt|lt|amp);/g, (m, k) => ({ gt: ">", lt: "<", amp: "&" })[k]).trim() : s;

  let ITEMS = null, FIXED = 0, TILES = null, DEFS = null, LAST = "", AT = new Map(), WAT = null; const WORDS = [], STEMS = [], NEAR = new Map(), SAME = new Map();
  const add = (k, to, t, x) => { const it = Object.assign({ k, to, t, also: "" }, x); ITEMS.push(it); if (to) AT.set(to, it); };
  function items() {
    if (ITEMS) return; ITEMS = [];
    for (const ch of courseChapters()) add("lesson", "ch-" + ch.at, ch.ch.n, { no: "" + ch.no, ch });
    for (const l of courseLessons()) add("lesson", "c-" + l.c.id, l.c.n, { no: l.num, l });
    for (const p of sortedPB) add("problem", "solve-" + p.id, p.t, { p });
    for (const d of DES) add("design", "d-" + d.id, d.t, { also: "lld low level design" });
    for (const t of TOPICS) add("topic", "t-" + t.id, t.n, { tp: t, also: "dsa topic" });
    for (const d of DOMS) add("topic", "dom-" + d.id, d.n, { dom: d, also: "tech map area" });
    for (const [id, n] of VIEWS) add("page", id, n, { also: "page " + (PAGEWORDS[id] || "") });
    for (const [tab, , name, rows] of SETTABS) rows.forEach(([k, t, help, , opt, , group], row) => add("set", "", plain(t || group || name), { tab, name, el: $$(`#set-body [data-tab="${tab}"] .setg>.srow`)[row], also: plain(`${SETWORDS[k] || ""} ${help || ""} ${Array.isArray(opt) ? opt.map(o => o.slice(1).join(" ")).join(" ") : ""}`) }));
    // the apps: those that are a page are there already
    TILES = new Map(); for (const [key, n, icon, go, full, also] of APPS) {
      if (typeof go !== "string" || !AT.has(go)) add("act", typeof go === "string" ? go : "", full || n, { icon, also: "app action " + (also || ""), run: typeof go === "string" ? null : go, key });
      TILES.set(key, { it: typeof go === "string" ? AT.get(go) : ITEMS[ITEMS.length - 1], n, icon });
    }
    for (const [id, n] of VIEWS) if (!TILES.has(id)) TILES.set(id, { it: AT.get(id), n, icon: id });
    // one choice of a setting, such as "Theme: Sepia"
    const rows = SETTABS.flatMap(t => t[3]); for (const k of ["theme", "accent", "anim", "font", "width", "density"]) { const r = rows.find(r => r[0] === k); for (const [v, l] of r[4]) add("act", "", `${r[1]}: ${plain(l)}`, { icon: k === "anim" ? "film" : k === "font" ? "font" : k === "theme" ? "sun" : "sliders", opt: [k, v], also: `change ${SETWORDS[k] || ""}`, run: (x, y) => choose(k, v, x, y) }); }
    FIXED = ITEMS.length;
  }
  // a setting is changed as in the settings themselves
  function choose(k, v, x, y) { const f = () => { SET[k] = v; saveSettings(); followSet(k); }; if (k === "theme" || k === "accent") Motion.swap(f, x, y); else f(); }
  const sizeUp = d => { const L = Object.keys(TS); choose("ts", L[Math.max(0, Math.min(L.length - 1, L.indexOf(SET.ts) + d))]); };
  const random = () => { const u = sortedPB.filter(p => !solved[p.id] && curView !== "solve-" + p.id), v = u.filter(p => p.pr <= 2), P = v.length ? v : u.length ? u : sortedPB; location.hash = "solve-" + P[Math.floor(Math.random() * P.length)].id; };
  // the problem you had open last, or the one whose code was saved last (on any of your devices), or the first one that is left
  function lastProblem() {
    const now = (curView || "").split("/")[0], h = HIST.s.map(e => e.h).filter(h => h.startsWith("solve-") && h !== now && PBI[h.slice(6)]).pop(); if (h) return PBI[h.slice(6)];
    let p = null, t = 0; for (const [k, x] of Object.entries(store.stamps())) if (k.startsWith("code:") && x > t && PBI[k.slice(5)] && "solve-" + k.slice(5) !== now) { t = x; p = PBI[k.slice(5)]; }
    return p || sortedPB.find(p => !solved[p.id]) || sortedPB[0];
  }
  // The words of an item: those of its title, and others that lead to it (the terms a lesson explains, a problem's topic and level).
  // cache, caches and caching are forms of one word
  const stem = w => w.length < 5 ? w : w.replace(/ies$/, "y").replace(/(?:ing|ed|es|s|e)$/, "");
  const id = w => { let i = WAT.get(w); if (i === undefined) { WAT.set(w, i = WORDS.length); WORDS.push(w); STEMS.push(stem(w)); } return i; };
  function words(it) {
    const { l, p, ch } = it; let also = it.also;
    if (l) also = `lesson ${l.ch.ch.n} ${DI[l.c.d].n} ${(l.c.gl || []).map(g => plain(g[0])).join(" ")}`;
    if (ch) also = "chapter checkpoint " + ch.P.p.n;
    if (p) also = `problem ${DFN[p.d]} ${TP[p.tp].n} ${(KIND[p.kind] || [])[1] || ""} ${(p.lc || "").replace(/-/g, " ")}`;
    const T = split(it.say || it.t), k = l ? it.t.search(/[:(?]/) : 0, H = k > 0 ? split(it.t.slice(0, k)) : T;   // the lesson "Heaps: always the smallest" is called "Heaps"
    it.w = T.map(id); it.j = T.join(""); it.hn = H.length; it.hl = H.join("").length;
    if (!(it.a = SAME.get(also))) SAME.set(also, it.a = split(also).map(id));   // most problems share these
  }
  function index() { if (WAT) return; WAT = new Map(); items(); ITEMS.forEach(words); }

  // How many slips lie between w and v, or between w and the beginning of v while you're still typing. Two letters that changed places are one slip.
  function slips(w, v, max) {
    const m = w.length, n = Math.min(v.length, m + max); let a = [], b = [], c = [];
    for (let j = 0; j <= n; j++) b[j] = j;
    for (let i = 1; i <= m; i++) {
      c = [i]; let low = i;
      for (let j = 1; j <= n; j++) {
        c[j] = Math.min(b[j] + 1, c[j - 1] + 1, b[j - 1] + (w[i - 1] !== v[j - 1]));
        if (i > 1 && j > 1 && w[i - 1] === v[j - 2] && w[i - 2] === v[j - 1]) c[j] = Math.min(c[j], a[j - 2] + 1);
        if (c[j] < low) low = c[j];
      }
      if (low > max) return 9; a = b; b = c;
    }
    const all = v.length === n ? b[n] : 9, start = Math.min(...b.slice(Math.max(1, m - max))) + .5;
    return Math.min(all, start);
  }
  // "twosum" is Two Sum and "bigo" is Big-O: at which word of the title it begins
  const joined = (it, w) => {
    if (w.length < 4 || !it.j.includes(w)) return -1;
    for (let k = 0, p = 0; k < it.w.length; p += WORDS[it.w[k++]].length) if (it.j.startsWith(w, p) && !SMALL.has(WORDS[it.w[k]])) return k;   // but "theme" isn't "the memory"
    return -1;
  };
  // One typed word against all the words there are: 10 the word itself, 9 another form of it, 6 to 8 its beginning, 4 its end (the "sort" in quicksort).
  // Only if it's none of these anywhere, slips are forgiven.
  function near(w) {
    let N = NEAR.get(w); if (N) return N; if (NEAR.size > 60) NEAR.clear();
    N = new Float32Array(WORDS.length); if (!w) return N; let ok = false; const m = w.length, st = stem(w), long = st.length > 3;
    WORDS.forEach((v, i) => { const x = v === w ? 10 : m > 3 && (v === w + "s" || v + "s" === w) ? 9.7 : long && STEMS[i] === st ? 9 : v.startsWith(w) ? 6 + 2 * m / v.length : long && v.startsWith(st) ? 6 : m > 2 && (v.endsWith(w) || v.endsWith(w + "s")) ? 4 : 0; if (x > 5) ok = true; N[i] = x; });
    const max = ok || m < 3 || /\d/.test(w) || ITEMS.some(it => joined(it, w) >= 0) ? 0 : m < 7 ? 1 : 2;
    if (max) WORDS.forEach((v, i) => { if (N[i] || v.length < m - max || v[0] !== w[0] && (v[0] !== w[1] || v[1] !== w[0])) return; const d = slips(w, v, max); if (d < max + 1) N[i] = 5 - d; });
    NEAR.set(w, N); return N;
  }
  // What was typed: words, and numbers such as 4.9 (or 4,9), which are lesson numbers first.
  const ask = q => q.trim().split(/\s+/).flatMap(t => /^\d+([.,]\d*)?$/.test(t) ? [{ w: t.replace(",", "."), num: true }] : split(t).map(w => ({ w })));
  const number = (no, n) => no === n ? 12 : no.startsWith(n.replace(/\.$/, "") + ".") ? 8 : no.startsWith(n) ? 6 : 0;
  const lessonNo = it => it.no === undefined && it.p ? it.no = (lessonOfProb(it.p.id) || {}).num || "" : it.no || "";


  // kinds: only these (a test says which items), else every kind that isn't switched off in the settings
  function find(q, kinds) {
    index(); const W = ask(q), must = W.filter(x => !SMALL.has(x.w)).length, by = {}; let least = must ? Math.floor(must / 2) : 0, n = 0;
    if (!W.length) return { groups: [], n, W };   // only signs, or letters of another alphabet
    for (const x of W) { x.dot = x.w.includes("."); x.N = near(x.dot ? "" : x.w); x.small = must > 0 && SMALL.has(x.w); }
    ITEMS.forEach((it, i) => {
      if (kinds ? !kinds(it) : SET["sk_" + it.k] === false) return;
      if (it.el && it.el.hidden) return;   // a setting that only the app has, or that waits for another one
      let s = 0, miss = 0, last = -9, cov = 0;
      for (const { w, N, num, dot, small } of W) {
        let b = 0, at = -9;
        if (num) { if (it.k === "lesson") b = number(it.no, w); else if (dot && it.p && lessonNo(it) === w) b = 5; }   // 4.9 is the lesson, and then the problems it brings
        for (let k = 0; k < it.w.length; k++) { const x = N[it.w[k]]; if (x > b) { b = x; at = k; } }
        if (b < 9 && !num) { const k = joined(it, SHORT[w] || w); if (k >= 0) { b = SHORT[w] ? 9 : Math.max(b, 7); at = k; } }
        if (b < 6) for (const k of it.a) { const x = N[k] * .42; if (x > b) { b = x; at = -9; } }
        if (!b) { if (!small && ++miss > least) return; continue; }
        s += b; if (at >= 0) { if (at < it.hn) cov += w.length; if (!at) s += 2.5; if (at === last + 1) s += 1.2; last = at; }
      }
      if (miss < least) { least = miss; for (const k in by) delete by[k]; n = 0; }
      cov = Math.min(1, cov / (it.hl || 1)); s += 2 * cov + (cov === 1 && !miss && it.k !== "topic" ? 3 : 0) + (it.opt ? 0 : GROUPS[it.k][2]) + (it.p ? .9 - it.p.pr * .2 : it.ch ? .3 : 0);
      (by[it.k] = by[it.k] || []).push({ it, s, i }); n++;
    });
    const groups = Object.keys(GROUPS).filter(k => by[k]).map(k => [k, by[k].sort((a, b) => b.s - a.s || a.i - b.i)]).sort((a, b) => b[1][0].s - a[1][0].s);
    return { groups: groups.map(([k, L]) => [k, L.map(x => x.it), L.length]), n, close: least > 0, W };
  }

  // ---------- quick answers ----------
  // A sum: + - * / // ^ % ! ( ), sqrt, log, log2, ln, hex and binary numbers, and k, m, b for thousand, million, billion. Whole numbers stay exact, however long. // and % are the whole part and the rest, as in Python.
  const ZERO = "division by zero";
  function calc(q) {
    const T = [], re = /\s*(?:(0x[\da-f]+|0b[01]+)\b|(\d+(?:\.\d+)?(?:e[+-]?\d+)?|\.\d+)(?:\s?(thousand|million|billion|k|m|b)\b)?|(sqrt|log2|log10|log|ln)\b|(\*\*|\/\/|[-+*\/^%!()]))/y;
    const s = q.toLowerCase().trim().replace(/=$/, "").replace(/(\d),(?=\d{3}(?!\d))/g, "$1").replace(/[−–]/g, "-").replace(/÷/g, "/").replace(/×/g, "*").replace(/([\d)]\s*)x(?=\s*[\d(])/g, (m, a, i, all) => a === "0" && /0x[\da-f]+/.test(all.slice(i)) && !/\d/.test(all[i - 1] || "") ? m : a + "*").trim();
    while (re.lastIndex < s.length) { const m = re.exec(s); if (!m) return null; T.push(m[1] ? { v: whole(BigInt(m[1])) } : m[2] ? { v: read(m[2], m[3]) } : { o: m[4] || (m[5] === "**" ? "^" : m[5]) }); }
    if (!T.some(t => t.v) || !T.some(t => t.o && !/[()]/.test(t.o)) && !/^0[xb]/.test(s)) return null;
    let i = 0; const on = (...L) => T[i] && L.includes(T[i].o) && T[i++].o;
    try { const v = sum(); if (i < T.length || !Number.isFinite(v.n) && !v.b) return null; return { q: s, v }; } catch (e) { return e === ZERO ? { q: s, zero: true } : null; }
    function whole(b) { return { n: Number(b), b }; }
    function real(n) { return Number.isSafeInteger(n) ? whole(BigInt(n)) : { n, b: null }; }
    function read(t, k) { const u = { k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, b: 1e9, billion: 1e9 }[k] || 1; return /^\d+$/.test(t) ? whole(BigInt(t) * BigInt(u)) : real(+t * u); }
    function sum() { let a = mul(), o; while (o = on("+", "-")) { const b = mul(); a = a.b !== null && b.b !== null ? whole(o === "+" ? a.b + b.b : a.b - b.b) : real(o === "+" ? a.n + b.n : a.n - b.n); } return a; }
    function mul() {
      let a = neg(), o; while (o = on("*", "//", "/", "%")) {
        const b = neg(), B = a.b !== null && b.b !== null; if (o !== "*" && !b.n) throw ZERO;
        if (o === "//") a = B ? whole((a.b - (a.b % b.b + b.b) % b.b) / b.b) : real(Math.floor(a.n / b.n)); else if (o === "*") a = B ? whole(a.b * b.b) : real(a.n * b.n); else if (o === "/") a = B && a.b % b.b === BigInt(0) ? whole(a.b / b.b) : real(a.n / b.n); else a = B ? whole((a.b % b.b + b.b) % b.b) : real((a.n % b.n + b.n) % b.n);
      } return a;
    }
    function neg() { if (on("-")) { const a = neg(); return a.b !== null ? whole(-a.b) : real(-a.n); } return pow(); }
    function pow() {
      let a = one(); while (on("!")) { if (a.b === null || a.n < 0 || a.n > 170) throw 0; let f = BigInt(1); for (let k = 2; k <= a.n; k++) f *= BigInt(k); a = whole(f); }
      if (!on("^")) return a; const b = neg(); if (a.b !== null && b.b !== null && b.n >= 0 && b.n * Math.log2(Math.abs(a.n) + 1) < 4096) return whole(a.b ** b.b); return real(a.n ** b.n);
    }
    function one() {
      const f = on("sqrt", "log2", "log10", "log", "ln"); if (f) { const a = one(), n = { sqrt: Math.sqrt, log2: Math.log2, log10: Math.log10, log: Math.log10, ln: Math.log }[f](a.n); return real(n); }
      if (on("(")) { const a = sum(); if (!on(")")) throw 0; return a; } const t = T[i++]; if (!t || !t.v) throw 0; return t.v;
    }
  }
  // The number as it is read, as it is copied, and in words. A computer's 0.1 + 0.2 is a hair more than 0.3, so the last digits are left out: after 12 in a small number, and in a large
  // one only what it can't know, after 15. If that changes a large number, "about" stands before it.
  function shown({ n, b }) {
    const commas = s => s.replace(/\B(?=(\d{3})+$)/g, ","), e = () => { const t = b === null ? "" : String(b).replace("-", ""), [m, x] = b === null ? n.toExponential(3).split("e") : [(n < 0 || b < 0 ? "-" : "") + t[0] + "." + t.slice(1, 4), t.length - 1]; return `${+m} × 10^${+x}`; };
    const a = Math.abs(n), W = [[1e12, "trillion"], [1e9, "billion"], [1e6, "million"]].find(w => a >= w[0]), near = a >= 1e15 ? "about " + e() : W && a !== W[0] ? `about ${+(n / W[0]).toPrecision(3)} ${W[1]}` : "";
    if (b !== null) { const s = String(b), long = s.length > 42; return [long ? "about " + e() : commas(s), s, long ? s.length + " digits" : near]; }
    if (a && (a < 1e-6 || a >= 1e15)) { const t = e(); return [(+t.replace(" × 10^", "e") === n ? "" : "about ") + t, String(n), ""]; }
    const s = String(+n.toPrecision(a >= 1e11 ? 15 : 12)), [w, f] = s.split("."); return [(a >= 1e11 && +s !== n ? "about " : "") + commas(w) + (f ? "." + f : ""), s, near];
  }
  // What a term means, in the words of the lesson that explains it. Several lessons explain "heap": the one with that name answers.
  const key = L => L.map(w => w.length < 4 ? w : w.replace(/ies$/, "y").replace(/(sh|ch|ss|x)es$/, "$1").replace(/([^s])s$/, "$1")).join("");
  // is this word, or these words, in the name of the lesson? 3 at its beginning, 2 further on, 0 no. Whole words: "ram" isn't in "programming"
  const named = (l, k) => { const N = split(l.c.n).map(w => key([w])); for (let i = 0; i < N.length; i++) for (let j = i, s = ""; j < N.length && s.length < k.length; j++) if ((s += N[j]) === k) return i ? 2 : 3; return 0; };
  // two lessons that say the same in other words: enough of the words are the same. Lessons of one subject mean the same thing
  const same2 = (a, b) => { if (a.l.c.d.slice(0, 2) === b.l.c.d.slice(0, 2)) return true; const W = x => new Set(split(x).filter(w => !SMALL.has(w) && w.length > 2).map(w => w.slice(0, 5))), A = W(a.x), B = W(b.x); return [...A].filter(w => B.has(w)).length >= Math.max(2, Math.min(A.size, B.size) * .34); };
  // Gives [the meaning], or both where two subjects use the word for different things, or null: for more than two, or for a word that means more than the one lesson says which explains it
  const VAGUE = new Set(["method", "map", "template", "transform", "propagation"]);
  function meaning(q) {
    if (!DEFS) { DEFS = new Map(); for (const l of courseLessons()) for (const [t, x] of l.c.gl || []) { const n = plain(t), L = split(n), g = { n, x: plain(x), l, s: named(l, key(L)) || (l.c.d === "dsa" ? 1 : 0) }; for (const k of new Set([key(L), L.join("")])) if (k) { const D = DEFS.get(k) || []; if (!D.length || D[0].s < g.s) DEFS.set(k, [g]); else if (D[0].s === g.s && !D.some(d => same2(d, g))) D.push(g); } } }
    const L = split(q.replace(/^\s*(?:what(?:'s|’s| is| are| does)|define|explain|meaning of)\s+(?:an? |the )?/i, "").replace(/\s+(?:definition|meaning|mean)\s*\??\s*$/i, ""));
    if (L.join("").length < 2) return null; const w = L.join(""), D = SHORT[w] ? DEFS.get(SHORT[w]) : DEFS.get(key(L)); if (!D || D.length > 2) return null;
    const k = key(L); return VAGUE.has(k) || !D[0].s && courseLessons().some(l => named(l, k)) ? null : D;   // "tree" in Git isn't the tree that has its own lessons
  }
  // "heap big o": how fast it is. Written out for each thing by hand, because a wrong answer is worse than none: it answers only what is named here, and nothing that is merely alike.
  // names | its lesson | what it costs. Every name must be a whole question: "sort" is here, "heapsort" has a line of its own.
  const COSTS = `array, dynamic array | dsa.arrays | Read or write by index O(1), append O(1) on average, search O(n), insert or delete in the middle O(n).
list | py.lists | Index and append O(1) on average, search, insert and delete in the middle O(n). pop(0) is O(n), pop() is O(1).
dict, dictionary, hash map, hashmap, hash table, hashing | dsa.hashing | Look up, add and delete O(1) on average, O(n) at worst.
set, hash set, hashset | dsa.hashing | Add, remove and check membership O(1) on average, O(n) at worst.
two pointers | dsa.two | Usually O(n) for one pass and O(1) memory. If the list has to be sorted first, O(n log n).
sliding window | dsa.window | O(n): each item enters and leaves the window once.
prefix sum | dsa.prefix | O(n) to build, with O(n) memory. Then the sum of any range is O(1).
2d prefix sum, 2 d prefix sum | dsa.prefix | O(rows · cols) to build, then the sum of any rectangle is O(1).
stack, min stack | dsa.stack | Push, pop and look at the top O(1).
monotonic stack | dsa.monostack | O(n) for the whole list: each item is pushed and popped at most once.
queue, deque | dsa.queue | Add and remove at the ends O(1) with collections.deque. list.pop(0) is O(n).
linked list, singly linked list | dsa.ll | Insert or delete after a node you already hold O(1). Find an item O(n).
doubly linked list | dsa.ll | Insert or delete at a node you already hold O(1). Find an item O(n).
sort, sorting, sorted, python sort, timsort, comparison sort | dsa.sort | O(n log n), and no sort that only compares items does better in the worst case. Python's sort takes O(n) memory.
merge sort, mergesort | dsa.sort | O(n log n) on average and at worst, with O(n) memory.
quick sort, quicksort | dsa.sort | O(n log n) on average, O(n²) at worst, with O(log n) memory on average.
heap sort, heapsort | dsa.sort | O(n log n) on average and at worst, with O(1) memory.
insertion sort | dsa.sort | O(n²) on average and at worst, O(n) at best, when the list is sorted already. O(1) memory.
bubble sort | dsa.sort | O(n²) on average and at worst, with O(1) memory.
counting sort | dsa.sort | O(n + k) time and memory. k is the size of the range of values.
quickselect, quick select | dsa.quickselect | O(n) on average, O(n²) at worst.
binary search | dsa.bsearch | O(log n) time, O(1) memory as a loop. The list must be sorted.
linear search | dsa.arrays | O(n).
binary search tree | dsa.bst | Search, insert and delete O(h), h being the height: O(log n) when it is balanced, O(n) at worst.
balanced tree, balanced binary search tree, avl tree, red black tree | dsa.bst | Search, insert and delete O(log n), also at worst.
tree traversal, binary tree traversal | dsa.tree | O(n) time. Memory O(h) for DFS, h being the height, and O(width) for BFS.
heap, priority queue, binary heap, min heap, max heap, heapq | dsa.heap | Push and pop O(log n), look at the smallest O(1), turn a list into a heap O(n).
heapify | dsa.heap | O(n), not O(n log n).
two heaps, running median | dsa.twoheaps | Add a number O(log n), read the median O(1).
bfs, dfs, breadth first search, depth first search, graph traversal | dsa.graph | O(V + E) time and O(V) memory, with adjacency lists.
topological sort, topological order, kahn | dsa.topo | O(V + E).
dijkstra | dsa.dijkstra | O((V + E) log V) with a binary heap.
bellman ford | dsa.shortest | O(V · E).
floyd warshall | dsa.shortest | O(V³) time, O(V²) memory.
union find, disjoint set, disjoint set union | dsa.unionfind | Almost O(1) for each operation, averaged over many, with path compression and union by rank.
kruskal | dsa.mst | O(E log E), for sorting the edges.
prim | dsa.mst | O(E log V) with a binary heap.
trie, prefix tree | dsa.trie | Insert and look up O(L), L being the length of the word.
kmp, knuth morris pratt | dsa.strmatch | O(n + m) time, O(m) memory, for a text of length n and a pattern of length m.
knapsack, 0 1 knapsack | dsa.knapsack | O(n · C) for n items and capacity C.
segment tree | dsa.segtree | Query and update O(log n), build O(n).
fenwick tree, binary indexed tree | dsa.segtree | Query and update O(log n).
lru cache | lld.lru | Get and put O(1).
fast power, fast exponentiation, binary exponentiation | dsa.math | O(log e) multiplications for the power e.`;
  let COST = null;
  function costs() { if (!COST) { COST = new Map(); for (const r of COSTS.split("\n")) { const [N, id, x] = r.split(" | "); N.split(", ").forEach((n, i, L) => COST.has(key(split(n))) || COST.set(key(split(n)), { n: /^\d /.test(n) ? L[0] : n.replace(/^(bfs|dfs|kmp|lru|avl)\b/, s => s.toUpperCase()), l: lessonInfo(id), x })); } } return COST; }
  // what was asked about, without the words of the question. null: it isn't a question about speed
  function about(q) {
    if (!/\b(big[- ]?o|complexity|runtime|running time)\b/i.test(q)) return null;
    const rest = q.replace(/\b(big[- ]?o|complexity|runtime|running time|time|space|memory|average|worst|best|case|algorithms?|notation|python(?:'s|’s)?|of|for|the|an?|in|what|what's|is|are|and)\b|[?'’]/gi, " ").replace(/\s+/g, " ").trim(); return split(rest).some(w => !SMALL.has(w)) ? rest : null;
  }
  function speed(q) {
    const rest = about(q); if (!rest) return null;
    costs();
    const L = split(rest), w = L.join(""), g = COST.get(SHORT[w] ? key([SHORT[w]]) : "") || COST.get(key(L)); if (!g || !g.l) return null;
    // asked for the memory or the worst case: only if the line says it
    for (const [ask, say] of [[/\b(space|memory)\b/i, /memory/], [/\bworst\b/i, /worst/], [/\baverage\b/i, /average/], [/\bbest\b/i, /at best/]]) if (ask.test(q) && !say.test(g.x)) return null;
    return { rest, l: g.l, n: g.n[0].toUpperCase() + g.n.slice(1), x: g.x };
  }
  const lesson = l => `${l.num} ${l.c.n}`;
  function answer(q) {
    if (SET.spAns === false) return null;
    const c = calc(q); if (c && c.zero) return { k: "act", ans: 1, icon: "quick", alone: true, b: "Can't divide by zero", x: "", from: "", t: "Can't divide by zero", ask: q };
    if (c) { const [t, copy, note] = shown(c.v); return { k: "act", ans: 1, icon: "quick", alone: true, b: t, x: note, from: "Copy", t: `${c.q} = ${t}`, run: () => (navigator.clipboard ? navigator.clipboard.writeText(copy) : Promise.reject()).then(() => toast("Copied."), () => toast(`${c.q} = ${t}`)) }; }
    const s = speed(q); if (s) return { k: "act", ans: 1, icon: "quick", b: "Big-O: " + s.n, x: s.x, from: lesson(s.l), t: s.x, rest: s.rest, to: "c-" + s.l.c.id };
    const [d, two] = (meaning(q) || []).map(d => ({ k: "act", ans: 1, icon: "idea", b: d.n[0].toUpperCase() + d.n.slice(1), x: d.x, from: lesson(d.l), t: `${d.n}: ${d.x}`, to: "c-" + d.l.c.id }));
    return d ? Object.assign(d, { two }) : null;
  }

  // ---------- the rows ----------
  // the letters that were found, in the accent colour
  function marked(t, W) {
    const f = fold(t), on = new Uint8Array(t.length), P = [...f.matchAll(WORD)];
    for (const { w, N } of W || []) {
      let b = 0, hit; for (const m of P) { const x = N[WAT.get(m[0])]; if (x > b) { b = x; hit = m; } }
      const s = SHORT[w] || w, i = b >= 6 || s.length < 4 ? -1 : P.findIndex((m, i) => !SMALL.has(m[0]) && P.slice(i).map(m => m[0]).join("").startsWith(s));
      if (i >= 0) { for (let k = P[i].index, left = s.length; left; k++) if (/[a-z0-9+#]/.test(f[k])) { on[k] = 1; left--; } continue; }
      if (!b) continue;
      const v = hit[0], o = Math.max(0, v.indexOf(w)); let n = 0; while (n < w.length && v[o + n] === w[n]) n++;
      on.fill(1, hit.index + o, hit.index + (b < 6 && !v.includes(w) ? v.length : o + n));   // after a slip the whole word is meant
    }
    let h = ""; for (let i = 0, j; i < t.length; i = j) { for (j = i; j < t.length && on[j] === on[i]; j++); const s = esc(t.slice(i, j)); h += on[i] ? `<mark>${s}</mark>` : s; }
    return h;
  }
  // how far you are with it: the same mark as in the menu; pages and actions have their icon
  function mark({ l, ch, p, tp, dom, k, to, icon }) {
    const x = l ? progOf(l.c) : ch ? chState(ch) : tp ? topicStats(tp.id) : null, f = l ? x.S.f : ch ? x.p : tp ? x.s / x.n : dom ? domScore(dom) : (p ? solved[p.id] : done[to]) ? 1 : 0;
    if (!l && !ch && !p && !tp && !dom && k !== "design") return [nic(icon || (k === "set" ? k : to)), ""];
    const s = l || ch ? Math.max(x.s, f > 0 ? 1 : 0) : f > .999 ? 2 : f > 0 ? 1 : 0;
    return [NV.pip(s, Math.min(f, .9)), s ? `<span class="vh">, ${s < 2 ? "started" : p ? "solved" : "done"}</span>` : ""];
  }
  // what else there is to say: how hard, which term a lesson was found by, and for the row you're on, where it belongs
  function note({ l, ch, p, dom, name, w, opt, key }, W) {
    if (opt) return ["", SET[opt[0]] === opt[1] ? "on now" : ""];
    if (key === "editor") return ["", LAST];
    if (p) return ["df", DFN[p.d]];
    if (ch) return ["", ch.ls.length + " lessons"];
    if (!l) return ["", dom ? "Tech map" : name];
    const x = (W || []).find(x => !x.small && !x.num && !w.some(k => x.N[k])), g = x && (l.c.gl || []).find(g => split(plain(g[0])).some(v => x.N[WAT.get(v)] > 2));
    return g ? ["", "explains " + plain(g[0])] : ["fw", l.ch.ch.n];
  }
  // A row reads like a line of an index: the mark, the name, a note, and at the right the lesson's number.
  function rowHTML(it, W, i) {
    const tag = it.to ? `a href="#${it.to}"` : `button type="button"`, own = ` id="fo${i}" role="option" aria-selected="false" tabindex="-1"`, end = it.to ? "</a>" : "</button>";
    if (it.tile) return `<${tag} class="ft"${own} aria-label="${esc(it.t)}"${it.t === it.tile ? "" : ` title="${esc(it.t)}"`}>${tileHTML(it.tile, it.icon)}${end}`;
    if (it.ans) return `<${tag} class="frow fans"${own}>${nic(it.icon)}<span class="fa"><b>${esc(it.b)}</b>${it.x ? `<span>${esc(it.x)}</span>` : ""}</span>${it.from ? `<span class="fm">${esc(it.from)}</span>` : ""}${end}`;
    const [m, said] = mark(it), [cls, n] = note(it, W), no = lessonNo(it), hit = W && !it.p && W.some(x => x.num && number(no, x.w));
    return `<${tag} class="frow${it.more ? " fmore" : ""}"${own}>${m}<span class="fn">${marked(it.t, W)}${said}</span>${n ? ` <span class="fm ${cls}">${esc(n)}</span>` : ""}${no ? ` <span class="fno">${hit ? `<mark>${no}</mark>` : no}</span>` : ""}${end}`;
  }
  const tileHTML = (n, icon) => `<span class="fti">${nic(icon)}</span><span class="ftn">${esc(n)}</span>`;
  const tiles = L => L.map(k => { const { it, n, icon } = TILES.get(k); return Object.assign({}, it, { tile: n, icon }); });

  const TIP = `<span><kbd>&gt;</kbd> only actions</span><span><kbd>/</kbd> only pages</span>`;
  let D = null, inp, list, sel, SHOWN = [], at = 0, LEFT = 0, WIDE = new Set(), live = 0, midX = 0;
  function make() {
    D = document.createElement("dialog"); D.id = "find"; D.className = "find"; D.setAttribute("aria-label", "Search");
    D.innerHTML = `<div class="fbar"><button type="button" class="icon fback" aria-label="Close the search">${Ic("back")}</button>${Ic("search")}
<input type="text" id="find-q" role="combobox" aria-expanded="true" aria-controls="find-list" aria-autocomplete="list" aria-label="Search lessons, problems and pages" aria-describedby="find-tip" placeholder="Search lessons, problems, pages" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" maxlength="80" autofocus>
<button type="button" class="icon fclear" aria-label="Clear the field" hidden>${Ic("close")}</button><button type="button" class="fesc" aria-label="Esc: close the search"><kbd aria-hidden="true">Esc</kbd></button></div>
<div class="flist"><div class="fsel" aria-hidden="true"></div><div class="fgs" id="find-list" role="listbox" aria-label="Results"></div><button type="button" class="fedit" aria-label="Edit what the search shows">Edit</button><p class="ftip" aria-hidden="true">${TIP}</p></div>
<div class="ffoot" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> choose</span><span><kbd>↵</kbd> open</span><span class="fcount"></span></div><p class="vh" id="find-tip">Start with &gt; for actions only, or with / for pages only.</p><div class="vh" role="status"></div>`;
    document.body.append(D); [inp, list, sel] = ["#find-q", ".flist", ".fsel"].map(s => $(s, D));
    inp.addEventListener("input", () => { WIDE.clear(); draw(); });
    D.addEventListener("click", e => {
      const a = e.target.closest("[role=option]");
      if (e.target === D || e.target.closest(".fback,.fesc")) D.close();
      else if (e.target.closest(".fclear")) { inp.value = ""; inp.focus(); draw(); }
      else if (e.target.closest(".fedit")) edit(true, !e.detail);
      else if (a && !(a.href && (e.ctrlKey || e.metaKey || e.shiftKey))) { e.preventDefault(); go(SHOWN[+a.id.slice(2)], e.clientX, e.clientY); }
    });
    list.addEventListener("mousedown", e => e.preventDefault());   // the field keeps the focus
    list.addEventListener("touchmove", () => { if (document.activeElement === inp) inp.blur(); }, { passive: true });   // reading on: the keyboard makes room
    let px = 0, py = 0; list.addEventListener("pointermove", e => {   // only a mouse that really moves chooses, not one that lies where the rows appear
      if (e.pointerType === "touch" || px === e.clientX && py === e.clientY) return; px = e.clientX; py = e.clientY;
      const a = e.target.closest("[role=option]"), i = a ? +a.id.slice(2) : at; if (i !== at) pick(i, true, true);
    });
    const esc1 = () => { if (!D.classList.contains("edit")) D.close(); else if (D._drop) D._drop(true); else edit(false); };   // one step back: the tile that is held, Edit, the search
    D.addEventListener("cancel", e => { if (D.classList.contains("edit")) { e.preventDefault(); esc1(); } });
    D.addEventListener("keydown", e => {
      if (e.isComposing) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); esc1(); return; }   // it closes the search and nothing else: code that runs goes on
      const n = SHOWN.length; if (e.target !== inp || !n || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
      const tile = row(at) && row(at).matches(".ft"), to = { ArrowDown: beside(rows(), at, 1, midX), ArrowUp: beside(rows(), at, -1, midX), ArrowRight: tile && !inp.value.slice(1) ? at + 1 : undefined, ArrowLeft: tile && !inp.value.slice(1) ? at - 1 + n : undefined, PageDown: Math.min(at + 7, n - 1), PageUp: Math.max(at - 7, 0), Home: 0, End: n - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); pick(to % n, true); }
      else if (e.key === "Enter") { e.preventDefault(); const r = row(at).getBoundingClientRect(); go(SHOWN[at], r.left + 60, r.top + r.height / 2); }
    });
    // iPhones lay their keyboard over the page: the sheet ends where the keyboard begins
    if (window.visualViewport) visualViewport.addEventListener("resize", () => { if (D.open) D.style.setProperty("--vh", visualViewport.height + "px"); });
  }
  const row = i => $("#fo" + i, D), rows = () => SHOWN.map((x, i) => row(i));
  // The one above or below, in a grid too: the nearest of the next line to where you were (x). After the last line comes the first.
  function beside(E, i, d, x) {
    const c = E[i], y = c.offsetTop, L = [...new Set(E.map(e => e.offsetTop))].sort((a, b) => a - b), to = L[(L.indexOf(y) + d + L.length) % L.length], mid = e => e.offsetLeft + e.offsetWidth / 2;
    if (c.matches(".ft")) x = mid(c); let best = i, far = 1e9; E.forEach((e, k) => { const s = Math.abs(mid(e) - x); if (e.offsetTop === to && s < far) { far = s; best = k; } }); return best;
  }
  function pick(i, glide, mouse) {
    const old = row(at), a = row(i); if (old) old.setAttribute("aria-selected", "false"); at = i; if (!a) { sel.style.height = "0"; inp.removeAttribute("aria-activedescendant"); return; }   // nothing is there to be chosen
    a.setAttribute("aria-selected", "true"); inp.setAttribute("aria-activedescendant", a.id);
    sel.classList.toggle("cut", !glide); sel.style.height = a.offsetHeight + "px"; sel.style.width = a.offsetWidth + "px"; sel.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`; if (a.matches(".ft")) midX = a.offsetLeft + a.offsetWidth / 2;
    if (!mouse) { if (i) a.scrollIntoView({ block: "nearest" }); else list.scrollTop = 0; }
  }
  // what can be done from here
  function acts() {
    const nx = nextLesson(), dark = document.documentElement.dataset.theme === "dark", sync = $("#sync-btn"), L = [], page = pageId(), here = page.startsWith("c-") ? lessonInfo(page.slice(2)) : null; LAST = lastProblem().t;
    const open = l => () => { location.hash = "c-" + l.c.id; }, press = q => () => $(q).click();
    if (nx) L.push(["play", `Continue with ${lesson(nx)}`, "next lesson resume learn", open(nx)]);
    if (here && here.next) L.push(["fwd", `Next lesson: ${lesson(here.next)}`, "forward go on", open(here.next), 1]);
    if (here && here.prev) L.push(["back", `Previous lesson: ${lesson(here.prev)}`, "back before", open(here.prev)]);
    L.push([dark ? "sun" : "moon", dark ? "Switch to light" : "Switch to dark", "dark light mode night theme colours look", (x, y) => Motion.swap(() => { const t = SET[dark ? "themeL" : "themeD"], sys = matchMedia("(prefers-color-scheme: dark)").matches; SET[dark ? "themeD" : "themeL"] = SET.theme; SET.theme = t && (t !== "system" || sys !== dark) ? t : dark ? "light" : "dark"; saveSettings(); }, x, y), 1],
      [FOCUS.on ? "shrink" : "expand", FOCUS.on ? "Leave full screen" : "Full screen", "only the page focus mode zen reading distraction free fullscreen hide everything", () => FOCUS.set(!FOCUS.on), 1],);
    if (WS && page.startsWith("solve-")) for (const [v, n] of [[15, "15 minutes"], [25, "25 minutes"], [45, "45 minutes"], [0, "stopwatch"]]) L.push(["alarm", `Start the timer: ${n}`, "problem clock countdown restart", () => choose("tmode", v)]);
    const m = mkElapsed(), run = mk.start != null && m < 36e5; L.push([run ? "pause" : "alarm", run ? "Pause the mock interview" : m && m < 36e5 ? "Go on with the mock interview" : "Start a mock interview: 60 minutes", "timer clock countdown resume stop", () => { $("#mk-go").click(); if (!run) location.hash = "mock"; }]);
    if (SET.ts !== "xl") L.push(["plus", "Larger text", "text size bigger font zoom letters", () => sizeUp(1)]); if (SET.ts !== "s") L.push(["minus", "Smaller text", "text size font zoom letters", () => sizeUp(-1)]);
    L.push(["menu", "Show or hide the menu", "sidebar navigation", press("#sb-toggle")]); if (!$("#toc-btn").hidden) L.push(["contents", "Show or hide the contents", "table of contents outline sections page", press("#toc-btn")]);
    L.push(["download", "Export your progress", "backup save file download move", press("#set-export")], ["upload", "Import progress from a file", "backup restore load move", press("#set-import")]);
    if (sync && !sync.hidden) L.push(["sync", "Sync with my other devices", "now save cloud account", press("#sync-btn")]);
    L.push(["sliders", "Edit what the search shows", "arrange grid pin unpin apps customise spotlight reset", null], ["keys", "Keyboard shortcuts", "keys hotkeys", () => $("#keys").showModal()]);
    ITEMS.length = FIXED; for (const [icon, t, also, run, quick] of L) add("act", "", t, { icon, also: "action " + also, run, quick, edit: !run, say: t.replace(/ with \d.*|: \d+\.\d.*/, "") });
    // the parts of the page you are on, except on a chapter's page, whose parts are lessons
    if (!page.startsWith("ch-")) for (const t of TOC) if (t.el.isConnected) add("part", "", t.n, { icon: "contents", also: "section part jump go to", run: () => tocJump(t.el) });
    if (WAT) ITEMS.slice(FIXED).forEach(words); NEAR.clear();
  }
  // the keys of the grid, in their order
  const grid = () => SET.spot === "-" ? [] : SET.spot ? [...new Set(SET.spot.split(" "))].filter(k => TILES.has(k)) : APPS.slice(0, FIRST).map(a => a[0]);
  // before you type: the way on, the apps and pages, a few actions, and where you were last
  function start() {
    const nx = nextLesson(), cur = (curView || "").split("/")[0], ids = [], put = h => { h = h.split("/")[0]; if (h !== cur && h !== next && AT.has(h) && !ids.includes(h)) ids.push(h); };
    const next = nx && "c-" + nx.c.id, G = [], on = k => SET["sp_" + k] !== false;
    if (on("cont") && nx && next !== cur) G.push([lessonInfo(nx.c.id).i || progOf(nx.c).S.f ? "Continue" : "Start here", [AT.get(next)]]);
    if (on("apps")) G.push(["Apps and pages", tiles(grid())]);
    if (on("acts")) G.push(["Actions", ITEMS.filter(it => it.quick)]);
    if (SET.spLast) {
      HIST.s.map(e => e.h).reverse().forEach(put); recents().forEach(put);
      Object.keys(cst).filter(id => cst[id].o > 1).sort((a, b) => cst[b].o - cst[a].o).slice(0, 8).forEach(id => put("c-" + id)); G.push(["Last visited", ids.slice(0, 4).map(id => AT.get(id))]);
    }
    return G.filter(g => g[1].length);
  }
  // the kinds that are switched off and have it, by name: "Lessons", "problems"
  const offKinds = (R, q) => R.off = R.off || find(q, () => true).groups.map(g => g[0] === "part" ? "Parts of this page" : GROUPS[g[0]][0]).map((n, i) => i ? n.toLowerCase() : n);
  function draw() {
    // ">" finds only actions and "/" only pages. Alone, they show all of them
    const all = inp.value.trim(), only = all[0] === ">" ? "act" : all[0] === "/" ? "page" : "", q = only ? all.slice(1).trim() : all, A = q && !only ? answer(q) : null;
    let R = !q ? null : A && A.alone ? { groups: [], n: 1 } : find(A && A.rest || q, only === "page" ? it => it.k === "page" || it.key : only ? it => it.k === only : WIDE.has("*") && (() => true)); if (R && R.close && !A && !only && about(q)) R = find(about(q));   // nothing is sure about its speed: then the lessons about the thing itself
    const W = R && R.W; let G = [], top = "", i = 0;
    $(".fclear", D).hidden = !inp.value;
    if (!R) { G = only === "act" ? [["Actions", [...ITEMS.slice(FIXED), ...ITEMS.slice(0, FIXED)].filter(it => it.k === "act" && !it.opt)]] : only ? [["Apps and pages", tiles([...TILES.keys()])]] : start(); if (!G.length) top = `<p class="fnote">Type to find anything in the course.</p>`; }
    else {
      for (const [k, L, n] of R.groups) {
        const cap = WIDE.has(k) || only ? 80 : R.groups.length === 1 ? 12 : GROUPS[k][1], rows = L.slice(0, cap);
        const all = k === "problem" && q.length > 2 ? inArena(q) : 0, more = x => rows.push(Object.assign({ k: "act", more: 1 }, x));
        if (all > rows.length) more({ icon: "arena", t: `All ${nf(all)} problems with “${q}” in their name`, run: () => arena(q) });
        else if (n > rows.length && q.length > 2 && cap < 80) more({ icon: "more", t: `${nf(n - rows.length)} more ${GROUPS[k][0].toLowerCase()}`, wide: k });
        G.push([only === "page" && k === "act" ? "Apps" : GROUPS[k][0], rows]);   // with "/" also what stands in the grid and is no page: Settings, Editor
      }
      if (R.close) top = `<p class="fnote">Nothing has all of these words. This comes close:</p>`;
      if (!R.n && only) { top = `<p class="fnote">No ${only === "act" ? "action" : "page"} is called “${esc(q)}”.</p>`; G = [["", [{ k: "act", icon: "search", t: `Look for “${q}” everywhere`, ask: q }]]]; }
      else if (!R.n && offKinds(R, A && A.rest || q).length) {   // it is there, but its kind isn't to be found
        const K = offKinds(R, A && A.rest || q); top = `<p class="fnote">${K.length < 4 ? K.join(", ").replace(/, (?=[^,]*$)/, " and ") : "Most kinds of results"} are switched off in Settings, Search.</p>`; G = [["", [{ k: "act", icon: "search", t: "Search everything once", wide: "*" }]]];
      }
      else if (!R.n && A) G = [];
      else if (!R.n) { top = `<div class="fnone"><svg viewBox="0 0 96 96" aria-hidden="true"><path d="${LEAVES[0]}"/><path d="${LEAVES[1]}"/></svg><b>Nothing here is called “${esc(q)}”</b><p>Try one word of it, or a word that means the same.</p></div>`;
        G = [["", [{ k: "act", icon: "arena", t: `Look for “${q}” in the practice arena`, run: () => arena(q) }, { k: "act", icon: "course", t: "See everything the course teaches", run: () => { location.hash = "course"; } }]]]; }
    }
    const ans = A ? [A, A.two].filter(Boolean) : []; if (A) G.unshift([A.two ? "Two meanings" : "Quick answer", ans]);
    SHOWN = G.flatMap(g => g[1]);
    $(".fgs", D).innerHTML = top + G.filter(g => g[1].length).map(([name, L]) => `<div role="group"${name ? ` aria-label="${name}"><div class="fgrp" aria-hidden="true">${name}</div>` : ">"}${L[0].tile ? `<div class="ftiles">` : ""}${L.map(it => rowHTML(it, R && R.n && !it.more ? W : null, i++)).join("")}${L[0].tile ? "</div>" : ""}</div>`).join("");
    D.classList.toggle("start", !all); if (!all) { const h = $(`[aria-label="Apps and pages"]>.fgrp`, D) || $(".fgrp", D); $(".fedit", D).style.top = (h ? h.offsetTop + 9 : 8) + "px"; }   // Edit stands beside the name of what it changes
    at = 0; midX = 0; pick(SHOWN.length > ans.length ? ans.length : 0);   // an answer is there to be read: Enter opens the first result, as always
    if (A) list.scrollTop = 0;
    const n = R ? R.n : 0, say = R ? n ? nf(n) + (n === 1 ? " result" : " results") : "Nothing found" : ""; if (n && !(A && A.alone)) $(".fcount", D).textContent = say; else $(".fcount", D).innerHTML = R ? "" : TIP;
    clearTimeout(live); live = setTimeout(() => { $("[role=status]", D).textContent = A ? ans.map(a => a.t).join(" Or: ") + (A.alone ? "" : ". " + say) : say; }, 500);   // read out when you pause, not after every letter
  }
  // The practice arena's own filter with the same words, and every other filter off: as if you had done it there yourself.
  const inArena = q => { const w = q.toLowerCase().split(/\s+/); return PB.reduce((n, p) => { const t = p.t.toLowerCase(); return n + ((w.every(x => t.includes(x)) || (p.lc || "").includes(q.toLowerCase())) && !(SET.hideSolved && solved[p.id])); }, 0); };
  function arena(q) {
    const put = (s, v, how) => { const e = $(s); if (e.value !== v) { e.value = v; e.dispatchEvent(new Event(how, { bubbles: true })); } };
    $$("#arena .seg button:first-child:not(.on)").forEach(b => b.click()); put("#af-tp", "", "change"); put("#af-k", "", "change"); put("#af-q", q, "input");
    if (curView === "arena") window.scrollTo(0, 0); location.hash = "arena";
  }
  // one setting: its section opens and its row shows itself
  function setting({ tab, el: r }) {
    OPEN_SETTINGS(tab);
    r.scrollIntoView({ block: "center" }); const c = $("button,input", r); if (c) c.focus({ preventScroll: true });
    if (Motion.some()) r.animate([{ backgroundColor: "var(--acsoft)" }, { backgroundColor: "transparent" }], { duration: 1400, easing: "ease-in" });
  }
  function go(it, x, y) {
    if (it.ask) { inp.value = it.ask; draw(); return; } if (it.edit) { edit(true, true); return; }
    if (it.wide) { const i = at, y = list.scrollTop; WIDE.add(it.wide); draw(); list.scrollTop = y; pick(i); return; }
    D.close(); if (it.k === "set") { setting(it); return; } if (it.run) { it.run(x, y); return; }
    LEFT = Date.now(); if (location.hash.slice(1) !== it.to) location.hash = it.to;
  }
  // ---------- arranging the start view ----------
  // Two grids: what stands there, and what else there is. A press moves a tile from one to the other. Drag a tile to its place (on a touch screen hold it first),
  // or press Shift and an arrow key. Every change is saved at once, like every other setting.
  let E = null, drop = 0;
  const zone = on => $(on ? ".fe-on" : ".fe-off", E), mine = on => $$(".ft", zone(on)), keep = () => store.set("settings", SET), tell = t => { $("[role=status]", E).textContent = t; };
  const SPLIT = [["sp_cont", "Continue"], ["sp_apps", "Apps and pages"], ["sp_acts", "Actions"], ["spLast", "Last visited"]];
  function edit(on, keys) {
    if (D._drop) D._drop(true); D.classList.toggle("edit", on); if (!on) { if (E) E.hidden = true; if (D.open) { inp.value = ""; draw(); inp.focus({ preventScroll: true }); } return; }
    if (!E) makeEdit(); E.hidden = false; drawEdit(); $(".febody", E).scrollTop = 0; $$("input", E).forEach(c => { c.checked = SET[c.dataset.k] !== false; });
    const a = keys && mine(true)[0] || $(".fdone", E); a.focus({ preventScroll: true });
    if (Motion.full()) $(".febody", E).animate([{ opacity: 0, transform: "translate(-6px,10px)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: Motion.EASE });
  }
  function makeEdit() {
    E = document.createElement("section"); E.className = "fe"; E.setAttribute("aria-labelledby", "fe-h");
    E.innerHTML = `<div class="fehead"><h3 id="fe-h">Edit the search</h3><button type="button" class="go fdone">Done</button></div><div class="febody">
<p class="fehelp" id="fe-help">Press a tile to take it out or to add it. <span class="fe-m">Drag it to move it, or press Shift and an arrow key.</span><span class="fe-t">Hold it, then drag to move it.</span></p>
<h4>In the grid</h4><div class="ftiles fe-on" role="group" aria-label="In the grid" aria-describedby="fe-help"></div><p class="fnote fe-none">Nothing is pinned. Press a tile below to add it.</p>
<h4>Add more</h4><div class="ftiles fe-off" role="group" aria-label="Add more" aria-describedby="fe-help"></div>
<h4 id="fe-g">Show before you type</h4><div class="checks" role="group" aria-labelledby="fe-g">${SPLIT.map(([k, n]) => `<label><input type="checkbox" data-k="${k}"> ${n}</label>`).join("")}</div>
<div class="acts"><button type="button" class="fe-def">${Ic("reset")} Back to the default</button><button type="button" class="fe-set">More settings</button></div></div><div class="vh" role="status"></div>`;
    D.append(E);
    E.addEventListener("click", e => {
      const t = e.target.closest(".ft"); if (e.target.closest(".fdone")) return edit(false);
      if (e.target.closest(".fe-def")) { resetFind(true); drawEdit(); $$("input", E).forEach(c => { c.checked = true; }); tell("Back to the default."); return; }
      if (e.target.closest(".fe-set")) { D.close(); OPEN_SETTINGS("find"); return; }
      if (!t || Date.now() - drop < 300) return;   // the press that ended a drag isn't one
      const on = !!t.closest(".fe-on"), L = grid(), k = t.dataset.key, i = mine(on).indexOf(t), was = spots(); save(on ? L.filter(x => x !== k) : L.concat(k)); drawEdit(); slide(was);
      const to = mine(on)[Math.min(i, mine(on).length - 1)] || mine(!on)[0]; rove(to); to.focus({ preventScroll: true }); tell(`${TILES.get(k).n} ${on ? "taken out" : "added"}.`);
    });
    E.addEventListener("change", e => { const k = e.target.dataset.k; if (k) { SET[k] = e.target.checked; keep(); } });
    E.addEventListener("keydown", e => {
      const t = e.target.closest(".ft"), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!t || !d || e.ctrlKey || e.altKey || e.metaKey) return; e.preventDefault(); if (D._drop) return;
      const on = !!t.closest(".fe-on"), L = mine(on), i = L.indexOf(t), side = /Left|Right/.test(e.key);
      if (e.shiftKey) {
        if (!on) return; const cols = L.filter(x => x.offsetTop === L[0].offsetTop).length, to = i + (side ? d : d * cols); if (to < 0 || to >= L.length) return;
        const G = grid(), was = spots(); G.splice(to, 0, G.splice(i, 1)[0]); save(G); drawEdit(); slide(was); const n = mine(true)[to]; rove(n); n.focus({ preventScroll: true }); n.scrollIntoView({ block: "nearest" }); tell(`${TILES.get(n.dataset.key).n}: now ${to + 1} of ${G.length}.`); return;
      }
      const n = L[side ? (i + d + L.length) % L.length : beside(L, i, d, 0)]; rove(n); n.focus({ preventScroll: true }); n.scrollIntoView({ block: "nearest" });
    });
    zone(true).addEventListener("pointerdown", lift); zone(true).addEventListener("touchmove", e => { if (D._drop) e.preventDefault(); }, { passive: false });   // while a tile is held, the list stays where it is
    zone(true).addEventListener("contextmenu", e => e.preventDefault());
    D.addEventListener("close", () => { if (D._drop) D._drop(true); });
  }
  const save = L => { const s = L.join(" ") || "-"; SET.spot = s === APPS.slice(0, FIRST).map(a => a[0]).join(" ") ? "" : s; keep(); };
  const rove = t => { for (const x of $$(".ft", t.parentNode)) x.tabIndex = x === t ? 0 : -1; };   // each grid is one stop for the Tab key
  function drawEdit() {
    const L = grid(), put = (on, K) => { zone(on).innerHTML = K.map((k, i) => `<button type="button" class="ft" data-key="${k}" aria-pressed="${on}" tabindex="${i ? -1 : 0}">${tileHTML(TILES.get(k).n, TILES.get(k).icon)}<i class="ftb" aria-hidden="true">${Ic(on ? "minus" : "plus")}</i></button>`).join(""); };
    put(true, L); put(false, [...TILES.keys()].filter(k => !L.includes(k))); $(".fe-none", E).hidden = !!L.length;
  }
  const spots = () => new Map($$(".ft", E).map(t => { const r = t.getBoundingClientRect(); return [t.dataset.key, [r.left, r.top]]; }));
  function slide(was, not) { if (Motion.full()) for (const t of $$(".ft", E)) { const o = was.get(t.dataset.key), r = t.getBoundingClientRect(), x = o[0] - r.left, y = o[1] - r.top; if (t !== not && (x || y)) t.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: "none" }], { duration: 220, easing: Motion.EASE }); } }
  // a mouse lifts a tile as soon as it moves, a finger by holding it: else it scrolls
  function lift(e) {
    const t = e.target.closest(".ft"); if (!t || e.button || D._drop) return; const id = e.pointerId, x0 = e.clientX, y0 = e.clientY, touch = e.pointerType === "touch"; let x = x0, y = y0, hold = 0;
    const off = () => { clearTimeout(hold); removeEventListener("pointermove", see); removeEventListener("pointerup", off); removeEventListener("pointercancel", off); };
    const go = () => { off(); if (t.isConnected && D.open) carry(t, id, x0, y0, x, y); };
    const see = m => { if (m.pointerId !== id) return; x = m.clientX; y = m.clientY; const far = Math.hypot(x - x0, y - y0); if (touch ? far > 10 : far > 5) touch ? off() : go(); };
    addEventListener("pointermove", see); addEventListener("pointerup", off); addEventListener("pointercancel", off); if (touch) hold = setTimeout(go, 260);
  }
  function carry(t, id, x0, y0, x, y) {
    const Z = zone(true), box = $(".febody", E), r0 = t.getBoundingClientRect(), dx = x0 - r0.left, dy = y0 - r0.top; let raf = 0; t.classList.add("drag"); Z.setPointerCapture(id); haptic("press");
    const step = () => {
      const B = box.getBoundingClientRect(), s = y < B.top + 40 ? -7 : y > B.bottom - 40 ? 7 : 0, R = Z.getBoundingClientRect(); if (s) box.scrollTop += s;
      // the tile whose place the pointer is on, where that place is and not where the tile is while it slides
      const T = mine(true), over = T.find(o => o !== t && x - R.left >= o.offsetLeft - Z.offsetLeft && x - R.left < o.offsetLeft - Z.offsetLeft + o.offsetWidth && y - R.top >= o.offsetTop - Z.offsetTop && y - R.top < o.offsetTop - Z.offsetTop + o.offsetHeight);
      t.style.transform = ""; if (over) { const was = spots(); Z.insertBefore(t, T.indexOf(over) > T.indexOf(t) ? over.nextSibling : over); t.focus({ preventScroll: true }); slide(was, t); }   // a tile that changes places loses the focus
      const r = t.getBoundingClientRect(); t.style.transform = `translate(${x - dx - r.left}px,${y - dy - r.top}px) scale(1.06)`; raf = requestAnimationFrame(step);
    };
    D._drop = back => { cancelAnimationFrame(raf); drop = Date.now(); D._drop = Z.onpointermove = Z.onpointerup = Z.onpointercancel = null; const was = spots(); if (!back) save(mine(true).map(o => o.dataset.key)); drawEdit(); slide(was); const n = mine(true).find(o => o.dataset.key === t.dataset.key); rove(n); if (!back) { n.focus({ preventScroll: true }); tell(`${TILES.get(n.dataset.key).n}: now ${mine(true).indexOf(n) + 1} of ${mine(true).length}.`); } };
    Z.onpointermove = m => { if (m.pointerId === id) { x = m.clientX; y = m.clientY; } }; Z.onpointerup = m => { if (m.pointerId === id) D._drop(); }; Z.onpointercancel = m => { if (m.pointerId === id) D._drop(true); }; raf = requestAnimationFrame(step);
  }
  function open(q = "", arrange) {
    // Not over a window that waits for an answer. Settings and the shortcuts give way.
    const o = $("dialog[open]"), u = $("#upd"); if (o && !o.matches("#settings,#keys") || u && u.offsetWidth) return; if (o) o.close();
    if (DRAWER.which()) DRAWER.close();
    if (!D) make(); items(); acts(); WIDE.clear(); edit(false);
    const again = !q && !arrange && Date.now() - LEFT < 6e4; if (!again) inp.value = q;   // back within a minute, it wasn't what you were looking for: your words are still there
    D.style.removeProperty("--vh"); D.showModal(); if (arrange) edit(true); else draw(); if (again) inp.select();
    if (!again && !arrange && Motion.full()) {   // the first rows are laid down one after the other
      const o = { duration: 320, easing: Motion.EASE, fill: "backwards" }; sel.animate([{ opacity: 0 }, { opacity: 1 }], { ...o, delay: 70 });
      $$(".fgrp,.frow,.ftiles", D).slice(0, 14).forEach((e, i) => e.animate([{ opacity: 0, transform: "translate(-6px,10px)" }, { opacity: 1, transform: "none" }], { ...o, delay: 50 + i * 14 }));
    }
    setTimeout(index, 520);   // after the opening; if you type sooner, then sooner
  }
  addEventListener("resize", () => { if (D && D.open && !E || E && E.hidden && D.open) pick(at, false, true); });
  addEventListener("hashchange", () => { if (D && D.open) D.close(); });   // the browser's own Back: the search doesn't stay in front of another page
  return { open, find, answer, costs: () => [...costs()].map(([k, c]) => [k, !!c.l]) };
})();
