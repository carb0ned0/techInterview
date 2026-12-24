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
  const near0 = (H, w) => H.top.some(t => Math.abs(w - t) < .5);
  // what kind of walk was it? decided from the numbers of this run
  function verdict(H, path) {
    const last = path[path.length - 1], n = path.length - 1, m = valley(H, last), d0 = Math.abs(path[0] - m), d = Math.abs(last - m), over = path.slice(1).filter((w, i) => between(H.low, path[i], w) !== undefined).length;
    if (!n) return H.top.includes(last) ? "top" : Math.abs(H.g(last)) < .01 && d < .2 ? "still" : "top";
    if (out(last)) return "away";
    if (near0(H, last) && Math.abs(H.g(last)) < .01) return "ontop";
    if (d <= .5 && (d <= d0 / 2 || Math.abs(H.g(last)) < .01)) return over * 2 >= n && n > 2 ? "zigzag" : "good";
    if (between(H.low, path[n - 1], last) !== undefined || over * 2 >= n) return "bounce";
    return "slow";
  }
  PLAY({
    id: "ml.gd",
    name: { e: "Down the hill in thick fog", c: "Gradient descent on one weight" },
    story: { e: "You want to reach the lowest point, but the fog is so thick that you see nothing. You can only feel which way the ground slopes under your feet. So you feel, take a step downhill, and feel again.", c: "The hill is the loss, your place is the weight <code>w</code>. Each round moves <code>w</code> against the slope: <code>w = w - lr * g</code>. The learning rate <code>lr</code> decides how far." },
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
        const what = gone ? "That is so far that you leave the picture." : hop ? `You step right over the hilltop, to the other valley's side. Height: ${em(h)}.` : `${over ? "You step over the lowest point to the other side, and the" : "The"} height ${same ? `stays at about ${em(h)}` : `${h < h0 ? "falls" : "rises"} from ${em(h0)} to ${em(h)}`}.`;
        add(split ? [11, 13, 14] : [9, 10, 5, 11, 13, 14], S(g, from), `${split ? "" : `Steepness ${pos(g)}, falling to the ${side(g)}. `}A step of ${num(lr)} × ${pos(g)} = ${pos(lr * g)} to the ${side(g)} brings you to ${eh(w)}. ${what}`,
          `${split ? "" : code("g = " + num(g)) + ". "}${code(`w = ${here(from)} - ${num(lr)} * ${g < 0 ? "(" + num(g) + ")" : num(g)} = ${here(w)}`)}. ${gone ? "That is outside −2 to 8." : `The loss ${same ? "stays at" : h < h0 ? "falls to" : "grows to"} ${num(h)}${hop ? ", past the top between the two minima" : over ? ", past the minimum" : ""}.`}`, ask);
        if (gone) break;
      }
      const V = verdict(H, path), n = path.length - 1, m = valley(H, w), d = pos(w - m), two = hill === "two", h = H.f(w), small = two && m === 0;
      const where = !two ? "" : small ? " But this is the smaller valley. The deeper one is at 6, and your feet can't tell you that." : " It is also the deeper of the two valleys.", whereC = !two ? "" : small ? ` It is a <b>local</b> minimum: at w = 6 the loss is ${num(H.f(6))}.` : " It is the global minimum.";
      const moves = path.slice(1).map((x, i) => Math.abs(x - path[i])), long = Math.max(...moves), hopped = two && path.slice(1).some((x, i) => between(H.top, path[i], x) !== undefined);
      const first = n ? pos(moves[0]) : "0", lastMove = n ? pos(moves[n - 1]) : "0", shrank = n > 1 && moves[n - 1] < long / 2, flatStart = two && n && near0(H, path[0]) && Math.abs(H.g(path[0])) < .5, closer = n && Math.abs(w - m) < Math.abs(path[0] - valley(H, path[0])) * .99;
      const over1 = hopped ? " On the way, one long step took you over the hilltop." : "";
      const E = {
        top: ["You are exactly on top of a hill. The ground is <b>flat here too</b>, so you feel no way down and stay. A small push to either side would get you going.", `${code("g")} is 0, so the loop stops at once. Slope 0 doesn't always mean a minimum: this is a maximum. Start at 2.6 or 2.8 and it gets away.`],
        ontop: [`By chance your step ends almost exactly on the hilltop. The ground is <b>flat there too</b>, so you stop, high above both valleys. Flat ground alone doesn't prove that you are at the bottom.`, `${code("g")} is below 0.01, so the loop stops, but this is close to a <b>maximum</b>, at loss ${num(h)}. A slope near 0 doesn't prove that it is a minimum.`],
        still: [`The ground is flat, so you don't move: you already stand at the bottom of a valley.${where}`, `${code("g")} is 0 already, so ${code("path")} holds only the start.${whereC}`],
        away: [`<b>The steps are too big.</b> After ${steps(n)} you are out of the picture. ${n > 1 ? `The first step was ${first} long, the last one ${lastMove}: each jump lands on steeper ground, and that makes the next one longer.` : `One step of ${first} was enough to throw you out.`}`, `<b>lr = ${num(lr)} is too big here.</b> ${n > 1 ? `The moves went from ${first} to ${lastMove}` : `One move of ${first} left the range`}, so the program stops. Without that check the loss would soon be huge: this is how training ends in ${code("nan")}.`],
        bounce: [`<b>The steps are too big.</b> After ${steps(n)} you still jump from one side to the other, ${d} away from the lowest point${closer ? "" : " and no closer than at the start"}. A smaller step size gets you down sooner.`, `<b>lr = ${num(lr)} is too big here.</b> ${code("w")} keeps jumping over the minimum, and after ${steps(n)} it is still ${d} away. The loss is ${num(h)}.`],
        slow: [`<b>The steps are too small.</b> After ${steps(n)} you are still ${d} away from the lowest point, at height ${em(h)}. ${flatStart ? "Near the hilltop the ground is almost flat, and that makes them even shorter." : "You are going the right way, but it takes very long."}`, `<b>lr = ${num(lr)} is too small here.</b> After ${steps(n)} ${code("w")} is still ${d} away from the minimum, and the loss is ${num(h)}. ${flatStart ? "The slope near a maximum is almost 0, and that makes the moves even shorter." : "It works, but wastes time."}`],
        good: [`<b>A good step size.</b> ${flat ? `The ground is flat after ${steps(n)}` : `After ${steps(n)} you are only ${d} away from the lowest point`}${n < 2 ? ", because that step was exactly long enough" : shrank ? `. The longest step was ${pos(long)}, the last one only ${lastMove}: steps shrink by themselves on flatter ground` : ""}.${over1}${where}`, `<b>lr = ${num(lr)} works well here.</b> ${flat ? `The slope is below 0.01 after ${steps(n)}` : `After ${steps(n)} ${code("w")} is ${d} from the minimum`}, at loss ${num(h)}.${whereC}`],
        zigzag: [`<b>You get there, but in zigzag.</b> Many steps went over the lowest point, but the jumps got shorter. After ${steps(n)} you are ${d === "0" ? "almost exactly there" : d + " away"}.${hopped ? over1 : " A smaller step size would go straight down."}${where}`, `<b>lr = ${num(lr)} converges, but overshoots.</b> ${code("w")} changes sides around the minimum and the error shrinks each time. After ${steps(n)} it is ${d} away.${whereC}`],
      }[V];
      const lines = gone ? [15, 16, 17] : flat ? [9, 10, 5, 11, 12, 17] : [9, 17];
      const ask = n && !flat && (V === "away" || V === "bounce" || (V === "slow" && !path.slice(1).some((x, i) => between(H.low, path[i], x) !== undefined || between(H.top, path[i], x) !== undefined))) ? { q: { e: "Look at the walk so far. What would help most?", c: "Look at the path. How should lr change?" }, opts: [{ e: "A smaller step size", c: "Smaller lr" }, { e: "A bigger step size", c: "Bigger lr" }, { e: "More steps of the same size", c: "Same lr, more steps" }], a: V === "slow" ? 1 : 0, why: V === "slow" ? { e: "The walk goes the right way all the time, only in tiny steps. More of them would also work, but longer ones save time.", c: "Every move goes the right way and none jumps over the minimum, so there is room for a bigger lr." } : { e: V === "bounce" && closer ? "The steps jump over the lowest point and lose most of their length by coming back. Shorter ones get there sooner." : "The steps jump over the lowest point and bring you no closer. More of them would only mean more jumping.", c: "The moves are longer than the distance to the minimum, so they overshoot. " + (V === "bounce" && closer ? "More steps would get there in the end, but slowly." : "More steps don't cure that.") } } : null;
      add(lines, Object.assign(S(flat ? old : null, flat ? w : null), { end: V }), E[0], E[1], ask);
      return path;
    },
    draw(s, { inp, code }) {
      const H = HILL[inp.hill], h = 236, sx = 316 / (HI - LO), sy = (h - 34) / (H.y[1] - H.y[0]), curve = []; for (let i = 0; i <= 80; i++) { const x = LO + (HI - LO) * i / 80; curve.push([x, H.f(x)]); }
      const fl = s.g !== null && s.at !== null, dx = fl ? 40 / Math.hypot(sx, s.g * sy) : 0, off = out(s.w), bx = off ? (s.w < LO ? LO + .3 : HI - .3) : s.w, P = s.path;
      const good = ["good", "zigzag", "still"].includes(s.end), cls = off || s.end === "bounce" || s.end === "slow" ? "bad" : good ? "ok" : "on";
      return [
        { t: "plot", h, x: [LO, HI], y: H.y, xt: [-2, 0, 2, 4, 6, 8], yt: H.yt, cap: code ? "loss(w). Press to choose the first w" : "You can't see this hill in the fog. Press it to start elsewhere", alt: code ? "The loss curve and the path of w" : "The hill, the walker and the path so far", xn: code ? "w" : "place", tap: true,
          lines: [{ pts: curve }, ...(P.length > 1 ? [{ pts: P.map(x => [x, H.f(x)]), cls: "seen" }] : [{ pts: [[s.w, H.f(s.w)], [s.w, H.f(s.w)]], cls: "seen" }]), ...(fl ? [{ pts: [[s.at - dx, H.f(s.at) - dx * s.g], [s.at + dx, H.f(s.at) + dx * s.g]], cls: "on" }] : [])],
          dots: [...P.slice(0, -1).map((x, i) => ({ k: "p" + i, x, y: H.f(x), r: 3.5, cls: "seen" })), { k: "me", x: bx, y: Math.min(H.f(bx), H.y[1] * .92), r: 8, cls, v: off ? (code ? "w = " + here(s.w) : "gone") : code ? "w" : "you" }] },
        { t: "vars", items: code ? [["w", here(s.w)], ["loss(w)", num(H.f(s.w))], ["g", fl ? num(s.g) : "–"], ["lr * g", fl ? num(inp.lr * s.g) : "–"], ["steps", P.length - 1]] : [["Place", eh(s.w)], ["Height", em(H.f(s.w))], ["Steepness felt", fl ? pos(s.g) : "–"], ["Steps", P.length - 1]] },
      ];
    },
    tap(k, s, inp, xy) { if (k !== "plot" || !xy) return; inp.w = Math.max(LO, Math.min(HI, Math.round(xy[0] * 10) / 10)); return { inp }; },
    goals: [
      { n: { e: "One valley, start to the right of the lowest point: change sides at every step and still end within 0.5 of it", c: "Bowl, first w > 3: jump over the minimum at every step and still end within 0.5 of it" }, ok: x => x.end && x.inp.hill === "bowl" && x.inp.w > 3 && x.result.length > 4 && x.result.slice(1).every((w, i) => (w - 3) * (x.result[i] - 3) < 0) && Math.abs(x.result[x.result.length - 1] - 3) < .5, by: { inp: { hill: "bowl", w: 7, lr: .8 } } },
      { n: { e: "Start less than 1 away from the lowest point of the single valley, and still fly out of the picture", c: "Start the bowl within 1 of the minimum, and still leave the range" }, ok: x => x.end && x.inp.hill === "bowl" && Math.abs(x.inp.w - 3) < 1 && out(x.result[x.result.length - 1]), by: { inp: { hill: "bowl", w: 3.9, lr: 1.1 } } },
      { n: { e: "Two valleys: start to the left of 0 and still end in the deeper valley at 6", c: "Two minima: start with w < 0 and still end at the global minimum, w = 6" }, ok: x => x.end && x.inp.hill === "two" && x.inp.w < 0 && ["good", "zigzag"].includes(x.s.end) && x.s.w > 2.7, by: { inp: { hill: "two", w: -2, lr: .8 } } },
    ],
    think: ["You don't need the whole map. If you know <b>which way is better from here</b>, you can improve step by step.", "Look at the walk, not only at the end. Always the same way in tiny steps: go bolder. Jumping from side to side: go more gently.", "Flat ground means \"stop\", but not \"best\". Start from several places and keep the lowest result.", "When something gets worse and worse by itself, first make the steps smaller."],
    life: ["Finding a comfortable shower temperature: feel, turn the tap a little, feel again. Turn it too far each time and it goes from too hot to too cold.", "Training a neural network does this with millions or even billions of numbers at once. The learning rate is one of the first things people tune.", "Fitting a straight line to measured points can be done in the same way: change the line a little in the direction that makes the error smaller."],
    map: [["Your place on the hill", "The weight <code>w</code>"], ["The height", "<code>loss(w)</code>: how wrong the model is"], ["What your feet feel", "The slope <code>g</code>, or gradient"], ["The step size", "The learning rate <code>lr</code>"], ["Stepping downhill", "<code>w = w - lr * g</code>"], ["Flat ground", "<code>abs(g) &lt; 0.01</code>"], ["The smaller valley", "A local minimum"]],
    limit: "A real walker takes careful, short steps where it is steep. This rule does the opposite: the steeper the ground, the longer the step, and that is why it can fly away. And a real model has many weights, so \"downhill\" is a direction among very many, not just left or right.",
    py: ({ w, lr }) => `descend(${w}, ${lr})`, tol: 1e-6,
  });
})();
