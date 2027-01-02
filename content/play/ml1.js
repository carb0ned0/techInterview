// ==== ml.gd ====
// Gradient descent: walk down a hill in thick fog by feeling which way the ground slopes under your feet.
(() => {
  const LO = -2, HI = 8, STEPS = 12;
  const HILL = {
    bowl: { f: w => (w - 3) ** 2 + 1, g: w => 2 * (w - 3), low: [3], top: [], y: [0, 27], yt: [0, 10, 20] },
    two: { f: w => 0.025 * w ** 4 - 0.29 * w ** 3 + 0.81 * w ** 2 + 1.5, g: w => 0.1 * w * (w - 2.7) * (w - 6), low: [0, 6], top: [2.7], y: [0, 8], yt: [0, 2, 4, 6, 8] },
  };
  const out = w => !(LO <= w && w <= HI), num = v => { const a = Math.abs(v); return a < .0005 ? "0" : String(+(a < .1 ? v.toPrecision(2) : v.toFixed(2))); }, em = v => num(v).replace("-", "−"), pos = v => num(Math.abs(v)), here = v => String(+v.toFixed(2)).replace(/^-0$/, "0"), eh = v => here(v).replace("-", "−");
  const steps = n => n + (n === 1 ? " step" : " steps"), code = x => `<code>${x}</code>`, side = g => g < 0 ? "right" : "left";
  const between = (L, a, b) => L.find(x => (a - x) * (b - x) < 0);
  const valley = (H, w) => H.low.length < 2 ? H.low[0] : w < H.top[0] ? H.low[0] : H.low[1];
  const d1 = (path, i) => Math.abs(path[i] - path[i - 1]);
  const near0 = (H, w) => H.top.some(t => Math.abs(w - t) < .5);
  // what kind of walk was it? decided from the numbers of this run
  function verdict(H, path) {
    const last = path[path.length - 1], n = path.length - 1, m = valley(H, last), d0 = Math.abs(path[0] - m), d = Math.abs(last - m), over = path.slice(1).filter((w, i) => between(H.low, path[i], w) !== undefined).length;
    if (!n) return H.top.includes(last) ? "top" : Math.abs(H.g(last)) < .01 && d < .2 ? "still" : "top";
    if (out(last)) return "away";
    if (near0(H, last) && Math.abs(H.g(last)) < .01) return "ontop";
    if (d <= .5 && (d <= d0 / 2 || Math.abs(H.g(last)) < .01)) {
      if (over * 2 < n || n < 3) return "good";
      // from side to side: only a zigzag down when the jumps do get shorter. Otherwise it goes on like that for ever
      if (d1(path, n) < .97 * d1(path, n - 1)) return "zigzag";
      return Math.abs(H.g(last)) < .01 ? "good" : "bounce";
    }
    if (between(H.low, path[n - 1], last) !== undefined || over * 2 >= n) return "bounce";
    return "slow";
  }
  PLAY({
    id: "ml.gd",
    name: { e: "Down the hill in thick fog", c: "Gradient descent on one weight" },
    story: { e: "You want to reach the lowest point, but in the fog you see nothing. You only feel which way the ground slopes, and how steeply.", c: "The hill is the loss, your place is the weight <code>w</code>. Each round moves <code>w</code> against the slope, by <code>lr</code> times the slope." },
    task: { e: "Say where a step takes you, and when you are at the bottom. Then open <b>Change it</b> and try other step sizes.", c: "Say what the new <code>w</code> is, and when to stop. Then open <b>Change it</b> and try other values of <code>lr</code>." },
    press: { e: "Press the hill to start from another place.", c: "Press the curve to choose the first <code>w</code>." },
    watch: { e: "The gaps between your footprints: do they get wider or narrower?", c: "The gaps between the points on the curve: do they grow or shrink?" },
    got: ({ hill }) => hill === "two" ? { e: "Going downhill until the ground is flat leads to a low place, without seeing the land. But flat isn't always lowest: there can be a deeper valley elsewhere, and on a hilltop the ground is flat too.", c: "The loop stops early when the slope is about 0. That can be at the global minimum, at a local one, or even at the top of a hill. The slope only knows the place where <code>w</code> is now." }
      : { e: "You don't need to see the valley: feel the slope, step downhill, feel again. The step size decides how it ends. Too small, and you hardly move. Too big, and you jump over the lowest point, or even out of the valley.", c: "The slope at one place is enough: each move goes against it. <code>lr</code> decides how it ends. Too small, and <code>w</code> hardly moves. Too big, and it jumps over the minimum, or even away from it." },
    quiz: ({ hill }) => hill === "two" ? { q: { e: "You stand in a valley, and the ground is flat. How can you find out whether there is a deeper valley somewhere?", c: "The loop has stopped at a minimum. How can you find out whether there is a lower one somewhere?" },
      opts: [{ e: "Feel the ground again, more carefully", c: "Work out the slope with more digits" }, { e: "Go on from here with smaller steps", c: "Go on from here with a smaller lr" }, { e: "Start in other places and compare", c: "Start at other values and compare" }], a: 2,
      why: { e: "Your feet only know the place where you stand, and smaller steps keep you in this valley. Other starts can lead to other valleys. Then you keep the lowest place, but you still can't be sure that it's the deepest of all.", c: "The slope only knows the place where <code>w</code> is, and a smaller <code>lr</code> stays in this valley. Other starts can end in other minima. You keep the lowest, though even that doesn't prove that it is the global one." } }
      : { q: { e: "On another hill, the ground at your start is twice as steep. You halve the step size. How far does the first step take you now?", c: "With other data, the slope at the start is twice as big. You halve lr. How far does w move in the first step now?" },
      opts: [{ e: "Just as far as before", c: "Just as far as before" }, { e: "Farther, because it's steeper", c: "Farther, because the slope is bigger" }, { e: "Less far, because of the step size", c: "Less far, because lr is smaller" }], a: 0,
      why: { e: "A step is the step size times the steepness, and half of one times twice the other is the same. So no step size is right for every hill: what works on gentle ground can be too big on steep ground.", c: "The move is <code>lr * g</code>, and half of one times twice the other is the same. So no <code>lr</code> is right for every problem: what works on a flat curve can be too big on a steep one." } },
    start: { hill: "bowl", w: -1, lr: .1 }, keep: true,
    inputs: [
      { k: "lr", n: { e: "Step size", c: "lr" }, t: "range", min: .01, max: 1.1, step: .01, fmt: v => v.toFixed(2) },
      { k: "w", n: { e: "Start at", c: "first w" }, t: "range", min: LO, max: HI, step: .1, fmt: (v, c) => c ? v.toFixed(1) : v.toFixed(1).replace("-", "−") },
      { k: "hill", n: { e: "Landscape", c: "Loss" }, t: "pick", opts: [["bowl", { e: "One valley", c: "(w - 3)² + 1" }], ["two", { e: "Two valleys", c: "Two minima" }]] },
    ],
    tries: [
      { n: { e: "Tiny steps", c: "lr too small" }, inp: { hill: "bowl", w: -1, lr: .02 } },
      { n: { e: "Long steps", c: "lr nearly 1" }, inp: { hill: "bowl", w: -1, lr: .95 } },
      { n: { e: "Even longer", c: "lr above 1" }, inp: { hill: "bowl", w: -1, lr: 1.06 } },
      { n: { e: "The wrong valley", c: "Local minimum" }, inp: { hill: "two", w: 2, lr: .3 } },
      { n: { e: "Exactly on a hilltop", c: "Slope 0 at the top" }, inp: { hill: "two", w: 2.7, lr: .2 } },
    ],
    random(r) { return { hill: r() < .5 ? "bowl" : "two", w: Math.round((LO + r() * (HI - LO)) * 10) / 10, lr: Math.round((r() < .6 ? .03 + r() * .5 : .5 + r() * .6) * 100) / 100 }; },
    hint: { e: "Press the hill to start somewhere else. Go to the last step, then move the step size and watch the whole walk change.", c: "Press the curve to choose the first <code>w</code>. Go to the last step, then move <code>lr</code> and watch the whole path change." },
    code: ({ hill }) => (hill === "two" ? R`def loss(w):
    return .025*w**4 - .29*w**3 + .81*w**2 + 1.5

def slope(w):
    return 0.1 * w * (w - 2.7) * (w - 6)
` : R`def loss(w):
    return (w - 3) ** 2 + 1

def slope(w):
    return 2 * (w - 3)
`) + R`
def descend(w, lr, steps=12):
    path = [w]
    for step in range(steps):
        g = slope(w)
        if abs(g) < 0.01:  # flat ground
            break
        w = w - lr * g
        path.append(w)
        if not -2 <= w <= 8:  # gone
            break
    return path`,
    run({ hill, w, lr }, add) {
      const H = HILL[hill], path = [w], S = (g = null, at = null) => ({ w, g, at, path });
      const low = hill === "two" ? "the bottom of this valley" : "the lowest point";
      let old = null, flat = false, gone = false, askedLen = false;
      add([8], S(), `You stand at place ${eh(w)}, at height ${em(H.f(w))}. The lowest point is somewhere, but you can't see it.`, `${code("w = " + here(w))}, and the loss there is ${num(H.f(w))}. The program doesn't know the curve. It can only ask for the slope at one place.`);
      for (let i = 0; i < STEPS; i++) {
        const g = H.g(w), p = Math.abs(g), split = i < 3;
        if (p < .01) { flat = true; old = g; break; }
        let ask = null;
        if (split) {
          add([9, 10, 5], S(g, w), `You feel the ground: ${i ? "now it" : "it"} falls to the ${side(g)}, with steepness ${pos(g)}. ${i ? (Math.abs(old) > p * 1.02 ? "That is less steep than before." : Math.abs(old) < p * .98 ? "That is steeper than before." : "That is as steep as before.") : "That is all you know."}`, `${code(`g = slope(${here(w)}) = ${num(g)}`)}. ${g < 0 ? "Negative: the loss falls when w grows." : "Positive: the loss grows when w grows."}`);
          if (!i && here(w) !== here(w - lr * g)) {
            const o = [w - lr * g, w + lr * g, w - Math.sign(g)].map(here).filter((x, k, L) => L.indexOf(x) === k), a = o[0], s = o.slice().sort((x, y) => x - y);
            ask = { q: { e: `You stand at ${eh(w)}. The ground falls to the ${side(g)}, steepness ${pos(g)}, and your step is ${num(lr)} × the steepness. Where do you land?`, c: `w = ${here(w)}, g = ${num(g)}, lr = ${num(lr)}. What is the new w?` }, opts: s.map(x => ({ e: "At " + x.replace("-", "−"), c: x })), a: s.indexOf(a), why: { e: `The step is ${num(lr)} × ${pos(g)} = ${pos(lr * g)}, and downhill is to the ${side(g)}.`, c: `The minus sign makes it go downhill: ${here(w)} - ${num(lr)} * ${g < 0 ? "(" + num(g) + ")" : num(g)} = ${a}. With a plus it would climb.` } };
          } else if (i && !askedLen) {
            askedLen = true; const c = Math.abs(old) > p * 1.02 ? 0 : Math.abs(old) < p * .98 ? 1 : 2;
            ask = { q: { e: `The steepness was ${pos(old)} and is now ${pos(g)}. You didn't touch the step size. How long is the next step?`, c: `|g| went from ${pos(old)} to ${pos(g)}, and lr stays ${num(lr)}. How far does w move now?` }, opts: [{ e: "Shorter than the last one", c: "Less than last time" }, { e: "Longer than the last one", c: "More than last time" }, { e: "Exactly the same", c: "Just as far" }], a: c, why: { e: ["Less steep ground gives a shorter step. So the steps shrink by themselves near the bottom.", "Steeper ground gives a longer step. If it goes on like that, the walk can get out of control.", "The same steepness gives the same step length."][c], c: [`The move is ${code("lr * g")}. The slope shrinks near a minimum, so the moves shrink without changing lr.`, `The move is ${code("lr * g")}. As long as the slope keeps growing, so do the moves. If that never stops, the run diverges.`, `The move is ${code("lr * g")}, and neither changed in size.`][c] } };
          }
        } else if (i === 8 && !out(w) && Math.abs(w - valley(H, w)) < 1) ask = { q: { e: "You still see nothing. How will you know that you have reached the bottom of a valley?", c: "How can the program tell that it is close to a minimum?" }, opts: [{ e: "You have taken many steps", c: "step is close to steps" }, { e: "The ground under your feet is flat", c: "slope(w) is close to 0" }, { e: "You are at height 0", c: "loss(w) is close to 0" }], a: 1, why: { e: "At the bottom the ground is flat. The height tells you nothing: a valley can lie high up. Here even the lowest point isn't at 0.", c: "At a minimum the slope is 0. The loss there can be any number. Here it is never 0, and with real data hardly ever." } };
        const from = w, h0 = H.f(w); w = w - lr * g; path.push(w); old = g;
        const h = H.f(w), same = num(h0) === num(h), hop = between(H.top, from, w) !== undefined, over = between(H.low, from, w) !== undefined; gone = out(w);
        const what = gone ? "That is so far that you leave the picture." : hop ? `You step right over the hilltop, to the other valley's side. Height: ${em(h)}.` : `${over ? `You step over ${low} to the other side, and the` : "The"} height ${same ? `stays at about ${em(h)}` : `${h < h0 ? "falls" : "rises"} from ${em(h0)} to ${em(h)}`}.`;
        add(split ? [11, 13, 14] : [9, 10, 5, 11, 13, 14], S(g, from), `${split ? "" : `Steepness ${pos(g)}, falling to the ${side(g)}. `}A step of ${num(lr)} × ${pos(g)} = ${pos(lr * g)} to the ${side(g)} brings you to ${eh(w)}. ${what}`,
          `${split ? "" : code("g = " + num(g)) + ". "}${code(`w = ${here(from)} - ${num(lr)} * ${g < 0 ? "(" + num(g) + ")" : num(g)} = ${here(w)}`)}. ${gone ? "That is outside −2 to 8." : `The loss ${same ? "stays at" : h < h0 ? "falls to" : "grows to"} ${num(h)}${hop ? ", past the top between the two minima" : over ? ", past the minimum" : ""}.`}`, ask);
        if (gone) break;
      }
      const V = verdict(H, path), n = path.length - 1, m = valley(H, w), d = pos(w - m), two = hill === "two", h = H.f(w), small = two && m === 0;
      const where = !two ? "" : small ? " But the other valley, at 6, is deeper. Your feet can't tell you that." : " You are in the deeper of the two valleys.", whereC = !two ? "" : small ? ` It is a <b>local</b> minimum: at w = 6 the loss is ${num(H.f(6))}.` : " It is the global minimum.";
      const moves = path.slice(1).map((x, i) => Math.abs(x - path[i])), long = Math.max(...moves), hopped = two && path.slice(1).some((x, i) => between(H.top, path[i], x) !== undefined);
      const first = n ? pos(moves[0]) : "0", lastMove = n ? pos(moves[n - 1]) : "0", shrank = n > 1 && moves[n - 1] < long / 2, flatStart = two && n && near0(H, path[0]) && Math.abs(H.g(path[0])) < .5, closer = n && Math.abs(w - m) < Math.abs(path[0] - valley(H, path[0])) * .99;
      let z = w; for (let i = 0; i < 1e4 && !out(z) && Math.abs(H.g(z)) >= .01; i++) z -= lr * H.g(z);
      const ends = !out(z) && Math.abs(H.g(z)) < .01;   // would the same walk get there if it went on?
      const over1 = hopped ? " On the way, a long step took you over the hilltop." : "";
      const E = {
        top: ["You are exactly on top of a hill. The ground is <b>flat here too</b>, so you feel no way down and stay. A small push to either side would get you going.", `${code("g")} is 0, so the loop stops at once. Slope 0 doesn't always mean a minimum: this is a maximum. Start at 2.6 or 2.8 and it gets away.`],
        ontop: [`By chance your step ends almost exactly on the hilltop. The ground is <b>flat there too</b>, so you stop, high above both valleys. Flat ground alone doesn't prove that you are at the bottom.`, `${code("g")} is below 0.01, so the loop stops, but this is close to a <b>maximum</b>, at loss ${num(h)}. A slope near 0 doesn't prove that it is a minimum.`],
        still: [`The ground is flat, so you don't move: you already stand at the bottom of a valley.${where}`, `${code("g")} is 0 already, so ${code("path")} holds only the start.${whereC}`],
        away: [`<b>The steps are too big.</b> After ${steps(n)} you are out of the picture. ${n > 1 ? `The first step was ${first} long, the last one ${lastMove}: each jump lands on steeper ground, and that makes the next one longer.` : `One step of ${first} was enough to throw you out.`}`, `<b>lr = ${num(lr)} is too big here.</b> ${n > 1 ? `The moves went from ${first} to ${lastMove}` : `One move of ${first} left the range`}, so the program stops. Without that check the loss would soon be huge: this is how training ends in ${code("nan")}.`],
        bounce: [`<b>The steps are too big.</b> After ${steps(n)} you still jump from one side to the other, ${d} away from ${low}${closer ? "" : " and no closer than at the start"}. A smaller step size ${ends ? "gets you down sooner" : "would get you down"}.`, `<b>lr = ${num(lr)} is too big here.</b> ${code("w")} keeps jumping over the minimum, and after ${steps(n)} it is still ${d} away. The loss is ${num(h)}.`],
        slow: [`<b>The steps are too small.</b> After ${steps(n)} you are still ${d} away from ${low}, at height ${em(h)}. ${flatStart ? "Near the hilltop the ground is almost flat, and that makes them even shorter." : "You are going the right way, but it takes very long."}`, `<b>lr = ${num(lr)} is too small here.</b> After ${steps(n)} ${code("w")} is still ${d} away from the minimum, and the loss is ${num(h)}. ${flatStart ? "The slope near a maximum is almost 0, and that makes the moves even shorter." : "It works, but wastes time."}`],
        good: [`<b>A good step size.</b> ${flat ? `The ground is flat after ${steps(n)}` : `After ${steps(n)} you are only ${d} away from ${low}`}${n < 2 ? ", because that step was exactly long enough" : shrank ? `. The longest step was ${pos(long)}, the last one only ${lastMove}: steps shrink by themselves on flatter ground` : ""}.${over1}${where}`, `<b>lr = ${num(lr)} works well here.</b> ${flat ? `The slope is below 0.01 after ${steps(n)}` : `After ${steps(n)} ${code("w")} is ${d} from the minimum`}, at loss ${num(h)}.${whereC}`],
        zigzag: [`<b>You get there, but in zigzag.</b> Many steps went over ${low}, but the jumps got shorter. After ${steps(n)} you are ${d === "0" ? "almost exactly there" : d + " away"}.${hopped ? over1 : " A smaller step size would go straight down."}${where}`, `<b>lr = ${num(lr)} converges, but overshoots.</b> ${code("w")} keeps changing sides around the minimum, but the jumps get shorter. After ${steps(n)} it is ${d} away.${whereC}`],
      }[V];
      const lines = gone ? [15, 16, 17] : flat ? [9, 10, 5, 11, 12, 17] : [9, 17];
      const ask = n && !flat && (V === "away" || V === "bounce" || (V === "slow" && !path.slice(1).some((x, i) => between(H.low, path[i], x) !== undefined || between(H.top, path[i], x) !== undefined))) ? { q: { e: "Look at the walk so far. What would help most?", c: "Look at the path. How should lr change?" }, opts: [{ e: "A smaller step size", c: "Smaller lr" }, { e: "A bigger step size", c: "Bigger lr" }, { e: "More steps of the same size", c: "Same lr, more steps" }], a: V === "slow" ? 1 : 0, why: V === "slow" ? { e: "The walk goes the right way all the time, only in tiny steps. More of them would also work, but longer ones save time.", c: "Every move goes the right way and none jumps over the minimum, so there is room for a bigger lr." } : { e: V === "bounce" && closer ? `The steps jump over ${low} and lose most of their length by coming back. Shorter ones get there sooner.` : `The steps jump over ${low} and bring you no closer. More of them would only mean more jumping.`, c: "The moves are longer than the distance to the minimum, so they overshoot. " + (ends ? "More steps would get there in the end, but slowly." : "More steps don't cure that.") } } : null;
      add(lines, Object.assign(S(flat ? old : null, flat ? w : null), { end: V }), E[0], E[1], ask);
      return path;
    },
    draw(s, { inp, code }) {
      const H = HILL[inp.hill], h = 236, sx = 316 / (HI - LO), sy = (h - 34) / (H.y[1] - H.y[0]), curve = []; for (let i = 0; i <= 80; i++) { const x = LO + (HI - LO) * i / 80; curve.push([x, H.f(x)]); }
      const fl = s.g !== null && s.at !== null, dx = fl ? 40 / Math.hypot(sx, s.g * sy) : 0, off = out(s.w), bx = off ? (s.w < LO ? LO + .3 : HI - .3) : s.w, P = s.path;
      const good = ["good", "zigzag", "still"].includes(s.end), cls = off || s.end === "bounce" || s.end === "slow" ? "bad" : good ? "ok" : "on";
      if (!code) {
        const up = H.y[1] * 1.25, py = (h - 34) / up, foot = x => [x, H.f(x)], walk = P.map((x, i) => foot(off && i === P.length - 1 ? bx : x)), end = d => { const x = Math.max(LO, Math.min(HI, s.at + d)); return [x, H.f(s.at) + (x - s.at) * s.g]; }, dw = fl ? 34 / Math.hypot(32.6, s.g * py) : 0;
        return [
          { t: "scene", k: "hill", h, x: [LO, HI], y: [0, up], axes: true, xt: [-2, 0, 2, 4, 6, 8], yt: H.yt, tap: true, can: "Press the hill to start there", cap: "What the fog hides from you", alt: "The hill, you on it, and your footprints so far", shapes: [
            { s: "poly", k: "ground", pts: [...curve, [HI, 0], [LO, 0]], fill: "var(--acline)", line: "none" }, { s: "poly", k: "top", open: true, pts: curve },
            P.length > 1 ? { s: "poly", k: "walk", open: true, pts: walk, cls: "wait" } : null, ...walk.slice(0, -1).map(([x, y], i) => ({ s: "dot", k: "p" + i, x, y, r: 3.5 })), fl ? { s: "line", k: "feel", a: end(-dw), b: end(dw), cls: "on" } : null,
            { s: "pic", k: "me", pic: "walker", x: bx, y: H.f(bx) + 19 / py, r: 36 }, { s: "dot", k: "who", x: bx, y: H.f(bx) + 34 / py, r: .1, fill: "none", line: "none", v: off ? "gone" : "you" }] },
          { t: "vars", k: "feel", items: [["Step size", num(inp.lr)], ["Steepness", fl ? pos(s.g) : "–"], ["Steps", P.length - 1]] },
          { t: "vars", k: "where", more: true, items: [["Place", eh(s.w)], ["Height", em(H.f(s.w))]] },
        ];
      }
      return [
        { t: "plot", h, x: [LO, HI], y: H.y, xt: [-2, 0, 2, 4, 6, 8], yt: H.yt, can: "Press the curve to choose the first w", cap: "loss(w)", alt: "The loss curve and the path of w", xn: "w", tap: true,
          lines: [{ pts: curve }, ...(P.length > 1 ? [{ pts: P.map(x => [x, H.f(x)]), cls: "seen" }] : [{ pts: [[s.w, H.f(s.w)], [s.w, H.f(s.w)]], cls: "seen" }]), ...(fl ? [{ pts: [[s.at - dx, H.f(s.at) - dx * s.g], [s.at + dx, H.f(s.at) + dx * s.g]], cls: "on" }] : [])],
          dots: [...P.slice(0, -1).map((x, i) => ({ k: "p" + i, x, y: H.f(x), r: 3.5, cls: "seen" })), { k: "me", x: bx, y: Math.min(H.f(bx), H.y[1] * .92), r: 8, cls, v: off ? "w = " + here(s.w) : "w" }] },
        { t: "vars", items: [["w", here(s.w)], ["loss(w)", num(H.f(s.w))], ["g", fl ? num(s.g) : "–"], ["lr * g", fl ? num(inp.lr * s.g) : "–"], ["steps", P.length - 1]] },
      ];
    },
    tap(k, s, inp, xy) { if (!xy) return; inp.w = Math.max(LO, Math.min(HI, Math.round(xy[0] * 10) / 10)); return { inp }; },
    goals: [
      { n: { e: "Start right of the lowest point of the single valley, change sides at every step, and still end within 0.5 of it", c: "Start the bowl at w > 3, jump over the minimum at every step, and still end within 0.5 of it" }, ok: x => x.end && x.inp.hill === "bowl" && x.inp.w > 3 && x.result.length > 4 && x.result.slice(1).every((w, i) => (w - 3) * (x.result[i] - 3) < 0) && Math.abs(x.result[x.result.length - 1] - 3) < .5, by: { inp: { hill: "bowl", w: 7, lr: .8 } } },
      { n: { e: "Start less than 1 away from the lowest point of the single valley, and still fly out of the picture", c: "Start the bowl within 1 of the minimum, and still leave the range" }, ok: x => x.end && x.inp.hill === "bowl" && Math.abs(x.inp.w - 3) < 1 && out(x.result[x.result.length - 1]), by: { inp: { hill: "bowl", w: 3.9, lr: 1.1 } } },
      { n: { e: "Two valleys: start to the left of 0 and still end in the deeper valley at 6", c: "Two minima: start with w < 0 and still end at the global minimum, w = 6" }, ok: x => x.end && x.inp.hill === "two" && x.inp.w < 0 && ["good", "zigzag"].includes(x.s.end) && x.s.w > 2.7, by: { inp: { hill: "two", w: -2, lr: .8 } } },
    ],
    think: ["You don't need the whole map. If you know <b>which way is better from here</b>, you can improve step by step.", "Look at the walk, not only at the end. Always the same way in tiny steps: go bolder. Jumping from side to side: go more gently.", "Flat ground means \"stop\", but not \"best\". Start from several places and keep the lowest result.", "When something gets worse and worse by itself, first make the steps smaller."],
    life: ["Finding a comfortable shower temperature: feel, turn the tap a little, feel again. Turn it too far each time and it goes from too hot to too cold.", "Training a neural network does this with millions or even billions of numbers at once. The learning rate is one of the first things people tune.", "Fitting a straight line to measured points can be done in the same way: change the line a little in the direction that makes the error smaller."],
    map: [["Your place on the hill", "The weight <code>w</code>"], ["The height", "<code>loss(w)</code>: how wrong the model is"], ["What your feet feel", "The slope <code>g</code>, or gradient"], ["The step size", "The learning rate <code>lr</code>"], ["Stepping downhill", "<code>w = w - lr * g</code>"], ["Flat ground", "<code>abs(g) &lt; 0.01</code>"], ["A valley that isn't the deepest", "A local minimum"]],
    limit: "A real walker takes careful, short steps where it is steep. This rule does the opposite: the steeper the ground, the longer the step, and that is why it can fly away. And a real model has many weights, so \"downhill\" is a direction among very many, not just left or right.",
    py: ({ w, lr }) => `descend(${w}, ${lr})`, tol: 1e-6,
  });
})();
// ==== ml.intro ====
// A rule that nobody typed in: every line is tried on the notes you have, the best one is kept, and notes that a friend held back show what it is worth.
(() => {
  const c = t => `<code>${t}</code>`, NONE = 9, W = { false: { e: "quiet", c: "ok" }, true: { e: "bark", c: "spam" } }, M = n => n === 1 ? "1 mistake" : `${n} mistakes`;
  // twelve people in the order they came by: the tile they walked on, and if the dog barked (1) or not (0)
  const DAY = [[4, 0], [7, 1], [2, 0], [1, 0], [5, 0], [8, 1], [3, 1], [8, 1], [6, 0], [5, 0], [2, 0], [7, 1]];
  const flip = (L, i) => L.map((x, k) => k === i ? [x[0], 1 - x[1]] : x.slice()), dog = f => DAY.map(([t]) => [t, f(t) ? 1 : 0]);
  // which notes the friend keeps: every third one, or the four closest to the gate, or the four farthest from it
  const kept = ({ ev, hide }) => { const all = ev.map((_, i) => i); return hide === "mix" ? all.filter(i => i % 3 === 2) : all.slice().sort((i, j) => (hide === "near" ? ev[j][0] - ev[i][0] : ev[i][0] - ev[j][0]) || i - j).slice(0, 4).sort((i, j) => i - j); };
  const split = inp => { const K = kept(inp); return { K, known: inp.ev.filter((_, i) => !K.includes(i)), test: K.map(i => inp.ev[i]) }; };
  const wrong = (limit, L) => L.filter(([t, b]) => (t >= limit) !== !!b).length;

  PLAY({
    id: "ml.intro",
    name: { e: "How close can you get before the dog barks?", c: "A spam limit that is learned, not typed in" },
    story: { e: "A dog barks when people come too close to its gate. Where does \"too close\" begin? You can't ask it, but you have notes.", c: "How many ! make an email spam? Nobody types the number in: the program finds it in emails that people labelled." },
    task: { e: "Press Next to find the best place for a warning line. Then press people to change the notes: does it move?", c: "Watch learn() find the limit with Next. Then press emails to change their labels: does the limit move?" },
    press: { e: "Press a person to change the note: the dog barked, or it stayed quiet.", c: "Press an email to change its label: spam, or ok." },
    watch: { e: "Which line is wrong about the fewest people, and if it's also right about people it has never seen.", c: "Which limit makes the fewest mistakes on <code>train</code>, and if it's also right on <code>test</code>." },
    got: { e: "Nobody told you where the line belongs. You tried every place and kept the one that fits your notes best. What it's worth, you only saw from notes that had no part in the choice, next to a lazy guess.", c: "Nobody typed the limit in. <code>learn</code> searches for the one with the fewest mistakes on labelled examples. What that is worth shows on <code>test</code>, next to a baseline." },
    quiz: { q: { e: "A new dog moves in behind the gate. What do you need to find a good line for it?", c: "Spammers have noticed, and now they use fewer !. What has to change so that the filter works again?" },
      opts: [{ e: "New notes, about this dog", c: "The examples that learn() gets" }, { e: "A new way of searching for the line", c: "The way learn() searches" }, { e: "Nothing: the old line has passed the test", c: "Nothing: the limit has passed the test" }], a: 0,
      why: { e: "The way of searching stays the same. All it knows about a dog is in the notes, so with new notes it finds the line for the new dog.", c: "learn() doesn't hold the limit, only a way to find it. From new labelled emails it finds the new limit, and nobody has to change the code." } },
    start: { hide: "mix", ev: DAY },
    inputs: [{ k: "hide", n: { e: "Your friend keeps", c: "test holds" }, t: "pick", opts: [["mix", { e: "Every third note", c: "Every third email" }], ["near", { e: "The 4 closest to the gate", c: "The 4 with the most !" }], ["far", { e: "The 4 farthest away", c: "The 4 with the fewest !" }]] }],
    tries: [
      { n: { e: "A new dog that barks from farther away", c: "New emails, the same program" }, inp: { hide: "mix", ev: dog(t => t >= 4) } },
      { n: { e: "Your friend keeps the 4 closest ones", c: "Hold out the 4 with the most !" }, inp: { hide: "near", ev: DAY } },
      { n: { e: "A dog that never barks", c: "No spam at all" }, inp: { hide: "mix", ev: dog(() => false) } },
    ],
    random(r) {
      const deck = [1, 2, 3, 4, 5, 6, 7, 8].flatMap(t => [t, t]), T = 3 + Math.floor(r() * 5), ev = [];
      while (ev.length < 12) { const [t] = deck.splice(Math.floor(r() * deck.length), 1); ev.push([t, t >= T ? 1 : 0]); }
      const x = r(), hide = x < .7 ? "mix" : x < .9 ? "near" : "far", K = kept({ ev, hide }), odd = Math.floor(r() * 12);
      return { hide, ev: r() < .6 && !K.includes(odd) ? flip(ev, odd) : ev };
    },
    hint: { e: "Press a person in the picture to change what the dog did. Or choose which 4 notes your friend keeps: that decides what you can learn.", c: "Press an email to change its label. Or choose which 4 emails are held out: that decides what the program can learn." },
    code: R`def mistakes(limit, emails):
    wrong = 0
    for marks, spam in emails:
        if (marks >= limit) != spam:
            wrong += 1
    return wrong

def learn(train):
    best = 9  # no email has 9 or more: nothing is spam
    for limit in range(1, 9):
        if mistakes(limit, train) < mistakes(best, train):
            best = limit
    return best

def evaluate(train, test):
    limit = learn(train)
    model = mistakes(limit, test)
    spams = sum(spam for marks, spam in train)
    lazy = 1 if spams > len(train) / 2 else 9
    baseline = mistakes(lazy, test)
    return [limit, model, baseline]`,
    run(inp, add) {
      const { K, known, test } = split(inp), n = known.length, barks = known.filter(x => x[1]).length, calm = n - barks;
      const s = { at: null, best: null, tried: {}, open: 0, right: 0, lazy: null };
      let B = NONE; for (let L = 1; L < NONE; L++) if (wrong(L, known) < wrong(B, known)) B = L;   // where it will end: decides which questions make sense
      add([16], s, `A friend noted 12 people: which tile they walked on, and if the dog barked. You get 8 of the notes. Your friend keeps back ${{ mix: "every third one", near: "the 4 closest to the gate", far: "the 4 farthest from the gate" }[inp.hide]}, to test you later.`,
        `12 emails, each with its number of ! and a label: learning from labels is called <b>supervised</b>. 8 of them are ${c("train")}. The other 4 are held out as ${c("test")}. If the program learned from them too, you couldn't trust the final score.`);
      s.at = s.best = NONE; s.tried[NONE] = barks;
      add([9], s, barks ? `The first idea: "it never barks", so the line is right at the gate. That's wrong for the ${barks === 1 ? "one person" : `${barks} people`} it did bark at. The number at the foot of the line counts such mistakes.` : `The first idea: "it never barks", so the line is right at the gate. Your notes agree. The number at the foot of the line counts the mistakes: 0.`,
        barks ? `${c("best = 9")} calls nothing spam. That's wrong for the ${barks === 1 ? "one spam email" : `${barks} spam emails`} in ${c("train")}: the number under the line is ${c("mistakes(9, train)")}.` : `${c("best = 9")} calls nothing spam, and ${c("train")} has no spam. So the number under the line, ${c("mistakes(9, train)")}, is 0.`);
      const first = Math.min(...known.filter(x => x[1]).map(x => x[0])), beyond = known.filter(x => !x[1] && x[0] > first).length;
      for (let L = 1; L < NONE; L++) {
        const m = wrong(L, known), old = s.best, bestM = s.tried[old], moved = known.filter(x => x[0] === L - 1), up = moved.filter(x => !x[1]).length, down = moved.length - up, gap = L > 1 && !moved.length && L - 1 === B;
        if (!bestM && !(gap && old === B)) {   // nothing can beat 0 mistakes: the rest goes quickly
          for (let k = L; k < NONE; k++) s.tried[k] = wrong(k, known);
          s.at = NONE - 1; add([10, 11], s, `You try the other lines too, up to the one before tile 8. But no line can make fewer than 0 mistakes, so ${old === NONE ? "\"it never barks\"" : `the line before tile ${old}`} stays.`, `The loop goes on to ${c("limit = 8")}. But no number of mistakes is less than 0, so ${c("best")} stays ${old}.`); break;
        }
        s.at = L; s.tried[L] = m; const win = m < bestM; if (win) s.best = L;
        const eE = L === 1 ? `The other extreme: the line is before tile 1, so it barks at everybody. ${calm ? `That's wrong for the ${calm === 1 ? "one person" : `${calm} people`} who walked by in peace.${m > bestM ? " The first idea was better." : m === bestM ? " That's no better than the first idea, so that one stays." : ""}` : "And so it did."}`
          : !moved.length ? `Nobody in your notes walked on tile ${L - 1}. So moving the line past it changes nothing: still ${M(m)}.`
          : up && down ? `Two people walked on tile ${L - 1}, and it barked at only one of them. Whatever you say about that tile, one is wrong. Still ${M(m)}.`
          : `${moved.length === 1 ? `The person on tile ${L - 1} is` : `Both people on tile ${L - 1} are`} now on the quiet side${up ? `, and it was quiet. So ${moved.length === 1 ? "one mistake less" : "two mistakes fewer"}: ${m}.` : `, but the dog did bark. So ${moved.length === 1 ? "one mistake" : "two mistakes"} more: ${m}.`}`;
        const eC = `${c(`limit = ${L}`)}: ${L === 1 ? `everything is spam, which is wrong for the ${calm === 1 ? "one email" : `${calm} emails`} labelled ok` : !moved.length ? `no email in ${c("train")} has ${L - 1} !, so nothing changes` : `${moved.length === 1 ? "the email" : `the ${moved.length} emails`} with ${L - 1} ! ${moved.length === 1 ? "is" : "are"} now called ok${up && down ? ", right for one, wrong for the other" : up ? ", and that's right" : ", but the label says spam"}`}.`;
        let ask = null;
        if (L === first && beyond && B !== first) ask = { q: { e: `The dog did bark on tile ${L}. So must your line be before tile ${L}?`, c: `In train, an email with only ${L} ! is spam. So must the limit be ${L}?` }, opts: [{ e: "Yes, or your line is wrong there", c: "Yes, or that one is missed" }, { e: "No, all the notes count together", c: "No, the total of mistakes decides" }], a: 1, why: { e: `A line there is right about that, but wrong about the ${beyond === 1 ? "one person" : `${beyond} people`} who came closer in peace. No single note decides.`, c: `That limit gets this one right, but it also calls ${beyond === 1 ? "one email" : `${beyond} emails`} spam that people labelled ok. No single example decides.` } };
        else if (gap) ask = { q: { e: `Nobody in your notes walked on tile ${L - 1}. Should the line be before that tile or after it?`, c: `No email in train has exactly ${L - 1} !. Which limit is better, ${L - 1} or ${L}?` }, opts: [{ e: "Before it, to be careful", c: `${L - 1}, it was found first` }, { e: "After it, it's still quiet there", c: `${L}, it calls less spam` }, { e: "Your notes can't tell", c: "train can't tell" }], a: 2, why: { e: `Both lines make the same mistakes in your notes. You keep the one you had, but for tile ${L - 1} that is only a guess.`, c: `Both make the same mistakes on train. The code keeps the one it found first, but for ${L - 1} ! that is only a guess.` } };
        add([10, 11].concat(L === 1 ? [2, 3, 4, 5].slice(0, calm ? 4 : 3) : [], win ? [12] : []), s, `${eE}${win ? L === 1 ? calm ? " Still, that's fewer than before, so it's the best line so far." : " That's not a single mistake." : " That's the best line so far." : m === bestM && moved.length ? ` That's as good as ${old === NONE ? "the first idea" : `the line before tile ${old}`}, but not better, so that one stays.` : ""}`,
          `${eC} ${c(`mistakes(${L}, train)`)} is ${m}, ${win ? `less than ${bestM}, so ${c(`best = ${L}`)}.` : `not less than ${bestM}, so ${c("best")} stays ${old}.`}`, ask);
      }
      const m = s.tried[B], ok = n - m, all = m ? `${ok} of the 8` : "all 8"; s.at = B;
      add([13, 16], s, B === NONE ? `No line is better than "it never barks", which is right for ${all} people. ${barks ? "That's all your notes can tell you." : "Your notes know nothing about barking, so neither do you."}` : `The best line is before tile ${B}, right for ${all} people. The dog didn't tell you, and nobody else did: it came out of your notes.`,
        `${c("learn(train)")} returns ${B}${B === NONE ? ": never spam" : ""}, with ${M(m)} on ${c("train")}. Nobody typed that number in. Other examples could have given another one.`);
      const nth = ["first", "second", "third", "last"], list = (L, and = "and") => L.length < 2 ? L[0] : L.slice(0, -1).join(", ") + ` ${and} ` + L[L.length - 1], it = B === NONE ? "rule" : "line";
      const equal = t => [...Array(NONE).keys()].some(L => wrong(L + 1, known) === s.tried[B] && (t >= L + 1) !== (t >= B));   // is there a line that is just as good in the notes, but says something else about tile t?
      const kind = K.map((i, k) => { const [t, b] = inp.ev[i], good = (t >= B) === !!b, same = known.filter(x => x[0] === t), such = same.some(x => x[1] === b); return good ? (!k ? "counts" : such ? "twin" : same.length ? "against" : "none") : !same.length ? (known.every(x => x[0] < t) ? "far" : "gap") : !such ? "noise" : equal(t) ? "tie" : "given"; });
      for (let k = 0; k < 4;) {   // notes that turn out the same way for the same reason are opened together
        const [t, b] = inp.ev[K[k]], says = t >= B, why = kind[k], good = says === !!b; let e = k + 1; while (e < 4 && kind[e] === why && (inp.ev[K[e]][0] >= B) === says) e++;
        const g = e - k, T = K.slice(k, e).map(i => inp.ev[i][0]), which = g === 4 ? "notes" : e === 4 ? (g === 1 ? "last note" : `last ${g} notes`) : g === 1 ? nth[k] + " note" : !k ? `first ${g} notes` : "next 2 notes", one = new Set(T).size === 1; s.open = e; if (good) s.right += g;
        const whyE = { counts: "This counts, because the note had no say in where the line is.", twin: `Your notes had ${one ? "such a case" : "such cases"} too.`, against: `In your notes it was the other way round ${one ? "on that tile" : "on those tiles"}, but the ${it} goes by all your notes together.`, none: "Nobody in your notes walked there, but a line has an answer for every tile.", far: "None of your notes was that close to the gate, so you couldn't know.", gap: `Nobody in your notes walked there, so for ${one ? "that tile" : "those tiles"} the ${it} was only a guess.`, tie: `Your notes had ${one ? "such a case" : "such cases"} too. Another line is just as good in your notes and right here, but you found this one first.`, given: `Your notes had ${one ? "such a case" : "such cases"} too, but the ${it} gave ${one ? "it" : "them"} up to be right about more people.`, noise: `In your notes it was the other way round ${one ? "on that tile" : "on those tiles"}. A dog isn't the same every day.` }[why];
        const U = [...new Set(T)].sort((x, y) => x - y), whyC = { counts: "This counts, because the email had no influence on the limit.", twin: `${c("train")} had ${one ? `an email with ${t} !` : `emails with ${list(U)} !`} and the same label.`, against: `In ${c("train")} it was the other way round, but the limit goes by all the examples together.`, none: `${c("train")} had none with ${list(U, "or")} !, but a limit has an answer for every number.`, far: `${c("train")} had no email with that many !, so nothing about them could be learned.`, gap: `${c("train")} had none with ${list(U, "or")} !, so the limit was only a guess there.`, tie: `${c("train")} had ${one ? "such a case" : "such cases"} too. Another limit is just as good on ${c("train")} and right here, but the code found this one first.`, given: `${c("train")} had ${one ? "such a case" : "such cases"} too, but giving ${one ? "it" : "them"} up made fewer mistakes in total.`, noise: `In ${c("train")} it was the other way round. That's noise: no limit gets both right.` }[why];
        const ask = k ? null : { q: { e: `Your ${it} is right for ${all} people in your notes. How good is it for new people?`, c: `The limit is right for ${all} emails in train. How good is it for new emails?` }, opts: [{ e: "That number can't tell you", c: "That score can't tell you" }, { e: "Just as good: it's the same dog", c: "Just as good: the emails are alike" }, { e: `Very good: it's the best ${it} there is`, c: "Very good: it's the best limit there is" }], a: 0, why: { e: "You chose it because it fits these 8 people. Only people who had no part in the choice can show how good it is. That's why your friend kept 4 notes.", c: "It was chosen because it fits train. Only examples that had no part in the choice give an honest score. That's what test is for." } };
        add((k ? [] : [17]).concat([3, 4], good ? [] : [5]), s, `Your friend's ${which}: ${g === 1 ? "tile" : "tiles"} ${list(T)}. Your ${it} says ${says ? "bark" : "quiet"}${g > 1 ? " each time" : ""}, and that's ${good ? "right" : `wrong: ${says ? "it was quiet" : "the dog barked"}`}. ${whyE}`,
          `${g === 1 ? `${c(`${t} >= ${B}`)} is ${says ? "True" : "False"}` : `${list(T)}: ${c(`marks >= ${B}`)} is ${says ? "True" : "False"} for each`}, so the model says "${says ? "spam" : "ok"}". The ${g === 1 ? "label is" : "labels are"} "${b ? "spam" : "ok"}": ${good ? "right" : "wrong"}. ${whyC}`, ask);
        k = e;
      }
      const lazy = barks * 2 > n ? 1 : NONE, word = lazy === 1 ? "bark" : "quiet", lab = lazy === 1 ? "spam" : "ok", bad = wrong(B, test), badLazy = wrong(lazy, test), r = 4 - bad, z = 4 - badLazy, of = k => k === 4 ? "all 4" : `${k || "none"} of the 4`; s.lazy = lazy;
      const twins = B === lazy, more = barks * 2 !== n, mineE = B === NONE ? "your rule \"it never barks\"" : `your line before tile ${B}`;
      add([18, 19, 20, 21], s, `The lazy guess never looks and always says "${word}"${more ? ", the more common answer in your notes" : ""}. ${twins ? (r > 1 ? `Your rule does the same. So being right for ${of(r)} doesn't show that you learned anything.` : `Your rule does the same, and here it's right for ${of(r)}. What isn't in your notes can't be learned from them.`)
        : r > z ? `It's right for ${of(z)}, ${mineE} for ${r === 4 ? "all 4" : r}. That's a sign that your notes taught you something, but with only 4 people it could be luck.` : r === z ? `It's right for ${of(z)}, and ${mineE} is no better. So the ${it} hasn't shown that it's worth anything.` : `It's right for ${of(z)}, ${mineE} ${r ? `only for ${r}` : "for none"}. So here, looking at the tile made it worse.`}`,
        `The baseline always answers "${lab}"${more ? `, the more common label in ${c("train")}` : ""}. ${twins ? (r > 1 ? `The learned limit, ${B}, does the same. So ${r} of 4 on ${c("test")} doesn't show that anything was learned.` : `The learned limit, ${B}, does the same and gets ${r} of 4 right on ${c("test")}. What isn't in ${c("train")} can't be learned from it.`)
        : `It gets ${z} of 4 right on ${c("test")}, the learned limit ${B} gets ${r}. ${r > z ? "That's a sign that the model learned something, but with only 4 emails it could be luck." : r === z ? "So the model hasn't shown that it's worth anything." : "So here, the model did worse than no model at all."}`}`,
        r < 2 ? null : { q: { e: `Your ${it} was right for ${r === 4 ? "all 4" : `${r} of 4`} new people. Is that good?`, c: `The limit is right for ${r} of 4 test emails. Is that good?` }, opts: [r === 4 ? { e: "Yes, it can't get any better than that", c: "Yes, it can't get any better" } : r > 2 ? { e: "Yes, it's right about most of the people", c: "Yes, it's right about most emails" } : { e: "No, half of the people is too little", c: "No, half of them is too little" }, { e: "It depends on what a lazy guess gets", c: "It depends on the baseline" }, r === 4 ? { e: "Only if it's right for all 8 of your notes", c: "Only if train has 0 mistakes, too" } : { e: `No, a good ${it} gets all 4 of them right`, c: "No, a good limit gets all 4 right" }], a: 1, why: { e: `Somebody who never looks and always says "${word}" is right sometimes too. Only a rule that beats that has learned something.`, c: `A model that ignores the email and always says "${lab}" is right sometimes too. A score only means something next to that.` } });
      return [B, bad, badLazy];
    },
    draw(s, { inp, code, end }) {
      const v = x => code ? x.c : x.e, { K, known, test } = split(inp), X = t => 32 + (t - 1) * 36, stack = {}, nodes = [], edges = [], put = (side, t) => { const k = side + t; return (stack[k] = (stack[k] || 0) + 1) - 1; };
      const rows = L => Math.max(...L.map(([t]) => L.filter(x => x[0] === t).length)), up = rows(known), dn = rows(test), yT = 100 + (up - 1) * 54, yF = yT + 93 + (dn - 1) * 54, H = yF + 14, limit = s.at, best = s.best;
      for (let t = 1; t < NONE; t++) nodes.push({ k: "t" + t, x: X(t), y: yT, v: t, box: true, bw: 34, cls: limit !== null && t >= limit ? "seen" : "" });
      nodes.push(code ? { k: "gate", x: 338, y: yT, v: "!", box: true, bw: 30, cls: "dim" } : { k: "gate", x: 338, y: yT, pic: "gate", pw: 34, v: "gate" });
      inp.ev.forEach(([t, b], i) => {
        const j = K.indexOf(i), hid = j >= 0, shut = hid && j >= s.open, r = put(hid ? "h" : "k", t), good = limit !== null && (t >= limit) === !!b;
        nodes.push({ k: "p" + i, x: X(t), y: hid ? yT + 43 + r * 54 : yT - 54 - r * 54, pw: 32, pic: shut ? (code ? "lock" : "letter") : b ? (code ? "megaphone" : "dog") : code ? "letter" : "walker", v: shut ? "?" : v(W[!!b]), cls: shut ? "dim" : limit === null || good && !hid ? "" : good ? "ok" : "bad",
          tap: shut ? undefined : "p" + i, lbl: shut ? undefined : code ? `Email with ${t} !, label ${b ? "spam" : "ok"}. Press to make it ${b ? "ok" : "spam"}` : `Tile ${t}: ${b ? "the dog barked" : "it was quiet"}. Press to change that` });
      });
      if (limit !== null) {   // the rule: which side is called quiet and which bark, and under each place for the line, how many mistakes it makes in the notes
        const foot = L => X(L) - 18;
        for (let L = 1; L <= NONE; L++) nodes.push({ k: "m" + L, x: foot(L), y: yF, r: 12, v: s.tried[L] === undefined ? "" : s.tried[L], cls: L === best ? "ok" : L === limit ? "on" : s.tried[L] === undefined ? "dim" : "" });
        nodes.push({ k: "a", x: 3, y: 12, hide: true }, { k: "b", x: foot(limit), y: 12, hide: true }, { k: "z", x: foot(NONE), y: 12, hide: true }, { k: "w", x: 339, y: yF, hide: true }, { k: "w2", x: 340, y: yF, hide: true });
        edges.push({ k: "lab", a: "w", b: "w2", v: "wrong", cls: "dim" });
        if (limit > 1) edges.push({ k: "lo", a: "a", b: "b", v: v(W[false]), cls: "seen" });
        if (limit < NONE) edges.push({ k: "hi", a: "b", b: "z", v: v(W[true]), cls: "on" });
        edges.push({ k: "line", a: "b", b: "m" + limit, cls: "on" });
      }
      const rule = limit === null ? { e: "8 notes above the path, 4 below it", c: "train above the numbers, test below them" } : limit === NONE ? { e: "The rule: it never barks", c: "limit = 9: nothing is spam" } : { e: `The rule: it barks from tile ${limit} on`, c: `limit = ${limit}: spam if marks >= ${limit}` };
      const share = (a, b) => b ? Math.round(100 * a / b) : 0, testing = s.open > 0, right = known.length - wrong(best === null ? NONE : best, known), z = s.lazy === null ? 0 : test.length - wrong(s.lazy, test);
      return [
        { t: "graph", k: "path", h: H, mw: 520, can: code ? "Press an email to change its label" : "Press a person: did the dog bark?", cap: v(rule), alt: code ? "Emails by their number of exclamation marks, with their labels" : "The path to the gate and who walked where", nodes, edges },
        testing && { t: "bars", k: "score", cap: code ? "Right answers" : "How often it's right", max: 100, items: [
          { k: "a", n: code ? "train" : "your notes", v: share(right, 8), show: `${right} of 8` }, { k: "b", n: code ? "test" : "friend's notes", v: share(s.right, s.open), show: `${s.right} of ${s.open}`, cls: "on" },
          { k: "c", n: code ? "baseline" : "lazy guess", v: share(z, 4), show: s.lazy === null ? "?" : `${z} of 4` }] },
        { t: "cells", k: "all", more: true, cap: code ? "All 12 emails in order: number of !, label" : "All 12 notes in the order they were written", items: inp.ev.map(([t, b], i) => { const j = K.indexOf(i), shut = j >= s.open; return { k: i, v: t, sub: shut ? "?" : v(W[!!b]), cls: j < 0 ? "" : "wait" }; }) },
      ];
    },
    tap(k, s, inp) { inp.ev = flip(inp.ev, +k.slice(1)); return { inp }; },
    goals: [
      { n: { e: "With the first notes: change just one of them, and the best line is before tile 3, not 6", c: "From the first emails: change one label only, and learn() returns 3 instead of 6" }, ok: x => x.end && x.inp.hide === "mix" && x.result[0] === 3 && x.inp.ev.every(([t], i) => t === DAY[i][0]) && x.inp.ev.filter(([, b], i) => b !== DAY[i][1]).length === 1, by: { inp: { hide: "mix", ev: flip(DAY, 0) } } },
      { n: { e: "Make no mistake at all in your notes, and still be wrong about at least half of your friend's", c: "Reach 0 mistakes on train, and still get at least half of test wrong" }, ok: x => x.end && !wrong(x.result[0], split(x.inp).known) && x.result[1] >= 2, by: { inp: { hide: "near", ev: flip(DAY, 6) } } },
      { n: { e: "Your friend keeps the 4 closest to the gate. Change your notes so that your line gets all 4 right anyway", c: "Hold out the 4 with the most !, and learn a limit that gets all 4 right anyway" }, ok: x => x.end && x.inp.hide === "near" && x.result[0] < NONE && !x.result[1], by: { inp: { hide: "near", ev: flip(DAY, 8) } } },
    ],
    think: ["Can somebody write the rule down? Then write it down: that's cheaper, and you can explain it. <b>Learning is for rules that nobody can say</b>, when there are many examples with the right answer.", "Put some examples away <b>before</b> you start. If you try many programs and keep the best one, use a third pile (validation) for that choice, and open the last pile only once.", "Next to every score, write what the laziest guess would get.", "Ask of everything in your examples: <b>would I know this before I have to decide?</b> If not, it can give the answer away, and then the score is too good to be true (data leakage)."],
    life: ["A spam filter learns from emails that people marked. When the wording of spam changes, it needs new examples, not new rules written by hand.", "Practising with old exam papers: keep one that you haven't looked at. Only that one can tell you where you stand.", "A program that has only seen photos taken by day can fail at night, even with a perfect score on its own photos."],
    map: [["One note: which tile, and did it bark?", "One labelled example: <code>(marks, spam)</code>"], ["\"It barks from this tile on\"", "The model: <code>marks &gt;= limit</code>"], ["Trying every line and counting mistakes", "Training: <code>learn(train)</code>"], ["The notes your friend keeps", "Held-out data: <code>test</code>"], ["Always saying what was more common", "The baseline: the majority class"], ["The one odd bark", "Noise: a label that doesn't fit with the others"], ["A new dog", "New data: train again"]],
    limit: "Only the place of the line is learned here. That the tile matters (or the number of !), and that one line is enough, was decided by people. A real spam filter weighs many clues at once, so it can't try every rule: many methods start with a bad one and improve it step by step. And with only 4 notes to test on, one odd note changes the score by a quarter. A real test set must be much bigger.",
    py: inp => { const { known, test } = split(inp); return `evaluate(${JSON.stringify(known)}, ${JSON.stringify(test)})`; },
  });
})();
// ==== ml.linalg ====
// Matrix multiplication as breakfast orders times the board that says what goes into each breakfast: every order meets every column. Turned the wrong way, a square board gives no error, only wrong totals.
(() => {
  const c = t => `<code>${t}</code>`, KIND = ["small", "big", "sweet"], KPIC = ["cup", "pan", "berries"];
  const FOOD = [["eggs", "egg", "eggs", "egg"], ["bread", "slice of bread", "slices of bread", "bread"], ["cheese", "piece of cheese", "pieces of cheese", "cheese"], ["milk", "glass of milk", "glasses of milk", "milk"]];
  const of = (v, f) => v ? `${v} ${FOOD[f][v === 1 ? 1 : 2]}` : `no ${FOOD[f][0]}`, list = L => L.length < 2 ? String(L[0]) : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], sum = L => L.reduce((a, b) => a + b, 0);
  const ORDERS = [[2, 1, 0], [0, 2, 3], [1, 1, 1]], MENU = [[1, 2, 1, 1], [3, 4, 2, 1], [0, 3, 0, 2]];
  const start = more => Object.assign({ turned: false, foods: 3, tables: 2, orders: ORDERS, menu: MENU }, more), put = (T, r, k, v) => T.map((row, i) => row.map((x, j) => i === r && j === k ? v : x));
  // the board as it hangs: lines are breakfasts and columns are foods, or the other way round
  const board = inp => { const W = inp.menu.map(r => r.slice(0, inp.foods)); return inp.turned ? W[0].map((_, j) => W.map(r => r[j])) : W; };
  const orders = inp => inp.orders.slice(0, inp.tables), times = (X, W) => X.map(x => W[0].map((_, j) => sum(x.map((v, i) => v * W[i][j])))), need = inp => times(orders(inp), inp.menu.map(r => r.slice(0, inp.foods)));
  const fits = inp => !inp.turned || inp.foods === 3, same = (a, b) => JSON.stringify(a) === JSON.stringify(b), single = x => sum(x) === 1 ? x.indexOf(1) : -1;

  // what to say about one box of the result: the reason that shows best in its numbers, and not the same one every time
  function why(x, w, j, used, code) {
    const p = x.map((v, i) => v * w[i]), T = sum(p), top = p.indexOf(Math.max(...p)), none = x.findIndex((v, i) => !v && w[i]), zero = x.findIndex((v, i) => v && !w[i]), one = single(x);
    if (!sum(x)) return code ? " The whole row is 0, so every product is 0." : " It ordered nothing, so there's nothing to add up.";
    if (one >= 0) return code ? ` Only ${c(`x[${one}]`)} is 1, so this is exactly ${c(`W[${one}][${j}]`)}.` : ` With just one ${KIND[one]} breakfast, that's exactly what goes into it.`;
    if (x.every(v => v === 1)) return code ? ` Every ${c("x[i]")} is 1, so this is the sum of the column.` : ` It wants one of each kind, so you only have to add up the column: ${w.join(" + ")} = ${T}.`;
    const can = [[T && p[top] * 2 > T && p[top] < T, "most"], [zero >= 0, "zero"], [none >= 0, "none"]].filter(q => q[0]).map(q => q[1]).sort((a, b) => (used[a] || 0) - (used[b] || 0)), k = can[0];
    if (!k) return code ? "" : ` That's ${x.map((v, i) => `${v} × ${w[i]}`).join(" + ")} = ${T}.`;
    if (!code) used[k] = (used[k] || 0) + 1;
    return { most: () => code ? ` Most of it comes from feature ${top}: ${x[top]}*${w[top]} = ${p[top]}.` : ` Most of that is for the ${KIND[top]} ${x[top] === 1 ? "one" : "ones"}: ${x[top]} × ${w[top]} = ${p[top]}.`,
      zero: () => code ? ` ${c(`W[${zero}][${j}]`)} is 0, so feature ${zero} has no effect on this output.` : ` The ${KIND[zero]} ${x[zero] === 1 ? "one adds" : "ones add"} nothing, because there's no ${FOOD[j][1].split(" of ").pop()} in ${x[zero] === 1 ? "it" : "them"}: ${x[zero]} × 0 = 0.`,
      none: () => code ? ` ${c(`x[${none}]`)} is 0, so ${c(`W[${none}][${j}]`)} = ${w[none]} doesn't matter here.` : ` A ${KIND[none]} breakfast has ${of(w[none], j)}, but this table ordered none: 0 × ${w[none]} = 0.` }[k]();
  }

  PLAY({
    id: "ml.linalg",
    name: { e: "Breakfast is ordered. How many eggs do you need?", c: "Matrix multiplication: rows meet columns" },
    story: { e: "Each table orders breakfast, and a board says what goes into each kind. What does the kitchen need for each table?", c: "A layer of a neural network multiplies a batch <code>X</code> by its weights <code>W</code>. Each output is one row times one column." },
    task: { e: "Press Next to work out what each table needs. Then turn the board, and see if you'd notice the mistake.", c: "Press Next to work out X @ W. Then transpose W (W.T), and see if anything warns you." },
    press: { e: "Press a number to raise it by 1 (after 4 comes 0), or turn the board. At the end, press a result to see why.", c: "Press a number to raise it by 1 (after 4 comes 0), or W.T to transpose W. Then press an output to see why." },
    watch: { e: "Which two numbers meet each time, and what is gone in the result.", c: "Which two numbers are multiplied each time, and which size is gone in the result." },
    got: { e: "Each box of the result is one order meeting one column of the board: multiply pair by pair, then add up. Both must list the same breakfasts in the same places. If only the count fits, nothing warns you.", c: "<code>Y[t][j]</code> is a dot product: row t of <code>X</code> with column j of <code>W</code>. The inner sizes must be equal and must mean the same, but the shape check only sees if they are equal." },
    quiz: { q: { e: "An order says 2 small, 1 big. A small one needs 1 egg, a big one 3. By mistake, these two numbers are swapped on the board. What do you get?", c: "x is [2, 1], and the two rows of W, [1] and [3], change places by mistake. What does x @ W give now?" },
      opts: [{ e: "5 eggs, as before", c: "[5], as before" }, { e: "7 eggs, and nothing warns you", c: "[7], and no error" }, { e: "It can't be worked out any more", c: "A shape error" }], a: 1,
      why: { e: "2 × 3 + 1 × 1 = 7, not 2 × 1 + 1 × 3 = 5. Every number still finds a partner, but the wrong one. The sum can't see that, because it only knows numbers.", c: "2*3 + 1*1 = 7 instead of 2*1 + 1*3 = 5. The shapes are the same as before, so nothing complains: x[0] now meets the weight of another feature." } },
    start: start(),
    inputs: [
      { k: "turned", n: { e: "The board has", c: "The layer uses" }, t: "pick", opts: [[false, { e: "A line for each breakfast", c: "W" }], [true, { e: "A line for each food", c: "W.T (transposed)" }]] },
      { k: "foods", n: { e: "Foods on the board", c: "Outputs" }, t: "pick", num: true, opts: [[2, "2"], [3, "3"], [4, "4"]] },
      { k: "tables", n: { e: "Tables", c: "Examples in the batch" }, t: "pick", num: true, opts: [[1, "1"], [2, "2"], [3, "3"]] },
    ],
    tries: [
      { n: { e: "Turn the board the wrong way", c: "W.T instead of W" }, inp: start({ turned: true }) },
      { n: { e: "The same mistake with only 2 foods", c: "W.T with 2 outputs" }, inp: start({ turned: true, foods: 2 }) },
      { n: { e: "Table 1 wants only one breakfast", c: "One-hot: X[0] = [0, 1, 0]" }, inp: start({ orders: [[0, 1, 0], ORDERS[1], ORDERS[2]] }) },
    ],
    random(r) {
      const at = L => L[Math.floor(r() * L.length)], orders = [0, 1, 2].map(() => { const x = [0, 1, 2].map(() => at([0, 0, 1, 1, 2, 2, 3])); if (!sum(x)) x[Math.floor(r() * 3)] = 2; return x; });
      return { turned: r() < .3, foods: at([2, 3, 3, 3, 4]), tables: at([2, 2, 3]), orders, menu: [0, 1, 2].map(() => [0, 1, 2, 3].map(() => at([0, 0, 1, 1, 2, 2, 3, 4]))) };
    },
    hint: { e: "Press a number in an order or on the board, and see which results change with it. Press a result to see how it's made.", c: "Press a number in X or W, and see which outputs change with it. Press an output to see how it's made." },
    code: ({ turned }) => R`def dot(x, W, j):
    total = 0
    for i in range(len(x)):
        total += x[i] * W[i][j]
    return total

def matmul(X, W):
    n, k = len(X), len(X[0])
    rows, m = len(W), len(W[0])
    if k != rows:
        raise ValueError(f"shapes {n}x{k} and {rows}x{m}")
    Y = []
    for x in X:  # one example
        y = []
        for j in range(m):  # output
            y.append(dot(x, W, j))
        Y.append(y)
    return Y

def layer(X, W):
` + (turned ? R`    return matmul(X, transpose(W))

def transpose(W):
    return [list(column) for column in zip(*W)]` : R`    return matmul(X, W)`),
    run(inp, add) {
      const { turned, foods: m, tables: n } = inp, X = orders(inp), W = board(inp), A = need(inp), used = {}, Y = [], tn = t => `table ${t + 1}`;
      const s = { see: "start", t: null, j: null, i: null, total: 0, Y: [], end: false }, sizes = `${n}×3 @ ${W.length}×${W[0].length}`;
      add(turned ? [21, 24] : [21], s, turned ? `On the left is what each table orders. The board is the wrong way round: it has a line for each food, not for each breakfast. You only look at the numbers, like a calculator.` : `On the left are the orders: table 1 wants ${sum(X[0]) ? `${list(X[0].map((v, i) => v ? `${v} ${KIND[i]}` : "").filter(Boolean))} breakfast${X[0].filter(Boolean).pop() === 1 ? "" : "s"}` : "nothing"}. The board above says what goes into each kind: a small one needs ${list(inp.menu[0].slice(0, m).map(of))}.`,
        `${c("X")} holds ${n === 1 ? "one example" : `a batch of ${n} examples`} with 3 features. The weights ${c("W")} have a row for each feature and a column for each of the ${m} outputs. ${turned ? `But the layer passes ${c("transpose(W)")}: rows and columns change places.` : `The layer returns ${c("X @ W")}.`}`);
      s.see = "check";
      if (!fits(inp)) {
        s.see = "stop";
        add([8, 9, 10], s, `An order has 3 numbers, but a column of this board has ${m}. So ${m < 3 ? "one number of the order" : "one number of the column"} finds no partner, and the total can't be worked out.`, `${sizes}: the inner sizes are 3 and ${m}. ${m < 3 ? `${c("x[2]")} has no weight` : `The weight in row 3 has no ${c("x[3]")}`}, so ${c("matmul")} raises an error.`,
          { q: { e: `An order has 3 numbers, a column of this board has ${m}. What do you do?`, c: `x has 3 numbers, a column of the transposed W has ${m}. What does matmul do?` }, opts: [{ e: "Leave out the extra number", c: "It ignores the extra number" }, { e: "Stop: something is wrong here", c: "It raises an error" }, { e: "Write a 0 for the missing one", c: "It fills up with a 0" }], a: 1, why: { e: "Every number of the order needs the amount for exactly that breakfast. If one has no partner, the two tables don't belong together like this.", c: "Each x[i] needs exactly one W[i][j]. Different inner sizes mean that the two don't belong together like this." } });
        s.end = true;
        add([11], s, `That's the lucky case: you notice at once that the board is the wrong way round. With 3 foods, every number would find a partner, and nothing would warn you. Now turn it back.`, `${c(`ValueError: shapes ${n}x3 and ${W.length}x3`)}. A shape error is the lucky case, because it tells you that ${c("W")} is the wrong way round. With 3 outputs, nothing would tell you.`);
        return `shapes ${n}x3 and ${W.length}x3`;
      }
      add([8, 9, 10, 12], s, turned ? `An order has 3 numbers, and every column of the board has 3, too. So each number finds a partner. But read the names: "small" now meets "eggs".` : `An order has 3 numbers, and every column of the board has 3, too: small, big and sweet. So each number finds its partner. The result gets a line for each table and a column for each food.`,
        turned ? `${sizes}: the inner sizes are equal, so the check passes. But they don't mean the same: in ${c("X")} it's features, in the transposed ${c("W")} it's outputs.` : `${sizes}: the inner sizes are equal, so every ${c("x[i]")} has its ${c("W[i][j]")}. The outer sizes stay, so ${c("Y")} will be ${n}×${m}.`,
        turned ? { q: { e: "The board is the wrong way round, and you only look at the numbers. When will you notice?", c: "This is W.T, not W. When will the program notice?" }, opts: [{ e: "At the first total", c: "At the first output" }, { e: "When a number finds no partner", c: "When an index is out of range" }, { e: "Not at all", c: "Not at all" }], a: 2, why: { e: "An order has 3 numbers, and so has every column. Each number finds a partner, just not the right one.", c: "The inner sizes are 3 and 3, so the check passes. A matrix has no names that could warn you." } }
          : { q: { e: "Every order will meet every column of the board. What will the result look like?", c: `X is ${n}×3 and W is 3×${m}. What will the result have?` }, opts: [{ e: "A line for each table, a column for each food", c: "A row per example, a column per output" }, { e: "A line for each table, a column for each breakfast", c: "A row per example, a column per feature" }, { e: "A line for each breakfast, a column for each food", c: "A row per feature, a column per output" }], a: 0, why: { e: "You want to know how much of each food each table needs. The breakfasts are only the link: you add up over them.", c: "Each row of X meets each column of W once. The sum runs over the features, so they disappear." } });
      s.see = "cell";
      for (let t = 0; t < n; t++) {
        const x = X[t]; Y.push([]); s.Y.push([]); s.t = t;
        if (turned && t) {   // the next tables make the same mistake: one step for each of them
          s.see = "line"; s.j = null; for (let j = 0; j < 3; j++) { const v = sum(x.map((a, i) => a * W[i][j])); Y[t].push(v); s.Y[t].push(v); }
          add([13, 14, 15, 16, 2, 3, 4, 5, 17], s, `${t === 1 ? "Table 2" : "Table 3"} meets the same columns: ${list(Y[t])}. ${same(Y[t], A[t]) ? "By pure chance, these are the right totals." : `It really needs ${list(A[t].map((v, f) => of(v, f)))}.`}`, `${c(`Y[${t}]`)} becomes [${Y[t].join(", ")}]. With ${c("W")} it would be [${A[t].join(", ")}]. Still no error.`);
          continue;
        }
        for (let j = 0; j < W[0].length; j++) {
          const w = W.map(r => r[j]), p = x.map((v, i) => v * w[i]), T = sum(p), calc = x.map((v, i) => `${v}*${w[i]}`).join(" + "); s.j = j; s.total = 0;
          if (!t && !j) {
            const got = x.map((v, i) => v ? `${v} ${KIND[i]}` : "").filter(Boolean), one = sum(w.filter((_, i) => x[i])), all = sum(x) * sum(w), opts = [...new Set([T, one, all])].sort((a, b) => a - b);
            for (let i = 0; i < 3; i++) {
              s.i = i; s.total += p[i]; const last = i === 2, v = x[i], u = w[i]; if (last) { Y[0].push(T); s.Y[0].push(T); }
              const who = ["Start with the small breakfasts", "Now the big ones", "Last, the sweet ones"][i], end = last ? ` So table 1 needs ${of(T, 0)}.` : i ? ` Together that's ${s.total}.` : "";
              const eE = !turned ? !v ? `${who}: none of them ordered, so it doesn't matter what's in one. 0 × ${u} = 0.${end}` : !u ? `${who}: ${v} of them, but there are no eggs in ${v === 1 ? "it" : "them"}. ${v} × 0 = 0.${end}` : `${who}: ${v} of them, ${v === 1 ? "" : "each "}with ${of(u, 0)}. That's ${v} × ${u} = ${p[i]}.${end}`
                : [`You want the eggs for table 1, so you take the first column. ${v} × ${u}: the small breakfasts, times the eggs in a small one. So far it makes sense.`, `${v} × ${u}: the big breakfasts, times the bread in a small one. That makes no sense, but two numbers can always be multiplied.`, `${v} × ${u}: the sweet breakfasts, times the cheese in a small one. The total is ${T}, and you take it for eggs. ${T === A[0][0] ? "By pure chance, that's right." : `Table 1 really needs ${of(A[0][0], 0)}.`}`][i];
              const eC = `${c(`x[${i}] * W[${i}][0]`)} is ${v} * ${u} = ${p[i]}${i ? `, so ${c("total")} is ${s.total}` : ""}. ${!turned ? ["The first feature of the first example meets its weight for output 0.", `Both have ${c(`i = ${i}`)}: that's why the inner sizes must be equal.`, `${c("dot")} returns it for ${c("Y[0][0]")}. A sum of products like this is a <b>dot product</b>.`][i] : [`Inside ${c("matmul")}, ${c("W")} is now the turned table. This one weight happens to be the right one.`, "This weight belongs to feature 0 and output 1, but the loop only knows positions.", `With the real ${c("W")}, ${c("Y[0][0]")} would be ${A[0][0]}.`][i]}`;
              const ask = i || turned || opts.length < 3 ? null : { q: { e: `Table 1 orders: ${got.join(", ")}. How many eggs does it need?`, c: `x is [${x.join(", ")}], and column 0 of W is [${w.join(", ")}]. What is Y[0][0]?` }, opts: opts.map(String), a: opts.indexOf(T), why: { e: `Each amount is multiplied by the eggs in that breakfast, and only then you add up. ${one} is enough for one of each kind on the order. ${all} would give every breakfast the eggs of all three kinds.`, c: `Multiply pair by pair, then add: ${calc} = ${T}. ${one} forgets the amounts in x, ${all} adds first and multiplies afterwards.` } };
              add(i ? last ? [3, 4, 5] : [3, 4] : [13, 14, 15, 16, 2, 3, 4], s, eE, eC, ask);
            }
            continue;
          }
          s.i = null; s.total = T; Y[t].push(T); s.Y[t].push(T);
          const lastJ = j === m - 1, L = (j ? [] : [13, 14]).concat([15, 16, 2, 3, 4, 5], lastJ ? [17] : []);
          if (turned) { add(L, s, `The ${["first", "second", "third"][j]} column holds all that goes into a ${KIND[j]} breakfast, not the ${FOOD[j][0]}. You get ${T} and take it for ${FOOD[j][0]}. ${T === A[t][j] ? "By pure chance, that's right." : `Table 1 really needs ${of(A[t][j], j)}.`}`, `Column ${j} of the turned table is row ${j} of ${c("W")}: the weights of feature ${j}, not of output ${j}. ${c(`Y[0][${j}]`)} becomes ${T}. With ${c("W")} it would be ${A[t][j]}.`); continue; }
          const row = !t && lastJ, one = single(x), lead = !j ? `Now the order of ${tn(t)} meets the same columns. It needs ${of(T, j)}.` : j === 1 && !t ? `The same order meets the next column: table 1 needs ${of(T, j)}.` : `${t ? "It" : "Table 1"} needs ${of(T, j)}.`;
          const rC = row ? one >= 0 ? ` That was the last column. X[0] has a single 1, so Y[0] is exactly row ${one} of W.` : " That was the last column: one row of X has become one row of Y." : why(x, w, j, used, true), rE = row ? one >= 0 ? ` Table 1 is done. It wants just one ${KIND[one]} breakfast, so its line of the result is exactly the line for ${KIND[one]} ones on the board.` : " That was the last column, so table 1 is done: one order gives one line of the result." : why(x, w, j, used, false);
          add(L, s, lead + rE, `${!j ? "The next example, the same columns" : "The same example, the next column"}: ${c(`Y[${t}][${j}]`)} = ${calc} = ${T}.${rC}`);
        }
      }
      s.see = "end"; s.end = true; s.t = s.j = s.i = null;
      const real = inp.menu.map(r => r.slice(0, m)), sym = same(W, real), good = same(Y, A), odd = Math.max(0, real.findIndex((r, i) => !same(r, W[i]))), hot = [0, 1, 2].map(i => +(i === odd)).join(", "), off = turned ? Y.flat().filter((v, i) => v !== A.flat()[i]).length : 0;
      add([18], s, !turned ? `Done: a line for each table and a column for each food. The breakfasts were only the link between the two, so they are gone from the result.`
        : good ? `This time turning the board did no harm: ${sym ? "it reads the same both ways" : "these orders hide the mistake"}. With other numbers the totals would be wrong, and still nothing would warn you.` : `${off === n * 3 ? "All totals are wrong" : off === 1 ? "One total is wrong" : `${off} of the ${n * 3} totals are wrong`}, and nothing stopped you: every number found a partner. Test with a simple order. One single ${KIND[odd]} breakfast must give exactly what goes into it, and here it wouldn't.`,
        !turned ? `${c("Y")} is ${n}×${m}, and the inner size 3 is gone. That took ${n} × 3 × ${m} = ${n * 3 * m} multiplications. A real layer usually adds a bias now and applies an activation.`
          : good ? `${sym ? `${c("W")} is symmetric: it equals its transpose` : "These examples hide the bug"}, so ${c("Y")} is right. With other numbers it would be wrong, and still without an error.` : `No error, and wrong numbers in ${c("Y")}. A test with ${c(`[${hot}]`)} would show it: the result must be row ${odd} of ${c("W")}, and here it wouldn't be.`,
        turned || n * m < 2 ? null : { q: { e: `${n * m} helpers want to share this work, one box of the result each. Can they all start at the same time?`, c: `Could ${n * m} processors work out the ${n * m} outputs at the same time?` }, opts: [{ e: "No, each box needs the one before it", c: "No, each output needs the one before it" }, { e: "Only the boxes of the same table", c: "Only those in the same row" }, { e: "Yes, no box needs another one", c: "Yes, no output needs another one" }], a: 2, why: { e: "A box needs one order and one column of the board, nothing else. You did them one by one only because you were alone.", c: "Each one needs a row of X and a column of W, nothing else. That's why GPUs are so good at this: very many small units work side by side." } });
      return Y;
    },
    act(s, key, add, inp) {   // press a result: how was it made?
      const [, t, j] = key.split("-").map(Number), x = orders(inp)[t], w = board(inp).map(r => r[j]), T = sum(x.map((v, i) => v * w[i])), A = need(inp); s.see = "cell"; s.t = t; s.j = j; s.i = null; s.total = T;
      const calc = z => x.map((v, i) => `${v} ${z} ${w[i]}`).join(" + ");
      add([16, 2, 3, 4, 5], s, `${calc("×")} = ${T}. ${inp.turned ? `You take it for ${FOOD[j][0]}, but ${T === A[t][j] ? `it's only by chance that table ${t + 1} needs just as much` : `table ${t + 1} really needs ${of(A[t][j], j)}`}.` : `So table ${t + 1} needs ${of(T, j)}: its order met the column for ${FOOD[j][0]}, pair by pair.`}`,
        `${c(`Y[${t}][${j}]`)} = ${calc("*")} = ${T}: row ${t} of ${c("X")} with column ${j} of ${inp.turned ? "the turned table" : c("W")}.${inp.turned ? ` With ${c("W")} it would be ${A[t][j]}.` : ""}`);
    },
    draw(s, { inp, code }) {
      const { turned, foods: m, tables: n } = inp, X = orders(inp), W = board(inp), rows = W.length, cols = W[0].length, A = need(inp), ok = fits(inp), cell = s.see === "cell", all = cell && s.i === null;
      const xX = i => 58 + i * 38, xW = j => (cols === 4 ? [210, 251, 295, 337] : [220, 268, 316])[j], yW = r => 72 + r * 38, yG = yW(rows - 1) + 40, yX = t => yG + 51 + t * 38, H = yX(n - 1) + 21, nodes = [], edges = [];
      const head = (k, x, y, i, food, left) => nodes.push(code ? { k, x, y: y + (left ? 0 : 8), v: `${left === undefined || left ? "i" : "j"}=${i}`, box: true, bw: 34, cls: "dim" } : { k, x, y, pic: food ? FOOD[i][3] : KPIC[i], pw: 28, v: food ? FOOD[i][0] : KIND[i], lab: left ? "left" : undefined });
      for (let j = 0; j < cols; j++) head("hc" + j, xW(j), 18, j, !turned, false);
      for (let r = 0; r < rows; r++) head("hr" + r, 174, yW(r), r, turned, true);
      for (let i = 0; i < 3; i++) head("hx" + i, xX(i), yG, i, false);
      nodes.push({ k: "turn", x: 50, y: 62, box: true, bw: 86, ic: "sync", v: code ? "W.T" : "turn board", cls: turned ? "seen" : "", tap: "turn", lbl: code ? "Transpose W" : "Turn the board: lines become columns" });
      if (!code) nodes.push({ k: "tables", x: 18, y: yG, pic: "table", pw: 28, v: "table" });
      const lone = s.see === "stop";   // the numbers that find no partner
      X.forEach((x, t) => {
        nodes.push(code ? { k: "t" + t, x: 19, y: yX(t), v: `X[${t}]`, box: true, bw: 37, cls: t === s.t ? "" : "dim" } : { k: "t" + t, x: 18, y: yX(t), v: t + 1, r: 14, cls: t === s.t ? "on" : "" });
        x.forEach((v, i) => nodes.push({ k: `x${t}-${i}`, x: xX(i), y: yX(t), v, box: true, bw: 34, tap: `x-${t}-${i}`, lbl: code ? `X[${t}][${i}] is ${v}. Press for ${(v + 1) % 5}` : `Table ${t + 1}: ${v} ${KIND[i]}. Press for ${(v + 1) % 5}`,
          cls: lone ? (i >= rows ? "bad" : "") : t !== s.t ? "" : s.see === "line" || all || cell && i === s.i ? "on" : cell && i < s.i ? "seen" : "" }));
      });
      W.forEach((w, r) => w.forEach((v, j) => nodes.push({ k: turned ? `w${j}-${r}` : `w${r}-${j}`, x: xW(j), y: yW(r), v, box: true, bw: 34, tap: `w-${r}-${j}`, lbl: code ? `Weight in row ${r}, column ${j} is ${v}. Press for ${(v + 1) % 5}` : `${turned ? KIND[j] : KIND[r]} breakfast, ${turned ? FOOD[r][0] : FOOD[j][0]}: ${v}. Press for ${(v + 1) % 5}`,
        cls: lone ? (r >= 3 ? "bad" : "") : s.see === "line" ? "seen" : j !== s.j ? "" : all || cell && r === s.i ? "on" : cell && r < s.i ? "seen" : "" })));
      if (ok && s.see !== "start") for (let t = 0; t < n; t++) for (let j = 0; j < cols; j++) {
        const v = (s.Y[t] || [])[j], now = cell && t === s.t && j === s.j, miss = s.end && turned && v !== A[t][j];
        nodes.push({ k: `y${t}-${j}`, x: xW(j), y: yX(t), v: v === undefined ? "?" : v, box: true, bw: 36, cls: v === undefined ? now ? "wait" : "dim" : miss ? "bad" : now || s.see === "line" && t === s.t ? "on" : "seen", tap: s.end && v !== undefined ? `y-${t}-${j}` : undefined, lbl: `${code ? `Y[${t}][${j}]` : `Result for table ${t + 1}, column ${j + 1}`} is ${v}${miss ? `, but it should be ${A[t][j]}` : ""}. Press to see how it's made` });
        if (now) edges.push({ k: "across", a: `x${t}-2`, b: `y${t}-${j}`, dir: true, cls: "on" }, { k: "down", a: turned ? `w${j}-${rows - 1}` : `w${rows - 1}-${j}`, b: `y${t}-${j}`, dir: true, cls: "on" });
      }
      const x = cell ? X[s.t] : null, done = cell && (s.i === null || s.i === 2), wrong = turned && ok && !same(s.Y, A);
      // the four sizes in one row: the two in the middle must match, and are gone in the end
      const sizes = () => {
        const N = code ? ["batch", "features", "features", "outputs"] : [n === 1 ? "table" : "tables", "breakfasts", "breakfasts", "foods"]; if (turned) N.push(N.splice(2, 1)[0]);
        const [cap, out, mid] = s.see === "start" ? [code ? `X (${n}, 3) @ ${turned ? "W.T" : "W"} (${rows}, ${cols})` : "The sizes: first the orders, then the board", "", ""]
          : lone ? [code ? `Inner sizes: 3 and ${rows}` : `In the middle: 3 and ${rows} don't match`, "", "bad"]
            : s.end ? wrong ? [code ? "Equal inner sizes, but not the same thing" : "The same number, but not the same thing", "", "bad"] : [code ? `Y (${n}, ${cols}): the inner sizes are gone` : "What is in the middle is gone in the result", "ok", "dim"]
              : [code ? "The inner sizes must be equal" : "The two in the middle must match", "seen", "on"];
        return { t: "cells", k: "size", cap, items: [[n, out], [3, mid], [rows, mid], [cols, out]].map(([v, cls], i) => ({ k: "s" + i, v, sub: N[i], cls })) };
      };
      return [
        { t: "graph", k: "falk", h: H, mw: 500, can: code ? "Press any number, or transpose W" : "Press any number, or turn the board", cap: code ? `X left, ${turned ? "W.T" : "W"} above, Y where they meet` : "Orders left, board above, result where they meet", alt: code ? "The matrices X, W and Y" : "The orders, the board and the result", nodes, edges },
        cell ? { t: "cells", k: "sum", cap: code ? `Y[${s.t}][${s.j}]: row ${s.t} of X with column ${s.j}` : turned ? `Table ${s.t + 1}, ${["first", "second", "third"][s.j]} column` : `Table ${s.t + 1}: how ${s.j ? "much" : "many"} ${FOOD[s.j][0]}?`, items: x.map((v, i) => ({ k: i, v: `${v} ${code ? "*" : "×"} ${W[i][s.j]}`, sub: code ? `i = ${i}` : turned ? `${KIND[i]}\n× ${FOOD[i][0]}` : KIND[i], cls: s.i === null || i < s.i ? "seen" : i === s.i ? "on" : "dim" })).concat({ k: "is", v: `= ${s.total}`, sub: code ? "total" : done ? turned ? "of what?" : FOOD[s.j][0] : "so far", cls: done && !turned ? "ok" : "" }) }
          : s.see === "line" ? { t: "cells", k: "both", cap: code ? `Y[${s.t}]: with W.T, and what W would give` : `Table ${s.t + 1}: what you get, and what it needs`, items: A[s.t].map((v, j) => ({ k: j, v: s.Y[s.t][j] === v ? v : `${s.Y[s.t][j]}, not ${v}`, sub: code ? `j = ${j}` : FOOD[j][0] })) } : sizes(),
        turned && ok && s.end ? { t: "table", k: "truth", more: true, cap: code ? "What Y should be" : "What the tables really need", cols: [""].concat(FOOD.slice(0, m).map((f, j) => code ? "j=" + j : f[0])), rows: A.map((r, t) => ({ k: t, cells: [code ? `Y[${t}]` : `table ${t + 1}`].concat(r) })) }
          : { t: "vars", k: "work", more: true, items: [[code ? "multiplications" : "Pairs to multiply", ok ? `${n} × 3 × ${cols} = ${n * 3 * cols}` : "none"]] },
      ];
    },
    tap(k, s, inp) {
      const [q, a, b] = k.split("-"), up = v => (v + 1) % 5; if (q === "y") return { act: k };
      if (q === "turn") inp.turned = !inp.turned; else if (q === "x") inp.orders = put(inp.orders, +a, +b, up(inp.orders[a][b])); else { const [r, f] = inp.turned ? [+b, +a] : [+a, +b]; inp.menu = put(inp.menu, r, f, up(inp.menu[r][f])); }
      return { inp };
    },
    goals: [
      { n: { e: "Turn the board the wrong way round, and still get every total right", c: "Use W.T instead of W, and still get every number in Y right" }, ok: x => x.end && x.inp.turned && fits(x.inp) && same(x.result, need(x.inp)) && orders(x.inp).every(sum), by: { inp: start({ turned: true, menu: [[1, 3, 1, 1], [3, 4, 3, 1], [1, 3, 0, 2]] }) } },
      { n: { e: "Two tables order different things, and still need exactly the same of every food", c: "Two different rows of X give exactly the same row of Y (with W, not W.T)" }, ok: x => x.end && !x.inp.turned && x.result.some((r, a) => x.result.some((z, b) => a < b && same(r, z) && !same(x.inp.orders[a], x.inp.orders[b]))), by: { inp: start({ orders: [[2, 1, 0], [0, 2, 0], [1, 1, 1]], menu: [[1, 2, 1, 1], [2, 4, 2, 1], [0, 3, 0, 2]] }) } },
      { n: { e: "Don't touch the board. Make table 1 need exactly 7 eggs and 10 slices of bread", c: "Leave W as it is. Find the row X[0] that gives 7 for output 0 and 10 for output 1" }, ok: x => x.end && !x.inp.turned && same(x.inp.menu, MENU) && x.result[0][0] === 7 && x.result[0][1] === 10, by: { inp: start({ orders: [[1, 2, 0], ORDERS[1], ORDERS[2]] }) } },
    ],
    think: ["Say aloud what each side means: <b>(tables × breakfasts) with (breakfasts × foods) gives (tables × foods)</b>. The two in the middle must be the same thing, not only the same number. If they aren't, try turning one of the tables.", "Test with the simplest order: one single breakfast must give back exactly its own line of the board. If it doesn't, something is turned round.", "The same sum also says how alike two lists are: big numbers in the same places give a big total. Divided by the lengths of both vectors, it's the cosine similarity.", "No box of the result needs another one, so many can be worked out at the same time. That's what graphics chips are good at."],
    life: ["A shopping list and the prices in several shops: amount times price, added up, tells you what each shop would cost.", "In a competition, each team has points for every round, and each prize counts the rounds differently. Points times weight, added up, gives each team's total for each prize.", "A film app keeps your taste as a list of numbers and every film as another one. Your list times all the films gives a score for each of them."],
    map: [["The order of one table", "One example: a row of <code>X</code>"], ["What goes into each breakfast", "The weights <code>W</code>: a row per input, a column per output"], ["Eggs for one table: pair by pair, then added up", "A dot product of one row and one column"], ["What the kitchen needs", "<code>Y = X @ W</code>: a row per example, a column per output"], ["The breakfasts: in both tables, but not in the result", "The inner size: must be equal, and disappears"], ["The board with lines and columns swapped", "The transpose, <code>W.T</code>"], ["Two extra slices of bread for every table, whatever it orders", "The bias in <code>X @ W + b</code>"]],
    limit: "The kitchen's board has names on it, so you could see the mistake. A matrix has only numbers: you have to know yourself what each side means. Nobody turns a real board without noticing: \"turned\" stands for lines and columns that have changed places. Weights usually have decimals, and many are below zero: no breakfast needs minus two eggs. And a real layer usually adds a bias and then bends the result (an activation).",
    py: (inp, acts = []) => `try:\n    for _ in range(${1 + acts.length}):  # once more for each result that was pressed\n        RESULT = layer(${JSON.stringify(orders(inp))}, ${JSON.stringify(inp.menu.map(r => r.slice(0, inp.foods)))})\nexcept ValueError as error:\n    RESULT = str(error)`,
  });
})();
// ==== ml.probability ====
// Bayes' rule by counting boxes: a good sign for something rare is mostly a false alarm, the same sign twice tells nothing new, and a different sign starts from what the last one left.
(() => {
  const c = t => `<code>${t}</code>`, ALL = 10000, num = x => Number(x.toPrecision(x < 1 && x > .9995 ? 1 + Math.ceil(-Math.log10(1 - x)) : 4)), big = x => Math.round(x).toLocaleString("en-GB");
  // three signs: what your box does, what many boxes do, the name of the group
  const S = [
    { yes: "rattle", no: "silent", y: "rattles", n: "is silent", ys: "rattle", ns: "are silent", test: "A" },
    { yes: "heavy", no: "light", y: "is heavy", n: "is light", ys: "are heavy", ns: "are light", test: "B" },
    { yes: "stick", no: "don't", y: "sticks to the magnet", n: "doesn't stick to the magnet", ys: "stick", ns: "don't stick", test: "C" },
  ];
  const WORD = { 1000: "all", 990: "99 of 100", 950: "19 of 20", 900: "9 of 10", 700: "7 of 10", 500: "half", 300: "3 of 10", 100: "1 of 10", 50: "1 of 20", 10: "1 of 100", 0: "none" }, word = v => WORD[Math.round(v * 1000)], of = v => word(v) + (word(v) === "half" ? " of the" : "");
  const cap = t => t[0].toUpperCase() + t.slice(1);
  const cnt = x => x <= 0 ? "0" : x < .95 ? "under 1" : big(x), whole = x => x < .95 ? 0 : Math.round(x), total = (g, o) => (g > 0 && g < .95 || o > 0 && o < .95 ? "about " : "") + big(whole(g) + whole(o));
  const about = o => /^(100%|under|over)/.test(o) ? o : "About " + o, pct = p => p <= 0 ? "0%" : p >= 1 ? "100%" : p < .001 - 1e-9 ? "under 0.1%" : p > .999 + 1e-9 ? "over 99.9%" : p < .0095 || p >= .995 ? Number((p * 100 + 1e-9).toFixed(1)) + "%" : Math.round(p * 100 + 1e-9) + "%";
  const start = more => Object.assign({ gold: .01, sens: .9, fpr: .1, shake: true, weigh: true }, more), RARE = [.5, .1, .01, .001], near = (a, b) => Math.abs(a - b) < 1e-9;
  const update = (prior, yes, inp) => { const a = yes ? inp.sens : 1 - inp.sens, b = yes ? inp.fpr : 1 - inp.fpr, sick = a * prior, healthy = b * (1 - prior); return { a, b, sick, healthy, belief: sick / (sick + healthy) }; };
  // the boxes that are like yours, and the others
  const parts = (s, inp) => { const u = update(s.prior, s.res, inp), gm = s.g * u.a, om = s.o * u.b, rest = (x, m) => x - m < .95 ? x - m : Math.max(1, whole(x) - whole(m)); return { ...u, gm, om, gx: u.a > .9995 ? 0 : rest(s.g, gm), ox: rest(s.o, om) }; };

  // a new sign: what the last one left is the new start
  function open(s, r, res, inp) {
    if (r) { const p = parts(s, inp); s.had = s.o; s.pre = s.res; s.g = p.gm; s.o = p.om; s.prior = p.belief; }
    s.r = r; s.res = res; s.see = "top"; s.chance = s.chance.slice(0, r + 1);
  }
  const like = s => S[s.r][s.res ? "y" : "n"], many = s => S[s.r][s.res ? "ys" : "ns"], always = w => w.startsWith("is ") ? "is always " + w.slice(3) : "always " + w, its = s => like(s).startsWith("is ") ? "it's " + like(s).slice(3) : "it " + like(s);
  const equally = s => `Golden and ordinary boxes ${s.r === 2 && !s.res ? "fail to stick" : many(s)} equally often, so this sign tells you nothing.`, out = s => `A golden box ${always(S[s.r].y)}, and yours ${like(s)}. So it can't be golden: the chance is 0%.`;

  // "81 of these 180 boxes are golden", also when hardly any are left
  function share(s, p) {
    const t = big(whole(p.gm) + whole(p.om)), only = p.belief < .4 && s.res && !s.r ? "Only " : "";
    return (p.om < .95 ? "Of the boxes that are left, almost all are golden" : p.gm < .95 ? `Not even 1 of these ${t} boxes is golden` : `${only}${cnt(p.gm)} of these ${t} boxes ${cnt(p.gm) === "1" ? "is" : "are"} golden`) + (s.r ? ": " : ": a chance of ") + pct(p.belief);
  }
  // how many of the boxes that were there are like yours: "81 of the 90 golden ones, but only 99 of the 990 ordinary ones"
  function left(s, p) {
    const keep = (x, all, kind) => x <= 0 ? `no ${kind} ones` : x < .95 ? `hardly any ${kind} ones` : cnt(all) === "1" ? `the 1 ${kind} one` : x > all - 1e-6 ? `all ${cnt(all)} ${kind} ones` : cnt(x) === cnt(all) ? `nearly all ${cnt(all)} ${kind} ones` : `${cnt(x)} of the ${cnt(all)} ${kind} ones`;
    return `That leaves ${keep(p.gm, s.g, "golden")}, ${near(p.a, p.b) || p.b > p.a || p.gm < .95 ? "and" : p.om < .95 || cnt(s.o) === "1" ? "but" : "but only"} ${keep(p.om, s.o, "ordinary")}.`;
  }

  // the first sign: what it means for this chance
  function first(s, p) {
    const now = share(s, p), few = `so few ordinary boxes ${many(s)}`, was = `${now}. It was ${pct(s.prior)} before.`;
    if (p.belief <= 0) return out(s);
    if (near(p.a, p.b)) return `${now}, as before. ${equally(s)}`;
    if (!s.res) return `${was} Yours ${like(s)}, and that's more common for ordinary boxes.`;
    if (p.a / p.b < 2.01) return `${was} This sign can't say much, because ordinary boxes often ${many(s)}, too.`;
    if (p.belief < .4) return `${now}. So yours is probably an ordinary one, although it ${like(s)}: there are just so many of those.`;
    if (p.belief < .6) return `${now}. That's about even. This one sign took you there from ${pct(s.prior)}, because ${few}.`;
    if (p.belief < .8) return `${was} So yours is more likely golden than not, but this sign alone doesn't settle it.`;
    return `${was} ${s.prior >= .3 ? "Golden boxes weren't rare to begin with, so one good sign goes a long way." : `One sign can say that much because ${few}.`}`;
  }
  // a later sign: what it has changed, and why
  function later(s, p) {
    const now = share(s, p), a = pct(s.prior), was = a === pct(p.belief) ? `${now}. That's even ${s.res ? "more" : "less"} than before.` : `${now}. It was ${a} before.`;
    if (p.belief <= 0) return out(s);
    if (near(p.a, p.b)) return `${now}, as before. ${equally(s)}`;
    return s.res && s.pre && whole(s.o) < whole(s.had) ? `${now}. This sign is no better than the last one, but fewer ordinary boxes were left to mislead you: ${cnt(s.o)}, not ${cnt(s.had)}.` : `${was} Yours ${like(s)}, and that's more common for ${s.res ? "golden" : "ordinary"} boxes.`;
  }

  PLAY({
    id: "ml.probability",
    name: { e: "The box rattles! Is the golden figure inside?", c: "Bayes' rule, one test after another" },
    story: { e: "A toy shop sells surprise boxes, and some hold a golden figure. You may shake a box and weigh it. What does that tell you?", c: "A patient is tested for a disease. How likely is it that they are really sick, and what does a second test change?" },
    task: { e: "Press Next and guess the chance that your box is golden. Then try the magnet, or make golden boxes rarer.", c: "Press Next and guess how likely the patient is to be sick. Then add test C, or make the disease rarer." },
    press: { e: "Press a grey group: what if your box is like those? Press the golden boxes to make them rarer.", c: "Press a grey group: what if the test says that? Press the sick people to make the disease rarer." },
    watch: { e: "How many golden and how many ordinary boxes are left after each sign.", c: "How many sick and how many healthy people are left after each result." },
    got: { e: "If golden boxes are rare, even a good sign is often a false alarm, because there are so many ordinary boxes. A new, different sign starts from what the last one left. The same sign again tells you nothing.", c: "<code>P(sick | positive)</code> isn't <code>P(positive | sick)</code>: with a small prior, most positives can be false. For the next independent test, the posterior is the new prior. A repeated test adds nothing here." },
    quiz: { q: { e: "In another shop, 1 box in 1,000 is golden. 9 of 10 golden boxes rattle, and 1 of 10 ordinary ones. Yours rattles. What's the chance that it's golden?", c: "A scanner flags 99% of dangerous bags and 1% of harmless ones. 1 bag in 10,000 is dangerous. It beeps. What's the chance of danger?" },
      opts: [{ e: "About 1%", c: "About 1%" }, { e: "About 50%", c: "About 50%" }, { e: "About 90%", c: "About 99%" }], a: 0,
      why: { e: "Count 10,000 boxes. 10 are golden, and 9 of them rattle. Of the other 9,990 boxes, 999 rattle, too. And 9 of 1,008 is about 1%.", c: "Count 1,000,000 bags. 100 are dangerous, and 99 of them are flagged. Of the other 999,900 bags, 9,999 are flagged, too. And 99 of 10,098 is about 1%." } },
    start: start(),
    inputs: [
      { k: "gold", n: { e: "Golden boxes", c: "prior" }, t: "pick", num: true, opts: RARE.map(v => [v, { e: `1 in ${big(1 / v)}`, c: String(v) }]) },
      { k: "sens", n: { e: "Golden ones that have the sign", c: "sens" }, t: "pick", num: true, opts: [1, .99, .9, .7, .5].map(v => [v, { e: word(v), c: String(v) }]) },
      { k: "fpr", n: { e: "Ordinary ones that have it, too", c: "fpr" }, t: "pick", num: true, opts: [.5, .3, .1, .05, .01].map(v => [v, { e: word(v), c: String(v) }]) },
      { k: "shake", n: { e: "You shake your box", c: "Test A" }, t: "pick", opts: [[true, { e: "it rattles", c: "positive" }], [false, { e: "it's silent", c: "negative" }]] },
      { k: "weigh", n: { e: "You weigh it", c: "Test B" }, t: "pick", opts: [[true, { e: "it's heavy", c: "positive" }], [false, { e: "it's light", c: "negative" }]] },
    ],
    tries: [
      { n: { e: "A sign that every golden box has", c: "sens = 1: never misses" }, inp: start({ sens: 1 }) },
      { n: { e: "Hardly any false alarms", c: "fpr = 0.01" }, inp: start({ fpr: .01 }) },
      { n: { e: "Every second box is golden", c: "prior = 0.5" }, inp: start({ gold: .5 }) },
    ],
    random(r) { const at = L => L[Math.floor(r() * L.length)]; return { gold: at([.5, .1, .1, .01, .01, .001]), sens: at([1, .99, .9, .9, .7, .5]), fpr: at([.5, .3, .1, .1, .05, .01]), shake: r() < .75, weigh: r() < .7 }; },
    hint: { e: "First let all golden boxes have the sign. Then set that back, and let only 1 of 100 ordinary ones have it. Which of the two changes the chance more?", c: "First raise sens to 1. Then set it back, and lower fpr to 0.01. Which of the two changes the belief more?" },
    code: R`def update(prior, positive, sens, fpr):
    if positive:
        if_sick, if_healthy = sens, fpr
    else:
        if_sick, if_healthy = 1 - sens, 1 - fpr
    sick = if_sick * prior
    healthy = if_healthy * (1 - prior)
    evidence = sick + healthy
    return sick / evidence  # Bayes

def diagnose(prior, results, sens, fpr):
    beliefs, seen = [prior], set()
    for test, positive in results:
        if test not in seen:  # new
            seen.add(test)
            prior = update(prior, positive, sens, fpr)
        beliefs.append(prior)
    return beliefs`,
    run(inp, add) {
      const g = ALL * inp.gold, G = big(g), s = { r: 0, g, o: ALL - g, had: ALL - g, pre: null, prior: inp.gold, res: inp.shake, see: "top", chance: [inp.gold], beliefs: [inp.gold], end: false }, way = res => [res ? 3 : 5, 6];
      add([12], s, `This shop has ${big(ALL)} boxes, and ${G} of them hold an iron figure, painted gold. That's 1 in ${big(1 / inp.gold)}. So before you touch your box, the chance that it's golden is ${pct(inp.gold)}.`,
        `Of ${big(ALL)} people, ${G} have the disease: ${c("prior")} = ${inp.gold}. Before any test, that's all you know about a patient.`);
      // the first sign, slowly
      let p = parts(s, inp); const w = like(s), mw = many(s), pos = s.res ? "positive" : "negative", ps = s.res ? "sens" : "1 - sens", pf = s.res ? "fpr" : "1 - fpr", opts = [...new Set([inp.gold, p.belief, inp.sens].sort((a, b) => a - b).map(pct))], fair = opts.length === 3 && p.belief > 3 * inp.gold && Math.abs(p.belief - inp.sens) >= .05;
      s.see = "gold";
      add([13, 14, 15, 16, 2, ...way(s.res)], s, `Your box ${w}. ${p.a > .9995 ? `All golden boxes ${mw}, so that's all ${G}` : p.a < .0005 ? `No golden box ${w}, so that's none of the ${G}` : `${cap(of(p.a))} golden boxes ${word(p.a).startsWith("1 ") ? w : mw}: that's ${p.gm < .95 ? "not even 1 of the" : cnt(p.gm) === G ? "nearly all" : cnt(p.gm) + " of the"} ${G}`}.`,
        `Test A is ${pos}. ${c(ps)} = ${num(p.a)} is P(${pos} | sick), so ${p.gm > 0 && p.gm < 1.5 ? `${p.gm < .95 ? "not even 1" : 1} of the ${G} sick people tests` : `${cnt(p.gm)} of the ${G} sick people test`} ${pos}. ${c("sick")} = ${num(p.a)} * ${inp.gold} = ${num(p.sick)}.`,
        s.res && fair ? { q: { e: `${cap(of(inp.sens))} golden boxes rattle, and ${of(inp.fpr)} ordinary ones. Yours rattles. What's the chance that it's golden?`, c: `P(positive | sick) is ${inp.sens}, and P(positive | healthy) is ${inp.fpr}. Test A is positive. What's P(sick | positive)?` }, opts: opts.map(about), a: opts.indexOf(pct(p.belief)), why: { e: `Ordinary boxes rattle, too, and there are many of them. That ${of(inp.sens)} golden boxes rattle doesn't mean that ${of(inp.sens)} rattling boxes are golden. Count them.`, c: `P(positive | sick) says how often sick people test positive. You want to know how many of the positives are sick, and that depends on the healthy ones, too.` } } : null);
      s.see = "both";
      add([7], s, s.res ? `Ordinary boxes can rattle, too: something else may be loose in them. ${cap((p.b < p.a ? "only " : "") + word(p.b))} ${word(p.b).startsWith("1 ") ? "does" : "do"}, ${p.b < p.a && s.o > s.g ? "but" : "and"} there are ${big(s.o)} of them. That makes ${cnt(p.om)} boxes.` : `Of the ${big(s.o)} ordinary boxes, ${word(p.b)} ${mw}. That makes ${cnt(p.om)}.`,
        `${c(pf)} = ${num(p.b)} is P(${pos} | healthy), and there are ${big(s.o)} healthy people: ${cnt(p.om)} of them test ${pos}. ${c("healthy")} = ${num(p.b)} * ${num(1 - inp.gold)} = ${num(p.healthy)}.`);
      s.see = "keep";
      add([8], s, `Yours ${w}, so it's one of these: ${p.gm <= 0 ? "no golden ones" : p.gm < .95 ? "hardly any golden" : cnt(p.gm) + " golden"} and ${cnt(p.om)} ordinary ${cnt(p.om) === "1" ? "one" : "ones"}, ${big(whole(p.gm) + whole(p.om))} boxes in all. All the others are out.`, `Only the ${pos} ones count: ${c("evidence")} = ${num(p.sick)} + ${num(p.healthy)} = ${num(p.sick + p.healthy)}. That's P(${pos}): how often anybody at all tests ${pos}.`);
      s.see = "share"; s.chance.push(p.belief); s.beliefs.push(p.belief);
      add([9, 16, 17], s, first(s, p), `${num(p.sick)} / ${num(p.sick + p.healthy)} = <b>${num(p.belief)}</b>. That's P(sick | ${pos}). ${p.a < .0005 ? "This test never misses a sick person, so a negative result rules the disease out." : near(p.belief, p.a) ? `It's as big as P(${pos} | sick) here, but only because ${c("prior")} and ${c("evidence")} are equal.` : `It isn't P(${pos} | sick), which is ${num(p.a)}.`}`);
      s.beliefs.push(p.belief);
      add([13, 14, 17], s, `You shake it once more, and ${its(s)} again, of course. The same thing is still inside, so you learn nothing new. The chance stays at ${pct(p.belief)}.`, `Test A once more, but ${c('"A"')} is in ${c("seen")} already. The same test would make the same mistake again, so this result isn't independent evidence: no update.`,
        { q: { e: `You shake the same box again, and ${its(s)} again. What happens to the chance?`, c: "The same blood goes through test A again. This test always says the same about the same blood. What happens to the belief?" }, opts: ["It stays the same", s.res ? "It goes up again" : "It goes down again", { e: `It goes back to ${pct(inp.gold)}`, c: `It goes back to ${inp.gold}` }], a: 0, why: { e: "What's inside hasn't changed, so this box does the same every time you shake it. And what you know beforehand can't tell you anything new.", c: "What fooled the test once fools it again, so you knew this result beforehand. Only a result that doesn't depend on the first one is new evidence." } });
      // the second sign starts from what is left
      open(s, 1, inp.weigh, inp); p = parts(s, inp); const L = [13, 14, 15, 16];
      if (s.prior <= 0) { s.see = "share"; s.chance.push(0); s.beliefs.push(0); s.end = true; add([...L, 2, ...way(s.res), 7, 8, 9, 16, 17, 18], s, `You weigh it, and ${its(s)}. That can't change anything: no golden box is left that yours could be. The chance stays at 0%.`, `The ${c("prior")} is 0 now, and 0 times anything is 0. No test can change that any more, so never set a prior to 0 lightly.`); return s.beliefs.slice(); }
      add(L, s, `So you need a different sign: you weigh the box. You start from what you know now: ${big(whole(s.g) + whole(s.o))} boxes are left, and ${s.g < .95 ? "hardly any" : cnt(s.g)} of them ${s.g >= .95 && cnt(s.g) === "1" ? "is" : "are"} golden.`, `Test B works in another way, so its mistakes have nothing to do with those of test A. What you believe now is the next ${c("prior")}: ${num(s.prior)}.`);
      s.see = "both"; const two = 2 * s.prior, seen = parseFloat(pct(s.prior)) / 50, ask = [[s.prior, s.prior], [seen || two, two], [p.belief, p.belief], [inp.sens, inp.sens]].sort((a, b) => a[1] - b[1]).map(q => q.map(pct)), clear = [0, 1].every(v => new Set(ask.map(q => q[v])).size === 4) && p.belief > 1.3 * two && [s.prior, two, p.belief].every(x => Math.abs(x - inp.sens) >= .05);   // twice as much: 8% + 8% for somebody who sees 8%, 2 * 0.0833 for somebody who sees that
      add([2, ...way(s.res), 7], s, `Yours ${like(s)}. ${left(s, p)}`, `Test B is ${s.res ? "positive" : "negative"}. ${c("sick")} = ${num(p.a)} * ${num(s.prior)} = ${num(p.sick)}, and ${c("healthy")} = ${num(p.b)} * ${num(1 - s.prior)} = ${num(p.healthy)}.`,
        inp.shake && s.res && clear ? { q: { e: `So far, the chance is ${pct(s.prior)}. Your box is heavy, too, and that's as good a sign as the rattling. What's the chance now?`, c: `So far, the belief is ${num(s.prior)}. Test B is positive, too, and it's as good as test A. What's the belief now?` }, opts: ask.map(q => ({ e: about(q[0]), c: about(q[1]) })), a: ask.findIndex(q => q[1] === pct(p.belief)), why: { e: `Don't add the chances, count what is left: this sign keeps ${of(inp.sens)} golden boxes, but only ${of(inp.fpr)} ordinary ones.`, c: `Evidence multiplies the odds, sick to healthy, by sens / fpr = ${num(inp.sens / inp.fpr)}. It doesn't add to the probability.` } } : null);
      s.see = "share"; s.chance.push(p.belief); s.beliefs.push(p.belief); s.end = true;
      add([8, 9, 16, 17, 18], s, `${later(s, p)} ${p.belief <= 0 ? "Can a magnet change that?" : "The golden figures are iron: try a magnet."}`, `${num(p.sick)} / ${num(p.sick + p.healthy)} = <b>${num(p.belief)}</b>. The list grows: ${s.beliefs.map(num).join(", ")}. Each posterior is the next prior.`);
      return s.beliefs.slice();
    },
    acts(s, { code }) {
      const off = s.r > 1; return [{ k: "yes", ic: "plus", n: code ? "Test C: positive" : "It sticks", off }, { k: "no", ic: "minus", n: code ? "Test C: negative" : "It doesn't stick", off }];
    },
    act(s, key, add, inp) {
      if (s.r > 1) return; open(s, 2, key === "yes", inp); const p = parts(s, inp), all = [13, 14, 15, 16, 2, s.res ? 3 : 5, 6, 7, 8, 9, 16, 17, 18]; s.see = "both"; s.end = false;
      if (s.prior <= 0) { s.see = "share"; s.chance.push(0); s.beliefs.push(0); s.end = true; return add(all, s, "No golden box is left that yours could be, so the magnet can't change anything. The chance stays at 0%.", `The ${c("prior")} is 0, so the posterior is 0, whatever test C says.`); }
      add(all.slice(0, 8), s, `Your box ${like(s)}. ${left(s, p)}`, `Test C is ${s.res ? "positive" : "negative"}, and it starts from ${c("prior")} = ${num(s.prior)}. ${c("sick")} = ${num(p.sick)}, ${c("healthy")} = ${num(p.healthy)}.`);
      s.see = "share"; s.chance.push(p.belief); s.beliefs.push(p.belief); s.end = true;
      add(all.slice(8), s, inp.shake && inp.weigh && s.res && p.belief > .5 && !near(p.a, p.b) ? `${share(s, p)}. Three different signs agree, and together they say much more than the first one alone. After that one, it was ${pct(s.chance[1])}.` : later(s, p), `${num(p.sick)} / ${num(p.sick + p.healthy)} = <b>${num(p.belief)}</b>. ${c("beliefs")} is now ${s.beliefs.map(num).join(", ")}.`);
    },
    draw(s, { inp, code }) {
      const p = parts(s, inp), T = S[s.r], me = s.res ? T.yes : T.no, not = s.res ? T.no : T.yes, see = s.see, G = see !== "top", O = G && see !== "gold", K = see === "keep" || see === "share", end = see === "share", unit = code ? "people" : "boxes", nodes = [], edges = [], can = s.r < 2;
      const lbl = code ? `What if test ${T.test} is ${s.res ? "negative" : "positive"}?` : `What if your box ${s.res ? T.n : T.y}?`, sub = (mine, gold) => code ? mine === s.res ? gold ? "true pos." : "false pos." : gold ? "false neg." : "true neg." : mine ? me : not;
      nodes.push({ k: "t" + s.r, x: 180, y: 20, v: `${total(s.g, s.o)} ${unit}`, box: true, bw: 140, cls: see === "top" ? "on" : "" },
        { k: "g" + s.r, x: 96, y: 84, pic: code ? "thermometer" : "trophy", pw: 44, v: cnt(s.g), sub: code ? "sick" : "golden", lab: "left", cls: "seen", tap: "rarer", lbl: inp.gold === .001 ? code ? "Make the disease common again" : "Make golden boxes common again" : code ? "Make the disease rarer" : "Make golden boxes rarer" },
        { k: "o" + s.r, x: 264, y: 84, pic: code ? "person" : "box", pw: 44, v: cnt(s.o), sub: code ? "healthy" : "ordinary", lab: "right" });
      const four = [["gx" + s.r, 44, p.gx, false, true, G], ["g" + (s.r + 1), 136, p.gm, true, true, G], ["o" + (s.r + 1), 224, p.om, true, false, O], ["ox" + s.r, 316, p.ox, false, false, O]];
      for (const [k, x, v, mine, gold, known] of four) nodes.push({ k, x, y: 162, v: known ? cnt(v) : "?", sub: sub(mine, gold), box: true, bw: 76, cls: !known ? "dim" : !mine ? K || !G ? "dim" : "" : see === "keep" || see === "gold" && gold || see === "both" && (s.r || !gold) ? "on" : gold ? "seen" : "", tap: !mine && can ? "flip" + s.r : undefined, lbl });
      edges.push({ a: "t" + s.r, b: "g" + s.r, v: code ? num(s.prior) : pct(s.prior) }, { a: "t" + s.r, b: "o" + s.r }, { a: "g" + s.r, b: four[0][0], cls: K ? "dim" : "" }, { a: "o" + s.r, b: four[3][0], cls: K ? "dim" : "" },
        { a: "g" + s.r, b: four[1][0], v: G ? code ? num(p.a) : word(p.a) : undefined, cls: G ? "on" : "" }, { a: "o" + s.r, b: four[2][0], v: O ? code ? num(p.b) : word(p.b) : undefined, cls: O ? "on" : "" });
      if (K) { nodes.push({ k: "p1", x: 148, y: 198, hide: true }, { k: "p2", x: 212, y: 198, hide: true }, { k: "t" + (s.r + 1), x: 180, y: 234, v: end ? `${p.om < .95 ? "almost all" : p.gm <= 0 ? "none" : p.gm < .95 ? "not even 1" : `${cnt(p.gm)} of ${total(p.gm, p.om)}`} ${code ? "sick" : "golden"}` : `${total(p.gm, p.om)} ${unit}`, box: true, bw: 200, cls: "on" }); edges.push({ a: "p1", b: "t" + (s.r + 1), dir: true, cls: "on" }, { a: "p2", b: "t" + (s.r + 1), dir: true, cls: "on" }); }
      const rows = code ? ["prior", "after A", "after B", "after C"] : ["at first", inp.shake ? "rattles" : "silent", inp.weigh ? "heavy" : "light", s.r < 2 ? "magnet" : s.res ? "sticks" : "doesn't stick"], now = s.chance.length - 1;
      return [
        { t: "graph", k: "tree", h: 253, mw: 480, cap: code ? "Counted in people instead of probabilities" : "In the middle: the boxes that are like yours", alt: code ? "Sick and healthy people, split by the test" : "Golden and ordinary boxes, split by the sign", nodes, edges },
        { t: "bars", k: "sure", max: 1, cap: code ? "belief = P(sick | results so far)" : "The chance that yours is golden", items: rows.map((n, i) => ({ k: i, n, v: i <= now ? s.chance[i] : 0, show: i <= now ? code ? num(s.chance[i]) : pct(s.chance[i]) : "?", cls: i === now ? "on" : i > now ? "dim" : "" })) },
        { t: "vars", k: "calc", more: true, items: code ? [["prior", num(s.prior)], ["if_sick", G ? num(p.a) : "?"], ["if_healthy", G ? num(p.b) : "?"], ["sick", G ? num(p.sick) : "?"], ["healthy", O ? num(p.healthy) : "?"], ["beliefs", `[${s.beliefs.map(num).join(", ")}]`]] : [["Golden ones divided by all", end ? `${cnt(p.gm)} ÷ ${total(p.gm, p.om)} = ${num(p.belief)}` : "?"]] },
      ];
    },
    tap(k, s, inp) { if (k === "rarer") inp.gold = RARE[(RARE.indexOf(inp.gold) + 1) % RARE.length]; else if (k === "flip1") inp.weigh = !inp.weigh; else inp.shake = !inp.shake; return { inp }; },
    keep: true,
    goals: [
      { n: { e: "Only 1 box in 1,000 is golden. Find signs so good that shaking and weighing alone give you over 90%", c: "prior = 0.001. Find sens and fpr so that tests A and B alone take the belief over 0.9" }, ok: x => x.end && x.s.r === 1 && x.inp.gold === .001 && x.s.chance[2] > .9, by: { inp: start({ gold: .001, sens: .99, fpr: .01 }) } },
      { n: { e: "Your box rattles and is heavy, and yet the chance is exactly what it was at first", c: "Tests A and B are both positive, and yet the belief is exactly the prior" }, ok: x => x.end && x.s.r === 1 && x.inp.shake && x.inp.weigh && near(x.s.chance[2], x.inp.gold), by: { inp: start({ sens: .5, fpr: .5 }) } },
      { n: { e: "Your box rattles but is light. Choose the signs so that it's still more likely golden than at first", c: "Test A is positive, test B negative. Choose sens and fpr so that the belief still ends above the prior" }, ok: x => x.end && x.s.r === 1 && x.inp.shake && !x.inp.weigh && x.s.chance[2] > x.inp.gold * 1.01, by: { inp: start({ weigh: false, fpr: .01 }) } },
    ],
    think: ["Don't juggle percentages. <b>Imagine 10,000 cases and count</b>: how many real ones have the sign, and how many others have it, too?", "Ask two things about every sign: how often do I see it if I'm right, and how often if I'm wrong? If it's the same, the sign tells you nothing.", "For something rare, you can trust an alarm more if false alarms get fewer. Catching the last few real cases hardly changes that.", "Before you count a second sign, ask if it's really new. Two signs with the same cause are only one."],
    life: ["The smoke alarm beeps. Mostly it's toast, because toast is so much more common than fire. You look anyway, because looking costs little.", "The bank stops your payment as suspicious. Usually it was really you: very few payments are fraud.", "A friend doesn't answer your message. \"They're angry\" fits, but \"they're busy\" fits as well, and it's far more common."],
    map: [["How many of all boxes are golden", "<code>prior</code>: P(sick), the base rate"], ["How many golden boxes rattle", "<code>sens</code>: P(positive | sick), the sensitivity"], ["How many ordinary boxes rattle, too", "<code>fpr</code>: P(positive | healthy), the false positive rate"], ["How many of the rattling boxes are golden", "The posterior: P(sick | positive)"], ["The boxes that are left are the start for the next sign", "The posterior becomes the next <code>prior</code>"], ["Shaking the same box again", "A repeated test: not independent, so no update"]],
    limit: "The numbers are invented: in real life, somebody has to count first. Here all the signs are equally good, and among boxes of the same kind, one sign says nothing about the next. Real signs often depend on each other, and then together they usually say less than this. A repeated test in real life is something in between: partly new, partly the same mistake. The picture rounds to whole boxes, but the chances are worked out from the exact numbers.",
    tol: 1e-9,
    out: R => R.steps[R.steps.length - 1].s.beliefs,
    py: (inp, acts = []) => { const P = v => v ? "True" : "False", base = [`("A", ${P(inp.shake)})`, `("A", ${P(inp.shake)})`, `("B", ${P(inp.weigh)})`], runs = [base].concat(acts.slice(0, 1).map(a => base.concat(`("C", ${P(a === "yes")})`))); return `for results in [${runs.map(L => `[${L.join(", ")}]`).join(", ")}]:  # the magnet: once more, with one more result\n    RESULT = diagnose(${inp.gold}, results, ${inp.sens}, ${inp.fpr})`; },
  });
})();
// ==== ml.linreg ====
// Least squares: one straight road past five houses, where every gap costs a square yard. One far house moves the whole road.
(() => {
  const XS = [1, 3, 5, 7, 9], MX = 5, END = 14, LOW = -.4, HIGH = 9.4;   // the plan is 14 boxes wide; houses stand 1 to 8 boxes up
  const HOUSE = ["the first house", "the second house", "the middle house", "the fourth house", "the farm"], MANY = ["no", "one", "two", "three", "four", "all five"];
  const co = t => `<code>${t}</code>`, Cap = t => t[0].toUpperCase() + t.slice(1), n = v => String(+(+v).toFixed(2)).replace(/^-0$/, "0"), a = v => n(Math.abs(v)), sum = L => L.reduce((p, q) => p + q, 0), sg = v => Math.abs(v) < 1e-9 ? 0 : Math.sign(v), exact = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, mul = (p, q, r) => [p, "×", q, "=", r].join("\u00a0");
  const ab = v => (exact(v) ? "" : "about ") + n(v), slabs = v => n(v) === "1" ? "slab" : "slabs", boxes = v => n(v) === "1" ? "box" : "boxes", guess = ({ left, right }) => [(right - left) / END, left];
  const gaps = (ys, w, b) => ys.map((y, i) => y - (w * XS[i] + b)), loss = (ys, w, b) => sum(gaps(ys, w, b).map(m => m ** 2)), hits = G => G.filter(m => Math.abs(m) < .02).length;
  const fit = (ys, skip) => { const I = XS.map((_, i) => i).filter(i => i !== skip), mx = sum(I.map(i => XS[i])) / I.length, my = sum(I.map(i => ys[i])) / I.length, w = sum(I.map(i => (XS[i] - mx) * (ys[i] - my))) / sum(I.map(i => (XS[i] - mx) ** 2)); return [w, my - w * mx]; };
  const goes = w => Math.abs(w) < .005 ? "stay level" : `${w > 0 ? "climb" : "fall"} ${ab(Math.abs(w))} ${boxes(Math.abs(w))} for every box to the right`;
  const FOUR = { ys: [2, 3, 4, 5, 1], left: 1.5, right: 8.5 };

  PLAY({
    id: "ml.linreg",
    name: { e: "Four houses, one farm: where does the road go?", c: "Least squares: which line fits best?" },
    story: { e: "You plan one straight road past five houses. Each gets a square yard from its door to the road. The village pays for every slab.", c: "Five points and one straight line. The loss adds up the squared misses, and least squares makes it as small as it can be." },
    task: { e: "Find out which road needs the fewest slabs. Then move a house, and see how far the road follows it.", c: "See how <code>fit</code> finds <code>w</code> and <code>b</code>. Then move a point, and see how far the line follows it." },
    press: { e: "Press above or below a house. It moves there, and the cheapest road is worked out again.", c: "Press above or below a point. Its <code>y</code> changes, and the line is fitted again." },
    watch: { e: "Which house has the most say in how the road tilts, and which one has none.", c: "Which point can change <code>w</code> the most, and which one can't change it at all." },
    got: { e: "It doesn't matter how many doors a road passes, only how many slabs the yards need. Each gap makes a square, so one far house can outweigh all the others, most of all at the end of the row.", c: "Least squares doesn't count hits. Each miss is squared, so one far point can outweigh all the others, most of all when its <code>x</code> is far from the mean. Look for such points before you trust <code>w</code>." },
    quiz: { q: { e: "One yard is three times as deep as another. How many times as many slabs does it need?", c: "One point misses the line by 2, another one by 6. How much more does the second one add to the loss?" },
      opts: [{ e: "3 times as many", c: "3 times as much" }, { e: "6 times as many", c: "6 times as much" }, { e: "9 times as many", c: "9 times as much" }], a: 2,
      why: { e: "It is three times as deep and also three times as wide: 3 × 3 = 9. That is why one far house weighs so much.", c: "2² is 4 and 6² is 36. That is why the line moves so far towards a single point that is far away." } },
    start: FOUR, keep: true,
    inputs: [
      { k: "ys", n: { e: "How high each house stands, from left to right", c: "ys, from left to right" }, t: "list", max: 20 },
      { k: "left", n: { e: "Your road, left end", c: "Guess at x = 0" }, t: "range", min: 0, max: 9, step: .5 },
      { k: "right", n: { e: "Your road, right end", c: "Guess at x = 14" }, t: "range", min: 0, max: 9, step: .5 },
    ],
    check: ({ ys }) => ys.length !== 5 ? "There are five houses: write five heights." : ys.some(y => !Number.isInteger(y) || y < 1 || y > 8) ? "Use whole heights from 1 to 8, with commas between them." : "",
    tries: [
      { n: { e: "The farm in line", c: "All five in line" }, inp: { ys: [2, 3, 4, 5, 6], left: 1.5, right: 8.5 } },
      { n: { e: "The odd one in the middle", c: "Outlier in the middle" }, inp: { ys: [2, 3, 8, 5, 6], left: 1.5, right: 8.5 } },
      { n: { e: "The first house far up", c: "Outlier at the left end" }, inp: { ys: [8, 3, 4, 5, 6], left: 1.5, right: 8.5 } },
    ],
    // a row in line, one house far from it, and often another one a little off
    random(r) {
      const pick = L => L[Math.floor(r() * L.length)], [left, right] = pick([[.5, 7.5], [1.5, 8.5], [8.5, 1.5], [7.5, .5], [3, 3], [5, 5], [6, 6]]), ys = XS.map(x => Math.round(left + (right - left) * x / END)), k = pick([0, 1, 2, 3, 4, 4, 0]), line = ys[k];
      ys[k] = pick([1, 2, 3, 4, 5, 6, 7, 8].filter(v => Math.abs(v - line) >= 3));
      if (r() < .45) { const j = (k + 1 + Math.floor(r() * 4)) % 5; ys[j] = Math.max(1, Math.min(8, ys[j] + (r() < .5 ? 1 : -1))); }
      return r() < .75 ? { ys, left, right } : { ys, left: Math.round(r() * 18) / 2, right: Math.round(r() * 18) / 2 };
    },
    hint: { e: "Press above or below a house to move it. With the two sliders you can lay your own road: can you beat the cheapest one?", c: "Press above or below a point to change its <code>y</code>. The two sliders set your own guess: can you beat <code>fit</code>?" },
    code: ({ ys }) => R`xs = [1, 3, 5, 7, 9]
ys = [${ys.join(", ")}]

def loss(xs, ys, w, b):
    total = 0
    for x, y in zip(xs, ys):
        miss = y - (w * x + b)
        total += miss ** 2
    return total

def fit(xs, ys):
    mx = sum(xs) / len(xs)
    my = sum(ys) / len(ys)
    top = bottom = 0
    for x, y in zip(xs, ys):
        dx, dy = x - mx, y - my
        top += dx * dy
        bottom += dx * dx
    w = top / bottom
    return w, my - w * mx

def compare(xs, ys, w, b):
    guess = loss(xs, ys, w, b)
    w, b = fit(xs, ys)
    return guess, w, b, loss(xs, ys, w, b)`,
    run(inp, add) {
      const { ys } = inp, [w0, b0] = guess(inp), G0 = gaps(ys, w0, b0), L0 = loss(ys, w0, b0), [w, b] = fit(ys), G = gaps(ys, w, b), L = loss(ys, w, b), my = sum(ys) / 5, P = ys.map((y, i) => (XS[i] - MX) * (y - my));
      const far = M => M.reduce((k, m, i) => Math.abs(m) > Math.abs(M[k]) + 1e-9 ? i : k, 0), h0 = hits(G0), h1 = hits(G), better = L0 - L > .05, list = M => M.map(n).join(", ").replace(/, ([^,]+)$/, " and $1");
      const s = { yards: null, pin: false, level: false, at: null, pulls: [], turned: false, L0: null, L: null, out: null };
      add(null, s, `${h0 > 4 ? "Your first road passes all five doors." : h0 > 2 ? `Your first road passes ${MANY[h0]} of the five doors, so it looks right.` : h0 ? `Your first road passes ${MANY[h0]} door${h0 === 1 ? "" : "s"} exactly.` : "Your first road doesn't pass any door exactly."} ${h0 > 4 ? "Now count" : "But the village counts"} slabs: each yard goes straight up or down to the road and is as wide as it is deep. One box on the plan is one slab.`,
        `Five points and a guess for the line: ${co(`w = ${n(w0)}`)}, ${co(`b = ${n(b0)}`)}. It hits ${h0} of 5 points, but that isn't what counts: ${co("loss")} adds up the squared misses.`);

      // 1. what the learner's own road costs
      const k0 = far(G0), twice = G0.filter(m => Math.abs(Math.abs(m) - Math.abs(G0[k0])) < 1e-9).length > 1, alone = G0.every((m, i) => i === k0 || Math.abs(m) < .02), off = exact(G0[k0]) ? a(G0[k0]) : "about " + Math.abs(G0[k0]).toFixed(1); s.yards = "mine"; s.L0 = L0;
      add([23, 5, 6, 7, 8, 9], s, h0 > 4 ? "Every door is right at the road, so nobody needs a yard: 0 slabs. No road can be cheaper than that." : `${alone ? `${Cap(MANY[h0])} doors are right at the road and need no yard. ${Cap(HOUSE[k0])} is ${off} ${boxes(Math.abs(G0[k0]))} away, so its yard` : `All the yards together need ${ab(L0)} ${slabs(L0)}. ${twice ? "One of the biggest is for" : "The biggest one is for"} ${HOUSE[k0]}: ${off} ${boxes(Math.abs(G0[k0]))} to the road, so this yard alone`} needs ${exact(G0[k0]) && exact(G0[k0] ** 2) ? mul(off, off, n(G0[k0] ** 2)) : `about ${(G0[k0] ** 2).toFixed(1)}`} ${slabs(G0[k0] ** 2)}.`,
        `The misses are ${G0.every(exact) ? "" : "about "}${list(G0)}. Squared and added up, they make a loss of ${ab(L0)}.${h0 > 4 ? " It can't get any smaller." : ` The point at x = ${XS[k0]} alone adds ${ab(G0[k0] ** 2)}.`}`);

      // 2. the best road: first the place it must pass, then the tilt
      s.yards = null; s.pin = true;
      add([24, 12, 13], s, "The cheapest road must go through the pin, the average place of all five houses. A road that misses the pin always gets cheaper when you move it up or down until it meets the pin.",
        `The two means are ${co(`mx = ${MX}`)} and ${co(`my = ${n(my)}`)}. Whatever the slope is, the best line goes through this place, because there the misses above and below it add up to 0.`,
        h0 > 2 && better ? { q: { e: `Your road passes ${MANY[h0]} of the five doors. Can another road need fewer slabs?`, c: `The guess hits ${h0} of 5 points. Can another line have a smaller loss?` }, opts: [{ e: `No, it is right for ${MANY[h0]} of five houses`, c: "No, it hits the most points" }, { e: "Only a road that passes all five doors", c: "Only a line that hits all five" }, { e: "Yes, some small yards can cost less than a huge one", c: "Yes, some small misses can cost less than a big one" }], a: 2, why: { e: "A yard that is twice as deep needs four times as many slabs. So it can pay to give everybody a small yard and nobody a huge one.", c: "The misses are squared: one miss of 4 costs 16, but four misses of 1 cost only 4." } } : null);

      s.level = true;
      add([14], s, "Only the tilt is still missing, so start with a level road. Each house pulls it towards its own door to save slabs, harder if its gap is big. Its distance from the pin is its lever: as on a see-saw, a pull far out counts more.",
        `Only the slope is left to find. Each point adds ${co("dx * dy")} to ${co("top")}: how far it is from ${co("mx")}, times how far it is from ${co("my")}. The farther away it is in both directions, the more it counts.`);
      ys.forEach((y, i) => {
        const dx = XS[i] - MX, dy = y - my, p = P[i], end = dx < 0 ? "left" : "right", was = sum(P.slice(0, i)), now = was + p, flat = Math.abs(dy) < 1e-9, up = sum(P.slice(0, i).filter(v => v > 0)), down = -sum(P.slice(0, i).filter(v => v < 0)), others = up + down, above = dy > 0 ? "above" : "below";
        let q = null, tail = "";
        if (!dx && !flat) q = { q: { e: `The middle house stands straight ${above} the pin. What can it change about the road?`, c: `The point at x = ${MX} has ${co("dx = 0")}. What can its ${co("y")} still change?` }, opts: [{ e: "Only how high the road lies", c: "Only b, because y is part of my" }, { e: "How much the road tilts", c: "The slope w" }, { e: "Nothing at all", c: "Nothing at all" }], a: 0, why: { e: "Without a lever it can't tilt anything. But the pin is the average of all houses: move this one up, and the pin goes up a bit, and the road with it.", c: "dx * dy is 0 for every y, so top and w never notice it. But y is part of my, and b = my - w * mx." } };
        if (i === 4 && !flat && sg(was) !== sg(now)) q = { q: { e: `So far: ${n(up)} points for climbing, ${n(down)} for falling. The farm is 4 boxes right of the pin and ${a(dy)} ${above} it. What will the road do?`, c: `${co("top")} is ${n(was)} so far. The last point has ${co("dx = 4")} and ${co(`dy = ${n(dy)}`)}. Which way will the line go?` }, opts: [{ e: "Climb to the right", c: "Up: w is positive" }, { e: "Stay level", c: "Flat: w is 0" }, { e: "Fall to the right", c: "Down: w is negative" }], a: 1 - sg(now), why: { e: `${mul(4, a(dy), a(p))} points for ${p > 0 ? "climbing" : "falling"}. That makes ${n(up + Math.max(p, 0))} for climbing and ${n(down + Math.max(-p, 0))} for falling.`, c: `top = ${n(was)} ${p < 0 ? "-" : "+"} ${a(p)} = ${n(now)}. The slope has the sign of top, because bottom is never negative.` } };
        if (i === 4 && Math.abs(p) >= others - 1e-9 && others) tail = Math.abs(p) > others + 1e-9 ? ", more than all the others together" : ", as much as all the others together";
        s.at = i; s.pulls.push(p);
        add([15, 16, 17, 18], s, !dx ? flat ? "The middle house stands right at the pin. It has no lever and no gap, so it doesn't pull at all." : `The middle house has no lever, so its pull counts ${mul(0, a(dy), 0)}. It can only ${dy > 0 ? "lift" : "lower"} the whole road, and that is already in the height of the pin.`
          : flat ? `${Cap(HOUSE[i])} is exactly as high as the pin. A level road suits it, so it doesn't pull: ${mul(a(dx), 0, 0)}.` : `${Cap(HOUSE[i])} is ${a(dx)} boxes ${end} of the pin and ${a(dy)} ${above} it. It pulls the ${end} end ${dy > 0 ? "up" : "down"}, so the road should ${p > 0 ? "climb" : "fall"} to the right: ${mul(a(dx), a(dy), a(p))} points${tail}.`,
          `${co(`dx = ${XS[i]} - ${MX} = ${n(dx)}`)}, ${co(`dy = ${y} - ${n(my)} = ${n(dy)}`)}. ${!dx ? `This point adds 0 to ${co("top")} and 0 to ${co("bottom")}, so ${co("w")} never notices it.` : flat ? `It adds 0 to ${co("top")} but ${n(dx * dx)} to ${co("bottom")}: it wants the line flat.` : `${co("dx * dy")} is ${n(p)}: ${p > 0 ? "positive, so this point wants the line to rise" : "negative, so this point wants the line to fall"}.`}`, q);
      });

      const top = sum(P), up = sum(P.filter(v => v > 0)), down = -sum(P.filter(v => v < 0)), row = ys.slice(0, 4).every((y, i) => !i || y > ys[i - 1]);
      s.at = null; s.turned = true;
      add([15, 19, 20], s, !up && !down ? "Nobody pulls at the level road, so it stays level." : !sg(w) ? `${n(up)} points for climbing and ${n(down)} for falling: they cancel out, so the cheapest road stays level.${row ? " Four houses climb from left to right, and still the road doesn't." : ""}` : `${n(up)} points for climbing and ${n(down)} for falling. So the road turns around the pin until all the pulls cancel out: it goes ${a(w)} ${boxes(Math.abs(w))} ${w > 0 ? "up" : "down"} for every box to the right.`,
        `${co(`w = top / bottom = ${n(top)} / 40 = ${n(w)}`)}. The line goes through the means, so ${co("b = my - w * mx")} is ${n(my)} - ${sg(w) < 0 ? `(${n(w)})` : n(w)} * ${MX} = ${n(b)}.`);

      s.yards = "best"; s.L = L; const m0 = Math.abs(G0[k0]), m1 = Math.abs(G[far(G)]), same = L0 - L < 1e-9, doors = `${MANY[h1]} door${h1 === 1 ? "" : "s"}`, passes = h1 > h0 ? `${doors}, and` : h1 < h0 ? `${h1 ? "only " + doors : "no door at all"}, but` : h1 ? `${doors} as well, but` : "no door either, but";
      add([25, 5, 6, 7, 8, 9], s, same ? `That is your own road again: ${n(L)} ${slabs(L)}. You guessed right, and no other straight road needs fewer.` : !better ? `That is almost your own road: this one needs ${n(L)} ${slabs(L)}, and yours only a little more. No other straight road needs fewer than this one.`
        : h1 > 4 ? `This road passes all five doors, so nobody needs a yard: 0 slabs instead of ${n(L0)}. No road can be cheaper than that.` : m1 < m0 - .05 ? `This road passes ${passes} its deepest yard is ${n(m1)} ${boxes(m1)} deep and not ${n(m0)}. Together that makes ${n(L)} ${slabs(L)} instead of ${n(L0)}.` : `All the yards together now need ${n(L)} ${slabs(L)} instead of ${n(L0)}. No other straight road needs fewer.`,
        `The misses are now ${list(G)}. The loss is ${n(L)}${better ? ` instead of ${n(L0)}` : same ? ", the same as for the guess" : ", only a little less than for the guess"}, and every other ${co("w")} and ${co("b")} gives more.`);

      // 3. who decided it? The odd one is the house that stands farthest from the road the other four would get
      const apart = XS.map((x, i) => { const [m, c] = fit(ys, i); return ys[i] - (m * x + c); }), k = far(apart), odd = Math.abs(apart[k]) >= 2, row5 = Math.abs(apart[k]) < 1e-9, [wk, bk] = fit(ys, k), A0 = sum(G0.map(Math.abs)), A1 = sum(G.map(Math.abs)), flat = Math.abs(w) < .005, turn = `${goes(wk)}, and not ${Math.abs(wk) < .005 ? goes(w) : flat ? "stay level" : sg(w) === sg(wk) ? a(w) : `${w > 0 ? "climb" : "fall"} ${a(w)}`}`;
      if (odd) s.out = k;
      add([25], s, !odd ? `${row5 ? "All five houses stand in line: take any one away, and the road stays where it is." : "No house stands far out here: take any one away, and the road moves only a little."} Now move the farm far up or down, then the middle house, and compare.` : k === 2 ? `The middle house stands far out, but it has no lever: without it, the road would tilt exactly the same. It has only ${w * MX + b > wk * MX + bk ? "lifted" : "lowered"} the whole road by ${a(b - bk)} ${boxes(Math.abs(b - bk))}.` : `Take ${HOUSE[k]} away, and the road would ${turn}. So much depends on a single house: is it really there, or is it a mistake on the plan?`,
        !odd ? `${row5 ? "All five points lie on one line: leave out any one of them, and nothing changes." : "No point is far out: leave out any one of them, and the line moves only a little."} So no single point decides here.` : k === 2 ? `The point at x = ${MX} is far out, but its ${co("dx")} is 0: without it, ${co("w")} would still be ${n(w)}. It has only moved ${co("b")}, from ${n(bk)} to ${n(b)}.` : `Without the point at x = ${XS[k]}, ${co("w")} would be ${ab(wk)} and not ${n(w)}. So fit once with such a point and once without it, before you trust ${co("w")}.`,
        better && Math.abs(A0 - A1) > .05 ? { q: { e: "What if every house got only a narrow path to the road, one slab wide? Which road would need fewer slabs?", c: `What if ${co("loss")} added up ${co("abs(miss)")}, as MAE does, and not ${co("miss ** 2")}? Which line would win?` }, opts: [{ e: "Your first road", c: "The guess" }, { e: "The road that is cheapest for the yards", c: "The line from fit" }, { e: "Both need the same", c: "Neither, they are equal" }], a: A0 < A1 ? 0 : 1, why: { e: `The gaps add up to ${ab(A0)} at your first road and to ${ab(A1)} at the other one. ${A0 < A1 ? "Only squares make one big gap cost so much that the whole road moves." : "Here the same road wins, but only squares give a far house so much power."}`, c: `${co("abs(miss)")} adds up to ${ab(A0)} for the guess and to ${ab(A1)} for the line from ${co("fit")}. ${A0 < A1 ? "Only the square makes one big miss cost so much that the whole line moves." : "Here the same line wins, but only the square gives a far point so much power."}` } } : null);
      return [L0, w, b, L];
    },
    draw(s, { inp, code: C }) {
      const { ys } = inp, [w0, b0] = guess(inp), [w, b] = fit(ys), my = sum(ys) / 5, sh = [], words = [], lines = [[w0, b0]], wide = v => String(v).length * .3 + .1, done = s.L !== null, G0 = gaps(ys, w0, b0), G = gaps(ys, w, b);
      const poly = (k, pts, more) => sh.push({ s: "poly", k, pts, ...more }), clip = ([x, y]) => [Math.max(0, Math.min(END, x)), Math.max(LOW, Math.min(HIGH, y))];
      // the part of a road that lies on the plan
      const seg = (m, c) => { let lo = 0, hi = END; if (m) { const p = (LOW - c) / m, q = (HIGH - c) / m; lo = Math.max(lo, Math.min(p, q)); hi = Math.min(hi, Math.max(p, q)); } return [[lo, m * lo + c], [hi, m * hi + c]]; };
      // a place for the word v above (up = 1) or below (up = -1) the line, at x
      const beside = (v, m, c, x, up) => { const h = wide(v) / 2, L = [m * (x - h) + c, m * (x + h) + c]; return [x, up > 0 ? Math.max(...L) + .45 : Math.min(...L) - .45]; };
      const road = (k, m, c, cls) => { const [p, q] = seg(m, c), d = Math.hypot(1, m), x = -m / d * .17, y = 1 / d * .17; if (C) sh.push({ s: "line", k, a: p, b: q, cls }); else poly(k, [[p[0] + x, p[1] + y], [q[0] + x, q[1] + y], [q[0] - x, q[1] - y], [p[0] - x, p[1] - y]], { cls, fill: cls === "ok" ? "var(--okbg)" : "var(--acsoft)" }); };
      // squared paper: one line that runs to and fro
      if (!C) { const v = [], h = []; for (let x = 0; x <= END; x++) v.push([x, x % 2 ? HIGH : LOW], [x, x % 2 ? LOW : HIGH]); for (let y = 0; y <= 9; y++) h.push([y % 2 ? END : 0, y], [y % 2 ? 0 : END, y]); poly("gx", v, { open: true, cls: "dim", line: "var(--plane)" }); poly("gy", h, { open: true, cls: "dim", line: "var(--plane)" }); }
      if (s.yards) {
        const mine = s.yards === "mine", [m, c] = mine ? [w0, b0] : [w, b];
        ys.forEach((y, i) => {
          const x = XS[i], r = m * x + c, d = Math.abs(y - r), v = r > y ? 1 : -1; if (d < .02) return;
          // on the side where the road leads away from the door, if there is room for it
          let to = (r - y) * m < 0 ? -1 : 1; if (to > 0 ? x + d > END + .01 && x - d >= -.01 : x - d < -.01 && x + d <= END + .01) to = -to;
          const at = (p, q) => clip([x + to * p, y + v * q]), K = Math.ceil(d - .02) - 1, L = [];
          poly("y" + i, [at(0, 0), at(0, d), at(d, d), at(d, 0)], { cls: mine ? "on" : "ok", fill: mine ? "var(--acsoft)" : "var(--okbg)" });
          for (let k = 1; k <= K; k++) L.push(at(k, k % 2 ? 0 : d), at(k, k % 2 ? d : 0));
          L.push(at(d, K % 2 ? d : 0));
          for (let k = 1; k <= K; k++) { const q = K % 2 ? K + 1 - k : k; L.push(at(k % 2 ? d : 0, q), at(k % 2 ? 0 : d, q)); }
          if (K) poly("s" + i, L, { open: true, cls: "dim", line: mine ? "var(--ac)" : "var(--ok)" });
          const mid = [...Array(Math.floor(d + .02)).keys()].map(k => k + .5).sort((p, q) => Math.abs(p - d / 2) - Math.abs(q - d / 2)).slice(0, 4);
          if (d > 1.8) words.push(["ys" + i, +(d * d).toFixed(1), mid.flatMap(p => mid.map(q => at(p, q))), true]);
        });
      }
      if (s.level) sh.push({ s: "line", k: "old", a: seg(w0, b0)[0], b: seg(w0, b0)[1], cls: "dim" }); else road("mine", w0, b0, "on");
      if (s.level) { lines.push(s.turned ? [w, b] : [0, my]); road("best", ...lines[1], s.turned ? "ok" : "seen"); }
      if (s.at !== null) ys.slice(0, s.at + 1).forEach((y, i) => {
        const now = i === s.at, x = XS[i], side = x < MX ? -1 : 1, up = y > my ? 1 : -1, near = wide(a(y - my)) / 2 + .4;
        if (now && x !== MX) { sh.push({ s: "line", k: "lever", a: [MX, my], b: [x, my], cls: "on" }); words.push(["lv", a(x - MX), [.4, .6, .25, .8].flatMap(q => [-1, 1].map(v => [MX + (x - MX) * q, my + v * up * .62]))]); }
        if (Math.abs(y - my) > .05) { sh.push({ s: "arrow", k: "pull" + i, a: [x, my], b: [x, y], cls: now ? "on" : "seen" }); if (now) words.push(["gp", a(y - my), [...[near, -near, .8, -.8, 1.1, -1.1].map(q => [x + side * q, (y + my) / 2]), [x + side * .85, my + up * .65], ...[1, -1].flatMap(v => [1.15, 1.6].map(q => [x + side * q, my + v * up * .7])), [x, y + up * .85], [x - side * .85, my + up * .65]]]); }
      });
      if (s.out !== null) {
        const [m, c] = fit(ys, s.out), v = C ? `without x = ${XS[s.out]}` : `without ${HOUSE[s.out]}`;
        sh.push({ s: "line", k: "alt", a: seg(m, c)[0], b: seg(m, c)[1], cls: "wait" }); lines.push([m, c]);
        words.push(["la", v, [0, .5, 1].flatMap(o => [8, 9.5, 11, 6.5, 5, 4].flatMap(x => [1, -1].map(up => { const [p, q] = beside(v, m, c, x, up); return [p, q + up * o]; })))]);
      }
      ys.forEach((y, i) => sh.push(C ? { s: "dot", k: "h" + i, x: XS[i], y, r: 7, cls: s.at === i || s.out === i ? "on" : "" } : { s: "pic", k: "h" + i, pic: i === 4 ? "barn" : "house", x: XS[i], y, r: 27, cls: s.out === i ? "on" : "" }));
      if (s.pin) { sh.push({ s: "circle", k: "pin", x: MX, y: my, r: .2, cls: "bad" }); const p = s.at !== null && XS[s.at] < MX ? .85 : -.85; if (!done) words.push(["pn", C ? "mean" : "pin", [[1, .62], [1.3, .75], [1.7, .75], [1, 1.2]].flatMap(([q, v]) => [[p, -v], [p, v], [-p, -v], [-p, v]].map(o => [MX + o[0] * q, my + o[1]]))]); }
      if (done && Math.abs((w0 - w) * 12.5 + b0 - b) > .3) for (const [k, v, m, c, up] of [["ln", C ? "fit" : "cheapest", w, b, G[4] < 0 ? 1 : -1], ["lo", C ? "guess" : "yours", w0, b0, (w0 - w) * 12.5 + b0 - b > 0 ? 1 : -1]]) words.push([k, v, [12.4, 11.5, 10.5, 1.7, 2.6].flatMap(x => { const gap = (w - w0) * x + b - b0, out = (k === "ln" ? 1 : -1) * Math.sign(gap); return Math.abs(gap) < 1.7 ? [beside(v, m, c, x, out)] : [beside(v, m, c, x, up), beside(v, m, c, x, -up)]; }), true]);
      // write each word where it covers no other word, no house, no road and no arrow, and stays on the plan
      const put = ys.map((y, i) => [XS[i], y, ...(C ? [.75, .75] : s.out === i ? [1.6, 1.5] : [1.05, 1])]), pulls = s.at === null ? [] : ys.slice(0, s.at + 1).map((y, i) => [XS[i], Math.min(y, my), Math.max(y, my)]), clear = (x, y, z) => lines.every(([m, c]) => { const L = [m * (x - z / 2) + c, m * (x + z / 2) + c]; return Math.min(...L) > y + .36 || Math.max(...L) < y - .36; });
      for (const [k, v, spots, skip] of words) {
        const z = wide(v), free = spots.find(([x, y]) => x > z / 2 - .01 && x < END + .01 - z / 2 && y > LOW + .42 && y < HIGH - .42 && clear(x, y, z) && pulls.every(q => Math.abs(q[0] - x) > z / 2 + .08 || q[1] > y + .3 || q[2] < y - .3) && put.every(q => Math.abs(q[0] - x) > (q[2] + z) / 2 || Math.abs(q[1] - y) > (q[3] + .6) / 2)); if (!free && skip) continue;
        const [x, y] = free || spots[0]; put.push([x, y, z + .5, .6]); sh.push({ s: "text", k: "t" + k, x, y, v });
      }
      const up = sum(s.pulls.filter(v => v > 0)), down = -sum(s.pulls.filter(v => v < 0));
      return [
        { t: "scene", k: "map", x: [0, END], y: [LOW, HIGH], h: C ? 262 : 256, mw: 520, tap: true, ...(C ? { axes: true, xt: Array.from({ length: END + 1 }, (_, i) => i), yt: Array.from({ length: 10 }, (_, i) => i) } : {}), can: C ? "Press above or below a point to move it" : "Press above or below a house to move it", alt: C ? "Five points, the guess and the fitted line" : "The plan with five houses, the roads and the yards", shapes: sh },
        C ? { t: "vars", k: "sum", items: [["loss of the guess", s.L0 === null ? "?" : n(s.L0)], ["top", s.level ? n(sum(s.pulls)) : "?", s.at !== null ? "on" : ""], ["bottom", s.level ? sum(XS.slice(0, s.pulls.length).map(x => (x - MX) ** 2)) : "?"], ["w", s.turned ? n(w) : "?"], ["b", s.turned ? n(b) : "?"], ["loss of the fit", done ? n(s.L) : "?", done ? "ok" : ""]] }
          : s.level && !done ? { t: "bars", k: "sum", max: Math.max(12, up, down), items: [{ k: "a", n: "Climbing", v: up, show: n(up) }, { k: "b", n: "Falling", v: down, show: n(down) }] }
            : { t: "bars", k: "sum", max: Math.max(20, s.L0 || 0), items: [{ k: "a", n: "Your road", v: s.L0 || 0, show: s.L0 === null ? "?" : `${n(s.L0)} ${slabs(s.L0)}` }, { k: "b", n: "Cheapest", v: s.L || 0, show: done ? `${n(s.L)} ${slabs(s.L)}` : "?", cls: done ? "ok" : "" }] },
        { t: "table", k: "all", more: true, cap: C ? `Point by point, with the misses of the ${done ? "fit" : "guess"}` : done ? "House by house, with the cheapest road" : "House by house, with your road", cols: C ? ["x", "y", "dx * dy", "miss", "miss ** 2"] : ["House", "Points", "Gap", "Slabs"],
          rows: ys.map((y, i) => { const g = done ? G[i] : G0[i], seen = s.L0 !== null, p = i < s.pulls.length ? s.pulls[i] : null; return { k: i, cls: s.at === i ? "on" : "", cells: C ? [XS[i], y, p === null ? "?" : n(p), seen ? n(g) : "?", seen ? n(g * g) : "?"] : [Cap(HOUSE[i].replace(/^the (.*?)( house)?$/, "$1")), p === null ? "?" : !sg(p) ? "0" : `${a(p)} ${p > 0 ? "climb" : "fall"}`, seen ? a(g) : "?", seen ? n(g * g) : "?"] }; }) },
      ];
    },
    tap(k, s, inp, xy) {
      if (k !== "scene" || !xy) return;
      const i = XS.reduce((p, x, j) => Math.abs(x - xy[0]) < Math.abs(XS[p] - xy[0]) ? j : p, 0), y = Math.max(1, Math.min(8, Math.round(xy[1])));
      if (inp.ys[i] === y) return;
      inp.ys[i] = y; return { inp };
    },
    goals: [
      { n: { e: "Put the farm in line, at height 6. Then make the cheapest road level by moving just one other house", c: "Set the last y to 6, in line. Then get w = 0 by changing just one other y" }, ok: x => x.end && x.inp.ys[4] === 6 && Math.abs(x.result[1]) < 1e-9 && [2, 3, 4, 5].filter((y, i) => x.inp.ys[i] !== y).length === 1, by: { inp: { ys: [7, 3, 4, 5, 6], left: 1.5, right: 8.5 } } },
      { n: { e: "Get a house 5 boxes or more away from the cheapest road, but one that doesn't tilt it at all", c: "Get a miss of 5 or more in the best line, from a point that has no effect on w" }, ok: x => x.end && Math.abs(gaps(x.inp.ys, x.result[1], x.result[2])[2]) >= 5 - 1e-9, by: { inp: { ys: [2, 3, 8, 1, 1], left: 1.5, right: 8.5 } } },
      { n: { e: "Your road passes three doors, and still needs 5 times as many slabs as the cheapest one, or more", c: "The guess hits three points, and its loss is still 5 times the smallest loss, or more" }, ok: x => x.end && hits(gaps(x.inp.ys, ...guess(x.inp))) >= 3 && x.result[3] > .05 && x.result[0] >= 5 * x.result[3], by: { inp: { ys: [2, 3, 4, 1, 1], left: 1.5, right: 8.5 } } },
    ],
    think: ["First ask what <b>best</b> means. Here it is the smallest sum of squares, not the most hits. With another rule, another line can win.", "Look at the points at both ends of the row first. If one of them stands far off, fit once with it and once without it, and compare the slopes.", "An odd point can be a typing mistake, or the most important thing in your data. Find out which, before you delete it.", "Should one big miss count less? Then add up how big the misses are without squaring them, as MAE does. That line cares much less about a point that is far above or below the rest."],
    life: ["A shop draws a line through the past weeks to guess how much to order. One week with a street party can spoil the guess for all the others.", "In science class you hang weights on a spring, mark how long it gets, and draw a line through the crosses. Least squares does this without a ruler.", "The colder the day, the more heating: a line through many days shows what one degree costs. A day with an open window lies far above it."],
    map: [["A house on the plan", "A data point: one <code>x</code> and one <code>y</code>"], ["The straight road", "The line <code>w * x + b</code>"], ["From the door straight to the road", "The miss, or residual: <code>y - (w * x + b)</code>"], ["The square yard", "The squared miss, <code>miss ** 2</code>"], ["All the slabs together", "<code>loss</code>, the sum of squared errors"], ["The pin", "The two means, <code>mx</code> and <code>my</code>"], ["Lever times gap", "<code>dx * dy</code>, added up in <code>top</code>"], ["The farm, far off at the end", "An outlier with a lot of leverage"]],
    limit: "In a real village, yards can't lie on top of each other, and nobody measures gaps only straight up and down. A line in machine learning does, because its job is to predict <code>y</code> for a new <code>x</code>. With more than one feature the line becomes a flat surface, but the rule stays the same: the smallest sum of squares.",
    py: ({ ys, left, right }) => `compare(xs, ys, ${right - left} / ${END}, ${left})`, tol: 1e-9,
  });
})();
// ==== ml.nn ====
// A layer with ReLU works like a fold: a strip of berries and leaves is folded twice, and then one cut separates what no single cut could separate on the flat strip.
(() => {
  const W = 360, P = 35, S = 34, GAP = 8;   // a sticker is a square of 34, one every 35; GAP: how far a cut opens
  const co = t => `<code>${t}</code>`, NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], num = v => NUM[v] || String(v), Cap = t => t[0].toUpperCase() + t.slice(1);
  const times = v => v === 1 ? "once" : v === 2 ? "twice" : `${num(v)} times`, only = v => (v < 3 ? "only " : "") + times(v), sg = (v, C) => C ? String(v) : String(v).replace("-", "−"), kind = (k, more) => k === "B" ? more ? "berries" : "berry" : more ? "leaves" : "leaf";
  const NINE = { kinds: "BLLLBLLLB", f1: 5, f2: 2, paper: "fold" }, stiff = inp => inp.paper === "stiff", last = (n, f1) => Math.max(f1 - 1, n - f1);   // last: the last pile after the first fold

  // the best single cut: fewest stickers on the wrong side, and of equal ones the first from the left. The same as best_cut in the program
  const best = (pl, K) => { let b = [K.length, 0]; for (const cut of pl) { const w = K.filter((k, i) => pl[i] < cut !== (k === "B")).length; for (const c of [[w, cut], [K.length - w, cut]]) if (c[0] < b[0] || c[0] === b[0] && c[1] < b[1]) b = c; } return b; };
  // one row of the picture: where every sticker lies (pl), its layer in the pile, and what the best cut does.
  // turns: how often the kind changes from pile to pile; layers: how much paper the cut goes through; whole: no cut is as good as the best one;
  // stuck: so many are wrong with every cut, because their pile holds both kinds
  const row = (pl, level, K) => {
    const [w, cut] = best(pl, K), lo = Math.min(...pl), hi = Math.max(...pl), berriesLeft = K.filter((k, i) => pl[i] < cut !== (k === "B")).length === w, off = K.map((k, i) => (pl[i] < cut) === berriesLeft !== (k === "B"));
    const piles = []; for (let p = lo; p <= hi; p++) piles.push([p, [...new Set(K.filter((_, i) => pl[i] === p))].join("")]);
    const mixed = piles.filter(q => q[1].length > 1).map(q => q[0]), turns = mixed.length ? null : piles.filter((q, i) => i && q[1] !== piles[i - 1][1]).length, layers = pl.filter((p, i) => i && p < cut !== pl[i - 1] < cut).length, some = (p, kind) => K.filter((k, i) => pl[i] === p && k === kind).length;
    return { pl, level, w, cut, lo, hi, off, mixed, turns, layers, whole: cut === lo, stuck: mixed.reduce((sum, p) => sum + Math.min(some(p, "B"), some(p, "L")), 0) };
  };
  // what lies left of the fold is turned over: it comes on top, and its layers in the other order
  const heap = (z, was) => { const out = []; for (const d of new Set(z.map(Math.abs))) { const I = z.map((_, i) => i).filter(i => Math.abs(z[i]) === d); [...I.filter(i => z[i] >= 0).sort((a, b) => was[a] - was[b]), ...I.filter(i => z[i] < 0).sort((a, b) => was[b] - was[a])].forEach((i, k) => out[i] = k); } return out; };
  const work = inp => {
    const K = [...inp.kinds], fold = !stiff(inp), flat = K.map(() => 0), x = K.map((_, i) => i + 1), z1 = x.map(v => v - inp.f1), p1 = fold ? z1.map(Math.abs) : z1, z2 = p1.map(v => v - inp.f2), p2 = fold ? z2.map(Math.abs) : z2, h1 = fold ? heap(z1, flat) : flat, h2 = fold ? heap(z2, h1) : flat;
    return { K, n: K.length, fold, z: [z1, z2], R: [row(x, flat, K), row(p1, h1, K), row(p2, h2, K)] };
  };
  // the fewest wrong stickers that any two folds can reach on this strip
  const least = kinds => { let m = 99; for (let f1 = 1; f1 <= kinds.length; f1++) for (let f2 = 0; f2 <= last(kinds.length, f1); f2++) m = Math.min(m, work({ kinds, f1, f2 }).R[2].w); return m; };
  const CODE = inp => R`kinds = "${inp.kinds}"
folds = [${inp.f1}, ${inp.f2}]
${stiff(inp) ? "" : R`
def relu(z):
    return max(0, z)
`}
def layer(x, fold):
    z = x - fold         # weight 1, bias -fold
${stiff(inp) ? "    return z             # no activation" : R`    right = relu(z)      # 0 left of the fold
    left = relu(-z)      # 0 right of the fold
    return right + left  # the distance from the fold`}

def best_cut(places, kinds):
    n = len(kinds)
    best = n, 0
    for cut in places:   # last neuron: place < cut
        wrong = sum((place < cut) != (kind == "B")
                    for place, kind in zip(places, kinds))
        best = min(best, (wrong, cut), (n - wrong, cut))
    return best

def network(kinds, folds):
    places = list(range(1, len(kinds) + 1))
    found = [best_cut(places, kinds)]
    for fold in folds:   # one round is one layer
        places = [layer(x, fold) for x in places]
        found.append(best_cut(places, kinds))
    return found`;

  PLAY({
    id: "ml.nn",
    name: { e: "One cut: can it separate the berries from the leaves?", c: "What ReLU is for: layers that can fold" },
    story: { e: "A riddle: one long strip with stickers. A single straight cut must separate the berries from the leaves.", c: "Points on a line, of two kinds: B and L. The last neuron can only cut once, but two hidden layers may move the points first." },
    task: inp => stiff(inp) ? { e: "See whether new numbers on the stickers help the cut. Then take paper that can be folded, and compare.", c: "See what two layers without an activation do for the cut. Then switch <code>relu</code> on, and compare." }
      : { e: "See what two folds do for the cut. Then fold at other stickers: which folds help it, and which spoil it?", c: `See what two layers do for the last cut. Then change ${co("folds")}: which ones help it, and which spoil it?` },
    press: inp => stiff(inp) ? { e: "Press a sticker in the first row: then you count from there.", c: "Press a point in the first row to change the first number that is taken away." }
      : { e: "Press a sticker in the first row for the first fold, or one in the second row for the second fold.", c: "Press a point in the first row to change the first fold, or one in the second row for the second." },
    watch: { e: "How often it changes between berries and leaves from left to right, in each of the three rows.", c: "How often it changes between B and L from left to right, in each of the three rows." },
    got: { e: "One cut stays one cut. But a fold puts stickers together that lay far apart, so the same cut can do more, and each fold can double that. Without folds, new numbers alone change nothing.", c: "The last neuron cuts only once. The layers before it can move the points so that one cut is enough, and for that they need a non-linear activation. Without it, all of them together are one w * x + b." },
    quiz: { q: { e: "You may move a strip of stiff card ten times and turn it round, but not fold it. How good is one cut after that?", c: "A network has ten layers and no activation function. What can it do?" },
      opts: [{ e: "A little better each time", c: "About ten times as much as one layer" }, { e: "Only as good as at the start", c: "Only as much as one linear layer" }, { e: "Worse each time", c: "Nothing: it always gives 0" }], a: 1,
      why: { e: "The stickers stay in line, each one next to the same neighbours. Only a fold can bring two together that lie far apart.", c: "<code>w2 * (w1 * x + b1) + b2</code> is one <code>w * x + b</code> again, only with other numbers. That stays true for ten layers." } },
    start: NINE, keep: true,
    inputs: [
      { k: "kinds", n: { e: "The strip: B is a berry, L is a leaf", c: "kinds, from left to right" }, t: "text" },
      { k: "f1", n: { e: "First fold, at sticker", c: "First fold" }, t: "range", min: 1, max: 9, step: 1 },
      { k: "f2", n: { e: "Second fold, at pile", c: "Second fold" }, t: "range", min: 0, max: 8, step: 1 },
      { k: "paper", n: { e: "The strip is made of", c: "Activation" }, t: "pick", opts: [["fold", { e: "paper: it can be folded", c: "relu" }], ["stiff", { e: "stiff card: no folding", c: "none" }]] },
    ],
    fix(inp) { inp.kinds = String(inp.kinds).toUpperCase().replace(/[^A-Z]/g, ""); const n = Math.max(5, Math.min(9, inp.kinds.length)); inp.f1 = Math.max(1, Math.min(n, inp.f1)); inp.f2 = Math.max(0, Math.min(last(n, inp.f1), inp.f2)); return inp; },
    check: ({ kinds, f1, f2 }) => /[^BL]/.test(kinds) ? "Use only the letters B for a berry and L for a leaf." : kinds.length < 5 || kinds.length > 9 ? "Write 5 to 9 letters, one for each sticker." : !/B/.test(kinds) || !/L/.test(kinds) ? "Use both letters: with one kind there is nothing to separate." : f1 > kinds.length || f2 > last(kinds.length, f1) ? "This fold lies beside the strip: choose a smaller number." : "",
    tries: [
      { n: { e: "Stiff card: no folding", c: "No activation" }, inp: { ...NINE, paper: "stiff" } },
      { n: { e: "A new strip", c: "Another input" }, inp: { kinds: "BBLLLBBBL", f1: 5, f2: 2, paper: "fold" } },
      { n: { e: "They take turns", c: "Too many changes for two layers" }, inp: { kinds: "LBLBLBLBL", f1: 5, f2: 2, paper: "fold" } },
      { n: { e: "Berries only in the middle", c: "B only in the middle, like XOR" }, inp: { kinds: "LLLBBBLLL", f1: 5, f2: 0, paper: "fold" } },
    ],
    // a strip that two folds and one cut can separate, made by unfolding; the folds given with it are often a little wrong
    random(r) {
      const int = (a, b) => a + Math.floor(r() * (b - a + 1));
      for (let t = 0; t < 60; t++) {
        const n = int(7, 9), f1 = int(2, n - 1), f2 = int(1, last(n, f1) - 1), pl = [...Array(n).keys()].map(i => Math.abs(Math.abs(i + 1 - f1) - f2)), cut = int(1, Math.max(...pl)), side = r() < .5, kinds = pl.map(p => p < cut === side ? "B" : "L").join("");
        if (work({ kinds, f1, f2 }).R[0].turns < 3) continue;
        const inp = { kinds, f1, f2, paper: r() < .12 ? "stiff" : "fold" }; if (r() < .6) inp.f1 = int(2, n - 1); if (r() < .5) inp.f2 = int(1, last(n, inp.f1) - 1); inp.f2 = Math.min(inp.f2, last(n, inp.f1)); return inp;
      }
      return { ...NINE };
    },
    hint: { e: "Fold in the middle of a group. Its neighbours to the left and to the right then land on each other: are they of the same kind?", c: "Fold in the middle of a group. Its neighbours to the left and to the right then get the same place: are they of the same kind?" },
    code: CODE,
    run(inp, add) {
      const { K, n, fold, z, R: [A, B, D] } = work(inp), { f1, f2, kinds } = inp, src = CODE(inp).split("\n"), ln = (...T) => T.map(t => src.findIndex(l => l.includes(t)) + 1), CUT = ["for cut in", "wrong = sum", "best = min", "return best"], LAYER = fold ? ["right = relu", "left = relu", "return right"] : ["return z"];
      const s = { rows: 1, sign: -1, cut: ["", "", ""], pair: [], open: false }, m = least(kinds);
      const who = q => { const I = K.filter((_, i) => q.off[i]), one = new Set(I).size === 1; return `${num(q.w)} ${one ? kind(I[0], q.w > 1) : "sticker" + (q.w === 1 ? "" : "s")}`; }, astray = q => `${who(q)} ${q.w === 1 ? "lies" : "lie"} on the wrong side`;

      add(ln("places = list"), s, `${Cap(num(n))} stickers of two kinds: berries and leaves. After one cut, each side should hold only one kind.`, `${Cap(num(n))} points, with ${co("x")} from 1 to ${n}. ${co("places")} holds where each point lies now, and ${co("kinds")} says what it is: B or L.`);

      s.cut[0] = "now";
      add(ln("found = [", ...CUT), s, !A.w ? "On this strip one cut is enough, even without a fold: from left to right the kind changes only once." : A.whole ? `No cut helps here. Leave the strip whole and call every sticker a ${kind(K[A.off.indexOf(false)])}, and only ${who(A)} ${A.w === 1 ? "is" : "are"} wrong: no cut does better than that.` : `This is the best cut, and still ${astray(A)}. From left to right the kind changes ${times(A.turns)}, but one cut can deal with only one change.`,
        !A.w ? `${co("best_cut")} tries every ${co("cut")} and finds one with 0 wrong: along ${co("x")} the kind changes only once.` : `${co("best_cut")} tries every ${co("cut")}, and the best one still gets ${A.w} wrong. Along ${co("x")} the kind changes ${times(A.turns)}, but the answer of ${co("place &lt; cut")} can change only once.`);

      s.cut[0] = "was"; s.sign = 0;
      add(ln("for fold in", "places = [", "z = x"), s, `Now you want to fold at sticker ${f1}, so you count from there${f1 > 1 ? ": to the left of it the numbers get a minus" : ""}. The stickers are still in the same order, so counting alone doesn't help the cut.`,
        `First comes the linear part of the layer: ${co(`z = x - ${f1}`)}, with the weight 1 and the bias ${-f1}. Every point gets a new number, but the order stays the same, so this alone doesn't help the cut.`,
        A.w ? { q: { e: `First the stickers only get new numbers: sticker ${f1} gets the 0. Can one cut do more after that?`, c: `${co(`z = x - ${f1}`)} gives every point a new number. Can the last neuron do more after that?` }, opts: [{ e: "No, just as much as before", c: "No, just as much as before" }, { e: "Yes, a little more", c: "Yes: the points lie around 0 now" }, { e: "No, even less", c: "No: it can't cut negative numbers" }], a: 0, why: { e: "New numbers don't move any sticker past another one. A cut finds the same row of stickers as before.", c: `The points keep their order, so every cut on ${co("z")} does the same as a cut on ${co("x")}.` } } : null);

      // the first fold. The pair to look at: the two that lie farthest from the fold and still meet
      const k = Math.min(f1 - 1, n - f1), i = f1 - 1 - k, j = f1 - 1 + k;
      s.rows = 2; s.pair = fold && k ? [i, j] : [];
      add(ln(...LAYER), s, !fold ? "But stiff card can't be folded. The numbers keep their minus, and no sticker lands on another one." : !k ? f1 === 1 ? "Nothing lies to the left of sticker 1, so nothing folds over. The numbers only get smaller by 1." : `All the paper lies to the left of sticker ${n}, so the whole strip turns round. No sticker lands on another one.`
        : `Fold, and the minus is gone: ${sg(-k)} and ${k} land on the same pile, because both are ${num(k)} away from the fold. ${K[i] === K[j] ? `So two ${kind(K[i], true)} meet that ${k > 1 ? "lay far apart" : "weren't neighbours"}.` : "But one is a berry and the other a leaf."}`,
        !fold ? `There is no activation, so the layer returns ${co("z")} itself. No two points get the same place.` : !k ? f1 === 1 ? `No ${co("z")} is negative, so ${co("left")} is 0 for every point. This layer takes 1 away from ${co("x")} and folds nothing.` : `No ${co("z")} is positive, so ${co("right")} is 0 for every point. This layer turns the order round and folds nothing.`
        : `Two neurons share the work: ${co("relu(z)")} is 0 for all points left of the fold, ${co("relu(-z)")} for all points right of it. Added up they give the distance from the fold, so -${k} and ${k} both become ${k}.`);

      // what one cut can do in a row, compared with the row before
      const cut = (q, was) => {
        const M = q.mixed, pile = M.length === 1 ? `pile ${M[0]}` : M.length === 2 ? `piles ${M[0]} and ${M[1]}` : `${num(M.length)} piles`, less = q.turns < was.turns;
        if (!fold) return q.w ? [`Nothing is gained: the kind still changes ${times(q.turns)} along the strip. ${q.whole ? "No cut helps" : "The best cut is where it was"}, and ${astray(q)}.`, `${co("best_cut")} finds the same as before: ${q.w} wrong. The points haven't changed their order, so the kind still changes ${times(q.turns)}.`]
          : ["No sticker has moved past another one, so the best cut is where it was, and it is still enough.", `The order of the points is the same as before, so ${co("best_cut")} still finds a cut with 0 wrong.`];
        if (M.length) return [`Berries and leaves ${was.mixed.length ? "still lie" : "lie"} on each other${was.mixed.length ? "" : " now"}, in ${pile}${q.w > q.stuck ? `, and no cut can separate a pile. At best, ${who(q)} lie on the wrong side.` : `. No cut can separate a pile, so ${who(q)} ${q.w === 1 ? "stays" : "stay"} on the wrong side.`}`, `${M.length === 1 ? `The place ${M[0]} holds` : `The places ${M.join(", ").replace(/, (\d+)$/, " and $1")} hold`} points of both kinds${was.mixed.length ? "" : " now"}${q.w > q.stuck ? ", and no cut can tell them apart. The" : ". No cut can tell them apart, so the"} best one gets ${q.w} wrong.`];
        if (!q.w) return [`${was.w ? "Now the kind changes only once" : "The kind still changes only once"}, so one cut is enough. It goes through ${q.layers > 1 ? `${num(q.layers)} layers of paper at the same time` : "one layer of paper"}.`, `${was.w ? "Now" : "Still"} 0 wrong, with ${co(`cut = ${q.cut}`)}: from left to right the kind changes only once, and one threshold can follow that.`];
        return [`From pile to pile the kind ${less ? "now" : "still"} changes ${less ? `${only(q.turns)}, not ${times(was.turns)}` : `${times(q.turns)}, as often as before`}. ${q.whole ? "But no cut does better than none at all" : `One cut ${less ? "still " : ""}isn't enough`}: ${astray(q)}.`, `${co("best_cut")} gets the new places: the kind ${less ? "now" : "still"} changes ${less ? `${only(q.turns)}, not ${times(was.turns)}` : `${times(q.turns)}, as often as before`}. One cut ${less ? "still " : ""}isn't enough: ${q.w} wrong.`]; };
      s.sign = -1; s.pair = []; s.cut[1] = "now"; add(ln("found.append", ...CUT), s, ...cut(B, A));

      // the second fold does the same with the piles. Where the paper is double, it bends in two places
      const k2 = Math.min(f2, last(n, f1) - f2), both = k > 0 && f2 > 0 && f1 - f2 > 1 && f1 + f2 < n, at = v => K.map((_, q) => q).filter(q => z[1][q] === v), I = at(-k2), J = at(k2), meet = new Set([...I, ...J].map(q => K[q])).size, sum = f1 + f2;
      s.cut[1] = "was"; s.rows = 3; s.sign = 1; s.pair = fold && k2 ? [...I, ...J] : [];
      add(ln("for fold in", "places = [", "z = x", ...LAYER), s, !fold ? f2 ? `New numbers again: now you count from ${num(f2)} further on. First ${f1} less, then ${f2} less: that's the same as ${sum} less in one go.` : "New numbers again, but you count from the same sticker as before. So every number stays as it is."
        : !f2 ? "Pile 0 is at the left edge of the paper. Nothing lies to the left of it, so the second fold changes nothing." : !k2 ? `Pile ${f2} is the last one, so all the paper turns round. The piles lie in the other order now, and no two of them meet.`
        : `Count from pile ${f2} and fold there, as before: ${sg(-k2)} lands on ${k2}. ${both ? "The paper is double at this pile, so one fold bends it in two places." : meet > 1 ? B.mixed.length ? "Berries and leaves lie on each other already, and no fold can change that." : "But now berries and leaves lie on each other." : `That puts ${num(I.length + J.length)} ${kind(K[I[0]], true)} on one pile.`}`,
        !fold ? f2 ? `Layer 2 takes away ${f2} more: ${co(`(x - ${f1}) - ${f2}`)} is ${co(`x - ${sum}`)}. Two layers have become one.` : `Layer 2 takes away 0, so every place stays as it is.`
        : !f2 ? `The input of layer 2 is never negative, so with ${co("fold = 0")} it stays as it is: this layer folds nothing.` : !k2 ? `No point lies right of ${co(`fold = ${f2}`)}, so ${co("right")} is always 0. Layer 2 turns the order round and folds nothing.`
        : `Layer 2 does the same with the output of layer 1: ${co(`z = x - ${f2}`)}, then its two neurons.${both ? ` Two values of the input lie at this fold, ${f1 - f2} and ${f1 + f2}, so it bends at both.` : ` So -${k2} and ${k2} get the same place.`}`,
        fold && both ? { q: { e: `The second fold goes through pile ${f2}. In how many places will the strip show a fold when you open it?`, c: `Layer 2 folds once, at ${co(`fold = ${f2}`)}. In how many places is the input line bent after both layers?` }, opts: ["2", "3", "4"], a: 1, why: { e: `The paper is double at pile ${f2}: stickers ${f1 - f2} and ${f1 + f2} lie there, and both bend. With the first fold, at sticker ${f1}, that makes three.`, c: `The inputs ${f1 - f2} and ${f1 + f2} both have the place ${f2} after layer 1, so layer 2 bends the line at both. With ${f1} that makes three.` } }
          : !fold && f2 ? { q: { e: `First you counted from sticker ${f1}, and now from ${num(f2)} further on. Can you get the same numbers in one go?`, c: `Layer 1 gives ${co(`x - ${f1}`)}, and layer 2 takes away ${f2} more. Which single layer does the same?` }, opts: [{ e: "No, that takes two rounds", c: "None: two layers can do more" }, { e: `Yes: take away ${Math.max(f1, f2)} at once`, c: `x - ${Math.max(f1, f2)}` }, { e: `Yes: take away ${sum} at once`, c: `x - ${sum}` }], a: 2, why: { e: `${f1} less and then ${f2} less is ${sum} less. The second round did nothing that the first couldn't have done.`, c: `${co(`(x - ${f1}) - ${f2}`)} is ${co(`x - ${sum}`)}. With any other weights it is the same: one linear layer can always replace two.` } } : null);

      s.sign = -1; s.pair = []; s.cut[2] = "now"; add(ln("found.append", ...CUT), s, ...cut(D, B));

      // open the paper again: one cut through several layers is several cuts in the strip
      const L = D.layers, opts = L === 4 ? [2, 4, 5] : [2, 3, 4];
      s.open = true;
      if (fold && L > 1) add(ln("return found"), s, `Open the paper: one cut through ${num(L)} layers is ${num(L)} cuts in the strip. It falls into ${num(L + 1)} pieces${D.w ? `, but ${astray(D)}` : ", and each piece has stickers of only one kind"}.`,
        `Back to the input: ${co(`place &lt; ${D.cut}`)} is one threshold, but its answer changes ${times(L)} as ${co("x")} goes from 1 to ${n}. Without the two layers it could change only once.`,
        { q: { e: "You cut once, straight through all layers. How many pieces do you have when you open the paper?", c: `The last neuron has one threshold. How often does its answer change as ${co("x")} goes from 1 to ${n}?` }, opts: opts.map(v => ({ e: String(v), c: times(v - 1) })), a: opts.indexOf(L + 1), why: { e: `The scissors go through every layer that lies there, and here that's ${num(L)}. ${Cap(num(L))} cuts make ${num(L + 1)} pieces.`, c: `${Cap(num(L))} parts of the input line lie on each other at the threshold, and the answer changes in each of them.` } });

      // what it was all about, or what to change
      const limitE = A.turns > 4 ? `The kind changes ${times(A.turns)} on this strip, and two folds with one cut can deal with four changes at most.` : `Here you can fold only at a sticker, never between two. That way this strip always keeps at least ${num(m)} on the wrong side.`, limitC = A.turns > 4 ? `The kind changes ${times(A.turns)} along ${co("x")}, and two such layers with one threshold can follow four changes at most.` : `With whole numbers for both folds, at least ${num(m)} ${m === 1 ? "stays" : "stay"} wrong on this input.`;
      add(fold && L > 1 ? null : ln("return found"), s,
        !fold ? D.w ? "New numbers twice are no better than new numbers once: the stickers stay in line, and one cut is as good as at the start. Only a fold brings stickers together." : "Here stiff card is good enough: the kind changes only once along the strip, so one cut does it without any fold."
          : !D.w ? A.w ? "It was one straight cut, no better than the first. The folds did the work: they brought the stickers of one kind together." : "One cut would have been enough without the folds, because the kind changes only once. Try a strip where it changes more often."
          : !A.w ? `Without any fold one cut was enough here. The ${B.mixed.length ? "first" : "second"} fold put berries on leaves and spoiled it.`
          : B.mixed.length ? `The first fold put berries on leaves, and no later fold can separate them again. ${m ? limitE : "Press another sticker in the first row."}` : D.mixed.length ? `The second fold put berries on leaves, ${D.w > D.stuck ? "and" : "so"} ${astray(D)}. ${m ? limitE : "Press another pile in the second row, or start with another first fold."}` : `From pile to pile the kind still changes ${times(D.turns)}, so ${astray(D)}. ${m ? limitE : "Press other stickers: which two folds do it?"}`,
        !fold ? D.w ? `Without an activation, two layers are one: ${co(`x - ${sum}`)}. More layers of this kind add numbers to learn, but nothing new that the network can do.` : `One threshold was enough from the start, because the kind changes only once along ${co("x")}. For such data, one linear layer does the job.`
          : !D.w ? A.w ? "The last neuron is as simple as at the start. The two layers before it moved the points so that one threshold is enough, and training a network means finding weights that do this." : "One threshold would have been enough without any layer before it. Try an input where the kind changes more often."
          : !A.w ? `Without any layer before it, one threshold was enough here. Layer ${B.mixed.length ? 1 : 2} gave points of both kinds the same place and spoiled it: more layers aren't always better.`
          : B.mixed.length ? `Layer 1 gave points of both kinds the same place, and no later layer can tell them apart again. ${m ? limitC : "Choose another first fold."}` : D.mixed.length ? `Layer 2 gave points of both kinds the same place, ${D.w > D.stuck ? "and" : "so"} ${num(D.w)} ${D.w === 1 ? "is" : "are"} wrong. ${m ? limitC : "Choose another second fold, or another first one."}` : `The kind still changes ${times(D.turns)}, so one threshold gets ${D.w} wrong. ${m ? limitC : "Which two folds get 0 wrong?"}`);
      return [A, B, D].map(q => [q.w, q.cut]);
    },
    draw(s, { inp, code: C }) {
      const { K, n, fold, z, R } = work(inp), { f1, f2 } = inp, D = R[2], x0 = (W - n * P) / 2 + P / 2, nodes = [], edges = [], X = [x0], f = [f1 - 1, f2];
      const BASE = fold ? [28, 151, 344] : [28, 134, 240], FOOT = BASE.map(y => y + 50), H = FOOT[2] + 17;   // the lowest layer of each row, and the line of words under it
      // each folded row starts under its fold if there is room: the right part of the paper stays where it was
      for (const r of [1, 2]) X[r] = fold ? Math.min(X[r - 1] + f[r - 1] * P, x0 + (n - (R[r].hi - R[r].lo + 1)) * P) : x0;
      const parts = K.map((_, i) => K.slice(0, i + 1).filter((_, j) => j && D.pl[j] < D.cut !== D.pl[j - 1] < D.cut).length), wide = Math.min(10, (W - 10 - n * P) / Math.max(1, D.layers));
      const at = (r, i) => { const q = R[r]; let x = X[r] + (q.pl[i] - q.lo) * P; if (r === 0 && s.open) x += (parts[i] - D.layers / 2) * wide; else if (s.cut[r] === "now" && !q.whole && q.pl[i] >= q.cut) x += GAP; return [x, BASE[r] - q.level[i] * P]; };
      // words and lines. All of them are there at every step, with no length when they aren't needed: if one came or went, the stickers after it would jump and not glide
      const extra = {}, line = (k, a, b, cls, v) => { extra[k] = [a, b, cls, v]; }, word = (k, x, y, v, cls) => line(k, [x - .5, y], [x + .5, y], cls, v), tools = [];

      // where the paper is folded: a mark above the sticker or the pile
      for (const r of [0, 1]) if (!r || s.rows > 2 || s.sign === 1) { const I = K.map((_, i) => i).filter(i => R[r].pl[i] === (r ? f2 : f1)); if (I.length) { const [x] = at(r, I[0]), up = Math.max(...I.map(i => R[r].level[i])); line("fold" + r, [x, BASE[r] - up * P - S / 2], [x, BASE[r] - up * P - S / 2 - 9], "on"); } }
      for (const r of [0, 1, 2]) {
        const q = R[r], now = s.cut[r] === "now", open = r === 0 && s.open;
        if (r >= s.rows) { line("lie" + r, [x0 - P / 2, BASE[r] + S / 2 + 1], [x0 + (n - .5) * P, BASE[r] + S / 2 + 1], "dim"); word("row" + r, W / 2, BASE[r], C ? `after layer ${r}` : fold ? `after the ${r > 1 ? "second" : "first"} fold` : r > 1 ? "with new numbers again" : "with new numbers", "dim"); continue; }
        if (open) { word("say0", W / 2, FOOT[0], C ? D.layers ? `the answer changes ${times(D.layers)}` : "the answer never changes" : !D.layers ? "one piece, no cut" : `${fold ? "opened: " : ""}${num(D.layers + 1)} pieces`); continue; }
        if (!s.cut[r]) continue;
        const none = q.whole && !C, cx = X[r] + (q.cut - q.lo) * P - P / 2 + (q.whole ? -4 : GAP / 2), v = C ? `${q.w} wrong, cut = ${q.cut}` : `best ${none ? "without a " : ""}cut: ${q.w} wrong`, w = v.length * 7.5 + 10;
        if (now && !none) { line("cut" + r, [cx, FOOT[r] - 13], [cx, BASE[r] - Math.max(...q.level) * P - S / 2 - 6], "on"); tools.push({ k: "sc" + r, x: cx, y: FOOT[r], v: "", pic: "scissors", pw: 27 }); }
        const mid = X[r] + (q.hi - q.lo) * P / 2; word("say" + r, none ? Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, mid)) : cx + 17 + w > W ? cx - 17 - w / 2 : cx + 17 + w / 2, FOOT[r], v, now ? "" : "dim");
      }
      // the stickers. A row that isn't there yet hides behind the row before it, so that it glides out from there
      for (const r of [2, 1, 0]) K.forEach((k, i) => {
        const here = r < s.rows, q = here ? r : s.rows - 1, [x, y] = at(q, i), v = here && !R[r].level[i] ? sg(s.sign === r ? z[r][i] : R[r].pl[i], C) : "", open = r === 0 && s.open, tap = !here ? null : r === 0 ? "a" + (i + 1) : r === 1 && fold ? "b" + R[1].pl[i] : null;
        const off = open ? D.off[i] : here && s.cut[r] === "now" ? R[r].off[i] : null, fine = open ? !D.w : !R[r].w && !s.open, cls = off ? "bad" : off === false && fine ? "ok" : here && s.pair.includes(i) && r > s.rows - 3 ? "on" : here && s.sign === r && !z[r][i] ? "seen" : "";
        nodes.push({ k: "s" + r + "-" + i, x, y, cls, ...(C ? { box: true, bw: S, v: here ? k + (i + 1) : "", sub: v } : { pic: k === "B" ? "berries" : "leaf", pw: S, v }), ...(tap ? { tap, lbl: r ? `Second fold at ${C ? "place" : "pile"} ${R[1].pl[i]}` : `${fold ? "First fold at" : "Count from"} ${C ? "x =" : "sticker"} ${i + 1}, a ${kind(k)}` } : {}) });
      });
      for (const k of ["lie1", "row1", "lie2", "row2", "fold0", "fold1", "say0", "say1", "say2", "cut0", "cut1", "cut2"]) { const [a, b, cls, v] = extra[k] || [[W / 2, 9], [W / 2, 9]]; nodes.push({ k: k + "a", x: a[0], y: a[1], hide: true }, { k: k + "b", x: b[0], y: b[1], hide: true }); edges.push({ k, a: k + "a", b: k + "b", cls, v }); }
      nodes.push(...tools);
      const boards = [{ t: "graph", k: "strip", h: H, mw: 470, can: fold ? `Press a ${C ? "point" : "sticker"} to fold there` : C ? "Press a point to count from there" : "Press a sticker to count from there", alt: C ? "The points on the input line and after each layer" : fold ? "The strip: flat, folded once and folded twice" : "The strip, three times, with other numbers", nodes, edges }];

      // details: the numbers of the layer that is at work
      const lay = s.rows > 2 ? 1 : s.rows > 1 || s.sign === 0 ? 0 : -1;
      if (lay >= 0) { const Z = z[lay], from = R[lay].pl, to = R[lay + 1].pl, known = s.rows > lay + 1, v = t => known ? t : "?"; boards.push({ t: "table", k: "nums", more: true, cap: C ? `Layer ${lay + 1}: fold = ${lay ? f2 : f1}` : fold ? `The ${lay ? "second" : "first"} fold, at ${lay ? "pile " + f2 : "sticker " + f1}` : `Round ${lay + 1}: ${lay ? f2 : f1} less`, cols: C ? fold ? ["point", "x", "z", "right", "left", "sum"] : ["point", "x", "z"] : fold ? ["Sticker", "Counted from the fold", "Lands on pile"] : ["Sticker", "New number"],
        rows: K.map((k, i) => ({ k: i, ...(C ? {} : { pic: k === "B" ? "berries" : "leaf" }), cls: s.pair.includes(i) ? "seen" : "", cells: C ? [k + (i + 1), from[i], Z[i], ...(fold ? [v(Math.max(0, Z[i])), v(Math.max(0, -Z[i])), v(to[i])] : [])] : [i + 1, sg(Z[i]), ...(fold ? [v(to[i])] : [])] })) }); }
      // details in the code view: the same program drawn as a network
      if (C) {
        const box = (k, x, y, v, cls) => ({ k, x, y, v, box: true, bw: v.length * 7.4 + 12, cls }), a1 = lay === 0 && !s.cut[1] ? "on" : "", a2 = lay === 1 && !s.cut[2] ? "on" : "", a3 = s.cut[2] ? "on" : "", out = `g < ${D.cut}`;
        const join = L => L.map(([a, b]) => ({ a, b, dir: true })), X0 = y => ({ k: "x", x: 20, y, v: "x", r: 16 });
        boards.push(fold ? { t: "graph", k: "net", more: true, h: 128, mw: 470, cap: "The same as a network: h and g are the sums of the two neurons before them. Weights and biases: 4 in layer 1, 6 in layer 2, 3 in the last neuron", nodes: [X0(64), box("p", 103, 34, `relu(x - ${f1})`, a1), box("q", 103, 94, `relu(${f1} - x)`, a1), box("u", 218, 34, `relu(h - ${f2})`, a2), box("v", 218, 94, `relu(${f2} - h)`, a2), box("o", 320, 64, out, a3)], edges: join([["x", "p"], ["x", "q"], ["p", "u"], ["p", "v"], ["q", "u"], ["q", "v"], ["u", "o"], ["v", "o"]]) }
          : { t: "graph", k: "net", more: true, h: 60, mw: 470, cap: `Without an activation, a layer only takes a number away. Together they are x - ${f1 + f2}`, nodes: [X0(30), box("p", 108, 30, `x - ${f1}`, a1), box("u", 214, 30, `h - ${f2}`, a2), box("o", 318, 30, out, a3)], edges: join([["x", "p"], ["p", "u"], ["u", "o"]]) });
      }
      return boards;
    },
    tap(key, s, inp) { const v = +key.slice(1), n = inp.kinds.length; if (key[0] === "a") return { inp: { ...inp, f1: v, f2: Math.min(inp.f2, last(n, v)) } }; if (key[0] === "b") return { inp: { ...inp, f2: v } }; },
    goals: [
      { n: { e: "Open “Change it” and press “A new strip”. Find two folds that leave nothing on the wrong side", c: "Open “Change it” and press “Another input”. Find two folds that get 0 wrong" }, ok: x => x.end && !stiff(x.inp) && x.inp.kinds === "BBLLLBBBL" && x.result[2][0] === 0, by: { inp: { kinds: "BBLLLBBBL", f1: 4, f2: 3, paper: "fold" } } },
      { n: { e: "Make a strip that one cut separates into five clean pieces, with the first fold outside the middle", c: "Make an input whose kind changes four times and get 0 wrong, with the first fold outside the middle" }, ok: x => x.end && !stiff(x.inp) && x.result[2][0] === 0 && [...x.inp.kinds].filter((k, i, K) => i && k !== K[i - 1]).length === 4 && x.inp.f1 * 2 !== x.inp.kinds.length + 1, by: { inp: { kinds: "LBLLLBLLL", f1: 4, f2: 2, paper: "fold" } } },
      { n: { e: "Take stiff card, with at least three stickers of each kind, and still get nothing on the wrong side", c: "Switch the activation off and still get 0 wrong, with at least three points of each kind" }, ok: x => x.end && stiff(x.inp) && x.result[2][0] === 0 && Math.min(x.inp.kinds.split("B").length, x.inp.kinds.split("L").length) > 3, by: { inp: { kinds: "BBBBLLLLL", f1: 5, f2: 2, paper: "stiff" } } },
    ],
    think: [
      "Ask what a step can change at all. <code>w * x + b</code> moves, stretches or turns the line of points, but two points never meet unless all of them do. Only the activation can bring two far points together and leave the others apart.",
      "For a yes or no question the last layer is simple: one straight cut. So read the layers before it as preparation, and ask after each one: would a single cut be enough now?",
      "XOR has the shape leaf, berry, leaf: the sum of its two inputs is 0, 1 or 2, and only the 1 in the middle counts as true. No single cut separates it, but one fold and one cut do.",
      "A layer can also spoil things. Once it has put a berry and a leaf on the same place, no later layer can tell them apart. More layers help only if training finds good places for the folds.",
    ],
    life: [
      "Paper snowflakes: fold the paper a few times, cut once, and the hole appears many times. Each fold can double the number of layers, and so the number of holes.",
      "A fridge alarm: too warm is bad, and too cold is bad as well. One limit for the temperature can't cover both. Measure how far it is from the right temperature, and one limit is enough: that is one fold.",
      "Programs that recognise faces or handwriting have many layers. Each one rearranges the examples a little, until the last step is easy.",
    ],
    map: [
      ["The number of a sticker on the strip", "<code>x</code>, the input"],
      ["Berry or leaf", "<code>kind</code>, the label of the point"],
      ["Counting from the fold", "<code>z = x - fold</code>, the weighted sum plus bias"],
      ["Folding the paper over", "<code>relu(z) + relu(-z)</code>, two neurons with an activation"],
      ["Stiff card that can't be folded", "a layer that returns <code>z</code>: no activation"],
      ["The single cut", "<code>place &lt; cut</code>, the last neuron"],
      ["Looking for the right folds", "training"],
    ],
    limit: "You choose the folds here, always at a sticker and never between two, and the program tries every cut. A real network starts with random weights, and gradient descent changes all of them a little at a time. Its layers have many inputs, and their weights can also stretch the strip. One ReLU neuron alone doesn't fold: it presses everything on one side onto one place, so this fold takes two of them. On real paper, the sticker at the fold would be bent in half.",
    py: ({ kinds, f1, f2 }) => `network("${kinds}", [${f1}, ${f2}])`,
  });
})();
// ==== ml.logreg ====
// A smoke alarm knows the chance of a fire from an S-curve, but when it should scream is decided by the prices of its two mistakes: a false alarm and a missed fire.
(() => {
  const N = [1, 2, 3, 4, 5, 6, 7, 8, 9], curve = x => 100 / (1 + Math.exp(3.5 - .7 * x)), FIRES = N.map(x => Math.round(curve(x)));   // of 100 evenings with this much smoke, so many were a fire
  const co = t => `<code>${t}</code>`, NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], num = v => NUM[v] || String(v), Cap = t => t[0].toUpperCase() + t.slice(1);
  const n1 = v => String(+v.toFixed(1)), n3 = v => String(+v.toFixed(3)), s_ = v => v === 1 ? "" : "s", gcd = (a, b) => b ? gcd(b, a % b) : a, sum = (L, f) => L.reduce((a, k) => a + f(k), 0);
  const lev = L => L.length === 9 ? "all nine levels" : L.length === 1 ? `level ${L[0]}` : L.length === 2 ? `levels ${L[0]} and ${L[1]}` : `levels ${L[0]} to ${L[L.length - 1]}`;
  const pp = k => co(`p = ${FIRES[k - 1] / 100}`), pro = L => L.length < 3 ? L.map(pp).join(" and ") : L.length === 9 ? `all nine values of ${co("p")}` : `the values of ${co("p")} from ${FIRES[L[0] - 1] / 100} to ${FIRES[L[L.length - 1] - 1] / 100}`;
  const START = { dial: 50, fa: 1, mf: 10 };

  // everything that follows from one input. A level screams when at least dial of its 100 evenings are a fire; L and M: the first level that screams with the learner's dial and with the best one (10: none)
  const work = ({ dial, fa, mf }) => {
    const f = k => FIRES[k - 1], A = k => (100 - f(k)) * fa, S = k => f(k) * mf, first = t => N.find(k => f(k) >= t - 1e-9) || 10, t = 100 * fa / (fa + mf), L = first(dial), M = first(t), g = gcd(fa, mf);
    const fp = l => sum(N.filter(k => k >= l), k => 100 - f(k)), fn = l => sum(N.filter(k => k < l), f), bill = l => fp(l) * fa + fn(l) * mf;
    const wrong = N.filter(k => k >= L ? A(k) > S(k) : S(k) > A(k)), near = wrong.length ? L > M ? wrong[0] : wrong[wrong.length - 1] : 0;   // near: the level closest to the border, where people guess wrong
    return { f, A, S, t, L, M, fp, fn, bill, wrong, near, rest: wrong.filter(k => k !== near), calm: N.filter(k => k < L && !wrong.includes(k)), loud: N.filter(k => k >= L && !wrong.includes(k)), moved: N.filter(k => k < L !== k < M), a: fa / g, m: mf / g };
  };
  const CODE = ({ fa, mf }) => R`from math import exp

cost_fp = ${fa}  # a false alarm
cost_fn = ${mf}  # a missed fire

def sigmoid(z):  # between 0 and 1
    return 1 / (1 + exp(-z))

def chance(smoke):  # the trained model
    z = 0.7 * smoke - 3.5  # w * x + b
    return round(sigmoid(z), 2)

def cost(p, threshold):
    fires = round(100 * p)  # of 100
    scream = (100 - fires) * cost_fp
    silent = fires * cost_fn
    alarm = p >= threshold
    return scream if alarm else silent

def total(threshold, chances):
    costs = 0
    for p in chances:
        costs += cost(p, threshold)
    return costs

def compare(threshold):
    levels = range(1, 10)
    chances = [chance(x) for x in levels]
    mine = total(threshold, chances)
    best = cost_fp / (cost_fp + cost_fn)
    return mine, best, total(best, chances)`;

  PLAY({
    id: "ml.logreg",
    name: { e: "Why does the smoke alarm scream at your toast?", c: "The costs set the threshold, not 0.5" },
    story: { e: "You set the dial of a smoke alarm. Too nervous, and it screams at toast. Too calm, and it sleeps through a fire.", c: "A trained model gives the probability of a fire. Somebody still has to choose the threshold from which that means an alarm." },
    task: { e: "See what the dial costs you, column by column. Then find out where it should stand, and why.", c: "See what the threshold costs, one probability at a time. Then find out where it should be, and why." },
    press: { e: "Press a column: from that much smoke on, the alarm will scream.", c: "Press a column: its probability becomes the threshold." },
    watch: { e: "The two bars under the picture: what would it cost to scream, and what to stay silent?", c: "The two bars under the picture: which is smaller, scream or silent, and which one does the threshold choose?" },
    got: { e: "The smoke only tells how likely a fire is. When to scream depends on the prices of the two mistakes: the worse a missed fire is, the sooner the alarm must scream, even if it is mostly toast.", c: "The model gives a probability, and the costs give the threshold: <code>cost_fp / (cost_fp + cost_fn)</code>. The more a false negative costs, the lower it is. The model itself stays the same." },
    quiz: { q: { e: "From today on, a missed fire costs twice as much as before. What should happen to the dial?", c: "<code>cost_fn</code> doubles. What has to change?" },
      opts: [{ e: "Nothing: smoke means the same as before", c: "The model: it needs new training" }, { e: "It goes up, so that it screams later", c: "Nothing: p stays the same" }, { e: "It goes down, so that it screams sooner", c: "Only the threshold: it goes down" }], a: 2,
      why: { e: "The chance of a fire is the same as before, but to miss one hurts more. So even a smaller chance is now worth a false alarm.", c: "The probabilities are as right as before. Only the point where both decisions cost the same moves: a smaller <code>p</code> is now worth an alarm." } },
    start: START, keep: true,
    inputs: [
      { k: "dial", n: { e: "The dial: scream from so many fires in 100", c: "threshold, in percent" }, t: "range", min: 1, max: 99, step: 1 },
      { k: "fa", n: { e: "A false alarm costs", c: "cost_fp" }, t: "range", min: 1, max: 20, step: 1 },
      { k: "mf", n: { e: "A missed fire costs", c: "cost_fn" }, t: "range", min: 1, max: 20, step: 1 },
    ],
    tries: [
      { n: { e: "Both mistakes cost the same", c: "Equal costs" }, inp: { dial: 50, fa: 1, mf: 1 } },
      { n: { e: "The false alarm is worse, as with spam", c: "A false positive is worse, as with spam" }, inp: { dial: 50, fa: 10, mf: 1 } },
      { n: { e: "A very nervous dial", c: "A very low threshold" }, inp: { dial: 5, fa: 1, mf: 10 } },
      { n: { e: "A missed fire costs 20", c: "A false negative costs 20" }, inp: { dial: 50, fa: 1, mf: 20 } },
    ],
    random(r) {
      const of = L => L[Math.floor(r() * L.length)];
      for (let i = 0; i < 40; i++) { const [fa, mf] = of([[1, 3], [1, 4], [1, 6], [1, 8], [1, 10], [1, 12], [2, 5], [2, 15], [3, 10], [5, 1], [8, 1], [10, 1], [5, 2], [3, 1], [6, 5], [4, 7]]), inp = { dial: of([50, 50, 50, 10, 20, 30, 65, 80, 90]), fa, mf }; if (work(inp).wrong.length) return inp; }
      return { ...START };
    },
    hint: { e: "Look at one column and compare: the toast part times the price of a false alarm, and the fire part times the price of a missed fire. The smaller one is the right choice.", c: "Look at one <code>p</code> and compare <code>(1 - p) * cost_fp</code> with <code>p * cost_fn</code>. The smaller one is the right decision." },
    code: CODE,
    run(inp, add) {
      const w = work(inp), { f, A, S, t, L, M, fp, fn, bill, wrong, near, rest, calm, loud, moved, a, m } = w, { dial, fa, mf } = inp, src = CODE(inp).split("\n"), ln = (...T) => T.map(x => src.findIndex(l => l.includes(x)) + 1), LOOP = ["for p in", "costs += ", "fires = ", "scream = ", "silent = ", "alarm = ", "return scream"];
      const s = { n: 6, curve: 0, dial: 0, by: 0, err: false, at: [], seen: 0, b: "" }, D = dial / 100, T = n1(t), T3 = n3(t / 100), mb = fp(M) + fn(M), mm = fp(L) + fn(L), mine = bill(L), best = bill(M);

      add(ln("chances = [", "z = 0.7"), s, "Each column stands for 100 evenings from old notes about kitchens, all with the same amount of smoke. The lower part was a fire, the upper part only toast.",
        `Each column is one amount of ${co("smoke")}, and the lower part is ${co("p")}, the chance of a fire. The model starts with the score ${co("z")}, which is ${co("w * x + b")}: one more level of smoke adds 0.7.`);

      s.n = 9; s.curve = 2;
      add(ln("return round", "return 1 /"), s, "The more smoke, the more fires. The tops of the lower parts make an S: steep in the middle, flatter at both ends. A straight line (dashed) would soon say that there are more than 100 fires in 100 evenings.",
        `The sigmoid squeezes the score into the range from 0 to 1, and that makes the S. A straight line (dashed), as in linear regression, would soon give a chance below 0 or above 1.`,
        { q: { e: "From level 5 to level 6, the fires go up from 50 to 67. How many will there be at level 9?", c: `From ${co("smoke = 5")} to 6, ${co("p")} goes up from 0.5 to 0.67. What is ${co("p")} at ${co("smoke = 9")}?` }, opts: [{ e: "118: 17 more for each level", c: "1.18: 0.17 more for each level" }, { e: "100: then it is always a fire", c: "1: then a fire is certain" }, { e: "94: each level adds less", c: "0.94: each level adds less" }], a: 2, why: { e: "100 evenings can't hold more than 100 fires, and sometimes even thick smoke is only toast. So the curve gets flatter and flatter.", c: `The score still goes up by 0.7 each time, but the sigmoid never lets ${co("p")} pass 1. The closer it gets, the less a level can add.` } });

      s.curve = 1; s.dial = 1; s.by = 1;
      const from = L > 9 ? "no level has so many, so it never screams" : L === 1 ? "every level has so many, so it always screams" : L === 9 ? "only level 9 has so many" : `that is so from level ${L} on`;
      add(ln("mine = ", "costs = 0"), s, dial === 50 ? "The dial stands at 50: the alarm screams if at least 50 of 100 such evenings are a fire, so from level 5 on. That sounds fair, because there a fire is at least as likely as toast." : `The dial stands at ${dial}: the alarm screams if at least ${dial} of 100 such evenings ${dial === 1 ? "is" : "are"} a fire. Here ${from}.`,
        dial === 50 ? `The threshold is 0.5, and that sounds fair: from ${co("smoke = 5")} on a fire is at least as likely as toast, and there ${co("alarm")} will be True.` : `The threshold is ${D}, so ${co("alarm")} will be True where ${co(`p &gt;= ${D}`)}. ${L > 9 ? "No level reaches that." : L === 1 ? "Every level reaches that." : `That is so from ${co("smoke = " + L)} on.`}`);

      s.err = true; s.b = "price";
      add(ln("for p in", "costs += "), s, L === 1 ? `The coloured parts are mistakes. The alarm never misses a fire, but it screams at all the toast too, and each false alarm costs ${fa}. A missed fire would cost ${mf}.` : L > 9 ? `The coloured parts are mistakes. There is no false alarm, but the alarm sleeps through every fire, and each one costs ${mf}. A false alarm would cost ${fa}.` : `The coloured parts are mistakes: on the left the alarm stays silent at a fire, on the right it screams at toast. You have put ${fa === mf ? `the same price on both: ${fa}` : `a price on both: ${mf} for a missed fire and ${fa} for a false alarm`}.`,
        L === 1 ? `The coloured parts are mistakes: ${co("alarm")} is always True, so all the toast evenings are false positives (FP) and cost ${fa} each. A false negative (FN), a missed fire, would cost ${mf}.` : L > 9 ? `The coloured parts are mistakes: ${co("alarm")} is always False, so all the fires are false negatives (FN) and cost ${mf} each. A false positive (FP) would cost ${fa}.` : `The coloured parts are mistakes: where ${co("alarm")} is True, the toast evenings are false positives (FP) and cost ${fa} each. Where it is False, the fires are false negatives (FN) and cost ${mf} each.`);

      // level by level: the program's loop. Levels with the same answer for the same reason share a step
      s.b = "pair";
      const step = (at, e, c, ask) => { s.at = at; s.seen = at[at.length - 1]; add(ln(...LOOP), s, e, c, ask); };
      if (calm.length) { const a = sum(calm, A), z = sum(calm, S); step(calm, `At ${lev(calm)} the alarm stays silent and misses ${sum(calm, f)} fires, which costs ${z}. To scream would cost ${a > z ? `more, ${a} for all the toast` : "the same"}, so silence is right.`,
        `${Cap(pro(calm))} ${calm.length > 1 ? "are" : "is"} below the threshold, so ${co("cost")} returns ${co("silent")}: ${sum(calm, f)} missed fires cost ${z}. ${co("scream")} would be ${a > z ? a : "the same"}, so that is right.`); }
      const oneAsk = k => { const n = f(k), quiet = { e: n < 50 ? "To stay silent: it is mostly toast" : n > 50 ? "To stay silent, although it is mostly a fire" : "To stay silent", c: n < 50 ? "silent: it is mostly toast" : n > 50 ? "silent, although it is mostly a fire" : "silent" }, noise = { e: n > 50 ? "To scream: it is mostly a fire" : n < 50 ? "To scream, although it is mostly toast" : "To scream", c: n > 50 ? "scream: it is mostly a fire" : n < 50 ? "scream, although it is mostly toast" : "scream" }, o = n > 50 ? [noise, quiet] : [quiet, noise];
        return { q: { e: `At level ${k}, ${n} of 100 evenings are a fire and ${100 - n} are toast. A false alarm costs ${fa}, a missed fire ${mf}. What is cheaper?`, c: `${co(`p = ${n / 100}`)}: ${n} of 100 evenings are a fire. ${co("cost_fp")} is ${fa} and ${co("cost_fn")} is ${mf}. What is smaller?` }, opts: [...o, { e: "Both cost the same", c: "Both are the same" }], a: o.indexOf(A(k) < S(k) ? noise : quiet),
          why: { e: `${100 - n} false alarms cost ${100 - n} × ${fa} = ${A(k)}, and ${n} missed fires cost ${n} × ${mf} = ${S(k)}. So it is cheaper to ${A(k) < S(k) ? "scream" : "stay silent"}${n < 50 === A(k) < S(k) && n !== 50 ? `, although it is mostly ${n < 50 ? "toast" : "a fire"}` : ""}.`, c: `${co(`scream = ${100 - n} * ${fa}`)} is ${A(k)}, and ${co(`silent = ${n} * ${mf}`)} is ${S(k)}. How likely a fire is doesn't decide alone: the price counts as well.` } }; };
      const look = `The dial looks at the chance of a fire, but not at the prices.`, lookC = `${co("p &gt;= threshold")} looks at the probability, but not at the costs.`;
      if (near && L > M) {
        step([near], `The alarm stays silent, because ${f(near)} is less than ${dial}. That costs ${S(near)} for the missed fires, and to scream at the toast would cost only ${A(near)}.`,
          `${co(`p = ${f(near) / 100}`)} is less than ${D}, so ${co("alarm")} is False and ${co("cost")} returns ${co(`silent = ${S(near)}`)}. But ${co("scream")} is only ${A(near)}: that would have been cheaper.`, oneAsk(near));
        if (rest.length) step(rest, `At ${lev(rest)} it is the same, only worse: silence costs ${sum(rest, S)}, and to scream would cost ${sum(rest, A)}. ${look}`, `For ${pro(rest)} it is the same, only worse: ${sum(rest, S)} for silence, and ${sum(rest, A)} would have been enough. ${lookC}`);
      } else if (near) {
        if (rest.length) step(rest, `At ${lev(rest)} the alarm screams, because ${num(dial)} fire${s_(dial)} in 100 evenings ${dial === 1 ? "is" : "are"} enough for this dial. The false alarms cost ${sum(rest, A)}, and to stay silent would cost only ${sum(rest, S)}.`, `For ${pro(rest)}, ${co("alarm")} is True, and the false positives cost ${sum(rest, A)}. But ${co("silent")} is only ${sum(rest, S)}. ${lookC}`);
        step([near], f(near) > 50 ? `Even at level ${near}, where ${f(near)} of 100 evenings are a fire, silence is cheaper: ${S(near)} for the missed fires, not ${A(near)} for the false alarms. ${look}` : `At level ${near} it screams, because ${f(near)} fires in 100 evenings are enough for a dial at ${dial}. That costs ${A(near)} for the false alarms, and to stay silent would cost only ${S(near)}.`,
          `${f(near) > 50 ? "Even for" : "For"} ${co(`p = ${f(near) / 100}`)}, ${co(`silent = ${S(near)}`)} is less than ${co(`scream = ${A(near)}`)}. But ${co("alarm")} is True, because ${f(near) / 100} is at least ${D}: that is the more expensive way.`, oneAsk(near));
      }
      if (loud.length) { const a = sum(loud, A), z = sum(loud, S); step(loud, `${loud.length === 9 ? "At all nine levels" : loud.length === 1 ? "At level 9" : `From level ${loud[0]} on`} it screams, and that is right: the false alarms cost ${a}, and the missed fires would cost ${z}.`,
        `${loud.length === 9 ? "For every " + co("p") : loud.length === 1 ? "For " + co("p = 0.94") : `From ${co(`p = ${f(loud[0]) / 100}`)} on`} ${co("alarm")} is True, and that is right: ${sum(loud, k => 100 - f(k))} false positives cost ${a}, and the false negatives would cost ${z}.`); }

      s.at = []; s.b = "bill";
      const parts = C => [fp(L) ? `${fp(L) * fa} for ${C ? fp(L) + " " : ""}false ${C ? "positives" : "alarms"}` : "", fn(L) ? `${fn(L) * mf} for ${C ? fn(L) + " false negatives" : "missed fires"}` : ""].filter(Boolean).join(" and "), sumUp = C => fp(L) && fn(L) ? `: ${parts(C)}` : `, all of it for ${C ? fp(L) ? fp(L) + " false positives" : fn(L) + " false negatives" : fp(L) ? "false alarms" : "missed fires"}`, loss = mine - best;
      add(ln("return costs"), s, `All 900 evenings together cost ${mine}${sumUp()}. ${loss ? `At ${lev(wrong)} the alarm took the more expensive way, and that is ${loss} too much.` : "Every column took the cheaper way, so no other dial can do better."}`,
        `${co("total")} returns ${mine}${sumUp(true)}. ${loss ? `For ${pro(wrong)} the threshold chose the more expensive way, and that is ${loss} too much.` : `Every ${co("p")} got the cheaper decision, so no other threshold can do better.`}`);

      // where both choices cost the same
      s.dial = 2; s.b = "even";
      const opt = Math.abs(t - 50) >= 12 ? [Math.min(t, 100 - t), 50, Math.max(t, 100 - t)] : [t - 25, t, t + 25], sure = Math.round(t) === t ? "" : "about ", tenth = Math.abs(t * 10 - Math.round(t * 10)) < 1e-9 ? "" : "about ";
      add(ln("best = "), s, a === m ? "Both mistakes cost the same, so the border lies where a fire is exactly as likely as toast. That is 50 fires in 100 evenings: there the dial belongs."
        : `${Cap(num(a))} missed fire${s_(a)} cost${a === 1 ? "s" : ""} as much as ${num(m)} false alarm${s_(m)}, so at ${num(a)} fire${s_(a)} for ${num(m)} toast evening${s_(m)} both choices cost the same. That is ${num(a)} evening${s_(a)} in ${num(a + m)}, or ${tenth}${T} in 100: there the dial belongs.`,
        a === m ? `With equal costs, the border lies where a fire is exactly as likely as toast: ${co(`${fa} / (${fa} + ${mf})`)}, that is 0.5. Below it silence is cheaper, above it the alarm.`
        : `At ${a} fire${s_(a)} for ${m} toast evening${s_(m)}, both choices cost the same: ${a} * ${mf} and ${m} * ${fa}. So the best threshold is ${co(`${fa} / (${fa} + ${mf})`)}, ${tenth || "that is "}${T3}: below it silence is cheaper, above it the alarm.`,
        { q: { e: "The dial belongs where both choices cost the same. At how many fires in 100 evenings is that?", c: `The threshold belongs where both decisions cost the same. Which ${co("p")} is that?` }, opts: opt.map(v => ({ e: `At ${v === 50 ? "" : sure}${Math.round(v)}`, c: `${v === 50 ? "" : sure}${n3(Math.round(v) / 100)}` })), a: opt.findIndex(v => Math.abs(v - t) < 1e-9),
          why: { e: a === m ? "With equal prices only the number of mistakes counts. So scream when a fire is at least as likely as toast." : `A missed fire costs ${mf}, a false alarm ${fa}. So ${num(a)} fire${s_(a)} for ${num(m)} toast evening${s_(m)} is the border, and that is ${num(a)} evening${s_(a)} in ${num(a + m)}.`, c: `At the border both decisions cost the same: ${co(`(1 - p) * ${fa} = p * ${mf}`)}. That is true for ${co(`p = ${fa} / ${fa + mf}`)}.` } });

      const down = M < L, dFp = Math.abs(fp(M) - fp(L)), dFn = Math.abs(fn(M) - fn(L)), more = mb > mm, one = moved.length === 1;
      const extreme = M === 1 ? `At these prices it should scream at any smoke: even ${100 - f(1)} false alarms are cheaper than ${f(1)} missed fires.` : M > 9 ? `At these prices an alarm that never screams is the cheapest: even ${f(9)} missed fires cost less than ${100 - f(9)} false alarms.` : "", extremeC = M === 1 ? `This threshold lies below every ${co("p")}: at these costs it is best always to give an alarm.` : M > 9 ? `This threshold lies above every ${co("p")}: at these costs it is best never to give an alarm.` : "";
      s.by = 2;
      if (moved.length) {
        s.at = moved; s.b = "pair";
        add(ln("return mine", ...LOOP), s, `The dial goes ${down ? "down" : "up"} from ${dial} to ${T}, so ${lev(moved)} change${one ? "s" : ""} sides and ${down ? `scream${one ? "s" : ""}` : `stay${one ? "s" : ""} silent`}. That brings ${down ? `${dFp} more false alarms, but ${dFn} fewer missed fires` : `${dFn} more missed fires, but ${dFp} fewer false alarms`}.`,
          `${co("total")} runs again with the same ${co("chances")}: only the threshold is new, not the model. For ${pro(moved)} the decision changes: ${down ? `${dFp} more false positives, but ${dFn} fewer false negatives` : `${dFn} more false negatives, but ${dFp} fewer false positives`}.`);
      }
      s.at = moved; s.b = "two";
      if (!loss) add(moved.length ? ln("return costs") : ln("return mine", ...LOOP, "return costs"), s, `${t === dial ? "The dial stands there already" : moved.length ? "Both dials cost the same" : `The dial goes from ${dial} to ${T}, but no column ends between the two, and nothing changes`}: with these prices ${dial} is ${t === dial ? "the right place" : "as good as the best place"}. ${extreme || "Change a price, and the same dial can be wrong."}`,
        `${t === dial ? "This is the threshold you had already" : moved.length ? "Both thresholds cost the same" : `No ${co("p")} lies between ${D} and ${T3}, so every decision stays the same`}: with these costs ${D} is ${t === dial ? "right" : "as good as the best one"}. ${extremeC || `Change ${co("cost_fp")} or ${co("cost_fn")}, and the same threshold can be wrong.`}`);
      else add(ln("return costs"), s, `The bill is now ${best} instead of ${mine}${more ? `, although the alarm makes ${mb} mistakes instead of ${mm}` : mb < mm ? `, and there are fewer mistakes as well` : ""}. ${extreme || (more ? "A dial at 50 makes the fewest mistakes, but the best dial makes the cheapest ones." : "The smoke tells the chance of a fire, but the prices tell where the dial belongs.")}`,
        `The best threshold costs ${best} instead of ${mine}${more ? `, although it makes ${mb} mistakes instead of ${mm}` : mb < mm ? ", and it makes fewer mistakes as well" : ""}. ${extremeC || (more ? "A threshold of 0.5 gives the best accuracy, the fewest mistakes, but with these costs it isn't the cheapest." : "The model gives the probability, but the costs give the threshold.")}`,
        more ? { q: { e: `With the new dial the alarm makes ${mb} mistakes in 900 evenings, and with yours only ${mm}. Which bill is smaller?`, c: `The best threshold gives ${mb} mistakes in 900 evenings, and yours only ${mm}. Which cost is smaller?` }, opts: [{ e: "Mine: fewer mistakes cost less", c: "Mine: fewer mistakes cost less" }, { e: "The new one, although it makes more mistakes", c: "The best one, although it makes more mistakes" }, { e: "Both are the same", c: "Both are the same" }], a: 1, why: { e: `Most of the new mistakes are ${down ? "false alarms" : "missed fires"}, and those are the cheap ones here. It isn't the number of mistakes that counts, but what they cost.`, c: `Most of the new mistakes are false ${down ? "positives" : "negatives"}, and those are the cheap ones here. Accuracy counts mistakes, the bill counts what they cost.` } } : null);
      return [mine, fa / (fa + mf), best];
    },
    draw(s, { inp, code: C }) {
      const w = work(inp), { f, A, S, t, L, M, fp, fn, bill, a, m } = w, { dial, fa, mf } = inp, CW = 34, LEFT = 38, PY = 1.7, x0 = .5 - LEFT / CW, x1 = x0 + 346 / CW, HEAD = 28, FOOT = 42, y0 = -FOOT / PY, y1 = 100 + HEAD / PY, px = v => v / PY, from = s.by === 2 ? M : L, side = .5 - LEFT / 2 / CW, shapes = [];
      const box = (k, a, b, x, more) => shapes.push({ s: "poly", k, pts: [[x - .46, a], [x + .46, a], [x + .46, b], [x - .46, b]], ...more }), text = (k, x, y, v, cls) => shapes.push({ s: "text", k, x, y, v, cls });
      for (const k of N) box("tap" + k, y0, y1, k, { fill: "transparent", line: "transparent", tap: "c" + k, lbl: C ? `smoke = ${k}, p = ${f(k) / 100}: make this the threshold` : `Smoke at level ${k}: scream from here on` });
      for (const k of N) {
        const n = f(k), here = k <= s.n, loud = s.by && k >= from;
        if (!here) box("top" + k, 0, 100, k, { cls: "dim" });
        else { box("top" + k, n, 100, k, s.err && loud ? { fill: "var(--p2)" } : {}); box("low" + k, 0, n, k, { fill: s.err && !loud ? "var(--bad)" : "var(--acline)" }); }
        if (loud) shapes.push({ s: "pic", k: "bell" + k, pic: "bell", r: 22, x: k, y: 100 + px(15) });
        text("lev" + k, k, -px(14), String(k)); text("num" + k, k, -px(31), !here ? "?" : C ? String(n / 100) : String(n));
      }
      text("levT", side, -px(14), C ? "smoke" : "Smoke"); text("numT", side, -px(31), C ? "p" : "Fires");
      if (s.curve) { const pts = []; for (let x = .54; x <= 9.47; x += .2) pts.push([x, curve(x)]); shapes.push({ s: "poly", k: "curve", pts, open: true, line: "var(--ac)", cls: "on" }); }
      if (s.curve === 2) shapes.push({ s: "arrow", k: "straight", a: [5 - 50 / 17.5, 0], b: [5 + 62 / 17.5, 112], cls: "wait" });
      // the dial: a line across all columns. While the best place is only worked out, both are named, and the dial moves there one step later
      const lines = [["mine", dial, C ? String(dial / 100) : String(dial)], ...(s.dial === 2 && n1(t) !== String(dial) ? [["best", t, C ? n3(t / 100) : n1(t)]] : [])], now = lines[lines.length - 1][1], both = s.by === 1 && lines.length > 1;
      // what the two parts of a column are: a drawing in the first and in the last column, where no line runs through it
      const free = (lo, hi, want) => { let y = want; for (let d = 0; d < 100; d++) { y = want + (d % 2 ? -1 : 1) * Math.ceil(d / 2); if (y - 18.5 > lo && y + 8 < hi && lines.every(l => l[1] < y - 19 || l[1] > y + 8.5)) return y; } return want; };
      shapes.push({ s: "pic", k: "toast", pic: "toaster", r: 24, x: 1, y: free(f(1) + 4, 100, 80), v: "toast" }, { s: "pic", k: "fire", pic: "fire", r: 24, x: s.n, y: free(0, f(s.n) - 4, 34), v: "fire" });
      if (s.at.length) { const p = s.at[0] - .48, q = s.at[s.at.length - 1] + .48; shapes.push({ s: "poly", k: "now", pts: [[p, 0], [q, 0], [q, 100], [p, 100]], fill: "transparent", line: "var(--ac)", cls: "on" }); }
      if (both) {
        const gap = Math.abs(t - dial), d = t > dial ? 1 : -1;
        [[-d, "dial", C ? "yours" : "Dial", "on"], [d, "goal", C ? "best" : "Best", "ok"]].forEach(([up, key, word, cls], i) => {
          const [k, v, label] = lines[i], y = v + Math.max(0, 9 - gap) * (Math.min(dial, t) < 6 ? +(up > 0) : up / 2), z = y + (gap > 18 || up > 0 ? px(15) : -px(15));
          shapes.push({ s: "line", k, a: [.5, v], b: [9.5, v], cls, ...(i ? {} : { line: "var(--ink)" }) }); text("at" + k, side, y, label); if (z > 0) text(key, side, z, word);
        });
      } else lines.forEach(([k, v, label], i) => { const old = i < lines.length - 1; shapes.push({ s: "line", k, a: [.5, v], b: [9.5, v], line: old || !s.dial ? "var(--mute)" : "var(--ink)", cls: old ? "dim" : s.dial ? "on" : "" }); if (!old || v > now + 18 || v < now - 9) text("at" + k, side, v, label, old ? "dim" : ""); });
      if (!both) text("dial", side, now + px(15), C ? "p >=" : "Dial");
      const boards = [{ t: "scene", k: "cols", h: 14 + HEAD + FOOT + 100 * PY, x: [x0, x1], y: [y0, y1], mw: 470, can: C ? "Press a column: its p is the threshold" : "Press a column: scream from there on", cap: C ? s.err ? "p for each amount of smoke. Coloured: mistakes" : "p for each amount of smoke" : s.err ? "100 evenings in each column. Coloured: mistakes" : "100 evenings in each column", alt: C ? "The probability of a fire for nine amounts of smoke, and the threshold" : "Nine columns, one for each amount of smoke: fires below, toast above", shapes }];
      const x = C ? "*" : "×", bar = (n, q, price, cls) => ({ n, v: q * price, show: `${q} ${x} ${price} = ${q * price}`, cls });
      if (s.b === "price") boards.push({ t: "bars", k: "bars", cap: "What one mistake costs", items: [{ n: C ? "cost_fp" : "False alarm", v: fa }, { n: C ? "cost_fn" : "Missed fire", v: mf }] });
      if (s.b === "pair") { const q = sum(s.at, k => 100 - f(k)), z = sum(s.at, f), loud = s.at[0] >= from, good = loud ? q * fa <= z * mf : z * mf <= q * fa; boards.push({ t: "bars", k: "bars", cap: `${C ? s.at.length > 1 ? `smoke = ${s.at[0]} ${s.at.length > 2 ? "to" : "and"} ${s.at[s.at.length - 1]}` : `smoke = ${s.at[0]}, p = ${f(s.at[0]) / 100}` : Cap(lev(s.at))}: ${s.at.length}00 evenings`, items: [bar(C ? "scream" : "Scream", q, fa, loud ? good ? "ok" : "bad" : ""), bar(C ? "silent" : "Silent", z, mf, loud ? "" : good ? "ok" : "bad")] }); }
      if (s.b === "bill") boards.push({ t: "bars", k: "bars", cap: C ? `costs = ${bill(L)}` : `The bill: ${bill(L)}`, items: [bar(C ? "FP" : "False alarms", fp(L), fa), bar(C ? "FN" : "Missed fires", fn(L), mf)] });
      if (s.b === "even") boards.push({ t: "bars", k: "bars", cap: `${Cap(num(a))} fire${s_(a)} for ${num(m)} toast evening${s_(m)}: both cost the same`, items: [bar(C ? "scream" : "Scream", m, fa), bar(C ? "silent" : "Silent", a, mf)] });
      if (s.b === "two") boards.push({ t: "table", k: "two", cap: t === dial ? "For 900 evenings" : C ? "Both thresholds, for 900 evenings" : "Both dials, for 900 evenings", cols: C ? ["threshold", "FP", "FN", "mistakes", "cost"] : ["Dial", "False alarms", "Missed", "Mistakes", "Bill"], rows: [["mine", dial / 100, L], ["best", t / 100, M]].slice(t === dial ? 1 : 0).map(([k, v, l]) => ({ k, cls: k === "best" ? "ok" : bill(L) > bill(M) ? "bad" : "ok", cells: [(t === dial ? "" : k === "best" ? "best: " : "yours: ") + (C ? n3(v) : n1(100 * v)), fp(l), fn(l), fp(l) + fn(l), bill(l)] })) });
      // details: the numbers of all levels, as far as the program has got, and what a weight of 0.7 does to the odds
      boards.push({ t: "table", k: "odds", more: true, cap: (C ? "One more level adds 0.7 to z and about doubles the odds, p / (1 - p)" : "One more level about doubles the number of fires for one toast evening") + (s.seen ? C ? ". Marked: scream is cheaper" : ". Marked: to scream is cheaper" : ""), cols: [...(C ? ["smoke", "z", "odds"] : ["Smoke", "Fires for 1 toast"]), ...(s.seen ? C ? ["scream", "silent"] : ["Scream", "Silent"] : [])],
        rows: N.slice(0, s.n).map(k => { const o = f(k) / (100 - f(k)), known = k <= s.seen; return { k, cls: known && A(k) < S(k) ? "seen" : "", cells: [k, ...(C ? [n1(.7 * k - 3.5), +o.toFixed(o < 10 ? 2 : 1)] : [o < .9 ? "1/" + Math.round(1 / o) : Math.round(o)]), ...(s.seen ? known ? [A(k), S(k)] : ["", ""] : [])] }; }) });
      return boards;
    },
    tap: (key, s, inp) => ({ inp: { ...inp, dial: FIRES[+key.slice(1) - 1] } }),
    goals: [
      { n: { e: "Leave the dial at 50 and find two different prices for which no other dial is better", c: "Keep the threshold at 0.5 and find two different costs for which no other threshold is better" }, ok: x => x.end && x.inp.dial === 50 && x.inp.fa !== x.inp.mf && x.result[0] === x.result[2], by: { inp: { dial: 50, fa: 2, mf: 3 } } },
      { n: { e: "Find prices for which the best dial lets the alarm scream at level 8, but not yet at level 7", c: "Find costs whose best threshold gives an alarm at smoke = 8, but not yet at smoke = 7" }, ok: x => x.end && work(x.inp).M === 8, by: { inp: { dial: 50, fa: 5, mf: 1 } } },
      { n: { e: "Let your alarm make 450 mistakes, the most that any dial makes here, and still have the lowest bill", c: "Get 450 mistakes, the most that any threshold makes here, and still the lowest cost of all thresholds" }, ok: x => { const w = work(x.inp); return x.end && w.fp(w.L) + w.fn(w.L) === 450 && x.result[0] === x.result[2]; }, by: { inp: { dial: 5, fa: 1, mf: 20 } } },
    ],
    think: [
      "Keep two questions apart: how likely is it, and what does each mistake cost? The model answers the first one, and whoever pays for the mistakes answers the second. If the costs change, only the threshold moves.",
      "Work out the expected cost of one single case. An alarm costs <code>(1 - p) * cost_fp</code> on average, and silence costs <code>p * cost_fn</code>. The threshold lies where both are equal.",
      "A spam filter turns it round: a good mail in the spam folder is worse than one more advert in the inbox. So it should be very sure before it calls a mail spam, and its threshold lies above 0.5.",
      "When fires are rare, the probabilities are small almost everywhere, and a threshold of 0.5 would hardly ever give an alarm. The model can still be right: take the threshold from the costs, and small probabilities count too.",
    ],
    life: [
      "The forecast says 30 percent rain. You take the umbrella if you wear your best shoes, and you leave it at home if you are going for a swim. The chance is the same, but the price of getting wet isn't.",
      "An automatic door opens even for people who only walk past. An open door costs little, and one that stays closed in front of somebody costs more.",
      "Your phone sometimes doesn't know your own face. To let a stranger in would be worse than to ask you once more, so it has to be very sure.",
    ],
    map: [
      ["The amount of smoke", "<code>smoke</code>, the feature x"],
      ["Fire or only toast", "the label, 1 or 0"],
      ["So many of 100 such evenings were a fire", "<code>p</code>, the sigmoid of <code>w * x + b</code>"],
      ["The dial", "<code>threshold</code>"],
      ["It screams at toast", "a false positive, <code>cost_fp</code>"],
      ["It stays silent at a fire", "a false negative, <code>cost_fn</code>"],
      ["The bill", "<code>costs</code>, the sum over all decisions"],
    ],
    limit: "The evenings and both prices are invented: for a real fire you would set a far higher price. Every amount of smoke comes equally often here, and a right decision costs nothing. The numbers 0.7 and -3.5 are given: training finds them from old evenings. The rule for the threshold needs probabilities that are right: if the model says 0.2, about 20 of 100 such cases must really be a fire. And a simple smoke alarm doesn't calculate a chance. It screams from a fixed amount of smoke on, but somebody had to choose that amount for the same reasons.",
    py: ({ dial }) => `compare(${dial / 100})`,
  });
})();
// ==== ml.backprop ====
// Backpropagation: after the fuse of a night market has blown, one walk back from the fuse hangs a tag on every number (how much power 1 less here saves), and the learner tests the tags.
(() => {
  const co = t => `<code>${t}</code>`, num = (v, w) => `${v} ${w}${v === 1 ? "" : "s"}`, n = (v, w) => v ? num(v, w) : `no ${w}s`, times = v => v === 1 ? "once" : v === 2 ? "twice" : v + " times", gr = k => co(`grad["${k}"]`);
  const STEPS = [["h1", "x", "w1"], ["h2", "x", "w2"], ["y", "h1", "w3"], ["y", "h2", "w4"]], KEYS = ["x", "w1", "w2", "w3", "w4"], LOW = { x: 1, w1: 0, w2: 0, w3: 1, w4: 1 };   // LOW: nothing can be pressed below this
  const NAME = { x: "stalls", w1: "lamps per stall", w2: "ovens per stall", w3: "units per lamp", w4: "units per oven" }, BEHIND = { w4: "y", h2: "w4", w3: "y", h1: "w3", w2: "h2", x: "w1", w1: "h1", y: "side" };
  const FIRST = { x: 3, w1: 4, w2: 1, w3: 2, w4: 5, target: 30, rule: "add" };
  const forward = v => { v.h1 = v.h2 = v.y = 0; for (const [out, from, w] of STEPS) v[out] += v[from] * v[w]; return v; };
  const backward = (v, rule) => { const g = { x: 0, w1: 0, w2: 0, w3: 0, w4: 0, h1: 0, h2: 0, y: 1 }; for (const [out, from, w] of STEPS.slice().reverse()) { g[w] += g[out] * v[from]; g[from] = (rule === "add" ? g[from] : 0) + g[out] * v[w]; } return g; };
  const need = v => v.x * (v.w1 * v.w3 + v.w2 * v.w4);
  const five = v => Object.fromEntries(KEYS.map(k => [k, v[k]])), isOld = s => !!s.snap && KEYS.some(k => s.snap[k] !== s.v[k]);
  const canDrop = (v, k) => v[k] > (LOW[k] || 0);   // is "1 less" possible here? If not, the tag speaks of "1 more"
  const hang = (s, k, from) => { s.tags[k] = { from: from || BEHIND[k], id: ++s.n }; };

  // why a tag that was hung earlier doesn't fit any more: what it was worked out from has changed since
  const since = (k, was, v) => {
    const a = forward({ ...was }), word = (x, y, what, verb) => x === y ? "" : verb ? `${what} ${verb} ${!y ? "nothing" : y < x ? "less" : "more"} now` : !y ? `there are no ${what} any more` : `there are ${y < x ? "fewer" : "more"} ${what} now`;
    const E = { w3: [word(a.h1, v.h1, "lamps")], w4: [word(a.h2, v.h2, "ovens")], w1: [word(a.x, v.x, "stalls"), word(a.w3, v.w3, "a lamp", "needs")], w2: [word(a.x, v.x, "stalls"), word(a.w4, v.w4, "an oven", "needs")], x: [word(a.y / a.x, v.y / v.x, "a stall", "needs")] }[k];
    const e = E.filter(Boolean).join(" and ");
    return e ? { e, c: { w3: "h1 has changed", w4: "h2 has changed", w1: "x or w3 has changed", w2: "x or w4 has changed", x: "a weight has changed" }[k] } : null;
  };

  const FORWARD = [6, 7, 8, 7, 8, 7, 8, 7, 8, 7, 9], ROUND = [14, 15, 16, 17];
  function act(s, k, add, inp) {
    const T = inp.target, v = s.v;
    if (k === "back") {
      if (!isOld(s)) return;
      s.g = backward(v, inp.rule); s.snap = five(v); s.walks++; s.on = []; s.test = null; for (const q in s.g) hang(s, q); s.out.push(KEYS.map(q => s.g[q]));
      const right = backward(v, "add"), zero = KEYS.filter(q => !right[q]), lost = inp.rule === "over" && v.w2 > 0;   // a 0 that only comes from writing over isn't a real 0
      return add([12, 13, ...ROUND, ...ROUND, ...ROUND, ...ROUND, 14, 18], s, `You walk back from the fuse once more, and every tag is new. After a change you can't trust the old ones, so each change needs a new walk.${lost ? " But at the stalls you have written over the part from the ovens again." : ""}${zero.length ? ` The tag at "${NAME[zero[0]]}" says 0: this number changes nothing now.` : ""}`,
        `${co("backward")} starts with every gradient at 0 and fills them again. Training is this loop: forward, backward, a small change, and again.${lost ? ` But ${co("=")} has thrown away one part of ${gr("x")} again.` : ""}${zero.length ? ` ${gr(zero[0])} is 0: right now this value has no effect on the loss.` : ""}`);
    }
    if (k === "undo") {
      if (!s.hist.length) return;
      const q = s.hist.pop(); v[q]++; forward(v); s.runs++; s.fwd++; s.presses--; s.on = [q]; s.test = null; s.out.push(v.y - T);
      const fits = !isOld(s), wrong = inp.rule === "over" && v.w2 > 0, UNDO = { x: `The stall comes back: ${v.x} again.`, w1: `Every stall gets its lamp back: ${v.w1} each.`, w2: `Every stall gets its oven back: ${v.w2} each.`, w3: `The old bulbs come back: a lamp needs ${n(v.w3, "unit")} again.`, w4: `Every oven is turned up again, to ${n(v.w4, "unit")}.` };
      return add(FORWARD, s, `${UNDO[q]} The fuse gets ${n(v.y, "unit")}.${fits ? ` Everything is as it was when you worked out the tags, so ${wrong ? "none of them is old now" : "they fit again"}.` : ""}`, `${co(q)} is ${v[q]} again, and ${co("forward")} gives y = ${v.y}.${fits ? ` The gradients were computed for exactly these values, so ${wrong ? "none of them is out of date now" : "they are right again"}.` : ""}`);
    }
    if (!(k in LOW) || !canDrop(v, k)) return;
    const old = isOld(s), said = s.g[k], before = v.y, was = s.snap; v[k]--; forward(v);
    const real = before - v.y, loss = v.y - T, right = said === real, gone = inp.rule === "over" && k === "x" && was.w2 > 0 && v.w2 > 0;   // gone: the part from the ovens was written over, and it counts
    const moved = since(k, was, v), why = right ? null : gone ? { e: `you wrote over the part from the ovens${moved ? `, and ${moved.e}` : ""}`, c: `= threw away the part from h2${moved ? `, and ${moved.c}` : ""}` } : moved || { e: "other numbers have changed", c: "other values have changed" };
    s.hist.push(k); s.presses++; s.runs++; s.fwd += 2; s.tested[k] = [said, real]; s.test = { k, real, right, id: ++s.n }; s.on = [k]; s.out.push(real); s.caught = s.caught || !right && old && !gone;
    const DO = { x: `One stall goes home, ${v.x} ${v.x === 1 ? "is" : "are"} left.`, w1: `Every stall takes one lamp down${v.w1 ? `: ${v.w1} each` : ". There are none left"}.`, w2: `Every stall switches one oven off${v.w2 ? `: ${v.w2} each` : ". There are none left"}.`, w3: `Weaker bulbs: a lamp needs ${n(v.w3, "unit")}.`, w4: `Every oven is turned down to ${n(v.w4, "unit")}.` };
    let Q = null;
    if (!right && old && !gone && !s.asked) { s.asked = true; Q = { q: { e: `The tag at "${NAME[k]}" says ${said}, but you worked it out before the last change. What does 1 less really save now?`, c: `${k} is lowered by 1. Its gradient says ${said}, but that was computed before the last change. What does nudge return?` }, opts: [{ e: `${said}: a tag stays right`, c: `${said}: a gradient stays right` }, { e: `${real}: ${why.e}`, c: `${real}: ${why.c}` }], a: 1, why: { e: "A tag is worked out from other numbers. When one of those changes, the tag is out of date.", c: "A gradient is only right for the values it was computed with. That's why every training step runs backward again." } }; }
    add([21, ...FORWARD, 22, 23, ...FORWARD], s,
      `${DO[k]} The fuse ${real ? `gets ${n(v.y, "unit")} now, so that saves ${real}` : `still gets ${n(v.y, "unit")}${right ? `, because there ${k === "w4" ? "are no ovens" : k === "w3" ? "are no lamps" : "is nothing at the stalls"}` : ""}`}. ${right ? old ? `The tag was old, but its ${said} still fits.` : `The tag said ${said}: <b>right</b>.` : `The tag said ${said}: <b>wrong</b>, because ${why.e}.`} ${loss > 0 ? `It's still dark: ${loss} too many.` : before > T ? `<b>${v.h1 ? "And there is light!" : "Now the fuse holds."}</b>${loss ? ` ${-loss} to spare.` : " Not one unit too many, not one too few."}` : "The fuse holds."}`,
      `${co(`nudge(value, "${k}")`)} makes ${co(k)} ${v[k]} and runs ${co("forward")} again: y ${real ? `falls by ${real}, to ${v.y}` : `stays at ${v.y}`}. ${right ? `${gr(k)} said ${said}, so it's right${old ? ", though it was computed before the last change" : ""}.` : `${gr(k)} said ${said}: <b>wrong</b>, because ${why.c}.`} The loss is ${loss}.`, Q);
  }

  PLAY({
    id: "ml.backprop",
    name: v => ({ e: need(v) > v.target ? "The lights are out. Which number should go down?" : "What does each number do to the fuse?", c: "One backward pass, a gradient for every weight" }),
    aim: { e: "See how one walk back tells you how much every number matters for the result.", c: "See how one backward pass gives the gradient of every weight." },
    link: { e: "The numbers are the weights, the power that's too much is the loss. A tag says what 1 less changes: that's a gradient. Hanging the tags from the end back is backpropagation.", c: "A gradient says how much the loss changes for each 1 that a value changes. Backpropagation finds all of them in one pass, from the loss back to the input." },
    story: { e: "A night market. Every stall has lamps and ovens, and all their power goes through one fuse. Too much, and the lights go out.", c: "A tiny network: input x, hidden values h1 and h2, output y, four weights. How does each one change the loss?" },
    task: ({ rule, w2 }) => rule === "add" ? { e: "Find out for every number: if it were 1 smaller, how much power would that save?", c: "Work out the gradient of every value, from y back to x." } : w2 ? { e: "On the way back, one tag gets written over. Find out which tag is wrong: press numbers to test them.", c: "One gradient gets overwritten. Find out which one is wrong now: press values to check them." } : { e: "On the way back, one tag gets written over. Is it wrong now? Press numbers to test the tags.", c: "One gradient gets overwritten. Is it wrong now? Press values to check the gradients." },
    press: { e: "Press a number to make it 1 smaller. Then you see how much power that really saves.", c: "Press x or a weight to make it 1 smaller and run forward again." },
    watch: { e: "On the way back: when do you multiply two numbers, and when do you add them?", c: "Which two numbers are multiplied at each step back, and what happens to <code>x</code>, which is used twice." },
    got: ({ rule, w2 }) => rule === "add" || !w2 ? { e: "One walk back from the fuse gave every number its tag. Along one way you multiply. Where two ways meet, you add. Trying out the numbers one by one would take a new test for each.", c: "One backward pass gave every gradient: the gradient of the result, times the other factor. Where a value is used twice, both parts are added. No weight needed a forward pass of its own." } : { e: "One walk back gave every number a tag. But two ways lead to the stalls, and you kept only the last number, so that tag is wrong. Where two ways meet, you have to add.", c: "One backward pass gave every gradient. But <code>x</code> is used twice, and <code>=</code> kept only the last part. Gradients of a value that is used several times must be added: <code>+=</code>." },
    quiz: { q: { e: "The next market has a thousand numbers like these. How often must you walk back to have a tag on all of them?", c: "A network has 10 million weights. How many backward passes give you the gradient of every one?" },
      opts: [{ e: "Once for each number", c: "One for each weight" }, { e: "Once, for all of them", c: "One, for all of them" }, { e: "Once for each stall", c: "One for each layer" }], a: 1,
      why: { e: "One walk passes every number, and each tag is worked out from the one before it. Only trying out takes one go for each number.", c: "Each gradient is worked out from the one after it, so one pass covers them all. It costs about as much as one or two forward passes." } },
    start: FIRST, keep: true,
    inputs: [
      { k: "rule", n: { e: "Two ways meet at the stalls", c: "The second gradient of x" }, t: "pick", opts: [["add", { e: "Add both", c: "grad +=" }], ["over", { e: "Write over the first", c: "grad =" }]] },
      { k: "x", n: { e: "Stalls", c: "x" }, t: "range", min: 1, max: 5 },
      { k: "w1", n: { e: "Lamps per stall", c: "w1" }, t: "range", min: 0, max: 6 },
      { k: "w2", n: { e: "Ovens per stall", c: "w2" }, t: "range", min: 0, max: 3 },
      { k: "w3", n: { e: "Units per lamp", c: "w3" }, t: "range", min: 1, max: 4 },
      { k: "w4", n: { e: "Units per oven", c: "w4" }, t: "range", min: 1, max: 9 },
      { k: "target", n: { e: "The fuse can carry", c: "TARGET" }, t: "range", min: 5, max: 60 },
    ],
    check: v => v.w1 || v.w2 ? "" : "Give every stall at least one lamp or one oven.",
    turn: { inp: { x: 2, w1: 1, w2: 2, w3: 3, w4: 5, target: 20, rule: "add" }, e: "A smaller market: 2 ovens in each stall, but only 1 lamp. Where does 1 less save the most now?", c: "Other weights. Which one has the biggest gradient this time?" },
    tries: [
      { n: { e: "Write over a tag", c: "The bug: = instead of +=" }, inp: { ...FIRST, rule: "over" } },
      { n: { e: "Stalls without ovens", c: "w2 = 0: a gradient of 0" }, inp: { ...FIRST, w2: 0, target: 20 } },
      { n: { e: "One stall, many ovens", c: "x = 1" }, inp: { x: 1, w1: 2, w2: 3, w3: 3, w4: 8, target: 26, rule: "add" } },
    ],
    random(r) {
      const to = (a, b) => a + Math.floor(r() * (b - a + 1)), v = { x: to(2, 4), w1: to(2, 5), w2: r() < .15 ? 0 : to(1, 2), w3: to(1, 3), w4: to(4, 8) }, a = { ...v }, p = to(0, 4), q = (p + to(1, 4)) % 5;
      for (const k of [KEYS[p], KEYS[q]]) if (canDrop(a, k)) a[k]--;   // two presses can reach exactly what the fuse takes
      return { ...v, target: Math.max(5, Math.min(60, forward(a).y)), rule: r() < .15 ? "over" : "add" };
    },
    hint: { e: "Read the tags before you press. Together, two of them can be exactly as much as is too much.", c: "Read the gradients before you press: together, two of them can be exactly the loss." },
    code: v => `value = dict(x=${v.x}, w1=${v.w1}, w2=${v.w2}, w3=${v.w3}, w4=${v.w4}); TARGET = ${v.target}
STEPS = [("h1", "x", "w1"), ("h2", "x", "w2"),
         ("y", "h1", "w3"), ("y", "h2", "w4")]

def forward(value):
    value.update(h1=0, h2=0, y=0)
    for out, start, w in STEPS:
        value[out] += value[start] * value[w]
    return value["y"] - TARGET         # the loss

def backward(value):
    grad = dict.fromkeys(value, 0)
    grad["y"] = 1     # y down by 1: loss down by 1
    for out, start, w in reversed(STEPS):
        g = grad[out]            # known already
        grad[w] += g * value[start]
        ${v.rule === "add" ? "grad[start] += g * value[w]" : "grad[start] = g * value[w]     # bug"}
    return grad

def nudge(value, name):   # check one gradient
    before = forward(value)
    value[name] -= 1
    return before - forward(value)`,
    run(inp, add) {
      const { x, w1, w2, w3, w4, target: T, rule } = inp, v = { x, w1, w2, w3, w4, h1: null, h2: null, y: null }, over = rule === "over", viaOvens = w2 * w4, viaLamps = w1 * w3, sum = viaOvens + viaLamps;
      const s = { v, g: {}, tags: {}, snap: null, on: [], way: [], flow: null, n: 0, runs: 0, fwd: 0, walks: 0, tested: {}, test: null, presses: 0, hist: [], caught: false, asked: false, done: false, out: [] };
      const less = k => canDrop(v, k) ? "less" : "more", saves = (k, t) => canDrop(v, k) ? `saves ${n(t, "unit")}` : `needs ${n(t, "unit")} more`;
      add(null, s, `${x === 1 ? "1 stall. It has" : `${x} stalls. Each has`} ${n(w1, "lamp")} and ${n(w2, "oven")}. A lamp needs ${n(w3, "unit")} of power, an oven needs ${w4}. The fuse can carry ${T} units. Is that enough?`, `${co("x")} is the input, ${co("w1")} to ${co("w4")} are the weights. First the forward pass works out ${co("h1")}, ${co("h2")} and ${co("y")}. The loss is how far ${co("y")} is above ${co("TARGET")}.`);
      v.h1 = x * w1; v.h2 = x * w2; s.on = ["h1", "h2"]; s.way = ["x-w1", "w1-h1", "x-w2", "w2-h2"];
      add([6, 7, 8, 7, 8], s, `First go down to the fuse and add up. In all, there are ${x} × ${w1} = ${num(v.h1, "lamp")} and ${x} × ${w2} = ${num(v.h2, "oven")}. Remember both numbers: you need them again on the way back.`, `${co(`h1 = x * w1 = ${v.h1}`)} and ${co(`h2 = x * w2 = ${v.h2}`)}. The forward pass keeps them in ${co("value")}, because the backward pass needs them again.`);
      v.y = v.h1 * w3; s.on = ["y"]; s.way = ["h1-w3", "w3-y"]; s.flow = { a: "w3", v: "+" + v.y, id: ++s.n };
      add([7, 8], s, v.h1 ? `${v.h1 === 1 ? "The lamp needs" : `The ${v.h1} lamps need`} ${v.h1} × ${w3} = ${n(v.y, "unit")}, and that goes through the fuse.${v.y > T ? " That alone is too much." : ""}` : "There are no lamps, so nothing goes through the fuse for them.", `${co(`h1 * w3 = ${v.h1} * ${w3} = ${v.y}`)} goes into ${co("y")}. More is still to come.`);
      v.y += v.h2 * w4; const y = v.y, loss = y - T; s.runs = s.fwd = 1; s.full = true; s.way = ["h2-w4", "w4-y"]; s.flow = { a: "w4", v: "+" + v.h2 * w4, id: ++s.n };
      add([7, 8, 7, 9], s, `${v.h2 ? `${v.h2 === 1 ? "The oven needs" : `The ${v.h2} ovens need`} ${v.h2} × ${w4} = ${v.h2 * w4} more. Together that's ${y} units` : `There are no ovens, so it stays at ${n(y, "unit")}`}, and the fuse can carry ${T}. ${loss > 0 ? `That's ${loss} too many. <b>Click, the lights go out.</b>` : `<b>The fuse holds</b>${loss ? `, with ${-loss} to spare` : ", but only just"}.`}`,
        `${co(`h2 * w4 = ${v.h2} * ${w4} = ${v.h2 * w4}`)} is added, so ${co("y")} is ${y}. The loss is ${y} - ${T} = ${loss}.`);
      s.g.y = 1; hang(s, "y"); s.on = ["y"]; s.way = []; s.flow = null;
      add([12, 13], s, "Which number should go down? Hang a tag on each one. It says how much power is saved if this number gets 1 smaller. Begin at the fuse, because there it's easy: 1 unit less saves 1 unit. So its tag says 1.", `Now backward. ${co('grad["y"] = 1')}: if y falls by 1, the loss falls by 1. That's what a gradient says: how much the loss changes for each 1 that this value changes.`,
        { q: { e: "You want to know for every number how much power is saved if it gets 1 smaller. Where do you begin?", c: "You want the gradient of every value. Where does the program begin?" }, opts: [{ e: "At the stalls, where it all begins", c: "At x, where it all begins" }, { e: "At the fuse, where the answer is clear", c: "At y, where the answer is clear" }, { e: "At the biggest number", c: "At the biggest weight" }], a: 1,
          why: { e: "At the fuse, 1 unit less saves 1 unit. From there you go back, and each answer helps with the next one.", c: "At the end the gradient is known: 1. Every other gradient can be worked out from the one after it." } });
      s.g.w4 = v.h2; s.g.h2 = w4; hang(s, "w4"); hang(s, "h2"); s.on = ["w4", "h2"]; s.way = ["h2-w4", "w4-y"];
      add(ROUND, s, `Go one step back, to the ovens. An oven needs ${n(w4, "unit")}, so 1 oven ${less("h2")} ${saves("h2", w4)}. And if every oven needed 1 unit ${less("w4")}? ${v.h2 ? `There ${v.h2 === 1 ? "is 1 oven" : `are ${v.h2} ovens`}, so that ${saves("w4", v.h2)}.` : "There are no ovens, so that changes nothing: 0."}`, `${gr("w4")} is 1 * h2 = ${v.h2}, and ${gr("h2")} is 1 * w4 = ${w4}. In a product, each factor gets the <b>other</b> one, times the gradient of the result.`,
        { q: { e: `There ${v.h1 === 1 ? "is" : "are"} ${n(v.h1, "lamp")} and ${n(v.h2, "oven")}. An oven needs ${n(w4, "unit")}, a lamp ${w3}. Which change saves more power?`, c: `w4 is ${w4} and w3 is ${w3}. Which of these two weights has the bigger gradient?` }, opts: [{ e: "1 unit less for every oven", c: "w4" }, { e: "1 unit less for every lamp", c: "w3" }, { e: "Both save the same", c: "Both have the same" }], a: v.h1 > v.h2 ? 1 : v.h1 < v.h2 ? 0 : 2,
          why: { e: `1 unit less counts once for each of them: ${times(v.h1)} for the lamps, ${times(v.h2)} for the ovens. How much one of them needs plays no part.`, c: `The gradient of a weight is the value it's multiplied with: h1 = ${v.h1} for w3, h2 = ${v.h2} for w4. Its own size plays no part.` } });
      s.g.w3 = v.h1; s.g.h1 = w3; hang(s, "w3"); hang(s, "h1"); s.on = ["w3", "h1"]; s.way = ["h1-w3", "w3-y"];
      add(ROUND, s, `Now the lamps, in the same way. 1 lamp ${less("h1")} ${saves("h1", w3)}. ${v.h1 ? `And if every lamp needed 1 unit ${less("w3")}? That counts ${times(v.h1)}, so it ${saves("w3", v.h1)}.` : "There are none, so 1 unit more or less for every lamp changes nothing: 0."}`, `The same rule: ${gr("w3")} is 1 * h1 = ${v.h1}, and ${gr("h1")} is 1 * w3 = ${w3}. A weight has a big gradient when a big value goes through it, however small the weight itself is.`);
      s.g.w2 = w4 * x; s.g.x = viaOvens; hang(s, "w2"); hang(s, "x", "w2"); s.on = ["w2", "x"]; s.way = ["x-w2", "w2-h2"];
      add(ROUND, s, `From the ovens back to the stalls. The ovens have their tag already: ${w4} for each oven. 1 oven ${less("w2")} per stall is ${n(x, "oven")} ${less("w2")}, so multiply: ${x} × ${w4} = ${x * w4}. ${w2 ? `1 stall ${less("x")} is ${n(w2, "oven")} ${less("x")}: ${w2} × ${w4} = ${viaOvens}.` : `A stall has no ovens, so on this way 1 stall ${less("x")} changes nothing: 0.`}`, `Only ${gr("h2")} = ${w4} is needed, not the rest of the way to y. Times x it gives ${gr("w2")} = ${w4 * x}, times w2 it gives ${gr("x")} = ${viaOvens}. That's the chain rule.`);
      s.g.w1 = w3 * x; s.g.x = over ? viaLamps : sum; hang(s, "w1"); hang(s, "x", "w1"); s.on = ["w1", "x"]; s.way = ["x-w1", "w1-h1"];
      add(ROUND, s, `From the lamps back to the stalls. 1 lamp ${less("w1")} per stall: ${x} × ${w3} = ${x * w3}. 1 stall ${less("x")} ${w1 ? `is also ${n(w1, "lamp")} ${less("x")}: ${w1} × ${w3} = ${viaLamps}` : "changes nothing here, because it has no lamps: 0"}. ${over ? `You write ${viaLamps} over the ${viaOvens}${viaOvens ? ", and <b>the part from the ovens is gone</b>" : ""}.` : viaOvens && viaLamps ? `Two ways meet at the stalls, and both count, so add: ${viaOvens} + ${viaLamps} = <b>${sum}</b>.` : `Together with the ${viaOvens} from the ovens, that's ${sum}.`}`,
        `${gr("w1")} is ${w3} * ${x} = ${w3 * x}. ${co("x")} was used twice, so a second part arrives: ${w3} * ${w1} = ${viaLamps}. ${over ? `But ${co("=")} puts it in place of the ${viaOvens}${viaOvens ? ". <b>The part from h2 is lost</b>" : ""}.` : `${co("+=")} adds it: ${viaOvens} + ${viaLamps} = <b>${sum}</b>.`}`,
        viaOvens && viaLamps && !over ? { q: { e: `Through the ovens, 1 stall ${less("x")} changes ${viaOvens} units. Through the lamps, it changes ${viaLamps}. What should the tag at the stalls say?`, c: `grad["x"] is ${viaOvens} so far, from h2. From h1 comes ${viaLamps}. What is the gradient of x?` }, opts: [{ e: `${viaLamps}: only the newer number counts`, c: `${viaLamps}: the newer part counts` }, { e: `${sum}: both numbers count`, c: `${sum}: both parts count` }, { e: `${viaOvens}: it was there first`, c: `${viaOvens}: that part was there before` }], a: 1, why: { e: "A stall has ovens and lamps, and both need power. So both ways count, and you add them.", c: "A change of x reaches the loss through h1 and through h2. The two effects add up." } } : null);
      s.on = []; s.way = []; s.snap = five(v); s.walks = 1; s.done = true; const g = s.g, top = Math.max(...KEYS.map(k => g[k])), best = KEYS.filter(k => g[k] === top); s.out.push(loss, KEYS.map(k => g[k]));
      const ask = over ? viaOvens ? 1 : 2 : 0;
      add([14, 18], s, `<b>One walk back, and every number has its tag.</b> ${[`${best.length < 2 ? `The biggest tag is ${top}, at "${NAME[best[0]]}". ${canDrop(v, best[0]) ? "So that's where 1 less saves the most" : "So that number changes the power the most"}` : best.length < 3 ? `The biggest tags are at ${best.map(k => `"${NAME[k]}"`).join(" and ")}: ${top} each. Those two change the power the most` : `The biggest tag says ${top}, and ${["three", "four", "all five"][best.length - 3]} numbers have it`}. You didn't have to try out a single number.`, "But you wrote over one of them. Which tag is wrong now? Press a number to make it 1 smaller, and see what that really saves.", "You wrote over a 0, so nothing was lost this time. Press a number to test its tag."][ask]}`,
        `<b>One backward pass, all the gradients.</b> ${[`The biggest: ${best.map(k => co(k)).join(", ")}, with ${top}. Now check them: press`, "But one of them was overwritten. Which one is wrong now? Press", "A 0 was overwritten, so nothing was lost this time. Check it: press"][ask]} a value to make it 1 smaller, and ${co("nudge")} measures what really happens. That's gradient checking.`);
      return s.out;
    },
    acts: s => [{ k: "back", n: { e: "Walk back again", c: "backward again" }, ic: "back", off: !isOld(s) }, { k: "undo", n: { e: "Put the last one back", c: "Undo the last change" }, ic: "reset", off: !s.hist.length }],
    act, tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const v = s.v, T = inp.target, old = isOld(s), loss = v.y - T, q = x => x === null ? "?" : x, P = { x: [180, 30], w1: [84, 94], w2: [276, 94], h1: [44, 166], h2: [316, 166], w3: [84, 238], w4: [276, 238], y: [180, 306] };
      const tag = k => C ? `grad ${s.g[k]}` : canDrop(v, k) ? `1 less: ${s.g[k] ? "−" : ""}${s.g[k]}` : `1 more: ${s.g[k] ? "+" : ""}${s.g[k]}`;
      const E = { x: n(v.x, "stall"), w1: `${num(v.w1, "lamp")} per stall`, w2: `${num(v.w2, "oven")} per stall`, h1: v.h1 === null ? "lamps" : n(v.h1, "lamp"), h2: v.h2 === null ? "ovens" : n(v.h2, "oven"), w3: `${num(v.w3, "unit")} per lamp`, w4: `${num(v.w4, "unit")} per oven`, y: v.y === null ? `fuse: ${T}` : `fuse: ${v.y} of ${T}` };
      const PIC = { x: "shop", h1: "lamp", h2: "oven", y: "switch" }, side = k => k === "h2" ? "left" : "right", nodes = [], msgs = [];
      for (const k in P) {
        const [x, y] = P[k], w = k[0] === "w", hung = s.g[k] !== undefined, stale = hung && old && !(s.test && s.test.k === k), can = s.done && k in LOW && canDrop(v, k);
        const extra = stale ? C ? `old: ${s.g[k]}` : `old tag: ${s.g[k]}` : hung && !C && !w && k !== "y" ? "\u00a0" : "";   // the space keeps the name above its tag
        const state = k !== "y" || !s.full ? "" : C ? `loss ${loss}` : loss > 0 ? `${loss} too many` : loss ? `${-loss} to spare` : "just right";
        nodes.push({ k, x, y, v: C ? `${k} = ${q(v[k])}` : E[k], sub: state || extra, cls: k === "y" && s.full ? loss > 0 ? "bad" : "ok" : s.on.includes(k) ? "on" : "", ...(can ? { tap: k, lbl: `${C ? `${k} = ${v[k]}` : k === "x" ? n(v.x, "stall") : `${v[k]} ${NAME[k]}`}${hung ? `, ${stale ? "old tag " + s.g[k] : tag(k)}` : ""}. Make it 1 smaller` } : {}), ...(w || C ? { box: true, bw: w ? C ? 104 : 116 : 78 } : { pic: PIC[k], pw: 46, lab: side(k) }) });
        // a tag flies in from the thing behind it and then hangs here; the invisible point makes it stop at the right place
        const shown = s.test && s.test.k === k ? { v: `${C ? "measured" : "really"} ${C || !s.test.real ? "" : "−"}${s.test.real}`, cls: s.test.right ? "ok" : "bad", from: BEHIND[k], id: s.test.id } : hung && !old ? { v: tag(k), ...s.tags[k] } : null;
        if (!shown) continue;
        const wide = shown.v.length * 6.8 + 14, D = k === "y" ? [x - (C ? 39 : 23) - 8 - wide / 2, y] : w || C ? [x, y + 22] : [x + (side(k) === "left" ? -1 : 1) * (27 + wide / 2), y + 14], A = shown.from === "side" ? [D[0] - 60, D[1]] : P[shown.from], d = Math.hypot(A[0] - D[0], A[1] - D[1]) || 1;
        nodes.push({ k: "at-" + k, x: D[0] - (A[0] - D[0]) / d * 13, y: D[1] - (A[1] - D[1]) / d * 13, hide: true }); if (shown.from === "side") nodes.push({ k: "side", x: A[0], y: A[1], hide: true });
        msgs.push({ k: `${k}-${shown.id}`, a: shown.from, b: "at-" + k, v: shown.v, cls: shown.cls });
      }
      if (s.flow) msgs.push({ k: "f" + s.flow.id, a: s.flow.a, b: "y", v: s.flow.v, stop: .5 });
      const edges = STEPS.flatMap(([out, from, w]) => [[from, w], [w, out]]).map(([a, b]) => ({ a, b, k: a + "-" + b, cls: s.way.includes(a + "-" + b) ? "on" : "" })), look = s.g.y !== undefined;
      return [
        { t: "graph", h: 338, mw: 460, cap: C ? look ? "grad: loss change for a change of 1 here" : "The network" : look ? "The tags: how much power 1 less saves here" : "The market and its fuse", can: C ? "Press x or a weight to make it 1 smaller" : "Press a number to make it 1 smaller", alt: C ? "The network with its values and gradients" : "Stalls, lamps, ovens and the fuse, with their tags", nodes, edges, msgs },
        { t: "table", more: true, cap: C ? "Gradient check" : "The tags, tested", cols: C ? ["name", "value", "grad", "measured"] : ["What", "Now", "Tag", "Really"], rows: KEYS.map(k => ({ k, cells: [C ? k : NAME[k], v[k], s.g[k] === undefined ? "" : s.g[k], s.tested[k] ? s.tested[k][0] === s.tested[k][1] ? String(s.tested[k][1]) : `${s.tested[k][1]}, not ${s.tested[k][0]}` : ""], cls: s.on.includes(k) ? "on" : s.tested[k] && s.tested[k][0] !== s.tested[k][1] ? "bad" : "" })) },
        { t: "vars", more: true, items: C ? [["forward passes", s.fwd], ["backward passes", s.walks]] : [["Switched on", s.runs], ["Walked back", s.walks]] },
      ];
    },
    goals: [
      { n: { e: "Bring the power down to exactly what the fuse can carry, with only two presses", c: "Get the loss to exactly 0 with only two presses" }, ok: x => x.end && x.s.presses === 2 && x.s.v.y === x.inp.target, by: { acts: ["w1", "w4"] },
        hint: { e: "How many units are too many? Look for two tags that add up to that.", c: "Look for two gradients that add up to the loss." }, how: { e: "9 units are too many. 1 lamp less per stall saves 6, and 1 unit less per oven saves 3. Together that's 9, so the fuse gets exactly 30.", c: "The loss is 9. grad[\"w1\"] is 6 and grad[\"w4\"] is 3, so lowering each of them by 1 takes off exactly 9." } },
      { n: { e: "Press two numbers, one after the other, so that the second tag turns out wrong", c: "Catch an old gradient: press two values in a row so that the second gradient is wrong" }, ok: x => x.s.caught, by: { acts: ["w1", "w3"] },
        hint: { e: "A tag was worked out from other numbers. What if one of those changes first?", c: "A gradient was computed from other values. Change one of those first." }, how: { e: "First every stall takes a lamp down: 9 lamps instead of 12. But the tag at \"units per lamp\" still counts 12 lamps. So it says 12, and really it's 9.", c: "w1 goes down first, so h1 falls from 12 to 9. But the gradient of w3 was computed with h1 = 12, so it's out of date." } },
      { n: { e: "Find a number that no longer matters: walk back again, and its new tag says 0", c: "Run backward again so that one of the new gradients is 0" }, ok: x => x.acts.includes("back") && !isOld(x.s) && KEYS.some(k => x.s.g[k] === 0), by: { acts: ["w2", "back"] },
        hint: { e: "How much does it matter what an oven needs if there are no ovens?", c: "When is the value that a weight is multiplied with 0?" }, how: { e: "It switches off the last oven in every stall and walks back again. With no ovens, it doesn't matter how much an oven needs, so that tag says 0.", c: "w2 goes to 0, so h2 is 0. The gradient of w4 is h2, so after the next backward pass it's 0 as well." } },
    ],
    think: ["Begin where the answer is clear: at the end. Then go back one step at a time, and use what you have just found out.", "<b>Along one way you multiply. Where two ways meet, you add.</b> That's all of it.", "Don't ask how big a number is. Ask how often it counts, and what comes after it.", "Not sure about a tag? Change that one number a little and measure. If the two don't agree, the tag is old or the walk back has a mistake."],
    life: ["Something costs too much? Start at the total and ask what 1 less of each part would save. Then go into the parts of the parts.", "PyTorch and JAX do this walk for you. You write only the forward pass, and they remember every step of it.", "Walk back to the input instead of the weights, and you learn which dots of a photo change the network's answer the most."],
    map: [["Adding up all the power, up to the fuse", "The forward pass"], ["Lamps per stall, units per lamp and so on", "The weights <code>w1</code> to <code>w4</code>"], ["The number of lamps and of ovens", "The hidden values <code>h1</code> and <code>h2</code>, kept for the way back"], ["Units too many for the fuse", "The loss"], ["One walk back from the fuse", "The backward pass"], ["A tag: how much 1 less here saves", "A gradient, <code>grad[name]</code>"], ["Two ways meet at the stalls: add", "<code>grad[start] += …</code>"], ["1 less, and switch on again", "Gradient checking, <code>nudge</code>"]],
    limit: "Here one whole step changes the fuse by exactly what a new tag says, because there is only × and +, and no number is multiplied by itself. In a real network, activations such as ReLU or tanh bend the values, so a gradient is only right for a tiny change, and a gradient check uses tiny steps too. Training changes the weights, but not the input: here you can press the stalls as well. A real loss usually can't go below 0, for example the squared error. The units are made up, and a real fuse doesn't blow at one exact number.",
    py: (inp, acts) => `keys, hist = ["x", "w1", "w2", "w3", "w4"], []
out = [forward(value)]
grad = backward(value); out.append([grad[k] for k in keys])
for k in ${JSON.stringify(acts)}:
    if k == "back":
        grad = backward(value); out.append([grad[q] for q in keys])
    elif k == "undo":
        value[hist.pop()] += 1; out.append(forward(value))
    else:
        hist.append(k); out.append(nudge(value, k))
RESULT = out`,
    out: R => R.steps[R.steps.length - 1].s.out,
  });
})();
