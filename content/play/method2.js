// ==== method.edgecases ====
// Edge cases: a small function that is right on normal input, a checklist of odd inputs, and three repairs.
(() => {
  // the checklist: everyday name, name in code, the input ("own" is typed by the learner)
  const CASE = {
    own: { e: "Your evening", c: "your list" },
    last: { e: "Best is last", c: "sorted already", a: [2, 4, 9] },
    none: { e: "Nobody came", c: "empty", a: [] },
    one: { e: "Only one team", c: "one item", a: [5] },
    tie: { e: "Two are first", c: "duplicates", a: [5, 5, 3] },
    same: { e: "All are equal", c: "all the same", a: [4, 4, 4] },
    neg: { e: "All below zero", c: "all negative", a: [-2, -7] },
  };
  const KEYS = Object.keys(CASE), FIX = ["empty", "start", "tie"], num = v => v < 0 ? "−" + -v : "" + v, row = a => a.map(num).join(", ");
  const show = (v, code) => v === null ? (code ? "None" : "no 2nd") : v === "IndexError" ? (code ? v : "stuck") : num(v), right = a => { const u = [...new Set(a)].sort((x, y) => y - x); return u.length < 2 ? null : u[1]; };
  // the code with the repairs that are switched on; every line has a name, so that a step can point at it
  const lines = fix => { const S = fix.includes("start"), T = fix.includes("tie"); return [["def", "def second_largest(nums):"], ...(fix.includes("empty") ? [["g1", "    if not nums:"], ["g2", "        return None"]] : []), ["init", `    best, second = nums[0], ${S ? "None" : 0}`], ["for", "    for x in nums[1:]:"], ["if", `        if x ${T ? ">" : ">="} best:`], ["swap", "            second, best = best, x"],
    ["elif", `        elif ${T ? S ? "x < best and (second is None or x > second)" : "x < best and x > second" : S ? "second is None or x > second" : "x > second"}:`], ["set", "            second = x"], ["ret", "    return second"]]; };
  // the same function, which also remembers where "second" came from (-1: not from the list, it's the value it started with)
  const box = (a, fix) => {
    const S = fix.includes("start"), T = fix.includes("tie"), ran = []; let bi = 0, si = -1, best = a[0], second = S ? null : 0;
    if (!a.length) return fix.includes("empty") ? { got: null, bi: null, si: null, ran: ["g1", "g2"] } : { got: "IndexError", bi: null, si: null, ran: ["init"] };
    ran.push("init");
    a.slice(1).forEach((x, j) => { ran.push("if"); if (T ? x > best : x >= best) { ran.push("swap"); second = best; si = bi; best = x; bi = j + 1; } else { ran.push("elif"); if ((!T || x < best) && (second === null || x > second)) { second = x; si = j + 1; } } });
    return { got: second, bi, si, ran: ran.concat("ret") };
  };
  PLAY({
    id: "method.edgecases",
    name: { e: "It worked at home. Will it work on stage?", c: "Edge cases: one function, a checklist of inputs" },
    aim: { e: "See how a short list of odd evenings brings out mistakes that a normal evening hides.", c: "Run a short checklist of odd inputs, and find the few bugs behind the failures." },
    link: { e: "The box is your function, and each odd evening is an edge case: empty, one item, equal values, all negative. Trying them at home means testing before others do.", c: "Each input on the checklist is an edge case. First decide what should come out, then compare. What you leave out, the hidden tests will try." },
    story: { e: "For quiz night you built a box. It gets the teams' scores and should show which wins second prize: the next below the best.", c: "<code>second_largest(nums)</code> should return the largest number below the maximum, or <code>None</code> if there isn't one." },
    task: { e: "Find out which evenings go wrong, and which mistakes are behind them.", c: "Find out which inputs fail, and which bugs are behind them." },
    press: { e: "Press an evening to try it at home, or to leave it for the stage.", c: "Press an input to test it yourself, or to leave it to the hidden tests." },
    watch: { e: "What the box says, and what it should say. Do two evenings go wrong for the same reason?", c: "What is returned, and what is expected. Do two inputs fail for the same reason?" },
    got: { e: "A box that's right on a normal evening can still fail on an odd one: nobody, one team, a tie, all below zero. So go down the same short list at home, and decide each time what should come out.", c: "Code that is right on a normal example can still break at the edges: empty, one item, equal values, all negative. So run the same checklist every time, and decide first what each input should return." },
    quiz: { q: { e: "Another box works out the average: it adds up the scores and divides by the number of teams. Which evening breaks it?", c: "<code>average(nums)</code> returns <code>sum(nums) / len(nums)</code>. Which input on the checklist breaks it?" },
      opts: [{ e: "All teams have the same score", c: "A list of equal numbers" }, { e: "All scores are below zero", c: "A list of negative numbers" }, { e: "Nobody came", c: "An empty list" }], a: 2,
      why: { e: "With no teams it would have to divide by 0, and that can't be done. Equal scores and scores below zero do no harm here. Each box has its own weak spot, so try the whole list every time.", c: "<code>len([])</code> is 0, so Python stops with a <code>ZeroDivisionError</code>. Equal and negative numbers do no harm here. Each function has its own weak spot, so run the whole checklist every time." } },
    start: { own: [3, 9, 5], tests: KEYS.slice(), fix: [] },
    turn: { inp: { own: [6, 2, 8], tests: ["own"], fix: ["start", "tie"] }, e: "The box has two repairs, and you only try your own evening at home. What can still go wrong on stage?", c: "The function has two repairs, and you only test your own list. What can still fail in the hidden tests?" },
    inputs: [
      { k: "own", n: { e: "Scores of your own evening", c: "Your list" }, t: "list", max: 40 },
      { k: "fix", n: { e: "Repairs", c: "Repairs in the code" }, t: "many", opts: [["empty", { e: "Look if anybody is there", c: "Check for empty" }], ["start", { e: "Start with a blank, not with 0", c: "Start with None" }], ["tie", { e: "An equal score isn't second", c: "Leave out equals" }]] },
    ],
    check: ({ own }) => !Array.isArray(own) || own.length > 6 ? "Use 6 numbers at most." : own.every(x => Number.isInteger(x) && Math.abs(x) <= 9999999) ? "" : "Use whole numbers from -9999999 to 9999999.",
    tries: [
      { n: { e: "Only your own evening at home", c: "Only your own list" }, inp: { own: [3, 9, 5], tests: ["own"], fix: [] } },
      { n: { e: "Very big scores", c: "Huge numbers" }, inp: { own: [9000000, 7000000], tests: ["own"], fix: [] } },
      { n: { e: "One repair", c: "Only one repair" }, inp: { own: [3, 9, 5], tests: ["none", "same"], fix: ["tie"] } },
    ],
    random(r) { return { own: Array.from({ length: Math.floor(r() * 6) }, () => Math.floor(r() * 20) - 9), tests: KEYS.filter(() => r() < .5), fix: FIX.filter(() => r() < .4) }; },
    hint: { e: "Type scores of your own, or switch on a repair and see which evenings it puts right.", c: "Type a list of your own, or switch on a repair and see which inputs it puts right." },
    code: ({ fix }) => lines(fix).map(l => l[1]).join("\n"),
    run({ own, tests, fix }, add) {
      const names = lines(fix).map(l => l[0]), at = (ran, want) => want.filter(w => ran.includes(w)).map(w => names.indexOf(w) + 1), has = k => fix.includes(k), home = KEYS.filter(k => tests.includes(k)), stage = KEYS.filter(k => !tests.includes(k));
      const s = { now: null, res: {}, end: false }, seen = new Set(); let luck = false;
      add(null, s, `Each line is an evening with its scores. ${home.length ? `You try ${home.length === 1 ? "one evening" : home.length + " evenings"} at home first.` : "You try nothing at home."} ${stage.length ? `${stage.length === 1 ? "One other evening is" : `The other ${stage.length} are`} waiting for you on stage.` : "So nothing on this list can surprise you on stage."}`, `${home.length ? `You run ${home.length} ${home.length === 1 ? "test" : "tests"} yourself.` : "You run no test yourself."} ${stage.length ? `The hidden tests are the other ${stage.length}.` : "Nothing on this checklist is left for the hidden tests."} For each one, decide first what it <b>should</b> return.`);
      for (const k of home.concat(stage)) {
        const a = k === "own" ? own : CASE[k].a, n = a.length, B = box(a, fix), want = right(a), ok = B.got === want, why = ok ? "" : B.got === "IndexError" ? "empty" : B.si === -1 ? "start" : "tie", again = seen.has(why); seen.add(why);
        const lucky = ok && B.si === -1 && want !== null; if (lucky) luck = true;
        s.now = k; s.res[k] = { got: B.got, want, ok, why, bi: B.bi, si: B.si, home: tests.includes(k) };
        const top = n ? num(Math.max(...a)) : "";
        const E = ok ? lucky ? "Right, but <b>only by luck</b>. The box shows the 0 it started with, and by chance the answer is 0 too."
            : !n ? "The box looks first if anybody is there. Nobody is, so it says that there is no second prize. That was your decision, and it's a good one."
            : want === null ? `Right: nobody is below ${top}, so nobody wins second prize. You had to <b>decide</b> that before you could build it.`
            : k === "last" ? "Right. When a better team turns up, the old best moves down to second. This check found nothing, and now you know it." : n && Math.max(...a.map(Math.abs)) > 9999 ? "Right. Big scores are no harder for this box than small ones. Now you know it, instead of hoping." : `Right: ${num(want)} is the next score below ${top}.`
          : why === "empty" ? "The box wants to begin with the first team's score. There is no first team, so it gets stuck and shows nothing at all."
          : why === "start" ? n === 1 ? "There is only one team, so there's no second prize. But the box begins with a 0 for second place, and <b>nobody ever replaced it</b>." : new Set(a).size === 1 ? "Nobody is below the best, so there's no second prize. The box still shows the 0 that it began with." : `The box shows 0${a.includes(0) ? ", but 0 is the <b>best</b> score here" : ", a score that <b>no team has</b>"}. It began with 0 for second place, and ${num(want)} is less than 0, so 0 stayed.`
          : `A second team with ${num(B.got)} turned up, and the box moved the first ${num(B.got)} down to second place. But ${want === null ? "they are all equal, so nobody is second" : `both are first, and ${num(want)} is second`}.`;
        const C = ok ? lucky ? "The right result for the wrong reason: <code>second</code> still holds the 0 it started with. A test like this one can hide a bug."
            : !n ? "<code>not nums</code> is true for an empty list, so it returns <code>None</code> before it touches <code>nums[0]</code>."
            : want === null ? "Nothing in the list is below the maximum, and <code>second</code> is still <code>None</code>. Say that decision out loud: \"no answer gives None\"."
            : k === "last" ? "Each new maximum pushes the old one into <code>second</code>. This case is fine, and you can tell the interviewer that you checked it." : Math.max(...a.map(Math.abs)) > 9999 ? "Python's whole numbers can be as large as you like. In languages with fixed-size numbers, this check finds overflow bugs." : `<code>best</code> is ${top} and <code>second</code> is ${num(want)}. ${k === "own" ? "The code was written with a list like this one in mind, so passing it proves little." : k === "tie" ? "The second 5 changes nothing now, because an equal number is left out." : "The starting value no longer pretends to be a number from the list."}`
          : why === "empty" ? "<code>nums[0]</code> asks for the first item of an empty list: <code>IndexError</code>. The function has to check for empty <b>before</b> this line."
          : why === "start" ? n === 1 ? "The loop has nothing to do, so it returns the 0 it started with. The answer should be <code>None</code>: there is no second number." : new Set(a).size === 1 ? "No item is below the maximum, so <code>second</code> is never set. It returns the starting 0 instead of <code>None</code>." : `<code>second</code> starts at 0, and nothing here is larger than 0. ${a.includes(0) ? "So it returns the maximum itself, not the number below it." : "It returns a number that isn't even in the list."}`
          : `<code>x >= best</code> is true for an equal number too. So the first ${num(B.got)} is pushed into <code>second</code>, although it isn't smaller.`;
        let q = null;
        if (k === "none" && !has("empty")) q = { q: { e: "Nobody came, so there are no scores. What will the box do?", c: "nums is []. What happens?" }, opts: [{ e: "Show 0", c: "It returns 0" }, { e: "Say: no second prize", c: "It returns None" }, { e: "Get stuck", c: "It stops with an error" }], a: 2, why: { e: "Its first job is to take the first team's score. It was never told what to do if there is none.", c: "Line 2 reads nums[0], and an empty list has no first item. The loop is never reached." } };
        if (k === "one" && has("start")) q = { q: { e: "Only one team came, with 5 points. What should the box show for second place?", c: "nums is [5]. What should it return?" }, opts: [{ e: "5, the only score", c: "5" }, { e: "0", c: "0" }, { e: "That there is no second", c: "None" }], a: 2, why: { e: "The prize is for the next score below the best. With one team there isn't one, and the box has to say so.", c: "There is no number below the maximum, so the function should say that there is none." } };
        if (k === "tie" && !has("tie")) q = { q: { e: "Scores 5, 5 and 3. The prize is for the next score below the best. What will the box show?", c: "nums is [5, 5, 3]. What does the function return?" }, opts: ["3", "5", "0"], a: 1, why: { e: "It should show 3. But when the second 5 comes, the box thinks: at least as good as the best, so the old best is now second.", c: "It should be 3. But the test is x >= best, and that is true for the second 5." } };
        if (k === "neg" && !has("start")) q = { q: { e: "In this quiz, wrong answers cost points: −2 and −7. What will the box show for second place?", c: "nums is [-2, -7]. What does the function return?" }, opts: ["−7", "−2", "0"], a: 2, why: { e: "The box starts with 0 for second place and waits for something bigger. Nothing here is bigger than 0.", c: "second starts at 0, and -7 > 0 is false. The start value was a guess about the input." } };
        if (k === "same" && has("tie") && has("start")) q = { q: { e: "All three teams have 4. What should the box show for second place?", c: "nums is [4, 4, 4]. What should it return?" }, opts: [{ e: "4, they are all second too", c: "4" }, { e: "That there is no second", c: "None" }, { e: "0", c: "0" }], a: 1, why: { e: "The prize is for the next score below the best, and nothing is below 4. A different rule would be fine too, as long as you say which one.", c: "The largest number below the maximum doesn't exist here. What to return then is a decision: make it, and say it." } };
        const want2 = ok ? !n ? ["g1", "g2"] : ["ret"] : why === "empty" ? ["init"] : why === "start" ? B.ran.includes("elif") ? ["elif", "ret"] : ["init", "ret"] : ["if", "swap"];
        add(at(B.ran, want2), s, E + (again && why ? " The same mistake as before." : ""), C + (again && why ? " The same bug as before." : ""), q);
      }
      const F = KEYS.filter(k => !s.res[k].ok), H = F.filter(k => tests.includes(k)).length, b = new Set(F.map(k => s.res[k].why)).size, S = F.length - H;
      s.now = null; s.end = true; const ev = n => n === 1 ? "one evening" : n + " evenings", mis = n => n === 1 ? "one mistake" : n + " mistakes";
      add(null, s, !F.length ? "All of them go right. And you know <b>why</b>: you asked what could be different, and decided what the box should do each time." : `${ev(F.length)[0].toUpperCase() + ev(F.length).slice(1)} went wrong${S ? H ? `, ${S} of them on stage` : `, and it happened <b>on stage</b>` : ", but you saw it <b>at home</b>, where nobody minds"}. Behind ${F.length === 1 ? "it" : "them"} ${b === 1 ? "is" : "are"} only ${mis(b)}${b < F.length ? ", so one repair can put several evenings right" : ""}.`,
        !F.length ? "Every line passes. Each repair came from one question: what if it's empty, what if they're equal, what if they're all negative?" : `${F.length} ${F.length === 1 ? "input fails" : "inputs fail"}, ${S ? S === F.length ? `and the hidden tests found ${F.length === 1 ? "it" : "them"}, not you` : `${S} of them in the hidden tests` : `and you found ${F.length === 1 ? "it" : "them"} before the hidden tests did`}. Behind ${F.length === 1 ? "it" : "them"} ${b === 1 ? "is one bug" : `are ${b} bugs`}${b < F.length ? ", so one repair can fix several inputs" : ""}.`);
      return KEYS.map(k => [s.res[k].got, s.res[k].want]);
    },
    draw(s, { inp, code }) {
      const k = s.now, r = k && s.res[k], a = k ? (k === "own" ? inp.own : CASE[k].a) : inp.own, S = inp.fix.includes("start"), n = a.length;
      const start = { v: S ? (code ? "None" : "blank") : "0", k: "start", sub: code ? "start" : "in the box", cls: r && r.si === -1 && !r.ok ? "bad" : "dim" };
      return [
        { t: "lines", k: "list", can: code ? "Press an input to test it yourself" : "Press an evening to try it at home", prose: true, items: KEYS.map(x => { const R = s.res[x], t = inp.tests.includes(x), L = CASE[x][code ? "c" : "e"], A = x === "own" ? inp.own : CASE[x].a; return { k: x, tap: x, pic: code ? undefined : t ? "house" : "stage", v: L + (A.length ? (code ? ` [${row(A)}]` : `: ${row(A)}`) : code ? " []" : ""), lbl: `${L}. ${t ? (code ? "Leave it to the hidden tests" : "Leave it for the stage") : (code ? "Test it yourself" : "Try it at home")}`, sub: R ? `${R.ok ? "right" : "wrong"}${R.home ? "" : code ? ", hidden" : ", on stage"}` : t ? (code ? "your test" : "at home") : (code ? "hidden" : "on stage"), cls: R ? (R.ok ? "ok" : "bad") : t ? "" : "dim" }; }) },
        { t: "cells", k: "in", half: true, more: true, cap: s.end || !k ? (code ? "The input comes here" : "The scores come here") : `${r.home ? (code ? "Your test" : "At home") : (code ? "Hidden test" : "On stage")}: ${CASE[k][code ? "c" : "e"]}`, ptr: { best: r && r.bi !== null ? r.bi + 1 : null, second: r && r.si !== null && !(S && r.si === -1) ? r.si + 1 : null },
          items: k ? n ? [start, ...a.map((v, i) => ({ v: num(v), k: i }))] : [{ v: code ? "[ ]" : "no teams", k: "no", cls: r.ok ? "" : "bad" }] : [{ v: "…", k: "start", cls: "dim" }] },
        s.end ? { t: "cells", k: "out", half: true, cap: code ? "How many failed" : "How many went wrong", items: [true, false].map(h => { const w = KEYS.filter(x => !s.res[x].ok && s.res[x].home === h).length; return { k: h ? "w" : "g", v: w, sub: h ? (code ? "your tests" : "at home") : code ? "hidden tests" : "on stage", cls: w ? "bad" : "" }; }) }
          : !k ? null : { t: "cells", k: "out", half: true, cap: CASE[k][code ? "c" : "e"] + (n ? (code ? ` [${row(a)}]` : `: ${row(a)}`) : code ? " []" : ""), items: [{ v: show(r.want, code), k: "w", sub: code ? "expected" : "should be" }, { v: show(r.got, code), k: "g", sub: code ? "returned" : "the box says", cls: r.ok ? "ok" : "bad" }] },
      ];
    },
    tap(k, s, inp) { inp.tests = KEYS.filter(x => x === k ? !inp.tests.includes(x) : inp.tests.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Without a repair: find all three mistakes at home, with only three evenings", c: "No repairs: find all three bugs yourself, with only three tests" }, hint: { e: "Which evenings go wrong for the same reason? Take one for each reason.", c: "Which inputs fail for the same reason? Take one for each reason." }, how: { e: "It tries nobody, two teams with the best score, and all below zero. Each evening shows another mistake, so three are enough.", c: "It tests an empty list, a duplicate maximum and all negative numbers. Each one shows another bug, so three tests are enough." }, ok: x => x.end && !x.inp.fix.length && x.inp.tests.length === 3 && new Set(x.inp.tests.map(k => x.s.res[k].why).filter(Boolean)).size === 3, by: { inp: { own: [3, 9, 5], tests: ["none", "tie", "neg"], fix: [] } } },
      { n: { e: "Find the one repair that puts two evenings right all by itself", c: "Switch on the single repair that fixes two failing lines" }, hint: { e: "Which two evenings end with a 0 that no team has?", c: "Which two inputs return a 0 that isn't in the list?" }, how: { e: "It lets the box start second place with a blank instead of 0. So with one team, and with all scores below zero, the wrong 0 is gone.", c: "It starts second with None instead of 0. So with one item, and with all negative numbers, the made-up 0 is gone." }, ok: x => x.end && x.inp.fix.length === 1 && x.inp.fix[0] === "start", by: { inp: { own: [3, 9, 5], tests: ["own", "one", "neg"], fix: ["start"] } } },
      { n: { e: "Type scores for which the broken box is right only by luck", c: "Type a list for which the start value 0 is right by luck" }, hint: { e: "The box starts with 0 for second place. When is 0 the right answer?", c: "<code>second</code> starts with 0. When is 0 the right answer?" }, how: { e: "It types 6 and 0. The answer should be 0, and the box shows 0, but only because it started with it. Such an evening hides the mistake.", c: "It types [6, 0]. The answer is 0, and the function returns 0, but only because second started with it. Such a test hides the bug." }, ok: x => x.end && !x.inp.fix.includes("start") && x.s.res.own.ok && x.s.res.own.si === -1 && x.s.res.own.want !== null, by: { inp: { own: [6, 0], tests: ["own"], fix: [] } } },
    ],
    think: ["Go down the same list every time: <b>nothing, one, two, all the same, below zero, very big, already in order</b>.", "For each line, say what <b>should</b> come out before you look at what does. Often that's a decision, so make it out loud.", "Look at your starting values. Every 0 is a guess about the input: is it still true when all numbers are negative?", "Fix the cause, not the one input. One good repair often puts several lines right."],
    life: ["Testers of a web form try an empty name, a very long name and a name with an accent.", "Lifts are tested with more weight than the sign allows, not only with one person.", "Before a school play, someone asks: what do we do if an actor is ill, or if the music doesn't start?"],
    map: [["The box with the scores", "The function <code>second_largest(nums)</code>"], ["A normal evening", "The example from the problem statement"], ["Nobody came, a tie, all below zero", "Edge cases: empty, duplicates, all negative"], ["What you try at home", "Your own tests"], ["What happens on stage", "The hidden tests"], ["\"No second prize\"", "<code>None</code>, the result you decided on"], ["The 0 that was in the box from the start", "The starting value of <code>second</code>"]],
    limit: "On a real stage, someone would notice a silly number and laugh. A program says nothing: the wrong value travels on to the next part. And this checklist is for lists of numbers. Text, trees and graphs have their own.",
    pre: R`def check(nums):
    try: got = second_largest(nums)
    except IndexError: got = "IndexError"
    u = sorted(set(nums))
    return [got, u[-2] if len(u) > 1 else None]`,
    py: ({ own, tests }) => { const o = KEYS.filter(k => tests.includes(k)).concat(KEYS.filter(k => !tests.includes(k))); return `R = {k: check(a) for k, a in ${JSON.stringify(o.map(k => [k, k === "own" ? own : CASE[k].a]))}}\nRESULT = [R[k] for k in ${JSON.stringify(KEYS)}]`; },
  });
})();
