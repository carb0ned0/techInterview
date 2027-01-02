// ==== web.css ====
// The CSS cascade: a painter follows notes that don't agree, so for each part of the hut the most exact note counts, and the date only decides between equally exact ones.
(() => {
  const c = t => `<code>${t}</code>`, tup = w => w.join(","), cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2], cap1 = t => t[0].toUpperCase() + t.slice(1), low = t => t[0].toLowerCase() + t.slice(1);
  // the parts of the hut and their CSS properties
  const PROPS = ["background", "border-color", "color"], PART = { background: "walls", "border-color": "roof", color: "door" }, INK = { white: "#ffffff", grey: "#8d99a5", brown: "#8a5a33", red: "#d9463e", yellow: "#f4c430", green: "#3f9d62", blue: "#3b7ddd" };
  // who a note is for: selector, words, weight
  const WHO = { a: ["All huts", "all huts", "all", [0, 0, 1]], "#luna": ["The hut Luna", "the hut Luna", "a name", [1, 0, 0]], ".flag": ["Huts with a flag", "huts with a flag", "a group", [0, 1, 0]], ".sea": ["Huts by the sea", "huts by the sea", "a group", [0, 1, 0]], ".sea.flag": ["Huts by the sea with a flag", "huts by the sea with a flag", "two groups", [0, 2, 0]] };
  const NOTE = { all: { sel: "a", put: { background: "white", "border-color": "grey", color: "brown" } }, name: { sel: "#luna", put: { background: "red" } }, flag: { sel: ".flag", put: { background: "yellow", "border-color": "green" } }, sea: { put: { background: "blue", "border-color": "white" } } };
  const HUT = { luna: { set: ["a", "#luna", ".sea", ".flag"], e: "the hut Luna, by the sea, with a flag", c: "<a id=\"luna\" class=\"sea flag\">" }, trees: { set: ["a", ".flag"], e: "a hut without a name, under the trees, with a flag", c: "<a class=\"flag\">" }, beach: { set: ["a", ".sea"], e: "a hut without a name, by the sea, without a flag", c: "<a class=\"sea\">" } };
  const ORDER = ["all", "name", "flag", "sea"], HUTS = ["luna", "trees", "beach"], note = (k, inp) => { const sel = NOTE[k].sel || inp.who, [title, whom, lab, w] = WHO[sel]; return { k, sel, title, whom, lab, w, put: NOTE[k].put }; };
  const bits = sel => sel.match(/[#.]?\w+/g), level = w => w[0] ? "a name" : w[1] === 2 ? "two groups" : w[1] ? "a group" : "\"all huts\"", than = (a, b) => `${cap1(level(a))} ${a[1] === 2 ? "are" : "is"} more exact than ${a[1] === 2 && b[1] === 1 ? "one" : level(b)}`;
  const be = (p, many, one) => PART[p] === "walls" ? many : one, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const last = (order, k) => order.filter(x => x !== k).concat(k), final = x => Object.fromEntries(Object.entries(x.result).map(([p, r]) => [p, r[1]]));

  PLAY({
    id: "web.css",
    name: { e: "Red, yellow or blue: which note counts?", c: "The cascade: which value does CSS take?" },
    aim: { e: "Find out which note counts when several disagree about the same thing.", c: "Find out which CSS rule wins when several set the same property." },
    story: { e: "A painter follows the owner's notes about the colours of the beach huts. The notes don't agree, and nobody is there to ask.", c: "Four CSS rules speak about links, and they don't agree. The browser has to choose one value for each property." },
    link: { e: "The notes are CSS rules, and the painter is the browser. Who a note is for is its selector, and how exactly it names the hut is its specificity. Each part of the hut is a property.", c: "Only selectors that match are compared, and for each property on its own. An id beats a class, a class beats an element name. Between equals, the last rule wins." },
    task: { e: "See which note decides each part of the hut, and why.", c: "See which rule decides each property, and why." },
    press: { e: "Press a note to write it again today: now it's the newest. Press the hut to go to the next one.", c: "Press a rule to move it to the end. Press the element to take the next one." },
    watch: { e: "When does the newest note count, and when does it count for nothing?", c: "When does the last rule win, and when does it count for nothing?" },
    got: { e: "The most exact note counts: a name before a group, a group before \"all huts\". The date only decides between equals. And each part is decided on its own, so several notes can have a say.", c: "The highest weight wins: an id before classes, a class before element names. The order only decides between equals. And each property is decided on its own, so several rules can have a say." },
    quiz: { q: { e: "Two notes want different colours for the same wall. When does the date decide?", c: "Two rules set the same property of an element. When does their order in the file decide?" },
      opts: [{ e: "Always: the newest note counts", c: "Always: the last rule wins" }, { e: "Only if both are equally exact", c: "Only if both have the same weight" }, { e: "Never: the more exact note counts", c: "Never: only the weight counts" }], a: 1,
      why: { e: "First the painter looks at how exactly the hut is named. Only when that is a draw does the newer note count.", c: "The browser compares the weights first. Only when they are equal does the later rule win." } },
    start: { hut: "luna", newest: "sea", who: ".sea", order: ORDER },
    turn: { inp: { hut: "luna", newest: "name", who: ".sea", order: ["flag", "all", "sea", "name"] }, e: "The same notes, but written in another order. Which note decides the walls, the roof and the door now?", c: "The same rules in another order. Which rule decides each of the three properties now?" },
    inputs: [
      { k: "hut", n: { e: "The hut", c: "Element" }, t: "pick", opts: [["luna", { e: "Luna, sea, flag", c: "#luna .sea .flag" }], ["trees", { e: "No name, flag", c: ".flag" }], ["beach", { e: "No name, sea", c: ".sea" }]] },
      { k: "newest", n: { e: "The newest note", c: "Last rule in the file" }, t: "pick", opts: [["all", { e: "white, grey, brown", c: "white, grey, brown" }], ["name", { e: "red", c: "red" }], ["flag", { e: "yellow, green", c: "yellow, green" }], ["sea", { e: "blue, white", c: "blue, white" }]] },
      { k: "who", n: { e: "The blue and white note is for", c: "Selector of the blue rule" }, t: "pick", opts: [[".sea", { e: "huts by the sea", c: ".sea" }], [".sea.flag", { e: "huts by the sea with a flag", c: ".sea.flag" }], ["#luna", { e: "the hut Luna", c: "#luna" }]] },
    ],
    fix(n, k) { if (k === "newest") n.order = last(n.order, n.newest); n.newest = n.order[3]; return n; },
    tries: [
      { n: { e: "\"All huts\" is written again today", c: "The weakest rule comes last" }, inp: { hut: "luna", newest: "all", who: ".sea", order: ["name", "flag", "sea", "all"] } },
      { n: { e: "Two groups against one name", c: "Two classes against one id" }, inp: { hut: "luna", newest: "sea", who: ".sea.flag", order: ORDER } },
      { n: { e: "A hut without a name", c: "An element without an id" }, inp: { hut: "trees", newest: "sea", who: ".sea", order: ORDER } },
    ],
    random(r) {
      const order = ORDER.slice(); for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      return { hut: r() < .7 ? "luna" : HUTS[1 + Math.floor(r() * 2)], newest: order[3], who: [".sea", ".sea.flag", "#luna"][Math.floor(r() * 3)], order };
    },
    hint: { e: "Press a note in the picture to make it the newest. Here you can also change who the blue and white note is for.", c: "Press a rule in the picture to move it to the end. Here you can also change the selector of the blue rule." },
    code: R`import re

def parts(selector):        # ".sea.flag" -> [".sea", ".flag"]
    return re.findall(r"[#.]?\w+", selector)

def weight(selector):
    found = parts(selector)
    ids = sum(p[0] == "#" for p in found)
    classes = sum(p[0] == "." for p in found)
    return ids, classes, len(found) - ids - classes

def style(element, rules):  # element: {"a", "#luna", ".sea"}
    best = {}
    for selector, declarations in rules:
        if not set(parts(selector)) <= element:
            continue        # this rule is for others
        w = weight(selector)
        for prop, value in declarations.items():
            if prop not in best or w >= best[prop][0]:
                best[prop] = (w, value)
    return best`,
    run(inp, add) {
      const H = HUT[inp.hut], N = inp.order.map(k => note(k, inp)), best = {}, s = { i: -1, st: {}, best, now: [], end: false }, asked = {};
      const once = (k, q) => asked[k] ? null : (asked[k] = 1, q);
      add(13, s, `The painter stands in front of ${H.e}. The owner's notes lie there in the order they were written, the newest one last.`, `The browser wants to draw ${c(H.c.replace("<", "&lt;").replace(">", "&gt;"))}. It goes through the rules from top to bottom, and ${c("best")} is still empty.`);
      N.forEach((x, i) => {
        s.i = i; s.now = []; const no = i + 1, miss = bits(x.sel).find(b => !H.set.includes(b)), P = PROPS.filter(p => x.put[p]), sel = c(x.sel), w = c(tup(x.w)), lead = x.sel === "#luna" ? `Note ${no} is for this hut, by its name.` : `Note ${no} is for ${x.whom}, so for this one too.`;
        if (miss) {
          s.st[x.k] = "aside";
          return add([14, 15, 16], s, `Note ${no} is for ${x.whom}, but this hut ${miss === "#luna" ? "has no name" : miss === ".flag" ? "has no flag" : "isn't by the sea"}. So the painter puts it aside, however exact or new it is.`, `${sel} doesn't match, because the element has no ${c(miss)}. The rule is skipped, however much it weighs.`,
            x.sel === "#luna" ? once("aside", { q: { e: "The next note is for the hut Luna, but this hut has no name. How much does the note count here?", c: "The next rule asks for an id, but this element has none. How much does the rule count here?" }, opts: [{ e: "The most: a name is more exact than a group", c: "The most: an id weighs more than a class" }, { e: "Nothing: it isn't for this hut", c: "Nothing: it doesn't match" }], a: 1, why: { e: "First comes the question who a note is for. Only the notes for this hut are compared at all.", c: "First comes the question whether the selector matches. Only the rules that match are compared at all." } }) : null);
        }
        s.st[x.k] = "read"; let was; const head = [14, 15, 17, 18];
        if (P.every(p => !best[p])) {
          const first = !Object.keys(best).length; for (const p of P) best[p] = [x.w, x.put[p], x.k]; s.now = P;
          return add([14, 15, 17].concat(P.flatMap(() => [18, 19, 20])), s, `${lead} ${first ? "Nobody has said anything before" : `Nobody has said anything about ${and(P.map(p => "the " + PART[p]))} yet`}, so ${P.length > 1 ? "its colours count" : "its colour counts"} for now.`,
            `${sel} matches, with the weight ${w}. Nothing in ${c("best")} stands against it, so ${and(P.map(p => c(p)))} ${P.length > 1 ? "go" : "goes"} in.`);
        }
        P.forEach((p, j) => {
          const L = j ? [18, 19] : head.concat(19), old = best[p], v = x.put[p], part = PART[p], silent = PROPS.filter(z => !x.put[z] && best[z]), more = j ? "" : lead + " ", them = be(p, "them", "it"), turn = `the ${part} ${be(p, "turn", "turns")} ${v}`; s.now = [p];
          if (!old) { best[p] = [x.w, v, x.k]; return add(L.concat(20), s, `${more}Nobody has said anything about the ${part} yet, so here ${x.k === "all" ? "even \"all huts\"" : "this note"} is exact enough: ${turn}.`, `${j ? "" : `${sel} matches. `}${c(p)} isn't in ${c("best")} yet, so any weight is enough: it is now ${c(v)}.`); }
          const d = cmp(x.w, old[0]), before = N.findIndex(z => z.k === old[2]) + 1, two = x.w[1] === 2 && old[0][0], both = x.w[0] ? "both name this hut" : "each is for one group", ow = c(tup(old[0])), same = j && was === old[2]; was = old[2];
          if (d < 0) return add(L, s, same ? `The same goes for the ${part}: note ${before} is more exact, so ${be(p, "they stay", "it stays")} ${old[1]}.` : `${more}${j ? than(old[0], x.w) : "But " + low(than(old[0], x.w))}, so the ${part} ${be(p, "stay", "stays")} ${old[1]}, although this note is newer.`, `${j ? `${w} is` : `${sel} matches, but ${w} is`} lower than ${ow}${two ? ": the ids are compared first, so more classes don't help" : ""}. So ${c(p)} stays ${c(old[1])}, although this rule comes later.`,
            once("weak", { q: { e: `The newer note says: ${v} ${part}. What does the painter do?`, c: `The later rule says ${c(`${p}: ${v}`)}. What is ${c(p)} after it?` }, opts: [{ e: `Leave ${them} ${old[1]}: note ${before} is more exact`, c: `${old[1]}: rule ${before} has more weight` }, { e: `Paint ${them} ${v}: ${two ? "two groups count more" : "the newest note counts"}`, c: `${v}: ${two ? "two classes count more than one id" : "the last rule always wins"}` }], a: 0, why: { e: `${than(old[0], x.w)}. The painter only looks at the date when two notes are equally exact.`, c: `The weights are compared before the order, and ${tup(old[0])} is higher than ${tup(x.w)}.` } }));
          best[p] = [x.w, v, x.k];
          if (d > 0) return add(L.concat(20), s, silent.length && P.length === 1 ? `Note ${no} names this hut, and ${low(than(x.w, old[0]))}: ${turn}. It says nothing about ${and(silent.map(z => "the " + PART[z]))}, so ${silent.length > 1 ? "they stay as they are" : "that stays as it is"}.` : `${same ? `The same goes for the ${part}: ${be(p, "they turn", "it turns")} ${v}.` : `${more}${than(x.w, old[0])}, so ${turn}.`}${silent.length && j === P.length - 1 ? ` About ${and(silent.map(z => "the " + PART[z]))} the note says nothing, so nothing changes there.` : ""}`,
            `${j ? `${w} is higher than ${ow}: the first number that differs decides. So` : `${sel} matches with the weight ${w}. The first number that differs from ${ow} is higher, so`} ${c(p)} is now ${c(v)}.`,
            x.k === "name" && silent.length > 1 ? once("alone", { q: { e: "This note names the hut, so it's the most exact one. But it only speaks about the walls. What happens to the roof and the door?", c: `${c("#luna")} has the highest weight, but it only sets ${c("background")}. What happens to the other two properties?` }, opts: [{ e: "They turn red too", c: "They turn red too" }, { e: "They lose their colours: only this note counts", c: "They are reset: only this rule counts" }, { e: "They keep the colours they have", c: "They keep the values they have" }], a: 2, why: { e: "Each part is decided on its own. A note that says nothing about the roof can't change the roof.", c: "Each property is decided on its own. A rule that doesn't set a property has no say in it." } })
              : silent.includes("color") && P.length === 2 && j ? once("alone", { q: { e: `Note ${no} has a colour for the walls and the roof, but none for the door. What happens to the door?`, c: `${sel} sets ${c("background")} and ${c("border-color")}, but not ${c("color")}. What happens to ${c("color")}?` }, opts: [{ e: `It stays ${best.color[1]}`, c: `It stays ${best.color[1]}` }, { e: `It turns ${v}, like the roof`, c: `It becomes ${v}, like border-color` }, { e: "It loses its colour", c: "It is reset" }], a: 0, why: { e: "Each part is decided on its own. A note that says nothing about the door can't change the door.", c: "Each property is decided on its own. A rule that doesn't set a property has no say in it." } }) : null);
          return add(L.concat(20), s, j ? `Note ${no} is just as exact as note ${before}: ${both}. So now the date decides, and ${turn}.` : `${more}It is just as exact as note ${before}, so now the date decides: ${turn}.`, `${j ? `Rules ${before} and ${no} both weigh ${w}` : `${sel} matches, and it weighs the same as rule ${before}: ${w}`}. With ${c(">=")} the later rule wins a tie, so ${c(p)} is now ${c(v)}.`,
            once("tie", { q: { e: `Note ${before} says ${old[1]}, note ${no} says ${v}, and ${both}. Which colour ${be(p, "do the walls", `does the ${part}`)} get?`, c: `Rules ${before} and ${no} both weigh ${tup(x.w)}. Which value does ${c(p)} get?` }, opts: [{ e: `${cap1(old[1])}: it was there first`, c: `${old[1]}: it was there first` }, { e: `${cap1(v)}: its note is newer`, c: `${v}: it comes later` }, { e: "None: the notes cancel each other out", c: "None: the rules cancel each other out" }], a: 1, why: { e: "Neither note is more exact. Only now does the painter look at the date.", c: "Neither weight is higher. Only now does the order count." } }));
        });
      });
      // the end: what being the newest was good for
      s.i = 4; s.now = []; s.end = true;
      const top = N[3], T = PROPS.filter(p => top.put[p]), won = T.filter(p => best[p][2] === top.k), lost = T.filter(p => !won.includes(p)), E = L => and(L.map(p => "the " + PART[p])), Q = L => and(L.map(p => c(p))), many = new Set(lost.map(p => best[p][2])).size > 1;
      const oe = `for ${E(lost)}, ${many ? "other notes are" : "another note is"} more exact`, oc = `for ${Q(lost)}, ${many ? "other rules have" : "another rule has"} more weight`;
      add([14, 21], s, `${s.st[top.k] === "aside" ? "The newest note isn't for this hut, so it decides nothing." : !won.length ? `The newest note is for this hut too, and still decides nothing: ${oe}.` : lost.length ? `The newest note only decides ${E(won)}: ${oe}.` : `The newest note decides ${E(won)}, because no older note is more exact there.`} So being the newest only helps when no other note is more exact.`,
        `${s.st[top.k] === "aside" ? "The last rule doesn't match, so it decides nothing." : !won.length ? `The last rule matches, and still decides nothing: ${oc}.` : lost.length ? `The last rule only decides ${Q(won)}: ${oc}.` : `The last rule decides ${Q(won)}, because no earlier rule has more weight there.`} So coming last only helps when no other rule weighs more.`);
      return Object.fromEntries(Object.entries(best).map(([p, b]) => [p, [b[0], b[1]]]));
    },
    draw(s, { inp, code: C }) {
      const N = inp.order.map(k => note(k, inp)), H = HUT[inp.hut], has = b => H.set.includes(b), box = (x, y, X, Y) => [[x, y], [X, y], [X, Y], [x, Y]], no = p => N.findIndex(x => x.k === s.best[p][2]) + 1;
      const ink = p => s.best[p] ? { fill: INK[s.best[p][1]] } : { fill: "transparent" }, on = p => s.now.includes(p) ? "on" : "";
      const css = x => `${x.sel} {\n${PROPS.filter(p => x.put[p]).map(p => `  ${p}: ${x.put[p]}`).join(";\n")} }`, words = x => `${x.title}:\n${PROPS.filter(p => x.put[p]).map(p => `${x.put[p]} ${PART[p]}`).join(", ")}`;
      // the hut (or the link), and at its side what each part looks like and which note decided it
      const at = C ? { "border-color": [150, 44, 34], background: [138, 82, 80], color: [100, 94, 124] } : { "border-color": [148, 54, 32], background: [162, 92, 78], color: [122, 124, 124] }, x0 = C ? 192 : 206, wide = t => [...t].reduce((n, h) => n + ("ijl:,. ".includes(h) ? 3.2 : "ftr-".includes(h) ? 4.8 : "mw".includes(h) ? 10.5 : 7.2), 0);
      const lab = PROPS.flatMap(p => { const b = s.best[p], [x, y, ty] = at[p], t = `${C ? p : PART[p]}: ${b ? b[1] : C ? "not set" : "not painted"}`, u = b ? `${C ? "rule" : "note"} ${no(p)}` : ""; return [{ s: "line", k: "l" + p, a: [x, y], b: [x0 - 6, ty], cls: s.now.includes(p) ? "on" : "dim" }, { s: "text", k: "t" + p, x: x0 + wide(t) / 2, y: ty - (u ? 6 : 0), v: t }, ...(u ? [{ s: "dot", k: "u" + p, r: .5, fill: "transparent", line: "transparent", x: x0 + wide(u) * .44, y: ty + 19, v: u }] : [])]; });
      const wave = (x, y) => ({ s: "poly", k: "w" + x + y, open: true, line: "#3b7ddd", pts: [0, 7, 14, 21, 28].map((d, i) => [x + d, y + (i % 2 ? -4 : 3)]) }), poly = (k, p, pts) => ({ s: "poly", k, pts, ...ink(p), cls: on(p) });
      // an invisible shape over all of it can be pressed. Its first corner is there several times, which pulls the hand to that corner
      const press = (lbl, first, ...pts) => ({ s: "poly", k: "press", tap: "hut", lbl, fill: "transparent", line: "transparent", pts: Array(14).fill(first).concat(pts) });
      const out = box(16, 28, 150, 130), inn = box(30, 42, 136, 116), text = (k, pts) => ({ s: "poly", k, pts, ...ink("color"), ...(s.best.color && !on("color") ? { line: INK[s.best.color[1]] } : {}), cls: on("color") });
      const hut = C ? [{ s: "poly", k: "ring", ...ink("border-color"), line: "transparent", pts: [...out, out[0], inn[0], inn[3], inn[2], inn[1], inn[0]] }, { s: "poly", k: "border", fill: "transparent", pts: out, cls: on("border-color") }, poly("walls", "background", inn), text("line1", box(48, 64, 118, 74)), text("line2", box(48, 86, 100, 96)), press("Take the next element", out[0], ...out)]
        : [...(has(".sea") ? [wave(6, 134), wave(6, 145), wave(170, 134), wave(170, 145)] : [{ s: "pic", k: "tree", pic: "tree", x: 20, y: 126, r: 42 }]), ...(has(".flag") ? [{ s: "pic", k: "flag", pic: "flag", x: 115, y: 11, r: 28 }] : []),
          poly("walls", "background", box(52, 72, 162, 148)), poly("roof", "border-color", [[36, 72], [107, 23], [178, 72]]), poly("door", "color", box(92, 100, 122, 148)), press("Go to the next hut", [52, 78], [52, 72], [36, 72], [107, 23], [178, 72], [162, 72], [162, 148], [52, 148])];
      return [
        { t: "lines", k: "notes", prose: !C, num: true, cap: C ? "The rules, in the order of the file" : "The owner's notes, the newest one last", items: N.map((x, i) => ({ k: x.k, v: C ? css(x) : words(x), sub: s.st[x.k] === "aside" ? C ? "no match" : "not this hut" : C ? tup(x.w) : x.lab, tap: x.k, lbl: C ? `Move ${x.sel} to the end` : `Write again today: ${words(x).replace("\n", " ")}`, cls: s.st[x.k] === "aside" ? "dim" : i === s.i ? "on" : s.st[x.k] ? "seen" : "" })) },
        { t: "scene", k: "hut", cap: C ? H.c : cap1(H.e), alt: PROPS.map(p => `${C ? p : PART[p]}: ${s.best[p] ? `${s.best[p][1]}, ${C ? "rule" : "note"} ${no(p)}` : "nothing yet"}`).join("; "), x: [0, 346], y: [0, C ? 140 : 152], h: C ? 154 : 166, down: true, mw: 480, shapes: [...lab, ...hut] },
        { t: "table", k: "best", more: true, cap: C ? "best" : "What counts so far", cols: C ? ["property", "weight", "value"] : ["Part", "Colour", "Said for"], rows: PROPS.filter(p => s.best[p]).map(p => ({ k: p, cells: C ? [p, tup(s.best[p][0]), s.best[p][1]] : [PART[p], s.best[p][1], level(s.best[p][0]).replace(/"/g, "")], cls: s.now.includes(p) ? "seen" : "" })), empty: "nothing yet" },
      ];
    },
    tap(k, s, inp) { if (k === "hut") inp.hut = HUTS[(HUTS.indexOf(inp.hut) + 1) % 3]; else { inp.order = last(inp.order, k); inp.newest = k; } return { inp }; },
    goals: [
      { n: { e: "Give the hut Luna a green roof", c: "Give the element #luna a green border" }, hint: { e: "One note has a green roof on it. Which other note is just as exact, but newer?", c: "One rule has a green border in it. Which other rule weighs the same, but comes later?" }, how: { e: "The note for huts with a flag becomes the newest. It's just as exact as the one for huts by the sea, so the date decides, and the roof turns green.", c: ".flag moves to the end. It weighs 0,1,0 like .sea, so the order decides, and the border is green." }, ok: x => x.end && x.inp.hut === "luna" && final(x)["border-color"] === "green", by: { inp: { hut: "luna", newest: "flag", who: ".sea", order: ["all", "name", "sea", "flag"] } } },
      { n: { e: "Get blue walls on the hut Luna", c: "Give the element #luna a blue background" }, hint: { e: "A name keeps the walls red. What would be just as exact as a name?", c: "An id keeps the background red. What would weigh just as much as an id?" }, how: { e: "The blue and white note is for the hut Luna now, by name. So it's as exact as the red one, and it's newer: the walls turn blue.", c: "The blue rule gets the selector #luna. Now it weighs 1,0,0 like the red one, and it comes later, so the background is blue." }, ok: x => x.end && x.inp.hut === "luna" && final(x).background === "blue", by: { inp: { hut: "luna", newest: "sea", who: "#luna", order: ORDER } } },
      { n: { e: "Make the newest note decide nothing, although it is for this hut", c: "Make the last rule decide nothing, although it matches" }, hint: { e: "Look at what the newest note says. Another note has to be more exact for each of those parts.", c: "Look at what the last rule sets. Another rule has to weigh more for each of those properties." }, how: { e: "The yellow and green note is the newest. But the red one names the hut, and the blue and white one is for two groups: both are more exact.", c: ".flag comes last. But #luna weighs more for the background, and .sea.flag, with two classes, weighs more for the border." }, ok: x => x.end && x.s.st[x.inp.order[3]] === "read" && !PROPS.some(p => x.s.best[p][2] === x.inp.order[3]), by: { inp: { hut: "luna", newest: "flag", who: ".sea.flag", order: ["all", "name", "sea", "flag"] } } },
    ],
    think: ["Don't ask \"which rule wins?\". Ask it for one property at a time: <b>which rules set it, and which of those has the most weight?</b>", "Compare two weights from left to right: ids, then classes, then element names. The first number that differs decides, so even ten classes don't beat one id.", "Does a rule do nothing? Look for the stronger rule that beats it before you make yours stronger.", "One class for each rule keeps all weights equal. Then the order in the file is all you have to think about."],
    life: ["A shop's sign says \"Monday to Friday, 9 to 6\", and a smaller one says \"24 December: 9 to 1\". Everybody follows the more exact sign, whichever was put up last.", "Your phone: sound on for all chats, off for groups, on again for one group. The setting for that one chat counts.", "\"Everybody brings a raincoat, a drink and some money. Kim: no money.\" Kim still brings a raincoat and a drink, because the exception only changes one thing."],
    map: [["The painter", "The browser"], ["A note", "A CSS rule"], ["Who the note is for", "The selector, such as <code>.sea</code>"], ["How exact it is: a name, a group, all huts", "Its weight, the specificity: ids, classes, element names"], ["Walls, roof, door", "<code>background</code>, <code>border-color</code>, and <code>color</code> for the text"], ["The newer note", "The rule further down in the file"], ["What counts so far", "<code>best[prop]</code>: a weight and a value"]],
    limit: "Only how a note names the hut counts here, not how many huts it fits, and CSS does the same. In real CSS, <code>!important</code>, styles written on the element itself and layers (<code>@layer</code>) are all looked at before the weight. And a real painter would ask the owner.",
    py: inp => `style(${JSON.stringify(HUT[inp.hut].set).replace("[", "{").replace("]", "}")}, [${inp.order.map(k => { const x = note(k, inp); return `(${JSON.stringify(x.sel)}, ${JSON.stringify(x.put)})`; }).join(", ")}])`,
  });
})();
// ==== web.how ====
// Front end and back end: the page is only a copy in the browser. The learner changes it with a pen and sees which check still counts on the server.
(() => {
  const C = t => `<code>${t}</code>`, PRICE = 12, MAX = 2, FAKE = 1;
  const money = v => (v < 0 ? "-£" : "£") + Math.abs(v), shirts = n => n < 0 ? "minus 1 shirt" : n === 1 ? "1 shirt" : n + " shirts", up = t => t[0].toUpperCase() + t.slice(1);
  const NO = "1 or 2 shirts, please", fine = n => n >= 1 && n <= MAX;   // what the club's own list allows
  const stops = ({ max, count }) => max === "keep" && count > MAX;   // the page's own limit: this order never leaves Mia's home
  const opt = (...L) => L.map(([e, c]) => ({ e, c }));
  const src = ({ price, max, club }) => `DB = {"price": 12, "max": 2}   # only on the server
TRUST = ${club === "believe" ? "True " : "False"}                  # believe requests?

# back end: GET /shirts
def get_page():
    return dict(DB)   # a copy

# front end: the page's own check
def click_order(page, count):
    if page["max"] and count > page["max"]:
        return None  # no request
    return {"count": count, "price": page["price"]}

# back end: POST /orders
def post_order(body):
    count, price = body["count"], body["price"]
    if not TRUST:
        if not 1 <= count <= DB["max"]:
            return 422, "${NO}"
        price = DB["price"]
    return 201, count * price

def visit(count):
    page = get_page()
${price === FAKE ? `    page["price"] = ${FAKE}   # by the user\n` : ""}${max === "gone" ? `    page["max"] = None  # by the user\n` : ""}    body = click_order(page, count)
    answer = post_order(body) if body else None
    return page, body, answer`;
  // the numbers of the lines that contain these texts, in this order
  const at = (inp, ...t) => { const L = src(inp).split("\n"); return t.map(x => L.findIndex(l => l.includes(x)) + 1); };
  const L = { get: "page = get_page()", copy: "return dict(DB)", price: `page["price"] = 1`, max: `page["max"] = None`, click: "body = click_order(", limit: `if page["max"] and`, stop: "return None", body: `return {"count"`, post: "answer = post_order(", read: "count, price = body", trust: "if not TRUST", range: "if not 1 <=", refuse: "return 422", own: `price = DB["price"]`, ok: "return 201", ret: "return page, body" };

  // the last thing that was sent, as text, the way HTTP/1.1 writes it
  function raw(s) {
    const http = (first, type, body) => [first, "Content-Type: " + type, "Content-Length: " + body.length, "", body];
    if (s.ans && s.told) return s.ans[0] === 201 ? http("HTTP/1.1 201 Created", "application/json", JSON.stringify({ to_pay: s.ans[1] })) : http("HTTP/1.1 422 Unprocessable Content", "application/json", JSON.stringify({ error: s.ans[1] }));
    if (s.body) { const h = http("POST /orders HTTP/1.1", "application/json", JSON.stringify(s.body)); h.splice(1, 0, "Host: club.example.com"); return h; }
    return s.page ? http("HTTP/1.1 200 OK", "text/html", `<b>${PRICE}</b> <input type="number" max="${MAX}">`) : ["GET /shirts HTTP/1.1", "Host: club.example.com", ""];
  }

  PLAY({
    id: "web.how",
    name: { e: "You write £1 on the leaflet. Does the club believe it?", c: "Front end and back end: which check counts?" },
    aim: { e: "See which rules a customer can change, and where a rule has to be checked.", c: "See what a user can change in the page, and why the server has to check for itself." },
    story: { e: "A sports club sells shirts. Mia orders exactly as her leaflet says. You have a pen, and the club has its own list.", c: "A server sends a page with a price and a limit. The user can change that page before the order is sent." },
    link: { e: "The leaflet is the web page in your browser: the front end. The club and its own list are the server: the back end. Mia's message is a request. She asks, but the server decides.", c: "The server sends a copy of its data as a page. The user can change that copy, so a check in the page only helps the user. The server has to check every request." },
    task: { e: "Find out what your pen can change, and who decides about the order in the end.", c: "Find out what a change in the page can do, and who decides about the order in the end." },
    press: { e: "Press the price or the limit on the leaflet, the number of shirts, or what the club does.", c: "Press price or max in the page, count, or TRUST on the server. Each press changes it." },
    watch: { e: "What your pen changes, what it can't reach, and what the club gets to see.", c: `What a change in the page does to ${C("DB")}, and what the server gets to see.` },
    got: { e: "The leaflet is only a copy, so whoever holds it can change it. Its rule helps honest people quickly, but it protects nobody. What counts is checked in the club, with the club's own list.", c: "The page is a copy in the browser, and the user can change all of it. A check there gives quick help. What counts is checked on the server, with the server's own data." },
    quiz: { q: { e: "The leaflet says \"at most 2\" in big red letters. Is that enough to make sure that nobody gets 3?", c: "The page turns the Order button grey when you enter 3. Is that enough to make sure that nobody gets 3?" },
      opts: [{ e: "Yes, everybody can read it", c: "Yes, nobody can press a grey button" }, { e: "Yes, if it comes in a sealed envelope", c: "Yes, if the site uses https" }, { e: "No, it also has to say why", c: "No, the page also has to show a message" }, { e: "No, the club has to count as well", c: "No, the server has to check as well" }], a: 3,
      why: { e: "The leaflet belongs to whoever holds it, so nothing that is written on it can stop anybody. An envelope only keeps strangers out on the way.", c: "The user can change the page, or send a request without it. https protects the data on its way from strangers, not from the user." } },
    start: { price: FAKE, max: "gone", count: 3, club: "look" },
    turn: { inp: { price: FAKE, max: "gone", count: 2, club: "believe" }, e: "Mia wants 2 shirts now, and this club believes every message. What does she pay?", c: "Now count is 2, and TRUST is True: the server believes every request. What is the total?" },
    inputs: [
      { k: "price", n: { e: "Price on the leaflet", c: `page["price"]` }, t: "pick", num: true, opts: [[PRICE, { e: "£12, as it came", c: "12, as sent" }], [FAKE, { e: "£1, by your pen", c: "1, changed" }]] },
      { k: "max", n: { e: "Limit on the leaflet", c: `page["max"]` }, t: "pick", opts: [["keep", { e: "At most 2, as it came", c: "2, as sent" }], ["gone", { e: "Crossed out", c: "None, removed" }]] },
      { k: "count", n: { e: "Mia wants", c: "count" }, t: "pick", num: true, opts: [[1, { e: "1 shirt", c: "1" }], [2, { e: "2 shirts", c: "2" }], [3, { e: "3 shirts", c: "3" }], [-1, { e: "Minus 1 shirt", c: "-1" }]] },
      { k: "club", n: { e: "The club", c: "TRUST" }, t: "pick", opts: [["believe", { e: "Believes messages", c: "True" }], ["look", { e: "Looks in its list", c: "False" }]] },
    ],
    tries: [
      { n: { e: "An honest leaflet, and the club believes it", c: "An honest user, no check" }, inp: { price: PRICE, max: "keep", count: 2, club: "believe" } },
      { n: { e: "Too many shirts, and the club believes it", c: "Too many, and no check" }, inp: { price: PRICE, max: "gone", count: 3, club: "believe" } },
      { n: { e: "Minus 1 shirt, and the club looks", c: "A count of -1, server checks" }, inp: { price: PRICE, max: "keep", count: -1, club: "look" } },
    ],
    random: r => ({ price: r() < .6 ? FAKE : PRICE, max: r() < .6 ? "gone" : "keep", count: [1, 2, 3, 3, -1][Math.floor(r() * 5)], club: r() < .5 ? "believe" : "look" }),
    hint: { e: "The leaflet is on the left, the club on the right. On the last step, you see at once how a change ends.", c: "The page is on the left, the server on the right. On the last step, you see at once how a change ends." },
    code: src,
    run(inp, add) {
      const { price, max, count: n, club } = inp, believe = club === "believe", W = shirts(n), s = { page: null, body: null, at: "", ans: null, told: false, now: "ask", said: [] };
      const ln = (...k) => at(inp, ...k.map(x => L[x])), say = (me, v) => s.said.push({ me, v });
      say(1, "The leaflet, please.");
      add(ln("get"), s, "Mia would like club shirts, so she asks the club for its leaflet. Until it comes, she doesn't know the price or the limit.", `The browser sends ${C("GET /shirts")}. It knows no price and no limit yet, because both are in ${C("DB")} on the server.`);
      s.page = { price: PRICE, max: MAX }; s.now = "copy"; say(0, `Here it is: £${PRICE} each, at most ${MAX}.`);
      add(ln("copy"), s, "The club copies the price and the limit from its list onto a leaflet and sends it to Mia. Now there are two papers, and only one of them is in the club.", `${C("get_page")} answers with a copy, so the page now lives in the browser: that's the <b>front end</b>. ${C("DB")} stays on the server, in the <b>back end</b>.`);

      // your pen
      let asked = false;
      const first = (e, c) => asked ? null : (asked = true, { q: { e: `${e} on Mia's leaflet. What does the club's list say now?`, c }, ...(price === FAKE ? { opts: opt(["£12", "12"], ["£1", "1"], ["£1, but only for Mia", "1, but only for this user"]), a: 0 } : { opts: opt(["No limit any more", "None"], ["At most 2, as before", "Still 2"], ["No limit, but only for Mia", "None, but only for this user"]), a: 1 }),
        why: { e: "The list is another paper, and it's in the club. Nobody has told the club about your pen.", c: `${C("DB")} is on another computer. No request has been sent since, so the server knows nothing about the change.` } });
      if (price === FAKE) {
        s.page.price = FAKE; s.now = "price";
        add(ln("price"), s, "You write £1 over the £12. In the club nothing changes, because your pen only reaches Mia's copy.", `With the browser's developer tools, the user can change anything in the page. ${C(`DB["price"]`)} is still ${PRICE}, because only the copy was changed.`, first("You write £1 over the £12", `The user changes the price in the page to 1. What is DB["price"] now?`));
      }
      if (max === "gone") {
        s.page.max = null; s.now = "max";
        add(ln("max"), s, `You cross out "at most 2"${price === FAKE ? " as well" : ""}. Mia does exactly what her leaflet says, and now it says nothing about a limit.`, `The limit is a part of the page${price === FAKE ? " too" : ""}, so the user can take it out. Now ${C(`page["max"]`)} is ${C("None")}, and ${C(`DB["max"]`)} is still ${MAX}.`, first("You cross out \"at most 2\"", `The user removes the limit from the page. What is DB["max"] now?`));
      }
      if (price !== FAKE && max !== "gone") { s.now = ""; add(null, s, "This time you leave your pen in your pocket. So the leaflet still says the same as the list in the club.", `This time the user changes nothing, so the page still says the same as ${C("DB")}.`); }

      // Mia does what the leaflet says
      if (stops(inp)) {
        s.now = "stop";
        add(ln("click", "limit", "stop"), s, "Mia reads \"at most 2\" and doesn't even ask. That's quick and friendly, because nobody has to wait for an answer from the club.", `${C(`count > page["max"]`)} is true, so ${C("click_order")} returns ${C("None")}. The user finds out at once, because no request is needed for that.`,
          { q: { e: `Mia wants ${W}, and her leaflet says at most 2. What does the club hear about it?`, c: `${C(`page["max"]`)} is 2 and ${C("count")} is ${n}. What does the server notice?` }, opts: opt([`That she wants ${W}`, `A request for ${n}`], ["That she wants 2 shirts", "A request for 2"], ["Nothing at all", "Nothing at all"]), a: 2, why: { e: "The limit stands on Mia's own leaflet, so she stops at home. No message is written.", c: "This check runs in the browser. It stops the click before a request is sent." } });
        s.now = "end"; s.told = true;
        add(ln("post", "ret"), s, believe ? "No message, so no order. But the club was lucky, because the limit works only until somebody crosses it out." : "No message, so no order. And if somebody crosses the limit out, the club still looks in its own list.",
          believe ? `No request, so no order. But this check is in the user's hands, and this server doesn't check for itself.` : `No request, so no order. And if the user removes this check, the server still has its own.`);
        return [s.page, null, null];
      }
      s.body = { count: n, price: s.page.price }; s.at = "home"; s.now = "write"; say(1, `${up(W)}, ${money(s.page.price)} each, please.`);
      const from = `The price in the body comes from the page: ${s.page.price}.`;
      add(ln("click", "limit", "body"), s, max === "gone" ? "Mia looks for a limit on her leaflet and finds none. So she writes her message, with the price that she reads there." : n < 0 ? "Minus 1 isn't more than 2, so the leaflet has nothing against it, and Mia writes her message. Nobody thought of such a number when the leaflet was printed." : `Mia reads "at most 2". ${n === 1 ? "1 is" : "2 is still"} fine, so she writes her message, with the price that she reads there.`,
        max === "gone" ? `${C(`page["max"]`)} is ${C("None")}, so nothing is checked. ${from}` : n < 0 ? `${C("-1 > 2")} is false, so the page lets it through: it only looks for numbers that are too big. ${from}` : `${C(`${n} > 2`)} is false, so the page lets it through. ${from}`);
      s.at = "club"; s.now = "arrive"; const pen = price === FAKE || max === "gone";
      add(ln("post", "read"), s, `The club reads: ${W}, ${money(s.page.price)} each. The leaflet is still on Mia's table, so ${pen ? "nobody in the club sees your pen marks" : "nobody in the club knows what it says there"}.`, `${C("POST /orders")} brings a body with ${C("count")} and ${C("price")}, and nothing else from the page. A request that somebody typed by hand would look just the same.`,
        { q: { e: "Mia sends her message. What does the club get to see?", c: "The browser sends the request. What does the server get to see?" },
          opts: pen ? opt(["The message and the changed leaflet", "The request and the changed page"], ["The message, and a note about your pen", "The request, and a note about the change"], ["Only the message", "Only the request"]) : opt(["The message and the leaflet", "The request and the page"], ["Everything on Mia's table", "Everything in the browser"], ["Only the message", "Only the request"]), a: 2,
          why: { e: "A message brings only what is written in it. The club knows what it once sent to Mia, but not what became of it.", c: "A request brings only what the browser puts into it. The server knows which page it sent, but not what became of it." } });

      // the club decides
      const bad = !fine(n), total = n * (believe ? s.page.price : PRICE), body = `${C(`{"count": ${n}, "price": ${s.page.price}}`)}`;
      const guess = !bad && price === PRICE ? null : believe ? { q: { e: `This club believes every message. What does Mia pay for ${W}?`, c: `TRUST is True. What does post_order return for ${body}?` },
          opts: n < 0 ? opt([`£${-total}`, `201, ${-total}`], [`Less than nothing, she gets £${-total}`, `201, ${total}`], ["Nothing: the club says no", "422 and an error"]) : price === FAKE ? opt([money(n * PRICE), `201, ${n * PRICE}`], [money(total), `201, ${total}`], ["Nothing: the club says no", "422 and an error"]) : opt([money(MAX * PRICE), `201, ${MAX * PRICE}`], [money(total), `201, ${total}`], ["Nothing: the club says no", "422 and an error"]), a: 1,
          why: n < 0 ? { e: `Minus 1 times ${money(s.page.price)} is minus £${-total}. Nobody asks if that makes any sense.`, c: `-1 × ${s.page.price} is ${total}. The server doesn't ask if the number makes any sense.` } : price === FAKE ? { e: "The club takes the price from the message. Nobody compares it with the list.", c: "The server takes the price from the request. Nothing compares it with DB." } : { e: "Nobody in the club compares the number with the list, so nobody notices that 3 are too many.", c: "Nothing compares count with DB, so the server doesn't notice that 3 are too many." } }
        : { q: { e: `This club takes only the number from the message, and looks up the rest in its own list. What does it answer to "${W}, ${money(s.page.price)} each"?`, c: `TRUST is False. What does post_order return for ${body}?` },
          opts: n < 0 ? opt([`Yes, and Mia gets £${s.page.price}`, `201, ${-s.page.price}`], ["No, that's not possible", "422 and an error"]) : bad ? opt(...(price === FAKE ? [[`Yes, for ${money(n * FAKE)}`, `201, ${n * FAKE}`]] : []), [`Yes, for ${money(n * PRICE)}`, `201, ${n * PRICE}`], ["No, at most 2", "422 and an error"]) : opt([`Yes, for ${money(n * FAKE)}`, `201, ${n * FAKE}`], [`Yes, for ${money(total)}`, `201, ${total}`], ["No, because the price is wrong", "422 and an error"]), a: bad && n > 0 && price === FAKE ? 2 : 1,
          why: n < 0 ? { e: "The club knows for itself that nobody can buy less than one shirt.", c: "The server checks both ends: at least 1, and at most DB[\"max\"]." } : bad ? { e: "The club's own list still has the limit. It doesn't matter what became of Mia's leaflet.", c: "The server compares count with DB[\"max\"], and that never changed." } : { e: "The club doesn't need Mia to know the price. It takes its own and ignores the one in the message.", c: "The server overwrites price with DB[\"price\"]. What the request says about it doesn't matter." } };
      if (believe) {
        s.ans = [201, total]; s.now = "believe";
        add(ln("trust", "ok"), s, n < 0 ? `The club believes the message: minus 1 times ${money(s.page.price)} is minus £${-total}. So now the club owes Mia money, for no shirt at all.` : `The club believes the message: ${n} times ${money(s.page.price)} is ${money(total)}. ${price === FAKE ? "The real price is in its own list, but nobody looks there." : bad ? "\"At most 2\" is in its own list, but nobody looks there." : "That happens to be right, so nobody notices that the club never looked in its list."}`,
          n < 0 ? `-1 × ${s.page.price} is ${total}. ${C("TRUST")} is true, so the server doesn't ask if such a number makes sense.` : `${C("TRUST")} is true, so the server just multiplies what the request says: ${n} × ${s.page.price} = ${total}. ${price === FAKE || bad ? `It never looks in ${C("DB")}.` : "That happens to be right, so a test with an honest user doesn't show what is missing."}`, guess);
      } else if (bad) {
        s.ans = [422, NO]; s.now = "refuse";
        add(ln("trust", "range", "refuse"), s, n < 0 ? "The club checks for itself. Nobody can buy less than one shirt, so the answer is no." : "The club looks in its own list: at most 2. So the answer is no, whatever became of Mia's leaflet.", n < 0 ? `-1 isn't between 1 and ${C(`DB["max"]`)}, so the server answers 422. Unlike the page, it checks both ends.` : `${n} isn't between 1 and ${C(`DB["max"]`)}, so the server answers 422. It doesn't matter here that the limit is gone from the page.`, guess);
      } else {
        s.now = "allow";
        add(ln("trust", "range"), s, `The club looks in its own list: at most 2. ${n === 1 ? "1 is" : "2 is"} fine, so the order may go on.`, `${C(`1 &lt;= ${n} &lt;= DB["max"]`)} is true. The server has checked it for itself, so it goes on.`, guess);
        s.ans = [201, total]; s.now = "own";
        add(ln("own", "ok"), s, `The price comes from the club's list too: £${PRICE}. So ${W} cost${n === 1 ? "s" : ""} ${money(total)}, and ${price === FAKE ? "the £1 in the message counts for nothing" : "the club didn't have to believe anybody"}.`, `${C("price")} is overwritten with ${C(`DB["price"]`)}, so the total is ${n} × ${PRICE} = ${total}. ${price === FAKE ? "The price in the request counts for nothing." : "The request said the same, but now the server knows it."}`);
      }
      s.now = "end"; s.told = true; say(0, s.ans[0] === 422 ? `No. ${NO}.` : total < 0 ? `Yes, and here are £${-total} for you.` : `Yes, that makes ${money(total)}.`);
      const E = believe ? n < 0 ? max === "gone" ? [`Mia gets £${-total} and no shirt, because nothing stopped that number: not her leaflet, and not the club.`, `201 with a total of ${total}: the club pays the customer. The page had no limit any more, and the server checked nothing.`]
          : [`Mia gets £${-total} and no shirt, because "at most 2" is only a rule for too many. The club has to check for too few as well.`, `201 with a total of ${total}: the club pays the customer. The page only checked for too many, and the server checked nothing.`]
          : bad ? [`Mia gets ${W} for ${money(total)}, though the club's list says ${price === FAKE ? `£${PRICE} each and ` : ""}at most 2. That's what comes of believing a message.`, `201 for ${n} shirts${price === FAKE ? ` at ${FAKE} each` : ""}, though ${C("DB")} says ${price === FAKE ? `${PRICE} each and ` : ""}at most ${MAX}. The only check was in the page, and the user took it out.`]
          : price === FAKE ? [`Mia gets ${W} for ${money(total)} instead of ${money(n * PRICE)}. The club believed a price that anybody could change.`, `201 with a total of ${total} instead of ${n * PRICE}. The server believed a value that the user can change.`]
          : [`Mia gets ${W} for ${money(total)}, and all is well. But the club never checked, so it was only lucky.`, `201 with a total of ${total}, and that's right. But the server never checked, so it was only lucky.`]
        : bad ? [`Mia gets a no, and the club loses nothing. ${n < 0 ? "Her leaflet let that number through, but the club didn't." : "Your pen could change her leaflet, but not this answer."}`, `422: the server understood the request, but it breaks a rule. ${n < 0 ? "The page let the number through, the server didn't." : "The user could change the page, but not this answer."}`]
          : [`Mia gets ${W} and pays ${money(total)}. ${price === FAKE ? "You changed the price on her paper, but not in the club." : "This time that's more than luck, because the club has checked it."}`, `201 with a total of ${total}. ${price === FAKE ? "The changed price never counted, because the server used its own." : "This time that's more than luck, because the server has checked it."}`];
      add(ln("ret"), s, E[0], E[1]);
      return [s.page, s.body, s.ans];
    },
    draw(s, { inp, code }) {
      const { page: P, now } = s, n = inp.count, on = (...k) => k.includes(now) ? "on" : "", pay = s.ans ? s.ans[0] === 201 ? s.ans[1] : null : undefined, right = fine(n) ? n * PRICE : null, over = s.told || s.ans, good = over && (pay === undefined ? null : pay) === right;
      // a value of the leaflet can be pressed once it shows what the learner has chosen
      const mine = P ? [
        { k: "p", pic: code ? undefined : "paper", v: code ? `price: ${P.price}` : `${money(P.price)} each`, sub: P.price === FAKE ? code ? "page, changed" : "by your pen" : code ? "page" : "leaflet", cls: on("copy", "price"), ...(P.price === inp.price ? { tap: "price", lbl: P.price === FAKE ? "The leaflet says £1. Press to put the £12 back" : "The leaflet says £12. Press to write £1 over it" } : {}) },
        { k: "m", pic: code ? undefined : "paper", v: code ? `max: ${P.max || "None"}` : P.max ? "at most 2" : "no limit", sub: P.max ? code ? "page" : "leaflet" : code ? "page, changed" : "crossed out", cls: on("copy", "max", "stop"), ...(!P.max === (inp.max === "gone") ? { tap: "max", lbl: P.max ? "The leaflet says at most 2. Press to cross it out" : "The limit is crossed out. Press to put it back" } : {}) },
      ] : [];
      const msg = s.body && { k: "msg", pic: "letter", v: code ? `{"count": ${s.body.count}, "price": ${s.body.price}}` : `${W(s.body.count)}, ${money(s.body.price)} each`, cls: now === "refuse" ? "bad" : on("write", "arrive", "believe") };
      const ans = s.ans && { k: "ans", pic: "chat", v: code ? s.ans[0] === 201 ? `201, ${s.ans[1]}` : `422, "${NO}"` : s.ans[0] === 201 ? s.ans[1] < 0 ? `Yes, you get £${-s.ans[1]}` : `Yes, that's ${money(s.ans[1])}` : `No. ${NO}`, cls: good ? "ok" : "bad" };
      return [
        { t: "buckets", k: "places", can: code ? "Press a value to change it" : "Press a card to change it", cols: [
          { n: code ? "Browser" : "At Mia's home", pic: code ? "browser" : "house", items: [...mine, { k: "n", pic: code ? undefined : "shirt", v: code ? `count: ${n}` : `wants ${W(n)}`, tap: "count", lbl: `Mia wants ${W(n)}. Press for another number` }, now === "ask" && { k: "ask", pic: "letter", v: code ? "GET /shirts" : "The leaflet, please", cls: "on" }, s.at === "home" && msg, s.told && ans].filter(Boolean) },
          { n: code ? "Server" : "In the club", pic: code ? "server" : "flag", items: [
            { k: "dp", pic: code ? undefined : "notebook", v: code ? `price: ${PRICE}` : `£${PRICE} each`, sub: code ? "DB" : "club's list", cls: on("own") }, { k: "dm", pic: code ? undefined : "notebook", v: code ? `max: ${MAX}` : "at most 2", sub: code ? "DB" : "club's list", cls: on("refuse", "allow") },
            { k: "club", pic: code ? undefined : inp.club === "believe" ? "handshake" : "magnifier", v: code ? `TRUST: ${inp.club === "believe" ? "True" : "False"}` : inp.club === "believe" ? "believes messages" : "looks in its list", tap: "club", lbl: inp.club === "believe" ? "The club believes every message. Press to make it look in its list" : "The club looks in its own list. Press to make it believe every message" },
            s.at === "club" && msg, !s.told && ans].filter(Boolean) },
        ] },
        { t: "vars", k: "sum", items: code ? [["response", !over ? "?" : s.ans ? s.ans[0] === 201 ? `201, ${s.ans[1]}` : "422" : "no request", over ? good ? "ok" : "bad" : ""], ["DB would say", !over ? "?" : right === null ? "422" : `201, ${right}`]]
          : [["Mia pays", !over ? "?" : pay === undefined || pay === null ? "nothing" : money(pay), over ? good ? "ok" : "bad" : ""], ["The list says", !over ? "?" : right === null ? "no" : money(right)]] },
        code ? { t: "lines", k: "raw", more: true, cap: "The last message as HTTP/1.1 text", items: raw(s).map((v, i) => ({ k: i, v })) }
          : { t: "chat", k: "said", more: true, cap: "What they have said to each other", items: s.said.map((x, i) => ({ k: i, who: x.me ? "Mia" : "The club", me: !!x.me, v: x.v })) },
      ];
    },
    tap(k, s, inp) {
      if (k === "price") inp.price = inp.price === FAKE ? PRICE : FAKE; else if (k === "max") inp.max = inp.max === "gone" ? "keep" : "gone"; else if (k === "club") inp.club = inp.club === "believe" ? "look" : "believe"; else inp.count = { 1: 2, 2: 3, 3: -1, "-1": 1 }[inp.count];
      return { inp };
    },
    goals: [
      { n: { e: "Mia wants more than the list allows, but the club never hears about it", c: "Ask for too many, and no request is sent at all" }, hint: { e: "Who can stop Mia before she writes a message?", c: "Which check runs before a request is sent?" }, how: { e: "Mia wants 3 shirts, and her leaflet still says \"at most 2\". So she stops at home, and no message is written.", c: "count is 3, and page[\"max\"] is still 2. The check in the page stops the click, so no request is sent." }, ok: x => x.end && !x.result[1], by: { inp: { price: PRICE, max: "keep", count: 3, club: "believe" } } },
      { n: { e: "The club looks in its list, you change the price on the leaflet, and Mia still gets a yes", c: "TRUST is False, the user changes the price in the page, and still gets a 201" }, hint: { e: "The club ignores your price. What else in the message could make it say no?", c: "The server ignores the price it gets. What else in the request could make it answer 422?" }, how: { e: "Your pen writes £1, but Mia wants only 2 shirts. That's allowed, so the club says yes, and takes the £12 from its own list.", c: "The price in the page is 1, but count is 2. That's in the allowed range, so the answer is 201, with the 12 from DB." }, ok: x => x.end && x.inp.club === "look" && x.inp.price === FAKE && !!x.result[2] && x.result[2][0] === 201, by: { inp: { price: FAKE, max: "keep", count: 2, club: "look" } } },
      { n: { e: "Leave the leaflet as it came, and make the club owe Mia money", c: "Leave the page as it was sent, and get a total below 0" }, hint: { e: "\"At most 2\" only stops numbers that are too big. And who must not check?", c: "The page only stops numbers that are too big. And what must the server not do?" }, how: { e: "Mia wants minus 1 shirt. That isn't more than 2, so the leaflet lets it through. The club believes it: minus 1 times £12 is minus £12.", c: "count is -1. The page lets it through, because -1 isn't more than 2. TRUST is True, so the server works out -1 × 12 = -12." }, ok: x => x.end && x.inp.price === PRICE && x.inp.max === "keep" && !!x.result[2] && x.result[2][0] === 201 && x.result[2][1] < 0, by: { inp: { price: PRICE, max: "keep", count: -1, club: "believe" } } },
    ],
    think: ["Ask of every check: <b>on whose computer does it run?</b> If it's the visitor's, the check is help, not protection.", "Do both. A check in the page answers at once and is friendly. The same check on the server is the one that counts.", "Look up what you know yourself. A price or \"I'm the boss\" has no place in a request, because the sender can write anything there.", "Think of requests that nobody planned: a number below 0, a missing part, a word where a number should be. The server has to say no to all of them."],
    life: ["You can print a cinema ticket at home and change the seat on it. What counts is what the cinema has in its own list.", "You may write any mark into your own notebook. The school report uses the teacher's list.", "A game that lets every phone report its own score soon has scores that nobody ever played."],
    map: [["At Mia's home", "The browser: the front end"], ["In the club, with its list", "The server: the back end, with <code>DB</code>"], ["The leaflet, a copy", "The page that <code>get_page</code> sends"], ["Mia does what the leaflet says", "<code>click_order</code>: the browser runs the page's own check"], ["Your pen", "Developer tools, or a request written by hand"], ["Mia's message", "The request, with its <code>body</code>"], ["The club looks in its list", "<code>TRUST = False</code>: check and look up in <code>DB</code>"], ["The club's answer", "The response: 201 and a total, or 422 and an error"]],
    limit: "A club would see pen marks on paper. That's why only a message travels here, as on the web. A real page is HTML, CSS and JavaScript, so <code>click_order</code> would be JavaScript, and a careful shop leaves the price out of the request. How the browser finds the server and opens the connection (DNS, TCP and TLS) is left out here.",
    py: ({ count }) => `visit(${count})`,
  });
  function W(n) { return shirts(n); }
})();
// ==== web.html ====
{
// HTML becomes a tree: tags open and close boxes. Take a tag out and see that nobody complains, but the text lands in another box.
(() => {
  const E = ["h1", "main", "button", "footer"], C = t => `<code>${t}</code>`, tag = k => C(`&lt;${k}&gt;`);
  const S = { h1: ["Rain", "the rain", "rain"], main: ["Kitchen", "the kitchen", "pan"], button: ["Radio", "the radio", "music"], footer: ["Night", "the night", "moon"] };
  const SAY = [["I'm wet!", "Tea shop"], ["Hot soup!", "Green tea"], ["Nice song!", "Buy"], ["Good night!", "See you"]];
  // the text with its tags, in order. A number is one of the four texts, "/h1" is an end tag
  const T = ["h1", 0, "/h1", "main", 1, "button", 2, "/button", "/main", "footer", 3, "/footer"], TAGS = T.filter(x => typeof x === "string");
  const PLAN = [["h1"], ["main"], ["main", "button"], ["footer"]], same = (a, b) => a.join() === b.join();
  const el = k => k.replace("/", ""), isEnd = k => k[0] === "/", mark = k => `${S[el(k)][0].toLowerCase()} ${isEnd(k) ? "stops" : "starts"}`;
  const and = (L, f = x => x) => L.map(f).reduce((a, x, i) => i ? a + (i === L.length - 1 ? " and " : ", ") + x : x, ""), snd = L => and(L, k => S[k][1]), Up = t => t[0].toUpperCase() + t.slice(1), q2 = t => `"${t}"`;
  const once = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q), opt = (...L) => L.map(([e, c]) => ({ e, c }));
  const page = gone => { const w = (...L) => L.map(x => typeof x === "number" ? SAY[x][1] : gone.includes(x) ? "" : `<${x}>`).join(""); return [w("h1", 0, "/h1"), w("main", 1, "button", 2, "/button", "/main"), w("footer", 3, "/footer")]; };
  const src = ({ gone }) => `from html.parser import HTMLParser

class Tree(HTMLParser):
    def __init__(self):
        super().__init__()
        self.root = ["page"]
        self.open = [self.root]

    def handle_starttag(self, tag, attrs):
        box = [tag]
        self.open[-1].append(box)
        self.open.append(box)

    def handle_data(self, text):
        self.open[-1].append(text)

    def handle_endtag(self, tag):
        names = [b[0] for b in self.open]
        if tag in names:
            while names.pop() != tag:
                self.open.pop()
            self.open.pop()

def build(text):
    tree = Tree()
    tree.feed(text)
    return tree.root

PAGE = (${page(gone).map(x => JSON.stringify(x)).join("\n        ")})`;
  const LN = src({ gone: [] }).split("\n"), at = (...t) => t.map(x => LN.findIndex(l => l.includes(x)) + 1);
  const L = { new: at("tree = Tree()", "super().__init__", "self.root = [", "self.open = ["), start: at("box = [tag]", "append(box)").concat(at("self.open.append(box)")), text: at("append(text)"), has: at("names = [b[0]", "if tag in names"), top: at("while names.pop()"), inner: at("                self.open.pop()"), last: [LN.findIndex(l => l === "            self.open.pop()") + 1], ret: at("return tree.root") };

  // how deep the boxes go at most, so that the picture has the right height from the start
  const levels = boxes => { const kids = k => boxes.filter(b => b.up === k), lev = k => 1 + Math.max(0, ...kids(k).map(b => lev(b.el))); return Object.fromEntries(boxes.map(b => [b.el, lev(b.el)])); };
  const wrongOf = paths => paths.filter((p, i) => p && !same(p, PLAN[i])).length;

  PLAY({
    id: "web.html",
    name: { e: "A radio play: which sound is on, and when?", c: "From HTML text to a tree: what is inside what?" },
    aim: { e: "See what each mark in a script does, and what happens when one is missing.", c: "See how the tags in a text become a tree of boxes, and what a missing end tag does to it." },
    story: { e: "Omar makes the sounds for a radio play. He does exactly what the marks in the script say, and nothing else.", c: "HTML is text with tags. A parser reads it and builds a tree of boxes, even if some of the tags are missing." },
    link: { e: "The marks in the script are tags, and Omar is the browser. From its start mark to its stop mark, a sound is an element. The radio in the kitchen is an element inside another one.", c: "A start tag opens a box, an end tag closes it. Whatever comes in between lies inside. So tags don't only name a piece, they also say what belongs to it." },
    task: { e: "Find out which sounds you hear with each of the four sentences.", c: "Find out into which box each piece of the text goes." },
    press: { e: "Press a mark in the script to take it out, or to put it back.", c: "Press a tag to take it out of the text, or to put it back." },
    watch: { e: "Which sounds are still on when the next sentence is spoken.", c: "Which boxes are still open when the next tag or text comes." },
    got: { e: "A sound goes on until its own stop mark comes, or until the sound around it stops. If a mark is missing, nobody warns you, and the sound may run on into the next scene.", c: "A box stays open until its own end tag comes, or until a box around it is closed. If an end tag is missing, there is no error, and the next things may land in the wrong box." },
    quiz: { q: { e: "A dog starts to bark in the garden, and no mark ever stops it. Then \"garden stops\" comes. How long do you hear the dog?", c: `A ${tag("nav")} holds a ${tag("button")} whose end tag is missing. Then ${tag("/nav")} comes. Where does the button end?` },
      opts: [{ e: "Until the next sound starts", c: "At the next start tag" }, { e: "Until the garden stops", c: "Where the nav ends" }, { e: "Until the play is over", c: "At the end of the page" }], a: 1,
      why: { e: "The dog barks inside the garden. When the garden is over, everything inside it is over too. A new sound alone doesn't stop an old one.", c: "Closing a box also closes everything that is still open inside it. A new start tag alone would only open one more box." } },
    start: { gone: [] },
    turn: { inp: { gone: ["/h1"] }, e: "The same play, but \"rain stops\" is missing in the script. Where will it rain now?", c: "The same text, but &lt;/h1&gt; is missing. Which box does everything after it land in?" },
    inputs: [{ k: "gone", n: { e: "These marks are missing", c: "These tags are missing" }, t: "many", opts: TAGS.map(k => [k, { e: mark(k), c: `<${k}>` }]) }],
    tries: [
      { n: { e: "Two stop marks are missing", c: "Without </h1> and </main>" }, inp: { gone: ["/h1", "/main"] } },
      { n: { e: "\"radio stops\" is missing", c: "Without </button>" }, inp: { gone: ["/button"] } },
      { n: { e: "\"rain starts\" is missing", c: "Without <h1>" }, inp: { gone: ["h1"] } },
      { n: { e: "Both kitchen marks are missing", c: "Without <main> and </main>" }, inp: { gone: ["main", "/main"] } },
    ],
    random(r) { const n = 1 + Math.floor(r() * 3), g = new Set(); while (g.size < n) { const ends = TAGS.filter(isEnd), P = r() < .7 ? ends : TAGS; g.add(P[Math.floor(r() * P.length)]); } return { gone: TAGS.filter(k => g.has(k)) }; },
    hint: { e: "A missing mark is pale and has a dashed edge. On the last step, you see at once what a change does.", c: "A missing tag is pale and has a dashed edge. On the last step, you see at once what a change does." },
    code: src,
    run({ gone }, add) {
      const s = { i: -1, col: -1, open: [], boxes: [], paths: [null, null, null, null], texts: {}, asked: [], done: false }, n = gone.length, has = k => !gone.includes(k), last = L => L[L.length - 1], root = ["page"], stack = [root];
      const list = L => L.length ? snd(L) : "no sound at all", path = p => C(["page", ...p].join(" &gt; "));
      add(L.new, s, `Omar reads the script from left to right: a mark starts a sound or stops it. ${n === 0 ? "Today no mark is missing." : n === 1 ? "One mark is missing today, and he doesn't know it." : `${n} marks are missing today, and he doesn't know it.`}`,
        `The parser reads the text from left to right and calls a method for each tag and each piece of text. ${n === 0 ? "Here, every start tag has its end tag." : `${and(gone.map(tag))} ${n === 1 ? "is" : "are"} missing, and nobody tells it.`}`);
      for (let i = 0; i < T.length; i++) {
        const k = T[i], on = s.open.slice(), top = last(on);
        s.i = i;
        if (typeof k === "number") {
          // texts without a tag between them reach the parser as one piece
          const cols = [k]; let j = i + 1; while (j < T.length && (typeof T[j] === "number" || !has(T[j]))) { if (typeof T[j] === "number") cols.push(T[j]); j++; }
          if (cols.length > 1) { while (typeof T[i] !== "number" || T[i] !== last(cols)) i++; s.i = i; }
          for (const c of cols) s.paths[c] = on; s.col = last(cols); s.texts[cols[0]] = cols.map(c => SAY[c][1]).join(""); last(stack).push(s.texts[cols[0]]);
          const plan = PLAN[k], extra = on.filter(x => !plan.includes(x)), lack = plan.filter(x => !on.includes(x)), many = cols.length > 1;
          add(L.text, s, many ? `${and(cols, c => q2(SAY[c][0]))} come one after the other, with no mark in between. So ${cols.length === 2 ? "both" : "all"} are heard with ${on.length ? `the same: ${snd(on)}` : "no sound at all"}.`
            : `${q2(SAY[k][0])} is heard with ${list(on)}${!extra.length && !lack.length ? ", as planned" : ""}.${k === 1 && extra.length ? " It's raining in the kitchen!" : extra.length && lack.length ? ` ${Up(snd(extra))} should be off, and ${snd(lack)} should be on.` : extra.length ? ` ${Up(snd(extra))} should be off by now.` : lack.length ? ` ${Up(snd(lack))} should be on, but the start mark was missing.` : ""}`,
            many ? `There is no tag between ${and(cols, c => q2(SAY[c][1]))}, so they reach the parser as one text. It goes into the open box: ${path(on)}.`
              : `The text goes into the open box. Its path is ${path(on)}${!extra.length && !lack.length ? ", as planned." : extra.includes("h1") ? ", so it's a part of the heading now." : `, but it should be ${path(plan)}.`}`);
        } else if (!has(k)) {
          const x = el(k), is = on.includes(x);
          add(null, s, !isEnd(k) ? `Here ${q2(mark(k))} is missing. Omar can't see what isn't there, so he starts nothing and reads on.` : is ? `Here ${q2(mark(k))} is missing. Omar can't see what isn't there, so ${S[x][1]} goes on.` : `${Up(q2(mark(k)))} is missing here, and that does no harm: ${S[x][1]} never started.`,
            !isEnd(k) ? `Here ${tag(k)} is missing. The parser only sees what is there, so it opens no box and reads on.` : is ? `Here ${tag(k)} is missing. The parser only sees what is there, so ${C(x)} stays open.` : `${tag(k)} is missing here, and that changes nothing: no ${C(x)} is open.`);
        } else if (!isEnd(k)) {
          const col = T[i + 1], late = on.filter(x => !PLAN[col].includes(x)), right = on.filter(x => PLAN[col].includes(x)), box = [k];
          s.boxes.push({ el: k, a: col, z: null, up: top || null }); s.open.push(k); last(stack).push(box); stack.push(box);
          const what = { h1: "Rain starts. Omar lets it rain, and he only stops when a mark tells him to.", main: "The kitchen starts: Omar rattles pots and pans.", button: "The radio starts: Omar plays a song.", footer: "The night starts: Omar hoots like an owl." }[k];
          add(L.start, s, k === "h1" ? what : `${what} ${late.length ? `But nobody has stopped ${snd(late)}, so ${late.length > 1 ? "they go" : "it goes"} on as well.` : right.length ? "It plays in the kitchen, so you hear both." : "Nothing else is on, so that's all you hear."}`,
            !top ? `${tag(k)} makes a new box, and it goes into ${C("page")}, the only box that is open. From now on, ${C(k)} is the open box.` : late.includes(top) ? `${C(top)} is still open, so the new box ${C(k)} goes inside ${C(top)}. The parser can't know that you planned it differently.` : `${C(top)} is the open box, so the new box ${C(k)} goes inside it. That's how a tree gets its levels.`,
            on.length && (late.length || !n) ? once(s, "in", { q: { e: `Now ${S[k][1]} starts. What will you hear?`, c: `${tag(k)} comes next, and ${C(top)} is still open. Where does the new box go?` }, opts: opt([`Only ${S[k][1]}`, `Next to ${top}`], [Up(snd([k, ...on])), `Inside ${top}`]), a: 1, why: { e: `Only a stop mark ends ${snd(on)}, and there was none so far. A new sound doesn't stop an old one.`, c: `${tag(k)} opens a box, it doesn't close one. As long as ${C(top)} is open, everything new goes inside it.` } }) : null);
        } else {
          const x = el(k), p = on.lastIndexOf(x), inner = p < 0 ? [] : on.slice(p + 1), outer = p < 0 ? on : on.slice(0, p);
          if (p >= 0) { while (s.open.length > p) { const y = s.open.pop(); s.boxes.find(b => b.el === y).z = s.col; stack.pop(); } }
          const after = and(["page", ...outer]);
          add(p < 0 ? L.has : [...L.has, ...inner.flatMap(() => [...L.top, ...L.inner]), ...L.top, ...L.last], s,
            p < 0 ? `The mark says that ${S[x][1]} stops, but it never started. Omar has nothing to switch off, so he reads on.`
              : inner.length ? `${Up(S[x][1])} stops, and ${snd(inner)} with it. ${inner.length > 1 ? "They" : "It"} started inside ${S[x][1]}, so Omar doesn't need an extra mark for ${inner.length > 1 ? "them" : "it"}.`
                : outer.length ? `${Up(S[x][1])} stops, but nothing else. ${Up(snd(outer))} started earlier, so ${outer.length > 1 ? "they go" : "it goes"} on.` : `${Up(S[x][1])} stops, and now it's quiet. ${x === "footer" ? "That's how a play should end." : "The next sound can start fresh."}`,
            p < 0 ? `No ${C(x)} is open, so the parser ignores ${tag(k)}. A browser does the same.`
              : inner.length ? `${tag(k)} closes ${C(x)}, and also what is still open inside it: ${and(inner, C)}. No box can be open inside a closed one.`
                : outer.length ? `${tag(k)} closes ${C(x)} and nothing else. ${and(outer, C)} ${outer.length > 1 ? "are" : "is"} around it and ${outer.length > 1 ? "stay" : "stays"} open.` : `${tag(k)} closes ${C(x)}. Only ${C("page")} is open now, ${x === "footer" ? "as it should be at the end" : `so the next box goes next to ${C(x)}, not into it`}.`,
            p < 0 ? once(s, "stray", { q: { e: `${Up(q2(mark(k)))} comes, but ${S[x][1]} never started. What does Omar do?`, c: `${tag(k)} comes, but no ${C(x)} is open. What happens?` }, opts: opt(["He stops what is on", "The open box is closed"], ["Nothing, he reads on", "The tag is ignored"], ["He stops the play", "The parser stops with an error"]), a: 1, why: { e: "There is nothing with that name to stop. He doesn't guess what you may have meant.", c: "It only closes a box with that name. If there is none, the tag has no effect." } })
              : inner.length ? once(s, "inner", { q: { e: `${Up(S[x][1])} stops now, but ${snd(inner)} had no stop mark. What will you still hear?`, c: `${tag(k)} comes, but ${and(inner, C)} ${inner.length > 1 ? "are" : "is"} still open inside ${C(x)}. Which boxes are open after it?` }, opts: opt([outer.length ? Up(snd(outer)) : "Nothing", outer.length ? after : "Only page"], [Up(snd([...outer, ...inner])), and(["page", ...outer, ...inner])]), a: 0, why: { e: `${Up(snd(inner))} started inside ${S[x][1]}. When that is over, everything inside it is over.`, c: "The loop closes boxes until it has closed the one with that name. Everything inside goes first." } })
                : outer.length ? once(s, "outer", { q: { e: `${Up(S[x][1])} stops now. What will you still hear?`, c: `${tag(k)} comes. Which boxes are open after it?` }, opts: opt([Up(snd(outer)), after], ...(outer.length > 1 ? [[`Only ${S[last(outer)][1]}`, `page and ${last(outer)}`]] : []), ["Nothing", "Only page"]), a: 0, why: { e: `The mark only names ${S[x][1]}. What started earlier goes on.`, c: `The end tag closes ${x} and what is inside it. Boxes around it stay open.` } }) : null);
        }
      }
      for (const b of s.boxes) if (b.z === null) b.z = 3;
      s.open = []; s.done = true; s.i = T.length;
      const w = wrongOf(s.paths);
      const all = [1, 2, 3].every(i => s.paths[i][0] === "h1"), buy = s.paths[3].includes("button") && !s.paths[3].includes("h1");
      add(L.ret, s, !n ? "The play is over, and every sentence had the right sounds, because each sound had its start mark and its stop mark in the right place."
        : !w ? `The play is over, and every sentence had the right sounds, although ${n === 1 ? "a mark is" : n + " marks are"} missing. The end of the scene or of the play stopped the sound in time.`
          : `The play is over, and Omar didn't warn you. But ${w === 4 ? "all 4" : w + " of 4"} sentences had the wrong sounds, because ${n === 1 ? "one mark was" : n + " marks were"} missing.`,
        !n ? `The tree is finished: ${C("h1")}, ${C("main")} and ${C("footer")} lie next to each other, and ${C("button")} lies inside ${C("main")}. The tags alone said where each box begins and ends.`
          : !w ? `The tree is the same as with all tags, although ${n === 1 ? "one is" : n + " are"} missing. The end tag around the box, or the end of the text, closed it in time.`
            : `The tree is finished, without any error. But ${all ? `everything lies inside ${C("h1")}, so the whole page is one big heading` : buy ? `${q2(SAY[3][1])} lies inside ${C("button")}, so a click on it is a click on Buy` : `${w === 4 ? "all 4" : w + " of 4"} texts ${w === 1 ? "lies" : "lie"} in the wrong box`}.`,
        w ? { q: { e: `The play is over, and ${n === 1 ? "a mark was" : n + " marks were"} missing. What did Omar say about that?`, c: `The text is read to its end, and ${n === 1 ? "a tag was" : n + " tags were"} missing. What does the parser report?` }, opts: opt(["He stopped and asked you", "An error, and no tree"], [`He guessed and put ${n === 1 ? "it" : "them"} back`, "A warning, and the tree you meant"], ["Nothing at all", "Nothing, it just builds a tree"]), a: 2, why: { e: "He does what the marks say, and he never asks what you meant. You only notice it when you listen.", c: "A browser builds a tree from any text, too. It shows no message when that isn't the tree you meant." } } : null);
      return root;
    },
    draw(s, { inp, code }) {
      const gone = inp.gone, v = code ? 1 : 0, X = [0, 78, 160, 248, 346], end = R0(inp), deep = Math.max(1, ...Object.values(levels(end))), base = 20 * deep + 18, lev = levels(s.boxes), shapes = [];
      const depth = b => b.up ? 1 + depth(s.boxes.find(x => x.el === b.up)) : 0, top = s.open[s.open.length - 1];
      // an open box reaches as far as the newest thing in it, also when that is a box without a text yet
      const far = X[Math.max(s.col, ...s.boxes.map(b => b.a)) + 1];
      for (const b of s.boxes) {
        const n = lev[b.el], open = b.z === null, x0 = X[b.a] + 3, x1 = open ? far : X[b.z + 1] - 3 - depth(b) * 4, y0 = base - 16 - n * 20, y1 = base + 11 + n * 4, name = code ? b.el : S[b.el][0].toLowerCase(), plan = { h1: 0, main: 2, button: 2, footer: 3 }[b.el];
        shapes.push({ s: "poly", k: "b" + b.el, open, pts: [[x1, y0], [x0, y0], [x0, y1], [x1, y1]], cls: open ? b.el === top ? "on" : "wait" : s.done && b.z > plan ? "bad" : "seen" });
        if (!code) shapes.push({ s: "pic", k: "p" + b.el, pic: S[b.el][2], x: x0 + 14, y: y0 + 11, r: 16 });
        shapes.push({ s: "text", k: "n" + b.el, x: x0 + (code ? 7 : 25) + name.length * 3.4, y: y0 + 11, v: name });
      }
      SAY.forEach((t, i) => { if (s.paths[i]) shapes.push({ s: "text", k: "t" + i, x: (X[i] + X[i + 1]) / 2 - 2 * Math.max(0, s.paths[i].length - 1), y: base, v: t[v] }); });
      if (!shapes.length) shapes.push({ s: "text", k: "none", x: 173, y: base - 10, v: code ? "only page is open" : "it's quiet" });
      const cell = (k, i) => {
        const now = i === s.i, was = i < s.i;
        if (typeof k === "number") { const p = s.paths[k]; return { k: "t" + k, v: SAY[k][v], cls: now ? "on" : s.done ? same(p, PLAN[k]) ? "ok" : "bad" : p ? "seen" : "" }; }
        const off = gone.includes(k), name = code ? `<${k}>` : mark(k);
        return { k, v: code ? `<${k}>` : S[el(k)][0].toLowerCase(), sub: off ? code ? "missing" : `${isEnd(k) ? "stop" : "start"} missing` : code ? undefined : isEnd(k) ? "stops" : "starts", cls: off ? "dim" : now ? "on" : was ? "seen" : "", tap: k, lbl: off ? `${name} is missing. Press to put it back` : `${name}. Press to take it out` };
      };
      return [
        { t: "cells", k: "text", can: code ? "Press a tag to take it out" : "Press a mark to take it out", cap: code ? "The text that the browser gets" : "The script, from left to right", items: T.map(cell) },
        { t: "scene", k: "tree", x: [0, 346], y: [0, base + 14 + deep * 4], h: base + 28 + deep * 4, down: true, mw: 520, shapes, cap: code ? "The tree: what is inside what" : "What you hear with each sentence", alt: code ? "Boxes inside boxes, one for each element" : "A box for each sound, around the sentences you hear with it" },
        { t: "list", k: "open", kind: "stack", half: true, more: true, cap: code ? "self.open, newest on top" : "On right now, newest on top", items: (code ? ["page"] : []).concat(s.open).map(k => ({ k, v: code ? k : S[k][0].toLowerCase(), cls: k === top ? "on" : "" })), empty: "nothing" },
        code ? { t: "lines", k: "dom", half: true, more: true, cap: "The tree as a list, like in developer tools", items: outline(s) }
          : { t: "lines", k: "heard", prose: true, half: true, more: true, cap: "Sentence by sentence", items: SAY.map((t, i) => s.paths[i] && { k: i, v: t[0], sub: s.paths[i].length ? and(s.paths[i], k => S[k][0].toLowerCase()) : "no sound", cls: same(s.paths[i], PLAN[i]) ? "ok" : "bad" }).filter(Boolean), empty: "nothing yet" },
      ];
    },
    tap(k, s, inp) { inp.gone = TAGS.filter(x => x === k ? !inp.gone.includes(x) : inp.gone.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Take out two marks, and every sentence still has the right sounds", c: "Take out two tags, and the tree is still the same" }, hint: { e: "Which sounds end anyway, because something around them ends, or the play?", c: "Which boxes get closed anyway, by the box around them or at the end of the text?" }, how: { e: "\"Radio stops\" and \"night stops\" are out. The radio ends with the kitchen around it, and the night with the play. So nothing runs on for too long.", c: "&lt;/button&gt; and &lt;/footer&gt; are out. &lt;/main&gt; closes the button as well, and the end of the text closes the footer." }, ok: x => x.end && x.inp.gone.length >= 2 && !wrongOf(x.s.paths), by: { inp: { gone: ["/button", "/footer"] } } },
      { n: { e: "Let the radio play in the night, but don't let it rain in the kitchen", c: "Put \"See you\" inside the button, but keep \"Green tea\" out of the heading" }, hint: { e: "The radio started in the kitchen. Which marks could end it before the night?", c: "The button lies in main. Which end tags could close it before \"See you\"?" }, how: { e: "\"Radio stops\" and \"kitchen stops\" are out, so nothing ends the radio before the night. The rain has its stop mark, so the kitchen stays dry.", c: "&lt;/button&gt; and &lt;/main&gt; are out, so the button is still open when \"See you\" comes. &lt;/h1&gt; is there, so \"Green tea\" stays out of the heading." }, ok: x => x.end && x.s.paths[3].includes("button") && !x.s.paths[1].includes("h1"), by: { inp: { gone: ["/button", "/main"] } } },
      { n: { e: "Give Omar two stop marks that have nothing to stop", c: "Make the parser ignore two end tags" }, hint: { e: "When does \"rain stops\" have nothing to stop?", c: "When does an end tag have no box to close?" }, how: { e: "\"Rain starts\" and \"night starts\" are out. Those sounds never begin, so their stop marks find nothing, and Omar reads on.", c: "&lt;h1&gt; and &lt;footer&gt; are out, so these boxes are never opened. Their end tags find no box with that name and are ignored." }, ok: x => x.end && E.filter(k => x.inp.gone.includes(k) && !x.inp.gone.includes("/" + k)).length >= 2, by: { inp: { gone: ["h1", "footer"] } } },
    ],
    think: ["Read like the browser: from left to right, with a list of what is still open. The next thing goes into the <b>last thing on that list</b>.", "Does a page look wrong from one point on? Look just <b>before</b> that point for a tag that was never closed.", "A tag says what something is: a heading, a button, a footer. How it looks is a different job, and CSS does it.", "Don't wait for an error message. An HTML validator finds missing tags, and the developer tools show the tree that was really built."],
    life: ["If the closing bracket or quotation mark is missing in a text, you can't tell where the remark ends.", "You put tape round a wall before you paint it. Where a strip is missing, the paint runs on to the next wall.", "You turn the volume up for one quiet scene and forget to turn it down. The next scene is far too loud, and the TV doesn't warn you."],
    map: [["The script with its marks", "The HTML text with its tags"], ["\"rain starts\", \"rain stops\"", "A start tag and an end tag: <code>&lt;h1&gt;</code>, <code>&lt;/h1&gt;</code>"], ["Omar, who does what the marks say", "The parser: one method for each kind of thing it reads"], ["The sounds that are on now", "<code>self.open</code>: the boxes that are still open"], ["The radio plays in the kitchen", "<code>button</code> is inside <code>main</code>"], ["\"kitchen stops\" also stops the radio", "The <code>while</code> loop in <code>handle_endtag</code>"], ["\"rain stops\" when there was no rain", "An end tag that is ignored"]],
    limit: "With these four elements, everything lands in the same boxes in a browser. It has more rules for others: a new <code>&lt;p&gt;</code> or <code>&lt;li&gt;</code> ends the one before it, <code>&lt;img&gt;</code> and <code>&lt;br&gt;</code> never have an end tag, and a forgotten <code>&lt;/b&gt;</code> makes even the next paragraph bold. The box called <code>page</code> is <code>body</code> in a browser.",
    py: () => "build(PAGE)",
  });
  // the state at the end of this input: only the boxes are needed
  function R0({ gone }) {
    const boxes = [], open = []; let col = -1;
    T.forEach((k, i) => { if (typeof k === "number") col = k; else if (!gone.includes(k)) { if (!isEnd(k)) { boxes.push({ el: k, up: open[open.length - 1] || null }); open.push(k); } else if (open.includes(el(k))) while (open.pop() !== el(k)); } });
    return boxes;
  }
  // the tree as an indented list, in the order of the text
  function outline(s) {
    const out = [{ k: "page", v: "page" }], pad = n => "  ".repeat(n), up = b => b.up ? 1 + up(s.boxes.find(x => x.el === b.up)) : 1;
    for (let i = 0; i < 4; i++) { const b = s.boxes.find(x => x.a === i); if (b) out.push({ k: b.el, v: pad(up(b)) + b.el, cls: b.z === null ? "on" : "" }); if (s.texts[i]) out.push({ k: "t" + i, v: pad(s.paths[i].length + 1) + `"${s.texts[i]}"` }); }
    return out;
  }
})();
}
// ==== web.a11y ====
// A page that looks right can still be useless without eyes or a mouse: where Tab stops, what the screen reader says there, and what a real button brings along.
(() => {
  const C = t => `<code>${t}</code>`, tag = t => C(`&lt;${t}&gt;`), q2 = t => `"${t}"`, opt = (...L) => L.map(([e, c]) => ({ e, c })), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const THINGS = [{ k: "to", e: "heat", c: "To", pic: "thermometer" }, { k: "amount", e: "strength", c: "Amount", pic: "water" }, { k: "send", e: "stop", c: "Send", pic: "hand" }];
  const LABELS = ["to", "amount"], PATCHES = ["role", "tabindex", "keys"], PARTS = LABELS.concat(PATCHES), order = L => PARTS.filter(k => L.includes(k));
  const page = ({ made, add }) => {
    const field = (k, t) => `    {"tag": "input"${add.includes(k) ? `, "label": "${t}"` : ""}},`, more = made === "div" ? [["role", `"role": "button"`], ["tabindex", `"tabindex": 0`], ["keys", `"onkeydown": "on_key"`]].filter(([k]) => add.includes(k)).map(x => x[1]) : [];
    return ["PAGE = [", field("to", "To"), field("amount", "Amount"), `    {"tag": "${made}", "text": "Send", "onclick": "send"${more.length ? "," : "},"}`, ...(more.length ? [`     ${more.join(", ")}},`] : []), "]"].join("\n");
  };
  const src = inp => `NATIVE = {"input": "edit text",
          "button": "button"}

def can_focus(el):
    if el["tag"] in NATIVE:
        return True   # built in
    return "tabindex" in el

def name(el):
    text = el.get("text", "")
    return el.get("label", text)

def role(el):
    own = NATIVE.get(el["tag"], "")
    return el.get("role", own)

def enter_works(el):
    if el["tag"] == "button":
        return True   # built in
    return "onkeydown" in el

def visit(page):
    heard = []
    for el in page:   # Tab
        if not can_focus(el):
            continue   # goes past
        heard.append([name(el), role(el)])
    send, sent = page[-1], False
    if can_focus(send):   # Enter
        sent = enter_works(send)
    return heard, sent

${page(inp)}`;
  const LN = src({ made: "div", add: [] }).split("\n"), line = (fn, ...t) => { const i = LN.findIndex(l => l.startsWith("def " + fn)); return t.map(x => LN.findIndex((l, j) => j > i && l.includes(x)) + 1); };
  // the lines that run, for an element that has it built in (own) and for one that needs an attribute
  const focus = own => line("can_focus", "in NATIVE", own ? "return True" : `return "tabindex"`), enter = own => line("enter_works", `== "button"`, own ? "return True" : `return "onkeydown"`);
  const L = { start: line("visit", "heard = []"), find: own => [...line("visit", "for el in page", "if not can_focus(el)"), ...focus(own)], say: [...line("visit", "heard.append"), ...line("name", "text =", "return"), ...line("role", "own =", "return")], miss: [...line("visit", "send, sent =", "if can_focus(send)"), ...focus(false)], press: own => [...line("visit", "send, sent =", "if can_focus(send)", "sent = enter_works"), ...enter(own)], ret: line("visit", "return heard") };
  // the page as HTML, and the stop field as a pile of layers
  const html = ({ made, add }) => {
    const field = (k, t) => [add.includes(k) ? `<label for="${k}">${t}</label>` : `<span>${t}</span>`, `<input id="${k}">`], more = PATCHES.filter(k => add.includes(k)).map(k => ({ role: `role="button"`, tabindex: `tabindex="0"`, keys: `onkeydown="onKey(event)"` })[k]);
    return [...field("to", "To"), ...field("amount", "Amount"), ...(made === "button" ? [`<button onclick="send()">Send</button>`] : [`<div onclick="send()"${more.length ? "" : ">Send</div>"}`, ...more.map((x, i) => `     ${x}${i === more.length - 1 ? ">Send</div>" : ""}`)])];
  };
  const layers = ({ made, add }) => made === "button" ? ["A button that sticks out", "Raised letters on it: stop", "A switch that feels every push"] : [add.includes("tabindex") && "Rubber letters, stuck over the print", `Smooth glass with print: ${add.includes("role") ? "stop, press here" : "stop"}`, "A sensor that feels bare skin", add.includes("keys") && "A sensor that feels every push"].filter(Boolean);
  const good = R => R[0].length === 3 && R[0].every(h => h[0] && h[1]) && R[1];

  PLAY({
    id: "web.a11y",
    name: { e: "Soap in your eyes. Where is Stop?", c: "Tab and screen reader: what do they find on your page?" },
    aim: { e: "Find out what a shower needs, so that you can use it with closed eyes.", c: "Find out what a form needs, so that it works with Tab and a screen reader." },
    story: { e: "You're washing your hair, and soap gets into your eyes. The shower has two knobs and a Stop, and now your fingers must find them.", c: "A bank's form looks perfect. But some people use it with the Tab key and a screen reader, which says what is there." },
    link: { e: "The shower is a web page, and your fingers are a program that reads it aloud. Raised letters are a label. A real button is the right HTML element, with the ramp built in.", c: "Each control needs focus, a name, a role and a reaction to keys. An input or a button brings most of it, a div brings nothing, and a label gives a field its name." },
    task: { e: "Find out if you can stop the water with closed eyes, and what helps your fingers.", c: "Find out if you can send the money with Tab and Enter only, and what the screen reader says." },
    press: { e: "Press a part to build it into the shower. Press it again to take it out.", c: "Press a part to add it to the page. Press it again to take it out." },
    watch: { e: "What your eyes see, and what your fingers find in the same place.", c: "What the screen shows, and what Tab and the screen reader find in the same place." },
    got: { e: "Eyes and fingers meet two different showers. Fingers need something that sticks out, letters they can feel, and something that reacts to a push. A real button has all of that.", c: `A form that looks right can still be useless with Tab and a screen reader. Each control needs focus, a name, a role and a reaction to keys. A ${tag("button")} with a word in it has all four.` },
    quiz: { q: { e: "Somebody prints \"press here\" on a flat field of glass. What is better now with closed eyes?", c: `A ${tag("div")} gets ${C(`role="button"`)} and nothing else. What is better now?` },
      opts: [{ e: "You can find the field", c: "Tab stops there" }, { e: "The field feels every push", c: "Enter works there" }, { e: "Nothing, fingers can't feel print", c: "Only what the screen reader calls it" }], a: 2,
      why: { e: "Print is for eyes. Fingers need something that sticks out, and then something that reacts to a push.", c: `A role is only a word for the screen reader. For the focus you need ${C("tabindex")}, and for Enter your own code. A ${tag("button")} brings all three.` } },
    start: { made: "button", add: ["to", "amount"] },
    turn: { inp: { made: "div", add: [] }, e: "Another shower: Stop is a flat field on glass, and the words are only printed. Can you still stop the water?", c: "The same form, but Send is a div, and the fields have no label. Can you still send the money?" },
    inputs: [
      { k: "made", n: { e: "Stop is", c: "Send is" }, t: "pick", opts: [["div", { e: "A flat field on glass", c: "<div>" }], ["button", { e: "A real button", c: "<button>" }]] },
      { k: "add", n: { e: "Parts that are built in", c: "Parts that are added" }, t: "many", opts: [["to", { e: "\"heat\" in raised letters", c: "<label> for To" }], ["amount", { e: "\"strength\" in raised letters", c: "<label> for Amount" }], ["role", { e: "\"press here\" in print", c: "role=\"button\"" }], ["tabindex", { e: "Rubber letters over the print", c: "tabindex=\"0\"" }], ["keys", { e: "Push sensor under the glass", c: "onkeydown" }]] },
    ],
    // role, tabindex and onkeydown belong to the div: a real button doesn't need them
    fix(inp, key) { if (inp.made === "button" && inp.add.some(k => PATCHES.includes(k))) { if (key === "add") inp.made = "div"; else inp.add = inp.add.filter(k => LABELS.includes(k)); } inp.add = order(inp.add); return inp; },
    tries: [
      { n: { e: "Only \"press here\" in print", c: "Only role=\"button\"" }, inp: { made: "div", add: ["role"] } },
      { n: { e: "Only a push sensor under the glass", c: "Only onkeydown" }, inp: { made: "div", add: ["keys"] } },
      { n: { e: "Raised letters at the knobs", c: "Two labels" }, inp: { made: "div", add: ["to", "amount"] } },
      { n: { e: "Only a real button", c: "Only a real <button>" }, inp: { made: "button", add: [] } },
    ],
    random(r) { const made = r() < .3 ? "button" : "div", add = PARTS.filter(k => (made === "div" || LABELS.includes(k)) && r() < .55); return { made, add: add.length || made === "button" ? add : ["keys"] }; },
    hint: { e: "The left side looks fine, whatever you build in. The right side shows what your parts are good for.", c: "The left side looks fine, whatever you add. The right side shows what your parts are good for." },
    code: src,
    run({ made, add: P }, add) {
      const has = k => P.includes(k), real = made === "button", found = real || has("tabindex"), works = real || has("keys"), press = real || has("role"), s = { i: -1, found: [], sent: false, over: false }, heard = [];
      let asked = false;
      add(L.start, s, `With open eyes, all is clear: one knob for heat, one for strength, and you ${real ? "press" : "tap"} Stop. Now there's soap in your eyes, so your fingers search from top to bottom.`,
        `On the screen, all is clear: two fields, and ${C("Send")} looks like a button. Now close your eyes, press Tab and listen to the screen reader, as many blind customers do.`);
      THINGS.slice(0, 2).forEach((t, i) => {
        const named = has(t.k), first = has("to");
        s.i = i; s.found[i] = { at: "find" };
        add(L.find(true), s, i ? "The next thing that sticks out is a knob again. It has the same shape as the first one." : "Your fingers meet something that sticks out: a knob. They can't miss it, because they feel its shape.",
          i ? `Tab stops at the next field, because that's an ${tag("input")} as well.` : `Tab stops at the first field: it has the <b>focus</b> now, so your keys go there. An ${tag("input")} can take the focus by itself, and nobody had to do anything for that.`);
        s.found[i] = { at: "say", named }; heard.push([named ? t.c : "", "edit text"]);
        add(L.say, s, !i ? named ? "Next to it are raised letters: they stick out, so your fingers can read \"heat\". Now you know what this knob is for." : "But is it heat or strength? The word next to it is only printed, and fingers can't feel print."
            : named ? first ? "Raised letters again: \"strength\". Two knobs of the same shape, and still you can't mix them up." : "Here are raised letters that you can feel: \"strength\". So the first knob must be the heat, but you have to guess."
            : first ? "Only print here, nothing to feel. It must be the strength, but you have to guess." : "Only print here, too. Two knobs feel the same, and if you turn the wrong one, the water may get hot.",
          !i ? named ? `You hear "To, edit text": first the <b>name</b>, then what it is. The ${tag("label")} belongs to this field, so its text is the name.` : `You hear "edit text". That says what it is, but the <b>name</b> is missing: the word To is next to the field, and only your eyes connect the two.`
            : named ? first ? "You hear \"Amount, edit text\". Two fields of the same kind, and still you can't mix them up." : "You hear \"Amount, edit text\". So the first field must be To, but you have to guess."
            : first ? "You hear \"edit text\", and no name. It must be the amount, but you have to guess." : "You hear \"edit text\" again, and no name. Two fields sound the same: which one is for the amount?",
          named || asked ? null : (asked = true, { q: { e: `You've found a knob. The word ${q2(t.e)} is printed right next to it. What do your fingers find?`, c: `Tab has stopped at a field. The word ${t.c} stands right next to it. What does the screen reader say?` },
            opts: opt([`The knob for ${t.e}`, `"${t.c}, edit text"`], ["A knob, but they can't tell which", "\"edit text\""]), a: 1, why: { e: "The shape can be felt, the printed word can't. Being next to each other only helps eyes.", c: `Being next to each other only helps eyes. A word becomes the name of a field when a ${tag("label")} ties the two together.` } }));
      });
      s.i = 2;
      const field = `${C("Send")} is a ${tag("div")}`;
      if (!found) {
        s.found[2] = { at: "skip" };
        const half = has("role") && has("keys") ? "both" : has("role") ? "role" : has("keys") ? "keys" : "";
        add([...L.find(false), ...line("visit", "continue")], s, { both: "The glass says \"press here\", and it would feel every push. But it's flat, so your fingers slide over it and don't even notice.", role: "\"press here\" is printed on the glass, but print is flat. Your fingers slide over it and don't even notice.", keys: "The glass would feel every push now. But it's still flat, so your fingers slide over it and don't know where to push.", "": "Stop is a flat field on smooth glass. Your fingers slide over it and feel nothing, so you don't even notice that you've passed it." }[half],
          { both: `Tab goes past ${C("Send")}. It has a role and would react to Enter, but a ${tag("div")} can't take the focus by itself, so you never get there.`, role: `Tab still goes past ${C("Send")}. ${C(`role="button"`)} only tells the screen reader what to call it, and doesn't make a ${tag("div")} a stop.`, keys: `Tab goes past ${C("Send")}. The ${tag("div")} would react to Enter now, but it can't take the focus, so it never gets the key.`, "": `Tab goes past, without a word. ${field}, and a ${tag("div")} can't take the focus by itself, even if it looks like a button.` }[half],
          { q: { e: { both: "The glass says \"press here\", and it feels every push now. Where do your fingers end up?", role: "\"press here\" is printed on the glass now. Where do your fingers end up?", keys: "Under the glass is a sensor now that feels every push. Where do your fingers end up?", "": "Stop comes next. It's a flat field on smooth glass. Where do your fingers end up?" }[half], c: { both: `The ${tag("div")} for Send has a role and an ${C("onkeydown")} now. Where does Tab go next?`, role: `The ${tag("div")} for Send has ${C(`role="button"`)} now. Where does Tab go next?`, keys: `The ${tag("div")} for Send has an ${C("onkeydown")} now. Where does Tab go next?`, "": `Send comes next: a ${tag("div")} that looks like a button and reacts to a click. Where does Tab go next?` }[half] },
            opts: opt(["Past it, at the bottom", "Past Send, out of the form"], ["On the stop field", "To Send"]), a: 0, why: { e: `${has("keys") ? "Nobody can feel a sensor under the glass" : "Print is for eyes, and the glass is smooth"}. Fingers only stop where something sticks out.`, c: `Tab only stops at elements that can take the focus. An ${tag("input")} or a ${tag("button")} can, a ${tag("div")} needs ${C("tabindex")} for it.` } });
        s.found[2] = { at: "miss" };
        add(L.miss, s, "Your fingers are at the bottom now. They never met Stop, so the water keeps running.", `Tab has left the page, and it never stopped at ${C("Send")}. Enter only works where the focus is, so no money is sent.`);
      } else {
        s.found[2] = { at: "find" };
        add(L.find(real), s, real ? "Your fingers meet something that sticks out: a real button. They can't miss it." : "Your fingers meet rubber letters, stuck over the print on the glass. Now there is something to feel, so they stop here.",
          real ? `Tab stops at ${C("Send")}. A ${tag("button")} can take the focus by itself, just like an ${tag("input")}.` : `Tab stops at ${C("Send")}. A ${tag("div")} can't take the focus by itself, but ${C(`tabindex="0"`)} allows it.`,
          real ? { q: { e: "Stop is a real button. What else does Stop need, so that it works with closed eyes?", c: `Send is a real ${tag("button")} now. What else does it need for Tab and the screen reader?` }, opts: opt(["Rubber letters", "tabindex"], ["A push sensor", "onkeydown"], ["Nothing else", "Nothing else"]), a: 2, why: { e: "A real button sticks out, has raised letters and reacts to every push. All of that comes with it.", c: `A ${tag("button")} takes the focus, has a role and reacts to Enter and Space. All of that comes with the tag.` } } : null);
        s.found[2] = { at: "say", named: true, role: press }; heard.push(["Send", press ? "button" : ""]);
        add(L.say, s, real ? "Its letters are raised, so you read \"stop\". And its shape tells you that you can press it." : press ? "Your fingers read \"stop, press here\". So you know what it is, and also what to do." : "Your fingers read \"stop\", but is it a button or only a sign? Nothing tells you that you can press it.",
          real ? `You hear "Send, button". The text inside is the name, and a ${tag("button")} has its role by itself.` : press ? `You hear "Send, button". The text is the name, and ${C(`role="button"`)} says what it is.` : `You only hear "Send". The text is there, but a ${tag("div")} has no role, so nothing tells you that it's a button.`);
        s.found[2] = { at: "press", named: true, role: press, works }; s.sent = works;
        add(L.press(real), s, real ? "You push, and the water stops. A real button feels every push by itself, so nobody had to build in anything else." : works ? "You push the letters, and the sensor under the glass feels it. The water stops." : "You push the letters, but the water keeps running. The glass only feels bare skin: with open eyes, you would tap next to the rubber.",
          real ? `You press Enter, and the money is sent. A ${tag("button")} turns Enter and the Space key into a click by itself.` : works ? `You press Enter, and ${C("onkeydown")} sends the money. That's code that somebody had to write.` : `You press Enter, and nothing happens. The ${tag("div")} waits for a click: a real button turns Enter into one, a ${tag("div")} doesn't.`,
          works ? null : { q: { e: `You push the rubber letters${press ? " that say \"stop, press here\"" : ""}. What happens?`, c: `You hear ${press ? "\"Send, button\"" : "\"Send\""}. You press Enter, and the ${tag("div")} gets that key. What happens?` }, opts: opt(["The water stops", "The money is sent"], ["Nothing", "Nothing"]), a: 1, why: { e: "The letters only help you to find the place. The glass below still waits for bare skin, and you're pushing on rubber.", c: `${press ? "Role and tabindex only help" : "tabindex only helps"} you to get there. The ${tag("div")} still waits for a click, and for a ${tag("div")}, Enter isn't one.` } });
      }
      s.i = -1; s.over = true;
      const no = LABELS.filter(k => !has(k)).length, R = [heard, found && works], still = has("role") || has("keys");
      const bad = [no && [no > 1 ? "two knobs have no name" : "one knob has no name", no > 1 ? "two fields have no name" : "one field has no name"],
        !found ? still ? [`Stop still can't be found, because nobody feels ${has("role") ? has("keys") ? "print or a sensor" : "print" : "a sensor"}`, `Send still can't be reached, because ${has("role") ? has("keys") ? "a role and a key handler bring" : "a role brings" : "a key handler brings"} no focus`] : ["Stop can't be found", "Send can't be reached"]
          : !works ? ["Stop doesn't react, because rubber isn't skin", `Enter does nothing, because a ${tag("div")} waits for a click`] : !press && ["Stop doesn't tell you that it can be pressed", "Send doesn't say that it's a button"]].filter(Boolean);
      add(L.ret, s, !bad.length ? "With closed eyes you found everything, read everything, and stopped the water. And with open eyes, the shower looks as good as ever." : `With open eyes, all is fine. But with closed eyes, ${bad.map(x => x[0]).join(", and ")}.`,
        !bad.length ? "Tab reaches everything, everything has a name, and Enter works. And on the screen, the form looks as good as ever." : `With a mouse and good eyes, all is fine. But with Tab and a screen reader, ${bad.map(x => x[1]).join(", and ")}.`,
        bad.length ? { q: { e: "A friend tries the same shower with open eyes. What will your friend notice?", c: "Somebody in your team tests the same form with a mouse. What will they notice?" }, opts: opt(["That Stop doesn't work", "That Send doesn't work"], ["That something has no name", "That something has no name"], ["Nothing at all", "Nothing at all"]), a: 2, why: { e: "With open eyes, every word can be read, and Stop works. You only notice the problem when you try it with closed eyes.", c: "On the screen, every word can be read, and a click on Send works. You only notice the problem when you put the mouse away and listen." } } : null);
      return R;
    },
    draw(s, { inp, code }) {
      const has = k => inp.add.includes(k), real = inp.made === "button";
      const eyes = THINGS.map((t, i) => ({ k: "l" + t.k, pic: code ? undefined : t.pic, v: code ? t.c : t.e, sub: i < 2 ? code ? "text field" : "knob" : code ? "looks like a button" : real ? "button" : "flat field", cls: i === s.i ? "on" : "" }));
      const hand = s.found.map((f, i) => {
        const t = THINGS[i], now = i === s.i, k = "r" + t.k, x = (v, sub, cls) => ({ k, v, sub, cls });
        if (f.at === "find") return code ? x("…", "Tab stops here", "on") : x(i < 2 ? "a knob" : real ? "a button" : "rubber letters", "…", "on");
        if (f.at === "skip" || f.at === "miss") return x("nothing", code ? "Tab goes past" : "smooth glass", "bad");
        if (i < 2) return f.named ? x(code ? t.c : t.e, code ? "edit text" : "a knob", now ? "on" : "ok") : x(code ? "edit text" : "a knob", code ? "no name" : "which one?", "bad");
        const say = code ? "Send" : "stop";
        if (f.at === "say") return f.role ? x(say, code ? "button" : real ? "a button" : "press here", "on") : x(say, code ? "no role" : "button or sign?", "bad");
        return !f.works ? x(say, code ? "Enter: nothing" : "no reaction", "bad") : f.role ? x(say, code ? "Enter works" : "it works", "ok") : x(say, code ? "no role" : "button or sign?", "bad");
      });
      const part = (k, e, c, on, off) => { const own = PATCHES.includes(k) && real, is = k === "button" ? real : has(k); return { k, v: code ? c[0] : e[0], sub: own ? "built in" : code ? c[1] : e[1], cls: own || is ? "ok" : "", tap: k, lbl: own ? `${code ? c[0] : e[0]}: the real button has that built in. Press to go back to ${code ? "the div" : "the glass"}, without this part` : is ? on : off }; };
      return [
        { t: "buckets", k: "two", cap: code ? s.sent ? "The money is sent" : "The money isn't sent yet" : s.sent ? "The water is off" : "The water is running", cols: [
          { n: code ? "On the screen" : "With open eyes", items: eyes },
          { n: code ? "What Tab finds" : "With closed eyes", items: hand, empty: "nothing yet" },
        ] },
        { t: "cells", k: "parts", can: code ? "Press a part to add it" : "Press a part to build it in", items: [
          part("to", ["\"heat\"", "raised letters"], ["<label>", "for To"], "The word heat has raised letters. Press to take them away", "The word heat is only printed. Press to give it raised letters"),
          part("amount", ["\"strength\"", "raised letters"], ["<label>", "for Amount"], "The word strength has raised letters. Press to take them away", "The word strength is only printed. Press to give it raised letters"),
          part("role", ["\"press here\"", "in print"], ["role", "=\"button\""], "The glass says: press here. Press to take the print away", "Press to print the words press here on the glass"),
          part("tabindex", ["rubber letters", "over the print"], ["tabindex", "=\"0\""], "There are rubber letters over the print on the glass. Press to take them off", "Press to stick rubber letters over the print on the glass"),
          part("keys", ["sensor", "feels a push"], ["onkeydown", "for Enter"], "Under the glass is a sensor that feels every push. Press to take it out", "Press to put a sensor under the glass that feels every push"),
          part("button", ["real button", "for stop"], ["<button>", "not <div>"], "Stop is a real button. Press to go back to the flat field", "Press to put a real button in the place of the glass"),
        ] },
        { t: "lines", k: "made", more: true, prose: !code, cap: code ? "The page as HTML" : "Stop, from the outside in", items: (code ? html(inp) : layers(inp)).map((v, i) => ({ k: i + v, v })) },
      ];
    },
    tap(k, s, inp) {
      const real = inp.made === "button";
      if (k === "button") { inp.made = real ? "div" : "button"; if (!real) inp.add = inp.add.filter(x => LABELS.includes(x)); }
      // taking one part out of a real button leaves the glass with the two others
      else if (real && PATCHES.includes(k)) { inp.made = "div"; inp.add = order(inp.add.concat(PATCHES.filter(x => x !== k))); }
      else inp.add = order(inp.add.includes(k) ? inp.add.filter(x => x !== k) : inp.add.concat(k));
      return { inp };
    },
    goals: [
      { n: { e: "Let your fingers find Stop, although a push there does nothing", c: "Let Tab reach Send, although Enter does nothing there" }, hint: { e: "What makes your fingers stop on smooth glass? And what else would a push need?", c: "What makes Tab stop at a div? And what else would Enter need?" }, how: { e: "Only the rubber letters are there. Your fingers feel them and stop. But under them is the old glass, which doesn't react to a push on rubber.", c: "Only tabindex is there, so Tab stops at the div. But a div does nothing when Enter is pressed." }, ok: x => x.end && x.result[0].length === 3 && !x.result[1], by: { inp: { made: "div", add: ["tabindex"] } } },
      { n: { e: "Keep the glass, and make it as good as a real button", c: "Keep the &lt;div&gt;, and make it as good as a &lt;button&gt;" }, hint: { e: "A real button sticks out, says what it is, and feels a push. Which part does which job?", c: "A button has focus, a role and keys. Which attribute does which job?" }, how: { e: "Three parts do what a real button has already: rubber letters to find it, \"press here\" to know what it is, and a sensor for the push.", c: "tabindex brings the focus, role says that it's a button, and onkeydown makes Enter work. A button has all three built in." }, ok: x => x.end && x.inp.made === "div" && PATCHES.every(k => x.inp.add.includes(k)), by: { inp: { made: "div", add: ["role", "tabindex", "keys"] } } },
      { n: { e: "Stop the water with closed eyes, though nothing told you that Stop can be pressed", c: "Send the money with Enter, though the screen reader never said that Send is a button" }, hint: { e: "Your fingers must find it and the push must work. Which part only tells you something?", c: "Tab must stop there and Enter must work. Which attribute only says something?" }, how: { e: "The rubber letters and the sensor are there, but not \"press here\". So you find Stop, and it works, but you had to guess that you can press it.", c: "tabindex and onkeydown are there, but no role. So it works, but the screen reader only says \"Send\"." }, ok: x => x.end && x.result[1] && !x.result[0][2][1], by: { inp: { made: "div", add: ["tabindex", "keys"] } } },
    ],
    think: ["Put the mouse away and press Tab from the top of the page. Can you reach everything, see where you are, and use it?", "Ask of every control: <b>can I get there, what is its name, what is it, does it react?</b> If one answer is missing, somebody is locked out.", "Take the real element first: <code>&lt;button&gt;</code>, <code>&lt;a href&gt;</code>, <code>&lt;input&gt;</code> with a <code>&lt;label&gt;</code>. ARIA only changes what is said, never what works.", "\"It works for me\" is one test, with your eyes and your mouse. Your users have different eyes, hands and tools."],
    life: ["On most keyboards, the F and J keys have a small bump, so your fingers find their place without looking.", "A driver finds a real knob while watching the road. A flat touch screen needs eyes.", "Raised numbers in a lift help people who can't see them, and everybody else when the light fails."],
    map: [["The shower with open eyes", "The page on the screen"], ["Your fingers go from one thing that sticks out to the next", "The Tab key: <code>can_focus(el)</code>"], ["What they read: \"heat\"", "What the screen reader calls it: <code>name(el)</code>"], ["What they feel: a knob, a button", "<code>role(el)</code>: edit text, button"], ["Raised letters next to a knob", "<code>&lt;label for&gt;</code>"], ["A flat field that feels a tap", "<code>&lt;div onclick&gt;</code>: works with a mouse"], ["\"press here\", rubber letters, push sensor", "<code>role</code>, <code>tabindex</code>, <code>onkeydown</code>"], ["A real button", "<code>&lt;button&gt;</code>: all three are built in"]],
    limit: "The glass waits for a short tap, so fingers that slide over it don't set it off. In a shower, you could still tap beside the rubber letters. With only a keyboard, you can't click beside anything. Every screen reader has its own words and tricks. It can also read line by line and meet the <code>&lt;div&gt;</code> that way, and some can even click it for you. In Safari on a Mac, Tab may skip buttons until you change a setting. Contrast, alt text and a focus that you can see aren't shown here.",
    py: () => "visit(PAGE)",
  });
})();
// ==== web.js ====
{
// The event loop: the whole script first, then every microtask (new ones too), then one task. A photographer with one camera, a list, promises and a waiting line.
(() => {
  const WHO = ["cook", "kids", "gran", "band", "dog"], PIC = { cook: "cook", kids: "child", gran: "oldwoman", band: "music", dog: "dog" };
  const NM = { cook: "the cook", kids: "the kids", gran: "Gran", band: "the band", dog: "the dog" }, OF = { cook: "the cook's", kids: "the kids'", gran: "Gran's", band: "the band's", dog: "the dog's" };
  const HOW = { now: ["now", "log"], promise: ["promise", ".then"], line: ["in line", "setTimeout"] }, NEXT = { now: "promise", promise: "line", line: "now" };
  const c = t => `<code>${t}</code>`, Up = t => t[0].toUpperCase() + t.slice(1), v = (w, one, many) => w === "kids" ? many : one, photos = n => n === 1 ? "1 photo" : n + " photos", lines = n => n === 1 ? "1 line" : n + " lines";
  const id = p => p.w + p.n, full = p => p.w + (p.n > 1 ? " again" : ""), str = p => c(`"${full(p)}"`), mix = o => WHO.filter(w => o.includes(w));

  // the program for this list, and for each name the lines that run: when it is read, when its photo is taken, when the second one is
  const program = inp => {
    const src = ["const log = console.log;", "// this promise is already fulfilled", "const ready = Promise.resolve();", ""], at = {};
    for (const w of WHO) {
      const a = src.length + 1, more = inp.more.includes(w), again = `ready.then(() => log("${w} again"));`, [head, tail] = inp[w] === "line" ? ["setTimeout(() => ", ", 0);"] : ["ready.then(() => ", ");"];
      if (inp[w] === "now") { src.push(`log("${w}");`, ...(more ? [again] : [])); at[w] = { read: more ? [a, a + 1] : [a], again: [a + 1] }; }
      else if (more) { src.push(head + "{", `  log("${w}");`, "  " + again, "}" + tail); at[w] = { read: [a, a + 3], shot: [a + 1, a + 2], again: [a + 2] }; }
      else { src.push(`${head}log("${w}")${tail}`); at[w] = { read: [a], shot: [a] }; }
    }
    return { src: src.join("\n"), at };
  };

  PLAY({
    id: "web.js",
    name: { e: "0 minutes to wait, and still not next?", c: "The event loop: script, microtasks, then one task" },
    aim: { e: "See why \"0 minutes\" doesn't mean \"at once\", and find out who is next.", c: "Work out in which order a script, its promises and its timers run." },
    story: { e: "Kim has the only camera at a family party, and a list. Some get a photo now, some a promise, some hear: \"Get in line, 0 minutes!\"", c: `One thread runs the script. What has to wait goes into a queue: one for ${c(".then")}, another one for ${c("setTimeout")}.` },
    link: { e: "Kim is JavaScript: one thing at a time. The list is the script, a promise is a promise in the code too, and \"get in line, 0 minutes\" is a timer, setTimeout with 0.", c: "First the whole script, then every microtask (from .then), then one task (from setTimeout). Then the microtasks again. That's the event loop." },
    task: { e: "Find out in which order Kim takes the photos.", c: "Find out in which order the names are logged." },
    press: { e: "Press a name on the list, and Kim treats it in another way: now, a promise, or in line.", c: "Press a statement to change it: first an ordinary log, then .then, then setTimeout." },
    watch: { e: "Somebody hears \"0 minutes\". How many photos are still taken before theirs?", c: "A timer has 0 ms. How many lines are still logged before its callback runs?" },
    got: { e: "Kim finishes the list first. Then Kim keeps every promise, new ones too. Only then one from the line has a turn, and after that the promises again. \"0 minutes\" only lets you join the line.", c: "The script runs to its end. Then all microtasks run, new ones too. Then one task, then the microtasks again. A timer of 0 ms only puts its callback into the task queue." },
    quiz: { q: { e: "Kim's list is so long that it takes an hour. The first name on it hears \"0 minutes\" and gets in line. When is that photo taken?", c: `Line 1 is ${c("setTimeout(f, 0)")}. Then a loop works for 3 seconds. When does ${c("f")} run?` },
      opts: [{ e: "At once", c: "After 0 ms, in the middle of the loop" }, { e: "After an hour, or even later", c: "After 3 seconds, or even later" }, { e: "Never", c: "Never: the timer is lost" }], a: 1,
      why: { e: "Kim looks at the line only when the list is finished and every promise is kept. How long that takes doesn't matter.", c: "The callback waits in the task queue until the script has ended. Clicks wait there too: that's why a long loop makes a page freeze." } },
    start: { cook: "now", kids: "line", gran: "promise", band: "line", dog: "now", more: ["kids", "gran"] },
    turn: { inp: { cook: "promise", kids: "line", gran: "now", band: "line", dog: "promise", more: ["cook", "kids"] }, e: "Another list: the cook and the dog get a promise now, and only Gran is \"now\". Who gets a photo when?", c: "Another script: \"cook\" and \"dog\" are in a .then, and only \"gran\" is an ordinary log. What is logged when?" },
    inputs: WHO.map(w => ({ k: w, n: { e: Up(NM[w]), c: `"${w}"` }, t: "pick", opts: ["now", "promise", "line"].map(h => [h, { e: Up(HOW[h][0]), c: HOW[h][1] }]) })).concat({ k: "more", n: { e: "Who asks for one more photo", c: "Who queues one more microtask" }, t: "many", opts: WHO.map(w => [w, { e: Up(NM[w].replace("the ", "")), c: w }]) }),
    fix(n) { n.more = mix(n.more); return n; },
    tries: [
      { n: { e: "Nobody asks for one more", c: "The interview question" }, inp: { cook: "now", kids: "line", gran: "promise", band: "promise", dog: "now", more: [] } },
      { n: { e: "One in line, four promises", c: "One timer, four promises" }, inp: { cook: "promise", kids: "line", gran: "promise", band: "promise", dog: "promise", more: ["cook", "gran", "dog"] } },
      { n: { e: "Everybody in line", c: "Five timers" }, inp: { cook: "line", kids: "line", gran: "line", band: "line", dog: "line", more: ["kids", "gran"] } },
    ],
    // somebody gets in line and is overtaken, otherwise there is nothing to see
    random(r) {
      for (;;) {
        const how = WHO.map(() => ["now", "promise", "line"][Math.floor(r() * 3)]), i = how.indexOf("line"), n = { more: WHO.filter(() => r() < .4) }; WHO.forEach((w, k) => { n[w] = how[k]; });
        if (i >= 0 && how.slice(i).some(h => h !== "line") && n.more.length && n.more.length < 4) return n;
      }
    },
    hint: { e: "Press a name on the list to change it. On the last step the album changes at once.", c: "Press a statement to change it. On the last step the console changes at once." },
    lang: "js",
    code: inp => program(inp).src,
    run(inp, add) {
      const { at } = program(inp), from = {}, s = { place: "list", cur: null, read: 0, P: [], L: [], A: [], on: null }, asked = {}, some = inp.more.length;
      const once = (k, q) => asked[k] ? null : (asked[k] = 1, q), wants = w => inp.more.includes(w), take = p => { s.A.push(p); s.on = id(p); };
      const more = w => wants(w) ? ` ${Up(NM[w])} ${v(w, "wants", "want")} one more, and Kim promises it.` : "", shot = p => p.n > 1 ? `${NM[p.w]} ${v(p.w, "gets", "get")} a second photo` : `${NM[p.w]} ${v(p.w, "gets", "get")} a photo${wants(p.w) ? ` and ${v(p.w, "asks", "ask")} for one more: a new promise` : ""}`;
      add([1, 3], s, `Kim has one camera and starts at the top of the list.${some ? " \"×2\" means: they will want one more as soon as the first photo is taken." : " Nobody will ask for a second photo today."}`,
        `There is only one thread, so only one thing can run at a time.${some ? " \"×2\" marks the ones that will queue one more microtask." : ""}`);
      WHO.forEach((w, i) => {
        const h = inp[w], n = NM[w], N = Up(n), ends = i === WHO.length - 1, wait = s.P.length + s.L.length; let q = null;
        s.cur = w; s.read = i + 1;
        if (h === "now") {
          const a = s.L[0], b = s.P[0];
          if (a) q = once("sync", { q: { e: `Next on the list: ${n}, now. But ${NM[a.w]} heard "0 minutes" and ${v(a.w, "is", "are")} waiting. Whose photo does Kim take?`, c: `Next line: ${c(`log("${w}")`)}. But ${str(a)} is in the task queue, and its 0 ms are over. What is logged now?` },
            opts: [{ e: `${N}: Kim goes on with the list`, c: `"${w}": the script goes on` }, { e: `${Up(NM[a.w])}: the 0 minutes are over`, c: `"${a.w}": its 0 ms are over` }].concat(b ? [{ e: `${Up(NM[b.w])}: Kim promised it`, c: `"${full(b)}": its promise is fulfilled` }] : []), a: 0,
            why: { e: "Kim never leaves the list in the middle. \"0 minutes\" only means that you may join the line at once.", c: "A callback can only run when the call stack is empty, and the script stays on it until its last line has run." } });
          take({ w, n: 1 }); const m = wants(w); if (m) s.P.push({ w, n: 2 });
          add(at[w].read, s, `The list says "now", so ${wait ? `${n} ${v(w, "goes", "go")} before everyone who waits.` : `Kim takes the photo of ${n} at once.`}${more(w) || (wait ? " Kim never leaves the list in the middle." : "")}`,
            `${c("log")} is an ordinary call: it runs at once${wait ? ", before every callback that waits" : ""}.${m ? " The next line queues a microtask." : wait ? " Nothing can get in between while the script is running." : ""}`, q);
        } else if (h === "line") {
          const b = s.L[s.L.length - 1]; s.L.push({ w, n: 1 }); s.on = w + 1; from[w] = s.A.length;
          add(at[w].read, s, b ? `${N} ${v(w, "hears", "hear")} "0 minutes" too, and ${v(w, "gets", "get")} in line behind ${NM[b.w]}.${ends ? " That was the last name on the list." : ""}` : `${N} ${v(w, "hears", "hear")} "0 minutes" and ${v(w, "gets", "get")} in line at once. ${ends ? "That was the last name on the list." : "Kim reads the next name."}`,
            b ? `${c("setTimeout")} puts one more callback into the task queue, behind ${str(b)}.${ends ? " That was the last line of the script." : ""}` : `${c("setTimeout")} doesn't run its callback. It hands it to a timer of 0 ms, and then the callback waits in the task queue.`);
        } else {
          const b = s.P[s.P.length - 1]; s.P.push({ w, n: 1 }); s.on = w + 1;
          add(at[w].read, s, b ? `${N} ${v(w, "gets", "get")} a promise too. Kim keeps promises in the order they were made, so ${OF[b.w]} comes first.` : `Kim promises ${n} a photo and writes it down. ${ends ? "That was the last name on the list." : "It has to wait, because the list isn't finished."}`,
            b ? `${c(".then")} puts one more callback into the microtask queue, behind ${str(b)}. They run in this order.` : `This promise is already fulfilled. Even so, ${c(".then")} doesn't run its callback at once: it goes into the microtask queue.`);
        }
      });
      s.cur = null; let prev = null, tasks = 0, old = 0, fresh = 0;
      while (s.P.length || s.L.length) {
        const a = s.L[0], b = s.P[0]; let q = null;
        if (b) {
          if (!prev && a && WHO.indexOf(a.w) < WHO.indexOf(b.w)) q = once("end", { q: { e: `The list is finished. ${Up(NM[a.w])} got in line before ${NM[b.w]} got a promise. Whose photo is next?`, c: `The script has ended. The timer for ${str(a)} was set before ${str(b)} became a microtask. What is logged next?` },
            opts: [{ e: `${Up(NM[a.w])}: first come, first served`, c: `"${a.w}": it was there first` }, { e: `${Up(NM[b.w])}: promises go before the line`, c: `"${full(b)}": microtasks go first` }, { e: "Nobody can know that", c: "It can differ from run to run" }], a: 1,
            why: { e: "Kim has a fixed order: the list, then all promises, then the line. It doesn't matter who has waited longer.", c: "The order is fixed: all microtasks run before the next task, even when the task has been waiting for longer." } });
          else if (a && b.fresh && prev === "promise") q = once("new", { q: { e: `${Up(NM[b.w])} got this second promise only after the list was finished. ${Up(NM[a.w])} ${v(a.w, "was", "were")} in line long before. Whose photo is next?`, c: `${str(b)} was queued only after the script had ended. ${str(a)} has been waiting since before that. What is logged next?` },
            opts: [{ e: `${Up(NM[a.w])}: now it's the line's turn`, c: `"${a.w}": now it's the task's turn` }, { e: `${Up(NM[b.w])} again: it's a promise too`, c: `"${full(b)}": it's a microtask too` }], a: 1,
            why: { e: "Kim looks at the line only when there is no promise left. A new promise counts as much as an old one.", c: "The microtask queue is emptied completely, and callbacks that join it meanwhile run too. Only then comes a task." } });
          else if (a && prev === "line") q = once("one", { q: { e: `${Up(NM[b.w])} ${v(b.w, "has", "have")} just got a promise. ${Up(NM[a.w])} ${v(a.w, "is", "are")} the next in line. Whose photo is next?`, c: `The task that logged ${c(`"${b.w}"`)} has queued a microtask. ${str(a)} is the next task. What is logged next?` },
            opts: [{ e: `${Up(NM[b.w])} again: the line moves by one`, c: `"${full(b)}": only one task at a time` }, { e: `${Up(NM[a.w])}: first the whole line`, c: `"${a.w}": first all the tasks` }], a: 0,
            why: { e: "Kim takes one from the line, then looks at the promises again. The others in line have to wait after every single photo.", c: "After every task the microtask queue is emptied again. So a waiting microtask always gets in between two timers." } });
          const first = !prev; s.P.shift(); s.place = "promise"; take(b); const m = b.n === 1 && wants(b.w); if (m) s.P.push({ w: b.w, n: 2, fresh: true });
          add(b.n > 1 ? at[b.w].again : at[b.w].shot, s,
            prev === "line" ? `After one photo from the line, Kim looks at the promises again. So ${shot(b)}${a ? `, before ${NM[a.w]} ${v(a.w, "has", "have")} a turn` : ""}.`
              : b.fresh ? fresh++ ? `One more new promise${a ? ", and the line still has to wait" : ""}. ${Up(shot(b))}.` : a ? `${Up(NM[a.w])} ${v(a.w, "was", "were")} in line before this promise was made. But Kim keeps every promise first, so ${shot(b)}.` : `This promise was made after the list was finished, but it counts as much as the others. So ${shot(b)}.`
              : first ? `The list is finished, and Kim looks at the promises${a ? " before the line" : ""}. ${Up(shot(b))}.` : old++ ? `The next promise${a ? ", and the line still has to wait" : ""}. ${Up(shot(b))}.` : `There is still a promise on Kim's paper${a ? ", so the line has to wait" : ""}. ${Up(shot(b))}.`,
            prev === "line" ? `One task has run, so now the microtask queue is emptied again${a ? ", before the next task may run" : ""}.`
              : b.fresh ? fresh > 1 ? `One more new microtask${a ? ", and the tasks still have to wait" : ""}. The queue must be empty first.` : a ? `${str(a)} has been waiting for longer than this microtask. But the queue is emptied completely before the next task, new ones included.` : "This microtask was queued while the others ran. The queue is emptied completely, so it runs too."
              : first ? `The script has ended, so the call stack is empty. Now all microtasks run${a ? ", before any task" : ""}${m ? ", and this one queues another" : ""}.` : `${old > 1 ? `The next microtask${a ? ", and the tasks still have to wait" : ""}` : `There is still a microtask, so ${a ? "the tasks have to wait" : "it runs next"}`}.${m ? " It queues another one." : ""}`, q);
          prev = "promise";
        } else {
          const k = s.A.length - from[a.w], m = wants(a.w); s.L.shift(); s.place = "line"; take(a); if (m) s.P.push({ w: a.w, n: 2, fresh: true }); tasks++;
          add(at[a.w].shot, s, `${tasks > 1 ? `${prev === "promise" ? "All promises are kept" : "There is still no promise"}, so the line moves by one: ${NM[a.w]}.` : `${prev ? "There is no promise left" : "The list is finished and nobody has a promise"}, so Kim takes one from the line: ${NM[a.w]}${k ? `, ${photos(k)} after "0 minutes"` : ""}.`}${more(a.w)}`,
            `${prev ? "No microtask is left" : "The script has ended and there is no microtask"}, so the event loop takes ${tasks > 1 ? "the next task" : "<b>one</b> task, the oldest"}: ${str(a)}${tasks > 1 || !k ? "" : `, ${lines(k)} after its 0 ms`}.${m ? " It queues a microtask." : ""}`);
          prev = "line";
        }
      }
      const w = WHO.find(x => inp[x] === "line"), k = w ? s.A.findIndex(p => p.w === w) - from[w] : 0; s.place = "end"; s.on = null;
      add(null, s, `${!w ? "Nobody got in line, so there were only the list and the promises." : k ? `${Up(NM[w])} heard "0 minutes", and then Kim took ${k === 1 ? "1 other photo" : k + " other photos"} first.` : `${Up(NM[w])} ${v(w, "was", "were")} first in line and nobody had a promise, so this time nobody came in between.`} The order is always the same: the list, all promises, then one from the line.`,
        `${!w ? "There was no task in the queue, only the script and the microtasks." : k ? `${c(`"${w}"`)} had a delay of 0 ms, and then ${k === 1 ? "1 other line was" : k + " other lines were"} logged first.` : `${c(`"${w}"`)} was the first task and there was no microtask, so this time nothing came in between.`} The order is always the same: the script, all microtasks, then one task.`);
      return s.A.map(full);
    },
    draw(s, { inp, code }) {
      const word = w => code || w !== "gran" ? w : "Gran", top = 88, all = WHO.length + inp.more.length, step = Math.min(41, 246 / (all - 1)), pw = Math.min(34, step - 3), nodes = [], edges = [];
      const put = (p, x, i, cls) => nodes.push({ k: id(p), x, y: top + i * step, pic: PIC[p.w], pw, lab: "right", v: word(p.w), sub: p.n > 1 ? "again" : undefined, cls });
      // the columns: a line with the name under it
      const cols = [["list", 2, 98, code ? "the script" : "Kim's list"], ["promise", 107, 180, code ? "microtasks" : "promised"], ["line", 189, 260, code ? "tasks" : "in line"], ["end", 269, 338, code ? "console" : "the album"]];
      for (const [k, a, b, t] of cols) { nodes.push({ k: k + "a", x: a, y: 44, hide: true }, { k: k + "b", x: b, y: 44, hide: true }, { k: k + "t", x: (a + b) / 2, y: 44, r: .1, v: "", sub: t }); edges.push({ a: k + "a", b: k + "b", k, cls: s.place === k ? "on" : "" }); }
      nodes.push({ k: "kim", x: { list: 21, promise: 125, line: 207, end: 319 }[s.place], y: 20, pic: code ? "gear" : "camera", pw: 36, lab: s.place === "end" ? "left" : "right", v: code ? "call stack" : "Kim", sub: code ? { list: "the script", end: "empty" }[s.place] || "one callback" : { list: "reads the list", promise: "keeps a promise", line: "takes one", end: "is free" }[s.place] });
      WHO.forEach((w, i) => { const h = HOW[inp[w]][+code], two = inp.more.includes(w); nodes.push({ k: "l" + w, x: 20, y: top + 2 + i * 50, pic: PIC[w], pw: 36, lab: "right", v: word(w) + (two ? " ×2" : ""), sub: h, tap: w, lbl: `${word(w)}: ${h}${two ? ", two photos" : ""}. Press for: ${HOW[NEXT[inp[w]]][+code]}`, cls: s.cur === w ? "on" : i < s.read ? "seen" : "" }); });
      s.P.forEach((p, i) => put(p, 124, i, "wait")); s.L.forEach((p, i) => put(p, 206, i, "wait")); s.A.forEach((p, i) => put(p, 286, i, s.on === id(p) ? "on" : ""));
      return [{ t: "graph", k: "party", w: 340, h: 354, mw: 460, alt: code ? "The script, the two queues and the console" : "Kim's list, the promises, the waiting line and the album", nodes, edges }];
    },
    tap(k, s, inp) { inp[k] = NEXT[inp[k]]; return { inp }; },
    goals: [
      { n: { e: "Use now, promise and in line, and still get the album in the order of the list", c: "Use all three kinds, and still log the five names in the order of the script" }, hint: { e: "First the whole list, then the promises, then the line. So who has to be where on the list?", c: "First the script, then the microtasks, then the tasks. So which kind has to stand where?" }, how: { e: "The list now goes from fast to slow: first two times \"now\", then a promise, then two in line. That's the order in which Kim takes the photos.", c: "The script now has the kinds in the order in which they run: two ordinary logs, then a .then, then two timers." }, ok: x => x.end && new Set(WHO.map(w => x.inp[w])).size === 3 && x.result.filter(r => !/again/.test(r)).join() === WHO.join(), by: { inp: { cook: "now", kids: "now", gran: "promise", band: "line", dog: "line", more: ["kids", "gran"] } } },
      { n: { e: "The dog may not be \"now\", but it still has to be the second photo in the album", c: "Log \"dog\" second, although it isn't an ordinary log" }, hint: { e: "Only one may be \"now\". And who comes right after the list?", c: "Only one may be an ordinary log. And what runs right after the script?" }, how: { e: "Only the cook is \"now\". The dog has the only promise, so it's next as soon as the list is finished. All others are in line and have to wait.", c: "Only \"cook\" is logged by the script. \"dog\" is the only microtask, so it runs as soon as the script has ended, before all timers." }, ok: x => x.end && x.inp.dog !== "now" && x.result[1] === "dog", by: { inp: { cook: "now", kids: "line", gran: "line", band: "line", dog: "promise", more: ["kids", "gran"] } } },
      { n: { e: "Turn it round: the dog is the first photo in the album, and the cook is the last", c: "Turn it round: log \"dog\" first and \"cook\" last" }, hint: { e: "What goes before everything else? And what has to wait for everything else?", c: "Which kind runs before all others? And which kind has to wait for all others?" }, how: { e: "Only the dog is \"now\", so it's first, although it's last on the list. The cook is the only one in line, so all promises go before.", c: "\"dog\" is the only ordinary log, so it comes first. \"cook\" is the only timer, so every microtask runs before it." }, ok: x => x.end && x.result[0] === "dog" && x.result[x.result.length - 1].startsWith("cook"), by: { inp: { cook: "line", kids: "promise", gran: "promise", band: "promise", dog: "now", more: ["kids", "gran"] } } },
    ],
    think: ["\"What does this print?\" Draw three columns: <b>runs now, microtasks, tasks</b>. Put each callback into its column, then empty them in this order.", "After every single task, look at the microtasks again. A common mistake is to take all the timers at once.", `${c("await")} is the same thing in other words: the part before it runs now. The part after it runs later, as a microtask, when the promise is ready.`, `A function that runs later also looks at its variables later. That's why all the timers of a ${c("var")} loop see the last value.`],
    life: ["\"I'll be with you in a second\" in a shop means that you are in the line now. It doesn't say when it's your turn.", "A doctor first signs the papers for the patient who has just left. Then the next one is called in from the waiting room.", "You click on a page while it is busy. Nothing happens, and a moment later all your clicks happen quickly, one after the other."],
    map: [["Kim with the only camera", "The one thread that runs your JavaScript"], ["The list, from top to bottom", "The script: ordinary code on the call stack"], ["\"Now\"", c("console.log(…)")], ["A promise that Kim wrote down", `A callback in the microtask queue: ${c(".then(…)")}`], ["\"Get in line, 0 minutes\"", `A callback in the task queue: ${c("setTimeout(…, 0)")}`], ["\"One more, please!\"", "A callback that queues another microtask"], ["The album", "The console"]],
    limit: "A real browser has more than one line, for example for clicks, timers and answers from the network, and it may choose between them. Between two tasks it can also draw the page. And here every promise is fulfilled from the start: normally, its callback joins the queue only when the answer is there.",
    // a small copy of the event loop, so that the program shown can be run here and give its result at once
    pre: `const LOGGED = [], MICRO = [], TASKS = [];
const console = { log: x => { LOGGED.push(x); } }, setTimeout = f => { TASKS.push(f); };
const Promise = { resolve: () => ({ then: f => { MICRO.push(f); } }) };
const loop = () => { for (;;) { while (MICRO.length) MICRO.shift()(); if (!TASKS.length) return LOGGED; TASKS.shift()(); } };`,
    js: () => "loop()",
  });
})();
}
// ==== web.typescript ====
// What TypeScript checks and what it never sees: a plan is checked on paper in the afternoon, and a guest brings the real plug in the evening.
(() => {
  const c = t => `<code>${t}</code>`, PLANS = ["big", "small", "maybe", "any"], REALS = ["big", "small", "none"], OPEN = ["any", "big"];
  const TYPE = { big: "{ price: number }", small: "{ price: string }", maybe: "{ price: number } | null", any: "any" };
  const PLAN = { big: ["big plug", "price: number", "A big plug"], small: ["small plug", "price: string", "A small plug"], maybe: ["big or nobody", "… or null", "A big plug, or nobody"], any: ["don't ask", "any", "\"Don't ask\""] };
  const REAL = { big: ["big plug", "10", "A big plug", "{\"price\": 10}"], small: ["small plug", "\"10\"", "A small plug", "{\"price\": \"10\"}"], none: ["nobody", "null", "Nobody comes", "null"] };
  const TEST = { big: ["  return typeof x?.price === \"number\";"], small: ["  return typeof x?.price === \"string\";"], maybe: ["  if (x === null) return true;", "  return typeof x.price === \"number\";"], any: ["  return true;"] };
  const fits = (plan, real) => plan === "any" || (real === "none" ? plan === "maybe" : real === (plan === "small" ? "small" : "big"));
  const red = ({ plan, fix }) => fix === "no" && !OPEN.includes(plan);

  // the program for this input. Its lines have names, so that a step can say which of them run
  const program = ({ plan, fix, door }) => {
    const L = [], at = {}, put = (text, name) => { L.push(text); if (name) at[name] = L.length; }, look = door === "look", done = fix === "yes";
    put(`type Order = ${TYPE[plan]};`, "type"); put("");
    if (look) { put("function isOrder(x: any): x is Order {"); TEST[plan].forEach((t, i) => put(t, i ? "test2" : "test")); put("}"); put(""); }
    put("function total(order: Order): number {"); if (plan === "maybe" && done) put("  if (order === null) return 0;", "none");
    put(`  return ${plan === "small" && done ? "Number(order.price)" : "order.price"} + 5;`, "sum"); put("}"); put("");
    put("const res = await fetch(\"/api/order\");", "ask");
    if (look) { put("const data: unknown = await res.json();", "data"); put("if (isOrder(data)) {", "if"); put("  alert(\"Total: \" + total(data));", "say"); put("} else {"); put("  alert(\"Sorry, no price today\");", "sorry"); put("}"); }
    else { put("const order: Order = await res.json();", "data"); put("alert(\"Total: \" + total(order));", "say"); }
    return { src: L.join("\n"), at };
  };
  // what is left of it when the types are gone: this is what runs
  const bare = src => src.split("\n").filter(l => l && !l.startsWith("type ")).map(l => l.replace(/: (x is Order|Order|number|unknown|any)(?=[) ])/g, ""));
  // the evening, without anything that was written on paper: what comes out for the audience
  const evening = ({ plan, fix, door }, real) => door === "look" && !fits(plan, real) ? "refused" : real === "none" ? plan === "maybe" && fix === "yes" ? "without" : "stop" : real === "small" && !(plan === "small" && fix === "yes") ? "wrong" : "right";
  const PRINT = { right: "Total: 15", wrong: "Total: 105", without: "Total: 0", refused: "Sorry, no price today", stop: "TypeError" }, HEAR = { right: "hear music", wrong: "hear noise", without: "hear music", refused: "hear \"sorry\"", stop: "hear nothing" };

  PLAY({
    id: "web.typescript",
    name: { e: "Lou has checked the plan. Is that enough for tonight?", c: "What TypeScript checks, and what it never sees" },
    aim: { e: "See what a check on paper can find, and what has to be checked at the door.", c: "See which mistakes TypeScript finds, and why data from a server needs a check of its own." },
    story: { e: "A guest plays the guitar with your band tonight. In the afternoon Lou checks your plan: does every plug fit its socket?", c: "A page gets an order from a server and adds 5 for delivery. TypeScript checks the code before it runs." },
    link: { e: "Your plan is the code with its types, and Lou is the TypeScript checker: only paper is checked. The guest is data from a server. Nobody knows its real type until it arrives.", c: "TypeScript compares the code with the types before it runs, and then takes the types out. So it checks your code, not your data." },
    task: { e: "Find out what Lou can see in the plan, and who notices if the guest brings another plug.", c: "Find out what the compiler sees, and what notices that the price isn't a number." },
    press: { e: "Press your plan or the guest to change the plug. Press the door, and somebody looks.", c: "Press the type or the server to change it. Press the check to switch it on or off." },
    watch: { e: "What can Lou see in the afternoon, and what can only be seen when the guest is there?", c: "What can the compiler see before the run, and what can only be seen when the answer is there?" },
    got: { e: "Lou can only compare what you wrote. That finds your own mistakes early. What a guest really brings has to be looked at when the guest arrives.", c: "The compiler compares your code with your types before it runs. Then the types are gone. Data from outside has to be checked when it arrives." },
    quiz: { q: { e: "Next week another guest comes. Lou has checked the new plan, and there is no red mark. Is that enough?", c: `${c("const user: User = await res.json()")} gives no error. What do you know about ${c("user")} at run time?` },
      opts: [{ e: "Yes, the whole plan was checked", c: "It has the shape of User" }, { e: "No, somebody has to look at the door", c: "Nothing: User is only what you wrote" }, { e: "Yes, if the plan says \"big plug\"", c: "If it's wrong, TypeScript throws an error" }], a: 1,
      why: { e: "A plan without a mistake only shows that your own ideas fit together. What a guest brings can only be seen when the guest arrives.", c: `${c("res.json()")} gives ${c("any")}, so the compiler believes you. At run time no type is left that could check anything.` } },
    start: { plan: "big", fix: "no", real: "small", door: "look" },
    turn: { inp: { plan: "big", fix: "no", real: "small", door: "open" }, e: "The same plan and the same guest, but nobody looks at the door. Who notices the wrong plug now?", c: "The same code and the same answer, but without isOrder. What will the page say now?" },
    inputs: [
      { k: "plan", n: { e: "Your plan says", c: "type Order" }, t: "pick", opts: PLANS.map(k => [k, { e: PLAN[k][2], c: TYPE[k] }]) },
      { k: "real", n: { e: "Tonight", c: "The server sends" }, t: "pick", opts: REALS.map(k => [k, { e: REAL[k][2], c: REAL[k][3] }]) },
      { k: "door", n: { e: "At the door", c: "When the data arrives" }, t: "pick", opts: [["open", { e: "Nobody looks", c: "no check" }], ["look", { e: "Nia compares", c: "isOrder(data)" }]] },
      { k: "fix", n: { e: "The red place", c: "The line with the error" }, t: "pick", opts: [["no", { e: "As it was", c: "as it was" }], ["yes", { e: "Repaired", c: "repaired" }]] },
    ],
    // a new plan starts without a repair
    fix(n, k) { if (k === "plan" || (k !== "fix" && OPEN.includes(n.plan))) n.fix = "no"; return n; },
    check: ({ plan, fix }) => fix === "yes" && OPEN.includes(plan) ? "Nothing is red here, so there is nothing to repair." : "",
    tries: [
      { n: { e: "The guest doesn't come", c: "The server sends null" }, inp: { plan: "big", fix: "no", real: "none", door: "open" } },
      { n: { e: "The plan says: maybe nobody", c: "The type says: or null" }, inp: { plan: "maybe", fix: "no", real: "none", door: "open" } },
      { n: { e: "\"Don't ask about the guest\"", c: "any" }, inp: { plan: "any", fix: "no", real: "small", door: "open" } },
      { n: { e: "The right plug, and Nia looks", c: "A number comes, and it is checked" }, inp: { plan: "big", fix: "no", real: "big", door: "look" } },
    ],
    random(r) { const one = L => L[Math.floor(r() * L.length)], plan = one(PLANS); return { plan, fix: OPEN.includes(plan) || r() < .3 ? "no" : "yes", real: one(["big", "small", "small", "none", "none"]), door: r() < .3 ? "look" : "open" }; },
    hint: { e: "On the last step you see the new end at once. A red place in the plan can be pressed too: that repairs it.", c: "On the last step you see the new end at once. A red place can be pressed too: that repairs the code." },
    lang: "js", pane: "TypeScript",
    code: inp => program(inp).src,
    run(inp, add) {
      const { plan, real, door } = inp, { at } = program(inp), bad = red(inp), done = inp.fix === "yes", look = door === "look", any = plan === "any", two = REAL[real], out = bad ? null : evening(inp, real);
      const s = { phase: "plan", a1: "", a2: "", gate: "", b1: "", b2: "", bad, out }, pick = (o, k) => o[k];
      // ---- on paper
      add([at.type], s, pick({ big: "The guest said on the phone: \"My guitar has a big plug.\" So that is what you wrote into your plan.", small: "You wrote into your plan: the guest's guitar has a small plug.", maybe: "You wrote into your plan: a guitar with a big plug, but maybe the guest can't come.", any: "You wrote into your plan: \"Don't ask about the guest.\"" }, plan),
        pick({ big: `The description of the server says: the price is a number. So that is what you wrote into the type ${c("Order")}.`, small: `You wrote into the type ${c("Order")}: the price comes as a string.`, maybe: `You wrote into the type ${c("Order")}: the price is a number, but maybe there is no order at all. Then ${c("null")} comes.`, any: `You wrote: an order is ${c("any")}. That means: it can be anything, so don't check it.` }, plan));
      s.phase = "one"; s.a1 = bad ? "bad" : any ? "" : "ok";
      const q1 = any ? { q: { e: "Your plan says \"don't ask\". What does Lou do with this place?", c: `${c("order")} is ${c("any")}. What does the compiler say about ${c("order.price + 5")}?` }, opts: [{ e: "Lou makes a red mark", c: "An error: it can't know the type" }, { e: "Lou skips it: no mark, no check", c: "Nothing at all" }, { e: "Lou phones the guest", c: "It asks the server first" }], a: 1, why: { e: "You asked Lou not to look, and Lou doesn't. No red mark doesn't mean that somebody has checked it.", c: `${c("any")} switches the checking off. No error doesn't mean that somebody has checked it.` } }
        : bad ? { q: { e: plan === "small" ? "A small plug, and the loudspeaker has a big socket. When does somebody notice that?" : "Maybe the guest won't come, and the plan has no answer to that. When does somebody notice it?", c: plan === "small" ? `The price is a string, but ${c("total")} promises a number. When do you hear about it?` : `The order may be ${c("null")}, and the code reads ${c("order.price")}. When do you hear about it?` }, opts: [{ e: "Now: it can be seen on paper", c: "Now, before the program runs" }, { e: "Tonight, in the middle of a song", c: "When the program runs" }, { e: "Never", c: "Never: JavaScript makes it fit" }], a: 0, why: { e: "You wrote it down, so Lou can compare it with the rest of the plan. That is what a check on paper is good at.", c: "It's in the type, so the compiler can compare it with the code. That is what a type check is good at." } } : null;
      const A1 = {
        big: ["It's afternoon, and nobody is on stage yet. Lou checks the plan: a big plug and a big socket, that fits.", `The program hasn't run yet. The compiler only reads the code: ${c("order.price")} is a number, and a number + 5 is a number.`],
        small: done ? ["A small plug and a big socket. But now the plan has an adapter in between, so Lou has no complaint.", `${c("Number(order.price)")} makes a number out of the string. So ${c("total")} really gives back a number, and the error is gone.`] : ["Lou compares on paper: a small plug, but the loudspeaker has a big socket. So there is a red mark.", `A string + 5 is a string, but ${c("total")} promises a number. The compiler says: Type 'string' is not assignable to type 'number'.`],
        maybe: done ? ["\"And if nobody comes?\" Now the plan has an answer: the band plays without a guitar. So Lou has no complaint.", `The code has an answer for ${c("null")} now. After that line the compiler knows that ${c("order")} is a real order: this is called <b>narrowing</b>.`] : ["\"And if nobody comes?\" asks Lou. The plan has no answer to that, so there is a red mark.", `If ${c("order")} is ${c("null")}, it has no price. The compiler says: 'order' is possibly 'null'.`],
        any: ["Lou skips this place, because you asked for it. There is no red mark, but nobody has checked anything.", `${c("any")} switches the checking off for everything that it touches. No error, and no protection.`] }[plan];
      add(plan === "maybe" && done ? [at.none, at.sum] : [at.sum], s, A1[0], A1[1], q1);
      s.phase = "two"; s.a2 = "ok";
      add([at.say], s, bad ? "Lou checks the rest of the plan as well. What comes out of the loudspeaker goes to the audience: that fits." : `What comes out of the loudspeaker goes to the audience. That fits${any ? "" : " too"}.`, `${c("total")} promises a number, and a number may be added to a text.${bad ? " Only one line has an error." : any ? " That fits." : " That fits too."}`);
      s.phase = "home";
      if (bad) {
        add([at.sum], s, "One red mark, but it's still afternoon, so nothing has gone wrong yet. The plan can still be repaired at the red place.", "One error, but the program hasn't run yet, so nobody has seen a wrong total. The code can still be repaired at this line.");
        return [true, null, null];
      }
      add(null, s, `There is no red mark, so the plan is ready and goes into a drawer. ${look ? "Nia takes a copy of it to the door, where the guest will come in." : "On stage, nobody will look at a piece of paper."}`,
        look ? `The compiler has nothing to complain about. Then all the types are removed, but ${c("isOrder")} stays: it's an ordinary function.` : `The compiler has nothing to complain about. Then all the types are removed: what runs in the browser is plain JavaScript, and it has never heard of ${c("Order")}.`);
      // ---- on stage
      s.phase = "stage";
      const know = any ? null : { q: { e: "Lou found no mistake. What do you know about tonight?", c: "The compiler found no error. What do you know about the answer of the server?" }, opts: [{ e: "The guest will bring what the plan says", c: "It will fit the type Order" }, { e: "The loudspeaker only takes the right plug", c: "TypeScript will check it when it arrives" }, { e: "Only that the plan fits together", c: "Nothing: only the code fits the type" }], a: 2, why: { e: "Lou has seen a piece of paper, not the guitar. If what you wrote isn't true, Lou can't know it.", c: "The compiler has seen your code, never the data. And at run time the types are gone." } };
      add([at.ask, at.data], s, `It's evening, and ${real === "none" ? "the guest doesn't come" : "the guest is here"}${look && real !== "none" ? ` with a ${two[0]}` : ""}. ${look ? "Nia stands at the door with her copy of the plan." : real === "none" ? "Nobody has noticed it yet." : `The guitar has a ${two[0]}, and nobody looks at it.`}`,
        `The server sends ${c(two[3])}. ${look ? any ? `This time there is a check before the code uses it: ${c("isOrder(data)")}.` : `In the code, ${c("data")} is ${c("unknown")}: without a check, the compiler wouldn't have allowed ${c("total(data)")}.` : `${c("res.json()")} hands it over as it is, and nothing compares it with ${c("Order")}.`}`, know);
      if (look) {
        const ok = out !== "refused", tests = [at.test, ...(plan === "maybe" && real !== "none" ? [at.test2] : [])]; s.gate = ok ? "ok" : "bad";
        const q = ok ? null : { q: { e: `The plan says: a big plug${plan === "maybe" ? ", or nobody" : ""}. ${real === "none" ? "But nobody is there" : "But this is a small plug"}. What does Nia do?`, c: `${c("isOrder")} asks whether the data has a price that is a number${plan === "maybe" ? `, or is ${c("null")}` : ""}. The data is ${c(two[3])}. What happens?` }, opts: [{ e: "Nothing: the plan has been checked", c: "The total is worked out all the same" }, { e: "She writes a new plan", c: "TypeScript repairs the data" }, { e: "She stops it, before the show begins", c: "The answer is false: total never runs" }], a: 2, why: { e: "The door is the only place where the plan meets the real thing. A mistake that is found here costs one sentence, not the whole show.", c: "This is an ordinary test on the real value, so it still works at run time. Wrong data is stopped where it comes in." } };
        if (q && plan === "small") { q.q.e = `The plan says: a small plug. ${real === "none" ? "But nobody is there" : "But this is a big plug"}. What does Nia do?`; q.q.c = `${c("isOrder")} asks whether the data has a price that is a string. The data is ${c(two[3])}. What happens?`; }
        add([at.if, ...tests, ok ? at.say : at.sorry], s, ok ? any ? "Nia looks at the plan, but it only says \"don't ask\". There is nothing to compare, so everything may pass." : real === "none" ? "Nobody has come, and the plan says that this can happen. So the show can begin." : "Nia compares: it's the plug that the plan says. So the guitar may go on stage." : real === "none" ? "Nia compares: the plan says that a guest comes, and nobody is here. So the band knows it before the show begins." : "Nia compares: this isn't the plug that the plan says. So the guitar stays off the stage.",
          ok ? any ? `${c("Order")} is ${c("any")}, so there is nothing to test, and ${c("isOrder")} always says yes.` : `${c("isOrder")} looks at the real value, and it is what the type says. From here on the compiler takes ${c("data")} as an ${c("Order")}.` : `${c("isOrder")} looks at the real value, and it isn't what the type says. So the code goes to the ${c("else")}, and ${c("total")} never runs.`, q);
      }
      if (out !== "refused") {
        s.b1 = out === "stop" || out === "wrong" ? "bad" : "ok";
        const q = out === "wrong" ? { q: { e: "The small plug has to go into the big socket. What happens?", c: `${c("order.price")} is the string ${c("\"10\"")}. What does ${c("order.price + 5")} give?` }, opts: [{ e: "It doesn't go in, and somebody notices", c: "An error: a string isn't a number" }, { e: "It goes in, but there is only noise", c: "\"105\": the 5 is written behind it" }, { e: "Lou comes and stops everything", c: "15: TypeScript makes it a number" }], a: 1, why: { e: "It is loose in there, but it goes in. Nothing stops it, and that is worse than a clear no.", c: "With a string, + means: write one behind the other. JavaScript does that without a word, and the type isn't there any more." } }
          : out === "stop" ? { q: { e: "The song begins with the guitar, and nobody is there. What happens?", c: `${c("order")} is ${c("null")}. What does ${c("order.price")} do?` }, opts: [{ e: "The band leaves the guitar out", c: "It gives an empty value" }, { e: "The show breaks off", c: "It throws a TypeError" }, { e: "Lou brings a second plan", c: "It gives 0" }], a: 1, why: { e: "The plan says what to do with a guitar. What to do without one isn't in it, so everybody stops.", c: `${c("null")} has no properties, so JavaScript can't go on. The program stops at this line.` } } : null;
        add(real === "none" ? [out === "stop" ? at.sum : at.none] : plan === "maybe" ? [at.none, at.sum] : [at.sum], s,
          pick({ right: real === "small" ? "The adapter is where the plan says, so the small plug works." : plan === "small" ? "A big plug after all. It fits without the adapter." : "A big plug in a big socket: that's how it should be.", wrong: "The small plug goes into the big socket, but it's loose in there. What comes out is only noise.", stop: "Everybody waits for the guitar, and then the band stops: the plan doesn't say how to go on without it.", without: "Nobody is there, but the plan says how to go on: the band plays without a guitar." }, out),
          pick({ right: real === "small" ? `${c("Number(\"10\")")} is 10, and 10 + 5 is 15.` : plan === "small" ? `${c("Number(10)")} is still 10, and 10 + 5 is 15.` : "10 + 5 is 15.", wrong: `${c("\"10\"")} is a string, so + writes the 5 behind it: ${c("\"105\"")}. For JavaScript that is quite normal, so there is no error.`, stop: `${c("null")} has no price. TypeError: Cannot read properties of null (reading 'price').`, without: `${c("order")} is ${c("null")}, so ${c("total")} gives back 0 before it touches ${c("order.price")}.` }, out), q);
      }
      s.b2 = out === "wrong" || out === "stop" ? "bad" : "ok";
      add(out === "stop" ? null : out === "refused" ? [at.sorry] : [at.say], s, pick({ right: "The audience hears the guitar, loud and clear.", wrong: "The audience hears nothing but noise, and nobody on stage knows why.", stop: "The audience sees a band that has stopped in the middle of a song.", without: "The audience hears a band without a guitar, and has a good evening.", refused: "The band tells the audience: \"No guitar tonight, sorry.\" Then the evening goes on." }, out),
        pick({ right: `The page says ${c("Total: 15")}.`, wrong: `The page says ${c("Total: 105")} instead of 15. Nobody has complained: not the compiler, and not JavaScript.`, stop: `The page doesn't say anything. The error names the line with ${c("order.price")}, but the mistake came in with the data.`, without: `The page says ${c("Total: 0")}.`, refused: `The page says ${c("Sorry, no price today")}, and the rest of it still works.` }, out));
      s.phase = "end";
      const E = look && !any ? out === "refused" ? ["No guitar, but no noise either. Whatever comes to this door is compared before it can do any harm.", "No total, but no wrong one either. Whatever the server sends is tested before the code uses it."]
          : ["Lou checked the plan, and Nia checked what was really at the door. With both, a wrong plug never gets as far as the stage.", `The compiler checked the code, and ${c("isOrder")} checked the data. With both, a value of the wrong type never gets as far as ${c("total")}.`]
        : any ? out === "right" ? ["A good evening, but only by luck: \"don't ask\" means that nobody compares anything.", `The right total, but only by luck: ${c("any")} means that nobody compares anything.`]
          : [`"Don't ask" didn't solve the problem, it only hid it from ${look ? "Lou and Nia" : "Lou"}.`, `${c("any")} didn't solve the problem, it only hid it from the compiler${look ? ", and from the check" : ""}.`]
        : pick({ right: real === "small" ? ["You wrote the truth, Lou found the weak place, and you repaired it. But if another plug comes, nobody will notice.", "The type was true, the compiler found the weak line, and you repaired it. But if the server sends something else, nothing will notice."] : ["A good evening, but only by luck: nobody looked at the plug.", "The right total, but only by luck: nobody looked at the data."],
          wrong: ["The plan has no mistake, but it isn't true. Lou can't know that, and nobody looked at the real plug.", "The code fits the type, but the type isn't true. The compiler can't know that, and nothing tested the real data."],
          stop: ["The plan has no mistake, but it doesn't say that this can happen. So Lou couldn't ask what the band does then.", `The code fits the type, but the type doesn't say that ${c("null")} can come. So the compiler couldn't ask for an answer to it.`],
          without: ["Nobody came, and it did no harm: in the afternoon Lou had asked what happens then.", "No order, and no crash: the compiler had asked for an answer to that before the program ran."] }, out);
      add(null, s, E[0], E[1]);
      return [false, PRINT[out], REALS.map(r => PRINT[evening(inp, r)])];
    },
    draw(s, { inp, code }) {
      const { plan, real, door, fix } = inp, i = +code, X = [36, 196, 304], A = 82, B = 224, before = ["plan", "one", "two", "home"].includes(s.phase), away = s.phase === "stage" || (s.phase === "home" && !s.bad), look = door === "look", out = s.out, N = [], E = [], M = [];
      const node = (k, x, y, pic, v, more) => N.push({ k, x, y, pic, pw: 44, v, ...more }), mark = (k, x, y, pic, v, sub, more) => N.push({ k, x, y, pic, pw: 30, lab: "right", v, sub, ...more }), line = (k, y, v, cls) => { N.push({ k: k + "l", x: 2, y, hide: true }, { k: k + "r", x: 338, y, hide: true }); E.push({ a: k + "l", b: k + "r", v, cls }); };
      line("p", 10, ["in the afternoon, on paper", "before the run: types"][i], before ? "on" : ""); line("s", 152, ["in the evening, on stage", "at run time: values"][i], before ? "" : "on");
      const amp = ["loudspeaker", "+ 5"][i], extra = fix === "yes" ? plan === "small" ? ["+ adapter", "Number(…)"][i] : ["or no guitar", "or 0"][i] : "", dim = away ? "dim" : "", late = before ? "dim" : "";
      node("a0", X[0], A, code ? "file" : "paper", ["your plan", "Order"][i], { tap: "plan", cls: dim, lbl: code ? `The type says: ${TYPE[plan]}. Press for the next one` : `Your plan says: ${PLAN[plan][0]}. Press to write something else` });
      node("a1", X[1], A, code ? "gear" : "megaphone", amp, { sub: extra || ["big socket", "gives a number"][i], cls: dim || s.a1, ...(s.a1 === "bad" ? { tap: "fix", lbl: code ? "The error. Press to repair the code" : "The red place. Press to repair the plan" } : {}) });
      node("a2", X[2], A, code ? "browser" : "people", ["audience", "page"][i], { cls: dim || s.a2 });
      E.push({ a: "a0", b: "a1", v: PLAN[plan][i], cls: dim || (s.phase === "one" ? "on" : "") }, { a: "a1", b: "a2", v: ["sound", "number"][i], cls: dim || (s.phase === "two" ? "on" : "") });
      if (before) mark("lou", { plan: 36, one: 88, two: 222, home: 156 }[s.phase], 38, "magnifier", ["Lou", "compiler"][i], { plan: ["checks it next", "reads it next"][i], one: s.a1 ? "checks" : ["skips it", "skips it"][i], two: "checks", home: s.bad ? ["1 red mark", "1 error"][i] : ["no red mark", "no error"][i] }[s.phase]);
      node("b0", X[0], B, code ? "server" : "person", !before && real === "none" && !code ? "nobody" : ["guest", "server"][i], { tap: "real", cls: !before && real === "none" && !code ? "dim" : "", sub: before ? ["not here yet", "not asked yet"][i] : "", lbl: code ? `The server sends ${REAL[real][3]}. Press for something else` : `Tonight: ${REAL[real][2]}. Press for somebody else` });
      node("b1", X[1], B, code ? "gear" : "megaphone", amp, { cls: late || s.b1 || (out === "refused" && s.gate ? "dim" : ""), sub: before || !extra || (plan === "maybe" && !code) ? "" : extra });
      node("b2", X[2], B, code ? "browser" : "people", ["audience", "page"][i], { cls: late || s.b2, sub: s.b2 ? code ? out === "refused" ? "Sorry, …" : PRINT[out] : HEAR[out] : "" });
      mark("door", 88, 180, code ? "shield" : "door", ["door", "check"][i], look ? ["Nia compares", "isOrder(data)"][i] : ["nobody looks", "none"][i], { tap: "door", cls: s.gate, lbl: look ? code ? "The data is checked. Press to switch that off" : "Nia compares at the door. Press, and nobody looks" : code ? "The data isn't checked. Press to check it" : "Nobody looks at the door. Press, and Nia compares" });
      E.push({ a: "b0", b: "b1", cls: late }, { a: "b1", b: "b2", cls: late });
      if (!before && (code || real !== "none")) M.push({ k: "m1", a: "b0", b: "b1", v: REAL[real][i], stop: s.gate === "bad" ? .5 : .55, cls: s.gate === "bad" || s.b1 === "bad" ? "bad" : "" });
      if (s.b1 && out !== "stop") M.push({ k: "m2", a: "b1", b: "b2", v: { right: ["music", "15"], wrong: ["noise", "\"105\""], without: ["music", "0"] }[out][i], stop: .6, cls: out === "wrong" ? "bad" : "" });
      const rows = REALS.map(r => { const o = s.bad ? null : evening(inp, r); return { k: r, cls: o === "wrong" || o === "stop" ? "bad" : o ? "ok" : "", cells: [code ? r === "none" ? "null" : `price: ${REAL[r][1]}` : REAL[r][2], o ? code ? PRINT[o] : { right: "The guitar sounds right", wrong: "Only noise", without: "Music without a guitar", refused: "\"No guitar tonight, sorry\"", stop: "The show breaks off" }[o] : code ? "nothing yet" : "Repair the red place first"] }; });
      return [
        { t: "graph", k: "both", w: 340, h: 284, mw: 520, can: code ? "Press the type, the server or the check" : "Press your plan, the guest or the door", alt: code ? "The code with its types above, the same code with real values below" : "The plan on paper above, the stage below", nodes: N, edges: E, msgs: M },
        { t: "table", k: "all", more: true, cap: code ? "This program, for everything the server may send" : "This plan, for everybody who may come", cols: code ? ["The server sends", "The page says"] : ["Tonight", "What happens"], rows },
        ...(code && !s.bad ? [{ t: "lines", k: "js", more: true, cap: "What runs: the same code without the types", items: bare(program(inp).src) }] : []),
      ];
    },
    tap(k, s, inp) {
      const next = (L, v) => L[(L.indexOf(v) + 1) % L.length];
      if (k === "plan") { inp.plan = next(PLANS, inp.plan); inp.fix = "no"; } else if (k === "real") inp.real = next(REALS, inp.real); else if (k === "door") inp.door = inp.door === "look" ? "open" : "look"; else inp.fix = "yes";
      return { inp };
    },
    goals: [
      { n: { e: "The small plug still comes, but Lou finds the problem in the afternoon, on paper", c: "The server still sends \"10\", but the compiler finds the problem before the run" }, hint: { e: "Lou only knows what you wrote. Is your plan true?", c: "The compiler only knows what you wrote. Is the type true?" }, how: { e: "The plan says \"small plug\" now, which is true. So Lou can see on paper that it doesn't fit the big socket, and makes a red mark.", c: "The type says that the price is a string, which is true. A string + 5 is no number, so the compiler reports an error." }, ok: x => x.end && x.result[0] && x.inp.plan === "small" && x.inp.real === "small", by: { inp: { plan: "small", fix: "no", real: "small", door: "open" } } },
      { n: { e: "The guest with the small plug comes, and it sounds right", c: "The server sends \"10\", and the page says Total: 15" }, hint: { e: "First write what is true. Then look at the place that Lou marks red.", c: "First write the true type. Then look at the line with the error." }, how: { e: "The plan says \"small plug\", so Lou marks the place where it doesn't fit. The repair puts an adapter there, and the guitar sounds right.", c: "The type says string, so the compiler marks the sum. The repair is Number(order.price): it makes a number out of \"10\", and 10 + 5 is 15." }, ok: x => x.end && x.inp.real === "small" && x.result[1] === PRINT.right, by: { inp: { plan: "small", fix: "yes", real: "small", door: "open" } } },
      { n: { e: "The small plug sounds right, and nothing goes wrong if somebody else comes instead", c: "\"10\" gives Total: 15, and no other answer leads to a wrong total or a crash" }, hint: { e: "A true and repaired plan is good for this guest. Who notices if another one comes?", c: "The true type and the repair are good for \"10\". What notices if something else comes?" }, how: { e: "The plan is true and repaired, so the small plug sounds right. And Nia compares at the door, so any other plug never gets to the stage.", c: "The type is true, Number() repairs the sum, and isOrder tests the real data. So anything that isn't a string price is refused." }, ok: x => x.end && x.inp.real === "small" && x.result[1] === PRINT.right && x.result[2].every(p => p !== PRINT.wrong && p !== PRINT.stop), by: { inp: { plan: "small", fix: "yes", real: "small", door: "look" } } },
    ],
    think: ["Ask for every value: <b>does it come from my own code, or from outside?</b> Types protect the first kind. The second kind needs a check when it arrives.", "Write types that tell the truth. If something can be missing, say so: then the compiler shows you every line that forgets it.", `${c("any")} doesn't solve a problem, it hides it. Take ${c("unknown")}: then you have to look before you use it.`, `${c("as Order")} is not a check. It's a promise from you, and the compiler believes it.`],
    life: ["The paper with a delivery says \"6 chairs\". You still count them before the van drives away.", "A timetable can be free of mistakes, and the bus is late all the same.", "You typed your name when you booked the flight. At the gate, somebody still looks at your passport."],
    map: [["What you write into your plan", `The type: ${c("type Order = …")}`], ["Lou checks the plan in the afternoon", `The compiler (${c("tsc")}) checks the code before it runs`], ["A red mark", "A compile error"], ["The plan goes into a drawer", "The types are removed (type erasure)"], ["What the guest really brings", `The data: ${c("await res.json()")}`], ["Nia compares at the door", `A check at run time: ${c("isOrder(data)")}, or a library such as zod`], ["\"Don't ask\"", c("any")], ["An adapter, a second way to go on", `${c("Number(…)")}, and an ${c("if")} for the missing order (narrowing)`]],
    limit: `A real compiler checks every line, not two places, and how strict it is depends on its settings: without ${c("strictNullChecks")} it doesn't notice that an order may be ${c("null")}. Here the evening only begins when nothing is red. In real life, many tools take out the types and run the code in spite of an error. And ${c("isOrder")} looks only at the kind of value: where a number is expected, a price of -3 would pass. The price of 10 and the 5 for delivery are invented.`,
    // the same evening once more in Python, written from the rules of JavaScript
    pre: `import json
SAYS = {"big": ["number"], "small": ["string"], "maybe": ["number", "null"], "any": None}
def kind(order): return "null" if order is None else "string" if isinstance(order["price"], str) else "number"
def errors(plan, fix): return [] if SAYS[plan] is None or fix == "yes" else [k for k in SAYS[plan] if k != "number"]
def plus(a, b): return a + str(b) if isinstance(a, str) else a + b   # JavaScript's +
def total(order, plan, fix):
    if fix == "yes" and plan == "maybe" and order is None: return 0
    price = order["price"]
    return plus(int(price) if fix == "yes" and plan == "small" else price, 5)
def page(answer, plan, fix, door):
    order = json.loads(answer)
    if door == "look" and SAYS[plan] is not None and kind(order) not in SAYS[plan]: return "Sorry, no price today"
    try: return "Total: " + str(total(order, plan, fix))
    except TypeError: return "TypeError"
SENDS = {"big": '{"price": 10}', "small": '{"price": "10"}', "none": "null"}
def all_of_it(plan, fix, door, real):
    if errors(plan, fix): return [True, None, None]
    return [False, page(SENDS[real], plan, fix, door), [page(SENDS[r], plan, fix, door) for r in ["big", "small", "none"]]]`,
    py: ({ plan, fix, door, real }) => `all_of_it("${plan}", "${fix}", "${door}", "${real}")`,
  });
})();
// ==== web.rest ====
// REST: the method is a promise that others act on. A robot that can't read the labels presses buttons early, or once more, only because of their stickers.
(() => {
  const C = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + ", and " + L[L.length - 1], opt = (...L) => L.map(([e, c]) => ({ e, c }));
  const ST = { GET: "Only shows", PUT: "Sets it", POST: "Adds one" }, NEXT = { GET: "POST", POST: "PUT", PUT: "GET" }, METHODS = Object.keys(ST).map(m => [m, { e: ST[m], c: m }]);
  const B = [{ k: "eggs", p: "/eggs", pic: "egg", e: "Count eggs", n: "Eggs" }, { k: "grain", p: "/scoops", pic: "bowl", e: "Give grain", n: "Grain" }, { k: "door", p: "/door", pic: "door", e: "Shut the door", n: "Door" }];
  const EGGS = 4, CLICK = "20:00", scoops = n => n + (n === 1 ? " scoop" : " scoops"), says = (i, v) => i === 0 ? v + " eggs" : i === 1 ? scoops(v) : v, raw = v => v === null ? "None" : typeof v === "string" ? `"${v}"` : String(v);
  const GET = C("GET"), PUT = C("PUT"), POST = C("POST"), READY = C("ready");
  const wrong = ({ eggs, grain, door, lost }) => door === "GET" || grain === "GET" || grain === "PUT" && lost === "answer" || grain === "POST" && lost === "request" || door === "POST" && lost === "request" || eggs === "POST" && lost !== "none";
  // what is wrong at night: [everyday, code], and what to do about the first of these
  const faults = (s, M) => [
    s.hens === "outside" && ["the hens stand outside a shut door", `${C("/door")} was called at 9:00, long before the click`, `"Only shows" isn't true for a button that shuts the door, but the robot believed it.`, `${C("/door")} changes something, so ${GET} was a false promise.`],
    s.door === "open" && ["the door is still open", `${C("/door")} was never called`, `"Adds one" kept the robot from pressing again, but shutting a door twice does no harm. So this sticker promised too little.`, `${POST} kept the browser from sending it again, but shutting a door twice does no harm. So this method promised too little.`],
    M[1] === "GET" && ["2 scoops fell by day and none tonight", `${C("/scoops")} was called twice before the click, but not for the click itself`, `"Only shows" isn't true for the grain, but the robot believed it.`, `${C("/scoops")} changes something, so ${GET} was a false promise.`],
    M[1] === "PUT" && s.scoops > 1 && ["2 scoops fell instead of 1", `${C("/scoops")} was called twice for one click`, `"Sets it" isn't true for the grain, because each press adds a scoop.`, `Calling ${C("/scoops")} twice isn't the same as once, so ${PUT} was a false promise.`],
    s.scoops === 0 && ["the hens got no grain", `${C("/scoops")} was never called`, `"Adds one" is true, but then nobody repeats a lost press: with a number on each wish, the hen house could tell a repeat from a new one.`, `${POST} is right, but then nobody repeats a lost request: with an <b>idempotency key</b>, the server could tell a repeat from a new one.`],
    s.told[0] === null && ["you don't know how many eggs there are", `${C(`click("/eggs")`)} returned None`, `"Adds one" kept the robot from asking again, but counting twice does no harm. So this sticker promised too little.`, `${POST} kept the browser from asking again, but reading twice does no harm. So this method promised too little.`],
  ].filter(Boolean);

  PLAY({
    id: "web.rest",
    name: { e: "What does a robot press when it can't read?", c: "The HTTP method is a promise that others act on" },
    aim: { e: "See why a robot may press some buttons again, and others only once.", c: "See what GET, PUT and POST promise, and who acts on these promises." },
    story: { e: "You look after hens from far away, with three buttons. A robot helps you. It can't read, but it knows the three stickers.", c: "An API with three paths, and a browser that never read its docs. It only knows what the methods promise." },
    link: { e: "The buttons are addresses, the stickers are methods. \"Only shows\" is GET, \"Sets it\" is PUT, \"Adds one\" is POST. The robot is a browser: it may repeat a GET, as looking is safe.", c: "The address names the thing, the method says what to do. GET changes nothing, PUT may be repeated, and with POST every request counts." },
    task: { e: "Find out which buttons the robot presses by itself, and which ones it presses again.", c: "Find out which requests are sent ahead of time, and which ones are sent again." },
    press: { e: "Press a sticker to swap it for the next one: Only shows, Adds one, Sets it.", c: "Press a method to change it to the next one: GET, POST, PUT." },
    watch: { e: "Which buttons the robot presses before you do, and which ones it presses once more.", c: "Which requests are sent before anybody clicks, and which ones are sent once more." },
    got: { e: "The robot never read a label, it trusted the stickers. A sticker that promises too much does harm. One that promises too little means that nobody helps when something gets lost.", c: "Browsers and caches never read your docs, they act on the method. One that promises too much does harm. With one that promises too little, no program should repeat a lost request by itself." },
    quiz: { q: { e: "You put the sticker \"Only shows\" on the button of the school bell. When will the bell ring?", c: "A site deletes a photo with GET /photos/7/delete. What can happen?" },
      opts: opt(["Only when somebody really wants it to ring", "Only a click of the owner deletes the photo"], ["Whenever somebody just wants to look", "A program that opens links early deletes it"], ["Never, because the sticker prevents it", "Nothing, because a GET can't delete a photo"]), a: 1,
      why: { e: "A sticker prevents nothing. It only tells the others what they may do, and they believe it.", c: "The method prevents nothing, it's only a promise. Search engines, link previews and browsers open GET links by themselves, because a GET should change nothing." } },
    start: { eggs: "GET", grain: "POST", door: "PUT", lost: "answer" },
    turn: { inp: { eggs: "GET", grain: "PUT", door: "GET", lost: "answer" }, e: "Two of the stickers aren't true now: the one for the grain, and the one for the door. What does the robot do?", c: "Two methods don't fit now: PUT for /scoops and GET for /door. What does the browser do?" },
    inputs: [
      ...B.map(b => ({ k: b.k, n: { e: `Sticker on "${b.e}"`, c: `Method for ${b.p}` }, t: "pick", opts: METHODS })),
      { k: "lost", n: { e: "In the evening, the radio link loses", c: "The network loses" }, t: "pick", opts: [["answer", { e: "The first answer", c: "the first answer" }], ["request", { e: "The first press", c: "the first request" }], ["none", { e: "Nothing", c: "nothing" }]] },
    ],
    tries: [
      { n: { e: "\"Only shows\" on everything", c: "GET for everything" }, inp: { eggs: "GET", grain: "GET", door: "GET", lost: "answer" } },
      { n: { e: "\"Adds one\" on everything", c: "POST for everything" }, inp: { eggs: "POST", grain: "POST", door: "POST", lost: "answer" } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)]; return { eggs: p(["GET", "GET", "PUT", "POST"]), grain: p(["GET", "PUT", "POST"]), door: p(["GET", "PUT", "POST"]), lost: p(["answer", "answer", "request", "request", "none"]) }; },
    hint: { e: "Press a sticker in the picture to swap it. On the last step, you see at once how the night ends then.", c: "Press a method in the picture to change it. On the last step, you see at once how it ends then." },
    code: inp => `farm = {"/eggs": ${EGGS}, "/scoops": 0, "/door": "open"}
API = {"/eggs": "${inp.eggs}", "/scoops": "${inp.grain}", "/door": "${inp.door}"}
SAFE = {"GET"}
IDEMPOTENT = {"GET", "PUT", "DELETE"}
ready = {}           # answers fetched ahead of time

def handle(path):    # the server: what really happens
    if path == "/scoops":
        farm[path] += 1
    if path == "/door":
        farm[path] = "shut"
    return farm[path]

def prepare():       # the browser, before anybody clicks
    for path, method in API.items():
        if method in SAFE:
            ready[path] = handle(path)

def click(path):     # the browser, when the user clicks
    if path in ready:
        return ready[path]
    answer = send(path)      # handle(), if nothing gets lost
    if answer is None and API[path] in IDEMPOTENT:
        answer = send(path)  # once more
    return answer`,
    run(inp, add) {
      const M = B.map(b => inp[b.k]), early = [0, 1, 2].filter(i => M[i] === "GET"), s = { t: "8:00", who: "", at: [], eggs: EGGS, scoops: 0, door: "open", hens: "outside", notes: [null, null, null], told: ["?", "?", "?"], msgs: [], log: [], n: 1, use: "", bad: 0, end: false };
      const LINES = [[], [8, 9], [10, 11]], HANDLE = ["", `adds a scoop`, `shuts the door`];
      const now = (t, who, at) => { s.t = t; s.who = who; s.at = at; s.msgs = []; s.use = ""; };
      const reach = (i, who, again) => {   // one press that arrives: what really happens in the hen house
        if (i === 1) s.scoops++; if (i === 2) s.door = "shut";
        s.log.push({ k: s.n++, t: s.t, who, i }); s.msgs.push({ k: "p" + s.n, a: "b" + i, b: "t" + i, v: { e: again ? "again" : "press", c: M[i] } });
        return i === 0 ? s.eggs : i === 1 ? s.scoops : s.door;
      };
      add(null, s, "It's morning, and the hens are outside. The robot can't read what a button is for, so it looks at the stickers and believes them.", `The browser never read your docs, so it can't know what a path does. It looks at the method, and believes what that promises.`);

      // by day: the robot presses whatever "only shows"
      if (!early.length) { now("9:00", "robot", []); s.use = "ahead"; add([15, 16], s, `No sticker says "Only shows", so the robot touches nothing. That's safe, but no answer will be ready when you want one.`, `No method is in ${C("SAFE")}, so ${C("prepare()")} sends nothing. That can't do harm, but no answer will be ready either.`); }
      let first = true;
      for (const i of early) {
        const q = i && first ? { q: { e: `Nobody has pressed "${B[i].e}" yet. Its sticker says "Only shows". What does the robot do?`, c: `Nobody has clicked yet. What does prepare() do with GET ${B[i].p}?` }, opts: opt(["Nothing, because of what the label says", "Nothing, because of what the path says"], ["It presses the button", "It sends the request"], ["It asks you first", "It waits for a click"]), a: 1,
          why: { e: `It can't read "${B[i].e}". And "Only shows" means: a press changes nothing, so anybody may press at any time.`, c: `The loop looks at the method and never at the path. ${GET} is in SAFE, so it may be sent at any time.` } } : null;
        if (i) first = false;
        now("9:00", "robot", [i]); s.use = "ahead"; s.notes[i] = reach(i, "robot"); if (i === 2) s.early = true;
        add([15, 16, 17, ...LINES[i], 12], s, i === 0 ? `"Only shows" means that a press changes nothing. So the robot presses "Count eggs" now, and notes the answer to save you time later.`
          : `This sticker says "Only shows"${early[0] === i ? ", so the robot presses, to have the answer ready for you" : " too, so the robot presses here as well"}. ${i === 1 ? "A scoop of grain falls, though nobody wanted any yet." : "The door shuts, and the hens can't get back in."}`,
          i === 0 ? `${GET} is <b>safe</b>: it promises to change nothing. So ${C("prepare()")} may send it before anybody clicks, and it keeps the answer in ${READY}.` : `${GET} promises to change nothing, so ${C("prepare()")} sends it. But ${C("handle")} does what its code says, and that ${HANDLE[i]}.`, q);
      }
      if (early.length) {
        now("14:00", "robot", early); s.use = "ahead"; const was = s.scoops; for (const i of early) s.notes[i] = reach(i, "robot");
        const it = ["", "the same button", "the same two buttons", "all three buttons"][early.length];
        add([15, 16, 17], s, s.scoops > was ? `The robot presses ${it} again, because its notes should be fresh. Another scoop falls: that makes 2, and you haven't touched anything yet.` : `The robot presses ${it} again, because its notes should be fresh. ${M[2] === "GET" ? "The door is shut already, so nothing new happens now." : "Counting changes nothing, so it may do that all day long."}`,
          s.scoops > was ? `${C("prepare()")} runs again, because kept answers get old. ${C(`farm["/scoops"]`)} is 2 now, and nobody has clicked yet.` : `${C("prepare()")} runs again, because kept answers get old. ${M[2] === "GET" ? "The door is shut already, so nothing changes this time." : `Reading changes nothing, so a true ${GET} may be sent all day long.`}`);
      }

      // in the evening: you press each button once
      now(CLICK, "you", []); const out = s.door === "shut", bad = inp.lost !== "none"; if (!out) s.hens = "inside";
      add(null, s, `It's getting dark, ${out ? "and the hens can't get in. You don't know that, so you" : "so the hens go in by themselves. Now you"} press each button once${bad ? ", but the radio link is bad tonight" : ""}.`, `Now the user clicks each path once. ${bad ? `The network is bad: whenever a path is called, the first ${inp.lost} gets lost.` : "The network is good and loses nothing."}`);
      let askReady = true, askPut = true, askPost = true, lost = 0;
      B.forEach((b, i) => {
        const m = M[i], st = ST[m];
        if (m === "GET") {
          const q = i && askReady ? { q: { e: `Now you press "${b.e}" yourself. How many presses reach the hen house?`, c: `The user clicks GET ${b.p}. How often does handle() run for this click?` }, opts: opt(["None", "Not at all"], ["One", "Once"], ["Two", "Twice"]), a: 0, why: { e: "The robot has a note for this button. If a press only shows something, the note is just as good.", c: `${C(b.p)} is in ready, so click() returns that. The answer to a GET may come from a cache.` } } : null;
          if (i) askReady = false;
          now(CLICK, "you", [i]); s.told[i] = s.notes[i]; s.use = "ahead"; s.msgs = [{ k: "p" + s.n++, a: "robot", b: "you", v: { e: says(i, s.notes[i]), c: raw(s.notes[i]) } }];
          return add([20, 21], s, i === 0 ? `You press, and the robot shows you its note at once: ${EGGS} eggs. That's the reward for a true "Only shows": you don't have to wait.` : `You press, but the robot has a note for this button and just shows it. ${i === 1 ? "Nothing is sent, so no grain falls tonight." : "\"Shut\" sounds good, but the note doesn't say where the hens are."}`,
            i === 0 ? `${C("/eggs")} is in ${READY}, so ${C("click")} returns ${EGGS} and sends nothing. That's the reward for a true ${GET}: no waiting.` : `${C(b.p)} is in ${READY}, so ${C("click")} returns the kept answer and sends nothing. ${i === 1 ? "The user wanted a scoop now, and doesn't get one." : "It looks right, but the door was shut hours too early."}`, q);
        }
        now(CLICK, "you", [i]);
        if (inp.lost === "none") {
          s.told[i] = reach(i, "you");
          return add([20, 22, ...LINES[i], 12, 25], s, i === 0 ? `The robot has no note, because the sticker didn't say "Only shows". So you wait until the hen house has counted: ${EGGS} eggs.` : `The press arrives, ${i === 1 ? "one scoop falls" : "the door shuts behind the hens"}, and the answer comes back. Nothing got lost, so nobody had to think about a second press.`,
            i === 0 ? `${C("/eggs")} isn't in ${READY}, because ${C(m)} doesn't promise to be safe. So the user has to wait for the answer.` : `The request arrives, ${C("handle")} ${i === 1 ? "adds a scoop" : "shuts the door"}, and the answer comes back. Nothing got lost, so nothing has to be sent again.`);
        }
        const again = m === "PUT", q = (again ? askPut : askPost) ? { q: { e: `No answer comes. The sticker says "${st}". What does the robot do?`, c: `answer is None, and the method is ${m}. What does click() do?` }, opts: opt(["It presses once more", "It sends the request once more"], ["It leaves the rest to you", "It returns None"], ["It checks first what happened", "It checks first what happened"]), a: again ? 0 : 1,
          why: again ? { e: "\"Sets it\" promises that twice is the same as once. So a second press looks safe.", c: `${PUT} is in IDEMPOTENT: it promises that twice has the same effect as once. So a second request looks safe.` } : { e: "\"Adds one\" means that every press counts. Perhaps the first one did arrive, and then a second would be one too many.", c: `${POST} isn't in IDEMPOTENT. Perhaps the first one did arrive, and then a second would do it all twice.` } } : null;
        if (again) askPut = false; else askPost = false;
        if (inp.lost === "request") {
          s.msgs = [{ k: "p" + s.n++, a: "b" + i, b: "t" + i, stop: .5, cls: "bad", v: { e: "press lost", c: "request lost" } }]; s.told[i] = null;
          add([20, 22], s, lost++ ? `This press gets lost as well. The hen house never hears of it, and no answer comes.` : `You press, but the press gets lost on the way. The hen house never hears of it, so no answer comes.`, `${lost > 1 ? "This request gets lost as well" : "The request gets lost on the way"}, so ${C("handle")} never runs. All the browser can see is that no answer comes.`);
        } else {
          reach(i, "you"); s.told[i] = "?";
          add([20, 22, ...LINES[i]], s, `You press, and the press arrives. ${i === 0 ? `The hen house counts ${EGGS} eggs and sends the answer.` : i === 1 ? "One scoop falls, and the hen house sends the answer." : "The door shuts behind the hens, and the hen house sends the answer."}`, `The request arrives, and ${C("handle")} ${i === 0 ? "reads the number of eggs" : i === 1 ? "adds a scoop" : "shuts the door"}. Now the answer is on its way back.`);
          now(CLICK, "you", [i]); s.msgs = [{ k: "p" + s.n++, a: "t" + i, b: "b" + i, stop: .5, cls: "bad", v: "answer lost" }]; s.told[i] = null;
          add([12], s, lost++ ? "The answer gets lost again. Has the press arrived or not? From here, nobody can tell." : "But the answer gets lost on the way. To you and the robot, that looks just as if the press had never arrived.", lost > 1 ? "The answer gets lost again. Did the request arrive? The browser can't tell." : "But the answer gets lost. To the browser, that looks just as if the request had never arrived.");
        }
        now(CLICK, "robot", [i]); s.use = "again"; const A = inp.lost === "answer";
        if (again) {
          s.told[i] = reach(i, "robot", true);
          return add([23, 24, ...LINES[i], 12, 25], s, `"Sets it" means that twice is the same as once, so the robot presses once more. ${i === 0 ? `Now the answer comes: ${EGGS} eggs. ${A ? "Counting twice did no harm." : ""}`.trim() : i === 1 ? A ? "But this button adds a scoop each time, and now there are 2." : "This time it arrives, and one scoop falls." : A ? "That's true for a door: it's shut already, and it stays shut." : "This time it arrives, and the door shuts behind the hens."}`,
            `${PUT} promises to be <b>idempotent</b>: twice has the same effect as once. So it's sent once more, and ${i === 0 ? "now the answer comes." : i === 1 ? A ? `${C("handle")} adds a second scoop.` : `this time ${C("handle")} adds a scoop.` : A ? "a shut door stays shut." : `this time ${C("handle")} shuts the door.`}`, q);
        }
        add([23, 25], s, `"Adds one" means that every press counts, so the robot doesn't press again. ${i === 0 ? "You still don't know how many eggs there are, though counting twice would do no harm." : i === 1 ? A ? "Good that it doesn't: one scoop has fallen already, though nobody here knows." : "No grain has fallen, but nobody here can know that." : A ? "The door is shut, but nobody here can know that." : "So the door stays open, though a second press would do no harm."}`,
          `${POST} promises nothing, so the browser shouldn't send it again by itself. ${C("click")} returns ${C("None")}, and ${i === 0 ? "the user still doesn't know the number." : i === 1 ? A ? "that's good: one scoop has fallen already." : "nobody knows that no grain has fallen." : A ? "nobody knows that the door is shut." : "the door stays open."}`, q);
      });

      // at night the fox comes
      now("23:00", "", []); s.end = true; const F = faults(s, M); s.bad = F.length;
      const good = "The fox finds the door shut and the hens inside, and exactly one scoop fell.", fine = `In the end, ${C("/door")} is shut in time, and ${C("/scoops")} was called exactly once.`;
      if (F.length) add(null, s, `${s.hens === "inside" && s.door === "shut" ? "The fox finds the door shut and the hens inside, but" : "At night the fox comes:"} ${and(F.map(f => f[0]))}. ${F[0][2]}`, `In the end, ${and(F.map(f => f[1]))}. ${F[0][3]}`);
      else if (M[1] === "PUT") add(null, s, `${good} That was luck: "Sets it" isn't true for the grain, and with a lost answer you would get 2 scoops.`, `${fine} That was luck: ${C("/scoops")} isn't idempotent, so with a lost answer ${PUT} would add 2 scoops.`);
      else if (M[2] === "POST") add(null, s, `${good} But "Adds one" is too careful for the door: ${inp.lost === "answer" ? "nobody could tell you that it's shut" : "if the press had got lost, nobody would have pressed again"}.`, `${fine} But ${POST} is too careful for the door: ${inp.lost === "answer" ? `${C("click")} returned None, so nobody knows that it's shut` : "a lost request would never be sent again"}.`);
      else if (M[0] !== "GET") add(null, s, `${good} You only had to wait for the eggs: with "Only shows", the robot could have counted them before.`, `${fine} The user only had to wait for the eggs: a ${GET} could have been fetched ahead of time.`);
      else if (inp.lost === "answer") add(null, s, `${good} All three stickers are true. Only the answer for the grain is missing: the robot didn't press again, because each press adds a scoop.`, `${C("/door")} is shut in time and ${C("/scoops")} was called once: each method promises what its path can keep. Only the answer to the ${POST} is missing. With an <b>idempotency key</b>, it would be safe to send it again.`);
      else add(null, s, `${good} All three stickers are true, so the robot helps where it can and leaves the rest to you.`, `${fine} Each method promises just what its path can keep, so the browser helps where it can and does no harm.`);
      return [{ "/eggs": s.eggs, "/scoops": s.scoops, "/door": s.door }, s.told.slice()];
    },
    draw(s, { inp, code }) {
      const Y = [104, 186, 268], v = x => x && typeof x === "object" ? (code ? x.c : x.e) : x, notes = [0, 1, 2].filter(i => s.notes[i] !== null).map(i => code ? raw(s.notes[i]) : i ? String(s.notes[i]) : says(0, s.notes[i]));
      const nodes = [{ k: "you", x: 50, y: 24, pw: 40, pic: "person", v: code ? "user" : "You", cls: s.who === "you" ? "on" : "" },
        { k: "robot", x: 150, y: 24, pw: 40, pic: code ? "browser" : "robot", lab: "right", v: code ? "browser" : "Robot", sub: code ? `ready: ${notes.length ? notes.join(", ") : "{}"}` : notes.length ? `notes: ${notes.join(", ")}` : "no notes", cls: s.who === "robot" ? "on" : "" },
        { k: "sky", x: 334, y: 22, pw: 34, pic: s.t === CLICK || s.end ? "moon" : "sun", v: s.t }];
      const edges = [];
      B.forEach((b, i) => {
        const m = inp[b.k], on = s.at.includes(i), real = i === 0 ? code ? String(s.eggs) : says(0, s.eggs) : i === 1 ? code ? String(s.scoops) : scoops(s.scoops) : code ? raw(s.door) : `door ${s.door}`;
        const bad = i === 1 ? m === "GET" && s.scoops > 0 || s.scoops > 1 || s.end && s.scoops !== 1 : i === 2 ? s.door === "shut" && s.hens === "outside" || s.end && s.door === "open" : false, ok = s.end && !bad && (i > 0 || s.told[0] !== null);
        nodes.push({ k: "s" + i, x: 50, y: Y[i], box: true, bw: 88, v: code ? m : ST[m], tap: b.k, lbl: code ? `Method ${m} for ${b.p}. Press for the next one` : `Sticker "${ST[m]}" on the button "${b.e}". Press for the next one`, cls: on && s.who === "robot" ? "on" : "" },
          { k: "b" + i, x: 150, y: Y[i], pw: 44, pic: b.pic, v: code ? b.p : b.e, cls: on ? "on" : "" },
          { k: "t" + i, x: 312, y: Y[i], pw: 44, pic: b.pic, v: real, sub: code ? `farm["${b.p}"]` : i === 2 ? `hens ${s.hens}` : undefined, cls: bad ? "bad" : ok ? "ok" : on && s.msgs.some(q => q.b === "t" + i && !q.stop) ? "on" : "" });
        edges.push({ a: "s" + i, b: "b" + i, k: "x" + i }, { a: "b" + i, b: "t" + i, k: "w" + i, cls: "dim" });
      });
      if (s.end && !code) nodes.push({ k: "fox", x: 232, y: Y[2], pw: 40, pic: "fox", v: "fox" });
      const T = METHODS.map(([m]) => m), used = s.at.length ? inp[B[s.at[0]].k] : "";
      return [
        { t: "graph", h: 322, mw: 480, cap: code ? "The paths on the left, the server on the right" : "Your buttons on the left, the hen house on the right", can: code ? "Press a method to change it" : "Press a sticker to swap it", alt: code ? "Three paths, the browser and the values on the server" : "Three buttons with stickers, the robot, and the hen house", nodes, edges, msgs: s.msgs.map(q => ({ ...q, v: v(q.v) })) },
        { t: "vars", k: "told", cap: code ? "answers the user got" : "Answers you got", items: B.map((b, i) => [code ? b.p : b.n, s.told[i] === "?" ? "?" : s.told[i] === null ? code ? "None" : "none" : code ? raw(s.told[i]) : i === 2 ? s.told[i] : String(s.told[i])]) },
        { t: "table", k: "rules", more: true, cap: code ? "What each method promises" : "What the robot may do by itself", cols: code ? ["method", "safe", "idempotent"] : ["Sticker", "press early", "press again"], rows: (code ? ["GET", "PUT", "DELETE", "POST"] : T).map(m => ({ k: m, cells: [code ? m : ST[m], m === "GET" ? "yes" : "no", m === "POST" ? "no" : "yes"], cls: m === used ? "on" : "" })) },
        { t: "lines", k: "log", more: true, cap: code ? "Requests that reached handle()" : "Presses that reached the hen house", items: s.log.slice(-6).map(x => ({ k: x.k, v: code ? `${inp[B[x.i].k]} ${B[x.i].p}` : B[x.i].e, sub: `${x.t}, ${x.who === "you" ? code ? "user" : "you" : code ? "browser" : "robot"}` })), empty: code ? "none yet" : "none yet" },
      ];
    },
    tap(k, s, inp) { inp[k] = NEXT[inp[k]]; return { inp }; },
    goals: [
      { n: { e: "Make the robot too careful: the fox finds the door open", c: "Make the browser too careful: /door is still open in the end" }, hint: { e: "Your press on \"Shut the door\" has to get lost. With which sticker does the robot not press again?", c: "The first request for /door has to get lost. With which method is it not sent again?" }, how: { e: "The radio loses your first press, and the door has the sticker \"Adds one\". So the robot doesn't press again, and the door stays open.", c: "The network loses the first request, and /door is a POST. Nothing promises that a repeat is safe, so the browser doesn't send it again." }, ok: x => x.end && x.s.door === "open", by: { inp: { eggs: "GET", grain: "POST", door: "POST", lost: "request" } } },
      { n: { e: "Put \"Sets it\" on the grain, though that isn't true, and still get exactly one scoop", c: "Use PUT for /scoops, though it isn't idempotent, and still end with 1 scoop" }, hint: { e: "The robot presses a second time. What must have happened to your first press?", c: "The browser sends it a second time. What must have happened to the first request?" }, how: { e: "The radio loses your first press, not the answer. So no scoop has fallen when the robot presses again, and then just one falls.", c: "The first request gets lost, not the answer. So handle() hasn't run yet when the PUT is sent again, and it adds one scoop." }, ok: x => x.end && x.inp.grain === "PUT" && x.s.scoops === 1, by: { inp: { eggs: "GET", grain: "PUT", door: "PUT", lost: "request" } } },
      { n: { e: "Keep the three best stickers, and still send the hens to bed hungry", c: "Keep the three best methods, and still end with 0 scoops" }, hint: { e: "The stickers are fine as they are. What else can go wrong on the way?", c: "The methods are fine as they are. What else can the network lose?" }, how: { e: "The radio loses the first press instead of the answer. \"Adds one\" is true, so the robot doesn't press again, and no grain falls.", c: "The network loses the first request instead of the answer. A POST isn't sent again by itself, so /scoops stays 0." }, ok: x => x.end && x.s.scoops === 0 && x.inp.eggs === "GET" && x.inp.door === "PUT", by: { inp: { eggs: "GET", grain: "POST", door: "PUT", lost: "request" } } },
    ],
    think: [`Ask two questions about each request. <b>Does it change nothing?</b> Then ${GET}. <b>Is twice the same as once?</b> Then ${PUT} or ${C("DELETE")}. Otherwise ${POST}, or ${C("PATCH")}, which promises just as little.`, `A promise isn't a lock. A ${GET} that deletes something works fine, until a program opens the link that nobody clicked.`, `The path names a thing, the method says what to do with it: ${C("PUT /door")}, not ${C("GET /shutDoor")}. Every browser knows the methods, and none knows your verbs.`, `No program should repeat a ${POST} by itself. If it matters, like an order, send an <b>idempotency key</b> with it: then the server recognises a repeat, and trying again does no harm.`],
    life: ["Some mail systems open the links in a mail, to check them for viruses. If opening a link is enough to unsubscribe you, that's what happens.", "Reload a page after you have sent a form, and the browser may ask if it should really send it again. An ordinary page is loaded again without a question.", "Press the button of a lift five times, and it comes once. Press a doorbell five times, and it rings five times."],
    map: [["The label on a button", `The path: ${C("/door")}`], ["The sticker on it", `The method: ${C("GET")}, ${C("PUT")} or ${C("POST")}`], ["\"Only shows\": anybody may press it early", `<b>Safe</b>: ${C("SAFE")}`], ["\"Sets it\": pressing once more does no harm", `<b>Idempotent</b>: ${C("IDEMPOTENT")}`], ["\"Adds one\": every press counts", `Neither of the two: ${C("POST")}`], ["The robot that can't read", "A browser, a cache, a program that follows links"], ["The robot's notes", `${READY}, a cache`], ["The hen house", `The server: ${C("handle()")}`]],
    limit: "A real browser fetches only some links ahead of time, and the server can tell it not to keep an answer: a noted number of eggs may be old by the evening. And a lost request is often repeated by another program, such as an HTTP library in the app or a server on the way. A good one waits a little first. The times and numbers are invented.",
    pre: `LOST, tried = None, set()
def send(path):
    lost = None if path in tried else LOST
    tried.add(path)
    if lost == "request": return None
    answer = handle(path)
    return None if lost == "answer" else answer`,
    py: ({ lost }) => `LOST = "${lost}"
prepare()
prepare()
answers = [click(path) for path in API]
RESULT = [farm, answers]`,
  });
})();
// ==== web.graphql ====
{
// GraphQL's N+1 problem: one query from the client, but a resolver runs once for each object and asks the database each time. A DataLoader collects the keys and asks once per level.
(() => {
  const C = t => `<code>${t}</code>`, opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c })), runs = n => n + (n === 1 ? " run" : " runs"), queries = n => n + (n === 1 ? " query" : " queries");
  const CASTLES = [["Dragon", 7], ["Moon", 3], ["Shark", 7], ["Crab", 9], ["Star", 4], ["Whale", 3]], WHO = { 3: ["Tom", "blue"], 4: ["Yuki", "red"], 7: ["Ines", "red"], 9: ["Omar", "blue"] }, POINTS = { red: 12, blue: 9 };
  const QUERY = ["{ castles { name } }", "{ castles { name builder { name } } }", "{ castles { name builder { name team { points } } } }"], and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const src = ({ way, ask }) => `# ${QUERY[ask]}
# The GraphQL library calls these functions: resolvers.

def castles():
    return db("SELECT * FROM castles")

def builder(castle):    # called once for each castle
${way === "run" ? `    sql = "SELECT * FROM builders WHERE id = ?"
    return db(sql, castle["builder_id"])[0]` : `    return builders.load(castle["builder_id"])`}

def team(builder):      # once for each castle's builder
${way === "run" ? `    sql = "SELECT * FROM teams WHERE id = ?"
    return db(sql, builder["team_id"])[0]` : `    return teams.load(builder["team_id"])

class DataLoader:
    def __init__(self, sql):
        self.sql, self.keys, self.rows = sql, [], {}

    def load(self, key):
        if key not in self.keys:
            self.keys.append(key)      # only note it
        return lambda: self.rows[key]  # a promise

    def dispatch(self):  # when no resolver can go on
        marks = ", ".join("?" for key in self.keys)
        for row in db(f"{self.sql} ({marks})", *self.keys):
            self.rows[row["id"]] = row

builders = DataLoader("SELECT * FROM builders WHERE id IN")
teams = DataLoader("SELECT * FROM teams WHERE id IN")`}`;
  // the numbers of the lines that contain these texts, in this order
  const at = (inp, ...t) => { const L = src(inp).split("\n"); return t.map(x => L.findIndex(l => l.includes(x)) + 1); };
  const PLACE = [{ e: "gate", c: "castles", pe: "gate" }, { e: "tent", c: "builders", pe: "tent" }, { e: "scoreboard", c: "teams", pe: "tally" }], X = [60, 180, 300], PX = [24, 136, 254];
  // how many runs a slip costs
  const cost = ({ way, ask, n }) => 1 + ask * (way === "run" ? n : 1);

  PLAY({
    id: "web.graphql",
    name: { e: "One slip. How many runs along the beach?", c: "One GraphQL query. How many database queries?" },
    aim: { e: "Count how many runs one slip costs, and see how the helpers can share the way.", c: "Count the database queries behind one GraphQL query, and see how a DataLoader saves most of them." },
    story: { e: "At a sandcastle contest, a reporter hands in a slip with questions. Helpers run to lists along the beach and look up the answers.", c: "The client sends one query. The castles, their builders and the teams are in three tables of the database." },
    link: { e: "The slip is the query: you get what it asks for. The helpers are functions on the server. Zoe with her notepad is a DataLoader, and each run is a database query.", c: "The client names the fields it wants. A resolver runs once for each object. If each one asks the database, that's the N+1 problem. A DataLoader asks once for all." },
    task: { e: "Count how many runs the helpers need for this one slip.", c: "Count the database queries that this one request needs." },
    press: { e: "Press the notepad to use it or put it away. Press \"Built by\" or \"Points\" to change the slip.", c: "Press DataLoader to switch it on or off. Press builder or points to change the query." },
    watch: { e: "What one more box costs, and when two helpers look up the same thing.", c: "What one more castle costs, and when the same row is fetched twice." },
    got: { e: "Each empty box has a helper who sees only this box, so each empty box costs a run. When somebody first collects what all of them need, one run for each list is enough.", c: "A resolver runs once for each object and sees only that one. If it asks the database, a list of N costs N more queries. A DataLoader collects the keys first, and asks once for each level." },
    quiz: { q: { e: "100 guests each need something from the cellar, and all of them go at the same time. Is that as good as one person going for all?", c: "100 author queries are now sent at the same time. Is the N+1 problem solved?" },
      opts: opt(["Yes, nobody has to wait for the others", "Yes, none of them waits for the others"], ["Yes, if the stairs are wide enough", "Yes, if the database is fast enough"], ["No, it's still 100 times down the stairs", "No, the database still gets 100 queries"]), a: 2,
      why: { e: "It's over sooner, but all 100 walks are still made. When one person collects the wishes first, one walk is enough.", c: "They may be over sooner, but the database still does the work of 100 queries. When a loader collects the keys first, one query is enough." } },
    start: { way: "pad", ask: 1, n: 5 }, restart: true,
    turn: { inp: { way: "run", ask: 1, n: 4 }, e: "The same slip for 4 castles, but Zoe isn't there. Every helper runs alone. How many runs is that?", c: "The same query for 4 castles, but without the DataLoader. How many database queries is that?" },
    inputs: [
      { k: "way", n: { e: "The helpers", c: "Resolvers use" }, t: "pick", opts: [["run", { e: "All run by themselves", c: "db() directly" }], ["pad", { e: "Tell Zoe first", c: "a DataLoader" }]] },
      { k: "ask", n: { e: "On the slip", c: "The query asks for" }, t: "pick", num: true, opts: [[0, { e: "Names only", c: "name" }], [1, { e: "And who built it", c: "name, builder" }], [2, { e: "And the points", c: "name, builder, points" }]] },
      { k: "n", n: { e: "Castles", c: "Castles" }, t: "range", min: 1, max: 6 },
    ],
    tries: [
      { n: { e: "One more question, and no Zoe", c: "One more field, no DataLoader" }, inp: { way: "run", ask: 2, n: 5 } },
      { n: { e: "Two castles, with Zoe", c: "Two castles, with a DataLoader" }, inp: { way: "pad", ask: 1, n: 2 } },
    ],
    random: r => ({ way: r() < .5 ? "run" : "pad", ask: r() < .15 ? 0 : r() < .5 ? 1 : 2, n: r() < .1 ? 1 : 3 + Math.floor(r() * 4) }),
    hint: { e: "Try more castles, with and without the notepad. A change always starts the story again.", c: "Try more castles, with and without the DataLoader. A change always starts again from the first query." },
    code: src,
    run(inp, add) {
      const { way, ask, n } = inp, pad = way === "pad", L = CASTLES.slice(0, n), s = { stage: 0, boxes: L.map(() => [0, 0, 0]), runs: [0, 0, 0], notes: [], on: [], place: -1, bar: false, msgs: [], log: [], k: 1, end: false }, sql = [];
      const total = () => s.runs.reduce((a, b) => a + b, 0), ln = (...t) => at(inp, ...t), B = C("builder(castle)"), T = C("team(builder)");
      const calm = () => { s.on = []; s.msgs = []; s.place = -1; s.bar = false; };
      // one run to a list, one query to the database
      const fill = (q, args) => { let i = 0; return q.replace(/\?/g, () => { const a = args[i++]; return typeof a === "string" ? `'${a}'` : a; }); };
      const go = (p, q, args, from, v, what) => { s.runs[p]++; s.place = p; sql.push([q, args]); s.log.push({ k: s.k++, c: fill(q, args), e: `To the ${["gate", "tent", "scoreboard"][p]}: ${what}` }); s.msgs = [{ k: "m" + s.k, a: from, b: "p" + p, v }]; };
      add(null, s, `The reporter hands in one slip with ${ask ? ask > 1 ? "three questions: the castle's name, who built it, and the points of the builder's team" : "two questions: the castle's name, and who built it" : "one question: the names of the castles"}. That is exactly what will come back, and nothing else.`,
        `The client sends one query and names the fields it wants. The answer will have exactly this shape, with nothing extra.`);
      calm(); go(0, "SELECT * FROM castles", [], "h0", { e: "all castles?", c: "castles?" }, "all castles"); s.stage = 1; s.boxes.forEach(b => { b[0] = 2; b[1] = 1; });
      add(ln("FROM castles"), s, `A helper runs to the gate and copies the list of castles. ${ask ? "It has their names, but only numbers for the builders, so that the jury stays fair." : "All the names are on it, so the slip is answered already."}`,
        `${C("castles()")} sends the first query. ${ask ? `Each row has its name, but only a ${C("builder_id")}, because the builders are in another table.` : "The names are already in these rows, so nobody has to ask the database again."}`);

      const id = r => L[r][1], who = r => WHO[id(r)][0], tm = r => WHO[id(r)][1], firstAt = f => r => L.findIndex((_, i) => f(i) === f(r)) < r;
      if (ask && !pad) {
        calm(); s.on = L.map((_, r) => "1." + r);
        add(null, s, n === 1 ? "Now the box under \"Built by\" gets a helper of its own. The helper knows about this one box, and nothing else." : `Now each of the ${n} boxes under "Built by" gets a helper of its own. A helper sees only this one box, and knows nothing about the others.`, `For the field ${C("builder")}, the library calls ${B} once for each castle. A call gets one castle, and knows nothing about the others.`);
        const dup = firstAt(id); let dups = 0;
        for (let r = 0; r < n; r++) {
          calm(); s.on = ["1." + r]; s.boxes[r][1] = 2; s.boxes[r][2] = 1; go(1, "SELECT * FROM builders WHERE id = ?", [id(r)], "1." + r, { e: id(r) + "?", c: "id " + id(r) }, "number " + id(r));
          const q = r === 0 && n > 1 ? { q: { e: `The ${n} boxes under "Built by" have a helper each. How many runs will it take to fill them?`, c: `The client sent one query. Its answer has ${n} castles, and each needs its builder. How many more database queries will that take?` }, opts: opt(["1, for all of them", "1, for all of them"], ...(n > 2 ? [["2, one for each list", "2, one for each table"]] : []), [`${n}, one for each box`, `${n}, one for each castle`]), a: n > 2 ? 2 : 1,
            why: { e: "Each helper sees only one box. So nobody can know that others have to go the same way.", c: "Each call sees only one castle. So no call can know that others need the same table." } }
            : dup(r) && !dups ? { q: { e: `This box says number ${id(r)}, and somebody has looked that up before. What does its helper do?`, c: `builder_id is ${id(r)} again, and an earlier call has fetched that row. What does this call do?` }, opts: opt(["Runs to the tent all the same", "It sends the same query again"], ["Writes down the name that is known", "It returns the row from before"]), a: 0, why: { e: "The helpers never talk to each other. This one has no idea that somebody knows the name already.", c: "The two calls share nothing. The function doesn't know that this row was fetched before." } } : null;
          const T1 = dup(r) ? dups++ ? [`Number ${id(r)} has been looked up before, too, and again this helper can't know that.`, `The row for id ${id(r)} has been fetched before, too, and again this call can't know that.`] : [`The same number, so the same run once more. The name was known, but nobody told this helper.`, `The same id, so the same query once more. The row was known, but not to this call.`]
            : r === 0 ? [`The ${n > 1 ? "first " : ""}helper has number ${id(r)}, runs to the list in the tent and comes back with a name: ${who(r)}. This box needs nothing else, so the helper is done.`, `The ${n > 1 ? "first " : ""}call has ${C(`builder_id = ${id(r)}`)}, so it asks for this one row, and waits for the answer.`]
            : r === 1 ? [`The next helper has number ${id(r)} and runs too. Finding a name is quick, but the way along the beach is long.`, `The next call sends its own query. Finding one row is quick, but every query has to travel to the database and back.`]
            : r === 3 ? ["One more box, so one more run. With 100 castles, it would be 100 of these.", "One more castle, so one more query. With 100 castles, it would be 100 of these."]
            : ["Nobody does anything wrong here: each helper gets just what one box needs. It's the sum that hurts.", "No call does anything wrong here: each one fetches just what one castle needs. It's the sum that hurts."];
          add(ln("FROM builders", "return db(sql, castle"), s, T1[0], T1[1], q);
        }
        if (ask > 1) {
          const dt = firstAt(tm);
          for (let r = 0; r < n; r++) {
            calm(); s.on = ["2." + r]; s.boxes[r][2] = 2; go(2, "SELECT * FROM teams WHERE id = ?", [tm(r)], "2." + r, { e: tm(r) + "?", c: tm(r) }, tm(r));
            const q = r === 0 && n > 1 ? { q: { e: `The builder list also says who is in which team. How many runs will the ${n} boxes for the points cost?`, c: `Every builder has a team_id. How many queries will the field points cost?` }, opts: opt(["None, somebody was in the tent already", "0, the builders are loaded already"], ...(n > 2 ? [["2, because there are only two teams"]] : []), [`${n}, one for each box`, `${n}, one for each castle`]), a: n > 2 ? 2 : 1, why: { e: "The points are on the scoreboard, and again each box has its own helper. So one more question on the slip costs one more run for each castle.", c: `The points are in another table, and team() runs once for each builder. So one more field costs one more query for each castle.` } } : null;
            const T2 = r === 0 ? [`${who(r)} is in the ${tm(r)} team. So the next helper runs to the scoreboard and reads off the ${tm(r)} points: ${POINTS[tm(r)]}.`, `The row of ${who(r)} has ${C(`team_id = "${tm(r)}"`)}. Only now can ${T} run, and it sends a query of its own.`]
              : r === 1 ? [`${who(r)} is in the ${tm(r)} team, so this helper runs too. The last question on the slip was short, but it costs one more run for each castle.`, `One more builder, one more query. The client has added only two words to its query, but they cost one more database query for each castle.`]
              : r === 2 ? [`The ${tm(r)} points again. Somebody has just read them, but this helper doesn't know that.`, `${C(`"${tm(r)}"`)} again. An earlier call has just fetched this row, but this call doesn't know that.`]
              : r === 3 ? [`And ${tm(r)} again. Two answers would be enough for all, but nobody puts the questions together.`, `And ${C(`"${tm(r)}"`)} again. Two rows would be enough for all, but nobody puts the keys together.`]
              : [`${tm(r)[0].toUpperCase() + tm(r).slice(1)} once more. The scoreboard has only two lines, but this is the ${["fifth", "sixth"][r - 4]} run to it.`, `${C(`"${tm(r)}"`)} once more. The table has only two rows, but this is the ${["fifth", "sixth"][r - 4]} query for one of them.`];
            add(ln("FROM teams", "return db(sql, builder"), s, T2[0], T2[1], q);
          }
        }
      }
      if (ask && pad) {
        const uniq = f => [...new Set(L.map((_, r) => f(r)))], K = uniq(id), again = L.length > K.length;
        const loader = p => ln(p === 1 ? "builders.load(" : "teams.load(", "if key not in", "self.keys.append", "return lambda"), send = () => ln("marks =", "in db(f", "self.rows[row");
        calm(); s.bar = true; s.on = L.map((_, r) => "1." + r); s.notes = K.map(String);
        add(loader(1), s, n === 1 ? "The box under \"Built by\" gets a helper, but nobody runs yet. Zoe has a notepad: the helper tells her the number, and she writes it down." : `Each box under "Built by" gets a helper of its own, but nobody runs yet. Zoe has a notepad: they all tell her their numbers, and she writes ${again ? "each number down once" : "them down"}.`, `The library calls ${B} once for each castle. But ${C("load")} only notes the key, and returns a promise instead of the row. So no query is sent yet.`,
          again ? { q: { e: `Zoe hears ${n} numbers, and ${n - K.length === 1 ? "one of them comes" : "two of them come"} twice. How many does she have to look up?`, c: `load() is called ${n} times. How many keys are noted?` }, opts: opt([String(K.length - 1), String(K.length - 1)], [String(K.length), String(K.length)], [String(n), String(n)]), a: 1, why: { e: "The same number has the same name. One look at the list helps both boxes.", c: "The same id means the same row, so load() notes a key only if it isn't in keys yet." } } : null);
        calm(); s.bar = true; s.boxes.forEach(b => { b[1] = 2; b[2] = 1; }); s.on = L.map((_, r) => "1." + r); go(1, `SELECT * FROM builders WHERE id IN (${K.map(() => "?").join(", ")})`, K, "bar", { e: K.join(", ") + "?", c: K.length + (K.length === 1 ? " id" : " ids") }, "numbers " + and(K));
        add(send(), s, n === 1 ? "Nobody else has a number, so Zoe runs to the tent with just this one. With a single box, there is nothing to collect." : `When nobody has anything more to say, Zoe runs to the tent. One run with ${K.length} numbers, and ${n === 2 ? "both" : `all ${n}`} boxes have their names.`, n === 1 ? `No resolver can go on without an answer, so ${C("dispatch")} sends the query. With a single key, there was nothing to collect.` : `No resolver can go on without an answer, so ${C("dispatch")} sends one query with ${K.length === 2 ? "both" : `all ${K.length}`} keys. Now every promise gets its row.`);
        if (ask > 1) {
          const T3 = uniq(tm);
          calm(); s.bar = true; s.notes = T3; s.on = L.map((_, r) => "2." + r);
          add(loader(2), s, `The builder list also says who is in which team, and nobody could know that before. So now ${n === 1 ? "the helper tells Zoe the team" : "the helpers tell Zoe the teams"}, and she notes ${and(T3)}.`, `Each ${C("team_id")} came with the builders, so nobody could ask for it earlier. Now ${T} runs once for each castle's builder, and ${C("load")} notes ${T3.length === 1 ? "one key" : T3.length + " keys"}.`,
            { q: { e: "The slip also asks for the points of each team. Could Zoe have noted the teams before her run to the tent?", c: "The query also asks for the points. Could the team ids go into the same query as the builder ids?" }, opts: opt(["Yes, that would have saved a run", "Yes, that would save a query"], ["No, nobody knew the teams yet", "No, they weren't known yet"]), a: 1, why: { e: "Only the builder list says who is in which team. So each list has to wait for the one before it.", c: "A team_id comes with the builder's row. So each level of the query has to wait for the level above it." } });
          calm(); s.bar = true; s.boxes.forEach(b => { b[2] = 2; }); s.on = L.map((_, r) => "2." + r); go(2, `SELECT * FROM teams WHERE id IN (${T3.map(() => "?").join(", ")})`, T3, "bar", { e: T3.join(", ") + "?", c: T3.length + (T3.length === 1 ? " id" : " ids") }, and(T3));
          add(send(), s, `Zoe runs to the scoreboard once, and ${n === 1 ? "the box has its" : "every box has its"} points. The slip has one more question, and that costs one more run in all.`, `${C("dispatch")} sends one query for this level. The query has one more field, and that costs one more database query in all.`);
        }
      }
      calm(); s.end = true; const t = total(), more = L.length > 1 && ask && pad;
      const qEnd = more ? { q: { e: `Next year there are 100 castles, and Zoe has her notepad again. How many runs does this slip cost then?`, c: `Now there are 100 castles, with the same query and the same DataLoader. How many database queries?` }, opts: opt([String(t), String(t)], [String(t * 20), String(t * 20)], [String(1 + 100 * ask), String(1 + 100 * ask)]), a: 0, why: { e: "One run for each list, as before. Only Zoe's notes get longer.", c: "One query for each level, as before. Only the list of ids gets longer." } } : null;
      if (!ask) add(null, s, "One slip, one run. Nobody asked who built the castles, so nobody had to run for that. A question that isn't on the slip costs no run.", `One request, one query. Nobody asked for ${C("builder")}, so that resolver never ran. A field that isn't in the query costs no extra query.`);
      else if (!pad && n === 1) add(null, s, `One slip and ${t} runs. With a single castle that looks harmless, so nobody worries. But each further castle costs one more run.`, `One request and ${t} queries. With a single castle that looks harmless, and that's why an <b>N+1 problem</b> is often noticed late.`);
      else if (!pad) add(null, s, `One slip, but ${t} runs: 1 for the list of castles, and then ${ask > 1 ? `${n} to the tent and ${n} to the scoreboard` : `1 for each of the ${n} boxes under "Built by"`}. Nobody collected what the others needed.`, `One request, but ${t} queries: 1 for the list, and then ${ask > 1 ? `${n} for the builders and ${n} for the teams` : `N = ${n} for the builders`}. That's the <b>N+1 problem</b>${ask > 1 ? ", on two levels" : ""}: no call knows what the others need.`);
      else add(null, s, n === 1 ? `One slip and ${t} runs, just as many as without the notepad. It only helps when several boxes need the same list.` : `One slip and only ${t} runs, one for each list. Without the notepad, it would be ${1 + ask * n}, and with more castles even more.`, n === 1 ? `One request and ${t} queries, just as many as without the DataLoader. It only helps when several objects need the same table.` : `One request and only ${t} queries, one for each level. Without the DataLoader, it would be ${1 + ask * n}, and with more castles even more.`, qEnd);
      const answer = L.map(([name], r) => ({ name, ...(ask ? { builder: { name: who(r), ...(ask > 1 ? { team: { points: POINTS[tm(r)] } } : {}) } } : {}) }));
      return [answer, sql];
    },
    draw(s, { inp, code }) {
      const { way, ask, n } = inp, pad = way === "pad", v = x => x && typeof x === "object" ? (code ? x.c : x.e) : x, T = s.runs.reduce((a, b) => a + b, 0), Y = r => 166 + 36 * r, nodes = [], edges = [], L = CASTLES.slice(0, n);
      PLACE.forEach((p, i) => nodes.push({ k: "p" + i, x: PX[i], y: 22, pw: 34, pic: code ? "database" : p.pe, lab: "right", v: code ? p.c : p.e, sub: code ? queries(s.runs[i]) : runs(s.runs[i]), cls: s.place === i ? "on" : s.end && s.runs[i] > 1 ? "bad" : s.end && s.runs[i] ? "ok" : i > ask ? "dim" : "" }));
      nodes.push({ k: "bar", x: 180, y: 90, box: true, bw: 344, v: code ? pad ? `DataLoader keys: ${s.notes.length ? s.notes.join(", ") : "none yet"}` : "DataLoader: not used" : pad ? `Zoe's notepad: ${s.notes.length ? s.notes.join(", ") : "empty"}` : "Zoe's notepad: put away", tap: "way", lbl: code ? `DataLoader, ${pad ? "used" : "not used"}. Press to switch it` : `Notepad, ${pad ? "in use" : "put away"}. Press to change that`, cls: s.bar ? "on" : pad ? "seen" : "" });
      [["Castle", "name"], ["Built by", "builder"], ["Points", "points"]].forEach(([e, c], i) => nodes.push({ k: "h" + i, x: X[i], y: 130, box: true, bw: 104, v: (i > ask ? "+ " : "") + (code ? c : e), cls: i > ask ? "" : "seen", ...(i ? { tap: "h" + i, lbl: i > ask ? `Ask for ${code ? c : `"${e}"`} too` : `Don't ask for ${code ? c : `"${e}"`}` } : {}) }));
      L.forEach(([name, id], r) => [name, WHO[id][0], String(POINTS[WHO[id][1]])].forEach((x, i) => {
        if (i > ask) return; const st = s.boxes[r][i], key = i === 1 ? (code ? "id " : "number ") + id : i === 2 ? WHO[id][1] + "?" : "?";
        nodes.push({ k: i + "." + r, x: X[i], y: Y(r), box: true, bw: 104, v: st === 2 ? x : st === 1 ? key : "?", cls: s.on.includes(i + "." + r) ? "on" : st === 2 ? "" : "wait" });
      }));
      return [
        { t: "graph", h: 166 + 36 * (n - 1) + 21, mw: 480, can: code ? "Press DataLoader, builder or points" : "Press the notepad or a question", alt: code ? "Three tables, the DataLoader and the answer" : "Three lists along the beach, the notepad and the reporter's answer sheet", nodes, edges, msgs: s.msgs.map(m => ({ ...m, v: v(m.v) })) },
        { t: "vars", k: "sum", items: [[code ? "requests" : "Slips", 1], [code ? "database queries" : "Runs", T, s.end ? T > 1 + ask ? "bad" : "ok" : ""]] },
        { t: "lines", k: "log", more: true, cap: code ? "Queries the database got" : "All runs so far", num: true, items: s.log.map(x => ({ k: x.k, v: code ? x.c : x.e, cls: "" })), empty: "none yet" },
      ];
    },
    tap(k, s, inp) { if (k === "way") inp.way = inp.way === "run" ? "pad" : "run"; else if (k === "h1") inp.ask = inp.ask ? 0 : 1; else inp.ask = inp.ask === 2 ? 1 : 2; return { inp }; },
    goals: [
      { n: { e: "Fill all three columns for 5 castles or more, with only 3 runs", c: "Get all three fields for 5 castles or more, with only 3 database queries" }, hint: { e: "Three columns need three lists. How can one run be enough for each list?", c: "Three fields need three tables. How can one query be enough for each table?" }, how: { e: "The slip asks for all three things, and Zoe collects. So it's one run to each of the three lists, however many castles there are.", c: "The query asks for all three fields, with a DataLoader. So it's one query for each of the three tables, however many castles there are." }, ok: x => x.end && x.inp.ask === 2 && x.inp.n >= 5 && cost(x.inp) === 3, by: { inp: { way: "pad", ask: 2, n: 5 } } },
      { n: { e: "Without the notepad: write a slip that costs only one run", c: "Without the DataLoader: write a query that costs one database query" }, hint: { e: "What does the first list, at the gate, tell you already?", c: "Which field is already in the rows of the first query?" }, how: { e: "The slip only asks for the names. They're on the list at the gate, so nobody has to run again.", c: "The query only asks for name. That's in the rows of castles already, so the resolver for builder never runs." }, ok: x => x.end && x.inp.way === "run" && x.inp.ask === 0, by: { inp: { way: "run", ask: 0, n: 5 } } },
      { n: { e: "Ask who built it, use the notepad, and still don't save a single run", c: "Ask for the builder, use the DataLoader, and still don't save a single query" }, hint: { e: "When is there nothing to collect?", c: "When is there only one key to collect?" }, how: { e: "There is only 1 castle, so Zoe notes only 1 number. She still has to run to the tent for it: 2 runs, with or without the notepad.", c: "There is only 1 castle, so the DataLoader has only 1 key. It still sends one query for it: 2 in all, as without it." }, ok: x => x.end && x.inp.way === "pad" && x.inp.ask > 0 && x.inp.n === 1, by: { inp: { way: "pad", ask: 1, n: 1 } } },
    ],
    think: ["Ask of every field: <b>if the list is twice as long, are there twice as many queries?</b> Then the resolver behind it needs a batch.", "A resolver sees only one object, so it can't save anything by itself. Something between the resolvers and the database has to collect the keys.", "With batching, the number of queries depends on what the query asks for. Without it, it grows with the number of things in the lists.", "Lists inside lists multiply: 100 posts with 100 comments each are 10,000 comments. So an API that anybody may use also needs limits for depth and cost."],
    life: ["In a restaurant, one person takes the orders of the whole table and walks to the kitchen once.", "Before you go shopping, you ask everybody at home what they need.", "The same happens without GraphQL: a loop over a list that sends one SQL query for each item. Tools that load related rows by themselves often hide it."],
    map: [["The reporter's slip", "The GraphQL query, one request"], ["A box on the answer sheet", "One field of one object"], ["The helper who sees only this box", `A resolver call: ${C("builder(castle)")}`], ["A run to a list", "One query to the database"], ["Zoe's notepad", `The ${C("DataLoader")} with its ${C("keys")}`], ["Telling Zoe a number", `${C("load(key)")}: only a promise`], ["One run with all numbers", `${C("dispatch()")}: ${C("WHERE id IN (...)")}`]],
    limit: "Here, each level of the query needs only one table. If a level needs two, that makes two queries, also with a DataLoader. Real resolvers often send their queries at the same time. Then the wait is shorter, but there are just as many. If you know the question in advance, a single SQL query with a JOIN can fetch everything at once. A real DataLoader usually lives as long as one request, and doesn't fetch the same key twice in that time.",
    pre: `import sqlite3
con = sqlite3.connect(":memory:")
con.row_factory = sqlite3.Row
con.executescript("CREATE TABLE castles (id INTEGER, name TEXT, builder_id INTEGER); CREATE TABLE builders (id INTEGER, name TEXT, team_id TEXT); CREATE TABLE teams (id TEXT, points INTEGER);")
con.executemany("INSERT INTO builders VALUES (?, ?, ?)", ${JSON.stringify(Object.entries(WHO).map(([i, [a, b]]) => [+i, a, b]))})
con.executemany("INSERT INTO teams VALUES (?, ?)", ${JSON.stringify(Object.entries(POINTS))})
sent = []
def db(sql, *args):
    sent.append([sql, list(args)])
    return con.execute(sql, args).fetchall()
def each(resolver, objects, loader):   # what the library does: call the resolver for every object, then keep the promises
    got = [resolver(x) for x in objects]
    if loader is None: return got
    loader.dispatch()
    return [promise() for promise in got]`,
    py: ({ ask, n }) => `con.executemany("INSERT INTO castles VALUES (?, ?, ?)", ${JSON.stringify(CASTLES.slice(0, n).map(([a, b], i) => [i + 1, a, b]))})
G = globals()
rows = castles()
answer = [{"name": c["name"]} for c in rows]
if ${ask} > 0:
    people = each(builder, rows, G.get("builders"))
    for a, p in zip(answer, people): a["builder"] = {"name": p["name"]}
if ${ask} > 1:
    for a, t in zip(answer, each(team, people, G.get("teams"))): a["builder"]["team"] = {"points": t["points"]}
RESULT = [answer, sent]`,
  });
})();
}
