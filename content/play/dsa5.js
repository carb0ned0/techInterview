// ==== dsa.trie ====
// Tries: names stored as paths of letters. Type letters and only the names below that place are left.
(() => {
  const BANK = ["ana", "andy", "an", "bo", "ben", "bea", "amy", "dan"];
  const up = w => w[0].toUpperCase() + w.slice(1), c = t => `<code>${t}</code>`, cnt = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], spell = w => w.split("").join("-");
  const make = words => { const root = {}; for (const w of words) { let n = root; for (const ch of w) n = n[ch] = n[ch] || {}; n.$ = true; } return root; };
  const node = (root, p) => { let n = root; for (const ch of p) { n = n[ch]; if (!n) return null; } return n; };
  const collect = (n, path, out) => { if (n.$) out.push(path); for (const ch of Object.keys(n).sort()) if (ch !== "$") collect(n[ch], path + ch, out); return out; };
  const complete = (words, p) => { const n = node(make(words), p); return n ? collect(n, p, []) : []; };
  const paths = words => [...new Set(words.flatMap(w => [...w].map((_, i) => w.slice(0, i + 1))))];
  const letters = words => [...new Set(words.join(""))].sort();
  // the letters typed after a press, the same rule for the picture and for the check in Python
  const press = (typed, k) => k === "del" ? typed.slice(0, -1) : k.startsWith("to:") ? k.slice(3) : typed.length < 6 ? typed + k.slice(1) : typed;
  PLAY({
    id: "dsa.trie",
    name: { e: "How does a phone find names while you type?", c: "A trie: words that share their beginnings" },
    aim: { e: "See how a phone finds all names with the same beginning, without reading the others.", c: "Find all words with a prefix in as many steps as the prefix has letters." },
    link: { e: "Each letter is a node of a tree. Names that begin alike share the first nodes: that's a trie. What you type is the prefix, and a card marks where a word ends.", c: "A trie stores a shared prefix once. Walking to a prefix takes one step per letter, and exactly the words below that node start with it." },
    story: { e: "Your phone keeps every name as a path of letters. Names that begin the same way walk the same path first.", c: "Each node is a dict from a letter to a child node. " + c('"$"') + " marks the end of a word." },
    task: { e: "Find out how many letters each name adds to the tree, and which names are left while you type.", c: "Find out how many nodes each word adds, and what <code>complete</code> returns." },
    press: { e: "Press a letter in the tree to type the way to it, or the start to delete everything.", c: "Press a node to make its path the prefix, or the root to clear the prefix." },
    watch: { e: "How much of the tree turns pale with each letter that you type.", c: "How much of the trie turns pale with each letter on the way to the prefix." },
    got: ({ words, prefix }) => node(make(words), prefix)
      ? { e: "Names that begin the same way share the start of their path. So each letter you type is one step, and everything beside your path is out without being read. A card marks where a name ends.", c: "A trie stores a shared prefix only once. One walk of O(L) finds its node, and exactly the words below it match. The others are never compared. " + c('"$"') + " says which prefixes are words themselves." }
      : { e: "Names that begin the same way share the start of their path. When no path goes on with your next letter, nobody starts like that, however many names the phone keeps.", c: "A trie stores a shared prefix only once. As soon as a letter isn't in " + c("node") + ", no word has this prefix. That takes O(L) at most, however many words there are." },
    quiz: { q: { e: "You want every name that ends with \"na\". How much does the tree of letters help?", c: "You need every word that ends with \"na\". How much does this trie help?" },
      opts: [{ e: "A lot: you type \"na\" and take only two steps", c: "A lot: complete(\"na\") returns them" }, { e: "A lot: the cards show where names end", c: "A lot: \"$\" marks every ending" }, { e: "Little: you have to walk every path", c: "Little: you visit every node" }], a: 2,
      why: { e: "The tree is arranged by how names begin. Names with the same ending can hang anywhere in it, so no branch can be left out. A second tree, with every name written backwards, makes it quick again.", c: "A trie groups words by prefix. Words that end with \"na\" can hang in any branch, so none can be skipped. The usual way out: insert every word reversed into a second trie and ask that one for \"an\"." } },
    start: { words: ["ana", "andy", "an", "bo", "ben"], prefix: "and" },
    inputs: [
      { k: "words", n: { e: "Names in the phone", c: "words" }, t: "list", raw: true, max: 60 },
      { k: "prefix", n: { e: "Letters you type first", c: "prefix" }, t: "text", max: 6 },
    ],
    fix(n) { n.words = [...new Set(n.words.map(w => w.toLowerCase()))]; n.prefix = n.prefix.trim().toLowerCase(); return n; },
    check: ({ words, prefix }) => !words.length ? "Keep at least one name in the phone." : words.length > 8 ? "There is room for 8 names. Take one out first." : words.some(w => !/^[a-z]{1,5}$/.test(w)) ? "Use names of 1 to 5 letters, a to z only." : prefix.length > 6 ? "Type 6 letters at most." : !/^[a-z]*$/.test(prefix) ? "Type letters from a to z only." : "",
    turn: { inp: { words: ["dan", "dana", "bo", "bea", "ben"], prefix: "be" }, e: "Other names in the phone. How many new letters does each one need, and who is left after \"be\"?", c: "Other words. How many nodes does each insert create, and what does complete(\"be\") return?" },
    tries: [
      { n: { e: "Nobody starts like that", c: "A prefix that isn't there" }, inp: { words: ["ana", "andy", "bo", "ben"], prefix: "ax" } },
      { n: { e: "Names inside names", c: "Words inside words" }, inp: { words: ["annie", "anni", "ann", "an"], prefix: "ann" } },
      { n: { e: "Names that share nothing", c: "No shared prefix" }, inp: { words: ["leo", "mia", "tom", "zoe"], prefix: "m" } },
    ],
    random(r) { const w = BANK.concat("dana", "bob").sort((a, b) => a < b ? -1 : 1).filter(() => r() < .55).slice(0, 7), words = w.length ? w : ["ana", "amy"], x = words[Math.floor(r() * words.length)]; return { words, prefix: r() < .15 ? x[0] + "x" : x.slice(0, 1 + Math.floor(r() * x.length)) }; },
    hint: { e: "Open <b>Details</b> to see all names above the tree: press one to put it in or take it out.", c: "Open <b>Details</b> to see all words above the tree: press one to insert it or leave it out." },
    code: R`class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True

    def complete(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node:
                return []
            node = node[ch]
        return self.collect(node, prefix, [])

    def collect(self, node, path, found):
        if "$" in node:
            found.append(path)
        for ch in sorted(node):
            if ch != "$":
                self.collect(node[ch], path + ch, found)
        return found`,
    run({ words, prefix }, add) {
      const s = { n: 0, now: null, fresh: [], typed: "", dead: false, found: null, phase: "in" };
      add(3, s, "No name is in the phone yet. One by one, each of these becomes a path of letters, from the top down. See what happens when two begin the same way.", `The root is an empty dict. ${c("insert")} will add one node per letter, but only where that node doesn't exist yet.`);
      let asked = 0;
      words.forEach((w, i) => {
        const before = paths(words.slice(0, i)), fresh = paths([w]).filter(p => !before.includes(p)), old = w.length - fresh.length; let ask = null;
        if (i && old && asked < 2 && (fresh.length || w.length > 1)) {
          asked++; const o = [...new Set([fresh.length, w.length, fresh.length ? 0 : 1, 1])].slice(0, 3).sort((a, b) => a - b);
          ask = { q: { e: `Next is ${up(w)}. How many new letters does the tree need?`, c: `Next is insert("${w}"). How many new nodes does it create?` }, opts: o.map(x => ({ e: x ? String(x) : "None", c: String(x) })), a: o.indexOf(fresh.length), why: { e: `The path ${spell(w.slice(0, old))} is there already. ${fresh.length ? "Only the rest is new." : "The name just needs a card at the end of it."}`, c: `${c(`"${w.slice(0, old)}"`)} exists already, so ${c("setdefault")} walks through it. ${fresh.length ? "Only the rest is created." : `Only the ${c('"$"')} is added.`}` } };
        }
        s.n = i + 1; s.now = w; s.fresh = fresh;
        add([6, 7, 8, 9], s, `${old && fresh.length ? `${up(w)} walks along ${spell(w.slice(0, old))} for free, then adds ${cnt(fresh.length, "letter")}.` : fresh.length ? `Nobody here starts with "${w[0]}" yet, so ${up(w)} gets a new path.` : `All letters of ${up(w)} are there already, so nothing is added to the path.`} ${i === 0 ? "The card shows that <b>a name ends here</b>." : !fresh.length ? "Only a card is new: a name ends here too." : "At its end hangs a card."}`,
          `${fresh.length ? `${cnt(fresh.length, "new node")}${old ? `, and ${old} shared with earlier words` : ""}.` : "No new node: every letter exists already."} ${i === 0 ? `${c('node["$"] = True')} says that a word ends at the last node.` : !fresh.length ? `Without its ${c('"$"')} nobody could tell this word from the beginning of a longer one.` : `The last one gets its ${c('"$"')}.`}`, ask);
      });
      s.now = null; s.fresh = []; s.phase = "walk";
      const root = make(words), known = node(root, prefix);
      let ok = "";
      for (const ch of prefix) {
        const n = node(root, ok), hit = !!n[ch], was = collect(n, ok, []).length; s.typed += ch;
        if (!hit) { s.dead = true; s.found = []; add(ok ? [13, 14, 15] : [12, 13, 14, 15], s, `You type "${ch}", but no path goes on with "${ch}" here. So no name starts with "${s.typed}", and the phone knows it without reading a single name.`, `${c(`"${ch}" not in node`)}, so it returns ${c("[]")} at once. No word starts with ${c(`"${s.typed}"`)}.`); break; }
        ok += ch; const left = collect(node(root, ok), ok, []).length, gone = was - left;
        add(ok.length > 1 ? [13, 14, 16] : [12, 13, 14, 16], s, `You type "${ch}" and go one step down. ${gone ? `${cnt(gone, ok.length > 1 ? "more name" : "name")} can't fit any longer, and the phone didn't have to read ${gone === 1 ? "it" : "them"}.` : ok.length > 1 ? "All names that were left go this way, so none drops out." : "Every name begins like this, so all are still possible."}`,
          `${c(`node = node["${ch}"]`)}. ${gone ? `${cnt(gone, "word")} dropped out without being compared.` : "No word drops out here."} ${left} still ${left === 1 ? "has" : "have"} the prefix ${c(`"${ok}"`)}.`);
      }
      if (!s.dead) {
        const F = complete(words, prefix), self = known.$; s.found = F; s.phase = "found";
        const wrong = self ? F.filter(x => x !== prefix) : [prefix].concat(F), above = words.filter(w => prefix.startsWith(w) && w !== prefix), third = above.length ? above.concat(F) : words.filter(w => !F.includes(w)).slice(0, 2);
        const L = [wrong, F, third].filter((x, i, A) => x.length && A.findIndex(y => y.join() === x.join()) === i), three = L.length > 1 && prefix;
        add(self ? [17, 20, 21, 22] : [17, 20, 22], s, `${prefix ? `All names below this place start with "${prefix}": ${and(F.map(up))}.` : "You typed nothing, so every name fits."} ${self ? `${up(prefix)} itself counts too, because a card hangs right here.` : prefix ? `"${up(prefix)}" isn't a name in this phone: there is no card at that letter, the path only passes through.` : ""}`,
          `${c("collect")} visits every node below and keeps the paths that have ${c('"$"')}: ${c(JSON.stringify(F))}. ${self ? `${c(`"${prefix}"`)} has one itself.` : `${c(`"${prefix}"`)} has none, so it is only a prefix.`}`,
          three ? { q: { e: `You typed "${prefix}". Which names does the phone suggest?`, c: `What does complete("${prefix}") return?` }, opts: L.map(x => ({ e: x.map(up).join(", "), c: JSON.stringify(x) })), a: L.indexOf(F), why: { e: self ? "The card at this letter counts, and so do all cards further down." : "Only a card makes it a name. Look at the place where you stand and everything below it.", c: self ? `The node has ${c('"$"')} itself, and ${c("collect")} also looks at everything below.` : `The node has no ${c('"$"')}, so the prefix itself isn't a word. Only the marked nodes below it are.` } } : null);
      }
      s.phase = "end";
      add(null, s, `${ok.length ? cnt(ok.length, "step") + " down the tree" : "No step at all"}: that would be the same with a million names in the phone, because names beside your path are never read.`, `Walking to the prefix takes one step per letter, O(L), however many words are stored. Only collecting depends on how much is below.`);
      return s.found;
    },
    acts(s, { inp }) {
      const L = letters(inp.words), k = ["x", "q", "z"].find(x => !L.includes(x)) || "x";
      return [{ k: "del", n: { e: "Delete a letter", c: "Drop a letter" }, ic: "back", off: !s.typed }, { k: "+" + k, n: `Type "${k}"`, ic: "plus", off: s.dead || s.typed.length >= 6 }];
    },
    act(s, k, add, { words }) {
      const t = s.typed = press(s.typed, k), root = make(words); let ok = ""; while (ok.length < t.length && node(root, ok + t[ok.length])) ok += t[ok.length];
      s.phase = "found"; s.now = null; s.fresh = []; s.dead = ok.length < t.length; s.found = s.dead ? [] : collect(node(root, t), t, []); s.n = words.length;
      const F = s.found, self = F[0] === t;
      if (s.dead) return add([12, 13, 14, 15], s, `After ${ok ? `"${ok}"` : "the start"} no path goes on with "${t[ok.length]}". Nobody is called that, so press Delete to go back up.`, `${c(`"${t[ok.length]}" not in node`)} after ${ok.length} ${ok.length === 1 ? "letter" : "letters"}, so ${c(`complete("${t}")`)} returns ${c("[]")}.`);
      if (!t) return add([12, 13, 17, 20, 22], s, "Nothing is typed, so you are at the top and every name is still possible.", `The prefix is empty: ${c("collect")} starts at the root and returns every word.`);
      add(self ? [12, 13, 14, 16, 17, 20, 21, 22] : [12, 13, 14, 16, 17, 20, 22], s,
        `${F.length === 1 ? `Only ${up(F[0])} is left.` : `${F.length} names are below this place.`} ${self ? `There is a card at this letter, so ${up(t)} is a name${F.length > 1 ? ", and longer names go on from it" : ""}.` : `There is no card at this letter, so "${up(t)}" is only the beginning of ${F.length === 1 ? "a name" : "names"}.`}`,
        `${c(`complete("${t}")`)} takes ${cnt(t.length, "step")} down, then collects ${cnt(F.length, "word")}. ${self ? `The node has ${c('"$"')}, so the prefix is a word itself.` : `No ${c('"$"')} at this node: only a prefix.`}`);
    },
    draw(s, { inp, code }) {
      const W = inp.words, all = paths(W), root = make(W), inn = W.slice(0, s.n), have = new Set(paths(inn)), t = s.typed, NM = w => code ? w : up(w);
      const kids = k => { const p = k.slice(1), n = k[0] === "$" ? {} : node(root, p); return Object.keys(n).sort().map(ch => ch === "$" ? "$" + p : "p" + p + ch); };
      const deep = Math.max(...W.map(w => w.length)), dy = deep > 4 ? 41 : 45, pos = PLAYER.layTree("p", kids, { top: 17, dy, pad: 27, gap: 84 });
      // name cards next to each other must not touch
      const row = Object.keys(pos).filter(k => k[0] === "$").map(k => pos[k]), near = Math.min(99, ...row.flatMap(p => row.filter(q => q !== p && Math.abs(q[1] - p[1]) < 9).map(q => Math.abs(q[0] - p[0]))));
      let ok = ""; while (ok.length < t.length && all.includes(ok + t[ok.length])) ok += t[ok.length];
      const on = p => t.length && ok.startsWith(p), below = p => p.startsWith(ok) && !s.dead, typing = s.phase !== "in";
      const cls = p => !typing ? (s.fresh.includes(p) ? "on" : s.now && s.now.startsWith(p) ? "seen" : "") : p === ok && !s.dead && t ? "on" : on(p) ? "seen" : below(p) ? "" : "dim";
      const nodes = [{ k: "p", x: pos.p[0], y: pos.p[1], v: code ? "root" : "start", box: true, bw: 52, tap: "to:", lbl: "Start: delete everything typed", cls: typing && t ? "seen" : "" }];
      const edges = [];
      for (const p of all) if (have.has(p)) { nodes.push({ k: "p" + p, x: pos["p" + p][0], y: pos["p" + p][1], v: p[p.length - 1], r: 17, tap: "to:" + p, lbl: `Type ${p}`, cls: cls(p) }); edges.push({ a: "p" + p.slice(0, -1), b: "p" + p, cls: typing ? on(p) ? "on" : below(p) ? "" : "dim" : s.now && s.now.startsWith(p) ? "on" : "" }); }
      for (const w of inn) { const q = pos["$" + w], hit = s.found && s.found.includes(w); nodes.push({ k: "$" + w, x: q[0], y: q[1] - 4, v: code ? "$" : up(w), box: true, bw: code ? 26 : Math.min(near - 4, Math.max(36, w.length * 7.6 + 9)), tap: "to:" + w, lbl: `Type ${w}`, cls: hit ? "ok" : typing ? (w.startsWith(ok) && !s.dead ? "" : "dim") : w === s.now ? "on" : "" }); edges.push({ a: "p" + w, b: "$" + w, cls: typing && !(w.startsWith(ok) && !s.dead) ? "dim" : "" }); }
      if (!inn.length && !typing) { const many = Math.min(4, W.length), rows = Math.ceil(W.length / many); W.forEach((w, i) => { const r = Math.floor(i / many), wide = Math.min(many, W.length - r * many); nodes.push({ k: (code ? "w" : "$") + w, x: 180 + (i - r * many - (wide - 1) / 2) * 78, y: 17 + dy * (deep + 2) / 2 + (r - (rows - 1) / 2) * 48, v: NM(w), box: true, bw: 62 }); }); }   // the names that wait, before the tree grows
      const shown = BANK.concat(W.filter(w => !BANK.includes(w))).filter((w, i, A) => W.includes(w) || i < 8 && A.length - W.filter(x => !BANK.includes(x)).length <= 8).slice(0, 16), bank = shown.length > 8 ? W.concat(BANK.filter(w => !W.includes(w))).slice(0, 8) : shown;
      return [
        { t: "cells", k: "bank", more: true, can: code ? "Press a word to insert it or leave it out" : "Press a name to put it in or take it out", cap: code ? "words" : "Names in the phone", items: bank.map(w => ({ k: w, v: NM(w), tap: "w:" + w, lbl: `${W.includes(w) ? "Take out" : "Put in"} ${NM(w)}`, cls: !W.includes(w) ? "dim" : w === s.now ? "on" : inn.includes(w) ? "seen" : "wait" })) },
        { t: "graph", k: "tree", can: code ? "Press a node to make its path the prefix" : "Press a letter to type the way to it", h: 17 + dy * (deep + 1) + 16, mw: 480, alt: "A tree of letters. Each path from the top spells a name", nodes, edges },
        !typing && !code && { t: "cells", k: "typed", cap: inn.length < W.length ? `In the phone. Next name: ${up(W[inn.length])}` : "In the phone", items: [{ k: "phone", pic: "phone", v: cnt(inn.length, "name"), sub: "saved", cls: "on" }] },
        !typing && code && { t: "vars", k: "typed", items: [["next call", inn.length < W.length ? `insert("${W[inn.length]}")` : `complete("${inp.prefix}")`]] },
        !typing ? { t: "vars", k: "v", more: true, items: [[code ? "len(word), all words" : "Letters in all names", inn.join("").length], [code ? "nodes" : "Letters in the tree", have.size]] }
          : code ? { t: "vars", k: "typed", items: [["prefix", t ? `"${t}"` : '""'], ["found", !s.found ? "..." : s.found.length ? s.found.join(", ") : "[]", s.found && s.found.length ? "ok" : s.found ? "bad" : ""]] }
          : { t: "cells", k: "typed", cap: s.found ? "What you typed, and who the phone suggests" : "What you typed", items: [{ k: "phone", pic: "phone", v: t || "nothing", sub: "typed", cls: "on" }, ...(!s.found ? [] : s.found.length ? s.found.map(w => ({ k: "n" + w, pic: "person", v: up(w), cls: "ok" })) : [{ k: "nobody", v: "nobody", cls: "bad" }])] },
      ];
    },
    tap(k, s, inp) {
      if (k.startsWith("to:")) return { act: k };
      const w = k.slice(2); inp.words = inp.words.includes(w) ? inp.words.filter(x => x !== w) : inp.words.concat(w); return { inp };
    },
    goals: [
      { n: { e: "Type a whole name that has longer names below it", c: "Find a prefix that is a word itself and has longer words below it" }, ok: x => !!x.s.found && x.s.found.length > 1 && x.s.found[0] === x.s.typed, by: { acts: ["del"] },
        hint: { e: "Look for a card at a letter where the path still goes on.", c: "Look for a \"$\" at a node that has other children too." }, how: { e: "It deletes the d, so \"an\" is typed. An has a card at this letter, and Ana and Andy are further down the same path.", c: "It drops the \"d\". The node for \"an\" has a \"$\", so An is a word, and below it are \"ana\" and \"andy\"." } },
      { n: { e: "Make a list of 6 names or more that needs only 8 letters in the tree", c: "Store 6 words or more in a trie with at most 8 nodes" }, ok: x => x.inp.words.length >= 6 && x.s.n === x.inp.words.length && paths(x.inp.words).length <= 8, by: { inp: { words: ["an", "ana", "andy", "ann", "anna", "ani"], prefix: "ann" } },
        hint: { e: "Under \"Names in the phone\", use short names that all begin alike.", c: "Under \"words\", use short words with the same prefix." }, how: { e: "It takes An, Ana, Andy, Ann, Anna and Ani. All of them share the letters a-n, and shared letters count only once. So 8 letters are enough.", c: "an, ana, andy, ann, anna and ani share the nodes of \"an\". Only a, d, y, n, a and i are added below it: 8 nodes." } },
      { n: { e: "Take two right steps, then type a letter that leads nowhere", c: "Match two letters, then fall off the trie at the third" }, ok: x => x.s.dead && x.s.typed.length === 3 && paths(x.inp.words).includes(x.s.typed.slice(0, 2)), by: { acts: ["del", "+x"] },
        hint: { e: "When two letters are typed, use the button that types a letter which nobody has.", c: "At depth 2, add a letter that isn't in the node." }, how: { e: "It deletes the d, so \"an\" is left, and then it types x. No path goes on with x there, so nobody's name begins like that.", c: "\"an\" is found, but \"x\" isn't in that node. So complete(\"anx\") returns [] without comparing any word." } },
    ],
    think: ["\"Starts with\" in a question is the signal for a trie. If you only ask \"is this exact word there?\", a set is simpler.", "Ask what the words <b>share</b>. Shared beginnings are stored once and checked once.", "Always mark where a word ends. The beginning of a word is not a word yet.", "You can note more at each letter, such as how many words pass through it. Then \"how many start with this?\" needs no collecting."],
    life: ["Suggestions while you type, in a search box or a contact list, can be found this way.", "Internet routers look for the longest beginning of an address that they know. Many do it with a packed kind of trie.", "Dialling a phone number works like this: each digit narrows down the country, then the area, then the phone."],
    map: [["A letter in the tree", "A node, reached by " + c("node[ch]")], ["The start at the top", c("self.root")], ["The card with a name", c('node["$"] = True')], ["The letters you typed", c("prefix")], ["Going one step down", c("node = node[ch]")], ["The names the phone suggests", c("found") + ", from " + c("collect")]],
    limit: "Your phone also puts the people you call most on top and may forgive typing mistakes, so its search does more than this. A tree of letters also costs memory: here, one dict for every letter.",
    out: R => R.steps[R.steps.length - 1].s.found,
    py: ({ words, prefix }, acts) => { let t = prefix; const Q = [t]; for (const a of acts) Q.push(t = press(t, a)); return `t = Trie()\nfor w in ${JSON.stringify(words)}: t.insert(w)\nfor q in ${JSON.stringify(Q)}: RESULT = t.complete(q)`; },
  });
})();
// ==== dsa.strmatch ====
// String matching: slide a card along a string of letter beads. Start over each time, or remember what already fits (KMP).
(() => {
  const c = t => `<code>${t}</code>`, cnt = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, NEXT = { a: "b", b: "c" };
  const lpsOf = p => { const L = Array(p.length).fill(0); let k = 0; for (let i = 1; i < p.length; i++) { while (k && p[i] !== p[k]) k = L[k - 1]; if (p[i] === p[k]) k++; L[i] = k; } return L; };
  // how many looks each way needs: one look compares one bead with one letter of the card
  const naive = (t, p) => { let n = 0; for (let s = 0; s + p.length <= t.length; s++) for (let k = 0; k < p.length; k++) { n++; if (t[s + k] !== p[k]) break; } return n; };
  const kmp = (t, p) => { const L = lpsOf(p); let n = 0, k = 0; for (const ch of t) { n++; while (k && ch !== p[k]) { k = L[k - 1]; n++; } if (ch === p[k]) k++; if (k === p.length) k = L[k - 1]; } return n; };
  PLAY({
    id: "dsa.strmatch",
    name: { e: "Where does this pattern hide on the string?", c: "String search: naive and KMP" },
    aim: { e: "Find a word in a long text without ever going back in the text.", c: "See how KMP finds a pattern in one pass, without ever moving back in the text." },
    link: { e: "The string of beads is the text, the card is the pattern. Keeping the letters that still fit after a slide is the KMP method. The card alone says how many they are.", c: "The lps table says how many letters still fit after a mismatch. So i never moves back in the text, and the search takes O(n + m), not O(n · m)." },
    story: { e: "You have a long string of letter beads and a card with a pattern. Where on the string is the pattern?", c: "Find every place where " + c("p") + " occurs in " + c("text") + ". Naive search starts from scratch each time, KMP keeps what still fits." },
    task: inp => inp.how === "kmp" ? { e: "Find out how far the card can slide each time a bead doesn't fit.", c: "Find out how far <code>p</code> moves after each mismatch." } : { e: "Find out how many beads you look at again when you start over each time.", c: "Find out how many letters are compared again when <code>k</code> goes back to 0 each time." },
    press: { e: "Press a bead or a letter on the card to change it: a, b, c, and round again.", c: "Press a letter of <code>text</code> or <code>p</code> to change it: a, b, c, and round again." },
    watch: { e: "The small number under each bead. It counts how often you looked at that bead.", c: "The small number under each letter of " + c("text") + ". It counts how often that letter was compared." },
    got: inp => inp.how === "kmp"
      ? { e: "When a bead doesn't fit, you still know the ones that did: they are the start of your card. So the card alone says how far to slide, and you never go back along the string.", c: "At a mismatch the k letters before it are " + c("p[:k]") + ". So " + c("lps") + ", made from " + c("p") + " alone, says how many of them still fit. " + c("i") + " never moves back, which makes it O(n + m)." }
      : { e: "Starting over never misses a place, but it forgets everything each time. So you may look at the same beads many times, although you know what they are after the first look.", c: c("k = 0") + " for every " + c("start") + " throws away what was just read. A letter of " + c("text") + " can be compared up to m times, so the worst case is O(n · m). KMP keeps that knowledge." },
    quiz: { q: { e: "Somebody reads the beads out to you once, and you can't write them down. Which way still finds every place?", c: "The text comes in as a stream, letter by letter, and you can't store it. Which search still finds every match?" },
      opts: [{ e: "Keeping what fits: it never goes back", c: "KMP: i never moves back" }, { e: "Starting over: it has nothing to remember", c: "Naive: it needs no table" }, { e: "Neither: you have to see the whole string", c: "Neither: the text must be in memory" }], a: 0,
      why: { e: "To keep what fits, you need only the card and the number of letters that fit. Starting over often needs beads from the last try again, and those are gone.", c: "KMP keeps only " + c("p") + ", " + c("lps") + ", " + c("i") + " and " + c("k") + ", and needs each letter just while it is the current one. Naive compares from " + c("start + 1") + " again, so it needs letters that are gone." } },
    start: { how: "kmp", text: "abababcababa", p: "ababc" },
    inputs: [
      { k: "how", n: { e: "After a bead that doesn't fit", c: "Method" }, t: "pick", opts: [["naive", { e: "Start over", c: "Naive" }], ["kmp", { e: "Keep what fits", c: "KMP" }]] },
      { k: "text", n: { e: "Beads", c: "text" }, t: "text", max: 14 },
      { k: "p", n: { e: "Card", c: "p" }, t: "text", max: 6 },
    ],
    fix(n) { n.text = n.text.trim().toLowerCase(); n.p = n.p.trim().toLowerCase(); return n; },
    check: ({ text, p }) => !/^[a-z]+$/.test(text) || !/^[a-z]+$/.test(p) ? "Use the letters a to z only, at least one on the card and one bead." : text.length > 14 ? "There is room for 14 beads." : p.length > 6 ? "The card has room for 6 letters." : p.length > text.length ? "The card is longer than the string of beads. Make it shorter." : "",
    turn: { inp: { how: "kmp", text: "abcabcabdab", p: "abcabd" }, e: "Another card, and other beads. How far does the card slide this time, and where is the pattern?", c: "Another pattern and text. How far does p move after the mismatch, and where is the match?" },
    tries: [
      { n: { e: "The slow way, same beads", c: "Naive, same text" }, inp: { how: "naive", text: "abababcababa", p: "ababc" } },
      { n: { e: "Fails at the last letter", c: "Worst case for naive" }, inp: { how: "naive", text: "aaaaaaaaaaab", p: "aaaab" } },
      { n: { e: "Finds that overlap", c: "Overlapping matches" }, inp: { how: "kmp", text: "abababab", p: "abab" } },
      { n: { e: "Nothing repeats on the card", c: "lps is all zeros" }, inp: { how: "kmp", text: "abdabcabcd", p: "abcd" } },
    ],
    random(r) { const m = 2 + Math.floor(r() * 4), w = n => Array.from({ length: n }, () => r() < .55 ? "a" : r() < .8 ? "b" : "c").join(""), p = w(m); let text = w(2 + Math.floor(r() * 3)); while (text.length < 10) text += r() < .5 ? p.slice(0, 1 + Math.floor(r() * m)) : w(1); return { how: r() < .3 ? "naive" : "kmp", text: text.slice(0, 13), p }; },
    hint: { e: "Press a bead or a letter on the card to change it: a, b, c, and round again.", c: "Press a letter of the text or of <code>p</code> to change it: a, b, c, and round again." },
    code: ({ how }) => how === "naive" ? R`def find_all(text, p):
    out = []
    for start in range(len(text) - len(p) + 1):
        k = 0
        while k < len(p) and text[start + k] == p[k]:
            k += 1
        if k == len(p):
            out.append(start)
    return out` : R`def lps_array(p):
    lps, k = [0] * len(p), 0
    for i in range(1, len(p)):
        while k and p[i] != p[k]:
            k = lps[k - 1]
        if p[i] == p[k]:
            k += 1
        lps[i] = k
    return lps

def kmp_find_all(text, p):
    lps, k, out = lps_array(p), 0, []
    for i, ch in enumerate(text):
        while k and ch != p[k]:
            k = lps[k - 1]
        if ch == p[k]:
            k += 1
        if k == len(p):
            out.append(i - k + 1)
            k = lps[k - 1]
    return out`,
    run({ how, text, p }, add) {
      const n = text.length, m = p.length, looks = Array(n).fill(0), out = [];
      // at: where the card lies. fit: how many letters fit. bad: the letter that doesn't. kept: letters known to fit without looking
      const s = { at: 0, fit: 0, bad: -1, kept: 0, full: false, looks, out, notes: how === "kmp", end: false }, set = o => Object.assign(s, { bad: -1, kept: 0, full: false }, o);
      const total = () => looks.reduce((a, b) => a + b, 0), nth = i => `bead ${i + 1}`;
      if (how === "naive") {
        add(2, s, "Lay the card under the first beads. This way is simple: compare until something doesn't fit, slide the card one place, and start over.", `Try every ${c("start")}. ${c("k")} counts how many letters of ${c("p")} fit, and goes back to 0 each time.`);
        for (let at = 0; at + m <= n; at++) {
          let k = 0; while (k < m) { looks[at + k]++; if (text[at + k] !== p[k]) break; k++; }
          const full = k === m, again = looks.slice(at, at + Math.min(k + 1, m)).filter(x => x > 1).length; if (full) out.push(at);
          let ask = null;
          if (at === 1 && looks[1] > 1) ask = { q: { e: "The card has moved one place. Where do you start comparing?", c: `start = 1. Which letter of the text is compared first?` }, opts: [{ e: s.bad < 0 ? "Right behind the pattern you found" : "At the bead where it went wrong", c: `text[${s.bad < 0 ? m : s.bad}], where it stopped` }, { e: "At the first letter of the card again", c: "text[1], although it was read before" }], a: 1, why: { e: "This way remembers nothing, so it looks at beads again that you have already seen.", c: `${c("k = 0")} throws away everything it knew. The text index jumps back.` } };
          if (ask && (s.bad === 1 || s.bad < 0 && m === 1)) ask = null;
          set({ at, fit: k, bad: full ? -1 : k, full });
          add([3, 4, 5].concat(k ? [6] : [], [7], full ? [8] : []), s, `${full ? `All ${m === 1 ? "of it fits" : m + " letters fit"}: found at bead ${at + 1}!` : k ? `${at ? `From bead ${at + 1}: ` : ""}${cnt(k, "letter")} ${k === 1 ? "fits" : "fit"}, then "${text[at + k]}" isn't "${p[k]}".` : `"${text[at]}" isn't "${p[0]}", so it fails at once.`} ${again ? `You looked at ${cnt(again, "bead")} that you had seen before.` : "Everything here was new."}`,
            `${full ? `${c(`k == ${m}`)}: a match at ${c(`start = ${at}`)}.` : `${c(`text[${at + k}]`)} differs from ${c(`p[${k}]`)}.`} ${again ? `${cnt(again, "letter")} of the text ${again === 1 ? "was" : "were"} read again.` : "No letter was read twice."}`, ask);
        }
      } else {
        const L = lpsOf(p), best = Math.max(...L), j = L.indexOf(best);
        add(null, s, "Lay the card under the first beads and compare letter by letter. When a bead doesn't fit, slide the card on. But don't start over each time: keep what you know already.", `KMP first studies the pattern alone. ${c("lps[j]")} is the longest beginning of ${c("p")} that is also an ending of ${c("p[:j+1]")}, but not all of it.`);
        add(m > 1 ? [2, 3, 4, 6, 8, 9] : [2, 3, 9], s, best ? `First study the card alone. Its part "${p.slice(0, j + 1)}" begins and ends with "${p.slice(0, best)}". So after that part, slide the card until its first "${p.slice(0, best)}" lies under the last one: ${best === 1 ? "1 letter fits" : best + " letters fit"} already.` : "No part of this card begins and ends the same way. So nothing can be kept after a slide.",
          best ? `${c(`lps[${j}] = ${best}`)}, because ${c(`"${p.slice(0, j + 1)}"`)} begins and ends with ${c(`"${p.slice(0, best)}"`)}. The table is built by matching the pattern against itself, in O(m).` : `Every entry of ${c("lps")} is 0: no beginning of the pattern comes back inside it.`);
        let k = 0, i = 0, stuck = false, asks = 0, lead = [11 + 1];
        while (i < n) {
          // compare as far as it goes
          const from = i, kept = k, at = i - k; let lines = lead.concat(stuck ? [14] : [13, 14]), miss = false, seen = false; const reread = stuck; lead = [];
          while (i < n) {
            looks[i]++;
            if (text[i] !== p[k]) { miss = true; break; }
            k++; i++; if (k === m) { seen = true; break; }
          }
          const missed0 = miss && !k; stuck = miss && !!k;
          if (i > from) lines = lines.concat([16, 17], seen ? [18, 19] : [18], stuck ? [13, 14] : []); else if (missed0) lines = lines.concat([16, 18]);
          if (missed0) { i++; }
          set({ at, fit: k, bad: miss ? k : -1, kept, full: seen }); if (seen) out.push(at);
          const got = i - from - (missed0 ? 1 : 0);
          let ask = null;
          if (reread && asks < 3 && kept) { asks++; ask = { q: { e: "The card has moved. Which bead do you look at next?", c: "k has changed. Which letter of the text is compared next?" }, opts: [{ e: `Bead ${at + 1}, at the start of the card`, c: `text[${at}]` }, { e: `Bead ${from + 1}, the one that didn't fit`, c: `text[${from}]` }, { e: `Bead ${from + 2}, the next one`, c: `text[${from + 1}]` }].slice(0, from + 1 < n ? 3 : 2), a: 1, why: { e: "The beads before it fit for sure. And this one didn't fit the old letter, but it may fit the new one.", c: `${c("i")} stays where it is. Only ${c("k")} went back, so ${c(`text[${from}]`)} is now compared with ${c(`p[${kept}]`)}.` } }; }
          add(lines, s, seen ? `All ${m === 1 ? "of it fits" : m + " letters fit"}: found at bead ${at + 1}!${kept ? ` You only had to look at ${got} of them, because ${kept === 1 ? "1 was" : kept + " were"} known.` : ""}`
            : miss ? k ? `${got ? `${cnt(got, "new letter")} ${got === 1 ? "fits" : "fit"}, then ` : ""}"${text[i]}" at ${nth(i)} isn't "${p[k]}". ${k === 1 ? "The bead before it is" : `The ${k} beads before it are`} "${p.slice(0, k)}", and that is worth remembering.` : `"${text[i - 1]}" isn't "${p[0]}", so nothing can start at ${nth(i - 1)}. Slide on by one.`
              : `The beads are used up${k ? ` while ${cnt(k, "letter")} ${k === 1 ? "fits" : "fit"}. The rest of the card hangs over the end` : ""}.`,
            seen ? `${c(`k == ${m}`)}, so there is a match at ${c(`i - k + 1 = ${at}`)}.${kept ? ` The first ${kept === 1 ? "letter was" : kept + " letters were"} not compared again.` : ""}` : miss ? k ? `${c(`text[${i}] = "${text[i]}"`)} differs from ${c(`p[${k}] = "${p[k]}"`)} after ${cnt(k, "matching letter")}. The ${c("while")} loop is needed.` : `${c(`"${text[i - 1]}"`)} differs from ${c("p[0]")} and ${c("k")} is 0, so only ${c("i")} moves on.` : `The ${c("for")} loop has used every letter. ${c("k")} is ${k}, which is not a full match.`, ask);
          if (missed0) { k = 0; continue; }
          if (!seen && !stuck) break;
          const was = k, to = L[k - 1], step = was - to, old = p.slice(0, was); k = to;
          let q = null;
          if (asks < 3 && was > 1 && (asks === 0 || seen)) { asks++; const o = [...new Set([step, was, 1, 2, was + 1])].slice(0, 3).sort((a, b) => a - b); q = { q: { e: `"${old}" fits${seen ? ", and you wrote the place down" : ", but the next bead doesn't"}. Going only by the part that fits, how far can the card slide without missing a place?`, c: `${seen ? "After the match, k" : "Mismatch with k"} = ${was}. How far does the fallback move the pattern?` }, opts: o.map(x => ({ e: x === 1 ? "1 place" : x + " places", c: String(x) })), a: o.indexOf(step), why: { e: to ? `"${old}" ends with "${p.slice(0, to)}", and the card begins with it. Sliding further could miss a place${step > 1 ? ", and sliding less can't work" : ""}.` : `No ending of "${old}" is a beginning of the card, so nothing in between can work.`, c: `${c(`lps[${was - 1}] = ${to}`)}: ${cnt(to, "letter")} still ${to === 1 ? "fits" : "fit"}, so the pattern moves by ${was} - ${to} = ${step}.` } }; }
          set({ at: at + step, fit: to, kept: to });
          const over = seen && i >= n;
          add(seen ? [20] : [15], s, over ? `The card would move ${cnt(step, "place")}, but there are no beads left to look at. The search is over.` : to ? `The card moves ${cnt(step, "place")}. "${p.slice(0, to)}" at the end of what you saw is also the start of the card, so ${to === 1 ? "that letter fits" : `those ${to} letters fit`} without looking.${seen ? "" : ` Go on at bead ${i + 1}, the one that didn't fit.`}` : `The card moves ${cnt(step, "place")}. Nothing you saw can be the start of ${seen ? "another find" : "the pattern"}, so begin fresh from here.`,
            `${c(`k = lps[${was - 1}] = ${to}`)}. ${over ? `The ${c("for")} loop has no letters left, so the search ends.` : `The text index doesn't move back, only ${c("k")} does.`}`, q);
          if (over) break;
        }
      }
      const a = naive(text, p), b = kmp(text, p); s.end = true; s.bad = -1; s.full = false;
      add(how === "naive" ? 9 : 21, s, `${out.length ? `Found ${out.length === 1 ? "once" : out.length === 2 ? "twice" : out.length + " times"}.` : "The pattern isn't there."} Starting over takes ${cnt(a, "look")}, keeping what fits takes ${b}. ${a <= b ? "Here, remembering saves nothing." : "You save looks because you never go back along the string."}`,
        `Returns ${c(`[${out.join(", ")}]`)}. Naive needs ${cnt(a, "comparison")} here, KMP ${b}${a <= b ? ", so it doesn't win on this input" : ""}. In the worst case it is O(n · m) against O(n + m).`,
        how === "naive" ? { q: { e: "On which beads is starting over the slowest?", c: "Which input is the worst for naive search?" }, opts: [{ e: "Every bead is different", c: "All letters differ" }, { e: "The pattern isn't there at all", c: "No match in the text" }, { e: "Nearly all beads and letters are the same", c: "\"aaaa...\" searched for \"aaab\"" }], a: 2, why: { e: "Then almost the whole card fits every time, and it fails only at the end. All that work is thrown away.", c: "Each start compares up to m letters before it fails: about n · m comparisons." } } : null);
      return out;
    },
    draw(s, { inp: { text, p, how }, code }) {
      const n = text.length, w = Math.min(38, 348 / n), x0 = 180 - w * n / 2 + w / 2, X = i => x0 + i * w, L = lpsOf(p), nodes = [], tp = (k, v) => ({ tap: k, lbl: `${v}: press to change` });
      const hit = i => s.out.some(o => i >= o && i < o + p.length), lay = s.end ? s.out.length ? s.out[0] : 0 : s.at;   // at the end the card lies at the first find
      for (let i = 0; i < n; i++) { const j = i - s.at; nodes.push({ k: "t" + i, x: X(i), y: 22, v: text[i], box: true, bw: w - 3, sub: s.looks[i] || "", ...tp("t" + i, `Bead ${i + 1}, ${text[i]}`), cls: s.end ? hit(i) ? "ok" : "" : j >= 0 && j < p.length && j === s.bad ? "bad" : j >= 0 && j < s.fit ? s.full ? "ok" : "seen" : "" }); }
      for (let j = 0; j < p.length; j++) if (lay + j < n) nodes.push({ k: "p" + j, x: X(lay + j), y: 82, v: p[j], box: true, bw: w - 3, ...tp("p" + j, `Card letter ${j + 1}, ${p[j]}`), cls: s.end ? s.out.length ? "ok" : "" : j === s.bad ? "bad" : j < s.fit ? "seen" : "" });
      const all = s.looks.reduce((a, b) => a + b, 0), a = naive(text, p), b = kmp(text, p);
      return [
        { t: "graph", k: "g", can: "Press a letter to change it", cap: (code ? "text, with p below" : "Beads on top, your card below") + (all ? code ? " (small numbers: comparisons)" : " (numbers: looks)" : ""), h: 104, mw: 560, alt: "The string of beads with the card under it", nodes, edges: [] },
        s.end ? { t: "bars", k: "bars", cap: code ? "Comparisons on this input" : "Looks needed in all", max: Math.max(a, b), items: [{ k: "n", n: code ? "naive" : "Start over", v: a, cls: how === "naive" ? "on" : "" }, { k: "m", n: code ? "KMP" : "Keep what fits", v: b, cls: how === "kmp" ? "on" : "" }] }
          : { t: "vars", k: "v", more: true, items: [[code ? "comparisons" : "Looks", all], [code ? "k" : "Fit", s.fit], [code ? "out" : "Found at bead", s.out.length ? s.out.map(o => code ? o : o + 1).join(", ") : code ? "[]" : "none yet", s.out.length ? "ok" : ""]] },
        how === "kmp" ? { t: "cells", k: "card", more: true, cap: code ? "p, with lps below" : "The card (small numbers: letters you keep)", items: [...p].map((ch, j) => ({ k: j, v: ch, sub: L[j], cls: !s.end && (s.bad > 0 && j === s.bad - 1 || s.full && j === p.length - 1) ? "on" : "" })) } : null,
      ];
    },
    tap(k, s, inp) { const f = k[0] === "t" ? "text" : "p", i = +k.slice(1); inp[f] = inp[f].slice(0, i) + (NEXT[inp[f][i]] || "a") + inp[f].slice(i + 1); return { inp }; },
    goals: [
      { n: { e: "Make starting over take 25 looks more than keeping what fits", c: "Make naive need at least 25 comparisons more than KMP" }, ok: x => x.end && naive(x.inp.text, x.inp.p) - kmp(x.inp.text, x.inp.p) >= 25, by: { inp: { how: "naive", text: "aaaaaaaaaaaaaa", p: "aaaaab" } },
        hint: { e: "Starting over is slowest when nearly the whole card fits every time and fails only at the end.", c: "Naive is slowest when each start fails only at the last letter of p." }, how: { e: "All beads are \"a\", and only the last letter of the card is \"b\". So each start compares 6 letters and fails at the last one: 9 × 6 = 54 looks.", c: "Each of the 9 starts compares 6 letters and fails at the \"b\": 54 comparisons. KMP never goes back to a letter that fitted." } },
      { n: { e: "Find the pattern 3 times or more, so that the finds share beads", c: "Get 3 or more matches that overlap" }, ok: x => x.end && x.result.length >= 3 && x.result.every((o, i, A) => !i || o - A[i - 1] < x.inp.p.length), by: { inp: { how: "kmp", text: "abababab", p: "abab" } },
        hint: { e: "The card must begin and end with the same letters, and the beads must go on repeating them.", c: "p must begin and end with the same letters, and the text must go on with them." }, how: { e: "It looks for \"abab\" on \"abababab\". The last two letters of one find are the first two of the next. So there are finds at beads 1, 3 and 5.", c: "\"abab\" begins and ends with \"ab\", so k falls back to 2 after a match. That gives matches at 0, 2 and 4." } },
      { n: { e: "Make a card of 5 letters or more that begins and ends with the same 3 letters, but no more than 3", c: "Find a p of 5 letters or more with lps[-1] == 3" }, ok: x => x.inp.how === "kmp" && x.i > 0 && x.inp.p.length >= 5 && lpsOf(x.inp.p).pop() === 3, by: { inp: { how: "kmp", text: "abcababcabc", p: "abcabc" } },
        hint: { e: "What do you get if you write the same short word twice?", c: "Write a block of letters twice." }, how: { e: "It writes \"abc\" twice. The card begins and ends with \"abc\", but not with 4 equal letters: \"abca\" isn't \"cabc\". So 3 letters stay after a find.", c: "\"abcabc\" begins and ends with \"abc\", and \"abca\" isn't \"cabc\". So the last entry of lps is 3." } },
    ],
    think: ["After a failure, ask: <b>what do I know already?</b> Throwing that away is what makes a method slow.", "Study the pattern first. It is short, you do it once, and it pays off all along the text.", "The same table answers other questions, such as whether a word is one block repeated.", "In daily work use " + c("in") + " or " + c("str.find") + ". Write KMP when you are asked to, or when you need the table itself."],
    life: ["Finding a word in a long page: the program has to slide the word along the text, just like the card.", "Biologists search for short sequences in DNA, which has only four letters. So almost-matches are very common.", "A tool that watches a stream of messages can't go back to read again. A search that only moves forward fits well."],
    map: [["The string of beads", c("text")], ["The card", c("p")], ["The bead you look at", c("i")], ["How many letters fit", c("k")], ["The small numbers on the card", c("lps")], ["Sliding the card, keeping what fits", c("k = lps[k - 1]")]],
    limit: "On a real string you see several beads at once, but the program compares one pair at a time. One look here is one pair of letters, even where the code tests the same pair twice. Rolling hashes and the Z-function are other ways to the same goal and are not shown.",
    py: ({ how, text, p }) => `${how === "naive" ? "find_all" : "kmp_find_all"}("${text}", "${p}")`,
  });
})();
// ==== dsa.dp2 ====
// 2-D dynamic programming: edit distance. Each square answers a smaller question, from three neighbours.
(() => {
  const c = t => `<code>${t}</code>`, ed = n => `${n} edit${n === 1 ? "" : "s"}`, q = w => w ? `"${w}"` : "nothing";
  const table = (a, b) => { const D = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => i ? j ? 0 : i : j)); for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) D[i][j] = a[i - 1] === b[j - 1] ? D[i - 1][j - 1] : 1 + Math.min(D[i - 1][j], D[i][j - 1], D[i - 1][j - 1]); return D; };
  // the way back from square (i, j) to the corner, last edit first
  const back = (a, b, D, i, j) => { const W = []; while (i || j) { const m = { i, j, x: a[i - 1], y: b[j - 1] }; if (i && j && a[i - 1] === b[j - 1]) { m.how = "keep"; i--; j--; } else if (i && j && D[i][j] === D[i - 1][j - 1] + 1) { m.how = "replace"; i--; j--; } else if (i && D[i][j] === D[i - 1][j] + 1) { m.how = "delete"; i--; } else { m.how = "insert"; j--; } m.to = [i, j]; W.push(m); } return W; };
  const text = m => m.how === "replace" ? `replace ${m.x} with ${m.y}` : m.how === "delete" ? `delete ${m.x}` : `insert ${m.y}`;
  const answer = (a, b, i, j) => { const D = table(a, b); return [D[i][j], back(a, b, D, i, j).filter(m => m.how !== "keep").map(text).reverse()]; };
  const place = (a, b) => { let n = Math.abs(a.length - b.length); for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) n++; return n; };
  PLAY({
    id: "dsa.dp2",
    name: { e: "How many edits fix the typo?", c: "Edit distance: a 2-D table" },
    aim: { e: "Turn one big question about two words into a sheet of small ones.", c: "Fill a 2-D table in which each cell is made from three neighbours." },
    link: { e: "The sheet is the table of 2-D dynamic programming. Row and column say how far you are in each word. Each square is made from the squares above it and on its left.", c: "Two sequences need two indexes. dp[i][j] is the answer for two prefixes and depends only on up, left and diag. So m · n cells are enough." },
    story: ({ a, b }) => ({ e: `Someone typed "${a}" and wanted "${b}". One edit adds, deletes or replaces one letter. How many are enough?`, c: c("dp[i][j]") + " is the fewest edits that turn the first " + c("i") + " letters of " + c("a") + " into the first " + c("j") + " of " + c("b") + ". The answer is bottom right." }),
    task: { e: "Find out how each number is made from the squares next to it, and which edits fix the typo.", c: "Find out how each cell is made from its neighbours, and which edits turn <code>a</code> into <code>b</code>." },
    press: { e: "Press any square to see which small question it answers, and how.", c: "Press any cell to see which prefixes it compares." },
    watch: { e: "The marked squares next to a new number. Which one does it come from, and when is 1 added?", c: "The marked neighbours of a new cell. Which one does it come from, and when is 1 added?" },
    got: { e: "A question about two whole words becomes small questions about their beginnings. Each square looks only at the last letters: the rest is answered in a square next to it. The way back shows the edits.", c: "Two strings need two indexes: " + c("dp[i][j]") + " is the answer for the prefixes " + c("a[:i]") + " and " + c("b[:j]") + ". Equal last letters copy " + c("diag") + ", different ones cost 1 more than the cheapest neighbour. Walking back recovers the edits." },
    quiz: { q: { e: "The wanted word gets one more letter at its end. What do you have to work out now?", c: c("b") + " gets one more letter at its end. What has to be computed now?" },
      opts: [{ e: "The whole sheet, because the word is new", c: "The whole table, because b is new" }, { e: "Only the squares for the new letter", c: "Only one new column" }, { e: "Nothing: the answer is always one edit more", c: "Nothing: the answer is always 1 more" }], a: 1,
      why: { e: "All old squares ask about beginnings that haven't changed. You fill the new column from the top down, with help from the column before it. The answer can even get smaller, when the new letter was typed already.", c: "Every old cell compares prefixes that haven't changed. The new column needs only itself and the column before it, so it costs O(m). The answer can go up or down by 1, or stay the same." } },
    start: { a: "pzia", b: "pizza" },
    inputs: [{ k: "a", n: { e: "Typed", c: "a" }, t: "text", max: 5 }, { k: "b", n: { e: "Wanted", c: "b" }, t: "text", max: 5 }],
    fix(n) { n.a = n.a.trim().toLowerCase(); n.b = n.b.trim().toLowerCase(); return n; },
    check: ({ a, b }) => !/^[a-z]+$/.test(a) || !/^[a-z]+$/.test(b) ? "Both words need at least one letter, and only a to z." : a.length > 5 || b.length > 5 ? "Use words of 5 letters at most, so that the sheet fits." : "",
    turn: { inp: { a: "kat", b: "coat" }, e: "Another typo: \"kat\" instead of \"coat\". Which squares need an edit, and how many are enough in the end?", c: "Another pair: a = \"kat\", b = \"coat\". Which neighbour does each cell come from, and what does dp end with?" },
    tries: [
      { n: { e: "One letter missing", c: "One insert: ouse, house" }, inp: { a: "ouse", b: "house" } },
      { n: { e: "Two letters swapped", c: "Swapped: teh, the" }, inp: { a: "teh", b: "the" } },
      { n: "horse, ros", inp: { a: "horse", b: "ros" } },
      { n: { e: "Nothing in common", c: "No shared letter" }, inp: { a: "dog", b: "fish" } },
    ],
    random(r) { const L = [["wrold", "world"], ["kichn", "chin"], ["brad", "bread"], ["frend", "fiend"], ["plese", "peels"], ["chiar", "chair"], ["moon", "month"], ["sunny", "snow"], ["tabel", "table"], ["lemn", "melon"], ["gren", "green"], ["stoen", "stone"], ["planr", "plane"], ["tea", "eat"], ["at", "coat"], ["water", "wet"]]; const x = L[Math.floor(r() * L.length)]; return r() < .7 ? { a: x[0], b: x[1] } : { a: x[1], b: x[0] }; },
    hint: { e: "Press any square to see which small question it answers. In Details you can press a letter of the typed word to take it out.", c: "Press a cell to see which prefixes it stands for. In Details you can press a letter of <code>a</code> to remove it." },
    code: R`def edits(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1): dp[i][0] = i
    for j in range(n + 1): dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            up, left = dp[i-1][j], dp[i][j-1]
            diag = dp[i-1][j-1]
            same = a[i-1] == b[j-1]
            edit = 1 + min(up, left, diag)
            dp[i][j] = diag if same else edit
    i, j, steps = m, n, []
    while i or j:
        if i and j and a[i-1] == b[j-1]:
            i, j = i - 1, j - 1
        elif i and j and dp[i][j] == dp[i-1][j-1] + 1:
            steps.append(f"replace {a[i-1]} with {b[j-1]}")
            i, j = i - 1, j - 1
        elif i and dp[i][j] == dp[i-1][j] + 1:
            steps.append(f"delete {a[i-1]}")
            i -= 1
        else:
            steps.append(f"insert {b[j-1]}")
            j -= 1
    return dp[m][n], steps[::-1]`,
    run({ a, b }, add) {
      const m = a.length, n = b.length, D = table(a, b);
      // upto: every square before this one, row by row, is filled in. word: the letters on the screen, from: which word each is from
      const word0 = [...a].map((v, i) => ({ v, k: "a" + i })), s = { phase: "start", row: -1, col: 0, at: null, near: false, word: word0, path: [], ans: null }, set = o => Object.assign(s, { at: null, near: false }, o);
      const pl = place(a, b), slip = pl > D[m][n];
      add([2, 3], s, `${a === b ? "The words are the same already, and the sheet will show it." : `Place by place, ${pl} ${pl === 1 ? "letter is" : "letters are"} wrong.${slip ? " But one missing letter moves all the others." : ""}`} Each square will say how many edits turn the first letters of "${a}" (down) into the first letters of "${b}" (across).`,
        `The table has ${m + 1} rows and ${n + 1} columns: one more than the letters, because row 0 and column 0 stand for the empty word.`);
      set({ phase: "fill", row: 0, col: n });
      add([4, 5], s, `The edges are easy. To get ${q(b)} from nothing you add ${n === 1 ? "1 letter" : n + " letters"}, and to get rid of ${q(a)} you delete ${m === 1 ? "1 letter" : m + " letters"}.`, `The base row and column: from the empty word to ${c("b[:j]")} takes ${c("j")} inserts, from ${c("a[:i]")} to the empty word takes ${c("i")} deletes.`);
      let asked = 0, sameAsked = false, diffAsked = false, rest = false;
      for (let i = 1; i <= m; i++) {
        // one square of the row is worth a closer look: once with equal letters, once with different ones, and always the last square
        const js = Array.from({ length: n }, (_, x) => x + 1), eq = js.filter(j => a[i - 1] === b[j - 1]), ne = js.filter(j => !eq.includes(j) && new Set([D[i - 1][j], D[i][j - 1], D[i - 1][j - 1]]).size > 1);
        const f = i === m ? n : !sameAsked && eq.length ? eq[0] : !diffAsked && ne.length ? ne[ne.length - 1] : eq[0] || ne[0] || 1;
        const same = a[i - 1] === b[f - 1], u = D[i - 1][f], l = D[i][f - 1], d = D[i - 1][f - 1], v = D[i][f], A = a.slice(0, i), B = b.slice(0, f); let ask = null;
        if ((same ? !sameAsked : !diffAsked) && asked < 2) {
          asked++; const o = [...new Set([v ? v - 1 : 2, v, v + 1])].slice(0, 3).sort((x, y) => x - y);
          ask = { q: { e: `How many edits does it take from ${q(A)} to ${q(B)}?`, c: `up = ${u}, left = ${l}, diag = ${d}, and the letters are "${a[i - 1]}" and "${b[f - 1]}". What is dp[${i}][${f}]?` }, opts: o.map(String), a: o.indexOf(v), why: same ? { e: `Both end with "${b[f - 1]}", so that letter costs nothing. ${i + f > 2 ? `What is left: from ${q(A.slice(0, -1))} to ${q(B.slice(0, -1))}. That is the square diagonally above.` : "No other letter is left, so it is the 0 in the square diagonally above."}`, c: `The letters are equal, so ${c("diag")} is copied without adding 1.` } : { e: `The last letters differ, so one edit is needed, on top of the cheapest of the three neighbours: ${Math.min(u, l, d)} + 1.`, c: `1 + min(${u}, ${l}, ${d}) = ${v}.` } };
        }
        if (same) sameAsked = true; else diffAsked = true;
        const L = [6, 7, 8, 9, 10, 11, 12];
        set({ row: i, col: f, at: [i, f], near: true });
        const src = d <= u && d <= l ? "diag" : u <= l ? "up" : "left";
        add(f > 1 ? L.concat(7, 8, 9, 10, 11, 12) : L, s, same ? `${q(A)} to ${q(B)}: both end with "${b[f - 1]}", so keep it. The rest is the square diagonally above, and nothing is added to its ${d}.`
          : `${q(A)} to ${q(B)}: "${a[i - 1]}" and "${b[f - 1]}" differ, so it takes 1 edit more than the smallest of the three neighbours. That's ${src === "diag" ? `the diagonal one: replace "${a[i - 1]}" with "${b[f - 1]}"` : src === "up" ? `the one above: delete "${a[i - 1]}"` : `the one on the left: add "${b[f - 1]}"`}. So ${Math.min(u, l, d)} + 1 = ${v}.`,
          same ? `${c(`a[${i - 1}] == b[${f - 1}]`)}, so ${c(`dp[${i}][${f}] = diag = ${d}`)}. No edit, no + 1.` : `${c(`dp[${i}][${f}] = 1 + min(${u}, ${l}, ${d}) = ${v}`)}. ${c("up")} means delete, ${c("left")} means insert, ${c("diag")} means replace.`, ask);
        if (f < n) { set({ row: i, col: n }); const first = !rest; rest = true; add([7, 8, 9, 10, 11, 12], s, first ? "The rest of the row works the same way. Everything it needs is above it or on its left, so it is there already." : `Again the whole row uses only the row above and its own left side. Every square is worked out once and then only looked up.`, first ? `The loop fills the rest of row ${i}. All three neighbours of a cell are always filled before it.` : `Row ${i} reads only row ${i - 1} and itself. So two rows of memory are enough if you only want the number.`); }
      }
      const W = back(a, b, D, m, n); let word = word0, way = false;
      W.forEach((w, x) => {
        const [i, j] = [w.i, w.j], way1 = w.how !== "keep" && !W.slice(0, x).some(z => z.how !== "keep"), nb = [["diag", i && j], ["up", i], ["left", j]].filter(z => z[1]).map(z => z[0]), right = w.how === "delete" ? "up" : w.how === "insert" ? "left" : "diag"; let ask = null;
        if (!way && w.how !== "keep" && nb.length > 1) { way = true; const T = { diag: { e: `Diagonal: replace "${w.x}" with "${w.y}"`, c: "diag: replace" }, up: { e: `Above: delete "${w.x}"`, c: "up: delete" }, left: { e: `Left: add "${w.y}"`, c: "left: insert" } }, ok = nb.filter(k => (k === "diag" ? D[i - 1][j - 1] : k === "up" ? D[i - 1][j] : D[i][j - 1]) + 1 === D[i][j]);
          const opts = nb.filter(k => k === right || !ok.includes(k)); if (opts.length > 1) ask = { q: { e: `Now walk back. This square says ${D[i][j]}. Which neighbour did it come from?`, c: `dp[${i}][${j}] = ${D[i][j]}. Which neighbour is exactly 1 smaller?` }, opts: opts.map(k => T[k]), a: opts.indexOf(right), why: { e: `That neighbour says ${D[i][j] - 1}. One edit more gives ${D[i][j]}.`, c: `${D[i][j] - 1} + 1 = ${D[i][j]}. The others are too big for that.` } }; }
        if (w.how === "keep") { word = word.map(t => t.k === "a" + (i - 1) ? { ...t, cls: "seen" } : t); }
        else if (w.how === "replace") word = word.map(t => t.k === "a" + (i - 1) ? { ...t, v: w.y, cls: "ok" } : t);
        else if (w.how === "delete") word = word.filter(t => t.k !== "a" + (i - 1));
        else word = [...word.slice(0, i), { v: w.y, k: "b" + (j - 1), cls: "ok" }, ...word.slice(i)];
        const p = s.path.concat([[i, j]]);
        set({ phase: "back", row: m, col: n, at: w.to, word, path: p });
        add((x ? [] : [13]).concat({ keep: [14, 15, 16], replace: [14, 15, 17, 18, 19], delete: [14, 15, 17, 20, 21, 22], insert: [14, 15, 17, 20, 24, 25] }[w.how]), s,
          (x ? "" : "The last square has the answer. Walk back from there to see which edits it counts. ") + (w.how === "keep" ? `"${w.x}" is right already. Keep it and go diagonally, for free.` : `${w.how === "replace" ? `Replace "${w.x}" with "${w.y}"` : w.how === "delete" ? `Delete "${w.x}"` : `Add "${w.y}"`}: that is one edit, so ${ed(D[w.to[0]][w.to[1]])} ${D[w.to[0]][w.to[1]] === 1 ? "is" : "are"} left.${way1 ? " The word is repaired from the back to the front." : ""}`),
          w.how === "keep" ? `${c(`a[${i - 1}] == b[${j - 1}]`)}, so step to ${c(`dp[${i - 1}][${j - 1}]`)}. The number stays the same.` : `${c(`dp[${i}][${j}] = ${D[i][j]}`)} is 1 more than ${c(`dp[${w.to[0]}][${w.to[1]}]`)}: ${text(w)}.`, ask);
      });
      const [num, steps] = answer(a, b, m, n);
      set({ phase: "end", row: m, col: n, path: s.path.concat([[0, 0]]), ans: [num, steps] });
      add([14, 26], s, `${num ? `${ed(num)} ${num === 1 ? "is" : "are"} enough${slip ? `, although ${pl} letters looked wrong` : ""}.` : "No edit is needed."} Every square was made from the squares next to it, so no small question was answered twice.`, `Returns ${c(num)} and the edits. Every cell is filled once from three neighbours: O(m · n).`);
      return [num, steps];
    },
    act(s, k, add, { a, b }) {
      const [i, j] = k.slice(1).split(",").map(Number), D = table(a, b); if (!D[i] || D[i][j] === undefined) return add(null, s, "That square is gone, because the word is shorter now. Press another one.", "That cell doesn't exist any more. Press another one.");
      const W = back(a, b, D, i, j), first = W[0], L = answer(a, b, i, j), A = a.slice(0, i), B = b.slice(0, j);
      Object.assign(s, { phase: "end", row: a.length, col: b.length, at: [i, j], near: i > 0 && j > 0, path: W.map(w => [w.i, w.j]).concat([[0, 0]]), ans: L, word: [...a].map((v, x) => ({ v, k: "a" + x, cls: x < i ? "seen" : "dim" })) });
      const how = !first ? "" : first.how === "keep" ? `Both end with "${first.x}", so the number is copied from the diagonal square.` : !i ? "There is nothing to start from, so every letter is added." : !j ? "Nothing should be left, so every letter is deleted." : `It is 1 more than the square ${first.how === "delete" ? "above" : first.how === "insert" ? "on the left" : "diagonally above"}.`;
      add(i && j ? [6, 7, 8, 9, 10, 11, 12] : i ? 4 : 5, s, `This square asks: how many edits from ${q(A)} to ${q(B)}? The answer is ${L[0]}. ${how}`, `${c(`dp[${i}][${j}] = ${L[0]}`)} compares ${c(`a[:${i}] = "${A}"`)} with ${c(`b[:${j}] = "${B}"`)}. ${!i || !j ? "It belongs to the base row or column." : first.how === "keep" ? `The last letters are equal, so it is ${c("diag")}.` : `It is 1 + min(${D[i - 1][j]}, ${D[i][j - 1]}, ${D[i - 1][j - 1]}).`}`);
    },
    draw(s, { inp: { a, b }, code }) {
      const m = a.length, n = b.length, D = table(a, b), full = (i, j) => s.phase !== "start" && (!i || !j || i < s.row || i === s.row && j <= s.col), is = (p, i, j) => p && p[0] === i && p[1] === j, on = (i, j) => s.path.some(p => is(p, i, j));
      const [ai, aj] = s.at || [], same = s.near && a[ai - 1] === b[aj - 1], nb = (i, j) => s.near && (is([ai - 1, aj - 1], i, j) || !same && (is([ai - 1, aj], i, j) || is([ai, aj - 1], i, j)));
      const names = code ? ["up: delete", "left: insert", "diag: replace"] : ["Above: delete", "Left: add", "Diagonal: replace"];
      const word = { t: "cells", k: "w", more: s.phase !== "back", can: "Press a letter to take it out", cap: s.phase === "start" || s.phase === "fill" ? (code ? "a" : "The typed word") : s.phase === "back" ? (code ? "a, turning into b from the end" : "The word, repaired from the back") : s.at ? (code ? "a, with the prefix a[:i] marked" : "The part of the typed word this square is about") : code ? "a after the edits" : "The repaired word", items: s.word.map(t => ({ ...t, tap: s.phase !== "back" && t.k[0] === "a" && t.cls !== "ok" ? "d" + t.k.slice(1) : undefined, lbl: `Take out ${t.v}` })), empty: code ? '""' : "nothing left" };
      return [
        { t: "grid", k: "t", can: code ? "Press a cell to see what it compares" : "Press a square to see what it asks", cap: code ? "dp (rows: a, columns: b)" : `Down: typed "${a}". Across: wanted "${b}"`, rows: [code ? "–" : "", ...a], cols: [code ? "–" : "", ...b], cells: D.map((r, i) => r.map((v, j) => ({ v: full(i, j) ? v : "", tap: `c${i},${j}`, lbl: `From ${q(a.slice(0, i))} to ${q(b.slice(0, j))}${full(i, j) ? ": " + v : ""}`, cls: is(s.at, i, j) ? "on" : on(i, j) ? "ok" : nb(i, j) ? "seen" : "" }))) },
        word,
        s.near && s.phase === "fill" ? { t: "vars", k: "n", more: true, items: same ? [[code ? "diag, letters equal" : "Diagonal, same letter: keep", D[ai - 1][aj - 1], "seen"]] : [[names[0], D[ai - 1][aj] + " + 1"], [names[1], D[ai][aj - 1] + " + 1"], [names[2], D[ai - 1][aj - 1] + " + 1"]] }
          : s.ans ? { t: "list", k: "l", kind: "plain", cap: code ? "steps" : "The edits", items: s.ans[1].map((v, k) => ({ v: code ? v : v.replace("insert", "add"), k })), empty: code ? "[]" : "none needed" } : null,
      ];
    },
    tap(k, s, inp) { if (k[0] === "c") return { act: k }; const i = +k.slice(1); inp.a = inp.a.slice(0, i) + inp.a.slice(i + 1); return { inp }; },
    goals: [
      { n: { e: "Find two words whose edits are one add, one delete and one replace", c: "Get exactly one insert, one delete and one replace" }, ok: x => x.s.phase === "end" && x.result.length && x.result[1].map(t => t.split(" ")[0]).sort().join() === "delete,insert,replace", by: { inp: { a: "xbcd", b: "bzde" } },
        hint: { e: "Begin with a word. Put an extra letter in front, change one in the middle, and leave out the last one.", c: "Shift the words against each other by one letter, and change one letter in the middle." }, how: { e: "It turns \"xbcd\" into \"bzde\": delete \"x\", replace \"c\" with \"z\" and add \"e\" at the end. The letters b and d stay.", c: "\"xbcd\" to \"bzde\": delete x, keep b, replace c with z, keep d, insert e. Three edits, one of each kind." } },
      { n: { e: "Fix a word with 1 edit, although 4 letters or more look wrong", c: "Distance 1, but at least 4 positions differ" }, ok: x => x.s.phase === "end" && x.result[0] === 1 && place(x.inp.a, x.inp.b) >= 4, by: { inp: { a: "ouse", b: "house" } },
        hint: { e: "What happens to all the places if the first letter is missing?", c: "Leave out the first letter of b." }, how: { e: "It turns \"ouse\" into \"house\". The missing h moves all the other letters by one place, so all of them look wrong. But adding it is a single edit.", c: "\"ouse\" and \"house\" differ at every position, because the h is missing in front. One insert repairs all of it." } },
      { n: { e: "Press the square that turns \"pz\" into \"piz\"", c: "Press the cell for a[:i] = \"pz\" and b[:j] = \"piz\"" }, ok: x => { const p = x.s.at; return x.acts.length > 0 && !!p && x.inp.a.slice(0, p[0]) === "pz" && x.inp.b.slice(0, p[1]) === "piz"; }, by: { acts: ["c2,3"] },
        hint: { e: "Go down to the row where \"pz\" is complete, and across to where \"piz\" is complete.", c: "\"pz\" has 2 letters and \"piz\" has 3. Which row and column is that?" }, how: { e: "It presses the square in the row of \"z\" and the column of the first \"z\". Down to there you read \"pz\", across to there \"piz\". Adding \"i\" is enough.", c: "It presses dp[2][3]: a[:2] is \"pz\" and b[:3] is \"piz\". The answer is 1, one insert." } },
    ],
    think: ["Two words, or two lists, side by side? Ask the question for their <b>beginnings</b>: one row and one column each.", "Look only at the last letters. What can happen to them? Each possibility points to one neighbour.", "Fill in the edges first. Then go row by row, so that every neighbour is ready when you need it.", "The same sheet works for paths in a grid, and for a bag with a weight limit: items down, weight across."],
    life: ["A spelling checker can rank its suggestions by how few edits each one needs.", "Tools that compare two versions of a file line up the lines that stayed and show what was added or deleted.", "Biologists line up two strands of DNA with a sheet like this one."],
    map: [["The typed word and the wanted word", c("a") + " and " + c("b")], ["A square on the sheet", c("dp[i][j]")], ["The square above: delete a letter", c("up")], ["The square on the left: add a letter", c("left")], ["The diagonal square: keep or replace", c("diag")], ["The top row and the left column", "The base cases, " + c("j") + " and " + c("i")]],
    limit: "Swapping two neighbours counts as 2 edits here; some spelling checkers count it as 1. Often several ways are equally short, and the program shows only one of them.",
    out: R => R.steps[R.steps.length - 1].s.ans,
    py: ({ a, b }, acts) => `RESULT = None\nRESULT = edits("${a}", "${b}")` + acts.map(k => { const [i, j] = k.slice(1).split(",").map(Number); return `\nedits("${a}", "${b}")\nRESULT = edits("${a.slice(0, i)}", "${b.slice(0, j)}")`; }).join(""),
  });
})();
// ==== dsa.knapsack ====
// Knapsack: hand luggage with a weight limit. One row of notes per thing; filling it from the other side packs the same thing twice.
(() => {
  const POOL = [["Book", 3, 5], ["Tent", 4, 6], ["Game", 2, 3], ["Ball", 1, 2], ["Robot", 5, 7]].map(([n, w, v], id) => ({ id, n, w, v, l: n.toLowerCase() }));
  const MOST = 5, C_ = x => `<code>${x}</code>`, pts = n => n === 1 ? "1 point" : n + " points", total = own => own.reduce((a, b) => a + b, 0);
  const things = own => POOL.flatMap(p => Array(own[p.id]).fill(p)), sum = (L, k) => L.reduce((a, x) => a + x[k], 0);
  const count = L => POOL.map(p => L.filter(x => x === p.id).length);
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const words = ids => and(count(ids).flatMap((n, i) => n ? [n > 1 ? `${n} ${POOL[i].l}s` : "the " + POOL[i].l] : [])) || "nothing";
  // the best honest answer, and what you get by always taking the most points per kilo first
  const best01 = (L, C) => { const dp = Array(C + 1).fill(0); for (const { w, v } of L) for (let c = C; c >= w; c--) dp[c] = Math.max(dp[c], dp[c - w] + v); return dp[C]; };
  const greedy = (L, C) => { let left = C; const take = L.slice().sort((a, b) => b.v / b.w - a.v / a.w || b.w - a.w).filter(x => x.w <= left && (left -= x.w, true)); return { v: sum(take, "v"), take }; };
  PLAY({
    id: "dsa.knapsack",
    name: { e: "What goes into a bag with a weight limit?", c: "Knapsack: one list and the loop direction" },
    aim: { e: "Find the best choice within a limit, by noting the best for every smaller limit.", c: "Solve a 0-1 knapsack with one list, and know why the loop goes down." },
    link: { e: "One note for each smaller bag, and for each thing: take it or leave it. That's the 0-1 knapsack. The order of the notes decides if a thing counts once or again and again.", c: "0-1 knapsack uses each item once, so the capacity loop goes down. Going up, an entry may hold the item already: that's the unbounded knapsack." },
    story: { e: "Your bag may weigh only a few kilos. Each thing has a weight, and points for how much fun it brings. What do you pack?", c: "<code>dp[c]</code> is the best value with capacity <code>c</code>. The loop direction decides if an item counts once or many times." },
    task: { e: "Find out which things bring the most points without going over the limit.", c: "Find out what each <code>dp[c]</code> becomes, and which entry it is read from." },
    press: { e: "Press a thing on your bed: you own one, then two, then none of it.", c: "Press an item for one copy, then two, then none." },
    watch: { e: "The marked note that each new number is read from. Is the new thing in it already?", c: "The marked entry that each new value is read from. Does it hold this item already?" },
    got: ({ order }) => order === "down"
      ? { e: "For each thing there are two choices: leave it out, or take it and fill the rest of the bag in the best way, which is noted already. With the heavy bag first, no thing is counted twice.", c: "Each item is skipped or taken: " + C_("max(dp[c], dp[c - w] + v)") + ". When the loop goes down, " + C_("dp[c - w]") + " is still from before this item, so the item counts once. O(n · C) time, and one row of memory." }
      : { e: "The order in which you fill in the notes decides how often a thing counts. With the light bag first, a note can hold the new thing already, and then it is packed again. With the heavy bag first, it can't.", c: "The loop direction decides how often an item counts. Upwards, " + C_("dp[c - w]") + " may hold this item already: unbounded knapsack. Downwards, it is always from before this item: 0/1 knapsack." },
    quiz: { q: { e: "A gift card: the best you can get so far is 7 points for $30 and 5 points for $20. A new thing costs $10 and brings 3 points. What is the best for $30 now?", c: "<code>dp[30]</code> is 7 and <code>dp[20]</code> is 5. The next item is <code>(10, 3)</code>, and it may be used once. What is <code>dp[30]</code> now?" },
      opts: [{ e: "7 points, without the new thing", c: "7" }, { e: "8 points, with the new thing", c: "8" }, { e: "10 points, with the new thing", c: "10" }], a: 1,
      why: { e: "If you take the new thing, $20 are left, and the best for $20 is 5 points. 5 + 3 = 8, and that beats the 7. You can't have 7 + 3, because the new thing costs money too.", c: "Taking it leaves 30 - 10 = 20, so it's " + C_("dp[20] + 3 = 8") + ". Leaving it out gives 7. The larger one stays." } },
    start: { own: [1, 1, 1, 0, 0], C: 6, order: "down" },
    inputs: [
      { k: "order", n: { e: "Fill in the notes", c: "Capacity loop" }, t: "pick", opts: [["down", { e: "Heavy bag first", c: "Downwards" }], ["up", { e: "Light bag first", c: "Upwards" }]] },
      { k: "C", n: { e: "Weight limit", c: "C" }, t: "range", min: 3, max: 6, fmt: (v, code) => code ? String(v) : v + " kg" },
    ],
    check: ({ own }) => !total(own) ? "Leave at least one thing on the bed." : total(own) > MOST ? `${MOST} things are enough for this picture. Press one you already have to put it away.` : "",
    turn: { inp: { own: [0, 0, 1, 1, 1], C: 5, order: "down" }, e: "Other things on the bed, and only 5 kg. Which notes get better, and what goes into the bag?", c: "Other items, and C is 5. Which entry is each dp[c] read from, and what is dp[5] in the end?" },
    tries: [
      { n: { e: "Light bag first", c: "Loop upwards" }, inp: { own: [1, 1, 1, 0, 0], C: 6, order: "up" } },
      { n: { e: "Two games, really", c: "Two copies (bounded)" }, inp: { own: [1, 0, 2, 0, 0], C: 4, order: "down" } },
      { n: { e: "Everything fits", c: "All items fit" }, inp: { own: [0, 1, 1, 0, 0], C: 6, order: "down" } },
    ],
    random(r) { const own = POOL.map(() => 0), n = 2 + Math.floor(r() * 4); for (let i = 0; i < n; i++) { const k = Math.floor(r() * POOL.length); if (own[k] < 2) own[k]++; } return { own, C: 3 + Math.floor(r() * 4), order: r() < .6 ? "down" : "up" }; },
    hint: { e: "Press a thing: you own one, two or none of it. Or fill in the notes from the other side.", c: "Press an item for one copy, two or none. Then flip the loop direction." },
    code: ({ order }) => order === "down" ? R`def knapsack01(items, C):
    dp = [0] * (C + 1)
    for w, v in items:
        for c in range(C, w - 1, -1):   # each item once
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[C]` : R`def knapsack_unbounded(items, C):
    dp = [0] * (C + 1)
    for w, v in items:
        for c in range(w, C + 1):       # unlimited copies
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[C]`,
    run({ own, C, order }, add) {
      const L = things(own), down = order === "down", dp = Array(C + 1).fill(0), pack = dp.map(() => []), rows = [dp.slice()], heavy = sum(L, "w");
      const s = o => Object.assign({ row: 0, at: null, from: null, done: [], old: null, take: null, again: false, bag: null, rows, end: false }, o);
      add([2], s({}), `You may pack ${C} kg, and everything together weighs ${heavy} kg. Each square is a note: the most points for one size of bag. All notes begin with 0. Take the things one by one, and see which notes get better.`,
        `${C_("dp")} has an entry for every capacity from 0 to ${C}. With no items yet, the best value is 0 everywhere.`);
      let cells = 0, asked = false;
      L.forEach((x, p) => {
        const { w, v, l } = x, nth = L.slice(0, p).filter(q => q.id === x.id).length, the = nth ? `second ${l}` : l, row = p + 1;
        rows.push(dp.slice()); const done = [];
        if (w > C) return add([3, 4], s({ row }), `The ${the} weighs ${w} kg. That is over the limit on its own, so no note changes.`, `${C_("w = " + w)} is more than ${C_("C = " + C)}, so the range is empty and nothing changes.`);
        const cs = Array.from({ length: C - w + 1 }, (_, i) => down ? C - i : w + i), fine = p < 2 || cells + cs.length <= 14; if (fine) cells += cs.length;
        let better = 0, twice = false;
        cs.forEach((c, i) => {
          const r = c - w, old = dp[c], take = dp[r] + v, win = take > old, again = pack[r].filter(q => q === x.id).length > nth;
          const was = pack[c]; if (win) { dp[c] = take; pack[c] = [...pack[r], x.id]; better++; twice = twice || again; }
          rows[row] = dp.slice(); done.push(c); const last = i === cs.length - 1;
          if (!fine && !last) return;
          let ask = null;
          if (p === 0 && r >= w && !asked) { asked = true; ask = { q: { e: `So far you've looked at one ${l}, and it brings ${pts(v)}. What will the note for ${c} kg say?`, c: `Only (${w}, ${v}) so far. What does dp[${c}] become?` }, opts: [0, v, 2 * v].map(n => ({ e: pts(n), c: String(n) })), a: down ? 1 : 2, why: down ? { e: `After the ${l}, ${r} kg are free. The note for ${r} kg hasn't been touched yet, so it still means a bag without the ${l}.`, c: `dp[${r}] is still 0, because the loop gets there later. So the item counts once.` } : { e: `You read the note for ${r} kg, and you changed that one a moment ago. It has the ${l} in it already, so the ${l} is counted again.`, c: `dp[${r}] was updated earlier in this pass and already holds this item. So it is added a second time.` } }; }
          else if (p === 1 && c === C && fine) { const o = [...new Set([r, c - 1, w, c])].slice(0, 3).sort((a, b) => a - b); if (o.length > 1) ask = { q: { e: `Say the ${the} (${w} kg) goes into a bag of ${c} kg. Which note tells you how to fill the rest?`, c: `c = ${c} and w = ${w}. Which entry says what the rest of the bag is worth?` }, opts: o.map(n => ({ e: `The note for ${n} kg`, c: `dp[${n}]` })), a: o.indexOf(r), why: { e: `${c} − ${w} = ${r}. That's the space that is left, and you already know the best way to use it.`, c: `Taking the item leaves c - w = ${r}, and dp[${r}] is the best value for that space.` } }; }
          else if (p > 1 && p === L.length - 1 && c === C && fine) { const m = Math.max(old, take), o = [...new Set([m, old, old + v, take, m + 1, m + 2])].slice(0, 3).sort((a, b) => a - b); ask = { q: { e: `The last thing: the ${the}, ${w} kg and ${pts(v)}. The note for ${C} kg says ${old} so far. What will it say now?`, c: `Last item (${w}, ${v}). dp[${C}] = ${old} and dp[${r}] = ${take - v}. What is dp[${C}] now?` }, opts: o.map(n => ({ e: pts(n), c: String(n) })), a: o.indexOf(m), why: { e: `With the ${the}, only ${r} kg are left for other things. That gives ${take - v} + ${v} = ${take}, and without it you have ${old}. The better one stays.`, c: `max(${old}, ${take - v} + ${v}) = ${m}. You can't just add v to dp[${C}]: the item needs space.` } }; }
          const st = s({ row, at: c, from: r, done: done.slice(), old, take, again, bag: pack[c] });
          if (!fine) return add([3, 4, 5], st, `Now the ${the}, in the same way for ${cs.length > 1 ? `every bag from ${cs[0]} to ${c} kg` : `a bag of ${c} kg`}. ${better ? `${better === 1 ? "One note gets" : better + " notes get"} better.${twice ? ` But some now have more ${l}s than you own.` : ""}` : "No note gets better, so it isn't worth its weight here."}`,
            `Item (${w}, ${v}): the inner loop runs ${cs.length > 1 ? `from ${C_("c = " + cs[0])} to ${c}` : `once, for ${C_("c = " + c)}`}. ${better ? `${better} ${better === 1 ? "entry" : "entries"} improved.` : "No entry improved."}${twice ? " Some read an entry that already held this item." : ""}`);
          const rest = pack[c].slice(), gone = was.filter(q => { const k = rest.indexOf(q); if (k < 0) return true; rest.splice(k, 1); return false; });
          const tail = win ? again ? ` But that note already had the ${l} in it, so now it's packed ${pack[c].filter(q => q === x.id).length > 2 ? "again and again" : "twice"}!` : gone.length ? ` That beats the ${old} so far, so ${words(gone)} must make room.` : "" : ` ${take === old ? "That's just as good as" : "That's worse than"} the ${old} you have, so the note stays.`;
          add(i ? [4, 5] : [3, 4, 5], st, `${i ? `A bag of ${c} kg` : down && !p ? `Now the ${the}. Begin with the heaviest bag, ${c} kg` : `Now the ${the}, starting with a bag of ${c} kg`}: ${r ? `put ${i ? "the " + l : "it"} in and ${r} kg ${r === 1 ? "is" : "are"} left. The note for ${r} kg ${down && !p && !i ? `has no ${l} in it yet, so it says ${take - v}` : `says ${take - v}`}` : `${i ? "the " + l : "it"} fills the bag alone, so the rest brings 0`}, plus ${v} makes ${take}.${tail}`,
            `${C_(`dp[${r}] + ${v} = ${take}`)} against ${C_(`dp[${c}] = ${old}`)}: ${win ? "take it" : "keep the old value"}. ${down ? i ? last ? `Entries below ${w} have no space for it.` : win ? `${C_(`dp[${r}]`)} is still from before this item.` : "The item isn't worth its space here." : `The loop goes down, so ${C_(`dp[${r}]`)} is still from before this item.` : again ? `${C_(`dp[${r}]`)} already holds this item, so ${win ? "it counts more than once" : "this would use it again"}.` : `${C_(`dp[${r}]`)} hasn't changed in this pass.${c + w <= C ? ` But ${C_(`dp[${c + w}]`)} will read ${C_(`dp[${c}]`)} later.` : ""}`}`, ask);
        });
      });
      const top = dp[C], ids = pack[C], over = count(ids).some((n, i) => n > own[i]), real = best01(L, C), G = greedy(L, C), many = count(ids).findIndex((n, i) => n > own[i]);
      add([6], s({ row: L.length, at: C, bag: ids, end: true }),
        !ids.length ? "Nothing on the bed fits, so the bag stays empty."
          : over ? `The notes say ${pts(top)}, with ${words(ids)}. But you own only ${own[many]} ${POOL[many].l}${own[many] === 1 ? "" : "s"}! That's right for a shop with plenty of everything, but wrong for your bed. With the heavy bag first, this can't happen.`
          : !down ? `${pts(top)}, the same as the honest answer. This time the wrong side did no harm, and that makes the mistake hard to spot.`
          : `The best bag: <b>${words(ids)}</b>, ${pts(top)}. ${G.v < top ? `Taking the most points per kilo first gives ${words(G.take.map(x => x.id))}, only ${G.v}. ` : ""}`,
        !ids.length ? `Every item is heavier than ${C_("C")}, so ${C_("dp[C]")} is still 0.`
          : over ? `${C_(`dp[${C}] = ${top}`)} uses an item more often than you have it. Upwards is right for <b>unbounded</b> knapsack, such as coin change. With the copies you have, the answer is ${real}, and the loop must go down.`
          : !down ? `${C_(`dp[${C}] = ${top}`)}, the same as 0/1 knapsack here. A single test can pass with the wrong loop direction, so test a case where a small item fits twice.`
          : `Returns ${top}. ${G.v < top ? `Greedy by value per weight gets only ${G.v}, because items can't be split. ` : ""}The time is O(n · C): ${L.length} ${L.length === 1 ? "item" : "items"} times up to ${C} capacities.`);
      return top;
    },
    draw(s, { inp: { own, C, order }, code }) {
      const L = things(own), cap = [...Array(C + 1).keys()], cols = cap.map(String), bagged = s.bag ? count(s.bag) : null, now = s.at !== null && !s.end;
      return [
        { t: "cells", k: "own", can: code ? "Press an item for 1, 2 or 0 copies" : "Press a thing to own 1, 2 or none", cap: (code ? "Items (w, v)" : "On your bed") + (own.includes(0) ? code ? ", grey: 0 copies" : " (grey: you own none)" : ""), items: POOL.map(p => { const n = own[p.id]; return { k: p.id, pic: code ? undefined : p.l, v: (n > 1 ? "2× " : "") + (code ? `${p.w},${p.v}` : p.n), sub: code ? p.l : `${p.w}kg +${p.v}`, tap: "i" + p.id, lbl: `${p.n}, ${p.w} kg, ${pts(p.v)}. You own ${n}. Press to change`, cls: !n ? "dim" : s.row && !s.end && L[s.row - 1].id === p.id ? "on" : "" }; }) },
        { t: "grid", k: "notes", cap: code ? `dp after each item, c = 0 to ${C}` : `Most points for each size of bag, 0 to ${C} kg`, cols, rows: [code ? "[0]" : "none", ...L.map(p => code ? `${p.w},${p.v}` : p.n)],
          cells: [0, ...L].map((_, y) => cap.map(c => y > s.row ? { v: "", cls: "dim" } : { v: s.rows[y][c], cls: y < s.row ? "" : now && c === s.at ? "on" : now && c === s.from ? s.again ? "bad" : "wait" : s.end ? c === C ? bagged.some((n, i) => n > own[i]) ? "bad" : "ok" : "" : s.done.includes(c) ? "seen" : "" })) },
        now ? { t: "vars", k: "two", half: true, more: true, items: [[code ? `dp[${s.at}] before` : "leave it out", s.old, s.take > s.old ? "" : "on"], [code ? `dp[${s.from}] + v` : "take it", s.take, s.take > s.old ? "on" : ""]] } : null,
        s.bag ? { t: "list", k: "bag", kind: "plain", half: true, more: true, cap: code ? `What dp[${s.at}] stands for` : `In the bag of ${s.at} kg`, items: bagged.flatMap((n, i) => n ? [{ k: i, pic: code ? undefined : POOL[i].l, v: (n > 1 ? n + "× " : "") + (code ? `(${POOL[i].w}, ${POOL[i].v})` : POOL[i].n), cls: n > own[i] ? "bad" : "", sub: n > own[i] ? `${n - own[i]} too many` : undefined }] : []), empty: "nothing" } : null,
      ].filter(Boolean);
    },
    tap(k, s, inp) { const i = +k.slice(1), n = inp.own[i]; inp.own[i] = n === 0 ? 1 : n === 1 && total(inp.own) < MOST ? 2 : 0; return { inp }; },
    goals: [
      { n: { e: "Trick the notes: get a best bag with something you don't have", c: "Get an answer that uses an item more often than you have it" }, ok: x => x.end && !!x.s.bag && count(x.s.bag).some((n, i) => n > x.inp.own[i]), by: { inp: { own: [1, 1, 1, 0, 0], C: 6, order: "up" } },
        hint: { e: "In which order can a note have the new thing in it already, when you read it?", c: "In which direction can dp[c - w] hold the item already?" }, how: { e: "It fills in the notes with the light bag first. So the note for 3 kg has the book in it when the one for 6 kg is made: 2 books, but you own one.", c: "It loops upwards. dp[3] holds the book already when dp[6] is made from it. So the book counts twice: 5 + 5 = 10." } },
      { n: { e: "Limit 6 kg, heavy bag first: get 10 points honestly", c: "C = 6, looping downwards: get dp[C] = 10" }, ok: x => x.end && x.inp.order === "down" && x.inp.C === 6 && x.result === 10, by: { inp: { own: [2, 1, 1, 0, 0], C: 6, order: "down" } },
        hint: { e: "You may own two of the same thing. Which two weigh 6 kg and bring 10 points?", c: "Press an item for a second copy. Which two weigh 6 and are worth 10?" }, how: { e: "It puts a second book on the bed. Two books weigh 6 kg and bring 5 + 5 = 10 points, and this time you really own both.", c: "It adds a second (3, 5) to the items. Two copies use the capacity of 6 and give 10, and each copy counts once." } },
      { n: { e: "Light bag first, and still right, with 3 things that don't all fit", c: "Loop upwards and still get the 0/1 answer, with 3 items that don't all fit" }, ok: x => { const L = things(x.inp.own); return x.end && x.inp.order === "up" && L.length >= 3 && sum(L, "w") > x.inp.C && x.result === best01(L, x.inp.C) && !count(x.s.bag).some((n, i) => n > x.inp.own[i]); }, by: { inp: { own: [1, 1, 1, 0, 0], C: 5, order: "up" } },
        hint: { e: "It only goes wrong if the same thing fits twice and that brings more. Try another limit.", c: "Loop upwards, and choose C so that two copies never win." }, how: { e: "It lowers the limit to 5 kg. Two books no longer fit, and two games bring only 6. So the book and the game win with 8 points.", c: "With C = 5, two copies of (3, 5) don't fit, and two of (2, 3) give only 6. So the answer is 8 in both directions." } },
    ],
    think: ["\"Choose some of these, within a limit\" or \"make exactly this total\" is a knapsack, even if nobody mentions a bag.", "Ask how often each thing may be used. Once: loop down. As often as you like, such as coins: loop up. Twice: write it into the list two times and loop down.", "Swap <code>max</code> for <code>+</code> and start with <code>dp[0] = 1</code>, and the table counts ways instead.", "The work grows with the size of the limit. With a limit in the billions you need another idea."],
    life: ["Packing hand luggage for a flight with a weight limit.", "Choosing which jobs to run on a computer with a fixed amount of memory.", "Splitting a team or a pile of bills into two halves that are as equal as possible."],
    map: [["A thing with its weight and points", "An item <code>(w, v)</code>"], ["The weight limit", "<code>C</code>"], ["The note for a bag of 4 kg", "<code>dp[4]</code>"], ["Leave it out, or take it and fill the rest", "<code>max(dp[c], dp[c - w] + v)</code>"], ["Heavy bag first: each thing once", "0/1 knapsack, loop down"], ["Light bag first: as if a shop had plenty", "Unbounded knapsack, loop up"], ["You own two of it", "Bounded knapsack: two copies in <code>items</code>"]],
    limit: "The weights and points are made up, and real bags also have a size and a shape. The program keeps only one list and overwrites it. The older rows stay on screen so that you can compare.",
    py: ({ own, C, order }) => `${order === "down" ? "knapsack01" : "knapsack_unbounded"}([${things(own).map(x => `(${x.w}, ${x.v})`).join(", ")}], ${C})`,
  });
})();
// ==== dsa.twoheaps ====
// Two heaps: ads for used bikes in two piles, tops facing each other. Every new ad goes left, the left top goes right, and one may come back.
(() => {
  const MAX = 12, TRAY = [20, 90, 140, 250, 400, 900], C = x => `<code>${x}</code>`;
  // the same steps as Python's heapq, so that the lists on screen are the real ones. key: what the heap compares
  const sift = (h, i, key) => { const x = h[i]; while (i) { const p = (i - 1) >> 1; if (key(x) < key(h[p])) { h[i] = h[p]; i = p; } else break; } h[i] = x; };
  const push = (h, x, key) => { h.push(x); sift(h, h.length - 1, key); };
  const pop = (h, key) => { const last = h.pop(); if (!h.length) return last; const top = h[0], n = h.length; let i = 0, c = 1; while (c < n) { if (c + 1 < n && !(key(h[c]) < key(h[c + 1]))) c++; h[i] = h[c]; i = c; c = 2 * i + 1; } h[i] = last; sift(h, i, key); return top; };
  const neg = x => -x.v, pos = x => x.v, median = s => s.lo.length > s.hi.length ? s.lo[0].v : (s.lo[0].v + s.hi[0].v) / 2;
  const all = s => s.lo.concat(s.hi).map(x => x.v), avg = L => Math.round(10 * L.reduce((a, b) => a + b, 0) / L.length) / 10;
  const pick = (right, pool) => { const o = [...new Set([right, ...pool])].slice(0, 3).sort((a, b) => a - b); return { opts: o, a: o.indexOf(right) }; };
  function put(s, v, add, asks = {}, lead = "") {
    const x = { v, id: s.ids++ }, before = s.lo.length ? median(s) : null, vals = all(s);
    const read = () => { s.med = median(s); s.meds.push(s.med); }, even = () => `(${s.lo[0].v} + ${s.hi[0].v}) / 2`;
    s.last = { v, before }; s.fresh = false; s.moved = null; s.now = x.id;
    push(s.lo, x, neg);
    if (s.lo.length === 1 && !s.hi.length) { s.fresh = true; read(); return add([6, 7, 8, 9, 11, 12], s, `${lead}The first ad: ${v}. With only one price, that one is the middle.`, `${lead}${v} goes into ${C("lo")}, across to ${C("hi")} and straight back, so that ${C("lo")} is never the smaller one. The median is ${C("-lo[0]")} = ${v}.`); }
    const top = s.lo[0];
    add([6], s, `${lead}A new ad: ${v}. ${s.ids < 3 || s.live ? "Every new ad goes to the cheap pile on the left first" : "It goes to the left first"}${top.id === x.id ? ", and this one costs the most there, so it's on top." : `. ${top.v} stays on top, because it costs ${top.v === v ? "just as much" : "more"}.`}`,
      `${lead}Push ${C("-" + v)} into ${C("lo")}. The minus turns Python's min-heap into a max-heap, and ${top.id === x.id ? `${v} is now its largest` : `${top.v} is still its largest`}.`, asks.push);
    pop(s.lo, neg); push(s.hi, top, pos); s.now = top.id;
    const back = s.hi.length > s.lo.length; if (!back) { s.fresh = true; read(); }
    add(back ? [7] : [7, 8, 11, 13], s, `The top card on the left, ${top.v}, moves to the right pile. ${top.id === x.id ? "Now nothing on the left costs more than anything on the right." : top.v === v ? `The new ${v} stays. It costs the same, so it makes no difference which one goes.` : `The new ${v} stays, because ${top.v} is closer to the other half.`} ${back ? "But the right pile is bigger now." : `Both piles are equally big, so the middle lies halfway between the two tops: ${s.med}.`}`,
      `${C("lo")} gives its largest, ${top.v}, to ${C("hi")}. So everything in ${C("lo")} is ≤ everything in ${C("hi")}. ${back ? `But ${C("hi")} has ${s.hi.length} items and ${C("lo")} only ${s.lo.length}.` : `The sizes are equal, so the median is ${even()} = ${s.med}.`}`, asks.move);
    if (!back) return;
    const y = pop(s.hi, pos); push(s.lo, y, neg); s.now = y.id; s.fresh = true; read();
    const m = s.med;
    add([8, 9, 11, 12], s, `The top card on the right, ${y.v}, comes ${y.id === top.id ? "straight back" : "over"}. The left pile may have one more, so its top is the middle: <b>${m}</b>${before === null ? "." : m === before ? ", just as before." : `, after ${before}.`}`,
      `${C("hi")} gives its smallest, ${y.v}, back. ${C("lo")} has one more, so the median is ${C("-lo[0]")} = ${m}. At most five pushes and pops, each O(log n), and nothing was sorted.`, asks.back);
  }
  PLAY({
    id: "dsa.twoheaps",
    name: { e: "What does a used bike normally cost?", c: "Running median with two heaps" },
    aim: { e: "Know the middle of a growing list at any moment, without sorting it.", c: "Get the median of a stream in O(1), with O(log n) for each new value." },
    link: { e: "The cheaper half is a heap with its highest price on top, the other half a heap with its lowest on top. The two tops meet in the middle: that's the median.", c: "lo is a max-heap with the smaller half, hi a min-heap with the larger half. Their sizes differ by 1 at most, so the median is always at the tops." },
    story: { e: "Ads for used bikes keep coming in. If you lined up all prices from low to high, which one would be in the middle?", c: "The smaller half is in a max-heap <code>lo</code>, the larger half in a min-heap <code>hi</code>. The median sits at the two tops." },
    task: { e: "Find out which cards change sides with each new ad, and what the middle price is then.", c: "Find out which values cross over in each <code>add</code>, and what <code>median()</code> returns." },
    press: { e: "Press a price below the piles: an ad for a bike at that price comes in.", c: "Press a number below the heaps to call <code>add</code> with it." },
    watch: { e: "The two top cards. Which of them cross over, and does the middle ever need a card below them?", c: "The two tops. Which values cross over, and what does " + C("median()") + " read?" },
    got: { e: "To know the middle, you don't have to put all prices in order. Keep a cheaper half and an expensive half, and look only at the card on top of each. When a new price comes in, only top cards change sides.", c: "The median needs only the border between two halves, and " + C("lo") + " and " + C("hi") + " keep it at their tops. Reading it is O(1), each " + C("add") + " is O(log n), and below the tops nothing has to be sorted." },
    quiz: { q: { e: "You sort 1,000 tests into two such piles of 500. On top of the lower half lies a 12, on top of the upper half a 14. What is the middle mark?", c: "<code>lo</code> and <code>hi</code> hold 500 values each. The top of <code>lo</code> stands for 12, the top of <code>hi</code> is 14. What is the median?" },
      opts: [{ e: "You have to look through all 1,000", c: "You have to read all 1,000 values" }, { e: "12, because the lower half is first", c: "12, the top of lo" }, { e: "13, halfway between the two tops", c: "13, the mean of the two tops" }], a: 2,
      why: { e: "500 marks are 12 or lower, and 500 are 14 or higher. So 12 and 14 are the two in the middle, and halfway between them is 13. No other card matters.", c: "Both heaps are equally large, so the two middle values are their tops: (12 + 14) / 2 = 13. Nothing below the tops is read." } },
    start: { first: [60, 200, 30, 90, 900] },
    inputs: [{ k: "first", n: { e: "First ads, in this order", c: "Added first, in this order" }, t: "list" }],
    check: ({ first: f }) => f.length && f.length <= 8 && f.every(x => Number.isInteger(x) && x >= 1 && x <= 999) ? "" : "Give 1 to 8 whole prices from 1 to 999.",
    turn: { inp: { first: [100, 40, 120, 70, 10] }, e: "Five other ads, and this time the first one is expensive. Which cards change sides, and where is the middle?", c: "Five other values. Which ones cross over in each add, and what is the median after the last one?" },
    tries: [
      { n: { e: "Higher every time", c: "Rising numbers" }, inp: { first: [20, 40, 60, 80, 100, 120] } },
      { n: { e: "Lower every time", c: "Falling numbers" }, inp: { first: [120, 100, 80, 60, 40] } },
      { n: { e: "All the same but one", c: "Equal numbers and an outlier" }, inp: { first: [80, 80, 80, 80, 999] } },
    ],
    random: r => ({ first: [...Array(2 + Math.floor(r() * 7))].map(() => 5 * (1 + Math.floor(r() * (r() < .3 ? 190 : 50)))) }),
    hint: { e: "Press a price below the piles: an ad for that price comes in. Watch which card crosses over.", c: "Press a number to add it. Watch which value crosses over." },
    code: R`class MedianFinder:
    def __init__(self):
        self.lo = []   # max-heap (negatives): smaller half
        self.hi = []   # min-heap: larger half
    def add(self, x):
        heapq.heappush(self.lo, -x)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))
    def median(self):
        if len(self.lo) > len(self.hi):
            return -self.lo[0]
        return (-self.lo[0] + self.hi[0]) / 2`,
    run({ first }, add) {
      const s = { lo: [], hi: [], ids: 0, now: null, med: null, fresh: false, meds: [], last: null, live: false };
      add(null, s, `No ads yet. ${first.length === 1 ? "One is" : first.length + " are"} coming, one after the other. You keep two piles: the cheaper half left, the expensive half right. On top lies the card closest to the middle.`, `Two empty heaps. We add ${first.join(", ")} and ask for the median after every one.`);
      let crossed = false;
      first.forEach((v, i) => {
        const vals = all(s), asks = {}, lo = s.lo[0], med = vals.length ? median(s) : 0, now = vals.concat(v).sort((a, b) => a - b), n = now.length, m = n % 2 ? now[n >> 1] : (now[n / 2 - 1] + now[n / 2]) / 2;
        if (i === first.length - 1 && i >= 3) { const o = pick(m, [avg(now), (med + v) / 2, m + 10]); asks.push = { q: { e: `The middle price is ${med}. Now an ad for ${v} comes in. What will the middle be?`, c: `The median is ${med}. After add(${v}), what does median() return?` }, ...o, why: { e: `The new ad only decides which card is in the middle. How far away ${v} is doesn't matter. The average of all prices does feel it: that becomes ${avg(now)}.`, c: `The median moves at most to a neighbour in sorted order, however large or small the new value is. The mean becomes ${avg(now)}.` } }; }
        else if (lo && v < lo.v && !crossed) { crossed = true; const o = pick(lo.v, [v, s.hi.length ? s.hi[0].v : v + 10, v + 5]); asks.move = { q: { e: `${v} has just landed on the left pile. Which ad moves to the right pile now?`, c: `-${v} is in lo. Which value does heappop(self.lo) send across?` }, ...o, why: { e: `Always the highest price on the left, because it is closest to the other half. That is the top card, ${lo.v}.`, c: `lo is a max-heap, so its top is the largest value, ${lo.v}. ${v} belongs in the smaller half and stays.` } }; }
        else if (i === 1) { const o = pick(m, [Math.min(...now), Math.max(...now)]); if (o.opts.length > 2) asks.move = { q: { e: `Two ads, ${now[0]} and ${now[1]}. What is the middle price?`, c: `Two values, ${now[0]} and ${now[1]}. What is the median?` }, ...o, why: { e: "With an even number of ads no single one is in the middle. So you go halfway between the two in the middle.", c: "With an even count, the median is the average of the two middle values: the two tops." } }; }
        if (i === 2) { const H = [s.hi[0].v, Math.max(lo.v, v)].sort((a, b) => a - b); if (H[0] !== H[1]) asks.back = { q: { e: `Now the right pile has two cards, ${H[0]} and ${H[1]}, and the left pile has one. Which card goes to the left?`, c: `hi holds ${H[0]} and ${H[1]}, lo only one value. Which one does heappop(self.hi) give back?` }, opts: H, a: 0, why: { e: `The top card: ${H[0]} is the cheapest on the right, so it's closest to the cheap half.`, c: `hi is a min-heap, so it gives its smallest value, ${H[0]}.` } }; }
        put(s, v, add, asks);
      });
      const L = all(s); s.now = null; s.live = true;
      add(null, s, `${L.length === 1 ? "One ad" : L.length + " ads"}, and the middle price is ${s.med}. ${Math.abs(avg(L) - s.med) >= 50 ? `The average is ${avg(L)}, because it depends on how big each price is. ` : ""}You only ever looked at the two top cards, never below them.`, `median() is ${s.med}, read from the tops alone. ${Math.abs(avg(L) - s.med) >= 50 ? `The mean is ${avg(L)}: it depends on how large each value is. ` : ""}The rest of each heap isn't sorted.`);
      return null;
    },
    acts: () => [],
    act(s, key, add, inp, o) {
      const v = +key.slice(1), lead = o && o.skipped ? "The earlier ads were put away first. " : "";
      if (s.lo.length + s.hi.length >= MAX) { s.now = null; return add(null, s, `${MAX} ads fill this picture. To go on, start again.`, `The picture holds ${MAX} values. Start again to go on. The real heaps have no such limit.`); }
      put(s, v, add, {}, lead);
    },
    draw(s, { code }) {
      const X = [130, 78, 26], place = i => { const l = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** l; return [X[l], 134 + 148 * ((k + .5) / 2 ** l - .5)]; };
      const nodes = (h, left) => h.map((x, i) => { const [a, y] = place(i); return { k: x.id, x: left ? a : 360 - a, y, r: 18, v: left && code ? -x.v : x.v, sub: i ? undefined : code ? (left ? "lo[0]" : "hi[0]") : "top card", cls: x.id === s.now ? "on" : !i ? "seen" : "" }; });
      const edges = (h, w) => h.slice(1).map((x, j) => ({ k: w + (j + 1), a: h[j >> 1].id, b: x.id })), n = s.lo.length + s.hi.length, odd = s.lo.length > s.hi.length, L = all(s);
      const mid = { k: "mid", x: 180, y: code ? 22 : 27, ...(code ? { box: true, bw: 118 } : { pic: "bike", lab: "right" }), v: !n ? "?" : s.fresh ? `${code ? "median" : "middle"} ${s.med}` : "moving…", cls: s.fresh ? "ok" : "wait" };
      const ghost = [!s.lo.length && ["l", 130], !s.hi.length && ["h", 230]].filter(Boolean).map(([k, x]) => ({ k: "none" + k, x, y: 134, r: 18, v: "", cls: "dim" }));
      return [
        { t: "graph", k: "g", h: 214, mw: 500, cap: code ? "lo (negatives) on the left, hi on the right" : "Left: cheaper half. Right: expensive half", alt: `Lower half with ${s.lo.length}, upper half with ${s.hi.length}`, nodes: [mid, ...nodes(s.lo, true), ...nodes(s.hi, false), ...ghost],
          edges: [...edges(s.lo, "l"), ...edges(s.hi, "h"), ...(s.fresh ? [{ k: "ml", a: "mid", b: s.lo[0].id, cls: "on" }, ...(odd ? [] : [{ k: "mh", a: "mid", b: s.hi[0].id, cls: "on" }])] : [])] },
        { t: "vars", k: "v", more: true, items: code ? [["lo", `[${s.lo.map(neg).join(", ")}]`], ["hi", `[${s.hi.map(pos).join(", ")}]`]] : [["left", s.lo.length], ["right", s.hi.length], ...(n ? [["average", avg(L)]] : [])] },
        { t: "cells", k: "new", can: code ? "Press a number to add it" : "Press a price for a new ad", cap: code ? "add(x)" : "Choose a price for a new ad", items: TRAY.map(v => ({ k: v, v, tap: "p" + v, lbl: code ? `Add ${v}` : `An ad for ${v}` })) },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Add an ad that leaves the middle exactly as it is", c: "Add a value that doesn't change the median" }, ok: x => x.acts.length > 0 && !!x.s.last && x.s.fresh && x.s.last.before === x.s.med, by: { acts: ["p90"] },
        hint: { e: "Look at the middle price. What if the next ad costs exactly the same?", c: "What happens if you add the median itself?" }, how: { e: "It adds another ad for 90. Now there are six ads, and the two in the middle are both 90. Halfway between 90 and 90 is still 90.", c: "It adds 90 again. With six values the two tops are 90 and 90, so the median stays 90." } },
      { n: { e: "Let more ads come in until the middle is over 300", c: "Add values until the median is above 300" }, ok: x => x.acts.length > 0 && x.s.fresh && x.s.med > 300, by: { acts: ["p900", "p900", "p900"] },
        hint: { e: "One expensive ad moves the middle only a little. So go on adding them.", c: "One large value moves the median by one place at most. Add several." }, how: { e: "It adds three ads for 900. Each moves the middle a bit further: from 90 to 145, then to 200, then to 550. One alone isn't enough.", c: "It adds 900 three times. The median goes from 90 to 145, 200 and 550: each value moves it only towards its neighbour." } },
      { n: { e: "Make a list with a middle of 100 and an average over 200", c: "Get a median of 100 and a mean above 200" }, ok: x => x.s.fresh && x.s.med === 100 && avg(all(x.s)) > 200, by: { inp: { first: [20, 100, 900] } },
        hint: { e: "One very expensive ad pulls the average up, but the middle doesn't feel it.", c: "One huge value pulls the mean up, but not the median." }, how: { e: "It takes the ads 20, 100 and 900. 100 is in the middle. The average is 340, because 900 is so large: 20 + 100 + 900 = 1020, divided by 3.", c: "It adds 20, 100 and 900. The median is 100, but the mean is 1020 / 3 = 340." } },
    ],
    think: ["When a problem asks for the <b>middle</b> again and again while numbers arrive, split them into two halves and keep only the border handy.", "Two rules make it work: nothing on the left is larger than anything on the right, and the sizes differ by one at most. After every change, repair both.", "If old values must leave too (a sliding window), mark them as deleted and throw them out when they reach a top."],
    life: ["Reports about pay and house prices often give the median, because a few huge numbers pull the average up.", "Apps with a stream of prices or waiting times can show the median without sorting everything again.", "The same pair of heaps helps choose tasks: one for those that can't start yet, one for those that can."],
    map: [["The cheaper pile, highest price on top", "<code>lo</code>, a max-heap made with negatives"], ["The expensive pile, lowest price on top", "<code>hi</code>, a min-heap"], ["A new ad goes left, the left top goes right", "Push into <code>lo</code>, pop, push into <code>hi</code>"], ["The right pile has too many, so one comes back", "<code>if len(self.hi) > len(self.lo)</code>"], ["The middle price", "<code>median()</code>, O(1)"]],
    limit: "The prices are made up. With real piles of paper you would have to search for the new top card each time. A heap finds it by following a single path of cards, and that's why the cards hang in a tree here.",
    pre: "import heapq",
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.meds, s.lo.map(neg), s.hi.map(pos)]; },
    py: ({ first }, acts) => `m, out = MedianFinder(), []\nfor x in [${first.concat(acts.map(a => +a.slice(1))).slice(0, Math.max(MAX, first.length)).join(", ")}]:\n    m.add(x)\n    out.append(m.median())\nRESULT = [out, m.lo, m.hi]`,
  });
})();
// ==== dsa.segtree ====
// Segment tree: an ice cream stand with notes for one day, two days, four and eight. Ask for a range or correct a day; three ways of keeping notes are compared.
(() => {
  const N = 8, C = x => `<code>${x}</code>`, notes = n => n === 1 ? "1 note" : n + " notes", nums = n => n === 1 ? "1 number" : n + " numbers";
  // which days a note covers: [first, last], counted from 0
  const span = i => { let a = i, b = i; while (a < N) { a *= 2; b = 2 * b + 1; } return [a - N, b - N]; };
  const days = ([a, b]) => a === b ? `day ${a + 1}` : b === a + 1 ? `days ${a + 1} and ${b + 1}` : `days ${a + 1} to ${b + 1}`;
  const Up = t => t[0].toUpperCase() + t.slice(1), sum = L => L.reduce((a, b) => a + b, 0);
  const clean = s => Object.assign(s, { now: [], got: [], path: [], range: null, res: null, pick: null, lr: null });
  // the notes that make up a range, from left to right
  const cover = (l, r) => { const T = []; for (let a = l + N, b = r + N; a < b; a >>= 1, b >>= 1) { if (a & 1) T.push(a++); if (b & 1) T.push(--b); } return T.map(i => span(i)).sort((x, y) => x[0] - y[0]); };
  function ask(s, l, r, add, q, lead = "") {
    clean(s); s.range = [l, r - 1]; s.res = 0; const width = r - l; let a = l + N, b = r + N, n = 0; s.lr = [a, b];
    add([16, 17, 18], s, `${lead}How much was sold on ${days(s.range)}? ${width > 1 ? `You could add up ${nums(width)}. But some notes already hold the total of several days.` : "A single day has its own note at the bottom."}`, `${lead}${C(`query(${l}, ${r})`)}: the sum of ${C(`[${l}, ${r})`)}, so ${r} is not included. Start at the leaves: ${C("l = " + a)}, ${C("r = " + b)}.`);
    while (a < b) {
      const T = [], L = [19, 20], word = []; s.now = [];
      if (a & 1) { T.push(a); L.push(21); word.push(a === 1 ? `The top note covers ${days(span(1))}, which is exactly what you want` : `The bigger note above ${days(span(a))} also counts ${days(span(a - 1))}, which you don't want`); s.res += s.t[a]; a++; }
      L.push(22);
      if (b & 1) { b--; T.push(b); L.push(23); word.push(`the bigger note above ${days(span(b))} also counts ${days(span(b + 1))}`); s.res += s.t[b]; }
      L.push(24, 25); n += T.length; s.got.push(...T); s.now = T; const wide = T.length && span(T[0])[1] > span(T[0])[0], was = [a, b]; a >>= 1; b >>= 1; s.lr = [a, b];
      add(L, s, T.length === 2 ? `Take the notes for ${days(span(T[0]))} and for ${days(span(T[1]))} as they are. The bigger notes above them would also count days you don't want.` : T.length ? `${word[0] && Up(word[0])}. So take this note as it is.` : "Both ends of what is left fit bigger notes exactly. Nothing to take here, so look one level higher.",
        T[0] === 1 ? `Node 1 is the root and covers the whole range. Add ${C("t[1]")}, and the loop ends.` : T.length ? `${T.map(i => `Node ${i} is ${i & 1 ? "a right child at the left end" : "a left child at the right end"}`).join(". ")}: ${T.length > 1 ? "their parents reach" : "its parent reaches"} outside the range. Add ${T.map(i => C(`t[${i}]`)).join(" and ")}, then halve ${C("l")} and ${C("r")}.` : `${C("l = " + was[0])} and ${C("r = " + was[1])} are both even, so their parents cover the range exactly. Halve both.`, q); q = null;
    }
    s.now = []; s.lr = [a, b]; s.work.plain[0] += width; s.work.pre[0] += l ? 2 : 1; s.work.tree[0] += n; s.last = { op: "ask", l, r, n }; s.asked.push(s.res);
    add([19, 26], s, `${s.res} in total, from ${notes(n)}${n < width ? ` instead of ${nums(width)}` : ""}. ${n === 1 && width > 1 ? "This range is one of the notes, so a single look was enough." : n < width ? "Every day is counted exactly once." : "For such a short range the notes save nothing."}`,
      `${C("l")} and ${C("r")} have met, so return ${s.res}. ${n === 1 ? "One node was" : n + " nodes were"} read. At most two per level are taken, which makes it O(log n).`);
  }
  function fix(s, i, add, q, lead = "", top = null) {
    clean(s); const v = s.t[i + N] + 2, was = s.t[i + N]; let k = i + N; s.t[k] = v; s.now = [k]; s.path = [k];
    add([9, 10], s, `${lead}The note for day ${i + 1} was wrong: not ${was} but ${v} boxes. Now some bigger notes are wrong too.`, `${lead}${C(`update(${i}, ${v})`)}: leaf ${i} is at index ${i} + ${N} = ${k}. Write the new value there.`);
    while (k > 1) {
      const from = k; k >>= 1; s.t[k] = s.t[2 * k] + s.t[2 * k + 1]; s.now = [k]; s.path.push(k);
      // count before the last step is recorded: the next press goes on from that step
      if (k === 1) { s.work.plain[1] += 1; s.work.pre[1] += N - i; s.work.tree[1] += s.path.length; s.last = { op: "fix", i }; }
      add([11, 12, 13], s, k > 1 ? `The note for ${days(span(k))} includes day ${i + 1}, so work it out again: ${s.t[2 * k]} + ${s.t[2 * k + 1]} = ${s.t[k]}. Only the two notes below it are needed.` : `Last, the note for all ${N} days: ${s.t[2]} + ${s.t[3]} = ${s.t[1]}. Only 4 of the 15 notes had day ${i + 1} in them.`,
        `The parent of ${from} is ${from} // 2 = ${k}. ${C(`t[${k}] = t[${2 * k}] + t[${2 * k + 1}]`)} = ${s.t[k]}.${k === 1 ? " That's the root: 4 writes for 8 values, O(log n)." : ""}`, k === 1 ? top : q); q = null;
    }
  }
  PLAY({
    id: "dsa.segtree",
    name: { e: "How much was sold from day 2 to day 7?", c: "Segment tree: range sums that can change" },
    aim: { e: "Answer for any part of a list quickly, even while its numbers keep changing.", c: "Build a tree that gives range sums and takes updates, both in O(log n)." },
    link: { e: "The notes form a segment tree. Each note is the total of the two below it. So a few notes make up any range of days, and a correction changes only the notes above that day.", c: "Leaves are the values, each parent is the sum of two children. A query reads at most two nodes per level, and an update goes from a leaf to the root." },
    story: { e: "An ice cream stand was open for 8 days. The boss asks for totals and corrects mistakes, so there are notes with totals.", c: "Leaves are the values, every parent is the sum of its two children. The children of <code>t[i]</code> are <code>t[2i]</code> and <code>t[2i+1]</code>." },
    task: { e: "Find out which notes make up a total, and which ones change when one day is corrected.", c: "Find out which nodes a <code>query</code> reads, and which ones an <code>update</code> writes." },
    press: { e: "Press a day to add 2 boxes, or a bigger note to ask for its total. <b>Ask a total</b> lets you press two days.", c: "Press a leaf to add 2, or a bigger node to query its range. <b>query</b> lets you press two leaves." },
    watch: { e: "The bigger notes above the days. When does one save you work, and when does it have to change?", c: "The nodes above the leaves. When does one save work, and when does it have to change?" },
    got: { e: "Each level has notes for twice as many days as the one below. So a few notes make up any range, and each day is in only one note per level. Asking and correcting both stay quick, even with very many days.", c: "Each parent joins two nodes, so there are only about log2(n) levels. A query reads at most two nodes per level, an update writes one. Both take O(log n), while prefix sums rewrite up to n values per update." },
    quiz: { q: { e: "Another stand has such notes for 16 days: single days, pairs, fours, eights and one for all. One day was wrong. How many notes change?", c: "Another tree has 16 leaves instead of 8. How many nodes does one <code>update</code> write?" },
      opts: [{ e: "1, only the note for that day", c: "1, only the leaf" }, { e: "5, one of each size", c: "5, one per level" }, { e: "16, one for each day", c: "16, one per leaf" }], a: 1,
      why: { e: "The day is in one single note, one pair, one four, one eight, and the note for all 16. All other notes stay right. Twice as many days means only one more note to change.", c: "The leaf and its parents up to the root: 16 // 2 // 2 // 2 // 2 = 1, so that's 5 levels with one node each. Twice as many values add one level: O(log n)." } },
    start: { a: [5, 3, 8, 6, 1, 9, 4, 7], from: 2, to: 7, day: 4 },
    inputs: [{ k: "a", n: { e: "Boxes sold on each of the 8 days", c: "a (8 values)" }, t: "list" },
      { k: "from", n: { e: "First total: from day", c: "First query: l + 1" }, t: "range", min: 1, max: N },
      { k: "to", n: { e: "First total: to day", c: "First query: r" }, t: "range", min: 1, max: N },
      { k: "day", n: { e: "Day with the mistake", c: "First update: i + 1" }, t: "range", min: 1, max: N }],
    check: ({ a, from, to }) => a.length !== N || !a.every(x => Number.isInteger(x) && x >= 0 && x <= 50) ? `Give exactly ${N} whole numbers from 0 to 50, one for each day.` : from > to ? "The first day of the total can't come after the last one." : "",
    turn: { inp: { a: [4, 2, 6, 3, 5, 1, 7, 8], from: 1, to: 7, day: 6 }, e: "Eight other days: the total for days 1 to 7, and day 6 was wrong. Which notes do you need?", c: "Other values: query(0, 7), then an update of index 5. Which nodes are read, and which change?" },
    tries: [
      { n: { e: "The same every day", c: "All ones" }, inp: { a: [1, 1, 1, 1, 1, 1, 1, 1], from: 2, to: 8, day: 1 } },
      { n: { e: "One very good day", c: "One large value" }, inp: { a: [2, 1, 0, 40, 0, 1, 2, 3], from: 4, to: 5, day: 4 } },
    ],
    random(r) { const d = () => 1 + Math.floor(r() * N), x = d(), y = d(); return { a: [...Array(N)].map(() => Math.floor(r() * 21)), from: Math.min(x, y), to: Math.max(x, y), day: d() }; },
    hint: { e: "Press a day to correct it (2 more boxes). Or choose \"Ask a total\", then press the first and the last day.", c: "Press a leaf to add 2 to it. Or choose \"query\", then press the first and the last leaf." },
    code: R`class SegTree:
    def __init__(self, a):
        self.n = len(a)
        self.t = [0] * self.n + a
        for i in range(self.n - 1, 0, -1):
            self.t[i] = self.t[2 * i] + self.t[2 * i + 1]

    def update(self, i, v):
        i += self.n
        self.t[i] = v
        while i > 1:
            i //= 2
            self.t[i] = self.t[2 * i] + self.t[2 * i + 1]

    def query(self, l, r):          # sum of a[l:r]
        res = 0
        l += self.n
        r += self.n
        while l < r:
            if l & 1:
                res += self.t[l]; l += 1
            if r & 1:
                r -= 1; res += self.t[r]
            l //= 2
            r //= 2
        return res`,
    run({ a, from, to, day }, add) {
      const s = clean({ t: Array(N).fill(null).concat(a), mode: "fix", work: { plain: [0, 0], pre: [0, 0], tree: [0, 0] }, asked: [], mine: [], last: null });
      add([3, 4], s, "Each circle is a note. At first there is one for each day: the boxes sold. Every total would mean adding up again.", `The values go into the second half of ${C("t")}: value ${C("i")} is at index ${C("i + 8")}.`);
      for (let i = N - 1; i; i--) s.t[i] = s.t[2 * i] + s.t[2 * i + 1];
      add([5, 6], s, "Add the notes in pairs, then the pairs, up to one note for all 8 days. That takes only 7 additions.", `Going from 7 down to 1, both children are always ready. ${C("t[1]")} is the sum of everything, and index 0 stays unused.`);
      const T = cover(from - 1, to), width = to - from + 1, o = [...new Set([T.length, width, T.length > 2 ? T.length - 2 : T.length + 2, T.length + 1])].slice(0, 3).sort((x, y) => x - y);
      ask(s, from - 1, to, add, { q: { e: `How few notes are enough for ${days([from - 1, to - 1])}?`, c: `How many nodes does query(${from - 1}, ${to}) read?` }, opts: o.map(String), a: o.indexOf(T.length), why: { e: `Use the largest notes that hold no other day. Here that means: ${T.map(days).join(", then ")}.`, c: `The largest blocks that stay inside the range hold ${T.map(([x, y]) => y - x + 1).join(" + ")} ${width === 1 ? "value" : "values"}.` } });
      const up = []; for (let k = (day - 1 + N) >> 1; k; k >>= 1) up.push(k);
      fix(s, day - 1, add, { q: { e: `Counting day ${day} itself, how many of the 15 notes have to change?`, c: "Including the leaf, how many of the 15 nodes change?" }, opts: [{ e: "Just that one", c: "1" }, { e: "One on each level", c: "4, one per level" }, { e: "All of them", c: "15" }], a: 1, why: { e: `Day ${day} is part of one pair, one group of four, and the whole. All other notes don't include it.`, c: `Only the leaf and its ancestors contain it: ${day - 1 + N}, then ${up.slice(0, -1).join(", ")} and 1.` } }, "",
        { q: { e: `The note for all 8 days said ${s.t[1]} before the correction. What will it say now?`, c: `t[1] was ${s.t[1]} before this update. What is it now?` }, opts: [s.t[1], s.t[1] + 2, s.t[1] + 8].map(String), a: 1, why: { e: `Day ${day} has 2 boxes more, and the top note counts that day once. So it goes up by 2 as well.`, c: "The leaf went up by 2, and each ancestor contains it exactly once. So the root goes up by 2." } });
      clean(s);
      add(null, s, "Without the bigger notes, every total means adding up day by day. With them, a total takes a few looks, and a correction changes one note on each level.", "A plain list is slow to query, prefix sums are slow to update, and the tree is O(log n) for both.",
        { q: { e: "Now imagine a million days instead of 8. How many notes does one correction touch?", c: "With n = 1,000,000 instead of 8, how many nodes does one update touch?" }, opts: ["About 500,000", "About 21", "About 1,000"], a: 1, why: { e: "Twice as many days add only one more level. Double 1 about 20 times and you reach a million, so there are about 21 levels.", c: "One node per level, and log2 of a million is about 20. Prefix sums would rewrite up to a million." } });
      return null;
    },
    acts: s => [{ k: "ask", n: { e: "Ask a total", c: "query" }, ic: "search", off: s.mode === "ask" && s.pick === null }, { k: "fix", n: { e: "Correct a day", c: "update" }, ic: "tool", off: s.mode === "fix" }],
    act(s, key, add, inp, o) {
      const lead = o && o.skipped ? "The steps before this were finished first. " : "";
      if (key === "ask") { clean(s).mode = "ask"; return add(null, s, `${lead}Which days does the boss want? Press the first day, then the last one.`, `${lead}Press the first leaf of the range, then the last one.`); }
      if (key === "fix") { clean(s).mode = "fix"; return add(null, s, `${lead}Which day was wrong? Press it, and 2 boxes are added.`, `${lead}Press a leaf: ${C("update(i, a[i] + 2)")} runs.`); }
      const i = +key.slice(1);
      if (i < N) { const [a, b] = span(i); return ask(s, a, b + 1, add, null, lead); }
      const d = i - N;
      if (s.mode === "fix") { if (s.t[i] + 2 > 99) { clean(s); return add(null, s, `Day ${d + 1} is full: the stand can't sell more than 99 boxes. Press another day.`, `The picture has room for values up to 99. Press another leaf.`); } s.mine.push(d); return fix(s, d, add, null, lead); }
      if (s.pick === null) { clean(s).pick = d; return add(null, s, `${lead}From day ${d + 1}. Now press the last day.`, `${lead}The range starts at index ${d}. Now press the last leaf.`); }
      const l = Math.min(s.pick, d), r = Math.max(s.pick, d) + 1; ask(s, l, r, add, null, lead);
    },
    draw(s, { code }) {
      const at = i => { const l = Math.floor(Math.log2(i)), k = i - 2 ** l; return [360 * (k + .5) / 2 ** l, 21 + l * 54]; }, inr = i => s.range && i >= N && i - N >= s.range[0] && i - N <= s.range[1];
      const ids = [...Array(2 * N - 1).keys()].map(i => i + 1).filter(i => s.t[i] !== null), W = s.work, low = Math.min(...["plain", "pre", "tree"].map(k => sum(W[k])));
      const row = (k, e, c) => ({ k, cells: [code ? c : e, ...W[k], sum(W[k])], cls: sum(W[k]) && sum(W[k]) === low ? "ok" : "" });
      const what = i => code ? `t[${i}]` : `Note for ${days(span(i))}`;
      return [
        { t: "graph", k: "g", h: 222, mw: 500, can: s.mode === "fix" ? code ? "Press a leaf to add 2 to it" : "Press a day to add 2 boxes" : `Press the ${s.pick === null ? "first" : "last"} ${code ? "leaf" : "day"}${s.pick === null ? "" : " of the range"}`, cap: code ? "t as a tree (the number below is the index)" : s.t[1] === null ? "One note for each day" : "Each note is the sum of the two below it", alt: `Notes for ${N} days in 4 levels`,
          nodes: (code ? [] : [{ k: "boss", x: 24, y: 24, pic: "boss", pw: 42, lab: "right", v: "Boss", sub: s.range ? days(s.range) + "?" : undefined }, { k: "ice", x: 334, y: 24, pic: "icecream", pw: 42, v: "Stand" }]).concat(ids.map(i => ({ k: i, x: at(i)[0], y: at(i)[1], r: 17, v: s.t[i], sub: code ? i : i >= N ? "day " + (i - N + 1) : undefined, tap: "n" + i, lbl: `${what(i)}: ${s.t[i]}. ${i < N ? "Ask for this total" : s.mode === "fix" ? "Press to add 2" : "Press to choose this day"}`,
            cls: s.path.includes(i) ? s.now.includes(i) ? "on" : "seen" : s.got.includes(i) ? "ok" : s.pick === i - N ? "on" : inr(i) ? "seen" : "" }))),
          edges: ids.filter(i => i > 1 && s.t[1] !== null).map(i => ({ k: "e" + i, a: i >> 1, b: i, cls: s.path.includes(i) && s.path.includes(i >> 1) ? "on" : "" })) },
        { t: "vars", k: "v", more: !s.range, items: s.range ? code ? [["res", s.res, "on"], ["l", s.lr[0]], ["r", s.lr[1]]] : [["total so far", s.res, "on"], ["notes used", s.got.length]] : code ? [["mode", s.mode === "ask" ? "query" : "update"]] : [["pressing a day will", s.mode === "ask" ? "choose it" : "add 2 boxes"]] },
        { t: "table", k: "w", more: true, cap: code ? "query: numbers read. update: numbers written" : "Ask: numbers read. Fix: numbers changed", cols: code ? ["", "query", "update", "sum"] : ["", "Ask", "Fix", "Sum"], rows: [row("plain", "Just adding up", "plain list"), row("pre", "Running totals", "prefix sums"), row("tree", "Tree of notes", "SegTree")] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Get a total of 4 days or more by reading a single note", c: "Query 4 values or more by reading one node" }, ok: x => !!x.s.last && x.s.last.op === "ask" && x.s.last.n === 1 && x.s.last.r - x.s.last.l >= 4, by: { acts: ["ask", "n8", "n11"] },
        hint: { e: "Which notes above the days cover four days or more?", c: "Which nodes cover at least four values? Query exactly such a range." }, how: { e: "It asks for days 1 to 4. There is one note for exactly these four days, so it reads that and nothing else.", c: "It runs query(0, 4). Node 2 covers exactly these four values, so one read is enough." } },
      { n: { e: "Find a range that needs only 2 notes, though it has 5 days or more", c: "Query 5 values or more by reading exactly 2 nodes" }, ok: x => !!x.s.last && x.s.last.op === "ask" && x.s.last.n === 2 && x.s.last.r - x.s.last.l >= 5, by: { acts: ["ask", "n8", "n13"] },
        hint: { e: "Begin with the largest note that doesn't cover everything. What can you put next to it?", c: "Take a node with four leaves, and put a smaller node right next to it." }, how: { e: "It asks for days 1 to 6. The note for days 1 to 4 and the one for days 5 and 6 lie next to each other, and together they fit exactly.", c: "It runs query(0, 6). Node 2 covers indexes 0 to 3, node 6 covers 4 and 5. Together that's the whole range." } },
      { n: { e: "Correct two days that have only the top note in common", c: "Update two leaves whose only common ancestor is the root" }, ok: x => !!x.s.last && x.s.last.op === "fix" && x.s.mine.some(d => d < N / 2) && x.s.mine.some(d => d >= N / 2), by: { acts: ["n8", "n15"] },
        hint: { e: "Follow the lines up from both days. They should meet as late as possible.", c: "Follow the parents of both leaves. They should meet only at index 1." }, how: { e: "It corrects day 1 and day 8. One is in the note for days 1 to 4, the other in the one for days 5 to 8. So the two ways up meet only at the top.", c: "It updates indexes 0 and 7. Their paths are 8, 4, 2, 1 and 15, 7, 3, 1, so they share only the root." } },
    ],
    think: ["Many questions about ranges and <b>nothing changes</b>? Use prefix sums. A tree is only worth it when the values change in between.", "Any answer that you can put together from two halves works in a tree: sum, smallest, largest. Only the way two notes are joined changes.", "Only sums, one change at a time? A <b>Fenwick tree</b> is shorter. It keeps the top note and every left-hand note, and finds its way with <code>i &amp; -i</code>."],
    life: ["Sales reports by day, week and month: a corrected day only changes its own week, its own month and its own year.", "A knockout tournament: if a match of the first round is replayed, only the matches on its way up to the final can change.", "Text editors for large files often keep pieces of text in a tree with line counts, so they find line 50,000 without counting from the top."],
    map: [["The note for one day", "A leaf, <code>t[i + n]</code>"], ["The note for two, four or eight days", "A parent, <code>t[2i] + t[2i + 1]</code>"], ["Asking for a total", "<code>query(l, r)</code>, without <code>r</code> itself"], ["Correcting a day", "<code>update(i, v)</code>, from the leaf up to the root"], ["Running totals (day 1 up to each day)", "Prefix sums"], ["Just adding up", "A plain list and a loop"]],
    limit: "For a total the table in Details counts the numbers read, for a correction the numbers changed. It doesn't measure time. With 8 days the difference is small. With a million days, a long range needs about 40 notes at most, where adding up needs a million numbers.",
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.t.slice(1), s.asked]; },
    py: ({ a, from, to, day }, acts) => {
      const v = a.slice(), out = [`s, q = SegTree([${a.join(", ")}]), []`, `q.append(s.query(${from - 1}, ${to}))`, `s.update(${day - 1}, ${v[day - 1] += 2})`]; let mode = "fix", pick = null;
      for (const k of acts) { if (k === "ask" || k === "fix") { mode = k; pick = null; continue; } const i = +k.slice(1);
        if (i < N) { const [x, y] = span(i); out.push(`q.append(s.query(${x}, ${y + 1}))`); pick = null; } else if (mode === "fix") { if (v[i - N] + 2 <= 99) out.push(`s.update(${i - N}, ${v[i - N] += 2})`); }
        else if (pick === null) pick = i - N; else { out.push(`q.append(s.query(${Math.min(pick, i - N)}, ${Math.max(pick, i - N) + 1}))`); pick = null; } }
      return out.concat(`RESULT = [s.t[1:], q]`).join("\n");
    },
  });
})();
