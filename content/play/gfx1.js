// ==== gfx.pipeline ====
// The graphics pipeline with a z-buffer: three triangles become squares with a distance each, so that any order of drawing gives the same picture.
(() => {
  const W = 10, H = 7, ZOOM = 6, EYE = 20, co = t => `<code>${t}</code>`, Cap = t => t[0].toUpperCase() + t.slice(1), cnt = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  // corners in metres: x to the right, y up from the water, z away from you
  const SHAPE = { iceberg: [[-40, -16], [34, -16], [-5, 39]], sail: [[-36, 0], [12, 0], [-10, 38]] };
  const SEA = [[-200, 0, 150], [200, 0, 150], [0, 0, 8]], MOUNTAIN = [[-60, 0, 200], [190, 0, 200], [75, 95, 200]];
  const triOf = (name, inp) => name === "sea" ? SEA : name === "mountain" ? MOUNTAIN : SHAPE[inp.what].map(p => [...p, inp.far]);
  // ---------- the algorithm, as in the Python code ----------
  const toScreen = ([x, y, z]) => [5 + ZOOM * x / z, 2.5 - ZOOM * (y - EYE) / z];
  const edge = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  function squares(tri) {   // every square whose middle lies inside, with its distance
    const [a, b, c] = tri.map(toScreen), out = [];
    for (let row = 0; row < H; row++) for (let col = 0; col < W; col++) {
      const p = [col + .5, row + .5], w = [edge(b, c, p), edge(c, a, p), edge(a, b, p)];
      if (Math.min(...w) < 0 && Math.max(...w) > 0) continue;
      out.push({ row, col, z: (w[0] + w[1] + w[2]) / (w[0] / tri[0][2] + w[1] / tri[1][2] + w[2] / tri[2][2]) });
    }
    return out;
  }
  const empty = () => ({ frame: Array.from({ length: H }, () => Array(W).fill("sky")), depth: Array.from({ length: H }, () => Array(W).fill(null)) });
  function drawOne(s, name, inp, test) {   // one draw call: what goes up, what it covers, where the old note stays
    const up = [], kept = [];
    for (const q of squares(triOf(name, inp))) {
      const old = s.frame[q.row][q.col], z = s.depth[q.row][q.col], hit = { ...q, old, oldZ: z };
      if (!test || z === null || q.z < z) { s.frame[q.row][q.col] = name; s.depth[q.row][q.col] = q.z; up.push(hit); } else kept.push(hit);
    }
    return { up, kept };
  }
  const things = inp => [inp.what, "sea", "mountain"], ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const orderOf = inp => inp.order.map(k => k === "it" ? inp.what : k);
  function whole(inp, order, test) { const s = empty(); let notes = 0, covered = 0; for (const k of order) { const r = drawOne(s, k, inp, test); notes += r.up.length; covered += r.up.filter(q => q.old !== "sky").length; } return { ...s, notes, covered }; }
  const wrongIn = (s, inp, names) => { const t = whole(inp, names, true), L = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (s.frame[y][x] !== t.frame[y][x]) L.push([y, x]); return L; };
  const canFix = inp => ORDERS.some(o => !wrongIn(whole(inp, o.map(i => things(inp)[i]), false), inp, things(inp)).length);
  // ---------- words ----------
  const NAME = { iceberg: "iceberg", sail: "sail", sea: "sea", mountain: "mountain" }, the = k => "the " + NAME[k], r0 = z => Math.round(z), list = L => L.length < 2 ? String(L[0]) : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], uniq = L => [...new Set(L)];
  const zs = (L, f = q => q.z) => uniq(L.map(q => r0(f(q)))).sort((a, b) => b - a), WHEN = ["first", "next", "last"], are = L => L.length > 2 ? "are all" : L.length > 1 ? "are both" : "is";
  // every comparison with its result, as the program makes it: "120 < 50 and 60 < 50 are False". tag: with <code>, for sentences (not for options)
  const cmp = (A, B, yes, tag) => { const L = A.flatMap(a => B.map(b => tag ? co(`${a} &lt; ${b}`) : `${a} &lt; ${b}`)); return `${list(L)} ${L.length > 1 ? "are" : "is"} ${yes ? "True" : "False"}`; };

  PLAY({
    id: "gfx.pipeline",
    name: inp => { const [a, b] = orderOf(inp); return { e: `First ${the(a)}, then ${the(b)}. Who hides whom?`, c: inp.rule === "near" ? "Three triangles, one z-buffer: the nearest wins" : "Three triangles, no depth test: the last one wins" }; },
    story: { e: "Three friends make one picture from sticky notes. Each knows only their own thing, and they come at different times.", c: "A tiny renderer draws three triangles on 10 x 7 pixels: corners, covered pixels, depth test, colour." },
    task: ({ rule }) => rule === "near" ? { e: "See who hides whom. Then press a thing to let it come last, and try the other rule.", c: "See which pixels win. Then press a triangle to draw it last, and switch the depth test off." } : { e: "See what goes wrong. Then press a thing to let it come last: can you repair the picture?", c: "See what goes wrong. Then press a triangle to draw it last: can you repair the picture?" },
    press: { e: "Press a thing to let it come last. Press a rule to choose which note wins.", c: "Press a triangle to draw it last. Press True or False to switch the depth test." },
    watch: ({ rule }) => rule === "near" ? { e: "The numbers: when does a new note cover an old one, and when does it stay away?", c: "The numbers in the pixels: when does a new z replace the old one, and when not?" } : { e: "Which squares show something that should be hidden behind another thing.", c: "Which pixels show a surface that should be hidden behind another one." },
    got: inp => inp.rule === "near" ? { e: "Nobody had to say who comes first. Every square was decided on its own, by two numbers: the one on the new note and the one that hangs there. So any order gives the same picture.", c: "The order of the draw calls doesn't change the picture, because each pixel keeps the smallest <code>z</code> so far. That takes one stored number for each pixel, the z-buffer, and no sorting." }
      : canFix(inp) ? { e: "Without the numbers, the order decides: far things have to come first. That works only as long as nothing is in front of another thing and behind it at the same time.", c: "Without a depth test, the draw order decides: far to near. That fails when surfaces cross or overlap in a circle. A z-buffer needs no order at all." }
        : { e: `Without the numbers, the last note wins. Another order only moves the mistakes: the ${inp.what} is in front of the far water and behind the near water, and no order can show both.`, c: `Without a depth test, the last draw call wins. The ${inp.what} is in front of the far water and behind the near water. No draw order can show both, but one depth value per pixel can.` },
    quiz: { q: { e: "The sea now has a hundred times as many squares. A hundred friends share them out and all stick at once. What else do they have to tell each other?", c: "A GPU tests thousands of pixels at the same moment. What does one pixel have to know about the others?" },
      opts: [{ e: "Nothing: each square is decided on its own", c: "Nothing: each pixel is decided on its own" }, { e: "When a square is done, so that the next can start", c: "Whether the pixel before it is done" }, { e: "Which numbers their neighbours have written", c: "Which depth the pixels next to it have" }], a: 0,
      why: { e: "To decide, you need only two numbers: the new one and the one that hangs on this square. That's why a graphics card can do so many squares at the same moment.", c: "The depth test compares the new z with the z stored for this one pixel. No pixel waits for another, and that's why a GPU can do so many at once." } },
    start: { order: ["it", "sea", "mountain"], what: "iceberg", far: 50, rule: "near" },
    inputs: [
      { k: "what", n: { e: "In the sea is", c: "The first triangle" }, t: "pick", opts: [["iceberg", { e: "an iceberg", c: "iceberg" }], ["sail", { e: "a yellow sail", c: "sail" }]] },
      { k: "far", n: { e: "How far away it is", c: "Its z" }, t: "pick", num: true, opts: [25, 35, 50, 90].map(v => [v, { e: v + " m", c: String(v) }]) },
      { k: "rule", n: { e: "Which note wins", c: "depth_test" }, t: "pick", opts: [["near", { e: "The smaller number", c: "True" }], ["last", { e: "The last one", c: "False" }]] },
    ],
    tries: [
      { n: { e: "The sea comes first", c: "Draw the sea first" }, inp: { order: ["sea", "it", "mountain"], what: "iceberg", far: 50, rule: "near" } },
      { n: { e: "Nobody looks at the numbers", c: "No depth test" }, inp: { order: ["it", "sea", "mountain"], what: "iceberg", far: 50, rule: "last" } },
      { n: { e: "No numbers, but far things first", c: "No depth test, far to near" }, inp: { order: ["mountain", "sea", "it"], what: "iceberg", far: 50, rule: "last" } },
      { n: { e: "The iceberg is further away", c: "The iceberg at z = 90" }, inp: { order: ["it", "sea", "mountain"], what: "iceberg", far: 90, rule: "near" } },
    ],
    random(r) { const w = L => L[Math.floor(r() * L.length)], t = ["it", "sea", "mountain"]; return { order: w(ORDERS).map(i => t[i]), what: r() < .65 ? "iceberg" : "sail", far: w([25, 35, 50, 50, 90]), rule: r() < .6 ? "near" : "last" }; },
    hint: { e: "You change the order in the picture. If no order helps, change what is in the sea, or how far away it is.", c: "You change the draw order in the picture. If no order helps, change the first triangle or its z." },
    code: inp => `from itertools import product
from math import inf

W, H, ZOOM, EYE = 10, 7, 6, 20    # you look from 20 m up
THINGS = {                        # corners: x, y, z in metres
    "${inp.what}": [${SHAPE[inp.what].map(p => `(${p.join(", ")}, ${inp.far})`).join(", ")}],
    "sea": [${SEA.map(p => `(${p.join(", ")})`).join(", ")}],
    "mountain": [${MOUNTAIN.map(p => `(${p.join(", ")})`).join(", ")}]}

def to_screen(x, y, z):           # the horizon is at row 2.5
    return W / 2 + ZOOM * x / z, 2.5 - ZOOM * (y - EYE) / z

def edge(a, b, p):                # which side of a-b is p on?
    return ((b[0] - a[0]) * (p[1] - a[1])
            - (b[1] - a[1]) * (p[0] - a[0]))

def render(order, depth_test):
    frame = [["sky"] * W for _ in range(H)]
    depth = [[inf] * W for _ in range(H)]
    writes = 0
    for name in order:            # one draw call each
        tri = THINGS[name]
        a, b, c = [to_screen(*corner) for corner in tri]
        for row, col in product(range(H), range(W)):
            p = col + 0.5, row + 0.5    # middle of the pixel
            w = edge(b, c, p), edge(c, a, p), edge(a, b, p)
            if min(w) < 0 < max(w):
                continue          # outside the triangle
            z = sum(w) / sum(k / v[2] for k, v in zip(w, tri))
            if not depth_test or z < depth[row][col]:
                frame[row][col], depth[row][col] = name, z
                writes += 1
    return frame, depth, writes`,
    run(inp, add) {
      const order = orderOf(inp), near = inp.rule === "near", s = { m: "start", n: -1, ...empty(), up: [], notes: 0, covered: 0, wrong: [] }, it = inp.what, asked = {};
      const once = (k, q) => asked[k] || !q ? null : (asked[k] = 1, q);
      add([18, 19, 20], s, `At first, the whole wall is sky. Three friends come one after another, and on every note they write how far away their thing is. ${near ? "The rule: only a smaller number may cover another note." : "But today nobody looks at the numbers: every note goes up."}`,
        `${co("frame")} has 10 x 7 pixels, all sky. ${co("depth")} is inf everywhere: nothing has been drawn yet. ${near ? `Three triangles wait in ${co("order")}, one draw call each.` : `${co("depth_test")} is False, so no distances will be compared.`}`);
      order.forEach((name, n) => {
        const tri = triOf(name, inp), cov = squares(tri), all = zs(cov), sea = name === "sea", far = all[0]; s.n = n;
        if (!n) {
          const outside = tri.map(toScreen).filter(([x, y]) => x < 0 || x > W || y < 0 || y > H).length;
          s.m = "corners"; s.up = [];
          add([21, 22, 23, 11], s, sea ? "The sea comes first. Only its three corners are worked out. They lie outside the wall, and that doesn't matter: the lines between them still say which squares are sea."
            : `${Cap(the(name))} comes first. Only its three corners are worked out${outside ? `, and ${["", "one of them lies", "two of them lie", "all of them lie"][outside]} outside the wall` : " and marked"}. The further away a thing is, the closer together its corners get: at ${2 * far} metres it would be half as wide.`,
          sea ? `${co("to_screen")} runs once for each corner, like a vertex shader. These three land outside the screen. That's fine: only pixels on the screen are filled.`
            : `${co("to_screen")} runs once for each corner, like a vertex shader. Dividing by ${co("z")} = ${far} is the <b>perspective divide</b>. It makes far things small: with twice the ${co("z")}, ${the(name)} would be half as wide.`);
          s.m = "squares";
          add([24, 25, 26, 14, 27, 29], s, `Now each square is checked: is its middle inside the three lines? For ${cov.length} squares it is. ${sea ? `The sea starts close to you and ends far away, so its notes get different numbers: ${list(all)}.` : `${Cap(the(name))} is ${far} metres away, so every note gets the number ${far}.`}`,
            `Rasterisation: ${co("edge")} says on which side of a line the middle of a pixel lies. The same side for all three lines means inside: ${cov.length} pixels. ${sea ? `The corners have different depths, so ${co("z")} is worked out for each pixel: from ${all[0]} to ${all[all.length - 1]}.` : `Here ${co("z")} is ${far} in all of them.`}`);
        } else {
          s.m = "squares"; s.up = [];
          add([21, 22, 23, 11, 24, 25, 26, 14, 27, 29], s, `${Cap(the(name))} comes ${WHEN[n]}: three corners, then ${cov.length} squares. ${sea ? `It starts close to you and ends far away, so its notes get different numbers: ${list(all)}.` : `It's ${far} metres away, so every note gets the number ${far}.`}`,
            `${n === 1 ? "Second" : "Third"} draw call: ${co(name)}, with ${cov.length} pixels inside. ${sea ? `Its corners have different depths, so ${co("z")} is worked out for each pixel: from ${all[0]} to ${all[all.length - 1]}.` : `${co("z")} is ${far} in all of them.`}`);
        }
        const before = s.frame.map(r => r.slice()), { up, kept } = drawOne(s, name, inp, near), over = up.filter(q => q.old !== "sky"), fresh = up.length - over.length;
        s.m = "up"; s.up = up.map(q => [q.row, q.col]); s.notes += up.length; s.covered += over.length; s.wrong = wrongIn(s, inp, order.slice(0, n + 1));
        const L = [...(up.length ? [30, 31, 32] : []), ...(kept.length ? [30] : [])], olds = uniq([...over, ...kept].map(q => q.old));
        // the question before a note may cover another one
        const meet = k => ({ o: over.filter(q => q.old === k).length, k: kept.filter(q => q.old === k).length }), other = olds.includes(it) ? it : olds.includes("sea") ? "sea" : olds[0];
        let Q = null;
        if (n && other) {
          const { o, k } = meet(other), a = o && k ? 2 : o ? 0 : 1, nr = kept.filter(q => q.old === other), ov = over.filter(q => q.old === other), A = zs(ov), B = zs(ov, q => q.oldZ), C = zs(nr), D = zs(nr, q => q.oldZ);
          if (near) Q = asked.meet ? once("free", kept.length && !over.length && fresh ? { q: { e: `${Cap(the(name))} comes last. How many of its ${cov.length} notes go up?`, c: `${co(name)} is drawn last. How many of its ${cov.length} pixels are written?`.replace(/<\/?code>/g, "") }, opts: [{ e: `All ${cov.length}: it came last`, c: `All ${cov.length}: it's drawn last` }, { e: `${fresh}: only those on free squares`, c: `${fresh}: only those that are still inf` }, { e: "None: it's too far away", c: "None: it's too far away" }], a: 1, why: { e: `${list(zs(kept))} ${are(zs(kept))} larger than the number that hangs there. So the notes that are there stay, and the free squares have nothing to compare with.`, c: `${cmp(zs(kept), zs(kept, q => q.oldZ), false)}, so those pixels stay as they are. Where depth is still inf, any z is smaller.` } } : null)
            : once("meet", { q: { e: `Some of ${the(name)}'s squares already show ${the(other)}. Which of the two do you see there afterwards?`, c: `Now ${name} covers pixels that hold ${other}. What does frame say there after the depth test?` }, opts: [{ e: `${Cap(the(name))}, in all of them`, c: `${name} in all of them` }, { e: `${Cap(the(other))}, in all of them`, c: `${other} in all of them` }, { e: `${Cap(the(name))} in some, ${the(other)} in others`, c: `${name} in some, ${other} in others` }], a,
              why: a === 2 ? { e: `Each square compares its own two numbers. ${list(A)} ${A.length > 1 ? "are" : "is"} smaller than ${list(B)}, so there ${the(name)} wins. ${list(C)} ${C.length > 1 ? "are" : "is"} larger than ${list(D)}, so there ${the(other)} stays.`, c: `Each pixel compares its own two depths. ${cmp(A, B, true)}, ${cmp(C, D, false)}. So one triangle can win in one pixel and lose in the next.` }
                : a === 0 ? { e: `${list(A)} is smaller than ${list(B)}, so ${the(name)} is nearer in every one of these squares.`, c: `${cmp(A, B, true)}, so ${name} is nearer in every one of these pixels.` } : { e: `${list(C)} ${are(C)} larger than ${list(D)}. So ${the(other)} is nearer in every one of these squares, and it doesn't matter who came first.`, c: `${cmp(C, D, false)}. So ${other} is nearer in every one of these pixels, and the draw order doesn't matter.` } });
          else Q = once("meet", { q: { e: `Nobody looks at the numbers. What happens to ${the(other)} where it meets ${the(name)}?`, c: `There is no depth test. What happens to ${other} where ${name} covers it?` }, opts: [{ e: "It stays where it's nearer", c: "It stays where its z is smaller" }, { e: "It disappears under the new notes", c: "It's overwritten in every one of them" }, { e: "It stays: it was there first", c: "It stays: it was drawn first" }], a: 1, why: { e: "Whoever comes last covers what hangs there. Without comparing, nobody can know that something nearer has just been covered.", c: "Without a comparison, every write goes through. The last draw call wins, near or far." } });
        }
        add(L, s, sayUp(name, n, { up, kept, over, fresh, cov }, s, near, it, "e"), sayUp(name, n, { up, kept, over, fresh, cov }, s, near, it, "c"), Q);
      });
      // the end: would another order change anything?
      const rev = whole(inp, order.slice().reverse(), near), wrong = s.wrong.length, vis = s.notes - s.covered, first = JSON.stringify(inp.order) === '["it","sea","mountain"]', fix = canFix(inp);
      s.m = "end"; s.up = [];
      const Q = near ? { q: { e: "Tomorrow they make this picture again, but they come in the opposite order. What will be different?", c: "The same three draw calls run again in reverse order. What will be different?" }, opts: [{ e: "Who hides whom", c: "Which surface is in front" }, { e: "Only how many notes they need", c: "Only the number of writes" }, { e: "Nothing at all", c: "Nothing at all" }], a: rev.notes === s.notes ? 2 : 1,
        why: { e: `At every square the smallest number wins, whenever it comes. ${rev.notes === s.notes ? `And this time they'd even need just as many notes: ${s.notes}.` : `But a note that is covered later was wasted: they'd need ${rev.notes} notes instead of ${s.notes}.`}`, c: `The smallest z wins in every pixel, whenever it's drawn. ${rev.notes === s.notes ? `Here even the number of writes is the same: ${s.notes}.` : `But a pixel that is overwritten later was painted for nothing: ${rev.notes} writes instead of ${s.notes}.`}` } }
        : wrong ? { q: { e: `${cnt(wrong, "square")} ${wrong === 1 ? "is" : "are"} wrong. Could the friends repair that just by coming in another order?`, c: `${cnt(wrong, "pixel")} ${wrong === 1 ? "is" : "are"} wrong. Would another draw order repair that?` }, opts: [{ e: "Yes: far things first, near things last", c: "Yes: draw from far to near" }, { e: "Yes: near things first, far things last", c: "Yes: draw from near to far" }, { e: "No, there's no order that works", c: "No, there's no order that works" }], a: fix ? 0 : 2,
          why: fix ? { e: `Here ${the(it)} is in front of everything it meets. So if it comes last, it covers only what it really hides.`, c: `Here ${it} is in front of everything it covers, so drawing it last is right. That's called the painter's algorithm.` } : { e: `${Cap(the(it))} is in front of the far water and behind the near water. If the sea comes later, it covers too much. If the sea comes earlier, it covers too little.`, c: `${Cap(it)} and sea cross each other: each is in front somewhere. Whichever is drawn last hides too much.` } } : null;
      add([33], s, near ? first ? `Done, and nobody had to say who comes when. ${s.notes} notes went up, ${s.covered ? `and ${s.covered} of them ${s.covered === 1 ? "is" : "are"} covered by now` : "and none of them got covered"}. Press a thing to let it come last: will the picture change?`
        : `At every square the smallest number wins, so every order gives exactly this picture. Only the paper differs: ${s.notes} notes this time, ${s.covered ? `and ${s.covered} of them ${s.covered === 1 ? "is" : "are"} covered by now` : "and none of them got covered"}. Press another thing or the other rule.`
        : wrong ? `${cnt(wrong, "square")} (red frame) ${wrong === 1 ? "shows" : "show"} something that should be hidden. Press a thing to let it come last. Does that repair the picture, or does it only move the mistakes?` : `No square is wrong this time, because the far things came first, and ${the(it)} is in front of everything it meets. Without the numbers, somebody has to know that beforehand.`,
        near ? `Every pixel holds the smallest ${co("z")} it was offered, so every draw order gives this picture. ${s.notes} writes for ${vis} pixels: ${s.covered ? `${s.covered} of them ${s.covered === 1 ? "was" : "were"} painted over later. That's <b>overdraw</b>` : "nothing was painted twice, so there is no <b>overdraw</b>"}.`
          : wrong ? `${cnt(wrong, "pixel")} (red frame) ${wrong === 1 ? "shows" : "show"} a surface that lies behind another one. The last write won, whatever its ${co("z")} was.` : `No pixel is wrong, because wherever two surfaces overlap here, the nearer one was drawn later. Drawing from far to near is called the <b>painter's algorithm</b>. It fails when surfaces cross or overlap in a circle.`, Q);
      return [s.frame, s.depth, s.notes];
    },
    draw(s, { inp, code: C, end }) { return board(s, inp, C, end); },
    tap(k, s, inp) { if (k[0] === "r") { if (inp.rule === k.slice(1)) return null; inp.rule = k.slice(1); } else inp.order = [...inp.order.filter(x => x !== k.slice(1)), k.slice(1)]; return { inp }; },
    goals: [
      { n: { e: "Finish the picture with \"Smaller number wins\", so that no note is covered by another", c: "With the depth test: finish the picture without any overdraw" }, ok: x => x.end && x.inp.rule === "near" && x.s.covered === 0, by: { inp: { order: ["it", "sea", "mountain"], what: "sail", far: 50, rule: "near" } } },
      { n: { e: "Finish the picture with \"Last note wins\", without one wrong square", c: "Without the depth test: finish the picture without one wrong pixel" }, ok: x => x.end && x.inp.rule === "last" && !x.s.wrong.length, by: { inp: { order: ["mountain", "sea", "it"], what: "sail", far: 50, rule: "last" } } },
    ],
    think: ["Does the result depend on who comes first? Then store the reason together with the result. Here that's <b>one number for each square</b>.", "Ask of every stage how often it runs: once for each corner, or once for each covered pixel? That tells you what gets slow.", "Near things first saves work, because what they hide needn't be painted any more. It's never needed to get the picture right.", "See-through things are the exception. They have to be mixed, so they need an order again: from far to near."],
    life: ["Gluing a paper collage: first the far things, then the near ones. That works until one piece should lie over another and under it at the same time.", "A flat map is built in layers: the land at the bottom, then the roads, then the names. That order is always the same, so nobody has to compare distances.", "Some phones measure or guess a distance for every pixel of a photo. Then they can blur only what is far away."],
    map: [["A square on the wall", "A pixel"], ["The colour of its note", "<code>frame[row][col]</code>"], ["The number on its note", "<code>depth[row][col]</code>, the z-buffer"], ["A friend comes and does one thing", "One draw call"], ["Working out the three corners", "<code>to_screen</code>: vertex shader and perspective divide"], ["Is the middle of the square inside the three lines?", "Rasterisation with <code>edge</code>"], ["Only a smaller number may cover a note", "The depth test: <code>z &lt; depth[row][col]</code>"], ["Notes that get covered later", "Overdraw"]],
    limit: "Here every thing is a single triangle in one colour. In a game, one draw call often draws thousands of triangles, and a fragment shader works out the colour of each pixel. Graphics cards usually compare the distances before that, so that hidden pixels cost less. They divide by the distance after the vertex shader, as a step of its own, and a z-buffer doesn't hold metres, but usually a number between 0 and 1. The sizes here are invented, and a real iceberg hides much more of itself under water.",
    tol: 1e-6,
    py: inp => `frame, depth, writes = render(${JSON.stringify(orderOf(inp))}, ${inp.rule === "near" ? "True" : "False"})
RESULT = [frame, [[None if z == inf else z for z in r] for r in depth], writes]`,
  });

  // what happens when the notes of one thing go up
  function sayUp(name, n, { up, kept, over, fresh, cov }, s, near, it, v) {
    const e = v === "e", N = the(name), wrong = s.wrong.length, z = zs(cov)[0];
    if (!n) return near ? e ? `Nothing hangs there yet, so nothing can be nearer: all ${up.length} notes go up. From now on, each of these squares also remembers a distance.` : `Each covered pixel is a <b>fragment</b>. A fragment shader would now work out its colour, here it's just the name. ${name === "sea" ? "Every z" : z} is smaller than inf, so all ${up.length} pass the depth test.`
      : e ? `All ${up.length} notes go up. The numbers are on them, but nobody will look at them.` : `Each covered pixel is a <b>fragment</b>. A fragment shader would now work out its colour, here it's just the name. ${co("depth_test")} is False, so all ${up.length} are written.`;
    if (!near) return e ? `All ${up.length} notes go up, whatever hangs there. ${wrong ? `Now ${cnt(wrong, "square")} (red frame) ${wrong === 1 ? "shows" : "show"} something that should be hidden.` : over.length ? `This time that's right: ${N} is in front of everything it covers.` : "All these squares were free, so no harm is done."}`
      : `All ${up.length} pixels are written, whatever ${co("depth")} says. ${wrong ? `Now ${cnt(wrong, "pixel")} (red frame) ${wrong === 1 ? "shows" : "show"} a surface that should be hidden.` : over.length ? `This time that's right: ${co(name)} is in front of everything it covers.` : "They were all still free, so no harm is done."}`;
    if (!over.length && !kept.length) return e ? `All ${up.length} squares are free, so there's nothing to compare: all the notes go up.` : `All ${up.length} pixels still hold inf, so every one of them passes the depth test.`;
    const oS = over.filter(q => q.old === "sea"), kS = kept.filter(q => q.old === "sea"), oM = over.filter(q => q.old === "mountain"), kI = kept.filter(q => q.old === it), oI = over.filter(q => q.old === it), I = the(it);
    if (name === "sea") {   // the sea meets what stands in it
      const hi = list(zs(kI)), lo = list(zs(oI)), far = kI.length ? r0(kI[0].oldZ) : r0(oI[0].oldZ);
      return kI.length && oI.length ? e ? `Further up, the sea's ${hi} ${zs(kI).length > 1 ? "are" : "is"} larger than ${far}: ${I} stays. Further down, ${lo} ${zs(oI).length > 1 ? "are" : "is"} smaller: the sea covers it. That's why ${I} now stands <b>in</b> the water.`
        : `Further up, ${cmp(zs(kI), [far], false, true)}: ${co(it)} stays. Further down, ${cmp(zs(oI), [far], true, true)}: the sea overwrites it. The same triangle wins in one pixel and loses in the next.`
        : e ? `Where the sea meets ${I}, its numbers are all larger than ${far}. So ${kI.length} squares keep ${I}, and only the free ones get a sea note.` : `Wherever the two meet, ${co(`z &lt; ${far}`)} is False. So ${kI.length} pixels keep ${co(it)}, and only the free ones take the sea.`;
    }
    if (name === "mountain") return e ? `${z} is larger than ${r0(kI[0].oldZ)}. So where ${I} hangs, ${cnt(kI.length, "square")} ${kI.length === 1 ? "keeps its note" : "keep their notes"}. The mountain gets the ${fresh} free ones, and so it stands <b>behind</b> ${I}.` : `${co(`${z} &lt; ${r0(kI[0].oldZ)}`)} is False, so ${cnt(kI.length, "pixel")} ${kI.length === 1 ? "keeps" : "keep"} ${co(it)}. The other ${fresh} still held inf and take the mountain.`;
    // the iceberg or the sail meets the mountain, the sea, or both
    const beats = [...(oM.length ? [e ? "the mountain's 200" : "200"] : []), ...(oS.length ? [e ? `the sea's ${list(zs(oS, q => q.oldZ))}` : list(zs(oS, q => q.oldZ))] : [])], loses = zs(kS, q => q.oldZ);
    return e ? `${z} is smaller than ${list(beats)}, so there ${I} covers what hangs there. ${loses.length ? `Further down, the sea's ${list(loses)} ${loses.length > 1 ? "are" : "is"} smaller, and no note goes up. That's why ${I} now stands <b>in</b> the water.` : "Nothing nearer hangs anywhere, so all its notes go up."}`
      : `${cmp([z], [...(oM.length ? [200] : []), ...zs(oS, q => q.oldZ)], true, true)}, so ${co(it)} overwrites ${cnt(over.length, "pixel")}. ${loses.length ? `Further down, ${cmp([z], loses, false, true)}: the water is nearer, and ${kept.length} pixels stay as they are.` : "Nothing nearer is stored anywhere, so all its pixels are written."}`;
  }

  // ---------- the picture ----------
  const A = 30, Y0 = 17, PAINT = { iceberg: "color-mix(in srgb, #ffffff 38%, var(--card))", sail: "color-mix(in srgb, #f5a300 62%, var(--card))", sea: "color-mix(in srgb, #1f86d8 72%, var(--card))", mountain: "color-mix(in srgb, #3c9450 66%, var(--card))" }, SKY = "color-mix(in srgb, #58b0ff 24%, var(--card))";
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  // a box whose hand ("can be pressed") sits in the upper right corner: that corner is repeated, so the middle of all points lies there
  const button = (x, y, w, h) => { const q = rect(x, y, w, h); return [q[0], ...Array(60).fill(q[1]), q[2], q[3]]; };
  // many squares as one shape: from a fixed point to each square, around it and back again, so that nothing is filled in between
  const many = (L, g) => L.flatMap(([r, c]) => { const q = rect(c * A + g, Y0 + r * A + g, A - 2 * g, A - 2 * g); return [[0, Y0], ...q, q[0], [0, Y0]]; });
  const runs = L => { const out = [], has = new Set(L.map(p => p.join())); for (const [r, c] of L) if (!has.has([r, c - 1].join())) { let k = c; while (has.has([r, k + 1].join())) k++; out.push([r, c, k - c + 1]); } return out; };
  // cut a shape off at the border of the wall
  const clip = (P, x0, y0, x1, y1) => [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]].reduce((L, [d, v, s]) => { const out = []; L.forEach((p, i) => { const q = L[(i + 1) % L.length], a = (p[d] - v) * s >= 0, b = (q[d] - v) * s >= 0; if (a) out.push(p); if (a !== b) { const t = (v - p[d]) / (q[d] - p[d]); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } }); return out; }, P);
  function board(s, inp, C, end) {
    const order = orderOf(inp), near = inp.rule === "near", now = order[s.n], shapes = [], g = C ? .5 : 1.6, cells = k => { const L = []; s.frame.forEach((r, y) => r.forEach((v, x) => { if (v === k) L.push([y, x]); })); return L; };
    shapes.push({ s: "poly", k: "wall", pts: rect(0, Y0, W * A, H * A), fill: SKY, line: "var(--inbd)" });
    let net = [[0, Y0]]; for (let x = 1; x < W; x++) net.push([x * A, Y0], [x * A, Y0 + H * A], [x * A, Y0]); net.push([W * A, Y0]); for (let y = 1; y < H; y++) net.push([W * A, Y0 + y * A], [0, Y0 + y * A], [W * A, Y0 + y * A]); shapes.push({ s: "poly", k: "net", pts: net, open: true, line: "var(--pbd)" });
    for (const k of order) { const L = cells(k); if (L.length) shapes.push({ s: "poly", k: "n-" + k, pts: many(L, g), fill: PAINT[k], line: "none" }); }
    s.depth.forEach((r, y) => r.forEach((z, x) => { if (z !== null) shapes.push({ s: "text", k: `z${y}-${x}`, x: x * A + A / 2, y: Y0 + y * A + A / 2, v: r0(z) }); }));
    const tri = now && (s.m === "corners" || s.m === "squares") ? triOf(now, inp).map(toScreen).map(p => [p[0] * A, Y0 + p[1] * A]) : null;
    if (s.m === "squares") runs(squares(triOf(now, inp)).map(q => [q.row, q.col])).forEach(([r, c, w]) => shapes.push({ s: "poly", k: `i${r}-${c}`, open: true, cls: "wait", pts: [...rect(c * A + 2.5, Y0 + r * A + 2.5, w * A - 5, A - 5), [c * A + 2.5, Y0 + r * A + 2.5]] }));
    if (s.m === "up") runs(s.up).forEach(([r, c, w]) => shapes.push({ s: "poly", k: `u${r}-${c}`, open: true, cls: "on", pts: [...rect(c * A + 1.5, Y0 + r * A + 1.5, w * A - 3, A - 3), [c * A + 1.5, Y0 + r * A + 1.5]] }));
    if ((s.m === "up" || s.m === "end") && !near) runs(s.wrong).forEach(([r, c, w]) => shapes.push({ s: "poly", k: `w${r}-${c}`, open: true, cls: "bad", pts: [...rect(c * A + 2.5, Y0 + r * A + 2.5, w * A - 5, A - 5), [c * A + 2.5, Y0 + r * A + 2.5]] }));
    if (tri) { const P = clip(tri, 0, Y0, W * A, Y0 + H * A); if (P.length > 2) shapes.push({ s: "poly", k: "tri", open: true, cls: "on", pts: [...P, P[0]] }); tri.forEach(([x, y], i) => { if (x >= 0 && x <= W * A && y >= Y0 && y <= Y0 + H * A) shapes.push({ s: "circle", k: "c" + i, x, y, r: 5, cls: "on", fill: "var(--ac)" }); }); }
    // the number that the new notes of each row get
    if (now && (s.m === "squares" || s.m === "up")) { const rows = {}; for (const q of squares(triOf(now, inp))) rows[q.row] = r0(q.z); shapes.push({ s: "text", k: "new", x: 323, y: 7, v: C ? "z" : "new" }); for (const [r, z] of Object.entries(rows)) shapes.push({ s: "text", k: "m" + r, x: 323, y: Y0 + r * A + A / 2, v: z }); }
    // who comes when, and which note wins
    const y1 = Y0 + H * A + 14; shapes.push({ s: "text", k: "cap", x: 173, y: y1 + 2, v: C ? "order" : "They come in this order" });
    order.forEach((k, i) => {
      const x = i * 118, y = y1 + 14, w = 110, h = 42, on = i === s.n && !end, key = inp.order[i], last = i === 2, dist = k === "sea" ? C ? "z = 120 to 30" : "120 to 30 m" : C ? `z = ${k === "mountain" ? 200 : inp.far}` : `${k === "mountain" ? 200 : inp.far} m`;
      shapes.push({ s: "poly", k: "b-" + k, pts: button(x, y, w, h), fill: PAINT[k], ...(on ? { cls: "on" } : {}), ...(last ? {} : { tap: "o" + key, lbl: C ? `${k} is drawn ${WHEN[i]}. Draw it last` : `${Cap(the(k))} comes ${WHEN[i]}. Let it come last` }) },
        C ? null : { s: "pic", k: "f-" + k, pic: k === "sea" ? "man" : k === "mountain" ? "person" : "woman", x: x + 15, y: y + 21, r: 25 }, { s: "text", k: "t-" + k, x: x + w / 2 + (C ? 0 : 13), y: y + 13, v: `${i + 1}. ${NAME[k]}` }, { s: "text", k: "d-" + k, x: x + w / 2 + (C ? 0 : 13), y: y + 30, v: dist });
    });
    const y2 = y1 + 66;
    [["near", C ? "depth_test = True" : "Smaller number wins"], ["last", C ? "depth_test = False" : "Last note wins"]].forEach(([k, v], i) => { const on = inp.rule === k, x = i * 177; shapes.push({ s: "poly", k: "r-" + k, pts: button(x, y2, 169, 30), fill: on ? "var(--acsoft)" : "var(--card)", ...(on ? { cls: "on" } : {}), tap: "r" + k, lbl: `${v}${on ? ", chosen" : ""}` }, { s: "circle", k: "o-" + k, x: x + 14, y: y2 + 15, r: 5, cls: "on", fill: on ? "var(--ac)" : "var(--card)" }, { s: "text", k: "x-" + k, x: x + 92, y: y2 + 15, v }); });
    const HH = y2 + 32;
    return [
      { t: "scene", x: [0, 346], y: [0, HH], h: HH + 14, down: true, shapes, alt: C ? "The pixels with their depth, the draw order and the depth test" : "The wall with the sticky notes, the order of the friends and the rule" },
      { t: "vars", more: true, items: C ? [["writes", s.notes], ["overdraw", s.covered], ["wrong pixels", s.wrong.length, s.wrong.length ? "bad" : ""]] : [["Notes used", s.notes], ["Covered by now", s.covered], ["Wrong squares", s.wrong.length, s.wrong.length ? "bad" : ""]] },
    ];
  }
})();
// ==== gfx.math ====
// Dot and cross product: the way on the map becomes "so far ahead of her, so far to her left", and that changes when she turns, though nothing has moved.
(() => {
  const W = 7, H = 5, HOME = [3, 2], DIR = { up: [0, 1], right: [1, 0], down: [0, -1], left: [-1, 0] }, NEXT = { up: "right", right: "down", down: "left", left: "up" }, OPP = { up: "down", down: "up", left: "right", right: "left" };
  const dirOf = ([x, y]) => x > 0 ? "right" : x < 0 ? "left" : y > 0 ? "up" : "down", co = t => `<code>${t}</code>`, abs = Math.abs, z = v => v + 0 || 0, st = n => `${abs(n)} step${abs(n) === 1 ? "" : "s"}`;
  const to = d => ({ up: "up", down: "down", left: "to the left", right: "to the right" })[d];   // "her nose points …"
  const dot = (f, d) => z(f[0] * d[0] + f[1] * d[1]), cross = (f, d) => z(f[0] * d[1] - f[1] * d[0]);
  const wayOf = inp => [inp.gx - HOME[0], inp.gy - HOME[1]];
  // the program itself: turns and steps, one shout after the other
  function shouts(inp) { let [x, y] = HOME, f = DIR[inp.look]; const L = []; while (x !== inp.gx || y !== inp.gy) { const d = [inp.gx - x, inp.gy - y], a = dot(f, d), l = cross(f, d); if (a > 0) { L.push(a); x += a * f[0]; y += a * f[1]; } else if (l > 0) { L.push("left"); f = [z(-f[1]), f[0]]; } else { L.push("right"); f = [f[1], z(-f[0])]; } } return L; }
  // where it is, in words. seen: from the window. her: for Lia
  const seen = ([x, y]) => [x && `${abs(x)} ${x < 0 ? "left" : "right"}`, y && `${abs(y)} ${y < 0 ? "down" : "up"}`].filter(Boolean).join(", ") || "here";
  const her = (a, l) => `${abs(a)} ${a < 0 ? "behind" : "ahead"}, ${l ? `${abs(l)} ${l < 0 ? "right" : "left"}` : "0 to the side"}`;
  const herLong = (a, l) => !l ? `${st(a)} straight ${a < 0 ? "behind" : "ahead of"} her` : !a ? `${st(l)} to her ${l < 0 ? "right" : "left"}, exactly beside her` : `${st(a)} ${a < 0 ? "behind" : "ahead of"} her, and ${abs(l)} to her ${l < 0 ? "right" : "left"}`;
  const say = c => c === "left" || c === "right" ? `turn ${c}` : `${st(c)} forward`;

  PLAY({
    id: "gfx.math",
    name: inp => { const [dx, dy] = wayOf(inp), T = shouts(inp).find(c => typeof c === "string"), S = dx < 0 ? "left" : "right"; return { e: !T ? "The sweets are straight ahead. What do you shout?" : !cross(DIR[inp.look], [dx, dy]) ? "The sweets are exactly behind her. What do you shout?" : !dx ? `The sweets hang further ${dy > 0 ? "up" : "down"}. What do you shout?` : S !== T ? `The sweets hang on the ${S}. Why do you shout ${T}?` : `The sweets hang on the ${S}. This time it's her ${S}, too`, c: "Dot and cross product: ahead or behind, left or right?" }; },
    story: { e: "You see the whole garden from the window. Lia sees nothing: she's blindfolded, and only your shouts lead her to the sweets.", c: "A guard in a game hears a noise. Two products turn the map into commands: walk, turn left, turn right." },
    task: { e: "Choose what to shout until Lia finds the sweets. Then hang them elsewhere, or spin her.", c: "Say which command comes next until the guard is there. Then move the noise, or turn the guard." },
    press: { e: "Press a square to hang the star there. Press Lia to spin her by a quarter turn.", c: "Press a square to move the noise there. Press the guard to turn the start direction." },
    watch: { e: "The two lines below the garden: which one changes when Lia turns, and which one stays?", c: "dx and dy, ahead and left: which of them change when the guard turns, and which stay?" },
    got: inp => ({ e: shouts(inp).length > 1 ? "Left and right belong to a person, not to a place. You counted for Lia: how far ahead of her, and how far to her side. When she turned, the answers changed, though nothing else had moved." : "Left and right belong to a person, not to a place. This time the star was exactly in front of Lia's nose. Spin her, and you have to count again, though the star stays where it is.", c: "Two products turn a way on the map into the guard's own directions. The dot product says how far ahead, the cross product how far to the left. A minus means behind, or right." }),
    quiz: { q: { e: "Lia turns half round on the spot, so that she faces the other way. What changes for her?", c: "facing is replaced by its opposite, (-fx, -fy). What happens to ahead and left?" },
      opts: [{ e: "Ahead becomes behind, and left becomes right", c: "Both change their sign" }, { e: "Only left and right swap, ahead stays ahead", c: "Only left changes its sign" }, { e: "Only ahead and behind swap, left stays left", c: "Only ahead changes its sign" }, { e: "Nothing, because the star hasn't moved at all", c: "Nothing: the noise hasn't moved" }], a: 0,
      why: { e: "What was in front of her nose is at her back now, and her left hand points to where her right hand was. Only the distance to the star is still the same.", c: "Each product has one part of facing in every term, so both change their sign. The distance is still the same: facing has length 1, so ahead² + left² is always dx² + dy²." } },
    start: { look: "down", gx: 0, gy: 4 },
    inputs: [
      { k: "look", n: { e: "At the start, Lia's nose points", c: "facing" }, t: "pick", opts: [["up", { e: "up", c: "(0, 1)" }], ["right", { e: "right", c: "(1, 0)" }], ["down", { e: "down", c: "(0, -1)" }], ["left", { e: "left", c: "(-1, 0)" }]] },
      { k: "gx", n: { e: "The star, from the left", c: "noise: x" }, t: "range", min: 0, max: W - 1, step: 1, fmt: (v, C) => C ? String(v) : `square ${v + 1}` },
      { k: "gy", n: { e: "The star, from below", c: "noise: y" }, t: "range", min: 0, max: H - 1, step: 1, fmt: (v, C) => C ? String(v) : `square ${v + 1}` },
    ],
    check: inp => inp.gx === HOME[0] && inp.gy === HOME[1] ? "The search starts on this square. Choose another one." : "",
    tries: [
      { n: { e: "Lia's nose points up", c: "facing = (0, 1)" }, inp: { look: "up", gx: 0, gy: 4 } },
      { n: { e: "Lia's nose points right", c: "facing = (1, 0)" }, inp: { look: "right", gx: 0, gy: 4 } },
      { n: { e: "The star hangs exactly beside her", c: "The noise is exactly beside the guard" }, inp: { look: "down", gx: 0, gy: 2 } },
    ],
    random(r) { const n = k => Math.floor(r() * k), look = Object.keys(DIR)[n(4)]; let gx, gy; do { gx = n(W); gy = n(H); } while (gx === HOME[0] && gy === HOME[1] || (gx === HOME[0] || gy === HOME[1]) && r() < .7); return { look, gx, gy }; },
    restart: true,
    code: `def guide(guard, facing, noise):
    (x, y), (fx, fy) = guard, facing    # facing: length 1
    commands = []
    while (x, y) != noise:
        dx, dy = noise[0] - x, noise[1] - y   # the way there
        ahead = fx * dx + fy * dy       # dot product
        left = fx * dy - fy * dx        # cross product in 2-D
        if ahead > 0:
            commands.append(ahead)
            x, y = x + ahead * fx, y + ahead * fy
        elif left > 0:
            commands.append("left")
            fx, fy = -fy, fx            # a quarter turn
        else:
            commands.append("right")
            fx, fy = fy, -fx
    return commands`,
    run(inp, add) {
      const g = [inp.gx, inp.gy], s = { x: HOME[0], y: HOME[1], f: DIR[inp.look].slice(), way: wayOf(inp), d: null, ahead: null, left: null, known: false, show: "", hands: false, trail: [], cmds: [] };
      const nose = () => dirOf(s.f), br = v => v < 0 ? `(${v})` : v, hand = side => dirOf(side === "left" ? [-s.f[1], s.f[0]] : [s.f[1], -s.f[0]]), V = (p, q) => `(${p}, ${q})`;
      let round = 0, turned = 0, walked = false, asked = {};
      add([2, 3], s, `You stand at a window upstairs. Lia has just been spun round with her blindfold on: her nose points ${to(nose())} in your picture. Somewhere in the garden hangs a paper star full of sweets.`,
        `The guard stands at ${V(...HOME)}. ${co("facing")} = ${V(...s.f)}, an arrow of length 1, points ${to(nose())} on the map (y grows upwards). The noise comes from the star at ${V(...g)}.`);
      while (s.x !== g[0] || s.y !== g[1]) {
        const d = [g[0] - s.x, g[1] - s.y], a = dot(s.f, d), l = cross(s.f, d), N = nose(), T = l > 0 ? "left" : "right", fA = `${s.f[0]} * ${br(d[0])} + ${br(s.f[1])} * ${br(d[1])}`, fL = `${s.f[0]} * ${br(d[1])} - ${br(s.f[1])} * ${br(d[0])}`;
        s.d = d; s.way = d;
        if (!round) {
          s.show = "way";
          add([4, 5], s, `Seen from the window, the way from Lia to the star is: ${seen(d).replace(", ", " and ")}. But that doesn't help her. She can't see your picture, she only knows where her own nose points.`,
            `Place minus place gives the way there: ${co("dx")} = ${g[0]} - ${s.x} = ${d[0]}, ${co("dy")} = ${g[1]} - ${s.y} = ${d[1]}. These two say where the noise is on the map, but not where it is for the guard.`);
          const Q = first(a, l, N, T, hand(T), d);
          s.show = "ahead"; s.ahead = a;
          add([6], s, a ? `First: how far ahead is it? Her nose points ${to(N)}, ${a < 0 ? "but" : "and"} the star hangs ${st(a)} further ${a < 0 ? OPP[N] : N}. So it's ${st(a)} <b>${a < 0 ? "behind" : "ahead"}</b>${a < 0 ? " her" : " of her"} (blue).` : `First: how far ahead is it? Her nose points ${to(N)}, but the star hangs neither further ${N} nor further ${OPP[N]}. So it's 0 steps ahead: exactly beside her.`,
            `The dot product: ${co("ahead")} = ${co(fA)} = ${a}. It says how much of the way lies in the direction of ${co("facing")}. ${a < 0 ? "A minus means: behind." : a ? "A plus means: in front." : "At a right angle, it's 0."}`, Q);
          s.show = "both"; s.left = l; s.hands = true; s.known = true;
          add([7], s, l ? `Now to the side. When her nose points ${to(N)}, her ${T} hand points ${to(hand(T))} in your picture. That's where the star is: ${st(l)} to her <b>${T}</b> (orange).` : `Now to the side: the star is neither on her left nor on her right. It's exactly ${a < 0 ? "behind her" : "in front of her nose"}.`,
            `The cross product, in 2-D just one number: ${co("left")} = ${co(fL)} = ${l}. ${l ? `A ${l < 0 ? "minus" : "plus"} means: ${st(l)} to the guard's ${T}. Swap the two arrows, and the sign flips.` : "0 means: neither left nor right."}`);
        } else {
          const after = s.cmds[s.cmds.length - 1], Q = typeof after === "string" ? asked.turn ? null : (asked.turn = 1, second(a, l, s.ahead, s.left, (inp.gx + inp.gy) % 3)) : asked.side ? null : (asked.side = 1, third(T, N, hand(T)));
          s.show = "both"; s.ahead = a; s.left = l; s.known = true;
          add([4, 5, 6, 7], s, typeof after === "string" ? turned < 2 ? `The star hasn't moved, and Lia stands where she stood. Still, it's now ${herLong(a, l)}. She counts from her own nose, not from your picture.` : `Again nothing but her nose has turned, and again you have to count anew: now the star is ${herLong(a, l)}.` : `She has stopped just in time: the star is ${herLong(a, l)}. The rest of the way lies to the side.`,
            typeof after === "string" ? `${co("dx, dy")} = ${V(...d)} as before, because nothing has moved. But ${co("facing")} is new, so both products are worked out again: ${co("ahead")} = ${co(fA)} = ${a}, ${co("left")} = ${co(fL)} = ${l}.` : `Now the way is ${V(...d)}. ${co("ahead")} = ${co(fA)} = 0: it lies at a right angle to ${co("facing")}. ${co("left")} = ${co(fL)} = ${l}, so the noise is to the ${T}.`, Q);
        }
        round++; s.show = ""; s.known = false;
        if (a > 0) {
          for (let i = 0; i < a; i++) s.trail.push([s.x + i * s.f[0], s.y + i * s.f[1]]);
          const old = [s.x, s.y]; s.x += a * s.f[0]; s.y += a * s.f[1]; s.cmds.push(a); s.way = [g[0] - s.x, g[1] - s.y]; walked = true;
          add([8, 9, 10], s, `It's ahead of her, so she may walk. You shout: "${say(a)[0].toUpperCase() + say(a).slice(1)}!" ${l ? "One step more, and she'd leave the star behind her." : "That's straight to the star."}`,
            `${co("ahead")} = ${a} is more than 0, so the guard walks ${st(a)} along ${co("facing")}: from ${V(...old)} to ${V(s.x, s.y)}.`);
        } else {
          const n = l > 0 ? "left" : "right", F = l > 0 ? [z(-s.f[1]), s.f[0]] : [s.f[1], z(-s.f[0])]; s.f = F; s.cmds.push(n); turned++;
          add(l > 0 ? [8, 11, 12, 13] : [8, 11, 14, 15, 16], s, `${a < 0 ? l ? "Straight on would lead her away from it, so first she has to turn to the side where the star is." : "The star is exactly behind her, so left and right are equally far." : `Straight on ${walked ? "doesn't bring her closer any more" : "wouldn't bring her closer"}, so she has to turn to the side where the star is.`} You shout: "Turn ${n}!" Now her nose points ${to(nose())} in your picture.`,
            `${co("ahead &gt; 0")} is False: walking wouldn't help. ${co("left &gt; 0")} is ${l > 0 ? `True, so the command is "left"` : `False, so the command is "right"`}. The new ${co("facing")} is ${co(n === "left" ? "(-fy, fx)" : "(fy, -fx)")} = ${V(...F)}.`);
        }
      }
      s.end = true;
      add([4, 17], s, `Crack! It rains sweets. ${s.cmds.length === 1 ? "One shout was enough" : `${s.cmds.length} shouts were enough`}: ${s.cmds.map(say).join(", ")}. Press a square to hang the next star there, or press Lia to spin her.`,
        `The guard has reached the noise, so the loop ends. ${co("commands")} = ${co(`[${s.cmds.map(c => typeof c === "string" ? `"${c}"` : c).join(", ")}]`)}. ${turned ? `No angle was needed: two signs said where to turn, and ${co("ahead")} said how far to walk.` : `No turn was needed: ${co("left")} was 0, so the noise lay exactly in the direction of ${co("facing")}.`}`);
      return s.cmds;
    },
    draw(s, { inp, code: C }) { return board(s, inp, C); },
    tap(k, s, inp, xy) { if (k === "lia") { inp.look = NEXT[inp.look]; return { inp }; } const c = Math.floor((xy[0] - X0) / A), r = H - 1 - Math.floor((xy[1] - Y0) / A); if (c < 0 || r < 0 || c >= W || r >= H) return null; inp.gx = c; inp.gy = r; return { inp }; },
    goals: [
      { n: { e: "Lia's nose points down: hang the star so that you have to shout \"Turn left!\" twice", c: "Keep facing = (0, -1): move the noise so that the command \"left\" comes twice" }, ok: x => x.end && x.inp.look === "down" && x.s.cmds.filter(c => c === "left").length === 2, by: { inp: { look: "down", gx: 5, gy: 4 } } },
      { n: { e: "Let the star hang on the right of your picture, and on Lia's right as well", c: "Find a start with dx > 0, but left < 0" }, ok: x => x.end && wayOf(x.inp)[0] > 0 && cross(DIR[x.inp.look], wayOf(x.inp)) < 0, by: { inp: { look: "up", gx: 5, gy: 4 } } },
      { n: { e: "Let her turn twice, but walk only once", c: "Find a start with two turns, but only one walk" }, ok: x => x.end && x.s.cmds.length === 3 && x.s.cmds.filter(c => typeof c === "string").length === 2, by: { inp: { look: "down", gx: 3, gy: 4 } } },
    ],
    think: ["Before you say left, ask: <b>whose left?</b> A place is the same for everybody. Left, right, ahead and behind belong to one person, and they change when that person turns.", "The signs decide what to do: ahead or behind, left or right. How big the numbers are only says how far.", "Place minus place comes first. Both products need the way to the goal, not its place on the map.", "The order of the shouts counts: walk, then turn leads somewhere else than turn, then walk. It's the same when you multiply matrices."],
    life: ["On a ship, people say port and starboard. The words mean a side of the ship, so nobody has to ask: left from whose side?", "A doctor who talks about your left arm means your left, also when you stand face to face.", "A map app can turn the map with you. Then what's ahead of you is always at the top, and left on the map is your left."],
    map: [["Where Lia stands", "<code>x, y</code>"], ["Where her nose points", "<code>fx, fy</code>, the facing: an arrow of length 1"], ["The way to the star, seen from the window", "<code>dx, dy</code>: place minus place"], ["How many steps ahead of her", "<code>ahead</code>, the dot product"], ["How many steps to her left", "<code>left</code>, the cross product in 2-D"], ["Behind her, or to her right", "A minus"], ["\"Turn left!\"", "<code>fx, fy = -fy, fx</code>"], ["All your shouts", "<code>commands</code>"]],
    limit: "Lia only makes quarter turns here, so all the numbers are whole. With her nose in any other direction the same two formulas give decimals, and a program would turn until the star is ahead and the second number is close enough to 0. The numbers count steps only because the arrow of her nose has length 1: with a longer one the signs stay right, but the distances don't. And y grows upwards here, as in maths. On many screens it grows downwards: then a plus means right.",
    py: inp => `guide((${HOME.join(", ")}), (${DIR[inp.look].join(", ")}), (${inp.gx}, ${inp.gy}))`,
  });

  // ---------- the questions ----------
  function first(a, l, N, T, H, d) {
    const q = { e: "You want to shout as little as possible. What do you shout first?", c: "Which command will the loop give first?" };
    if (a < 0 && !l) return { q, opts: [{ e: "Straight on!", c: "Walk" }, { e: "Turn left! That's the shorter way", c: "Turn left, that's the shorter way" }, { e: "Turn! Left or right are equally far", c: "Turn: left or right are equally far" }], a: 2, why: { e: "The star is exactly behind her. She needs two quarter turns, whichever way she turns.", c: "The noise is exactly behind the guard, so left is 0. Two quarter turns are needed either way." } };
    const opts = [{ e: "Turn left!", c: "Turn left" }, { e: "Turn right!", c: "Turn right" }, { e: "Straight on!", c: "Walk" }];
    if (a > 0) return { q, opts, a: 2, why: { e: `Her nose points ${to(N)}, and the star hangs further ${N} in your picture. ${l ? "So a part of the way is straight ahead. If she walks that first, one turn is enough." : "The whole way is straight ahead, so no turn is needed."}`, c: `The guard looks ${to(N)} on the map, and the noise is further ${N}. So ahead is more than 0, and that is tested first.` } };
    return { q, opts, a: T === "left" ? 0 : 1, why: { e: `Her nose points ${to(N)}, so her ${T} hand points ${to(H)} in your picture, and that's where the star is. Straight on ${a ? "would lead her away from it" : "wouldn't bring her closer"}.`, c: `The guard looks ${to(N)} on the map, so the guard's ${T} is ${H === "up" || H === "down" ? `further ${H}` : `on the ${H}`} there. The noise isn't in front, so ahead isn't more than 0.` } };
  }
  const nums = (a, l) => `ahead = ${a}, left = ${l}`;
  function second(a, l, a0, l0, k) {   // k: how far the options are moved on
    const o = [{ e: `${her(a, l)}`, c: nums(a, l) }, { e: `${her(a0, l0)}, as before`, c: `${nums(a0, l0)}, as before` }, l ? { e: her(a, -l), c: nums(a, z(-l)) } : { e: her(-a, l), c: nums(z(-a), l) }];
    return { q: { e: "Lia has only turned on the spot. Where is the star for her now?", c: "The guard has only turned on the spot. What are ahead and left now?" }, opts: [...o.slice(k), ...o.slice(0, k)], a: (3 - k) % 3, why: { e: "The star is where it was, but her nose isn't. Ahead, behind, left and right are counted from her nose, so you have to count again.", c: "dx and dy are the same as before. But facing is new, and it is a part of both products." } };
  }
  function third(T, N, H) {
    return { q: { e: "She has stopped exactly beside the star. What do you shout now?", c: "ahead is 0 now. Which command comes next?" }, opts: [{ e: "Turn left!", c: "Turn left" }, { e: "Turn right!", c: "Turn right" }, { e: "Straight on!", c: "Walk" }], a: T === "left" ? 0 : 1, why: { e: `Now her nose points ${to(N)}. So her ${T} hand points ${to(H)} in your picture, straight to the star.`, c: `The guard looks ${to(N)} on the map, so the guard's ${T} is ${H === "up" || H === "down" ? `further ${H}` : `on the ${H}`} there. That's where the noise is.` } };
  }

  // ---------- the picture ----------
  const A = 46, X0 = 20, Y0 = 9, mix = (c, n) => `color-mix(in srgb, ${c} ${n}%, var(--card))`, LAWN = mix("#3c9450", 26), ALONG = mix("#1f86d8", 58), SIDE = mix("#f5a300", 62), GREY = mix("var(--ink)", 20), RED = "#d6336c", SKIN = "#f2b98a", BAND = "#ffffff";
  const cx = x => X0 + x * A + A / 2, cy = y => Y0 + (H - 1 - y) * A + A / 2, rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function board(s, inp, C) {
    const S = [], f = s.f, L = [-f[1], f[0]], at = (n, m) => [cx(s.x) + n * f[0] + m * L[0], cy(s.y) - n * f[1] - m * L[1]];   // n units ahead of her, m to her left
    S.push({ s: "poly", k: "lawn", pts: rect(X0, Y0, W * A, H * A), fill: LAWN, line: "var(--inbd)" });
    const net = [[X0, Y0]]; for (let x = 1; x < W; x++) net.push([X0 + x * A, Y0], [X0 + x * A, Y0 + H * A], [X0 + x * A, Y0]); net.push([X0 + W * A, Y0]); for (let y = 1; y < H; y++) net.push([X0 + W * A, Y0 + y * A], [X0, Y0 + y * A], [X0 + W * A, Y0 + y * A]); S.push({ s: "poly", k: "net", pts: net, open: true, line: "var(--pbd)" });
    // the way, counted in squares: first along one direction, then along the other
    const leg = (from, dir, n, fill, k) => { for (let i = 1; i <= abs(n); i++) { const q = Math.sign(n), x = from[0] + i * q * dir[0], y = from[1] + i * q * dir[1]; S.push({ s: "poly", k: `${k}${i}`, pts: rect(cx(x) - A / 2 + 1.5, cy(y) - A / 2 + 1.5, A - 3, A - 3), fill, line: "none" }); if (x !== inp.gx || y !== inp.gy) S.push({ s: "text", k: `${k}n${i}`, x: cx(x), y: cy(y), v: C ? i * q : i }); } return [from[0] + n * dir[0], from[1] + n * dir[1]]; };
    if (s.show === "way") leg(leg([s.x, s.y], [1, 0], s.d[0], GREY, "x"), [0, 1], s.d[1], GREY, "y");
    if (s.show === "ahead" || s.show === "both") { const c = leg([s.x, s.y], f, s.ahead, ALONG, "a"); if (s.show === "both") leg(c, L, s.left, SIDE, "l"); }
    s.trail.forEach(([x, y], i) => S.push({ s: "circle", k: "t" + i, x: cx(x), y: cy(y), r: 3.5, fill: "var(--card)" }));
    // the star, or the sweets that fell out of it
    const gx = cx(inp.gx), gy = cy(inp.gy);
    if (!s.end) S.push({ s: "poly", k: "star", pts: Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 8 : 18, w = Math.PI * (i / 5 - .5); return [gx + r * Math.cos(w), gy + r * Math.sin(w)]; }), fill: "#ffc933", line: "#b36b00" }, { s: "circle", k: "core", x: gx, y: gy, r: 4.5, fill: "#e03131", line: "none" });
    else Array.from({ length: 14 }, (_, i) => [gx + (26 + 7 * (i % 3)) * Math.cos(i * 1.9), gy + (26 + 7 * (i % 3)) * Math.sin(i * 1.9), i]).filter(([x, y]) => x > X0 + 4 && x < X0 + W * A - 4 && y > Y0 + 4 && y < Y0 + H * A - 4).forEach(([x, y, i]) => S.push({ s: "circle", k: "sw" + i, x, y, r: 4, fill: ["#e03131", "#ffc933", "#1f86d8", "#ae3ec9"][i % 4], line: "none" }));
    // Lia from above, arms stretched out in front of her. The ring round her head is the blindfold, with its knot at the back
    const c = (k, n, m, r, fill, o = { line: "none" }) => { const [x, y] = at(n, m); S.push({ s: "circle", k, x, y, r, fill, ...o }); };
    c("spot", 0, 0, 21, mix("#3c9450", 10), { tap: "lia", lbl: C ? "The guard: turn the start direction by a quarter turn" : "Lia: spin her by a quarter turn", line: "var(--inbd)" });
    for (const m of [1, -1]) { c("knot" + m, -14, 3 * m, 3, BAND, { line: "var(--inbd)" }); c("sh" + m, -1, 11 * m, 8, RED); c("arm" + m, 8, 13 * m, 5, RED); c("hand" + m, 15, 11 * m, 4.5, SKIN); }
    c("nose", 11.5, 0, 4, SKIN); c("band", 0, 0, 11, BAND, { line: "var(--inbd)" }); c("head", 0, 0, 8, "#7a4a21");
    if (!s.end) S.push({ s: "arrow", k: "face", a: at(17, 0), b: at(28, 0), cls: "on" });
    if (s.hands && !s.end) for (const [k, m, v] of [["L", 19, C ? "+" : "L"], ["R", -19, C ? "−" : "R"]]) { const [x, y] = at(17, m); S.push({ s: "text", k: "h" + k, x, y, v }); }
    // below: the same way in two languages, yours and hers
    const yb = Y0 + H * A + 13, word = v => v === null ? "?" : v;
    if (C) { for (let x = 0; x < W; x++) S.push({ s: "text", k: "ax" + x, x: cx(x), y: yb, v: x }); for (let y = 0; y < H; y++) S.push({ s: "text", k: "ay" + y, x: 7, y: cy(y), v: y }); }
    else S.push({ s: "text", k: "yl", x: X0 + 27, y: yb, v: "your left" }, { s: "text", k: "you", x: X0 + W * A / 2, y: yb, v: "you, at the window" }, { s: "text", k: "yr", x: X0 + W * A - 30, y: yb, v: "your right" });
    const side = v => `${abs(v)} ${v < 0 ? "left" : v ? "right" : "to the side"}`, aK = s.end || s.show === "ahead" || s.known, lK = s.end || s.known, a = s.end ? 0 : s.ahead, l = s.end ? 0 : s.left;
    const rows = C ? [["fx, fy", f[0], f[1]], ["dx, dy", word(s.d && s.d[0]), word(s.d && s.d[1]), GREY, GREY], ["ahead, left", word(s.ahead), word(s.left), ALONG, SIDE]]
      : [["For you", side(s.way[0]), `${abs(s.way[1])} ${s.way[1] < 0 ? "down" : "up"}`, GREY, GREY], ["For Lia", aK ? `${abs(a)} ${a < 0 ? "behind" : "ahead"}` : "?", lK ? side(-l) : "?", ALONG, SIDE]];
    rows.forEach(([n, p, q, cp, cq], i) => { const y = yb + 14 + i * 27; [[p, cp, 124], [q, cq, 235]].forEach(([v, col, x], j) => S.push({ s: "poly", k: `r${i}${j}`, pts: rect(x, y, 107, 24), fill: v === "?" || !col ? "var(--card)" : col, line: "var(--inbd)" }, { s: "text", k: `v${i}${j}`, x: x + 53.5, y: y + 12, v })); S.push({ s: "text", k: "n" + i, x: X0 + 48, y: y + 12, v: n }); });
    const HH = yb + 14 + rows.length * 27, cmds = s.cmds.map(c => typeof c === "string" ? `"${c}"` : c).join(", ");
    return [
      { t: "scene", x: [0, 346], y: [0, HH], h: HH + 14, down: true, tap: true, can: C ? "Press a square for the noise, or the guard" : "Press a square for the star, or spin Lia", shapes: S, alt: C ? `Map: the guard at (${s.x}, ${s.y}) looks ${dirOf(f)}, the noise is at (${inp.gx}, ${inp.gy})` : `The garden from above. Lia's nose points ${dirOf(f)}. For you, the star is ${seen(s.way)}` },
      { t: "vars", more: true, items: [[C ? "commands" : "Your shouts", C ? `[${cmds}]` : s.cmds.map(say).join(", ") || "none yet"]] },
    ];
  }
})();
// ==== gfx.gameloop ====
// A game loop with fixed steps: every frame has to make up for the time of the last one, so a step that takes longer than it covers makes the frames longer and longer (the spiral of death).
(() => {
  const STEP = 60, DRAW = 20, PER = 5, WAIT = 300, CALL = 180, MAX = 16, FULL = STEP / PER, NONE = 99, ROUNDS = 8;   // seconds in the toy town, milliseconds in the code
  const co = t => `<code>${t}</code>`, are = n => n === 1 ? "is" : "are", walks = n => `${n} walk${n === 1 ? "" : "s"}`, steps = n => `${n} step${n === 1 ? "" : "s"}`, Cap = t => t[0].toUpperCase() + t.slice(1);
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, cost = inp => inp.n * PER, grows = inp => inp.n >= FULL && inp.most === NONE;
  // the program itself: one entry for each round
  function loop({ n, most, call }, rounds) {
    let left = 0, world = 0, ms = STEP; const L = [];
    for (let i = 1; i <= rounds; i++) {
      const before = left, last = ms, sum = left + ms, due = Math.floor(sum / STEP), k = Math.min(due, most); left = sum - k * STEP; world += k; const drop = left >= STEP ? left : 0; if (drop) left = 0;
      ms = k * PER * n + DRAW; const rings = i === 2 && call; if (rings) ms += call;
      L.push({ i, before, last, sum, due, k, left, drop, ms, rings, world }); if (ms > WAIT) break;
    }
    return L;
  }
  const longest = inp => Math.max(...loop(inp, 40).map(r => r.ms)), cuts = (inp, rounds = ROUNDS) => loop(inp, rounds).filter(r => r.drop);   // rounds in which the limit is needed
  const like = (a, b) => a && b && a.k === b.k && a.ms === b.ms && a.drop === b.drop && !a.rings && !b.rings;
  // how often a photo comes in the long run: (60 - cost) seconds of every minute are left, a photo takes 20
  function often(inp) { let p = STEP - cost(inp), q = DRAW; for (const d of [5, 2, 2]) while (p % d === 0 && q % d === 0) { p /= d; q /= d; } return [p, q]; }
  const photos = inp => { const [p, q] = often(inp); return `${p === 1 ? "one photo" : `${p} photos`} every ${q === 1 ? "minute" : `${q} minutes`}`; };

  PLAY({
    id: "gfx.gameloop",
    name: inp => grows(inp) ? { e: "A few figures too many. Why does Sami fall asleep?", c: "The spiral of death: a step takes longer than it's worth" } : inp.n >= FULL ? { e: "Too many figures. Why does Sami stay awake?", c: "A limit stops the spiral, but the game gets slower" } : { e: `${inp.n} figure${inp.n === 1 ? "" : "s"}. How often does Sami get a photo?`, c: "Fixed steps: how much time is left for drawing?" },
    story: { e: "You play with a toy town. Your little brother Sami is in bed already: he gets a photo at the end of every round.", c: "A game loop moves the world in fixed steps, then draws a frame. How long a frame takes depends on the work." },
    task: { e: "See how long each round takes. Then press a place in the row to change how many figures there are.", c: "See how long each frame takes. Then press a place in the row to change the number of objects." },
    press: { e: "Press a place in the row: the town fills up to there. Below, choose a limit for every round.", c: "Press a place in the row: so many objects are in the world. Below, choose a limit for every frame." },
    watch: { e: "The bars, one for each round. How many full minutes are in one, and how many walks are in the next?", c: "The bars, one for each frame. How many times does 60 fit into one, and how many steps are in the next?" },
    got: inp => grows(inp) ? { e: "A walk took at least as long as the minute it was worth. So every round had more to make up for than the last. A bit too much work doesn't make everything a bit slower: it collapses.", c: "A step took at least as long to compute as the time it covers. So every frame had more to catch up on: the spiral of death. Fixed steps need steps that are quick enough, or a limit." }
      : cuts(inp, 40).length && !cuts(inp).length ? { e: "A limit only matters when more is due than it allows. Then the rest is let go, and the town falls behind the clock. In return, the rounds can't get longer and longer.", c: "A limit only matters when more is due than it allows. Then the rest is thrown away, and the world falls behind the clock. In return, the frames can't get longer and longer." }
      : cuts(inp).length && inp.n < FULL ? { e: "The limit let some of the time go, so the round stayed short. The town has lost these minutes for good. That's the price for photos that come in time.", c: "The limit threw some of the time away, so the frame stayed short. The world has lost it for good. That's the price for frames that come in time." }
      : cuts(inp).length ? { e: "The limit kept the rounds short, so the photos came in time. The minutes that were let go are lost for the town: it lives in slow motion. That's better than no photo at all.", c: "The limit kept the frames short. The time that was thrown away is lost for the world: the game runs in slow motion. That's better than a frozen picture." }
        : { e: "How many walks there are depends on the clock, not on the number of photos. A walk takes less than a minute. So time is left for photos, and you can even catch up after a break.", c: "How many steps there are depends on the clock, not on the number of frames. A step takes less time than it covers, so there's time for drawing, and the loop can catch up after a slow frame." },
    quiz: { q: { e: "A new camera: a photo takes 60 seconds instead of 20. There are 8 figures, so a walk takes 40 seconds. What happens?", c: "Drawing takes 60 ms instead of 20. A step covers 60 ms and takes 40 ms to compute. What happens?" },
      opts: [{ e: "Fewer photos, but the town keeps up with the clock", c: "Fewer frames, but the world keeps its speed" }, { e: "The rounds get longer and longer, without an end", c: "The spiral of death: the frames never stop growing" }, { e: "The town gets slower, because the rounds are longer", c: "The world gets slower, because the frames are longer" }], a: 0,
      why: { e: "A walk still takes less than the minute it's worth: 20 seconds are left each time. So after 3 walks there's time for a photo. The rounds grow to 3 minutes, and then they stay like that.", c: "A step still takes less than it covers: 20 ms are left each time. So after 3 steps there's time to draw a frame. Slow drawing costs frames. Only slow steps start the spiral." } },
    start: { n: 15, most: NONE, call: 0 },
    inputs: [
      { k: "n", n: { e: "Figures in the town", c: "objects" }, t: "range", min: 1, max: MAX, step: 1 },
      { k: "most", n: { e: "Limit for each round", c: "max_steps" }, t: "pick", num: true, opts: [[NONE, { e: "none", c: "99" }], [1, { e: "1 walk", c: "1" }], [2, { e: "2 walks", c: "2" }], [3, { e: "3 walks", c: "3" }]] },
      { k: "call", n: { e: "In round 2", c: "hitch" }, t: "pick", num: true, opts: [[0, { e: "nothing happens", c: "0" }], [CALL, { e: "the phone rings: 3 minutes", c: "180" }]] },
    ],
    tries: [
      { n: { e: "Only 8 figures", c: "8 objects" }, inp: { n: 8, most: NONE, call: 0 } },
      { n: { e: "Two more: 10 figures", c: "10 objects" }, inp: { n: 10, most: NONE, call: 0 } },
      { n: { e: "8 figures, and the phone rings", c: "8 objects, one frame takes far too long" }, inp: { n: 8, most: NONE, call: CALL } },
      { n: { e: "15 figures, at most 2 walks", c: "15 objects, at most 2 steps" }, inp: { n: 15, most: 2, call: 0 } },
    ],
    random(r) { const w = L => L[Math.floor(r() * L.length)]; return { n: 3 + Math.floor(r() * 14), most: r() < .6 ? NONE : w([1, 2, 3]), call: r() < .25 ? CALL : 0 }; },
    hint: { e: "As a limit, the picture only offers 2 walks. Here you can also allow 1 or 3, or let the phone ring in round 2.", c: "As a limit, the picture only offers max_steps = 2. Here you can also take 1 or 3, or make one frame slow (hitch)." },
    code: `STEP, DRAW = 60, 20                  # ms

def game_loop(objects, max_steps, hitch, frames):
    left, world, log = 0, 0, []      # left: the accumulator
    frame_ms = STEP                  # one step is due now
    for frame in range(1, frames + 1):
        left += frame_ms             # since the last look
        steps = 0
        while left >= STEP and steps < max_steps:
            left -= STEP
            steps += 1
            world += 1               # one fixed step
        if left >= STEP:             # over the limit:
            left = 0                 # let this time go
        frame_ms = steps * 5 * objects + DRAW
        if frame == 2:
            frame_ms += hitch        # the disk is busy
        log.append((steps, frame_ms, left))
        if frame_ms > 300:           # nobody waits that long
            break
    return world, log`,
    run(inp, add) {
      const { n, most, call } = inp, c = cost(inp), L = loop(inp, ROUNDS), one = n === 1, spare = STEP - c, left = co("left"), told = { cut: 0, caught: 0, longer: 0 };
      const s = { half: false, clock: STEP, town: 0, lost: 0, rows: [], asleep: false, cur: null, end: false };
      const go = r => { s.cur = r; s.town = r.world; s.clock += r.ms; s.lost += r.drop; s.rows = L.slice(0, r.i); s.asleep = r.ms > WAIT; };
      add([4], s, `Every full minute by the kitchen clock, ${one ? "the only figure of your toy town walks" : `the ${n} figures of your toy town walk`} one field further. ${one ? `You need ${c} seconds to move it` : `You move them one by one, ${PER} seconds each: one walk takes ${c} seconds`}. ${spare > 0 ? `That leaves ${spare} seconds of the minute (orange).` : spare ? `That's ${-spare} seconds more than a minute (red).` : "That's exactly a minute, so nothing is left of it."}`,
        `The world moves in fixed steps of ${STEP} ms. This computer needs ${PER} ms for each object, so one step takes ${c} ms to compute: ${spare > 0 ? `that leaves ${spare} ms (orange)` : spare ? `${-spare} ms more than it covers (red)` : "exactly as much as it covers"}. ${left}, the accumulator, collects time until there's enough for a step.`);
      add([5], s, `At the end of every round you send Sami a photo: that takes ${DRAW} seconds. If he has to wait for more than 5 minutes, he falls asleep.${most < NONE ? ` And there's a limit today: at most ${walks(most)} in a round.` : ""}`,
        `After ${most < NONE ? `at most ${steps(most)} (${co("max_steps")})` : "the steps"}, the loop draws the frame: ${DRAW} ms. The first step is due at once, so ${co("frame_ms")} starts at ${STEP}. If a frame takes more than ${WAIT} ms, the game counts as frozen.`);
      // round 1 in two steps: the walk, then the photo
      go(L[0]); Object.assign(s, { half: true, clock: STEP + c, rows: [{ ...L[0], half: true }] });
      add([6, 7, 9, 10, 11, 12], s, `At 1:00, one full minute has passed, so the first walk is due. It takes ${c} seconds (blue). Meanwhile the clock goes on, to ${mmss(s.clock)}.`,
        `${left} = 0 + ${STEP} = ${STEP}, so the while loop runs once: one fixed step of the world, and ${left} is 0 again. The step takes ${c} ms to compute, and meanwhile the real time goes on.`);
      Object.assign(s, { half: false, clock: STEP + L[0].ms, rows: [L[0]] });
      add([13, 15, 18], s, `Now the photo for Sami: ${DRAW} seconds (orange). Round 1 has taken ${L[0].ms} seconds. By now the clock shows ${mmss(s.clock)}, but in the town it's only 1:00.`,
        `${co("frame_ms")} = 1 * ${PER} * ${n} + ${DRAW} = ${L[0].ms}. That's how long this frame took, and the next frame has to make up for it.`);
      for (let j = 1; j < L.length; j++) {
        const r = L[j], prev = L[j - 1], lines = [6, 7, 9, ...(r.k ? [10, 11, 12] : []), 13, ...(r.drop ? [14] : []), 15, ...(r.rings ? [16, 17] : []), 18, ...(r.ms > WAIT ? [19, 20] : [])];
        // rounds that are all alike are told in one go
        let z = j; if (j > 2 && like(r, prev) && like(prev, L[j - 2])) while (like(r, L[z + 1])) z++;
        if (z > j) {
          const more = r.left - prev.left, which = `${r.i} ${z === j + 1 ? "and" : "to"} ${L[z].i}`; for (; j < z; j++) go(L[j]); go(L[z]);
          add(lines, s, `Rounds ${which}: each time ${r.drop ? `${walks(r.due)} are due, but only ${most} ${are(most)} allowed. With the photo, that's ${r.ms} seconds, and ${r.drop} seconds are let go.` : `${walks(r.k)} and a photo, ${r.ms} seconds. ${more > 0 ? `But the rest (grey) gets longer, by ${more} seconds in every round.` : more ? `The rest (grey) gets shorter, by ${-more} seconds in every round.` : r.left ? `And each time the same ${r.left} seconds are left over (grey).` : "Nothing is ever left over."}`}`,
            `Frames ${which}: each time ${steps(r.k)}, and ${co("frame_ms")} = ${r.ms}. ${r.drop ? `${co("max_steps")} stops the while loop every time, and ${r.drop} ms are thrown away.` : more > 0 ? `But ${left} grows by ${more} in every frame.` : more ? `${left} shrinks by ${-more} in every frame.` : `${left} is ${r.left} every time.`}`);
          continue;
        }
        go(r);
        // why is more due than last time: did the rest add up, or was the last round longer?
        const more = r.due > prev.due && prev.due && !prev.rings, sum = more && r.last === prev.last, longer = more && r.last > prev.last && !told.longer++, same = like(r, prev), quick = call && !cuts(inp).length && j > 1 && r.due > 1 && r.ms < r.k * STEP, first = !told.cut && r.drop;
        const e = `Round ${r.i}: ${r.before ? `${r.before} left over and ${r.last} new ones make ${r.sum} seconds` : `${r.last} seconds have passed`}, ${r.due ? `so ${walks(r.due)} ${are(r.due)} due${sum ? ": the left-over seconds have added up" : longer ? ": the longer a round takes, the more is due in the next one" : ""}` : "not a full minute yet, so nobody walks"}. `
          + (r.rings ? `Then the phone rings, and you talk for 3 minutes (violet). The photo comes after that, so the round takes ${r.ms} seconds.`
            : r.drop ? `${first ? "But" : "Again"} only ${most} ${are(most)} allowed: with the photo, that's ${r.ms} seconds. ${first ? `The other ${r.drop} seconds are let go, and the town never makes up for them.` : `${r.drop} seconds are let go.`}`
              : !r.k ? `Sami gets another photo of the same town, after only ${DRAW} seconds.`
                : `With the photo, ${s.asleep ? `that takes ${r.ms} seconds: more than 5 minutes. Sami has fallen asleep` : same ? `that's ${r.ms} seconds, like the round before` : quick ? `that takes only ${r.ms} seconds${told.caught ? "" : ": you're catching up"}` : `that takes ${r.ms} seconds`}.`)
          + (j === 1 && r.left && !r.rings ? ` ${r.left} seconds are left over (grey): they count in the next round.` : "");
        const cc = `${left} = ${r.before} + ${r.last} = ${r.sum}${sum ? ": the rest has added up to one more step" : longer ? ": the longer a frame takes, the more is due in the next one" : ""}`
          + (r.drop ? `. But ${co("max_steps")} stops the while loop after ${steps(r.k)}, and ${first ? `${left} is set to 0: the world has lost the other ${r.drop} ms for good` : `the other ${r.drop} ms are thrown away`}. ` : r.k ? `${sum || longer ? ". So" : ", so"} the while loop runs ${["", "once", "twice"][r.k] || r.k + " times"}, and ${left} is ${r.left}. ` : `, not enough for a step: the while loop doesn't run, and ${left} stays ${r.left}. `)
          + `${co("frame_ms")} = ${r.k} * ${PER} * ${n} + ${DRAW}${r.rings ? ` + ${call}` : ""} = ${r.ms}`
          + (r.rings ? ": the disk is busy (violet), so this frame takes far longer than usual." : !r.k ? ": this frame shows the same world as the last one." : s.asleep ? `, more than ${WAIT}: the picture is frozen.` : quick && !told.caught ? `, less than the ${r.k * STEP} ms that these steps cover: the loop is catching up.` : same && !r.drop ? ", just like the frame before." : ".");
        if (r.drop) told.cut++; if (quick) told.caught++;
        add(lines, s, e, cc, j === 1 ? rest(r, (n + 1) % 3) : j === 2 ? grow(inp, prev) : null);
      }
      s.end = true; s.cur = null;
      const [e, cc] = summary(inp, s, L); add([21], s, e, cc, last(inp));
      return [s.town, L.map(r => [r.k, r.ms, r.left])];
    },
    draw(s, { inp, code: C }) { return board(s, inp, C); },
    tap(k, s, inp) { const v = +k.slice(1), key = k[0] === "m" ? "most" : "n"; if (inp[key] === v) return null; inp[key] = v; return { inp }; },
    goals: [
      { n: { e: "No limit, and as many figures as possible: the rounds mustn't get longer for ever", c: "No limit: find the largest number of objects that doesn't end in the spiral" }, ok: x => x.end && x.inp.most === NONE && x.inp.n === FULL - 1, by: { inp: { n: 11, most: NONE, call: 0 } } },
      { n: { e: "All 16 figures, and still a photo at least every 2 minutes", c: "All 16 objects, and no frame longer than 120 ms" }, ok: x => x.end && x.inp.n === MAX && longest(x.inp) <= 120, by: { inp: { n: 16, most: 1, call: 0 } } },
      { n: { e: "Let there be rounds in which nobody has to walk", c: "Let there be frames without a single step" }, ok: x => x.end && loop(x.inp, ROUNDS).some(r => !r.k), by: { inp: { n: 5, most: NONE, call: 0 } } },
    ],
    think: ["Let the clock decide how many steps there are, never the number of frames. Then a slow computer shows fewer pictures, but of the same world.", "Compare two numbers: how long a step <b>takes</b>, and how much time it is <b>worth</b>. If it takes longer, faster drawing can't save you.", "Look for circles: a long round makes the next one longer. A circle like that can make everything collapse, not only a bit slower.", "Set a limit before you need it. A town in slow motion is better than no photo at all."],
    life: ["While you answer yesterday's messages, new ones come in. If you answer fewer than there are new ones, the pile never gets smaller.", "A year has almost a quarter of a day left over. It isn't thrown away: after four years it has added up to about a day, 29 February.", "At a till, a few customers more than it can serve are enough: the queue doesn't get a bit longer, it grows all day."],
    map: [["Everybody walks one field", "One fixed step: <code>world += 1</code>"], ["The minute that a walk is worth", "<code>STEP</code>"], ["A round: walks, then a photo", "One frame"], ["How long the last round took", "<code>frame_ms</code>"], ["Left-over seconds (grey)", "<code>left</code>, the accumulator"], ["Figures in the town", "<code>objects</code>"], ["Rounds that get longer and longer", "The spiral of death"], ["At most so many walks in a round", "<code>max_steps</code>"]],
    limit: "The numbers are invented. In a real game a step is often only 10 to 20 milliseconds long, and computing it doesn't always take equally long. A real loop measures every frame with a clock, here the program works it out. The graphics card can draw while the processor already goes on, so drawing holds things up less. And between two steps, many games draw the figures somewhere in between, so that they move smoothly.",
    py: inp => `game_loop(${inp.n}, ${inp.most}, ${inp.call}, ${ROUNDS})`,
  });

  // ---------- the questions ----------
  function rest(r, m) {   // before round 2: what to do with the rest? m: how far the options are moved on
    const x = r.sum % STEP; if (!x) return null; const moved = L => [...L.slice(m), ...L.slice(0, m)], w = n => n ? Cap(walks(n)) : "No walk", st = n => n ? Cap(steps(n)) : "No step";
    return { q: { e: `${r.sum} seconds have passed, and a walk is due for every full minute. What do you do now?`, c: `left is ${r.sum} now, and a step covers ${STEP} ms. What should the loop do?` },
      opts: moved([{ e: `${w(r.due)}, and I remember ${x} seconds`, c: `${st(r.due)}, and keep ${x} ms in left` }, { e: `${w(r.due)}, and I forget the rest`, c: `${st(r.due)}, and set left to 0` }, { e: `${w(r.due + 1)}, so that nothing is late`, c: `${st(r.due + 1)}, so that nothing is late` }]), a: (3 - m) % 3,
      why: { e: "If the rest got lost in every round, the town would be slower than the clock. With a walk too many, it would be faster.", c: "If the rest got lost in every frame, the world would run too slowly. With a step too many, it would run too fast." } };
  }
  function grow(inp, prev) {   // before round 3: how will it go on?
    const { most, call, n } = inp, lim = cuts(inp, 40).length > 0, up = grows(inp), c = cost(inp), need = Math.ceil(DRAW / (STEP - c));   // need: so many walks save enough time for a photo
    if (call && !up && !lim) return n < 4 || n > 10 ? null : { q: { e: "The phone call has cost 3 minutes. What will the next rounds be like?", c: `One frame took ${CALL} ms longer. What will the next frames be like?` },
      opts: [{ e: "Longer and longer, you can't make up for it", c: "Longer and longer, the loop can't catch up" }, { e: "Long at first, then shorter again", c: "Long at first, then shorter again" }, { e: "Like round 1, because the call is over", c: "Like frame 1, because the disk is free again" }], a: 1,
      why: { e: `Several walks are due at once, so the next round is long. But a walk takes ${c} seconds and makes up for 60. So you catch up.`, c: `Several steps are due at once, so the next frame is long. But a step takes ${c} ms and covers 60. So the loop catches up.` } };
    const no = !lim ? { e: "No: a walk takes less than the minute it's worth", c: "No: a step takes less time than the 60 ms it covers" } : { e: `No: ${most === 1 ? "only 1 walk is" : `at most ${walks(most)} are`} allowed in a round`, c: `No: ${most === 1 ? "only 1 step is" : `at most ${steps(most)} are`} allowed in a frame` };
    return { q: { e: `Round 2 took ${prev.ms} seconds. If you go on like this, will the rounds get longer and longer without an end?`, c: `Frame 2 took ${prev.ms} ms. If it goes on like this, will the frames get longer and longer without an end?` },
      opts: [{ e: "Yes: every round has more to make up for", c: "Yes: every frame has more to catch up on" }, { e: "No: a walk always takes the same time", c: "No: a step always takes the same time" }, no], a: up ? 0 : 2,
      why: up ? { e: `A walk takes ${c} seconds and makes up for ${c > STEP ? "only 60" : "just these 60. The photo comes on top"}. So some time is always left over, and ${call ? "more and more walks are due" : "soon 2 walks are due, then 3"}.`, c: `A step takes ${c} ms and covers ${c > STEP ? "only 60" : "just these 60. Drawing comes on top"}. So some time is always left over, and ${call ? "more and more steps are due" : "soon 2 steps are due, then 3"}.` }
        : lim ? { e: `A round never has more than ${walks(most)} and a photo. If more is still due after that, it's let go.`, c: `A frame never has more than ${steps(most)} and the drawing. If more is still due after that, it's thrown away.` }
          : { e: `A walk takes ${c} seconds and makes up for 60, so each one saves ${STEP - c}. ${need > 1 ? `With ${need} walks in a round, that's enough for the photo, and the rounds stop growing.` : "That's enough for a photo after every walk, so the rounds can't grow."} One walk always takes the same time, but a round can have many.`,
            c: `A step takes ${c} ms and covers 60, so each one saves ${STEP - c}. ${need > 1 ? `With ${need} steps in a frame, that's enough for drawing, and the frames stop growing.` : "That's enough for drawing after every step, so the frames can't grow."} One step always takes the same time, but a frame can have many.` } };
  }
  function last(inp) {   // before the end
    const c = cost(inp), m = inp.n === 4 ? 10 : 4;
    if (grows(inp)) return { q: { e: "You don't want to take any figures away. What helps?", c: "The number of objects has to stay. What helps?" }, opts: [{ e: "Taking the photos twice as fast", c: "Drawing twice as fast" }, { e: "A limit: at most 2 walks in a round", c: "A limit: at most 2 steps in a frame" }, { e: "Looking at the clock more often", c: "Reading the clock more often" }], a: 1,
      why: { e: `${c > STEP ? "The walks alone take more than a minute for every minute, so even the quickest photo can't help" : "The walks alone take the whole minute, and even the quickest photo comes on top"}. With a limit, the town falls behind the clock, but the photos come.`, c: `${c > STEP ? `The steps alone take ${c} ms for every 60 ms, so even the quickest drawing can't help` : "The steps alone take the whole time, and even the quickest drawing comes on top"}. With a limit, the world falls behind the clock, but the frames come.` } };
    if (cuts(inp).length) return { q: { e: "What does the limit cost?", c: "What does the limit cost?" }, opts: [{ e: "Some figures never get their turn", c: "Some objects are never moved" }, { e: "The town falls behind the clock", c: "The world falls behind the clock" }, { e: "Sami gets fewer photos", c: "The player sees fewer frames" }], a: 1,
      why: { e: "In every walk, everybody moves. But walks that are due over the limit never happen, and the town doesn't get these minutes back.", c: "Every step moves all objects. But steps that are due over the limit never happen, and the world doesn't get this time back." } };
    return cuts(inp, 40).length ? null : { q: { e: `Your friend plays the same with ${m} figures and sends ${m < inp.n ? "more" : "fewer"} photos than you. In whose town do they walk faster?`, c: `Another game has ${m} objects and draws ${m < inp.n ? "more" : "fewer"} frames. In which one does the world run faster?` },
      opts: [{ e: "Where there are more photos", c: "In the one with more frames" }, { e: "Equally fast: one field for every minute", c: "Equally fast: one step for every 60 ms" }, { e: "Where there are more figures", c: "In the one with more objects" }], a: 1,
      why: { e: "The clock asks for one walk per minute, and in both towns there's enough time for it. Only the number of photos is different.", c: "The clock asks for one step every 60 ms, and both computers have enough time for it. Only the number of frames is different." } };
  }

  // ---------- the last sentence: what follows from it ----------
  function summary(inp, s, L) {
    const { n, most, call } = inp, c = cost(inp), over = c - STEP, cap = most * c + DRAW, now = cuts(inp), later = cuts(inp, 40)[0], again = cuts({ ...inp, call: 0 }, 40).length;
    if (grows(inp)) { const N = loop(inp, 99).length; return [
      `One walk takes ${c} seconds, ${over ? `but it only makes the town one minute older. So with every walk you fall ${over} seconds further behind, and quicker photos can't change that` : `and it makes the town just one minute older. So there's no time for photos: each one puts you ${DRAW} seconds further behind`}. ${s.asleep ? "Take figures away, or choose a limit." : `In round ${N}, Sami will fall asleep, unless you take figures away or choose a limit.`}`,
      `A step takes ${c} ms to compute ${over ? `but covers only ${STEP} ms of game time. So every step makes the loop ${over} ms later, and faster drawing can't stop this <b>spiral of death</b>` : `and covers just ${STEP} ms of game time. So there's no time for drawing: each frame makes the loop ${DRAW} ms later, and that's the <b>spiral of death</b>`}. ${s.asleep ? "What helps: less work for a step, or a limit." : `In frame ${N}, the game will freeze, unless a step has less work or there's a limit.`}`]; }
    // only the phone call made the limit necessary
    if (call && now.length === 1) { const r = now[0], free = loop({ ...inp, most: NONE }, r.i)[r.i - 1].ms; return [
      `After the phone call, ${walks(r.due)} were due, but only ${most} ${most === 1 ? "was" : "were"} allowed, so the town has lost ${r.drop} seconds for good. In return, round ${r.i} took only ${r.ms} seconds instead of ${free}. ${again ? "And the left-over seconds add up: later, some more time will be let go." : "Since then, the town has kept up with the clock again."}`,
      `After the slow frame, ${steps(r.due)} were due, but ${co("max_steps")} allows only ${most}, so the world has lost ${r.drop} ms for good. In return, frame ${r.i} took only ${r.ms} ms instead of ${free}. ${again ? `And the rest in ${co("left")} adds up: later, some more time will be thrown away.` : "Since then, the world has kept up with the clock again."}`]; }
    const [p, q] = n < FULL ? often(inp) : [0, 1], frames = `${p === 1 ? "one frame" : `${p} frames`} for every ${q === 1 ? "step" : `${q} steps`}`;
    if (now.length && n < FULL) return [`With this limit, walks and photo never take more than ${cap} seconds. But again and again, some time is lost for the town. Without the limit there'd be ${photos(inp)}, and the town would keep up with the clock.`,
      `With this limit, steps and drawing never take more than ${cap} ms. But again and again, some time is lost for the world. Without the limit there'd be ${frames}, and the world would keep up with the clock.`];
    if (now.length) return [`Walks and photo never take more than ${cap} seconds now, so Sami stays awake. The price: the clock shows ${mmss(s.clock)}, but in the town it's only ${mmss(s.town * STEP)}, and the gap keeps growing. The town lives in slow motion.`,
      `Steps and drawing never take more than ${cap} ms now. The price: the clock has asked for ${Math.floor(s.clock / STEP)} steps, but ${co("world")} is only ${s.town}, and the gap keeps growing. The game runs in slow motion.`];
    if (later) return [`So far, the limit wasn't needed. But the left-over seconds add up, and in round ${later.i} one walk too many will be due. Then it's let go, and the town falls behind the clock.`,
      `So far, the limit wasn't needed. But the rest in ${co("left")} adds up, and in frame ${later.i} one step too many will be due. Then it's thrown away, and the world falls behind the clock.`];
    const caught = L.slice(2).some(r => r.due > 1 && r.ms < r.k * STEP), top = longest(inp);   // top > round 1: 9 to 11 figures, the rounds grow for a while
    return [`Of every minute, the walk takes ${c} seconds, so ${STEP - c} are left for photos. A photo takes ${DRAW} seconds: in the long run, that's enough for ${photos(inp)}. ${call ? caught ? "After the phone call you could catch up, because a walk takes less than a minute." : "So after the phone call, the rounds stay that long." : most < NONE ? "The limit is never needed." : top > L[0].ms ? `So the rounds never take more than ${top} seconds, and the town keeps up with the clock.` : "The town keeps up with the clock, however many photos there are."}`,
      `Of every ${STEP} ms, the step takes ${c}, so ${STEP - c} are left for drawing. A frame needs ${DRAW}: in the long run, that's ${frames}. ${call ? caught ? "After the slow frame the loop could catch up, because a step takes less than it covers." : "So after the slow frame, the frames stay that long." : most < NONE ? `${co("max_steps")} is never needed.` : top > L[0].ms ? `So the frames never take more than ${top} ms, and the world keeps up with the clock.` : "The world runs at the same speed, however many frames there are."}`];
  }

  // ---------- the picture ----------
  const mix = (c, n) => `color-mix(in srgb, ${c} ${n}%, var(--card))`, BLUE = mix("#1f86d8", 62), ORANGE = mix("#f5a300", 66), GREY = mix("var(--ink)", 24), RED = mix("#e03131", 60), VIOLET = mix("#ae3ec9", 50);
  const CW = 21, X0 = 5, YR = 16, RH = 32, X1 = 20, SC = .7, YB = 101, BH = 17, rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const pawn = (x, y) => [...Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (.75 + i * .1875); return [x + 4.6 * Math.cos(a), y - 6 + 4.6 * Math.sin(a)]; }), [x + 2.6, y - 1.5], [x + 6.2, y + 10], [x - 6.2, y + 10], [x - 2.6, y - 1.5]];
  // several blocks side by side as one shape
  const blocks = (x, y, w, h, n) => Array.from({ length: n }, (_, i) => { const q = rect(x + i * w, y, w, h); return [...q, q[0], q[1]]; }).flat();
  function board(s, inp, C) {
    const S = [], n = inp.n, c = cost(inp), xm = X0 + FULL * CW;
    // the town: every figure is worth 5 seconds, and after twelve of them the minute is over
    S.push({ s: "text", k: "cap", x: 118, y: 7, v: C ? `${n} object${n === 1 ? "" : "s"}: one step takes ${c} ms` : `${n} figure${n === 1 ? "" : "s"}: one walk takes ${c} s` }, { s: "text", k: "min", x: xm, y: 7, v: C ? "STEP: 60" : "1 minute" });
    for (let i = 1; i <= MAX; i++) { const x = X0 + (i - 1) * CW, on = i <= n; S.push({ s: "poly", k: "c" + i, pts: rect(x, YR, CW, RH), fill: on ? "var(--card)" : i <= FULL ? mix("#f5a300", 26) : "var(--card)", line: "var(--pbd)", tap: "n" + i, lbl: C ? `${i} object${i === 1 ? "" : "s"}` : `${i} figure${i === 1 ? "" : "s"}` }); }
    for (let i = 1; i <= n; i++) S.push({ s: "poly", k: "p" + i, pts: pawn(X0 + (i - .5) * CW, YR + RH / 2), fill: i <= FULL ? BLUE : RED, line: "var(--ink)" });
    S.push({ s: "poly", k: "line", open: true, cls: "on", pts: [[xm, YR - 4], [xm, YR + RH + 4]] });
    // the clock, the town and Sami, or the variables
    const r = s.cur || s.rows[s.rows.length - 1], ys = YR + RH + 8, half = s.half;
    const box = (i, v, o = {}) => { const x = 5 + i * 101, w = i < 2 ? 98 : 134; S.push({ s: "poly", k: "b" + i, pts: rect(x, ys, w, 24), fill: o.fill || "var(--card)", line: "var(--inbd)" }, o.pic ? { s: "pic", k: "child", pic: o.pic, x: x + 18, y: ys + 12, r: 20 } : null, { s: "text", k: "bt" + i, x: x + (o.pic ? 78 : w / 2), y: ys + 12, v }); };
    if (C) { box(0, r ? `steps = ${r.k}` : "steps"); box(1, r ? `left = ${r.left}` : "left = 0"); box(2, r && !half ? `frame_ms = ${r.ms}` : `frame_ms = ${STEP}`, s.asleep ? { fill: RED } : {}); }
    else { box(0, `Clock ${mmss(s.clock)}`); box(1, `Town ${mmss(s.town * STEP)}`); box(2, `Sami ${s.asleep ? "asleep" : "awake"}`, { pic: "child", ...(s.asleep ? { fill: RED } : {}) }); }
    // one bar for each round: grey is left over from before, then the walks, then the photo
    const yb = YB + ROUNDS * BH, grid = [[X1, YB]]; for (let m = 1; m * STEP * SC + X1 < 342; m++) grid.push([X1 + m * STEP * SC, YB], [X1 + m * STEP * SC, yb], [X1 + m * STEP * SC, YB]);
    for (let m = 1; m <= 7; m++) S.push({ s: "text", k: "g" + m, x: X1 + m * STEP * SC, y: YB - 8, v: C ? m * STEP : m === 1 ? "1 min" : m });
    S.push({ s: "text", k: "gr", x: 18, y: YB - 8, v: C ? "frame" : "round" });
    if (s.cur) S.push({ s: "poly", k: "band", pts: rect(0, YB + (s.rows.length - 1) * BH, 346, BH), fill: "var(--acsoft)", line: "none" });
    S.push({ s: "poly", k: "grid", open: true, pts: grid, line: "var(--inbd)" }, { s: "poly", k: "zero", open: true, pts: [[X1, YB], [X1, yb]], line: "var(--ink)" });
    s.rows.forEach((q, j) => { const y = YB + j * BH + 1.5, h = BH - 3; let x = X1; const put = (k, w, m, fill) => { if (w > 0 && m) S.push({ s: "poly", k: k + j, pts: blocks(x, y, w * SC, h, m), fill, line: "var(--ink)" }); x += w * SC * m; };
      S.push({ s: "text", k: "r" + j, x: 9, y: y + h / 2, v: q.i }); put("o", q.left, 1, GREY); put("w", c, q.k, BLUE); if (q.rings) put("h", q.rings, 1, VIOLET); if (!q.half) put("f", DRAW, 1, ORANGE); });
    // the limit
    const yl = yb + 7, other = inp.most === NONE ? 2 : inp.most;
    [[NONE, C ? "max_steps = 99" : "No limit"], [other, C ? `max_steps = ${other}` : `At most ${walks(other)}`]].forEach(([v, t], i) => { const on = inp.most === v, x = 5 + i * 170; S.push({ s: "poly", k: "m" + i, pts: rect(x, yl, 166, 29), fill: on ? "var(--acsoft)" : "var(--card)", ...(on ? { cls: "on" } : {}), tap: "m" + v, lbl: `${t}${on ? ", chosen" : ""}` }, { s: "circle", k: "mo" + i, x: x + 13, y: yl + 14.5, r: 5, cls: "on", fill: on ? "var(--ac)" : "var(--card)" }, { s: "text", k: "mt" + i, x: x + 91, y: yl + 14.5, v: t }); });
    const HH = yl + 31;
    return [
      { t: "scene", x: [0, 346], y: [0, HH], h: HH + 14, down: true, can: C ? "Press a place in the row, or a limit" : "Press a place in the row, or a limit", shapes: S.filter(Boolean), alt: C ? `${n} objects, and one bar for each frame: ${s.rows.map(q => q.ms + " ms").join(", ") || "none yet"}` : `${n} figures, and one bar for each round: ${s.rows.map(q => q.ms + " seconds").join(", ") || "none yet"}` },
      { t: "vars", more: true, items: C ? [["world", s.town], ["frames", half ? 0 : s.rows.length], ...(inp.most < NONE ? [["thrown away", `${s.lost} ms`]] : [])] : [["Photos so far", half ? 0 : s.rows.length], ["Town behind the clock", mmss(s.clock - s.town * STEP)], ...(inp.most < NONE ? [["Let go", `${s.lost} seconds`]] : [])] },
    ];
  }
})();
// ==== gfx.shaders ====
// Light and shade worked out for each pixel by itself: nine friends paint one board each of a flat fence, and it looks like a round tower. The rule they start with allows "minus light", so a second lamp makes everything black.
(() => {
  const ALL = ["front", "left", "right"], TOWER = [-4, -3, -2, -1, 0, 1, 2, 3, 4], N = 9, five = [...Array(N).keys()];
  const SHADE = ["#15171c", "#3f434b", "#696e79", "#959aa5", "#c5cad3", "#fbfcfd"];
  const NB = "\u00a0", co = t => `<code>${t}</code>`, num = v => v < 0 ? "−" + -v : String(v), dec = v => num(+v.toFixed(2));
  const front = d => Math.sqrt(25 - d * d);
  // how far a 5 cm arrow reaches towards a lamp: whole centimetres for the everyday view, the exact dot product for the code
  const cm = (d, L) => L === "left" ? 0 - d : L === "right" ? d : Math.round(front(d)), dot = (d, L) => L === "front" ? front(d) / 5 : cm(d, L) / 5;
  const cut = (v, away) => away === "zero" ? Math.max(0, v) : v, sum = (d, lit, away, f) => lit.reduce((a, L) => a + cut(f(d, L), away), 0);
  const spoons = (d, lit, away) => Math.max(0, Math.min(5, sum(d, lit, away, cm))), light = (d, lit, away) => +Math.max(0, Math.min(1, sum(d, lit, away, dot))).toFixed(2);
  const sp = n => n === 1 ? "1 spoon" : n + " spoons", same = (a, b) => JSON.stringify(a) === JSON.stringify(b), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const opt = (...L) => L.map(([e, c]) => ({ e, c }));
  const pick = (look, f) => look.reduce((b, d, i) => f(d) > f(look[b]) ? i : b, 0);   // the first board with the highest value

  PLAY({
    id: "gfx.shaders",
    name: { e: "A second lamp goes on. Why is the tower black now?", c: "One small program per pixel: where does max(0, n·l) go?" },
    story: { e: "You and eight friends paint a flat fence, one board each. It should look like a round tower with lamps shining on it.", c: "Nine pixels in a row, and one fragment shader that runs once for each of them. It works out light and shade." },
    task: ({ away }) => away === "minus" ? { e: "Say before each Next how white the board gets. Then change the sheet so that no lamp takes light away.", c: "Say before each Next how bright the pixel gets. Then change the line so that no lamp takes light away." }
      : { e: "Say before each Next how white the board gets. Then turn a few arrows: what does the fence look like?", c: "Say before each Next how bright the pixel gets. Then turn a few normals: what does the row look like?" },
    press: { e: "Press a lamp: on or off. Press line 2 of the sheet to change it. Press a board to turn its arrow.", c: "Press a lamp: on or off. Press the line under the picture to change it. Press a pixel to turn its normal." },
    watch: { e: "The numbers under each board. What does a lamp do to a board whose arrow points away from it?", c: "The values of n·l under each pixel. What does a lamp do to a pixel whose normal points away from it?" },
    got({ away, look }) {
      const r = same(look, TOWER), e = `Everybody knew only their own arrow and the lamps${r ? ", and still a flat fence can look round" : ". That's enough for light and shade"}.`, c = `Each run of ${co("shade")} knew only its own normal and the lamps. That's enough for light and shade.`;
      return away === "zero" ? { e: `${e} It works with any number of lamps, because a lamp gives light or nothing. It never takes any away.`, c: `${c} With ${co("max(0, n·l)")} for each lamp, light can only be added, however many lamps there are.` }
        : { e: `${e} But the sheet doesn't know what light is. If it allows minus, one lamp eats up the light of another.`, c: `${c} But n·l can be negative, and without a ${co("max(0, …)")} for each lamp, one lamp cancels another.` };
    },
    quiz: { q: { e: "You add one more lamp to a painted picture and work out the light again. A few places get darker. What went wrong?", c: "You add one more light to a scene, and some pixels get darker. What is the most likely reason?" },
      opts: [{ e: "The rule takes light away for that lamp", c: "n·l is added without max(0, …)" }, { e: "That lamp is too weak", c: "The new light is too weak" }, { e: "Somebody copied from the board next door", c: "Pixels read their neighbours' colours" }], a: 0,
      why: { e: "A weak lamp gives little, but it never takes anything away. If a place gets darker, the rule must have taken light off. That's a good test for every rule about light.", c: "A weak light adds little, but it can't make anything darker. If a pixel loses light, a negative n·l has slipped into the sum. A good test: add a light, and no pixel may get darker." } },
    start: { lamps: ["left", "right"], away: "minus", look: TOWER },
    inputs: [
      { k: "lamps", n: { e: "Lamps that are on", c: "lamps" }, t: "many", opts: [["front", { e: "In front", c: "front" }], ["left", { e: "On the left", c: "left" }], ["right", { e: "On the right", c: "right" }]] },
      { k: "away", n: { e: "Line 2: an arrow points away from a lamp", c: "n·l is below 0" }, t: "pick", opts: [["minus", { e: "Take the cm off", c: "add it as it is" }], ["zero", { e: "Add nothing", c: "max(0, n·l)" }]] },
      { k: "look", n: { e: "How far each arrow points to the right (left: minus)", c: "normals, sideways × 5" }, t: "list", max: 40 },
    ],
    fix(inp, k) { if (k === "lamps") inp.lamps = ALL.filter(L => inp.lamps.includes(L)); return inp; },
    check: ({ look }) => look.length !== N || look.some(d => !Number.isInteger(d) || d < -5 || d > 5) ? "Type nine whole numbers from -5 to 5, one for each board. 0 points straight at you, -5 to the left, 5 to the right." : "",
    tries: [
      { n: { e: "One lamp: can you see the mistake?", c: "One lamp hides the bug" }, inp: { lamps: ["left"], away: "minus", look: TOWER } },
      { n: { e: "The front lamp first, then the left one", c: "front, then left" }, inp: { lamps: ["front", "left"], away: "minus", look: TOWER } },
      { n: { e: "Other arrows: the corner of a house", c: "Other normals: a corner" }, inp: { lamps: ["front", "right"], away: "zero", look: [-4, -4, -4, -4, -4, 3, 3, 3, 3] } },
    ],
    random(r) {
      const from = L => L[Math.floor(r() * L.length)];
      return { lamps: from([["left", "right"], ["front", "left"], ["front", "right"], ALL, ["left", "right"], ["left"], ["front"]]).slice(), away: r() < .55 ? "minus" : "zero",
        look: from([TOWER, TOWER, TOWER.map(d => -d), [-4, -4, -4, -4, 0, 4, 4, 4, 4], [-3, -2, -1, 0, 1, 2, 3, 4, 5], [0, 2, 4, 2, 0, -2, -4, -2, 0], [-5, -4, -3, 0, 0, 0, 3, 4, 5]]).slice() };
    },
    hint: { e: "The arrows alone decide the shape. With 4, 3, 2, 1, 0, -1, -2, -3, -4 the fence looks hollow, like half a pipe.", c: "The normals alone decide the shape. With 4, 3, 2, 1, 0, -1, -2, -3, -4 the row looks hollow, like half a pipe." },
    code: ({ away }) => `def dot(a, b):                # how well two directions fit
    return a[0] * b[0] + a[1] * b[1]

def shade(normal, lamps):     # runs once for each pixel
    light = 0
    for lamp in lamps:        # a uniform: the same for all
        towards = dot(normal, lamp)
        light += ${away === "zero" ? "max(0, towards)" : "towards"}
    return max(0, min(1, light))

def frame(normals, lamps):    # on a GPU: in parallel
    return [round(shade(n, lamps), 2) for n in normals]`,
    run({ lamps, away, look }, add) {
      const s = { on: [], lit: five.map(() => null), me: null, ln: [] }, minus = away === "minus", tower = same(look, TOWER), frames = [], total = P => P.reduce((x, y) => x + y, 0);
      const B = i => "board " + (i + 1), P = i => `pixel ${i}`, Cap = t => t[0].toUpperCase() + t.slice(1), loop = n => [12, 5, ...Array(n).fill([6, 7, 2, 8]).flat(), 9];
      const all = lit => { s.lit = five.map(() => lit); s.me = "all"; s.ln = []; frames.push(look.map(d => light(d, lit, away))); };
      // the lines of the sheet that this board needs: 1 towards a lamp, 2 away from one, 3 below 0 or above 5
      const used = (d, lit) => { const t = sum(d, lit, away, cm), L = [0, 1, 2].filter(n => n === 2 ? t < 0 || t > 5 : lit.some(l => n ? cm(d, l) < 0 : cm(d, l) > 0)); return L.length ? L : [0]; };
      add(null, s, `Everybody starts with black paint. A sheet says how many spoons of white you mix into it, from 0 to 5. All nine sheets are the same.`,
        `${co("shade")} is the fragment shader: a small program that runs once for each pixel. It returns how bright that one pixel is, from 0 to 1.`);
      s.me = "arrows";
      add(null, s, `Only the arrows are different. ${tower ? "Each one shows which way this part of a real round tower would face: at the left end to the left, in the middle straight at you." : "Each one shows which way this piece of wall would face if it were real."} All of them are 5 cm long.`,
        `What differs is ${co("normal")}: which way the surface faces at this pixel, seen from above. Every normal has length 1. In a real shader it comes in as a <b>varying</b>, or from a <b>normal map</b>.`);
      if (!lamps.length) { all([]); add([12, 5, 6, 9], s, "No lamp is on, so there's nothing to add. All nine boards stay black. Switch on a lamp.", `${co("lamps")} is empty, so the loop never runs and ${co("light")} stays 0. Switch on a lamp.`); return frames; }

      // the first lamp: one board that faces it, one that faces away, then all at once
      const A = lamps[0], a = pick(look, d => dot(d, A)), z = pick(look, d => -dot(d, A)), one = [A], va = cm(look[a], A), vz = cm(look[z], A);
      s.on = one.slice(); s.lit[a] = one; s.me = a; s.ln = used(look[a], one);
      add(loop(1), s, `The ${A} lamp goes on. The arrow of ${B(a)} ${va === 5 ? "reaches 5 cm towards it. The sheet says: 5 spoons of white." : va > 0 ? `is slanted, so it reaches only ${va} cm towards the lamp. The sheet says: ${sp(va)} of white.` : va === 0 ? "points neither towards it nor away from it. That makes 0 spoons." : `points away from it, ${-va} cm the other way. That gives no white at all.`}`,
        `The ${A} lamp is on. For ${P(a)}, ${co("dot(normal, lamp)")}, or n·l for short, is ${dec(dot(look[a], A))}. ${va > 0 ? "The better the two directions fit, the closer this gets to 1." : va === 0 ? "The two directions are at a right angle, so there is no light." : "Below 0 means: the surface faces away from the lamp."}`);
      if (vz !== va) {
        s.lit[z] = one; s.me = z; s.ln = used(look[z], one);
        add(loop(1).slice(1), s, vz < 0 ? `The arrow of ${B(z)} points away from the lamp, ${-vz} cm the other way. ${minus ? `The sheet says: take ${vz === -1 ? "it" : "them"} off. That's below 0, so the board stays black.` : "The sheet says: add nothing. So the board stays black."}` : vz === 0 ? `The arrow of ${B(z)} points past the lamp, neither towards it nor away. So it gets no white.` : `The arrow of ${B(z)} points more to the side. It reaches only ${vz} cm towards the lamp, so it gets ${sp(vz)}.`,
          vz < 0 ? `For ${P(z)} it's ${dec(dot(look[z], A))}: the normal points away from the lamp. ${minus ? `${co("light")} falls below 0, and the last line turns that into 0.` : `${co("max(0, towards)")} makes 0 out of it, so nothing is added.`}` : vz === 0 ? `For ${P(z)} it's 0: the normal and the light are at a right angle.` : `For ${P(z)} it's ${dec(dot(look[z], A))}. The surface faces more to the side here, so it gets less light.`);
      }
      all(one);
      const shape = f => new Set(look.map(d => f(d, one, away))).size > 1;
      add([12], s, `All the others do the same, at the same moment. ${shape(spoons) ? tower ? "The fence is still flat, but it looks round. Nobody has painted a tower: everybody worked out one number." : "The fence is still flat, but the light makes it look as if it weren't." : "Every board gets the same, so the fence looks as flat as it is."}`,
        `${co("frame")} calls ${co("shade")} for every pixel. A GPU runs these calls in parallel. ${shape(light) ? "No line says which shape to draw: it comes from the light on each pixel alone." : "All pixels get the same value, so no shape can be seen."}`,
        { q: { e: "Boards 3 and 4 are side by side. What does the painter of board 4 have to know about board 3?", c: "Pixels 2 and 3 are side by side. What does the run for pixel 3 have to know about pixel 2?" }, opts: opt(["How white it is", "Its brightness"], ["Where its arrow points", "Its normal"], ["Nothing", "Nothing"]), a: 2,
          why: { e: "Your own arrow and the lamps are enough. That's why all nine can work at the same moment, and nobody has to wait.", c: `${co("shade")} gets its own normal and the lamps, and that's all. It can't see what other runs return, so none of them has to wait.` } });

      // every further lamp: the board that points furthest away from it, then all.
      // Spoons are rounded and n·l isn't, so each view compares its own numbers, and a question is only asked where both agree
      lamps.slice(1).forEach((L, k) => {
        const old = lamps.slice(0, k + 1), lit = lamps.slice(0, k + 2), n = lit.length, i = pick(look, d => -dot(d, L)), d = look[i], v = cm(d, L), nl = dec(dot(d, L));
        const turn = f => { const was = f(d, old, away), now = f(d, lit, away); return { was, now, res: now > was ? 0 : now === was ? 1 : 2 }; }, E = turn(spoons), C = turn(light);
        const parts = lit.map(l => cut(cm(d, l), away)), exact = lit.map(l => cut(dot(d, l), away)), tot = total(parts), raw = +total(exact).toFixed(2), chain = (P, f) => P.map((x, j) => j ? (x < 0 ? `− ${f(-x)}` : "+ " + f(x)) : f(x)).join(" ").replace(/ /g, NB);
        s.on = lit.slice(); s.lit[i] = lit; s.me = i; s.ln = used(d, lit);
        const why = v < 0 ? minus ? E.was ? { e: `Its arrow points away from the ${L} lamp, ${-v} cm the other way. The sheet says: take ${v === -1 ? "it" : "them"} off.`, c: `n·l is ${nl} for the ${L} lamp, and the code adds it as it is.` } : { e: "It was black already, and below 0 counts as 0.", c: "It was 0 already, and the last line never returns less than 0." } : { e: `Its arrow points away from the ${L} lamp. For that, this sheet says: add nothing.`, c: `n·l is ${nl} for the ${L} lamp, and max(0, …) turns that into 0.` }
          : v === 0 ? { e: `Its arrow points past the ${L} lamp, so there is nothing to add.`, c: `n·l is 0 for the ${L} lamp, so nothing changes.` } : E.res === 1 ? { e: "This lamp adds something, but another lamp takes as much off, or more.", c: "This n·l is above 0, but the negative one of another lamp eats it up." } : { e: `Its arrow reaches ${v} cm towards the ${L} lamp too.`, c: `n·l is ${nl} for the ${L} lamp, so light is added.` };
        add(loop(n), s, `The ${L} lamp goes on too, so everybody works it out again. ${Cap(B(i))}: ${chain(parts, num)}${NB}=${NB}${num(tot)}${tot < 0 ? ", which counts as 0" : tot > 5 ? ", and 5 is the most" : ""}. ${E.res === 2 ? `It had ${sp(E.was)} before, and now it has ${E.now ? "only " + E.now : "none"}.` : E.res === 1 ? E.now ? "It stays as white as before." : "It stays black." : "It gets whiter."}`,
          `The loop runs ${n === 2 ? "twice" : "three times"} now. ${Cap(P(i))}: ${chain(exact, dec)}${NB}=${NB}${num(raw)}${raw < 0 ? ", and the last line makes that 0" : raw > 1 ? ", and the last line cuts that to 1" : ""}. ${C.res === 2 ? "The negative value of the new lamp has eaten up light that another lamp gave." : v < 0 && !minus ? `${co("max(0, …)")} has turned the negative value into 0, so nothing is lost.` : C.res === 1 ? "The result stays the same." : "The new lamp adds light."}`,
          E.res === C.res ? { q: { e: `The ${L} lamp goes on too. What happens to board ${i + 1}?`, c: `The ${L} lamp goes on too. What happens to pixel ${i}?` }, opts: opt(["It gets whiter", "It gets brighter"], ["It stays as it is", "It stays as it is"], ["It gets darker", "It gets darker"]), a: E.res, why } : undefined);
        all(lit);
        // what this lamp has changed: which case it is, and how many boards or pixels
        const change = (f, top) => {
          const A = look.map(d => f(d, old, away)), Z = look.map(d => f(d, lit, away)), dark = Z.filter((x, j) => x < A[j]).length, more = Z.filter((x, j) => x > A[j]).length, black = look.filter((d, j) => !Z[j]);
          return black.length === N && A.some(x => x) ? ["none"] : dark ? ["dark", dark] : more ? [black.some(d => lit.some(l => cm(d, l) > 0)) ? "eaten" : black.length ? "black" : "more", more] : [minus && look.some((d, j) => cm(d, L) > 0 && Z[j] < top) ? "lost" : "same"];
        }, [eK, eN] = change(spoons, 5), [cK, cN] = change(light, 1), facing = same(lit, ["left", "right"]), e = eN === 1 ? "One board is" : eN + " boards are", c = cN === 1 ? "One pixel is" : cN + " pixels are";
        add([12], s, {
          none: `${n === 2 ? "Two lamps are on" : "All three lamps are on"}, and the whole fence is black! ${facing ? "Each arrow points towards one lamp exactly as far as it points away from the other." : `The minus of the ${L} lamp has eaten up all the light.`}`,
          dark: `One more lamp is on, and ${e.toLowerCase()} <b>darker</b> than before. No real lamp can do that.`,
          eaten: `${e} whiter now, and none is darker. But a lamp shines on a board that is still black: the minus of another lamp has eaten up that light.`,
          black: `${e} whiter now, and none is darker. Black is only what no lamp shines on.`,
          more: `${e} whiter now, and none is darker. Light on top of light can only make things brighter.`,
          lost: "No board gets whiter, although this lamp shines on the fence. The minus of another lamp eats up all its light.",
          same: "Nothing has changed: this lamp reaches no board that could get any whiter.",
        }[eK], {
          none: `${n === 2 ? "Two" : "Three"} lamps, and every pixel is 0. ${facing ? "The lamps stand opposite each other, so for every normal the two values of n·l cancel out." : `The negative values of the ${L} lamp have eaten up all the light.`}`,
          dark: `One more lamp, and ${c.toLowerCase()} <b>darker</b> than before. Adding a light must never do that.`,
          eaten: `${c} brighter, and none is darker. But somewhere n·l is above 0 for a lamp and the pixel is still 0: the negative value of another one has eaten it up.`,
          black: `${c} brighter, and none is darker. It stays dark only where no n·l is above 0.`,
          more: `${c} brighter, and none is darker. ${minus ? "No normal points away from this lamp, so nothing is taken off." : `With ${co("max(0, …)")} for each lamp, it can't be otherwise.`}`,
          lost: "No pixel gets brighter, although n·l is above 0 for some of them. The negative values of another lamp eat it all up.",
          same: "Nothing has changed: no pixel that could get brighter faces this lamp.",
        }[cK]);
      });

      // the end: what is wrong with the rule, or why it holds
      const off = d => lamps.some(L => cm(d, L) < 0), neg = look.some(off), [lostE, lostC] = [spoons, light].map(f => minus && look.some(d => f(d, lamps, "minus") < f(d, lamps, "zero"))); s.me = "all"; s.ln = [1];
      const fixQ = { q: { e: "What should line 2 of the sheet say when an arrow points away from a lamp?", c: "The last line cuts at 0 already, and that didn't help. Which change does?" }, opts: opt(["Add the cm anyway", "light += abs(towards)"], ["Add nothing for this lamp", "light += max(0, towards)"], ["Take only half of the cm off", "light += towards / 2"]), a: 1,
        why: { e: "A lamp behind a wall can't light its front, but it can't make it darker either. It just gives nothing.", c: `Each light gives something or nothing, so each needs its own ${co("max(0, …)")}. With ${co("abs")}, a light would also reach surfaces that face away from it.` } };
      const looksQ = { q: { e: "The picture looks right. Does that mean that the rule is right?", c: "The picture looks right. Does that prove that the code is right?" }, opts: opt(["Yes, you can see it", "Yes, the output is right"], ["No, other lamps can still show a mistake", "No, another set of lamps can still show a bug"]), a: 1, why: { e: "One good picture only shows that this one works. A rule about lamps should be tried with two lamps at least.", c: "One input that works proves little. Test light with two lamps at least, from different sides." } };
      const moreQ = { q: { e: "One more lamp goes on, somewhere. Can a board get darker because of it?", c: "One more lamp is added, somewhere. Can a pixel get darker because of it?" }, opts: opt(["No, it gets light or nothing", "No, 0 is the least it can add"], ["Yes, if its arrow points away from it", "Yes, if its normal points away from it"]), a: 0, why: { e: "An arrow that points away from the lamp adds nothing, and nothing is ever taken off.", c: "max(0, …) is never negative, so the sum can only grow." } };
      const lampN = lamps.length === 1 ? `Only the ${lamps[0]} lamp is on` : lamps.length === 2 ? `The ${lamps[0]} and the ${lamps[1]} lamp are on` : "All three lamps are on", single = lamps.length === 1;
      add(null, s, lostE ? `A real lamp gives light or nothing. This sheet lets it take light away. With one lamp nobody could see that, because below 0 looks just as black as 0. Now press line 2 to change it.`
        : minus ? `${lampN}, and the picture looks right. But the sheet isn't right. You just can't see it${!neg ? ": no arrow points away from a lamp" : look.some(d => off(d) && sum(d, lamps, away, cm) > 0) ? ", because the other lamps give more than enough" : ", because below 0 looks as black as 0"}. ${single ? "Switch on a second lamp." : "Turn a few arrows."}`
          : `${lampN}. ${single ? "It" : "Each"} gives light or nothing, and never takes any away. So you can switch on as many as you like: no board gets darker. Try it, or turn a few arrows.`,
        lostC ? `The ${co("max(0, …)")} in the last line comes too late: by then, a negative value has already eaten the light of another lamp. Each lamp needs its own clamp. Now press the line ${co("light += towards")}.`
          : minus ? `The values are right, but only because ${neg ? "the last line cuts off everything below 0" : "no n·l is negative here"}. ${single ? "Switch on a second lamp, and the bug can show." : "Turn a few normals, and the bug can show."}`
            : `${lampN}. With ${co("max(0, towards)")} for each lamp, the sum can only grow. This is <b>Lambert</b> light: max(0, n·l), added up over all lamps. Try more lamps, or turn a few normals.`,
        !minus ? moreQ : lostE !== lostC ? undefined : lostE ? fixQ : looksQ);
      return frames;
    },
    draw(s, { inp: { lamps, away, look }, code }) {
      const X0 = 46, W = 28, mid = i => X0 + (i + .5) * W, R1 = 154, row = L => R1 + lamps.indexOf(L) * 16, last = R1 + lamps.length * 16 + 4, foot = last + 31, H = foot + 35, sh = [], top = [], RULE = away === "zero";
      const val = v => code ? String(+v.toFixed(2)) : num(v), small = (k, x, y, v) => ({ s: "line", k, a: [x, y + 11], b: [x, y + 11], v }), word = (k, x, y, v) => code ? small(k, x, y, v) : { s: "text", k, x, y, v };   // small: a label of a line without length
      const edge = "#2b3a6b";
      sh.push({ s: "poly", k: "sky", pts: [[X0 - 5, 0], [X0 + N * W + 5, 0], [X0 + N * W + 5, 92], [X0 - 5, 92]], fill: "#2b3a6b;fill-opacity:1", line: "transparent" });
      look.forEach((d, i) => {
        const lit = s.lit[i], n = lit ? spoons(d, lit, away) : 0, me = s.me === i, x = X0 + i * W, y = i % 2 ? 22 : 7;
        (me ? top : sh).push({ s: "poly", k: "b" + i, pts: [[x + .5, y], [x + W - .5, y], [x + W - .5, 92], [x + .5, 92]], fill: SHADE[n] + ";fill-opacity:1", cls: me ? "on" : "", ...(me ? {} : { line: edge }), tap: "b" + i, lbl: `${code ? "Pixel " + i : "Board " + (i + 1)}, ${lit ? code ? "light " + light(d, lit, away) : sp(n) + " of white" : "black"}: ${d < 5 ? "turn" : "swing"} its ${code ? "normal" : "arrow"} ${d < 5 ? "to the right" : "all the way back to the left"}` });
        sh.push(small("i" + i, mid(i), 101, code ? i : i + 1));
        sh.push({ s: "arrow", k: "a" + i, a: [mid(i), 111], b: [mid(i) + d * 5, 111 + front(d) * 5], cls: me || s.me === "arrows" ? "on" : "" });
        if (lit) for (const L of lit) sh.push(word(`v${L}${i}`, mid(i), row(L), val(cut(code ? dot(d, L) : cm(d, L), away))));
        sh.push(word("n" + i, mid(i), last, lit ? code ? val(light(d, lit, away)) : n : "?"));
      });
      sh.push(...top);
      for (const L of ALL) {
        const on = s.on.includes(L), side = L !== "front", x = L === "left" ? 17 : L === "right" ? 325 : mid(4), y = side ? 58 : foot;
        if (on) sh.push({ s: "circle", k: "g" + L, x, y, r: 25, fill: "#ffcf4a;fill-opacity:.9", line: "transparent" });
        sh.push({ s: "pic", k: "l" + L, pic: "lamp", x, y, r: 28, cls: on ? "on" : "", tap: L, lbl: `The ${L} lamp is ${on ? "on" : "off"}: switch it ${lamps.includes(L) ? "off" : "on"}` });
        sh.push({ s: "text", k: "o" + L, x: side ? x : x + 62, y: side ? y + 33 : y, v: side ? on ? "on" : "off" : `front: ${on ? "on" : "off"}` });
      }
      sh.push({ s: "line", k: "rule", a: [0, last - 9], b: [X0 + N * W, last - 9], cls: "dim" }, { s: "text", k: "rs", x: 20, y: last, v: code ? "light" : "spoons" });
      for (const L of s.on) sh.push({ s: "text", k: "r" + L, x: 20, y: row(L), v: L });
      const me = typeof s.me === "number" ? s.me : null, reach = me !== null ? Math.abs(look[me]) : 0, side = me !== null && look[me] < 0 ? "left" : "right";
      const run1 = i => { const lit = s.lit[i], p = lit.map(L => cut(dot(look[i], L), away)); return [["pixel", i], ["normal", `(${val(look[i] / 5)}, ${val(front(look[i]) / 5)})`], ["light", p.map((v, j) => j ? (v < 0 ? "- " + val(-v) : "+ " + val(v)) : val(v)).join(" ") || "0"], ["returns", val(light(look[i], lit, away)), "ok"]]; };
      return [
        { t: "scene", k: "fence", mw: 470, x: [0, 346], y: [0, H - 14], h: H, down: true, can: code ? "Press a lamp or a pixel" : "Press a lamp or a board", cap: code ? "9 pixels. The normals are seen from above" : "The fence. The arrows are seen from above", alt: `${code ? "Nine pixels. Light" : "Nine boards. Spoons of white"}: ${look.map((d, i) => s.lit[i] ? code ? light(d, s.lit[i], away) : spoons(d, s.lit[i], away) : "?").join(", ")}`, shapes: sh },
        code ? { t: "lines", k: "sheet", cap: "The line in question", items: [{ k: "l1", v: `light += ${RULE ? "max(0, towards)" : "towards"}`, tap: "rule", lbl: `light += ${RULE ? "max(0, towards)" : "towards"}. Press to change this line`, cls: s.ln.includes(1) ? "on" : "" }] }
          : { t: "lines", k: "sheet", prose: true, num: true, cap: "The sheet: 1 spoon of white for each cm", items: [
            { k: "l0", v: "Arrow towards a lamp: add the cm", cls: s.ln.includes(0) ? "on" : "" },
            { k: "l1", v: `Arrow away from it: ${RULE ? "add nothing" : "take the cm off"}`, tap: "rule", lbl: `Line 2. Arrow away from the lamp: ${RULE ? "add nothing" : "take the cm off"}. Press to change it`, cls: s.ln.includes(1) ? "on" : "" },
            { k: "l2", v: "At the end: below 0 is 0, above 5 is 5", cls: s.ln.includes(2) ? "on" : "" }] },
        code ? { t: "vars", k: "one", more: true, cap: "One run of shade", items: me !== null ? run1(me) : [["pixels", N], ["runs of shade", s.lit[0] ? N : 0]] }
          : me !== null ? { t: "scene", k: "paper", more: true, mw: 330, x: [-6, 6], y: [-.7, 5.4], h: 180, cap: `The arrow of board ${me + 1} on squared paper, 1 cm each`, alt: `It reaches ${reach} cm to the ${side} and ${Math.round(front(look[me]))} cm to the front`, down: true,
            shapes: [...[...Array(11).keys()].map(x => ({ s: "line", a: [x - 5, 0], b: [x - 5, 5], cls: "dim" })), ...[...Array(6).keys()].map(y => ({ s: "line", a: [-5, y], b: [5, y], cls: "dim" })), reach ? { s: "line", k: "x", a: [0, 0], b: [look[me], 0], cls: "ok" } : null, { s: "line", k: "y", a: [look[me], 0], b: [look[me], front(look[me])], cls: "ok" }, { s: "arrow", k: "a", a: [0, 0], b: [look[me], front(look[me])], cls: "on" },
              ...(reach ? [{ s: "text", k: "tx", x: look[me] < 0 ? 2.6 : -2.6, y: 1.5, v: `to the ${side}: ${reach} cm` }] : []), { s: "text", k: "ty", x: look[me] < 0 ? 2.6 : -2.6, y: 2.5, v: `to the front: ${Math.round(front(look[me]))} cm` }] } : null,
      ];
    },
    tap(k, s, inp) {
      if (k === "rule") inp.away = inp.away === "zero" ? "minus" : "zero";
      else if (k[0] === "b") { const i = +k.slice(1); inp.look[i] = inp.look[i] === 5 ? -5 : inp.look[i] + 1; }
      else inp.lamps = ALL.filter(L => L === k ? !inp.lamps.includes(L) : inp.lamps.includes(L));
      return { inp };
    },
    goals: [
      { n: { e: "Leave the arrows as they are. Light two lamps so that both ends of the fence get 4 spoons or more", c: "Leave the normals as they are. With two lamps, get 0.8 or more for the first and the last pixel" }, ok: x => x.end && same(x.inp.look, TOWER) && x.inp.lamps.length === 2 && x.result[1][0] >= .8 && x.result[1][8] >= .8, by: { inp: { lamps: ["left", "right"], away: "zero", look: TOWER } } },
      { n: { e: "Keep \"take the cm off\" and light two lamps. The second one makes 3 boards darker or more, but none is black", c: "Keep light += towards and use two lamps. The second one makes 3 pixels darker or more, but none is 0" }, ok: x => { const R = x.result, n = R.length; return x.end && x.inp.away === "minus" && n === 2 && R[n - 1].every(v => v > 0) && R[n - 1].filter((v, i) => v < R[n - 2][i]).length >= 3; }, by: { inp: { lamps: ["front", "left"], away: "minus", look: [-3, -3, -2, -1, 0, 1, 2, 3, 3] } } },
      { n: { e: "With only the left lamp, make the fence look like two thin towers: each fades from 3 spoons or more to 0", c: "With only the left lamp, make the row look like two pillars: each fades from 0.6 or more to 0" }, ok: x => { const v = x.result[0], up = v.map((y, i) => i && y > v[i - 1] ? i : 0).filter(Boolean), fades = P => P[0] >= .6 && P[P.length - 1] === 0 && P.some(y => y > 0 && y < .6); return x.end && same(x.inp.lamps, ["left"]) && up.length === 1 && fades(v.slice(0, up[0])) && fades(v.slice(up[0])); }, by: { inp: { lamps: ["left"], away: "zero", look: [-4, -2, -1, 1, 4, -4, -2, 0, 3] } } },
    ],
    think: ["Ask what <b>one single pixel</b> has to know. Here that's its own direction and the lamps. If that's enough, all pixels can be worked out at the same time.", "How bright a dull surface is depends on how well two directions fit: which way it faces, and where the light comes from. Both must have the same fixed length, or the numbers can't be compared.", "Test light with <b>two lamps</b>, not with one. Switch one on: if any place gets darker, a minus has slipped in.", "Cut a wrong value where it appears, not at the end of the sum. By then it has already spoiled the rest."],
    life: ["When you draw a ball with a pencil, you do the same: light where it faces the lamp, dark where it faces away.", "Street painters make flat ground look like a hole or a staircase. The right lines do a part of it, light and dark paint does the rest.", "A brick wall in a game is often completely flat. A picture full of arrows, the normal map, tells the light where the gaps are."],
    map: [["One board of the fence", "One pixel"], ["The person who paints it", "One run of the fragment shader <code>shade</code>"], ["The sheet, the same for all", "The program"], ["The arrow on your board, 5 cm long", "<code>normal</code>, length 1: different for each pixel"], ["The lamps that are on", "<code>lamps</code>, a uniform: the same for all pixels"], ["How far the arrow reaches towards a lamp", "<code>dot(normal, lamp)</code>, also written n·l"], ["Reaches away: add nothing", "<code>max(0, towards)</code>"], ["Spoons of white", "The brightness that <code>shade</code> returns"]],
    limit: "Only the direction of a lamp counts here, not how far away it is or what colour it has. Shadows, shiny spots and light that comes back from other walls are left out. For the front lamp, the centimetres are rounded. With real paint, twice as many spoons of white don't look twice as bright. A real picture has millions of pixels, and a GPU works through them in groups, not all at the same moment.",
    pre: `LAMP = {"front": (0, 1), "left": (-1, 0), "right": (1, 0)}`,
    py: ({ lamps, look }) => `lamps = [LAMP[k] for k in ${JSON.stringify(lamps)}]
normals = [(d / 5, (1 - d * d / 25) ** 0.5) for d in ${JSON.stringify(look)}]
RESULT = [frame(normals, lamps[:k + 1]) for k in range(max(1, len(lamps)))]`,
    tol: .011,
  });
})();
// ==== gfx.physics ====
// A game looks at a ball only at the end of each step, so a fast ball can get through a wall without a hit. Here you follow three travelling friends by the pins in your map, and one of them is in a tiny country without leaving a pin in it.
(() => {
  const LEFT = 73, WHO = [{ k: "foot", n: "Mei", does: "walks", he: "she", pic: "walker", lo: 20, hi: 40 }, { k: "bike", n: "Hugo", does: "cycles", he: "he", pic: "bike", lo: 30, hi: 100 }, { k: "car", n: "Tess", does: "drives", he: "she", pic: "car", lo: 50, hi: 150 }];
  const START = { foot: 20, bike: 50, car: 80, wide: 20, calls: 1, rule: "pin" }, CALLS = { 1: "one call a day, in the evening", 2: "two calls a day, noon and evening", 4: "four calls a day" }, DT = { 1: "1", 2: "1 / 2", 4: "1 / 4" };
  const co = t => `<code>${t}</code>`, words = ["no", "one", "two", "three", "four"], Cap = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], opt = (...L) => L.map(([e, c]) => ({ e, c }));
  // one journey: xs = the places in front of the wall, old and x = the last step, the one that reaches the wall or jumps over it
  const trip = (v, { calls, wide, rule }) => { const d = v / calls, xs = []; let x = 0, old = 0; do { if (x) xs.push(x); old = x; x += d; } while (x < LEFT); return { v, d, xs, old, x, inside: x <= LEFT + wide, hit: rule === "thread" || x <= LEFT + wide }; };
  // the next higher speed at which no pin lands in the country, to show that a hit was luck
  const missedAt = (v, inp) => { for (let w = v + 10; w <= 150; w += 10) if (!trip(w, { ...inp, rule: "pin" }).hit) return w; return 0; };

  PLAY({
    id: "gfx.physics",
    name: { e: "No pin in Tinyland. Was Hugo never there?", c: "The ball went through the wall. Why is there no hit?" },
    story: ({ calls }) => ({ e: `Three friends travel east and call you ${calls === 1 ? "every evening" : calls === 2 ? "twice a day" : "four times a day"}. You stick a pin in your map where they are. Who was in Tinyland?`, c: "Three balls fly at a wall. The game moves them step by step, and after each step it asks: is there a hit?" }),
    task: inp => inp.rule === "thread" ? { e: "Say before each Next who is found. Then make your friends faster: does anybody still slip through?", c: "Say before each Next what touches returns. Then make the balls faster: does one still get through?" }
      : WHO.every(w => trip(inp[w.k], inp).hit) ? { e: "Say before each Next where the pin goes. Then change something until your map misses somebody.", c: "Say before each Next where the ball will be. Then change something until a ball gets through." }
      : { e: "Say before each Next where the pin goes. Then change a rule so that nobody is missed.", c: "Say before each Next where the ball will be. Then change a line so that no hit is missed." },
    press: { e: "Press a friend: 10 km more a day. Press Tinyland: 10 km wider. Press a rule to change it.", c: "Press a ball: 10 cm more per frame. Press the wall: 10 cm thicker. Press a line to change it." },
    watch: { e: "The pins. Does everybody who goes through Tinyland leave one in it?", c: "The places where x is worked out. Is one of them always in the wall?" },
    got: ({ rule }) => rule === "pin" ? { e: "A pin knows only the moment of the call. Whoever gets further between two calls than Tinyland is wide can slip through, and whether it happens is luck.", c: "The test knows only the end of each step. If a step is longer than the wall is thick, a ball can get through without a hit. That's <b>tunnelling</b>." }
      : { e: "The thread shows the whole way and not only the moments of the calls. So nobody slips through, however fast they are, and you need no extra calls.", c: "A <b>swept test</b> looks at the whole way from old to x, so no step is too long for it. It's one kind of continuous collision detection (CCD)." },
    quiz: { q: { e: "A camera at a path takes one picture a minute. There's no deer in any of them. What do you know?", c: "You double the number of steps per second. Is tunnelling gone for good?" },
      opts: [{ e: "No deer was at the path", c: "Yes, now the steps are small" }, { e: "No deer was there at those moments", c: "No, a ball twice as fast can still get through" }, { e: "The deer are afraid of the camera", c: "No, it happens more often now" }], a: 1,
      why: { e: "A deer needs only a few seconds to cross a path. Pictures show moments, and say nothing about the time in between.", c: "Steps half as long only double the speed that is safe. To be sure, no step may be longer than the wall is thick, or you test the whole way." } },
    start: START,
    inputs: [
      ...WHO.map(({ k, n, lo, hi }, i) => ({ k, n: { e: `${n}, ${["on foot", "by bike", "in an old car"][i]}: km a day`, c: `Ball ${i}: speed, cm per frame` }, t: "range", min: lo, max: hi, step: 10 })),
      { k: "wide", n: { e: "How many km wide Tinyland is", c: "How many cm thick the wall is" }, t: "range", min: 10, max: 60, step: 10 },
      { k: "calls", n: { e: "Calls a day", c: "DT, in frames" }, t: "pick", num: true, opts: [[1, { e: "1", c: "1" }], [2, { e: "2", c: "1 / 2" }], [4, { e: "4", c: "1 / 4" }]] },
      { k: "rule", n: { e: "Found means", c: "What touches looks at" }, t: "pick", opts: [["pin", { e: "a pin in it", c: "only x" }], ["thread", { e: "a thread through it", c: "from old to x" }]] },
    ],
    tries: [
      { n: { e: "Stretch a thread", c: "The swept test" }, inp: { ...START, rule: "thread" } },
      { n: { e: "Two calls a day, but faster friends", c: "Steps half as long, but faster balls" }, inp: { foot: 40, bike: 70, car: 100, wide: 20, calls: 2, rule: "pin" } },
      { n: { e: "The same trip, Tinyland is 30 km wide", c: "The same balls, a wall of 30 cm" }, inp: { ...START, wide: 30 } },
    ],
    random(r) {
      const from = L => L[Math.floor(r() * L.length)];
      return { foot: from([20, 30, 40]), bike: from([40, 50, 50, 60, 60, 70, 100]), car: from([60, 80, 90, 100, 120, 130]), wide: from([10, 20, 20, 30, 40]), calls: from([1, 1, 2, 4]), rule: from(["pin", "pin", "thread"]) };
    },
    hint: { e: "Keep the pins and make somebody 10 km faster again and again. Found, missed, found: can you see a pattern?", c: "Test only x, and make a ball 10 cm faster again and again. Hit, no hit, hit: can you see a pattern?" },
    code: ({ wide, calls, rule }) => `LEFT, RIGHT = ${LEFT}, ${String(LEFT + wide).padEnd(5)}    # the wall, in cm
DT = ${DT[calls].padEnd(5)}                # one step, in frames

def touches(old, x):      # a hit in this step?
    return ${rule === "pin" ? "LEFT <= x <= RIGHT" : "old <= RIGHT and LEFT <= x"}

def fly(speed):           # in cm per frame
    x = 0
    while x <= RIGHT:     # not behind the wall yet
        old = x
        x += speed * DT   # one step
        if touches(old, x):
            return x      # a hit, noticed at x
    return None           # behind the wall, no hit

def shoot(speeds):
    return [fly(speed) for speed in speeds]`,
    run(inp, add) {
      const { wide, calls, rule } = inp, RIGHT = LEFT + wide, pin = rule === "pin", T = WHO.map(w => trip(inp[w.k], inp)), missed = WHO.filter((w, i) => !T[i].hit), found = WHO.filter((w, i) => T[i].hit), first = T.findIndex(t => pin ? !t.hit : !t.inside), result = T.map(t => t.hit ? t.x : null);
      const s = { me: null, at: [0, 0, 0], pins: [[0], [0], [0]], gap: null, res: [null, null, null], ln: [], show: false }, L = [9, 10, 11, 12, 5];
      add(null, s, `Three roads lead east, one for each friend. All three run right through Tinyland, a very small country from km ${LEFT} to km ${RIGHT}. So all three of them will be there.`,
        `Each ball flies to the right in a lane of its own. The same wall stands in all three lanes, from ${LEFT} to ${RIGHT} cm. So every ball must hit it.`);
      s.ln = [0, 1];
      add(null, s, pin ? `You don't see your friends. You only get ${CALLS[calls]}. After each call you stick in a pin. A pin in Tinyland means: this friend was there.` : `You only get ${CALLS[calls]}. Each time you stick in a pin, and stretch a thread to it from the pin before. A thread through Tinyland means: this friend was there.`,
        `The program can't watch a ball fly. In each step it works out one new ${co("x")}, ${co("speed * DT")} further on. Then ${co("touches")} asks: ${pin ? `is ${co("x")} in the wall?` : `does the way from ${co("old")} to ${co("x")} overlap the wall?`}`);

      WHO.forEach((w, i) => {
        const t = T[i], k = t.xs.length, prev = T.reduce((b, u, j) => j < i && !u.hit ? j : b, 0), B = `Ball ${i}`, safe = t.d <= wide, alt = missedAt(t.v, inp), begin = [...(i ? [] : [17]), 8], lines = n => Array(n).fill(L).flat(); s.me = i;
        const speed = { e: `${w.n} ${w.does} ${t.v} km a day${calls > 1 ? `, so ${t.d} km from call to call` : ""}.`, c: `${B} flies ${t.v} cm per frame${calls > 1 ? `, so ${t.d} cm per step` : ""}.` };
        // where the next pin goes; asked before the first friend who is missed (or the last one, if nobody is)
        const where = { q: { e: k ? `${w.n}'s last pin is at km ${t.old}, and the next call comes ${t.d} km further on. Where will that pin be?` : `${speed.e} Where will the first pin be?`, c: k ? `${co("x")} is ${t.old}, and the next step adds ${t.d}. Where will ${co("x")} be?` : `${speed.c} Where will ${co("x")} be after one step?` },
          opts: opt(["Before Tinyland", "In front of the wall"], ["In Tinyland", "In the wall"], ["Past Tinyland", "Behind the wall"]), a: t.inside ? 1 : 2,
          why: t.inside ? { e: `${k ? `${t.old} + ${t.d} = ${t.x}` : `The first pin is at km ${t.x}`}, and Tinyland goes from km ${LEFT} to km ${RIGHT}.`, c: `${k ? `${t.old} + ${t.d} = ${t.x}` : `x is ${t.x}`}, and the wall goes from ${LEFT} to ${RIGHT}.` }
            : { e: `${k ? `${t.old} + ${t.d} = ${t.x}` : `The first pin is at km ${t.x}`}, and Tinyland ends at km ${RIGHT}. ${w.n} gets ${t.d} km further, but Tinyland is only ${wide} km wide.`, c: `${k ? `${t.old} + ${t.d} = ${t.x}` : `x is ${t.x}`}, and the wall ends at ${RIGHT}. The step is ${t.d} cm long, but the wall is only ${wide} cm thick.` } };
        const again = { q: { e: `${speed.e}${t.v > T[prev].v ? ` That's even more than ${WHO[prev].n}.` : ""} Will your map miss ${w.he === "he" ? "him" : "her"} too?`, c: `${speed.c}${t.v > T[prev].v ? ` That's even faster than ball ${prev}.` : ""} Does it get through the wall too?` },
          opts: opt(["Yes, again there's no pin in it", "Yes, again there's no hit"], ["No, this time a pin lands in it", "No, this time x lands in the wall"]), a: t.hit ? 1 : 0,
          why: t.hit ? { e: `${k ? `The pins are ${t.d} km apart, and one is at km ${t.x}` : `The very first pin is at km ${t.x}`}. Being fast isn't enough to slip through. It depends on where the pins land.`, c: `${k ? `The steps are ${t.d} cm long, and one ends at ${t.x}` : `The very first step ends at ${t.x}`}. Being fast isn't enough to get through. It depends on where the steps end.` }
            : { e: k ? `The pins are at km ${t.old} and km ${t.x}. Tinyland lies between them.` : `The very first pin is at km ${t.x}, past Tinyland already.`, c: k ? `x goes from ${t.old} to ${t.x}. The wall lies between them.` : `The very first step ends at ${t.x}, behind the wall already.` } };
        const thread = { q: { e: `${w.n}'s next pin goes to km ${t.x}, past Tinyland. Is ${w.he} found?`, c: `${co("old")} is ${t.old} and ${co("x")} is ${t.x}. Neither is in the wall. What does ${co("touches")} return?` }, opts: opt(["No, there's no pin in Tinyland", "False, x isn't in the wall"], ["Yes, the thread runs through it", "True, the way between them crosses it"]), a: 1,
          why: { e: `The rule asks for the thread now. It leads from ${k ? `km ${t.old}` : "home"} to km ${t.x}, and Tinyland lies in between.`, c: `${t.old} is not behind the wall, and ${t.x} is not in front of it. So the wall must lie on the way.` } };
        const ask = i === first ? pin ? where : thread : first < 0 ? i === 2 ? where : undefined : pin && i > first && !(i === 2 && first === 0 && T[1].hit !== T[2].hit) ? again : undefined;

        if (k) {
          s.at[i] = t.old; s.pins[i].push(...t.xs); s.ln = [];
          add([...begin, ...lines(k)], s, `${speed.e} ${k === 1 ? `${w.he === "he" ? "His" : "Her"} first pin goes to km ${t.old}, before Tinyland.` : k < 5 ? `${Cap(words[k])} calls, ${words[k]} pins: km ${and(t.xs.map(String))}. ${k === 2 ? "Both" : "All of them"} are before Tinyland.` : `After ${k} calls the pin is at km ${t.old}, still before Tinyland.`}`,
            `${speed.c} After ${k === 1 ? "one step" : k + " steps"} ${co("x")} is ${t.old}. That's less than ${co("LEFT")}, so there's no hit yet and it flies on.`);
        }
        if (!t.hit) {
          s.at[i] = LEFT + wide / 2; s.gap = i; s.ln = [];
          add(null, s, `Look, now ${w.n} is right in Tinyland! But ${w.he} doesn't call from here. So you know nothing about it, and you stick in no pin.`,
            `On the way from ${t.old} to ${t.x} the ball is right in the wall. But no line of the program works out this place. For the program, there's nothing between two steps.`, ask);
          s.gap = null;
        }
        s.at[i] = t.x; s.pins[i].push(t.x); s.res[i] = t.hit; s.ln = [1];
        const go = [...(k ? [] : begin), ...L, ...(t.hit ? [13] : [9, 14])];
        if (!t.hit) add(go, s, `${k ? `${w.n} calls from km ${t.x} and is past Tinyland. There's a pin on each side of it, but none in it.` : `The very first call comes from km ${t.x}, past Tinyland. There's no pin in it.`} So your rule says: ${w.n} was never there.`,
          `${co("x")} jumps from ${t.old} to ${t.x}. Neither place is in the wall, so ${co("touches")} returns False. The loop ends, and ${co("fly")} returns None: no hit.`);
        else if (pin) add(go, s, `The ${k ? "next" : "very first"} call comes from km ${t.x}, right in Tinyland, so ${w.n} is found. ${safe ? `That isn't luck: the pins are ${t.d} km apart, and Tinyland is ${wide} km wide. One of them had to land in it.` : alt ? `But that's luck: with ${alt} km a day there would be no pin in it.` : "But that's luck: Tinyland could just as well lie between two pins."}`,
          `${co("x")} is ${t.x}, and that's in the wall. ${co("touches")} returns True: a hit. ${safe ? `That isn't luck: each step is ${t.d} cm long, and the wall is ${wide} cm thick. One of them had to end in it.` : alt ? `But that's luck: with ${alt} cm per frame there would be no hit.` : "But that's luck: the wall could just as well stand between two steps."}`, ask);
        else add(go, s, t.inside ? `The ${k ? "next" : "very first"} call comes from km ${t.x}, in Tinyland. The thread leads into it too, so ${w.n} is found.` : `${w.n} calls from km ${t.x}, past Tinyland. There's no pin in it. But the thread from ${k ? `km ${t.old}` : "home"} to km ${t.x} runs right through it, so ${w.he} was there: found!`,
          t.inside ? `${co("old")} is ${t.old} and ${co("x")} is ${t.x}. The way between them reaches into the wall, so ${co("touches")} returns True: a hit.` : `${co("old")} is ${t.old} and ${co("x")} is ${t.x}. The way between them crosses the wall: a hit! An engine would now put the ball back to ${LEFT}, where it touches the wall first.`, ask);
      });

      // the end: what the map says, and what is true
      const longest = T.reduce((b, t, i) => t.d > T[b].d ? i : b, 0), max = T[longest].d, out = `[${result.map(v => v === null ? "None" : v).join(", ")}]`;
      s.me = null; s.ln = [1];
      if (!pin) add(null, s, "All three are found, and you needed no extra call for it. A thread has no gaps. So it doesn't matter how far somebody gets between two calls.", `${co("shoot")} returns ${out}: three hits, and no extra step for it. The swept test leaves no gap between two steps, so it doesn't matter how long a step is.`,
        { q: { e: "All three travel twice as far a day from now on. Who slips through?", c: "All three balls fly twice as fast from now on. Which one gets through?" }, opts: opt(["Nobody", "None of them"], ["Only the fastest one", "Only the fastest one"], ["Everybody without a pin in Tinyland", "Each one whose x is never in the wall"]), a: 0, why: { e: "However far apart two pins are, the thread shows the whole way between them.", c: "However far apart old and x are, the test looks at the whole way between them." } });
      else if (missed.length) {
        add(null, s, `${found.length ? `Your map has found ${and(found.map(w => w.n))}. But ${and(missed.map(w => w.n))} ${missed.length > 1 ? "were there too: their roads lead" : `was there too: ${missed[0].he === "he" ? "his" : "her"} road leads`} right through it.` : "Your map has found nobody. But all three were there: their roads lead right through it."} A pin knows only the moment of the call. What happens between two calls, it can't tell you.`,
          `${co("shoot")} returns ${out}. ${missed.length > 1 ? "Each None" : "The None"} is wrong: that ball went through the wall, and no test noticed. That's called <b>tunnelling</b>. ${co("touches")} looks only at ${co("x")}, the end of the step.`);
        s.show = true;
        add(null, s, "A thread from pin to pin shows the whole way, and it needs no extra calls. Press the second rule to try it. Then make your friends faster. Does anybody still slip through?",
          `A <b>swept test</b> looks at the whole way from ${co("old")} to ${co("x")}. Here that takes two comparisons, just as before, and no extra step. Press the second line to use it. Then make the balls faster. Does one still get through?`,
          { q: { e: "Which change finds everybody, however far they travel in a day?", c: "Which change finds every hit, however fast a ball is?" }, opts: opt(["Twice as many calls", "Twice as many steps"], ["Pins close to Tinyland count too", "A thicker wall"], ["A thread from pin to pin", "Test the whole way from old to x"]), a: 2,
            why: { e: "More calls help, and so does a wider border. But whoever is fast enough still slips through. A thread has no gaps.", c: "More steps help, and so does a thicker wall. But a ball that's fast enough still gets through. The whole way has no gaps." } });
      } else {
        add(null, s, max <= wide ? `Your map has found all three, and that isn't luck. Nobody gets further than ${max} km between two calls, and Tinyland is ${wide} km wide. So at least one pin must land in it.` : `Your map has found all three, but that was luck. ${WHO[longest].n} gets ${max} km further from call to call, and Tinyland is only ${wide} km wide. It could just as well lie between two pins.`,
          max <= wide ? `${co("shoot")} returns ${out}: three hits, and that isn't luck. The longest step is ${max} cm, and the wall is ${wide} cm thick. So at least one ${co("x")} must land in it.` : `${co("shoot")} returns ${out}: three hits, but that was luck. The longest step is ${max} cm, and the wall is only ${wide} cm thick. It could just as well stand between two steps.`,
          { q: { e: "Your map has found all three. Does this rule find everybody, however fast they are?", c: "Three balls, three hits. Does this test find every hit, however fast a ball is?" }, opts: opt(["Yes, it has just worked", "Yes, it has just worked"], ["No, a faster friend can still slip through", "No, a faster ball can still get through"]), a: 1, why: { e: `It's sure only as long as nobody gets further than ${wide} km between two calls. That's how wide Tinyland is.`, c: `It's sure only as long as no step is longer than ${wide} cm. That's how thick the wall is.` } });
        const can = WHO.some(w => { for (let v = w.lo; v <= w.hi; v += 10) if (!trip(v, inp).hit) return true; });   // can anybody be missed at all, with this Tinyland and these calls?
        add(null, s, `To be sure, friends who are twice as fast must call twice as often. With a thread they don't have to. Press the second rule to try it, or make ${can ? "somebody faster until your map misses them" : "Tinyland narrower and your friends faster until your map misses somebody"}.`, `To be sure, balls that are twice as fast need twice as many steps. A <b>swept test</b> doesn't: it looks at the whole way from ${co("old")} to ${co("x")}. Press the second line to try it, or make ${can ? "a ball faster until there's no hit" : "the wall thinner and the balls faster until there's no hit"}.`);
      }
      return result;
    },
    draw(s, { inp, code }) {
      const { wide, calls, rule } = inp, RIGHT = LEFT + wide, T = WHO.map(w => trip(inp[w.k], inp)), X0 = 80, k = 252 / Math.max(108, RIGHT + 5, ...T.map(t => t.x)), X = v => X0 + 2 + v * k, top = 27, LANE = 67, low = code ? 15 : 7, H = top + 3 * LANE + 10 + low, foot = top + 3 * LANE, xl = X(LEFT), xr = X(RIGHT), sh = [];
      const small = (k, x, y, v, cls) => ({ s: "line", k, a: [x, y + 11], b: [x, y + 11], v, cls }), box = (x, y, w, h) => { const P = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; return P; };
      const hand = (P, j) => P.flatMap((p, i) => i === j ? Array(26).fill(p) : [p]);   // more points in one corner: the hand sits there and not on the words
      sh.push({ s: "poly", k: "land", pts: hand(box(xl, 16, xr - xl, foot - 18), 1), fill: code ? "var(--inbd);fill-opacity:.3" : "var(--acsoft);fill-opacity:1", tap: "land", lbl: `${code ? `The wall, ${wide} cm thick` : `Tinyland, ${wide} km wide`}: ${wide >= 60 ? "go back to 10" : "make it 10 more"}` });
      sh.push({ s: "text", k: "name", x: (xl + xr) / 2, y: 2, v: code ? "wall" : "Tinyland" }, small("l", xl, foot + low, LEFT), small("r", xr, foot + low, RIGHT));
      WHO.forEach((w, i) => {
        const y = top + i * LANE, road = y + 50, way = code ? road : road - 12, t = T[i], me = s.me === i, P = s.pins[i], done = s.res[i] !== null, wish = s.show && s.res[i] === false;   // wish: the thread that would have shown it
        sh.push({ s: "poly", k: "box" + i, pts: hand(box(0, y + 4, X0 - 4, 54), 2), cls: me ? "on" : done ? s.res[i] ? "ok" : "bad" : "", tap: w.k, lbl: `${code ? `Ball ${i}, ${t.v} cm per frame` : `${w.n}, ${t.v} km a day`}: ${t.v + 10 > w.hi ? `go back to ${w.lo}` : "make it 10 more"}` });
        sh.push({ s: "text", k: "n" + i, x: (X0 - 4) / 2, y: y + 17, v: code ? "ball " + i : w.n }, small("v" + i, (X0 - 4) / 2, y + 32, code ? t.v + " cm" : t.v + " km a day"));
        sh.push(small("q" + i, (X0 - 4) / 2, y + 46, done ? s.res[i] ? code ? "hit" : "found" : code ? "no hit" : "missed" : "…"));
        sh.push({ s: "line", k: "road" + i, a: [X(0), road], b: [340, road] });
        if (rule === "thread") P.slice(1).forEach((x, j) => sh.push({ s: "line", k: `t${i}-${j}`, a: [X(P[j]), way], b: [X(x), way], cls: "on" }));
        if (rule === "thread" && s.res[i]) sh.push({ s: "line", k: "in" + i, a: [xl, way], b: [Math.min(X(t.x), xr), way], cls: "ok" });
        if (wish) sh.push({ s: "line", k: "wish" + i, a: [X(t.old), way], b: [X(t.x), way], cls: "wait" });
        const named = [];   // from the right: a number only where it doesn't run into the next one
        for (let j = P.length - 1, free = 999; j > 0; j--) if (X(P[j]) <= free) { named.push(j); free = X(P[j]) - 26; }
        P.forEach((x, j) => {
          if (!j) return;
          const inside = x >= LEFT && x <= RIGHT;
          if (inside) sh.push({ s: "circle", k: "c" + i, x: X(x), y: code ? road : road - 10, r: code ? 8 : 13, cls: "ok" });
          sh.push(code ? { s: "dot", k: `p${i}-${j}`, x: X(x), y: road, r: 4.5, cls: "on" } : { s: "pic", k: `p${i}-${j}`, pic: "pin", x: X(x), y: road - 9, r: 19 });
          if (named.includes(j)) sh.push(small(`m${i}-${j}`, X(x), road + (code ? 14 : 9), x));
        });
        if (s.gap === i || done && !s.res[i] && !wish) sh.push(small("no" + i, (xl + xr) / 2, road - 11, s.gap === i ? code ? "no test" : "no call" : code ? "no x" : "no pin"));
        sh.push({ s: "pic", k: "f" + i, pic: code ? "ball" : w.pic, x: Math.max(X(s.at[i]), X0 + 14), y: y + 12, r: 26 });
      });
      const pin = rule === "pin", R1 = code ? `DT = ${DT[calls]}` : Cap(CALLS[calls]), R2 = code ? `return ${pin ? "LEFT <= x <= RIGHT" : "old <= RIGHT and LEFT <= x"}` : `Found: ${pin ? "a pin in Tinyland" : "a thread through Tinyland"}`;
      const me = s.me, t = me === null ? null : T[me], now = me === null ? null : s.pins[me].length > 1 ? [s.pins[me][s.pins[me].length - 2], s.pins[me][s.pins[me].length - 1]] : [0, 0];
      return [
        { t: "scene", k: "map", mw: 480, x: [0, 346], y: [0, H - 14], h: H, down: true, cap: code ? "Three lanes, in cm. A dot: x at the end of a step" : "Your map, in km. All three roads cross Tinyland", alt: WHO.map((w, i) => `${code ? "Ball " + i : w.n}: ${s.pins[i].slice(1).join(", ") || "not started"}${s.res[i] === null ? "" : s.res[i] ? code ? ", a hit" : ", found" : code ? ", no hit" : ", missed"}`).join(". "), shapes: sh },
        { t: "lines", k: "rules", prose: !code, num: !code, cap: code ? "Two lines that you can change" : "Your two rules", items: [{ k: "r1", v: R1, tap: "calls", lbl: `${R1}. Press to change it`, cls: s.ln.includes(0) ? "on" : "" }, { k: "r2", v: R2, tap: "rule", lbl: `${R2}. Press to change it`, cls: s.ln.includes(1) ? "on" : "" }] },
        { t: "bars", k: "len", more: true, cap: code ? "Cm in one step, and the thickness of the wall" : "Km between two calls, and the width of Tinyland", items: [...WHO.map((w, i) => ({ k: w.k, n: code ? "ball " + i : w.n, v: T[i].d, cls: me === i ? "on" : "" })), { k: "land", n: code ? "wall" : "Tinyland", v: wide, cls: "ok" }] },
        code ? { t: "vars", k: "vars", more: true, cap: !t ? "The names in the program" : s.gap === null ? "The last step" : "Between two steps: x stays the same", items: !t ? [["LEFT", LEFT], ["RIGHT", RIGHT], ["DT", DT[calls]]] : [["old", now[0]], ["x", now[1]], ["LEFT", LEFT], ["RIGHT", RIGHT], ["touches(old, x)", s.res[me] ? "True" : "False", s.res[me] ? "ok" : ""]] } : null,
      ];
    },
    tap(k, s, inp) {
      const w = WHO.find(w => w.k === k);
      if (w) inp[k] = inp[k] + 10 > w.hi ? w.lo : inp[k] + 10;
      else if (k === "land") inp.wide = inp.wide >= 60 ? 10 : inp.wide + 10;
      else if (k === "calls") inp.calls = { 1: 2, 2: 4, 4: 1 }[inp.calls];
      else inp.rule = inp.rule === "pin" ? "thread" : "pin";
      return { inp };
    },
    goals: [
      { n: { e: "Keep the pin rule. Change what you like until all three get through Tinyland without a pin in it", c: "Test only x. Change everything else as you like until all three balls get through the wall without a hit" }, ok: x => x.end && x.inp.rule === "pin" && x.result.every(v => v === null), by: { inp: { foot: 30, bike: 50, car: 100, wide: 10, calls: 1, rule: "pin" } } },
      { n: { e: "Four calls a day, and still the pin rule: find a speed at which somebody slips through", c: "DT = 1 / 4, and still only x is tested: find a speed at which a ball gets through" }, ok: x => x.end && x.inp.rule === "pin" && x.inp.calls === 4 && x.result.includes(null), by: { inp: { ...START, car: 130, calls: 4 } } },
      { n: { e: "One call a day, the pin rule, Hugo at 50 km a day: make Tinyland just wide enough to catch him wherever it lies", c: "DT = 1, only x is tested, ball 1 at 50 cm per frame: make the wall just thick enough to catch it wherever it stands" }, ok: x => x.end && x.inp.rule === "pin" && x.inp.calls === 1 && x.inp.bike === 50 && x.inp.wide === 50, by: { inp: { ...START, wide: 50 } } },
    ],
    think: ["Ask what the program <b>really knows</b>. It knows the places at the end of each step. Whatever happens in between, you have to work out yourself.", "Compare two lengths: how far a thing gets in one step, and how thick the thinnest wall is. If the step is longer, something can get through.", "Don't trust one good run. Try a slow ball, a fast one and a very fast one. The very fast one may be caught, while the one in the middle gets through.", "Smaller steps cost time for everything in the game. A swept test is only needed for what is fast, such as bullets."],
    life: ["On the map in your phone, the bus hasn't reached your stop yet, and a moment later it's past it. The map gets a new place only now and then.", "In films, wheels sometimes seem to turn backwards. There are too few pictures for each turn of the wheel.", "If you look at a pot of milk only every few minutes, it can boil over between two looks."],
    map: [["A friend on the road", "A ball in its lane"], ["Tinyland, from border to border", "The wall, from <code>LEFT</code> to <code>RIGHT</code>"], ["A call, and the pin for it", "The end of a step, and the new <code>x</code>"], ["The way from call to call", "<code>speed * DT</code>"], ["More calls a day", "Smaller steps: a smaller <code>DT</code>"], ["Found: a pin in Tinyland", "<code>LEFT &lt;= x &lt;= RIGHT</code>: a test at the end of the step"], ["Found: a thread through Tinyland", "<code>old &lt;= RIGHT and LEFT &lt;= x</code>: a swept test"], ["In Tinyland, but missed", "Tunnelling"]],
    limit: "Tinyland, the distances and the speeds are invented. A real ball stops at the wall or bounces off, while your friends travel on. The thread and the swept test take the way between two points as straight, but a real road can bend round a country. A ball also has a size, so its edge touches the wall before its middle does. In a real game things move in all directions, and a swept test has to follow whole shapes, not single points.",
    py: ({ foot, bike, car }) => `shoot([${foot}, ${bike}, ${car}])`,
  });
})();
// ==== gfx.raytracing ====
// A small ray tracer, seen from above: one line for each field of a photo, from the camera to the first thing it meets. At a mirror the line goes on, and a second line asks for the lamp. So the heap of clothes behind the camera gets into the photo.
(() => {
  const W = 12, H = 9, CX = 6, CY = 3, N = 8, S = [...Array(N).keys()].map(i => (2 * i - 7) / 8), CAT = [3, 6.5, .8];
  const PLANT = [1.8, 3.9, 6, 8.1, 10.2], MESS = [1.3, 4.3, 7.7, 10.7], LAMP = { left: [.8, 2.9], right: [11.2, 2.9] };
  const START = { mirror: 4, mess: 2, plant: 5, lamp: "right", look: 4 };
  const COL = { wall: ["#efe2c4", "#8d836d"], cat: ["#f3a75c", "#94602c"], plant: ["#86c486", "#4d7a4d"], mess: ["#b79ae0", "#6d558f"] };
  const co = t => `<code>${t}</code>`, Cap = t => t[0].toUpperCase() + t.slice(1), opt = (...L) => L.map(([e, c]) => ({ e, c })), num = v => +v.toFixed(2), THIN = "var(--mute);stroke-width:1.5;stroke-dasharray:3 5;stroke-opacity:.8";
  const room = ({ mirror, mess, plant, lamp }) => ({ things: { cat: CAT, plant: [PLANT[plant - 1], 5, .55], mess: [MESS[mess - 1], 1.2, 1.1] }, lamp: LAMP[lamp], mir: [(mirror - 1) * 1.5, (mirror + 1) * 1.5] });
  // how far along the line until it meets this circle; Infinity: it misses it, or the circle lies behind
  const meet = ([cx, cy, r], x, y, dx, dy) => { const a = dx * dx + dy * dy, b = (cx - x) * dx + (cy - y) * dy, q = b * b - a * ((cx - x) ** 2 + (cy - y) ** 2 - r * r); return b > 0 && q > 0 ? (b - Math.sqrt(q)) / a : Infinity; };
  // everything about one field: the lines to draw, what it shows, and the lines of the program that run
  const cast = (i, inp) => {
    const { things, lamp, mir } = room(inp), T = Object.entries(things), segs = [], calls = [], run = [[], [], []]; let x = CX, y = CY, dx = S[i], dy = 1, name, mirrored = false;
    for (;;) {
      const part = run[mirrored ? 1 : 0]; part.push(14, 6);
      const tx = ((dx > 0 ? W : 0) - x) / dx, ty = ((dy > 0 ? H : 0) - y) / dy; let t = Math.min(tx, ty); name = dy > 0 && ty < tx && x + ty * dx > mir[0] && x + ty * dx < mir[1] ? "mirror" : "wall";
      for (const [k, c] of T) { const u = meet(c, x, y, dx, dy); part.push(7, 8, 9); if (u < t) { t = u; name = k; part.push(10); } }
      part.push(7, 11, 15); calls.push({ x, y, dx, dy, name, hx: x + t * dx, hy: y + t * dy }); segs.push({ a: [x, y], b: [x + t * dx, y + t * dy], t: mirrored ? "mir" : "cam" }); x += t * dx; y += t * dy;
      if (name !== "mirror") break;
      part.push(16); dy = -dy; mirrored = true;
    }
    const lx = lamp[0] - x, ly = lamp[1] - y, near = T.map(([k, c]) => [k, meet(c, x, y, lx, ly)]).filter(p => p[1] < 1).sort((p, q) => p[1] - q[1]), own = near.some(p => p[0] === name), by = near.map(p => p[0]), cut = near.length ? Math.max(0, near[0][1]) : 1;
    run[2].push(17); for (const [k, c] of T) { run[2].push(18, 19); if (meet(c, x, y, lx, ly) < 1) { run[2].push(20); break; } } if (!near.length) run[2].push(18, 21);
    segs.push({ a: [x, y], b: [x + cut * lx, y + cut * ly], t: near.length ? "cut" : "lamp" }); if (near.length) segs.push({ a: [x + cut * lx, y + cut * ly], b: lamp, t: "rest" });
    return { i, x, y, name, mirrored, dark: near.length > 0, own, by, segs, calls, run };
  };
  const shot = inp => S.map((_, i) => cast(i, inp));

  PLAY({
    id: "gfx.raytracing",
    name: { e: "The mess is behind the camera. Why is it in the photo?", c: "One ray for each pixel: what does trace do at a mirror?" },
    story: { e: "A friend wants a photo of your room. You tidy up only what the camera looks at. Your clothes lie in a heap behind the camera.", c: "A tiny ray tracer, seen from above: three circles, a lamp, a mirror on the wall, and an image of eight pixels." },
    task: inp => shot(inp).some(p => p.name === "mess") ? { e: "Say before each Next what the field shows. Then get the mess out of the photo without tidying up.", c: "Say before each Next what trace returns. Then get \"mess\" out of the image." }
      : { e: "Say before each Next what the field shows. Then move one thing: which fields of the photo change?", c: "Say before each Next what trace returns. Then move one thing: which pixels change?" },
    press: { e: "Press the mirror, the plant, the mess or the lamp to move it. At the end, press a field to see its lines.", c: "Press the mirror, the plant, the mess or the lamp to move it. At the end, press a pixel to see its rays." },
    watch: { e: "The lines. Which things change the photo although the camera doesn't look at them?", c: "The rays. Which circles change the image although no ray from the camera hits them?" },
    got: { e: "Each field asks: what's the first thing on my line? A mirror passes the question on, and one more line asks for the lamp. So things that the camera doesn't look at count too.", c: "The program asks only for the nearest hit. At a mirror, trace calls itself and asks again. For the light it sends a shadow ray. These extra rays go where the camera doesn't look, and they cost time." },
    quiz: { q: { e: "You can see a friend's eyes in a mirror. Can she see yours?", c: "A second lamp comes into the scene. Which rays are added?" },
      opts: [{ e: "Yes, the line works both ways", c: "One more shadow ray for each spot shown" }, { e: "No, a mirror shows her only herself", c: "One more camera ray for each pixel" }, { e: "Only if the mirror is big enough for both", c: "None, only the numbers change" }], a: 0,
      why: { e: "Light takes the same way in both directions. That's also why you may follow it backwards: from the camera to the things, and on to the lamp.", c: "The camera rays still meet the same things. But at the spot that a pixel shows, the program has to ask once more: is the way to this lamp free?" } },
    start: START,
    inputs: [
      { k: "mirror", n: { e: "Mirror, from left to right", c: "MIRROR, from left to right" }, t: "range", min: 1, max: 7, step: 1, fmt: (v, code) => code ? `${(v - 1) * 1.5} to ${(v + 1) * 1.5}` : `place ${v}` },
      { k: "plant", n: { e: "Plant, from left to right", c: "x of the plant" }, t: "range", min: 1, max: 5, step: 1, fmt: (v, code) => code ? String(PLANT[v - 1]) : `place ${v}` },
      { k: "mess", n: { e: "Mess, from left to right", c: "x of the mess" }, t: "range", min: 1, max: 4, step: 1, fmt: (v, code) => code ? String(MESS[v - 1]) : `place ${v}` },
      { k: "lamp", n: { e: "The lamp stands", c: "LAMP" }, t: "pick", opts: [["left", { e: "on the left", c: "left" }], ["right", { e: "on the right", c: "right" }]] },
      { k: "look", n: { e: "At the end, show the lines of field", c: "At the end, show the rays of pixel" }, t: "range", min: 1, max: 8, step: 1, fmt: (v, code) => String(code ? v - 1 : v) },
    ],
    tries: [
      { n: { e: "The mirror one place to the right", c: "MIRROR one place to the right" }, inp: { ...START, mirror: 5, look: 6 } },
      { n: { e: "The lamp on the other side", c: "LAMP on the other side" }, inp: { ...START, lamp: "left", look: 3 } },
      { n: { e: "The plant in front of the camera", c: "The plant in front of the camera" }, inp: { ...START, plant: 3 } },
    ],
    random(r) { const n = k => 1 + Math.floor(r() * k); return { mirror: n(7), mess: n(4), plant: n(5), lamp: r() < .5 ? "left" : "right", look: n(8) }; },
    hint: { e: "A line leaves the mirror at the same angle as it came. Follow it with your finger before you press Next.", c: "At the mirror only dy changes its sign, so the ray leaves at the same angle. Follow it with your finger." },
    code: inp => { const { things, lamp, mir } = room(inp); return `LAMP, MIRROR = (${lamp.join(", ")}), (${mir.join(", ")})    # mirror: from, to
things = {"cat": (${CAT.join(", ")}), "plant": (${things.plant.join(", ")}),
          "mess": (${things.mess.join(", ")})}   # x, y, radius

def first_hit(x, y, dx, dy):       # what does it meet first?
    near, name = wall(x, y, dx, dy)    # "wall" or "mirror"
    for thing, circle in things.items():
        t = meet(circle, x, y, dx, dy)   # inf: it misses
        if t < near:
            near, name = t, thing
    return name, x + near * dx, y + near * dy

def trace(x, y, dx, dy):           # what does this ray see?
    name, x, y = first_hit(x, y, dx, dy)
    if name == "mirror":
        return trace(x, y, dx, -dy)    # ask again from there
    lx, ly = LAMP[0] - x, LAMP[1] - y
    for circle in things.values():     # the shadow ray
        if meet(circle, x, y, lx, ly) < 1:
            return "dark " + name
    return name

def photo(slopes):                 # one ray for each pixel
    return [trace(6, 3, dx, 1) for dx in slopes]`; },
    run(inp, add) {
      const P = shot(inp), s = { f: [], segs: [], done: 0, all: false, calls: [], ret: false, n: [0, 0, 0] }, F = i => i + 1, the = n => "the " + n, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
      const hidden = Object.entries(room(inp).things).filter(([k, c]) => k !== P[0].name && meet(c, CX, CY, S[0], 1) < Infinity).map(([k]) => the(k)).concat("the wall");   // what else lies on the first line, further away
      const what = p => p.name === "wall" ? !p.mirrored ? "the wall" : p.y < .01 ? "the wall behind the camera" : p.x < .01 ? "the wall on the left" : "the wall on the right" : p.name === "cat" && p.mirrored ? "the cat from behind" : the(p.name);
      const lightE = p => !p.dark ? "The way to the lamp is free, so it's bright." : p.own ? "This side is turned away from the lamp, so it's dark." : `But ${the(p.by[0])} is in the way to the lamp, so it's dark.`;
      const tooE = (p, more) => !p.dark ? `The way to the lamp is free here too, so ${more ? "they're" : "it's"} bright.` : p.own ? `This side is turned away from the lamp too, so ${more ? "they're" : "it's"} dark.` : `${Cap(the(p.by[0]))} is in the way here too, so ${more ? "they're" : "it's"} dark.`;
      const lightC = (p, m) => !p.dark ? `The shadow ${m ? "rays get" : "ray gets"} to the lamp, so the result is "${p.name}"${m ? " each time" : ""}.` : p.own ? `This side is turned away from the lamp, so the shadow ${m ? "rays start" : "ray starts"} right into the circle: "dark ${p.name}".` : `The shadow ${m ? "rays hit" : "ray hits"} the circle "${p.by[0]}" before ${m ? "they get" : "it gets"} to the lamp: "dark ${p.name}"${m ? " each time" : ""}.`;
      const hitC = p => p.name === "wall" ? what(p) : `the circle "${p.name}"`, same = (p, q) => p && q && !p.mirrored && !q.mirrored && p.name === q.name && p.dark === q.dark && p.own === q.own && p.by[0] === q.by[0];
      const firstMir = P.findIndex(p => p.mirrored), firstDark = P.findIndex((p, i) => p.dark && !p.own && !p.mirrored && i > 0), isIn = P.some(p => p.name === "mess"), shaded = P.findIndex(p => p.by.includes("mess") && !p.own);
      add(null, s, "Your room, seen from above. The camera looks at the blue part, and there everything is tidy. Behind the camera lies a heap of clothes: the mess.",
        `The scene from above. ${co("things")} holds circles, each with x, y and a radius. The camera is at (6, 3) and looks at the wall at y = 9. A piece of that wall is a mirror.`);
      add(null, s, "At the top is the photo: eight fields in a row. For each field, draw a straight line from the camera. The first thing that the line meets is what the field shows.",
        `The image has 8 pixels. ${co("photo")} sends one ray through each of them, from the far left to the far right. ${co("trace")} says what a ray sees.`);

      for (let i = 0, j; i < N; i = j) {
        const p = P[i], w = what(p), q = P[i - 1], again = q && q.name === p.name && !q.mirrored && !p.mirrored, too = same(p, q), k = p.mirrored ? 1 : 0;
        j = i + 1; while (too && j < N && same(P[j], p)) j++;   // fields that show the same as the one before go together
        const G = P.slice(i, j), more = G.length > 1, cam = p.segs.filter(g => g.t === "cam"), other = p.name === "mess" ? "The wall behind the camera" : "The mess behind the camera";
        const qMir = { q: { e: `The line for field ${F(i)} meets the mirror. What does this field show?`, c: `${co("first_hit")} returns "mirror" for pixel ${i}. What does ${co("trace")} do now?` }, opts: opt(["Only the glass of the mirror", "It returns \"mirror\""], [other, "It sends the same ray on through the wall"], [Cap(w), "It calls itself, with dy turned round"]), a: 2,
          why: { e: `A mirror has no picture of its own. The line leaves it at the same angle, back into the room, and there it meets ${w}.`, c: `A mirror has no colour of its own. A new ray starts there, with ${co("-dy")}: it leaves at the same angle, back into the room.` } };
        const qDark = p.dark && !p.own && { q: { e: `The line for field ${F(i)} meets ${w}. But ${the(p.by[0])} is between this spot and the lamp. What does the field show?`, c: `The ray of pixel ${i} hits ${w}. But ${the(p.by[0])} is between this spot and the lamp. What does ${co("trace")} return?` }, opts: opt([Cap(the(p.by[0])), `"${p.by[0]}"`], [`${Cap(w)}, but dark`, `"dark ${p.name}"`], [`${Cap(w)}, bright`, `"${p.name}"`]), a: 1,
          why: { e: `Only the first thing on the line from the camera is in the field. ${Cap(the(p.by[0]))} isn't on this line. It only keeps the light away.`, c: `The camera ray decides what the pixel shows. ${Cap(the(p.by[0]))} is only on the shadow ray, so it takes away the light and nothing else.` } };
        const names = ["cat", "wall", "mirror", "plant"].filter(n => n !== p.name).slice(0, 2);
        const qFirst = { q: { e: `The line for field ${F(i)} goes far to the left. What does it meet first?`, c: `The ray of pixel ${i} goes far to the left. What does ${co("first_hit")} find?` }, opts: opt([Cap(the(names[0])), `"${names[0]}"`], [Cap(the(p.name)), `"${p.name}"`], [Cap(the(names[1])), `"${names[1]}"`]), a: 1, why: { e: `Follow the line from the camera with your finger. ${Cap(w)} is the first thing on it.`, c: `${co("first_hit")} keeps the smallest distance, and that's ${w} here.` } };
        s.f = G.map(p => p.i);

        if (!i || i === firstMir) {   // step by step: first the line from the camera, then what follows from it
          s.segs = cam; s.n[0]++; s.calls = p.calls.slice(0, 1); s.ret = false;
          if (k) add(p.run[0], s, `Field ${F(i)}: the line meets the mirror. A mirror has no picture of its own. So the line goes on, back into the room and at the same angle, and asks again: what do I meet first?`,
            `Pixel ${i}: ${co("first_hit")} returns "mirror". So ${co("trace")} calls itself: from this spot, with ${co("dy")} turned round. That's a <b>reflection ray</b>.`, qMir);
          else add([24, ...p.run[0]], s, `Field 1: the line goes far to the left, and the first thing it meets is ${w}. ${p.name === "wall" ? "So this field shows a piece of wall." : `${Cap(and(hidden))} behind it ${hidden.length > 1 ? "stay" : "stays"} hidden, because only the first thing counts.`}`,
            `Pixel 0: ${co("first_hit")} works out how far away the wall and each circle are on this ray, and keeps the nearest: "${p.name}".`, firstMir < 0 && firstDark < 0 ? qFirst : undefined);
          s.segs = p.segs; s.n[1] += k; s.n[2]++; s.calls = p.calls; s.ret = true; s.done = j;
          if (k) add([...p.run[1], ...p.run[2]], s, p.name === "mess" ? `It meets the mess! The camera looks the other way, and still field ${F(i)} shows your clothes. ${lightE(p)}` : `It meets ${w}. So field ${F(i)} shows ${p.name === "wall" ? "a wall" : P.some(o => o.name === p.name && !o.mirrored) ? "its other side," : "something"} that the camera can't see without the mirror. ${lightE(p)}`.replace("side, that", "side, which"),
            `The new ray hits ${hitC(p)}. ${lightC(p)} The inner ${co("trace")} returns that, and the outer one passes it on.`);
          else add(p.run[2], s, `Is it bright there? Draw a second line, from this spot to the lamp. ${p.dark ? p.own ? "This side is turned away from the lamp, so no light gets there. Field 1 is dark." : `${Cap(the(p.by[0]))} is in the way, so no light gets there. Field 1 is dark.` : "Nothing is in the way, so the light gets there. Field 1 is bright."}`,
            `Is this spot lit? ${co("trace")} sends a <b>shadow ray</b> to the lamp. ${p.dark ? p.own ? `It starts right into the circle, because this side is turned away from the lamp. So the result is "dark ${p.name}".` : `The circle "${p.by[0]}" is in the way, so the result is "dark ${p.name}".` : `No circle is in the way, so the result is "${p.name}".`}`);
          continue;
        }
        s.segs = G.flatMap(p => p.segs); s.n[0] += G.length; s.n[1] += k; s.n[2] += G.length; s.calls = P[j - 1].calls; s.done = j;
        const lab = (one, many, f) => more ? `${many} ${f(i)} ${G.length > 2 ? "to" : "and"} ${f(j - 1)}` : `${one} ${f(i)}`, dir = q.mirrored && p.x > q.x + .3 ? "further to the right" : q.mirrored && p.x < q.x - .3 ? "further to the left" : "at another angle";
        add(G.flatMap(p => [...p.run[0], ...p.run[1], ...p.run[2]]), s, k ? `Field ${F(i)}: the mirror again. This line comes back ${dir} and meets ${w}. ${lightE(p)}` : `${lab("Field", "Fields", F)}: ${w}${again ? " again" : p.name === "wall" ? "" : ". What's behind it stays hidden"}. ${too ? tooE(p, more) : lightE(p)}${i === firstDark && !P.some(o => o.name === p.by[0]) ? ` ${Cap(the(p.by[0]))} isn't in the photo, but its shadow is.` : ""}`,
          k ? `Pixel ${i}: "mirror" again, so there's one more reflection ray. It hits ${hitC(p)}. ${lightC(p)}` : `${lab("Pixel", "Pixels", x => x)}: the nearest hit is ${hitC(p)}${again ? " again" : ""}. ${lightC(p, more)}`, i === firstDark ? qDark : undefined);
      }

      const total = s.n[0] + s.n[1] + s.n[2]; s.f = []; s.segs = []; s.calls = [];
      add(null, s, `The photo is done, and ${isIn ? "the mess is in it" : "there's no mess in it"}. Eight fields needed ${total} lines: one from the camera for each field${s.n[1] ? ", one more for each field with the mirror" : ""}, and one to the lamp for each spot.`,
        `The image is done, with ${total} rays: ${s.n[0]} from the camera, ${s.n[1]} reflection ${s.n[1] === 1 ? "ray" : "rays"} and ${s.n[2]} shadow rays. Each one is tested against one circle after the other. With millions of triangles, a <b>BVH</b> lets it skip most of them.`);
      s.all = true;
      add(null, s, isIn ? "Now get the mess out of the photo. Don't tidy up: hang the mirror somewhere else, or put something in the way. Press a field of the photo to see its lines." : `${shaded < 0 ? "The mess is still in your room, but no line meets it." : `The mess isn't in the photo, but it keeps the light away from field ${F(shaded)}.`} Move the mirror, the plant or the lamp, and see what changes. Press a field of the photo to see its lines.`,
        isIn ? `Now get "mess" out of the image: move the mirror, or put a circle in the way. Press a pixel to see its rays.` : `${shaded < 0 ? `The circle "mess" is still in ${co("things")}, but no ray hits it.` : `No pixel shows "mess", but it's on the shadow ray of pixel ${shaded}.`} Move the mirror, the plant or the lamp. Press a pixel to see its rays.`,
        { q: { e: "You move something that isn't in the photo. Can the photo change?", c: "You move a circle that no pixel shows. Can the image change?" }, opts: opt(["Yes, by its shadow or in a mirror", "Yes, by a shadow or a reflection"], ["No, because the camera can't see it", "No, because it's outside the image"]), a: 0, why: { e: "The first line goes only where the camera looks. But the lines from the mirror and to the lamp can go anywhere in the room.", c: "Camera rays go only where the camera looks. Reflection rays and shadow rays can go anywhere in the scene." } });
      return P.map(p => (p.dark ? "dark " : "") + p.name);
    },
    draw(s, { inp, code, end }) {
      const K = 26, X0 = 17, F0 = 13, top = F0 + 89, X = x => X0 + x * K, Y = y => top + (H - y) * K, HH = top + H * K + 20, { things, lamp, mir } = room(inp), P = shot(inp), sh = [], CW = 312 / N, pt = p => [X(p[0]), Y(p[1])], small = (k, x, y, v) => ({ s: "line", k, a: [x, y + 11], b: [x, y + 11], v });
      const look = s.all ? inp.look - 1 : null;
      // the photo
      P.forEach((p, i) => {
        const seen = i < s.done, on = s.f.includes(i) || i === look, x = X0 + i * CW;
        sh.push({ s: "poly", k: "f" + i, pts: [[x + 1, F0], [x + CW - 1, F0], [x + CW - 1, F0 + 29], [x + 1, F0 + 29]], fill: seen ? COL[p.name][p.dark ? 1 : 0] + ";fill-opacity:1" : "var(--card);fill-opacity:1", cls: on ? "on" : "", ...(s.all ? { tap: "f" + (i + 1), lbl: `${code ? "Pixel " + i : "Field " + (i + 1)}: ${p.dark ? "dark " : ""}${p.name}${p.mirrored ? ", in the mirror" : ""}. Show its ${code ? "rays" : "lines"}` } : {}) });
        sh.push(small("n" + i, x + CW / 2, F0 - 9, code ? i : i + 1), seen ? small("w" + i, x + CW / 2, F0 + 37, p.name) : { s: "text", k: "q" + i, x: x + CW / 2, y: F0 + 14, v: "?" });
        if (seen && (p.dark || p.mirrored)) sh.push(small("d" + i, x + CW / 2, F0 + 50, p.dark ? "dark" : "mirror"));
      });
      // the room
      const floor = [[X(0), Y(H)], [X(W), Y(H)], [X(W), Y(0)], [X(0), Y(0)]];
      sh.push({ s: "poly", k: "room", pts: floor, fill: "color-mix(in srgb,var(--card),#ffd97a 15%);fill-opacity:1" });
      for (const [n, [cx, cy, r]] of Object.entries(things)) {
        const d = Math.hypot(cx - lamp[0], cy - lamp[1]), mid = Math.atan2(cy - lamp[1], cx - lamp[0]), half = Math.asin(r / d), at = (w, l) => [lamp[0] + l * Math.cos(w), lamp[1] + l * Math.sin(w)], edge = w => at(w, Math.min(((Math.cos(w) > 0 ? W : 0) - lamp[0]) / Math.cos(w), ((Math.sin(w) > 0 ? H : 0) - lamp[1]) / Math.sin(w))), len = Math.sqrt(d * d - r * r);
        const turn = c => { let w = Math.atan2(c[1] - lamp[1], c[0] - lamp[0]) - mid; while (w > Math.PI) w -= 2 * Math.PI; while (w < -Math.PI) w += 2 * Math.PI; return w; }, corners = [[0, 0], [W, 0], [W, H], [0, H]].map(c => [turn(c), c]).filter(c => Math.abs(c[0]) < half).sort((a, b) => a[0] - b[0]).map(c => c[1]);
        sh.push({ s: "poly", k: "shade-" + n, pts: [at(mid - half, len), edge(mid - half), ...corners, edge(mid + half), at(mid + half, len)].map(pt), fill: "color-mix(in srgb,var(--card),#1b2230 22%);fill-opacity:1", line: "transparent" });
      }
      sh.push({ s: "poly", k: "fan", pts: [pt([CX, CY]), [X(0), Y(H)], [X(W), Y(H)]], fill: "#4aa3ff;fill-opacity:.2", line: "transparent" }, { s: "poly", k: "walls", pts: [...floor, floor[0]], open: true });
      sh.push({ s: "poly", k: "mirror", pts: [[X(mir[0]), top - 30], [X(mir[1]), top - 30], [X(mir[1]), top], [X(mir[0]), top]], fill: "#9fd3f5;fill-opacity:.55", tap: "mirror", lbl: `The mirror: hang it ${inp.mirror < 7 ? "one place to the right" : "back on the far left"}` }, { s: "text", k: "mt", x: X(mir[0] + 1.5), y: top - 15, v: "mirror" });
      sh.push({ s: "circle", k: "glow", x: X(lamp[0]), y: Y(lamp[1]), r: 27, fill: "#ffcf4a;fill-opacity:.8", line: "transparent" });
      // all lines at the end, thin
      if (s.all) P.forEach((p, i) => { if (i !== look) p.segs.filter(g => g.t === "cam" || g.t === "mir").forEach((g, j) => sh.push({ s: "line", k: `a${i}-${j}`, a: pt(g.a), b: pt(g.b), line: THIN })); });
      const cover = ([dx, dy]) => P.flatMap(p => p.segs).filter(({ a, b, t }) => t !== "rest" && [...Array(60).keys()].some(j => Math.abs((a[0] + (b[0] - a[0]) * j / 59 - things.plant[0]) * K - dx) < 17 && Math.abs((things.plant[1] - a[1] - (b[1] - a[1]) * j / 59) * K - dy) < 8)).length;
      const word = { cat: [0, 13], mess: [0, 17], plant: [[-30, -10], [12, -26], [30, -12]].reduce((b, o) => cover(o) < cover(b) ? o : b) };   // the word "plant" stands where the fewest lines of this room run through it
      for (const [n, c] of Object.entries(things)) sh.push({ s: "circle", k: n, x: X(c[0]), y: Y(c[1]), r: c[2] * K, fill: COL[n][0] + ";fill-opacity:.9", ...(n === "cat" ? {} : { tap: n, lbl: `The ${n}: move it ${inp[n] < (n === "mess" ? 4 : 5) ? "one place to the right" : "back to the left"}` }) }, { s: "pic", k: "i" + n, pic: { cat: "cat", plant: "flower", mess: "shirt" }[n], x: X(c[0]), y: Y(c[1]) - { cat: 5, plant: 0, mess: 6 }[n], r: { cat: 22, plant: 20, mess: 28 }[n] }, small("t" + n, X(c[0]) + word[n][0], Y(c[1]) + word[n][1], n));
      sh.push({ s: "pic", k: "lamp", pic: "lamp", x: X(lamp[0]), y: Y(lamp[1]), r: 24, tap: "lamp", lbl: `The lamp stands on the ${inp.lamp}: put it on the other side` });
      const segs = s.all ? P[look].segs : s.segs;
      segs.forEach((g, j) => sh.push(g.t === "cam" || g.t === "mir" ? { s: "arrow", k: "s" + j, a: pt(g.a), b: pt(g.b), cls: "on" } : g.t === "lamp" ? { s: "line", k: "s" + j, a: pt(g.a), b: pt(g.b), line: "#c27c00;stroke-width:3" } : { s: "line", k: "s" + j, a: pt(g.a), b: pt(g.b), ...(g.t === "cut" ? { cls: "bad" } : { line: THIN }) }));
      sh.push({ s: "pic", k: "cam", pic: "camera", x: X(CX), y: Y(CY), r: 24 });
      const sum = s.n[0] + s.n[1] + s.n[2], on = s.all ? [look] : s.f, calls = s.all ? P[look].calls : s.calls, last = P[on[on.length - 1]], ret = last ? (last.dark ? "dark " : "") + last.name : "";
      return [
        { t: "scene", k: "room", mw: 470, x: [0, 346], y: [0, HH - 14], h: HH, down: true, can: `Press mirror, plant, mess${s.all ? `, lamp or a ${code ? "pixel" : "field"}` : " or lamp"}`, cap: code ? "The image, and below it the scene from above" : "The photo, and below it your room from above", alt: `The photo: ${P.map((p, i) => i < s.done ? (p.dark ? "dark " : "") + p.name + (p.mirrored ? " in the mirror" : "") : "?").join(", ")}`, shapes: sh },
        { t: "vars", k: "count", more: true, cap: code ? "Rays so far" : "Lines so far", items: [[code ? "camera rays" : "from the camera", s.n[0]], [code ? "reflection rays" : "from the mirror", s.n[1]], [code ? "shadow rays" : "to the lamp", s.n[2]], ["together", sum, "on"]] },
        code && calls.length ? { t: "frames", k: "calls", more: true, cap: `Calls of trace for ${on.length > 1 ? "the last of these pixels" : "this pixel"}${calls.length > 1 ? ", the newest on top" : ""}`, items: calls.map((c, j) => ({ k: "c" + j, n: `trace(${num(c.x)}, ${num(c.y)}, ${c.dx}, ${c.dy})`, vars: [["name", `"${c.name}"`], ["x", num(c.hx)], ["y", num(c.hy)], ...(s.ret ? [["returns", `"${ret}"`, "ok"]] : [])], cls: j === calls.length - 1 ? "on" : "" })) } : null,
      ];
    },
    tap(k, s, inp) {
      if (k === "mirror") inp.mirror = inp.mirror % 7 + 1;
      else if (k === "plant") inp.plant = inp.plant % 5 + 1;
      else if (k === "mess") inp.mess = inp.mess % 4 + 1;
      else if (k === "lamp") inp.lamp = inp.lamp === "left" ? "right" : "left";
      else inp.look = +k.slice(1);
      return { inp };
    },
    goals: [
      { n: { e: "Get the cat into the photo twice: from the front, and from behind in the mirror", c: "Get \"cat\" twice in one image: by a camera ray and by a reflection ray" }, ok: x => { const P = shot(x.inp); return x.end && P.some(p => p.name === "cat" && !p.mirrored) && P.some(p => p.name === "cat" && p.mirrored); }, by: { inp: { ...START, mirror: 2, look: 3 } } },
      { n: { e: "The perfect photo: no field is dark, and there's no mess in it", c: "No pixel is dark, and none of them is \"mess\"" }, ok: x => x.end && shot(x.inp).every(p => !p.dark && p.name !== "mess"), by: { inp: { ...START, mirror: 5, plant: 1 } } },
      { n: { e: "The mess isn't in the photo, but its shadow is", c: "No pixel is \"mess\", but one is dark because of it" }, ok: x => { const P = shot(x.inp); return x.end && P.every(p => p.name !== "mess") && P.some(p => p.by.includes("mess")); }, by: { inp: { ...START, lamp: "left", mirror: 5, look: 5 } } },
    ],
    think: ["Ask what <b>one single pixel</b> needs. It needs one answer: what's the first thing on my line? The same few lines of code then make the whole picture.", "A mirror needs no picture and no special drawing. Ask the same question again, from another place and in another direction.", "Always take the <b>nearest</b> hit, not the first one in the list. What comes later on the line is hidden.", "Count the rays: one from the camera for each pixel, one more at each mirror, one to each lamp for each hit. That's where the time goes."],
    life: ["Before you sell a mirror or a shiny kettle online, look closely at your photo of it. What else can people see in it?", "At a narrow corner, a round mirror on a pole shows you the cars behind the corner. Their light takes the way over the mirror.", "If you can't see the driver's face in the mirror of a lorry, the driver can't see you in it either. The line works both ways."],
    map: [["One field of the photo", "One pixel"], ["The line from the camera", "A camera ray: <code>trace(6, 3, dx, 1)</code>"], ["The first thing on the line", "<code>first_hit</code>: the smallest distance wins"], ["At the mirror the line goes on", "<code>trace</code> calls itself with <code>-dy</code>: a reflection ray"], ["The line from the spot to the lamp", "A shadow ray: <code>meet(…) &lt; 1</code> means that something is in the way"], ["Cat, plant and mess", "Circles in <code>things</code>"], ["The finished photo", "The list that <code>photo</code> returns"]],
    limit: "Your room is flat here, and the photo has only one row. A real picture has millions of pixels, and its rays also go up and down. All things are round, the lamp is one single point, and the lamp and the camera are never in the way of a line. A spot is bright or dark here, and nothing in between. In a real room, the angle and the distance of the lamp count too, and some light comes back from the walls and the mirror. Path tracing follows that light as well.",
    pre: `from math import inf, sqrt
SLOPES = [(2 * i - 7) / 8 for i in range(8)]
def wall(x, y, dx, dy):
    tx = ((12 if dx > 0 else 0) - x) / dx
    ty = ((9 if dy > 0 else 0) - y) / dy
    if dy > 0 and ty < tx and MIRROR[0] < x + ty * dx < MIRROR[1]:
        return ty, "mirror"
    return min(tx, ty), "wall"
def meet(circle, x, y, dx, dy):
    cx, cy, r = circle
    a = dx * dx + dy * dy
    b = (cx - x) * dx + (cy - y) * dy
    q = b * b - a * ((cx - x) ** 2 + (cy - y) ** 2 - r * r)
    return (b - sqrt(q)) / a if b > 0 and q > 0 else inf`,
    py: () => "photo(SLOPES)",
  });
})();
// ==== gfx.color ====
// Two windows half open let in only 44 of 100 parts of light: a stored colour value is a place on a curve, so mix the light and not the numbers
(() => {
  const co = t => `<code>${t}</code>`, GAMMA = 2.2, WIN = ["red", "green", "blue"], TINT = ["#e0463c", "#2a9d57", "#3a6be0"], STEPS = 16, cap1 = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c }));
  // the program itself. even() rounds like Python: .5 goes to the even number
  const even = v => { const f = Math.floor(v), d = v - f; return d < .5 ? f : d > .5 ? f + 1 : f + f % 2; };
  const toLight = v => (v / 255) ** GAMMA, toStored = l => even(255 * l ** (1 / GAMMA));
  const mixNumbers = (a, b, t) => a.map((x, i) => even(x + (b[i] - x) * t));
  const mixLight = (a, b, t) => a.map((x, i) => { const p = toLight(x), q = toLight(b[i]); return toStored(p + (q - p) * t); });
  const gradient = (a, b, mix) => Array.from({ length: STEPS + 1 }, (_, i) => mix(a, b, i / STEPS)), lightOf = p => p.reduce((s, v) => s + toLight(v), 0);
  // what the two views show: a shutter's number from 0 to 10, and parts of light from 0 to 100 (very small ones with one decimal)
  const num = v => String(+(v / 25.5).toFixed(1)), parts = l => l < .02 ? +(100 * l).toFixed(1) : Math.round(100 * l), sum = L => +L.reduce((s, v) => s + v, 0).toFixed(1), dec = p => (p / 100).toFixed(p % 1 ? 3 : 2), hex = p => "#" + p.map(v => v.toString(16).padStart(2, "0")).join(""), list = p => co(`[${p.join(", ")}]`), plus = (L, f) => { const S = L.filter(Boolean); return S.length > 1 ? `${S.map(f).join(" + ")} = ${f(sum(S))}` : f(sum(S)); }, same = p => p;
  const both = ({ r1, g1, b1, r2, g2, b2 }) => [[r1, g1, b1], [r2, g2, b2]], put = (a, b) => ({ r1: a[0], g1: a[1], b1: a[2], r2: b[0], g2: b[1], b2: b[2] }), eq = (p, q) => p.join() === q.join();
  const RED = [255, 0, 0], GREEN = [0, 255, 0], BLUE = [0, 0, 255], YELLOW = [255, 255, 0], WHITE = [255, 255, 255], DARK = [0, 0, 0];
  const STAGE = [[RED, "red"], [YELLOW, "yellow"], [GREEN, "green"], [[0, 255, 255], "light blue"], [BLUE, "blue"], [[255, 0, 255], "pink"], [WHITE, "white"], [DARK, "dark"]], stageName = p => (STAGE.find(x => eq(x[0], p)) || [])[1];
  // everything the sentences need to know about two colours: a, by numbers (n), by light (m), b, and the light of each
  function facts(inp) {
    const [a, b] = both(inp), n = mixNumbers(a, b, .5), m = mixLight(a, b, .5), P = [a, n, m, b].map(p => p.map(v => parts(toLight(v)))); P[2] = a.map((x, i) => parts((toLight(x) + toLight(b[i])) / 2));
    const T = P.map(sum), moves = [0, 1, 2].filter(i => a[i] !== b[i]), is = (p, q) => eq(a, p) && eq(b, q) || eq(a, q) && eq(b, p);
    const kind = !moves.length ? "same" : is(RED, GREEN) ? "rg" : is(BLUE, YELLOW) ? "by" : T[2] - T[1] <= 3 ? "near" : eq(a, DARK) || eq(b, DARK) ? "dark" : "any";
    return { a, b, n, m, P, T, moves, stay: [0, 1, 2].filter(i => a[i] === b[i]), kind };
  }

  PLAY({
    id: "gfx.color",
    name: { e: "Both windows half open. Why is the stage so dark?", c: "Mix two colours: average the numbers, or the light?" },
    story: { e: "A puppet theatre under the roof! The sun shines through three coloured windows onto a white stage. You slide the shutters.", c: "A gradient runs from pixel a to pixel b. Each pixel stores three values: red, green and blue." },
    task: { e: "Stop halfway between two scenes. Where has the light gone? Then press a stage for another colour.", c: "Look at the middle of the gradient. Where has the light gone? Then press a or b for another colour." },
    press: { e: "Press the stage of scene A or scene B, and it gets the next colour.", c: "Press the pixel a or b, and it gets the next colour." },
    watch: { e: "How far each shutter is open, and how much coloured glass you see. Which of the two is the light?", c: "The stored value under each channel, and the coloured area. Which of the two is the light?" },
    got: { e: "A shutter's number says how far it is open, not how much light gets in. So halfway between two numbers isn't halfway between two amounts of light. Turn numbers into light, mix that, and turn it back.", c: "A stored value is a place on a curve, not an amount of light. So the average of two stored values isn't the average of their light. Convert to linear light, mix there, and encode the result again." },
    quiz: { q: { e: "A shutter stands on 5. You want twice as much light from this window. Where do you push it?", c: "A grey pixel stores 120. Which value sends out twice as much light?" },
      opts: opt(["To about 7", "About 164"], ["To 10, because that's twice 5", "240, because that's twice 120"], ["Past 10, so it can't be done", "More than 255, so it can't be done"]), a: 0,
      why: { e: "On 5, only 22 of 100 parts of light get in. Twice as much is 44, and the shutter reaches that a little before 7. On 10 you'd get all 100.", c: "The curve gets steeper and steeper: twice the light needs only 2 ** (1 / 2.2), about 1.37 times the number. With 240 it would be far more than twice." } },
    start: put(RED, GREEN),
    inputs: [["r1", "Scene A: red", "a: red"], ["g1", "Scene A: green", "a: green"], ["b1", "Scene A: blue", "a: blue"], ["r2", "Scene B: red", "b: red"], ["g2", "Scene B: green", "b: green"], ["b2", "Scene B: blue", "b: blue"]].map(([k, e, c]) => ({ k, n: { e, c }, t: "range", min: 0, max: 255, step: 51, fmt: (v, code) => code ? String(v) : num(v) })),
    tries: [
      { n: { e: "Blue stage, then yellow stage", c: "Blue to yellow" }, inp: put(BLUE, YELLOW) },
      { n: { e: "Fade to dark", c: "White to black" }, inp: put(WHITE, DARK) },
      { n: { e: "Two colours that are close", c: "Two similar colours" }, inp: put([255, 153, 51], [204, 204, 51]) },
    ],
    random(r) { const L = [0, 51, 102, 153, 204, 255], one = () => L[Math.floor(r() * 6)]; for (let k = 0; k < 60; k++) { const inp = put([one(), one(), one()], [one(), one(), one()]), F = facts(inp); if (F.T[2] - F.T[1] >= 25 && F.m[F.moves[0]] - F.n[F.moves[0]] >= 23 && F.moves.some(i => F.a[i] > F.b[i]) && F.moves.some(i => F.a[i] < F.b[i])) return inp; } return put(BLUE, [255, 153, 0]); },
    hint: { e: "Press the stage of a scene for its next colour. Here you can set each shutter in steps of 2.", c: "Press a or b for the next colour. Here you can set each channel in steps of 51." },
    code: R`GAMMA = 2.2

def to_light(stored):
    return (stored / 255) ** GAMMA

def to_stored(light):
    return round(255 * light ** (1 / GAMMA))

def mix_numbers(a, b, t):
    return [round(x + (y - x) * t) for x, y in zip(a, b)]

def mix_light(a, b, t):
    mixed = []
    for x, y in zip(a, b):
        p, q = to_light(x), to_light(y)
        mixed.append(to_stored(p + (q - p) * t))
    return mixed

def light_of(pixel):
    return sum(to_light(v) for v in pixel)

def gradient(a, b, mix):
    return [mix(a, b, i / 16) for i in range(17)]`,
    run(inp, add) {
      const F = facts(inp), { a, b, n, m, P, T, moves, stay, kind } = F, N = i => WIN[i], f = moves[0], A = stageName(a), B = stageName(b), nearly = T[2] === T[0] ? "" : ", apart from rounding";
      // at: which stage the shutters belong to now. now: their numbers. set: the windows that are set by light already
      const s = { at: "a", now: a.slice(), n: false, m: false, set: [], part: false, look: null, goal: false, rest: false, eye: false, full: false }, end = [n, lightOf(n), m, lightOf(m), gradient(a, b, mixNumbers), gradient(a, b, mixLight)], step = (lines, e, c, q) => add(lines, s, e, c, q);
      if (kind === "same") {
        step(null, "Both scenes have the same colour, so every shutter has the same number before and after. What is there to mix?", `${co("a")} and ${co("b")} are the same pixel, ${list(a)}. What is there to mix?`);
        Object.assign(s, { at: "m", n: true, m: true, set: [0, 1, 2], part: true });
        step([10], "Halfway between two equal numbers is the same number again. So here nobody notices that numbers and light are two different things.", "The average of two equal values is that value again, for the numbers and for the light. That's why the mistake stays hidden in the plain areas of a picture.");
        s.full = true;
        step([23], "No shutter moves, so nothing can go wrong. Press the stage of a scene to give it another colour.", `Both gradients are the same all the way. Press ${co("a")} or ${co("b")} to change one of them.`); return end;
      }
      step(null, `${A && B ? `In scene A the stage is ${A}, in scene B it's ${B}.` : "Each scene has its own colour, mixed from the light of three windows."} In between, you slide the shutters slowly from one to the other. What does the stage look like halfway?`,
        `Two pixels: ${co("a")} is ${list(a)} and ${co("b")} is ${list(b)}. A gradient mixes them, with a bit more of ${co("b")} each time. What comes out in the middle, at ${co("t = 0.5")}?`);
      s.at = "n"; s.now = n.slice();
      step([10], `The obvious way: each shutter goes to the middle between its two numbers (0 is shut, 10 is open). ${moves.map(i => `${cap1(N(i))}: from ${num(a[i])} to ${num(b[i])}, so ${num(n[i])}.`).join(" ")}`,
        `The obvious way: ${co("mix_numbers")} takes the middle of the stored values. ${moves.map(i => `${cap1(N(i))}: ${a[i]} and ${b[i]} give ${n[i]}.`).join(" ")}`);
      s.n = true;
      const Q1 = kind === "rg" ? { q: { e: "The red shutter is on 5, the green one too. What does the stage look like?", c: "The mix is [128, 128, 0]. What does this pixel look like?" }, opts: opt(["Yellow, as bright as in the scenes", "Bright yellow"], ["Dark olive", "Dark olive"], ["Half red and half green", "Half red and half green"]), a: 1, why: { e: "Red and green light together look yellow. But on 5, so little light gets through both windows that only a dark olive is left.", c: "Red and green light together look yellow. But 128 is far less than half of the light, so only a dark olive is left." } }
        : kind === "by" ? { q: { e: "A blue stage, then a yellow one. What does it look like halfway?", c: "Blue and yellow, mixed half and half. What does the pixel look like?" }, opts: opt(["Green"], ["Grey"], ["Blue and yellow stripes"]), a: 1, why: { e: "Blue and yellow paint make green, because paint swallows light. Here light is added: red, green and blue light together look white, or grey when there's little of it.", c: "Blue and yellow paint make green, because paint swallows light. A screen adds light: three equal channels look white, or grey when they are weak." } }
          : kind === "near" ? null : { q: { e: "Each shutter stands in the middle between its two numbers. How much light falls on the stage now?", c: "Each channel holds the average of two stored values. How much light does the pixel send out?" }, opts: opt(["Exactly halfway between the two scenes", "Exactly halfway between a and b"], ["Less than that"], ["More than that"]), a: 1, why: { e: "The number at a shutter isn't an amount of light. On every number between 0 and 10, less light gets in than you'd think.", c: "A stored value isn't an amount of light. Every value between 0 and 255 stands for less light than you'd think." } };
      step([10], kind === "rg" ? "No bright yellow, only a dark olive! Both scenes are bright, but in between it gets dark. Where has the light gone?" : kind === "by" ? "All three windows are open, so together they make white. But there's so little light that the stage looks grey. Where has the rest gone?" : kind === "near" ? "The stage has a colour between the two, just as you'd expect. Is there a mistake at all?" : kind === "dark" ? "The shutters have gone half of the way. But is that half of the light?" : "The stage has a colour between the two. But is its light halfway as well?",
        kind === "rg" ? `No bright yellow: ${list(n)} is a dark olive. Both ends of the gradient are bright, and its middle isn't. Where has the light gone?` : kind === "by" ? `All three channels are equal, so ${list(n)} is a grey, not a green. But is its light halfway as well?` : kind === "near" ? `${list(n)} looks like a colour between the two. Is there a mistake at all?` : kind === "dark" ? `${list(n)} is half of every number. But is it half of the light?` : `${list(n)} is a colour between the two. But is its light halfway as well?`, Q1);
      s.part = true; s.look = f;
      const far = parts(n[f] / 255), odd = parts((n[f] / 255) ** (1 / GAMMA));
      step([20, 4], `On ${num(n[f])}, only ${P[1][f]} parts of light get through the ${N(f)} window: on 10 it's 100. The stage gets ${plus(P[1], same)} parts. ${T[0] === T[3] ? `In each scene it's ${T[0]}.` : `Halfway between the scenes would be ${T[2]}${kind === "near" ? ", so hardly any light is missing here" : ""}.`}`,
        `${co(`to_light(${n[f]})`)} is ${dec(P[1][f])}. The whole pixel sends out ${plus(P[1], dec)}. ${T[0] === T[3] ? `${co("a")} and ${co("b")} send out ${dec(T[0])} each.` : `Halfway between ${co("a")} and ${co("b")} would be ${dec(T[2])}${kind === "near" ? ", so hardly any light is missing here" : ""}.`}`,
        kind === "dark" ? null : { q: { e: `Say 100 parts of light get through a window when its shutter is on 10. How many get through on ${num(n[f])}?`, c: `255 is full light, 1.00. What does to_light(${n[f]}) return?` }, opts: opt([String(P[1][f]), dec(P[1][f])], [String(far), dec(far)], [String(odd), dec(odd)]), a: 0, why: { e: `Light gets in only where you see coloured glass. The window starts low, so up to ${num(n[f])} only ${P[1][f]} of its 100 parts are free.`, c: `(${n[f]} / 255) ** 2.2 is ${dec(P[1][f])}. The curve starts flat, so a value stands for less light than you'd think.` } });
      s.rest = true;
      step([4], `Look at the window: under the sloping roof it starts low, then it gets higher and higher. Up to ${num(n[f])} there are ${P[1][f]} parts of light, the other ${100 - P[1][f]} are behind the shutter. That's handy: in the dark, your eyes notice even a little more light, and at the low end you can add it bit by bit.`,
        "A stored value is a place on a curve: light = (stored / 255) ** 2.2. In the dark, eyes notice small differences. So the curve is flat there, and many of the 256 values are left for dark tones.");
      Object.assign(s, { rest: false, at: "m", m: true, goal: true });
      step([14, 15, 4], `So count light, not numbers. The ${N(f)} window lets in ${P[0][f]} parts in scene A and ${P[3][f]} in scene B. Halfway between them is ${P[2][f]}.`,
        `${co("mix_light")} turns the values into light first. ${cap1(N(f))}: ${co(`p = ${dec(P[0][f])}`)}, ${co(`q = ${dec(P[3][f])}`)}. The middle between them is ${dec(P[2][f])}.`);
      s.set = [f]; s.goal = false; s.now[f] = m[f]; const gap = m[f] - n[f];
      step([16, 7], `For ${P[2][f]} parts, the shutter has to stand on ${num(m[f])}, not on ${num(n[f])}.${P[2][f] === 50 ? " There, half of the glass is free." : ""} That's halfway for the light, but not for the shutter.`,
        `${co("to_stored")} goes back along the curve: ${dec(P[2][f])} of the light is stored as ${m[f]}, not as ${n[f]}.`,
        gap < 20 ? null : { q: { e: `On which number does this window let in ${P[2][f]} parts of light?`, c: `Which stored value stands for ${dec(P[2][f])} of the light?` }, opts: opt([num(n[f] - gap), String(n[f] - gap)], [num(n[f]), String(n[f])], [num(m[f]), String(m[f])]), a: 2, why: { e: `On ${num(n[f])}, only ${P[1][f]} parts got in. You need more light, so the shutter has to open further.`, c: `${n[f]} gave only ${dec(P[1][f])}. For more light, the stored value has to be larger.` } });
      s.set = [0, 1, 2]; s.now = m.slice(); s.look = null;
      const rest = moves.slice(1), off = stay.filter(i => !a[i]), on = stay.filter(i => a[i]), say = (L, one, many) => L.length ? ` ${cap1(and(L.map(N)))} ${L.length > 1 ? many : one}` : "";
      step([15, 16, 17], `${rest.map(i => `${cap1(N(i))}: ${P[0][i]} parts, then ${P[3][i]}. Halfway is ${P[2][i]}, so ${num(m[i])}.`).join(" ")}${say(off, "is closed in both scenes and stays closed.", "are closed in both scenes and stay closed.")}${say(on, "has the same number in both scenes and keeps it.", "have the same number in both scenes and keep it.")}${kind === "rg" ? " Red and green light together: now the stage is yellow!" : kind === "by" ? " All three together: white light, at half strength." : ""}`.trim(),
        `${rest.map(i => `${cap1(N(i))}: ${dec(P[0][i])} and ${dec(P[3][i])} give ${dec(P[2][i])}, stored as ${m[i]}.`).join(" ")}${say(off, "is 0 in both pixels and stays 0.", "are 0 in both pixels and stay 0.")}${say(on, "is the same in both pixels and stays as it is.", "are the same in both pixels and stay as they are.")} The mix is ${list(m)}.`.trim());
      step([20], `Now the stage gets ${plus(P[2], same)} parts, ${T[0] === T[3] ? "as much as in each scene" + nearly : "halfway between the two scenes"}. ${kind === "near" ? "By numbers it was nearly the same, because over a short way a window hardly gets higher." : "Both times you stopped halfway. The numbers were just the wrong thing to count."}`,
        `${co("mix_light")} gives ${plus(P[2], dec)} of light, ${T[0] === T[3] ? `as much as ${co("a")} and ${co("b")} have${nearly}` : `halfway between ${co("a")} and ${co("b")}`}. ${kind === "near" ? `${co("mix_numbers")} came close, because over a short way the curve is nearly a straight line.` : `${co("mix_numbers")} gave ${dec(T[1])}: it averaged places on a curve.`}`);
      s.eye = true;
      step(null, kind === "near" ? "Test it with your own eyes. The fine stripes have the colours of both scenes. Step back, or squint, until they melt. Both sides match here, because the two colours are so close."
        : "Test it with your own eyes. The fine stripes have the colours of both scenes, half and half. Step back, or squint, until they melt into one colour.",
        kind === "near" ? `Test it with your own eyes: fine stripes of ${co("a")} and ${co("b")}. Step back, or squint, until they melt. Both sides match here, because the two colours are so close.`
          : `Test it with your own eyes: fine stripes of ${co("a")} and ${co("b")}, half and half. Step back, or squint, until they melt into one colour.`);
      s.full = true; const lost = `halfway there are only ${T[1]} parts instead of ${T[2]}`;
      step([23, 23], kind === "dark" ? "But there's an exception. For a slow fade to dark, the upper row looks more even, because in the dark your eyes notice small changes. So go by numbers for steps that should look even, and by light when light is mixed."
        : kind === "near" ? "The whole way from A to B. You can hardly tell the two rows apart, and that's why this mistake is easy to miss. Now press the stage of a scene, and take colours that are further apart."
          : `The whole way from A to B${kind === "by" ? ", and no green anywhere" : ""}. By numbers (above) light goes missing: ${lost}. By light (below) it changes evenly. Now press the stage of a scene for another colour.`,
        kind === "dark" ? "But there's an exception. For a fade to black, the upper row looks more even: that's what stored values are made for. Use them for steps that should look even, and linear light where light is mixed, as in a blur or a smaller picture."
          : kind === "near" ? `The whole gradient. Between similar colours you can hardly tell ${co("mix_numbers")} (above) from ${co("mix_light")} (below). That's why this mistake is easy to miss. Now press ${co("a")} or ${co("b")}.`
            : `The whole gradient. ${co("mix_numbers")} (above) sends out ${dec(T[1])} in the middle instead of ${dec(T[2])}. With ${co("mix_light")} (below) the light changes evenly. Now press ${co("a")} or ${co("b")} for another colour.`,
        kind === "near" ? null : { q: { e: "Look at the stripes from further away, or squint. Which side do they look like?", c: "Look at the stripes from further away, or squint. Which side do they look like?" }, opts: opt(["The left side, by numbers", "The left side, mix_numbers"], ["The right side, by light", "The right side, mix_light"]), a: 1, why: { e: "Half of the stripes send out one colour, half the other. Your eyes mix the light itself, and they know nothing about shutters.", c: "Half of the rows send out a, half b. Your eyes mix the light itself, and they know nothing about stored values." } });
      return end;
    },
    draw(s, { inp, code: C }) {
      const { a, b, n, m, P } = facts(inp), S = [], NO = "none;stroke:none", solid = c => `${c};fill-opacity:1`, INK = "var(--ink);stroke-width:1.5", rgb = p => `rgb(${p.join(",")})`;
      const small = (k, x, y, v) => S.push({ s: "dot", k, x, y: y + 5, r: .01, v, fill: NO }), rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      // the stage from the side (a flat round), a pixel as a square. With a tap, some extra points in one corner pull the small hand there
      const stage = (k, x, y, w, h, p, o = {}) => { const e = C ? rect(x - h - 2, y - h - 2, x + h + 2, y + h + 2) : Array.from({ length: 40 }, (_, i) => [x + w * Math.cos(i * Math.PI / 20), y + h * Math.sin(i * Math.PI / 20)]), q = C ? [x + h + 2, y + h + 2] : [x + w * .8, y + h * .6]; if (o.tap) e.splice(C ? 3 : 5, 0, ...Array(120).fill(q)); S.push({ s: "poly", k, pts: e, fill: p ? solid(rgb(p)) : solid("var(--card)"), cls: p ? o.on ? "on" : "" : "wait", ...(p && !o.on ? { line: "var(--ink)" } : {}), ...o }); };
      const big = (k, x, y, v) => S.push({ s: "text", k, x, y: y - 4, v }), who = (k, x, y, z) => C || S.push({ s: "pic", k, pic: "runner", x, y, r: z });
      // both ways from A to B, one above the other
      [[n, mixNumbers, 31, s.n, s.at === "n", C ? "mix_numbers" : "halfway, by numbers"], [s.now, mixLight, 104, s.m, s.at === "m", C ? "mix_light" : "halfway, by light"]].forEach(([p, mix, y, lit, on, name], r) => {
        const L = gradient(a, b, mix), x0 = 88, w = 170 / (STEPS - 1);
        if (s.full) L.slice(1, -1).forEach((q, i) => S.push({ s: "poly", k: `w${r}-${i}`, pts: rect(x0 + i * w, y - 10, x0 + i * w + w + .4, y + 10), fill: solid(rgb(q)), line: "none" }));
        S.push({ s: "poly", k: "way" + r, pts: rect(x0, y - 10, x0 + 170, y + 10), fill: s.full ? NO : "var(--card)", line: s.full ? INK : "" });
        stage("half" + r, 173, y, s.full ? 20 : 38, 14, lit ? p : null, { on }); small("hl" + r, 173, y - 23, name); if (!lit) big("hq" + r, 173, y + 4, "?"); else if (!s.full) who("hw" + r, 170, y - 3, 20);
        if (s.part && lit) big("hp" + r, 173, y + 29, `${C ? "light " : ""}${(v => C ? dec(v) : v)(sum(r && s.set.length < 3 ? p.map((v, i) => s.set.includes(i) ? P[2][i] : P[1][i]) : P[r + 1]))}${C ? "" : " parts of light"}`);
      });
      [["a", a, 40, 0], ["b", b, 306, 3]].forEach(([k, p, x, r]) => { stage("stage" + k, x, 68, 38, 18, p, { tap: "stage" + k, on: s.at === k, lbl: `${C ? k : "Scene " + k.toUpperCase()}: ${C ? p.join(", ") : stageName(p) || p.map((v, i) => `${WIN[i]} ${num(v)}`).join(", ")}. Next colour` }); small("sl" + k, x, 38, C ? k : "scene " + k.toUpperCase()); who("sw" + k, x - 8, 60, 24); if (s.part) big("sp" + k, x, 104, C ? `light ${dec(sum(P[r]))}` : `${sum(P[r])} parts`); });
      // the three windows: the further to the right, the higher, so that the open area is exactly the light. What is shut is grey
      const W = 96, TH = 46, BASE = 218, thick = v => TH * (v / 255) ** (GAMMA - 1), wedge = (x, v0, v1) => [...Array.from({ length: 33 }, (_, i) => v0 + (v1 - v0) * i / 32).map(v => [x + W * v / 255, BASE - thick(v)]), [x + W * v1 / 255, BASE], [x + W * v0 / 255, BASE]];
      WIN.forEach((l, j) => {
        const x = 8 + j * 117, at = v => x + W * v / 255, v = s.now[j], on = s.look === j, now = parts(toLight(v)), shown = s.at === "a" ? P[0][j] : s.at === "n" ? P[1][j] : s.set.includes(j) ? P[2][j] : P[1][j];
        S.push({ s: "poly", k: "s" + j, pts: wedge(x, 0, 255), cls: on ? "on" : "" });
        if (v) S.push({ s: "poly", k: "f" + j, pts: wedge(x, 0, v), fill: solid(TINT[j]), line: "none" }); if (!C && v < 255) S.push({ s: "poly", k: "c" + j, pts: wedge(x, v, 255), fill: "var(--mute);fill-opacity:.3", line: "none" });
        for (const [k, u] of [["a", a[j]], ["b", b[j]]]) S.push({ s: "line", k: k + j, a: [at(u), BASE], b: [at(u), BASE - TH - 3], line: "var(--mute);stroke-width:1.3;stroke-dasharray:3 3" });
        const mark = t => C ? t : t.toUpperCase(); if (a[j] === b[j]) small("m" + j, Math.max(x + 6, at(a[j])), BASE - TH - 7, `${mark("a")} ${mark("b")}`); else { small("ma" + j, at(a[j]), BASE - TH - 7, mark("a")); small("mb" + j, at(b[j]), BASE - TH - 7, mark("b")); }
        S.push({ s: "circle", k: "knob" + j, x: at(v), y: BASE, r: 5.5, fill: solid(TINT[j]), line: INK }); big("v" + j, at(v), BASE + 20, C ? v : num(v));
        for (const [k, u] of [["lo", 0], ["hi", 255]]) if (Math.abs(v - u) > (C ? 84 : 50)) small(k + j, at(u), BASE + 20, C ? u : num(u));
        small("n" + j, x + W / 2, BASE - TH - 23, s.goal && on ? C ? `${l}: goal ${dec(P[2][j])}` : `${l}: goal ${P[2][j]} parts` : s.part ? C ? `${l}: light ${dec(shown)}` : `${l}: ${shown} parts` : C ? l : `${l} window`);
        if (s.rest && on && W - W * v / 255 > (C ? 30 : 18)) { big("rest", at(v) + (W - W * v / 255) * .58, BASE - 8, C ? dec(100 - now) : 100 - now); }
      });
      // one shape for all stripes of the second colour: a comb. crispEdges keeps the browser from blending the edges
      const comb = []; for (let y = 0; y < 60; y += 4) comb.push([116, y], [230, y], [230, y + 2], [116, y + 2]); const flat = p => `${rgb(p)};fill-opacity:1;shape-rendering:crispEdges`;
      return [
        { t: "scene", k: "desk", h: 256, down: true, x: [0, 346], y: [0, 242], mw: 460, can: C ? "Press the pixel a or b" : "Press the stage of a scene", shapes: S, alt: C ? "The pixels a and b, two ways to mix them, and the three channels" : "The stage in scene A, in scene B and halfway, and the three windows with their shutters" },
        s.eye ? { t: "scene", k: "eye", h: 88, down: true, x: [0, 346], y: [0, 74], mw: 460, cap: "Step back: which side do the stripes match?", alt: "Fine stripes, with the mix by numbers on the left and the mix by light on the right",
          shapes: [{ s: "poly", k: "left", pts: rect(0, 0, 116, 60), fill: flat(n), line: "none" }, { s: "poly", k: "mid", pts: rect(116, 0, 230, 60), fill: flat(a), line: "none" }, { s: "poly", k: "comb", pts: comb, fill: flat(b), line: "none" }, { s: "poly", k: "right", pts: rect(230, 0, 346, 60), fill: flat(m), line: "none" }, { s: "dot", k: "tl", x: 58, y: 78, r: .01, v: C ? "mix_numbers" : "by numbers", fill: NO }, { s: "dot", k: "tr", x: 288, y: 78, r: .01, v: C ? "mix_light" : "by light", fill: NO }] } : null,
        C ? { t: "table", k: "all", more: true, cap: "The stored values, and as a hex colour", cols: ["pixel", "red", "green", "blue", "hex"], rows: [["a", a], ["mix_numbers", s.n ? n : null], ["mix_light", s.set.length === 3 ? m : null], ["b", b]].map(([k, p]) => ({ k, cells: [k, ...(p || ["?", "?", "?"]), p ? hex(p) : "?"] })) }
          : { t: "table", k: "all", more: true, cap: "Number at the shutter: parts of light", cols: ["window", "scene A", "scene B", "by numbers", "by light"],
            rows: WIN.map((l, i) => { const one = (v, q) => `${num(v)}: ${q}`; return { k: l, cells: [l, one(a[i], P[0][i]), one(b[i], P[3][i]), s.part ? one(n[i], P[1][i]) : "?", s.set.includes(i) ? one(m[i], P[2][i]) : "?"], cls: s.look === i ? "on" : "" }; }).concat([{ k: "sum", cells: ["light, in all", ...[P[0], P[3], s.part ? P[1] : null, s.set.length === 3 ? P[2] : null].map(L => L ? sum(L) : "?")] }]) },
      ];
    },
    tap(k, s, inp) { const [a, b] = both(inp), next = p => STAGE[(STAGE.findIndex(x => eq(x[0], p)) + 1) % STAGE.length][0]; Object.assign(inp, k === "stagea" ? put(next(a), b) : put(a, next(b))); return { inp }; },
    goals: [
      { n: { e: "Start with a yellow stage and get white or grey halfway (by light), with no window ever closed", c: "a is yellow (red = green > blue), mix_light gives a grey or white, and no channel is ever 0" }, ok: x => { const [a, b] = both(x.inp), m = x.result[2]; return x.end && a[0] === a[1] && a[0] > a[2] && [...a, ...b].every(v => v > 0) && m[0] === m[1] && m[1] === m[2]; }, by: { inp: put([255, 255, 51], [51, 51, 255]) } },
      { n: { e: "Change all three windows between the scenes, and lose 3 parts of light at most when you go by numbers", c: "Change all three channels, and let mix_numbers lose at most 0.03 of light" }, ok: x => { const F = facts(x.inp); return x.end && F.moves.length === 3 && F.T[2] - F.T[1] <= 3; }, by: { inp: put([255, 153, 51], [204, 102, 102]) } },
    ],
    think: ["Ask of every number: is it an <b>amount</b>, or only a <b>mark on a scale</b>? Amounts can be added up and shared. Marks can't.", "The recipe is always the same: turn the marks into amounts, do the maths, turn the result back into a mark.", "If a mistake can't be seen on plain areas, test at a hard edge between two strong colours. That's where it is largest."],
    life: ["The size of a pizza is its width. One of 40 cm is as much as four of 20 cm, not two.", "Loudness in decibels: two machines with 60 dB each make 63 dB together, not 120.", "You cycle to a lake at 10 km/h and back at 30. Your average isn't 20 but 15, because you spend more time on the slow way."],
    map: [["The white stage behind three windows", "One pixel with the channels red, green and blue"], ["The number at a shutter, from 0 (shut) to 10 (open)", "The stored value, 0 to 255"], ["The coloured glass that is free", "<code>to_light(stored)</code>: linear light"], ["A window is low at one end and high at the other", "The gamma curve: <code>** GAMMA</code>"], ["Each shutter halfway between its numbers", "<code>mix_numbers</code>"], ["Each window halfway between its amounts of light", "<code>mix_light</code>, with <code>to_stored</code> at the end"], ["The slow way from scene A to scene B", "<code>gradient(a, b, mix)</code>"]],
    limit: "In a real room, the light of three windows wouldn't mix so evenly all over the stage. The parts of light are only there for counting, and equal parts don't look equally bright: our eyes are far more sensitive to green than to blue. The exact curve of a screen (sRGB) isn't quite a power of 2.2.",
    py: inp => { const [a, b] = both(inp); return `A, B = [${a}], [${b}]
x = mix_numbers(A, B, 0.5)
lx = light_of(x)
y = mix_light(A, B, 0.5)
ly = light_of(y)
RESULT = [x, lx, y, ly, gradient(A, B, mix_numbers), gradient(A, B, mix_light)]`; },
    tol: 1e-9,
  });
})();
// ==== gfx.jpeg ====
// Eight pixels become eight waves that each run through the whole row: rounding the waves is kind to a soft slope and leaves ripples around a sharp dip
(() => {
  const co = t => `<code>${t}</code>`, opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c })), EIGHT = [0, 1, 2, 3, 4, 5, 6, 7], LEVER = "ABCDEFGH", STEPS = [10, 10, 12, 16, 24, 40, 50, 60];
  // the program itself. even() rounds like Python: .5 goes to the even number
  const even = v => { const f = Math.floor(v), d = v - f; return d < .5 ? f : d > .5 ? f + 1 : f % 2 ? f + 1 : f; };
  const wave = (k, i) => Math.sqrt((k === 0 ? 1 : 2) / 8) * Math.cos(Math.PI * (2 * i + 1) * k / 16);
  const amountsOf = row => EIGHT.map(k => EIGHT.reduce((s, i) => s + (row[i] - 128) * wave(k, i), 0));
  const water = (A, i) => EIGHT.reduce((s, k) => s + A[k] * wave(k, i), 128), whole = v => Math.min(255, Math.max(0, even(v))), addUp = A => EIGHT.map(i => whole(water(A, i)));
  const save = (row, f) => amountsOf(row).map((a, k) => even(a / (STEPS[k] * f))), amountsFrom = (kept, f) => kept.map((n, k) => n * STEPS[k] * f), load = (kept, f) => addUp(amountsFrom(kept, f));
  const dec = (v, code, places = 1) => { const t = String(Math.abs(+v.toFixed(places))); return (v < 0 && t !== "0" ? code ? "-" : "−" : "") + t; }, notch = (v, code) => dec(v, code, Math.abs(v % 1).toFixed(1) === "0.5" ? 2 : 1), int = (v, code) => dec(Math.round(v), code), max = L => L.reduce((a, b) => Math.max(a, b), 0), top = (L, f) => L.reduce((b, x) => f(x) > f(b) + 1e-6 ? x : b, L[0]), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];

  // everything the sentences need to know about a row: amounts, how many notches that is, what is kept, what comes back
  function facts({ row, f }) {
    const A = amountsOf(row), N = A.map((a, k) => a / (STEPS[k] * f)), K = save(row, f), B = amountsFrom(K, f), back = addUp(B), off = back.map((v, i) => v - row[i]), mean = row.reduce((s, v) => s + v, 0) / 8;
    const odd = EIGHT.filter(i => EIGHT.filter(j => row[j] === row[i]).length === 1), one = odd.length === 1 && new Set(row).size === 2 ? odd[0] : -1, flat = new Set(row).size === 1;
    return { A, N, K, B, back, off, mean, one, flat, rest: one < 0 ? null : row[one ? 0 : 1], far: top(EIGHT, i => Math.abs(row[i] - mean)), worst: top(EIGHT, i => Math.abs(off[i])), most: max(off.map(Math.abs)), count: K.filter(Boolean).length };
  }
  // the amounts in the tank at one step: the first `snap` levers are in a notch, the others up to `set` stand exactly right
  const mixed = (F, s) => EIGHT.map(k => k < s.snap ? F.B[k] : k < s.set ? F.A[k] : 0);

  // the tank in the picture: its floor, and the place of a height
  const BOT = 153, high = v => BOT - 2 - v * .39;

  PLAY({
    id: "gfx.jpeg",
    name: { e: "Only one duck should dip. Why do the others bob?", c: "One dark pixel. Where do the ripples around it come from?" },
    story: { e: "A long water tank with eight levers, and each makes one wave. A card keeps the settings, for the same waves tomorrow.", c: "JPEG doesn't store eight pixels. It stores how much of eight waves is in them, and it rounds these amounts." },
    task: { e: "Find out how many levers your wish needs, and which ducks end up wrong. Then press in the tank to change it.", c: "Find out how many waves the row needs, and which pixels come back wrong. Then press in the picture." },
    press: { e: "Press in the tank, as high as you like: the duck there should swim at that height. All levers are set again.", c: "Press in the upper picture: the pixel there gets that brightness, and everything is worked out again." },
    watch: { e: "Every wave moves every duck. Where do the waves add up, and where do they cancel each other out?", c: "Every amount moves all eight pixels. Where do the waves add up, and where do they cancel out?" },
    got: { e: "No lever moves just one duck. A soft slope needs few levers, a sharp dip needs them all. When they click into coarse notches, the waves no longer cancel out, and even ducks far away are a bit wrong.", c: "An amount belongs to a wave, not to a pixel. Smooth rows need few amounts, a single odd pixel needs all of them. Rounding them leaves ripples in the whole block. That's ringing." },
    quiz: { q: { e: "On your card, one single number is wrong. What happens in the tank tomorrow?", c: "In one block of a JPEG, a single amount is wrong. What do you see?" },
      opts: opt(["One duck swims at the wrong height", "One pixel is wrong"], ["All the ducks are a bit too high or too low", "Every pixel in the block is a bit wrong"], ["The other levers make up for it", "The other amounts make up for it"]), a: 1,
      why: { e: "Each number stands for a wave through the whole tank. So a wrong number moves every duck, even the ones at the other end.", c: "Each amount belongs to a wave that runs through the whole block. So the mistake looks like that wave, and it touches every pixel." } },
    start: { row: [200, 40, 200, 200, 200, 200, 200, 200], f: 1 },
    inputs: [
      { k: "row", n: { e: "How high should each duck swim? (mm)", c: "row" }, t: "list" },
      { k: "f", n: { e: "Notches on the levers", c: "factor" }, t: "pick", num: true, opts: [[.2, { e: "very fine", c: "0.2" }], [1, { e: "normal", c: "1" }], [2, { e: "twice as coarse", c: "2" }]] },
    ],
    check: ({ row }) => row.length !== 8 ? "Type eight heights, one for each place." : row.some(v => !Number.isInteger(v) || v < 20 || v > 240) ? "Each height has to be a whole number from 20 to 240." : "",
    tries: [
      { n: "A soft slope", inp: { row: [60, 80, 100, 120, 140, 160, 180, 200], f: 1 } },
      { n: "A slope with small ripples", inp: { row: [64, 75, 105, 114, 146, 154, 185, 195], f: 1 } },
      { n: "A step in the middle", inp: { row: [200, 200, 200, 200, 60, 60, 60, 60], f: 1 } },
      { n: "Up and down", inp: { row: [200, 60, 200, 60, 200, 60, 200, 60], f: 1 } },
    ],
    random(r) {
      const n = (a, b) => a + 10 * Math.floor(r() * ((b - a) / 10 + 1)), kind = Math.floor(r() * 5), lo = n(40, 80), hi = n(170, 210), p = Math.floor(r() * 8), up = r() < .5, cut = 2 + Math.floor(r() * 5);
      const row = kind === 0 ? EIGHT.map(i => i === p ? (up ? hi : lo) : up ? lo : hi) : kind === 1 ? EIGHT.map(i => i < cut === up ? hi : lo) : kind === 2 ? EIGHT.map(i => Math.round(lo + (hi - lo) * (up ? i : 7 - i) / 7)) : kind === 3 ? EIGHT.map(i => Math.round((hi + lo) / 2 + (up ? 1 : -1) * (hi - lo) / 2 * Math.cos(Math.PI * (2 * i + 1) / 8))) : EIGHT.map(() => n(60, 200));
      return { row, f: 1 };
    },
    hint: { e: "Press in the tank, or type the eight heights here.", c: "Press in the picture, or type the eight pixels here." },
    code: R`from math import cos, pi, sqrt

STEPS = [10, 10, 12, 16, 24, 40, 50, 60]

def wave(k, i):
    size = sqrt((1 if k == 0 else 2) / 8)
    return size * cos(pi * (2 * i + 1) * k / 16)

def amounts_of(row):
    return [sum((row[i] - 128) * wave(k, i) for i in range(8))
            for k in range(8)]

def add_up(amounts):
    row = [128.0] * 8
    for k in range(8):
        for i in range(8):
            row[i] += amounts[k] * wave(k, i)
    return [min(255, max(0, round(v))) for v in row]

def save(row, factor):
    kept = []
    for amount, step in zip(amounts_of(row), STEPS):
        kept.append(round(amount / (step * factor)))
    return kept

def load(kept, factor):
    return add_up([n * step * factor
                   for n, step in zip(kept, STEPS)])`,
    run(inp, add) {
      const F = facts(inp), { row, f } = inp, { A, N, K, B, back, off, mean, one, flat, rest, far, worst, most, count } = F, L = k => LEVER[k], D = i => `duck ${i + 1}`, st = k => +(STEPS[k] * f).toFixed(1), about = dec(mean), num = `${count} ${count === 1 ? "number" : "numbers"}`, still = Math.abs(A[0]) < .05;
      const s = { set: 0, snap: 0, on: [], line: null, lost: null, end: false }, step = (lines, e, c, q) => add(lines, s, e, c, q), down = one >= 0 && row[one] < rest;
      step(null, one >= 0 ? `You want ${D(one)} at ${row[one]} mm and all the others at ${rest}: see the short lines. But no lever moves just one duck. Each makes one wave, through the whole tank.` : flat ? `You want all the ducks at ${row[0]} mm: see the short lines. Each lever makes one wave, through the whole tank.` : "The short lines show how high you want each duck. But no lever moves just one duck. Each makes one wave, through the whole tank.",
        one >= 0 ? `Pixel ${one} is ${down ? "dark" : "bright"} (${row[one]}), all the others are ${down ? "bright" : "dark"} (${rest}). JPEG doesn't store these eight values. It asks: how much of each wave is in this row?` : `Eight pixels, each with its brightness from 0 to 255. JPEG doesn't store these values. It asks: how much of each wave is in this row?`);
      const Q1 = one < 0 || still ? null : { q: { e: `Only ${D(one)} should ${down ? "dip" : "swim higher"}. How many of the eight levers does that take?`, c: `Only pixel ${one} is different. How many of the eight amounts aren't 0?` }, opts: opt(["Just one", "Just one"], ["Two or three", "Two or three"], ["All eight", "All eight"]), a: 2, why: { e: "Each wave moves all the ducks. Only the eight waves together can make a difference at one single place.", c: `${"wave(k, " + one + ")"} isn't 0 for any k. So this pixel leaves its trace in every amount.` } };
      s.set = 1; s.on = [0];
      step([10, 17], `Lever A lifts or lowers all of the water. The best it can do is the average of your wishes, ${about} mm. ${still ? "The water is there already, so A stays on 0." : `That takes ${notch(N[0])} ${/^.?1$/.test(notch(N[0])) ? "notch" : "notches"}${A[0] < 0 ? ", with a minus because the water sinks" : ""}: for now, a lever may stand between two of them.`}`,
        still ? `Wave 0 is flat. The average of this row is 128, and that's the middle grey already. So ${co("amounts[0]")} is 0.` : `Wave 0 is flat. ${co("amounts[0]")} is ${dec(A[0], 1)}, and that takes the row from 128 to its average, ${about}. A flat wave can't do better.`, Q1);
      if (flat) {
        s.set = 8; s.on = [1, 2, 3, 4, 5, 6, 7];
        step([17], "The levers B to H stay on 0. All your ducks should be at the same height, so there's nothing for a wave to do.", "All the other amounts are 0. In a flat row there's nothing for a wave to do.");
      } else {
        s.set = 2; s.on = [1];
        const small = Math.abs(A[1]) < 8, left = A[1] > 0;
        step([17], small ? `Lever B lifts one end of the tank and lowers the other. Your wishes are about the same on the left and on the right, so B has hardly anything to do.` : left ? `Lever B lifts the left end and lowers the right end. On the whole, that's what you want, so it goes to ${notch(N[1])}.` : `Lever B lifts the left end and lowers the right end. You want the left end lower, so you push it the other way: that's the minus in ${notch(N[1])}.`,
          small ? `Wave 1 falls from left to right. Both halves of the row are about equally bright, so ${co("amounts[1]")} is only ${dec(A[1], 1)}.` : left ? `Wave 1 falls from left to right, and so does the row on the whole. So ${co("amounts[1]")} is positive: ${dec(A[1], 1)}.` : `Wave 1 falls from left to right. This row is darker on the left, so the wave is turned over: ${co("amounts[1]")} is ${dec(A[1], 1)}.`);
        s.set = 5; s.on = [2, 3, 4];
        step([17], "C, D and E make quicker waves, with more ups and downs. Each lever adds the part of your wish that looks like its own wave.", "Waves 2, 3 and 4 go up and down more often. Each amount says how much of the row looks like that wave.");
        s.set = 8; s.on = [5, 6, 7];
        step([17], "F, G and H make the quickest waves. Now every duck is exactly on its line. With eight levers, you could get any wish for eight ducks exactly right.", `With the quickest waves, ${co("add_up")} gives exactly the row again. Eight numbers in, eight numbers out: so far, nothing is lost.`);
        s.on = []; s.line = far; const way = row[far] - mean, U = Math.round(EIGHT.slice(1).reduce((t, k) => t + Math.max(0, A[k] * wave(k, worst)), 0)), left2 = row[worst] - mean, way2 = v => `${dec(Math.abs(v))} mm ${v < 0 ? "down" : "up"}`;
        step([17], one >= 0 ? `Why does only ${D(one)} ${down ? "dip" : "go up"}? Follow the dotted line: at this place, every wave from B to H ${down ? "pulls it down" : "lifts it"}, some a lot and some a little. Together that's ${way2(way)}, from ${dec(mean)} to ${row[far]}.` : `Follow the dotted line from ${D(far)}. At this place, the waves from B to H add up to ${way2(way)}. That takes it from the average to exactly ${row[far]} mm.`,
          one >= 0 ? `Why does only pixel ${one} change? Follow the dotted line: at this place, waves 1 to 7 all go ${down ? "down" : "up"}. Together that's ${dec(way, 1)}, from ${dec(mean)} to ${row[far]}.` : `Follow the dotted line from pixel ${far}. At this place, waves 1 to 7 add up to ${dec(way, 1)}. That takes it from the average to exactly ${row[far]}.`);
        if (one >= 0 && worst !== far) {
          s.line = worst;
          step([17], `And ${D(worst)}? There, some waves go up and some go down: ${U} mm up, ${dec(U - left2)} mm down. Most of that cancels out, and the ${dec(Math.abs(left2))} mm that are left take it from ${dec(mean)} to exactly ${row[worst]}.`,
            `And pixel ${worst}? There, some waves go up and some go down: ${U} up, ${dec(U - left2)} down. Most of that cancels out, and the ${dec(Math.abs(left2))} that is left takes it from ${dec(mean)} to exactly ${row[worst]}.`);
        }
      }
      const slow = { ...s, snap: 4 }, moved = max(EIGHT.map(i => Math.abs(whole(water(mixed(F, slow), i)) - row[i]))), miss = k => Math.abs(A[k] - B[k]), step1 = k => Math.abs(N[k] - K[k]), m = step1(0) > .05 ? 0 : top([1, 2, 3], step1), exact = step1(m) <= .05;
      s.snap = flat ? 8 : 4; s.on = flat ? EIGHT : [0, 1, 2, 3]; s.line = null;
      if (flat) step([23], still ? "But a lever only stays in a notch. Here all eight are on 0, so nothing changes." : `But a lever only stays in a notch. A clicks from ${notch(N[0])} to ${int(K[0])}, and all the others are on 0 anyway.`, still ? `${co("save")} keeps only whole steps. Here all the amounts are 0, so nothing changes.` : `${co("save")} keeps only whole steps. ${dec(A[0], 1)} / ${st(0)} is rounded to ${int(K[0], 1)}, and all the others are 0 anyway.`);
      else step([23], `But a lever only stays in a notch. The slow waves have ${f > 1 ? "finer" : "fine"} notches${exact ? ", and A to D nearly stand in one already" : `: ${L(m)} clicks from ${notch(N[m])} to ${int(K[m])}`}. With A to D in their notches, ${moved ? `no duck has moved by more than ${moved} mm` : "every duck is still right"}.`,
        `${co("save")} keeps only whole steps. Slow waves have small steps: ${dec(A[m], 1)} / ${st(m)} is rounded to ${int(K[m], 1)}. After waves 0 to 3, ${moved ? `no pixel is off by more than ${moved}` : "every pixel is still right"}.`,
        { q: { e: "From now on, a lever has to stand in a notch. Slow waves have fine notches, quick waves have coarse ones. Would the other way round be better?", c: "Now the amounts are rounded: slow waves to small steps, quick waves to large ones. Would the other way round be better?" }, opts: opt(["Yes: the quick waves make the fine details"], ["No: a mistake in a slow wave is easier to see"], ["It makes no difference"]), a: 1, why: { e: "If a slow wave is wrong, half the tank is too high, and everybody sees that. A small mistake in a quick wave hardly shows.", c: "If a slow wave is wrong, half the block is too bright, and everybody sees that. A small mistake in a quick wave hardly shows." } });
      const quick = [4, 5, 6, 7], k = top(quick, miss), tiny = quick.every(j => !K[j]), spread = EIGHT.filter(i => Math.abs(off[i]) >= 5 && Math.abs(i - one) > 1).length >= 3;
      if (!flat) { s.snap = 8; s.on = quick; s.lost = k; }
      if (!flat) step([23], `${f < 1 ? "The notches of the quick waves are wider, but still fine." : "The quick waves have coarse notches."} ${tiny ? "Your wish needs less than half a notch of each, so E to H all click into 0. Their waves are gone." : `${L(k)} should stand on ${notch(N[k])}, and the nearest notch is ${int(K[k])}. ${K[k] ? `So its wave is now too ${Math.abs(K[k]) < Math.abs(N[k]) ? "small" : "big"}.` : "So its wave is gone."}`}`,
        `Quick waves have large steps. ${tiny ? `This row has less than half a step of each, so ${co("kept[4]")} to ${co("kept[7]")} are all 0. These waves are gone.` : `Wave ${k}: ${dec(A[k], 1)} / ${st(k)} is ${notch(N[k], 1)}, rounded to ${int(K[k], 1)}. ${K[k] ? `So it comes back with ${dec(B[k], 1)} instead of ${dec(A[k], 1)}.` : "So this wave is gone."}`}`,
        one < 0 ? !tiny || !count ? null : { q: { e: `So far, the card has ${num}. Now E to H click into their notches too. How many numbers will it be then?`, c: `So far, ${num} in kept ${count === 1 ? "isn't" : "aren't"} 0. Now waves 4 to 7 are rounded too. How many will it be then?` }, opts: opt([`Still ${count}`], [`${count + 2}`], ["All eight"]), a: 0, why: { e: "There's hardly anything quick in this wish. Each of the four levers is less than half a notch away from 0, so it clicks into 0.", c: "There's hardly anything quick in this row. Each of the four amounts is less than half a step, so it's rounded to 0." } }
          : !spread ? null : { q: { e: "Now the levers of the quick waves click into coarse notches. Which ducks will be wrong after that?", c: "Now the amounts of the quick waves are rounded to large steps. Which pixels will be wrong after that?" }, opts: opt([`Only ${D(one)}, the odd one out`, `Only pixel ${one}, the odd one out`], [`${D(one)[0].toUpperCase() + D(one).slice(1)} and the ones beside it`, `Pixel ${one} and the ones beside it`], ["Ducks all over the tank", "Pixels all over the row"]), a: 2, why: { e: "Each wave runs through the whole tank. When it gets too big or too small, it moves every duck.", c: "Each wave runs through the whole row. When it gets too big or too small, it moves every pixel." } });
      if (!flat && most >= 3) {
        const dist = Math.abs(worst - one), high = off[worst] > 0; s.line = worst; s.on = []; s.lost = null;
        step([27, 17], one >= 0 && dist ? `Look at ${D(worst)} again: now its waves don't cancel out as they should. It swims ${most} mm too ${high ? "high" : "low"}${dist > 1 ? `, although the ${down ? "dip" : "high duck"} is ${dist} places away` : ""}.` : `${D(worst)[0].toUpperCase() + D(worst).slice(1)} is now the furthest from its line: ${most} mm too ${high ? "high" : "low"}. Every lever that clicked moved every duck a little, and here it adds up most.`,
          one >= 0 && dist ? `Look at pixel ${worst} again: now its waves don't cancel out as they should. It comes back as ${back[worst]} instead of ${row[worst]}${dist > 1 ? `, although the ${down ? "dark" : "bright"} pixel is ${dist} places away` : ""}. That's ringing.` : `Pixel ${worst} is now the furthest off: ${back[worst]} instead of ${row[worst]}. Every rounded amount moved every pixel a little, and here it adds up most.`);
      }
      Object.assign(s, { on: [], line: null, lost: null, end: true });
      const soft = EIGHT.every(j => !K[j] || j < 4), dip = one >= 0 && soft, faint = quick.some(j => !K[j] && Math.abs(A[j]) >= 8), bad = most ? `the worst duck is ${most} mm off` : "every duck is right", badC = most ? `the worst pixel is off by ${most}` : "every pixel is right";
      step([18], count === 0 ? still && flat ? "Still water needs no lever, so the card stays empty. Press in the tank: what makes the card longer?" : `Every lever has clicked into 0, so the card is empty and the water lies still. ${flat ? "Your wish was too close to still water" : "Your ripples were too small"} for the notches. ${bad[0].toUpperCase() + bad.slice(1)}: hardly anybody would notice.`
        : count <= 3 ? `Only ${num} on the card instead of eight heights, and ${bad}. ${flat ? "If all heights are the same, one lever is enough." : dip ? `Each quick lever needs less than half a notch for this ${down ? "dip" : "high duck"}, so they all stay on 0.` : soft && faint ? "The small, quick ripples are gone, because the quick levers have clicked into 0." : soft ? "Soft shapes are made of slow waves, so the quick levers stay on 0." : "Your wish looks like just a few of the waves, so the others stay on 0."} Press in the tank: what makes the card longer?`
          : count >= 7 && most > 5 ? `The card needs ${num}: you could just as well write down the eight heights. And still, ${D(worst)} is ${most} mm off. A shape like this needs ${count === 8 ? "" : "nearly "}all the waves. Now press in the tank and make a soft slope.`
            : `${num} on the card, and ${bad}. ${f < 1 ? "Finer notches bring the ducks closer to their lines, but they need more and longer numbers." : f > 1 ? "Coarser notches bring more zeros and a shorter card, but the ducks are further from their lines." : "The more your wish looks like just a few of the waves, the more levers stay on 0."} Press in the tank to change it.`,
        count === 0 ? still && flat ? "The middle grey, 128, needs no amounts at all: kept is all 0. Press in the picture: what needs more numbers?" : `Every amount is rounded to 0, so the row comes back as plain 128. ${flat ? "It was close to that already." : "Fine, faint detail is the first thing that JPEG throws away."} ${badC[0].toUpperCase() + badC.slice(1)}: hardly anybody would notice.`
          : count <= 3 ? `Only ${count} of the eight numbers in ${co("kept")} ${count === 1 ? "isn't" : "aren't"} 0, and zeros take almost no space. ${badC[0].toUpperCase() + badC.slice(1)}. ${flat ? "A plain area needs only one number." : dip ? "This one pixel needs less than half a step of each quick wave, so those amounts are all rounded to 0." : soft && faint ? "The fine, faint detail is gone: its amounts are rounded to 0." : soft ? "Smooth rows are made of slow waves." : "This row looks like just a few of the waves."} Press in the picture: what needs more numbers?`
            : count >= 7 && most > 5 ? `${count === 8 ? `None of the eight numbers in ${co("kept")} is 0: that saves nothing` : `${count} of the eight numbers in ${co("kept")} aren't 0: that saves next to nothing`}. And still, pixel ${worst} is off by ${most}. A shape like this needs ${count === 8 ? "" : "nearly "}all the waves. Now press in the picture and make a smooth row.`
              : `${count} of the eight numbers in ${co("kept")} aren't 0, and ${badC}. ${f < 1 ? "Smaller steps bring the pixels closer, but they need more and longer numbers." : f > 1 ? "Larger steps bring more zeros and a smaller file, but the pixels are further off." : "The more a row looks like just a few of the waves, the more amounts are rounded to 0."} Press in the picture to change it.`);
      return [addUp(A), K, back];
    },
    draw(s, { inp, code: C }) {
      const F = facts(inp), { A, N, K, B } = F, S = [], T = [], row = inp.row, NO = "none;stroke:none", solid = c => `${c};fill-opacity:1`, INK = "var(--ink);stroke-width:1.5", BLUE = "#3b82f6";
      const small = (to, k, x, y, v) => to.push({ s: "dot", k, x, y: y + 5, r: .01, v, fill: NO }), big = (to, k, x, y, v) => to.push({ s: "text", k, x, y: y - 4, v }), rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      // many small bars as one filled shape: there along the bars and the same way back, so that nothing shows in between
      const bars = L => [...L.flatMap(([x0, y0, x1, y1]) => [...rect(x0, y0, x1, y1), [x0, y0]]), ...L.slice().reverse().map(q => [q[0], q[1]])];
      // the tank. Between the ducks the water follows the same waves
      const W = 232, L0 = 6, X = i => L0 + W / 8 * (i + .5), M = mixed(F, s), now = EIGHT.map(i => whole(water(M, i))), along = f => Array.from({ length: 65 }, (_, j) => [L0 + W * j / 64, f(j / 8 - .5)]), surf = along(x => high(Math.min(262, Math.max(0, water(M, x)))));
      EIGHT.forEach(i => { small(S, "w" + i, X(i), 11, row[i]); if (s.snap) small(S, "g" + i, X(i), 25, now[i]); small(S, "n" + i, X(i), BOT + 11, C ? i : i + 1); });
      small(S, "wl", 294, 11, C ? "row" : "wanted (mm)"); if (s.snap) small(S, "gl", 294, 25, s.snap < 8 ? "now" : C ? "load(kept)" : "what you get");
      S.push({ s: "poly", k: "tank", pts: rect(L0, 33, L0 + W, BOT), fill: NO, line: INK });
      const duck = i => { const x = X(i) - 2, y = high(now[i]) - 4, yel = solid("#f6c945"), ln = "#7a5a00;stroke-width:1"; S.push({ s: "circle", k: "b" + i, x, y, r: 8, fill: yel, line: ln }, { s: "circle", k: "k" + i, x: x + 11.5, y: y - 8.5, r: 2.2, fill: solid("#e8590c"), line: "none" }, { s: "circle", k: "h" + i, x: x + 6, y: y - 9, r: 5, fill: yel, line: ln }, { s: "circle", k: "e" + i, x: x + 7.5, y: y - 10, r: .9, fill: solid("#222"), line: "none" }); };
      EIGHT.forEach(i => C ? S.push({ s: "circle", k: "p" + i, x: X(i), y: high(now[i]), r: 7.5, fill: solid(`rgb(${now[i]},${now[i]},${now[i]})`), line: INK }) : duck(i));
      S.push({ s: "poly", k: "water", pts: [...surf, [L0 + W, BOT], [L0, BOT]], fill: `${BLUE};fill-opacity:.28`, line: "none" }, { s: "poly", k: "surf", open: true, pts: surf, line: `${BLUE};stroke-width:2` });
      S.push({ s: "poly", k: "marks", pts: bars(EIGHT.flatMap(i => [-12, -3.5, 5].map(d => [X(i) + d, high(row[i]) - 1, X(i) + d + 7, high(row[i]) + 1]))), fill: solid("var(--ink)"), line: "none" });
      // the card: only the levers that aren't on 0
      S.push({ s: "poly", k: "card", pts: rect(249, 39, 340, BOT), cls: s.end ? "on" : "" }); small(S, "ct", 294, 53, C ? "kept" : "card");
      let j = 0; EIGHT.forEach(k => { if (k >= s.snap || !C && !K[k]) return; const p = C ? [261 + 22 * (k % 4), k < 4 ? 84 : 108] : [272 + 45 * (j % 2), 75 + 18 * (j >> 1)]; j++; big(S, "c" + k, p[0], p[1], C ? int(K[k], 1) : `${LEVER[k]} ${int(K[k])}`); });
      if (s.snap === 8) small(S, "cc", 294, BOT - 6, C ? `${F.count} of 8 not 0` : F.count === 1 ? "1 number" : F.count ? `${F.count} numbers` : "empty"); else if (!s.snap) small(S, "cc", 294, 100, "still empty");
      // eight levers, each with its wave under the ducks
      const most = max(EIGHT.map(k => Math.abs(A[k]) * wave(k, 0))), sc = Math.min(.3, 7.5 / (most || 1)), PITCH = 19, AT = k => 9 + PITCH * k, SX = 288, HALF = 27, PX = .45;
      T.push({ s: "poly", k: "zero", pts: bars(EIGHT.map(k => [L0, AT(k) - .5, L0 + W, AT(k) + .5])), fill: solid("var(--inbd)"), line: "none" });
      EIGHT.forEach(k => {
        const y = AT(k), on = s.on.includes(k), wv = a => along(x => y - sc * a * wave(k, x)), lit = k < s.set, gap = Math.max(2, STEPS[k] * inp.f * PX), dash = "var(--mute);stroke-width:1.2;stroke-dasharray:3 3";
        if (!lit) T.push({ s: "poly", k: "u" + k, open: true, pts: along(x => y - (k ? 12 * wave(k, x) : 5)), line: dash });
        else if (Math.abs(M[k]) > .05) T.push({ s: "poly", k: "v" + k, pts: [...wv(M[k]), [L0 + W, y], [L0, y]], fill: `${BLUE};fill-opacity:${on ? .5 : .28}`, line: on ? "" : `${BLUE};stroke-width:1.5`, cls: on ? "on" : "" });
        if (s.lost === k) T.push({ s: "poly", k: "lost", open: true, pts: wv(A[k]), line: "var(--ink);stroke-width:1.5;stroke-dasharray:3 3" });
        big(T, "l" + k, 251, y + 4, C ? k : LEVER[k]);
        const comb = [[SX - HALF, y]]; for (let j = -Math.floor(HALF / gap); j <= HALF / gap; j++) { const u = j === -(lit ? K[k] : 0) ? 7.5 : 4.5; comb.push([SX + j * gap, y], [SX + j * gap, y - u], [SX + j * gap, y + u], [SX + j * gap, y]); } comb.push([SX + HALF, y]);
        T.push({ s: "poly", k: "t" + k, open: true, pts: comb, line: "var(--mute);stroke-width:1.2" }, { s: "circle", k: "q" + k, x: SX + (lit && k >= s.snap ? (N[k] - K[k]) * STEPS[k] * inp.f * PX : 0), y, r: 4.5, fill: solid(on ? "var(--ac)" : "var(--ink)"), line: "none" });
        if (lit) { if (k < s.snap) big(T, "r" + k, 332, y + 4, int(K[k], C)); else small(T, "r" + k, 332, y + 4, C ? dec(A[k], 1) : notch(N[k])); }
      });
      if (s.line !== null) {
        const x = X(s.line), dots = "var(--ink);stroke-width:1.5;stroke-dasharray:2 3"; S.push({ s: "line", k: "guide", a: [x, BOT + 14], b: [x, BOT + 20], line: dots }); T.push({ s: "line", k: "guide", a: [x, 0], b: [x, AT(7) + 10], line: dots });
        EIGHT.slice(1).forEach(k => T.push({ s: "circle", k: "d" + k, x, y: AT(k) - sc * M[k] * wave(k, s.line), r: 3, fill: solid("var(--ink)"), line: "none" }));
      }
      return [
        { t: "scene", k: "tank", h: BOT + 33, down: true, x: [0, 346], y: [0, BOT + 19], mw: 460, tap: true, can: C ? "Press how bright a pixel should be" : "Press where a duck should swim", shapes: S, alt: C ? "Eight pixels, drawn as heights, and the list kept" : "Eight ducks in a long tank of water, and the card" },
        { t: "scene", k: "levers", h: 168, down: true, x: [0, 346], y: [0, 154], mw: 460, cap: C ? s.snap ? "Eight waves, and what is kept of each" : "Eight waves, and the amount of each" : "Eight levers, and the wave of each", shapes: T, alt: C ? "The eight waves that add up to the row" : "The eight levers with their waves" },
        C ? { t: "table", k: "all", more: true, cols: ["k", "amount", "step", "kept", "comes back as"], rows: EIGHT.map(k => ({ k: "" + k, cls: s.on.includes(k) ? "on" : "", cells: [String(k), k < s.set ? dec(A[k], 1) : "?", dec(STEPS[k] * inp.f), k < s.snap ? int(K[k], 1) : "?", k < s.snap ? dec(B[k], 1) : "?"] })) } : null,
      ];
    },
    tap(key, s, inp, xy) {
      if (key !== "scene" || !xy) return null; const [x, y] = xy, i = Math.floor((x - 6) / 29); if (i < 0 || i > 7 || y < 30 || y > BOT + 6) return null;
      inp.row[i] = Math.min(240, Math.max(20, Math.round((BOT - 2 - y) / .39 / 10) * 10)); return { inp };
    },
    goals: [
      { n: { e: "Eight different heights, but at most 2 numbers on the card (normal notches)", c: "Eight different pixels, but at most 2 numbers in kept that aren't 0 (factor 1)" }, ok: x => x.end && x.inp.f === 1 && new Set(x.inp.row).size === 8 && facts(x.inp).count <= 2, by: { inp: { row: [90, 100, 110, 120, 130, 140, 150, 160], f: 1 } } },
      { n: { e: "Every duck 10 mm or more above or below its neighbours, but nothing on the card (normal notches)", c: "Neighbouring pixels differ by 10 or more, but kept is all 0 (factor 1)" }, ok: x => x.end && x.inp.f === 1 && x.inp.row.every((v, i, L) => !i || Math.abs(v - L[i - 1]) >= 10) && facts(x.inp).count === 0, by: { inp: { row: [120, 136, 120, 136, 120, 136, 120, 136], f: 1 } } },
      { n: { e: "Every duck 60 mm or more above or below its neighbours, but at most 2 numbers on the card (normal notches)", c: "Neighbouring pixels differ by 60 or more, but at most 2 numbers in kept aren't 0 (factor 1)" }, ok: x => x.end && x.inp.f === 1 && x.inp.row.every((v, i, L) => !i || Math.abs(v - L[i - 1]) >= 60) && facts(x.inp).count <= 2, by: { inp: { row: [140, 80, 190, 50, 200, 60, 170, 110], f: 1 } } },
    ],
    think: ["Rounding isn't good or bad. Ask <b>where the mistake ends up</b>: at one place, or a little bit everywhere?", "To save space, first look for a form in which <b>most numbers are small</b>. Then round. In a photo, most waves are weak.", "When something small leaves traces everywhere, ask what each number stands for: a place, or a pattern that runs through everything."],
    life: ["You send a photo of a page through a messenger, and grey specks appear around the letters. Many apps save your photo again as a small JPEG.", "MP3 does this with sound. Just before a loud clap you can sometimes hear a faint hiss, because the rounding spreads over the whole short piece of sound.", "Noise-cancelling headphones play a second wave against the first. If it's only a little wrong, some noise is left."],
    map: [["A duck and its height", "A pixel of <code>row</code> and its brightness, 0 to 255"], ["Still water, 128 mm high", "<code>128</code>, the middle grey"], ["A lever's own wave", "<code>wave(k, i)</code>"], ["How far a lever is pushed", "<code>amounts[k]</code>, also called coefficient"], ["The distance between two notches", "<code>STEPS[k]</code>, the step for rounding (quantisation)"], ["The numbers on the card", "<code>kept</code>"], ["Ducks bob that should lie still", "Ringing"]],
    limit: "Real water never stands still, and waves as steep as these would break: you see one moment in a perfect tank. The sizes of the notches are invented, and only those around the knob are drawn. A real JPEG takes blocks of 8 by 8 pixels, does this along the rows and the columns, treats colour separately, and packs the numbers at the end.",
    py: ({ row, f }) => `ROW = [${row}]
RESULT = [add_up(amounts_of(ROW)), save(ROW, ${f}), load(save(ROW, ${f}), ${f})]`,
  });
})();
