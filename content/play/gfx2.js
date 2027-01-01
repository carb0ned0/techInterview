// ==== gfx.video ====
// A P-frame says for each block where to copy it from in the last picture, plus corrections: what only moves is cheap, what is new is expensive
(() => {
  const co = t => `<code>${t}</code>`, opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c })), W = 16, H = 12, SIZE = 4, FAR = 2, PERIOD = 24, ALL = W * H, range = n => Array.from({ length: n }, (_, i) => i);
  // the harbour: eight narrow houses, 3 cards wide, that come round again and again; plain water below
  const COLOUR = { ".": "#a9d8f5", a: "#a8734e", b: "#eda33a", c: "#2f9e8f", d: "#8a5cb8", e: "#3f6fd1", f: "#e58aa6", g: "#d8c187", k: "#2c3a55", y: "#ffe58a", s: "#4f8fc9", D: "#5c3a1e", R: "#e03131", Y: "#fff3bf", 1: "#19d3e0", 2: "#b6e34b", 3: "#e64980" };
  const TOP = [1, 0, 2, 0, 1, 2, 0, 1], WALL = "baedcfga", town = (x, y) => { const h = Math.floor(x / 3), t = TOP[h]; return y >= 8 ? "s" : y < t ? "." : x % 3 !== 1 || y === t ? WALL[h] : y === 7 ? "D" : (y - t) % 2 ? "k" : "y"; };
  const BALLOON = [".R.", "RYR", "RRR", ".k."], onBalloon = (x, y, bx, by) => { const c = (BALLOON[y - by] || "")[x - bx]; return c && c !== "." ? c : ""; };
  const dice = seed => () => { seed = (seed * 48271 + 11) % 2147483647; return seed / 2147483647; };
  const confetti = (n, t) => { const r = dice(7919 * (t + 5)), M = new Map(); r(); r(); r(); while (M.size < n) M.set(Math.floor(r() * ALL), String(1 + Math.floor(r() * 3))); return M; };
  const picture = (cam, bx, by, C) => range(H).map(y => range(W).map(x => C.get(y * W + x) || onBalloon(x, y, bx, by) || town((x + cam) % PERIOD, y)).join(""));

  // the program itself
  const MOVES = []; for (let dx = -FAR; dx <= FAR; dx++) for (let dy = -FAR; dy <= FAR; dy++) MOVES.push([dx, dy]); MOVES.sort((a, b) => Math.abs(a[0]) + Math.abs(a[1]) - Math.abs(b[0]) - Math.abs(b[1]));
  const copied = (old, x, y) => x >= 0 && x < W && y >= 0 && y < H ? old[y][x] : null;
  const wrong = (old, now, x0, y0, [dx, dy]) => { const L = []; for (let y = y0; y < y0 + SIZE; y++) for (let x = x0; x < x0 + SIZE; x++) if (copied(old, x + dx, y + dy) !== now[y][x]) L.push([x, y, now[y][x]]); return L; };
  const encode = (old, now) => range(W * H / SIZE / SIZE).map(i => { const x0 = i % 4 * SIZE, y0 = Math.floor(i / 4) * SIZE; let best = null, L = null; for (const m of MOVES) { const w = wrong(old, now, x0, y0, m); if (!L || w.length < L.length) { best = m; L = w; } } return [best, L]; });
  const still = m => !m[0] && !m[1], size = F => F.reduce((s, [m, L]) => s + (still(m) ? 0 : 1) + L.length, 0), eq = (a, b) => a[0] === b[0] && a[1] === b[1], total = L => L.reduce((s, v) => s + v, 0);

  // everything the sentences need to know: both pictures, the frame, and why each correction is needed
  function facts(inp) {
    const { cam, fx, fy, x, y, pan, conf, was, t } = inp, C0 = confetti(was, t), C1 = confetti(conf, t + 1), old = picture(cam, fx, fy, C0), now = picture(cam + pan, x, y, C1), frame = encode(old, now), house = [pan, 0], own = [fx - x, fy - y];
    // conf: confetti, ball: the balloon, edge: comes into the picture at the right, hole: houses behind the old balloon, dust: houses behind the old confetti, rest: could be copied, but its block copies from another side
    const cause = (a, b, c) => C1.has(b * W + a) ? "conf" : onBalloon(a, b, x, y) ? "ball" : b > 7 ? "rest" : a + pan >= W ? "edge" : c === "." ? "rest" : C0.has(b * W + a + pan) ? "dust" : onBalloon(a + pan, b, fx, fy) ? "hole" : "rest";
    const why = frame.map(([, L]) => L.map(q => cause(...q))), count = (k, B = range(12)) => total(B.map(i => why[i].filter(v => v === k).length)), carries = i => range(16).some(j => onBalloon(i % 4 * 4 + j % 4, Math.floor(i / 4) * 4 + Math.floor(j / 4), x, y));
    return { old, now, frame, why, house, own, count, carries, moved: !still(own), far: Math.max(Math.abs(own[0]), Math.abs(own[1])) > FAR, changed: total(old.map((r, b) => range(W).filter(a => r[a] !== now[b][a]).length)), orders: size(frame), vectors: frame.filter(([m]) => !still(m)).length, fixes: total(frame.map(f => f[1].length)) };
  }
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], word = n => NUM[n] || String(n), BIG = BALLOON.join("").replace(/\./g, "").length, cap1 = t => t[0].toUpperCase() + t.slice(1), many = (n, one, more) => `${n || "no"} ${n === 1 ? one : more}`, seats = n => `${word(n)} ${n === 1 ? "seat" : "seats"}`, orders = n => many(n, "order", "orders"), singles = n => n === 1 ? "one order for a single person" : `${n} orders for single people`;
  const where = ([dx, dy]) => [dx && `${seats(Math.abs(dx))} further ${dx > 0 ? "right" : "left"}`, dy && `${word(Math.abs(dy))} ${Math.abs(dy) === 1 ? "row" : "rows"} further ${dy > 0 ? "down" : "up"}`].filter(Boolean).join(" and "), vec = m => co(`(${m[0]}, ${m[1]})`);

  PLAY({
    id: "gfx.video",
    name: { e: "A hundred people change their card. Why so few orders?", c: "Most pixels have changed. Why is the P-frame so small?" },
    story: { e: "In the stadium, 192 people with cards in all colours show a picture. You call the next one through a loudspeaker.", c: "The receiver has the last frame already. The next one is sent as a P-frame: what to copy, and what to correct." },
    task: { e: "Get the next picture with few orders. Then press in it: where should the balloon fly next?", c: "See how little it takes to turn old into new. Then press in new: where should the balloon fly next?" },
    press: { e: "Press in a picture: the balloon flies there next. The picture that was “next” is then “now”.", c: "Press in a frame: the balloon flies there next. The frame that was new is then old." },
    watch: { e: "Who can copy a card that somebody nearby holds up already, and who needs an order of their own?", c: "Which blocks can be copied from old, and which pixels have to be corrected?" },
    got: { e: "If something only moves, one order is enough for 16 people: copy the card from over there. What nobody nearby holds up is new, and needs an order for each card. So movement is cheap, and surprises are expensive.", c: "A P-frame says for each block where to copy it from: the motion vector. What the last frame doesn't show is sent as corrections, the residual. So movement is cheap, and new things are expensive." },
    quiz: { q: { e: "Again 192 people. Show A: a colourful picture glides by one seat, so most cards change. Show B: 60 people get a surprise colour. Which takes more orders?", c: "Clip A: the camera glides past a colourful wall. Clip B: the camera stands still, a third of the picture is splashing water. Which has larger P-frames?" },
      opts: opt(["Show A, because more cards change", "Clip A, because more pixels change"], ["Show B, because nobody can copy", "Clip B, because water can't be copied"], ["Both the same", "Both the same"]), a: 1,
      why: { e: "In show A, whole blocks copy from their neighbours, and only the edge is new. In show B each of the 60 needs an order of their own.", c: "The wall was in the last frame already, only somewhere else, so whole blocks can be copied. Splashing water looks new in every frame." } },
    start: { cam: 0, fx: 5, fy: 8, x: 7, y: 8, pan: 1, conf: 0, was: 0, t: 0 },
    inputs: [
      { k: "pan", n: { e: "The houses glide left", c: "The camera turns" }, t: "range", min: 0, max: 3, step: 1, fmt: (v, code) => code ? `${v} px` : v === 1 ? "1 seat" : `${v} seats` },
      { k: "conf", n: { e: "Confetti comes down", c: "Confetti" }, t: "pick", num: true, opts: [[0, { e: "none", c: "none" }], [20, { e: "a little", c: "20 px" }], [70, { e: "a lot", c: "70 px" }]] },
      { k: "x", n: { e: "The balloon's next seat", c: "Balloon in new: x" }, t: "range", min: 0, max: W - 3, step: 1, fmt: (v, code) => String(code ? v : v + 1) },
      { k: "y", n: { e: "The balloon's next row", c: "Balloon in new: y" }, t: "range", min: 0, max: H - 4, step: 1, fmt: (v, code) => String(code ? v : v + 1) },
    ],
    tries: [
      { n: "Only the balloon moves", inp: { cam: 0, fx: 5, fy: 8, x: 7, y: 8, pan: 0, conf: 0, was: 0, t: 0 } },
      { n: "The balloon flies past the houses", inp: { cam: 1, fx: 5, fy: 3, x: 7, y: 4, pan: 1, conf: 0, was: 0, t: 0 } },
      { n: "The houses rush by", inp: { cam: 0, fx: 5, fy: 8, x: 7, y: 8, pan: 3, conf: 0, was: 0, t: 0 } },
      { n: "Confetti!", inp: { cam: 0, fx: 5, fy: 8, x: 7, y: 8, pan: 1, conf: 70, was: 0, t: 0 } },
    ],
    random(r) { const n = m => Math.floor(r() * m), fx = n(14), fy = n(9), near = r() < .7, go = (v, m) => Math.max(0, Math.min(m, near ? v + n(5) - 2 : n(m + 1))); return { cam: n(24), fx, fy, x: go(fx, 13), y: go(fy, 8), pan: [0, 1, 1, 2, 2, 3][n(6)], conf: [0, 0, 0, 20, 70][n(5)], was: 0, t: n(50) }; },
    hint: { e: "Each press in the picture is one picture later. Here you set how fast the houses glide.", c: "Each press is one frame later. Here you set how fast the camera turns." },
    code: R`W, H, SIZE = 16, 12, 4
BLOCKS = [(x, y) for y in range(0, H, SIZE)
          for x in range(0, W, SIZE)]
MOVES = sorted([(dx, dy) for dx in range(-2, 3)
                for dy in range(-2, 3)],
               key=lambda m: abs(m[0]) + abs(m[1]))

def copied(old, x, y):
    inside = 0 <= x < W and 0 <= y < H
    return old[y][x] if inside else None

def wrong(old, new, x0, y0, move):
    dx, dy = move
    return [(x, y, new[y][x])
            for y in range(y0, y0 + SIZE)
            for x in range(x0, x0 + SIZE)
            if copied(old, x + dx, y + dy) != new[y][x]]

def encode(old, new):
    frame = []
    for x0, y0 in BLOCKS:
        fixes = {m: wrong(old, new, x0, y0, m) for m in MOVES}
        best = min(MOVES, key=lambda m: len(fixes[m]))
        frame.append((best, fixes[best]))
    return frame

def entries(frame):
    return sum(int(m != (0, 0)) + len(f) for m, f in frame)`,
    run(inp, add) {
      const F = facts(inp), { frame, why, house, own, moved, far, changed, vectors, fixes, count, carries } = F, { pan, y, conf, was } = inp, N = F.orders, fast = pan > FAR, blocks = range(12), is = i => frame[i][0], along = pan > 0 && moved && eq(own, house);
      const s = { dim: false, bars: 1, block: null, from: null, moves: [], why: [], hi: [], src: false, after: false }, step = (lines, e, c, q) => add(lines, s, e, c, q), join = L => L.length > 1 ? `${L.slice(0, -1).join(", ")} and ${L[L.length - 1]}` : L[0];
      const show = (...K) => { const B = blocks.filter(i => why[i].some(w => K.includes(w))); s.why = [...s.why, ...B.flatMap(i => K.map(k => i + k))]; s.hi = B; };
      const way = [-own[0], -own[1]], px = v => `${Math.abs(v)} ${Math.abs(v) === 1 ? "pixel" : "pixels"}`, near = moved && !(way[0] && way[1]) && !far, rest = c => [near ? `the balloon is ${c ? `${px(way[0] || way[1])} further ${way[0] ? way[0] > 0 ? "right" : "left" : way[1] > 0 ? "down" : "up"}` : where(way)}` : moved ? "the balloon has flown on" : pan && "the balloon stays where it is", conf ? "confetti comes down" : was && "the confetti is gone"].filter(Boolean);
      step(null, `192 people, each with a card, show a harbour. In the next picture, ${join([pan ? `all the houses are ${seats(pan)} further left` : moved || conf || was ? "the houses stay where they are" : "nothing moves", ...rest(0)])}. Do you have to call all 192 cards?`,
        `The receiver has the last frame, ${co("old")}. In ${co("new")}, ${join([pan ? `the houses are ${px(pan)} further left, because the camera has turned${rest(1).length > 1 ? "" : ","}` : moved || conf || was ? "the camera stands still" : "nothing has moved", ...rest(1)])}. Do you have to send all 192 pixels?`);
      const ten = Math.round(changed / 10) * 10;
      Object.assign(s, { dim: true, bars: 2 });
      step(null, changed ? `${changed} of the 192 people ${changed === 1 ? "needs" : "need"} another card: here you see them in full colour. If you call each of them, that's ${orders(changed)}.${changed > 40 ? " The show would take for ever." : ""}` : "Nobody needs another card: the next picture is the same as this one.",
        changed ? `${changed} of the 192 pixels ${changed === 1 ? "has" : "have"} changed: here you see them in full colour. If you send each of them, that's ${many(changed, "entry", "entries")} in the frame.` : "No pixel has changed.",
        pan && !conf && !was && ten >= 80 ? { q: { e: `The houses are only ${seats(pan)} further left. How many of the 192 people need another card?`, c: `The houses are only ${px(pan)} further left. How many of the 192 pixels change?` }, opts: opt(["About 10"], ["About 40"], [`About ${ten}`]), a: 2, why: { e: "Where a wall was, there's a window now, and the other way round. So even a small move changes a lot of the cards.", c: "Where a wall was, there's a window now, and the other way round. So even a small move changes a lot of the pixels." } } : null);
      Object.assign(s, { dim: false, bars: 3 });

      // one block in detail: the first one with houses only, where most of the cards are wrong
      const keep = i => wrong(F.old, F.now, i % 4 * 4, Math.floor(i / 4) * 4, [0, 0]).length, one = pan ? blocks.find(i => i % 4 < 3 && i < 8 && keep(i) > 7 && !why[i].some(w => w !== "rest") && (fast || eq(is(i), house) && !frame[i][1].length)) : undefined;
      if (one !== undefined) {
        const w = keep(one), left = frame[one][1].length; Object.assign(s, { block: one, from: [0, 0], bars: 2 });
        step([22], `Take ${one ? "the block of 16 people in the outline" : "a block of 16 people, at the top left"}. If they keep their cards, ${w > 15 ? "all 16" : w} are wrong: see the dots. But everybody can also see the cards around them, as far as two seats away. Does that help?`,
          `${co("encode")} goes through the picture in blocks of 4 by 4 pixels. Take the block at ${co(`(${one % 4 * 4}, ${Math.floor(one / 4) * 4})`)}. Without a move, ${w > 15 ? "all of its 16 pixels" : `${w} of its 16 pixels`} are wrong: see the dots.`);
        Object.assign(s, { from: is(one), moves: [one], bars: 3 });
        step([23, 24], fast ? `The cards they need are three seats further right, and nobody can see that far. The best they can do is to ${still(is(one)) ? "keep their cards" : `copy from ${where(is(one))}`}. Then ${left} of the 16 are still wrong.` : `Yes: the card that each person needs is there already, ${seats(pan)} further right. So one order is enough for all 16: “Copy the card that's ${seats(pan)} further right.” See the arrow below.`,
          fast ? `The houses have moved 3 pixels, but ${co("MOVES")} reaches only 2 pixels far. The best move is ${vec(is(one))}, and then ${left} of the 16 pixels are still wrong.` : `${co("min")} compares all 25 moves and finds ${vec(house)}: each pixel of the block is in ${co("old")} already, ${pan} further right. This offset is the motion vector, the arrow below: one entry for 16 pixels.`,
          fast ? null : { q: { e: "What's the shortest way to give these 16 people their next cards?", c: "What's the shortest way to describe these 16 pixels?" }, opts: opt([`${w} orders, one for each wrong card`, `${w} corrections, one for each wrong pixel`], ["One order for all of them", "One entry for the whole block"], ["One order for each colour", "One entry for each colour"]), a: 1, why: { e: `The houses have only moved. So the card that each person needs is there already, ${seats(pan)} further right, and “copy that one” is the same order for everybody.`, c: `The houses have only moved. So the whole block is in the last frame already, ${px(pan)} further right, and one offset says it all.` } });
      } else if (changed) step([22], "You can also call a whole block, 16 people who sit together: “Copy the card over there.” Everybody can see the cards around them, as far as two seats away.", `${co("encode")} goes through the picture in blocks of 4 by 4 pixels. For each block it tries 25 moves, up to 2 pixels far, and counts the pixels that would be wrong.`);
      Object.assign(s, { block: null, from: null });

      // the blocks that glide with the houses
      const follows = i => moved && eq(is(i), own) && carries(i) && !along, glide = blocks.filter(i => pan && !follows(i) && (fast ? i < 8 && (!still(is(i)) || frame[i][1].length) : eq(is(i), house))), more = glide.filter(i => i !== one);
      if (more.length) {
        const n = word(more.length), bring = along && glide.some(carries), bad = fast ? count("rest", glide) + count("edge", glide) : 0; s.moves = glide; if (fast) s.why = glide.flatMap(i => [i + "rest", i + "edge"]); s.hi = fast ? glide : more; s.src = !fast;
        step([23, 24], fast ? `The ${one === undefined ? "" : "other "}blocks with houses ${one === undefined ? "are three seats away from their cards, and nobody can see that far" : "have the same problem"}. Each copies from where most cards fit. Then ${bad} people in all need an order of their own.`
          : (one === undefined ? `The houses have only moved, so the cards for them are there already, ${seats(pan)} further right. ${cap1(n)} ${more.length === 1 ? "block gets" : "blocks get"} this order: copy from there.` : `${cap1(n)} more ${more.length === 1 ? "block gets" : "blocks get"} the same order: copy from ${seats(pan)} further right. The arrows point to where the cards come from.`) + (bring ? " The balloon moves in the same way, so it comes along." : ""),
          fast ? `The ${one === undefined ? "" : "other "}blocks with houses ${one === undefined ? `would need a move of 3 pixels, but ${co("MOVES")} reaches only 2 pixels far` : "have the same problem"}. Each takes the move with the fewest wrong pixels. Then ${bad} pixels in all still have to be corrected.`
          : (one === undefined ? `The houses have only moved, so their pixels are in ${co("old")}, ${pan} further right. ${cap1(n)} ${more.length === 1 ? "block has" : "blocks have"} the motion vector ${vec(house)}: copy from there.` : `${cap1(n)} more ${more.length === 1 ? "block has" : "blocks have"} the motion vector ${vec(house)}. The arrows point to where the pixels come from.`) + (bring ? " The balloon moves in the same way, so it comes along." : ""));
      }
      const edge = fast ? 0 : count("edge");
      if (edge) {
        show("edge");
        step([24], `At the right edge, nobody sits further right, so there's no card to copy. New houses come into the picture there: that takes ${singles(edge)}.`, `At the right edge, new houses come into view, and ${co("old")} ends there. What a move can't explain is sent as a correction, ${many(edge, "pixel", "pixels")} here. All corrections together are the residual.`);
      }
      // the blocks that copy from somewhere else
      const others = blocks.filter(i => !still(is(i)) && !s.moves.includes(i)), follow = others.filter(follows), fill = others.filter(i => !follows(i)), clean = follow.length && !fill.length && others.every(i => i > 7 && !frame[i][1].length);
      if (follow.length) {
        s.moves = [...s.moves, ...follow]; s.hi = follow; s.src = true; const f1 = follow.length === 1, n = cap1(word(follow.length));
        step([23, 24], `The balloon ${pan ? "moves differently from the houses" : "has moved, but the houses haven't"}. ${n} ${f1 ? "block follows it: it copies" : "blocks follow it: they copy"} from ${where(own)}.${clean ? " There's the balloon, and water for the place that it leaves." : ""}`,
          `Each block has its own motion vector. ${n} ${f1 ? "block follows" : "blocks follow"} the balloon, with ${vec(own)}.${clean ? " Balloon and water both fit, so there's nothing to correct." : ""}`,
          clean ? { q: { e: `The balloon covers ${BIG} cards. How many orders does it take to move it ${seats(Math.abs(own[0]))}?`, c: `The balloon covers ${BIG} pixels. How many entries does it take to move it ${px(own[0])}?` }, opts: opt([String(others.length)], [`${BIG}, one for each of its cards`, `${BIG}, one for each of its pixels`], [`${2 * BIG}, for the new place and for the old one`]), a: 0, why: { e: `Each block may copy from another side. ${f1 ? "This one copies" : "These copy"} the balloon from where it was, and the water beside it covers the place that it leaves.`, c: `Each block has its own motion vector. ${f1 ? "This one copies" : "These copy"} the balloon from where it was, and the water beside it covers the place that it leaves.` } } : null);
      }
      if (fill.length) {
        s.moves = [...s.moves, ...fill]; s.hi = fill; s.src = true; const f1 = fill.length === 1, same = fill.every(i => eq(is(i), is(fill[0]))), n = cap1(word(fill.length)) + (follow.length ? " other" : "");
        step([23, 24], `${n} ${f1 ? "block copies" : "blocks copy"} from ${same ? where(is(fill[0])) : `another side, for example ${where(is(fill[0]))}`}, because more of ${f1 ? "its" : "their"} cards fit there.`, `${n} ${f1 ? "block has" : "blocks have"} ${same ? `the motion vector ${vec(is(fill[0]))}` : `other motion vectors, for example ${vec(is(fill[0]))}`}, because fewer pixels are wrong there.`);
      }
      s.src = false;
      const ball = count("ball"), hole = count("hole"), dust = count("dust"), extra = total(blocks.filter(i => !fast || !glide.includes(i)).map(i => count("rest", [i]))), cf = count("conf");
      if (ball) {
        show("ball"); const e = `${ball === 1 ? "one card" : ball + " cards"} of the balloon ${ball === 1 ? "needs an order of its own" : "need an order of their own"}`, c = `${ball === 1 ? "one pixel" : ball + " pixels"} of the balloon ${ball === 1 ? "is a correction" : "are corrections"}`;
        step([24], far ? `The balloon has jumped further than anybody can see, so it can't be copied. ${cap1(e)}.` : y < 8 && !along ? `The balloon and the houses behind it move differently, but a block can copy from one side only. So ${e}.` : `A block can copy from one side only, and that doesn't fit everywhere. So ${e}.`,
          far ? `The balloon has jumped more than 2 pixels, so no move in ${co("MOVES")} finds it. ${cap1(c)}.` : y < 8 && !along ? `The balloon and the houses behind it move differently, but a block has only one motion vector. So ${c}.` : `A block has only one motion vector, and it doesn't fit everywhere. So ${c}.`);
      }
      if (hole + dust) {
        show("hole", "dust"); const gone = hole && dust ? "the balloon and the confetti were" : hole ? "the balloon was" : "the confetti was";
        step([24], `Where ${gone}, you now see pieces of the houses. They were hidden until now, so nobody can copy them. That takes ${singles(hole + dust)}.`, `Where ${gone}, you now see pieces of the houses. They were hidden until now, so ${co("old")} doesn't show them. That takes ${many(hole + dust, "correction", "corrections")}.`,
          hole > 2 && !dust ? { q: { e: "The balloon has left its place, and a house appears there. Can these people copy it from their neighbours?", c: "The balloon has left its place, and a house appears there. Can these pixels be copied from old?" }, opts: opt(["Yes, the house was there all the time"], ["No, the balloon had hidden it"]), a: 1, why: { e: "The house was there, but nobody was holding up its cards. Only what the last picture showed can be copied.", c: "The house was there, but its pixels weren't in the last frame. Only what a frame shows can be copied." } } : null);
      }
      if (extra) {
        const plus = edge + ball + hole + dust ? " more" : "", x1 = extra === 1, was0 = s.why.slice(); show("rest"); if (fast) s.hi = s.hi.filter(i => !glide.includes(i)); s.why = [...was0, ...s.hi.map(i => i + "rest")];
        step([24], `${x1 ? `One${plus} person` : `${extra}${plus} people`} would get a wrong card, because no single order fits ${x1 ? "the" : "their"} whole block. So ${x1 ? "that person gets" : "they get"} an order of their own.`, `${x1 ? `One${plus} pixel` : `${extra}${plus} pixels`} would be wrong, because no single motion vector fits ${x1 ? "the" : "their"} whole block. So ${x1 ? "it's a correction" : "they are corrections"} too.`);
      }
      if (cf) {
        show("conf");
        step([24], `Confetti looks different in every picture, so copying doesn't help. That takes ${singles(cf)}.`, `Confetti looks different in every frame, so no move finds it. That takes ${many(cf, "correction", "corrections")}.`);
      }
      const calm = blocks.filter(i => still(is(i)) && !frame[i][1].length), c1 = calm.length === 1;
      if (calm.length) {
        s.hi = calm;
        step([23, 24], `${calm.length === 12 ? "All twelve" : cap1(word(calm.length))} ${c1 ? "block looks" : "blocks look"} the same as before. Nobody calls ${c1 ? "it" : "them"}, so the people there keep their cards.`, `${calm.length === 12 ? "None of the twelve blocks has" : `${cap1(word(calm.length))} ${c1 ? "block hasn't" : "blocks haven't"}`} changed: the move is (0, 0), and there's nothing to correct. ${c1 ? "It costs" : "They cost"} next to nothing. Codecs call this a skipped block.`);
      }
      Object.assign(s, { hi: [], why: blocks.flatMap(i => why[i].map(w => i + w)) });
      if (changed) {
        s.after = true;
        step(null, "Those are all the orders. Now the whistle: everybody changes at the same moment. Until then they keep their old card up, because others are copying it. The new picture is exactly right.", `The receiver has ${co("old")} too. It copies each block from there and then puts the corrections on top. The result is exactly ${co("new")}.`);
        s.after = false;
      }
      const sum = !vectors ? `${many(changed, "card changes", "cards change")}, and it takes ${orders(N)}: nobody could copy anything.` : `${many(changed, "card changes", "cards change")} with ${N === 1 ? "one single order" : orders(N)}${fixes ? `: ${vectors === 1 ? "1 for a whole block" : vectors + " for whole blocks"}, ${fixes === 1 ? "1 for a single person" : fixes + " for single people"}` : N === 1 ? "" : ", all for whole blocks"}.`, sumC = `${co("entries(frame)")} is ${N} for ${many(changed, "changed pixel", "changed pixels")}: ${many(vectors, "motion vector", "motion vectors")} and ${many(fixes, "correction", "corrections")}.`;
      const end = !changed ? ["Nothing moves, so there's nothing to call. Press in the picture to send the balloon somewhere else.", `${co("entries(frame)")} is 0: nothing moves, so the P-frame is empty. Press in a frame to send the balloon somewhere else.`]
        : fast ? ["When the houses rush by, the card that people need is too far away to see. Let them glide more slowly.", "When the camera turns fast, the pixels lie outside the search range. Let it turn more slowly."]
          : cf > Math.max(edge, ball, hole) ? [`Confetti takes ${cf} of them: nobody can copy a surprise. Press for the next picture.`, `Confetti takes ${cf} of them: no earlier frame shows it. Press for the next frame.`]
            : hole > 2 ? ["The place that the balloon leaves costs extra, too. Can it fly in front of the houses without extra orders? Try it.", "The place that the balloon leaves costs extra, too. Can it fly in front of the houses without extra corrections? Try it."]
              : ball > 2 && y < 8 ? ["In front of the houses, the balloon is expensive. Now press a little beside it: what does the place cost that it leaves?", "In front of the houses, the balloon is expensive. Now press a little beside it: what does the place cost that it leaves?"]
                : ball > 2 ? ["The balloon was too far away to be copied. Now press closer to it.", "The balloon was outside the search range. Now press closer to it."]
                  : along && y < 6 ? ["The balloon glides along with the houses, so the same order brings both.", "The balloon moves together with the houses, so one motion vector fits both."]
                    : y > 5 ? ["What just moves is cheap, what's new costs more. Now send the balloon in front of the houses: press there.", "What just moves is cheap, what's new costs more. Now send the balloon in front of the houses: press there."]
                      : ["What just moves is cheap, what's new costs more. Press for the next picture.", "What just moves is cheap, what's new costs more. Press for the next frame."];
      step([28], changed ? `${sum} ${end[0]}` : end[0], changed ? `${sumC} ${end[1]}` : end[1]);
      return [frame, N];
    },
    draw(s, { inp, code: C }) {
      const F = facts(inp), { old, now, frame, why, changed } = F, Z = 9.5, L0 = 7, R0 = 187, T0 = 24, A = [], B = [], NO = "none;stroke:none", solid = c => `${c};fill-opacity:1`, LINE = "var(--ink);stroke-width:1.5";
      const small = (to, k, x, y, v) => to.push({ s: "dot", k, x, y: y + 5, r: .01, v, fill: NO }), rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      // many small squares as one filled shape: there along the squares and the same way back, so that nothing shows in between
      const bars = L => [...L.flatMap(([x0, y0, x1, y1]) => [...rect(x0, y0, x1, y1), [x0, y0]]), ...L.slice().reverse().map(q => [q[0], q[1]])], cards = (to, k, x0, y0, L, g = .5, more = {}) => { if (L.length) to.push({ s: "poly", k, pts: bars(L.map(([x, y]) => [x0 + x * Z + g, y0 + y * Z + g, x0 + x * Z + Z - g, y0 + y * Z + Z - g])), line: "none", ...more }); };
      const paint = (to, k, x0, y0, L) => { const by = {}; for (const [x, y, c] of L) (by[c] = by[c] || []).push([x, y]); for (const c of Object.keys(by)) cards(to, k + c, x0, y0, by[c], .5, { fill: solid(COLOUR[c]) }); }, snake = y => range(W).map(x => y % 2 ? W - 1 - x : x), all = P => P.flatMap((r, y) => snake(y).map(x => [x, y, r[x]]));
      const frameOf = (to, k, x0, y0, i, [dx, dy]) => { const x = x0 + (i % 4 * SIZE + dx) * Z, y = y0 + (Math.floor(i / 4) * SIZE + dy) * Z; to.push({ s: "poly", k, pts: rect(x, y, x + SIZE * Z, y + SIZE * Z), fill: "none", cls: "on" }); };
      paint(A, "o", L0, T0, all(s.after ? now : old)); paint(A, "n", R0, T0, all(now));
      if (s.dim) cards(A, "dim", R0, T0, all(now).filter(([x, y, c]) => old[y][x] === c), 0, { fill: "var(--card);fill-opacity:.86" });
      small(A, "lo", L0 + 76, 15, C ? s.after ? "what the receiver gets" : "old" : s.after ? "after the whistle" : "now"); small(A, "ln", R0 + 76, 15, C ? "new" : "next"); if (!s.after) A.push({ s: "arrow", k: "to", a: [150, 12], b: [196, 12] });
      if (s.block !== null) {
        frameOf(A, "bn", R0, T0, s.block, [0, 0]); frameOf(A, "bo", L0, T0, s.block, s.from);
        const bad = wrong(old, now, s.block % 4 * 4, Math.floor(s.block / 4) * 4, s.from); cards(A, "w1", R0, T0, bad, 2.4, { fill: solid("#111") }); cards(A, "w2", R0, T0, bad, 3.4, { fill: solid("#fff") });
      }
      for (const i of s.hi) { frameOf(A, "h" + i, R0, T0, i, [0, 0]); if (s.src) frameOf(A, "g" + i, L0, T0, i, frame[i][0]); }
      // the orders: an arrow for each block that copies, a card for each single person
      const Y0 = 3; B.push({ s: "poly", k: "page", pts: rect(L0, Y0, L0 + W * Z, Y0 + H * Z), fill: "var(--card)", line: LINE });
      B.push({ s: "poly", k: "net", pts: bars([1, 2, 3].map(i => [L0 + i * 4 * Z - .4, Y0, L0 + i * 4 * Z + .4, Y0 + H * Z]).concat([1, 2].map(i => [L0, Y0 + i * 4 * Z - .4, L0 + W * Z, Y0 + i * 4 * Z + .4]))), fill: solid("var(--inbd)"), line: "none" });
      const shown = frame.flatMap(([, L], i) => L.filter((_, j) => s.why.includes(i + why[i][j]))), done = s.moves.filter(i => !still(frame[i][0])); paint(B, "f", L0, Y0, shown);
      // each arrow is a shape with a light rim, so that it can be seen on every colour
      for (const i of done) { const [dx, dy] = frame[i][0], n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n, h = Math.max(Math.abs(dx), Math.abs(dy)) > 1 ? 13 : 8, cx = L0 + (i % 4 * 4 + 2) * Z, cy = Y0 + (Math.floor(i / 4) * 4 + 2) * Z; B.push({ s: "poly", k: "v" + i, pts: [[-h, -1.4], [h - 7, -1.4], [h - 7, -4.8], [h, 0], [h - 7, 4.8], [h - 7, 1.4], [-h, 1.4]].map(([a, b]) => [cx + a * ux - b * uy, cy + a * uy + b * ux]), fill: solid("var(--ac)"), line: "var(--card);stroke-width:2.4;paint-order:stroke" }); }
      for (const i of s.block !== null ? [s.block] : s.hi) frameOf(B, "b" + i, L0, Y0, i, [0, 0]);
      const X = R0, LONG = 118;
      [["whole", ALL, C ? "every pixel (an I-frame)" : "call the whole picture"], ["each", changed, C ? "every changed pixel" : "call each new card"], ["copy", done.length + shown.length, C ? "this P-frame" : "copy, then call the rest"]].slice(0, s.bars).forEach(([k, v, n], i) => { const y = 7 + i * 38; small(B, "t" + k, X + LONG / 2, y, n); B.push({ s: "poly", k: "r" + k, pts: rect(X, y + 8, X + Math.max(1, LONG * v / ALL), y + 20), fill: solid(i === 2 ? "var(--ac)" : "var(--inbd)"), line: "none" }); B.push({ s: "text", k: "v" + k, x: X + LONG * v / ALL + 17, y: y + 14, v }); });
      return [
        { t: "scene", k: "show", h: T0 + 114 + 21, down: true, x: [0, 346], y: [0, T0 + 114 + 7], mw: 460, tap: true, can: "Press where the balloon flies next", shapes: A, alt: C ? "The last frame on the left, the new frame on the right" : "The picture in the stadium now, and the next picture" },
        { t: "scene", k: "say", h: 134, down: true, x: [0, 346], y: [0, 120], mw: 460, cap: C ? "frame: motion vectors and corrections" : "Your orders: “copy from there”, or one card", shapes: B, alt: C ? "Arrows for motion vectors, coloured squares for corrections, and three counts" : "Arrows for blocks that copy, coloured cards for single people, and how many orders it takes" },
        { t: "grid", k: "list", more: true, cap: C ? "len(fixes[best]) so far, for each block" : "Orders for single people so far, in each block", cols: C ? ["x0 = 0", "4", "8", "12"] : undefined, rows: C ? ["y0 = 0", "4", "8"] : undefined, cells: [0, 1, 2].map(b => [0, 1, 2, 3].map(a => { const i = b * 4 + a; return { v: why[i].filter(w => s.why.includes(i + w)).length, cls: s.hi.includes(i) || s.block === i ? "on" : "" }; })) },
      ];
    },
    tap(key, s, inp, xy) {
      if (key !== "scene" || !xy) return null; const right = xy[0] > 173, a = Math.floor((xy[0] - (right ? 187 : 7)) / 9.5), b = Math.floor((xy[1] - 24) / 9.5); if (a < -1 || a > W || b < -1 || b > H) return null;
      const put = (v, m) => Math.max(0, Math.min(m, v)); return { inp: { ...inp, cam: (inp.cam + inp.pan) % PERIOD, fx: inp.x, fy: inp.y, x: put(a - 1, W - 3), y: put(b - 1, H - 4), was: inp.conf, t: inp.t + 1 } };
    },
    goals: [
      { n: { e: "The balloon moves, and one single order is enough", c: "The balloon moves, and the P-frame has only one entry" }, ok: z => { const F = facts(z.inp); return z.end && F.moved && F.orders === 1; }, by: { inp: { cam: 0, fx: 5, fy: 8, x: 4, y: 8, pan: 0, conf: 0, was: 0, t: 0 } } },
      { n: { e: "The houses glide, the balloon is in front of them before and after, and 18 orders are enough", c: "The camera turns, the balloon is in front of the houses in old and new, and 18 entries are enough" }, ok: z => z.end && z.inp.pan > 0 && z.inp.fy < 5 && z.inp.y < 5 && facts(z.inp).orders <= 18, by: { inp: { cam: 2, fx: 7, fy: 3, x: 6, y: 3, pan: 1, conf: 0, was: 0, t: 0 } } },
      { n: { e: "At least 40 people need another card, and each of them needs an order of their own", c: "At least 40 pixels change, and each of them is a correction" }, ok: z => { const F = facts(z.inp); return z.end && F.changed >= 40 && F.fixes === F.changed && !F.vectors; }, by: { inp: { cam: 0, fx: 7, fy: 8, x: 7, y: 8, pan: 0, conf: 70, was: 0, t: 0 } } },
    ],
    think: ["Don't ask how much changes. Ask how much is <b>new</b> for somebody who still has the last picture.", "The short message works only because both sides hold <b>the same last picture</b>. If one of them has another one, every copy goes wrong.", "What does it cost to say it with a move, and what does it cost without? Decide that again for every part."],
    life: ["In a video call, you stay sharp when you nod slowly. Wave your hand quickly, or let somebody walk in, and the picture may get blocky for a moment.", "You move a window across the screen of a computer that's far away. It can send “move this part”, and doesn't need a new picture.", "“The same as last time, but without onions.” That's enough if the cook still knows your last order."],
    map: [["The picture that's up now", "<code>old</code>, the last frame"], ["The next picture", "<code>new</code>"], ["16 people who sit together", "A block of 4 by 4 pixels"], ["“Copy the card one seat further right”", "The motion vector <code>(1, 0)</code>"], ["An order for a single person", "A correction: the residual"], ["How far everybody can see: two seats", "<code>MOVES</code>: the search range"], ["Who isn't called keeps the card", "A skipped block"], ["All your orders for one picture", "A P-frame"]],
    limit: "Counting orders is only a simple measure. A real codec counts bits. It sends each correction as the difference from the copy, packs these like a JPEG and rounds them. It mostly uses larger blocks and searches much further than two pixels. A whole picture is compressed too. And “left” and “right” are meant as you see them: people in the stand face you.",
    py: inp => { const F = facts(inp); return `OLD = ${JSON.stringify(F.old)}
NEW = ${JSON.stringify(F.now)}
P = encode(OLD, NEW)
RESULT = [P, entries(P)]`; },
  });
})();
// ==== gfx.bezier ====
// A Bézier curve drawn by hand, with nothing but a ruler: mark the same part of every line, join the marks, and repeat until one dot is left. Every line is straight, and still the bee flies a curve. It bends towards the cross in the middle, but never gets there.
(() => {
  const S = 16, HI = 13, GOAL = [15, 7], W = 346, H = HI * S + 10, co = t => `<code>${t}</code>`;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // all rounds for one t: the control points first, then one point fewer each time
  const rounds = (P, t) => { const L = [P]; while (L[L.length - 1].length > 1) { const p = L[L.length - 1]; L.push(p.slice(1).map((q, i) => lerp(p[i], q, t))); } return L; };
  const at = (P, t) => rounds(P, t).pop()[0], way = (P, to = 1, n = 160) => Array.from({ length: n + 1 }, (_, i) => at(P, to * i / n)), gap = (P, q) => Math.min(...way(P).map(p => dist(p, q)));
  // how much each control point counts in the point for t: together they make 1
  const share = (L, t) => L === 3 ? [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3] : [(1 - t) ** 2, 2 * t * (1 - t), t * t];
  const two = inp => inp.crosses === "2", points = inp => two(inp) ? [inp.flower, inp.cross, inp.cross2, inp.tree] : [inp.flower, inp.cross, inp.tree], same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const flat = P => { const z = P.find(p => !same(p, P[0])); return P.every(p => side(P[0], z, p) === 0); };
  // does the way cross itself? (two pieces of it that aren't neighbours)
  const crosses = P => { const w = way(P, 1, 60); for (let i = 0; i < 60; i++) for (let j = i + 2; j < 60; j++) if (side(w[i], w[i + 1], w[j]) * side(w[i], w[i + 1], w[j + 1]) < 0 && side(w[j], w[j + 1], w[i]) * side(w[j], w[j + 1], w[i + 1]) < 0) return true; return false; };
  // does it lead over the berries, or over a cross?
  const berries = P => gap(P, GOAL) <= .5, meets = P => P.slice(1, -1).some(q => gap(P, q) <= .3);
  const num = v => String(+v.toFixed(2)), xy = p => `(${num(p[0])}, ${num(p[1])})`, one = v => +v.toFixed(1), sq = v => `${one(v)} square${one(v) === 1 ? "" : "s"}`, up = t => t[0].toUpperCase() + t.slice(1), tt = (j, n) => +num(j / n) === j / n ? num(j / n) : j + "/" + n;
  const gcd = (a, b) => b ? gcd(b, a % b) : a, NTH = { 3: "third", 4: "quarter", 5: "fifth", 6: "sixth", 7: "seventh", 8: "eighth", 9: "ninth", 10: "tenth", 11: "eleventh", 12: "twelfth" }, CNT = ["", "", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"];
  const part = (i, n) => { const g = gcd(i, n), a = i / g, b = n / g; return b === 1 ? a ? "the whole" : "none" : b === 2 ? "half" : a === 1 ? `${b === 8 || b === 11 ? "an" : "a"} ${NTH[b]}` : `${CNT[a]} ${NTH[b]}s`; };

  // names: the first free place around each thing, so that no name covers another name or a drawing
  const hit = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1, around = (x, y, r) => [x - r, y - r, x + r, y + r];
  const DIRS = [[0, 1], [1, 0], [-1, 0], [0, -1], [.8, .8], [-.8, .8], [.8, -.8], [-.8, -.8]];
  const put = (list, took, soft, roads = []) => list.map(({ k, x, y, r, v, to }) => {
    const w = v.length * 6.3 + 4, dirs = to ? DIRS.slice().sort((a, b) => (b[0] * to[0] + b[1] * to[1]) / Math.hypot(...b) - (a[0] * to[0] + a[1] * to[1]) / Math.hypot(...a)) : DIRS;
    let best = null;
    for (const bad of [took.concat(roads, soft), took.concat(roads), took.concat(soft), took]) for (const far of [0, 7, 14, 24]) for (const [a, b] of dirs) { if (best) break; const X = Math.min(W + 5 - w / 2, Math.max(w / 2 - 5, x + a * (r + far + w / 2 + 2))), Y = y + b * (r + far + 8), box = [X - w / 2, Y - 7, X + w / 2, Y + 7]; if (box[1] > -2 && box[3] < H + 8 && !bad.some(t => hit(t, box))) best = [X, Y, box]; }
    if (!best) return null; took.push(best[2]);
    return { s: "dot", k: "t" + k, x: best[0], y: best[1] + 9, r: .1, v, fill: "none", line: "none" };   // a dot nobody sees, for the word above it
  });

  PLAY({
    id: "gfx.bezier",
    name: inp => two(inp) ? { e: "Two crosses and a ruler. Can your bee fly a loop?", c: "Bézier curve: four points, three rounds of lerp" } : { e: "You only have a ruler. How can your bee fly a curve?", c: "Bézier curve: three points, two rounds of lerp" },
    story: inp => two(inp) ? { e: "You draw how a bee flies from a flower to a tree. This time you use two crosses, and again you only have a pencil and a ruler.", c: "Four control points and one rule: go part of the way between neighbours, again and again." }
      : { e: "You draw how a bee flies from a flower to a tree. It should fly a nice bend, but all you have is a pencil and a ruler.", c: "Three control points and one rule: go part of the way between neighbours, again and again." },
    task: { e: "Watch with Next where the dots go. Then move the cross so that the bee flies over the berries.", c: "Watch with Next how the curve grows. Then move the control point so that it goes through the berries." },
    press: { e: "Press the paper, and the cross moves there. With two crosses, it's the nearer one.", c: "Press the picture, and the control point in the middle moves there. With two of them, it's the nearer one." },
    watch: { e: "The dots: how close does the bee come to a cross?", c: "The last point of each round: how close does it come to the control point in the middle?" },
    got: inp => flat(points(inp)) ? { e: "Each mark lies on one of your lines, and each dot lies between two marks. When everything lies on one straight line, nothing leads the bee away from it. It only flies a bend when a cross lies to one side.", c: "Each point is a mix of the control points. If they all lie on one straight line, so does the curve. It only bends when a control point in the middle lies beside that line." }
      : { e: "You only drew straight lines: the same part of every line, again and again. Still, the bee flies a curve. It starts at the flower and ends at the tree. What lies in between only pulls it to its side.", c: "A few points are enough for a whole curve: go part of the way between neighbours until one point is left. The curve starts at the first point and ends at the last. The others only pull it." },
    quiz: { q: { e: "A friend draws like this, too, with one cross. On the cross, far to the side of the straight way, sits a snail. Where does the bee fly?", c: "A curve with three points should go through S, a spot beside the line from P0 to P2. You set P1 = S. What happens?" },
      opts: [{ e: "Right over the snail", c: "The curve goes through S" }, { e: "Towards the snail, but it misses it", c: "It bends towards S, but misses it" }, { e: "Around the snail, on its far side", c: "It bends around S, on its far side" }], a: 1,
      why: { e: "The cross only pulls. At half, the dot is halfway between the cross and the middle of the straight way. If the bee should fly over the snail there, the cross has to be twice as far from that middle as the snail.", c: "P1 only pulls. At t = 0.5 the curve is halfway between P1 and the middle of P0 and P2. To meet S there, set P1 = 2·S − (P0 + P2) / 2." } },
    start: { crosses: "1", cross: [10, 10], cross2: [16, 4], flower: [2, 2], tree: [18, 2], pieces: 4 },
    inputs: [
      { k: "crosses", n: { e: "Crosses", c: "Control points" }, t: "pick", opts: [["1", { e: "One", c: "3 (quadratic)" }], ["2", { e: "Two", c: "4 (cubic)" }]] },
      { k: "cross", n: { e: "Cross: squares right, up", c: "P1 (x, y)" }, t: "list", max: 9 },
      { k: "cross2", n: { e: "Second cross, if any", c: "P2, only if cubic" }, t: "list", max: 9 },
      { k: "flower", n: { e: "Flower", c: "First point" }, t: "list", max: 9 },
      { k: "tree", n: { e: "Tree", c: "Last point" }, t: "list", max: 9 },
      { k: "pieces", n: { e: "Equal parts of each line", c: "pieces" }, t: "range", min: 2, max: 12 },
    ],
    check(inp) {
      const all = [inp.flower, inp.cross, inp.tree].concat(two(inp) ? [inp.cross2] : []), good = p => Array.isArray(p) && p.length === 2 && p.every(Number.isInteger) && p[0] >= 2 && p[0] <= 20 && p[1] >= 2 && p[1] <= 12;
      if (![...all, inp.cross2].every(good)) return "Type two whole numbers for each place: squares to the right (2 to 20), then squares up (2 to 12). For example 10, 10.";
      const mid = all.slice(1, 2).concat(all.slice(3));
      if (mid.some(p => dist(p, inp.flower) < 3 || dist(p, inp.tree) < 3)) return "That's too close to one of the two ends. Leave at least 3 squares.";
      if (mid[1] && dist(mid[0], mid[1]) < 3) return "The two points in the middle are too close together. Leave at least 3 squares.";
      return !same(inp.flower, inp.tree) && dist(inp.flower, inp.tree) < 3 ? "Put both ends at the same place, or at least 3 squares apart." : "";
    },
    tries: [
      { n: { e: "The cross right on the berries", c: "P1 on the berries" }, inp: { crosses: "1", cross: [15, 7], cross2: [16, 4], flower: [2, 2], tree: [18, 2], pieces: 4 } },
      { n: { e: "The flower grows right by the tree", c: "First point = last point" }, inp: { crosses: "1", cross: [16, 11], cross2: [16, 4], flower: [4, 3], tree: [4, 3], pieces: 4 } },
      { n: { e: "Two crosses", c: "Four points: a cubic" }, inp: { crosses: "2", cross: [17, 2], cross2: [5, 12], flower: [2, 2], tree: [20, 12], pieces: 4 } },
      { n: { e: "12 parts instead of 4", c: "12 pieces" }, inp: { crosses: "1", cross: [4, 12], cross2: [16, 4], flower: [2, 2], tree: [18, 3], pieces: 12 } },
    ],
    random(r) {
      const n = (a, b) => a + Math.floor(r() * (b - a + 1)); let inp = null;
      while (!inp || this.check(inp) || [inp.cross, inp.cross2, inp.tree].some(p => dist(p, GOAL) < 2.5)) inp = { crosses: r() < .7 ? "1" : "2", cross: [n(2, 20), n(5, 12)], cross2: [n(2, 20), n(2, 12)], flower: [n(2, 5), n(2, 6)], tree: [n(14, 18), n(2, 8)], pieces: [4, 4, 5, 6, 8][n(0, 4)] };
      return inp;
    },
    hint: { e: "With one cross, the dot at half is always halfway between the cross and the middle of the straight line from flower to tree.", c: "With three points, the curve at t = 0.5 is halfway between P1 and the middle of P0 and P2." },
    code: R`def lerp(a, b, t):            # part of the way from a to b
    return (a[0] + (b[0] - a[0]) * t,
            a[1] + (b[1] - a[1]) * t)

def bezier(points, t):        # de Casteljau's algorithm
    while len(points) > 1:
        points = [lerp(points[i], points[i + 1], t)
                  for i in range(len(points) - 1)]
    return points[0]

def curve(points, pieces):
    line = []
    for i in range(pieces + 1):
        line.append(bezier(points, i / pieces))
    return line`,
    run(inp, add) {
      const P = points(inp), n = inp.pieces, L = P.length - 1, c2 = L === 3, mids = P.slice(1, -1), s = { j: -1, r: 0, mid: false, end: false }, out = [], told = {};
      const near = p => Math.min(...mids.map(q => dist(p, q))), straight = flat(P), ends = same(P[0], P[L]), got = meets(P), the = c2 ? "the nearer cross" : "the cross", away = d => one(d) ? `${sq(d)} away` : "right under it";
      const Pn = i => "P" + i, T = j => tt(j, n), LN = [6, 7, 2], full = [13, 14, ...Array(L).fill(LN).flat(), 6, 9];
      // which cross is nearer to the bee? 0: both the same
      const which = p => !c2 || Math.abs(dist(p, P[1]) - dist(p, P[2])) < 1e-9 ? 0 : dist(p, P[1]) < dist(p, P[2]) ? 1 : 2; let nearer = which(P[0]);
      add([12], s, c2 ? "A ruler only draws straight lines, so you begin with three: from the flower to cross 1, on to cross 2, and from there to the tree. The rule is short: mark the same part of every line, join the marks, and do it again until only one mark is left."
        : "A ruler only draws straight lines, so you begin with two: from the flower to a cross, and from there to the tree. The rule is short: mark the same part of every line, and join the marks.",
        `${c2 ? "Four control points: a <b>cubic</b>" : "Three control points: a <b>quadratic</b>"} curve. That's all that is stored. For each ${co("t")} from 0 to 1, ${co("bezier")} works out one point, only with ${co("lerp")}: part of the way from one point to the next.`);
      s.j = 0; s.r = L; out.push(at(P, 0));
      add(full, s, c2 ? "The start: no part of any line yet. So every mark is still at the beginning of its line, and the dot is, too. That's why the bee starts at the flower."
        : "The start: no part of any line yet. So mark 1 is still at the flower, and mark 2 at the cross. The dot is at the beginning of the line between them, so the bee starts at the flower.",
        `${co("t")} is 0, so every ${co("lerp")} stays at its first point. What's left in the end is P0: the curve always begins at the first control point.`);
      for (let j = 1; j <= n; j++) {
        const X = rounds(P, j / n), dot = X[L][0], d = near(dot), was = near(out[j - 1]), of = part(j, n), half = 2 * j === n, last = j === n, meet = dist(...X[L - 1]) < 1e-9; s.j = j; s.mid = false;
        const how = d < was - .05 ? 1 : d > was + .05 ? 2 : 0, then = one(d) ? [`still ${away(d)}`, `${away(d)}, closer than before`, `${away(d)}, further than before`][how] : away(d);
        if (last) {
          s.r = L;
          add(full, s, c2 ? `The whole of every line: marks 1 and 4 are on the crosses. But the dot is at the end of the last line, and that's at the tree${ends ? ", right where the bee began" : ""}. ${got ? "On its way, the bee flew over a cross." : "The bee never gets to a cross."}`
            : got ? "The whole of both lines: mark 1 only gets to the cross now, but the bee has been there already. The dot is at the end of the new line, and that's at the tree."
              : `The whole of both lines: mark 1 is on the cross. But the dot is at the end of the new line, and that's at the tree${ends ? ", right where the bee began" : ""}. The bee never gets to the cross.`,
            `${co("t")} is 1, so every ${co("lerp")} goes all the way to its second point. What's left in the end is ${Pn(L)}: the curve always ends at the last control point.`,
            { q: { e: `Now the whole of every line. ${c2 ? "Marks 1 and 4 get to the crosses" : "Mark 1 gets to the cross"}. Where does the last dot go?`, c: "t is 1. Which point does bezier return?" },
              opts: [{ e: c2 ? "On cross 2" : "On the cross", c: `${Pn(L - 1)}, the last but one: ${xy(P[L - 1])}` }, { e: c2 ? "In the middle of the last line" : "In the middle of the new line", c: dist(P[L], [0, 1].map(k => P.reduce((a, p) => a + p[k], 0) / (L + 1))) < .01 ? "None: t has to stay below 1" : "The average of all points" }, { e: "At the tree", c: `${Pn(L)}, the last one: ${xy(P[L])}` }], a: 2,
              why: { e: c2 ? "Every mark is at the end of its line now, and the dot is at the end of the last line. That's where all of them were heading: the tree." : "The dot has moved along the new line, from mark 1 to mark 2. Now it's at the end, with mark 2. And mark 2 is at the end of its own line: at the tree.", c: "With t = 1, only the second point of each pair is left. After the last round that's the last control point." } });
        } else if (j === 1 || half && !c2) {
          s.r = 1; s.mid = half && !c2;
          // twins: marks of the first round on the spot of the mark before them. There's no line between those
          const twins = X[1].slice(1).filter((p, i) => dist(p, X[1][i]) < 1e-9).length, measure = `Now ${of}: measure ${of} of ${c2 ? "all three" : "both"} lines, ${twins ? "and put a mark on each." : "put a mark on each and join the marks with the ruler."}`;
          add([13, 14, ...LN], s, c2 ? `${measure} ${twins ? `Here, ${twins === 2 ? "all three land on the same spot, so there's no line to draw." : "two of them land on the same spot, so joining the marks gives you only one new line."}` : "That gives you two new lines."}`
            : half ? `${j === 1 ? measure : "Now half: both marks are in the middle of their lines."} ${ends ? "They lie on the same spot, because the second line leads back along the first one. So you only see mark 2." : straight ? "Everything lies on one straight line, and the new line does, too." : `${j === 1 ? "Each mark" : "So each of them"} is half as far from the straight line between flower and tree as the cross is.`}`
              : `${measure} ${meet ? "Here, both marks land on the same spot, so you only see mark 2. There's no line to draw, and the next dot goes right there." : "That gives you a new line, and the next dot goes somewhere on it."}`,
            `${co("t")} is ${T(j)}. First round: ${half ? c2 ? "the middle between all neighbours. Four points have become three." : `the middle of P0 and P1, and the middle of P1 and P2. Three points have become two${meet ? ", here at the same place" : ""}.` : `${T(j)} of the way from P0 to P1, ${c2 ? "from P1 to P2 and from P2 to P3. Four points have become three." : `and the same part from P1 to P2. Three points have become two${meet ? ", here at the same place" : ""}.`}`}`);
          if (c2) { s.r = 2; add(LN, s, `The same rule again: ${twins || meet ? `go ${of} of the way from each mark to the next one` : `mark ${of} of both new lines, too`}${meet ? ". Both new marks land on the same spot, so there's no line to draw, and the next dot goes right there." : `, and join ${twins ? "the two new" : "these two"} marks. That gives you one last line, and the next dot goes somewhere on it.`}`, `Second round, with the same ${co("t")}: ${half ? "the middle" : T(j) + " of the way"} between neighbours again. Three points have become two${meet ? ", here at the same place" : ""}.`); }
          s.r = L;
          const M = lerp(P[0], P[L], .5), Q = dist(...X[L - 1]) < .5 || half && (straight || c2) ? null : half ? { q: { e: "The dot goes in the middle between the two marks. How far is it from the straight line between flower and tree?", c: "t is 0.5. Which point does bezier return?" },
            opts: [{ e: "Half as far as the cross", c: `Halfway to P1: ${xy(dot)}` }, { e: "As far as the cross", c: `P1 itself: ${xy(P[1])}` }, { e: "Not at all: it's on that line", c: `The middle of P0 and P2: ${xy(M)}` }], a: 0,
            why: { e: "Both marks are half as far from it as the cross. The new line goes straight from one to the other, so its middle is, too.", c: "The two middles are both half as far from the line P0 to P2 as P1 is. So the point between them is, too." } }
            : { q: { e: `The rule stays the same. Where on ${c2 ? "this last" : "the new"} line does the next dot go?`, c: `t is ${T(j)}, and two points are left: ${xy(X[L - 1][0])} and ${xy(X[L - 1][1])}. Which point does the last round return?` },
              opts: [{ e: `At its beginning, at mark ${c2 ? 4 : 1}`, c: `The first of them: ${xy(X[L - 1][0])}` }, { e: `${up(of)} of the way along it`, c: `${T(j)} of the way: ${xy(dot)}` }, { e: "Exactly in the middle of it", c: `The middle: ${xy(lerp(...X[L - 1], .5))}` }], a: 1,
              why: { e: `The same part of every line: that's the whole rule. So on this line you mark ${of}, too.`, c: "Every round uses the same t. That's the whole trick: the same lerp again and again, with fewer points each time." } };
          add([...LN, 6, 9], s, half && !c2 ? `${ends ? "The dot goes there, too." : "The middle of the new line."} That's halfway between the cross and ${ends ? "the flower" : "the middle of the straight line from flower to tree"}. ${one(d) ? "So the cross pulls the bee, but only half of the way." : "Here, that's the cross itself."}`
            : `${meet ? `The next dot goes where ${c2 ? "the last two" : "both"} marks are.` : `${up(of)} of ${c2 ? "the last" : "the new"} line, too: there's the next dot.`} ${straight ? "Here everything lies on one straight line, so no dot can leave it." : `You only draw straight lines. But each time ${meet ? "they lie" : "this line lies"} somewhere else, so the dots go a way of their own.`}`,
            half && !c2 ? `Second round: the middle again. That makes (P0 + 2·P1 + P2) / 4, and that's halfway between P1 and the middle of P0 and P2. ${one(d) ? "So P1 pulls, but only half of the way." : "Here, that's P1 itself."}`
              : `${c2 ? "Third" : "Second"} round, with the same ${co("t")}: ${half ? "the middle" : T(j) + " of the way from the first to the second"}. Only one point is left. It lies on the curve, although ${co("lerp")} only ever goes straight on.`, Q);
        } else {
          s.r = L; const late = 2 * j > n, key = half ? "half" : late ? "late" : "early", first = !told[key], Of = `${up(of)} of every line`, w = which(dot), swap = w && nearer && w !== nearer; if (!meet) told[key] = true;
          add(full, s, swap ? `${Of}. Now cross ${w} is nearer to the bee than cross ${3 - w}: ${away(d)}.${w === 2 ? " Cross 1 has its strongest pull early on, and cross 2 later." : ""}`
            : meet ? `${Of}. This time, ${c2 ? "the last two marks" : "both marks"} land on the same spot, so the dot goes right there. ${up(the)} is ${then}.`
            : first && late && how === 2 && !c2 ? `${Of}. Mark 1 comes closer to the cross. But by now the dot is nearer to mark 2 than to mark 1, so for the bee the cross is ${then}.`
              : first && !late && how === 1 && !c2 ? `${Of}. The dot is still nearer to mark 1 than to mark 2, and mark 1 moves towards the cross. So for the bee the cross is ${then}.`
                : first && c2 && !half ? `${Of}, three times in a row: of your first lines, of the new ones and of the last one. For the bee, the nearer cross is ${then}.`
                  : `${Of}. ${c2 ? "All the new lines have" : "The new line has"} moved on, and the dot ${c2 ? "with them" : "has moved along it"}. ${up(the)} is ${then}.`,
            `${co("t")} is ${T(j)}: ${c2 ? "three" : "two"} rounds, and ${xy(dot)} is left. ${half ? "Here, the two control points in the middle count three times as much as the two ends." : !first ? "That's one more point for the line." : late ? `Every ${co("lerp")} is closer to its second point now, so ${Pn(L)} counts more than P0.` : `Every ${co("lerp")} is still closer to its first point, so P0 counts more than ${Pn(L)}.`}`);
        }
        out.push(dot); nearer = which(dot) || nearer;
      }
      s.end = true; s.mid = false;
      const ball = berries(P), loop = !straight && crosses(P), next = ball ? "" : " Now press the paper: can the bee fly over the berries?", nextC = ball ? " It goes through the berries!" : " Now press the picture: can you make it go through the berries?", too = ball ? " And it flies over the berries!" : next, a = c2 ? "a cross" : "the cross";
      add([15], s, straight ? got ? `Here everything lies on one straight line. So nothing leads the bee to the side: it stays on this line, and flies right over ${a}!${too}`
        : ends && !c2 ? `The bee is back where it began. The cross pulled it half of the way, and then it came back on the same straight line.${too}`
          : `Here everything lies on one straight line, so the bee stays on it. ${c2 ? "The crosses can only pull it along this line, not to the side." : "The cross pulled it past one end, but it turned round before it got there."}${too}`
        : got ? `You only drew straight lines, and still the bee flies a bend. This time it leads right over ${a}: that needs a very special place for it.${too}`
          : loop ? `You only drew straight lines, and still the bee flies a loop! The two crosses pull it from both sides.${too}`
            : `You only drew straight lines, and still the bee flies ${ends ? "around and comes home again" : "a bend"}${ball ? ", right over the berries" : ""}! ${c2 ? "Each cross pulls it to its side, but it gets to none of them." : "The cross pulls it to its side, but it never gets there."}${next}`,
        `${n + 1} points, joined by ${n} straight pieces: programs often draw curves like this. (The dots show the exact one.) ${straight ? "All control points lie on one line here, so the curve does, too." : `It starts at P0 and ends at ${Pn(L)}. ${got ? "Here it happens to meet a point in the middle, too." : loop ? "P1 and P2 only pull, but here they pull so far that it crosses itself." : c2 ? "P1 and P2 only pull." : "P1 only pulls."}`}${nextC}`);
      return out;
    },
    draw(s, { inp, code }) {
      const P = points(inp), n = inp.pieces, L = P.length - 1, c2 = L === 3, X = p => 3 + p[0] * S, Y = p => (HI - p[1]) * S, q = p => [X(p), Y(p)], j = s.j, all = s.r === L, sh = [], took = [];
      const bands = i => rounds(P, i / n)[L - 1], now = j < 0 ? null : rounds(P, j / n), ends = same(P[0], P[L]), done = j < 0 ? -1 : all ? j : j - 1;
      // squared paper: one line that runs to and fro draws all upright lines, a second one all level lines
      const fro = (m, place) => Array.from({ length: 2 * m }, (_, i) => place(i >> 1, (i + (i >> 1)) % 2)), thin = "var(--inbd);stroke-width:.7;stroke-opacity:.45";
      sh.push({ s: "poly", k: "paper", pts: [[0, 0], [W, 0], [W, H], [0, H]], fill: "var(--card);fill-opacity:.7", line: "transparent" }, { s: "poly", k: "upright", open: true, pts: fro(22, (k, e) => [3 + k * S, e ? H : 0]), line: thin }, { s: "poly", k: "level", open: true, pts: fro(14, (k, e) => [e ? W : 0, k * S]), line: thin });
      // the new lines of the parts before, your first straight lines, the new lines of now
      for (let i = 0; i <= (s.end ? n : j - 1); i++) { const [a, b] = bands(i); sh.push({ s: "line", k: "o" + i, a: q(a), b: q(b), line: `var(--acline);stroke-width:${s.end ? 1.8 : 1.4}` }); }
      P.slice(1).forEach((b, i) => sh.push({ s: "line", k: "w" + i, a: q(P[i]), b: q(b), line: "var(--mute);stroke-width:1.5;stroke-opacity:.75" }));
      if (s.mid) { const M = lerp(P[0], P[L], .5); sh.push({ s: "line", k: "base", a: q(P[0]), b: q(P[L]), cls: "wait" }); if (all) sh.push({ s: "line", k: "pull", a: q(P[1]), b: q(M), cls: "ok" }); for (let i = 0; i <= 40; i++) if (all) took.push(around(...q(lerp(P[1], M, i / 40)), 3)); }
      if (now) for (let l = 1; l < L && l <= s.r; l++) now[l].slice(1).forEach((b, i) => sh.push({ s: "line", k: `b${l}${i}`, a: q(now[l][i]), b: q(b), cls: l === L - 1 ? "on" : "" }));
      // the exact way so far, and a dot for each part
      if (done > 0) sh.push({ s: "poly", k: "way", open: true, pts: way(P, done / n, 60).map(q), line: `var(--ac);stroke-width:${code ? 2.5 : 3};stroke-dasharray:.1 ${code ? 6 : 7};stroke-linecap:round` });
      if (code && done > 0) sh.push({ s: "poly", k: "line", open: true, pts: Array.from({ length: done + 1 }, (_, i) => q(at(P, i / n))), cls: "on" });
      for (let i = 0; i <= done; i++) if (!code || i !== j || s.end) sh.push({ s: "dot", k: "m" + i, x: X(at(P, i / n)), y: Y(at(P, i / n)), r: code ? 3.5 : 4.5, cls: "on" });
      // flower, crosses, tree and berries
      const label = i => code ? (ends && i === 0 ? `P0 = P${L} ` : "P" + i + " ") + xy(P[i]) : i === 0 ? "flower" : i === L ? "tree" : c2 ? "cross " + i : "cross", C = [P.reduce((a, p) => a + p[0], 0) / (L + 1), P.reduce((a, p) => a + p[1], 0) / (L + 1)], shift = P[1][0] >= P[0][0] ? -29 : 29;
      const places = P.map((p, i) => ({ k: "p" + i, x: X(p) + (ends && !code && i === L ? shift : 0), y: Y(p), r: code ? 8 : i % L ? 11 : 16, v: label(i), i })).filter(p => !(ends && code && p.i === L)), ball = { k: "berries", x: X(GOAL), y: Y(GOAL), r: 10, v: "berries" };
      for (const { k, x, y, r, i } of places) {
        if (code) sh.push({ s: "dot", k, x, y, r, cls: "seen" }); else if (i % L) sh.push({ s: "line", k: k + "a", a: [x - 11, y - 11], b: [x + 11, y + 11], line: "var(--ink);stroke-width:2.6" }, { s: "line", k: k + "b", a: [x - 11, y + 11], b: [x + 11, y - 11], line: "var(--ink);stroke-width:2.6" }); else sh.push({ s: "pic", k, pic: i ? "tree" : "flower", x, y, r: 33 });
        took.push(around(x, y, r));
      }
      sh.push({ s: "pic", k: "berries", pic: "berries", x: ball.x, y: ball.y, r: 20 }); took.push(around(ball.x, ball.y, 10));
      const calm = way(P, 1, 80).map(p => around(...q(p), 3)); for (let i = 0; i <= n; i++) for (let k = 0; k <= 24; k++) calm.push(around(...q(lerp(...bands(i), k / 24)), 1)); P.slice(1).forEach((b, i) => { for (let k = 0; k <= 24; k++) calm.push(around(...q(lerp(P[i], b, k / 24)), 1)); });
      if (code) for (let i = 0; i < n; i++) for (let k = 0; k <= 24; k++) calm.push(around(...q(lerp(at(P, i / n), at(P, (i + 1) / n), k / 24)), 2));
      const roads = Array.from({ length: 41 }, (_, i) => rounds(P, i / 40).slice(1, L).flat()).flat().map(p => around(...q(p), code ? 5 : 9)), before = took.length, words = put([...places.map(p => ({ ...p, to: code || p.i % L ? [p.i === 0 ? -.2 : .2, p.y > 60 && P[p.i][1] <= C[1] ? 1 : p.y < 30 ? 1 : -1] : [0, 1] })), { ...ball, to: [1, .3] }], took, calm, roads), names = took.slice(before), more = [];
      // the marks: numbers for you, places for the program (of marks on the same spot, you see the last one)
      const spots = now ? now.slice(1, Math.min(s.r, L - 1) + 1).flat().map(q) : []; let no = 0; if (now) for (let l = 1; l <= s.r; l++) now[l].forEach((p, i) => {
        const x = X(p), y = Y(p), dot = l === L; no++;
        if (!code) { if (!dot && !spots.slice(no).some(p => dist(p, [x, y]) < 11.5)) sh.push({ s: "circle", k: `c${l}${i}`, x, y, r: 8, cls: l === s.r || l === L - 1 ? "on" : "" }, { s: "text", k: `n${l}${i}`, x, y, v: no }); }
        else { sh.push({ s: "dot", k: `c${l}${i}`, x, y, r: dot ? 6.5 : 5, cls: dot ? "on" : "" }); if (l === s.r && !P.some(c => same(c, p))) more.push({ k: `c${l}${i}`, x, y, r: dot ? 6.5 : 5, v: xy(p), to: dot ? [now[L - 1][1][1] - now[L - 1][0][1] || .1, now[L - 1][1][0] - now[L - 1][0][0]] : [i ? 1 : -1, 0] }); }
        took.push(around(x, y, dot ? 6.5 : code ? 5 : 8));
      });
      const spot = at(P, Math.max(0, done) / n);
      if (!code) {   // the bee hovers next to its dot, where it hides no mark and, if possible, no name
        const marks = [...spots.map(p => around(...p, 8)), ...P.slice(1, -1).map(p => around(...q(p), 11)), around(ball.x, ball.y, 10)], free = bad => [[0, -17], [-15, -12], [15, -12], [-20, 0], [20, 0], [-15, 12], [15, 12], [0, 17]].find(([a, b]) => Y(spot) + b > 14 && !bad.some(m => hit(m, around(X(spot) + a, Y(spot) + b, 10))));
        const [dx, dy] = free([...marks, ...names]) || free(marks) || [0, Y(spot) < 34 ? 17 : -17];
        const b = { k: "bee", x: X(spot) + dx, y: Y(spot) + dy, r: 12, v: "bee", to: [dx || 1, dy || -1] }; sh.push({ s: "pic", k: "bee", pic: "bee", x: b.x, y: b.y, r: 25 }); took.push(around(b.x, b.y, 12)); more.push(b);
      }
      const soft = done > 0 ? way(P, done / n, 40).map(p => around(...q(p), 2)) : []; if (now && s.r >= L - 1) for (let i = 0; i <= 30; i++) soft.push(around(...q(lerp(...now[L - 1], i / 30)), 1));
      words.push(...put(more.reverse(), took, soft)); sh.push(...words.filter(Boolean));
      const d = Math.min(...P.slice(1, -1).map(p => dist(p, spot))), pts = (now ? now[s.r] : P).map(xy);
      return [
        { t: "scene", k: "paper", mw: 480, x: [0, W], y: [0, H], h: H + 14, down: true, tap: true, can: code ? "Press to move the point in the middle" : "Press the paper to move the cross", cap: code ? "The control points and the curve" : "Your squared paper. Fine dots: the bee's way", shapes: sh,
          alt: `${code ? "Control points" : c2 ? "Flower, two crosses and tree" : "Flower, cross and tree"}: ${P.map(xy).join(", ")}.${code ? all ? ` Point of the curve: ${xy(spot)}.` : "" : ` Bee: ${xy(spot)}.`} ${code ? "x to the right, y up" : "Squares to the right, squares up"}` },
        code ? { t: "vars", k: "now", items: [["t", j < 0 ? "not yet" : tt(j, n)], ...(pts.join(" ").length > 27 ? [["points", pts.slice(0, pts.length >> 1).join(" ")], ["and", pts.slice(pts.length >> 1).join(" ")]] : [["points", pts.join(" "), all ? "ok" : ""]])] }
          : { t: "vars", k: "now", items: [["Part of every line", j < 0 ? "none yet" : part(j, n)], [c2 ? "Bee to the nearer cross" : "Bee to the cross", sq(d), d <= .3 ? "ok" : ""]] },
        code ? { t: "lines", k: "out", more: true, cap: "line, rounded to two places", items: Array.from({ length: done + 1 }, (_, i) => ({ k: i, v: `t = ${tt(i, n)}: ${xy(at(P, i / n))}` })), empty: "empty" }
          : { t: "bars", k: "pull", more: true, max: 100, cap: "How hard each place pulls at this dot, in %", items: share(L, Math.max(0, j) / n).map((v, i) => ({ k: i, n: label(i), v: one(100 * v), cls: i % L ? "on" : "" })) },
      ];
    },
    tap(k, s, inp, [x, y]) {
      const to = (v, a, b) => Math.min(b, Math.max(a, Math.round(v))), p = [to((x - 3) / S, 2, 20), to(HI - y / S, 2, 12)];
      inp[two(inp) && dist(p, inp.cross2) < dist(p, inp.cross) ? "cross2" : "cross"] = p; return { inp };
    },
    goals: [
      { n: { e: "Move the cross so that the bee flies over the berries", c: "Move the control point so that the curve goes through the berries" }, ok: x => x.end && berries(points(x.inp)), by: { inp: { crosses: "1", cross: [20, 12], cross2: [16, 4], flower: [2, 2], tree: [18, 2], pieces: 4 } } },
      { n: { e: "Find a place for a cross where the bee really flies over it", c: "Find a place for a control point in the middle where the curve goes right through it" }, ok: x => x.end && meets(points(x.inp)), by: { inp: { crosses: "1", cross: [8, 2], cross2: [16, 4], flower: [2, 2], tree: [18, 2], pieces: 4 } } },
      { n: { e: "Take two crosses, and place them so that the bee flies a loop and crosses its own way", c: "Take four points, and place them so that the curve crosses itself" }, ok: x => x.end && two(x.inp) && crosses(points(x.inp)), by: { inp: { crosses: "2", cross: [18, 12], cross2: [2, 12], flower: [6, 2], tree: [14, 2], pieces: 8 } } },
    ],
    think: ["Ask first: <b>which points must the curve reach?</b> Only the first and the last. The others pull at it.", "You can see the shape without a computer: the curve leaves the first point in the direction of the second, and it arrives from the direction of the last but one.", "Is a curve hard to picture? Work out its middle. For that you only need middles: of each line, and then of the lines between them.", "The bend is too flat? Then pull the control point further out than the place you want to reach."],
    life: ["The letters you're reading are stored like this in nearly every font: a few points for each outline. That's why they stay sharp at any size.", "In a drawing program, you pull at small handles beside the line. The handles are the points that the line doesn't reach.", "When a menu slides in, starts gently and stops gently, its movement often follows such a curve, with four points."],
    map: [["Flower, cross and tree", "The control points: <code>points</code>"], ["The part that you mark, the same on every line", "<code>t</code>, from 0 to 1. It's a part of each line, not of the curve's length"], ["Putting a mark on a line", "<code>lerp(a, b, t)</code>"], ["The marks on your first lines", "The points after the first round"], ["The dot, the last mark that's left", "What <code>bezier</code> returns: one point of the curve"], ["The line on which the dot lies", "The tangent: it shows the direction of the curve"], ["In how many equal parts you cut the lines", "<code>pieces</code>: how many straight pieces are drawn"]],
    limit: "On paper, every mark is a little off, and small mistakes add up. A program calculates the places instead. It joins its points with short straight pieces, and with enough of them nobody sees a corner. The fine dots here show the exact curve. The berries are only there for you: the program knows nothing about them.",
    py: inp => `curve([${points(inp).map(p => `(${p.join(", ")})`).join(", ")}], ${inp.pieces})`,
  });
})();
// ==== gfx.cuda ====
// Coalesced memory access: four people walk in one dragon and share one notebook. A page for each person looks tidy, but all four read at the same moment, so every dance step needs another four pages. A page for each dance step serves all of them at once.
(() => {
  const W = 346, WHO = ["head", "neck", "back", "tail"], NUM = ["no", "one", "two", "three", "four"], cap = t => t[0].toUpperCase() + t.slice(1), co = t => `<code>${t}</code>`;
  const num = n => NUM[n] || String(n), pages = n => `${num(n)} page${n === 1 ? "" : "s"}`, times = n => `${n} fetch${n === 1 ? "" : "es"}`, and = (L, last = " and ") => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + last + L[L.length - 1];
  // a line of the notebook is a number: person * 4 + dance step. The order says which line stands at which place
  const book = k => Array.from({ length: 16 }, (_, i) => k === "person" ? i : (i % 4) * 4 + (i >> 2)), same = (a, b) => a.every((v, i) => v === b[i]), kind = o => same(o, book("person")) ? "person" : same(o, book("step")) ? "step" : "own";
  const swapped = (o, ...pairs) => { const q = o.slice(); for (const [a, b] of pairs) { const i = q.indexOf(a), j = q.indexOf(b); [q[i], q[j]] = [q[j], q[i]]; } return q; };
  const pageOf = (o, p, d) => o.indexOf(p * 4 + d) >> 2, team = n => WHO.slice(0, n).map((_, p) => p);
  // pages that have to be opened at each dance step: whoever finds their line on the open page reads first, then from front to back
  const trips = (o, n) => { let open = -1; return [0, 1, 2, 3].map(d => { const fresh = [...new Set(team(n).map(p => pageOf(o, p, d)))].filter(g => g !== open).sort((a, b) => a - b); if (fresh.length) open = fresh[fresh.length - 1]; return fresh.length; }); };
  const sum = L => L.reduce((a, b) => a + b, 0), total = inp => sum(trips(inp.order, inp.team));
  // how many swaps lead from the tidy notebook to this one
  const swaps = o => { const seen = new Set(); let rings = 0; for (let i = 0; i < 16; i++) if (!seen.has(i)) { rings++; for (let j = i; !seen.has(j); j = o[j]) seen.add(j); } return 16 - rings; };
  const mk = (n, order) => ({ team: n, book: kind(order), order, sel: -1, was: -1, last: [] });
  const line = (id, code) => code ? `t${id >> 2} s${id % 4}` : `${cap(WHO[id >> 2])} ${id % 4 + 1}`, TINT = ["#2f7fc1", "#e2a93b", "#3a9d5d", "#9a5fc0"];
  const TWO = [0, 4, 1, 5, 8, 12, 9, 13, 2, 6, 3, 7, 10, 14, 11, 15];

  PLAY({
    id: "gfx.cuda",
    name: inp => inp.team === 1 ? { e: "The head practises alone. Which notebook is best?", c: "One thread alone: which order in memory is best?" } : { e: `${cap(num(inp.team))} people in one dragon. ${total(inp) <= inp.team ? "How often does it stop?" : "Why does it keep stopping?"}`, c: "Which numbers does a warp read at the same moment?" },
    story: inp => inp.team === 1 ? { e: "Today only the head practises. The notebook is the same: it has the lines for head, neck, back and tail.", c: "One thread runs alone, like a loop on a CPU core. In each step, it reads one number from memory." }
      : inp.team === 4 ? { e: "Four people walk in one dragon: head, neck, back and tail. One notebook tells each of them what to do at every dance step.", c: "A warp of four threads runs together. In each step, every thread reads one number of its own from memory." }
        : { e: `Today only ${and(WHO.slice(0, inp.team))} walk in the dragon. The notebook is the same: it has the lines for all four.`, c: `Only ${num(inp.team)} threads of the warp have work. In each step, every one of them reads one number of its own from memory.` },
    task: inp => { const best = total(inp) <= inp.team, who = inp.team === 1 ? "the head opens" : "they open"; return best ? { e: `Watch with Next how often ${who} a page. Then swap two lines: does it get worse?`, c: "Watch with Next how many segments are fetched. Then swap two numbers: does it get worse?" } : { e: `Watch with Next how often ${who} a page. Then swap lines so that it happens less often.`, c: "Watch with Next how many segments are fetched. Then swap numbers so that it takes fewer." }; },
    press: { e: "Press two lines in the notebook, one after the other. They swap places, and the dance is counted again.", c: "Press two numbers in memory, one after the other. They swap places, and the fetches are counted again." },
    watch: { e: "Is the line that somebody needs on the open page, or does another one have to be opened?", c: "Is the number in the segment that is loaded, or does another one have to be fetched?" },
    got: { e: "What counts is who reads at the same moment. Lines that are needed together belong on the same page. A page for each person looks tidy, but it's only best for somebody who reads alone.", c: "A warp goes on when all its threads have their number. So count the segments that it touches in one step. What neighbouring threads read together belongs side by side: that's coalesced access." },
    quiz: { q: { e: "30 children brush their teeth together, then they all read. You carry one box at a time from the bus. How do you pack?", c: "1,000 particles have x, y and z. One thread per particle, and all read their x first. Which order in memory suits the GPU?" },
      opts: [{ e: "A box for each child, with brush and book", c: "x, y, z of one particle, then the next particle" }, { e: "One box with all brushes, one with all books", c: "First all x, then all y, then all z" }, { e: "It makes no difference", c: "It makes no difference" }], a: 1,
      why: { e: "At any moment, all of them need the same kind of thing. If all the brushes are in one box, you walk once. With a box for each child, you walk 30 times before the last one can brush.", c: "32 neighbouring threads read their x at the same moment. If all x lie side by side, every fetched segment is full of them. With x, y, z in turn, two thirds of each segment are no use in that step." } },
    start: mk(4, book("person")),
    keep: true,
    inputs: [
      { k: "team", n: { e: "People in the dragon", c: "threads" }, t: "range", min: 1, max: 4 },
      { k: "book", n: { e: "A page of the notebook is for", c: "spot(thread, step)" }, t: "pick", opts: [["person", { e: "one person", c: "thread * STEPS + step" }], ["step", { e: "one dance step", c: "step * THREADS + thread" }], ["own", { e: "whatever I choose", c: "my own table" }]] },
    ],
    fix(inp, key) { if (key === "book" && inp.book !== "own") inp.order = book(inp.book); inp.sel = -1; inp.was = -1; inp.last = []; return inp; },
    tries: [
      { n: { e: "A page for each dance step", c: "One segment per step" }, inp: mk(4, book("step")) },
      { n: { e: "The head practises alone", c: "One thread alone" }, inp: mk(1, book("person")) },
      { n: { e: "Alone, with a page for each dance step", c: "One thread, one segment per step" }, inp: mk(1, book("step")) },
    ],
    random(r) {
      const n = (a, b) => a + Math.floor(r() * (b - a + 1)); let o = book(r() < .6 ? "person" : "step");
      for (let k = n(2, 5); k > 0; k--) { const a = n(0, 15), b = n(0, 15); [o[a], o[b]] = [o[b], o[a]]; }
      return mk([4, 4, 4, 3, 2][n(0, 4)], o);
    },
    hint: { e: "Look at the numbers behind the names: which lines are needed at the same moment? Bring those onto one page.", c: "Look at the steps: which numbers are read at the same moment? Bring those into one segment." },
    code: inp => R`THREADS = STEPS = SEGMENT = 4

def spot(thread, step):             # thread reads data[spot]
    return ${{ person: "thread * STEPS + step", step: "step * THREADS + thread", own: "layout.index((thread, step))" }[inp.book]}

def fetches(threads):
    loaded, trips = None, []
    for step in range(STEPS):       # all threads read at once
        needed = {spot(t, step) // SEGMENT
                  for t in range(threads)}
        trips.append(0)
        for segment in sorted(needed - {loaded}):
            loaded = segment        # all 4 numbers come along
            trips[step] += 1
    return trips`,
    run(inp, add) {
      const o = inp.order, n = inp.team, T = team(n), s = { d: -1, open: -1, need: [], know: [], look: [], moved: 0, go: false, trips: [], end: false };
      const everyone = n === 1 ? "the head" : n === 2 ? "both" : n === 3 ? "all three" : "all four", they = n === 1 ? "The head" : "They", v = (L, a, b) => L.length === 1 ? a : b;
      const folk = L => L.length === n && n > 1 ? everyone : L.length === 1 ? "the " + WHO[L[0]] : and(L.map(p => WHO[p])), th = L => and(L.map(p => "t" + p)), pg = L => `page${L.length === 1 ? "" : "s"} ${and(L.map(g => g + 1))}`, sg = L => `segment${L.length === 1 ? "" : "s"} ${and(L)}`, data = (p, d) => co(`data[${o.indexOf(p * 4 + d)}]`), open = n === 1 ? "opens" : "open", dragon = n === 1 ? "the head moves on" : "the dragon moves on";
      add([7], s, `${{ person: "Here, everybody has a page of their own, with a line for each dance step.", step: "Here, each dance step has a page of its own, with a line for everybody.", own: "This notebook has an order of its own, with four lines on each page." }[inp.book]} Nobody can remember more than one line, so ${n === 1 ? "the head looks" : everyone + " look"} into the notebook before every dance step.`,
        `${{ person: `Each thread has its own part of ${co("data")}: four numbers side by side. That fills one <b>segment</b>.`, step: "The four numbers for one step lie side by side. They fill one <b>segment</b>.", own: `${co("layout")} says where each number lies: four in each <b>segment</b>.` }[inp.book]} Memory only ever comes in whole segments, and the last one stays loaded.${n > 1 ? " The warp goes on when all its threads have their number." : ""}`);
      let shape = "";
      for (let d = 0; d < 4; d++) {
        const was = s.open, need = T.map(p => pageOf(o, p, d)), fresh = [...new Set(need)].filter(g => g !== was).sort((a, b) => a - b), ready = T.filter(p => need[p] === was), rest = T.filter(p => need[p] !== was), on = g => T.filter(p => need[p] === g), k = fresh.length, list = (L, past) => and([...new Set(L.map(p => need[p]))].map(g => { const w = L.filter(p => need[p] === g); return `${folk(w)} ${past ? "needed" : v(w, "needs", "need")} ${pg([g])}`; }));
        Object.assign(s, { d, need, know: [], look: [], go: false }); s.trips.push(0);
        if (d === 0) {
          fresh.forEach((g, i) => {
            const R = on(g), left = T.filter(p => need[p] > g); s.open = g; s.look = R; s.know = s.know.concat(R); s.trips[0]++; if (!left.length) { s.moved++; s.go = true; }
            const whole = R.length === n, wrong = [whole ? { e: "Only the head", c: "Only t0" } : { e: cap(everyone), c: cap(everyone) }, { e: "Nobody yet", c: "None yet" }], right = whole ? { e: cap(everyone), c: cap(everyone) } : R.length > 1 ? { e: cap(folk(R)), c: th(R) } : { e: "Only " + folk(R), c: "Only " + th(R) };
            const Q = i || n === 1 ? null : { q: { e: `The first dance step. They open page ${g + 1}. Who finds their line on it?`, c: `step is 0, and segment ${g} is fetched. Which threads find their number in it?` }, opts: whole ? [right, ...wrong] : [...wrong, right], a: whole ? 0 : 2,
              why: whole ? { e: "A line for each of them stands on this page. So nobody has to wait for the others.", c: "A number for each of them lies in this segment. So one fetch serves the whole warp." } : { e: `${left.length === 1 ? `The line that ${folk(left)} needs for this dance step is` : "The lines that the others need for this dance step are"} on ${pg(fresh.slice(1))}. Nobody can see ${fresh.length === 2 ? "that one" : "those"} now.`, c: `${left.length === 1 ? `The number that ${th(left)} needs in this step lies` : "The numbers that the others need in this step lie"} in ${sg(fresh.slice(1))}.` } };
            add(i ? [12, 13, 14] : [8, 9, 4, 11, 12, 13, 14], s,
              n === 1 ? `Dance step 1. The head opens page ${g + 1}, because its line is there. Now it knows what to do and moves on.`
                : whole ? `Dance step 1. They open page ${g + 1}, and ${everyone} find their line on it. So everybody knows what to do, and the dragon moves at once.`
                  : !i ? `Dance step 1. They open page ${g + 1}, and ${folk(R)} ${v(R, "finds its line", "find their lines")}. Only one page can be open, so ${left.length === 1 ? folk(left) + " has" : "the others have"} to wait. The dragon moves when everybody knows what to do.`
                    : left.length ? `They open page ${g + 1}, and now ${folk(R)} ${v(R, "knows its line", "know their lines")}, too. ${cap(folk(left))} still ${v(left, "waits", "wait")}, so the dragon stands still.`
                      : `Page ${g + 1}, for ${folk(R)}. Now everybody knows what to do, and the dragon moves on. ${cap(pages(k))} for one dance step!`,
              !i ? `${co("step")} is 0. ${n === 1 ? `t0 needs ${data(0, 0)}, so segment ${g} is fetched.` : whole ? `All threads need a number from segment ${g}. One fetch, and the warp can go on.` : `${data(R[0], 0)} for t${R[0]} lies in segment ${g}, so that one is fetched. ${R.length > 1 ? `${th(R)} find their numbers in it.` : "The other three numbers in it are no use in this step."} ${left.length === 1 ? "The other thread waits" : "The other threads wait"}.`}`
                : `Segment ${g} has ${R.length > 1 ? `the numbers for ${th(R)}` : `${data(R[0], 0)} for t${R[0]}`}. ${left.length ? `${th(left)} still ${v(left, "waits", "wait")}, and the whole warp with ${v(left, "it", "them")}.` : `Now all threads have their number, and the warp goes on: ${times(k)} for one step.`}`, Q);
          });
        } else {
          s.look = T; s.know = T; s.trips[d] = k; if (k) s.open = fresh[k - 1]; s.moved++; s.go = true;
          const again = d > 1 && shape === k + "/" + ready.length, W3 = { 0: [1, 4], 1: [0, 4], 2: [0, 3], 3: [0, 4], 4: [0, 3] }[k], few = n === 1 ? { 0: [1, 2], 1: [0, 2] }[k] : n === 2 && k < 2 ? k ? [0, 2] : [1, 2] : W3.map(x => Math.min(x, n)).filter((x, i, L) => x !== k && L.indexOf(x) === i), nums = [...few, k].sort((a, b) => a - b);
          const stays = d === 1 && k > 1 ? ` Page ${s.open + 1} came last, so it stays open.` : "";
          const Q = d === 1 && nums.length > 2 ? { q: { e: `Dance step 2. Page ${was + 1} is still open. How many pages have to be opened now?`, c: `step is 1, and segment ${was} is still loaded. How many fetches are needed now?` }, opts: nums.map(x => x ? { e: cap(num(x)), c: String(x) } : { e: "None", c: "0" }), a: nums.indexOf(k),
            why: { e: !k ? `${n === 1 ? "The head's next line is" : "All the lines they need now are"} on the same page, so nobody has to turn it.` : k === 1 && !ready.length ? `${n === 1 ? "The head's next line is" : `The lines for ${everyone} are`} on page ${fresh[0] + 1}, so one page is enough.` : `Nobody could remember a second line, so everybody has to look again: ${list(T)}.${ready.length ? ` Only page ${was + 1} is open already.` : ""}`,
              c: !k ? `The next ${n === 1 ? "number lies" : "numbers lie"} in the same segment, so nothing has to be fetched.` : k === 1 && !ready.length ? `${n === 1 ? "The next number lies" : "All the numbers for this step lie"} in segment ${fresh[0]}, so one fetch is enough.` : `This step needs ${sg([...new Set(need)].sort((a, b) => a - b))}. ${ready.length ? `Only segment ${was} is loaded.` : "None of them is loaded."}` } } : null;
          add([8, 9, 4, 11, 12, ...(k ? [13, 14] : [])], s,
            !k ? again ? `Dance step ${d + 1}. ${n === 1 ? "This line is" : "These lines are"} on the same page, too. ${sum(s.trips) === 1 && d === 3 ? "One page was enough for the whole dance." : "Again, nobody has to open anything."}` : `Dance step ${d + 1}. ${n === 1 ? "The page with the head's next line is" : "The page with their next lines is"} still open. Nobody has to open anything, so ${dragon} at once.`
              : k === 1 && !ready.length ? again ? d === 2 ? `Dance step 3: ${pg(fresh)}, ${n === 1 ? "and that's another one for a single line." : `and ${everyone} read at the same moment. One page is enough again.`}` : `Dance step 4: ${pg(fresh)}. ${n === 1 ? "Once more, only one of its four lines is for the head." : "On each page that they open, everybody finds a line."}` : `Dance step ${d + 1}. ${they} ${open} page ${fresh[0] + 1}, and ${n === 1 ? "the line is there. The other lines on that page are for the others." : `${everyone} find their line on it. One page is enough.`}`
                : again && ready.length ? `Dance step ${d + 1}, ${d === 2 ? "and the same again" : "and once more"}: ${v(ready, "only ", "")}${folk(ready)} found ${v(ready, "its", "their")} page open. For ${rest.length === 1 ? folk(rest) : "the others"}, they had to open ${pg(fresh)}, and the dragon stood still.`
                  : ready.length ? `Dance step ${d + 1}. ${cap(folk(ready))} could read at once: ${v(ready, "its", "their")} page was still open. But ${list(rest, true)}. So they had to open ${k === 1 ? "one more page" : num(k) + " more pages"} before the dragon could move.${stays}`
                    : `Dance step ${d + 1}. ${cap(list(T, true))}. So they had to open ${pages(k)} before the dragon could move.${stays}`,
            `${co("step")} is ${d}. ${!k ? `${n === 1 ? `${data(0, d)} lies` : "All the numbers lie"} in segment ${was}, and that's still loaded. No fetch at all.` : k === 1 && !ready.length ? `${n === 1 ? `${data(0, d)} lies in segment ${fresh[0]}. One fetch for a single number.` : `All the numbers lie in segment ${fresh[0]}. One fetch serves ${n === 4 ? "the whole warp" : everyone}.`}` : `The numbers lie in ${sg([...new Set(need)].sort((a, b) => a - b))}. ${ready.length ? `Only segment ${was} was still loaded` : "None of them was loaded"}, so the warp had to wait for ${times(k)}.${d === 1 && k > 1 ? ` Segment ${s.open} came last, so it stays loaded.` : ""}`}`, Q);
        }
        shape = k + "/" + ready.length;
      }
      Object.assign(s, { need: [], know: [], look: [], go: false, end: true });
      const all = sum(s.trips), best = all === n, wide = [0, 1, 2, 3].map(d => new Set(T.map(p => pageOf(o, p, d))).size), worst = wide.indexOf(Math.max(...wide)), here = inp.last.length && o.indexOf(inp.last[0]) >> 2 === o.indexOf(inp.last[1]) >> 2;
      // after a swap: compare every dance step with the time before. It needs fewer (or more) new pages because its lines are on fewer pages, or because it can use the open one
      const old = inp.last.length ? swapped(o, inp.last) : o, before = [0, 1, 2, 3].map(d => new Set(T.map(p => pageOf(old, p, d))).size), then = trips(old, n), down = [0, 1, 2, 3].filter(d => s.trips[d] < then[d]), up = [0, 1, 2, 3].filter(d => s.trips[d] > then[d]), twin = inp.last.length && inp.last[0] % 4 === inp.last[1] % 4 && inp.last.every(id => id >> 2 < n);
      const which = (L, c) => `${c ? "step" : "dance step"}${L.length === 1 ? "" : "s"} ${and(L.map(d => c ? d : d + 1))}`, differ = (L, w, c) => `${which(L, c)} ${v(L, "needs", "need")} ${w} new ${c ? "segments" : "pages"} now`;
      const why = (L, c) => { const A = L.filter(d => wide[d] !== before[d]), B = L.filter(d => wide[d] === before[d]), w = L === down ? "fewer" : "more"; return [A.length ? c ? `the numbers for ${which(A, c)} lie in ${w} segments now` : `the lines for ${which(A, c)} are on ${w} pages now` : "", !B.length ? "" : L === down ? `${which(B, c)} can use the ${c ? "segment that is still loaded" : "page that is still open"}` : `${which(B, c)} can't use the ${c ? "loaded segment" : "open page"} any more`].filter(Boolean).join(", and "); };
      const lead = inp.was < 0 ? [`${cap(pages(all))} for four dance steps.`, `${times(all)} for ${4 * n} numbers.`] : [false, true].map(c => { const N = c ? times(all) : cap(pages(all)), M = `${N} instead of ${c ? inp.was : num(inp.was)}`;
        return all < inp.was ? up.length ? `${M}: ${differ(down, "fewer", c)}, but ${which(up, c)} ${v(up, "needs", "need")} more.` : `${M}, because ${why(down, c)}.` : all > inp.was ? `${M}: worse, because ${down.length ? differ(up, "more", c) : why(up, c)}.` : `Still ${c ? N : pages(all)}: this swap ${here || twin ? "changed nothing" : "didn't help"}.`; });
      const yet = inp.was < 0 ? "" : before[worst] === wide[worst] ? "still " : "now ";
      const Q = inp.was < 0 && n > 1 && inp.book === "person" ? { q: { e: "They may write the notebook again. Which of these needs the fewest pages?", c: "The numbers may lie in another order. Which of these needs the fewest fetches?" }, opts: [{ e: "A page for each dance step", c: "One segment per step" }, { e: "A page for each person, as it is", c: "One segment per thread, as it is" }, { e: "It makes no difference", c: "It makes no difference" }], a: 0, why: { e: `Then ${everyone} look at the same page at the same moment. That makes one page for each dance step.`, c: "Then all threads find their number in the same segment. That makes one fetch per step." } }
        : inp.was < 0 && n > 1 && inp.book === "step" ? { q: { e: "Tomorrow the head practises alone with this notebook. How many pages will it open?", c: "Tomorrow t0 runs alone on this data. How many fetches will it need?" }, opts: [{ e: "One", c: "1" }, { e: "Two", c: "2" }, { e: "Four", c: "4" }], a: 2, why: { e: "Its four lines are on four different pages now. For somebody who reads alone, a page of their own is better.", c: "Its four numbers lie in four segments now. For a single reader, one segment per thread is better." } } : null;
      add([15], s, `${lead[0]} ${inp.book === "person" ? n === 1 ? "Whoever reads alone needs only their own lines, and here they're all on one page. For one person, this order is the best." : `The notebook looks tidy, but that only helps somebody who reads alone. Here, ${everyone} read at the same moment. Now press two lines to swap them: how low can you get?`
        : inp.book === "step" ? n === 1 ? "The head's four lines are on four pages, and what else stands there is for the others. What is best for four is the worst for one alone." : `Whoever reads at the same moment looks at the same page. ${n < 4 ? "But on each page there are lines for people who aren't here today. Could two dance steps share a page?" : "So the dragon never waits for more than one page."}`
          : best ? `Fewer isn't possible: ${n === 1 ? "the head needs four lines" : `${everyone} together need ${4 * n} lines`}, and there are only four on a page.` : here ? "Both lines are on the same page, and it doesn't matter where on the page they stand." : twin ? `Both lines are for dance step ${inp.last[0] % 4 + 1}, so it needs the same pages as before.` : wide[worst] > 1 ? `Look at the lines for dance step ${worst + 1}: they are ${yet}on ${num(wide[worst])} pages.` : "At every dance step, one page is enough. But could two dance steps share a page?"}`,
        `${lead[1]} ${inp.book === "person" ? n === 1 ? "A single thread reads its own numbers one after the other, and they all lie in one segment. That's why this order suits a CPU core." : `Each thread's own numbers lie side by side, but it reads them one after the other. What the warp reads together is spread over ${num(n)} segments. Now press two numbers to swap them: how low can you get?`
          : inp.book === "step" ? n === 1 ? "The other three numbers of each segment are no use to a thread that runs alone. What is best for a warp is the worst for a single core." : `What the warp reads in one step lies side by side, so one fetch serves all its threads. That's <b>coalesced access</b>.${n < 4 ? " But each segment also holds numbers that nobody reads. Could two steps share a segment?" : ""}`
            : best ? `Fewer isn't possible: ${4 * n} numbers are needed, and there are only four in a segment.` : here ? "Both numbers lie in the same segment, and the order inside a segment doesn't matter." : twin ? `Both numbers are for step ${inp.last[0] % 4}, so it needs the same segments as before.` : wide[worst] > 1 ? `Look at step ${worst}: its numbers ${yet}lie in ${wide[worst]} segments.` : "In every step, one segment is enough. But could two steps share a segment?"}`, Q);
      return s.trips;
    },
    draw(s, { inp, code }) {
      const n = inp.team, o = inp.order, T = team(n), sh = [], X = p => 192 - s.moved * 35 + [0, 37, 73, 109][p], px = g => 1 + g * 88, small = (k, x, y, v) => ({ s: "dot", k, x, y: y + 9, r: .1, v, fill: "none", line: "none" }), PY = 103, H = PY + 148, knows = p => s.know.includes(p);
      // the dragon (or the warp): it moves on when everybody knows what to do
      sh.push({ s: "line", k: "road", a: [-3, 77], b: [W + 3, 77] });
      if (!code) { const end = X(n - 1); sh.push({ s: "dot", k: "tip1", x: end + 23, y: 47, r: 7, fill: "#3a9d5d;fill-opacity:.35" }, { s: "dot", k: "tip2", x: end + 34, y: 44, r: 4.5, fill: "#3a9d5d;fill-opacity:.35" }); if (s.go) sh.push({ s: "pic", k: "fire", pic: "fire", x: X(0) - 31, y: 46, r: 22 }); T.forEach(p => { for (const dx of p ? [0] : [-6, 8]) sh.push({ s: "pic", k: `sp${p}${dx}`, pic: "pyramid", x: X(p) + dx, y: p ? 23 : 21, r: 15 }); sh.push({ s: "pic", k: "sh" + p, pic: "shoe", x: X(p) - 1, y: 69, r: 17 }); }); }
      for (const g of new Set(s.look.map(p => s.need[p]))) { const L = s.look.filter(p => s.need[p] === g); L.forEach((p, i) => sh.push({ s: "line", k: "eye" + p, a: [X(p), 79], b: [px(g) + 40 + (i - (L.length - 1) / 2) * 13, PY - 1], line: "var(--ac);stroke-width:1.8" })); }
      T.forEach(p => {
        const id = p * 4 + s.d, sure = knows(p);
        sh.push({ s: "circle", k: "h" + p, x: X(p), y: 46, r: p || code ? 17.5 : 20, cls: sure ? "ok" : s.d >= 0 && !s.end ? "wait" : "", fill: `${s.d >= 0 && !s.end ? TINT[s.d] : "#3a9d5d"};fill-opacity:${s.d >= 0 && !s.end && !sure ? .05 : .3}` });
        if (!p && !code) sh.push({ s: "dot", k: "white", x: X(0) - 9, y: 37, r: 4, fill: "#fff", line: "#14202e;stroke-width:1.4" }, { s: "dot", k: "black", x: X(0) - 10, y: 37, r: 1.7, fill: "#14202e", line: "none" });
        sh.push({ s: "text", k: "v" + p, x: X(p) + (p || code ? 0 : 3), y: p || code ? 46 : 50, v: s.end || s.d < 0 ? "" : sure ? code ? "[" + o.indexOf(id) + "]" : String(s.d + 1) : "?" }, small("n" + p, X(p), code ? 17 : 6, code ? "t" + p : cap(WHO[p])));
      });
      // four pages with four lines each
      for (let g = 0; g < 4; g++) {
        const on = g === s.open && !s.end;
        sh.push({ s: "poly", k: "page" + g, pts: [[px(g), PY], [px(g) + 80, PY], [px(g) + 80, H], [px(g), H]], fill: `var(--card);fill-opacity:${on ? 1 : .45}`, line: on ? "var(--ac);stroke-width:2.6" : "var(--inbd);stroke-width:1.2" }, small("pt" + g, px(g) + 40, PY + 10, code ? `segment ${g}` : on ? `page ${g + 1}: open` : `page ${g + 1}`));
        for (let i = 0; i < 4; i++) {
          const at = g * 4 + i, id = o[at], p = id >> 2, d = id % 4, now = d === s.d && p < n && !s.end, x = px(g) + 4, y = PY + 21 + i * 31, away = p >= n || !s.end && d < s.d, pick = inp.sel === at;
          sh.push({ s: "poly", k: "slot" + at, pts: [[x, y], [x + 72, y], [x + 72, y + 29], [x, y + 29]], tap: "line" + at, lbl: `${code ? `data[${at}]: ` : ""}${line(id, code)}, ${code ? `segment ${g}` : `page ${g + 1}`}${pick ? ", chosen" : ""}`, fill: `${TINT[d]};fill-opacity:${away ? .06 : now ? .34 : .2}`, cls: pick ? "on" : now ? knows(p) ? "ok" : "wait" : "", line: pick ? "var(--ink)" : now ? "" : "var(--inbd)" });
          sh.push({ s: "text", k: "l" + id, x: px(g) + (code ? 51 : 40), y: y + 14.5, v: line(id, code), cls: away ? "dim" : "" }); if (code) sh.push(small("i" + at, px(g) + 18, y + 14.5, `[${at}]`));
        }
      }
      const far = s.trips, all = sum(far);
      return [
        { t: "scene", k: "dragon", mw: 480, x: [0, W], y: [0, H], h: H + 14, down: true, can: inp.sel < 0 ? code ? "Press two numbers to swap them" : "Press two lines to swap them" : code ? `Now press the number that ${line(o[inp.sel], true)} swaps with` : `Now press the line that ${line(o[inp.sel], false)} swaps with`, cap: code ? "The warp and its data (t1 s2: thread 1, step 2)" : n === 1 ? "The head, and the notebook inside" : "The dragon, and the notebook inside", shapes: sh,
          alt: `${code ? "Segments" : "Pages"}: ${[0, 1, 2, 3].map(g => `${code ? g : g + 1}: ${o.slice(g * 4, g * 4 + 4).map(id => line(id, code)).join(", ")}`).join("; ")}.${s.open >= 0 && !s.end ? ` ${code ? "Loaded: segment " + s.open : "Open: page " + (s.open + 1)}.` : ""}` },
        { t: "cells", k: "trips", cap: `${code ? "trips, the fetches in each step" : "Pages opened at each dance step"}${all ? `: ${all} ${s.end ? "in all" : "so far"}` : ""}`, items: [0, 1, 2, 3].map(d => ({ k: d, v: d < far.length ? far[d] : "", sub: code ? `step ${d}` : `step ${d + 1}`, cls: d === s.d && !s.end ? "on" : d < far.length ? "seen" : "" })) },
        { t: "vars", k: "use", more: true, items: code ? [["loaded", s.open < 0 ? "None" : s.open], ["needed", s.need.length ? "{" + [...new Set(s.need)].sort((a, b) => a - b).join(", ") + "}" : s.end ? "nothing more" : "not yet"], ["numbers fetched", all * 4], ["numbers used", s.end ? 4 * n : n * Math.max(0, s.d) + s.know.length]] : [["Lines on the pages they opened", all * 4], ["Lines they needed", s.end ? 4 * n : n * Math.max(0, s.d) + s.know.length]] },
      ];
    },
    tap(k, s, inp) {
      const at = +k.slice(4), a = inp.sel;
      if (a < 0 || a === at) { inp.sel = a === at ? -1 : at; return { inp }; }
      inp.was = total(inp); inp.last = [inp.order[a], inp.order[at]]; inp.order = swapped(inp.order, inp.last); inp.book = kind(inp.order); inp.sel = -1; return { inp };
    },
    goals: [
      { n: { e: "Start with a page for each person, and get down to 8 pages with at most 3 swaps", c: "Start with one segment per thread, and get down to 8 fetches with at most 3 swaps" }, ok: x => x.end && x.inp.team === 4 && total(x.inp) <= 8 && swaps(x.inp.order) <= 3, by: { inp: mk(4, swapped(book("person"), [4, 1], [8, 2], [12, 3])) } },
      { n: { e: "Find out how many people must be in the dragon so that a page for each person is best", c: "Find out for how many threads one segment per thread is best" }, ok: x => x.end && x.inp.team === 1 && x.inp.book === "person", by: { inp: mk(1, book("person")) } },
      { n: { e: "Only head and neck are in the dragon: find an order that needs just 2 pages in all", c: "Only two threads run: find an order that needs just 2 fetches in all" }, ok: x => x.end && x.inp.team === 2 && total(x.inp) === 2, by: { inp: mk(2, TWO) } },
    ],
    think: ["Ask first: <b>what is read at the same moment?</b> That belongs side by side. What is read later can lie somewhere else.", "Tidy for one reader isn't tidy for a group. So find out who reads before you decide on an order.", "In an interview, count: how many pages does one step need? Then change the order and count again.", "They need the same lines again and again? Then copy them once onto a sheet that all can see. On a GPU, that's what shared memory is for."],
    life: ["In class, everybody works on the same exercise. So a teacher brings one pile for each exercise, not one pile for each child.", "Games often keep the places of all their sparks in one list and the colours in another, because thousands of threads read the places together.", "On a CPU, each core likes to have its own part of the data in one piece. Written like that, the same program can be slow on a GPU."],
    map: [["Head, neck, back and tail", "Four threads"], ["The dragon, which waits for the slowest", "A warp: its threads go on together"], ["A line in the notebook", "One number in memory: <code>data[spot]</code>"], ["A page: when it's open, you see all of it", "A segment: it's always fetched as a whole"], ["Opening another page", "A fetch, called a memory transaction"], ["A page for each person", "<code>thread * STEPS + step</code>"], ["A page for each dance step", "<code>step * THREADS + thread</code>: coalesced access"], ["The head practises alone", "One thread that reads alone, as on a CPU core"]],
    limit: "A real warp has 32 threads, and a chip fetches 32 or 128 bytes at a time, depending on the model. It also has caches, but so many threads share them that little room is left for each. And while one warp waits, another one can work.",
    py: inp => inp.book === "own" ? `layout = [${inp.order.map(id => `(${id >> 2}, ${id % 4})`).join(", ")}]\nRESULT = fetches(${inp.team})` : `fetches(${inp.team})`,
  });
})();
// ==== gfx.ar ====
// Depth in augmented reality: from a bus you draw a horn on the window, exactly on the forehead of a stone horse outside. That fits at any distance. Only when the bus rolls on, a wrong distance makes the horn slip off.
(() => {
  // eye (or camera) to glass: 600 mm, the same number as the focal length in pixels. 600 / distance is a whole number for each of these distances
  const F = 600, W = 346, DIST = [8, 10, 15, 20, 24, 40, 100, 384000000], MOON = DIST.length - 1, cap = t => t[0].toUpperCase() + t.slice(1), co = t => `<code>${t}</code>`, num = v => +v.toFixed(1) || 0, len = v => String(Math.abs(num(v)));
  // top: what the map shows. r: size in the window, at: height of the point where the drawing is fixed, off: from there to the middle of the picture, add: the shape that you draw
  const THING = {
    horse: { it: "the horse", some: "a stone horse", pic: "knight", far: 1, top: 24, word: "horn", spot: "the horse's forehead", part: "the forehead", fine: "Look, a unicorn!", twins: "A small horse near you and a big one far away", r: 84, at: 48.3, off: [11.4, 27.7], add: [[-2.9, 3.4], [-20.5, -17.8], [2.9, -3.4]] },
    tower: { it: "the tower", some: "an old tower", pic: "rook", far: 6, top: 112, word: "roof", spot: "the top of the tower", part: "the top", fine: "It fits perfectly.", twins: "A small tower near you and a big one far away", r: 74, at: 52.3, off: [-.8, 27.7], add: [[-23, 0], [0, -27], [23, 0]] },
    moon: { it: "the moon", some: "the moon", pic: "moon", far: MOON, top: 24, word: "hat", spot: "the tip of the moon", part: "the tip", fine: "It fits perfectly.", twins: "A paper moon near you and the real one far away", r: 62, at: 45.5, off: [4.5, 20.7], add: [[-10, 2.5], [-1, -21], [8.5, 2.5]] },
  };
  const mk = (thing, far, guess, roll) => ({ thing, far, guess, roll, n: 0 }), fits = inp => inp.roll === 0 || inp.guess === inp.far, metre = inp => inp.roll === 1 ? "one metre" : "half a metre";
  const dist = i => i === MOON ? "as far as the moon" : `${DIST[i]} metres`, depth = i => i === MOON ? "384,000 km" : `${DIST[i]} m`;
  // how far something slides on the glass from stop to stop
  const slide = (inp, i) => F * inp.roll / DIST[i];
  // the map: the road, the farthest place, the strip for the moon
  const YE = 142, TOP = 28, STRIP = 19;

  PLAY({
    id: "gfx.ar",
    name: inp => { const T = THING[inp.thing], end = fits(inp) ? "stay on" : "slip off"; return { e: inp.thing === "horse" ? `Look, a unicorn! Why does its horn ${end}?` : `You draw a ${T.word} on ${T.it}. Why does it ${end}?`, c: fits(inp) ? `The ${T.word} stays on ${T.it}. What does the app need?` : "Anchored at the wrong depth: when does it show?" }; },
    story: inp => { const T = THING[inp.thing]; return { e: `${inp.thing === "moon" ? "It's getting dark. Your bus" : "Your bus is stuck in traffic and"} ${inp.roll === 1 ? "rolls on metre by metre" : inp.roll ? "rolls on bit by bit" : "doesn't move at all"}. On the steamed-up window you draw a ${T.word} on ${T.some}${inp.thing === "moon" ? "" : " outside"}.`, c: `An AR app puts a ${T.word} on ${T.some}. One picture tells it the direction, but not the distance.` }; },
    task: inp => { const T = THING[inp.thing]; return { e: `Watch with Next: does your ${T.word} stay on ${T.it}? Then press the map where you believe ${T.it} is.`, c: `Watch with Next how far off the ${T.word} is. Then press the map at the depth that you think is right.` }; },
    press: inp => { const T = THING[inp.thing]; return { e: `Press the map: that's how far away you think ${T.it} is. Your ${T.word}s are drawn again for that place.`, c: `Press the map: that's the new guess_z. The ${T.word}s are worked out again for that depth.` }; },
    watch: inp => { const T = THING[inp.thing]; return inp.roll ? { e: `How far does ${T.it} slide on the glass when the bus rolls, and how far apart are your ${T.word}s?`, c: `From picture to picture: how far does ${T.part} move on the screen, and how far does the ${T.word}?` } : { e: "Does anything slide on the glass while the bus stands still?", c: "Does anything move on the screen while the camera stays where it is?" }; },
    got: inp => { const T = THING[inp.thing]; return { e: inp.thing === "moon" ? "One look tells you the direction, but not the distance. When you move, near things slide on the glass, and the moon doesn't. So a wrong distance only shows when you move." : `One look tells you the direction, but not the distance. To stay on ${T.it}, a ${T.word} has to move on the glass, and how far depends on the distance. A wrong distance only shows when you move.`, c: "From one camera position, every depth fits: a pixel is only a direction. An anchor only stays in place if its depth is right. To measure it, an app needs two camera positions, a depth sensor, or a thing of known size." }; },
    quiz: { q: { e: "At night you see a small light among the stars. Is it a star, or a lamp on a crane near you? What helps you to find out?", c: "A virtual cup is anchored 4 m away, but the table is only 2 m away. The first picture fits. When does the user see the mistake?" },
      opts: [{ e: "Turn your head", c: "When they only turn the phone" }, { e: "Walk some steps to the side", c: "When they step to the side" }, { e: "Look with one eye only", c: "Never, because it fitted once" }], a: 1,
      why: { e: "When you walk to the side, a lamp near you slides past the stars. A star stays where it is among the others. When you only turn your head, lamp and stars slide alike. And with one eye only, you still look from the same place.", c: "On a step to the side, the table moves twice as far on the screen as the cup, because it's half as far away. When the phone only turns, near and far things move alike." } },
    start: mk("horse", 1, 4, 1),
    keep: true,
    inputs: [
      { k: "thing", n: { e: "You draw on", c: "The real thing" }, t: "pick", opts: [["horse", "a stone horse"], ["tower", "an old tower"], ["moon", "the moon"]] },
      { k: "guess", n: { e: "How far away do you think it is?", c: "guess_z" }, t: "pick", num: true, opts: DIST.map((d, i) => [i, i === MOON ? { e: "the moon", c: "384,000 km" } : d + " m"]) },
      { k: "roll", n: { e: "From stop to stop, the bus rolls", c: "From picture to picture, camera_x grows by" }, t: "pick", num: true, opts: [[1, { e: "one metre", c: "1" }], [.5, { e: "half a metre", c: "0.5" }], [0, { e: "not at all", c: "0" }]] },
    ],
    fix(inp, key) { if (key === "thing") { inp.far = THING[inp.thing].far; inp.n = 0; } if (key === "guess") inp.n++; return inp; },
    tries: [
      { n: { e: "A hat for the moon", c: "Something very far away" }, inp: mk("moon", MOON, 4, 1) },
      { n: { e: "A roof for the old tower", c: "Something 100 m away" }, inp: mk("tower", 6, 2, 1) },
      { n: { e: "The horse is further away than you think", c: "guess_z is too small" }, inp: mk("horse", 3, 1, 1) },
    ],
    random(r) {
      const n = (a, b) => a + Math.floor(r() * (b - a + 1)), u = r(), thing = u < .65 ? "horse" : u < .85 ? "tower" : "moon", far = thing === "horse" ? n(1, 3) : THING[thing].far; let guess = n(0, thing === "horse" ? 4 : 5);
      if (guess === far) guess = (guess + 2) % 5;
      return mk(thing, far, guess, r() < .8 ? 1 : .5);
    },
    hint: { e: "The dashed lines go from your eye to what you draw on, one from each stop. Do they cross, and where?", c: "The dashed lines show the direction of the real thing in each picture. Do they cross, and where?" },
    code: inp => { const w = THING[inp.thing].word; return R`F = 600                            # focal length, in pixels

def on_screen(x, z, camera_x):     # 0 is the middle
    return F * (x - camera_x) / z

def slips(x, z, guess_z, stops):   # the app doesn't know z
    seen = on_screen(x, z, stops[0])
    guess_x = stops[0] + seen * guess_z / F   # the anchor
    ${w}s = [on_screen(guess_x, guess_z, camera_x)
             for camera_x in stops]
    off = []
    for camera_x, ${w} in zip(stops, ${w}s):
        seen = on_screen(x, z, camera_x)
        off.append(${w} - seen)
    return off`; },
    run(inp, add) {
      const T = THING[inp.thing], w = T.word, W1 = cap(w), It = cap(T.it), Part = cap(T.part), real = DIST[inp.far], gz = DIST[inp.guess], stops = [0, 1, 2, 3, 4].map(k => k * inp.roll), at = (x, d, cam) => F * (x - cam) / d;
      const S = slide(inp, inp.far), G = slide(inp, inp.guess), D = len(S - G), sl = len(S), gl = len(G), moon = inp.thing === "moon", still = inp.roll === 0, right = inp.guess === inp.far, near = inp.far < inp.guess, spot = num(G) === 0, m = metre(inp), again = inp.roll === 1 ? "Another metre" : "Another half metre", diff = co(w + " - seen");
      const s = { k: -1, plan: false, twins: false, seen: 1, off: [], end: false }, gx = stops[0] + at(0, real, stops[0]) * gz / F, drawn = stops.map(c => at(gx, gz, c)), off = stops.map((c, k) => drawn[k] - at(0, real, c));
      add([7, 4], s, `The bus stands still. You draw a ${w} on the glass, exactly where you see ${T.spot}. ${T.fine}`, `The first picture: ${co("stops[0]")} is 0. ${cap(T.spot)} is straight ahead, so ${co("seen")} is 0 px. There the app draws the ${w}.`);
      s.twins = true;
      add([8], s, `But the ${w} only tells you a direction: the dashed line on the map. ${T.twins} look the same on the glass. ${moon ? right ? "You draw for the real one." : `Try it out: you draw for something ${dist(inp.guess)} away.` : `So you have to guess how far away it is: ${dist(inp.guess)}.`}`,
        `One picture only gives a direction: for every depth there is a ${co("guess_x")} that fits. The app takes ${depth(inp.guess)} for ${co("guess_z")}, and so ${co("guess_x")} is 0. That's its <b>anchor</b>.`,
        { q: { e: `The ${w} fits perfectly. Does that tell you how far away ${T.it} is?`, c: `The ${w} fits perfectly. Does the app know now how far away ${T.it} is?` }, opts: [{ e: "Yes, otherwise it wouldn't fit", c: "Yes, otherwise it wouldn't fit" }, { e: "No, it would fit at any distance", c: "No, it would fit at any depth" }, { e: "It only tells you that it's near", c: "It only knows that it's near" }], a: 1,
          why: { e: `A ${w} on the glass only covers a direction. Whatever stands in that direction gets it, near or far.`, c: "A pixel only stands for a direction: a line that starts at the camera. The real thing can be anywhere on that line." } });
      s.twins = false; s.plan = true;
      add([9, 4, 11], s, still ? `You draw a ${w} for each of the next four stops, too. But the bus won't move at all, so all five go on the same spot.` : spot ? `Before the bus rolls on, you draw a ${w} for each of the next four stops. At the moon's distance, ${m} is far too small to see. So all five go on the same spot.` : `Before the bus rolls on, you draw a ${w} for each of the next four stops. The further away, the smaller ${inp.roll === 1 ? "a metre" : m} looks: at ${dist(inp.guess)}, it's ${gl} mm on the glass. So you draw them ${gl} mm apart.`,
        still ? `All ${co("stops")} are 0, because the camera won't move. So all five ${w}s are at 0 px.` : spot ? `For each ${co("camera_x")}, the app works out where its anchor is on the screen: ${co("600 * (0 - camera_x) / 384000000")}. That's far less than a pixel, so it's 0 px each time.` : `For each ${co("camera_x")}, the app works out where its anchor is on the screen: ${co(`600 * (0 - camera_x) / ${gz}`)}. From stop to stop, the ${w} moves ${gl} px to the left.`);
      if (still || moon && right) {
        const claim = inp.guess === MOON ? moon ? "so far away" : "as far away as the moon" : `${moon ? "only " : ""}${dist(inp.guess)} away`;
        Object.assign(s, { k: 4, seen: 5, off });
        add([12, 13, 4, 14], s, still ? `The bus stands where it is, and nothing slides on the glass. All five ${w}s fit. But is ${T.it} really ${claim}?` : "The bus rolls on and on, but the moon stays where it was on the glass. So all five hats fit, and one would have been enough.",
          still ? `${co("camera_x")} is 0 every time. So ${co("seen")} and ${co(w)} are both 0 px, whatever ${co("guess_z")} is, and ${diff} stays 0.` : `The camera moves, but ${co("seen")} stays at 0 px: 600 times a few metres, divided by 384,000,000, is far less than a pixel. The hat doesn't move either, so ${diff} stays 0.`,
          still ? { q: { e: `The bus doesn't move. How many of your five ${w}s will fit?`, c: `camera_x stays 0. In how many of the five pictures will the ${w} fit?` }, opts: [{ e: `Only ${w} 1`, c: "Only in the first" }, { e: "All five", c: "In all five" }, { e: "None", c: "In none" }], a: 1, why: { e: "While you stay where you are, nothing slides on the glass. So any distance fits.", c: "Both are 600 * (0 - 0), divided by a depth. So any depth gives 0." } } : null);
      } else for (let k = 1; k < 5; k++) {
        Object.assign(s, { k, seen: k + 1, off: off.slice(0, k + 1) });
        const miss = len(off[k]), o = num(off[k]), a = num(drawn[k]), b = num(drawn[k] - off[k]), cam = `${co("camera_x")} is ${stops[k]}`, slides = `${near ? "" : "only "}slides ${sl} mm`, step = `${near ? "only " : ""}${gl} mm`;
        const e = right ? [`The bus rolls on ${m}. ${It} slides ${sl} mm to the left on the glass, and there it meets ${w} 2. It fits exactly.`, `${again}, another ${sl} mm: ${w} 3 fits, too. To stay on ${T.it}, your ${w} has to move on the glass.`, `${W1} 4 fits. Look at the map: the dashed lines go from your eye to ${T.it}, and they all meet where you said it is.`, `${W1} 5 fits as well. A wrong distance would show more and more from stop to stop, but yours is right.`]
          : moon ? [`The bus rolls on ${m}, but the moon stays where it was on the glass. Hat 2 is ${gl} mm further left, so it misses the tip by ${miss} mm.`, `${again}, and the moon still hasn't moved on the glass. Hat 3 misses it by ${miss} mm.`, `Hat 4 misses by ${miss} mm. Look at the map: the dashed lines go from your eye to the moon. They run side by side and don't cross anywhere.`, `At the last stop, hat 5 misses by ${miss} mm. Your hats would be right for something ${dist(inp.guess)} away. But the moon isn't there.`]
            : [`The bus rolls on ${m}. ${It} ${slides} to the left on the glass, but ${spot ? `all your ${w}s are on the same spot. So ${w} 2` : `${w} 2 is ${step} from ${w} 1. So it`} misses ${T.part} by ${miss} mm.`, `${again}: ${T.it} ${slides} again, and ${spot ? `your ${w}s are all on the same spot` : `the next ${w} is ${step} further`}. So the gap grows: ${w} 3 misses by ${miss} mm.`, `${W1} 4 misses by ${miss} mm. Look at the map: the dashed lines go from your eye to ${T.it}, one from each stop. Where do they cross?`, `At the last stop, ${w} 5 misses by ${miss} mm. Your ${w}s would be right for ${inp.guess === MOON ? `something as far away as the moon. But ${T.it} isn't.` : `a ${inp.thing} that's ${dist(inp.guess)} away. But this one isn't.`}`];
        const c = right ? [`${cam}. ${Part} is at ${b} px now, and so is the ${w}: ${diff} is 0.`, `${cam}: both are at ${b} px. To stay in its place out there, the ${w} has to move on the screen.`, `${cam}, and ${diff} is still 0. On the map, the lines of all pictures meet in one place, and that's where the anchor is.`, `${cam}: 0 again. A wrong ${co("guess_z")} would be further off in each new picture, but this one is right.`]
          : [`${cam}. ${Part} is ${moon ? "still " : ""}at ${b} px, but the ${w} is ${spot ? "still " : ""}at ${a} px. So ${diff} is ${o} px.`, `${cam}, and ${diff} is ${o} px. The gap grows, because from stop to stop ${moon ? `the hat moves ${gl} px, and the tip stays at 0` : `${T.part} moves ${near ? "" : "only "}${sl} px, and the ${w} ${spot ? "stays at 0" : (near ? "only " : "") + gl}`}.`, `${cam}, and ${diff} is ${o} px. The dashed lines on the map show the direction of ${T.it} in each picture. ${moon ? "They run side by side and don't cross anywhere." : "Where do they cross?"}`, `${cam}, and ${diff} is ${o} px. All five ${w}s would be right for something at a depth of ${depth(inp.guess)}. But ${T.it} isn't there.`];
        const Q = right || k > 2 ? null : k === 2 ? { q: { e: `${W1} 2 missed by ${D} mm. The bus rolls on as far again. By how much will ${w} 3 miss?`, c: `${w} - seen was ${num(off[1])} px. The camera moves on as far again. How much is it now?` }, opts: [{ e: "It fits again", c: "0 px" }, { e: `By ${D} mm again`, c: `${num(off[1])} px` }, { e: `By ${miss} mm`, c: `${o} px` }], a: 2, why: { e: `From stop to stop, ${T.it} and your ${w}s get ${D} mm further apart. So the gap grows and grows.`, c: `From stop to stop, ${co(w)} and ${co("seen")} get ${D} px further apart. So the gap grows and grows.` } }
          : moon ? { q: { e: `The bus rolls on ${m}. How far does the moon slide on the glass?`, c: `camera_x grows by ${inp.roll}. How far does the moon move on the screen?` }, opts: [{ e: "As far as the next hat", c: "As far as the hat" }, { e: "Not at all", c: "Far less than a pixel" }, { e: "Much further than the hats", c: "Much further than the hat" }], a: 1, why: { e: `${cap(m)} is nothing compared with the way to the moon. So you still see it in the same direction.`, c: "600 divided by 384,000,000 is far less than a pixel. So the moon stays where it was." } }
            : { q: { e: `The bus rolls on ${m}. Suppose ${T.it} is ${near ? "nearer" : "further away"} than you think. What will you see?`, c: `camera_x grows by ${inp.roll}. Suppose z is ${near ? "smaller" : "bigger"} than guess_z. What will you see on the screen?` }, opts: [{ e: `${It} slides further than the next ${w}`, c: `${Part} moves further than the ${w}` }, { e: `${It} doesn't get as far as the next ${w}`, c: `${Part} doesn't get as far as the ${w}` }, { e: `The next ${w} fits all the same`, c: `The ${w} fits all the same` }], a: near ? 0 : 1,
              why: near ? { e: `What is near slides further on the glass. So ${T.it} slides past your ${w}.`, c: `Divided by a smaller depth, the movement gets bigger. So ${T.part} moves past the ${w}.` } : { e: `What is far away doesn't slide as far on the glass. So ${T.it} doesn't reach your ${w}.`, c: `Divided by a bigger depth, the movement gets smaller. So ${T.part} doesn't reach the ${w}.` } };
        add([12, 13, 4, 14], s, e[k - 1], c[k - 1], Q);
      }
      s.end = true;
      const only = `Only ${w} 1 fits, and that one would have fitted at any distance.`, zero = `Only the first value in ${co("off")} is 0, and that would be so at any depth.`;
      add([15], s, still ? `All five ${w}s fit, but that proves nothing. As long as you stay where you are, every distance fits. You'd have to look from another place, too.`
        : right ? moon ? "The moon is so far away that a few metres change nothing. That's why it seems to travel with you when you look out of a bus." : `All five ${w}s fit: ${T.it} really is ${dist(inp.guess)} away. ${W1} 1 alone couldn't tell you that. You had to look from other places, too.`
          : moon ? `${only} The moon doesn't slide at all, so it's much further away than ${dist(inp.guess)}. Now press the map right at the top.` : `${only} ${It} slides ${near ? "further" : "less far"} than you thought, so it's ${near ? "nearer" : "further away"} than ${inp.guess === MOON ? "the moon" : dist(inp.guess)}. Now press the map: where is it?`,
        still ? `${co("off")} is 0 five times, but that proves nothing: from one place, every ${co("guess_z")} fits. Unless the app has a depth sensor or knows the size of the thing, the camera has to move before it can measure the depth.`
          : right ? moon ? "One place on the screen is right in all five pictures. For something very far away, it hardly matters where the camera is, only where it points." : `${co("off")} is 0 in every picture, so the anchor has the right depth: ${depth(inp.guess)}. One picture couldn't tell. Finding a depth from two places or more is called <b>triangulation</b>.`
            : moon ? `${zero} The moon doesn't move at all, so ${co("z")} is much bigger than ${co("guess_z")}. Now press the map right at the top.` : `${zero} ${Part} moves ${near ? "further" : "less far"} than the ${w}, so ${co("z")} is ${near ? "smaller" : "bigger"} than ${co("guess_z")}. Now press the map: where is it?`);
      return off;
    },
    draw(s, { inp, code }) {
      const T = THING[inp.thing], w = T.word, S = slide(inp, inp.far), G = slide(inp, inp.guess), k = Math.max(0, s.k), ok = inp.guess === inp.far, u = code ? "px" : "mm", small = (key, x, y, v) => ({ s: "dot", k: key, x, y: y + 9, r: .1, v, fill: "none", line: "none" }), word = (key, x, y, v) => ({ s: "text", k: key, x, y, v }), label = j => String(code ? num(j * inp.roll) : j + 1);
      // the window: what is outside slides, what is drawn on the glass stays
      const sh = [], Z = .9, X = v => 297 - Z * v, GL = 118, miss = num((S - G) * k), hx = X(S * k), nx = X(G * k), n = s.plan ? 5 : 1, shape = j => T.add.map(p => [X(G * j) + p[0], T.at + p[1]]);
      sh.push({ s: "poly", k: "sky", pts: [[0, 0], [W, 0], [W, GL], [0, GL]], fill: "#8fb3d1;fill-opacity:.2", line: "none" }, { s: "poly", k: "land", pts: [[0, 101], [50, 93], [110, 99], [180, 91], [250, 98], [310, 93], [W, 97]].map(([x, y]) => [x, y + (inp.thing === "moon" ? 9 : 0)]).concat([[W, GL], [0, GL]]), fill: "#3a9d5d;fill-opacity:.22", line: "none" });
      if (inp.thing !== "moon" && !code) for (let i = 0; i < 13; i++) { const x = 14 + i * 26.5, y = 24 + (i * 37) % 58; sh.push({ s: "line", k: "rain" + i, a: [x, y], b: [x - 3, y + 11], line: "#8fb3d1;stroke-width:1.4" }); }
      if (miss) for (const [key, x, y] of [["drop", nx, T.at], ["drop2", hx, inp.thing === "moon" ? T.at + T.off[1] : GL - 14]]) sh.push({ s: "line", k: key, a: [x, y], b: [x, GL + 9], line: "var(--bad);stroke-width:1.4;stroke-dasharray:3 3" });
      sh.push({ s: "pic", k: "it", pic: T.pic, x: hx + T.off[0], y: T.at + T.off[1], r: T.r }, { s: "poly", k: "frame", pts: [[0, 0], [W, 0], [W, GL], [0, GL]], fill: "none", line: "var(--inbd);stroke-width:3" });
      // horns on the same spot are drawn once
      for (let j = n - 1; j >= 0; j--) if (j !== k && G * Z >= 1) sh.push({ s: "poly", k: "horn" + j, pts: shape(j), fill: "var(--card);fill-opacity:.3", line: "var(--ac);stroke-width:1.4" });
      sh.push({ s: "poly", k: "horn" + k, pts: shape(k), cls: miss ? "bad" : "ok", fill: `var(--${miss ? "badbg" : "okbg"});fill-opacity:.9` });
      const row = (key, y, count, step) => { if (count > 1 && step * Z < (code && inp.roll === .5 ? 20 : 10)) sh.push(small(key + "all", Math.min(285, X(step * (count - 1) / 2)), y, label(0) === label(count - 1) ? label(0) : `${label(0)} to ${label(count - 1)}`)); else for (let j = 0; j < count; j++) sh.push((j === k ? word : small)(key + j, X(step * j), y, label(j))); };
      row("a", 11, n, G); row("b", GL + 21, s.seen, S); sh.push(small("na", 327, 11, n > 1 ? w + "s" : w), small("nb", 327, GL + 21, inp.thing));
      if (miss) { const t = `${len(miss)} ${u}`, x = Math.max(hx, nx); sh.push({ s: "line", k: "gap", a: [Math.min(hx, nx), GL + 8], b: [x, GL + 8], cls: "bad" }, word("miss", x + 6 + t.length * 3.7, GL + 8, t)); }
      // the map from above: the bus at the bottom, what is further up is further away
      const m = [], X0 = 132, ROW = 44, H2 = YE + 50, far = DIST[inp.far], gz = DIST[inp.guess], scale = (YE - TOP) / T.top, sx = j => X0 + ROW * inp.roll * j, my = d => d <= T.top ? YE - d * scale : STRIP / 2, size = d => d <= T.top ? Math.max(18, (inp.thing === "moon" ? 26 : 36) * d / T.top) : 18;
      const ray = (key, j, d, reach, line) => { const t = Math.min(reach, (YE - STRIP) / (d * scale)); m.push({ s: "line", k: key, a: [sx(j), YE], b: [sx(j) + (X0 - sx(j)) * t, YE - d * scale * t], line }); };
      m.push({ s: "poly", k: "field", pts: [[0, 0], [W, 0], [W, YE], [0, YE]], fill: "#3a9d5d;fill-opacity:.1", line: "none" }, { s: "poly", k: "strip", pts: [[0, 0], [W, 0], [W, STRIP], [0, STRIP]], fill: "#8fb3d1;fill-opacity:.32", line: "none" }, { s: "poly", k: "road", pts: [[0, YE], [W, YE], [W, YE + 31], [0, YE + 31]], fill: "var(--inbd);fill-opacity:.22", line: "none" }, { s: "poly", k: "tear", open: true, pts: Array.from({ length: 30 }, (_, i) => [i * W / 29, STRIP + (i % 2 ? -1.5 : 1.5)]), line: "var(--inbd);stroke-width:1.2" });
      for (const d of T.top === 24 ? [10, 20] : [50, 100]) m.push({ s: "line", k: "d" + d, a: [0, my(d)], b: [308, my(d)], line: "var(--inbd);stroke-width:1;stroke-dasharray:2 5" }, small("dt" + d, 328, my(d), d + " m"));
      m.push(small("moon", 262, STRIP / 2, "much further away: the moon"));
      if (s.plan && !s.end) for (let j = 0; j < 5; j++) if (s.k < 0 || j === k) ray("g" + j, j, gz, 1, `var(--ac);stroke-width:${s.k < 0 ? 1.5 : 2.4}`);
      for (let j = 0; j < s.seen; j++) ray("r" + j, j, far, s.seen < 2 || !inp.roll ? 1e12 : ok ? 1 : 1 + 14 / (far * scale), `var(--ink);stroke-width:${j === k && !s.end ? 2 : 1.4};stroke-dasharray:5 4`);
      // things that would look the same from the first stop, then only the place that you believe in
      if (s.twins) for (const d of inp.thing === "moon" ? [8, 384000000] : [1, .63, .33].map(f => f * T.top)) if (d > T.top ? gz <= T.top : gz <= T.top ? Math.abs(d - gz) >= .25 * T.top : d < .9 * T.top) m.push({ s: "pic", k: "twin" + Math.round(d), pic: T.pic, x: X0, y: my(d), r: size(d) });
      if (s.twins || s.plan || inp.n) { const found = s.end && ok && inp.roll, r = Math.max(size(gz), found && gz <= T.top ? 30 : 0), t = `${found ? code ? "z = guess_z" : "here it is" : code ? "guess_z" : "your guess"}${inp.guess === MOON ? "" : `: ${gz} m`}`; m.push({ s: "pic", k: "guess", pic: T.pic, x: X0, y: my(gz), r, cls: s.twins || found ? "" : "dim" }, small("gt", X0 - r / 2 - 10 - t.length * 2.9, my(gz), t)); }
      for (let j = 0; j < s.seen; j++) if (j !== k && inp.roll) m.push({ s: "dot", k: "stop" + j, x: sx(j), y: YE, r: 3, cls: "seen" });
      if (inp.roll) for (let j = 0; j < 5; j++) m.push((j === k ? word : small)("n" + j, sx(j), YE + 40, label(j))); else m.push(word("n", X0, YE + 40, code ? "0" : "1 to 5"));
      m.push(small("ns", 50, YE + 40, code ? "camera_x" : inp.roll ? `stops, ${inp.roll} m apart` : "stops"), { s: "pic", k: "bus", pic: code ? "phone" : "bus", x: sx(k), y: YE + 15, r: code ? 28 : 32 });
      return [
        { t: "scene", k: "window", mw: 480, x: [0, W], y: [0, GL + 29], h: GL + 43, down: true, cap: code ? "The screen, left part. Numbers: camera_x" : "The window, seen from your seat", shapes: sh, alt: `${cap(T.it)} is ${len(S * k)} ${u} further left than at the first stop. ${code ? `The ${w} for camera_x = ${label(k)}` : `${cap(w)} ${k + 1}`} is ${miss ? `${len(miss)} ${u} beside it` : "exactly on it"}.` },
        { t: "scene", k: "map", mw: 480, x: [0, W], y: [0, H2], h: H2 + 14, down: true, tap: true, can: code ? "Press the depth that you think is right" : `Press the map where you think ${T.it} is`, cap: code ? "From above: camera_x to the right, z upwards" : "The same from above", shapes: m, alt: `${code ? "guess_z" : "Your guess"}: ${code ? depth(inp.guess) : dist(inp.guess)}. ${s.seen > 1 && inp.roll ? `The lines of sight from ${s.seen} stops ${inp.thing === "moon" ? "run side by side" : `cross at ${far} m`}.` : ""}` },
        { t: "table", k: "all", more: true, cap: code ? "In pixels: what is left of the middle has a minus" : "On the glass, in mm to the left of where you started", cols: code ? ["camera_x", "seen", w, "off"] : ["Stop", cap(inp.thing), cap(w), "Misses by"], rows: [0, 1, 2, 3, 4].map(j => { const on = j < s.seen, show = v => code ? num(-v) : len(v); return { k: j, cls: j === k && !s.end ? "on" : "", cells: [code ? j * inp.roll : j + 1, on ? show(S * j) : "", s.plan || !j ? show(G * j) : "", on ? code ? num((S - G) * j) : len((S - G) * j) : ""] }; }) },
      ];
    },
    tap(k, s, inp, xy) {
      if (!xy) return { inp };
      const top = THING[inp.thing].top, d = (YE - xy[1]) / (YE - TOP) * top, g = xy[1] < STRIP ? MOON : DIST.reduce((a, v, i) => v <= top && Math.abs(v - d) < Math.abs(DIST[a] - d) ? i : a, 0);
      if (g !== inp.guess) { inp.guess = g; inp.n++; }
      return { inp };
    },
    goals: [
      { n: { e: "Find the horse: with at most two new guesses, make all five horns fit", c: "Find z of the horse: with at most two new values for guess_z, make every value in off 0" }, ok: x => x.end && x.inp.thing === "horse" && x.inp.roll > 0 && x.inp.guess === x.inp.far && x.inp.n > 0 && x.inp.n <= 2, by: { inp: Object.assign(mk("horse", 1, 1, 1), { n: 1 }) } },
      { n: { e: "Find something out there that needs only one drawing for all five stops, although the bus rolls", c: "Find something for which one place on the screen is right in all pictures, although the camera moves" }, ok: x => x.end && x.inp.thing === "moon" && x.inp.roll > 0 && x.inp.guess === MOON, by: { inp: mk("moon", MOON, MOON, 1) } },
      { n: { e: "Keep a wrong distance, and still make all five drawings fit", c: "Keep a wrong guess_z, and still make every value in off 0" }, ok: x => x.end && x.inp.roll === 0 && x.inp.guess !== x.inp.far, by: { inp: mk("horse", 1, 4, 0) } },
    ],
    think: ["Ask first: <b>what does one picture really tell me?</b> Only the direction. For the distance you need a second one, taken from another place.", "Twice as far away means half the movement on the glass. So the movement tells you the distance. Your eye is 600 mm behind the glass: when something slides 50 mm for each metre, it's 600 / 50 = 12 metres away.", "What fits in the first picture can still be wrong. So test an AR app while you walk to the side, not while you stand still or only turn."],
    life: ["Look out of a train: the fence flies past, the hills hardly move, and the moon seems to travel with you.", "People can find out how wide a river is without crossing it. They measure the way between two places on their own side, and look from both at the same tree on the other side.", "Hold up a finger and close one eye, then the other: the finger jumps to and fro in front of the wall. Your eyes look from two places, and that tells you what is near. So VR shows each eye a picture of its own."],
    map: [["The window", "The screen"], ["Your eye in the bus", "The camera, at <code>camera_x</code>"], ["The horse outside", "The real thing, at <code>x</code> and <code>z</code>. The app doesn't know <code>z</code>"], ["The place where you believe it is", "The anchor: <code>guess_x</code> and <code>guess_z</code>"], ["Where you draw a horn for a stop", "<code>on_screen(guess_x, guess_z, camera_x)</code>"], ["How far a horn misses", "<code>horn - seen</code>, kept in <code>off</code>"], ["Where the dashed lines cross", "Triangulation: apps do it all the time, as a part of SLAM"]],
    limit: "You look with one eye, 60 cm behind the glass, and keep your head still. Horse and tower are invented, the moon is drawn far too big, and the map is stretched along the road. In a few minutes, the real moon moves a little, too. And a real app doesn't know where its camera is either: it works out its own place and the distance of many points together.",
    py: inp => `slips(0, ${DIST[inp.far]}, ${DIST[inp.guess]}, [${[0, 1, 2, 3, 4].map(k => k * inp.roll).join(", ")}])`,
    tol: 1e-6,
  });
})();
