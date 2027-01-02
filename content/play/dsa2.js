// ==== dsa.two ====
// Two pointers: spend a gift card exactly on two things. The table of all pairs shows why every move is safe on a sorted shelf.
(() => {
  const c = t => `<code>${t}</code>`, pairs = n => n === 1 ? "1 pair" : n + " pairs", up = L => L.every((x, i) => !i || L[i - 1] <= x);
  const walk = (a, t) => { let l = 0, r = a.length - 1; while (l < r) { const s = a[l] + a[r]; if (s === t) return [l, r]; if (s < t) l++; else r--; } return null; };
  const fits = (a, t) => a.flatMap((x, i) => a.slice(i + 1).map((y, k) => [i, i + 1 + k])).filter(([i, j]) => a[i] + a[j] === t);
  // a customer puts one thing back in the wrong place: at the far end (the last one goes to the front)
  const moveOne = (a, i) => { const b = a.slice(), [x] = b.splice(i, 1); if (i === a.length - 1) b.unshift(x); else b.push(x); return b; };
  // mixing up: take the first move that breaks the order, better one that also hides a pair
  const mix = (a, t) => { const L = a.map((_, i) => moveOne(a, i)).filter(b => !up(b)); return L.find(b => fits(b, t).length && !walk(b, t)) || L[0] || a; };
  const SHELF = [2, 4, 6, 9, 10, 12];
  PLAY({
    id: "dsa.two",
    name: { e: "Which two things use up the gift card?", c: "Two pointers from both ends of a sorted list" },
    aim: { e: "See how one look at the total rules out many pairs at once, if the shelf is in order.", c: "Find a pair with a given sum in a sorted list in O(n), and know why it's safe." },
    link: { e: "Your hands are the two pointers, one at each end of a list. The total says which one moves, and each move rules out many pairs. That's only safe if the list is sorted.", c: "One index at each end of a sorted list. Too small: left += 1. Too large: right -= 1. Every move drops all pairs of one value, so n - 1 moves are enough." },
    story: { e: "Spend a whole gift card on exactly two things. Your hands start at the two ends of the shelf.", c: "Find two values that add up to " + c("target") + " without trying every pair. This needs a sorted list." },
    task: ({ prices }) => up(prices) ? { e: "Find the two things that cost exactly as much as the card. Which hand has to move each time?", c: "Say which pointer moves next, and which pairs that rules out." } : { e: "See if your hands still find the pair on a mixed-up shelf.", c: "See if the pointers still find the pair in an unsorted list." },
    press: { e: "Press a thing, and a customer puts it back in the wrong place.", c: "Press a price to move it to the far end, so that the list isn't sorted any more." },
    watch: { e: "Which hand moves after each sum, and which pairs you never have to add up.", c: "Which of <code>left</code> and <code>right</code> moves after each <code>total</code>, and which pairs are never added." },
    got: { e: "The shelf is in order. A sum that is too small means the left thing fits nothing that is left, so the left hand moves. Too big, and the right hand moves. Each move rules out many pairs at once.", c: "The list is sorted. If <code>total</code> is too small, <code>prices[left]</code> can't pair with anything left, so <code>left += 1</code>. Too big: <code>right -= 1</code>. One pass, O(n), not O(n²) pairs." },
    quiz: { q: { e: "The things on the shelf are not in order. Can you still trust the rule \"too little, so move the left hand\"?", c: "<code>prices</code> is not sorted. Is \"total too small, so left += 1\" still safe?" },
      opts: ["No, it can walk past the right pair", "Yes, always", "Only if the sum is even"], a: 0,
      why: { e: "The rule is only safe because everything further right is bigger. Without order, a move can walk past the pair you want.", c: "The move is safe only because the values grow from left to right. Unsorted, it can skip a valid pair: sort first, or use a set." } },
    start: { order: "sorted", target: 15, prices: SHELF },
    inputs: [
      { k: "target", n: { e: "Gift card", c: "target" }, t: "range", min: 2, max: 40 },
      { k: "order", n: { e: "Shelf", c: "Order" }, t: "pick", opts: [["sorted", { e: "In price order", c: "Sorted" }], ["mixed", { e: "Mixed up", c: "Not sorted" }]] },
      { k: "prices", n: { e: "Prices on the shelf", c: "prices (whole numbers)" }, t: "list", max: 30 },
    ],
    fix(n, k) { if (n.prices.every(Number.isInteger)) { if (n.order === "sorted") n.prices.sort((a, b) => a - b); else if (k === "order" || k === "prices" && up(n.prices)) n.prices = mix(n.prices, n.target); } return n; },
    check: ({ prices: p }) => p.length < 3 || p.length > 6 ? "Put 3 to 6 things on the shelf." : p.some(x => !Number.isInteger(x) || x < 1 || x > 20) ? "Use whole prices from 1 to 20, with commas between them." : "",
    turn: { inp: { order: "sorted", target: 16, prices: [3, 5, 8, 11, 14, 17] }, e: "Another shelf, and the card is worth 16. Which hand moves each time, and why is that safe?", c: "Other prices, and the target is 16. Which pointer moves each time, and why is that safe?" },
    tries: [
      { n: { e: "A card that nothing fits", c: "No such pair: 17" }, inp: { order: "sorted", target: 17, prices: SHELF } },
      { n: { e: "Two things at 5", c: "Two equal values" }, inp: { order: "sorted", target: 10, prices: [3, 5, 5, 8, 11] } },
      { n: { e: "Somebody mixed it up", c: "Not sorted" }, inp: { order: "mixed", target: 15, prices: [2, 6, 9, 10, 12, 4] } },
    ],
    random(r) {
      const n = 5 + Math.floor(r() * 2), s = new Set(); while (s.size < n) s.add(1 + Math.floor(r() * 18));
      const a = [...s].sort((x, y) => x - y), i = Math.floor(r() * (n - 1)), j = i + 1 + Math.floor(r() * (n - 1 - i)), target = r() < .8 ? a[i] + a[j] : 5 + Math.floor(r() * 25), m = r() < .15;
      return { order: m ? "mixed" : "sorted", target, prices: m ? mix(a, target) : a };
    },
    hint: { e: "Open <b>Details</b> to see all the pairs in a table. Press a total there to get a card for exactly that.", c: "Open <b>Details</b> to see every pair in a table. Press a sum there to make it the target." },
    code: R`def pair_with_sum(prices, target):
    left, right = 0, len(prices) - 1
    while left < right:
        total = prices[left] + prices[right]
        if total == target:
            return [left, right]
        if total < target:
            left += 1
        else:
            right -= 1
    return None`,
    run({ prices: p, target: t }, add) {
      const n = p.length, all = n * (n - 1) / 2, ok = up(p), st = { l: 0, r: n - 1, look: false, gone: [], found: null, lost: [], looks: 0, all };
      add(2, st, `Your card is worth ${t}. The ${n} things on the shelf make ${all} possible pairs. ${ok ? `The shelf is in order of price. Your left hand starts at the cheapest, ${p[0]}, your right hand at the most expensive, ${p[n - 1]}.` : "But the shelf isn't in order today: does the trick still work?"}`,
        `${c("left")} starts at index 0 and ${c("right")} at index ${n - 1}. A double loop would add up as many as ${all} pairs. ${ok ? `This list is sorted, and that helps.` : "This list is <b>not</b> sorted."}`);
      let moves = 0, asks = 0, last = null, back = false;
      while (st.l < st.r) {
        const { l, r } = st, a = p[l], b = p[r], s = a + b, d = Math.abs(s - t); st.look = true; st.looks++;
        if (s === t) {
          st.found = [l, r];
          add([3, 4, 5, 6], st, ok ? `${a} + ${b} = ${t}: the card is used up. You added up ${pairs(st.looks)} instead of all ${all}.` : `${a} + ${b} = ${t}. You found it, but only with luck: on a mixed-up shelf the rule can rule out the right pair.`,
            ok ? `Returns ${c(`[${l}, ${r}]`)} after ${st.looks} ${st.looks === 1 ? "sum" : "sums"}. Each round moves one pointer by one place, so ${n} values take at most ${n - 1} rounds: O(n) instead of O(n²).` : `Returns ${c(`[${l}, ${r}]`)}. The answer is right, but nothing guarantees it: the rule for moving only works on a sorted list.`);
          return [l, r];
        }
        const low = s < t;
        add([3, 4, 5], st, st.looks === 1 ? `${a} + ${b} = ${s}. That is ${d} too ${low ? "little" : "much"}, so one hand has to move.` : `Now ${a} + ${b} = ${s}, ${d} too ${low ? "little" : "much"}.${st.looks === 2 ? ok ? " Look at the total only: it tells you which hand to move." : " You go on with the same rule." : r - l > 1 ? ` ${pairs((r - l + 1) * (r - l) / 2)} left, this one included.` : " Your hands are next to each other, so this was the last pair."}`,
          `${c("total")} is ${a} + ${b} = ${s}, ${d} ${low ? "below" : "above"} the target. ${st.looks === 1 ? "The comparison decides which pointer moves." : r - l > 1 ? "Not equal, so one pointer has to move." : "The pointers are neighbours, so this was the last pair."}`);
        let q = null; const [mv, st2] = low ? [a, b] : [b, a], hand = low ? "left" : "right", other = low ? "right" : "left";
        if (!ok) {
          if (!moves) q = { q: { e: `The rule says: too ${low ? "little, so move the left hand" : "much, so move the right hand"}. Can you trust it on this shelf?`, c: `The code does ${low ? "left += 1" : "right -= 1"}. Is that safe when the list isn't sorted?` }, opts: [{ e: "Yes, the total still tells you what to do", c: "Yes, it only compares the total" }, { e: `No, ${mv} could still fit with something in between`, c: `No, ${mv} may still have its partner in between` }], a: 1, why: low ? { e: `You would need to know that ${b} is the most expensive thing left. On a mixed-up shelf you don't know that.`, c: `The rule needs prices[right] to be the largest value left. Only sorting guarantees that.` } : { e: `You would need to know that ${a} is the cheapest thing left. On a mixed-up shelf you don't know that.`, c: `The rule needs prices[left] to be the smallest value left. Only sorting guarantees that.` } };
        } else if (!moves) {
          q = { q: { e: `${s} is too ${low ? "little" : "much"}. Which hand do you move?`, c: `total = ${s}, target = ${t}. Which pointer moves?` }, opts: [{ e: "Right hand, to something cheaper", c: "right -= 1" }, { e: "Left hand, to something more expensive", c: "left += 1" }, { e: "Both hands, one step each", c: "Both of them" }], a: low ? 1 : 0, why: low ? { e: `The right hand holds the most expensive thing already. Only the left hand can make the total bigger.`, c: `prices[right] is the largest value, so only a larger prices[left] can raise the total.` } : { e: `The left hand holds the cheapest thing already. Only the right hand can make the total smaller.`, c: `prices[left] is the smallest value, so only a smaller prices[right] can lower the total.` } };
        } else if (asks === 1 && r - l > 1 && a !== b) {
          q = { q: { e: `So the ${hand} hand leaves ${mv}. Which pairs can you rule out?`, c: `${hand} moves away from ${mv}. Which pairs are ruled out?` }, opts: [{ e: `Only ${a} + ${b}`, c: `Only ${a} + ${b}` }, { e: `Every pair with ${mv}`, c: `Every pair with ${mv}` }, { e: `Every pair with ${st2}`, c: `Every pair with ${st2}` }], a: 1, why: { e: `${st2} is the ${low ? "most expensive" : "cheapest"} thing left. If ${mv} costs too ${low ? "little" : "much"} with that, it does with everything else too.`, c: `${st2} is the ${low ? "largest" : "smallest"} value left. Any other partner for ${mv} gives a sum that is ${low ? "no larger" : "no smaller"}.` } };
        } else if (!back && last && last.low !== low) {
          back = true;
          q = { q: { e: `Now it's too ${low ? "little" : "much"}. Should the ${other} hand go back to ${last.v}?`, c: `The total is too ${low ? "small" : "large"}. Should ${other} go back to ${last.v}?` }, opts: [{ e: `No, all pairs with ${last.v} are out`, c: `No, every pair with ${last.v} is ruled out` }, { e: `Yes, one step back may be the answer`, c: "Yes, it may have gone too far" }], a: 0, why: { e: `Every pair with ${last.v} costs too ${low ? "much" : "little"} or was ruled out before. That's why your hands never turn round.`, c: `Pointers never turn round, because nothing they passed can be part of an answer. So there are at most n - 1 moves.` } };
        }
        if (q) asks++;
        const out = low ? Array.from({ length: r - l }, (_, k) => [l, l + 1 + k]) : Array.from({ length: r - l }, (_, k) => [l + k, r]);
        st.gone.push(...out.map(x => x.join("-"))); st.look = false; if (low) st.l++; else st.r--; moves++; last = { low, v: mv };
        const k = out.length;
        add(low ? [7, 8] : [7, 10], st,
          !ok ? (k === 1 ? `Only this pair was left with ${mv}, and it doesn't fit. Rule it out.` : moves === 1 ? `The rule skips ${k} pairs with ${mv}. But something ${low ? "more expensive" : "cheaper"} than ${st2} may be hiding between your hands, and you never looked.` : `The rule skips ${k} pairs with ${mv}. Only ${a} + ${b} was really added up, the rest is a guess.`)
            : k === 1 ? `Only this pair was left with ${mv}, and it doesn't fit. Rule it out.` : low ? `${b} is the most expensive thing left, and even with that ${a} costs too little. ${moves === 1 ? `So ${a} fits with nothing: ${pairs(k)} gone, only one of them added up.` : `So the other ${k > 2 ? k - 1 + " pairs" : "pair"} with ${a} can go too.`}` : `${a} is the cheapest thing left, and even with that ${b} costs too much. ${moves === 1 ? `So ${b} fits with nothing: ${pairs(k)} gone, only one of them added up.` : `So the other ${k > 2 ? k - 1 + " pairs" : "pair"} with ${b} can go too.`}`,
          !ok ? (k === 1 ? `${c(low ? "left += 1" : "right -= 1")} drops the pair that was just added up.` : moves === 1 ? `${c(low ? "left += 1" : "right -= 1")} drops ${k} pairs with ${mv}. That is only right if ${st2} is the ${low ? "largest" : "smallest"} value between the pointers, and nobody checked that.` : `${c(low ? "left += 1" : "right -= 1")} drops ${k} pairs with ${mv}, but only ${a} + ${b} was tested.`)
            : low && k > 1 ? `${c("left += 1")} drops ${pairs(k)} with ${a}. ${b} is the largest value left, so no partner can lift ${a} to ${t}.` : k === 1 ? `${c(low ? "left += 1" : "right -= 1")} drops the pair that was just added up, and no other pair is left.` : `${c("right -= 1")} drops ${pairs(k)} with ${b}. ${a} is the smallest value left, so every partner gives more than ${t}.`, q);
      }
      st.lost = fits(p, t); const f = st.lost[0];
      const sure = { q: { e: `Your hands have met. Is it certain that no two things cost exactly ${t}?`, c: `left and right have met. Is it certain that no pair adds up to ${t}?` }, opts: [{ e: `No, you added up only ${st.looks} of ${all} pairs`, c: `No, only ${st.looks} of ${all} sums were tried` }, { e: "Yes, every pair was ruled out for a good reason", c: "Yes, every dropped pair was ruled out" }], a: ok ? 1 : 0, why: ok ? { e: "In price order, a pair is only ruled out when it must cost too little or too much. Nobody has to add it up.", c: "On a sorted list, each move only drops sums that must be too small or too large." } : { e: "On a mixed-up shelf the rule was only a guess, so a pair that fits may be among those you never added up.", c: "Without sorting, a move can drop a pair that was never tested, and that pair may be the answer." } };
      add([3, 11], st, f ? `Your hands meet, and you found nothing. But <b>${p[f[0]]} + ${p[f[1]]} = ${t}</b> was there! You skipped it without adding it up. The rule needs a shelf in order.` : ok ? `Your hands meet and every pair is ruled out for a good reason. So you can be sure: no two things cost exactly ${t}, and you added up only ${pairs(st.looks)}.` : `Your hands meet: nothing found. This time that's true, but on a mixed-up shelf you can't be sure.`,
        f ? `Returns ${c("None")}, which is wrong: ${p[f[0]]} + ${p[f[1]]} = ${t}. Sort first (O(n log n)), or remember seen values in a set, which works in any order and costs O(n) memory.` : ok ? `Returns ${c("None")}, and that is a proof: each dropped pair was too small or too large. ${st.looks} sums instead of ${all}.` : `Returns ${c("None")}. Correct here, but only by luck: on an unsorted list a dropped pair may be the answer.`, sure);
      return null;
    },
    draw(s, { inp: { prices: p, target: t }, code, end }) {
      const n = p.length, gone = new Set(s.gone), lost = new Set(s.lost.map(x => x.join("-"))), key = i => p[i] + "." + p.slice(0, i).filter(x => x === p[i]).length, a = p[s.l], b = p[s.r], cur = s.look || !s.gone.length;
      const bad = i => s.lost.some(x => x.includes(i));
      const one = (v, i) => ({ k: key(i), tap: "p" + i, lbl: `Price ${v}: put it at the ${i === n - 1 ? "front" : "end"}`, cls: s.found && s.found.includes(i) ? "ok" : bad(i) ? "bad" : s.l < s.r && (i === s.l || i === s.r) ? "on" : i < s.l || i > s.r || s.l >= s.r ? "dim" : "" });
      // each thing keeps its drawing when a customer moves it: the drawing goes by the price
      const line = p.map((v, i) => i).sort((i, j) => p[i] - p[j] || i - j), thing = i => ["cup", "ball", "book", "umbrella", "shirt", "lamp"][line.indexOf(i)];
      return [
        !code ? { t: "graph", k: "shelf", can: "Press a thing to mix up the shelf", h: 94, mw: 480, cap: up(p) ? "The shelf, in order of price" : "The shelf, mixed up", alt: "The things on the shelf with their prices", edges: [], nodes: p.map((v, i) => ({ v, x: 180 + (i - (n - 1) / 2) * 59, y: 32, pic: thing(i), pw: 44, box: true, bw: 44, sub: s.l < s.r && i === s.l ? "left hand" : s.l < s.r && i === s.r ? "right hand" : undefined, ...one(v, i) })) }
          : { t: "cells", k: "shelf", can: "Press a price to move it to the far end", cap: "prices", idx: true, ptr: s.l < s.r ? { left: s.l, right: s.r } : {},
          items: p.map((v, i) => ({ v, ...one(v, i) })) },
        { t: "grid", k: "pairs", can: code ? "Press a sum to make it the target" : "Press a total to get a card for it", more: true, cap: code ? "Every pair and its sum" : `All pairs, ${s.all - s.gone.length} left`, rows: p.slice(0, -1), cols: p.slice(1),
          cells: p.slice(0, -1).map((x, i) => p.slice(1).map((y, k) => { const j = k + 1, id = i + "-" + j; return j <= i ? { v: "", cls: "dim" } : { v: x + y, tap: "g" + (x + y), lbl: `${x} + ${y} = ${x + y}${gone.has(id) ? ", crossed out" : ""}. ${code ? "Make it the target" : "Get a card for this"}`, cls: s.found && s.found.join("-") === id ? "ok" : lost.has(id) ? "bad" : gone.has(id) ? "dim" : s.look && i === s.l && j === s.r ? "on" : "" }; })) },
        code ? { t: "vars", k: "sum", items: [["target", t, "seen"], ["total", s.look ? `${a} + ${b} = ${a + b}` : "?", s.found ? "ok" : ""], ["pairs left", s.all - s.gone.length]].concat(end ? [["return", s.found ? `[${s.found.join(", ")}]` : "None", s.found ? "ok" : s.lost.length ? "bad" : ""]] : []) }
          : { t: "list", k: "sum", kind: "plain", items: [{ k: "card", pic: "card", v: "Gift card: " + t }, { k: "both", pic: "basket", v: s.look ? `${a} + ${b} = ${a + b}` : end ? "nothing fits" : "? + ? = ?", cls: s.found ? "ok" : end ? "bad" : "" }] },
      ];
    },
    tap(k, s, inp) {
      const v = +k.slice(1);
      if (k[0] === "g") inp.target = v; else { inp.prices = moveOne(inp.prices, v); inp.order = up(inp.prices) ? "sorted" : "mixed"; }
      return { inp };
    },
    goals: [
      { n: { e: "Shelf in order: choose a card so that only the left hand ever moves, 4 times or more", c: "Sorted, a pair is found, and only left moves, at least 4 times" }, ok: x => x.end && up(x.inp.prices) && x.result && x.result[1] === x.inp.prices.length - 1 && x.result[0] >= 4, by: { inp: { order: "sorted", target: 22, prices: SHELF } },
        hint: { e: "The right hand never leaves the most expensive thing. So where is the pair?", c: "right never leaves the last index. So where is the pair?" }, how: { e: "It sets the card to 22. Only the two most expensive things, 10 + 12, make that. So every total before is too little, and only the left hand moves.", c: "It sets the target to 22 = 10 + 12, the two largest values. Every total before is too small, so only left moves, 4 times." } },
      { n: { e: "Mix up the shelf so that you miss two pairs that both fit the card", c: "Not sorted: return None although two different pairs fit" }, ok: x => x.end && !x.result && fits(x.inp.prices, x.inp.target).length >= 2, by: { inp: { order: "mixed", target: 16, prices: [4, 6, 9, 10, 12, 2] } },
        hint: { e: "What happens if the cheapest thing lies at the right end?", c: "What happens if the smallest value is at the last index?" }, how: { e: "It puts 2 at the right end and sets the card to 16. With 2 every total is too little, so the left hand walks past 4 + 12 and 6 + 10.", c: "It moves 2 to the last index, target 16. Every total with 2 is too small, so left walks past 4 + 12 and 6 + 10." } },
    ],
    think: ["Is it in order, or may you sort it? Then try one finger at each end.", "For every move, ask: <b>what am I ruling out, and why is that safe?</b> If you can't say it in one sentence, the rule is wrong.", "For three numbers with a given sum: sort, hold one of them, and squeeze the rest with two pointers.", "The other shape: both start on the left. One reads every item, the other marks where the next one to keep goes."],
    life: ["Merging two lists of names that are both in alphabetical order: one finger on each list, and always copy the name that comes first.", "Comparing your own list of payments with the bank's, both sorted by date. Whichever finger is behind moves on.", "Programs that tidy up memory can slide what is still needed to one side: one pointer reads, one marks where it goes."],
    map: [["The things, in order of price", "The sorted list <code>prices</code>"], ["Left hand, right hand", "<code>left</code> and <code>right</code>"], ["The gift card", "<code>target</code>"], ["What both things cost together", "<code>total</code>"], ["Too little: the left hand moves", "<code>total &lt; target</code>, so <code>left += 1</code>"], ["Crossing out all pairs of one thing", "One row or column of the double loop that is never run"]],
    limit: "The table of all pairs in Details is only there for you: the program never builds it, and that is the whole point. It returns the first pair it finds, even if others fit too.",
    py: ({ prices, target }) => `pair_with_sum(${JSON.stringify(prices)}, ${target})`,
  });
})();
// ==== dsa.window ====
// Sliding window: the longest stretch of a playlist without a repeat. Grow on the right, drop from the front while a song is in twice.
(() => {
  const SONG = { S: "Sun", R: "Rain", M: "Moon", W: "Water", F: "Fire", G: "Gold" }, PIC = { S: "sun", R: "rain", M: "moon", W: "water", F: "fire", G: "coins" }, KEYS = Object.keys(SONG);
  const c = t => `<code>${t}</code>`, songs = n => n === 1 ? "1 song" : n + " songs", and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  // where the longest run without a repeat really is: [start, length]
  const truth = s => { const seen = {}; let l = 0, b = [0, 0]; [...s].forEach((x, r) => { if (seen[x] >= l) l = seen[x] + 1; seen[x] = r; if (r - l + 1 > b[1]) b = [l, r - l + 1]; }); return b; };
  const FIRST = "GSMRSWFW";
  PLAY({
    id: "dsa.window",
    name: { e: "How long until a song plays twice?", c: "Sliding window: longest run without a repeat" },
    aim: { e: "See how a stretch that grows in front and shrinks behind finds the longest one in a single walk.", c: "Find the longest part without a repeat in O(n), with a window that only moves forward." },
    link: { e: "Your run is the window. It grows on the right by one song at a time, and shrinks on the left while a song is in twice. Nothing is counted again: that's a sliding window.", c: "right adds one character, left moves up while the rule is broken. Each character enters once and leaves at most once: O(n), even with a loop inside a loop." },
    story: { e: "You can't skip songs here. Your run is what you hear from play to stop: make it long, but with no song twice.", c: "Find the longest part of " + c("s") + " without a repeated character. The part from " + c("left") + " to " + c("right") + " is the window." },
    task: { e: "Find the longest run without a repeat. Which songs have to leave when one comes twice?", c: "Say how far left must move when a character repeats." },
    press: { e: "Press a song in the playlist to swap it for another one.", c: "Press a character of s to change it." },
    watch: ({ how }) => how === "fresh" ? { e: "Which songs are thrown away at each repeat, and whether they all had to go.", c: "What <code>left = right</code> throws away, and whether all of it had to go." }
      : { e: "Where your run begins and where it ends. Both only ever move forward.", c: "<code>left</code> and <code>right</code>. Both only ever move forward." },
    got: ({ how }) => how === "fresh" ? { e: "Starting a new run at every repeat is too hasty. It throws away songs that could have stayed, so it can miss the longest run.", c: "Setting <code>left = right</code> on a repeat drops characters that could have stayed in the window, so <code>best</code> can come out too small." }
      : { e: "Your run grew by one song at a time. When a song came twice, you dropped songs from the front until it was there once. Nothing was ever counted again from the start.", c: "<code>right</code> adds one character per step. While it is in the window twice, <code>left</code> moves up. Each character enters once and leaves once, so it is O(n)." },
    quiz: { q: { e: "A playlist has 1,000 songs. How often can one song join your run, and how often can it be dropped?", c: "<code>s</code> has 1,000 characters. How often can one character enter the window, and leave it?" },
      opts: ["Once in, once out at most", "Up to 1,000 times each", "Once for every repeat"], a: 0,
      why: { e: "The start and the end of the run only move forward, so no song is handled twice. That is why a long playlist stays cheap.", c: "left and right only move forward, so each character is added once and removed at most once: about 2n steps, O(n)." } },
    start: { how: "drop", s: FIRST },
    inputs: [
      { k: "how", n: { e: "When a song repeats", c: "On a repeat" }, t: "pick", opts: [["drop", { e: "Drop from the front", c: "Shrink (while)" }], ["fresh", { e: "Start again here", c: "Restart (left = right)" }]] },
      { k: "s", n: { e: "Playlist (first letters)", c: "s" }, t: "text", max: 12 },
    ],
    fix(n) { n.s = n.s.toUpperCase().replace(/[\s,]/g, ""); return n; },
    check: ({ s }) => /[^SRMWFG]/.test(s) ? "Use only the letters S, R, M, W, F and G. Each one is a song." : s.length < 2 ? "Put at least 2 songs on the playlist." : s.length > 12 ? "The playlist is full with 12 songs. Press a song in it to change it instead." : "",
    turn: { inp: { how: "drop", s: "SMSRWRG" }, e: "Another playlist, 7 songs. Which songs leave at each repeat, and how long is the longest run?", c: "Another string with 7 characters. How far does left move at each repeat, and what is best?" },
    tries: [
      { n: { e: "Start again at every repeat", c: "The tempting shortcut" }, inp: { how: "fresh", s: FIRST } },
      { n: { e: "Always the same song", c: "All the same" }, inp: { how: "drop", s: "SSSSS" } },
      { n: { e: "Two songs in turn, then new ones", c: "SMSMSMRW" }, inp: { how: "drop", s: "SMSMSMRW" } },
    ],
    random(r) { const n = 7 + Math.floor(r() * 5); let s = ""; while (s.length < n) { const x = KEYS[Math.floor(r() * 6)]; if (x !== s[s.length - 1] || r() < .2) s += x; } return { how: r() < .8 ? "drop" : "fresh", s }; },
    hint: { e: "Press a song in the playlist to swap it for another one. <b>Details</b> shows how often each song is in your run: press one there to add it at the end.", c: "Press a character of <code>s</code> to change it. <b>Details</b> shows <code>counts</code>: press a count to add that character at the end." },
    code: ({ how }) => how === "drop" ? R`def longest_unique(s):
    best = left = 0
    counts = {}
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        while counts[ch] > 1:
            counts[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best` : R`def longest_unique(s):      # too hasty: misses runs
    best = left = 0
    counts = {}
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        if counts[ch] > 1:
            left = right
            counts = {ch: 1}
        best = max(best, right - left + 1)
    return best`,
    run({ how, s }, add) {
      const drop = how === "drop", st = { left: 0, right: -1, best: 0, at: 0, counts: {}, twice: null, out: 0, end: false, miss: null };
      const nm = x => SONG[x], record = () => { const n = st.right - st.left + 1, up = n > st.best; if (up) { st.best = n; st.at = st.left; } return up; };
      let q1 = false, q2 = false;
      add([2, 3], st, `${songs(s.length)}, one after the other. Your run starts empty and takes in one song at a time from the right.${drop ? "" : " This time you try something quick: at a repeat, you start again."}`,
        `${c("left")} is where the window starts, ${c("best")} is the longest one so far. ${c("counts")} says how often each character is in the window${drop ? "" : ". This version restarts at a repeat"}.`);
      for (let r = 0; r < s.length; r++) {
        const x = s[r]; st.right = r; st.counts[x] = (st.counts[x] || 0) + 1;
        const n = r - st.left + 1;
        if (st.counts[x] < 2) {
          const up = record();
          add([4, 5, 6, 9], st, r === 0 ? `${nm(x)} is the first song, so the run has 1 song. Of course that's the best so far.` : up ? (n % 2 ? `${nm(x)} is new, so the run grows to ${n}, and the best grows with it.` : `${nm(x)} isn't in the run yet, so it can stay. That makes ${n}, the longest so far.`) : `${nm(x)} is new here, so the run grows to ${n}. The best stays ${st.best}: you write down only what is longer.`,
            r === 0 ? `${c(`counts["${x}"]`)} is 1, so nothing repeats. The window has ${c("right - left + 1")} = 1 character.` : up ? `${c(`counts["${x}"]`)} is 1, so the ${c(drop ? "while" : "if")} does nothing. ${c("best")} becomes ${r} - ${st.left} + 1 = ${n}.` : `No repeat, and the window has ${r} - ${st.left} + 1 = ${n} characters. ${c("max")} keeps ${st.best}.`);
          continue;
        }
        const old = s.indexOf(x, st.left), k = old - st.left + 1, between = s.slice(old + 1, r);
        st.twice = x;
        add([4, 5], st, `${nm(x)} is in the run already, so you would hear it twice. ${n > st.best ? `These ${n} songs don't count` : "This run doesn't count"} until that is repaired.`, `${c(`counts["${x}"]`)} is 2, so the window is not valid now. It must be repaired before ${c("best")} may look at it.`);
        if (!drop) {
          const q = !q1 && between ? (q1 = true, { q: { e: `You start again at the new ${nm(x)}. What do you lose that could have stayed?`, c: `left = right drops ${n - 1} characters. Which of them could have stayed?` }, opts: [{ e: "Nothing, all of it has to go", c: "None of them" }, { e: k > 1 ? `Everything before the old ${nm(x)}` : `The old ${nm(x)}`, c: k > 1 ? `"${s.slice(st.left, old)}", before the old ${x}` : `The old "${x}"` }, { e: `What lies between the two: ${and([...between].map(nm))}`, c: `"${between}", between the two` }], a: 2, why: { e: `Only the old ${nm(x)} is a problem, and what comes before it. The songs after it could have stayed in the run.`, c: `Only the old "${x}" breaks the rule. The window could start right after it, at index ${old + 1}.` } }) : null;
          st.left = r; st.counts = { [x]: 1 }; st.out += n - 1; st.twice = null; record();
          add([6, 7, 8, 9], st, between ? `Everything before the new ${nm(x)} is gone, also ${and([...between].map(nm))}. That was quick, but was it needed?` : `The two stood side by side, so everything before the new ${nm(x)} really had to go.`, `${c("left = right")} and a new ${c("counts")}. ${between ? `${c(between)}, right after the old one, is lost too, although nothing in it repeats.` : `Nothing lies between the two, so this loses nothing.`}`, q);
          continue;
        }
        let q = null;
        if (!q1 && between) {
          q1 = true;
          const o = [{ e: `Drop songs from the front until ${nm(x)} is in once`, c: `Move left until counts["${x}"] is 1` }, { e: `Start again at this ${nm(x)}`, c: "Set left = right" }, k > 1 ? { e: `Take out only the old ${nm(x)}`, c: `Delete only the old "${x}"` } : { e: `Leave out this ${nm(x)} and go on`, c: `Skip this "${x}"` }];
          q = { q: { e: `${nm(x)} is in the run twice. How do you lose as few songs as possible?`, c: `"${x}" is in the window twice. How is it repaired with the smallest loss?` }, opts: o, a: 0, why: { e: `A run has no holes: you can only change where it starts. ${between ? `Dropping from the front keeps ${and([...between].map(nm))}, starting again would lose ${between.length > 1 ? "them" : "it"}.` : "So drop from the front, but not more than needed."}`, c: `A window has no gaps, so only its ends can move. ${between ? `Shrinking keeps "${between}", a restart would lose it.` : "Shrink from the left, but only while the rule is broken."}` } };
        } else if (!q2 && k > 1) {
          q2 = true; const o = [...new Set([1, k, n - 1])].sort((a, b) => a - b).slice(0, 3);
          q = o.length > 1 ? { q: { e: `The new ${nm(x)} is a repeat. How many songs must leave from the front?`, c: `counts["${x}"] is 2. How many rounds does the while loop take?` }, opts: o.map(v => ({ e: songs(v), c: String(v) })), a: o.indexOf(k), why: { e: `Songs leave until the old ${nm(x)} is out, and that one is number ${k} from the front.`, c: `The old "${x}" is number ${k} in the window. With if instead of while, only one character would leave and the repeat would stay.` } } : null;
        }
        for (let j = 1; j <= k; j++) {
          const y = s[st.left], pos = st.left; st.counts[y]--; st.left++; st.out++;
          if (j < k) { add([6, 7, 8], st, j === 1 ? `${nm(y)} leaves from the front. ${nm(x)} is still in twice, so one is not enough.` : `${nm(y)} has to go as well: ${nm(x)} is still in twice.`, `${c(`s[${pos}]`)} is ${c(y)}, and leaving it out doesn't change ${c(`counts["${x}"]`)}. It is still 2, so ${c("while")} ${j === 1 ? "goes on" : "takes another round"}.`, j === 1 ? q : null); continue; }
          st.twice = null; const m = r - st.left + 1, up = record();
          add([6, 7, 8, 6, 9], st, `The old ${nm(x)} leaves, so the run is fine again with ${songs(m)}. ${between ? `${and([...between].map(nm))} could stay` : "Only the new one is left"}, and the best ${up ? "is now" : "stays"} ${st.best}.`, `The old ${c(x)} is out and ${c(`counts["${x}"]`)} is 1, so the loop stops. The window has ${m} ${m === 1 ? "character" : "characters"} and ${c("best")} is ${st.best}.`, j === 1 ? q : null);
        }
      }
      const last = st.right - st.left + 1, T = truth(s), kinds = new Set(s).size, o = [...new Set([last, st.best, kinds, s.length])].slice(0, 3).sort((a, b) => a - b), q = last < st.best && o.length > 1 ? { q: { e: `The playlist is over, and your run has ${songs(last)} now. What ${drop ? "is the answer" : "will you answer"}?`, c: `The loop is over and the window has length ${last}. What is returned?` }, opts: o.map(v => ({ e: songs(v), c: String(v) })), a: o.indexOf(st.best), why: { e: "The answer is the longest run on the way, not the last one. That's why you wrote it down each time.", c: "best keeps the largest length seen so far. The last window is just one of many." } } : null;
      const f = s.slice(st.at, st.at + st.best), g = s.slice(T[0], T[0] + T[1]); st.end = true; if (T[1] > st.best) { st.miss = T; }
      if (drop) add(10, st, `<b>${songs(st.best)}</b>: press play at ${nm(f[0])}${st.best > 1 ? `, stop after ${nm(f[st.best - 1])}` : ""}. Every song came in once and ${st.out || "none"} ${st.out === 1 ? "was" : "were"} dropped, so you never had to count a run again.`,
        `Returns ${c(st.best)}, the window ${c(f)}. ${c("right")} moved ${s.length} times and ${c("left")} ${st.out === 1 ? "once" : st.out + " times"}. Each character enters once and leaves at most once, so it is O(n), even with a loop inside a loop.`, q);
      else add(10, st, st.miss ? `You found ${songs(st.best)}, but there is a run of ${T[1]}: ${and([...g].map(nm))}. Starting again threw away songs that were fine.` : `${songs(st.best)}, and this time that's right: starting again lost nothing that mattered. Other playlists go wrong.`,
        st.miss ? `Returns ${c(st.best)}, but ${c(g)} has length ${T[1]}. Setting ${c("left = right")} jumps over windows that start between the old and the new character.` : `Returns ${c(st.best)}, which is right for this input. One input that works proves nothing: look for one that fails.`, q);
      return st.best;
    },
    draw(s, { inp, code }) {
      const p = inp.s, on = (i, a, n) => i >= a && i < a + n, live = !s.end && s.right >= 0, k = s.miss ? s.miss : [s.at, s.best], first = s.twice ? p.indexOf(s.twice, s.left) : -1;
      return [
        { t: "cells", can: code ? "Press a character to change it" : "Press a song to swap it", cap: s.end ? (s.miss ? (code ? "s, with the longest window, which was missed" : "The longest run, which you missed") : code ? "s, with the best window" : "The best run") : code ? "s" : "Your playlist", idx: code,
          ptr: !live ? {} : code ? { left: s.left, right: s.right } : { play: s.left, stop: s.right },
          items: [...p].map((x, i) => ({ pic: code ? undefined : PIC[x], v: code ? x : "", sub: code ? undefined : SONG[x], tap: "s" + i, lbl: `Song ${i + 1}, ${SONG[x]}: change it to ${SONG[KEYS[(KEYS.indexOf(x) + 1) % 6]]}`,
            cls: s.end ? (on(i, k[0], k[1]) ? (s.miss ? "wait" : "ok") : "dim") : !live || i > s.right ? "" : i < s.left ? "dim" : s.twice && (i === s.right || i === first) ? "bad" : i === s.right ? "on" : "seen" })) },
        { t: "cells", more: true, k: "counts", can: code ? "Press a count to add that character" : "Press a song to add it at the end", cap: code ? "counts" : "How often each song is in your run", items: KEYS.map(x => ({ k: x, v: s.counts[x] || 0, sub: code ? x : SONG[x], tap: "a" + x, lbl: `${SONG[x]}: ${s.counts[x] || 0} in the run. Add it at the end`, cls: s.counts[x] > 1 ? "bad" : s.counts[x] ? "seen" : "" })) },
        { t: "vars", k: "len", items: code ? [...(live ? [[`counts["${p[s.right]}"]`, s.counts[p[s.right]] || 0, s.twice ? "bad" : ""]] : []), ...(s.end ? [] : [["length", s.right - s.left + 1, s.twice ? "bad" : ""]]), ["best", s.best, s.end ? (s.miss ? "bad" : "ok") : "seen"]] : [...(s.end ? [] : [["Your run", s.right - s.left + 1, s.twice ? "bad" : ""]]), [s.end ? "Longest you found" : "Best so far", s.best, s.end ? (s.miss ? "bad" : "ok") : "seen"]] },
      ];
    },
    tap(k, s, inp) {
      if (k[0] === "a") inp.s += k[1];
      else { const i = +k.slice(1); inp.s = inp.s.slice(0, i) + KEYS[(KEYS.indexOf(inp.s[i]) + 1) % 6] + inp.s.slice(i + 1); }
      return { inp };
    },
    goals: [
      { n: { e: "Change the playlist so that one run has all six songs", c: "Make best = 6, the most that 6 characters allow" }, ok: x => x.end && x.result === 6 && x.inp.how === "drop", by: { inp: { how: "drop", s: "GSMRSWFG" } },
        hint: { e: "The longest run has 5 songs already. Which of the six is missing, and where could it follow?", c: "The best window has 5 characters already. Which one is missing?" }, how: { e: "It makes the last song Gold. The first Gold has left the run long before, so Moon, Rain, Sun, Water, Fire and Gold come one after the other.", c: "It changes the last character to G. The first G has left the window already, so MRSWFG has 6 different characters." } },
      { n: { e: "Make a single song push five or more songs out of the run", c: "Make the while loop run at least 5 times for one character" }, ok: x => { let n = 0; return x.end && x.inp.how === "drop" && x.steps.some((t, i) => { const p = x.steps[i - 1]; n = p && p.s.right === t.s.right && t.s.left > p.s.left ? n + 1 : 0; return n >= 5; }); }, by: { inp: { how: "drop", s: "GSMRSWFF" } },
        hint: { e: "Songs leave until the old one is out. So where in the run should the old one be?", c: "The loop stops when the old character is out. So where in the window should it be?" }, how: { e: "It puts Fire at the end twice. To lose the old Fire, the 4 songs before it have to leave as well, so one song pushes out 5.", c: "It ends with FF. The old F is the last of 5 characters in the window, so the loop takes 5 rounds to get it out." } },
      { n: { e: "8 songs or more, four different ones, and still no run longer than 2", c: "len(s) ≥ 8 with 4 different characters, and best = 2" }, ok: x => x.end && x.inp.how === "drop" && x.inp.s.length >= 8 && new Set(x.inp.s).size >= 4 && x.result === 2, by: { inp: { how: "drop", s: "SSMMRRWW" } },
        hint: { e: "How close together must equal songs be, so that no run gets to 3?", c: "How close together must equal characters be, so that no window gets to 3?" }, how: { e: "Every song plays twice in a row: Sun, Sun, Moon, Moon and so on. A run can only join the second Sun and the first Moon, so it ends after 2.", c: "Each character comes twice in a row. A window can only hold the second S and the first M, so its length never gets above 2." } },
    ],
    think: ["\"Longest\", \"shortest\" or \"most\" of things that stand <b>next to each other</b>: think of a window.", "Say the rule of the window in one sentence. Then: grow on the right, and shrink on the left <b>while</b> the rule is broken.", "Never count the window again from the start. Change the count by what came in and what went out.", "It only works if shrinking repairs the rule. For sums with negative numbers it may not: use prefix sums there."],
    life: ["The average of the last 7 days in a weather or fitness app: each night one day comes in and the oldest goes out.", "Websites that allow, say, 100 requests a minute can count only those of the last 60 seconds. Older ones drop out.", "When you load a page, the sender keeps only a limited amount of data on its way at a time. As the oldest part is confirmed, the window moves on."],
    map: [["The playlist", "The string <code>s</code>"], ["Where you press play", "<code>left</code>"], ["The song that just came in", "<code>s[right]</code>, called <code>ch</code>"], ["How often a song is in your run", "<code>counts[ch]</code>"], ["A song leaves from the front", "<code>counts[s[left]] -= 1</code> and <code>left += 1</code>"], ["The longest run so far", "<code>best</code>"]],
    limit: "You could look at a short playlist and just see the answer. The program sees one song at a time, which is why it also works for a list of millions.",
    py: ({ s }) => `longest_unique("${s}")`,
  });
})();
// ==== dsa.prefix ====
// Prefix sums: a lift's rides are the numbers, the floor on its display is the running total. Two floors subtracted give any stretch of rides.
(() => {
  const sgn = v => v < 0 ? "−" + -v : "" + v, often = n => n === 2 ? "twice" : ["three", "four", "five"][n - 3] + " times", way = v => v > 0 ? `up ${v}` : v < 0 ? `down ${-v}` : "nowhere";
  const span = (a, b) => a === b ? `ride ${a}` : `rides ${a} to ${b}`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const sums = nums => nums.reduce((p, x) => p.concat(p[p.length - 1] + x), [0]), START = [2, -1, 2, 3, -4, 3];
  const three = (right, others) => { const o = [right, ...new Set(others.filter(x => x !== right))].slice(0, 3).sort((a, b) => a - b); return { opts: o.map(v => ({ e: "Floor " + sgn(v), c: String(v) })), a: o.indexOf(right) }; };
  function one({ nums, i, j }, add) {
    const s = { pre: [0], pick: false, done: false }, S = span(i + 1, j + 1), before = i ? `after ride ${i}` : "at the start";
    add([2], s, `How far up or down ${i === j ? "does" : "do"} ${S} take the lift? It starts on floor 0. Let it run once, and write down every floor where it stops.`, `<code>pre</code> starts with 0: the sum of no numbers at all. So it will be one longer than <code>nums</code>, and that saves you a special case later.`);
    nums.forEach((x, n) => {
      const was = s.pre[n], now = was + x; s.pre.push(now);
      const q = n === 1 && was && x !== was && now !== x ? { q: { e: `The next ride goes ${way(x)}. What will you write down?`, c: `The next number is ${x}. What goes into pre?` }, ...three(now, [x, was - x]), why: { e: `You write down where the lift stops: from floor ${sgn(was)}, ${way(x)}.`, c: `Each entry is the total so far: <code>pre[-1] + x</code>.` } } : null;
      const back = s.pre.indexOf(now) <= n, tell = n === 0 ? "You write down the floor where the lift stops, not how far it went." : back ? "The lift has been on this floor before, so the rides in between cancelled out." : n === 1 ? "The floor number already includes ride 1, so you only count on from there." : n === 2 ? "You never go back to the start and count again: the last floor is enough." : n === nums.length - 1 ? "That was the last one. From now on, your list of floors is all you need." : "Once this floor is written down, you don't need to look at the ride again.";
      add([3, 4], s, `Ride ${n + 1} goes ${way(x)}. ${tell}`, `<code>${was} + ${x < 0 ? `(${x})` : x} = ${now}</code>, so <code>pre[${n + 1}]</code> is the sum of the first ${n ? n + 1 + " numbers" : "number"}. ${back ? "This total was there before: the numbers in between sum to 0." : n === 1 ? "It builds on the entry before it, so each step is one addition." : ""}`.trim(), q);
    });
    s.pick = true;
    add([3, 5], s, `Before ${i === j ? "it" : "them"} the lift was on floor ${sgn(s.pre[i])}, ${before}. Afterwards it was on floor ${sgn(s.pre[j + 1])}. Nothing else matters for ${S}.`, `<code>pre[${j + 1}]</code> is everything up to index ${j}. <code>pre[${i}]</code> is everything before index ${i}, the part you don't want.`,
      { q: { e: `You want to know how far up or down ${S} took the lift. Which two floors do you need?`, c: `You want the sum from i = ${i} to j = ${j}, both included. Which two entries?` }, opts: [{ e: `After ride ${i + 1} and after ride ${j + 1}`, c: `pre[${i + 1}] and pre[${j + 1}]` }, { e: `Before ride ${i + 1} and after ride ${j + 1}`, c: `pre[${i}] and pre[${j + 1}]` }, { e: `Before ride ${i + 1} and before ride ${j + 1}`, c: `pre[${i}] and pre[${j}]` }], a: 1, why: { e: `After ride ${i + 1}, that ride is already in the floor number, so it would be lost. Start before it.`, c: `<code>pre[${i + 1}]</code> already contains <code>nums[${i}]</code>, so subtracting it would lose that number.` } });
    s.done = true; const r = s.pre[j + 1] - s.pre[i], m = j - i + 1;
    add([8], s, `From floor ${sgn(s.pre[i])} to floor ${sgn(s.pre[j + 1])}: that's ${r ? way(r) : "the same floor again"}. The rides before cancel out, because they are in both floors.`, `<code>${s.pre[j + 1]} - ${s.pre[i] < 0 ? `(${s.pre[i]})` : s.pre[i]} = ${r}</code>. Everything before index ${i} is in both sums, so it cancels out.`);
    add(null, s, `Two floors and one subtraction were enough. So every other stretch is quick now too, because all the floors are written down.`, `Building <code>pre</code> is O(n), once. After that, every range costs one subtraction: O(1).`,
      { q: { e: "Suppose the stretch had 1,000 rides. How many of the floors you wrote down would you need?", c: "Suppose the range had 1,000 numbers. How many entries of pre would you need?" }, opts: ["1,000", "999", "2"], a: 2, why: { e: "The floor before and the floor after. How much happened in between makes no difference.", c: "Always two entries and one subtraction. That's why a range sum is O(1)." } });
    return r;
  }
  function all({ nums, k }, add) {
    const s = { pre: [0], seen: [[0, 1]], count: 0, want: null, hits: [], found: [], last: null, end: false }; let two = false;
    const K = k ? `end ${Math.abs(k)} ${Math.abs(k) === 1 ? "floor" : "floors"} ${k > 0 ? "higher" : "lower"} than they began` : "end on the floor where they began";
    add([2], s, `Which rides in a row ${K}? The lift begins on floor 0, so that floor counts as visited already.`, `<code>seen</code> counts how often each running total has appeared. It starts with <code>{0: 1}</code>: the empty start is a place where a range can begin.`);
    nums.forEach((x, n) => {
      const cur = s.pre[n] + x, want = cur - k, hits = s.pre.map((v, a) => v === want ? a : -1).filter(a => a >= 0), h = hits.length; s.pre.push(cur);
      const q = n === 0 && k && cur !== 0 ? { q: { e: `The lift is now on floor ${sgn(cur)}. You look for rides that go ${way(k)}. On which floor must they have begun?`, c: `cur is now ${cur} and k is ${k}. Which earlier total do you look for?` }, ...three(want, [cur + k, cur, k]), why: { e: `Go ${way(k)} from floor ${sgn(want)} and you are on floor ${sgn(cur)}. So you ask: was the lift ever there before?`, c: `<code>cur - earlier = k</code> means <code>earlier = cur - k = ${want}</code>.` } }
        : h > 1 && !two ? { q: { e: `The lift is on floor ${sgn(cur)}. It has been on floor ${sgn(want)} ${often(h)} before. How many new stretches end here?`, c: `cur - k is ${want}, and seen[${want}] is ${h}. How much is added to count?` }, opts: [{ e: "Just one", c: "1, because one range ends here" }, { e: `One for each time, so ${h}`, c: h + ", one for each time" }, { e: "None", c: "0" }], a: 1, why: { e: "Each of those stops is a different place to begin, so each gives its own stretch.", c: "Each earlier total is a different start. That's why seen keeps counts and not just the values." } } : null;
      if (h > 1) two = true;
      const at = s.seen.find(e => e[0] === cur); if (at) at[1]++; else s.seen.push([cur, 1]);
      s.want = want; s.hits = hits; s.count += h; s.last = cur; hits.forEach(a => s.found.push([a, n]));
      const F = and(hits.map(a => span(a + 1, n + 1)));
      add([3, 4, 5, 6], s, h ? `It stops on floor ${sgn(cur)}, and it has been on floor ${sgn(want)} ${h > 1 ? often(h) + " " : ""}before${hits[0] === 0 ? h > 1 ? ", also at the very start" : ", at the very start" : ""}. So ${F} ${h > 1 || hits[0] < n ? "are" : "is"} what you want.` : k ? `It stops on floor ${sgn(cur)}. To fit, it must have been on floor ${sgn(want)} before, but it never was. Remember floor ${sgn(cur)} for later.` : `It stops on floor ${sgn(cur)}, where it has never been before. Remember it: only a second visit makes a stretch.`,
        `<code>cur - k = ${want}</code>, and <code>seen.get(${want}, 0)</code> ${h ? `was ${h}, so <code>count</code> goes up by ${h}` : "was 0, so nothing is added"}. ${k ? `Then <code>${cur}</code> goes into <code>seen</code>.` : `Only after looking does <code>${cur}</code> go into <code>seen</code>, or it would find itself.`}`, q);
    });
    s.end = true; s.want = null; s.hits = [];
    add([3, 7], s, `${s.count ? `${s.count === 1 ? "One stretch" : s.count + " stretches"} found, and the lift ran only once.` : "No rides in a row do that."}`, `Returns ${s.count}. One pass and one dict: O(n), and numbers below 0 are no problem.`);
    return s.count;
  }
  PLAY({
    id: "dsa.prefix",
    name: ({ mode, k }) => mode === "one" ? { e: "How far up or down do these rides go?", c: "Prefix sums: the sum of any range" } : { e: k ? `Which rides in a row go ${way(k)} in all?` : "Which rides in a row bring the lift back?", c: "Prefix sums: count the ranges with sum k" },
    aim: { e: "See how one list of totals answers every question about a stretch with one subtraction.", c: "Get the sum of any range in O(1), after one O(n) walk." },
    link: { e: "Each floor you write down is a prefix sum: the total of all rides so far. A stretch is the floor where it ends minus the floor where it begins: one subtraction, however long it is.", c: "pre[j + 1] - pre[i] is the sum of nums[i] to nums[j]. Everything before i is in both totals, so it cancels out. Counting ranges with sum k uses the same idea." },
    story: ({ mode }) => ({ e: "Each box is one ride of a lift (elevator): how many floors up or down. The circles are the floors where it stops.", c: "The boxes are <code>nums</code>, the circles are the running totals. " + (mode === "one" ? "One subtraction gives the sum of any range." : "Two totals that differ by <code>k</code> mark a range with sum k.") }),
    task: ({ mode, k }) => mode === "one" ? { e: "Find out how far up or down the marked rides take the lift.", c: "Find the sum of the marked numbers with one subtraction." } : { e: `Find all rides in a row that ${k ? `go ${way(k)} in all` : "end where they began"}.`, c: `Count the ranges with sum ${k}.` },
    press: ({ mode }) => mode === "one" ? { e: "Press the first and the last ride of the stretch you want to know about.", c: "Press the first and the last number of the range you want." } : { e: "Press a ride to turn it around: up becomes down, and down becomes up.", c: "Press a number to change its sign." },
    watch: ({ mode }) => mode === "one" ? { e: "The floors in the circles. Two of them answer any question about a stretch.", c: "The running totals in <code>pre</code>. Two of them give the sum of any range." }
      : { e: "At each floor: which earlier floor would make a stretch that goes up just that much?", c: "At each step: how often <code>cur - k</code> has been seen before." },
    got: ({ mode }) => mode === "one" ? { e: "You wrote down the floor after every ride, once. After that, any stretch is one subtraction: the floor where it ends minus the floor where it began.", c: "<code>build</code> stores the running totals once: O(n). Then <code>pre[j + 1] - pre[i]</code> is the sum of any range in O(1), however long it is." }
      : { e: "A stretch goes up by the wanted amount when it ends that much higher than an earlier floor. So at each floor you only ask how often that earlier floor came up.", c: "A range that ends here has sum <code>k</code> when an earlier total equals <code>cur - k</code>. <code>seen</code> counts the totals so far, so one pass finds every range: O(n)." },
    quiz: { q: { e: "Why does the list of floors begin with 0, before any ride?", c: "Why do the running totals start with 0, before any number?" },
      opts: [{ e: "So a stretch from the very first ride works too", c: "So a range that starts at index 0 works too" }, { e: "Because lifts start on the ground floor", c: "Because a sum can't be negative" }, { e: "To make the list longer", c: "To make the list one longer" }], a: 0,
      why: { e: "The 0 is the floor before any ride. Without it, a stretch that begins with the first ride has no starting floor to subtract.", c: "The 0 is the total before any number. With it, the same subtraction also works for a range that starts at index 0, with no special case." } },
    start: { mode: "one", nums: START, i: 1, j: 3, k: 3 },
    inputs: [
      { k: "mode", n: { e: "I want to", c: "Problem" }, t: "pick", opts: [["one", { e: "Check one stretch", c: "Range sum" }], ["all", { e: "Find all that fit", c: "Count sum = k" }]] },
      { k: "nums", n: { e: "Rides", c: "nums" }, t: "list", max: 26 },
      { k: "k", n: { e: "Floors to find", c: "k" }, t: "num", min: -9, max: 9 },
    ],
    fix(n, key) { if (key === "nums" && n.nums.length) { n.j = Math.min(n.j, n.nums.length - 1); n.i = Math.min(n.i, n.j); } if (key === "k") n.mode = "all"; return n; },
    check: ({ nums }) => !nums.length || nums.length > 6 ? "Give 1 to 6 rides, for example: 3, -1, 4." : nums.some(x => !Number.isInteger(x) || !x || Math.abs(x) > 9) ? "Each ride is a whole number from -9 to 9, but not 0: the lift has to move." : "",
    turn: { inp: { mode: "one", nums: [5, -3, 2, -1, -2], i: 2, j: 4, k: 3 }, e: "5 other rides. Which floors do you write down, and how far do rides 3 to 5 take the lift?", c: "5 other numbers, and the range from index 2 to 4. Which two entries of pre do you need?" },
    tries: [
      { n: { e: "Find all that go up 3", c: "Count sum = 3" }, inp: { mode: "all", nums: START, i: 1, j: 3, k: 3 } },
      { n: { e: "From the very first ride", c: "Range from index 0" }, inp: { mode: "one", nums: START, i: 0, j: 2, k: 3 } },
      { n: { e: "Back to the same floor", c: "Count sum = 0" }, inp: { mode: "all", nums: [2, -2, 3, -1, -2, 4], i: 0, j: 1, k: 0 } },
    ],
    random(r) { const n = 3 + Math.floor(r() * 4), nums = Array.from({ length: n }, () => (1 + Math.floor(r() * 4)) * (r() < .55 ? 1 : -1)), a = Math.floor(r() * n), b = Math.floor(r() * n); return { mode: r() < .5 ? "one" : "all", nums, i: Math.min(a, b), j: Math.max(a, b), k: Math.floor(r() * 7) - 2 }; },
    hint: { e: "Check one stretch: press its first ride, then its last. Find all that fit: press a ride to turn it around.", c: "Range sum: press the number at i, then the one at j. Count: press a number to change its sign." },
    code: ({ mode }) => mode === "one" ? R`def build(nums):
    pre = [0]
    for x in nums:
        pre.append(pre[-1] + x)
    return pre

def range_sum(pre, i, j):
    return pre[j + 1] - pre[i]` : R`def subarray_sum(nums, k):
    count, cur, seen = 0, 0, {0: 1}
    for x in nums:
        cur += x
        count += seen.get(cur - k, 0)
        seen[cur] = seen.get(cur, 0) + 1
    return count`,
    run: (inp, add) => (inp.mode === "one" ? one : all)(inp, add),
    draw(s, { inp, code }) {
      const { nums, i, j, k } = inp, O = inp.mode === "one", P = sums(nums), n = nums.length, now = s.pre.length - 1, up = code ? 0 : 32, hi = Math.max(...P), lo = Math.min(...P);
      const dx = Math.min(54, 300 / n), x0 = 180 - dx * n / 2, X = a => x0 + dx * a, sc = Math.min(30, 124 / Math.max(1, hi - lo)), Y = f => 24 + up + (hi - f) * sc + (124 - (hi - lo) * sc) / 2, last = O ? s.pick : s.end;
      const nodes = P.map((f, a) => ({ k: "f" + a, x: X(a), y: Y(f), v: a <= now ? (code ? f : sgn(f)) : "", r: a <= now ? 15 : 4, cls: a > now ? "dim" : s.hits && s.hits.includes(a) ? "ok" : O && s.pick ? (a === i || a === j + 1 ? "on" : "") : a === now && !last ? "on" : "seen" }));
      nums.forEach((v, a) => nodes.push({ k: "r" + a, x: X(a) + dx / 2, y: 188 + up, v: code ? v : v > 0 ? "+" + v : sgn(v), box: true, bw: 40, sub: code ? a : "ride " + (a + 1), tap: "r" + a, lbl: O ? `${code ? "Index" : "Ride"} ${code ? a : a + 1}: press to choose the ${i === j ? "other end" : "first end"}` : `Turn ${code ? "the number at index " + a : "ride " + (a + 1)} around`, cls: O ? (a >= i && a <= j ? "on" : "") : a === now - 1 && !s.end ? "on" : a < now ? "seen" : "" }));
      const edges = nums.map((v, a) => ({ a: "f" + a, b: "f" + (a + 1), k: "e" + a, cls: a >= now ? "dim" : O && s.pick && a >= i && a <= j ? "seen" : "" }));
      const spot = (key, x, y) => nodes.push({ k: key, x, y, v: "", r: .5 });
      if (O && s.done) {
        const y1 = Y(P[i]), y2 = Y(P[j + 1]), tall = Math.abs(y1 - y2), xb = X(j + 1);
        if (tall > 18) { spot("h", xb, y1); edges.push({ k: "lv", a: "f" + i, b: "h", cls: "wait" }, { k: "up", a: "h", b: "f" + (j + 1), dir: tall > 34, cls: "on", v: tall > 52 ? (code ? P[j + 1] - P[i] : way(P[j + 1] - P[i])) : undefined }); } else edges.push({ k: "lv", a: "f" + i, b: "f" + (j + 1), cls: "wait" });
      }
      if (!O && s.want !== null && s.want <= hi && s.want >= lo) { spot("l1", X(0) - 22, Y(s.want)); spot("l2", X(now) + 22, Y(s.want)); edges.unshift({ k: "lv", a: "l1", b: "l2", cls: "wait" }); }
      const r = P[j + 1] - P[i];
      // the lift itself, above the floor where it is now
      if (!code && !(O && s.done && j + 1 === n && r < 0)) nodes.push({ k: "lift", x: X(now), y: Y(P[now]) - 35, v: "", pic: "lift", pw: 40 });
      return [
        { t: "graph", k: "g", can: O ? (code ? "Press the first and the last number" : "Press the first and the last ride") : code ? "Press a number to change its sign" : "Press a ride to turn it around", h: 226 + up, mw: 520, nodes, edges, alt: code ? "Running totals, higher means larger, with nums below" : "The floors where the lift stops, with its rides below", cap: O ? (code ? `nums and running totals: i = ${i}, j = ${j}` : `R${span(i + 1, j + 1).slice(1)}: how far up or down in all?`) : code ? `nums, and cur after each: k = ${k}` : k ? `Rides in a row that go ${way(k)} in all` : "Rides in a row that end where they began" },
        O && code && { t: "cells", k: "pre", cap: "pre", idx: true, items: s.pre.map((v, a) => ({ v, cls: s.pick ? (a === i || a === j + 1 ? "on" : "") : a === now ? "on" : "" })) },
        O && { t: "vars", k: "v", more: true, items: s.pick ? [[code ? `pre[${j + 1}]` : "floor after", code ? P[j + 1] : sgn(P[j + 1]), "seen"], [code ? `pre[${i}]` : "floor before", code ? P[i] : sgn(P[i]), "seen"], [code ? "range sum" : "all in all", s.done ? (code ? r : r ? way(r) : "same floor") : "?", s.done ? "on" : ""]] : [[code ? "len(pre)" : "floors written down", s.pre.length], [code ? "range sum" : "all in all", "?"]] },
        !O && { t: "vars", k: "w", half: true, more: true, items: [[code ? "cur" : "floor now", code ? s.pre[now] : sgn(s.pre[now])], s.want === null ? null : [code ? "cur - k" : "look for floor", code ? s.want : sgn(s.want), s.hits.length ? "ok" : "seen"], code && ["count", s.count, s.hits.length ? "on" : ""]].filter(Boolean) },
        !O && { t: "list", k: "s", kind: "plain", half: true, more: !code, cap: code ? `seen (total ×times). count is ${s.count}` : "Floors where it has been, and how often", items: s.seen.map(([v, c]) => ({ k: "s" + v, v: code ? v : sgn(v), sub: "×" + c, cls: !s.end && v === s.want ? "ok" : v === s.last && !s.end ? "seen" : "" })) },
        !O && { t: "list", k: "f", kind: "plain", half: true, more: code, cap: code ? "Ranges it counted, as slices of nums" : `Rides that fit: ${s.count}`, items: s.found.map(([a, b]) => ({ k: a + "-" + b, v: code ? `${a}:${b + 1}` : a === b ? "ride " + (a + 1) : `${a + 1} to ${b + 1}`, cls: !s.end && b === now - 1 ? "on" : "" })), empty: "none yet" },
      ];
    },
    tap(key, s, inp) {
      const a = +key.slice(1);
      if (inp.mode === "all") inp.nums[a] = -inp.nums[a];
      else if (inp.i === inp.j && a !== inp.i) { const f = inp.i; inp.i = Math.min(f, a); inp.j = Math.max(f, a); }
      else inp.i = inp.j = a;
      return { inp };
    },
    goals: [
      { n: { e: "With \"Check one stretch\": find 3 or more rides in a row that bring the lift back to the floor where they began", c: "Find a range of 3 or more numbers with sum 0" }, ok: x => x.end && x.inp.mode === "one" && x.result === 0 && x.inp.j - x.inp.i >= 2, by: { inp: { mode: "one", nums: START, i: 1, j: 4, k: 3 } },
        hint: { e: "Look for the same floor in two circles, with 3 rides or more in between.", c: "Look for the same total twice in pre, at least 3 places apart." }, how: { e: "It marks rides 2 to 5. The lift is on floor 2 before them and on floor 2 after them, so they take it nowhere: 2 − 2 = 0.", c: "It takes the range from 1 to 4. pre[1] and pre[5] are both 2, so the sum is 2 - 2 = 0." } },
      { n: { e: "With \"Find all that fit\": make 4 rides or more that go up 3 all together, while no shorter stretch does", c: "Choose 4 or more numbers where the only range with sum 3 is the whole list" }, ok: x => x.end && x.inp.mode === "all" && x.inp.k === 3 && x.inp.nums.length > 3 && x.result === 1 && x.s.found[0][0] === 0 && x.s.found[0][1] === x.inp.nums.length - 1, by: { inp: { mode: "all", nums: [-1, -1, -1, 6], i: 0, j: 1, k: 3 } },
        hint: { e: "What if the lift stays below floor 0 until the last ride?", c: "What if all the totals stay below 0 until the last number?" }, how: { e: "It goes down 1 three times and then up 6. Only the last floor, 3, is 3 higher than an earlier one, and that's floor 0 at the very start.", c: "The totals are 0, -1, -2, -3, 3. Only 3 - 0 gives 3, so the one range with sum 3 is the whole list." } },
      { n: { e: "With \"Find all that fit\" and 0 floors: choose 6 rides so that 9 stretches end where they began", c: "Choose 6 numbers that have 9 ranges with sum 0" }, ok: x => x.end && x.inp.mode === "all" && x.inp.k === 0 && x.result >= 9, by: { inp: { mode: "all", nums: [1, -1, 1, -1, 1, -1], i: 0, j: 1, k: 0 } },
        hint: { e: "The more often the lift stops on the same floor, the more stretches fit.", c: "The more often a total comes back, the more ranges have sum 0." }, how: { e: "It goes up 1 and down 1 in turn. The lift is on floor 0 four times, which makes 6 pairs, and on floor 1 three times, which makes 3. That's 9.", c: "The totals are 0, 1, 0, 1, 0, 1, 0. Four zeros give 6 pairs and three ones give 3, so 9 ranges have sum 0." } },
    ],
    think: ["Many questions about \"from here to there\"? Write down <b>running totals</b> once, then subtract.", "Always begin with a 0: the total before anything has happened. It saves you from being one off.", "\"How many ranges add up to k?\" Ask at every step: <b>which earlier total would fit</b>, and how often have I seen it?", "With numbers below 0 a sliding window goes wrong, because a longer range can be smaller. Running totals still work."],
    life: ["The distance counter in a car: read it before and after a trip, and subtract.", "A bank statement shows the balance after every payment. Two balances tell you what a month cost.", "An electricity meter just keeps counting. What you used this year is the new reading minus the old one."],
    map: [["One ride, up or down", "A number <code>x</code> in <code>nums</code>"], ["The floor where the lift stops", "The running total: <code>pre[…]</code> or <code>cur</code>"], ["Floor 0 at the start", "<code>pre = [0]</code>, and <code>{0: 1}</code> in <code>seen</code>"], ["Floor after minus floor before", "<code>pre[j + 1] - pre[i]</code>"], ["\"Has it been on that floor?\"", "<code>seen.get(cur - k, 0)</code>"]],
    limit: "A lift has a top floor, but sums have no limit. And if one ride changes later, every floor after it is wrong and must be worked out again. Running totals are best when the numbers stay the same.",
    py: ({ mode, nums, i, j, k }) => mode === "one" ? `range_sum(build(${JSON.stringify(nums)}), ${i}, ${j})` : `subarray_sum(${JSON.stringify(nums)}, ${k})`,
  });
})();
// ==== dsa.stack ====
// Stack: boxes inside boxes. The box you opened last must be closed first, and with its own lid.
(() => {
  const LID = { ")": "(", "]": "[", "}": "{" }, NAME = { "(": "round", "[": "square", "{": "curly" }, CLOSE = { "(": ")", "[": "]", "{": "}" }, MAX = 8;
  const isLid = c => c in LID, kind = c => NAME[LID[c] || c], cap = w => w[0].toUpperCase() + w.slice(1), boxes = n => n === 1 ? "1 box" : n + " boxes", py = L => "[" + L.map(x => `"${x.ch}"`).join(", ") + "]";
  const fresh = str => ({ str, n: 0, stack: [], boxes: [], fail: null, verdict: null, deep: 0, asked: [], your: false });
  // read one mark, exactly as the code does
  function read(s) {
    const i = s.n++, ch = s.str[i];
    if (!isLid(ch)) { const b = { ch, a: i, z: null, d: s.stack.length }; s.boxes.push(b); s.stack.push({ ch, k: i }); s.deep = Math.max(s.deep, s.stack.length); return; }
    const top = s.stack[s.stack.length - 1];
    if (!top || top.ch !== LID[ch]) { s.fail = top ? "wrong" : "none"; s.verdict = false; return; }
    s.stack.pop(); s.boxes.find(b => b.a === top.k).z = i;
  }
  const once = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  // the texts and the question for the next mark
  function step(s, add, end) {
    const ch = s.str[s.n], top = s.stack[s.stack.length - 1], w = kind(ch); let e, c, q = null, L = [4, 5, 6];
    if (!isLid(ch)) {
      e = top ? `You put a ${w} box inside the ${kind(top.ch)} one. The ${kind(top.ch)} one has to wait now: its lid can't go on over an open box.` : `You open a ${w} box. Whatever comes now goes inside it, until its own lid comes.`;
      c = `<code>${ch}</code> opens something, so <code>append</code> puts it on top. ${top ? `The <code>${top.ch}</code> under it has to wait.` : "Nothing is under it."}`;
      const first = s.stack[0];
      if (s.stack.length > 1 && new Set([...s.stack.map(x => x.ch), ch]).size === s.stack.length + 1) q = once(s, "which", { q: { e: `Now a ${w} box goes inside the others. Which box will have to be closed first?`, c: `<code>${ch}</code> comes after ${s.stack.map(x => `<code>${x.ch}</code>`).join(" and ")}. Which one must be closed first?` }, opts: [{ e: `The ${kind(first.ch)} one, opened first`, c: `${first.ch}, the oldest` }, { e: `The ${w} one, opened last`, c: `${ch}, the newest` }, { e: "It doesn't matter", c: "Any of them" }], a: 1, why: { e: "It's the innermost box. No other lid can go on while there's an open box inside.", c: "The newest one is the innermost pair. That's last in, first out: exactly what a stack does." } });
    } else {
      L = top ? [4, 5, 7, 9] : [4, 5, 7]; const good = top && top.ch === LID[ch], cross = !good && s.stack.some(x => x.ch === LID[ch]);
      if (cross) q = once(s, "cross", { q: { e: `The next lid is ${w}, and there is an open ${w} box. What will happen?`, c: `ch is ${ch}, and there is a ${LID[ch]} somewhere in the stack. What does valid() do?` }, opts: [{ e: `The ${w} box gets closed`, c: `It removes that ${LID[ch]} and goes on` }, { e: "The lid waits until later", c: `It keeps ${ch} for later` }, { e: "The lid can't go on, and the check stops", c: "It returns False at once" }], a: 2, why: { e: `The ${kind(top.ch)} box inside is still open. Having the right box somewhere isn't enough: it must be the last one opened.`, c: `Only the top counts, and that is <code>${top.ch}</code>. A stack never looks further down.` } });
      if (good) {
        const next = s.stack[s.stack.length - 2];
        if (next && next.ch !== top.ch && s.boxes.some(b => b.z !== null)) q = once(s, "fits", { q: { e: `The next lid is ${w}. Does it fit now?`, c: `The next character is <code>${ch}</code>. Does it match?` }, opts: [{ e: `No, the ${kind(next.ch)} box has to be closed first`, c: `No, ${next.ch} has to be closed first` }, { e: `Yes, the ${w} box is on top of the pile`, c: `Yes, ${top.ch} is on top of the stack` }], a: 1, why: { e: `The box inside it is closed and gone from the pile. So now the ${w} box is the newest one that is open.`, c: `The inner pair was popped, so <code>${top.ch}</code> is the newest opener left.` } });
        e = `The ${w} lid fits, because the ${w} box was opened last. ${next ? `It's done, so the ${kind(next.ch)} box is the one to close next.` : "No other box is open."}`;
        c = `<code>stack.pop()</code> gives <code>${top.ch}</code>, the partner of <code>${ch}</code>. ${next ? `Now <code>${next.ch}</code> is on top again.` : "Now the stack is empty."}`;
      } else {
        L.push(top ? 10 : 8);
        e = top ? `The ${w} lid can't go on: the ${kind(top.ch)} box was opened last and is still open. It has to be closed first, so this is wrong, whatever comes later.` : `A ${w} lid comes, but no box is open. A lid without a box is wrong, whatever comes later.`;
        c = top ? `<code>pop()</code> gives <code>${top.ch}</code>, but <code>pairs["${ch}"]</code> is <code>${LID[ch]}</code>. They differ, so it returns <code>False</code> at once.` : `The stack is empty, so <code>not stack</code> is true and it returns <code>False</code>. Without that check, <code>pop()</code> would raise an error.`;
      }
    }
    read(s);
    if (end && !s.fail) { s.verdict = !s.stack.length; L = L.concat(4, 11); e = e.split(/(?<=\.) /)[0] + (s.verdict ? " No box is open any more, so everything is right." : ` ${cap(boxes(s.stack.length))} ${s.stack.length === 1 ? "is" : "are"} still open, so it isn't finished.`); c = c.split(/(?<=\.) /)[0] + (s.verdict ? " The stack is empty at the end: <code>True</code>." : ` At the end the stack isn't empty: <code>False</code> so far.`); }
    add(L, s, e, c, q);
  }
  function verdict(s, add) {
    s.your = true; s.verdict = !s.stack.length; const n = s.stack.length, top = n && s.stack[n - 1].ch, lids = [...s.str].some(isLid);
    const q = n && lids ? once(s, "end", { q: { e: "Every lid has fitted so far, and no marks are left. Is everything right now?", c: "The loop is over and never returned False. What does valid() return?" }, opts: [{ e: "Yes, because no lid was wrong", c: "True, because every closer matched" }, { e: "No, because a box is still open", c: "False, because the stack isn't empty" }], a: 1, why: { e: "People forget this last look. A box without a lid is as wrong as a lid without a box.", c: "People forget this last check. Without it, <code>\"((\"</code> would count as valid." } }) : lids && s.boxes.length > 2 ? once(s, "end", { q: { e: "Every lid has fitted so far, and no marks are left. Is everything right now?", c: "The loop is over and never returned False. What does valid() return?" }, opts: [{ e: "Yes, because no lid was wrong", c: "True, because every closer matched" }, { e: "Yes, and the pile is empty too", c: "True, and the stack is empty too" }, { e: "No, a box is still open", c: "False, the stack isn't empty" }], a: 1, why: { e: "It needs both: no wrong lid, and no box left open at the end.", c: "It needs both: no closer that doesn't match, and no opener left in the stack." } }) : null;
    add([4, 11], s, n ? `${n === 1 ? `The ${kind(top)} box` : `${n} boxes`} never got ${n === 1 ? "its lid" : "their lids"}. The pile isn't empty, so this is wrong too.` : s.str ? "Every box has its own lid, and none is left open. The newest open box was always closed first, so this is right." : "There are no boxes, so nothing is open and nothing is wrong.", n ? `<code>stack</code> is still <code>${py(s.stack)}</code>, so <code>not stack</code> is <code>False</code>.` : `<code>stack</code> is empty, so <code>not stack</code> is <code>True</code>.`, q);
  }
  // the marks after pressing a button; both the picture and the Python check use this
  const cut = str => { const s = fresh(str); while (s.n < str.length && !s.fail) read(s); return s.fail ? str.slice(0, s.n - 1) : str; };
  const after = (str, key) => key === "clear" ? "" : key === "undo" ? (cut(str) === str ? str.slice(0, -1) : cut(str)) : cut(str).length >= MAX ? str : cut(str) + key;
  // outline of a box: each kind has its own walls. While it's open, the right side is missing
  function outline(ch, x0, x1, y0, y1, open) {
    const m = (y0 + y1) / 2, r = Math.min(13, (y1 - y0) / 2, (x1 - x0) / 2);
    const left = ch === "(" ? [[x0 + r, y1], [x0 + r * .3, y1 - r * .3], [x0, y1 - r], [x0, y0 + r], [x0 + r * .3, y0 + r * .3], [x0 + r, y0]] : ch === "[" ? [[x0, y1], [x0, y0]] : [[x0 + 8, y1], [x0 + 8, m + 9], [x0, m], [x0 + 8, m - 9], [x0 + 8, y0]];
    return open ? [[x1, y1], ...left, [x1, y0]] : left.concat(left.map(([x, y]) => [x0 + x1 - x, y]).reverse());
  }
  PLAY({
    id: "dsa.stack",
    name: { e: "Which box must be closed first?", c: "Matching brackets with a stack" },
    aim: { e: "See why the box opened last must be closed first, and how a pile keeps track of that.", c: "Check brackets with a stack in one pass, and know the three ways to fail." },
    link: { e: "The pile of open boxes is the stack. Opening puts a box on top, a lid takes the top one away. So what came last goes first: last in, first out (LIFO).", c: "append puts an opener on top, pop takes the newest one back. A closer must match it, and the stack must be empty at the end. Each character is handled once: O(n)." },
    story: { e: "Boxes lie on their side, one inside the other: round ( ), square [ ] and curly { }. Each kind has its own lid.", c: "An opener goes on the <b>stack</b>. A closer must match the one on top. At the end, the stack must be empty." },
    task: { e: "Find out which box each lid has to close, and if every box gets its own lid.", c: "Say what is on top of the stack each time, and what valid returns." },
    press: { e: "Press a mark to open a box or to put on a lid.", c: "Press a character to add it to s." },
    watch: { e: "The pile of open boxes. Only the top one can be closed.", c: "<code>stack</code>: only its top item is ever compared with a closer." },
    got: { e: "Every opened box went on a pile, and a lid had to fit the top box. The newest open box is always closed first. At the end the pile must be empty.", c: "Each opener is pushed. Each closer pops the top and must match it. An empty stack at a closer, a wrong match, or openers left at the end all give False: O(n)." },
    quiz: { q: { e: "( [ ) ] has two boxes and two lids. Why is it still wrong?", c: "<code>([)]</code> has two openers and two closers. Why does <code>valid</code> return False?" },
      opts: [{ e: "The round lid comes while the square box is on top", c: "The ) arrives while [ is on top of the stack" }, { e: "There are too many lids", c: "The counts of openers and closers differ" }, { e: "A square box can't go inside a round one", c: "A [ may not follow a (" }], a: 0,
      why: { e: "Counting isn't enough: the order matters. The newest open box must be closed first, and here that is the square one.", c: "The counts match, but ) is compared with the top, which is [. Only a stack remembers which opener is the newest." } },
    start: { s: "{[()](}" },
    inputs: [{ k: "s", n: { e: "Marks", c: "s" }, t: "text", max: MAX }],
    fix(n) { n.s = n.s.replace(/\s/g, ""); return n; },
    check: ({ s }) => /[^()[\]{}]/.test(s) ? "Use only these marks: ( ) [ ] { }" : s.length > MAX ? `Use ${MAX} marks at most.` : "",
    turn: { inp: { s: "[{()}()]" }, e: "Other boxes: [ { ( ) } ( ) ]. Which one is on top of the pile each time, and is everything right at the end?", c: "Another string: [{()}()]. What is on top of the stack each time, and what does valid return?" },
    tries: [
      { n: { e: "One lid is missing", c: "Closer missing" }, inp: { s: "{[()]()" } },
      { n: { e: "A lid too many", c: "Opener missing" }, inp: { s: "())" } },
      { n: { e: "Boxes side by side", c: "([]{})" }, inp: { s: "([]{})" } },
      { n: { e: "Nothing at all", c: "Empty string" }, inp: { s: "" } },
    ],
    random(r) { let s = "", st = []; const n = 4 + Math.floor(r() * 5); for (let i = 0; i < n; i++) if (st.length && (r() < .5 || st.length >= n - i)) { const t = st.pop(); s += r() < .9 ? CLOSE[t] : ")]}"[Math.floor(r() * 3)]; } else { const o = "([{"[Math.floor(r() * 3)]; st.push(o); s += o; } return { s }; },
    hint: { e: "After the example, press one of the six marks: ( [ { open a box, and ) ] } are the lids.", c: "After the example, press a character to add it to <code>s</code>, or type your own string." },
    code: R`def valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif not stack:
            return False
        elif stack.pop() != pairs[ch]:
            return False
    return not stack`,
    run(inp, add) {
      const s = fresh(inp.s);
      add([2, 3], s, "Each mark opens a box or puts on a lid. Go from left to right, and keep a pile of notes: one for each open box, the newest on top. At the end, no box may be open.", "<code>pairs</code> says which opener belongs to each closer. <code>stack</code> will hold the openers that are still waiting for their partner.");
      while (s.n < s.str.length && !s.fail) step(s, add);
      if (!s.fail) verdict(s, add);
      else { s.your = true; const t = s.stack[s.stack.length - 1]; add(null, s, t ? `So these marks are wrong. Here only the ${kind(t.ch)} lid would have been right, because the newest open box is always closed first.` : "So these marks are wrong. Every lid needs a box that is still open.", t ? `<code>valid</code> returns <code>False</code>. Only the closer of <code>${t.ch}</code> would have matched here, because <code>pop()</code> always gives the newest opener.` : "<code>valid</code> returns <code>False</code>. A closer needs an opener that is still waiting in the stack."); }
      return s.verdict;
    },
    acts: s => [{ k: "undo", n: { e: "Take one back", c: "s = s[:-1]" }, ic: "back", off: !s.str }, { k: "clear", n: { e: "Empty it", c: "s = \"\"" }, ic: "trash", off: !s.str }],
    act(s, key, add, inp, { skipped }) {
      const was = s.str, str = after(was, key), asked = s.asked, broken = s.fail, rest = s.n < was.length;
      const back = to => { const t = fresh(to); while (t.n < to.length) read(t); t.verdict = !t.stack.length; t.asked = asked; t.your = true; Object.assign(s, t); };
      if (key === "undo" || key === "clear") {
        back(str);
        add(null, s, key === "clear" ? "Everything is gone. Open a box to begin." : broken ? `The wrong lid is off again${rest ? ", and so is everything after it" : ""}. Everything before it was fine.` : `You took back the last thing you did, not the first. Undo works like the pile, too: the newest goes first.`, key === "clear" ? "<code>s</code> is empty again, and so is the stack." : broken ? `<code>s</code> is cut off just before the character that failed. The stack is <code>${py(s.stack)}</code>.` : `Without its last character, <code>s</code> leaves the stack at <code>${py(s.stack)}</code>. Undo in an editor is a stack too: last change first.`);
      } else if (str === was && !broken) add(null, s, `There's no room for more than ${MAX} marks here. Take one back, or empty it.`, `This picture holds ${MAX} characters at most. Take one back, or empty <code>s</code>.`);
      else { back(str.slice(0, -1)); s.str = str; s.verdict = null; step(s, (l, st, e, c, q) => add(l, st, (skipped ? "First the example was checked to its end" : broken ? "First" : "") + (broken ? `${skipped ? ", and" : ""} the wrong lid ${rest ? "and the marks after it were" : "was"} taken away` : "") + (skipped || broken ? ". " : "") + e, (skipped ? "First the example ran to its end" : broken ? "First" : "") + (broken ? `${skipped ? ", and" : ""} the character that failed ${rest ? "and the rest after it were" : "was"} removed` : "") + (skipped || broken ? ". " : "") + c, q), true); }
    },
    draw(s, { code }) {
      const N = Math.max(8, s.str.length), w = 346 / N, H = 112, gap = Math.min(11, 44 / Math.max(1, s.deep - 1)), top = s.stack[s.stack.length - 1], shapes = [];
      s.boxes.forEach(b => { const open = b.z === null, x1 = open ? Math.max((s.fail ? s.n - 1 : s.n) * w, (b.a + 1) * w) : (b.z + 1) * w - 3, isTop = open && top && top.k === b.a; shapes.push({ s: "poly", k: "b" + b.a, open, pts: outline(b.ch, b.a * w + 3, x1, 2 + b.d * gap, H - b.d * gap, open), cls: !open ? "seen" : isTop ? (s.fail ? "bad" : "on") : "wait" }); });
      [...s.str].forEach((ch, i) => { const c = (i + .5) * w, now = i === s.n - 1, bad = now && s.fail; shapes.push({ s: "poly", k: "t" + i, pts: [[c - 13, H + 12], [c + 13, H + 12], [c + 13, H + 40], [c - 13, H + 40]], cls: bad ? "bad" : now && s.verdict === null ? "on" : i < s.n ? "seen" : "" }, { s: "text", k: "c" + i, x: c, y: H + 26, v: ch }); });
      if (!s.str) shapes.push({ s: "text", k: "none", x: 173, y: 60, v: code ? "s is empty" : "no boxes yet" });
      else if (!s.n) shapes.push({ s: "text", k: "none", x: 173, y: 60, v: code ? "nothing read yet" : "no box is open yet" });
      const res = s.verdict === null ? "…" : code ? (s.verdict ? "True" : "False") : s.verdict ? "yes, all closed" : s.fail === "wrong" ? `no, close the ${kind(top.ch)} box first` : s.fail ? "no, a lid without a box" : `not yet, ${boxes(s.stack.length)} still open`;
      return [
        { t: "scene", k: "sc", x: [0, 346], y: [0, 158], h: 172, down: true, mw: 560, shapes, cap: code ? "s, and what each pair encloses" : "Your boxes, and the marks that made them", alt: "Boxes inside boxes, one for each pair of marks" },
        { t: "cells", k: "keys", more: !s.your, can: code ? "Press a character to add it to s" : "Press a mark to open or close a box", cap: code ? "Add a character to s" : "Open a box, or put on a lid", items: ["(", "[", "{", ")", "]", "}"].map(c => ({ v: c, tap: c, lbl: isLid(c) ? `Put on a ${kind(c)} lid` : `Open a ${kind(c)} box` })) },
        { t: "list", k: "st", kind: "stack", half: true, more: s.your, cap: code ? "stack (top first)" : "Your notes: open boxes, newest on top", items: s.stack.map((x, i) => ({ pic: code ? undefined : "paper", v: code ? `"${x.ch}"` : `${kind(x.ch)} ${x.ch}`, k: x.k, cls: i === s.stack.length - 1 ? (s.fail ? "bad" : "on") : "" })).reduce((L, x, i, A) => A.length < 6 || i > A.length - 5 ? L.concat(x) : i ? L : [{ k: "rest", v: `${A.length - 4} more below` }], []), empty: code ? "[]" : "none" },
        { t: "vars", k: "res", half: true, more: true, items: [[code ? "valid(s)" : "All right?", res, s.verdict === null ? "" : s.verdict ? "ok" : s.fail ? "bad" : "wait"]] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Repair the first example, so that every box is closed", c: "Repair the starting string, so that valid(s) is True" }, ok: x => x.s.verdict === true && x.s.str.startsWith("{[()]("), by: { acts: [")", "}"] },
        hint: { e: "The wrong lid is taken away first. Which box is on top of the pile then?", c: "The failed character is removed first. What is on top of the stack then?" }, how: { e: "It takes the wrong lid away and puts on the round one. Now the curly box is on top, so the curly lid fits as well, and no box stays open.", c: "It removes the } that failed and adds ). Now { is on top again, so } matches, and the stack is empty at the end." } },
      { n: { e: "Press a lid that is wrong because no box is open at all", c: "Get False because the stack is empty when a closer comes" }, ok: x => x.s.fail === "none" && x.acts.length > 0, by: { acts: ["clear", "[", "]", "]"] },
        hint: { e: "Close every box that is open. What does one more lid do?", c: "Empty the stack first. What does one more closer do?" }, how: { e: "It opens a square box and closes it. Then a second square lid comes, but no box is open any more, so there's nothing it could close.", c: "After [] the stack is empty. The next ] finds nothing to pop, so \"not stack\" is true and valid returns False." } },
      { n: { e: "Put 4 boxes inside each other and close them all", c: "Get True with 4 openers on the stack at the same time" }, ok: x => x.s.verdict === true && x.s.deep >= 4, by: { acts: ["clear", "(", "[", "{", "(", ")", "}", "]", ")"] },
        hint: { e: "Press \"Empty it\". Then open all 4 boxes before the first lid.", c: "Clear s. Then add 4 openers before the first closer." }, how: { e: "It opens round, square, curly, round. Then it puts the lids on the other way round, because the last one opened is always closed first.", c: "It adds ([{( and then )}]). The stack holds 4 openers, and each closer matches the newest one." } },
    ],
    think: ["Ask: does the <b>newest unfinished thing</b> decide what may happen next? Then you want a stack.", "Counting isn't enough. ( [ ) ] has as many lids as boxes, and is still wrong.", "Check two things people forget: is there anything on the pile before you take from it, and is it empty at the end?"],
    life: ["Undo in a text editor takes back your latest change first, then the one before it.", "The back button on a phone or in a browser leads to the page you saw last.", "Many code editors mark a bracket that has no partner. A stack is the usual way to find it."],
    map: [["Opening a box", "<code>stack.append(ch)</code>"], ["The newest note on the pile", "The top: what <code>stack.pop()</code> returns"], ["Which lid belongs to which box", "The dict <code>pairs</code>"], ["A lid, but no open box", "<code>not stack</code>"], ["No box is left open at the end", "<code>return not stack</code>"]],
    limit: "With real boxes you could take a wrong lid off and try again. The program gives up at the first mistake, because nothing that comes later can repair it. And it never sees the boxes: it only has the pile.",
    py(inp, acts) { const L = [inp.s]; for (const k of acts) L.push(after(L[L.length - 1], k)); return `for t in ${JSON.stringify(L)}:\n    RESULT = valid(t)`; },
    out: R => R.steps[R.steps.length - 1].s.verdict,
  });
})();
// ==== dsa.queue ====
// Queue: a waiting room with 8 chairs. Either everyone moves up when the first one leaves (a list), or an arrow turns to the next one (a deque).
(() => {
  const SEATS = 8, POOL = ["Sam", "Eva", "Ben", "Lin", "Max", "Ida", "Noa", "Jan", "Pia", "Ali", "Una", "Tim", "Mei", "Lou"], START = ["Mia", "Tom", "Zoe", "Raj", "Kim", "Leo", "Ada"];
  // the waiting room: eight chairs around the arrow (chair 1 at the top), and where the arrow ends so that it doesn't cross a name
  const ROOM = [[144, 27], [240, 27], [240, 125], [240, 223], [144, 223], [48, 223], [48, 125], [48, 27]], TIP = [[144, 80], [206, 74], [215, 125], [213, 201], [144, 198], [75, 201], [73, 125], [82, 74]];
  const FACE = { Mia: "woman", Tom: "man", Zoe: "woman", Raj: "man", Leo: "child", Ada: "woman", Eva: "woman", Ben: "man", Max: "man", Ida: "woman", Pia: "woman", Ali: "man", Una: "woman", Tim: "child", Mei: "woman", Ute: "woman" };
  const newcomer = here => POOL.find(n => !here.includes(n)), NUM = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight"];
  const once = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const full = (key, n) => n >= SEATS && (key === "join" || key === "front"); // no chair is free: nobody can come in
  const chair = (s, i, list) => list ? i : (s.head + i) % SEATS;
  function press(s, key, add, inp) {
    const list = inp.way === "list", n = s.q.length, name = s.q.concat(s.out && s.out.how === "in" ? s.out : []).map(p => p.n);
    s.moved = false; s.fresh = null; s.last = key;
    if (full(key, n)) return;
    if (key === "join") {
      const p = { n: newcomer(name), id: s.next++ }, c = (s.head + n) % SEATS, wrap = !list && c < s.head, q = !n ? null : list ? once(s, "join", { q: { e: "Someone new comes in and joins at the end. How many people have to change chairs?", c: `append() adds at the back of a list of ${n}. How many items must move?` }, opts: [{ e: "Everybody", c: "All " + n }, { e: "Nobody", c: "None" }, { e: "Only the last person", c: "Only the last one" }], a: 1, why: { e: "There's a free chair behind the last person. At the end of the line nobody is in the way.", c: "The next place at the back is free. So <code>append</code> is quick for a list as well." } })
        : wrap ? once(s, "wrap", { q: { e: `Chair ${SEATS} is taken. Where does the next person sit?`, c: `Place ${SEATS - 1} is taken, and ${s.head === 1 ? "place 0 is" : `places 0 to ${s.head - 1} are`} free. Where does the next item go?` }, opts: [{ e: "They stand until everyone moves up", c: "Nowhere until the others shift" }, { e: "On a new chair, number " + (SEATS + 1), c: `In a new place, number ${SEATS}` }, { e: "On chair 1, which is free again", c: "In place 0, which is free again" }], a: 2, why: { e: "The chairs stand in a circle, so after the last one comes the first one. The arrow knows who is next, not the chair number.", c: "The places are used in a circle: <code>(head + size) % 8</code>. So free places at the front get used again." } }) : null;
      s.out = null; s.q.push(p); s.fresh = p.id; s.wrapped = s.wrapped || (!list && s.head + s.q.length > SEATS);
      add([6], s, `${p.n} comes in and ${n ? "sits down behind everyone else" : "is the first in line"}. ${!n ? "" : wrap ? `Chair ${c + 1} has the lowest number that is free, but ${p.n} is still the last in line.` : "Nobody has to get up for that."}`.trim(), `<code>append("${p.n}")</code> uses the next free place at the back. ${wrap ? `That is place ${c}, but in the queue it's <code>q[-1]</code>, the last one.` : "Nothing else moves: O(1)."}`, q);
    } else if (key === "call") {
      if (!n) { s.out = null; s.none++; add([9, 10], s, "Next, please! But nobody is waiting, so nothing happens. That has to be allowed too.", `The queue is empty, so <code>call()</code> returns <code>None</code>. Without that check, taking from an empty queue raises an error.`); return; }
      const wraps = !list && s.wrapped && n > 1 && s.head > 0 && s.q[n - 1].id === s.next - 1 && (s.head + n - 1) % SEATS < s.head && s.q.every(o => o.id >= s.q[0].id);
      const q0 = wraps ? once(s, "who", { q: { e: `${s.q[n - 1].n} now sits on chair ${(s.head + n - 1) % SEATS + 1}. Who is called next?`, c: `${s.q[n - 1].n} is in place ${(s.head + n - 1) % SEATS}. What does popleft() return?` }, opts: [{ e: `${s.q[n - 1].n}, on the lowest chair number`, c: `${s.q[n - 1].n}, in the lowest place` }, { e: `${s.q[0].n}, who has waited longest`, c: `${s.q[0].n}, the oldest one` }], a: 1, why: { e: "First come, first served. Which chair somebody found free has nothing to do with it.", c: "First in, first out. <code>head</code> says where the front is, not the place number." } }) : null;
      const p = s.q.shift(); s.out = { ...p, how: "in" }; s.called.push(p); s.gap = n > 1;
      add([9, 11], s, `${p.n} is called in, because nobody in the room is further ahead. ${n > 1 ? list ? "Now chair 1 is empty, and that's where the next person has to sit." : `Now ${s.q[0].n} has to be next.` : "Now the room is empty."}`, `<code>${list ? "pop(0)" : "popleft()"}</code> takes the front item, <code>${p.n}</code>${s.q.every(o => o.id > p.id) ? ": first in, first out" : ", although it was added later"}. ${n > 1 ? list ? "But in a list, the front must be at index 0, and that place is now empty." : `<code>${s.q[0].n}</code> has to be the front now.` : "The queue is empty now."}`, q0);
      const m = n - 1, how = { opts: [{ e: "Nobody", c: "None" }, { e: `Only ${n > 1 ? s.q[0].n : ""}`, c: "Only one" }, { e: `All ${NUM[m]}`, c: `All ${m}` }] };
      if (!m) return; s.gap = false; s.cost += m; if (!list) s.head = (s.head + 1) % SEATS; s.moved = list;
      const q = m > 1 ? once(s, "shift", { q: { e: `${p.n} is gone, and ${NUM[m]} people are left. How many of them have to change chairs?`, c: `${m} items are left. How many of them have to move in memory?` }, ...how, a: list ? 2 : 0, why: list ? { e: "One free chair at the front makes everyone get up, one after the other. That's a lot of moving for one person leaving.", c: "Every item goes one index down, so that <code>q[0]</code> is the front again. That is O(n) for one <code>pop(0)</code>." } : { e: "The chairs stand in a circle and an arrow shows who is next. It's enough to turn the arrow.", c: "Only the position of the front changes. That is O(1), however many are waiting." } }) : null;
      add(null, s, list ? `${m === 1 ? "The other one moves" : `All ${NUM[m]} move`} up one chair, so that ${s.q[0].n} sits on chair 1. This happens at every single call.` : `The arrow turns to ${s.q[0].n}, and that's all. Everyone else stays where they are.`, list ? `${m === 1 ? "The other item moves" : `The other ${m} items move`} one place to the left, inside this one call of <code>pop(0)</code>. The more are waiting, the longer it takes.` : `<code>popleft()</code> only moves the marker for the front, so <code>q[0]</code> is <code>${s.q[0].n}</code>. No other item is touched.`, q);
    } else if (key === "front") {
      const p = { n: newcomer(name), id: s.next++ }; s.out = null; s.q.unshift(p); s.fresh = p.id; s.cost += n; if (!list) s.head = (s.head + SEATS - 1) % SEATS; s.moved = list && n > 0;
      add([14], s, list ? n ? `${p.n} was here before and only needs the test result, so ${p.n} may go first. For that, ${n === 1 ? "the other person has" : `all ${NUM[n]} others have`} to move back one chair.` : `${p.n} only needs a test result, and may go first. Nobody else is here, so that's easy.` : `${p.n} was here before and only needs the test result, so ${p.n} may go first. The arrow turns back one chair, and nobody has to move.`, list ? `<code>insert(0, "${p.n}")</code> needs place 0, so ${n === 1 ? "the other item moves" : `all ${n} items move`} one place to the right first. The front of a list is the slow end: O(n).` : `<code>appendleft("${p.n}")</code> puts the item just before the front. A deque is quick at both ends: O(1).`);
    } else {
      if (!n) { s.out = null; add([17, 18], s, "Nobody is waiting, so nobody can go home. Let someone come in first.", "The queue is empty, so <code>leave_back()</code> returns <code>None</code>. Without that check, <code>pop()</code> raises an error."); return; }
      const p = s.q.pop(); s.out = { ...p, how: "home" };
      add([17, 19], s, `${p.n} came last and doesn't want to wait any longer. Nobody sits behind ${p.n}, so nobody has to move.`, `<code>pop()</code> without a number takes the last item, <code>${p.n}</code>. The back is the quick end of a list too: O(1).`);
    }
  }
  const outOf = s => [s.called.map(p => p.n), s.q.map(p => p.n)];
  const START2 = ["call", "join", "join", "call"];
  PLAY({
    id: "dsa.queue",
    name: { e: "Who's next, and who has to move?", c: "A queue: list.pop(0) or deque" },
    aim: { e: "See who is next in a queue, and why nobody should have to move up for that.", c: "See why deque.popleft() is O(1) and list.pop(0) is O(n)." },
    link: { e: "The people waiting are the queue: first in, first out. Python's deque works like the arrow: only the mark for \"first\" moves. A list makes everyone move up after each call.", c: "append joins at the back, popleft takes the front: both O(1) with a deque. list.pop(0) gives the same answer, but shifts all other items: O(n)." },
    story: { e: "Eight chairs stand in a circle in a doctor's waiting room. Whoever came first is called first.", c: "A <b>queue</b> is first in, first out. A Python list can do it, and so can a <code>deque</code>." },
    task: { e: "Find out who is called next, and how many people have to change chairs for that.", c: "Say which item comes out next, and how many others have to move for that." },
    watch: ({ way }) => ({ e: way === "list" ? "How many people have to change chairs each time someone is called." : "The arrow. What else has to move when someone is called?", c: "How many items move in memory on each <code>call()</code>." }),
    got: { e: "Whoever came first is called first. If everyone moves up a chair after each call, a long line costs more and more. If only the arrow moves on, a call costs the same every time.", c: "A queue is first in, first out. <code>list.pop(0)</code> shifts every other item: O(n) per call. <code>deque.popleft()</code> moves nothing: O(1). The answers are the same, the cost is not." },
    quiz: { q: { e: "200 people wait, and all are called one after another. Which way makes people change chairs about 20,000 times?", c: "200 items are taken out one by one. Which way takes about 20,000 item moves?" },
      opts: [{ e: "Everyone moves up after each call", c: "list.pop(0)" }, { e: "Only the arrow moves on", c: "deque.popleft()" }, "Both the same"], a: 0,
      why: { e: "Each call moves everyone still waiting: 199, then 198, and so on. That adds up to about 20,000. Moving only the arrow takes 200 steps.", c: "pop(0) shifts all the items that remain: 199 + 198 + … is about 20,000, which is O(n²). popleft is O(1) each: 200 steps in all." } },
    start: { way: "deque", people: START, first: START2 },
    inputs: [
      { k: "way", n: { e: "Who is next?", c: "Built with" }, t: "pick", opts: [["list", { e: "Everyone moves up", c: "list" }], ["deque", { e: "The arrow turns", c: "deque" }]] },
      { k: "people", n: { e: "Waiting", c: "people" }, t: "list", max: 48 },
    ],
    check: ({ people: L }) => L.length > SEATS ? `There are only ${SEATS} chairs. Give ${SEATS} names at most.` : L.some(n => typeof n !== "string" || !/^\p{L}{1,5}$/u.test(n)) ? "Give names of 1 to 5 letters, with commas between them." : new Set(L).size < L.length ? "Give everyone a different name, so you can tell them apart." : "",
    turn: { inp: { way: "list", people: ["Ben", "Pia", "Tim", "Mei", "Ali"], first: ["join", "call", "join", "call"] }, e: "Another room, without an arrow: whoever is next must sit on chair 1. How many people have to move now?", c: "The same queue, built with a list: the front must be at index 0. How many items move now?" },
    tries: [
      { n: { e: "Same day, but everyone moves up", c: "The same with a list" }, inp: { way: "list", people: START, first: START2 } },
      { n: { e: "Someone goes to the front", c: "Add at the front" }, inp: { way: "list", people: START.slice(0, 5), first: ["front", "call", "back"] } },
      { n: { e: "Nobody is waiting", c: "Empty queue" }, inp: { way: "deque", people: [], first: ["call", "join", "call"] } },
    ],
    random(r) { const n = Math.floor(r() * 8), first = []; let k = n; for (let i = 0; i < 4; i++) { const o = r() < .5 ? "call" : k < SEATS ? (r() < .7 ? "join" : "front") : "back"; if (o === "call") k = Math.max(0, k - 1); else k += o === "back" ? -1 : 1; first.push(o); } return { way: r() < .5 ? "list" : "deque", people: START.concat("Ute").slice(0, n), first }; },
    hint: { e: "The buttons under the picture let people come and go at both ends of the line.", c: "The buttons under the picture call the four methods. Switch between <code>list</code> and <code>deque</code> to compare." },
    code: ({ way }) => { const d = way === "deque"; return `class WaitingRoom:
    def __init__(self, people):
        self.q = ${d ? "deque(people)" : "list(people)"}

    def join(self, name):
        self.q.append(name)

    def call(self):
        if not self.q:
            return None
        return self.q.${d ? "popleft()" : "pop(0)"}

    def join_front(self, name):
        self.q.${d ? "appendleft(name)" : "insert(0, name)"}

    def leave_back(self):
        if not self.q:
            return None
        return self.q.pop()`; },
    run(inp, add) {
      const s = { q: inp.people.map((n, i) => ({ n, id: i })), next: inp.people.length, head: 0, called: [], out: null, cost: 0, none: 0, moved: false, fresh: null, gap: false, wrapped: false, last: "", asked: [] }, list = inp.way === "list", n = s.q.length;
      add([3], s, n ? `${s.q[0].n} came first${n > 1 ? ` and ${s.q[n - 1].n} came last` : ""}. ${list ? "The rule here: whoever is next sits on chair 1." : "The rule here: the arrow points at whoever is next, and that can be any chair."}` : "The waiting room is empty. It's a line all the same, just with nobody in it.", `${n ? `<code>q[0]</code> is the front. ` : "The queue is empty. "}${list ? "A list always keeps its front at index 0." : "A deque remembers where its front is, so the front can be anywhere."}`);
      for (const k of inp.first) press(s, k, add, inp);
      s.moved = false; s.fresh = null; s.last = "";
      const q = once(s, "many", { q: { e: `Suppose 1,000 people are waiting, and one is called. How many change chairs?`, c: "Suppose q holds 1,000 items. How many of the others does one call() move?" }, opts: ["0", "1", "999"], a: list ? 2 : 0, why: list ? { e: "Everyone who is still waiting. Calling all 1,000 people like this takes almost half a million moves.", c: "All that are left: O(n) for each call. Emptying the whole list this way takes almost half a million moves." } : { e: "The arrow only turns by one chair, however many people there are.", c: "<code>popleft()</code> only moves the front marker: O(1), however long the queue is." } });
      add(null, s, list ? `So far, ${s.cost ? `people had to change chairs <b>${s.cost} ${s.cost === 1 ? "time" : "times"}</b>` : "nobody had to change chairs"}. With an arrow that shows who is next, nobody would have to get up.` : `Nobody had to change chairs, not even once.${s.cost ? ` If everyone moved up to chair 1 after each call instead, people would have moved ${s.cost} ${s.cost === 1 ? "time" : "times"}.` : ""}`, list ? `The list has moved ${s.cost} ${s.cost === 1 ? "item" : "items"} so far. A <code>deque</code> would have moved none.` : `The deque has moved nothing.${s.cost ? ` A list would have moved ${s.cost} ${s.cost === 1 ? "item" : "items"}.` : ""}`, q);
      return outOf(s);
    },
    act(s, key, add, inp, { skipped }) {
      let early = skipped && !s.last; // pressed while the example was still playing
      press(s, key, (l, st, e, c, q) => { add(l, st, (early ? "First the example was played to its end. " : "") + e, (early ? "First the example ran to its end. " : "") + c, q); early = false; }, inp);
    },
    acts(s, { inp, code }) { const d = inp.way === "deque", ic = i => code ? "" : i; return [{ k: "call", n: { e: "Call the next", c: d ? "popleft()" : "pop(0)" }, ic: ic("speak") }, { k: "join", n: { e: "One comes in", c: "append()" }, ic: ic("plus"), off: s.q.length >= SEATS }, { k: "front", n: { e: "One goes first", c: d ? "appendleft()" : "insert(0)" }, ic: ic("first"), off: s.q.length >= SEATS }, { k: "back", more: true, n: { e: "Last one goes", c: "pop()" }, ic: ic("close"), off: !s.q.length }]; },
    draw(s, { inp, code }) {
      const list = inp.way === "list", XY = Array.from({ length: SEATS }, (_, i) => { const a = Math.PI * (i / 4 - .375); return [180 + 132 * Math.cos(a), 112 + 78 * Math.sin(a)]; });
      const taken = new Set(s.q.map((_, i) => chair(s, i + (s.gap ? 1 : 0), list))), now = list ? 0 : s.head;
      const nodes = XY.map(([x, y], i) => ({ k: "c" + i, x, y, v: "", box: true, bw: 42, sub: String(code ? i : i + 1), cls: taken.has(i) ? "" : "dim" }));
      nodes.push({ k: "mid", x: 180, y: 112, v: code ? "front" : "next", box: true, bw: 58 });
      s.q.forEach((p, i) => { const [x, y] = XY[chair(s, i + (s.gap ? 1 : 0), list)]; nodes.push({ k: "p" + p.id, x, y, v: p.n, r: 18.5, cls: p.id === s.fresh ? "ok" : s.moved ? "wait" : i === 0 && !s.gap ? "on" : "seen" }); });
      if (s.out) nodes.push({ k: "p" + s.out.id, x: s.out.how === "in" ? 32 : 328, y: 24, v: s.out.n, r: 18.5, cls: s.out.how === "in" ? "ok" : "", sub: s.out.how === "in" ? (code ? "returned" : "called in") : code ? "returned" : "went home" });
      const cost = code ? `Items moved: ${list ? s.cost : 0}` : `Chair changes: ${list ? s.cost : 0}`;
      if (!code) {   // people and chairs as drawings
        const at = i => ROOM[chair(s, i + (s.gap ? 1 : 0), list)], face = p => FACE[p.n] || "person";
        nodes.length = 0;
        ROOM.forEach(([x, y], i) => nodes.push({ k: "c" + i, x, y, pw: 46, ...(taken.has(i) ? { box: true, bw: 46, v: "" } : { pic: "chair", v: "chair " + (i + 1), cls: "dim" }) }));
        nodes.push({ k: "mid", x: 144, y: 125, v: "next", box: true, bw: 58 }, { k: "tip", x: TIP[now][0], y: TIP[now][1], hide: true }, { k: "doc", x: 326, y: 27, pic: "doctor", pw: 46, v: "doctor" });
        s.q.forEach((p, i) => { const [x, y] = at(i); nodes.push({ k: "p" + p.id, x, y, pic: face(p), pw: 46, v: p.n, sub: "chair " + (chair(s, i + (s.gap ? 1 : 0), list) + 1), cls: p.id === s.fresh ? "ok" : s.moved ? "wait" : i === 0 && !s.gap ? "on" : "seen" }); });
        if (s.out) nodes.push({ k: "p" + s.out.id, x: 326, y: s.out.how === "in" ? 125 : 223, pic: face(s.out), pw: 46, v: s.out.n, sub: s.out.how === "in" ? "called in" : "went home", cls: s.out.how === "in" ? "ok" : "" });
      }
      return [
        { t: "graph", k: "room", h: code ? 226 : 278, mw: 520, nodes, edges: [{ k: "arrow", a: "mid", b: code ? "c" + now : "tip", dir: true, cls: "on" }], cap: (list ? (code ? "The front is always at index 0. " : "The next one sits on chair 1. ") : code ? "Places in memory, and the front. " : "The arrow shows who is next. ") + cost, alt: "Eight chairs in a circle, with the people who are waiting" },
        { t: "list", k: "q", kind: "queue", half: true, more: true, cap: code ? "q (front on the left)" : "The line, next one on the left", items: s.q.map(p => ({ v: p.n, k: p.id })), empty: code ? "empty" : "nobody" },
        { t: "bars", k: "cost", half: true, more: true, cap: code ? "Other items moved so far" : "How often somebody had to change chairs", max: Math.max(20, s.cost), items: [{ k: "l", n: code ? "list" : "Moving up", v: s.cost, cls: list ? "on" : "" }, { k: "d", n: code ? "deque" : "Arrow", v: 0, cls: list ? "" : "on" }] },
      ];
    },
    goals: [
      { n: { e: "With \"Everyone moves up\": get 25 changes of chairs or more, with only 3 people called in", c: "With list: move 25 items or more, with only 3 pop(0)" }, ok: x => x.inp.way === "list" && x.s.called.length <= 3 && x.s.cost >= 25, by: { inp: { way: "list", people: START, first: START2 }, acts: ["front", "call"] },
        hint: { e: "Who else makes people move, not only somebody who is called?", c: "Which other method moves all the items of a list?" }, how: { e: "Somebody goes first, so all 7 move back one chair. Then the third call makes 7 people move up again. With the 13 from before, that's 27.", c: "insert(0) shifts 7 items to the right, and the third pop(0) shifts 7 back. With the 13 from before, that's 27." } },
      { n: { e: "With \"Everyone moves up\": let a person leave without anybody having to move", c: "With list: take an item out without moving any other" }, ok: x => x.inp.way === "list" && x.acts.length > 0 && x.s.out && (x.s.last === "back" || (x.s.last === "call" && !x.s.q.length)), by: { inp: { way: "list", people: START, first: START2 }, acts: ["back"] },
        hint: { e: "Who has nobody sitting behind them? Look for the button \"Last one goes\".", c: "Which item has nothing behind it?" }, how: { e: "The last one goes home. Nobody sits behind that chair, so nobody has to close a gap.", c: "It calls pop() without a number. That takes the last item, and nothing lies behind it that would have to move." } },
      { n: { e: "With \"The arrow turns\": call someone in before a person who came earlier", c: "With deque: get an item out before one that was added earlier" }, ok: x => x.inp.way === "deque" && x.acts.length > 0 && x.s.called.some(p => x.s.q.some(o => o.id < p.id)), by: { inp: { way: "deque", people: START, first: START2 }, acts: ["front", "call"] },
        hint: { e: "Who may go before the others without waiting?", c: "Which method adds an item just before the front?" }, how: { e: "Somebody who only needs a result goes first, and the arrow turns back to them. So the next call takes them, before all the others.", c: "appendleft puts the new item just before the front. So popleft returns it first, although it came last." } },
    ],
    think: ["Must things be handled <b>in the order they came</b>? Then you want a queue.", "In Python, take <code>collections.deque</code>. <code>list.pop(0)</code> gives the same answers, only slower and slower as the line grows.", "\"Only the last 5 minutes count\": add new times at the back and drop old ones at the front. What's left is the answer.", "Is the most urgent one next, and not the first to come? That's a priority queue, built with a heap."],
    life: ["Papers sent to a shared printer wait in a line, and are normally printed in the order they came.", "Many offices give you a number and show the next one on a screen. You can sit anywhere: that's the arrow.", "Phone support: \"You are number 4 in the queue.\""],
    map: [["The people who are waiting", "The queue <code>q</code>"], ["Someone comes", "<code>append</code>: at the back"], ["Everyone moves up one chair", "<code>list.pop(0)</code>: O(n)"], ["The arrow turns", "<code>deque.popleft()</code>: O(1)"], ["Someone may go first", "<code>insert(0, …)</code> or <code>appendleft</code>"], ["The last one leaves", "<code>pop()</code>: O(1) in both"]],
    limit: "Eight chairs in a circle is a circular buffer. Python's deque isn't one fixed circle: it adds small blocks of memory at either end, so it never gets full. What's the same is that nobody moves. A real list moves its items very fast, so you only notice it when it's long.",
    pre: "from collections import deque",
    py(inp, acts) {
      const q = inp.people.slice(), L = []; let out = null;
      for (const k of inp.first.concat(acts)) {
        if (full(k, q.length)) continue;
        if (k === "call") { out = q.shift() || null; L.push("r.call()"); } else if (k === "back") { out = null; q.pop(); L.push("r.leave_back()"); }
        else { const n = newcomer(out ? q.concat(out) : q); out = null; if (k === "join") q.push(n); else q.unshift(n); L.push(`r.join${k === "join" ? "" : "_front"}("${n}")`); }
      }
      return `r = WaitingRoom(${JSON.stringify(inp.people)})\ncalled = []\n${L.map(l => l === "r.call()" ? "called.append(r.call())" : l).join("\n")}\nRESULT = [[n for n in called if n], list(r.q)]`;
    },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== dsa.ll ====
// Linked lists: a treasure hunt whose clues are rewritten one at a time. The learner decides the order of the steps, and the wrong order really loses the rest.
(() => {
  const PLACES = ["Gate", "Oak", "Well", "Barn", "Cave"], NEW = "Pond", HEAD = "Start", PIC = { Gate: "gate", Oak: "tree", Well: "well", Barn: "barn", Cave: "cave", Pond: "lake", Start: "sign" };
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cd = x => `<code>${x}</code>`;
  // the four lines inside the loop (turning round) and the two lines that add a place: [code, everyday]
  const TURN = {
    a: ["nxt = cur.next", "Note where this clue sends you"], b: ["cur.next = prev", "Rewrite the clue: send people back"],
    c: ["prev = cur", "Remember this place as \"the one before\""], d: ["cur = nxt", "Walk to the place you noted"],
  };
  const ADD = { p: ["new.next = node.next", "Copy this clue onto the new one"], q: ["node.next = new", "Rewrite this clue: send people to the new place"] };
  const NODE = R`class Node:
    def __init__(self, val, nxt=None):
        self.val, self.next = val, nxt

`;
  const show = v => v === undefined ? "?" : v === null ? "None" : v;
  const pick = (right, others, q, why) => { const o = [...new Set([right, ...others])].slice(0, 3).sort((x, y) => (x.length * 7 + x.charCodeAt(0) * 5) % 11 - (y.length * 7 + y.charCodeAt(0) * 5) % 11 || (x < y ? -1 : 1)); return { q, opts: o, a: o.indexOf(right), why }; };

  function turn({ n, turn: ord }, add) {
    const L = PLACES.slice(0, n), nx = {}, v = { prev: null, cur: L[0], nxt: undefined }, before = (x, y) => ord.indexOf(x) < ord.indexOf(y), good = ord === "abcd";
    L.forEach((p, i) => { nx[p] = L[i + 1] || null; });
    const fix = () => crash === "UnboundLocalError" ? TIPS[1] : null;   // the hand is empty: noting is what helps, whatever else is wrong
    const first0 = p => L[L.indexOf(p) + 1] || null, over = p => nx[p] !== first0(p);   // over: this clue has been rewritten
    const lost = () => { const R = new Set(); for (let p of [L[0], v.prev, v.cur, v.nxt]) while (p && !R.has(p)) { R.add(p); p = nx[p]; } return L.filter(p => !R.has(p)); };
    const loses = (cur, x) => { nx[cur] = v.prev; const r = lost().includes(x); nx[cur] = x; return r; };   // would rewriting this clue now lose x?
    const s = o => ({ job: "turn", nx, v, lost: lost(), stmt: "", edge: null, end: "", ...o });
    const one = k => {   // runs one line and says what it did; crash: it can't be done
      const { cur, prev, nxt } = v, was = lost();
      if (k === "a") {
        if (cur === null) return { crash: "AttributeError", e: "You are nowhere, so there is no clue to read. You walked away before the work here was finished.", c: `${cd("cur")} is None, and None has no ${cd("next")}: Python stops with an <b>AttributeError</b>.` };
        v.nxt = nx[cur]; const x = v.nxt;
        return x === null ? { e: `The clue at ${cur} says that the hunt ends here. ${over(cur) ? "The way to the next place stood here, and you wrote over it." : "So there is no next place to note."}`, c: `${cd("cur.next")} is None${over(cur) ? ". The old value was overwritten before anyone saved it" : ", because this is the last node"}.` }
          : x === cur ? { e: `The clue at ${cur} sends you to ${cur}. That's what you note, and it won't get you anywhere.`, c: `${cd("cur.next")} is the node itself, so ${cd("nxt")} is where you already are.` }
          : { e: `Write "${x}" on your hand. ${/a[^d]*b/.test(ord) ? "This clue is about to be written over, and then your hand is the only thing that knows the way." : "This is the place you will walk to."}`, c: `${cd("nxt")} now holds ${cd(x)}. ${/a[^d]*b/.test(ord) ? `Now ${cd("cur.next")} can be overwritten without losing the rest.` : "That is where <code>cur</code> goes next."}` };
      }
      if (k === "b") {
        if (cur === null) return { crash: "AttributeError", e: "You are nowhere, so there is no clue to rewrite. You walked away too early.", c: `${cd("cur")} is None, so ${cd("cur.next = prev")} stops with an <b>AttributeError</b>.` };
        nx[cur] = prev; const gone = lost().filter(p => !was.includes(p));
        return { edge: cur, gone, e: gone.length ? `The new clue at ${cur} is written, and the old one is gone. ${and(gone)} ${gone.length > 1 ? "are" : "is"} still out there, but <b>no clue and no note leads there any more</b>.` : prev === cur ? `The clue at ${cur} now says "go to ${cur}". Whoever follows it goes round in a circle.` : prev === null ? `${cur} was the first place, so in the new direction it is the last one. Its clue now says that the hunt ends here.` : `The clue at ${cur} now sends people to ${prev}. ${nxt && nxt !== cur && nxt !== prev ? `The way to ${nxt} is safe on your hand.` : good ? "This was the last clue to change." : ""}`,
          c: gone.length ? `The only reference to ${cd(gone[0])} was in ${cd("cur.next")}, and it has just been overwritten. The rest of the list is <b>lost</b>.` : prev === cur ? `${cd("prev")} is already this node, so it now points to itself: a cycle of one.` : prev === null ? `${cd("prev")} is None at the first node, so ${cd(cur + ".next")} becomes None: the new end of the list.` : `${cd(cur + ".next")} now points to ${cd(prev)}. ${nxt && nxt !== cur && nxt !== prev ? `The rest is still reachable through ${cd("nxt")}.` : good ? "The last pointer is turned." : ""}` };
      }
      if (k === "c") { v.prev = cur; return { e: cur === null ? "You are nowhere, so \"the one before\" is now nowhere too. The start of the new hunt is forgotten." : before("d", "c") ? `You already stand at ${cur}, and now you call ${cur} "the one before". The place you really came from is forgotten.` : `${v.nxt === null && before("a", "c") ? `You remember ${cur} as "the one before". Your hand says that there is no next place.` : `At the next stop, ${cur} will be "the one before".`} ${before("b", "c") ? "The clue here is done." : "But the clue here isn't rewritten yet, and it still needs the old one."}`, c: `${cd("prev")} is now ${cd(show(cur))}. ${cur === null || before("d", "c") ? `${cd("cur")} had already moved on, so the finished part is no longer remembered.` : before("b", "c") ? "It is the head of the part that is already turned round." : `${cd("cur.next = prev")} still has to run, and it needed the old value.`}` }; }
      if (nxt === undefined) return { crash: "UnboundLocalError", e: "Your hand is empty: you haven't noted any place yet. So you can't walk on.", c: `${cd("nxt")} has no value yet, so Python stops with an <b>UnboundLocalError</b>.` };
      v.cur = nxt;
      return { e: nxt === null ? "Your hand says that there is no next place. So the walk is over." : nxt === cur ? `Your hand says ${nxt}, and you are already there. You don't get any further.` : `Go to ${nxt}. ${nx[cur] === nxt ? `The clue at ${cur} still says so too.` : `The clue at ${cur} no longer tells you that, but your hand does.`}`, c: nxt === null ? `${cd("cur")} is None, so the loop will stop.` : nxt === cur ? `${cd("cur")} stays the same node: no progress.` : `${cd("cur")} moves on to ${cd(nxt)}, using the saved reference.` };
    };
    add([6], s(), `A clue only says where the next place is. To turn the hunt round, you do the four steps at every place, from top to bottom.`, `${cd("cur")} is the first node, ${cd("prev")} is None: nothing is turned round yet. The loop runs the four lines in the order of the list.`);
    const seen = new Set(); let lines = [6], round = 0, crash = "", asked = 0;
    while (v.cur && !crash) {
      const sig = JSON.stringify([nx, v]);
      if (seen.has(sig)) { crash = "endless"; add([7], s({ end: "bad" }), `Everything is exactly as it was a few steps ago, so you will do the same things again, <b>for ever</b>. ${tip(ord)[0]}`, `Nothing has changed since an earlier round, so this loop <b>never ends</b>. ${tip(ord)[1]}`); break; }
      seen.add(sig);
      const at = v.cur, old = [JSON.stringify(nx), { ...v }], T = [...ord], quiet = round > 1 && good;
      if (quiet) {   // the idea is clear by now: one step for a whole place
        const R = T.map(one), to = v.cur;
        add([7, 8, 9, 10, 11], s({ edge: at }), `The same four things at ${at}: note, rewrite, remember, walk. ${to ? "Nothing gets lost, because every step first saves what the next one writes over." : "Now there is no next place, so the walk is over."}`, `One more round at ${cd(at)}. ${to ? "Each line saves the value that the next line overwrites." : `${cd("cur")} becomes None, and the loop stops.`}`);
      } else for (const [i, k] of T.entries()) {
        let ask = null; const cur = v.cur, x = cur && nx[cur], noted = v.nxt === x;
        if (k === "b" && cur && x && !noted && x !== cur && asked < 2 && loses(cur, x)) { asked++; ask = pick("Nobody", [`${x} itself`, "The first place"], { e: `The clue at ${cur} says "go to ${x}". You haven't noted that, and now you write over it. Who still knows the way to ${x}?`, c: `cur.next leads to ${x}, and nothing has saved it. Now this line overwrites cur.next. What still leads to ${x}?` }, { e: `${x} only knows what comes after it. The way to ${x} stood in one place, on this clue.`, c: "A node knows its next node, never the one before it. Overwrite the only reference, and the node can't be found." }); ask.opts = [{ e: `${x} itself`, c: `${x}.next` }, { e: "Nobody", c: "Nothing" }, { e: "The first place", c: "head" }]; ask.a = 1; }
        else if (k === "b" && round === 1 && good && v.prev) ask = pick(v.prev, [x || cur, "None"], { e: `You stand at ${cur}. What will its new clue say?`, c: `cur is ${cur}. What will ${cur}.next be?` }, { e: `Backwards means: from ${cur} to the place you came from, ${v.prev}.`, c: `The line is cur.next = prev, and prev is ${v.prev}, the head of the turned part.` });
        if (k === "b" && ask && good) ask.opts = ask.opts.map(o => ({ e: o === "None" ? "The hunt ends here" : `Go to ${o}`, c: o }));
        else if (k === "a" && cur && i && nx[cur] === null && asked === 1 && lost().length && first0(cur)) { asked++; const w = first0(cur); ask = { opts: [{ e: `Go to ${w}`, c: w }, { e: "The hunt ends here", c: "None" }], a: 1, q: { e: `Now you want to note the next place. What does the clue at ${cur} say?`, c: `Now nxt = cur.next runs. What is in cur.next?` }, why: { e: "You wrote over it one step ago. The old words can't be read any more.", c: `cur.next = prev has just set it to None. The old value is gone.` } }; }
        const r = one(k), ln = [...(i ? [] : [7]), 8 + i];
        crash = r.crash || "";
        add(ln, s({ stmt: k, edge: r.edge || null, here: at, end: crash ? "bad" : "" }), r.e + (crash ? " " + tip(ord, fix())[0] : ""), r.c + (crash ? " " + tip(ord, fix())[1] : ""), ask);
        if (crash) break;
      }
      round++;
    }
    if (crash) return crash;
    const out = []; let p = v.prev; while (p && !out.includes(p)) { out.push(p); p = nx[p]; } if (p) out.push("again");
    const ok = !p && out.join() === L.slice().reverse().join(), wrong = L.filter(x => !out.includes(x)), first = v.prev;
    add([7, 12], s({ end: ok ? "ok" : "bad", lost: ok ? [] : wrong }),
      ok ? (!good ? "With one place even this order gets through, because there is nothing to lose." : n === 1 ? "One place, so there is nothing to turn round. The four steps still work, and that is a good sign." : `The hunt now runs ${out.join(", ")}. <b>No place has moved</b>, only the clues.`)
        : `${!first ? "\"The one before\" is empty, so nobody knows where the new hunt starts." : p ? `The hunt starts at ${first} and goes round in a circle there.` : `The hunt now has only ${out.length === 1 ? "one place, " + out[0] : and(out)}.`} ${tip(ord)[0]}`,
      ok ? !good ? `Returns ${cd("prev")}, and with one node that is right by luck. Testing only the smallest input would hide the mistake: choose more nodes.` : `Returns ${cd("prev")}, the new head. O(n) time and O(1) memory: no node was copied or moved.` : `Returns ${cd(show(first))}${p ? ", which points to itself" : first ? `, a list of ${out.length} instead of ${n}` : ""}. ${tip(ord)[1]}`,
      ok && n > 1 ? { q: { e: "The walk is over. Where does the new hunt start?", c: "The loop is over. What must the function return?" }, opts: [{ e: `At ${L[0]}, like before`, c: "head" }, { e: "At the place where you are now", c: "cur" }, { e: "At \"the one before\"", c: "prev" }], a: 2, why: { e: `You walked past the last place, so you are nowhere now. "The one before" is ${first}, the old end.`, c: `cur is None after the loop, and head is now the last node. prev is ${first}, the last node that was turned.` } } : null);
    return out;
  }
  // two neighbours that stand the wrong way round (each line saves what a later one overwrites). Following the tips always ends at the right order
  const TIPS = [
    ["ba", "<b>note</b> the next place before you <b>rewrite</b> the clue", "Note", "<code>nxt = cur.next</code> has to save the rest before <code>cur.next</code> is overwritten"],
    ["da", "<b>note</b> the next place before you <b>walk</b>", "Note", "<code>nxt = cur.next</code> has to run before <code>cur = nxt</code>"],
    ["db", "<b>rewrite</b> the clue here before you <b>walk</b> away", "Rewrite", "<code>cur.next = prev</code> has to run before <code>cur</code> moves on"],
    ["cb", "<b>rewrite</b> the clue while you still know the old \"one before\"", "Rewrite", "<code>cur.next = prev</code> needs the old <code>prev</code>, so it comes before <code>prev = cur</code>"],
    ["dc", "<b>remember</b> this place before you <b>walk</b> away", "Remember", "<code>prev = cur</code> needs the old <code>cur</code>, so it comes before <code>cur = nxt</code>"],
    ["ca", "<b>note</b> the next place first of all", "Note", "<code>nxt = cur.next</code> comes first, before anything changes"],
  ];
  const tip = (o, now) => { const t = now || TIPS.find(t => o.includes(t[0])); return t ? [`Fix it: ${t[1]}. Press "${t[2]}" to move it up.`, `Fix it: ${t[3]}. Press that line to move it up.`] : ["", ""]; };

  function change({ job, n, i, add: ord }, add) {
    const L = PLACES.slice(0, n), nx = { [HEAD]: L[0] }, ins = job === "add", all = [HEAD, ...L], v = { node: HEAD, new: undefined }; let walked = 0, wrote = 0, gone = [];
    L.forEach((p, k) => { nx[p] = L[k + 1] || null; });
    const s = o => ({ job, nx, v, lost: gone, stmt: "", edge: null, end: "", walked, wrote, ...o }), target = ins ? all[i] : L[i], prev = all[i];
    const sign = p => p === HEAD ? "the start sign" : `the clue at ${p}`;
    add([6], s(), ins ? `You want to add a new place, ${NEW}, right after ${target === HEAD ? "the start sign" : target}. All you know is where the hunt starts.` : `You want to take ${target} out of the hunt. For that you need the place <b>before</b> it, and all you know is where the hunt starts.`,
      `${cd("dummy")} is an extra node in front of the head. Thanks to it, the first place needs no special case. ${cd("node")} starts there.`);
    for (let k = 0; k < i; k++) {
      v.node = nx[v.node]; walked++;
      add([7, 8], s(), k ? `On to ${v.node}. Only the clue at ${all[k]} could tell you where it is.` : `Follow the start sign to ${v.node}. You can't jump, because only a clue tells you where the next place is.`, k > 1 ? `${cd("node")} is now ${cd(v.node)}, after ${k + 1} of ${i} rounds.${k + 1 === i ? " The loop is done." : ""}` : k ? `Another ${cd("node = node.next")}. There is no index, so reaching node i takes i steps: O(n).` : `${cd("node")} moves to ${cd(v.node)}. A list like this has no ${cd("nodes[i]")}: you follow the pointers.`,
        !k && i > 2 ? { q: { e: `You are at the start and need ${prev}. Can you go straight there?`, c: `node is dummy and you need ${prev}. Can you jump there?` }, opts: [{ e: "Yes, count the places", c: `Yes, with head[${i - 1}]` }, { e: "No, go from clue to clue", c: "No, follow next each time" }], a: 1, why: { e: "The places lie anywhere. Each clue knows only the next one.", c: "The nodes can be anywhere in memory, so there is nothing to calculate a position from." } } : null);
    }
    const after = nx[v.node];
    if (ins) {
      v.new = NEW; nx[NEW] = null;
      add([...(i ? [] : [7]), 9], s(), `You are at the right spot. ${NEW} exists now, but its clue is still empty and no clue leads to it.`, `${cd("new")} is a node of its own. Nothing points to it yet, and its ${cd("next")} is None.`);
      [...ord].forEach((k, x) => {
        let q = null; const wrong = ord === "qp";
        if (k === "p") {
          if (wrong) { q = pick(NEW, [after || "None"], { e: `Now you copy ${sign(prev)} onto the one at ${NEW}. What does it say?`, c: `Now new.next = node.next runs. What is node.next?` }, { e: `You have just rewritten it. It says "go to ${NEW}", and the old words are gone.`, c: `node.next = new ran one line earlier, so node.next is ${NEW}, the new node itself.` }); q.opts = q.opts.map(o => ({ e: o === "None" ? "The hunt ends here" : `Go to ${o}`, c: o })); }
          else if (after) q = { q: { e: `The clue at ${NEW} must send people to ${after}. Where can you read the way to ${after}?`, c: `new.next must point to ${after}. Which reference leads there now?` }, opts: [{ e: `At ${after}`, c: `${after}.next` }, { e: `On ${sign(prev)}`, c: "node.next" }, { e: "Nowhere, you must search", c: "None, search again" }], a: 1, why: { e: `Until now you went there straight from ${prev === HEAD ? "the start" : prev}. So copy that clue while it is still there.`, c: "node.next still holds it. That's why this line comes first." } };
          nx[NEW] = nx[v.node]; wrote++; if (wrong) gone = L.slice(i);
          add(10 + x, s({ stmt: k, edge: NEW, end: wrong ? "bad" : "" }), wrong ? `${NEW} now sends people to ${NEW}. ${after ? `The way to ${and(L.slice(i))} stood only on the clue you wrote over, so <b>nobody finds the rest</b>.` : "Whoever arrives there never leaves."}` : `The new clue says the same as ${sign(prev)}: ${after ? `go to ${after}` : "the hunt ends here"}. ${after ? "Now two clues lead on, so the old one may be changed." : `${NEW} will be the last place.`}`,
            wrong ? `${cd("new.next")} points to ${cd("new")} itself: a cycle.${after ? ` The nodes from ${cd(after)} on are lost.` : ""}` : `${cd("new.next")} is now ${cd(show(after))}, the same as ${cd("node.next")}. ${after ? "The rest of the list is safe." : "Nothing comes after the new node."}`, q);
        } else {
          if (!wrong) q = { q: { e: `One more clue to write. How many would it be if ${n > 1 ? "a thousand" : "a hundred"} places came after ${NEW}?`, c: "How many pointers does an insert change if 1,000 nodes come after it?" }, opts: ["1,001", "2", "1"], a: 1, why: { e: "Always two: the new clue, and the one before it. All other clues stay right.", c: "Always two, new.next and node.next. In an array, everything behind would have to shift." } };
          nx[v.node] = NEW; wrote++; if (wrong) gone = L.slice(i);
          add(10 + x, s({ stmt: k, edge: v.node }), wrong ? `${prev === HEAD ? "The start sign" : prev} now sends people to ${NEW}. ${after ? `But the clue you wrote over was the only one that knew the way to ${after}.` : "Nothing came after it, so nothing is lost so far."}` : `${prev === HEAD ? "The start sign" : prev} now sends people to ${NEW}, ${after ? `and ${NEW} sends them on` : "and there the hunt ends"}. The new place is part of the hunt.`,
            wrong ? `${cd("node.next")} is ${cd("new")}. ${after ? `The only reference to ${cd(after)} has been overwritten.` : "It was None before, so nothing is lost yet."}` : `${cd("node.next")} is ${cd("new")}. Two assignments, whatever the length: O(1).`, q);
        }
      });
    } else {
      const q = { q: { e: `You want nobody to come to ${target} any more. Which clue has to change?`, c: `Which pointer must change to delete ${target}?` }, opts: [{ e: `The one at ${target}`, c: `${target}.next` }, { e: `The one before ${target}`, c: `${prev === HEAD ? "dummy" : prev}.next` }, { e: `All clues after ${target}`, c: `Every next after ${target}` }], a: 1, why: { e: `People come to ${target} only because ${sign(prev)} sends them there. Its own clue only says what comes next.`, c: "A node is in the list only because the node before it points there." } };
      nx[v.node] = nx[target]; wrote++; gone = [target];
      add([...(i ? [] : [7]), 9], s({ edge: v.node }), `${prev === HEAD ? "The start sign" : prev} now ${nx[prev] ? `sends people straight to ${nx[prev]}` : "says that the hunt ends here"}. ${target} still stands there with its old clue, but nobody comes by.`, `${cd("node.next")} skips one node. ${cd(target)} isn't erased: nothing points to it any more, so Python frees its memory by itself.`, q);
    }
    const out = []; let p = nx[HEAD]; while (p && !out.includes(p)) { out.push(p); p = nx[p]; }
    const bad = !!p; if (bad) out.push("again");
    const w = `${i ? `${i} ${i === 1 ? "step" : "steps"} to get there` : "No walking"}, ${wrote} ${wrote > 1 ? "clues" : "clue"} written.`;
    add(ins ? 12 : 10, s({ end: bad ? "bad" : "ok" }), bad ? `The hunt now ends in a circle at ${NEW}. Fix it: <b>copy</b> the old clue before you <b>rewrite</b> it. Press "Copy" to move it up.` : `${out.length ? `The hunt now runs ${out.join(", ")}.` : "The hunt is empty now, and the start sign says so."} ${w} No place had to move.`,
      bad ? `Following ${cd("next")} never ends here. Fix it: ${cd("new.next = node.next")} must run while ${cd("node.next")} still holds the rest. Press it to move it up.` : `Returns ${cd("dummy.next")}${out.length ? "" : ", which is None"}. Getting there: O(n). The change itself: O(1), ${wrote} ${wrote > 1 ? "assignments" : "assignment"}.${i ? "" : " No special case for the head."}`);
    return out;
  }

  PLAY({
    id: "dsa.ll",
    name: ({ job }) => job === "turn" ? { e: "Turn a treasure hunt round", c: "Linked list: change next without losing the rest" } : job === "add" ? { e: "Add a place to a treasure hunt", c: "Linked list: insert a node" } : { e: "Take a place out of a treasure hunt", c: "Linked list: delete a node" },
    aim: { e: "See why adding a place in the middle is quick, and what gets lost in the wrong order.", c: "Change next pointers in the right order, so that no node gets lost." },
    link: { e: "Places are the nodes, clues are the pointers. You can't jump to a place, you follow the clues: O(n). Once you're there, a change rewrites one or two clues and moves no place: O(1).", c: "Reaching index i takes i steps: O(n). Changing next there is O(1). next is often the only reference to the rest, so save it before you overwrite it." },
    story: ({ job }) => ({ e: "Each place has one clue, and it only says where the next place is. " + { turn: "You want the hunt to run the other way.", add: "You want to put in a new place.", cut: "One place has to go." }[job], c: "Each node has a value and <code>next</code>. " + (job === "cut" ? "To delete a node, you change the <code>next</code> before it." : "You decide the order of the lines, and Python runs them exactly like that.") }),
    task: ({ job, turn: t, add: o }) => job === "cut" ? { e: "Find out which clue has to change so that nobody comes to this place any more.", c: "Say which pointer has to change to delete this node." }
      : (job === "turn" ? t === "abcd" : o === "pq") ? { e: job === "add" ? "Find out which clues have to change for the new place, and in which order." : "Find out what each new clue has to say.", c: "Say where each next will point, and why the lines stand in this order." }
      : { e: "Find the step that goes wrong, and what gets lost.", c: "Find the line that goes wrong, and which nodes are lost." },
    press: ({ job }) => job === "turn" ? { e: "Press a step to move it up. The first one goes to the end.", c: "Press a line to move it up. The first one goes to the end." } : job === "add" ? { e: `Press a place to put ${NEW} right after it. Press a step to change the order.`, c: "Press a node to insert after it. Press a line to change the order." } : { e: "Press a place to take it out of the hunt.", c: "Press a node to delete it." },
    watch: ({ job }) => job === "turn" ? { e: "The clue you are about to write over: is the place it names noted anywhere else?", c: "<code>cur.next</code> just before it is overwritten: does anything else still hold that node?" }
      : job === "add" ? { e: "The order of the two new clues. One order loses the rest of the hunt.", c: "The order of <code>new.next = node.next</code> and <code>node.next = new</code>. One order loses the rest." }
      : { e: "The clue just before the place you take out. It is the only one that changes.", c: "<code>node.next</code> of the node before index <code>i</code>. It is the only pointer that changes." },
    got: ({ job }) => job === "turn" ? { e: "A clue is the only record of where the next place is. Write over it before you note that place, and the rest of the hunt is lost. So: note first, then rewrite.", c: "<code>cur.next</code> is the only reference to the rest of the list. Save it in <code>nxt</code> before you overwrite it, then move <code>prev</code> and <code>cur</code>. One pass: O(n) time, O(1) space." }
      : job === "add" ? { e: "The new place first gets a clue to the place after it. Only then is the old clue changed to name the new place. The other order loses everything behind it.", c: "First <code>new.next = node.next</code>, then <code>node.next = new</code>. Two pointers change and no item moves: O(1) once you stand at the node." }
      : { e: "To take a place out, the clue before it now names the place after it. Nothing else changes, and no place moves.", c: "<code>node.next = node.next.next</code> skips the node. One pointer changes: O(1) once you stand before it. The <code>dummy</code> makes index 0 a normal case." },
    quiz: { q: { e: "Before you write over a clue, what must you do first?", c: "Before a line overwrites a <code>next</code> pointer, what must be true?" },
      opts: [{ e: "Save the place it names somewhere else", c: "Something else still refers to the old target" }, { e: "Walk on to the next place", c: "The list is sorted" }, { e: "Nothing, the order doesn't matter", c: "The node holds a value" }], a: 0,
      why: { e: "The clue is the only record of the way on. Once it is written over, nothing leads to the rest of the hunt.", c: "A next pointer is often the only reference to the rest of the list. Overwrite it without saving it, and those nodes can't be reached." } },
    start: { job: "add", n: 4, i: 2, turn: "bacd", add: "pq" },
    inputs: [
      { k: "job", n: { e: "The job", c: "Function" }, t: "pick", opts: [["turn", { e: "Turn round", c: "reverse" }], ["add", { e: "Add", c: "insert" }], ["cut", { e: "Remove", c: "delete" }]] },
      { k: "n", n: { e: "Places", c: "Nodes" }, t: "range", min: 1, max: 5, step: 1 },
    ],
    fix(x) { x.i = Math.min(x.i, x.job === "cut" ? x.n - 1 : x.n); return x; },
    turn: { inp: { job: "add", n: 5, i: 3, turn: "bacd", add: "pq" }, e: "A longer hunt, and the new place comes after Well. How do you get there, and which clues change?", c: "5 nodes, and the new one comes after Well. How do you reach it, and which pointers change?" },
    tries: [
      { n: { e: "Add it in the wrong order", c: "Insert, wrong order" }, inp: { job: "add", n: 4, i: 2, turn: "abcd", add: "qp" } },
      { n: { e: "Turn it round, in the wrong order", c: "Reverse, wrong order" }, inp: { job: "turn", n: 4, i: 2, turn: "bacd", add: "pq" } },
      { n: { e: "Remove the first place", c: "Delete the head" }, inp: { job: "cut", n: 4, i: 0, turn: "abcd", add: "pq" } },
    ],
    random(r) { const n = 1 + Math.floor(r() * 5), job = ["turn", "add", "cut"][Math.floor(r() * 3)], L = ["a", "b", "c", "d"], o = r() < .4 ? "abcd" : L.map(k => [r(), k]).sort((x, y) => x[0] - y[0]).map(x => x[1]).join(""); return { job, n, i: Math.floor(r() * (job === "cut" ? n : n + 1)), turn: o, add: r() < .6 ? "pq" : "qp" }; },
    hint: { e: "Press a step in the list to move it up. When you add or remove a place, press a place to choose where.", c: "Press a line to move it up. For insert and delete, press a node to choose where." },
    code: ({ job, turn: t, add: o }) => NODE + (job === "turn" ? `def reverse(head):
    prev, cur = None, head
    while cur:
${[...t].map(k => "        " + TURN[k][0]).join("\n")}
    return prev` : job === "add" ? `def insert(head, i, val):
    dummy = node = Node(None, head)
    for _ in range(i):
        node = node.next
    new = Node(val)
${[...o].map(k => "    " + ADD[k][0]).join("\n")}
    return dummy.next` : `def delete(head, i):
    dummy = node = Node(None, head)
    for _ in range(i):
        node = node.next
    node.next = node.next.next
    return dummy.next`),
    run(inp, add) { return inp.job === "turn" ? turn(inp, add) : change(inp, add); },
    draw(s, { inp, code }) {
      const L = PLACES.slice(0, inp.n), T = s.job === "turn", row = T ? L : [HEAD, ...L], gap = Math.min(78, 304 / Math.max(1, row.length - 1)), x0 = 180 - gap * (row.length - 1) / 2, art = !code, pw = gap > 70 ? 48 : 40, Y = !art ? 72 : s.job === "add" ? 124 : 80, pos = {}, v = s.v;
      row.forEach((p, i) => { pos[p] = [x0 + i * gap, Y]; });
      if (v.new) { const a = pos[row[inp.i]][0]; pos[NEW] = !art ? [Math.min(332, a + gap / 2), 142] : [a + gap * (inp.i === inp.n ? -.95 : inp.i === inp.n - 1 ? -.5 : .5), 46]; }   // with drawings the new place stands above the row
      const tags = p => { const t = T ? [v.prev === p && (s.end ? (code ? "prev" : "start") : code ? "prev" : "before"), v.cur === p && (code ? "cur" : "you"), v.nxt === p && !s.end && (code ? "nxt" : "noted")] : [v.node === p && !s.end && (code ? "node" : "you"), p === NEW && s.nx[p] !== p && "new"]; return t.filter(Boolean).join(", ") || (p === HEAD ? (code ? "dummy" : "sign") : undefined); };
      const here = T ? v.cur : v.node, names = Object.keys(pos), press = T ? null : p => s.job === "cut" ? (p === HEAD || p === NEW ? undefined : "n" + L.indexOf(p)) : p === NEW ? undefined : "n" + row.indexOf(p);
      const nodes = names.map(p => ({ k: p, x: pos[p][0], y: pos[p][1], r: 20, ...(art ? { pic: PIC[p], pw } : {}), ...(art && p === NEW ? { lab: "top", v: NEW + ", new" } : { v: p, sub: tags(p) }), tap: press ? press(p) : undefined, lbl: s.job === "cut" ? `Remove ${p}` : `Add the new place after ${p}`, cls: s.lost.includes(p) ? (s.job === "cut" ? "dim" : "bad") : s.end === "ok" ? "ok" : p === here && !s.end ? "on" : p === NEW ? "seen" : "" }));
      const edges = names.filter(p => s.nx[p]).map(p => { const q = s.nx[p], back = s.nx[q] === p, far = pos[q][0] - pos[p][0]; return { k: p, a: p, b: q, dir: true, bend: p === q ? (p === NEW ? -1 : 1) : back ? 16 : art && p === NEW ? undefined : Math.abs(far) > gap * 1.5 ? -Math.sign(far) * 62 : undefined, cls: s.edge === p ? "on" : s.lost.includes(p) && s.job === "cut" ? "dim" : "" }; });
      for (const p of names.filter(p => s.nx[p] === null)) { nodes.push({ k: "x" + p, x: pos[p][0], y: p === NEW ? 142 : Y - (art ? 62 : 55), v: code ? "None" : "end", box: true, bw: code ? 46 : 38, cls: "dim" }); if (p === NEW) { const e = nodes[nodes.length - 1]; if (art) { e.y = 46; e.x = pos[p][0] + (inp.i >= inp.n - 2 ? -66 : 66); } else e.x = pos[p][0] > 250 ? pos[p][0] - 66 : pos[p][0] + 66; } edges.push({ k: "x" + p, a: p, b: "x" + p, dir: true, cls: s.edge === p ? "on" : "" }); }
      const none = code ? "None" : "nowhere", val = x => x === undefined ? (code ? "not set" : "nothing yet") : x === null ? none : x;
      const list = T ? [...inp.turn].map(k => [k, TURN[k]]) : s.job === "add" ? [...inp.add].map(k => [k, ADD[k]]) : null;
      return [
        { t: "graph", can: s.job === "cut" ? (code ? "Press a node to delete it" : "Press a place to take it out") : code ? "Press a node to insert after it" : "Press a place to add the new one after it", h: art ? (s.job === "add" ? 184 : 138) : s.job === "add" ? 182 : 112, mw: 520, alt: "The places and where each clue leads", cap: code ? "The nodes, and where each next points" : "The hunt: each arrow is a clue", nodes, edges },
        T ? { t: "vars", more: true, items: code ? [["prev", val(v.prev), s.stmt === "c" ? "on" : ""], ["cur", val(v.cur), s.stmt === "d" ? "on" : ""], ["nxt", val(v.nxt), s.stmt === "a" ? "on" : ""]] : [["Before:", v.prev || "none", s.stmt === "c" ? "on" : ""], ["You:", val(v.cur), s.stmt === "d" ? "on" : ""], ["Hand:", v.nxt === null ? "the end" : val(v.nxt), s.stmt === "a" ? "on" : ""]] }
          : { t: "vars", more: true, items: code ? [["node moved", s.walked + "×"], ["next changed", s.wrote + "×"]] : [["Steps walked:", s.walked], ["Clues written:", s.wrote]] },
        list ? { t: "lines", can: code ? "Press a line to move it up" : "Press a step to move it up", prose: !code, num: true, cap: T ? (code ? "Inside the loop" : "Do this at every place") : code ? "The two assignments" : "Then do this", items: list.map(([k, t], i) => ({ k, v: t[code ? 0 : 1], tap: "l" + k, lbl: `${i ? "Move up" : "Move to the end"}: ${t[code ? 0 : 1]}`, cls: s.stmt === k ? (s.end === "bad" ? "bad" : "on") : "" })) } : null,
      ];
    },
    tap(k, s, inp) {
      if (k[0] === "n") { inp.i = +k.slice(1); return { inp }; }
      const f = inp.job === "turn" ? "turn" : "add", L = [...inp[f]], i = L.indexOf(k[1]);
      if (i < 0) return null;
      if (i) [L[i - 1], L[i]] = [L[i], L[i - 1]]; else L.push(L.shift());
      inp[f] = L.join(""); return { inp };
    },
    goals: [
      { n: { e: "Add the new place at the very end of a hunt with 5 places", c: "Insert after the last of 5 nodes" }, ok: x => x.end && x.inp.job === "add" && x.inp.i === x.inp.n && x.inp.n === 5 && x.s.end === "ok", by: { inp: { job: "add", n: 5, i: 5, turn: "abcd", add: "pq" } },
        hint: { e: "After which place must Pond stand, if nothing comes behind it?", c: "After which node must the new one stand?" }, how: { e: "It walks 5 steps from clue to clue, because nothing leads straight to the end. Pond copies \"the hunt ends here\" from Cave, and Cave sends people to Pond.", c: "It takes 5 rounds of node = node.next to reach the last node. Then new.next is None, and node.next is the new node." } },
      { n: { e: "Turn round a hunt of 4 places or more without losing any", c: "Reverse 4 or more nodes without losing any" }, ok: x => x.end && x.inp.job === "turn" && x.inp.n > 3 && x.s.end === "ok", by: { inp: { job: "turn", n: 4, i: 2, turn: "abcd", add: "pq" } },
        hint: { e: "Choose the job \"Turn round\". What must be noted before a clue is rewritten?", c: "Choose reverse. What must be saved before cur.next is overwritten?" }, how: { e: "It notes the next place before it rewrites the clue. So at every place, your hand still knows the way on, and nothing gets lost.", c: "nxt = cur.next runs first. So the rest of the list is still reachable after cur.next = prev." } },
      { n: { e: "Find an order of the steps in which you walk for ever", c: "Find an order of the lines that never ends" }, ok: x => x.end && x.inp.job === "turn" && x.result === "endless", by: { inp: { job: "turn", n: 4, i: 2, turn: "acdb", add: "pq" } },
        hint: { e: "With the job \"Turn round\": what if you walk on before you rewrite the clue?", c: "In reverse: what if cur moves on before cur.next is changed?" }, how: { e: "It walks on before it rewrites the clue. So Oak's clue is turned back to Gate before you note the way on, and you go to and fro between the two for ever.", c: "cur = nxt runs before cur.next = prev. So Oak.next points back to Gate before it's saved, and cur goes to and fro between the two." } },
    ],
    think: ["Before you write over anything, ask: <b>is this the only place where it stands?</b> If so, save it first.", "Draw boxes and arrows on paper, and change one arrow at a time.", "Test with one node, and with the first and last node. An extra node in front (a dummy) makes the first one a normal case.", "Many changes in places you already hold: a linked list is good. Jumping to number 500: it isn't."],
    life: ["\"Play next\" in a music queue: only the links around that song change, and nothing else has to shift.", "A chain of paper clips: you can open it anywhere and hang one more in.", "Caches often keep their entries in a linked list, so that the one just used can move to the front at once."],
    map: [["A place", "A <code>Node</code>"], ["The clue there", "<code>next</code>"], ["\"The hunt ends here\"", "<code>None</code>"], ["The place where you are", "<code>cur</code> (or <code>node</code>)"], ["The word on your hand", "<code>nxt</code>"], ["The one before", "<code>prev</code>"], ["The start sign", "<code>dummy</code>"]],
    limit: "In a real hunt you could look around and find a lost place again. A program can't: a node that nothing points to is gone for good, and Python frees its memory.",
    pre: `class Endless(Exception): pass
def show(h):
    out, seen = [], []
    while h:
        if any(h is x for x in seen): return out + ["again"]
        seen.append(h); out.append(h.val); h = h.next
    return out
def safe(Node, f, vals, *args):
    count, head = [0], None
    for v in reversed(vals): head = Node(v, head)
    def put(self, k, v):
        count[0] += 1
        if count[0] > 60: raise Endless
        object.__setattr__(self, k, v)
    Node.__setattr__ = put
    try: return show(f(head, *args))
    except Endless: return "endless"
    except (UnboundLocalError, AttributeError) as e: return type(e).__name__`,
    py: ({ job, n, i }) => `safe(Node, ${{ turn: "reverse", add: "insert", cut: "delete" }[job]}, ${JSON.stringify(PLACES.slice(0, n))}${job === "turn" ? "" : ", " + i}${job === "add" ? `, "${NEW}"` : ""})`,
  });
})();
// ==== dsa.recursion ====
// Merge sort as a recursion tree: papers really move down when a pile is split and up when two piles are merged, and each row counts its work.
(() => {
  const list = L => "[" + L.join(", ") + "]", cd = x => `<code>${x}</code>`, say = L => L.join(" "), sum = L => L.reduce((a, b) => a + b, 0);
  const cut = (n, half) => half ? Math.floor(n / 2) : 1;
  // the tree of calls for the places a to b: which pile lies where, before anything is sorted
  const tree = (a, b, d, half) => { const n = b - a, t = { a, b, d, n, k: a + "-" + b }; if (n > 1) { const m = a + cut(n, half); t.L = tree(a, m, d + 1, half); t.R = tree(m, b, d + 1, half); } return t; };
  const nodes = t => t ? [t, ...nodes(t.L), ...nodes(t.R)] : [];
  // papers laid down in all, for any number of papers
  const MEMO = n => { const m = { 0: 0, 1: 0 }, f = x => m[x] === undefined ? m[x] = x + f(Math.floor(x / 2)) + f(x - Math.floor(x / 2)) : m[x]; return f(n); };
  const work = (n, half) => half ? MEMO(n) : n < 2 ? 0 : n * (n + 1) / 2 - 1;
  const rows = (n, half) => half ? Math.ceil(Math.log2(n)) : n - 1;
  PLAY({
    id: "dsa.recursion",
    name: ({ join }) => join === "merge" ? { e: "One rule that sorts any pile of papers", c: "Merge sort: the recursion tree and its cost" } : { e: "Can you sort a pile without comparing?", c: "Merge sort without the merge" },
    aim: { e: "See how a rule that uses itself on smaller piles sorts a big one, and where it stops.", c: "Read a recursion tree: base case, smaller calls, combining, and the cost." },
    link: { e: "The rule uses itself on smaller piles: that's recursion. One single paper is the base case, where it stops. Split, solve both parts, put together: that's divide and conquer.", c: "Base case: one number is sorted. Otherwise trust two smaller calls and combine their results. The cost is the work per level times the number of levels." },
    story: ({ join }) => ({ e: "You sort exam papers by score. The rule: <b>one paper is in order. More? Split, use this rule on both parts, " + (join === "merge" ? "merge" : "stack them") + ".</b>", c: "<code>sort(nums)</code> calls itself on two smaller lists and " + (join === "merge" ? "merges the answers" : "glues the answers together") + ". Every row of the tree is one level of calls." }),
    task: ({ join }) => join === "stack" ? { e: "Find out if the pile is in order at the end.", c: "Say if the result is sorted, and why." }
      : { e: "Find out what the rule does with each pile, and where the sorting happens.", c: "Say which call runs next, and what each one returns." },
    press: { e: "Press a paper to give it one point more. After 9 it starts at 1 again.", c: "Press a number to make it one bigger. After 9 it starts at 1 again." },
    watch: ({ join }) => join === "stack" ? { e: "Whether any two papers are ever compared.", c: "Whether any line ever compares two numbers." }
      : { e: "How many rows the tree has, and how many papers are laid down in each row.", c: "How many levels of calls there are, and how much <code>merge</code> does on each level." },
    got: ({ split, join }) => join === "stack" ? { e: "Splitting a pile and putting it back together changes nothing when no papers are compared. The sorting happens in the merge, not in the split.", c: "<code>left + right</code> only glues the halves back in their old order. All the comparing is in <code>merge</code>: without it, the recursion returns its input." }
      : split === "one" ? { e: "Splitting one paper off still sorts, but the tree gets as many rows as there are papers. The work grows much faster than with halves.", c: "With <code>mid = 1</code> the result is still sorted, but there are n levels, not log n. Each level still merges up to n numbers: O(n²)." }
      : { e: "The rule only splits a pile, trusts itself on both halves, and merges. Halving gives few rows, and each row handles every paper once. So the work is papers times rows.", c: "<code>sort</code> splits, trusts itself on both halves and merges. Halving gives about log n levels, and each level merges n numbers: O(n log n)." },
    quiz: { q: { e: "You sort 8 papers by halving and need 3 rows of merging. How many rows for 64 papers?", c: "8 numbers need 3 levels of merging. How many levels do 64 numbers need?" }, opts: ["6", "24", "64"], a: 0,
      why: { e: "Each doubling adds one row. From 8 to 64 is three doublings, so 3 + 3 = 6 rows.", c: "The number of levels is log2(n), and log2(64) = 6. Each level does n work, so the total is n log n." } },
    start: { nums: [6, 2, 8, 1, 5, 3, 7, 4], split: "half", join: "merge" },
    inputs: [
      { k: "nums", n: { e: "Scores (1\u00a0to\u00a09)", c: "nums (1\u00a0to\u00a09)" }, t: "list", max: 24 },
      { k: "split", n: { e: "Split the pile", c: "mid" }, t: "pick", opts: [["half", { e: "In the middle", c: "len(nums) // 2" }], ["one", { e: "One paper off", c: "1" }]] },
      { k: "join", n: { e: "Two sorted piles", c: "Combine" }, t: "pick", opts: [["merge", { e: "Merge", c: "merge(left, right)" }], ["stack", { e: "Just stack them", c: "left + right" }]] },
    ],
    check: ({ nums }) => !Array.isArray(nums) || nums.length < 1 || nums.length > 8 || !nums.every(x => Number.isInteger(x) && x >= 1 && x <= 9) ? "Give one to eight whole numbers from 1 to 9." : "",
    turn: { inp: { nums: [7, 3, 9, 2], split: "half", join: "merge" }, e: "Only 4 papers this time: 7 3 9 2. What does the rule do with each pile, and how many rows are there?", c: "Only 4 numbers: [7, 3, 9, 2]. Which call runs next, and how many levels are there?" },
    tries: [
      { n: { e: "Always take one paper off", c: "Split 1 and n - 1" }, inp: { nums: [6, 2, 8, 1, 5, 3, 7, 4], split: "one", join: "merge" } },
      { n: { e: "Stack instead of merging", c: "left + right" }, inp: { nums: [6, 2, 8, 1], split: "half", join: "stack" } },
      { n: { e: "Five papers", c: "Not a power of 2" }, inp: { nums: [4, 9, 2, 9, 5], split: "half", join: "merge" } },
    ],
    random(r) { const t = r(); return { nums: Array.from({ length: 1 + Math.floor(r() * 8) }, () => 1 + Math.floor(r() * 9)), split: t < .7 ? "half" : "one", join: r() < .8 ? "merge" : "stack" }; },
    hint: { e: "Press a paper to give it one point more. After 9 it starts at 1 again.", c: "Press a number to make it one bigger. After 9 it starts at 1 again." },
    code: ({ split, join }) => `def sort(nums):
    if len(nums) <= 1:  # base case
        return nums
    mid = ${split === "half" ? "len(nums) // 2" : "1"}
    left = sort(nums[:mid])
    right = sort(nums[mid:])
    return ${join === "merge" ? `merge(left, right)

def merge(left, right):
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]` : "left + right"}`,
    run({ nums, split, join }, add) {
      const n = nums.length, half = split === "half", good = join === "merge", T = tree(0, n, 0, half);
      // at[p]: the paper that lies at place p, and in which row. A paper keeps its number i for the whole run
      const at = nums.map((v, i) => ({ i, v, d: 0 })), done = {}, open = [], laid = [], levels = rows(n, half);
      const s = o => ({ at, done, open: open.slice(), laid, now: null, ph: "", ...o }), V = t => at.slice(t.a, t.b).map(x => x.v), total = () => sum(laid.filter(Boolean));
      const down = t => { for (let p = t.a; p < t.b; p++) at[p].d = t.d; done[t.k] = 1; };
      const MER = [7, 10, 11, 12, 18], up = t => {   // merge (or stack) the two parts of t, one row higher
        const L = at.slice(t.L.a, t.L.b), R = at.slice(t.R.a, t.R.b), out = []; let i = 0, j = 0, looks = 0;
        if (good) while (i < L.length && j < R.length) { looks++; out.push(L[i].v <= R[j].v ? L[i++] : R[j++]); }
        out.push(...L.slice(i), ...R.slice(j)); out.forEach((x, q) => { x.d = t.d; at[t.a + q] = x; });
        done[t.k] = 2; laid[t.d] = (laid[t.d] || 0) + t.n; return looks;
      };
      done[T.k] = 1;
      add(null, s({ now: T.k }), n === 1 ? "One paper. The rule has a ready answer for that." : `${n} papers, and no idea where to begin. The rule doesn't sort them either: it only says split, use the rule on both parts, and ${good ? "merge" : "stack them"}.`, n === 1 ? "A list with one number: the base case." : `${cd("sort")} never compares numbers itself. It trusts two smaller calls to return sorted lists, and combines them.`);
      if (n === 1) { add([2, 3], s({ ph: "end" }), "One paper is in order, whatever its score. Without this part of the rule, the splitting would never stop.", `${cd("len(nums) &lt;= 1")} is true, so it returns at once. Without a base case, the calls would never end.`); return { out: nums.slice(), work: 0 }; }
      let first = true, askedLook = false;
      // one call after the other, as Python does it
      function go(t, lines, ask) {
        const v = V(t); if (t.d) down(t); open.push(t.k);
        if (t.n === 2 && !first && half) {
          const [x, y] = v; done[t.L.k] = done[t.R.k] = 2; up(t);
          add([...lines, 2, 4, 5, 2, 3, 6, 2, 3, ...(good ? MER : [7])], s({ now: t.k, ph: "up" }), `The pile ${x} ${y} goes the same way: split, two single papers, ${good ? "merge" : "stack"}.${good ? x > y ? " Their order changes, because the lower score goes first." : " They were in order already, and are laid down all the same." : ""}`, `${cd(`sort(${list([x, y])})`)}: two base cases, then ${good ? "a merge" : cd("left + right")}. It returns ${cd(list(V(t)))}.`, ask);
          open.pop(); return;
        }
        if (t.d) add([...lines, 2, 4], s({ now: t.k }), lines.includes(6) ? half ? `Now the right part, ${say(v)}, by the same rule. The left part is done and waits.` : open.length > 2 ? `Again only one paper less. ${t.n} are left in this pile, and ${open.length - 1} bigger piles wait for it.` : `One paper goes off to the left, and it's done. The other ${t.n} are still a pile, so use the same rule on them.` : open.length > 2 ? `Again the left part first: ${say(v)}. Two piles are now waiting above, and each will go on where it stopped.` : `Work on the left part first: ${say(v)}. It's the same job as before, only smaller, so use the same rule. The right part waits.`,
          lines.includes(6) ? half ? `Line 6 calls ${cd(`sort(${list(v)})`)}. The result of line 5 is kept in ${cd("left")}.` : open.length > 2 ? `Again one number less: ${cd("sort")} gets ${t.n}. ${open.length - 1} calls are waiting in their line 6.` : `${cd("left")} is a base case. Line 6 calls ${cd("sort")} on the other ${t.n}: only one number less.` : open.length > 2 ? `Line 5 again: ${cd(`sort(${list(v)})`)}. Now two calls are waiting, each with its own ${cd("nums")} and ${cd("mid")} in memory.` : `Line 5 calls ${cd(`sort(${list(v)})`)}. The call above <b>waits in the middle of line 5</b>, and its right half hasn't been touched.`, ask);
        const single = t.L.n === 1 && t.R.n === 1; let q = null;
        if (single) {
          down(t.L); down(t.R); done[t.L.k] = done[t.R.k] = 2;
          add([...(t.d ? [] : [2, 4]), 5, 2, 3, 6, 2, 3], s({ now: t.k, ph: "one" }), `Split again: ${v[0]} and ${v[1]}. <b>One paper is always in order</b>, so the splitting stops here. Nothing has been sorted yet.`, `Two calls with one number each: the <b>base case</b>. They return at once and call nothing.`,
            { q: { e: `The pile is ${v[0]} ${v[1]}. What does the rule say now?`, c: `nums is ${list(v)}. What happens next?` }, opts: [{ e: "Swap them if needed", c: "The two are compared" }, { e: "Leave it, two is few enough", c: "The base case: return nums" }, { e: "Split it: two single papers", c: "Two calls with one number each" }], a: 2, why: { e: "The rule makes no exception for two. Only a single paper has a ready answer.", c: "len(nums) is 2, so the base case doesn't fit yet. Lines 5 and 6 make two more calls." } });
        } else {
          const before = t.d ? [] : [2, 4];
          if (t.L.n === 1) { down(t.L); done[t.L.k] = 2; go(t.R, [...before, 5, 2, 3, 6]); }
          else {
            go(t.L, [...before, 5]);
            const w = V(t.L), r = V(t.R);
            if (t.R.n === 1) { down(t.R); done[t.R.k] = 2; add([6, 2, 3], s({ now: t.R.k, ph: "one" }), `The right part is a single paper, ${r[0]}. That's in order already.`, `${cd(`sort(${list(r)})`)} is a base case.`); }
            else go(t.R, [6], t.d || !half || t.n < 6 ? null : { q: { e: `The left part is ${say(w)}. What about the right part, ${say(r)}?`, c: `left is ${list(w)}. What has happened to ${list(r)} so far?` }, opts: [{ e: "It was sorted at the same time", c: "It was sorted at the same time" }, { e: "It's half done", c: "It has been split already" }, { e: "Nobody has touched it", c: "Nothing: line 6 hasn't run" }], a: 2, why: { e: "One thing after the other: the whole left part first, down to single papers and back up.", c: "Line 5 has to return completely before line 6 starts. The tree is walked left side first." } });
          }
        }
        const l = V(t.L), r = V(t.R), last = !t.d;
        if (good && !askedLook && t.n > 3 && l.length > 1 && r.length > 1) { askedLook = true; q = { q: { e: `Two piles in order, ${say(l)} and ${say(r)}, lowest on top. How many papers must you look at to find the lowest of all?`, c: `left is ${list(l)}, right is ${list(r)}. How many numbers can be the smallest?` }, opts: [{ e: `All ${t.n}`, c: `Any of the ${t.n}` }, { e: "Only the 2 on top", c: "Only left[i] or right[j]" }, { e: `The ${l.length} in the left pile`, c: `The ${l.length} in left` }], a: 1, why: { e: "Below the top paper nothing can be lower. That's what makes merging two sorted piles so easy.", c: "Both lists are sorted, so their first numbers are their smallest. One comparison finds the next number." } }; }
        else if (!good && !askedLook && l[l.length - 1] > r[0] && t.n > 2) { askedLook = true; q = { q: { e: `The two parts are ${say(l)} and ${say(r)}. You put one on the other, without looking. Is the pile in order?`, c: `left is ${list(l)} and right is ${list(r)}. Is left + right sorted?` }, opts: [{ e: "Yes, both parts went through the rule", c: "Yes, both came back from sort" }, { e: "No", c: "No" }], a: 1, why: { e: "Splitting only takes the pile apart. Without comparing, it comes back just as it was.", c: "Splitting and gluing back gives the same list. The comparing in merge is what sorts." } }; }
        first = false; const looks = up(t), A = V(t), okay = A.every((x, i) => !i || A[i - 1] <= x);
        add(good ? MER : [7], s({ now: t.k, ph: "up" }), good ? t.n === 2 ? `Merge: the lower score, ${A[0]}, goes first, then ${A[1]}. <b>Here is where the sorting happens</b>, on the way back up.` : l.length === 1 ? `Merge the single ${l[0]} into ${say(r)}. All ${t.n} papers are laid down once more, just to find a place for one.` : `Merge ${say(l)} and ${say(r)}: always take the lower one of the two on top. ${last ? `All ${t.n}` : `${t.n}`} papers are laid down, each of them once.`
            : `Put ${say(r)} under ${say(l)}, without looking. ${okay ? "By luck the scores are in order." : "They are not in order, although every step followed the rule."}`,
          good ? `${cd("merge")} compares the two front numbers and takes the smaller one: ${looks} ${looks === 1 ? "comparison" : "comparisons"}, ${t.n} numbers written. It returns ${cd(list(A))}.` : `${cd("left + right")} only glues the lists together: ${cd(list(A))}.${okay ? "" : " Not sorted."}`, q);
        open.pop();
      }
      go(T, []);
      const w = total(), out = V(T), okay = out.every((x, i) => !i || out[i - 1] <= x), big = work(1000, half).toLocaleString("en");
      add(null, s({ ph: "end" }), !good ? `${okay ? "In order, but only because the papers came that way." : "The same mess as before."} Splitting sorts nothing: <b>the merging does the work</b>.` : `In order. ${half ? `Each row laid down ${n === 8 ? "8" : "at most " + n} papers, and there ${levels === 1 ? "is only 1 such row" : `are only ${levels} such rows`}: ${w} in all. For 1,000 papers it's about 10,000.` : `Each split takes away only one paper, so there ${levels === 1 ? "is 1 row" : `are ${levels} rows`}: ${w} papers laid down. For 1,000 papers it's about 500,000.`}`,
        !good ? `Returns ${cd(list(out))}. ${okay ? "Sorted only because the input was." : "That is the input again."} The recursion only decides who is combined with whom. <b>The combine step has to do the sorting.</b>` : half ? `At most n = ${n} writes per level, about log₂ n levels (here ${levels}): <b>O(n log n)</b>. ${w} writes here. With 1,000 numbers it would be ${big}.` : `${levels} ${levels === 1 ? "level" : "levels"} instead of about log₂ n, writing n, then n - 1, then n - 2 numbers and so on: <b>O(n²)</b>. ${w} writes here. With 1,000 numbers it would be ${big}. The calls also go n deep.`,
        good && n > 3 ? { q: { e: `${n} papers needed ${levels} rows of merging. How many rows for ${2 * n} papers?`, c: `${n} numbers need ${levels} levels of merging. How many do ${2 * n} need?` }, opts: [...new Set(half ? [2 * levels, levels + 1, levels] : [levels + 1, 2 * n - 1, levels])].map(String), a: 1, why: half ? { e: "One more split in the middle, and you are back at piles you know. Twice the papers, only one more row.", c: "One halving brings 2n down to n. That is why the number of levels is log₂ n." } : { e: "Every row gets rid of only one paper. Twice the papers means about twice the rows, and each row is longer too.", c: "The size drops by 1 per level, so there are n - 1 of them." } } : null);
      return { out, work: w };
    },
    draw(s, { inp, code }) {
      const n = inp.nums.length, half = inp.split === "half", T = tree(0, n, 0, half), deep = Math.max(...nodes(T).map(t => t.d)), dy = deep > 5 ? 39 : deep > 3 ? 44 : 52, gap = Math.min(38, 300 / n), x0 = (n < 6 ? 150 : 157) - gap * (n - 1) / 2, Y = d => 21 + d * dy, X = p => x0 + p * gap;
      const N = [], E = [], ok = s.ph === "end", sorted = s.at.every((x, i, A) => !i || A[i - 1].v <= x.v);
      const mid = t => (X(t.a) + X(t.b - 1)) / 2, w = 31, all = nodes(T);
      for (const t of all) if (s.done[t.k]) {   // the empty outline of every pile that has been worked on
        N.push({ k: "o" + t.k, x: mid(t), y: Y(t.d), v: "", box: true, bw: t.n * w + 3, cls: t.k === s.now ? "seen" : s.open.includes(t.k) ? "wait" : "" });
        for (const c of [t.L, t.R]) if (c && s.done[c.k]) E.push({ a: "o" + t.k, b: "o" + c.k, cls: s.ph === "up" && s.now === t.k ? "on" : "" });
      }
      s.at.forEach((c, p) => {   // each paper lies in the pile of its row
        const t = all.find(t => t.d === c.d && p >= t.a && p < t.b) || T, on = t.k === s.now;
        N.push({ k: "c" + c.i, x: mid(t) + (p - t.a - (t.n - 1) / 2) * w, y: Y(c.d), v: c.v, box: true, bw: 27, tap: "c" + c.i, lbl: `Paper with ${c.v}: press for one point more`, cls: ok ? (sorted ? "ok" : "bad") : on ? "on" : s.ph === "one" && s.now && all.some(q => q.k === s.now && (q.L === t || q.R === t)) ? "on" : "" });
      });
      s.laid.forEach((v, d) => { if (v) N.push({ k: "w" + d, x: 336, y: Y(d), v: "+" + v, box: true, bw: 40, cls: ok ? "seen" : s.ph === "up" && s.now && all.find(t => t.k === s.now).d === d ? "on" : "seen" }); });
      const total = sum(s.laid.filter(Boolean));
      return [
        { t: "graph", can: code ? "Press a number to make it one bigger" : "Press a paper to give it one point more", h: Y(deep) + 24, mw: 470, cap: s.laid.some(Boolean) ? (code ? "On the right: numbers written in each row" : "On the right: papers laid down in each row") : code ? "nums, one row for each level of calls" : "The papers and their scores", alt: "The piles, split downwards and put together upwards", nodes: N, edges: E },
        { t: "vars", more: true, items: code ? [["numbers written", total], ["calls waiting", Math.max(0, s.open.length - 1)]] : [["Papers laid down:", total], ["Piles waiting:", Math.max(0, s.open.length - 1)]] },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.nums[i] = inp.nums[i] % 9 + 1; return { inp }; },
    goals: [
      { n: { e: "Sort 8 papers so that more than 30 are laid down in all rows together", c: "Make 8 numbers cost more than 30 writes" }, ok: x => x.end && x.inp.nums.length === 8 && x.result.work > 30, by: { inp: { nums: [6, 2, 8, 1, 5, 3, 7, 4], split: "one", join: "merge" } },
        hint: { e: "More rows mean more papers laid down. Which way to split makes the most rows?", c: "More levels mean more writes. Which mid makes the most levels?" }, how: { e: "It splits off one paper each time. That makes 7 rows instead of 3, and 8 + 7 + 6 + 5 + 4 + 3 + 2 = 35 papers laid down.", c: "With mid = 1 there are 7 levels instead of 3, and 8 + 7 + 6 + 5 + 4 + 3 + 2 = 35 writes." } },
      { n: { e: "Is the worst order more work? Sort 8 papers that lie from high to low, with halves and merging", c: "Start with 8 falling numbers, split in half and merge. Does it cost more?" }, ok: x => x.end && x.inp.nums.length === 8 && x.inp.split === "half" && x.inp.join === "merge" && x.inp.nums.every((v, i, A) => !i || A[i - 1] >= v) && x.inp.nums[0] > x.inp.nums[7], by: { inp: { nums: [9, 8, 7, 6, 5, 3, 2, 1], split: "half", join: "merge" } },
        hint: { e: "Type the scores from high to low. Then count the rows.", c: "Type falling numbers. Then count the levels." }, how: { e: "It sorts 9 8 7 6 5 3 2 1. There are 3 rows with 8 papers each again: 24 in all. Every row lays down each paper once, whatever the order.", c: "It sorts [9, 8, 7, 6, 5, 3, 2, 1]. Again 3 levels with 8 writes each: 24. Merge sort does the same splits for every order." } },
      { n: { e: "Find 5 papers or more that end in order although you only stack them", c: "Find 5 or more numbers for which left + right gives a sorted result" }, ok: x => x.end && x.inp.join === "stack" && x.inp.nums.length > 4 && x.result.out.every((v, i, A) => !i || A[i - 1] <= v), by: { inp: { nums: [1, 2, 4, 6, 9], split: "half", join: "stack" } },
        hint: { e: "Stacking never changes the order. So how must the papers lie at the start?", c: "left + right never changes the order. So how must nums be at the start?" }, how: { e: "It starts with 1 2 4 6 9, which is in order already, and only stacks. Stacking changes nothing, so what goes in comes out.", c: "nums is [1, 2, 4, 6, 9], sorted already. left + right returns its input, so the result is sorted too." } },
    ],
    think: ["Say in one sentence what the function gives back (\"the same numbers, in order\"). Then <b>trust it for smaller inputs</b> and only think about combining.", "First write the smallest case: the one whose answer is clear without any work.", "To find the cost, draw the tree: <b>work per row times number of rows</b>.", "Cutting in half gives few rows. Taking one thing off gives as many rows as things."],
    life: ["A knockout tournament: 64 players need only 6 rounds, because every round halves the field.", "Adding up the size of a folder: ask each folder inside it for its size, and add. Each does the same.", "Files too big for a computer's memory are sorted in pieces, and the sorted pieces are merged."],
    map: [["A pile of papers", "<code>nums</code>"], ["\"By this same rule\"", "The function calls itself"], ["One paper is in order", "The base case"], ["A pile that waits", "A call that isn't finished, kept in memory"], ["Take the lower one of the two on top", "<code>left[i] &lt;= right[j]</code>"], ["A row", "One level of the recursion tree"]],
    limit: "Friends could sort the two halves at the same time; this program does one after the other. The count leaves out the work of splitting: here Python copies the halves too, which is about as much again and doesn't change the O.",
    pre: `def moved(n, half):
    if n < 2: return 0
    m = n // 2 if half else 1
    return n + moved(m, half) + moved(n - m, half)`,
    py: ({ nums, split }) => `{"out": sort(${JSON.stringify(nums)}), "work": moved(${nums.length}, ${split === "half" ? "True" : "False"})}`,
  });
})();
// ==== dsa.sort ====
// Sorting algorithms: people line up by height. Three ways really run on the learner's own line, and the comparisons, moves and ties are counted.
(() => {
  const CM = { Ana: 150, Ben: 163, Cho: 163, Dev: 176, Eli: 169, Fay: 157, Gus: 183 }, ALL = Object.keys(CM), N = 7, TIE = ["Ben", "Cho"];
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cd = x => `<code>${x}</code>`, cm = L => "[" + L.map(p => CM[p]).join(", ") + "]";
  const WAY = { ins: { e: "One by one", c: "insertion" }, mer: { e: "Two halves", c: "merge" }, qui: { e: "Around one", c: "quick" } };
  const swap = (a, i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
  // the three algorithms, exactly as in the code. see(event, data) is called at every point worth showing; n counts
  const RUN = {
    ins(a, see, n) {
      for (let i = 1; i < a.length; i++) {
        const x = a[i], old = a.slice(); let j = i - 1;
        while (j >= 0) { n.cmp++; if (!(CM[a[j]] > CM[x])) break; a[j + 1] = a[j]; n.mov++; j--; }
        a[j + 1] = x; if (j + 1 < i) n.mov++;
        see("put", { a: a.slice(), old, x, i, to: j + 1, passed: old.slice(j + 1, i), stop: j >= 0 ? a[j] : null });
      }
      return a;
    },
    mer(a, see, n) {
      const rec = (lo, hi) => {
        if (hi - lo <= 1) return;
        const m = lo + Math.floor((hi - lo) / 2); rec(lo, m); rec(m, hi);
        const L = a.slice(lo, m), R = a.slice(m, hi), out = []; let i = 0, j = 0; const top = hi - lo === a.length;
        const line = () => [...a.slice(0, lo), ...out, ...L.slice(i), ...R.slice(j), ...a.slice(hi)];
        if (top) see("two", { a: line(), L: L.slice(), R: R.slice() });
        while (i < L.length && j < R.length) {
          n.cmp++; n.mov++; const l = L[i], r = R[j], left = CM[l] <= CM[r]; out.push(left ? (i++, l) : (j++, r));
          if (top) see("pick", { a: line(), L: L.slice(i), R: R.slice(j), out: out.slice(), l, r, x: left ? l : r, left });
        }
        const rest = [...L.slice(i), ...R.slice(j)]; n.mov += rest.length; i = L.length; j = R.length; out.push(...rest); out.forEach((p, k) => { a[lo + k] = p; });
        see(top ? "rest" : "small", { a: a.slice(), lo, hi, L, R, rest, out: out.slice() });
      };
      rec(0, a.length); return a;
    },
    qui(a, see, n) {
      const rec = (lo, hi) => {
        if (lo >= hi) { if (lo === hi) see("alone", { a: a.slice(), i: lo }); return; }
        const p = a[hi]; see("pivot", { a: a.slice(), lo, hi, p });
        let i = lo; const hits = [];
        for (let j = lo; j < hi; j++) { n.cmp++; if (CM[a[j]] <= CM[p]) { hits.push(a[j]); if (i !== j) n.mov += 2; swap(a, i, j); i++; } }
        if (i !== hi) n.mov += 2; swap(a, i, hi);
        see("part", { a: a.slice(), lo, hi, i, p, low: a.slice(lo, i), high: a.slice(i + 1, hi + 1) });
        rec(lo, i - 1); rec(i + 1, hi);
      };
      rec(0, a.length - 1); return a;
    },
  };
  const score = (line, way) => { const n = { cmp: 0, mov: 0 }, a = RUN[way](line.slice(), () => {}, n); return { ...n, kept: TIE.slice().sort((x, y) => line.indexOf(x) - line.indexOf(y)).join() === a.filter(p => TIE.includes(p)).join() }; };
  const sorted = L => L.every((p, i) => !i || CM[L[i - 1]] <= CM[p]);
  const START = ["Dev", "Cho", "Gus", "Ana", "Eli", "Fay", "Ben"], UP = ["Ana", "Fay", "Ben", "Cho", "Eli", "Dev", "Gus"], DOWN = UP.slice().reverse();

  const TELL = {
    ins(line, add, st) {
      let easy = false, tie = false, far = false;
      add(null, st({ a: line, done: [line[0]] }), `${line[0]} alone is already a line in order. Next comes ${line[1]}, who walks forward, to the left, until the one in front isn't taller.`, `The part ${cd("a[:1]")} is sorted, because it has one item. Each round inserts ${cd("a[i]")} into the sorted part to its left.`);
      return (ev, d, n) => {
        const k = d.passed.length, tied = d.stop && CM[d.stop] === CM[d.x]; let q = null;
        if (tied && !tie) { tie = true; q = { q: { e: `${d.x} is exactly as tall as ${d.stop}, who stands in the sorted part. Where does ${d.x} go?`, c: `${d.x} and ${d.stop} are both ${CM[d.x]}. Where is ${d.x} inserted?` }, opts: [{ e: `In front of ${d.stop}`, c: `Before ${d.stop}` }, { e: `Behind ${d.stop}`, c: `After ${d.stop}` }, { e: "Anywhere, it's the same", c: "It's random" }], a: 1, why: { e: `${d.x} only passes people who are <b>taller</b>. So two people of the same height keep the order they came in.`, c: `The test is a[j] > x. Equal isn't greater, so the loop stops. That makes the sort <b>stable</b>.` } }; }
        else if (!k && d.i > 1 && !easy) { easy = true; q = { q: { e: `${d.x} is next, and ${d.stop} in front is shorter. Must ${d.x} be compared with the rest of the line too?`, c: `a[j] is ${CM[d.stop]} and x is ${CM[d.x]}. How many more comparisons follow?` }, opts: [{ e: "Yes, to be sure", c: `${d.i - 1}: all the others` }, { e: "No", c: "None" }], a: 1, why: { e: `That part is already in order. If ${d.stop} is shorter, everybody further forward is too.`, c: "The part on the left is sorted, so everything before a[j] is at most a[j]. The loop stops." } }; }
        else if (k && d.stop && d.i > 2 && !far) { far = true; const last = d.old[d.i - 1], o = ["Right at the front", `Behind ${d.stop}`, `Behind ${last}, without a step`]; q = { q: { e: `${d.x} is next. The line so far is ${and(d.old.slice(0, d.i))}. Where will ${d.x} stop?`, c: `x is ${CM[d.x]}, and the sorted part is ${cm(d.old.slice(0, d.i))}. Where is x inserted?` }, opts: [{ e: o[0], c: "At index 0" }, { e: o[1], c: `After ${CM[d.stop]}` }, { e: o[2], c: `After ${CM[last]}, where it is` }], a: 1, why: { e: `${and(d.passed)} ${k > 1 ? "are" : "is"} taller, so ${d.x} walks past. ${d.stop} isn't taller.`, c: `The loop runs while a[j] > x. It stops at ${CM[d.stop]}, which isn't greater than ${CM[d.x]}.` } }; }
        add([2, 3, 4, 5, ...(k ? [6, 7] : []), 8], st({ a: d.a, now: d.x, done: d.a.slice(0, d.i + 1), pass: d.passed }), !k ? `${d.stop} in front ${tied ? "is just as tall" : "is shorter"}, so ${d.x} stays. One look was enough${tied ? "" : ", because nobody further forward is taller"}.` : d.stop ? `${d.x} walks past ${and(d.passed)}${k > 1 ? ", and each of them takes" : ", who takes"} a step back. ${d.stop} ${tied ? "is just as tall" : "isn't taller"}, so ${d.x} stops there${tied ? ". That way the two keep their order" : ""}.` : `${d.x} walks past ${k > 1 ? "everybody" : d.passed[0]}, right to the front. ${k > 1 ? `So ${k === 2 ? "both" : `all ${k}`} of them have to take a step back.` : `${d.passed[0]} takes a step back.`}`,
          !k ? `${cd("a[j] > x")} is false at once: ${CM[d.stop]} isn't greater than ${CM[d.x]}. One comparison, no moves.` : `${k} ${k === 1 ? "item is" : "items are"} greater than ${cd(CM[d.x])} and ${k === 1 ? "moves" : "move"} one place to the right. ${d.stop ? `The loop stops at ${CM[d.stop]}.` : `The loop stops because ${cd("j")} is -1.`}`, q);
      };
    },
    mer(line, add, st) {
      let ask = 0, small = 0;
      add([2, 4], st({ a: line }), "Split the line into two halves, put each half in order, then merge the two lines into one. The halves are done in the same way, down to single people.", `${cd("merge_sort")} calls itself on ${cd("a[:3]")} and ${cd("a[3:]")}. A list of one item is sorted already.`);
      return (ev, d) => {
        if (ev === "small") { small++; const P = d.a.slice(d.lo, d.hi), two = P.length === 2, same = P.join() === [...d.L, ...d.R].join();
          add([7, 8, 9, 15], st({ a: d.a, group: [d.lo, d.hi], done: P }), two ? `${small === 1 ? "First a small job: " : ""}${d.L[0]} and ${d.R[0]} ${small === 1 ? "are two lines of one person. The shorter one goes first" : same ? "are in order already, but they are still compared" : `change places, because ${d.R[0]} is shorter`}.` : `Merge ${and(d.L)} with ${and(d.R)}. Now these ${P.length} are a line in order.`, `Two sorted parts, ${cd(cm(d.L))} and ${cd(cm(d.R))}, become ${cd(cm(P))}.`); return; }
        if (ev === "two") { add([7], st({ a: d.a, two: [d.L.length, 0] }), `Now there are two lines, each in order: ${and(d.L)}, and ${and(d.R)}. From here a new line is formed, one person at a time.`, `${cd("left")} is ${cd(cm(d.L))} and ${cd("right")} is ${cd(cm(d.R))}. ${cd("out")} is empty.`); return; }
        if (ev === "pick") {
          let q = null; const same = CM[d.l] === CM[d.r];
          if (same) q = { q: { e: `${d.l} and ${d.r} are at the front, and equally tall. ${d.l} is in the left line. Who goes first?`, c: `left[i] and right[j] are both ${CM[d.l]}. Which one is appended?` }, opts: [{ e: d.r, c: "right[j]" }, { e: d.l, c: "left[i]" }, { e: "Whoever is quicker", c: "Neither, they are skipped" }], a: 1, why: { e: `The left line stood in front at the beginning. Taking the left one first keeps the order in which ${d.l} and ${d.r} came.`, c: "The test is <=, so the left one wins a tie. With < instead, the sort would no longer be stable." } };
          else if (!ask) { ask = 1; const o = d.out.length ? [] : [d.l, d.r]; if (o.length) q = { q: { e: "Who can be the first in the new line? How many people do you have to compare?", c: "How many items can be the smallest of all?" }, opts: [{ e: "All 7", c: "7: any of them" }, { e: `Only ${d.l} and ${d.r}`, c: "2: left[0] and right[0]" }, { e: "The whole left line", c: `${d.L.length + (d.left ? 1 : 0)}: all of left` }], a: 1, why: { e: "Both lines are in order, so nobody behind those two can be shorter.", c: "Both parts are sorted. Their smallest items are at the front." } }; }
          add(d.left ? [8, 9, 10, 11] : [8, 9, 13, 14], st({ a: d.a, now: d.x, done: d.out, two: [d.L.length, d.out.length] }), same ? `${d.l} and ${d.r} are equally tall. ${d.l} comes from the left line and goes first, so they keep their order.` : `${d.l} or ${d.r}? ${d.x} is shorter and goes into the new line. ${(d.left ? d.L : d.R).length ? `${d.left ? d.r : d.l} stays at the front of the other line and waits.` : "That line is now empty."}`,
            same ? `${CM[d.l]} &lt;= ${CM[d.r]} is true, so ${cd("left[i]")} goes first. The <code>=</code> is what keeps ties in order.` : `${CM[d.l]} &lt;= ${CM[d.r]} is ${d.left ? "true" : "false"}, so ${cd(d.left ? "left[i]" : "right[j]")} is appended.`, q); return;
        }
        add([15], st({ a: d.a, done: d.a, now: null }), `One line is empty, so ${and(d.rest)} can join at the end. Nobody has to be compared any more.`, `One part is used up. The rest, ${cd(cm(d.rest))}, is sorted already and is added as it is.`);
      };
    },
    qui(line, add, st) {
      let empty = 0, round = 0; const fix = [], N0 = line[N - 1];
      add(null, st({ a: line }), "Pick one person. Everybody taller goes to the right of them, all others to the left. Then do the same on both sides.", `This version takes the last item as the <b>pivot</b>, and works in place: it only swaps items inside ${cd("a")}.`);
      return (ev, d) => {
        if (ev === "alone") { fix.push(d.a[d.i]); return; }
        if (ev === "pivot") { round++; const o = d.a.slice(d.lo, d.hi);
          add([2, 4, 5], st({ a: d.a, fix: fix.slice(), now: d.p, group: [d.lo, d.hi + 1] }), round === 1 ? `${d.p}, the last one, is picked. Everybody else is compared with ${d.p}, and only with ${d.p}.` : `Next group: ${and(d.a.slice(d.lo, d.hi + 1))}. Again the last one is picked, ${d.p}.`, `${cd("pivot")} is ${CM[d.p]}. The loop will compare it with ${o.length === 1 ? "one item" : `the ${o.length} others in this part`}.`,
            round === 2 ? { q: { e: `${N0} was picked in the first round and has just got a place. Will ${N0} have to move again?`, c: `The first pivot, ${CM[N0]}, is at its index. Can a later call move it?` }, opts: [{ e: "Yes, when the others are sorted", c: "Yes, in the recursive calls" }, { e: "No, that place is final", c: "No, never again" }], a: 1, why: { e: "Nobody taller stands in front, and everybody behind is taller. However the others change places on their side, this place stays right.", c: "The calls get lo to i - 1 and i + 1 to hi. Index i is in neither." } } : null); return; }
        fix.push(d.p); const lop = !d.low.length || !d.high.length; if (lop && d.hi - d.lo > 1) empty++;
        add([6, 7, ...(d.low.length ? [8, 9] : []), 10], st({ a: d.a, fix: fix.slice(), now: d.p, group: [d.lo, d.hi + 1] }), d.hi - d.lo === 1 ? `${d.low.length ? `${d.low[0]} isn't taller and stands in front of` : `${d.high[0]} is taller and goes behind`} ${d.p}. Both are in place.` : lop ? `${d.low.length ? "Nobody" : "Everyone"} else here is taller than ${d.p}. ${empty > 1 ? "Again there is only one group, one person smaller." : "<b>So there is only one group again</b>, with just one person less."}` : `${and(d.low)} ${d.low.length > 1 ? "aren't" : "isn't"} taller and ${d.low.length > 1 ? "stand" : "stands"} on the left, ${and(d.high)} on the right. ${d.p} is now in the right place for good.`,
          d.hi - d.lo === 1 ? `${CM[d.a[d.lo]]}, ${CM[d.a[d.hi]]}: a part of two is done after one comparison.` : lop ? empty > 1 ? `Again one side is empty. The next call gets ${Math.max(d.low.length, d.high.length)} items, only one less than this one.` : `One side is empty. The other has ${Math.max(d.low.length, d.high.length)} items, so the problem got smaller by one only. If that keeps happening, quicksort becomes O(n²).` : `${cd("pivot")} is at its final index. Left of it: ${cd(cm(d.low))}, right of it: ${cd(cm(d.high))}.`);
      };
    },
  };
  PLAY({
    id: "dsa.sort",
    name: { e: "How can a line put itself in order of height?", c: "Insertion, merge and quicksort, counted" },
    aim: { e: "Count how much work it takes to put a line in order, and see what that depends on.", c: "Compare insertion, merge and quicksort by comparisons, moves and stability." },
    link: { e: "Each way is a sorting algorithm: \"One by one\" is insertion sort, \"Two halves\" is merge sort, \"Around one\" is quicksort. A look is one comparison, and looks are what you count.", c: "Insertion sort: O(n²), but O(n) if nearly sorted. Merge sort: always O(n log n), needs memory. Quicksort: O(n log n) on average. Only the first two are stable." },
    story: { e: "Seven people line up for a photo, shortest on the left. One <b>look</b> compares two people. Ben and Cho are equally tall.", c: "Each item of <code>a</code> is a person, compared by height only. Two items are equal, so you also see if the sort is stable." },
    task: ({ way }) => ({ e: { ins: "Find out where each person ends up, and how many looks it takes.", mer: "Find out who goes into the new line next, and how many looks it takes.", qui: "Find out who stands left and right of the one who is picked." }[way], c: { ins: "Say how far the next item moves.", mer: "Say which item is appended next.", qui: "Say where the pivot will end up." }[way] }),
    press: { e: "Press a person to swap them with the one on their right. The last person goes to the front.", c: "Press an item to swap it with the next one. The last one goes to the front." },
    watch: { e: "The number of looks, and what happens to Ben and Cho, who are equally tall.", c: "The number of comparisons, and whether the two equal items keep their order." },
    got: ({ way }) => way === "mer" ? { e: "The line is split in half again and again. Then the halves are merged, always taking the shorter of the two front people. The work is about the same whatever the line looked like.", c: "Merge sort splits, sorts the halves and merges them: O(n log n) on every input, with O(n) extra space. Taking from <code>left</code> on a tie keeps it stable." }
      : way === "qui" ? { e: "One person is picked. The shorter ones go to the left, the taller ones to the right, and both sides do the same again. A bad pick puts nearly everyone on one side.", c: "Quicksort partitions around <code>pivot</code> and recurses on both sides: O(n log n) on average, O(n²) when the pivot is always the largest or smallest. It is not stable." }
      : { e: "Each person walks left past everyone taller. That takes few looks when the line is nearly in order, and very many when it is backwards. Equally tall people keep their order.", c: "Insertion sort shifts each item left past the larger ones: O(n) on nearly sorted input, O(n²) on reversed input. It is stable: equal items keep their order." },
    quiz: { q: { e: "The line is already almost in order. Which way needs the fewest looks?", c: "The input is almost sorted. Which algorithm needs the fewest comparisons?" },
      opts: [{ e: "Walk each person left to their place", c: "Insertion sort" }, { e: "Split in half and merge", c: "Merge sort" }, { e: "Pick one and split around them", c: "Quicksort with the last item as pivot" }], a: 0,
      why: { e: "Nearly everyone already stands in the right place, so each person needs about one look. The other ways do their full work anyway.", c: "Insertion sort is O(n) on nearly sorted input. Merge sort stays at n log n, and this quicksort comes close to its O(n²) worst case." } },
    start: { way: "ins", line: START },
    inputs: [{ k: "way", n: { e: "The way", c: "Algorithm" }, t: "pick", opts: Object.entries(WAY) }],
    turn: { inp: { way: "ins", line: ["Eli", "Ben", "Fay", "Gus", "Cho", "Ana", "Dev"] }, e: "The same people in another order. Where does each one stop, and who has to take a step back?", c: "The same items in another order. How far does each one move, and where does the loop stop?" },
    tries: [
      { n: { e: "Already in order", c: "Sorted input" }, inp: { way: "ins", line: UP } },
      { n: { e: "Tallest first", c: "Reversed input" }, inp: { way: "ins", line: DOWN } },
      { n: { e: "Merge two halves", c: "Merge sort" }, inp: { way: "mer", line: START } },
    ],
    random(r) { const L = ALL.map(p => [r(), p]).sort((x, y) => x[0] - y[0]).map(x => x[1]); return { way: ["ins", "mer", "qui"][Math.floor(r() * 3)], line: L }; },
    hint: { e: "Press a person to swap them with the one to their right. The last person goes to the front.", c: "Press an item to swap it with the next one. The last one goes to the front." },
    code: ({ way }) => ({
      ins: R`def insertion_sort(a):
    for i in range(1, len(a)):
        x = a[i]
        j = i - 1
        while j >= 0 and a[j] > x:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = x
    return a`,
      mer: R`def merge_sort(a):
    if len(a) <= 1:
        return a
    m = len(a) // 2
    left = merge_sort(a[:m])
    right = merge_sort(a[m:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:   # <= keeps ties in order
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]`,
      qui: R`def quick_sort(a, lo, hi):
    if lo >= hi:
        return a
    pivot = a[hi]
    i = lo
    for j in range(lo, hi):
        if a[j] <= pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    quick_sort(a, lo, i - 1)
    quick_sort(a, i + 1, hi)
    return a`,
    }[way]),
    run({ way, line }, add) {
      const n = { cmp: 0, mov: 0 }, st = o => ({ now: null, done: [], pass: [], fix: [], group: null, two: null, end: false, ...o, cmp: n.cmp, mov: n.mov });
      const see = TELL[way](line, add, st), a = RUN[way](line.slice(), see, n), me = score(line, way), all = Object.fromEntries(Object.keys(WAY).map(w => [w, score(line, w)]));
      const up = sorted(line), down = sorted(line.slice().reverse());
      const e = { ins: up ? "Everyone was in the right place, so everyone needed just one look. For a line that is nearly in order, nothing is quicker." : down ? "The worst line for this way: everybody had to be compared with everybody." : "The further people stand from their place, the more work this way has.", mer: "This way does about the same work for every line, good or bad. But it needs room for a second line.", qui: n.cmp === 21 ? `The one who was picked was always the shortest or the tallest left. So everybody was compared with everybody${up ? ", although the line was in order from the start" : ""}.` : "The better the one who is picked splits the group in the middle, the less work is left." }[way];
      const c = { ins: `O(n²) in general, O(n) when the input is nearly sorted. In place and stable.`, mer: `Always O(n log n) and stable, but it needs O(n) extra memory for ${cd("out")}.`, qui: `O(n log n) on average, O(n²) with bad pivots${n.cmp === 21 ? " like here" : ""}. In place, but not stable. A random pivot makes the bad case very unlikely.` }[way];
      const q = way === "ins" ? (up || down ? null : { q: { e: "What if the same people had stood in the line from tallest to shortest?", c: "The same 7 items, but reversed. What changes?" }, opts: [{ e: "Nothing, it's the same people", c: "Nothing, n is the same" }, { e: "It's quicker, there is a pattern", c: "Fewer comparisons" }, { e: "It takes longer", c: "More comparisons and moves" }], a: 2, why: { e: "Then everyone has to walk past everyone who is already there.", c: "Each x passes all items before it: 1 + 2 + … + 6 moves to the right. (Only the tie saves one.)" } })
        : way === "mer" ? (up ? null : { q: { e: "If everyone had stood in order at the start, how many moves would this way have taken?", c: "How many items does merge sort write if the input is sorted already?" }, opts: [{ e: "None", c: "0" }, { e: "About half as many", c: "About half" }, { e: `Just as many: ${n.mov}`, c: `Just as many: ${n.mov}` }], a: 2, why: { e: "This way never checks if a line is in order. It splits and merges in any case.", c: "It always splits down to one item and appends every item on every level." } })
        : { q: { e: "When does this way take the longest?", c: "Which pivots are the worst?" }, opts: [{ e: "When the shortest or tallest is always picked", c: "Always the smallest or largest" }, { e: "When someone in the middle is picked", c: "Always the middle value" }, { e: "It always takes equally long", c: "It makes no difference" }], a: 0, why: { e: "Then one side stays empty, and each round removes only one person from the group.", c: "Then one part is empty and the other has n - 1 items: n levels instead of about log₂ n." } };
      add({ ins: 9, mer: null, qui: null }[way], Object.assign(st({ a, done: a }), { end: true, all }), `Done, with ${n.cmp} looks. ${e} ${way === "qui" ? `Ben and Cho ${me.kept ? "kept their order this time, but this way doesn't promise that" : "changed their order, because people swap places without looking who came first"}.` : ""}`.replace("  ", " "), `${n.cmp} comparisons. ${c}`, q);
      return { line: a, cmp: n.cmp };
    },
    draw(s, { inp, code }) {
      const floor = 122, gap = 49, mark = p => s.end ? "ok" : p === s.now ? "on" : s.pass.includes(p) ? "wait" : inp.way === "qui" ? (s.fix.includes(p) ? "ok" : "") : s.done.includes(p) ? "seen" : "";
      const X = i => { let x = 180 + (i - 3) * gap; if (s.two && !s.end) { const [L, out] = s.two; x += i < out ? -7 : i < out + L ? 0 : 7; } else if (s.group) x += i < s.group[0] ? -6 : i >= s.group[1] ? 6 : 0; return x; };
      const nodes = ALL.map(p => { const i = s.a.indexOf(p), tall = 40 + (CM[p] - 150) * .85, x = X(i), cls = s.group && !s.end && (i < s.group[0] || i >= s.group[1]) && !mark(p) ? "" : mark(p), tap = "p" + p, lbl = i < N - 1 ? `Swap ${p} with ${s.a[i + 1]}` : `Send ${p} to the front`; return [
        { k: "h" + p, x, y: floor - tall - 13, r: 14.6, v: "", cls: cls === "ok" ? "seen" : cls, tap, lbl },
        { k: "l" + p, x, y: floor - 17, v: "", box: true, bw: 24, cls: cls === "ok" ? "seen" : cls, sub: CM[p], tap, lbl },
        { k: "b" + p, x, y: floor - tall + 17, v: p, box: true, bw: 36, cls: cls === "ok" ? "seen" : cls, tap, lbl }]; }).flat();
      const cap = s.end ? (code ? "Sorted" : "In order, shortest on the left") : s.two ? (code ? "out, then left, then right" : "The new line, then the two old lines") : code ? "a" : "The line: front on the left, height in cm";
      return [
        { t: "graph", k: "g", can: code ? "Press an item to swap it with the next one" : "Press a person to swap with the next one", h: 140, mw: 500, cap, alt: "Seven people in a line: " + s.a.map(p => `${p} ${CM[p]}`).join(", "), nodes },
        s.end ? { t: "table", k: "t", more: true, cap: code ? "The same input, all three" : "The same line. Tie: do Ben and Cho keep their order?", cols: code ? ["sort", "compares", "moves", "tie"] : ["Way", "Looks", "Moves", "Tie"], rows: Object.entries(WAY).map(([w, v]) => ({ k: w, cls: w === inp.way ? "seen" : "", cells: [code ? v.c : v.e, s.all[w].cmp, s.all[w].mov, s.all[w].kept ? "kept" : "lost"] })) }
          : { t: "vars", k: "v", more: true, items: code ? [["comparisons", s.cmp], ["moves", s.mov]] : [["Looks:", s.cmp], ["Moves:", s.mov]] },
      ];
    },
    tap(k, s, inp) { const L = inp.line, i = L.indexOf(k.slice(1)); if (i < N - 1) swap(L, i, i + 1); else L.unshift(L.pop()); return { inp }; },
    goals: [
      { n: { e: "\"One by one\" with fewer looks than \"Two halves\", on a line that isn't in order yet", c: "Insertion sort beats merge sort on comparisons, on an unsorted input" }, ok: x => x.end && x.inp.way === "ins" && !sorted(x.inp.line) && x.s.all.ins.cmp < x.s.all.mer.cmp, by: { inp: { way: "ins", line: ["Ana", "Fay", "Ben", "Cho", "Eli", "Gus", "Dev"] } },
        hint: { e: "What kind of line needs only about one look for each person?", c: "What kind of input needs only about one comparison for each item?" }, how: { e: "In this line only Gus and Dev stand the wrong way round. So \"One by one\" needs 7 looks, about one for each person. \"Two halves\" needs 9.", c: "Only the last two items are the wrong way round, so insertion sort needs 7 comparisons. Merge sort splits and merges anyway and needs 9." } },
      { n: { e: "Make \"Around one\" as slow as possible: 21 looks", c: "Make quicksort need 21 comparisons, its worst case" }, ok: x => x.end && x.inp.way === "qui" && x.result.cmp === 21, by: { inp: { way: "qui", line: UP } },
        hint: { e: "When is the last one in the group always the tallest of all?", c: "When is the last item always the largest one left?" }, how: { e: "It takes a line that is in order already. The last one is always the tallest left, so each round is rid of only one person: 6 + 5 + 4 + 3 + 2 + 1 = 21 looks.", c: "The input is sorted already. The pivot is always the largest item left, so each call removes only one: 6 + 5 + 4 + 3 + 2 + 1 = 21." } },
      { n: { e: "Find a line where Ben and Cho swap, although they are equally tall", c: "Find an input that shows that quicksort isn't stable" }, ok: x => x.end && x.inp.way === "qui" && !x.s.all.qui.kept, by: { inp: { way: "qui", line: ["Ben", "Cho", "Dev", "Gus", "Eli", "Fay", "Ana"] } },
        hint: { e: "Which way lets people swap places across the whole line?", c: "Which algorithm swaps items over a long distance?" }, how: { e: "It uses \"Around one\" with Ana last. Ana is picked and swaps places with Ben at the front. So Ben lands at the end, behind Cho, and nobody notices.", c: "Quicksort with 150 as the first pivot. It swaps with Ben at index 0, so Ben lands at the end, behind Cho. Nothing puts them back." } },
    ],
    think: ["Ask first: <b>is it nearly in order already?</b> Then simple insertion is hard to beat.", "Splitting in half and merging is never lucky and never unlucky: about n log n, whatever the input.", "Sorting by two things: sort by the less important one first, then by the other with a stable sort.", "In Python, call <code>sorted</code>. Know the classics to explain what it costs and why."],
    life: ["Sorting playing cards in your hand: one new card at a time, into its place.", "Two lines of people joining at a gate: only the two at the front matter.", "Click on \"Price\" and then on \"Rating\" in a table: with a stable sort, equal ratings stay in price order."],
    map: [["A person", "An item of <code>a</code>, compared by height"], ["One by one", "<code>insertion_sort</code>"], ["Two halves", "<code>merge_sort</code>"], ["Around one", "<code>quick_sort</code>"], ["The one who is picked", "<code>pivot</code>"], ["Ben and Cho keep their order", "The sort is stable"]],
    limit: "With seven people all three are quick. The difference shows with many: for 1,000 items in random order, insertion sort needs about 250,000 comparisons and merge sort about 9,000. People can also see at a glance who is tallest; a program can only compare two at a time.",
    pre: `class P:
    count = 0
    def __init__(self, name, cm): self.name, self.cm = name, cm
    def __lt__(self, o): P.count += 1; return self.cm < o.cm
    def __gt__(self, o): P.count += 1; return self.cm > o.cm
    def __le__(self, o): P.count += 1; return self.cm <= o.cm
def line(*names):
    P.count = 0
    return [P(n, ${JSON.stringify(CM)}[n]) for n in names]
def show(a): return {"line": [p.name for p in a], "cmp": P.count}`,
    py: ({ way, line }) => `show(${{ ins: "insertion_sort", mer: "merge_sort", qui: "quick_sort" }[way]}(line(${line.map(p => `"${p}"`).join(", ")})${way === "qui" ? ", 0, 6" : ""}))`,
  });
})();
