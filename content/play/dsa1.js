// ==== dsa.bsearch ====
// Binary search: the first bus you can still catch, in a timetable that is already in order.
PLAY({
  id: "dsa.bsearch",
  name: { e: "Which bus can you still catch?", c: "Binary search: the first value ≥ target" },
  aim: { e: "Find out how each look at the middle halves what is left, if the list is in order.", c: "Find the first value ≥ target in a sorted list in O(log n) checks." },
  link: { e: "The timetable is sorted. Each look at the middle bus throws away half of it: that's binary search. \"Can I still catch it?\" changes only once, from no to yes.", c: "The test a[mid] >= target is false up to some index and true from there on. So one test rules out half of the range, and lo and hi meet at the first true." },
  story: { e: "You reach the bus stop some time after 8 and want the next bus. The timetable starts with the earliest one.", c: "In a sorted list, <code>lo</code> and <code>hi</code> mark the part that can still hold the answer. <code>mid</code> is the value being checked." },
  task: { e: "Find the first bus you can still catch, with as few looks as possible.", c: "Say after each check if lo or hi moves, and where to." },
  press: { e: "Press a bus to arrive at exactly that time.", c: "Press a value to make it the target." },
  watch: { e: "How many buses are still possible after each look. It should halve every time.", c: "The range from <code>lo</code> to <code>hi</code>. It halves on every pass of the loop." },
  got: { e: "One look at the middle bus rules out half of the timetable, because the times are in order. Ten buses took 4 looks. A thousand would take about 10.", c: "Each pass compares <code>a[mid]</code> with <code>target</code> and moves <code>lo</code> or <code>hi</code>, so the range halves: O(log n). 10 values took 4 checks, and 1,000 take about 10." },
  quiz: { q: { e: "The timetable grows from 10 buses to 20. How many more looks do you need at most?", c: "The list grows from 10 values to 20. How many more passes of the loop at most?" }, opts: ["One more", "Twice as many", "Ten more"], a: 0,
    why: { e: "Twice as many buses means one more halving. That is why this stays fast on very long lists.", c: "Doubling n adds one halving. The cost grows with log n, not with n." } },
  start: { a: [4, 9, 13, 18, 24, 31, 37, 42, 48, 55], t: 33 },
  inputs: [
    { k: "t", n: { e: "I arrive at", c: "target" }, t: "range", min: 0, max: 59, fmt: (v, code) => code ? v : "8:" + String(v).padStart(2, "0") },
    { k: "a", n: { e: "Minutes past 8", c: "a" }, t: "list", max: 60 },
  ],
  fix(n) { n.a = n.a.slice().sort((x, y) => x - y); return n; },
  check: n => !n.a.length ? "Give at least one bus." : n.a.length > 14 ? "At most 14 buses, so that the picture stays readable." : n.a.some(x => !Number.isInteger(x) || x < 0 || x > 59) ? "Use whole minutes from 0 to 59, with commas between them." : "",
  turn: { inp: { a: [6, 14, 21, 25, 33, 40, 47, 54], t: 16 }, e: "Another timetable with 8 buses, and you arrive at 8:16. Which buses can you forget after each look?", c: "Another list with 8 values, and the target is 16. Does lo or hi move after each check?" },
  tries: [
    { n: "The very first one", inp: { a: [4, 9, 13, 18, 24, 31, 37, 42, 48, 55], t: 1 } },
    { n: { e: "Too late for all", c: "No such value" }, inp: { a: [4, 9, 13, 18, 24, 31, 37, 42, 48, 55], t: 58 } },
    { n: { e: "Several at 8:20", c: "Duplicates" }, inp: { a: [5, 12, 20, 20, 20, 20, 33, 47], t: 20 } },
  ],
  random(r) { const s = new Set(), n = 5 + Math.floor(r() * 8); while (s.size < n) s.add(Math.floor(r() * 60)); return { a: [...s].sort((x, y) => x - y), t: Math.floor(r() * 60) }; },
  hint: { e: "Press a bus to arrive at exactly that time.", c: "Press a value to make it the target." },
  code: R`def first_at_least(a, target):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
  run({ a, t }, add) {
    const T = m => "8:" + String(m).padStart(2, "0");
    let lo = 0, hi = a.length, n = 0; const s = mid => ({ lo, hi, mid, n, done: false });
    add(2, s(null), `You arrive at ${T(t)}. ${a.length > 1 ? a.length + " buses are on the list, and any of them could be the one." : "Only one bus is on the list. Can you catch it?"}`, `The answer is somewhere from <code>lo = 0</code> to <code>hi = ${a.length}</code>. <code>hi</code> starts one past the end, because "nothing is big enough" is also an answer.`);
    while (lo < hi) {
      const mid = (lo + hi) >> 1; n++;
      add([3, 4], s(mid), `Look only at the middle of what's left: the ${T(a[mid])} bus.${n === 1 && a.length > 1 ? " Whatever you see there, about half of the buses are out." : ""}`, `<code>mid = (${lo} + ${hi}) // 2 = ${mid}</code>, so look at <code>a[${mid}] = ${a[mid]}</code>.`,
        n === 1 && a.length > 1 ? { q: { e: "Which bus do you check first?", c: "Which index is checked first?" }, opts: [{ e: "The first one", c: "0" }, { e: "The one in the middle", c: String(mid) }, { e: "The last one", c: String(a.length - 1) }].filter((o, k, L) => L.findIndex(x => x.c === o.c) === k), get a() { return this.opts.findIndex(o => o.c === String(mid)); }, why: { e: "The middle one removes half of the list, whatever the answer turns out to be.", c: "Checking the middle halves the range either way." } } : null);
      const yes = a[mid] >= t, L = lo, H = hi;
      if (yes) hi = mid; else lo = mid + 1;
      add(yes ? [5, 6] : [5, 8], s(null),
        yes ? `${T(a[mid])} is not too early, so you can catch it. Every later bus is a longer wait, so forget those. ${lo < hi ? "But an earlier one might work too." : ""}` : `${T(a[mid])} has already left, and so has everything before it. Forget them all.`,
        yes ? `<code>${a[mid]} >= ${t}</code> is true, so the answer is at ${mid} or before it: <code>hi = ${mid}</code>.` : `<code>${a[mid]} >= ${t}</code> is false, so the answer is after ${mid}: <code>lo = ${mid + 1}</code>.`,
        n <= 3 ? { q: { e: `The bus at ${T(a[mid])}, and you arrive at ${T(t)}. Which part can you forget?`, c: `a[${mid}] = ${a[mid]} and target = ${t}. What changes?` }, opts: [{ e: "This bus and all earlier ones", c: `lo = ${mid + 1}` }, { e: "All later ones", c: `hi = ${mid}` }], a: yes ? 1 : 0, why: yes ? { e: "You can catch this one, so a later one can't be the first you catch.", c: "The condition holds at mid, so the first place where it holds is mid or earlier." } : { e: "If this one has left, the earlier ones left too.", c: "The condition fails at mid, so it also fails everywhere before mid." } } : null);
    }
    const f = lo < a.length;
    add([3, 9], Object.assign(s(null), { done: true }), f ? `One is left: <b>your bus is the ${T(a[lo])}</b>. You checked ${n} ${n === 1 ? "time" : "times"}; reading from the top would have taken ${lo + 1}.` : `Nothing is left: the last bus has gone. It took ${n} ${n === 1 ? "check" : "checks"} to be sure${a.length > 1 ? ", instead of reading all " + a.length : ""}.`,
      f ? `<code>lo == hi</code>, so the loop ends and returns <b>${lo}</b>, where the value is ${a[lo]}. ${n} ${n === 1 ? "check" : "checks"} for ${a.length} values: O(log n).` : `<code>lo == hi == ${lo}</code>, the length of the list: no value is ≥ ${t}. O(log n) checks: ${n}.`);
    return lo;
  },
  draw(s, { inp: { a, t }, code }) {
    const T = m => "8:" + String(m).padStart(2, "0");
    return [
      { t: "cells", can: code ? "Press a value to search for it" : "Press a bus to arrive at its time", cap: code ? `a, target = ${t}` : `Timetable. You arrive at ${T(t)}`, idx: code, items: a.map((v, i) => ({ v: code ? v : T(v), pic: !code && (s.done ? i === s.lo : i === s.mid) ? "bus" : undefined, tap: "v" + v, lbl: code ? "Set target to " + v : "Arrive at " + T(v), cls: s.done ? (i === s.lo ? "ok" : "dim") : i === s.mid ? "on" : i < s.lo || (i >= s.hi && !(i === s.hi)) ? "dim" : i === s.hi ? "seen" : "" })),
        ptr: code ? { lo: s.lo, hi: s.hi, mid: s.mid } : { look: s.mid, fits: !s.done && s.hi < a.length ? s.hi : null, yours: s.done && s.lo < a.length ? s.lo : null } },
      { t: "vars", more: true, items: code ? [["target", t], ["lo", s.lo], ["hi", s.hi], ["mid", s.mid === null ? "–" : s.mid], ["checks", s.n]] : [["You arrive", T(t)], ["Still possible", s.done ? (s.lo < a.length ? 1 : 0) : s.hi - s.lo + (s.hi < a.length ? 1 : 0)], ["Checked", s.n]] },
    ];
  },
  tap(k, s, inp) { if (k[0] === "v") { inp.t = +k.slice(1); return { inp }; } },
  goals: [
    { n: { e: "Arrive too late for every bus", c: "Make it return len(a)" }, ok: x => x.end && x.result === x.inp.a.length, by: { inp: { a: [4, 9, 13, 18, 24, 31, 37, 42, 48, 55], t: 57 } },
      hint: { e: "What time does the last bus leave?", c: "Which value is the largest?" }, how: { e: "It arrives at 8:57, 2 minutes after the last bus. Every bus it looks at has left already, so at the end no bus remains.", c: "It sets the target to 57, and the largest value is 55. Every check is false, so lo moves up until it is len(a) = 10." } },
    { n: { e: "Catch a bus that leaves the very minute you arrive", c: "Find a value that is equal to the target" }, ok: x => x.end && x.inp.a[x.result] === x.inp.t, by: { inp: { a: [4, 9, 13, 18, 24, 31, 37, 42, 48, 55], t: 24 } },
      hint: { e: "Press one of the buses.", c: "Press one of the values." }, how: { e: "It arrives at 8:24, and a bus leaves at 8:24. That bus isn't too early, so the search never throws it away.", c: "It sets the target to 24, which is in the list. The test is >=, so an equal value passes too and hi moves onto it." } },
    { n: { e: "Find your bus among 12 or more, in 4 checks at most", c: "Search 12 or more values in 4 checks at most" }, ok: x => x.end && x.inp.a.length >= 12 && x.s.n <= 4, by: { inp: { a: [2, 6, 11, 15, 20, 24, 29, 33, 38, 44, 50, 57], t: 30 } },
      hint: { e: "Add times to \"Minutes past 8\". How often can you halve 12 until one is left?", c: "Add values to a. How often can you halve 12 until one is left?" }, how: { e: "It puts 12 buses on the list and arrives at 8:30. Each look halves what is left, 12, 6, 3, 1, so 4 looks are always enough.", c: "It uses 12 values and the target 30. Each check halves the range, so 12 values never need more than 4 checks." } },
  ],
  think: ["Ask: <b>is it in order?</b> Or: once the answer turns to yes, does it stay yes? Then one look in the middle can rule out half.", "Don't ask \"where is it?\". Ask \"which half can I forget?\".", "Doubling the list costs only one more look: 1,000 items take about 10, a million about 20."],
  life: ["Finding a word in a paper dictionary, or a name in a phone's contact list.", "Finding when a photo of a parked car first shows a dent: check the middle of the recording, not every minute.", "<code>git bisect</code> finds the change that broke a program in the same way."],
  map: [["The timetable, in order", "The sorted list <code>a</code>"], ["The time you arrive", "<code>target</code>"], ["The bus you look at", "<code>mid</code>"], ["Buses that can still be yours", "From <code>lo</code> to <code>hi</code>"], ["\"That one has left\"", "<code>a[mid] >= target</code> is false"]],
  limit: "People glance at a short timetable and just see the bus. A program can only compare one value at a time, which is why the halving matters.",
  py: ({ a, t }) => `first_at_least(${JSON.stringify(a)}, ${t})`,
});
// ==== dsa.dijkstra ====
// Dijkstra: the quickest drive across a small town, planned with a pile of paper slips (the heap).
(() => {
  const POS = { Home: [32, 116], Park: [110, 26], Mill: [110, 206], Bank: [184, 116], Lake: [250, 26], Farm: [250, 206], Beach: [330, 116] };
  const PIC = { Home: "house", Park: "tree", Mill: "factory", Bank: "bank", Lake: "lake", Farm: "barn", Beach: "island" };
  const TOWN = { "Home-Park": 1, "Home-Mill": 2, "Home-Bank": 8, "Park-Bank": 5, "Park-Lake": 12, "Mill-Bank": 3, "Mill-Farm": 8, "Bank-Lake": 3, "Bank-Farm": 1, "Bank-Beach": 12, "Lake-Beach": 2, "Farm-Beach": 5 };
  const ALL = Object.keys(TOWN), NAMES = Object.keys(POS), CYCLE = [1, 2, 3, 5, 8, 12, 0];   // 0: the road is shut
  const town = change => Object.assign({}, TOWN, change), ends = e => e.split("-"), BACK = town({ "Home-Park": 5, "Home-Bank": 3, "Mill-Bank": 8, "Park-Bank": -4 });
  // where the roads from a place lead: [place, minutes, road], in ABC order. A road that gives back time only goes one way
  const near = (roads, n) => ALL.filter(e => roads[e] && ends(e).includes(n) && (roads[e] > 0 || ends(e)[0] === n)).map(e => [ends(e)[0] === n ? ends(e)[1] : ends(e)[0], roads[e], e]).sort((a, b) => a[0] < b[0] ? -1 : 1);
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const pl = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, sum = (d, w) => w < 0 ? `${d} − ${-w}` : `${d} + ${w}`, m = v => String(v).replace("-", "−");
  // the slow and careful way: go over every road again and again until nothing improves. null: circles that save time for ever
  function truth(roads, start) {
    const d = { [start]: 0 }, by = {};
    for (let k = 0; k <= NAMES.length; k++) { let better = false; for (const a of NAMES) if (a in d) for (const [b, w] of near(roads, a)) if (!(b in d) || d[a] + w < d[b]) { d[b] = d[a] + w; by[b] = a; better = true; } if (!better) return { d, by }; }
    return null;
  }
  const sane = roads => NAMES.every(n => truth(roads, n));
  const back = (by, start, goal) => { const r = [goal]; while (r[r.length - 1] !== start) r.push(by[r[r.length - 1]]); return r.reverse(); };
  // the best time among the ways with the fewest roads
  function fewest(roads, start, goal) {
    let ring = { [start]: 0 }, n = 0; const seen = new Set([start]);
    while (!(goal in ring)) { const next = {}; n++; for (const [a, d] of Object.entries(ring)) for (const [b, w] of near(roads, a)) if (!seen.has(b) && !(d + w >= next[b])) next[b] = d + w; Object.keys(next).forEach(x => seen.add(x)); ring = next; }
    return { n, time: ring[goal] };
  }
  const key = (a, b) => ALL.includes(a + "-" + b) ? a + "-" + b : b + "-" + a, way = r => r.join(" → "), legs = r => r.slice(1).map((x, k) => key(r[k], x));

  PLAY({
    id: "dsa.dijkstra",
    name: { e: "The quickest drive across town", c: "Dijkstra's algorithm with a heap" },
    aim: { e: "See why the smallest time in the pile is always final, and how that finds the quickest way.", c: "See why a popped distance is final, and what heap, dist and came_from are for." },
    link: { e: "Places are the nodes, roads the edges, minutes their weights. The pile of slips is the heap: it gives the nearest open place next. Only then is a place's time final.", c: "Always go on from the closest node that isn't finished. Its distance is final when it leaves the heap, as long as no edge weight is negative." },
    story: { e: "Sam plans the quickest drive. The number on a road is its minutes. A slip says how long it takes to reach a place.", c: "Places are nodes, minutes are edge weights. The slips are a <b>heap</b> of <code>(time, place)</code>, smallest time first." },
    task: { e: "Work out which slip comes next, and which times get better.", c: "Say which entry leaves the heap next, and which distances get smaller." },
    press: ({ set }) => ({ e: `Press a road to change its minutes or to shut it. Press a place to ${set === "start" ? "start" : "drive"} there.`, c: `Press an edge to change its weight or to remove it. Press a node to make it the ${set}.` }),
    watch: { e: "The times under the places. Which ones can still get better, and when is a time final?", c: "The <code>dist</code> under each node. When can it still get smaller, and when is it final?" },
    got: ({ start, goal, roads }) => ALL.some(e => roads[e] < 0) ? { e: "The smallest slip can only be trusted because real roads never give back time. With one road that does, a way that looks too long can still win, and Sam may stop too early.", c: "You can trust a popped distance only if no weight is negative: a negative edge can still shorten the path to a node that was popped already. Use Bellman-Ford then: it relaxes every edge V\u00a0\u2212\u00a01 times." }
      : goal in truth(roads, start).d ? { e: "A time is final when its slip is the smallest: every other way is at least that long already, and more roads only add time. A time that is only written down can still get better.", c: "A distance is final when it is popped from <code>heap</code>, not when it is first written: every other entry is at least as large, and no weight is negative. O((V + E) log V)." }
      : { e: "Sam went on until no slip was left. Every place that can be reached gets a slip at some point, so a goal that never got one can't be reached.", c: "The loop ran until <code>heap</code> was empty. Every node that can be reached gets a <code>dist</code>, so a <code>goal</code> without one can't be reached, and the answer is <code>None</code>." },
    quiz: { q: { e: "Three slips are left: Mill 4 min, Bank 6 min, Lake 9 min. Which of these times can't get better any more?", c: "The heap holds (4, Mill), (6, Bank) and (9, Lake), and no weight is negative. Which distance is final?" },
      opts: [{ e: "All three, because they are written down", c: "All three, because they are in dist" }, { e: "Only Mill, 4 min", c: "Only 4 for Mill" }, { e: "None, until all the roads have been looked at", c: "None, until the heap is empty" }], a: 1,
      why: { e: "Every other way to Mill would begin with a slip of 6 or 9 min, so it's longer already. But from Mill, a road of 1 min to Bank would make 5, which is better than 6.", c: "Any other path to Mill starts with an entry of 6 or 9, so it can't be shorter than 4. But an edge of weight 1 from Mill to Bank would make 5, which is less than 6." } },
    start: { set: "goal", start: "Home", goal: "Beach", roads: TOWN },
    keep: true,
    inputs: [{ k: "set", n: { e: "Pressing a place changes", c: "Pressing a node sets" }, t: "pick", opts: [["goal", { e: "where to go", c: "goal" }], ["start", { e: "where to start", c: "start" }]] }],
    check: ({ roads }) => sane(roads) ? "" : "Now driving round in a circle would save time again and again, without end. Make another road slower.",
    turn: { inp: { set: "goal", start: "Park", goal: "Farm", roads: TOWN }, e: "The same town, but now Sam drives from Park to Farm. Which slip comes next, and when is a time final?", c: "The same graph, but from Park to Farm. Which entry leaves the heap next?" },
    tries: [
      { n: { e: "Every road 3 minutes", c: "Equal weights" }, inp: { set: "goal", start: "Home", goal: "Beach", roads: Object.fromEntries(ALL.map(e => [e, 3])) } },
      { n: { e: "No way through", c: "Unreachable goal" }, inp: { set: "goal", start: "Home", goal: "Beach", roads: town({ "Bank-Beach": 0, "Lake-Beach": 0, "Farm-Beach": 0 }) } },
      { n: { e: "A road that gives back time", c: "A negative edge" }, inp: { set: "goal", start: "Home", goal: "Bank", roads: BACK } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)], start = p(NAMES); return { set: "goal", start, goal: p(NAMES.filter(n => n !== start)), roads: Object.fromEntries(ALL.map(e => [e, r() < .08 ? 0 : p([1, 2, 3, 5, 8, 12])])) }; },
    hint: { e: "Press a road to change its minutes: 1, 2, 3, 5, 8, 12, shut. Press a place to drive there.", c: "Press an edge to change its weight: 1, 2, 3, 5, 8, 12, removed. Press a node to make it the goal." },
    code: R`from heapq import heappop, heappush
from math import inf

def dijkstra(graph, start, goal):
    dist = {start: 0}
    came_from = {}
    heap = [(0, start)]
    while heap:
        d, place = heappop(heap)
        if d > dist[place]:
            continue
        if place == goal:
            break
        for nxt, minutes in graph[place]:
            new = d + minutes
            if new < dist.get(nxt, inf):
                dist[nxt] = new
                came_from[nxt] = place
                heappush(heap, (new, nxt))
    if goal not in dist:
        return None
    path = [goal]
    while path[-1] != start:
        path.append(came_from[path[-1]])
    return dist[goal], path[::-1]`,
    run({ start, goal, roads }, put) {
      const add = (lines, ...rest) => put(lines.map(l => l + 3), ...rest);   // counted from "def"; three lines stand above it
      const dist = { [start]: 0 }, from = {}, heap = [[0, start]], done = [], gift = ALL.find(e => roads[e] < 0), neg = !!gift, T = truth(roads, start);
      const s = (now, hot = [], fresh = []) => ({ now, hot, fresh, dist, from, heap, done, end: false, old: null }), less = (a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1);
      let pops = 0, askStop = false, askSum = false, askOld = false, pending = null;
      const ask = q => { const p = pending; pending = null; return p || q || null; };
      add([2, 3, 4], s(null), `Sam is at ${start} and wants to get to ${goal}. The first slip says: ${start}, 0 minutes. From now on, Sam always takes the slip with the smallest time.${gift ? ` One road can't be real: driving along the arrow from ${ends(gift)[0]} to ${ends(gift)[1]} gives back ${-roads[gift]} min.` : ""}`, `The heap holds one entry, <code>(0, ${start})</code>, and always gives back the smallest one. <code>came_from</code> will remember the place before each place.${gift ? ` The edge ${ends(gift)[0]} → ${ends(gift)[1]} goes one way and weighs ${m(roads[gift])}.` : ""}`);
      while (heap.length) {
        const [d, p] = heap[0]; pops++;
        if (d > dist[p]) {
          const q = askOld ? null : { q: { e: `The next slip says ${p}, ${m(d)} min. But Sam already knows a way to ${p} in ${m(dist[p])} min. What now?`, c: `The next entry is (${d}, ${p}), but dist[${p}] is ${dist[p]}. What happens?` }, opts: [{ e: `Change the time of ${p} to ${m(d)} min`, c: `dist[${p}] becomes ${d}` }, { e: "Throw this slip away", c: "Skip it with continue" }, { e: `Look at all the roads from ${p} once more`, c: `Relax the edges of ${p} again` }], a: 1, why: { e: `The slip was written before the quicker way was found. Everything it could tell is already known, only better.`, c: "It was pushed before a shorter way was found. heapq can't change an entry inside the heap, so old ones are skipped when they come out." } };
          if (!pending) askOld = askOld || !!q;
          heap.shift(); add([5, 6, 7, 8], Object.assign(s(null), { old: p }), `An old slip: ${p}, ${m(d)} min. Sam already knows a way in ${m(dist[p])} min, so this slip goes in the bin.`, `<code>${d} &gt; dist[${p}]</code>, which is ${dist[p]}. This entry is out of date, so <code>continue</code> skips it.`, ask(q)); continue;
        }
        const others = heap.slice(1);
        const q = pops === 2 && others.length && !neg ? { q: { e: `The smallest slip is ${p}, ${d} min. Could Sam still find a quicker way to ${p} later?`, c: `(${d}, ${p}) is about to be popped. Can dist[${p}] still get smaller later?` }, opts: [{ e: "Yes, through a place Sam hasn't looked at yet", c: "Yes, through a node that is popped later" }, { e: `No, ${d} min is final`, c: `No, ${d} is final` }], a: 1, why: { e: `Any other way to ${p} starts with one of the other slips. Those take at least ${d} min already, and more roads only add time.`, c: `Every other entry is at least ${d}, and weights are never negative, so a detour can't come out smaller.` } } : null;
        heap.shift(); const again = done.includes(p); if (!again) done.push(p);
        if (p === goal) { add([5, 6, 7, 9, 10], s(p), `The smallest slip is now ${p}, ${m(d)} min. ${neg ? "Sam takes that as final and stops looking." : "Every other slip is at least as long, so nothing can beat it. Sam can stop."}`, `The goal itself is popped with ${d}, so its distance ${neg ? "is taken as final" : "is final"} and <code>break</code> ends the search.`, ask(q)); break; }
        const first = p === start && pops === 1, two = !first && (again || neg || pops === 2), took = `The smallest slip is ${p}, ${m(d)} min, so this time is final.`;
        if (two) add([5, 6, 7, 9], s(p), again ? `${p} comes up again, now with ${m(d)} min, although Sam took an earlier time as final. Only a road that gives back time can do that. Next: the roads from ${p}, once more.` : pops === 2 && !neg ? `${p} has the smallest time, ${d} min. All other slips take at least as long, so there can't be a quicker way to ${p}: ${d} min is final.` : `The smallest slip is ${p}, ${m(d)} min. ${neg ? "Sam takes that as final, too." : "Every other slip is at least as long, so this time is final."} Next: the roads from ${p}.`, `<code>heappop</code> gives the smallest entry, <code>(${d}, ${p})</code>. ${again ? `${p} was popped before with a larger distance, so "popped means final" was wrong there.` : neg ? `The code trusts ${d} as final, which is only right without negative edges.` : `No other entry is smaller, so <code>dist[${p}] = ${d}</code> is final.`}`, ask(q));
        // all roads from here
        const E = [], X = [], lines = two ? [] : [5, 6, 7, 9], hot = [], fresh = [], none = []; let sumQ = null;
        for (const [n, w, e] of near(roads, p)) {
          const v = d + w, old = dist[n]; lines.push(11, 12, 13);
          if (old !== undefined && v >= old) { none.push(n); continue; }
          if (!askSum && !sumQ && !pending && old !== undefined && d > 0 && w > 0) {
            const o = [...new Set([v, old, w, old + w])].filter((x, k) => k < 4).sort((a, b) => a - b);
            if (o.length > 2) sumQ = { q: { e: `${p} is ${pl(d, "minute")} from ${start}, and the road from ${p} to ${n} takes ${w}. So far the best time to ${n} is ${old}. What will it be now?`, c: `d = ${d}, the edge ${p} to ${n} weighs ${w}, and dist[${n}] is ${old}. What is dist[${n}] afterwards?` }, opts: o.map(x => ({ e: x + " min", c: String(x) })), a: o.indexOf(v), why: { e: `${d} to ${p} plus ${w} more is ${v}. That beats ${old}, so the time changes. If the sum were longer, the old time would stay.`, c: `new = ${d} + ${w} = ${v}, and ${v} < ${old}, so the entry is replaced.` } };
          }
          lines.push(14, 15, 16); dist[n] = v; from[n] = p; heap.push([v, n]); hot.push(e); fresh.push(n);
          E.push(`${n} takes ${d ? sum(d, w) + " = " + m(v) : m(v)} min${old === undefined ? "" : `, better than ${m(old)}`}`); X.push(`<code>dist[${n}] = ${m(v)}</code>${old === undefined ? "" : ` (was ${m(old)})`}`);
        }
        heap.sort(less); if (sumQ) askSum = true;
        const no = none.filter(n => n !== from[p]);
        add(two && !lines.length ? [11] : lines.includes(11) ? lines : [...lines, 11], s(p, hot, fresh),
          (first ? "Sam takes the only slip. " : two ? "" : took + " ") + (E.length ? `From ${p}: ${E.join("; ")}. ${E.length > 1 ? `Sam writes ${E.length} new slips` : "Sam writes a new slip"}.` : none.length ? `No road from ${p} gives a better time than Sam already has, so there is no new slip.` : `No open road leads away from ${p}, so there is no new slip.`),
          (two ? "" : `<code>heappop</code> gives <code>(${d}, ${p})</code>, so that distance is final. `) + (E.length ? `${X.join(", ")}. ${X.length > 1 ? `${X.length > 2 ? `All ${X.length}` : "Both"} are pushed, and their <code>came_from</code>` : "It is pushed, and its <code>came_from</code>"} is now <code>${p}</code>.${no.length ? ` Not smaller: ${and(no)}.` : ""}` : none.length ? `No sum is smaller than the <code>dist</code> already known, so nothing is pushed.` : `<code>graph[${p}]</code> is empty, so the loop does nothing.`), ask(sumQ));
        if (!askStop && !neg && goal in dist && heap[0][1] !== goal && heap.some(h => h[0] < dist[goal] && h[0] === dist[h[1]])) { askStop = true; pending = { q: { e: `Sam now has a way to ${goal} that takes ${dist[goal]} min. Can Sam stop here?`, c: `dist[${goal}] is ${dist[goal]} now. Can the search stop here?` }, opts: [{ e: `Yes, ${goal} has been found`, c: "Yes, the goal has a distance" }, { e: "No, there are slips with a smaller time", c: "No, smaller entries are still in the heap" }], a: 1, why: { e: `A quicker way may start with one of those slips. The time to ${goal} is only sure when its own slip is the smallest.`, c: `One of the smaller entries may lead to a shorter way. A distance is final when it is popped, not when it is first written down.` } }; }
      }
      const E = x => Object.assign(s(null), { end: true }, x);
      if (!(goal in dist)) { add([5, 17, 18], E({ route: null }), `No slips are left, and none of them said ${goal}. With these roads shut, nobody can drive from ${start} to ${goal}.`, `The heap is empty and <code>${goal}</code> never got a distance, so the answer is <code>None</code>.`); return null; }
      const route = back(from, start, goal), time = dist[goal], n = route.length - 1, F = fewest(roads, start, goal), real = T.d[goal], wrong = real < time, best = back(T.by, start, goal);
      const gave = neg && legs(route).some(e => roads[e] < 0);
      add([17, 19, 20, 21, 22], E({ route, best: wrong ? best : null }),
        wrong ? `Sam's answer is ${m(time)} min (red), but the way ${way(best)} takes only ${m(real)} min (green). Sam stopped too early, because one road gives back time. No real road can do that, so for real drives the smallest slip can be trusted.`
          : gave ? `Sam's answer is ${way(route)}, ${m(time)} min. This time it is right, because the road that gives back time was looked at before ${goal} became the smallest slip. With other numbers it can be wrong.`
          : `The quickest way is ${way(route)}: ${m(time)} min. ${n > F.n ? `It uses ${pl(n, "road")}. The quickest one with only ${pl(F.n, "road")} takes ${m(F.time)} min.` : `No other way uses fewer roads.`}`,
        wrong ? `Returns <code>(${time}, …)</code>, but the shortest distance is ${m(real)}. <code>${goal}</code> was popped before the negative edge was seen. With negative weights a popped distance isn't final: use Bellman-Ford.`
          : gave ? `Returns <code>(${m(time)}, …)</code>, which is right, but nothing guarantees it: here the negative edge happened to be relaxed before <code>${goal}</code> was popped. With negative weights use Bellman-Ford.`
          : `<code>came_from</code> is followed back from <code>${goal}</code>, then reversed. ${n > F.n ? `${F.n === 1 ? `BFS would pick the direct edge, which weighs ${m(F.time)}.` : `BFS would pick a path with ${F.n} edges, and the lightest of those weighs ${m(F.time)}.`} Dijkstra finds ${n} edges with a total of ${m(time)}. ` : ""}O((V + E) log V) with this heap.`,
        neg ? { q: { e: `Sam's answer is ${m(time)} min. Look at the map: is there a quicker way to ${goal}?`, c: `The search stopped with dist[${goal}] = ${m(time)}. Is that the shortest distance?` }, opts: [{ e: `No, ${m(time)} min is the quickest`, c: `Yes, it is ${m(time)}` }, { e: "Yes, there is a quicker one", c: "No, there is a shorter path" }], a: wrong ? 1 : 0, why: wrong ? { e: `${way(best)} takes ${m(real)} min. Its first part looked too long, so Sam never got to the road that gives back time.`, c: `${way(best)} has length ${m(real)}. The negative edge starts at Park, and Park was never popped.` } : { e: `No other way comes to less than ${m(time)} min.`, c: `No path is shorter than ${m(time)}. But with a negative edge that has to be checked; the algorithm no longer guarantees it.` } } : null);
      return [time, route];
    },
    draw(s, { inp: { roads, start, goal, set }, code }) {
      const on = s.route ? legs(s.route) : [], best = s.best ? legs(s.best) : [], tree = Object.entries(s.from).map(([a, b]) => key(a, b)), min = v => code ? m(v) : m(v) + " min";
      const good = s.best ? s.best : s.route || [];
      return [
        { t: "graph", h: code ? 250 : 264, mw: 540, can: code ? "Press an edge or a node" : "Press a road or a place to change the trip", cap: code ? "Weights: minutes. Under a node: its dist" : "The best time so far stands under each place", alt: "Seven places joined by roads",
          edges: ALL.map(e => { const [a, b] = ends(e), w = roads[e]; return { a, b, v: w ? m(w) : "shut", dir: w < 0, tap: "r" + e, lbl: `Road between ${a} and ${b}, ${w ? m(w) + " minutes" : "shut"}. Press to change it`, cls: best.includes(e) ? "ok" : on.includes(e) ? (s.best ? "bad" : "ok") : !w ? "dim" : s.hot.includes(e) ? "on" : !s.end && tree.includes(e) ? "seen" : "" }; }),
          nodes: NAMES.map(k => { const d = s.dist[k], G = k === goal; return { k, x: POS[k][0], y: POS[k][1], v: k, ...(code ? { r: 22, box: G, bw: 54, ic: G ? "flag" : undefined } : { pic: k === start ? "car" : G ? "flag" : PIC[k], pw: 42 }), tap: "p" + k, lbl: `${k}${d === undefined ? "" : ", " + m(d) + " minutes"}. Press to ${set === "goal" ? "drive there" : "start there"}`,
            sub: k === start ? "start" : d === undefined ? (G && !code ? "goal" : undefined) : min(d), cls: s.end ? (s.best && G ? "bad" : good.includes(k) ? "ok" : !s.route && G ? "bad" : s.done.includes(k) ? "seen" : "") : k === s.now ? "on" : s.done.includes(k) && !(s.heap.some(h => h[1] === k && h[0] === d)) ? "seen" : d !== undefined ? "wait" : "" }; }) },
        { t: "list", kind: "queue", half: true, cap: code ? "heap, in the order it will be popped" : "Slips, smallest time first", items: s.heap.map(([d, p]) => ({ k: p + d, v: code ? `(${m(d)}, ${p})` : p, sub: code ? undefined : m(d) + " min", cls: s.fresh.includes(p) && d === s.dist[p] ? "seen" : "" })), empty: code ? "empty" : "no slips" },
        { t: "vars", half: true, more: true, cap: code ? "came_from" : "Best way to get to a place", items: Object.keys(s.from).length ? NAMES.filter(p => s.from[p]).map(p => [p, code ? s.from[p] : "from " + s.from[p], s.fresh.includes(p) ? "seen" : ""]) : [[code ? "empty" : "nothing yet", "–"]] },
      ];
    },
    tap(k, s, inp) {
      const x = k.slice(1);
      if (k[0] === "p") { const other = inp.set === "goal" ? "start" : "goal"; if (inp[other] === x) inp[other] = inp[inp.set]; inp[inp.set] = x; }
      else { let w = inp.roads[x]; do { w = CYCLE[(CYCLE.indexOf(w) + 1) % CYCLE.length]; inp.roads[x] = w; } while (w && !sane(inp.roads)); }   // go past times that check() would refuse
      return { inp };
    },
    goals: [
      { n: { e: "From Home to Beach: make the way straight through Bank, with 2 roads, the quickest", c: "Home to Beach: change weights until the route is Home, Bank, Beach" }, ok: x => x.end && !!x.result && x.result[1].join() === "Home,Bank,Beach", by: { inp: { set: "goal", start: "Home", goal: "Beach", roads: town({ "Home-Bank": 3, "Bank-Beach": 3 }) } },
        hint: { e: "Add up the 2 roads. Which ways are quicker at the moment, and how much?", c: "Add up the 2 weights. They must be less than every other path." }, how: { e: "It makes the roads from Home to Bank and from Bank to Beach 3 min each. That's 3 + 3 = 6 min, and every other way now takes at least 8.", c: "It gives Home-Bank and Bank-Beach the weight 3. That's 3 + 3 = 6 in all, and every other path now weighs at least 8." } },
      { n: { e: "Make a trip whose quickest way uses 5 roads or more", c: "Find a shortest path with 5 edges or more" }, ok: x => x.end && !!x.result && x.result[1].length > 5, by: { inp: { set: "goal", start: "Park", goal: "Beach", roads: town({ "Park-Bank": 8 }) } },
        hint: { e: "Start at another place, and make a short cut slow so that a long way round wins.", c: "Change the start, and make a direct edge heavy." }, how: { e: "It starts at Park and makes the road to Bank 8 min. Going by Home and Mill takes only 1 + 2 + 3 = 6 min. With the roads to Lake and Beach that's 5 roads.", c: "It starts at Park and sets Park-Bank to 8. The path by Home and Mill gets to Bank with 1 + 2 + 3 = 6. With Lake and Beach it has 5 edges." } },
      { n: { e: "Press \"A road that gives back time\". Then change another road until Sam's way uses the −4 road", c: "Press \"A negative edge\". Then change another weight until the path uses the −4 edge" }, ok: x => { if (!x.end || !x.result || x.inp.goal !== "Bank" || !(x.inp.roads["Park-Bank"] < 0)) return false; const t = truth(x.inp.roads, x.inp.start); return legs(x.result[1]).includes("Park-Bank") && t.d.Bank === x.result[0]; }, by: { inp: { set: "goal", start: "Home", goal: "Bank", roads: Object.assign({}, BACK, { "Home-Bank": 8 }) } },
        hint: { e: "Sam has to look at Park before Bank. Which road makes Bank's slip so small?", c: "Park must be popped before Bank. Which edge makes Bank's entry so small?" }, how: { e: "It makes the road from Home to Bank 8 min. Now Park, 5 min, is a smaller slip than Bank, so Sam sees the −4 road in time: 5 − 4 = 1 min.", c: "It sets Home-Bank to 8. Now Park is popped at 5, before Bank, so the −4 edge is seen in time: dist[Bank] = 5 − 4 = 1." } },
    ],
    think: ["\"Fewest roads\" and \"least time\" are two different questions. If every step costs the same, use BFS. If the costs differ, use Dijkstra.", "Always go on from the <b>cheapest</b> place you know, not from the newest one and not from the one that looks closest to the goal.", "Ask: can one more step ever make the total smaller? If it can, the cheapest place isn't final and this method isn't safe.", "Write down where you came from. Then the route costs nothing extra."],
    life: ["Navigation apps answer the same question. They add shortcuts worked out in advance, because a whole country has millions of roads.", "Many company networks use OSPF, in which every router runs Dijkstra to find the cheapest path to the others.", "Characters in computer games often find their way with A*, which is Dijkstra plus a guess of how far the goal still is."],
    map: [["A place", "A node"], ["The minutes on a road", "The weight of an edge"], ["The slips, smallest time first", "<code>heap</code>"], ["The best time so far", "<code>dist</code>"], ["An old slip that goes in the bin", "<code>if d &gt; dist[place]: continue</code>"], ["\"Best way: from Bank\"", "<code>came_from</code>"], ["A shut road", "No entry in <code>graph</code>"]],
    limit: "Real driving times change while you drive, and a person looks at the map and leaves out roads that lead the wrong way. This method knows no directions: it also looks at places behind you.",
    py: ({ start, goal, roads }) => `dijkstra({${NAMES.map(n => `"${n}": [${near(roads, n).map(([p, w]) => `("${p}", ${w})`).join(", ")}]`).join(", ")}}, "${start}", "${goal}")`,
  });
})();
// ==== dsa.dp ====
// Dynamic programming: pay an exact price with the fewest coins, by noting the answer for every smaller price first.
(() => {
  const NONE = Infinity, coin = n => n === 1 ? "1 coin" : n + " coins", list = (L, w) => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + ` ${w} ` + L[L.length - 1];
  // always take the biggest coin that still fits: the habit most people start with
  const greedy = (coins, amount) => { const take = []; let left = amount; while (left) { const c = Math.max(...coins.filter(x => x <= left)); if (c < 0) break; take.push(c); left -= c; } return { take, left }; };
  // the same question asked without notes: count how often each amount is worked out
  const plain = (coins, amount) => { const n = {}; const ask = a => { n[a] = (n[a] || 0) + 1; for (const c of coins) if (c <= a) ask(a - c); }; ask(amount); return n; };
  PLAY({
    id: "dsa.dp",
    name: { e: "How few coins can you pay with?", c: "Coin change: a table filled from small to large" },
    aim: { e: "Find out how notes on small prices give the answer for a big one.", c: "Fill a table from small to large, so that each entry is built from finished ones." },
    link: { e: "Each price is a smaller problem, and a note keeps its answer. You add one last coin to a note you have, and never solve a price twice. That's dynamic programming (DP).", c: "State: best[a] is the fewest coins that make a. Transition: the smallest best[a - c] + 1 over all coins c. Each entry is worked out only once." },
    story: { e: "A snack machine gives no change, so you pay the exact price. You have plenty of each coin.", c: "<code>best[a]</code> is the fewest coins that make <code>a</code>, built from smaller entries. <code>last[a]</code> is the last coin put in." },
    task: { e: "Find the fewest coins for each price, from 1 up to the price of the snack.", c: "Say which older entries each new best[a] is built from." },
    press: { e: "Press a coin to add it or take it away. Press one of the notes to make that the price.", c: "Press a coin to add or remove it. Press an entry of best to make that the amount." },
    watch: { e: "The notes with a plus sign below them. Why do just these help with the new price?", c: "The <code>+</code> labels below <code>best</code>. Which older entries does each new <code>a</code> need?" },
    got: { e: "Whatever coins you use, one of them goes in last. What was paid before it is a smaller price, and you already have a note for that. So you compare a few notes and add one coin, instead of trying every mix.", c: "Every amount is built from smaller ones: <code>best[a]</code> is the smallest <code>best[a - c] + 1</code> over all coins that fit. Going from small to large, those entries are final when you read them." },
    quiz: { q: { e: "Only three towns have a bus to a village. You know the price of each bus, and the lowest price to reach each town. What is the lowest price to the village?", c: "Only three nodes lead into <code>t</code>. You know the lowest cost to reach each one, and the cost of each last edge. What is the lowest cost to reach <code>t</code>?" },
      opts: [{ e: "The town you can reach for the least money, plus its bus", c: "The lowest of the three node costs, plus its edge" }, { e: "The cheapest of the three buses, plus the way to its town", c: "The cheapest of the three edges, plus its node cost" }, { e: "The smallest sum when you add both prices for each town", c: "The minimum of node cost + edge over all three" }], a: 2,
      why: { e: "Every way to the village ends with one of these three buses, and you know the lowest price up to there. So three sums are enough. One low price alone can fool you, because the other part may be expensive.", c: "The best path ends with one of these three edges, and up to there it is a best path too. So you take the minimum of three sums. It works like <code>best[a - c] + 1</code>, where each last step costs 1." } },
    start: { coins: [1, 3, 4], amount: 6 },
    inputs: [
      { k: "amount", n: { e: "Price", c: "amount" }, t: "range", min: 1, max: 14 },
      { k: "coins", n: { e: "Coins", c: "coins" }, t: "list", max: 24 },
    ],
    fix(n) { n.coins = [...new Set(n.coins)].sort((a, b) => a - b); return n; },
    check: n => !n.coins.length ? "Keep at least one kind of coin." : n.coins.some(c => !Number.isInteger(c) || c < 1 || c > 14) ? "Use whole coins from 1 to 14, with commas between them." : n.coins.length > 5 ? "At most 5 kinds of coin, so that the picture stays readable." : "",
    turn: { inp: { coins: [1, 4, 6], amount: 8 }, e: "Other coins, 1, 4 and 6, and the price is 8. How few coins are enough this time?", c: "Other coins, 1, 4 and 6, and the amount is 8. Which entries does each new one need?" },
    tries: [
      { n: { e: "Coins 1, 2, 5: biggest first is fine", c: "Greedy works: 1, 2, 5" }, inp: { coins: [1, 2, 5], amount: 9 } },
      { n: { e: "A price you can't pay", c: "Impossible: 5, 7 for 6" }, inp: { coins: [5, 7], amount: 6 } },
      { n: { e: "Biggest first gets stuck", c: "Greedy gets stuck" }, inp: { coins: [3, 5], amount: 9 } },
    ],
    keep: true,
    random(r) { const s = new Set(r() < .75 ? [1] : [2]), n = 2 + Math.floor(r() * 3); while (s.size < n) s.add(2 + Math.floor(r() * 7)); return { coins: [...s].sort((a, b) => a - b), amount: 5 + Math.floor(r() * 10) }; },
    hint: { e: "Press a coin to add it or take it away. Press one of the notes to make that the price.", c: "Press a coin to add or remove it. Press an entry of <code>best</code> to make that the amount." },
    code: R`def coin_change(coins, amount):
    inf = float("inf")
    best = [0] + [inf] * amount
    last = [0] * (amount + 1)
    for a in range(1, amount + 1):
        for c in coins:
            if c > a: continue
            n = best[a - c] + 1
            if n < best[a]:
                best[a] = n
                last[a] = c
    if best[amount] == inf:
        return -1, []
    used, a = [], amount
    while a > 0:
        used.append(last[a])
        a -= last[a]
    return best[amount], used`,
    run({ coins, amount }, add) {
      const best = [0, ...Array(amount).fill(NONE)], last = Array(amount + 1).fill(0), used = [], path = [];
      const G = greedy(coins, amount), n = plain(coins, amount), all = Object.values(n).reduce((x, y) => x + y, 0);
      const say = v => v === NONE ? { e: "There is no way", c: "inf" } : { e: coin(v), c: String(v) };
      const s = o => Object.assign({ at: null, opts: [], pick: 0, filled: 0, sum: false, phase: "fill", best, last, used, path, calls: all }, o);
      add([2, 3, 4], s({ phase: "start" }), `${G.left ? `You want to pay ${amount}. If you always take the biggest coin that fits, you get stuck with ${G.left} left. Is there another way?` : `You want to pay ${amount}. If you always take the biggest coin that fits, you need ${coin(G.take.length)}${G.take.length > 1 && G.take.length < 6 ? `: ${G.take.join(" + ")}` : ""}. Is that the fewest?`} Find the answer for every smaller price first, and keep notes. Price 0 needs 0 coins.`,
        `<code>best[0] = 0</code> is the base case: nothing to pay, no coins. Every other entry starts at <code>inf</code>, which means "no way found yet".`);
      const min = coins[0];
      if (min > 1) { const upto = Math.min(min - 1, amount), many = upto > 1; add([5, 6, 7], s({ at: many ? null : 1, filled: upto }), `${many ? `Prices 1 ${upto === 2 ? "and" : "to"} ${upto} are` : "Price 1 is"} smaller than your smallest coin, ${min}. No coin fits, so you note "no way".`, `For <code>a</code> ${many ? `from 1 to ${upto}` : "= 1"}, <code>c > a</code> for every coin, and ${many ? "these entries stay" : "this entry stays"} at <code>inf</code>.`); }
      const want = Math.min(3, coins.length), askAt = Array.from({ length: amount }, (_, i) => i + 1).find(a => coins.filter(c => c <= a).length >= Math.max(2, want));
      for (let a = min; a <= amount; a++) {
        const F = coins.filter(c => c <= a), from = F.map(c => a - c), one = F.length === 1;
        let ask = null;
        if (a === askAt) {
          const every = Array.from({ length: a }, (_, i) => a - 1 - i), right = { e: list(from, "and"), c: from.map(x => `best[${x}]`).join(", ") };
          const o = [{ e: `Only ${a - 1}, the one just before`, c: `best[${a - 1}]` }, right, { e: "Every smaller price", c: `best[0] to best[${a - 1}]` }].filter((x, i) => i === 0 ? from.join() !== String(a - 1) : i === 1 || every.length > from.length);
          ask = { q: { e: `The price is now ${a}, and the coin you put in last is ${list(F, "or")}. Which of your notes help?`, c: `a = ${a}, coins ${F.join(", ")}. Which entries does the inner loop read?` }, opts: o, a: o.indexOf(right), why: { e: `Take the last coin away and see what was paid before it: ${F.map(c => `${a} − ${c} = ${a - c}`).join(", ")}.`, c: `It reads <code>best[a - c]</code> once for each coin: ${F.map(c => `${a} - ${c} = ${a - c}`).join(", ")}.` } };
        }
        const two = ask && a === amount;   // both questions fall on the same price: one step for each
        if (two) add([5, 6], s({ at: a, opts: F, filled: a - 1 }),
          `Price ${a}. ${one ? `Only coin ${F[0]} fits, so it must go in last. Before it you paid ${from[0]}.` : `The last coin you put in is ${list(F, "or")}, so before it you paid ${list(from, "or")}.`} You already have ${one ? "a note for that" : "notes for those"}.`,
          `<code>a = ${a}</code>. Try each coin as the last one: ${F.map(c => `<code>best[${a - c}]</code>`).join(", ")}. ${one ? "It is" : "They are"} already filled in, because the loop goes from small to large.`, ask);
        let took = false, ties = 0;
        for (const c of F) if (best[a - c] + 1 < best[a]) { best[a] = best[a - c] + 1; last[a] = c; took = true; }
        for (const c of F) if (took && best[a - c] + 1 === best[a]) ties++;
        const c = last[a], v = best[a]; let q = null;
        if (a === amount && !one) {
          const pool = (v === NONE ? [v, 1, 2, 3] : [v, v - 1, G.left || G.take.length === v ? v + 1 : G.take.length, NONE]).filter(x => x > 0).sort((x, y) => x - y);
          q = { q: { e: `Before the last coin you paid ${list(from, "or")}. Look at ${one ? "that note" : "those notes"}: how many coins do you need for ${a}, at the least?`, c: `What does best[${a}] become?` }, opts: pool.map(say), a: pool.indexOf(v), why: v === NONE ? { e: "Every smaller price you could come from has no way either, so one more coin doesn't help.", c: "inf + 1 is still inf, so nothing is smaller than what is there already." } : { e: a === c ? `The coin ${c} pays it alone, and nothing beats a single coin.` : `Paying ${a - c} takes ${coin(best[a - c])}. Add coin ${c} and you have ${coin(v)}. No other last coin does better.`, c: `best[${a - c}] + 1 = ${v} is the smallest of the ${F.length} candidates.` } };
        }
        const lead = two ? "" : `Price ${a}. ${one ? `Only coin ${F[0]} fits, so it goes in last. Before it you paid ${from[0]}` : `The last coin you put in is ${list(F, "or")}, so before it you paid ${list(from, "or")}`}`;
        add([...(two ? [] : [5, 6]), ...(took ? [8, 9, 10, 11] : [8, 9])], s({ at: a, opts: F, pick: c, filled: a, sum: true }),
          lead + (!took ? `${two ? "" : ". "}Your ${one ? `note for ${from[0]} says` : "notes for those prices all say"} "no way". So there is no way to pay ${a} either.`
            : one ? `, and that takes ${coin(best[a - c])}. So price ${a} takes <b>${coin(v)}</b>.${a === min ? " Note the answer, and below it the last coin." : ""}`
              : `${two ? "" : ". "}The smallest of these notes is the one for ${a - c}: ${coin(best[a - c])}. Add coin ${c}, and price ${a} takes <b>${coin(v)}</b>.${ties > 1 ? (ties > 2 ? " Other ways are" : " Another way is") + " just as good, and one is enough." : ""}`),
          (two ? "" : `<code>a = ${a}</code> reads ${F.map(c => `<code>best[${a - c}]</code>`).join(", ")}, which ${one ? "is" : "are"} filled in already. `) + (!took ? `For every coin that fits, <code>best[a - c]</code> is <code>inf</code>, and so is <code>n</code>. It is never smaller. <code>best[${a}]</code> stays <code>inf</code>.`
            : `The smallest <code>n</code> is <code>best[${a - c}] + 1 = ${v}</code>. Now <code>best[${a}] = ${v}</code> and <code>last[${a}] = ${c}</code>.${ties > 1 ? " A tie changes nothing, because the test is <code>&lt;</code>." : ""}`), two ? q : ask || q);
      }
      const cards = amount + 1, top = Object.keys(n).map(Number).filter(a => a > 0).sort((x, y) => n[y] - n[x] || x - y)[0];
      const work = () => add(null, s({ phase: "work", filled: amount, done: true }),
        all > cards ? `Without notes you would have to work out a price ${all} times${n[top] > 1 ? `, price ${top} alone ${n[top]} times` : ""}. With notes it's only ${cards} times: once for each price from 0 to ${amount}.` : `Here notes save nothing: without them you would work out ${all} ${all === 1 ? "price" : "prices"}. With more kinds of coin and a higher price that number shoots up, but a price that is 1 higher only needs 1 more note.`,
        `Plain recursion, which asks again for every coin that fits, makes ${all} ${all === 1 ? "call" : "calls"}${n[top] > 1 ? `, ${n[top]} of them for <code>a = ${top}</code>` : ""}. The table has ${cards} entries, and each tries every coin: O(amount × coins). Answering each smaller question once and keeping the answer is <b>dynamic programming</b>.`);
      if (best[amount] === NONE) {
        add([12, 13], s({ phase: "none", at: amount, filled: amount }), `Your note for ${amount} says "no way", and now you are sure: no mix of these coins makes exactly ${amount}.`, `<code>best[${amount}]</code> is still <code>inf</code>, so the function returns <code>-1</code> and no coins.`);
        work(); return [-1, []];
      }
      add([12, 14], s({ phase: "back", at: amount, filled: amount }), `The answer is ${coin(best[amount])}. But which ones? Each note has its last coin in brackets, so you can go back from note to note, beginning with ${amount}.`, `The number is known: <code>best[${amount}] = ${best[amount]}</code>. To list the coins, follow <code>last</code> back from <code>a = ${amount}</code>.`);
      let a = amount;
      while (a > 0) {
        const c = last[a], to = a - c, first = a === amount, o = [...new Set([to, a - 1, a - 2, c])].filter(x => x >= 0 && x < a).slice(0, 3).sort((x, y) => x - y);
        const q = first && o.length > 1 ? { q: { e: `The note for ${a} says that ${c} went in last. Which note do you read next?`, c: `a = ${a} and last[${a}] = ${c}. What is a after this round?` }, opts: o.map(x => ({ e: `The one for ${x}`, c: String(x) })), a: o.indexOf(to), why: { e: to ? `Without that coin, ${a} − ${c} = ${to} had been paid. Its note says which coin came before.` : `Without that coin, ${a} − ${c} = 0 had been paid. So it was the only coin.`, c: `<code>a -= last[a]</code> gives ${a} - ${c} = ${to}.` } } : null;
        path.push(a); used.push(c); a = to;
        add([15, 16, 17], s({ phase: "back", at: to, filled: amount }), `The last coin for ${to + c} was ${c}. Take it out: ${to ? `${to} is still to pay, so read that note next.` : "nothing is left to pay."}`, `<code>last[${to + c}] = ${c}</code> goes into <code>used</code>, and <code>a</code> becomes ${to}.`, q);
      }
      path.push(0);
      const g = G.take.length, b = best[amount], sum = used.join(" + ");
      add([15, 18], s({ phase: "end", filled: amount }), `<b>${amount} = ${sum}</b>, ${coin(b)}. ${G.left ? `Biggest coin first got stuck with ${G.left} left to pay, although a way exists.` : g > b ? `Biggest coin first needed ${g}. It grabbed a big coin that looked good, but the rest was then expensive to pay.` : "Biggest coin first is just as good this time. With other coins it can lose, so you only know after trying every last coin."}`,
        `Returns <code>${b}</code> and <code>[${used.join(", ")}]</code>. ${G.left ? "Greedy (biggest coin first) finds nothing here." : g > b ? `Greedy (biggest coin first) gives ${g}: it never looks at what a choice leaves behind.` : `Greedy (biggest coin first) also gives ${g}, but that is not certain: with coins 1, 3, 4 it needs 3 for 6, where 2 are enough.`}`);
      work();
      return [best[amount], used];
    },
    draw(s, { inp: { coins, amount }, code }) {
      const G = greedy(coins, amount), t = v => v === NONE ? (code ? "inf" : "no") : v, sign = v => v === NONE && code ? "∞" : t(v), greed = s.phase === "start" || s.phase === "end" || s.phase === "work" || s.phase === "none", fill = s.phase === "fill", over = s.phase === "end" || s.phase === "work" || s.phase === "none";
      const ptr = {}; if (s.at !== null) { ptr[code ? "a" : fill ? "now" : s.phase === "back" ? "left" : "price"] = s.at; if (fill) for (const c of s.opts) ptr["+" + c] = s.at - c; }
      const coinOf = c => ({ k: c, tap: "c" + c, lbl: coins.includes(c) ? `Coin ${c}: in use, press to take it away` : `Coin ${c}: not in use, press to add it`, cls: !coins.includes(c) ? "dim" : fill && s.sum && c === s.pick ? "ok" : "seen" });
      const shown = [...new Set([1, 2, 3, 4, 5, 6].concat(coins))].sort((a, b) => a - b);
      return [
        code ? { t: "cells", k: "coins", can: "Press a coin to add or remove it", cap: "coins", items: shown.map(c => ({ v: c, ...coinOf(c) })) }
          : { t: "graph", k: "coins", h: 60 * Math.ceil(shown.length / 7) + 2, mw: 440, can: "Press a coin to add it or take it away", cap: "Coins you can use", alt: "Coins, with the ones in use", nodes: shown.map((c, i) => ({ x: 25 + i % 7 * 51, y: 22 + Math.floor(i / 7) * 60, pic: "coin", pw: 40, box: true, bw: 40, v: c, ...coinOf(c) })), edges: [] },
        { t: "cells", can: code ? "Press an entry to make it the amount" : "Press a note to make that the price", cap: code ? "best (∞ is inf, in brackets: last)" : "Your notes: fewest coins (last coin in brackets)", idx: s.best.map((_, a) => code ? a : "pay " + a), ptr,
          items: s.best.map((v, a) => ({ v: a > s.filled ? (code ? "∞" : "?") : sign(v), sub: a > s.filled || !s.last[a] ? undefined : `(${s.last[a]})`, tap: a ? "a" + a : undefined, lbl: `Make the price ${a}`,
            cls: a === s.at && (fill || s.phase === "back") ? "on" : a === s.at ? "bad" : s.phase === "end" || s.phase === "work" ? (s.path.includes(a) ? "ok" : "") : s.path.includes(a) ? "seen" : fill && s.sum && s.pick && a === s.at - s.pick ? "ok" : fill && s.opts.some(c => a === s.at - c) ? "seen" : "" })) },
        s.phase === "work" ? { t: "table", k: "w", more: true, cap: code ? "How many answers are worked out" : "How often do you work out a price?", cols: code ? ["", "answers"] : ["", "Times"], rows: [{ k: "p", cells: [code ? "plain recursion" : "Without notes", s.calls], cls: s.calls > amount + 1 ? "bad" : "" }, { k: "t", cells: [code ? "with the table" : "With notes", amount + 1], cls: s.calls > amount + 1 ? "ok" : "" }] }
          : fill && s.opts.length ? { t: "table", k: "o", more: true, cap: code ? `Candidates for best[${s.at}]` : `Which coin goes in last to pay ${s.at}?`, cols: code ? ["c", "best[a - c]", "n"] : ["Last coin", "Before it", "Total"], rows: s.opts.map(c => { const b = s.best[s.at - c]; return { k: c, cls: s.sum && c === s.pick ? "ok" : "", cells: [c, code ? `best[${s.at - c}] = ${t(b)}` : `pay ${s.at - c}: ${b === NONE ? "no way" : coin(b)}`, !s.sum ? "?" : b === NONE ? (code ? "inf" : "no way") : code ? b + 1 : `${b} + 1 = ${b + 1}`] }; }) } : null,
        !greed ? null : { t: "list", k: "g", kind: "plain", half: true, more: true, cap: code ? "Greedy: biggest first" : `Biggest coin first: ${G.left ? "stuck" : coin(G.take.length)}`, items: G.take.map((v, k) => ({ v, k })).concat(G.left ? [{ v: code ? `${G.left} left, no coin fits` : `${G.left} left, stuck`, k: "x", cls: "bad" }] : []) },
        fill || s.phase === "start" ? null : { t: "list", k: "u", kind: "plain", half: true, more: true, cap: code ? "used" : `With your notes: ${s.phase === "back" ? (s.used.length ? "so far" : "which ones?") : over && s.used.length ? coin(s.used.length) : s.phase === "none" || (over && !s.used.length) ? "no way" : ""}`, items: s.used.map((v, k) => ({ v, k, cls: over ? "ok" : k === s.used.length - 1 ? "on" : "" })), empty: code ? "[]" : over ? "no coins make this price" : "no coins found yet" },
      ];
    },
    tap(k, s, inp) {
      const v = +k.slice(1);
      if (k[0] === "a") inp.amount = v;
      else inp.coins = inp.coins.includes(v) ? inp.coins.filter(c => c !== v) : inp.coins.concat(v).sort((a, b) => a - b);
      return { inp };
    },
    goals: [
      { n: { e: "Pick coins and a price where taking the biggest coin first needs 2 coins more than your notes", c: "Make greedy use at least 2 coins more than best[amount]" }, ok: x => { const g = greedy(x.inp.coins, x.inp.amount); return x.end && !g.left && g.take.length - x.result[0] >= 2; }, by: { inp: { coins: [1, 4, 5], amount: 8 } },
        hint: { e: "Find two equal coins that make the price, and add a coin that is a little bigger.", c: "Let two equal coins make the amount, and add one slightly bigger coin." }, how: { e: "It pays 8 with coins 1, 4 and 5. Biggest first takes 5 + 1 + 1 + 1, so 4 coins. The notes find 4 + 4, only 2 coins.", c: "Coins 1, 4, 5 and amount 8. Greedy takes 5 + 1 + 1 + 1, so 4 coins. The table finds 4 + 4 = 8 with 2." } },
      { n: { e: "Make a price above 10 impossible, with three coins that are all smaller than the price", c: "Three coins, all below amount, amount above 10, and it returns -1" }, ok: x => x.end && x.inp.coins.length === 3 && x.inp.amount > 10 && x.inp.coins[2] < x.inp.amount && x.result[0] === -1, by: { inp: { coins: [2, 4, 6], amount: 13 } },
        hint: { e: "What is always true for a sum of even numbers?", c: "What is always true for a sum of even numbers?" }, how: { e: "It uses coins 2, 4 and 6 for the price 13. Sums of even coins are always even, so 13 can never come out.", c: "It uses coins 2, 4, 6 and the amount 13. Sums of even numbers are even, so best[13] stays inf and it returns -1." } },
      { n: { e: "Set the price to 14 and pick three coins so that no note is higher than 3", c: "Three coins, amount 14, and no entry of best above 3" }, ok: x => x.end && x.inp.coins.length === 3 && x.inp.amount === 14 && x.s.best.every(v => v <= 3), by: { inp: { coins: [1, 4, 5], amount: 14 } },
        hint: { e: "Three coins must make 14. And coin 1 has to stay, or there's no way to pay 1.", c: "Three coins must make 14. And without coin 1, best[1] stays inf." }, how: { e: "It uses coins 1, 4 and 5. They pay 14 as 5 + 5 + 4, and no smaller price needs more than 3 coins either.", c: "It uses coins 1, 4, 5. best[14] = 3 from 5 + 5 + 4, and no smaller amount needs more than 3." } },
    ],
    think: ["Ask: <b>what was the last choice?</b> Here it is the last coin. What came before it is the same question, only smaller.", "Say in one sentence what a note means before you write any code: \"the fewest coins that make exactly <code>a</code>\".", "If the same smaller question comes back again and again, answer it once and write it down.", "\"Grab the best-looking thing now\" is quick, but look for a small case where it loses before you trust it."],
    life: ["With euro or US coins, biggest coin first always gives the fewest coins. That depends on the numbers on the coins: a machine that must work with any set of coins needs notes.", "Biologists line up two strands of DNA to see how closely they match. The classic method fills a table: the best match for longer pieces comes from shorter ones.", "A spelling checker can rank its suggestions by how few letters must change. That number comes from the same number for shorter pieces of the two words."],
    map: [["The price", "<code>amount</code>"], ["Your note for price 5", "<code>best[5]</code> (many books call it <code>dp[5]</code>)"], ["The last coin, in brackets", "<code>last[a]</code>"], ["\"No way\"", "<code>inf</code>"], ["Paid before the last coin", "<code>best[a - c]</code>"], ["Price 0 needs 0 coins", "The base case, <code>best[0] = 0</code>"]],
    limit: "In real life you try a few mixes and stop when one looks good. This program fills in every smaller price, even ones it won't need. (Recursion with <code>@cache</code> works out only the ones it asks for.) And your purse has a limited number of each coin; this version assumes there are always enough.",
    py: ({ coins, amount }) => `coin_change(${JSON.stringify(coins)}, ${amount})`,
  });
})();
// ==== dsa.graph ====
// Graph search: who hears the news, one introduction at a time (BFS) or one chain of friends at a time (DFS).
(() => {
  const POS = { Ana: [54, 60], Ben: [150, 34], Cho: [150, 128], Dev: [246, 64], Eli: [246, 156], Fay: [318, 108], Gus: [54, 178], Hana: [330, 200] };
  const ALL = ["Ana-Ben", "Ana-Cho", "Ana-Gus", "Ben-Cho", "Ben-Dev", "Cho-Eli", "Dev-Fay", "Eli-Fay", "Fay-Hana"];
  const near = (links, n) => links.map(e => e.split("-")).filter(e => e.includes(n)).map(e => e[0] === n ? e[1] : e[0]).sort();
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  PLAY({
    id: "dsa.graph",
    name: { e: "How does news travel through friends?", c: "BFS and DFS on a graph" },
    aim: { e: "See why news that spreads in rings (BFS) always finds the shortest way.", c: "See why BFS always finds the shortest way, and how DFS is different." },
    link: { e: "People are the nodes, the lines between them are the edges. Whoever has waited longest in the queue speaks next: that's BFS. If the newest one goes first, it's DFS.", c: "Nodes and edges are the people and the lines. BFS takes the oldest node from a queue, DFS takes the newest one from a stack. That's the only big difference." },
    story: ({ from }) => ({ e: `${from} has news. A line joins two people who know each other. Whoever hears the news passes it on to their friends.`, c: "People are nodes, friendships are edges. BFS keeps waiting nodes in a <b>queue</b>, DFS in a <b>stack</b>." }),
    task: ({ mode }) => ({ e: "Find out who speaks next each time, and who hears the news from them.", c: `Say which node leaves the ${mode === "bfs" ? "queue" : "stack"} next, and which new nodes join it.` }),
    press: { e: "Press a person to start with them. Press a line to cut it, and again to bring it back.", c: "Press a node to start there. Press an edge to remove it, and again to put it back." },
    watch: ({ mode }) => mode === "bfs" ? { e: "The number of steps under each speaker's name. Does it ever get smaller again?", c: "The distance of each node that leaves the queue. Does it ever go down again?" }
      : { e: "The name at the bottom of the list, which has waited longest. When is it their turn?", c: "The node at the bottom of the stack, which has waited longest. When is it popped?" },
    got: ({ mode }) => mode === "bfs" ? { e: "First come, first served: everyone 1 step away speaks before anyone 2 steps away. So the news spreads in rings, and it reaches each person by a shortest way. This search is called BFS.", c: "A queue is first in, first out: all nodes at distance 1 leave it before any node at distance 2. So if every edge counts the same, the first way to a node is a shortest one, and later ways can be ignored." }
      : { e: "The newest name goes first. So the news follows one chain of friends to its end, and only then goes back to the others. It gets to everyone it can, but not always by the shortest way. This is called DFS.", c: "A stack is last in, first out: the search goes deep along one path, then back to the newest node that waits. It reaches the same nodes as BFS, but the order says nothing about distance." },
    quiz: { q: { e: "You want to send a letter to a star, passed on from friend to friend, through as few hands as possible. How do you find the way?", c: "In a maze, every step takes the same time. You want the way out with the fewest steps. Which search do you use, and when can you stop?" },
      opts: [{ e: "Search all friends first, then all friends of friends", c: "BFS, and stop when it first reaches the exit" }, { e: "Follow one friend's chain until it gets to the star", c: "DFS, and stop when it first reaches the exit" }, { e: "Always go to the friend who knows the most people", c: "Always take the fork with the most ways on" }], a: 0,
      why: { e: "Ring by ring, you meet the star as early as possible, so no way is shorter. One chain can get there too, but perhaps with many hands on the way.", c: "BFS reaches everything at distance 1, then 2, then 3. So the first time it gets to the exit is by a shortest way. DFS may get there by a long detour." } },
    start: { mode: "bfs", from: "Ana", links: ALL },
    inputs: [{ k: "mode", n: { e: "Spread", c: "Search" }, t: "pick", opts: [["bfs", { e: "Closest friends first", c: "BFS (queue)" }], ["dfs", { e: "One chain at a time", c: "DFS (stack)" }]] }],
    turn: { inp: { mode: "bfs", from: "Fay", links: ALL }, e: "The same friends, but now Fay has the news. Who speaks when, and who joins the queue?", c: "The same graph, but the search starts at Fay. Which node leaves the queue next?" },
    tries: [
      { n: { e: "Start with Hana", c: "Start at Hana" }, inp: { mode: "bfs", from: "Hana", links: ALL } },
      { n: { e: "Two separate groups", c: "Disconnected graph" }, inp: { mode: "bfs", from: "Ana", links: ["Ana-Ben", "Ana-Cho", "Ana-Gus", "Ben-Cho", "Dev-Fay", "Eli-Fay", "Fay-Hana"] } },
    ],
    random(r) { const L = ALL.filter(() => r() < .8); return { mode: r() < .5 ? "bfs" : "dfs", from: Object.keys(POS)[Math.floor(r() * 8)], links: L.length ? L : ALL.slice(0, 1) }; },
    hint: { e: "Press a person to start with them. Press a line to cut it, and again to bring it back.", c: "Press a node to start there. Press an edge to remove it or put it back." },
    code: ({ mode }) => mode === "bfs" ? R`def bfs(graph, start):
    queue = deque([start])
    dist = {start: 0}
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for friend in graph[node]:
            if friend not in dist:
                dist[friend] = dist[node] + 1
                queue.append(friend)
    return order` : R`def dfs(graph, start):
    stack = [start]
    seen = set()
    order = []
    while stack:
        node = stack.pop()
        if node in seen:
            continue
        seen.add(node)
        order.append(node)
        for friend in reversed(graph[node]):
            if friend not in seen:
                stack.append(friend)
    return order`,
    run({ mode, from, links }, add) {
      const order = [], bfs = mode === "bfs", wait = [from], dist = { [from]: 0 }, seen = [];
      const s = (now, fresh = []) => ({ now, fresh, order, wait, dist, seen, done: false });
      const three = (right, pool) => { const o = [right, ...pool.filter(x => x !== right)].slice(0, 3).sort(); return { opts: o, a: o.indexOf(right) }; };
      const knows = L => `${and(L)} ${L.length > 1 ? "know" : "knows"}`, joins = L => `${and(L)} ${L.length > 1 ? "join" : "joins"}`; let ring = 0, twice = false, joined = false;
      if (bfs) {
        add([2, 3], s(null), `${from} has news, and nobody else knows it yet. Only one person speaks at a time. All others wait in a queue, and whoever is first in the queue speaks next.`, `The queue holds only <code>${from}</code>, at distance 0. <code>dist</code> remembers every node that has been found, and how far away it is.`);
        while (wait.length) {
          const n = wait[0], o = three(n, wait.concat(Object.keys(POS).filter(x => !(x in dist)))), all = near(links, n), F = all.filter(f => !(f in dist)), K = all.filter(f => f in dist), d = dist[n] + 1, far = `${d} ${d > 1 ? "steps" : "step"}`;
          let ask = (order.length === 1 || order.length === 4) && o.opts.length > 1 ? { q: { e: "Who speaks next?", c: "Which node leaves the queue next?" }, ...o, why: { e: `${n} is first in the queue: nobody who still waits heard the news earlier.`, c: `A queue is first in, first out: ${n} has waited longest.` } } : null;
          if (!ask && !joined && order.length > 1 && F.length && K.length) { joined = true; ask = { q: { e: `Now ${n} speaks to ${and(all)}. Who joins the queue?`, c: `${n} leaves the queue. Its neighbours are ${and(all)}. Which of them join the queue?` }, opts: [and(all), `Only ${and(F)}`, "Nobody"], a: 1, why: { e: `${knows(K)} the news already. Nobody joins twice, or the news would go round in circles.`, c: `${and(K)} ${K.length > 1 ? "are" : "is"} in <code>dist</code> already. A second way there can't be shorter, so it's ignored.` } }; }
          wait.shift(); order.push(n); for (const f of F) { dist[f] = d; wait.push(f); }
          const next = dist[n] > 1 && dist[n] > ring, who = next ? `Everyone ${ring} ${ring > 1 ? "steps" : "step"} away has spoken. Now it's the turn of those ${dist[n]} steps away, and ${n} is first.` : order.length === 1 ? `${n} speaks first.` : `${n} is first in the queue now and speaks.`; ring = dist[n];
          add(F.length ? [5, 6, 7, 8, 9, 10, 11] : [5, 6, 7, 8], s(n, F), `${who} ${F.length ? `${K.length && !next ? `${knows(K)} the news already, so only ${joins(F)}` : joins(F)} the end of the queue: ${far} from ${from}.` : K.length ? `${K.length > 1 ? "All the friends here know" : "The only friend here knows"} the news already, so nobody joins the queue.` : "No line leads on from here, so nobody hears it."}`,
            `<code>popleft()</code> takes the oldest node, <code>${n}</code>. ${F.length ? `New: ${and(F.map(f => `<code>${f}</code>`))}, at distance ${d}. ${order.length === 1 ? "They are marked <b>when they join the queue</b>, so nobody joins twice." : ""}` : K.length ? `Every neighbour is already in <code>dist</code>, so nothing is added.` : "It has no neighbours, so the loop does nothing."}`, ask);
        }
      } else {
        add([2, 3, 4], s(null), `${from} has news, and nobody else knows it yet. The names of those who wait go on a list. This time the newest name goes first, not the oldest.`, `The stack holds only <code>${from}</code>. Whatever is put on top last comes off first.`);
        while (wait.length) {
          const n = wait[wait.length - 1], fresh = !seen.includes(n), o = three(n, [...new Set([...wait].concat(Object.keys(POS).filter(x => !seen.includes(x))))]);
          const ask = fresh && (order.length === 1 || order.length === 3) && o.opts.length > 1 ? { q: { e: "Who speaks next?", c: "Which node leaves the stack next?" }, ...o, why: { e: `${n} is the newest name on the list. So you follow one chain before you go back.`, c: `A stack is last in, first out: ${n} is on top.` } } : null;
          wait.pop();
          if (!fresh) { add([5, 6, 7, 8], s(n), `${n}'s name is on the list ${twice ? "once more" : "a second time, put there by another friend"}. But ${n} has spoken already, so you cross it out.`, `<code>${n}</code> is already in <code>seen</code>: it was put on the stack twice, by two neighbours.`); twice = true; continue; }
          seen.push(n); order.push(n);
          const F = near(links, n).filter(f => !seen.includes(f)).reverse(), top = F[F.length - 1]; wait.push(...F);
          add(F.length ? [5, 6, 7, 9, 10, 11, 12, 13] : [5, 6, 7, 9, 10, 11], s(n, F), `${order.length === 1 ? `${n} speaks first.` : `${n} is the newest name, so ${n} speaks.`} ${F.length ? `${and(F.slice().reverse())} ${F.length > 1 ? "haven't" : "hasn't"} spoken yet and ${F.length > 1 ? `go on the list, with ${top} on top` : "goes on top of the list"}.` : wait.length ? "Every friend here has spoken, so this chain ends. Go back to the newest name that still waits." : "Nobody here is left to tell."}`,
            `<code>pop()</code> takes the newest node, <code>${n}</code>. ${F.length ? `${F.length > 1 ? "Its unseen neighbours are" : "Its unseen neighbour is"} pushed${F.length > 1 ? ` in reverse, so <code>${top}</code> ends up` : " and lies"} on top.` : "It has no unseen neighbours, so the search goes back to whatever is on the stack."}`, ask);
        }
      }
      const miss = Object.keys(POS).filter(n => !order.includes(n));
      const fewest = bfs && !miss.length && order.length > 3 ? { q: { e: `${order[order.length - 1]} heard it last, after ${dist[order[order.length - 1]]} steps. Could another way have been shorter?`, c: `dist["${order[order.length - 1]}"] is ${dist[order[order.length - 1]]}. Could there be a shorter path?` }, opts: [{ e: "Yes, if somebody else had spoken first", c: "Yes, with another order of the edges" }, { e: "No, everyone closer had spoken before", c: "No, all closer nodes came before it" }], a: 1, why: { e: "The queue lets everyone who is closer speak first. So if there were a shorter way, the news would have come that way.", c: "The queue takes nodes in order of distance. So a shorter path would have been found earlier." } } : null;
      add(bfs ? [5, 12] : [5, 14], Object.assign(s(null), { done: true }), miss.length ? `Nobody is waiting any more, so it's over. ${and(miss)} never ${miss.length > 1 ? "hear" : "hears"} the news, because no chain of friends leads there.` : bfs ? "The queue is empty: everyone knows. Those who are close always spoke first. So the number under each name is the smallest number of steps possible." : `The list is empty: everyone knows. The news followed one chain after the other. So the order doesn't tell you who is close to ${from}.`,
        `Returns <code>[${order.join(", ")}]</code>. ${miss.length ? `${and(miss)} can't be reached. ` : ""}Every node and edge is looked at once: O(V + E).${bfs ? " In a graph without weights, <code>dist</code> holds shortest paths." : ""}`, fewest);
      return order;
    },
    draw(s, { inp, code }) {
      const bfs = inp.mode === "bfs", heard = n => s.order.includes(n), W = new Set(s.wait);
      return [
        { t: "graph", h: 236, mw: 500, can: code ? "Press a node or an edge" : "Press a person or a line", alt: "Eight people and who knows whom", nodes: Object.entries(POS).map(([k, [x, y]]) => ({ k, x, y, v: k, r: 21, tap: "n" + k, lbl: "Start with " + k, sub: bfs && k in s.dist ? (code ? "d=" + s.dist[k] : s.dist[k] === 0 ? "start" : s.dist[k] + (s.dist[k] === 1 ? " step" : " steps")) : undefined, cls: k === s.now ? "on" : s.done && !heard(k) ? "bad" : heard(k) ? "seen" : W.has(k) ? "wait" : "" })),
          edges: ALL.map(e => { const [a, b] = e.split("-"), cut = !inp.links.includes(e); return { a, b, tap: "e" + e, lbl: `${a} and ${b}: ${cut ? "not linked, press to link" : "linked, press to cut"}`, cls: cut ? "dim" : s.now && ((a === s.now && s.fresh.includes(b)) || (b === s.now && s.fresh.includes(a))) ? "on" : "" }; }) },
        { t: "list", kind: bfs ? "queue" : "stack", half: true, cap: bfs ? (code ? "queue (front on the left)" : "The queue: first come, first served") : (code ? "stack (top first)" : "The list: newest name on top"), items: s.wait.map((v, i) => ({ v, k: v + (bfs ? "" : s.wait.slice(0, i).filter(x => x === v).length), cls: s.fresh.includes(v) ? "seen" : "" })), empty: code ? "empty" : "nobody" },
        { t: "list", kind: "plain", half: true, more: true, cap: code ? "order" : "Have spoken", items: s.order.map(v => ({ v, cls: v === s.now ? "on" : "" })), empty: code ? "[]" : "nobody yet" },
      ];
    },
    tap(k, s, inp) {
      if (k[0] === "n") inp.from = k.slice(1);
      else { const e = k.slice(1); inp.links = inp.links.includes(e) ? inp.links.filter(x => x !== e) : ALL.filter(x => x === e || inp.links.includes(x)); }
      return { inp };
    },
    goals: [
      { n: { e: "Ana has the news. Cut just one line, so that it never gets to Hana", c: "Remove one edge so that Hana can't be reached from Ana" }, ok: x => x.end && x.inp.from === "Ana" && !x.result.includes("Hana") && x.inp.links.length === ALL.length - 1, by: { inp: { mode: "bfs", from: "Ana", links: ALL.filter(e => e !== "Fay-Hana") } },
        hint: { e: "Count the lines that end at Hana.", c: "Count the edges at Hana." }, how: { e: "It cuts the line between Fay and Hana. It's the only line to Hana, so without it no chain of friends gets there.", c: "It removes Fay-Hana. Hana has no other edge, so without it no path leads there and BFS never puts Hana in the queue." } },
      { n: { e: "Find somebody whose news gets to everyone in 3 steps or fewer", c: "Find a start from which every node has dist ≤ 3" }, ok: x => x.end && x.inp.mode === "bfs" && x.result.length === 8 && Math.max(...Object.values(x.s.dist)) <= 3 && x.inp.from !== "Ana", by: { inp: { mode: "bfs", from: "Ben", links: ALL } },
        hint: { e: "Somebody in the middle of the picture is closer to everyone than somebody at the edge.", c: "Try a node in the middle, and read the largest dist." }, how: { e: "It starts with Ben, in the middle. Ana, Cho and Dev hear it after 1 step, Gus, Eli and Fay after 2, and Hana after 3.", c: "It starts at Ben. Distance 1: Ana, Cho, Dev. Distance 2: Gus, Eli, Fay. Distance 3: Hana. So the largest dist is 3." } },
      { n: { e: "Let the newest name go first, and follow one chain after the other to the end", c: "Run DFS to the end" }, ok: x => x.end && x.inp.mode === "dfs", by: { inp: { mode: "dfs", from: "Ana", links: ALL } },
        hint: { e: "Under \"Spread\", choose \"One chain at a time\".", c: "Under \"Search\", choose \"DFS (stack)\"." }, how: { e: "It chooses \"One chain at a time\". Now the newest name speaks first, so Gus, a friend of Ana's, has to wait until the very end.", c: "It switches to DFS. The stack gives back the newest node first, so Gus, a neighbour of Ana, is popped last." } },
    ],
    think: ["Look for <b>things and links between them</b>: people, places, web pages, tasks. That's a graph.", "\"Fewest steps\" or \"closest\" means BFS. \"Is there any way\", \"go all the way\", \"undo and try another\" means DFS.", "Always remember who has been visited, or two friends will send you back and forth for ever."],
    life: ["\"2nd\" and \"3rd\" next to a name on a professional network: that's the BFS distance.", "Walking a maze with a hand on one wall follows one path to its end, like DFS.", "Search engines find new pages by following links, page after page."],
    map: [["A person", "A node"], ["A line: two people who know each other", "An edge"], ["The queue of people waiting to speak", "The queue (BFS)"], ["The newest one speaks first", "The stack (DFS)"], ["\"I've heard it already\"", "<code>friend in dist</code> or <code>in seen</code>"]],
    limit: "Real news spreads from many people at the same moment. The program handles one person at a time, and the queue is what makes the result come out in rings.",
    pre: "from collections import deque",
    py: ({ mode, from, links }) => `${mode}(${JSON.stringify(Object.fromEntries(Object.keys(POS).map(n => [n, near(links, n)])))}, "${from}")`,
  });
})();
// ==== dsa.tree ====
// Binary trees: one walk through a museum, where the job decides at which moment a room counts (preorder, inorder, postorder), and a queue for level order.
(() => {
  // places are numbered like a heap: 1 is the entrance, the doors of i lead to 2i (left) and 2i + 1 (right)
  const NAME = [, "Hall", "Dinos", "Lions", "Boats", "Fish", "Jets", "Nests", "Art", "Cars", "Eggs", "Gems", "Ice", "Kites", "Maps", "Owls"];
  const START = [1, 2, 3, 4, 5, 7, 10], N = i => NAME[i], T = i => i === 1 ? "the Hall" : NAME[i], T1 = i => i === 1 ? "The Hall" : NAME[i], C = i => `<code>${NAME[i]}</code>`;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const level = i => Math.floor(Math.log2(i)), deepest = rooms => Math.max(...rooms.map(level)) + 1;
  const orders = has => { const pre = [], ino = [], post = [], go = i => { if (!has(i)) return; pre.push(i); go(2 * i); ino.push(i); go(2 * i + 1); post.push(i); }; go(1); return { pre, in: ino, post }; };
  // a question whose options are rooms: the right one and up to two others, mixed (in ABC order, inorder would always have the first one right)
  const rooms3 = (right, others, q, why) => { const o = [right, ...new Set(others.filter(i => i && i !== right))].slice(0, 3).sort((a, b) => a * 7 % 16 - b * 7 % 16); return o.length < 2 ? null : { q, opts: o.map(N), a: o.indexOf(right), why }; };
  const dfs = (name, body) => `def ${name}(node, out):\n    if node:\n${body.map(l => "        " + l).join("\n")}\n    return out`;
  const LEVEL = R`def level_order(root):
    levels = []
    queue = deque([root] if root else [])
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.name)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        levels.append(level)
    return levels`;
  const FN = { pre: "preorder", in: "inorder", post: "postorder" };

  function walk({ mode, rooms }, add) {
    const has = i => rooms.includes(i), left = i => has(2 * i), right = i => has(2 * i + 1), kids = i => [2 * i, 2 * i + 1].filter(has), leaf = i => !kids(i).length;
    const f = FN[mode], ord = orders(has)[mode], all = orders(has), out = [], stack = []; let deep = 0, backs = 0, darkAsk = false;
    const s = now => ({ now, stack, out, done: false }), top = () => stack[stack.length - 1];
    const [lnL, lnR] = { pre: [4, 5], in: [3, 5], post: [3, 4] }[mode], END = 6;
    const later = () => ord.filter(i => !out.includes(i));
    add(null, s(null), {
      pre: "The museum is dark. The guard stands outside the Hall. The rule: always the left door first, and go back only when a room has no new door.",
      in: "The guard wants a list of all the rooms from left to right, the way they lie on the plan. The guard always takes the left door first.",
      post: "The museum closes. All the lights are on, and the guard has to turn them off without ever walking back through the dark.",
    }[mode], `<code>${f}(root, [])</code> is about to start at ${C(1)}. ` + {
      pre: "Preorder handles a node <b>before</b> its children: good for copying, printing or saving a tree.",
      in: "Inorder handles a node <b>between</b> its left and right side. Its main use: in a binary search tree it gives sorted order.",
      post: "Postorder handles a node <b>after</b> its children: for a height, a size, or deleting a tree.",
    }[mode]);
    // the first question of a run, asked before anybody moves
    const first = () => mode === "in" ? (left(1) ? rooms3(ord[0], [1, 2, all.pre[all.pre.length - 1]], { e: "Which name will be the first on the list?", c: "Which name does inorder append first?" }, { e: `Keep taking the left door until there is none: that room is ${N(ord[0])}. Nothing lies further left.`, c: `The left call comes before <code>append</code>, so the calls run down the left side to ${N(ord[0])}, which has no left child.` }) : null)
      : mode === "post" ? rooms3(1, [all.pre[all.pre.length - 1], all.post[0]], { e: "Which light will be the last to go off?", c: "Which name does postorder append last?" }, { e: "Every way out leads through the Hall, so its light is needed until the very end.", c: "The root appends itself only after both of its calls have returned." }) : null;
    const trap = ord.find(i => right(i) && left(2 * i + 1)) || ord.find(right);   // where "the next room on the right" goes wrong

    function visit(i, via) {
      const p = i >> 1, isL = i % 2 === 0, now = [...via, 2];
      const way = i === 1 ? "Into the Hall." : isL ? `Through the left door of ${T(p)} into ${N(i)}.` : left(p) ? `The left side of ${T(p)} is done, so now take its right door into ${N(i)}.` : `${T1(p)} has no left door, so take its right door into ${N(i)}.`;
      let ask = i === 1 ? first() : null;
      if (mode === "pre" && i === 2 && right(1)) ask = rooms3(2, [3, all.pre[2]], { e: "The light in the Hall is on. Which light goes on next?", c: "Hall is in <code>out</code>. Which name is appended next?" }, { e: "The guard always takes the left door first, and turns on the light in the very next room.", c: "The next line is the call for <code>node.left</code>, and that call starts with its own <code>append</code>." });
      if (mode === "pre" && backs && !darkAsk && later().length > 1) { darkAsk = true; ask = rooms3(i, [3, ...later()], { e: `The guard is back in ${T(p)}. Which light goes on next?`, c: `The top of the stack is ${N(p)} again. Which name is appended next?` }, { e: `${T1(p)} still has a door nobody has used. The guard goes back only as far as needed.`, c: `${N(p)}'s call goes on with its next line, <code>node.right</code>. Calls further down the stack have to wait.` }); }
      if (mode === "pre" && darkAsk && !ask && isL && right(p) && p !== 1) ask = rooms3(i, [i + 1, 2 * i + 1].filter(has), { e: `The light in ${T(p)} is on, and ${T(p)} has two doors. Which light goes on next?`, c: `${N(p)} is in <code>out</code> and has two children. Which name is appended next?` }, { e: `The left door always comes first, and it leads to ${N(i)}.`, c: `The call for <code>node.left</code> comes first, and it starts by appending ${N(i)}.` });
      if (mode === "in" && !isL && p === trap) { const t = left(i); ask = rooms3(ord[out.length], [i, p >> 1, 3, 1, 2 * i].filter(j => has(j) && !out.includes(j)), { e: `${T1(p)} is on the list. Which name comes next?`, c: `${N(p)} has just been appended. Which name is next?` }, t ? { e: `${N(i)} is the next room, but it has a left door of its own. What lies behind that door comes first.`, c: `The call for ${N(i)} starts with its own left call, so ${N(ord[out.length])} is appended before ${N(i)}.` } : { e: `${N(i)} has no left door, so nothing comes before it.`, c: `${N(i)} has no left child, so its call appends ${N(i)} at once.` }); }
      if (mode === "post" && !isL && left(p) && !darkAsk) { darkAsk = true; ask = { q: { e: `The left side of ${T(p)} is dark. What does the guard do next?`, c: `The left call of ${N(p)} has returned. What happens next?` }, opts: [{ e: `Turn off the light in ${T(p)}`, c: `Append ${N(p)}` }, { e: `Go through the right door of ${T(p)}`, c: `Start the call for ${N(p)}'s right child` }], a: 1, why: { e: `Behind the right door the lights are still on, and the way back from there leads through ${T(p)}.`, c: "<code>append</code> comes after both calls, so both have to return first." } }; }
      stack.push({ i, went: "" }); deep = Math.max(deep, stack.length);
      const call = `<code>${f}(${N(i)})</code> goes on top of the stack.`;
      if (mode === "pre") { out.push(i); add([...now, 3], s(i), `${way} ${out.length < 3 ? "The light goes on first, before any other door." : "Light on, then look for the next door."}`, `${call} Its first line is <code>append</code>, so ${N(i)} goes into <code>out</code> right away.`, ask); }
      else if (mode === "in" && !left(i)) { out.push(i); add([...now, 3, 4], s(i), `${way} It has no left door, so nothing comes before it: ${T(i)} goes on the list.`, `${call} <code>node.left</code> is None, so that call returns at once and ${N(i)} is appended.`, ask); }
      else if (mode === "in") add(now, s(i), `${way} There is a left door here, and what lies behind it goes on the list first. So ${T(i)} has to wait.`, `${call} Its left call comes before <code>append</code>, so ${N(i)} waits.`, ask);
      else add(now, s(i), leaf(i) ? `${way} There are no more doors here.` : `${way} The light stays on${out.length ? " for the way back." : ": the guard has to come back this way."}`, `${call} ${leaf(i) ? "Both children are None, so there is nothing to wait for." : `<code>append</code> comes after both calls, so ${N(i)} waits for its children.`}`, ask);

      if (left(i)) { top().went = "l"; visit(2 * i, [lnL]); }
      if (right(i)) { top().went = "r"; visit(2 * i + 1, left(i) ? [lnR] : mode === "in" ? [lnR] : [lnL, lnR]); }

      // the end of this room
      const tail = right(i) ? [] : left(i) || mode === "in" ? [lnR] : [lnL, lnR];
      if (mode === "post") {
        const q = out.length === 0 && i !== 1 ? rooms3(i, [1, p], { e: `The guard is in ${N(i)}, and every light is still on. Which one can go off first?`, c: `${stack.length} calls are open. Which one appends first?` }, { e: `The rooms on the way back still need light. Only ${N(i)} is never crossed again.`, c: `The top of the stack finishes first. All the others wait inside one of their own calls.` }) : null;
        stack.pop(); out.push(i);
        add([...tail, 5, ...(i === 1 ? [] : [END])], Object.assign(s(i === 1 ? null : p), { just: i }), `${leaf(i) ? `Nothing lies behind ${T(i)}` : kids(i).length > 1 ? `Both sides of ${T(i)} are dark` : `Everything behind ${T(i)} is dark`}, so nobody has to cross it again. Light off${i === 1 ? "." : `, and back to ${T(p)}.`}`, `${leaf(i) ? "Both children are None" : "The calls for its children have returned"}, so ${N(i)} is appended. Then its call returns and leaves the stack.`, q);
      } else if (i !== 1) {
        stack.pop(); backs++;
        const over = leaf(i) ? `${N(i)} has no more doors.` : `Everything behind ${N(i)} is done.`, ret = `${leaf(i) ? `${N(i)} has no children, so its` : `The`} call <code>${f}(${N(i)})</code> returns and leaves the stack.`;
        if (mode === "in" && isL) {
          const q = p === 1 && right(1) ? rooms3(1, [3, all.in[all.in.indexOf(1) + 1], all.in[all.in.length - 1]], { e: `Everything on the left of the Hall is on the list. Which name comes next?`, c: `The left call of the root returns. Which name is appended next?` }, { e: "The Hall lies between its left side and its right side, so now it's the Hall's turn.", c: "Inorder is left, node, right. The left part is done, so the node itself is next." }) : null;
          out.push(p); add([...tail, END, 4], s(p), `${over} Back in ${T(p)}: all rooms to its left are on the list, so now ${T(p)} goes on it.`, `${ret} ${N(p)} continues with its next line, <code>append</code>.`, q);
        } else add([...tail, END], s(p), `${over} Walk back to ${T(p)}.`, `${ret} ${N(p)} goes on where it stopped.`);
      }
      return tail;
    }
    const tail = visit(1, []), n = rooms.length, names = ord.map(N);
    const e = { pre: n === 1 ? "The one light is on. Without other rooms there is nowhere to go." : `All ${n} lights are on, and every room came before the rooms behind it.`, in: n === 1 ? "One room, so one name on the list." : `All ${n} names are on the list, from left to right. That is ABC order, because this museum puts earlier names further left.`, post: n === 1 ? "The one light is off, and the guard goes home." : `All ${n} lights are off. Every room came after the rooms behind it, so the Hall came last.` }[mode];
    add(mode === "post" ? [END] : [...tail, END], Object.assign(s(null), { stack: [], done: true }), e,
      `Returns <code>[${names.join(", ")}]</code>. ${mode === "in" && n > 1 ? "It is sorted because this tree is a search tree (left &lt; node &lt; right); other trees give no such order. " : ""}${n === 1 ? "One node: its two calls for None return at once." : `O(n) time. At most ${deep} nodes had an open call at once, which is the height of the tree: O(h) memory.`}`);
    return names;
  }

  function rounds({ rooms }, add) {
    const has = i => rooms.includes(i), kids = i => [2 * i, 2 * i + 1].filter(has), queue = [1], levels = [], out = []; let wide = 1, asked = false;
    const s = (now, fresh = []) => ({ now, fresh, queue, levels, out, done: false }), byRow = rooms.slice().sort((a, b) => a - b), last = byRow[byRow.length - 1], n1 = rooms.filter(i => level(i) === level(last)).length, P = orders(has).pre;
    add([2, 3], s(null), "Visitors are coming. The guard opens the rooms nearest to the entrance first, and writes down which doors come next.", `The queue holds only the root, ${C(1)}.`);
    while (queue.length) {
      const n = queue.length, d = levels.length;
      add([...(d ? [13] : []), 4, 5, 6], s(null), d ? `Round ${d + 1}: the waiting list now holds exactly the rooms that are ${["", "one door", "two doors", "three doors"][d]} away from the Hall. Open ${n > 1 ? `these ${n}` : "this one"} before any room further in.` : "Round 1: only the Hall is on the waiting list, because everybody comes in there.",
        d ? `The queue now holds exactly level ${d + 1}. <code>len(queue)</code> is ${n}, so the loop takes ${n} ${n > 1 ? "nodes" : "node"} and stops before the next level.` : "Level 1 is the root alone: <code>len(queue)</code> is 1.",
        !d && rooms.length > 2 ? rooms3(last, [P[P.length - 1], 1, 3], { e: "Which room will be the last to open?", c: "Which node leaves the queue last?" }, { e: `No room is more doors away from the Hall than ${N(last)}, ${n1 > 1 ? "and in its row it's the one furthest to the right" : "and it is alone in its row"}.`, c: `${N(last)} is the last node, from left to right, on the deepest level.` }) : null);
      levels.push([]);
      for (let k = 0; k < n; k++) {
        const others = queue.slice(1), i = queue.shift(), K = kids(i); let q = null;
        if (!asked && K.length && others.length) { asked = true; q = { q: { e: `${N(i)} opens next. ${K.length > 1 ? `Behind it are ${K.length} more rooms` : "Behind it is one more room"}. Where on the waiting list ${K.length > 1 ? "do they" : "does it"} go?`, c: `${N(i)} is taken next. Where ${K.length > 1 ? "do its children" : "does its child"} go?` }, opts: [{ e: `To the front, before ${N(others[0])}`, c: `To the front, before ${N(others[0])}` }, { e: `To the end, after ${N(others[others.length - 1])}`, c: `To the back, after ${N(others[others.length - 1])}` }], a: 1, why: { e: `${N(others[0])} is nearer to the entrance than anything behind ${N(i)}, so it must not be pushed back.`, c: "A queue is first in, first out. That is what keeps the levels apart." } }; }
        queue.push(...K); levels[d].push(i); out.push(i); wide = Math.max(wide, queue.length);
        add([...(k ? [6] : []), 7, 8, 9, ...(has(2 * i) ? [10] : []), 11, ...(has(2 * i + 1) ? [12] : [])], s(i, K), `${T1(i)} is first on the waiting list, so it opens now. ${K.length ? `Its ${K.length > 1 ? "doors lead" : "door leads"} to ${and(K.map(N))}, which ${K.length > 1 ? "go" : "goes"} to the end of the list.` : "It has no doors further in."}`,
          `<code>popleft()</code> gives ${C(i)}. ${K.length ? `Its ${K.length > 1 ? "children join" : "child joins"} at the back: ${and(K.map(C))}.` : "It has no children, so nothing is added."}`, q);
      }
    }
    const n = rooms.length;
    add([13, 4, 14], Object.assign(s(null), { done: true }), n === 1 ? "The one room is open. There are no others." : `All ${n} rooms are open, in ${levels.length} rounds. Nobody had to pass a closed room, and the waiting list never had more than ${wide} ${wide > 1 ? "rooms" : "room"} on it.`,
      `Returns ${levels.length} ${levels.length > 1 ? "levels" : "level"}. O(n) time. The queue never held more than ${wide} ${wide > 1 ? "nodes" : "node"}: O(w) memory, where w is the widest level.`);
    return levels.map(L => L.map(N));
  }

  const FULL = Array.from({ length: 15 }, (_, k) => k + 1);
  PLAY({
    id: "dsa.tree",
    name: { e: "A walk through the museum", c: "Binary tree traversals" },
    aim: { e: "See how one walk gets to every node of a tree, and when each node gets its turn.", c: "Tell preorder, inorder, postorder and level order apart by when a node is handled." },
    link: { e: "A room is a node, and its doors lead to its children. Going deep behind one door before the next one opens is DFS. Opening the rooms row by row is BFS, the job \"Open up\".", c: "DFS finishes the left subtree before it starts the right one. The place of append decides the order. BFS uses a queue and reads the tree level by level." },
    story: ({ mode }) => ({ e: { pre: "A guard turns on the light in every room of a museum.", in: "A guard writes a list of all the rooms in a museum.", post: "A guard turns off the light in every room of a museum.", level: "A guard opens the rooms of a museum, the nearest ones first." }[mode] + " Each room has up to two doors further in, left and right.",
      c: "A room is a node with <code>name</code>, <code>left</code> and <code>right</code>. " + { pre: "<code>append</code> stands before both calls.", in: "<code>append</code> stands between the two calls.", post: "<code>append</code> stands after both calls.", level: "A queue decides which one is next." }[mode] }),
    task: ({ mode }) => ({ e: { pre: "Find out which light goes on next.", in: "Find out which name goes on the list next.", post: "Find out which light goes off next.", level: "Find out which room opens next." }[mode], c: "Say which node comes next in the result." }),
    press: { e: "Press a + to build a room. Press a room to take it away, with everything behind it.", c: "Press a + to add a node. Press a node to remove its whole subtree." },
    watch: ({ mode }) => mode === "level" ? { e: "The waiting list at the start of each round: how far from the Hall are its rooms?", c: "The queue each time <code>len(queue)</code> is read: on which level are its nodes?" }
      : { e: "When a room gets its number: before, between or after the rooms behind its doors.", c: "When a node gets its number: before, between or after the nodes of its two subtrees." },
    got: ({ mode }) => mode === "level" ? { e: "The rooms open in rounds: the Hall, then every room one door away, then two doors. New rooms always join the end of the waiting list, so a far room never opens before a near one.", c: "<code>popleft()</code> takes the node that has waited longest, and its children join at the back. So the tree is read level by level. Taking <code>len(queue)</code> nodes per round keeps the levels apart." }
      : { e: "One walk can do many jobs. It always goes in as deep as it can, left door first, and then back. Only the moment when a room gets its turn changes: " + { pre: "here it's on the way in.", in: "here it's between its left and its right side.", post: "here it's on the way out." }[mode],
        c: "Preorder, inorder and postorder make the same calls: first left, then right. Only the place of <code>append</code> changes. " + { pre: "Here it stands before both calls, so a parent comes before its children.", in: "Here it stands between the calls, so a node comes between its two subtrees.", post: "Here it stands after both calls, so a parent comes after its children." }[mode] },
    quiz: ({ mode }) => mode === "level" ? { q: { e: "You look for an emergency exit, as few doors away from the Hall as possible. With which walk can you stop at the first one you find?", c: "You want the smallest depth of a leaf. Which traversal may stop at the first leaf it meets?" },
      opts: [{ e: "Going in as deep as you can, then back", c: "preorder, which goes deep first" }, { e: "Opening the rooms in rounds", c: "level order, with a queue" }, { e: "With neither: you have to see every room", c: "None: all leaves have to be compared" }], a: 1,
      why: { e: "In rounds, every room that is closer has been opened before. So the first exit you meet can't be beaten. Going in deep first could lead you to one far away.", c: "<code>level_order</code> reads all nodes of one level before any deeper one. So the first leaf it meets has the smallest depth. A walk that goes deep first can meet a deep leaf first, so it has to go on." } }
      : { q: { e: "A new job for the guard: in every room, hang up a sign that says how many rooms lie behind it. When can that be done?", c: "<code>size(node)</code> returns how many nodes a subtree has. When does a node know its own size?" },
      opts: [{ e: "On the way in, before any other door", c: "Before the calls for its children" }, { e: "Between the left and the right side", c: "Between its left and its right call" }, { e: "On the way out, after both sides", c: "After both calls have returned" }], a: 2,
      why: { e: "The guard can only count rooms after seeing them. So a room with no more doors gets its sign first, and the Hall gets its sign last. A folder on a computer finds its size in the same way.", c: "It needs both results: <code>1 + size(node.left) + size(node.right)</code>. That is postorder: the node comes last. Height and \"is it balanced?\" work the same way." } },
    start: { mode: "pre", rooms: START },
    inputs: [{ k: "mode", n: { e: "The job", c: "Order" }, t: "pick", opts: [["pre", { e: "Lights on", c: "preorder" }], ["in", { e: "List", c: "inorder" }], ["post", { e: "Lights off", c: "postorder" }], ["level", { e: "Open up", c: "level" }]] }],
    turn: { inp: { mode: "pre", rooms: [1, 2, 3, 5, 6, 7, 13] }, e: "The same job in another museum. Some rooms have no left door this time. Which light goes on next?", c: "Preorder again, but on another tree: Dinos has no left child. Which node is appended next?" },
    tries: [
      { n: { e: "One long row of rooms", c: "Leaning to one side" }, inp: { mode: "post", rooms: [1, 2, 4, 8] } },
      { n: { e: "Only the Hall", c: "A single node" }, inp: { mode: "in", rooms: [1] } },
      { n: { e: "Every room there is", c: "A full tree" }, inp: { mode: "level", rooms: FULL } },
    ],
    random(r) { const L = [1]; for (let i = 2; i < 16; i++) if (L.includes(i >> 1) && r() < .68) L.push(i); return { mode: ["pre", "in", "post", "level"][Math.floor(r() * 4)], rooms: L }; },
    hint: { e: "Give the guard another job, and compare the numbers under the rooms.", c: "Choose another order, and compare the numbers under the nodes." },
    code: ({ mode }) => mode === "level" ? LEVEL : dfs(FN[mode], { pre: ["out.append(node.name)", "preorder(node.left, out)", "preorder(node.right, out)"], in: ["inorder(node.left, out)", "out.append(node.name)", "inorder(node.right, out)"], post: ["postorder(node.left, out)", "postorder(node.right, out)", "out.append(node.name)"] }[mode]),
    run: (inp, add) => inp.mode === "level" ? rounds(inp, add) : walk(inp, add),
    draw(s, { inp: { mode, rooms }, code }) {
      const has = i => rooms.includes(i), lv = mode === "level", open = (s.stack || []).map(f => f.i), nodes = [], edges = [];
      for (let i = 1; i < 16; i++) {
        const y = level(i), n = 2 ** y, there = has(i); if (!there && !has(i >> 1)) continue;
        const at = s.out.indexOf(i), x = 8 + 344 * (i - n + .5) / n;
        nodes.push(there ? { k: i, x, y: 22 + 66 * y, box: true, bw: y === 3 ? 40 : 54, v: N(i), sub: at < 0 ? undefined : at + 1, cls: i === s.now ? "on" : at >= 0 ? "seen" : open.includes(i) || (lv && s.queue.includes(i)) ? "wait" : "", tap: i > 1 ? "x" + i : undefined, lbl: `${N(i)}${at < 0 ? "" : ", number " + (at + 1)}. Press to remove it${2 * i < 16 && (has(2 * i) || has(2 * i + 1)) ? " with everything behind it" : ""}` } : { k: i, x, y: 22 + 66 * y, box: true, bw: 34, v: "+", cls: "dim", tap: "a" + i, lbl: `Add ${N(i)} behind ${N(i >> 1)}` });
        if (i > 1) edges.push({ a: i >> 1, b: i, cls: !there ? "dim" : lv ? (s.fresh.includes(i) ? "on" : "") : open.includes(i) ? "seen" : "" });
      }
      // the guard walks along: next to the room, on the side where there is space
      if (!code && !lv) { const i = s.now, y = i ? level(i) : 0, R = i && nodes.find(n => n.k === i), side = i % 2 ? -1 : 1; nodes.push({ k: "guard", pic: "worker", pw: !i ? 40 : y < 3 ? 32 : 26, ...(!i ? { x: 105, y: 24, v: "Guard" } : y < 3 ? { x: R.x + side * (i === 1 ? -48 : 44), y: R.y, v: "" } : { x: R.x + (i % 2 ? 9 : -9), y: R.y - 32, v: "" }) }); }
      if (!code && lv) nodes.push({ k: "guests", pic: "people", pw: 40, x: 105, y: 24, v: "Visitors" });
      const outCap = { pre: "The light is on in", in: "The list, left to right", post: "The light is off in", level: "Open, round by round" }[mode];
      return [
        { t: "graph", h: 256, mw: 520, can: code ? "Press a + to add, a node to remove it" : "Press a + to build, a room to remove it", cap: code ? "Under a node: its place in the result" : { pre: "The number says when its light went on", in: "The number is its place on the list", post: "The number says when its light went off", level: "The number says when it opened" }[mode], alt: "Rooms joined by doors, with the entrance at the top", nodes, edges },
        lv ? { t: "list", kind: "queue", half: true, cap: code ? "queue (front on the left)" : "Waiting list, first in line on the left", items: s.queue.map(i => ({ v: N(i), cls: s.fresh.includes(i) ? "seen" : "" })), empty: code ? "empty" : "nothing left to open" }
          : { t: "list", kind: "stack", half: true, more: !code, cap: code ? "call stack (top first)" : "The way back (exit at the bottom)", items: s.stack.map(f => ({ v: N(f.i), sub: f.i === s.now ? (code ? "running" : "here now") : f.went === "l" ? (code ? "in its left call" : "went left") : f.went === "r" ? (code ? "in its right call" : "went right") : undefined, cls: f.i === s.now ? "on" : "" })), empty: code ? "empty" : "not inside" },
        lv ? { t: "list", kind: "plain", half: true, more: true, cap: code ? "levels" : outCap, items: s.levels.map((L, k) => ({ k: "r" + k, v: L.map(N).join(", "), cls: L.includes(s.now) ? "on" : "" })), empty: code ? "[]" : "none yet" }
          : { t: "list", kind: "plain", half: true, more: true, cap: code ? "out" : outCap, items: s.out.map(i => ({ v: N(i), cls: i === (s.just || s.now) && i === s.out[s.out.length - 1] ? "on" : "" })), empty: code ? "[]" : "none yet" },
      ];
    },
    tap(k, s, inp) {
      const i = +k.slice(1), under = j => { while (j > i) j >>= 1; return j === i; };
      inp.rooms = k[0] === "a" ? [...inp.rooms, i].sort((a, b) => a - b) : inp.rooms.filter(j => !under(j));
      return { inp };
    },
    goals: [
      { n: { e: "List: make the Hall the 2nd name, with 4 rooms or more", c: "Inorder: get the root into 2nd place, with 4 nodes or more" }, ok: x => x.end && x.inp.mode === "in" && x.result.length >= 4 && x.result[1] === "Hall", by: { inp: { mode: "in", rooms: [1, 2, 3, 7] } },
        hint: { e: "The list goes from left to right. How many rooms may lie to the left of the Hall?", c: "How many nodes may the left subtree of the root have?" }, how: { e: "It leaves only Dinos on the left of the Hall. So one name comes before the Hall, and Lions and Nests come after it.", c: "The left subtree is only Dinos, so one name comes before Hall. Lions and Nests are in the right subtree and come after it." } },
      { n: { e: "Lights on or off: 7 rooms, but the guard is never more than 3 rooms deep", c: "A recursive walk over 7 nodes, with at most 3 on the call stack" }, ok: x => x.end && x.inp.mode !== "level" && x.inp.rooms.length === 7 && deepest(x.inp.rooms) <= 3, by: { inp: { mode: "post", rooms: [1, 2, 3, 4, 5, 6, 7] } },
        hint: { e: "Use both doors of every room before you build a fourth row.", c: "Fill each level before you start the next one." }, how: { e: "It fills three rows completely: 1 + 2 + 4 = 7 rooms. So the deepest rooms are only in the third row.", c: "It fills three levels: 1 + 2 + 4 = 7 nodes. The stack is never higher than the tree, so 3 calls at most." } },
      { n: { e: "4 rooms for which \"Lights on\" and \"List\" give the same order", c: "4 nodes for which preorder and inorder give the same result" }, ok: x => x.end && (x.inp.mode === "pre" || x.inp.mode === "in") && x.inp.rooms.length === 4 && x.inp.rooms.every(i => i === 1 || i % 2), by: { inp: { mode: "in", rooms: [1, 3, 7, 15] } },
        hint: { e: "\"List\" makes a room wait for its left side. What if there is no left side?", c: "Inorder waits for the left subtree. What if there is none?" }, how: { e: "It uses only right doors: Hall, Lions, Nests, Owls. No room has a left door, so no name has to wait, and both orders are the same.", c: "Every node has only a right child: Hall, Lions, Nests, Owls. With no left subtree, \"node, left, right\" and \"left, node, right\" agree." } },
    ],
    think: ["Ask: <b>when do I know enough about this node?</b> On the way in: preorder. Only after its children have answered: postorder.", "Trust the smaller answer. Suppose both sides are already solved: what is left to do here? That is the whole function.", "\"Row by row\", \"nearest\" or \"fewest steps down\" means a queue. \"Height\", \"size\" or \"path\" means going deep.", "Test with no node, one node, and a tree that leans to one side."],
    life: ["The size of a folder on a computer: the folders inside have to be measured first (postorder).", "A table of contents: a chapter, then its sections, then the next chapter (preorder).", "Deleting a folder: what is inside has to go before the folder itself (postorder)."],
    map: [["A room", "A node"], ["The left and the right door", "<code>node.left</code> and <code>node.right</code>"], ["No door", "<code>None</code>"], ["The rooms on the way back", "The call stack (the short calls for None are not drawn)"], ["Doing the job on the way in, in between, or on the way out", "Where the <code>append</code> line stands"], ["The waiting list of doors", "The queue in level order"]],
    limit: "Opening the nearest rooms first would make a real guard walk back and forth a lot. The program doesn't walk: the queue already holds every waiting node. And in a real museum doors can lead round in a circle. Then it's a graph, not a tree.",
    pre: "from collections import deque\nclass Node:\n    def __init__(self, name, left=None, right=None):\n        self.name, self.left, self.right = name, left, right",
    py: ({ mode, rooms }) => { const b = i => rooms.includes(i) ? `Node("${N(i)}", ${b(2 * i)}, ${b(2 * i + 1)})` : "None"; return mode === "level" ? `level_order(${b(1)})` : `${FN[mode]}(${b(1)}, [])`; },
  });
})();
// ==== dsa.arrays ====
{
// Arrays: market stalls side by side on a rented strip. Jump straight to a number, shift for a gap, move the whole row when the strip is full.
(() => {
  const MAX = 8, NEW = ["Nuts", "Soap", "Figs", "Milk", "Hats", "Jam", "Pies", "Kale", "Pots", "Toys", "Bags", "Rugs", "Caps", "Tins", "Oil"];
  const METRE = [40, 120, 80, 200, 160, 280, 240, 320], ADDR = [400, 640, 480, 800, 560, 880, 720, 960];   // where each new strip begins
  const start = (blk, C) => (C ? ADDR : METRE)[blk], size = C => C ? 8 : 5, spot = (s, j, C) => start(s.blk, C) + j * size(C);
  const c = x => `<code>${x}</code>`, times = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, stalls = n => times(n, "stall"), are = n => n === 1 ? "is" : "are";
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const len = s => s.items.length, next = s => NEW.find(x => !s.items.some(y => y && y.v === x)), at = s => Math.max(0, Math.min(s.at, len(s) - 1));
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const move = (s, n) => { s.log[s.log.length - 1].n += n; s.total += n; };
  const begin = (s, op, i, full) => { s.log.push({ k: s.log.length, op, i, n: 0, grew: full }); s.op = op; s.hot = []; s.next = null; s.full = false; s.just = false; };

  // the strip is full: rent another one and carry every stall over
  function grow(s, add, lines, more) {
    const n = len(s), to = more === "double" ? s.cap * 2 : s.cap + 1, x = next(s);
    s.full = true;
    add([...lines, 10, 11], s, `${x} wants to join, but ${s.cap === 2 ? "both" : `all ${s.cap}`} plots are taken. The ground right behind the row belongs to someone else.`, `${c("length")} equals ${c("capacity")}: the block is full. The memory right behind it is already used for something else.`);
    s.next = { blk: s.blk + 1, cap: to };
    add([23, 24], s, `So you rent a new strip with room for ${to}, somewhere else in town. The whole row has to go there: with a gap, you could no longer work out where a stall is.`, `${c(`allocate(${to})`)} finds a free block elsewhere. Putting only the new item there would break ${c("start + i * SIZE")}.`,
      ask(s, "full", { q: { e: `The strip is full and ${x} wants to join. What can you do?`, c: "The block is full, and the memory behind it is in use. What now?" }, opts: [{ e: `Put only ${x} on another street`, c: "Put only the new item elsewhere" }, { e: "Move the whole row to a longer strip", c: "Copy everything to a bigger block" }, { e: "Push the neighbours back a little", c: "Overwrite what comes behind" }], a: 1, why: { e: `If ${x} stood alone somewhere else, its number would lead you to the wrong place.`, c: "An array has to be one block without gaps. Otherwise the address can't be worked out from the index." } }));
    s.blk++; s.cap = to; s.next = null; s.full = false; s.hot = s.items.map(p => p.k); move(s, n); s.grown++; s.copied += n;
    add([25, 26], s, `${n === 2 ? "Both stalls have" : `All ${n} stalls have`} to move, just to make room for one more. ${more === "double" ? `But now ${times(to - n, "plot")} ${are(to - n)} free, so this won't happen again soon.` : "And with one extra plot, the next new stall will cause the same trouble."}`,
      `${times(n, "item")} copied: O(n). ${more === "double" ? "Because the capacity doubles, this gets rarer as the list grows, so an append costs O(1) on average." : "With only one extra cell, every append copies everything again: O(n) each time."}`);
  }
  function press(s, key, add, inp) {
    const n = len(s), i = at(s), mine = s.mine || key !== "i", end = (e, code) => mine ? [e, code] : [`${e} In between, many have to make room. At the end of the row, with a free plot, nobody does.`, `${code} An append with room to spare copies nothing.`];
    if (key[0] === "r") {
      const k = key.slice(1), j = k === "last" ? n - 1 : k === "1" ? Math.min(1, n - 1) : s.items.findIndex(p => p.k === k);
      if (j < 0) return;
      const q = j > 1 ? ask(s, "read", { q: { e: `You want stall number ${j}. How many stalls do you have to look at on the way?`, c: `read(${j}): how many items does the computer look at before index ${j}?` }, opts: [{ e: `${j === 2 ? "Both stalls" : `All ${j}`} that come before it`, c: `The ${j} before it` }, { e: "None", c: "None" }, { e: "Half of them", c: "Half of them" }], a: 1, why: { e: "Every stall is equally wide, so the number alone tells you which metre to walk to.", c: "One multiplication and one addition give the address. The items before it are never touched." } }) : null;
      begin(s, "read", j); s.at = j; s.hot = [s.items[j].k]; s.ops.push("r" + j);
      add([8, 6], s, j ? `${times(j, "stall")} of ${size()} metres ${j === 1 ? "comes" : "come"} before it, so stall ${j} begins at metre ${spot(s, j)}. You walk straight there. ${n > 4 && j === n - 1 ? "The last one is as easy as the first." : "Nobody has to move."}` : `Nothing comes before the first stall. That's why its number is 0: it begins right at the start of the strip.`,
        j ? `${c(`address(${j})`)} is ${start(s.blk, 1)} + ${j} × 8 = ${spot(s, j, 1)}. One small sum, however long the array is: O(1).` : `${c("address(0)")} is the start itself. The index says how many items come before, so it begins at 0.`, q);
    } else if (key === "a" || key === "f" || key === "i") {
      const app = key !== "i", j = app ? n : i, x = next(s), full = n === s.cap, C = app ? [17] : [];
      if (n >= MAX || !app && !n) return;
      begin(s, app ? "append" : "insert", j, full); s.at = j; s.ops.push(app ? "a" + x : "i" + j + x);
      if (full) grow(s, add, C, inp.grow);
      const k = "n" + s.made++;
      if (!app) {
        const last = s.items[n - 1].v, sh = n - j;
        s.items.push(null); s.items[n] = s.items[n - 1]; s.items[n - 1] = null; s.hot = [s.items[n].k]; move(s, 1);
        const q = sh > 1 ? ask(s, "shift", { q: { e: `${x} wants plot ${j}, where ${s.items[j] ? s.items[j].v : last} is now. Which stall has to move first?`, c: `insert(${j}, "${x}"): which item is copied first?` }, opts: [{ e: `${s.items[j].v}, on plot ${j}`, c: `Index ${j}` }, { e: `${s.items[0].v === s.items[j].v ? "All at the same moment" : s.items[0].v + ", at the front"}`, c: j ? "Index 0" : "All at the same moment" }, { e: `${last}, at the end`, c: `Index ${n - 1}, the last` }], a: 2, why: { e: "Only the last one has a free plot next to it. When it has moved, the one before it can follow.", c: "The loop counts down. Starting at the front would write over the next item before it was saved." } }) : null;
        add(full ? [12, 13] : [10, 12, 13], s, `${last} moves first, because only the end has a free plot beside it.${sh > 1 ? ` The plot it leaves is free for the one before.` : ""}`, `The loop starts at the end: index ${n - 1} is copied to ${n}. Going forwards, it would write over items it still needs.`, q);
        if (sh > 1) {
          const L = s.items.slice(j, n - 1); s.hot = L.map(p => p.k); s.items.splice(j, 0, null); s.items.splice(n, 1); move(s, sh - 1);
          add([12, 13], s, `Then ${and(L.map(p => p.v).reverse())}, ${sh > 2 ? "one after the other" : "one plot along"}. ${j ? `${stalls(j)} before the gap ${j === 1 ? "stays" : "stay"} in place.` : "New at the front means that every single one moves."}`, j ? `${times(sh, "item")} shifted, all with an index of ${j} or more. The further forward you insert, the more has to move: O(n).` : `All ${sh} items shifted. Index 0 is the slowest place to insert: O(n).`);
        }
      }
      s.items[j] = { k, v: x }; s.hot = [k]; s.at = j; s.just = true;
      const L = s.log[s.log.length - 1], roof = n + 1 === MAX ? { e: " Eight stalls fill the picture. Take one out to go on.", c: " Eight is the most this picture can show." } : null;
      const q2 = app && !full && inp.grow === "double" ? ask(s, "cheap", { q: { e: `Now ${x} joins at the end. How many of the ${n} stalls have to move this time?`, c: `append("${x}") with room to spare: how many items are copied?` }, opts: [{ e: `All ${n} of them`, c: `All ${n}` }, { e: "Only the last one", c: "Only the last item" }, { e: "None of them", c: "None" }], a: 2, why: { e: s.grown ? "The longer strip still has free plots. The big move paid for these too." : "The plot behind the last stall is free, so nobody is in the way.", c: "Length is below capacity, so nothing grows. Only one cell is written." } }) : null;
      const T = app ? end(full ? `${x} opens on plot ${j}. This one new stall made ${n === 1 ? "another one" : n + " others"} move.` : key === "f" ? `${x} opens on plot ${j}, the first free one. Leaving a gap isn't allowed. Nobody had to move.` : `${x} opens on the next free plot. Nobody had to move.`, full ? `The item is written to address ${spot(s, j, 1)}. This append was O(n), but only because the block was full.` : `There was room, so one cell is written at address ${spot(s, j, 1)}: O(1).`)
        : end(`${x} opens on plot ${j}. That took ${times(L.n, "move")}, and now ${n - j === 1 ? "one stall has a new number" : `${n - j} stalls have new numbers`}.`, `${c(`"${x}"`)} is written to address ${spot(s, j, 1)}. ${times(L.n, "item")} moved for one insert${full ? `: ${n} copied and ${n - j} shifted` : ""}.`);
      add(app && !full ? [17, 10, 14, 6, 15] : [14, 6, 15], s, T[0] + (roof ? roof.e : ""), T[1] + (roof ? roof.c : ""), q2);
    } else {
      if (!n) return;
      const x = s.items[i].v, sh = n - 1 - i; begin(s, "delete", i); s.ops.push("d" + i); s.at = i;
      const L = s.items.slice(i + 1), done = () => { if (s.at >= len(s)) s.at = Math.max(0, len(s) - 1); };
      if (!sh) { s.items.pop(); done(); add([19, 21], s, `${x} was the last in the row. It leaves, and nobody has to move.${s.items.length ? "" : " Your market is empty, but the strip is still rented."}`, `Nothing comes after index ${i}, so the loop doesn't run. Removing the last item is O(1).`); return; }
      s.items[i] = null;
      add([19], s, `${x} leaves, and there's a gap in the row. With a gap, the numbers and the metres would no longer fit together.`, `The items after index ${i} have to close the gap, or ${c("address(i)")} would point at the wrong item.`);
      s.items.splice(i, 1); s.hot = L.map(p => p.k); move(s, sh); done();
      add([20, 21], s, `${and(L.map(p => p.v))} ${sh === 1 ? "moves" : "move"} up by one. ${sh === 1 ? "That's one move" : `That's ${sh} moves`} for one stall that left. The plot at the end is free now, and still yours.`, `${times(sh, "item")} shifted to the left: O(n). ${c("length")} drops by one, while ${c("capacity")} stays ${s.cap}.`,
        ask(s, "gap", { q: { e: `${x} has left a gap. What happens now?`, c: `delete(${i}): what happens to the items after it?` }, opts: [{ e: "Everyone behind it moves up", c: "Each moves one to the left" }, { e: "The gap stays until someone wants it", c: "The cell stays empty" }, { e: `${L[L.length - 1].v} from the end fills it`, c: "The last item fills it" }], a: 0, why: { e: "Then the order stays the same, and every number still leads to the right metre.", c: "An array keeps its order and has no gaps. Filling the gap with the last item is faster, but it changes the order." } }));
    }
  }
  const outOf = s => [s.blk, s.cap, s.items.map(p => p.v), s.total];
  const replay = (inp, acts) => { const s = fresh(inp); for (const k of SCRIPT.concat(acts)) press(s, k, () => {}, inp); return s.ops; };
  const fresh = inp => ({ items: inp.items.map((v, i) => ({ k: "s" + i, v })), cap: inp.cap, blk: 0, at: 0, next: null, full: false, hot: [], op: "", log: [], total: 0, grown: 0, copied: 0, made: 0, ops: [], asked: [], mine: false, just: false });
  const SCRIPT = ["rlast", "a", "r1", "i"];

  PLAY({
    id: "dsa.arrays",
    name: { e: "Which stalls have to move?", c: "Inside an array: addresses, shifts and growth" },
    aim: { e: "See why going to a place by its number is quick, and why joining in the middle is slow.", c: "See what read, append and insert cost, and why." },
    link: { e: "Each stall is an item, its number is the index, the strip is the memory. Going to an index is one step: O(1). Joining in the middle moves everything behind it: O(n).", c: "One block without gaps: start + i * SIZE gives any address at once. The price is that insert and delete have to close or open gaps, and a full block must be copied." },
    story: { e: "A market rents a strip of ground: a row of plots, 5 metres each, one for each stall. No gaps are allowed, and new stalls want in.", c: `An array is one block of ${c("memory")}. Every cell has an address, and an item takes ${c("SIZE")} = 8 bytes.` },
    task: { e: "Find out how many stalls have to move: for a visit, for a new one at the end, and for one in between.", c: "Work out how many items each call has to move." },
    press: { e: "Press a stall to go there, or a free plot to let the next stall in.", c: "Press an item to read it, or an empty cell to append the next one." },
    watch: { e: "How many stalls move each time, and when the whole market has to move to a longer strip.", c: "How many items each call copies, and when <code>grow</code> copies all of them to a new block." },
    got: { e: "Going to a stall by its number is one step. A new stall at the front makes every stall behind it move. When the strip is full, the whole market moves to a longer one.", c: "<code>read(i)</code> works out one address: O(1). <code>insert(i, item)</code> copies every item after <code>i</code>: O(n). A full block makes <code>grow</code> copy everything once." },
    quiz: { q: { e: "A market has 1,000 stalls and one free plot at the end. Where can a new stall join so that nobody moves?", c: "An array holds 1,000 items and has room for one more. Where does an insert copy nothing?" }, opts: ["At the end", "At the front", "In the middle"], a: 0,
      why: { e: "At the end nobody moves. At the front, all 1,000 stalls move one plot along.", c: "At the end no item is copied: O(1). At index 0, all 1,000 items are copied one cell along: O(n)." } },
    start: { items: ["Fish", "Tea", "Eggs", "Rice"], cap: 4, grow: "double" },
    inputs: [
      { k: "items", n: { e: "Stalls at the start", c: "Items at the start" }, t: "list", raw: true, max: 40 },
      { k: "cap", n: { e: "Plots you rent at first", c: "First capacity" }, t: "pick", num: true, opts: [[2, "2"], [4, "4"], [8, "8"]] },
      { k: "grow", n: { e: "When it's full, rent", c: "grow to" }, t: "pick", opts: [["double", { e: "twice as many", c: "capacity * 2" }], ["one", { e: "just one more", c: "capacity + 1" }]] },
    ],
    check: ({ items, cap }) => !Array.isArray(items) || !items.length ? "Give at least one name." : items.length > 6 ? "Six at most, so that there is room for more to join." : items.some(x => !/^[A-Za-z0-9]{1,5}$/.test(x)) ? "Use short names of 1 to 5 letters, with commas between them." : new Set(items).size < items.length ? "Use each name only once, so that you can tell them apart." : items.length > cap ? `${items.length} don't fit into ${cap}. Choose a bigger number there, or give fewer names.` : "",
    turn: { inp: { items: ["Corn", "Salt", "Wool"], cap: 4, grow: "double" }, e: "Only 3 stalls on 4 plots this time. Who has to move when new ones join, and when is the strip full?", c: "3 items and a capacity of 4 this time. Which call copies nothing, and which one has to grow the block?" },
    tries: [
      { n: { e: "Rent just one more each time", c: "Grow by one cell" }, inp: { items: ["Fish", "Tea", "Eggs", "Rice"], cap: 4, grow: "one" } },
      { n: { e: "Lots of room from the start", c: "Reserve 8 at once" }, inp: { items: ["Fish", "Tea", "Eggs", "Rice"], cap: 8, grow: "double" } },
      { n: { e: "A tiny market", c: "Capacity 2" }, inp: { items: ["Fish", "Tea"], cap: 2, grow: "double" } },
    ],
    random(r) { const L = ["Fish", "Tea", "Eggs", "Rice", "Corn", "Salt", "Lamp", "Wool"].filter(() => r() < .5).slice(0, 6), items = L.length ? L : ["Tea"], C = [2, 4, 8].filter(x => x >= items.length); return { items, cap: C[Math.floor(r() * C.length)], grow: r() < .6 ? "double" : "one" }; },
    hint: { e: "Press a stall to go there. The other buttons use the stall you went to last. Then rent \"just one more\" and compare how many moves it takes.", c: `Press an item to read it. ${c("insert")} and ${c("delete")} use the index you read last. Then grow by ${c("capacity + 1")} and compare the copies.` },
    code: ({ grow }) => R`class Array:
    def __init__(self, start, capacity):
        self.start, self.capacity = start, capacity
        self.length = 0
    def address(self, i):
        return self.start + i * SIZE
    def read(self, i):
        return memory[self.address(i)]
    def insert(self, i, item):
        if self.length == self.capacity:
            self.grow(self.capacity * 2)
        for k in range(self.length, i, -1):
            memory[self.address(k)] = self.read(k - 1)
        memory[self.address(i)] = item
        self.length += 1
    def append(self, item):
        self.insert(self.length, item)
    def delete(self, i):
        for k in range(i, self.length - 1):
            memory[self.address(k)] = self.read(k + 1)
        self.length -= 1
    def grow(self, capacity):
        old, self.start = self.start, allocate(capacity)
        self.capacity = capacity
        for k in range(self.length):
            memory[self.address(k)] = memory[old + k * SIZE]`.replace("capacity * 2", grow === "one" ? "capacity + 1" : "capacity * 2"),
    run(inp, add) {
      const s = fresh(inp), n = len(s);
      add([3, 4], s, `Your strip begins at metre ${METRE[0]}. The number above a stall says how many stalls come before it, so the first one is number 0.`, `The block starts at address ${ADDR[0]}. Under each cell is its address, above it the index: ${n > 1 ? `0 to ${n - 1}` : "only 0"}.`);
      for (const k of SCRIPT) press(s, k, add, inp);
      return outOf(s);
    },
    act(s, key, add, inp, o) {
      let E = o && o.skipped ? s.mine ? "First the last move was finished. " : "The example was played to its end first. " : ""; s.mine = true;
      press(s, key, (l, st, e, code, q) => { add(l, st, E + e, E + code, q); E = ""; }, inp);
    },
    acts(s, { code: C }) {
      const n = len(s), i = at(s), x = next(s);
      return [
        { k: "a", ic: C ? "" : "plus", off: n >= MAX, n: C ? `append("${x}")` : `${x} at the end` },
        { k: "i", ic: C ? "" : "plus", off: n >= MAX || !n, n: C ? `insert(${i}, …)` : `${x} at plot ${i}` },
        { k: "d", ic: C ? "" : "minus", off: !n, n: C ? `delete(${i})` : n ? `Stall ${i} leaves` : "Nobody left" },
      ];
    },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const W = 44, X = j => 26 + j * W, row = b => (b % 2) * (C ? 80 : 104), N = [], word = n => C ? n > 1 ? "in use" : "used" : n > 2 ? "Bike park" : n > 1 ? "Bikes" : "Bus";
      const strip = (blk, cap, now) => {
        const y = row(blk) + 34, left = MAX - cap;
        for (let j = 0; j < cap; j++) {
          const free = now && j >= len(s) && !s.next;
          N.push({ k: "i" + blk + "-" + j, x: X(j), y: y - (C ? 25 : 29), r: .1, v: j });
          if (!C) N.push({ k: "m" + blk + "-" + j, x: X(j), y: y + 36, r: .1, v: "", sub: start(blk, C) + j * size(C) });
          N.push({ k: "p" + blk + "-" + j, x: X(j), y, box: true, bw: W - 3, v: "", sub: C ? start(blk, C) + j * size(C) : undefined, cls: "wait", ...(free ? { tap: "f", lbl: C ? `Empty cell ${j}: append the next item` : `Free plot ${j}: let the next stall in` } : {}) });
        }
        if (left) N.push({ k: "nb" + blk, x: X(cap) + (left - 1) * W / 2, y, box: true, bw: left * W - 3, v: word(left), cls: now && s.full ? "bad" : "dim" });
      };
      strip(s.blk, s.cap, true);
      if (s.next) strip(s.next.blk, s.next.cap); else if (s.grown) N.push({ k: "else" + (s.blk + 1) % 2, x: 180, y: row(s.blk + 1) + 34, box: true, bw: MAX * W - 3, v: C ? "the old block, not used any more" : "your old strip, given back", cls: "dim" });
      s.items.forEach((p, j) => { if (p) N.push({ k: "it" + p.k, x: X(j), y: row(s.blk) + 34, ...(C ? { box: true, bw: W - 3 } : { pic: "shop", pw: W - 4, box: true, bw: W - 4 }), v: p.v, tap: "r" + p.k, lbl: C ? `Read index ${j}, ${p.v}` : `Go to stall ${j}, ${p.v}`, cls: s.hot.includes(p.k) ? "on" : "seen" }); });
      const j = s.at, L = s.log.slice(-4), NAME = { read: "go to", append: "add", insert: "fit in", delete: "leave" };
      return [
        { t: "graph", h: s.next || s.grown ? C ? 154 : 194 : C ? 74 : 90, mw: 520, can: C ? "Press an item or an empty cell" : "Press a stall or a free plot", cap: C ? "Index above, address below" : "Number above, metre below", alt: C ? "The block of memory that holds the array" : "The market stalls on their strip of ground", nodes: N },
        { t: "text", k: "sum", more: true, cap: C ? `address(${j})` : `Where does ${s.items[j] ? "stall" : "plot"} ${j} begin?`, v: C ? `${start(s.blk, 1)} + ${j} * 8 = ${spot(s, j, 1)}` : `metre ${start(s.blk)} + ${j} × 5 = metre ${spot(s, j)}` },
        { t: "cells", k: "log", more: true, cap: C ? `Items copied or shifted, call by call (${s.total} in all)` : `How many moves each action took (${s.total} in all)`, items: L.map((x, k) => ({ k: x.k, v: x.n, sub: C ? x.op : NAME[x.op], cls: k === L.length - 1 ? "on" : "" })), empty: C ? "no call yet" : "nothing has happened yet" },
      ];
    },
    goals: [
      { n: { e: "Let one new stall in so that it takes 8 moves or more", c: "Make a single call move 8 items or more" }, ok: x => x.s.log.some(l => l.n >= 8), by: { inp: { items: ["Fish", "Tea", "Eggs", "Rice"], cap: 4, grow: "one" }, acts: ["rs0", "i"] },
        hint: { e: "A new stall at plot 0 makes everyone move along. What if the strip is full as well?", c: "An insert at index 0 shifts every item. What if the block is full as well?" }, how: { e: "It rents only one more plot each time, so the strip is always full. A new stall at plot 0 then takes 12 moves: 6 to a longer strip, and 6 to make room.", c: "It grows by one cell only, so the block is always full. insert(0) then copies 6 items to a new block and shifts 6: 12 in all." } },
      { n: { e: "Fill all 8 plots without ever moving to a new strip", c: `Reach length 8 without a single call of ${c("grow")}` }, ok: x => len(x.s) === MAX && !x.s.grown && x.s.items.every(Boolean), by: { inp: { items: ["Fish", "Tea", "Eggs", "Rice"], cap: 8, grow: "double" }, acts: ["a", "a"] },
        hint: { e: "How many plots would you have to rent at the beginning?", c: "What does the first capacity have to be?" }, how: { e: "It rents 8 plots at the beginning. The strip isn't full before the 8th stall has opened, so the market never has to look for a longer one.", c: "It starts with a capacity of 8. length only reaches capacity with the 8th item, so grow is never called." } },
      { n: { e: "Add two stalls at the end: one that moves nobody, and right after it one that takes 5 moves or more", c: "Two appends in a row: the first copies nothing, the second copies 5 items or more" }, ok: x => { const [a, b] = x.s.log.slice(-2); return x.s.just && !!b && a.op === "append" && b.op === "append" && a.n === 0 && b.n >= 5; }, by: { inp: { items: ["Fish", "Tea", "Eggs", "Rice"], cap: 4, grow: "one" }, acts: ["d", "a", "a"] },
        hint: { e: "You need exactly one free plot. How can you get one?", c: "You need exactly one free cell. How can you get one?" }, how: { e: "One stall leaves, so one plot is free. The next new stall takes it, and nobody moves. The one after that finds the strip full, so all 6 have to move.", c: "delete frees one cell. The first append uses it and copies nothing. The second one finds the block full, so grow copies all 6 items." } },
    ],
    think: ["Know the <b>number</b>? Jump there: O(1). Know only the <b>name</b>? You have to look through them all: O(n). Inside a loop, that's a hidden second loop.", "Ask <b>where</b> things are added and removed. At the end it's cheap. At the front, everything moves.", "Walk through once and carry a little with you: the best so far, a count, what you have seen. That solves most array problems.", "Making room for twice as much each time sounds wasteful, but it keeps the big moves rare."],
    life: ["Numbered cinema seats: you walk straight to your row and seat, without asking anyone.", "A photo in a computer is one long array of colours. The place of any dot is worked out from its row and column.", "Moving to a bigger home is a lot of work, so people don't move for every new chair."],
    map: [["The strip of ground you rent", "One block of memory"], ["The number above a stall", "The index, from 0 to " + c("length - 1")], ["The metre where it begins", c("start + i * SIZE")], ["Plots you rent, stalls you have", `${c("capacity")} and ${c("length")}`], ["A stall moves over by one", "One shift in " + c("insert") + " or " + c("delete")], ["Moving to a longer strip", `${c("grow")}: allocate and copy, O(n)`]],
    limit: `Python's ${c("list")} does all this for you, and it moves items as one block, which is much faster than a loop. It grows by only about an eighth each time. Its cells hold references: small arrows of equal size to objects kept elsewhere. The addresses here are made up.`,
    pre: `SIZE = 8
class Memory(dict):
    writes = 0
    def __setitem__(self, k, v):
        self.writes += 1
        dict.__setitem__(self, k, v)
memory, STARTS, used = Memory(), ${JSON.stringify(ADDR)}, []
def allocate(capacity):
    used.append(capacity)
    return STARTS[len(used) - 1]`,
    py: (inp, acts) => { const ops = replay(inp, acts); return `a = Array(allocate(${inp.cap}), ${inp.cap})
for x in ${JSON.stringify(inp.items)}: a.append(x)
memory.writes = 0
${ops.map(o => o[0] === "r" ? `a.read(${o.slice(1)})` : o[0] === "a" ? `a.append("${o.slice(1)}")` : o[0] === "i" ? `a.insert(${o[1]}, "${o.slice(2)}")` : `a.delete(${o.slice(1)})`).join("\n")}
RESULT = [STARTS.index(a.start), a.capacity, [a.read(k) for k in range(a.length)], memory.writes - ${ops.filter(o => "ai".includes(o[0])).length}]`; },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== dsa.hashing ====
// Hash maps: a swimming club's card file. The letters of a name give a number, the number gives the drawer, and only that drawer is opened.
(() => {
  const GIRLS = "mia fay cleo rosa yuki ines hana zoe ada amy may nora lena".split(" "), BOYS = "leon eli noel kofi omar tariq ben ravi arno neal".split(" "), face = n => GIRLS.includes(n) ? "woman" : BOYS.includes(n) ? "man" : "person";
  const TIME = [34, 31, 36, 30, 33, 38, 32, 35], c = x => `<code>${x}</code>`, times = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], sum = L => L.reduce((a, b) => a + b, 0), low = n => n.toLowerCase();
  const cap = n => n[0].toUpperCase() + n.slice(1).toLowerCase(), parts = n => [...low(n)].map(x => x.charCodeAt(0) - 96);
  const num = (n, rule) => rule === "len" ? n.length : sum(parts(n));
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const filed = (s, i) => s.b.some(b => b.some(x => x.k === i)), missing = (s, inp) => inp.names.findIndex((_, i) => !filed(s, i));
  const fresh = inp => ({ b: Array.from({ length: inp.size }, () => []), n: 0, on: null, drawer: null, look: [], hit: null, op: "", last: null, known: [], ops: [], got: [], asked: [], grown: 0, mine: false, wait: false, twice: 0 });

  function press(s, key, add, inp) {
    const i = key === "miss" ? missing(s, inp) : key === "new" ? s.last : +key.slice(1); if (i === null || i < 0 || i >= inp.names.length) return;
    const was = filed(s, i), get = key === "miss" || key !== "new" && was, N = cap(inp.names[i]), K = low(N), len = inp.rule === "len", h = num(N, inp.rule), m = s.b.length, d = h % m, B = s.b[d], pos = B.findIndex(x => x.k === i);
    const name = k => cap(inp.names[k]), leave = (h, m) => `${h} shared out over ${m} drawers leaves ${h % m} over`, letters = parts(N).join(" + ");
    s.op = get ? "get" : "put"; s.on = i; s.drawer = d; s.look = []; s.hit = null; s.wait = false; if (!s.known.includes(i)) s.known.push(i);
    const time = get ? null : key === "new" ? B[pos].v - 1 : TIME[i];
    s.ops.push(get ? ["g", K] : ["p", K, time]);
    const q = s.n === 1 && !get ? ask(s, "where", (() => { const o = [d, (d + 1) % m].sort(), O = [...o, m]; return { q: { e: `${len ? `${N} has ${h} letters` : `The letters of ${N} add up to ${h}`}, and there are ${m} drawers. In which one does the card belong?`, c: `hash_of("${K}") is ${h}, and there are ${m} buckets. Which index does the key get?` }, opts: O.map(x => ({ e: "Drawer " + x, c: "Index " + x })), a: O.indexOf(d), why: { e: `${leave(h, m)}. What is left over is always less than ${m}, so there is always such a drawer.`, c: `${h} % ${m} is ${d}. A remainder is always between 0 and ${m - 1}, so it's always a valid index.` } }; })()) : null;
    const again = key === "new";
    add(get ? [9, 7, 2] : [13, 7, 2], s, again ? `${N} swam faster: ${time} seconds. The name is the same, so its number is still ${h}, and that leads straight to drawer ${d}.` : `${get ? `The coach asks for ${N}'s card. ` : ""}${len ? `${N} has ${h} letters` : s.known.length > 1 ? `The letters of ${N} make ${h}` : `A is 1, B is 2 and so on, so ${N} makes ${letters} = ${h}`}. ${leave(h, m)}, so ${get ? `drawer ${d} is the only one to open` : `the card belongs in drawer ${d}`}.`,
      again ? `${c(`put("${K}", ${time})`)}: an equal key always has the same hash code, so it leads to the bucket where the pair already is.` : `${c(`${get ? "get" : "put"}("${K}"${get ? "" : ", " + time})`)}: the hash code is ${h}, and ${h} % ${m} = ${d}. ${get ? "No other bucket can hold this key." : "The key itself says where it belongs."}`, q);
    if (get) {
      s.look = B.slice(0, pos < 0 ? B.length : pos + 1).map(x => x.k); s.hit = pos < 0 ? null : i; s.got.push(pos < 0 ? null : B[pos].v); if (pos >= 0) s.last = i;
      const L = s.look.length, all = L === s.n && s.n > 2, luck = L < 3 && B.length > 2, end = s.mine ? ["", ""] : [" The name alone told the coach where to look.", " The key itself led to the bucket."];
      const q2 = pos >= 0 && s.n > 2 && B.length < s.n ? ask(s, "look", { q: { e: `There are ${s.n} cards. Which ones does the coach have to look at to find ${N}'s?`, c: `The map holds ${s.n} keys. Which ones does get("${K}") compare?` }, opts: [{ e: `Only cards in drawer ${d}`, c: `Only keys in bucket ${d}` }, { e: `All ${s.n}, one after the other`, c: `All ${s.n}, one after the other` }, { e: "None at all: the number is enough", c: "None: the hash code is enough" }], a: 0, why: { e: "The number leads to the drawer. The name on the card still has to be read, because two names can share a drawer.", c: "The hash code gives the bucket, but different keys can share it. So the keys in there are compared with ==." } }) : null;
      add(pos < 0 ? L ? [9, 10] : [9] : [10, 11], s, pos >= 0 ? `Found, after looking at ${L} of the ${s.n} cards. ${all ? "All the cards are in one drawer, so this is no better than searching through a pile." : luck ? "This drawer is crowded, but the card was near the front. The ones behind it take longer to find." : L > 2 ? "The other drawers stayed closed, but this one is getting crowded." : "The other drawers stayed closed."}${end[0]}` : `${L ? `${L === 1 ? "The one card" : `None of the ${L} cards`} in there ${L === 1 ? `isn't ${N}'s` : `is ${N}'s`}` : "The drawer is empty"}. So ${N} has no card at all: it couldn't be in any other drawer.`,
        pos >= 0 ? `${times(L, "comparison")} for ${times(s.n, "key")}. ${all ? "Everything is in one bucket: this is the O(n) worst case." : luck ? `The bucket holds ${B.length} pairs, but this key came early. The last one takes ${B.length} comparisons.` : L > 2 ? "The longer the bucket, the further this gets from O(1)." : "With short buckets, that's O(1) on average."}${end[1]}` : `${L ? `No key in the bucket equals ${c(`"${K}"`)}` : "The bucket is empty"}, so the loop ends and ${c("get")} returns ${c("None")}. No other bucket needs a look.`, q2);
      return;
    }
    s.look = B.slice(0, pos < 0 ? B.length : pos + 1).map(x => x.k);
    if (again) {
      const old = B[pos].v; B[pos].v = time; s.hit = i; s.last = i;
      add([14, 15, 16, 17], s, `There is ${N}'s card already. So the new time replaces the old one, ${old}, and there is still only one card with this name.`, `A key equal to ${c(`"${K}"`)} is there, so its value changes from ${old} to ${time}. A key can be in a map only once.`); return;
    }
    const twin = B.find(x => num(inp.names[x.k], inp.rule) === h), others = B.map(x => name(x.k)), q3 = B.length ? ask(s, "both", { q: { e: `Drawer ${d} already holds ${and(others)}. What happens to ${N}'s card?`, c: `Bucket ${d} already holds ${and(others.map(low))}. What happens to the pair for ${K}?` }, opts: [{ e: `It replaces the card of ${others[0]}`, c: `It overwrites ${low(others[0])}` }, { e: "The drawer is taken, so it's turned away", c: "put() refuses the key" }, { e: "It goes in too: a drawer can hold several", c: "It's added to the same bucket" }], a: 2, why: { e: "The name on each card keeps them apart. Two names in one drawer is normal, as long as it stays at a few.", c: "This is a collision. The bucket is a list, and each pair keeps its key, so nothing gets mixed up." } }) : null;
    B.push({ k: i, v: time }); s.n++; s.last = i; s.hit = i; const over = s.n > m;
    add([14, ...(B.length > 1 ? [15] : []), 18, 19, 20], s, B.length === 1 ? `The drawer was empty, so the card goes in. ${s.n === 1 ? "Nobody has to remember where it is: the name tells you every time." : "Not one other card was looked at."}` : `${twin ? `${N} and ${name(twin.k)} make the same number, ${h}, so they share a drawer.` : `Another number, but the same drawer: ${and(B.slice(0, -1).map(x => num(inp.names[x.k], inp.rule)).concat(h))} ${B.length > 2 ? "all" : "both"} leave ${d} over.`} Each card has its name on it, so nothing gets mixed up.`,
      B.length === 1 ? `Bucket ${d} was empty, so the pair ${c(`("${K}", ${time})`)} is added without a comparison.` : `A collision: ${twin ? `the hash code ${h} is the same as for ${low(name(twin.k))}` : `other hash codes, but the same remainder ${d}`}. The bucket is a list, so it holds ${B.length} pairs now.`, q3);
    if (over) {
      const old = s.b.map(b => b.map(x => x.k)), at = k => old.findIndex(b => b.includes(k)), cards = s.b.flat();
      s.b = s.b.concat(Array.from({ length: m }, () => [])); s.drawer = null; s.on = null; s.look = []; s.hit = null; s.wait = true;
      add([21, 23, 24], s, `${s.n} cards for ${m} drawers: it gets crowded, and searching gets slow. So the club doubles the drawers to ${2 * m}. No card has moved yet.`, `${c("count")} is ${s.n} for ${m} buckets, so the load factor is above 1. ${c("resize")} collects all pairs in ${c("entries")} and makes ${2 * m} empty buckets. No pair has moved in the picture yet.`);
      s.b = s.b.map(() => []); for (const x of cards) s.b[num(inp.names[x.k], inp.rule) % (2 * m)].push(x);
      const moved = cards.filter(x => at(x.k) !== num(inp.names[x.k], inp.rule) % (2 * m)).map(x => x.k), ex = moved.length ? moved[0] : i, eh = num(inp.names[ex], inp.rule); s.wait = false; s.look = moved; s.grown++; const same = {}; for (const x of cards) { const v = num(inp.names[x.k], inp.rule); same[v] = (same[v] || 0) + 1; } const worst = Math.max(...Object.values(same));
      add([25, 26], s, `${moved.length ? `Every card is checked again, and ${moved.length === s.n ? "all of them move" : `${moved.length} of ${s.n} ${moved.length === 1 ? "moves" : "move"}`}. ${name(ex)}: ${eh} over ${2 * m} drawers leaves ${eh % (2 * m)}, no longer ${eh % m}.` : "Every card is checked again, but each one belongs where it was."} ${worst > 2 ? "More drawers don't help names with the same number." : "It's a lot of work, but it happens rarely."}`,
        `Every key is placed again, because the divisor changed: ${eh} % ${2 * m} is ${eh % (2 * m)}. ${worst > 2 ? "Keys with equal hash codes stay together, however many buckets there are." : "One resize is O(n), but doubling makes it rare, so put stays O(1) on average."}`,
        moved.length && ask(s, "stay", { q: { e: `There are ${2 * m} drawers now. Can the ${s.n} cards stay where they are?`, c: `There are ${2 * m} buckets now. Can the ${s.n} pairs stay at their old index?` }, opts: [{ e: "Yes, their numbers haven't changed", c: "Yes, the hash codes are the same" }, { e: "No, each one has to be worked out again", c: "No, each index has to be worked out again" }, { e: "Yes, only new cards use the new drawers", c: "Yes, only new keys use the new buckets" }], a: 1, why: { e: "The number is the same, but it's shared out over more drawers now. The coach would open the new drawer, so the card must be there.", c: "The hash code is the same, but the remainder isn't. A later get() would look at the new index and miss the key." } }));
    }
  }
  const SCRIPT = ["n0", "n1", "n2", "n2"], outOf = (s, inp) => [s.got, s.b.map(b => b.map(x => [low(inp.names[x.k]), x.v])), s.n];
  const HASH = { sum: R`def hash_of(key):  # a=1, b=2, c=3, ...
    return sum(ord(letter) - 96 for letter in key)`, len: R`def hash_of(key):  # a poor choice
    return len(key)` };

  PLAY({
    id: "dsa.hashing",
    name: { e: "How do you find one card without searching?", c: "A hash map from the inside" },
    aim: { e: "Find out how a name can tell you where its card is, so that you never search them all.", c: "See how hash code and remainder lead to one bucket, and what a collision is." },
    link: { e: "The name is the key, the best time its value, the drawers are the buckets. The number made from a name is its hash. It says where to look: that's a hash map, Python's dict.", c: "Hash the key, take the remainder, and look in that bucket only: O(1) on average. Keys that collide share a bucket, so the key itself is still compared." },
    story: { e: "A swimming club has a card with each swimmer's best time. The name alone tells you which drawer it's in.", c: `The key is a name, the value a time. ${c("hash_of")} makes a number from the key, and ${c("%")} makes a bucket index from that.` },
    task: { e: "Find out which drawer each card belongs in, and how many cards you have to look at to find one.", c: "Say which bucket each key belongs in, and which keys get has to compare." },
    press: { e: "Press a name to file that card. Press it again to find it.", c: "Press a key to put it into the map. Press it again to get its value." },
    watch: { e: "The name alone gives the drawer. Watch which drawers stay closed.", c: "<code>hash_of(key) % len(self.buckets)</code> gives the bucket. Watch which buckets are never read." },
    got: { e: "The name tells you the drawer, so you open one drawer and leave the others closed. Two names can share a drawer. Then you look through that one drawer only.", c: "The hash of the key picks one bucket, so <code>get</code> and <code>put</code> skip all the others: O(1) on average. Keys that collide share a bucket, and only those are compared." },
    quiz: { q: { e: "All 500 cards have ended up in the same drawer. How many cards might you look at to find one?", c: "All 500 keys landed in the same bucket. How many keys can one <code>get</code> compare?" }, opts: ["Up to 500", "Just 1", "About 9"], a: 0,
      why: { e: "One drawer that holds everything is a plain pile again. The trick only works while the cards spread over the drawers.", c: "One bucket with every key is a list search: O(n). O(1) is the average, and it needs the keys to spread over the buckets." } },
    start: { names: ["Mia", "Leon", "Eli", "Noel", "Kofi", "Fay", "Cleo", "Rosa"], size: 4, rule: "sum" },
    inputs: [
      { k: "names", n: { e: "Swimmers (try your own)", c: "Keys (try your own)" }, t: "list", raw: true, max: 60 },
      { k: "rule", n: { e: "Number of a name", c: "hash_of" }, t: "pick", opts: [["sum", { e: "add its letters", c: "sum of letters" }], ["len", { e: "count its letters", c: "len(key)" }]] },
      { k: "size", n: { e: "Drawers at first", c: "Buckets at first" }, t: "pick", num: true, opts: [[2, "2"], [4, "4"], [8, "8"]] },
    ],
    check: ({ names }) => !Array.isArray(names) || names.length < 3 ? "Give at least 3 names, with commas between them." : names.length > 8 ? "8 names at most, so that the picture stays readable." : names.some(x => !/^[A-Za-z]{2,5}$/.test(x)) ? "Use names of 2 to 5 letters, only a to z." : new Set(names.map(low)).size < names.length ? "Use each name only once. To change a time, press the button with the clock." : "",
    turn: { inp: { names: ["Ben", "Omar", "Kim", "Yuki", "Ines", "Hana", "Ravi", "Ola"], size: 4, rule: "sum" }, e: "Other swimmers, the same rule. Which drawer does each card belong in, and who shares one?", c: "Other keys, the same hash function. Which bucket does each key get, and which ones collide?" },
    tries: [
      { n: { e: "A poor rule: count the letters", c: "A poor hash: len(key)" }, inp: { names: ["Mia", "Eli", "Ada", "Zoe", "Fay", "Ben", "Leon", "Rosa"], size: 4, rule: "len" } },
      { n: { e: "Same letters, other order", c: "Anagrams as keys" }, inp: { names: ["Amy", "May", "Leon", "Noel", "Nora", "Arno", "Lena", "Neal"], size: 4, rule: "sum" } },
      { n: { e: "Only 2 drawers", c: "Start with 2 buckets" }, inp: { names: ["Mia", "Leon", "Eli", "Noel", "Kofi", "Fay", "Cleo", "Rosa"], size: 2, rule: "sum" } },
    ],
    random(r) { const L = ["Mia", "Leon", "Eli", "Noel", "Kofi", "Fay", "Cleo", "Rosa", "Yuki", "Omar", "Ines", "Tariq", "Ola", "Kim", "Ben", "Hana", "Zoe", "Ravi"].map(n => [r(), n]).sort((a, b) => a[0] - b[0]).map(x => x[1]); return { names: L.slice(0, 5 + Math.floor(r() * 4)), size: [2, 4, 4, 8][Math.floor(r() * 4)], rule: r() < .8 ? "sum" : "len" }; },
    hint: { e: "Press a name with a dashed edge to file its card. Press it again to find it. Then change the rule for the number.", c: `Press a key with a dashed edge to call ${c("put")}. Press it again to call ${c("get")}. Then try the poor ${c("hash_of")}.` },
    code: ({ rule }) => HASH[rule] + "\n" + R`class HashMap:
    def __init__(self, n):
        self.buckets, self.count = [[] for _ in range(n)], 0
    def bucket(self, key):
        return self.buckets[hash_of(key) % len(self.buckets)]
    def get(self, key):
        for k, value in self.bucket(key):
            if k == key:
                return value
    def put(self, key, value):
        bucket = self.bucket(key)
        for i, (k, old) in enumerate(bucket):
            if k == key:
                bucket[i] = (key, value)
                return
        bucket.append((key, value))
        self.count += 1
        if self.count > len(self.buckets):
            self.resize()
    def resize(self):
        entries = [e for b in self.buckets for e in b]
        self.buckets = [[] for _ in self.buckets * 2]
        for key, value in entries:
            self.bucket(key).append((key, value))`,
    run(inp, add) {
      const s = fresh(inp);
      add([5], s, `${inp.size} empty drawers, numbered from 0. ${inp.names.length} swimmers want their card in there. The first is ${cap(inp.names[0])}.`, `A new map has ${inp.size} empty buckets, with index 0 ${inp.size > 2 ? "to" : "and"} ${inp.size - 1}. The first key will be ${c(`"${low(inp.names[0])}"`)}.`);
      for (const k of SCRIPT) press(s, k, add, inp);
      return outOf(s, inp);
    },
    act(s, key, add, inp, o) {
      let E = o && o.skipped ? s.mine ? "First the last job was finished. " : "The example was played to its end first. " : ""; s.mine = true;
      press(s, key, (l, st, e, code, q) => { add(l, st, E + e, E + code, q); E = ""; }, inp);
    },
    acts(s, { inp, code: C }) {
      const m = missing(s, inp), l = s.last, v = l === null ? 0 : s.b.flat().find(x => x.k === l).v;
      return [
        { k: "miss", ic: C ? "" : "search", off: m < 0, n: m < 0 ? (C ? "get(…)" : "All have a card") : C ? `get("${low(inp.names[m])}")` : `Find ${cap(inp.names[m])}` },
        { k: "new", ic: C ? "" : "clock", off: l === null || v < 21, n: l === null ? (C ? "put(…)" : "New time") : C ? `put("${low(inp.names[l])}", ${v - 1})` : `New time: ${cap(inp.names[l])}` },
      ];
    },
    tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const m = s.b.length, dy = m > 4 ? 35 : 38, most = Math.max(...s.b.map(b => b.length)), step = Math.min(76, 304 / most), say = i => C ? low(inp.names[i]) : cap(inp.names[i]), N = [], E = [];
      s.b.forEach((b, d) => {
        const y = 18 + d * dy; N.push({ k: "d" + d, x: 22, y, box: true, bw: 34, v: d, cls: d === s.drawer ? "on" : s.wait && d >= m / 2 ? "wait" : "" });
        N.push({ k: "z" + d, x: 356, y, r: .1, v: "" }); E.push({ a: "d" + d, b: "z" + d, cls: d === s.drawer ? "on" : "dim" });
        b.forEach((x, j) => N.push({ k: "c" + x.k, x: 50 + step / 2 + j * step, y, box: true, bw: step - 4, v: say(x.k) + (step > 70 ? " " + x.v : ""), cls: x.k === s.hit ? "ok" : s.look.includes(x.k) ? "on" : "seen" }));
      });
      const i = s.on, h = i === null ? 0 : num(inp.names[i], inp.rule), d = h % m, P = i === null ? [] : parts(inp.names[i]), first = inp.rule === "len" ? (C ? `len("${say(i ?? 0)}") = ${h}` : `${h} letters`) : `${P.join(" + ")} = ${h}`;
      return [
        { t: "graph", k: "who", can: C ? "Press a key to put it in or to get it" : "Press a name to file or find its card", cap: C ? "Keys and their hash code" : "Below: the number each name makes", h: C ? 54 : 78, mw: 480, alt: C ? "The keys" : "The swimmers", edges: [], nodes: inp.names.map((_, k) => ({ v: say(k), k: "w" + k, box: true, x: 23 + k * 45, ...(C ? { bw: 42, y: 19 } : { pic: face(low(inp.names[k])), pw: 40, bw: 40, y: 22 }), sub: s.known.includes(k) ? num(inp.names[k], inp.rule) : "?", tap: "n" + k, lbl: filed(s, k) ? (C ? "get " : "Find ") + say(k) : (C ? "put " : "File the card of ") + say(k), cls: k === i ? "on" : filed(s, k) ? "seen" : "wait" })) },
        { t: "lines", k: "calc", more: true, cap: i === null ? (C ? "hash_of(key)" : "The number and the drawer") : C ? `hash_of("${say(i)}")` : `${say(i)}'s number and drawer`, items: i === null ? [] : [{ v: first }, { v: C ? `${h} % ${m} = ${d}` : `${h} ÷ ${m} = ${Math.floor(h / m)}, left over: ${d}`, cls: "on" }], empty: s.known.length ? (C ? `now % ${m}` : `now shared out over ${m} drawers`) : C ? "no key yet" : "no name yet" },
        { t: "graph", k: "dr", h: 4 + m * dy, mw: 480, cap: C ? `${m} buckets, ${times(s.n, "pair")}, compared: ${s.on === null ? 0 : s.look.length}` : `${m} drawers, ${times(s.n, "card")}${s.on !== null && s.look.length ? `, ${s.look.length} looked at` : ""}`, alt: C ? "The buckets with their pairs" : "The drawers with the cards in them", nodes: N, edges: E },
      ];
    },
    goals: [
      { n: { e: "File 6 cards or more so that no drawer holds two", c: "Store 6 keys or more without a collision" }, ok: x => x.s.n >= 6 && !x.s.wait && x.s.b.every(b => b.length < 2), by: { acts: ["n4", "n5", "n6"] },
        hint: { e: "Work out the drawer before you file a card. From the 5th card on, there are 8 drawers.", c: "Work out the index before you add a key. From the 5th key on, there are 8 buckets." }, how: { e: "It files Kofi, Fay and Cleo. The 5th card brings 8 drawers, so Leon and Eli get a drawer each. And each of the new cards belongs in an empty one.", c: "It puts kofi, fay and cleo. The 5th key doubles the buckets to 8, so leon and eli no longer collide, and all 6 remainders are different." } },
      { n: { e: "Make the coach look at 4 cards or more for one swimmer", c: "Make one " + c("get") + " compare 4 keys or more" }, ok: x => x.s.op === "get" && x.s.hit !== null && x.s.look.length >= 4, by: { inp: { names: ["Mia", "Eli", "Ada", "Zoe", "Fay", "Ben", "Leon", "Rosa"], size: 4, rule: "len" }, acts: ["n3", "n3"] },
        hint: { e: "Many cards must share one drawer. Which rule for the number would do that?", c: "Many keys must share one bucket. Which hash_of would do that?" }, how: { e: "It counts the letters instead of adding them. Mia, Eli, Ada and Zoe all have 3 letters, so they share drawer 3, and Zoe's card is the 4th one in there.", c: "It uses len(key). mia, eli, ada and zoe all have length 3, so they share bucket 3, and get(\"zoe\") compares 4 keys." } },
      { n: { e: "Find out that somebody has no card, without looking at a single card", c: `Make ${c("get")} return ${c("None")} without comparing a key` }, ok: x => x.end && x.s.op === "get" && x.s.got[x.s.got.length - 1] === null && !x.s.b[x.s.drawer].length, by: { acts: ["n3", "miss"] },
        hint: { e: "Look for somebody who has no card yet and whose drawer is empty.", c: "Call get for a missing key whose bucket is empty." }, how: { e: "It files Noel's card and then looks for Kofi, who has none yet. Kofi's number leads to drawer 1. That one is empty, so there's nothing to look at.", c: "It puts noel and then calls get(\"kofi\"). 41 % 4 is 1, and bucket 1 is empty, so the loop has nothing to compare and returns None." } },
    ],
    think: ["Is there a loop that only <b>searches</b> for something? A dict or a set can usually replace it.", "The clever part is choosing the key: the thing itself, its sorted letters, a pair, or \"what is missing to reach the target\".", "Say the price too: extra memory, and O(1) is only the average. If all keys meet in one bucket, it's O(n).", "A key must never change while it's stored, or it would lead to the wrong drawer. That's why a list can't be a key."],
    life: ["A browser keeps pictures it has already loaded, and finds each one again by its web address.", "Parcel shops that put parcels on a shelf by the last digits of a number. You say the digits, and only one shelf is searched.", "Websites check whether a user name is taken without reading through all of them."],
    map: [["The name on a card", "The key"], ["The best time", "The value"], ["Turning a name into a number", c("hash_of(key)")], ["What is left over when you share it out", c("% len(self.buckets)")], ["A drawer", "A bucket"], ["Two cards in one drawer", "A collision"], ["Buying more drawers", c("resize") + ", with every key placed again"]],
    limit: `Adding up letters is easy to follow, but real hash functions mix much better, so that similar keys rarely meet. Python's ${c("dict")} also keeps no lists: on a collision it tries other free slots, and it grows when about two thirds are full. The times are made up.`,
    py: (inp, acts) => { const s = fresh(inp); for (const k of SCRIPT.concat(acts)) press(s, k, () => {}, inp); return `m, got = HashMap(${inp.size}), []
${s.ops.map(o => o[0] === "g" ? `got.append(m.get("${o[1]}"))` : `m.put("${o[1]}", ${o[2]})`).join("\n")}
RESULT = [got, m.buckets, m.count]`; },
    out: R => outOf(R.steps[R.steps.length - 1].s, R.inp),
  });
})();
// ==== dsa.strings ====
// Strings: count letters to compare two signs (order doesn't matter), or walk in from both ends to read one sign both ways.
(() => {
  const AZ = "abcdefghijklmnopqrstuvwxyz", isL = ch => /[a-z]/i.test(ch), clean = s => [...s.toLowerCase()].filter(isL).join(""), U = s => s.toUpperCase();
  const c = t => `<code>${t}</code>`, tiles = n => n === 1 ? "1 tile" : n + " tiles", times = n => n === 1 ? "once" : n === 2 ? "twice" : n + " times";
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const tally = s => { const n = {}; for (const ch of clean(s)) n[ch] = (n[ch] || 0) + 1; return n; };
  const name = ch => ch === " " ? "a space" : ch === "'" ? "an apostrophe" : ch === "," ? "a comma" : ch === "." ? "a full stop" : ch === "!" ? "an exclamation mark" : ch === "?" ? "a question mark" : "a dash";
  const GLASS = "Never odd or even";
  PLAY({
    id: "dsa.strings",
    name: ({ ask }) => ask === "glass" ? { e: "Does the sign read the same from inside?", c: "Palindromes: walk in from both ends" } : { e: "Can the old sign spell the new one?", c: "Anagrams: count the letters" },
    aim: { e: "See why counting letters tells you if one word can be made from another.", c: "Check for an anagram or a palindrome with one pass over the text." },
    link: { e: "Each sign is a string. The drawers count its letters and forget the places, so you never have to try out an order. For a palindrome, the sign on glass, the places do matter.", c: "The order doesn't matter in an anagram, so count. It does in a palindrome, so compare from both ends. Either way each character is read once: O(n)." },
    story: ({ ask, s, t }) => ask === "glass" ? { e: "A sign hangs on a glass door. Kim stands outside, Omar inside, and each of them reads it out.", c: "Two indexes start at the ends of <code>s</code> and walk in. Each pair of letters has to match." }
      : { e: `A ${clean(s) === "apple" ? "fruit " : ""}shop closes and a ${clean(t) === "lapel" ? "tailor" : "new one"} moves in. The new sign should be made from the letter tiles of the old one.`, c: "Do <code>s</code> and <code>t</code> have the same letters? The order doesn't matter, so count them in 26 slots." },
    task: ({ ask }) => ask === "glass" ? { e: "Find out if both of them read out the same letters.", c: "Say what the function will return, and which index moves next." } : { e: "Find out if the new sign can be made from the old tiles, with none left over.", c: "Say what the function will return, and why." },
    press: ({ ask }) => ask === "glass" ? { e: "Press a tile to take it off the sign.", c: "Press a character to remove it." } : { e: "Press a tile to take it off a sign. Press a drawer to add that letter to the new sign.", c: "Press a character to remove it. Press a slot of count to add that letter to t." },
    watch: ({ ask }) => ask === "glass" ? { e: "The two fingers that walk in from both ends, and what they skip.", c: "<code>left</code> and <code>right</code> walking towards each other, and what they skip." }
      : { e: "What you keep about each sign: how many of each letter, not where the letters stand.", c: "What <code>count</code> holds: how many of each letter, never where it stood." },
    got: ({ ask }) => ask === "glass" ? { e: "Two fingers read the sign from both ends at once. Spaces and marks are skipped. One pair of different letters is enough to say no.", c: "<code>left</code> and <code>right</code> meet in the middle after one pass: O(n), with no copy of the string. Anything that isn't a letter is skipped, and one mismatch returns False." }
      : { e: "You counted the letters of the old sign, then took one away for each letter of the new sign. A letter that runs out, or one left over, means it can't be done.", c: "One pass over <code>s</code> fills <code>count</code>, and one pass over <code>t</code> takes letters away. A count that is already 0, or a sum that isn't 0 at the end, gives False: O(n)." },
    quiz: { q: { e: "LISTEN and SILENT: which check tells you fastest that one can be made from the other?", c: "Which check for an anagram is O(n)?" },
      opts: [{ e: "Count each letter on both signs", c: "Count the letters of both strings" }, { e: "Try every order of the letters", c: "Try every permutation of s" }, { e: "Compare the first letters", c: "Compare s[0] and t[0]" }], a: 0,
      why: { e: "The order doesn't matter, so counting is enough: one walk along each sign. Trying every order of 6 letters means 720 signs.", c: "Counting is one pass over each string. Trying permutations is n! strings, and the first characters say nothing about the rest." } },
    start: { ask: "tiles", s: "Apple", t: "Lapel" },
    inputs: [
      { k: "ask", n: { e: "Question", c: "Function" }, t: "pick", opts: [["tiles", { e: "Same tiles?", c: "is_anagram" }], ["glass", { e: "Same from inside?", c: "is_palindrome" }]] },
      { k: "s", n: { e: "Old sign, or the sign on the glass", c: "s" }, t: "text", max: 20 },
      { k: "t", n: { e: "New sign (first question only)", c: "t (only for is_anagram)" }, t: "text", max: 10 },
    ],
    // each question gets a sign that suits it; phones like to type curly quotes and long dashes
    fix(n, k) { for (const x of ["s", "t"]) n[x] = n[x].replace(/[\u2018\u2019\u00b4`]/g, "'").replace(/[\u2013\u2014]/g, "-"); if (k === "ask") { if (n.ask === "glass" && clean(n.s) === "apple") n.s = GLASS; if (n.ask === "tiles" && n.s.length > 10) { n.s = "Apple"; n.t = "Lapel"; } } return n; },
    check: ({ ask, s, t }) => {
      const L = ask === "tiles" ? [s, t] : [s];
      return L.some(x => !clean(x)) ? "Every sign needs at least one letter, so this one has to stay." : L.some(x => !/^[a-z ',.!?-]+$/i.test(x)) ? "Use the letters A to Z, spaces and ' , . ! ? -" : ask === "tiles" && L.some(x => x.length > 10) ? "A sign has room for 10 tiles. Take one off first." : s.length > 20 ? "The glass has room for 20 tiles. Take one off first." : "";
    },
    turn: { inp: { ask: "tiles", s: "Steel", t: "Sleet" }, e: "Another shop: the old sign says STEEL, the new one should say SLEET. Will it work this time?", c: "Two other strings: \"Steel\" and \"Sleet\". What does is_anagram return this time?" },
    tries: [
      { n: "Listen, Silent", inp: { ask: "tiles", s: "Listen", t: "Silent" } },
      { n: { e: "Orange, Groan: a tile too many", c: "One left: Orange, Groan" }, inp: { ask: "tiles", s: "Orange", t: "Groan" } },
      { n: { e: "Glass door: Never odd or even", c: "is_palindrome: Never odd or even" }, inp: { ask: "glass", s: GLASS, t: "Lapel" } },
      { n: { e: "Glass door: Tacos, cat", c: "is_palindrome: Tacos, cat" }, inp: { ask: "glass", s: "Tacos, cat", t: "Lapel" } },
    ],
    random(r) {
      const pick = L => L[Math.floor(r() * L.length)];
      if (r() < .35) return { ask: "glass", s: pick(["Taco cat", "Step on no pets", "Race car", "Was it a car?", "Level", "Top spot", "Noon, moon", "Kayaks", "No lemon, no melon", "Hello", "Madam, I'm Adam"]), t: "Lapel" };
      const [s, t] = pick([["Melon", "Lemon"], ["Stable", "Tables"], ["Seller", "Lesser"], ["Bakery", "Break"], ["Night", "Thing"], ["Garden", "Danger"], ["Tea room", "Moor tea"], ["Bottle", "Little"], ["Below", "Elbow"], ["Teapot", "Potato"], ["Dessert", "Deserts"]]);
      return r() < .5 ? { ask: "tiles", s, t } : { ask: "tiles", s: t, t: s };
    },
    hint: { e: "There is a second question to try: does a sign on a glass door read the same from inside?", c: "There is a second function to try: <code>is_palindrome</code>, with one index at each end." },
    code: ({ ask }) => ask === "tiles" ? R`def is_anagram(s, t):
    count = [0] * 26
    for ch in s.lower():
        if ch.isalpha():
            count[ord(ch) - ord("a")] += 1
    for ch in t.lower():
        if ch.isalpha():
            i = ord(ch) - ord("a")
            if count[i] == 0:
                return False
            count[i] -= 1
    return sum(count) == 0` : R`def is_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right:
        if not s[left].isalpha():
            left += 1
        elif not s[right].isalpha():
            right -= 1
        elif s[left].lower() != s[right].lower():
            return False
        else:
            left += 1
            right -= 1
    return True`,
    run({ ask, s, t }, add) {
      if (ask === "tiles") {
        const count = Array(26).fill(0), A = clean(s), Z = clean(t), st = { count, a: 0, z: 0, cur: null, slot: null, res: null, bad: false };
        add(2, st, `Can the tiles of ${U(s)} spell ${U(t)}, with none left over? First you sort the old tiles into a cabinet with 26 drawers, one for each letter.`, `${c("count")} has one slot for each letter: slot 0 is ${c("a")}, slot 25 is ${c("z")}. All of them start at 0.`);
        [...s].forEach((x, k) => {
          st.a = k + 1; if (!isL(x)) return;
          const ch = x.toLowerCase(), i = AZ.indexOf(ch), n = ++count[i], nth = count.reduce((p, q) => p + q, 0); st.cur = k; st.slot = i;
          add([3, 4, 5], st,
            nth === 1 ? `${U(ch)} goes into its own drawer. You don't note where it stood on the sign, because tiles can be put in any order.` : n > 1 ? `Another ${U(ch)}. Now that drawer holds ${n}, and that is worth knowing: the new sign may need ${n} as well.` : nth === 2 ? `${U(ch)} has a drawer too. Later you can go straight to it, without searching through a pile.` : nth === A.length ? `${U(ch)} was the last one. The old sign is empty, and the drawers know how many there are of each letter.` : `${U(ch)} goes into its drawer. ${tiles(nth)} put away.`,
            nth === 1 ? `${c(`ord("${ch}") - ord("a")`)} is ${i}, so this letter is counted in slot ${i}. The position in ${c("s")} is thrown away on purpose.` : n > 1 ? `${c(ch)} again, so slot ${i} goes up to ${n}. A set would only remember that ${c(ch)} occurs.` : nth === 2 ? `${c(ch)} is counted in slot ${i}. The slot is worked out, not searched, so this takes the same time for every letter.` : nth === A.length ? `Slot ${i} goes from 0 to 1. The loop has read every character of ${c("s")} once, and it never has to look at ${c("s")} again.` : `${c(ch)} is new, so slot ${i} goes from 0 to 1. ${nth} letters counted.`,
            nth === 1 && A.length > 1 ? { q: { e: "What do you need to know about the old sign?", c: "What has to be stored about s?" }, opts: [{ e: "Which letters it has", c: "The set of its letters" }, { e: "How many it has of each letter", c: "How often each letter occurs" }, { e: "Which letters, and in which order", c: "The letters and their positions" }], a: 1, why: { e: "The order can change, so forget it. But one tile isn't enough when the new sign needs that letter twice.", c: "Order doesn't matter for an anagram, but numbers do: a set can't tell one letter from two of the same." } } : null);
        });
        const T = tally(t), repeat = [...new Set(Z)].some(ch => T[ch] > 1); let asked = false, used = 0; const seen = {};
        st.cur = null; st.slot = null;
        for (let k = 0; k < t.length; k++) {
          const x = t[k]; if (!isL(x)) { st.z = k + 1; continue; }
          const ch = x.toLowerCase(), i = AZ.indexOf(ch), had = count[i]; seen[ch] = (seen[ch] || 0) + 1; used++;
          let q = null;
          if (!asked && used > 1 && (had === 0 || seen[ch] > 1)) {
            asked = true;
            const was = tally(s)[ch] || 0, left = U(ch) + " " + times(was), more = seen[ch] > 1;
            q = had ? { q: { e: `The new sign needs another ${U(ch)}. Can you take one?`, c: `The next ch is "${ch}" again. Is count[${i}] still above 0?` }, opts: [{ e: `No, ${U(ch)} was used before`, c: `No, "${ch}" is used up` }, { e: "Yes, there is still one in the drawer", c: "Yes, one can still be taken away" }], a: 1, why: { e: `The old sign had ${left}, and you have used only ${seen[ch] - 1} so far.`, c: `It was counted up to ${was} and down ${times(seen[ch] - 1)}, so ${had} ${had === 1 ? "is" : "are"} left.` } }
              : { q: { e: `The next tile you need is ${more ? "another " : ""}${U(ch)}. What happens?`, c: `The next ch is "${ch}"${more ? " again" : ""}. What does the code do?` }, opts: [more ? { e: `You take it: the old sign has ${U(ch)}`, c: `Go on, because "${ch}" is in s` } : { e: `You use another tile for ${U(ch)}`, c: `Skip "${ch}" and go on` }, { e: "You can't, so the answer is no", c: "Return False" }, { e: "You note it and check the other tiles", c: "Remember it and return at the end" }], a: 1, why: { e: was ? `The old sign had ${left}, and ${was === 1 ? "that one is" : "those are"} used up. No later tile can bring one back.` : `The old sign had no ${U(ch)}. No later tile can change that.`, c: `count[${i}] was counted up to ${was}${more ? ` and down ${times(seen[ch] - 1)}` : ""}, so it is 0. Slots never go up again in this loop.` } };
          }
          st.cur = k; st.slot = i;
          if (!had) {
            st.bad = true; st.res = false;
            add([6, 7, 8, 9], st, `The drawer for ${U(ch)} is empty, so the new sign can't be made. ${clean(t.slice(k + 1)) ? "You can stop here: the tiles after this one can't change that." : "It needs one more than the old sign can give."}`, `${c(`count[${i}]`)} is 0, but ${c("t")} needs one more ${c(ch)}. ${clean(t.slice(k + 1)) ? "The slot can't go up again, so the rest doesn't matter." : "There is nothing left to take away."}`, q);
            const A1 = tally(s), kinds = Object.keys(A1).sort().join("") === Object.keys(T).sort().join(""), more = Object.keys(T).filter(z => T[z] > (A1[z] || 0)), less = Object.keys(A1).filter(z => A1[z] > (T[z] || 0)), some = f => and(more.length > 4 ? more.slice(0, 3).map(f).concat("others") : more.map(f));
            add(10, st, kinds && less.length ? `Both signs use the same letters, and still it fails: ${U(t)} has ${U(more[0])} ${times(T[more[0]])}, ${U(s)} only ${A1[more[0]] === 1 ? "once" : times(A1[more[0]])}.` : `${U(t)} needs more of ${some(U)} than ${U(s)} has. So the answer is no.`,
              kinds && less.length ? `Returns ${c("False")}: both strings use the same set of letters, but ${c("t")} has too many ${and(more.map(c))}. Counting is O(n), and sorting both strings would be O(n log n).` : `Returns ${c("False")}: ${c("t")} has more ${some(c)} than ${c("s")}. Counting reads each character at most once: O(n), with 26 slots however long the strings are.`);
            return false;
          }
          count[i]--; st.z = k + 1;
          add([6, 7, 8, 9, 11], st, used === 1 ? `The new sign needs ${/[AEFHILMNORSX]/.test(U(ch)) ? "an" : "a"} ${U(ch)}. One look in its drawer is enough, so take it out.` : count[i] ? `${U(ch)} is there. ${tiles(count[i])} ${count[i] === 1 ? "stays" : "stay"} in that drawer for later.` : `There is one ${U(ch)} left, so take it. That drawer is empty now.`,
            used === 1 ? `Now ${c("t")} counts down. ${c(`count[${i}]`)} was ${had}, so there is ${/[aefhilmnorsx]/.test(ch) ? "an" : "a"} ${c(ch)} to use up.` : `${c(`count[${i}]`)} goes from ${had} to ${had - 1}. ${had === 1 ? `Every ${c(ch)} of ${c("s")} is used up.` : "The rest can still be needed."}`, q);
        }
        st.cur = st.slot = null; st.z = t.length;
        const rest = count.reduce((p, q) => p + q, 0), L = AZ.split("").filter((_, i) => count[i]); st.res = !rest;
        add([6, 12], st, rest ? `Every tile you needed was there, but ${L.map(z => count[AZ.indexOf(z)] > 1 ? `${count[AZ.indexOf(z)]} ${U(z)}` : U(z)).join(", ")} ${rest === 1 ? "is" : "are"} left over. So the two signs don't have the same tiles.` : `Yes! All drawers are empty again, so both signs have exactly the same tiles. You read each sign only once and never compared places.`,
          rest ? `${c("sum(count)")} is ${rest}, so it returns ${c("False")}: ${c("s")} has letters that ${c("t")} doesn't use. Without this last line, "Orange" and "Groan" would pass.` : `${c("sum(count)")} is 0, so it returns ${c("True")}: the strings are anagrams. Each string was read once, so it is O(n). Sorting both and comparing also works, but is O(n log n).`,
          { q: { e: "The new sign is finished. Do both signs have the same tiles?", c: "The loop is over without a return. What does the last line give?" }, opts: [{ e: "Yes, because every tile was found", c: "Always True, since nothing was missing" }, { e: "Yes, and the drawers are empty", c: "True, because the sum is 0" }, { e: "No, something is left over", c: `False, because the sum isn't 0` }], a: rest ? 2 : 1, why: rest ? { e: `The old sign had ${tiles(A.length)} and the new one used only ${Z.length}.`, c: `s has ${A.length} letters and t has ${Z.length}, so ${rest} ${rest === 1 ? "is" : "are"} still counted.` } : { e: "Finding every tile is not enough. There must be nothing left over either, and there isn't.", c: "\"Nothing was missing\" isn't enough on its own. The sum also shows that nothing is left over." } });
        return !rest;
      }
      // two pointers from both ends
      const st = { left: 0, right: s.length - 1, done: [], cmp: false, res: null }; let first = true, skipAsked = false, counted = false, met = 0;
      add(2, st, `The sign hangs on a glass door. Kim reads it from outside, Omar from inside, so Omar starts at the other end. Do they both read out the same letters?`, `${c("left")} starts at the first character, ${c("right")} at the last. Is ${c("s")} a palindrome, if spaces, signs and capitals don't count?`);
      while (st.left < st.right) {
        const { left, right } = st, a = s[left], b = s[right];
        if (!isL(a) || !isL(b)) {
          const L = !isL(a), lone = !isL(L ? b : a), who = L ? "Kim" : "Omar", other = L ? "Omar" : "Kim", ch = L ? a : b, v = L ? "left" : "right";
          const q = skipAsked || first || lone ? null : { q: { e: `${who} is at ${name(ch)}, ${other} at a letter. What now?`, c: `${v} is at "${ch}", the other index at a letter. What moves?` }, opts: [{ e: "Both move on", c: "left and right" }, { e: "They stop: the sign isn't the same", c: "Nothing: return False" }, { e: `Only ${who} moves on`, c: `Only ${v}` }], a: 2, why: { e: `${name(ch)[0].toUpperCase() + name(ch).slice(1)} isn't read out. If ${other} moved too, ${other}'s letter would never be checked.`, c: `If both moved, the letter on the other side would be skipped without a partner.` } };
          skipAsked = skipAsked || !!q; st.cmp = false; st.done.push(L ? left : right); if (L) st.left++; else st.right--;
          add(L ? [3, 4, 5] : [3, 4, 6, 7], st, `Nobody reads ${name(ch)} out, so ${who} steps over it. ${other} waits${lone ? " for a letter to compare with" : ", because that letter still needs its partner"}.`, `${c(`s[${L ? left : right}]`)} is not a letter, so only ${c(v)} moves. ${c(L ? "right" : "left")} stays until it has something to compare with.`, q);
          continue;
        }
        const same = a.toLowerCase() === b.toLowerCase(); st.cmp = true; met++;
        const cap = a !== b, N = clean(s).length, half = N >> 1;
        const size = x => x === U(x) ? "big" : "small", q = !first ? null : cap && same ? { q: { e: `Kim is at a ${size(a)} ${a}, Omar at a ${size(b)} ${b}. Can they go on?`, c: `s[${left}] is "${a}" and s[${right}] is "${b}". What would this code do without .lower()?` }, opts: [{ e: "No, the two tiles look different", c: "Go on, it is the same letter" }, { e: "Yes, both read out the same letter", c: "Return False here" }], a: 1, why: { e: "They read letters out, and size can't be heard. In a real question, ask first whether capitals count.", c: `For Python, "${a}" and "${b}" are two different characters. Ask in the interview whether case matters.` } } : N > 3 ? { q: { e: `The sign has ${N} letters. How many pairs do they have to compare at most?`, c: `There are ${N} letters. How many comparisons at most?` }, opts: [N, half, N - 1].map(v => ({ e: v + " pairs", c: String(v) })), a: 1, why: { e: `Each pair settles two letters.${N % 2 ? " The one in the middle needs no partner." : ""}`, c: `Each comparison settles two characters${N % 2 ? ", and the middle one needs no partner" : ""}.` } } : null; counted = !!q && !(cap && same); first = false;
        if (!same) {
          st.res = false;
          add([3, 4, 6, 8, 9], st, `Kim says ${U(a)}, Omar says ${U(b)}. One pair that differs is enough to answer: <b>no</b>.`, `${c(a.toLowerCase())} and ${c(b.toLowerCase())} differ, so it returns ${c("False")} at once. After ${met} ${met === 1 ? "comparison" : "comparisons"} the rest doesn't matter.`, q);
          return false;
        }
        add([3, 4, 6, 8, 11, 12], st, met === 1 ? `Both say ${U(a)}. This pair is settled for good, so both can step inwards.` : cap ? `Both say ${U(a)}. A capital and a small letter have the same name, so that counts.` : met === 2 && right - left > 2 ? `Both say ${U(a)}. What's left to check is just a shorter sign.` : `Both say ${U(a)}, so ${2 * met} letters are settled.`,
          met === 1 ? `${c(`s[${left}]`)} and ${c(`s[${right}]`)} match${cap ? ` after ${c(".lower()")}` : ""}. No later step has to look at them again, so both indexes move in.` : cap ? `${c(".lower()")} makes ${c(a)} and ${c(b)} equal. Without it this would return ${c("False")}.` : met === 2 && right - left > 2 ? `A match, so ${c("left")} and ${c("right")} both move. The question stays the same for the part between them.` : `${c(a.toLowerCase())} on both sides. ${met} comparisons have settled ${2 * met} letters.`, q);
        st.done.push(left, right); st.left++; st.right--; st.cmp = false;
      }
      const mid = st.left === st.right && isL(s[st.left]); st.res = true; if (mid) st.done.push(st.left);
      add([3, 13], st, `<b>Yes</b>, it reads the same from both sides. ${met ? `${met} ${met === 1 ? "pair was" : "pairs were"} enough for ${clean(s).length} letters` : "One letter needs no pair"}${mid ? `, because ${U(s[st.left])} in the middle is its own partner` : ""}. `,
        `${c("left &lt; right")} is false, so every pair has been compared: ${c("True")}. That is O(n) time and no copy. A cleaned copy with ${c("s == s[::-1]")} is shorter to write, but needs O(n) extra memory.`,
        met > 1 && !counted ? { q: { e: mid ? `Only the ${U(s[st.left])} in the middle is left. Is that a problem?` : "Kim and Omar have met. Must they walk on to the other end?", c: mid ? `left and right are both ${st.left}. Is one more comparison needed?` : `left is ${st.left} and right is ${st.right}. Must the loop go on to the ends?` }, opts: mid ? [{ e: "Yes, it has no partner", c: "Yes, one character has no pair" }, { e: "No, it is the same from both sides", c: "No, it would only be compared with itself" }] : [{ e: "Yes, half of the sign is not read yet", c: "Yes, each index saw only one half" }, { e: "No, every pair has been checked", c: "No, the same pairs would come again" }], a: 1, why: mid ? { e: "Both would say the same tile. A sign with an odd number of letters always has such a middle.", c: "A character always equals itself. That is why the loop says <code>left &lt; right</code>, not <code>&lt;=</code>." } : { e: "Behind the middle, Kim would only say what Omar has said already.", c: "After they cross, s[left] and s[right] are pairs that were compared before, the other way round." } } : null);
      return true;
    },
    draw(s, { inp, code, end }) {
      const show = ch => code ? ch : U(ch);
      if (inp.ask === "glass") {
        const a = inp.s[s.left], b = inp.s[s.right], over = s.res !== null;
        return [
          { t: "cells", can: code ? "Press a character to remove it" : "Press a tile to take it off", cap: code ? "s" : "Sign on the glass", idx: code, ptr: over && s.res ? {} : code ? { left: s.left, right: s.right } : { Kim: s.left, Omar: s.right },
            items: [...inp.s].map((ch, i) => ({ v: ch, tap: "p" + i, lbl: `Take away ${ch === " " ? "the space" : ch}, place ${i + 1}`, cls: !isL(ch) ? "dim" : s.res ? "ok" : (i === s.left || i === s.right) && s.cmp ? (s.res === false ? "bad" : "ok") : s.done.includes(i) ? "seen" : i === s.left || i === s.right ? "on" : "" })) },
          !code ? { t: "list", k: "who", kind: "plain", items: [["Kim", "woman", a, "outside"], ["Omar", "man", b, "inside"]].map(([n, p, ch, w]) => ({ k: n, pic: p, v: over && s.res ? `${n}: yes` : `${n}: ${ch === " " ? "space" : U(ch)}`, sub: w, cls: s.res ? "ok" : over ? "bad" : "" })) } : { t: "vars", items: over && s.res ? [[code ? "return" : "Same from both sides?", code ? "True" : "yes", "ok"]] : [[code ? "s[left]" : "Kim is at", a === " " ? "space" : a], [code ? "s[right]" : "Omar is at", b === " " ? "space" : b]].concat(over ? [[code ? "return" : "Same from both sides?", code ? "False" : "no", "bad"]] : []) },
        ];
      }
      const inT = s.a >= inp.s.length && (s.z > 0 || s.cur !== null && s.slot !== null && s.bad), rows = [];
      const total = s.count.reduce((p, q) => p + q, 0), putting = s.cur !== null && s.z === 0 && !s.bad;
      const slot = i => { const n = s.count[i], l = show(AZ[i]); return { v: n ? `${l} ${n}` : l, tap: "d" + AZ[i], lbl: `Add ${U(AZ[i])} to the new sign (${tiles(n)} in the drawer)`, cls: i === s.slot ? (s.bad ? "bad" : "on") : s.res === false && !s.bad && n ? "bad" : n ? "seen" : "" }; };
      for (let y = 0; y < 26; y += 7) rows.push(Array.from({ length: Math.min(7, 26 - y) }, (_, x) => slot(y + x)));
      // the simple view shows one sign at a time: the old one while its tiles are put away, then the new one
      const shop = (word, sign, pic, v) => !code && clean(sign) === word ? [{ k: "shop", pic, v }] : [];
      const first = s.a < inp.s.length || s.z === 0 && s.res === null && !s.bad && !end;
      return [
        { t: "cells", k: "old", can: code ? "Press a character to remove it" : "Press a tile to take it off", half: true, more: !first, cap: code ? "s" : "Old sign", items: shop("apple", inp.s, "fruit", "fruit").concat([...inp.s].map((ch, i) => ({ v: show(ch), tap: "s" + i, lbl: `Take ${ch === " " ? "the space" : ch} off the old sign`, cls: !isL(ch) ? "dim" : putting && i === s.cur ? "on" : i < s.a ? "seen" : "" }))) },
        { t: "cells", k: "new", can: code ? "Press a character to remove it" : "Press a tile to take it off", half: true, more: first, cap: code ? "t" : "New sign", items: shop("lapel", inp.t, "scissors", "tailor").concat([...inp.t].map((ch, i) => ({ v: show(ch), tap: "t" + i, lbl: `Take ${ch === " " ? "the space" : ch} off the new sign`, cls: !isL(ch) ? "dim" : inT && s.bad && i === s.cur ? "bad" : i < s.z ? "ok" : "" }))) },
        { t: "grid", k: "dr", can: code ? "Press a slot to add that letter to t" : "Press a drawer to add its letter", cap: code ? `count: slot 0 is a, slot 25 is z. The sum is ${total}` : `Drawers, one for each letter: ${tiles(total)} inside`, cells: rows },
      ];
    },
    tap(k, s, inp) {
      const i = +k.slice(1), cut = x => x.slice(0, i) + x.slice(i + 1);
      if (k[0] === "d") inp.t += inp.t && inp.t === U(inp.t) ? U(k[1]) : k[1];
      else if (k[0] === "t") inp.t = cut(inp.t); else inp.s = cut(inp.s);
      return { inp };
    },
    goals: [
      { n: { e: "Repair the new sign, so that it uses all the tiles of APPLE in another order", c: "Make t an anagram of \"Apple\" that isn't \"apple\" itself" }, ok: x => x.end && x.inp.ask === "tiles" && x.result && clean(x.inp.s) === "apple" && clean(x.inp.t) !== "apple", by: { inp: { ask: "tiles", s: "Apple", t: "Appel" } },
        hint: { e: "LAPEL has one letter too often, and another one is missing. Which ones?", c: "\"Lapel\" has one letter too often, and another one is missing. Which ones?" }, how: { e: "It spells APPEL. Each tile of APPLE is taken out of its drawer once, and at the end all the drawers are empty.", c: "It uses \"Appel\". Every count goes up in the first loop and back down to 0 in the second, so the sum is 0." } },
      { n: { e: "Old sign BANANA: find a new one with the same letters and just as many tiles, that still fails", c: "s = \"Banana\": a t with the same set and length that returns False" }, ok: x => x.end && x.inp.ask === "tiles" && !x.result && clean(x.inp.s) === "banana" && clean(x.inp.t).length === 6 && [...new Set(clean(x.inp.t))].sort().join("") === "abn", by: { inp: { ask: "tiles", s: "Banana", t: "Bananb" } },
        hint: { e: "Use only A, B and N. But change how often one of them comes.", c: "Use only a, b and n. But change how often one of them comes." }, how: { e: "It spells BANANB: 6 tiles, and only A, B and N. But it needs B twice, and BANANA has only one B.", c: "It uses \"Bananb\". The set of letters and the length are the same, but count for b is 0 when the second b comes." } },
      { n: { e: "Glass door: take just one letter off NEVER ODD OR EVEN, so that it still reads the same", c: "Remove one letter of \"Never odd or even\" and keep it a palindrome" }, ok: x => x.end && x.inp.ask === "glass" && x.result && clean(x.inp.s) === "neverodoreven", by: { inp: { ask: "glass", s: "Never od or even", t: "Lapel" } },
        hint: { e: "Under \"Question\", choose \"Same from inside?\". Only the letter in the middle needs no partner.", c: "Under \"Function\", choose is_palindrome. Only the middle character needs no partner." }, how: { e: "It takes away one D of ODD. The other D is now alone in the middle and is its own partner. All other letters keep theirs.", c: "It removes one d of \"odd\". The other d is now the middle character, and all the other pairs stay as they were." } },
    ],
    think: ["Ask: <b>does the order matter?</b> If not, count the letters and forget where they stood.", "\"The same backwards\" or \"from both ends\" means two pointers that walk towards each other.", "Ask first: do capitals, spaces and punctuation count? Can it be empty? Many mistakes with text are questions nobody asked.", "A string can't be changed in place. Build a new one from a list of pieces and one <code>join</code>, not with <code>+=</code> in a loop."],
    life: ["A word game that checks whether your letters can make a word only has to count them. It doesn't try every order.", "Checking that everything came back after a trip: count the tents, the pans and the torches. The order in the bag doesn't matter.", "In DNA, many places where an enzyme cuts read the same on both strands, each read in its own direction. Biologists call them palindromes too."],
    map: [["The tiles of a sign, in a row", "The string <code>s</code>, with indexes from 0"], ["26 drawers, one for each letter", "<code>count = [0] * 26</code>"], ["Going straight to the right drawer", "<code>ord(ch) - ord(\"a\")</code>"], ["An empty drawer when you need a tile", "<code>count[i] == 0</code>, so <code>return False</code>"], ["Tiles left over", "<code>sum(count)</code> is not 0"], ["Kim outside, Omar inside", "<code>left</code> and <code>right</code>"]],
    limit: "Real letters on glass also look mirrored from behind; here only their order counts. And 26 drawers are enough for A to Z only: for other alphabets, use a dictionary or a <code>Counter</code>.",
    py: ({ ask, s, t }) => ask === "tiles" ? `is_anagram(${JSON.stringify(s)}, ${JSON.stringify(t)})` : `is_palindrome(${JSON.stringify(s)})`,
  });
})();
