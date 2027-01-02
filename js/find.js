// One search for everything: lessons, problems, designs, topics, pages, settings and a few actions. app.js fetches this file when the
// search is asked for the first time (the field in the top bar, Ctrl+K or ⌘K, "/"), so a first visit doesn't pay for it.
// How it finds: every title is split into words, and each different word is kept once. What you type is compared with these few thousand
// words, not with every title, and an item takes the best mark among its words. So an answer takes a millisecond or two.
//   FIND.open("hea")   opens it, with these words in its field or empty
//   FIND.find("bfs")   the answer itself: { groups: [[kind, items, how many in all]], n, close: true if no title has all the words }
const FIND = (() => {
  // the groups: name, how many rows, and a head start for what a learner most likely wants
  const GROUPS = { lesson: ["Lessons", 6, 2.5], problem: ["Problems", 6, 0], design: ["Designs", 3, .8], topic: ["Topics", 3, 0], page: ["Pages", 4, 1.2], act: ["Actions", 3, 4], set: ["Settings", 3, .2] };
  // words that help if a title has them, but nobody means them
  const SMALL = new Set("a about an and are at be best by do does explain for from how i if in is it learn me my no not of on or so solve the to us vs we what when why with you your".split(" "));
  // what people type → what the titles say
  const SHORT = { dp: "dynamicprogramming", ll: "linkedlist", bst: "binarysearchtree", uf: "unionfind", dsu: "unionfind", pq: "priorityqueue", hld: "systemdesign", lld: "lowleveldesign", k8s: "kubernetes", js: "javascript", ts: "typescript", db: "database", ml: "machinelearning", nn: "neuralnetwork", os: "operatingsystem", cv: "resume", tc: "timecomplexity" };
  const PAGEWORDS = { course: "outline syllabus chapters contents", home: "dashboard start", arena: "all problems exercises list filter", drill: "flashcards cards review repeat", tracker: "progress statistics streak finished", coach: "chat ask help", mock: "simulation rehearse exam timer", atlas: "areas skills", cheat: "big o complexity summary", res: "links books videos channels", trends: "news", behav: "stories star tell me about", designs: "low level design" };
  const SETWORDS = { theme: "dark mode light night colours", accent: "color", icons: "color coloured colored monochrome icon", icoStr: "icons color intensity slider", ts: "font letters bigger zoom", edTheme: "dark mode light", anim: "motion", date: "countdown", full: "focus mode zen reading distraction free fullscreen only the text", fshow: "focus mode fullscreen hide bars" };
  // é is e and ² is 2. One letter stays one letter, so a place in the folded text is the same place in the title.
  const fold = s => s.toLowerCase().replace(/[^\x00-\x7f]/g, c => c.normalize("NFKD")[0]), WORD = /[a-z0-9+#]+/g;
  const split = s => fold(s).match(WORD) || [], plain = s => /[<&]/.test(s) ? s.replace(/<[^>]*>/g, "").replace(/&(gt|lt|amp);/g, (m, k) => ({ gt: ">", lt: "<", amp: "&" })[k]).trim() : s;

  let ITEMS = null, FIXED = 0, AT = new Map(), WAT = null; const WORDS = [], STEMS = [], NEAR = new Map(), SAME = new Map();
  const add = (k, to, t, x) => { const it = Object.assign({ k, to, t, also: "" }, x); ITEMS.push(it); if (to) AT.set(to, it); };
  function items() {
    if (ITEMS) return; ITEMS = [];
    for (const ch of courseChapters()) add("lesson", "ch-" + ch.no, ch.ch.n, { no: "" + ch.no, ch });
    for (const l of courseLessons()) add("lesson", "c-" + l.c.id, l.c.n, { no: l.num, l });
    for (const p of sortedPB) add("problem", "solve-" + p.id, p.t, { p });
    for (const d of DES) add("design", "d-" + d.id, d.t, { also: "lld low level design" });
    for (const t of TOPICS) add("topic", "t-" + t.id, t.n, { tp: t, also: "dsa topic" });
    for (const d of DOMS) add("topic", "dom-" + d.id, d.n, { dom: d, also: "tech map area" });
    for (const [id, n] of VIEWS) add("page", id, n, { also: "page " + (PAGEWORDS[id] || "") });
    for (const [tab, , name, rows] of SETTABS) rows.forEach(([k, t, help, , opt, , group], row) => add("set", "", plain(t || group || name), { tab, name, el: $$(`#set-body [data-tab="${tab}"] .setg>.srow`)[row], also: plain(`${SETWORDS[k] || ""} ${help || ""} ${Array.isArray(opt) ? opt.map(o => o.slice(1).join(" ")).join(" ") : ""}`) }));
    FIXED = ITEMS.length;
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


  function find(q) {
    index(); const W = ask(q), must = W.filter(x => !SMALL.has(x.w)).length, by = {}; let least = must ? Math.floor(must / 2) : 0, n = 0;
    if (!W.length) return { groups: [], n, W };   // only signs, or letters of another alphabet
    for (const x of W) { x.dot = x.w.includes("."); x.N = near(x.dot ? "" : x.w); x.small = must > 0 && SMALL.has(x.w); }
    ITEMS.forEach((it, i) => {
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
      cov = Math.min(1, cov / (it.hl || 1)); s += 2 * cov + (cov === 1 && !miss && it.k !== "topic" ? 3 : 0) + GROUPS[it.k][2] + (it.p ? .9 - it.p.pr * .2 : it.ch ? .3 : 0);
      (by[it.k] = by[it.k] || []).push({ it, s, i }); n++;
    });
    const groups = Object.keys(GROUPS).filter(k => by[k]).map(k => [k, by[k].sort((a, b) => b.s - a.s || a.i - b.i)]).sort((a, b) => b[1][0].s - a[1][0].s);
    return { groups: groups.map(([k, L]) => [k, L.map(x => x.it), L.length]), n, close: least > 0, W };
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
  function note({ l, ch, p, dom, name, w }, W) {
    if (p) return ["df", DFN[p.d]];
    if (ch) return ["", ch.ls.length + " lessons"];
    if (!l) return ["", dom ? "Tech map" : name];
    const x = (W || []).find(x => !x.small && !x.num && !w.some(k => x.N[k])), g = x && (l.c.gl || []).find(g => split(plain(g[0])).some(v => x.N[WAT.get(v)] > 2));
    return g ? ["", "explains " + plain(g[0])] : ["fw", l.ch.ch.n];
  }
  // A row reads like a line of an index: the mark, the name, a note, and at the right the lesson's number.
  function rowHTML(it, W, i) {
    const [m, said] = mark(it), [cls, n] = note(it, W), no = lessonNo(it), hit = W && !it.p && W.some(x => x.num && number(no, x.w));
    return `<${it.to ? `a href="#${it.to}"` : `button type="button"`} class="frow${it.more ? " fmore" : ""}" id="fo${i}" role="option" aria-selected="false" tabindex="-1">${m}<span class="fn">${marked(it.t, W)}${said}</span>${n ? ` <span class="fm ${cls}">${esc(n)}</span>` : ""}${no ? ` <span class="fno">${hit ? `<mark>${no}</mark>` : no}</span>` : ""}</${it.to ? "a" : "button"}>`;
  }

  let D = null, inp, list, sel, SHOWN = [], at = 0, LEFT = 0, WIDE = new Set(), live = 0;
  function make() {
    D = document.createElement("dialog"); D.id = "find"; D.className = "find"; D.setAttribute("aria-label", "Search");
    D.innerHTML = `<div class="fbar"><button type="button" class="icon fback" aria-label="Close the search">${Ic("back")}</button>${Ic("search")}
<input type="text" id="find-q" role="combobox" aria-expanded="true" aria-controls="find-list" aria-autocomplete="list" aria-label="Search lessons, problems and pages" placeholder="Search lessons, problems, pages" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" maxlength="80" autofocus>
<button type="button" class="icon fclear" aria-label="Clear the field" hidden>${Ic("close")}</button><button type="button" class="fesc" aria-label="Esc: close the search"><kbd aria-hidden="true">Esc</kbd></button></div>
<div class="flist" id="find-list" role="listbox" aria-label="Results"><div class="fsel" aria-hidden="true"></div><div class="fgs"></div></div>
<div class="ffoot" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> choose</span><span><kbd>↵</kbd> open</span><span class="fcount"></span></div><div class="vh" role="status"></div>`;
    document.body.append(D); [inp, list, sel] = ["#find-q", ".flist", ".fsel"].map(s => $(s, D));
    inp.addEventListener("input", () => { WIDE.clear(); draw(); });
    D.addEventListener("click", e => {
      const a = e.target.closest(".frow");
      if (e.target === D || e.target.closest(".fback,.fesc")) D.close();
      else if (e.target.closest(".fclear")) { inp.value = ""; inp.focus(); draw(); }
      else if (a && !(a.href && (e.ctrlKey || e.metaKey || e.shiftKey))) { e.preventDefault(); go(SHOWN[+a.id.slice(2)], e.clientX, e.clientY); }
    });
    list.addEventListener("mousedown", e => e.preventDefault());   // the field keeps the focus
    list.addEventListener("touchmove", () => { if (document.activeElement === inp) inp.blur(); }, { passive: true });   // reading on: the keyboard makes room
    let px = 0, py = 0; list.addEventListener("pointermove", e => {   // only a mouse that really moves chooses, not one that lies where the rows appear
      if (e.pointerType === "touch" || px === e.clientX && py === e.clientY) return; px = e.clientX; py = e.clientY;
      const a = e.target.closest(".frow"), i = a ? +a.id.slice(2) : at; if (i !== at) pick(i, true, true);
    });
    D.addEventListener("keydown", e => {
      if (e.isComposing) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); D.close(); return; }   // it closes the search and nothing else: code that runs goes on
      const n = SHOWN.length; if (e.target !== inp || !n || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
      const to = { ArrowDown: at + 1, ArrowUp: at - 1 + n, PageDown: Math.min(at + 7, n - 1), PageUp: Math.max(at - 7, 0), Home: 0, End: n - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); pick(to % n, true); }
      else if (e.key === "Enter") { e.preventDefault(); const r = row(at).getBoundingClientRect(); go(SHOWN[at], r.left + 60, r.top + r.height / 2); }
    });
    // iPhones lay their keyboard over the page: the sheet ends where the keyboard begins
    if (window.visualViewport) visualViewport.addEventListener("resize", () => { if (D.open) D.style.setProperty("--vh", visualViewport.height + "px"); });
  }
  const row = i => $("#fo" + i, D);
  function pick(i, glide, mouse) {
    const old = row(at), a = row(i); if (old) old.setAttribute("aria-selected", "false"); at = i; if (!a) return;
    a.setAttribute("aria-selected", "true"); inp.setAttribute("aria-activedescendant", a.id);
    sel.classList.toggle("cut", !glide); sel.style.height = a.offsetHeight + "px"; sel.style.transform = `translateY(${a.offsetTop}px)`;
    if (!mouse) { if (i) a.scrollIntoView({ block: "nearest" }); else list.scrollTop = 0; }
  }
  // what can be done from here
  function acts() {
    const nx = nextLesson(), dark = document.documentElement.dataset.theme === "dark", sync = $("#sync-btn"), L = [];
    if (nx) L.push(["play", `Continue with ${nx.num} ${nx.c.n}`, "next lesson resume learn", () => { location.hash = "c-" + nx.c.id; }]);
    L.push(["dice", "A random problem you haven't solved", "surprise unsolved exercise", () => { const u = sortedPB.filter(p => !solved[p.id] && curView !== "solve-" + p.id), v = u.filter(p => p.pr <= 2), P = v.length ? v : u.length ? u : sortedPB; location.hash = "solve-" + P[Math.floor(Math.random() * P.length)].id; }, 1],
      ["write", "Edit your path", "choose chapters order plan personal customise goal", () => editPath()],
      ["drill", "Start the question drill", "flashcards review cards", () => { location.hash = "drill"; }, 1],
      [dark ? "sun" : "moon", dark ? "Switch to light" : "Switch to dark", "dark light mode night theme colours look", (x, y) => Motion.swap(() => { const t = SET[dark ? "themeL" : "themeD"], sys = matchMedia("(prefers-color-scheme: dark)").matches; SET[dark ? "themeD" : "themeL"] = SET.theme; SET.theme = t && (t !== "system" || sys !== dark) ? t : dark ? "light" : "dark"; saveSettings(); }, x, y), 1],
      [FOCUS.on ? "shrink" : "expand", FOCUS.on ? "Leave full screen" : "Full screen", "only the page focus mode zen reading distraction free fullscreen hide everything", () => FOCUS.set(!FOCUS.on)],
      ["set", "Open settings", "preferences options", () => OPEN_SETTINGS(), 1],
      ["keys", "Keyboard shortcuts", "keys hotkeys", () => $("#keys").showModal()]);
    if (sync && !sync.hidden) L.push(["sync", "Sync with my other devices", "now save cloud account", () => sync.click()]);
    ITEMS.length = FIXED; for (const [icon, t, also, run, quick] of L) add("act", "", t, { icon, also: "action " + also, run, quick, say: t.replace(/ with \d.*/, "") });
    if (WAT) ITEMS.slice(FIXED).forEach(words); NEAR.clear();
  }
  // before you type: the way on, where you were last, and a few actions
  function start() {
    const nx = nextLesson(), cur = (curView || "").split("/")[0], ids = [], put = h => { h = h.split("/")[0]; if (h !== cur && h !== next && AT.has(h) && !ids.includes(h)) ids.push(h); };
    const next = nx && "c-" + nx.c.id, G = [];
    if (nx && next !== cur) G.push([lessonInfo(nx.c.id).i || progOf(nx.c).S.f ? "Continue" : "Start here", [AT.get(next)]]);
    HIST.s.map(e => e.h).reverse().forEach(put); Object.keys(cst).filter(id => cst[id].o > 1).sort((a, b) => cst[b].o - cst[a].o).slice(0, 8).forEach(id => put("c-" + id));
    if (ids.length < 2) G.push(["Pages", ["course", "home", "arena", "tracker"].filter(id => id !== cur).map(id => AT.get(id))]); else G.push(["Last visited", ids.slice(0, 4).map(id => AT.get(id))]);
    G.push(["Actions", ITEMS.filter(it => it.quick)]); return G;
  }
  function draw() {
    const q = inp.value.trim(), R = q ? find(q) : null, W = R && R.W; let G = [], top = "", i = 0;
    $(".fclear", D).hidden = !inp.value;
    if (!R) G = start();
    else {
      for (const [k, L, n] of R.groups) {
        const cap = WIDE.has(k) ? 80 : R.groups.length === 1 ? 12 : GROUPS[k][1], rows = L.slice(0, cap);
        const all = k === "problem" && q.length > 2 ? inArena(q) : 0, more = x => rows.push(Object.assign({ k: "act", more: 1 }, x));
        if (all > rows.length) more({ icon: "arena", t: `All ${nf(all)} problems with “${q}” in their name`, run: () => arena(q) });
        else if (n > rows.length && q.length > 2 && cap < 80) more({ icon: "more", t: `${nf(n - rows.length)} more ${GROUPS[k][0].toLowerCase()}`, wide: k });
        G.push([GROUPS[k][0], rows]);
      }
      if (R.close) top = `<p class="fnote">Nothing has all of these words. This comes close:</p>`;
      if (!R.n) { top = `<div class="fnone"><svg viewBox="0 0 96 96" aria-hidden="true"><path d="${LEAVES[0]}"/><path d="${LEAVES[1]}"/></svg><b>Nothing here is called “${esc(q)}”</b><p>Try one word of it, or a word that means the same.</p></div>`;
        G = [["", [{ k: "act", icon: "arena", t: `Look for “${q}” in the practice arena`, run: () => arena(q) }, { k: "act", icon: "course", t: "See everything the course teaches", run: () => { location.hash = "course"; } }]]]; }
    }
    SHOWN = G.flatMap(g => g[1]);
    $(".fgs", D).innerHTML = top + G.filter(g => g[1].length).map(([name, L]) => `<div role="group"${name ? ` aria-label="${name}"><div class="fgrp" aria-hidden="true">${name}</div>` : ">"}${L.map(it => rowHTML(it, R && R.n && !it.more ? W : null, i++)).join("")}</div>`).join("");
    at = 0; pick(0);
    const n = R ? R.n : 0, say = R ? n ? nf(n) + (n === 1 ? " result" : " results") : "Nothing found" : ""; $(".fcount", D).textContent = n ? say : "";
    clearTimeout(live); live = setTimeout(() => { $("[role=status]", D).textContent = say; }, 500);   // read out when you pause, not after every letter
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
    while (r.hidden) r = r.previousElementSibling;   // it waits for another setting: that one is shown
    r.scrollIntoView({ block: "center" }); const c = $("button,input", r); if (c) c.focus({ preventScroll: true });
    if (Motion.some()) r.animate([{ backgroundColor: "var(--acsoft)" }, { backgroundColor: "transparent" }], { duration: 1400, easing: "ease-in" });
  }
  function go(it, x, y) {
    if (it.wide) { const i = at, y = list.scrollTop; WIDE.add(it.wide); draw(); list.scrollTop = y; pick(i); return; }
    D.close(); if (it.k === "set") { setting(it); return; } if (it.run) { it.run(x, y); return; }
    LEFT = Date.now(); if (location.hash.slice(1) !== it.to) location.hash = it.to;
  }
  function open(q = "") {
    // Not over a window that waits for an answer. Settings and the shortcuts give way.
    const o = $("dialog[open]"), u = $("#upd"); if (o && !o.matches("#settings,#keys") || u && u.offsetWidth) return; if (o) o.close();
    if (DRAWER.which()) DRAWER.close();
    if (!D) make(); items(); acts(); WIDE.clear();
    const again = !q && Date.now() - LEFT < 6e4; if (!again) inp.value = q;   // back within a minute, it wasn't what you were looking for: your words are still there
    D.style.removeProperty("--vh"); D.showModal(); draw(); if (again) inp.select();
    if (!again && Motion.full()) {   // the first rows are laid down one after the other
      const o = { duration: 320, easing: Motion.EASE, fill: "backwards" }; sel.animate([{ opacity: 0 }, { opacity: 1 }], { ...o, delay: 70 });
      $$(".fgrp,.frow", D).slice(0, 14).forEach((e, i) => e.animate([{ opacity: 0, transform: "translate(-6px,10px)" }, { opacity: 1, transform: "none" }], { ...o, delay: 50 + i * 14 }));
    }
    setTimeout(index, 520);   // after the opening; if you type sooner, then sooner
  }
  addEventListener("hashchange", () => { if (D && D.open) D.close(); });   // the browser's own Back: the search doesn't stay in front of another page
  return { open, find };
})();
