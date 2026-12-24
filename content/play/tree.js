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
      pre: "The museum is dark. The guard stands outside the entrance and wants the light on in every room.",
      in: "The guard wants a list of all the rooms from left to right, the way they lie on the plan.",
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
    const e = { pre: n === 1 ? "The one light is on. Without other rooms there is nowhere to go." : `All ${n} lights are on. Every room came before the rooms behind it.`, in: n === 1 ? "One room, so one name on the list." : `All ${n} names are on the list, from left to right. They are in ABC order, because this museum always puts earlier names further left.`, post: n === 1 ? "The one light is off, and the guard goes home." : `All ${n} lights are off. Every room came after the rooms behind it, and the Hall came last.` }[mode];
    add(mode === "post" ? [END] : [...tail, END], Object.assign(s(null), { stack: [], done: true }), `${e}${n > 1 && mode !== "in" ? ` The way back never had more than ${deep} rooms on it.` : ""}`,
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
    story: { e: "Every room has at most two doors that lead further in, one on the left and one on the right. A guard has a job to do in every room. Pick the job below: it decides the order of the rooms.", c: "Every room is a node with <code>name</code>, <code>left</code> and <code>right</code> (None: no door). Preorder, inorder and postorder are the same recursive walk; only the place of the <code>append</code> line differs. Level order uses a queue." },
    start: { mode: "pre", rooms: START },
    inputs: [{ k: "mode", n: { e: "The job", c: "Order" }, t: "pick", opts: [["pre", { e: "Lights on", c: "preorder" }], ["in", { e: "List", c: "inorder" }], ["post", { e: "Lights off", c: "postorder" }], ["level", { e: "Open up", c: "level" }]] }],
    tries: [
      { n: { e: "One long row of rooms", c: "Leaning to one side" }, inp: { mode: "post", rooms: [1, 2, 4, 8] } },
      { n: { e: "Only the Hall", c: "A single node" }, inp: { mode: "in", rooms: [1] } },
      { n: { e: "Every room there is", c: "A full tree" }, inp: { mode: "level", rooms: FULL } },
    ],
    random(r) { const L = [1]; for (let i = 2; i < 16; i++) if (L.includes(i >> 1) && r() < .68) L.push(i); return { mode: ["pre", "in", "post", "level"][Math.floor(r() * 4)], rooms: L }; },
    hint: { e: "Press + to build a room there. Press a room to take it away, with everything behind it. The Hall stays.", c: "Press + to add a node. Press a node to remove its whole subtree. The root stays." },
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
      const outCap = { pre: "The light is on in", in: "The list, left to right", post: "The light is off in", level: "Open, round by round" }[mode];
      return [
        { t: "graph", h: 256, mw: 520, cap: code ? "Under a node: its place in the result" : "The number under a room: when its turn came", alt: "Rooms joined by doors, with the entrance at the top", nodes, edges },
        lv ? { t: "list", kind: "queue", half: true, cap: code ? "queue (front on the left)" : "Waiting list, first in line on the left", items: s.queue.map(i => ({ v: N(i), cls: s.fresh.includes(i) ? "seen" : "" })), empty: code ? "empty" : "nothing left to open" }
          : { t: "list", kind: "stack", half: true, cap: code ? "call stack (top first)" : "The way back (exit at the bottom)", items: s.stack.map(f => ({ v: N(f.i), sub: f.i === s.now ? (code ? "running" : "here now") : f.went === "l" ? (code ? "in its left call" : "went left") : f.went === "r" ? (code ? "in its right call" : "went right") : undefined, cls: f.i === s.now ? "on" : "" })), empty: code ? "empty" : "not inside" },
        lv ? { t: "list", kind: "plain", half: true, cap: code ? "levels" : outCap, items: s.levels.map((L, k) => ({ k: "r" + k, v: L.map(N).join(", "), cls: L.includes(s.now) ? "on" : "" })), empty: code ? "[]" : "none yet" }
          : { t: "list", kind: "plain", half: true, cap: code ? "out" : outCap, items: s.out.map(i => ({ v: N(i), cls: i === (s.just || s.now) && i === s.out[s.out.length - 1] ? "on" : "" })), empty: code ? "[]" : "none yet" },
      ];
    },
    tap(k, s, inp) {
      const i = +k.slice(1), under = j => { while (j > i) j >>= 1; return j === i; };
      inp.rooms = k[0] === "a" ? [...inp.rooms, i].sort((a, b) => a - b) : inp.rooms.filter(j => !under(j));
      return { inp };
    },
    goals: [
      { n: { e: "List: make the Hall the 2nd name, with 4 rooms or more", c: "Inorder: get the root into 2nd place, with 4 nodes or more" }, ok: x => x.end && x.inp.mode === "in" && x.result.length >= 4 && x.result[1] === "Hall", by: { inp: { mode: "in", rooms: [1, 2, 3, 7] } } },
      { n: { e: "Lights on or off: 7 rooms, but never more than 3 on the way back", c: "A recursive walk over 7 nodes, with at most 3 on the call stack" }, ok: x => x.end && x.inp.mode !== "level" && x.inp.rooms.length === 7 && deepest(x.inp.rooms) <= 3, by: { inp: { mode: "post", rooms: [1, 2, 3, 4, 5, 6, 7] } } },
      { n: { e: "4 rooms for which \"Lights on\" and \"List\" give the same order", c: "4 nodes for which preorder and inorder give the same result" }, ok: x => x.end && (x.inp.mode === "pre" || x.inp.mode === "in") && x.inp.rooms.length === 4 && x.inp.rooms.every(i => i === 1 || i % 2), by: { inp: { mode: "in", rooms: [1, 3, 7, 15] } } },
    ],
    think: ["Ask: <b>when do I know enough about this node?</b> On the way in: preorder. Only after its children have answered: postorder.", "Trust the smaller answer. Suppose both sides are already solved: what is left to do here? That is the whole function.", "\"Row by row\", \"nearest\" or \"fewest steps down\" means a queue. \"Height\", \"size\" or \"path\" means going deep.", "Test with no node, one node, and a tree that leans to one side."],
    life: ["The size of a folder on a computer: the folders inside have to be measured first (postorder).", "A table of contents: a chapter, then its sections, then the next chapter (preorder).", "Deleting a folder: what is inside has to go before the folder itself (postorder)."],
    map: [["A room", "A node"], ["The left and the right door", "<code>node.left</code> and <code>node.right</code>"], ["No door", "<code>None</code>"], ["The rooms on the way back", "The call stack (the short calls for None are not drawn)"], ["Doing the job on the way in, in between, or on the way out", "Where the <code>append</code> line stands"], ["The waiting list of doors", "The queue in level order"]],
    limit: "Opening the nearest rooms first would make a real guard walk back and forth a lot. The program doesn't walk: the queue already holds every waiting node. And in a real museum doors can lead round in a circle. Then it's a graph, not a tree.",
    pre: "from collections import deque\nclass Node:\n    def __init__(self, name, left=None, right=None):\n        self.name, self.left, self.right = name, left, right",
    py: ({ mode, rooms }) => { const b = i => rooms.includes(i) ? `Node("${N(i)}", ${b(2 * i)}, ${b(2 * i + 1)})` : "None"; return mode === "level" ? `level_order(${b(1)})` : `${FN[mode]}(${b(1)}, [])`; },
  });
})();
