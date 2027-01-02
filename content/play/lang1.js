// ==== lang.interpreter ====
// Compiled or interpreted: the same four lines, translated all at once first, explained live every time, or live with notes for what keeps coming back.
(() => {
  const WRITE = 8, SAY = 3, DO = 1, HOT = 3, MAXRUNS = 6;
  const WAYS = { live: { e: "Explain it live", c: "Interpreted" }, aot: { e: "Translate first", c: "Compiled" }, jit: { e: "Live, with notes", c: "JIT" } };
  const E = ["Unpack the paper", "Fold a lantern", "Hang them all up", "If it rains, bring them in"], EB = ["Unpack the brumf", "Fold a plonk", "Hang them on the wibble", "If it rains, zorp them in"], WORD = ["brumf", "plonk", "wibble", "zorp"];
  const PIC = ["parcel", "lamp", "ladder", "rain"];
  const C = ["total = 0", "total += 2", "print(total)", "if total < 0: warn()"], CB = ["total = zero", "totl += 2", "print(totl)", "if total < 0: wanr()"], NAME = ["zero", "totl", "totl", "wanr"];
  const pl = (n, w) => n + " " + w + (n === 1 ? "" : "s"), min = n => pl(n, "minute"), tk = n => pl(n, "tick"), cd = x => `<code>${x}</code>`;
  const fresh = () => ({ t: 0, tom: [], noor: [], now: null, said: [0, 0, 0, 0], note: [false, false, false, false], made: 0, out: "", err: null, runs: [], log: [], cmp: null, max: 1, sheet: false });
  const bar = (s, who, len, v, cls) => { s[who].push({ a: s.t, b: s.t + len, v, cls }); s.t += len; };

  // One whole job, from pressing start to the end. add(lines, what, data) is called after each piece of work.
  function job(s, way, { n, bad }, kind, tell, quick) {
    const t0 = s.t, stop = (i, build) => { s.err = { i, build }; s.runs.push({ t: s.t - t0, out: "", err: NAME[i] }); };
    s.err = null; s.made = 0; s.out = ""; s.said = [0, 0, 0, 0]; s.log.push(kind); if (way !== "aot" || kind === "other") { s.note = [false, false, false, false]; s.sheet = false; }
    const dash = bad === 0 ? 1 : 0;
    if (way === "aot" && !s.sheet) {
      for (let i = 0; i < 4; i++) { s.now = i; bar(s, "tom", WRITE, "line " + (i + 1), i === bad ? "bad" : "wait"); if (i === bad) { stop(i, true); tell("stuck", i); return; } s.note[i] = true; tell("write", i); }
      s.sheet = true;
    }
    const live = (i, slim) => {   // Tom explains, then Noor does it
      s.now = i;
      if (i === bad && i < 3) { bar(s, "tom", SAY + DO, "stuck", "bad"); stop(i, false); tell("stuck", i); return false; }
      s.said[i]++; if (!slim) { bar(s, "tom", SAY, "", "wait"); bar(s, "noor", DO, "", "seen"); } else s.t += SAY + DO; return true; };
    const did = i => { if (i === 1) s.made++; if (i === 2) s.out = String(2 * n); };
    const both = (from, f) => { const a = s.t; f(); s.tom.push({ a, b: s.t, v: "back and forth", cls: "wait" }); s.noor.push({ a, b: s.t, v: "back and forth", cls: "seen" }); };
    const read = i => { s.now = i; bar(s, "noor", DO, "", "seen"); did(i); };
    if (way === "aot") {
      if (quick) { const a = s.t; s.t += n + 3; s.noor.push({ a, b: s.t, v: "from the sheet", cls: "seen" }); s.made = n; s.out = String(2 * n); }
      else { read(0); tell("do", 0); read(1); tell("do", 1); if (n > 1) { const a = s.t; s.t += n - 1; s.noor.push({ a, b: s.t, v: "×" + (n - 1), cls: "seen" }); s.made = n; tell("rest", 1); } read(2); tell("do", 2); read(3); tell("do", 3); }
    } else {
      if (dash) { live(0); return; }
      const slim = quick, body = () => {
        live(0, slim); did(0); tell("live", 0);
        for (let k = 1; k <= n; k++) {
          if (s.note[1]) { const m = n - k + 1, a = s.t; s.t += m; if (!slim) s.noor.push({ a, b: s.t, v: "×" + m, cls: "seen" }); s.made = n; s.now = 1; tell("rest", 1); break; }
          if (way === "live" && k === 3 && !slim) { const m = n - 2; if (m <= 8) for (let j = 0; j < m; j++) { live(1); did(1); } else both(0, () => { for (let j = 0; j < m; j++) { live(1, true); did(1); } }); tell("rest", 1); break; }
          if (!live(1, slim)) return; did(1); tell("live", k);
          if (way === "jit" && k === HOT) { if (slim) s.t += WRITE; else bar(s, "tom", WRITE, "notes", "on"); s.note[1] = true; tell("note", 1); }
        }
        if (!live(2, slim)) return; did(2); tell("live2", 2); live(3, slim); tell("live3", 3); };
      if (slim && bad !== 1 && bad !== 2) both(0, body); else if (slim) { const a = s.t; body(); const e = s.tom.pop(); if (e.a > a) { s.tom.push({ a, b: e.a, v: "back and forth", cls: "wait" }); s.noor.push({ a, b: e.a, v: "back and forth", cls: "seen" }); } s.tom.push(e); } else body();
      if (s.err) return;
    }
    s.runs.push({ t: s.t - t0, out: s.out, err: null });
  }
  const totals = (inp, log) => Object.fromEntries(Object.keys(WAYS).map(w => { const x = fresh(); log.forEach((k, i) => job(x, w, inp, k, () => {}, i > 0)); return [w, { t: x.t, stop: !!x.err }]; }));
  // a way that stopped at a mistake never finished, so it can't be the quickest
  const best = m => Object.keys(m).filter(w => !m[w].stop).reduce((a, b) => a && m[a].t <= m[b].t ? a : b, "");
  const verdict = (way, cmp) => { const b = best(cmp) || way, tie = cmp[b].t === cmp[way].t;
    return { e: tie ? "No other way is quicker for this." : `"${WAYS[b].e}" would have taken ${min(cmp[b].t)}.`, c: tie ? "Neither of the other ways is faster here." : `${WAYS[b].c} would have taken ${tk(cmp[b].t)}.` }; };

  PLAY({
    id: "lang.interpreter",
    name: { e: "Translate it all first, or explain it live?", c: "Compiled, interpreted, or JIT" },
    aim: { e: "See when it pays to translate everything first, and when to explain it live.", c: "See what compiling first costs, what interpreting costs, and when each one pays off." },
    story: { e: "Noor makes paper lanterns, but the instructions are in a language that only Tom can read. How should he help her?", c: "The processor can't read source code, so a tool has to help. The program stays the same here. Only the tool changes." },
    link: { e: "The instructions are a program, and Noor is the computer. Tom translating it all first is a compiler, Tom explaining line by line is an interpreter.", c: "A compiler pays once, before the start. An interpreter starts at once, but pays again each time a line runs. A JIT compiles only what runs often." },
    task: { e: "Find out when Noor can start, and what each lantern costs her and Tom.", c: "Find out when the program can start, and what each pass of the loop costs." },
    press: { e: "Press a line to put a made-up word in it. Press it again to repair it.", c: "Press a line to misspell a name in it. Press it again to repair it." },
    watch: ({ way, bad, n }) => bad !== null ? { e: "The made-up word. How much of the work is done when Tom finds it, if he finds it at all?", c: "The misspelled name. How much of the program has run when the tool notices it, if it does at all?" }
      : way === "live" || way === "jit" && n < HOT ? { e: "The two rows of bars. When the same line comes up again, does Tom have less to do?", c: "The two rows of bars. When the same line runs again, does the interpreter have less to do?" }
      : way === "aot" ? { e: "Noor's row of bars. When does her work begin, and how long does each line take her then?", c: "The program's row of bars. When does it begin, and how long does each line take then?" }
      : { e: "Noor's row of bars, before and after Tom writes something down. Does anything change?", c: "The program's row of bars, before and after a line gets compiled. Does anything change?" },
    got: ({ way, bad }) => bad !== null ? way === "aot" ? { e: "To translate everything first, Tom has to read every line. So he finds a wrong word before anybody starts to work, even in a line that nobody needs today.", c: "An ahead-of-time compiler reads every line before the program starts. If it checks names, it finds a misspelled one at build time, even in a line that wouldn't run today. So this bug can't reach your users." }
        : { e: "Working live, Tom sees a wrong word only when he gets to that line. The work before it is done by then. And if nobody needs that line today, nobody notices the mistake.", c: "Here, as in Python, a name is looked up only when its line runs. Everything before it has already happened by then. And a line that isn't reached keeps its bug, so test the rare cases yourself." }
      : way === "live" ? { e: "Explaining live gets the work going at once, but nothing is kept: a line that comes back has to be explained again, every time. What comes back often is worth writing down once.", c: "A plain interpreter starts at once, but it keeps nothing: it works out what a line means on every pass. That's why loops are its weak spot. An ahead-of-time compiler does that work once, before the start." }
      : way === "aot" ? { e: "Writing everything down first is slow to start, but it's paid for only once. After that every line is quick, today and next time. The sheet only helps people who read that language.", c: "An ahead-of-time compiler works before the program starts. You pay once, and then every run is fast. But the binary fits only one kind of processor and system, so another one needs its own build." }
      : { e: "The work starts at once, and only what keeps coming back gets written down. That's slow at first and quick later. It pays off when a line comes back often enough.", c: "This JIT starts as an interpreter and compiles only the <b>hot</b> lines, while the program runs. So it's slow at first and fast after warming up. A short program may end before that pays off." },
    quiz: ({ bad }) => bad === null ? {
      q: { e: "You can explain a game to each new player in 3 minutes, or write the rules down once, in 30 minutes. When does writing save you time?", c: "Compiling a function costs 30 ms, once. Then a call takes 1 ms, instead of 4 ms in the interpreter. When does compiling save time?" },
      opts: [{ e: "From the second player on", c: "From the second call on" }, { e: "With more than 10 players", c: "With more than 10 calls" }, { e: "Never, 30 minutes is far more than 3", c: "Never, 30 ms is far more than 4 ms" }], a: 1,
      why: { e: "10 players cost you 30 minutes of talking, as much as writing once. Every player after that costs you nothing more. What counts is how often it comes back.", c: "Each compiled call saves 3 ms, so 10 calls pay back the 30 ms. Every call after that is a gain. That's why a JIT compiles only code that runs often." } }
      : {
      q: { e: "An open-air play has a second ending for rainy days. How do the actors find a mistake in it before the first rain?", c: "A branch of your Python script runs only when the disk is full. How do you find a misspelled name in it before that day comes?" },
      opts: [{ e: "Play it through once on a dry day", c: "Run the script once more, as always" }, { e: "Check the first page very carefully", c: "See if it starts: then all names are right" }, { e: "Rehearse the rainy ending as well", c: "Write a test that makes that branch run" }], a: 2,
      why: { e: "On a dry day nobody gets to that ending, so a mistake in it stays hidden. You have to go there on purpose, before the first rainy day.", c: "Python looks up a name only when its line runs, so a normal run says nothing about that branch. A test can force it. A linter helps too: it reads every line without running it." } },
    start: { way: "live", n: 6, bad: null },
    turn: { inp: { way: "aot", n: 6, bad: null }, e: "Now Tom writes everything down before Noor begins. When can she start, and how long does a lantern take?", c: "Now everything is compiled before the start. When can the program begin, and how long does a line take?" },
    inputs: [
      { k: "way", n: { e: "Tom's way", c: "How it runs" }, t: "pick", opts: Object.entries(WAYS) },
      { k: "n", n: { e: "Lanterns", c: "Loop repeats" }, t: "range", min: 1, max: 60 },
    ],
    tries: [
      { n: { e: "50 lanterns, with notes", c: "JIT, 50 repeats" }, inp: { way: "jit", n: 50, bad: null } },
      { n: { e: "Mistake, translated first", c: "Bug, compiled" }, inp: { way: "aot", n: 6, bad: 2 } },
      { n: { e: "Same mistake, live", c: "Bug, interpreted" }, inp: { way: "live", n: 6, bad: 2 } },
    ],
    random(r) { return { way: Object.keys(WAYS)[Math.floor(r() * 3)], n: 1 + Math.floor(r() * r() * 60), bad: r() < .5 ? null : Math.floor(r() * 4) }; },
    hint: { e: "Press a line of the instructions to put a made-up word in it. Press it again to repair it.", c: "Press a line of the program to misspell a name in it. Press it again to repair it." },
    code: ({ way }) => way === "aot" ? R`COMPILE, RUN = 8, 1

def build(program):
    binary = []
    for line in program:
        spend(COMPILE)
        binary.append(to_machine_code(line))
    return binary

def start(binary, repeats):
    memory = {}
    for i in [0] + [1] * repeats + [2, 3]:
        spend(RUN)
        binary[i](memory)` : way === "live" ? R`INTERPRET = 4

def start(program, repeats):
    memory = {}
    for i in [0] + [1] * repeats + [2, 3]:
        spend(INTERPRET)
        interpret(program[i], memory)` : R`INTERPRET, COMPILE, RUN, HOT = 4, 8, 1, 3

def start(program, repeats):
    memory, count, fast = {}, Counter(), {}
    for i in [0] + [1] * repeats + [2, 3]:
        if i in fast:
            spend(RUN)
            fast[i](memory)
            continue
        spend(INTERPRET)
        interpret(program[i], memory)
        count[i] += 1
        if count[i] == HOT:
            spend(COMPILE)
            fast[i] = to_machine_code(program[i])`,
    run(inp, add) {
      const { way, n, bad } = inp, s = fresh(), aot = way === "aot", jit = way === "jit", L = aot ? [12, 13, 14] : jit ? [5, 6, 10, 11, 12, 13] : [5, 6, 7], F = [5, 6, 7, 8, 9];
      s.max = totals(inp, ["first"])[way].t;
      add(aot ? [4] : [4], s, aot ? "Tom will write every line in Noor's language before she begins, 8 minutes for each. She has nothing to do yet." : jit ? "Tom explains one line at a time, 3 minutes each. When the same line has come up three times, he writes it down for Noor." : "Tom explains one line at a time, which takes him 3 minutes. Writing it down would take 8, so he doesn't.",
        aot ? "<code>build</code> turns every line into machine code before the program starts. That's called ahead-of-time compiling." : jit ? "It begins like an interpreter, but <code>count</code> remembers how often each line ran. At 3 (<code>HOT</code>) a line is worth compiling." : "The interpreter reads the source itself and carries out each line as it gets there. There's no build step.");
      let ask = bad === null || (bad === 0 && !aot) ? null : { q: { e: `The word "${WORD[bad]}" doesn't exist. When will Tom notice it?`, c: `The name ${NAME[bad]} doesn't exist. When does the error appear?` }, opts: [{ e: "Before Noor does anything", c: "Before the program starts" }, { e: "When the work gets to that line", c: "When that line runs" }, { e: "Not at all today", c: "Not at all in this run" }], a: aot ? 0 : bad === 3 ? 2 : 1,
        why: aot ? { e: "He has to go through every line to translate it, so he meets the word early.", c: "The compiler must go through every line and check its names, so it reports the error at build time." } : bad === 3 ? { e: "It isn't raining. Tom never gets to the second half of that line.", c: "The condition is false, so wanr() is never looked up. The bug stays hidden." } : { e: "Tom looks at one line at a time, and only when it's needed.", c: "An interpreter like this looks a name up only when it needs it. Everything before that has already run." } };
      const say = (l, e, c, q) => { add(l, s, e, c, q || ask); ask = null; };
      job(s, way, inp, "first", (what, i) => {
        if (what === "write") say(F.slice(0, 3), ["Noor waits. Tom needs his dictionary and 8 minutes for a single line.", n > 1 ? `This line will be done ${n} times, but Tom writes it only once.` : "Only one lantern today, but writing the line down takes just as long.", "Still nothing is folded. That's the price of translating first: all the waiting comes at the beginning.", "Rain or no rain, the sheet must be complete, so this line is translated too. Now Noor can start, and Tom can go home."][i],
          ["The first line becomes machine code, which costs 8 ticks. Nothing has run yet.", n > 1 ? `This line will run ${n} times, but <code>build</code> compiles it once.` : "It will run only once, but compiling it costs the same 8 ticks.", "Still building. The program hasn't printed anything, because it hasn't started.", "The <code>if</code> line is compiled even if its condition is never true. Now <code>binary</code> is complete and the compiler isn't needed any more."][i],
          i === 3 && bad === null ? { q: { e: "It's a dry day. Does Tom translate the line about rain?", c: "total won't be below 0. Is the line with warn() compiled anyway?" }, opts: [{ e: "No, that would waste 8 minutes", c: "No, it's skipped to save time" }, { e: "Yes, he translates everything", c: "Yes, like every other line" }], a: 1, why: { e: "He translates before the day begins, so he can't know what will be needed.", c: "Compiling happens before running, so the compiler can't count on what total will be." } } : null);
        else if (what === "stuck") say(aot ? F.slice(0, 3) : i === 1 ? L.slice(0, jit ? 0 : 0).concat(jit ? [10, 11] : [6, 7]) : jit ? [10, 11] : [6, 7], aot ? `Tom is stuck: "${WORD[i]}" isn't a word. It's annoying, but Noor hasn't started, so <b>nothing is half done</b>.` : `Tom gets to "${WORD[i]}" and is stuck. ${i === 2 ? `${n === 1 ? "The lantern is" : `All ${n} lanterns are`} already folded, and only now do they find out.` : i === 1 ? "The paper is already unpacked, but nothing can be folded." : "It's the very first line, so nothing has been done yet."}`,
          aot ? `The build fails at ${cd(NAME[i])}. No program comes out, so <b>nobody can run the broken one</b>.` : `<code>NameError</code> for ${cd(NAME[i])}, <b>while the program is running</b>. ${i === 2 ? `The loop has already run ${pl(n, "time")}.` : i === 1 ? "The first line has already run." : "It's the first line, so nothing ran before it."}`);
        else if (what === "do") say(L, ["Noor reads from her own sheet. One minute, and nobody has to explain anything.", `The first lantern takes 1 minute.${n > 1 ? "" : " It was a lot of preparation for just one."}`, "They're up. This line, too, went straight from the sheet.", "Noor looks outside: it's dry. So Tom wrote that line down for nothing today."][i],
          ["The processor runs machine code directly: 1 tick.", `The loop body takes 1 tick.${n > 1 ? "" : " Compiling cost far more than this single run."}`, `It prints ${cd(s.out)}.`, "The condition is false, so <code>warn()</code> isn't called. The program is done."][i],
          i === 1 && n > 1 ? { q: { e: "How long does the first lantern take now?", c: "How many ticks does the first pass of the loop take?" }, opts: [{ e: "4 minutes: 3 to explain, 1 to do", c: "4: translate and run" }, { e: "8 minutes, as for writing", c: "8: it has to be compiled" }, { e: "1 minute, just doing it", c: "1: only running" }], a: 2, why: { e: "The words are already in her language. All the explaining was paid for before.", c: "The translation was paid for at build time. Only running is left." } } : null);
        else if (what === "rest") say(way === "live" ? L : jit ? [5, 6, 7, 8, 9] : L, way === "live" ? `${n - 2 === 1 ? "Once more" : `Another ${n - 2} times`} the same words, 3 minutes each time. Three quarters of that time goes into explaining, not folding.` : jit ? `Now Noor reads the note and doesn't need Tom: only 1 minute for ${n - HOT === 1 ? "the last lantern" : `each of the last ${n - HOT}`}.` : `The other ${n - 1 === 1 ? "lantern takes" : `${n - 1} lanterns take`} 1 minute each. Here the early waiting pays off, a little with every lantern.`,
          way === "live" ? `The loop runs ${pl(n - 2, "more time")} at 4 ticks each. An interpreter pays for reading the line on <b>every</b> pass.` : jit ? `${cd("1 in fast")} is true, so the machine code runs: 1 tick instead of 4, for ${pl(n - HOT, "pass").replace("passs", "passes")}.` : `${pl(n - 1, "more pass").replace("passs", "passes")} at 1 tick each. The more often a line runs, the less its compile time matters.`);
        else if (what === "note") say([14, 15], n === HOT ? "Third time, so Tom writes it down: 8 minutes. But there is no lantern left, so the note is <b>never used</b>." : "That's the third time. Tom guesses that it will come back, so he takes 8 minutes to write this one line down.",
          n === HOT ? "<code>count[1]</code> is 3, so the line gets compiled. The loop is over, so the 8 ticks are lost." : "<code>count[1]</code> is 3: the line is <b>hot</b>. A JIT compiles only such lines, while the program runs. Until now it was no faster than an interpreter.");
        else if (what === "live") { const A = jit ? [5, 6, 10, 11, 12, 13] : L; if (i === 0) say(A, "Noor starts after 3 minutes of explaining, not after half an hour. That's the good side of working live.", "The first line already runs. No build, so you see something at once: good for trying things out.");
          else say(A, i === 1 ? "Tom explains how to fold, and Noor folds. 4 minutes for the first lantern." : i === 2 ? "Same line, same words. Nothing was written down, so Tom <b>explains it all over again</b>." : "And again: 3 minutes to explain, 1 to do.", i === 1 ? "The interpreter works out what the line means, then does it: 4 ticks." : i === 2 ? "Same line, but the interpreter keeps no machine code. It <b>works out the meaning again</b>: 4 more ticks." : "A third time for 4 ticks. A plain interpreter would go on like this.",
            i === 2 && bad === null ? { q: { e: "Now the second lantern. How long does it take?", c: "Now the second pass of the loop. What does it cost?" }, opts: [{ e: "1 minute, it was explained already", c: "1 tick, the line is known now" }, { e: "4 minutes, like the first one", c: "4 ticks, like the first one" }, { e: "8 minutes, Tom writes it down", c: "8 ticks, it's compiled now" }], a: 1, why: { e: "Tom starts from the foreign words each time. That's why working live is slow when things repeat.", c: "A plain interpreter keeps nothing from the last pass. That's why loops are its weak spot." } } : null); }
        else if (what === "live2") say(jit ? [5, 6, 10, 11, 12, 13] : L, "This line comes up only once, so explaining it live is the cheapest way.", `It prints ${cd(s.out)}. For a line that runs once, interpreting (4) is cheaper than compiling and running (8 + 1).`);
        else if (what === "live3") say(jit ? [5, 6, 10, 11, 12, 13] : L, bad === 3 ? "Tom reads \"If it rains\", Noor looks outside, and it's dry. So <b>nobody gets to the made-up word</b>. It waits for a rainy day." : "Tom reads \"If it rains\", Noor looks outside, and it's dry. He doesn't have to explain the rest.", bad === 3 ? "The condition is false, so <code>wanr()</code> is never looked up. <b>The bug is still there</b>, and waits for the day when <code>total</code> is below 0." : "The condition is false, so the interpreter never looks at <code>warn()</code>.");
      });
      s.now = null; s.cmp = totals(inp, s.log); const v = verdict(way, s.cmp), m = s.cmp[way].t;
      if (s.err) add(null, s, `They stop after ${min(m)}. ${aot ? bad === 0 ? "It's the first line, so live they would have noticed it just as early." : "Compare: live, they would have noticed it only during the work, or not at all." : bad === 0 ? "It's the first line, so \"Translate first\" wouldn't have found it any sooner." : "With \"Translate first\", Tom would have found it before Noor began."}`, `Stopped after ${tk(m)}. ${aot ? "An interpreter would have found it only while the program was running, or never." : "A compiler that checks names would have refused to build it."}`);
      else add(null, s, `Finished after ${min(m)}. ${v.e} ${aot ? "The sheet stays, so next time Tom has nothing to do." : bad === 3 ? `With "Translate first", Tom would have <b>found the made-up word</b>.` : jit ? "The notes stay for as long as they work tonight." : "Nothing was written down, so the next time takes just as long."}`, `Finished after ${tk(m)}. ${v.c} ${aot ? "The binary stays on the disk, so the next run has nothing to compile." : bad === 3 ? "A compiler that checks names would have <b>found the bug</b>." : jit ? "The fast line stays in memory for as long as the program lives." : "Nothing was kept, so the next run costs the same."}`,
        aot ? { q: { e: "A friend who reads another language wants to make lanterns too. What can they do with Noor's sheet?", c: "You copy this binary to a computer with another kind of processor. What happens?" }, opts: [{ e: "Follow it, the pictures are the same", c: "It runs, only slower" }, { e: "Nothing. They need their own translation", c: "It won't run. It has to be compiled for that one" }], a: 1, why: { e: "The sheet is in Noor's language only. The first instructions work for everyone who has a Tom.", c: "Machine code is made for one kind of processor and system. The source can be compiled again, or interpreted there." } }
          : { q: { e: "Suppose they do everything again. How long would it take?", c: "You start the same program again. How long does it take?" }, opts: [{ e: "Much less than before", c: "Much less than before" }, { e: "Exactly as long as before", c: "Exactly as long as before" }, { e: "No time for Tom at all", c: "Only the running, no translating" }], a: 1, why: jit ? { e: "Tom throws his notes away at the end, so he begins from zero.", c: "This JIT keeps its machine code in memory only. A new start is a cold start." } : { e: "Tom wrote nothing down, so he has to explain everything once more.", c: "Nothing was kept from the first run, so everything is interpreted again." } });
      return s.runs;
    },
    act(s, key, add, inp) {
      const { way, bad } = inp, aot = way === "aot", other = key === "other"; if (s.runs.length >= MAXRUNS) { add(null, s, "That's enough lanterns for one day. Change something to start again.", "Six runs are enough to compare. Change something to start again."); return; }
      const built = s.sheet, all = totals(inp, [...s.log, key]); s.max = all[way].t; s.cmp = null;
      job(s, way, inp, key, () => {}, true); s.now = null; s.cmp = all; const v = verdict(way, all), T = s.runs[s.runs.length - 1].t;
      const L = s.err ? (aot ? [5, 6, 7] : way === "jit" ? [10, 11] : [6, 7]) : aot ? (other || !built ? [5, 6, 7, 8, 12, 13, 14] : [12, 13, 14]) : way === "jit" ? [5, 6, 10, 11, 12, 13] : [5, 6, 7];
      if (s.err) { s.now = s.err.i; add(L, s, `The made-up word is still there, so they stop at the same place.`, `Same source, same bug: ${cd(NAME[bad])}.`); return; }
      add(L, s, (other ? aot ? `A friend with another language. Noor's sheet is no use to them, so Tom <b>translates everything again</b>: ${min(T)}.` : `A friend with another language can use the instructions as they are. They only need <b>someone like Tom</b> who speaks it: ${min(T)}.` : aot ? `The sheet is still there, so nobody waits for Tom: only <b>${min(T)}</b> this time.` : way === "jit" ? `Tom threw his notes away, so it starts from zero: ${min(T)} again.` : `Tom explains it all once more: ${min(T)} again.`) + ` In all: ${s.t}. ${v.e}`,
        (other ? aot ? `Another processor can't run this binary, so the source is <b>compiled again</b> for it: ${tk(T)}.` : `The same source runs there unchanged, if <b>${way === "jit" ? "this JIT" : "an interpreter"} is installed</b>: ${tk(T)}.` : aot ? `<code>build</code> isn't called again. Only <code>start(binary, ${inp.n})</code> runs: <b>${tk(T)}</b>.` : way === "jit" ? `<code>fast</code> begins empty, so it has to warm up again: ${tk(T)}.` : `Every line is interpreted once more: ${tk(T)}.`) + ` In all: ${s.t}. ${v.c}`);
    },
    acts: s => { const off = s.runs.length >= MAXRUNS; return [{ k: "again", n: { e: "Do it again", c: "Run it again" }, ic: "repeat", off }, { k: "other", n: { e: "Another friend", c: "Other computer" }, ic: "copy", off, more: true }]; },
    draw(s, { inp, code }) {
      const { way, n, bad } = inp, max = Math.max(s.max, s.t), tick = [5, 10, 20, 50, 100, 200, 500].find(x => max / x <= 9);
      const sub = i => s.err && s.err.i === i ? (code ? s.err.build ? "unknown name" : "NameError" : "stuck") : s.note[i] ? (code ? "machine code" : way === "aot" ? "translated" : "written down") : s.said[i] ? (code ? "interpreted" : "explained") + (i === 1 ? ` ${s.said[i]}×` : "") : way === "aot" ? (code ? "source" : "foreign") : "";
      const CV = { "from the sheet": "machine code", notes: "compile" }, named = L => L.map(b => code && CV[b.v] ? { ...b, v: CV[b.v] } : b);   // what the bars say in the code view
      return [
        { t: "lines", num: true, prose: !code, cap: code ? "The program" : "The instructions", can: code ? "Press a line to break it" : "Press a line to spoil it", items: E.map((_, i) => { const v = (bad === i ? (code ? CB : EB) : (code ? C : E))[i] + (i === 1 ? ` (×${n})` : ""), u = sub(i); return { k: i, pic: code ? undefined : PIC[i], v, sub: u || undefined, tap: "l" + i, lbl: `Line ${i + 1}, ${v}${u ? ", " + u : ""}: press to ${bad === i ? "repair" : code ? "break" : "spoil"} it`, cls: s.err && s.err.i === i ? "bad" : s.now === i ? "on" : s.note[i] ? "seen" : "" }; }) },
        { t: "time", mw: 520, max, tick, left: code ? (way === "live" ? 82 : 66) : 44, cap: code ? "Who is busy when, in ticks" : "Who is busy when, in minutes", now: s.t, alt: code ? "When the tool works and when the program itself runs" : "When Tom works and when Noor works", lanes: [{ n: code ? { live: "interpreter", aot: "compiler", jit: "JIT" }[way] : "Tom", bars: named(s.tom) }, { n: code ? "program" : "Noor", bars: named(s.noor) }] },
        { t: "vars", half: true, more: true, items: [[code ? "ticks" : "minutes", s.t, ""], [code ? "loop passes" : "lanterns", `${s.made} of ${n}`, ""], ...(code ? [["printed", s.out || "nothing", ""]] : [])] },
        s.cmp && { t: "bars", k: "cmp", half: true, more: true, cap: `${code ? "Ticks" : "Minutes"} for the three ways${s.log.length > 1 ? `, ${s.log.length} times` : ""}`, items: Object.keys(WAYS).map(w => ({ k: w, n: code ? WAYS[w].c : WAYS[w].e, v: s.cmp[w].t, show: s.cmp[w].stop ? s.cmp[w].t + " stop" : s.cmp[w].t, cls: w === way ? "on" : "" })) },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.bad = inp.bad === i ? null : i; return { inp }; },
    goals: [
      { n: { e: "Find the smallest number of lanterns for which \"Translate first\" beats \"Explain it live\"", c: "Find the fewest repeats for which compiling beats interpreting in a single run" }, hint: { e: "Writing takes 32 minutes in all. How much does each lantern save after that?", c: "Compiling takes 32 ticks in all. How much does each pass save after that?" }, how: { e: "Live, every line takes 4 minutes. With the sheet, it takes 1. So 8 lanterns take 32 + 11 = 43 minutes instead of 11 × 4 = 44.", c: "Interpreted, every line takes 4 ticks. Compiled, it takes 1. So 8 repeats take 32 + 11 = 43 ticks instead of 11 × 4 = 44." }, ok: x => x.end && x.inp.way === "aot" && x.inp.bad === null && x.inp.n === 8 && x.s.log.length === 1, by: { inp: { way: "aot", n: 8, bad: null } } },
      { n: { e: "Hide a made-up word so that the work gets finished and nobody notices", c: "Put in a bug that the run doesn't report" }, hint: { e: "Explaining live, Tom only looks at what is needed. What isn't needed today?", c: "The interpreter only looks at what it runs. Which part doesn't run?" }, how: { e: "The word stands in the second half of the rain line. It's a dry day, so Tom never gets there, and nobody knows that the line is wrong.", c: "The bug is behind an if whose condition is false. So the name is never looked up, and the run ends without an error." }, ok: x => x.end && x.inp.bad !== null && !x.s.err && !!x.s.cmp, by: { inp: { way: "live", n: 6, bad: 3 } } },
      { n: { e: "Make \"Translate first\" beat \"Explain it live\" with only 2 lanterns", c: "Make compiled beat interpreted with only 2 repeats" }, hint: { e: "One evening is too short for it. What happens to the sheet after that?", c: "One run is too short for it. What happens to the binary after that?" }, how: { e: "They do it three times. The sheet stays, so each new round takes 5 minutes instead of 20: 37 + 5 + 5 = 47 instead of 60.", c: "It runs three times. The binary stays, so each new run takes 5 ticks instead of 20: 37 + 5 + 5 = 47 instead of 60." }, ok: x => x.end && x.inp.way === "aot" && x.inp.n === 2 && x.inp.bad === null && !!x.s.cmp && x.s.cmp.aot.t < x.s.cmp.live.t, by: { inp: { way: "aot", n: 2, bad: null }, acts: ["again", "again"] } },
    ],
    think: ["Ask <b>when</b> the translating is paid for: once before the start, or again on every pass.", "Something runs many times? Translate it once and keep it. Runs once? Just do it.", "Ask when a mistake shows up. If only a rare case reaches a line, test that case yourself.", "Compiled or interpreted describes the <b>tool</b>, not the language. The four lines here never changed."],
    life: ["You try out a short Python script at once. A large C++ program can take minutes to build, and then runs fast each time.", "An app made for one kind of processor doesn't start on another kind by itself. It must be built for that one too, or the system must translate it.", "Web browsers run a page's JavaScript right away and compile the parts that run often."],
    map: [["The instructions in a foreign language", "The source code"], ["Noor, who does the work", "The processor"], ["Tom writes the whole sheet first", "An ahead-of-time compiler: C, C++, Rust, Go"], ["Tom explains each line live", "An interpreter"], ["Tom writes down what keeps coming back", "A JIT compiler: Java's HotSpot, V8, PyPy"], ["Noor's sheet, for readers of one language", "The binary, for one processor and system"], ["A made-up word", "A name that doesn't exist"]],
    limit: "The costs (8, 4 and 1) are invented to show the pattern, not measured. Noor would remember how to fold after a few lanterns, a processor doesn't. And most real tools mix the ways: CPython first compiles the file to <b>bytecode</b>, which finds syntax errors before line 1 runs, and then interprets that bytecode.",
    pre: `import ast
from collections import Counter
CLOCK, OUT, LOG = [0], [], []
def spend(ticks): CLOCK[0] += ticks
def setup(memory):
    memory["print"] = lambda v: OUT.append(str(v))
    memory["warn"] = lambda: OUT.append("warn")
def to_machine_code(line):
    for n in ast.walk(ast.parse(line)):
        if isinstance(n, ast.Name) and n.id not in ("total", "print", "warn"): raise NameError(n.id, name=n.id)
    code = compile(line, "<line>", "exec")
    def go(memory):
        setup(memory)
        exec(code, memory)
    return go
def interpret(line, memory):
    setup(memory)
    exec(line, memory)
def attempt(f):
    CLOCK[0] = 0
    OUT.clear()
    err = None
    try: f()
    except NameError as e: err = e.name
    LOG.append({"t": CLOCK[0], "out": "" if err else "".join(OUT), "err": err})`,
    py({ way, n, bad }, acts) {
      const prog = JSON.stringify(C.map((l, i) => i === bad ? CB[i] : l)), K = ["first", ...acts].slice(0, MAXRUNS);
      return `LOG.clear()\nprogram = ${prog}\nbinary = []\n` + (way === "aot" ? `def first():\n    global binary\n    binary = []\n    binary = build(program)\n    start(binary, ${n})\ndef again():\n    if not binary: return first()\n    start(binary, ${n})\n` + K.map(k => `attempt(${k === "again" ? "again" : "first"})`).join("\n") : K.map(() => `attempt(lambda: start(program, ${n}))`).join("\n")) + "\nRESULT = LOG";
    },
    out: R => R.steps[R.steps.length - 1].s.runs,
  });
})();
// ==== lang.compiler ====
{
// A small compiler: a note with a sum is cut into cards, fitted together, checked, tidied and written as tiny steps.
(() => {
  const MAX = 12, OPS = ["+", "-", "*"], CALC = { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b }, INS = { "+": "ADD", "-": "SUB", "*": "MUL" };
  const ST = [["cut", "lex", "scissors"], ["join", "parse", "puzzle"], ["check", "check", "magnifier"], ["tidy", "fold", "broom"], ["write", "emit", "pencil"], ["do", "run", "hand"]];
  const cd = x => `<code>${String(x).replace(/</g, "&lt;")}</code>`, ev = v => String(v).replace(/\*/g, "×").replace(/-/g, "−");
  const pl = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, bare = s => s.replace(/\s/g, ""), leafy = n => n.op === undefined;
  // characters to pieces. A piece remembers which characters it came from.
  const cut = src => (src.match(/\d+|[a-z]+|\S/gu) || []).reduce((L, v) => { const a = L.length ? L[L.length - 1].b : 0; L.push({ v, a, b: a + v.length, kind: /^\d/.test(v) ? "num" : /^[a-z]/.test(v) ? "name" : OPS.includes(v) ? "op" : "()".includes(v) ? "br" : "odd" }); return L; }, []);

  // expr, term and factor, as in the code shown. tell(what, data, lines) after each piece of work, L are the lines that ran.
  function parse(T, tell) {
    let p = 0, L = [], depth = 0, open = 0; const at = v => p < T.length && T[p].v === v, fail = why => { throw { why, at: p }; };
    const make = (i, l, r) => { const n = { i, op: T[i].v, l, r, h: 1 + Math.max(l.h, r.h) }; tell("node", n, L.slice(-1), { depth, last: p === T.length && !open }); L = []; return n; };
    const expr = () => { L.push(2); let n = term(); L.push(3); while (at("+") || at("-")) { const i = p++; L.push(4); open++; const r = term(); open--; L.push(4); n = make(i, n, r); L.push(3); } L.push(5); return n; };
    const term = () => { L.push(8); let n = factor(); L.push(9); while (at("*")) { const i = p++; L.push(10); open++; const r = factor(); open--; L.push(10); n = make(i, n, r); L.push(9); } L.push(11); return n; };
    const factor = () => { L.push(14);
      if (!at("(")) { L.push(15); if (p >= T.length || (T[p].kind !== "num" && T[p].kind !== "name")) fail("piece"); const t = T[p]; return { i: p++, v: t.kind === "num" ? +t.v : t.v, h: 0 }; }
      const o = p++; L.push(16); depth++; tell("open", { i: o }, [14, 16]); L = [17]; const n = expr(); L.push(18); if (!at(")")) fail("close"); depth--; tell("close", { i: p, o }); p++; L.push(19); return Object.assign({}, n, { wrap: true }); };
    try { const n = expr(); if (p < T.length) fail(T[p].v === ")" ? "extra" : "sign"); return { n }; } catch (e) { if (!e.why) throw e; return { err: { stage: 1, ...e }, L: e.why === "piece" ? [14, 15] : e.why === "close" ? [18] : [5] }; }
  }
  const height = src => { let m = 0; parse(cut(src), (w, n) => { if (w === "node") m = Math.max(m, n.h); }); return m; };
  const broken = T => { const odd = T.findIndex(t => t.kind === "odd"); if (odd >= 0) return { stage: 0, why: "odd", at: odd }; const e = parse(T, () => {}).err; if (e) return e; const u = T.findIndex(t => t.kind === "name" && t.v !== "x"); return u >= 0 ? { stage: 2, why: "name", at: u } : null; };
  const FIX = end => ({ odd: ["turn it into a +", "replace it with +"], piece: ["put a number there", "put a number there"], close: end ? ["close the bracket", "add the )"] : ["put a + in front of it", "put a + in front of it"], extra: ["take it away", "remove it"], sign: ["put a + in between", "put a + in between"], name: ["turn it into x", "replace it with x"] });

  PLAY({
    id: "lang.compiler",
    name: { e: "From a scribbled note to steps anyone can follow", c: "A small compiler, stage by stage" },
    aim: { e: "See how a note becomes steps that somebody can follow without understanding it.", c: "See how a compiler turns text into tokens, a tree, and then tiny instructions." },
    story: { e: "Lina's sum says how many things her party needs. x is the number of guests. Omar helps tonight, but he only knows tiny steps.", c: "The text goes through five stages: <b>lex, parse, check, fold, emit</b>. Then a small stack machine runs the result." },
    link: { e: "Lina's note is a line of code, and Omar is the machine. The stations between them are the compiler: cards are tokens, and his step cards are instructions.", c: "Each stage knows one thing only: the lexer finds tokens, the parser builds the tree, the next ones check and tidy it, and the last one writes the code." },
    task: { e: "Find out how the row of marks becomes steps for Omar, and which sign he uses last.", c: "Find out how the text becomes instructions, and which operator runs last." },
    press: ({ src }) => broken(cut(src)) ? { e: "Press the marked card to repair the note. Press any other card to change it.", c: "Press the marked token to repair the text. Press any other token to change it." }
      : { e: "Press a sign, a number or x to change it. Press a bracket to take the pair away.", c: "Press an operator, a number or x to change it. Press a bracket to remove the pair." },
    watch: ({ src }) => broken(cut(src)) ? { e: "The stations. Which of them are happy with this note, and which one stops?", c: "The stages. Which of them are happy with this text, and which one stops?" }
      : { e: "The sign that ends up at the top of the tree. When will Omar get to use it?", c: "The operator that ends up as the root of the tree. When will the machine run it?" },
    got: ({ src }) => broken(cut(src)) ? { e: "Each station notices only its own kind of mistake: an unknown sign, cards that don't fit together, a word nobody knows. The first one that finds something stops the work, so Omar never starts with half a plan.", c: "Each stage finds its own kind of mistake: the lexer an odd character, the parser broken grammar, the check an unknown name. This compiler stops at the first mistake, so not one instruction is made." }
      : { e: "Text becomes cards, the cards become a tree, and the tree becomes tiny steps. The tree holds the order: a sign waits for everything below it. What doesn't depend on the guests is worked out before they come.", c: "Characters become tokens, tokens become a tree, and the tree becomes instructions. The tree holds the order: an operator waits for everything below it. Constant parts are worked out once, at compile time." },
    quiz: ({ src }) => broken(cut(src)) ? {
      q: { e: "A spell checker finds no mistake in \"The soup ate my spoon\". Why not?", c: "Python's parser accepts 5 + \"apples\". Why doesn't it complain?" },
      opts: [{ e: "It checks words, not their meaning", c: "It checks grammar, not types" }, { e: "The sentence is correct in every way", c: "Adding a text to a number is allowed" }, { e: "It stops at the first correct word", c: "It only reads as far as the plus sign" }], a: 0,
      why: { e: "Every word is spelt right, so this checker is happy. But soup can't eat: that's another kind of mistake. Only somebody who looks at the meaning finds it.", c: "Value + value is good grammar, so the parser is happy. It doesn't ask whether the two types go together: that's about meaning. Python finds it only when the line runs, as a TypeError." } }
      : {
      q: { e: "Lina's note says 3 × x + 2. She adds brackets: 3 × (x + 2). What is different for Omar?", c: "3 * x + 2 becomes 3 * (x + 2). What is different in the instructions?" },
      opts: [{ e: "Nothing, brackets only help the reader", c: "Nothing, brackets only help the reader" }, { e: "He gets two more cards, for the brackets", c: "There are two more, for the brackets" }, { e: "He adds first and multiplies after that", c: "ADD now comes before MUL" }], a: 2,
      why: { e: "Brackets change what belongs together. Now the + hangs below the ×, so it's done first. The brackets themselves get no card: the order of the cards does their job.", c: "Brackets change the shape of the tree. Now + hangs below *, so it's emitted first. The brackets themselves make no instruction: both versions need 5." } },
    start: { src: "10 + x * (2 + 3)", x: 6 },
    turn: { inp: { src: "(10 + x) * (2 + 3)", x: 6 }, e: "The same marks with one more pair of brackets. Which sign is on top now?", c: "The same characters with one more pair of brackets. Which operator is the root now?" },
    inputs: [
      { k: "src", n: { e: "The note", c: "Source text" }, t: "text" },
      { k: "x", n: { e: "Guests in the evening", c: "x at run time" }, t: "range", min: 0, max: 20 },
    ],
    fix(inp) { inp.src = String(inp.src).toLowerCase().replace(/[×·]/g, "*").replace(/[−–]/g, "-"); return inp; },
    check: ({ src }) => { const n = bare(src).length; return !n ? "Write a short sum, such as 2 + 3 * x." : n > MAX ? `That's too long for the picture. Use ${MAX} characters at most, not counting spaces, or take something out first.` : /\d{3}/.test(src) ? "Use numbers up to 99, so that the cards stay small." : ""; },
    tries: [
      { n: { e: "Forgotten bracket", c: "Missing bracket" }, inp: { src: "x * (2 + 3", x: 6 } },
      { n: { e: "A sign nobody knows", c: "Unknown character" }, inp: { src: "x * 2 ? 10", x: 6 } },
      { n: { e: "x in the middle", c: "2 + x + 3" }, inp: { src: "2 + x + 3", x: 6 } },
    ],
    random(r) {
      const R = n => Math.floor(r() * n), leaf = () => r() < .35 ? "x" : String(1 + R(r() < .3 ? 20 : 9)), op = () => OPS[R(3)];
      let s = leaf(); for (let i = 1 + R(3); i--;) s += ` ${op()} ` + (r() < .3 ? `(${leaf()} ${op()} ${leaf()})` : leaf());
      if (bare(s).length > MAX) s = "2 + 3 * x"; if (r() < .25) s = [s.replace(/\d+/, "cups"), s + " +", s.replace(/ [-+*]/, ""), "(" + s, s + ")"][R(5)];
      return { src: bare(s).length > MAX ? "(2 + 3) * x" : s, x: R(21) };
    },
    hint: { e: "Press a card: a sign changes, a number turns into x and back, a bracket disappears with its partner.", c: "Press a token: an operator changes, a number becomes x and back, a bracket goes away with its partner." },
    code: R`def expr(toks):
    node = term(toks)
    while toks and toks[0] in ("+", "-"):
        node = (toks.pop(0), node, term(toks))
    return node

def term(toks):
    node = factor(toks)
    while toks and toks[0] == "*":
        node = (toks.pop(0), node, factor(toks))
    return node

def factor(toks):
    if toks[:1] != ["("]:
        return leaf(toks)
    toks.pop(0)
    node = expr(toks)
    expect(toks, ")")
    return node

def fold(node):
    if not isinstance(node, tuple):
        return node
    op, a, b = node[0], fold(node[1]), fold(node[2])
    both = isinstance(a, int) and isinstance(b, int)
    return CALC[op](a, b) if both else (op, a, b)`,
    run({ src, x }, add) {
      const T = cut(src), text = bare(src), bad = broken(T), end = bad && bad.at >= T.length;
      const s = { stage: 0, T: null, text, rows: height(src), cols: text.length + (end ? 1 : 0), N: {}, gone: {}, val: {}, done: {}, now: [], code: [], pc: -1, pile: null, err: null, out: null };
      const res = () => ({ code: s.code.map(c => c.v), out: s.out, err: bad && { stage: bad.stage, at: bad.at } });
      add(null, s, text === "10+x*(2+3)" ? "Lina means 10 napkins, and 2 cups and 3 plates for each guest. But on paper it's only a row of 10 marks." : `The note is only a row of ${pl(text.length, "mark")}. Nobody has thought about what they mean yet.`, `The compiler gets ${pl(text.length, "character")}, without any structure. Spaces only separate things, so they are left out here.`);

      // lex
      const stuck = (lines, e, c, q) => { s.err = bad; s.stage = bad.stage; s.now = []; const f = FIX(end)[bad.why]; add(lines, s, `${e} To repair it, Lina can ${f[0]}.`, `${c} To repair it, you can ${f[1]}.`, q); return res(); };
      const two = T.find(t => t.kind === "num" && t.v.length > 1);
      const who = bad ? { q: { e: "Something is wrong with this note. Which station will notice it?", c: "There is a mistake in this text. Which stage will find it?" }, opts: [{ e: "Cutting it into cards", c: "The lexer, splitting into tokens" }, { e: "Fitting the cards together", c: "The parser, building the tree" }, { e: "Checking what the words mean", c: "The check of names" }], a: bad.stage,
        why: [{ e: `Nobody here knows the sign ${bad.stage === 0 ? T[bad.at].v.replace(/</g, "&lt;") : ""}, so it can't even become a card.`, c: "The lexer has no rule for that character, so no token can be made." }, { e: "Every card is fine by itself. Only when they are fitted together does something not match.", c: "Every token is valid. The mistake is in how they are arranged, and that's grammar." }, { e: "It's a proper word in a proper place. Only someone who asks \"what is that?\" can notice.", c: "A name is allowed there, so lexer and parser are happy. Only looking the name up shows the problem." }][bad.stage] }
        : two ? { q: { e: `How many cards does the number ${two.v} get?`, c: `How many tokens does ${two.v} become?` }, opts: [{ e: "Two, one for each digit", c: `Two: ${two.v[0]} and ${two.v[1]}` }, { e: "One for the whole number", c: `One: ${two.v}` }], a: 1, why: { e: `${two.v[0]} and ${two.v[1]} alone would mean something else. Signs that belong together stay on one card.`, c: "The lexer keeps reading while digits follow. Stopping after one digit is a classic mistake." } } : null;
      s.T = T.map(t => ({ ...t }));
      if (bad && bad.stage === 0) return stuck(null, `"${T[bad.at].v.replace(/</g, "&lt;")}" is not a sign that Lina's helpers know, so it all stops at the first station.`, `No token starts with ${cd(T[bad.at].v)} in this small language, so the lexer stops.`, who);
      add(null, s, `Now there ${T.length === 1 ? "is one card" : `are ${T.length} cards`}. This station only cuts. It doesn't care if the sum makes sense.`, `${T.length === 1 ? "One token" : T.length + " tokens"}. The lexer doesn't know about order or brackets: ${cd(") 2 +")} would be fine for it too.`, who);

      // parse
      s.stage = 1; let asked = false, made = 0;
      const P = parse(T, (what, n, lines, o) => {
        if (what === "close") { s.done[n.i] = s.done[n.o] = true; return; }
        s.now = [n.i];
        if (what === "open") { add(lines, s, "A bracket opens. What's inside gets fitted together first, as if it were a little note of its own.", `${cd("factor")} meets ${cd("(")} and calls ${cd("expr")} again for the inside. Rules that call each other: that's recursive descent.`); return; }
        s.N[n.i] = { h: n.h, k: [n.l.i, n.r.i] }; made++;
        const put = m => { if (leafy(m)) s.done[m.i] = true; }; put(n.l); put(n.r); s.done[n.i] = true;
        const sg = ev(n.op), before = T[n.l.i - 1], steal = n.op === "*" && before && before.kind === "op" && before.v !== "*" && !n.l.wrap && leafy(n.l), top = !o.depth && o.last;
        const ask = steal && !asked ? (asked = true, { q: { e: `${ev(before.v)} is followed by ${ev(T[n.l.i].v)}. Do those two belong together now?`, c: `After ${before.v} comes ${T[n.l.i].v}. Does ${before.v} take it right away?` }, opts: [{ e: "Yes, a note is read from left to right", c: "Yes, tokens are used from left to right" }, { e: `No, first look at what comes after ${ev(T[n.l.i].v)}`, c: `No, term() first looks for a *` }], a: 1, why: { e: `The next sign is ×, and × holds tighter than ${ev(before.v)}. So ${ev(T[n.l.i].v)} goes with the ×.`, c: `${cd("expr")} asks ${cd("term")} for its right side, and ${cd("term")} doesn't return while there's a ${cd("*")}. That's how * gets priority.` } }) : null;
        const E = steal ? `× holds tighter than ${ev(before.v)}, so this pair is fitted together first. The ${ev(before.v)} has to wait.` : n.l.wrap || n.r.wrap ? `The bracket is ready and counts as one piece. So ${sg} can join its left and right side.` : !leafy(n.l) && (n.op === "*") === (n.l.op === "*") ? `Signs that are equally strong go from left to right. So everything on the left counts as one piece for this ${sg}.` : !leafy(n.l) || !leafy(n.r) ? `Now ${sg} has a finished piece on each side.` : `${sg} joins its two neighbours into one piece.`;
        const Cc = steal ? `${cd("term")} binds ${cd("*")} before ${cd("expr")} gets a value back. One rule for each level: that's all precedence is.` : n.l.wrap || n.r.wrap ? `The inside of the bracket came back as one node. The brackets themselves aren't in the tree: its shape says it all.` : !leafy(n.l) && (n.op === "*") === (n.l.op === "*") ? `Same level, so the ${cd("while")} loop goes on: the old ${cd("node")} becomes the left child of the new one.` : `A new ${cd("node")}: the operator with its left and right side.`;
        add(lines, s, E + (top ? ` It's on top because it is worked out <b>last</b>.` : ""), Cc + (top ? ` The root of the tree is the operation that runs <b>last</b>.` : ""), ask);
      });
      if (P.err) {
        const t = T[bad.at], b4 = T[bad.at - 1];
        return stuck(P.L, { piece: end ? `The note stops, but ${ev(b4 ? b4.v : "")} still needs something on its right.` : `Here a number or a word has to come, but there's ${ev(t.v)}.`, close: end ? "A bracket was opened and never closed, so nobody can say where the inside ends." : `Inside the bracket, a sign is missing before ${ev(t.v)}.`, extra: "This bracket closes something that was never opened.", sign: `There is no sign between ${ev(b4 ? b4.v : "")} and ${ev(t ? t.v : "")}: should they be added or multiplied?` }[bad.why] + " So Omar gets <b>no steps at all</b>.",
          { piece: `SyntaxError: ${cd("leaf")} needs a number or a name, but ${end ? "the text is over" : `gets ${cd(t.v)}`}.`, close: `SyntaxError: ${cd("expect")} wants a ${cd(")")}, but ${end ? "the text is over" : `gets ${cd(t.v)}`}.`, extra: `SyntaxError: ${cd("expr")} is finished, but a ${cd(")")} is left over.`, sign: `SyntaxError: ${cd("expr")} is finished, but ${cd(t ? t.v : "")} is left over. An operator is missing.` }[bad.why] + " No tree, so <b>not one instruction</b> is made.");
      }
      s.now = [];
      if (!made) { s.done[P.n.i] = true; add([14, 15], s, "There is only one piece, so nothing has to be fitted together.", `${cd("leaf")} returns the only value. A single leaf is a tree too.`); }

      // check the names
      s.stage = 2; const xs = T.map((t, i) => t.v === "x" ? i : -1).filter(i => i >= 0);
      if (bad) return stuck(null, `"${T[bad.at].v}" fits into the sum, but nobody knows what it is. Only x was agreed on, so the work stops here.`, `The grammar is fine, but the name ${cd(T[bad.at].v)} isn't defined. That's a question of <b>meaning</b>, so the parser couldn't see it.`);
      s.now = xs;
      add(null, s, xs.length ? "The sum fits together, but do the words mean anything? Everyone knows x: the number of guests. Good." : "Are there words that nobody knows? No, there are only numbers.", xs.length ? `Semantic analysis: is every name defined? ${cd("x")} is. Its value isn't known yet, but that's fine: only the name is checked.` : "Semantic analysis: is every name defined? There are no names here, so it's quickly done.");

      // fold
      s.stage = 3; let folds = 0; const kids = n => leafy(n) ? [] : [n.l, n.r];
      const fq = made && xs.length ? { q: { e: "It's still the morning. Which parts of the sum can Lina work out already?", c: "x has no value yet. Which operations can the compiler do now?" }, opts: [{ e: "All of it", c: "All of them" }, { e: "Signs with a plain number on both sides", c: "Those with a constant on both sides" }, { e: "Nothing until the guests are there", c: "None, that's the job of the run" }], a: 1, why: { e: "Those parts come out the same for 2 guests or 20. Anything with x in it has to wait.", c: "Their result can't depend on x, so it's safe to replace them by the answer. That's constant folding." } } : null;
      const fold = n => { if (leafy(n)) return { ...n }; const l = fold(n.l), r = fold(n.r);
        if (typeof l.v === "number" && typeof r.v === "number") { const v = CALC[n.op](l.v, r.v); s.gone[l.i] = s.gone[r.i] = true; delete s.N[n.i]; s.val[n.i] = v; s.now = [n.i]; settle(); folds++;
          add([24, 25, 26], s, folds === 1 ? `${ev(l.v)} ${ev(n.op)} ${ev(r.v)} is ${ev(v)}, however many guests come. Lina works it out now, so nobody has to in the evening.` : `${ev(l.v)} ${ev(n.op)} ${ev(r.v)} is ${ev(v)}. That saves Omar two more step cards.`, `Both sides are ${cd("int")}, so the node is replaced by ${cd(v)}. ${folds === 1 ? "That's <b>constant folding</b>: work done once at compile time, not in every run." : "That saves two more instructions, in every run."}`, folds === 1 ? fq : null);
          return { i: n.i, v, h: 0 }; }
        return { i: n.i, op: n.op, l, r, h: 1 + Math.max(l.h, r.h) }; };
      const settle = () => { const h = i => { const q = s.N[i]; return q ? q.h = 1 + Math.max(...q.k.map(h)) : 0; }; Object.keys(s.N).forEach(h); };
      const F = fold(P.n); s.now = [];
      if (!folds) add(leafy(P.n) ? [22, 23] : [22, 24, 25, 26], s, made ? "Can anything be worked out before the evening? No: every sign has x somewhere below it." : "Can anything be worked out before the evening? No, there is no sign here.", made ? `No operation has a constant on both sides, so ${cd("fold")} leaves the tree as it is.` : `A single value has nothing to fold, so ${cd("fold")} returns it as it is.`, null);

      // emit
      s.stage = 4; const emit = n => { if (leafy(n)) s.code.push({ v: typeof n.v === "number" ? "PUSH " + n.v : "LOAD " + n.v, e: "put " + ev(n.v), i: n.i, a: n.v }); else { emit(n.l); emit(n.r); s.code.push({ v: INS[n.op], e: ev(n.op) + " top two", i: n.i, op: n.op }); } }; emit(F);
      const long = 2 * made + 1, len = s.code.length, first = s.code[0];
      add(null, s, len === 1 ? `There is only one ${typeof F.v === "number" ? "number" : "word"} left, so Omar gets a single card.` : `Every card asks for one tiny thing, so Omar needn't understand the sum. ${text.includes("(") ? "The brackets are gone: the order of the cards does their job." : "Numbers come first, and a sign uses what is already there."}`,
        len === 1 ? `The tree is a single leaf, so ${cd("emit")} makes one instruction.` : `${cd("emit")} walks the tree: left side, right side, then the operator. ${text.includes("(") ? "The order of the instructions replaces the brackets." : "That order needs no brackets and no rules about which sign goes first."}`,
        len > 1 ? { q: { e: "Omar will keep numbers on a pile. What does his first card say?", c: "The machine has a stack. What is the first instruction?" }, opts: [{ e: `Do the top sign, ${ev(F.op)}`, c: `${INS[F.op]}, the root of the tree` }, { e: `Put ${ev(first.a)} on the pile`, c: `${first.v}, a value` }, text.includes("(") ? { e: "Open the bracket", c: "Something for the bracket" } : { e: "Put all the numbers on the pile", c: "One PUSH for all the values" }], a: 1, why: { e: "A sign needs two numbers that are already there. So the numbers go first, each with a card of its own.", c: "An operator takes its two values from the stack, so they must be pushed before it, each by its own instruction." } } : null);

      // run
      s.stage = 5; s.pile = [];
      s.code.forEach((c, k) => {
        s.pc = k; s.now = [c.i]; let e, t;
        if (c.op) { const b = s.pile.pop(), a = s.pile.pop(), v = CALC[c.op](a.v, b.v); s.pile.push({ v, k: "p" + k }); e = `The two top numbers leave the pile, and ${ev(a.v)} ${ev(c.op)} ${ev(b.v)} = ${ev(v)} goes back on it.`; t = `Pops ${cd(b.v)} and ${cd(a.v)}, pushes ${cd(`${a.v} ${c.op} ${b.v}`)} = ${cd(v)}.`; }
        else { const v = c.a === "x" ? x : c.a; s.pile.push({ v, k: "p" + k }); e = c.a === "x" ? s.code.slice(0, k).some(z => z.a === "x") ? `x once more, so another ${x} goes on top.` : k ? `The guests are here, so everyone knows x now: ${pl(x, "guest")}.` : `The party has begun, and now x is known: ${pl(x, "guest")}. Omar begins his pile.` : k ? k === 1 || c.a === "x" ? `Omar puts ${ev(v)} on top. He doesn't have to know why.` : `${ev(v)} goes on top and waits there for a sign.` : `Omar begins his pile with ${ev(v)}.`; t = c.a === "x" ? s.code.slice(0, k).some(z => z.a === "x") ? `${cd("LOAD x")} reads ${cd("x")} once more: ${x}.` : `${cd("LOAD x")} reads ${cd("x")} now, at run time: ${x}.` : `${cd(c.v)}: the number is part of the instruction itself.`; }
        add(null, s, e, t);
      });
      s.out = s.pile[0].v; s.pc = len; s.now = [];
      const less = long - len;
      add(null, s, `The answer is <b>${ev(s.out)}</b>${less ? `, with only ${pl(len, "step card")}: tidying saved ${less}` : ""}. ${xs.length ? "The same cards work for any number of guests." : "There is no x in the note, so it doesn't matter how many guests come."}`,
        `Result <b>${s.out}</b>${less ? `, with only ${pl(len, "instruction")}: ${cd("fold")} saved ${less}` : ""}. ${xs.length ? "The same code works for any x: only the run is new." : "It doesn't use x at all, so every run gives the same."}`);
      return res();
    },
    draw(s, { code }) {
      const W = 360, pitch = Math.min(34, 352 / Math.max(1, s.cols)), x0 = (W - pitch * s.cols) / 2, X = (a, b) => x0 + pitch * (a + b) / 2, base = 26 + s.rows * 42, low = s.stage ? base : base / 2 + 13, v = z => code ? String(z) : ev(z), f = s.err && s.err.at;
      const nodes = [], edges = [];
      if (!s.T) [...s.text].forEach((c, i) => nodes.push({ k: "c" + i, x: X(i, i + 1), y: low, v: v(c), box: true, bw: pitch - 4, tap: "c" + i, lbl: `Mark ${i + 1}, ${c}: press to change it` }));
      else s.T.forEach((t, i) => { if (s.gone[i]) return; const w = s.val[i] === undefined ? t.v : s.val[i];
        nodes.push({ k: "c" + t.a, x: X(t.a, t.b), y: low - (s.N[i] ? s.N[i].h * 42 : 0), v: v(w), box: true, bw: Math.max(pitch * (t.b - t.a) - 4, String(w).length * 8 + 8), tap: "c" + t.a, lbl: `${w}: press to change it`, cls: f === i ? "bad" : s.now.includes(i) ? "on" : t.kind === "br" && s.done[i] ? "dim" : s.done[i] ? "seen" : "" }); });
      if (f !== null && s.T && f >= s.T.length) nodes.push({ k: "end", x: X(s.cols - 1, s.cols), y: base, v: "?", box: true, bw: pitch - 4, cls: "bad", tap: "end", lbl: "Something is missing here: press to add it" });
      if (s.T) for (const i in s.N) for (const k of s.N[i].k) edges.push({ a: "c" + s.T[i].a, b: "c" + s.T[k].a, cls: s.now.includes(+i) ? "on" : "" });
      const cards = s.code.map((c, i) => ({ k: "i" + i, v: code ? c.v : c.e, cls: i === s.pc ? "on" : i < s.pc ? "seen" : "" }));
      return [
        { t: "grid", more: s.out !== null, cap: code ? "The stages" : "The stations", cells: [ST.map((n, i) => ({ pic: code ? undefined : n[2], v: n[code ? 1 : 0], cls: s.err && s.err.stage === i ? "bad" : s.stage === i ? "on" : s.stage > i ? "seen" : "wait" }))] },
        { t: "graph", more: s.stage > 3 && s.out === null, h: base + 24, mw: 500, cap: code ? (s.stage ? "The tree" : s.T ? "The tokens" : "The characters") : "Lina's note", can: code ? (s.T ? "Press a token to change it" : "Press a character to change it") : s.T ? "Press a card to change it" : "Press a mark to change it", alt: code ? "The source text as characters, tokens and a tree" : "The note as cards that are fitted together", nodes, edges },
        s.stage > 3 && s.out === null && { t: "buckets", k: "code", cols: [
          { n: code ? "Instructions" : "Omar's step cards", items: cards },
          { n: code ? "stack, top first" : "The pile, top first", items: (s.pile || []).map(p => ({ k: p.k, v: v(p.v) })).reverse(), empty: code ? "empty" : "nothing yet" }] },
        s.out !== null && { t: "list", kind: "plain", k: "cards", cap: code ? "The instructions" : "Omar's step cards", items: cards },
      ];
    },
    tap(k, s, inp) {
      const T = cut(inp.src), e = broken(T), out = T.map(t => t.v), i = k === "end" ? T.length : T.findIndex(t => +k.slice(1) >= t.a && +k.slice(1) < t.b);
      const join = L => L.filter(z => z !== "").join(" ").replace(/\( /g, "(").replace(/ \)/g, ")");
      if (k === "end" || i < 0) { if (e && e.at >= T.length) out.push(e.why === "close" ? ")" : "1"); return { inp: { ...inp, src: join(out) } }; }
      const t = T[i];
      if (e && e.at === i) out[i] = { odd: "+", piece: "1 " + t.v, close: "+ " + t.v, extra: "", sign: "+ " + t.v, name: "x" }[e.why];
      else if (t.kind === "op") out[i] = OPS[(OPS.indexOf(t.v) + 1) % 3];
      else if (t.kind === "num" || t.kind === "name") out[i] = t.v === "x" ? "5" : "x";
      else if (t.kind === "br") { const d = t.v === "(" ? 1 : -1; let n = 0, j = i; do { n += (T[j].v === "(") - (T[j].v === ")"); if (!n) break; j += d; } while (j >= 0 && j < T.length); out[i] = ""; if (T[j]) out[j] = ""; }
      else out[i] = "+";
      return { inp: { ...inp, src: join(out) || "x" } };
    },
    goals: [
      { n: { e: "4 guests, and the note 2 + 3 × x. That makes 14. Get 20 by adding only brackets", c: "With x = 4, 2 + 3 * x gives 14. Get 20 by adding only brackets" }, hint: { e: "× holds tighter than +. What makes the + go first?", c: "* binds tighter than +. What makes the + go first?" }, how: { e: "The brackets make 2 + 3 one piece, so it's worked out first: 5 × 4 = 20. Without them, 3 × 4 goes first, and 2 + 12 is only 14.", c: "The brackets make 2 + 3 a node of its own, below the *. So it's (2 + 3) * 4 = 20, and no longer 2 + 12 = 14." }, ok: x => x.end && x.result.out === 20 && x.inp.x === 4 && bare(x.inp.src).replace(/[()]/g, "") === "2+3*x", by: { inp: { src: "(2 + 3) * x", x: 4 } } },
      { n: { e: "Write a mistake that gets past the first two stations", c: "Write a mistake that the lexer and the parser both let through" }, hint: { e: "All signs are fine, and the sum fits together. What can still be wrong with a word?", c: "All tokens are fine, and so is the grammar. What can still be wrong with a name?" }, how: { e: "\"cups\" is a proper word in a proper place, so cutting and fitting work. Only the third station asks what it means, and nobody knows.", c: "cups is a valid token, and a name may stand there. Only the third stage looks it up, and it doesn't exist." }, ok: x => x.end && !!x.result.err && x.result.err.stage === 2, by: { inp: { src: "x + cups", x: 6 } } },
      { n: { e: "Use x and at least 3 signs like + or ×, but leave Omar only 3 step cards", c: "Use x and at least 3 operators, but end with only 3 instructions" }, hint: { e: "Lina can work out a part before the guests come. Which signs can she do alone?", c: "fold works out constant parts at compile time. Which operators can it do?" }, how: { e: "Lina works out 2 + 3 × 4 = 14 in the morning, as there's no x in it. Omar only gets three cards: x, 14 and ×.", c: "fold turns 2 + 3 * 4 into 14, as there's no x in it. What's left is LOAD x, PUSH 14 and MUL." }, ok: x => x.end && !x.result.err && x.result.code.length === 3 && x.result.code.some(c => c === "LOAD x") && cut(x.inp.src).filter(t => t.kind === "op").length >= 3, by: { inp: { src: "x * (2 + 3 * 4)", x: 6 } } },
    ],
    think: ["Turn text into <b>pieces</b> first, then pieces into a <b>tree</b>. Doing both at once is where calculators in interviews often go wrong.", "Draw the tree. What must happen first sits lowest, and brackets are no longer needed.", "One rule for each strength of sign: + and - ask for a term, * asks for a factor.", "Ask what is already known before the program runs. That work can be done once."],
    life: ["Python reads a whole file before it runs line 1. So a missing bracket at the end stops everything.", "A spreadsheet has to cut your formula into pieces and see what belongs together before it can work it out.", "Clang, Rust and Swift have their own first stages, and share LLVM for improving the code and writing machine code."],
    map: [["The note", "The source text"], ["Cards", "Tokens, made by the lexer"], ["Fitting the cards together", "Parsing into a syntax tree"], ["Do we know that word?", "Semantic analysis"], ["Working things out in the morning", "Constant folding, an optimisation"], ["Omar's step cards", "Instructions for a stack machine"], ["The evening", "Run time"]],
    limit: "This compiler knows only +, -, *, brackets and the name x. A real one also has types, functions, an in-between form (IR), many more improvements, and a linker at the end. This one stops at the first mistake, while many real ones go on and report several. Lina could see that 2 + x + 3 is x + 5, but <code>fold</code> only looks at one node at a time. Lexer, name check and <code>emit</code> aren't in the code shown, only described.",
    pre: `import re
CALC = {"+": lambda a, b: a + b, "-": lambda a, b: a - b, "*": lambda a, b: a * b}
class Bad(Exception): pass
def leaf(toks):
    if not toks or not re.fullmatch(r"[0-9]+|[a-z]+", toks[0]): raise Bad()
    t = toks.pop(0)
    return int(t) if t.isdigit() else t
def expect(toks, want):
    if not toks or toks[0] != want: raise Bad()
    toks.pop(0)
def emit(n):
    if isinstance(n, int): return [f"PUSH {n}"]
    if isinstance(n, str): return [f"LOAD {n}"]
    return emit(n[1]) + emit(n[2]) + [{"+": "ADD", "-": "SUB", "*": "MUL"}[n[0]]]
def machine(code, x):
    st = []
    for c in code:
        if c[:4] == "PUSH": st.append(int(c[5:]))
        elif c[:4] == "LOAD": st.append(x)
        else:
            b, a = st.pop(), st.pop()
            st.append({"ADD": a + b, "SUB": a - b, "MUL": a * b}[c])
    return st[0]
def build(src, x):
    toks = re.findall(r"[0-9]+|[a-z]+|[^ ]", src)
    no = lambda stage, at: {"code": [], "out": None, "err": {"stage": stage, "at": at}}
    for i, t in enumerate(toks):
        if not re.fullmatch(r"[0-9]+|[a-z]+|[-+*()]", t): return no(0, i)
    rest = toks[:]
    try:
        tree = expr(rest)
        if rest: raise Bad()
    except Bad: return no(1, len(toks) - len(rest))
    for i, t in enumerate(toks):
        if t.isalpha() and t != "x": return no(2, i)
    code = emit(fold(tree))
    return {"code": code, "out": machine(code, x), "err": None}`,
    py: ({ src, x }) => `build(${JSON.stringify(src)}, ${x})`,
  });
})();
}
// ==== lang.typing ====
// Two questions about types: WHEN is a wrong one noticed (static, dynamic), and what is done with it (strong, weak)? Four languages run the same small program.
(() => {
  // the four corners: s = static, w = weak
  const L = [
    { k: "go", s: 1, w: 0, c: "Go", e: "Gus", pic: "man" }, { k: "c", s: 1, w: 1, c: "C", e: "Cleo", pic: "woman" },
    { k: "py", s: 0, w: 0, c: "Python", e: "Pia", pic: "person" }, { k: "js", s: 0, w: 1, c: "JavaScript", e: "Jo", pic: "worker" }];
  const V = ["a", "b", "c"], TH = ["first", "second", "third"], AT = [100, 156, 222, 288, 334], ROW = { go: 88, c: 140, py: 216, js: 268 };
  // the same places in the everyday picture, which has drawings
  const ATE = [130, 182, 234, 286, 335], ROWE = { go: 124, c: 176, py: 250, js: 302 };
  const and = A => A.length < 2 ? A.join("") : A.slice(0, -1).join(", ") + " and " + A[A.length - 1], C = x => `<code>${x}</code>`;
  const lit = (t, k) => t ? (k === "c" ? "'5'" : '"5"') : "5";
  // the same nine lines in each language, so that line 5 is always the first ride
  const CODE = {
    py: (t, x) => [`a, b, c = ${t.map(v => lit(v)).join(", ")}`, `extra = ${x ? "True" : "False"}`, "", "total = 2", "total = total + a", "if extra:", "    total = total + b", "total = total + c", "print(total)"],
    js: (t, x) => [`let ${t.map((v, i) => `${V[i]} = ${lit(v)}`).join(", ")};`, `let extra = ${!!x};`, "", "let total = 2;", "total = total + a;", "if (extra)", "    total = total + b;", "total = total + c;", "console.log(total);"],
    go: (t, x) => [`a, b, c := ${t.map(v => lit(v)).join(", ")}`, `extra := ${!!x}`, "", "total := 2", "total = total + a", "if extra {", "    total = total + b }", "total = total + c", "fmt.Println(total)"],
    c: (t, x) => [t.map((v, i) => `${v ? "char" : "int"} ${V[i]} = ${lit(v, "c")};`).join(" "), `int extra = ${x ? 1 : 0};`, "", "int total = 2;", "total = total + a;", "if (extra)", "    total = total + b;", "total = total + c;", 'printf("%d", total);'],
  };
  const LINE = [5, 7, 8];
  PLAY({
    id: "lang.typing",
    name: { e: "Who notices the wrong ticket, and when?", c: "Four languages meet a \"5\" that isn't a number" },
    aim: { e: "See who finds a wrong slip before the trip, who finds it on the way, and who never does.", c: "See when a language checks types, and what it does with a wrong one." },
    story: ({ text }) => { const n = text.filter(Boolean).length; return {
      e: `Four guides make the same bus trip, with the same three slips of paper. ${["Today all three are real tickets.", "But one slip is only a <b>receipt for 5 euros</b>.", "But two slips are only <b>receipts for 5 euros</b>.", "But all three are only <b>receipts for 5 euros</b>."][n]}`,
      c: `The same program in Go, C, Python and JavaScript adds three values to <code>total</code>. ${["All three are numbers.", "One of them is a text.", "Two of them are texts.", "All three are texts."][n]}` }; },
    link: { e: "A slip is a value, a ticket is a number, and a receipt is text. Gus is Go, Cleo is C, Pia is Python, and Jo is JavaScript.", c: "Static or dynamic says when types are checked: before the program runs, or while it runs. Strong or weak says what happens: an error, or a silent conversion." },
    task: { e: "Find out who rides on with the receipt, and who says no.", c: "Find out what each language does when it should add a text to a number." },
    press: { e: "Press a slip at the top. A ticket becomes a receipt, and a receipt becomes a ticket.", c: "Press a value to change its type. Press a language to see the same program in it." },
    watch: ({ text }) => text.some(Boolean) ? { e: "Where does each guide say no to a receipt: at home, on the way, or nowhere?", c: "When does each language refuse the text: before the program runs, while it runs, or never?" }
      : { e: "The four guides side by side. Is there any difference between them today?", c: "The four languages side by side. Is there any difference between them this time?" },
    got: ({ text, extra }) => !extra && text[1] && !text[0] && !text[2] ? { e: "Only Gus, who is strict and checks everything at home, finds a wrong slip that nobody needs today. For Pia, who looks on the way, the bad day is still to come.", c: "Only a static check sees a mistake in a line that doesn't run. In Python it stays hidden until the day when that line is needed." }
      : text.some(Boolean) ? { e: "Two separate questions: <b>when</b> do the guides look, before the trip or on the way? And <b>what</b> do they do with a wrong slip, say no or guess? Those who guess end up in the wrong place without knowing it.", c: "<b>Static or dynamic</b> is about when types are checked: before the program runs, or while it runs. <b>Strong or weak</b> is about a wrong type: refused, or silently converted. One doesn't decide the other." }
      : { e: "With the right slips, all four guides reach the same stop. When they look, and how strict they are, only shows on the day when a slip is wrong.", c: "With the right types, all four languages print the same. When they check, and how strict they are, only shows when a type is wrong." },
    quiz: {
      q: { e: "You travel two hours to a concert. At the door, the guard says no: your ticket is for tomorrow. What would have warned you earlier?", c: "A Python job runs for 3 hours. Then its last line adds a text to a number and fails. What could have shown this before the start?" },
      opts: [{ e: "A guard who is stricter about dates", c: "Stronger typing: no silent conversion" }, { e: "A look at the date at home", c: "A type checker such as mypy" }, { e: "A guard who lets everybody in", c: "Weaker typing, as in JavaScript" }], a: 1,
      why: { e: "The guard was strict enough, only late: the trip was already made. How strict a check is doesn't decide when it happens. A guard who lets everybody in is worse: you sit in the wrong concert and don't know it.", c: "Python is strong enough: it refused. It only checks late, when the line runs. A type checker reads the code, helped by type hints, without running it. Weaker typing would only have hidden the mistake." } },
    start: { text: [0, 1, 0], extra: 1, show: "py" },
    keep: true,
    turn: { inp: { text: [1, 0, 0], extra: 1, show: "py" }, e: "Now the receipt is the first slip. How far does Pia get, and where does Jo end up?", c: "Now the first value is a text. How far does Python get, and what does JavaScript print?" },
    inputs: [{ k: "extra", n: { e: "Second ride", c: "extra" }, t: "pick", num: true, opts: [[1, { e: "Take it", c: "true" }], [0, { e: "Skip it", c: "false" }]] }],
    tries: [
      { n: { e: "Only real tickets", c: "Only numbers" }, inp: { text: [0, 0, 0], extra: 1, show: "py" } },
      { n: { e: "Two receipts", c: "Two texts" }, inp: { text: [0, 1, 1], extra: 1, show: "js" } },
      { n: { e: "Three receipts", c: "Three texts" }, inp: { text: [1, 1, 1], extra: 1, show: "js" } },
    ],
    random(r) { return { text: V.map(() => r() < .4 ? 1 : 0), extra: r() < .65 ? 1 : 0, show: L[Math.floor(r() * 4)].k }; },
    hint: { e: "Press a slip at the top: a ticket becomes a receipt, and back.", c: "Press a value at the top to change its type. Press a language to see the same program in it." },
    lang: "text", pane: "The same program, in the language you press",
    code: ({ text, extra, show }) => CODE[show](text, extra).join("\n"),
    run({ text, extra, show }, add) {
      const s = { t: Object.fromEntries(L.map(l => [l.k, { v: 2, at: 0, st: "" }])), m: {}, gate: -1, end: false };
      const bad = V.map((v, i) => i).filter(i => text[i]), used = i => i !== 1 || extra, on = k => !s.t[k].st, T = s.t;
      const lines = l => on(show) ? l : null, names = f => and(L.filter(l => on(l.k)).map(l => l[f]));
      const want = 2 + 5 * (extra ? 3 : 2), many = bad.length > 1;
      let asked = 0;
      add([1, 2, 4], s, `All four start at stop 2 and want to reach stop ${want}. ${bad.length ? `The ${many ? "receipts have a 5 on them" : "receipt has a 5 on it"} too, but it means <b>euros</b>, not stops.` : "Each ticket takes them 5 stops on."}`,
        `${C("total")} starts at 2 and should end at ${want}. ${bad.length ? `But ${and(bad.map(i => C(V[i])))} ${many ? "hold" : "holds"} the text ${C('"5"')} (in C the character ${C("'5'")}), and that is another <b>type</b>.` : "All three values are numbers."}`);
      // before the start: static checking
      if (bad.length) {
        for (const i of bad) s.m["go" + i] = "!"; T.go.st = "stop";
        add(show === "go" ? bad.map(i => LINE[i]) : null, s, `Gus checks <b>all</b> slips at home. ${bad.length > 2 ? "All three" : `The ${and(bad.map(i => TH[i]))}`} ${many ? "are only receipts" : "is only a receipt"}, so he doesn't even leave.${bad.includes(1) && !extra ? ` He minds the second one${many ? " too" : ""}, although nobody will need it today.` : ""}`,
          `Go is <b>static and strong</b>: the compiler checks every line before the program runs. It won't add an ${C("int")} and a ${C("string")}, so there is no program to start.${bad.includes(1) && !extra ? " It complains even about a line that would never run." : ""}`,
          { q: { e: `Nobody has left yet. Who finds the ${many ? "receipts" : "receipt"} already now?`, c: "Nothing has run yet. Which language reports the mistake already now?" }, opts: [{ e: "Pia", c: "Python" }, { e: "Gus", c: "Go" }, { e: "Jo", c: "JavaScript" }, { e: "Nobody can know yet", c: "None: the line must run first" }], a: 1, why: { e: "Gus and Cleo look at the slips before the trip, and Gus is strict. Pia and Jo look at a slip only when they need it.", c: "Go and C are checked before the program runs, and Go refuses mixed types. Python and JavaScript look at types while they run." } });
        for (const i of bad) s.m["c" + i] = "?";
        add(show === "c" ? bad.map(i => LINE[i]) : null, s, `Cleo checks at home too, but she is easy-going. ${many ? "Receipts have numbers on them as well, so she lets them through." : "A receipt has numbers on it as well, so she lets it through."}`,
          `C is static too, but <b>weak</b>. To C, a character like ${C("'5'")} is a small number, so the compiler lets it be added without a word.`);
      } else add(null, s, "Gus and Cleo check all slips at home and find nothing wrong. Pia and Jo just go: they look at each slip when they need it.", `Go and C check all types <b>before</b> the program runs, and find nothing. Python and JavaScript check no types up front.`);
      for (let i = 0; i < 3; i++) {
        s.gate = i;
        const go = k => { if (on(k)) T[k].at = i + 1; }, tk = [LINE[i]];
        if (!used(i)) {
          L.forEach(l => go(l.k));
          const silly = bad.includes(1);
          add(lines([6]), s, silly ? `The second ride is skipped, so ${on("py") ? "Pia and Jo never look" : "nobody on the way looks"} at that receipt. The mistake waits for the day when the ride is needed.` : "The second ride is skipped today. Nobody needs that ticket.",
            silly ? `${C("extra")} is false, so the line with ${C("b")} never runs. ${on("py") ? "Python doesn't notice the mistake: it waits for the day the line is needed." : "The mistake in it stays hidden."}` : `${C("extra")} is false, so the line with ${C("b")} is skipped.`,
            silly && on("py") ? { q: { e: "The second ride is skipped today. Will strict Pia find out that its ticket is only a receipt?", c: "The line with b is skipped. Will Python find out that b has the wrong type?" }, opts: [{ e: "Yes, she is strict", c: "Yes, Python is strongly typed" }, { e: "No, she never looks at it", c: "No, that line never runs" }, { e: "Yes, at the end of the trip", c: "Yes, when the program ends" }], a: 1, why: { e: "Strict means that she refuses a wrong slip. But first she has to look at it, and today she doesn't.", c: "Strong typing refuses the wrong type, but dynamic checking only looks at lines that run. That's why tests must reach every line." } } : null);
          continue;
        }
        if (!text[i]) {
          for (const l of L) if (on(l.k)) { T[l.k].v = typeof T[l.k].v === "string" ? T[l.k].v + "5" : T[l.k].v + 5; go(l.k); }
          const str = typeof T.js.v === "string", who = L.filter(l => on(l.k) && !(l.k === "js" && str));
          add(lines(tk), s, `A real ticket: ${and(who.map(l => l.e))} ${who.length > 1 ? "ride" : "rides"} 5 stops on.${str ? ` But Jo's number is only a row of signs by now, so this 5 goes behind it too: <b>${T.js.v}</b>.` : ""}`,
            `${C(V[i])} is a number. ${and(who.map(l => l.c))} ${who.length > 1 ? "add" : "adds"} 5.${str ? ` In JavaScript ${C("total")} is a text now, so this 5 is turned into text as well: ${C(`"${T.js.v}"`)}.` : ""}`);
          continue;
        }
        if (on("py")) {
          T.py.st = "stop"; T.py.at = i + 1; s.m["py" + i] = "!";
          add(show === "py" ? tk : null, s, `Pia looks at this slip <b>only now</b>. She is strict, so her trip ends ${i ? "here" : "before the first ride"}. But at least she knows what is wrong.`,
            `Python is <b>dynamic and strong</b>. The type is checked when the line runs, and ${C(`${T.py.v} + "5"`)} raises a ${C("TypeError")}. ${i ? "Everything before it has already happened." : "It stops at the first line that adds something."}`,
            { q: { e: `Pia is at stop ${T.py.v} and takes out the receipt for 5 euros. What will she do?`, c: `total is ${T.py.v} and ${V[i]} is "5". What does Python do with total + ${V[i]}?` }, opts: [{ e: `Ride 5 stops on, to stop ${T.py.v + 5}`, c: `Turn "5" into a number: ${T.py.v + 5}` }, { e: `Put the 5 behind the ${T.py.v}: stop ${T.py.v}5`, c: `Join them as text: "${T.py.v}5"` }, { e: "Stop and say what is wrong", c: "Raise a TypeError" }], a: 2, why: { e: "Pia looks late, but she never guesses. Late and easy-going are two different things.", c: "Dynamic doesn't mean weak. Python checks late, but it doesn't convert types silently." } });
        }
        const was = T.js.v, wc = T.c.v; T.js.v = String(T.js.v) + "5"; go("js"); s.m["js" + i] = "?";
        add(show === "js" ? tk : null, s, asked ? `Another receipt. Jo puts this 5 behind the number as well: stop <b>${T.js.v}</b>.` : `Jo looks only now too, but never says no: "There's a 5 on it, so I put it behind my ${was}." The next stop is <b>${T.js.v}</b>.`,
          asked ? `Both sides are texts by now, so ${C("+")} only joins them: ${C(`"${T.js.v}"`)}.` : `JavaScript is <b>dynamic and weak</b>. With a text on one side, ${C("+")} turns the number into text and joins them: ${C(`"${T.js.v}"`)}. No error, no warning.`,
          !asked++ ? { q: { e: `Jo is at stop ${was}, holds the same receipt, and never refuses anything. Which stop comes next?`, c: `In JavaScript total is ${was} and ${V[i]} is "5". What is total + ${V[i]}?` }, opts: [{ e: `Stop ${+was + 5}`, c: String(+was + 5) }, { e: `Stop ${T.js.v}`, c: `"${T.js.v}"` }, { e: "None, Jo stops here", c: "A TypeError" }], a: 1, why: { e: "Jo has to guess what the slip means. The two numbers land next to each other, as if they were letters.", c: "+ also joins texts. JavaScript converts the number to text silently, instead of asking what you meant." } } : null);
        T.c.v += 53; go("c");
        add(show === "c" ? tk : null, s, asked > 1 ? `Cleo reads 53 on this one too, and rides on from ${wc} to ${T.c.v}.` : `Cleo guesses too, but not the same thing. This is receipt <b>number 53</b>, so she rides 53 stops, from ${wc} to ${T.c.v}.`,
          asked > 1 ? `C adds 53 once more: ${wc} + 53 = ${T.c.v}.` : `In C the character ${C("'5'")} <i>is</i> the number 53, its place in the ASCII table. So ${C("total")} becomes ${wc} + 53 = ${T.c.v}.`);
      }
      s.gate = -1; s.end = true;
      for (const l of L) if (on(l.k)) { T[l.k].at = 4; T[l.k].st = String(T[l.k].v) === String(want) && typeof T[l.k].v === "number" ? "ok" : "wrong"; }
      const wrong = L.filter(l => T[l.k].st === "wrong"), hid = bad.length === 1 && bad[0] === 1 && !extra;
      add(show === "go" && T.go.st === "stop" || show === "py" && T.py.st === "stop" ? null : [9], s,
        !bad.length ? "All four arrive at the right stop. With the right slips you can't tell the guides apart." : hid ? `Pia, Jo and Cleo arrive, and only Gus noticed that a slip is wrong. The others will only find out on the day when they need the second ride.` : `Gus and Pia were stopped, but they know why. Cleo is at stop ${T.c.v} and Jo at ${T.js.v}, not at ${want}, and <b>nobody told them</b>.`,
        !bad.length ? `All four print ${want}. The differences only show when the types don't fit.` : hid ? `Python, JavaScript and C print ${want}. Only Go reported the mistake, because it checks lines that don't run. What happens on the day when ${C("extra")} is true?` : `Go and Python gave an error you can fix. C printed ${T.c.v} and JavaScript printed ${T.js.v}: wrong results <b>without any error</b>.`,
        wrong.length ? { q: { e: "Whose trip went worst?", c: "Which outcome is the most dangerous in a real program?" }, opts: [{ e: "Gus: he never even left", c: "Go: it doesn't even compile" }, { e: "Pia: she had to stop on the way", c: "Python: it stops while it runs" }, { e: "Cleo and Jo: wrong stop, and they don't know it", c: "C and JavaScript: a wrong result, no error" }], a: 2, why: { e: "Gus and Pia can put it right, because they know. Cleo and Jo carry on as if all were well.", c: "An error shows you where to look. A silently wrong number goes into bills and reports before anyone notices." } } : null);
      return Object.fromEntries(L.map(l => [l.k, T[l.k].st === "stop" ? ["error", T[l.k].at] : [T[l.k].v, "end"]]));
    },
    draw(s, { inp, code }) {
      const N = [], E = [], n = l => code ? (l.k === "js" ? "JS" : l.c) : l.e, want = 2 + 5 * (inp.extra ? 3 : 2), X = code ? AT : ATE, R = code ? ROW : ROWE, no = code ? "!" : "no", ok = code ? "?" : "ok";
      V.forEach((v, i) => N.push({ k: "v" + v, x: X[i + 1], ...(code ? { y: 21, box: true, bw: 63, v: `${v} = ${lit(inp.text[i])}` } : { y: 25, pw: 42, pic: inp.text[i] ? "paper" : "ticket", v: inp.text[i] ? "5 euros" : "5 stops" }), tap: "v" + i, lbl: code ? `${v}, ${inp.text[i] ? "a text" : "a number"}. Press to change its type` : `${TH[i]} slip, ${inp.text[i] ? "a receipt" : "a ticket"}. Press to swap it`, cls: s.gate === i ? "on" : i === 1 && !inp.extra ? "dim" : inp.text[i] ? "wait" : "" }));
      if (code) N.push({ k: "t0", x: 40, y: 22, r: .1, v: "values" }); else N.push({ k: "to", x: X[4], y: 25, pw: 42, pic: "flag", v: "stop " + want, cls: "seen" });
      N.push({ k: "t1", x: 180, y: code ? 58 : 92, r: .1, v: code ? "STATIC: types checked before it runs" : "They check all slips at home" }, { k: "t2", x: 180, y: code ? 187 : 217, r: .1, v: code ? "DYNAMIC: types checked while it runs" : "They check each slip on the way" });
      for (const l of L) {
        const y = R[l.k], t = s.t[l.k];
        N.push({ k: "s" + l.k, x: code ? 78 : 104, y, hide: true }, { k: "e" + l.k, x: 356, y, hide: true }); E.push({ a: "s" + l.k, b: "e" + l.k });
        N.push(code ? { k: "n" + l.k, x: 37, y, box: true, bw: 70, v: n(l), sub: l.w ? "weak" : "strong", tap: "n" + l.k, lbl: `Show the program in ${l.c}`, cls: inp.show === l.k ? "on" : "" }
          : { k: "n" + l.k, x: 21, y, pw: 38, pic: l.pic, lab: "right", v: n(l), sub: l.w ? "easy-going" : "strict" });
        // a guide who refuses a slip stays where he or she is. The answer stands at the slip
        const stay = !code && t.st === "stop" && t.at > 0;
        V.forEach((_, i) => { const m = s.m[l.k + i]; N.push({ k: l.k + i, x: X[i + 1], y, r: m ? 12 : 10, box: !code && !!m, bw: 32, hide: t.at === (stay ? i + 2 : i + 1), v: m === "!" ? no : m ? ok : "", cls: i === 1 && !inp.extra && !m ? "dim" : m === "!" ? "bad" : m ? "wait" : "" }); });
        N.push({ k: "p" + l.k, x: X[t.at - stay], y, box: true, bw: 49, v: code && typeof t.v === "string" ? `"${t.v}"` : code && t.st === "stop" && t.at ? t.v + " !" : t.v, cls: t.st === "ok" ? "ok" : t.st === "wrong" || code && t.st === "stop" && t.at ? "bad" : t.st === "stop" && !stay ? "dim" : "seen" });
      }
      return [
        { t: "graph", h: code ? 304 : 326, mw: 480, can: code ? "Press a value or a language" : undefined, alt: code ? "Four languages run the same three additions" : "Four guides on the same bus trip with three rides", nodes: N, edges: E },
        { t: "text", more: true, cap: code ? "! means refused, ? means converted without asking" : "no means \"I refuse\", ok means \"I guess\"", v: `${code ? "The right result" : "They all want to reach stop"}${code ? ":" : ""} ${want}` },
      ];
    },
    tap(k, s, inp) { if (k[0] === "v") inp.text[+k[1]] = inp.text[+k[1]] ? 0 : 1; else inp.show = k.slice(1); return { inp }; },
    goals: [
      { n: { e: "Make Gus refuse to leave, while the other three all arrive at the right stop", c: "Make Go refuse a program that prints the right result in the other three" }, hint: { e: "Gus looks at every slip, the others only at those they need. Which ride can be left out?", c: "Go checks every line, also those that don't run. Which line can be skipped?" }, how: { e: "The second slip is a receipt, but the second ride is skipped. Only Gus minds, because he checks all slips at home.", c: "b is a text, but extra is false, so its line never runs. Only Go minds, because it checks every line before the start." }, ok: x => x.end && x.result.go[0] === "error" && ["c", "py", "js"].every(k => x.s.t[k].st === "ok"), by: { inp: { text: [0, 1, 0], extra: 0, show: "py" } } },
      { n: { e: "Let Pia get as far as she can and still be stopped", c: "Make Python fail as late as possible" }, hint: { e: "Pia looks at a slip only when she needs it. When does she need the last one?", c: "Python checks a value only when its line runs. Which line runs last?" }, how: { e: "The receipt is the third slip. Pia rides to stop 7 and to stop 12, and only then finds out that she can't go on.", c: "c is the text. Python adds a and b, and only the last addition raises a TypeError." }, ok: x => x.end && x.result.py[0] === "error" && x.result.py[1] === 3, by: { inp: { text: [0, 0, 1], extra: 1, show: "py" } } },
      { n: { e: "Send Jo to stop 255, no further", c: "Make JavaScript print \"255\"" }, hint: { e: "Jo writes the 5 behind the number. How often must that happen, and which ride is too many?", c: "Once total is a text, each 5 is joined to it. How many additions make \"255\"?" }, how: { e: "The first slip is a receipt, so 2 becomes 25. The second ride is skipped, and the last 5 goes behind it too: 255.", c: "a is a text, so 2 becomes \"25\". The line with b is skipped, and the last 5 is joined as well: \"255\"." }, ok: x => x.end && x.result.js[0] === "255", by: { inp: { text: [1, 0, 0], extra: 0, show: "js" } } },
    ],
    think: ["Ask two separate questions about a language. <b>When</b> does it check types: before the program runs, or as it runs? And <b>what</b> does it do with a wrong one: refuse, or convert?", "What comes from outside (a form, a file, a web address) is text. Turn it into a number yourself, in one place: <code>int(\"5\")</code>.", "In a dynamic language only lines that run are checked. So let tests reach the rare lines too, or add type hints and a checker."],
    life: ["A form on a web page sends the quantity as the text \"5\". In JavaScript <code>\"5\" + 2</code> is <code>\"52\"</code>, but <code>\"5\" * 2</code> is 10.", "Spreadsheets sometimes turn short codes such as MAR1 into a date, without asking.", "TypeScript is JavaScript with types that are checked before the program runs.", "An airline that checks passports at the desk spares people the bad news after landing."],
    map: [["A ticket, a receipt", "Two types: a number, a text"], ["Checking all slips at home", "Static typing: before the program runs"], ["Looking at a slip when it's needed", "Dynamic typing: while the line runs"], ["A strict guide", "Strong typing: no silent conversion"], ["An easy-going guide who guesses", "Weak typing: implicit conversion"], ["The second ride is skipped", "A line inside <code>if</code> that never runs"]],
    limit: "Strong and weak are matters of degree, not two boxes. Python does mix whole and decimal numbers, and Python's <code>\"5\" * 2</code> is <code>\"55\"</code> without an error. The lines are the inner part of each program. In C the wrong value is one character, because C has no real text type.",
    pre: `def python(vals, extra):
    src = ["total = total + a", "if extra: total = total + b", "total = total + c"]
    env = dict(zip("abc", vals), extra=extra, total=2)
    for n, line in enumerate(src, 1):
        try: exec(line, env)
        except TypeError: return ["error", n]
    return [env["total"], "end"]
def go(vals, extra):
    return ["error", 0] if any(isinstance(v, str) for v in vals) else python(vals, extra)
def js(vals, extra):
    total = 2
    for v in vals[:1] + vals[1:2] * extra + vals[2:]:
        total = total + v if type(total) is type(v) is int else str(total) + str(v)
    return [total, "end"]
def c(vals, extra): return python([ord(v) if isinstance(v, str) else v for v in vals], extra)`,
    py: ({ text, extra }) => { const a = `[${text.map(t => t ? '"5"' : "5").join(", ")}], ${extra}`; return `{"go": go(${a}), "c": c(${a}), "py": python(${a}), "js": js(${a})}`; },
  });
})();
// ==== lang.paradigms ====
{
// One job, "10% off everything over 20", done in three styles on the same shared price list. Where does each one keep its prices, and what does a second press do?
(() => {
  const F = ["Roses", "Tulips", "Lilies", "Daisies"], PRICES = [3000, 1200, 5000, 2400], c = x => `<code>${x}</code>`;
  const off = L => L.map(p => p > 2000 ? Math.round(p * 9 / 10) : p), same = (a, b) => !!a && a.every((x, i) => x === b[i]);
  const eur = p => p % 100 ? (p / 100).toFixed(2) : String(p / 100), num = p => String(p / 100), py = L => "[" + L.map(num).join(", ") + "]";
  const once = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);
  const X = [126, 191, 256, 321], ROW = { p: 78, c: 148, f: 218 }, ROWE = { p: 78, c: 164, f: 250 };   // ROWE: with drawings

  function press(s, key, add, inp) {
    const right = off(s.real), was = s.board.slice(); s.via = key; s.n[key] = (s.n[key] || 0) + 1; s.spot = null;
    if (key[0] === "b") {
      const i = +key[1]; s.real[i] = s.real[i] >= 9000 ? 1000 : s.real[i] + 1000; s.board[i] = s.real[i]; s.spot = i;
      const late = s.cart[i] !== s.real[i], slip = s.slip && s.slip[i] !== off(s.real)[i];
      return add(null, s, `The boss writes a new price for ${F[i].toLowerCase()} on the board: ${eur(s.real[i])}. ${late ? "<b>Cora's notebook doesn't know</b>" : "Cora's notebook happens to say the same"}${slip ? ", and Finn's slip is old until you ask for a new one." : late ? ": she copied the board this morning." : "."}`,
        `Some other code runs ${c(`prices[${i}] = ${num(s.real[i])}`)}. ${late ? `${c("cart._prices")} is a copy made earlier, so it <b>doesn't notice</b>.` : `${c("cart._prices")} holds the same number by chance.`} ${slip ? `The old ${c("result")} doesn't change either: call ${c("discounted")} again.` : ""}`);
    }
    if (key === "p") {
      const spoilt = s.board.some((p, i) => p < s.real[i]), q = !(was[0] > 2000 && was[0] < s.real[0]) ? null : once(s, "p", { q: { e: `Pat has done the job already. Now you ask Pat again. Roses cost ${eur(was[0])} on the board. What will Pat write?`, c: `prices[0] is ${num(was[0])} after one call. What is it after a second discount_all(prices)?` }, opts: [{ e: `${eur(was[0])} again: the sale is already on`, c: `${num(was[0])}: the discount is already in` }, { e: `${eur(off(was)[0])}: another 10% off`, c: `${num(off(was)[0])}: 10% off again` }, { e: `${eur(s.real[0])}: Pat starts from the old price`, c: `${num(s.real[0])}: it starts from the first price` }], a: 1, why: { e: "Pat only sees what the board says now. The first price was wiped off, and nothing says that the sale is on.", c: "The function works on the list as it is now. The first price is overwritten, so nothing tells it that this is the second call." } });
      s.board = off(was);
      if (same(was, s.board)) return add([5, 6, 2], s, "Pat looks at every price, but none is over 20 now. So the board stays as it is.", `${c("lower(p)")} gives every price back as it is, because none is over 20. So the loop changes nothing.`, q);
      return add([5, 6, 2], s, !spoilt ? "Pat goes along the board step by step and writes the lower price over each one above 20. Now <b>the old prices are gone</b>, for everybody." : s.n.p > 2 ? "And down once more. The board can't say how often it was done, so its prices drift away from the right ones." : "Pat takes 10% off prices that were lowered before. The board can't tell anyone that the sale is on already.",
        !spoilt ? `<b>Procedural</b>: steps that change data. ${c("discount_all")} writes into the list it was given, so <b>everyone</b> who uses ${c("prices")} now has the new numbers.` : s.n.p > 2 ? `Call number ${s.n.p}, and ${c("prices")} shrinks again. Calling ${c("discounted(prices)")} many times would have changed nothing.` : `${c("prices")} is <b>shared, and it can be changed</b>: each call takes 10% off what the last call left. That's the double discount bug.`, q);
    }
    if (key === "c") {
      const again = s.sale, twice = s.cuts > 0, before = s.cart;
      const q = !twice ? null : once(s, "c", { q: { e: `Cora's notebook says ${eur(before[0])} for roses. You ask her for the sale once more. What will it say then?`, c: `cart._prices[0] is ${num(before[0])}. What is it after a second cart.discount()?` }, opts: [{ e: eur(off(before)[0]), c: num(off(before)[0]) }, { e: eur(s.real[0]), c: num(s.real[0]) }, { e: `Still ${eur(before[0])}`, c: `Still ${num(before[0])}` }], a: again || before[0] <= 2000 ? 2 : 0, why: again ? { e: "Cora keeps the prices and a mark that says \"sale is on\". She looks at the mark first.", c: "The object remembers more than prices. _on_sale is True, so discount() returns before it changes anything." } : { e: "She has a notebook of her own, but this Cora doesn't look whether the sale is already on.", c: "This class has no check. Keeping data inside an object doesn't make it safe: the rule does." } });
      if (again) return add([13, 14], s, `Cora sees her own mark, "sale is on", and changes nothing. She keeps the prices <b>and the rule</b> for them in one place.`, `${c("_on_sale")} is ${c("True")}, so the method returns at once. State and the rule that guards it live <b>in the same object</b>.`, q);
      s.cart = off(before); s.cuts++; s.sale = !!inp.rule;
      if (same(before, s.cart)) return add([12, 13, 2], s, "Cora goes through her notebook, but no price is over 20 any more. So nothing changes.", `${c("lower(p)")} gives every price back as it is, because none is over 20.`, q);
      return add(inp.rule ? [13, 15, 16, 2, 17] : [12, 13, 2], s, twice ? "This Cora doesn't check, so she takes 10% off again. Her own notebook keeps others out, but it can't stop her." : `Cora lowers the prices in <b>her own notebook</b>${inp.rule ? " and marks \"sale is on\"" : ""}. Nobody else writes in it: others can only ask her.`,
        twice ? `Without ${c("_on_sale")}, the second call goes through. An object is only as safe as the rules in its methods.` : `<b>Object-oriented</b>: the data and the methods that change it belong together. ${c("discount()")} changes ${c("cart._prices")}, not the shared list.${inp.rule ? "" : " But this version keeps no note that it was done."}`, q);
    }
    // functional: a new slip from whatever the board says now
    const good = same(s.board, s.real), first = !s.slip, q = once(s, "f", { q: { e: "Finn is asked for the sale prices. What happens to the board?", c: "discounted(prices) is called. What happens to the list prices?" }, opts: [{ e: "The new prices are written on it", c: "It holds the new prices" }, { e: "Nothing: it's only read", c: "Nothing: it's only read" }, { e: "It's wiped, the slip takes its place", c: "It's emptied" }], a: 1, why: { e: "Finn never writes on things that belong to others. He gives you something new instead.", c: "The function builds a new list with [lower(p) for p in prices]. It never assigns to prices[i]." } });
    const old = s.slip; s.slip = off(s.board); const rep = same(old, s.slip); s.slips++;
    const L = inp.rule ? [20, 2] : [16, 2];
    if (same(s.slip, right)) return add(L, s, first ? "Finn reads the board and writes the sale prices on a <b>new slip</b>. The board stays as it was, for everybody." : rep ? "A new slip, with the same prices as the last one. Finn has changed nothing on the board, so asking twice does no harm." : "A new slip. It fits the board as it is now, because Finn starts from the board every time.",
      first ? `<b>Functional</b>: input in, new value out. ${c("discounted")} returns a <b>new list</b> and changes nothing, so it's a pure function.` : rep ? `Same input, same output. A <b>pure function</b> changes nothing, so a second call can't add a second discount.` : `A new list from the current ${c("prices")}. Nothing is remembered from earlier calls.`, q);
    add(L, s, "Finn did nothing wrong, and still <b>his slip is wrong</b>. Pat had lowered the prices on the board before, so Finn takes 10% off once more.", `${c("discounted")} did its job on ${c(py(s.board))}. But ${c("discount_all")} had <b>changed its input</b>. One function that changes shared data spoils the others.`, q);
  }
  const outOf = s => ({ prices: s.board.map(p => p / 100), cart: s.cart.map(p => p / 100), result: s.slip && s.slip.map(p => p / 100) });
  const st = (L, rule = 1) => ({ rule, first: L.split(" ").filter(Boolean) });
  PLAY({
    id: "lang.paradigms",
    name: { e: "Three helpers, one sale: who spoils the prices?", c: "One discount, three styles: where is the state?" },
    aim: { e: "See whose work spoils the prices for others, and whose doesn't.", c: "See where each style keeps its data, and what a second call does to it." },
    story: { e: "A flower shop has its prices on a board. The boss wants <b>10% off everything over 20 euros</b>, and asks three helpers.", c: `One small task, written as a procedure, as a class and as a pure function. All three start from one shared list, ${c("prices")}.` },
    link: { e: "The board is data that everybody shares. Pat is a procedure that changes it. Cora is an object with data of her own. Finn is a function that only hands out new results.", c: "Procedural code changes shared data, an object guards its own data with methods, and a pure function changes nothing: it returns a new value." },
    task: { e: "Find out which prices are spoilt when somebody asks for the sale twice.", c: "Find out which list is spoilt when somebody calls the discount twice." },
    press: { e: "Press a helper to ask for the sale. Press a price on the board, and the boss makes it 10 euros higher.", c: "Press a name to call it. Press a number in prices, and other code makes it 10 higher." },
    watch: ({ rule, first }) => first.some(k => k[0] === "b") ? { e: "The price that the boss changes on the board. Who else gets to know about it?", c: "The number that changes in prices. Which of the other two lists will follow it?" }
      : !rule && first.includes("c") ? { e: "Cora's notebook. Is there anything that keeps her from lowering the prices twice?", c: "cart._prices. Is there anything that keeps the method from lowering them twice?" }
      : { e: "The place where each helper writes the new prices. Who else uses that same place?", c: "The list that each call writes to. Who else uses that same list?" },
    got: ({ rule, first }) => first.some(k => k[0] === "b") ? { e: "A copy doesn't notice when the original changes. Cora's notebook goes on with this morning's prices, and a finished slip stays as it is. Finn's next slip starts from the new board, because he reads it every time.", c: "A copy doesn't notice when the original changes: cart._prices keeps the old number, and so does an earlier result. The next call of discounted() reads the list as it is now." }
      : !rule && first.includes("c") ? { e: "A notebook of her own keeps other people out. It doesn't stop Cora from doing the same thing twice. For that she needs a rule: look first whether the sale is on already.", c: "When data lives inside an object, other code should leave it alone. That doesn't stop a second discount. The method needs a rule for it: check first whether it was done already." }
      : { e: "All three do the same calculation. What matters is where the prices are kept and who can change them. Doing it twice spoils a shared board, but not a notebook with a rule, and not a new slip.", c: "The calculation is the same in all three. What matters is where the changing data is kept and who can change it: in a shared list, in an object with a rule, or nowhere, because each call returns a new list." },
    quiz: {
      q: { e: "For half a cake, Sam changes \"4 eggs\" to 2 in the family's recipe app. Mia doesn't know that. She halves the recipe too. How many eggs does she take?", c: "Two tests both pass alone. Run one after the other, the second fails. Both call discount_all() on the same global list. Why does it fail?" },
      opts: [{ e: "4", c: "Python reuses the result of the first call" }, { e: "2", c: "A function can't be used by two tests" }, { e: "1", c: "The first test changed the list" }], a: 2,
      why: { e: "Mia halves what she finds, and she finds 2. The app can't tell her that it was halved already. A copy for Sam alone would have spoilt nothing for the others.", c: "The second test doesn't start from the prices that it expects, but from what the first one left behind. Give each test a list of its own, or use a function that returns a new list." } },
    start: st("f f c c p p"),
    turn: { inp: { rule: 1, first: ["p", "c", "p", "c"] }, e: "Now Pat goes first, and Pat and Cora take turns. Does Pat's work spoil Cora's prices?", c: "Now discount_all() runs first, in turns with the cart. Does it spoil the prices of the cart?" },
    inputs: [{ k: "rule", n: { e: "Cora checks if the sale is on", c: "Cart checks _on_sale" }, t: "pick", num: true, opts: [[1, { e: "Yes", c: "Yes" }], [0, { e: "No", c: "No" }]] }],
    tries: [
      { n: { e: "A new price, and Pat goes twice", c: "prices changes between two calls" }, inp: st("p b0 p") },
      { n: { e: "The boss changes a price", c: "prices changes later" }, inp: st("c b0 c") },
      { n: { e: "A fresh board", c: "Nothing called yet" }, inp: st("") },
    ],
    random(r) { const K = ["p", "c", "f", "c", "f", "b0", "b1", "b2"]; return { rule: r() < .7 ? 1 : 0, first: Array.from({ length: 3 + Math.floor(r() * 5) }, () => K[Math.floor(r() * 8)]) }; },
    hint: { e: "Press a helper to ask for the sale. Press a price on the board, and the boss writes a new one there: 10 euros more.", c: "Press a name to call it. Press a number in prices to let other code change it: 10 more." },
    code: ({ rule }) => `def lower(p):  # the rule: 10% off
    return round(p * 0.9, 2) if p > 20 else p

def discount_all(prices):  # procedural
    for i, p in enumerate(prices):
        prices[i] = lower(p)

class Cart:  # object-oriented
    def __init__(self, prices):
        self._prices = list(prices)
${rule ? "        self._on_sale = False\n" : ""}    def discount(self):
${rule ? "        if self._on_sale:\n            return\n" : ""}        for i, p in enumerate(self._prices):
            self._prices[i] = lower(p)
${rule ? "        self._on_sale = True\n" : ""}
def discounted(prices):  # functional
    return [lower(p) for p in prices]`,
    run(inp, add) {
      const s = { board: PRICES.slice(), real: PRICES.slice(), cart: PRICES.slice(), sale: false, cuts: 0, slip: null, slips: 0, via: "", spot: null, n: {}, asked: [] };
      add(inp.rule ? [10, 11] : [10], s, `Everyone uses the board. Cora copied it into her notebook this morning, and Finn has written nothing yet.${inp.first.length ? "" : " Nobody has been asked yet."}`, `${c("prices")} is one shared list. ${c("Cart")} made its own copy when it was created. ${c("discounted")} has no data of its own at all.`);
      inp.first.forEach(k => press(s, k, add, inp));
      return outOf(s);
    },
    act(s, key, add, inp, o) { let E = o && o.skipped ? "The example was played to its end first. " : ""; press(s, key, (l, x, e, code, q) => { add(l, x, E + e, E + code, q); E = ""; }, inp); },
    acts: () => [{ k: "p", n: { e: "Ask Pat", c: "discount_all()" }, ic: "write" }, { k: "c", n: { e: "Ask Cora", c: "cart.discount()" }, ic: "lock" }, { k: "f", n: { e: "Ask Finn", c: "discounted()" }, ic: "copy" }],
    draw(s, { code }) {
      const N = [], E = [], right = off(s.real), f = code ? num : eur, R = code ? ROW : ROWE, t = (k, y, v) => N.push({ k, x: code ? 180 : 223, y: R[k[1]] + y, r: .1, v });
      F.forEach((n, i) => N.push({ k: "h" + i, x: X[i], y: 14, r: .1, v: code ? `[${i}]` : n }));
      t("tp", -33, code ? "prices: shared by everyone" : "The board: everyone uses it"); t("tc", -33, code ? s.sale ? "cart._prices, _on_sale = True" : "cart._prices: only the object's methods" : s.sale ? "Her notebook, with a mark: sale is on" : "Her notebook: only she writes in it"); t("tf", -33, code ? "result: a new list for every call" : "His slip: a new one every time");
      const look = (p, i) => p === right[i] ? "ok" : p === s.real[i] ? "wait" : "bad";
      const who = (k, v, lbl, pic) => N.push({ k: "w" + k, y: R[k], ...(code ? { x: 42, box: true, bw: 76 } : { x: 40, pic }), v, tap: k, lbl, cls: s.via === k ? "on" : "" });
      who("p", code ? "procedure" : "Pat", code ? "Call discount_all(prices)" : "Ask Pat for the sale", "person"); who("c", code ? "object" : "Cora", code ? "Call cart.discount()" : "Ask Cora for the sale", "woman"); who("f", code ? "function" : "Finn", code ? "Call discounted(prices)" : "Ask Finn for the sale", "man");
      s.board.forEach((p, i) => { N.push({ k: "p" + i, x: X[i], y: R.p, box: true, bw: 58, v: f(p), tap: "b" + i, lbl: `${F[i]}, ${f(p)}. Press for a new price`, cls: s.spot === i ? "on" : look(p, i) }); });
      s.cart.forEach((p, i) => N.push({ k: "c" + i, x: X[i], y: R.c, box: true, bw: 58, v: f(p), cls: look(p, i) }));
      F.forEach((_, i) => N.push({ k: "f" + (s.slip ? s.slips : "") + "-" + i, x: X[i], y: R.f, box: true, bw: 58, v: s.slip ? f(s.slip[i]) : "", cls: s.slip ? look(s.slip[i], i) : "dim" }));
      return [
        { t: "graph", h: code ? 240 : 296, mw: 480, can: code ? "Press a name, or a number in prices" : "Press a helper, or a price on the board", alt: code ? "The shared list, the object's own list and the returned list" : "The board, Cora's notebook and Finn's slip", nodes: N, edges: E },
        { t: "vars", more: true, cap: code ? "One discount, done right (dashed: not lowered yet)" : "The right sale prices (dashed line: not lowered yet)", items: right.map((p, i) => [code ? `[${i}]` : F[i], f(p)]) },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Get a wrong slip from Finn, although he makes no mistake", c: "Make discounted() return a double discount" }, hint: { e: "Finn trusts what he reads. Who can spoil it before he comes?", c: "discounted() trusts the list it gets. What can change that list before the call?" }, how: { e: "Pat wrote the sale prices on the board. Finn takes them for the normal prices, and takes off 10% once more.", c: "discount_all() has changed prices itself. So discounted() starts from the lower prices and takes off 10% once more." }, ok: x => x.s.via === "f" && !!x.s.slip && x.s.slip.some((p, i) => p < off(x.s.real)[i]), by: { inp: st(""), acts: ["p", "f"] } },
      { n: { e: "Change a price so that Cora is wrong and Finn's slip is right", c: "Get a right result while cart._prices is out of date" }, hint: { e: "Cora copied the board this morning. What doesn't she notice after that?", c: "Cart made its own copy at the start. What doesn't it notice after that?" }, how: { e: "The boss changes a price on the board. Cora still has the one from this morning, but Finn reads the board now, so his slip is right.", c: "The number in prices changes, but cart._prices is an old copy. discounted() reads the list at the moment of the call, so it's right." }, ok: x => x.s.sale && x.s.via === "f" && same(x.s.slip, off(x.s.real)) && !same(x.s.cart, off(x.s.real)), by: { inp: st(""), acts: ["b2", "c", "f"] } },
      { n: { e: "Make Cora give the discount twice", c: "Make cart.discount() take the discount twice" }, hint: { e: "What keeps Cora from doing it twice? It can be switched off.", c: "What keeps the method from doing it twice? It can be switched off." }, how: { e: "Cora no longer looks whether the sale is on. So the second time, she takes 10% off prices that are lowered already.", c: "The method doesn't check _on_sale any more. So the second call takes 10% off prices that are lowered already." }, ok: x => x.s.cuts > 1, by: { inp: st("", 0), acts: ["c", "c"] } },
    ],
    think: ["For every piece of code ask: <b>where are the changing things kept, and who else can change them?</b> That tells you more than the name of the style.", "Turning data into other data? Write a pure function. A long-lived thing with rules, such as an account? Make it an object. A short script? Plain steps are fine.", "If a function changes the list you give it, say so in its name, or return a new list instead."],
    life: ["In a spreadsheet, a formula puts its result in a new cell and leaves the first one alone. That's the functional way.", "Python has both: <code>nums.sort()</code> changes the list, <code>sorted(nums)</code> gives you a new one.", "A bank account object can refuse a payment that is too big, because every change goes through its methods.", "Most real programs mix the styles: objects for the structure, functions for working on data."],
    map: [["The board on the wall", "<code>prices</code>, shared and changeable"], ["Pat, who works on the board", "A procedure that changes its argument"], ["Cora and her notebook", "An object with its own state"], ["Her mark \"sale is on\"", "<code>_on_sale</code>, a rule inside the object"], ["Finn's new slip", "The value a pure function returns"]],
    limit: "No style is safe by itself. If you copy Finn's slip onto the board and ask him again, the discount is taken twice as well. In Python <code>_prices</code> is only marked as private: nothing really locks it. A fourth style, declarative (SQL, HTML), only says what you want and leaves the steps to the computer.",
    pre: `def play(ops, prices, make):
    real, cart, result = list(prices), make(prices), None
    for op in ops:
        if op == "p": discount_all(prices)
        elif op == "c": cart.discount()
        elif op == "f": result = discounted(prices)
        else:
            i = int(op[1])
            real[i] = 10 if real[i] >= 90 else real[i] + 10
            prices[i] = real[i]
    return {"prices": prices, "cart": cart._prices, "result": result}`,
    py: ({ first }, acts = []) => `play(${JSON.stringify(first.concat(acts))}, [30, 12, 50, 24], Cart)`,
    out: R => outOf(R.steps[R.steps.length - 1].s), tol: .02,
  });
})();
}
// ==== lang.memory ====
// Four workshops do the same jobs. The trays on the bench (stack) are cleared by themselves everywhere. The yards (heap) are cleared by four different rules.
(() => {
  const RULES = ["manual", "counting", "tracing", "owner"], ROOM = 4, TRAYS = 3, c = x => `<code>${x}</code>`;
  const NAME = { manual: { e: "By hand", c: "C: free", pic: "hand", sub: "if you say so" }, counting: { e: "Counting", c: "Python: count", pic: "tally", sub: "at 0 tickets" }, tracing: { e: "Cleaner", c: "Java: GC", pic: "broom", sub: "on his round" }, owner: { e: "One owner", c: "Rust: owner", pic: "person", sub: "with its tray" } };
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], parts = L => (L.length > 1 ? "parts " : "part ") + and(L), objs = L => (L.length > 1 ? "objects " : "object ") + and(L);
  const once = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);
  // heap of one yard: places, each null or { id, to: [ids it holds a ticket for] }
  const ids = y => y.map(b => b && b.id).filter(Boolean), find = (y, id) => y.find(b => b && b.id === id);
  const reach = (s, y) => { const seen = [], q = s.stack.flat(); while (q.length) { const b = find(y, q.pop()); if (b && !seen.includes(b.id)) { seen.push(b.id); q.push(...b.to); } } return seen; };
  const refs = (s, y, id) => s.stack.flat().filter(x => x === id).length + y.filter(b => b && b.to.includes(id)).length;
  const lost = (s, r) => { const L = reach(s, s.yard[r]); return ids(s.yard[r]).filter(x => !L.includes(x)); };
  const drop = (s, r, test) => { const out = []; s.yard[r] = s.yard[r].map((b, i) => { if (!b || !test(b)) return b; out.push(b.id); s.gone.push([r, i, b.id]); return null; }); return out; };
  const collect = s => { const L = reach(s, s.yard.tracing); return drop(s, "tracing", b => !L.includes(b.id)); };
  const count = s => { let out = [], one; do { one = drop(s, "counting", b => refs(s, s.yard.counting, b.id) === 0); out = out.concat(one); } while (one.length); return out; };

  function press(s, key, add) {
    s.gone = []; s.look = null;
    const n = s.stack.length, top = s.stack[n - 1], no = (e, code) => add(null, s, e, code), open = r => !s.shut.includes(r);
    if (key.slice(0, 4) === "rule") {
      const r = key.slice(4), T = {
        manual: ["Rule: a part goes only when you say so. That's fast and simple, but nobody notices if you forget it, or do it too early.", `${c("malloc")} and ${c("free")}: the programmer decides. That's fast, but a forgotten ${c("free")} is a leak, and an early one leaves a dangling pointer.`],
        counting: ["Rule: for each part, count the tickets that name it. At zero, the part goes at once.", `Reference counting: CPython keeps a count in every object and frees it when the count reaches 0. Two objects that refer to each other never get to 0 by themselves.`],
        tracing: ["Rule: parts pile up until the cleaner comes. He starts at the trays, follows every ticket, and takes what he couldn't reach.", `Tracing garbage collection: start at the stack, follow every reference, free the rest. It's safe, but the garbage waits, and the round itself takes time.`],
        owner: ["Rule: every part belongs to exactly one tray. When that tray is cleared, the part goes with it, unless it was handed over.", `Ownership: the compiler knows the one owner of each value, and puts in the code that frees it where the owner ends. No counting and no rounds while the program runs.`] }[r];
      return no(T[0], T[1]);
    }
    if (key.slice(0, 2) === "at") {
      const r = RULES[+key[2]], b = s.yard[r][+key[3]]; if (!b) return no("This place in the yard is free.", "This part of the heap is free.");
      const L = lost(s, r).includes(b.id), k = refs(s, s.yard[r], b.id); s.look = [r, b.id];
      return no(!L ? `Part ${b.id} is in use: starting from the trays, you can find a ticket for it.` : r === "manual" ? `Part ${b.id} is lost. No tray leads to its ticket any more, so nobody can even ask to take it away.` : r === "tracing" ? `Nobody can reach part ${b.id} any more. It only waits for the cleaner's next round.` : `Nobody can reach part ${b.id}, but another part still has its ticket. So the count isn't zero, and it stays.`,
        !L ? `Object ${b.id} is alive: it can be reached from a frame.${r === "counting" ? ` Its count is ${k}.` : ""}` : r === "manual" ? `Object ${b.id} has <b>leaked</b>: the program has no way to reach a pointer to it, so it can never be freed.` : r === "tracing" ? `Object ${b.id} is garbage. The next ${c("collect()")} frees it.` : `Object ${b.id} can't be reached, but its count is ${k}, because of the cycle.`);
    }
    if (key[0] === "t" && key !== "tie") { const k = +key.slice(1); if (k === n) return press(s, "return", add); return k > n ? no("This tray isn't in use. \"New job\" puts one there.", `There is no such frame now. Press ${c("call()")}.`) : no(`Job ${k} waits. Only the top tray can be cleared.`, `Frame ${k} waits for the call above it. Only the top frame can return.`); }
    if (key === "call") {
      if (n === TRAYS) return no("The bench has room for 3 trays. One more, and the whole pile falls. Finish a job first.", "This small stack holds 3 frames. A real one holds far more, but it's limited too: too many calls inside each other, and you get a <b>stack overflow</b>.");
      s.stack.push([]); s.log.push(["call"]);
      return add([5], s, n && s.next > 2 ? `Another job comes in between. It gets a fresh tray on top, and job ${n} waits again.` : n ? `Before job ${n} can go on, something else must be done first. Job ${n + 1} gets its own tray <b>on top</b>.` : s.next > 1 ? "A new job and a fresh tray. The yards stand just as the last job left them." : "Job 1 gets a tray on the bench. Small things lie on it, and it's gone when the job is done.", n && s.next > 2 ? `A fresh frame, with nothing in it from the earlier call. Frame ${n} waits.` : n ? `A call inside a call: one more <b>frame</b> on top. Frame ${n} waits.` : s.next > 1 ? "A new frame on an empty stack. The heap is still as the last call left it." : `A call puts a <b>frame</b> on the <b>stack</b>, for its local variables. That's only moving a pointer, so it's very fast.`);
    }
    if (key === "round") {
      s.log.push(["round"]); const w = lost(s, "tracing"), all = ids(s.yard.tracing), q = w.length && w.length < all.length ? once(s, "round", { q: { e: `The cleaner's yard holds ${parts(all)}. He comes round now. What does he take away?`, c: `The Java heap holds ${objs(all)}. collect() runs now. What does it free?` }, opts: [{ e: "Everything that is there", c: "Everything on the heap" }, { e: "The part that came first", c: "The oldest object" }, { e: `Only ${parts(w)}`, c: `Only ${objs(w)}` }], a: 2, why: { e: "He starts at the trays and follows the tickets. What he can't reach that way is of no use to anyone.", c: "It marks everything that can be reached from the stack. Only what isn't marked is freed." } }) : null, g = open("tracing") ? collect(s) : [];
      return add([25], s, g.length ? `The cleaner starts at the trays and follows every ticket. ${parts(g).replace("p", "P")} can't be reached that way, so he takes ${g.length > 1 ? "them" : "it"} away.` : "The cleaner follows every ticket and finds nothing to take. The walk was work all the same.", g.length ? `${c("collect()")} marks everything that the stack leads to, and frees the rest: ${objs(g)}. That happens <b>for you</b>, but it takes time and comes later.` : `Everything on the heap can be reached, so nothing is freed. The search still costs time.`, q);
    }
    if (!n) return no("No job is running. Press \"New job\" first.", `No function is running. Press ${c("call()")} first.`);
    if (key === "make") {
      if (ids(s.yard.owner).length === ROOM) return no("All four places are full of parts that are in use. No rule can help here. Finish a job first.", "The heap is full of objects that are still in use. No strategy can free those. Return from a call first.");
      const id = s.next++; s.log.push(["make", id]); let swept = [], shut = [];
      for (const r of RULES) if (open(r)) { let y = s.yard[r], i = y.indexOf(null); if (i < 0 && r === "tracing") { swept = collect(s); y = s.yard[r]; i = y.indexOf(null); } if (i < 0) { s.shut.push(r); shut.push(r); } else y[i] = { id, to: [] }; }
      top.push(id); if (swept.length) s.gone = [];
      const nm = f => and(shut.map(r => `"${NAME[r][f]}"`));
      return add(shut.length ? [9, 10, 11, 12] : swept.length ? [7, 8, 25, 11, 12] : [11, 12], s,
        shut.length ? `No place for part ${id} in ${nm("e")}: ${shut.length > 1 ? "their yards are" : "the yard is"} full of parts that nobody cleared. <b>${shut.length > 1 ? "Those shops have" : "That shop has"} to close</b>, and the others go on.` : swept.length ? `The cleaner's yard was full, so he was called at once and took ${parts(swept)}. Then there was room for part ${id}.` : id === 1 ? `Part 1 is too big for a tray, so it goes into the yard. On the tray lies only a <b>ticket</b> with its number.` : `Part ${id} goes into the yard, and its ticket lies on the tray of job ${n}.`,
        shut.length ? `No room for object ${id} in ${nm("c")}: ${shut.length > 1 ? "their heaps are full of objects that their rules" : "the heap is full of objects that its rule"} didn't free. That's how a <b>memory leak</b> ends: "out of memory".` : swept.length ? `The heap was full, so ${c("make")} ran ${c("collect()")} first. That freed ${objs(swept)}. In a real program, too, it's usually new objects that start a round.` : id === 1 ? `The object is made on the <b>heap</b>. The frame holds only a reference to it, the number 1.` : `Object ${id} is on the heap, and frame ${n} refers to it.`);
    }
    if (key === "tie") {
      if (top.length < 2) return no("You need two parts on the top tray to tie them together. Fetch another one.", `The top frame needs two objects. Press ${c("make()")}.`);
      const [a, b] = top.slice(-2);
      if (s.tied.includes(a + "-" + b)) return no(`Parts ${a} and ${b} are tied together already. Fetch another part, or finish the job and see what happens to them.`, `Objects ${a} and ${b} refer to each other already. Make another one, or return and see what happens to them.`);
      s.tied.push(a + "-" + b); s.log.push(["tie", a, b]);
      if (s.freed.includes(a) || s.freed.includes(b)) s.ghost++;
      for (const r of ["manual", "counting", "tracing"]) { const A = find(s.yard[r], a), B = find(s.yard[r], b); if (A && B && !A.to.includes(b)) { A.to.push(b); B.to.push(a); } }
      if (s.freed.includes(a) || s.freed.includes(b)) return add([14, 15], s, "By hand, one of the two was taken away already. You reach for it and find nothing, or something else in its place. The other shops are fine.", `In C one of them is freed already. Using it now is a <b>use after free</b>: anything can happen. In the other three this can't occur.`);
      return add([14, 15], s, `Part ${a} now holds a ticket for part ${b}, and part ${b} one for part ${a}. With one owner that can't be done: there, a part belongs to one tray only.`, `${c(`heap[${a}]`)} and ${c(`heap[${b}]`)} refer to each other: a <b>cycle</b>. In Rust two plain values can't own each other, so that heap records nothing.`);
    }
    if (key === "free") {
      if (!top.length) return no(`There is no ticket on the tray of job ${n}. So you can't even say which part should go.`, `Frame ${n} holds no reference, so there is nothing you could give to ${c("free()")}.`);
      if (!open("manual")) return no("The yard \"By hand\" had to close. It's too late to tidy up now.", "The C program ran out of memory and stopped. It's too late to free something.");
      const L = top.filter(x => !s.freed.includes(x));
      if (!L.length) { s.ghost++; return no(`By hand, ${parts([top[top.length - 1]])} is gone already. If you take it away twice, you may carry off something that belongs to somebody else.`, `Object ${top[top.length - 1]} is freed already. A <b>double free</b> in C can damage the heap: anything can happen.`); }
      const id = L[L.length - 1]; s.freed.push(id); s.log.push(["free", id]); drop(s, "manual", b => b.id === id);
      return add([17], s, `By hand, part ${id} is taken away, because you said so. But <b>its ticket still lies on the tray</b>. The other shops don't need this: they follow their own rules.`, `${c(`free(${id})`)}: only C needs it. The frame still holds the old number, a <b>dangling pointer</b>. The other three free it by their own rule.`);
    }
    // return, with or without the newest part
    const give = key === "give" ? top[top.length - 1] : null;
    if (key === "give" && !give) return no(`Job ${n} has no part to hand over. Fetch one first, or just finish.`, "This frame has no object to return.");
    if (give && n === 1) return no("Job 1 was the first one. Nobody is waiting to take the part. Press \"Finish\".", "Frame 1 has no caller, so nobody could store the object. Return without it.");
    s.log.push([key, give]); const left = top.filter(x => x !== give), was = { m: lost(s, "manual"), c: lost(s, "counting") }; s.stack.pop(); if (give) s.stack[n - 2].push(give);
    const own = open("owner") ? drop(s, "owner", b => left.includes(b.id)) : [], cnt = open("counting") ? count(s) : [], oc = open("counting"), ring = oc ? lost(s, "counting").filter(x => !was.c.includes(x)) : [], held = oc ? left.filter(x => reach(s, s.yard.counting).includes(x)) : [];
    const lm = open("manual") ? lost(s, "manual").filter(x => !was.m.includes(x)) : [], it = left.length > 1 ? "them" : "it", are = left.length > 1 ? "are" : "is", they = (L, a, b) => L.length > 1 ? "they " + a : "it " + b;
    let q = null;
    if (give) q = s.freed.includes(give) || s.shut.length ? null : once(s, "give", { q: { e: `Job ${n} is done and hands part ${give} to job ${n - 1}. The tray of job ${n} is cleared. What about part ${give} in the yards?`, c: `Frame ${n} returns object ${give} to frame ${n - 1}. What happens to the object on the heap?` }, opts: [{ e: "It goes with the tray", c: "It's freed with the frame" }, { e: "It stays, in every yard", c: "It stays, on every heap" }, { e: "It's copied for job " + (n - 1), c: "It's copied into the next frame" }], a: 1, why: { e: "Only the ticket moves to the other tray. The part never lay on the tray, so clearing the tray doesn't touch it.", c: "Only the reference moves to the caller. In Rust that's a move: frame " + (n - 1) + " is the new owner." } });
    else if (left.length && !left.some(x => s.freed.includes(x)) && left.every(x => cnt.includes(x)) && s.shut.length === 0) q = once(s, "left", { q: { e: `Job ${n} is done, and nobody else has a ticket for ${parts(left)}. In which shops ${are} ${left.length > 1 ? "they" : "it"} cleared away at once?`, c: `Frame ${n} returns, and it held the only reference to ${objs(left)}. Which languages free ${it} at once?` }, opts: [{ e: "In all four, together with the tray", c: "All four, with the frame" }, { e: "Only where the cleaner comes", c: "Only Java, it has a garbage collector" }, { e: "With counting and with one owner", c: "Python and Rust" }], a: 2, why: { e: "The count fell to zero, or the owner is gone. The cleaner comes later, and by hand somebody has to say it.", c: "Python's count reaches 0, and in Rust the owner ends. Java waits for a collection, and C waits for free()." } });
    const bench = n > 1 ? "" : " The bench is empty.";
    const L = [19].concat(give ? [20] : [], [21, 22, 23]);
    if (give && !left.length) { const g = s.freed.includes(give); if (g) s.ghost++; return add([19, 20], s, g ? `Job ${n} hands over the ticket for part ${give}. By hand, that part is gone already, so job ${n - 1} gets a <b>ticket to nothing</b>. In the other shops it's still there.` : `The tray is cleared, but the ticket for part ${give} moves down to job ${n - 1}. So <b>the part outlives the job</b> that fetched it.`, g ? `In C the caller gets a pointer to freed memory. In the other three, object ${give} is still there.` : `The frame is gone, but the caller holds the reference now. That's what the heap is for: objects that <b>outlive the call</b> that made them.`, q); }
    if (!left.length) return add([19], s, `Job ${n} is done, and its tray is cleared. That happens by itself, the same way in every shop.${bench}`, `The frame is popped. That's automatic in every language, and nothing on the heap changes.`, q);
    const G = give ? ` ${n > 1 ? `Part ${give} goes on to job ${n - 1}.` : ""}` : "";
    if (lm.length === left.length && oc && !ring.length && !held.length && !once(s, "told", 1)) return add(L, s, `${G ? `${G.trim()} And ${parts(left)}` : `The same again with ${parts(left)}`}: gone at once with counting and one owner, waiting for the cleaner, <b>lost by hand</b>.`, `${objs(left).replace("o", "O")}: freed at once in Python and Rust, garbage in Java until ${c("collect()")} runs, <b>leaked</b> in C.`, q);
    const tail = lm.length ? `By hand, <b>${lm.length > 1 && lm.join() === ring.join() ? "they" : parts(lm)} ${lm.length > 1 ? "stay" : "stays"} for good</b>.` : left.every(x => s.freed.includes(x)) ? "By hand, you had tidied up in time." : "", tailC = lm.length ? `In C ${ring.length ? "" : `nobody called ${c("free")}: `}${objs(lm)} <b>leaked</b>.` : left.every(x => s.freed.includes(x)) ? `In C ${c("free")} was called in time.` : "";
    add(L, s,
      `${G ? G.trim() + " " : ring.length ? "" : "The tray is cleared, everywhere. "}${ring.length ? `With one owner, the ${G ? "rest goes" : left.length > 1 ? "parts go" : "part goes"} with the tray. But ${parts(ring)} hold each other's tickets, so <b>their counts never get to zero</b>. The cleaner will find them.` : held.length ? `No tray has a ticket for ${parts(held)} now, but another part does, so ${they(held, "stay", "stays")}. Only with one owner, ${parts(left)} ${left.length > 1 ? "go" : "goes"} with the tray.` : `With ${oc ? "counting and " : ""}one owner, ${parts(left)} ${left.length > 1 ? "go" : "goes"} at once. The cleaner comes later.`} ${tail}`,
      `${ring.length ? "" : `${c("stack.pop()")} is the same everywhere. `}${ring.length ? `In Python the cycle keeps the counts above 0, so ${objs(ring)} stay (real Python has an extra collector for that). Java will find them, Rust has freed them.` : held.length ? `${objs(held).replace("o", "O")} can still be reached through another object, so ${they(held, "stay", "stays")}. Rust frees ${objs(left)} with the owner.` : `${oc ? `Python (the count is 0) and Rust (the owner ends) free ${objs(left)} at once.` : `Rust frees ${objs(left)} with the owner.`} Java waits for ${c("collect()")}.`} ${tailC}`, q);
  }
  const fresh = () => ({ stack: [], yard: Object.fromEntries(RULES.map(r => [r, Array(ROOM).fill(null)])), next: 1, gone: [], freed: [], tied: [], shut: [], ghost: 0, look: null, asked: [], log: [] });
  const outOf = s => Object.fromEntries(RULES.map(r => [r, [ids(s.yard[r]).sort((a, b) => a - b), s.shut.includes(r)]]));
  const st = L => ({ first: L.split(" ").filter(Boolean) });
  const LEAK = "call make return call make return call make return call make return", TIE = "call make make tie return round", EARLY = "call call make free give";
  const by = (o, { first }) => o[first.join(" ")] || o.all;   // the text for this example, or the one for all others
  PLAY({
    id: "lang.memory",
    name: { e: "Who clears away what nobody needs?", c: "One stack, and four ways to free the heap" },
    aim: { e: "See four ways to clear a yard, and when each of them takes a part away.", c: "See four ways to free the heap, and when each of them frees an object." },
    story: { e: "Four workshops do the same jobs. Small things lie on a tray. Big parts stand in the yard, and the tray holds only a <b>ticket</b>.", c: "One small program runs in four languages. The <b>stack</b> is the same in all of them, but each one frees its <b>heap</b> in its own way." },
    link: { e: "The tray is the stack, the yard is the heap, and a ticket is a reference. By hand is C, counting is Python, the cleaner is Java, and one owner is Rust.", c: "A frame goes by itself when its call ends. An object on the heap needs a rule: free(), a count of 0, a garbage collector, or the end of its owner." },
    task: { e: "Find out in which yards a part goes when its job is done, and where it stays.", c: "Find out on which heaps an object is freed when its call ends, and where it stays." },
    press: { e: "Press a shop to read its rule. Press a part to learn why it's still there. The top tray finishes the job.", c: "Press a language to read its rule, or an object to learn why it's still there. The top frame returns." },
    watch: inp => by({
      [LEAK]: { e: "How full each of the four yards is after every job.", c: "How full each of the four heaps is after every call." },
      [TIE]: { e: "The two parts that hold each other's tickets. Which rules notice that nobody needs them?", c: "The two objects that refer to each other. Which rules notice that nobody needs them?" },
      [EARLY]: { e: "The ticket on the tray. Is there still a part for it in every yard?", c: "The reference in the frame. Is there still an object for it on every heap?" },
      all: { e: "The moment when a tray is cleared. In which yards does the part go as well?", c: "The moment when a frame is popped. On which heaps does the object go as well?" } }, inp),
    got: inp => by({
      [LEAK]: { e: "By hand, what you forget stays for good. One part does little harm, but the same mistake in every job fills the yard, until there is no place for the next part. The other three rules don't need anybody to remember.", c: "In C, what you forget to free stays until the program ends. One small leak hardly matters, but the same leak in every call fills the heap in the end. The other three rules don't need anybody to remember." },
      [TIE]: { e: "A count only looks at one part. Two parts that hold each other's tickets never get to zero, although nobody needs them. The cleaner starts at the trays instead, and from there no ticket leads to them.", c: "A count only looks at one object. Two objects that refer to each other never get to 0 by themselves, even when nobody needs them. A tracing collector starts at the stack instead, and from there nothing leads to them." },
      [EARLY]: { e: "By hand, you can forget a part, or take it away too early. If it's too early, a ticket leads to nothing, and nobody warns you. The other rules never take a part that is still in use.", c: "By hand, you can forget free, or call it too early. If it's too early, a dangling pointer is left, and C doesn't check for that. The other rules never free an object that is still in use." },
      all: { e: "The trays clear themselves, but a part in the yard can outlive its job. So every shop needs a rule: you say when it goes, a count gets to zero, a cleaner comes, or its one owner is done.", c: "Frames go by themselves, but an object on the heap can outlive its call. So every language needs a rule: you call free (C), a count gets to 0 (Python), a collector runs (Java), or the owner ends (Rust)." } }, inp),
    quiz: {
      q: { e: "You record music in the workshop, and it has to be quiet. With which rule can a noise in the yard surprise you?", c: "A game draws 60 pictures a second. Which way to free memory can make a picture late, at a moment that you don't choose?" },
      opts: [{ e: "You say when a part goes", c: "You call free yourself" }, { e: "A part goes when its owner's job is done", c: "An object goes when its owner goes out of scope" }, { e: "A cleaner comes when the yard is full", c: "A collector runs when the heap is full" }], a: 2,
      why: { e: "The yard can be full in the middle of a song, and then the cleaner starts his round. With the other two rules, you know beforehand when a part goes.", c: "The heap can be full in the middle of a picture. Then the collector starts, and its work takes time. With the other two, the code shows where an object is freed. Modern collectors keep their pauses short, but the moment isn't yours." } },
    start: st("call make call make return call make give round return"),
    turn: { inp: { first: ["call", "call", "make", "make", "give", "round", "return"] }, e: "Now job 2 fetches both parts and hands one of them down. Which part goes first, and where?", c: "Now call 2 makes both objects and returns one. Which one is freed first, and where?" },
    tries: [
      { n: { e: "Forget it again and again", c: "Leak until it's full" }, inp: st(LEAK) },
      { n: { e: "Two parts tied together", c: "A cycle" }, inp: st(TIE) },
      { n: { e: "Taken away too early", c: "Freed too early" }, inp: st(EARLY) },
      { n: { e: "Empty bench", c: "Empty stack" }, inp: st("") },
    ],
    random(r) { const K = ["call", "make", "make", "return", "give", "free", "round", "tie"], o = ["call", "make"]; for (let i = 0; i < 8; i++) o.push(K[Math.floor(r() * 8)]); return { first: o }; },
    hint: { e: "There are more buttons than the first three: send the cleaner and, when a ticket lies on the tray, take its part away, hand it over, or tie two parts together.", c: "There are more calls than the first three: collect() and, when the frame holds a reference, free(), finish(give) and tie()." },
    code: R`stack = []  # frames: lists of numbers
heap = {}   # number: what it refers to

def call():
    stack.append([])
def make(n, rule):
    if len(heap) == 4 and rule == "tracing":
        collect()
    if len(heap) == 4:
        raise MemoryError
    heap[n] = []
    stack[-1].append(n)
def tie(a, b):
    heap[a].append(b)
    heap[b].append(a)
def free(n):
    del heap[n]
def finish(rule, give=None):
    frame = stack.pop()
    if give: stack[-1].append(give)
    left = [n for n in frame if n != give]
    if rule == "owner": drop(left)
    if rule == "counting": drop_zero()
def collect():
    drop(set(heap) - follow(stack))`,
    run({ first }, add) {
      const s = fresh();
      add(null, s, `Four yards with four places each, and an empty bench. Every shop does every job at the same moment.${first.length ? "" : " Nothing has been fetched yet."}`, `Nothing has run yet. ${c("stack")} is the same for all four, but each language has its own ${c("heap")} with room for 4 objects.`);
      first.forEach(k => press(s, k, add));
      return outOf(s);
    },
    act(s, key, add, inp, o) { let E = o && o.skipped ? "The example was played to its end first. " : ""; press(s, key, (l, x, e, code, q) => { add(l, x, E + e, E + code, q); E = ""; }); },
    acts(s) {
      const n = s.stack.length, e = !n, top = s.stack[n - 1] || [], A = [{ k: "call", n: { e: "New job", c: "call()" }, ic: "plus" }, { k: "make", n: { e: "Fetch a part", c: "make()" }, ic: "box", off: e }, { k: "return", n: { e: "Finish", c: "finish()" }, ic: "check", off: e }, { k: "round", n: { e: "Send the cleaner", c: "collect()" }, ic: "sync", more: true }];
      // the rarer ones appear when there is something to use them on
      if (top.length) A.push({ k: "free", n: { e: "Take away", c: "free()" }, ic: "trash", more: true });
      if (top.length && n > 1) A.push({ k: "give", n: { e: "Finish + give", c: "finish(give)" }, ic: "reply", more: true });
      if (top.length > 1) A.push({ k: "tie", n: { e: "Tie two parts", c: "tie()" }, ic: "link", more: true });
      return A;
    },
    draw(s, { code }) {
      const N = [], n = s.stack.length, X = code ? [150, 208, 266, 324] : [147, 205, 263, 321], T = [];
      N.push({ k: "t1", x: 180, y: 12, r: .1, v: code ? "STACK: the same in every language" : "The bench: the same in every shop" }, { k: "t2", x: 180, y: 148, r: .1, v: code ? "HEAP: one for each language" : "The yards: four shops, four rules" });
      for (let i = 0; i < TRAYS; i++) {
        const f = s.stack[i], y = 114 - i * 35, job = `${code ? "Frame" : "Job"} ${i + 1}`;
        N.push({ k: "t" + "abc"[i], x: 180, y, box: true, bw: code ? 250 : 344, tap: "t" + (i + 1), lbl: f ? `${code ? "Frame" : "Tray of job"} ${i + 1}${i === n - 1 ? ". Press to finish it" : ", waiting"}` : code ? "Room for a frame" : "Room for a tray", v: f && code ? `${job}: ${f.length ? `refers to ${f.join(", ")}` : "[]"}` : "", cls: !f ? "dim" : i === n - 1 ? code ? "on" : "seen" : "wait" });
        // the tickets are drawings of their own, so that you see one move down to the next tray
        if (f && !code) T.push({ k: "j" + i, x: 38, y, r: .1, v: job }, ...(f.length ? f.map((id, j) => ({ k: "ticket" + id, x: 96 + j * 66, y, pw: 28, pic: "ticket", lab: "right", v: "no. " + id })) : [{ k: "none" + i, x: 118, y, r: .1, v: "empty tray" }]));
      }
      N.push(...T);
      RULES.forEach((r, j) => {
        const y = 181 + j * 40, L = lost(s, r), shut = s.shut.includes(r);
        N.push({ k: "r" + r, y, ...(code ? { x: 59, box: true, bw: 112 } : { x: 18, pw: 32, pic: NAME[r].pic, lab: "right", sub: NAME[r].sub }), v: code ? NAME[r].c : NAME[r].e, tap: "rule" + r, lbl: `${code ? NAME[r].c : NAME[r].e}. Press to read the rule`, cls: shut ? "bad" : "" });
        // 1→2: part 1 holds a ticket for part 2
        s.yard[r].forEach((b, i) => { const g = s.gone.find(x => x[0] === r && x[1] === i), w = b && L.includes(b.id), num = b && b.id + (b.to.length ? "→" + b.to.join() : ""), word = b && b.to.length > 1 ? "" : " lost"; N.push({ k: r + i, x: X[i], y, box: true, bw: 54, tap: "at" + j + i, lbl: b ? `${code ? "Object" : "Part"} ${b.id}${w ? r === "tracing" ? ", waiting for the cleaner" : ", lost" : ", in use"}. Press to see why it's there` : "A free place", v: b ? w ? r === "tracing" ? b.id + " waits" : num + word : num : g ? g[2] + " gone" : "", cls: b ? s.look && s.look[0] === r && s.look[1] === b.id ? "on" : w ? r === "tracing" ? "wait" : "bad" : "seen" : "dim" }); });
      });
      return [
        { t: "graph", h: 322, mw: 470, can: code ? "Press a language, an object or a frame" : "Press a shop, a part or a tray", alt: code ? "The stack above, four heaps below" : "The bench above, four yards below", nodes: N, edges: [] },
        ...(s.shut.length ? [{ t: "text", more: true, cls: "bad", v: code ? `Out of memory: ${and(s.shut.map(r => NAME[r].c))}` : `No room left, closed: ${and(s.shut.map(r => NAME[r].e))}` }] : []),
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Do a day with 3 parts and leave all four yards empty, with no shop closed", c: "Make at least 3 objects and end with four empty heaps" }, hint: { e: "Three rules work alone. What must you do for the yard \"By hand\", and how long may a ticket be needed?", c: "Three rules work alone. What must you do for C, and when is it safe?" }, how: { e: "You take each part away while its tray is still there. The other yards follow their own rules, and the cleaner goes round at the end.", c: "You free each object before its frame goes. Python and Rust free theirs with the frame, and the collector of Java runs at the end." }, ok: x => x.s.next > 3 && !x.s.shut.length && !x.s.ghost && !x.s.stack.length && RULES.every(r => !ids(x.s.yard[r]).length), by: { inp: st(""), acts: ["call", "make", "free", "make", "free", "make", "free", "return", "round"] } },
      { n: { e: "Leave parts in the \"Counting\" yard that nobody can use, with the yard \"By hand\" empty", c: "Leak memory in Python, with counting alone, while the heap of C is empty" }, hint: { e: "A count only gets to zero when nobody has a ticket. What if two parts hold each other's?", c: "A count only gets to 0 when nothing refers to the object. What if two refer to each other?" }, how: { e: "Parts 1 and 2 hold each other's tickets, so their counts stay at 1. By hand, you took both away in time.", c: "Objects 1 and 2 refer to each other, so their counts stay at 1. In C, you have freed both in time." }, ok: x => lost(x.s, "counting").length > 0 && !ids(x.s.yard.manual).length, by: { inp: st(""), acts: ["call", "make", "make", "tie", "free", "free", "return"] } },
      { n: { e: "Make only the shop \"By hand\" run out of room", c: "Run out of memory in C only" }, hint: { e: "Four places, and nobody remembers the old parts. In which yard does a part wait for you?", c: "Four places, and nobody calls free. In which language does that matter?" }, how: { e: "Every job leaves one part behind in the yard \"By hand\". The fifth finds no place. The other rules clear up by themselves.", c: "Every call leaks one object in C. The fifth make() finds no place. In the other languages, the old ones are freed." }, ok: x => x.s.shut.join() === "manual", by: { inp: st(""), acts: ["call", "make", "return", "call", "make", "return", "call", "make", "return", "call", "make", "return", "call", "make"] } },
    ],
    think: ["Ask <b>how long something must live</b>. Only during this call? Then the stack is enough. Longer than the call? Then it's on the heap, and somebody must free it.", "For every language ask: who frees the heap, when, and what can go wrong? A leak, a pointer to freed memory, a pause, or more rules while you write the code.", "Deep recursion needs one frame for every step, and the stack is small. If the depth depends on the input, keep your own list of work to do: that list is on the heap."],
    life: ["A program that gets slower for days, and is fine after a restart, often has a memory leak.", "Phones close apps in the background when memory runs short.", "Many games free or reuse memory with great care, because a pause for collecting would be seen on the screen."],
    map: [["A tray on the bench", "A stack frame"], ["A part in the yard", "An object on the heap"], ["A ticket with a number", "A reference or a pointer"], ["\"Take away\"", "<code>free()</code> in C"], ["Counting the tickets", "Reference counting: Python, Swift"], ["The cleaner's round", "Tracing garbage collection: Java, Go, JavaScript"], ["One tray owns the part", "Ownership in Rust"]],
    limit: "This is a small model with 4 places and 3 trays. In its code, two small helpers aren't shown: <code>follow</code> collects every number it can reach from the stack, and <code>drop_zero</code> frees what no number refers to. Real Python also has a collector that finds cycles, so there tied parts go in the end. Real Rust can leak cycles too, if you ask for shared ownership (Rc). In Python every object is on the heap, even a small number.",
    pre: `def follow(stack):
    seen, todo = set(), [n for f in stack for n in f]
    while todo:
        n = todo.pop()
        if n in heap and n not in seen:
            seen.add(n); todo += heap[n]
    return seen
def drop(left):
    for n in left: heap.pop(n, None)
def drop_zero():
    while True:
        named = [n for f in stack for n in f] + [n for r in heap.values() for n in r]
        zero = [n for n in heap if n not in named]
        if not zero: return
        drop(zero)
def play(ops):
    rules = ("manual", "counting", "tracing", "owner")
    world = {r: ([], {}) for r in rules}
    shut = {r: False for r in rules}
    for op, *a in ops:
        for rule in rules:
            if shut[rule]: continue
            stack[:] = world[rule][0]; heap.clear(); heap.update(world[rule][1])
            if op == "call": call()
            elif op == "make":
                try: make(a[0], rule)
                except MemoryError: shut[rule] = True
            elif op == "tie":
                if rule != "owner" and a[0] in heap and a[1] in heap and a[1] not in heap[a[0]]: tie(*a)
            elif op == "free":
                if rule == "manual": free(a[0])
            elif op == "round":
                if rule == "tracing": collect()
            else: finish(rule, a[0])
            world[rule] = (list(stack), dict(heap))
    return {r: [sorted(world[r][1]), shut[r]] for r in rules}`,
    py({ first }, acts) {
      const s = fresh(); for (const k of first.concat(acts)) press(s, k, () => {});
      return `play(${JSON.stringify(s.log).replace(/null/g, "None")})`;
    },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== lang.gc ====
// Garbage collection: boxes whose keys lie in other boxes. Follow the keys from the hook (mark and sweep), or only count the keys (reference counting).
(() => {
  const B = ["A", "B", "C", "D", "E", "F", "G"], POS = { A: [64, 96], G: [180, 96], E: [296, 96], B: [64, 172], C: [180, 172], F: [296, 172], D: [64, 248] };
  // the same places in the everyday picture, which has drawings, and the side where each name stands (free of arrows)
  const POSE = { A: [66, 106, "left"], G: [180, 106, "right"], E: [294, 106, "right"], B: [66, 190, "left"], C: [180, 190, "left"], F: [294, 190, "right"], D: [66, 274, "left"] };
  const ALL = ["0-A", "0-G", "0-E", "A-B", "A-C", "B-D", "D-B", "G-C", "C-F", "E-F", "F-E"], BEND = { "B-D": 13, "D-B": 13, "E-F": 13, "F-E": 13 };
  const OFF = ["0-G", "0-E", "C-F"], START = ALL.filter(e => !OFF.includes(e));
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cc = L => and(L.map(x => `<code>${x}</code>`)), py = L => "[" + L.map(x => `"${x}"`).join(", ") + "]";
  const heapOf = links => Object.fromEntries(B.map(b => [b, links.filter(e => e[0] === b).map(e => e[2])])), rootsOf = links => links.filter(e => e[0] === "0").map(e => e[2]);
  const keys = n => n === 1 ? "1 key" : n + " keys", box = L => (L.length > 1 ? "Boxes " : "Box ") + and(L);
  const reach = (heap, roots) => { const s = new Set(roots), q = [...roots]; while (q.length) for (const x of heap[q.pop()] || []) if (!s.has(x)) { s.add(x); q.push(x); } return s; };
  PLAY({
    id: "lang.gc",
    name: { e: "Which boxes can nobody open any more?", c: "Mark and sweep, or count the references" },
    aim: { e: "See how the caretaker finds the boxes that nobody can open any more.", c: "See how a garbage collector finds the objects that a program can't reach any more." },
    story: { e: "Seven locked boxes stand in a cellar. A key hangs on the hook or lies <b>inside</b> a box. What nobody can open should go.", c: "Objects on the <b>heap</b> refer to each other. The <b>roots</b> are the program's variables. What the program can't reach should be freed." },
    link: { e: "A box is an object in memory, a key is a reference, and the hook is a variable of the running program. The caretaker is the garbage collector.", c: "Start at the roots, follow every reference, and mark what you reach. What has no mark is garbage, even if other garbage still refers to it." },
    task: { e: "Find out which boxes get a sticker, and which ones are thrown out.", c: "Find out which objects get a mark, and which ones are freed." },
    press: { e: "Press an arrow to take that key away, and again to put it back. The faint arrows are keys that you can add.", c: "Press an arrow to remove that reference, and again to put it back. The faint ones can be added." },
    watch: ({ mode }) => mode === "mark" ? { e: "The boxes that have no sticker at the end. Is there still a key to any of them?", c: "The objects that have no mark at the end. Does something still refer to any of them?" }
      : { e: "The numbers. Can a box have a number above 0, although nobody can open it?", c: "The counts. Can an object have a count above 0, although the program can't reach it?" },
    got: ({ mode }) => mode === "mark" ? { e: "What matters is whether you can still get to a box, not whether a key to it exists. So the caretaker starts at the hook and follows every key. A box without a sticker can go, even if other boxes hold its key.", c: "What matters is whether the program can still get to an object, not whether something refers to it. So the search starts at the roots and follows every reference. What isn't marked is freed, even a cycle." }
      : { e: "Counting needs no search: a box goes as soon as no key to it exists. But a number can't tell you whether anybody can get to the key. Two boxes that hold each other's keys stay for ever.", c: "Counting needs no search: an object goes as soon as its count is 0. But a count can't tell you whether a root leads to the object. An unreachable cycle stays, so CPython also has a cycle collector." },
    quiz: {
      q: { e: "Box 1 holds the key to box 2, box 2 the key to box 3, and so on up to box 100. The only key to box 1 is lost. How many boxes can nobody open now?", c: "A singly linked list has 100 nodes. Only one variable leads to it, to the first node. You set this variable to None. How many nodes can be freed?" },
      opts: [{ e: "Only box 1", c: "Only the first one" }, { e: "All 100", c: "All 100" }, { e: "None: all the other keys still exist", c: "None: the nodes still refer to each other" }], a: 1,
      why: { e: "The key to box 2 is locked in box 1, the key to box 3 is locked in box 2, and so on. One lost key cuts off everything behind it.", c: "The only way to the other nodes was through the first one. No root leads there now, so the whole list is garbage. Counting gets there too: each node that goes takes the next count down to 0." } },
    start: { mode: "mark", links: START },
    turn: { inp: { mode: "mark", links: START.filter(e => e !== "A-C") }, e: "Box A has lost its key to C, but box G still holds one. Is C safe?", c: "A no longer refers to C, but G still does. Does C survive?" },
    inputs: [{ k: "mode", n: { e: "The caretaker", c: "Collector" }, t: "pick", opts: [["mark", { e: "Follows the keys", c: "Mark and sweep" }], ["count", { e: "Counts the keys", c: "Reference counts" }]] }],
    tries: [
      { n: { e: "Take A's key off the hook", c: "Drop the last root" }, inp: { mode: "mark", links: START.filter(e => e !== "0-A") } },
      { n: { e: "Only count the keys", c: "Counting and a cycle" }, inp: { mode: "count", links: START } },
      { n: { e: "Counting, and no key to F is left", c: "Counting, and E no longer refers to F" }, inp: { mode: "count", links: START.filter(e => e !== "E-F") } },
    ],
    random: r => ({ mode: r() < .6 ? "mark" : "count", links: ALL.filter(e => r() < (OFF.includes(e) ? .3 : .78)) }),
    hint: { e: "Every arrow is a key. Press one to take that key away, and press it again to put it back. The faint arrows are keys you can add.", c: "Press an arrow to remove that reference (like <code>del</code>), and again to put it back. The faint ones can be added." },
    code: ({ mode }) => mode === "mark" ? R`def collect(heap, roots):
    marked, stack = set(), list(roots)
    while stack:
        obj = stack.pop()
        if obj in marked:
            continue
        marked.add(obj)
        stack.extend(heap[obj])
    for obj in list(heap):
        if obj not in marked:
            del heap[obj]
    return sorted(heap)` : R`def count_refs(heap, roots):
    count = dict.fromkeys(heap, 0)
    for obj in roots:
        count[obj] += 1
    for obj in heap:
        for ref in heap[obj]:
            count[ref] += 1
    zero = [obj for obj in heap if count[obj] == 0]
    while zero:
        obj = zero.pop()
        for ref in heap.pop(obj):
            count[ref] -= 1
            if count[ref] == 0:
                zero.append(ref)
    return sorted(heap)`,
    run({ mode, links }, add) {
      const heap = heapOf(links), roots = rootsOf(links), alive = reach(heap, roots), into = b => links.filter(e => e[2] === b).map(e => e[0]);
      const s = { heap, marked: [], stack: [], count: null, now: null, use: [], gone: [], out: null, end: false, sweep: false };
      if (mode === "mark") {
        s.stack = roots.slice(); s.use = roots.map(x => "0-" + x);
        add([2], s, roots.length ? `The caretaker starts at the hook. The ${roots.length > 1 ? "keys" : "key"} to ${and(roots)} ${roots.length > 1 ? "hang" : "hangs"} there, and that is all anyone can begin with.` : "The hook is empty. There is no key to begin with.", roots.length ? `The search starts from the roots: <code>stack</code> is <code>${py(roots)}</code>. Nothing is marked yet.` : "There are no roots, so <code>stack</code> starts empty.");
        let dup = 0;
        while (s.stack.length) {
          const b = s.stack.pop(); s.now = b; s.use = [];
          if (s.marked.includes(b)) {
            const q = dup++ ? null : { q: { e: `The next key is for box ${b}, which already has a sticker. What now?`, c: `${b} comes off the stack, but it's marked already. What now?` }, opts: [{ e: "Open it and take its keys again", c: "Push its references again" }, { e: "Put the key aside and go on", c: "Skip it and go on" }, { e: "Throw it out: two keys is one too many", c: "Free it: it was found twice" }], a: 1, why: { e: "Without stickers, two boxes with each other's keys would send the caretaker round and round for ever.", c: "The marks stop the search from going round a cycle for ever. Each object is handled once." } };
            add([3, 4, 5, 6], s, `Box ${b} has its sticker already. The caretaker puts this key aside, so nobody walks in circles.`, `<code>${b}</code> is in <code>marked</code>, so <code>continue</code>. That's how the search survives cycles.`, q); continue;
          }
          s.marked.push(b); const N = heap[b]; s.stack.push(...N); s.use = N.map(x => b + "-" + x);
          add([3, 4, 5, 7, 8], s, `Box ${b} opens and gets a sticker: <b>it can be reached</b>. ${N.length ? `Inside ${N.length > 1 ? "are the keys" : "is the key"} to ${and(N)}.` : "There is no key inside."}`, `<code>${b}</code> is reachable, so it goes into <code>marked</code>. ${N.length ? `${N.length > 1 ? "Its references" : "Its reference"} ${cc(N)} ${N.length > 1 ? "go" : "goes"} on the stack.` : "It holds no references."}`);
        }
        s.now = null; s.use = []; s.sweep = true;
        const dead = B.filter(b => !s.marked.includes(b)); let q1 = 0, q2 = 0;
        if (!dead.length) add([9, 10], s, "Now the caretaker looks at every box. Each one has a sticker, so nothing may go.", "The sweep looks at every object. All of them are marked, so nothing is freed.");
        for (const b of dead) {
          const from = into(b), pair = heap[b].find(x => heap[x] && heap[x].includes(b) && !alive.has(x)), to = heap[b].filter(x => alive.has(x)); let q = null;
          if (pair && !q1++) q = { q: { e: `No keys are left to try. ${b} and ${pair} have no sticker, but each holds the other's key. What happens to them?`, c: `Marking is over. ${b} and ${pair} refer to each other. What does the sweep do?` }, opts: [{ e: "Both stay: there is a key to each", c: "Keeps both: both are referenced" }, { e: "One goes and one stays", c: "Frees one of them" }, { e: "Both go", c: "Frees both" }], a: 2, why: { e: `The key to ${b} is locked in ${pair}, and the key to ${pair} is locked in ${b}. A key only helps if you can get to it.`, c: "What counts is a path from a root, not whether something refers to you. So a cycle is no problem here." } };
          else if (to.length && !q2++) q = { q: { e: `Box ${b} has no sticker, but it holds a key to ${to[0]}, which stays. Is ${b} safe?`, c: `${b} isn't marked, but it refers to ${to[0]}, which is. Is ${b} kept?` }, opts: [{ e: "No, the caretaker throws it out", c: "No, it's freed" }, { e: "Yes, it belongs to a box that stays", c: "Yes, it's connected to a live object" }], a: 0, why: { e: `A key to ${to[0]} helps you into ${to[0]}, not into ${b}. Someone would need a key to ${b}.`, c: `References have a direction. ${b} pointing at a live object doesn't let anyone get to ${b}.` } };
          delete heap[b]; s.now = b; s.gone.push(b);
          add([9, 10, 11], s, `Box ${b} has no sticker, so it goes. ${from.length ? `Every key to it was locked in ${and(from)}, out of everyone's reach.` : "No key to it was left anywhere."}`, `<code>${b}</code> isn't marked, so it's garbage. ${from.length ? `${cc(from)} ${from.length > 1 ? "refer" : "refers"} to it, but no root leads there.` : "Nothing refers to it."}`, q);
        }
        s.now = null; s.end = true; s.out = Object.keys(heap).sort(); const E = and(dead);
        add([12], s, `${dead.length ? `${box(dead)} ${dead.length > 1 ? "were" : "was"} thrown out, and nobody will ever miss ${dead.length > 1 ? "them" : "it"}.` : "Nothing was thrown out."}`, `Returns <code>${py(s.out)}</code>. ${dead.length ? `The memory of ${cc(dead)} can be used again.` : "Everything was reachable."}`);
      } else {
        s.count = Object.fromEntries(B.map(b => [b, 0])); roots.forEach(b => s.count[b]++); s.use = roots.map(x => "0-" + x);
        add(roots.length ? [2, 3, 4] : [2, 3], s, `This caretaker doesn't follow the keys, but only counts them: how many are there to each box? ${roots.length ? "The keys on the hook come first." : "The hook comes first, but it's empty."}`, `Every object gets a counter. ${roots.length ? `The roots add one ${roots.length > 1 ? "each " : ""}to ${cc(roots)}.` : "There are no roots, so all stay at 0."}`);
        B.forEach(b => heap[b].forEach(x => s.count[x]++)); s.use = links.filter(e => e[0] !== "0");
        add(s.use.length ? [5, 6, 7] : [5, 6], s, s.use.length ? "Then come the keys that lie inside boxes. Whether anyone can get to those keys, the caretaker doesn't ask." : "No box has a key inside, so nothing is added.", s.use.length ? "Each reference from one object to another adds one too. Whether that object can be reached plays no part." : "No object holds a reference, so the counts stay.");
        const zero = B.filter(b => !s.count[b]), Z = zero.slice(); s.use = []; s.stack = zero;
        const lost = b => !alive.has(b), pair = B.find(b => s.count[b] && lost(b));
        add([8], s, zero.length ? `No key exists for ${and(zero)}. So ${zero.length > 1 ? "they" : "it"} can go.` : "At least one key exists for every box. So nothing may go.", zero.length ? `Nothing refers to ${cc(zero)}: the count is 0.` : "No count is 0, so <code>zero</code> is empty.", { q: { e: "Which boxes may this caretaker throw out?", c: "Which objects may be freed with only these counts?" }, opts: [{ e: "Those nobody can get to", c: "Those no root leads to" }, { e: "Those to which no key exists", c: "Those with a count of 0" }, { e: "Those with no key inside", c: "Those that refer to nothing" }], a: 1, why: { e: "The number on the box is all this caretaker knows.", c: "The count is all there is to go by. It's quick, but it says nothing about paths from a root." } });
        while (zero.length) {
          const b = zero.pop(), N = heap[b], fresh = []; delete heap[b]; s.now = b; s.gone.push(b); s.use = N.map(x => b + "-" + x);
          for (const x of N) if (!--s.count[x]) { zero.push(x); fresh.push(x); }
          add(!N.length ? [9, 10, 11] : fresh.length ? [9, 10, 11, 12, 13, 14] : [9, 10, 11, 12, 13], s, `Box ${b} goes${N.length ? `, and the ${N.length > 1 ? "keys" : "key"} to ${and(N)} inside ${N.length > 1 ? "go" : "goes"} with it. ${fresh.length ? `That was the last key to ${and(fresh)}, so ${fresh.length > 1 ? "they go" : "it goes"} too.` : `Another key to ${N.length > 1 ? "each of them" : N[0]} still exists.`}` : ". It had no key inside, so no number changes."}`,
            `<code>${b}</code> is freed at once. ${N.length ? `Its references go too: ${N.map(x => `<code>count["${x}"]</code> drops to ${s.count[x]}`).join(", ")}.${fresh.length ? " A 0 means it's next." : ""}` : "It held no references, so no other count changes."}`);
        }
        s.now = null; s.use = []; s.end = true; s.out = Object.keys(heap).sort(); const L = s.out.filter(lost);
        add([9, 15], s, L.length ? `${box(L)} ${L.length > 1 ? "stay" : "stays"} for ever, though nobody can open ${L.length > 1 ? "them" : "it"}. The keys that count for them are locked away inside.` : `${zero.length || Z.length ? "Nothing useless is left" : "Every box can still be opened"}, so counting was enough this time.`,
          L.length ? `Returns <code>${py(s.out)}</code>. ${cc(L)} can't be reached, but a cycle keeps ${L.length > 1 ? "their counts" : "its count"} above 0: a leak. That's why CPython adds a cycle collector.` : `Returns <code>${py(s.out)}</code>. Without an unreachable cycle, counting frees all the garbage.`, L.length && pair ? { q: { e: `The caretaker is finished. ${box(L)} ${L.length > 1 ? "are" : "is"} still there. Can anyone open ${L.length > 1 ? "them" : "it"}?`, c: `The loop is over, and ${and(L)} ${L.length > 1 ? "are" : "is"} still on the heap. Can the program use ${L.length > 1 ? "them" : "it"}?` }, opts: [{ e: "Yes, keys to them exist", c: "Yes, the count is above 0" }, { e: "No, those keys are locked away too", c: "No, no root leads there" }], a: 1, why: { e: "The keys exist, but they lie in boxes that are locked themselves. Counting can't see that.", c: "The references come from objects that can't be reached either. Counting alone never frees such a cycle." } } : null);
      }
      return s.out;
    },
    draw(s, { inp, code }) {
      const mark = inp.mode === "mark", gone = b => s.gone.includes(b), M = new Set(s.marked);
      const cls = b => gone(b) ? s.now === b ? "bad" : "dim" : b === s.now ? "on" : M.has(b) ? "ok" : s.stack.includes(b) ? "wait" : "";
      return [
        { t: "graph", h: code ? 272 : 304, mw: 480, can: code ? "Press an arrow to remove or add it" : "Press an arrow to take or add that key", cap: mark ? (code ? "references (check = marked)" : "An arrow is a key: from where it lies to its box") : code ? "references, and the count of each object" : "The number is how many keys to that box exist", alt: "Seven boxes, and arrows for the keys", nodes: [{ k: "0", x: 180, ...(code ? { y: 22, box: true, bw: 126 } : { y: 24, pw: 42, pic: "key", lab: "right" }), v: code ? "roots" : "the hook", cls: s.use.some(e => e[0] === "0") ? "on" : "" }, ...B.map(b => ({ k: b, ...(code ? { x: POS[b][0], y: POS[b][1], box: true, bw: 62 } : { x: POSE[b][0], y: POSE[b][1], pw: 44, pic: "box", lab: POSE[b][2] }), v: gone(b) ? (code ? "freed" : "gone") : s.count ? `${b}: ${s.count[b]}` : b, cls: cls(b) }))],
          edges: ALL.map(e => { const cut = !inp.links.includes(e), a = e[0] === "0" ? (code ? "root" : "hook") : e[0]; return { a: e[0], b: e[2], k: e, dir: true, bend: BEND[e], tap: e, lbl: code ? `Reference from ${a} to ${e[2]}: ${cut ? "not there, press to add" : "press to remove"}` : `Key to ${e[2]} ${e[0] === "0" ? "on the hook" : "in box " + a}: ${cut ? "not there, press to add" : "press to take away"}`, cls: cut ? "dim" : s.use.includes(e) ? "on" : "" }; }) },
        { t: "list", more: !code, kind: "stack", cap: mark ? (code ? "stack (top first)" : "Keys in hand, the next one first") : code ? "zero (last one first)" : "No key left, will be thrown out", items: s.stack.map((v, i) => ({ v, k: v + s.stack.slice(0, i).filter(x => x === v).length })), empty: code ? "[]" : "none" },
      ];
    },
    tap: (k, s, inp) => ALL.includes(k) ? { inp: { ...inp, links: ALL.filter(e => e === k ? !inp.links.includes(e) : inp.links.includes(e)) } } : null,
    goals: [
      { n: { e: "Save both E and F by adding a single key", c: "Mark and sweep: keep E and F by adding one reference" }, hint: { e: "E and F hold each other's keys. Which boxes does the caretaker open anyway?", c: "E and F refer to each other. Which objects are reached anyway?" }, how: { e: "Box C gets a sticker, and now the key to F lies inside. So F is opened too, and in F lies the key to E.", c: "C is reached, and now it refers to F. So F is marked too, and F refers to E." }, ok: x => x.end && x.inp.mode === "mark" && x.result.includes("E") && x.result.includes("F") && x.inp.links.length === START.length + 1 && START.every(e => x.inp.links.includes(e)), by: { inp: { mode: "mark", links: ALL.filter(e => START.includes(e) || e === "C-F") } } },
      { n: { e: "Follow the keys. Take one key away from the start, so that only A and C stay", c: "Mark and sweep: remove one reference, so that only A and C survive" }, hint: { e: "The way to D goes through another box. Which key opens that one first?", c: "The way to D goes through another object. Which reference leads to that one first?" }, how: { e: "Without A's key to B, nobody can open B. D goes too, because its only key lies in B.", c: "A no longer refers to B, so B isn't reached. Nor is D, because only B refers to it." }, ok: x => x.end && x.inp.mode === "mark" && x.result.join("") === "AC" && x.inp.links.length === START.length - 1, by: { inp: { mode: "mark", links: START.filter(e => e !== "A-B") } } },
      { n: { e: "Let the caretaker count, and leave 4 boxes standing that nobody can open", c: "Reference counts: leak 4 objects that no root can reach" }, hint: { e: "E and F stay already, because they hold each other's keys. Which other two boxes do the same?", c: "E and F leak already, because they refer to each other. Which other two do the same?" }, how: { e: "B and D hold each other's keys. Without A's key to B nobody can open them, but each still counts one key, so they stay like E and F.", c: "B and D refer to each other. Without A's reference to B nobody can reach them, but their counts stay at 1, so they leak like E and F." }, ok: x => x.end && x.inp.mode === "count" && (h => x.result.filter(b => !reach(h, rootsOf(x.inp.links)).has(b)).length >= 4)(heapOf(x.inp.links)), by: { inp: { mode: "count", links: START.filter(e => e !== "A-B") } } },
    ],
    think: ["Ask \"can the program still <b>get to</b> it?\", not \"does something point at it?\". Start at the variables and follow the arrows.", "Memory keeps growing though there is a collector? Then look for the arrow that is still there: a global list, a cache, a listener nobody removed.", "Following everything takes time, and that's where pauses come from. Counting spreads the work out, but it can't see cycles."],
    life: ["Java, Go and JavaScript find garbage by following references from the roots.", "CPython counts references, and has an extra collector that looks for cycles. You can call it: <code>gc.collect()</code>.", "Git does the same with old commits: what no branch or tag leads to can be cleaned up by <code>git gc</code> after a while."],
    map: [["A box", "An object on the heap"], ["A key to it", "A reference"], ["The hook by the door", "The roots: variables on the stack and globals"], ["The sticker", "<code>marked</code>"], ["Throwing out boxes without a sticker", "The sweep: <code>del heap[obj]</code>"], ["The number of keys to a box", "<code>count[obj]</code>, the reference count"]],
    limit: "Our caretaker works while nobody else is in the cellar. Many real collectors run while the program goes on changing references, and look at young objects more often than old ones. Real reference counting also changes the numbers as references come and go, not in one round.",
    py: ({ mode, links }) => `${mode === "mark" ? "collect" : "count_refs"}(${JSON.stringify(heapOf(links))}, ${JSON.stringify(rootsOf(links))})`,
  });
})();
// ==== lang.c ====
// C and pointers: a slip of paper with a garden bed's number on it. Nothing checks where you walk from there, or whether the bed is still yours.
(() => {
  // in the everyday view a value is a plant: 7 = flowers, 3 = berries, 5 = mint
  const SIZE = 8, FL = { p: 7, q: 3, r: 5 }, GROWS = { 7: "flowers", 3: "berries", 5: "mint" }, WHO = { q: "Noor", r: "Sam" }, ad = i => 100 + 4 * i, FIRST = ["pm", "w0", "q", "w3", "pf", "r", "w0"];
  const bl = (s, id) => s.blocks.find(b => b.id === id), inside = (b, j) => j >= b.at && j < b.at + b.n, at = (s, j) => s.blocks.find(b => b.live && inside(b, j));
  const beds = n => n === 1 ? "1 bed" : n + " beds", ints = n => n === 1 ? "one int" : n + " ints";
  const fresh = () => ({ mem: Array(SIZE).fill(null), blocks: [], p: null, pb: null, q: null, r: null, next: 1, ub: 0, stop: false, hit: null, walk: null, cls: "", msg: { e: "Nothing has happened yet", c: "all fine so far" }, asked: [], log: [] });
  const once = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);
  const say = (s, k, e, c, cls) => { s.log.push(k); s.msg = { e, c }; s.cls = cls || ""; };
  // first place with n free cells in a row
  const room = (s, n) => { for (let a = 0; a + n <= SIZE; a++) { let ok = true; for (let j = a; j < a + n; j++) if (at(s, j)) ok = false; if (ok) return a; } return null; };
  const crash = (s, k, e, c) => { s.stop = true; say(s, k, e, c, "bad"); };

  // demo: a step of the ready example, where the learner presses Next and not the picture
  function press(s, key, add, inp, demo) {
    if (key === "again") { Object.assign(s, fresh(), { asked: s.asked }); add([2], s, "A new day. All the beds are empty and nobody has a slip. Borrow some beds to begin.", "The program starts again. <code>p</code>, <code>q</code> and <code>r</code> are <code>NULL</code> again, so call <code>malloc</code> first."); return; }
    s.hit = null; s.walk = null;
    if (s.stop) { add(null, s, "The day has already ended here. Press \"New day\" to begin again.", "The program has stopped, so nothing runs any more. Press \"run again\"."); return; }
    const one = s.pb && bl(s, s.pb).n === 1, them = one ? "it" : "them", bedS = one ? "bed" : "beds";
    const old = j => s.mem[j] !== null;
    if (key === "pm") {
      const n = inp.n, a = room(s, n), had = s.pb && bl(s, s.pb).live;
      if (had) bl(s, s.pb).lost = true;
      if (a === null) { s.p = null; s.pb = null; say(s, had ? "leak" : "full", "No room: an empty slip", "malloc returned NULL", "wait"); add([5], s, `${n === 1 ? "No bed is free" : `There are no ${n} free beds in a row`}, so the office hands you an empty slip.${had ? ` And you threw away the old one, so nobody can give ${one ? "that bed" : "those beds"} back.` : ""}`, `No room for ${ints(n)}, so <code>malloc</code> returns <code>NULL</code>. Real code must check for that.${had ? " The old address is lost as well: a memory leak." : ""}`); return; }
      s.blocks.push({ id: s.next, w: "p", at: a, n, live: true }); s.p = a; s.pb = s.next++; const dirt = Array.from({ length: n }, (_, k) => a + k).some(old);
      say(s, had ? "leak" : "pm", had ? `Lost: no slip leads to ${them}` : `You have ${beds(n)}`, had ? "memory leak" : `p = ${ad(a)}`, had ? "bad" : "ok");
      add([5], s, had ? `The office lends you ${n} more and you throw the old slip away. Nobody knows the number of the old ${bedS} now, so <b>nobody can ever give ${them} back</b>.` : `The office lends you ${beds(n)}. Your slip only ${n > 1 ? "names the first one" : "says where it is"}: <b>bed ${a + 1}</b>. It doesn't say how many.${dirt ? " The old plants are still in there." : ""}`,
        had ? `<code>p</code> now holds a new address. The old one was the only way to the old block, so that can't be freed any more: a memory leak.` : `<code>malloc</code> finds ${n * 4} bytes and returns the address of the first one, ${ad(a)}. <code>p</code> holds just that number${n > 1 ? ", not the length" : ""}.${dirt ? " The old values are still there." : ""}`);
    } else if (key[0] === "w") {
      const j = +key.slice(1), i = j - s.p, F = FL.p;
      if (s.p === null) {
        if (!s.log.length) { add(null, s, `You have no slip yet, so you don't know where to go. Press "Borrow ${inp.n}" first.`, "<code>p</code> holds no address yet. Call <code>malloc</code> first."); return; }
        crash(s, "null", "No number on the slip: the day ends", "crash: null pointer"); add([6], s, "Your slip is blank, so you don't know where to go, and the day ends right here. That's annoying, but <b>you notice the mistake at once</b>.", "<code>p</code> is <code>NULL</code>. On most systems, writing there stops the program at once (a segmentation fault). That's easier to find than silent damage."); return;
      }
      const own = bl(s, s.pb), dead = !own.live, good = !dead && inside(own, j), v = at(s, j), vic = v && v.id !== s.pb ? v : null;
      s.hit = j; if (i) s.walk = i; const sum = i ? `${ad(s.p)} ${i < 0 ? "-" : "+"} ${Math.abs(i)} × 4 = ${ad(j)}` : `${ad(s.p)}`;
      const go = !i ? "You go to the bed on your slip" : `You go to bed ${s.p + 1} and count ${Math.abs(i)} ${i > 0 ? "on" : "back"}, to bed ${j + 1}`;
      if (good) { s.mem[j] = F; say(s, "ok", "All fine: that bed is yours", "fine: inside p's block", "ok"); add([6], s, `${go}, and plant flowers. It's one of yours, so all is well.`, `<code>p[${i}]</code> means <code>*(p + ${i})</code>: the address is ${sum}. It's inside the block, so this is fine.`); return; }
      const name = vic && vic.w !== "p" ? WHO[vic.w] : "", was = s.mem[j];
      say(s, "go", "Nobody stops you on the way", "no check so far"); s.log.pop();
      add([6], s, `${go}. ${dead ? `The ${bedS} ${one ? "was" : "were"} given back, but your slip still has a number.` : `But you only borrowed ${n1(own)}.`}`, `<code>p[${i}]</code> means <code>*(p ${i < 0 ? "-" : "+"} ${Math.abs(i)})</code>: ${i ? sum : `address ${sum}`}. ${dead ? "That block was freed." : `p's block is ${ad(own.at)} to ${ad(own.at + own.n) - 1}.`} C calculates the address and checks nothing.`);
      const lost = vic && vic.w === "p", q = lost ? null : once(s, dead ? "uaf" : "oob", dead
        ? { q: { e: "You plant flowers there, with the old slip. What happens?", c: "The program now writes 7 through the old address. What happens?" }, opts: [{ e: "The old slip doesn't work any more", c: "free() made p useless, so nothing" }, { e: vic ? `They end up in ${name}'s bed` : "They grow in a bed that isn't yours", c: vic ? "It replaces another part's data" : "It changes memory that isn't p's" }, { e: "The office calls you back", c: "C reports use after free" }], a: 1, why: { e: "A slip is only a number. It can't know whose bed that is by now.", c: "A pointer is only a number. Nothing in it changes when the block is freed or handed out again." } }
        : { q: { e: `You plant flowers in bed ${j + 1}, which isn't yours. What happens?`, c: `p[${i}] is outside the block. What does the write do?` }, opts: [{ e: "Someone stops you", c: "C raises an index error" }, { e: vic ? "They end up in another person's bed" : "They grow in a bed nobody lent you", c: vic ? "It changes someone else's data" : "It changes memory that isn't p's" }, { e: "Nothing: the flowers won't go in", c: "Nothing: it is ignored" }], a: 1, why: { e: "The slip never said how many beds you have. So nobody can notice, not even you.", c: "p holds only a start address. C has no length to compare with, so the write happens." } });
      s.mem[j] = F; s.ub++; say(s, dead ? "uaf" : "oob", vic ? `${lost ? "Lost" : name + "'s"} bed changed. Nobody noticed` : "You planted in a bed that isn't yours", dead ? "Undefined behaviour: use after free" : "Undefined behaviour: out of bounds", "bad");
      add([6], s, vic && vic.w !== "p" ? was === FL.p ? `Your flowers grow in ${name}'s bed already, and now you plant more of them. <b>Still nobody stops you.</b>` : dead ? `Your old slip still worked. ${name} had ${GROWS[was]} there. Now your flowers grow in that bed, and <b>nobody told either of you</b>.` : `${name} had ${GROWS[was]} there. Now your flowers grow in that bed, and <b>nobody noticed</b>. ${name} will find out much later, and have no idea why.` : lost ? "You lost the slip for that bed, and now you plant in it by accident, with a slip that is for other beds. Nobody stops you here either." : "The flowers are in the ground, in a bed that nobody has right now. It looks fine today. Do it again once someone has borrowed that bed, and you spoil theirs.",
        `${vic && vic.w !== "p" ? was === FL.p ? `<code>${vic.w}[${j - vic.at}]</code> is 7 already, and now it's written once more. ` : `<code>${vic.w}[${j - vic.at}]</code> was ${was} and is now 7, though no line mentions <code>${vic.w}</code>. ` : "The write lands in memory that <code>p</code> has no right to. "}<b>Undefined behaviour</b>: C promises nothing from here on.`, q);
    } else if (key === "pn") {
      const had = s.pb && bl(s, s.pb).live, was = s.p; if (had) bl(s, s.pb).lost = true; s.p = null; s.pb = null; if (!s.log.length) s.log.push("pn");
      say(s, had ? "leak" : "pn", had ? `Lost: no slip leads to ${them}` : "Your slip is empty now", had ? "memory leak" : "p = NULL", had ? "bad" : "ok");
      add([8], s, had ? `You rub out the number, but the ${bedS} ${one ? "was" : "were"} still yours. Now <b>nobody can ever give ${them} back</b>.` : was === null ? "The slip was blank already." : `You rub out the old number. It was useless anyway, and now you can't follow it by mistake.${demo ? "" : " Press a bed to see what happens."}`, had ? "The block wasn't freed, and its only address is gone: a memory leak." : was === null ? "<code>p</code> was <code>NULL</code> already." : `<code>p</code> no longer holds the old address. A mistake through <code>p</code> will now usually stop the program instead of changing data.${demo ? "" : " Press a cell to try it."}`);
    } else if (key === "pf") {
      if (s.p === null) { say(s, "free0", "Nothing to give back", "free(NULL) does nothing"); add([7], s, "There is no number on your slip, so there is nothing to give back. Nothing happens.", "<code>free(NULL)</code> is allowed and does nothing. That's one more reason to set a freed pointer to <code>NULL</code>."); return; }
      const own = bl(s, s.pb), q = own.live ? once(s, "free", { q: { e: `You give your ${own.n > 1 ? "beds" : "bed"} back. What is on your slip now?`, c: "After free(p), what does p hold?" }, opts: [{ e: "Nothing, it's blank", c: "NULL" }, { e: "The number is crossed out", c: "An address marked as invalid" }, { e: `Still bed ${s.p + 1}`, c: `Still ${ad(s.p)}` }], a: 2, why: { e: "The office only writes in its own book. Nobody touches the paper in your pocket.", c: "free() gets a copy of the address, so it can't change p. Only you can: p = NULL." } }) : null;
      back(s, "p", 7, add, q);
    } else {
      const w = key, l = w === "q" ? 11 : 17, N = WHO[w];
      if (s[w] !== null) { back(s, w, l + 2, add); return; }
      const a = room(s, 2);
      if (a === null) { say(s, "full", `No room for ${N}`, `${w} = NULL`, "wait"); add([l, l + 1], s, `There are no 2 free beds in a row, so ${N} gets an empty slip and plants nothing.`, `<code>malloc</code> returns <code>NULL</code>, and <code>if (${w})</code> skips the write.`); return; }
      const mine = !!(s.p !== null && s.pb && !bl(s, s.pb).live && s.p >= a && s.p < a + 2); s.blocks.push({ id: s.next, w, at: a, n: 2, live: true }); s[w] = s.next++; s.mem[a] = s.mem[a + 1] = FL[w];
      say(s, w, `${N} has beds ${a + 1} and ${a + 2}`, `${w} = ${ad(a)}`);
      add([l, l + 1], s, `${N} borrows 2 beds, gets a slip that says bed ${a + 1}, and plants ${GROWS[FL[w]]}. ${mine ? "Your old slip leads there too, and neither of you knows it." : "The office always takes the first gap that is big enough."}`, `<code>malloc</code> returns ${ad(a)}, and <code>${w}[0]</code> and <code>${w}[1]</code> become ${FL[w]}. ${mine ? `Now <code>p</code> and <code>${w}</code> lead to the same block, but only <code>${w}</code> may use it.` : "This allocator takes the first gap that is big enough."}`);
    }
  }
  const n1 = b => beds(b.n);
  function back(s, w, line, add, q) {
    const mine = w === "p", b = bl(s, mine ? s.pb : s[w]), a = b.at, N = WHO[w], L = mine ? [line] : [line, line + 1];
    if (b.live) {
      b.live = false; const full = s.mem.slice(a, a + b.n).some(v => v !== null), p = s.p !== null && s.p === a && !mine; if (!mine) s[w] = null;
      say(s, mine ? "pf" : w + "f", mine ? "Given back. The slip still has a number" : `${N} gave the beds back`, mine ? "freed: p is a dangling pointer" : `${w} freed, then NULL`, mine ? "wait" : "ok");
      add(L, s, mine ? `The office may lend ${b.n > 1 ? "these beds" : "this bed"} to others now. But <b>your slip still says bed ${a + 1}</b>${full ? ", and even the plants are still there" : ""}. Nothing on the paper warns you.` : `${N} gives the beds back and rubs out the number on the slip.${p ? "" : " The plants stay until somebody plants new ones."}`, mine ? `<code>free</code> hands the block back, but <code>p</code> still holds ${ad(a)}: a <b>dangling pointer</b>.${full ? " The old values haven't been cleared either." : ""}` : `<code>free(${w})</code>, and right after it <code>${w} = NULL</code>. That's the careful way.`, q); return;
    }
    const v = s.blocks.find(x => x.live && x.at === a); s.ub++;
    if (v) { v.live = false; const o = v.w === "p" ? "you" : WHO[v.w]; if (!mine) s[w] = null; say(s, "steal", `You gave back beds that weren't ${mine ? "yours" : "theirs"}`.replace("You gave", mine ? "You gave" : N + " gave"), "Undefined behaviour: double free", "bad"); add(L, s, `${mine ? "You give" : N + " gives"} bed ${a + 1} back, but it was given back before, and ${o === "you" ? "you are" : o + " is"} using it now. So the office takes it away from ${o}, and nobody says a word.`, `This is a <b>double free</b>. The address was handed out again in the meantime, so <code>free</code> releases <code>${v.w}</code>'s block while it's still in use.`, q); return; }
    crash(s, "twice", "Given back twice: the office closes", "abort: double free"); add(L, s, `${mine ? "You give" : N + " gives"} bed ${a + 1} back, but it was given back already. The office's book makes no sense any more, so it closes for the day.${mine ? "" : ` ${N} did nothing wrong: someone else had given it back.`}`, `A <b>double free</b>: every block may be freed only once. Here the library notices and stops the program. You can't count on that. The rules say: <b>Undefined behaviour</b>.`);
  }
  const outOf = s => [s.mem, s.p === null ? null : ad(s.p), s.ub, s.stop];
  // the everyday picture: three people with their slips, and eight beds with what grows in them
  const PIC = { 7: "flower", 3: "berries", 5: "leaf" }, FOLK = [["p", "You", "person", 20], ["q", "Noor", "woman", 142], ["r", "Sam", "man", 264]];
  function garden(s) {
    const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], X = i => 2 + 43 * i, mid = i => X(i) + 19.5, hit = s.hit, me = hit !== null, S = [], R = me && (s.cls === "bad" || s.cls === "ok") ? s.cls : "";
    for (const [w, name, pic, x] of FOLK) {
      const a = w === "p" ? s.p : s[w] === null ? null : bl(s, s[w]).at, cls = a === null ? "dim" : w === "p" && me ? "on" : "";
      S.push({ s: "pic", k: "f" + w, pic, x, y: 21, r: 36 }, { s: "text", k: "n" + w, x: x + 50, y: 7, v: name }, { s: "poly", k: "s" + w, pts: box(x + 24, 17, 52, 22), cls }, { s: "text", k: "t" + w, x: x + 50, y: 28, v: a === null ? "" : "bed " + (a + 1) });
      if (a !== null) S.push({ s: "arrow", k: "a" + w, a: [x + 50, 40], b: [mid(a) + (x - 142) / 20, 80], cls: w === "p" && me ? "on" : "" });
    }
    s.mem.forEach((v, i) => {
      const cls = hit === i ? R || "on" : at(s, i) ? "" : "dim";
      S.push({ s: "poly", k: "b" + i, pts: box(X(i), 85, 39, 54), tap: "w" + i, lbl: `Plant flowers in bed ${i + 1}`, cls, line: cls === "ok" || cls === "bad" ? undefined : "var(--ac)" });
      if (v !== null) S.push({ s: "pic", k: "v" + i, pic: PIC[v], x: mid(i), y: 103, r: 28 });
      S.push({ s: "text", k: "i" + i, x: mid(i), y: 129, v: i + 1 });
    });
    if (s.walk !== null && s.p !== null) {   // so many beds on from the one on the slip
      const A = mid(s.p), Z = mid(hit), pt = t => [A + (Z - A) * t, 83 - 88 * t * (1 - t)], P = [...Array(11).keys()].map(k => pt(k / 10));
      S.push({ s: "poly", k: "walk", pts: P.slice(0, 10), open: true, cls: "on" }, { s: "arrow", k: "step", a: P[9], b: P[10], cls: "on" }, { s: "line", k: "far", a: pt(.5), b: pt(.5), v: s.walk > 0 ? "+" + s.walk : s.walk });
    }
    if (R) S.push({ s: "dot", k: "m", x: X(hit) + 38, y: 86, r: 7, cls: R }, { s: "poly", k: "mk", open: true, line: "var(--card)", pts: (R === "ok" ? [[-3, 0], [-1, 2.4], [3, -2.4]] : [[-2.4, -2.4], [2.4, 2.4], [0, 0], [2.4, -2.4], [-2.4, 2.4]]).map(([x, y]) => [X(hit) + 38 + x, 86 + y]) });
    for (const b of s.blocks.filter(b => b.live)) { const w = 43 * b.n - 4, mine = b.w === "p"; S.push({ s: "poly", k: "o" + b.id, pts: box(X(b.at), 146, w, 21), cls: b.lost ? "bad" : R === "bad" && !mine && inside(b, hit) ? "wait" : mine ? "seen" : "" }, { s: "text", k: "w" + b.id, x: X(b.at) + w / 2, y: 156.5, v: mine ? b.lost ? "lost" : "yours" : WHO[b.w] }); }
    return { t: "scene", x: [0, 346], y: [0, 170], h: 184, down: true, mw: 560, can: "Press a bed to go there", alt: "Three people with their slips, and a row of eight numbered garden beds", shapes: S };
  }
  // the same in the code view: pointers, memory, blocks
  function memory(s) {
    const X = i => 26 + 44 * i, live = s.blocks.filter(b => b.live), ptr = (w, x) => { const a = w === "p" ? s.p : s[w] === null ? null : bl(s, s[w]).at; return { w, x, a, v: `${w} = ${a === null ? "NULL" : ad(a)}` }; }, S = [ptr("p", 60), ptr("q", 180), ptr("r", 300)];
    const bad = s.cls === "bad" && s.hit !== null;
    return { t: "graph", h: 192, mw: 560, can: "Press a cell to write 7 there", cap: "pointers, memory, blocks", alt: "A row of eight numbered places, and pointers that lead to them",
      nodes: [...S.map(z => ({ k: "h" + z.w, x: z.x, y: 40, v: "", hide: true })), ...S.filter(z => z.a !== null).map(z => ({ k: "t" + z.w, x: X(z.a) + (z.x - 180) / 20, y: 87, v: "", hide: true })), ...S.map(z => ({ k: "s" + z.w, x: z.x, y: 22, box: true, bw: 104, v: z.v, cls: z.a === null ? "dim" : z.w === "p" && s.hit !== null ? "on" : "" })),
        ...s.mem.map((v, i) => ({ k: "m" + i, x: X(i), y: 104, box: true, bw: 41, v: v === null ? "?" : v, sub: ad(i), tap: "w" + i, lbl: `Write 7 to address ${ad(i)}`, cls: s.hit === i ? s.cls === "bad" ? "bad" : s.cls === "ok" ? "ok" : "on" : at(s, i) ? "" : "dim" })),
        ...live.map(b => ({ k: "b" + b.id, x: X(b.at) + 22 * (b.n - 1), y: 168, box: true, bw: 44 * b.n - 5, v: b.w === "p" ? b.lost ? "leak" : "p's" : b.w + "'s", cls: b.lost ? "bad" : bad && b.w !== "p" && inside(b, s.hit) ? "wait" : b.w === "p" ? "seen" : "" }))],
      edges: [...S.filter(z => z.a !== null).map(z => ({ a: "h" + z.w, b: "t" + z.w, k: "e" + z.w, dir: true, cls: z.w === "p" && s.hit !== null ? "on" : "" })), ...(s.walk !== null && s.p !== null ? [{ a: "m" + s.p, b: "m" + s.hit, k: "walk", bend: (s.walk > 0 ? -1 : 1) * 38, dir: true, v: s.walk > 0 ? "+" + s.walk : s.walk, cls: "on" }] : [])] };
  }
  // which mistake the ready example ends with
  const lesson = inp => { const s = fresh(); for (const k of inp.first) if (!s.stop) press(s, k, () => {}, inp, true); const L = s.log; return L[L.length - 1] === "null" ? "null" : L.includes("twice") || L.includes("steal") ? "twice" : L.includes("leak") && !s.ub ? "leak" : ""; };
  PLAY({
    id: "lang.c",
    name: { e: "What if you follow an old address?", c: "Pointers, malloc and free" },
    aim: { e: "See what a slip with a number tells you, and what you have to remember yourself.", c: "See what a pointer knows about its memory, and what you have to keep track of." },
    story: { e: "An office lends out garden beds. A slip of paper only says where yours begin. Noor and Sam borrow beds too. There is no fence.", c: "A <b>pointer</b> holds the number of one place in memory. <code>malloc</code> lends you a block, <code>free</code> gives it back. C never checks where you write." },
    link: { e: "The beds are memory, and your slip is a pointer: it only holds the number of a place. The office is malloc when it lends, and free when it takes back.", c: "A pointer is an address and nothing else. It doesn't know how long the block is, or if it was freed. C checks neither, so a wrong write can go unnoticed." },
    task: { e: "Find out where your slip leads on this day, and what it doesn't tell you.", c: "Find out where p points at each moment, and what it doesn't tell you." },
    press: { e: "Press any bed to go there with your slip and plant flowers in it.", c: "Press any cell to write 7 there through <code>p</code>." },
    watch: { e: "The number on your slip. When does it change, and when does it stay the same?", c: "The number in <code>p</code>. When does it change, and when does it stay the same?" },
    got: inp => ({
      null: { e: "A blank slip is safer than an old one. With no number you can't go anywhere, so your mistake shows at once, and nobody's plants are spoilt.", c: "<code>NULL</code> is safer than an old address. On most systems, writing through it stops the program at once. That's better than changing somebody else's data without a word." },
      twice: { e: "Beds must be given back exactly once. The slip can't tell you that it has been done. If you do it twice, the office's book is wrong, and somebody else can lose a bed.", c: "Every block must be freed exactly once, and <code>p</code> can't tell you that it has been done. A second <code>free</code> can stop the program, or release a block that another part is using by now." },
      leak: { e: "The slip is the only way to your beds. Once the number is lost, nobody can use them and nobody can give them back. So give your beds back first, and only then take a new slip.", c: "The address is the only way to a block. If you overwrite the only copy before <code>free</code>, the block stays taken until the program ends: a memory leak. So free first, then assign." },
      "": { e: "A slip is only a number. It doesn't know how many beds you have, or whether they are still yours. You have to keep track of both, because nobody stops you when you get it wrong.", c: "A pointer is only a number. It doesn't know how long the block is, or whether it has been freed. You have to keep track of both: C doesn't check, and a wrong write can go unnoticed for a long time." },
    }[lesson(inp)]),
    quiz: { q: { e: "Your sister copied the number from your slip. Later you give the beds back and rub out your number. What about her paper?", c: "<code>int *copy = p</code>, and later <code>free(p)</code> and <code>p = NULL</code>. What about <code>copy</code>?" },
      opts: [{ e: "It goes blank at the same moment", c: "It becomes NULL together with p" }, { e: "It still leads to those beds", c: "It still leads to the freed block" }, { e: "The office won't let her in any more", c: "C refuses to use it after the free" }], a: 1,
      why: { e: "Her paper has a number of its own, and nobody changes that one. If she digs there next week, it may be somebody else's bed by then. Rubbing out your number protects only you.", c: "<code>copy</code> is a variable of its own, so <code>p = NULL</code> doesn't touch it. Writing through it is a use after free. So before you free a block, know who else still has its address." } },
    start: { n: 3, first: ["pm", "w0", "w2", "q", "pf", "pn", "r"] },
    turn: { inp: { n: 3, first: FIRST }, e: "Now you count one bed too far, and later you use your old slip again. Who finds out?", c: "Now you write one place too far, and later you use p after free. Who finds out?" },
    inputs: [{ k: "n", n: { e: "Beds you borrow at a time", c: "ints for p" }, t: "range", min: 1, max: 4, fmt: (v, code) => code ? `${v} ints, ${v * 4} bytes` : beds(v) }],
    tries: [
      { n: { e: "Plant with the old slip, before anyone else borrows", c: "Write after free, before anyone else calls malloc" }, inp: { n: 3, first: ["pm", "w0", "pf", "w0"] } },
      { n: { e: "Give back twice", c: "Double free" }, inp: { n: 3, first: ["pm", "w1", "pf", "pf"] } },
      { n: { e: "Lose the slip", c: "Memory leak" }, inp: { n: 3, first: ["pm", "w0", "pm", "w4", "pf", "q"] } },
    ],
    random(r) { const K = ["pm", "pf", "q", "r", "w0", "w1", "w2", "w3", "w4", "pn"], L = ["pm"]; for (let k = 0; k < 5; k++) L.push(K[Math.floor(r() * K.length)]); return { n: 1 + Math.floor(r() * 4), first: L }; },
    hint: { e: "Press any bed to go there with your slip and plant flowers. Yours or not: nobody stops you. Noor and Sam borrow on one turn and give back on the next.", c: "Press any cell to write 7 there through <code>p</code>. The buttons run the other lines. Noor and Sam call <code>malloc</code> on one turn and <code>free</code> on the next." },
    lang: "text", pane: "C: the lines that the buttons run",
    code: ({ n }) => `// each pointer holds one address
int *p = NULL, *q = NULL, *r = NULL;

// you
p = malloc(${n} * sizeof(int));
p[i] = 7; // *(p + i) = 7
free(p);  // p keeps its number
p = NULL;

// Noor
q = malloc(2 * sizeof(int));
if (q) q[0] = q[1] = 3;
free(q);
q = NULL;

// Sam
r = malloc(2 * sizeof(int));
if (r) r[0] = r[1] = 5;
free(r);
r = NULL;`,
    run(inp, add) {
      const s = fresh();
      add([2], s, "All eight beds are free. You go to the office to borrow some.", "Eight places of 4 bytes each, at the addresses 100 to 128. Nothing has been handed out yet.");
      for (const k of inp.first) { if (s.stop) break; press(s, k, add, inp, true); }
      if (!s.stop) { s.hit = null; s.walk = null; add(null, s, ...(s.ub ? ["Somebody broke a rule today, and nobody stopped the work. A slip doesn't say how many beds there are, or whose they are now.", "A rule was broken, and the program went on. An address doesn't say how long its block is, or who has it now."] : s.blocks.some(b => b.lost) ? ["The first slip is gone, and its beds are still lent out. Nobody can use them, and nobody can give them back.", "The first address is gone, and its block is still taken. Nobody can use it, and nobody can free it."] : ["You only planted in your own beds, gave them back once, and rubbed out the old number. So nobody's plants were spoilt.", "Every write stayed inside the block, it was freed once, and <code>p</code> is <code>NULL</code> now. So nobody's data was changed."])); }
      return outOf(s);
    },
    act(s, key, add, inp, o) { let E = o && o.skipped ? "The example ran to its end first. " : ""; press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; }, inp); },
    // the simple view has the three buttons for your own slip. When the day has ended, only "New day" is left
    acts: (s, { inp }) => [{ k: "pm", n: { e: `Borrow ${inp.n}`, c: "p = malloc" }, off: s.stop, more: s.stop }, { k: "pf", n: { e: "Give back", c: "free(p)" }, off: s.stop, more: s.stop }, { k: "pn", n: { e: "Rub out number", c: "p = NULL" }, off: s.stop, more: s.stop }, ...["q", "r"].map(w => ({ k: w, n: { e: `${WHO[w]}'s turn`, c: `${WHO[w]}: ${w}` }, off: s.stop, more: true })), { k: "again", n: { e: "New day", c: "run again" }, ic: "reset", more: !s.stop }],
    draw: (s, { code }) => [code ? memory(s) : garden(s), { t: "text", more: true, cap: code ? "what happened" : "How it's going", v: code ? s.msg.c : s.msg.e, cls: s.cls === "wait" ? "" : s.cls }],
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Give your beds back, then make your next mistake end the day at once instead of staying secret", c: "After free(p), make the next wrong write stop the program at once" }, hint: { e: "An old slip still leads somewhere. What kind of slip leads nowhere?", c: "An old address still leads somewhere. Which address leads nowhere?" }, how: { e: "You rubbed out the number after you gave the beds back. So your next mistake has no place to go, and the day ends at once.", c: "p is NULL after the free. Writing through NULL stops the program at once, so the mistake shows and no data is changed." }, ok: x => { const L = x.s.log, n = L.length; return x.acts.length > 0 && L[n - 1] === "null" && L.includes("pf") && L.indexOf("pf") < n - 2; }, by: { inp: { n: 3, first: FIRST }, acts: ["again", "pm", "w0", "pf", "pn", "w0"] } },
      { n: { e: "Lose beds, so that nobody can ever give them back", c: "Make a memory leak" }, hint: { e: "Only your slip says which beds are yours. When does its number get lost?", c: "Only p knows where the block is. When does that address get lost?" }, how: { e: "You borrow again, and the new number takes the place of the old one. So nobody can say any more which beds to give back.", c: "p gets the address of a second block. Nothing holds the first address any more, so nobody can free that block." }, ok: x => x.acts.length > 0 && x.s.blocks.some(b => b.live && b.lost), by: { acts: ["again", "pm", "pm"] } },
      { n: { e: "A perfect new day: all three borrow, you plant, everyone gives back, no rule is broken", c: "After \"run again\": three mallocs, a write through p, everything freed, no rule broken" }, hint: { e: "Everybody gives back exactly once. And which beds may you plant in?", c: "Every block is freed exactly once. And which cells may you write to?" }, how: { e: "You planted in bed 1, which was yours. Then each of the three gave the beds back once, so all eight are free again.", c: "The write went to p[0], inside the block. Then p, q and r were freed once each, so nothing leaks." }, ok: x => { const s = x.s, L = s.log; return x.acts.includes("again") && !s.ub && !s.stop && !s.blocks.some(b => b.live) && ["pm", "ok", "q", "r"].every(k => L.includes(k)); }, by: { acts: ["again", "pm", "w0", "q", "r", "pf", "q", "r"] } },
    ],
    think: ["For every pointer ask two things: <b>how many</b> places may I use from here, and <b>until when</b>? C remembers neither for you.", "The place where a program breaks is often not where the mistake is. If a value changes that no line touches, look for a write nearby in memory.", "A loud mistake is better than a quiet one. That's why people set a freed pointer to <code>NULL</code>, and test with a checker switched on.", "Decide who gives each block back. Exactly one part of the program must do it, exactly once."],
    life: ["Operating systems, small devices and Python itself (CPython) are written in C, so these rules are at work under every program.", "Many security holes start as a write past the end of a buffer: a name that is too long changes the variable next to it.", "Tools such as AddressSanitizer check every access while you test. Languages such as Rust, Go and Python don't let ordinary code do this."],
    map: [["The number on a bed", "An address"], ["The slip of paper", "A pointer: <code>int *p</code>"], ["Going there and planting", "<code>*p = 7</code>"], ["What grows in a bed", "The value at that address"], ["Counting 3 beds on from the slip", "<code>p[3]</code>, the same as <code>*(p + 3)</code>"], ["Borrowing beds, giving them back", "<code>malloc</code> and <code>free</code>"], ["An old slip for beds you gave back", "A dangling pointer: use after free"], ["Beds that no slip leads to", "A memory leak"]],
    limit: "This is a model with eight places and small, made-up addresses. In real C a broken rule can do anything: change data, crash, or seem to work. A real <code>malloc</code> also rounds sizes up and may keep notes of its own between the blocks, so they rarely lie this close together.",
    pre: `def play(n, keys):
    mem, owner, freed = [None] * 8, [None] * 8, set()
    held, ub, made = {"p": None, "q": None, "r": None}, 0, 0
    def malloc(k):
        nonlocal made
        for a in range(9 - k):
            if not any(owner[a:a + k]):
                made += 1
                owner[a:a + k] = [made] * k
                return a, made
        return None
    def out(stop): return [mem, None if held["p"] is None else 100 + 4 * held["p"][0], ub, stop]
    def free(w):
        nonlocal ub
        a, b = held[w]
        if owner[a] != b:
            ub += 1
            if owner[a] is None or (a and owner[a - 1] == owner[a]): return False
            b = owner[a]
        owner[:] = [None if o == b else o for o in owner]
        return True
    for k in keys:
        if k == "pm": held["p"] = malloc(n)
        elif k == "pn": held["p"] = None
        elif k == "pf":
            if held["p"] and not free("p"): return out(True)
        elif k[0] == "w":
            if held["p"] is None: return out(True)
            a, b = held["p"]
            ub += owner[int(k[1])] != b
            mem[int(k[1])] = 7
        elif held[k] is None:
            held[k] = malloc(2)
            if held[k]: mem[held[k][0]] = mem[held[k][0] + 1] = {"q": 3, "r": 5}[k]
        else:
            if not free(k): return out(True)
            held[k] = None
    return out(False)`,
    // "New day" throws everything before it away; pressing a bed before the first slip does nothing, and neither does anything after the end
    py(inp, acts) { let K = inp.first.concat(acts); const g = K.lastIndexOf("again"); K = K.slice(g + 1); while (K.length && K[0][0] === "w") K.shift(); return `play(${inp.n}, ${JSON.stringify(K)})`; },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== lang.go ====
// Go channels: one person washes, others dry, and a rack with little room lies between them. A full rack stops the washer, an empty one stops the dryer.
(() => {
  const N = 5, FIRST = ["w", "w", "w", "d1", "d1", "d1", "d1", "w"];
  const me = { d1: "Kim", d2: "Lou" }, cn = { d1: "dry 1", d2: "dry 2" }, PIC = { w: "person", d1: "woman", d2: "man" };
  const fresh = inp => ({ next: 1, wait: false, closed: false, over: false, rack: [], D: Array.from({ length: inp.dryers }, (_, i) => ({ k: "d" + (i + 1), hand: null, wait: false, home: false })), done: [], end: "", now: "", waits: 0, asked: [] });
  const once = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);
  const pl = n => n === 1 ? "1 plate" : n + " plates";

  function finish(s, inp, add) {   // is everybody asleep, or is everybody finished?
    const alive = s.D.filter(d => !d.home), stuck = (s.wait || s.over) && alive.every(d => d.wait);
    if (s.over && !alive.length) { s.end = "ok"; s.now = ""; add([23], s, `Everybody has gone home, and all ${N} plates are dry. Nobody gave orders: the rack told each of them when to wait.`, `Every <code>dry</code> has returned, so <code>wg.Wait()</code> lets <code>main</code> go on, and the program ends. Another order of turns gives the same plates.`); }
    else if (stuck) {
      s.end = "stuck"; s.now = "";
      add(s.over ? [10, 23] : [3], s, s.over ? `All the plates are dry, but nobody said "that was the last one". So ${alive.map(d => me[d.k]).join(" and ")} ${alive.length > 1 ? "wait" : "waits"} for a plate that never comes, and you wait for ${alive.length > 1 ? "them" : me[alive[0].k]}. <b>Everyone waits for ever.</b>` : `Nobody is there to take a plate off, so you'd stand here <b>for ever</b>. ${inp.cap ? "A bigger rack would have held more plates, but nobody would dry them." : "Without a rack, not even one plate gets away."}`,
        s.over ? "<code>ch</code> was never closed, so <code>range ch</code> goes on waiting while <code>main</code> waits in <code>wg.Wait()</code>. Go stops with <b>all goroutines are asleep - deadlock!</b>" : `<code>main</code> can't go on, and no goroutine exists that could receive. Go notices and stops with <b>all goroutines are asleep - deadlock!</b>`);
    }
  }
  function press(s, key, add, inp) {
    if (key === "again") { Object.assign(s, fresh(inp), { asked: s.asked }); add(inp.dryers ? [16, 18, 19, 20] : [16, 18], s, "All the plates are dirty again, and nobody has started. Now you decide who takes the next turn.", "A new <code>ch</code>, and every goroutine at its start. You play the scheduler: choose who runs next."); return; }
    if (s.end) { add(null, s, s.end === "ok" ? "The washing-up is finished. Press \"Start again\" to do it once more." : "Nobody can move any more. Press \"Start again\", or open Change it.", s.end === "ok" ? "The program has ended. Press \"Run again\"." : "The program was stopped by the deadlock. Press \"Run again\", or open Change it."); return; }
    s.now = key; const ch = `<code>ch</code>`;
    if (key === "w") {
      const p = s.next;
      if (s.over) { add([23], s, "You have washed everything. All you can do is wait until the others are finished.", "<code>main</code> is in <code>wg.Wait()</code>. It goes on when every <code>dry</code> has returned."); return; }
      if (s.wait) { add([3], s, `You still stand there with plate ${p} in your hand. Only someone who takes a plate can help you.`, `<code>main</code> is still blocked at <code>ch &lt;- ${p}</code>. Only a receive can wake it.`); return; }
      if (p > N) {
        s.over = true;
        if (inp.close !== "yes") { add([23], s, "That was your last plate. You sit down and wait for the others, and forget to tell them that no more will come.", "The loop is over, but nothing closes <code>ch</code>. <code>main</code> goes straight to <code>wg.Wait()</code>."); finish(s, inp, add); return; }
        s.closed = true; const up = s.D.filter(d => d.wait); up.forEach(d => { d.wait = false; d.home = true; });
        add([5], s, `You call: "That was the last one!" ${up.length ? `${up.map(d => me[d.k]).join(" and ")} ${up.length > 1 ? "were" : "was"} waiting for a plate, and can go home now.` : "So nobody will wait for a plate that never comes."}`, `<code>close(ch)</code> tells the receivers that no more values will come. ${up.length ? `${up.map(d => cn[d.k]).join(" and ")} ${up.length > 1 ? "wake up, and their <code>range</code> loops end" : "wakes up, and its <code>range</code> loop ends"}.` : inp.cap ? "Values already in the buffer can still be received." : "From now on, a receive on it never waits."}`);
        finish(s, inp, add); return;
      }
      const d = s.D.filter(d => d.wait).sort((a, b) => a.wait - b.wait)[0];   // whoever has waited longest
      if (d) { d.wait = false; d.hand = p; s.next++; add([3, 10], s, `${me[d.k]} stands there with empty hands. So plate ${p} goes <b>straight from your hand to ${me[d.k]}'s</b>, and both of you can go on.`, `<code>${cn[d.k]}</code> was blocked on ${ch}. The value ${p} goes straight to it, not through the buffer, and it can run again.`); return; }
      if (s.rack.length < inp.cap) { s.rack.push(p); s.next++; const left = inp.cap - s.rack.length;
        add([3], s, left ? `There is room on the rack, so you put plate ${p} down and <b>go on at once</b>. You don't have to wait for anyone.` : `Plate ${p} still fits, so you can <b>go on at once</b>. The rack is full now, but ${p < N ? "that's no problem until you come with the next one" : "that was your last plate"}.`, left ? `The buffer has room (${s.rack.length} of ${inp.cap} used now), so <code>ch &lt;- ${p}</code> returns at once. The receiver may take it later.` : `The value ${p} still fits, so this send returns at once. The buffer is full now (${inp.cap} of ${inp.cap}), ${p < N ? "which only matters for the next send" : "but no other send will follow"}.`); return; }
      const q = once(s, "full", { q: { e: inp.cap ? `The rack is full, and you hold plate ${p}. What now?` : `There is no rack, and you hold plate ${p}. Nobody has a hand free. What now?`, c: inp.cap ? `The buffer is full, and main wants to send ${p}. What happens?` : `The channel has no buffer, and nobody is receiving. main sends ${p}. What happens?` }, opts: [{ e: "You put it aside and wash the next one", c: `${p} is dropped and main goes on` }, inp.cap ? { e: "The rack gets bigger", c: "The buffer grows" } : { e: "You go and get a rack", c: "Go adds a buffer" }, { e: "You stand there and wait", c: "main stops at this line" }], a: 2, why: { e: "Nothing gets lost and nothing piles up. The fast one is held back until the slow one has caught up.", c: "A send blocks when there's no room. No value is lost, and a fast sender is held back by itself." } });
      s.wait = true; s.waits++; add([3], s, inp.cap ? `No room for plate ${p}. You <b>stand still and hold it</b> until someone takes a plate off the rack.` : (s.waits > 1 ? `You hold plate ${p}, and no hand is free to take it. So you <b>wait</b> again: without a rack, the two of you can only go on together.` : `Without a rack, a plate can only go from hand to hand. You <b>stand still and hold it</b> until someone is ready.`), inp.cap ? `The buffer is full, so <code>main</code> is <b>blocked</b> at <code>ch &lt;- ${p}</code>. It costs no computing time while it waits.` : `With no buffer, a send must meet a receive. <code>main</code> is <b>blocked</b> at <code>ch &lt;- ${p}</code> until then.`, q);
      finish(s, inp, add); return;
    }
    const d = s.D.find(x => x.k === key);
    if (!d) { s.now = ""; add(null, s, "This helper isn't here today. You can invite one more under Change it.", "That goroutine wasn't started. You can start one more under Change it."); return; }
    const w = me[key], c = `<code>${cn[key]}</code>`;
    if (d.home) { add([10], s, `${w} has gone home, because no more plates are coming.`, `${c} has returned: its <code>range</code> loop is over.`); return; }
    if (d.wait) { add([10], s, `${w} is still waiting with empty hands. Only a new plate can help.`, `${c} is still blocked at <code>range ch</code>. Only a send${inp.close === "yes" ? " or a <code>close</code>" : ""} can wake it.`); return; }
    const had = d.hand; if (had) { s.done.push(had); d.hand = null; }
    const take = had ? [11, 10] : [10], e0 = had ? `${w} puts plate ${had} away and ` : `${w} `, c0 = had ? `${c} is done with ${had} and ` : `${c} `;
    if (s.rack.length) {
      const g = s.rack.shift(); d.hand = g; let q = null; const was = s.wait;
      if (was) { q = once(s, "wake", { q: { e: `${w} is about to take a plate off the full rack. What does that mean for you?`, c: `${cn[key]} receives from the full buffer. What does that mean for main?` }, opts: [{ e: `You can put plate ${s.next} down and go on`, c: `Its value ${s.next} fits in, and it can run` }, { e: "You keep waiting until the rack is empty", c: "It stays blocked until the buffer is empty" }, { e: "Someone has to call you", c: "The receiver must wake it in code" }], a: 0, why: { e: "One free place is enough. Taking a plate and letting you go on are the same moment.", c: "One free place is enough. The Go runtime wakes a blocked sender by itself." } }); s.rack.push(s.next); s.next++; s.wait = false; }
      add(take, s, `${e0}takes plate ${g}${had ? "" : ", the one that has been there longest"}. ${was ? `Now there is room, so your plate ${s.next - 1} goes down and <b>you can move again</b>.` : s.rack.length ? `${pl(s.rack.length)} left on the rack.` : "Now the rack is empty."}`, `${c0}receives ${g}: first in, first out. ${was ? `That makes room for the value ${s.next - 1}, and <code>main</code> is <b>no longer blocked</b>.` : `The buffer now holds ${s.rack.length} of ${inp.cap}.`}`, q); return;
    }
    if (s.wait) { d.hand = s.next++; s.wait = false; add([...take, 3], s, `${e0}holds out a hand. You were waiting for just that: plate ${d.hand} goes across, and <b>both of you can go on</b>.`, `${c0}receives, and <code>main</code> was blocked in a send. They meet, the value ${d.hand} goes across, and both can run.`); return; }
    if (s.closed) { d.home = true; add([...take, 9], s, `${e0}looks for the next one. You said that no more will come, so ${w} goes home.`, `${c0}finds ${ch} empty and closed. So <code>range</code> ends, and <code>wg.Done()</code> reports it.`); finish(s, inp, add); return; }
    const q = once(s, "empty", { q: { e: `${inp.cap ? "The rack is empty" : "No plate is ready"}, and you haven't said that you're finished. What does ${w} do?`, c: `${cn[key]} receives, but ch is empty and still open. What does it get?` }, opts: [{ e: `${w} waits for the next plate`, c: "Nothing yet: it waits for a value" }, { e: `${w} goes home`, c: "The loop ends" }, { e: `${w} comes back with a plate that isn't there`, c: "It gets 0 and goes on" }], a: 0, why: { e: "Empty doesn't mean finished. More plates may come, so waiting is right.", c: "Empty isn't the same as closed. Only close(ch) ends the range loop." } });
    d.wait = ++s.waits; add(take, s, `${e0}looks for the next one, but ${inp.cap ? "the rack is empty" : "nobody holds one out"}. ${w} <b>waits</b>: ${s.over ? "nobody said that there are no more." : "more plates may come."}`, `${c0}asks for the next value, but nothing is in ${ch}. It isn't closed either, so ${c} is <b>blocked</b>.`, q);
    finish(s, inp, add);
  }
  const outOf = s => [s.done, s.rack, s.end], AGAIN = ["again", "w", "w", "d1", "w", "d1", "w", "d1", "w", "d1", "w", "d1", "d1"];
  PLAY({
    id: "lang.go",
    name: { e: "Who has to wait at the washing-up?", c: "Goroutines and a channel" },
    aim: { e: "See who has to wait when two people work at their own speed, and what ends it.", c: "See when a goroutine is blocked on a channel, and what lets it go on." },
    story: ({ cap, dryers }) => { const who = [0, " and Kim dries them", ", and Kim and Lou dry them"][dryers]; return {
      e: !who ? `You wash five plates. ${cap ? "There is a small rack for them, but" : "There is no rack, and"} nobody has come to dry them.` : `You wash five plates${who}. ${cap ? "Between you stands a small rack, and everyone works at their own speed." : "There is no rack, so each plate has to go from hand to hand."}`,
      c: `<code>main</code> sends five values into a <b>channel</b>. ${["No goroutine receives them.", "Another <b>goroutine</b> receives them.", "Two other <b>goroutines</b> receive them."][dryers]} Whoever can't go on has to wait.` }; },
    link: { e: "Each person is a goroutine, a part of a program that runs side by side with others. The rack between them is a channel, and \"last one\" closes it.", c: "A send waits while the buffer is full, a receive waits while it's empty. So a channel passes values on and keeps both sides in step." },
    task: { e: "Find out when somebody has to wait, and what lets them go on.", c: "Find out when a goroutine is blocked, and what lets it go on." },
    press: { e: "Press a person to give them the next turn. Any order is allowed.", c: "Press a goroutine to let it run. Any order is possible." },
    watch: ({ dryers }) => dryers ? { e: "The words under each person. When does somebody have to wait, and what ends it?", c: "The words under each goroutine. When is one blocked, and what ends it?" }
      : { e: "The words under you. When do you have to wait, and who could end it?", c: "The words under main. When is it blocked, and who could end it?" },
    got: ({ cap, dryers, close }) => !dryers ? { e: "Whoever waits needs somebody else to end it. If nobody ever comes, the waiting never ends. A bigger rack only helps until it's full as well, and it doesn't dry a single plate.", c: "A blocked send needs a receiver. If nobody will ever receive, it waits for ever, and a bigger buffer only helps until it's full as well. Go stops the program here because not one goroutine can go on." }
      : close !== "yes" ? { e: "An empty rack doesn't say whether more plates will come. Only the one who washes knows, and has to say it. If nobody does, the helpers wait for ever, although all the work is done.", c: "An empty channel doesn't say whether more values will come. Only the sender knows, so the sender should call <code>close(ch)</code>. Without that, <code>range ch</code> never ends, although all the work is done." }
      : !cap ? { e: "Without a rack, a plate goes straight from hand to hand. Both must be ready at the same moment, so whoever comes first has to wait. But then you know for sure that the plate has arrived.", c: "Without a buffer, a send and a receive must meet, so whoever comes first is blocked. But when the sender goes on, it knows for sure that its value has been received." }
      : { e: "Nobody gives orders here. A full rack stops the one who washes, and an empty rack stops the one who dries, until the other one moves. So the fast one can't run far ahead.", c: "Your code needs no lock here. A send waits while the buffer is full, and a receive waits while it's empty and still open. So a fast sender can't run far ahead." },
    quiz: { q: { e: "You wash plates all day, always twice as fast as Kim dries them. You get a rack with twice the room. What changes?", c: "A sender runs all day, always twice as fast as the only receiver. You double the buffer of the channel. What changes?" },
      opts: [{ e: "You never have to wait again", c: "The sender never blocks again" }, { e: "Twice as many plates get dry", c: "Twice as many values are handled per hour" }, { e: "You only start waiting later", c: "The sender only starts to block later" }], a: 2,
      why: { e: "Kim still dries at the same speed, so the bigger rack fills up as well, only later. A second helper would change more. A rack helps when you are sometimes faster and sometimes slower.", c: "The receiver sets the pace, so the bigger buffer fills up as well, only later. A second receiver or a faster one would help. A buffer evens out short bursts, not a constant difference." } },
    start: { cap: 2, dryers: 1, close: "yes", first: [...FIRST, "d1", "w", "w", "d1"] },
    restart: true,
    turn: { inp: { cap: 1, dryers: 2, close: "yes", first: ["d1", "d2", "w", "w", "w", "w", "d1", "w", "d2", "w", "d1", "d2", "d1"] }, e: "Two helpers now, and room for only one plate. Who has to wait first?", c: "Two receivers now, and a buffer for only one value. Who is blocked first?" },
    inputs: [
      { k: "cap", n: { e: "Places on the rack", c: "Buffer size" }, t: "num", min: 0, max: 3 },
      { k: "dryers", n: { e: "Helpers who dry", c: "dry goroutines" }, t: "pick", num: true, opts: [[0, "0"], [1, "1"], [2, "2"]] },
      { k: "close", n: { e: "At the end you", c: "After the loop" }, t: "pick", opts: [["yes", { e: "say \"last one\"", c: "close(ch)" }], ["no", { e: "say nothing", c: "no close" }]] },
    ],
    tries: [
      { n: { e: "No rack at all", c: "Unbuffered channel" }, inp: { cap: 0, dryers: 1, close: "yes", first: ["w", "d1", "d1", "w", "w"] } },
      { n: { e: "Nobody dries", c: "No receiver" }, inp: { cap: 2, dryers: 0, close: "yes", first: ["w", "w", "w"] } },
      { n: { e: "Room for only one plate", c: "A buffer for one value" }, inp: { cap: 1, dryers: 1, close: "yes", first: ["w", "w", "d1", "w", "d1", "w", "d1", "w", "d1", "w", "d1", "d1"] } },
    ],
    random(r) { const d = Math.floor(r() * 3), K = ["w", "w", "d1", "d2"].slice(0, 2 + d), L = []; for (let k = 0; k < 4 + r() * 10; k++) L.push(K[Math.floor(r() * K.length)]); return { cap: Math.floor(r() * 4), dryers: d, close: r() < .75 ? "yes" : "no", first: L }; },
    hint: { e: "Press a person to give them the next turn. Any order is allowed: try to make someone wait.", c: "Press a goroutine to let it run. In real Go the scheduler chooses, and you can't rely on the order." },
    lang: "text", pane: "Go",
    code: inp => `func wash(ch chan<- int) {
    for plate := 1; plate <= ${N}; plate++ {
        ch <- plate // waits if full
    }
    ${inp.close === "yes" ? "close(ch) // no more values" : "// nobody closes ch"}
}

func dry(ch <-chan int, wg *sync.WaitGroup) {
    defer wg.Done()
    for plate := range ch { // waits
        fmt.Println("dried", plate)
    }
}

func main() {
    ch := make(chan int, ${inp.cap})
    var wg sync.WaitGroup
    for i := 0; i < ${inp.dryers}; i++ {
        wg.Add(1)
        go dry(ch, &wg)
    }
    wash(ch) // no go: main does it
    wg.Wait()
}`,
    run(inp, add) {
      const s = fresh(inp), who = s.D.map(d => me[d.k]).join(" and ");
      add(inp.dryers ? [16, 18, 19, 20] : [16, 18], s, `Five dirty plates wait beside you. ${who ? `${who} ${inp.dryers > 1 ? "stand" : "stands"} ready to dry, and` : `Nobody has come to dry, ${inp.cap ? "but" : "and"}`} there ${inp.cap ? `is room for ${pl(inp.cap)} on the rack` : "is no rack at all"}.`, `<code>make(chan int, ${inp.cap})</code> creates a channel ${inp.cap ? `with room for ${inp.cap}` : "without a buffer"}. ${inp.dryers ? `<code>go dry(…)</code> starts ${inp.dryers > 1 ? "two goroutines that run" : "a goroutine that runs"} side by side with <code>main</code>.` : "No goroutine is started, so <code>main</code> is alone."}`);
      for (const k of inp.first) if (!s.end) press(s, k, add, inp);
      if (!s.end) { s.now = ""; add(null, s, "Not all the plates are dry yet. Who takes the next turn isn't fixed: everybody works at their own speed.", "Not all the values are printed yet. Which goroutine runs next isn't fixed: any order is possible in real Go too."); }
      return outOf(s);
    },
    act(s, key, add, inp, o) { let E = o && o.skipped ? "The example ran to its end first. " : ""; press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; }, inp); },
    // the simple view shows three buttons at most. When nobody can move any more, only "Start again" is left
    acts: s => [{ k: "w", n: { e: "You: next step", c: "main: run" }, off: !!s.end, more: !!s.end }, ...s.D.map(d => ({ k: d.k, n: { e: `${me[d.k]}: next step`, c: `${cn[d.k]}: run` }, off: !!s.end || d.home, more: !!s.end })), { k: "again", n: { e: "Start again", c: "Run again" }, ic: "reset", more: !s.end && s.D.length > 1 }],
    draw(s, { inp, code }) {
      // the everyday view shows people, who need more room than the boxes of the code view. M: the middle of the first row, Y: the helpers, Z: the plates below
      const two = s.D.length > 1, [M, Y, Z] = code ? two ? [56, [24, 88], 156] : [24, [24], 112] : two ? [72, [27, 117], 201] : [27, [27], 112], left = code ? 40 : 34, right = code ? 318 : 326;
      const fw = inp.cap ? 32 * inp.cap + 10 : 84, slot = i => 180 + (fw / 2 - 21) - 32 * i, stuck = s.end === "stuck", at = {};
      s.done.forEach((p, i) => at[p] = [228 + 27 * i, Z, "seen"]); s.rack.forEach((p, i) => at[p] = [slot(i), M, ""]); s.D.forEach((d, i) => { if (d.hand) at[d.hand] = [code ? 256 : 286, Y[i], ""]; });
      for (let p = 1; p <= N; p++) if (!at[p]) at[p] = p === s.next && s.wait ? [code ? 100 : 74, M, "wait"] : [24 + 27 * (p - 1), Z, ""];
      const st = (wait, home, over) => code ? wait ? "blocked" : home ? "returned" : over ? "wg.Wait()" : "can run" : wait ? "waiting" : home ? "gone home" : over ? "finished" : "can go on";
      const cls = (k, wait, home) => wait ? stuck ? "bad" : "wait" : home ? "dim" : s.now === k ? "on" : "", W = [s.wait ? code ? "main" : "you" : s.over && !s.end && code ? "main (wg.Wait)" : "", ...s.D.filter(d => d.wait).map(d => code ? cn[d.k] : me[d.k])].filter(Boolean);
      const who = (k, x, y, name) => ({ k, x, y, v: name, tap: k, ...(code ? { box: true, bw: 72 } : { pic: PIC[k], pw: 46 }) });
      const msg = s.end === "ok" ? code ? "the program has ended" : "All dry, everybody is finished" : stuck ? code ? "all goroutines are asleep - deadlock!" : "Everyone waits for ever" : W.length ? code ? "blocked: " + W.join(", ") : "Waiting: " + W.join(" and ") : code ? "nobody is blocked" : s.over ? "You are finished, not everyone is" : "Nobody has to wait";
      return [
        { t: "graph", h: Z + 38, mw: 540, cap: code ? "goroutines, the channel ch and its values" : "Five plates on their way to be dried", alt: "You on the left, the rack in the middle, the helpers on the right",
          nodes: [{ ...who("w", left, M, code ? "main" : "You"), sub: st(s.wait || (stuck && s.over), false, s.over), lbl: code ? "Let main run" : "You take the next step", cls: cls("w", s.wait || (stuck && s.over), false) },
            ...s.D.map((d, i) => ({ ...who(d.k, right, Y[i], code ? cn[d.k] : me[d.k]), sub: st(d.wait, d.home), lbl: code ? `Let ${cn[d.k]} run` : `${me[d.k]} takes the next step`, cls: cls(d.k, d.wait, d.home) })),
            { k: "rack", x: 180, y: M, box: true, bw: fw, v: inp.cap ? "" : code ? "ch" : "no rack", sub: code ? inp.cap ? (s.closed ? "ch, closed" : "ch") : s.closed ? "closed" : "no buffer" : inp.cap ? "rack" : "", cls: code || inp.cap ? "" : "dim" },
            { k: "t0", x: 78, y: Z, box: true, bw: 142, v: "", sub: code ? "not sent yet" : "still dirty" }, { k: "t1", x: 282, y: Z, box: true, bw: 142, v: "", sub: code ? "printed" : "dry" },
            ...Array.from({ length: inp.cap }, (_, i) => ({ k: "f" + i, x: slot(i), y: M, r: 12, v: "", cls: "dim" })),
            ...Array.from({ length: N }, (_, i) => ({ k: "p" + (i + 1), x: at[i + 1][0], y: at[i + 1][1], r: 12, v: i + 1, cls: at[i + 1][2] }))],
          edges: [{ a: "w", b: "rack", dir: true }, ...s.D.map(d => ({ a: "rack", b: d.k, dir: true }))] },
        { t: "text", more: true, cap: code ? "right now" : "Who has to wait?", v: msg, cls: s.end === "ok" ? "ok" : stuck ? "bad" : "" },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Get all five plates dry without anyone ever having to wait at the rack", c: "Finish the program without a single blocked send or receive" }, hint: { e: "Waiting starts when the rack is full, or empty. How can you keep it in between?", c: "Blocking starts when the buffer is full, or empty. How can you keep it in between?" }, how: { e: "First two plates go on the rack. Then Kim and you take turns, so there's always a plate for Kim and always room for you.", c: "First two values go into the buffer. Then receive and send take turns, so it's never empty and never full at the wrong moment." }, ok: x => x.s.end === "ok" && !x.s.waits, by: { acts: AGAIN } },
      { n: { e: "Get stuck: everyone waits for ever, although a helper is there", c: "Cause a deadlock with at least one dry goroutine" }, hint: { e: "When does Kim know that no more plates will come?", c: "When does a dry goroutine know that no more values will come?" }, how: { e: "Nobody says \"last one\". So Kim waits for a sixth plate, and you wait for Kim. All the plates are dry, and nobody can go home.", c: "Nobody calls close(ch). So range waits for a sixth value, and main waits for the goroutine. All the values are printed, and nothing can go on." }, ok: x => x.s.end === "stuck" && x.inp.dryers > 0, by: { inp: { cap: 2, dryers: 1, close: "no", first: FIRST }, acts: ["d1", "w", "w", "d1"] } },
      { n: { e: "Finish the washing-up without any rack", c: "Finish the program with an unbuffered channel" }, hint: { e: "Without a rack, a plate goes from hand to hand. Who must be there at the same moment?", c: "Without a buffer, a send needs a receive. Who must be ready at the same moment?" }, how: { e: "It works without a rack: each plate goes straight from your hand to Kim's. One of you always waits a moment for the other.", c: "It works without a buffer: each send meets a receive. One side is always blocked until the other one comes." }, ok: x => x.s.end === "ok" && x.inp.cap === 0, by: { inp: { cap: 0, dryers: 1, close: "yes", first: ["w", "d1", "d1", "w", "w"] }, acts: ["d1", "w", "d1", "w", "d1", "w", "d1"] } },
    ],
    think: ["For every send ask: <b>who receives this</b>, and what if they never come? For every receive ask: who sends, and who says that it's over?", "A buffer only helps when the speed goes up and down. If the sender is always faster, a bigger one just fills up later.", "Hand things over instead of sharing them. When a plate is in one pair of hands at a time, two people can't spoil each other's work.", "Let only the sender close a channel, because only the sender knows that nothing more will come."],
    life: ["Go's web server gives every connection a goroutine of its own, so one slow visitor doesn't stop the others.", "Worker pools use this very shape: one channel of jobs, and a few goroutines that take the next one.", "In a shell, <code>a | b</code> works the same way: when the pipe between two programs is full, the first one waits."],
    map: [["You, and each helper", "Goroutines: <code>main</code> and the <code>dry</code> ones"], ["The rack", "The channel <code>ch</code>"], ["Places on the rack", "The buffer size in <code>make(chan int, 2)</code>"], ["Putting a plate down", "A send: <code>ch &lt;- plate</code>"], ["Taking a plate off", "A receive, here by <code>range ch</code>"], ["\"That was the last one!\"", "<code>close(ch)</code>"], ["Everyone waits for ever", "A deadlock"]],
    limit: "Here one person moves at a time and you choose who. In real Go many goroutines run at once, and the order can differ from run to run. Go only reports a deadlock when every goroutine is stuck: if just some of them wait for ever, the program goes on without a word.",
    pre: `from collections import deque
def play(cap, dryers, close, turns):
    if "again" in turns: turns = turns[len(turns) - turns[::-1].index("again"):]
    names = ["d%d" % (i + 1) for i in range(dryers)]
    buf, sendq, recvq = deque(), deque(), deque()
    hand, home, done, nxt, over, closed = {}, set(), [], 1, False, False
    def ending():
        live = [d for d in names if d not in home]
        if over and not live: return "ok"
        return "stuck" if (over or sendq) and all(d in recvq for d in live) else ""
    for t in turns:
        if ending(): break
        if t == "w":
            if over or sendq: continue
            if nxt > 5:
                over, closed = True, close
                if close: home.update(recvq); recvq.clear()
                continue
            if recvq: hand[recvq.popleft()] = nxt
            elif len(buf) < cap: buf.append(nxt)
            else: sendq.append(nxt)
            nxt += 1
        elif t in names and t not in home and t not in recvq:
            if t in hand: done.append(hand.pop(t))
            if buf:
                hand[t] = buf.popleft()
                if sendq: buf.append(sendq.popleft())
            elif sendq: hand[t] = sendq.popleft()
            elif closed: home.add(t)
            else: recvq.append(t)
    return [done, list(buf), ending()]`,
    py: (inp, acts) => `play(${inp.cap}, ${inp.dryers}, ${inp.close === "yes" ? "True" : "False"}, ${JSON.stringify(inp.first.concat(acts))})`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
