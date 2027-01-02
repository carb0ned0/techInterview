// ==== dsa.monostack ====
// Monotonic stack: days wait on a pile until a warmer day comes. Press a bar's column to change a temperature.
(() => {
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const LO = 10, HI = 30, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], days = n => n === 1 ? "1 day" : n + " days", C = x => `<code>${x}</code>`;
  // how often you'd look at a later day if every day looked ahead on its own
  const ahead = t => t.reduce((n, x, j) => { let k = j + 1; while (k < t.length && t[k] <= x) k++; return n + Math.min(k, t.length - 1) - j; }, 0);
  const most = L => Math.max(0, ...L);
  PLAY({
    id: "dsa.monostack",
    name: { e: "How long until a warmer day?", c: "Next warmer day with a monotonic stack" },
    aim: { e: "See how one pile of waiting cards answers every day's question in a single walk.", c: "Find the next greater item for every index in O(n) with a monotonic stack." },
    link: { e: "The pile of cards is the stack. From the oldest card to the newest it never gets warmer: it's monotonic. A warmer day is the next greater item for every card it takes off.", c: "The stack holds indices without an answer, and their values never rise. A larger value pops them: it is their next greater item. Each index is pushed once, popped once: O(n)." },
    story: { e: "Each day Ida writes a card: \"Tell me when it gets warmer.\" The newest card lies on top of the pile.", c: "The <code>stack</code> holds the indices of days that still have no answer. A warmer day pops them." },
    task: { e: "When a warmer day comes, find out which cards get their answer, and how many days they waited.", c: "At each new index, say which ones are popped, and what their answers are." },
    press: { e: "Press above a bar to make that day warmer. Press a bar to make it 2° colder.", c: "Press above a bar to set that value. Press a bar to take 2 away." },
    watch: { e: "The temperatures in the pile, from the oldest card to the newest. Do they go up or down?", c: "The values of the indices in <code>stack</code>, from bottom to top. Do they go up or down?" },
    got: { e: "Each day's card waits on a pile until a warmer day comes. The pile never gets warmer towards the top, so checking the top card is enough. Each card goes on once and leaves at most once, so even a long list is quick.", c: "An index waits on <code>stack</code> until a larger value pops it: that is its next warmer day. The values never rise from bottom to top, so comparing with <code>stack[-1]</code> is enough. Each index is pushed once and popped at most once: O(n)." },
    quiz: { q: { e: "Ida now wants to know when it gets colder, not warmer. What has to change?", c: "Now you need the next colder day for each index. What has to change?" },
      opts: [{ e: "She goes through the days from last to first", c: "The loop runs from the last index to the first" }, { e: "A new day answers the warmer cards on top", c: "Pop while the top is larger than t" }, { e: "She sorts the days by temperature before she starts", c: "temps has to be sorted before the loop" }], a: 1,
      why: { e: "The pile works the same way, with the comparison turned round. Now it never gets colder towards the top, and a new day takes off every card that is warmer.", c: "Only the comparison flips: <code>temps[stack[-1]] > t</code>. Now the values never fall from bottom to top, and each pop finds the next smaller value." } },
    start: { temps: [23, 20, 16, 18, 21, 19, 25] },
    inputs: [{ k: "temps", n: { e: "Temperatures from Monday to Sunday", c: "temps" }, t: "list" }],
    check: ({ temps }) => temps.length === 7 && temps.every(x => Number.isInteger(x) && x >= LO && x <= HI) ? "" : `Give 7 whole numbers from ${LO} to ${HI}, one for each day.`,
    turn: { inp: { temps: [19, 22, 17, 15, 20, 18, 24] }, e: "Another week, and this time Tuesday is warmer than Monday. Which cards leave the pile on which day?", c: "Other temperatures. Which indices are popped at each new value, and what goes into res?" },
    tries: [
      { n: { e: "Colder every day", c: "Falling" }, inp: { temps: [28, 26, 24, 21, 18, 15, 12] } },
      { n: { e: "Warmer every day", c: "Rising" }, inp: { temps: [12, 14, 17, 20, 22, 25, 28] } },
      { n: { e: "Days that are the same", c: "Equal values" }, inp: { temps: [20, 20, 17, 17, 20, 23, 23] } },
    ],
    random: r => ({ temps: DAYS.map(() => LO + Math.floor(r() * (HI - LO + 1))) }),
    hint: { e: "Press above a bar and it grows up to there. Press a bar to make that day 2° colder (after the coldest it starts again at 30°).", c: "Press above a bar to set that value. Press a bar to take 2 away (from the lowest it goes back to 30)." },
    code: R`def days_until_warmer(temps):
    res = [0] * len(temps)
    stack = []
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            res[j] = i - j
        stack.append(i)
    return res`,
    run({ temps }, add) {
      const n = temps.length, s = { i: -1, j: null, stack: [], res: temps.map(() => null), looks: 0 };
      let whoAsked = 0, whyAsked = false;
      add([2, 3], s, "No day has its answer yet, so there is a ? under each one. Each new day is compared with the card on top of the pile. Is it warmer? Then that card has its answer and leaves.", `${C("res")} starts with zeros and ${C("stack")} is empty. A ? marks a day whose answer isn't known yet.`);
      temps.forEach((t, i) => {
        s.i = i; s.j = null;
        const out = s.stack.filter(j => temps[j] < t).reverse(), was = s.stack.length;
        // who gets an answer today?
        let ask = null;
        if (out.length && was > 1 && whoAsked < 2) {
          const show = L => ({ e: L.length ? (L.length === was ? (was === 2 ? "Both: " : "All of them: ") : L.length === 1 ? "Only " : "") + and(L.map(j => DAYS[j])) : "Nobody", c: `[${L.join(", ")}]` }), top = s.stack.slice(-1), all = s.stack.slice().reverse(), sets = [];
          for (const L of [all, top, out, [], s.stack.slice(-2).reverse()]) if (sets.length < 3 || L === out) if (!sets.some(q => String(q) === String(L))) sets.push(L);
          const opts = sets.includes(out) || sets.some(q => String(q) === String(out)) ? sets.slice(0, 4) : [...sets.slice(0, 3), out];
          ask = { q: { e: `${LONG[i]} is ${t}°. Waiting: ${and(s.stack.map(j => `${DAYS[j]} ${temps[j]}°`))}. Who gets an answer today?`, c: `i = ${i}, t = ${t}. The stack is [${s.stack.join(", ")}]. Which indices are popped now?` }, opts: opts.map(show), a: opts.findIndex(q => String(q) === String(out)),
            why: out.length === was ? { e: `${t}° is warmer than every waiting day. One warm day can answer many cards at once.`, c: "The loop goes on until the stack is empty: every value on it is smaller than t." } : { e: `Start at the top of the pile. ${LONG[s.stack[was - out.length - 1]]} was ${temps[s.stack[was - out.length - 1]]}°, so ${t}° isn't warmer, and that card keeps waiting.`, c: `The loop pops while the top is smaller than ${t}. It stops at index ${s.stack[was - out.length - 1]}, whose value is ${temps[s.stack[was - out.length - 1]]}.` } };
          whoAsked++;
        }
        out.forEach((j, k) => {
          s.stack.pop(); s.res[j] = i - j; s.j = j; s.looks++;
          add(k ? [5, 6, 7] : [4, 5, 6, 7], s, `${LONG[i]} is the first day warmer than ${LONG[j]}, so ${LONG[j]}'s card is done: ${days(i - j)}. ${k < out.length - 1 ? "Now look at the card that was under it." : "It leaves the pile, and nobody has to look at it again."}`, `${C(`temps[${j}] < ${t}`)}, so ${j} is popped. ${C(`res[${j}]`)} = ${i} - ${j} = ${i - j}. ${k < out.length - 1 ? "The loop then checks the new top." : i - j > 1 ? "A temperature alone couldn't tell you that, so the stack holds indices." : "It never comes back to the stack."}`, k ? null : ask);
        });
        const left = s.stack.length, p = s.stack[left - 1], same = left && temps[p] === t;
        if (left) s.looks++;
        s.stack.push(i); s.j = null;
        const ask2 = left > 1 && !whyAsked && (whoAsked > 1 || i > 3) ? { q: { e: `${LONG[i]} is ${t}°. The top card, ${LONG[p]}, was ${temps[p]}° and stays. Must Ida check the ${left > 2 ? "cards" : "card"} under it too?`, c: `The top value ${temps[p]} is not smaller than ${t}. Must the loop check the rest of the stack?` }, opts: [{ e: left > 2 ? "Yes, one of them could be colder than today" : "Yes, that day could be colder than today", c: "Yes, a smaller value could be deeper down" }, { e: `No, the ${left > 2 ? "days" : "day"} under it ${left > 2 ? "were" : "was"} at least as warm`, c: "No, everything below is at least as large" }, { e: "No, older cards don't matter any more", c: "No, old indices don't matter any more" }], a: 1, why: { e: "Going down the pile, it never gets colder. A colder card would have left when a warmer one arrived.", c: "The values never rise from bottom to top. That is the word \"monotonic\", and it's why looking at the top is enough." } } : null;
        if (ask2) whyAsked = true;
        const e = same ? `${LONG[i]} is just as warm as ${LONG[p]}, but not warmer. Both cards wait.` : left ? `${LONG[p]} was warmer than ${LONG[i]}, so its card stays. ${left > 2 ? "The days under it were at least as warm, so their cards stay too. " : left > 1 ? "The day under it was at least as warm, so that card stays too. " : ""}${LONG[i]}'s card goes on top.` : i ? `The pile was empty, so ${LONG[i]}'s card lies there alone.` : `${LONG[i]} is the first day, so nobody is waiting yet. Its card starts the pile.`;
        const c = same ? `${C(`${temps[p]} < ${t}`)} is false for equal values, so ${p} stays. With ${C("<=")} an equal day would count as warmer.` : left ? `${C(`${temps[p]} < ${t}`)} is false, so the loop stops. ${i} is pushed, and the values never rise from bottom to top${left > 2 || out.length ? `: ${C(s.stack.map(j => temps[j]).join(", "))}` : ""}.` : `The stack is empty, so there is nothing to compare. ${i} is pushed.`;
        add(out.length ? [5, 8] : [4, 5, 8], s, e, c, ask2);
      });
      const wait = s.stack.slice(), res = s.res.map(x => x || 0), A = ahead(temps);
      s.i = n; s.j = null; s.end = true; s.ahead = A;
      add([4, 9], s, `${wait.length === 1 ? `${LONG[wait[0]]} never gets` : `${wait.length} days never get`} a warmer day this week. The pile needed ${s.looks} looks at cards; looking ahead from each day needs ${A}.`,
        `Indices still on the stack keep their 0. Every index is pushed once and popped at most once, so it's O(n) in spite of the inner loop.`);
      return res;
    },
    draw(s, { inp: { temps }, code }) {
      const on = new Set(s.stack), base = 7, sh = [];
      temps.forEach((t, i) => {
        const cls = s.i === i ? "on" : on.has(i) ? "wait" : s.i < i ? "dim" : "seen", r = s.res[i];
        sh.push({ s: "poly", k: "b" + i, cls, pts: [[i + .1, base], [i + .1, t], [i + .9, t], [i + .9, base]] });
        sh.push({ s: "text", k: "t" + i, x: i + .5, y: t - 1.6, v: t + "°" }, { s: "text", k: "d" + i, x: i + .5, y: base - 1.7, v: code ? i : DAYS[i] }, { s: "text", k: "r" + i, x: i + .5, y: base - 4.9, v: r !== null ? (code ? r : r + " d") : s.end ? (code ? 0 : "none") : "?" });
      });
      const arrow = s.j !== null && { s: "arrow", k: "a" + s.j, cls: "on", a: [s.j + .5, temps[s.j] + .6], b: [s.i + .08, temps[s.j] + .6] };
      if (arrow) sh.push(arrow);
      // the part you can press lies on top, so that the number on a bar doesn't get in the way
      temps.forEach((t, i) => sh.push({ s: "poly", k: "p" + i, fill: "transparent", line: "transparent", tap: "b" + i, lbl: `${code ? "temps[" + i + "]" : LONG[i]} is ${t} degrees. Make it ${t - 2 < LO ? HI : t - 2}`, pts: [[i + .1, base - 3], [i + .1, t], [i + .9, t], [i + .9, base - 3]] }));
      return [
        { t: "scene", k: "s", can: code ? "Press a bar: 2 less. Above it: set a value" : "Press a bar: colder. Above it: warmer", h: 212, mw: 520, x: [0, 7], y: [0, 32], tap: true, shapes: sh, cap: code ? "temps, below: index and res" : "Temperature, below: days until it gets warmer", alt: "Seven bars: " + temps.map((t, i) => `${DAYS[i]} ${t} degrees`).join(", ") },
        { t: "list", k: "p", kind: "queue", cap: code ? "stack (top on the right)" : "The waiting pile (top card on the right)", items: s.stack.map(j => ({ k: j, pic: code ? undefined : "letter", v: code ? j : DAYS[j], sub: temps[j] + "°", cls: j === s.i ? "on" : "" })), empty: code ? "empty" : "no cards" },
      ];
    },
    tap(k, s, inp, xy) {
      if (k[0] === "b") { const i = +k.slice(1); inp.temps[i] = inp.temps[i] - 2 < LO ? HI : inp.temps[i] - 2; return { inp }; }
      if (k !== "scene" || !xy) return null;
      inp.temps[Math.max(0, Math.min(6, Math.floor(xy[0])))] = Math.max(LO, Math.min(HI, Math.round(xy[1])));
      return { inp };
    },
    goals: [
      { n: { e: "Make Sunday answer all six other days at once", c: "Make index 6 pop all six other indices" }, ok: x => x.end && x.result.every((r, j) => r === 6 - j), by: { inp: { temps: [23, 22, 20, 19, 18, 17, 25] } },
        hint: { e: "All six cards must still lie in the pile on Sunday. So how may the days before it go?", c: "All six indices must still be on the stack at index 6. So how may the values go?" }, how: { e: "From Monday to Saturday each day is colder than the one before, so all six cards wait. Sunday has 25°, more than any of them, and takes them all off.", c: "The values fall from index 0 to 5, so nothing is popped. Then 25 is larger than all of them, and one while loop pops all six." } },
      { n: { e: "Monday waits 6 days, and no other day waits longer than 1", c: "Get res[0] = 6 while all other answers are 0 or 1" }, ok: x => x.end && x.result[0] === 6 && most(x.result.slice(1)) === 1, by: { inp: { temps: [24, 13, 15, 17, 19, 21, 26] } },
        hint: { e: "Only Sunday may be warmer than Monday. And what must the days in between do?", c: "Only index 6 may be larger than temps[0]. And what must the others do?" }, how: { e: "Monday has 24°, and only Sunday is warmer. From Tuesday on, each day is warmer than the one before, so those cards wait only 1 day.", c: "Only 26 is larger than 24, so res[0] is 6. From index 1 on the values rise, so each one is popped by the next: 1." } },
      { n: { e: "Nobody gets an answer, although it doesn't get colder every day", c: "Get only zeros without a strictly falling list" }, ok: x => x.end && x.result.every(r => !r) && x.inp.temps.some((t, i) => i && t === x.inp.temps[i - 1]), by: { inp: { temps: [26, 26, 22, 19, 19, 15, 11] } },
        hint: { e: "What happens to a card when the next day is just as warm?", c: "What happens to an index when the next value is equal?" }, how: { e: "It never gets warmer. But Monday and Tuesday both have 26°, and Thursday and Friday both 19°. Just as warm isn't warmer, so every card waits.", c: "26, 26 and 19, 19 are equal neighbours. The test is <, so equal values pop nothing, and no value ever rises." } },
    ],
    think: ["\"The next bigger one\", \"how many days until\", \"how far can it see\": all these ask for the <b>next greater or smaller</b> item.", "Turn the question around. Don't let each item search ahead. Let each <b>new</b> item answer the ones that wait.", "Need a distance? Keep the <b>position</b> on the stack. You can always look up the value, but not the other way round.", "Decide early what happens with equal values. It's one sign in the code, and it changes the answers."],
    life: ["A weather app that says \"next warmer day: Thursday\".", "In a row of people, a tall person hides the shorter ones in front from everybody further back.", "\"The highest price in 30 days\": to say that, you look back to the last day that was higher."],
    map: [["A day's card on the pile", "An index on <code>stack</code>"], ["The newest card is on top", "<code>stack[-1]</code>"], ["A warmer day answers a card", "<code>j = stack.pop()</code>"], ["How many days that card waited", "<code>res[j] = i - j</code>"], ["No warmer day came", "<code>res</code> keeps its 0"]],
    limit: "A real week isn't over on Sunday: the cards that are left could still get an answer the week after. The program only knows the list it was given.",
    py: ({ temps }) => `days_until_warmer(${JSON.stringify(temps)})`,
  });
})();
// ==== dsa.bst ====
// Binary search tree: campers with ticket numbers follow the signs to the first free spot. The order of arrival decides how long the walks get.
(() => {
  const N = 10, C = x => `<code>${x}</code>`, tents = n => n === 1 ? "1 tent" : n + " tents", nodes = n => n === 1 ? "1 node" : n + " nodes";
  const height = t => t ? 1 + Math.max(height(t.l), height(t.r)) : 0, keys = t => t ? [...keys(t.l), t.k, ...keys(t.r)] : [], shape = t => t ? [t.k, shape(t.l), shape(t.r)] : null;
  const has = (t, k) => !!t && (t.k === k || has(k < t.k ? t.l : t.r, k)), best = n => Math.ceil(Math.log2(n + 1));
  const put = (t, k) => t ? (k < t.k ? { ...t, l: put(t.l, k) } : k > t.k ? { ...t, r: put(t.r, k) } : t) : { k, l: null, r: null };
  const cut = (t, k) => { if (k < t.k) return { ...t, l: cut(t.l, k) }; if (k > t.k) return { ...t, r: cut(t.r, k) }; if (!t.l) return t.r; if (!t.r) return t.l; let m = t.r; while (m.l) m = m.l; return { k: m.k, l: t.l, r: cut(t.r, m.k) }; };
  const middle = L => { if (!L.length) return []; const m = L.length >> 1; return [L[m], ...middle(L.slice(0, m)), ...middle(L.slice(m + 1))]; };
  const spot = (p, side) => ({ e: `${side < 0 ? "Left" : "Right"} of tent ${p}`, c: `${p}.${side < 0 ? "left" : "right"}` });
  const free = t => t ? [...(t.l ? free(t.l) : [[t.k, -1]]), ...(t.r ? free(t.r) : [[t.k, 1]])] : [];
  // walk from the gate: one step for each sign. Returns the last tent passed, or null when k was found
  function walk(s, k, add, ask, lead = "") {
    let t = s.tree, p = null; s.path = []; s.now = k; s.fresh = s.gone = null;
    while (t) {
      s.path.push(t.k);
      const d = k < t.k ? -1 : 1, q = s.path.length === 1 ? ask : null, L = s.path.length === 1 ? lead : "";
      s.cmp = t.k === k ? "" : `${k} ${d < 0 ? "<" : ">"} ${t.k}`;
      if (t.k === k) return { t, found: true };
      const next = d < 0 ? t.l : t.r, side = d < 0 ? "right" : "left", none = !(d < 0 ? t.r : t.l);
      add([2, ...(d < 0 ? [4, 5] : [4, 6, 7])], s, `${L}${k} is ${d < 0 ? "smaller" : "larger"} than ${t.k}, so go ${d < 0 ? "left" : "right"}. ${next ? none ? `There are no tents on the ${side}, so this step rules nobody out.` : `All tents on the ${side} can be ignored.` : "Nobody lives there yet."}`,
        `${L}${C(`${k} ${d < 0 ? "<" : ">"} ${t.k}`)}: go ${d < 0 ? "left" : "right"}. ${next ? none ? `The ${side} subtree is empty, so this comparison rules nothing out.` : `The ${side} subtree can't hold it.` : `${C(`node.${d < 0 ? "left" : "right"}`)} is ${C("None")}.`}`, q);
      p = [t.k, d]; t = next;
    }
    return { p, found: false };
  }
  function arrive(s, k, add, ask, lead = "") {
    const w = walk(s, k, add, ask, lead); if (w.found) return w;
    s.tree = put(s.tree, k); s.fresh = k; s.cmp = ""; s.path.push(k);
    add([2, 3], s, w.p ? `The first free spot is ${w.p[1] < 0 ? "left" : "right"} of ${w.p[0]}. ${k} puts up a tent there with a sign, and nobody else has to move.` : `${lead}${k} is the first camper, so this tent stands right at the gate. Everybody starts their walk here.`,
      w.p ? `${C("node is None")}: here is the place. ${C(`Node(${k})`)} becomes the ${w.p[1] < 0 ? "left" : "right"} child of ${w.p[0]}.` : `${lead}The tree is empty, so ${C(`Node(${k})`)} becomes the root.`);
    return w;
  }
  // "where will the tent stand?": the right free spot, one beside the neighbour in number order, one more
  function where(t, k, n) {
    let p = null, c = t; while (c) { if (c.k === k) return null; p = [c.k, k < c.k ? -1 : 1]; c = k < c.k ? c.l : c.r; }
    if (!p) return null;
    const F = free(t).filter(f => f[0] !== p[0] || f[1] !== p[1]).sort((a, b) => Math.abs(a[0] - k) - Math.abs(b[0] - k) || a[0] - b[0] || a[1] - b[1]).slice(0, 2), o = [...F.slice(0, n % 3), p, ...F.slice(n % 3)];
    return { q: { e: `Camper ${k} comes to the gate. Where will the new tent stand?`, c: `insert(root, ${k}): where does the new node go?` }, opts: o.map(f => spot(...f)), a: o.indexOf(p), why: { e: `Start at the gate and follow every sign: smaller left, larger right. The signs lead to exactly one free spot.`, c: `One comparison per level leads to exactly one empty place. A new node is always a leaf.` } };
  }
  PLAY({
    id: "dsa.bst",
    name: { e: "Find any tent by following the signs", c: "Insert, search and delete in a BST" },
    aim: { e: "See how one rule at every tent leads you straight to the right one.", c: "Insert, search and delete in a BST, and see why its height decides the cost." },
    link: { e: "The camp is a binary search tree (BST): each tent is a node, and its sign is the rule. You only walk one path, so the longest walk, the height, says how long a search can take.", c: "One rule at every node: smaller left, larger right. So each operation follows one path, O(h). In a balanced tree h is about log n, in a chain it is n." },
    story: { e: "The sign at each tent says: smaller ticket numbers go left, larger ones right. Campers stay at the first free spot.", c: "Smaller keys are in the left subtree, larger ones in the right. The <b>height</b> decides how fast every operation is." },
    task: { e: "Find out where each new tent will stand, and how long the walks get.", c: "Say where each new node goes, and what height the tree gets." },
    press: { e: "Press a ticket: that camper arrives, or you visit them if they are here. Press a tent: that camper leaves.", c: "Press a key to insert it, or to walk to it if it's there. Press a node to delete it." },
    watch: { e: "How many tents are on each camper's walk, their own at the end included. Does that grow every time?", c: "How many nodes are on the path of each <code>insert</code>, the new one included. Does that grow every time?" },
    got: { e: "Each sign sends you to one side, and you can forget the other. If every sign splits the camp about in half, all walks are short. In one long line of tents, a step along it rules nobody out, and you may pass them all.", c: "Each comparison leaves only one side to look at, so <code>insert</code>, search and <code>delete</code> follow one path: O(h). The height h is about log n if every key splits the rest evenly, but n if the keys arrive sorted." },
    quiz: { q: { e: "In any camp like this one: what is the quickest way to the camper with the smallest number?", c: "In any binary search tree: what is the quickest way to the smallest key?" },
      opts: [{ e: "From the gate, go left until you can't", c: "Follow node.left until it is None" }, { e: "Go to the tent at the gate", c: "Take the root" }, { e: "Look at all the tents and compare the numbers", c: "Visit all n nodes and keep the smallest" }], a: 0,
      why: { e: "Start at the gate and keep left: everyone smaller than the tent you're at lives further left. The tent at the gate itself can have any number.", c: "On the way left from the root, everything smaller than a node is in its left subtree. So the last node on that path is the smallest: O(h). The root itself can be any key." } },
    start: { order: [7, 3, 10, 5, 4] },
    inputs: [{ k: "order", n: { e: "Tickets in the order they arrive", c: "Keys in insertion order" }, t: "list" }],
    check: ({ order: o }) => o.length && o.length <= N && o.every(x => Number.isInteger(x) && x >= 1 && x <= N) && new Set(o).size === o.length ? "" : `Use different whole numbers from 1 to ${N}.`,
    turn: { inp: { order: [5, 2, 9, 7, 8] }, e: "Other campers: 5 comes first, then 2, 9, 7 and 8. Where will each tent stand?", c: "Other keys: 5, 2, 9, 7, 8. Where does each new node go, and what height do you get?" },
    tries: [
      { n: { e: "In number order", c: "Sorted input" }, inp: { order: [1, 2, 3, 4, 5, 6] } },
      { n: { e: "Middle number first", c: "Middle key first" }, inp: { order: [4, 2, 6, 1, 3, 5] } },
      { n: { e: "Zigzag", c: "Zigzag" }, inp: { order: [1, 8, 2, 7, 3] } },
    ],
    random(r) { const a = [...Array(N)].map((_, i) => i + 1); for (let i = N - 1; i; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return { order: a.slice(0, 3 + Math.floor(r() * 4)) }; },
    hint: { e: "Press a ticket: that camper arrives, or you visit them if they are here. Press a tent: that camper leaves.", c: "Press a key to insert it, or to walk to it if it's there. Press a node to delete it." },
    code: R`def insert(node, key):
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = insert(node.left, key)
    elif key > node.key:
        node.right = insert(node.right, key)
    return node

def delete(node, key):
    if key < node.key:
        node.left = delete(node.left, key)
    elif key > node.key:
        node.right = delete(node.right, key)
    elif node.left is None:
        return node.right
    elif node.right is None:
        return node.left
    else:
        succ = node.right
        while succ.left:
            succ = succ.left
        node.key = succ.key
        node.right = delete(node.right, succ.key)
    return node`,
    run({ order }, add) {
      const s = { tree: null, path: [], now: null, fresh: null, gone: null, asked: [], cmp: "" }; let n = 0;
      add(null, s, `The camp is empty. ${order.length} ${order.length === 1 ? "camper is" : "campers are"} on the way, and ${order[0]} comes first. At every tent, smaller numbers go left and larger ones go right.`, `The tree is empty: ${C("root = None")}. The keys arrive in this order: ${order.join(", ")}.`);
      order.forEach((k, i) => arrive(s, k, add, i > 2 && n < 2 ? where(s.tree, k, ++n) : null));
      const h = height(s.tree), b = best(order.length);
      s.now = null; s.path = []; s.fresh = null;
      add(null, s, `The longest walk passes ${tents(h)}. ${h > b ? `If the same campers had arrived in a better order, it could be only ${b}.` : "No other order of arrival makes it shorter."}`, `Height ${h} for ${nodes(order.length)}${h > b ? `. Another order of the same keys gives ${b}` : ": no order gives less"}. Read from left to right, the keys are sorted.`,
        order.length > 3 ? { q: { e: `${order.length} campers, one simple rule. What decides how long the longest walk is?`, c: "Same keys, same rule. What decides the height of this tree?" }, opts: [{ e: "How big the numbers are", c: "How large the keys are" }, { e: "The order in which they arrived", c: "The insertion order" }, { e: "Only how many campers there are", c: "Only the number of keys" }], a: 1, why: { e: "The first camper gets the spot at the gate, and everybody after that is sent left or right from there.", c: "The first key becomes the root and splits all the others. A bad order gives a long chain." } } : null);
      return shape(s.tree);
    },
    acts: (s, { code }) => { const n = keys(s.tree).length; return [{ k: "asc", n: { e: "Smallest first", c: "Sorted order" }, ic: "sync", off: n < 3 }, { k: "mid", n: { e: "Middle first", c: "Middle first" }, ic: "sync", off: n < 3 }, { k: "clear", n: { e: "Clear camp", c: "root = None" }, ic: "trash", off: !n, more: true }]; },
    act(s, key, add, inp, o) {
      const lead = o && o.skipped ? "The earlier steps were finished first. " : "", k = +key.slice(1), once = (n, q) => { if (!q || s.asked.includes(n)) return null; s.asked.push(n); return q; };
      if (key === "clear") { Object.assign(s, { tree: null, path: [], now: null, fresh: null, gone: null }); return add(null, s, `${lead}Everybody went home. Press a ticket: whoever comes first gets the spot at the gate.`, `${lead}The tree is empty again. The first key you insert becomes the root.`); }
      if (key === "asc" || key === "mid") {
        const K = keys(s.tree), L = key === "asc" ? K : middle(K);
        const was = JSON.stringify(shape(s.tree)); s.tree = L.reduce(put, null);
        const ask = K.length > 3 && key === "asc" && JSON.stringify(shape(s.tree)) !== was ? once("asc", { q: { e: "The same campers come again, but the smallest number first, then the next. What will the camp look like?", c: "The same keys are inserted in sorted order. What shape does the tree get?" }, opts: [{ e: "Neat, with short walks", c: "Balanced: sorted data is ideal" }, { e: "Exactly like before", c: "The same shape: same keys" }, { e: "One long row", c: "A single chain" }], a: 2, why: { e: "Everyone who arrives is larger than all the others, so every sign says \"right\".", c: "Each new key is larger than everything in the tree, so it always goes right. The tree has become a list." } }) : null;
        s.path = []; s.now = s.fresh = s.gone = null; const h = height(s.tree);
        return add(null, s, `${lead}They all came again: ${L.join(", ")}. ${key === "asc" ? `Everybody was sent to the right. The last camper now passes ${tents(h)}, counting their own.` : `The middle number stands at the gate, so each sign halves what is left. No walk is longer than ${h}.`}`, `${lead}Inserted again as ${L.join(", ")}. ${key === "asc" ? `Height ${h} = number of nodes: every operation is O(n).` : `Height ${h}, the smallest possible for ${K.length} keys. AVL and red-black trees keep the height small while you insert.`}`, ask);
      }
      if (key[0] === "t") {
        const w = arrive(s, k, add, has(s.tree, k) ? null : once("where", s.asked.includes("where") ? null : where(s.tree, k, k)), lead);
        if (w.found) { const p = s.path.length; add([2, 4, 6, 8], s, `${p === 1 ? lead : ""}Here is ${k}, after looking at ${tents(p)} of ${keys(s.tree).length}. Finding someone is the same walk as arriving.`, `${p === 1 ? lead : ""}${k} is neither smaller nor larger: found after ${nodes(p)}, and nothing is added. A search takes this same path, O(h).`); }
        else if (height(s.tree) === keys(s.tree).length && height(s.tree) > 4) add(null, s, `This camp is one long line: the walk to the last tent passes everybody. Try "Middle first" and see the difference.`, `The height equals the number of nodes. This tree is no better than a linked list; try "Middle first".`);
        return;
      }
      if (key[0] === "x") {
        if (!has(s.tree, k)) { Object.assign(s, { path: [], now: null, fresh: null, gone: null, cmp: "" }); return add(null, s, `${k} has already left. Press another tent, or press ticket ${k} to bring them back.`, `${k} has already been deleted. Press another node, or insert ${k} again.`); }
        // going down to the node, as delete() does
        let t = s.tree; const L = []; s.path = []; s.fresh = null; s.now = null;
        while (t.k !== k) { s.path.push(t.k); if (k < t.k) { L.push(11, 12); t = t.l; } else { L.push(11, 13, 14); t = t.r; } }
        s.path.push(k); s.gone = k;
        if (t.l && t.r) {
          let m = t.r, W = [m.k]; while (m.l) { m = m.l; W.push(m.k); }
          const under = keys(t.l), pred = under[under.length - 1], O = [m.k, ...[t.r.k, t.l.k, s.tree.k, under[0], keys(t.r).pop()].filter((x, i, a) => x !== m.k && x !== pred && x !== k && a.indexOf(x) === i)].slice(0, 3).sort((a, b) => a - b);
          add([...L, 11, 13, 15, 17], s, `${lead}${k} wants to leave, but there are tents on both sides. Without a sign on this spot, nobody would find them.`, `${lead}${k} has two children, so neither of them can take its place.`);
          s.path = [...s.path, ...W];
          add([20, ...W.slice(1).flatMap(() => [21, 22]), 21], s, `Go right once, then left as far as you can. ${m.k} is the next higher number after ${k}, so it can take over this spot.`, `One step right, then left to the end: ${m.k} is the smallest key in the right subtree, the in-order successor.`,
            O.length > 1 ? once("succ", { q: { e: `Who can move to the spot of ${k}, so that all other signs stay right?`, c: `Which key can replace ${k} without breaking the rule?` }, opts: O.map(x => ({ e: "Camper " + x, c: "Key " + x })), a: O.indexOf(m.k), why: { e: `Everyone on the left must be smaller, everyone else on the right larger. Of these, only ${m.k} fits.`, c: `It must be larger than the whole left subtree and smaller than the rest of the right one. ${m.k} is the next key in sorted order.` } }) : null);
          const tail = m.k === t.r.k ? [11, 13, 15, 16] : [11, 12, 11, 13, 15, 16];
          s.tree = cut(s.tree, k); s.path = [m.k]; s.gone = null; s.fresh = m.k;
          add([23, 24, ...tail, 25], s, `${m.k} moved up, and its old spot was easy to close. Everyone on the left is still smaller, everyone on the right still larger.`, `${C("node.key = succ.key")}, then the old ${m.k} is deleted. It had no left child, so that is the easy case.`);
        } else {
          const kid = t.l || t.r, up = s.path[s.path.length - 2];
          add([...L, 11, 13, 15], s, kid ? `${lead}${k} leaves. There are tents on only one side of it.` : `${lead}${k} leaves. No tent stands behind it.`, kid ? `${lead}${k} has one child: ${kid.k}.` : `${lead}${k} is a leaf: both children are ${C("None")}.`);
          s.tree = cut(s.tree, k); s.path = kid ? [kid.k] : []; s.gone = null; s.now = null;
          add(t.l ? [17, 18] : [16], s, kid ? `${kid.k} and everybody behind it move up together. ${up ? `They were all on the same side of ${up}, so its sign is still right.` : "Now the walk starts at " + kid.k + "."}` : `Nobody needs that spot, so it's free again.${s.tree ? "" : " The camp is empty."}`, kid ? `The whole subtree of ${kid.k} takes the place of ${k}. ${up ? `It stays on the same side of ${up}, so the rule still holds.` : `${kid.k} is the new root.`}` : `The function returns ${C("None")}, and ${up ? `the parent ${up} loses this child` : "the tree is empty"}.`);
        }
      }
    },
    draw(s, { code }) {
      const K = keys(s.tree), h = height(s.tree), dy = Math.min(48, (code ? 164 : 149) / Math.max(1, h - 1)), nd = [], ed = [], P = new Set(s.path), cur = s.path[s.path.length - 1];
      const go = (t, d, p) => { if (!t) return; nd.push({ k: t.k, x: 24 + (t.k - 1) * 34.6, y: 24 + d * dy, v: t.k, r: 17, pic: code ? undefined : "tent", box: !code, bw: 32, pw: 32, tap: "x" + t.k, lbl: code ? `Delete ${t.k}` : `Tent ${t.k}: this camper leaves`, sub: code && t.k === cur && s.cmp ? s.cmp : undefined, cls: t.k === s.gone ? "bad" : t.k === s.fresh ? "ok" : t.k === cur ? "on" : P.has(t.k) ? "seen" : "" }); if (p) ed.push({ a: p, b: t.k, k: "to" + t.k, cls: P.has(p) && P.has(t.k) ? "seen" : "" }); go(t.l, d + 1, t.k); go(t.r, d + 1, t.k); };
      go(s.tree, 0, null);
      const box = k => { const here = K.includes(k); return { v: k, tap: "t" + k, cls: k === s.now ? "on" : here ? "seen" : "", lbl: here ? (code ? `Search for ${k}` : `Visit camper ${k}`) : code ? `Insert ${k}` : `Camper ${k} arrives` }; };
      return [
        { t: "graph", k: "g", can: code ? "Press a node to delete it" : "Press a tent: this camper leaves", h: 205, mw: 480, nodes: nd.length ? nd : [{ k: "gate", x: 180, y: code ? 24 : 34, v: code ? "None" : "gate", box: true, pic: code ? undefined : "gate", cls: "wait" }], edges: ed, alt: K.length ? "A tree of " + K.length + (code ? " nodes" : " tents") : code ? "An empty tree" : "An empty camp" },
        { t: "grid", k: "t", half: true, can: code ? "Press a key to insert or find it" : "Press a ticket to call that camper", cap: code ? "Keys (tinted: in the tree)" : "Tickets (tinted: already here)", cells: [[1, 2, 3, 4, 5].map(box), [6, 7, 8, 9, 10].map(box)] },
        { t: "vars", k: "v", half: true, more: true, items: [[code ? "height" : "longest walk", h, h > best(K.length) + 1 ? "bad" : ""], ["best possible", best(K.length)]] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "With 4 tents or more: get 8 to the gate, using only tickets and tents", c: "With 4 nodes or more: make 8 the root, only by insert and delete" }, ok: x => !!x.s.tree && x.s.tree.k === 8 && x.inp.order[0] !== 8 && keys(x.s.tree).length > 3 && !x.acts.some(a => ["asc", "mid", "clear"].includes(a)), by: { acts: ["t8", "x7"] },
        hint: { e: "When a camper with tents on both sides leaves, who takes over the spot?", c: "When a node with two children is deleted, which key replaces it?" }, how: { e: "It lets 8 arrive, and then 7 leaves. There are tents on both sides of 7, so the next higher number takes over that spot, and that is 8.", c: "It inserts 8 and deletes 7. The root has two children, so its in-order successor takes its place, and that is 8." } },
      { n: { e: "Place 7 campers so that no walk is longer than 3, without \"Middle first\"", c: "Insert 7 keys with height 3, without \"Middle first\"" }, ok: x => keys(x.s.tree).length === 7 && height(x.s.tree) === 3 && !x.acts.includes("mid"), by: { inp: { order: [4, 2, 6] }, acts: ["t1", "t3", "t5", "t7"] },
        hint: { e: "Which camper must come first, so that 3 numbers go left and 3 go right?", c: "Which key must come first, so that 3 keys go left and 3 go right?" }, how: { e: "It starts with 4, then come 2 and 6, and then 1, 3, 5 and 7. Each sign splits the rest in half, so nobody passes more than 3 tents.", c: "4 is the root, then 2 and 6, then 1, 3, 5 and 7. Each key splits the rest in half, so the height is 3." } },
      { n: { e: "6 tents in one single line that has at least one left turn and one right turn", c: "A chain of 6 nodes that uses both left and right" }, ok: x => { let t = x.s.tree, l = 0, r = 0, n = 0; while (t) { n++; if (t.l && t.r) return false; if (t.l) l++; if (t.r) r++; t = t.l || t.r; } return n >= 6 && l > 0 && r > 0; }, by: { inp: { order: [1, 10, 2] }, acts: ["t9", "t3", "t8"] },
        hint: { e: "Start with a very small number, then a very large one. Which numbers can come next?", c: "Start with a very small key, then a very large one. Which keys can come next?" }, how: { e: "It takes 1, 10, 2, 9, 3, 8. Each new number lies between the last two, so the signs send it right, left, right, left, always to the end of the line.", c: "1, 10, 2, 9, 3, 8: each new key lies between the last two, so it always becomes the only child of the last node, right and left in turn." } },
    ],
    think: ["A tree with this rule is <b>binary search with links</b>. You search quickly, and you can also add and remove without moving everything.", "Always ask about the <b>height</b>. O(log n) is only true while the tree stays balanced.", "To check a tree, compare every node with <b>all</b> signs above it, not only with its parent. Pass the allowed range down.", "Do you need the values in order, or the k-th smallest? Walk left, node, right."],
    life: ["Databases find a row through a B-tree: the same idea, with many keys in each node.", "Sorted maps in Java (<code>TreeMap</code>) and in many C++ libraries (<code>std::map</code>) are red-black trees.", "Finding a word in a paper dictionary: open it, compare, and forget one side."],
    map: [["A tent with its number", "A <code>Node</code> with its <code>key</code>"], ["The tent at the gate", "The root"], ["Smaller left, larger right", "<code>key &lt; node.key</code>"], ["The first free spot", "<code>node is None</code>"], ["The longest walk", "The height h: every operation is O(h)"], ["The next higher number moves up", "The in-order successor"]],
    limit: "Real campers would choose a spot by the view, and a few long walks don't matter with 10 tents. With a million keys, a balanced tree needs about 20 comparisons and a chain up to a million.",
    pre: `class Node:
    def __init__(self, key): self.key, self.left, self.right = key, None, None
def shape(n): return [n.key, shape(n.left), shape(n.right)] if n else None
def keys(n): return keys(n.left) + [n.key] + keys(n.right) if n else []
def middle(L): return [L[len(L) // 2]] + middle(L[:len(L) // 2]) + middle(L[len(L) // 2 + 1:]) if L else []
def again(L):
    root = None
    for k in L: root = insert(root, k)
    return root`,
    out: R => shape(R.steps[R.steps.length - 1].s.tree),
    py: ({ order }, acts) => ["root = None", ...order.map(k => `root = insert(root, ${k})`), ...acts.map(a => a === "clear" ? "root = None" : a === "asc" ? "root = again(keys(root))" : a === "mid" ? "root = again(middle(keys(root)))" : a[0] === "t" ? `root = insert(root, ${a.slice(1)})` : `if ${a.slice(1)} in keys(root): root = delete(root, ${a.slice(1)})`), "RESULT = shape(root)"].join("\n"),
  });
})();
// ==== dsa.heap ====
// Binary heap: an emergency room's board of cards. A new card climbs, the last card fills the top and sinks; tree and list move together.
(() => {
  const MAX = 12, TRAY = [4, 15, 24, 33, 60, 90], C = x => `<code>${x}</code>`, up = i => (i - 1) >> 1, people = n => n === 1 ? "1 patient" : n + " patients";
  const levels = n => n ? Math.floor(Math.log2(n)) + 1 : 0;
  function push(s, v, add, ask, lead = "") {
    const h = s.heap; let i = h.length, n = 0; h.push({ v, id: s.ids++ });
    Object.assign(s, { now: h[i].id, other: null, mark: "on", last: { op: "push", v, swaps: 0 } });
    const p = up(i), stay = !i || h[p].v <= v;
    add(stay ? [2, 3, 4] : [2, 3], s, !i ? `${lead}Nobody else is waiting, so ${v} is at the top at once.` : `${lead}${v} gets the next free place, under ${h[p].v}. ${stay ? `${h[p].v === v ? "They are equally urgent" : `${h[p].v} is more urgent`}, so the card stays here.` : `But ${v} is more urgent than ${h[p].v}, so it can't stay below.`}`,
      !i ? `${lead}${C("heap.append(" + v + ")")}: it's at index 0, so there is no parent to compare with.` : `${lead}${C(`heap.append(${v})`)} puts it at index ${i}. Its parent is at (${i} - 1) // 2 = ${p}, and ${v} &lt; ${h[p].v} is ${stay ? "false: done" : "true"}.`);
    while (i && h[i].v < h[up(i)].v) {
      const q = up(i), was = h[q].v; [h[i], h[q]] = [h[q], h[i]]; s.other = h[i].id; i = q; s.last.swaps = ++n;
      const over = i ? h[up(i)].v : null, stop = !i || over <= v;
      add(stop ? [4, 5, 6, 7, 4] : [4, 5, 6, 7], s, `${v} changes places with ${was}. ${!i ? `Now it's at the top, after ${n === 1 ? "one swap" : n + " swaps"} with ${people(h.length)} on the board.` : stop ? `Above it is ${over} now, and that one is at least as urgent. So it stops here.` : `Above it is ${over} now, and that is less urgent too.`}`,
        `Swap with the parent; ${C("i")} is now ${i}. ${!i ? "At index 0 the loop ends: one swap per level at most, O(log n)." : stop ? `The parent ${over} is not larger, so the loop ends.` : `The parent ${over} is larger, so it goes on.`}`, n === 1 ? ask : null);
    }
  }
  function pop(s, add, ask1, ask2, lead = "") {
    const h = s.heap, top = h[0]; let i = 0, n = 0;
    Object.assign(s, { now: top.id, other: null, mark: "ok", last: { op: "pop", v: top.v, swaps: 0 } });
    add([10], s, `${lead}${top.v} is called. No searching: the most urgent card is always at the top.`, `${lead}${C("top = heap[0]")} is ${top.v}, the minimum. ${C("heap.pop()")} takes the last item off the end of the list, which is cheap.`);
    s.out.push(top.v); const last = h.pop();
    if (!h.length) { Object.assign(s, { now: null, mark: "on" }); add([11, 13, 14, 22], s, "That was the only card. The board is empty now.", "The list is empty, so there is nothing to repair."); return; }
    h[0] = last; Object.assign(s, { now: last.id, mark: "on" });
    const small = i => { const c = 2 * i + 1; return c >= h.length ? -1 : c + 1 < h.length && h[c + 1].v < h[c].v ? c + 1 : c; };
    const look = i => { const c = small(i); return [14, ...(c < 0 ? [] : [15, 16, ...(c === 2 * i + 2 ? [17] : []), 18, ...(h[i].v <= h[c].v ? [19] : [])])]; };
    let c = small(0), stay = c < 0 || last.v <= h[c].v;
    add([11, 12, 13, ...look(0), ...(stay ? [22] : [])].filter((x, i, a) => !(x === 18 && !stay)), s, `The last card, ${last.v}, jumps to the top, so the board has no hole. ${stay ? c < 0 ? "No other card is left." : "It's more urgent than the cards below, or just as urgent, so it may stay." : "It doesn't belong there, so now it has to sink."}`,
      `${C("heap[0] = " + last.v)} keeps the list without gaps. ${stay ? "No child is smaller, so the rule holds already." : "But a child is smaller, so it must sift down."}`, ask1 && h.length > 2 ? { q: { e: `${top.v} leaves, so the top is free. Which card should fill it first?`, c: `${top.v} is taken out, so index 0 is free. Which item goes there first?` }, opts: [{ e: "The left one of the two cards below it", c: "heap[1]" }, { e: "The most urgent card that is left", c: "The smallest that is left, found by a scan" }, { e: "The very last card", c: "The last item in the list" }], a: 2, why: { e: "Taking the last one leaves no hole in the board. It probably lands too high, but that is quickly repaired.", c: "Only removing the last item keeps the tree complete, with no gap in the list. Sifting down repairs the order." } } : null);
    while (!stay) {
      const L = h[2 * i + 1], Rt = h[2 * i + 2], b = h[c].v, both = Rt && L.v !== Rt.v, before = look(i);
      const q = ask2 && !n && both ? { q: { e: `${last.v} must sink. Below it are ${L.v} and ${Rt.v}. Which one moves up?`, c: `${last.v} is at index 0, its children are ${L.v} and ${Rt.v}. Which one does it swap with?` }, opts: [L.v, Rt.v, { e: "Either one is fine", c: "Either one works" }], a: b === L.v ? 0 : 1, why: { e: `The one that moves up will sit above the other one, so it has to be the more urgent of the two.`, c: `The new parent must be ≤ the other child. With ${Math.max(L.v, Rt.v)} on top, ${b} would sit below a larger value.` } } : null;
      [h[i], h[c]] = [h[c], h[i]]; s.other = h[i].id; s.last.swaps = ++n; i = c;
      c = small(i); stay = c < 0 || last.v <= h[c].v;
      add([...(n > 1 ? before : [18]), 20, 21, ...(stay ? [...look(i), 22] : [])], s, `${b} moves up${both && n === 1 ? `, because it's the more urgent of the two` : ""}, and ${last.v} sinks. ${stay ? c < 0 ? "Nothing hangs below it any more. Everything is in order again." : "Nobody below it is more urgent. Everything is in order again." : "There is still a more urgent card below."}`,
        `Swap with the smaller child ${b}; ${C("i")} is now ${i}. ${stay ? c < 0 ? `2 * ${i} + 1 is past the end, so the loop ends.` : "Its children aren't smaller, so break." : "A child is still smaller, so it goes on."}`, q);
    }
  }
  PLAY({
    id: "dsa.heap",
    name: { e: "Who is next in the emergency room?", c: "A min-heap: push and pop" },
    aim: { e: "See how a board always knows who is most urgent, without sorting everybody.", c: "Follow push and pop in a min-heap, and count the swaps." },
    link: { e: "The board is a heap, used as a priority queue. Only the top is certain. Each change repairs a single path, about 20 swaps for a million patients: O(log n).", c: "Every parent is ≤ its children, so heap[0] is the minimum: O(1) to read. push and pop repair one path: O(log n). Use it when you need the smallest again and again." },
    story: { e: "Each patient gets a card. A smaller number is more urgent, and no card may hang above a more urgent one.", c: "Every parent is ≤ its children, so the minimum is at index 0. The children of <code>i</code> are at <code>2i+1</code> and <code>2i+2</code>." },
    task: { e: "Find out how far each new card climbs, and what happens when the top one leaves.", c: "Say how far each new item climbs, and what pop has to repair." },
    press: { e: "Press a number in the bottom row: that patient arrives. Press the top card to call that patient.", c: "Press a number in the bottom row to push it. Press the root to pop it." },
    watch: { e: "How many places a card moves up or down, compared with how many cards hang on the board.", c: "How many swaps each <code>push</code> and <code>pop</code> needs, compared with <code>len(heap)</code>." },
    got: { e: "The board keeps only the order it needs: no card hangs above a more urgent one. So the next patient is always at the top. When a card comes or goes, cards change places along one path only, and all the others stay.", c: "A heap keeps one rule: every parent is ≤ its children. So reading the minimum is O(1). <code>push</code> and <code>pop</code> repair the rule along a single path between root and leaf, which takes O(log n) swaps." },
    quiz: { q: { e: "All numbers on the board are different. Where can the second most urgent card hang?", c: "All items in a min-heap are different. Where can the second smallest be?" },
      opts: [{ e: "Directly below the top, on the left only", c: "Only at index 1" }, { e: "Anywhere except at the top", c: "At any index except 0" }, { e: "Directly below the top, on either side", c: "At index 1 or 2" }], a: 2,
      why: { e: "Only a more urgent card may hang above it, and there is just one: the top card. So it hangs directly below the top. Left or right depends on who came when.", c: "Its parent has to be smaller, and only the minimum is. So its parent is the root, and it is at index 1 or 2. A heap doesn't say which of two children is the smaller one." } },
    start: { first: [20, 35, 12, 50, 8] },
    inputs: [{ k: "first", n: { e: "Patients who arrive, in this order", c: "Pushed at the start, in this order" }, t: "list" }],
    check: ({ first: f }) => f.length && f.length <= 8 && f.every(x => Number.isInteger(x) && x >= 1 && x <= 99) ? "" : "Give 1 to 8 whole numbers from 1 to 99.",
    turn: { inp: { first: [30, 45, 18, 60, 25, 10] }, e: "Six other patients arrive, and then one is called. Which cards climb, and which one sinks?", c: "Six other numbers are pushed, then one is popped. Which ones swap, and how often?" },
    tries: [
      { n: { e: "Always more urgent", c: "Falling numbers" }, inp: { first: [70, 60, 50, 40, 30, 20] } },
      { n: { e: "Less urgent each time", c: "Rising numbers" }, inp: { first: [10, 20, 30, 40, 50, 60] } },
      { n: { e: "Two the same", c: "Equal numbers" }, inp: { first: [30, 12, 30, 12] } },
    ],
    random: r => ({ first: [...Array(3 + Math.floor(r() * 5))].map(() => 1 + Math.floor(r() * 99)) }),
    hint: { e: "Press a number in the bottom row: a new patient arrives. Press the top card to call that patient. Try another card too.", c: "Press a number to push it. Press the root to pop it. Press another node to see why that doesn't work." },
    code: R`def push(heap, x):
    heap.append(x)
    i = len(heap) - 1
    while i > 0 and heap[i] < heap[(i - 1) // 2]:
        p = (i - 1) // 2
        heap[i], heap[p] = heap[p], heap[i]
        i = p

def pop(heap):
    top, last = heap[0], heap.pop()
    if heap:
        heap[0] = last
    i = 0
    while 2 * i + 1 < len(heap):
        c = 2 * i + 1
        if c + 1 < len(heap) and heap[c + 1] < heap[c]:
            c += 1
        if heap[i] <= heap[c]:
            break
        heap[i], heap[c] = heap[c], heap[i]
        i = c
    return top`,
    run({ first }, add) {
      const s = { heap: [], out: [], ids: 0, now: null, other: null, mark: "on", last: null }; let asked = false;
      add(null, s, `The board is empty. ${first.length === 1 ? `One patient is coming, with number ${first[0]}.` : `${first.length} patients are coming, and ${first[0]} is the first.`} A smaller number is more urgent.`, `${C("heap = []")}. We push ${first.join(", ")}${first.length > 1 ? ", then pop once" : ""}.`);
      first.forEach((v, i) => {
        const h = s.heap, n = h.length, p = n ? h[up(n)].v : 0, climbs = n > 2 && v < p, top = climbs && v < h[0].v;
        const ask = climbs && !asked ? { q: { e: `${v} can't stay at the bottom. How does its card find the right place?`, c: `${v} was appended at the end. How does it find its place?` }, opts: [{ e: "It is compared with every card on the board", c: "It is compared with every item" }, { e: "It swaps with the card above, as long as that one is less urgent", c: "It swaps with its parent while the parent is larger" }, { e: "It goes to the top, and all others move down one place", c: "It goes to index 0 and the rest shifts by one" }], a: 1, why: { e: `Only the cards on the way up matter. Even with a million patients that would be about 20 cards.`, c: "Only the path to the root can break the rule: about log2(n) comparisons. Shifting the list would be O(n)." } } : null;
        if (ask) asked = true;
        push(s, v, add, ask);
      });
      if (first.length > 1) pop(s, add, true, true);
      const h = s.heap.map(x => x.v), odd = h.findIndex((x, i) => i && x < h[i - 1]);
      Object.assign(s, { now: null, other: null, last: null });
      add(null, s, `${h.length > 2 && odd > 0 ? `Only the top is sure to be the most urgent. The rest is not in order: read row by row, ${h[odd - 1]} comes before ${h[odd]}.` : "The top card is always the most urgent one."}`, `${C("heap")} is [${h.join(", ")}]. ${h.length > 2 && odd > 0 ? `It isn't sorted: ${h[odd - 1]} comes before ${h[odd]}. ` : ""}A heap only promises that ${C("heap[0]")} is the minimum.`);
      return [s.heap.map(x => x.v), s.out];
    },
    acts: s => [{ k: "pop", n: { e: "Call the next", c: "pop(heap)" }, ic: "speak", off: !s.heap.length }],
    act(s, key, add, inp, o) {
      const lead = o && o.skipped ? "The earlier steps were finished first. " : "", quiet = () => Object.assign(s, { now: null, other: null, mark: "on", last: null });
      if (key === "pop") return pop(s, add, false, s.out.length === 2, lead);
      const v = +key.slice(1);
      if (key[0] === "p") {
        if (s.heap.length >= MAX) { quiet(); return add(null, s, `All ${MAX} chairs are taken. Call the next patient first, then ${v} can come in.`, `This picture has room for ${MAX} items. Pop one first, then push ${v}.`); }
        return push(s, v, add, null, lead);
      }
      const i = s.heap.findIndex(x => x.id === v); quiet();
      if (i < 1) return add(null, s, "That patient has already been called. Press the top card, or let someone new arrive.", "That item has already been popped. Press the root, or push a new number.");
      s.now = s.heap[i].id; s.mark = "bad";
      add(null, s, `${lead}${s.heap[i].v} has to wait: ${s.heap[0].v} at the top is ${s.heap[0].v === s.heap[i].v ? "just as urgent and hangs higher" : "more urgent"}. Call the top card, or let someone new arrive.`, `${lead}A heap gives you only ${C("heap[0]")} quickly. ${s.heap[i].v} is at index ${i}, but without the picture you'd have to scan the whole list to find it.`);
    },
    draw(s, { code }) {
      const h = s.heap, n = h.length, L = Math.max(3, levels(n)), pos = i => { const l = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** l; return [360 * (k + .5) / 2 ** l, 24 + l * 50]; };
      const cls = x => x.id === s.now ? s.mark : x.id === s.other ? "seen" : "", last = s.out[s.out.length - 1];
      const doc = code ? [] : [{ k: "doc", x: 40, y: 26, pic: "doctor", pw: 44, lab: "right", v: last === undefined ? "doctor" : "sees " + last }];
      return [
        n ? { t: "graph", k: "g", can: code ? "Press the root to pop it" : "Press the top card to call that patient", h: (code ? 60 : 48) + (L - 1) * 50, mw: 460, cap: code ? "heap as a tree, with the index under each item" : "The board", alt: `Tree of ${n} cards, ${h[0].v} at the top`, nodes: doc.concat(h.map((x, i) => ({ k: x.id, x: pos(i)[0], y: pos(i)[1], r: 18, v: x.v, sub: code ? i : undefined, tap: "n" + x.id, lbl: i ? (code ? `${x.v} at index ${i}` : `Card ${x.v}`) : code ? `Pop ${x.v}` : `Call ${x.v}`, cls: cls(x) }))), edges: h.slice(1).map((x, j) => ({ k: "s" + (j + 1), a: h[up(j + 1)].id, b: x.id, cls: [x.id, h[up(j + 1)].id].every(q => q === s.now || q === s.other) ? "on" : "" })) }
          : { t: "graph", k: "g", h: 148, mw: 460, cap: code ? "heap as a tree" : "The board", alt: "An empty board", nodes: [...doc, { k: "none", x: 180, y: 24, v: code ? "[]" : "empty", box: true, cls: "wait" }] },
        { t: "cells", k: "row", more: true, idx: code, cap: code ? "heap: the real list, with its indices" : "The same cards in a row, level by level", items: h.map(x => ({ k: x.id, v: x.v, cls: cls(x) })), empty: code ? "[]" : "no cards" },
        { t: "cells", k: "new", can: code ? "Press a number to push it" : "Press a patient to let them arrive", cap: code ? "push(heap, x)" : "Who arrives? (smaller = more urgent)", items: TRAY.map(v => ({ k: "p" + v, v, pic: code ? undefined : "person", tap: "p" + v, lbl: code ? `Push ${v}` : `Patient with number ${v} arrives` })) },
        { t: "vars", k: "out", more: true, items: [[code ? "popped" : "called so far", s.out.length ? (s.out.length > 6 ? "… " : "") + s.out.slice(-6).join(", ") : code ? "nothing" : "nobody"]] },
      ];
    },
    tap: (k, s) => ({ act: s.heap.length && k === "n" + s.heap[0].id ? "pop" : k }),
    goals: [
      { n: { e: "Let a new patient climb from the lowest level to the top with 3 swaps", c: "Push an item that is swapped 3 times on its way to index 0" }, ok: x => !!x.s.last && x.s.last.op === "push" && x.s.last.swaps === 3, by: { acts: ["p60", "p90", "p60", "p4"] },
        hint: { e: "3 swaps need 4 levels. How many cards must hang on the board before the last one comes?", c: "3 swaps need 4 levels. How many items must be there before the last push?" }, how: { e: "It lets 60, 90 and 60 arrive, so 7 cards fill three levels. Then 4 starts on the fourth level. It's more urgent than every card on its way up.", c: "It pushes 60, 90 and 60, so 7 items fill three levels. Then 4 lands at index 7 and is smaller than every parent on its way." } },
      { n: { e: "Get 6 cards or more into perfect order: small to large, read row by row from the top", c: "Make the list fully sorted, with 6 items or more" }, ok: x => x.acts.length > 0 && x.s.last !== null && x.s.heap.length >= 6 && x.s.heap.every((q, i, a) => !i || a[i - 1].v <= q.v), by: { acts: ["pop", "pop", "pop", "pop", ...TRAY.map(v => "p" + v)] },
        hint: { e: "What happens to the cards if each new patient is less urgent than all the others?", c: "What happens if each new item is larger than all the others?" }, how: { e: "It calls everyone first. Then 4, 15, 24, 33, 60 and 90 arrive. Each one is less urgent than all before, so no card climbs and the order stays.", c: "It pops everything, then pushes 4, 15, 24, 33, 60 and 90. No item is smaller than its parent, so nothing is swapped." } },
      { n: { e: "Call someone, so that the card that fills the top sinks 3 levels", c: "Pop so that the moved item is swapped 3 times" }, ok: x => !!x.s.last && x.s.last.op === "pop" && x.s.last.swaps === 3, by: { inp: { first: [10, 20, 60, 30, 50, 70, 80, 40] }, acts: ["p60", "p90", "pop"] },
        hint: { e: "You need 4 levels after the call, and a card in the last place that is less urgent than all others.", c: "You need 4 levels after the pop, and a very large item at the end." }, how: { e: "9 cards hang on 4 levels, and 90 is in the last place. When 20 is called, 90 jumps to the top. Everyone is more urgent, so it sinks 3 times.", c: "9 items fill 4 levels, and 90 is the last one. After pop it moves to index 0. It's the largest, so it's swapped down 3 times." } },
    ],
    think: ["Do you need the smallest or largest <b>again and again</b>, while new items keep coming? That's a heap.", "\"The k largest\": keep a min-heap of only k items. Its top is the gatekeeper, and a new item must beat it to get in.", "A heap is <b>not sorted</b>. If you need everything in order once, just sort.", "In Python, <code>heapq</code> has the smallest on top. For the largest, push negative numbers."],
    life: ["Emergency rooms see the most urgent patient first, not the one who came first.", "Route planners always go on from the closest place they haven't finished (Dijkstra's algorithm).", "Programs with many timers often keep them in a heap: the next one to ring is on top."],
    map: [["A card with its number", "An item in <code>heap</code>"], ["The card above", "The parent, index <code>(i - 1) // 2</code>"], ["The two cards below", "The children, <code>2 * i + 1</code> and <code>2 * i + 2</code>"], ["A new card climbs", "<code>push</code>: sift up, O(log n)"], ["The last card fills the top and sinks", "<code>pop</code>: sift down, O(log n)"], ["The top card", "<code>heap[0]</code>, the minimum"]],
    limit: "Real emergency rooms use a few levels of urgency, check patients again while they wait, and go by arrival time when two are equally urgent. A plain heap doesn't keep that order: for ties you add a counter.",
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.heap.map(x => x.v), s.out]; },
    py: ({ first }, acts) => ["heap, out = [], []", ...first.map(v => `push(heap, ${v})`), ...(first.length > 1 ? ["out.append(pop(heap))"] : []), ...acts.filter(a => a[0] !== "n").map(a => a === "pop" ? "out.append(pop(heap))" : `len(heap) < ${MAX} and push(heap, ${a.slice(1)})`), "RESULT = [heap, out]"].join("\n"),
  });
})();
// ==== dsa.topo ====
// Topological sort: cooking dinner. Arrows say what comes first; a task is ready when nothing is left in front of it. Turning an arrow round can make a loop.
(() => {
  const POS = { Wash: [38, 38], Boil: [38, 130], Table: [38, 222], Chop: [134, 38], Pasta: [134, 130], Fry: [228, 38], Mix: [312, 130], Eat: [228, 222] };
  const PIC = { Wash: "tap", Boil: "pan", Chop: "knife", Fry: "fire", Mix: "bowl", Eat: "people", Table: "table" };
  const TASKS = ["Wash", "Boil", "Table", "Chop", "Pasta", "Fry", "Mix", "Eat"];
  const PAIRS = ["Wash-Chop", "Boil-Pasta", "Chop-Fry", "Pasta-Fry", "Fry-Mix", "Pasta-Mix", "Mix-Eat", "Table-Eat", "Chop-Boil"];
  const START = PAIRS.slice(0, 8), flip = r => r.split("-").reverse().join("-");
  // each pair of cards has one arrow, the arrow turned round, or none
  const now = (rules, p) => rules.includes(p) ? p : rules.includes(flip(p)) ? flip(p) : null;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cd = x => `<code>${x}</code>`, is = L => L.length > 1 ? "are" : "is";
  const into = (rules, t) => rules.map(r => r.split("-")).filter(r => r[1] === t).map(r => r[0]);
  // walk backwards through what is stuck until a task comes round again: that is the loop
  const loopOf = (rules, stuck) => { const seen = []; let t = stuck[0]; while (!seen.includes(t)) { seen.push(t); t = into(rules, t).find(x => stuck.includes(x)); } return seen.slice(seen.indexOf(t)); };
  PLAY({
    id: "dsa.topo",
    name: { e: "What do you do first when cooking dinner?", c: "Kahn's algorithm: count what comes before" },
    aim: { e: "Find an order in which every task comes after all it needs, and see when there is none.", c: "Order dependent tasks with Kahn's algorithm, and detect a cycle." },
    link: { e: "An order that respects every arrow is a topological order. The number on a card is its in-degree. Start what is at 0, then count down: that's Kahn's algorithm.", c: "The in-degree counts what must still come before. Take the nodes at 0, lower their neighbours, repeat: O(V + E). If order is shorter than tasks, there's a cycle." },
    story: ({ rules }) => ({ e: "Pasta with fried vegetables tonight. " + (rules.includes("Pasta-Fry") ? "There is only one hot plate, so the pasta must be done before you fry." : rules.includes("Fry-Pasta") ? "There is only one hot plate, and the frying comes first." : "There are two hot plates, so you can boil and fry at the same time."), c: "Tasks are nodes, and <code>a → b</code> means a before b. A node's <b>in-degree</b> is the number of edges that still point to it." }),
    task: { e: "Find out which task can start next, and whether every number gets down to 0.", c: "Say which node reaches in-degree 0 next, and whether every node gets there." },
    press: { e: "Press an arrow to turn it round or remove it, a line without a tip to add one, a card with a 0 to start there.", c: "Press an edge to reverse or remove it, a line without a tip to add one, a node with indeg 0 to put it first." },
    watch: { e: "The small number on each card. Does every number get down to 0?", c: "<code>indeg</code> of each node. Does every one get down to 0?" },
    got: { e: "Count the arrows that come in at each task. With 0 it can start, and once it's done, its own arrows are gone. So more tasks get to 0. If tasks are left and none is at 0, some wait for each other in a circle.", c: "<code>indeg</code> counts the edges that still come in. A node at 0 joins <code>queue</code>, and each finished node lowers the ones behind it. If <code>order</code> comes out too short, the rest is in a cycle or behind one." },
    quiz: { q: { e: "As many friends help as you like, and each task takes equally long. What decides when dinner is ready?", c: "All ready tasks run at the same time, one round each. What decides the number of rounds?" },
      opts: [{ e: "The longest chain of arrows", c: "The longest path" }, { e: "How many tasks there are in all", c: "The number of nodes" }, { e: "How many arrows there are in all", c: "The number of edges" }], a: 0,
      why: { e: "Tasks that don't wait for each other can be done at the same time. In a chain, each task has to wait for the one before, however many friends help.", c: "Each round takes every node at in-degree 0. The nodes on a path need one round each, so the longest path sets the number. The fewest semesters for a set of courses is found in the same way." } },
    start: { tasks: TASKS, rules: START },
    turn: { inp: { tasks: TASKS, rules: ["Wash-Chop", "Chop-Boil", "Boil-Pasta", "Chop-Fry", "Fry-Pasta", "Fry-Mix", "Pasta-Mix", "Mix-Eat", "Table-Eat"] }, e: "Two new rules: chop before you boil, and fry before you make the pasta. What can start when?", c: "Two edges are new: Chop → Boil and Fry → Pasta. Which node joins the queue when?" },
    tries: [
      { n: { e: "Rules that clash", c: "A cycle of four" }, inp: { tasks: TASKS, rules: START.map(r => r === "Chop-Fry" ? "Fry-Chop" : r).concat("Chop-Boil") } },
      { n: { e: "Two hot plates", c: "Without Pasta → Fry" }, inp: { tasks: TASKS, rules: START.filter(r => r !== "Pasta-Fry") } },
      { n: { e: "Set the table first", c: "Table first in tasks" }, inp: { tasks: ["Table", ...TASKS.filter(t => t !== "Table")], rules: START } },
    ],
    random(r) { const T = TASKS.slice(); for (let i = 7; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [T[i], T[j]] = [T[j], T[i]]; } return { tasks: T, rules: PAIRS.map(p => { const x = r(); return x < .68 ? p : x < .84 ? flip(p) : null; }).filter(Boolean) }; },
    hint: { e: "Press an arrow to turn it round. Press it again to remove it, and once more to bring it back. Press a card that waits for nothing to start with it.", c: "Press an edge: it turns round, then goes away, then comes back. Press a node with in-degree 0 to move it to the front of <code>tasks</code>." },
    code: R`def topo_order(tasks, rules):
    adj = {t: [] for t in tasks}
    indeg = {t: 0 for t in tasks}
    for a, b in rules:  # a before b
        adj[a].append(b)
        indeg[b] += 1
    queue = deque(t for t in tasks if indeg[t] == 0)
    order = []
    while queue:
        t = queue.popleft()
        order.append(t)
        for nxt in adj[t]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                queue.append(nxt)
    if len(order) < len(tasks):
        return []       # a cycle
    return order`,
    run({ tasks, rules }, add) {
      const indeg = Object.fromEntries(tasks.map(t => [t, into(rules, t).length])), queue = [], order = [];
      const s = o => Object.assign({ now: null, fresh: [], less: [], loop: [], stuck: [], end: false, indeg, queue, order }, o);
      add(rules.length ? [2, 3, 4, 5, 6] : [2, 3, 4], s(), "An arrow means: this first, then that. The number on a card counts the arrows that come in. A card with 0 waits for nothing.", `Each rule <code>(a, b)</code> puts <code>b</code> in <code>adj[a]</code> and adds 1 to <code>indeg[b]</code>. The arrow points to the task that has to wait.`);
      const free = tasks.filter(t => !indeg[t]), waits = tasks.filter(t => indeg[t]).sort((a, b) => indeg[a] - indeg[b]);
      const ask0 = free.length && waits.length ? (() => { const o = [and(free.concat(waits[0])), and(free), and([...new Set([waits[waits.length - 1], waits[0]])])]; return { q: { e: "What can you start with, before anything else is done?", c: "Which tasks go into the queue first?" }, opts: o, a: 1, why: { e: `No arrow comes in there. ${waits[0]} has to wait for ${and(into(rules, waits[0]))}.`, c: `Only in-degree 0 counts. <code>indeg["${waits[0]}"]</code> is ${indeg[waits[0]]}.` } }; })() : null;
      queue.push(...free);
      add([7, 8], s({ fresh: free.slice() }), free.length ? `${and(free)} ${free.length > 1 ? "wait" : "waits"} for nothing, so ${free.length > 1 ? "these" : "this"} can start right away. ${free.length > 1 ? "Any of them could go first." : "There is no other choice."}` : "Every card waits for another one. Nothing can start.", free.length ? `The queue starts with every task whose in-degree is 0. ${free.length > 1 ? "They come in the order of <code>tasks</code>." : ""}` : "No task has in-degree 0, so the queue is empty and the loop never runs.", ask0);
      let asked = false;
      while (queue.length) {
        const t = queue.shift(), next = rules.map(r => r.split("-")).filter(r => r[0] === t).map(r => r[1]), fresh = [], less = [];
        order.push(t);
        for (const n of next) { indeg[n]--; if (indeg[n]) less.push(n); else { fresh.push(n); queue.push(n); } }
        const left = n => into(rules, n).filter(x => !order.includes(x)), L0 = less[0];
        const q = !asked && less.length && !fresh.length ? { q: { e: `The next task is ${t}. Can ${L0} start after that?`, c: `<code>${t}</code> leaves the queue. Does <code>${L0}</code> go in?` }, opts: [{ e: `Yes, the arrow from ${t} is gone now`, c: `Yes, ${t} points to it` }, { e: `No, ${and(left(L0))} must come first`, c: `No, indeg["${L0}"] is still ${indeg[L0]}` }, { e: "No, cards are done from top to bottom", c: "No, tasks go in by their place in tasks" }], a: 1, why: { e: `One arrow is gone, but another one still comes in. All of them must be gone.`, c: `It drops to ${indeg[L0]}. Only a task that reaches 0 joins the queue.` } } : null;
        if (q) asked = true;
        add(next.length ? [9, 10, 11, 12, 13, 14].concat(fresh.length ? [15] : []) : [9, 10, 11, 12], s({ now: t, fresh, less }),
          `${t} is done${!next.length ? ". Nothing was waiting for it" : order.length === 1 ? ", so its arrows no longer hold anyone back" : ""}. ${fresh.length ? `${and(fresh)} ${fresh.length > 1 ? "have" : "has"} nothing left to wait for and ${fresh.length > 1 ? "join" : "joins"} the line. ` : ""}${less.length ? `${less.map(n => `${n} still waits for ${and(left(n))}`).join(", and ")}.` : ""}`,
          next.length ? `${cd(t)} goes into <code>order</code>. ${fresh.length ? `The in-degree of ${and(fresh.map(cd))} drops to 0, so ${fresh.length > 1 ? "they join" : "it joins"} the queue. ` : ""}${less.length ? `${less.map(n => `<code>indeg["${n}"]</code> is still ${indeg[n]}`).join(", ")}.` : ""}` : `${cd(t)} goes into <code>order</code>. <code>adj["${t}"]</code> is empty, so nothing changes.`, q);
      }
      const stuck = tasks.filter(t => !order.includes(t));
      if (stuck.length) {
        const loop = loopOf(rules, stuck), out = stuck.filter(t => !loop.includes(t)), chain = loop.map((t, i) => `${t} waits for ${loop[(i + 1) % loop.length]}`);
        add([9, 16, 17], s({ end: true, loop, stuck }), `Nothing is ready, but ${stuck.length} tasks are left. ${chain.join(", ")}: a loop, so none of these can ever start.${out.length ? ` ${and(out)} ${is(out)} stuck too.` : ""} Only a changed rule can help.`,
          `The queue is empty after ${order.length} of ${tasks.length} tasks, so there is a <b>cycle</b>: ${loop.slice().reverse().concat(loop[loop.length - 1]).join(" → ")}.${out.length ? ` ${and(out)} can't start either, because the cycle blocks the way.` : ""} It returns <code>[]</code>.`,
          { q: { e: "The line is empty and dinner isn't ready. Would another starting order help?", c: "The queue is empty and <code>order</code> is too short. Would another order of <code>tasks</code> help?" }, opts: [{ e: "Yes, start with another card", c: "Yes, sort tasks first" }, { e: "Yes, with a second cook", c: "Yes, with a stack instead of a queue" }, { e: "No, a rule has to change", c: "No, an edge has to change" }], a: 2, why: { e: "The tasks left wait for each other in a circle. Each one needs another one to go first.", c: "Every node left has an edge coming in from another node that is left. No order can satisfy that." } });
        return [];
      }
      const many = (() => { const d = {}; for (let ch = true; ch;) { ch = false; for (const t of tasks) { const v = Math.max(0, ...into(rules, t).map(x => (d[x] || 0) + 1)); if (v !== (d[t] || 0)) { d[t] = v; ch = true; } } } return new Set(tasks.map(t => d[t] || 0)).size < tasks.length; })();
      add([9, 16, 18], s({ end: true }), `Dinner is ready: ${order.join(", ")}. Every arrow was respected. ${many ? "Other orders work too." : "Here only this one order works."}`,
        `All ${tasks.length} tasks came out, so there is no cycle, and <code>order</code> is a topological order. ${many ? "It is one of several. " : ""}Each node and edge is handled once: O(V + E).`,
        many ? { q: { e: "All tasks are done. Is this the only order that works?", c: "Is this the only valid topological order?" }, opts: [{ e: "Yes, arrows allow just one", c: "Yes, the edges allow just one" }, { e: "No, there are others", c: "No, there are others" }], a: 1, why: { e: "Some tasks have no arrow between them, not even through other tasks. Those can swap places.", c: "Any task in the queue may go next. With another order of <code>tasks</code> the result can differ and still be right." } } : null);
      return order;
    },
    draw(s, { inp: { rules }, code }) {
      const done = new Set(s.order), art = k => code ? undefined : PIC[k], w = k => art(k) ? 50 : Math.max(56, k.length * 7.4 + 18);
      return [
        { t: "graph", k: "g", h: 270, mw: 470, can: code ? "Press an edge to reverse it" : "Press an arrow to turn it round", cap: code ? "a → b: a before b. Small number: indeg" : "Small number: how many tasks it still waits for", alt: "Eight cooking tasks, with arrows from what comes first to what comes after",
          nodes: Object.entries(POS).map(([k, [x, y]]) => ({ k, x, y, v: k, box: true, pic: art(k), cls: s.loop.includes(k) ? "bad" : k === s.now ? "on" : done.has(k) ? "ok" : s.queue.includes(k) ? "seen" : s.stuck.includes(k) ? "wait" : "", tap: into(rules, k).length ? undefined : "n" + k, lbl: `${k}: start with this one` }))
            .concat(Object.entries(POS).filter(([k]) => !done.has(k) && !s.loop.includes(k)).map(([k, [x, y]]) => ({ k: "c" + k, x: x + (k === "Mix" ? w(k) / 2 - 1 : 1 - w(k) / 2), y: y - (art(k) ? 24 : 18), r: 10, v: s.indeg[k], cls: s.less.includes(k) || s.fresh.includes(k) ? "on" : "" }))),
          edges: PAIRS.map(p => { const e = now(rules, p), [a, b] = (e || p).split("-"); return { k: p, a, b, dir: !!e, tap: "e" + p, lbl: e ? `${a} before ${b}: press to ${e === p ? "turn it round" : "remove it"}` : `No rule for ${a} and ${b}: press to add one`, cls: !e ? "dim" : a === s.now ? "on" : done.has(a) ? "dim" : s.loop.includes(a) && s.loop.includes(b) && s.loop[(s.loop.indexOf(b) + 1) % s.loop.length] === a ? "bad" : "" }; }) },
        { t: "list", k: "q", kind: "queue", half: true, cap: code ? "queue (front on the left)" : "Ready to do, first come first served", items: s.queue.map(v => ({ v, cls: s.fresh.includes(v) ? "seen" : "" })), empty: code ? "empty" : s.end && s.stuck.length ? "nothing can start" : "nothing" },
        { t: "list", k: "o", kind: "plain", half: true, more: true, cap: code ? "order" : "Done, in this order", items: s.order.map(v => ({ v, cls: v === s.now ? "on" : "" })), empty: code ? "[]" : "nothing yet" },
      ];
    },
    tap(k, s, inp) {
      const x = k.slice(1);
      if (k[0] === "n") inp.tasks = [x, ...inp.tasks.filter(t => t !== x)];
      else { const e = now(inp.rules, x), to = !e ? x : e === x ? flip(x) : null; inp.rules = PAIRS.map(p => p === x ? to : now(inp.rules, p)).filter(Boolean); }
      return { inp };
    },
    goals: [
      { n: { e: "Turn just one arrow round, so that dinner can never be ready", c: "Reverse exactly one edge to get a cycle" }, ok: x => x.end && !x.result.length && x.inp.rules.length === 8 && START.filter(r => !x.inp.rules.includes(r)).length === 1 && START.every(p => now(x.inp.rules, p)), by: { inp: { tasks: TASKS, rules: START.map(r => r === "Pasta-Mix" ? "Mix-Pasta" : r) } },
        hint: { e: "Which arrow, turned round, makes some tasks wait for each other in a circle?", c: "Which edge, reversed, closes a circle of arrows?" }, how: { e: "It turns the arrow from Pasta to Mix round. Now Pasta waits for Mix, Mix waits for Fry, and Fry waits for Pasta. None of the three ever gets to 0.", c: "It reverses Pasta → Mix. Now Pasta → Fry → Mix → Pasta is a cycle, and none of the three ever reaches in-degree 0." } },
      { n: { e: "Remove one arrow, so that four tasks can start right away", c: "Remove one edge so that the queue starts with 4 tasks" }, ok: x => x.end && x.inp.rules.length === 7 && x.inp.rules.every(r => START.includes(r)) && TASKS.filter(t => !into(x.inp.rules, t).length).length === 4, by: { inp: { tasks: TASKS, rules: START.filter(r => r !== "Boil-Pasta") } },
        hint: { e: "Three tasks are at 0 already. Which other card is only one arrow away from 0?", c: "Three nodes have in-degree 0 already. Which other one has in-degree 1?" }, how: { e: "It removes the arrow from Boil to Pasta. That was the only one coming in at Pasta, so Pasta is at 0 too, like Wash, Boil and Table.", c: "It removes Boil → Pasta. Pasta had in-degree 1, so it drops to 0 and joins Wash, Boil and Table." } },
      { n: { e: "Hard: turn arrows until not a single task can start", c: "Hard: reverse edges until no task has in-degree 0" }, ok: x => x.end && !x.s.order.length, by: { inp: { tasks: TASKS, rules: ["Chop-Wash", "Pasta-Boil", "Fry-Chop", "Pasta-Fry", "Fry-Mix", "Mix-Pasta", "Mix-Eat", "Eat-Table"] } },
        hint: { e: "Every card needs an arrow that comes in. Start with a circle, and let the other arrows lead away from it.", c: "Every node needs an edge that comes in. Start with a cycle." }, how: { e: "Pasta, Fry and Mix wait for each other in a circle. All the other arrows lead away from there, so every card has one coming in and none is at 0.", c: "Pasta, Fry and Mix form a cycle, and every other edge points away from it. So each node has in-degree 1 or more, and the queue starts empty." } },
    ],
    think: ["Ask of every task: <b>how many things must come before it?</b> Start where the answer is 0, and count down as things get done.", "Words like \"requires\", \"depends on\" and \"before\" mean arrows. Draw each arrow from the thing that comes first.", "Always check at the end that everything came out. If not, there is a loop, and no order works.", "Tasks that are ready at the same time don't depend on each other, so several people could share them."],
    life: ["Courses at school or university where you need one course before you may take the next.", "Installing an app on a computer: the parts it needs are installed first.", "A spreadsheet works out a cell only after the cells that its formula uses."],
    map: [["A task", "A node"], ["An arrow: this first, then that", "An edge <code>a → b</code>, one pair in <code>rules</code>"], ["The small number on a card", "<code>indeg</code>, the in-degree"], ["The line of tasks that are ready", "<code>queue</code>"], ["Tasks that wait for each other in a circle", "A cycle"]],
    limit: "A real cook does several things at once, for example chop while the water heats up. The program does one task at a time and knows nothing about how long each one takes.",
    pre: "from collections import deque",
    py: ({ tasks, rules }) => `topo_order(${JSON.stringify(tasks)}, ${JSON.stringify(rules.map(r => r.split("-")))})`,
  });
})();
// ==== dsa.back ====
// Backtracking: four friends in a cinema row, some pairs must not sit side by side. Sit down, go on, get up again; a tree shows every try.
(() => {
  const PIC = { Kim: "person", Leo: "man", Mia: "woman", Noa: "child" }, WHO = ["Kim", "Leo", "Mia", "Noa"], PAIRS = ["Kim-Leo", "Kim-Mia", "Kim-Noa", "Leo-Mia", "Leo-Noa", "Mia-Noa"];
  const FACT = [1, 1, 2, 6, 24], and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cd = x => `<code>${x}</code>`, times = n => n === 1 ? "once" : n === 2 ? "twice" : n + " times", rows = n => n === 1 ? "1 full row" : n + " full rows";
  const clash = (apart, a, b) => apart.includes(a + "-" + b) || apart.includes(b + "-" + a);
  // the same search, but looking at the rules only when all four sit: how many sit down before a row works?
  const late = apart => { const path = []; let n = 0; const bt = () => { if (path.length === 4) return path.every((g, i) => !i || !clash(apart, path[i - 1], g)); for (const g of WHO) { if (path.includes(g)) continue; path.push(g); n++; if (bt()) return true; path.pop(); } return false; }; bt(); return n; };
  // every place in the tree the search will reach, so that the picture keeps still while it grows
  const shape = apart => { const kids = {}, path = []; const bt = () => { const id = path.map(g => g[0]).join(""); kids[id] = []; if (path.length === 4) return true; for (const g of WHO) { if (path.includes(g)) continue; kids[id].push(id + g[0]); if (path.length && clash(apart, path[path.length - 1], g)) continue; path.push(g); if (bt()) return true; path.pop(); } return false; }; bt(); return kids; };
  PLAY({
    id: "dsa.back",
    name: { e: "Who can sit next to whom at the cinema?", c: "Backtracking: choose, explore, undo" },
    aim: { e: "Fill a row seat by seat, and take back only the last choice when you're stuck.", c: "Choose, explore, undo: build one answer step by step and prune early." },
    link: { e: "Try a seat, go on, and take back only the last choice when stuck: that's backtracking. Checking the rule before someone sits down is pruning. It rules out many rows at once.", c: "append, bt(), pop: choose, explore, undo. The check before append prunes a whole branch. In the worst case the search visits the full decision tree, here n! rows." },
    story: { e: "Four friends want one row of four seats. Pairs who would talk through the whole film must not sit side by side.", c: "<code>path</code> is the row so far. <code>bt()</code> puts one more guest in and calls itself for the rest." },
    task: { e: "Find out who sits down next, and who has to get up again when nobody fits.", c: "Say what comes next: choose, skip or undo." },
    press: { e: "Press a pair to keep the two apart, and again to let them sit together.", c: "Press a pair to put it into <code>apart</code>, or to take it out." },
    watch: { e: "When someone has to get up again: who is it, and who stays seated?", c: "What <code>path.pop()</code> takes out, and what stays in <code>path</code>." },
    got: { e: "You build the row one friend at a time. When nobody fits next, only the last one gets up again. The rules are checked at every step, so one early \"no\" rules out all rows that begin that way.", c: "Choose, explore, undo: <code>append</code>, <code>bt()</code>, <code>pop</code>. Only the last choice is taken back, the rest of <code>path</code> stays. Checking <code>apart</code> before <code>append</code> prunes every row that would begin that way." },
    quiz: { q: { e: "Now five friends want a row of five seats. Without any rules: how many rows are possible, compared with four friends?", c: "<code>guests</code> grows from 4 names to 5, and <code>apart</code> is empty. How many full rows are possible, compared with before?" },
      opts: ["Only a quarter more", "Twice as many", "5 times as many"], a: 2,
      why: { e: "Any of the five can sit first, and then the other four can follow in 24 ways: 5 × 24 = 120 rows. With every extra friend, it matters more to rule out rows early.", c: "n guests have n! orders, and 5! = 120 is 5 times 4! = 24. One more guest makes it 6 times as many again. That is why pruning early matters so much." } },
    start: { apart: ["Kim-Mia", "Mia-Noa"] },
    turn: { inp: { apart: ["Kim-Leo", "Leo-Noa"] }, e: "Now Leo may not sit next to Kim or Noa. Who sits down, and who has to get up again?", c: "Now apart holds Kim-Leo and Leo-Noa. What does bt() choose, skip and undo?" },
    tries: [
      { n: { e: "Nobody minds", c: "No rules" }, inp: { apart: [] } },
      { n: { e: "Kim can't sit in seat 1", c: "No row starts with Kim" }, inp: { apart: ["Kim-Leo", "Leo-Mia", "Mia-Noa"] } },
    ],
    random(r) { return { apart: PAIRS.filter(() => r() < .5) }; },
    hint: { e: "Press a pair to keep the two apart, and again to let them sit together.", c: "Press a pair to put it into <code>apart</code> or take it out." },
    code: R`def seat(guests, apart):
    path = []
    def bt():
        if len(path) == len(guests):
            return True      # the row is full
        for g in guests:
            if g in path:
                continue
            if path and (path[-1], g) in apart:
                continue     # prune
            path.append(g)   # choose
            if bt():         # explore
                return True
            path.pop()       # undo
        return False         # dead end
    bt()
    return path`,
    run({ apart }, add) {
      const path = [], made = [""], cut = [], c = { sat: 0, up: 0, skip: 0 }, asked = {};
      const s = o => Object.assign({ path, made, cut, c, no: [], back: null, end: "" }, o), id = () => path.map(g => g[0]).join("");
      add([2], s(), `The seats are free. You always try ${and(WHO)} in this order. ${apart.length ? "Each one is checked before sitting down, not only when the row is full." : "There are no rules yet, so everybody fits everywhere."}`, `<code>path</code> is empty, and <code>bt()</code> starts to fill the first place. The loop always goes through <code>guests</code> in the same order.`);
      const bt = () => {
        const d = path.length, prev = path[d - 1];
        if (d === 4) return true;
        let no = [], any = false;
        const flush = last => {
          if (!no.length) return;
          const n = no.length * FACT[3 - d], q = !asked.cut && d === 1 ? { q: { e: `${no[0]} can't sit next to ${prev}. How many full rows does that one look save you from trying?`, c: `The pair (${prev}, ${no[0]}) is in <code>apart</code>. How many full rows begin with these two?` }, opts: ["None", "1", "2", "6"], a: 2, why: { e: "Two seats are still empty, and the other two friends could fill them in 2 ways. You never have to look at those.", c: "The other two guests can follow in 2! = 2 orders. Skipping here cuts off both." } } : null;
          if (q) asked.cut = true;
          for (const g of no) cut.push(id() + g[0]); c.skip += n;
          add([6, 7, 9, 10], s({ no }), `${and(no)} can't sit next to ${prev}, so ${no.length > 1 ? "they don't" : `${no[0]} doesn't`} even sit down. ${n > 1 ? `That rules out ${rows(n)} at once.` : last ? "That was the last way to go on from here." : "That rules out 1 full row."}`, `${no.map(g => `<code>("${prev}", "${g}")</code>`).join(" and ")} ${no.length > 1 ? "are" : "is"} in <code>apart</code>: <code>continue</code>. This <b>pruning</b> skips ${rows(n)} without any further call.`, q);
          no = [];
        };
        for (const g of WHO) {
          if (path.includes(g)) continue;
          if (d && clash(apart, prev, g)) { no.push(g); continue; }
          flush(); any = true;
          path.push(g); c.sat++; made.push(id());
          add([6, 7, 9, 11, 12], s(), d === 0 ? `${g} takes seat 1. Now the same question again, for the seats that are left.` : `${g} and ${prev} get on, so ${g} takes seat ${d + 1}. ${d === 3 ? "Everybody has a seat." : "It may still turn out to be wrong later."}`, `Choose: <code>path.append("${g}")</code>. Then explore: <code>bt()</code> calls itself ${d === 3 ? "and finds the row full" : `for place ${d + 2}`}.`);
          if (bt()) return true;
          const left = WHO.filter(x => !path.includes(x) && WHO.indexOf(x) > WHO.indexOf(g)), q = !asked.up && d ? { q: { e: `Nobody can sit next to ${g} now. What do you do?`, c: `The loop is over and this call returns <code>False</code>. What happens in the call before it?` }, opts: [{ e: "Empty the row and start again", c: "path is emptied" }, { e: "Swap two people and hope", c: "Two guests are swapped" }, { e: `Only ${g} gets up again`, c: `Only ${g} is taken out again` }], a: 2, why: { e: `Everyone before ${g} may still be fine. You go back one seat, not to the beginning.`, c: `<code>path.pop()</code> undoes exactly the last <code>append</code>. The rest of <code>path</code> stays.` } }
            : !asked.first && !d && left.length ? { q: { e: `Every way to go on after ${g} in seat 1 has failed. What do you know now?`, c: `<code>bt()</code> returned <code>False</code> with path = [${g}]. What does that prove?` }, opts: [{ e: "The rules can't be kept", c: "There is no valid row at all" }, { e: `No good row starts with ${g}`, c: `No valid row starts with ${g}` }, { e: `${g} can't sit anywhere`, c: `${g} is in no valid row` }], a: 1, why: { e: `Only rows with ${g} in seat 1 were tried. ${g} may be fine in another seat.`, c: `The search covered one branch: everything that begins with ${g}. The other branches are still open.` } } : null;
          if (q) asked[d ? "up" : "first"] = true;
          path.pop(); c.up++;
          add([15, 14], s({ back: g }), `There is no way to go on after ${g}. ${!d && left.length ? `So no good row starts with ${g}, but another seat may be fine. ` : ""}${g} gets up again, and ${left.length ? "the next friend may try this seat" : d ? `nobody else is left for seat ${d + 1}, so you will have to go back further` : "nobody else is left to start with"}.`, `<code>bt()</code> gave <code>False</code>, so undo: <code>path.pop()</code> takes ${cd(g)} out. ${left.length ? "The loop goes on with the next guest." : "The loop has no more guests, so this call ends too."}`, q);
        }
        flush(true); return false;
      };
      const ok = bt(), L = late(apart), n = c.sat;
      const cmp = L > n ? { e: `Looking at the rules only when the row is full, people would have sat down ${times(L)} instead of ${n}.`, c: `<code>append</code> ran ${times(n)}. Checking only full rows would take ${L}.` } : { e: "This time nobody sat down in vain.", c: `<code>append</code> ran ${times(n)}, the fewest possible.` };
      if (ok) add([4, 5, 13, 17], s({ end: "ok" }), `<b>${path.join(", ")}</b>: a row that keeps every rule. ${cmp.e}`, `Returns <code>[${path.join(", ")}]</code>. ${cmp.c} To collect <i>all</i> rows, save a copy, <code>path[:]</code>, instead of returning <code>True</code>.`);
      else add([15, 17], s({ end: "no" }), `Everybody has been in seat 1 and nothing worked, so no row keeps these rules. You can be sure, because all 24 rows were ruled out. ${cmp.e}`, `The first call returns <code>False</code> and <code>path</code> is empty again: every <code>append</code> had its <code>pop</code>. All 24 orders are ruled out. ${cmp.c}`);
      return { path, sat: c.sat, late: L };
    },
    draw(s, { inp: { apart }, code }) {
      const kids = shape(apart), P = PLAYER.layTree("", k => kids[k] || [], { top: 14, dy: 44, pad: 13, gap: 56 }), n = Object.keys(P).filter(k => !(kids[k] || []).length).length, r = n > 13 ? 9 : 12;
      const here = s.path.map(g => g[0]).join(""), on = k => here.startsWith(k), show = s.made.concat(s.cut), backId = s.back ? here + s.back[0] : null;
      return [
        { t: "cells", k: "p", can: code ? "Press a pair to put it into apart" : "Press a pair to keep the two apart", cap: code ? "apart: the pairs with a cross" : "Which pairs must not sit side by side?", idx: PAIRS.map(p => apart.includes(p) ? "apart" : "fine"), items: PAIRS.map(p => { const [a, b] = p.split("-"), x = apart.includes(p); return { k: p, v: code ? `${a} ${b}` : `${a} + ${b}`, tap: p, cls: x ? "bad" : "", lbl: `${a} and ${b}: ${x ? "must not sit together, press to allow it" : "may sit together, press to forbid it"}` }; }) },
        { t: "cells", k: "row", cap: code ? "path" : "The row of seats", idx: code ? true : ["seat 1", "seat 2", "seat 3", "seat 4"], items: [0, 1, 2, 3].map(i => !code && s.no.length && i === s.path.length ? { v: s.no.join(", "), pic: s.no.length > 1 ? "people" : PIC[s.no[0]], k: "no", cls: "bad" } : s.path[i] ? { v: s.path[i], pic: code ? undefined : PIC[s.path[i]], k: s.path[i], cls: s.end === "ok" ? "ok" : i === s.path.length - 1 ? "on" : "seen" } : { v: code ? "  " : "free", pic: code ? undefined : "seat", k: "empty" + i, cls: "ghost" }) },
        { t: "graph", k: "t", more: true, h: 206, mw: 470, cap: code ? "Calls of bt() (red dashes: pruned)" : "All you tried, by first letter (red: not allowed)", alt: "Tree of tries: each step down is one more person in the row",
          nodes: [{ k: "root", x: P[""][0], y: P[""][1], v: code ? "[ ]" : "start", box: true, cls: here ? "seen" : "on" }].concat(show.filter(Boolean).map(k => ({ k, x: P[k][0], y: P[k][1], r, v: k[k.length - 1], cls: s.cut.includes(k) ? "dim" : k === here ? (s.end === "ok" ? "ok" : "on") : on(k) ? "seen" : "" }))),
          edges: show.filter(Boolean).map(k => ({ k: "e" + k, a: k.slice(0, -1) || "root", b: k, cls: s.cut.includes(k) ? "bad" : on(k) ? "seen" : k === backId ? "wait" : "" })) },
        { t: "vars", k: "v", more: true, items: [[code ? "append" : "sat down", s.c.sat], [code ? "pop" : "got up again", s.c.up], [code ? "rows pruned" : "rows ruled out", s.c.skip]] },
      ];
    },
    tap(k, s, inp) { inp.apart = PAIRS.filter(p => p === k ? !inp.apart.includes(p) : inp.apart.includes(p)); return { inp }; },
    goals: [
      { n: { e: "Make it impossible to fill the row with only 3 pairs kept apart", c: "Make it return [] with only 3 pairs in apart" }, ok: x => x.end && x.inp.apart.length === 3 && !x.result.path.length, by: { inp: { apart: ["Kim-Leo", "Kim-Mia", "Kim-Noa"] } },
        hint: { e: "In a row, everyone has somebody beside them. For which friend could that be a problem?", c: "In a row, everyone has a neighbour. For which guest could that be a problem?" }, how: { e: "It keeps Kim apart from all three others. But in a row Kim always has at least one neighbour, so every one of the 24 rows breaks a rule.", c: "Kim is in all 3 pairs. Every guest has at least one neighbour in the row, so all 24 orders break a rule and bt() returns False." } },
      { n: { e: "Pick rules so that the row you find starts with Mia", c: "Pick rules so that path[0] is Mia" }, ok: x => x.end && x.result.path[0] === "Mia", by: { inp: { apart: ["Kim-Noa", "Leo-Mia", "Mia-Noa"] } },
        hint: { e: "Kim and Leo try seat 1 before Mia. So every row that starts with them must fail.", c: "The loop tries Kim and Leo first. So both of those branches must fail." }, how: { e: "Mia may sit only next to Kim, and Noa only next to Leo. So these two must sit at the ends. Mia comes before Noa in your order: Mia, Kim, Leo, Noa.", c: "Mia can only be next to Kim, and Noa only next to Leo, so both must be at the ends. Mia is tried before Noa: Mia, Kim, Leo, Noa." } },
      { n: { e: "Keep 3 pairs apart, and find a row without anyone getting up again", c: "3 pairs in apart, a valid row, and no pop at all" }, ok: x => x.end && x.inp.apart.length === 3 && x.result.path.length === 4 && x.s.c.up === 0, by: { inp: { apart: ["Kim-Leo", "Kim-Mia", "Leo-Noa"] } },
        hint: { e: "Who is turned away doesn't have to get up. So after Kim, only the right friend may get to sit down.", c: "A skipped guest needs no pop. So after Kim, only the right guest may pass the check." }, how: { e: "Kim can sit only next to Noa, and Leo only next to Mia. Leo and Mia are turned away at seat 2, so Noa sits there, and Kim, Noa, Mia, Leo works at once.", c: "Kim can only be next to Noa, and Leo only next to Mia. Both wrong guests are skipped at place 2, so [Kim, Noa, Mia, Leo] needs no pop." } },
    ],
    think: ["Build the answer one choice at a time. After each choice, the same question comes again for a smaller rest.", "When you are stuck, <b>undo only the last choice</b> and try the next one. Everything before it may still be right.", "Check a rule as early as you can. One \"no\" near the start saves every row behind it.", "If you try every choice in a fixed order, a failure at the end is a proof: there is no answer."],
    life: ["Sudoku with a pencil: write a number, go on, and rub out the last one when something can't fit.", "Walking a maze: at a dead end you go back to the last crossing, not to the entrance.", "Trying to fit bags into a car boot: take the last one out and try another."],
    map: [["The row of seats so far", "<code>path</code>"], ["Someone sits down", "Choose: <code>path.append(g)</code>"], ["Filling the seats that are left", "Explore: <code>bt()</code> calls itself"], ["The last one gets up again", "Undo: <code>path.pop()</code>"], ["\"You two don't sit together\"", "Prune: <code>continue</code>"], ["Nobody fits here", "<code>return False</code>"]],
    limit: "Real friends would talk it over and see a good row at once. The program goes through the choices in order. With 4 friends there are only 24 rows, but with 10 there are over 3 million, so ruling out early matters more and more.",
    pre: `def counts(guests, apart, early):
    path, n = [], 0
    def bt():
        nonlocal n
        if len(path) == len(guests):
            return all(p not in apart for p in zip(path, path[1:]))
        for g in guests:
            if g in path or early and path and (path[-1], g) in apart: continue
            path.append(g); n += 1
            if bt(): return True
            path.pop()
        return False
    bt()
    return n`,
    py: ({ apart }) => `G = ${JSON.stringify(WHO)}
A = {x for p in ${JSON.stringify(apart.map(p => p.split("-")))} for x in (tuple(p), tuple(p[::-1]))}
RESULT = {"path": seat(G, A), "sat": counts(G, A, True), "late": counts(G, A, False)}`,
  });
})();
// ==== dsa.greedy ====
// Greedy: giving change by always grabbing the biggest coin that fits. Change the coins and test every small amount until the habit loses.
(() => {
  const ALL = [1, 2, 3, 4, 5, 10], TOP = 18, coin = n => n === 1 ? "1 coin" : n + " coins", sum = L => L.join(" + ");
  const grab = (coins, amount) => { const u = []; for (const c of coins.slice().sort((a, b) => b - a)) while (c <= amount) { u.push(c); amount -= c; } return u; };
  // the true answer: for each smaller amount, try every coin as the last one
  const best = (coins, amount) => { const B = [[]]; for (let a = 1; a <= amount; a++) B[a] = coins.filter(c => c <= a).map(c => B[a - c].concat(c)).reduce((x, y) => y.length < x.length ? y : x); return B[amount].sort((a, b) => b - a); };
  const fail = coins => { for (let a = 1; a <= TOP; a++) if (grab(coins, a).length > best(coins, a).length) return a; return null; };
  PLAY({
    id: "dsa.greedy",
    name: { e: "Is grabbing the biggest coin always smart?", c: "Greedy change, and how to break it" },
    aim: { e: "See when taking what looks best right now is safe, and how to catch it when it isn't.", c: "Run greedy change, compare it with the true optimum, and find a counterexample." },
    link: { e: "The habit is a greedy algorithm: take what looks best now, and never take it back. It's quick, but you need a reason why it never loses. One failure is enough to drop it.", c: "Greedy makes the locally best choice and never undoes it. Argue why it is safe, for example by an exchange, or find a counterexample and use dynamic programming." },
    story: { e: "You sell cakes and give change with as few coins as you can. Your habit: always take the biggest coin that still fits.", c: "<code>greedy</code> takes the biggest coin that fits. <code>fewest</code> tries every coin and is always right." },
    task: { e: "Find out if fewer coins would do, and for which amounts you can trust the habit.", c: "Say what fewest returns, and whether first_fail finds an amount." },
    press: { e: "Press a coin to add it or take it away. The 1 always stays.", c: "Press a coin to add it to <code>coins</code> or take it out. The 1 always stays." },
    watch: { e: "How many coins each line needs: the habit, and below it the fewest possible.", c: "How many coins <code>greedy</code> needs, and how many <code>fewest</code> needs." },
    got: { e: "The habit takes what looks best now and never asks what it leaves behind. With some coins that is always right, with others it isn't. One amount where it works proves nothing. One where it fails is enough to drop it.", c: "<code>greedy</code> takes the locally best choice and never goes back. One amount that passes proves nothing about the others. If you can't say why the choice is always safe, compare all choices, as <code>fewest</code> does." },
    quiz: { q: { e: "Your bag holds 10 kg. Is it always best to take the most valuable thing that still fits?", c: "A bag holds 10 kg. Is \"always take the most valuable item that still fits\" optimal?" },
      opts: [{ e: "Yes, because only the value counts", c: "Yes, because only the value counts" }, { e: "No, two lighter things can be worth more", c: "No, two lighter items can be worth more" }, { e: "Yes, if you sort the things by value first", c: "Yes, if the items are sorted by value first" }], a: 1,
      why: { e: "One thing of 10 kg, worth 10, fills the bag. Two things of 5 kg, worth 8 each, would bring 16. The habit never looks at what it leaves no room for.", c: "Counterexample: one item of 10 kg with value 10, two items of 5 kg with value 8 each. Greedy gets 10, the best is 16. When a choice blocks later ones like this, use DP." } },
    start: { coins: [1, 2, 5], amount: 13 },
    turn: { inp: { coins: [1, 3, 4, 5], amount: 7 }, e: "Now there are coins of 1, 3, 4 and 5, and you owe 7. Is the habit still right?", c: "Now coins is [1, 3, 4, 5] and amount is 7. Does greedy still give the fewest?" },
    tries: [
      { n: { e: "Works for 7. But for all?", c: "Coins 1, 3, 4 for 7" }, inp: { coins: [1, 3, 4], amount: 7 } },
      { n: { e: "Coins 1, 5 and 10", c: "Coins 1, 5, 10 for 18" }, inp: { coins: [1, 5, 10], amount: 18 } },
    ],
    random(r) { return { coins: ALL.filter(c => c === 1 || r() < .5), amount: 5 + Math.floor(r() * 14) }; },
    hint: { e: "Press a coin to add it or take it away. To give back another amount, open <b>Details</b> and press a number there.", c: "Press a coin to change <code>coins</code>. To change <code>amount</code>, open <b>Details</b> and press a number there." },
    code: R`def greedy(coins, amount):
    used = []
    for c in sorted(coins, reverse=True):
        while c <= amount:
            used.append(c)  # never look back
            amount -= c
    return used

def fewest(coins, amount):  # tries every coin
    best = [0]
    for a in range(1, amount + 1):
        m = min(best[a - c] for c in coins if c <= a)
        best.append(m + 1)
    return best[amount]

def first_fail(coins, limit):
    for a in range(1, limit + 1):
        if len(greedy(coins, a)) > fewest(coins, a):
            return a
    return None`,
    run({ coins, amount }, add) {
      const used = [], G = grab(coins, amount), B = best(coins, amount), g = G.length, b = B.length, bad = fail(coins), names = coins.join(", "), two = coins.slice(-2);
      const s = o => Object.assign({ used, left: amount - used.reduce((x, y) => x + y, 0), amount, best: null, upto: 0, bad: null, look: null }, o);
      add([2, 3], s(), `You owe ${amount} and have plenty of each coin. Follow the habit first, then see if fewer coins would do.`, `<code>coins</code> are sorted from big to small, so the biggest one that fits always comes first.`);
      const all = g > 8;
      for (let i = 0; i < g;) {
        const c = G[i], before = s().left, first = !i; let n = 0; do { used.push(c); i++; n++; } while (all && G[i] === c);
        const left = before - n * c;
        add([4, 5, 6], s({ now: c }), `${before} to go. ${c} is the biggest coin that fits${n > 1 ? `, and it fits ${n} times` : ""}. ${!left ? "Nothing is left to pay." : first ? `You don't ask whether the ${left} that ${left === 1 ? "is" : "are"} left will be easy to pay.` : `That leaves ${left}.`}`,
          `<code>${c} &lt;= ${before}</code>, so <code>${c}</code> goes into <code>used</code>${n > 1 ? ` ${n} times` : ""} and <code>amount</code> becomes ${left}. ${left && first ? "The choice is never taken back." : ""}`);
      }
      const o = [`No, ${coin(g)} is the fewest`, `Yes, ${coin(g - 1)} can do it`].concat(g > 2 ? [`Yes, ${coin(g - 2)} can do it`] : []).map(x => x.replace(/(\d+ coins) (is|can)/, (m, p, q) => p + (q === "is" ? " are" : " can")));
      add([7, 10, 11, 12, 13, 14], s({ best: B }), g > b ? `<b>The habit loses.</b> It took ${coin(g)}, but ${sum(B)} pays ${amount} with ${coin(b)}. Taking the biggest looked good, but it left a rest that needs many small coins.` : `No other way needs fewer than ${coin(b)}. For ${amount} the habit is right.`,
        g > b ? `<code>len(used)</code> is ${g}, but <code>fewest</code> gives ${b}: ${sum(B)}. The best choice now was not part of the best answer.` : `<code>fewest</code> tries every coin as the last one and also gets ${b}. One amount agrees. That is an example, not a proof.`,
        g > 1 && coins.length > 1 ? { q: { e: `The habit needed ${coin(g)} for ${amount}. Would fewer do?`, c: `<code>greedy</code> used ${coin(g)}. What does <code>fewest</code> say?` }, opts: g > b ? o : [o[1], o[0]].concat(o.slice(2)), a: g - b === 0 ? 1 : Math.min(g - b, 2), why: { e: g > b ? `${sum(B)} makes ${amount} too. Taking a smaller coin early can pay off later.` : `No mix of ${names} makes ${amount} with fewer than ${coin(b)}.`, c: g > b ? `${sum(B)} = ${amount}, only ${coin(b)}.` : `The smallest number over all choices is ${b}.` } } : null);
      const q = g > b ? { q: { e: `The habit fails for ${amount}. Now test 1, 2, 3 and so on. Where does it fail first?`, c: `Which amount will <code>first_fail</code> return?` }, opts: [{ e: "At one of the first three amounts", c: "1, 2 or 3" }, bad === amount ? { e: `At ${amount} itself`, c: String(amount) } : { e: `Before ${amount}, but later than 3`, c: `Between 4 and ${amount - 1}` }, bad === amount ? { e: `Before ${amount}, but later than 3`, c: `Between 4 and ${amount - 1}` } : { e: `At ${amount} itself`, c: String(amount) }], a: 1, why: { e: `Everything below ${bad} is fine. Small examples are the quickest way to find a mistake.`, c: `It returns ${bad}, the smallest counterexample. A small one is easy to show in an interview.` } }
        : coins.length < 2 ? null : { q: { e: `The habit was right for ${amount}. What does that tell you about other amounts?`, c: `<code>greedy</code> is right for ${amount}. What about the other amounts?` }, opts: [{ e: "It is right for all of them", c: "It is right for all of them" }, { e: "It is right for the smaller ones", c: "It is right for all smaller ones" }, { e: "Nothing sure yet", c: "Nothing sure yet" }], a: 2, why: { e: "One good example proves nothing. Look for an amount where it goes wrong.", c: "One passing example is no proof. Search for a counterexample instead." } };
      if (bad) {
        const x = grab(coins, bad), y = best(coins, bad);
        add([17, 18, 19], s({ best: B, upto: bad, bad, look: bad }), `You test every amount from 1 up. Below ${bad} the habit is always right. At <b>${bad}</b> it takes ${sum(x)}, and ${sum(y)} is better.`, `<code>first_fail</code> returns <code>${bad}</code>. There <code>greedy</code> gives [${x.join(", ")}], and [${y.join(", ")}] is shorter.`, q);
        add(null, s({ best: B, upto: bad, bad }), `With these coins you can't trust the habit. You have to compare the other first coins too, not just the biggest.`, `One counterexample is enough: greedy is wrong for ${names}. Switch to dynamic programming, as <code>fewest</code> does: it keeps the best answer for every smaller amount.`,
          { q: { e: "How can you give the fewest coins with this set?", c: "What fixes it for this set of coins?" }, opts: [{ e: "Compare all first choices, not just the biggest", c: "Try every coin at each step (DP)" }, { e: "Start with the smallest coin", c: "Sort from small to big" }, { e: "Always skip the biggest coin", c: "Leave out the biggest coin" }], a: 0, why: { e: "The other two are habits as well, and each fails for some amount. Comparing all the choices never does.", c: "The other two are greedy rules as well, and each has its own counterexamples." } });
      } else {
        add([17, 18, 20], s({ best: B, upto: TOP }), `You test every amount from 1 to ${TOP}, and the habit never loses. ${coins.length > 2 ? "For these coins, that many tests are known to be enough." : coins.length > 1 ? `Whenever ${coins[1]} coins of 1 lie together, one coin of ${coins[1]} can replace them.` : "With one kind of coin there is nothing to choose."}`, `<code>first_fail</code> returns <code>None</code>. ${coins.length > 2 ? `That is a proof here: it is known that a set with a 1 fails, if at all, below the sum of its two biggest coins (${two[0] + two[1]}).` : coins.length > 1 ? `The reason is an <b>exchange</b>: ${coins[1]} ones can always be swapped for one ${coins[1]}, which only makes it shorter.` : "There is only one choice at each step."}`, q);
        add(null, s({ best: B, upto: TOP }), coins.length > 1 ? "So with these coins the habit is safe. One amount wouldn't have shown that: you had to test them all." : "With only one kind of coin, the habit can't go wrong.", `Greedy is right for ${names}. That depends on the coins, not on the code. Another set can break it.`,
          { q: { e: "When may you trust a habit like \"take the biggest\"?", c: "When may you use a greedy rule in an interview?" }, opts: [{ e: "When it worked in a few examples", c: "When the examples given pass" }, { e: "When you can say why it never loses", c: "When you can argue why it is safe" }, { e: "When it is quick to do", c: "When it is the fastest" }], a: 1, why: { e: "Quick is nice, but it must also be right. You need a reason, or a test that covers every case.", c: "Give a reason, such as an exchange argument: swapping the greedy choice into a best answer never makes it worse." } });
      }
      return [G, b, bad];
    },
    draw(s, { inp: { coins }, code }) {
      const has = L => `: ${L.length}`, bars = L => { let a = 0; return L.map((v, i) => ({ k: i, a, b: a += v, v })); }, G = bars(s.used), n = s.used.length;
      return [
        { t: "grid", can: code ? "Press a coin to change coins" : "Press a coin to add it or take it away", cap: code ? "coins" : "The coins that exist", cells: [ALL.map(c => { const x = coins.includes(c); return { pic: x && !code ? "coin" : undefined, v: c, cls: !x ? "dim" : c === s.now ? "on" : "seen", tap: c > 1 ? "c" + c : undefined, lbl: `Coin ${c}: ${x ? "exists, press to take it away" : "doesn't exist, press to add it"}` }; })] },
        { t: "time", max: s.amount, rh: 38, left: 74, cap: code ? `amount ${s.amount}, as a line of coins` : `The ${s.amount} you owe, as a line of coins`, alt: "Two lines of coins that add up to the amount", lanes: [
          { n: (code ? "greedy" : "Habit") + (n ? has(s.used) : ""), bars: G.map((x, i) => Object.assign(x, { cls: s.best && n > s.best.length ? "bad" : i === n - 1 && s.now ? "on" : "" })).concat(s.left ? [{ k: "left", a: s.amount - s.left, b: s.amount, v: s.left > 2 ? s.left + " left" : "", cls: "dim" }] : []) },
          { n: (code ? "fewest" : "Fewest") + (s.best ? has(s.best) : ""), bars: s.best ? bars(s.best).map(x => Object.assign(x, { cls: "ok" })) : [{ k: "q", a: 0, b: s.amount, v: "not known yet", cls: "dim" }] }] },
        { t: "vars", more: true, items: [[code ? "len(greedy)" : "Habit", s.left ? n + (code ? "" : " so far") : coin(n), s.best ? (n > s.best.length ? "bad" : "ok") : ""], [code ? "fewest" : "Fewest", s.best ? coin(s.best.length) : "?", s.best ? "ok" : ""]] },
        { t: "grid", more: true, can: code ? "Press a number to set amount" : "Press an amount to give that much back", cap: code ? "amounts (x: greedy loses)" : "Amounts to give back (x: the habit loses)", cells: [0, 1, 2].map(y => [1, 2, 3, 4, 5, 6].map(x => { const a = y * 6 + x, me = a === s.amount; return { v: a, tap: "a" + a, lbl: `Give back ${a}${a === s.bad ? ": the habit loses here" : a <= s.upto ? ": the habit is right" : ""}`, cls: a === s.bad ? "bad" : me ? "on" : a <= s.upto ? "seen" : "" }; })) },
      ];
    },
    tap(k, s, inp) { const v = +k.slice(1); if (k[0] === "a") inp.amount = v; else inp.coins = ALL.filter(c => c === v ? !inp.coins.includes(c) : inp.coins.includes(c)); return { inp }; },
    goals: [
      { n: { e: "Add just one coin to 1, 2 and 5, so that the habit fails somewhere", c: "Add one coin to 1, 2, 5 so that first_fail finds something" }, ok: x => x.end && x.inp.coins.length === 4 && [1, 2, 5].every(c => x.inp.coins.includes(c)) && x.result[2] !== null, by: { inp: { coins: [1, 2, 4, 5], amount: 13 } },
        hint: { e: "The 5 must leave a rest that is hard to pay. Which new coin, taken twice, would do better?", c: "The 5 must leave a bad rest. Which new coin, used twice, would do better?" }, how: { e: "It adds the 4. At 8 the habit takes 5 + 2 + 1, but 4 + 4 pays it with two coins. The 5 looked best and left an awkward rest.", c: "It adds 4. first_fail returns 8: greedy gives 5 + 2 + 1, but 4 + 4 is shorter." } },
      { n: { e: "Find coins and an amount where the habit wastes 2 coins or more", c: "Make greedy use at least 2 coins more than fewest" }, ok: x => x.end && x.result[0].length - x.result[1] >= 2, by: { inp: { coins: [1, 4, 5], amount: 13 } },
        hint: { e: "After the biggest coin, only 1s should fit into the rest. Which coins leave such a rest?", c: "After the biggest coin, only 1s should fit into the rest. Which set does that?" }, how: { e: "With 1, 4 and 5, the habit pays 13 as 5 + 5 + 1 + 1 + 1. But 5 + 4 + 4 needs only 3 coins, so 2 are wasted.", c: "coins is [1, 4, 5] and amount is 13. greedy gives 5 + 5 + 1 + 1 + 1, but 5 + 4 + 4 needs only 3." } },
      { n: { e: "Keep both 3 and 4, and still make the habit right for every amount", c: "Keep 3 and 4 in coins, and get None from first_fail" }, ok: x => x.end && x.inp.coins.includes(3) && x.inp.coins.includes(4) && x.result[2] === null, by: { inp: { coins: [1, 2, 3, 4], amount: 13 } },
        hint: { e: "With 1, 3 and 4 the habit pays 6 as 4 + 1 + 1. Which coin would save it there?", c: "With [1, 3, 4], greedy pays 6 as 4 + 1 + 1. Which coin would save it there?" }, how: { e: "It adds the 2. Now the habit pays 6 as 4 + 2, which is as short as 3 + 3. After the 4s, a single coin always pays the rest.", c: "It adds 2. After the 4s, the rest is 1, 2 or 3, and one coin pays that. So first_fail returns None." } },
    ],
    think: ["Say the habit in one sentence: \"always take the biggest that fits\". Then <b>try to break it</b> with small numbers before you trust it.", "To show that it is safe, take any best answer and swap your choice in. If that never makes it worse, the habit is right.", "If a choice now makes later choices more expensive, compare all choices instead (dynamic programming)."],
    life: ["Euro and US coins are made so that biggest first gives the fewest coins. A cashier can do it without thinking.", "To fit as many meetings as possible into one room, always take the one that ends first. That habit is proven to be right.", "Taking the shortest queue in a shop looks best, but it can be the slowest one if the people in it have full baskets."],
    map: [["The habit: biggest coin that fits", "<code>greedy</code>"], ["The coins you hand over", "<code>used</code>"], ["What is still to pay", "<code>amount</code> after each <code>-= c</code>"], ["Comparing all choices", "<code>fewest</code> (dynamic programming)"], ["The first amount where the habit loses", "<code>first_fail</code>: a counterexample"]],
    limit: "A real till can run out of a coin, and then even good coins need more thought. Here you always have enough of each. The test stops at 18, which is only enough because the coins here are 10 or less: a bad set with a 1 always fails below its two biggest coins added up.",
    py: ({ coins, amount }) => `[greedy(${JSON.stringify(coins)}, ${amount}), fewest(${JSON.stringify(coins)}, ${amount}), first_fail(${JSON.stringify(coins)}, ${TOP})]`,
  });
})();
// ==== dsa.intervals ====
// Intervals: one table tennis hall, two questions. When must the light be on (merge)? How many tables are needed (sweep)?
(() => {
  const NAMES = ["Ivo", "Kim", "Lou", "Nia", "Tom", "Una"], PIC = ["man", "woman", "worker", "person", "child", "boss"], FIRST = 1, LAST = 10;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const code = x => `<code>${x}</code>`, br = ([a, b]) => code(`[${a}, ${b}]`), nr = (n, one, many) => n + " " + (n === 1 ? one : many);
  const parse = b => b.map((x, i) => { const [s, e] = x.split("-").map(Number); return { i, n: NAMES[i], s, e }; });
  const sorted = L => L.slice().sort((x, y) => x.s - y.s || x.e - y.e || x.i - y.i);
  const merge = L => { const out = []; for (const { s, e } of L) { const z = out[out.length - 1]; if (z && s <= z[1]) z[1] = Math.max(z[1], e); else out.push([s, e]); } return out; };
  const tables = L => Math.max(...L.map(x => L.filter(y => y.s <= x.s && y.e > x.s).length));
  const clash = (x, y) => x !== y && x.s < y.e && y.s < x.e;
  // hours in which somebody plays but no light was planned
  const dark = (L, out) => { const H = []; for (let h = FIRST; h < LAST; h++) if (L.some(x => x.s <= h && x.e > h) && !out.some(o => o[0] <= h && o[1] > h)) H.push(h); return H; };
  const spans = out => and(out.map(([a, b]) => `${a} to ${b}`));

  function light(inp, add) {
    const L = parse(inp.b), sort = inp.mode === "merge", order = sort ? sorted(L) : L, out = [], asked = {};
    const S = (o, now = null, edge = null, bad = []) => ({ order: o.map(x => x.i), now, edge, out, done: o.slice(0, now === null ? out.length ? o.length : 0 : o.findIndex(x => x.i === now)).map(x => x.i), bad });
    add(sort ? null : [2, 3], S(L), `${nr(L.length, "group wants", "groups want")} to play, listed in the order they called. The light should be on only while somebody plays.${sort ? "" : " This time we don't put them in order first."}`,
      `Each booking is ${code("[start, end]")}. ${sort ? "Overlapping ones should become one." : `${code("out")} starts empty, and the bookings stay in the order they came: a very common bug.`}`);
    if (sort) {
      const f = order[0], o = [L[0], f, L.reduce((x, y) => y.e - y.s < x.e - x.s ? y : x), L[L.length - 1]].filter((x, i, A) => A.indexOf(x) === i).slice(0, 3);
      add([2, 3], S(order), "We put the groups in order of when they start. Now a new group can only join the last stretch of light, never an earlier one.", `${code("sorted()")} orders by start. From now on, a booking can only overlap the <b>last</b> one in ${code("out")}, so one comparison each is enough.`,
        f !== L[0] ? { q: { e: "Which group should we look at first?", c: "Which booking should the loop see first?" }, opts: o.map(x => x.n), a: o.indexOf(f), why: { e: `${f.n} starts earliest, at ${f.s}. Who called first doesn't matter for the light.`, c: `${f.n} has the smallest start, ${f.s}. The order in the input means nothing.` } } : null);
    }
    order.forEach((x, j) => {
      const z = out[out.length - 1], old = z ? z[1] : null; let ask = null, e, c, ln;
      if (z && x.s > old && sort && !asked.gap) { asked.gap = 1; ask = { q: { e: `The light goes off at ${old}. ${x.n} plays from ${x.s} to ${x.e}. What happens?`, c: `out[-1] ends at ${old}, and [${x.s}, ${x.e}] comes. What does the code do?` }, opts: [{ e: `The light stays on until ${x.e}`, c: `It sets the end to ${x.e}` }, { e: `It goes off, and on again at ${x.s}`, c: `It appends [${x.s}, ${x.e}]` }, { e: "Nothing changes", c: "Nothing" }], a: 1, why: { e: `From ${old} to ${x.s} nobody plays. So this is a new stretch of light.`, c: `${x.s} &lt;= ${old} is false, so there is a gap and a new interval starts.` } }; }
      if (!z) { out.push([x.s, x.e]); ln = [4, 5, 7, 8]; e = `${x.n} is first. The light goes on at ${x.s} and off at ${x.e}.`; c = `${code("out")} is empty, so ${br([x.s, x.e])} goes in.`; }
      else if (x.s > old) { out.push([x.s, x.e]); ln = [4, 5, 7, 8]; e = `The light goes off at ${old}, and ${x.n} comes only at ${x.s}. A new stretch of light begins.`; c = `${x.s} &lt;= ${old} is false: there is a gap, so a new interval starts in ${code("out")}.`; }
      else {
        const lost = x.s < z[0], had = (a, b) => out.some(o => o[0] <= a && o[1] >= b), fine = lost && had(x.s, x.e), inside = x.e < old && !lost, touch = x.s === old, from = z[0]; z[1] = Math.max(old, x.e); ln = [4, 5, 6];
        if (lost && !had(x.s, x.s + 1) && !asked.lost) { asked.lost = 1; ask = { q: { e: `${x.n} plays from ${x.s}, but the last stretch of light starts at ${from}. Will ${x.n} have light at ${x.s}?`, c: `The last interval is [${from}, ${old}] and the next booking is [${x.s}, ${x.e}]. Does out cover ${x.s} afterwards?` }, opts: [{ e: "No, only its end can move", c: "No, only the end can change" }, { e: "Yes, the stretch grows to fit", c: "Yes, the interval grows to fit" }], a: 0, why: { e: "The plan only ever moves the end of a stretch. That's fine when groups come in order of their start, and wrong when they don't.", c: "The code trusts that starts never go down. Without sorting that isn't true, and nothing warns you." } }; }
        else if (inside && !asked.inside) { asked.inside = 1; const o = [x.e, old, old + x.e - x.s].filter(v => v <= LAST); ask = { q: { e: `The light is on until ${old}. ${x.n} plays from ${x.s} to ${x.e}. When does the light go off now?`, c: `out[-1] is [${from}, ${old}] and [${x.s}, ${x.e}] comes. What is its new end?` }, opts: o.map(v => ({ e: "At " + v, c: String(v) })), a: 1, why: { e: `Somebody else still plays until ${old}. ${x.n} leaving earlier must not switch the light off.`, c: `${code(`max(${old}, ${x.e})`)} is ${old}. Writing ${code(`out[-1][1] = end`)} instead is the classic mistake: it would shrink to ${x.e}.` } }; }
        else if (touch && !asked.touch) { asked.touch = 1; ask = { q: { e: `The light goes off at ${old}. ${x.n} starts at ${old}. How many stretches of light is that?`, c: `out[-1] ends at ${old} and the next start is ${x.s}. Merge them?` }, opts: [{ e: "Two, one after the other", c: "No, append a new interval" }, { e: "One, it stays on", c: "Yes, extend the last one" }], a: 1, why: { e: "There is no moment without players in between, so nobody touches the switch.", c: `The code says ${code("&lt;=")}, so touching counts as overlapping. In an interview, ask: some problems want ${code("&lt;")}.` } }; }
        e = fine ? `${x.n} starts at ${x.s}, before this stretch. Luckily an earlier stretch of light covers the whole booking, so nothing goes wrong here.` : lost ? `${x.n} starts at ${x.s}, before this stretch. ${z[1] > old ? `We move its end to ${z[1]}, but` : `The light still goes off at ${old}, and`} nobody thinks of switching the light on earlier.` : inside || x.e === old ? `${x.n} comes while the light is on and leaves ${x.e === old ? `just when it goes off, at ${old}` : `before it goes off at ${old}`}. Nothing changes.` : `${x.n} comes ${touch ? "just when the light would go off" : `before the light goes off at ${old}`}, so it stays on until ${x.e}.`;
        c = fine ? `${x.s} &lt;= ${old} is true, but only because the order is wrong. An earlier interval in ${code("out")} already covers this booking, so no harm is done.` : lost ? `${x.s} &lt;= ${old} is true, so it counts as an overlap. Only the end is updated: the start stays ${from}, although this booking starts at ${x.s}.` : `${x.s} &lt;= ${old}: ${touch ? "they touch" : "they overlap"}. The new end is ${code(`max(${old}, ${x.e})`)} = ${z[1]}.`;
      }
      add(ln, S(order, x.i, old), e, c, ask);
    });
    const D = dark(L, out), hrs = out.reduce((n, o) => n + o[1] - o[0], 0);
    add([4, 9], S(order, null, null, D), D.length ? `The plan is wrong: somebody plays in the dark for ${nr(D.length, "hour", "hours")}. Looking only at the last stretch works if the groups come in order.`
      : sort ? `The light is on from ${spans(out)}: ${nr(hrs, "hour", "hours")}. One look at each group was enough.` : "This time the plan is right, but only by luck. A group further down the list could have started before the light goes on.",
      D.length ? `Returns ${code(JSON.stringify(out).replace(/,/g, ", "))}, which misses ${nr(D.length, "hour", "hours")}. No error, just a wrong answer. ${code("sorted()")} is the fix.` : `Returns ${code(JSON.stringify(out).replace(/,/g, ", "))}. ${sort ? "Sorting costs O(n log n), the sweep O(n). No pair was compared twice." : "Correct by luck: every booking that starts earlier happened to come first, or changed nothing."}`);
    return out;
  }

  function rooms(inp, add) {
    const L = parse(inp.b), ev = L.flatMap(x => [{ t: x.s, d: 1, x }, { t: x.e, d: -1, x }]), best0 = tables(L), segs = [], here = []; let cur = 0, best = 0, at = null, tie = false;
    const S = (now = null, o = {}) => Object.assign({ order: L.map(x => x.i), now, line: at, segs, here, cur, best, done: [], out: [], bad: [] }, o);
    add([2], S(), `${nr(L.length, "group wants", "groups want")} to play. Each needs a table of its own while it plays. How many tables must the hall own?`, `The question is how many bookings run <b>at the same time</b>, at the worst moment.`);
    ev.sort((x, y) => x.t - y.t || x.d - y.d || x.x.i - y.x.i);
    const n = L.length, busy = L.find(x => L.filter(y => clash(x, y)).length + 1 > best0), o = [...new Set([best0, busy ? L.filter(y => clash(busy, y)).length + 1 : best0 + 1, n, best0 > 1 ? best0 - 1 : n])].slice(0, 3).sort((x, y) => x - y);
    add([3, 4, 5, 3, 6], S(), "We only look at the moments when a group starts or stops, from early to late.", `Each booking becomes two events: ${code("(start, 1)")} and ${code("(end, -1)")}. In sorted order, -1 comes before 1 at the same time.`,
      o.length > 1 ? { q: { e: "Look at the bars. How many tables are needed?", c: "Look at the bars. What will max_rooms return?" }, opts: o.map(v => ({ e: nr(v, "table", "tables"), c: String(v) })), a: o.indexOf(best0), why: { e: busy ? `${busy.n} shares time with ${nr(L.filter(y => clash(busy, y)).length, "other group", "other groups")}, but those aren't all there at once. At most ${best0} play at the same moment.` : best0 === n ? n === 1 ? "One group, one table." : `There is a moment when ${n === 2 ? "both" : `all ${n}`} groups play at once.` : `At the busiest moment ${nr(best0, "group plays", "groups play")}. The others can use a table that is free again.`, c: `The answer is the most at any single moment: ${best0}.${busy ? ` It isn't enough that several bookings overlap ${busy.n}: they must also overlap each other.` : ""}` } } : null);
    ev.forEach((v, k) => {
      const same = ev.filter(y => y.t === v.t), go = same.filter(y => y.d < 0), come = same.filter(y => y.d > 0); let ask = null;
      if (v.d < 0 && come.length && !tie) { tie = true;
        ask = { q: { e: `At ${v.t}, ${and(go.map(y => y.x.n))} ${go.length > 1 ? "stop" : "stops"} and ${and(come.map(y => y.x.n))} ${come.length > 1 ? "start" : "starts"}. What do we count first?`, c: `At time ${v.t} there are ends and starts. Which must be counted first?` }, opts: [{ e: "Those who start", c: "The +1 events" }, { e: "It makes no difference", c: "Either, the sum is the same" }, { e: "Those who stop", c: "The -1 events" }], a: 2, why: { e: "A table that is given back at this moment can be used at this moment. Counting the new ones first could make us buy a table too many.", c: `The sum afterwards is the same, but ${code("best")} looks after every event. With +1 first, it could see a peak that never happens.` } }; }
      if (at !== null && v.t > at && cur) segs.push([at, v.t, cur]);
      at = v.t; cur += v.d; const up = cur > best; best = Math.max(best, cur); if (v.d > 0) here.push(v.x.i); else here.splice(here.indexOf(v.x.i), 1);
      const left = ev.slice(k + 1).some(y => y.t === v.t);
      add([8, 9, 10], S(v.x.i), v.d > 0 ? `${v.t} o'clock: ${v.x.n} starts and takes a table. ${up ? cur === 1 ? "One table is needed so far." : `Never before were ${cur} in use, so the hall needs at least ${cur}.` : `${nr(cur, "table is", "tables are")} in use, not more than we already planned.`}` : `${v.t} o'clock: ${v.x.n} stops, and the table is free again${come.length && left ? " for whoever starts now" : ""}.`,
        v.d > 0 ? `Event ${code(`(${v.t}, 1)`)}: ${code("cur")} goes up to ${cur}. ${up ? `That's a new ${code("best")}.` : `${code("best")} stays ${best}.`}` : `Event ${code(`(${v.t}, -1)`)}: ${code("cur")} goes down to ${cur}. ${code("best")} remembers the peak, so it stays ${best}.`, ask);
    });
    at = null;
    add([8, 11], S(null, { end: true }), `${best === 1 ? "One table is enough: no two groups play at the same moment." : `${best} tables are enough for ${L.length === 2 ? "both" : `all ${L.length}`} groups, because no more than ${best} play at the same moment.`}`, `Returns ${code(best)}. Sorting ${ev.length} events costs O(n log n), and walking through them O(n).`);
    return best;
  }

  const B0 = ["3-4", "9-10", "2-6", "6-8", "5-6"];
  PLAY({
    id: "dsa.intervals",
    name: ({ mode }) => mode === "rooms" ? { e: "How many tables does the sports hall need?", c: "Max rooms: count how many run at once" } : { e: "When must the light be on in the sports hall?", c: mode === "raw" ? "Merge intervals, but not sorted" : "Merge overlapping intervals" },
    aim: { e: "Plan when the light must be on by looking at each group just once.", c: "Merge overlapping intervals with one sort and one pass." },
    link: { e: "The time a group plays is an interval. In order of their start, each one can only overlap the last stretch of light. So one walk is enough: you don't compare every pair.", c: "Sort by start, then compare each interval only with the last one kept: O(n log n). Ask early if touching ones, like [1, 2] and [2, 3], count as overlapping." },
    story: ({ mode }) => mode === "rooms" ? { e: "Groups book a table tennis hall for the afternoon. Each group needs a table while it plays.", c: "Each booking is an interval <code>[start, end]</code>. Count how many run at the same time." }
      : { e: "Groups book a table tennis hall for the afternoon. You plan the light.", c: "Each booking is an interval <code>[start, end]</code>. Overlapping ones are merged into one." },
    task: ({ mode }) => mode === "rooms" ? { e: "Find out how many tables are in use at the busiest moment.", c: "Say how cur changes at each event, and what max_rooms returns." }
      : mode === "raw" ? { e: "Find out who has to play in the dark, and why.", c: "Say which booking the result misses, and why." }
      : { e: "For each group, find out if the light must stay on longer.", c: "For each booking, say how out changes." },
    press: { e: "Press a bar to make it an hour longer. Press left or right of it to move it that way.", c: "Press a bar to add 1 to its end. Press left or right of it to move it by 1." },
    watch: ({ mode }) => mode === "rooms" ? { e: "How many tables are in use after each start and each stop. When is it the most?", c: "<code>cur</code> after each event. At what moment is it the highest?" }
      : mode === "raw" ? { e: "Who starts before the last stretch of light? See if the light is switched on for them.", c: "Bookings that start before the last interval in <code>out</code>. Does <code>out</code> cover them?" }
      : { e: "The dashed line, where the light would go off. Which groups move it, and which don't?", c: "The dashed line, the end of the last interval in <code>out</code>. Which bookings move it?" },
    got: ({ mode }) => mode === "rooms" ? { e: "The number of tables in use only changes when a group starts or stops. So you walk through these moments, count up and down, and remember the highest number. That's how many tables the hall needs.", c: "A start is +1, an end is -1. In sorted order, <code>cur</code> is how many run now, and <code>best</code> is the peak. At equal times, -1 comes first, so a room that becomes free can be used again at once." }
      : mode === "raw" ? { e: "Light is only added at the end, never in front of the last stretch. So a group that is later in the list but starts earlier may be left in the dark. Putting the groups in order of their start rules that out.", c: "No start in <code>out</code> ever changes: the loop moves the end of <code>out[-1]</code> or appends. So a booking that is later in the list but starts earlier can lose hours. Sorted by start, that can't happen." }
      : { e: "In order of their start, one look at each group is enough. If it comes before the light goes off, or just then, the light stays on until the last of them leaves. If it comes later, a new stretch of light begins.", c: "After sorting by start, a booking can only overlap the last interval in <code>out</code>. So one comparison each is enough: it either extends that end with <code>max</code>, or starts a new interval." },
    quiz: ({ mode }) => mode === "rooms" ? { q: { e: "From now on, every table is cleaned for half an hour after each group. How do you find the number of tables now?", c: "Now each room is cleaned for half an hour after a booking. How do you find the number of rooms?" },
      opts: [{ e: "Let each booking end half an hour later, then count", c: "Put every end half an hour later, then count" }, { e: "Count as before, and add one table for the cleaning", c: "Count as before, and add one for the cleaning" }, { e: "Count as before: nobody plays on it meanwhile", c: "Count as before: no booking runs meanwhile" }], a: 0,
      why: { e: "While it is being cleaned, a table is as good as taken. One more table can be too few: if three groups stop just when three others start, six tables are taken at once.", c: "The cleaning blocks the room too, so the -1 belongs at <code>end + 0.5</code>. One extra room can be too few: if three bookings end just when three others start, six rooms are taken at once." } }
      : mode === "raw" ? { q: { e: "Somebody puts the groups in order of when they stop, not of when they start. Can a group still be left in the dark?", c: "Somebody sorts the bookings by <code>end</code>, not by <code>start</code>. Can the result still miss hours?" },
      opts: [{ e: "No: the light then goes off when the last group stops", c: "No: the last end is then always the largest one" }, { e: "Only if two groups stop at the same time", c: "Only if two bookings have the same end" }, { e: "Yes: an early start can still come late in the list", c: "Yes: a small start can still come late" }], a: 2,
      why: { e: "Say one group plays from 4 to 5, and another from 1 to 9. In order of when they stop, the short one comes first, and the light goes on at 4. The other group has been playing in the dark since 1.", c: "By end, <code>[4, 5]</code> comes before <code>[1, 9]</code>. So <code>out</code> is [[4, 5]] first and [[4, 9]] after that: the hours from 1 to 4 are missing. The last end is right, but the start isn't." } }
      : { q: { e: "Three teams repair a road. They close it from km 10 to km 40, from 30 to 35, and from 60 to 70. How many km are closed?", c: "Three parts of a road are closed, in km: [[10, 40], [30, 35], [60, 70]]. How many km are closed in all?" },
      opts: ["35 km", "40 km", "45 km", "60 km"], a: 1,
      why: { e: "From 30 to 35 the road is closed already, so that adds nothing: 30 km and 10 km make 40. With 45 you have counted 5 km twice. With 60 you have counted the open part from 40 to 60 too.", c: "Merging gives [[10, 40], [60, 70]], and 30 + 10 = 40. If you got 35, you replaced the end 40 with 35 instead of taking <code>max(40, 35)</code>. If you got 45, you counted the overlap twice." } },
    start: { mode: "merge", b: B0 }, keep: true,
    inputs: [
      { k: "mode", n: { e: "Plan", c: "Problem" }, t: "pick", opts: [["merge", { e: "Light", c: "Merge" }], ["raw", { e: "Light, no order", c: "Merge, not sorted" }], ["rooms", { e: "Tables", c: "Max rooms" }]] },
      { k: "b", n: { e: "Bookings, from-to", c: "Bookings, start-end" }, t: "list", max: 44 },
    ],
    check: ({ b }) => !b.length || b.length > 6 ? "Give 1 to 6 bookings, such as 3-4, 9-10." : b.some(x => !/^\d+-\d+$/.test(x)) ? "Write each booking as from-to, such as 3-5." : parse(b).some(x => x.s < FIRST || x.e > LAST) ? "The hall is open from 1 to 10." : parse(b).some(x => x.s >= x.e) ? "Each booking must end after it starts." : "",
    turn: { inp: { mode: "merge", b: ["7-9", "1-5", "2-4", "7-8", "9-10"] }, e: "Five other bookings. Who comes first, and when does the light go on and off?", c: "Five other bookings. In which order does the loop see them, and how does out change?" },
    tries: [
      { n: { e: "Forget to sort", c: "Forget to sort" }, inp: { mode: "raw", b: B0 } },
      { n: { e: "Count the tables", c: "Count rooms" }, inp: { mode: "rooms", b: B0 } },
      { n: { e: "One long booking", c: "One contains all" }, inp: { mode: "merge", b: ["4-5", "1-9", "2-3", "7-8"] } },
      { n: { e: "One after another", c: "Touching ends" }, inp: { mode: "rooms", b: ["1-3", "3-5", "5-7", "7-9"] } },
    ],
    random(r) { const b = []; for (let k = 3 + Math.floor(r() * 3.99); k > 0; k--) { const s = 1 + Math.floor(r() * 9); b.push(`${s}-${Math.min(LAST, s + 1 + Math.floor(r() * r() * 5))}`); } return { mode: ["merge", "raw", "rooms"][Math.floor(r() * 3)], b }; },
    hint: { e: "\"Plan\" chooses the light or the tables. If you change a booking on the last step, you see the new plan at once.", c: "\"Problem\" chooses merging or counting. If you change a booking on the last step, the new result shows at once." },
    code: ({ mode }) => mode === "rooms" ? R`def max_rooms(bookings):
    events = []
    for start, end in bookings:
        events.append((start, 1))
        events.append((end, -1))
    events.sort()  # at the same time, -1 comes before 1
    cur = best = 0
    for time, change in events:
        cur += change
        best = max(best, cur)
    return best` : R`def merge(bookings):
    ${mode === "merge" ? "bookings = sorted(bookings)" : "bookings = list(bookings)  # bug: not sorted"}
    out = []
    for start, end in bookings:
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out`,
    run: (inp, add) => (inp.mode === "rooms" ? rooms : light)(inp, add),
    draw(s, { inp, code }) {
      const L = parse(inp.b), n = L.length, tab = inp.mode === "rooms", hall = [], pic = (k, y, p, r = 21) => code ? null : { s: "pic", k, x: -.45, y: y + .5, r, pic: p };
      const box = (a, b, y, o) => Object.assign({ s: "poly", pts: [[a + .03, y + .06], [b - .03, y + .06], [b - .03, y + .94], [a + .03, y + .94]] }, o), txt = (k, x, y, v, cls = "") => ({ s: "text", k, x, y: y + .5, v, cls });
      s.order.forEach((i, y) => {
        const x = L[i], side = { cls: "dim", fill: "var(--soft)", line: "transparent" };
        if (x.s > FIRST) hall.push(box(FIRST, x.s, y, { ...side, k: "l" + i, tap: "l" + i, lbl: `${x.n}: one hour earlier` }));
        if (x.e < LAST) hall.push(box(x.e, LAST, y, { ...side, k: "r" + i, tap: "r" + i, lbl: `${x.n}: one hour later` }));
        const on = i === s.now, play = tab && s.here.includes(i);
        hall.push(box(x.s, x.e, y, { k: "b" + i, tap: "b" + i, lbl: `${x.n}, ${x.s} to ${x.e}: ${x.e < LAST || x.s === LAST - 1 ? "one hour longer" : "make it one hour"}`, cls: on ? "on" : play || s.done.includes(i) ? "seen" : "" }), txt("t" + i, (x.s + x.e) / 2, y, `${x.s}–${x.e}`), txt("n" + i, code ? .2 : .5, y, x.n), pic("p" + i, y, PIC[i]));
      });
      const y = n + .35;
      hall.push(txt("rn", code ? .2 : .52, y, tab ? s.end || s.line === null ? code ? "cur" : "In use" : code ? `cur: ${s.cur}` : `Now ${s.cur}` : code ? "out" : "Light"), pic("rp", y, tab ? "table" : "bulb", tab ? 17 : 21));
      if (tab) {
        s.segs.forEach(([a, b, c]) => hall.push(box(a, b, y, { k: "s" + a, cls: c === s.best ? "on" : "seen" }), txt("sv" + a, (a + b) / 2, y, c)));
        if (s.line !== null) hall.push({ s: "line", k: "now", a: [s.line, 0], b: [s.line, n + 1.35], cls: "on" });
      } else {
        s.out.forEach(([a, b], j) => hall.push(box(a, b, y, { k: "o" + j, cls: s.now !== null && j === s.out.length - 1 ? "on" : "seen", fill: "var(--acsoft)" }), txt("ov" + j, (a + b) / 2, y, `${a}–${b}`)));
        for (const h of s.bad) hall.push(box(h, h + 1, y, { k: "d" + h, cls: "bad", fill: "var(--badbg)" }), txt("dv" + h, h + .5, y, code ? "miss" : "dark"));
        if (s.edge !== null) hall.push({ s: "line", k: "edge", a: [s.edge, 0], b: [s.edge, n + .35], cls: "wait" });
      }
      const O = s.out.map(([a, b]) => `[${a}, ${b}]`).join(", ");
      return [
        { t: "scene", can: "Press a bar to make it longer", x: [0, LAST], y: [0, n + 1.35], down: true, axes: true, xt: Array.from({ length: LAST }, (_, k) => k + 1), yt: [], h: 34 + 38 * (n + 1.35), mw: 520, cap: tab ? code ? "Bookings, and how many run at once" : "The hours each group plays, and tables in use" : s.edge !== null ? code ? "Dashed line: end of the last interval in out" : "Dashed line: where the light would go off" : code ? "Bookings, and the merged result" : "The hours each group plays, and the light", alt: "One bar for each booking along the hours 1 to 10", shapes: hall },
        tab ? { t: "vars", more: true, items: [[code ? "cur" : "Tables in use now", s.cur, s.now !== null ? "on" : ""], [code ? "best" : "Most at once so far", s.best, s.end ? "ok" : ""]] }
          : { t: "vars", more: true, items: code ? [["out", `[${O}]`, s.bad.length ? "bad" : ""]] : [["Stretches of light", s.out.length], ["Hours of light", s.out.reduce((t, o) => t + o[1] - o[0], 0)]].concat(s.bad.length ? [["Hours in the dark", s.bad.length, "bad"]] : []) },
      ];
    },
    tap(k, s, inp) {
      const i = +k.slice(1), x = parse(inp.b)[i]; if (!x) return null;
      if (k[0] === "b") { if (x.e < LAST) x.e++; else if (x.s === LAST - 1) x.s--; else x.e = x.s + 1; } else { const d = k[0] === "l" ? -1 : 1; x.s += d; x.e += d; }
      inp.b[i] = `${x.s}-${x.e}`; return { inp };
    },
    goals: [
      { n: { e: "\"Tables\": let Lou's group share time with all four others, and still need only 2 tables", c: "Max rooms: Lou overlaps the other 4, and still best = 2" }, ok: x => { const L = parse(x.inp.b); return x.end && x.inp.mode === "rooms" && L.length >= 5 && x.result === 2 && L.filter(y => clash(L[2], y)).length === L.length - 1; }, by: { inp: { mode: "rooms", b: ["3-4", "8-9", "2-9", "6-8", "5-6"] } },
        hint: { e: "Let Lou's group play for a long time. How must the others lie, so that no two of them play at once?", c: "Make Lou's booking long. How must the other four lie to each other?" }, how: { e: "Lou plays from 2 to 9, and the others come one after another in that time. Lou meets all four, but never more than 2 groups play at once.", c: "Lou is [2, 9], and the others don't overlap each other. So Lou overlaps all four, but cur never goes above 2." } },
      { n: { e: "5 groups: one single stretch of light, but one table is enough for everybody", c: "5 bookings: merge gives 1 interval, max_rooms gives 1" }, ok: x => { const L = parse(x.inp.b); return x.end && x.inp.mode !== "raw" && L.length >= 5 && merge(sorted(L)).length === 1 && tables(L) === 1; }, by: { inp: { mode: "merge", b: ["3-4", "8-9", "1-3", "6-8", "4-6"] } },
        hint: { e: "The light may never go off, and no two groups may play at once. So when must each group start?", c: "No gap, and no two at once. So where must each booking start?" }, how: { e: "Each group starts just when the one before stops: at 1, 3, 4, 6 and 8. So the light stays on, and the same table is free again each time.", c: "Each start equals the end before it. merge uses <=, so they become one interval, and max_rooms counts -1 first, so one room is enough." } },
      { n: { e: "\"Light, no order\": make a plan that leaves people in the dark for 7 hours or more", c: "Not sorted: make the result miss 7 hours or more" }, ok: x => x.end && x.inp.mode === "raw" && dark(parse(x.inp.b), x.result).length >= 7, by: { inp: { mode: "raw", b: ["9-10", "1-9"] } },
        hint: { e: "In this plan, the light is never switched on earlier. So who should be first in the list?", c: "Here the start of an interval never changes. So which booking should come first?" }, how: { e: "Ivo is first in the list, so the light goes on at 9. Kim has been playing since 1, but the light is only ever kept on longer: 8 hours in the dark.", c: "[9, 10] comes first, so out starts at 9. Then [1, 9] passes the test 1 <= 10, but only the end is updated: 8 hours are missing." } },
    ],
    think: ["See \"from, to\" pairs? <b>Sort them first</b>. By start for merging, by end for keeping as many as possible.", "After sorting, compare only with the last one you kept. Use <code>max</code> for the end, because a long one can swallow a short one.", "\"How many at once?\" is a different question. Count +1 when something starts and −1 when it ends, and remember the peak.", "Ask early: if one ends at 6 and the next starts at 6, do they overlap? For the light yes, for the tables no."],
    life: ["A calendar that shows several people's busy times as one block, so you can see the free gaps.", "Planning how many people must work at the busiest hour of a shop.", "A hotel checks how many rooms are taken on each night. A room given back on Friday can be used on Friday."],
    map: [["A group's booking", "An interval <code>[start, end]</code>"], ["Putting the groups in order of start", "<code>sorted(bookings)</code>"], ["A stretch of light", "One interval in <code>out</code>"], ["The light stays on for whoever plays longest", "<code>max(out[-1][1], end)</code>"], ["A group starts or stops", "The events <code>(start, 1)</code> and <code>(end, -1)</code>"], ["Tables in use now, and the most so far", "<code>cur</code> and <code>best</code>"]],
    limit: "Real groups come late and need a minute to change over. Here a table is free the moment a booking ends, and all times are full hours. The code works with any numbers.",
    py: ({ mode, b }) => `${mode === "rooms" ? "max_rooms" : "merge"}([${parse(b).map(x => `[${x.s}, ${x.e}]`).join(", ")}])`,
  });
})();
// ==== dsa.bits ====
// Bits: two rows of day switches are two numbers. &, | or ^ combines them, then the "on" days are counted in two ways.
(() => {
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"], W = [16, 8, 4, 2, 1], FULL = 31;
  const code = x => `<code>${x}</code>`, bin = n => "0b" + n.toString(2).padStart(5, "0"), ones = n => W.filter(w => n & w), nr = (n, one, many) => n + " " + (n === 1 ? one : many);
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], names = n => and(DAYS.filter((_, i) => n & W[i]));
  const OP = {
    and: { s: "&", f: (a, b) => a & b, row: "Both", when: "both drive", ask: "do both drive", rule: "A switch is on only if it's on in both rows. On those days they could share one car.", c: "A bit is 1 only if it's 1 in both numbers." },
    or: { s: "|", f: (a, b) => a | b, row: "Any", when: "at least one drives", ask: "does at least one drive", rule: "A switch is on if it's on in one row or in both. On those days their parking place is used.", c: "A bit is 1 if it's 1 in either number, or in both." },
    xor: { s: "^", f: (a, b) => a ^ b, row: "One", when: "just one drives", ask: "does just one of them drive", rule: "A switch is on if the two rows differ. On those days one of them drives alone.", c: "A bit is 1 if the two bits differ. Equal bits cancel out." },
  };
  const uniq = (right, pool) => { const o = [...new Set([right, ...pool, 1])].slice(0, 3).sort((a, b) => a - b); return { opts: o.map(String), a: o.indexOf(right) }; };

  function run({ op, how, mia, sam }, add) {
    const O = OP[op], res = O.f(mia, sam), jump = how === "jump", K = ones(res).length;
    let days = null, less = null, was = null, count = null, worth = false, last = false, hit = 0, end = false, keys = [0, 1, 2, 3, 4], z = 0;
    const S = () => ({ days, res: end ? 0 : days, less, was, count, worth, last, hit, end, keys: keys.slice() });
    add(null, S(), `Each row is one week, with a switch for each day. Compare the two weeks: on which days ${O.ask}?`, "Five yes/no facts fit into one integer. Each switch is one <b>bit</b>, and Monday is the highest.");
    worth = true;
    add(null, S(), `Each place is worth twice as much as the one to its right. Add up the ones that are on, and a row becomes one number: ${mia} for Mia, ${sam} for Sam.`, `Bit values from the right are 1, 2, 4, 8, 16. So ${code(bin(mia))} is just another way to write ${mia}, and ${code(bin(sam))} is ${sam}.`);
    days = res;
    const pool = op === "xor" ? [mia + sam, mia | sam, mia & sam, 0] : op === "or" ? [mia + sam, mia & sam, mia ^ sam, FULL] : [mia + sam, mia | sam, mia ^ sam, 0];
    add([2], S(), O.rule + (res ? "" : " This time there is no such day."), `${O.c} ${code(`${mia} ${O.s} ${sam}`)} is ${res}, worked out for all bits in a single step.`,
      { q: { e: `The new row is on for the days when ${op === "and" ? "both drive" : op === "or" ? "at least one drives" : "just one of them drives"}. What number will it be?`, c: `What is ${mia} ${O.s} ${sam}?` }, ...uniq(res, pool), why: { e: `Go down each day on its own: Mia's switch, Sam's switch, new switch. ${mia + sam === res ? "Here it equals the sum, because no day is on in both rows." : `Adding ${mia} and ${sam} would mix up the days.`}`, c: `Bitwise operators look at one position at a time. ${mia + sam === res ? "It equals the sum here only because no bit is 1 in both." : `They never carry into the next one, so it isn't ${mia + sam}.`}${op === "xor" ? " And ^ isn't a power in Python: that's **." : ""}` } });
    count = 0;
    const len = res ? res.toString(2).length : 0, R = jump ? K : len, rp = [K, len, 5, res, R + 1, R + 2];
    add([3], S(), jump ? "How many days is that? A trick finds each \"on\" day and never stops at an \"off\" one: take away 1, then keep what is on in both rows." : "How many days is that? We always look at the last switch only. Then the whole row slides one place to the right.", jump ? `${code("n & (n - 1)")} removes the lowest 1. The loop runs until ${code("days")} is 0.` : `${code("days & 1")} reads the lowest bit, and ${code("days >> 1")} brings the next one into its place.`,
      res ? { q: { e: `${jump ? "Each round crosses off one day that's on." : "Each round looks at one switch and slides the row."} How many rounds until every switch is off?`, c: "How many times will the while loop run?" }, ...uniq(R, rp), why: jump ? { e: `One round for each day that's on. The "off" days cost nothing.`, c: `One round for each 1 in ${code(bin(res))}. The zeros between them are skipped.` } : { e: `The first day that's on is ${DAYS[5 - len]}. It has to slide all the way to the right end, so every place up to it costs a round, on or off.`, c: `The highest 1 is bit ${len - 1}, so it takes ${nr(len, "shift", "shifts")} until nothing is left. Zeros cost a round too.` } } : null);
    let n = 0;
    while (days) {
      n++;
      if (jump) {
        const low = days & -days, i = W.indexOf(low), after = DAYS.slice(i + 1); less = days - 1; was = days; hit = 0;
        const flip = days ^ less;
        add([4], S(), `Take 1 away from ${days}. ${after.length ? `${DAYS[i]}, the last "on", goes off and ${and(after)} after it ${after.length > 1 ? "go" : "goes"} on.${n === 1 ? " It's like 2000 − 1 = 1999: the 2 drops, the zeros turn over." : ""}` : `${DAYS[i]} is on and worth exactly 1, so only that switch changes.`}`, `Line 5 first needs ${code("days - 1")}, which is ${less}. ${after.length ? "Borrowing turns the lowest 1 into 0 and every 0 below it into 1. All bits to the left stay the same." : "The lowest bit is 1, so nothing needs to be borrowed and only that bit changes."}`,
          n === 1 && i > 0 && i < 4 ? { q: { e: `The row is worth ${days}. Take 1 away. Which switches change?`, c: `days is ${bin(days)}. Which bits differ in days - 1?` }, opts: [{ e: "Only the last one, Fri", c: "Only bit 0" }, { e: "All five", c: "All five bits" }, { e: names(flip), c: `Bits 0 to ${4 - i}` }], a: 2, why: { e: `Fri is off, so there's no 1 to take away there. ${DAYS[i]} has to give: it goes off, and the smaller ones after it go on.`, c: "Bit 0 is 0, so the subtraction borrows from the lowest 1. Everything from there down flips." } } : null);
        days = days & less; count++; hit = low;
        add([5, 6], S(), `Keep only what is on in both rows, ${was} and ${less}. ${DAYS[i]} is gone, everything before it stays, and we've counted ${nr(count, "day", "days")}.`, `${code(`${was} & ${less}`)} is ${days}: exactly the lowest 1 has disappeared. That was one more day, so ${code("count")} is ${count}.`);
      } else {
        const old = days; if (n > 1) { days >>= 1; keys = ["z" + z++, ...keys.slice(0, 4)]; }
        const on = days & 1, day = DAYS[5 - n]; count += on; last = true;
        const e = on ? "on, so we count it" : "off, so the count stays", c = `${code(`${days} & 1`)} is ${on}, so ${code("count")} ${on ? "goes up to" : "stays"} ${count}.`;
        add(n > 1 ? [6, 4, 5] : [4, 5], S(), n > 1 ? `The row slid one place, and the old last switch fell off the end. Now ${day} is last: it's ${e}.` : `${day} is the last switch: it's ${e}.`, n > 1 ? `${code(`${old} >> 1`)} dropped the lowest bit and left ${days}: half of ${old}${old & 1 ? ", rounded down" : ""}. ${c}` : c);
        if (days < 2) break;
      }
    }
    less = null; last = false; hit = 0; end = true; days = res; keys = [0, 1, 2, 3, 4];
    add(!jump && res ? [6, 4, 7] : [4, 7], S(), !res ? "No switch is on, so there's nothing to count. The new row is worth 0." : `${nr(count, "day", "days")}: ${names(res)}. It took ${nr(n, "round", "rounds")}${jump ? n < 5 ? ", not 5" : "" : K < n ? `, though only ${nr(K, "day is", "days are")} on` : ""}.`,
      !res ? `${code("days")} is 0 from the start, so the loop never runs. Returns 0.` : `Returns ${count} after ${nr(n, "round", "rounds")}. ${jump ? "One round for each 1. Python has this built in: <code>days.bit_count()</code>." : "One round for each place up to the highest 1. <code>days & (days - 1)</code> would need only one for each 1."}`);
    return count;
  }

  PLAY({
    id: "dsa.bits",
    name: { e: "Two weeks of driving, compared with switches", c: "&, |, ^ and counting bits" },
    aim: { e: "Compare two whole weeks in one step, and count the days without checking each one.", c: "Combine rows of bits with &, | and ^, and count the 1s with n & (n - 1)." },
    link: { e: "Each switch is a bit, and each week is one number. \"Both\" is the sign &, \"at least one\" is |, \"just one\" is ^. Counting works by taking 1 away again and again.", c: "& keeps what both have, | what at least one has, ^ what differs. n & (n - 1) drops the lowest 1, so the loop runs once for each 1." },
    story: { e: "Mia and Sam drive to the same workplace, but not every day. A switch that is on means: they drive that day.", c: "Each week is one integer with five bits. One operator compares two weeks, and a loop counts the days." },
    task: ({ op }) => ({ e: `Find out on which days ${OP[op].when}, and how those days are counted.`, c: `Work out <code>mia ${OP[op].s} sam</code>, and say how often the loop runs.` }),
    press: { e: "Press any switch in Mia's or Sam's row to turn it on or off.", c: "Press a bit of <code>mia</code> or <code>sam</code> to flip it." },
    watch: ({ op, how, mia, sam }) => !OP[op].f(mia, sam) ? { e: "Go down the days one by one. Is there any day when the new switch goes on?", c: "Compare the two numbers bit by bit. Is there any place where the result gets a 1?" }
      : how === "jump" ? { e: "The dashed frames when 1 is taken away. Where do they start, and what stays as it was?", c: "The dashed bits in <code>days - 1</code>. Where do they start, and what stays as it was?" }
      : { e: "Only the switch at the right end is read. Does a day that is off cost a round too?", c: "<code>days & 1</code> reads only the last bit. Does a 0 cost a round too?" },
    got: ({ op, how, mia, sam }) => !OP[op].f(mia, sam) ? { e: "A whole week is one number, so one step compares all the days, each on its own. If the new row is worth 0, no day fits the question. You know that at once, without looking at a single day.", c: "One operator works on all bits at once, and no bit affects its neighbour. If the result is 0, no place fits. And since 0 counts as false in Python, <code>while days</code> needs no extra check for this case." }
      : how === "jump" ? { e: "A whole week is one number, so one step compares all the days. Take 1 away, keep only what is on in both rows, and the last \"on\" is gone. So each round removes one day, and days that are off cost nothing.", c: "One operator compares all bits at once. <code>days - 1</code> flips the lowest 1 and the zeros below it. So <code>days & (days - 1)</code> removes just that 1, and zeros cost no round." }
      : { e: "A whole week is one number, so one step compares all the days. Then you read one switch at a time and slide the row. That is easy to follow, but days that are off can cost a round too.", c: "One operator compares all bits at once. <code>days & 1</code> reads the last bit and <code>days >> 1</code> drops it. That is easy to follow, but every zero on the way costs a round too." },
    quiz: { q: { e: "At 8 o'clock you write down a row: each lamp in the house, on or off. At 9 you write a second row. Which lamps have changed?", c: "Each bit of <code>before</code> and <code>after</code> is a lamp, 1 for on. Which result has a 1 exactly where a lamp changed?" },
      opts: [{ e: "Those that are on in both rows", c: "before & after" }, { e: "Those that are on in just one row", c: "before ^ after" }, { e: "Those that are on in at least one row", c: "before | after" }], a: 1,
      why: { e: "A lamp that changed is on in one row and off in the other. On in both rows means it stayed on, and off in both means it stayed off.", c: "<code>^</code> gives 1 where two bits differ. <code>&</code> finds the lamps that are on both times, and <code>|</code> those that are on at least once." } },
    start: { op: "and", how: "jump", mia: 30, sam: 21 }, keep: true,
    inputs: [
      { k: "op", n: { e: "Which days?", c: "Operator" }, t: "pick", opts: [["and", { e: "Both drive", c: "&" }], ["or", { e: "At least one", c: "|" }], ["xor", { e: "Just one", c: "^" }]] },
      { k: "how", n: { e: "Counting", c: "Count with" }, t: "pick", opts: [["jump", { e: "Jump to \"on\"", c: "n & (n - 1)" }], ["slide", { e: "Slide the row", c: "n >> 1" }]] },
    ],
    turn: { inp: { op: "and", how: "jump", mia: 30, sam: 23 }, e: "Sam's week has changed. On which days do both drive now, and how many rounds does it take?", c: "sam is 23 now. What is 30 & 23, and how many times does the loop run?" },
    tries: [
      { n: { e: "Slide instead of jump", c: "Count with shifts" }, inp: { op: "and", how: "slide", mia: 30, sam: 21 } },
      { n: { e: "Only one drives", c: "XOR" }, inp: { op: "xor", how: "jump", mia: 30, sam: 21 } },
      { n: { e: "Never on the same day", c: "No common bit" }, inp: { op: "and", how: "jump", mia: 20, sam: 11 } },
    ],
    random(r) { const n = k => Math.floor(r() * k); return { op: ["and", "or", "xor"][n(3)], how: ["jump", "slide"][n(2)], mia: 1 + n(31), sam: 1 + n(31) }; },
    hint: { e: "\"Which days?\" chooses the question. \"Counting\" chooses how the days are counted.", c: "Pressing a bit of <code>mia</code> or <code>sam</code> flips it. That's <code>mia ^= 1 << i</code>." },
    code: ({ op, how }) => R`def count_days(mia, sam):
    days = mia ${OP[op].s} sam
    count = 0
    while days:
        ${how === "jump" ? "days = days & (days - 1)" : "count += days & 1"}
        ${how === "jump" ? "count += 1" : "days = days >> 1"}
    return count`,
    run,
    draw(s, { inp, code: C }) {
      const O = OP[inp.op], res = O.f(inp.mia, inp.sam), known = s.days !== null, busy = s.count !== null && !s.end, val = n => s.worth ? " = " + n : "";
      // one row of the week: on days as cars, with the word
      const bits = (n, o = {}) => W.map((w, i) => { const on = !!(n & w), cls = o.cls ? o.cls(w, on) : on ? "seen" : ""; return { v: C ? on ? 1 : 0 : on ? "on" : "off", pic: o.car && on && !C ? "car" : undefined, cls, ...(o.tap ? { tap: o.tap + i, lbl: `${o.name}, ${DAYS[i]}: ${on ? "on" : "off"}. Press to switch ${on ? "off" : "on"}` } : {}) }; });
      const rows = [[C ? "mia" + val(inp.mia) : "Mia", bits(inp.mia, { car: 1, tap: "m", name: "Mia" })], [C ? "sam" + val(inp.sam) : "Sam", bits(inp.sam, { car: 1, tap: "s", name: "Sam" })]];
      if (s.worth) { rows.unshift([C ? "bit value" : "Worth", W.map(v => ({ v }))]); rows.push([C ? `mia ${O.s} sam` : O.row, known ? bits(res, { car: 1 }) : W.map(() => ({ v: "?", cls: "dim" }))]); }
      const B = [{ t: "grid", k: "week", more: busy, can: C ? "Press a bit of mia or sam to flip it" : "Press a switch in Mia's or Sam's row", cap: !s.worth ? C ? "Two weeks as bits" : "Who drives when" : C ? `mia ${O.s} sam = ${known ? res : "?"}` : `Worth together. Mia: ${inp.mia}, Sam: ${inp.sam}, ${O.row.toLowerCase()}: ${known ? res : "?"}`, cols: DAYS, rows: rows.map(r => r[0]), cells: rows.map(r => r[1]) }], cap = C ? `count = ${s.count}` : `Days counted so far: ${s.count}`;
      if (busy && inp.how === "jump") {
        // three rows from the start: the row, the same less 1, and what is on in both. "?" until it is known
        const no = W.map(() => ({ v: "?", cls: "dim" })), top = s.less === null ? s.days : s.was, r = [
          [C ? `days = ${top}` : `row = ${top}`, bits(top)],
          s.less === null ? [C ? "days - 1" : `${top} − 1`, no] : [C ? `days - 1 = ${s.less}` : `${top} − 1 = ${s.less}`, bits(s.less, { cls: (w, on) => (s.was ^ s.less) & w ? "wait" : on ? "seen" : "" })],
          s.hit ? [C ? `${top} & ${s.less} = ${s.days}` : `both = ${s.days}`, bits(s.days, { cls: (w, on) => s.hit === w ? "dim" : on ? "seen" : "" })] : [C ? s.less === null ? "both with &" : `${top} & ${s.less}` : "both", no]];
        B.push({ t: "grid", k: "jump", cap, cols: DAYS, rows: r.map(x => x[0]), cells: r.map(x => x[1]) });
      } else if (busy) B.push({ t: "cells", k: "slide", cap: C ? `days = ${s.days}, ${cap}` : cap, idx: s.keys[0] === 0 ? DAYS : undefined, items: bits(s.days).map((x, i) => ({ ...x, k: s.keys[i], cls: s.last && i === 4 ? "on" : x.cls })) });
      if (s.count !== null) B.push({ t: "vars", k: "vars", more: true, items: [...(C ? [["days", bin(s.res)]] : []), [C ? "count" : "Days counted", s.count, s.end ? "ok" : ""]] });
      return B;
    },
    tap(k, s, inp) { inp[k[0] === "m" ? "mia" : "sam"] ^= W[+k.slice(1)]; return { inp }; },
    goals: [
      { n: { e: "\"Both drive\": exactly one shared day, though no day is without a driver", c: "&: count is 1, while mia | sam has all five bits" }, ok: x => x.end && x.inp.op === "and" && x.result === 1 && (x.inp.mia | x.inp.sam) === FULL, by: { inp: { op: "and", how: "jump", mia: 28, sam: 7 } },
        hint: { e: "Every day needs at least one driver. On how many days may there be two?", c: "mia | sam needs all five bits. How many of them may both have?" }, how: { e: "Mia drives from Monday to Wednesday, and Sam from Wednesday to Friday. Only on Wednesday both switches are on, and no day is without a driver.", c: "mia is 0b11100 and sam is 0b00111. Only bit 2 is 1 in both, and together they have all five." } },
      { n: { e: "\"Just one\": both drive on 3 days or more, and yet the new row is all off", c: "^: both have 3 bits or more, and days is 0" }, ok: x => x.end && x.inp.op === "xor" && x.result === 0 && ones(x.inp.mia).length > 2, by: { inp: { op: "xor", how: "jump", mia: 26, sam: 26 } },
        hint: { e: "\"Just one\" looks for days when the rows differ. So how must the two rows look?", c: "^ gives 1 where two bits differ. So how must the two numbers look?" }, how: { e: "Mia and Sam both drive on Monday, Tuesday and Thursday. The two rows never differ, so \"Just one\" finds no day at all.", c: "mia and sam are both 26. Equal bits cancel out, so 26 ^ 26 is 0 and the loop never runs." } },
      { n: { e: "\"Slide the row\": make it take 5 rounds to count a single day", c: "n >> 1: 5 rounds of the loop, but count is 1" }, ok: x => x.end && x.inp.how === "slide" && x.result === 1 && OP[x.inp.op].f(x.inp.mia, x.inp.sam) === 16, by: { inp: { op: "and", how: "slide", mia: 24, sam: 19 } },
        hint: { e: "The row slides until the day that is on reaches the right end. Which day has the longest way?", c: "One round for each shift. Which single bit needs the most shifts?" }, how: { e: "Only Monday is on in both rows, and it's the furthest left. The row has to slide 4 times until Monday is last, so that makes 5 rounds for one day.", c: "mia & sam is 16, so only bit 4 is 1. It takes 5 rounds to get it out on the right, although count is only 1." } },
    ],
    think: ["Many yes/no facts about one thing? Think of <b>one number with a switch for each</b>. Then two whole rows can be compared in one step.", "Say the question in words first. \"Both\" is <code>&</code>, \"at least one\" is <code>|</code>, \"different\" is <code>^</code>.", "Equal things cancel with <code>^</code>. If every number in a list comes twice except one, <code>^</code> of them all leaves that one.", "<code>n & (n - 1)</code> removes the last 1. If nothing is left, <code>n</code> had a single 1: a power of two (check that <code>n</code> isn't 0)."],
    life: ["File permissions on Linux: read is 4, write is 2, run is 1. So 6 means \"read and write\".", "A home network: your device uses <code>&</code> with a mask to see whether an address is in the same network.", "Colours on a screen: red, green and blue are often packed into one number and taken out with shifts and <code>&</code>."],
    map: [["A switch, on or off", "A bit, 1 or 0"], ["A person's whole week", "One integer, such as <code>mia</code>"], ["On in both, in at least one, in just one", "<code>&</code>, <code>|</code>, <code>^</code>"], ["Turning one switch", "<code>mia ^= 1 << i</code>"], ["Crossing off the last day that's on", "<code>days & (days - 1)</code>"], ["Sliding the row to the right", "<code>days >> 1</code>"]],
    limit: "This row has five places. Python's whole numbers have as many as they need, so a <code>1</code> never falls off on the left. Negative numbers act as if they had endless 1s there, and both loops would run for ever.",
    py: ({ mia, sam }) => `count_days(${mia}, ${sam})`,
  });
})();
