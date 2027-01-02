// ==== dsa.matrix ====
// Matrix: the paint bucket as BFS on a grid. Every look at a neighbour needs an edge check; one mode forgets half of it.
(() => {
  const H = 5, L = 6, LET = "ABCDEF", DIR = [[-1, 0, "Up"], [0, 1, "Right"], [1, 0, "Down"], [0, -1, "Left"]];
  const WALLS = ["0,2", "1,3", "2,0", "2,3", "3,1", "3,3", "4,2"];
  const code = x => `<code>${x}</code>`, nr = (n, one, many) => n + " " + (n === 1 ? one : many), and = A => A.length < 2 ? A.join("") : A.slice(0, -1).join(", ") + " and " + A[A.length - 1];
  const mod = (a, n) => (a % n + n) % n, sq = (r, c) => LET[mod(c, L)] + (mod(r, H) + 1), pt = (r, c) => `(${r}, ${c})`;
  const page = walls => Array.from({ length: H }, (_, r) => Array.from({ length: L }, (_, c) => walls.includes(r + "," + c) ? 1 : 0));
  // the squares a correct bucket would colour
  const area = ({ walls, at }) => { const g = page(walls), old = g[at[0]][at[1]], S = new Set([at.join()]), Q = [at]; for (const [r, c] of Q) for (const [a, b] of DIR) { const y = r + a, x = c + b, k = y + "," + x; if (y >= 0 && y < H && x >= 0 && x < L && g[y][x] === old && !S.has(k)) { S.add(k); Q.push([y, x]); } } return S; };

  function run(inp, add) {
    const g = page(inp.walls), [sr, sc] = inp.at, old = g[sr][sc], safe = inp.edge === "yes", good = area(inp), dist = { [inp.at.join()]: 0 }, asked = {}, queue = [[sr, sc]];
    let now = null, look = null, fresh = [], bad = [], end = false, n = 0, leaked = false;
    const S = () => ({ g, now, look, fresh, queue, dist, bad, end, n });
    g[sr][sc] = 2;
    add([3, 4, 5, 6], S(), `You press ${sq(sr, sc)}, ${old ? "a dark square" : "a white square"}, and it gets the colour. It passes the colour on to the ${old ? "dark" : "white"} squares above, right, below and left of it, never across a corner. They wait in a queue, and then each one does the same.`, `${code("old")} is ${old}. The start is painted at once, then it joins the queue. ${safe ? "Every painted cell will look at its four neighbours." : "Look at line 11: the check <b>0 &lt;=</b> is missing."}`);
    while (queue.length) {
      const [r, c] = queue.shift(), R = mod(r, H), C = mod(c, L), d = dist[R + "," + C], waiting = new Set(queue.map(([a, b]) => mod(a, H) + "," + mod(b, L)));
      n++; now = [R, C]; look = []; fresh = []; const J = {}, put = []; let crash = null;
      // questions look at the page as it is before this step
      let ask = null; const first = !asked.edge, out = DIR.find(([a, b]) => r + a < 0 || c + b < 0), k0 = `${sq(r, c)}`;
      const again = DIR.find(([a, b]) => waiting.has((r + a) + "," + (c + b))), diag = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => [r + a, c + b]).find(([y, x]) => y >= 0 && y < H && x >= 0 && x < L && g[y][x] === old && !good.has(y + "," + x));
      if (out && !asked.out) { asked.out = 1; const up = out[0] < 0, neg = up ? pt(r - 1, c) : pt(r, c - 1), side = up ? "above" : "left of";
        ask = safe ? { q: { e: `${k0} is at the edge of the page. What does the bucket do about the side where the page ends?`, c: `One neighbour of ${pt(r, c)} is ${neg}. What would Python do without the check 0 <= ?` }, opts: [{ e: "It goes on at the other end", c: "Raise an IndexError" }, { e: "It stops pouring", c: "Return None" }, { e: "It checks first and leaves it out", c: "Quietly take the cell at the other end" }], a: 2, why: { e: "Before each look it asks: is that still on the page? Only then does it look at the colour.", c: `A negative index counts from the end: ${code("image[-1]")} is the last row. No error, just the wrong cell. So the check must come first.` } }
          : { q: { e: `There is nothing ${side} ${k0}, but this bucket doesn't check that. What happens to the colour?`, c: `One neighbour of ${pt(r, c)} is ${neg}, and 0 <= isn't checked. Which cell is that?` }, opts: [{ e: "It stops at the edge anyway", c: "None, Python raises an error" }, { e: "It goes on at the opposite edge", c: "The one at the opposite edge" }], a: 1, why: { e: "Without a check, the page acts as if its edges were glued together.", c: `Index -1 is the last one in Python. So ${neg} is a real cell, ${up ? "in the bottom row" : "at the end of the row"}.` } };
      } else if (diag && !asked.diag) { asked.diag = 1; const [y, x] = diag;
        ask = { q: { e: `${sq(y, x)} has the old colour too, and it touches ${k0} at one corner. Will the colour go there from ${k0}?`, c: `(${y}, ${x}) also holds ${old}, diagonal to ${pt(r, c)}. Is it a neighbour in this code?` }, opts: [{ e: "No, a corner isn't enough", c: "No, only four directions count" }, { e: "Yes, they touch", c: "Yes, it shares a corner" }], a: 0, why: { e: "Colour passes only through a whole side: up, right, down or left. So a slanted line keeps it in, even without filled corners.", c: "Each pair in the list changes the row or the column, never both. Some problems count 8 directions, so ask." } };
      } else if (again && !asked.again) { asked.again = 1; const w = sq(r + again[0], c + again[1]);
        ask = { q: { e: `${w} is next to ${k0}. It already has the colour, but it's still waiting in the queue. Does it join the queue again?`, c: `(${r + again[0]}, ${c + again[1]}) is a neighbour, already painted and still in queue. Is it added again?` }, opts: [{ e: "Yes, so that none is forgotten", c: "Yes, its turn hasn't come yet" }, { e: "No, it's coloured already", c: "No, it no longer equals old" }], a: 1, why: { e: "A square gets its colour the moment it joins the queue. So anyone can see that it's taken care of.", c: `Cells are painted <b>when they join</b>, not when they leave. Painting later would let the same cell in more than once.` } }; }
      for (const [a, b, name] of DIR) {
        const y = r + a, x = c + b, inside = y < H && x < L && (!safe || y >= 0 && x >= 0), it = { name, y, x };
        if (!inside) { it.r = "out"; look.push(it); continue; }
        if (y < -H || x < -L) { it.r = "crash"; look.push(it); crash = it; break; }
        const Y = mod(y, H), X = mod(x, L); if (y < 0 || x < 0) { it.wrap = true; }
        const cross = R + a < 0 || R + a >= H || C + b < 0 || C + b >= L;
        if (g[Y][X] === old) { g[Y][X] = 2; queue.push([y, x]); dist[Y + "," + X] = d + 1; fresh.push(Y + "," + X); put.push(sq(Y, X)); it.r = "new"; if (!good.has(Y + "," + X)) { bad.push(Y + "," + X); leaked = true; it.bad = true; if (cross) J.leak = it; else J.deep = it; } else if (cross) J.far = J.far || it; }
        else it.r = g[Y][X] === 2 ? "done" : "other";
        if (cross) J.over = J.over || it; look.push(it);
      }
      const F = look.filter(x => x.r === "out"); if (F.length) asked.edge = 1; const M = look.filter(x => x.r === "other"), D = look.filter(x => x.r === "done");
      const place = { Up: "above", Right: "to the right of", Down: "below", Left: "to the left of" };
      const e1 = put.length ? `${k0} passes the colour to ${and(put)}${put.length > 1 ? ". They join" : ", which joins"} the end of the queue.` : `${k0} finds nobody new.`;
      const nm = A => and(A.map(x => sq(x.y, x.x))), body = [...(D.length ? [`${nm(D)} ${D.length > 1 ? "have" : "has"} colour already`] : []), ...(M.length ? [`${nm(M)} ${old ? M.length > 1 ? "are white" : "is white" : M.length > 1 ? "are dark" : "is dark"}, so the colour stops there`] : [])].join(". ");
      const why = J.leak ? ` But the page ended ${place[J.leak.name]} ${k0}! Nobody checked, so the colour came out at the opposite edge.` : F.length && (n % 2 || !M.length || first) ? ` The page ends ${and(F.map(x => place[x.name]))}${first ? " it. The bucket checks that first, so" : " it, so"} ${F.length > 1 ? "those sides are" : "that side is"} left out.` : J.far ? ` ${sq(J.far.y, J.far.x)} is on the other side of the page! It would have got its colour anyway, so nobody notices.` : J.over && !J.deep ? ` The page ends ${place[J.over.name]} it, but ${"RD".includes(J.over.name[0]) ? "the bucket lost count when it left the page" : "nobody checks"}, so the bucket looks at ${sq(J.over.y, J.over.x)} instead.` : M.length || D.length ? ` ${body}.` : "";
      const deep = J.deep && !J.leak ? J.deep : null;
      const c2 = J.leak && J.leak.y >= 0 && J.leak.x >= 0 ? `This cell was reached with a negative index, so one step further is ${code(pt(J.leak.y, J.leak.x))}, at the opposite edge.` : J.leak ? `${code(pt(J.leak.y, J.leak.x))} has a negative index, and Python reads that from the end. The paint is now in ${code(pt(mod(J.leak.y, H), mod(J.leak.x, L)))}.` : F.length && (n % 2 || !M.length || first) ? `${F.length > 1 ? `Two neighbours are` : `${code(pt(F[0].y, F[0].x))} is`} outside, so the check in line 11 is false and the image is never read there.` : J.far ? `${code(pt(J.far.y, J.far.x))} is at the other end of the image. That cell needed paint anyway, so the bug stays hidden.` : J.over ? `${code(pt(J.over.y, J.over.x))} is at the other end of the image, and the code looks there too. This time it finds nothing to paint.` : D.length && !asked.two ? (asked.two = 1, `A painted cell holds 2, not ${old}, so it isn't added again. No extra ${code("seen")} set is needed.`) : D.length || M.length ? `${[...(D.length ? [`${and(D.map(x => code(pt(x.y, x.x))))} ${D.length > 1 ? "hold" : "holds"} 2 already`] : []), ...(M.length ? [`${and(M.map(x => code(pt(x.y, x.x))))} ${M.length > 1 ? "hold" : "holds"} ${old ? 0 : 1}`] : [])].join(", ")}. ${D.length + M.length > 1 ? "None of these equals" : "That isn't"} ${code("old")}.` : "";
      if (crash) { bad.push(R + "," + C); add([7, 8, 9, 10, 11, 12], S(), "The colour has gone all the way round the page, and now even the other end has run out. The program stops with an error, and the drawing is half done. A check at the edge would have stopped this much earlier.", `${code(pt(crash.y, crash.x))} is further back than the ${crash.y < -H ? "image has rows" : "row has cells"}, so Python raises an ${code("IndexError")}. The mistake happened many steps earlier.`, null); return null; }
      add(fresh.length ? [7, 8, 9, 10, 11, 12, 13, 14] : [7, 8, 9, 10, 11, 12], S(), e1 + (deep ? " This is the wrong part of the page already, but the bucket can't tell." : why), (fresh.length ? `${code(pt(r, c))} leaves the queue and ${nr(put.length, "neighbour is", "neighbours are")} painted and added. ` : `${code(pt(r, c))} leaves the queue and adds nothing. `) + (deep ? deep.wrap ? `Behind the edge, ${code(pt(deep.y, deep.x))} is still a real cell for Python, so the mistake spreads.` : `${code(pt(deep.y, deep.x))} is an ordinary cell, but we got here through the wrong side. The mistake spreads.` : c2), ask);
    }
    now = null; look = null; fresh = []; end = true;
    const T = Object.keys(dist).length, left = g.flat().filter(v => v === old).length, more = T - good.size;
    add([7, 15], S(), leaked ? `Nobody is waiting any more, but ${nr(more, "square", "squares")} got colour by mistake. All because nobody asked whether the page goes on there.` : `${nr(T, "square is", "squares are")} coloured, and each waited in the queue only once. ${safe ? left ? `${left} other ${old ? "dark" : "white"} ${left === 1 ? "square" : "squares"} can't be reached.` : "Nothing was left out." : "This time the missing check did no harm."}`,
      leaked ? `${nr(more, "cell is", "cells are")} wrong, and Python never complained. A negative index is the bug you don't see: always write ${code("0 <= nr < R")}.` : `Returns the image. Each cell joins the queue at most once and looks four ways, so the cost is O(R · C). ${safe ? "" : "Without <code>0 &lt;=</code> that was luck."}`);
    return g;
  }

  PLAY({
    id: "dsa.matrix",
    name: { e: "How does the paint bucket know where to stop?", c: "Flood fill: BFS on a grid" },
    aim: { e: "See how a paint bucket fills any shape by looking at only four squares at a time.", c: "See how BFS fills an area in a grid, and why the edge check comes first." },
    link: { e: "Squares are the nodes of a graph, and a shared side joins two of them. Before a good bucket looks at a neighbour, it asks: is that still on the page? This is the edge check.", c: "A grid is a graph: each cell has up to four neighbours. Each of them needs the bounds check first, then the check for old. The rest is BFS with a queue." },
    story: ({ edge }) => ({ e: edge === "yes" ? "In a drawing program you pour colour into one square. It spreads until another colour or the edge of the page stops it." : "In a drawing program you pour colour into one square. This program forgets to check where the page ends.", c: "A cell is <code>image[r][c]</code>. Cells are the nodes of a graph, and their four sides are its edges." }),
    task: ({ edge }) => ({ e: edge === "yes" ? "Find out which squares get the colour next, and where it stops." : "Find out if colour lands in a wrong square, and how it gets there.",
      c: edge === "yes" ? "Say which cells join the queue next, and which neighbours are left out." : "Say if a wrong cell gets painted, and which index led there." }),
    press: ({ tool }) => tool === "pour" ? { e: "Press a square to pour the colour there.", c: "Press a cell to start there." } : { e: "Press a white square to make it dark, or a dark one to make it white.", c: "Press a cell to switch it between 0 and 1." },
    watch: ({ edge }) => edge === "yes" ? { e: "The squares with a dashed frame are waiting. What must be true before a square gets one?", c: "The dashed cells wait in <code>queue</code>. What is checked before a cell gets in?" }
      : { e: "The top edge and the left edge. What does the colour do when it gets there?", c: "The top row and the left column. Which cells does the code look at from there?" },
    got: ({ edge }) => edge === "yes" ? { e: "The bucket never sees the whole shape. Every coloured square only looks at the four squares next to it: is that one still on the page, and does it still have the old colour? That is enough to fill any shape.", c: "A grid is a graph, so plain BFS fills the area. Each cell looks at four neighbours: first the bounds, then <code>== old</code>. A cell is painted when it joins the <code>queue</code>, so its colour also says that it was seen." }
      : { e: "Always ask first: is the next square still on the page? At the top and at the left, this bucket doesn't ask. It looks at the opposite side instead, so colour can land there, and nothing warns you at that moment.", c: "Only the upper limits are checked. An index of -1 passes, and Python counts it from the end: the last row or column. So paint can land there, and it spreads as if nothing were wrong." },
    quiz: { q: { e: "A robot walks on squared paper, from square to square. It's in the top row and wants to look at the square above. What must it ask first?", c: "An image has 5 rows. Your code stands at <code>(0, 2)</code> and wants to look at the neighbour above, <code>(-1, 2)</code>. What must it check first?" },
      opts: [{ e: "What colour is that square?", c: "image[-1][2] == old" }, { e: "Is that square still on the paper?", c: "0 <= -1 < 5" }, { e: "Have I been there already?", c: "(-1, 2) in queue" }], a: 1,
      why: { e: "Above the top row there is no square. So it makes no sense to ask about a colour there, or about an earlier visit. The edge comes first, the rest after it.", c: "-1 isn't between 0 and 4, so the cell is outside. Reading the image first would be wrong: in Python, row -1 is the last row, so you would look at a cell far away." } },
    start: { edge: "yes", tool: "pour", at: [1, 1], walls: WALLS }, keep: true,
    inputs: [
      { k: "tool", n: { e: "Pressing a square", c: "Pressing a cell" }, t: "pick", opts: [["pour", { e: "Pours there", c: "Sets the start" }], ["draw", { e: "Draws or rubs", c: "Switches 0 / 1" }]] },
      { k: "edge", n: { e: "Edge of the page", c: "Edge check" }, t: "pick", opts: [["yes", { e: "Checked", c: "0 <= nr < R" }], ["no", { e: "Forgotten", c: "nr < R only" }]] },
    ],
    turn: { inp: { edge: "yes", tool: "pour", at: [1, 4], walls: ["0,3", "1,2", "2,2", "3,3", "3,4", "2,5"] }, e: "Another drawing, and you pour into E2. Which squares get the colour, and where does it stop?", c: "Another image, and the start is (1, 4). Which cells join the queue, and which neighbours are left out?" },
    tries: [
      { n: { e: "Forget the edge", c: "Forget 0 <=" }, inp: { edge: "no", tool: "pour", at: [1, 1], walls: [...WALLS, "0,4", "1,5", "3,5", "4,4"] } },
      { n: { e: "Pour on a line", c: "Start on a 1" }, inp: { edge: "yes", tool: "pour", at: [2, 3], walls: WALLS } },
      { n: { e: "A winding path", c: "Long corridor" }, inp: { edge: "yes", tool: "draw", at: [0, 0], walls: ["1,0", "1,1", "1,2", "1,3", "1,4", "3,1", "3,2", "3,3", "3,4"] } },
    ],
    random(r) { const walls = []; for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) if (r() < .4) walls.push(y + "," + x); return { edge: r() < .7 ? "yes" : "no", tool: "pour", at: [Math.floor(r() * H), Math.floor(r() * L)], walls }; },
    hint: { e: "Choose \"Draws or rubs\" to change the dark squares. Then press a square.", c: "Choose \"Switches 0 / 1\" to change the image. Then press a cell." },
    code: ({ edge }) => R`def fill(image, r, c, new):
    R, C = len(image), len(image[0])
    old = image[r][c]
    if old == new: return image
    image[r][c] = new
    queue = deque([(r, c)])
    while queue:
        r, c = queue.popleft()
        for dr, dc in [(-1, 0), (0, 1), (1, 0), (0, -1)]:
            nr, nc = r + dr, c + dc
            if ${edge === "yes" ? "0 <= nr < R and 0 <= nc < C" : "nr < R and nc < C"}:
                if image[nr][nc] == old:
                    image[nr][nc] = new
                    queue.append((nr, nc))
    return image`,
    run,
    draw(s, { inp, code: C }) {
      const wait = new Set(s.queue.map(([r, c]) => mod(r, H) + "," + mod(c, L)));
      const old = page(inp.walls)[inp.at[0]][inp.at[1]], say = { out: C ? "outside" : "page ends", other: C ? "not old" : old ? "white" : "dark", done: C ? "painted" : "coloured", new: C ? "added" : "new", crash: "error" };
      return [
        { t: "grid", can: inp.tool === "pour" ? C ? "Press a cell to start there" : "Press a square to pour there" : C ? "Press a cell to switch 0 and 1" : "Press a square to draw or rub out", cap: C ? "image: 1 is a line, 2 is the new colour" : s.now || s.end ? "Numbers: steps from bucket" + (s.end ? "" : ". Dashed: waits") : "The bucket shows where you pour", rows: [...Array(H).keys()].map(r => C ? r : r + 1), cols: [...Array(L).keys()].map(c => C ? c : LET[c]),
          cells: s.g.map((row, r) => row.map((v, c) => { const k = r + "," + c, on = s.now && s.now.join() === k;
            return { pic: !C && k === inp.at.join() ? "bucket" : undefined, v: C ? v : k === inp.at.join() ? "" : v === 2 ? s.dist[k] : v ? "██" : "", tap: "g" + k, lbl: `${C ? pt(r, c) : sq(r, c)}, ${v === 2 ? "coloured" : v ? "line" : "white"}: ${inp.tool === "pour" ? "pour here" : inp.walls.includes(k) ? "rub out" : "draw a line"}`, cls: on ? "on" : s.bad.includes(k) ? "bad" : wait.has(k) ? "wait" : v === 2 ? "seen" : "" }; })) },
        { t: "cells", more: true, cap: C ? "The four neighbours: nr, nc" : "The four sides of this square", items: DIR.map(([, , name], i) => { const x = s.look && s.look[i]; return { v: C && x ? `${x.y}, ${x.x}` : name, sub: x ? say[x.r] : "–", k: name, cls: !x ? "dim" : x.r === "crash" || x.bad ? "bad" : x.r === "new" ? "seen" : "" }; }) },
        { t: "list", more: !C, kind: "queue", cap: C ? "queue (front on the left)" : "The queue: first come, first served", items: s.queue.map(([r, c]) => ({ v: C ? pt(r, c) : sq(r, c), k: r + "," + c, cls: s.fresh.includes(mod(r, H) + "," + mod(c, L)) ? "seen" : "" })), empty: C ? "empty" : "nobody" },
      ];
    },
    tap(k, s, inp) {
      const p = k.slice(1);
      if (inp.tool === "pour") inp.at = p.split(",").map(Number); else inp.walls = inp.walls.includes(p) ? inp.walls.filter(x => x !== p) : [...inp.walls, p];
      return { inp };
    },
    goals: [
      { n: { e: "Take the first drawing and rub out just one dark square, so that the colour reaches every white square", c: "From the starting image, turn a single 1 into 0 so that no 0 is left at the end" }, ok: x => x.end && x.inp.edge === "yes" && x.inp.walls.length === 6 && x.inp.walls.every(w => WALLS.includes(w)) && !x.inp.walls.includes(x.inp.at.join()) && !x.result.flat().includes(0), by: { inp: { edge: "yes", tool: "draw", at: [1, 1], walls: WALLS.slice(0, 6) } },
        hint: { e: "Look at the dark squares around the coloured part. Behind which one is the way to all the rest?", c: "Look at the 1s around the painted area. Which one separates it from both other areas?" }, how: { e: "It rubs out C5. This square lay between the coloured part and both groups of white squares that were left out. So one gap is enough.", c: "It sets (4, 2) to 0. That cell touches the painted area and both areas that were left out, so it joins all three." } },
      { n: { e: "Draw a path so winding that a square is 15 steps or more from where you pour", c: "Build an image where a cell is 15 moves or more from the start" }, ok: x => x.end && x.inp.edge === "yes" && Math.max(...Object.values(x.s.dist)) >= 15, by: { inp: { edge: "yes", tool: "draw", at: [0, 0], walls: ["1,0", "1,1", "1,2", "1,3", "1,4", "3,1", "3,2", "3,3", "3,4", "3,5"] } },
        hint: { e: "Long dark lines with one small gap make the colour go the long way round.", c: "Long rows of 1s with a single gap force a detour." }, how: { e: "It draws two dark lines across the page, one with a gap on the right, one with a gap on the left. The colour must go along every row, so F5 is 19 steps away.", c: "Two rows of 1s have their gaps at opposite ends. BFS has to go along three whole rows, so (4, 5) is at distance 19." } },
      { n: { e: "\"Forgotten\": colour 4 squares or more without a single one going wrong", c: "nr < R only: fill 4 cells or more, and still get the right image" }, ok: x => x.end && x.inp.edge === "no" && !!x.result && !x.s.bad.length && Object.keys(x.s.dist).length >= 4, by: { inp: { edge: "no", tool: "draw", at: [4, 4], walls: ["2,4", "2,5", "3,3", "4,3"] } },
        hint: { e: "This bucket forgets only the top edge and the left edge. Keep the colour away from them.", c: "Only 0 <= is missing. Which two edges are still checked?" }, how: { e: "It pours into E5 and closes off 4 white squares in the corner at the bottom right. The colour never gets to the top or left edge, and the other two are checked.", c: "It starts at (4, 4), and 1s close off four cells. No neighbour gets a negative index, and nr < R and nc < C handle the other two edges." } },
    ],
    think: ["A grid is a graph in disguise: <b>squares are places, shared sides are the ways between them</b>. So BFS and DFS work here too.", "Three questions before each step: is it on the grid, may I go there, have I been there? Ask the first one first.", "Mark a square when it joins the queue. If the new colour equals the old one, nothing is ever marked, so stop at once.", "Spreading from several places at the same time (\"rotting oranges\")? Put all of them into the queue at the start."],
    life: ["The bucket tool in drawing programs.", "In Minesweeper, pressing an empty square opens the whole empty area around it.", "Counting separate things in a picture: fill one, count one, look for the next that has no colour yet."],
    map: [["A square, such as B2", "<code>image[1][1]</code>: row first, then column"], ["Up, right, down, left", "The pairs <code>(dr, dc)</code>"], ["\"Is that still on the page?\"", "<code>0 <= nr < R and 0 <= nc < C</code>"], ["The colour of the square you pressed", "<code>old</code>"], ["It has the colour already", "<code>image[nr][nc]</code> is no longer <code>old</code>"], ["Waiting in the queue", "<code>queue</code>"]],
    limit: "On a screen the whole area seems to change at once. Inside, squares are handled one after another, and the queue makes the colour grow outwards in rings. This code changes the image it's given, so ask in an interview if that's allowed.",
    pre: "from collections import deque",
    py: inp => `try:\n    RESULT = fill(${JSON.stringify(page(inp.walls))}, ${inp.at[0]}, ${inp.at[1]}, 2)\nexcept IndexError:\n    RESULT = None`,
  });
})();
// ==== dsa.math ====
// Interview maths with floor tiles: Euclid cuts squares off a floor, and the sieve finds the numbers of tiles that only fit in one long row.
(() => {
  const N = 54, W = 30, H = 21, c = x => `<code>${x}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], num = n => ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || String(n), times = n => n === 1 ? "once" : n === 2 ? "twice" : num(n) + " times", few = L => L.length > 4 ? L.slice(0, 3).join(", ") + " and so on" : and(L);
  const side = m => { for (let i = 2; i * i <= m; i++) if (m % i === 0) return i; return 0; };   // 0: m is a prime
  const F = (mode, a, b, last = 3) => ({ mode, a, b, last });

  function floor(inp, add) {
    let { a, b } = inp, x = 0, y = 0, w = a, h = b, round = 0, asked = false; const st = { squares: [], rest: [0, 0, a, b], rows: [], g: 0, now: 0 };
    add(null, st, `The floor is ${a} by ${b}. Which square tile covers it exactly, with no cutting? You want the largest one that does.`, `Which is the largest number that divides both ${c("a")} = ${a} and ${c("b")} = ${b}? That's their greatest common divisor, the GCD.`);
    let g = Math.min(a, b); while (a % g || b % g) g--;
    const o = [...new Set([g, Math.min(a, b), 1, 2, 5])].slice(0, 3).sort((p, q) => p - q), last = { q: { e: "Nothing is left over now. Which is the largest tile for the whole floor?", c: `${c("a % b")} is 0. So what is gcd(${a}, ${b})?` }, opts: o.map(v => ({ e: `${v} by ${v}`, c: String(v) })), a: o.indexOf(g), why: { e: `The last squares were ${g} by ${g}. That tile fits into every square you marked before, too.`, c: `${g} is the last number that divided with nothing left over. ${c("a")} will hold it when ${c("b")} is 0.` } };
    while (b) {
      const q = Math.floor(a / b), r = a % b; st.now = ++round; st.rows.push({ k: round, v: [a, b, q, r] });
      if (!q) { [a, b] = [b, r]; add([2, 3], st, "This floor is longer down than along. That changes nothing: the short side is always the one that counts.", `${c("a")} is smaller than ${c("b")}, so ${c("a % b")} is just ${c("a")}. The first round only swaps the two.`); continue; }
      const wide = w >= h; for (let i = 0; i < q; i++) st.squares.push([wide ? x + i * b : x, wide ? y : y + i * b, b, round]);
      if (wide) { x += q * b; w = r; } else { y += q * b; h = r; }
      st.rest = r ? [x, y, w, h] : null;
      const so = [...new Set([b, a, g, 1, 2])].slice(0, 3).sort((p, q) => p - q), sq = st.rows.filter(x => x.v[2]).length === 2 ? { q: { e: `The piece that is left is ${b} by ${a}. Which squares do you mark on it?`, c: `Now ${c("a")} is ${a} and ${c("b")} is ${b}. Which number is ${c("a")} divided by?` }, opts: so.map(v => ({ e: `${v} by ${v}`, c: String(v) })), a: so.indexOf(b), why: { e: `The short side is ${b}, and no larger square fits on the piece.`, c: `Each round takes ${c("a % b")}, so it divides by ${c("b")}, the smaller number.` } } : null;
      add(2, st, `${st.rows.filter(x => x.v[2]).length === 1 ? `A tile can't be larger than the short side, ${b}. So mark squares of ${b} by ${b} on the floor` : `Same rule: the short side is ${b}, so mark squares of ${b} by ${b}`}. ${q === 1 ? "One fits" : num(q).replace(/^./, x => x.toUpperCase()) + " fit"}${r ? "" : ", and nothing is left"}.`, `${c("b")} isn't 0 yet. ${b} fits ${times(q)} into ${a}, ${r ? `and ${c("a % b")} is what's left: ${r}` : `and ${c("a % b")} is 0`}.`, sq);
      const cuts = st.rows.filter(x => x.v[2]).length; let ask = r ? null : last;
      if (r && !asked) { asked = true; ask = { q: { e: `A small tile covers the leftover piece exactly, ${r} by ${b}. Does it cover the squares of ${b} by ${b} too?`, c: `A number divides both ${b} and ${r}. Does it divide ${a} too?` }, opts: [{ e: "Only if you are lucky", c: "Only sometimes" }, { e: "Yes, always", c: "Yes, always" }, { e: "No, never", c: "No, never" }], a: 1, why: { e: `It fits into the side of ${b}, and every side of the squares is ${b}. So only the leftover piece still matters.`, c: `${a} is ${q} · ${b} + ${r}, and the number divides both parts. So gcd(${a}, ${b}) = gcd(${b}, ${r}).` } }; }
      const A = a, B = b; [a, b] = [b, r];
      add(3, st, r ? cuts === 1 ? `The squares are no problem for any tile that fits the side of ${B}. So forget them and do the same with the leftover piece.` : `Again the leftover piece decides. It's now ${r} by ${B}, much smaller than the floor.` : cuts === 1 ? `Nothing is left over, so squares of ${B} by ${B} already cover the whole floor.` : `No leftover this time. So squares of ${B} by ${B} cover this piece, and with it everything you marked before.`, r ? `${c("a, b = b, a % b")}: the pair (${A}, ${B}) becomes (${a}, ${b}). The numbers shrink, the GCD stays the same.` : `${c("b")} is 0 now. ${B} divides ${A} with nothing left over, so the search is done.`, ask);
    }
    const L = inp.a * inp.b / a;
    st.g = a; st.rest = null;
    add([2, 4], st, a === 1 ? `The largest tile is 1 by 1, because no larger number divides both ${inp.a} and ${inp.b}.` : `Tiles of ${a} by ${a}: ${inp.a / a} along and ${inp.b / a} down. No larger one fits without cutting. You found it without trying one tile size after the other.`,
      `The GCD is ${a}, after ${round} ${round === 1 ? "round" : "rounds"}. The LCM comes for free: ${inp.a} · ${inp.b} // ${a} = ${L}. Long numbers are quick too: at most about 5 rounds for each digit.`);
    return a;
  }

  function sieve({ last }, add) {
    const out = Array(N + 1).fill(0), st = { out, i: 0, hit: [], end: false }, left = () => out.map((v, m) => m).filter(m => m > 1 && !out[m]);
    add(null, st, `12 tiles can form a rectangle: 3 rows of 4. 13 tiles only fit in one long row. Which numbers are like 13? Strike out all the rectangles, up to ${last} rows.`, `A prime can only be divided by 1 and itself. Assume that all numbers are primes, then cross out the multiples of each ${c("i")} up to ${c("last")} = ${last}.`);
    for (let i = 2; i <= last; i++) {
      st.i = i; st.hit = [];
      if (i * i > N) { add([3, 4], st, `${i} rows of ${i} are ${i * i} tiles, more than ${N}. From here on, there is nothing left to strike out.`, `${i} · ${i} = ${i * i} is past ${c("n")} = ${N}, so the inner loop has nothing to do. That's true for every larger ${c("i")}.`); break; }
      if (out[i]) { add([3, 4], st, `${i} is struck out already. ${i} rows can always be laid as ${out[i]} rows too, so there is nothing new to find.`, `${c(`is_p[${i}]`)} is False. Every multiple of ${i} is a multiple of ${out[i]} too, so it's gone already.`, i === 4 ? { q: { e: "Do you have to strike out the rectangles with 4 rows?", c: "Do the multiples of 4 have to be crossed out?" }, opts: [{ e: "Yes, 4 comes next", c: "Yes, 4 is next" }, { e: "No", c: "No" }], a: 1, why: { e: "4 rows are 2 times 2 rows. All those numbers went out with the 2.", c: "Every multiple of 4 is even. Only primes have to do any work." } } : null); continue; }
      for (let m = i * i; m <= N; m += i) { if (!out[m]) st.hit.push(m); out[m] = out[m] || i; }
      add([3, 4, 5, 6], st, i === 2 ? "Two rows: 4, 6, 8 tiles and so on. Every even number after 2 makes a rectangle, so half of the numbers go at once." : `${i} rows: ${few(st.hit)}. Fewer rows are done already, so you can start at ${i} times ${i}.`, `${c("i")} = ${i} is still True, so it's a prime. Its multiples go, starting at ${c("i * i")} = ${i * i}. New ones: ${few(st.hit)}.`,
        i === 3 ? { q: { e: "Now 3 rows. Which is the first number that you have to strike out?", c: `Now ${c("i")} is 3. Where can the crossing out start?` }, opts: ["3", "6", "9"], a: 2, why: { e: "3 is one long row and stays. 6 tiles are also 2 rows of 3, so 6 is gone. The first new one is 3 rows of 3.", c: "3 itself is a prime, and 6 went out with the 2. Smaller multiples of i always have a smaller factor, so start at i · i." } } : null);
    }
    const wrong = left().filter(side), P = left(); st.i = 0; st.hit = []; st.end = true;
    add([3, 7], st, wrong.length ? `${few(wrong)} ${wrong.length > 1 ? "are" : "is"} left, but ${wrong[0]} tiles make ${side(wrong[0])} rows of ${wrong[0] / side(wrong[0])}. You stopped at ${last} rows, and that was too early.` : `All ${P.length} numbers that are left really need one long row. ${last > 7 ? "You didn't have to go that far: 7 rows would have been enough." : "7 rows were enough: 8 rows of 8 would be more than " + N + "."}`,
      wrong.length ? `${few(wrong)} ${wrong.length > 1 ? "are" : "is"} in the result, but ${wrong.length > 1 ? "they aren't primes" : "it isn't a prime"}. ${c("last")} has to reach √n, which is about 7.3 here.` : `${P.length} primes up to ${N}. If m = x · y, the smaller one of the two is at most √m. So ${c("last")} = √n, rounded down to 7, is enough.`,
      { q: { e: "Are all the numbers that are left really like 13, only one long row?", c: "Are all the numbers that are still True primes?" }, opts: [{ e: "Yes, all of them", c: "Yes, all" }, { e: "No, some are rectangles", c: "No, some have a factor" }], a: wrong.length ? 1 : 0, why: wrong.length ? { e: `Nobody tried ${side(wrong[0])} rows yet.`, c: `Nobody crossed out the multiples of ${side(wrong[0])} yet.` } : { e: `In a rectangle of up to ${N} tiles, one side is 7 or less. All of those are done.`, c: `Every number up to ${N} that isn't a prime has a factor of 7 or less.` } });
    return P;
  }

  PLAY({
    id: "dsa.math",
    name: ({ mode }) => mode === "gcd" ? { e: "Which tile fits the floor exactly?", c: "Euclid's algorithm for the GCD" } : { e: "Which numbers of tiles only fit in one long row?", c: "Finding primes with a sieve" },
    aim: { e: "Find the largest tile for a floor without trying them all.", c: "Find the GCD of two numbers in a few rounds, without trying them all." },
    link: ({ mode }) => (mode === "gcd"
      ? { e: "The largest tile is the greatest common divisor of the two sides. The piece left over is the remainder. Going on with that smaller piece is Euclid's algorithm.", c: "The GCD of <code>a</code> and <code>b</code> is also the GCD of <code>b</code> and <code>a % b</code>. So each round replaces the pair by a smaller one, until the remainder is 0." }
      : { e: "A number of tiles that only fits in one long row is a prime. Striking out all the rectangles, one number of rows at a time, is the sieve.", c: "A prime has no divisor but 1 and itself. The sieve crosses out the multiples of each prime, and whatever is left is a prime." }),
    story: ({ mode }) => mode === "gcd" ? { e: "You lay a floor with square tiles, and you don't want to cut a single one.", c: "<b>Euclid's algorithm</b> finds the greatest common divisor of two numbers by taking remainders." }
      : { e: "You have some square tiles and want to lay all of them as a rectangle with more than one row.", c: "The <b>Sieve of Eratosthenes</b> finds all primes up to n by crossing out multiples." },
    task: ({ mode }) => mode === "gcd" ? { e: "Find the largest square tile that covers the floor exactly.", c: "Find the GCD of <code>a</code> and <code>b</code>." }
      : { e: "Find out which numbers are struck out in each round, and which are left at the end.", c: "Say which numbers each <code>i</code> crosses out, and which are left at the end." },
    press: ({ mode }) => mode === "gcd" ? { e: "Press where the lower right corner of the floor should be.", c: "Press a point to set a and b." } : { e: "Press a number to try up to that many rows.", c: "Press a number to set <code>last</code>." },
    watch: ({ mode }) => mode === "gcd" ? { e: "The dashed piece that is left over. How does it change from round to round?", c: "The dashed piece is what <code>a % b</code> leaves. How does it change from round to round?" }
      : { e: "The first new number that is struck out in each round. How does it grow?", c: "The first new number that each <code>i</code> crosses out. How does it grow?" },
    got: ({ mode }) => mode === "gcd" ? { e: "A tile that covers the leftover piece exactly also covers the whole floor, and the other way round. So forget the squares and go on with the smaller piece. When nothing is left, the last squares have the right size.", c: "<code>a</code> and <code>b</code> have the same common divisors as <code>b</code> and <code>a % b</code>. So you can swap a pair for a smaller one until <code>b</code> is 0. Then the GCD is in <code>a</code>." }
      : { e: "You don't test each number on its own: every number of rows strikes out all its rectangles at once. A number that is struck out already can be skipped. If you go far enough, only the long rows are left.", c: "Nothing is ever divided. Each prime <code>i</code> crosses out its multiples, starting at <code>i * i</code>, because the smaller ones are gone already. If <code>last</code> is large enough, only primes are still True." },
    quiz: ({ mode }) => mode === "gcd" ? { q: { e: "The largest tile that covers a floor exactly is 6 by 6. Now the long side grows by exactly the length of the short side. Which tile is the largest now?", c: "gcd(a, b) is 6. Now <code>a</code> grows by exactly <code>b</code>. What is gcd(a + b, b)?" },
      opts: [{ e: "You can't say without the new length", c: "It depends on a and b" }, { e: "12 by 12, twice as large", c: "12" }, { e: "6 by 6, as before", c: "6" }], a: 2,
      why: { e: "The new part is a square with the short side of the floor as its side. A tile that fits the short side covers this square too. So nothing changes, just as when you take such a square away.", c: "<code>(a + b) % b</code> equals <code>a % b</code>, so after one round both pairs are the same. Adding or taking away whole <code>b</code>s doesn't change the GCD." } }
      : { q: { e: "Your list of numbers gets four times as long. Up to how many rows do you have to try now, to be sure that only the long rows are left?", c: "<code>n</code> gets four times as large. How large does <code>last</code> have to be now, to be sure that only primes are left?" },
      opts: [{ e: "Four times as many, like the numbers", c: "Four times as large, like n" }, { e: "About twice as many", c: "About twice as large" }, { e: "Just as many as before", c: "Just as large as before" }], a: 1,
      why: { e: "In a rectangle, the short side times itself is never more than the number of tiles. With four times as many tiles, the short side can only be about twice as long, because 2 × 2 is 4.", c: "Every number up to <code>n</code> that isn't a prime has a factor of at most √n. And √(4n) is 2 · √n. So a list that is four times as long needs only about twice as many rounds of the outer loop." } },
    start: F("gcd", 30, 21),
    inputs: [
      { k: "mode", n: { e: "Puzzle", c: "Algorithm" }, t: "pick", opts: [["gcd", { e: "Largest tile", c: "GCD" }], ["sieve", { e: "One long row", c: "Prime sieve" }]] },
      { k: "a", n: { e: "Floor, along", c: "a" }, t: "range", min: 1, max: W }, { k: "b", n: { e: "Floor, down", c: "b" }, t: "range", min: 1, max: H },
    ],
    fix(n, k) { if (k === "a" || k === "b") n.mode = "gcd"; return n; },
    check: n => n.mode === "sieve" && n.last < 2 ? "Everything fits in 1 row, so that strikes out nothing. Press 2 or more." : "",
    turn: { inp: F("gcd", 25, 15), e: "Another floor, 25 by 15. Which squares do you mark, and which tile fits at the end?", c: "Another pair: a = 25 and b = 15. Which remainders come out, and what is the GCD?" },
    tries: [
      { n: { e: "Floor of 21 by 13", c: "Slowest case" }, inp: F("gcd", 21, 13) },
      { n: { e: "Floor of 8 by 20", c: "a smaller than b" }, inp: F("gcd", 8, 20) },
      { n: { e: "One row: stop at 5", c: "Sieve, last = 5" }, inp: F("sieve", 30, 21, 5) },
    ],
    random(r) { return F(r() < .7 ? "gcd" : "sieve", 1 + Math.floor(r() * W), 1 + Math.floor(r() * H), 2 + Math.floor(r() * 9)); },
    hint: { e: "\"One long row\" is a second puzzle: which numbers of tiles never make a rectangle?", c: "\"Prime sieve\" is a second algorithm: it finds all primes up to n." },
    code: ({ mode }) => mode === "gcd" ? R`def gcd(a, b):
    while b:
        a, b = b, a % b
    return a` : R`def sieve(n, last):
    is_p = [False, False] + [True] * (n - 1)
    for i in range(2, last + 1):
        if is_p[i]:
            for m in range(i * i, n + 1, i):
                is_p[m] = False
    return [i for i, p in enumerate(is_p) if p]`,
    run: (inp, add) => inp.mode === "gcd" ? floor(inp, add) : sieve(inp, add),
    draw(s, { inp, code }) {
      if (inp.mode === "sieve") return [
        { t: "grid", can: code ? "Press a number to set last" : "Press how many rows to try", cap: code ? `is_p, from 1 to n = ${N}` : `Numbers of tiles, from 1 to ${N}`, cells: Array.from({ length: N / 6 }, (_, y) => Array.from({ length: 6 }, (_, x) => { const m = y * 6 + x + 1; return { v: m, tap: "n" + m, lbl: code ? `${m}: set last to ${m}` : `${m}: try up to ${m} rows`, cls: m === s.i ? "on" : s.hit.includes(m) ? "seen" : m === 1 || s.out[m] ? "dim" : s.end ? (side(m) ? "bad" : "ok") : "" }; })) },
        { t: "vars", more: true, items: [[code ? "last" : "Try up to", code ? inp.last : `${inp.last} rows`], [code ? "i" : "Now", s.i ? (code ? s.i : `${s.i} rows`) : "-", s.i ? "on" : ""], [code ? "still True" : "Left", s.out.filter((v, m) => m > 1 && !v).length]] },
      ];
      const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { a, b } = inp, sh = [{ s: "poly", k: "all", pts: box(0, 0, W, H), cls: "dim", fill: "transparent" }, { s: "poly", k: "floor", pts: box(0, 0, a, b), cls: s.squares.length ? "" : "on" }];
      if (s.g) { for (let x = s.g; x < a; x += s.g) sh.push({ s: "line", k: "v" + x, a: [x, 0], b: [x, b], cls: "ok" }); for (let y = s.g; y < b; y += s.g) sh.push({ s: "line", k: "h" + y, a: [0, y], b: [a, y], cls: "ok" }); sh.push({ s: "poly", k: "edge", pts: box(0, 0, a, b), cls: "ok", fill: "transparent" }); }
      else {
        s.squares.forEach(([x, y, z, r], i) => { sh.push({ s: "poly", k: "q" + i, pts: box(x, y, z, z), cls: r === s.now ? "on" : "seen" }); if (z > 2) sh.push({ s: "text", k: "t" + i, x: x + z / 2, y: y + z / 2, v: z }); });
        if (s.rest && s.squares.length) sh.push({ s: "poly", k: "rest", pts: box(...s.rest), cls: "wait" });
        const [x, y, w, h] = s.rest || [0, 0, 0, 0]; if (w > 5 && h > 1) sh.push({ s: "text", k: "rt", x: x + w / 2, y: y + h / 2, v: `${w} by ${h}` });
      }
      return [
        { t: "scene", can: code ? "Press a point to set a and b" : "Press where the floor should end", x: [0, W], y: [0, H], h: 256, down: true, tap: true, cap: code ? `a = ${a} along, b = ${b} down` : `The floor: ${a} along, ${b} down${s.g ? `. Tiles of ${s.g} by ${s.g}` : ""}`, alt: `A floor of ${a} by ${b}`, shapes: sh },
        { t: "table", more: true, cap: code ? "" : "The squares you marked", cols: code ? ["a", "b", "a // b", "a % b"] : ["Piece", "Squares", "How many", "Left over"], rows: s.rows.filter(r => code || r.v[2]).slice(-4).map(({ k, v: [p, q, n, r] }) => ({ k, cells: code ? [p, q, n, r] : [`${p} by ${q}`, `${q} by ${q}`, n, r ? `${r} by ${q}` : "nothing"], cls: k === s.now && !s.g ? "on" : "" })), empty: code ? "no round yet" : "nothing marked yet" },
      ];
    },
    tap(k, s, inp, xy) {
      if (k[0] === "n") inp.last = +k.slice(1);
      else { const f = (v, m) => Math.max(1, Math.min(m, Math.round(v))); inp.a = f(xy[0], W); inp.b = f(xy[1], H); }
      return { inp };
    },
    goals: [
      { n: { e: "Find a floor where the largest tile is 4 by 4, and you had to mark three sizes of squares", c: "Find a and b with GCD 4, with squares of three sizes on the way" }, ok: x => x.end && x.inp.mode === "gcd" && x.result === 4 && new Set(x.s.squares.map(q => q[2])).size >= 3, by: { inp: F("gcd", 28, 20) },
        hint: { e: "4 must divide both sides. Try sides such as 12, 16, 20, 24 or 28.", c: "4 must divide a and b. Try multiples of 4." }, how: { e: "It makes the floor 28 by 20. You mark one square of 20, then two of 8, then two of 4, and nothing is left. So 4 by 4 is the largest tile.", c: "It sets a = 28 and b = 20. The remainders are 8, 4 and 0, so there are squares of 20, 8 and 4. The last number that divides is 4." } },
      { n: { e: "Both sides longer than 10, and still only 1 by 1 tiles fit", c: "a and b above 10, with GCD 1" }, ok: x => x.end && x.inp.mode === "gcd" && x.result === 1 && x.inp.a > 10 && x.inp.b > 10, by: { inp: F("gcd", 21, 13) },
        hint: { e: "Look for two sides that no number above 1 divides exactly.", c: "Look for two numbers without a common divisor above 1." }, how: { e: "It makes the floor 21 by 13. The leftover piece shrinks until only squares of 1 by 1 fit, because no larger number divides both 21 and 13.", c: "It sets a = 21 and b = 13. The remainders are 8, 5, 3, 2, 1 and 0. So 1 is the last number that divides." } },
      { n: { e: "One long row: get it right with as few rows as you can", c: "Sieve: find the smallest last that gives only primes" }, ok: x => x.end && x.inp.mode === "sieve" && x.inp.last === 7, by: { inp: F("sieve", 30, 21, 7) },
        hint: { e: "Choose \"One long row\". When do rows times rows make more than 54?", c: "Choose \"Prime sieve\". Which i is the last one with i · i ≤ 54?" }, how: { e: "It tries up to 7 rows. Every rectangle of up to 54 tiles has a side of 7 or less, because 8 × 8 = 64 is too many. So none is missed.", c: "It sets last = 7. A number up to 54 that isn't a prime has a factor of 7 or less, because 8 · 8 = 64. So 7 is enough, and 6 isn't: 49 would stay." } },
    ],
    think: ["<b>\"The largest that fits both\"</b> is a GCD. <b>\"When do they meet again\"</b> is an LCM: multiply the two and divide by the GCD.", "To test one number, try divisors <b>only up to its square root</b>. A larger factor always has a smaller partner.", "Many numbers to test? Don't ask each one. Let every prime strike out its own multiples.", "If the answer is asked \"modulo\" some number, take the remainder after every step, not only at the end."],
    life: ["Two buses leave together, one every 12 minutes and one every 18. They leave together again after 36 minutes: 12 · 18 / 6.", "Making a fraction simple: 30/21 is 10/7, both divided by their GCD.", "Some codes that protect messages on the internet, such as RSA, are built on large primes and use Euclid's method."],
    map: [["The two sides of the piece", "<code>a</code> and <code>b</code>"], ["What is left after marking squares", "<code>a % b</code>"], ["The largest tile that covers the floor", "The GCD"], ["A number of tiles that only fits in one row", "A prime"], ["Striking out all rectangles with 3 rows", "Crossing out the multiples of 3"]],
    limit: "Real floors have gaps between the tiles and sides that aren't whole numbers. And for one single large number, a sieve is the wrong tool: trial division up to the square root is enough.",
    py: ({ mode, a, b, last }) => mode === "gcd" ? `gcd(${a}, ${b})` : `sieve(${N}, ${last})`,
  });
})();
// ==== dsa.patterns ====
// The core patterns together: the same week of numbers, five questions, five tools. The question decides, not the numbers. Every tool really runs.
(() => {
  const c = x => `<code>${x}</code>`, DAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], K = 3, F = 1, T = 4, sum = L => L.reduce((x, y) => x + y, 0), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const high = (a, n) => a.slice().sort((x, y) => y - x).slice(0, n), days = n => n === 1 ? "1 day" : n + " days";
  // card, what was asked, the words that give the tool away, a question about them, and the same tool in other clothes
  const Q = {
    top: { tool: "heap", n: { e: "The 3 highest?", c: "Top k = 3" }, first: { e: "Any 3 days will do here, next to each other or not.", c: "Any positions will do here, next to each other or not." }, asked: { e: "the 3 highest numbers of the week", c: "the 3 largest values" }, clue: { e: "\"the 3 highest\", from any day", c: "\"top k\"" },
      ask: { q: { e: "Must the 3 highest numbers be from days next to each other?", c: "Do the top 3 values have to be contiguous?" }, opts: [{ e: "Yes", c: "Yes, always" }, { e: "No, any days will do", c: "No, any positions" }], a: 1, why: { e: "Nobody said \"in a row\". Small words like these decide which tool fits.", c: "\"Contiguous\" isn't in the question. Whether it's there or not decides the pattern." } },
      more: { e: "the 10 most played songs of a year", c: "k closest points, k most frequent words" } },
    wait: { tool: "stack", n: { e: "Wait for a better day?", c: "Next greater" }, first: { e: "Each day waits until the first better day comes, so it must be remembered until then.", c: "Each item stays open until the first larger one comes." }, asked: { e: "how long each day waits for a better one", c: "the distance to the next greater value, for each item" }, clue: { e: "\"waits for a better one\"", c: "\"next greater\"" },
      ask: { q: { e: "What does each day wait for?", c: "What does each item look for?" }, opts: [{ e: "The best day of the week", c: "The maximum" }, { e: "The day after it", c: "Its neighbour" }, { e: "The first later day that is better", c: "The first larger value to its right" }], a: 2, why: { e: "So a day stays open until a better one comes. Several days can be open at the same time.", c: "Items stay open until something larger comes. Several can be open at once." } },
      more: { e: "how far you can see until a taller house is in the way", c: "daily temperatures, stock span, largest rectangle" } },
    row: { tool: "window", n: { e: "Best 3 in a row?", c: "3 in a row" }, first: { e: "\"In a row\" means that only neighbours count, so 3 days can be looked at together.", c: "\"In a row\" means that only neighbours count: contiguous." }, asked: { e: "the best 3 days in a row", c: "the largest sum of k = 3 neighbours" }, clue: { e: "\"in a row\"", c: "\"contiguous\", a run of neighbours" },
      ask: { q: { e: "Which words tell you the most here?", c: "Which words point to the pattern?" }, opts: [{ e: "\"Best\"", c: "\"Max\"" }, { e: "\"In a row\"", c: "\"In a row\"" }, { e: "\"Days\"", c: "\"Sum\"" }], a: 1, why: { e: "Neighbours only. So you can walk along the week and always look at 3 days at once.", c: "\"In a row\" means contiguous. Two runs next to each other share almost everything." } },
      more: { e: "the busiest hour of the day in a shop", c: "longest substring without a repeat" } },
    twice: { tool: "seen", n: { e: "Same number twice?", c: "Repeat within 3" }, first: { e: "For that, you have to remember on which day each number came.", c: "For that, the last index of each value must be remembered." }, asked: { e: "if a number comes twice within 3 days", c: "if a value repeats within k = 3 positions" }, clue: { e: "\"comes twice\", so you saw it before", c: "\"repeats\", so it was seen before" },
      ask: { q: { e: "It's Friday. What do you need to know about the days before?", c: "You are at index i. What do you need from the items before it?" }, opts: [{ e: "On which day each number came last", c: "The last index of each value" }, { e: "The total so far", c: "Their sum" }, { e: "Which day was best", c: "Their maximum" }], a: 0, why: { e: "Then one look is enough: was this number here, and how long ago?", c: "Then one lookup answers it: was x here before, and how far back?" } },
      more: { e: "your coat in a cloakroom at once, by its number", c: "two sum, first unique character" } },
    sum: { tool: "prefix", n: { e: "Total of any stretch?", c: "Any range sum" }, first: { e: "Many different stretches will be asked for, so it should take little work each time.", c: "Many ranges will be asked for, so each one should be cheap." }, asked: { e: "the total from one day to another, again and again", c: "sums of many ranges, such as a[1..4]" }, clue: { e: "\"from one day to another, again and again\"", c: "\"range sum\", asked many times" },
      ask: { q: { e: "People will ask for many different stretches of days. What saves work?", c: "Many ranges will be asked. What should be stored?" }, opts: [{ e: "Adding up each stretch when they ask", c: "Nothing, add when asked" }, { e: "Knowing the total since Monday, for each day", c: "The sum of all items before each index" }, { e: "Putting the days in order", c: "A sorted copy" }], a: 1, why: { e: "Two of those totals and one minus give any stretch.", c: "Any range is the difference of two prefix sums." } },
      more: { e: "how far you drove between two photos of the kilometre counter", c: "subarray sum equals k, range sum in a grid" } },
  };
  const TOOL = {
    window: { pic: "frame", n: { e: "Frame for 3", c: "Sliding window" }, code: R`def best_in_a_row(a, k=3):
    total = best = sum(a[:k])
    for i in range(k, len(a)):
        total += a[i] - a[i - k]
        best = max(best, total)
    return best`, call: "best_in_a_row(A)",
      run(a, st, add, first) {
        let t = sum(a.slice(0, K)), b = t, at = 0; const m = () => [{ k: "t", v: t, sub: "now" }, { k: "b", v: b, sub: "best" }]; st.mark = [0, 1, 2]; st.mem = m();
        first(2, `Put a frame over the first 3 days. Together they make ${t}.`, `${c("total")} is the sum of the first ${c("k")} = 3 items: ${t}. That's also the ${c("best")} so far.`);
        for (let i = K; i < a.length; i++) { t += a[i] - a[i - K]; const up = t > b; if (up) { b = t; at = i - K + 1; } st.cur = i; st.mark = [i - 1, i - 2]; st.mem = m();
          add([3, 4, 5], st, `${DAY[i]} comes in with ${a[i]}, ${DAY[i - K]} goes out with ${a[i - K]}. ${up ? `That makes ${t}, the best total so far.` : `That makes ${t}, and the best is still ${b}.`}`, `${c("total")} gains ${a[i]} and loses ${a[i - K]}. ${up ? `${c("best")} becomes ${b}.` : `${c("best")} stays ${b}.`}`, i === K ? { q: { e: "The frame moves on by one day. You know the old total. How many numbers do you need for the new one?", c: "The window moves by one. How many numbers change the total?" }, opts: [{ e: "All 3 in the frame", c: "All 3 in the window" }, { e: "Two: one out, one in", c: "Two: one leaves, one enters" }], a: 1, why: { e: "The days in the middle stay in the frame. You don't add them up again.", c: "The items in between stay. So each move costs the same, even if k is 1,000." } } : null); }
        st.hit = [at, at + 1, at + 2]; return { r: b, l: [3, 6], e: `The frame knows only the best total of 3 neighbours: ${and(a.slice(at, at + K))}, ${b} together.`, c: `The window returns the best sum of 3 neighbours: ${b}.`, vals: a.slice(at, at + K) };
      } },
    heap: { pic: "podium", n: { e: "Podium", c: "Heap of size k" }, code: R`def highest(a, k=3):
    heap = []
    for x in a:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return sorted(heap)`, call: "highest(A)",
      run(a, st, add, first) {
        let h = []; const m = () => h.map((x, j) => ({ k: x[1], v: x[0] }));
        first(2, "The podium has 3 places and is still empty. Each number may try to get on it.", `${c("heap")} is empty. It will never hold more than ${c("k")} = 3 values.`);
        a.forEach((x, i) => { h.push([x, i]); h.sort((p, q) => p[0] - q[0] || q[1] - p[1]); const out = h.length > K ? h.shift() : null; st.cur = i; st.mark = h.map(q => q[1]); st.mem = m();
          add(out ? [3, 4, 5, 6] : [3, 4, 5], st, !out ? `${x} finds a free place on the podium.` : out[0] === x ? `${x} isn't higher than the lowest on the podium, so it leaves again at once.` : `${x} gets on, and ${out[0]} has to go. It was the lowest of the four.`, !out ? `Push ${x}. There is room, so nothing is popped.` : `Push ${x}, then ${c("heappop")} removes the smallest of the four: ${out[0]}.`, i === K ? { q: { e: "A 4th number tries to get on the podium for 3. Who has to go?", c: "The heap now has 4 items. Which one is popped?" }, opts: [{ e: "The one that came first", c: "The oldest" }, { e: "The newest", c: "The newest" }, { e: "The lowest of the four", c: "The smallest" }], a: 2, why: { e: "The lowest can never be one of the 3 highest any more. The others still can.", c: "At least 3 values are as large, so the smallest is out. heapq gives you exactly that one." } } : null); });
        const v = h.map(q => q[0]); st.hit = h.map(q => q[1]); return { r: v, l: [3, 7], e: `The podium knows the 3 highest numbers, ${and(v)}. It has no idea who stood next to whom.`, c: `The heap returns the 3 largest values, ${v.join(", ")}. Their positions are lost.`, vals: v };
      } },
    prefix: { pic: "tally", n: { e: "Running total", c: "Prefix sums" }, code: R`def total_of(a, first, last):
    P = [0]
    for x in a:
        P.append(P[-1] + x)
    return P[last + 1] - P[first]`, call: `total_of(A, ${F}, ${T})`,
      run(a, st, add, first) {
        const P = [0], put = i => { P.push(P[i] + a[i]); st.cur = i; st.mark = a.map((x, j) => j).filter(j => j <= i); st.mem = P.map((v, j) => ({ k: j, v, sub: j ? DAY[j - 1] : "start", cls: j === P.length - 1 ? "on" : "" })); };
        st.mem = [{ k: 0, v: 0, sub: "start" }]; first(2, "You keep one running total. Before Monday, it's 0.", `${c("P")} starts with 0: the sum of no items at all.`);
        put(0); add([3, 4], st, `After Monday the total is ${P[1]}. You write it down.`, `${c("P[1]")} is ${P[1]}, the sum of the first item.`); put(1); add([3, 4], st, `Tuesday adds ${a[1]}. No old number has to be added again.`, `The last total plus ${a[1]} is the next one: ${P[2]}. One addition per item.`);
        for (let i = 2; i < a.length; i++) put(i); add([3, 4], st, "The rest of the week goes the same way. Now you have the total since Monday for every day.", `${c("P")} is complete: ${c("P[i]")} is the sum of the first i items.`);
        st.hit = [1, 2, 3, 4]; const r = P[T + 1] - P[F]; return { r, l: [5], e: `The running total gives any stretch with one minus. Tuesday to Friday: ${P[T + 1]} - ${P[F]} = ${r}.`, c: `One subtraction gives a range: ${c(`P[${T + 1}] - P[${F}]`)} = ${P[T + 1]} - ${P[F]} = ${r}.` };
      } },
    stack: { pic: "books", n: { e: "Waiting pile", c: "Monotonic stack" }, code: R`def days_until_better(a):
    wait, stack = [0] * len(a), []
    for i, x in enumerate(a):
        while stack and a[stack[-1]] < x:
            j = stack.pop()
            wait[j] = i - j
        stack.append(i)
    return wait`, call: "days_until_better(A)",
      run(a, st, add, first) {
        const w = a.map(() => 0), S = []; let asked = false; st.wait = a.map(() => "");
        first(2, "The pile is for days that are still waiting for a better one. Nobody waits yet.", `${c("stack")} will hold the indexes of items that still wait for a larger value.`);
        a.forEach((x, i) => { const out = [], n = S.length; while (S.length && a[S[S.length - 1]] < x) { const j = S.pop(); w[j] = i - j; st.wait[j] = i - j; out.push(j); } S.push(i); st.cur = i; st.mark = S.slice(); st.mem = S.map(j => ({ k: j, v: a[j], sub: DAY[j], cls: j === i ? "on" : "" })); const ask = n > 1 && !asked;
          add(out.length ? [3, 4, 5, 6, 7] : [3, 4, 7], st, out.length ? `${DAY[i]} is better than ${out.length > 3 ? `the ${out.length} days on top` : and(out.map(j => DAY[j]))}, so ${out.length > 1 ? "they" : "that day"} can leave the pile with an answer. ${DAY[i]} goes on top.` : S.length > 1 ? `${DAY[i]} isn't better than ${DAY[S[S.length - 2]]} on top, so it helps nobody. It goes on the pile and waits too.` : `${DAY[i]} goes on the pile and waits for a better day.`, out.length ? `${x} is larger than ${and(out.map(j => a[j]))}: pop ${out.length > 1 ? "them" : "it"} and store ${c("i - j")}. Then push index ${i}.` : `${S.length > 1 ? `${a[S[S.length - 2]]} on top isn't smaller than ${x}` : "The stack is empty"}, so nothing is popped. Push index ${i}.`,
            ask ? (asked = true, { q: { e: `Now ${DAY[i]}, with ${x}. ${n} days are waiting. Which one do you compare with first?`, c: `x = ${x}, and ${n} items wait on the stack. Which one is checked first?` }, opts: [{ e: "The one that waits longest", c: "The oldest, at the bottom" }, { e: "The newest one, on top", c: "The newest, on top" }], a: 1, why: { e: "The top one is never higher than those under it. If the new day can't beat the top, it can't beat any of them.", c: "Values never grow from bottom to top. If x isn't larger than the top, it isn't larger than anything below." } }) : null); });
        st.hit = []; const open = S.length; return { r: w, l: [3, 8], e: `The pile knows for every day how long it waited for a better one. ${open === 1 ? `${DAY[S[0]]} never got one.` : `${open} days never got one.`}`, c: `The stack returns the wait of each item: ${w.join(", ")}. 0 means nothing larger follows.` };
      } },
    seen: { pic: "notebook", n: { e: "Notes", c: "Hash map" }, code: R`def twice_within(a, k=3):
    seen = {}
    for i, x in enumerate(a):
        if x in seen and i - seen[x] <= k:
            return True
        seen[x] = i
    return False`, call: "twice_within(A)",
      run(a, st, add, first) {
        const M = new Map(); st.hit = [];
        first(2, "The notebook will say for each number on which day it came last. It's empty.", `${c("seen")} maps each value to the index where it came last.`);
        for (let i = 0; i < a.length; i++) { const x = a[i], old = M.get(x); st.cur = i; st.mark = [...M.values()];
          if (old !== undefined && i - old <= K) { st.hit = [old, i]; add([3, 4], st, `${x} is in the notebook already, from ${DAY[old]}. That was ${days(i - old)} ago.`, `${x} is in ${c("seen")}, and ${i} - ${old} = ${i - old} is at most ${c("k")}.`); return { r: true, l: [5], e: `The notebook says yes: ${x} came on ${DAY[old]} and again on ${DAY[i]}.`, c: `The hash map finds ${x} at ${old} and again at ${i}, so it returns True.` }; }
          M.set(x, i); st.mark = [...M.values()]; st.mem = [...M].map(([v, j]) => ({ k: v, v, sub: DAY[j], cls: v === x ? "on" : "" }));
          add([3, 4, 6], st, old !== undefined ? `${x} was here before, but ${days(i - old)} ago. Too long, so you only write down the new day.` : `${x} isn't in the notebook yet. Write it down, with the day.`, old !== undefined ? `${x} was at ${old}, too far back. Store the newer index ${i}.` : `${x} isn't in ${c("seen")}: one lookup, no loop. Store index ${i}.`); }
        return { r: false, l: [3, 7], e: "The notebook says no: no number came twice within 3 days.", c: "The hash map found no value again within 3 positions, so it returns False." };
      } },
  };
  // yes, luck (right only with these numbers) or no
  const verdict = (q, tool, a, vals) => Q[q].tool === tool ? "yes" : (q === "top" && tool === "window" && high(vals, 3).join() === high(a, 3).join()) || (q === "row" && tool === "heap" && a.some((x, i) => i + K <= a.length && high(a.slice(i, i + K), 3).join() === high(a, 3).join())) ? "luck" : "no";
  const near = (q, tool) => q === "row" && tool === "prefix" ? { e: "With one minus for each group of 3 you could get there too. But a frame needs far less writing.", c: "P[i + 3] - P[i] for every i would work too, with O(n) extra memory. A window needs only O(1)." } : q === "twice" && tool === "window" ? { e: "A frame is a good idea, but this one only keeps a total, not the numbers in it. So it can't see that one comes twice.", c: "A window that keeps a set of its values would work. This one only keeps a sum." } : null;
  const A = [12, 7, 15, 11, 7, 18, 4];
  const KEEPS = { window: `${c("total")} and ${c("best")} hold`, heap: `${c("heap")} holds`, prefix: `${c("P")} holds`, stack: `${c("stack")} and ${c("wait")} hold`, seen: `${c("seen")} holds` };   // for the start card

  PLAY({
    id: "dsa.patterns",
    name: { e: "Five questions, five tools", c: "One array, five patterns" },
    aim: { e: "Choose the right tool from the words of the question, not from the numbers.", c: "Choose a pattern from the words of the question, not from the array." },
    link: { e: "Each tool is a pattern: the frame is a sliding window, the podium is a heap. The words of the question are the clue. First the clue, then the pattern, then the code.", c: "\"Contiguous\" points to a window, \"top k\" to a heap, \"next greater\" to a stack. The input is the same array each time, so only the words can decide." },
    story: { e: "You sell ice cream and count every day. Each question about the same week needs a different tool.", c: "The array doesn't tell you the pattern, <b>the question does</b>." },
    task: { e: "Find out if the tool answers your question, and which words in the question tell you.", c: "Find out if the pattern answers the question, and which words tell you." },
    press: { e: "Press a question on the left, or a tool on the right.", c: "Press a question on the left, or a pattern on the right." },
    watch: ({ tool }) => ({ e: "What the tool marks or writes down as it goes. At the end, that is all it knows.", c: `What ${KEEPS[tool]} as the loop runs. At the end, that is all the code knows.` }),
    got: ({ q, tool, a }) => { const v = verdict(q, tool, a, TOOL[tool].run(a, {}, () => {}, () => {}).vals);
      return v === "yes" ? { e: "The tool fits: what it knows at the end is what you asked. The words of the question point to it, not the numbers, so it works for any week.", c: "The pattern fits: it returns what was asked, for any array. The signal was in the words of the question, not in the values." }
        : v === "luck" ? { e: "A tool made for another question can still be right once. Don't trust one good result: ask what the tool really looks at, and whether that is what you want.", c: "A pattern for another question can still pass one test. Don't trust one output: say what the code computes, then test an input where the two answers would differ." }
        : { e: "The tool worked, but it answered another question. Each tool knows one thing at the end. So read the words of the question first: \"in a row\", \"the highest\" and \"comes twice\" need different tools.", c: "The code is correct, but it answers another question. Each pattern computes one thing, so let the words choose it: contiguous, top k, next greater, seen before or range sum." }; },
    quiz: { q: { e: "You noted the temperature of every day for a year. Which tool finds the warmest 30 days in a row?", c: "<code>temps</code> holds the temperature of every day of a year. Which pattern finds the warmest 30 days in a row?" },
      opts: [{ e: "A podium with 30 places", c: "A heap of size 30" }, { e: "A frame that covers 30 days", c: "A window of 30 items" }, { e: "A pile of days that wait for a warmer one", c: "A monotonic stack of indexes" }], a: 1,
      why: { e: "\"In a row\" is the clue: the frame slides along the year and keeps one total. The podium would give the 30 warmest days, but from anywhere in the year.", c: "\"In a row\" means contiguous: the window updates one total per step, O(n). Temperatures also appear in a well-known stack problem, but the question decides, not the data." } },
    start: { q: "row", tool: "window", a: A }, restart: true,   // from the first step, so that the verdict isn't given away
    inputs: [{ k: "a", n: { e: "Sold each day", c: "a" }, t: "list", max: 40 }],
    check: ({ a }) => a.length < 5 || a.length > 7 ? "Give 5 to 7 numbers, one for each day." : a.some(x => !Number.isInteger(x) || x < 1 || x > 99) ? "Use whole numbers from 1 to 99, with commas between them." : "",
    turn: { inp: { q: "top", tool: "window", a: A }, e: "The same week and the same frame, but now you ask for the 3 highest numbers. Does the frame still fit?", c: "The same array and the same window, but now the top 3 values are asked for. Does the window still fit?" },
    tries: [
      { n: { e: "A lucky week", c: "Right by luck" }, inp: { q: "top", tool: "window", a: [4, 7, 15, 18, 16, 9, 5] } },
      { n: { e: "Slower every day", c: "Falling values" }, inp: { q: "wait", tool: "stack", a: [19, 17, 14, 11, 8, 6, 20] } },
      { n: { e: "Is it here again?", c: "Hash map" }, inp: { q: "twice", tool: "seen", a: A } },
    ],
    random(r) { const p = o => Object.keys(o)[Math.floor(r() * 5)], q = p(Q); return { q, tool: r() < .5 ? Q[q].tool : p(TOOL), a: Array.from({ length: 5 + Math.floor(r() * 3) }, () => 1 + Math.floor(r() * 20)) }; },
    hint: { e: "Exactly one tool here is made for each question, with any numbers.", c: "One pattern fits each question. The code changes with the pattern." },
    code: ({ tool }) => TOOL[tool].code,
    run({ q, tool, a }, add) {
      const st = { cur: null, mark: [], hit: null, mem: [], wait: null, done: false, ok: null }, X = Q[q], Y = TOOL[tool];
      add(null, st, `You want to know ${X.asked.e}. You try this tool: ${Y.n.e.toLowerCase()}. Whether it fits depends on the words of the question.`, `Asked: ${X.asked.c}. Chosen: ${Y.n.c.toLowerCase()}. Whether it fits depends on the words of the question.`);
      const o = Y.run(a, st, add, (l, e, k) => add(l, st, X.first.e + " " + e, X.first.c + " " + k, X.ask)), v = verdict(q, tool, a, o.vals), nb = near(q, tool);
      st.cur = null; st.mark = []; st.done = true; add(o.l, st, o.e, o.c); st.ok = v; const tail = v === "yes" ? { e: `That's what you asked. The clue was ${X.clue.e}, and this tool is made for it. It also finds ${X.more.e}.`, c: `That's what was asked, in one pass over the array. The clue was ${X.clue.c}. Same pattern: ${X.more.c}.` }
        : v === "luck" ? { e: "This time they are the right ones, but only because these days happen to be neighbours. With other numbers, the tool would be wrong.", c: "Right for this input only, because the 3 largest values are neighbours. Always test with a second example." }
        : nb || { e: `${q === "top" && tool === "window" ? `That isn't it: the 3 highest numbers are ${and(high(a, 3))}.` : `You asked for something else: ${X.asked.e}.`} The clue is ${X.clue.e}, so this needs another tool.`, c: `The question was ${X.asked.c}. The clue is ${X.clue.c}, so this needs another pattern.` };
      add(null, st, tail.e, tail.c, { q: { e: "The tool is done. Is that what you asked?", c: "The run is over. Does this pattern answer the question?" }, opts: [{ e: "Yes, for any numbers", c: "Yes, for every input" }, { e: "Only by luck, with these numbers", c: "Only by luck, for this input" }, { e: "No, it found something else", c: "No, it computes something else" }], a: v === "yes" ? 0 : v === "luck" ? 1 : 2,
        why: v === "yes" ? { e: `The clue was ${X.clue.e}. That's just what this tool is made for.`, c: `The clue was ${X.clue.c}, and that is this pattern's signal.` } : v === "luck" ? { e: "One good example proves little. Always try a second one.", c: "One passing example doesn't prove that the pattern fits." } : { e: `Look at the words again: ${X.clue.e}.`, c: `Read the question again: ${X.clue.c}.` } });
      return o.r;
    },
    draw(s, { inp: { q, tool, a }, code }) {
      const v = x => code ? x.c : x.e, end = s.done, W = { window: { e: "Total in the frame", c: "total and best" }, heap: { e: "On the podium, lowest first", c: "heap, smallest first" }, prefix: { e: "Total since Monday", c: "P" }, stack: { e: "Still waiting, newest on the right", c: "stack, top on the right" }, seen: { e: "In the notebook", c: "seen: value and its last day" } };
      // what the marks and the lower row mean, so that the numbers alone tell what the tool knows
      const [t, b] = tool === "window" ? s.mem : [], about = { window: t ? end ? { e: `Marked: the best 3 days in a row, ${b.v} together`, c: `best = ${b.v}, from the marked items` } : { e: `In the frame: ${t.v}. Best so far: ${b.v}`, c: `total = ${t.v}, best = ${b.v}` } : { e: "Sold each day", c: "a" }, heap: { e: "Marked: on the podium", c: "Marked: in heap" }, prefix: { e: "Below: the total since Monday", c: "Below: P[1], P[2], ..." }, stack: end ? { e: "Below: days until a better one", c: "Below: wait" } : { e: "Marked: waiting. Below: days they waited", c: "Marked: on the stack. Below: wait" }, seen: end ? { e: "Marked: the same number again", c: "Marked: the repeat" } : { e: "Marked: in the notebook", c: "Marked: index is in seen" } };
      const low = s.wait || (tool === "prefix" && s.mem.length ? a.map((_, i) => s.mem[i + 1] ? s.mem[i + 1].v : "") : null);
      return [
        { t: "buckets", can: code ? "Press a question or a pattern" : "Press a question or a tool", cols: [
          { n: code ? "The question" : "You want to know", items: Object.keys(Q).map(k => ({ k: "q" + k, v: v(Q[k].n), tap: "q" + k, lbl: "Ask: " + v(Q[k].n), cls: k === q ? "on" : "" })) },
          { n: code ? "The pattern" : "Your tool", items: Object.keys(TOOL).map(k => ({ k: "t" + k, v: v(TOOL[k].n), pic: code ? undefined : TOOL[k].pic, tap: "t" + k, lbl: "Use: " + v(TOOL[k].n), cls: k === tool ? (s.ok === null ? "on" : s.ok === "yes" ? "ok" : s.ok === "no" ? "bad" : "wait") : "" })) }] },
        { t: "grid", half: true, cap: v(s.mem.length || end ? about[tool] : { e: "Sold each day", c: "a, day by day" }), cols: a.map((_, i) => DAY[i]), cells: [a.map((x, i) => ({ v: x, cls: end ? (s.hit.includes(i) ? "seen" : "") : i === s.cur ? "on" : s.mark.includes(i) ? "seen" : "" })), ...(low ? [low.map(x => ({ v: x === "" ? code && s.wait ? 0 : "-" : x, cls: x === "" ? "dim" : "" }))] : [])] },
        { t: "list", half: true, more: true, k: "mem-" + tool, kind: "plain", cap: v(W[tool]), items: s.mem, empty: code ? "empty" : "nothing yet" },
      ];
    },
    tap(k, s, inp) { if (k[0] === "q") inp.q = k.slice(1); else inp.tool = k.slice(1); return { inp }; },
    goals: [
      { n: { e: "Find the tool that really gives the 3 highest numbers", c: "Find the pattern for the top 3 values" }, ok: x => x.end && x.inp.q === "top" && x.s.ok === "yes", by: { inp: { q: "top", tool: "heap", a: A } },
        hint: { e: "One tool holds on to the highest numbers, whatever day they come from.", c: "Which pattern keeps only the k largest values seen so far?" }, how: { e: "It takes the podium. A new number only stays if it's higher than the lowest of the three. So at the end the 3 highest stand there, from any day.", c: "It picks the heap of size k. The smallest value is thrown out each time, so only the 3 largest are left, from any position." } },
      { n: { e: "Find the right tool for \"Wait for a better day?\"", c: "Find the pattern for \"Next greater\"" }, ok: x => x.end && x.inp.q === "wait" && x.s.ok === "yes", by: { inp: { q: "wait", tool: "stack", a: A } },
        hint: { e: "Days that still wait must be kept somewhere, until a better one comes.", c: "Items without an answer must be kept until a larger value comes." }, how: { e: "It takes the waiting pile. A day stays on it until a better day comes and takes it off. That's the moment when you know how long it waited.", c: "It picks the monotonic stack. An index stays there until a larger value pops it, and then i - j is the answer." } },
      { n: { e: "Change the numbers so that a wrong tool is right by luck", c: "Find an input where the wrong pattern gives the right answer" }, ok: x => x.end && x.s.ok === "luck", by: { inp: { q: "top", tool: "window", a: [4, 7, 15, 18, 16, 9, 5] } },
        hint: { e: "Ask for the 3 highest, and take the frame. Where would the 3 highest numbers have to be?", c: "Ask for the top 3 and take the window. Where would the 3 largest values have to be?" }, how: { e: "It puts the 3 highest numbers, 15, 18 and 16, on days next to each other. Then the frame finds them too, but only in a week like this.", c: "It places the 3 largest values, 15, 18 and 16, next to each other. Then the best window holds them too, but only for an input like this." } },
    ],
    think: ["Read what is asked before you look at the numbers. <b>In a row</b>, <b>next greater</b>, <b>top k</b>, <b>seen before</b>, <b>from here to there</b>: each points to one pattern.", "Say what your tool will <b>know</b> at the end. If that isn't the question, it's the wrong tool.", "Two patterns seem to fit? Try both on a small example, then compare time and memory.", "Practise mixed problems. In an interview, nobody tells you the pattern."],
    life: ["Bread knife, scissors or saw: you choose by the job, not by the drawer it lies in.", "One bank statement, different questions: the largest payments, the most expensive week, the total between two dates.", "A doctor asks what hurts and since when, and only then chooses the test."],
    map: [["Best 3 days in a row", "Contiguous: sliding window"], ["The 3 highest numbers", "Top k: heap"], ["Days until a better one", "Next greater: monotonic stack"], ["The same number again", "Seen before: hash map"], ["From any day to any day", "Range sum: prefix sums"]],
    limit: "These are 5 of about 20 patterns, on a tiny list. With 7 numbers any method is fast enough; with 100,000, trying every pair of days would be too slow. Each pattern has its own lesson.",
    pre: "import heapq",
    py: ({ tool, a }) => TOOL[tool].call.replace("A", JSON.stringify(a)),
  });
})();
// ==== dsa.fastslow ====
// Floyd's tortoise and hare: a walker and a runner on a path in the fog. The learner decides where the last post leads.
(() => {
  const c = x => `<code>${x}</code>`, L = i => String.fromCharCode(65 + i), posts = n => n === 1 ? "1 post" : n + " posts", steps = n => n === 1 ? "1 step" : n + " steps";
  // places for n posts: a tail (in zigzag when it is long), then the loop as a circle. Also which way is outside, for the two people
  function lay(n, to) {
    const C = to < 0 ? 0 : n - to, t = to < 0 ? n + 1 : to, R = C < 2 ? 0 : Math.max(32, C * (C > 5 && C < 9 ? 47 : 41) / 6.283), cx = !C ? 0 : t ? 318 - R : 180, P = [], end = C ? cx - R - 42 : 334, x0 = 26;
    const dx = t > 1 ? Math.min(46, (end - x0) / (t - 1)) : 0, amp = dx >= 40 || t < 2 ? 0 : Math.sqrt(1600 - dx * dx) / 2, from = C ? end - dx * (t - 1) : (360 - dx * (t - 1)) / 2;
    const cy = Math.max(R, amp) + 44;
    for (let i = 0; i < t; i++) { const up = !amp || (t - i) % 2 === 0 ? -1 : 1; P.push([from + i * dx, cy + (amp ? up * amp : 0), 0, up]); }
    for (let j = 0; j < C; j++) { const w = Math.PI + 2 * Math.PI * j / C; P.push(C === 1 ? [cx, cy, 0, 1] : [cx + R * Math.cos(w), cy + R * Math.sin(w), ...(j || !t ? [Math.cos(w), Math.sin(w)] : C > 5 ? [1, 0] : [-.45, -.89])]); }   // at the entrance, keep clear of the tail
    const xs = P.map(p => p[0]), mv = 180 - (Math.min(...xs) + Math.max(...xs)) / 2; P.forEach(p => { p[0] += mv; }); P.h = 2 * cy;
    return P;
  }
  PLAY({
    id: "dsa.fastslow",
    name: { e: "Does this path in the fog ever end?", c: "Fast and slow pointers: find where a cycle starts" },
    aim: { e: "See how two speeds show if a path ends or goes in circles, with nothing to remember.", c: "See how two pointers find a cycle and its first node, with no extra memory." },
    link: { e: "Posts are the nodes of a chain, and each leads to one next node. The walker is the slow pointer, the runner the fast one. If they meet, the chain has a cycle.", c: "One step against two: in a cycle the gap shrinks by 1 each round, so they meet. In a list that ends, fast gets to None first." },
    story: { e: "In thick fog you only see the next post. A walker and a runner start at A. The runner is <b>exactly twice as fast</b>.", c: "Each node has one " + c("next") + ". " + c("slow") + " takes one step, " + c("fast") + " takes two. If they meet, there is a cycle." },
    task: { e: "Find out whether this path ends or goes round in a loop, and where the loop begins.", c: "Find out whether the list has a cycle, and at which node it starts." },
    press: { e: "Press a post: the last post then leads back to it. Press the same one again, and the path just ends.", c: "Press a node to point the last <code>next</code> at it. Press it again to make that <code>next</code> None." },
    watch: { e: "How far apart the two are after each round. By how much does it change each time?", c: "The gap between <code>slow</code> and <code>fast</code> after each round. By how much does it change each time?" },
    got: ({ to }) => to < 0 ? { e: "The runner reached an end, so there is no loop. The walker went half as far and now stands in the middle. Two speeds tell you both things, and nobody had to remember a post.", c: "<code>fast</code> ran out of nodes, so there is no cycle. <code>slow</code> took half as many steps, so it is at the middle node. One pass: O(n) time, O(1) space." }
      : { e: "In a loop the runner gets one post closer in every round, so they must meet. Then the walker starts again at A, both go equally fast, and they meet where the loop begins. Nobody had to remember a post.", c: "In a cycle the gap shrinks by 1 per round, so <code>slow</code> and <code>fast</code> must meet. With <code>slow</code> back at the head and equal speed, they meet at the cycle's start: O(n) time, O(1) space." },
    quiz: { q: { e: "Both are in a huge loop, and the runner is 40 posts behind. The runner goes 2 posts per round, the walker 1. How many rounds until they meet?", c: "Both pointers are in a cycle, and <code>fast</code> is 40 nodes behind <code>slow</code>. How many more rounds until they meet?" },
      opts: ["20", { e: "It depends on the size of the loop", c: "It depends on the cycle length" }, "40"], a: 2,
      why: { e: "Every round, the runner goes 2 posts and the walker 1. So the gap gets 1 post smaller, and 40 posts take 40 rounds, however long the loop is.", c: "The gap shrinks by 2\u00a0\u2212\u00a01\u00a0=\u00a01 per round, so 40 rounds, whatever the cycle length. The gap is always smaller than the cycle, so this chase is O(n)." } },
    start: { n: 9, to: 3 },
    inputs: [{ k: "n", n: { e: "Posts on the path", c: "Nodes" }, t: "range", min: 3, max: 12 }],
    fix(p) { if (p.to >= p.n) p.to = p.n - 1; return p; },
    turn: { inp: { n: 7, to: 2 }, e: "A shorter path with another loop. Where does the runner catch the walker, and where does the loop begin?", c: "A list of 7 nodes with another cycle. Where do the pointers meet, and where does the cycle start?" },
    tries: [
      { n: { e: "A path that ends", c: "No cycle" }, inp: { n: 9, to: -1 } },
      { n: { e: "One big loop", c: "Cycle from the head" }, inp: { n: 8, to: 0 } },
      { n: { e: "Long way, small loop", c: "Long tail, short cycle" }, inp: { n: 11, to: 8 } },
    ],
    random(r) { const n = 3 + Math.floor(r() * 10); return { n, to: Math.floor(r() * (n + 1)) - 1 }; },
    hint: { e: "Press any post: the last post then leads there. Press the same one again, and the path just ends.", c: "Press a node: the last node's <code>next</code> then points to it. Press it again to make that <code>next</code> None." },
    code: R`def cycle_start(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            slow = head
            while slow is not fast:
                slow = slow.next
                fast = fast.next
            return slow
    return None`,
    run({ n, to }, add) {
      const C = to < 0 ? 0 : n - to, nx = i => i < n - 1 ? i + 1 : C ? to : n, st = { slow: 0, fast: 0, w: 0, phase: 1, gap: null, meet: null, found: null };
      let asked = false, ahead = 0;
      add(2, st, "Both stand at post A. In each round the walker goes 1 post further and the runner goes 2.", `${c("slow")} and ${c("fast")} both start at the head. You don't know the length of the list, and you store nothing else.`);
      while (st.fast < n && nx(st.fast) < n) {
        const was = st.gap; st.slow = nx(st.slow); st.fast = nx(nx(st.fast)); st.w++;
        const inLoop = C && st.slow >= to; st.gap = inLoop ? ((st.slow - st.fast) % C + C) % C : null;
        const met = st.slow === st.fast, ln = [3, 4, 5, 6];
        const ask = was && !asked ? (asked = true, { q: { e: `Both are in the loop, and the runner is ${posts(was)} behind. They take 2 at a time: can they jump past the walker without meeting?`, c: `${c("fast")} is ${was} behind ${c("slow")} and takes 2 steps at a time. Can it jump over ${c("slow")}?` }, opts: [{ e: "Yes, if the loop has the wrong length", c: "Yes, for some cycle lengths" }, { e: "No, never", c: "No, never" }], a: 1, why: { e: "The runner goes 2, the walker goes 1. So the runner gets closer by exactly 1 in each round, and 1 always leads to 0.", c: "The gap shrinks by 2 - 1 = 1 per round. It can't skip 0, whatever the length." } }) : null;
        if (met) {
          st.meet = st.slow;
          add(ln, st, `They meet at ${L(st.slow)}! On a path that ends, a runner in front could never come from behind. So there is a loop.`, `${c("slow is fast")} at ${L(st.slow)}, so there is a cycle. Compare the nodes themselves, not their values: values can repeat.`, ask);
          st.phase = 2; st.slow = 0; st.w2 = 0;
          add(7, st, `That post is somewhere in the loop, not always its first one. To find the first one, the walker goes back to A and the runner stays at ${L(st.meet)}. From now on, both go 1 post per round.`, `${c("slow")} goes back to the head, ${c("fast")} stays at ${L(st.meet)}. Now both take one step at a time.`, { q: { e: `They met at ${L(st.meet)}. Is the place where they meet always the post where the loop begins?`, c: `They met at ${L(st.meet)}. Is the meeting point always the start of the cycle?` }, opts: [{ e: "Yes, always", c: "Yes, always" }, { e: "No, it can be anywhere in the loop", c: "No, anywhere in the cycle" }], a: 1, why: { e: "Meeting only proves that there is a loop. Finding its first post takes a second part.", c: "Meeting proves that there is a cycle. Finding its start needs a second phase." } });
          let first = true;
          while (st.slow !== st.fast) {
            const o = [...new Set([to, st.meet, ...(n % 2 ? [to - 1] : to < n - 1 ? [to + 1] : []), to - 1])].slice(0, 3).sort((a, b) => a - b), q = first && o.length > 1 ? { q: { e: `One from A, one from ${L(st.meet)}, equally fast. Where will they meet this time?`, c: `One pointer from the head, one from ${L(st.meet)}, same speed. Where do they meet?` }, opts: o.map(L), a: o.indexOf(to), why: { e: `${L(to)} is the first post of the loop. Watch how both get there at the same time.`, c: `At the start of the cycle, ${L(to)}. The last step shows why.` } } : null;
            first = false; st.slow = nx(st.slow); st.fast = nx(st.fast); st.w2++;
            const left = to - st.w2;
            add([8, 9, 10], st, left ? `${st.w2 === 1 ? "One post each" : "Same speed, so nobody gets ahead"}. The walker still has ${posts(left)} to go to the loop.` : `The walker enters the loop, and the runner arrives at that very post.`, left ? `Both move one node. ${c("slow")} is ${steps(left)} away from the cycle.` : `Both arrive at ${L(st.slow)}, after ${steps(to)} each.`, q);
          }
          st.found = st.slow; const m = st.w / C;
          add([8, 11], st, to ? `The loop begins at ${L(to)}. At ${L(st.meet)}, the runner had gone ${st.w} posts more than the walker, ${m === 1 ? "exactly one lap" : `exactly ${m} laps`}. That's why ${posts(to)} from ${L(st.meet)} or from A lead to the same place.` : `Both stand on A already, so the loop begins right there. The whole path is one loop.`,
            to ? `a = ${steps(to)} to the cycle, b = ${st.w - to} inside it. a + b = ${st.w} is ${m === 1 ? "one lap" : m + " laps"} of c = ${C}, so ${steps(to)} more from ${L(st.meet)} ${to === 1 ? "ends" : "end"} at ${L(to)}. O(n) time, O(1) space.` : `${c("slow")} and ${c("fast")} are both at the head, so the inner loop doesn't run. The whole list is the cycle, c = ${C}. O(n) time, O(1) space.`);
          return L(to);
        }
        add(ln, st, st.fast >= n ? `The runner runs out of posts. The walker is only at ${L(st.slow)}.` : inLoop ? `The runner is ${posts(st.gap)} behind the walker now. ${was === null ? "Both are in the loop. The runner goes 2 and the walker 1, so this distance gets 1 smaller in every round." : "One closer than before."}` : C && st.fast >= to && st.w > 0 ? (ahead++ ? "The runner goes round and round. Nobody is there to catch yet, because the walker is still on the way." : "The runner is in the loop already, without knowing it. The walker is still on the way.") : ["The runner is ahead. So far, this could be a path that ends or a loop.", "Still nothing new. If the path ends, the runner will find out first.", `The runner is ${posts(st.w)} ahead now, one more with each round. That alone doesn't prove anything.`][Math.min(st.w, 3) - 1],
          st.fast >= n ? `${c("fast")} is None. The loop must check ${c("fast")} and ${c("fast.next")} before it takes two steps, or this would crash.` : inLoop ? `${c("fast")} has to catch up ${steps(st.gap)}. ${was === null ? "Both are in the cycle now." : "Each round takes 1 off the gap."}` : `${c("slow")} is at ${L(st.slow)}, ${c("fast")} at ${L(st.fast)}. ${C && st.fast >= to ? `${c("slow")} isn't in the cycle yet.` : "No sign of a cycle yet."}`, ask);
      }
      st.phase = 3;
      add([3, 12], st, `The path ends, so there is no loop. And the walker stands in the middle, because they went half as far.`, `${st.fast < n ? c("fast.next") : c("fast")} is None: no cycle, return None. ${c("slow")} is at the middle node, which helps to split a list in half.`,
        { q: { e: "The runner has reached the end. What is special about the post where the walker is now?", c: "fast has reached the end. What is special about the node where slow is now?" }, opts: [{ e: "Nothing, it's chance", c: "Nothing, it's chance" }, { e: "A loop begins there", c: "A cycle starts there" }, { e: "It's the middle of the path", c: "It's the middle node" }], a: 2, why: { e: "The runner went twice as far, all the time.", c: "slow took half as many steps as fast." } });
      return null;
    },
    draw(s, { inp: { n, to }, code }) {
      const P = lay(n, to), C = to < 0 ? 0 : n - to, who = (k, i, side) => { const [x, y, a, b] = P[i], d = i === s.found ? 33 : 27; return { k, x: Math.max(11, Math.min(349, x + a * d - b * side)), y: y + b * d + a * side, r: 10, v: code ? (k === "W" ? "s" : "f") : k, cls: k === "W" ? "seen" : "on" }; };
      const both = s.slow === s.fast && (s.meet !== null || s.found !== null), nodes = Array.from({ length: n }, (_, i) => ({ k: "p" + i, x: P[i][0], y: P[i][1], r: 15, v: L(i), tap: "p" + i, lbl: i === to ? `${L(i)}: the last post leads here, press to let the path end` : `Let the last post lead to ${L(i)}`, cls: i === s.found || (s.phase === 3 && i === s.slow) ? "ok" : i === s.meet && s.found === null ? "wait" : "" }));
      if (!C) nodes.push({ k: "end", x: P[n][0], y: P[n][1], v: code ? "None" : "end", box: true, bw: code ? 38 : 34, lbl: "The end", cls: "dim" });
      return [
        { t: "graph", h: P.h, mw: 480, can: code ? "Press a node to move the cycle" : "Press a post to change the loop", cap: code ? "s = slow, f = fast" : undefined, alt: "The path, post by post", nodes: [...nodes, who("W", s.slow, 11), who("R", s.fast, -11)],
          edges: Array.from({ length: n }, (_, i) => { const b = i < n - 1 ? "p" + (i + 1) : C ? "p" + to : "end"; return { k: i === n - 1 ? "last" : "e" + i, a: "p" + i, b, dir: true, bend: C === 2 && i >= to ? 16 : undefined, cls: i === n - 1 ? "wait" : "" }; }) },
        // who is who, and how far each one has gone
        !code && { t: "cells", k: "who", items: [{ k: "W", pic: "walker", v: "W, the walker", sub: s.phase === 2 ? `${posts(s.w2)} from A` : posts(s.w), cls: "seen" }, { k: "R", pic: "runner", v: "R, the runner", sub: s.phase === 2 ? `${posts(s.w2)} from ${L(s.meet)}` : posts(Math.min(2 * s.w, C ? 2 * s.w : n)), cls: "on" }] },
        { t: "vars", k: "v", more: true, items: s.phase === 2 ? [...(code ? [["slow", L(s.slow)], ["fast", L(s.fast)]] : [["Loop begins at", s.found !== null ? L(s.found) : "?", s.found !== null ? "ok" : ""]]), ...(code && s.found !== null ? [["return", L(s.found), "ok"]] : [])]
          : [...(code ? [["slow", L(s.slow)], ["fast", s.fast >= n ? "None" : L(s.fast)]] : []), [code ? "gap in the cycle" : "Behind by", s.gap === null ? "-" : both ? 0 : s.gap, both ? "ok" : s.gap === null ? "" : "on"]] },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.to = i === inp.to ? -1 : i; return { inp }; },
    goals: [
      { n: { e: "Let the path end, and find out which post is in its middle", c: "Remove the cycle and find the middle node" }, ok: x => x.end && x.inp.to < 0, by: { inp: { n: 9, to: -1 } },
        hint: { e: "Where does the last post lead now? Press that post.", c: "Which node does the last next point to? Press it." }, how: { e: "The last post leads nowhere now. When the runner gets to the end, the walker has gone half as far. So they stand on E, the middle one of 9 posts.", c: "The last next is None now. When fast gets there, slow has taken half as many steps, so it's at E, the middle one of 9 nodes." } },
      { n: { e: "Make them meet exactly where the loop begins, but not at A", c: "Make the meeting point the cycle's start, with a tail of 1 or more" }, ok: x => x.end && x.inp.to > 0 && x.s.meet === x.inp.to, by: { inp: { n: 8, to: 4 } },
        hint: { e: "Compare two lengths: the way from A to the loop, and once round the loop.", c: "Compare the length of the tail with the length of the cycle." }, how: { e: "It takes 8 posts with a loop from E: 4 posts to get there, 4 to go round. After 4 rounds the walker gets to E, and the runner gets there after one lap.", c: "8 nodes, and the cycle starts at E: a tail of 4 and a cycle of 4. After 4 rounds slow enters at E, and fast is there too after one lap." } },
      { n: { e: "Make the walker go 10 posts or more before the runner catches them", c: "Make the first meeting take 10 rounds or more" }, ok: x => x.end && x.s.meet !== null && x.s.w >= 10, by: { inp: { n: 12, to: 2 } },
        hint: { e: "They meet when the runner is a whole lap ahead. So how long must the loop be?", c: "The first meeting comes when fast is a whole cycle ahead of slow." }, how: { e: "It takes 12 posts with a loop from C, so the loop has 10 posts. After 10 rounds the runner has gone 10 posts more, which is one whole lap.", c: "12 nodes, and the cycle starts at C, so it has 10 nodes. fast gains 1 per round, so it's a whole cycle ahead after 10 rounds." } },
    ],
    think: ["\"Does it repeat?\", \"where is the middle?\" with <b>no extra memory</b>: use two speeds.", "It needs one thing: each item leads to exactly <b>one</b> next item. That can be a list, a rule for numbers, or <code>nums[i]</code> used as the next index.", "First the meeting (is there a loop?), then the second part from the head (where does it start?).", "Before you take two steps, check that both steps exist."],
    life: ["On a running track, the faster runner laps the slower one. On a straight road they never meet again.", "Finding out if a chain of links or redirects sends you round in circles.", "Take a number, add up the squares of its digits, and repeat: \"happy numbers\" end at 1, all others go round in a loop."],
    map: [["A post on the path", "A node"], ["The way to the next post", "<code>node.next</code>"], ["The walker, 1 post per round", "<code>slow = slow.next</code>"], ["The runner, 2 posts per round", "<code>fast = fast.next.next</code>"], ["The path ends", "<code>fast</code> or <code>fast.next</code> is <code>None</code>"], ["The walker goes back to A", "<code>slow = head</code>"]],
    limit: "You see the whole path from above, but the two people don't, and neither does the program: it only knows the next node. Real runners also don't keep exactly twice the speed.",
    pre: `class Node:
    def __init__(self, v): self.v, self.next = v, None
def solve(n, to):
    P = [Node(chr(65 + i)) for i in range(n)]
    for a, b in zip(P, P[1:]): a.next = b
    if to >= 0: P[-1].next = P[to]
    r = cycle_start(P[0])
    return r.v if r else None`,
    py: ({ n, to }) => `solve(${n}, ${to})`,
  });
})();
// ==== dsa.quickselect ====
// Quickselect: the 3rd cheapest hotel without sorting. The learner is the one who picks the pivot, round after round.
(() => {
  const c = x => `<code>${x}</code>`, ord = n => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"), are = (n, w) => n === 0 ? `none is ${w}` : n === 1 ? `1 is ${w}` : `${n} are ${w}`, cheap = n => n === 1 ? "cheapest" : ord(n) + " cheapest";
  // how many comparisons merge sort really needs for this list
  const sortLooks = a => { let n = 0; const rec = L => { if (L.length < 2) return L; const m = L.length >> 1, A = rec(L.slice(0, m)), B = rec(L.slice(m)), out = []; while (A.length && B.length) { n++; out.push((A[0] <= B[0] ? A : B).shift()); } return out.concat(A, B); }; rec(a.slice()); return n; };
  const split = (a, live, p) => [live.filter(i => a[i] < p), live.filter(i => a[i] === p), live.filter(i => a[i] > p)];
  // row: all hotels in their places; live: those still in play; k: which one to look for among them, from 0
  const fresh = (a, k) => ({ row: a.map((_, i) => i), live: a.map((_, i) => i), lo: 0, k: k - 1, p: null, parts: null, looks: 0, rounds: 0, won: null });

  function round(a, s, at, add, quiz, next) {
    const goOn = next ? " Now press the next one." : "";
    const p = a[at], [L, S, M] = split(a, s.live, p), n = s.live.length, k = s.k; s.p = at; s.rounds++;
    add([2, 3], s, `${quiz === "first" ? `Take any hotel, say $${p}.` : quiz && n > 1 ? `Take another hotel that is still in play, $${p}, and compare all ${n} with it.` : `$${p} is the hotel to compare with.`} ${quiz === true && n > 1 ? "" : n === 1 ? "It's the only one left." : `Look at each of the ${n} hotels still in play: is it cheaper or more expensive?`}`.trim(), `${c("p")} = ${p} is the pivot. The ${n} ${n === 1 ? "price" : "prices"} still in ${c("a")} will be compared with it.`);
    const old = s.lo; s.row.splice(old, n, ...L, ...S, ...M); s.parts = [L, S, M]; s.looks += n;
    const alone = n === S.length;
    add([4, 5, 6], s, alone ? n === 1 ? "There is nothing left to compare it with, so this must be the one." : `All of them cost $${p}. No matter which one you take, the price is right.` : `${are(L.length, "cheaper").replace("none", "None")}, ${are(M.length, "more expensive")}. ${S.length === 1 ? `So $${p} is the ${cheap(s.lo + L.length + 1)} of all, and it has its right place for good.` : `So the hotels for $${p} have their right places for good.`} Nobody sorted the two groups.`, alone ? `${c("less")} and ${c("more")} are empty, ${c("same")} has ${n}. So the answer can only be ${p}.` : `${c("less")} has ${L.length}, ${c("same")} has ${S.length}, ${c("more")} has ${M.length}. Neither side is sorted, and yet the pivot is at its final position.`);
    const e = k + 1, skip = L.length + S.length; let ask = null;
    if (k < L.length) {
      if (quiz) ask = { q: { e: `You look for the ${cheap(e)} of these ${n}. ${are(L.length, "cheaper")} than $${p}. Which hotels can you forget?`, c: `${c("k")} is ${k} and ${c("len(less)")} is ${L.length}. Which part can still hold the answer?` }, opts: [{ e: `Only $${p}`, c: "less and more" }, { e: "The cheaper ones", c: "more" }, { e: `$${p} and the more expensive ones`, c: "less" }], a: 2, why: { e: L.length === 1 ? `Only one hotel is cheaper than $${p}, so it must be the cheapest.` : `The ${L.length} cheapest are all on the cheap side, so the ${cheap(e)} is there too.`, c: L.length === 1 ? `Position 0 belongs to ${c("less")}, and that is ${c("k")}.` : `Positions 0 to ${L.length - 1} belong to ${c("less")}, and ${k} is one of them.` } };
      s.live = L; s.p = null; s.parts = null;
      add([7, 8], s, `${L.length === 1 ? "The only cheaper hotel must be the one." : `The ${cheap(e)} must be among the ${L.length} cheaper ones.`} ${n - L.length} ${n - L.length === 1 ? "hotel drops" : "hotels drop"} out, and nobody ever compares ${n - L.length === 1 ? "it" : "them"} again.${goOn}`, `${k} &lt; ${L.length}, so the answer is in ${c("less")}. ${c("k")} stays ${k}, and ${n - L.length} ${n - L.length === 1 ? "price is" : "prices are"} thrown away unsorted.${next ? " Press the next pivot." : ""}`, ask);
    } else if (k < skip) {
      s.live = []; s.p = null; s.parts = null; s.won = at; const so = sortLooks(a), all = s.lo + e, plain = a.length < 5 || s.rounds === 1;
      add([7, 9, 10], s, `$${p} is the ${cheap(all)} of all ${a.length}. That took ${s.looks} looks, and sorting them all takes ${so}. ${s.looks < so ? "Forgetting one side each time saved the rest." : s.looks === so && !plain ? "That's no better than sorting, because some picks dropped only a few hotels." : plain ? "For a list like this, sorting is just as quick." : "Sorting was quicker this time, because the picks dropped only a few hotels."}`, `${c("k")} = ${k} falls on the pivot, so return ${p}. ${s.looks} looks against ${so} comparisons in a merge sort. ${s.looks < so ? "" : plain ? "For a list like this, sorting is just as quick." : "A pivot near the edge removes too little."}`);
    } else {
      const nk = k - skip;
      if (quiz) { const o = [...new Set([nk + 1, e, nk || e + 1, e + 1])].slice(0, 3).sort((x, y) => x - y); ask = { q: { e: `You look for the ${cheap(e)}. ${skip === 1 ? `$${p} drops` : `${skip} cheaper hotels drop`} out. Which one do you look for among the rest?`, c: `${skip} ${skip === 1 ? "price leaves" : "prices leave"} on the left. ${c("k")} was ${k}. What is it in ${c("more")}?` }, opts: o.map(v => ({ e: "The " + cheap(v), c: String(v - 1) })), a: o.indexOf(nk + 1), why: { e: `${skip === 1 ? "One cheaper hotel is" : skip + " cheaper hotels are"} gone, so you have to count ${skip} fewer.`, c: `${skip} smaller ${skip === 1 ? "item is" : "items are"} no longer in the list, so positions shift: ${k} - ${skip} = ${nk}.` } }; }
      s.live = M; s.lo = old + skip; s.k = nk; s.p = null; s.parts = null;
      add([7, 9, 12, 13], s, `It's on the more expensive side. ${skip === 1 ? "Only one hotel drops" : skip + " hotels drop"} out${M.length > 4 && skip === 1 ? ": a poor choice, almost everything is still in play" : ""}. ${M.length === 1 ? "The last one left must be it." : `You now look for the ${cheap(nk + 1)} of ${M.length}.`}${goOn}`, `${c("k")} is past ${c("less")} and ${c("same")}, so go on in ${c("more")}. ${skip} smaller ${skip === 1 ? "price is" : "prices are"} gone, so ${c("k")} becomes ${k} - ${skip} = ${nk}.${next ? " Press the next pivot." : ""}`, ask);
    }
  }
  const mid = s => s.live[s.live.length >> 1];
  const start = (a, k, add, again) => { const s = fresh(a, k); add(null, s, `${again ? `All ${a.length} hotels are back. Press the hotel you want to compare the others with.` : `Sorting all ${a.length} hotels would show the ${cheap(k)}, but there is a shorter way. Compare them with one hotel, and keep only the side where the ${cheap(k)} must be.`}`, `Find the item that would be at position ${c("k")} = ${k - 1} if ${c("a")} were sorted. ${again ? "Press a price: you are <code>random.choice</code> now." : "Sorting would answer that, and a lot that nobody asked. Instead, split the list at one price, the pivot, and go on with one part only."}`); return s; };
  // plays the learner's presses again and gives the picks of every search, for the check in Python
  const quiet = () => {}, searches = ({ a, k }, acts) => {
    const all = []; let s, now; const go = at => { now.push([s.live.indexOf(at), s.live.length]); round(a, s, at, quiet); }, begin = () => { s = fresh(a, k); all.push(now = []); };
    begin(); go(0); while (s.won === null) go(mid(s));
    for (const x of acts) { if (x === "again") begin(); else if (x === "all") while (s.won === null) go(mid(s)); else if (x[0] === "n") { if (s.rounds) begin(); go(+x.slice(1)); } else go(x === "mid" ? mid(s) : +x.slice(1)); }
    return all;
  };
  const LIST = [95, 120, 52, 88, 143, 64, 71, 79, 105], BAD = ["again", "c4", "c1", "c8", "c0", "c3", "c7", "c2", "c5", "c6"];

  PLAY({
    id: "dsa.quickselect",
    name: ({ k }) => ({ e: `Which hotel is the ${cheap(k)}?`, c: "Quickselect: the k-th smallest without sorting" }),
    aim: { e: "Find one place in the order, such as the 3rd cheapest, without sorting them all.", c: "Find the k-th smallest item without sorting the whole list." },
    link: { e: "The hotel you compare with is the pivot. It splits the others into cheaper and more expensive ones. You go on with one side and forget the other: that's quickselect.", c: "Quicksort sorts both sides of the pivot. Quickselect goes on with the one side that holds position k, so on average it takes O(n) and not O(n log n)." },
    story: { e: "A booking site shows prices in no order. You only need one of these hotels, so sorting them all is too much work.", c: "Like quicksort, but going on with <b>one side only</b>. After a split, the pivot stands at its final position." },
    task: ({ k }) => ({ e: `Find the ${cheap(k)} hotel with as few looks at a price as you can.`, c: `Find position ${k - 1} with as few looks as you can.` }),
    press: { e: "Press a hotel to compare the others with it, or a number below to look for that place.", c: "Press a price to make it the pivot, or an index below to set <code>k</code>." },
    watch: { e: "How many hotels turn pale after each pick, and which picks make many of them drop out.", c: "How much of <code>a</code> is thrown away after each pivot, and which pivots throw away the most." },
    got: { e: "You only go on with the side where your hotel must be. The rest drops out, and nobody ever sorts it. A pick near the middle price drops about half of them, a pick at the edge may drop only itself.", c: "After a split, only one part can hold position <code>k</code>, so the rest is never sorted. With good pivots the work is n + n/2 + n/4 + …, about 2n: O(n). With bad ones it's O(n²)." },
    quiz: { q: { e: "200 people ran a race, and you look for the one in place 30. You pick one runner and ask around: 80 people were faster. Who can you forget?", c: "<code>a</code> has 200 items, all different, and <code>k</code> is 29. After the split, <code>less</code> has 80 items. How does the search go on?" },
      opts: [{ e: "The 80 who were faster", c: "a = more, and k becomes 29 - 81" }, { e: "This runner and the 119 slower ones", c: "a = less, and k stays 29" }, { e: "Nobody, until all 200 are sorted", c: "a.sort(), and then a[29]" }], a: 1,
      why: { e: "The 80 faster ones have places 1 to 80, so place 30 is one of them. You go on with these 80 only, and nobody has to put the others in order.", c: "Positions 0 to 79 belong to <code>less</code>, and 29 is one of them. Nothing smaller was thrown away, so <code>k</code> stays the same." } },
    start: { a: LIST, k: 3 },
    inputs: [
      { k: "k", n: { e: "I look for the", c: "k (from 0)" }, t: "range", min: 1, max: 9, fmt: (v, code) => code ? String(v - 1) : cheap(v) },
      { k: "a", n: { e: "Prices for a night", c: "a" }, t: "list", max: 50 },
    ],
    fix(n) { n.k = Math.max(1, Math.min(n.k, n.a.length || 1)); return n; },
    check: ({ a }) => a.length < 3 || a.length > 9 ? "Give 3 to 9 prices, so that they fit in one row." : a.some(x => !Number.isInteger(x) || x < 1 || x > 999) ? "Use whole prices from 1 to 999, with commas between them." : "",
    turn: { inp: { a: [60, 130, 72, 45, 80, 105, 50, 90, 150], k: 5 }, e: "Other prices, and now you want the 5th cheapest. Which hotels drop out after each comparison?", c: "Another list, and k is 4. Which part is thrown away after each split, and what happens to k?" },
    tries: [
      { n: { e: "The one in the middle", c: "The median" }, inp: { a: LIST, k: 5 } },
      { n: { e: "Already in order", c: "Sorted input" }, inp: { a: [40, 55, 60, 72, 80, 91, 99, 110, 130], k: 8 } },
      { n: { e: "Many equal prices", c: "Duplicates" }, inp: { a: [80, 60, 80, 95, 80, 60, 80], k: 4 } },
    ],
    random(r) { const n = 5 + Math.floor(r() * 5), a = Array.from({ length: n }, () => 40 + Math.floor(r() * 110)); return { a, k: 1 + Math.floor(r() * n) }; },
    hint: { e: "Press any hotel to compare the others with it. Press a number under the row to look for that place instead.", c: "Press a price to make it the pivot. Press an index under the row to set k." },
    code: R`def kth_smallest(a, k):  # k from 0
    while True:
        p = random.choice(a)
        less = [x for x in a if x < p]
        same = [x for x in a if x == p]
        more = [x for x in a if x > p]
        if k < len(less):
            a = less
        elif k < len(less) + len(same):
            return p
        else:
            k -= len(less) + len(same)
            a = more`,
    run({ a, k }, add) {
      const s = start(a, k, add); round(a, s, 0, add, "first");
      while (s.won === null) round(a, s, mid(s), add, true);
      return a.slice().sort((x, y) => x - y)[k - 1];
    },
    acts: s => s.won !== null ? [{ k: "again", n: "Search again", ic: "repeat" }] : [{ k: "mid", n: { e: "Take the middle one", c: "Middle one" }, ic: "target" }, { k: "all", n: "Finish for me", ic: "play" }],
    act(s, key, add, { a, k }) {
      if (key === "again") { start(a, k, add, true); return; }
      if (key[0] === "n") { round(a, fresh(a, k), +key.slice(1), add, false, true); return; }   // a new search with this hotel first
      if (s.won !== null) return;
      if (key === "all") { while (s.won === null) round(a, s, mid(s), add); return; }
      const at = key === "mid" ? mid(s) : +key.slice(1); if (s.live.includes(at)) round(a, s, at, add, false, true);
    },
    tap(k, s, inp) { if (k[0] === "k") { inp.k = +k.slice(1); return { inp }; } return { act: k[0] === "n" || s.live.includes(+k.slice(1)) ? k : "n" + k.slice(1) }; },
    draw(s, { inp: { a, k }, code }) {
      const n = a.length, up = code ? 26 : 23, mid0 = code ? 59 : 69, low = code ? 92 : 115, X = i => 180 - n * 20 + 20 + i * 40, part = i => s.parts ? s.parts.findIndex(q => q.includes(i)) : -1, need = sortLooks(a);
      return [
        { t: "graph", h: code ? 160 : 196, mw: 540, can: code ? "Press a price or an index" : "Press a hotel, or another place", cap: code ? (s.parts ? "less is lower, more is higher, thrown away is pale" : `indexes below, k = ${k - 1} is dashed`) : s.parts ? "Cheaper ones: down. More expensive: up." : `Places below: 1 is the cheapest, you want ${k}`, alt: "The prices in a row, with places below", nodes: [
          ...s.row.map((id, i) => { const q = part(id), live = s.live.includes(id); return { k: "h" + id, x: X(i), y: id === s.p && !s.parts ? up : q === 0 ? low : q === 2 ? up : mid0, v: code ? a[id] : "$" + a[id], ...(code ? { box: true, bw: 36 } : { pic: "office", pw: 34 }), tap: s.won !== null ? "n" + id : live ? (s.rounds ? "c" : "n") + id : undefined, lbl: `${a[id]}: compare the others with this one`, cls: id === s.won ? "ok" : id === s.p ? "on" : q === 1 ? "on" : !live ? "dim" : q >= 0 ? "seen" : "" }; }),
          ...a.map((_, i) => ({ k: "s" + i, x: X(i), y: code ? 142 : 178, r: 15, v: code ? i : i + 1, tap: "k" + (i + 1), lbl: code ? `Set k to ${i}` : `Look for the ${cheap(i + 1)}`, cls: i === k - 1 ? "wait" : "" })),
        ], edges: [] },
        { t: "vars", k: "now", half: true, more: true, cap: code ? "Now" : "What you are doing", items: code ? [["k", s.k], ["len(a)", s.live.length], ["p", s.p === null ? "-" : a[s.p], s.p === null ? "" : "on"]] : s.won !== null ? [["Found", "$" + a[s.won], "ok"]] : [["Look for", cheap(s.k + 1)], ["Still in play", s.live.length]] },
        { t: "bars", k: "looks", half: true, cap: code ? "Items looked at, and what a sort needs" : "Looks at a price: yours, and what sorting needs", max: Math.max(n * (n + 1) / 2, need), items: [{ k: "me", n: "So far", v: s.looks, cls: s.looks > need ? "bad" : "on" }, { k: "so", n: code ? "merge sort" : "Sorting", v: need }] },
      ];
    },
    goals: [
      { n: { e: "Search again, and find the 3rd cheapest of 9 hotels with 14 looks or fewer", c: "Search again, and find position 2 of 9 with 14 looks or fewer" }, ok: x => x.s.won !== null && x.s.looks <= 14 && x.inp.a.length === 9 && x.inp.k === 3, by: { acts: ["again", "c3", "c6"] },
        hint: { e: "Start with a hotel that has about as many cheaper ones as more expensive ones.", c: "Start with a pivot near the middle of the prices." }, how: { e: "It takes $88 first, which has 4 cheaper hotels and 4 more expensive ones. So 5 of 9 drop out at once. Then $71 is the 3rd cheapest: 9 + 4 = 13 looks.", c: "The pivot 88 leaves 4 of 9 items, and then 71 is at position 2. That's 9 + 4 = 13 looks." } },
      { n: { e: "Be as unlucky as you can: 40 looks or more", c: "Force the O(n²) case: 40 looks or more" }, ok: x => x.s.won !== null && x.s.looks >= 40, by: { acts: BAD },
        hint: { e: "Which hotel has nobody on one side? If you take it, only that one drops out.", c: "Which pivot leaves everything else on one side?" }, how: { e: "It always takes the most expensive or the cheapest hotel. So only one drops out each time: 9 + 8 + 7 and so on makes 45 looks.", c: "It always takes the largest or the smallest item as the pivot, so only one is removed per round: 9 + 8 + … + 1 = 45 looks." } },
      { n: { e: "Choose place 5 and find the middle hotel of 9 in two rounds or fewer", c: "Set k to 4 and find the median of 9 in two rounds or fewer" }, ok: x => x.s.won !== null && x.inp.a.length === 9 && x.inp.k === 5 && x.s.rounds <= 2, by: { inp: { a: LIST, k: 5 }, acts: ["again", "c3"] },
        hint: { e: "The middle hotel has 4 cheaper ones and 4 more expensive ones.", c: "The median has 4 smaller and 4 larger items." }, how: { e: "It takes $88. 4 hotels are cheaper, so $88 is the 5th cheapest, and that's the one you look for. One round was enough.", c: "The pivot 88 has 4 smaller items, so it's at position 4, and that's k. One round was enough." } },
    ],
    think: ["Do you need <b>one place</b> in the order, or the whole order? Don't pay for more than was asked.", "A good pivot halves the list: n + n/2 + n/4 + … is about <b>2n</b>. A bad one removes one item each time, and that ends at n².", "\"k-th largest\" is the same search: turn it into position <code>n - k</code>, counted from 0.", "If the data keeps coming in, or k is small, a heap with k items is simpler."],
    life: ["The middle price or the middle salary of a long list: only one place in the order matters.", "Looking for the tenth tallest in a crowd: pick one person, and send away everyone on the wrong side.", "NumPy's <code>partition</code> puts the k-th item in its place without sorting the rest."],
    map: [["The hotel you compare with", "The pivot <code>p</code>"], ["The cheaper and the more expensive ones", "<code>less</code> and <code>more</code>"], ["\"The third cheapest\"", "<code>k = 2</code>, because Python counts from 0"], ["Counting fewer after cheap hotels drop out", "<code>k -= len(less) + len(same)</code>"], ["Forgetting one side", "<code>a = less</code> or <code>a = more</code>"]],
    limit: "One look here means one price that you compare with the pivot; the code goes over the list three times, which doesn't change O(n). With 9 prices, sorting is just as good. The difference grows with the list.",
    pre: `class random:
    todo, sizes = [], []
    @staticmethod
    def choice(a):
        random.sizes.append(len(a))
        return a[random.todo.pop(0) if random.todo else len(a) // 2]
def play(a, k, searches):
    out = []
    for s in searches:
        random.todo, random.sizes = list(s), []
        out.append([kth_smallest(a, k), random.sizes[:len(s)]])
    return out`,
    py: (inp, acts) => `play(${JSON.stringify(inp.a)}, ${inp.k - 1}, ${JSON.stringify(searches(inp, acts).map(s => s.map(x => x[0])))})`,
    out: R => searches(R.inp, R.acts).map(s => [R.result, s.map(x => x[1])]),
  });
})();
// ==== dsa.shortest ====
// More shortest paths: rides that can pay you. Bellman-Ford reads the whole list of rides again and again; Floyd-Warshall allows one more stop-over at a time.
(() => {
  const POS = { Ash: [44, 116], Bay: [130, 34], Cove: [130, 198], Dale: [272, 34], Elm: [314, 142] }, T = Object.keys(POS), INF = Infinity;
  // every ride: from, to, normal price. A bonus takes 6 off, so all of them can go below zero
  const RIDE = { AB: ["Ash", "Bay", 5], AC: ["Ash", "Cove", 7], CB: ["Cove", "Bay", 3], CE: ["Cove", "Elm", 8], DC: ["Dale", "Cove", 2], BD: ["Bay", "Dale", 4], DE: ["Dale", "Elm", 3] };
  const LUCKY = Object.keys(RIDE), POOR = LUCKY.slice().reverse(), LIST = ["AC", "AB", "BD", "DE", "CE", "DC", "CB"], LOOP = ["CB", "BD", "DC"], BONUS = 6;
  const cost = (inp, k) => RIDE[k][2] - (inp.bonus.includes(k) ? BONUS : 0), lap = inp => LOOP.reduce((a, k) => a + cost(inp, k), 0);
  const $ = v => v === INF ? "?" : v < 0 ? "-$" + -v : "$" + v, n = v => v === INF ? "inf" : String(v), C = t => `<code>${t}</code>`;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], num = (v, w) => `${v} ${w}${v === 1 ? "" : "s"}`;
  const money = list => [...new Set(list)].sort((a, b) => b - a).map(v => ({ e: v === INF ? "Still no price" : $(v), c: n(v) }));

  function one(inp, add) {
    const { from, list } = inp, dist = Object.fromEntries(T.map(t => [t, INF])), before = {}, asked = {}; dist[from] = 0;
    const st = { dist, round: 0, legs: [], fresh: null, neg: false, done: false, rounds: 0, end: false }, s = o => Object.assign(st, { legs: [], fresh: null }, o);
    const once = (k, q) => asked[k] ? null : (asked[k] = 1, q);
    add([2, 3], s({}), `You are in ${from}, so getting there costs $0. For the other towns you have no price yet. Read the list of rides again and again, and ask at each one: does it bring you to a town for less?`, `${C(`dist[${from}] = 0`)}, every other entry is infinite. No path has been found yet.`);
    let changed = true, r = 0;
    while (r < 4 && changed) {
      r++; changed = false; st.round = r; let idle = [], head = [4, 5], say = `Round ${r}. `;
      const flush = last => {
        if (!idle.length) return;
        const blind = idle.every(k => dist[RIDE[k][0]] === INF), one1 = idle.length === 1, stop = last && !changed;
        const ask = stop ? once("stop", { q: { e: "Can you be sure now that no price will fall any more?", c: "How does the program find out that it can stop early?" }, opts: [{ e: "Yes, every town that can be reached has a price", c: "Every node has a finite dist" }, { e: "Only after a full round in which nothing changes", c: "A full round leaves changed at False" }], a: 1, why: { e: "Having a price isn't enough, it could still fall. If a whole round changes nothing, the next one would read the same numbers and change nothing either.", c: "A finite dist can still get smaller. But a round without a change means every later round would do exactly the same." } }) : null;
        add([...head, 6, 7, ...(stop ? [10, 11] : [])], s({ legs: idle.slice() }),
          stop ? `${say}The whole list, and not one price falls. Another round would read the same numbers, so you can stop here.` : blind ? `${say}${one1 ? "This ride starts" : `These ${idle.length} rides start`} in ${one1 ? "a town" : "towns"} you can't reach so far, so ${one1 ? "it doesn't" : "they don't"} help.${r < 4 ? " That can change in a later round." : ""}` : `${say}${one1 ? "This ride doesn't" : `These ${idle.length} rides don't`} make any price better, so nothing changes.`,
          stop ? `${say}${C("changed")} is still False after all ${idle.length} edges, so ${C("break")}: later rounds would change nothing.` : blind ? `${say}${C("dist[u]")} is infinite for ${one1 ? "this edge" : "these edges"}, and infinity plus ${C("w")} isn't smaller than anything.` : `${say}${C("dist[u] + w")} isn't smaller than ${C("dist[v]")} for ${one1 ? "this edge" : `these ${idle.length} edges`}.`, ask);
        idle = []; head = []; say = "";
      };
      for (const k of list) {
        const [u, v] = RIDE[k], w = cost(inp, k), pays = w < 0 ? `pays you ${$(-w)}` : `costs ${$(w)}`, now = dist[u] + w, old = dist[v]; if (!(now < old)) { idle.push(k); continue; }
        flush(false); const again = old !== INF && before[v] === u, sum = C(`${n(dist[u])} ${w < 0 ? "-" : "+"} ${Math.abs(w)} &lt; ${n(old)}`);
        const ask = again ? once("again", { q: { e: `${u} got cheaper after ${v} was worked out from it. What happens to the ${$(old)} at ${v}?`, c: `dist[${u}] has fallen since dist[${v}] = ${n(old)} was set from it. What now?` }, opts: [{ e: `It stays, ${v} is finished`, c: `Nothing, ${v} is already done` }, { e: `This round brings it down to ${$(now)}`, c: `This round lowers it to ${n(now)}` }], a: 1, why: { e: "No town is ever finished here. That is why the list is read again and again: good news needs time to travel on.", c: "Unlike in Dijkstra, no node is ever closed. Every round lets an improvement travel at least one edge further." } })
          : old !== INF && w < 0 && dist[u] > old ? once("pay", (o => ({ q: { e: `${v} costs ${$(old)} so far. ${u} costs ${$(dist[u])}, and the ride from there pays you ${$(-w)}. Which price does ${v} get?`, c: `dist[${v}] is ${n(old)}, dist[${u}] is ${n(dist[u])} and the edge weighs ${w}. What is dist[${v}] afterwards?` }, opts: o, a: o.findIndex(x => x.e === $(now)), why: { e: `The way by ${u} looked worse at first, but its last ride pays. In a world with such rides, the best price so far is never safe.`, c: `${n(dist[u])} - ${-w} = ${now}, which is less than ${n(old)}. Between ${n(old)} and ${n(dist[u])}, Dijkstra would close the node with ${n(old)} first, and a closed node never gets better.` } }))(money([old, now, dist[u]]))) : null;
        dist[v] = now; before[v] = u; changed = true; st.rounds = r;
        add([...head, 6, 7, 8, 9], s({ legs: [k], fresh: v }),
          old === INF ? `${say}${u} costs ${$(dist[u])}, and the ride from there to ${v} ${pays}. So ${v} gets its first price: ${$(now)}.` : again ? `${say}${u} has become cheaper, so this ride helps again: ${u} costs ${$(dist[u])}, and the ride ${pays}. ${v} falls from ${$(old)} to ${$(now)}.` : `${say}${u} costs ${$(dist[u])}, and the ride from there to ${v} ${pays}. That is less than before, so ${v} falls from ${$(old)} to ${$(now)}.`,
          `${say}${sum}, so ${C(`dist[${v}] = ${n(now)}`)}. ${old === INF ? "The first path to it." : again ? `The better ${C(`dist[${u}]`)} moves one edge further.` : "A path with more edges can be the cheaper one."}`, ask);
        head = []; say = "";
      }
      flush(true);
    }
    const neg = list.some(k => dist[RIDE[k][0]] + cost(inp, k) < dist[RIDE[k][1]]), miss = T.filter(t => dist[t] === INF), L = lap(inp);
    const ask = changed ? { q: { e: "Four rounds are done. If you read the list a 5th time, could a price still fall?", c: "All 4 rounds are used. Does one more look at the edges find an improvement?" }, opts: [{ e: "No, the prices are final", c: "No, dist is final" }, { e: "Yes, and it would never stop", c: "Yes, and it would go on for ever" }], a: neg ? 1 : 0, why: neg ? { e: `With 5 towns, a trip without going in circles has 4 rides at most. If more rides still help, you are being paid to go in circles: ${$(L)} per lap.`, c: `A path without a cycle has at most 4 edges here. An improvement in round 5 can only come from a cycle with a total below 0, here ${L}.` } : { e: "With 5 towns, a trip that visits no town twice has 4 rides at most. After 4 rounds, all of those have been counted.", c: "With 5 nodes, a path without a cycle has at most 4 edges, and round i gets all paths with up to i edges right." } } : null;
    add([12, 13], s({ neg, done: true, end: true, legs: neg ? LOOP : [], round: r }),
      neg ? `There is no cheapest price. Every lap from Cove to Bay to Dale and back earns ${$(-L)}, so you could ride for ever and get richer.` : `${from === "Elm" ? "No bus leaves from Elm, so no other town gets a price." : `The prices are final. ${changed ? "Four rounds are always enough for five towns." : st.rounds > 1 ? "Prices that were written down fell later, so only a whole round without a change tells you that you are done." : "Round 1 already found them all, and a whole round without a change shows it."}`}${miss.length && from !== "Elm" ? ` No bus goes to ${and(miss)} from here.` : ""}`,
      neg ? `${C("neg")} is True: a <b>negative cycle</b> of ${L}. A path can take one more lap and get shorter, so there is no shortest path to ${inp.from === "Ash" ? "Bay, Cove, Dale or Elm" : "any node it reaches"}.` : `${C("neg")} is False, so ${C("dist")} is right. At most V - 1 rounds over E edges: O(V · E).${miss.length ? ` Not reachable: ${and(miss)}.` : ""}`, ask);
    return [Object.fromEntries(T.map(t => [t, dist[t] === INF ? null : dist[t]])), neg];
  }

  function all(inp, add) {
    const d = Object.fromEntries(T.map(i => [i, Object.fromEntries(T.map(j => [j, i === j ? 0 : INF]))])), st = { d, k: null, fresh: [], legs: [], neg: false, end: false }, s = o => Object.assign(st, { fresh: [], legs: [] }, o); let asked = 0;
    add([2, 3, 4], s({}), "Now you want the best price from every town (the rows) to every town (the columns). Staying where you are costs nothing.", `${C("d[i][j]")} is the best cost from ${C("i")} to ${C("j")} so far. It starts with 0 on the diagonal and infinity everywhere else.`);
    for (const k of inp.list) d[RIDE[k][0]][RIDE[k][1]] = cost(inp, k);
    add([5, 6], s({ legs: inp.list.slice(), fresh: inp.list.map(k => RIDE[k][0] + RIDE[k][1]) }), "First only the direct rides count. Changing buses isn't allowed yet.", "Every edge goes in as it is. These are the paths without any node in between.");
    for (const k of T) {
      const into = T.filter(i => i !== k && d[i][k] < INF), out = T.filter(j => j !== k && d[k][j] < INF);
      if (!into.length || !out.length) { add([7, 8, 9, 10], s({ k }), `${k} as a place to change buses: ${!into.length ? "no bus arrives there" : "no bus leaves from there"}, so it helps nobody.`, `${C(`k = ${k}`)}: ${!into.length ? `the column ${k} is infinite` : `the row ${k} is infinite`} apart from its own 0, so no sum gets smaller.`); continue; }
      const hits = []; for (const i of T) for (const j of T) { const a = d[i][k], b = d[k][j]; if (a + b < d[i][j]) { hits.push({ i, j, a, b, old: d[i][j], now: a + b }); d[i][j] = a + b; } }
      const cells = hits.map(h => h.i + h.j), back = PLAYER.copy(d); for (const h of hits) d[h.i][h.j] = h.old;   // the table before this k, for the step in which it is announced
      const seen = hits.filter(h => h.i !== h.j && d[h.i][k] === h.a && d[k][h.j] === h.b), x = seen.find(h => h.old < INF) || seen[0] || hits[0];   // an example whose two parts can be read in that table
      add([7, 8, 9], s({ k }), `From now on you may also change buses in ${k}. The column ${k} says what it costs to get there, the row ${k} what it costs to go on.`, `${C(`k = ${k}`)}. For every pair the program compares ${C("d[i][j]")} with column ${k} plus row ${k}.`);
      for (const i of T) d[i] = back[i];
      const o = x && money([x.old, x.now, x.a].filter((v, q, L) => L.indexOf(v) === q)), ask = x && asked < 2 && o.length > 1 && (++asked, { q: { e: `${x.i} to ${x.j}: ${x.old === INF ? "no price yet" : `${$(x.old)} so far`}. With a change in ${k} allowed, what does it become?`, c: `d[${x.i}][${x.j}] is ${n(x.old)}. What is it after k = ${k}?` }, opts: o, a: o.findIndex(q => q.c === n(x.now)), why: { e: `${x.i} to ${k} is ${$(x.a)}, ${k} to ${x.j} is ${$(x.b)}. Both are already in the table, with every change allowed so far built in.`, c: `${n(x.a)} + ${x.b < 0 ? `(${x.b})` : x.b} = ${n(x.now)}. Both parts already use the earlier values of k. That is why k must be the outermost loop.` } });
      add(x ? [10, 11] : [10], s({ k, fresh: cells }), x ? `${num(cells.length, "trip")} ${cells.length === 1 ? "gets" : "get"} better by way of ${k}. ${x.i} to ${x.j}, for example: ${$(x.a)} to get to ${k}, then ${$(x.b)}. That makes ${$(x.now)}.` : `Going by ${k} is never better than what's already in the table.`,
        x ? `${num(cells.length, "entry").replace("entrys", "entries")} improved. For example ${C(`d[${x.i}][${x.j}] = ${n(x.a)} + ${x.b < 0 ? `(${x.b})` : x.b} = ${n(x.now)}`)}.` : `No ${C(`d[i][${k}] + d[${k}][j]`)} is smaller than ${C("d[i][j]")}.`, ask || null);
    }
    const neg = T.some(t => d[t][t] < 0), z = T.filter(t => d[t][t] < 0);
    add([12], s({ k: null, neg, end: true, fresh: z.map(t => t + t), legs: neg ? LOOP : [] }),
      neg ? `${and(z)}: a trip from there back to the same town pays you. So a loop earns money for ever, and the other prices can't be trusted.` : "Every town was allowed as a stop-over once, so the table is done: every price in it is the best one.",
      neg ? `${C("d[i][i] &lt; 0")} for ${and(z)}: that is how Floyd-Warshall shows a <b>negative cycle</b>. The other entries can't be trusted.` : "All pairs at once, with three nested loops: O(V³). Fine for a few hundred nodes, and no start node is needed.");
    return Object.fromEntries(T.map(i => [i, Object.fromEntries(T.map(j => [j, d[i][j] === INF ? null : d[i][j]]))]));
  }

  const START = { mode: "one", from: "Ash", bonus: ["CB"], list: LIST };
  PLAY({
    id: "dsa.shortest",
    name: { e: "What if some bus rides pay you?", c: "Bellman-Ford and Floyd-Warshall" },
    aim: { e: "See why no price is final while a ride can still pay you.", c: "See why Bellman-Ford needs rounds when an edge can weigh less than zero." },
    link: ({ mode }) => (mode === "one"
      ? { e: "Towns are nodes, rides are edges, and some cost less than zero. Reading the whole list until nothing changes is Bellman-Ford. Dijkstra calls a price final too early.", c: "Dijkstra closes the nearest node for good. That's wrong if a later edge is negative. Bellman-Ford never closes a node: it relaxes all edges in rounds until nothing changes." }
      : { e: "Towns are nodes, rides are edges. The table holds the best way between every two towns. Allowing one more town at a time for changing buses is Floyd-Warshall.", c: "Floyd-Warshall finds all pairs at once: for each <code>k</code> it asks if going by <code>k</code> is shorter. Three nested loops, so it's for small graphs." }),
    story: { e: "You want the cheapest trips between five towns. Empty buses give you a $6 bonus. A price of -$3 means you get $3.", c: "Some edges have a negative weight. Dijkstra closes nodes too early here. These two don't." },
    task: ({ mode }) => mode === "one" ? { e: "Find the cheapest price for every town, and find out when no price can fall any more.", c: "Find out which <code>dist</code> entries get smaller in each round, and when the program can stop." } : { e: "Find out which prices in the table fall when you may change buses in one more town.", c: "Find out which entries of <code>d</code> get smaller for each <code>k</code>." },
    press: ({ mode }) => mode === "one" ? { e: "Press a ride: bonus on or off. Press a town to start there, or a card to read that ride first.", c: "Press an edge: 6 less or back. Press a node to start there, or a card to read that edge first." } : { e: "Press a ride to give it a $6 bonus, and again to take it away.", c: "Press an edge to take 6 off its weight, and again to put it back." },
    watch: ({ mode }) => mode === "one" ? { e: "The prices at the towns. Does a price that is written down stay, or can it fall again?", c: "The <code>dist</code> of each node. Does a value that is set stay, or can it get smaller again?" }
      : { e: "The marked row and column. Which prices get cheaper when two of their numbers are added?", c: "Row <code>k</code> and column <code>k</code>. Which entries of <code>d</code> get smaller when two of their values are added?" },
    got: inp => lap(inp) < 0 && (inp.mode === "all" || inp.from !== "Elm") ? { e: `If a whole lap pays you, one more lap is always cheaper, so there is no cheapest price. ${inp.mode === "one" ? "You notice it when prices still fall after the last round. What counts is the whole lap, not one ride that pays." : "You notice it in the table: a trip from a town back to itself costs less than nothing."}`, c: `With a negative cycle, one more lap is always shorter, so no path through it is the shortest. You see it when ${inp.mode === "one" ? "an edge still improves something after V\u00a0\u2212\u00a01 rounds" : "some <code>d[i][i]</code> is below 0"}. What counts is the cycle's total, not one negative edge.` }
      : inp.mode === "one" ? { e: "When a ride can pay you, a price that is written down can still fall. So you read the whole list in rounds, and each round carries a better price at least one ride further. For five towns, four rounds are enough.", c: "No node is ever closed, because a negative edge can still improve it. Each round relaxes all edges and carries an improvement at least one edge further, so V\u00a0\u2212\u00a01 rounds are enough: O(V · E)." }
      : { e: "You allowed one more town at a time for changing buses. For every pair of towns you asked one thing: is it cheaper by way of this town? After the last town, the whole table is right.", c: "For each new <code>k</code>, every pair asks one thing: is <code>d[i][k] + d[k][j]</code> smaller? Both parts already use the earlier values of <code>k</code>, so that loop is the outermost. All pairs in O(V³)." },
    quiz: { q: { e: "Three rides make a loop. Two of them cost $5 and $4, the third pays you $8. Can you earn money by riding in circles?", c: "A cycle has the weights 5, 4 and -8. Does a shortest path through its nodes still exist?" },
      opts: [{ e: "Yes, because one ride pays you $8", c: "No, because it has a negative edge" }, { e: "No, every lap still costs $1", c: "Yes, the cycle's total is 1" }, { e: "Only if you start with the ride that pays", c: "Only if src is outside the cycle" }], a: 1,
      why: { e: "Only the whole lap counts: 5\u00a0+\u00a04\u00a0\u2212\u00a08\u00a0=\u00a01, so each lap still costs you $1. If the third ride paid more than $9, every lap would earn money, and there would be no cheapest price.", c: "Only the total counts: 5\u00a0+\u00a04\u00a0\u2212\u00a08\u00a0=\u00a01, so one more lap never makes a path shorter. A negative cycle needs a total below 0, not just one negative edge." } },
    start: START,
    inputs: [{ k: "mode", n: { e: "Find prices", c: "Algorithm" }, t: "pick", opts: [["one", { e: "From one town", c: "Bellman-Ford" }], ["all", { e: "Between all towns", c: "Floyd-Warshall" }]] }],
    turn: { inp: { mode: "one", from: "Ash", bonus: ["DC", "CE"], list: ["AC", "CE", "AB", "BD", "DC", "CB", "DE"] }, e: "The same towns, but now two other rides pay you, and the list has another order. Which prices fall again?", c: "The same graph with two other negative edges and another order. Which dist entries get smaller twice?" },
    tries: [
      { n: { e: "The list in a lucky order", c: "Edges in a good order" }, inp: Object.assign({}, START, { list: LUCKY }) },
      { n: { e: "The list in an unlucky order", c: "Edges in a bad order" }, inp: Object.assign({}, START, { list: POOR }) },
      { n: { e: "No bonus at all", c: "No negative edges" }, inp: Object.assign({}, START, { bonus: [] }) },
    ],
    random(r) { const list = LUCKY.map(k => [r(), k]).sort((a, b) => a[0] - b[0]).map(x => x[1]); return { mode: r() < .75 ? "one" : "all", from: T[Math.floor(r() * 4)], bonus: LUCKY.filter(() => r() < .3), list }; },
    hint: { e: "Press a price in the picture: that ride gets a $6 bonus or loses it. With one starting town, you can also press a town to start there, or a card under the picture to move that ride to the front of the list.", c: "Press an edge to take 6 off its weight or put it back. In Bellman-Ford, press a node to make it <code>src</code>, or a card to move that edge to the front of <code>edges</code>." },
    code: ({ mode }) => mode === "one" ? R`def bellman_ford(nodes, edges, src):
    dist = {v: INF for v in nodes}
    dist[src] = 0
    for _ in range(len(nodes) - 1):
        changed = False
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                changed = True
        if not changed:
            break    # early exit
    neg = any(dist[u] + w < dist[v] for u, v, w in edges)
    return dist, neg` : R`def floyd_warshall(nodes, edges):
    d = {i: {j: INF for j in nodes} for i in nodes}
    for i in nodes:
        d[i][i] = 0
    for u, v, w in edges:
        d[u][v] = min(d[u][v], w)
    for k in nodes:    # k must be the outermost loop
        for i in nodes:
            for j in nodes:
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    return d`,
    run: (inp, add) => (inp.mode === "one" ? one : all)(inp, add),
    draw(s, { inp, code }) {
      const f = v => code ? n(v) : v === INF && s.end ? "none" : $(v), single = inp.mode === "one", L = lap(inp), town = !code, TOP = ["Bay", "Dale"], at = ([x, y]) => single ? [x, 50 + (y - 34) * (y > 150 ? 1.02 : .98)] : [x, 46 + (y - 34) * .84], loop = [`${code ? "Cycle" : "Loop"} C\u2192B\u2192D`, f(L), L < 0 ? "bad" : ""];
      const graph = { t: "graph", k: "map", h: code ? 226 : single ? 263 : 224, mw: 500, can: code ? single ? "Press an edge, or a node to start there" : "Press an edge to change its weight" : single ? "Press a ride, or a town to start there" : "Press a ride to give it a bonus", alt: "Five towns and the bus rides between them", nodes: T.map(t => ({ k: t, x: town && t === "Ash" ? 32 : POS[t][0], y: town ? at(POS[t])[1] : POS[t][1], ...(town ? { pic: "city", pw: single ? 48 : 40, lab: TOP.includes(t) ? "top" : undefined } : { box: true, bw: single ? 80 : 58 }), v: single ? `${t} ${f(s.dist[t])}` : t, tap: single ? "n" + t : undefined, lbl: `Start in ${t}`, cls: single ? (s.neg && t !== "Ash" ? "bad" : t === s.fresh ? "on" : s.dist[t] < INF ? "seen" : "") : t === s.k ? "on" : "" })),
        edges: LUCKY.map(k => ({ k, a: RIDE[k][0], b: RIDE[k][1], dir: true, v: f(cost(inp, k)), tap: "e" + k, lbl: `${RIDE[k][0]} to ${RIDE[k][1]}, ${f(cost(inp, k))}. Press to ${inp.bonus.includes(k) ? "take the bonus away" : "add a bonus"}`, cls: s.legs.includes(k) ? s.neg ? "bad" : "on" : "" })) };
      if (single) return [graph,
        { t: "vars", k: "v", more: true, items: [[code ? "round" : "Round", `${s.round} of 4`], loop] },
        { t: "cells", k: "list", can: code ? "Press an edge to read it first" : "Press a ride to read it first", cap: code ? "edges, in the order they are read" : "The list of rides, read in this order (A is Ash)", items: inp.list.map(k => ({ k, v: `${k[0]}\u2192${k[1]}`, sub: f(cost(inp, k)), tap: "l" + k, lbl: `${RIDE[k][0]} to ${RIDE[k][1]}: move to the front of the list`, cls: s.legs.includes(k) ? s.neg ? "bad" : "on" : "" })) }];
      return [graph, { t: "vars", k: "v", more: true, items: [[code ? "k" : "Change in", s.k || (s.end ? code ? "done" : "any town" : "not yet")], loop] },
        { t: "grid", k: "d", cap: code ? "d: from the row to the column" : "Best price from the row to the column", rows: T, cols: T, cells: T.map(i => T.map(j => ({ v: f(s.d[i][j]), cls: s.fresh.includes(i + j) ? s.neg ? "bad" : "on" : s.k && (i === s.k || j === s.k) ? "wait" : s.d[i][j] === INF ? "dim" : "" }))) }];
    },
    tap(key, s, inp) {
      const k = key.slice(1);
      if (key[0] === "n") inp.from = k; else if (key[0] === "e") inp.bonus = LUCKY.filter(x => (x === k) !== inp.bonus.includes(x)); else inp.list = [k, ...inp.list.filter(x => x !== k)];
      return { inp };
    },
    goals: [
      { n: { e: "Make a loop that earns you money on every lap", c: "Make a negative cycle that the program reports" }, ok: x => x.end && x.s.neg, by: { inp: Object.assign({}, START, { bonus: ["CB", "BD"] }) },
        hint: { e: "Which rides bring you from Bay back to Bay? Add up what one lap costs.", c: "Find the cycle, and add up its weights." }, how: { e: "It gives bonuses to Cove-Bay and Bay-Dale. One lap is now -3 - 2 + 2 = -3 dollars: you earn $3 each time. So no price is ever final.", c: "It makes CB = -3 and BD = -2. With DC = 2 the cycle weighs -3, so one more lap is always shorter." } },
      { n: { e: "Give three rides a bonus and still get a final price for every town", c: "Three edges with 6 off, all nodes reachable, and neg stays False" }, ok: x => x.end && x.inp.mode === "one" && !x.s.neg && x.inp.bonus.length === 3 && T.every(t => x.s.dist[t] < INF), by: { inp: Object.assign({}, START, { bonus: ["CB", "CE", "DE"] }) },
        hint: { e: "One bonus on the loop from Cove to Bay to Dale is fine. Two are too many.", c: "One negative edge in the cycle is fine, two make it negative." }, how: { e: "Only one of its three bonuses is on the loop, so a lap still costs $3. The other two are on rides to Elm, and no loop goes through there.", c: "Only CB is part of the cycle, so that still weighs 3. CE and DE lead to Elm, which has no way out." } },
      { n: { e: "From Ash, order the list so that round 1 already finds every final price", c: "From Ash, order the edges so that only round 1 changes dist" }, ok: x => x.end && x.inp.mode === "one" && x.inp.from === "Ash" && x.s.rounds === 1, by: { inp: Object.assign({}, START, { list: LUCKY }) },
        hint: { e: "Read a ride only when the town where it starts has its final price.", c: "An edge (u, v) should come when dist[u] is final." }, how: { e: "It reads Cove-Bay before Bay-Dale, and Dale-Elm last. So every ride starts from a price that won't fall any more.", c: "CB comes before BD, and DE comes last. So each dist[u] is final when its edge is read, and round 2 changes nothing." } },
    ],
    think: ["Ask first: <b>can a step give something back?</b> If yes, \"nearest first\" (Dijkstra) is out, because a later step can still make an old answer better.", "A step that pays isn't the problem. A <b>loop</b> that pays in total is: then there is no best answer at all.", "\"At most k stops\" is the same idea stopped early: k + 1 rounds, each one reading a copy of the prices from the round before.", "No loops at all? Then go through the towns in an order in which every arrow points forward, and one round is enough."],
    life: ["Changing money: can a chain of exchanges end with more than you began with? With minus the logarithm of each rate as the weight, that is a loop with a negative total.", "RIP, an old way for internet routers to find routes: neighbours keep telling each other their distances until nothing improves."],
    map: [["A town", "A node"], ["A bus ride and its price", "An edge <code>(u, v, w)</code>"], ["A ride that pays you", "A negative weight"], ["The price next to a town", "<code>dist[v]</code>"], ["Reading the whole list once", "One round of relaxing all edges"], ["A loop that earns money", "A negative cycle, <code>neg</code> is True"], ["A town where you may change buses", "<code>k</code> in Floyd-Warshall"]],
    limit: "No real bus company would pay you again and again for riding in circles: the bonus is there to make negative weights visible. In real tasks they come from things like refunds, energy won back downhill, or logarithms of exchange rates.",
    pre: `INF = float("inf")\nclean = lambda d: {k: None if v == INF else v for k, v in d.items()}`,
    py(inp) {
      const E = `[${inp.list.map(k => `("${RIDE[k][0]}", "${RIDE[k][1]}", ${cost(inp, k)})`).join(", ")}]`, N = JSON.stringify(T);
      return inp.mode === "one" ? `d, neg = bellman_ford(${N}, ${E}, "${inp.from}")\nRESULT = [clean(d), neg]` : `d = floyd_warshall(${N}, ${E})\nRESULT = {i: clean(r) for i, r in d.items()}`;
    },
  });
})();
// ==== dsa.unionfind ====
// Union-find: villages, footpaths and signposts. The map shows the paths, the second picture shows who points at whom (the parents).
(() => {
  const V = "ABCDEFG".split(""), POS = { A: [20, 46], B: [68, 89], C: [78, 18], D: [282, 18], E: [340, 46], F: [180, 110], G: [291, 88] }, MAP = { A: [20, 60], B: [72, 114], C: [84, 36], D: [276, 36], E: [338, 66], F: [180, 132], G: [291, 112] };   // no path between two of them touches a third
  const C = t => `<code>${t}</code>`, num = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const code = ({ tricks }) => R`class DSU:
    def __init__(self, items):
        self.parent = {x: x for x in items}
        self.groups = len(self.parent)
` + (tricks.includes("size") ? R`        self.size = {x: 1 for x in items}
` : "") + R`
    def find(self, x):
        root = x
        while self.parent[root] != root:
            root = self.parent[root]
` + (tricks.includes("flat") ? R`        while self.parent[x] != root:    # path compression
            self.parent[x], x = root, self.parent[x]
` : "") + R`        return root

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
` + (tricks.includes("size") ? R`        if self.size[ra] > self.size[rb]:
            ra, rb = rb, ra
        self.size[rb] += self.size[ra]
` : "") + R`        self.parent[ra] = rb
        self.groups -= 1
        return True`;
  // line numbers, found by what is written there
  const at = (inp, ...parts) => { const L = code(inp).split("\n"); return parts.map(p => L.findIndex(l => l.trim().startsWith(p)) + 1).filter(Boolean); };
  const LINK = ["if ra == rb", "if self.size[ra]", "self.size[rb]", "self.parent[ra] = rb", "self.groups -=", "return True"], WALK = ["root = x", "while self.parent[root]", "root = self.parent"], TURN = ["while self.parent[x]", "self.parent[x], x"];
  const top = (p, x) => { while (p[x] !== x) x = p[x]; return x; }, deep = (p, x) => { let d = 0; while (p[x] !== x) { x = p[x]; d++; } return d; };
  const pick = (sel, k) => sel.includes(k) ? sel.filter(x => x !== k) : sel.length > 1 ? [k] : [...sel, k];

  // what this path or question is about, said once, in its first step
  const intro = s => { const x = s.intro; s.intro = null; return x ? { e: x.e + " ", c: x.c + " " } : { e: "", c: "" }; };
  // one find: the walk along the signs, and then turning the signs that were passed
  function find(s, x, inp, add, ask) {
    const way = [x]; while (s.parent[x] !== x) way.push(x = s.parent[x]);
    const n = way.length - 1, a = way[0]; s.hops += n; s.most = Math.max(s.most, n); if (!n) return x;
    s.way = way; s.turned = []; const I = intro(s);
    add(at(inp, ...WALK), s, `${I.e}From ${a} you follow the ${n === 1 ? "sign" : "signs"} to ${and(way.slice(1))}. The sign in ${x} only says "here", so ${x} is the head village.`, `${I.c}${C(`find("${a}")`)} follows ${C("parent")} ${n === 1 ? "once" : n + " times"} and stops at ${x}, because ${C(`parent["${x}"]`)} is ${x} itself. That makes it the root.`, ask);
    const late = way.slice(0, -2);
    if (late.length && inp.tricks.includes("flat")) {
      const q = s.asked.flat ? null : (s.asked.flat = 1, { q: { e: `On the way back, you turn the ${late.length === 1 ? "sign" : "signs"} in ${and(late)} straight to ${x}. Next time, how many signs will somebody in ${a} follow?`, c: `Path compression runs now. How many steps will the next find("${a}") take?` }, opts: [String(n), n > 2 ? "2" : "0", "1"], a: 2, why: { e: `Only one: ${a} now points at ${x} itself. One long walk makes all the later ones short.`, c: `${a} becomes a direct child of the root. One slow find pays for many fast ones.` } });
      for (const v of late) s.parent[v] = x; s.turned = late;
      add(at(inp, ...TURN), s, `You know the head village now, so you turn ${late.length === 1 ? "the sign" : "the signs"} in ${and(late)} straight to ${x}. Nobody has to take the long way again.`, `Every node on the way gets ${C(`parent = "${x}"`)}. The group stays the same, only the tree gets flatter.`, q);
    }
    s.way = []; s.turned = [];
    return x;
  }
  // kind: what is being done now. next: what the picture announces, once this one is finished
  function op(s, [kind, a, b], inp, add, after) {
    s.kind = kind; s.next = null;
    s.sel = []; s.pair = [a, b]; s.verdict = null; s.now = null; s.way = []; s.turned = [];
    s.intro = kind === "join" ? { e: `Somebody builds a path between ${a} and ${b}.`, c: `${C(`union("${a}", "${b}")`)}:` } : { e: `Can you walk from ${a} to ${b}?`, c: "" }; if (kind !== "join") s.intro.c = `Are ${a} and ${b} in one group?`;
    const join = kind === "join", same = top(s.parent, a) === top(s.parent, b), known = s.paths.some(p => p === a + b || p === b + a);
    if (join && !known) s.paths.push(a + b); s.now = join ? a + b : null;
    let ask = join && same && !known && !s.asked.loop ? (s.asked.loop = 1, { q: { e: `A new path between ${a} and ${b} is built. How many separate groups of villages are there afterwards?`, c: `union("${a}", "${b}") is called next. What happens to groups?` }, opts: [{ e: "One fewer than before", c: "It goes down by 1" }, { e: "As many as before", c: "It stays the same" }], a: 1, why: { e: `Look at the map: you could already walk from ${a} to ${b}. The new path only closes a loop.`, c: "Both have the same root, so union returns False. That is how you spot an edge that closes a cycle." } }) : null;
    let before = s.hops; const ra = find(s, a, inp, add, ask); if (s.hops > before) ask = null; before = s.hops;
    const rb = find(s, b, inp, add, ask); if (s.hops > before) ask = null;
    s.way = [...new Set([ra, rb])];
    if (!join) {
      s.next = after || null;
      s.verdict = ra === rb; s.out.push(s.verdict); intro(s);
      if (!ask && !s.verdict && !s.asked.no) { s.asked.no = 1; ask = { q: { e: `The signs of ${a} lead to ${ra}, the signs of ${b} lead to ${rb}. Can you walk from ${a} to ${b}?`, c: `find("${a}") is ${ra} and find("${b}") is ${rb}. Are they in the same group?` }, opts: [{ e: "No, these are two groups", c: "No, two roots, two groups" }, { e: "Yes, every village has a sign", c: "Yes, both have a root" }], a: 0, why: { e: "Villages that are joined by paths always share one head village. These two don't.", c: "Nodes of one group always end at the same root." } }; }
      add(at(inp, "return root"), s, s.verdict ? `${a} and ${b} lead to the same head village, ${ra}. So yes, you can walk between them, and nobody had to search the map.` : `${a} leads to ${ra}, ${b} leads to ${rb}. Different head villages mean that no chain of paths joins them.`, `${C(`find("${a}") == find("${b}")`)} is ${s.verdict ? "True" : "False"}. ${s.verdict ? "Compare the roots, never the parents: two nodes of one group can have different parents." : "Two roots, two groups."}`, ask); return;
    }
    if (ra === rb) {
      s.out.push(false); s.waste++; intro(s); s.next = after || null;
      return add(at(inp, "if ra == rb", "return False"), s, `Both lead to ${ra}, so you could already walk from ${a} to ${b}. ${known ? "The path was even there before." : "The new path only closes a loop."} No sign changes.`, `${C("ra == rb")}, so ${C("union")} returns False: this edge would close a <b>cycle</b>. Nothing is merged and ${C("groups")} stays ${s.groups}.`);
    }
    const swap = inp.tricks.includes("size") && s.size[ra] > s.size[rb], lo = swap ? rb : ra, hi = swap ? ra : rb;
    if (!ask && !swap && lo !== a && !s.asked.link) { s.asked.link = 1; const team = and(V.filter(v => top(s.parent, v) === lo)); ask = { q: { e: `The path between ${a} and ${b} is ready. ${a}'s group will now belong to ${hi}. Who has to change their sign?`, c: `union("${a}", "${b}") puts the first group under ${hi}. For which nodes is parent set?` }, opts: [{ e: `Only ${a}, where the path starts`, c: `Only ${a}, the argument` }, { e: `Only ${lo}, the head village`, c: `Only ${lo}, the root` }, { e: `The whole group: ${team}`, c: `The whole group: ${team}` }], a: 1, why: { e: `Everyone in the group already finds ${lo}, so one new sign there leads all of them on. If only ${a} changed its sign, others would be left behind.`, c: `Roots are linked, not the two arguments. Every other node in the group reaches ${hi} through ${lo}, so one pointer is enough.` } }; }
    s.parent[lo] = hi; s.size[hi] += s.size[lo]; s.groups--; s.out.push(true); s.turned = [lo]; s.way = [lo, hi]; const I = intro(s), one = !s.asked.rule; s.asked.rule = 1; s.next = after || null;
    add(at(inp, ...LINK.slice(0, 2), ...(swap ? ["ra, rb = rb"] : []), ...LINK.slice(2)), s, `${I.e}${lo === a && hi === b ? `${a} and ${b} are both head villages${one ? ", but one group needs only one" : ""}.` : `The head villages are ${ra} and ${rb}.`} ${swap ? `${lo} has the smaller group, so its` : `So ${lo}'s`} sign now points to ${hi}, and ${s.size[lo] === 1 ? `${lo} belongs to that group` : `everyone who follows signs to ${lo} ends up in ${hi} too`}.`,
      `${I.c}${I.c ? "the" : "The"} roots are ${ra} and ${rb}. ${swap ? `Size ${s.size[lo]} goes under the bigger one: ` : ""}${C(`parent["${lo}"] = "${hi}"`)}, one pointer for the whole group. ${num(s.groups, "group")} left.`, ask);
  }
  const J = t => t.split(" ").map(x => [x.length > 2 ? "ask" : "join", x[0], x[1]]);   // "AB" builds a path, "AB?" only asks
  const OPS = J("AB BC CD AD? EF BF EC"), acts = (t, k) => t.split(" ").flatMap(x => ["n" + x[0], "n" + x[1], k]);
  const invite = { e: "Now you: press two villages, then build a path or only ask.", c: "Press two nodes, then choose <code>union</code> or compare their roots." };

  PLAY({
    id: "dsa.unionfind",
    name: { e: "Can you walk from here to there?", c: "Union-find: roots and parent pointers" },
    aim: { e: "See how one sign per village tells you at once if two villages are connected.", c: "See how one parent per node answers quickly: are these two in the same group?" },
    link: { e: "A village is an element, its sign is its parent, the head village is the root. Following signs is find, joining two groups is union. The same root means the same group.", c: "Two nodes are in one group if find gives the same root for both. union sets one parent, that of a root, however large the groups are." },
    story: { e: "New footpaths join seven villages. Each village has one sign, and the signs lead to the head village of its group.", c: "Each node has one <code>parent</code>. <code>find</code> follows it to the root, <code>union</code> hangs one root under another." },
    task: { e: "Find out which sign turns when two groups join, and how to see if two villages are connected.", c: "Find out which <code>parent</code> changes in each <code>union</code>, and when two nodes are in the same group." },
    press: { e: "Press two villages on the map. Then build a path between them, or only ask if you can walk there.", c: "Press two nodes in the upper graph. Then call union, or only compare their roots." },
    watch: { e: "The arrows in the lower picture. How many of them does it take to join two whole groups?", c: "The <code>parent</code> arrows in the lower graph. How many of them does it take to merge two groups?" },
    got: ({ tricks }) => { const flat = tricks.includes("flat"), size = tricks.includes("size"), same = "If the signs of two villages end at the same head village, you can walk between them. To join two groups, one sign turns";
      return !flat && !size ? { e: `${same}. But nobody turns the signs they pass here, so a walk can get long.`, c: "Equal roots mean the same group, and <code>union</code> sets one <code>parent</code>. But without path compression or union by size a tree can become a chain, and one <code>find</code> then takes up to n\u00a0\u2212\u00a01 steps: O(n)." }
        : { e: `${same}, however big they are. ${flat ? "Turning the signs you pass" : "Letting the smaller group join the bigger one"} keeps later walks short.`, c: `<code>find</code> follows <code>parent</code> to the root, and equal roots mean the same group. <code>union</code> sets one <code>parent</code>, that of a root. ${flat && size ? "Path compression and union by size keep the trees flat, so a call is nearly O(1) on average." : flat ? "Path compression keeps the trees flat; with union by size as well, a call is nearly O(1) on average." : "Union by size keeps the trees shallow; with path compression as well, a call is nearly O(1) on average."}` }; },
    quiz: { q: { e: "Shop A belongs to firm P, and P belongs to firm Z. Shop B belongs to firm Q, and Q belongs to firm Z too. Do the two shops belong together?", c: "<code>parent[A]</code> is P, <code>parent[B]</code> is Q, and the parent of P and of Q is Z. Z is its own parent. Are A and B in the same group?" }, opts: [{ e: "No, their owners P and Q are different", c: "No, their parents P and Q are different" }, { e: "Yes, both lead to Z at the top", c: "Yes, both have the root Z" }, { e: "Only if P also owns Q", c: "Only if P is the parent of Q" }], a: 1,
      why: { e: "You ask upwards until nobody is above. Both shops end at Z, so they are one group. It doesn't matter that the owners directly above them have different names.", c: "<code>find(A)</code> goes by P to Z, <code>find(B)</code> goes by Q to Z. Compare the roots, never the direct parents." } },
    start: { tricks: ["flat"], ops: OPS },
    inputs: [{ k: "tricks", n: { e: "Tricks for short walks", c: "Speed-ups" }, t: "many", opts: [["flat", { e: "Turn signs you pass", c: "Path compression" }], ["size", { e: "Small group joins big", c: "Union by size" }]] }],
    turn: { inp: { tricks: ["flat"], ops: J("GF FE GE? GC EC AG?") }, e: "The same villages, but the paths come in another order. Which sign turns, and who is connected?", c: "The same seven nodes with other calls. Which parent changes, and which nodes share a root?" },
    tries: [
      { n: { e: "No paths yet", c: "Seven single nodes" }, inp: { tricks: ["flat"], ops: [] } },
      { n: { e: "One long row, no tricks", c: "A chain, no speed-ups" }, inp: { tricks: [], ops: J("AB BC CD DE EF FG AG?") } },
      { n: { e: "The same with both tricks", c: "Same calls, both on" }, inp: { tricks: ["flat", "size"], ops: J("AB BC CD DE EF FG AG?") } },
    ],
    random(r) { const n = 3 + Math.floor(r() * 5), ops = []; while (ops.length < n) { const a = V[Math.floor(r() * 7)], b = V[Math.floor(r() * 7)]; if (a !== b) ops.push([r() < .8 ? "join" : "ask", a, b]); } return { tricks: ["flat", "size"].filter(() => r() < .5), ops }; },
    hint: { e: "Press two villages on the map. Then press a button under the picture.", c: "Press two nodes in the upper graph. Then press <code>union</code> or <code>same group?</code>" },
    code,
    run(inp, add) {
      const s = { parent: Object.fromEntries(V.map(v => [v, v])), size: Object.fromEntries(V.map(v => [v, 1])), groups: 7, paths: [], out: [], hops: 0, most: 0, waste: 0, sel: [], pair: [], way: [], turned: [], now: null, verdict: null, asked: {}, kind: null, next: inp.ops[0] || null };
      add(at(inp, "self.parent = {", "self.groups = len", "self.size = {"), s, `No paths yet, so each village is a group of its own. Every sign just says "here": each one is its own head village.${inp.ops.length ? "" : " " + invite.e}`, `${C('parent["A"]')} is A, and so on: every node is a root. Seven groups of one.${inp.ops.length ? "" : " " + invite.c}`);
      inp.ops.forEach((o, i) => op(s, o, inp, add, inp.ops[i + 1]));
      if (inp.ops.length) { s.pair = []; s.way = []; s.turned = []; s.now = null; add(null, s, `${num(s.groups, "group")}, and the longest single walk followed ${num(s.most, "sign")}. To see if two villages belong together, compare only their head villages.`, `${C("groups")} is ${s.groups}; the longest ${C("find")} took ${num(s.most, "step")}. ${inp.tricks.length > 1 ? "With both tricks on, a call is close to O(1) on average. " : ""}Two nodes are in one group if they have the same root.`); }
      return null;
    },
    acts: s => { const two = s.sel.length === 2; return [{ k: "join", n: { e: "Build a path", c: "union" }, ic: "plus", off: !two }, { k: "ask", n: { e: "Can I walk?", c: "same group?" }, ic: "search", off: !two }]; },
    act(s, key, add, inp) {
      if (key[0] === "n") {
        s.sel = pick(s.sel, key.slice(1)); s.next = null; s.pair = []; s.way = []; s.turned = []; s.now = null; const [a, b] = s.sel;
        return add(null, s, b ? `${a} and ${b}. Do you want to build a path between them, or only ask if you can already walk?` : a ? `${a} is chosen. Now press a second village.` : "Nothing is chosen. Press two villages.", b ? `${C(`union("${a}", "${b}")`)}, or only compare ${C(`find("${a}")`)} with ${C(`find("${b}")`)}?` : a ? `The first argument is ${a}. Press a second node.` : "Press two nodes.");
      }
      if (s.sel.length < 2) return add(null, s, "First press two villages, so that it's clear which ones you mean.", "First press two nodes: both calls need two arguments.");
      op(s, [key, ...s.sel], inp, add);
    },
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      const kids = v => V.filter(x => x !== v && s.parent[x] === v), wide = v => Math.max(1, kids(v).reduce((a, k) => a + wide(k), 0)), roots = V.filter(v => s.parent[v] === v), U = Math.min(62, 352 / roots.reduce((a, v) => a + wide(v), 0)), at = {}, most = Math.max(1, ...V.map(v => deep(s.parent, v))), tight = !code && most > 3, y0 = code || tight ? 20 : 42, dy = tight ? Math.max(31, 160 / most) : Math.max(45, Math.min(58, 135 / most));
      const put = (v, x, d) => { at[v] = [x + wide(v) * U / 2, y0 + d * dy]; let q = x; for (const k of kids(v)) { put(k, q, d + 1); q += wide(k) * U; } };
      let x = (360 - U * roots.reduce((a, v) => a + wide(v), 0)) / 2; for (const v of roots) { put(v, x, 0); x += wide(v) * U; }
      const hot = v => s.sel.includes(v) || s.pair.includes(v), lbl = v => (code ? "Node " : "Village ") + v + (hot(v) ? ", chosen" : ""), big = inp.tricks.includes("size");
      const say = ([kind, a, b], e, q) => kind === "join" ? (code ? `union("${a}", "${b}")` : `${e} ${a} to ${b}`) : code ? `find("${a}") == find("${b}")` : `${q} ${a} to ${b}?`;
      return [
        { t: "graph", k: "map", h: code ? 128 : 170, mw: 480, can: code ? "Press two nodes" : "Press two villages on the map", cap: s.next ? (code ? "Next: " : "") + say(s.next, "Next path:", "Next: can you walk from") : s.pair.length ? (code ? "Now: " : "") + say([s.kind, ...s.pair], "New path:", "Can you walk from") : code ? "The edges so far" : "The footpaths so far", alt: "Map of seven villages and the paths between them", nodes: V.map(v => ({ k: v, x: (code ? POS : MAP)[v][0], y: (code ? POS : MAP)[v][1], ...(code ? { r: 15 } : { pic: "house", pw: 34, lab: "ACDE".includes(v) ? "top" : undefined }), v, tap: "n" + v, lbl: lbl(v), cls: hot(v) ? "on" : "" })), edges: s.paths.map(p => ({ a: p[0], b: p[1], cls: p === s.now || s.now && p === s.now[1] + s.now[0] ? "on" : "" })) },
        { t: "graph", k: "signs", h: Math.max(code ? 172 : 160, y0 + 17 + dy * most), mw: 480, cap: (code ? "parent pointers, a box is a root" : "Arrows are signs. A flag marks a head village") + (big ? code ? ", with its size" : " (group size)" : ""), alt: "Which village's sign points to which", nodes: V.map(v => ({ k: v, x: at[v][0], y: at[v][1], r: tight ? 10 : 15, ...(s.parent[v] !== v ? {} : code ? { box: true, bw: 44 } : { pic: "flag", pw: 34, lab: tight ? "right" : "top" }), v: big && s.parent[v] === v ? `${v} (${s.size[v]})` : v, cls: s.way.includes(v) || s.sel.includes(v) ? "on" : "" })), edges: V.filter(v => s.parent[v] !== v).map(v => ({ k: "p" + v, a: v, b: s.parent[v], dir: true, cls: s.turned.includes(v) || s.way.includes(v) && s.way.includes(s.parent[v]) ? "on" : "" })) },
        { t: "vars", k: "v", more: true, items: [[code ? "groups" : "Groups", s.groups], [code ? "steps" : "Signs read", s.hops], [code ? "longest find" : "Longest", s.most]] },
      ];
    },
    goals: [
      { n: { e: "Begin with \"No paths yet\". Join all seven villages without one path that you didn't need", c: "Begin with seven single nodes. Get to 1 group without a union that returns False" }, ok: x => x.s.groups === 1 && !x.s.waste && x.acts.length > 0, by: { inp: { tricks: ["flat"], ops: [] }, acts: acts("AB CD EF BD DF GA", "join") },
        hint: { e: "Before you build a path, ask if you can already walk there. If so, you don't need it.", c: "Every union must join two different roots." }, how: { e: "It builds 6 paths, and each one joins two different groups. So 7 groups become 6, then 5, until only one is left. Nobody builds a loop.", c: "6 calls, and each one joins two different roots. So groups falls from 7 to 1, and no call returns False." } },
      { n: { e: "Switch both tricks off and make somebody follow 4 signs in one go", c: "Both speed-ups off: make one find take 4 steps" }, ok: x => !x.inp.tricks.length && x.s.most >= 4 && x.acts.length > 0, by: { inp: { tricks: [], ops: [] }, acts: [...acts("AB BC CD DE", "join"), "nA", "nE", "ask"] },
        hint: { e: "Make a chain: the head village must turn its sign to a new village each time.", c: "Make a chain: put the root under a new single node each time." }, how: { e: "It builds A-B, B-C, C-D and D-E. Each time the head village turns its sign to the next one. So from A you follow 4 signs, to B, C, D and E.", c: "Each union puts the old root under a new node: A, B, C, D, E form a chain. So find(\"A\") takes 4 steps." } },
      { n: { e: "No paths yet, both tricks off: join all seven so that every sign points straight to the head village", c: "Seven single nodes, no speed-ups: get 1 group in which every node points directly at the root" }, ok: x => !x.inp.tricks.length && x.s.groups === 1 && V.every(v => deep(x.s.parent, v) < 2), by: { inp: { tricks: [], ops: [] }, acts: acts("AG BG CG DG EG FG", "join") },
        hint: { e: "The village that you press first turns its sign to the second one.", c: "union(a, b) puts the root of a under the root of b." }, how: { e: "It always presses a single village first and G second. So each village turns its own sign to G, and nobody has to follow more than one.", c: "Each call is union(x, \"G\") with a single node x. G stays the root, and every other node hangs directly under it." } },
    ],
    think: ["Look for <b>groups that only ever merge</b>, and the question \"are these two together?\". That's union-find.", "To compare two things, follow both all the way up. What they point at directly doesn't matter.", "If a new link joins two things that are already together, it closes a loop. That's how you find the link you don't need.", "It can't split a group again, and it doesn't know the way from one thing to the other. For a route you need a search such as BFS."],
    life: ["Joining customer records: two entries with the same email address belong together, and so does everything already joined to them.", "Picture programs use it to find which touching pixels belong to one shape.", "Planning cheap networks: a cable between two places that are already connected is left out (Kruskal's algorithm)."],
    map: [["A village", "An element"], ["The sign in a village", "<code>parent[x]</code>"], ["The head village", "The root, where <code>parent[x] == x</code>"], ["Following signs to the head village", "<code>find(x)</code>"], ["Building a path", "<code>union(a, b)</code>"], ["Turning the signs you passed", "Path compression"], ["Small group joins big", "Union by size"]],
    limit: "Real signposts show the way along a path. These only lead to the head village, even where no path goes that way directly: they tell you whether you can walk somewhere, not how.",
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.out, s.parent, s.groups]; },
    py(inp, acts) {
      const ops = inp.ops.slice(); let sel = []; for (const k of acts) if (k[0] === "n") sel = pick(sel, k.slice(1)); else if (sel.length === 2) { ops.push([k, ...sel]); sel = []; }
      return `d, out = DSU("ABCDEFG"), []\nfor kind, a, b in ${JSON.stringify(ops)}:\n    out.append(d.union(a, b) if kind == "join" else d.find(a) == d.find(b))\nRESULT = [out, d.parent, d.groups]`;
    },
  });
})();
// ==== dsa.mst ====
// Minimum spanning trees: trenches between the huts of a camp. Kruskal takes the cheapest anywhere, Prim grows one net from one hut.
(() => {
  const POS = { A: [34, 108], B: [120, 30], C: [120, 186], D: [240, 30], E: [240, 186], F: [326, 108] }, HUT = { A: [32, 124], B: [120, 48], C: [120, 200], D: [240, 48], E: [240, 200], F: [328, 124] }, H = Object.keys(POS), START = { AB: 3, AC: 4, BC: 2, BD: 7, CD: 8, CE: 9, DE: 1, DF: 6, EF: 5 }, E = Object.keys(START);
  const C = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], num = (n, w, p) => `${n} ${n === 1 ? w : p || w + "s"}`, nm = k => `${k[0]} to ${k[1]}`, far = (k, v) => k[0] === v ? k[1] : k[0];
  // the way from a to b along trenches that are already dug (there is at most one)
  const way = (net, a, b, from) => { if (a === b) return []; for (const k of net) if (k !== from && k.includes(a)) { const r = way(net, far(k, a), b, k); if (r) return [k, ...r]; } return null; };
  const group = (net, v) => H.filter(x => way(net, v, x));
  const next = w => w === 0 ? 2 : w + 3 > 9 ? 0 : w + 3;   // pressing a line: 3 dearer, then impossible, then cheap

  function finish(s, inp, add, line) {
    const one = group(s.used, inp.mode === "prim" ? inp.from : "A"), miss = H.filter(v => !one.includes(v)), ways = E.filter(k => inp.cost[k] && !s.used.includes(k)).map(k => { const w = way(s.used, k[0], k[1]); return w && { k, w, sum: w.reduce((a, x) => a + inp.cost[x], 0) }; }).filter(x => x && x.sum > inp.cost[x.k]), x = ways[0];
    Object.assign(s, { now: null, bad: null, loop: [], done: true, miss });
    add(line, s, miss.length ? `Rock blocks every way across, so the camp stays in separate parts: ${and(miss)} can't be joined to ${one[0]}. No plan can fix that.` : `${s.used.length} trenches join 6 huts for $${s.total}, and no plan is cheaper.${x ? ` But from ${nm(x.k)} the cable runs through $${x.sum} of trenches, and a direct one costs $${inp.cost[x.k]}: the net is cheap, not each route.` : ""}`,
      miss.length ? `Only ${num(s.used.length, "edge")} instead of ${C("V - 1 = 5")}: the graph isn't connected, so there is <b>no spanning tree</b>. Always check this before you trust ${C("total")}.` : `V - 1 = 5 edges, no cycle, ${C(`total = ${s.total}`)}. ${x ? `The path from ${nm(x.k)} costs ${x.sum}, the direct edge ${inp.cost[x.k]}: an MST isn't a shortest-path tree. ` : ""}${inp.mode === "prim" ? "O(E log V)." : "Sorting decides the time: O(E log E)."}`);
  }

  function kruskal(inp, add) {
    const list = E.filter(k => inp.cost[k]).sort((a, b) => inp.cost[a] - inp.cost[b] || (a < b ? -1 : 1)), s = { used: [], total: 0, list, i: -1, now: null, bad: null, loop: [], out: [], done: false, miss: [] }, asked = {};
    add([2, 10], s, "Nothing is dug yet, so every hut is on its own. Go through the list of trenches, cheapest first, and dig one only if it joins two parts that aren't joined yet.", `Every node starts as its own group. ${C("sorted(edges)")} puts the lightest edge first. An edge is used only if it joins two different groups.`);
    for (let i = 0; i < list.length; i++) {
      const k = list[i], [u, v] = k, w = inp.cost[k], old = way(s.used, u, v);
      if (s.used.length === 5) {
        const rest = list.slice(i); s.out.push(...rest); s.i = list.length; Object.assign(s, { now: null, bad: null, loop: [] });
        add([11, 12, 13], s, `All huts are joined. ${rest.length === 1 ? `The last trench, ${nm(rest[0])}, would only close a loop, so it stays` : `The other ${rest.length} trenches would only close loops, so they stay`} undug.`, `${C("used")} has V - 1 edges, so everything is one group. For the ${rest.length === 1 ? "last edge" : `other ${rest.length} edges`}, ${C("find(u)")} equals ${C("find(v)")}.`,
          { q: { e: `Five trenches are dug, but there are more on the list. Do you still need any of them?`, c: `used has 5 edges and there are 6 nodes. Will the loop still take one of the edges that are left?` }, opts: [{ e: "Maybe, look at each one", c: "Maybe, it depends on the weights" }, { e: "No, five are always enough", c: "No, 5 edges are always enough" }], a: 1, why: { e: "The first trench joins 2 huts, and each useful one after it brings the number of separate parts down by one. For 6 huts that's always 5.", c: "Six groups become one after exactly 5 merges. That's why every spanning tree has V - 1 edges." } });
        break;
      }
      s.i = i;
      if (old) {
        Object.assign(s, { now: null, bad: k, loop: old }); s.out.push(k);
        const ask = asked.loop ? null : (asked.loop = 1, { q: { e: `${nm(k)} for $${w} is the cheapest one left. Do you dig it?`, c: `The next edge is (${w}, "${u}", "${v}"). Is it added to used?` }, opts: [{ e: "Yes, cheap ones first", c: "Yes, it's the lightest one left" }, { e: `No, ${u} already has a way to ${v}`, c: `No, find("${u}") equals find("${v}")` }], a: 1, why: { e: `The two huts are already joined by way of ${and([...new Set(old.join("").split(""))].filter(x => x !== u && x !== v).sort())}. Even a cheap trench is wasted money if it joins what is already joined.`, c: "Both ends are in the same group, so this edge would close a cycle. Being light isn't enough." } });
        add([11, 12, 13], s, `${nm(k)} costs $${w}, but the two are already joined another way. Digging it would close a loop and connect nobody new.`, `${C(`find("${u}") == find("${v}")`)}: same group, so the edge would close a cycle. It's skipped.`, ask); continue;
      }
      const gu = group(s.used, u), gv = group(s.used, v), apart = s.used.length === 1 && gu.length + gv.length === 2 && !asked.apart ? (asked.apart = 1, { q: { e: `${nm(k)} is next on the list, but it doesn't touch the trench you have dug. Is that a problem?`, c: `The next edge, ${k}, isn't linked to the one in used. Can Kruskal take it?` }, opts: [{ e: "No, the pieces can be joined later", c: "Yes, it joins two different groups" }, { e: "Yes, the net must stay in one piece", c: "No, used must stay one connected tree" }], a: 0, why: { e: "Separate pieces are fine for now. A later trench will join them, at the lowest price there is for that.", c: "Kruskal keeps a forest and only checks for cycles. Staying in one piece is Prim's rule." } }) : null;
      const yes = !apart && asked.loop && !asked.yes && s.used.length < 5 ? (asked.yes = 1, { q: { e: `${nm(k)} for $${w} is next on the list. Do you dig it?`, c: `The next edge is (${w}, "${u}", "${v}"). Is it added to used?` }, opts: [{ e: `Yes, ${u} and ${v} aren't joined yet`, c: `Yes, ${u} and ${v} are in two groups` }, { e: "No, it would close a loop", c: "No, it would close a cycle" }], a: 0, why: { e: `No chain of dug trenches leads from ${u} to ${v}. So this one joins two parts, and it's the cheapest that can.`, c: `find("${u}") and find("${v}") differ, so two groups become one.` } }) : null;
      s.used.push(k); s.total += w; Object.assign(s, { now: k, bad: null, loop: [] });
      add([11, 12, 13, 14, 15, 16], s, gu.length + gv.length === 2 ? `The cheapest one left is ${nm(k)} for $${w}. Both huts were on their own, so this joins them.` : `Next on the list is ${nm(k)} for $${w}. It joins ${gu.length > 1 ? and(gu) : u} with ${and(gv)}, and nothing cheaper is left that could do that.`,
        `${C(`find("${u}") != find("${v}")`)}: two groups become one and ${C(`total = ${s.total}`)}. ${gu.length + gv.length === 2 ? "Both were single nodes." : "No lighter edge leaves either group, so by the <b>cut property</b> it's safe."}`, apart || yes);
    }
    finish(s, inp, add, [17]);
    return [s.total, s.used.map(k => [k[0], k[1], inp.cost[k]])];
  }

  function prim(inp, add) {
    const s = { used: [], total: 0, seen: [], heap: [[0, inp.from, null]], now: null, bad: null, loop: [], done: false, miss: [], out: [] }, asked = {};
    add([2, 6], s, `The net will grow from hut ${inp.from}, like a plant from its root. So hut ${inp.from} goes on the list first, and it's free.`, `${C("heap")} holds only ${C(`(0, "${inp.from}")`)}: the start costs nothing to add. ${C("seen")} is empty.`);
    while (s.heap.length && s.seen.length < 6) {
      const L = s.heap, [w, u, k] = L[0], stale = s.seen.includes(u), rivals = L.filter(x => !s.seen.includes(x[1]));
      let ask = null; const lone = E.filter(x => inp.cost[x] && !s.seen.includes(x[0]) && !s.seen.includes(x[1])).sort((a, b) => inp.cost[a] - inp.cost[b])[0];
      if (!stale && k && !asked.next && lone && inp.cost[lone] < w) { asked.next = 1; const o = [...new Set([lone, k, ...rivals.map(x => x[2])])].slice(0, 3).sort(); ask = { q: { e: `The net has reached ${and(s.seen.slice().sort())}. Which trench comes next?`, c: `seen is {${s.seen.slice().sort().join(", ")}}. Which edge does Prim take next?` }, opts: o.map(x => ({ e: `${nm(x)} for $${inp.cost[x]}`, c: `${x}, weight ${inp.cost[x]}` })), a: o.indexOf(k), why: { e: `${nm(lone)} is cheaper, but it doesn't touch the net yet. Only trenches that start at a joined hut count.`, c: `${lone} is lighter, but neither end is in seen, so it isn't in the heap. Kruskal would take it now, Prim can't.` } }; }
      L.shift();
      if (stale) {
        Object.assign(s, { now: null, bad: k, loop: way(s.used, k[0], k[1]) || [] });
        const q = asked.old ? null : (asked.old = 1, { q: { e: `${nm(k)} for $${w} is the cheapest trench on the list. Do you dig it?`, c: `heappop returns (${w}, "${u}"). What happens?` }, opts: [{ e: `Yes, it brings power to ${u}`, c: `${u} is added again` }, { e: `No, ${u} has power already`, c: `${u} is in seen, so it's skipped` }], a: 1, why: { e: `${u} was joined another way after this trench was put on the list. The list isn't tidied up, so you have to check.`, c: "The entry was pushed before another edge reached that node. Old entries stay in the heap and are thrown away when they come out." } });
        add([7, 8, 9, 10], s, `${u} got its power another way in the meantime. This trench would close a loop, so cross it off the list.`, `${C(`"${u}" in seen`)}: an old entry, so ${C("continue")}. Without this check, ${u} would be paid for twice.`, q); continue;
      }
      s.seen.push(u); s.total += w; if (k) s.used.push(k); Object.assign(s, { now: k, bad: null, loop: [] });
      const add2 = E.filter(x => inp.cost[x] && x.includes(u) && !s.seen.includes(far(x, u))); for (const x of add2) L.push([inp.cost[x], far(x, u), x]); L.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
      const reach = num(add2.length, "new trench is", "new trenches are");
      add([7, 8, 9, 11, 12, ...(add2.length ? [13, 14, 15] : [13])], s, `${k ? `${nm(k)} for $${w} is the cheapest trench that leaves the net, so ${u} joins.` : `${u} is the first hut in the net.`} ${add2.length ? `From ${u}, ${reach} possible.` : `From ${u} there's nothing new to reach.`}`,
        `${C(`heappop`)} gives ${C(`(${w}, "${u}")`)}. ${k ? "It's the lightest edge from seen to unseen, which is safe by the <b>cut property</b>. " : ""}${add2.length ? `${num(add2.length, "edge")} pushed.` : "No unseen neighbours, nothing is pushed."}`, ask);
    }
    finish(s, inp, add, [16]);
    return [s.total, s.seen.slice().sort()];
  }

  const base = { mode: "kruskal", from: "A", cost: START }, rnd = r => Object.fromEntries(E.map(k => [k, r() < .1 ? 0 : 1 + Math.floor(r() * 9)]));
  PLAY({
    id: "dsa.mst",
    name: { e: "Power for every hut, for the least money", c: "Minimum spanning tree: Kruskal, Prim" },
    aim: { e: "Join all places for the lowest total, and know which links to leave out.", c: "Build a minimum spanning tree, and know which edges to skip." },
    link: ({ mode }) => (mode === "kruskal"
      ? { e: "Huts are nodes, trenches are edges with a price. The net you dig is the minimum spanning tree. Always the cheapest one that closes no loop: that's Kruskal's method.", c: "Kruskal sorts the edges and takes each one that joins two groups. So V - 1 edges join all V nodes for the smallest total." }
      : { e: "Huts are nodes, trenches are edges with a price. The net you dig is the minimum spanning tree. Growing one net by its cheapest way out is Prim's method.", c: "Prim grows one tree from a start node. A heap gives the lightest edge that leads to a new node, until all V nodes are in." }),
    story: { e: "Six huts need electricity. Each line is a trench you could dig for a cable. Join all huts for as little as possible.", c: "Pick edges that connect all nodes for the smallest total weight. An edge that closes a cycle is wasted." },
    task: ({ mode }) => mode === "kruskal" ? { e: "Find out which trenches are worth digging, and which ones you can leave out.", c: "Find out which edges are used and which are skipped, from the lightest to the heaviest." } : { e: "Find out where the net grows next, and why a cheaper trench sometimes has to wait.", c: "Find out which edge leaves the <code>heap</code> next, and which ones are skipped." },
    press: { e: "Press a line to change its price. Press a hut to grow the net from there.", c: "Press an edge to change its weight. Press a node to run Prim from there." },
    watch: ({ mode }) => mode === "kruskal" ? { e: "The trenches that stay undug although they are cheap. What do they have in common?", c: "The edges that are skipped although they are light. What do they have in common?" }
      : { e: "Where each new trench starts, and whether it is always the cheapest one in the camp.", c: "Where each new edge starts, and whether it is always the lightest one in the graph." },
    got: inp => kruskal(inp, () => {})[1].length < 5 ? { e: `Rock cuts off a part of the camp, so no plan can join all the huts. You notice it ${inp.mode === "prim" ? "when the list is empty and some huts still have no power" : "by counting: six huts need five trenches, and you could only use fewer"}.`, c: `The graph isn't connected, so it has no spanning tree. You notice it by counting: ${inp.mode === "prim" ? "<code>heap</code> is empty, and <code>seen</code> has fewer than V nodes" : "<code>used</code> has fewer than V\u00a0\u2212\u00a01 edges"}. The code doesn't warn you.` }
      : inp.mode === "kruskal" ? { e: "You always took the cheapest trench left that joins two separate parts. One between huts that are joined already is wasted, however cheap. That makes the whole net cheapest, not each single route.", c: "Kruskal takes the lightest edge left that joins two groups, which is safe by the cut property. An edge that closes a cycle is skipped. The total is the smallest, not each path. O(E log E)." }
      : { e: "One net grew from one hut, always by the cheapest trench that leaves it. A cheaper one somewhere else has to wait until the net gets there. That makes the whole net cheapest, not each single route.", c: "Prim grows one tree: <code>heap</code> gives the lightest edge from <code>seen</code> to a new node, which is safe by the cut property. O(E log V), and the same total as Kruskal." },
    quiz: { q: { e: "After snow, you clear paths between 3 buildings. Each of the 3 paths joins two of them, and they take 2, 3 and 4 minutes. Which do you clear?", c: "Three nodes form a triangle with the weights 2, 3 and 4. Which edges are in the minimum spanning tree?" },
      opts: [{ e: "Only the one for 2 minutes", c: "Only 2" }, { e: "All three", c: "2, 3 and 4" }, { e: "Those for 2 and 3 minutes", c: "2 and 3" }], a: 2,
      why: { e: "The path for 2 minutes joins two buildings, the one for 3 minutes joins the third. Now you can walk everywhere, and the last path would only close a loop.", c: "3 nodes need 2 edges. The edges 2 and 3 join all of them, and the edge 4 would close a cycle, so it's skipped." } },
    start: base,
    inputs: [{ k: "mode", n: { e: "How to choose", c: "Algorithm" }, t: "pick", opts: [["kruskal", { e: "Cheapest anywhere", c: "Kruskal" }], ["prim", { e: "Grow from one hut", c: "Prim" }]] }],
    turn: { inp: { mode: "kruskal", from: "A", cost: { AB: 6, AC: 2, BC: 4, BD: 1, CD: 3, CE: 8, DE: 5, DF: 9, EF: 7 } }, e: "The same camp with other prices. Which trenches do you dig this time, and which do you leave out?", c: "The same graph with other weights. Which edges are used now, and which are skipped?" },
    tries: [
      { n: { e: "Rock around hut F", c: "F can't be reached" }, inp: { mode: "kruskal", from: "A", cost: Object.assign({}, START, { DF: 0, EF: 0 }) } },
      { n: { e: "Every trench costs $5", c: "All weights equal" }, inp: { mode: "kruskal", from: "A", cost: Object.fromEntries(E.map(k => [k, 5])) } },
    ],
    random: r => ({ mode: r() < .5 ? "kruskal" : "prim", from: H[Math.floor(r() * 6)], cost: rnd(r) }),
    hint: { e: "Press a line: the trench gets $3 dearer. Above $9 there is rock in the way, and one more press makes it cheap. Press a hut to grow the net from there.", c: "Press an edge to add 3 to its weight. Above 9 the edge is gone, and one more press sets it to 2. Press a node to run Prim from there." },
    code: ({ mode }) => mode === "kruskal" ? R`def kruskal(nodes, edges):
    parent = {v: v for v in nodes}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]    # path halving
            x = parent[x]
        return x

    total, used = 0, []
    for w, u, v in sorted(edges):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            total += w
            used.append((u, v, w))
    return total, used` : R`def prim(nodes, edges, start):
    adj = {v: [] for v in nodes}
    for w, u, v in edges:
        adj[u].append((w, v))
        adj[v].append((w, u))
    seen, total, heap = set(), 0, [(0, start)]
    while heap and len(seen) < len(nodes):
        w, u = heapq.heappop(heap)
        if u in seen:
            continue
        seen.add(u)
        total += w
        for edge in adj[u]:
            if edge[1] not in seen:
                heapq.heappush(heap, edge)
    return total, seen`,
    run: (inp, add) => (inp.mode === "prim" ? prim : kruskal)(inp, add),
    draw(s, { inp, code }) {
      const P = inp.mode === "prim", $ = v => (code ? "" : "$") + v, c = inp.cost, inNet = v => P ? s.seen.includes(v) : s.used.some(k => k.includes(v)), cls = k => k === s.bad ? "bad" : k === s.now || s.loop.includes(k) ? "on" : s.used.includes(k) ? "seen" : !c[k] || s.out.includes(k) || s.done ? "dim" : "";
      return [
        { t: "graph", k: "map", h: code ? 216 : 246, mw: 480, can: code ? "Press an edge to change its weight" : "Press a line to change its price", cap: code ? `total = ${s.total}` : `Paid so far: $${s.total}`, alt: "Six huts and the trenches that could join them", nodes: H.map(v => ({ k: v, x: (code ? POS : HUT)[v][0], y: (code ? POS : HUT)[v][1], ...(code ? { r: 19 } : { pic: "house", pw: 44, lab: "BD".includes(v) ? "top" : undefined }), v, tap: "n" + v, lbl: code ? `Run Prim from ${v}` : `Grow the net from hut ${v}`, cls: s.miss.includes(v) ? "bad" : s.now && s.now.includes(v) ? "on" : inNet(v) ? "seen" : "" })),
          edges: E.map(k => ({ a: k[0], b: k[1], v: c[k] ? $(c[k]) : code ? "none" : "rock", tap: "e" + k, lbl: `${nm(k)}, ${c[k] ? $(c[k]) : code ? "no edge" : "rock in the way"}. Press to change`, cls: cls(k) })) },
        { t: "vars", k: "v", more: true, items: [[code ? "total" : "Paid so far", $(s.total)], [code ? P ? "len(seen)" : "len(used)" : P ? "Huts with power" : "Trenches dug", `${P ? s.seen.length : s.used.length} of ${P ? 6 : 5}`]] },
        P ? { t: "cells", k: "heap", cap: code ? "heap, smallest first: (w, node)" : "The list: trenches from the net, cheapest first", items: s.heap.map(([w, v, k]) => ({ k: k || "start", v: code ? `${w}, ${v}` : k ? far(k, v) + v : v, sub: code ? undefined : $(w) })), empty: code ? "empty" : "none" }
          : { t: "cells", k: "list", cap: code ? "sorted(edges)" : "All possible trenches, cheapest first", items: s.list.map(k => ({ k, v: k, sub: $(c[k]), cls: s.bad === k ? "bad" : s.now === k ? "on" : s.used.includes(k) ? "seen" : s.out.includes(k) ? "dim" : "" })), empty: "none" },
      ];
    },
    tap(key, s, inp) { const k = key.slice(1); if (key[0] === "n") { inp.mode = "prim"; inp.from = k; } else inp.cost[k] = next(inp.cost[k]); return { inp }; },
    goals: [
      { n: { e: "Leave A to C at $4, but make it part of the cheapest net", c: "Get AC into the MST while its weight stays 4" }, ok: x => x.end && x.inp.cost.AC === 4 && x.s.used.includes("AC") && !x.s.miss.length, by: { inp: { mode: "kruskal", from: "A", cost: Object.assign({}, START, { AB: 6 }) } },
        hint: { e: "A to C was left out because A to B and B to C were cheaper. Change that.", c: "AC was skipped because AB and BC had joined its ends. Change one weight." }, how: { e: "It makes A to B cost $6. Now A to C for $4 is the cheapest trench that joins A with the others, so it's dug first and A to B is left out.", c: "It sets AB to 6. Now AC with 4 is the lightest edge at A, so it joins two groups, and AB would close a cycle." } },
      { n: { e: "Block trenches with rock until no plan can join all the huts", c: "Remove edges until there is no spanning tree" }, ok: x => x.end && x.s.miss.length > 0, by: { inp: { mode: "kruskal", from: "A", cost: Object.assign({}, START, { AB: 0, AC: 0 }) } },
        hint: { e: "Which hut has only two trenches? Press a line until there is rock in the way.", c: "Which node has only two edges? Press an edge until it's gone." }, how: { e: "It puts rock on A to B and A to C. These are the only two trenches at hut A, so nothing can reach it any more.", c: "Without AB and AC, no edge is left at A. So A stays a group of its own, and used has only 4 edges." } },
      { n: { e: "Keep the first prices, grow the net from hut F and still pay the same total", c: "Same weights, run Prim from F and get the same total" }, ok: x => x.end && x.inp.mode === "prim" && x.inp.from === "F" && x.s.total === 18 && E.every(k => x.inp.cost[k] === START[k]), by: { inp: { mode: "prim", from: "F", cost: START } },
        hint: { e: "Press hut F, and leave the prices as they are.", c: "Press node F, and leave the weights as they are." }, how: { e: "The net grows from F: first E for $5, then D for $1, B, C and A. These are the same five trenches in another order, so it's $18 again.", c: "Prim starts at F and takes EF, DE, BD, BC and AB. These are the same five edges that Kruskal takes, so total is 18 again." } },
    ],
    think: ["\"Connect everything for the least total\" is a minimum spanning tree. \"Get from here to there for the least\" is a shortest path. They have different answers.", "Split the things into any two groups. The cheapest link between the groups is <b>always safe</b> to take. Both methods use only this.", "n things need n - 1 links. Fewer means that something is cut off, more means that there's a loop.", "A list of links: sort it (Kruskal). Neighbours of each place, or nearly every pair linked: grow one net (Prim)."],
    life: ["Planning cables, pipes or roads that must reach every place, as a cheap first plan before adding spare links.", "Finding groups of similar things: build the cheapest net between all of them, then cut its longest links. What still hangs together is a group."],
    map: [["A hut", "A node"], ["A trench that could be dug, and its price", "An edge <code>(w, u, v)</code>"], ["The dug trenches", "The edges of the tree, <code>used</code> in Kruskal"], ["\"These two are already joined\"", "<code>find(u) == find(v)</code>"], ["The huts in the net", "<code>seen</code> in Prim"], ["The list of trenches that leave the net", "<code>heap</code> in Prim"], ["What you pay in the end", "<code>total</code>"]],
    limit: "The cheapest net has no spare way: if one cable breaks, some huts go dark. Real power and data networks add a few extra links on purpose, and a real trench can also fork between two huts.",
    pre: "import heapq",
    py(inp) {
      const L = `[${E.filter(k => inp.cost[k]).map(k => `(${inp.cost[k]}, "${k[0]}", "${k[1]}")`).join(", ")}]`;
      return inp.mode === "prim" ? `total, seen = prim("ABCDEF", ${L}, "${inp.from}")\nRESULT = [total, sorted(seen)]` : `total, used = kruskal("ABCDEF", ${L})\nRESULT = [total, [list(e) for e in used]]`;
    },
  });
})();
