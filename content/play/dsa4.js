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
    add([3, 4, 5, 6], S(), `You press ${sq(sr, sc)}, ${old ? "part of a line" : "a white square"}. It gets the colour and is first in line. From there the colour must find every ${old ? "line" : "white"} square joined to it.`, `${code("old")} is ${old}. The start is painted at once, then it joins the queue. ${safe ? "Every painted cell will look at its four neighbours." : "Look at line 11: the check <b>0 &lt;=</b> is missing."}`);
    while (queue.length) {
      const [r, c] = queue.shift(), R = mod(r, H), C = mod(c, L), d = dist[R + "," + C], waiting = new Set(queue.map(([a, b]) => mod(a, H) + "," + mod(b, L)));
      n++; now = [R, C]; look = []; fresh = []; const J = {}, put = []; let crash = null;
      // questions look at the page as it is before this step
      let ask = null; const out = DIR.find(([a, b]) => r + a < 0 || c + b < 0), k0 = `${sq(r, c)}`;
      const again = DIR.find(([a, b]) => waiting.has((r + a) + "," + (c + b))), diag = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => [r + a, c + b]).find(([y, x]) => y >= 0 && y < H && x >= 0 && x < L && g[y][x] === old && !good.has(y + "," + x));
      if (out && !asked.out) { asked.out = 1; const up = out[0] < 0, neg = up ? pt(r - 1, c) : pt(r, c - 1), side = up ? "above" : "left of";
        ask = safe ? { q: { e: `${k0} is at the edge of the page. What does the bucket do about the side where the page ends?`, c: `One neighbour of ${pt(r, c)} is ${neg}. What would Python do without the check 0 <= ?` }, opts: [{ e: "It goes on at the other end", c: "Raise an IndexError" }, { e: "It stops pouring", c: "Return None" }, { e: "It checks first and leaves it out", c: "Quietly take the cell at the other end" }], a: 2, why: { e: "Before each look it asks: is that still on the page? Only then does it look at the colour.", c: `A negative index counts from the end: ${code("image[-1]")} is the last row. No error, just the wrong cell. So the check must come first.` } }
          : { q: { e: `There is nothing ${side} ${k0}, but this bucket doesn't check that. What happens to the colour?`, c: `One neighbour of ${pt(r, c)} is ${neg}, and 0 <= isn't checked. Which cell is that?` }, opts: [{ e: "It stops at the edge anyway", c: "None, Python raises an error" }, { e: "It goes on at the opposite edge", c: "The one at the opposite edge" }], a: 1, why: { e: "Without a check, the page acts as if its edges were glued together.", c: `Index -1 is the last one in Python. So ${neg} is a real cell, ${up ? "in the bottom row" : "at the end of the row"}.` } };
      } else if (diag && !asked.diag) { asked.diag = 1; const [y, x] = diag;
        ask = { q: { e: `${sq(y, x)} has the old colour too, and it touches ${k0} at one corner. Will the colour go there from ${k0}?`, c: `(${y}, ${x}) also holds ${old}, diagonal to ${pt(r, c)}. Is it a neighbour in this code?` }, opts: [{ e: "No, a corner isn't enough", c: "No, only four directions count" }, { e: "Yes, they touch", c: "Yes, it shares a corner" }], a: 0, why: { e: "Colour passes only through a whole side: up, right, down or left. So a slanted line keeps it in, even without filled corners.", c: "Each pair in the list changes the row or the column, never both. Some problems count 8 directions, so ask." } };
      } else if (again && !asked.again) { asked.again = 1; const w = sq(r + again[0], c + again[1]);
        ask = { q: { e: `${w} is next to ${k0}. It already has the colour, but it's still waiting in line. Does it join the line again?`, c: `(${r + again[0]}, ${c + again[1]}) is a neighbour, already painted and still in queue. Is it added again?` }, opts: [{ e: "Yes, so that none is forgotten", c: "Yes, its turn hasn't come yet" }, { e: "No, it's coloured already", c: "No, it no longer equals old" }], a: 1, why: { e: "A square gets its colour the moment it joins the line. So anyone can see that it's taken care of.", c: `Cells are painted <b>when they join</b>, not when they leave. Painting later would let the same cell in more than once.` } }; }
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
      const F = look.filter(x => x.r === "out"), M = look.filter(x => x.r === "other"), D = look.filter(x => x.r === "done");
      const place = { Up: "above", Right: "to the right of", Down: "below", Left: "to the left of" };
      const e1 = put.length ? `${k0} passes the colour to ${and(put)}${put.length > 1 ? ". They join" : ", which joins"} the end of the line.` : `${k0} finds nobody new.`;
      const nm = A => and(A.map(x => sq(x.y, x.x))), body = [...(D.length ? [`${nm(D)} ${D.length > 1 ? "have" : "has"} colour already`] : []), ...(M.length ? [`${nm(M)} ${old ? M.length > 1 ? "are white" : "is white" : M.length > 1 ? "are part of a line" : "is part of a line"}, so the colour stops there`] : [])].join(". ");
      const why = J.leak ? ` But the page ended ${place[J.leak.name]} ${k0}! Nobody checked, so the colour came out at the opposite edge.` : F.length && (n % 2 || !M.length) ? ` The page ends ${and(F.map(x => place[x.name]))} it, so ${F.length > 1 ? "those sides are" : "that side is"} left out.` : J.far ? ` ${sq(J.far.y, J.far.x)} is on the other side of the page! It would have got its colour anyway, so nobody notices.` : J.over && !J.deep ? ` The page ends ${place[J.over.name]} it, but nobody checks, so the bucket looks at ${sq(J.over.y, J.over.x)} instead.` : M.length || D.length ? ` ${body}.` : "";
      const deep = J.deep && !J.leak ? J.deep : null;
      const c2 = J.leak && J.leak.y >= 0 && J.leak.x >= 0 ? `This cell was reached with a negative index, so one step further is ${code(pt(J.leak.y, J.leak.x))}, at the opposite edge.` : J.leak ? `${code(pt(J.leak.y, J.leak.x))} has a negative index, and Python reads that from the end. The paint is now in ${code(pt(mod(J.leak.y, H), mod(J.leak.x, L)))}.` : F.length && (n % 2 || !M.length) ? `${F.length > 1 ? `Two neighbours are` : `${code(pt(F[0].y, F[0].x))} is`} outside, so the check in line 11 is false and the image is never read there.` : J.far ? `${code(pt(J.far.y, J.far.x))} is at the other end of the image. That cell needed paint anyway, so the bug stays hidden.` : J.over ? `${code(pt(J.over.y, J.over.x))} is at the other end of the image, and the code looks there too. This time it finds nothing to paint.` : D.length && !asked.two ? (asked.two = 1, `A painted cell holds 2, not ${old}, so it isn't added again. No extra ${code("seen")} set is needed.`) : D.length || M.length ? `${[...(D.length ? [`${and(D.map(x => code(pt(x.y, x.x))))} ${D.length > 1 ? "hold" : "holds"} 2 already`] : []), ...(M.length ? [`${and(M.map(x => code(pt(x.y, x.x))))} ${M.length > 1 ? "hold" : "holds"} ${old ? 0 : 1}`] : [])].join(", ")}. ${D.length + M.length > 1 ? "None of these equals" : "That isn't"} ${code("old")}.` : "";
      if (crash) { bad.push(R + "," + C); add([7, 8, 9, 10, 11, 12], S(), "The colour has gone all the way round the page, and now even the other end has run out. The program stops with an error, and the drawing is half done. Choose \"Checked\" to compare.", `${code(pt(crash.y, crash.x))} is further back than the ${crash.y < -H ? "image has rows" : "row has cells"}, so Python raises an ${code("IndexError")}. The mistake happened many steps earlier.`, null); return null; }
      add(fresh.length ? [7, 8, 9, 10, 11, 12, 13, 14] : [7, 8, 9, 10, 11, 12], S(), e1 + (deep ? " This is the wrong part of the page already, but the bucket can't tell." : why), (fresh.length ? `${code(pt(r, c))} leaves the queue and ${nr(put.length, "neighbour is", "neighbours are")} painted and added. ` : `${code(pt(r, c))} leaves the queue and adds nothing. `) + (deep ? deep.wrap ? `Behind the edge, ${code(pt(deep.y, deep.x))} is still a real cell for Python, so the mistake spreads.` : `${code(pt(deep.y, deep.x))} is an ordinary cell, but we got here through the wrong side. The mistake spreads.` : c2), ask);
    }
    now = null; look = null; fresh = []; end = true;
    const T = Object.keys(dist).length, left = g.flat().filter(v => v === old).length, more = T - good.size;
    add([7, 15], S(), leaked ? `Nobody is waiting any more, but ${nr(more, "square", "squares")} got colour by mistake. Choose "Checked" to compare, or press another square.` : `${nr(T, "square is", "squares are")} coloured, and each stood in line just once. ${safe ? left ? `${left} other ${old ? "line" : "white"} ${left === 1 ? "square" : "squares"} can't be reached.` : "Nothing was left out." : "This time the missing check did no harm."} Now ${inp.tool === "pour" ? "press another square to pour there" : "press a square to draw or rub out"}.`,
      leaked ? `${nr(more, "cell is", "cells are")} wrong, and Python never complained. A negative index is the bug you don't see: always write ${code("0 <= nr < R")}.` : `Returns the image. Each cell joins the queue at most once and looks four ways, so the cost is O(R · C). ${safe ? "" : "Without <code>0 &lt;=</code> that was luck."}`);
    return g;
  }

  PLAY({
    id: "dsa.matrix",
    name: { e: "How does the paint bucket know where to stop?", c: "Flood fill: BFS on a grid" },
    story: { e: "In a drawing program you pour colour into one square. It spreads to its neighbours, and theirs, until lines or the edge of the page hold it back.", c: "The image is a list of rows, so a cell is <code>image[r][c]</code>. Cells are the nodes of a graph, and the four sides are its edges." },
    start: { edge: "yes", tool: "pour", at: [1, 1], walls: WALLS }, keep: true,
    inputs: [
      { k: "tool", n: { e: "Pressing a square", c: "Pressing a cell" }, t: "pick", opts: [["pour", { e: "Pours there", c: "Sets the start" }], ["draw", { e: "Draws or rubs", c: "Switches 0 / 1" }]] },
      { k: "edge", n: { e: "Edge of the page", c: "Edge check" }, t: "pick", opts: [["yes", { e: "Checked", c: "0 <= nr < R" }], ["no", { e: "Forgotten", c: "nr < R only" }]] },
    ],
    tries: [
      { n: { e: "Forget the edge", c: "Forget 0 <=" }, inp: { edge: "no", tool: "pour", at: [1, 1], walls: [...WALLS, "0,4", "1,5", "3,5", "4,4"] } },
      { n: { e: "Pour on a line", c: "Start on a 1" }, inp: { edge: "yes", tool: "pour", at: [2, 3], walls: WALLS } },
      { n: { e: "A winding path", c: "Long corridor" }, inp: { edge: "yes", tool: "draw", at: [0, 0], walls: ["1,0", "1,1", "1,2", "1,3", "1,4", "3,1", "3,2", "3,3", "3,4"] } },
    ],
    random(r) { const walls = []; for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) if (r() < .4) walls.push(y + "," + x); return { edge: r() < .7 ? "yes" : "no", tool: "pour", at: [Math.floor(r() * H), Math.floor(r() * L)], walls }; },
    hint: { e: "Press a square to pour there. Choose \"Draws or rubs\" to change the lines. The small number says how far a square is from where you poured.", c: "Press a cell to start there, or choose \"Switches 0 / 1\" and change the image." },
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
      const old = page(inp.walls)[inp.at[0]][inp.at[1]], say = { out: C ? "outside" : "page ends", other: C ? "not old" : old ? "white" : "line", done: C ? "painted" : "coloured", new: C ? "added" : "new", crash: "error" };
      return [
        { t: "grid", cap: C ? "image: 1 is a line, 2 is the new colour" : "The page. A number means coloured", rows: [...Array(H).keys()].map(r => C ? r : r + 1), cols: [...Array(L).keys()].map(c => C ? c : LET[c]),
          cells: s.g.map((row, r) => row.map((v, c) => { const k = r + "," + c, on = s.now && s.now.join() === k;
            return { v: C ? v : v === 2 ? s.dist[k] : v ? "██" : "", tap: "g" + k, lbl: `${C ? pt(r, c) : sq(r, c)}, ${v === 2 ? "coloured" : v ? "line" : "white"}: ${inp.tool === "pour" ? "pour here" : inp.walls.includes(k) ? "rub out" : "draw a line"}`, cls: on ? "on" : s.bad.includes(k) ? "bad" : wait.has(k) ? "wait" : v === 2 ? "seen" : "" }; })) },
        { t: "cells", cap: C ? "The four neighbours: nr, nc" : "The four sides of this square", items: DIR.map(([, , name], i) => { const x = s.look && s.look[i]; return { v: C && x ? `${x.y}, ${x.x}` : name, sub: x ? say[x.r] : "–", k: name, cls: !x ? "dim" : x.r === "crash" || x.bad ? "bad" : x.r === "new" ? "seen" : "" }; }) },
        { t: "list", kind: "queue", cap: C ? "queue (front on the left)" : "Waiting in line, first come first served", items: s.queue.map(([r, c]) => ({ v: C ? pt(r, c) : sq(r, c), k: r + "," + c, cls: s.fresh.includes(mod(r, H) + "," + mod(c, L)) ? "seen" : "" })), empty: C ? "empty" : "nobody" },
      ];
    },
    tap(k, s, inp) {
      const p = k.slice(1);
      if (inp.tool === "pour") inp.at = p.split(",").map(Number); else inp.walls = inp.walls.includes(p) ? inp.walls.filter(x => x !== p) : [...inp.walls, p];
      return { inp };
    },
    goals: [
      { n: { e: "Take the first drawing and rub out just one line square, so that the colour reaches every white square", c: "From the starting image, turn a single 1 into 0 so that no 0 is left at the end" }, ok: x => x.end && x.inp.edge === "yes" && x.inp.walls.length === 6 && x.inp.walls.every(w => WALLS.includes(w)) && !x.inp.walls.includes(x.inp.at.join()) && !x.result.flat().includes(0), by: { inp: { edge: "yes", tool: "draw", at: [1, 1], walls: WALLS.slice(0, 6) } } },
      { n: { e: "Draw a path so winding that a square is 15 steps or more from where you pour", c: "Build an image where a cell is 15 moves or more from the start" }, ok: x => x.end && x.inp.edge === "yes" && Math.max(...Object.values(x.s.dist)) >= 15, by: { inp: { edge: "yes", tool: "draw", at: [0, 0], walls: ["1,0", "1,1", "1,2", "1,3", "1,4", "3,1", "3,2", "3,3", "3,4", "3,5"] } } },
      { n: { e: "\"Forgotten\": colour 4 squares or more without a single one going wrong", c: "nr < R only: fill 4 cells or more, and still get the right image" }, ok: x => x.end && x.inp.edge === "no" && !!x.result && !x.s.bad.length && Object.keys(x.s.dist).length >= 4, by: { inp: { edge: "no", tool: "draw", at: [4, 4], walls: ["2,4", "2,5", "3,3", "4,3"] } } },
    ],
    think: ["A grid is a graph in disguise: <b>squares are places, shared sides are the ways between them</b>. So BFS and DFS work here too.", "Three questions before each step: is it on the grid, may I go there, have I been there? Ask the first one first.", "Mark a square when it joins the line. If the new colour equals the old one, nothing is ever marked, so stop at once.", "Spreading from several places at the same time (\"rotting oranges\")? Put all of them into the queue at the start."],
    life: ["The bucket tool in drawing programs.", "In Minesweeper, pressing an empty square opens the whole empty area around it.", "Counting separate things in a picture: fill one, count one, look for the next that has no colour yet."],
    map: [["A square, such as B2", "<code>image[1][1]</code>: row first, then column"], ["Up, right, down, left", "The pairs <code>(dr, dc)</code>"], ["\"Is that still on the page?\"", "<code>0 <= nr < R and 0 <= nc < C</code>"], ["The colour of the square you pressed", "<code>old</code>"], ["It has the colour already", "<code>image[nr][nc]</code> is no longer <code>old</code>"], ["Waiting in line", "<code>queue</code>"]],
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
    add(null, st, `The floor is ${a} by ${b}. Which square tile covers it exactly, with no cutting? You want the largest one that does. Press inside the picture for another floor.`, `Which is the largest number that divides both ${c("a")} = ${a} and ${c("b")} = ${b}? That's their greatest common divisor, the GCD.`);
    let g = Math.min(a, b); while (a % g || b % g) g--;
    const o = [...new Set([g, Math.min(a, b), 1, 2, 5])].slice(0, 3).sort((p, q) => p - q), last = { q: { e: "Nothing is left over now. Which is the largest tile for the whole floor?", c: `${c("a % b")} is 0. So what is gcd(${a}, ${b})?` }, opts: o.map(v => ({ e: `${v} by ${v}`, c: String(v) })), a: o.indexOf(g), why: { e: `The last squares were ${g} by ${g}. That tile fits into every square you cut before, too.`, c: `${g} is the last number that divided with nothing left over. ${c("a")} will hold it when ${c("b")} is 0.` } };
    while (b) {
      const q = Math.floor(a / b), r = a % b; st.now = ++round; st.rows.push({ k: round, v: [a, b, q, r] });
      if (!q) { [a, b] = [b, r]; add([2, 3], st, "This floor is longer down than along. That changes nothing: the short side is always the one that counts.", `${c("a")} is smaller than ${c("b")}, so ${c("a % b")} is just ${c("a")}. The first round only swaps the two.`); continue; }
      const wide = w >= h; for (let i = 0; i < q; i++) st.squares.push([wide ? x + i * b : x, wide ? y : y + i * b, b, round]);
      if (wide) { x += q * b; w = r; } else { y += q * b; h = r; }
      st.rest = r ? [x, y, w, h] : null;
      add(2, st, `${st.rows.filter(x => x.v[2]).length === 1 ? `A tile can't be larger than the short side, ${b}. So cut off squares of ${b} by ${b}` : `Same rule: the short side is ${b}, so cut squares of ${b} by ${b}`}. ${q === 1 ? "One fits" : num(q).replace(/^./, x => x.toUpperCase()) + " fit"}${r ? "" : ", and nothing is left"}.`, `${c("b")} isn't 0 yet. ${b} fits ${times(q)} into ${a}, ${r ? `and ${c("a % b")} is what's left: ${r}` : `and ${c("a % b")} is 0`}.`);
      const cuts = st.rows.filter(x => x.v[2]).length; let ask = r ? null : last;
      if (r && !asked) { asked = true; ask = { q: { e: `A small tile covers the leftover piece exactly, ${r} by ${b}. Does it cover the squares of ${b} by ${b} too?`, c: `A number divides both ${b} and ${r}. Does it divide ${a} too?` }, opts: [{ e: "Only if you are lucky", c: "Only sometimes" }, { e: "Yes, always", c: "Yes, always" }, { e: "No, never", c: "No, never" }], a: 1, why: { e: `It fits into the side of ${b}, and every side of the squares is ${b}. So only the leftover piece still matters.`, c: `${a} is ${q} · ${b} + ${r}, and the number divides both parts. So gcd(${a}, ${b}) = gcd(${b}, ${r}).` } }; }
      const A = a, B = b; [a, b] = [b, r];
      add(3, st, r ? cuts === 1 ? `The squares are no problem for any tile that fits the side of ${B}. So forget them and do the same with the leftover piece.` : `Again the leftover piece decides. It's now ${r} by ${B}, much smaller than the floor.` : cuts === 1 ? `Nothing is left over, so squares of ${B} by ${B} already cover the whole floor.` : `No leftover this time. So squares of ${B} by ${B} cover this piece, and with it everything you cut before.`, r ? `${c("a, b = b, a % b")}: the pair (${A}, ${B}) becomes (${a}, ${b}). The numbers shrink, the GCD stays the same.` : `${c("b")} is 0 now. ${B} divides ${A} with nothing left over, so the search is done.`, ask);
    }
    const L = inp.a * inp.b / a;
    st.g = a; st.rest = null;
    add([2, 4], st, a === 1 ? `The largest tile is 1 by 1, because no larger number divides both ${inp.a} and ${inp.b}. Press inside the picture to choose another floor.` : `Tiles of ${a} by ${a}: ${inp.a / a} along and ${inp.b / a} down. No larger one fits without cutting. Now press inside the picture to choose another floor.`,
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
    add([3, 7], st, wrong.length ? `${few(wrong)} ${wrong.length > 1 ? "are" : "is"} left, but ${wrong[0]} tiles make ${side(wrong[0])} rows of ${wrong[0] / side(wrong[0])}. You stopped at ${last} rows, too early. Press a larger number to go on to that many rows.` : `All ${P.length} numbers that are left really need one long row. ${last > 7 ? "But did you have to go that far? Press a smaller number." : "7 rows were enough: 8 rows of 8 would be more than " + N + "."}`,
      wrong.length ? `${few(wrong)} ${wrong.length > 1 ? "are" : "is"} in the result, but ${wrong.length > 1 ? "they aren't primes" : "it isn't a prime"}. ${c("last")} has to reach √n, which is about 7.3 here. Press a number to set ${c("last")}.` : `${P.length} primes up to ${N}. If m = x · y, the smaller one of the two is at most √m. So ${c("last")} = √n, rounded down to 7, is enough.`,
      { q: { e: "Are all the numbers that are left really like 13, only one long row?", c: "Are all the numbers that are still True primes?" }, opts: [{ e: "Yes, all of them", c: "Yes, all" }, { e: "No, some are rectangles", c: "No, some have a factor" }], a: wrong.length ? 1 : 0, why: wrong.length ? { e: `Nobody tried ${side(wrong[0])} rows yet.`, c: `Nobody crossed out the multiples of ${side(wrong[0])} yet.` } : { e: `In a rectangle of up to ${N} tiles, one side is 7 or less. All of those are done.`, c: `Every number up to ${N} that isn't a prime has a factor of 7 or less.` } });
    return P;
  }

  PLAY({
    id: "dsa.math",
    name: { e: "Which tile fits the floor exactly?", c: "Euclid's GCD and the prime sieve" },
    story: { e: "You lay a floor with square tiles, and you don't want to cut a single one. Which size is the largest that works? Later: which numbers of tiles can only lie in <b>one long row</b>, never in a rectangle?", c: "Two classics. <b>Euclid</b> finds the greatest common divisor by taking remainders. The <b>Sieve of Eratosthenes</b> finds all primes up to n by crossing out multiples." },
    start: F("gcd", 30, 21),
    inputs: [
      { k: "mode", n: { e: "Puzzle", c: "Algorithm" }, t: "pick", opts: [["gcd", { e: "Largest tile", c: "GCD" }], ["sieve", { e: "One long row", c: "Prime sieve" }]] },
      { k: "a", n: { e: "Floor, along", c: "a" }, t: "range", min: 1, max: W }, { k: "b", n: { e: "Floor, down", c: "b" }, t: "range", min: 1, max: H },
    ],
    fix(n, k) { if (k === "a" || k === "b") n.mode = "gcd"; return n; },
    check: n => n.mode === "sieve" && n.last < 2 ? "Everything fits in 1 row, so that strikes out nothing. Press 2 or more." : "",
    tries: [
      { n: { e: "Floor of 21 by 13", c: "Slowest case" }, inp: F("gcd", 21, 13) },
      { n: { e: "Floor of 8 by 20", c: "a smaller than b" }, inp: F("gcd", 8, 20) },
      { n: { e: "One row: stop at 5", c: "Sieve, last = 5" }, inp: F("sieve", 30, 21, 5) },
    ],
    random(r) { return F(r() < .7 ? "gcd" : "sieve", 1 + Math.floor(r() * W), 1 + Math.floor(r() * H), 2 + Math.floor(r() * 9)); },
    hint: { e: "Largest tile: press inside the picture to put the corner of the floor there. One long row: press a number to try up to that many rows.", c: "GCD: press inside the picture to set a and b. Sieve: press a number to set last." },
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
        { t: "grid", cap: code ? `is_p, from 1 to n = ${N}` : `Numbers of tiles, from 1 to ${N}`, cells: Array.from({ length: N / 6 }, (_, y) => Array.from({ length: 6 }, (_, x) => { const m = y * 6 + x + 1; return { v: m, tap: "n" + m, lbl: code ? `${m}: set last to ${m}` : `${m}: try up to ${m} rows`, cls: m === s.i ? "on" : s.hit.includes(m) ? "seen" : m === 1 || s.out[m] ? "dim" : s.end ? (side(m) ? "bad" : "ok") : "" }; })) },
        { t: "vars", items: [[code ? "last" : "Try up to", code ? inp.last : `${inp.last} rows`], [code ? "i" : "Now", s.i ? (code ? s.i : `${s.i} rows`) : "-", s.i ? "on" : ""], [code ? "still True" : "Left", s.out.filter((v, m) => m > 1 && !v).length]] },
      ];
      const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { a, b } = inp, sh = [{ s: "poly", k: "all", pts: box(0, 0, W, H), cls: "dim", fill: "transparent" }, { s: "poly", k: "floor", pts: box(0, 0, a, b), cls: s.squares.length ? "" : "on" }];
      if (s.g) { for (let x = s.g; x < a; x += s.g) sh.push({ s: "line", k: "v" + x, a: [x, 0], b: [x, b], cls: "ok" }); for (let y = s.g; y < b; y += s.g) sh.push({ s: "line", k: "h" + y, a: [0, y], b: [a, y], cls: "ok" }); sh.push({ s: "poly", k: "edge", pts: box(0, 0, a, b), cls: "ok", fill: "transparent" }); }
      else {
        s.squares.forEach(([x, y, z, r], i) => { sh.push({ s: "poly", k: "q" + i, pts: box(x, y, z, z), cls: r === s.now ? "on" : "seen" }); if (z > 2) sh.push({ s: "text", k: "t" + i, x: x + z / 2, y: y + z / 2, v: z }); });
        if (s.rest && s.squares.length) sh.push({ s: "poly", k: "rest", pts: box(...s.rest), cls: "wait" });
        const [x, y, w, h] = s.rest || [0, 0, 0, 0]; if (w > 5 && h > 1) sh.push({ s: "text", k: "rt", x: x + w / 2, y: y + h / 2, v: `${w} by ${h}` });
      }
      return [
        { t: "scene", x: [0, W], y: [0, H], h: 256, down: true, tap: true, cap: code ? `a = ${a} along, b = ${b} down` : `The floor: ${a} along, ${b} down${s.g ? `. Tiles of ${s.g} by ${s.g}` : ""}`, alt: `A floor of ${a} by ${b}`, shapes: sh },
        { t: "table", cap: code ? "" : "What you cut", cols: code ? ["a", "b", "a // b", "a % b"] : ["Piece", "Squares", "How many", "Left over"], rows: s.rows.filter(r => code || r.v[2]).slice(-4).map(({ k, v: [p, q, n, r] }) => ({ k, cells: code ? [p, q, n, r] : [`${p} by ${q}`, `${q} by ${q}`, n, r ? `${r} by ${q}` : "nothing"], cls: k === s.now && !s.g ? "on" : "" })), empty: code ? "no round yet" : "nothing cut yet" },
      ];
    },
    tap(k, s, inp, xy) {
      if (k[0] === "n") inp.last = +k.slice(1);
      else { const f = (v, m) => Math.max(1, Math.min(m, Math.round(v))); inp.a = f(xy[0], W); inp.b = f(xy[1], H); }
      return { inp };
    },
    goals: [
      { n: { e: "Find a floor where the largest tile is 4 by 4, and you had to cut three sizes of squares", c: "Find a and b with GCD 4, with squares of three sizes on the way" }, ok: x => x.end && x.inp.mode === "gcd" && x.result === 4 && new Set(x.s.squares.map(q => q[2])).size >= 3, by: { inp: F("gcd", 28, 20) } },
      { n: { e: "Both sides longer than 10, and still only 1 by 1 tiles fit", c: "a and b above 10, with GCD 1" }, ok: x => x.end && x.inp.mode === "gcd" && x.result === 1 && x.inp.a > 10 && x.inp.b > 10, by: { inp: F("gcd", 21, 13) } },
      { n: { e: "One long row: get it right with as few rows as you can", c: "Sieve: find the smallest last that gives only primes" }, ok: x => x.end && x.inp.mode === "sieve" && x.inp.last === 7, by: { inp: F("sieve", 30, 21, 7) } },
    ],
    think: ["<b>\"The largest that fits both\"</b> is a GCD. <b>\"When do they meet again\"</b> is an LCM: multiply the two and divide by the GCD.", "To test one number, try divisors <b>only up to its square root</b>. A larger factor always has a smaller partner.", "Many numbers to test? Don't ask each one. Let every prime strike out its own multiples.", "If the answer is asked \"modulo\" some number, take the remainder after every step, not only at the end."],
    life: ["Two buses leave together, one every 12 minutes and one every 18. They leave together again after 36 minutes: 12 · 18 / 6.", "Making a fraction simple: 30/21 is 10/7, both divided by their GCD.", "Some codes that protect messages on the internet, such as RSA, are built on large primes and use Euclid's method."],
    map: [["The two sides of the piece", "<code>a</code> and <code>b</code>"], ["What is left after cutting squares", "<code>a % b</code>"], ["The largest tile that covers the floor", "The GCD"], ["A number of tiles that only fits in one row", "A prime"], ["Striking out all rectangles with 3 rows", "Crossing out the multiples of 3"]],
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
    top: { tool: "heap", n: { e: "The 3 highest?", c: "Top k = 3" }, asked: { e: "the 3 highest numbers of the week", c: "the 3 largest values" }, clue: { e: "\"the 3 highest\", from any day", c: "\"top k\"" },
      ask: { q: { e: "Must the 3 highest numbers be from days next to each other?", c: "Do the top 3 values have to be contiguous?" }, opts: [{ e: "Yes", c: "Yes, always" }, { e: "No, any days will do", c: "No, any positions" }], a: 1, why: { e: "Nobody said \"in a row\". Small words like these decide which tool fits.", c: "\"Contiguous\" isn't in the question. Whether it's there or not decides the pattern." } },
      more: { e: "the 10 most played songs of a year", c: "k closest points, k most frequent words" } },
    wait: { tool: "stack", n: { e: "Wait for better?", c: "Next greater" }, asked: { e: "how long each day waits for a better one", c: "the distance to the next greater value, for each item" }, clue: { e: "\"waits for a better one\"", c: "\"next greater\"" },
      ask: { q: { e: "What does each day wait for?", c: "What does each item look for?" }, opts: [{ e: "The best day of the week", c: "The maximum" }, { e: "The day after it", c: "Its neighbour" }, { e: "The first later day that is better", c: "The first larger value to its right" }], a: 2, why: { e: "So a day stays open until a better one comes. Several days can be open at the same time.", c: "Items stay open until something larger comes. Several can be open at once." } },
      more: { e: "how far you can see along a row of houses until a taller one stands in the way", c: "daily temperatures, stock span, largest rectangle" } },
    row: { tool: "window", n: { e: "3 in a row?", c: "3 in a row" }, asked: { e: "the best 3 days in a row", c: "the largest sum of k = 3 neighbours" }, clue: { e: "\"in a row\"", c: "\"contiguous\", a run of neighbours" },
      ask: { q: { e: "Which words tell you the most here?", c: "Which words point to the pattern?" }, opts: [{ e: "\"Best\"", c: "\"Max\"" }, { e: "\"In a row\"", c: "\"In a row\"" }, { e: "\"Days\"", c: "\"Sum\"" }], a: 1, why: { e: "Neighbours only. So you can walk along the week and always look at 3 days at once.", c: "\"In a row\" means contiguous. Two runs next to each other share almost everything." } },
      more: { e: "the busiest hour of the day in a shop", c: "longest substring without a repeat" } },
    twice: { tool: "seen", n: { e: "Came twice?", c: "Repeat within 3" }, asked: { e: "if a number comes twice within 3 days", c: "if a value repeats within k = 3 positions" }, clue: { e: "\"comes twice\", so you saw it before", c: "\"repeats\", so it was seen before" },
      ask: { q: { e: "It's Friday. What do you need to know about the days before?", c: "You are at index i. What do you need from the items before it?" }, opts: [{ e: "On which day each number came last", c: "The last index of each value" }, { e: "The total so far", c: "Their sum" }, { e: "Which day was best", c: "Their maximum" }], a: 0, why: { e: "Then one look is enough: was this number here, and how long ago?", c: "Then one lookup answers it: was x here before, and how far back?" } },
      more: { e: "your coat in a cloakroom at once, by its number", c: "two sum, first unique character" } },
    sum: { tool: "prefix", n: { e: "Any total?", c: "Any range sum" }, asked: { e: "the total from one day to another, again and again", c: "sums of many ranges, such as a[1..4]" }, clue: { e: "\"from one day to another, again and again\"", c: "\"range sum\", asked many times" },
      ask: { q: { e: "People will ask for many different stretches of days. What saves work?", c: "Many ranges will be asked. What should be stored?" }, opts: [{ e: "Adding up each stretch when they ask", c: "Nothing, add when asked" }, { e: "Knowing the total since Monday, for each day", c: "The sum of all items before each index" }, { e: "Putting the days in order", c: "A sorted copy" }], a: 1, why: { e: "Two of those totals and one minus give any stretch.", c: "Any range is the difference of two prefix sums." } },
      more: { e: "how far you drove between two photos of the kilometre counter", c: "subarray sum equals k, range sum in a grid" } },
  };
  const TOOL = {
    window: { n: { e: "Frame for 3", c: "Sliding window" }, code: R`def best_in_a_row(a, k=3):
    total = best = sum(a[:k])
    for i in range(k, len(a)):
        total += a[i] - a[i - k]
        best = max(best, total)
    return best`, call: "best_in_a_row(A)",
      run(a, st, add, first) {
        let t = sum(a.slice(0, K)), b = t, at = 0; const m = () => [{ k: "t", v: t, sub: "now" }, { k: "b", v: b, sub: "best" }]; st.mark = [0, 1, 2]; st.mem = m();
        first(2, `Put a frame over the first 3 days. Together they make ${t}.`, `${c("total")} is the sum of the first ${c("k")} = 3 items: ${t}. That's also the ${c("best")} so far.`);
        for (let i = K; i < a.length; i++) { t += a[i] - a[i - K]; const up = t > b; if (up) { b = t; at = i - K + 1; } st.cur = i; st.mark = [i - 1, i - 2]; st.mem = m();
          add([3, 4, 5], st, `${DAY[i]} comes in with ${a[i]}, ${DAY[i - K]} goes out with ${a[i - K]}. ${up ? "The best total so far." : "Not better than the best."}`, `${c("total")} gains ${a[i]} and loses ${a[i - K]}. ${up ? `${c("best")} becomes ${b}.` : `${c("best")} stays ${b}.`}`, i === K ? { q: { e: "The frame moves on by one day. You know the old total. How many numbers do you need for the new one?", c: "The window moves by one. How many numbers change the total?" }, opts: [{ e: "All 3 in the frame", c: "All 3 in the window" }, { e: "Two: one out, one in", c: "Two: one leaves, one enters" }], a: 1, why: { e: "The days in the middle stay in the frame. You don't add them up again.", c: "The items in between stay. So each move costs the same, even if k is 1,000." } } : null); }
        st.hit = [at, at + 1, at + 2]; return { r: b, l: [3, 6], e: `The frame knows only the best total of 3 neighbours: ${and(a.slice(at, at + K))}, ${b} together.`, c: `The window returns the best sum of 3 neighbours: ${b}.`, vals: a.slice(at, at + K) };
      } },
    heap: { n: { e: "Podium for 3", c: "Heap of size k" }, code: R`def highest(a, k=3):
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
    prefix: { n: { e: "Running total", c: "Prefix sums" }, code: R`def total_of(a, first, last):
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
    stack: { n: { e: "Waiting pile", c: "Monotonic stack" }, code: R`def days_until_better(a):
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
          add(out.length ? [3, 4, 5, 6, 7] : [3, 4, 7], st, out.length ? `${DAY[i]} is better than ${and(out.map(j => DAY[j]))}, so ${out.length > 1 ? "they" : "that day"} can leave the pile with an answer. ${DAY[i]} goes on top.` : S.length > 1 ? `${DAY[i]} isn't better than ${DAY[S[S.length - 2]]} on top, so it helps nobody. It goes on the pile and waits too.` : `${DAY[i]} goes on the pile and waits for a better day.`, out.length ? `${x} is larger than ${and(out.map(j => a[j]))}: pop ${out.length > 1 ? "them" : "it"} and store ${c("i - j")}. Then push index ${i}.` : `${S.length > 1 ? `${a[S[S.length - 2]]} on top isn't smaller than ${x}` : "The stack is empty"}, so nothing is popped. Push index ${i}.`,
            ask ? (asked = true, { q: { e: `Now ${DAY[i]}, with ${x}. ${n} days are waiting. Which one do you compare with first?`, c: `x = ${x}, and ${n} items wait on the stack. Which one is checked first?` }, opts: [{ e: "The one that waits longest", c: "The oldest, at the bottom" }, { e: "The newest one, on top", c: "The newest, on top" }], a: 1, why: { e: "The top one is never higher than those under it. If the new day can't beat the top, it can't beat any of them.", c: "Values never grow from bottom to top. If x isn't larger than the top, it isn't larger than anything below." } }) : null); });
        st.hit = []; const open = S.length; return { r: w, l: [3, 8], e: `The pile knows for every day how long it waited for a better one. ${open === 1 ? `${DAY[S[0]]} never got one.` : `${open} days never got one.`}`, c: `The stack returns the wait of each item: ${w.join(", ")}. 0 means nothing larger follows.` };
      } },
    seen: { n: { e: "Notebook", c: "Hash map" }, code: R`def twice_within(a, k=3):
    seen = {}
    for i, x in enumerate(a):
        if x in seen and i - seen[x] <= k:
            return True
        seen[x] = i
    return False`, call: "twice_within(A)",
      run(a, st, add, first) {
        const M = new Map(); st.hit = [];
        first(2, "The notebook will say for each number on which day it came last. It's empty.", `${c("seen")} maps each value to the index where it came last.`);
        for (let i = 0; i < a.length; i++) { const x = a[i], old = M.get(x); st.cur = i; st.mark = [];
          if (old !== undefined && i - old <= K) { st.hit = [old, i]; add([3, 4], st, `${x} is in the notebook already, from ${DAY[old]}. That was ${days(i - old)} ago.`, `${x} is in ${c("seen")}, and ${i} - ${old} = ${i - old} is at most ${c("k")}.`); return { r: true, l: [5], e: `The notebook says yes: ${x} came on ${DAY[old]} and again on ${DAY[i]}.`, c: `The hash map finds ${x} at ${old} and again at ${i}, so it returns True.` }; }
          M.set(x, i); st.mem = [...M].map(([v, j]) => ({ k: v, v, sub: DAY[j], cls: v === x ? "on" : "" }));
          add([3, 4, 6], st, old !== undefined ? `${x} was here before, but ${days(i - old)} ago. Too long, so you only write down the new day.` : `${x} isn't in the notebook yet. Write it down, with the day.`, old !== undefined ? `${x} was at ${old}, too far back. Store the newer index ${i}.` : `${x} isn't in ${c("seen")}: one lookup, no loop. Store index ${i}.`); }
        return { r: false, l: [3, 7], e: "The notebook says no: no number came twice within 3 days.", c: "The hash map found no value again within 3 positions, so it returns False." };
      } },
  };
  // yes, luck (right only with these numbers) or no
  const verdict = (q, tool, a, vals) => Q[q].tool === tool ? "yes" : (q === "top" && tool === "window" && high(vals, 3).join() === high(a, 3).join()) || (q === "row" && tool === "heap" && a.some((x, i) => i + K <= a.length && high(a.slice(i, i + K), 3).join() === high(a, 3).join())) ? "luck" : "no";
  const near = (q, tool) => q === "row" && tool === "prefix" ? { e: "With one minus for each group of 3 you could get there too. But a frame needs far less writing. Press it.", c: "P[i + 3] - P[i] for every i would work too, with O(n) extra memory. A window needs O(1): press it." } : q === "twice" && tool === "window" ? { e: "A frame is a good idea, but this one only keeps a total, not the numbers in it. Press another tool.", c: "A window that keeps a set of its values would work. This one only keeps a sum. Press another pattern." } : null;
  const A = [12, 7, 15, 11, 7, 18, 4];

  PLAY({
    id: "dsa.patterns",
    name: { e: "Same week, five questions, five tools", c: "One array, five patterns" },
    story: { e: "You sell ice cream and count every day. The numbers stay the same, but each question needs another tool. Watch a tool at work, and check: is that really what was asked?", c: "The input doesn't tell you the pattern, <b>the question does</b>. Pick a question and a pattern, run it on the same array, and see if its result answers the question." },
    start: { q: "top", tool: "window", a: A },
    inputs: [{ k: "a", n: { e: "Sold each day", c: "a" }, t: "list", max: 40 }],
    check: ({ a }) => a.length < 5 || a.length > 7 ? "Give 5 to 7 numbers, one for each day." : a.some(x => !Number.isInteger(x) || x < 1 || x > 99) ? "Use whole numbers from 1 to 99, with commas between them." : "",
    tries: [
      { n: { e: "A lucky week", c: "Right by luck" }, inp: { q: "top", tool: "window", a: [4, 7, 15, 18, 16, 9, 5] } },
      { n: { e: "Slower every day", c: "Falling values" }, inp: { q: "wait", tool: "stack", a: [19, 17, 14, 11, 8, 6, 20] } },
      { n: { e: "Is it here again?", c: "Hash map" }, inp: { q: "twice", tool: "seen", a: A } },
    ],
    random(r) { const p = o => Object.keys(o)[Math.floor(r() * 5)], q = p(Q); return { q, tool: r() < .5 ? Q[q].tool : p(TOOL), a: Array.from({ length: 5 + Math.floor(r() * 3) }, () => 1 + Math.floor(r() * 20)) }; },
    hint: { e: "Press a question on the left and a tool on the right. One tool fits each question.", c: "Press a question and a pattern. The code changes with the pattern." },
    code: ({ tool }) => TOOL[tool].code,
    run({ q, tool, a }, add) {
      const st = { cur: null, mark: [], hit: null, mem: [], wait: null, done: false, ok: null }, X = Q[q], Y = TOOL[tool];
      add(null, st, `You want to know ${X.asked.e}. Your tool: ${Y.n.e.toLowerCase()}. Will it answer that?`, `Asked: ${X.asked.c}. Chosen: ${Y.n.c.toLowerCase()}. Does it fit?`);
      const o = Y.run(a, st, add, (l, e, k) => add(l, st, e, k, X.ask)), v = verdict(q, tool, a, o.vals), nb = near(q, tool);
      st.cur = null; st.mark = []; st.done = true; add(o.l, st, o.e, o.c); st.ok = v; const tail = v === "yes" ? { e: `Just what you asked. The same tool finds ${X.more.e}. Now press another question.`, c: `That's the question, in one pass over the array. Same pattern: ${X.more.c}. Press another question.` }
        : v === "luck" ? { e: "This time they are the right ones, but only because these days happen to lie together. With other numbers it can be wrong: change one and see.", c: "Right for this input only, because the 3 largest values are neighbours. Always test with a second example." }
        : nb || { e: `${q === "top" && tool === "window" ? `That isn't it: the 3 highest numbers are ${and(high(a, 3))}.` : `You asked for something else: ${X.asked.e}.`} The clue is ${X.clue.e}. Press another tool.`, c: `The question was ${X.asked.c}. The clue is ${X.clue.c}. Press another pattern.` };
      add(null, st, tail.e, tail.c, { q: { e: "The tool is done. Is that what you asked?", c: "The run is over. Does this pattern answer the question?" }, opts: [{ e: "Yes, for any numbers", c: "Yes, for every input" }, { e: "Only by luck, with these numbers", c: "Only by luck, for this input" }, { e: "No, it found something else", c: "No, it computes something else" }], a: v === "yes" ? 0 : v === "luck" ? 1 : 2,
        why: v === "yes" ? { e: `The clue was ${X.clue.e}. That's just what this tool is made for.`, c: `The clue was ${X.clue.c}, and that is this pattern's signal.` } : v === "luck" ? { e: "One good example proves little. Always try a second one.", c: "One passing example doesn't prove that the pattern fits." } : { e: `Look at the words again: ${X.clue.e}.`, c: `Read the question again: ${X.clue.c}.` } });
      return o.r;
    },
    draw(s, { inp: { q, tool, a }, code }) {
      const v = x => code ? x.c : x.e, end = s.done, W = { window: { e: "Total in the frame", c: "total and best" }, heap: { e: "On the podium, lowest first", c: "heap, smallest first" }, prefix: { e: "Total since Monday", c: "P" }, stack: { e: "Still waiting, newest on the right", c: "stack, top on the right" }, seen: { e: "In the notebook", c: "seen: value and its last day" } };
      return [
        { t: "buckets", cols: [
          { n: code ? "The question" : "You want to know", items: Object.keys(Q).map(k => ({ k: "q" + k, v: v(Q[k].n), tap: "q" + k, lbl: "Ask: " + v(Q[k].n), cls: k === q ? "on" : "" })) },
          { n: code ? "The pattern" : "Your tool", items: Object.keys(TOOL).map(k => ({ k: "t" + k, v: v(TOOL[k].n), tap: "t" + k, lbl: "Use: " + v(TOOL[k].n), cls: k === tool ? (s.ok === null ? "on" : s.ok === "yes" ? "ok" : s.ok === "no" ? "bad" : "wait") : "" })) }] },
        { t: "grid", half: true, cap: code ? "a, day by day" + (s.wait ? ", and wait below" : "") : "Sold each day" + (s.wait ? ", and days until a better one" : ""), cols: a.map((_, i) => DAY[i]), cells: [a.map((x, i) => ({ v: x, cls: end ? (s.hit.includes(i) ? "seen" : "") : i === s.cur ? "on" : s.mark.includes(i) ? "seen" : "" })), ...(s.wait ? [s.wait.map(x => ({ v: x === "" ? "-" : x, cls: x === "" ? "dim" : "" }))] : [])] },
        { t: "list", half: true, k: "mem-" + tool, kind: "plain", cap: v(W[tool]), items: s.mem, empty: code ? "empty" : "nothing yet" },
      ];
    },
    acts: () => [], act() {},   // no buttons, but with acts a change always starts at the first step, so the verdict isn't given away
    tap(k, s, inp) { if (k[0] === "q") inp.q = k.slice(1); else inp.tool = k.slice(1); return { inp }; },
    goals: [
      { n: { e: "Find the tool that really gives the 3 highest numbers", c: "Find the pattern for the top 3 values" }, ok: x => x.end && x.inp.q === "top" && x.s.ok === "yes", by: { inp: { q: "top", tool: "heap", a: A } } },
      { n: { e: "Find the right tool for \"Wait for better?\"", c: "Find the pattern for \"Next greater\"" }, ok: x => x.end && x.inp.q === "wait" && x.s.ok === "yes", by: { inp: { q: "wait", tool: "stack", a: A } } },
      { n: { e: "Change the numbers so that a wrong tool is right by luck", c: "Find an input where the wrong pattern gives the right answer" }, ok: x => x.end && x.s.ok === "luck", by: { inp: { q: "top", tool: "window", a: [4, 7, 15, 18, 16, 9, 5] } } },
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
    story: { e: "The fog is so thick that you only see the next post. Does the path end, or do you go round forever? A walker and a runner start together at A. The runner is <b>exactly twice as fast</b>.", c: "Each post is a node with a " + c("next") + ". " + c("slow") + " takes one step, " + c("fast") + " takes two. If they meet, there is a cycle, and two variables were enough to find it." },
    start: { n: 9, to: 3 },
    inputs: [{ k: "n", n: { e: "Posts on the path", c: "Nodes" }, t: "range", min: 3, max: 12 }],
    fix(p) { if (p.to >= p.n) p.to = p.n - 1; return p; },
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
      add(2, st, "Both stand at A. In each round the walker goes 1 post further and the runner goes 2. Press any post, and the last post will lead there.", `${c("slow")} and ${c("fast")} both start at the head. You don't know the length of the list, and you store nothing else.`);
      while (st.fast < n && nx(st.fast) < n) {
        const was = st.gap; st.slow = nx(st.slow); st.fast = nx(nx(st.fast)); st.w++;
        const inLoop = C && st.slow >= to; st.gap = inLoop ? ((st.slow - st.fast) % C + C) % C : null;
        const met = st.slow === st.fast, ln = [3, 4, 5, 6];
        const ask = was && !asked ? (asked = true, { q: { e: `Both are in the loop, and the runner is ${posts(was)} behind. They take 2 at a time: can they jump past the walker without meeting?`, c: `${c("fast")} is ${was} behind ${c("slow")} and takes 2 steps at a time. Can it jump over ${c("slow")}?` }, opts: [{ e: "Yes, if the loop has the wrong length", c: "Yes, for some cycle lengths" }, { e: "No, never", c: "No, never" }], a: 1, why: { e: "The runner goes 2, the walker goes 1. So the runner gets closer by exactly 1 in each round, and 1 always leads to 0.", c: "The gap shrinks by 2 - 1 = 1 per round. It can't skip 0, whatever the length." } }) : null;
        if (met) {
          st.meet = st.slow;
          add(ln, st, `They meet at ${L(st.slow)}! On a path that ends, a runner in front could never come from behind. So there is a loop.`, `${c("slow is fast")} at ${L(st.slow)}, so there is a cycle. Compare the nodes themselves, not their values: values can repeat.`, ask);
          st.phase = 2; st.slow = 0; st.w2 = 0;
          add(7, st, `The walker goes back to A, the runner waits at ${L(st.meet)}. From now on, both go only 1 post at a time.`, `${c("slow")} goes back to the head, ${c("fast")} stays at ${L(st.meet)}. Now both take one step at a time.`, { q: { e: `They met at ${L(st.meet)}. Is that always the post where the loop begins?`, c: `They met at ${L(st.meet)}. Is the meeting point always the start of the cycle?` }, opts: [{ e: "Yes, always", c: "Yes, always" }, { e: "No, it can be anywhere in the loop", c: "No, anywhere in the cycle" }], a: 1, why: { e: "Meeting only proves that there is a loop. Finding its first post takes a second part.", c: "Meeting proves that there is a cycle. Finding its start needs a second phase." } });
          let first = true;
          while (st.slow !== st.fast) {
            const o = [...new Set([to, st.meet, ...(n % 2 ? [to - 1] : to < n - 1 ? [to + 1] : []), to - 1])].slice(0, 3).sort((a, b) => a - b), q = first && o.length > 1 ? { q: { e: `One from A, one from ${L(st.meet)}, equally fast. Where will they meet this time?`, c: `One pointer from the head, one from ${L(st.meet)}, same speed. Where do they meet?` }, opts: o.map(L), a: o.indexOf(to), why: { e: `${L(to)} is the first post of the loop. Watch how both get there at the same time.`, c: `At the start of the cycle, ${L(to)}. The last step shows why.` } } : null;
            first = false; st.slow = nx(st.slow); st.fast = nx(st.fast); st.w2++;
            const left = to - st.w2;
            add([8, 9, 10], st, left ? `${st.w2 === 1 ? "One post each" : "Same speed, so nobody gets ahead"}. The walker still has ${posts(left)} to go to the loop.` : `The walker enters the loop, and the runner arrives at that very post.`, left ? `Both move one node. ${c("slow")} is ${steps(left)} away from the cycle.` : `Both arrive at ${L(st.slow)}, after ${steps(to)} each.`, q);
          }
          st.found = st.slow; const m = st.w / C;
          add([8, 11], st, to ? `The loop begins at ${L(to)}. At ${L(st.meet)}, the runner had gone ${st.w} posts more than the walker, ${m === 1 ? "exactly one lap" : `exactly ${m} laps`}. That's why ${posts(to)} from ${L(st.meet)} or from A lead to the same place. Press another post!` : `Both stand on A already, so the loop begins right there. The whole path is one loop. Press another post to change that.`,
            to ? `a = ${steps(to)} to the cycle, b = ${st.w - to} inside it. a + b = ${st.w} is ${m === 1 ? "one lap" : m + " laps"} of c = ${C}, so ${steps(to)} more from ${L(st.meet)} ${to === 1 ? "ends" : "end"} at ${L(to)}. O(n) time, O(1) space.` : `${c("slow")} and ${c("fast")} are both at the head, so the inner loop doesn't run. The whole list is the cycle, c = ${C}. O(n) time, O(1) space.`);
          return L(to);
        }
        add(ln, st, st.fast >= n ? `The runner runs out of posts. The walker is only at ${L(st.slow)}.` : inLoop ? `The runner is ${posts(st.gap)} behind the walker now. ${was === null ? "Both are in the loop, so the chase begins." : "One closer than before."}` : C && st.fast >= to && st.w > 0 ? (ahead++ ? "The runner goes round and round. Nobody is there to catch yet, because the walker is still on the way." : "The runner is in the loop already, without knowing it. The walker is still on the way.") : ["The runner is ahead. So far, this could be a path that ends or a loop.", "Still nothing new. If the path ends, the runner will find out first.", "In each round the runner gets 1 more post ahead. That alone doesn't prove anything."][Math.min(st.w, 3) - 1],
          st.fast >= n ? `${c("fast")} is None. The loop must check ${c("fast")} and ${c("fast.next")} before it takes two steps, or this would crash.` : inLoop ? `${c("fast")} has to catch up ${steps(st.gap)}. ${was === null ? "Both are in the cycle now." : "Each round takes 1 off the gap."}` : `${c("slow")} is at ${L(st.slow)}, ${c("fast")} at ${L(st.fast)}. ${C && st.fast >= to ? `${c("slow")} isn't in the cycle yet.` : "No sign of a cycle yet."}`, ask);
      }
      st.phase = 3;
      add([3, 12], st, `The path ends, so there is no loop. And the walker stands in the middle, because they went half as far. Press a post, and the last one leads back there.`, `${st.fast < n ? c("fast.next") : c("fast")} is None: no cycle, return None. ${c("slow")} is at the middle node, which helps to split a list in half. Press a node to make a cycle.`,
        { q: { e: "The runner has reached the end. What is special about the post where the walker is now?", c: "fast has reached the end. What is special about the node where slow is now?" }, opts: [{ e: "Nothing, it's chance", c: "Nothing, it's chance" }, { e: "A loop begins there", c: "A cycle starts there" }, { e: "It's the middle of the path", c: "It's the middle node" }], a: 2, why: { e: "The runner went twice as far, all the time.", c: "slow took half as many steps as fast." } });
      return null;
    },
    draw(s, { inp: { n, to }, code }) {
      const P = lay(n, to), C = to < 0 ? 0 : n - to, who = (k, i, side) => { const [x, y, a, b] = P[i], d = i === s.found ? 33 : 27; return { k, x: x + a * d - b * side, y: y + b * d + a * side, r: 10, v: code ? (k === "W" ? "s" : "f") : k, cls: k === "W" ? "seen" : "on" }; };
      const both = s.slow === s.fast && (s.meet !== null || s.found !== null), nodes = Array.from({ length: n }, (_, i) => ({ k: "p" + i, x: P[i][0], y: P[i][1], r: 15, v: L(i), tap: "p" + i, lbl: i === to ? `${L(i)}: the last post leads here, press to let the path end` : `Let the last post lead to ${L(i)}`, cls: i === s.found || (s.phase === 3 && i === s.slow) ? "ok" : i === s.meet && s.found === null ? "wait" : "" }));
      if (!C) nodes.push({ k: "end", x: P[n][0], y: P[n][1], r: 15, v: "", lbl: "The end", cls: "dim" });
      return [
        { t: "graph", h: P.h, mw: 480, cap: code ? "s = slow, f = fast" + (C ? "" : ", empty circle = None") : "W = walker, R = runner" + (C ? "" : ", empty circle = the end"), alt: "The path, post by post", nodes: [...nodes, who("W", s.slow, 11), who("R", s.fast, -11)],
          edges: Array.from({ length: n }, (_, i) => { const b = i < n - 1 ? "p" + (i + 1) : C ? "p" + to : "end"; return { k: i === n - 1 ? "last" : "e" + i, a: "p" + i, b, dir: true, bend: C === 2 && i >= to ? 16 : undefined, cls: i === n - 1 ? "wait" : "" }; }) },
        { t: "vars", items: s.phase === 2 ? [[code ? "slow" : "Walker, from A", code ? L(s.slow) : posts(s.w2)], [code ? "fast" : `Runner, from ${L(s.meet)}`, code ? L(s.fast) : posts(s.w2)], ...(s.found !== null ? [[code ? "return" : "The loop begins at", L(s.found), "ok"]] : [])]
          : [[code ? "slow" : "Walker went", code ? L(s.slow) : posts(s.w)], [code ? "fast" : "Runner went", code ? (s.fast >= n ? "None" : L(s.fast)) : posts(Math.min(2 * s.w, C ? 2 * s.w : n))], [code ? "gap in the cycle" : "Behind by", s.gap === null ? "-" : both ? 0 : s.gap, both ? "ok" : s.gap === null ? "" : "on"]] },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.to = i === inp.to ? -1 : i; return { inp }; },
    goals: [
      { n: { e: "Let the path end, and find out which post is in its middle", c: "Remove the cycle and find the middle node" }, ok: x => x.end && x.inp.to < 0, by: { inp: { n: 9, to: -1 } } },
      { n: { e: "Make them meet exactly where the loop begins, but not at A", c: "Make the meeting point the cycle's start, with a tail of 1 or more" }, ok: x => x.end && x.inp.to > 0 && x.s.meet === x.inp.to, by: { inp: { n: 8, to: 4 } } },
      { n: { e: "Make the walker go 10 posts or more before the runner catches them", c: "Make the first meeting take 10 rounds or more" }, ok: x => x.end && x.s.meet !== null && x.s.w >= 10, by: { inp: { n: 12, to: 2 } } },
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
    add([2, 3], s, `${quiz === "first" ? `Take any hotel, say $${p}.` : `$${p} is the hotel to compare with.`} ${n === 1 ? "It's the only one left." : `Now look at each of the ${n} hotels still in play: is it cheaper or more expensive?`}`, `${c("p")} = ${p} is the pivot. The ${n} ${n === 1 ? "price" : "prices"} still in ${c("a")} will be compared with it.`);
    const old = s.lo; s.row.splice(old, n, ...L, ...S, ...M); s.parts = [L, S, M]; s.looks += n;
    const alone = n === S.length;
    add([4, 5, 6], s, alone ? n === 1 ? "There is nothing left to compare it with, so this must be the one." : `All of them cost $${p}. No matter which one you take, the price is right.` : `${are(L.length, "cheaper").replace("none", "None")}, ${are(M.length, "more expensive")}. Nobody sorted these groups, but $${p} already stands in its right place for good.`, alone ? `${c("less")} and ${c("more")} are empty, ${c("same")} has ${n}. So the answer can only be ${p}.` : `${c("less")} has ${L.length}, ${c("same")} has ${S.length}, ${c("more")} has ${M.length}. Neither side is sorted, and yet the pivot is at its final position.`);
    const e = k + 1, skip = L.length + S.length; let ask = null;
    if (k < L.length) {
      if (quiz) ask = { q: { e: `You look for the ${cheap(e)} of these ${n}. ${are(L.length, "cheaper")} than $${p}. Which hotels can you forget?`, c: `${c("k")} is ${k} and ${c("len(less)")} is ${L.length}. Which part can still hold the answer?` }, opts: [{ e: `Only $${p}`, c: "less and more" }, { e: "The cheaper ones", c: "more" }, { e: `$${p} and the more expensive ones`, c: "less" }], a: 2, why: { e: L.length === 1 ? `Only one hotel is cheaper than $${p}, so it must be the cheapest.` : `The ${L.length} cheapest are all on the cheap side, so the ${cheap(e)} is there too.`, c: L.length === 1 ? `Position 0 belongs to ${c("less")}, and that is ${c("k")}.` : `Positions 0 to ${L.length - 1} belong to ${c("less")}, and ${k} is one of them.` } };
      s.live = L; s.p = null; s.parts = null;
      add([7, 8], s, `${L.length === 1 ? "The only cheaper hotel must be the one." : `The ${cheap(e)} must be among the ${L.length} cheaper ones.`} ${n - L.length} ${n - L.length === 1 ? "hotel drops" : "hotels drop"} out, and nobody ever compares ${n - L.length === 1 ? "it" : "them"} again.${goOn}`, `${k} &lt; ${L.length}, so the answer is in ${c("less")}. ${c("k")} stays ${k}, and ${n - L.length} ${n - L.length === 1 ? "price is" : "prices are"} thrown away unsorted.${next ? " Press the next pivot." : ""}`, ask);
    } else if (k < skip) {
      s.live = []; s.p = null; s.parts = null; s.won = at; const so = sortLooks(a), all = s.lo + e, plain = a.length < 5 || s.rounds === 1;
      add([7, 9, 10], s, `$${p} is the ${cheap(all)} of all ${a.length}. That took ${s.looks} looks, and sorting them all takes ${so}. ${s.looks < so ? "Search again and pick badly on purpose." : s.looks === so && !plain ? "That's no better than sorting. Search again with other picks." : plain ? "For a list like this, sorting is just as quick. Type more prices." : "Bad picks are expensive. Search again and pick better."}`, `${c("k")} = ${k} falls on the pivot, so return ${p}. ${s.looks} looks against ${so} comparisons in a merge sort. ${s.looks < so ? "" : plain ? "For a list like this, sorting is just as quick. " : "A pivot near the edge removes too little. "}Search again with other pivots.`);
    } else {
      const nk = k - skip;
      if (quiz) { const o = [...new Set([nk + 1, e, nk || e + 1, e + 1])].slice(0, 3).sort((x, y) => x - y); ask = { q: { e: `You look for the ${cheap(e)}. ${skip === 1 ? `$${p} drops` : `${skip} cheaper hotels drop`} out. Which one do you look for among the rest?`, c: `${skip} ${skip === 1 ? "price leaves" : "prices leave"} on the left. ${c("k")} was ${k}. What is it in ${c("more")}?` }, opts: o.map(v => ({ e: "The " + cheap(v), c: String(v - 1) })), a: o.indexOf(nk + 1), why: { e: `${skip === 1 ? "One cheaper hotel is" : skip + " cheaper hotels are"} gone, so you have to count ${skip} fewer.`, c: `${skip} smaller ${skip === 1 ? "item is" : "items are"} no longer in the list, so positions shift: ${k} - ${skip} = ${nk}.` } }; }
      s.live = M; s.lo = old + skip; s.k = nk; s.p = null; s.parts = null;
      add([7, 9, 12, 13], s, `It's on the more expensive side. ${skip === 1 ? "Only one hotel drops" : skip + " hotels drop"} out${M.length > 4 && skip === 1 ? ": a poor choice, almost everything is still in play" : ""}. ${M.length === 1 ? "The last one left must be it." : `You now look for the ${cheap(nk + 1)} of ${M.length}.`}${goOn}`, `${c("k")} is past ${c("less")} and ${c("same")}, so go on in ${c("more")}. ${skip} smaller ${skip === 1 ? "price is" : "prices are"} gone, so ${c("k")} becomes ${k} - ${skip} = ${nk}.${next ? " Press the next pivot." : ""}`, ask);
    }
  }
  const mid = s => s.live[s.live.length >> 1];
  const start = (a, k, add, again) => { const s = fresh(a, k); add(null, s, `You see ${a.length} hotels. Which is the ${cheap(k)}? ${again ? "Press the hotel you want to compare the others with." : "Sorting all of them would work, but you only need one. Press any hotel, or follow the example."}`, `Find the item that would be at position ${c("k")} = ${k - 1} if ${c("a")} were sorted. ${again ? "Press a price: you are <code>random.choice</code> now." : "Sorting would answer that, and a lot that nobody asked. Press any price to use it as the pivot."}`); return s; };
  // plays the learner's presses again and gives the picks of every search, for the check in Python
  const quiet = () => {}, searches = ({ a, k }, acts) => {
    const all = []; let s, now; const go = at => { now.push([s.live.indexOf(at), s.live.length]); round(a, s, at, quiet); }, begin = () => { s = fresh(a, k); all.push(now = []); };
    begin(); go(0); while (s.won === null && (s.rounds < 2 || s.live.length === 1)) go(mid(s));
    for (const x of acts) { if (x === "again") begin(); else if (x === "all") while (s.won === null) go(mid(s)); else if (x[0] === "n") { if (s.rounds) begin(); go(+x.slice(1)); } else go(x === "mid" ? mid(s) : +x.slice(1)); }
    return all;
  };
  const LIST = [52, 95, 71, 120, 64, 88, 143, 79, 105], BAD = ["again", "c6", "c3", "c8", "c1", "c5", "c7", "c0", "c4", "c2"];

  PLAY({
    id: "dsa.quickselect",
    name: { e: "Which hotel is the third cheapest?", c: "Quickselect: the k-th smallest without sorting" },
    story: { e: "A booking site shows prices in no order. The two cheapest look too good to be true, so you want the third. Compare all of them with <b>one</b> hotel, and forget every hotel that can't be the one.", c: "Like quicksort, but going on with <b>one side only</b>. After a split, the pivot stands at its final position, and that tells you which side holds position k." },
    start: { a: LIST, k: 3 },
    inputs: [
      { k: "k", n: { e: "I look for the", c: "k (from 0)" }, t: "range", min: 1, max: 9, fmt: (v, code) => code ? String(v - 1) : cheap(v) },
      { k: "a", n: { e: "Prices for a night", c: "a" }, t: "list", max: 50 },
    ],
    fix(n) { n.k = Math.max(1, Math.min(n.k, n.a.length || 1)); return n; },
    check: ({ a }) => a.length < 3 || a.length > 9 ? "Give 3 to 9 prices, so that they fit in one row." : a.some(x => !Number.isInteger(x) || x < 1 || x > 999) ? "Use whole prices from 1 to 999, with commas between them." : "",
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
      while (s.won === null && (s.rounds < 2 || s.live.length === 1)) round(a, s, mid(s), add, true);
      if (s.won === null) add(null, s, `Your turn. ${s.live.length} hotels are still in play, and you look for the ${cheap(s.k + 1)} of them. Press one of them.`, `Your turn: ${c("a")} has ${s.live.length} prices, and ${c("k")} is ${s.k}. Press one to be the next pivot.`);
      return a.slice().sort((x, y) => x - y)[k - 1];
    },
    acts: s => s.won !== null ? [{ k: "again", n: "Search again", ic: "repeat" }] : [{ k: "mid", n: "Middle one", ic: "target" }, { k: "all", n: "Finish for me", ic: "play" }],
    act(s, key, add, { a, k }) {
      if (key === "again") { start(a, k, add, true); return; }
      if (key[0] === "n") { round(a, fresh(a, k), +key.slice(1), add, false, true); return; }   // a new search with this hotel first
      if (s.won !== null) return;
      if (key === "all") { while (s.won === null) round(a, s, mid(s), add); return; }
      const at = key === "mid" ? mid(s) : +key.slice(1); if (s.live.includes(at)) round(a, s, at, add, false, true);
    },
    tap(k, s, inp) { if (k[0] === "k") { inp.k = +k.slice(1); return { inp }; } return { act: k[0] === "n" || s.live.includes(+k.slice(1)) ? k : "n" + k.slice(1) }; },
    draw(s, { inp: { a, k }, code }) {
      const n = a.length, X = i => 180 - n * 20 + 20 + i * 40, part = i => s.parts ? s.parts.findIndex(q => q.includes(i)) : -1, need = sortLooks(a);
      return [
        { t: "graph", h: 160, mw: 540, cap: code ? "less is lower, more is higher, thrown away is pale" : "Cheaper: down. More expensive: up.", alt: "The prices in a row, with places below", nodes: [
          ...s.row.map((id, i) => { const q = part(id), live = s.live.includes(id); return { k: "h" + id, x: X(i), y: id === s.p && !s.parts ? 26 : q === 0 ? 92 : q === 2 ? 26 : 59, v: a[id], box: true, bw: 36, tap: live ? (s.rounds ? "c" : "n") + id : undefined, lbl: `${a[id]}: compare the others with this one`, cls: id === s.won ? "ok" : id === s.p ? "on" : q === 1 ? "on" : !live ? "dim" : q >= 0 ? "seen" : "" }; }),
          ...a.map((_, i) => ({ k: "s" + i, x: X(i), y: 142, r: 15, v: code ? i : i + 1, tap: "k" + (i + 1), lbl: code ? `Set k to ${i}` : `Look for the ${cheap(i + 1)}`, cls: i === k - 1 ? "wait" : "" })),
        ], edges: [] },
        { t: "vars", half: true, cap: code ? "Now" : "What you are doing", items: code ? [["k", s.k], ["len(a)", s.live.length], ["p", s.p === null ? "-" : a[s.p], s.p === null ? "" : "on"]] : s.won !== null ? [["Found", "$" + a[s.won], "ok"]] : [["Look for", cheap(s.k + 1)], ["Still in play", s.live.length]] },
        { t: "bars", half: true, cap: code ? "Items looked at, and what a sort needs" : "Looks at a price", max: Math.max(n * (n + 1) / 2, need), items: [{ k: "me", n: code ? "quickselect" : "So far", v: s.looks, cls: s.looks > need ? "bad" : "on" }, { k: "so", n: code ? "merge sort" : "Sorting", v: need }] },
      ];
    },
    goals: [
      { n: { e: "Find the hotel with fewer looks than sorting needs", c: "Find it with fewer looks than the merge sort" }, ok: x => x.s.won !== null && x.s.looks < sortLooks(x.inp.a) && x.inp.a.length > 6, by: { acts: ["again", "c2"] } },
      { n: { e: "Be as unlucky as you can: 40 looks or more", c: "Force the O(n²) case: 40 looks or more" }, ok: x => x.s.won !== null && x.s.looks >= 40, by: { acts: BAD } },
      { n: { e: "Choose place 5 and find the middle hotel of 9 in two rounds or fewer", c: "Set k to 4 and find the median of 9 in two rounds or fewer" }, ok: x => x.s.won !== null && x.inp.a.length === 9 && x.inp.k === 5 && x.s.rounds <= 2, by: { inp: { a: LIST, k: 5 }, acts: ["again", "c5"] } },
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
