// Graph search: who hears the news, one introduction at a time (BFS) or one chain of friends at a time (DFS).
(() => {
  const POS = { Ana: [54, 60], Ben: [150, 34], Cho: [150, 128], Dev: [246, 64], Eli: [246, 156], Fay: [318, 108], Gus: [54, 178], Hana: [330, 200] };
  const ALL = ["Ana-Ben", "Ana-Cho", "Ana-Gus", "Ben-Cho", "Ben-Dev", "Cho-Eli", "Dev-Fay", "Eli-Fay", "Fay-Hana"];
  const near = (links, n) => links.map(e => e.split("-")).filter(e => e.includes(n)).map(e => e[0] === n ? e[1] : e[0]).sort();
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  PLAY({
    id: "dsa.graph",
    name: { e: "How does news travel through friends?", c: "BFS and DFS on a graph" },
    story: { e: "One person has news. Lines join people who know each other. Watch it spread to everyone close first, or follow one chain of friends as far as it goes.", c: "People are nodes and friendships are edges. BFS keeps the waiting nodes in a <b>queue</b>, DFS in a <b>stack</b>. That one difference changes the order." },
    start: { mode: "bfs", from: "Ana", links: ALL },
    inputs: [{ k: "mode", n: { e: "Spread", c: "Search" }, t: "pick", opts: [["bfs", { e: "Closest friends first", c: "BFS (queue)" }], ["dfs", { e: "One chain at a time", c: "DFS (stack)" }]] }],
    tries: [
      { n: { e: "Start with Hana", c: "Start at Hana" }, inp: { mode: "bfs", from: "Hana", links: ALL } },
      { n: { e: "Two separate groups", c: "Disconnected graph" }, inp: { mode: "bfs", from: "Ana", links: ["Ana-Ben", "Ana-Cho", "Ana-Gus", "Ben-Cho", "Dev-Fay", "Eli-Fay", "Fay-Hana"] } },
    ],
    random(r) { const L = ALL.filter(() => r() < .8); return { mode: r() < .5 ? "bfs" : "dfs", from: Object.keys(POS)[Math.floor(r() * 8)], links: L.length ? L : ALL.slice(0, 1) }; },
    hint: { e: "Press a person to start with them. Press a line to end that friendship, and again to bring it back.", c: "Press a node to start there. Press an edge to remove it or put it back." },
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
      if (bfs) {
        add([2, 3], s(null), `${from} has news. Nobody else knows yet.`, `The queue holds only <code>${from}</code>, at distance 0.`);
        while (wait.length) {
          const n = wait[0], o = three(n, wait.concat(Object.keys(POS).filter(x => !(x in dist)))), ask = order.length === 1 || order.length === 3 ? { q: { e: "Who speaks to their friends next?", c: "Which node leaves the queue next?" }, ...o, why: { e: `${n} heard it earliest of everyone still waiting.`, c: `A queue is first in, first out: ${n} has waited longest.` } } : null;
          wait.shift(); order.push(n);
          add([5, 6, 7], s(n), `${n} has waited longest, so ${n} speaks next.`, `<code>popleft()</code> takes the oldest one: <code>${n}</code>.`, ask && o.opts.length > 1 ? ask : null);
          const F = near(links, n).filter(f => !(f in dist)); for (const f of F) { dist[f] = dist[n] + 1; wait.push(f); }
          const K = near(links, n).length - F.length;
          add(F.length ? [8, 9, 10, 11] : [8], s(n, F), F.length ? `${n} tells ${and(F)}. They join the end of the line, ${dist[n] + 1} ${dist[n] ? "steps" : "step"} away from ${from}.` : K ? `Everyone ${n} knows has already heard it. Nothing to do.` : `${n} knows nobody here, so the news stops.`, F.length ? `New: ${and(F.map(f => `<code>${f}</code>`))}, at distance ${dist[n] + 1}. They are marked <b>when they join the queue</b>, so nobody joins twice.` : K ? `Every neighbour of ${n} is already in <code>dist</code>, so nothing is added.` : `${n} has no neighbours, so the loop does nothing.`);
        }
      } else {
        add([2, 3, 4], s(null), `${from} has news. Nobody else knows yet.`, `The stack holds only <code>${from}</code>.`);
        while (wait.length) {
          const n = wait[wait.length - 1], fresh = !seen.includes(n), o = three(n, [...new Set([...wait].concat(Object.keys(POS).filter(x => !seen.includes(x))))]);
          const ask = fresh && (order.length === 1 || order.length === 3) && o.opts.length > 1 ? { q: { e: "Who speaks next?", c: "Which node leaves the stack next?" }, ...o, why: { e: `${n} heard it last. This way you follow one chain before going back.`, c: `A stack is last in, first out: ${n} is on top.` } } : null;
          wait.pop();
          if (!fresh) { add([5, 6, 7, 8], s(n), `${n} already heard it through another friend. Skip.`, `<code>${n}</code> is already in <code>seen</code>: it was put on the stack twice, by two neighbours.`); continue; }
          seen.push(n); order.push(n);
          add([5, 6, 7, 9, 10], s(n), `${n} heard it most recently, so ${n} speaks next.`, `<code>pop()</code> takes the newest one: <code>${n}</code>.`, ask);
          const F = near(links, n).filter(f => !seen.includes(f)).reverse(); wait.push(...F);
          add(F.length ? [11, 12, 13] : [11], s(n, F), F.length ? `${n} knows ${and(F.slice().reverse())}, who ${F.length > 1 ? "have" : "has"} not spoken yet. ${F.length > 1 ? `${F[F.length - 1]} goes first.` : ""}` : `Nobody new. Go back to the last person still waiting.`, F.length ? `Pushed in reverse, so <code>${F[F.length - 1]}</code> ends up on top.` : `No unseen neighbours, so the search goes back to whatever is on the stack.`);
        }
      }
      const miss = Object.keys(POS).filter(n => !order.includes(n));
      add(bfs ? [5, 12] : [5, 14], Object.assign(s(null), { done: true }), miss.length ? `No one is waiting. ${and(miss)} never ${miss.length > 1 ? "hear" : "hears"} it: no chain of friends leads there.` : bfs ? "Everyone knows. The number under each name is the fewest introductions it took." : `Everyone knows. The order followed chains, so it says nothing about who is closest to ${from}.`,
        `Returns <code>[${order.join(", ")}]</code>. ${miss.length ? `${and(miss)} can't be reached. ` : ""}Every node and edge is looked at once: O(V + E).${bfs ? " In a graph without weights, <code>dist</code> holds shortest paths." : ""}`);
      return order;
    },
    draw(s, { inp, code }) {
      const bfs = inp.mode === "bfs", heard = n => s.order.includes(n), W = new Set(s.wait);
      return [
        { t: "graph", h: 236, mw: 500, alt: "Eight people and who knows whom", nodes: Object.entries(POS).map(([k, [x, y]]) => ({ k, x, y, v: k, r: 21, tap: "n" + k, lbl: "Start with " + k, sub: bfs && k in s.dist ? (code ? "d=" + s.dist[k] : s.dist[k] === 0 ? "start" : s.dist[k] + (s.dist[k] === 1 ? " step" : " steps")) : undefined, cls: k === s.now ? "on" : s.done && !heard(k) ? "bad" : heard(k) ? "seen" : W.has(k) ? "wait" : "" })),
          edges: ALL.map(e => { const [a, b] = e.split("-"), cut = !inp.links.includes(e); return { a, b, tap: "e" + e, lbl: `${a} and ${b}: ${cut ? "not linked, press to link" : "linked, press to cut"}`, cls: cut ? "dim" : s.now && ((a === s.now && s.fresh.includes(b)) || (b === s.now && s.fresh.includes(a))) ? "on" : "" }; }) },
        { t: "list", kind: bfs ? "queue" : "stack", half: true, cap: bfs ? (code ? "queue (front on the left)" : "Waiting to speak, first come first served") : (code ? "stack (top first)" : "Waiting to speak, newest on top"), items: s.wait.map((v, i) => ({ v, k: v + (bfs ? "" : s.wait.slice(0, i).filter(x => x === v).length), cls: s.fresh.includes(v) ? "seen" : "" })), empty: code ? "empty" : "nobody" },
        { t: "list", kind: "plain", half: true, cap: code ? "order" : "Have spoken", items: s.order.map(v => ({ v, cls: v === s.now ? "on" : "" })), empty: code ? "[]" : "nobody yet" },
      ];
    },
    tap(k, s, inp) {
      if (k[0] === "n") inp.from = k.slice(1);
      else { const e = k.slice(1); inp.links = inp.links.includes(e) ? inp.links.filter(x => x !== e) : ALL.filter(x => x === e || inp.links.includes(x)); }
      return { inp };
    },
    goals: [
      { n: { e: "Cut as few friendships as you can, so that Hana never hears Ana's news", c: "Remove one edge so that Hana can't be reached from Ana" }, ok: x => x.end && x.inp.from === "Ana" && !x.result.includes("Hana") && x.inp.links.length === ALL.length - 1, by: { inp: { mode: "bfs", from: "Ana", links: ALL.filter(e => e !== "Fay-Hana") } } },
      { n: { e: "Find someone who can reach everybody in 3 steps or fewer", c: "Find a start from which every node has dist ≤ 3" }, ok: x => x.end && x.inp.mode === "bfs" && x.result.length === 8 && Math.max(...Object.values(x.s.dist)) <= 3 && x.inp.from !== "Ana", by: { inp: { mode: "bfs", from: "Ben", links: ALL } } },
      { n: { e: "Follow one chain at a time to the very end", c: "Run DFS to the end" }, ok: x => x.end && x.inp.mode === "dfs", by: { inp: { mode: "dfs", from: "Ana", links: ALL } } },
    ],
    think: ["Look for <b>things and links between them</b>: people, places, web pages, tasks. That's a graph.", "\"Fewest steps\" or \"closest\" means BFS. \"Is there any way\", \"go all the way\", \"undo and try another\" means DFS.", "Always remember who has been visited, or two friends will send you back and forth for ever."],
    life: ["\"2nd\" and \"3rd\" next to a name on a professional network: that's the BFS distance.", "Walking a maze with a hand on one wall follows one path to its end, like DFS.", "Search engines find new pages by following links, page after page."],
    map: [["A person", "A node"], ["Two people who know each other", "An edge"], ["The line of people waiting to speak", "The queue (BFS)"], ["The newest one speaks first", "The stack (DFS)"], ["\"I've heard it already\"", "<code>friend in dist</code> or <code>in seen</code>"]],
    limit: "Real news spreads from many people at the same moment. The program handles one person at a time, and the queue is what makes the result come out in rings.",
    pre: "from collections import deque",
    py: ({ mode, from, links }) => `${mode}(${JSON.stringify(Object.fromEntries(Object.keys(POS).map(n => [n, near(links, n)])))}, "${from}")`,
  });
})();
