// ==== method.bigo ====
// Big-O: a dinner with a few jobs to do. Switch the jobs on and off, let more guests come, and see which job eats all the time.
(() => {
  const SIZES = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000];
  const ORDER = ["one", "half", "row", "row2", "all"];
  const log2 = n => Math.floor(Math.log2(n)) + 1, C = x => `<code>${x}</code>`;
  const JOB = {
    one: { pic: "bulb", f: () => 1, o: "1", n: { e: "Switch on the lights", c: "steps += 1" }, s: { e: "Lights", c: "no loop" }, py: ["    steps += 1  # lights"] },
    half: { pic: "book", f: log2, o: "log n", n: { e: "Find a name in the A to Z list", c: "while left > 0: halve it" }, s: { e: "The name", c: "halving" }, py: ["    left = len(guests)  # find a name", "    while left > 0:", "        left //= 2", "        steps += 1"] },
    row: { pic: "chair", f: n => n, o: "n", n: { e: "A chair for each guest", c: "for guest in guests" }, s: { e: "Chairs", c: "loop 1" }, py: ["    for guest in guests:  # chairs", "        steps += 1"] },
    row2: { pic: "plate", f: n => n, o: "n", n: { e: "Lay a plate for each guest", c: "for guest in guests, once more" }, s: { e: "Plates", c: "loop 2" }, py: ["    for guest in guests:  # plates", "        steps += 1"] },
    all: { pic: "pan", f: n => n * n, o: "n²", n: { e: "Everyone tastes every dish", c: "a loop inside a loop" }, s: { e: "Tasting", c: "nested" }, py: ["    for guest in guests:  # tasting", "        for dish in guests:", "            steps += 1"] },
  };
  const src = parts => ["def dinner(guests):", "    steps = 0", ...ORDER.filter(p => parts.includes(p)).flatMap(p => JOB[p].py), "    return steps"];
  const linesOf = (parts, p) => { let at = 3; for (const q of ORDER) if (parts.includes(q)) { if (q === p) return JOB[p].py.map((_, i) => at + i); at += JOB[q].py.length; } };
  const total = (parts, n) => parts.reduce((a, p) => a + JOB[p].f(n), 0);
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", com = n => Math.round(n).toLocaleString("en-US"), big3 = x => String(+x.toPrecision(3));
  // big counts: words in one view, powers of ten in the other
  const cnt = (n, code) => n < 1e7 ? com(n) : code ? (e => { const m = big3(n / 10 ** e); return (m === "1" ? "" : m + " · ") + "10" + String(e).split("").map(d => SUP[d]).join(""); })(Math.floor(Math.log10(n) + 1e-9)) : n < 1e9 ? big3(n / 1e6) + " million" : n < 1e12 ? big3(n / 1e9) + " billion" : big3(n / 1e12) + " trillion";
  const dur = s => { const u = (v, w) => { const r = v < 10 ? +v.toFixed(1) : +v.toPrecision(3); return `${com(r) === String(r) || r >= 1000 ? com(r) : r} ${w}${r === 1 ? "" : "s"}`; }; return s < .001 ? "under 1 ms" : s < 1 ? big3(s) + " s" : s < 100 ? u(s, "second") : s < 6000 ? u(s / 60, "minute") : s < 172800 ? u(s / 3600, "hour") : s < 31557600 * 2 ? u(s / 86400, "day") : u(s / 31557600, "year"); };
  const rate = (fast, code) => (code ? 1e7 : 1) * fast;
  const short = n => n === 1e6 ? "1 million" : com(n);
  const top = parts => ["all", "row", "row2", "half", "one"].find(p => parts.includes(p));
  const O = parts => `O(${JOB[top(parts)].o})`;
  // everything written out, like O(n² + 2n + log n + 1)
  const long = parts => { const h = p => parts.includes(p), two = h("row") && h("row2"); return `O(${[h("all") && "n²", two ? "2n" : (h("row") || h("row2")) && "n", h("half") && "log n", h("one") && "1"].filter(Boolean).join(" + ")})`; };

  PLAY({
    id: "method.bigo",
    name: { e: "What if twice as many guests come?", c: "Count the steps, then read off the Big-O" },
    aim: { e: "See which jobs grow fast when more guests come, and which hardly grow at all.", c: "Count the steps of each loop and read off the Big-O, without running the code." },
    link: { e: "The number of guests is the input size n. Big-O says how the steps grow with n: one step more is O(log n), twice as many is O(n), four times as many is O(n²).", c: "Big-O keeps only the part of <code>steps</code> that grows fastest with <code>n</code>. Loops one after the other add, nested loops multiply, halving gives O(log n)." },
    story: { e: "Tonight every guest brings a dish. Each small thing you do counts as one step: one look, one chair, one bite.", c: "Each part of <code>dinner</code> is a common kind of loop. <code>steps</code> counts the work, <code>n</code> is the number of guests." },
    task: { e: "Find out which job takes the most time when many guests come.", c: "Work out how often each part runs, and which part decides the Big-O." },
    press: { e: "Press a job to do it or to leave it out.", c: "Press a part to put it into the program or take it out." },
    watch: { e: "The number of steps next to each job. What happens to it when twice as many guests come?", c: "The number of steps next to each part. What happens to it when <code>n</code> gets twice as big?" },
    got: { e: "Ask how a job grows, not how long it takes today. Twice the guests can mean the same work, one look more, twice or four times the work. At a big party, only the fastest-growing kind of job counts.", c: "Big-O says how <code>steps</code> grows with <code>n</code>, not how many seconds it takes. Parts one after the other add, nested loops multiply. For a big <code>n</code>, only the fastest-growing part counts: drop the rest." },
    quiz: { q: { e: "Job A takes 10 minutes, however many guests come. Job B takes one second for each guest. Which one is done first when 5,000 guests come?", c: "Part A always takes 1,000 steps. Part B takes one step for each item in the list. Which one is faster for a million items?" },
      opts: [{ e: "Job A", c: "Part A" }, { e: "Job B", c: "Part B" }, "Both take the same time"], a: 0,
      why: { e: "5,000 seconds are more than 80 minutes. At a small party job B is quicker, but it grows with every guest. Job A doesn't grow at all.", c: "It's 1,000 steps against a million. For a short list B is faster, but B grows with n and A doesn't. O(1) beats O(n) as soon as n is big enough." } },
    start: { parts: ["half", "row", "row2"], k: 14, fast: 1 },
    turn: { inp: { parts: ["one", "half", "all"], k: 6, fast: 1 }, e: "Another evening: the lights, one name, and everyone tastes every dish. Which job grows fastest now?", c: "Other parts: no loop, halving, and a loop inside a loop. Which one decides the Big-O now?" },
    inputs: [
      { k: "k", n: { e: "Later, this many", c: "Later, n is" }, t: "range", min: 0, max: SIZES.length - 1, fmt: v => com(SIZES[v]) },
      { k: "fast", n: { e: "Who does it?", c: "Steps in a second (roughly)" }, t: "pick", num: true, opts: [[1, { e: "You: 1 a second", c: "10⁷ (Python)" }], [10, { e: "A robot: 10 a second", c: "10⁸ (C++)" }]] },
    ],
    tries: [
      { n: { e: "Everyone tastes everything", c: "A loop inside a loop" }, inp: { parts: ["row", "all"], k: 14, fast: 1 } },
      { n: { e: "All five jobs", c: "All five parts" }, inp: { parts: ORDER.slice(), k: 0, fast: 1 } },
      { n: { e: "Only find one name", c: "Only halving" }, inp: { parts: ["half"], k: 14, fast: 1 } },
    ],
    random(r) { const p = ORDER.filter(() => r() < .5); return { parts: p.length ? p : ["row"], k: Math.floor(r() * SIZES.length), fast: r() < .5 ? 1 : 10 }; },
    check: ({ parts }) => parts.length ? "" : "Choose at least one job.",
    hint: { e: "Press a job to do it or leave it out. On the last step, move the number of guests and watch the times.", c: "Press a part to put it into the program or take it out. On the last step, move <code>n</code> and watch the times." },
    code: ({ parts }) => src(parts).join("\n"),
    run({ parts, k, fast }, add) {
      parts = ORDER.filter(p => parts.includes(p));
      const n = SIZES[k], has = p => parts.includes(p), T = top(parts), two = has("row") && has("row2"), s = { n: 8, now: null, done: [], phase: "dots" }, ret = src(parts).length, t8 = total(parts, 8), t16 = total(parts, 16), tn = total(parts, n);
      const jobs = parts.length === 1 ? "one job" : parts.length + " jobs";
      add([2], s, `Eight guests tonight, and ${jobs} to do. How many steps will that make?`, `${C("guests")} has 8 entries, so ${C("n = 8")}. ${C("steps")} counts each time one of the parts does its small piece of work.`);
      for (const p of parts) {
        s.now = p; s.done.push(p); let ask = null, e, c;
        if (p === "one") { e = "One switch, and the whole room is bright. It would be one switch for a thousand guests too."; c = `No loop, so 1 step, whatever ${C("n")} is. That's O(1).`; }
        if (p === "half") {
          e = "You want to find one name on the guest list, and it's in alphabetical order. So you look in the middle and forget the wrong half: 8 names, then 4, 2, 1. Four looks are enough."; c = `${C("left")} goes 8, 4, 2, 1, 0, so the loop runs 4 times. Halving every time is O(log n), like binary search.`;
          ask = { q: { e: "The guest list has 8 names in alphabetical order. How many looks do you need at most to find one?", c: "left starts at 8 and is halved until it is 0. How often does the loop run?" }, opts: ["8", "2", "4"], a: 2, why: { e: "One look in the middle rules out half of the names. After 4, 2 and 1 there is nothing left to check.", c: "8, 4, 2, 1: four values above 0, so four rounds. (8 // 2 is 4, and 1 // 2 is 0.)" } };
        }
        if (p === "row") { e = "One chair for every guest, so 8 steps. The row of chairs is exactly as long as the list."; c = `The body runs once for each guest: 8 steps. One loop over the input is O(n).`; }
        if (p === "row2") { e = has("row") ? "The plates come after the chairs are done, so you add: 8 and 8 more. It's a second row, not a square." : "One plate for every guest. The row of plates is exactly as long as the list."; c = has("row") ? `This loop starts when the first one is over. So you add: 8 + 8 steps, not 8 × 8.` : `The body runs once for each guest: 8 steps. One loop over the input is O(n).`; }
        if (p === "all") {
          e = "Every guest walks past every dish, their own too: 8 rounds of 8. That gives a whole square of bites."; c = `For each of the 8 guests, the inner loop runs 8 times. Nested loops multiply: 8 × 8 = 64, so O(n²).`;
          ask = { q: { e: "8 guests brought 8 dishes, and everyone tastes every dish. How many bites is that?", c: "Both loops go over the 8 guests. How often does the inner steps += 1 run?" }, opts: ["16", "64", "8"], a: 1, why: { e: "Each guest needs 8 bites, and there are 8 guests: 8 × 8. Adding 8 and 8 would be right only for two jobs one after the other.", c: "The inner loop starts again for every guest: 8 × 8. You'd add (8 + 8) if the loops came one after the other." } };
        }
        add(linesOf(parts, p), s, e, c, ask);
      }
      s.now = null; s.first = t8;
      add([ret], s, `For 8 guests that makes ${t8} ${t8 === 1 ? "step" : "steps"}. Remember this number, because now more guests come.`, `Returns ${C(t8)}. One number says little. Run it again with twice as many guests, and the growth shows.`);
      // twice as many
      const x = t16 / t8, a = has("all") ? 2 : T === "row" || T === "row2" ? 1 : 0;
      const grow = parts.map(p => ({ one: { e: "The lights stay one switch.", c: "No loop: still 1." }, half: { e: "Finding the name takes one look more.", c: "Halving: one round more." }, row: { e: `Chairs${has("row2") ? " and plates" : ""}: twice as many.`, c: `${two ? "Both simple loops" : "The simple loop"}: twice as many.` }, row2: has("row") ? null : { e: "Plates: twice as many.", c: "The simple loop: twice as many." }, all: { e: "Bites: four times as many.", c: "The nested loops: four times as many." } })[p]).filter(Boolean);
      Object.assign(s, { n: 16, second: t16 });
      add([2, ...parts.flatMap(p => linesOf(parts, p)), ret], s, `Eight more guests come in. ${grow.map(g => g.e).join(" ")} ${t8 === t16 ? `It stays at ${t8}.` : `So ${t8} ${t8 === 1 ? "step becomes" : "steps become"} ${t16}.`}`, `${C("n = 16")}. ${grow.map(g => g.c).join(" ")} ${t8 === t16 ? `It stays at ${t8}.` : `So ${t8} becomes ${t16}.`}`,
        { q: { e: `Now 16 guests come instead of 8. How much work is it altogether? (Before: ${t8} ${t8 === 1 ? "step" : "steps"})`, c: `n goes from 8 to 16. What happens to steps? (Before: ${t8})` }, opts: [{ e: "About as much as before", c: "It hardly changes" }, { e: "About twice as much", c: "It roughly doubles" }, { e: "More than three times as much", c: "It more than triples" }], a,
          why: a === 2 ? { e: `Twice as many guests, and each has twice as many dishes to taste. So the square grows in both directions: ${t8} becomes ${t16}.`, c: `The inner loop is twice as long and it starts twice as often: 2 × 2 = 4 for that part. All together: ${t8} becomes ${t16}.` } : a === 1 ? { e: `Every guest needs the same as before, and there are twice as many. ${t8} becomes ${t16}.`, c: `A loop over the input doubles when the input doubles. ${t8} becomes ${t16}.` } : T === "half" ? { e: "Twice as many names, but the first look already throws away half. So it's one look more.", c: "Doubling n adds a single round, because one halving undoes it." } : { e: "One switch is one switch, however many people sit in the room.", c: "Nothing in the code depends on n." } });
      // a big party: nobody runs it, the pattern is enough
      Object.assign(s, { n, phase: "big" });
      const cands = parts.filter(p => p !== "row2" || !has("row")), uniq = cands.length > 1, D = (v, c) => dur(v / rate(fast, c)), tops = two && !has("all") ? ["row", "row2"] : [T];
      add(null, s, `Now ${com(n)} guests. You don't have to try it out: from the pattern you know that it's ${cnt(tn)} ${tn === 1 ? "step" : "steps"}. ${fast === 1 ? "At one step a second" : "With a robot that does 10 a second"}, that takes ${D(tn)}.`, `${C("n = " + com(n))}. Nobody has to run it. The pattern gives ${cnt(tn, 1)} ${tn === 1 ? "step" : "steps"}, at roughly ${fast === 1 ? "10⁷" : "10⁸"} a second: ${D(tn, 1)}.`,
        uniq ? (o => ({ q: { e: `And if ${com(n)} guests come? What takes the most time?`, c: `n = ${com(n)}. Which part takes the most time?` }, opts: o, a: cands.indexOf(cands.find(p => p === T)), why: a === 2 ? { e: "The square gets away from everything else. All other jobs together hardly count any more.", c: "n² leaves n, log n and 1 far behind. That's why you may drop the smaller parts." } : a === 1 ? { e: "This job grows with every guest who comes. The others hardly notice them.", c: "It grows in step with n. log n and 1 hardly move." } : { e: "It's only a few looks, but the lights are just one switch.", c: "log n grows slowly, but 1 doesn't grow at all." } }))(cands.map(p => p === "row" && two ? { e: "Chairs and plates", c: "The two simple loops" } : { e: { one: "The lights", half: "Finding the name", row: "The chairs", row2: "The plates", all: "The tasting" }[p], c: { one: "The part without a loop", half: "The halving", row: "The simple loop", row2: "The simple loop", all: "The loop inside a loop" }[p] })) : null);
      // what to keep
      s.phase = "end"; const share = 100 * tops.reduce((q, p) => q + JOB[p].f(n), 0) / tn, sh = share >= 99.995 ? "almost 100%" : (share > 99 ? +share.toFixed(2) : Math.round(share)) + "%";
      const small = cands.length > 1 ? { e: `${{ all: "The tasting", row: two ? "Setting out chairs and plates" : "Setting out chairs", row2: "Setting out plates", half: "Finding the name" }[T]} is ${sh} of the work${share < 90 ? ", and more with every guest" : ""}, so forget the rest. `, c: `${C(tops.length > 1 ? "2n" : JOB[T].o)} is ${sh} of the steps${share < 90 ? ", and more the bigger n gets" : ""}, so the rest is dropped: ${long(parts)} becomes <b>${O(parts)}</b>. ` } : { e: "", c: `That's <b>${O(parts)}</b>. ` };
      const end = { all: [`Twice the guests means four times the work, even for a robot.`, `Twice the input takes four times as long, in any language.`],
        row: two ? [`${share > 99 ? "Two rows are still rows" : "Two rows stay rows"}, not a square: twice the guests, twice the work.`, `Two loops one after the other don't make a square, and the 2 is dropped too.`] : [`Twice the guests, twice the work: fair, and easy to plan.`, `Twice the input, twice the time.`],
        half: [`Twice the guests costs one look more. That's why lists in alphabetical order are so useful.`, `Twice the input costs one step more. That's why sorted data is worth so much.`], one: [`The number of guests doesn't matter at all.`, `The input size doesn't matter at all.`] };
      end.row2 = end.row;
      add(null, s, small.e + end[T][0], small.c + end[T][1], two && !has("all") ? { q: { e: "First all the chairs, then all the plates. What does that work look like when more and more guests come?", c: "Two loops over guests, one after the other. What is the Big-O?" }, opts: [{ e: "Like a square, because there are two rows", c: "O(n²), because there are two loops" }, { e: "Like a row that gets longer", c: "O(n)" }, { e: "It stops growing at some point", c: "O(log n)" }], a: 1, why: { e: "You add the two rows, you don't multiply them. A square needs one job that is repeated for every single guest.", c: "n + n = 2n, and Big-O drops the 2. Loops multiply only when one is inside the other." } } : null);
      return [t8, t16, tn];
    },
    draw(s, { inp, code }) {
      const v = x => code ? x.c : x.e, on = p => inp.parts.includes(p), dots = s.phase === "dots", shown = p => on(p) && (s.done.includes(p));
      const list = { t: "lines", k: "jobs", prose: true, can: code ? "Press a part to put it in or take it out" : "Press a job to do it or leave it out", cap: code ? `The parts, n = ${com(s.n)}` : `Jobs for ${com(s.n)} guests`, items: ORDER.map(p => ({ k: p, pic: code ? undefined : JOB[p].pic, v: v(JOB[p].n), sub: !on(p) ? "off" : shown(p) ? cnt(JOB[p].f(s.n), code) + (code ? "" : JOB[p].f(s.n) === 1 ? " step" : " steps") : "", tap: p, lbl: `${on(p) ? "Take out" : "Put in"}: ${v(JOB[p].n)}`, cls: !on(p) ? "dim" : p === s.now ? "on" : shown(p) ? "seen" : "" })) };
      const sums = { t: "vars", k: "sum", more: true, items: [[code ? "n = 8" : "8 guests", s.first === undefined ? "?" : com(s.first)], [code ? "n = 16" : "16", s.second === undefined ? "?" : com(s.second)], [code ? `n = ${short(SIZES[inp.k])}` : short(SIZES[inp.k]), "?"]] };
      // without the loop inside a loop: one named line for each job, one block for each step
      if (dots && !on("all")) return [list, { t: "time", k: "line", max: 16, tick: 2, rh: 26, left: 66, mw: 380, cap: code ? "Each block is one step" : "The steps of each job: one block is one step", alt: "The steps of each part, side by side", lanes: ORDER.filter(on).map(p => ({ n: v(JOB[p].s), bars: Array.from({ length: shown(p) ? JOB[p].f(s.n) : 0 }, (_, i) => ({ a: i, b: i + 1, cls: p === s.now ? "on" : "seen" })) })) }, sums];
      if (dots) {
        // one square for each step: a strip for each job, and a big square for the loop inside a loop. The pale squares are still empty.
        const rows = ORDER.filter(p => p !== "all" && on(p)), all = on("all"), gap = all ? 3 : 2, W = all ? rows.length ? 35 : 16 : 16, H = all ? 16 : rows.length * 2 - 1;
        const M = Array.from({ length: H }, () => Array(W).fill(null)), put = (p, x, y, full) => { M[y][x] = !full ? ["#8888881c", "#88888830"][(x + y) % 2] : (p === s.now ? ["#e07b2c", "#f0a05c"] : ["#4a7fd6", "#7ea6e8"])[(x + y) % 2]; };
        rows.forEach((p, r) => { for (let x = 0; x < 16; x++) put(p, x, r * gap, shown(p) && x < JOB[p].f(s.n)); });
        if (all) for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) put("all", W - 16 + x, y, shown("all") && x < s.n && y < s.n);
        const cap = `One square is one step. ${!rows.length ? code ? "Each row is one round of the outer loop." : "Each row is one guest." : (code ? "A strip for each part, from the top" : "A strip for each job, from the top") + (all ? code ? "; nested on the right." : "; tasting on the right." : ".")}`;
        return [list, { t: "pixels", k: "px", mw: all && !rows.length ? 160 : 460, cap, alt: "The steps drawn as strips and as a square", rows: M, lines: false },
          sums];
      }
      const P = ORDER.filter(on), r = rate(inp.fast, code);
      return [list, { t: "bars", k: "time", log: true, min: 1, max: 1e12, cap: code ? `Rough time at ${inp.fast === 1 ? "10⁷" : "10⁸"} steps a second (log scale: a bit longer is many times more)` : `Time ${inp.fast === 1 ? "at one step a second" : "with the robot"} (a bit longer means many times more)`, items: P.map(p => ({ k: p, n: v(JOB[p].s), v: JOB[p].f(s.n), show: dur(JOB[p].f(s.n) / r), cls: s.phase === "end" && JOB[p].f(s.n) === JOB[top(inp.parts)].f(s.n) ? "on" : "" })) },
        { t: "vars", k: "sum", more: true, items: [[code ? "steps" : "Steps in all", cnt(total(inp.parts, s.n), code)], [code ? "time" : "Time in all", dur(total(inp.parts, s.n) / r)], ...(code && s.phase === "end" ? [["Big-O", O(inp.parts), "ok"]] : [])] }];
    },
    tap(k, s, inp) { inp.parts = ORDER.filter(p => p === k ? !inp.parts.includes(p) : inp.parts.includes(p)); return { inp }; },
    goals: [
      { n: { e: "1,000,000 guests, at least two jobs, and you alone still finish in under a minute", c: "n = 1,000,000 and at least two parts, but fewer than 60 steps" }, hint: { e: "Which jobs hardly grow when more guests come?", c: "Which parts hardly grow when <code>n</code> grows?" }, how: { e: "It does only the lights and the name: 1 switch and 20 looks. Both hardly grow, so even a million guests cost only 21 steps.", c: "It keeps only the part without a loop and the halving: 1 + 20 = 21 steps. O(1) and O(log n) stay small even for a million." }, ok: x => x.end && x.inp.k === 14 && x.inp.parts.length > 1 && x.result[2] < 60, by: { inp: { parts: ["one", "half"], k: 14, fast: 1 } } },
      { n: { e: "Everyone tastes everything: find the biggest party that you alone finish in a day (86,400 steps)", c: "With the nested loops in: find the biggest n that stays under 86,400 steps" }, hint: { e: "Bites are guests times guests. Which party size times itself is still under 86,400?", c: "The nested loops take n × n steps. Which n times itself is still under 86,400?" }, how: { e: "It invites 200 guests: 200 × 200 = 40,000 bites. The next size is 500 guests, and 500 × 500 = 250,000 bites are far too many for one day.", c: "It sets n to 200: 200 × 200 = 40,000 steps. The next size is 500, and 500 × 500 = 250,000 is far over the limit." }, ok: x => x.end && x.inp.parts.includes("all") && x.inp.k === 3, by: { inp: { parts: ["all"], k: 3, fast: 1 } } },
      { n: { e: "Do all five jobs, and still let one of them be more than 99% of the work", c: "All five parts in, and one of them more than 99% of the steps" }, hint: { e: "Only one job makes a square. What happens to its share when more guests come?", c: "Only one part is O(n²). What happens to its share when <code>n</code> grows?" }, how: { e: "It lets 10,000 guests come. Then the tasting takes 100,000,000 steps, and all other jobs together only about 20,000. So they hardly count.", c: "It sets n to 10,000. Then n² is 100,000,000, and all other parts together are about 20,000. That's why you may drop the smaller parts." }, ok: x => x.end && x.inp.parts.length === 5 && SIZES[x.inp.k] ** 2 / x.result[2] > .99, by: { inp: { parts: ORDER.slice(), k: 8, fast: 1 } } },
    ],
    think: ["Ask one question: <b>if the input gets twice as big, what happens to the work?</b> The same, one step more, twice, or four times?", "One after the other: <b>add</b>, and keep the biggest. One inside the other: <b>multiply</b>.", "Look for loops that hide. <code>if name in names</code> looks like one step, but on a list it reads the whole list.", "Before you write code, put the biggest input into your idea. If it comes out at 10¹² steps, you need another idea."],
    life: ["Planning a sports league where everyone plays everyone: twice as many teams means about four times as many matches.", "Finding a word in a paper dictionary takes only a few looks, though it has thousands of pages. It works because the words are in order.", "Apps that were quick in testing and crawl with real users often have a hidden loop inside a loop."],
    map: [["The number of guests", "The input size <code>n</code>"], ["One look, one chair, one bite", "One step"], ["Switching on the lights", "O(1): no loop"], ["Throwing away half of the list", "O(log n): <code>left //= 2</code>"], ["A chair for each guest, then a plate", "Two loops, one after the other: O(n)"], ["Everyone tastes every dish", "A loop inside a loop: O(n²)"], ["\"Forget the rest\"", "Keep only the biggest term"]],
    limit: "Not every step takes the same time in real life, and real programs aren't that even either. The times are rough estimates from a rule of thumb (about 10 million simple steps a second in Python), not measurements. Big-O only says how the work grows.",
    pre: `COUNT = {"one": lambda n: 1, "half": lambda n: n.bit_length(), "row": lambda n: n, "row2": lambda n: n, "all": lambda n: n * n}`,
    py: ({ parts, k }) => `[dinner(range(8)), dinner(range(16)), sum(COUNT[p](${SIZES[k]}) for p in ${JSON.stringify(parts)})]`,
  });
})();
// ==== method.framework ====
// The six steps: press them in any order and see what each one gives the next. The test really runs the two versions of the code.
(() => {
  const TOTAL = 45, COST = { ask: 3, ex: 3, slow: 2, fast: 6, code: 12, test: 4 };       // minutes, inside the ranges of the lesson
  const IN = ["leetcode", "aabb"], WANT = [0, -1];
  // the program as typed: with or without the counts, with or without the last line
  const once = (s, { fast, edge }) => {
    const n = {}; if (fast) for (const c of s) n[c] = (n[c] || 0) + 1;
    for (let i = 0; i < s.length; i++) if ((fast ? n[s[i]] : s.split(s[i]).length - 1) === 1) return i;
    return edge ? -1 : null;
  };
  const same = s => s.built && !s.built.half && s.built.fast === s.fast && s.built.edge === s.asked;
  const mark = s => s.built && `${s.built.fast} ${s.built.edge} ${s.ex}`;
  const off = { ask: s => s.asked, ex: s => s.ex === 2 || (s.ex === 1 && !s.asked), slow: s => s.said, fast: s => s.fast, code: same, test: s => !s.built || s.tested === mark(s) };
  const NAMES = { code: { pic: "ticket", e: "Book it", c: "Code" }, ex: { pic: "sun", e: "Picture a day", c: "Examples" }, test: { pic: "magnifier", e: "Check it", c: "Test" }, ask: { pic: "chat", e: "Ask", c: "Understand" }, fast: { pic: "station", e: "Improve it", c: "Optimise" }, slow: { pic: "bus", e: "Simple way", c: "Brute force" } };
  const quiz = (s, k, q) => { if (s.quiz.includes(k)) return null; s.quiz.push(k); return q; };
  const left = s => TOTAL - s.t, real = s => s.built && !s.built.half ? s.built : null, mins = n => n === 1 ? "1 minute is" : n + " minutes are";

  const NEW = { t: 0, asked: false, ex: 0, said: false, fast: false, built: null, tested: "", got: [], probe: false, caught: false, over: false, done: false, log: [], me: null, them: { e: "Take us to the lake on Saturday!", c: "Return the index of the first character that doesn't repeat." } };
  function press(s, key, add, pre = "") {
    if (key === "zero") { Object.assign(s, PLAYER.copy(NEW)); return add(null, s, "The clock is back at the start, and nothing is booked. What do you do first?", "The clock is back at the start, and the editor is empty. What do you do first?"); }
    let cost = COST[key];
    if (key === "ex" && s.ex) cost = 2;
    if (key === "fast" && !s.said) cost = 10;
    const had = real(s), small = key === "code" && had && had.fast === s.fast; if (key === "code" && had) cost = small ? 4 : 8;
    s.caught = false; const talk = (me, them) => { s.me = me; s.them = them; }, go = (e, c, q) => { add(null, s, pre + e, pre + c, q); pre = ""; };
    if (key === "code" && !s.built && !s.said && !s.fast && left(s) >= cost) go("You start booking at once. The ticket page is open and you're clicking, so it feels like progress.", "You start typing at once. The editor fills up, so it feels like progress.");
    const a = s.t, spent = Math.min(cost, left(s)); s.t += spent; if (spent) s.log.push({ k: key, a, b: s.t });
    if (cost > spent) {                                    // the time is up in the middle of it
      s.over = true; if (key === "code" && !small) { s.built = { half: true }; s.tested = ""; }
      talk({ e: "Wait, I'm nearly there…", c: "I'm nearly there…" }, { e: "The ticket office has just closed.", c: "I'm sorry, we're out of time." });
      const good = real(s), ok = good && good.edge;
      go(key === "code" && !small ? had ? "The time is up in the middle of changing it, so there's half a plan. The slow one you had was better than this." : "The time is up while you're still booking, so there's half a plan. A slow plan that works would have been better than a clever one that isn't finished." : `The time is up. ${ok ? `You have a plan for both kinds of day${s.built.fast ? "" : ", but a slow one"}, and no time to finish checking or improving it.` : good ? "Your plan still has nothing for a rainy day." : "Nothing is booked."}`,
        key === "code" && !small ? had ? "Time is up in the middle of the rewrite, so nothing runs. The slow version you had was better than this." : "Time is up in the middle of typing, so nothing runs. A working brute force beats an unfinished clever solution." : `Time is up. ${ok ? `The code is right${s.built.fast ? "" : " but O(n²)"}, and there was no time to finish the round.` : good ? "The code still returns nothing when every character repeats." : "There's no code to show."}`);
      return;
    }
    if (key === "ask") {
      s.asked = true; talk({ e: "What would you like to do if it rains?", c: "What do I return if every character repeats?" }, { e: "Oh, then we'd rather go to the museum.", c: "Good question. Return -1." });
      const late = had;
      go(late ? "One question, three minutes. But the booking is already made, and it has nothing for rain. Now you have to change it." : `You ask what to do if it rains: then they'd like to see the museum. So the plan needs something for that too. ${s.ex ? "Now you can also picture that rainy day." : "Nobody had thought of telling you."}`,
        late ? "One question, three minutes. But the code is already typed, and it doesn't do this. Now you have to go back into it." : `You ask about a string where every character repeats: return -1. The task never mentioned this case. ${s.ex ? "Now you can also write that example." : "Asking also shows that you think before you act."}`);
    } else if (key === "ex") {
      const was = s.ex; s.ex = s.asked ? 2 : 1;
      if (s.ex === 2) { talk({ e: was ? "And on a rainy day: the museum." : "Sunny: you get to the lake. Rainy: you get to the museum.", c: was ? "And \"aabb\" should give -1." : "\"leetcode\" gives 0, because l appears once. \"aabb\" gives -1." }, { e: "Yes, exactly like that.", c: "Correct." });
        go(was ? "Now the difficult day is written down too. It took a second round, because you pictured the first day before asking." : "You write down two days and what should happen: the lake if it's sunny, the museum if it rains. Keep the paper, because you need it again for the check.", was ? "The tricky case is there now. You had to come back for it, because the question came after the examples." : "One normal case and one tricky case, both worked out by hand. Keep them, because you need them again for the test."); }
      else { talk({ e: "On a sunny day you get to the lake.", c: "\"leetcode\" gives 0, because l appears only once." }, { e: "Lovely.", c: "Correct." });
        go(s.probe ? "The sunny day is easy. The rainy one still has a question mark: you don't know what they'd like to do then." : "You picture a sunny day, and it's easy. No difficult day comes to mind, because you haven't asked what could be different.", s.probe ? "You have the normal case. \"aabb\" still has a question mark: you never asked what should come out." : "You have one normal case. A tricky one is missing: you can't write down the right answer for a case you never asked about."); }
    } else if (key === "slow") {
      s.said = true; talk({ e: "Three buses would get us there: 80 minutes of driving, 80 of waiting.", c: "Simplest way: for each character, count it in the whole string. That's O(n²)." }, { e: "That's long, but it works.", c: "OK, that would work." });
      go(s.fast || s.built ? "You say the simple way only now. It takes the same two minutes as at the start, but there it would have helped you more." : "The simple way is three buses. It's slow, but it works. So you can't end up with nothing, and you have something to make better.",
        s.fast || s.built ? "The simple way and its cost come late. They take the same two minutes as at the start, but there they would have helped you more." : "The brute force counts each character in the whole string. It's slow, but correct, so you have something to fall back on and something to improve.");
    } else if (key === "fast") {
      const q = s.said ? quiz(s, "waste", { q: { e: "How do you find a better way than the three buses?", c: "The brute force is O(n²). What do you look for to make it faster?" }, opts: [{ e: "Forget the buses and hope for a brilliant idea", c: "A cleverer way of writing the same two loops" }, { e: "Ask what wastes the most time in the slow way", c: "The work it does again and again" }, { e: "Choose the most expensive ticket", c: "The most advanced data structure you know" }], a: 1, why: { e: "Half of the time is waiting between buses. Once you see that, you know what to look for: fewer changes.", c: "Each letter is counted again at every position. Naming that waste tells you what you need: count once, then look it up." } }) : null;
      s.fast = true; talk({ e: s.said ? "The waiting is the problem. One train and a short bus take 55 minutes. Shall I?" : "The boat? A taxi? No… a train and a short bus: 55 minutes. Shall I?", c: s.said ? "The waste is counting again. I'll count once with a Counter, then look: O(n). Sound good?" : "Sorting? Two pointers? No… count once with a Counter, then look: O(n). Sound good?" }, { e: "Yes, let's do that!", c: "Yes, go ahead." });
      if (had) go(s.said ? "You found the biggest waste. But the buses are already booked, so now the better way means changing a finished booking." : "You never said what's slow about the buses, so you try one idea after another: 10 minutes instead of 6. And the buses are already booked.", s.said ? "You name the waste and the tool that removes it. But the code already exists, so now the better way means a rewrite." : "You never named what's slow in your code, so you guess: 10 minutes instead of 6. And the old code is already typed.", q);
      else go(s.said ? "Half of the time on the buses was waiting, so you look for fewer changes: 55 minutes instead of 160. And they say yes <b>before</b> anything is booked." : "With no simple way to improve, you try one idea after another. That took 10 minutes instead of 6.",
        s.said ? "The brute force counts the same letters again and again, so you count once and look it up. You wait for a yes, because changing a plan is cheap as long as no code exists." : "Without a brute force there's no waste to point at, so you guess. That took 10 minutes instead of 6.", q);
    } else if (key === "code") {
      const old = had; s.built = { fast: s.fast, edge: s.asked }; s.tested = "";
      const plan = s.said || s.fast, way = s.fast ? "the train and the short bus" : "the three buses", cw = s.fast ? "the Counter version" : "the brute force";
      talk(old ? { e: small ? "I'm adding the museum, in case it rains." : "I'm cancelling the buses and booking the train.", c: small ? "I'm adding return -1 after the loop." : "I'm replacing the repeated counting with a Counter." } : plan ? { e: `I'm booking ${way} now.`, c: "First my plan as comments, then the code under each one." } : { e: "…", c: "…" }, old ? { e: "Again? All right.", c: "OK." } : plan ? { e: "We'll make some tea.", c: "Good, I can follow you." } : { e: "What are you booking?", c: "(waits, and can't tell what you're doing)" });
      if (old && small) go("A small change, but you had to open a finished booking again: 4 minutes. If you had asked first, it would have been part of the booking.", "One line. But you had to go back into finished code for it: 4 minutes. If you had asked first, you would have typed it along with the rest.");
      else if (old) go("You take a finished booking apart: another 8 minutes, and you have to check it again. Before you booked, changing the plan was only words.", "You rewrite finished code: another 8 minutes, and you have to test it again. That's why the plan comes before the code.");
      else if (!plan) go(`You book the first route you think of. 12 minutes are gone, and your grandparents don't know what you're planning${s.asked ? "" : ". Neither do you, really"}.`, "You type the first idea you have, a loop that counts again and again. 12 silent minutes, and nobody has agreed to this plan.");
      else if (!s.asked) go(`You book ${way}. It goes quickly, because the route was clear. One thing is still missing in it, and you don't know that yet.`, `You type ${cw}. It goes well, because the idea was clear. One thing is still missing in it, and you don't know that yet.`);
      else go(s.fast ? "You book exactly what you agreed on. This is the easy part now, because every decision was already made." : "You book the buses, and the museum for a rainy day. It's slow, but it works. Whatever happens now, you have something.", s.fast ? "Typing is the easy part now: the case with no answer, the idea and the cost were all decided before." : "A working brute force, with the case where every character repeats. Whatever happens now, you have something that runs.");
    } else {
      s.tested = mark(s);
      const got = IN.map(x => once(x, s.built)), ok = got.map((g, i) => g === WANT[i]), hole = !ok[1];
      const q = !s.ex ? quiz(s, "none", { q: { e: "You want to check your plan, but you never pictured a day to try it on. What will the check find?", c: "You want to test, but you never wrote an example. What will the test find?" }, opts: [{ e: "The biggest mistake, at least", c: "The biggest bug, at least" }, { e: "Every mistake, if you read slowly", c: "Every bug, if you read slowly" }, { e: "Nothing, whether it's right or wrong", c: "Nothing, whether it's right or wrong" }], a: 2, why: { e: "To check something, you need to know what should come out. Without that, everything looks fine.", c: "A test compares what comes out with what should come out. You have nothing to compare with." } })
        : s.ex === 2 ? quiz(s, "with", { q: { e: "What do you check the plan with?", c: "What do you test the code with?" }, opts: [{ e: "The two days you already wrote down", c: "The two examples you already have" }, { e: "A new day that you think up now", c: "A new example that you make up now" }, { e: "Only the sunny day, because it's the usual one", c: "Only the normal one, because it's typical" }], a: 0, why: { e: "You already know what should happen on them, and one of them is difficult. No extra work.", c: "You know their right answers already, and one of them is tricky. Nothing you did is wasted." } }) : null;
      s.got = s.ex ? got.slice(0, s.ex) : [];
      if (!s.ex) { talk({ e: "Looks fine to me.", c: "I think it works." }, { e: "Are you sure?", c: "How do you know?" }); go("You read it once more, and it looks fine. But you had nothing to compare it with, so \"looks fine\" means nothing.", "You read the code once more. Without an example and its right answer, \"I think it works\" is only a feeling.", q); if (hole && s.asked) go("In fact something is missing: the museum is only an idea so far. A rainy day on your paper would have shown it.", "In fact something is missing: return -1 is only a note so far. The example \"aabb\" would have shown it."); }
      else if (s.ex === 1) { talk({ e: "Sunny day: yes, we get there.", c: "\"leetcode\": l is counted once, so it returns 0. Right." }, { e: "And you're sure about the rest?", c: "Is one example enough?" }); go(hole && s.asked ? "The sunny day works. But the museum is still only an idea, and a sunny day can't show you that it isn't booked." : hole && s.probe ? "The sunny day works. But the hole that Grandpa found is still there, because you never asked what they'd like to do then." : hole ? "The one day you wrote down works, so you feel finished. But a check only finds what's in your examples, and this plan has a hole." : "The sunny day works. The rainy one should too, but nobody has checked it, because it isn't on your paper.", hole && s.asked ? "The normal case passes. But return -1 is still only a note, and \"leetcode\" can't show you that it's missing." : hole && s.probe ? "The normal case passes. But \"aabb\" still returns None, because you never asked what should come out." : hole ? "The one example passes, so it feels finished. But a test only finds what's in your examples, and this code has a hole." : "The normal case passes. The case with no answer should work too, but nothing on your list tests it.", q); }
      else if (hole) { talk({ e: "On a rainy day… there's nothing. I'll fix that.", c: "\"aabb\": the loop ends and nothing is returned. I'll fix that." }, { e: "Good that you noticed.", c: "Good catch." }); if (s.probe) go("Now your own paper shows what Grandpa saw: nothing is booked for a rainy day. With that day written down earlier, you would have seen it first.", "Now your own test shows what the interviewer saw: None for \"aabb\". With that example written down earlier, you would have seen it first.", q);
        else go("The rainy day shows the hole. It's much better to find it yourself now than on Saturday in the rain.", "The tricky example shows the bug: after the loop there's no return. Finding your own bug counts for you, and it's easy to repair.", q); }
      else {
        talk({ e: "Sunny: the lake. Rainy: the museum. Both work.", c: s.built.fast ? "Both are right. O(n) time, O(1) space for a to z." : "Both are right. It's O(n²)." }, { e: s.built.fast ? "Wonderful. We're coming!" : "It works. But it's a long day on buses.", c: s.built.fast ? "Great, that's clear." : "Correct. Can it be faster?" });
        go(s.built.fast ? "You go through the two days on your paper, one by one. Sunny: the lake. Rainy: the museum. Both work, so you know that the plan is right." : `Both days work, so you have something safe. It's slow, though. ${mins(left(s))} left for a better way.`, s.built.fast ? "You go through your two examples by hand: 0 and -1, as they should be. So you don't say \"I think it works\": you show it, and name the cost." : `Both examples pass, so you have a safe answer. It's slow, though. ${mins(left(s))} left for something better.`, q);
        if (s.built.fast) { s.over = s.done = true; const best = s.t <= 30;
          go(best ? "Finished after 30 minutes. Nothing was done twice, because each step used what the earlier ones had found out." : `Finished after ${s.t} minutes. The shortest way takes 30. The other ${s.t - 30} went into work that a better order would have saved.`, best ? "Finished after 30 minutes. The question gave you the tricky example, the example became the test, and the brute force showed what to improve." : `Finished after ${s.t} minutes. The shortest way takes 30. The other ${s.t - 30} went into work that a better order would have saved.`); }
      }
      if (!s.ex && hole && !s.probe && !s.asked) {
        s.probe = s.caught = true; talk({ e: "Er… I didn't think of that.", c: "Er… it returns nothing. I didn't think of that." }, { e: "And what do we do if it rains?", c: "What does it do with \"aabb\"?" });
        go("Grandpa finds the hole at once, with one simple question. It was there all the time, and your check couldn't show it.", "The interviewer finds the hole with one small input. It was there all the time, and your test couldn't show it.",
          quiz(s, "probe", { q: { e: "Grandpa asks: \"And if it rains?\" You never asked that yourself. What does your plan say?", c: "The interviewer tries \"aabb\", where every character repeats. What does your code return?" }, opts: [{ e: "Go to the museum", c: "-1" }, { e: "Nothing at all", c: "None: nothing at all" }, { e: "Go to the lake anyway", c: "0" }], a: 1, why: { e: "A plan only holds what somebody thought of. The missing part isn't a mistake in booking: it's a question that was never asked.", c: "The loop finds no character and ends, and Python then returns None. The missing line is a question that was never asked." } }));
        go(`${s.t} minutes are gone, and you have a plan you can't trust. ${s.mine ? "Which step helps most now?" : "One question at the start would have taken 3 minutes."}`, `${s.t} minutes are gone, and you have code you can't trust. ${s.mine ? "Which step helps most now?" : "One question at the start would have taken 3 minutes."}`);
      }
    }
  }
  const outOf = s => ({ t: s.t, over: s.over, done: s.done, got: s.got, built: s.built ? s.built.half ? "half" : IN.map(x => once(x, s.built)) : null });
  const FRESH = { first: [] };
  PLAY({
    id: "method.framework",
    name: { e: "Six steps, but in which order?", c: "The six steps of a 45-minute round" },
    aim: "See why the six steps come in this order, and what goes wrong if you skip one.",
    link: { e: "Your grandparents are the interviewer. Ask, picture a day, simple way, improve it, book it, check it: that's understand, examples, brute force, optimise, code and test.", c: "The six buttons are the six steps of the method. Each one uses what the steps before it found out, so the order matters. Nobody types before the plan is agreed." },
    story: { e: "You plan a trip to the lake with your grandparents. The ticket office closes in 45 minutes.", c: "You have 45 minutes: \"Return the index of the first character in a string that doesn't repeat.\"" },
    task: { e: "Find out what each step gives to the steps after it.", c: "Find out what each step gives to the steps after it." },
    press: { e: "Press a step to do it next. A pale one has nothing new to give right now.", c: "Press a step to do it next. A pale one has nothing new to give right now." },
    watch: { e: "What you tell your grandparents after each step. Which step uses it again later?", c: "What you tell the interviewer after each step. Which step uses it again later?" },
    got: { e: "The six steps have an order for a reason: each one uses what came before it. If you never ask about rain, you have no rainy day to check. And once the trip is booked, every change costs extra time.", c: "The six steps have an order for a reason: each one uses what came before it. If you never ask about a special case, you have no example to test it. And once there is code, every change costs extra time." },
    quiz: { q: "One step goes wrong, and all the others are done well. Which one harms the most steps after it?",
      opts: [{ e: "Booking", c: "Code" }, { e: "Asking", c: "Understand" }, { e: "Finding a simple way", c: "Brute force" }], a: 1,
      why: { e: "Every later step uses its answers. What you never asked is missing in the days you picture, in the plan and in the check. A mistake in the simple way or in the booking still shows up in the check.", c: "Every later step uses its answers. A case you never asked about is missing in the examples, in the code and in the tests. A mistake in the brute force or in the code still shows up in the test." } },
    second: ["Interview", "speak"],
    start: { first: ["ask", "ex", "slow", "fast", "code", "test"] },
    turn: { inp: { first: ["code", "test"] }, e: "The same trip, but you book at once and ask nothing. Will your check find what's missing?", c: "The same problem, but you type at once and ask nothing. Will your test find what's missing?" },
    tries: [
      { n: "Minute 0, nothing done yet", inp: FRESH },
      { n: { e: "Checked, but with a hole", c: "All tests pass, still wrong" }, inp: { first: ["ex", "slow", "code", "test"] } },
      { n: { e: "The better way comes late", c: "Optimising after the code" }, inp: { first: ["ask", "code", "ex", "test", "slow", "fast"] } },
    ],
    random(r) { const K = Object.keys(COST).sort(), L = []; for (let i = 0, n = Math.floor(r() * 4); i < n; i++) { const k = K[Math.floor(r() * 6)]; if (!L.includes(k) && (k !== "test" || L.includes("code"))) L.push(k); } return { first: L }; },
    hint: { e: "Press the steps in any order. A pale one has nothing new to give right now.", c: "Press the steps in any order. A pale one has nothing new to give right now." },
    run({ first }, add) {
      const s = { ...PLAYER.copy(NEW), quiz: [] };
      add(null, s, first[0] === "code" ? "You know one sentence so far: they want to go to the lake. It sounds easy, so you want to book at once, without a question." : first.length ? "You know one sentence so far: they want to go to the lake. Six steps can turn that into a plan, and you have 45 minutes." : "You know one sentence so far, and the clock starts. What do you do first?", first[0] === "code" ? "It looks easy, so you want to type at once, without a question." : first.length ? "You know one sentence so far: what to return. Six steps can turn that into tested code, and you have 45 minutes." : "The clock starts. What do you do first?");
      for (const k of first) if (!s.over && !off[k](s)) press(s, k, add);
      return outOf(s);
    },
    // the six steps are pressed in the picture. The only button gives the clock back
    acts: s => [{ k: "zero", ic: "repeat", n: "Start again from minute 0", off: !s.t }],
    tap: (k, s) => s.over || off[k](s) ? undefined : { act: k },
    act(s, key, add, inp, o) { s.mine = true; press(s, key, add, o && o.skipped ? "(The part before this was played to its end.) " : ""); },
    draw(s, { code }) {
      const v = x => code ? x.c : x.e, w = code ? x => x === null ? "None" : String(x) : x => x === null ? "nothing" : x === -1 ? "museum" : "lake", b = s.built, half = b && b.half;
      const row = i => { const tested = s.got.length > i, bad = tested && s.got[i] !== WANT[i]; return { k: "r" + i, cells: [code ? `"${IN[i]}"` : i ? "Rainy" : "Sunny", w(WANT[i]), half ? "unfinished" : tested ? w(s.got[i]) : b ? "not checked" : "–"], cls: half || bad ? "bad" : tested ? "ok" : "" }; };
      const rows = []; if (s.ex) rows.push(row(0)); if (s.ex === 2) rows.push(row(1)); else if (s.probe && !(b && b.edge)) rows.push({ k: "r1", cells: [code ? `"${IN[1]}"` : "Rainy", s.asked ? w(-1) : "?", half ? "unfinished" : w(null)], cls: "bad" });
      const L = [], put = (k, e, c, cls) => L.push({ k, v: code ? c : e, cls });
      if (code) {
        if (s.asked && !(b && b.edge)) put("n1", "", "# all repeat: return -1", "wait");
        if (s.fast ? !(b && b.fast) : s.said && !b) put("n2", "", s.fast ? "# count once, then look: O(n)" : "# count again each time: O(n²)", "wait");
        if (half) put("h", "", "# not finished…", "bad");
        else if (b) put("d", "", `def first_unique(s):\n${b.fast ? "    counts = Counter(s)\n" : ""}    for i, ch in enumerate(s):\n        if ${b.fast ? "counts[ch]" : "s.count(ch)"} == 1:\n            return i${b.edge ? "\n    return -1" : ""}`, s.got.includes(null) ? "bad" : "");
      } else {
        if (s.asked && !(b && b.edge)) put("n1", "Idea: the museum if it rains", "", "wait");
        if (s.fast ? !(b && b.fast) : s.said && !b) put("n2", s.fast ? "Idea: train and short bus, 55 min" : "Idea: three buses, 2 h 40 min", "", "wait");
        if (half) put("h", "Half a booking", "", "bad");
        else if (b) { put("r", b.fast ? "Booked: train and short bus, 55 min" : "Booked: three buses, 2 h 40 min"); if (b.edge) put("e", "Booked: the museum if it rains"); }
      }
      const steps = k => s.log.map((x, i) => x.k === k ? i + 1 : 0).filter(Boolean), last = s.log.length && s.log[s.log.length - 1].k;
      return [
        { t: "cells", k: "steps", can: "Press a step to do it next", cap: `The six steps: ${s.t} of ${TOTAL} minutes used`, items: Object.keys(NAMES).map(k => { const L = steps(k), no = s.over || off[k](s); return { k, pic: code ? undefined : NAMES[k].pic, v: v(NAMES[k]), sub: L.length ? "step " + L.join(", ") : "\u00a0", tap: no ? undefined : k, lbl: `Do this next: ${v(NAMES[k])}`, cls: k === last ? "on" : L.length ? "seen" : no ? "dim" : "" }; }) },
        { t: "time", more: true, left: 4, max: TOTAL, tick: 5, cap: `Minutes used: ${s.t} of ${TOTAL}`, alt: "The steps so far, along the 45 minutes: " + (s.log.map(x => v(NAMES[x.k])).join(", ") || "none"), lanes: [{ n: "", bars: s.log.map((x, i) => ({ k: i, a: x.a, b: x.b, v: x.b - x.a > 9 ? v(NAMES[x.k]).split(" ")[0] : v(NAMES[x.k])[0], cls: i === s.log.length - 1 ? "on" : "seen" })) }], now: s.t },
        { t: "chat", items: [...(s.log.length ? [] : [{ k: "q", pic: code ? "boss" : "oldwoman", who: code ? "Interviewer" : "Grandma", v: v(s.them) }]), ...(s.me ? (s.caught ? [["them", s.them], ["me", s.me]] : [["me", s.me], ["them", s.them]]).map(([k, x]) => k === "me" ? { k: "m" + s.log.length, pic: "person", me: true, who: "You", v: v(x) } : { k: "t" + s.log.length, pic: code ? "boss" : s.caught ? "oldman" : "oldwoman", who: code ? "Interviewer" : s.caught ? "Grandpa" : "Grandma", v: v(x) }) : [])] },
        { t: "table", more: true, half: true, cols: code ? ["Example", "Should be", "Code gives"] : ["Example day", "They want", "Plan gives"], rows, empty: code ? "no examples yet" : "no days yet" },
        { t: "lines", k: "have", more: true, half: true, prose: !code, cap: code ? "On your screen" : "On your paper", items: L, empty: code ? "no notes, no code" : "nothing yet" },
      ];
    },
    goals: [
      { n: { e: "From minute 0: skip one step, and still end with the train and with both days checked", c: "From minute 0: skip one step, and still end with O(n) and with both examples passed" }, hint: { e: "Which step only makes another one quicker?", c: "Which step only makes another one quicker?" }, how: { e: "It leaves out the simple way. Without it, you don't know what wastes time, so finding the train takes 10 minutes instead of 6. Both days still work, after 32 minutes.", c: "It leaves out the brute force. Then there's no waste to point at, so optimising takes 10 minutes instead of 6. Both examples still pass, after 32 minutes." }, ok: x => x.s.done && new Set(x.s.log.map(l => l.k)).size === 5, by: { inp: FRESH, acts: ["ask", "ex", "fast", "code", "test"] } },
      { n: { e: "From minute 0: let the check go well, although the plan has a hole", c: "From minute 0: let every example pass, although the code is wrong" }, hint: { e: "The check only looks at the days on your paper. Which day is missing if you never ask?", c: "The test only runs the examples you have. Which one is missing if you never ask?" }, how: { e: "It never asks, so only the sunny day is on the paper. The check goes well, because it can't show what nobody thought of.", c: "It never asks, so only the normal example is there. The test passes, because it can't show a case that nobody thought of." }, ok: x => x.acts.length > 0 && x.s.ex === 1 && x.s.got.length === 1 && x.s.built && !x.s.built.half && !x.s.built.edge && x.s.tested === mark(x.s), by: { inp: FRESH, acts: ["ex", "code", "test"] } },
      { n: { e: "From minute 0: book first, and still end with a plan that works on both days", c: "From minute 0: type the code first, and still end with both examples passed" }, hint: { e: "Ask now, and the plan has a hole. Which step closes it, and how do you know that it's closed?", c: "Ask now, and the code has a hole. Which step closes it, and how do you know that it's closed?" }, how: { e: "It asks after booking, so it has to open the finished booking again: 4 more minutes. Then both days work, but only with the slow buses.", c: "It asks after typing, so it has to go back into finished code: 4 more minutes. Then both examples pass, but only with the slow version." }, ok: x => x.s.log.length > 0 && x.s.log[0].k === "code" && x.s.got.length === 2 && x.s.got[1] === -1, by: { inp: FRESH, acts: ["code", "ask", "ex", "code", "test"] } },
    ],
    think: ["Ask of every step: <b>what does it give me for later?</b> Questions give tricky examples. Examples become tests. The slow way shows what to improve.", "The more finished something is, the more a change costs. So settle the questions while everything is still only words.", "Lost in the middle of a problem? Don't look for the answer. Look for <b>which step you're in</b>, and say its sentence.", "Always have something that works before you try something clever."],
    life: ["A builder draws the house and asks for a yes before pouring concrete. Moving a line is cheap, moving a wall isn't.", "Before cooking for guests, you ask what they can't eat. Finding out at the table means cooking twice.", "Pilots go through the same checklist before every flight, so that nerves or routine can't make them forget a step."],
    map: [["Asking what to do if it rains", "1. Understand: repeat the task, ask about special cases"], ["Picturing a sunny and a rainy day", "2. Examples: one normal, one tricky"], ["Three buses: slow, but it works", "3. Brute force, with its Big-O"], ["Removing the waiting, and getting a yes", "4. Optimise: name the waste, agree the plan"], ["Booking", "5. Code: comments first, then fill them in"], ["Going through both days again", "6. Test: trace the examples from step 2"]],
    limit: "The minutes are a model: they follow the rough times of this lesson, and those for repairs are invented. A real round never runs so evenly. In a real talk you also jump back a step now and then, and that's fine as long as you say so.",
    pre: `from collections import Counter
def once(s, fast, edge):
    counts = Counter(s) if fast else None
    for i, ch in enumerate(s):
        if (counts[ch] if fast else s.count(ch)) == 1:
            return i
    return -1 if edge else None
def play(todo):
    IN, t, asked, ex, said, fast, built, tested, got, over, done = ["leetcode", "aabb"], 0, False, 0, False, False, None, None, [], False, False
    for k in todo:
        if k == "zero":
            t, asked, ex, said, fast, built, tested, got, over, done = 0, False, 0, False, False, None, None, [], False, False
            continue
        real = built not in (None, "half")
        if over or (k == "ask" and asked) or (k == "ex" and (ex == 2 or (ex == 1 and not asked))) or (k == "slow" and said) or (k == "fast" and fast): continue
        if (k == "code" and built == (fast, asked)) or (k == "test" and (built is None or tested == (built, ex))): continue
        small = k == "code" and real and built[0] == fast
        cost = {"ask": 3, "ex": 2 if ex else 3, "slow": 2, "fast": 6 if said else 10, "code": 4 if small else 8 if real else 12, "test": 4}[k]
        if t + cost > 45:
            t, over = 45, True
            if k == "code" and not small: built = "half"
            continue
        t += cost
        if k == "ask": asked = True
        elif k == "ex": ex = 2 if asked else 1
        elif k == "slow": said = True
        elif k == "fast": fast = True
        elif k == "code": built = (fast, asked)
        else:
            tested, got = (built, ex), [once(x, *built) for x in IN[:ex]]
            done = over = built[0] and got == [0, -1]
    return {"t": t, "over": over, "done": done, "got": got, "built": built if built in (None, "half") else [once(x, *built) for x in IN]}`,
    py: (inp, acts) => `play(${JSON.stringify(inp.first.concat(acts))})`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== method.learn ====
// Spaced repetition: put a few reviews on a calendar and watch what is left on day 30 and on day 60.
(() => {
  const FIRST = 2, TEST = 30, LATER = 60, GAIN = { recall: 36, read: 6 }, MAX = 5;
  // the model: after `half` days, half of it is gone. A review brings everything back, and changes `half`:
  // most when about half was still there, little when nearly all or nearly nothing was.
  const left = (days, half) => .5 ** (days / half);
  const grow = (half, know, kind) => know * half * (1 + GAIN[kind] * know * (1 - know) ** 2) + (1 - know) * FIRST;
  function model(days, kind) { let half = FIRST, last = 0; const R = []; for (const d of days) { const know = left(d - last, half), old = half; half = grow(half, know, kind); R.push({ d, know, old, half, gap: d - last }); last = d; } return { R, half, last, a: left(TEST - last, half), b: left(LATER - last, half) }; }
  const ten = x => Math.round(10 * x), about = (x, w) => { const n = ten(x); return n === 0 ? `hardly any ${w}s` : n === 10 ? `nearly all 10 ${w}s` : `about ${n} of 10 ${w}s`; };
  const D = h => { const n = Math.max(1, Math.round(h)); return n + (n === 1 ? " day" : " days"); }, revs = n => n + (n === 1 ? " review" : " reviews");
  const good = [2, 7, 16, 29];
  PLAY({
    id: "method.learn",
    name: { e: "Ten words before the trip", c: "Ten solved problems before the interview" },
    aim: { e: "See on which days a few short reviews help the most, so that the words stay for months.", c: "See on which days a few re-solves help the most, so that solved problems stay solved." },
    link: { e: "Covering the word and remembering it is active recall. Longer and longer breaks between the days are spaced repetition. A word is like a problem you solved.", c: "Solving again from a blank page is active recall, and growing gaps between the reviews are spaced repetition. The line shows how many of the ten you can still solve." },
    story: { e: "You learn ten Spanish words today. Your trip starts on day 30. On day 60 a friend from there visits you.", c: "You solved ten problems today. Your first interview is on day 30, the next one on day 60." },
    task: { e: "Find out which days help the words to stay until day 60.", c: "Find out which review days keep the problems solvable until day 60." },
    press: { e: "Press a day to go over the words on it. Press it again to take it away.", c: "Press a day to plan a review. Press it again to remove it." },
    watch: { e: "How fast the line falls after each time you go over the words.", c: "How fast the line falls after each review." },
    got: { e: "What you learn once fades fast. Pull it back from memory just before it's gone, and it lasts longer each time. So if it has to last, a few reviews with growing gaps beat many in a row, and beat just reading it again.", c: "A problem solved once fades fast. Solve it again from a blank page just before you'd forget it, and it lasts longer each time. So to make it last, a few reviews with growing gaps beat many in a row, and beat rereading." },
    quiz: { q: { e: "You go over your words, and every one comes back without effort. When do you go over them again?", c: "You solve an old problem again, and this time it's easy. When do you solve it again?" },
      opts: ["Tomorrow again, to be on the safe side", { e: "Never again, because you know them now", c: "Never again, because you know it now" }, "After a longer gap than last time"], a: 2,
      why: { e: "Easy means that your memory had little to do, so tomorrow would add even less. But without any review, words fade too. Each time it goes well, wait a bit longer.", c: "Easy means that your memory had little to do, so tomorrow would add even less. But without any review, it fades too. Each time it goes well, let the next gap be longer." } },
    second: ["Practice", "practice"],
    start: { days: good, kind: "recall" },
    turn: { inp: { days: [1, 2, 3, 4], kind: "recall" }, e: "The same four times, but all in the first four days. How many words are left for the trip?", c: "The same four reviews, but all in the first four days. How many problems are left on day 30?" },
    inputs: [{ k: "kind", n: { e: "How you go over them", c: "How you review" }, t: "pick", opts: [["recall", { e: "Cover them and remember", c: "Solve again from a blank page" }], ["read", { e: "Just read them again", c: "Reread your old solution" }]] }],
    tries: [
      { n: "Begin only in the third week", inp: { days: [18, 20, 23, 27], kind: "recall" } },
      { n: { e: "The last four days before the trip", c: "The last four days before the interview" }, inp: { days: [26, 27, 28, 29], kind: "recall" } },
      { n: { e: "Spread out, but only reading", c: "Spread out, but only rereading" }, inp: { days: good, kind: "read" } },
      { n: { e: "Never again", c: "No reviews" }, inp: { days: [], kind: "recall" } },
    ],
    random(r) { const n = Math.floor(r() * (MAX + 1)), a = new Set(); while (a.size < n) a.add(1 + Math.floor(r() * 29)); return { days: [...a].sort((x, y) => x - y), kind: r() < .7 ? "recall" : "read" }; },
    check: ({ days }) => days.length <= MAX ? "" : "Five reviews at most.",
    hint: { e: "Press a day to go over the words on it, press again to take it away. There is time for five. A sixth moves the nearest one.", c: "Press a day to plan a review, press again to remove it. There is time for five. A sixth moves the nearest one." },
    run({ days, kind }, add) {
      const M = model(days, kind), s = { upto: 0, day: 0, i: 0, end: false }, rec = kind === "recall", asked = {}, once = (k, q) => asked[k] ? null : (asked[k] = 1, q);
      let mid = 0;
      add(null, s, "Today you know all ten. But what you have met only once fades quickly: if you do nothing, half is gone in 2 days.", "Today you can solve all ten. That feels like learning, but solved once fades quickly: if you do nothing, half is gone in 2 days.");
      M.R.forEach((r, i) => {
        const easy = r.know > .85, late = r.know < .15, hard = !late && r.know < .4999, w = r.gap === 1 ? "one day" : r.gap + " days";
        Object.assign(s, { day: r.d, upto: r.d, i });
        add(null, s, `Day ${r.d}, ${w} later: ${about(r.know, "word")} ${ten(r.know) === 1 ? "is" : "are"} left. ${easy ? "They come without any effort." : late ? "That was a long wait. Most feel like new words." : hard ? "You remember some, but more than half are gone." : ["Some come at once, others only after a while.", "You have to think, but you find more than you expected.", "They feel far away, and still most of them are there."][mid % 3]}`,
          `Day ${r.d}, ${w} later: ${ten(r.know) ? "you can still solve " + about(r.know, "problem") : "you can solve hardly any of them now"}. ${easy ? "You still see the code in front of you." : late ? "That was too long. You don't even remember which idea you used." : hard ? "You remember some ideas, but more than half are gone." : ["The idea comes back, but you have to work for it.", "You have to think, but you remember more than you expected.", "It feels far away, but the main idea is still there."][mid % 3]}`);
        Object.assign(s, { i: i + 1 });
        const same = D(r.half) === D(r.old), h = `Now half is gone after ${D(r.half)}${same ? ", the same as before" : `, before it was ${D(r.old)}`}.`;
        const ask = !rec ? once("read", { q: { e: "You read the list again, and every word looks familiar. What does that tell you about next week?", c: "You reread your solution and nod at every line. What does that tell you about next week?" }, opts: [{ e: "That the words will stay", c: "That you will be able to write it" }, { e: "Very little", c: "Very little" }, { e: "That you need no more reviews", c: "That this problem is finished" }], a: 1, why: { e: "Knowing a word when you see it is easy. On the trip, nobody shows you the word first.", c: "That's recognition. In an interview you start from an empty page, and that takes recall." } })
          : easy ? once("easy", { q: { e: "You still know almost all of them, and go over them anyway. How much does it help?", c: "You could still solve almost all of them, and do them again anyway. How much does it help?" }, opts: [{ e: "A lot, because it goes so well", c: "A lot, because it goes so well" }, { e: "Only a little, because it's too easy", c: "Only a little, because it's too easy" }, { e: "It makes you forget faster", c: "It makes you forget faster" }], a: 1, why: { e: "It feels great, but your memory has nothing to do. What makes it stronger is pulling something back that was about to go.", c: "Feeling fluent isn't learning. A review does most when the answer is about to go and you still find it." } })
          : late ? once("late", { q: { e: "Most words are gone. What does going over them do now?", c: "Most of it is gone. What does the review do now?" }, opts: [{ e: "They come back stronger than ever", c: "It makes the memory stronger than ever" }, { e: "Nothing at all, it was all for nothing", c: "Nothing, the first time was wasted" }, { e: "You mostly start again from the beginning", c: "You mostly start again from the beginning" }], a: 2, why: { e: "You can't pull back what isn't there. So you learn those words a second time, and they fade quickly again.", c: "Recall needs something to recall. What is gone has to be learned again, and then it fades quickly again." } })
          : hard ? once("hard", { q: { e: "More than half are gone. What would have been a better day for this?", c: "More than half are gone. What would have been a better day for this review?" }, opts: [{ e: "A later one: the harder, the better", c: "A later one: the harder, the better" }, { e: "A slightly earlier one", c: "A slightly earlier one" }, { e: "It makes no difference", c: "It makes no difference" }], a: 1, why: { e: "Only the words you can still pull back get stronger. The best moment is hard, but not hopeless.", c: "Only what you can still recall gets stronger. The best moment is hard, but not hopeless." } })
          : once("mid", { q: { e: "It takes effort now, and some words are gone. Did you wait too long?", c: "It takes effort now, and some are gone. Did you wait too long?" }, opts: [{ e: "Yes, better go over them while they are easy", c: "Yes, reviews should feel easy" }, { e: "No, this effort is what makes them stay", c: "No, this effort is what makes it stick" }, { e: "It makes no difference when you do it", c: "It makes no difference when you do it" }], a: 1, why: { e: "Pulling a word back just before it's lost tells your memory: this one is needed. After that it stays longer.", c: "Recalling something just before you'd lose it strengthens it most. That's the idea of spaced repetition." } });
        add(null, s, `${!rec ? "All ten look familiar while you read. But you didn't have to find them yourself." : easy ? "Easy, so it adds little." : late ? "You learn nearly all of them once more." : hard ? "You pull some of them back, and learn the others again." : ["You look at the blank side, think hard, and bring many of them back.", "Pulling them back took effort, and that makes them stay longer.", "Hard again, and worth it again."][mid % 3]} ${h}`,
          `${!rec ? "You nod at every line. But you followed the idea, you didn't find it." : easy ? "You type it again almost without thinking, so it adds little." : late ? "You have to work out nearly all of them again." : hard ? "Some you can still write from memory, the others you study again." : ["You start from an empty editor and struggle for a while. That's the review that counts.", "You write it from memory, slowly. The effort is what makes it last.", "Hard again, and worth it again."][mid % 3]} ${h}`, ask);
        if (!easy && !late && !hard) mid++;
      });
      Object.assign(s, { day: TEST, upto: TEST, i: days.length });
      const band = x => ten(x) >= 8 ? 0 : ten(x) >= 4 ? 1 : 2, wait = TEST - M.last, n = days.length;
      add(null, s, `The trip starts, ${wait === 1 ? "one day" : wait + " days"} after you last ${n ? "went over" : "saw"} the words. ${["Your Spanish is ready.", "Some words are there when you need them, others not.", "You recognise a few, but they don't come when you want to speak."][band(M.a)]}`, `Interview day, ${wait === 1 ? "one day" : wait + " days"} after ${n ? "your last review" : "you solved them"}. ${["Whichever of the ten comes up, you can probably write it.", "It depends on which one they ask.", "\"I have solved this one!\" But you can't remember how."][band(M.a)]}`,
        n ? { q: { e: `${revs(n)} are done. How many of the ten words do you know on day 30?`, c: `${revs(n)} are done. How many of the ten can you still solve on day 30?` }, opts: ["8 or more", "4 to 7", "3 or fewer"], a: band(M.a), why: { e: `${wait === 1 ? "One day has" : wait + " days have"} passed since the last time, and half is gone after ${D(M.half)}.`, c: `${wait === 1 ? "One day has" : wait + " days have"} passed since the last review, and half is gone after ${D(M.half)}.` } } : null);
      Object.assign(s, { day: LATER, upto: LATER, end: true });
      // why it ended like this, read off the reviews themselves
      const some = f => M.R.some(f), easy = some(r => r.know > .85), lost = some(r => r.know < .15), fresh = M.a >= .75, one = n === 1;
      const E = !n ? ["One evening of learning, and almost nothing is left. That isn't a bad memory, it's how memory works.", "Solved once, and gone. That's why 200 problems can leave so little behind."]
        : M.b >= .65 ? [`${n} short reviews, and a month after the trip starts the words are still there. ${easy ? "Some came too early to help much, but the long gaps did the work." : "Each one came when remembering was hard, but still possible."}`, `Still there on day 60, with no work in between. ${easy ? "Some reviews came too early to help much, but the long gaps did the work." : "Each review came when it was hard, but still possible, so the next gap could be longer."}`]
        : !rec ? fresh ? ["You had just read them, so they were there for the trip. A month later they are gone: reading alone hardly makes them stay.", "Just reread, so it was there on day 30. A month later it's gone: rereading alone hardly makes it stick."] : ["Reading felt easy each time, and that was the problem. On the same days, covering the words and remembering them would have helped far more.", "Rereading felt smooth, but trained the wrong thing. On the same days, solving them from a blank page would have helped far more."]
        : M.R[0].d > 14 && !fresh ? ["You started so late that everything was gone, and there was too little time left. Start in the first week, and leave gaps.", "You started so late that everything was gone, and there was too little time left. Start in the first week, and leave gaps."]
        : M.R[0].d > 14 ? [`${one ? "Going over them shortly before" : "Learning in the last days"} is fine for the trip, but it doesn't last. Start in the first week, and leave gaps.`, `Fine for day 30, but it doesn't last until the next interview. ${one ? "One late review" : "Cramming"} holds for days, not for weeks.`]
        : easy ? ["You can do better with the same work. Some reviews came so soon after the one before that they were too easy.", "The same number of reviews can do more. Some came so soon after the one before that they were too easy."]
        : lost ? ["One wait was so long that nearly everything was gone, and you had to start again. Go over them while something is left.", "One gap was so long that nearly everything was gone, and you had to start again. Review while something is left."]
        : M.last > 21 ? ["Not bad. Begin after two days, and let each gap be longer than the one before.", "Not bad. Review after two days, then let each gap be longer than the one before."]
        : n < MAX ? [`${one ? "A good start, but once" : "Good gaps, but " + n + " times"} is not enough for so long. Add one more, after a longer gap than the last one.`, `${one ? "A good start, but one review" : "Good gaps, but " + n + " reviews"} can't hold it for so long. Add one more, after a longer gap than the last one.`]
        : ["Not bad, but the gaps could grow more. Try two days, then about a week, then two weeks.", "Not bad, but the gaps could grow more. Try two days, then about a week, then two weeks."];
      add(null, s, E[0], E[1]);
      return { day30: M.a, day60: M.b, half: M.half };
    },
    draw(s, { inp, code }) {
      const M = model(inp.days, inp.kind), w = code ? "problems" : "words", pts = [], never = []; let half = FIRST, last = 0, j = 0;
      for (let x = 0; x <= LATER; x++) never.push([x, 10 * left(x, FIRST)]);
      for (let x = 0; x <= s.upto + 1e-9; x += .5) { pts.push([x, 10 * left(x - last, half)]); if (j < s.i && M.R[j] && M.R[j].d === x) { half = M.R[j].half; last = x; j++; pts.push([x, 10]); } }
      if (pts.length === 1) pts.push([.01, 10]);
      const now = pts[pts.length - 1], cells = Array.from({ length: TEST }, (_, i) => i + 1).map(d => { const on = inp.days.includes(d); return d === TEST ? { v: "30", pic: code ? undefined : "plane", cls: s.day === TEST ? "on" : code ? "dim" : "" } : { v: d, tap: "d" + d, lbl: `Day ${d}: ${on ? "review planned, press to remove" : "press to plan a review"}`, cls: on ? (s.day === d ? "on" : d < s.day ? "seen" : "wait") : "" }; });
      const A = s.day >= TEST, val = x => ten(x) + " of 10";
      return [
        { t: "plot", half: true, h: 150, mw: 520, x: [-1.5, 61], y: [-.7, 10.8], xt: [0, 10, 20, 30, 40, 50, 60], yt: [0, 5, 10], xn: "day", cap: `Day ${s.day}: you ${code ? "can solve" : "know"} ${val(now[1] / 10)} (grey: ${code ? "no reviews" : "doing nothing"})`, alt: `How many of the ten ${w} are left on each day`,
          lines: [{ pts: never, cls: "dim" }, { pts, cls: "on" }],
          dots: [...M.R.slice(0, s.i).map(r => ({ k: "r" + r.d, x: r.d, y: 10 * r.know, r: 4, cls: "seen" })), ...(s.end ? [{ k: "t30", x: TEST, y: 10 * M.a, r: 5, cls: "seen" }] : []), { k: "me", x: now[0], y: now[1], r: 7, cls: s.end ? (M.b >= .65 ? "ok" : M.b < .35 ? "bad" : "on") : "on" }] },
        { t: "grid", half: true, can: code ? "Press a day to plan a review" : "Press a day to go over the words", cap: `${code ? "Your reviews" : "Your days"}: ${inp.days.join(", ") || "none yet"} (${code ? "interview" : "trip"}: day 30)`, cells: [0, 7, 14, 21, 28].map(i => cells.slice(i, i + 7)) },
        { t: "vars", more: true, items: [["day 30", A ? val(M.a) : "?", A ? (M.a >= .75 ? "ok" : "") : ""], ["day 60", s.end ? val(M.b) : "?", s.end && M.b >= .65 ? "ok" : ""]] },
      ];
    },
    tap(k, s, inp) {
      const d = +k.slice(1);
      if (inp.days.includes(d)) inp.days = inp.days.filter(x => x !== d);
      else { if (inp.days.length >= MAX) { const near = inp.days.reduce((a, x) => Math.abs(x - d) < Math.abs(a - d) ? x : a); inp.days = inp.days.filter(x => x !== near); } inp.days = [...inp.days, d].sort((a, b) => a - b); }
      return { inp };
    },
    goals: [
      { n: { e: "Go over the words only three times, and still know 6 or more on day 60", c: "Only three reviews, and still solve 6 or more on day 60" }, hint: { e: "The first wait can be short. How long can the last one be, with about half of the words left?", c: "The first gap can be short. How long can the last one be, with about half still there?" }, how: { e: "It uses days 2, 8 and 28. Each wait is longer than the one before, and each time about half is left. That's when remembering helps most.", c: "It uses days 2, 8 and 28. Each gap is longer than the one before, and each time about half is left. That's when a review helps most." }, ok: x => x.end && x.inp.days.length === 3 && x.result.day60 >= .55, by: { inp: { days: [2, 8, 28], kind: "recall" } } },
      { n: { e: "Be perfect on day 30 (9 or more), but know 3 or fewer on day 60", c: "Solve 9 or more on day 30, but 3 or fewer on day 60" }, hint: { e: "Which days help for a day or two, but not for a month?", c: "Which reviews help for a day or two, but not for a month?" }, how: { e: "It uses the last three days before the trip. Everything is fresh on day 30, but the words never had to last, so a month later most are gone.", c: "It uses the last three days before the interview. All is fresh on day 30, but nothing ever had to last, so a month later most is gone." }, ok: x => x.end && x.result.day30 >= .85 && x.result.day60 < .35, by: { inp: { days: [27, 28, 29], kind: "recall" } } },
      { n: { e: "Only two reviews, none after day 16, and still know 4 or more on day 30", c: "Only two reviews, none after day 16, and still solve 4 or more on day 30" }, hint: { e: "Begin early. Then wait until about half of the words are left.", c: "Begin early. Then wait until you can solve only about half of them." }, how: { e: "It uses days 2 and 9. Both times about half is left, so both times remembering is hard but possible, and the words stay longer.", c: "It uses days 2 and 9. Both times about half is left, so each review is hard but possible, and the next one can wait longer." }, ok: x => x.end && x.inp.days.length === 2 && x.inp.days[1] <= 16 && x.result.day30 >= .35, by: { inp: { days: [2, 9], kind: "recall" } } },
    ],
    think: ["Close the book first. If you can't produce the answer yourself, you <b>recognise</b> it, but you don't know it yet.", "A review should feel a little hard. Too easy: wait longer next time. Nothing left: come back sooner.", "Let the gaps grow: two days, a week, a few weeks.", "Fewer things, met several times, beat many things met once."],
    life: ["Flashcard apps bring a card back just before you'd forget it, and wait longer each time you know it.", "Many actors learn their lines by covering the page and speaking, not by reading the play again and again.", "In this course, problems you solved come back in Today's plan as \"Re-solve\"."],
    map: [["A word you learned", "A problem you solved"], ["Covering the word and remembering it", "Solving it again from a blank page (active recall)"], ["Reading the list again", "Rereading your old solution"], ["Longer and longer breaks", "Spaced repetition"], ["All of it in the last days", "Cramming"]],
    limit: "This is a small model with invented numbers: at the start half is gone after 2 days, and a review helps most when about half is left. Real memory differs from person to person and from topic to topic. That spacing and recalling beat cramming and rereading is well tested. The exact days are not.",
    pre: `def learn(days, kind):
    half, last = 2.0, 0
    for day in days:
        know = 0.5 ** ((day - last) / half)
        gain = 36 if kind == "recall" else 6
        half = know * half * (1 + gain * know * (1 - know) ** 2) + (1 - know) * 2
        last = day
    return {"day30": 0.5 ** ((30 - last) / half), "day60": 0.5 ** ((60 - last) / half), "half": half}`,
    py: ({ days, kind }) => `learn(${JSON.stringify(days)}, "${kind}")`, tol: 1e-9,
  });
})();
// ==== method.mock ====
// Mock interviews: a weak spot only shows when the rehearsal has the condition that brings it out. One review, one fix.
(() => {
  // worst first. on: the condition that brings it out
  const SPOT = {
    watch: { e: "Quiet voice", c: "Goes silent", ye: "With people in the seats your voice gets small. In your room it never did.", yc: "With someone watching, you think without a word for two minutes. Alone, you never noticed.", pe: "You practise speaking to the last row, with your family sitting there.", pc: "You solve two easy problems aloud, saying each thought, until talking feels normal." },
    nolook: { e: "Lost lines", c: "Syntax gaps", ye: "Without the script in your hand, two lines are gone. You had been reading them all along.", yc: "You can't recall how to sort a dict by value. At home you looked it up each time without noticing.", pe: "You learn those two lines by heart, on the way to school.", pc: "You write that sort from memory every morning: <code>sorted(d.items(), key=...)</code>." },
    clock: { e: "Slow change", c: "Too slow", ye: "The music doesn't wait. You are still changing your costume when your next scene starts.", yc: "The 45 minutes are over before you get to test. Without a timer it felt fine.", pe: "You practise only the change of costume, ten times, with a watch.", pc: "You practise in parts: 10 minutes to a plan, 20 minutes to code, always with a timer." },
    unseen: { e: "Surprises", c: "Gets stuck", ye: "The letter isn't on the table, and you stand still. At home nothing was ever missing.", yc: "A new problem, and no idea how to begin. With problems you knew, you were just remembering.", pe: "You practise carrying on: if something is missing, you mime it and play on.", pc: "You take new problems and only find the approach, 10 minutes each, without coding." },
    end: { e: "Weak ending", c: "No testing", ye: "Now you reach the last scene in time, and it turns out you rush through it. Before, you never got that far.", yc: "Now there is time left at the end, and you say \"done\" without a test. Before, you never got that far.", pe: "You practise the last scene on its own, slowly, until it is as good as the first.", pc: "You trace one example and the empty input after every problem, before you say \"done\"." },
  };
  const COND = { watch: { pic: "people", e: "People sit and watch", c: "Someone plays the interviewer" }, nolook: { pic: "bag", e: "The script stays in the bag", c: "No looking things up" }, clock: { pic: "music", e: "The music plays, no breaks", c: "45-minute timer, no pause" }, unseen: { pic: "box", e: "A friend hides something", c: "A problem you haven't seen" }, note: { pic: "pencil", e: "After: write down one thing to fix", c: "After: scorecard, one thing to fix" } };
  const KEYS = Object.keys(SPOT), SW = Object.keys(COND), low = t => t.toLowerCase(), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cap1 = t => t[0].toUpperCase() + t.slice(1);
  PLAY({
    id: "method.mock",
    name: { e: "Why did it go well at home, and not on the night?", c: "What does your mock interview show you?" },
    aim: { e: "See why a weak spot stays hidden until a rehearsal has the thing that brings it out.", c: "See why a mock must feel like the real interview, and why you fix one thing after each one." },
    link: { e: "The rehearsal is the mock interview, and opening night is the real one. People, music and no script are the real conditions. The one thing you write down is the debrief.", c: "Each condition brings out one weak spot: a person watching, no lookups, a clock, a new problem. The debrief after the mock picks one of them to practise." },
    story: { e: "You act in the school play. You have five weak spots, but you don't know about them yet.", c: "You have five weak spots in interviews, but you haven't noticed them yet." },
    task: { e: "Find out which weak spots the rehearsals bring out, and what goes wrong on opening night.", c: "Find out which weak spots the mocks bring out, and what goes wrong on the real day." },
    press: { e: "Press a thing in the list to switch it on or off for every rehearsal.", c: "Press a condition to switch it on or off for every mock." },
    watch: { e: "The word next to each weak spot: hidden, noticed or fixed. Which ones stay hidden, and why?", c: "The word next to each weak spot: hidden, noticed or fixed. Which ones stay hidden, and why?" },
    got: { e: "A rehearsal can only show you what it tests. Without people in the seats, a quiet voice stays hidden until opening night. And finding a weak spot is only half the work: the other half is practising until it's gone.", c: "A mock can only show you what it tests. Without a clock, being too slow stays hidden until the real day. And finding a weak spot is only half the work: the other half is practising until it's gone." },
    quiz: { q: { e: "Next week you have a speaking test in a new language. At home you write very good answers. What does that tell you about your speaking?", c: "You have read twenty good system designs and understood every one. What does that tell you about your own design round?" },
      opts: [{ e: "That it's good: your answers are good", c: "That you're ready: you know the answers" }, { e: "Very little: you haven't spoken yet", c: "Very little: you never explained one" }, { e: "That you should write more answers", c: "That you need to read harder ones" }], a: 1,
      why: { e: "Writing can't show if you get stuck, speak too quietly or run out of time. Say the answers to somebody, with a clock. Then you find out at home, and can still work on it.", c: "Reading can't show if you get stuck, forget a part or run out of time. Explain a design to somebody, with a clock. Then you find out now, and can still work on it." } },
    second: ["Interview", "speak"],
    start: { on: ["watch", "nolook", "clock", "note"], n: 4 },
    turn: { inp: { on: ["nolook", "note"], n: 3 }, e: "Only 3 rehearsals, alone in your room. Which weak spots can they show, and what happens on the night?", c: "Only 3 mocks, alone and without a clock. Which weak spots can they show, and what happens on the day?" },
    inputs: [{ k: "n", n: { e: "Rehearsals", c: "Mocks before the day" }, t: "range", min: 1, max: 6, step: 1 }],
    tries: [
      { n: { e: "One, like the real night", c: "One, real conditions" }, inp: { on: SW.slice(), n: 1 } },
      { n: { e: "Real, but no looking back", c: "Real, but no review" }, inp: { on: KEYS.slice(0, 4), n: 3 } },
      { n: { e: "Cosy, at home", c: "Relaxed, alone" }, inp: { on: ["note"], n: 5 } },
    ],
    random: r => ({ on: SW.filter(() => r() < .6), n: 1 + Math.floor(r() * 6) }),
    hint: { e: "Press a thing in the list to switch it on or off for all rehearsals.", c: "Press a condition to switch it on or off for all mocks." },
    run({ on, n }, add) {
      const s = { at: {}, fresh: [], day: 0, phase: "start", over: false }; KEYS.forEach(k => s.at[k] = 0);   // 0 hidden, 1 noticed, 2 fixed
      const has = k => on.includes(k), at = v => KEYS.filter(k => s.at[k] === v), real = KEYS.slice(0, 4).filter(has).length;
      const say = (x, i) => x === 0 ? { e: "None of them", c: "None of them" } : i ? { e: `Only one: ${low(SPOT[i].e)}`, c: `Only one: ${low(SPOT[i].c)}` } : { e: x === 5 ? "All five" : x + " of them", c: x === 5 ? "All five" : x + " of them" };
      add(null, s, `Four things make opening night hard: people, no script, no breaks and surprises. Each of them brings out a weak spot. Your rehearsals have ${["none", "one", "two", "three", "all four"][real]} of them.`, `Four conditions make the real day hard: a person watching, no lookups, a clock and a new problem. Each of them brings out a weak spot. Your mocks have ${["none", "one", "two", "three", "all four"][real]} of them.`);
      let easy = 0;
      for (let d = 1; d <= n; d++) {
        const f = KEYS.filter(k => s.at[k] === 0 && (k === "end" ? has("clock") && s.at.clock === 2 : has(k))), old = at(1); let ask = null;
        if (d === 1) { const right = say(f.length, f.length === 1 && f[0]), no = KEYS.find(k => !has(k)), O = f.length === 1 ? [say(1, no), right, say(5)] : f.length === 0 ? [say(5), say(2), right] : [right, say(5), say(0)]; ask = { q: { e: "Which weak spots will this rehearsal show?", c: "Which weak spots will this mock show?" }, opts: O, a: O.indexOf(right), why: f.length ? { e: "A weak spot only shows when the rehearsal has the thing that brings it out. The rest stay hidden.", c: "A weak spot only shows under the condition that brings it out. The rest stay hidden." } : { e: "Nothing in this rehearsal is hard, so nothing can go wrong. That feels good and tells you nothing.", c: "Nothing in this mock is hard, so nothing can go wrong. That feels good and tells you nothing." } }; }
        else if (f.includes("end")) ask = { q: { e: "You change your costume quickly now. What will the next rehearsal show?", c: "You are fast enough now. What will the next mock show?" }, opts: [{ e: "Nothing new, the hard part is done", c: "Nothing new, the hard part is done" }, { e: "The same trouble once more", c: "The same trouble once more" }, { e: "A new weak spot, later in the play", c: "A new weak spot, later in the interview" }], a: 2, why: { e: "One problem can hide the next. That is why one rehearsal is never enough.", c: "One problem can hide the next. That is why you need several mocks, not one." } };
        else if (d === 2 && old.length && !has("note")) ask = { q: { e: "Nobody wrote anything down last time. What happens in this rehearsal?", c: "There was no review after the last mock. What happens in this one?" }, opts: [{ e: "The same trouble again", c: "The same trouble again" }, { e: "It goes better, you have done it once", c: "It goes better, you have done it once" }, { e: "Other things go wrong", c: "Other things go wrong" }], a: 0, why: { e: "Doing it again just repeats it. Things change when you pick one and practise that.", c: "A mock shows what is weak, it doesn't repair it. The review and the practice after it do." } };
        else if (d === 2 && !old.length && !f.length && real && real < 4) ask = { q: { e: "You have worked on what went wrong. What can rehearsal 2 show, with the same things switched on?", c: "You have practised what went wrong. What can mock 2 show, under the same conditions?" }, opts: [{ e: "Nothing new", c: "Nothing new" }, { e: "All the other weak spots", c: "All the other weak spots" }, { e: "The same trouble again", c: "The same trouble again" }], a: 0, why: { e: "What you worked on is gone, and the other weak spots need something that is switched off. So this evening goes perfectly.", c: "What you practised is gone, and the other weak spots need a condition that is switched off. So this mock feels perfect." } };
        if (d > 2 && d < n && !f.length && (!old.length || !has("note"))) {   // nothing can change any more: tell the rest in one step
          s.fresh = []; s.day = d; s.to = n; s.phase = "mock";
          add(null, s, `Rehearsals ${d} ${n - d > 1 ? "to" : "and"} ${n} go just like the last one. ${old.length ? "You see the same trouble, and nobody works on it." : real < 4 ? "More of the same can't show you anything new." : "You are ready."}`, `Mocks ${d} ${n - d > 1 ? "to" : "and"} ${n} go just like the last one. ${old.length ? "You see the same weak spots, and nothing is practised." : real < 4 ? "More of the same can't show you anything new." : "You are ready."}`); break;
        }
        f.forEach(k => s.at[k] = 1); s.fresh = f; s.day = d; s.phase = "mock";
        const one = f.length === 1 ? SPOT[f[0]] : null, many = f.length > 1;
        add(null, s, one ? one.ye : many ? `${f.length} weak spots show up at once: ${and(f.map(k => low(SPOT[k].e)))}. It feels bad, but it helps, because now you can work on them.` : old.length ? `The same trouble as before: ${old.map(k => low(SPOT[k].e)).join(", ")}. ${has("note") ? "You work on one thing at a time, so it was to be expected." : "Nobody has worked on it."}` : easy++ && real < 4 ? `Perfect again, so you feel ready. But this evening tested nothing that the last one didn't.` : `Rehearsal ${d} goes perfectly. ${real < 4 ? "But look at what is switched off: it had no chance to go wrong." : "This time that means something, because it was just like the real night."}`,
          one ? one.yc : many ? `${f.length} weak spots show up at once: ${and(f.map(k => low(SPOT[k].c)))}. It feels bad, but that is what a mock is for, because now you can practise them.` : old.length ? `The same again: ${old.map(k => low(SPOT[k].c)).join(", ")}. ${has("note") ? "You fix one thing per mock, so this was to be expected." : "Nothing was reviewed, so nothing was practised."}` : easy > 1 && real < 4 ? "Perfect again, so you feel ready. But this mock tested nothing that the last one didn't." : `Mock ${d} feels perfect. ${real < 4 ? "But a condition that is switched off can't show you anything." : "This time that means something, because the conditions were real."}`, ask);
        const now = at(1), k = now[0]; s.fresh = []; s.phase = "after";
        if (!now.length) continue;
        if (has("note")) { s.at[k] = 2; s.fresh = [k]; add(null, s, `${d === 1 ? "You write down what hurt most. " : ""}${SPOT[k].pe}${now.length > 1 ? " The rest has to wait." : ""}`, `${d === 1 ? "The scorecard shows what cost you most. " : ""}${SPOT[k].pc}${now.length > 1 ? " The rest has to wait." : ""}`); }
        else if (d === 1) add(null, s, "Everybody goes home. Nobody writes anything down, so by next week it is forgotten.", "You close the laptop. Without a scorecard you remember a feeling, not what to practise.");
      }
      const bad = KEYS.filter(k => s.at[k] < 2), hid = at(0), nums = [bad.length]; for (const x of [at(1).length, 0, 5, 2, 3]) if (nums.length < 3 && !nums.includes(x)) nums.push(x); nums.sort((a, b) => a - b);
      s.fresh = []; s.phase = "day"; s.over = true;
      add(null, s, !bad.length ? "Opening night, and nothing goes wrong. You had met every one of these problems before, on an evening when it didn't matter." : `Opening night has everything: people, music, surprises. ${hid.length ? `${hid.length > 1 ? cap1(and(hid.map(k => low(SPOT[k].e)))) : `The weak spot "${low(SPOT[hid[0]].e)}"`} never showed in a rehearsal, so ${hid.length > 1 ? "they go" : "it goes"} wrong tonight.` : ""} ${at(1).length ? `${at(1).length} ${at(1).length > 1 ? "were" : "was"} known, but ${has("note") ? "there was no time left to work on" : "nobody worked on"} ${at(1).length > 1 ? "them" : "it"}.` : ""}`.replace(/ +/g, " ").trim(),
        !bad.length ? "The real day feels familiar. Every one of these problems came up earlier, when it cost you nothing." : `The real day has all the conditions at once. ${hid.length ? `${hid.length > 1 ? cap1(and(hid.map(k => low(SPOT[k].c)))) : `The weak spot "${low(SPOT[hid[0]].c)}"`} never showed up in a mock, so ${hid.length > 1 ? "they go" : "it goes"} wrong now.` : ""} ${at(1).length ? `${at(1).length} ${at(1).length > 1 ? "were" : "was"} seen, but ${has("note") ? "there was no mock left to practise" : "nobody practised"} ${at(1).length > 1 ? "them" : "it"}.` : ""}`.replace(/ +/g, " ").trim(),
        { q: { e: "Now the real night: people, music and surprises. How many of the five go wrong?", c: "Now the real interview, with all the conditions. How many of the five go wrong?" }, opts: nums.map(x => ({ e: x ? String(x) : "None", c: x ? String(x) : "None" })), a: nums.indexOf(bad.length), why: { e: "Only what was noticed AND practised is gone. Everything else is still there, seen or not.", c: "Only what was noticed AND practised is gone. Everything else is still there, seen or not." } });
      return { fixed: at(2), noticed: at(1), hidden: hid, wrong: bad.length };
    },
    draw(s, { inp, code }) {
      const v = x => code ? x.c : x.e, where = ["hidden", "noticed", "fixed"];
      return [
        { t: "lines", prose: true, can: code ? "Press a condition to switch it on or off" : "Press a thing to switch it on or off", cap: code ? "Every mock is like this" : "Every rehearsal is like this", items: SW.map(k => { const on = inp.on.includes(k); return { k, pic: code ? undefined : COND[k].pic, v: v(COND[k]), sub: on ? "on" : "off", tap: k, lbl: `${v(COND[k])}: ${on ? "on, press to switch off" : "off, press to switch on"}`, cls: on ? "seen" : "dim" }; }) },
        { t: "bars", max: 2, cap: s.over ? (code ? "The real day: what isn't fixed goes wrong" : "Opening night: what isn't fixed goes wrong") : s.day ? `Weak spots, ${code ? "mock" : "rehearsal"} ${s.day}${s.to ? (s.to - s.day > 1 ? " to " : " and ") + s.to : ""} of ${inp.n}${s.phase === "after" ? " (afterwards)" : ""}` : `Weak spots, before the first ${code ? "mock" : "rehearsal"}`,
          items: KEYS.map(k => ({ k, n: v(SPOT[k]), v: s.over ? 2 : s.at[k], show: s.over && s.at[k] < 2 ? "goes wrong" : where[s.at[k]].padEnd(10, "\u00a0"), cls: s.over ? (s.at[k] === 2 ? "ok" : "bad") : s.fresh.includes(k) ? "on" : s.at[k] === 2 ? "ok" : "" })) },
      ];
    },
    tap(k, s, inp) { inp.on = SW.filter(x => x === k ? !inp.on.includes(x) : inp.on.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Have an opening night where nothing goes wrong", c: "Get to the real day with nothing left to go wrong" }, hint: { e: "All five weak spots must show, and each evening fixes one. What do you need for that?", c: "All five weak spots must show, and each mock fixes one. What do you need for that?" }, how: { e: "It switches everything on and plays 5 rehearsals. So every weak spot shows, and after each evening one of them gets fixed.", c: "It switches every condition on and takes 5 mocks. So every weak spot shows, and after each mock one of them gets fixed." }, ok: x => x.end && x.result.wrong === 0, by: { inp: { on: SW.slice(), n: 5 } } },
      { n: { e: "Nobody has time to watch you. Get as far as you can: only one thing may go wrong", c: "You find nobody to play the interviewer. Let only one thing go wrong" }, hint: { e: "The quiet voice will stay hidden. How many evenings do the other four need?", c: "Going silent will stay hidden. How many mocks do the other four need?" }, how: { e: "It switches on everything but the people. In 4 rehearsals it fixes the other four, one each time. Only the quiet voice is left.", c: "It switches on everything but the interviewer. In 4 mocks it fixes the other four, one each time. Only going silent is left." }, ok: x => x.end && !x.inp.on.includes("watch") && x.result.wrong === 1, by: { inp: { on: SW.slice(1), n: 4 } } },
      { n: { e: "With only 3 rehearsals, let just 2 things go wrong", c: "With only 3 mocks, let just 2 things go wrong" }, hint: { e: "One fix after each evening. So how many can you fix, and do they show in time?", c: "One fix after each mock. So how many can you fix, and do they show in time?" }, how: { e: "It switches everything on. 3 rehearsals fix the 3 worst spots, one each time, so only 2 of the 5 are left.", c: "It switches every condition on. 3 mocks fix the 3 worst spots, one each time, so only 2 of the 5 are left." }, ok: x => x.end && x.inp.n === 3 && x.result.wrong === 2, by: { inp: { on: SW.slice(), n: 3 } } },
    ],
    think: ["Before you practise, ask: <b>what will be different on the real day?</b> Bring that into the practice.", "A practice where nothing goes wrong should make you suspicious. Make the next one harder.", "End with one written line: what cost me most, and what will I practise until next time?", "This course has a full mock interview page: a timer, a random problem and a form to score yourself. Ask a friend to watch."],
    life: ["Theatres do a dress rehearsal: costumes, lights and no stopping, as if people had paid.", "Schools and offices hold fire drills, because reading the plan is not the same as finding the stairs.", "Pilots practise engine failures in a simulator, then talk through what happened."],
    map: [["Opening night", "The real interview"], ["A rehearsal with an audience", "A mock with someone who plays the interviewer"], ["The script stays in the bag", "No looking things up"], ["The music doesn't wait", "The 45-minute timer"], ["A friend hides something", "A problem you haven't seen"], ["Writing down one thing to fix", "The debrief with a scorecard"]],
    limit: "This is a model. Real people have other weak spots, one fix can take longer than one round, and plain practice alone helps too. What is true: conditions you never practise can't show you anything.",
    pre: `ORDER = ["watch", "nolook", "clock", "unseen", "end"]
def season(on, n):
    hidden, noticed, fixed = list(ORDER), [], []
    for _ in range(n):
        for spot in list(hidden):
            shows = "clock" in on and "clock" in fixed if spot == "end" else spot in on
            if shows:
                hidden.remove(spot)
                noticed.append(spot)
        noticed.sort(key=ORDER.index)
        if "note" in on and noticed:
            fixed.append(noticed.pop(0))
    return {"fixed": sorted(fixed, key=ORDER.index), "noticed": noticed, "hidden": hidden, "wrong": len(hidden) + len(noticed)}`,
    py: ({ on, n }) => `season(${JSON.stringify(on)}, ${n})`,
  });
})();
// ==== method.process ====
// How tech interviews work: ten days to prepare, five tests, and each one looks at a single skill. The second view is the hiring process.
(() => {
  const SKILL = { code: { pic: "lake", e: "Swimming", c: "Coding problems" }, design: { pic: "map", e: "Planning", c: "Design" }, basics: { pic: "hospital", e: "Rules and first aid", c: "CS fundamentals" }, field: { pic: "ship", e: "Boats", c: "Frontend" }, talk: { pic: "chat", e: "Your own stories", c: "Your own stories" } };
  const KEYS = Object.keys(SKILL), DAYS = 10;
  // a test: the skill it checks, its name, and what happens there
  const TEST = {
    swim: { s: "code", n: { e: "Timed swim", c: "Online test" }, w: { e: "One hundred metres against the clock.", c: "Two to four coding problems against the clock, marked by a program." } },
    screen: { s: "code", n: { e: "Timed swim", c: "Coding call" }, w: { e: "One hundred metres against the clock.", c: "A video call with one coding problem in a shared editor." } },
    quiz: { s: "basics", n: { e: "Timed quiz", c: "Online test" }, w: { e: "Thirty quick questions against the clock.", c: "Logic puzzles and multiple-choice questions against the clock." } },
    save: { s: "code", n: { e: "Rescue", c: "Coding round" }, w: { e: "You bring a dummy back to the beach and say out loud what you are doing.", c: "One or two problems in 45 to 60 minutes. They want to hear you think." } },
    waves: { s: "code", n: { e: "Rescue in waves", c: "Coding round 2" }, w: { e: "The same again, now with high waves.", c: "Coding again, with another person and a harder problem." } },
    beach: { s: "design", n: { e: "Plan a beach", c: "System design" }, w: { e: "Here is a map. Where do the towers, the flags and the boats go?", c: "A wide open task, such as \"design a photo app\". They watch how you build something big." } },
    tower: { s: "design", n: { e: "Plan one tower", c: "Class design" }, w: { e: "Now the small things: who watches what, and who takes over at lunch?", c: "Build a small working system, such as a parking lot, with clean classes." } },
    rules: { s: "basics", n: { e: "Rules and burns", c: "Fundamentals" }, w: { e: "What does the red flag mean? What do you do about a burn?", c: "Questions on operating systems, databases, networks and object-oriented code." } },
    steer: { s: "field", n: { e: "Steer the boat", c: "Frontend task" }, w: { e: "Out to the buoy and back, without making waves for the swimmers.", c: "Build a small part of a page, such as a search box that suggests words." } },
    motor: { s: "field", n: { e: "Dead motor", c: "Browser talk" }, w: { e: "The motor stops far out. What do you check first?", c: "How does a browser draw a page, and what makes one slow?" } },
    team: { s: "talk", n: { e: "Team talk", c: "Behavioural" }, w: { e: "\"Tell us about a day when you and a colleague disagreed.\"", c: "\"Tell me about a time you disagreed with a colleague.\" They want a true story, with what you did." } },
    boss: { s: "talk", n: { e: "Meet the boss", c: "Final chat" }, w: { e: "Why here? What do you want to learn?", c: "Why this company? What are your plans?" } },
  };
  const JOB = {
    grad: { n: { e: "Beginner", c: "New graduate" }, t: ["swim", "save", "waves", "rules", "team"] },
    mid: { n: { e: "Team leader", c: "A few years of experience" }, t: ["screen", "save", "beach", "tower", "team"] },
    serv: { n: { e: "Pool attendant", c: "Consulting firm" }, t: ["quiz", "rules", "save", "team", "boss"] },
    spec: { n: { e: "Boat crew", c: "Frontend specialist" }, t: ["screen", "save", "steer", "motor", "team"] },
  };
  // the rule of this game: the first test of a skill needs 2 days of practice, each further one 2 more
  const needs = job => { const seen = {}; return JOB[job].t.map(t => { const s = TEST[t].s; return seen[s] = (seen[s] || 0) + 2; }); };
  const want = job => { const w = {}, N = needs(job); JOB[job].t.forEach((t, i) => { w[TEST[t].s] = N[i]; }); return w; };
  const days = n => n + (n === 1 ? " day" : " days"), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], low = x => (x[0].toLowerCase() + x.slice(1)).replace("cS ", "CS ");
  const D = (code, design, basics, field, talk) => ({ code, design, basics, field, talk });
  const POS = [[92, 24], [268, 24], [268, 78], [92, 78], [92, 132], [268, 132], [180, 186]];
  // the scene for each job: what the tests are called, and the first words of the story
  const ROLE = { grad: { t: "lifeguard", e: "be a lifeguard", c: "as a new graduate" }, mid: { t: "team leader", e: "lead a team of lifeguards", c: "with a few years of experience" }, serv: { t: "swimming pool", e: "look after a swimming pool", c: "to a consulting firm" }, spec: { t: "boat crew", e: "work on a rescue boat", c: "as a frontend specialist" } };
  PLAY({
    id: "method.process",
    name: ({ job }) => ({ e: `Ten days until the ${ROLE[job].t} tests`, c: "What each interview round checks" }),
    aim: { e: "See why you ask which tests are coming, and split your practice days to fit them.", c: "See what each interview round checks, and why one good question changes your preparation." },
    link: { e: "The phone call is the recruiter call, the first test is the first technical round, and the long day is the day of interviews. Like a round, each test looks at one skill.", c: "Each box is one round, and each round checks one skill. Coding and your own stories come almost everywhere, the other rounds depend on the job." },
    story: ({ job }) => ({ e: `You want to ${ROLE[job].e}. First comes a phone call, then one test, then a long day with four more.`, c: `You apply ${ROLE[job].c}. First comes a recruiter call, then one technical round, then a day with four interviews.` }),
    task: { e: "Find out which skill each test looks at, and if the ten days of practice fit.", c: "Find out which skill each round checks, and if the ten days of preparation fit." },
    press: { e: "Press a skill for one more day. The day is taken from the skill that has the most.", c: "Press a skill for one more day. The day is taken from the skill that has the most." },
    watch: { e: "At every test, one skill below is marked. How many days did you give to it?", c: "In every round, one skill below is marked. How many days did you give to it?" },
    got: { e: "Each test looks at one skill, and being great at another doesn't help you there. So ask early which tests are coming. Then split your days to fit the tests, not to fit what you like doing.", c: "Each round has its own focus, and one brilliant round rarely makes up for a gap in another. So ask the recruiter early which rounds are coming. Then split your days to fit them, not to fit what you like doing." },
    quiz: { q: { e: "Your plan got you one job. Later you want a different one. What do you do with the plan?", c: "Your plan got you an offer. A year later you apply for a different role. What do you do with the plan?" },
      opts: ["Keep it, because it worked", { e: "Ask about the tests, then plan again", c: "Ask about the rounds, then plan again" }, { e: "Keep it, but practise for twice as long", c: "Keep it, but prepare for twice as long" }], a: 1,
      why: { e: "The plan was good because it fitted those tests. Another job can look at other things. And twice as much practice in the wrong skill still doesn't help you.", c: "The plan was good because it fitted those rounds. Another role or company can bring other rounds. And twice the time spent on the wrong skill still doesn't help you." } },
    second: ["Interview", "speak"],
    start: { job: "mid", ask: "yes", days: D(4, 4, 0, 0, 2) },
    turn: { inp: { job: "serv", ask: "no", days: D(6, 0, 2, 0, 2) }, e: "Now you want to work at a swimming pool, and you don't ask which tests there are. How will it go?", c: "Now it's a consulting firm, and you don't ask which rounds there are. How will it go?" },
    inputs: [
      { k: "ask", n: { e: "On the phone, you", c: "In the recruiter call, you" }, t: "pick", opts: [["no", { e: "Only chat", c: "Only answer questions" }], ["yes", { e: "Ask which tests there are", c: "Ask which rounds there are" }]] },
      { k: "job", n: { e: "You want to be", c: "The job" }, t: "pick", opts: Object.keys(JOB).map(j => [j, JOB[j].n]) },
    ],
    tries: [
      { n: { e: "Ask first, but practise the same", c: "Ask, but prepare the same" }, inp: { job: "mid", ask: "yes", days: D(9, 0, 0, 0, 1) } },
      { n: { e: "A beginner who practised everything", c: "A new graduate, a bit of everything" }, inp: { job: "grad", ask: "no", days: D(2, 2, 2, 2, 2) } },
      { n: { e: "Lots of stories, no swimming", c: "Only stories, no coding" }, inp: { job: "spec", ask: "yes", days: D(0, 0, 0, 4, 6) } },
    ],
    random(r) { const d = D(0, 0, 0, 0, 0); for (let i = 0; i < DAYS;) { const k = KEYS[Math.floor(r() * 5)], n = Math.min(DAYS - i, 1 + Math.floor(r() * 4)); d[k] += n; i += n; } return { job: Object.keys(JOB)[Math.floor(r() * 4)], ask: r() < .5 ? "yes" : "no", days: d }; },
    check: ({ days }) => KEYS.reduce((a, k) => a + days[k], 0) === DAYS ? "" : "The days must add up to ten.",
    hint: { e: "Press a skill to practise it one day longer. The day is taken from the skill that has the most.", c: "Press a skill to give it one more day. The day is taken from the skill that has the most." },
    run({ job, ask, days: d }, add) {
      const T = JOB[job].t, N = needs(job), W = want(job), known = ask === "yes", s = { at: -1, known: false, marks: [], skill: null, end: "" }, top = KEYS.reduce((a, k) => d[k] > d[a] ? k : a);
      add(null, s, "You have applied, and you have ten days to practise. In this game, the first test of a skill takes 2 days of practice, and each further test of the same skill 2 more.", "You have applied, and you have ten days to prepare. In this model, the first round on a skill takes 2 days of preparation, and each further round on the same skill 2 more.");
      s.at = 0; s.known = known; s.marks.push(true);
      add(null, s, known ? "The phone rings, and you ask which tests there will be. They tell you, so now you know which skill each test looks at." : "The phone rings. It's a friendly chat about you and when you could start. Nobody mentions the tests, and you don't ask.", known ? "You ask which rounds there are and what each one is about. Recruiters usually tell you: they want you to do well." : "The recruiter asks about your background and your plans. You answer well, but you don't ask what comes next.",
        { q: { e: "The phone rings. What is the most useful thing to ask in this call?", c: "The recruiter calls. What is the most useful question for your preparation?" }, opts: [{ e: "How many others have applied?", c: "How many people have applied?" }, { e: "Which tests are there, and what do they look at?", c: "Which rounds will I have, and what does each focus on?" }, { e: "Can I skip the first test?", c: "Can I skip the first round?" }], a: 1, why: { e: "It's the only answer that changes what you practise. Asking is normal, not cheating.", c: "It's the only answer that changes what you study. It's a normal question, and it shows that you plan." } });
      const miss = KEYS.filter(k => (W[k] || 0) > d[k]), waste = KEYS.filter(k => d[k] && !W[k]);
      s.at = .5;
      const nm = (L, c) => and(L.map(k => low(SKILL[k][c ? "c" : "e"])));
      add(null, s, known ? miss.length ? `You know the tests, but look at the numbers: not enough days for ${nm(miss)}.` : `So you split the ten days to fit the tests: ${and(KEYS.filter(k => d[k]).map(k => `${d[k]} for ${low(SKILL[k].e)}`))}. That works because you know what is coming.` : `You don't know the tests, so you guess. ${d[top] > 4 ? `Most of your time goes into ${nm([top])}.` : "You practise a bit of this and a bit of that."}`,
        known ? miss.length ? `You know the rounds, but the days don't match them yet: too few for ${nm(miss, 1)}.${waste.length ? ` And no round checks ${nm(waste, 1)}.` : ""}` : `So you split the ten days to fit the rounds: ${and(KEYS.filter(k => d[k]).map(k => `${d[k]} for ${low(SKILL[k].c)}`))}. Skills that are checked more often get more time.` : `Without knowing the rounds, you can only guess. ${d[top] > 4 ? `Most of your time goes into ${nm([top], 1)}.` : "You prepare a bit of this and a bit of that."}`);
      let asked = false;
      for (let i = 0; i < 5; i++) {
        const t = TEST[T[i]], ok = d[t.s] >= N[i], first = i === 0, best = KEYS.filter(k => k !== t.s).reduce((a, k) => d[k] > d[a] ? k : a, t.s === "code" ? "talk" : "code");
        s.at = i + 1; s.skill = t.s; s.marks.push(ok);
        let q = null;
        if (i === 1) q = { q: { e: `You passed the ${low(TEST[T[0]].n.e)}. What comes now?`, c: "You passed the first round. What usually comes next?" }, opts: [{ e: "They tell you yes or no", c: "The offer" }, { e: "A day with several different tests", c: "A day with several interviews, each with its own focus" }, { e: "The same test once more, but longer", c: "The same kind of test once more, but longer" }], a: 1, why: { e: "The first test only decides who is invited for the long day. That day looks at the other things the job needs.", c: "The first round is only a filter. The day of interviews that follows (the \"onsite\", often by video) looks at the rest: more coding, design, how you work with people." } };
        else if (i > 1 && !ok && !asked && d[best] > d[t.s]) { asked = true; q = { q: { e: `Next: "${t.n.e}". You practised that for ${days(d[t.s])}, and ${low(SKILL[best].e)} for ${d[best]}. How will it go?`, c: `Next: ${t.n.c}. You prepared ${days(d[t.s])} for it, and ${d[best]} for ${low(SKILL[best].c)}. How will it go?` }, opts: [{ e: "Badly, here only one thing counts", c: "Badly: this round scores only one skill" }, { e: `Fine, ${low(SKILL[best].e)} will save you`, c: "Fine: a great round before makes up for it" }, { e: "They will leave this test out", c: "They will skip it for you" }], a: 0, why: { e: "Whoever runs this test has never seen the others. They write down what they see here.", c: "Each interviewer writes notes on their own round, usually without knowing how the others went." } }; }
        const more = N[i] > 2;
        add(null, s, `${t.w.e} ${ok ? (first ? `You are ${t.s === "basics" ? "good" : "fast"} enough and may come back for the long day.` : more ? `This asks for more than the first time, but your ${days(d[t.s])} of practice are enough.` : "You have practised exactly this, and it shows.") : first ? `You are too ${t.s === "basics" ? "unsure" : "slow"}, and here that means going home at once. Nobody will see what else you can do.` : d[t.s] ? `${days(d[t.s])} of practice ${d[t.s] === 1 ? "is" : "are"} not enough here: it takes ${N[i]}.` : `You never practised this, and nothing else you can do helps you here.`}`,
          `${t.w.c} ${ok ? (first ? "You pass, and they invite you for the day of interviews." : more ? `This needs more than the first round of this kind, but your ${days(d[t.s])} are enough.` : "You prepared for exactly this.") : first ? "This round is often the strictest filter: you're out, and nobody sees your other skills." : d[t.s] ? `${days(d[t.s])} of preparation ${d[t.s] === 1 ? "isn't" : "aren't"} enough for this one: it takes ${N[i]}.` : `You didn't prepare for it, and the other rounds can't help you here.`}`, q);
        if (first && !ok) { s.end = "out"; return { end: "out", marks: s.marks.slice(1), days: d }; }
      }
      const bad = T.filter((t, i) => !s.marks[i + 1]), sk = [...new Set(bad.map(t => TEST[t].s))], good = 5 - bad.length;
      s.at = 6; s.skill = null; s.end = bad.length ? "no" : "yes"; s.marks.push(!bad.length);
      add(null, s, bad.length ? `You did well in ${good} of 5 tests, but not well enough in ${nm(sk)}. So it's a no this time. ${known ? "Ten days were enough, but too few of them went there." : "You never asked which tests there are, so you couldn't know."}` : `You passed all five tests, so they have seen everything the job needs, and you get it. ${known ? "Your days went exactly where the tests looked." : "But you were lucky, because you didn't know the tests beforehand."}`,
        bad.length ? `${good} of 5 rounds went well, but there is too little evidence for ${nm(sk, 1)}. It's a no this time. ${known ? "Ten days were enough, but too few of them went there." : "You never asked which rounds there are, so you couldn't know."}` : `Every round has something good in its notes: an offer.${known ? " You didn't work more than others, you worked on the right things." : " But it was a guess: you never asked which rounds there are."}`,
        bad.length && good ? { q: { e: "In the evening, they all sit together. What do they talk about?", c: "In the debrief, all interviewers meet. What do they look at?" }, opts: [{ e: "Only your best test", c: "Your best round" }, { e: "Who liked you most", c: "Who liked you most" }, { e: "Whether you have shown each thing the job needs", c: "Whether there is evidence for each skill the job needs" }], a: 2, why: { e: `${job === "mid" ? "A great swimmer who can't plan is a problem as team leader." : "Each test was chosen because the job needs that skill."} So every test counts by itself.`, c: "Each round was chosen because the job needs that skill. One brilliant round doesn't fill the gap another one left." } } : null);
      return { end: s.end, marks: s.marks.slice(1, 6), days: d };
    },
    draw(s, { inp, code }) {
      const v = x => code ? x.c : x.e, T = JOB[inp.job].t, W = want(inp.job), out = s.end === "out", see = i => s.known || i < s.at + .1 && s.at >= i;
      const names = [{ e: "Phone call", c: "Recruiter call" }, ...T.map(t => TEST[t].n), { e: s.end === "yes" ? "Yes!" : s.end === "no" ? "Not this time" : "The answer", c: s.end === "yes" ? "Offer" : s.end === "no" ? "No offer" : "Decision" }];
      return [
        { t: "graph", h: 212, mw: 520, alt: code ? "The hiring process from the call to the decision" : "The way from the phone call to the answer", cap: code ? "The process" : "The way to the job",
          nodes: names.map((n, i) => ({ k: "t" + i, x: POS[i][0], y: POS[i][1], box: true, bw: 142, v: i === 0 || i === 6 || see(i) ? v(n) : i === 1 ? v({ e: "First test: ?", c: "First round: ?" }) : v({ e: "Test: ?", c: "Interview: ?" }), cls: i === s.at && s.at === 0 ? "on" : i < s.marks.length ? (i === 0 ? "seen" : s.marks[i] ? "ok" : "bad") : out ? "dim" : "wait" })),
          edges: [0, 1, 2, 3, 4, 5].map(i => ({ a: "t" + i, b: "t" + (i + 1), dir: true, cls: s.at === i + 1 ? "on" : out && i > 0 ? "dim" : i < s.at ? "seen" : "" })) },
        { t: "cells", k: "days", can: "Press a skill to give it one more day", cap: "Your ten days: more here means less there", items: ["code", "field", "design", "basics", "talk"].map(k => { const d = inp.days[k], w = W[k] || 0; return { k, pic: code ? undefined : SKILL[k].pic, v: v(SKILL[k]), sub: !s.known ? days(d) : w ? `${d}, needs ${w}` : `${d}, no test`, tap: k, lbl: `One more day of ${v(SKILL[k])}. Now ${days(d)}${s.known ? `, ${w} needed` : ""}`, cls: k === s.skill ? (d ? "on" : "bad") : "" }; }) },
      ];
    },
    tap(k, s, inp) { const from = KEYS.filter(x => x !== k).reduce((a, x) => inp.days[x] > inp.days[a] ? x : a); if (!inp.days[from]) return; inp.days[from]--; inp.days[k]++; return { inp }; },
    goals: [
      { n: { e: "Ask on the phone, and get the job as a pool attendant", c: "Ask the recruiter, then get the offer from the consulting firm" }, hint: { e: "Count how many of the five tests look at the same skill. Two tests need 4 days.", c: "Count how many of the five rounds check the same skill. Two rounds need 4 days." }, how: { e: "It gives 4 days each to rules and to your own stories, because two tests look at each of them. Swimming has only one test, so 2 days are enough.", c: "It gives 4 days each to fundamentals and to your stories, because two rounds check each of them. Coding has only one round, so 2 days are enough." }, ok: x => x.end && x.inp.job === "serv" && x.inp.ask === "yes" && x.result.end === "yes", by: { inp: { job: "serv", ask: "yes", days: D(2, 0, 4, 0, 4) } } },
      { n: { e: "The same ten days, another job: get into the boat crew", c: "The same ten days, another job: get the offer as a frontend specialist" }, hint: { e: "Which two skills are tested twice for the boat crew?", c: "Which two skills are checked twice for a frontend specialist?" }, how: { e: "It gives 4 days to swimming and 4 to boats, because two tests look at each. Your stories get 2, and planning gets none: no test looks at it.", c: "It gives 4 days to coding and 4 to frontend, because two rounds check each. Your stories get 2, and design gets none: no round checks it." }, ok: x => x.end && x.inp.job === "spec" && x.result.end === "yes", by: { inp: { job: "spec", ask: "yes", days: D(4, 0, 0, 4, 2) } } },
      { n: { e: "As a beginner, do well in every test but one, and see what they say", c: "As a new graduate, do well in every round but one, and see what they decide" }, hint: { e: "For a beginner, two skills have only one test each. Give too few days to one of them.", c: "For a new graduate, two skills have only one round each. Give too few days to one of them." }, how: { e: "It gives 6 days to swimming, but none to the rules. Four tests go well, and it's still a no, because the job needs every skill.", c: "It gives 6 days to coding, but none to the fundamentals. Four rounds go well, and it's still a no, because the job needs every skill." }, ok: x => x.end && x.inp.job === "grad" && x.result.end === "no" && x.result.marks.filter(Boolean).length === 4, by: { inp: { job: "grad", ask: "yes", days: D(6, 1, 0, 0, 3) } } },
    ],
    think: ["Before you prepare for anything, ask: <b>what exactly will be checked, and how?</b>", "Split your time like the rounds, not like your taste. What you enjoy practising is often what you need least.", "The first round decides if anyone sees the rest. Never treat it lightly.", "After a no, find the round that had nothing good to say about you. Work on that one."],
    life: ["For a driving licence, theory and driving are tested separately. Perfect parking doesn't answer the theory questions.", "Schools tell you which chapters are in the exam. People who ask learn the right ones.", "An orchestra often listens to players behind a screen first. Only those who pass are invited to play with the group."],
    map: [["The phone call", "Recruiter call: background, plans, <b>your questions</b>"], ["The timed first test", "Online test or coding call: a filter"], ["Rescuing somebody", "Coding round"], ["Planning a beach or a tower", "System design and class design (LLD)"], ["Rules and first aid", "CS fundamentals"], ["Steering the boat", "Domain round: frontend, ML, mobile and so on"], ["The team talk", "Behavioural round"], ["The evening talk about you", "Debrief or hiring committee"]],
    limit: "This is a game with one simple rule: the first test of a skill takes 2 days of practice, each further one 2 more. Nobody can count it like that in real life. Companies differ in the number and order of rounds, some stop after any weak round, and some accept one if the others are strong.",
    pre: `TESTS = ${JSON.stringify(Object.fromEntries(Object.keys(JOB).map(j => [j, JOB[j].t.map(t => TEST[t].s)])))}
def hire(job, days):
    left, marks = dict(days), []
    for i, skill in enumerate(TESTS[job]):
        marks.append(left[skill] >= 2)
        left[skill] -= 2
        if i == 0 and not marks[0]:
            return {"end": "out", "marks": marks, "days": days}
    return {"end": "yes" if all(marks) else "no", "marks": marks, "days": days}`,
    py: ({ job, days }) => `hire("${job}", ${JSON.stringify(days)})`,
  });
})();
// ==== method.recognise ====
// From problem words to the technique: clues make a shortlist, the limit and a small example cut it down. All methods really run.
(() => {
  // ---------- the methods, each on the small example ----------
  const NUMS = [[3, 2, 6, 3, 3, 1], [3, 2, 6, 3, -3, -1]], K = 8, TAGS = [[3, 8, 7, 1, 11, 5], [1, 3, 5, 7, 8, 11]], PILES = [30, 11, 23, 4, 20], DAYS = 6;
  const POS = { A: [34, 58], B: [120, 28], C: [226, 28], D: [180, 94], E: [96, 128], F: [322, 58] }, PLACE = { A: "Home", B: "Park", C: "Shop", D: "Bank", E: "Lake", F: "School" };
  const PIC = { A: "house", B: "tree", C: "shop", D: "bank", E: "lake", F: "school" }, POSE = { A: [26, 84], B: [112, 24], C: [236, 24], D: [204, 112], E: [100, 152], F: [334, 84] };   // the same map with drawings
  const ROADS = [["A", "B", 3], ["B", "C", 2], ["C", "F", 4], ["A", "D", 9], ["D", "F", 8], ["A", "E", 5], ["E", "D", 6]];
  const near = (n, a) => ROADS.filter(r => r.includes(n)).map(r => [r[0] === n ? r[1] : r[0], a ? 1 : r[2]]).sort();
  const size = r => r ? r[1] - r[0] + 1 : 0, len = (p, a) => p.slice(1).reduce((s, n, i) => s + near(p[i], a).find(e => e[0] === n)[1], 0), up = (x, y) => Math.ceil(x / y);
  const days = (v, a) => a ? up(PILES.reduce((x, y) => x + y), v) : PILES.reduce((s, p) => s + up(p, v), 0);
  const DO = {
    window({ a, b }) { const n = NUMS[a]; let l = 0, s = 0, best = null; for (let r = 0; r < n.length; r++) { s += n[r]; while (l <= r && s > K) s -= n[l++]; if (l <= r && (b ? s === K : true) && r - l + 1 > size(best)) best = [l, r]; } return best; },
    prefix({ a }) { const at = { 0: -1 }; let s = 0, best = null; NUMS[a].forEach((x, i) => { s += x; if (s - K in at && i - at[s - K] > size(best)) best = [at[s - K] + 1, i]; if (!(s in at)) at[s] = i; }); return best; },
    ends({ a }) { const t = TAGS[a]; let i = 0, j = t.length - 1; while (i < j) { const s = t[i] + t[j]; if (s === 10) return [i, j]; if (s < 10) i++; else j--; } return null; },
    seen({ a }) { const at = {}, t = TAGS[a]; for (let i = 0; i < t.length; i++) { if (10 - t[i] in at) return [at[10 - t[i]], i]; at[t[i]] = i; } return null; },
    bfs({ a }) { const q = [["A"]], got = new Set("A"); while (q.length) { const p = q.shift(), n = p[p.length - 1]; if (n === "F") return p; for (const [m] of near(n, a)) if (!got.has(m)) { got.add(m); q.push([...p, m]); } } },
    dij({ a }) { const q = [[0, ["A"]]], done = new Set(); while (q.length) { q.sort((x, y) => x[0] - y[0]); const [d, p] = q.shift(), n = p[p.length - 1]; if (n === "F") return p; if (done.has(n)) continue; done.add(n); for (const [m, w] of near(n, a)) q.push([d + w, [...p, m]]); } },
    halve({ a }) { let lo = 1, hi = Math.max(...PILES); while (lo < hi) { const m = (lo + hi) >> 1; if (days(m, a) <= DAYS) hi = m; else lo = m + 1; } return lo; },
    divide() { return up(PILES.reduce((x, y) => x + y), DAYS); },
    slow(inp) {
      const { p, a, b } = inp;
      if (p === "run") { let best = null; const n = NUMS[a]; for (let i = 0; i < n.length; i++) for (let j = i, s = 0; j < n.length; j++) { s += n[j]; if ((b ? s === K : s <= K) && j - i + 1 > size(best)) best = [i, j]; } return best; }
      if (p === "pair") { const t = TAGS[a]; for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) if (t[i] + t[j] === 10) return [i, j]; return null; }
      if (p === "path") { let best = null; const go = w => { const n = w[w.length - 1]; if (n === "F") { if (!best || len(w, a) < len(best, a)) best = w; return; } for (const [m] of near(n, a)) if (!w.includes(m)) go([...w, m]); }; go(["A"]); return best; }
      for (let v = 1; ; v++) if (days(v, a) <= DAYS) return v;
    },
  };
  const value = (inp, r) => inp.p === "run" ? size(r) : inp.p === "path" ? len(r, inp.a) : r;
  const show = (inp, x, code) => inp.p === "run" ? (code ? "length " + x : x + " stalls") : inp.p === "pair" ? (x ? (code ? `[${x.join(", ")}]` : x.map(i => TAGS[inp.a][i]).join(" and ")) : code ? "None" : "finds nothing") : inp.p === "path" ? (code ? "" + x : x + (inp.a ? " roads" : " min")) : code ? "" + x : x + " a day";
  // ---------- names, what each method takes for granted, why it works or fails, what you say at the end ----------
  const M = {
    slow: { n: { e: "Try everything", c: "Brute force" } },
    window: { n: { e: "Sliding frame", c: "Sliding window" }, need: { e: "The frame takes for granted that one more stall always costs more.", c: "A sliding window takes for granted that a longer window has a larger sum." },
      ok: { e: "Too expensive? Only leaving out stalls on the left can help. So the frame never throws away anything useful.", c: "Every number adds, so a sum above k can only be cured by dropping numbers on the left." }, no: { e: "The frame drops stalls as soon as it costs too much. But a stall that gives coins comes later and would have made it cheap again.", c: "It drops numbers as soon as the sum is above k. A negative number later would have brought the sum down again." },
      say: { e: "Use the sliding frame: stalls side by side, and each one costs something. One walk along the street is enough.", c: "\"Contiguous and all positive, so a sliding window: O(n) time, O(1) space.\"" } },
    prefix: { n: { e: "Notebook of totals", c: "Prefix sums + hash map" }, need: { e: "The notebook only asks one thing: that you want an exact amount.", c: "Prefix sums with a hash map look up one exact value: <code>total - k</code>. Signs don't matter." },
      ok: { e: "You write down the total after each stall. If the total 8 lower is already in the notebook, the stalls in between cost exactly 8.", c: "If <code>total - k</code> was a total before, the numbers in between sum to exactly k, negative or not." },
      say: { e: "Use the notebook of totals: an exact amount, and stalls that give coins can't confuse it.", c: "\"An exact sum with negatives: a window breaks, so prefix sums and a hash map. O(n) time, O(n) space.\"" } },
    ends: { n: { e: "Two fingers", c: "Two pointers" }, need: { e: "Two fingers take for granted that the tags are in order.", c: "Two pointers take for granted that the array is sorted." },
      ok: { e: "Too much? Move the right finger to a lower price. Too little? Move the left one to a higher price.", c: "Sum too large: move the right pointer left. Too small: move the left one right. Sorted order makes that safe." }, no: { e: "Moving a finger should make the sum lower or higher. In a mixed row nobody knows which, so it walks past the right pair.", c: "Moving a pointer should change the sum in a known direction. Unsorted, it doesn't, so it walks past the pair." },
      say: { e: "Use two fingers: the tags are in order, and you don't have to remember anything.", c: "\"It's sorted, so two pointers: O(n) time and only O(1) space, where a hash map needs O(n).\"" } },
    seen: { n: { e: "Remember prices", c: "Hash map" }, need: { e: "Remembering takes nothing for granted, it only needs a good memory.", c: "A hash map takes nothing for granted. It only needs O(n) memory." },
      ok: { e: "For each tag you ask: did I already see the price that is missing? The order of the tags doesn't matter.", c: "For each number, ask if <code>10 - x</code> was seen before. That works in any order." },
      say: { e: "Remember the prices you saw: that works in any order, with one walk along the row.", c: "\"Unsorted pair with a sum: a hash map of what I've seen. O(n) time, O(n) space.\"" } },
    bfs: { n: { e: "Ring by ring", c: "BFS" }, need: { e: "Going ring by ring takes for granted that every road takes the same time.", c: "BFS takes for granted that every edge counts the same." },
      ok: { e: "First every place one road away, then two roads away. The first time you meet the school is the quickest way.", c: "BFS reaches nodes in order of the number of edges, so the first arrival is the shortest path." }, no: { e: "It found the way with the fewest roads. But two long roads can take more time than three short ones.", c: "It found the path with the fewest edges. With weights, more edges can still cost less." },
      say: { e: "Go ring by ring: every road takes the same time, so the first arrival is the quickest.", c: "\"Shortest path, no weights: BFS, O(V + E). Dijkstra works too, but I don't need the heap.\"" } },
    dij: { n: { e: "Nearest place first", c: "Dijkstra" }, need: { e: "Nearest first works whether the roads take the same time or not.", c: "Dijkstra needs weights that aren't negative. Equal weights are fine." },
      ok: { e: "You always go on from the place you can reach soonest. So nothing quicker can turn up later.", c: "It always continues from the smallest distance so far, so nothing shorter can turn up later." },
      say: { e: "Go on from the nearest place first: the roads take different times, so counting roads is not enough.", c: "\"Shortest path with weights: BFS would count edges, so Dijkstra with a heap.\"" } },
    halve: { n: { e: "Halve the guesses", c: "Binary search on the answer" }, need: { e: "Halving needs one thing: if a speed works, every faster one works too.", c: "Binary search on the answer needs this: if a speed works, every faster one works too." },
      ok: { e: "Try the middle speed. If it works, no faster one is needed; if not, no slower one can work. Half of the guesses are gone.", c: "Check the middle speed. If it works, look lower, else higher. Each check removes half of the speeds." },
      say: { e: "Halve the guesses: you want the smallest speed that works, and faster always works too.", c: "\"Smallest speed that works, and faster always works: binary search on the answer.\"" } },
    divide: { n: { e: "Just divide", c: "Total / hours" }, need: { e: "Dividing takes for granted that no time is ever lost.", c: "Total divided by hours takes for granted that no part of an hour is lost." },
      ok: { e: "You go straight on to the next pile, so no time is lost. Then only the total counts.", c: "You go straight on to the next pile, so no time is lost and only the total counts." }, no: { e: "At 15 a day, the pile of 11 still takes a whole day. The rest of that day is lost, so you need 8 days, not 6.", c: "At 15 per hour, the pile of 11 still takes a whole hour. The rest of it is lost, so you need 8 hours, not 6." },
      say: { e: "Just divide: no time is lost, so the total is all you need. A puzzle can be simpler than it looks.", c: "\"No time is lost, so it's total divided by hours, rounded up. No search needed.\"" } },
  };
  const three = { e: ["The street has up to 1,000 stalls.", "The street has up to 100,000 stalls."], c: ["n is at most 1,000.", "n is at most 100,000."] };
  // lines: { k: input that a press changes, v: texts for its values, add: methods it points to, y: what you think }
  const P = {
    run: { list: { e: "Stalls in a row", c: "Subarray sum" }, n: [1e3, 1e5], slow: n => n * n, ex: { e: "Small example: the price at each stall", c: "Small example, k = 8" }, lines: [
      { k: "a", v: { e: ["Every stall costs coins.", "Some stalls give you coins."], c: ["All numbers are positive.", "Numbers can be negative."] }, y: [{ e: "Nothing strange yet: each stall makes the walk dearer. Keep that in mind for later.", c: "All positive: a longer stretch always has a larger sum. That often makes things easier." }, { e: "At some stalls you get coins instead of paying. Remember this sentence: it sounds like a detail, but it will decide which trick works.", c: "Negative numbers look like a detail. They often decide which technique survives." }] },
      { v: { e: "What is the longest walk, stall by stall,", c: "Find the longest contiguous subarray" }, add: () => ["window"], y: [{ e: "\"Longest\" and \"stall by stall\" sound like a frame that you push along the street.", c: "\"Longest\" and \"contiguous\" are the classic clue for a sliding window. It goes on the list, not into the code yet." }] },
      { k: "b", v: { e: ["for at most 8 coins?", "for exactly 8 coins?"], c: ["with a sum of at most k.", "with a sum of exactly k."] }, add: b => b ? ["prefix"] : [], y: [{ e: "\"At most\" gives no new idea here. It fits the frame: go on until it costs too much.", c: "\"At most\" fits a window: grow until the sum is too large, then shrink. No new candidate." }, { e: "\"Exactly\" is a second clue. You can write down totals in a notebook and look up an exact amount there. So that trick goes on the list too.", c: "\"Sum exactly k\" is a second clue: prefix sums with a hash map. Now there are two candidates to compare." }] },
      { k: "big", v: three }] },
    pair: { list: { e: "Two price tags", c: "Pair with a sum" }, n: [1e3, 1e5], slow: n => n * n, ex: { e: "Small example: six tags", c: "Small example, target 10" }, lines: [
      { k: "a", v: { e: ["Price tags lie in a mixed row.", "Price tags lie from low to high."], c: ["The array is unsorted.", "The array is sorted."] }, y: [{ e: "Mixed. So the place of a tag tells you nothing about its price.", c: "Unsorted: the position says nothing about the value." }, { e: "The tags are in order, from low to high. That's a clue, because now the place of a tag tells you something about its price.", c: "\"Sorted\" is almost never there by accident. It points to two pointers or binary search." }] },
      { v: { e: "Which two cost 10 together?", c: "Find two numbers that sum to 10." }, add: () => ["ends", "seen"], y: [{ e: "Two things that fit together: put a finger on each end, or remember what you saw. Both go on the list.", c: "\"Two numbers that sum to\" points to two pointers or a hash map. Say both, then compare them." }] },
      { k: "big", v: { e: ["There are up to 1,000 tags.", "There are up to 100,000 tags."], c: three.c } }] },
    path: { list: { e: "The way to school", c: "Shortest path" }, n: [10, 1e5], slow: n => n > 10 ? 1e300 : 1e6, ex: { e: "Small example: a town, with minutes", c: "Small example, from A to F" }, lines: [
      { k: "a", v: { e: ["Each road has its own time.", "All roads take the same time."], c: ["Edges have weights.", "Edges have no weights."] }, y: [{ e: "Different times. So counting roads and counting minutes are two different things.", c: "Weights: fewest edges and lowest cost are now two different things." }, { e: "All the same. So counting roads is enough.", c: "No weights: counting edges is enough." }] },
      { v: { e: "What is the quickest way to school?", c: "Find the shortest path from A to F." }, add: () => ["bfs", "dij"], y: [{ e: "\"Quickest way\" gives two ideas: look ring by ring around home, or always go on from the nearest place.", c: "\"Shortest path\" points to BFS or Dijkstra. Which one depends on the edges." }] },
      { k: "big", v: { e: ["The town has up to 10 places.", "The town has up to 100,000 places."], c: ["There are at most 10 nodes.", "There are at most 100,000 nodes."] } }] },
    speed: { list: { e: "Counting coins", c: "Smallest speed" }, n: [1e3, 1e9], slow: n => 1000 * n, ex: { e: "Small example: five piles, six days", c: "Small example: five piles, h = 6" }, lines: [
      { v: { e: "How few coins a day are enough", c: "Find the smallest speed" }, add: () => ["halve"], y: [{ e: "\"How few are enough\" sounds like guessing a number: too slow, or fast enough?", c: "\"Smallest value that works\" is the clue for binary search on the answer." }] },
      { v: { e: "to count all piles in time?", c: "that finishes all piles in h hours." }, add: () => ["divide"], y: [{ e: "All coins, a number of days: you could just divide. Tempting, so put it on the list and test it.", c: "A total and a time: just dividing is tempting. Put it on the list and test it." }] },
      { k: "a", v: { e: ["A finished pile ends the day.", "After a pile you start the next."], c: ["At most one pile per hour.", "Go straight on to the next pile."] }, y: [{ e: "So after a small pile, the rest of the day is lost. Keep that in mind.", c: "So after a small pile, the rest of the hour is lost." }, { e: "So no time is ever lost.", c: "So no time is ever lost between piles." }] },
      { k: "big", v: { e: ["1,000 piles, up to 1,000 coins each.", "1,000 piles, up to a billion coins each."], c: ["1,000 piles, at most 1,000 in each.", "1,000 piles, at most 10⁹ in each."] } }] },
  };
  // which words give the first idea: [methods, place of the right option, why]
  const CLUE = { run: [["window"], 1, { e: "\"Stall by stall\" means no gaps, and a frame has no gaps either.", c: "\"Contiguous\" means no gaps, and a window is a stretch without gaps." }], pair: [["ends", "seen"], 0, { e: "Each tag needs a partner. Both tricks look for exactly that.", c: "Each number needs a partner. Both techniques look for exactly that." }], path: [["bfs", "dij"], 2, { e: "Both start at home and look further and further out along the roads.", c: "Both explore a graph outwards from the start." }], speed: [["halve"], 1, { e: "You look for the smallest number that is still enough. You can guess one and check it.", c: "You look for the smallest value that works, and any guess can be checked." }] };
  const clue = (p, text) => { const [m, a, why] = CLUE[p], name = (L, c) => L.map(x => M[x].n[c ? "c" : "e"]).join(" or "), O = Object.keys(CLUE).filter(k => k !== p).slice(-2).map(k => CLUE[k][0]); O.splice(a, 0, m); const cut = t => t.replace(/[,.?]$/, ""); return { q: { e: `"${cut(text.e)}": which trick do these words make you think of?`, c: `"${cut(text.c)}": which technique do these words point to?` }, opts: O.map(L => ({ e: name(L), c: name(L, 1) })), a, why }; };
  const RANK = ["window", "prefix", "ends", "seen", "bfs", "dij", "divide", "halve"], MAX = 1e8;
  const num = x => x >= 1e12 ? x / 1e12 + " trillion" : x >= 1e9 ? x / 1e9 + " billion" : x >= 1e6 ? +(x / 1e6).toFixed(1) + " million" : x.toLocaleString("en-US");
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const SCENE = { run: "A street full of stalls, and 8 coins to spend. One small word can decide which trick finds the longest walk.", pair: "A shop has a row of price tags. One small word can decide which trick finds two that cost 10 together.", path: "A town has many roads. One small word can decide which trick finds the quickest way to school.", speed: "You have to count piles of coins in a few days. One small word can decide which trick finds the right speed." };
  PLAY({
    id: "method.recognise",
    name: { e: "One word changes. Does your trick still work?", c: "From the words of a problem to the technique" },
    aim: { e: "See how the words and the size of a puzzle point to a trick, and rule other tricks out.", c: "Turn the words and limits of a problem into a shortlist, then rule out the wrong techniques." },
    link: { e: "The puzzle is the interview problem, and each trick is a technique. Some words are clues that point to one. The size is a clue too: a large one rules out trying everything.", c: "Words like contiguous, sorted or \"exactly k\" put a technique on the shortlist. The limit and one small example rule techniques out again." },
    story: ({ p }) => ({ e: SCENE[p], c: "The first two minutes of a coding interview: read the problem, shortlist techniques, then rule out the wrong ones." }),
    task: { e: "Find out which trick fits the puzzle, and which sentence decides it.", c: "Find out which technique fits the problem, and which line decides it." },
    press: { e: "Press a sentence marked \"change\" to change its words.", c: "Press a line marked \"change\" to change its words." },
    watch: { e: "The list of tricks. Which sentence puts a trick on it, and which one crosses a trick out again?", c: "Your shortlist. Which line puts a technique on it, and which one rules a technique out again?" },
    got: { e: "Some words of a puzzle bring a trick to mind, others rule one out again, and so does the size. Change one word, and another trick can be the right one. So test a trick before you trust it.", c: "Some words of a problem put a technique on your shortlist, others rule one out, and so do the limits. Change one word, and another technique can win. So test a technique before you code it." },
    quiz: { q: { e: "To find a word in a paper dictionary, you open it in the middle and keep only one half, again and again. Which change breaks this trick?", c: "Binary search looks at the middle of a list and drops one half, again and again. Which change in the problem breaks it?" },
      opts: [{ e: "The dictionary is twice as thick", c: "The list is twice as long" }, { e: "Your word is one of the last ones", c: "The value may be missing" }, { e: "The words are in no order", c: "The list isn't sorted" }], a: 2,
      why: { e: "In a book without order, the middle can't tell you which half to keep. A book twice as thick costs only one more look, and the last words are found the same way.", c: "In a list without order, the middle value can't tell you which half to drop. Twice as long costs only one more step, and a missing value just ends the search." } },
    second: ["Interview", "speak"],
    start: { p: "run", a: 1, b: 1, big: 1 },
    turn: { inp: { p: "pair", a: 1, b: 1, big: 1 }, e: "Another puzzle: two price tags that cost 10 together. Which tricks do the words point to, and which one wins?", c: "Another problem: a pair with a given sum. Which techniques do the words point to, and which one wins?" },
    inputs: [{ k: "p", n: { e: "Puzzle", c: "Problem" }, t: "pick", opts: Object.keys(P).map(k => [k, P[k].list]) }],
    tries: [
      { n: { e: "Mixed price tags", c: "Unsorted pair" }, inp: { p: "pair", a: 0, b: 1, big: 1 } },
      { n: { e: "Roads with different times", c: "Shortest path, weights" }, inp: { p: "path", a: 0, b: 1, big: 1 } },
      { n: { e: "One pile a day", c: "Smallest speed" }, inp: { p: "speed", a: 0, b: 1, big: 1 } },
    ],
    random: r => ({ p: Object.keys(P)[Math.floor(r() * 4)], a: r() < .5 ? 1 : 0, b: r() < .5 ? 1 : 0, big: r() < .7 ? 1 : 0 }),
    hint: { e: "Press a sentence marked \"change\" to change its words.", c: "Press a line marked \"change\" to change its words." },
    run(inp, add) {
      const Q = P[inp.p], n = Q.n[inp.big], big = Q.slow(n), fits = big <= MAX, truth = value(inp, DO.slow(inp));
      const s = { read: -1, list: ["slow"], work: false, tried: {}, now: "slow", found: null, pick: null };
      add(null, s, "You read the puzzle sentence by sentence, and some words will put a trick on your list. One is always there: try everything. It's slow but right, so you can check the others against it.", "Brute force always exists. Name it first: it is correct, and you can compare the faster ideas with it.");
      const words = Q.lines.filter(l => l.v !== undefined && l.k !== "big");
      words.forEach((l, i) => { const w = l.k ? inp[l.k] : 0, m = l.add ? l.add(w) : [], y = l.y[l.k ? w : 0]; s.read = i; s.list.push(...m); s.now = m[0] || null; add(null, s, y.e, y.c, m[0] === CLUE[inp.p][0][0] ? clue(inp.p, l.v) : null); });
      s.read = Q.lines.length - 1; s.work = true; s.now = "slow";
      add(null, s, fits ? `Trying everything takes about ${num(big)} steps. A computer does that in a moment, so the slow way is allowed here.` : `Trying everything takes ${big > 1e15 ? "more steps than anybody could wait for" : `about ${num(big)} steps, far more than there is time for`}. Cross it out.`,
        fits ? `About ${num(big)} steps for brute force. The limit is small, so that would pass. Say so, then look for something better.` : `Brute force needs ${big > 1e15 ? "an exponential number of steps" : `about ${num(big)} steps`}, and roughly 100 million fit into the time. The limit rules it out.`,
        { q: { e: "Now the size. Is there time to try everything?", c: "Now the limit. Would brute force be fast enough?" }, opts: [{ e: "Yes, a computer is quick enough", c: "Yes, the input is small enough" }, { e: "No, that takes far too long", c: "No, far too many steps" }, { e: "The size doesn't matter", c: "The limit doesn't matter" }], a: fits ? 0 : 1, why: { e: "The size is a clue too. A small one lets you use a simple trick, a large one forbids it.", c: "Limits are clues. n up to 20 allows trying every subset, a few thousand allows n², and 100,000 asks for n log n or better." } });
      const T = s.list.filter(m => m !== "slow"), good = [], wrong = [], said = (x, c) => inp.p === "pair" && !x ? c ? "None" : "there is no such pair" : show(inp, x, c);
      T.forEach((m, i) => {
        const r = DO[m](inp), v = value(inp, r), ok = same(v, truth), x = M[m]; (ok ? good : wrong).push(m);
        s.now = m; s.found = { m, r, ok }; s.tried[m] = { v, ok };
        add(null, s, `Now test "${x.n.e}" on the small example. It says ${said(v, 0)}${ok ? ", and that's right" : `, but the right answer is ${said(truth, 0)}`}. ${ok ? x.ok.e : x.no.e}`, `Test ${x.n.c} on the small example. It gives ${said(v, 1)}${ok ? ", and that's right" : `, but brute force gives ${said(truth, 1)}`}. ${ok ? x.ok.c : x.no.c}`, x.no ? { q: { e: `Test "${M[m].n.e}" on the small example. Is its answer right?`, c: `Test ${M[m].n.c} on the small example. Is its answer right?` }, opts: [{ e: "Yes, and for every puzzle like this", c: "Yes, and for every input like this" }, { e: "No, these words don't suit it", c: "No, these words don't suit it" }, { e: "Yes, but only by luck", c: "Yes, but only by luck" }], a: ok ? 0 : 1, why: x.need } : null);
      });
      const best = RANK.find(m => good.includes(m)) || null, pick = best || (fits ? "slow" : "none"), key = Q.lines.findIndex(l => l.k === "a");
      let ask = null;
      if (wrong.length && best) { const O = Q.lines.map((l, i) => i).filter(i => i !== key).slice(0, 2).concat(key).sort((x, y) => x - y), t = (i, c) => { const l = Q.lines[i], v = c ? l.v.c : l.v.e; return l.k ? v[inp[l.k]] : v; }; ask = { q: { e: `Which words ruled out "${M[wrong[0]].n.e}"?`, c: `Which words ruled out ${M[wrong[0]].n.c}?` }, opts: O.map(i => ({ e: t(i), c: t(i, 1) })), a: O.indexOf(key), why: { e: `${M[wrong[0]].need.e} Look for the sentence that breaks this.`, c: `${M[wrong[0]].need.c} Look for the words that break this.` } }; }
      else if (!best) ask = { q: { e: "No quick trick is right here. What do you do now?", c: "No fast technique is right here. What do you do now?" }, opts: [{ e: "Take the closest one and hope", c: "Code the closest one anyway" }, { e: "Say what fails and why, start from the slow way", c: "Say what fails and why, start from brute force" }, { e: "Say nothing until you know", c: "Stay silent until you know" }], a: 1, why: { e: "Knowing why a trick fails is worth a lot. It often shows what the right one must be able to do.", c: "Forcing a favourite pattern costs you the most. Why it fails tells you what a better idea must handle." } };
      else ask = { q: { e: "Both tricks are right. How do you choose?", c: "Both techniques are right. How do you choose?" }, opts: [{ e: "Take the one that sounds cleverer", c: "Take the more advanced one" }, { e: "Take the one with less to do or remember", c: "Take the one with less work or memory" }, { e: "Do both, to be safe", c: "Code both, to be safe" }], a: 1, why: { e: "Simple tricks go wrong less often. You can still say that you know the other one.", c: "Name both, compare time and memory, and take the simpler one. That comparison is what they want to hear." } };
      if (good.length < 2 && !wrong.length) ask = null;
      s.now = pick === "none" ? null : pick; s.pick = pick; s.found = best ? { m: best, r: DO[best](inp), ok: true } : { m: "slow", r: DO.slow(inp), ok: true };
      add(null, s, best ? (fits ? "The size would even allow the slow way. " : "") + M[best].say.e : fits ? "The frame is wrong here, but the size is small: trying everything is allowed, and it is right." : "Nothing on the list works, and the slow way is too slow. This one needs a new idea, and saying so clearly is a good start.",
        best ? (fits ? "Brute force would pass too, so mention it. " : "") + M[best].say.c : fits ? "\"Negatives break the window. n is small, so O(n²) is fine: I'll check every subarray.\"" : "\"Negatives break the window, and 'at most' can't be looked up in a hash map. I'd start from O(n²) and look for an ordered structure over the prefix sums.\"", ask);
      return { truth, says: Object.fromEntries(T.map(m => [m, s.tried[m].v])), fits, pick };
    },
    draw(s, { inp, code }) {
      const Q = P[inp.p], v = x => code ? x.c : x.e, f = s.found, hit = f ? (f.ok ? "ok" : "bad") : "", tr = value(inp, DO.slow(inp));
      const cap = f ? (f.m === "slow" ? v({ e: "The right answer, by trying everything", c: "The right answer, from brute force" }) : `${v(M[f.m].n)}: ${show(inp, value(inp, f.r), code)}${inp.p === "speed" ? `, ${days(f.r, inp.a)} ${code ? "hours" : "days"}` : ""}, ${f.ok ? "right" : typeof tr === "number" ? "not " + tr : "wrong"}`) : v(inp.p === "path" && inp.a ? { e: "Small example: a town", c: Q.ex.c } : Q.ex);
      let pic;
      if (inp.p === "path") {
        const on = new Set(), nodes = f ? f.r : []; nodes.slice(1).forEach((m, i) => { on.add(nodes[i] + m); on.add(m + nodes[i]); });
        pic = { t: "graph", h: code ? 156 : 194, mw: 420, cap, alt: "Six places and the roads between them", nodes: Object.entries(code ? POS : POSE).map(([k, [x, y]]) => ({ k, x, y, v: code ? k : PLACE[k], ...(code ? { r: 24 } : { pic: PIC[k], pw: 40 }), cls: nodes.includes(k) ? hit : "" })), edges: ROADS.map(([a, b, w]) => ({ a, b, v: inp.a ? undefined : w, cls: on.has(a + b) ? hit : "" })) };
      } else if (inp.p === "speed") pic = { t: "cells", cap, items: PILES.map((x, i) => ({ k: i, pic: code ? undefined : "coins", v: x, sub: f && !inp.a ? up(x, f.r) + v({ e: up(x, f.r) > 1 ? " days" : " day", c: " h" }) : undefined, cls: f ? (!f.ok && up(x, f.r) > 1 ? "bad" : f.ok ? "ok" : "") : "" })) };
      else { const L = inp.p === "run" ? NUMS[inp.a] : TAGS[inp.a], sel = i => f && f.r && (inp.p === "run" ? i >= f.r[0] && i <= f.r[1] : f.r.includes(i)); pic = { t: "cells", cap, items: L.map((x, i) => ({ k: i, v: code || x >= 0 ? x : "+" + -x, sub: code || inp.p !== "run" ? undefined : x >= 0 ? "costs" : "gives", cls: sel(i) ? hit : "" })), idx: code }; }
      // the simple view keeps the puzzle in sight. Next to it: the example while nothing is read and while a trick is tested, otherwise the list
      const ex = s.read < 0 || !!f && !s.pick; pic.k = "ex"; pic.more = !ex;
      return [
        { t: "lines", prose: true, can: v({ e: "Press a sentence to change its words", c: "Press a line to change its words" }), cap: v({ e: "The puzzle", c: "The problem" }), k: "text", items: Q.lines.map((l, i) => { const t = l.v[code ? "c" : "e"], w = l.k ? t[inp[l.k]] : t; return { k: "l" + i, v: w, sub: l.k ? "change" : undefined, tap: l.k, lbl: l.k ? w + " Press to change it." : undefined, cls: i === s.read && !f ? "on" : i <= s.read ? "seen" : "" }; }) },
        { t: "lines", k: "list", more: ex, prose: true, cap: v({ e: "Tricks that could fit", c: "Your shortlist" }), items: s.list.map(m => { const t = s.tried[m], slow = m === "slow", out = slow && s.work && Q.slow(Q.n[inp.big]) > MAX; return { k: m, v: v(M[m].n), sub: slow ? (!s.work ? "right: " + show(inp, tr, code) : out ? "right, but too slow" : "right, and fast enough") : !t ? "not tested" : t.ok ? "right: " + show(inp, t.v, code) : `wrong: ${show(inp, t.v, code)}${typeof tr === "number" ? ", not " + tr : ""}`,
          cls: m === s.pick ? "ok" : t && !t.ok ? "bad" : out ? "dim" : s.pick ? "seen" : m === s.now ? (t ? "ok" : "on") : "" }; }) },
        pic,
      ];
    },
    tap(k, s, inp) { inp[k] = 1 - inp[k]; return { inp }; },
    goals: [
      { n: { e: "Change the first puzzle until the sliding frame is the right trick", c: "Change the first problem until a sliding window is the right choice" }, hint: { e: "The frame needs every stall to cost something. Which sentence says something else?", c: "A window needs a longer stretch to have a larger sum. Which line breaks that?" }, how: { e: "It changes one sentence: now every stall costs coins. So one more stall always costs more, and the frame never throws away anything useful.", c: "It changes one line: now all numbers are positive. So a longer window always has a larger sum, and shrinking from the left is safe." }, ok: x => x.end && x.result.pick === "window", by: { inp: { p: "run", a: 0, b: 1, big: 1 } } },
      { n: { e: "Change the puzzle about counting coins until \"Just divide\" is right", c: "Change the smallest speed problem until total / hours is right" }, hint: { e: "Dividing is right only if no time is lost. Which sentence loses time?", c: "Dividing is right only if no time is lost. Which line loses time?" }, how: { e: "It changes \"A finished pile ends the day\" to \"After a pile you start the next\". Now no time is lost, so only the total counts.", c: "It lets you go straight on to the next pile. Now no part of an hour is lost, so only the total counts." }, ok: x => x.end && x.result.pick === "divide", by: { inp: { p: "speed", a: 1, b: 1, big: 1 } } },
      { n: { e: "Find a puzzle where no trick on the list is right and quick enough", c: "Find a problem where nothing on the shortlist is both right and fast enough" }, hint: { e: "Stay with the stalls. Which word brings in the notebook of totals? Take it away.", c: "Stay with the subarray. Which word brings in prefix sums? Take it away." }, how: { e: "It asks for \"at most 8 coins\" while some stalls give coins. Then the frame is wrong, there's no exact amount to look up, and trying everything is too slow.", c: "It asks for a sum of \"at most k\" with negative numbers. Then the window is wrong, there's no exact value to look up, and brute force is too slow." }, ok: x => x.end && x.result.pick === "none", by: { inp: { p: "run", a: 1, b: 0, big: 1 } } },
    ],
    think: ["Underline the words that would hurt if they changed: <b>sorted, contiguous, exactly, at most, weights</b>.", "A clue puts a technique on the list. It never proves it. Ask: what does it take for granted, and is that true here?", "Always read the limits. They tell you how slow you are allowed to be.", "Two candidates are better than one: say both and why you drop one."],
    life: ["A mechanic hears a noise, thinks of two or three parts, then tests before changing one.", "Doctors ask one more question to tell two illnesses with similar signs apart.", "Cooks swap tricks for one word in a recipe: \"gluten-free\" changes the whole method."],
    map: [["The words of the puzzle", "Signals in the problem statement"], ["Tricks that could fit", "Your shortlist of techniques"], ["Trying everything", "Brute force"], ["How big the puzzle can get", "The constraints, like n ≤ 10⁵"], ["Testing on six stalls", "Checking the pattern on a small example"]],
    limit: "Step counts are rough, and \"100 million steps\" is only a rule of thumb. One small example can show that a method is wrong, but not that it is always right: for that you need the reason why.",
    pre: PY(),
    py: ({ p, a, b, big }) => `solve("${p}", ${a}, ${b}, ${big})`,
  });
  function PY() {
    return `import heapq
from itertools import combinations, permutations
N, T, W = ${JSON.stringify(NUMS)}, ${JSON.stringify(TAGS)}, ${JSON.stringify(PILES)}
E = ${JSON.stringify(ROADS)}
def window(a, b):
    n, lo, s, best = N[a], 0, 0, 0
    for hi, x in enumerate(n):
        s += x
        while lo <= hi and s > 8:
            s -= n[lo]
            lo += 1
        if not b or s == 8:
            best = max(best, hi - lo + 1)
    return best
def prefix(a, b):
    first, s, best = {0: -1}, 0, 0
    for i, x in enumerate(N[a]):
        s += x
        best = max(best, i - first.get(s - 8, i))
        first.setdefault(s, i)
    return best
def ends(a, b):
    t, i, j = T[a], 0, 5
    while i < j:
        if t[i] + t[j] == 10: return [i, j]
        if t[i] + t[j] < 10: i += 1
        else: j -= 1
def seen(a, b):
    at = {}
    for i, x in enumerate(T[a]):
        if 10 - x in at: return [at[10 - x], i]
        at[x] = i
G = {k: sorted([(v, w) for u, v, w in E if u == k] + [(u, w) for u, v, w in E if v == k]) for k in "ABCDEF"}
def bfs(a, b):
    queue, got = [("A", 0)], {"A"}
    for node, d in queue:
        if node == "F": return d
        for m, w in G[node]:
            if m not in got:
                got.add(m)
                queue.append((m, d + (1 if a else w)))
def dij(a, b):
    heap, done = [(0, "A")], set()
    while heap:
        d, node = heapq.heappop(heap)
        if node == "F": return d
        if node not in done:
            done.add(node)
            for m, w in G[node]: heapq.heappush(heap, (d + (1 if a else w), m))
def need(v, a): return -(-sum(W) // v) if a else sum(-(-p // v) for p in W)
def halve(a, b):
    lo, hi = 1, max(W)
    while lo < hi:
        mid = (lo + hi) // 2
        if need(mid, a) <= 6: hi = mid
        else: lo = mid + 1
    return lo
def divide(a, b): return -(-sum(W) // 6)
def slow(p, a, b):
    if p == "run": return max((j - i for i, j in combinations(range(7), 2) if (sum(N[a][i:j]) == 8 if b else sum(N[a][i:j]) <= 8)), default=0)
    if p == "pair": return next([i, j] for i, j in combinations(range(6), 2) if T[a][i] + T[a][j] == 10)
    if p == "speed": return next(v for v in range(1, 31) if need(v, a) <= 6)
    ways = [("A",) + m + ("F",) for k in range(5) for m in permutations("BCDE", k)]
    return min(sum(1 if a else dict(G[x])[y] for x, y in zip(w, w[1:])) for w in ways if all(y in dict(G[x]) for x, y in zip(w, w[1:])))
RANK = [window, prefix, ends, seen, bfs, dij, divide, halve]
def solve(p, a, b, big):
    tries = {"run": [window] + [prefix] * b, "pair": [ends, seen], "path": [bfs, dij], "speed": [halve, divide]}[p]
    truth, fits = slow(p, a, b), not big
    good = [f for f in RANK if f in tries and f(a, b) == truth]
    return {"truth": truth, "says": {f.__name__: f(a, b) for f in tries}, "fits": fits, "pick": good[0].__name__ if good else "slow" if fits else "none"}`;
  }
})();
// ==== method.rubric ====
// The rubric: five boxes scored apart. Choose what the candidate does, and see what the interviewer can write down.
(() => {
  const BOX = { ps: { e: "Route", c: "Problem solving" }, cod: { e: "Car control", c: "Coding" }, ver: { e: "Checking", c: "Verifi\u00ADcation" }, com: { e: "Being clear", c: "Communi\u00ADcation" }, big: { e: "Road sense", c: "Complexity" } };
  const LEVEL = { 1: { e: "weak", c: "Strong no" }, 2: { e: "unclear", c: "No" }, 3: { e: "good", c: "Yes" }, 4: { e: "great", c: "Strong yes" } };
  // each moment: what you can do there. notes: [box, points, everyday note, interview note]; y: why it is written down
  const DAY = [
    { n: { e: "the start", c: "the start" }, o: [
      { v: { e: "You drive off at once.", c: "You start typing at once." }, notes: [], y: { e: "The examiner can't tell if you understood where to go. So there is nothing to write.", c: "Nobody can tell if you understood the problem. No evidence, so no points either way." } },
      { v: { e: "You ask: \"Is any road fine?\"", c: "You ask: \"Can the list be empty?\"" }, notes: [["ps", 1, "makes sure of the task", "clarifies the problem"], ["com", 1, "asks when unsure", "good question"]], y: { e: "One short question shows two things: you want to get the task right, and you talk.", c: "One question gives evidence for two boxes: you clarify, and you do it aloud." } }] },
    { n: { e: "choosing the road", c: "the plan" }, o: [
      { v: { e: "You turn into the fastest road. No signal.", c: "You pick the best approach. Not a word." }, notes: [["ps", 1, "knows the fastest road", "finds the best approach"], ["com", -1, "nobody saw it coming", "couldn't follow the thinking"]], y: { e: "The road is right. But the driver behind had to guess what you were going to do, and so did the examiner.", c: "The approach shows in the code, so it counts. How you got there stays a secret, and that costs you." },
        q: { q: { e: "The road is right, but you gave no signal. What happens to \"Being clear\"?", c: "The approach is right, but you said nothing. What happens to Communication?" }, opts: [{ e: "It goes up, the road was right", c: "It goes up, the approach was right" }, { e: "It stays, nothing went wrong", c: "It stays, nothing went wrong" }, { e: "It goes down, others had to guess", c: "It goes down, they had to guess" }], a: 2, why: { e: "The right road counts in another box. One good thing can't fill two boxes that ask different questions.", c: "The good approach counts under Problem solving. Communication asks something else: could they follow you?" } } },
      { v: { e: "You signal, then take the fastest road.", c: "You explain a slow way, then a better one." }, notes: [["ps", 1, "knows the fastest road", "improves a first idea"], ["com", 1, "signals in good time", "thinking is easy to follow"]], y: { e: "Everybody knows what you will do before you do it.", c: "The slow way takes one sentence, and it lets them see how you improve an idea." } },
      { v: { e: "You signal, then take a slower road.", c: "You explain a slow way, and stay with it." }, notes: [["ps", 0, "gets there, but slowly", "works, but not improved"], ["com", 1, "signals in good time", "thinking is easy to follow"]], y: { e: "A slower road is no mistake, it just earns nothing extra. The signal does.", c: "A slower solution that works is no mistake. It earns nothing extra, but the clear explanation does." },
        q: { q: { e: "A slower road, but everybody saw your signal. What does the examiner do?", c: "A slower approach, but well explained. What does the interviewer do?" }, opts: [{ e: "Lowers both boxes", c: "Lowers both boxes" }, { e: "Raises one, leaves the other", c: "Raises one, leaves the other" }, { e: "Raises both boxes", c: "Raises both boxes" }], a: 1, why: { e: "The signal earns a point. The road itself was only all right.", c: "Communication earns a point. Problem solving stays where it is, because the idea wasn't improved." } } }] },
    { n: { e: "the driving", c: "the code" }, o: [
      { v: { e: "You brake hard and stall twice.", c: "You use names like a, b and x2." }, notes: [["cod", -1, "jerky driving", "hard to read"]], y: { e: "The car moves, but nobody would like to sit in it.", c: "It may well run. But other people have to read your code, so names count." } },
      { v: { e: "You drive smoothly, in the right gear.", c: "You use clear names and small functions." }, notes: [["cod", 1, "smooth driving", "clean and readable"]], y: { e: "Smooth driving is what most people practise. It counts, but only in one of the five boxes.", c: "Somebody else can read this and change it. That counts, but only in one of the five boxes." } }] },
    { n: { e: "changing lanes", c: "the test" }, o: [
      { v: { e: "You change lanes without looking.", c: "You say \"done\" without a test." }, notes: [["ver", -1, "didn't see the cyclist", "they found the bug, not you"], ["cod", -1, "a cyclist had to brake", "crashes on an empty list"]], y: { e: "There was a cyclist next to you. The move was unsafe, and you didn't notice.", c: "The interviewer tries an empty list and it crashes. The code is wrong, and you didn't find out yourself." },
        q: { q: { e: "A cyclist has to brake hard because of you. How many boxes go down?", c: "The interviewer tries an empty list and your code crashes. How many boxes go down?" }, opts: [{ e: "One: Car control", c: "One: Coding" }, { e: "One: Checking", c: "One: Verification" }, { e: "Both of them", c: "Both of them" }], a: 2, why: { e: "The move was unsafe, and you didn't check. Those are two different things to learn.", c: "The code is wrong, and you didn't test it. Those are two different pieces of evidence." } } },
      { v: { e: "You move only your eyes, then wait.", c: "You test in your head and fix a bug." }, notes: [["cod", 1, "safe change of lanes", "correct in the end"]], y: { e: "You saw the cyclist. But the examiner never saw you look, so the box for checking stays as it was.", c: "The code is right now. But nobody saw a test, only a line that changed. Verification stays as it was." },
        q: { q: { e: "You really did look, but only with your eyes. What goes into the box \"Checking\"?", c: "You really did test, but only in your head. What goes into the box Verification?" }, opts: [{ e: "A good note, you did look", c: "A good note, you did test" }, { e: "No note at all", c: "No note at all" }, { e: "A bad note, you were slow", c: "A bad note, you were slow" }], a: 1, why: { e: "The examiner can only write down what they see. Turn your head, and the same look earns points.", c: "They can only write down what they see or hear. Say the same test aloud and it earns two points." } } },
      { v: { e: "You turn your head, see a cyclist, wait.", c: "You test aloud, find a bug and fix it." }, notes: [["ver", 1, "clear look around", "traces an example aloud"], ["ver", 1, "sees the cyclist first", "finds their own bug"], ["cod", 1, "safe change of lanes", "correct in the end"]], y: { e: "Seeing trouble yourself is the best thing that can happen here. It is no mistake to wait.", c: "Finding your own bug is good news, not bad. It is just what this box asks for." },
        q: { q: { e: "You almost missed a cyclist, but you saw them in time. What does the examiner think?", c: "You find a bug in your own code, aloud. What does the interviewer think?" }, opts: [{ e: "Good: you look and react", c: "Good: they catch their own mistakes" }, { e: "Bad: it almost went wrong", c: "Bad: there was a bug" }, { e: "Neither: nothing happened", c: "Neither: it works now" }], a: 0, why: { e: "Every road has surprises. The test is whether you see them.", c: "Everybody writes bugs. This box asks who finds them." } } }] },
    { n: { e: "the rain", c: "the last minute" }, o: [
      { v: { e: "It rains. You keep the same distance.", c: "You stop, with no word about the cost." }, notes: [], y: { e: "Perhaps you know that wet roads make braking longer. Nobody can see that you do.", c: "Perhaps you know how the time grows with the input. Nobody has heard it." } },
      { v: { e: "It rains. You leave twice the distance.", c: "You say the time and space, and why." }, notes: [["big", 1, "knows wet roads are slippery", "correct Big-O"], ["big", 1, "acts on it", "gives the reason"]], y: { e: "You know what changes when the road gets worse, and you show it.", c: "Ten seconds of talking fill a whole box, and even a slow solution can earn it." } }] },
  ];
  const clip = x => Math.max(1, Math.min(4, x));
  const score = m => {
    const b = { ps: 2, cod: 2, ver: 2, com: 2, big: 2 };
    m.forEach((c, i) => DAY[i].o[c].notes.forEach(([k, p]) => { b[k] = clip(b[k] + p); }));
    const total = Object.values(b).reduce((x, y) => x + y, 0);
    return { b, total, level: Math.floor(total / 5 + .5) };
  };
  const END = { 1: { e: "a clear fail", c: "Strong no" }, 2: { e: "a fail", c: "No" }, 3: { e: "a pass", c: "Yes" }, 4: { e: "a very good pass", c: "Strong yes" } };
  const best = m => m.map((c, i) => { let g = 0, to = c; DAY[i].o.forEach((_, j) => { const n = m.slice(); n[i] = j; const d = score(n).total - score(m).total; if (d > g) { g = d; to = j; } }); return { i, g, to }; }).sort((a, b) => b.g - a.g);
  PLAY({
    id: "method.rubric",
    name: { e: "You arrived. Did you pass the driving test?", c: "What the interviewer writes down" },
    aim: { e: "See why the examiner can only mark what you show, and which moments fill which box.", c: "See how five things are scored apart, and why work that nobody sees earns nothing." },
    link: { e: "The examiner is the interviewer, the sheet is the rubric. Route is problem solving, Car control is coding, Checking is testing, and Being clear is communication.", c: "The five boxes are the rubric. Each one is scored on its own, and only from what you say, write and test where the interviewer can follow it." },
    story: { e: "Every learner here gets to the station. But the examiner has a sheet with five boxes, and \"arrived\" isn't one of them.", c: "The interviewer's form has five boxes, filled only with what they see and hear. You start with the best solution, without a word." },
    task: { e: "Find out what the examiner writes down at each moment, and what is missing for a pass.", c: "Find out what the interviewer writes down at each moment, and what is missing for a Yes." },
    press: { e: "Press a moment to drive it another way. Press again to see all the ways.", c: "Press a moment to do it another way. Press again to see all the ways." },
    watch: { e: "The five boxes on the examiner's sheet. Does every moment of the drive change a box?", c: "The five boxes on the interviewer's form. Does everything you do change a box?" },
    got: { e: "Each box is marked on its own, and only from what the examiner sees and hears. A good road fills one box, not five. Most of the others need you to show what you do: ask, signal, turn your head.", c: "Each box is marked on its own, and only from what the interviewer sees and hears. A good approach fills one box, not five. Most of the others need you to show your work: ask, explain, test aloud, name the cost." },
    quiz: { q: { e: "In a music exam you play an easy song well. You also know a very hard one, but you don't play it. What can the examiner write about the hard one?", c: "The interviewer's notes go to people who never met you. You thought of a second, faster way, but never said it. What do they learn about it?" },
      opts: [{ e: "Nothing: they never heard it", c: "Nothing: it isn't in the notes" }, { e: "That you know it: a good examiner can tell", c: "That you knew more than you said" }, { e: "A low mark, because you didn't play it", c: "That you weren't sure about it" }], a: 0,
      why: { e: "An examiner can only mark what happens in the room. If the hard song should count, they have to hear it.", c: "Notes hold only what you said or showed. One sentence puts the idea there: \"A dict would be faster, but it takes more memory.\"" } },
    second: ["Interview", "speak"],
    start: { m: [0, 0, 1, 0, 0] },
    turn: { inp: { m: [1, 2, 1, 1, 0] }, e: "Another driver: asks, signals, and takes a slower road. What goes into the boxes this time?", c: "Another candidate: asks, explains, and stays with a slower solution. What goes into the boxes this time?" },
    tries: [
      { n: { e: "Careful driver", c: "Ben from this lesson" }, inp: { m: [0, 1, 1, 2, 0] } },
      { n: { e: "Careful, slower road", c: "Slower, well explained" }, inp: { m: [0, 2, 1, 2, 1] } },
    ],
    random: r => ({ m: DAY.map(d => Math.floor(r() * d.o.length)) }),
    hint: { e: "These are other drives. You can also change one moment at a time in the picture.", c: "These are other candidates. You can also change one moment at a time in the picture." },
    run({ m }, add) {
      const s = { at: -1, b: { ps: 2, cod: 2, ver: 2, com: 2, big: 2 }, notes: [], over: false };
      add(null, s, "All boxes start at 2 of 4, \"unclear\", because the examiner hasn't seen anything yet. A good note adds 1, a bad note takes 1 away.", "All boxes start at 2 of 4: \"No\", because there is no evidence yet. A good note adds 1, a bad note takes 1 away.");
      m.forEach((c, i) => {
        const x = DAY[i].o[c]; s.at = i; s.notes = x.notes.map(([k, p, e, c2]) => ({ k, p, e, c: c2 }));
        for (const [k, p] of x.notes) s.b[k] = clip(s.b[k] + p);
        add(null, s, `${x.v.e} ${x.y.e}`, `${x.v.c} ${x.y.c}`, x.q || null);
      });
      const R = score(m), B = best(m), t = B[0], after = m.slice(); after[t.i] = t.to; const A = score(after), works = m[3] > 0;
      s.at = -1; s.over = true; s.notes = [];
      add(null, s, `You reach the station. ${R.total} points in five boxes, ${(R.total / 5).toFixed(1)} on average: ${END[R.level].e}. ${R.level < 3 ? "Arriving was never the question." : "Your boxes got filled because the examiner could see what you did."}`,
        `Your program ${works ? "works" : "works, except for the empty list"}. ${R.total} points, ${(R.total / 5).toFixed(1)} on average: <b>${END[R.level].c}</b>. ${R.level < 3 ? "The answer alone doesn't fill five boxes." : "The boxes filled up because your work could be seen and heard."}`);
      const rest = B.slice(1).filter(x => x.g < t.g).slice(0, 2), O = [t, ...rest].sort((x, y) => x.i - y.i), ask = t.g > 0 && rest.length === 2 && B[1].g < t.g;
      add(null, s, t.g ? `The biggest gain${B[1].g === t.g ? " (others give as much)" : ""} is in ${DAY[t.i].n.e}: "${DAY[t.i].o[t.to].v.e.replace(/"/g, "'")}" That gives ${t.g} more ${t.g === 1 ? "point" : "points"}, and the result would ${A.level === R.level ? "still " : ""}be ${END[A.level].e}.` : "Nothing left to gain: every box is full. Notice how much of it was showing what you did.",
        t.g ? `The biggest gain${B[1].g === t.g ? " (others give as much)" : ""} is in ${DAY[t.i].n.c}: "${DAY[t.i].o[t.to].v.c.replace(/"/g, "'")}" That gives ${t.g} more ${t.g === 1 ? "point" : "points"}, and the result would ${A.level === R.level ? "still " : ""}be <b>${END[A.level].c}</b>.` : "Nothing left to gain: every box is full. Most of that came from talking and testing, not from a cleverer program.",
        ask ? { q: { e: "You may do ONE moment differently. Which one lifts your result the most?", c: "You may do ONE moment differently. Which one lifts your result the most?" }, opts: O.map(x => ({ e: DAY[x.i].n.e[0].toUpperCase() + DAY[x.i].n.e.slice(1), c: DAY[x.i].n.c[0].toUpperCase() + DAY[x.i].n.c.slice(1) })), a: O.indexOf(t), why: t.i === 3 && m[3] === 1 ? { e: "You already look. Now the examiner can see it, and an empty box gets two good notes.", c: "You already test. Now they can hear it, and an empty box gets two good notes." } : t.i === 3 ? { e: "Looking where others can see it fills one box and keeps another one safe.", c: "Testing aloud fills Verification, and the bug it finds saves points under Coding too." } : { e: "Look for a moment that costs you points now, or that leaves a box empty.", c: "Look for a moment that costs you points now, or that gives no evidence." } } : null);
      return { boxes: R.b, total: R.total, level: R.level };
    },
    draw(s, { inp, code }) {
      const v = x => code ? x.c : x.e, hit = k => s.notes.filter(n => n.k === k), avg = Object.values(s.b).reduce((a, b) => a + b, 0);
      return [
        { t: "lines", prose: true, can: code ? "Press a moment to do it another way" : "Press a moment to drive it another way", cap: code ? "What you do" : "How you drive", items: DAY.map((d, i) => ({ k: "m" + i, v: v(d.o[inp.m[i]].v), pic: code ? undefined : ["key", "signpost", "car", "bike", "rain"][i], tap: "m" + i, lbl: `${v(d.o[inp.m[i]].v)} Press to do it another way.`, cls: i === s.at ? "on" : s.over || i < s.at ? "seen" : "" })) },
        { t: "bars", half: true, cap: s.over ? `${code ? "The interviewer's form" : "The examiner's sheet"}: ${v(END[Math.floor(avg / 5 + .5)])} (${avg} of 20 points)` : code ? "The interviewer's form (1 to 4)" : "The examiner's sheet (1 to 4)", max: 4, items: Object.keys(BOX).map(k => { const d = hit(k).reduce((a, n) => a + n.p, 0); return { k, n: v(BOX[k]), v: s.b[k], show: (s.b[k] + " " + v(LEVEL[s.b[k]])).padEnd(code ? 12 : 9, "\u00a0"), cls: d > 0 ? "ok" : d < 0 ? "bad" : hit(k).length ? "on" : "" }; }) },
        s.over ? { t: "vars", k: "end", half: true, more: true, items: [["points", avg + " of 20"], ["result", v(END[Math.floor(avg / 5 + .5)]), avg / 5 >= 2.5 ? "ok" : "bad"]] }
          : { t: "lines", k: "notes", half: true, more: true, prose: true, cap: "Written down now", items: s.notes.map((n, j) => ({ k: s.at + "n" + j, v: `${v(BOX[n.k])}: ${code ? n.c : n.e}`, sub: n.p > 0 ? "+1" : n.p < 0 ? "−1" : "0", cls: n.p > 0 ? "ok" : n.p < 0 ? "bad" : "" })), empty: "nothing" },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.m[i] = (inp.m[i] + 1) % DAY[i].o.length; return { inp }; },
    goals: [
      { n: { e: "Change lanes without looking, and still pass", c: "Say \"done\" without a test, and still get a Yes" }, hint: { e: "Points from other boxes can make up for it. Where do you show what you are thinking?", c: "Points from other boxes can make up for it. Where do you show what you are thinking?" }, how: { e: "It asks at the start and signals before the turn. So Route and Being clear are full, and 13 points are just enough: 2.6 on average.", c: "It asks a question and explains its approach. So Problem solving and Communication are full, and 13 points are just enough: 2.6 on average." }, ok: x => x.end && x.result.level >= 3 && x.inp.m[3] === 0, by: { inp: { m: [1, 1, 1, 0, 0] } } },
      { n: { e: "Drive safely past the cyclist, on the fastest road, and still fail", c: "Best approach and correct code, but the result is still No" }, hint: { e: "You can be safe without showing it. Which way past the cyclist does that?", c: "Code can be correct without a visible test. Which way of testing does that?" }, how: { e: "It looks only with the eyes and doesn't signal. So nobody sees a check or knows where it's going, and with the jerky driving it gets only 10 points.", c: "It tests only in its head and says nothing. So nobody hears a test or a reason, and with unclear names it gets only 10 points." }, ok: x => x.end && x.inp.m[1] < 2 && x.inp.m[3] > 0 && x.result.level <= 2, by: { inp: { m: [0, 0, 0, 1, 0] } } },
      { n: { e: "Take the slower road and get a very good pass", c: "Get a Strong yes with the slower solution" }, hint: { e: "The slower road costs only one point. How do you fill the other four boxes?", c: "The slower solution costs only one point. How do you fill the other four boxes?" }, how: { e: "It asks, signals, turns the head and keeps more distance. That fills four boxes, and the slower road costs only one point: 19 of 20.", c: "It asks, explains, tests aloud and names the cost. That fills four boxes, and the slower solution costs only one point: 19 of 20." }, ok: x => x.end && x.inp.m[1] === 2 && x.result.level === 4, by: { inp: { m: [1, 2, 1, 2, 1] } } },
    ],
    think: ["After each practice problem, ask of every box: <b>what could someone have written down?</b> An empty box is your next exercise.", "Whatever you do in your head, say the short version aloud: the plan, the test, the cost.", "Keep the last five minutes for a test and one sentence about time and space. They fill two boxes."],
    life: ["Driving examiners mark many separate skills. Reaching the end of the route is not enough to pass.", "In figure skating, difficult jumps and the quality of the performance get separate marks.", "In a maths exam you often get points for the steps you show, even when the last number is wrong."],
    map: [["Choosing a road to the station", "Problem solving"], ["Smooth driving, safe moves", "Coding: readable and correct"], ["Turning your head to look", "Verification: testing aloud"], ["Signalling, asking", "Communication"], ["More distance in the rain", "Complexity: how the cost grows"], ["The examiner's sheet", "The rubric"]],
    limit: "This is a model: in a real driving test, one dangerous move can fail you at once. The points and the way they are added up are made up to show the idea. Companies use different forms, some with four boxes, and people discuss the result instead of taking an average.",
    pre: `B = ["ps", "cod", "ver", "com", "big"]
DO = [[[], [("ps", 1), ("com", 1)]],
      [[("ps", 1), ("com", -1)], [("ps", 1), ("com", 1)], [("com", 1)]],
      [[("cod", -1)], [("cod", 1)]],
      [[("ver", -1), ("cod", -1)], [("cod", 1)], [("ver", 2), ("cod", 1)]],
      [[], [("big", 2)]]]
def judge(m):
    b = dict.fromkeys(B, 2)
    for options, choice in zip(DO, m):
        for box, points in options[choice]:
            b[box] = min(4, max(1, b[box] + points))
    total = sum(b.values())
    return {"boxes": b, "total": total, "level": int(total / 5 + 0.5)}`,
    py: ({ m }) => `judge(${JSON.stringify(m)})`,
  });
})();
// ==== method.stuck ====
// Stuck on "how many ways through the grid?": choose the next move and see what it reveals or wastes. The small cases, the guesses they rule out and the answer are all really worked out.
(() => {
  const LIMIT = 20, HAND = 6, key = (r, c) => r + "," + c;
  // every walk to (r, c), as lists of corners: only right or down
  const walks = (r, c) => { const out = [], go = (y, x, p) => { if (y === r && x === c) { out.push(p); return; } if (x < c) go(y, x + 1, p.concat(key(y, x + 1))); if (y < r) go(y + 1, x, p.concat(key(y + 1, x))); }; go(0, 0, ["0,0"]); return out; };
  const RULES = [
    { k: "plus1", e: "left + 1", c: "left + 1", f: (up, left) => left + 1 },
    { k: "sum", e: "above + left", c: "above + left", f: (up, left) => up + left },
    { k: "twice", e: "left × 2", c: "left * 2", f: (up, left) => left * 2 },
  ];
  // the first corner whose number says that this guess is wrong
  const clash = (known, q) => { for (const [k, v] of Object.entries(known)) { const [r, c] = k.split(",").map(Number), up = known[key(r - 1, c)], left = known[key(r, c - 1)]; if (r && c && up && left && q.f(up, left) !== v) return { v, says: q.f(up, left) }; } return null; };
  const inner = known => Object.keys(known).some(k => !/^0,|,0$/.test(k)), fits = s => RULES.filter(q => !clash(s.known, q) && (!s.why || q.k === "sum"));
  const edge = (s, m, n) => { for (let c = 1; c < n; c++) s.known[key(0, c)] = 1; for (let r = 1; r < m; r++) s.known[key(r, 0)] = 1; };
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const talk = (s, me, you) => { s.me = me; s.you = you; };
  const spend = (s, n) => { s.min = Math.min(LIMIT, s.min + n); };
  const mins = n => n === 1 ? "1 minute" : n + " minutes";

  // the reason behind the guess that is left: where was I one step before?
  function reason(s, add, r, c) {
    s.why = true; s.sel = key(r, c); s.lit = [key(r - 1, c), key(r, c - 1)];
    talk(s, { e: "I can only come from above or from the left!", c: "The last step is from above or from the left." }, { e: "So you just add them.", c: "Note: Found the rule, with a reason." });
    add(null, s, "You can only walk right or down. So the last step into any corner comes from the one above or the one on the left, and <b>you add their numbers</b>. Now you can fill in the map.", "<code>paths(r, c) = paths(r-1, c) + paths(r, c-1)</code>, because the last move was down or right. That is the recurrence, and the rest is filling in.",
      ask(s, "why", { q: { e: "Why would it be right to add the number above and the number on the left?", c: "Why is above + left the right rule, and not luck?" }, opts: [{ e: "Because the map is wider than it is high", c: "Because the grid has more columns than rows" }, { e: "Because numbers further away are always bigger", c: "Because the counts grow in every row" }, { e: "Because the last step came from one of those two", c: "Because the last move came from one of those two cells" }], a: 2, why: { e: "Every walk passes exactly one of those two corners just before the end. So nothing is missed or counted twice.", c: "Each path enters the cell from exactly one of the two, so adding them misses none and counts none twice." } }));
  }
  function found(s, add, q) {
    const v = s.known[s.sel]; s.done = true; s.lit = [];
    talk(s, { e: `${v} walks!`, c: "" }, { e: "And you never had to draw them all.", c: "" });
    add(null, s, `<b>${v} walks</b> to the lake after ${mins(s.min)}. The most you ever counted by hand was ${s.most}.`, `<b>${v}</b> paths. In code, one row is enough: <code>row[c] += row[c - 1]</code>. Before that line, <code>row[c]</code> still holds the count from above. O(m × n) time.`, q);
  }
  function late(s, add) {
    if (s.min < LIMIT || s.done) return; s.over = true; s.lit = []; s.sel = "";
    add(null, s, "The 20 minutes are over. Step back and compare: which moves left you with a new number, and which with nothing?", "Time is up. Step back to an earlier moment, or start over, and choose moves that leave something new on the page.");
  }
  const blank = () => ({ min: 0, known: {}, sel: "", lit: [], me: null, you: { e: "So? How many walks are there?", c: "How many paths are there? Take your time, and think out loud." }, why: false, done: false, over: false, most: 0, log: [], asked: [] });
  function press(s, k, add, { m, n }) {
    if (k === "new") { Object.assign(s, blank(), { fresh: true }); return add(null, s, "You start afresh: the map is empty again, and you have all 20 minutes. Press a button, or a corner on the map.", "You start over: the grid is empty again, and you have all 20 minutes. Press a button or a cell."); }
    if (s.done || s.over) return; const all = walks(m - 1, n - 1);
    if (k === "wait") {
      const again = s.log.includes("wait"); s.log.push(k); spend(s, 3); s.sel = ""; s.lit = [];
      talk(s, { e: "…", c: "…" }, { e: "Hello? Are you still there?", c: "Note: Silent for 3 minutes. No idea what they think." });
      add(null, s, again ? "Three more minutes, and the page looks the same. Waiting for an idea gives your head nothing new to work with." : "You stare at the whole map and hope for an idea. Three minutes later you know exactly as much as before.", again ? "Three more silent minutes. Being stuck is normal. Being silent is what costs you." : "Three silent minutes. Nothing new is on the page, and the interviewer can't help, because they don't know where you are.");
    } else if (k === "all") {
      const again = s.log.includes("all"); s.log.push(k); spend(s, 1); s.sel = ""; s.lit = all[0];
      talk(s, { e: "I'll just draw every walk and count them.", c: "The brute force: list every path and count. Correct, but the number of paths explodes." }, { e: "OK. How many do you think there are?", c: "Note: Has a correct, slow way. Good to hear." });
      add(null, s, again ? "You start drawing all the walks again, from the first one." : "This would give the right answer in the end. Here is the first walk.", again ? "The brute force again. It hasn't become any smaller." : "Saying the brute force out loud is a good move: now there is a correct answer to improve. Doing it by hand on the full grid is another matter.");
      spend(s, 3); const i = Math.min(8, all.length - 2); s.lit = all[i];
      talk(s, { e: "…seven, eight… did I have this one already?", c: "I'm losing count. But many paths share the same parts." }, { e: "I have no idea.", c: "Note: Sees repeated work. A clue!" });
      add(null, s, `You lose count. The walks look alike, because they <b>share long pieces</b>. There are too many to keep in your head.`, "By hand, the full grid is too big. The useful part is the clue: paths share pieces, so the brute force counts the same pieces again and again.");
    } else if (k === "ask") {
      spend(s, 2); s.sel = ""; s.lit = [];
      if (s.why) { s.log.push("thanks"); talk(s, { e: "Is it right to add the two numbers?", c: "I'd add above and left. Does that sound right?" }, { e: "Yes! Go on, fill it in.", c: "Yes. Go ahead and use it." }); add(null, s, "You had the answer already. Your friend only tells you to go on.", "You had it already. Checking takes time too: fill it in."); }
      else if (inner(s.known)) {
        s.log.push("good"); const [near, v] = Object.entries(s.known).find(([x]) => !/^0,|,0$/.test(x)), [r, c] = near.split(",").map(Number);
        talk(s, { e: `I have ${v} walks to this corner. How do I get from small numbers to bigger ones?`, c: `This cell has ${v} paths. I can't see how a bigger cell follows from smaller ones.` }, { e: "Where were you just before you got to that corner?", c: "Where can you be one move before this cell?" });
        s.sel = near;
        add(null, s, "You can say exactly where you're stuck, so your friend can point at exactly that spot. This question is worth a lot.", "A precise question gets a precise hint. You showed what you have and what is missing. Now take the hint and run with it.");
        if (s.min < LIMIT) { edge(s, m, n); reason(s, add, r, c); }
      } else if (s.known["0,1"]) { s.log.push("half"); talk(s, { e: "Along a straight street there's 1 walk. And now?", c: "One row has 1 path. How do I go on?" }, { e: "Good start. Which is the nearest corner where you can choose?", c: "Good start. What's the smallest grid with a choice in it?" }); add(null, s, "You showed what you have, so your friend can tell you what to try next: the first corner that has more than one walk.", "You showed your first case, so the hint fits it: try the smallest grid with a choice, 2 by 2."); }
      else { s.log.push("early"); talk(s, { e: "I'm stuck. Any tips?", c: "I'm stuck. Can you give me a hint?" }, { e: "What have you tried so far?", c: "What have you tried so far?" }); add(null, s, "Your friend would love to help, but can't see where you're stuck. There's nothing on your page yet to point at.", "\"Give me a hint\" gives them nothing to work with. Work out a small case first, then ask about exactly the part that is missing."); }
    } else if (k === "use") {
      if (!s.why) return; s.log.push(k); spend(s, 2); edge(s, m, n); s.lit = []; talk(s, { e: "Above plus left, corner by corner.", c: "Now I fill the grid row by row: above plus left." }, { e: "Look how fast that goes!", c: "Note: Turns the rule into clear steps." });
      for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) s.known[key(r, c)] = s.known[key(r - 1, c)] + s.known[key(r, c - 1)];
        s.sel = key(r, n - 1); if (r === m - 1) { const x = s.known[key(r - 1, 1)], L = Array.from({ length: n }, (_, c) => s.known[key(r - 1, c)]).join(", "); return found(s, add, ask(s, "last", { q: { e: `The row above the last one says ${L}. The last row begins with 1. Which number comes next?`, c: `The row above the last one is ${L}. The last row begins with 1. Which number comes next?` }, opts: [`${x + 1}`, `${x}`, `${x * 2}`], a: 0, why: { e: `Above it is ${x}, on its left is 1, and you add the two: ${x} + 1 = ${x + 1}.`, c: `Above it is ${x}, on its left is 1: ${x} + 1 = ${x + 1}.` } })); }
        const now = Array.from({ length: n }, (_, c) => s.known[key(r, c)]).join(", ");
        add(null, s, r > 1 ? `The next street works in the same way: ${now}.` : "From left to right, each corner gets the number above plus the number on the left. That's only small sums.", r > 1 ? `The next row is done in the same way: ${now}.` : "Row by row, each cell needs one addition. No piece of a path is walked again, so the waste of the brute force is gone.");
      }
      return;
    } else {
      const [r, c] = k.slice(1).split(",").map(Number); if (r >= m || c >= n || s.known[key(r, c)] || !(r + c)) return;
      s.sel = key(r, c); s.lit = [];
      if (!r || !c) {
        const q = ask(s, "small", { q: { e: "You're stuck in front of the whole map. What's the best next move?", c: "You're stuck on the full grid. What's the best next move?" }, opts: [{ e: `Say ${m} times ${n}, that's ${m * n}`, c: `Say m * n, that's ${m * n}` }, { e: "Count again, slowly and carefully", c: "List the paths again, more carefully" }, { e: "Forget the lake and try a closer corner", c: "Solve a much smaller grid first" }], a: 2, why: { e: `Make it so small that you can do it. (${m} times ${n} counts the corners, not the walks.)`, c: `Shrink it until you can solve it. (m * n is the number of cells, not of paths.)` } });
        s.log.push("small"); spend(s, 1); edge(s, m, n); s.most = Math.max(s.most, 1);
        talk(s, { e: "Let's try something easy: only one street.", c: "Let me shrink it: a grid with one row has 1 path." }, { e: "Good idea.", c: "Note: Makes the problem smaller. Good." });
        const more = inner(s.known);
        add(null, s, `You make the question smaller: only corners on one straight street. There's nothing to choose, so there's <b>one walk</b> to each. That fills in the whole edge: ${more ? "now you can test guesses about the pattern." : "your first real numbers."}`, `You shrink the problem: a 1 × n grid has one path, and so has an m × 1 grid. It looks too easy to help, but now ${more ? "you can test rules against it." : "there are real answers on the page."}`, q);
        if (more && !s.why && fits(s).length === 1 && s.min < LIMIT) { const [y, x] = Object.keys(s.known).map(z => z.split(",").map(Number)).find(([y, x]) => y && x && s.known[key(y - 1, x)] && s.known[key(y, x - 1)]); reason(s, add, y, x); }
      } else {
        const W = walks(r, c), v = W.length, up = s.known[key(r - 1, c)], left = s.known[key(r, c - 1)];
        if (s.why && up && left) {
          const again = s.log.includes("rule"); s.log.push("rule"); spend(s, 1); s.known[key(r, c)] = v; if (r === m - 1 && c === n - 1) return found(s, add);
          talk(s, { e: `${up} plus ${left} is ${v}.`, c: `${up} + ${left} = ${v}` }, { e: "That was quick.", c: "Note: Uses the rule." });
          add(null, s, again ? "Again only one small sum, however far from home the corner is." : "No drawing needed any more: you add the two neighbours. You can also fill in the whole map at once.", again ? "Still one addition, however many paths arrive here." : "One addition instead of listing the paths. Now do it for every cell.");
        }
        else if (v > HAND) { s.log.push("big"); spend(s, 3); s.lit = W[HAND]; talk(s, { e: "…five, six… there are still more.", c: "This one is still too big to list by hand." }, { e: "Can you find an easier one?", c: "Note: Could go smaller." }); add(null, s, "There are more than 6 walks to this corner, and you lose count. Still too big: go closer to home.", "More than 6 paths: too many to list safely. Shrink further, until you're sure of the answer."); }
        else {
          const old = fits(s), first = !inner(s.known);
          const q = r === 1 && c === 1 ? ask(s, "two", { q: { e: "One street right and one street down from home: how many walks lead there?", c: "How many paths does a 2 × 2 grid have?" }, opts: [{ e: "1, it's right around the corner", c: "1: the shortest one" }, { e: "2, you can start right or start down", c: "2: right first or down first" }, { e: "4, there are four corners", c: "4: one for each cell" }], a: 1, why: { e: "Right then down, or down then right. This is the first corner where you have a choice.", c: "Right then down, or down then right. It's the smallest grid with a choice in it." } }) : null;
          s.log.push("hand"); spend(s, 1); s.known[key(r, c)] = v; s.most = Math.max(s.most, v); if (v > 1) s.lit = W[v - 1];
          const now = fits(s), out = old.filter(x => !now.includes(x)), can = s.known[key(r - 1, c)] && s.known[key(r, c - 1)];
          const no = f => out.map(x => { const z = clash(s.known, x); return `${f ? `<code>${x.c}</code>` : `"${x.e}"`} says ${z.says} where you counted ${z.v}`; }).join(", and ");
          talk(s, { e: `I can count these: ${v} walks.`, c: `By hand: ${v} paths to this cell.` }, now.length === 1 ? { e: "So only one guess is left.", c: "Note: Tests a guess against small cases." } : { e: "Do you see a pattern?", c: "Note: Works out small cases. Is there a pattern?" });
          add(null, s, out.length ? `${v} walks, counted by hand. ${no()}, so ${out.length > 1 ? "those guesses are" : "that guess is"} wrong.${now.length > 1 ? " Two guesses are still left. Find a corner where they'd say different things." : ""}` : !can ? `${v} walks, counted by hand. To find a pattern, you also need the numbers above it and on its left.` : first ? `${r === 1 && c === 1 ? "The nearest corner where you can choose: right then down, or down then right. " : ""}${v} walks, that's certain. Three guesses for a rule fit so far, so look for a corner that could prove one of them wrong.` : "This number fits all the guesses that are left, so you haven't learned which one is right. Try a corner where they'd say different things.",
            out.length ? `${v} by hand. ${no(1)}, so ${out.length > 1 ? "those rules are" : "that rule is"} out.${now.length > 1 ? " Two rules still fit. Choose a cell where they give different values." : ""}` : !can ? `${v} by hand. To find a pattern, you also need the cell above and the cell on the left.` : first ? `${r === 1 && c === 1 ? "The smallest grid with a choice: right then down, or down then right. " : ""}${v} by hand. Three simple rules fit so far, so look for a cell that tells them apart.` : "All the remaining rules agree here, so this case taught you little. Pick a cell where they give different values.", q);
          if (now.length === 1 && inner(s.known) && s.min < LIMIT && !s.why) reason(s, add, r, c);
        }
      }
    }
    late(s, add);
  }
  const outOf = s => [Object.entries(s.known).map(([k, v]) => [...k.split(",").map(Number), v]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), s.min, s.done];
  PLAY({
    id: "method.stuck",
    name: { e: "What do you do when no idea comes?", c: "Getting unstuck, move by move" },
    aim: { e: "See how a smaller question gets you going again when no idea comes.", c: "Get unstuck: solve a tiny case by hand, find the rule, then let it grow." },
    link: { e: "The walks to the lake are the interview problem. A closer corner is a tiny example by hand, and the rule that fits all your numbers is the algorithm.", c: "Being stuck isn't failing, silence is. Solve a tiny grid by hand, find the rule that fits and say why it's true: that rule is your algorithm." },
    story: { e: "A friend asks: \"How many different walks lead from my home to the lake, if you only go right or down?\" You have no idea.", c: "Count the paths from the top-left to the bottom-right of a grid, moving only right or down. No formula comes to mind." },
    task: { e: "Find out which moves bring you closer to the number of walks to the lake.", c: "Find out which moves bring you closer to the number of paths." },
    press: { e: "Press a square to count only the walks that end there. The buttons are other moves you can make.", c: "Press a cell to solve the smaller grid that ends there. The buttons are other moves you can make." },
    watch: { e: "The ? on the map. Which moves put a number there, and which ones only use up minutes?", c: "The ? in the grid. Which moves put a number there, and which ones only use up minutes?" },
    got: { e: "Staring at the whole map brings nothing new. A corner close to home gives a number you're sure of, and with a few of those you can test a guess. So when you're stuck, make the question smaller, then let it grow.", c: "Waiting for an idea brings nothing new. A smaller grid gives an answer you're sure of, and with a few of those you can test a rule. So when you're stuck, shrink the problem, then let it grow." },
    quiz: { q: { e: "You cut a pizza and never move the pieces. One straight cut gives 2, two give 4 at most. Your guess: each new cut doubles the pieces. What do you do next?", c: "Your small cases give 1, 2, 4. Your rule says that it doubles each time. What do you do before you build on it?" },
      opts: [{ e: "Draw three cuts and count the pieces", c: "Work out the next case by hand" }, { e: "Say 8 for three cuts, because it fits so far", c: "Nothing: it fits all the cases so far" }, { e: "Try it with 100 cuts, to be really sure", c: "Try it with a very large number" }], a: 0,
      why: { e: "Three cuts give 7 pieces at most, not 8. A few small numbers fit many guesses, so look for a case that could prove yours wrong. But keep it small: nobody can count the pieces of 100 cuts.", c: "Many rules begin with 1, 2, 4. The next number is 8 if it doubles, but 7 if you add 1, then 2, then 3. One more case tells them apart. For a very large number, you don't know the right answer." } },
    second: ["Interview", "speak"],
    start: { m: 3, n: 6, first: ["wait", "c0,3", "c1,1", "c2,1", "use"] },
    turn: { inp: { m: 3, n: 5, first: ["c0,3", "c1,1", "c1,2", "c2,1", "use"] }, e: "A smaller town: 3 streets down, 5 across. Which corner do you try first, and which guess is left at the end?", c: "A 3 × 5 grid. Which small cases do you solve, and which rule is left at the end?" },
    inputs: [{ k: "m", n: { e: "Streets from top to bottom", c: "m (rows)" }, t: "num", min: 3, max: 4 }, { k: "n", n: { e: "Streets from left to right", c: "n (columns)" }, t: "num", min: 4, max: 6 }],
    tries: [
      { n: { e: "A fresh start", c: "Fresh start" }, inp: { m: 3, n: 6, first: [] } },
      { n: { e: "A bigger town", c: "4 × 6 grid" }, inp: { m: 4, n: 6, first: [] } },
    ],
    random(r) { return { m: r() < .5 ? 3 : 4, n: 4 + Math.floor(r() * 3), first: ["wait", "all", "ask", "c0,3", "c1,1"].filter(() => r() < .4) }; },
    hint: { e: "Start afresh, or change the size of the town. You can also step back at any time and try another move.", c: "Start afresh, or change the grid. You can also step back at any time and try another move." },
    run(inp, add) {
      const s = blank(); s.fresh = !inp.first.length;
      add(null, s, `Each square is a street corner, and ? is the number of walks to it. Nothing comes to mind? That's normal. What counts is what you do now.${inp.first.length ? "" : " Press a button, or a corner on the map."}`, `Each ? is the number of paths to that cell. No idea yet? Interviewers expect this. They want to see how you get out of it.${inp.first.length ? "" : " Press a button or a cell."}`);
      for (const k of inp.first) press(s, k, add, inp);
      return outOf(s);
    },
    act(s, k, add, inp) {
      if (!s.asked.includes("small")) s.asked.push("small");
      let said = false; press(s, k, (...x) => { said = true; add(...x); }, inp);
      if (!said) add(null, s, s.done ? "The map is already done. Step back to try other moves, or start over." : s.over ? "The 20 minutes are over. Step back to an earlier moment, or start over." : "That's on your page already. Choose a move that adds something new.", s.done ? "The grid is solved. Step back to try other moves, or start over." : s.over ? "Time is up. Step back to an earlier moment, or start over." : "You have that already. Choose a move that adds something new.");
    },   // they chose the move themselves: don't ask which one is best
    acts: s => { const off = s.done || s.over; return (off ? [{ k: "new", n: { e: "Start afresh", c: "Start over" }, ic: "repeat" }] : []).concat([{ k: "wait", n: { e: "Stare at it", c: "Stay silent" }, ic: "clock", off, more: s.why }, { k: "all", n: { e: "Draw them all", c: "Brute force" }, ic: "repeat", off, more: s.why }, { k: "ask", n: { e: "Ask for help", c: "Ask for a hint" }, ic: "speak", off, more: off }, { k: "use", n: { e: "Fill in the map", c: "Use the rule" }, ic: "check", off: off || !s.why, more: !s.why }]); },
    draw(s, { inp, code }) {
      const v = x => code ? x.c : x.e, { m, n } = inp, [sr, sc] = s.sel ? s.sel.split(",").map(Number) : [-1, -1], left = fits(s), hint = !s.done && !s.over && !s.lit.length && ["good", "early", "half", "thanks"].includes(s.log[s.log.length - 1]), show = !s.done && Object.keys(s.known).some(k => { const [r, c] = k.split(",").map(Number); return r && c && s.known[key(r - 1, c)] && s.known[key(r, c - 1)]; });
      return [
        { t: "grid", can: code ? "Press a cell to solve the smaller grid" : "Press a square to count the walks to it", cap: `${code ? "Paths to each cell" : "Walks to each corner"}. Minutes used: ${s.min} of ${LIMIT}`, cells: Array.from({ length: m }, (_, r) => Array.from({ length: n }, (_, c) => { const k = key(r, c), a = s.known[k], home = !(r + c), last = r === m - 1 && c === n - 1; return { pic: code ? undefined : home ? "house" : last ? "lake" : undefined, v: home ? (code ? "start" : "Home") : a || (last ? (code ? "end" : "Lake") : "?"), tap: home || a || s.done || s.over ? undefined : "c" + k, lbl: code ? `Solve the grid that ends at row ${r + 1}, column ${c + 1}` : `Count the walks to the corner in row ${r + 1}, column ${c + 1}`, cls: s.done && last ? "ok" : k === s.sel ? "on" : s.lit.includes(k) || (s.sel && !s.done && !s.lit.length && r <= sr && c <= sc) ? "seen" : "" }; })) },
        { t: "bars", k: "min", more: true, max: LIMIT, items: [{ n: "Minutes", v: s.min, show: `${s.min} of ${LIMIT}`, cls: s.over ? "bad" : s.done ? "ok" : "on" }] },
        show ? { t: "cells", k: "rules", half: true, more: hint, cap: code ? "Which rule fits every number so far?" : "Guesses: a corner's number is", items: RULES.map(q => { const z = clash(s.known, q), ok = left.includes(q); return { k: q.k, v: v(q), sub: ok ? "fits" : z ? `says ${z.says}, not ${z.v}` : "has no reason", cls: ok ? (left.length === 1 ? "ok" : "") : z ? "bad" : "dim" }; }) }
          : s.done && code ? { t: "lines", k: "code", half: true, more: true, cap: "What you write now", items: ["def unique_paths(m, n):", "    row = [1] * n", "    for _ in range(1, m):", "        for c in range(1, n):", "            row[c] += row[c - 1]", "    return row[-1]"] } : null,
        s.me && !(s.done && code) ? { t: "chat", k: "me", half: true, more: true, items: [{ k: "m" + s.log.length + s.min, who: "You", me: true, v: v(s.me) }] } : null,
        s.done && code ? null : { t: "chat", k: "talk", half: true, more: !hint, items: [{ k: "y" + s.log.length + s.min, pic: code ? "boss" : "man", who: !code ? "Your friend" : /^Note: /.test(s.you.c) ? "Interviewer's notes" : "Interviewer", v: v(s.you).replace(/^Note: /, "") }] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "From a fresh start: find the number of walks to the lake in only 5 minutes", c: "From a fresh start: solve the full grid in only 5 minutes" }, hint: { e: "Every move must bring a new number. Which corner proves two guesses wrong at once?", c: "Every move must bring a new number. Which cell rules out two rules at once?" }, how: { e: "It counts a street and two corners near home. The second one proves two guesses wrong, so after 3 minutes you know the rule and can fill in the map.", c: "It solves a 1 × 4, a 2 × 2 and a 3 × 2 grid. The last one rules out two rules, so after 3 minutes you know the recurrence and can use it." }, ok: x => x.s.done && x.s.fresh && x.s.min <= 5, by: { inp: { m: 3, n: 6, first: [] }, acts: ["c0,3", "c1,1", "c2,1", "use"] } },
      { n: { e: "From a fresh start: begin with \"Draw them all\", and still find the number in time", c: "From a fresh start: begin with \"Brute force\", and still solve the full grid in time" }, hint: { e: "Drawing shows you that the map is too big. What can you still do after that?", c: "The brute force shows that the full grid is too big by hand. What can you still do after that?" }, how: { e: "It draws walks and loses count: 4 minutes. Then it makes the question smaller. So a slow start doesn't matter if the next moves bring numbers.", c: "It names the brute force and loses count: 4 minutes. Then it shrinks the problem. So a slow start doesn't matter if the next moves bring numbers." }, ok: x => x.s.done && x.s.fresh && x.s.log[0] === "all", by: { inp: { m: 3, n: 6, first: [] }, acts: ["all", "c0,3", "c1,1", "c2,1", "use"] } },
      { n: { e: "From a fresh start: ask for help too early, and later ask so well that the answer solves it", c: "From a fresh start: ask a vague question, then later a precise one" }, hint: { e: "The first time, have nothing on the map. The second time, have a number that isn't at the edge.", c: "The first time, have nothing on the page. The second time, have a number that isn't at the edge." }, how: { e: "It asks with an empty map, and the friend can't help. Later it has a corner with 2 walks and asks how to go on. Now the friend can point at the next step.", c: "It asks with an empty page, so no hint fits. Later it has the 2 × 2 grid and asks how to go on. A precise question gets a precise hint." }, ok: x => x.s.fresh && x.s.log.includes("early") && x.s.log.includes("good"), by: { inp: { m: 3, n: 6, first: [] }, acts: ["ask", "c0,3", "c1,1", "ask"] } },
    ],
    think: ["<b>Make it smaller until you can do it.</b> Then make it grow again and watch what changes.", "Ask of every move: what is new on my page afterwards? If the answer is nothing, change the move.", "Several guesses fit a few small numbers. Look for the case that could <b>prove a guess wrong</b>, then ask why the last one is true.", "Before asking for help, say what you have and what is missing."],
    life: ["Lost keys: go back through your last few minutes step by step, instead of searching everywhere.", "A hard piece on the piano: play four notes slowly, then eight, then the whole line.", "A useful message to a repair service says what you tried, what happened and what you expected."],
    map: [["A closer corner instead of the lake", "A smaller grid: solve n = 1, 2, 3 by hand"], ["Drawing every walk", "The brute force: correct, slow, worth saying"], ["Three guesses and a number that kills two", "Testing a pattern against small cases"], ["\"Where were you just before?\"", "The recurrence: a cell from the cells next to it"], ["\"I have 2 here, but how do I go on?\"", "A precise question to the interviewer"]],
    limit: "The minutes are made up to compare the moves. Real problems don't always show a pattern after three small cases, and then you go to the next move on the list: use what is special about the input, or try another data structure.",
    pre: R`def unique_paths(m, n):
    row = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            row[c] += row[c - 1]
    return row[-1]
def play(m, n, moves):
    known, t, why, done = {}, 0, False, False
    def edges():
        for c in range(1, n): known[0, c] = 1
        for r in range(1, m): known[r, 0] = 1
    def inside(): return [x for x in known if x[0] and x[1]]
    def sure():
        rules = [lambda u, l: l + 1, lambda u, l: u + l, lambda u, l: l * 2]
        near = [(known[r - 1, c], known[r, c - 1], known[r, c]) for r, c in inside() if (r - 1, c) in known and (r, c - 1) in known]
        return sum(all(f(u, l) == v for u, l, v in near) for f in rules) == 1
    for k in moves:
        if k == "new": known, t, why, done = {}, 0, False, False; continue
        if done or t >= 20: break
        if k == "wait": t += 3
        elif k == "all": t += 4
        elif k == "ask":
            t += 2
            if not why and inside() and t < 20: edges(); why = True
        elif k == "use":
            if why:
                t += 2; done = True
                known.update({(r, c): unique_paths(r + 1, c + 1) for r in range(m) for c in range(n) if r + c})
        else:
            r, c = map(int, k[1:].split(","))
            if (r, c) in known or r >= m or c >= n: continue
            v = unique_paths(r + 1, c + 1)
            if not r or not c:
                t += 1; edges()
                if inside() and sure() and t < 20: why = True
            elif why and (r - 1, c) in known and (r, c - 1) in known:
                t += 1; known[r, c] = v; done = (r, c) == (m - 1, n - 1)
            elif v > 6: t += 3
            else:
                t += 1; known[r, c] = v
                if sure() and t < 20: why = True
    return [sorted([r, c, v] for (r, c), v in known.items()), min(t, 20), done]`,
    py: ({ m, n, first }, acts) => `play(${m}, ${n}, ${JSON.stringify(first.concat(acts))})`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== method.testing ====
// Dry run: play the computer on a short function with one hidden mistake, line by line, and find an input that brings the mistake out.
(() => {
  const PAPER = "Warmer than the paper? Write it there instead.", READ = "Read out what's on the paper.", EACH = "Take the other days one by one.", FIRST = "Write the first day on the paper.";
  // each version: how the note says it, and the code. at: which line of the note goes with start, loop, compare, end
  const VER = {
    v1: { note: ["Write 0 on the paper.", "Take the days one by one.", PAPER, READ], code: R`def largest(nums):
    best = 0
    for x in nums:
        if x > best:
            best = x
    return best` },
    v2: { note: [FIRST, "Then take day after day until you reach the last one.", PAPER, READ], code: R`def largest(nums):
    best = nums[0]
    for i in range(1, len(nums) - 1):
        if nums[i] > best:
            best = nums[i]
    return best` },
    v3: { note: [FIRST, EACH, "Warmer than the day before? Write it on the paper instead.", READ], code: R`def largest(nums):
    best = nums[0]
    for i in range(1, len(nums)):
        if nums[i] > nums[i - 1]:
            best = nums[i]
    return best` },
    ok: { note: ["No days at all? Say so and stop.", FIRST, EACH, PAPER, READ], code: R`def largest(nums):
    if not nums:
        return None
    best = nums[0]
    for x in nums[1:]:
        if x > best:
            best = x
    return best` },
  };
  const num = v => v < 0 ? "−" + -v : "" + v, three = (right, more) => { const o = [...new Set([right, ...more])].slice(0, 3).sort((a, b) => a - b); return { opts: o.map(num), a: o.indexOf(right) }; };
  const PIC = v => v === READ || /^No days/.test(v) ? "chat" : /^Warmer/.test(v) ? "thermometer" : /one by one|day after day/.test(v) ? "calendar" : "pencil";
  const SIGN = code => code ? "Press a number to change its sign" : "Press a temperature to turn it into frost";
  PLAY({
    id: "method.testing",
    name: { e: "Does your note really say what you mean?", c: "Dry run: be the computer, find the bug" },
    aim: { e: "See how doing what a note says, line by line, brings out a mistake that nobody had seen.", c: "Dry run a short function by hand, and find the input that brings its bug out." },
    link: { e: "The note is your code, and Kim is the computer. Following it by hand, line by line, is a dry run. The row of numbers on the paper is the table of variables.", c: "A dry run: you run every line by hand on 3 to 5 items and write down each variable. Then you try other kinds of input that could break the code." },
    story: ({ ver }) => ver === "ok" ? { e: "You repaired your note for finding the warmest day. Kim does exactly what it says. Is it always right now?", c: "<code>largest(nums)</code> is fixed now. You run it by hand, line by line. Is it right for every list?" }
      : { e: "You left Kim a note for finding the warmest day. Kim does exactly what it says. Is the note right?", c: "<code>largest(nums)</code> should return the biggest number. You run it by hand, line by line. Is the code right?" },
    task: { e: "Find out what Kim really does with this note, and if the answer is right.", c: "Find out what each line really does, and if the result is right." },
    press: { e: "Press a temperature to turn it into frost, and again to turn it back.", c: "Press a number to change its sign." },
    watch: ({ nums }) => !nums.length ? { e: "Which lines of the note Kim can still follow when there are no days at all.", c: "Which lines can still run when the list is empty." }
      : { e: "What's on the paper after each day, and which line of the note put it there.", c: "What <code>best</code> holds after each round, and which line put it there." },
    got: { e: "Do what the note says, word for word, and write down each change. Then you see what it really does, not what you meant. One right answer isn't enough: a mistake may only show on other kinds of days.", c: "A dry run does what the code says, line by line, and writes down every value. So you see what it really does, not what you meant. One right result isn't enough: a bug may only show with another kind of list." },
    quiz: { q: { e: "A note for the coldest day says: write 0 on the paper, and change it only for a colder day. Which days show that it's wrong?", c: "<code>smallest(nums)</code> starts with <code>best = 0</code> and changes it when <code>x &lt; best</code>. Which list shows the bug?" },
      opts: [{ e: "Days that are all below zero", c: "[-5, -2, -9]" }, { e: "Days that are all above zero", c: "[8, 3, 5]" }, { e: "Some above and some below zero", c: "[-1, 4, 7]" }], a: 1,
      why: { e: "With 8, 3 and 5 degrees, no day is colder than the 0, so the answer is 0 instead of 3. As soon as one day has frost, the answer is right and the mistake stays hidden.", c: "No number in [8, 3, 5] is less than 0, so <code>best</code> stays 0, which isn't even in the list. One negative number is enough to make the result right and hide the bug." } },
    start: { ver: "v2", nums: [3, 5, 2, 9] },
    turn: { inp: { ver: "v1", nums: [4, 1, 8, 6] }, e: "Another note, and other days. What does each line put on the paper, and is the answer right this time?", c: "Another version, and another list. What does best hold after each line, and is the result right this time?" },
    inputs: [
      { k: "ver", n: { e: "Which note", c: "Version" }, t: "pick", opts: [["v1", { e: "Note 1", c: "Bug 1" }], ["v2", { e: "Note 2", c: "Bug 2" }], ["v3", { e: "Note 3", c: "Bug 3" }], ["ok", { e: "Repaired", c: "Fixed" }]] },
      { k: "nums", n: { e: "Temperatures", c: "nums" }, t: "list", max: 30 },
    ],
    check: ({ nums }) => !Array.isArray(nums) || nums.length > 5 ? "Use 5 numbers at most: a dry run by hand needs a small example." : nums.every(x => Number.isInteger(x) && Math.abs(x) <= 60) ? "" : "Use whole numbers from -60 to 60.",
    tries: [
      { n: { e: "Note 1, one day", c: "Bug 1, one item" }, inp: { ver: "v1", nums: [4] } },
      { n: { e: "Note 2, all the same", c: "Bug 2, all equal" }, inp: { ver: "v2", nums: [6, 6, 6] } },
      { n: { e: "Note 3, no days", c: "Bug 3, empty list" }, inp: { ver: "v3", nums: [] } },
    ],
    random(r) { return { ver: ["v1", "v2", "v3"][Math.floor(r() * 3)], nums: Array.from({ length: 2 + Math.floor(r() * 4) }, () => Math.floor(r() * 24) - 9) }; },
    hint: { e: "Pick another note, or type your own temperatures.", c: "Pick another version, or type your own list." },
    code: ({ ver }) => VER[ver].code,
    run({ ver, nums }, add) {
      const n = nums.length, want = n ? Math.max(...nums) : null, d = ver === "ok" ? 2 : 0, o = d ? 1 : 0, byI = ver === "v2" || ver === "v3", W = want === null ? "" : num(want);
      const s = { i: null, best: null, at: null, rows: [], done: [], got: undefined, end: false }; let lost = null;   // lost: the number that was written over the largest one
      add(null, s, n ? `First decide yourself what should come out: the warmest day has ${W}. Then do only what the note <b>says</b>, not what it means.` : "There are no days at all. So the right answer is to say that there is no warmest day.", n ? `Before you trace, write down what you expect: <code>${W}</code>. Then run what the code really says, not what you meant.` : "The list is empty, so there is no largest number. We decide that the function should then return <code>None</code>.");
      const finish = () => {
        s.end = true; s.i = null; s.at = null; const right = s.got === want, crash = s.got === "IndexError";
        if (right) return add(null, s, ver === "ok" ? `Right. This note starts with a real day, looks at every day, and compares with the paper. So the days that broke the other notes can't break this one.` : `The answer is right. But this note does have a mistake, and <b>these days can't show it</b>. So one right answer is not enough: other kinds of days can still go wrong.`, ver === "ok" ? "Right. It starts with a real item, looks at all of them, and compares with <code>best</code>. So the inputs that broke the others can't break this one." : "Right, and still there is a bug in the code. <b>This input can't show it.</b> So one right result is not enough: another kind of list can still go wrong.",
          n ? { q: { e: "The answer was right. What do you know about the note now?", c: "The result was right. What do you know about the code now?" }, opts: [{ e: "It's fine, for any days", c: "It's correct for every list" }, { e: "Nothing, one try says nothing at all", c: "Nothing at all" }, { e: "It works for these days", c: "It works for this list" }], a: 2, why: { e: "One good result shows that these days work, and no more. Other kinds of days can still go wrong.", c: "One passing test proves one input. That's why you go on with inputs of a different kind." } } : null);
        const E = !n ? crash ? "Kim can't even start: there is no first day to write down. A good note says what to do with nothing." : "Kim says 0 degrees, but nobody measured 0. A good note says what to do with nothing."
          : ver === "v1" ? `<b>Caught!</b> Kim says ${num(s.got)}, a temperature that no day had. Every day was colder than the 0 on the paper, so nothing ever replaced it.` : ver === "v2" ? `<b>Caught!</b> It should be ${W}, but Kim says ${num(s.got)}. The note says "until you reach the last one", so Kim stopped there and never looked at it. The last day was the warmest.` : `<b>Caught!</b> ${num(lost)} was warmer than the day before, so Kim wrote it over the ${W}. The note never says to compare with the paper.`;
        const C = !n ? crash ? "<code>nums[0]</code> doesn't exist in an empty list, so Python stops with an <code>IndexError</code>. Decide what empty should give, and check for it first." : "It returns 0, as if 0 had been in the list. Decide what empty should give, and check for it first."
          : ver === "v1" ? `<b>Caught.</b> It returns ${num(s.got)}, which isn't even in the list. Fix the cause: start with <code>nums[0]</code>. A special case for this one list would only hide it.` : ver === "v2" ? `<b>Caught:</b> off by one. <code>range(1, ${n - 1})</code> stops before ${n - 1}, so <code>nums[${n - 1}]</code> is never compared. It has to be <code>range(1, len(nums))</code>.` : `<b>Caught.</b> The line compares with <code>nums[i - 1]</code> instead of <code>best</code>, so ${num(lost)} replaced the larger ${W}.`;
        add(null, s, E, C);
      };
      if (ver === "ok") { s.at = 0; if (!n) { s.got = null; add([2, 3], s, "The note begins with this case: no days, so Kim says so and stops.", "<code>not nums</code> is true for an empty list, so it returns <code>None</code> before touching <code>nums[0]</code>."); finish(); return [s.got, want]; } }
      s.at = o;
      if (ver !== "v1" && !n) { s.got = "IndexError"; add([2], s, "\"Write the first day on the paper.\" Which first day? Kim is stuck.", "<code>nums[0]</code> asks for the first item, but there isn't one."); finish(); return [s.got, want]; }
      s.best = ver === "v1" ? 0 : nums[0]; if (ver !== "v1") s.done = [0];
      s.rows.push([byI ? "0" : d ? num(nums[0]) : "", "start", s.best]);
      add(d ? [2, 4] : [2], s, ver === "v1" ? "The note says 0, so Kim writes 0. No day has been looked at yet." : `Kim writes down day 1. The paper now holds a real temperature: ${num(s.best)}.`, ver === "v1" ? "<code>best</code> starts with 0. That's a number you chose, not one from <code>nums</code>." : `<code>best</code> starts with <code>nums[0]</code>, which is ${num(s.best)}. So it holds a number from the list.`,
        ver === "v1" && n ? { q: { e: "Kim has read the first line. What's on the paper now?", c: "Line 2 has run. What does best hold?" }, opts: [{ e: `${num(nums[0])}, the first day`, c: `${num(nums[0])}, the first item` }, { e: "0, as the note says", c: "0, as the line says" }, { e: "Nothing yet", c: "Nothing yet" }].filter((x, i) => i || nums[0]), a: nums[0] ? 1 : 0, why: { e: "Do what is written, even if it looks odd. That's how you find what is wrong with it.", c: "Read the line, not your intention. The computer doesn't know that you meant the first number." } } : null);
      let asked = 0; const from = ver === "v1" ? 0 : 1, to = ver === "v2" ? n - 1 : n;
      for (let i = from; i < to; i++) {
        const x = nums[i], other = ver === "v3" ? nums[i - 1] : s.best, yes = x > other, old = s.best, odd = ver === "v1" ? x < 0 && x === Math.max(...nums.slice(0, i + 1)) : ver === "v3" && yes && x < old;
        const q = !asked && (odd || i === to - 1 && i > from) && x !== old ? { q: { e: `Day ${i + 1} has ${num(x)}. What's on the paper after it? Do just what the note says.`, c: `Now ${byI ? "nums[i]" : "x"} is ${num(x)}. What is best after this round?` }, ...three(yes ? x : old, [yes ? old : x, other, nums[0], 0, old + x, x + 1]), why: { e: ver === "v3" ? `The note asks about the day before, which had ${num(other)}. It doesn't ask about the paper.` : `The paper said ${num(old)}, and ${num(x)} is ${yes ? "warmer" : "not warmer"}. So ${yes ? "it's replaced" : "nothing changes"}.`, c: ver === "v3" ? `The condition is ${num(x)} > ${num(other)}. The value of best plays no part in it.` : `${num(x)} > ${num(old)} is ${yes ? "True, so best changes" : "False, so best stays"}.` } } : null;
        if (q) asked = 1; if (yes) { s.best = x; if (old === want && x < old) lost = x; } s.i = i; s.at = 2 + o; s.done.push(i);
        s.rows.push([byI ? "" + i : num(x), `${num(x)} > ${num(other)}`, s.best, yes]);
        add(yes ? [3 + d, 4 + d, 5 + d] : [3 + d, 4 + d], s,
          yes ? odd ? `Warmer than the day before, says the note, so the paper changes. Even though ${num(old)} was on it.` : i === from && ver === "v1" ? `${num(x)} is warmer than the 0 on the paper, so Kim writes ${num(x)}.` : ver === "v3" ? "Warmer than the day before, so it goes on the paper. The note doesn't ask what was there." : `${num(x)} is warmer than the ${num(old)} on the paper, so Kim writes ${num(x)} instead.` : odd ? `This is the warmest day so far. But the paper says ${num(other)}, and that's more, so Kim changes nothing.` : `${num(x)} is not warmer than the ${num(other)} ${ver === "v3" ? "of the day before" : "on the paper"}, so Kim changes nothing.`,
          yes ? `<code>${num(x)} > ${num(other)}</code> is true, so <code>best</code> becomes ${num(x)}.${odd ? ` It was ${num(old)}, which is larger.` : ""}` : `<code>${num(x)} > ${num(other)}</code> is false, so <code>best</code> keeps ${num(s.best)}.${odd ? " That number isn't from the list." : ""}`, q);
      }
      s.i = null; s.at = 3 + o; s.got = s.best; const miss = ver === "v2" && n > 1;
      add([3 + d, 6 + d], s, `${miss ? "Kim has reached the last day, so the note says to stop now" : "All days are done, so the note says to stop"} and read out the paper: <b>${num(s.got)}</b>.`, `The loop is over. The function returns <code>${num(s.got)}</code>.`,
        miss ? { q: { e: "The note says to stop now. Which days did Kim look at?", c: `range(1, ${n - 1}) is used up. Which items were looked at?` }, opts: [{ e: n === 2 ? "Both" : `All ${n} of them`, c: n === 2 ? "Both" : `All ${n} of them` }, { e: "All but the last", c: "All but the last" }, { e: "All but the first", c: "All but the first" }], a: 1, why: { e: "\"Until you reach the last one\" can mean: stop when you get there. Kim did.", c: `A range never includes its end. Index ${n - 1} was the last one, and it was left out.` } } : null);
      finish(); return [s.got, want];
    },
    draw(s, { inp, code }) {
      const { ver, nums } = inp, n = nums.length, W = n ? num(Math.max(...nums)) : code ? "None" : "no day", byI = ver === "v2" || ver === "v3", g = s.got, out = g === undefined ? "…" : g === null ? W : g === "IndexError" ? (code ? g : "stuck") : num(g), right = g === (n ? Math.max(...nums) : null), miss = g !== undefined && ver === "v2" && n > 1, look = i => i === s.i ? "on" : s.done.includes(i) ? "seen" : miss ? "wait" : "";
      return [
        code || !n ? { t: "cells", k: "in", can: SIGN(code), cap: code ? "nums" : "The days", idx: true, ptr: { [byI ? "i" : "x"]: s.i }, items: nums.map((v, i) => ({ v: num(v), k: i, tap: "d" + i, lbl: `Item ${i}: ${num(v)}. Change its sign`, cls: look(i) })), empty: code ? "[]" : "no days" }
          : { t: "grid", k: "days", can: SIGN(code), cap: "The degrees of each day, and Kim's paper", rows: n + (ver === "v1") > 5 ? undefined : ["Degrees", "Paper"], cols: [...(ver === "v1" ? [""] : []), ...nums.map((_, i) => i + 1)],
            cells: [[...(ver === "v1" ? [{ v: "", cls: "dim" }] : []), ...nums.map((v, i) => ({ v: num(v), tap: "d" + i, lbl: `Day ${i + 1}: ${num(v)}. Press to change its sign`, cls: look(i) }))], (ver === "v1" ? [0, ...nums] : nums).map((_, i) => ({ v: s.rows[i] ? num(s.rows[i][2]) : miss && i === n - 1 ? "?" : "", cls: s.rows[i] ? (i === s.rows.length - 1 && !s.end ? "on" : "seen") : miss ? "wait" : "" }))] },
        code ? null : { t: "lines", k: "note", prose: true, cap: ver === "ok" ? "The repaired note" : `Note ${ver[1]}`, items: VER[ver].note.map((v, i) => ({ v, pic: PIC(v), cls: i === s.at ? "on" : "" })) },
        code ? { t: "table", k: "tr", half: true, cap: `Your trace (${ver === "ok" ? "fixed version" : "bug " + ver[1]})`, cols: [byI ? "i" : "x", "condition", "best"], rows: s.rows.map((r, i) => ({ k: i, cells: [r[0], r[1] === "start" ? "" : `${r[1]}: ${r[3] ? "True" : "False"}`, num(r[2])], cls: i === s.rows.length - 1 && !s.end ? "on" : "" })), empty: "nothing yet" } : null,
        { t: "cells", k: "res", half: true, more: true, cap: code ? "Result" : "The answer", items: [{ k: "want", v: W, sub: code ? "expected" : "should be" }, { k: "got", v: out, sub: code ? "returned" : "Kim says", cls: s.end ? (right ? "ok" : "bad") : "" }] },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.nums = inp.nums.map((v, j) => j === i ? -v || 0 : v); return { inp }; },
    goals: [
      { n: { e: "Catch the mistake in note 1. (No days at all doesn't count)", c: "Catch bug 1 with a list that isn't empty" }, hint: { e: "The paper starts with 0. When does no day ever replace it?", c: "<code>best</code> starts with 0. When does no number ever replace it?" }, how: { e: "It takes −5 and −2, two days with frost. Both are colder than the 0 on the paper, so Kim says 0, a temperature that no day had.", c: "It runs [-5, -2]. Neither is larger than the 0 that best starts with, so it returns 0, which isn't even in the list." }, ok: x => x.end && x.inp.ver === "v1" && x.inp.nums.length > 0 && x.result[0] !== x.result[1], by: { inp: { ver: "v1", nums: [-5, -2] } } },
      { n: { e: "Catch the mistake in note 2 with only two days", c: "Catch bug 2 with only two items" }, hint: { e: "Which day does Kim never look at?", c: "Which item does the loop never look at?" }, how: { e: "It takes 1 and then 4. Kim stops as soon as the last day comes, so nobody looks at the 4, and the answer is 1.", c: "It runs [1, 4]. The range stops before the last index, so the 4 is never compared, and it returns 1." }, ok: x => x.end && x.inp.ver === "v2" && x.inp.nums.length === 2 && x.result[0] !== x.result[1], by: { inp: { ver: "v2", nums: [1, 4] } } },
      { n: { e: "Catch the mistake in note 3 without any frost", c: "Catch bug 3 without negative numbers" }, hint: { e: "This note only compares with the day before. What if it gets cold, and then a bit warmer?", c: "This version only compares with the item before. What if a small number comes, and then a larger one?" }, how: { e: "It takes 9, 2 and 5. The 5 is warmer than the 2 before it, so Kim writes 5 over the 9. Nobody compares with the paper.", c: "It runs [9, 2, 5]. 5 is larger than the 2 before it, so best becomes 5, although it was 9. The line never looks at best." }, ok: x => x.end && x.inp.ver === "v3" && x.inp.nums.length > 0 && Math.min(...x.inp.nums) >= 0 && x.result[0] !== x.result[1], by: { inp: { ver: "v3", nums: [9, 2, 5] } } },
    ],
    think: ["Decide what should come out <b>before</b> you trace. Otherwise any answer looks right.", "Do what each line says, and write every change down. Your head likes to skip to what you meant.", "Ask what your example has in common with the code: is the biggest number in the middle, is everything above zero? Then try the opposite.", "One list is never enough. Apart from the empty list, everything that shows bug 2 hides bug 3. When you can run code, compare it with a slow, simple version on many small lists."],
    life: ["Following a recipe word for word is how you notice that it never says when to add the salt.", "The best test of building instructions: give them to someone who has never seen the furniture, and only watch.", "Pilots go through a written checklist before every take-off, even when they know it by heart."],
    map: [["The note", "The function"], ["Kim, who does only what it says", "The computer, or you during a dry run"], ["The number on the paper", "The variable <code>best</code>"], ["The row of numbers on the paper, day by day", "The table of variables"], ["\"It should be 9\", said before the start", "The expected result"], ["Days that bring the mistake out", "A test input that fails"]],
    limit: "Kim could notice that something is odd and ask you. A computer never does: it runs a wrong line just as happily as a right one.",
    pre: R`def check(nums):
    try: got = largest(nums)
    except IndexError: got = "IndexError"
    return [got, max(nums) if nums else None]`,
    py: ({ nums }) => `check(${JSON.stringify(nums)})`,
  });
})();
// ==== method.thinkaloud ====
// Thinking out loud: the work is the same every time, only the words change. What you know crosses over to the listener only when you say it.
(() => {
  // five moments. what: the thing only you know. o: what you could say; r: the answer; y: why it did or didn't help
  const T = (e, c) => ({ e, c }), HUSH = T("(You say nothing.)", "(You say nothing.)");
  const M = [
    { what: T("What's wrong", "The task"), now: T("The bike won't move. You look down and see why at once. Your aunt hears only the wind.", "You've read the task, and it's clear to you. The interviewer doesn't know what you understood."), o: {
      empty: { v: T("Oh no, oh no. Everything is broken!", "OK… so… a list… numbers… hmm…"), r: T("What is? The wheel? The brakes?", "Take your time."), y: T("She hears that you're worried, but not what happened. She'd have to guess.", "Those are thinking noises, not thoughts. Nobody can tell from them whether you understood the task.") },
      good: { v: T("The pedals turn, but the wheel doesn't. The chain has come off.", "I get a list and a target, and I return True or False. Can the list be empty?"), r: T("Ah, the chain. You can fix that yourself.", "Yes. Then return False."), y: T("You tell her what you see, so now you both have the same picture in your head. She can start thinking along with you.", "You said the task back and asked one question. If you had misunderstood it, you'd find out now and not after the code.") },
      none: { v: HUSH, r: T("Hello? Are you still there?", "Shall we begin?"), y: T("It's so clear to you that saying it feels silly. But she can't see the bike.", "It's so clear to you that saying it feels useless. But nobody can see that it's clear to you.") } } },
    { what: T("Your plan", "Your plan"), now: T("You have no tools with you, so you want to put the chain back by hand.", "Trying every pair is slow, because you search for each partner again. You want to remember the numbers in a set."), o: {
      none: { v: HUSH, r: T("What are you doing now?", "What are you thinking about?"), y: T("Your plan is good, and she knows nothing about it. If it were a bad one, she couldn't warn you.", "You've just had the idea that earns the most points, and nobody heard it. If it were wrong, nobody could have warned you.") },
      empty: { v: T("Or is it the brakes? Or the tyre? Or do I push it home?", "Maybe sorting? Or two pointers? Or a graph? No, wait…"), r: T("So which one is it?", "Which one are you going for?"), y: T("Three ideas, and none of them finished. She can't follow a path that changes at every word.", "Jumping between ideas sounds busy, but nobody can follow it. Pick one, and if it fails, drop it out loud and say why.") },
      good: { v: T("I'll put it back by hand, because I have no tools. Does that sound right?", "Every pair is O(n²). Finding the partner is slow, so I'll keep a set of numbers I've seen. Sound good?"), r: T("Yes, that works by hand.", "Yes, go ahead."), y: T("You say what you'll do and why, and then you ask. If the plan were wrong, she'd stop you now, before you start.", "You say the simple way, its waste and the better idea, and then you check in. So a wrong plan would be stopped before there's any code.") } } },
    { what: T("Why you do it", "Your reason"), now: T("You push the little arm at the back forward. That makes the chain loose.", "You type the loop. You take a set and not a list, so that looking up a number stays fast."), o: {
      good: { v: T("I'm pushing the little arm at the back forward, because that makes the chain loose.", "I'm using a set, not a list, because looking up a number in it is O(1)."), r: T("Exactly right.", "Makes sense."), y: T("You say what you're doing and why. \"Because\" is the word that counts, so she hears that you understand it.", "\"X, because Y.\" That's a choice with its reason, and exactly what an interviewer can write down.") },
      none: { v: HUSH, r: T("Are you still working on it?", "Could you talk me through it?"), y: T("The work is going well. On the phone, that sounds just like giving up.", "The code is good. But without a reason, a good choice looks like luck, or like something learned by heart.") },
      empty: { v: T("Now my left hand… now my right hand… now I'm bending down…", "for x in nums, colon, new line, if target minus x…"), r: T("And what is all that for?", "I can see that on the screen."), y: T("You talked the whole time, but only about your hands. She still doesn't know what you're trying to do.", "The letters are on the screen already. Say why the line is there, not what it says.") } } },
    { what: T("What's stuck", "What's stuck"), now: T("Now the chain jams between the wheel and the frame. The more you pull, the tighter it gets.", "Your code gives True for the list [3] and target 6. That's wrong, because one number can't be a pair. You don't see yet where it comes from."), o: {
      none: { v: HUSH, r: T("Is everything all right?", "How is it going?"), m: 5, y: T("Five minutes of pulling. She could have helped in one sentence, but she didn't know there was a problem.", "Five long minutes. From outside, stuck and thinking look the same, so no hint comes.") },
      empty: { v: T("Sorry. I'm so bad at this.", "Sorry. I'm really bad at this."), r: T("No, you're not! But what do you see?", "No problem. What have you tried?"), m: 5, y: T("Now she has to cheer you up. She still doesn't know what is stuck, so she can't help with it.", "That tells them about your mood, not about the problem. Nobody can give a hint for \"I'm bad at this\".") },
      good: { v: T("It's jammed between the wheel and the frame. Pulling makes it tighter.", "For [3] and 6 I get True, but I expect False. I think the 3 finds itself."), r: T("Then stop pulling. Turn the pedals back a little.", "Right. Which comes first, the check or the add?"), m: 1, y: T("You said exactly where it's stuck and what doesn't help. That's all she needs for a one-sentence answer.", "What you expected, what you got, what you suspect. That makes a one-sentence hint possible, and using a hint well counts for you.") },
      quiet: { v: T("Give me half a minute to look closely.", "Can I think quietly for 30 seconds?"), r: T("Of course.", "Of course."), then: T("I see it now: I have to turn the pedals back, not pull.", "Found it: I add x before I check, so 3 finds itself."), m: 2, y: T("Silence is fine when she knows what it's for. And afterwards you told her what you found.", "Silence is fine when it's announced. What matters is the sentence afterwards: what you found.") } } },
    { what: T("Your test", "Your test"), now: T("The chain is back on, and it looks right.", "Now the check comes before the add. It should work."), o: {
      empty: { v: T("I think it's fine now.", "I think it works."), r: T("You think?", "How do you know?"), y: T("\"I think\" asks her to believe you. She'd rather hear what you tried.", "\"I think\" asks them to trust you. An example, line by line, would have shown it.") },
      none: { v: HUSH, r: T("Hello? Did it work?", "Are you finished?"), y: T("You ride a few metres, and it works. But she only finds out because she asks.", "You trace it in your head, and it's right. But checking that nobody hears doesn't count as checking.") },
      good: { v: T("I'm turning the pedals by hand first. Three turns, no noise, it stays on.", "Let me trace [3] and 6: the set is empty when 3 looks for its partner. So False, as it should be."), r: T("Perfect. Then ride home safely.", "Good, that's convincing."), y: T("She doesn't have to believe you, because she heard how you tested it.", "Nobody has to trust a feeling now. They followed the example with you.") } } },
  ];
  const useful = k => k === "good" || k === "quiet", all = (...k) => k.map((x, i) => i + x), KINDS = ["good", "quiet", "empty", "none"];
  const KIND = { good: T("clear words", "clear words"), quiet: T("a short pause", "asked for quiet"), empty: T("empty words", "empty words"), none: T("silence", "silence") };
  const judge = say => { const known = say.map(useful); return { known, n: known.filter(Boolean).length, stuck: say[3] ? M[3].o[say[3]].m + (say[3] === "good" && !known[1] ? 2 : 0) : 0 }; };
  const mins = n => n === 1 ? "1 minute" : n + " minutes";
  // the question that belongs to these words at this moment; each kind is asked once
  const ask = (k, i) => k === "none" ? i === 3 ? { q: T("You pull at the chain and say nothing. What does your aunt think?", "You're stuck and say nothing. What does the interviewer think?"), opts: [T("That it's stuck, so she helps", "That you're stuck, so they help"), T("She can't tell", "They can't tell"), T("That you're nearly finished", "That you're nearly finished")], a: 1, why: T("Being stuck, thinking and resting all sound the same: like nothing. She can only help with what she hears.", "Stuck and thinking look the same from outside. A hint can only come if they know what's blocking you.") }
      : { q: T("Your head is full of good thoughts and you say nothing. What does your aunt think?", "Your thoughts are good, but you say nothing. What does the interviewer think?"), opts: [T("That you're busy and doing well", "That you're working on a good idea"), T("That you don't need her", "That you don't need any help"), T("She can't tell if it's going well or badly", "They can't tell if it's going well or badly")], a: 2, why: T("Silence sounds the same when all goes well and when nothing works. So she can't help, and can't trust it either.", "Silence sounds the same for a brilliant idea and for no idea. There's nothing to write down and nothing to help with.") }
    : k === "empty" ? i === 2 ? { q: T("You talked the whole time. What does your aunt know now?", "You spoke while you typed. What can the interviewer write down?"), opts: [T("Why you're doing it this way", "Why you chose a set"), T("Nothing that helps her", "Nothing they couldn't see already"), T("That you'll finish soon", "That you know how to explain things")], a: 1, why: T("Your hands aren't your thoughts. What she needs is what you're trying to do, and why.", "Reading the code aloud adds no information. Reasons do: they aren't on the screen.") }
      : { q: T("You did say something. Does your aunt know more than before?", "You did say something. Can the interviewer write anything down?"), opts: [T("Yes, talking always helps", "Yes, any talking counts"), T("No, nothing she can use", "No, nothing they can use"), T("Yes, she knows what you'll do next", "Yes, they know your next step")], a: 1, why: T("Thinking out loud isn't the same as talking a lot. She needs what you see, what you'll do and why.", "Thinking out loud isn't talking a lot. It's sharing what you decide, and the reason for it.") }
    : k === "quiet" ? { q: T("You ask for half a minute of silence. What does your aunt think of that?", "You ask for 30 seconds of silence. How does that look?"), opts: [T("That you've given up", "Weak, so it's better to avoid it"), T("Nothing bad: she knows what the silence is for", "Fine: they know what the silence is for"), T("That she did something wrong", "Bad, but less bad than being wrong")], a: 1, why: T("What worries people is silence they can't explain. This one has a reason and an end.", "Unexplained silence makes people nervous. An announced one is time to think, if you then say what you found.") } : null;
  const now = (s, add, turn) => { const n = M[s.at = s.say.length].now, t = turn ? " <b>Your turn: what do you say?</b>" : ""; s.heard = false; add(null, s, n.e + t, n.c + t); };
  // you say k at moment i, and the listener reacts; again: said differently after going back, so the reaction comes at once, without a question
  function speak(s, i, k, add, turn, again) {
    s.say[i] = k; s.at = i; s.heard = true; s.end = false;
    const x = M[i].o[k], J = judge(s.say), slow = i === 3 && k === "good" && !J.known[1], id = k + (k === "none" ? i === 3 : k === "empty" ? i === 2 : ""), q = again || s.asked.includes(id) ? null : ask(k, i); if (q) s.asked.push(id);
    const m = i === 3 && useful(k) ? ` It cost ${mins(J.stuck)}.` : "";
    add(null, s, x.y.e + (slow ? " But she never heard your plan and had to ask first: 3 minutes, not 1." : m), x.y.c + (slow ? " But they had to ask about your plan first: 3 minutes, not 1." : m), q);
    if (s.say.length < 5) return now(s, add, turn);
    s.end = true; const n = J.n, last = !s.asked.includes("end"); if (last) s.asked.push("end");
    add(null, s, `${n === 5 ? "All five things" : n ? `${n > 2 ? "" : "Only "}${n} of your 5 thoughts` : "None of your five thoughts"} reached her, and you were stuck for ${n === 5 ? "only " : ""}${mins(J.stuck)}. ${n === 5 ? "She could follow you all the time, so she could help at once." : "She couldn't follow the rest, because you never said it."}`,
      `${n === 5 ? "All five things" : n ? `${n > 2 ? "" : "Only "}${n} of the 5 things` : "None of the five things"} reached the interviewer, and you were stuck for ${mins(J.stuck)}. ${n === 5 ? "The same code, now with reasons they can score." : "What stayed in your head can't be scored."}`,
      last ? { q: T("In the end the chain is on, whatever you said. Can you come on your aunt's long bike tour? What does she go by?", "In the end the code is right, whatever you said. What decides most about the score now?"), opts: [T("The bike works, so the answer is yes", "The code works, so the score is good"), T("How much you talked", "How many minutes you spoke"), T("What she could hear of your thinking", "The thinking they could hear")], a: 2, why: T("One repaired chain could be luck. What she heard tells her if you'd manage next time too.", "One correct answer could be luck or memory. The reasons they heard show how you'd work on the next problem.") } : null);
  }
  const outOf = s => ({ say: s.say, ...judge(s.say) });
  PLAY({
    id: "method.thinkaloud",
    name: { e: "What does your aunt know if she can only hear you?", c: "Same code, different words" },
    aim: { e: "See which sentences let others follow your thinking, and why silence doesn't.", c: "Say your decisions with a reason, so that the interviewer can follow, help and score you." },
    link: { e: "Your aunt is the interviewer: she only knows what you say. Your plan with its reason is \"X, because Y\", and \"Does that sound right?\" is the check-in.", c: "Thinking out loud means saying what you decide and why, checking in before the code, and asking for time to think. Only what they hear can be scored." },
    story: { e: "Your bike chain comes off, far from home. Your aunt knows bikes, but she's on the phone: all she gets is what you say.", c: "Does a list hold two different items that add up to a target? The code is the same in every run. Only your words change." },
    task: { e: "Find out which sentences bring your thoughts to your aunt, and which ones don't.", c: "Find out which sentences get your thinking across, and which ones don't." },
    press: { e: "Press the sentence you want to say. At the end, press a card to say that part differently.", c: "Press the sentence you want to say. At the end, press a card to say that part differently." },
    watch: { e: "The columns \"In your head\" and \"She knows\": in which of them does each thought end up?", c: "The columns \"In your head\" and \"They heard\": in which of them does each thought end up?" },
    got: { e: "Your aunt only knows what she hears. Silence and empty words, like \"oh no\", don't tell her what you think. Say what you see, what you'll do and why: then she can follow you, and warn you in time.", c: "A good thought only counts once the interviewer hears it. Silence, \"hmm\" and reading your code aloud give them nothing to write down. Say what you decide, and why." },
    quiz: { q: { e: "Halfway through, you see that your plan can't work. What do you say so that your aunt can still follow you?", c: "Halfway through, you see that your plan can't work. What do you say so that the interviewer can still follow you?" },
      opts: [{ e: "Nothing yet: tell her once the new plan works", c: "Nothing yet: tell them once the new plan works" }, "\"Sorry, that was a silly plan. Let me start again\"", { e: "\"My fingers don't fit, so I'll take a stick\"", c: "\"Sorting loses the positions, so I'll use a dict\"" }], a: 2,
      why: { e: "She hears what changes and why, so she can still follow you. An apology only tells her how you feel. And if you say nothing, she goes on thinking about the old plan.", c: "They hear which idea you drop and why, and that's a decision they can write down. An apology says nothing about the problem. And if you say nothing, they go on following the old plan." } },
    second: ["Interview", "speak"],
    start: { say: ["good", "good", "good", "good", "good"] },
    turn: { inp: { say: ["good", "none", "empty", "good", "good"] }, e: "The same repair, but you say less, and once only what your hands do. What does your aunt know at the end?", c: "The same code, but you say less, and once you only read the code aloud. What did the interviewer hear?" },
    tries: [
      { n: "From the start: you choose the words", inp: { say: [] } },
      { n: { e: "Not a word", c: "Silent, but correct" }, inp: { say: ["none", "none", "none", "none", "none"] } },
      { n: { e: "Says where it's stuck, not the plan", c: "Stuck out loud, but no plan" }, inp: { say: ["good", "none", "none", "good", "empty"] } },
    ],
    random: r => ({ say: M.slice(0, Math.floor(r() * 6)).map(m => { const K = Object.keys(m.o); return K[Math.floor(r() * K.length)]; }) }),
    hint: { e: "Want to try other words? Go back with the arrow and press a different sentence.", c: "Want to compare? Go back with the arrow and press a different sentence." },
    run({ say }, add) {
      const s = { say: [], asked: [], at: -1, heard: false, end: false };
      const lead = !say.length ? "Each time, you choose the words." : say.length === 5 ? "This time the words are chosen already." : `${say.length === 1 ? "The first moment plays by itself, then" : `The first ${say.length} moments play by themselves, then`} it's your turn.`;
      add(null, s, `Five times you'll have something in your head that she can't see. ${lead}`, `Five times you'll have something in your head that nobody can score there. ${lead}`);
      now(s, add, !say.length);
      say.forEach((k, i) => speak(s, i, k, add, i === say.length - 1));
      return outOf(s);
    },
    acts: () => [],                       // the buttons are the sentences in the picture
    act(s, key, add) {
      const card = key.endsWith("!"), i = +key[0], k = key.slice(1).replace("!", ""), again = i < s.say.length; if (!card) s.say.length = Math.min(s.say.length, i);     // a card at the end ("!") changes one moment; back at an earlier moment, the rest is told anew
      if (i <= s.say.length && M[i].o[k]) speak(s, i, k, add, false, again);
    },
    tap: k => ({ act: k }),
    draw(s, { code }) {
      const v = x => code ? x.c : x.e, J = judge(s.say), m = s.at < 0 ? null : M[s.at], x = m && s.heard && m.o[s.say[s.at]], who = code ? "Interviewer" : "Your aunt", face = code ? "boss" : "woman", upTo = M.map((_, i) => i).filter(i => i <= s.at || i < s.say.length);
      const said = i => J.known[i], next = i => { const K = KINDS.filter(k => M[i].o[k]); return K[(K.indexOf(s.say[i]) + 1) % K.length]; };
      const card = i => ({ k: "w" + i, v: v(M[i].what) + (s.end && !said(i) ? ": " + v(KIND[s.say[i]]) : ""), cls: s.end ? (said(i) ? "ok" : "dim") : i === s.at ? "on" : "", ...(s.end ? { tap: i + next(i) + "!", lbl: `${v(M[i].what)}: ${v(KIND[s.say[i]])}. Try ${v(KIND[next(i)])}` } : {}) });
      const verdict = J.n === 5 ? T("You really know what you're doing. Come on the long tour with us!", "Clear thinking at every step, uses hints well. Hire.") : J.n > 2 ? T("Good! At times I had to guess, though. Let's ride a short tour first.", "Good moments, but some parts I couldn't follow. Not sure yet.") : T("It works? Well… I'd rather come along next time.", "Correct code, but I couldn't follow how they got there. Leaning no hire.");
      const heads = { t: "buckets", k: "head", can: "Press a card to say that part differently", half: true, more: !s.heard && !s.end, cols: [{ n: "In your head", pic: "brain", items: upTo.filter(i => !said(i)).map(card), empty: s.end ? "all shared" : "nothing yet" }, { n: code ? "They heard" : "She knows", pic: face, items: upTo.filter(said).map(card), empty: s.end ? "nothing" : "nothing yet" }] };
      const you = (k, t) => ({ k, me: true, who: "You", v: v(t) });
      return [
        m && !s.heard && !s.end ? { t: "lines", k: "say", half: true, prose: true, cap: "What do you say?", can: "Press the sentence you want to say", items: Object.keys(m.o).map(k => ({ k: s.at + k, v: v(m.o[k].v), tap: s.at + k, lbl: `Say: ${v(m.o[k].v)}` })) }
          : { t: "chat", k: "talk", half: true, cap: s.end ? "" : code ? "In the interview" : "On the phone",
            items: s.end ? [{ k: "end", who: code ? "What the interviewer writes" : "Your aunt, at the end", pic: face, v: v(verdict), cls: "on" }] : x ? [you("y" + s.at, x.v), { k: "r" + s.at, who, pic: face, v: v(x.r) }, ...(x.then ? [you("t" + s.at, x.then)] : [])] : [{ k: "hi", who, pic: face, v: code ? "Does this list hold two numbers that add up to the target?" : "Hello? Is something wrong with the bike?" }] },
        heads,
      ];
    },
    goals: [
      { n: { e: "Speak only once in all five moments, and still be stuck for less than 5 minutes", c: "Speak only once in all five moments, and still be stuck for less than 5 minutes" }, hint: { e: "At which moment can one sentence from her save you the most time?", c: "At which moment can one hint save you the most time?" }, how: { e: "It is silent until the chain jams, and then says exactly where. So she can help, and you're stuck for 3 minutes instead of 5.", c: "It is silent until the bug, and then says what it expected and what came out. So a hint is possible, and you're stuck for 3 minutes instead of 5." }, ok: x => x.end && x.s.end && x.s.say.filter(k => k !== "none").length === 1 && judge(x.s.say).stuck < 5, by: { inp: { say: [] }, acts: all("none", "none", "none", "good", "none") } },
      { n: { e: "Say something at every moment, and still tell her nothing", c: "Say something at every moment, and still get nothing across" }, hint: { e: "Look for sentences that say how you feel, or what she can't use.", c: "Look for sentences that say how you feel, or what is on the screen already." }, how: { e: "It complains, guesses, describes its hands and says sorry. She hears a voice the whole time, but never what you see, plan or try.", c: "It mumbles, jumps between ideas, reads the code aloud and says sorry. There's a voice the whole time, but no decision and no reason." }, ok: x => x.end && x.s.end && x.s.say.every(k => k === "empty"), by: { inp: { say: [] }, acts: all("empty", "empty", "empty", "empty", "empty") } },
      { n: { e: "Be quiet for half a minute, and still share all five", c: "Stop talking for 30 seconds, and still get all five across" }, hint: { e: "Silence is fine if she knows what it's for. At which moment can you ask for it?", c: "Silence is fine if they know what it's for. At which moment can you ask for it?" }, how: { e: "It says everything clearly, and asks for half a minute when the chain jams. Afterwards it says what it found, so nothing is missing.", c: "It says every decision, and asks for 30 seconds when the bug shows up. Afterwards it says what it found, so nothing is missing." }, ok: x => x.end && x.s.end && judge(x.s.say).n === 5 && x.s.say[3] === "quiet", by: { inp: { say: [] }, acts: all("good", "good", "good", "quiet", "good") } },
    ],
    think: ["Before you speak, ask: <b>could they see this without me?</b> If yes, skip it. Say what's only in your head: what you want, and why.", "Use one pattern for everything: \"I'll do X, because Y.\" One sentence, then work.", "When you're stuck, give three things: what you expected, what you got, what you suspect. That often shows you the answer before anyone replies.", "Need silence? Announce it, and come back with what you found."],
    life: ["At the doctor's, \"it hurts here when I climb stairs\" helps much more than \"I feel awful\". And silence doesn't help at all.", "Pilots tell each other what they are about to do, so that the other one can stop a mistake in time.", "Climbers call down what they're about to do, because the person holding the rope often can't see it."],
    map: [["Your aunt on the phone: she only knows what you say", "The interviewer: they only score what they hear"], ["\"Now my left hand…\"", "Reading your code aloud"], ["\"By hand, because I have no tools\"", "\"X, because Y\""], ["\"Does that sound right?\"", "The check-in before you code"], ["\"It's jammed here, pulling makes it tighter\"", "Expected, got, suspect"], ["Coming on the long tour", "The decision after the round"]],
    limit: "This is a model with five moments and simple rules. The minutes are invented. A real interviewer sees your screen too, listens to more than five sentences, and gives some points for the code itself.",
    pre: `STUCK = {"none": 5, "empty": 5, "good": 1, "quiet": 2}
def judge(say, acts):
    say = list(say)
    for a in acts:
        i, k = int(a[0]), a[1:].strip("!")
        say = say[:i] + [k] + (say[i + 1:] if a[-1] == "!" else [])
    known = [k in ("good", "quiet") for k in say]
    late = len(say) > 3 and say[3] == "good" and not known[1]
    return {"say": say, "known": known, "n": sum(known), "stuck": (STUCK[say[3]] if len(say) > 3 else 0) + (2 if late else 0)}
def has_pair(nums, target, add_first):
    seen = set()
    for x in nums:
        if add_first: seen.add(x)
        if target - x in seen: return True
        seen.add(x)
    return False
assert has_pair([3], 6, True) and not has_pair([3], 6, False) and has_pair([2, 7], 9, False) and not has_pair([], 9, False)`,
    py: ({ say }, acts) => `judge(${JSON.stringify(say)}, ${JSON.stringify(acts)})`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
