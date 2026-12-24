// Dijkstra: the quickest drive across a small town, planned with a pile of paper slips (the heap).
(() => {
  const POS = { Home: [32, 122], Park: [110, 38], Mill: [110, 206], Bank: [184, 122], Lake: [258, 38], Farm: [258, 206], Beach: [326, 122] };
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
    story: { e: "The number on a road says how many minutes it takes. Sam looks for the quickest way and writes paper slips: a place, and the time to get there. The slip with the smallest time is always next.", c: "Places are nodes, minutes are edge weights, the slips are a <b>heap</b> of <code>(time, place)</code>. An improved place is pushed again, and its old entry is skipped later." },
    start: { set: "goal", start: "Home", goal: "Beach", roads: TOWN },
    keep: true,
    inputs: [{ k: "set", n: { e: "Pressing a place changes", c: "Pressing a node sets" }, t: "pick", opts: [["goal", { e: "where to go", c: "goal" }], ["start", { e: "where to start", c: "start" }]] }],
    check: ({ roads }) => sane(roads) ? "" : "Now driving round in a circle would save time again and again, without end. Make another road slower.",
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
      add([2, 3, 4], s(null), `Sam is at ${start} and wants to get to ${goal}. The first slip says: ${start}, 0 minutes.${gift ? ` One road can't be real: driving along the arrow from ${ends(gift)[0]} to ${ends(gift)[1]} gives back ${-roads[gift]} min.` : ""}`, `The heap holds one entry, <code>(0, ${start})</code>. <code>came_from</code> will remember the place before each place.${gift ? ` The edge ${ends(gift)[0]} → ${ends(gift)[1]} goes one way and weighs ${m(roads[gift])}.` : ""}`);
      while (heap.length) {
        const [d, p] = heap[0]; pops++;
        if (d > dist[p]) {
          const q = askOld ? null : { q: { e: `The next slip says ${p}, ${m(d)} min. But Sam already knows a way to ${p} in ${m(dist[p])} min. What now?`, c: `The next entry is (${d}, ${p}), but dist[${p}] is ${dist[p]}. What happens?` }, opts: [{ e: `Change the time of ${p} to ${m(d)} min`, c: `dist[${p}] becomes ${d}` }, { e: "Throw this slip away", c: "Skip it with continue" }, { e: `Look at all the roads from ${p} once more`, c: `Relax the edges of ${p} again` }], a: 1, why: { e: `The slip was written before the quicker way was found. Everything it could tell is already known, only better.`, c: "It was pushed before a shorter way was found. heapq can't change an entry inside the heap, so old ones are skipped when they come out." } };
          if (!pending) askOld = askOld || !!q;
          heap.shift(); add([5, 6, 7, 8], Object.assign(s(null), { old: p }), `An old slip: ${p}, ${m(d)} min. Sam has since found a way that takes only ${m(dist[p])} min, so this slip goes in the bin.`, `<code>${d} &gt; dist[${p}]</code>, which is ${dist[p]}. This entry is out of date, so <code>continue</code> skips it.`, ask(q)); continue;
        }
        const others = heap.slice(1);
        const q = pops === 2 && others.length && !neg ? { q: { e: `The smallest slip is ${p}, ${d} min. Could Sam still find a quicker way to ${p} later?`, c: `(${d}, ${p}) is about to be popped. Can dist[${p}] still get smaller later?` }, opts: [{ e: "Yes, through a place Sam hasn't looked at yet", c: "Yes, through a node that is popped later" }, { e: `No, ${d} min is final`, c: `No, ${d} is final` }], a: 1, why: { e: `Any other way to ${p} starts with one of the other slips. Those take at least ${d} min already, and more roads only add time.`, c: `Every other entry is at least ${d}, and weights are never negative, so a detour can't come out smaller.` } } : null;
        heap.shift(); const again = done.includes(p); if (!again) done.push(p);
        if (p === goal) { add([5, 6, 7, 9, 10], s(p), `The smallest slip is now ${p}, ${m(d)} min. ${neg ? "Sam takes that as final and stops looking." : "Every other slip is at least as long, so nothing can beat it. Sam can stop."}`, `The goal itself is popped with ${d}, so its distance ${neg ? "is taken as final" : "is final"} and <code>break</code> ends the search.`, ask(q)); break; }
        add([5, 6, 7, 9], s(p), again ? `${p} comes up again, now with ${m(d)} min, although Sam took an earlier time as final. Only a road that gives back time can do that. Next: the roads from ${p}, once more.` : p === start && pops === 1 ? `Take the only slip and look at the roads from ${p}.` : pops === 2 && !neg ? `${p} has the smallest time, ${d} min. All other slips take at least as long, so there can't be a quicker way to ${p}: ${d} min is final.` : `The smallest slip is ${p}, ${m(d)} min. ${neg ? "Sam takes that as final, too." : "Every other slip is at least as long, so this time is final."} Next: the roads from ${p}.`, `<code>heappop</code> gives the smallest entry, <code>(${d}, ${p})</code>. ${again ? `${p} was popped before with a larger distance, so "popped means final" was wrong there.` : neg ? `The code trusts ${d} as final, which is only right without negative edges.` : `No other entry is smaller, so <code>dist[${p}] = ${d}</code> is final.`}`, ask(q));
        // all roads from here
        const E = [], X = [], lines = [], hot = [], fresh = [], none = []; let sumQ = null;
        for (const [n, w, e] of near(roads, p)) {
          const v = d + w, old = dist[n]; lines.push(11, 12, 13);
          if (old !== undefined && v >= old) { none.push(n); continue; }
          if (!askSum && !sumQ && old !== undefined && d > 0 && w > 0) {
            const o = [...new Set([v, old, w, old + w])].filter((x, k) => k < 4).sort((a, b) => a - b);
            if (o.length > 2) sumQ = { q: { e: `${p} is ${pl(d, "minute")} from ${start}, and the road from ${p} to ${n} takes ${w}. So far the best time to ${n} is ${old}. What will it be now?`, c: `d = ${d}, the edge ${p} to ${n} weighs ${w}, and dist[${n}] is ${old}. What is dist[${n}] afterwards?` }, opts: o.map(x => ({ e: x + " min", c: String(x) })), a: o.indexOf(v), why: { e: `${d} to ${p} plus ${w} more is ${v}. That beats ${old}, so the time changes. If the sum were longer, the old time would stay.`, c: `new = ${d} + ${w} = ${v}, and ${v} < ${old}, so the entry is replaced.` } };
          }
          lines.push(14, 15, 16); dist[n] = v; from[n] = p; heap.push([v, n]); hot.push(e); fresh.push(n);
          E.push(`${n} takes ${d ? sum(d, w) + " = " + m(v) : m(v)} min${old === undefined ? "" : `, better than ${m(old)}`}`); X.push(`<code>dist[${n}] = ${m(v)}</code>${old === undefined ? "" : ` (was ${m(old)})`}`);
        }
        heap.sort(less); if (sumQ) askSum = true;
        const no = none.filter(n => n !== from[p]);
        add(lines.length ? lines : [11], s(p, hot, fresh),
          E.length ? `From ${p}: ${E.join("; ")}. ${E.length > 1 ? `Sam writes ${E.length} new slips` : "Sam writes a new slip"}${no.length ? `, but finds nothing better for ${and(no)}` : ""}.` : none.length ? `No road from ${p} gives a better time than Sam already has, so there is no new slip.` : `No open road leads away from ${p}, so there is no new slip.`,
          E.length ? `${X.join(", ")}. ${X.length > 1 ? `${X.length > 2 ? `All ${X.length}` : "Both"} are pushed, and their <code>came_from</code>` : "It is pushed, and its <code>came_from</code>"} is now <code>${p}</code>.${no.length ? ` Not smaller: ${and(no)}.` : ""}` : none.length ? `No sum is smaller than the <code>dist</code> already known, so nothing is pushed.` : `<code>graph[${p}]</code> is empty, so the loop does nothing.`, ask(sumQ));
        if (!askStop && !neg && goal in dist && heap[0][1] !== goal && heap.some(h => h[0] < dist[goal] && h[0] === dist[h[1]])) { askStop = true; pending = { q: { e: `Sam now has a way to ${goal} that takes ${dist[goal]} min. Can Sam stop here?`, c: `dist[${goal}] is ${dist[goal]} now. Can the search stop here?` }, opts: [{ e: `Yes, ${goal} has been found`, c: "Yes, the goal has a distance" }, { e: "No, there are slips with a smaller time", c: "No, smaller entries are still in the heap" }], a: 1, why: { e: `A quicker way may start with one of those slips. The time to ${goal} is only sure when its own slip is the smallest.`, c: `One of the smaller entries may lead to a shorter way. A distance is final when it is popped, not when it is first written down.` } }; }
      }
      const E = x => Object.assign(s(null), { end: true }, x);
      if (!(goal in dist)) { add([5, 17, 18], E({ route: null }), `No slips are left, and none of them said ${goal}. With these roads shut, nobody can drive from ${start} to ${goal}.`, `The heap is empty and <code>${goal}</code> never got a distance, so the answer is <code>None</code>.`); return null; }
      const route = back(from, start, goal), time = dist[goal], n = route.length - 1, F = fewest(roads, start, goal), real = T.d[goal], wrong = real < time, best = back(T.by, start, goal);
      const gave = neg && legs(route).some(e => roads[e] < 0);
      add([17, 19, 20, 21, 22], E({ route, best: wrong ? best : null }),
        wrong ? `Sam's answer is ${m(time)} min (red), but the way ${way(best)} takes only ${m(real)} min (green). Sam stopped too early, because one road gives back time. No real road can do that, so for real drives the smallest slip can be trusted.`
          : gave ? `Sam's answer is ${way(route)}, ${m(time)} min. This time it is right, because the road that gives back time was looked at before ${goal} became the smallest slip. With other numbers it can be wrong.`
          : `Sam reads "Best way" backwards from ${goal} to ${start}. The quickest way is ${way(route)}: ${m(time)} min. ${n > F.n ? `It uses ${pl(n, "road")}. The quickest one with only ${pl(F.n, "road")} takes ${m(F.time)} min.` : `No other way uses fewer roads.`}`,
        wrong ? `Returns <code>(${time}, …)</code>, but the shortest distance is ${m(real)}. <code>${goal}</code> was popped before the negative edge was seen. With negative weights a popped distance isn't final: use Bellman-Ford.`
          : gave ? `Returns <code>(${m(time)}, …)</code>, which is right, but nothing guarantees it: here the negative edge happened to be relaxed before <code>${goal}</code> was popped. With negative weights use Bellman-Ford.`
          : `<code>came_from</code> is followed back from <code>${goal}</code>, then reversed. ${n > F.n ? `BFS would pick ${pl(F.n, "edge")} with a total of ${m(F.time)}; Dijkstra finds ${n} with ${m(time)}. ` : ""}O((V + E) log V) with this heap.`,
        neg ? { q: { e: `Sam's answer is ${m(time)} min. Look at the map: is there a quicker way to ${goal}?`, c: `The search stopped with dist[${goal}] = ${m(time)}. Is that the shortest distance?` }, opts: [{ e: `No, ${m(time)} min is the quickest`, c: `Yes, it is ${m(time)}` }, { e: "Yes, there is a quicker one", c: "No, there is a shorter path" }], a: wrong ? 1 : 0, why: wrong ? { e: `${way(best)} takes ${m(real)} min. Its first part looked too long, so Sam never got to the road that gives back time.`, c: `${way(best)} has length ${m(real)}. The negative edge starts at Park, and Park was never popped.` } : { e: `No other way comes to less than ${m(time)} min.`, c: `No path is shorter than ${m(time)}. But with a negative edge that has to be checked; the algorithm no longer guarantees it.` } } : null);
      return [time, route];
    },
    draw(s, { inp: { roads, start, goal, set }, code }) {
      const on = s.route ? legs(s.route) : [], best = s.best ? legs(s.best) : [], tree = Object.entries(s.from).map(([a, b]) => key(a, b)), min = v => code ? m(v) : m(v) + " min";
      const good = s.best ? s.best : s.route || [];
      return [
        { t: "graph", h: 250, mw: 540, cap: code ? "Weights: minutes. Under a node: its dist" : "Under a place: the best time so far", alt: "Seven places joined by roads",
          edges: ALL.map(e => { const [a, b] = ends(e), w = roads[e]; return { a, b, v: w ? m(w) : "shut", dir: w < 0, tap: "r" + e, lbl: `Road between ${a} and ${b}, ${w ? m(w) + " minutes" : "shut"}. Press to change it`, cls: best.includes(e) ? "ok" : on.includes(e) ? (s.best ? "bad" : "ok") : !w ? "dim" : s.hot.includes(e) ? "on" : !s.end && tree.includes(e) ? "seen" : "" }; }),
          nodes: NAMES.map(k => { const d = s.dist[k], G = k === goal; return { k, x: POS[k][0], y: POS[k][1], v: k, r: 22, box: G, bw: 54, ic: G ? "flag" : undefined, tap: "p" + k, lbl: `${k}${d === undefined ? "" : ", " + m(d) + " minutes"}. Press to ${set === "goal" ? "drive there" : "start there"}`,
            sub: k === start ? "start" : d === undefined ? undefined : min(d), cls: s.end ? (s.best && G ? "bad" : good.includes(k) ? "ok" : !s.route && G ? "bad" : s.done.includes(k) ? "seen" : "") : k === s.now ? "on" : s.done.includes(k) && !(s.heap.some(h => h[1] === k && h[0] === d)) ? "seen" : d !== undefined ? "wait" : "" }; }) },
        { t: "list", kind: "queue", half: true, cap: code ? "heap, in the order it will be popped" : "Slips, smallest time first", items: s.heap.map(([d, p]) => ({ k: p + d, v: code ? `(${m(d)}, ${p})` : p, sub: code ? undefined : m(d) + " min", cls: s.fresh.includes(p) && d === s.dist[p] ? "seen" : "" })), empty: code ? "empty" : "no slips" },
        { t: "vars", half: true, cap: code ? "came_from" : "Best way to get to a place", items: Object.keys(s.from).length ? NAMES.filter(p => s.from[p]).map(p => [p, code ? s.from[p] : "from " + s.from[p], s.fresh.includes(p) ? "seen" : ""]) : [[code ? "empty" : "nothing yet", "–"]] },
      ];
    },
    tap(k, s, inp) {
      const x = k.slice(1);
      if (k[0] === "p") { const other = inp.set === "goal" ? "start" : "goal"; if (inp[other] === x) inp[other] = inp[inp.set]; inp[inp.set] = x; }
      else { let w = inp.roads[x]; do { w = CYCLE[(CYCLE.indexOf(w) + 1) % CYCLE.length]; inp.roads[x] = w; } while (w && !sane(inp.roads)); }   // go past times that check() would refuse
      return { inp };
    },
    goals: [
      { n: { e: "From Home to Beach: make the way straight through Bank, with 2 roads, the quickest", c: "Home to Beach: change weights until the route is Home, Bank, Beach" }, ok: x => x.end && !!x.result && x.result[1].join() === "Home,Bank,Beach", by: { inp: { set: "goal", start: "Home", goal: "Beach", roads: town({ "Home-Bank": 3, "Bank-Beach": 3 }) } } },
      { n: { e: "Make a trip whose quickest way uses 5 roads or more", c: "Find a shortest path with 5 edges or more" }, ok: x => x.end && !!x.result && x.result[1].length > 5, by: { inp: { set: "goal", start: "Park", goal: "Beach", roads: town({ "Park-Bank": 8 }) } } },
      { n: { e: "Press \"A road that gives back time\". Then change another road until Sam's way uses the −4 road", c: "Load \"A negative edge\". Then change another weight until the path uses the −4 edge" }, ok: x => { if (!x.end || !x.result || x.inp.goal !== "Bank" || !(x.inp.roads["Park-Bank"] < 0)) return false; const t = truth(x.inp.roads, x.inp.start); return legs(x.result[1]).includes("Park-Bank") && t.d.Bank === x.result[0]; }, by: { inp: { set: "goal", start: "Home", goal: "Bank", roads: Object.assign({}, BACK, { "Home-Bank": 8 }) } } },
    ],
    think: ["\"Fewest roads\" and \"least time\" are two different questions. If every step costs the same, use BFS. If the costs differ, use Dijkstra.", "Always go on from the <b>cheapest</b> place you know, not from the newest one and not from the one that looks closest to the goal.", "Ask: can one more step ever make the total smaller? If it can, the cheapest place isn't final and this method isn't safe.", "Write down where you came from. Then the route costs nothing extra."],
    life: ["Navigation apps answer the same question. They add shortcuts worked out in advance, because a whole country has millions of roads.", "Many company networks use OSPF, in which every router runs Dijkstra to find the cheapest path to the others.", "Characters in computer games often find their way with A*, which is Dijkstra plus a guess of how far the goal still is."],
    map: [["A place", "A node"], ["The minutes on a road", "The weight of an edge"], ["The slips, smallest time first", "<code>heap</code>"], ["The best time so far", "<code>dist</code>"], ["An old slip that goes in the bin", "<code>if d &gt; dist[place]: continue</code>"], ["\"Best way: from Bank\"", "<code>came_from</code>"], ["A shut road", "No entry in <code>graph</code>"]],
    limit: "Real driving times change while you drive, and a person looks at the map and leaves out roads that lead the wrong way. This method knows no directions: it also looks at places behind you.",
    py: ({ start, goal, roads }) => `dijkstra({${NAMES.map(n => `"${n}": [${near(roads, n).map(([p, w]) => `("${p}", ${w})`).join(", ")}]`).join(", ")}}, "${start}", "${goal}")`,
  });
})();
