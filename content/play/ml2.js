// ==== ml.cnn ====
// Convolution: one small card of plus and minus fields is pushed over a photo of snow and gives points for every place, so that a crow's foot gets 4 while a completely dark puddle gets only -1.
(() => {
  const N = 6, K = 3, A = 33, co = t => `<code>${t}</code>`, em = v => String(v).replace("-", "−"), pts = v => `${em(v)} ${Math.abs(v) === 1 ? "point" : "points"}`, sum = L => L.reduce((a, b) => a + b, 0), NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], Cap = t => t[0].toUpperCase() + t.slice(1);
  const CARDS = { crow: [[1, -1, 1], [-1, 1, -1], [-1, 1, -1]], edge: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]] };
  const P = (...rows) => rows.map(r => [...r].map(x => x === "#" ? 1 : 0)), SNOW = P("......", "......", "......", "......", "......", "......");
  const PHOTO = { start: P(".#.#..", "..#...", "..#...", "...###", "...###", "...###"), moved: P("...###", "...###", "...###", "#.#...", ".#....", ".#...."), back: P("..#...", "..#...", ".#.#..", "...###", "...###", "...###"), pond: P("..###.", "..###.", "..###.", "..###.", "......", "......") };
  const FIRST = { card: "crow", step: 1, photo: PHOTO.start, look: null }, places = step => { const L = []; for (let p = 0; p + K <= N; p += step) L.push(p); return L; };
  // what lies under the card at one place: how many dark squares meet a plus, a minus, an empty field
  const under = (photo, card, r, c) => { const w = []; for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) if (photo[r + i][c + j]) w.push(CARDS[card][i][j]); const plus = w.filter(x => x > 0).length, minus = w.filter(x => x < 0).length; return { r, c, w, plus, minus, total: plus - minus }; };
  const PLUS = { crow: 4, edge: 3 }, sheetOf = (photo, card, step) => places(step).map(r => places(step).map(c => under(photo, card, r, c).total));
  const top = out => { let b = [0, 0]; out.forEach((row, y) => row.forEach((v, x) => { if (v > out[b[0]][b[1]]) b = [y, x]; })); return b; };

  // what the number at this place means, for each card
  const meansE = (card, u) => {
    const { plus: p, minus: m, total: t, w } = u;
    if (card === "crow") return !w.length ? "Nothing but snow under the card, so 0 points." : w.length === 9 ? "Everything is dark: 4 under a plus, but 5 under a minus. That makes −1. The minus fields are there so that a puddle doesn't pass as a crow's foot."
      : p === 4 && !m ? "<b>A dark square under every plus, and none under a minus: 4 points.</b> More isn't possible. Here is the crow's foot." : p === 4 ? `All four plus fields are filled, but ${NUM[m]} dark ${m === 1 ? "square lies" : "squares lie"} where snow should be: ${pts(t)}.`
        : p > m ? `${p} for it, ${m} against it: ${pts(t)}. ${Cap(NUM[p])} ${p === 1 ? "square fits" : "squares fit"}, but that's not a crow's foot.` : p === m ? `${p} for it and ${m} against it: that cancels out, 0 points.` : `${p ? `Only ${p} for it, and ${m} against it` : `${m === 1 ? "The one dark square lies" : m === 2 ? "Both dark squares lie" : `All ${NUM[m]} dark squares lie`} where snow should be`}: ${pts(t)}.`;
    return !w.length ? "Snow on both sides, so 0 points: no edge here." : w.length === 9 ? "Everything is dark, left and right. Plus and minus cancel out: 0 points. Inside a dark patch there is no edge." : p === 3 && !m ? "<b>Snow on the left, dark on the right: 3 points.</b> A dark patch begins here." : m === 3 && !p ? "<b>Dark on the left, snow on the right: −3.</b> A dark patch ends here."
      : !p && !m ? "Only the middle is dark, and the empty fields there don't count: 0 points." : p === m ? "Left and right are equally dark, so plus and minus cancel out: 0 points." : p > m ? `The right side is darker than the left: ${pts(t)}.` : `The left side is darker than the right: ${pts(t)}.`;
  };
  const meansC = u => !u.w.length ? "All nine pixels are 0, so the total is 0 whatever the weights are." : u.w.length === 9 ? `All nine pixels are 1, so the total is the sum of all weights: ${u.plus} - ${u.minus} = ${u.total}.` : `${u.w.length === 1 ? "One pixel is 1 and meets" : `${Cap(NUM[u.w.length])} pixels are 1 and meet`} the ${u.w.length === 1 ? "weight" : "weights"} ${u.w.join(", ")}: total = ${u.total}.`;

  PLAY({
    id: "ml.cnn",
    name: ({ card, photo }) => card === "crow" ? { e: sum(photo.flat()) ? "One small card and a photo of snow: where did a crow step?" : "One small card and fresh snow: what will it find?", c: "One small kernel, the same weights everywhere" } : { e: "Another card: where does a dark patch begin and end?", c: "A kernel that finds edges" },
    story: ({ card, photo }) => card === "crow" ? { e: sum(photo.flat()) ? "The snow from above. Did a crow step on these dark squares, or is it only a puddle? Your small card shows a crow's foot." : "The snow from above, and nobody has stepped on it yet. Your small card shows what a crow's foot looks like.", c: "Convolution: a 3 x 3 kernel slides over a 6 x 6 image. Every place gives one number, and together they are the feature map." } : { e: "The same trick with another card. This one doesn't know crows: it compares its left side with its right side.", c: "The same convolution with other weights: -1 on the left, 0 in the middle, 1 on the right." },
    task: ({ card, photo }) => !sum(photo.flat()) ? { e: "Make your own photo: press squares to turn them dark, and see what the card gives for them.", c: "Draw your own image: press pixels to set them to 1, and see what the kernel gives for them." } : card === "crow" ? { e: "With Next, push the card over the photo and find the crow's foot. Then press squares to change it.", c: "With Next, slide the kernel over the image and find the pattern. Then press pixels to change it." } : { e: "Find out what this card gives points for. Then press squares to change the photo.", c: "Find out what this kernel responds to. Then press pixels to change the image." },
    press: { e: "Press a square of the photo: snow or dark. At the end, press a number to see where it comes from.", c: "Press a pixel to switch it. At the end, press a number to see the nine pixels it comes from." },
    watch: ({ card }) => card === "crow" ? { e: "How the points jump when the card moves on, and what a puddle gets.", c: "How the total jumps when the kernel moves on, and what an all-dark patch gets." } : { e: "What the card gives at the left side of the puddle, in the middle of it, and at the right side.", c: "What the kernel gives where a dark patch begins, inside it, and where it ends." },
    got: ({ card }) => card === "crow" ? { e: "One small card was enough, with the same nine fields at every place. A high number says: here it fits. The minus fields matter just as much, or a puddle would get as many points as a crow's foot.", c: "The same nine weights were enough for every place. A large value means: the pattern is here. The negative weights matter just as much, or a dark patch would get the same value as the pattern." } : { e: "Another card finds something else: high where a dark patch begins, below 0 where it ends, 0 inside it. And again, one small card was enough.", c: "Other weights find something else: positive where a dark patch begins, negative where it ends, 0 inside it. A layer has many kernels, and each makes its own feature map." },
    quiz: { q: { e: "The next photo is a hundred times as wide and as high. What do you need to search all of it?", c: "The image grows from 6 x 6 to 600 x 600. How many weights does the kernel need then?" },
      opts: [{ e: "The same small card", c: "9, as before" }, { e: "A card as big as the photo", c: "360,000, one for each pixel" }, { e: "One card for each place in it", c: "9 for each place in the image" }], a: 0,
      why: { e: "What you look for doesn't grow with the photo. You only lay the same card down more often.", c: "All places share the same weights, so their number doesn't depend on the size of the image. Only the work grows: there are more places." } },
    start: FIRST, keep: true,
    inputs: [
      { k: "card", n: { e: "The card", c: "kernel" }, t: "pick", opts: [["crow", { e: "Crow's foot", c: "Pattern" }], ["edge", { e: "Left and right", c: "Vertical edge" }]] },
      { k: "step", n: { e: "Push it by", c: "stride" }, t: "pick", num: true, opts: [[1, { e: "1 square", c: "1" }], [2, { e: "2 squares", c: "2" }], [3, { e: "3 squares", c: "3" }]] },
    ],
    fix(n, k) { if (k === "card" || k === "step") n.look = null; return n; },
    tries: [
      { n: { e: "The foot is somewhere else", c: "The pattern has moved" }, inp: { ...FIRST, photo: PHOTO.moved } },
      { n: { e: "The crow walks the other way", c: "The pattern upside down" }, inp: { ...FIRST, photo: PHOTO.back } },
      { n: { e: "Push it by 2 squares", c: "stride = 2" }, inp: { ...FIRST, step: 2 } },
      { n: { e: "Another card", c: "An edge kernel" }, inp: { ...FIRST, card: "edge", photo: PHOTO.pond } },
      { n: { e: "Fresh snow, for your own photo", c: "All pixels 0" }, inp: { ...FIRST, photo: SNOW } },
    ],
    random(r) {
      const to = n => Math.floor(r() * n), g = SNOW.map(x => x.slice()), card = r() < .75 ? "crow" : "edge", put = (rows, y, x) => rows.forEach((l, i) => l.forEach((v, j) => { if (y + i < N && x + j < N) g[y + i][x + j] = v; }));
      if (r() < .6) put([[1, 1, 1], [1, 1, 1], [1, 1, 1]].slice(0, 2 + to(2)), to(4), to(4)); if (r() < .8) put(CARDS.crow.map(l => l.map(v => v > 0 ? 1 : 0)), to(4), to(4)); if (r() < .3) put(PHOTO.back.slice(0, 3).map(l => l.slice(1, 4)), to(4), to(4));
      for (let k = to(4); k > 0; k--) g[to(N)][to(N)] = 1;
      return { card, step: r() < .75 ? 1 : 2 + to(2), photo: g, look: null };
    },
    hint: { e: "To draw a photo of your own, take the fresh snow first.", c: "To draw an image of your own, start with all pixels 0." },
    code: ({ card }) => `KERNEL = ${card === "crow" ? `[[ 1, -1,  1],
          [-1,  1, -1],
          [-1,  1, -1]]` : `[[-1,  0,  1],
          [-1,  0,  1],
          [-1,  0,  1]]`}      # the 9 weights

def one_place(image, kernel, r, c):
    k, total = len(kernel), 0
    for i in range(k):
        for j in range(k):
            pixel = image[r + i][c + j]
            total += pixel * kernel[i][j]
    return total

def conv2d(image, kernel, stride):
    n, k = len(image), len(kernel)
    places = range(0, n - k + 1, stride)
    out = []
    for r in places:
        row = []
        for c in places:      # always the same kernel
            row.append(one_place(image, kernel, r, c))
        out.append(row)
    return out`,
    run({ photo, card, step, look }, add) {
      const L = places(step), n = L.length, out = L.map(() => []), s = { u: null, at: null, out, end: false }, asked = {}, crow = card === "crow", push = step === 1 ? "one square" : `${step} squares`, dark = sum(photo.flat()), ONE = [19, 20, 6, 7, 8, 9, 10, 11], ENDS = [19, 21, 17, 22];
      const once = (k, q) => asked[k] ? null : (asked[k] = 1, q), stop = (y, x) => { s.u = under(photo, card, L[y], L[x]); s.at = [y, x]; return s.u; }, full = u => u.w.length === 9;
      const fullQ = u => once("full", { q: { e: "Now the card lies on a place where all nine squares are dark. How many points does it get?", c: "All nine pixels at this place are 1. What is the total?" }, opts: [{ e: "9: every square is dark", c: "9: every pixel counts" }, { e: `${PLUS[card]}: the plus fields count`, c: `${PLUS[card]}: the weights of 1 count` }, { e: `${em(u.total)}: plus and minus count`, c: `${u.total}: all the weights count` }], a: 2, why: crow ? { e: "Four fields say plus and five say minus: 4 − 5 = −1. Without the minus fields, a puddle would get 4 points, as many as a real crow's foot.", c: "The sum of all weights is 4 - 5 = -1. Without the negative weights it would be 4, and a dark patch would look as good as the pattern." } : { e: "Three fields say plus and three say minus: 3 − 3 = 0. Inside a dark patch there is no edge.", c: "The sum of all weights is 3 - 3 = 0, so a patch of one colour gives 0, dark or white." } });
      add(null, s, crow ? `Dark squares can be a crow's foot, a puddle or just dirt. Your card says what a crow's foot looks like: dark under every plus, and white snow under every minus. ${dark ? "Where on the photo does it fit?" : "There is only snow so far, so press squares and draw something."}` : "This card has minus fields on the left, plus fields on the right, and empty fields in the middle, which don't count. Where will it give many points?",
        `${co("image")} has 6 x 6 pixels: 1 is dark, 0 is white. The ${co("kernel")} has 9 weights. ${crow ? "1 means: this pixel should be dark. -1 means: this one should be white." : "The left column counts against, the right column counts for, the middle one not at all."}`);
      let was = null;
      L.forEach((c, x) => {
        const u = stop(0, x); out[0].push(u.total);
        let Q = null;
        if (!x) Q = once("size", { q: { e: `The photo is 6 squares wide, the card 3, and you push it by ${push}. How many places are there in one row?`, c: `The image is 6 wide, the kernel 3, the stride ${step}. How many numbers does one row of out get?` }, opts: step === 1 ? ["2", "4", "6"] : ["2", "3", "6"], a: step === 1 ? 1 : 0, why: { e: `The card has to lie on the photo completely. After the first place 3 squares are left. By ${step} each time, that's ${Math.floor(3 / step)} more: ${n} places.`, c: `The kernel has to fit completely: (6 - 3) // ${step} + 1 = ${n}. That's (n - k) // stride + 1.` } });
        else if (full(u)) Q = fullQ(u);
        else if (crow && was === 4 && u.total < 0) Q = once("shift", { q: { e: `4 points, it fits exactly. Now you push the card ${push} further. What happens to the points?`, c: `The total was 4. Now c grows by ${step}. What happens to the total?` }, opts: [{ e: "A bit less: it still fits a little", c: "A bit less: it still fits a little" }, { e: "Below 0: it doesn't fit any more", c: "Below 0: it doesn't fit any more" }, { e: "Still 4: the foot is still there", c: "Still 4: the pattern is still there" }], a: 1, why: { e: `${u.plus ? "Most of the dark squares" : "The dark squares"} lie under minus fields now. So a number doesn't say \"near a foot\", it says how well the card fits exactly here.`, c: `${u.plus ? "Most of the dark pixels" : "The dark pixels"} meet weights of -1 now. So each value says how well the pattern fits at exactly this place.` } });
        add(x ? ONE : [14, 15, 16, 17, 18, ...ONE], s, x ? `You push the card ${push} further. ${meansE(card, u)}` : `First place: the top left corner. A dark square under a plus gives 1 point, a dark one under a minus takes 1 away. ${meansE(card, u)}`, x ? `Now c = ${c}. ${meansC(u)}` : `r = 0 and c = 0. Each pixel is multiplied by the weight that lies on it, and the nine products are added up. ${meansC(u)}`, Q);
        was = u.total;
      });
      for (let y = 1; y < n; y++) {
        const all = L.map(c => under(photo, card, L[y], c)); out[y].push(...all.map(u => u.total));
        const puddle = asked.full ? -1 : all.findIndex(full), low = !crow && Math.min(...out[y]) === -3 && !asked.low && Math.max(...out[y]) === 3, x = puddle >= 0 ? puddle : low ? (asked.low = 1, out[y].indexOf(-3)) : out[y].indexOf(Math.max(...out[y])), u = stop(y, x), most = Math.max(...out[y]), ties = out[y].filter(v => v === most).length, special = puddle >= 0 || low;
        add([19, 21, 17, 18, ...ONE], s, `${y === n - 1 ? "The last row" : `Row ${y + 1}`}, still with the same card. ${special ? "Look at this place." : ties === n ? "Every place gets the same." : ties > 1 ? "This is one of the best places there." : "This is the best place there."} ${meansE(card, u)}`, `Row r = ${L[y]}: ${n} more numbers from the same 9 weights. ${special ? "Look at" : ties === n ? "They are all equal, for example" : ties > 1 ? "One of the largest is" : "The largest is"} ${co(`out[${y}][${x}]`)}. ${meansC(u)}`, puddle >= 0 ? fullQ(u) : null);
      }
      s.end = true; const [by, bx] = top(out), best = out[by][bx], hits = out.flat().filter(v => v === PLUS[card]).length, missed = crow && hits === 0 && step > 1 && sheetOf(photo, card, 1).flat().includes(4), okLook = look && out[look[0]] && out[look[0]][look[1]] !== undefined;
      if (okLook) {
        const u = stop(...look);
        add(ENDS, s, `This number comes from the nine squares under the card. The rest of the photo doesn't matter for it. ${meansE(card, u)}`, `${co(`out[${look[0]}][${look[1]}]`)} depends on these nine pixels only: they are its <b>receptive field</b>. ${meansC(u)}`);
        return out;
      }
      stop(by, bx);
      const ends = Math.min(...out.flat()) === -3, zeros = !crow && out.flat().every(v => v === 0), spot = `row ${by + 1}, place ${bx + 1}`, sizeC = `${co("out")} is ${n} x ${n}: (6 - 3) // ${step} + 1 = ${n} places each way. `, go = "Now press squares of the photo, or a number.";
      const E = !dark ? `Nothing but snow, so every number is 0. ${go}` : crow ? hits ? `<b>4 points at ${hits === 1 ? spot : `${hits} places`}:</b> exactly there the crow stepped. One card was enough, the same one at all ${n * n} places. ${go}` : missed ? `<b>The best is only ${em(best)}, and yet a crow stepped here.</b> The card jumps by ${step} squares and never lay exactly on the foot. Big steps save work, but you can miss something. ${go}` : best === 3 ? `<b>The best is 3 points: almost a crow's foot.</b> Only one square is wrong. So the points don't just say yes or no, they say how well the card fits. ${go}` : `<b>The best is only ${em(best)}</b>, so the card says: no crow's foot here. It only knows the foot as it's drawn. A foot that is turned or cut off gets few points. ${go}`
        : zeros ? `<b>Only zeros, although there are dark squares.</b> At every place, it's equally dark under the left and the right of the card, so plus and minus cancel out. One card can't see everything. That's why a network has many. ${go}` : `${best === 3 ? `<b>3 points: a dark patch begins there.</b>${ends ? " −3: there it ends." : ""}` : ends ? `<b>−3: a dark patch ends there.</b> The best is ${em(best)}, so none clearly begins.` : `<b>The best is ${em(best)}</b>, so there is no clear edge.`} Where left and right are equally dark, it's 0. So this card finds the left and right sides of anything dark, crow or not. ${go}`;
      const C = !dark ? `${sizeC}All pixels are 0, so every value is 0.` : crow ? hits ? `${sizeC}The largest value, 4, stands ${hits === 1 ? `at ${co(`out[${by}][${bx}]`)}` : `at ${hits} places`}: there the image looks like the kernel. All ${n * n} places shared the same 9 weights.` : missed ? `${sizeC}The largest value is only ${best}, though the pattern is in the image: with stride ${step} the kernel never lies exactly on it. A bigger stride saves work and loses detail.` : best === 3 ? `${sizeC}The largest value is 3, so ${co("image")} differs from the pattern by only one pixel there. A value says how well the pattern fits, not only yes or no.` : `${sizeC}The largest value is only ${best}, so the pattern isn't in the image, at least not this way up. A kernel doesn't recognise it turned round or cut off.`
        : zeros ? `${sizeC}Every value is 0, although the image isn't: at every place, the pixels under the left and the right column have the same sum. One kernel can't see everything, so a layer has many.` : `${sizeC}Large positive values stand where a dark patch begins, negative ones where it ends, 0 where nothing changes from left to right. All ${n * n} places shared the same 9 weights.`;
      add(ENDS, s, E, C);
      return out;
    },
    tap(k, s, inp) {
      const [y, x] = [+k[1], +k[2]];
      if (k[0] === "o") inp.look = [y, x]; else inp.photo[y][x] = 1 - inp.photo[y][x];
      return { inp };
    },
    draw(s, { inp: { photo, card, step }, code: C, end }) {
      const L = places(step), n = L.length, u = s.u, W = CARDS[card], Y0 = 20, X1 = 346 - n * A, SX = u ? 0 : 346 - 16 - 3 * A, SY = u ? Y0 : Y0 + 1.5 * A, sq = (x, y, w, h = w) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], top0 = Y0 + A;
      const shapes = [{ s: "text", k: "cp", x: 3 * A, y: 6, v: C ? "image" : "the photo" }];
      photo.forEach((row, y) => row.forEach((v, x) => shapes.push({ s: "poly", k: `p${y}${x}`, pts: sq(x * A, Y0 + y * A, A), fill: v ? "#2c4a66" : "#f4f8fb", line: "#b9c9d7", tap: `p${y}${x}`, lbl: C ? `image[${y}][${x}] is ${v}. Make it ${1 - v}` : `Photo, row ${y + 1}, square ${x + 1}: ${v ? "dark" : "snow"}. Make it ${v ? "snow" : "dark"}` })));
      // the card: on the photo, or beside it before the first step. A dark square under it gets a frame: for it, or against it
      const fx = u ? u.c * A : SX, fy = u ? Y0 + u.r * A : SY; if (!u) shapes.push({ s: "text", k: "cc", x: fx + 1.5 * A, y: fy - 14, v: C ? "kernel" : "your card" });
      W.forEach((row, i) => row.forEach((v, j) => {
        const x = fx + j * A, y = fy + i * A, on = u && photo[u.r + i][u.c + j], cx = x + A / 2, cy = y + A / 2, d = 6.5; if (!u) shapes.push({ s: "poly", k: `b${i}${j}`, pts: sq(x, y, A), fill: "#f4f8fb", line: "#b9c9d7" });
        if (on && v) shapes.push({ s: "poly", k: `h${i}${j}`, pts: [...sq(x + 4, y + 4, A - 8), [x + 4, y + 4]], open: true, cls: v > 0 ? "ok" : "bad" });
        shapes.push({ s: "poly", k: `s${i}${j}`, open: true, cls: "on", line: on ? "#ffffff" : "#1f3a54", pts: v > 0 ? [[cx - d, cy], [cx + d, cy], [cx, cy], [cx, cy - d], [cx, cy + d]] : v < 0 ? [[cx - d, cy], [cx + d, cy]] : [[cx - 1.2, cy], [cx + 1.2, cy]] });
      }));
      shapes.push({ s: "poly", k: "frame", open: true, cls: "on", pts: [...sq(fx, fy, 3 * A), [fx, fy]] });
      if (u) {
        shapes.push({ s: "text", k: "co", x: X1 + n * A / 2, y: top0 - 14, v: C ? "out" : "the points" }); const best = Math.max(...s.out.flat()), frames = [];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const v = s.out[y] && s.out[y][x], here = s.at[0] === y && s.at[1] === x, X = X1 + x * A, Y = top0 + y * A;
          shapes.push({ s: "poly", k: `o${y}${x}`, pts: sq(X, Y, A), fill: v > 0 ? "var(--acsoft)" : undefined, ...(end && v !== undefined ? { tap: `o${y}${x}`, lbl: C ? `out[${y}][${x}] = ${v}. Show its nine pixels` : `Row ${y + 1}, place ${x + 1}: ${pts(v)}. Show where it comes from` } : {}) });
          if (v !== undefined) shapes.push({ s: "text", k: `v${y}${x}`, x: X + A / 2, y: Y + A / 2, v: C ? v : em(v) });
          if (here) frames.push({ s: "poly", k: "here", open: true, cls: "on", pts: [...sq(X, Y, A), [X, Y]] }); else if (end && v === best && v === PLUS[card]) frames.push({ s: "poly", k: `t${y}${x}`, open: true, cls: "ok", pts: [...sq(X + 2, Y + 2, A - 4), [X + 2, Y + 2]] });
        }
        shapes.push(...frames);
      }
      return [
        { t: "scene", x: [0, 346], y: [0, 222], h: 236, down: true, shapes, can: C ? "Press a pixel, or at the end a number" : "Press the photo, or at the end a number", alt: C ? "The image with the kernel on it, and the feature map" : "The photo of the snow with the card on it, and the sheet with the points" },
        u ? { t: "vars", items: C ? [["r", u.r], ["c", u.c], ["total", u.total, "on"]] : [["Dark at plus", u.plus], ["at minus", u.minus], ["Points", em(u.total), "on"]] } : null,
      ];
    },
    goals: [
      { n: { e: "Turn the puddle into a second crow's foot, only by making dark squares white", c: "Only by setting pixels to 0: make the value 4 appear in two places" }, ok: x => x.end && x.inp.card === "crow" && x.result.flat().filter(v => v === 4).length > 1 && [PHOTO.start, PHOTO.moved].some(p => x.inp.photo.every((r, y) => r.every((v, i) => v <= p[y][i]))), by: { inp: { ...FIRST, photo: P(".#.#..", "..#...", "..#...", "...#.#", "....#.", "....#.") } } },
      { n: { e: "Push the crow card by 2 squares each time and still get 4 points somewhere", c: "stride = 2 and the pattern kernel: get a 4 all the same" }, ok: x => x.end && x.inp.card === "crow" && x.inp.step === 2 && x.result.flat().includes(4), by: { inp: { ...FIRST, step: 2, photo: P("..#.#.", "...#..", "...#..", "...###", "...###", "...###") } } },
      { n: { e: "Take the card for left and right: get only zeros, though the photo has dark squares", c: "Edge kernel: get nothing but zeros from an image that isn't all 0" }, ok: x => x.end && x.inp.card === "edge" && x.inp.photo.flat().includes(1) && x.result.flat().every(v => v === 0), by: { inp: { ...FIRST, card: "edge", photo: P("......", "......", "######", "......", "......", "......") } } },
    ],
    think: ["Looking for something that can be anywhere? Make one small test for it, and use the same test everywhere.", "Say what must be there, and also <b>what must not be there</b>. Without the minus fields, any dark patch would pass as a crow's foot.", "Before you start, count the places: size minus card, divided by the step and rounded down, plus 1."],
    life: ["To mark a test with boxes to tick, a teacher can lay a sheet with holes on it: the same sheet for every pupil.", "Blur and sharpen in a photo program work with such a small card of numbers, pushed over the whole picture.", "A network for photos has many cards. The first ones find edges, and the next layer lays its cards on their sheets and finds shapes."],
    map: [["The photo, dark or snow", "<code>image</code>, the pixels 1 and 0"], ["The card with plus and minus", "The kernel, 9 weights"], ["The points at one place", "<code>total</code>, one output value"], ["The sheet with all the points", "The feature map <code>out</code>"], ["One card for every place", "Weight sharing"], ["How far you push it", "<code>stride</code>"], ["The nine squares under the card", "The receptive field of one value"]],
    limit: "These cards were made by hand, and a real crow's foot has one more toe in the middle. A network starts with random numbers on its cards and improves them in training. Its photos have many shades and colours, so its numbers usually change more gently than these. For a colour photo, a card has nine numbers for each of the three colours, and usually one more that is added at the end, the bias. Many layers also put a border of zeros around the image (padding). Then the card can stick out over the edge, and the sheet with the points can stay as big as the photo.",
    py: ({ photo, step }) => `conv2d(${JSON.stringify(photo)}, KERNEL, ${step})`,
  });
})();
// ==== ml.rnn ====
// Recurrent networks: every tune heard on the way home takes the same share of a head of fixed size, so the first one fades, unless covered ears (a closed gate) keep the others out.
(() => {
  const co = t => `<code>${t}</code>`, NUM = ["no", "one", "two", "three", "four", "five", "six", "seven"], TIMES = ["never", "once", "twice", "three times", "four times", "five times", "six times", "seven times"], pct = v => String(Math.round(100 * v)), dec = v => String(+v.toFixed(2));
  // the tunes on the way (everyday) and the nouns of a sentence (code): number 0 is the one that matters
  const T = [
    { n: "lesson", pic: "music", hum: "your tune", the: "your tune" },
    { n: "bells", pic: "bell", hum: "the tune of the church bells", the: "the bells", The: "The bells", now: "Church bells ring.", again: "The bells again.", of: "them", its: "Their", go: "go", take: "They take", fill: "fill", have: "have" },
    { n: "van", pic: "icecream", hum: "the tune of the ice cream van", the: "the van", The: "The van", now: "The ice cream van plays its tune.", again: "The ice cream van again.", of: "it", its: "Its", go: "goes", take: "It takes", fill: "fills", have: "has" },
    { n: "car", pic: "car", hum: "the music from the car", the: "the car", The: "The car", now: "A car drives past with loud music.", again: "The loud car again.", of: "it", its: "Its", go: "goes", take: "It takes", fill: "fills", have: "has" },
  ];
  const NOUN = ["keys", "man", "door", "car"], NPIC = ["key", "man", "door", "car"], q = j => `"${NOUN[j]}"`, SHARE = { 10: "a tenth", 25: "a quarter", 50: "half" };
  const FIRST = { way: [1, 2, 3, 1, 2, 3, 1], stops: 5, share: 25, closed: [] }, best = h => h.indexOf(Math.max(...h));
  const COL = ["color-mix(in srgb, var(--p3) 42%, var(--card))", "color-mix(in srgb, var(--p4) 34%, var(--card))", "color-mix(in srgb, var(--p2) 34%, var(--card))", "color-mix(in srgb, var(--ok) 26%, var(--card))"], BAND = "color-mix(in srgb, var(--p3) 16%, var(--soft))";

  PLAY({
    id: "ml.rnn",
    name: { e: "A tune in your head. Is it still there at home?", c: "One h for all the words: what is left of the first?" },
    story: { e: "You leave your music lesson with a new tune in your head. The paper to write it down is at home, and the way there is noisy.", c: "A plain RNN reads a sentence, here only its nouns. Its hidden state h must hold on to the first one until the verb comes." },
    task: { e: "Walk home and see what's left of your tune. Then cover your ears at some stops and bring it home.", c: "Read the nouns one by one. Then close the gate at some of them, so that \"keys\" keeps the largest number in h." },
    press: { e: "Press a stop: you cover your ears there, and its tune can't get in. Press it again to listen.", c: "Press a word to close its gate: then it isn't written into h. Press it again to open the gate." },
    watch: { e: "The part at the bottom: how your tune shrinks from stop to stop, and which part is the biggest at home.", c: "The part at the bottom: how \"keys\" shrinks from word to word, and which part is the largest at the end." },
    got: { e: "Every tune you let in takes the same share, and all the older ones shrink to make room. That helps new tunes and those that come often, not the one that matters. Where you cover your ears, nothing is lost.", c: "One rule for every word: all of h shrinks by the same factor, then the new word gets its share. After many words, little is left of the first one, and the gradient fades in the same way. A closed gate loses nothing." },
    quiz: { q: { e: "Why does your tune last longer when you cover your ears at a stop?", c: "Why does h remember a word longer when a gate is closed?" },
      opts: [{ e: "Nothing new gets in, so nothing has to go", c: "Nothing is written, so nothing is overwritten" }, { e: "It makes more room in your head", c: "It gives h more numbers" }, { e: "You practise the old tune once more", c: "The old word is read once more" }], a: 0,
      why: { e: "Your head is as big as before. You only choose what may come in. That's how networks with gates remember better: not with more room, but by choosing.", c: "h has the same size as before. The gate only decides what may come in. An LSTM learns that decision from examples, and that's why it remembers longer than a plain RNN." } },
    start: FIRST, keep: true,
    inputs: [
      { k: "stops", n: { e: "Stops on the way", c: "len(words)" }, t: "range", min: 3, max: 7 },
      { k: "share", n: { e: "A new tune takes", c: "share" }, t: "pick", num: true, opts: [[10, { e: "a tenth", c: "0.1" }], [25, { e: "a quarter", c: "0.25" }], [50, { e: "half", c: "0.5" }]] },
    ],
    fix(n) { n.closed = n.closed.filter(t => t < n.stops); return n; },
    tries: [
      { n: { e: "Cover your ears at the last stop", c: "Close the last gate" }, inp: { ...FIRST, closed: [4] } },
      { n: { e: "Only three stops", c: "Only three more nouns" }, inp: { ...FIRST, stops: 3 } },
      { n: { e: "A new tune takes only a tenth", c: "share = 0.1" }, inp: { ...FIRST, share: 10 } },
      { n: { e: "A new tune takes half", c: "share = 0.5" }, inp: { ...FIRST, share: 50 } },
      { n: { e: "Ears covered all the way", c: "All gates closed" }, inp: { ...FIRST, closed: [0, 1, 2, 3, 4] } },
    ],
    random(r) {
      const to = n => Math.floor(r() * n), way = []; while (way.length < 7) { const j = 1 + to(3); if (j !== way[way.length - 1] || r() < .15) way.push(j); }
      const stops = 4 + to(4), closed = []; for (let k = to(4); k > 0; k--) { const t = to(stops); if (!closed.includes(t)) closed.push(t); }
      return { way, stops, share: r() < .7 ? 25 : r() < .5 ? 10 : 50, closed: closed.sort() };
    },
    hint: { e: "A small share keeps old tunes longer, but a new one hardly gets in. Try a tenth, then half.", c: "share is one number here. A real RNN has whole matrices of learned weights instead." },
    code: `NOUNS = ["keys", "man", "door", "car"]

def step(h, word, gate):
    h = [(1 - gate) * old for old in h]  # the past shrinks
    h[NOUNS.index(word)] += gate         # the new one gets in
    return h

def read(words, share, closed):
    h = [1.0, 0.0, 0.0, 0.0]             # "keys" is read
    for t, word in enumerate(words):
        gate = 0.0 if t in closed else share
        h = step(h, word, gate)
    return h

def verb(h):
    return "are" if h[0] == max(h) else "is"`,
    run({ way, stops, share, closed }, add) {
      const sh = share / 100, k1 = dec(1 - sh), SH = SHARE[share], s = { hist: [[1, 0, 0, 0]], t: -1, room: false }; let h = s.hist[0], open = 0, shut = 0;
      const isStart = stops === 5 && way.every((w, i) => w === FIRST.way[i]), left = v => `${pct(v)} ${pct(v) === "1" ? "is" : "are"} left`;
      add([9], s, "The new tune fills your whole head: 100 of 100. But at every stop on your way there is something else to hear. How much of your tune will get home?",
        `${isStart ? `"The keys that the man next door left in the car when the man shut the door ..." ` : ""}${co("h")} has one number for each noun. "keys" has been read, so its number is 1. At the end comes the verb: "are" or "is"?`);
      for (let t = 0; t < stops; t++) {
        const j = way[t], S = T[j], many = j === 1, g = closed.includes(t) ? 0 : sh, was = h, lead = best(was), small = was[j] * (1 - g), others = was.map((v, k) => k && v > 0 ? k : 0).filter(Boolean), last = t === stops - 1;
        h = was.map(v => (1 - g) * v); const room = h.slice(); h[j] += g; s.t = t; const now = best(h);
        if (!g) {
          s.hist.push(h); shut++;
          const Q = shut === 1 && others.length ? { q: { e: `Now you cover your ears, so ${S.the} can't get in. What happens to the tunes that are already in your head?`, c: `The gate is closed at ${q(j)}: gate = 0.0. What happens to the numbers in h?` },
            opts: [{ e: "They all stay as they are", c: "They all stay as they are" }, { e: "Yours stays, the others fade", c: "\"keys\" stays, the others shrink" }, { e: "They all fade a little", c: "They all become 0" }], a: 0,
            why: { e: "Nothing new gets in, so nothing has to make room. That protects your tune, but the others in your head just as much.", c: "1 - gate is 1.0, so nothing shrinks, and 0.0 is added. This one gate stands for the whole h. A real LSTM gates each number in its memory separately, so it can keep some and drop others." } } : null;
          add([10, 11, 12, 4, 5, 6], s, shut === 1 ? `Here you cover your ears. ${S.The} ${many ? "don't" : "doesn't"} get in, so nothing has to make room: everything in your head stays exactly as it was.` : `${S.The} ${many ? "don't" : "doesn't"} get in either, so again nothing is lost. Your tune still has ${pct(h[0])}.`,
            shut === 1 ? `The gate is closed: ${co("gate")} is 0.0, so ${co("step()")} multiplies by 1.0 and adds 0.0, and h doesn't change. An LSTM or a GRU works out such gates for every word by itself.` : `The gate is closed for ${q(j)} too: ${co("gate")} is 0.0. Nothing is written, nothing is lost. "keys" still has ${dec(h[0])}.`, Q);
          continue;
        }
        open++;
        if (open === 1) {
          s.hist.push(room); s.room = true;
          add([10, 11, 12, 4], s, `${S.now} Your head doesn't grow, so your tune has to make room. Every new tune takes ${SH} of what's there: now ${share} of 100 are free.`,
            `${co("step()")} first multiplies every number in h by ${co("1 - gate")}. "keys" shrinks from 1 to ${dec(room[0])}, and ${dec(sh)} is free for the new word.`);
          s.hist[t + 1] = h; s.room = false;
          add([5, 6], s, `${S.The} ${S.fill} the free ${share}. Now your head is exactly full again. It always is: only the mix changes.`,
            `${q(j)} gets the value of ${co("gate")}, ${dec(sh)}, and h adds up to 1 again. In the usual formula h = f(W·x + U·h), ${dec(sh)} plays the role of W, and ${k1} the role of U.`);
          continue;
        }
        s.hist.push(h);
        let Q = null;
        if (open === 2 && !last) {
          const p = Math.round(100 * was[0]);
          Q = { q: { e: `${(small > 0 ? S.again : S.now).slice(0, -1)}, and ${S.take.toLowerCase()} ${SH} too. Your tune has ${p} now. How much will it have then?`, c: `"keys" is ${dec(was[0])} now. What is it after the next step, again with gate = ${dec(sh)}?` },
            opts: [{ e: String(p - share), c: dec(was[0] - sh) }, { e: pct(h[0]), c: dec(h[0]) }, { e: String(p), c: dec(was[0]) }], a: 1,
            why: { e: `It loses ${SH} of what it still has, and that's ${SH} of ${p}. The rest of the room comes from ${others.map(k => T[k].the).join(" and ")}.`, c: `step() multiplies, it doesn't take away a fixed amount: ${dec(was[0])} * ${k1} = ${+(was[0] * (1 - sh)).toFixed(4)}.` } };
        } else if (last && open > 2) {
          const L = h.map((v, k) => v > 0 ? k : -1).filter(k => k >= 0), two = small > 0;
          Q = { q: { e: `The last stop: ${two ? `${S.the} again` : S.now[0].toLowerCase() + S.now.slice(1, -1)}. Which tune is the strongest in your head after it?`, c: `The last word is ${q(j)}${two ? " again" : ""}. Which number in h is the largest after it?` },
            opts: L.map(k => ({ e: k ? T[k].The : "Your tune", c: q(k) })), a: L.indexOf(now),
            why: now === j ? { e: `The others only shrink, but ${S.the} ${many ? "get" : "gets"} ${share}${two ? " more" : ""}. And nothing has come after ${S.of} that would push ${S.of} out: the newest tune always has that advantage.`, c: `All the others are only multiplied by ${k1}. ${q(j)} gets ${dec(sh)} on top, and no later word has made it shrink yet: the newest word always has that advantage.` }
              : now === 0 ? { e: `Your tune shrinks once more, but it began with 100, and ${pct(h[0])} are still there. ${S.The} ${many ? "get" : "gets"} only ${share}${two ? ` on top of ${pct(small)}` : ""}.`, c: `"keys" began with 1 and still has ${dec(h[0])}. ${q(j)} gets only ${dec(sh)}${two ? ` on top of ${dec(small)}` : ""}.` }
                : { e: `${T[now].The} ${now === 1 ? "were" : "was"} already in your head, and ${pct(h[now])} are left of ${T[now].of}. ${S.The} ${S.have} ${pct(h[j])} now, and your tune has ${pct(h[0])}.`, c: `${q(now)} was in h before, and ${dec(h[now])} is left of it. ${q(j)} has ${dec(h[j])} now, and "keys" has ${dec(h[0])}.` } };
        }
        // who leads after this stop? Only the tune that has just come in can overtake
        const wasSmall = small > 0 && was.every((v, k) => k === j || !v || v > was[j]);
        const leadE = now === j && lead === 0 ? ` That's more than your tune has: ${pct(h[0])}.` : now === j && lead !== j ? wasSmall ? ` The smallest part has become the biggest. Your tune is down to ${pct(h[0])}.` : ` Now ${S.the} ${many ? "are" : "is"} the strongest, and your tune is down to ${pct(h[0])}.` : ` Your tune is down to ${pct(h[0])}${now === 0 ? ", and still the strongest" : ""}.${now && now !== j ? ` The strongest is still ${T[now].the}.` : ""}`;
        const leadC = now === j && lead === 0 ? ` That beats "keys" with ${dec(h[0])}: from now on ${co("verb(h)")} says "is".` : now === j && lead !== j ? wasSmall ? ` The smallest number has become the largest. "keys" is down to ${dec(h[0])}.` : ` Now ${q(j)} has the largest number, and "keys" is down to ${dec(h[0])}.` : ` "keys" is down to ${dec(h[0])}${now === 0 ? ", still the largest" : ""}.${now && now !== j ? ` The largest is still ${q(now)}.` : ""}`;
        const E = small > 0 ? `${S.again} ${S.its} ${pct(was[j])} shrink to ${pct(small)} like everything else, and ${share} are added: ${pct(h[j])}.${leadE}`
          : open === 2 ? `${S.now} ${S.take} ${SH} of everything in your head, not only of your tune: that goes down to ${pct(h[0])}, and ${others.map(k => `${T[k].the} ${T[k].go} down to ${pct(h[k])}`).join(", ")}.`
            : open === 3 && now !== j ? `${S.now} The same rule again: ${SH} of everything has to go. Your tune has ${pct(h[0])} now. It loses less each time, because ${SH} of less is less.`
              : `${S.now} ${S.take} ${SH} of everything again, so ${S.the} ${S.have} ${share} now.${leadE}`;
        const C = small > 0 ? `${q(j)} once more: its ${dec(was[j])} shrinks to ${dec(small)}, plus ${dec(sh)} makes ${dec(h[j])}.${leadC}`
          : open === 2 ? `The next word, but the same two lines and the same ${co("share")}: an RNN doesn't have separate weights for each word. Every number shrinks: "keys" to ${dec(h[0])}, ${others.map(k => `${q(k)} to ${dec(h[k])}`).join(", ")}.`
            : open === 3 && now !== j ? `"keys" has shrunk three times: ${co(`${k1}\u00a0**\u00a03`)} = ${dec(h[0])}. On the way back, each of these steps multiplies the gradient by ${k1} too. That's why it vanishes over many words.`
              : `The same rule: ${q(j)} gets ${dec(sh)}, all the others are multiplied by ${k1}.${leadC}`;
        add([10, 11, 12, 4, 5, 6], s, E, C, Q);
      }
      s.t = stops; const w = best(h), tie = w === 0 && h.some((v, k) => k && v === h[0]), k = tie ? h.findIndex((v, i) => i && v === h[0]) : w, v = w === 0 ? "are" : "is";
      const E = w ? `At home you take paper and pencil, but you hum ${T[w].hum}. Your tune had to make room ${TIMES[open]}, and only ${left(h[0])}. Every tune you let in took the same share, whether it mattered or not. ${shut ? "Where else could you cover your ears?" : "Now you choose: press a stop to cover your ears."}`
        : !open ? `At home your whole tune is still there: 100 of 100. Nothing got in, so nothing was lost. But if you had heard something important on the way, you would have missed it too.`
          : tie ? `At home you hum your tune, but only just: ${T[k].the} ${T[k].have} ${pct(h[k])} of 100 as well. One more stop with open ears, and your tune loses.`
            : `At home you hum your tune and write it down. ${pct(h[0])} of 100 are left, more than of any other. ${shut ? `At ${NUM[shut]} ${shut === 1 ? "stop" : "stops"} it lost nothing, because you covered your ears.` : share === 10 ? "Each stop took only a tenth. The price: a new tune hardly gets in, even if it matters." : `Your tune had to make room only ${TIMES[open]}. Every further stop would take ${SH} again.`}`;
      const C = w ? `${co("verb(h)")} sees only the last h. The largest number belongs to ${q(w)} (${dec(h[w])}), so it says "is". That's wrong: the verb belongs to "keys", so it has to be "are". Every word that got in took the same share, whether it mattered or not.${share === 25 ? ` After 50 words, only ${((1 - sh) ** 50).toFixed(7)} of "keys" would be left.` : ""}`
        : !open ? `h was handed on ${TIMES[stops]} without a change, so ${co("verb(h)")} says "are". But h knows nothing about the other words: a gate that is always closed learns nothing new.`
          : tie ? `"keys" and ${q(k)} both have ${dec(h[0])}. ${co("h[0] == max(h)")} is still true, so ${co("verb(h)")} says "are", but only just.`
            : `The largest number still belongs to "keys" (${dec(h[0])}), so ${co("verb(h)")} says "are": right. ${shut ? `At ${NUM[shut]} ${shut === 1 ? "word" : "words"} the gate was closed, and h was handed on unchanged.` : share === 10 ? "A small share makes the memory last longer. The price: a new word gets only 0.1, even if it matters." : `With only ${NUM[open]} words, ${co(`${k1}\u00a0**\u00a0${open}`)} = ${dec(h[0])} is left. Every further word multiplies it by ${k1} again.`}`;
      add([10, 13, 16], s, E, C);
      return [h, v];
    },
    tap(k, s, inp) {
      const t = +k.slice(1); inp.closed = inp.closed.includes(t) ? inp.closed.filter(x => x !== t) : [...inp.closed, t].sort();
      return { inp };
    },
    draw(s, { inp: { way, stops: n, share, closed }, code: C, end }) {
      const HW = 72, W = Math.min(54, (346 - HW) / (n + 1)), X0 = (346 - HW - W * (n + 1)) / 2, cx = i => X0 + W * (i + .5), bw = W - (n > 5 ? 4 : 7), GY = 55, GH = 33, TOP = 94, BH = 136, BOT = TOP + BH, PZ = W < 44 ? 21 : 27, HX = X0 + W * (n + 1) + 47;
      const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], line = (x, y, w, h) => [...box(x, y, w, h), [x, y]], at = Math.min(s.t + 1, n), small = (k, x, y, v) => ({ s: "dot", k, r: .1, x, y: y + 5, v, fill: "transparent", line: "transparent" });
      // the road home, and what the columns are
      const shapes = C ? [small("cap1", cx(0), GY + 14, "gate →"), small("cap2", cx(0), GY + 27, "h ↓")] : [{ s: "line", k: "road", a: [cx(0) - bw / 2, BOT + 36], b: [HX + 20, BOT + 36] }, small("cap1", cx(0), GY + 14, "in your"), small("cap2", cx(0), GY + 27, "head:")];
      for (let i = 0; i <= n; i++) {
        const x = cx(i), j = i ? way[i - 1] : 0, shut = i > 0 && closed.includes(i - 1), here = i === at && !end, h = s.hist[i], key = `s${i - 1}`;
        const lbl = C ? `words[${i - 1}] is "${NOUN[j]}", the gate is ${shut ? "closed. Open it" : "open. Close it"}` : `Stop ${i}, ${T[j].the}: ${shut ? "your ears are covered. Listen" : "you listen. Cover your ears"}`;
        shapes.push({ s: "pic", k: `p${i}`, pic: C ? NPIC[j] : T[j].pic, x, y: 14, r: PZ, v: C ? NOUN[j] : T[j].n, cls: shut ? "dim" : here ? "on" : i ? "" : "seen", ...(i ? { tap: key, lbl } : {}) });
        if (i) {
          shapes.push({ s: "poly", k: `g${i}`, pts: box(x - bw / 2, GY, bw, GH), cls: here ? "on" : "", tap: key, lbl });
          shapes.push(shut && !C ? { s: "pic", k: `gt${i}`, pic: "hand", x, y: GY + GH / 2, r: 20 } : { s: "text", k: `gv${i}`, x, y: GY + GH / 2, v: C ? shut ? "0.0" : dec(share / 100) : `+${share}` });
        }
        if (!h) continue;
        // the head after this stop: your tune at the bottom, the others on top of it
        if (i) { const a = s.hist[i - 1][0] * BH, b = h[0] * BH; shapes.push({ s: "poly", k: `b${i}`, pts: [[cx(i - 1) + bw / 2 + 1, BOT - a], [x - bw / 2 - 1, BOT - b], [x - bw / 2 - 1, BOT], [cx(i - 1) + bw / 2 + 1, BOT]], fill: BAND, line: "transparent" }, { s: "poly", k: `c${i}`, pts: box(x - bw / 2, TOP, bw, BH), tap: key, lbl }); }
        let y = BOT; const L = [];
        h.forEach((v, k) => { if (v <= 0) return; const d = v * BH; y -= d; L.push([k, v, y, d]); shapes.push({ s: "poly", k: `l${i}-${k}`, pts: box(x - bw / 2, y, bw, d), fill: COL[k], line: "var(--inbd)" }); });
        if (i === at && s.room && y - TOP > 13) shapes.push({ s: "text", k: "free", x, y: (y + TOP) / 2, v: C ? dec(1 - h[0]) : "free" });
        for (const [k, v, top, d] of L) if ((k === 0 || i === at) && d >= 13) shapes.push({ s: "text", k: `n${i}-${k}`, x, y: top + d / 2, v: C ? dec(v) : pct(v) });
        if (i !== at) continue;
        const win = best(h); if (end) { const e = L.find(r => r[0] === win); shapes.push({ s: "poly", k: "win", open: true, cls: win ? "bad" : "ok", pts: line(x - bw / 2, e[2], bw, e[3]) }); } else shapes.push({ s: "poly", k: "here", open: true, cls: "on", pts: line(x - bw / 2, TOP, bw, BH) });
        for (const [k, , top, d] of L) if (d >= 14) shapes.push({ s: "pic", k: `m${k}`, pic: C ? NPIC[k] : T[k].pic, x: x + bw / 2 + 11, y: top + d / 2, r: 16 });
      }
      if (C) for (let i = 1; i <= n; i++) shapes.push(small(`t${i}`, cx(i), BOT + 14, `t = ${i - 1}`)); else shapes.push({ s: "pic", k: "you", pic: "child", x: s.t === n ? HX - 34 : cx(at), y: BOT + 20, r: 30 }, { s: "pic", k: "house", pic: "house", x: HX, y: BOT + 17, r: 36 }, small("home", HX, BOT - 12, "home"));
      if (end) { const w = best(s.hist[n]); shapes.push(small("say", HX, TOP + 10, C ? "verb(h)" : "you hum")); shapes.push(C ? { s: "poly", k: "vb", pts: box(HX - 20, TOP + 22, 40, 34), cls: w ? "bad" : "ok" } : { s: "pic", k: "hum", pic: T[w].pic, x: HX, y: TOP + 42, r: 28, cls: w ? "bad" : "ok", v: w ? T[w].n : "your tune" }); if (C) shapes.push({ s: "text", k: "vt", x: HX, y: TOP + 39, v: w ? "is" : "are" }); }
      return [
        { t: "scene", x: [0, 346], y: [0, C ? 250 : 268], h: C ? 264 : 282, down: true, shapes, can: C ? "Press a word to close its gate" : "Press a stop to cover your ears there", alt: C ? "The words in a row, and under each word the hidden state h after it" : "The way home with its stops, and under each stop what is in your head after it" },
        C ? { t: "vars", items: [["h", `[${s.hist[at].map(v => v.toFixed(2)).join(", ")}]`, "on"], ...(s.t >= 0 && s.t < n ? [["gate", closed.includes(s.t) ? "0.0" : dec(share / 100)]] : [])] } : null,
      ];
    },
    goals: [
      { n: { e: "Five stops, a quarter for every tune: bring yours home and cover your ears at only one stop", c: "Five words, share = 0.25: close only one gate, and verb(h) still says \"are\"" }, ok: x => x.end && x.inp.stops >= 5 && x.inp.share >= 25 && x.inp.closed.length === 1 && x.result[1] === "are", by: { inp: { ...FIRST, closed: [1] } } },
      { n: { e: "Seven stops, and your ears stay open all the way: bring your tune home all the same", c: "Seven words, all gates open: get verb(h) to say \"are\" all the same" }, ok: x => x.end && x.inp.stops === 7 && !x.inp.closed.length && x.result[1] === "are", by: { inp: { ...FIRST, stops: 7, share: 10 } } },
      { n: { e: "Bring home two tunes, yours and the van's: at least 40 of 100 for each", c: "Get two numbers in h to 0.4 or more: \"keys\" and \"door\"" }, ok: x => x.end && x.result[0][0] >= .4 && x.result[0][2] >= .4, by: { inp: { ...FIRST, closed: [0, 2, 3] } } },
    ],
    think: ["A memory of fixed size gives something up for everything that comes in. So don't only ask how big it is. Ask what may come in.", "Small losses add up. Keep three quarters, five times in a row, and less than a quarter is left.", "Or don't rely on such a memory at all: record everything and look back at the end. That's the way of a Transformer. Nothing fades, but with every word there is more to look through."],
    life: ["You repeat a phone number in your head, somebody asks you what time it is, and the number is gone.", "If a mark for the whole year came only from a teacher's memory, the last weeks would count the most. That's why marks are written down.", "The load average of a Linux computer is such a mix too: at every measurement the old value shrinks a little, and a share of the new one is added."],
    map: [["Your head, always the same size", "The hidden state <code>h</code>: always four numbers here"], ["A tune on the way", "The next <code>word</code>"], ["The share a new tune gets", "<code>share</code>, in the role of the weights W"], ["What stays of the older ones", "<code>1 - share</code>, in the role of the weights U"], ["The same rule at every stop", "One <code>step()</code> with the same weights for every word"], ["Covering your ears", "A closed gate: <code>gate</code> is 0.0, so all of the old <code>h</code> stays. In the worked example that's <code>keep</code> = 1"], ["What you hum at home", "<code>verb(h)</code>: the answer comes from the last <code>h</code> only"]],
    limit: "The shares are invented, and a real head isn't so regular. The numbers are rounded, so a full head can seem to add up to 99 or 101. A real hidden state has many more numbers. They rarely stand for one single word each, and they don't have to add up to 1. A real RNN reads every word, not only the nouns. This small model leaves out the function tanh, and it starts with the first word already stored. You set the gates here. Networks with gates work them out for every word and for every number in their memory, and learn from examples how to do that. And here one gate does two jobs: it lets the new in and makes the old shrink. A GRU works like that too. An LSTM has a separate gate for each of the two jobs.",
    py: ({ way, stops, share, closed }) => `h = read(${JSON.stringify(way.slice(0, stops).map(j => NOUN[j]))}, ${share / 100}, ${JSON.stringify(closed)})\nRESULT = [h, verb(h)]`, tol: 1e-9,
  });
})();
// ==== ml.metrics ====
// One round of hide and seek, four piles, and three different shares of them: why "right about most bushes" says nothing, and what precision and recall count instead.
(() => {
  const c = t => `<code>${t}</code>`, MAX = 10, W = 7, TREE = 10, PARK = [20, 100, 1000];
  // how much each of the 20 bushes shakes, row by row, and where children hide, in the order in which they join the game
  const SHAKE = [3, 6, 4, 0, 8, 1, 5, 0, 7, 2, 4, 9, 0, 5, 2, 0, 3, 5, 1, 7], SPOTS = [11, 1, 17, 14, 10, 7, 4, 16], GAME = { limit: 5, park: 20, n: 4, shake: SHAKE, spots: SPOTS };
  const PHASE = ["start", "run", "tp", "fp", "fn", "tn", "acc", "lazy", "prec", "rec", "f1", "end"];
  const sc = L => (L / 10).toFixed(1), num = v => String(+v.toFixed(v < .1 ? 3 : 2)), per = v => v < .01 ? +(100 * v).toFixed(1) : Math.round(100 * v), big = n => n > 999 ? "1,000" : String(n), pc = (a, b) => { const v = b ? 100 * a / b : 0; return `${b > 999 ? +v.toFixed(1) : Math.round(v)}%`; };
  const kidsOf = inp => inp.spots.slice(0, inp.n), kid = n => n === 1 ? "one child" : `${n} children`, runsOf = n => n === 1 ? "one run" : `${big(n)} runs`, up = t => t[0].toUpperCase() + t.slice(1), only = x => (x < 6 ? "only " : "") + x, lowest = inp => Math.min(...kidsOf(inp).map(i => inp.shake[i]));
  // the four piles for a limit: the extra bushes of a bigger park don't move, and nobody is there
  function count(inp, L = inp.limit) {
    const K = kidsOf(inp), extra = inp.park - inp.shake.length, tp = K.filter(i => inp.shake[i] >= L).length, runs = inp.shake.filter(x => x >= L).length + (L <= 0 ? extra : 0), fn = K.length - tp, fp = runs - tp, tn = inp.park - runs - fn;
    const precision = runs ? tp / runs : 0, recall = K.length ? tp / K.length : 0, both = precision + recall;
    return { K: K.length, N: inp.park, extra, runs, tp, fp, fn, tn, right: tp + tn, accuracy: (tp + tn) / inp.park, lazy: (inp.park - K.length) / inp.park, precision, recall, f1: both ? 2 * precision * recall / both : 0 };
  }
  const other = (i, x) => x ? ["cat", "wind", "bird"][(2 * i + x) % 3] : "bush";   // what shakes a bush when no child is there

  PLAY({
    id: "ml.metrics",
    name: { e: "Can you find nobody and still get a top mark?", c: "Accuracy, precision and recall from four counts" },
    story: { e: "Hide and seek in a park. A bush shakes when a child moves behind it. But a cat, a bird or the wind can shake it too.", c: "A model looks for fraud in card payments, and most payments are fine. How do you measure how good its alarms are?" },
    task: { e: "Press Next to play one round and get your marks. Then press a bush to set another limit. Which marks change?", c: "Press Next to compute the metrics. Then press a payment to set another threshold. Which metrics change?" },
    press: { e: "Press a bush: you run to every bush that shakes at least as much. Press the tree: you never run.", c: "Press a payment: its score becomes the threshold. Press the gate: nothing raises an alarm." },
    watch: { e: "Which bushes each mark looks at: all of them, only your runs, or only the children.", c: "Which of <code>tp</code>, <code>fp</code>, <code>fn</code> and <code>tn</code> each metric uses, and which it leaves out." },
    got: { e: "Most bushes are empty, so even a seeker who never runs is right about most of them. Two other shares tell you more: how many runs were worth it, and how many of the children were found.", c: "Most payments are fine, so a model that never raises an alarm is right about most of them. Precision asks how many alarms are real. Recall asks how much of the fraud was caught." },
    quiz: { q: { e: "The park gets 1,000 more bushes, all empty and still. You run just as before and find the same children. Which mark goes up?", c: "You add 1,000 easy true negatives to the test set. tp, fp and fn stay the same. Which metric goes up?" },
      opts: [{ e: "The share of bushes you're right about", c: "accuracy" }, { e: "The share of runs that were worth it", c: "precision" }, { e: "The share of children you found", c: "recall" }], a: 0,
      why: { e: "It's always right to leave an empty, still bush alone, so you get 1,000 easy points. But you didn't seek any better: your runs and the children are the same.", c: "Only accuracy counts tn, so it rises although the model is the same. Precision and recall don't contain tn. That's why they stay honest when positives are rare." } },
    start: GAME, keep: true,
    inputs: [
      { k: "limit", n: { e: "Run from this much shaking on", c: "threshold" }, t: "range", min: 0, max: MAX, fmt: (v, code) => code ? sc(v) : v },
      { k: "n", n: { e: "Children", c: "Frauds" }, t: "range", min: 1, max: 8 },
      { k: "park", n: { e: "Bushes in the park", c: "Payments" }, t: "pick", num: true, opts: PARK.map(v => [v, big(v)]) },
    ],
    tries: [
      { n: { e: "The same game in a huge park", c: "Fraud is rare: 4 in 1,000" }, inp: { ...GAME, park: 1000 } },
      { n: { e: "Never leave the tree", c: "No alarm at all" }, inp: { ...GAME, limit: MAX } },
      { n: { e: "Run at the slightest shake", c: "A very low threshold" }, inp: { ...GAME, limit: 1 } },
    ],
    random(r) {
      const deck = SHAKE.map((_, i) => i), spots = []; while (spots.length < 8) spots.push(...deck.splice(Math.floor(r() * deck.length), 1));
      const n = 2 + Math.floor(r() * 5), K = spots.slice(0, n), shake = SHAKE.map((_, i) => K.includes(i) ? 1 + Math.floor((r() + r()) * 4.5) : Math.floor(r() * (r() < .5 ? 3 : 9)));
      return { limit: 3 + Math.floor(r() * 5), park: r() < .75 ? 20 : r() < .5 ? 100 : 1000, n, shake, spots };
    },
    hint: { e: "Go to the last step first, then move the limit: the marks change at once. Watch which one goes up while another goes down.", c: "Go to the last step first, then move <code>threshold</code>: the metrics change at once. Watch which one rises while another falls." },
    code: R`def evaluate(y_true, scores, threshold):
    flagged = [s >= threshold for s in scores]
    pairs = list(zip(flagged, y_true))
    tp = pairs.count((True, 1))   # caught
    fp = pairs.count((True, 0))   # false alarm
    fn = pairs.count((False, 1))  # missed
    tn = pairs.count((False, 0))  # rightly left alone
    accuracy = (tp + tn) / len(y_true)
    lazy = y_true.count(0) / len(y_true)  # never an alarm
    precision = tp / (tp + fp) if tp + fp else 0
    recall = tp / (tp + fn) if tp + fn else 0
    both = precision + recall
    f1 = 2 * precision * recall / both if both else 0
    return accuracy, lazy, precision, recall, f1`,
    run(inp, add) {
      const L = inp.limit, T = sc(L), q = count(inp), { K, N, extra, runs, tp, fp, fn, tn, right } = q, s = { p: "start" }, step = (p, lines, e, cc, ask) => { s.p = p; add(lines, s, e, cc, ask); };
      const m = lowest(inp), all = count(inp, m), missed = kidsOf(inp).filter(i => inp.shake[i] < L).map(i => inp.shake[i]), empty = N - K, cmp = Math.sign(right - empty), acc3 = +q.accuracy.toFixed(3);
      const yours = "decide what's worse: a run for nothing, or a child who stays hidden", cost = `What a missed fraud costs, and what a false alarm costs, decides where ${c("threshold")} goes.`;
      step("start", null, `${up(kid(K))} ${K === 1 ? "hides" : "hide"} in a park with ${big(N)} bushes${extra ? `, and ${extra} of these never move` : ""}. The number says how much a bush shakes: children can hardly sit still, but a cat, a bird or the wind shakes a bush too.`,
        `${big(N)} payments, ${K} of them fraud (a 1 in ${c("y_true")}), and a model gives each one a score${extra ? `: ${extra} fine ones get 0.0` : ""}. High means "looks like fraud", but the model isn't always right.`);
      step("run", [2, 3], !runs ? `You have a limit: run only when a bush shakes ${L} or more. No bush does, so you stay at the tree the whole time.` : L ? `You don't want to look behind every bush, so you set a limit: run when it shakes ${L} or more. That sends you to ${runs} of the ${big(N)}.` : `Your limit is 0, so you run to every single bush, even if nothing moves there. That's ${big(runs)} runs.`,
        !runs ? `No score reaches ${T}, so ${c("flagged")} is False for every payment: no alarm at all. ${c("pairs")} puts each of these answers next to the truth.` : `${c("flagged")} is True for each score of ${T} or more: ${big(runs)} of ${big(N)} payments ${runs === 1 ? "raises" : "raise"} an alarm. ${c("pairs")} puts each of these answers next to the truth.`);
      if (!runs) step("fp", [4, 5], "No run, so no child is found. But no run was for nothing either.", `${c("tp")} and ${c("fp")} count alarms, and there are none. Both are 0.`);
      else {
        step("tp", [4], !tp ? `You look behind ${runs === 1 ? "it" : runs === 2 ? "both" : `all ${big(runs)}`}, but there's no child. The shaking fooled you.` : tp === runs ? `Behind ${runs === 1 ? "it" : "every one of them"} sits a child: found! The shaking told you the truth.` : `Behind ${tp} of these ${big(runs)} bushes sits a child: found! ${L ? "Here the shaking told you the truth." : "No wonder, because you look everywhere."}`,
          `${c("tp")} counts the pairs (True, 1): an alarm, and it really is fraud. ${tp ? `${tp} <b>true positive${tp === 1 ? "" : "s"}</b>: caught.` : "There isn't one."}`);
        step("fp", [5], !fp ? `And no run was for nothing: ${runs === 1 ? "it was no cat, no bird and no wind" : "there was no cat, no bird and no wind among them"}.` : `${tp ? `Behind the other ${fp === 1 ? "one" : big(fp)} there's no child` : "Nobody there"}, just a cat, a bird${L ? " or the wind" : ", the wind or nothing at all"}. ${up(runsOf(fp))} for nothing: a bush can ${L ? "shake" : "stand there"} without a child.`,
          `${c("fp")} counts (True, 0): an alarm, but the payment is fine. ${fp ? `${big(fp)} <b>false positive${fp === 1 ? "" : "s"}</b>: ${fp === 1 ? "an honest customer who is" : "honest customers who are"} stopped for nothing.` : "There isn't one, so nobody is stopped for nothing."}`);
      }
      step("fn", [6], !fn ? "You give up, but nobody comes out. You've found every child." : `You give up, and everybody comes out. ${fn === 1 ? `One child sat behind a bush that ${missed[0] ? `shook ${only(missed[0])}` : "didn't shake at all"}` : `${up(kid(fn))} sat behind bushes that shook less than ${L}`}, so you never looked there: missed.`,
        `${c("fn")} counts (False, 1): fraud with a score below ${T}, so no alarm. ${fn ? `${fn} <b>false negative${fn === 1 ? "" : "s"}</b>: missed, and nobody gets a warning.` : "There isn't one: all the fraud was caught."}`);
      step("tn", [7], !tn ? "You left no bush alone, so this last pile is empty." : `The other ${tn === 1 ? "one" : big(tn)} you left alone, and no child was there. That's right too, but it was easy: most bushes have no child.`,
        `${c("tn")} counts (False, 0): no alarm, and the payment is fine. ${tn ? `${big(tn)} <b>true negative${tn === 1 ? "" : "s"}</b>${tn > N / 2 ? ", the biggest pile, because most payments are fine" : ""}.` : "There isn't one: everything raised an alarm."}`);
      step("acc", [8], `First idea for a mark: the share of bushes you were right about. ${tp} found and ${big(tn)} rightly left alone make ${big(right)} of ${big(N)}, so ${pc(right, N)}.`,
        `${c("accuracy")} is (${tp} + ${tn}) / ${N} = ${acc3}: the share of right answers. It adds up two very different things: fraud that was caught, and fine payments that were left alone.`);
      step("lazy", [9], `Right about ${big(empty)} of ${big(N)} bushes: ${pc(empty, N)}${cmp < 0 ? `, more than your ${pc(right, N)}` : cmp ? `, next to your ${pc(right, N)}` : ", the same as you"}, and not one child was found! This mark mostly says that most bushes are empty.`,
        `A model that never raises an alarm is right about every fine payment: ${empty} / ${N} = ${+q.lazy.toFixed(3)}${!runs ? ", and this is that model" : cmp < 0 ? `, more than your ${acc3}` : cmp ? `, next to your ${acc3}` : ", the same as yours"}. When fraud is rare, ${c("accuracy")} is mostly made of easy cases.`,
        { q: { e: `A lazy seeker never leaves the tree. For how many of the ${big(N)} bushes is that right?`, c: `A lazy model never raises an alarm. For how many of the ${big(N)} payments is that right?` }, opts: [{ e: "For none: nobody is found", c: "For none: nothing is caught" }, { e: `For ${K}: ${K === 1 ? "the one with the child" : "the ones with a child"}`, c: `For ${K}: the fraud` }, { e: `For ${big(empty)}: the empty ones`, c: `For ${big(empty)}: the fine ones` }], a: 2, why: { e: "It's right to stay away from a bush without a child, and most bushes are like that.", c: "\"No alarm\" is the right answer for every fine payment, and most payments are fine." } });
      step("prec", [10], `Better: <b>when you run, is it worth it?</b> ${!runs ? "You never ran, so there's nothing to count, and the mark is written down as 0." : `Only your ${runs === 1 ? "one run counts" : `${big(runs)} runs count`} here, so the easy bushes can't help: ${tp ? tp === runs && runs === 1 ? "it" : tp : "none"} found a child, so ${pc(tp, runs)}.`}`,
        runs ? `${c("precision")} is ${tp} / (${tp} + ${fp}) = ${num(q.precision)}: how many of the alarms are real? ${tn ? `The ${big(tn)} true negative${tn === 1 ? " isn't" : "s aren't"} in it, so ${tn === 1 ? "it" : "they"} can't make it look good.` : "True negatives never count here."}` : `${c("precision")} asks how many of the alarms are real. There are none, so ${c("tp + fp")} is 0, nothing can be divided, and the code says 0.`,
        !runs || runs === N || !fp && !fn ? null : { q: { e: "You want to know if a run is worth it. Which bushes do you have to count?", c: "How far can you trust an alarm? Which payments do you divide by?" }, opts: [{ e: `All ${big(N)} bushes`, c: `All ${big(N)}` }, { e: `Only the ${big(runs)} you ran to`, c: `The ${big(runs)} with an alarm: tp + fp` }, { e: `Only the ${K} with a child`, c: `The ${K} that ${K === 1 ? "is" : "are"} really fraud: tp + fn` }], a: 1, why: { e: "The question is about your runs, so only the bushes you ran to can answer it.", c: "The question is about alarms, so only those payments count. Divide by the frauds, and you get recall: another question." } });
      step("rec", [11], `And: <b>how many of the children did you find?</b> Only the ${K === 1 ? "one child counts" : `${K} children count`} here: ${tp === K ? K === 1 ? "found" : "all found" : K === 1 ? "not found" : `${tp || "none"} found`}, so ${pc(tp, K)}${tp ? ", and the lazy seeker gets 0" : ", just like the lazy seeker"}.`,
        `${c("recall")} is ${tp} / (${tp} + ${fn}) = ${num(q.recall)}: how much of the real fraud was caught? A model that never raises an alarm gets 0 here${tp ? "" : ", like this one"}.`);
      step("f1", [12, 13], tp ? `If you need one mark for both, take one that stays closer to the weaker of the two: ${per(q.f1)}%. So nobody can hide a bad half behind a good one, and the lazy seeker gets 0.` : "If you need one mark for both, take one that stays closer to the weaker of the two. Here both are 0, so this mark is 0 as well.",
        tp ? `${c("f1")} is ${num(q.f1)}, the harmonic mean of ${num(q.precision)} and ${num(q.recall)}. It's always closer to the weaker one, so it's only high when both are high.` : `${c("precision")} and ${c("recall")} are both 0, so the code writes 0 for ${c("f1")} too. It's the harmonic mean of the two, and it's only high when both are high.`);
      const p0 = tp / (runs || 1), p1 = K / all.runs, way = Math.abs(p0 - p1) < 1e-9 ? 2 : p1 > p0 ? 0 : 1, frauds = K === 1 ? "one fraud" : `${K} frauds`;
      const ask = fn && runs ? { q: { e: `${fn === 1 ? "One child is" : `${fn} children are`} still hidden. With a limit of ${m} you'd find ${fn === 1 ? "that one" : "them"} too. What happens to the share of runs that are worth it?`, c: `fn is ${fn}. With a threshold of ${sc(m)}, all the fraud is caught. What happens to precision?` },
        opts: [{ e: "It goes up: you find more of the children", c: "It goes up, because more fraud is caught" }, { e: "It goes down: more runs are for nothing", c: "It goes down, because fp goes up even more" }, { e: "It stays the same", c: "It stays the same" }], a: way,
        why: { e: `You'd run to ${big(all.runs)} bushes for ${kid(K)}: ${pc(K, all.runs)}${way === 2 ? ", just as now" : ` instead of ${pc(tp, runs)}`}.${way === 1 ? " A quiet child looks just like a quiet bird." : ""}`, c: `${big(all.runs)} alarms for ${frauds}: precision ${num(p1)}${way === 2 ? ", just as now" : ` instead of ${num(p0)}`}.${way === 1 ? " At low scores, fraud and fine payments look the same to the model." : ""}` } }
        : fp && runs ? { q: { e: `You found every child, but ${fp === 1 ? "one run was" : `${big(fp)} runs were`} for nothing. So you raise the limit. What can go wrong?`, c: `Recall is 1, with ${fp === 1 ? "one false alarm" : `${big(fp)} false alarms`}. So you raise the threshold. What can go wrong?` }, opts: [{ e: "Nothing: children shake a bush the most", c: "Nothing: fraud has the highest scores" }, { e: "A quiet child stays hidden", c: "Fraud with a low score is missed" }, { e: "You run even more", c: "There are more alarms" }], a: 1, why: { e: `The quietest child's bush shakes ${only(m)}. Go above that, and you never look there.`, c: `The lowest score of a fraud is ${sc(m)}. Above that, it raises no alarm, and recall falls.` } } : null;
      step("end", [14], !runs ? `You are the lazy seeker now: right about ${pc(right, N)} of the bushes, and ${K === 1 ? "the child is" : K === 2 ? "both children are" : `all ${K} children are`} still hidden. Press a bush to start running.`
        : fn ? `To find ${fn === 1 ? "the last child" : `the other ${fn}`} too, run from ${m} on: ${big(all.runs)} runs for ${kid(K)}, ${way === 1 ? "only " : ""}${pc(K, all.runs)} worth it. Press a bush with a ${m} to try it, and ${yours}.`
        : fp ? `You found everybody, but ${fp === 1 ? "one run was" : `${big(fp)} of ${big(runs)} runs were`} for nothing. Press ${inp.shake.some(x => x > L) ? "a bush that shakes more" : "the tree"} to run less, and ${yours}.`
        : `Every run was worth it, and nobody is missing. That's rare, because some cat usually shakes a bush more than the quietest child does: press other bushes and see.`,
        !runs ? `This is the lazy model: accuracy ${acc3}, recall 0. Press a payment to give it another ${c("threshold")}.`
        : fn ? `To catch ${fn === 1 ? "the last fraud" : `the other ${fn} frauds`} too, ${c("threshold")} must go down to ${sc(m)}: ${big(all.runs)} alarms, precision ${num(p1)}. ${cost}`
        : fp ? `Recall is 1, and the price is ${fp === 1 ? "one false alarm" : `${big(fp)} false alarms`}. ${cost}`
        : `Precision and recall are both 1: every fraud scores higher than every fine payment. With real data that's so rare that you should first look for a mistake in the data.`, ask);
      return [q.accuracy, q.lazy, q.precision, q.recall, q.f1];
    },
    draw(s, { inp, code }) {
      const L = inp.limit, q = count(inp), K = kidsOf(inp), at = PHASE.indexOf(s.p), v = (e, cc) => code ? cc : e, lazy = s.p === "lazy", X = k => 26 + (k % W) * 51.3, Y = k => 24 + Math.floor(k / W) * 76;
      // what is shown of a bush: found, for nothing, missed or left alone, once the round has got there
      const look = (ran, isKid) => {
        const known = at >= (ran ? isKid ? 2 : 3 : isKid ? 4 : 5), right = ran === isKid;
        const cls = lazy ? isKid ? "bad" : "ok" : !known ? ran && at ? "on" : "" : s.p === "prec" ? ran ? right ? "ok" : "bad" : "dim" : s.p === "rec" ? isKid ? right ? "ok" : "bad" : "dim" : at > 9 && !ran && !isKid ? "dim" : right ? "ok" : "bad";
        return { known: known && !(lazy && !isKid), cls };
      };
      const nodes = inp.shake.map((x, i) => {
        const isKid = K.includes(i), ran = x >= L, { known, cls } = look(ran, isKid), k = i < TREE ? i : i + 1, who = other(i, x);
        return { k: "b" + i, x: X(k), y: Y(k), pw: 38, v: code ? sc(x) : x, cls, tap: "L" + x, lbl: v(`A bush that shakes ${x}. Run from ${x} on`, `A payment with the score ${sc(x)}. Make it the threshold`),
          pic: !known || !isKid && !ran ? v("bush", "card") : isKid ? v("child", "thief") : v(who, "person"),
          sub: !known ? "" : isKid ? ran && !lazy ? v("found", "caught") : "missed" : ran ? v(who === "bush" ? "nobody" : who, "fine") : "" };
      });
      nodes.push({ k: "tree", x: X(TREE), y: Y(TREE), pw: 38, pic: v("tree", "gate"), v: v("tree", "1.0"), sub: v("you", "no alarm"), cls: lazy || at && !q.runs ? "on" : "", tap: "L" + MAX, lbl: v("The tree. Stay here and never run", "Threshold 1.0. Raise no alarm at all") });
      if (q.extra) nodes.push({ k: "more", x: 180, y: 250, box: true, bw: 330, v: v(`and ${q.extra} bushes that never move`, `and ${q.extra} fine payments with 0.0`), cls: look(L <= 0, false).cls });
      const pile = (n, w, from, ok) => ({ v: v(`${at < from ? "?" : big(n)} ${w}`, `${w} = ${at < from ? "?" : n}`), cls: at !== from ? "" : !n ? "on" : ok ? "ok" : "bad" }), n = PHASE.indexOf("acc"), P = Array.from({ length: MAX + 1 }, (_, l) => [l, count(inp, l)]), low = Math.min(...P.slice(0, 5).filter(([l, y]) => l && y.runs).map(([, y]) => y.precision));
      return [
        { t: "graph", k: "park", h: q.extra ? 270 : 222, mw: 500, can: v("Press a bush to set your limit", "Press a payment to set the threshold"), cap: !at ? v(`How much every bush shakes. Your limit: ${L}`, `The score of every payment, threshold = ${sc(L)}`) : lazy ? v("The lazy seeker stays at the tree", "The lazy model: never an alarm") : v(!q.runs ? "You never run" : `You run from ${L} on`, `threshold = ${sc(L)}`), alt: v("The park with its bushes, and the tree in the middle", "Payments with their scores"), nodes, edges: [] },
        at > 0 && { t: "grid", k: "piles", more: at >= n, cap: v("Four piles", "The confusion matrix"), cols: v(["you ran", "you stayed"], ["alarm", "no alarm"]), rows: v(["child", "no child"], ["fraud", "fine"]),
          cells: [[pile(q.tp, v("found", "tp"), 2, true), pile(q.fn, v("missed", "fn"), 4, false)], [pile(q.fp, v("for nothing", "fp"), 3, false), pile(q.tn, v("left alone", "tn"), 5, true)]] },
        at >= n && { t: "bars", k: "marks", cap: v("Your marks", "The metrics"), max: 1, items: [
          { k: "a", n: v("right about", "accuracy"), v: q.accuracy, show: `${big(q.right)} of ${big(q.N)}`, cls: s.p === "acc" ? "on" : "" },
          { k: "l", n: v("lazy seeker", "lazy"), v: at > n ? q.lazy : 0, show: at > n ? `${big(q.N - q.K)} of ${big(q.N)}` : "?", cls: lazy ? "on" : "" },
          { k: "p", n: v("runs worth it", "precision"), v: at > n + 1 ? q.precision : 0, show: at > n + 1 ? q.runs ? `${q.tp} of ${big(q.runs)}` : v("no runs", "no alarms") : "?", cls: s.p === "prec" ? "on" : "" },
          { k: "r", n: v("children found", "recall"), v: at > n + 2 ? q.recall : 0, show: at > n + 2 ? `${q.tp} of ${q.K}` : "?", cls: s.p === "rec" ? "on" : "" },
          { k: "f", n: v("both in one", "f1"), v: at > n + 3 ? q.f1 : 0, show: at > n + 3 ? v(`${per(q.f1)}%`, num(q.f1)) : "?", cls: s.p === "f1" ? "on" : "" }] },
        { t: "plot", k: "curve", more: true, h: 180, x: [0, MAX], y: [0, 1.2], xt: code ? [0, 5, 10] : [0, 2, 4, 6, 8, 10], yt: [0, .5, 1], tap: true, can: v("Press the chart to choose a limit", "Press the chart to choose a threshold"), cap: v("What every limit would give you (1 = all)", "Precision and recall for every threshold"), alt: v("Two lines: children found and runs worth it, for every limit", "Precision and recall for every threshold"), xn: v("limit", "threshold x 10"),
          lines: [{ pts: P.map(([l, y]) => [l, y.recall]), cls: "on" }, { pts: P.filter(([, y]) => y.runs).map(([l, y]) => [l, y.precision]), cls: "seen" }],
          dots: [{ k: "nr", x: 0, y: 1, r: 0, v: v("children found", "recall") }, { k: "np", x: .5, y: Math.max(0, low - .2), r: 0, v: v("runs worth it", "precision") }, { k: "r", x: L, y: q.recall, cls: "on", r: 6 }, ...(q.runs ? [{ k: "p", x: L, y: q.precision, cls: "seen", r: 6 }] : [])] },
      ];
    },
    tap(k, s, inp, xy) { if (k === "plot") { if (!xy) return; inp.limit = Math.max(0, Math.min(MAX, Math.round(xy[0]))); } else inp.limit = +k.slice(1); return { inp }; },
    goals: [
      { n: { e: "Make every run worth it, while more than half of the children stay hidden", c: "Get a precision of 1 with a recall below 0.5" }, ok: x => { const q = count(x.inp); return x.end && q.precision === 1 && q.recall < .5; }, by: { inp: { ...GAME, limit: 9 } } },
      { n: { e: "Keep your limit at 5, and make at least half of your runs worth it", c: "Keep threshold = 0.5, and get a precision of 0.5 or more" }, ok: x => x.end && x.inp.limit === 5 && count(x.inp).precision >= .5, by: { inp: { ...GAME, n: 8 } } },
      { n: { e: "Be right about 99% of the bushes or more, and find nobody", c: "Get an accuracy of 0.99 or more with a recall of 0" }, ok: x => { const q = count(x.inp); return x.end && q.accuracy >= .99 && !q.tp; }, by: { inp: { ...GAME, park: 1000, limit: MAX } } },
    ],
    think: ["Next to every score, write what somebody gets who does nothing. If that's just as high, the score says nothing.", "For every share, ask: <b>a share of what?</b> Of everything (accuracy), of your alarms (precision), or of the real cases (recall). When the real cases get rarer, precision falls although the model is just as good.", "Say what each mistake costs. If missing a case is worse, look at recall first. If a false alarm is worse, look at precision first.", "To compare two models, try every threshold. For rare cases use PR-AUC: ROC-AUC also counts the many easy negatives, so it can look great while most alarms are false."],
    life: ["The metal detector at the airport beeps for belts and keys too. It's set like that on purpose: one more check is better than a missed knife.", "You search a shop for red shoes. How many of the results are red shoes? That's precision. How many of its red shoes do you get to see? That's recall.", "A first medical test is often chosen so that it misses hardly anyone. It also worries some healthy people, so a second, more exact test follows."],
    map: [["A bush", "One example: a payment"], ["How much it shakes", "The model's score"], ["Your limit for running", "<code>threshold</code>"], ["A child you found", "<code>tp</code>, a true positive"], ["A run for nothing", "<code>fp</code>, a false positive"], ["A child who stays hidden", "<code>fn</code>, a false negative"], ["An empty bush you left alone", "<code>tn</code>, a true negative"], ["The lazy seeker", "The baseline: a model that never raises an alarm"]],
    limit: "After a round of hide and seek everybody comes out, so you know whom you missed. Real life often doesn't tell you: fraud that nobody noticed isn't in any list. That's why models are measured on examples whose answers are known. All the numbers here are invented, and a handful of children is very little: one more or one less, and the marks jump.",
    py: inp => { const K = kidsOf(inp), extra = inp.park - inp.shake.length; return `evaluate(${JSON.stringify(inp.shake.map((_, i) => K.includes(i) ? 1 : 0))} + [0] * ${extra}, ${JSON.stringify(inp.shake.map(x => x / 10))} + [0.0] * ${extra}, ${inp.limit / 10})`; }, tol: 1e-9,
  });
})();
// ==== ml.overfit ====
// Four plans for a lemonade stand, from coarse to fine: the finest one copies last Saturday, with a bus that came only by chance, and that's why it's wrong on the new Saturday.
(() => {
  const c = t => `<code>${t}</code>`, N = 12, PARTS = [1, 3, 6, 12], BUS = 7, CLUB = 6, SHAPE = [2, 2, 4, 4, 8, 8, 10, 10, 6, 6, 4, 4], TOP = 28, H = 248;
  // people in each half hour from 10:00 to 16:00. The bus brings 7 more to `last`, a running club brings 6 more to `next`
  const DAY = { bus: 10, days: 1, club: 2, last: [1, 2, 2, 2, 6, 9, 8, 12, 8, 6, 2, 5], next: [2, 3, 2, 4, 9, 9, 11, 11, 8, 6, 6, 2],
    more: [[3, 4, 4, 6, 7, 6, 16, 12, 6, 8, 2, 4], [1, 1, 6, 2, 10, 8, 16, 11, 5, 4, 2, 2], [1, 4, 3, 5, 8, 15, 10, 9, 4, 4, 3, 3]] };
  const at = i => `${10 + (i >> 1)}:${i % 2 ? "30" : "00"}`, num = v => String(+v.toFixed(1)), WORD = { 1: "one number", 3: "three numbers", 6: "six numbers", 12: "twelve numbers" };
  const cups = v => { const n = Math.round(v); return n === 1 ? "1 wrong cup" : `${n || "no"} wrong cups`; };
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const train = inp => [inp.last.map((n, i) => n + (i === inp.bus - 1 ? BUS : 0)), ...inp.more].slice(0, inp.days), val = inp => inp.next.map((n, i) => n + (i === inp.club ? CLUB : 0));
  function fit(days, parts) {
    const size = N / parts, model = [];
    for (let i = 0; i < N; i += size) { const seen = days.flatMap(d => d.slice(i, i + size)), m = Math.floor(seen.reduce((a, b) => a + b, 0) / seen.length + .5); for (let k = 0; k < size; k++) model.push(m); }
    return model;
  }
  const wrong = (model, days) => days.reduce((t, d) => t + d.reduce((a, n, i) => a + Math.abs(model[i] - n), 0), 0) / days.length;
  // all four plans with their mistakes on the old and the new day; harm: how many more cups are wrong on the new day because of the bus (below 0: it was luck)
  function all(inp) {
    const T = train(inp), V = val(inp), P = {}, b = inp.bus - 1, T0 = train({ ...inp, bus: 0 });
    for (const p of PARTS) { const m = fit(T, p); P[p] = { m, each: m.filter((_, i) => i % (N / p) === 0), old: wrong(m, T), new: wrong(m, [V]), harm: b < 0 ? 0 : wrong(m, [V]) - wrong(fit(T0, p), [V]) }; }
    return { T, V, P, b, best: PARTS.reduce((x, p) => P[p].new < P[x].new ? p : x, 1) };
  }
  // a random pair of Saturdays is only used when the big picture is the same wherever the bus stops: one number is too simple, more numbers fit the old day better
  const fine = inp => Array.from({ length: 4 * (N + 1) }, (_, i) => all({ ...inp, bus: i >> 2, days: 1 + i % 4 }).P).every(P => P[3].new < P[1].new - 3 && P[3].old < P[1].old - 3 && P[6].old <= P[3].old && P[12].old <= P[6].old && P[1].new > .6 * P[1].old && P[3].m[4] > P[3].m[0]);

  PLAY({
    id: "ml.overfit",
    name: { e: "A bus stopped by chance. Will it come again?", c: "Overfitting: perfect on old data, wrong on new data" },
    story: { e: "On Saturdays you sell lemonade by a lake. How many cups should be ready in each half hour next time? All you have is your notes.", c: "A model predicts how many people come to a lemonade stand in each half hour. How many numbers should it be able to learn?" },
    task: { e: "Press Next to try four plans. Then press another time: the bus stops there. Which plan follows it?", c: "Press Next to fit four models. Then press another half hour to move the noise. Which model follows it?" },
    press: { e: "Press a time in the picture: last Saturday's bus stops there. Press the same time again: no bus.", c: "Press a half hour: the bus, the noise in <code>train</code>, moves there. Press it again: no bus." },
    watch: { e: "The wrong cups on the old Saturday, and on the new one. Do both go down as the plan gets finer?", c: "<code>train_error</code> and <code>val_error</code> for each model. Do both fall when it gets more numbers?" },
    got: inp => { const { P, best } = all(inp); return best === 12 ? { e: "This time the finest plan won, because the new Saturday happened to be like your notes. Move the bus and it may lose again: a plan with many numbers depends on what happened by chance.", c: "This time the biggest model won, because the noise in train happened to fit val. Move the bus and it may lose again: a model with many numbers depends on the noise in its training data." }
      : P[12].new === P[best].new ? { e: "A finer plan fits the old Saturday better and better. On the new one the finest plan brought nothing more: what it learned on top was mostly chance, and chance doesn't repeat itself.", c: "Training error falls as the model gets more numbers. Validation error stops falling earlier: what the last numbers learn is mostly noise. With a tie, take the simpler model." }
      : { e: "A finer plan fits the old Saturday better and better. On the new one that helps only at first: a plan that's too fine has also learned what happened by chance, and chance doesn't repeat itself.", c: "Training error falls as the model gets more numbers. Validation error falls at first and then rises, because the model starts to learn noise. The best model lies in between." }; },
    quiz: { q: { e: "Plan A: 40 wrong cups on the old day, 41 on the new one. Plan B: 0 and 30. Now you get notes from ten more Saturdays. Which plan gets much better?", c: "Model A: training error 28%, validation error 29%. Model B: 1% and 22%. You get ten times more data. Which one gets much better?" },
      opts: [{ e: "Plan A, because it's wrong more often", c: "A, because its errors are higher" }, { e: "Plan B, because chance evens out", c: "B, because noise averages out" }, { e: "Both, by about the same", c: "Both, by about the same" }], a: 1,
      why: { e: "Plan B copied the chance events of one day, and over many Saturdays they even out. Plan A is wrong even on the day it was made from: it's too simple, and more notes don't change that.", c: "B overfits: with more examples it can't learn the noise of each one. A underfits: it's wrong even on data it has seen, so it needs more capacity or better features, not more data." } },
    start: DAY, keep: true,
    inputs: [
      { k: "bus", n: { e: "The bus stopped at", c: "Noise in train: a bus at" }, t: "range", min: 0, max: N, fmt: v => v ? at(v - 1) : "no bus" },
      { k: "days", n: { e: "Saturdays in your notes", c: "Days in train" }, t: "range", min: 1, max: 4 },
    ],
    tries: [
      { n: { e: "Notes from 4 Saturdays", c: "4 days of training data" }, inp: { ...DAY, days: 4 } },
      { n: { e: "No bus at all", c: "No bus in train" }, inp: { ...DAY, bus: 0 } },
      { n: { e: "A bus at 12:30: two equally good plans", c: "A bus at 12:30: a tie" }, inp: { ...DAY, bus: 6 } },
    ],
    random(r) {
      const noisy = (extra = 0) => { const i = Math.floor(r() * N); return SHAPE.map((x, k) => Math.max(1, x + Math.floor(r() * 5) - 2) + (k === i ? extra : 0)); };
      for (let t = 0; t < 400; t++) {
        const inp = { bus: 5 + Math.floor(r() * 8), days: r() < .7 ? 1 : 2 + Math.floor(r() * 3), club: 2 + Math.floor(r() * 2), last: noisy(), next: noisy(), more: [noisy(CLUB), noisy(CLUB), noisy(CLUB)] }, { P, best } = all(inp);
        if (best !== 12 && P[12].new > P[best].new + 2 && fine(inp)) return inp;
      }
      return { ...DAY, bus: 6 + Math.floor(r() * 7) };
    },
    hint: { e: "Go to the last step first and press other times: the lines and the numbers under the picture change at once.", c: "Go to the last step first and press other half hours: both models and their errors change at once." },
    code: R`def fit(days, parts):
    size = 12 // parts
    model = []
    for i in range(0, 12, size):
        seen = [n for day in days for n in day[i:i + size]]
        average = sum(seen) / len(seen)
        model += [int(average + 0.5)] * size
    return model

def wrong(model, days):
    total = 0
    for day in days:
        total += sum(abs(m - n) for m, n in zip(model, day))
    return total / len(days)

def choose(train, val):
    train_error, val_error = {}, {}
    for parts in (1, 3, 6, 12):
        model = fit(train, parts)
        train_error[parts] = wrong(model, train)
        val_error[parts] = wrong(model, val)
    best = min(val_error, key=val_error.get)
    return best, train_error, val_error`,
    run(inp, add) {
      const { V, P, b, best } = all(inp), D = inp.days, s = { p: "start", parts: 0 }, step = (p, parts, lines, e, cc, ask) => { s.p = p; s.parts = parts; add(lines, s, e, cc, ask); };
      const FIT = [18, 19, 5, 6, 7], BOTH = [18, 19, 7, 20, 13], NEW = [21, 13], luck = b >= 0 && b >> 1 === inp.club >> 1 && P[6].harm < 0, onOld = D > 1 ? `on average, an old Saturday has ${cups(P[1].old)}` : `${cups(P[1].old)} in all`, plan = "Now plan the new Saturday: how many cups do you want to have ready in each half hour?";
      const each = p => and(P[p].each), less = (p, q) => P[p].old < P[q].old, oldE = p => D > 1 ? `${cups(P[p].old)} on an average old Saturday` : `${cups(P[p].old)} on the old Saturday`, per = D > 1 ? " per day" : "";
      const same = PARTS.filter(p => P[p].new === P[best].new), oldBest = PARTS.reduce((x, p) => P[p].old < P[x].old ? p : x, 1), days = D > 1 ? "days" : "day", PART = ["", "", "half the way", "a third of the way", "a quarter of the way"][D];
      const up = P[6].new - P[3].new, hour = `${at(b - b % 2)} to ${at(b - b % 2 + 2)}`, gap = P[12].new - P[best].new;
      step("start", 0, null, D > 1 ? `Your notes from ${D} Saturdays: the thin columns side by side show the same half hour on each of them.${b < 0 ? "" : ` Last Saturday a bus stopped by chance at ${at(b)}.`} ${plan}`
        : `Every column is one half hour last Saturday: the higher it is, the more people came.${b < 0 ? "" : ` At ${at(b)} a bus stopped by chance.`} ${plan}`,
        `${c("train")} holds ${D > 1 ? `${D} days` : "one day"}: how many people came in each half hour${b < 0 ? "" : `, with a bus that came by chance at ${at(b)}`}. The model has to predict a day it hasn't seen: ${c("val")}.`);
      step("fit", 1, FIT, `The simplest plan is one number for the whole day. You take the average${D > 1 ? ` of all your notes` : ""}, so ${P[1].m[0]} cups are ready in every half hour.`,
        `With ${c("parts")} = 1, the model can learn one number only: the mean of everything in ${c("days")}. Rounded, that's ${P[1].m[0]}.`);
      step("train", 1, [20, 13, 14], `Above the line, red shows people without a cup, and below it, cups that were left over: ${onOld}. More people come at lunchtime than in the morning, and one number can't go up and down with them.`,
        `${c("wrong")} adds up the gaps between ${c("model")} and each day: ${c("train_error")} is ${num(P[1].old)}${per}. One number can't follow the shape of a day, so the model is wrong even on data it has seen.`);
      step("val", 1, [21, 13, 14], `Now the new Saturday comes${b < 0 ? `, with a surprise of its own: a running club stops at ${at(inp.club)}` : `. No bus this time, but a running club stops at ${at(inp.club)}${b === inp.club ? ", just when the bus came last week" : ""}`}. ${cups(P[1].new)[0].toUpperCase() + cups(P[1].new).slice(1)}: the plan is far off on the old ${days} and on the new one, so it's too simple.`,
        `${c("val")} is a new day with other noise: ${b < 0 ? "" : "no bus, but "}runners at ${at(inp.club)}. ${c("val_error")} is ${num(P[1].new)}, so both errors are high: that's <b>underfitting</b>, or high bias.`);
      step("train", 3, BOTH, `Three numbers, one for every two hours: ${each(3)}. Now the plan goes up at lunchtime, just like the number of people, so there are only ${oldE(3)}.`,
        `With ${c("parts")} = 3 there's one mean for every four half hours: ${each(3)}. The model can follow the shape of a day now, so ${c("train_error")} falls to ${num(P[3].old)}.`,
        { q: { e: `One number is far off even on the ${days} it was made from. What helps?`, c: "The model with one number is wrong even on its training data. What helps?" }, opts: [{ e: "Notes from more Saturdays", c: "More training data of the same kind" }, { e: "A plan with more numbers", c: "A model that can learn more numbers" }, { e: "Nothing: people come as they like", c: "Nothing: the data is noisy" }], a: 1,
          why: { e: "The average of a hundred Saturdays is still just one number. Only a plan with more numbers can have few cups in the morning and many at lunchtime.", c: "More data only gives a better estimate of the same single number. A model that is too simple needs more capacity." } });
      const d3 = P[3].new - P[3].old, near = Math.abs(d3) <= 5;
      step("val", 3, NEW, `On the new Saturday: ${cups(P[3].new)}, ${near ? "about as many as on the old one" : d3 > 0 ? `more than on the old one, but fewer than with one number` : "even fewer than on the old one"}. So what this plan has learned is true for another Saturday too: a quiet morning, a busy lunchtime.`,
        `${c("val_error")} is ${num(P[3].new)}${near ? `, close to ${c("train_error")}` : `, less than with one number`}. What the model has learned is also true for a day it hasn't seen: it <b>generalises</b>.`);
      step("train", 6, BOTH, less(6, 3) ? `Six numbers, one for every hour: the more numbers a plan has, the closer it can follow your notes. Only ${oldE(6)}.` : `Six numbers, one for every hour. A finer plan can follow your notes more closely, but here it doesn't help: still ${oldE(6)}.`,
        `With ${c("parts")} = 6 there's one mean for every hour. More numbers can follow ${c("train")} more closely${less(6, 3) ? `: ${c("train_error")} falls to` : `, but here it doesn't help: ${c("train_error")} stays at`} ${num(P[6].old)}.`);
      const bus6 = D === 1 && P[6].harm > 0 && b >> 1 !== inp.club >> 1;
      step("val", 6, NEW, up > 0 ? `But on the new Saturday: ${cups(P[6].new)}, more than with three numbers! ${bus6 ? `The bus pushed up the number for ${hour}, so ${P[6].m[b]} cups are ready then, and today there's no bus.` : "Each number comes from few notes, so it has also learned what happened only by chance."}`
          : up < 0 ? `And on the new Saturday: only ${cups(P[6].new)}, fewer than with three numbers. ${D === 1 && luck ? "That's luck: the runners come in the same hour as the bus did last week." : D > 1 ? `Each number comes from ${2 * D} notes, so what was only chance evens out better, and the real shape of the day stays.` : "So the number of people really does change from hour to hour, and not only by chance."}`
          : `On the new Saturday: ${cups(P[6].new)}, the same as with three numbers. ${bus6 ? `The finer shape helps, but ${P[6].m[b]} cups are ready from ${hour} because of the bus, and today there's no bus.` : "The finer plan has learned something real and something that was only chance."}`,
        up > 0 ? `But ${c("val_error")} rises from ${num(P[3].new)} to ${num(P[6].new)}. ${bus6 ? `The mean of ${hour} contains the bus, so the model predicts ${P[6].m[b]}: it has started to learn <b>noise</b>.` : "Each mean comes from few values, so the model has started to learn <b>noise</b>."}`
          : up < 0 ? `${c("val_error")} falls too, from ${num(P[3].new)} to ${num(P[6].new)}. ${D === 1 && luck ? `That's luck: the noise in ${c("train")} and in ${c("val")} falls into the same hour.` : D > 1 ? `Each mean comes from ${2 * D} values, so the noise averages out better.` : "The finer pattern is real: it's there on the new day too."}`
          : `${c("val_error")} stays at ${num(P[6].new)}. ${bus6 ? `The finer pattern helps, but the mean of ${hour} contains the bus: the model has started to learn <b>noise</b>.` : "The model has learned some real pattern and some <b>noise</b>."}`);
      step("train", 12, BOTH, D > 1 ? `Twelve numbers, one for every half hour, each the average of ${D} Saturdays. ${less(12, 6) ? `No other plan fits your notes better: ${oldE(12)}.` : `There are ${oldE(12)}.`}` : "Twelve numbers, one for every half hour: this plan is a copy of the old Saturday. No cup is wrong there, so it looks perfect.",
        D > 1 ? `With ${c("parts")} = 12, every half hour gets its own number, the mean of ${D} days. ${c("train_error")} is ${num(P[12].old)}${less(12, 6) ? ", the lowest of all four" : ""}.` : `With ${c("parts")} = 12, every half hour gets its own number, so the model knows the training day by heart: ${c("train_error")} is 0.`);
      const busHere = D === 1 && P[12].harm > 0 && b !== inp.club, lucky = b === inp.club && P[12].harm < 0, runners = P[12].m[inp.club] < V[inp.club] - 2;
      step("val", 12, NEW, best === 12 ? `Only ${cups(P[12].new)}, the fewest of all four plans. ${lucky ? `That's luck: the runners come just when the bus came last week.` : "This Saturday happens to be very much like your notes."}`
          : !gap ? `${cups(P[12].new)}, the same as with ${WORD[best]}. So the extra numbers bring nothing on a new day: what they follow was mostly chance.`
          : `${cups(P[12].new)}, ${gap} more than with ${WORD[best]}${gap > 4 ? "!" : "."} ${busHere ? `At ${at(b)}, ${P[12].m[b]} cups wait for a bus that doesn't come${runners ? `, and only ${P[12].m[inp.club]} for the runners at ${at(inp.club)}` : ""}.` : D > 1 ? `Each number comes from only ${D} notes, so some of the chance is still in it.` : lucky ? "The runners come just when the bus came last week, but even that luck isn't enough: every small up and down of the old day is in this plan." : "Every small up and down of the old day is in this plan, and the new day has other ones."}`,
        best === 12 ? `${c("val_error")} is ${num(P[12].new)}, the lowest of all. ${lucky ? `That's luck: the noise in ${c("train")} and in ${c("val")} comes at the same time.` : `This ${c("val")} happens to be very much like ${c("train")}.`}`
          : !gap ? `${c("val_error")} is ${num(P[12].new)}, the same as with ${c("parts")} = ${best}. The extra numbers bring nothing on new data: what they follow is mostly noise.`
          : D > 1 ? `${c("val_error")} is ${num(P[12].new)}, more than the ${num(P[best].new)} of ${c("parts")} = ${best}. Each number is the mean of only ${D} values, so some of the noise is still in it.`
          : `${c("train_error")} is 0, but ${c("val_error")} is ${num(P[12].new)}. Such a gap is the sign of <b>overfitting</b>, or high variance: the model has learned the noise of ${c("train")}, and a new day has other noise.`,
        !gap ? null : { q: { e: D === 1 ? "No wrong cup on the old Saturday! How will this plan do on the new one?" : less(12, 6) ? "The plan with twelve numbers fits your notes best. How will it do on the new Saturday?" : "Now every half hour has its own number. How will this plan do on the new Saturday?", c: `${c("train_error")} is ${num(P[12].old)}${less(12, 6) ? ", lower than ever" : ""}. What about ${c("val_error")}?` }, opts: [{ e: "The best of the four: it knows the most", c: "The lowest of all: it learned the most" }, { e: "Not the best: it has learned chance too", c: "Not the lowest: it learned noise too" }, D > 1 && Math.round(P[12].new) === Math.round(P[12].old) ? { e: "Worse than with one number", c: "Higher than with parts = 1" } : { e: D > 1 ? "Exactly as well as on the old ones" : "Perfect again: no wrong cup", c: "The same as train_error" }], a: 1,
          why: { e: "The quiet morning and the busy lunchtime come back every Saturday. What was only chance doesn't, and this plan can't tell the two apart.", c: "The pattern comes back on a new day, the noise doesn't. A model with a number for every half hour can't tell the two apart." } });
      step("best", best, [22], best === 12 ? `Trust the day that the plans hadn't seen: twelve numbers had the fewest wrong cups there, ${Math.round(P[12].new)}. But one Saturday can be luck, so try it on another one too.`
          : `Trust the day that the plans hadn't seen: ${same.length > 1 ? `${and(same.map(p => WORD[p].split(" ")[0]))} numbers had the fewest wrong cups there, ${P[best].new} each, so take the ${same.length > 2 ? "simplest of them" : "simpler plan"}` : `${WORD[best]} had the fewest wrong cups there, ${P[best].new}`}. ${oldBest === 12 ? `The old Saturday${D > 1 ? "s" : ""} would have sent you to twelve, because a finer plan looks better on its own notes.` : "The old Saturdays are no judge, because all four plans were made from them."}`,
        `${c("best")} is the ${c("parts")} with the lowest ${c("val_error")}: ${best}${same.length > 1 ? `, because with a tie ${c("min")} takes the first, the ${same.length > 2 ? "simplest of them" : "simpler model"}` : ""}. ${best === 12 ? "One day can be luck, so check it with other days: that's what cross-validation does." : oldBest === 12 ? `${c("train_error")} would have chosen 12, because it doesn't notice that a model learns noise.` : `${c("train_error")} can't choose: every model was fitted to that data.`}`,
        { q: { e: "Next week you need just one plan. Which one do you trust?", c: "You can use only one of the four models. Which one do you trust?" }, opts: [{ e: "The best one on the old notes", c: "The one with the lowest train_error" }, { e: "The best one on the new Saturday", c: "The one with the lowest val_error" }, { e: "Always the finest one", c: "Always the biggest one" }], a: 1,
          why: { e: "Every plan has seen the old notes, so it can look good there by copying them. Only a day it hasn't seen shows what it has really learned.", c: "A model can get a low train_error by learning its examples by heart. Only data it hasn't seen shows what it has really learned." } });
      const other = best === 12 ? 3 : 12, press = `Press ${b < 0 ? "a" : "another"} time: ${b < 0 ? "a" : "the"} bus stops there`;
      step("end", best, [23], `The thick line is the best plan, the dashed one has ${WORD[other]}. ${press}, ${D > 1 ? `but it's in only one of your ${D} notes for that half hour, so the ${best === 12 ? "thick" : "dashed"} line follows it only ${PART}.` : best === 12 ? "and the thick line follows it, while the dashed one moves just a little." : `the dashed line follows it, and the thick one moves ${best === 6 ? "less" : "just a little"}.`}`,
        D > 1 ? `Move the bus: it's only one of ${D} days in each mean, so ${c("parts")} = 12 (${best === 12 ? "thick" : "dashed"}) follows it only ${PART}. More data lowers the <b>variance</b>: how much a model depends on the examples it happened to get.`
          : `Move the bus: ${c("parts")} = 12 (${best === 12 ? "thick" : "dashed"}) follows it, ${c("parts")} = ${Math.min(best, other)} (${best === 12 ? "dashed" : "thick"}) moves ${best === 6 ? "less" : "just a little"}. That's <b>variance</b>: how much a model changes with its training data.`);
      return [best, Object.fromEntries(PARTS.map(p => [p, P[p].old])), Object.fromEntries(PARTS.map(p => [p, P[p].new]))];
    },
    draw(s, { inp, code }) {
      const { T, V, P, b, best } = all(inp), v = (e, cc) => code ? cc : e, isNew = s.p === "val" || s.p === "best", end = s.p === "end", D = isNew ? 1 : inp.days, days = isNew ? [V] : [...T].reverse(), u = (H - 34) / TOP, X = i => 10 + i / 2;
      const w = .45 / D, left = (i, d) => X(i) + .025 + d * w, comb = (from, to) => days.flatMap((day, d) => day.map((n, i) => [i, d, n])).sort((x, y) => x[0] - y[0] || x[1] - y[1]).flatMap(([i, d, n]) => { const a = left(i, d), z = a + w - (D > 1 ? .015 : 0); return [[a, from(i)], [a, to(n)], [z, to(n)], [z, from(i)]]; });
      const stairs = m => m.flatMap((y, i) => [[X(i), y], [X(i + 1), y]]), box = (i, d, n, extra) => ({ s: "poly", k: "x", cls: "wait", pts: [[left(i, d), n - extra], [left(i, d), n], [left(i, d) + w, n], [left(i, d) + w, n - extra]] });
      const shapes = [{ s: "poly", k: "people", cls: isNew ? "" : "seen", pts: comb(() => 0, n => n) }], known = p => { const i = PARTS.indexOf(p), at = PARTS.indexOf(s.parts); return s.p === "best" || end ? [true, true] : [i < at || i === at && (s.p === "train" || s.p === "val"), i < at || i === at && s.p === "val"]; };
      const m = s.parts ? P[s.parts].m : null, size = N / (s.parts || 1), high = i => Math.max(...days.map(d => d[i]), m ? m[i] + (s.parts > 3 || Math.abs(i % size - size / 2 + 1) < 2 ? 2.7 : 0) : 0), pic = (k, i, y, what, name, cls) => ({ s: "pic", k, x: X(i) + .25, y: y + 34 / u, r: 26, pic: what, v: name, cls });
      if (isNew) shapes.push(box(inp.club, 0, V[inp.club], CLUB)); else if (b >= 0) shapes.push(box(b, D - 1, T[0][b], BUS));
      if (m) {
        if (s.p === "train" || isNew) shapes.push({ s: "poly", k: "red", fill: "var(--badbg)", line: "var(--bad)", pts: [...comb(i => m[i], n => n), ...stairs(m).reverse()] });
        if (end) shapes.push({ s: "poly", k: "other", open: true, cls: "wait", pts: stairs(P[best === 12 ? 3 : 12].m) });
        shapes.push({ s: "poly", k: "plan", open: true, cls: "on", pts: stairs(m) });
        // the numbers of the plan, each on a small plain patch, so that no red line runs through it
        P[s.parts].each.forEach((y, i) => { const x = 10 + 6 * (i + .5) / s.parts - (s.parts < N ? .25 : 0), z = y + 10 / u, w = y > 9 ? .17 : .1, h = 6.5 / u; shapes.push(s.p !== "fit" && { s: "poly", k: "b" + i, fill: "var(--soft)", line: "none", pts: [[x - w, z - h], [x - w, z + h], [x + w, z + h], [x + w, z - h]] }, { s: "text", k: "n" + i, x, y: z, v: y }); });
      }
      if (isNew) {
        const y = high(inp.club); shapes.push(pic("club", inp.club, y, "runner", "runners"));
        // last week's bus is crossed out on the new day. Next to the runners it stands above them
        if (b >= 0) { const p = pic("bus", b, Math.abs(b - inp.club) < 2 ? Math.max(high(b), y + 7) : high(b), "bus", "no bus"), dx = .3, dy = 14 / u; shapes.push(p, { s: "line", k: "x1", cls: "bad", a: [p.x - dx, p.y - dy], b: [p.x + dx, p.y + dy] }, { s: "line", k: "x2", cls: "bad", a: [p.x - dx, p.y + dy], b: [p.x + dx, p.y - dy] }); }
      } else if (b >= 0) shapes.push(pic("bus", b, high(b), "bus", "bus"));
      const list = PARTS.filter(p => known(p)[0]), more = PARTS.filter(p => known(p)[1]), cell = (p, j) => { const on = known(p)[j], win = j && (s.p === "best" || end) && p === best; return { v: on ? v(String(Math.round(j ? P[p].new : P[p].old)), num(j ? P[p].new : P[p].old)) : "", cls: win ? "ok" : p === s.parts && s.p === (j ? "val" : "train") ? "on" : on ? "" : "dim" }; };
      const old = inp.days > 1 ? `${inp.days} old Saturdays` : "Old Saturday";
      return [
        { t: "scene", k: "day", h: H, x: [10, 16], y: [0, TOP], axes: true, xt: [10, 11, 12, 13, 14, 15, 16], yt: [5, 10, 15, 20], tap: true, can: isNew ? v("Press a time: last week's bus stops there", "Press a half hour: the bus in train moves") : v("Press a time: the bus stops there", "Press a half hour: the bus moves there"),
          cap: !m ? v(`${old}: how many people came`, "train: people in each half hour") : end ? v(`${old}: people (columns)${inp.days > 1 ? "," : ", two"} plans (lines)`, "train (columns) and two models (lines)") : isNew ? v("New Saturday: people (columns), cups (line)", `val (columns), model (line), parts = ${s.parts}`) : v(`${old}: people (columns), cups (line)`, `train (columns), model (line), parts = ${s.parts}`),
          alt: v("Columns: people in each half hour from 10 to 16 o'clock. Line: cups that are ready", "Columns: people in each half hour. Line: what the model predicts"), shapes },
        list.length > 0 && { t: "grid", k: "err", cap: v("Wrong cups with each plan", "Both errors, for parts = 1, 3, 6 and 12"), cols: v(["1 number", "3", "6", "12"], ["1", "3", "6", "12"]), rows: v([inp.days > 1 ? "old, average" : "old day", "new day"], ["train_error", "val_error"]), cells: [PARTS.map(p => cell(p, 0)), PARTS.map(p => cell(p, 1))] },
        list.length > 1 && { t: "plot", k: "curve", more: true, h: 180, x: [0, 13], y: [0, 50], xt: PARTS, yt: [0, 20, 40], cap: v("Wrong cups for plans with 1, 3, 6 and 12 numbers: old day dotted, new day solid", "For parts = 1, 3, 6 and 12: train_error (dotted) and val_error (solid)"), alt: v("Two lines: wrong cups on the old and on the new Saturday for each plan", "Training and validation error for every number of parts"),
          lines: [{ pts: list.map(p => [p, P[p].old]), cls: "seen" }, { pts: more.map(p => [p, P[p].new]), cls: "on" }], dots: [...list.map(p => ({ k: "o" + p, x: p, y: P[p].old, r: 4, cls: "seen" })), ...more.map(p => ({ k: "n" + p, x: p, y: P[p].new, r: 5, cls: (s.p === "best" || end) && p === best ? "ok" : "on", v: (s.p === "best" || end) && p === best ? v("the best plan", "best") : undefined }))] },
      ];
    },
    tap(k, s, inp, xy) { if (!xy) return; const i = 1 + Math.max(0, Math.min(N - 1, Math.floor((xy[0] - 10) * 2))); inp.bus = inp.bus === i ? 0 : i; return { inp }; },
    goals: [
      { n: { e: "Leave the bus at 14:30, and make the plan with 6 numbers the best one, with as few Saturdays as you can", c: "Leave the bus at 14:30, and make parts = 6 the best model, with as few days in train as you can" }, ok: x => x.end && x.inp.bus === 10 && all(x.inp).best === 6 && [1, 2, 3].every(d => d >= x.inp.days || all({ ...x.inp, days: d }).best !== 6), by: { inp: { ...DAY, days: 3 } } },
      { n: { e: "With notes from only one Saturday, make the plan with 12 numbers as good as the one with 3", c: "With only one day in train, make parts = 12 as good on val as parts = 3" }, ok: x => { const { P } = all(x.inp); return x.end && x.inp.days === 1 && P[12].new <= P[3].new; }, by: { inp: { ...DAY, bus: 3 } } },
      { n: { e: "Make the plan with 12 numbers the best of all four", c: "Make parts = 12 the best of the four models" }, ok: x => x.end && all(x.inp).best === 12, by: { inp: { ...DAY, days: 2, bus: 3 } } },
    ],
    think: ["Always look at two errors: on data the model has seen, and on data it hasn't. Both high: it's too simple. Only the second one high: it has learned noise.", "Too simple? Give it more numbers, better features or more training. Learned noise? More data, a simpler model, a penalty for big weights (regularisation), or stop the training earlier.", "With little data, let every part be the unseen one once and take the average: k-fold cross-validation. When the order in time matters, always test on later days.", "The new day has helped you to choose, so it isn't really new any more. Keep another one back for the final mark: the test set."],
    life: ["It rained on your last three birthdays. \"It always rains on my birthday\" fits your notes perfectly, and says nothing about the next one.", "An old shoe has the exact shape of one foot. That's why it's so comfortable for its owner, and for nobody else.", "You plan the way to school minute by minute after one lucky day with green lights only. A plan with a little room to spare is right far more often."],
    map: [["The old Saturday", "<code>train</code>: the training data"], ["The new Saturday", "<code>val</code>: the validation data"], ["Your plan", "<code>model</code>"], ["How many numbers it has", "<code>parts</code>: the capacity of the model"], ["Cups missing or left over", "The error: <code>wrong</code>"], ["The bus and the runners", "Noise"], ["One number for the whole day", "Underfitting: high bias"], ["A number for every half hour", "Overfitting: high variance"]],
    limit: "Here you can see what was chance, because the bus is drawn. In real data nobody tells you: you only see that the model does worse on new data. One new day is also a weak judge, because its own surprises can favour another plan. And very large neural networks can learn their training data by heart and still do well on new data. All the numbers here are invented.",
    py: inp => `choose(${JSON.stringify(train(inp))}, [${JSON.stringify(val(inp))}])`, tol: 1e-9,
  });
})();
// ==== ml.features ====
// A computer looks for the person who is most like you, but it only sees numbers: how bedtime, steps and evenings are written decides who gets the bed next to yours.
(() => {
  const c = t => `<code>${t}</code>`, KINDS = ["read", "talk", "cards"], DO = { read: "reading", talk: "talking", cards: "cards" }, ORDER = ["steps", "hour", "likes"], COLS = ["hour", "steps", "likes"];
  // the four who are already there: name, bedtime, steps a day, evening. Without repairs Aya wins, then Ben, then Cleo, and with all three it's Dev
  const HOUSE = [["Aya", 20, 9100, "cards"], ["Ben", 21, 12000, "talk"], ["Cleo", 1, 6000, "talk"], ["Dev", 0, 8200, "cards"]], GUEST = { hour: 23, walk: 9000, likes: "read", fixed: [...ORDER], look: "likes", others: HOUSE };
  const you = inp => ["you", inp.hour % 24, inp.walk, inp.likes], fix = (n, d) => n.toFixed(d).replace(/^-(?=[0.]+$)/, ""), big = (n, d = 0) => fix(n, d).replace(/\B(?=(\d{3})+(\.|$))/g, ","), hours = n => n === 1 ? "one hour" : `${n} hours`;
  // who goes to bed on the other side of midnight, nearest first: for them, plain numbers go wrong
  const torn = inp => { const h = inp.hour % 24, far = p => Math.abs(later(h, p[1])); return inp.others.filter(p => Math.abs(h - p[1]) > 12).sort((a, b) => far(a) - far(b))[0]; };
  const later = (a, b) => (b - a + 36) % 24 - 12, when = (h, p) => { const d = later(h, p[1]); return d ? `${hours(Math.abs(d))} ${d > 0 ? "after" : "before"} you` : "at the same time as you"; };
  const repaired = (inp, n = 3) => ORDER.slice(0, n).filter(k => inp.fixed.includes(k));   // what has been repaired after n of the three rounds
  // everything the computer works out for one way of writing: the numbers of each person, the differences from you, their sum and the winner
  function nearest(inp, on) {
    const known = inp.others.map(p => p[2]), low = Math.min(...known), high = Math.max(...known);
    const encode = p => { const angle = 2 * Math.PI * p[1] / 24; return { hour: on.includes("hour") ? [Math.sin(angle), Math.cos(angle)] : [p[1]], steps: [on.includes("steps") ? (p[2] - low) / (high - low) : p[2]], likes: on.includes("likes") ? KINDS.map(k => +(k === p[3])) : [KINDS.indexOf(p[3]) + 1] }; };
    const mine = encode(you(inp)), rows = inp.others.map(p => { const nums = encode(p), gap = {}; let sum = 0; for (const k of COLS) { gap[k] = 0; mine[k].forEach((x, i) => { const d = Math.abs(x - nums[k][i]); gap[k] += d; sum += d; }); } return { p, name: p[0], nums, gap, sum }; });
    return { low, high, mine, rows, win: rows.reduce((a, r) => r.sum < a.sum ? r : a) };
  }
  const tie = inp => [0, 1, 2, 3].some(n => { const on = repaired(inp, n), S = nearest(inp, on).rows.map(x => x.sum).sort((a, b) => a - b); return S[1] - S[0] < 1e-9; });
  const ways = [[], ["steps"], ["hour"], ["likes"], ["steps", "hour"], ["steps", "likes"], ["hour", "likes"], ORDER];

  PLAY({
    id: "ml.features",
    name: { e: "Who gets the bed next to yours?", c: "Feature engineering: the same facts, better numbers" },
    story: { e: "In a holiday house, a computer gives you the bed next to the person who is most like you. But it can only compare numbers.", c: "A nearest-neighbour model finds the person who is most like you. It only sees the numbers that <code>encode</code> gives it." },
    task: { e: "Press Next: who gets the bed next to yours? Then press a column to take its repair back.", c: "Press Next: whom does the model pick? Then press a column to take its encoding out again." },
    press: { e: "Press bedtime, steps or evening: its numbers are written the other way, plain or repaired.", c: "Press <code>hour</code>, <code>steps</code> or <code>likes</code>: it goes in raw or encoded." },
    watch: { e: "The differences in each row: which of the three facts makes the sum big?", c: "The differences in each row: which column decides the <code>total</code>?" },
    got: { e: "Nobody changed, only the way the facts were written. Big numbers drown small ones, midnight can tear two neighbours apart, and a list can invent an order that nobody meant.", c: "The rows never changed, only their encoding. Unscaled columns dominate, plain hours tear 23 and 0 apart, and an index invents an order. One-hot, sin and cos, and scaling repair that." },
    quiz: { q: { e: "Another house counts how far you walk in kilometres: 6 instead of 9,000 steps. No repairs. Can the computer now pick somebody else?", c: "A raw column is stored in metres instead of kilometres. What can happen to a nearest-neighbour model that doesn't scale its columns?" },
      opts: [{ e: "No, it's still the same fact", c: "Nothing: the information is the same" }, { e: "Yes, small numbers count less", c: "It can pick other neighbours" }, { e: "Only if it makes a mistake", c: "It only gets slower" }], a: 1,
      why: { e: "The computer sees only the numbers. With small ones, walking hardly counts, and another fact decides. Written from 0 to 1, it doesn't matter in which unit you count.", c: "The numbers get 1,000 times bigger, so this column drowns the others. After scaling, the unit no longer matters. A decision tree wouldn't care: it compares values within one column." } },
    start: GUEST, keep: true,
    inputs: [
      { k: "hour", n: { e: "Your bedtime", c: "hour of you" }, t: "range", min: 20, max: 26, fmt: (v, code) => code ? v % 24 : `${v % 24}:00` },
      { k: "walk", n: { e: "Your steps a day", c: "steps of you" }, t: "range", min: 2000, max: 16000, step: 500, fmt: (v, code) => code ? v : big(v) },
      { k: "likes", n: { e: "Your evening", c: "likes of you" }, t: "pick", opts: KINDS.map(k => [k, { e: DO[k], c: k }]) },
      { k: "fixed", n: { e: "Repaired", c: "columns" }, t: "many", opts: [["steps", { e: "steps from 0 to 1", c: "steps" }], ["hour", { e: "bedtime on a round clock", c: "hour" }], ["likes", { e: "a box for each evening", c: "likes" }]] },
    ],
    tries: [
      { n: { e: "Nothing is repaired", c: "No encoding at all" }, inp: { ...GUEST, fixed: [] } },
      { n: { e: "Only the clock is missing", c: "Only sin and cos are missing" }, inp: { ...GUEST, fixed: ["steps", "likes"], look: "hour" } },
      { n: { e: "You walk more than all four", c: "You walk more than anybody known" }, inp: { ...GUEST, walk: 16000, look: "steps" } },
    ],
    random(r) {
      const pick = L => L[Math.floor(r() * L.length)];
      for (let t = 0; t < 600; t++) {
        const inp = { ...GUEST, hour: 20 + Math.floor(r() * 7), walk: 4000 + 500 * Math.floor(r() * 20), likes: pick(KINDS), others: HOUSE.map((p, i) => [p[0], pick([20, 21, 22, 23, 0, 1, 2]), 3000 + 100 * Math.floor(r() * 120) + [20, 40, 70, 90][i], pick(KINDS)]) };
        const wins = [0, 1, 2, 3].map(n => nearest(inp, repaired(inp, n)).win.name), S = nearest(inp, ORDER).rows.map(x => x.sum).sort((a, b) => a - b), all = inp.others.map(p => p[2]).sort((a, b) => a - b);
        if (new Set(wins).size > 2 && wins[3] !== wins[2] && S[1] - S[0] > .15 && all.every((x, i) => !i || x - all[i - 1] > 400) && new Set(inp.others.map(p => p[1])).size > 2 && !tie(inp)) return inp;
      }
      return { ...GUEST, walk: 8500 };
    },
    check(inp) { return tie(inp) ? "Two people are equally close to you now. Change your bedtime or your steps a little." : ""; },
    hint: { e: "Go to the last step and take back one repair at a time. Then change your own three facts under the picture.", c: "Go to the last step and take out one encoding at a time. Then change the three values of <code>you</code>." },
    code: R`KINDS = ["read", "talk", "cards"]

def encode(person, known, fixed):
    hour, steps, likes = person
    bed, walk, fun = [hour], [steps], [KINDS.index(likes) + 1]
    if "steps" in fixed:
        low, high = min(known), max(known)
        walk = [(steps - low) / (high - low)]
    if "hour" in fixed:
        angle = 2 * math.pi * hour / 24
        bed = [math.sin(angle), math.cos(angle)]
    if "likes" in fixed:
        fun = [int(likes == kind) for kind in KINDS]
    return bed + walk + fun

def nearest(you, others, fixed):
    known = [steps for _, steps, _ in others.values()]
    mine, total = encode(you, known, fixed), {}
    for name, person in others.items():
        pairs = zip(mine, encode(person, known, fixed))
        total[name] = sum(abs(a - b) for a, b in pairs)
    return min(total, key=total.get), total

def repair(you, others, columns):
    fixed, picks = [], [nearest(you, others, [])]
    for column in columns:
        fixed.append(column)
        picks.append(nearest(you, others, fixed))
    return picks`,
    run(inp, add) {
      const s = { p: "facts", n: 0, look: "" }, step = (p, n, look, lines, e, cc, ask) => { Object.assign(s, { p, n, look }); add(lines, s, e, cc, ask); }, me = you(inp), Q = [0, 1, 2, 3].map(n => nearest(inp, repaired(inp, n))), W = Q.map(q => q.win.name), has = k => inp.fixed.includes(k);
      const f = v => big(v, Number.isInteger(v) ? 0 : 1), g = v => Number.isInteger(v) ? String(v) : fix(v, 2), first = Q[0].rows[0], names = inp.others.map(p => p[0]), best = nearest(inp, ORDER).win, B = best.name, mine = DO[me[3]];
      const far = torn(inp), gone = far && Math.abs(later(me[1], far[1])), apart = far && Math.abs(me[1] - far[1]), least = Math.min(...Q[0].rows.map(r => r.gap.steps)), walks = Q[0].win.gap.steps === least;
      const lead = n => W[n] === W[n - 1] ? `${W[n]} is still closest` : `Now ${W[n]} is closest`, one = p => Math.abs(KINDS.indexOf(p[3]) - KINDS.indexOf(me[3])) === 1;
      step("facts", 0, "", null, "Four people are already in the house, and now you arrive. The computer knows three facts about everybody, and it gives you the bed next to the person who is most like you.",
        `${c("others")} holds the four people we know, and ${c("you")} is the new one. Every person has three columns: ${c("hour")}, ${c("steps")} and ${c("likes")}.`);
      step("numbers", 0, "", [18, 4, 5, 14], "A computer can only calculate, so every fact has to become a number. Bedtimes and steps are numbers already, and the evenings get one from a list: reading 1, talking 2, cards 3.",
        `${c("encode")} turns a person into a list of numbers. ${c("hour")} and ${c("steps")} go in as they are, and ${c("likes")} becomes its place in ${c("KINDS")}, plus 1.`);
      step("one", 0, "", [19, 20, 21], `It compares you with ${first.name}: the bedtimes are ${f(first.gap.hour)} apart, the steps ${f(first.gap.steps)} and the evenings ${f(first.gap.likes)}. That adds up to ${f(first.sum)}, and the smaller the sum, the more alike two people are.`,
        `${c("abs(a - b)")} is the difference in each column: ${g(first.gap.hour)}, ${g(first.gap.steps)} and ${g(first.gap.likes)}. Their sum is ${c("total")} for ${first.name}, ${g(first.sum)}: that's the <b>Manhattan distance</b>.`);
      step("pick", 0, "steps", [22], `${W[0]} has the smallest sum, ${f(Q[0].win.sum)}, and gets the bed. ${walks ? "But one step counts as much as a whole hour here, so the steps decide almost alone." : "One step counts as much as a whole hour here, so a walk to the kitchen weighs more than going to bed much later."}`,
        `${c("min")} picks ${W[0]}, with ${g(Q[0].win.sum)}. ${c("steps")} is in the thousands and ${c("hour")} is 23 at most, so ${walks ? "the column with the biggest numbers decides almost alone" : "a few steps weigh as much as many hours"}.`,
        { q: { e: "The computer has a sum for each of the four. Who gets the bed next to yours?", c: "Which name does nearest return?" }, opts: names, a: names.indexOf(W[0]),
          why: { e: `${walks ? `${W[0]} is closest to you in steps` : `${W[0]} has the smallest sum`}: ${f(walks ? least : Q[0].win.sum)} apart. An hour counts 1, and so does every single step, so bedtimes and evenings hardly matter.`, c: `${walks ? `${W[0]} has the smallest difference in ${c("steps")}: ${g(least)}` : `${W[0]} has the smallest ${c("total")}: ${g(Q[0].win.sum)}`}. ${c("hour")} adds 23 at most and ${c("likes")} 2 at most, so they hardly matter.` } });
      const y = Q[1].mine.steps[0];
      if (has("steps")) step("write", 1, "steps", [27, 28, 6, 7, 8], `First repair: of the four, the one who walks least gets 0, the one who walks most gets 1, and the others something in between. You get ${y > 1 && y < 1.05 ? "a little more than 1" : y < 0 && y > -.05 ? "a little less than 0" : f(y)}${y > 1 ? ", because you walk even more" : y < 0 ? ", because you walk even less" : ""}, and now the steps can't drown the rest.`,
        `<b>Min-max scaling</b>: ${c("low")} and ${c("high")} are ${Q[1].low} and ${Q[1].high}, the smallest and the biggest value in ${c("known")}. ${c("you")} isn't in there, because a scale is learned from known data only.`);
      else step("write", 1, "steps", null, "You leave the steps as they were counted. One step still counts as much as a whole hour, so the steps still decide almost alone.", `${c("steps")} isn't in ${c("columns")}, so it stays raw. Its numbers are still in the thousands, and ${c("hour")} is 23 at most.`);
      step("pick", 1, "hour", has("steps") ? [22] : null, `${lead(1)}${has("steps") ? `, with ${f(Q[1].win.sum)}` : ", because of the steps"}. ${far ? `${far[0] === W[1] ? "But for a bedtime" : `But ${far[0]} goes to bed`} ${gone < 4 ? "only " : ""}${when(me[1], far)} ${far[0] === W[1] ? "the computer counts" : "and gets"} ${apart}${far[0] === W[1] ? "" : " for it"}: as plain numbers, 23 and 0 are as far apart as they can be.` : "For your bedtime that works, but as plain numbers, 23:00 and 0:00 are 23 hours apart, as far as they can be."}`,
        `${has("steps") ? `${c("nearest")} returns ${W[1]}, with ${g(Q[1].win.sum)}` : `The pick is still ${W[1]}`}. ${far ? `But for ${far[0]}, who goes to bed ${when(me[1], far)}, ${c(`abs(${me[1]} - ${far[1]})`)} is ${apart}: a plain number doesn't know that 0 follows 23.` : `That works for ${c(`hour = ${me[1]}`)}, but ${c("abs(23 - 0)")} is 23: a plain number doesn't know that 0 follows 23.`}`,
        { q: { e: `${far ? `You go to bed at ${me[1]}:00 and ${far[0]} at ${far[1]}:00` : "One person goes to bed at 23:00, another at 0:00"}. How far apart is that for the computer?`, c: `${far ? `hour is ${me[1]} for you and ${far[1]} for ${far[0]}` : "hour is 23 for one person and 0 for another"}. How far apart is that for the model?` }, opts: [far ? up(hours(gone)) : "One hour", far ? `${apart} hours` : "23 hours", "It can't say: they're times"], a: 1,
          why: { e: "It just subtracts the smaller number from the bigger one. It doesn't know that after 23:00 a new day starts at 0:00.", c: "It just subtracts. Nothing in the numbers says that after 23 it starts again at 0." } });
      if (has("hour")) step("write", 2, "hour", [27, 28, 9, 10, 11], "Second repair: put the bedtimes on a round clock, where 0:00 follows 23:00. Every time becomes a place with two numbers: how far right (a minus means left), and how far up.",
        `<b>Cyclical encoding</b>: ${c("angle")} is the place of the hour on a circle, and its ${c("sin")} and ${c("cos")} become two columns. 23 and 0 are neighbours now, and so are 0 and 1.`);
      else step("write", 2, "hour", null, "You leave the bedtimes as plain numbers from 0 to 23. So for the computer, midnight stays at the other end of the day.", `${c("hour")} isn't in ${c("columns")}, so it stays a plain number. For the model, 0 is still as far from 23 as it can be.`);
      const trap = W[2] !== B && one(Q[2].win.p) && !one(best.p) && has("steps") && has("hour"), sumB = Q[2].rows.find(r => r.name === B).sum;
      step("pick", 2, "likes", has("hour") ? [22] : null, trap ? `${lead(2)}, with ${f(Q[2].win.sum)}, and ${B} has ${f(sumB)}. ${best.p[3] === me[3] ? `${B} likes ${mine} just as you do, but on the list, ${DO[Q[2].win.p[3]]} is right next to it, so ${W[2]} gets only 1 for that.` : `On the list, ${DO[Q[2].win.p[3]]} is right next to ${mine}, so ${W[2]} looks more like you than ${B}, but nobody meant that order.`}`
          : `${lead(2)}${has("hour") ? `, with ${f(Q[2].win.sum)}` : ""}. One thing is still odd: on the list, talking lies between reading and cards, and that's an order nobody meant.`,
        trap ? `${W[2]} has ${g(Q[2].win.sum)} and ${B} ${g(sumB)}. In ${c("KINDS")}, ${c(Q[2].win.p[3])} is right next to ${c(me[3])}, so ${W[2]} gets only 1 for it: the index says that they're nearly the same.`
          : `The pick is ${W[2]}, with ${g(Q[2].win.sum)}. But the index makes ${c("talk")} lie between ${c("read")} and ${c("cards")}: an order that isn't in the data.`,
        { q: { e: "Reading is 1, talking is 2, cards are 3. What does the computer make of that?", c: "read is 1, talk is 2, cards is 3. What does the model make of that?" }, opts: [{ e: "Nothing: here the numbers are only names", c: "Nothing: they are only labels here" }, { e: "For a reader, talking is closer than cards", c: "read is closer to talk than to cards" }, { e: "Cards are the best evening: 3 is the most", c: "cards is the best kind: 3 is the most" }], a: 1,
          why: { e: "It subtracts these numbers like all the others: from 1 to 2 is less than from 1 to 3. The order comes only from the list.", c: "It subtracts them like any number: from 1 to 2 is less than from 1 to 3. The order comes only from the list KINDS." } });
      if (has("likes")) step("write", 3, "likes", [27, 28, 12, 13], "Third repair: three boxes instead of one number, for reading, talking and cards, with 1 for yes and 0 for no. Two different evenings are now always 2 apart, so the order of the list no longer counts.",
        `<b>One-hot encoding</b>: one column for each of the ${c("KINDS")}, with a single 1. Two different kinds always differ by 1 + 1 = 2, so no order is left.`);
      else step("write", 3, "likes", null, "You leave the evenings as 1, 2 and 3. So for the computer, talking still lies between reading and cards.", `${c("likes")} isn't in ${c("columns")}, so it stays an index. For the model, ${c("talk")} still lies between ${c("read")} and ${c("cards")}.`);
      // the end: with all repairs, or what the missing ones do
      const w = Q[3].win, raw = ORDER.filter(k => !has(k)), full = nearest(inp, ORDER), row = (q, n) => q.rows.find(r => r.name === n), push = k => row(Q[3], B).gap[k] - w.gap[k] - row(full, B).gap[k] + row(full, w.name).gap[k], why = raw.slice().sort((a, b) => push(b) - push(a))[0], d = w.p[2] - me[2], alone = !inp.others.some(p => p[3] === me[3]), overB = Math.abs(me[1] - best.p[1]) > 12, same = Math.abs(me[1] - best.p[1]) === Math.abs(me[1] - w.p[1]), only = Math.abs(later(me[1], best.p[1])) < 4 ? "only " : "";
      const facts = `${w.name} goes to bed ${when(me[1], w.p)}, walks ${d ? `${big(Math.abs(d))} ${d > 0 ? "more" : "fewer"} steps` : "just as much"}${w.p[3] === me[3] ? `, and you both like ${mine}` : alone ? `, and nobody here likes ${mine} in the evening` : `, but you like different evenings`}`;
      const last = has("likes") ? [22, 29] : [29], again = "Press a column to take its repair back, and see who gets the bed then.";
      if (!raw.length) step("end", 3, inp.look, last, `${w.name} gets the bed next to yours: ${facts}. ${again}`, `${c("nearest")} returns ${w.name} now: the same people as before, but better numbers, and that's <b>feature engineering</b>. Press a column to take its encoding out again.`);
      else if (w.name === B) step("end", 3, inp.look, last, `${w.name} gets the bed, just as with all three repairs. But that's luck: ${{ steps: "with other people, the big numbers of the steps would decide alone", hour: "with other bedtimes, 23:00 and 0:00 would look 23 hours apart", likes: "with other people, the order of the list would count" }[raw[0]]}.`,
        `${w.name}, just as with all three encodings. But that's luck: ${{ steps: `with other rows, the raw ${c("steps")} would decide alone`, hour: `with other rows, ${c("hour")} 23 and 0 would look 23 apart`, likes: `with other rows, the invented order of ${c("KINDS")} would count` }[raw[0]]}.`);
      else step("end", 3, inp.look, last, `${w.name} gets the bed, but with all three repairs it would be ${B}. ${why === "steps" ? "The steps are still counted one by one, so a single step weighs at least as much as a whole hour." : why === "hour" ? overB ? `${B} goes to bed ${only}${when(me[1], best.p)}, but as plain numbers, ${me[1]} and ${best.p[1]} are ${Math.abs(me[1] - best.p[1])} apart.` : same ? "A bedtime counts a little differently as a plain number than on the round clock, and here that was enough." : "As a plain number, every hour counts a full 1: as much as all the steps between the one who walks least and the one who walks most." : `On the list, ${DO[w.p[3]]} is right next to ${mine}, so it looks almost the same, but nobody meant that order.`}`,
        `The model picks ${w.name}, but with all three encodings it's ${B}. ${why === "steps" ? `Raw ${c("steps")} are in the thousands, so they drown the other columns.` : why === "hour" ? overB ? `${c(`abs(${me[1]} - ${best.p[1]})`)} is ${Math.abs(me[1] - best.p[1])}, although ${B} goes to bed ${when(me[1], best.p)}.` : same ? `A raw ${c("hour")} counts a little differently than its ${c("sin")} and ${c("cos")}, and here that was enough.` : `A raw ${c("hour")} differs by whole numbers, so one hour weighs as much as the whole range of scaled ${c("steps")}.` : `In ${c("KINDS")}, ${c(w.p[3])} is right next to ${c(me[3])}: the index has invented an order.`}`);
      return Q.filter((q, n) => !n || has(ORDER[n - 1])).map(q => [q.win.name, Object.fromEntries(q.rows.map(r => [r.name, r.sum]))]);
    },
    draw(s, { inp, code }) {
      const v = (e, cc) => code ? cc : e, on = repaired(inp, s.n), q = nearest(inp, on), me = you(inp), num = x => code ? Number.isInteger(x) ? String(x) : fix(x, 2) : big(x, Number.isInteger(x) ? 0 : 1), X = { hour: 98, steps: 178, likes: 258 }, SUM = 318, Y = i => i ? 92 + 38 * i : 88;
      const text = (k, x, y, t) => ({ s: "text", k, x, y, v: t }), small = (k, x, y, t) => ({ s: "line", k, a: [x, y + 7], b: [x, y + 7], v: t }), rect = (k, x, y, w, h, cls, fill) => ({ s: "poly", k, cls, fill, pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]] });
      const fact = (p, k) => k === "hour" ? v(`${p[1]}:00`, String(p[1])) : k === "steps" ? num(p[2]) : v(DO[p[3]], p[3]), S = [], won = s.p === "pick" || s.p === "end", done = i => won || s.p === "one" && !i;
      const HEAD = { hour: ["moon", "bedtime", "hour", "0 to 23", "round clock", "[hour]", "[sin, cos]"], steps: ["shoe", "steps a day", "steps", "as counted", "from 0 to 1", "[steps]", "0 to 1"], likes: ["lamp", "evening", "likes", "1, 2 or 3", "own boxes", "[index]", "one-hot"] };
      for (const k of COLS) {
        const H = HEAD[k], round = ORDER.indexOf(k) + 1, ready = s.n >= round, fixed = on.includes(k);
        S.push({ s: "pic", k: "h" + k, x: X[k], y: 19, r: 26, pic: H[0], cls: fixed ? "ok" : s.look === k ? "on" : "", tap: ready ? k : undefined, lbl: v(`${H[1]}: ${fixed ? "write it as a plain number again" : "repair it"}`, `${H[2]}: ${fixed ? "take the encoding out" : "encode it"}`) });
        S.push(text("t" + k, X[k], 51, v(H[1], H[2]))); if (s.p !== "facts") S.push(small("m" + k, X[k], 68, fixed ? v(H[4], H[6]) : v(H[3], H[5])));
      }
      if (won) { const i = q.rows.indexOf(q.win) + 1; S.push(rect("win", 1, Y(i) - 14, 344, 35, "ok", "var(--okbg)")); }
      if (s.p === "one") S.push(rect("now", 1, Y(1) - 14, 344, 35, "on"));
      if (s.p === "write") S.push(rect("now", X[s.look] - 38, 74, 76, 190, "on"));
      [me, ...inp.others].forEach((p, i) => {
        const y = Y(i), row = i && q.rows[i - 1]; S.push(text("n" + i, 28, y + 2, p[0]));
        for (const k of COLS) { const nums = i ? row.nums[k] : q.mine[k]; S.push(text(k + i, X[k], y - (s.p === "facts" ? -2 : 1), s.p === "facts" ? fact(p, k) : i && done(i - 1) ? num(row.gap[k]) : nums.map(num).join(", "))); if (s.p !== "facts" && !((k === "steps" || code && k === "hour") && !on.includes(k) && !(i && done(i - 1)))) S.push(small("f" + k + i, X[k], y + 15, fact(p, k))); }
        if (i && done(i - 1)) S.push(text("s" + i, SUM, y - 1, num(row.sum)), won && row === q.win && !code ? { s: "pic", k: "bed", x: SUM, y: y + 12, r: 15, pic: "bed" } : small("a" + i, SUM, y + 15, v("apart", won && row === q.win ? "min" : "total")));
      });
      S.push({ s: "line", k: "under", a: [2, 111], b: [344, 111] });
      const P = s.look && !(s.p === "facts" || s.p === "numbers" || s.p === "one") ? place(s.look, on.includes(s.look), inp, q, num, v, me) : null, top = Math.max(...q.rows.map(r => r.sum));
      return [
        { t: "scene", k: "house", h: 284, x: [0, 346], y: [0, 270], down: true, mw: 460, cap: s.p === "facts" ? v("What the computer knows", "The raw data") : s.p === "numbers" ? v("What the computer sees", "What encode returns") : s.p === "write" ? v("What the computer sees now", "What encode returns now") : s.p === "one" ? v(`You and ${inp.others[0][0]}: subtract, then add up`, `you and ${inp.others[0][0]}: subtract, then add up`) : v("How far each of them is from you", "The differences, and their sum"), alt: v("You and the four people in the house with bedtime, steps and evening", "The rows with their columns and differences"), shapes: S },
        P && { t: "scene", k: "place", h: 112, x: [0, 346], y: [0, 98], down: true, mw: 460, cap: P.cap, alt: P.cap, shapes: P.shapes },
        P && { t: "time", k: "parts", more: true, cap: v("What makes the sums: bed, steps, evening", "What makes the total: bed, walk, fun"), alt: v("One bar for each person, made of three parts", "One bar for each person, made of three parts"), max: top, tick: 10 ** Math.floor(Math.log10(top)) * (top / 10 ** Math.floor(Math.log10(top)) > 5 ? 2 : 1), left: 44,
          lanes: q.rows.map(r => { let a = 0; return { n: r.name, bars: COLS.map((k, i) => { const b = a + r.gap[k], bar = { k, a, b, v: v(["bed", "steps", "evening"][i], ["bed", "walk", "fun"][i]), cls: ["", "on", "dim"][i] }; a = b; return bar; }).filter(x => x.b > x.a) }; }) },
      ];
    },
    tap(k, s, inp) { inp.fixed = inp.fixed.includes(k) ? inp.fixed.filter(x => x !== k) : ORDER.filter(x => x === k || inp.fixed.includes(x)); inp.look = k; return { inp }; },
    goals: [
      { n: { e: "Take back just one repair, so that Cleo gets the bed", c: "Take out just one encoding, so that nearest returns Cleo" }, ok: x => x.end && x.inp.fixed.length === 2 && nearest(x.inp, repaired(x.inp)).win.name === "Cleo", by: { inp: { ...GUEST, fixed: ["steps", "hour"] } } },
      { n: { e: "Leave the steps as they were counted, and still get Dev, by changing one fact about yourself", c: "Leave steps raw, and still get Dev, by changing one value of you" }, ok: x => x.end && !x.inp.fixed.includes("steps") && nearest(x.inp, repaired(x.inp)).win.name === "Dev", by: { inp: { ...GUEST, walk: 8000, fixed: ["hour", "likes"] } } },
      { n: { e: "Find three facts about yourself that give the same person, whatever you repair or take back", c: "Find a row for you that gives the same name with any of the 8 ways to encode" }, ok: x => x.end && new Set(ways.map(on => nearest(x.inp, on).win.name)).size === 1, by: { inp: { ...GUEST, hour: 24, walk: 8000, likes: "cards" } } },
    ],
    think: ["For every column, take two people who are really alike. Are their numbers close too? If not, write the column in another way.", "Scale number columns when the model measures distances or learns by gradient descent. A decision tree doesn't need it: it only asks whether one value is above a limit.", "Learn the scale from the training data only, and run exactly the same code when the model is live.", "Is a fact missing? Put in a typical value, and add a column \"was missing\", because that can be a clue too."],
    life: ["One test has 100 points, another one has 10. Add up the points, and the small test hardly counts. In per cent, both count the same.", "Player number 10 isn't twice as good as player number 5. The number on the shirt is only a name.", "31 December and 1 January are one day apart. But if you only look at the numbers of the months, 12 and 1, they seem far away."],
    map: [["What the computer knows about somebody", "A row of raw data"], ["Bedtime, steps, evening", "Columns: <code>hour</code>, <code>steps</code>, <code>likes</code>"], ["How the facts are written as numbers", "<code>encode</code>: the features"], ["Steps from 0 to 1, by the four in the house", "Min-max scaling, learned from known data"], ["Bedtimes on a round clock", "Cyclical encoding with sin and cos"], ["A box for each kind of evening", "One-hot encoding"], ["The sum of the differences", "<code>total</code>: the Manhattan distance"], ["The person with the smallest sum", "The nearest neighbour"]],
    limit: "The people and all their numbers are invented, and whether you'd get on depends on much more than three facts. Every way of writing also decides how much a fact counts: here two different evenings are 2 apart, and the steps of the four at most 1. Whether that's right can only be tested, on people for whom you know the answer.",
    pre: "import math", py: inp => `repair(${JSON.stringify(you(inp).slice(1))}, {${inp.others.map(p => `"${p[0]}": ${JSON.stringify(p.slice(1))}`).join(", ")}}, ${JSON.stringify(repaired(inp))})`, tol: 1e-9,
  });

  function up(t) { return t[0].toUpperCase() + t.slice(1); }
  // the second picture: where the computer puts everybody when it looks at one column. A line, a ring or a triangle
  function place(k, fixed, inp, q, num, v, me) {
    const all = [me, ...inp.others], S = [], dot = (key, x, y, own) => S.push({ s: "dot", k: key, x, y, r: own ? 6 : 5, cls: own ? "on" : "seen" }), wide = t => String(t).length * 5.2 + 2, label = (key, x, y, t) => { const w = wide(t) / 2 + 2, z = Math.max(w, Math.min(346 - w, x)); S.push({ s: "line", k: key, a: [z, y + 7], b: [z, y + 7], v: t }); }, line = (key, a, b, cls) => S.push({ s: "line", k: key, a, b, cls });
    const groups = f => { const M = new Map(); for (const p of all) M.set(f(p), [...(M.get(f(p)) || []), p[0]]); return [...M].sort((a, b) => a[0] - b[0]); }, LEVEL = [40, 74, 26, 88];
    if (k === "hour") {
      const ring = a => [173 + 128 * Math.sin(a), 156 - 128 * Math.cos(a)], far = torn(inp) || inp.others.slice().sort((a, b) => Math.abs(me[1] - b[1]) - Math.abs(me[1] - a[1]))[0], gap = q.rows.find(r => r.name === far[0]).gap.hour, over = Math.abs(me[1] - far[1]) > 12;
      const at = h => fixed ? ring((h > 12 ? h - 24 : h) * Math.PI / 12) : [14 + h * 13.8, 57];
      const AT = { 20: [1, 10, 5], 21: [-1, 5, -10], 22: [-1, 3, -8], 23: [0, 0, -9], 0: [0, 0, -18], 1: [0, 0, -9], 2: [1, 10, 0] };   // where the names stand beside the ring, so that they cover nothing
      if (fixed) S.push({ s: "poly", k: "ring", open: true, pts: Array.from({ length: 31 }, (_, i) => ring((i - 15) * Math.PI / 41)) }); else line("ring", at(0), at(23));
      line("gap", at(me[1]), at(far[1]), fixed ? "ok" : over ? "bad" : "on"); const late = all.filter(p => p[1] === 20).map(p => p[0]), says = `${fixed && late.length > 2 ? "" : `you and ${far[0]}: `}${num(gap)} apart`; label("gapt", fixed ? Math.max(173, 92 + wide(late.join(", ")) + wide(says) / 2) : 173, fixed ? 90 : 50, says);
      groups(p => p[1]).forEach(([h, who]) => { const [x, y] = at(h), own = who.includes("you"), t = `${who.join(", ")} ${h}`; dot("d" + h, x, y, own); if (!fixed) return label("l" + h, x, LEVEL[h % 4] + 5, t); const [side, dx, dy] = AT[h], w = wide(t) / 2; label("l" + h, h === 23 ? Math.min(x, 163 - w) : h === 1 ? Math.max(x, 183 + w) : x + dx + side * w, y + dy, t); });
      return { cap: v(fixed ? "The same bedtimes on a round clock" : "The bedtimes as plain numbers, 0 to 23", fixed ? "hour as a point: [sin, cos]" : "hour as a plain number"), shapes: S };
    }
    if (k === "steps") {
      const lo = Math.min(q.low, me[2]), hi = Math.max(q.high, me[2]), at = n => 16 + 314 * (n - lo) / (hi - lo); line("ring", [16, 57], [330, 57]);
      groups(p => p[2]).forEach(([n, who], i) => { const own = who.includes("you"); dot("d" + n, at(n), 57, own); label("l" + n, at(n), LEVEL[i % 4] + 5, `${who.join(", ")} ${fixed ? num((n - q.low) / (q.high - q.low)) : num(n)}`); });
      return { cap: v(fixed ? "The steps from 0 to 1" : "The steps as they were counted", fixed ? "steps, scaled with low and high" : "steps as they are"), shapes: S };
    }
    const C = fixed ? [[173, 13], [131.4, 85], [214.6, 85]] : [[56, 57], [173, 57], [290, 57]], who = KINDS.map(x => all.filter(p => p[3] === x).map(p => p[0]).join(", ") || "nobody");
    line("ab", C[0], C[1]); line("bc", C[1], C[2]); if (fixed) line("ca", C[2], C[0]);
    KINDS.forEach((x, i) => { const [a, b] = C[i], own = me[3] === x, t = v(DO[x], x), z = a + [14, -10, 10][i] + (i === 1 ? -1 : 1) * Math.max(wide(t), wide(who[i])) / 2; dot("k" + i, a, b, own); if (fixed) { label("l" + i, z, b - 2, t); label("w" + i, z, b + 10, who[i]); } else { label("l" + i, a, b + 22, `${i + 1} ${t}`); label("w" + i, a, b - 22, who[i]); } });
    if (fixed) label("two", 173, 68, "2 apart"); else { label("g1", 114, 52, "1 apart"); label("g2", 232, 52, "1 apart"); }
    return { cap: v(fixed ? "With own boxes, all three are equally far apart" : "The evenings as places 1, 2 and 3 on a line", fixed ? "likes, one-hot: every pair is 2 apart" : "likes as an index"), shapes: S };
  }
})();
// ==== ml.trees ====
// Nine friends learn yes/no questions from the same diary and vote: rain or dry. A vote only helps when the trees make different mistakes.
(() => {
  const c = t => `<code>${t}</code>`, D = 5, N = 9, sum = L => L.reduce((a, b) => a + b, 0), WHO = ["Ada", "Bo", "Cem", "Dev", "Eva", "Finn", "Gia", "Hugo", "Ida"], ALL = WHO.map((_, i) => i);
  // the five signs: name in the code, drawing, short name, question, and what a yes and a no look like
  const SIGN = [
    { n: "bees", pic: "bee", e: "bees at home", q: "do the bees stay at home?", the: "the bees", yes: "the bees stayed at home", no: "the bees flew out" },
    { n: "birds", pic: "bird", e: "swallows low", q: "do the swallows fly low?", the: "the swallows", yes: "the swallows flew low", no: "the swallows flew high" },
    { n: "cat", pic: "cat", e: "cat washes", q: "does the cat wash its ears?", the: "the cat", yes: "the cat washed its ears", no: "the cat didn't wash its ears" },
    { n: "flower", pic: "flower", e: "flowers shut", q: "do the flowers stay shut?", the: "the flowers", yes: "the flowers stayed shut", no: "the flowers opened" },
    { n: "moon", pic: "moon", e: "moon ring", q: "did the moon have a ring?", the: "the moon", yes: "the moon had a ring", no: "the moon had no ring" },
  ];
  // ---------- the algorithm, as in the Python code. A day is a list: five signs, then rain (1 or 0) ----------
  const gini = days => { const p = sum(days.map(d => d[D])) / Math.max(1, days.length); return 1 - p * p - (1 - p) * (1 - p); };
  const split = (days, s) => { const yes = days.filter(d => d[s]), no = days.filter(d => !d[s]); return { mixed: (yes.length * gini(yes) + no.length * gini(no)) / days.length, s, yes, no }; };
  const dice = seed => { let x = seed; return n => (x = x * 16807 % 2147483647) % n; };
  const sample = (roll, k) => { const pool = [0, 1, 2, 3, 4]; return Array.from({ length: k }, () => pool.splice(roll(pool.length), 1)[0]); };
  const least = L => L.reduce((a, b) => b.mixed < a.mixed || b.mixed === a.mixed && b.s < a.s ? b : a);
  function grow(days, k, roll) {
    const signs = sample(roll, k).sort(), b = least(signs.map(s => split(days, s)));
    if (gini(days) - b.mixed < 1e-9) return { days, signs, leaf: 2 * sum(days.map(d => d[D])) > days.length ? 1 : 0 };
    const yes = grow(b.yes, k, roll), no = grow(b.no, k, roll); return { days, signs, s: b.s, mixed: b.mixed, yes, no };
  }
  const ask = (t, d) => t.leaf === undefined ? ask(d[t.s] ? t.yes : t.no, d) : t.leaf;
  const forest = (diary, slips, k, seed) => { const roll = dice(seed), bags = ALL.map(() => slips ? diary.map(() => diary[roll(diary.length)]) : diary); return bags.map(b => grow(b, k, roll)); };
  // ---------- what the picture needs: every tree, its crosses, and the vote ----------
  const questions = t => t.leaf === undefined ? [t, ...questions(t.yes), ...questions(t.no)] : [], deep = t => t.leaf === undefined ? 1 + Math.max(deep(t.yes), deep(t.no)) : 0, pure = t => t.leaf === undefined ? pure(t.yes) && pure(t.no) : gini(t.days) < 1e-9;
  const tell = (trees, days) => { const said = trees.map(t => days.map(d => ask(t, d))), miss = said.map(L => L.map((x, i) => x === days[i][D] ? 0 : 1)); return { trees, said, miss, solo: miss.map(L => days.length - sum(L)) }; };
  const tied = t => { const L = t.signs.map(s => split(t.days, s).mixed).sort((a, b) => a - b); return L[1] - L[0] < .005 ? 1 : 0; };   // two signs that sort equally well
  const vote = (F, who, days) => { const rain = days.map((_, i) => 2 * sum(who.map(w => F.said[w][i])) > who.length ? 1 : 0), wrong = days.map((_, i) => sum(who.map(w => F.miss[w][i]))), lost = days.map((d, i) => rain[i] === d[D] ? 0 : i + 1).filter(Boolean); return { rain, wrong, lost, right: days.length - lost.length, avg: sum(who.map(w => F.solo[w])) / who.length }; };
  let memo = {};
  function model(inp) {
    const key = JSON.stringify([inp.diary, inp.days, inp.draw]); if (memo.key === key) return memo;
    const diary = inp.diary.map(r => [...r].map(Number)), days = inp.days.map(r => [...r].map(Number)); diary.forEach((d, i) => { d.page = i; });
    const make = (slips, k) => tell(forest(diary, slips, k, inp.draw + SEED), days);
    return memo = { key, diary, days, same: make(false, D), slips: make(true, D), signs: make(false, 2), both: make(true, 2) };
  }
  const SEED = 25, mode = L => L.length === 2 ? "both" : L[0] || "same", way = m => m === "same" ? [] : m === "both" ? ["slips", "signs"] : [m];
  // ---------- words ----------
  const pages = n => n === 1 ? "1 page" : n + " pages", and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], dayList = L => L.length === 1 ? "day " + L[0] : "days " + and(L), rowList = L => and(L.map(x => c(`days[${x - 1}]`)));
  const wet = r => r ? "rainy" : "dry", rain = days => sum(days.map(d => d[D])), pc = m => Math.round(100 * m), dec = m => String(+m.toFixed(3)), one = x => String(+x.toFixed(1)), NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], Cap = t => t[0].toUpperCase() + t.slice(1), times = n => n === 2 ? "twice" : NUM[n] ? NUM[n] + " times" : n + " times";

  const DIARY = ["111011", "101011", "111011", "010111", "101011", "110011", "000000", "100000", "010000", "000100", "010010", "000100"], DAYS = ["100100", "001111", "110111", "010100", "111001", "001000", "100000", "011011"];
  const START = { tricks: ["slips", "signs"], who: ALL, draw: 1, look: 0, diary: DIARY, days: DAYS };
  const text = (k, x, y, v) => ({ s: "text", k, x, y, v }), small = (k, x, y, v) => ({ s: "line", k, a: [x, y + 7], b: [x, y + 7], v }), rect = (k, x, y, w, h, o) => ({ s: "poly", k, pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], ...o });
  const cross = (k, x, y, r = 5) => ({ s: "poly", k, open: true, cls: "bad", pts: [[x - r, y - r], [x + r, y + r], [x, y], [x + r, y - r], [x - r, y + r]] });

  PLAY({
    id: "ml.trees",
    name: { e: "Nine friends say it stays dry. Why do all nine get wet?", c: "Random forest: why the trees must differ" },
    story: { e: "Every morning, nine friends guess: will it rain? They look at five signs of nature and learn from a diary of 12 days.", c: "A decision tree learns yes/no questions from <code>diary</code>. A random forest grows nine trees and lets them vote." },
    task: { e: "Press Next: can nine friends do better than one? Then press friends to choose who votes.", c: "Press Next: can nine trees do better than one? Then press trees to choose which ones vote." },
    press: { e: "Press a friend to leave them out of the vote, or to take them back in.", c: "Press a tree to take it out of the vote, or to put it back." },
    watch: { e: "Where the crosses stand: one below the other, or all over the place?", c: "Where the wrong answers stand: all in the same columns, or spread out?" },
    got: ({ tricks }) => tricks.length ? { e: "Friends who learn the same make the same mistakes, and a vote can't remove those. With different pages and signs, they are wrong on different days, and then the others can outvote them.", c: "Equal trees make equal mistakes, and a vote can't remove those. Random rows (bagging) and random features at each split make the errors differ, so the majority can cancel them." }
      : { e: "Friends who learn the same things from the same pages give the same answers. Nine such votes are worth no more than one.", c: "The same rows and the same rule grow the same tree nine times. Such a forest is worth no more than one tree." },
    quiz: { q: { e: "Two teams of nine vote. In A, each is right 8 days in 10, but all fail together. In B, each is right 7 days in 10, whatever the others say. Which is better?", c: "Forest A: each tree has 80% accuracy, and all err on the same rows. Forest B: 70% each, with independent errors. Nine trees each. Which vote is better?" },
      opts: [{ e: "Team A, because its members are right more often", c: "Forest A, because its trees are right more often" }, { e: "Team B, because its mistakes are spread out", c: "Forest B, because its errors are independent" }, { e: "Both are equally good, because both have nine votes", c: "Both are equally good, because both have nine trees" }], a: 1,
      why: { e: "Team A votes like one person: right on 8 days in 10. In team B, five of nine are rarely wrong on the same day, so its vote is right on about 9 days in 10.", c: "Forest A is worth one tree: 80%. In forest B, five of nine independent trees are rarely wrong on the same row, so the majority is right about 90% of the time." } },
    start: START,
    inputs: [
      { k: "tricks", n: { e: "How they learn", c: "What is random" }, t: "many", opts: [["slips", { e: "everyone draws other pages", c: "slips = True" }], ["signs", { e: "only two signs for each question", c: "k = 2" }]] },
      { k: "who", n: { e: "Who votes", c: "trees that vote" }, t: "many", opts: ALL.map(i => [i, { e: WHO[i], c: `trees[${i}]` }]) },
      { k: "draw", n: { e: "Draw the slips again", c: "seed" }, t: "range", min: 1, max: 40, fmt: (v, code) => code ? String(v) : "draw " + v },
    ],
    check: ({ who }) => who.length ? "" : "Leave at least one friend in the vote.",
    tries: [
      { n: { e: "Everyone learns the same", c: "Nine equal trees" }, inp: { ...START, tricks: [] } },
      { n: { e: "Only the three best friends", c: "Only the three best trees" }, inp: { ...START, who: [1, 5, 8], look: 8 } },
      { n: { e: "Draw all slips again", c: "Another seed" }, inp: { ...START, draw: 4 } },
    ],
    random(r) {
      const day = (y, q) => Array.from({ length: D }, () => r() < q ? y : 1 - y).join("") + y;
      for (let t = 0; t < 4000; t++) {
        const diary = [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0].map(y => day(y, .75)), days = [0, 1, 1, 0, 1, 0, 0, 1].map(y => day(y, .7)); if (new Set(days).size < 8 || diary.slice(0, 6).some(d => diary.slice(6).some(x => x.slice(0, D) === d.slice(0, D)))) continue;
        const inp = { ...START, diary, days, draw: 1 + Math.floor(r() * 40) }, rows = diary.map(d => [...d].map(Number)), first = grow(rows, D, dice(1)), Q = questions(first); if (Q.length !== 3 || !pure(first) || !Q.every(q => questions(q).length < 2 || q === first || q.days.length > 2)) continue;
        const near = [0, 1, 2, 3, 4].map(s => split(rows, s).mixed).sort((a, b) => a - b); if (near[1] - near[0] < .06 || near[0] < .01) continue;
        const M = model(inp), base = M.same.solo[0], V = m => vote(M[m], ALL, M.days), B = V("both"), L = V("slips"); if (base > 6 || base < 4 || B.right <= base || L.right < base || B.right < L.right || B.avg > base + .5) continue;
        if (!V("same").lost.some(x => M.days[x - 1][D] && M.days[x - 1][first.s] !== 1) || new Set(M.both.trees.map(x => x.s)).size < 3 || !M.slips.trees.some(x => x.s !== undefined && x.s !== first.s && deep(x) < 4)) continue;
        return inp;
      }
      return { ...START, draw: 1 + Math.floor(r() * 3) };
    },
    hint: { e: "Look for a column with many crosses. Who is right on that day? Take somebody like that into the team, even if they are weak.", c: "Look for a column with many crosses. Which trees are right there? Keep one of those, even if it's a weak tree." },
    code: R`SIGNS = ["bees", "birds", "cat", "flower", "moon"]

def gini(days):
    p = sum(day["rain"] for day in days) / max(1, len(days))
    return 1 - p * p - (1 - p) * (1 - p)

def split(days, sign):
    yes = [day for day in days if day[sign]]
    no = [day for day in days if not day[sign]]
    mixed = len(yes) * gini(yes) + len(no) * gini(no)
    return mixed / len(days), sign, yes, no

def grow(days, k):
    signs = random.sample(SIGNS, k)
    mixed, sign, yes, no = min(split(days, s) for s in signs)
    if gini(days) - mixed < 1e-9:      # no question helps
        rain = sum(day["rain"] for day in days)
        return lambda day: 2 * rain > len(days)
    below = {True: grow(yes, k), False: grow(no, k)}
    return lambda day: below[day[sign]](day)

def forest(diary, slips, k):
    n, bags = len(diary), [diary] * 9
    if slips:
        bags = [random.choices(diary, k=n) for _ in bags]
    return [grow(bag, k) for bag in bags]

def vote(trees, day):
    rain = sum(tree(day) for tree in trees)
    return 2 * rain > len(trees)`,
    run(inp, add) {
      const M = model(inp), s = {}, step = (o, lines, e, cc, q) => { for (const k of Object.keys(s)) delete s[k]; Object.assign(s, { p: "diary", mode: "same", w: 0, open: 0, at: 0, try: -1, raw: false, scored: false, col: 0, last: false }, o); add(lines, s, e, cc, q); };
      const A = M.same.trees[0], Q = questions(A), V = m => vote(M[m], ALL, M.days), base = V("same"), root = SIGN[A.s], b0 = base.right;
      step({}, null, `The diary is sorted: rainy days on the left, dry days on the right. A dot means that the sign was there that morning. Some signs fit well, but none of them is always right.`,
        `${c("diary")} has 12 rows, sorted here by ${c("rain")}. Each row says ${c("True")} or ${c("False")} for five signs, and a dot means ${c("True")}. No column gives ${c("rain")} every time.`);
      // the first question: try one sign, measure how mixed its two piles are, then try all five
      const S = [0, 1, 2, 3, 4].map(x => split(M.diary, x)), t0 = S.find(x => x.s !== A.s), w0 = SIGN[t0.s];
      step({ try: t0.s, raw: true }, [15, 8, 9], `Ada tries a first question: ${w0.q} That makes two piles. Yes: ${pages(t0.yes.length)}, ${rain(t0.yes)} with rain. No: ${pages(t0.no.length)}, ${rain(t0.no)} with rain. The cleaner the piles, the better the question.`,
        `${c(`split(diary, "${w0.n}")`)} makes two lists: ${c("yes")} has ${t0.yes.length} rows, ${rain(t0.yes)} of them rain, and ${c("no")} has ${t0.no.length} rows, ${rain(t0.no)} of them rain. The purer the lists, the better the question.`);
      step({ try: t0.s }, [10, 4, 5, 11], `How mixed are these piles? Pick any page, put it back, then pick one from the same pile: about ${pc(t0.mixed)} times in 100, their weather differs. So 0 is clean, and 50 is half and half.`,
        `${c("mixed")} is the <b>Gini impurity</b>, weighted over both lists: ${dec(t0.mixed)}. It's the chance that two random rows of the same list differ. 0 is pure, 0.5 is half and half.`);
      const top3 = S.slice().sort((x, y) => x.mixed - y.mixed || x.s - y.s).slice(0, 3).sort((x, y) => x.s - y.s), B0 = S[A.s], other = top3.find(x => x.s !== A.s && (rain(x.yes) === x.yes.length || rain(x.no) === 0) && x.yes.length && x.no.length), clean = [["yes", A.yes], ["no", A.no]].find(x => x[1].leaf !== undefined);
      const piles = x => `Yes: ${rain(x.yes)} rainy, ${x.yes.length - rain(x.yes)} dry. No: ${rain(x.no)} rainy, ${x.no.length - rain(x.no)} dry.`, half = other && (rain(other.yes) === other.yes.length ? other.no : other.yes);
      step({ try: A.s, scored: true, open: 1 }, [15, 16, 19], `The question about ${root.the} leaves the least mixed piles, ${pc(A.mixed)}, so Ada asks it first. ${clean ? `Where the answer is ${clean[0]}, all ${clean[1].days.length} days were ${wet(clean[1].leaf)}: that pile is done.` : "Both piles still hold rainy and dry days, so she goes on with each of them."}`,
        `${c("min")} takes the lowest ${c("mixed")}: ${c(`"${root.n}"`)} with ${dec(A.mixed)}. ${clean ? `The list ${c(clean[0])} is pure, so it becomes a <b>leaf</b> that says ${clean[1].leaf ? "rain" : "dry"}.` : `Neither list is pure, so ${c("grow")} calls itself for both.`}`,
        { q: { e: "Ada tries all five questions. Which one leaves the least mixed piles? Look at the dots.", c: "Which sign gives the lowest <code>mixed</code>? Look at the dots." }, opts: top3.map(x => ({ e: Cap(SIGN[x.s].e), c: SIGN[x.s].n })), a: top3.findIndex(x => x.s === A.s),
          why: { e: `${piles(B0)}${half ? ` With "${SIGN[other.s].e}", one pile is clean, but the other one holds ${rain(half)} rainy and ${half.length - rain(half)} dry days. Both piles count.` : " No other question sorts the pages that well."}`, c: `${piles(B0)}${half ? ` ${c(SIGN[other.s].n)} has one pure list, but the other one is mixed, and ${c("mixed")} weighs both.` : " No other sign sorts the rows that well."}` } });
      // the next questions, each for the pages of one pile only
      Q.slice(1).forEach((t, i) => {
        const n = t.days.length, r = rain(t.days), end = i === Q.length - 2, w = SIGN[t.s];
        step({ at: i + 1, try: t.s, scored: true, open: i + 2 }, [19, 15, 16], end ? `The last mixed pile has only ${pages(n)}, ${r} rainy and ${n - r} dry. The question about ${w.the} parts them: now every pile is clean. ${n < 4 ? `But a question learned from ${NUM[n]} pages may be pure chance.` : "Ada's questions are ready."}` : `${Cap(NUM[n] || String(n))} pages are still in one pile, ${r} rainy and ${n - r} dry. Ada looks for the next question for these pages only, and none sorts them better than the one about ${w.the}.`,
          end ? `The last mixed list has ${n} rows, ${r} rain and ${n - r} dry. ${c(`"${w.n}"`)} splits them, and now every leaf is pure. ${n < 4 ? `But a split learned from ${n} rows may be noise: that's how a deep tree <b>overfits</b>.` : `${c("grow")} returns the finished <b>decision tree</b>.`}` : `${c("grow")} calls itself with the ${n} rows of the mixed list, ${r} rain and ${n - r} dry. Only these rows count now, and ${c(`"${w.n}"`)} gives the lowest ${c("mixed")}: ${dec(t.mixed)}.`);
      });
      // the test: eight new days, for one friend and then for nine. On one of the lost days it rained although the strongest sign was missing: random() sees to that
      const x0 = base.lost.find(x => M.days[x - 1][D] && !M.days[x - 1][A.s]), deeper = A.no.leaf === undefined;
      step({ p: "new", open: Q.length }, [20, 18], `Now come eight new days. Ada follows her questions and is wrong on ${dayList(base.lost)}: ${base.lost.length > 1 ? "the crosses" : "the cross"}. On day ${x0} ${root.no}, ${deeper ? "and she ended at a dry pile. But it rained." : "so she said it stays dry, but it rained."}`,
        `The tree answers for the 8 rows of ${c("days")}, and ${b0} answers are right. In ${c(`days[${x0 - 1}]`)}, ${c(`"${root.n}"`)} is ${c("False")}, ${deeper ? "and the next split doesn't help:" : "so"} the tree says dry, but it rained.`);
      step({ p: "test", mode: "same" }, [23, 26, 29, 30], `The same pages and the same rule give the same questions. So all nine are wrong on ${dayList(base.lost)}, and their vote is worth no more than Ada alone.`,
        `Same rows, same rule, nine equal trees. All of them are wrong in ${rowList(base.lost)}, so ${c("vote")} is right in ${b0} of 8 rows, like a single tree.`,
        { q: { e: `Eight friends learn from the same diary, in the same way as Ada. Then all nine vote. On how many of the 8 days are they right?`, c: `${c("forest")} grows nine trees, each from the whole ${c("diary")} and with all five signs. In how many of the 8 rows is their vote right?` }, opts: [{ e: `On ${b0} days, just like Ada`, c: `In ${b0} rows, like one tree` }, { e: `On about ${b0 + 1} days, because nine know more than one`, c: `In about ${b0 + 1} rows, because nine trees know more` }, { e: "On all 8 days, because they correct each other", c: "In all 8 rows, because they correct each other" }], a: 0,
          why: { e: "Everybody finds the same questions, so everybody makes the same mistakes. Counting the same answer nine times doesn't make it better.", c: "Nothing here is random: the same rows and the same rule give the same splits. A majority of equal answers is that same answer." } });
      const slips = inp.tricks.includes("slips"), signs = inp.tricks.includes("signs"), right = n => n === 8 ? "all 8" : String(n);
      if (slips) {
        const L = V("slips"), F = M.slips.trees, w = ALL.filter(i => F[i].s !== undefined && F[i].s !== A.s && deep(F[i]) < 4).sort((x, y) => tied(F[x]) - tied(F[y]) || questions(F[x]).length - questions(F[y]).length || x - y)[0] ?? 0, T = F[w], cnt = M.diary.map((_, i) => T.days.filter(d => d.page === i).length), most = cnt.indexOf(Math.max(...cnt)), gone = cnt.indexOf(0), n0 = F.filter(t => t.s === A.s).length, equal = L.lost.join() === base.lost.join(), gain = L.right - b0;
        step({ p: "diary", mode: "slips", w, try: T.s === undefined ? -1 : T.s, scored: true, open: questions(T).length > 3 ? 1 : questions(T).length }, [25, 26, 15], `So they need other pages. Twelve times, each friend draws a page number from a hat and puts it back. ${WHO[w]} got page ${most + 1} ${times(cnt[most])} and page ${gone + 1} never${T.s === undefined ? "." : `, so ${WHO[w]} first asks about ${SIGN[T.s].the}.`}`,
          `${c("random.choices")} draws 12 rows with replacement: a <b>bootstrap sample</b>. ${c(`bags[${w}]`)} holds ${c(`diary[${most}]`)} ${times(cnt[most])} and ${c(`diary[${gone}]`)} never${T.s === undefined ? "." : `, so the best first split is ${c(`"${SIGN[T.s].n}"`)} now.`}`);
        // how many still begin with the strongest sign, and what that does to the vote
        const start = n0 === N ? `Still, all nine begin with ${root.the}, the strongest sign.` : n0 > 3 ? `Still, ${NUM[n0]} of the nine begin with ${root.the}, the strongest sign.` : n0 ? `Only ${NUM[n0]} of the nine still ${n0 === 1 ? "begins" : "begin"} with ${root.the}.` : `None of the nine begins with ${root.the} any more.`;
        const startC = n0 ? `${n0 === N ? "All nine" : Cap(NUM[n0]) + " of nine"} trees ${n0 === 1 ? "has" : "have"} ${c(`"${root.n}"`)} at the top${n0 > 3 ? `, the strongest feature in ${c("diary")}` : ""}.` : `No tree has ${c(`"${root.n}"`)} at the top any more.`;
        step({ p: "test", mode: "slips" }, [26, 29, 30], `${start} ${equal ? `${n0 > 3 ? "Most" : "But most"} friends are wrong on the same days as before, so the vote is still right on only ${L.right} days.` : gain > 0 ? `${n0 > 3 ? "But the" : "The"} crosses aren't all in the same columns any more, and that helps${gain > 1 ? "" : " a little"}: the vote is right on ${right(L.right)} days.` : gain ? `This time the vote is even worse than Ada alone: it's right on ${L.right} days.` : `The vote loses other days now, but it's right on ${L.right} days, no more than Ada alone.`}`,
          `${startC} ${equal ? `Most trees still err in the same rows, so ${c("vote")} stays at ${L.right} of 8.` : gain > 0 ? `Their errors differ ${gain > 1 ? "now" : "a little"}, and ${c("vote")} gets ${L.right} of 8.` : gain ? `This time ${c("vote")} gets only ${L.right} of 8.` : `The errors have moved, but ${c("vote")} stays at ${L.right} of 8.`}`);
      }
      if (signs) {
        const m = slips ? "both" : "signs", F = M[m].trees, R = V(m), free = ALL.filter(i => F[i].s !== undefined && !F[i].signs.includes(A.s)), w = free.find(i => !tied(F[i])) ?? free[0] ?? 0, T = F[w], lack = free.length > 0;
        step({ p: "diary", mode: m, w: w, try: T.s === undefined ? -1 : T.s, scored: true, only: T.signs, open: T.s === undefined ? 0 : 1 }, [14, 15], `${slips ? "One more rule: for" : "Everyone keeps the whole diary, but for"} each question, a friend may only choose between two signs, drawn by lot. ${lack ? `So ${root.the} can't win every time: ` : ""}${WHO[w]} first drew ${SIGN[T.signs[0]].the} and ${SIGN[T.signs[1]].the}.`,
          `${c("random.sample(SIGNS, 2)")} leaves only two features for each split. For its first split, ${c(`trees[${w}]`)} may use ${c(`"${SIGN[T.signs[0]].n}"`)} or ${c(`"${SIGN[T.signs[1]].n}"`)}${lack ? `, but not ${c(`"${root.n}"`)}, the strongest one` : ""}.`);
        const better = R.right > b0, equal = R.right === b0, gap = R.avg - b0, than = gap < -1e-9 ? "weaker" : gap < .05 ? "no better" : gap < 1 ? "only a little better" : "better";
        step({ p: "test", mode: m }, [26, 29, 30], better ? `The vote is right on ${right(R.right)} days! On average, the friends alone are ${than} than Ada was. ${gap < 1 ? "But" : "And"} they are wrong on different days, so the others can outvote them.` : equal ? `The vote is right on ${R.right} days, no more than Ada alone. The crosses are spread out more, but on ${dayList(R.lost)} too many of them still meet.` : `The vote is right on only ${R.right} days. With so few pages, luck matters: this time too many crosses meet on ${dayList(R.lost)}.`,
          better ? `${c("vote")} gets ${R.right} of 8. On average, the single trees are ${than} than the first one, but their errors are <b>less correlated</b>, so the majority cancels more of them.${slips ? " That's a random forest." : ""}` : equal ? `${c("vote")} gets ${R.right} of 8, like a single tree. The errors are spread out more, but in ${rowList(R.lost)} most trees are still wrong.` : `${c("vote")} gets only ${R.right} of 8. With 12 rows, luck matters: in ${rowList(R.lost)} most trees are wrong this time.`,
          { q: { e: `Alone, the friends are now right on ${one(R.avg)} days on average. Before, Ada was right on ${b0}. What about the vote of all nine?`, c: `The nine trees now get ${one(R.avg)} of 8 rows right on average. The first tree got ${b0}. What about their vote?` }, opts: [{ e: "Worse than Ada alone", c: "Worse than the first tree" }, { e: "As good as Ada alone", c: "The same as the first tree" }, { e: "Better than Ada alone", c: "Better than the first tree" }], a: better ? 2 : equal ? 1 : 0,
            why: better ? { e: "How good each friend is alone isn't everything. The vote fails when more than half of them are wrong on the same day, and that happens on fewer days now.", c: "How good each tree is alone isn't everything. The vote fails when more than half of them are wrong in the same row, and with different errors that happens in fewer rows." } : { e: "Different mistakes usually help. But with only 12 pages and 8 days it's partly luck, and this time too many crosses fell on the same days.", c: "Different errors usually help. But with 12 rows and 8 test rows it's partly luck, and this time too many errors meet." } });
      }
      // the last step: the friends who really vote
      const m = mode(inp.tricks), R = vote(M[m], inp.who, M.days), n = inp.who.length, solo = inp.who.map(i => M[m].solo[i]), most = Math.max(...R.wrong), day = R.wrong.indexOf(most) + 1, names = and(inp.who.map(i => WHO[i])), trees = and(inp.who.map(i => c(`trees[${i}]`))), all8 = R.right === 8, lose = R.lost.length;
      let e, cc;
      if (n === N) {
        e = m === "same" ? `It doesn't matter who votes now: all nine say the same. As long as everybody learns the same, ${dayList(base.lost)} can't be saved. Press a friend and see.`
          : lose ? `The vote loses ${dayList(R.lost)}, because more than half are wrong there. Press a friend to leave them out: which ones do you really need?` : `On day ${day}, ${NUM[most]} of the nine are wrong.${most === 4 ? " One more, and the vote would lose that day." : ""} Now press friends to leave them out: which ones do you really need?`;
        cc = m === "same" ? `It doesn't matter which trees vote: all nine are equal. Without randomness, ${rowList(base.lost)} can't be saved.` : lose ? `${c("vote")} loses ${rowList(R.lost)}: more than half of the trees are wrong there. Press a tree to take it out.` : `In ${c(`days[${day - 1}]`)}, ${NUM[most]} of nine trees are wrong.${most === 4 ? " One more, and the majority would be wrong." : ""} Press trees to take them out: which ones do you really need?`;
      } else if (n === 1) {
        e = `Only ${names} is left, and right on ${right(R.right)} days${m === "same" ? ", like all nine together. The others would say the same." : all8 ? `. But 8 days are few: when ${names} is wrong, nobody is there to outvote that.` : `. On ${dayList(R.lost)}, nobody can outvote ${names}. Who can you take in to make it better?`}`;
        cc = `Only ${trees} votes: ${R.right} of 8 rows are right. A forest with one tree is just that tree.`;
      } else {
        // why these days are lost: all are wrong, or more than half, or it's a draw, which counts as dry
        const draw = R.lost.filter(x => 2 * R.wrong[x - 1] === n), more = R.lost.filter(x => 2 * R.wrong[x - 1] > n), everyone = R.lost.every(x => R.wrong[x - 1] === n), is = lose === 1 ? "is" : "are", each = solo.every(x => x === solo[0]);
        const alone = n > 3 ? `alone they are right on ${one(R.avg)} days on average, together on ${R.right}` : each ? `alone each is right on ${solo[0]} days, together ${R.right === solo[0] ? "also " : ""}on ${R.right}` : `alone they are right on ${and(solo.map(String))} days, together on ${R.right}`;
        const note = all8 ? "On no day are more than half of them wrong." : m === "same" ? "They all say the same, so it doesn't matter who votes." : everyone ? `On ${dayList(R.lost)} all of them are wrong, and nobody is there to outvote that.` : draw.length ? `${more.length ? `On ${dayList(more)} more than half are wrong. ` : ""}On ${dayList(draw)} it's a draw, and a draw counts as "dry".` : R.right > Math.max(...solo) ? `Their crosses are spread out, so only ${dayList(R.lost)} ${is} lost.` : R.right < Math.min(...solo) ? `That's worse than each of them: their crosses meet on ${dayList(R.lost)}.` : `They lose ${dayList(R.lost)}, because more than half of them are wrong there.`;
        const noteC = all8 ? "In no row are more than half of them wrong." : m === "same" ? "Equal trees, equal answers." : everyone ? `All of them are wrong in ${rowList(R.lost)}, so no vote can save ${lose === 1 ? "it" : "them"}.` : draw.length ? `${more.length ? `In ${rowList(more)} more than half are wrong. ` : ""}A tie, as in ${rowList(draw)}, counts as dry: ${c("2 * rain > len(trees)")} is False.` : R.right > Math.max(...solo) ? `Their errors are spread out, so only ${rowList(R.lost)} ${is} lost.` : R.right < Math.min(...solo) ? `Worse than each of them: their errors meet in ${rowList(R.lost)}.` : `In ${rowList(R.lost)}, more than half of them are wrong.`;
        e = `${n < 4 ? names : `These ${NUM[n]}`}: ${alone}. ${note}`;
        cc = `${n < 4 ? trees : `These ${NUM[n]} trees`}: ${n > 3 ? one(R.avg) + " of 8 on average" : each ? solo[0] + " of 8 each" : and(solo.map(String)) + " of 8"}, ${R.right} together. ${noteC}`;
      }
      step({ p: "test", mode: m, last: true, col: n === N && !lose && m !== "same" ? day : 0 }, [29, 30], e, cc);
      const out = F => [F.said.map(L => L.map(Boolean)), vote(F, inp.who, M.days).rain.map(Boolean)];
      return { first: S.map(x => x.mixed), alone: M.same.said[0].map(Boolean), same: out(M.same), slips: out(M.slips), signs: out(M.signs), both: out(M.both) };
    },
    draw(s, { inp, code }) {
      const v = (e, cc) => code ? cc : e, M = model(inp), F = M[s.mode], label = i => v(WHO[i], `trees[${i}]`);
      // a sheet of days: a column for each day, a row for each sign, a dot where the sign was there
      const sheet = (cols, X, o) => {
        const S = [], y = i => 47 + 21 * i + (i > 4 ? 7 : 0), bottom = o.extra ? 165 : 143;
        if (s.try >= 0) S.push(rect("try", 1, y(s.try) - 10, 344, 20, { fill: s.scored ? "var(--okbg)" : "var(--acsoft)", line: "none" }));
        cols.forEach((d, i) => { S.push({ s: "pic", k: "w" + i, x: X(i), y: 9, r: 16, pic: d[D] ? "rain" : "sun" }, small("n" + i, X(i), 29, String((d.page === undefined ? i : d.page) + (code ? 0 : 1)))); });
        SIGN.forEach((g, r) => { S.push({ s: "pic", k: "p" + r, x: 11, y: y(r), r: 17, pic: g.pic }, text("t" + r, 61, y(r), v(g.e, g.n))); cols.forEach((d, i) => { if (d[r]) S.push({ s: "dot", k: `d${r}-${i}`, x: X(i), y: y(r), r: 4.5, cls: r === s.try ? "on" : "seen", fill: r === s.try ? undefined : "var(--acline)" }); }); });
        return { S, y, bottom };
      };
      const boards = [];
      if (s.p === "diary") {
        const T = F.trees[s.w], Q = questions(T), t = Q[s.at] || T, here = new Set(t.days), cols = T.days.slice().sort((a, b) => a.page - b.page), wetN = rain(cols), X = i => 118 + 16.2 * i + (i >= wetN ? 6 : 0), { S, y, bottom } = sheet(cols, X, {});
        // pages of other piles, and signs that weren't drawn, fade
        const fade = (k, x, yy, w, h) => S.push(rect(k, x, yy, w, h, { fill: "var(--soft)", line: "none" }));
        cols.forEach((d, i) => { if (!here.has(d)) fade("f" + i, X(i) - 8.1, -2, 16.2, bottom + 2); });
        if (s.only) SIGN.forEach((_, r) => { if (!s.only.includes(r)) fade("o" + r, 0, y(r) - 10, 346, 20); });
        if (wetN && wetN < cols.length) S.push({ s: "line", k: "cut", a: [X(wetN) - 11, 0], b: [X(wetN) - 11, bottom], cls: "dim" });
        if (s.try >= 0) S.push(rect("frame", 1, y(s.try) - 10, 344, 20, { cls: s.scored ? "ok" : "on", fill: "none" }), small("m", 328, 29, "mixed"));
        if (s.try >= 0) SIGN.forEach((_, r) => { if (s.only && !s.only.includes(r)) return; const x = split(t.days, r), on = s.scored || r === s.try && !s.raw; S.push(text("m" + r, 328, y(r), on ? v(String(pc(x.mixed)), x.mixed.toFixed(2)) : "?")); });
        boards.push({ t: "scene", k: "sheet", h: bottom + 14, x: [0, 346], y: [0, bottom], down: true, mw: 480, cap: s.mode === "slips" || s.mode === "both" ? v(`The 12 pages ${WHO[s.w]} drew from the hat`, `bags[${s.w}], sorted by rain`) : v("The diary, sorted: rainy days, then dry days", "diary, sorted by rain"), alt: v("Twelve pages of the diary with the weather and five signs", "Twelve training rows with rain and five features"), shapes: S });
        // a question that Ada only tries: its two piles. null: rainy and dry days in one pile
        const x = s.try >= 0 && !s.scored && split(t.days, s.try), pile = L => ({ days: L, leaf: rain(L) % L.length ? null : rain(L) ? 1 : 0 });
        boards.push(x ? treeOf({ days: t.days, s: x.s, yes: pile(x.yes), no: pile(x.no) }, 1, v("The two piles", "yes and no"), v) : treeOf(T, s.open, v(s.w || s.mode !== "same" ? `The questions of ${WHO[s.w]}` : "Ada's questions", `trees[${s.w}]`), v));
      } else if (s.p === "new") {
        const T = F.trees[0], X = i => 126 + 25 * i, { S, y, bottom } = sheet(M.days, X, { extra: true });
        S.push(rect("row", 1, y(5) - 10, 344, 21, { cls: "on", fill: "var(--card)" }), text("t5", 50, y(5), v("Ada says", "tree(day)")), text("sc", 331, y(5), `${F.solo[0]}`), small("sh", 331, y(5) - 17, "right"));
        M.days.forEach((d, i) => { S.push({ s: "pic", k: "a" + i, x: X(i), y: y(5), r: 16, pic: F.said[0][i] ? "rain" : "sun" }); if (F.miss[0][i]) S.push(cross("x" + i, X(i), y(5), 8)); });
        boards.push({ t: "scene", k: "sheet", h: bottom + 18, x: [0, 346], y: [0, bottom + 4], down: true, mw: 480, cap: v("Eight new days, and what Ada says", "The 8 rows of days, and what the tree says"), alt: v("Eight new days with their weather, the five signs and Ada's answers", "Eight test rows with rain, five features and the tree's answers"), shapes: S });
        boards.push(treeOf(T, s.open, v("Ada's questions", "trees[0]"), v));
      } else {
        const who = s.last ? inp.who : ALL, R = vote(F, who, M.days), S = [], X = i => 92 + 27 * i, y = i => 51 + 28 * i, yw = 304, better = R.right > M.same.solo[0];
        if (s.col) S.push(rect("col", X(s.col - 1) - 13, 0, 26, yw + 33, { cls: "on", fill: "var(--acsoft)" }));
        S.push(small("h1", 45, 30, v("asks first", "first split")), small("h2", 326, 30, "right"));
        M.days.forEach((d, i) => { S.push({ s: "pic", k: "w" + i, x: X(i), y: 9, r: 18, pic: d[D] ? "rain" : "sun" }, small("n" + i, X(i), 30, String(i + (code ? 0 : 1)))); });
        F.trees.forEach((t, r) => {
          const on = who.includes(r), dim = on ? "" : "dim"; S.push(rect("r" + r, 1, y(r) - 14.5, 344, 29, { cls: dim, fill: !on || s.col ? "transparent" : "var(--card)", line: s.last ? "var(--acline)" : "var(--plane)", tap: s.last ? "f" + r : undefined, lbl: v(`${WHO[r]}, ${t.s === undefined ? "asks nothing" : "first asks about " + SIGN[t.s].the}, right on ${F.solo[r]} days. ${on ? "Leave out" : "Take back in"}`, `trees[${r}], ${t.s === undefined ? "no split" : "first split " + SIGN[t.s].n}, right in ${F.solo[r]} rows. ${on ? "Take out" : "Put back"}`) }));
          S.push({ ...text("t" + r, 22, y(r), v(WHO[r], "[" + r + "]")), cls: dim }, { s: "pic", k: "q" + r, x: 58, y: y(r), r: 18, pic: t.s === undefined ? t.leaf ? "rain" : "sun" : SIGN[t.s].pic }, { ...text("c" + r, 326, y(r), String(F.solo[r])), cls: dim });
          F.miss[r].forEach((x, i) => { if (x) S.push(on ? cross(`x${r}-${i}`, X(i), y(r)) : { ...cross(`x${r}-${i}`, X(i), y(r), 4), cls: "dim" }); });
        });
        S.push(small("wl", 40, yw, v("wrong", "wrong")), rect("vr", 1, yw + 9, 344, 25, { cls: better ? "ok" : R.right < M.same.solo[0] ? "bad" : "on", fill: better ? "var(--okbg)" : R.right < M.same.solo[0] ? "var(--badbg)" : "var(--card)" }), text("vl", 40, yw + 21, v("the vote", "vote")), text("vs", 326, yw + 21, String(R.right)));
        M.days.forEach((_, i) => { S.push(small("wn" + i, X(i), yw, String(R.wrong[i]))); if (R.lost.includes(i + 1)) S.push(cross("v" + i, X(i), yw + 21, 7)); });
        boards.push({ t: "scene", k: "test", can: v("Press a friend: in or out of the vote", "Press a tree: in or out of the vote"), h: yw + 50, x: [0, 346], y: [0, yw + 36], down: true, mw: 480, cap: v("Eight new days. A cross: wrong on that day", "The 8 rows of days. A cross: wrong answer"), alt: v("Nine friends, eight new days, and a cross wherever a friend was wrong", "Nine trees, eight test rows, and a cross for each wrong answer"), shapes: S });
        const three = inp.tricks.length > 1, ways = three ? ["same", "slips", "both"] : ["same", ...inp.tricks], at = ways.indexOf(s.mode), name = { same: v("same diary", "k=5"), slips: v("other pages", "bags, k=5"), signs: v("two signs", "k=2"), both: v("+ two signs", "bags, k=2") }, val = ways.slice(0, at + 1).map(m => vote(M[m], s.last && m === s.mode ? who : ALL, M.days));
        boards.push({ t: "bars", k: "sum", max: 8, cap: v("The vote: right on how many of 8 days?", "vote: right in how many of 8 rows?"), items: ways.map((m, i) => ({ k: m, n: name[m], v: i > at ? 0 : val[i].right, show: i > at ? "?" : `${val[i].right}`, cls: i !== at ? "" : val[i].right > val[0].right ? "ok" : "on" })) });
        boards.push({ t: "grid", k: "avg", more: true, cap: v("Right on how many days? One alone (on average), and the vote", "Rows right: one tree (on average), and vote"), cols: v(["alone", "vote"], ["tree", "vote"]), rows: ways.slice(0, at + 1).map(m => name[m]), cells: val.map(x => [{ v: one(x.avg) }, { v: x.right }]) });
        boards.push({ t: "grid", k: "signs", more: true, cap: v("The signs of these days. A cross: it pointed to the wrong weather", "The features of days. A cross: not equal to rain"), rows: M.days.map((_, i) => v("day " + (i + 1), `days[${i}]`)), cols: SIGN.map(g => g.n + "\u00a0"), cells: M.days.map(d => SIGN.map((_, r) => ({ v: d[r] ? "●" : "", cls: d[r] !== d[D] ? "bad" : "" }))) });
        if (s.last) boards.push({ t: "lines", k: "path", more: true, cap: v(`The questions of ${WHO[inp.look]}`, `trees[${inp.look}], written with if and else`), items: outline(F.trees[inp.look], code).map((x, i) => ({ k: i, v: x })) });
      }
      return boards;
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.who = ALL.filter(x => x === i ? !inp.who.includes(x) : inp.who.includes(x)); inp.look = i; return { inp }; },
    goals: [
      { n: { e: "Let just three friends vote, and get all eight days right", c: "Let just three trees vote, and get all 8 rows right" }, ok: x => x.end && x.inp.who.length === 3 && x.result[mode(x.inp.tricks)][1].every((r, i) => r === (x.inp.days[i][D] === "1")), by: { inp: { ...START, who: [1, 3, 7], look: 3 } } },
      { n: { e: "Find three friends whose vote is worse than each one of them alone", c: "Find three trees whose vote is worse than each single one of them" }, ok: x => { if (!x.end || x.inp.who.length !== 3) return false; const M = model(x.inp), F = M[mode(x.inp.tricks)], R = vote(F, x.inp.who, M.days); return x.inp.who.every(i => F.solo[i] > R.right); }, by: { inp: { ...START, who: [0, 3, 6], look: 6 } } },
      { n: { e: "Give everybody the whole diary, and still get a better vote than Ada alone", c: "Give every tree the whole diary, and still get a better vote than one tree" }, ok: x => { if (!x.end || x.inp.tricks.includes("slips")) return false; const M = model(x.inp); return vote(M[mode(x.inp.tricks)], x.inp.who, M.days).right > M.same.solo[0]; }, by: { inp: { ...START, tricks: ["signs"] } } },
    ],
    think: ["Before you trust a vote, ask where the voters learned it. <b>If it's all from one source, count them as one.</b>", "A tree takes the question that sorts best right now, and never looks back. With a few other pages, another question can win, and then everything below it changes too.", "A single tree that asks until every pile is clean also learns what happened by chance. Stop it earlier, or let many trees vote.", "Do you want to improve a team? Take somebody who is right where the others are wrong, even if that person is weaker alone."],
    life: ["Guess how many sweets are in a jar: the middle of many guesses is often close, as long as nobody hears what the others say.", "Ten websites that copied the same article are one source, not ten.", "Weather services run their computer model many times with slightly different starting values, and compare what comes out."],
    map: [["A page of the diary", "A training row"], ["A sign, such as a ring around the moon", "A feature"], ["How mixed the two piles are, 0 to 50", "Weighted Gini impurity, 0 to 0.5"], ["A pile in which all days agree", "A leaf"], ["One friend's questions", "A decision tree"], ["Page numbers from the hat, each put back", "A bootstrap sample: <code>random.choices</code>"], ["Two signs drawn for each question", "A random subset of features at each split"], ["The vote of all nine", "The random forest's prediction"]],
    limit: "The diary and the days are invented, and picked so that you can see the effect. Whether such signs really tell the weather is another matter. With 12 pages and 8 days, luck plays a big part: draw the slips again, and now and then the vote wins nothing. Real forests learn from far more rows and often have a hundred trees or more, so they depend much less on luck.",
    pre: `class random:
    state = 1
    def roll(n):
        random.state = random.state * 16807 % 2147483647
        return random.state % n
    def choices(seq, k):
        return [seq[random.roll(len(seq))] for _ in range(k)]
    def sample(seq, k):
        pool = list(seq)
        return [pool.pop(random.roll(len(pool))) for _ in range(k)]`,
    py: inp => `row = lambda bits: dict(zip(SIGNS + ["rain"], [b == "1" for b in bits]))
diary, days, who = [row(b) for b in ${JSON.stringify(inp.diary)}], [row(b) for b in ${JSON.stringify(inp.days)}], ${JSON.stringify(inp.who)}
def tell(slips, k):
    random.state = ${inp.draw + SEED}
    trees = forest(diary, slips, k)
    return [[[tree(day) for day in days] for tree in trees], [vote([trees[i] for i in who], day) for day in days]]
first = [split(diary, s)[0] for s in SIGNS]
tree = grow(diary, 5)
alone = [tree(day) for day in days]
RESULT = {"first": first, "alone": alone, "same": tell(False, 5), "slips": tell(True, 5), "signs": tell(False, 2), "both": tell(True, 2)}`,
    tol: 1e-9,
  });

  // the same questions as lines, one below the other: this fits for a tree of any size
  function outline(t, code, d = 0, lead = "") {
    const n = t.days.length, gap = "  ".repeat(d);
    const same = sum(t.days.map(x => x[D] === t.leaf ? 1 : 0)), below = (x, w) => outline(x, code, d + 1, w);
    if (t.leaf !== undefined) return [code ? `${gap}return ${t.leaf ? "True " : "False"} # ${same === n ? "" : same + " of "}${n} row${n === 1 ? "" : "s"}` : `${gap}${lead}${same === n ? "" : "mostly "}${t.leaf ? "rain" : "dry"} (${n} page${n === 1 ? "" : "s"})`];
    return code ? [`${gap}if day["${SIGN[t.s].n}"]:`, ...below(t.yes), `${gap}else:`, ...below(t.no)] : [`${gap}${lead}${SIGN[t.s].e}?`, ...below(t.yes, "yes: "), ...below(t.no, "no: ")];
  }

  // the questions of one friend as a tree: the first `open` questions are known, the rest are piles that are still mixed
  function treeOf(T, open, cap, v) {
    const all = questions(T), known = new Set(all.slice(0, open)), id = new Map(), nodes = [], edges = []; let n = 0;
    const kids = t => t.leaf === undefined && known.has(t) ? [t.yes, t.no] : [], key = t => { if (!id.has(t)) id.set(t, "n" + n++); return id.get(t); }, back = {};
    const go = t => { back[key(t)] = t; kids(t).forEach(go); }; go(T);
    const levels = (t, d = 0) => Math.max(d, ...kids(t).map(k => levels(k, d + 1))), H = levels(T), at = PLAYER.layTree("n0", k => kids(back[k]).map(key), { w: 318, top: 22, dy: 47, pad: 24, gap: 96 });
    for (const [k, t] of Object.entries(back)) {
      const q = kids(t).length > 0, m = t.days.length, leaf = t.leaf !== undefined && t.leaf !== null;
      nodes.push({ k, x: at[k][0], y: at[k][1], pw: 34, lab: "right", pic: q ? SIGN[t.s].pic : leaf ? t.leaf ? "rain" : "sun" : "notebook", v: q ? v(SIGN[t.s].e + "?", `"${SIGN[t.s].n}"`) : v(m === 1 ? "1 page" : `${m} pages`, m === 1 ? "1 row" : `${m} rows`), cls: q ? "on" : leaf ? "seen" : "wait" });
      kids(t).forEach((x, i) => edges.push({ a: k, b: key(x), v: v(i ? "no" : "yes", i ? "False" : "True") }));
    }
    return { t: "graph", k: "tree", h: 47 * H + 46, mw: 480, cap, alt: v("Yes/no questions, with piles of pages below them", "A decision tree with its splits and leaves"), nodes, edges };
  }
})();
// ==== ml.knn ====
// A map of 16 villages that say hey or ahoy: the nearest ones vote on the word for a new place, and the number of voters decides what the map looks like.
(() => {
  const c = t => `<code>${t}</code>`, W = 34, H = 21, KS = [1, 3, 5, 9, 16];
  // ---------- the algorithm, as in the Python code. A village is [x, y, word] ----------
  const nearest = (V, p, k) => V.map(v => ({ v, d: Math.sqrt((v[0] - p[0]) ** 2 + (v[1] - p[1]) ** 2) })).sort((a, b) => a.d - b.d).slice(0, k);
  const count = L => { const votes = {}; for (const n of L) votes[n.v[2]] = (votes[n.v[2]] || 0) + 1; return votes; };
  const top = votes => Object.entries(votes).reduce((a, b) => b[1] > a[1] ? b : a)[0];   // a draw: the word that was met first
  const predict = (V, p, k) => top(count(nearest(V, p, k)));
  const atlas = (V, k) => Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => predict(V, [x, y], k)));
  const guess = (V, i, k) => predict(V.filter((_, j) => j !== i), V[i], k), hits = (V, k) => V.map((v, i) => guess(V, i, k) === v[2]), score = (V, k) => hits(V, k).filter(Boolean).length;
  // the same maps are needed again and again while somebody plays
  let memo = {}; const once = (V, name, f) => { const id = JSON.stringify(V); if (memo.id !== id) memo = { id }; return memo[name] === undefined ? memo[name] = f() : memo[name]; };
  const mapOf = (V, k) => once(V, "m" + k, () => atlas(V, k)), scoreOf = (V, k) => once(V, "s" + k, () => score(V, k));
  // ---------- places: whole kilometres, not inside a village, and not in the lake ----------
  const free = ({ villages, lake }, x, y) => x >= 0 && y >= 0 && x < W && y < H && villages.every(v => (v[0] - x) ** 2 + (v[1] - y) ** 2 >= 6.25) && ((lake[0] - x) / 3) ** 2 + ((lake[1] - y) / 2.4) ** 2 >= 1;
  const settle = (inp, px, py, key) => { let best = null, far = 1e9; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (key === "x" && x !== px || key === "y" && y !== py || !free(inp, x, y)) continue; const d = (x - px) ** 2 + (y - py) ** 2; if (d < far) { far = d; best = [x, y]; } } return best || settle(inp, px, py); };
  // villages that differ from their three nearest neighbours
  const odd = V => V.map((v, i) => nearest(V.filter((_, j) => j !== i), v, 3).every(n => n.v[2] !== v[2]) ? i : -1).filter(i => i >= 0);
  const captain = ({ villages: V, lake }) => { const far = i => Math.hypot(V[i][0] - lake[0], V[i][1] - lake[1]); return once(V, "cap", () => odd(V).filter(i => V[i][2] === "ahoy").sort((a, b) => far(b) - far(a))[0]); };

  // seven maps: first the lake, then the villages with a for ahoy and h for hey. Each has one exception on both sides
  const MAPS = [
    "27,9 7,2h 4,15h 28,16h 9,7a 2,10h 22,10a 13,10h 23,4a 14,18h 2,2h 12,3h 17,4h 30,6a 8,18h 23,16a 31,12a",
    "25,9 30,12h 11,13h 15,7h 15,2h 27,17a 2,18h 24,4a 6,11a 10,2h 30,3a 20,17a 23,13a 7,17h 2,6h 9,7h 15,18h",
    "26,12 9,2h 2,4h 31,14h 28,6a 12,13h 2,16h 20,15a 21,9a 8,18h 16,7h 27,17a 7,10a 14,2h 23,4a 14,18h 2,10h",
    "27,12 2,9h 23,16a 3,16h 3,2h 7,13a 31,14a 13,16h 27,4a 12,9h 17,9h 16,2h 7,7h 31,7h 18,18h 22,4a 24,9a",
    "24,9 8,2h 14,12h 13,3h 6,8a 20,11a 20,18a 31,11h 21,5a 28,15a 30,4a 4,18h 2,4h 11,8h 10,17h 2,13h 7,13h",
    "27,9 9,7a 30,2a 31,11h 22,16a 19,12a 23,7a 10,18h 9,12h 30,17a 15,5h 14,12h 5,15h 15,18h 10,2h 3,2h 3,9h",
    "27,10 15,11h 23,12a 27,16a 6,12a 6,2h 26,4a 11,6h 18,5h 11,15h 31,13h 2,8h 7,18h 22,17a 31,8a 17,18h 14,2h",
  ].map(m => { const [lake, ...V] = m.split(" "); return { lake: lake.split(",").map(Number), villages: V.map(v => [...v.slice(0, -1).split(",").map(Number), v.endsWith("a") ? "ahoy" : "hey"]) }; });
  const START = { x: 6, y: 8, k: 3, ...MAPS[0] };
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], num = n => NUM[n] || String(n), b = w => `<b>${w}</b>`, km = d => d.toFixed(1) + " km", dec = d => String(+d.toFixed(2)), other = w => w === "hey" ? "ahoy" : "hey", vil = n => n === 1 ? "1 village" : n + " villages", says = n => n === 0 ? "none says" : n === 1 ? "1 says" : n + " say", kk = n => c("k\u00a0=\u00a0" + n);

  PLAY({
    id: "ml.knn",
    name: { e: "The nearest village says ahoy. Why do you say hey?", c: "k-nearest neighbours: how many should vote?" },
    story: { e: "You are on a bike tour. In some villages people greet you with \"hey\", in others with \"ahoy\". You have notes from 16 villages.", c: "<code>villages</code> has 16 rows: x, y and the word people say. k-NN guesses the word for a new <code>place</code>." },
    task: { e: "Press Next: which word do you say tonight? Then press another place, or let more villages count.", c: "Press Next: which word does the vote give? Then press another <code>place</code> or another <code>k</code>." },
    press: { e: "A place on the map: your bike goes there. A number: that many of the nearest villages count.", c: "A point on the map: the new <code>place</code>. A number: the new <code>k</code>." },
    watch: { e: "The small blue patch far from the lake: what happens to it when more villages count?", c: "The small island of \"ahoy\": what happens to it when k grows?" },
    got: { e: "One village alone may be an exception, and all together forget where you are. A few near ones outvote the exception and still know the place.", c: "With k = 1 the model copies every noisy row (overfitting). With k = all rows it only knows the majority class (underfitting). Test values in between on rows it hasn't seen." },
    quiz: { q: { e: "A film site asks the 5 people most like you which film to suggest. Then it asks all 5,000 members instead of 5. What happens?", c: "A k-NN model has 5,000 training rows and k = 5. Somebody sets k = 5,000. What happens?" },
      opts: [{ e: "The tips get better: more people know more", c: "It gets more accurate: more rows count" }, { e: "Everybody gets the same tip", c: "Every query gets the same class" }, { e: "Nothing: the 5 most alike still decide", c: "Nothing: the nearest rows still decide" }], a: 1,
      why: { e: "When all 5,000 count, it doesn't matter who you are like. The vote is the same for everybody, so everybody gets what most members like.", c: "All rows are in every list, so the votes are the same for each query. The answer is always the majority class: the model underfits." } },
    start: START,
    inputs: [
      { k: "k", n: { e: "How many villages count", c: "k" }, t: "range", min: 1, max: 16 },
      { k: "x", n: { e: "Your bike: how far to the right", c: "place[0]" }, t: "range", min: 0, max: W - 1, fmt: (v, code) => code ? String(v) : v + " km" },
      { k: "y", n: { e: "Your bike: how far down", c: "place[1]" }, t: "range", min: 0, max: H - 1, fmt: (v, code) => code ? String(v) : v + " km" },
    ],
    fix(inp, key) { if (key !== "k" && !free(inp, inp.x, inp.y)) [inp.x, inp.y] = settle(inp, inp.x, inp.y, key); return inp; },
    check: inp => inp.k < 1 || inp.k > inp.villages.length ? `Let between 1 and ${inp.villages.length} villages count.` : free(inp, inp.x, inp.y) ? "" : "There is a village or the lake. Press a free place on the map.",
    tries: [
      { n: { e: "Only the nearest village counts", c: "k = 1" }, inp: { ...START, k: 1 } },
      { n: { e: "At the lake, but all 16 count", c: "k = 16, next to the lake" }, inp: { ...START, x: 26, y: 13, k: 16 } },
      { n: { e: "The same place, but 5 count", c: "k = 5 at the same place" }, inp: { ...START, x: 26, y: 13, k: 5 } },
    ],
    random(r) {
      // one of the maps, perhaps turned over, and a place where not every number says the same
      const one = L => L[Math.floor(r() * L.length)], m = one(MAPS), fx = r() < .5, fy = r() < .5, turn = ([x, y, ...w]) => [fx ? W - 1 - x : x, fy ? H - 1 - y : y, ...w], V = m.villages.map(turn), lake = turn(m.lake), P = [];
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (free({ villages: V, lake }, x, y) && new Set([1, 3, 5, 9].map(k => predict(V, [x, y], k))).size > 1) P.push([x, y]);
      const [x, y] = one(P); return { x, y, k: one([1, 3, 3, 5, 5, 7, 9]), lake, villages: V };
    },
    hint: { e: "The edge of the blue area moves when more villages count. Go to a place near it, and compare the words for 1, 3 and 5 villages. An even number of villages can end in a draw.", c: "The decision boundary moves with k. Go to a place near it and compare k = 1, 3 and 5. An even k can end in a tie." },
    code: R`WIDE, HIGH = 34, 21

def nearest(villages, place, k):
    def away(village):
        return math.dist(village[:2], place)
    return sorted(villages, key=away)[:k]

def predict(villages, place, k):
    votes = Counter()
    for x, y, word in nearest(villages, place, k):
        votes[word] += 1
    return votes.most_common(1)[0][0]

def atlas(villages, k):           # the word for every place
    return [[predict(villages, (x, y), k)
             for x in range(WIDE)] for y in range(HIGH)]

def score(villages, k):           # cover one, ask the others
    right = 0
    for i, (x, y, word) in enumerate(villages):
        others = villages[:i] + villages[i + 1:]
        if predict(others, (x, y), k) == word:
            right += 1
    return right`,
    run(inp, add) {
      const V = inp.villages, N = V.length, p = [inp.x, inp.y], k = inp.k, L = nearest(V, p, N), s = {}, say = predict(V, p, k), all = predict(V, p, N);
      const step = (o, lines, e, cc, q) => { for (const x of Object.keys(s)) delete s[x]; Object.assign(s, { mode: "notes", n: 0, k, seen: [] }, o); add(lines, s, e, cc, q); };
      const tally = n => { const v = count(L.slice(0, n)); return [v.hey || 0, v.ahoy || 0]; }, though = L[0].v[2] === say ? "" : `, although the nearest village says ${L[0].v[2]}`, votes = n => c(`{${Object.entries(count(L.slice(0, n))).map(([w, x]) => `"${w}":\u00a0${x}`).join(", ")}}`), q = w => c(`"${w}"`);
      step({}, null, `These are your notes: ${N} villages, and the word people greet you with. You don't have to find a rule in them. You just keep the list.`,
        `${c("villages")} has ${N} rows: x, y and a word. k-NN has no training step: it keeps the rows and waits for a question. That's called <b>lazy learning</b>.`);
      step({ mode: "measure" }, [10, 6, 5], `Tonight you stop where the bike is, and you have no note for this place. So you measure the way to all ${N} villages: any of them could be the nearest.`,
        `${c("sorted")} calls ${c("away")} for every row: ${N} <b>Euclidean distances</b> for one question. All the work happens now, so with millions of rows and no index, every answer is slow.`);
      // the circle grows until it holds k villages
      const verdict = n => { const [h, a] = tally(n), tie = h === a, m = Math.max(h, a), l = Math.min(h, a); return tie ? { e: `${n === 2 ? "One against one" : `${h} say hey and ${a} say ahoy: a draw`}. In a draw the nearest village decides, so you say ${b(say)} tonight.`, c: `${votes(n)} is a tie, and ${c("most_common")} then puts the word first that it met first. That's the nearest one: ${q(say)}.` }
        : { e: `That's ${l ? m + " against " + l : m === 2 ? "both of them" : `all ${m}`}, so you say ${b(say)} tonight${though}.`, c: `${c("votes")} is ${votes(n)}, and ${c("most_common(1)")} returns the word of the <b>majority</b>: ${q(say)}.` }; };
      for (let n = 1; n <= Math.min(3, k); n++) {
        const x = L[n - 1], w = x.v[2], last = n === k, v = last && n > 1 ? verdict(n) : null, [h, a] = tally(n), o = { mode: "ask", n };
        if (n === 1) step(o, last ? [11, 12] : [11], `The nearest village is ${km(x.d)} away, and people there say ${b(w)}. ${last ? `Only this one counts, so you say ${w} tonight. If it's an exception, you copy its mistake.` : `If only this one counted, you'd say ${w} tonight.`}`,
          `The first row after sorting is ${dec(x.d)} away and votes ${q(w)}. ${last ? `With ${kk(1)}, this single row is the whole vote.` : `With ${kk(1)}, it would decide alone.`}`);
        else step(o, last ? [11, 12] : [11], `The ${n === 2 ? "second" : "third"} one is ${km(x.d)} away and says ${b(w)}${w === L[n - 2].v[2] ? " too" : ""}. ${v ? v.e : h === a ? k === 3 ? "One against one: the third village will decide." : "One against one so far." : n === 2 ? `Two for ${w}. Let's hear the next one.` : `${Math.max(h, a)} against ${Math.min(h, a)} so far, and ${num(k - 3)} more will count.`}`,
          `The ${n === 2 ? "second" : "third"} row is ${dec(x.d)} away and votes ${q(w)}. ${v ? v.c : `${c("votes")} is now ${votes(n)}.`}`);
      }
      if (k > 3) { const [h, a] = tally(k), v = verdict(k), tie = h === a; step({ mode: "ask", n: k }, [11, 12], `${k === N ? `Now all ${N} villages count` : `The circle grows until it holds ${k} villages`}: ${says(h)} hey, ${says(a)} ahoy. ${tie ? "In a draw the nearest village decides, so" : "So"} you say ${b(say)} tonight${tie ? "" : though}.`, `The loop goes on to the ${k === N ? "last row" : `${k}th row`}, ${dec(L[k - 1].d)} away. ${v.c}`); }
      // the same question for every place on the map
      const cap = captain(inp), C = V[cap], M = x => mapOf(V, x), size = x => M(x).flat().filter(w => w === "ahoy").length, blue = x => size(x) > 0, gone = x => cap === undefined || M(x)[C[1]][C[0]] === "hey";
      // is the area at the lake still there, and is its edge really shorter, even without the one around the captain's village?
      const edge = m => m.flatMap((r, y) => r.map((w, i) => (i && w !== r[i - 1] ? 1 : 0) + (y && w !== m[y - 1][i] ? 1 : 0))).reduce((x, y) => x + y), still = M(k)[inp.lake[1]][inp.lake[0]] === "ahoy" && size(k) > .6 * size(1), less = size(k) < .1 * size(1) ? "is almost gone" : "has shrunk", smooth = still && edge(M(k)) < .55 * edge(M(1)), few = 2 * tally(N)[1] < k;
      step({ mode: "atlas", k: 1, seen: [1] }, [15], `Blue means ahoy. Far from the lake, an old captain has taught it to a whole village. If only one village counts, this exception decides for the land around it.`,
        `${c("atlas(villages, 1)")}, blue means ${q("ahoy")}. The noisy row far from the lake gets an island of its own: with ${kk(1)} the model copies every row, <b>noise</b> included. It <b>overfits</b>.`,
        { q: { e: "Far from the lake, one village says ahoy, because an old captain lives there. If only the nearest village counts: what do you say in the places around it?", c: "Far from the lake, one row says \"ahoy\". It's noise. With k = 1, what does <code>predict</code> return for the places around it?" }, opts: [{ e: "Ahoy, in a whole patch around it", c: "\"ahoy\", in a whole area around it" }, { e: "Hey, like the other villages there", c: "\"hey\", like the other rows there" }, { e: "Ahoy, but only in that village", c: "\"ahoy\", but only at that one point" }], a: 0,
          why: { e: "Every place takes the word of its nearest village. For a whole patch of land, that is the captain's village.", c: "Every place copies its nearest row. For a whole area, that's the noisy row." } });
      if (k > 1 && k < N) step({ mode: "atlas", k, seen: [1, k] }, [15], !blue(k) ? `With ${k} villages you'd say hey everywhere. Only ${tally(N)[1]} villages say ahoy${few ? ", so they can't win any more, not even at the lake" : `, and nowhere on the map are enough of them among the ${k} nearest`}.` : gone(k) ? `With ${k} villages the patch is gone, because the villages around it outvote the captain's. ${still ? "The big blue area at the lake is still there." : `The big blue area ${less} too: now villages far away also count.`}` : `With ${k} villages the patch is still there: in a draw the nearest village decides, and there, that's the captain's.`,
        !blue(k) ? `With ${kk(k)}, ${q("hey")} wins everywhere: only ${tally(N)[1]} rows say ${q("ahoy")}, ${few ? `too few for a majority of ${k}` : `and no place has enough of them among its ${k} nearest`}.` : gone(k) ? `With ${kk(k)} the island is gone, outvoted by the rows around it. The edge of the blue area is the <b>decision boundary</b>${smooth ? ", and it's smoother now" : ""}.${still ? "" : ` The area ${less}, because rows far away vote too.`}` : `With ${kk(k)} the island is still there: a tie goes to the word that was met first, which is the nearest one.`);
      const [nh, na] = tally(N);
      step({ mode: "atlas", k: N, seen: [1, k, N] }, [15], `You'd say ${all} everywhere, even at the lake. When all ${N} villages count at every place, it doesn't matter any more where you are.`,
        `${c(`atlas(villages, ${N})`)} has only one word. When every row votes, the model always returns the <b>majority class</b>: it <b>underfits</b>.`,
        { q: { e: `You stop at the lake, between villages that say ahoy. But this time, all ${N} villages count. Which word do you say?`, c: `The place is at the lake, between rows with "ahoy". But k = ${N}, so all rows vote. What does <code>predict</code> return?` }, opts: [{ e: "Ahoy, because the villages around you say it", c: "\"ahoy\", because the rows around it say so" }, { e: "Either word, because it's a draw", c: "Either word, because it's a tie" }, { e: `Hey, because most of the ${N} villages say it`, c: `"hey", because most of the ${N} rows say so` }], a: all === "hey" ? 2 : 0,
          why: { e: `${nh} villages say hey and ${na} say ahoy, wherever you stop. One far away counts as much as one next to you.`, c: `The votes are ${nh} to ${na} for every place. The distance only decides which rows vote, not how much a vote weighs.` } });
      // how to choose the number: cover a note that you have, and let the others guess it
      const kc = k === N ? 3 : k, ones = hits(V, 1), good = hits(V, kc), i = [V.findIndex((v, j) => v[2] === "hey" && !ones[j] && good[j] && j !== cap), good.indexOf(true)].find(j => j >= 0), g = guess(V, i, kc);
      const rank = [...new Set([...KS, k])].sort((x, y) => x - y), best = rank.reduce((x, y) => scoreOf(V, y) > scoreOf(V, x) ? y : x), sb = scoreOf(V, best), s1 = scoreOf(V, 1), sN = scoreOf(V, N), bad = hits(V, best).map((x, j) => x ? -1 : j).filter(j => j >= 0), exc = odd(V), onlyOdd = bad.every(j => exc.includes(j));
      step({ mode: "cover", k: kc, i }, [20, 21, 22], `Which number is best? Your notes can tell. Cover one village and let the ${kc === 1 ? "nearest other one" : kc + " nearest others"} guess its word: ${b(g)}. Under the cover it says ${V[i][2]}, so that's right.`,
        `Which ${c("k")} is best? ${c("score")} takes one row out and asks ${c("others")}. With ${kk(kc)} they say ${q(g)}, and so does the row. That's <b>leave-one-out cross-validation</b>.`);
      const three = [1, best, N]; if (best === 1 || best === N) three.splice(1, 1, KS.find(x => x !== 1 && x !== N));
      step({ mode: "test", k: best, i: -1 }, [24], `With ${vil(best)}, ${sb} of ${N} words are right. ${sb === N ? "Every village is like its neighbours." : onlyOdd ? `The crosses are the exceptions themselves: ${bad.length === 1 ? "its" : "their"} neighbours say another word.` : "The crosses are exceptions, or villages between the two areas."}`,
        `${c("score")} is ${sb} of ${N} for ${kk(best)}, ${s1} for ${kk(1)} and ${sN} for ${kk(N)}. ${onlyOdd ? "The misses are the noisy rows themselves." : "The misses are noisy rows, or lie at the boundary."} So you choose ${c("k")} by testing it on rows the vote hasn't seen.`,
        { q: { e: `You cover all ${N} villages, one after the other. With which number are the most words guessed right?`, c: `<code>score</code> does this for all ${N} rows. Which k gets the most right?` }, opts: three.map(x => ({ e: x === N ? "All the others" : x === 1 ? "1 village, the nearest" : `${x} villages`, c: `k = ${x}` })), a: three.indexOf(best),
          why: { e: `With one village, each exception also spoils the guess for its neighbours: ${s1} right. With all the others, every village gets the word "${all}": ${sN} right.`, c: `With k = 1, each noisy row also spoils its neighbours: ${s1} right. With k = ${N}, every row gets "${all}": ${sN} right.` } });
      // the last step: this place, this number, and what the other numbers would say
      const [h, a] = tally(k), words = rank.map(x => predict(V, p, x)), flips = words.filter((w, j) => j && w !== words[j - 1]).length, alt = rank.filter((x, j) => words[j] !== say), name = x => x === N ? "all " + N : String(x), or = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " or " + L[L.length - 1], for_ = `${says(h)} hey, ${says(a)} ahoy`, both = k > 1 && k < N && words[0] !== say && words[words.length - 1] !== say && odd(V).includes(V.indexOf(L[0].v));
      const e = k === 1 ? `Only the nearest village counts, so you say ${b(say)}. One exception is enough to fool you. Press another number: does the word change?`
        : k === N ? `All ${N} villages count: ${for_}. So it's ${b(say)} at every place on the map. Press a smaller number: what does your place say then?`
        : h === a ? `${k} villages count: ${for_}. In a draw the nearest one decides, so you say ${b(say)}. An odd number can't end like that.`
        : both ? `${k} villages count: ${for_}. So you say ${b(say)}. With 1 it would be ${other(say)}, because of one exception, and with all ${N} too, because of all those far away.`
        : `${k} villages count: ${for_}. So you say ${b(say)}${alt.length ? `, but with ${or(alt.map(name))} it would be ${other(say)}. ${flips > 1 ? "Here the number decides." : "Where else does the number decide?"} Press another place.` : `. The other numbers in the boxes give the same word. Can you find a place where that's not so?`}`;
      const cc = k === 1 ? `Only one row votes: ${q(say)}. One noisy row is enough for a wrong answer. Press another ${c("k")}: does it change?`
        : k === N ? `${c("votes")} is ${votes(N)} for every ${c("place")}, so the answer is always ${q(say)}. Press a smaller ${c("k")}.`
        : h === a ? `${c("votes")} is ${votes(k)}: a tie, and the word met first wins, ${q(say)}. With two classes, an odd ${c("k")} can't tie.`
        : both ? `${c("votes")} is ${votes(k)}, so it's ${q(say)}. ${kk(1)} gives ${q(other(say))}, because of one noisy row, and ${kk(N)} too, because of the majority far away.`
        : `${c("votes")} is ${votes(k)}, so ${c("predict")} returns ${q(say)}. ${alt.length ? `With k = ${or(alt.map(String))} it's ${q(other(say))}${flips > 1 ? ": here k decides" : ""}. Try another ${c("place")}.` : "The other k in the boxes agree. Can you find a place where they don't?"}`;
      step({ mode: "last", n: k, seen: rank }, [10, 11, 12], e, cc);
      return { near: L.slice(0, k).map(n => n.v), word: say, atlas: M(k), scores: rank.map(x => scoreOf(V, x)) };
    },
    draw(s, { inp, code }) {
      const v = (e, cc) => code ? cc : e, V = inp.villages, N = V.length, p = [inp.x, inp.y], last = s.mode === "last", cover = s.mode === "cover", S = [];
      const at = cover ? V[s.i] : p, from = cover ? V.filter((_, j) => j !== s.i) : V, n = s.mode === "measure" ? N : cover ? s.k : s.n, L = n ? nearest(from, at, n) : [], chosen = new Set(L.map(x => x.v)), wrong = s.mode === "test" ? hits(V, s.k).map(x => !x) : [];
      if (s.mode === "atlas" || last) { const pts = area(mapOf(V, s.k)); if (pts.length) S.push({ s: "poly", k: "area", pts, fill: "var(--acline)", line: "none" }); }
      S.push({ s: "poly", k: "lake", pts: pond(inp.lake), fill: "var(--ac)", line: "var(--ac)" }, { s: "line", k: "name", a: [inp.lake[0], inp.lake[1] - 1.1], b: [inp.lake[0], inp.lake[1] - 1.1], v: "lake" });
      L.forEach(x => S.push({ s: "line", k: "l" + V.indexOf(x.v), a: at, b: [x.v[0], x.v[1]], cls: s.mode === "measure" ? "" : "on" }));
      if (n && n < N) S.push({ s: "poly", k: "ring", cls: "on", fill: "none", pts: ring(at, L[n - 1].d + .1) });
      V.forEach((x, i) => {
        const hid = cover && i === s.i, dim = n && n < N && !chosen.has(x) && !hid && !last ? "dim" : "", say = x[2] === "ahoy";
        S.push({ s: "circle", k: "v" + i, x: x[0], y: x[1], r: 1.8, cls: hid ? "wait" : wrong[i] ? "bad" : dim, fill: hid ? "var(--card)" : say ? "var(--acsoft)" : "var(--card)", line: hid || wrong[i] ? undefined : say ? "var(--ac)" : "var(--inbd)" }, { s: "text", k: "t" + i, x: x[0], y: x[1], v: hid ? "?" : x[2], cls: dim });
        if (wrong[i]) S.push({ s: "poly", k: "x" + i, open: true, cls: "bad", pts: cross(x[0] + 1.5, x[1] - 1.5) });
      });
      if (s.mode !== "notes" && s.mode !== "test" && !cover) S.push({ s: "circle", k: "me", x: p[0], y: p[1], r: 1.32, cls: "on", fill: "var(--card)" }, { s: "pic", k: "bike", x: p[0], y: p[1], r: 19, pic: "bike" });
      const cap = { notes: v("Your notes: which word people say", "villages: x, y and the word"), measure: v(`The way to all ${N} villages`, `away(village) for all ${N} rows`), ask: v(n === 1 ? "The nearest village" : `The ${n} nearest villages`, `nearest(villages, place, ${s.k}), the first ${n}`), atlas: v(`Blue: here you'd say ahoy, if ${s.k === N ? `all ${N} count` : s.k === 1 ? "1 village counts" : s.k + " villages count"}`, `atlas(villages, ${s.k}). Blue: "ahoy"`), cover: v("One village is covered", "One row is left out"), test: v(`Cross: guessed wrong, with ${vil(s.k)}`, `Cross: predicted wrong, k = ${s.k}`), last: v(`Blue: here you'd say ahoy, if ${s.k === N ? `all ${N} count` : s.k === 1 ? "1 village counts" : s.k + " villages count"}`, `atlas(villages, ${s.k}). Blue: "ahoy"`) }[s.mode];
      const boards = [{ t: "scene", k: "map", h: H * 10 + 14, x: [-.8, W - .2], y: [-.5, H - .5], down: true, mw: 500, cap, can: v("Press a place: your bike goes there", "Press a place: the new query"), tap: last, alt: v("A map with 16 villages, a lake and your bike", "Training rows on a map, and the query point"), shapes: S }];
      const rank = [...new Set([...KS, inp.k])].sort((x, y) => x - y), name = x => v(x === N ? "all " + N : String(x), String(x));
      if (s.mode === "ask") {
        const [h, a] = ["hey", "ahoy"].map(w => L.filter(x => x.v[2] === w).length), few = s.k <= 5, show = Math.min(s.k, few ? 5 : 3), near = nearest(V, p, show);
        boards.push({ t: "cells", k: "votes", cap: v("The nearest first: which word they say", "votes, the nearest row first"), items: n > 3 && !few ? [{ k: "h", v: "hey", sub: `${h} of ${n}`, cls: h > a || h === a && L[0].v[2] === "hey" ? "on" : "" }, { k: "a", v: "ahoy", sub: `${a} of ${n}`, cls: a > h || h === a && L[0].v[2] === "ahoy" ? "on" : "" }] : [...near.map((x, i) => ({ k: i, v: i < n ? x.v[2] : "?", sub: i < n ? v(km(x.d), dec(x.d)) : ["1st", "2nd", "3rd", "4th", "5th"][i], cls: i < n ? i === n - 1 ? "on" : "seen" : "wait" })), ...(few ? [] : [{ k: "more", v: "...", sub: `${s.k - 3} more`, cls: "wait" }])] });
      } else if (s.mode === "atlas" || last) {
        boards.push({ t: "cells", k: "ks", cap: v("At the bike: how many count, and your word", "k, and what predict returns for place"), can: v("Press a number: that many villages count", "Press a number: the new k"), items: rank.map(x => ({ k: x, v: name(x), sub: s.seen.includes(x) ? predict(V, p, x) : "?", cls: x === s.k ? "on" : s.seen.includes(x) ? "" : "wait", tap: last ? "k" + x : undefined, lbl: v(`Let ${vil(x)} count`, `Set k to ${x}`) })) });
      }
      if (cover || s.mode === "test" || last) boards.push({ t: "bars", k: "score", max: N, more: last, cap: v(`Covered words guessed right, of ${N}`, `score(villages, k), of ${N}`), items: rank.map(x => ({ k: x, n: v(x === N ? "all others" : vil(x), "k=" + x), v: cover ? 0 : scoreOf(V, x), show: cover ? "?" : String(scoreOf(V, x)), cls: x === s.k ? "on" : "" })) });
      if (s.mode !== "notes" && !cover && s.mode !== "test") boards.push({ t: "cells", k: "all", more: true, cap: v("All villages, the nearest to the bike first", "villages, sorted by away"), items: nearest(V, p, N).map((x, i) => ({ k: V.indexOf(x.v), v: x.v[2], sub: x.d.toFixed(1), cls: i < s.n || last && i < s.k ? "seen" : "" })) });
      return boards;
    },
    tap(key, s, inp, xy) {
      if (key[0] === "k") { inp.k = +key.slice(1); return { inp }; }
      const lim = (x, z) => Math.max(0, Math.min(z - 1, x)); [inp.x, inp.y] = settle(inp, lim(xy[0], W), lim(xy[1], H)); return { inp };
    },
    goals: [
      { n: { e: "Find a place where 1 village makes you say ahoy, 3 make you say hey, and 5 make you say ahoy again", c: "Find a place where k = 1 gives \"ahoy\", k = 3 gives \"hey\", and k = 5 gives \"ahoy\" again" }, ok: x => x.end && [1, 3, 5].map(k => predict(x.inp.villages, [x.inp.x, x.inp.y], k)).join() === "ahoy,hey,ahoy", by: { inp: { ...START, x: 19, y: 9, k: 5 } } },
      { n: { e: "Find the smallest number of villages with which you say hey everywhere on the map", c: "Find the smallest k with which every place gets \"hey\"" }, ok: x => { if (!x.end) return false; const V = x.inp.villages, blue = k => mapOf(V, k).some(r => r.includes("ahoy")); if (blue(x.inp.k)) return false; for (let k = 1; k < x.inp.k; k++) if (!blue(k)) return false; return true; }, by: { inp: { ...START, k: 13 } } },
      { n: { e: "Find a draw, with as many heys as ahoys, in which you say ahoy", c: "Find a tie, with as many \"hey\" as \"ahoy\", that \"ahoy\" wins" }, ok: x => { if (!x.end || x.inp.k % 2) return false; const L = nearest(x.inp.villages, [x.inp.x, x.inp.y], x.inp.k); return count(L).ahoy === x.inp.k / 2 && L[0].v[2] === "ahoy"; }, by: { inp: { ...START, k: 2 } } },
    ],
    think: ["When you learn from similar cases, ask two things: <b>how many did I ask, and how near are they?</b>", "One example can be an exception, so don't trust it alone. But don't count everybody either: those far away say little about your place.", "To choose such a number, hide some answers that you know, and see which number finds them again.", "Near has to mean alike. If one value is in metres and another in euros, the one whose numbers differ more decides almost alone. Bring both to the same scale first."],
    life: ["Some maps of dialects are made like this: for every point, the answers of the people nearest to it count.", "Abroad, you look at the people around you to see on which side of the escalator you should stand.", "Shops and film sites look for people who chose the same things as you, and suggest what they liked."],
    map: [["A village in your notes", "A training row: x, y, word"], ["The word people say there", "The label, or class"], ["The place where you stop", "The query point <code>place</code>"], ["How far away a village is", "Euclidean distance: <code>math.dist</code>"], ["How many villages count", "<code>k</code>"], ["The word most of them say", "Majority vote: <code>most_common(1)</code>"], ["The captain's village", "Noise: a row that differs from those around it"], ["Covering one note and asking the others", "Leave-one-out cross-validation"]],
    limit: "The map and the words are invented, and the ways are straight lines, not roads. Every village has one full vote here; many programs can let nearer ones count more. A place has only two numbers, right and down. With hundreds of unrelated numbers, almost everything is about equally far away, and \"nearest\" says little: that's the curse of dimensionality.",
    pre: "import math\nfrom collections import Counter",
    py: inp => `villages, place, k = ${JSON.stringify(inp.villages)}, (${inp.x}, ${inp.y}), ${inp.k}
word = predict(villages, place, k)
words = atlas(villages, k)
scores = [score(villages, n) for n in sorted({${KS.join(", ")}, k})]
again = predict(villages, place, k)
RESULT = {"near": nearest(villages, place, k), "word": again, "atlas": words, "scores": scores}`,
  });

  // a small cross with its middle at [x, y]
  function cross(x, y, r = .55) { return [[x - r, y - r], [x + r, y + r], [x, y], [x + r, y - r], [x - r, y + r]]; }
  // a lake as maps show it: round, but not quite
  function pond([x, y]) { return Array.from({ length: 32 }, (_, i) => { const w = i * Math.PI / 16, r = 1 + .13 * Math.sin(3 * w + 1) + .1 * Math.sin(2 * w); return [x + 2 * r * Math.cos(w), y + 1.35 * r * Math.sin(w)]; }); }
  // a circle, cut off where the map ends
  function ring([x, y], r) { const lim = (v, a, z) => Math.max(a, Math.min(z, v)); return Array.from({ length: 73 }, (_, i) => [lim(x + r * Math.cos(i * Math.PI / 36), -.5, W - .5), lim(y + r * Math.sin(i * Math.PI / 36), -.5, H - .5)]); }
  // the outline of all "ahoy" places, as one line: islands and holes are joined by a way there and back, which has no width
  function area(M) {
    const is = (x, y) => y >= 0 && y < H && x >= 0 && x < W && M[y][x] === "ahoy", E = new Map(), add = (a, z) => { const k = a.join(); if (!E.has(k)) E.set(k, []); E.get(k).push(z); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (is(x, y)) { if (!is(x, y - 1)) add([x, y], [x + 1, y]); if (!is(x + 1, y)) add([x + 1, y], [x + 1, y + 1]); if (!is(x, y + 1)) add([x + 1, y + 1], [x, y + 1]); if (!is(x - 1, y)) add([x, y + 1], [x, y]); }
    const loops = []; for (const [k, L] of E) while (L.length) { const loop = []; let at = k.split(",").map(Number); for (;;) { const to = (E.get(at.join()) || []).pop(); if (!to) break; loop.push([at, to]); at = to; } loops.push(loop); }
    // through the middle of each side of a place, so that corners are cut; only the ends of straight parts are kept
    const soft = loops.map(l => { const m = l.map(([a, z]) => [(a[0] + z[0]) / 2 - .5, (a[1] + z[1]) / 2 - .5]); return m.filter((q, i) => { const a = m[(i + m.length - 1) % m.length], z = m[(i + 1) % m.length]; return Math.abs((q[0] - a[0]) * (z[1] - q[1]) - (q[1] - a[1]) * (z[0] - q[0])) > 1e-9; }); }).filter(l => l.length > 2);
    return soft.length ? soft.flatMap((l, i) => i ? [...l, l[0], soft[0][0]] : [...l, l[0]]) : [];
  }
})();
// ==== ml.kmeans ====
// Three jugglers on a lawn: 16 people look at the nearest one, each juggler walks to the middle of them, and where they start decides how it ends.
(() => {
  const c = t => `<code>${t}</code>`, b = w => `<b>${w}</b>`, W = 33, H = 19, ABC = ["A", "B", "C"];
  // ---------- the algorithm, as in the Python code ----------
  const squared = (p, q) => { const dx = p[0] - q[0], dy = p[1] - q[1]; return dx * dx + dy * dy; };
  const nearest = (p, C) => { let best = 0; for (let i = 1; i < C.length; i++) if (squared(p, C[i]) < squared(p, C[best])) best = i; return best; };
  const middle = (G, old) => G.length ? [G.reduce((a, p) => a + p[0], 0) / G.length, G.reduce((a, p) => a + p[1], 0) / G.length] : old;
  const walk = (P, C, chosen) => C.map((q, i) => middle(P.filter((_, j) => chosen[j] === i), q));
  const look = (P, C) => P.map(p => nearest(p, C)), inertia = (P, C, chosen) => P.reduce((a, p, i) => a + squared(p, C[chosen[i]]), 0), atOnce = (P, C) => inertia(P, C, look(P, C));
  const same = (a, z) => a && a.every((x, i) => x === z[i]);
  const kmeans = (P, C) => { let chosen = null; const rounds = []; for (;;) { const now = look(P, C); if (same(chosen, now)) return { C, chosen, rounds, total: inertia(P, C, chosen) }; const moved = chosen ? now.map((x, i) => x !== chosen[i] ? i : -1).filter(i => i >= 0) : [], to = walk(P, C, now); rounds.push({ from: C, to, chosen: now, moved, before: inertia(P, C, now), after: inertia(P, to, now) }); chosen = now; C = to; } };
  const sizes = chosen => ABC.map((_, i) => chosen.filter(x => x === i).length);
  // the people are stored group by group: 6, 5 and 5. One juggler in the middle of each group is the lowest total there is (checked by trying all ways to share them)
  const lowest = P => atOnce(P, [P.slice(0, 6), P.slice(6, 11), P.slice(11)].map(g => middle(g))), good = (P, total) => total < lowest(P) + .01;
  // one juggler walks over to another group while the other two stay. Which walk to show: one that ends with a lower total once everybody has settled again, if there is one
  const way = (a, z, k) => [a[0] + (z[0] - a[0]) * k / 20, a[1] + (z[1] - a[1]) * k / 20];
  const hill = (P, E) => {
    const Z = sizes(E.chosen), order = [0, 1, 2].sort((a, z) => Z[a] - Z[z]), L = [], path = (i, goal) => Array.from({ length: 21 }, (_, k) => atOnce(P, E.C.map((q, j) => j === i ? way(q, goal, k) : q)));
    // clear: with people of their own the total rises from the first steps on, without anybody it stays the same
    const add = (i, to, goal, then) => { const v = path(i, goal), clear = [1, 2].every(k => Z[i] ? v[k] > v[k - 1] + 1e-6 : Math.abs(v[k] - v[0]) < 1e-9); L.push({ i, to, goal, then, v, clear, far: Math.sqrt(squared(E.C[i], goal)) }); };
    for (const i of order) P.forEach((p, j) => { if (E.chosen[j] === i) return; const N = kmeans(P, E.C.map((q, k) => k === i ? p : q)); if (N.total < E.total - 1e-6 && !L.some(x => x.i === i && squared(x.goal, N.C[i]) < 1e-9)) add(i, E.chosen[j], N.C[i], N.total); });
    if (!L.length) { const i = order[0], to = order[2]; add(i, to, E.C[to].map((x, k) => x + (E.C[i][k] - x) * .12), null); }
    const least = Math.min(...L.map(x => x.then)); return L.find(x => x.then < least + 1e-6 && x.clear) || L.find(x => x.then < least + 1e-6);
  };
  // ---------- places to start: whole metres, 2 m away from people and 4 m from the other starts ----------
  const free = ({ points: P, start: S }, i, x, y) => x >= 1 && y >= 1 && x < W && y < H && P.every(p => squared(p, [x, y]) >= 4) && S.every((q, j) => j === i || squared(q, [x, y]) >= 16);
  const settle = (inp, i, px, py, key) => { let best = null, far = 1e9; for (let y = 1; y < H; y++) for (let x = 1; x < W; x++) { if (key === "x" && x !== px || key === "y" && y !== py || !free(inp, i, x, y)) continue; const d = squared([x, y], [px, py]); if (d < far) { far = d; best = [x, y]; } } return best || settle(inp, i, px, py); };
  // seven lawns, each with 6 people on one side and two groups of 5 on the other
  const LAWNS = [
    "11,11 7,12 3,10 2,5 8,5 11,5 23,4 26,2 29,4 28,7 24,7 30,12 31,15 29,17 25,16 25,13",
    "10,10 11,13 9,15 6,15 5,12 7,10 26,7 23,5 24,2 28,2 29,5 26,12 29,14 28,17 24,17 23,14",
    "8,15 11,13 6,13 6,10 8,8 11,10 29,3 31,5 24,6 22,4 24,2 21,13 24,11 27,13 26,16 22,16",
    "5,5 8,5 10,7 9,10 6,10 4,8 26,2 28,4 26,7 22,6 22,3 26,17 22,17 21,14 24,12 27,14",
    "9,7 10,10 8,12 5,12 4,9 6,7 27,3 27,6 23,7 21,4 23,2 29,14 27,17 24,16 24,12 27,11",
    "9,12 7,14 4,13 4,10 6,8 9,9 23,3 27,2 29,5 27,7 23,6 31,15 28,17 25,15 26,12 30,12",
    "6,13 4,11 5,8 8,7 10,9 9,12 21,4 24,2 27,4 26,7 22,7 28,17 23,17 22,14 24,12 27,13",
  ].map(l => l.split(" ").map(p => p.split(",").map(Number)));
  const START = { who: 1, x: 15, y: 8, start: [[5, 2], [15, 8], [22, 15]], points: LAWNS[0], days: [[[1, 2], [13, 14], [30, 9]], [[5, 3], [15, 14], [17, 1]], [[4, 14], [18, 18], [28, 14]], [[10, 16], [17, 11], [20, 1]], [[18, 1], [23, 18], [29, 1]]] };
  const from = (start, who = 1) => ({ ...START, who, start, x: start[who][0], y: start[who][1] });
  const WHO = ["woman", "man", "child", "person", "oldman", "oldwoman"], people = n => n === 1 ? "1 person" : n + " people", points = n => n === 1 ? "1 point" : n + " points", and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];

  PLAY({
    id: "ml.kmeans",
    name: { e: "Two juggle for 6 people, one for 10. Why does nobody move?", c: "k-means: why does it stop at a bad answer?" },
    story: { e: "Three jugglers on a big lawn. Everybody looks at the nearest one, and each juggler walks to the middle of their own people.", c: "k-means shares 16 points among k = 3 centroids: every point takes the nearest one, every centroid moves to the mean." },
    task: { e: "Press Next: does every group get its own juggler? Then choose other places for the three to start.", c: "Press Next: does every group get its own centroid? Then choose other starting points." },
    press: { e: "A, B or C: who starts somewhere else. Then a place on the lawn: that's where this juggler starts.", c: "A, B or C: which centroid. Then a point on the map: that's where it starts." },
    watch: { e: "At some point nobody walks any more. Is that really the best way to share the people?", c: "At some point no centroid moves any more. Is that really the lowest inertia there is?" },
    got: { e: "The total never rose, so the walk had to end. But each juggler only knew their own people, so the end can be a bad one. Start again from other places, and keep the best.", c: "Assign and update never raise the inertia, so k-means always converges, but perhaps only to a local optimum. Run it from several starts and keep the lowest inertia." },
    quiz: { q: { e: "Readers go to the nearest of four book buses, and each bus parks in the middle of its readers. Now no bus moves any more. What do you know?", c: "k-means has stopped: no point changes its centroid any more. What do you know about the inertia?" },
      opts: [{ e: "There is no better way to place the four buses in this town", c: "It's the lowest one possible for these points and this k" }, { e: "This way it stays, but other starts may end better", c: "One more round won't lower it, another start may" }, { e: "All four buses have equally many readers", c: "It's the same for every centroid" }], a: 1,
      why: { e: "Each bus only knows its own readers. Perhaps two buses share one part of town, and another bus serves two. You find out when you start again from other places.", c: "It's a local optimum. Two centroids may share one group while another one serves two. Several starts, or k-means++, make that less likely." } },
    start: START,
    inputs: [
      { k: "who", n: { e: "Who starts somewhere else", c: "Which centroid" }, t: "pick", num: true, opts: ABC.map((w, i) => [i, w]) },
      { k: "x", n: { e: "This start: how far to the right", c: "Its x at the start" }, t: "range", min: 1, max: W - 1, fmt: (v, code) => code ? String(v) : v + " m" },
      { k: "y", n: { e: "This start: how far down", c: "Its y at the start" }, t: "range", min: 1, max: H - 1, fmt: (v, code) => code ? String(v) : v + " m" },
    ],
    fix(inp, key) { if (key !== "who") inp.start[inp.who] = settle(inp, inp.who, inp.x, inp.y, key); [inp.x, inp.y] = inp.start[inp.who]; return inp; },
    check: inp => inp.start.every((q, i) => free(inp, i, q[0], q[1])) ? "" : "Somebody sits there, or another juggler starts there. Press a free place on the lawn.",
    tries: [
      { n: { e: "B starts 1 metre further right", c: "B starts at x = 16, not 15" }, inp: from([[5, 2], [16, 8], [22, 15]]) },
      { n: { e: "All three start at the left edge", c: "All three start on the left" }, inp: from([[3, 8], [4, 2], [4, 14]]) },
      { n: { e: "C starts between two groups", c: "C starts between two groups" }, inp: from([[5, 3], [15, 9], [26, 9]], 2) },
    ],
    random(r) {
      const one = L => L[Math.floor(r() * L.length)], fx = r() < .5, fy = r() < .5, P = one(LAWNS).map(([x, y]) => [fx ? W - x : x, fy ? H - y : y]), F = [], stuck = r() < .6;
      for (let x = 1; x < W; x++) for (let y = 1; y < H; y++) if (P.every(p => squared(p, [x, y]) >= 4)) F.push([x, y]);
      const three = () => { for (;;) { const S = [one(F), one(F), one(F)].sort((a, z) => a[0] - z[0] || a[1] - z[1]); if (squared(S[0], S[1]) >= 16 && squared(S[0], S[2]) >= 16 && squared(S[1], S[2]) >= 16) return S; } };
      const find = ok => { let S; for (let k = 0; k < 80; k++) { S = three(); if (ok(kmeans(P, S))) break; } return S; };
      const start = find(E => good(P, E.total) !== stuck && E.rounds.length > 1 && E.rounds.length < 5 && E.rounds[0].before < 6 * E.total), days = Array.from({ length: 5 }, three), Z = sizes(kmeans(P, start).chosen), who = Z.indexOf(Math.min(...Z));
      if (!days.some(q => good(P, kmeans(P, q).total))) days[Math.floor(r() * 5)] = find(E => good(P, E.total));
      return { who, x: start[who][0], y: start[who][1], start, points: P, days };
    },
    hint: { e: "The first look decides a lot. Ask for each group: which start is the nearest one? If two groups have the same answer, one juggler gets both at first.", c: "The first assignment decides a lot. Ask for each group: which start is the nearest one? If two groups share the answer, one centroid gets both at first." },
    code: R`def squared(p, c):  # twice as far counts 4 times
    dx, dy = p[0] - c[0], p[1] - c[1]
    return dx * dx + dy * dy

def nearest(p, centroids):
    return min(range(len(centroids)),
               key=lambda i: squared(p, centroids[i]))

def middle(group, old):
    if not group:  # nobody: stay there
        return old
    xs, ys = zip(*group)
    return sum(xs) / len(xs), sum(ys) / len(ys)

def kmeans(points, centroids):
    chosen = None
    while True:
        new = [nearest(p, centroids) for p in points]
        if new == chosen:  # nobody changed
            return centroids, chosen
        chosen = new
        groups = [[] for c in centroids]
        for p, i in zip(points, chosen):
            groups[i].append(p)
        centroids = [middle(g, c)
                     for g, c in zip(groups, centroids)]

def inertia(points, centroids, chosen):
    return sum(squared(p, centroids[i])
               for p, i in zip(points, chosen))

def best_of(points, starts):
    ends = [kmeans(points, start) for start in starts]
    return min(ends, key=lambda end: inertia(points, *end))`,
    run(inp, add) {
      const P = inp.points, N = P.length, E = kmeans(P, inp.start), total = E.total, Z = sizes(E.chosen), trail = inp.start.map(q => [q]), rows = [], moves = (a, z) => squared(a, z) > 1e-12;
      const step = (o, lines, e, cc, q) => add(lines, { mode: "", c: inp.start, chosen: null, moved: [], trail: trail.map(t => t.slice()), rows: rows.map(r => ({ ...r })), max: E.rounds[0].before, digits, ...o }, e, cc, q);
      // whole numbers, and only as many digits behind the point as it takes to see that a total has changed
      const T = E.rounds.flatMap(r => [r.before, r.after]); let digits = 0; while (digits < 3 && T.some((x, i) => i && T[i - 1] - x > 1e-9 && T[i - 1].toFixed(digits) === x.toFixed(digits))) digits++;
      const n0 = v => b(v.toFixed(digits)), falls = (a, z) => a - z > 1e-9 ? "falls to " : "stays at ";
      const looks = z => z.map((n, i) => !i ? n ? `${people(n)} ${n === 1 ? "looks" : "look"} at A` : "nobody looks at A" : `${n ? i === 1 && !z[0] ? people(n) : n : "nobody"} at ${ABC[i]}`), gets = z => and(z.map((n, i) => `${ABC[i]} ${i ? "" : "has "}${n ? i && z[0] || i > 1 ? n : points(n) : "none"}`));
      step({ mode: "start" }, null, `${N} people sit on the grass, and they stay there. A, B and C want to juggle near them, but nobody has told them where the groups are. So each of them just starts somewhere.`,
        `${c("points")} has ${N} rows, x and y, and no right answers: this is <b>unsupervised learning</b>. You choose k = 3, and three starting points for the <b>centroids</b>.`);
      E.rounds.forEach((r, j) => {
        const z = sizes(r.chosen), m = r.moved.length, went = ABC.filter((_, i) => moves(r.from[i], r.to[i])), idle = ABC.filter((_, i) => !z[i]), stay = ABC.filter((x, i) => z[i] && !went.includes(x)), last = j ? E.rounds[j - 1] : null;
        if (!j) {
          step({ mode: "look", c: r.from, chosen: r.chosen }, [18, 6, 7], `Everybody looks at the nearest juggler: ${and(looks(z))}.`, `<b>Assign</b>: ${c("nearest")} finds the centroid with the smallest squared distance, for every point. Now ${gets(z)}.`);
          rows.push({ z, v: r.before }); step({ mode: "total", c: r.from, chosen: r.chosen }, [29, 30], `How good is that? From twice as far away, a juggler looks half as tall and half as wide, so twice as far counts four times: 3 m count 9, 6 m count 36. All ${N} people together: ${n0(r.before)}.`,
            `How good is that? ${c("inertia")} adds up the squared distances to the chosen centroids: 3 away counts 9, 6 away counts 36. Here it's ${n0(r.before)}, and k-means wants it to be small.`);
        } else {
          const tie = r.moved.some(i => squared(P[i], r.from[r.chosen[i]]) >= squared(P[i], r.from[last.chosen[i]])), kinds = [...new Set(r.moved.map(i => ABC[last.chosen[i]] + ABC[r.chosen[i]]))], flow = kinds.length < 3 ? and(kinds.map(k => `from ${k[0]} to ${k[1]}`)) : "";
          rows.push({ z, v: r.before }); step({ mode: "look", c: r.from, chosen: r.chosen, moved: r.moved }, [18], j === 1 ? `${people(m)} ${m === 1 ? "turns" : "turn"} around, because another juggler is nearer now${tie ? ", or just as near" : ""}. Nobody turns to one who is further away, so the total can't rise. It ${falls(last.after, r.before)}${n0(r.before)}.`
              : `${m} more ${m === 1 ? "person turns" : "people turn"} around${flow ? ", " + flow : ""}. Now ${and(looks(z))}. The total ${falls(last.after, r.before)}${n0(r.before)}${last.after - r.before > 1e-9 ? "" : ", because the new one is just as near"}.`,
            j === 1 ? `Assign again: ${m === 1 ? "1 point has" : m + " points have"} a nearer centroid now${tie ? ", or one just as near" : ""}. No point takes one that is further away, so the inertia can't rise. It ${falls(last.after, r.before)}${n0(r.before)}.`
              : `Assign again: ${m} more ${m === 1 ? "point changes" : "points change"}${flow ? ", " + flow : ""}. Now ${gets(z)}. The inertia ${falls(last.after, r.before)}${n0(r.before)}${last.after - r.before > 1e-9 ? "" : ", because the new centroid is just as near"}.`);
        }
        r.to.forEach((q, i) => { if (moves(q, trail[i][trail[i].length - 1])) trail[i].push(q); }); rows[rows.length - 1].v = r.after;
        const rest = idle.length ? ` Nobody looks at ${and(idle)}, so ${and(idle)} ${idle.length > 1 ? "stay" : "stays"}.` : "", restC = idle.length ? ` ${and(idle)} ${idle.length > 1 ? "have" : "has"} no points and ${idle.length > 1 ? "stay" : "stays"}.` : "", many = went.length > 1, there = j ? [] : stay;
        step({ mode: "walk", c: r.to, chosen: r.chosen }, [25, 12, 13], !j ? `${idle.length ? `${rest.trim()} ${idle.length > 1 ? "The third one walks" : "The others walk"}` : "Each juggler walks"} to the middle of the people who look at them.${there.length ? ` ${and(there)} ${there.length > 1 ? "are" : "is"} there already.` : ""} Add up the squares for a whole group: no place gives less than its middle. The total ${falls(r.before, r.after)}${n0(r.after)}.`
          : `${went.length ? `${and(went)} ${many ? "have" : "has"} other people now, so ${many ? "each" : "the"} middle has moved, and ${many ? "they walk" : went[0] + " walks"} on.` : "Nobody has to walk, because no middle has moved."}${went.length && stay.length ? ` ${and(stay)} ${stay.length > 1 ? "stay" : "stays"}, because ${stay.length > 1 ? "each" : "the"} middle is still the same.` : ""}${rest} The total ${falls(r.before, r.after)}${n0(r.after)}.`,
          !j ? `<b>Update</b>: ${c("middle")} returns the mean of each group, its new centroid.${restC} No other point has a smaller sum of squares for this group. The inertia ${falls(r.before, r.after)}${n0(r.after)}.`
          : `Update again: ${went.length ? `the ${many ? "groups" : "group"} of ${and(went)} changed, so ${many ? "their means move" : "its mean moves"}.` : "no mean has moved."}${restC} The inertia ${falls(r.before, r.after)}${n0(r.after)}.`,
          !j ? { q: { e: "Now each juggler walks to the middle of the people who look at them. Can that make the total bigger?", c: "Now each centroid moves to the mean of its points. Can that raise the inertia?" }, opts: [{ e: "No, because for the whole group the middle is best", c: "No, because for the whole group the mean is best" }, { e: "Yes, because some people are further away from them then", c: "Yes, because some points are further away from it then" }, { e: "Only when somebody walks very far", c: "Only when a centroid moves very far" }], a: 0,
            why: { e: "Some people may sit further away then. But when you add up the squares of the whole group, no other place gives less than the middle.", c: "For some points the distance may grow. But the mean is the point with the smallest sum of squared distances to its group." } } : undefined);
      });
      rows.push({ z: Z, v: total });
      step({ mode: "done", c: E.C, chosen: E.chosen }, [19, 20], `Nobody turns around, so no middle moves, and nobody walks: it's over. It has to end some time, because the total never rises, and there are only so many ways to share ${N} people.`,
        `${c("new == chosen")}: no point changes, so no mean moves. k-means has <b>converged</b>. It always does: the inertia never rises, and there are only so many ways to split ${N} points.`,
        { q: { e: "The jugglers have walked to the middle of their own people. What happens in the next round?", c: "The centroids have moved to the mean of their points. What happens in the next round?" }, opts: [{ e: "The one with the fewest people goes and helps another", c: "The one with the fewest points moves to a bigger group" }, { e: "It goes on like this for ever", c: "It goes on like this for ever" }, { e: "Nobody turns around, and nobody walks", c: "No point changes, and no centroid moves" }], a: 2,
          why: { e: "Everybody still looks at the nearest juggler, so nobody has other people than before. And nobody there looks at the whole lawn.", c: "Every point still has its nearest centroid, so no group changes and no mean moves. No step of the algorithm compares the groups with each other." } });
      // one juggler walks over to another group, and the total is worked out again on the way
      const h = hill(P, E), w = ABC[h.i], to = ABC[h.to], own = Z[h.i], up = h.v.indexOf(Math.max(...h.v)), at = own && up ? up : 10, end = h.v[20], place = E.C.map((q, i) => i === h.i ? way(q, h.goal, at) : q), fine = good(P, total), lower = end < total - .5, then = h.then === null ? "" : n0(h.then), mine = own === 1 ? "own person is" : `own ${own} people are`, these = own === 1 ? "this one person, and for them" : `these ${own}, and for them`, mineC = own === 1 ? "own point is" : `own ${own} points are`;
      const later = lower ? `, and only later would it fall, to ${n0(end)}` : `, and only after another round would it be lower: ${then}`;
      step({ mode: "hill", c: place, chosen: look(P, place), trail: E.C.map((q, i) => i === h.i ? [q, h.goal] : [q]), hill: { i: h.i, to: h.to, v: h.v, far: h.far, at } }, [29, 30],
        !own ? `Nobody looks at ${w}, so ${w} has no middle to walk to. If ${w} walked over to ${to}'s people, the total would ${h.clear ? "stay the same at first, and then fall" : "fall"}${lower ? ` to ${n0(end)}` : `, in the end to ${then}`}. But nobody on the lawn can see that.`
          : fine ? `And if ${w} walks over to ${to}'s people? The total rises, because ${w}'s ${mine} left behind, and it stays higher than before. So this end is a good one: every group has its own juggler.`
          : h.clear ? `Couldn't ${w} walk over and help ${to}? First the total would rise, because ${w}'s ${mine} left behind${later}. ${w} only knows ${these} every step away is worse.`
          : `Couldn't ${w} walk over and help ${to}? In the end the total would be ${then}. But ${w} only knows ${own === 1 ? "one person" : `these ${own} people`}, and for them every step away is worse. So ${w} stays.`,
        !own ? `No point has chosen ${w}: that's an <b>empty cluster</b>, and ${c("middle")} leaves it where it is. If it moved over to ${to}'s points, the inertia would ${h.clear ? "stay the same at first, and then fall" : "fall"}${lower ? ` to ${n0(end)}` : `, in the end to ${then}`}.`
          : fine ? `This is the inertia while only the centroid of ${w} moves over to ${to}'s points. It rises, because ${w}'s ${mineC} left behind, and it stays higher than before. So this end is a good one.`
          : h.clear ? `This is the inertia while only the centroid of ${w} moves over to ${to}'s points: it rises first, and falls only later. k-means takes no step that raises it, so it's stuck in a <b>local optimum</b>.`
          : `If the centroid of ${w} moved over to ${to}'s points, the inertia would be ${then} in the end. But for ${w}'s own points every step away is worse, so k-means stays in this <b>local optimum</b>.`,
        !h.clear ? undefined : { q: { e: `${w} could walk over to ${to}'s people anyway. What would the total do with the first few steps?`, c: `Suppose only the centroid of ${w} moves over to ${to}'s points. What does the inertia do at first?` }, opts: [{ e: `Fall, because ${w} gets nearer to many people`, c: `Fall, because ${w} gets nearer to many points` }, { e: "Rise, because somebody is left behind", c: "Rise, because some points are left behind" }, { e: `Stay the same, because nobody looks at ${w} yet`, c: `Stay the same, because no point has chosen ${w} yet` }], a: own ? 1 : 2,
          why: own ? { e: `${to}'s people still have ${to} nearer, so they gain nothing yet. But ${w}'s ${mine} already further away.`, c: `${to}'s points still have ${to} nearer, so they gain nothing yet. But ${w}'s ${mineC} already further away.` }
            : { e: `Everybody still has somebody else nearer. So nothing changes until ${w} is near enough to win somebody.`, c: `Every point still has another centroid nearer. So nothing changes until ${w} is near enough to win a point.` } });
      const starts = [inp.start, ...inp.days], all = starts.map(q => kmeans(P, q)), totals = all.map(x => x.total), d = totals.reduce((x, y, i) => y < totals[x] - 1e-6 ? i : x, 0), top = all[d], tops = totals.filter(x => x < top.total + 1e-6).length, bad = tops < totals.length;
      step({ mode: "days", c: top.C, chosen: top.chosen, trail: starts[d].map((q, i) => [q, ...top.rounds.map(r => r.to[i])].filter((x, j, L) => !j || moves(x, L[j - 1]))), totals, day: d, all: all.map(x => sizes(x.chosen)) }, [33, 34],
        d ? `On five other days they start elsewhere, and compare the ends. The best total is ${n0(top.total)}, ${tops > 1 ? "for example " : ""}on day ${d + 1}: every group has its own juggler. The rules were the same, only the start was different.`
          : `On five other days they start elsewhere, and compare the ends. No total is lower than ${n0(top.total)}, from the first day. ${bad ? "So now they know that their first end was a good one, and that other starts go wrong." : "Here, every one of the starts ended equally well."}`,
        d ? `${c("best_of")} runs k-means from six starts and keeps the end with the lowest inertia: ${n0(top.total)}, ${tops > 1 ? "for example " : ""}from start ${d + 1}. In scikit-learn, ${c("n_init")} says how many starts are tried.`
          : `${c("best_of")} runs k-means from six starts, and none ends with less than the first one: ${n0(top.total)}. In scikit-learn, ${c("n_init")} says how many starts are tried.`,
        { q: { e: "How can they find out whether there's a better end?", c: "How can you find out whether there's a better end?" }, opts: [{ e: "Start again from other places, and compare the totals", c: "Run it again from other starts, and compare the inertia" }, { e: "Look and walk for more rounds, until the total falls again", c: "Run more rounds from the same start, until the inertia falls" }, { e: "Count how many people each juggler has", c: "Count how many points each centroid has" }], a: 0,
          why: { e: "More rounds change nothing, because nobody has a reason to move. And good groups needn't be equally big. Only another start can lead to another end.", c: "More rounds change nothing: it has converged. And good groups needn't be equally big. Only another start can lead to another end." } });
      step({ mode: "last", c: E.C, chosen: E.chosen, total, best: top.total }, [18, 19, 20], fine ? `Your start ends with ${n0(total)}, and on this lawn no end is lower: every group has its own juggler. Which start goes wrong? Choose A, B or C, then press a place.` : `Your start ends with ${n0(total)}, but the best one with ${n0(top.total)}. Choose A, B or C, then press a place where this juggler starts: does it end better?`,
        fine ? `Your start ends with an inertia of ${n0(total)}, the lowest one possible for these points and k = 3. Which start gets stuck? Choose a centroid, then press a point.` : `Your start ends with an inertia of ${n0(total)}, but the best one with ${n0(top.total)}. Choose a centroid, then press a starting point: does it end better?`);
      return { first: E.rounds[0].before, end: E.C, chosen: E.chosen, total, hill: h.v, best: top.C, totals };
    },
    draw(s, { inp, code }) {
      const v = (e, cc) => code ? cc : e, P = inp.points, last = s.mode === "last", days = s.mode === "days", over = s.mode === "hill", S = [], z = s.chosen ? sizes(s.chosen) : [], n0 = x => x.toFixed(s.digits);
      if (s.chosen) P.forEach((p, i) => S.push({ s: "line", k: "l" + i, a: p, b: s.c[s.chosen[i]], cls: s.moved.includes(i) ? "on" : "" }));
      s.trail.forEach((T, i) => { if (T.length > 1) S.push({ s: "poly", k: "t" + i, open: true, cls: "wait", pts: T }, { s: "dot", k: "s" + i, x: T[0][0], y: T[0][1], r: 4, fill: "var(--ac)", line: "var(--ac)" }); });
      P.forEach((p, i) => S.push(code ? { s: "dot", k: "p" + i, x: p[0], y: p[1], r: s.moved.includes(i) ? 7 : 5, cls: s.moved.includes(i) ? "on" : "", ...(s.moved.includes(i) ? {} : { fill: "var(--mute)", line: "var(--mute)" }) } : { s: "pic", k: "p" + i, x: p[0], y: p[1], r: 22, pic: WHO[(i * 5 + (i >> 2)) % WHO.length], cls: s.moved.includes(i) ? "on" : "" }));
      s.c.forEach((q, i) => { if (!code) [[-1.35, -1.7], [0, -2.25], [1.35, -1.7]].forEach((d, j) => S.push({ s: "dot", k: "b" + i + j, x: q[0] + d[0], y: q[1] + d[1], r: 2.6, fill: "var(--ac)", line: "var(--ac)" })); S.push({ s: "circle", k: "j" + i, x: q[0], y: q[1], r: 1.4, cls: "on", fill: "var(--acsoft)" }, { s: "text", k: "n" + i, x: q[0], y: q[1], v: ABC[i] }); });
      const cap = { start: v("The lawn from above", "points, and where the centroids start"), look: v("Look: who is the nearest juggler?", "assign: chosen = the nearest centroid"), total: v("Who looks at whom", "chosen: the nearest centroid"), walk: v("Walk: to the middle of your own people", "update: each centroid = the mean of its group"), done: v("Nobody turns around, nobody walks", "new == chosen"), hill: v(`What if ${over ? ABC[s.hill.i] : ""} walks over to ${over ? ABC[s.hill.to] : ""}'s people?`, `centroid ${over ? ABC[s.hill.i] : ""} on the way to ${over ? ABC[s.hill.to] : ""}'s points`), days: v(`Day ${s.day + 1}: from the start (the dots) to the end`, `From start ${s.day + 1} (the dots) to the end`), last: "From your start (the dots) to the end" }[s.mode];
      const boards = [{ t: "scene", k: "lawn", h: 224, x: [-.6, W + .4], y: [-1.6, H + .2], down: true, mw: 520, cap, can: v(`Press a place: ${ABC[inp.who]} starts there`, `Press a point: ${ABC[inp.who]} starts there`), tap: last, alt: v("A lawn with 16 people and three jugglers", "16 points and three centroids"), shapes: S }];
      if (last) boards.push({ t: "cells", k: "abc", cap: v("Who starts somewhere else? And the total", "Which centroid? And the inertia"), can: v("Press A, B or C: who starts elsewhere?", "Press A, B or C: which centroid?"), items: [...ABC.map((w, i) => ({ k: w, v: w, sub: v(z[i] ? people(z[i]) : "nobody", "size " + z[i]), cls: i === inp.who ? "on" : "", tap: "w" + i, lbl: "Choose " + w })), { k: "sum", v: n0(s.total), sub: `best: ${n0(s.best)}`, cls: "wait" }] });
      else if (over) { const V = s.hill.v, top = Math.max(...V), low = Math.min(...V), lo = Math.floor((low - .1 * (top - low)) / 10) * 10, hi = Math.ceil((top + .2 * (top - low)) / 10) * 10, m = s.hill.far, dot = (k, cls) => ({ k: "d" + k, x: m * k / 20, y: V[k], v: V[k].toFixed(0), cls }); boards.push({ t: "plot", k: "hill", h: 150, mw: 520, x: [-.045 * m, 1.02 * m], y: [lo, hi], xt: [0, m / 2, m].map(x => +x.toFixed(0)), xn: v(`metres that ${ABC[s.hill.i]} has walked`, `how far centroid ${ABC[s.hill.i]} has moved`), cap: v("The total while only one of them walks", "inertia while only one centroid moves"), lines: [{ pts: V.map((y, k) => [m * k / 20, y]), cls: "on" }], dots: [dot(0, ""), ...(s.hill.at % 20 ? [dot(s.hill.at, "on")] : []), dot(20, "")] }); }
      else if (days) boards.push({ t: "bars", k: "days", max: Math.max(...s.totals), cap: v("The total at the end of each day", "inertia at the end, for each start"), items: s.totals.map((x, i) => ({ k: i, n: v(`day ${i + 1}`, `start ${i + 1}`), v: x, show: n0(x), cls: i === s.day ? "on" : "" })) });
      if (s.rows.length && !over && !days && !last) { const from = Math.max(0, s.rows.length - 5); boards.push({ t: "bars", k: "rounds", max: s.max, cap: v("The total: every distance times itself, added up", "inertia(points, centroids, chosen)"), items: Array.from({ length: 5 }, (_, i) => { const r = s.rows[from + i]; return { k: from + i, n: `round ${from + i + 1}`, v: r ? r.v : 0, show: r ? n0(r.v) : s.mode === "done" ? "-" : "?", cls: from + i === s.rows.length - 1 ? "on" : "" }; }) }); }
      // the same as numbers: who had how many people, round by round or day by day
      const list = days ? s.all.map((q, i) => [`${v("day", "start")} ${i + 1}`, ...q, n0(s.totals[i])]) : s.rows.map((r, i) => [`round ${i + 1}`, ...r.z, n0(r.v)]);
      if (list.length && !over) boards.push({ t: "table", k: "list", more: true, cap: v("How many people look at each of them", "How many points each centroid has"), cols: [days ? v("day", "start") : "round", ...ABC, v("total", "inertia")], rows: list.map((r, i) => ({ k: i, cells: r.map(String), cls: i === (days ? s.day : list.length - 1) ? "on" : "" })) });
      return boards;
    },
    tap(key, s, inp, xy) {
      if (key[0] === "w") inp.who = +key[1]; else { const lim = (x, z) => Math.max(1, Math.min(z - 1, Math.round(x))); inp.start[inp.who] = settle(inp, inp.who, lim(xy[0], W), lim(xy[1], H)); }
      [inp.x, inp.y] = inp.start[inp.who]; return { inp };
    },
    goals: [
      { n: { e: "Find a start from which one juggler never gets anybody to look at them", c: "Find a start that leaves one centroid without any point, from the first round to the last" }, ok: x => { if (!x.end) return false; const R = kmeans(x.inp.points, x.inp.start).rounds; return ABC.some((_, i) => R.every(r => !r.chosen.includes(i))); }, by: { inp: from([[5, 18], [6, 9], [15, 17]]) } },
      { n: { e: "Let all three start close together, at most 6 metres apart, and still end with the best total", c: "Let all three start close together, at most 6 apart, and still end with the lowest inertia" }, ok: x => { if (!x.end) return false; const [p, q, r] = x.inp.start; return [squared(p, q), squared(p, r), squared(q, r)].every(d => d <= 36) && good(x.inp.points, kmeans(x.inp.points, x.inp.start).total); }, by: { inp: from([[13, 7], [17, 6], [17, 11]]) } },
      { n: { e: "Find a start from which nobody ever turns around, and every group has its own juggler", c: "Find a start from which no point ever changes, and every group has its own centroid" }, ok: x => { if (!x.end) return false; const E = kmeans(x.inp.points, x.inp.start); return E.rounds.length === 1 && good(x.inp.points, E.total); }, by: { inp: from([[9, 9], [18, 7], [21, 15]]) } },
    ],
    think: ["When everybody only looks after their own corner, the whole can still be bad. Ask: <b>who looks at the whole?</b>", "A search that only goes downhill stops in the first valley. Start it in several places and compare the ends.", "To show that something has to end, look for a number that only falls and can't fall for ever.", "\"It doesn't change any more\" means finished. It doesn't mean good."],
    life: ["When a photo may only have a few colours, a program can choose them like this: every dot takes the nearest colour, and each colour moves to the middle of its dots.", "In football, two players mark the same opponent and another one is free. Each of the two thinks they are in the right place.", "Two bakeries in one street and none in the next: each one is happy with its own customers."],
    map: [["A person on the grass", "A data point: one row of <code>points</code>"], ["A juggler", "A <code>centroid</code>, the centre of a cluster"], ["Three jugglers", "k = 3: you choose it before the start"], ["Everybody looks at the nearest one", "Assign: <code>nearest</code>"], ["Each walks to the middle of their people", "Update: <code>middle</code>, the mean"], ["The total", "Inertia: the sum of squared distances"], ["Nobody turns around", "Converged: <code>new == chosen</code>"], ["Another day, another start", "Another initialisation: <code>best_of</code>"]],
    limit: "The lawn is invented, and the total is only a model of how well people see. Real jugglers would notice the crowd and talk to each other; the program has nobody who looks at the whole. Here the groups are round and clear, and you know that there are three. With real data you have to choose k yourself, and bring columns with different units to the same scale. k-means++ usually picks starts that are far apart: it gets stuck less often, but it still can.",
    py: inp => { const E = kmeans(inp.points, inp.start), h = hill(inp.points, E), L = JSON.stringify; return `points, start = ${L(inp.points)}, ${L(inp.start)}
starts = [start] + ${L(inp.days)}
kmeans(points, start)
first = inertia(points, start, [nearest(p, start) for p in points])
end, chosen = kmeans(points, start)
hill = []
for k in range(21):
    (a, b), (x, y) = end[${h.i}], ${L(h.goal)}
    now = list(end)
    now[${h.i}] = (a + (x - a) * k / 20, b + (y - b) * k / 20)
    hill.append(inertia(points, now, [nearest(p, now) for p in points]))
total = inertia(points, end, chosen)
best = best_of(points, starts)[0]
totals = [inertia(points, *kmeans(points, s)) for s in starts]
RESULT = {"first": first, "end": end, "chosen": chosen, "total": total, "hill": hill, "best": best, "totals": totals}`; },
    tol: 1e-6,
  });
})();
