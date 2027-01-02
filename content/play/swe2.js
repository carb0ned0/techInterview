// ==== swe.tdd ====
// Test-driven development as a card for somebody who doesn't know the game: a wrong answer first, then the least that helps, then all the old questions again.
(() => {
  const BOTH = "clap stamp", ALL = Array.from({ length: 15 }, (_, i) => i + 1);
  const cd = t => `<code>${t}</code>`, two = (e, c) => ({ e, c }), opt = L => L.map(([e, c]) => ({ e, c })), up = t => t[0].toUpperCase() + t.slice(1);
  const list = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const gcd = (a, b) => b ? gcd(b, a % b) : a, step = nums => nums.reduce(gcd);
  // the rules of the game, and what the card (the code so far) makes of a number
  const right = n => [n % 3 ? "" : "clap", n % 5 ? "" : "stamp"].filter(Boolean).join(" ") || String(n);
  const fits = (nums, n) => nums.includes(n) || nums.length > 1 && n % step(nums) === 0;
  const found = (s, n) => s.lines.filter(l => l.s && fits(l.nums, n)).map(l => l.s).reverse();
  const turn = (s, n) => { const f = found(s, n), p = s.lines[0].nums; return f.length ? f.slice(0, s.most).sort().join(" ") : p.length > 1 ? String(n) : p.length ? String(p[0]) : null; };
  const red = s => s.asked.filter(n => turn(s, n) !== right(n)), wrong = s => ALL.filter(n => turn(s, n) !== right(n)), line = (s, k) => s.lines.find(l => l.s === k && l.nums.length);

  const ORD = n => n + (n === 3 ? "rd" : "th"), VERB = { clap: "claps", stamp: "stamps", [BOTH]: "claps and stamps" }, DO = { clap: "clap", stamp: "stamp", [BOTH]: "clap and stamp" };
  const does = a => a === null ? "does nothing" : VERB[a] || `says ${a}`, must = a => DO[a] || `say ${a}`, val = a => a === null ? cd("None") : cd(`"${a}"`), call = n => cd(`turn(${n})`);
  const cond = l => l.nums.length < 2 ? `n == ${l.nums[0]}` : `n % ${step(l.nums)} == 0`, every = l => `every ${ORD(step(l.nums))} number`;
  const lineE = l => `${l.nums.length < 2 ? `At ${l.nums[0]}` : up(every(l))}: ${DO[l.s]}`;
  const once = (s, k, q) => q && !s.q[k] ? (s.q[k] = 1, q) : null;

  const CODE = `from math import gcd

lines, tests = {"": []}, {}      # newest line last
most, BOTH = 1, "clap stamp"     # most: lines that count

def fits(nums, n):               # one number, or a pattern
    return n in nums or len(nums) > 1 and n % gcd(*nums) == 0

def turn(n):                     # runs the code so far
    found = [s for s in reversed(lines)
             if s and fits(lines[s], n)]
    if found:
        return " ".join(sorted(found[:most]))
    plain = lines[""]            # the last line: no sound
    if len(plain) > 1:
        return str(n)
    return str(plain[0]) if plain else None

def red():                       # which tests fail?
    return [n for n, want in tests.items() if turn(n) != want]

def add_test(n, want):
    tests[n] = want
    if red():                    # write the least that helps
        sound = "" if want == str(n) else want
        lines.setdefault(sound, []).append(n)
    if red():                    # an old test: its line first
        lines[BOTH] = lines.pop(BOTH)

def tidy():                      # write each sound only once
    global most
    both, most = lines.pop(BOTH), 2
    if red():                    # an answer changed: go back
        lines[BOTH], most = both, 1`;
  const L = (() => { const T = CODE.split("\n"), at = (t, k = 1) => { for (let i = 0; i < T.length; i++) if (T[i].includes(t) && !--k) return i + 1; throw Error(t); };
    return { put: at("tests[n] = want"), r1: at("if red()", 1), all: at("return [n for n"), snd: at("sound = "), set: at("setdefault"), r2: at("if red()", 2), pop: at("lines[BOTH] = "), both: at("both, most"), r3: at("if red()", 3), back: at("lines[BOTH], most"), found: at("found = ["), iff: at("if found"), plain: at("plain = lines"), len: at("if len(plain)"), str: at("return str(n)"), fix: at("return str(plain[0])") }; })();

  // one question: Hugo answers from his card. If that's wrong, the card gets the least that helps, and all the old questions are asked again
  function ask(s, n, add) {
    const want = right(n), key = want === String(n) ? "" : want, a = turn(s, n), had = s.lines.some(l => l.nums.length), l = line(s, key), p = s.lines[0].nums, f = found(s, n);
    s.now = n; s.phase = "ask"; s.hot = null; s.asked.push(n);
    if (a === want) return add([L.put, L.r1, L.all], s,
      key ? `You ask ${n}. Hugo ${VERB[want]}, because "${every(l)}" fits ${n} too. Right at once: nothing is missing, so you write nothing.` : `You ask ${n}. Hugo says ${n}, because the card tells him to say the number. Right at once, so you write nothing.`,
      key ? `${call(n)} returns ${val(want)} already, because ${cd(cond(l))} is true for ${n} as well. The new test is green at once, so there's no code to write.` : `${call(n)} returns ${val(want)} already, thanks to ${cd("return str(n)")}. The new test is green at once, so there's no code to write.`,
      once(s, "free", { q: key ? two(`The card says: ${every(l)}, ${DO[want]}. Now you ask ${n}. What do you have to write on the card?`, `The code has ${cd(`if ${cond(l)}: return "${want}"`)}. You add a test for ${n}. What code do you write for it?`) : two(`The card says: say the number. Now you ask ${n}. What do you have to write on the card?`, `The code ends with ${cd("return str(n)")}. You add a test for ${n}. What code do you write for it?`),
        opts: opt(key ? [["Nothing", "No code at all"], [`At ${n}: ${DO[want]}`, `if n == ${n}: return "${want}"`], [`Every ${ORD(n)} number: ${DO[want]}`, `if n % ${n} == 0: return "${want}"`]] : [["Nothing", "No code at all"], [`At ${n}: say ${n}`, `if n == ${n}: return "${n}"`], [`After ${n - 1}: say ${n}`, `if n > ${n - 1}: return "${n}"`]]), a: 0,
        why: two(`He gets ${n} right with what he has. You only write after a wrong answer. Otherwise the card grows, and nobody knows what for.`, `${call(n)} is right already. You only write code for a red test. Otherwise the code grows, and nobody knows what for.`) }));

    // wrong: why he says what he says
    const Q = key && l && l.nums.length < 2 && a !== null ? once(s, "one", { q: two(`The card says: at ${l.nums[0]}, ${DO[want]}. Now you ask ${n}. What does Hugo do?`, `The code has ${cd(`if n == ${l.nums[0]}: return "${want}"`)}. What does ${call(n)} return?`),
      opts: opt([[`He ${VERB[want]}`, `"${want}"`], [`He ${does(a)}`, `"${a}"`], ["He does nothing", "None"]]), a: 1, why: two(`You know the rule, every ${want === "clap" ? "3rd" : "5th"} number. But the card speaks of ${l.nums[0]} only, and Hugo can't know what you meant.`, `The condition is true for ${l.nums[0]} only. The code knows the examples it was written for, not the rule in your head.`) })
      : n === 15 && f.length ? once(s, "both", { q: f.length > 1 ? two("Two lines on the card fit 15: one says clap, one says stamp. What does Hugo do at 15?", `Two conditions are true for 15: one returns ${cd('"clap"')}, one returns ${cd('"stamp"')}. What does ${call(15)} return?`) : two(`On the card, "${every(line(s, a))}: ${DO[a]}" fits 15. Now you ask 15. What does Hugo do?`, `The code has ${cd(`if ${cond(line(s, a))}: return "${a}"`)}. What does ${call(15)} return?`),
        opts: opt([["He claps and stamps", `"${BOTH}"`], [`He only ${VERB[a]}`, `"${a}"`], ["He says 15", '"15"']]), a: 1, why: two("He does the first line that fits, and then he stops. Nobody has told him that 15 needs both.", `The first ${cd("return")} ends the function. No test has asked for both sounds yet.`) }) : null;
    const should = `He should ${must(want)}`, [e, c] = a === null ? had ? [`You ask ${n}. Hugo does nothing, because no line on his card fits. ${should}, so that's what is missing.`, `${call(n)} returns ${val(null)}, because no line fits. The test wants ${val(want)}, so it's red.`]
      : [`You ask ${n}. Hugo does nothing, because his card is empty. You know the right answer: ${must(want)}. So now you know what is missing.`, `The test wants ${val(want)}, but ${cd("turn")} has no code in it yet, so it returns ${val(null)}. Red, as it should be: this test can fail.`]
      : f.length ? [`You ask 15. Hugo ${VERB[a]}, because he stops at the first line that fits. ${should}.`, `${call(n)} returns ${val(a)}, because it stops at the first line that fits. The test wants ${val(want)}, so it's red.`]
        : a !== String(n) ? [`You ask ${n}, and Hugo says ${a}. That's what his card tells him${s.lines.length > 1 ? " when no other line fits" : ", whatever you ask"}. ${should}.`, `${call(n)} returns ${val(a)}, because ${cd(`return "${a}"`)} does that for every number${s.lines.length > 1 ? " that no other line fits" : ""}. The test wants ${val(want)}, so it's red.`]
          : !l ? [`You ask ${n}. Hugo says ${n}, because ${key === BOTH ? "no line with a sound fits 15" : `his card says nothing about a ${DO[want]}`} yet. ${should}.`, `${call(n)} returns ${val(a)}, because ${cd("return str(n)")} fits any number. The test wants ${val(want)}, so it's red. Now you know what to write.`]
            : [`You ask ${n}. Hugo says ${n}, because his card says ${DO[want]} only ${l.nums.length < 2 ? `at ${l.nums[0]}` : `at ${every(l)}`}. ${should}.`, `${call(n)} returns ${val(a)}, because ${cd(cond(l))} isn't true for ${n}. The test wants ${val(want)}, so it's red.`];
    add([L.put, L.r1, L.all], s, e, c, Q);

    // the least that helps
    const was = l ? l.nums.slice() : null; let x = s.lines.find(v => v.s === key); if (!x) s.lines.push(x = { s: key, nums: [] }); x.nums.push(n);
    const bad = red(s), k = s.asked.length, others = s.lines.some(v => v.s && v.nums.length);
    s.phase = "all"; s.hot = key || "say";
    const far = key && x.nums.length === 2 && step(x.nums) > (key === "clap" ? 3 : 5) ? key === "clap" ? "3rd" : "5th" : "";
    const old = bad.length ? two(` You ask the old ones again, and ${bad[0]} is wrong now: this line comes first, so Hugo only ${VERB[turn(s, bad[0])]}.`, ` But an old test is red now: ${call(bad[0])} returns ${val(turn(s, bad[0]))}, because this line comes first.`) : k > 1 ? two(` You ask ${k > 2 ? `all ${k}` : "both"} again: all right.`, ` ${k > 2 ? `All ${k}` : "Both"} tests are green.`) : two("", " Green.");
    const [we, wc] = !key ? p.length < 2 ? [`You write the least that helps: ${others ? "otherwise" : "always"} say ${n}. That isn't cheating. It's right for ${k > 1 ? "every number" : "everything"} you've asked so far.`, `${cd(`return "${n}"`)} is the least code that turns this test green. It looks silly, but it passes every test there is. The next tests will show what's missing.`]
        : [`Always ${p[0]} can't be right for both ${p[0]} and ${n}. So the line becomes "say the number".`, `A fixed text can't pass the tests for ${p[0]} and for ${n}. So the last line becomes ${cd("return str(n)")}.`]
      : !was ? [`You write a line for ${n} only, because you haven't asked for more.${s.lines.some(v => v !== x && v.nums.length) ? " It goes on top: the first line that fits counts." : ""}`, `The new line is for ${n} only, because no test asks for more: ${cd(`if ${cond(x)}: return "${want}"`)}.${s.lines.some(v => v !== x && v.nums.length) ? " It goes on top, because the first match wins." : ""}`]
        : was.length < 2 ? [`${up(DO[want])} at ${was[0]} and at ${n}: one line says both, "${every(x)}".${far ? ` Hugo can't know that you mean every ${far}.` : ""}`, `One condition passes both tests, ${was[0]} and ${n}: ${cd(cond(x))}.${far ? ` No test says that every ${far} number is meant.` : ` So the line for ${was[0]} becomes a pattern.`}`]
          : [`"Every ${ORD(step(was))} number" doesn't reach ${n}, but "${every(x)}" does.`, `${cd(`n % ${step(was)} == 0`)} is too narrow for ${n}. ${cd(cond(x))} passes the tests for ${list(x.nums)}.`];
    const tail = !key && p.length < 2 ? two(bad.length ? old.e : "", bad.length ? old.c : "") : old;
    add([L.snd, L.set, L.r2, L.all], s, we + tail.e, wc + tail.c);

    // an old answer has turned wrong: only the line for 15 can lie too low
    if (bad.length) {
      s.lines.push(s.lines.splice(s.lines.findIndex(v => v.s === BOTH), 1)[0]); s.hot = BOTH; s.broke = true;
      add([L.pop], s, `So the line for 15 goes back to the top. You ask all the numbers again: all right. Without the old questions, you wouldn't have noticed.`, `So the line for 15 goes back to the top, where it's checked first. All the tests are green. Without the old test, nobody would have noticed.`);
    }
  }

  // Hugo counts to 15 alone
  function play(s, add) {
    const W = wrong(s), k = s.asked.length, few = W.length <= 6, p = s.lines[0].nums.length; s.phase = "game"; s.now = s.hot = null; s.free = true; s.wrong = W.length;
    const w = W[0], ok = ALL.filter(n => !W.includes(n)), x = ok.find(n => !s.asked.includes(n)) || ok[ok.length - 1];
    const cause = w && (right(w) === String(w) ? two(p ? `For a number without a sound, the card always says ${s.lines[0].nums[0]}, because you asked about only one of them.` : "No line on the card fits it, because you never asked about a number without a sound.", p ? `The last line still returns a fixed text, because only one test wants a plain number.` : "There is no last line yet, because no test wants a plain number.")
      : (v => v && right(w) !== BOTH ? two(`For a ${DO[right(w)]}, the card knows only "${v.nums.length < 2 ? `at ${v.nums[0]}` : every(v)}".`, `For ${val(right(w))}, the code only has ${cd(cond(v))}.`) : two(`You never asked for a ${DO[right(w)].replace(" and ", " and a ")}, so the card doesn't have it.`, `No test has asked for ${val(right(w))}, so the code doesn't have it.`))(line(s, right(w))));
    const Q = k > 2 && k < ALL.length && x && once(s, "game", { q: two(`You've asked ${k} numbers, and all the answers are right now. Hugo counts to 15 on his own. How does it go?`, `All ${k} tests are green. Now the program calls ${cd("turn")} for 1 to 15. How does it go?`),
      opts: opt(W.length ? [["Without a mistake", "Everything is right"], [`His first mistake is at ${w}`, `The first mistake is at ${w}`], [`His first mistake is at ${x}`, `The first mistake is at ${x}`]] : [["Without a mistake", "Everything is right"], [`His first mistake is at ${x}`, `The first mistake is at ${x}`], ["He makes a mistake at every number you didn't ask", "Every number without a test is wrong"]]), a: W.length ? 1 : 0,
      why: W.length ? two(`${cause.e}${x < w && !s.asked.includes(x) ? ` You never asked about ${x} either, but another line fits it.` : ""}`, `${cause.c}${x < w && !s.asked.includes(x) ? ` There's no test for ${x} either, but another line covers it.` : ""}`) : two("The card has a pattern for every kind of number, and your questions were enough to find them.", "The code has a pattern for every kind of number, and your tests were enough to force them.") });
    add([L.found, L.iff, L.plain, L.len, p > 1 ? L.str : L.fix], s,
      !k ? "Hugo counts to 15 and does nothing at all, because his card is empty. So any question you ask first will get a wrong answer."
        : W.length ? `Hugo counts to 15 and makes ${few ? W.length === 1 ? `one mistake, at ${w}` : `mistakes at ${list(W)}` : `${W.length} mistakes`}. He gets ${k > 1 ? "all your questions" : "your only question"} right, but you never asked about ${W.length > 1 ? "these" : "this one"}. A mistake can hide wherever nobody asks.`
          : !s.neat ? `Hugo counts to 15 without a mistake${k < ALL.length ? `, although you asked only ${k} numbers` : ". Only some of your 15 questions changed the card"}. Each sound is on the card twice, so now you can tidy up.` : `Hugo counts to 15 without a mistake. ${k < ALL.length ? `You asked only ${k} numbers, and the lines on the card fit all the others too.` : "Only some of your 15 questions changed the card. The others were right at once."}`,
      !k ? `${cd("turn")} returns ${val(null)} for every number, because it has no code in it yet. So any test you add first will be red.`
        : W.length ? `${k > 1 ? `${k > 2 ? `All ${k}` : "Both"} tests are` : "The only test is"} green, and ${cd("turn")} is still wrong for ${few ? list(W) : `${W.length} numbers`}. Green only means: right for the examples that somebody thought of.`
          : `${cd("turn")} is right for 1 to 15. ${k < ALL.length ? `${k} tests were enough, because they led to the right patterns.` : "There are 15 tests, but only some of them needed new code. The others were green at once."}${s.neat ? "" : ` Each sound is in the code twice. All the tests are green, so now you can refactor: ${cd("tidy()")}.`}`, Q);
  }

  // each sound on one line only: the line for 15 goes away, and every line that fits counts
  function tidy(s, add) {
    const k = s.asked.length, gap = ["clap", "stamp"].filter(v => !(line(s, v) && fits(line(s, v).nums, 15))); s.lines = s.lines.filter(v => v.s !== BOTH); s.most = 2; s.phase = "all"; s.now = s.hot = null;
    if (!red(s).length) { s.neat = true; return add([L.both, L.r3, L.all], s, `"Clap" and "stamp" were each on the card twice. Now each has one line, and every line that fits counts. You ask all ${k} again: no answer has changed.`, `<b>Refactor</b>: ${cd('"clap"')} and ${cd('"stamp"')} were each in the code twice, now only once. All ${k} tests are still green: simpler code, the same answers.`); }
    const miss = list(gap.map(v => DO[v])), pat = list(gap.map(v => `"every ${v === "clap" ? "3rd" : "5th"} number: ${v}"`)), pc = list(gap.map(v => cd(`n % ${v === "clap" ? 3 : 5} == 0`)));
    add([L.both, L.r3, L.all], s, `You cross out the line for 15, and now every line that fits counts. But you ask the old ones again, and 15 is wrong: no other line says ${miss} for 15.`, `The line for 15 goes, and now every line that fits counts. But its test is red: ${call(15)} returns ${val(turn(s, 15))}, because no other line adds ${list(gap.map(val))} for 15.`);
    s.lines.push({ s: BOTH, nums: [15] }); s.most = 1; s.hot = BOTH;
    add([L.back], s, `So the line for 15 comes back: tidying up must not change any answer. First the card needs ${pat}.`, `So the line for 15 comes back: a refactoring must not change what ${cd("turn")} returns. First the code needs ${pc}.`);
  }

  const outOf = s => [ALL.map(n => turn(s, n)), s.lines.map(l => [l.s, l.nums]), s.most];
  const PLAIN = ALL.filter(n => right(n) === String(n)), CLAP = [3, 6, 9, 12], STAMP = [5, 10];
  const fresh = () => ({ lines: [{ s: "", nums: [] }], most: 1, asked: [], now: null, hot: null, phase: "all", free: false, q: {}, wrong: null, broke: false, neat: false });
  const enough = asks => { const s = fresh(); asks.forEach(n => ask(s, n, () => {})); return !wrong(s).length; };   // do these questions lead to a card without a mistake?
  const many = n => n === 1 ? "one question" : `${n} questions`, tests = n => n === 1 ? "one test" : `${n} tests`;

  PLAY({
    id: "swe.tdd",
    name: ({ asks }) => ({ e: PLAIN.includes(asks[0]) ? `The card says: always say ${asks[0]}. Is that cheating?` : "A wrong answer shows what is missing on the card", c: "Red, green, refactor: turn(n) grows test by test" }),
    aim: { e: "See how wrong answers, one at a time, lead to a card where every line has a reason.", c: "Grow a function test by test, and see what a case without a test can hide." },
    link: { e: "The card is the code, and every number you ask is a test. A wrong answer is red, and the least that makes it right is green. Tidying up the card is refactoring.", c: "Red: write a test that fails. Green: write the least code that passes it. Refactor: tidy up while all tests stay green. Then the next test. That is TDD." },
    story: { e: "Count to 15. Clap instead of every 3rd number, stamp instead of every 5th, do both at 15. Hugo does only what his card says.", c: "turn(n) should return \"clap\" for every 3rd number, \"stamp\" for every 5th, both for 15. It's written one test at a time." },
    task: ({ asks }) => asks.length && enough(asks) ? { e: `Find out how ${many(asks.length)} take Hugo to 15 without a mistake.`, c: `Find out how ${tests(asks.length)} make turn right for 1 to 15.` } : asks.length ? { e: `Find out how far ${many(asks.length)} take${asks.length > 1 ? "" : "s"} Hugo, and what he still gets wrong.`, c: `Find out how far ${tests(asks.length)} take${asks.length > 1 ? "" : "s"} the code, and what it still gets wrong.` } : { e: "Find out what Hugo does when his card is empty.", c: "Find out what turn returns when there is no code yet." },
    press: { e: "Press a number to ask Hugo what he does there. If he's wrong, you write the least that helps on his card.", c: "Press a number to add a test for it. If it's red, the least code that passes gets written." },
    watch: { e: "What Hugo does at a number you haven't asked about yet. Does he know what you meant?", c: "What turn returns for a number without a test. Does the code know what you meant?" },
    got: ({ asks }) => !asks.length ? { e: "An empty card is wrong at any number, and each wrong answer shows which line is missing. After each new line, you ask all the old questions again. What you never ask can still be wrong.", c: "Without code, the first test is always red, and that shows what is missing. Write the least that passes, run all the tests, take the next one. What nobody tests can still be wrong." } : { e: "First a wrong answer, then the least that makes it right, then all the old questions again. So every line on the card has a reason. But what you never asked can still be wrong.", c: "Red: a new test fails. Green: the least code that passes it, and all the old tests too. So every line of code has a test that needed it. But a case that nobody tested can still be wrong." },
    quiz: { q: { e: "A new game: Hugo has to say the double of every number. You ask only 2, and he says 4. Which wrong card says 4 as well?", c: "A new function: double(n). The only test is double(2) == 4, and it's green. Which wrong code passes it as well?" },
      opts: [{ e: "Add 2", c: "return n + 2" }, { e: "Add 3", c: "return n + 3" }, { e: "Take it three times", c: "return n * 3" }], a: 0,
      why: { e: "2 and 2 makes 4, just like double 2. One question fits many cards. A second one, such as 5, shows which card is right.", c: "2 + 2 is 4, just like 2 * 2. One example fits many programs. A second one, such as double(5) == 10, rules this one out." } },
    start: { asks: [1, 2, 3, 6, 9, 5] },
    turn: { inp: { asks: [2, 5, 10, 7, 3] }, e: "Another order: you ask 2 first, and the stamps come before the clap. Where does Hugo go wrong at the end?", c: "Another order: the test for 2 comes first, and stamp comes before clap. Where is turn still wrong at the end?" },
    inputs: [{ k: "asks", n: { e: "You ask", c: "tests" }, t: "list", max: 80 }],
    keep: true,
    check: ({ asks }) => !asks.every(n => Number.isInteger(n) && n > 0 && n < 16) ? "Use whole numbers from 1 to 15, for example 1, 2, 3, 6." : new Set(asks).size < asks.length ? "Write each number only once. All the old ones are asked again anyway." : "",
    tries: [
      { n: { e: "An empty card", c: "No tests yet" }, inp: { asks: [] } },
      { n: { e: "Ask 6 and 12, never 3", c: "Test 6 and 12, never 3" }, inp: { asks: [1, 2, 6, 12, 5, 10, 15] } },
    ],
    random: r => { const mix = A => { const a = A.slice(), o = []; while (a.length) o.push(a.splice(Math.floor(r() * a.length), 1)[0]); return o; };
      return { asks: mix([...mix(PLAIN).slice(0, r() < .7 ? 2 : 1), ...mix(CLAP).slice(0, 2), ...mix(STAMP).slice(0, r() < .5 ? 2 : 1), ...(r() < .6 ? [15] : [])]) }; },
    hint: { e: "Try another order too. What happens to the card if you ask 15 before 3 and 6?", c: "Try another order too. What happens to the code if the test for 15 comes before 3 and 6?" },
    code: CODE,
    pre: `from math import gcd
def right(n):
    return " ".join([s for k, s in [(3, "clap"), (5, "stamp")] if n % k == 0]) or str(n)`,
    run({ asks }, add) {
      const s = fresh();
      add(null, s, asks.length ? "Hugo's card is still empty. You ask him one number at a time, and you write on the card only when his answer is wrong." : "Hugo's card is still empty, and nobody has asked him anything. What does he do if he has to play now?",
        asks.length ? `There is no code yet, and no test. ${cd("add_test")} plays the programmer. It takes one test at a time, and it writes code into ${cd("lines")} only when that test is red.` : `There is no code yet, and no test. What does ${cd("turn")} return now?`);
      for (const n of asks) ask(s, n, add);
      play(s, add);
      return outOf(s);
    },
    acts: s => [{ k: "play", n: { e: "Let Hugo count to 15", c: "Run 1 to 15" }, ic: "play" }, ...(line(s, BOTH) ? [{ k: "tidy", n: { e: "Tidy up", c: "tidy()" }, ic: "tool" }] : [])],
    act: (s, k, add) => k === "play" ? play(s, add) : k === "tidy" ? line(s, BOTH) && tidy(s, add) : ask(s, +k.slice(1), add),
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const game = s.phase === "game", show = n => game || s.asked.includes(n), said = a => a === null ? C ? "None" : "..." : C ? a : a === BOTH ? "both" : DO[a] || `“${a}”`;
      const snd = s.lines.filter(l => l.s && l.nums.length).reverse(), p = s.lines[0].nums, neat = s.most > 1, hot = k => s.hot === k ? "on" : "", pic = { clap: "hand", stamp: "shoe", [BOTH]: "runner" };
      if (neat) snd.sort((a, b) => a.s < b.s ? -1 : 1);
      const items = C ? [...(neat ? [{ k: "out", v: "out = []" }] : []), ...snd.map(l => ({ k: "l" + l.s, v: `if ${cond(l)}: ${neat ? `out.append("${l.s}")` : `return "${l.s}"`}`, cls: hot(l.s) })), ...(neat ? [{ k: "say", v: `return " ".join(out) or ${p.length > 1 ? "str(n)" : p.length ? `"${p[0]}"` : "None"}`, cls: hot("say") }] : p.length ? [{ k: "say", v: `return ${p.length > 1 ? "str(n)" : `"${p[0]}"`}`, cls: hot("say") }] : [])]
        : [...snd.map(l => ({ k: "l" + l.s, v: lineE(l), pic: pic[l.s], cls: hot(l.s) })), ...(p.length ? [{ k: "say", v: `${snd.length ? "Otherwise: say" : p.length > 1 ? "Say" : "Always say"} ${p.length > 1 ? "the number" : p[0]}`, pic: "chat", cls: hot("say") }] : [])];
      return [
        { t: "cells", cap: game ? C ? "turn(1) to turn(15)" : "Hugo counts to 15" : C ? "The tests, and what turn(n) returns" : "What Hugo does at the numbers you ask", can: C ? "Press a number to add a test" : "Press a number to ask Hugo",
          items: ALL.map(n => { const a = turn(s, n), yes = show(n); return { k: "n" + n, v: n, sub: yes ? said(a) : " ", cls: !yes ? "" : s.phase === "ask" && n !== s.now ? "seen" : a === right(n) ? "ok" : "bad", tap: s.free && !s.asked.includes(n) ? "n" + n : undefined, lbl: `${n}${yes ? `: ${C ? said(a) : "Hugo " + does(a)}` : ""}. Press to ${C ? "add a test" : "ask Hugo"}` }; }) },
        { t: "lines", prose: !C, cap: C ? "turn(n) so far" : `Hugo's card: ${neat ? "every line that fits" : "the first line that fits"} counts`, items, empty: C ? "no code yet" : "empty" },
      ];
    },
    goals: [
      { n: { e: "Hugo counts to 15 without a mistake, and you've asked him at most seven numbers", c: "The code is right for 1 to 15, with at most seven tests" }, hint: { e: "Two numbers of a kind make a pattern. And 15 needs a question of its own.", c: "Two tests of a kind make a pattern. And 15 needs a test of its own." }, how: { e: "It asks 1 and 2 for plain numbers, 3 and 6 for the clap, 5 and 10 for the stamp, and 15 for both. The second number of a kind turns one line into a pattern.", c: "It tests 1 and 2 for the plain number, 3 and 6 for clap, 5 and 10 for stamp, and 15 for both. The second test of a kind turns one number into a pattern." }, ok: x => x.end && x.s.phase === "game" && x.s.wrong === 0 && x.s.asked.length <= 7, by: { inp: { asks: [] }, acts: ["n1", "n2", "n3", "n6", "n5", "n10", "n15", "play"] } },
      { n: { e: "A new line on the card makes an old answer wrong", c: "Code for a new test turns an old test red" }, hint: { e: "A new line goes on top, and the first line that fits counts. Which number fits two rules?", c: "A new line goes on top, and the first match wins. Which number fits two rules?" }, how: { e: "It asks 15 first, then 3 and 6. \"Every 3rd number\" fits 15 too and comes first, so 15 is wrong for a moment. Only the old questions show it, and the line for 15 moves to the top.", c: "It tests 15 first, then 3 and 6. n % 3 == 0 is true for 15 too and comes first, so the old test turns red. That shows that the line for 15 has to move to the top." }, ok: x => x.s.broke, by: { inp: { asks: [] }, acts: ["n15", "n3", "n6"] } },
      { n: { e: "Hugo counts to 15 without a mistake, and each sound is written on his card only once", c: "The code is right for 1 to 15, and each sound is written in it only once" }, hint: { e: "Ask the numbers that Hugo still gets wrong. Then look at the lines that say nearly the same.", c: "Test the numbers that are still wrong. Then look at the lines that do nearly the same." }, how: { e: "It asks 10 and 15, so no mistake is left. Then it tidies up: one line claps, one line stamps, and at 15 both fit. All the old answers stay right.", c: "It tests 10 and 15, so nothing is wrong any more. Then it refactors: one line for clap, one for stamp, and at 15 both are true. All tests stay green." }, ok: x => x.end && x.s.phase === "game" && x.s.wrong === 0 && x.s.neat, by: { inp: { asks: [1, 2, 3, 6, 9, 5] }, acts: ["n10", "n15", "tidy", "play"] } },
    ],
    think: [
      "Ask first, then write. A test that has been red shows two things: <b>something is missing</b>, and the test can notice it.",
      "Write the least that helps, even if it looks silly. If it isn't enough, <b>the next example will show it</b>. If the real rule is clear to you, you may write it at once.",
      "Choose examples that tell the rules apart. 6 and 12 also fit \"every 6th number\". 3 doesn't.",
      "After every change, run all the tests. And tidy up only while all of them are green: then you see at once if an answer has changed.",
    ],
    life: [
      "You teach a friend a card game by playing it. When she makes a wrong move, you tell her the rule that was missing, not the whole rule book at the start.",
      "Somebody goes shopping for you with a list. It said \"milk\", and you got the wrong one. So next time you write which milk.",
      "Somebody reports a bug. First you write a test that shows it, then you repair it. After that, it can't come back unnoticed.",
    ],
    map: [["Hugo's card", "The code of <code>turn(n)</code> so far, kept in <code>lines</code>"], ["You ask a number and know the right answer", "A new test: <code>add_test(n, want)</code>"], ["A wrong answer", "Red: <code>turn(n) != want</code>"], ["Write the least that helps", "The simplest code that passes: green"], ["Ask all the numbers again", "Run all the tests: <code>red()</code> finds the ones that fail"], ["Each sound on one line only", "Refactor: <code>tidy()</code>"], ["Hugo counts to 15 on his own", "The code in real use, also with numbers that nobody tested"]],
    limit: "The program has one fixed habit: two numbers with the same sound become the narrowest pattern that fits both. A person thinks about the rules instead. And in real life you tidy up after every green test, whenever something is in the code twice, not only at 15. You also know every right answer here. In real work, that's often the hardest part.",
    py: ({ asks }, acts) => `for n in ${JSON.stringify(asks)}: add_test(n, right(n))
[turn(n) for n in range(1, 16)]
for a in ${JSON.stringify(acts)}:
    if a == "play": [turn(n) for n in range(1, 16)]
    elif a == "tidy": tidy()
    else: add_test(int(a[1:]), right(int(a[1:])))
RESULT = [[turn(n) for n in range(1, 16)], [[s, v] for s, v in lines.items()], most]`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== swe.regex ====
// Greedy, lazy and "anything but" as a strip of pictures from a school day: which end is tried first, and so where the piece from bell to bell ends.
(() => {
  const Q = '"', MUCH = '".*"', LITTLE = '".*?"', NONE = '"[^"]*"', START = '"Jo","tea",2', KEY = { much: MUCH, little: LITTLE, none: NONE };
  const cd = t => `<code>${String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;")}</code>`, two = (e, c) => ({ e, c }), opt = L => L.map(([e, c]) => ({ e, c })), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const MID = { [MUCH]: two("as much as she can", ".*"), [LITTLE]: two("as little as she can", ".*?"), [NONE]: two("no bell in between", '[^"]*') };
  // every character is a picture: a quote is a bell, the others are things from a school day
  const FIX = { [Q]: "bell", J: "ruler", o: "book", t: "pencil", e: "brush", a: "paper", ",": "ball", x: "clock" }, REST = ["map", "music", "fruit", "cup", "chair", "ruler", "book", "pencil"];
  const thing = ch => FIX[ch] || (/\d/.test(ch) ? "bus" : /[a-z]/i.test(ch) ? REST[ch.charCodeAt(0) % REST.length] : "door"), some = ch => /music|fruit|paper/.test(thing(ch)) ? thing(ch) : "a " + thing(ch);

  // the search itself: the ends in the order in which they are tried, and the piece
  const ends = (text, rule) => { const a = text.indexOf(Q), L = []; if (a < 0) return L; for (let e = a + 1; e <= text.length; e++) if (rule !== NONE || !text.slice(a + 1, e).includes(Q)) L.push(e); return rule === LITTLE ? L : L.reverse(); };
  const cut = (text, rule) => { const e = ends(text, rule).find(e => text[e] === Q); return e === undefined ? null : text.slice(text.indexOf(Q), e + 1); };

  const CODE = `LAZY, NO_QUOTE = '".*?"', '"[^"]*"'

def find(text, rule):         # like re.search(rule, text)
    start = text.find('"')    # the first quote
    if start < 0:
        return None
    ends = range(start + 1, len(text) + 1)
    if rule == NO_QUOTE:      # no quote in the middle
        ends = [e for e in ends
                if '"' not in text[start + 1:e]]
    if rule != LAZY:          # greedy: longest first
        ends = reversed(ends)
    for stop in ends:         # where the middle stops
        if text[stop:stop + 1] == '"':
            return text[start:stop + 1]
    return None               # every end was tried`;
  const L = (() => { const T = CODE.split("\n"), at = t => { const i = T.findIndex(l => l.includes(t)); if (i < 0) throw Error(t); return i + 1; };
    return { start: at("start = "), no: at("if start < 0"), zero: at("return None"), ends: at("ends = range"), only: at("if rule == NO_QUOTE"), list: at("ends = [e"), greedy: at("if rule != LAZY"), rev: at("ends = reversed"), loop: at("for stop in"), fits: at("== '\"'"), ret: at("return text[start"), none: at("return None               #") }; })();
  const head = rule => [L.start, L.no, L.ends, L.only, ...(rule === NONE ? [L.list] : []), L.greedy, ...(rule === LITTLE ? [] : [L.rev])];

  // what she gets, in words
  const sum = (s, k = s.res.length, more = s.res.slice(1, -1).split(Q).length - 1) => s.text === START ? s.rule === MUCH ? two(`Her piece has ${k} pictures: two lessons, and the break between them.`, `The match is ${cd(s.res)}, from the first quote to the last.`) : two(`Her piece has ${k} pictures: exactly one lesson.`, `The match is ${cd(s.res)}.`)
    : two(`Her piece has ${k} pictures${more ? `, and there ${more > 1 ? `are ${more} more bells` : "is one more bell"} in the middle` : ", from one bell to the next"}.`, `The match is ${cd(s.res)}${more ? `, with ${more > 1 ? `${more} more quotes` : "one more quote"} in the middle` : ""}.`);
  const once = (s, k, q) => s.q[k] ? null : (s.q[k] = 1, q);

  // one search, picture by picture
  function walk(s, add, demo) {
    const { text, rule } = s, n = text.length, a = text.indexOf(Q), E = ends(text, rule), hit = E.findIndex(e => text[e] === Q), bells = [...text].map((c, i) => c === Q ? i : -1).filter(i => i > a), last = bells[bells.length - 1];
    Object.assign(s, { start: null, stop: null, phase: "rule", res: undefined, back: 0 });
    if (demo) add(null, s, `A lesson begins with a bell and ends with a bell. So Ayla has a rule with three parts: a bell, then ${rule === NONE ? "only pictures without a bell" : MID[rule].e}, then a bell.`, `The pattern has three parts, and they are matched from left to right: a quote, then ${cd(MID[rule].c)}, then a quote.`);
    if (a < 0) { s.phase = "none"; s.res = null; return add([L.start, L.no, L.zero], s, "There is no bell on the strip, so her piece can't begin anywhere. She gets nothing.", `There is no quote in the text, so no match can start. ${cd("find")} returns ${cd("None")}.`); }
    s.start = a;
    if (demo) add([L.start, L.no], s, `She goes along the strip from the left. The first bell is picture ${a + 1}, so her piece begins there.`, `A search starts as far left as it can. The first quote is at position ${a}, so ${cd("start")} is ${a}.`);
    const H = demo ? head(rule).slice(2) : head(rule), look = (i, lines, e, c, q) => { s.stop = E[i]; s.phase = "look"; s.back = rule === LITTLE ? 0 : E[0] - E[i]; add(lines, s, e, c, q); }, F = [L.loop, L.fits], sign = i => text[i] === "," ? "a comma" : text[i] === " " ? "a space" : cd(text[i]);
    let i = 0;
    if (a === n - 1) { s.phase = "none"; s.res = null; s.stop = n; s.free = true; return add([...H, ...F, L.loop, L.none], s, `The first bell is the last picture on the strip. Nothing can follow it, so there is no piece.`, `The first quote is the last character. Nothing can follow it, so ${cd("find")} returns ${cd("None")}.`); }
    if (rule === MUCH) {
      s.stop = n; s.phase = "take";
      add(H, s, `In the middle she takes as much as she can, so she goes right to the end of the strip.${bells.length > 1 ? " The other bells don't stop her, because they are pictures too." : last ? " The other bell doesn't stop her, because it's a picture too." : ""}`, `${cd(".*")} is greedy, so it takes all the rest. The first end to try is ${n}, behind the last character.${last ? " A quote doesn't stop it, because the dot fits any character." : ""}`,
        once(s, "take", { q: two("The first bell is found. Now the middle: as much as she can. How far does Ayla go at first?", `The first quote is found. Now ${cd(".*")} takes as much as it can. Which end is tried first?`), opts: opt([["To the next bell", "The next quote"], ["To the last bell", "The last quote"], ["To the end of the strip", "The end of the text"]]), a: 2, why: two("A picture of a bell is a picture too, so nothing stops her. She looks for the second bell only after that.", `The dot fits a quote as well, so nothing stops ${cd(".*")}. The closing quote is checked only after that.`) }));
      look(0, F, "Now a bell has to follow. But the strip is over, so this can't be her piece yet.", `Now the pattern needs a quote at position ${n}. There is nothing any more, so this end doesn't fit.`);
      const miss = hit < 0 ? E.length - 1 : hit - 1, few = miss > 4 ? 3 : miss;
      for (i = 1; i <= few; i++) look(i, F, i > 1 ? `She puts back one more, ${some(text[E[i]])}. That isn't a bell either.` : `So she puts back one picture, and only one. It's ${some(text[E[i]])}, not a bell.`, i > 1 ? `One more: ${cd("stop")} is ${E[i]}. There is ${sign(E[i])}, not a quote.` : `So it gives back one character: ${cd("stop")} is ${E[i]}. There is ${sign(E[i])}, not a quote.`,
        i === 1 ? once(s, "back", { q: two("Nothing is left for the second bell. What does Ayla do?", "Nothing is left for the closing quote. What happens now?"), opts: opt([["She gives up: there is no piece", "The search fails"], ["She puts back one picture", "It gives back one character"], ["She starts again at the next bell", "It starts again at the next quote"]]), a: 1, why: two("She puts back only one picture and looks again. That way, the middle stays as long as possible.", "It gives back only one character and tries the quote again. That's called backtracking.") })
          : i === 2 && bells.length > 1 ? once(s, "meet", { q: two("She goes on like this, one picture at a time. Which bell will be the end of her piece?", "It goes on like this, one character at a time. Which quote will be the end of the match?"), opts: opt([...new Set([bells[0], bells[bells.length - 2], last])].map(b => [`Picture ${b + 1}`, `Position ${b}`])), a: new Set([bells[0], bells[bells.length - 2], last]).size - 1, why: two("She comes from the end. So the last bell on the strip is the first one that she meets.", "It comes from the end. So the last quote in the text is the first one that it meets.") }) : null);
      if (miss > few) { i = miss; look(i, [L.loop, L.fits, L.loop, L.fits], `She goes on like this and puts back ${i - few} more, one at a time. None of them is a bell.`, `It goes on like this, one character at a time. ${cd("stop")} is ${E[i]} now, and there was no quote.`); }
      if (hit > 0) look(hit, F, `She puts back one more, and it's a bell: picture ${E[hit] + 1}. ${hit > 1 ? "Now" : "So"} a bell follows the middle, and the piece fits.`, `One more: ${cd("stop")} is ${E[hit]}, and there is a quote. Now the whole pattern fits.`);
    } else if (rule === LITTLE) {
      const none = once(s, "none", { q: two("The rule for the middle: as little as she can. How many pictures does Ayla take at first?", `The middle is ${cd(".*?")} now. How many characters does it take at first?`), opts: opt([["None", "Zero"], ["One", "One"], ["All up to the next bell", "All up to the next quote"]]), a: 0, why: two("As little as she can is nothing at all. Only when no bell follows does she take one more.", `${cd("*?")} is lazy: as few as possible, and zero is allowed. It takes one more only when the rest doesn't fit.`) });
      if (E[0] === n) look(0, [...H, ...F], "As little as she can: at first she takes nothing. Now a bell has to follow, but the strip is over.", `${cd(".*?")} tries the shortest middle first: nothing. So ${cd("stop")} is ${n}, and there is nothing any more.`, none);
      else look(0, [...H, ...F], `As little as she can: at first she takes nothing and looks at the next picture. ${text[E[0]] === Q ? "It's a bell already." : `It's ${some(text[E[0]])}, not a bell.`}`, `${cd(".*?")} tries the shortest middle first: nothing. So ${cd("stop")} is ${E[0]}, and there is ${text[E[0]] === Q ? "a quote already" : `${sign(E[0])}, not a quote`}.`, none);
      const miss = hit < 0 ? E.length - 1 : hit - 1, few = miss > 4 ? 3 : miss;
      for (i = 1; i <= few; i++) look(i, F, E[i] === n ? `She takes ${some(text[E[i] - 1])} too. Now the strip is over, and no bell came.` : `So she has to take the ${thing(text[E[i] - 1])}. Next comes ${some(text[E[i]])}, and that isn't a bell either.`, E[i] === n ? `It takes one more: ${cd("stop")} is ${E[i]}. There is nothing any more.` : `It takes one more: ${cd("stop")} is ${E[i]}. There is ${sign(E[i])}, not a quote.`);
      if (miss > few) { i = miss; look(i, [L.loop, L.fits, L.loop, L.fits], `She goes on like this and takes ${miss - few} more, one at a time. No bell follows.`, `It goes on like this, one character at a time. ${cd("stop")} is ${E[i]} now, and there was no quote.`); }
      if (hit > 0) look(hit, F, `She takes the ${thing(text[E[hit] - 1])} too. Now a bell follows, picture ${E[hit] + 1}, and the piece fits.`, `One more: ${cd("stop")} is ${E[hit]}, and there is a quote. Now the whole pattern fits.`);
    } else {
      const got = [...text.slice(a + 1, E[0])].map(some); s.stop = E[0]; s.phase = "take";
      add(H, s, `She only takes pictures that aren't a bell${got.length && got.length < 4 ? `: ${and(got)}` : ""}. ${hit < 0 ? "Nothing stops her before the end of the strip." : got.length ? `The bell in picture ${E[0] + 1} stops her.` : `But picture ${E[0] + 1} is a bell already, so she takes none.`}`, `${cd('[^"]*')} takes as many characters as it can, but no quote. So the first end to try is ${E[0]}${hit < 0 ? ", behind the last character" : ", right at the next quote"}.`,
        hit < 0 ? null : once(s, "stop", { q: two("The rule for the middle: no bell in between. How many pictures will Ayla have to put back?", `The middle is ${cd('[^"]*')} now. How many characters will it have to give back?`), opts: opt([["None", "Zero"], ["One", "One"], ["As many as with \"as much as she can\"", "As many as with .*"]]), a: 0, why: two("She never takes a bell in the first place. So she stops right in front of the next one, and that one fits.", "It never takes a quote in the first place. So it stops right in front of the next one, and that one fits.") }));
      if (hit === 0) look(0, F, "Now a bell has to follow, and there it is. She has nothing to put back.", `Now the pattern needs a quote at position ${E[0]}, and there it is. Nothing has to be given back.`);
      else look(0, F, "Now a bell has to follow. But the strip is over.", `Now the pattern needs a quote at position ${E[0]}. There is nothing any more.`);
    }
    s.free = true; const ask = demo && s.text === START && rule === MUCH;
    if (hit < 0) {
      s.phase = "none"; s.res = null; s.stop = a + 1; s.back = rule === LITTLE ? 0 : n - a - 1;
      return add([...(rule === NONE && E.length > 1 ? F : []), L.loop, L.none], s, rule === LITTLE ? "She has taken every picture, and no bell came. So there is no piece. She had to try everything before she knew that." : rule === NONE ? "She puts back one picture after the other. None of them is a bell, because her rule doesn't let her take one. So there is no piece." : "She has put back every picture, and no bell followed. So there is no piece. She had to try everything before she knew that.",
        `Every end has been tried and none fits, so ${cd("find")} returns ${cd("None")}. A search that fails has to try everything first.`);
    }
    s.phase = "cut"; s.res = cut(text, rule); const t = sum(s);
    add([L.ret], s, `${t.e} ${ask ? "She came from the end, so she met the last bell first. With \"no bell in between\", the next bell would have stopped her." : rule === MUCH ? "She came from the end, so she stopped at the last bell." : rule === LITTLE ? s.stop < n - 1 ? "She never looked at the rest of the strip." : "The next bell was also the last one." : "With this rule, no bell can ever be in the middle."}`,
      `${t.c} ${ask ? `It came from the end, so it met the last quote first. ${cd('[^"]*')} can't pass a quote, so it would have stopped at the next one.` : rule === MUCH ? "It came from the end, so it stopped at the last quote." : rule === LITTLE ? s.stop < n - 1 ? "The rest of the text was never looked at." : "The next quote was also the last one." : "With this rule, no quote can ever be in the middle."}`);
  }

  // a bell is added or taken away: the new piece is shown at once
  function flip(s, i, add) {
    const old = s.text[i], was = START[i] && START[i] !== Q ? START[i] : "x"; s.text = s.text.slice(0, i) + (old === Q ? was : Q) + s.text.slice(i + 1);
    const { text, rule } = s, a = text.indexOf(Q), n = text.length, res = cut(text, rule), num = text.split(Q).length - 1, b = res === null ? null : a + res.length - 1, e0 = old === Q ? `Picture ${i + 1} isn't a bell any more.` : `Picture ${i + 1} is a bell now.`, c0 = `Position ${i} is ${cd(text[i])} now.`;
    Object.assign(s, { start: a < 0 ? null : a, stop: b, res, phase: res === null ? "none" : "cut", back: res === null ? 0 : rule === MUCH ? n - b : 0 });
    if (res === null) return add(a < 0 ? [L.start, L.no, L.zero] : [...head(rule), L.loop, L.fits, L.loop, L.none], s, `${e0} ${num ? `${old === Q ? "That leaves only one bell" : "It's the only one"}, but her piece needs two. So she gets nothing.` : "Now there is no bell at all, so she can't begin anywhere."}`, `${c0} ${num ? `${old === Q ? "That leaves only one quote" : "It's the only one"}, but the pattern needs two.` : "Now there is no quote at all, so no match can start."} ${cd("find")} returns ${cd("None")}.`);
    const B = [...text].map((c, j) => c === Q ? j : -1).filter(j => j >= 0), near = B.slice(1).some((j, k) => j - B[k] < b - a && B[k] !== a);
    add([...head(rule), L.loop, L.fits, L.ret], s, `${e0} ${rule === MUCH ? `She takes everything up to the end, then she puts back ${n - b}. So her piece goes from the first bell, picture ${a + 1}, to the last one, picture ${b + 1}.` : `Her piece goes from the first bell, picture ${a + 1}, to the next one, picture ${b + 1}.${near ? " Further on there is a shorter piece, but she begins at the first bell." : ""}`}`,
      `${c0} ${rule === MUCH ? `Greedy takes all the rest, then it gives back ${n - b}. So the match goes from the first quote to the last one: ${cd(res)}.` : `The match goes from the first quote to the next one: ${cd(res)}.${near ? " Further on there is a shorter one, but the search starts as far left as it can." : ""}`}`);
  }

  const press = (s, k, add) => { if (KEY[k]) { s.rule = KEY[k]; walk(s, add, false); } else flip(s, +k.slice(1), add); };
  const odd = ({ text, rule }) => rule !== MUCH || (cut(text, rule) || "").split(Q).length < 4;

  PLAY({
    id: "swe.regex",
    name: inp => ({ e: odd(inp) ? "From bell to bell: which piece does Ayla cut out?" : "Ayla wants one lesson. Why does she cut out more?", c: "Greedy or lazy: where does the match end?" }),
    aim: { e: "See why a rule with \"as much as you can\" in it cuts out more than you wanted.", c: "Predict where a greedy and a lazy pattern end, and match only what you want." },
    link: { e: "The strip is a text, and each picture is a character. Ayla's rule is a pattern (a regex). \"As much as she can\" is called greedy, \"as little as she can\" is called lazy.", c: "A regex describes what a text looks like. This is the part about how far it reaches: .* takes all it can (greedy), .*? as little as it can (lazy)." },
    story: { e: "A camera took pictures all through a school day. They are on one long strip, and Ayla cuts out one lesson: from bell to bell.", c: "You want the first text in quotes from one line of a file. The pattern: a quote, anything, a quote." },
    task: inp => odd(inp) ? { e: "Find out which piece Ayla gets with this rule.", c: "Find out what this pattern matches." } : { e: "Find out why Ayla gets more than one lesson.", c: "Find out why the match is longer than one text in quotes." },
    press: { e: "Press a rule and see how Ayla cuts. Press a picture to add or remove a bell.", c: "Press a pattern to search again. Press a character to add or remove a quote." },
    watch: ({ text, rule }) => !text.includes(Q) ? { e: "How does Ayla find the place where her piece begins?", c: "How does the search find the place where a match starts?" }
      : cut(text, rule) === null ? { e: "Where does she look for the second bell, and when does she know that it's missing?", c: "Where does it look for the closing quote, and when does it know that it's missing?" }
        : rule === NONE ? { e: "What stops Ayla on her way, and how many pictures does she put back after that?", c: "What stops the middle, and how many characters does it give back after that?" }
        : { e: "Which way does she go along the strip, and which bell does she meet first?", c: "In which direction does <code>stop</code> move, and which quote does it meet first?" },
    got: ({ text, rule }) => !text.includes(Q) ? { e: "A piece begins with a bell, and there is none on this strip. So Ayla can't begin anywhere, and no rule for the middle can help her.", c: "A match starts with a quote, and there is none in this text. So the search can't start anywhere, and no pattern for the middle can help." }
      : cut(text, rule) === null ? { e: "A piece needs a bell at both ends, and here the second one is missing. Ayla only knows that once she has tried every end. So finding nothing is the most work.", c: "A match needs a quote at both ends, and here the second one is missing. The search only knows that once it has tried every end. So finding nothing is the most work." }
      : rule === MUCH ? { e: "As much as she can: first everything, then back, one picture at a time, until a bell follows. Coming from the end, she meets the last bell first. Nothing in her rule says: only one lesson.", c: "Greedy: first everything, then back, one character at a time, until the rest of the pattern fits. Coming from the end, it meets the last quote first. Nothing in <code>.*</code> says: only up to the next quote." }
      : rule === LITTLE ? { e: "As little as she can: first nothing, then one picture more, until a bell follows. So she meets the next bell first. She still begins at the first bell, even if there is a shorter piece further on.", c: "Lazy: first nothing, then one character more, until the rest of the pattern fits. So it meets the next quote first. It still starts as far left as it can, even if there is a shorter match further on." }
        : { e: "No bell in between: this rule says what may be in the middle. So the next bell always stops her, and she never has to put back a picture to find it.", c: "<code>[^\"]*</code> says what may be in the middle: any character except a quote. So the next quote always stops it, and it never has to give anything back to find it." },
    quiz: { q: { e: "\"Bring tea (hot) and cake (cold) today.\" You cut out: an opening bracket, as much as you can, a closing bracket. What do you get?", c: "The text is \"Bring tea (hot) and cake (cold) today\". What does the pattern <code>\\(.*\\)</code> find in it?" },
      opts: ["(hot)", "(hot) and cake (cold)", "(cold)", "(hot) and cake (cold) today"], a: 1,
      why: { e: "It begins at the first opening bracket. As much as you can goes to the end, and on the way back the last closing bracket comes first.", c: "It starts at the first opening bracket. The greedy <code>.*</code> takes all the rest and gives back until a closing bracket fits: that's the last one. For (hot) alone, write <code>\\([^)]*\\)</code>." } },
    start: { text: START, rule: MUCH },
    turn: { inp: { text: 'a"b"cd"e"1,2', rule: MUCH }, e: "The same rule, but this strip doesn't begin with a bell. Where does her piece begin, and where does it end?", c: "The same pattern, but this text doesn't begin with a quote. Where does the match start, and where does it end?" },
    inputs: [
      { k: "text", n: { e: "The strip, a \" is a bell", c: "text" }, t: "text", max: 12 },
      { k: "rule", n: { e: "First rule", c: "rule" }, t: "pick", opts: [[MUCH, { e: "As much as she can", c: MUCH }], [LITTLE, { e: "As little as she can", c: LITTLE }], [NONE, { e: "No bell in between", c: NONE }]] },
    ],
    keep: true,
    check: ({ text }) => text.length < 2 ? "Write at least two characters." : text.length > 12 ? "Write at most 12 characters, so that the strip fits." : /[^ -~]/.test(text) ? "Use plain letters, digits and signs." : "",
    tries: [
      { n: { e: "The second bell is missing", c: "The closing quote is missing" }, inp: { text: '"Jo,tea,2', rule: MUCH } },
      { n: { e: "Two bells in a row", c: "An empty text in quotes" }, inp: { text: '"","tea",2', rule: LITTLE } },
    ],
    random: r => { const A = "Joteabcdmnrs,, 12", n = 8 + Math.floor(r() * 5), t = Array.from({ length: n }, () => A[Math.floor(r() * A.length)]), k = 2 + Math.floor(r() * 4); for (let i = 0; i < k; i++) t[Math.floor(r() * n)] = Q; return { text: t.join(""), rule: [MUCH, LITTLE, NONE][Math.floor(r() * 3)] }; },
    hint: { e: "Take away the last bell, then the first one. What changes for each rule?", c: "Take away the last quote, then the first one. What changes for each pattern?" },
    code: CODE,
    pre: `import re
def both(text, rule):
    m = re.search(rule, text)
    return [find(text, rule), m and m.group()]`,
    run({ text, rule }, add) {
      const s = { text, rule, start: null, stop: null, phase: "rule", res: undefined, back: 0, q: {}, free: false, out: [] };
      walk(s, add, true); s.free = true;
      return cut(text, rule);
    },
    acts: s => [{ k: "much", n: { e: "As much", c: ".*" }, ic: "expand" }, { k: "little", n: { e: "As little", c: ".*?" }, ic: "shrink" }, { k: "none", n: { e: "No bell inside", c: '[^"]*' }, ic: "stop" }].filter(a => KEY[a.k] !== s.rule),   // the rules that aren't on the card now
    act: (s, k, add) => press(s, k, add),
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const { text, start: a, stop: b, phase: p } = s, done = p === "cut", known = a !== null, looked = p === "look" || done || p === "none" && known, hit = b !== null && text[b] === Q && looked && p !== "none", mid = known && b !== null && p !== "none" ? b - a - 1 : null;
      const card = (o, e, c) => C ? { v: o.c, sub: c } : o.pic ? { pic: o.pic, v: "", sub: e } : { v: o.e, sub: e };
      return [
        { t: "cells", cap: C ? "The pattern, part by part" : "Ayla's rule, part by part", items: [
          { k: "p1", ...card({ pic: "bell", c: Q }, known ? `picture ${a + 1}` : p === "none" ? "missing" : "a bell", known ? `start ${a}` : p === "none" ? "missing" : "a quote"), cls: known ? "ok" : p === "none" ? "bad" : "" },
          { k: "p2", ...card({ e: MID[s.rule].e, c: MID[s.rule].c }, mid === null ? "the middle" : `${mid} picture${mid === 1 ? "" : "s"}`, mid === null ? "the middle" : `${mid} character${mid === 1 ? "" : "s"}`), cls: mid !== null ? "seen" : "" },
          { k: "p3", ...card({ pic: "bell", c: Q }, hit ? `picture ${b + 1}` : looked ? "missing" : "a bell", hit ? `stop ${b}` : looked && p !== "none" ? `not at ${b}` : looked ? "missing" : "a quote"), cls: hit ? "ok" : looked ? "bad" : "" }] },
        { t: "cells", cap: C ? "text" : "The strip", can: C ? "Press a character to add or remove a quote" : "Press a picture to add or remove a bell", idx: C ? true : [...text].map((_, i) => i + 1),
          items: [...text].map((ch, i) => { const inn = known && b !== null && i > a && i < b && p !== "none", cls = p === "none" ? "dim" : done ? i === a || i === b ? "on" : inn ? "seen" : "dim" : i === a && known ? "on" : inn ? "seen" : p === "look" && i === b ? ch === Q ? "ok" : "bad" : "";
            return { k: "s" + i, ...(C ? { v: ch === " " ? "\u2423" : ch } : { pic: thing(ch), v: "", sub: thing(ch) }), cls, tap: s.free ? "p" + i : undefined, lbl: C ? `Position ${i}: ${ch === " " ? "a space" : ch}. Press to ${ch === Q ? "remove the quote" : "make it a quote"}` : `Picture ${i + 1}: ${thing(ch)}. Press to ${ch === Q ? "remove the bell" : "make it a bell"}` }; }) },
      ];
    },
    goals: [
      { n: { e: "With \"as much as she can\", Ayla gets a piece with no other bell in the middle", c: "The greedy pattern finds a match with no other quote in the middle" }, hint: { e: "Coming from the end, she stops at the last bell. Which bells have to go?", c: "Coming from the end, it stops at the last quote. Which quotes have to go?" }, how: { e: "It takes away the bells at pictures 6 and 10. Only two are left, 1 and 4. So the last bell is also the next one, and no other bell can be in the middle.", c: "It takes away the quotes at positions 5 and 9. Only two are left, so the last quote is also the next one, and no other quote can be in the middle." }, ok: x => x.s.phase === "cut" && x.s.rule === MUCH && x.s.res.length > 2 && !x.s.res.slice(1, -1).includes(Q), by: { inp: { text: START, rule: MUCH }, acts: ["p5", "p9"] } },
      { n: { e: "With \"as little as she can\", Ayla gets the break instead of a lesson", c: "The lazy pattern finds only \",\" instead of a text in quotes" }, hint: { e: "She always begins at the first bell. Where would she have to begin to get the break?", c: "It always starts at the first quote. Where would it have to start to find the comma?" }, how: { e: "It takes away the very first bell. Now her piece begins at picture 4, where the first lesson ended, and the next bell is picture 6. That's the break.", c: "It takes away the very first quote. Now the match starts at the quote after Jo, and the next one comes right after the comma." }, ok: x => x.s.phase === "cut" && x.s.rule === LITTLE && x.s.res === '","', by: { inp: { text: START, rule: MUCH }, acts: ["little", "p0"] } },
      { n: { e: "With \"as much as she can\", Ayla puts back at least ten pictures and still gets a piece", c: "The greedy pattern gives back at least ten characters and still finds a match" }, hint: { e: "She puts back pictures until a bell follows. How far to the left must the last bell be?", c: "It gives back characters until a quote follows. How far to the left must the last quote be?" }, how: { e: "It leaves bells only at pictures 1 and 3. She comes from the end of the strip, so she has to put back 10 pictures until she meets the one at 3.", c: "It leaves quotes only at positions 0 and 2. Coming from the end, the pattern has to give back 10 characters until it meets the second one." }, ok: x => x.s.phase === "cut" && x.s.rule === MUCH && x.s.back >= 10, by: { inp: { text: START, rule: MUCH }, acts: ["p5", "p9", "p3", "p2"] } },
    ],
    think: [
      "Read a pattern part by part. For every star, ask two things: <b>what may it take, and what stops it?</b>",
      "Greedy and lazy allow the same matches. They only try them in another order: the longest first, or the shortest first.",
      "If something must not be in the middle, say so. <code>[^\"]*</code> takes any characters except a quote. A lazy <code>.*?</code> still runs past a quote if the rest of the pattern needs it.",
      "Beware of a repeat inside a repeat, as in <code>(a+)+$</code>. The two repeats can split the same letters between them in very many ways. If the end doesn't fit, Python's <code>re</code> tries them all.",
    ],
    life: [
      "You look for a bakery on a bus line. You can look out at every stop, or ride to the end and look on the way back. If there are several, you'll find different ones.",
      "A log file has the line <code>user=kim, id=4, ok</code>. <code>user=(.*),</code> gives you <code>kim, id=4</code>. <code>user=([^,]*)</code> gives you <code>kim</code>.",
      "Find and replace in an editor: you wanted one word in quotes, and half of the line is marked.",
    ],
    map: [["The strip of pictures", "<code>text</code>, one character for each picture"], ["A picture of a bell", "A quote, <code>\"</code>"], ["As much as she can", "<code>.*</code> is greedy: the longest middle is tried first"], ["As little as she can", "<code>.*?</code> is lazy: the shortest middle is tried first"], ["No bell in between", "<code>[^\"]*</code>: any character except a quote"], ["She puts back a picture", "Backtracking: <code>stop</code> goes one to the left"], ["The piece she cuts out", "The match that <code>find</code> returns"]],
    limit: "The program knows only these three patterns, and Ayla cuts out only one piece. <code>re.findall</code> goes on right behind it and collects all of them. A real regex engine may skip ends that can't fit, but it finds the same match. And in Python, the dot doesn't fit a line break, unless you ask for it with <code>re.DOTALL</code>.",
    py: ({ text, rule }, acts) => `text, rule, base = ${JSON.stringify(text)}, ${JSON.stringify(rule)}, ${JSON.stringify(START)}
out = [both(text, rule)]
for a in ${JSON.stringify(acts)}:
    if a[0] == "p":
        i = int(a[1:]); old = base[i:i+1]
        text = text[:i] + ((old if old not in ("", '"') else "x") if text[i] == '"' else '"') + text[i+1:]
    else:
        rule = {"much": ${JSON.stringify(MUCH)}, "little": ${JSON.stringify(LITTLE)}, "none": ${JSON.stringify(NONE)}}[a]
    out.append(both(text, rule))
RESULT = out[-1]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.res, s.res]; },
  });
})();
// ==== swe.review ====
// Code review as a plan for a few careful looks: what the reviewer asks first, and how big the change is, decide which problems nobody ever looks at.
(() => {
  const co = t => `<code>${t}</code>`, LOOKS = 6, ALL = [0, 1, 2, 3, 4, 5], COL = ["ball", "fair", "neat"], ASK = { ball: "correct", fair: "secure", neat: "style" };
  const LANE = ["bridge", "pipe", "castle", "lake", "cave", "mountain"], FN = ["read_dates", "to_csv", "load_rows", "save_file", "send_mail", "make_link"];
  const NUM = ["no", "one", "two", "three", "four", "five", "six"], cap = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  // what can be wrong on each lane, or in each function: [everyday, code]
  const BUG = {
    ball: [["On the bridge, the ball always rolls back.", `${co("read_dates")} accepts an end before the start.`], ["The pipe is too thin for the ball.", `In ${co("to_csv")}, a comma in a name shifts the columns.`], ["The gate of the castle is too low for the ball.", `${co("load_rows")} leaves out the last day.`],
      ["At the lake, the ball falls into the water and sinks.", `In ${co("save_file")}, two exports overwrite each other.`], ["In the cave, every ball gets stuck.", `${co("send_mail")} sends the link before the file is ready.`], ["No ball gets over the top of the mountain.", `${co("make_link")} breaks if a name has a space in it.`]],
    fair: [["At the bridge, the ball can go round it over the grass.", `${co("read_dates")} writes the login token into the log.`], ["The pipe has no start line, so you can begin right next to the hole.", `${co("to_csv")} lets a cell that begins with = run as a formula.`], ["Behind the castle is a gap that leads straight to the hole.", `${co("load_rows")} pastes user input into the SQL (SQL injection).`],
      ["At the lake, you can carry the ball round and nobody sees it.", `${co("save_file")} puts the file into a public folder.`], ["In the dark cave, you can push the ball with your foot.", `${co("send_mail")} sends the file to any address you type.`], ["At the back of the mountain, a path leads straight to the hole.", `${co("make_link")} counts up: the next number shows somebody else's file.`]],
    neat: [["The edge of the bridge is crooked.", `${co("read_dates")} has an import that nobody uses.`], ["The stripes on the pipe aren't straight.", `${co("to_csv")} has a line of 140 letters.`], ["The windows of the castle are crooked.", `${co("load_rows")} mixes two kinds of quotes.`],
      ["The frame around the lake is crooked.", `${co("save_file")} has a variable that is never used.`], ["The line in front of the cave is wavy.", `${co("send_mail")} has spaces at the end of a line.`], ["The number on the mountain hangs crooked.", `${co("make_link")} has five blank lines in the middle.`]],
  };
  const cut = b => { const e = [0, ...b, 6]; return e.slice(1).map((z, i) => LANE.map((_, n) => n).slice(e[i], z)); };
  const orderOf = ({ first, ruler }) => [first, ...COL.filter(q => q !== first)].filter(q => !ruler || q !== "neat");
  // names of some lanes in a sentence: all of them by name while there are few
  const some = (L, part, v) => L.length > 3 ? (L.length === part.length ? `all ${NUM[L.length]}` : `the ${L[0] === part[0] ? "first" : L[L.length - 1] === part[part.length - 1] ? "last" : "next"} ${NUM[L.length]}`) + (v ? " functions" : " lanes") : and(L.map(n => v ? co(FN[n]) : "the " + LANE[n]));
  const FINE = {
    ball: (t, one) => [`At ${t[0]}, the ball goes in.`, `${cap(t[1])} ${one ? "does what it" : "do what they"} should.`],
    fair: (t, one) => [`At ${t[0]}, nobody can cheat.`, `${cap(t[1])} ${one ? "gives" : "give"} an attacker nothing.`],
    neat: (t, one) => [`The paint on ${t[0]} is fine.`, `${cap(t[1])} ${one ? "is" : "are"} tidy.`],
  };
  const BEGIN = {
    ball: ["Yusuf begins with what matters most: he plays the lanes, with soft shots and hard ones.", "The reviewer begins with what matters most: does it do what it should, with odd inputs too?"],
    fair: ["Yusuf begins by trying to cheat.", "The reviewer begins as an attacker would: how could I misuse this?"],
    neat: ["Yusuf begins with the paint, because he sees it from far away.", `The reviewer begins with ${co('"style"')}, because it's quick to judge.`],
  };
  const GOON = { ball: ["he plays the lanes too", "correctness gets its turn too"], fair: ["he tries to cheat as well", "security gets its turn too"], neat: ["the paint gets its turn too", "the style gets its turn too"] };
  const THEN = { ball: ["Then he plays.", "Then correctness."], fair: ["Then he tries to cheat.", "Then security."], neat: ["Then the paint.", "Then the style."] };
  const START = { first: "neat", breaks: [], ruler: "no", wrong: ["4ball", "2fair", "0neat", "1neat", "3neat", "5neat"] };
  const facts = inp => {   // what the review reached, worked out once more from the plan alone
    const parts = cut(inp.breaks), o = orderOf({ first: inp.first, ruler: inp.ruler === "yes" }), seen = new Set();
    for (const p of parts) { o.flatMap(q => p.map(n => n + q)).slice(0, LOOKS).forEach(k => seen.add(k)); if (inp.ruler === "yes") p.forEach(n => seen.add(n + "neat")); }
    const big = k => !k.endsWith("neat"), all = COL.flatMap(q => LANE.map((_, n) => n + q)), open = all.filter(k => !seen.has(k)), missed = inp.wrong.filter(k => !seen.has(k)), found = inp.wrong.filter(k => seen.has(k));
    return { parts, seen, open, missed, found, openBig: open.filter(big).length, missedBig: missed.filter(big).length, foundBig: found.filter(big).length, visits: parts.length };
  };
  const program = ({ first, breaks, ruler }) => {
    const L = ruler === "yes", o = orderOf({ first, ruler: L }).map(q => `"${ASK[q]}"`).join(", "), q = n => `"${FN[n]}"`;
    return `LOOKS = ${LOOKS}
ORDER = [${o}]
PULL_REQUESTS = [
${cut(breaks).map(p => `    [${p.slice(0, 3).map(q).join(", ")}${p.length > 3 ? `,\n     ${p.slice(3).map(q).join(", ")}` : ""}],`).join("\n")}
]
${L ? `
def lint(names, problems):
    return [p for p in problems
            if p[0] in names and p[1] == "style"]
` : ""}
def review(names, problems):
    comments, looks = [], LOOKS
    for question in ORDER:
        for name in names:
            if looks == 0:
                return comments      # "LGTM"
            looks -= 1
            if (name, question) in problems:
                comments.append((name, question))
    return comments

def ship(problems):
    comments = []
    for names in PULL_REQUESTS:
${L ? `        comments += lint(names, problems)
` : ""}        comments += review(names, problems)
    missed = []
    for problem in problems:
        if problem not in comments:
            missed.append(problem)
    return comments, missed`;
  };
  PLAY({
    id: "swe.review",
    name: inp => ({ e: "Yusuf says \"Looks good!\" Why does a cheater win?", c: `LGTM. How did the ${inp.wrong.includes("2fair") ? "SQL injection" : "security hole"} get in?` }),
    aim: { e: "See why a check has to begin with what matters, and why small portions help.", c: "Plan a review: what matters first, small pull requests, and a linter for the style." },
    link: { e: "The lanes are the changed code, a note is a comment, and \"Looks good!\" is the approval. Cheating is a security hole, the paint is style, and Otis with his ruler is a linter.", c: "Attention in a review is limited. So ask first if the code is right and safe, keep pull requests small, and leave style to a linter." },
    story: { e: "Anika has built six mini golf lanes for a contest. Yusuf checks them, but after six careful looks he is tired.", c: "A pull request adds an export: six functions. The reviewer has enough attention for six careful looks." },
    task: { e: "Find out which problems get past Yusuf, and why.", c: "Find out which problems get past the reviewer, and why." },
    press: { e: "Press a question: Yusuf begins with it. Press a line between two lanes: he takes a break there.", c: "Press a question: the review begins with it. Press a line: a new pull request begins there." },
    watch: { e: "What do the careful looks go to, and which squares never get one?", c: "What are the looks spent on, and which squares never get one?" },
    got(inp) {
      const F = facts(inp);
      if (F.missedBig && !F.foundBig) return { e: "The paint came first and took the looks that the other questions needed. The notes only show where Yusuf looked. A square without a look can hide anything.", c: "Style came first and took the looks that the other questions needed. Comments only show where somebody looked. An LGTM says nothing about the rest." };
      if (F.missedBig && inp.first === "neat") return { e: "Fewer lanes at once helped: something big was found. But the paint came first each time, and took the looks that the other questions needed.", c: "Smaller pull requests helped: something serious was found. But style came first each time, and took the looks that the other questions needed." };
      if (F.missedBig) return { e: "Beginning with what matters is better than many notes about paint. But too many lanes at once use up the careful looks, and then nobody sees the rest.", c: "Beginning with what matters beats many comments about style. But a change that is too big uses up the attention, and the rest gets an LGTM without a look." };
      if (F.openBig) return { e: "This time no big problem got through. But some squares that matter never got a look, so it was luck. With other problems, the same plan could fail.", c: "This time nothing serious got through. But some functions were never checked for something that matters, so it was luck, not the plan." };
      if (F.open.length) return { e: "Every question that matters was asked on every lane, wherever a problem might be. Only some paint got no look. If something has to stay open, let it be that.", c: "Every function was checked for what matters, wherever a bug might be. Only some style got no look. If something has to stay open, let it be the nits." };
      return { e: "Nobody looked harder than before. There was less to look at in one go, so the careful looks were enough for every square. The price: more visits.", c: "Nobody was more careful than before. Each pull request was small enough for the attention there was, so every square got a look. The price: more reviews to wait for." };
    },
    quiz: { q: { e: "A friend reads your ten-page story for a contest and sends you 40 notes, all about commas. What do you know about the story itself now?", c: "A pull request of 2,000 lines comes back approved, with 30 comments about style. What do you know about its security?" },
      opts: [{ e: "It was checked with care: 40 notes prove it", c: "It was checked with care: 30 comments prove it" }, { e: "Nothing yet: maybe she only saw the commas", c: "Nothing yet: maybe nobody looked at that" }, { e: "It's fine, or one of the notes would say so", c: "It's fine, or one of the comments would say so" }], a: 1,
      why: { e: "Notes show what somebody looked at, and here it was commas. No note about the story can mean \"it's good\" or \"I never thought about it\". So ask: \"Did you like the ending?\"", c: "Comments show what somebody looked at, and here it was style. No comment on security can mean \"it's fine\" or \"I never got to it\". So ask, or send the change in smaller pieces." } },
    start: START,
    turn: { inp: { first: "ball", breaks: [], ruler: "no", wrong: ["1ball", "4fair", "0neat", "3neat", "5neat"] }, e: "Six other lanes, and Yusuf begins with the ball. Which problems does he find, and which get past him?", c: "Six other functions, and the review begins with \"correct\". Which problems are found, and which aren't?" },
    inputs: [
      { k: "first", n: { e: "Yusuf begins with", c: "First question" }, t: "pick", opts: [["ball", { e: "Ball in?", c: "correct" }], ["fair", { e: "Fair?", c: "secure" }], ["neat", { e: "Neat?", c: "style" }]] },
      { k: "ruler", n: { e: "Who checks the paint?", c: "Who checks the style?" }, t: "pick", opts: [["no", { e: "Yusuf", c: "The reviewer" }], ["yes", { e: "Otis, with a ruler", c: "A linter" }]] },
      { k: "breaks", n: { e: "A break after lane", c: "New pull request after" }, t: "many", num: true, opts: [1, 2, 3, 4, 5].map(n => [n, { e: String(n), c: FN[n - 1] }]) },
    ],
    fix(inp, key) { inp.breaks = [...new Set(inp.breaks.map(Number))].sort((a, b) => a - b); if (inp.ruler === "yes" && inp.first === "neat") { if (key === "first") inp.ruler = "no"; else inp.first = "ball"; } return inp; },
    tries: [
      { n: { e: "Begin with cheating", c: "Security first" }, inp: { ...START, first: "fair" } },
      { n: { e: "Two lanes at a time", c: "Three small pull requests" }, inp: { ...START, breaks: [2, 4] } },
      { n: { e: "Otis checks the paint", c: "A linter checks the style" }, inp: { ...START, first: "ball", ruler: "yes" } },
    ],
    random(r) {
      const take = (q, n) => { const L = [0, 1, 2, 3, 4, 5], o = []; while (o.length < n) o.push(L.splice(Math.floor(r() * L.length), 1)[0]); return o.sort((a, b) => a - b).map(x => x + q); };
      const wrong = [...take("ball", 1 + Math.floor(r() * 1.4)), ...take("fair", 1), ...take("neat", 2 + Math.floor(r() * 2))], k = r(), breaks = k < .35 ? [] : k < .6 ? [3] : k < .75 ? [2, 4] : [1, 2, 3, 4, 5].filter(() => r() < .35);
      const ruler = r() < .3 ? "yes" : "no"; return { first: COL[Math.floor(r() * (ruler === "yes" ? 2 : 3))], breaks, ruler, wrong };
    },
    hint: { e: "Press a question to begin with it, or a line between two lanes for a break. In the list above, you can let Otis check the paint.", c: "Press a question to begin with it, or a line to start a new pull request there. In the list above, a linter can take over the style." },
    code: program,
    run(inp, add) {
      const F = facts(inp), { parts } = F, lint = inp.ruler === "yes", bad = new Set(inp.wrong), order = orderOf({ first: inp.first, ruler: lint }), N = bad.size, blind = F.open.length > 0, out = [];
      const L = program(inp).split("\n"), ln = t => L.findIndex(x => x.includes(t)) + 1, two = (...P) => [0, 1].map(v => P.filter(Boolean).map(x => x[v]).filter(Boolean).join(" "));
      const AT = { none: ln("    comments = []"), part: ln("for names in PULL"), lint: ln("comments += lint"), linter: ln("return [p for p"), rev: ln("comments += review"), init: ln("comments, looks"), q: ln("for question"), n: ln("for name in names"), zero: ln("looks == 0"), stop: ln("LGTM"), take: ln("looks -= 1"), hit: ln("if (name"), app: ln("comments.append"), miss: ln("missed = []"), each: ln("for problem in"), gone: ln("if problem not in"), keep: ln("missed.append"), ret: ln("return comments, missed") };
      const s = { sq: {}, at: null, on: [], left: LOOKS, visit: 1, visits: parts.length, notes: [], rest: false, tool: null, live: false }, told = {}; let worn = false; const once = k => told[k] ? false : told[k] = true, openIn = p => COL.flatMap(q => p.map(n => n + q)).filter(k => !s.sq[k]);
      add([AT.none, AT.part], s, "Yusuf has three questions for each lane: Does the ball go in? Is it fair? Is it neat? Each ! is a problem. You can see it, but Yusuf has to look for it, square by square.",
        `The ${parts.length > 1 ? "first " : ""}pull request is open. For each function there are three questions: Is it correct, is it secure, is the style fine? Each ! is a problem. You can see it, but the reviewer has to look for it: one function and one question at a time.`);
      parts.forEach((part, v) => {
        if (v) {
          const was = openIn(parts[v - 1]), used = s.left === 0, small = was.every(k => k.endsWith("neat")); Object.assign(s, { visit: v + 1, at: null, on: [], left: LOOKS, tool: null });
          const Q = used && once("break") ? { q: { e: "Yusuf has used up his six careful looks. \"You're here anyway,\" says Anika. \"Look at the next lanes too!\" What would happen without a break?", c: `This pull request took all six looks. Now the author adds ${co(FN[part[0]])} to it: "This one too, please!" What will it get?` },
            opts: [{ e: "He would check them as carefully as before", c: "The same careful check as the others" }, { e: "He would walk past without really looking", c: "An LGTM without a real look" }], a: 1, why: { e: "His head is full. He would still walk along and say \"Looks good!\", but it wouldn't mean anything. After a break, his eyes are fresh.", c: "The attention was used up. The approval would look the same, but it would mean less. A new, small pull request gets fresh attention." } } : null;
          const again = v > 1, still = worn ? " again" : ""; worn = worn || was.length > 0;
          add([AT.part], s, ...two(!was.length ? again ? null : ["Every square so far got a look.", "Every square so far got a look."] : small ? [`Yusuf is tired${still}, so some paint gets no look.`, "The looks are used up, so some style stays open."] : [`Yusuf is tired${still}, so some squares get no look.`, "The looks are used up, so some squares stay open."],
            again ? [`Another break, and then six fresh looks for ${some(part, ALL, 0)}.`, `Another pull request, and six fresh looks for ${some(part, ALL, 1)}.`] : [`After a break, he comes back with fresh eyes: six new looks for ${some(part, ALL, 0)}.`, `The next pull request gets fresh attention: six new looks for ${some(part, ALL, 1)}.`]), Q);
        }
        if (lint) {
          const f = part.filter(n => bad.has(n + "neat")); part.forEach(n => { s.sq[n + "neat"] = f.includes(n) ? "found" : "fine"; }); Object.assign(s, { on: part.map(n => n + "neat"), tool: part[part.length - 1], at: null }); f.forEach(n => { s.notes.push(n + "neat"); out.push([FN[n], "style"]); });
          const free = once("tool"), e = f.length ? `${NUM[f.length]} crooked ${f.length === 1 ? "line" : "lines"}` : "all the lines are straight", c = f.length ? `${NUM[f.length]} style ${f.length === 1 ? "problem" : "problems"}` : "nothing to say";
          add([AT.lint, AT.linter], s, free ? `Otis goes first, with his ruler: ${e}. Yusuf doesn't have to spend a single look on the paint.` : `Otis has been here with his ruler again: ${e}.`,
            free ? `The linter runs first, in seconds: ${c}. The reviewer doesn't have to spend a single look on style.` : `The linter has run here too: ${c}.`,
            free ? { q: { e: "Before Yusuf comes, Otis checks all the lines with his ruler. What will Otis never find?", c: "Before the reviewer begins, a linter checks the style. What will the linter never find?" }, opts: [{ e: "A way to cheat", c: "A wrong result for one customer" }, { e: "An edge that is crooked", c: "An import that nobody uses" }], a: 0, why: { e: "A ruler only knows straight and crooked. It can't tell if the contest is fair. For that, somebody has to think.", c: "A linter looks for known patterns in the code. What the result should be isn't written there, so a person has to think about it." } } : null);
        }
        order.forEach((q, qi) => {
          for (let i = 0, k = 0; i < part.length && s.left > 0; k++) {
            const fine = [], had = s.left, before = s.notes.length; let hit = null, Q = null; s.on = [];
            while (i < part.length && s.left > 0 && hit === null) { const n = part[i++], key = n + q; s.left--; s.at = n; s.on.push(key); if (bad.has(key)) { hit = n; s.sq[key] = "found"; s.notes.push(key); out.push([FN[n], ASK[q]]); } else { fine.push(n); s.sq[key] = "fine"; } }
            const big = q !== "neat", count = s.notes.length;
            const front = !v && !qi && !k ? BEGIN[q] : !k && qi && v ? THEN[q] : !k && qi ? [`${cap(NUM[had])} careful ${had === 1 ? "look is" : "looks are"} left, so ${GOON[q][0]}.`, `${cap(NUM[had])} ${had === 1 ? "look is" : "looks are"} left, so ${GOON[q][1]}.`] : null;
            const back = !s.left ? hit !== null && big ? ["That was the last careful look, and it was worth it.", "That was the last look, and it was worth it."] : ["That was the last careful look.", "That was the last look."]
              : hit !== null && big ? once("big" + q) ? q === "ball" ? ["One shot was enough to see it.", "One careful question was enough to see it."] : ["Only somebody who tries to cheat finds that.", "Only somebody who thinks like an attacker finds that."] : null
                : hit !== null && count === 1 && once("n1") ? ["That's his first note.", "That's the first comment."] : hit !== null && count === 2 && once("n2") ? ["Two notes already: it feels like a good check.", "Two comments already: it feels like a good review."]
                  : fine.length && once("fine") ? ["A square that is fine costs him a look too.", "A square that is fine costs a look too."] : null;
            if (!v && !qi && !k && blind) { const M = inp.wrong.filter(x => !lint || !x.endsWith("neat")).length, each = [parts.length > 1 ? " for each visit" : "", parts.length > 1 ? " for each pull request" : ""];
              Q = { q: { e: `${lint ? "Not counting the paint, there" : "There"} are ${NUM[M]} problems, and Yusuf has six careful looks${each[0]}. Will he find them all?`, c: `${lint ? "Not counting the style, there" : "There"} are ${NUM[M]} problems, and the reviewer has six looks${each[1]}. Is that enough to find them all?` },
                opts: [{ e: "Yes, one look for each problem is enough", c: "Yes, one look for each problem is enough" }, { e: "Not for sure: he can't know where to look", c: "Not for sure: nobody knows where to look" }], a: 1, why: { e: `You can see the problems, Yusuf can't. Squares where all is fine cost him a look too, and there are ${lint ? 12 : 18} squares to look at.`, c: `You can see the problems, the reviewer can't. Squares where all is fine cost a look too, and there are ${lint ? 12 : 18} squares to look at.` } }; }
            else if (!v && !qi && !big && before > 1 && (i >= part.length || !s.left)) Q = { q: { e: `Yusuf has ${NUM[before]} notes already. Is it a good check so far?`, c: `The review has ${NUM[before]} comments already. Is it a good one so far?` },
              opts: [{ e: "Nobody can say yet: he hasn't played a single lane", c: "Nobody can say yet: it hasn't asked if the code works" }, { e: "Yes, so many notes show that he looks closely", c: "Yes, so many comments show close attention" }], a: 0, why: { e: "All his notes are about paint. They say nothing about the balls, and nothing about cheating.", c: "All comments are about style. They say nothing about whether the code works, or who could misuse it." } };
            add([...(!qi && !k ? [AT.rev, AT.init] : []), ...(k ? [] : [AT.q]), AT.n, AT.zero, AT.take, AT.hit, ...(hit !== null ? [AT.app] : [])], s, ...two(front, fine.length ? FINE[q]([some(fine, part, 0), some(fine, part, 1)], fine.length === 1) : null, hit !== null ? BUG[q][hit] : null, back), Q);
          }
        });
      });
      if (openIn(parts[parts.length - 1]).length) {
        const none = COL.find(q => !Object.keys(s.sq).some(k => k.endsWith(q))); Object.assign(s, { at: null, on: [], tool: null, rest: true });
        add([AT.zero, AT.stop], s, ...two(["Now Yusuf is tired. He walks past the rest without seeing anything, and says: \"Looks good!\"", "The attention is gone. The reviewer scrolls through the rest and writes \"LGTM\": looks good to me."], none ? { ball: ["Nobody has played a single lane.", "Nobody has asked if the code works."], fair: ["Nobody has tried to cheat.", "Nobody has asked who could misuse it."], neat: null }[none] : null),
          parts.length > 1 || lint || inp.first === "neat" ? null : { q: { e: "All six careful looks are used up, and Yusuf has asked only one question so far. What happens with the other two?", c: "All six looks are used up, and only one question has been asked so far. What happens with the other two?" }, opts: [{ e: "He asks them too, only faster", c: "They are asked too, only faster" }, { e: "Anika sees that they are missing", c: "The author sees that they are missing" }, { e: "Nobody asks them, and nobody notices", c: "Nobody asks them, and nobody notices" }], a: 2, why: { e: "He is tired and walks past the rest. \"Looks good!\" doesn't say what he has looked at.", c: "The attention is gone. An LGTM doesn't say what was looked at." } });
      }
      // the contest begins: what nobody looked at shows up now
      Object.assign(s, { at: null, on: [], tool: null, rest: true, live: true });
      const miss = q => F.missed.filter(k => k.endsWith(q)), mb = miss("ball"), mf = miss("fair"), mn = miss("neat"), n = s.notes.length, big = F.missedBig, seen = 18 - F.open.length, times = parts.length === 1 ? "one" : NUM[parts.length];
      let intro = n ? ["Anika repairs what is in the notes, and the contest begins.", "The author fixes what the comments say, and the change goes live."] : ["There is nothing to repair, and the contest begins.", "There is nothing to fix, and the change goes live."], first = true;
      let q2 = blind ? { q: { e: "Some squares never got a look, so there's no note about them. What does Anika know about these squares?", c: "Some squares never got a look, so there's no comment on them. What does the approval say about these squares?" }, opts: [{ e: "They are fine, or Yusuf would have said so", c: "They are fine, or there would be a comment" }, { e: "Nothing, because nobody has looked", c: "Nothing, because nobody has looked" }], a: 1, why: { e: "\"No note\" can mean that all is fine, or that nobody looked. From the outside, both look the same. So ask what was checked.", c: "\"No comment\" can mean that all is fine, or that nobody looked. From the outside, both look the same. So ask what was checked." } }
        : { q: { e: "This time, every square got a look. What was the price for that?", c: "This time, every square got a look. What was the price for that?" }, opts: [{ e: `Yusuf had to come ${parts.length === 2 ? "twice" : NUM[parts.length] + " times"}`, c: `The author had to wait for ${NUM[parts.length]} reviews` }, { e: "Yusuf had to look harder than before", c: "The reviewer had to look harder than before" }], a: 0, why: { e: "Each look was as careful as before, and he has six of them for each visit. But every visit is one more date to wait for.", c: "Each look was as careful as before. But every pull request has to wait until somebody has time for it. That's why quick reviews matter too." } };
      const show = (list, e, c) => { list.forEach(k => { s.sq[k] = "missed"; }); add([...(first ? [AT.miss] : []), AT.each, AT.gone, ...(list.length ? [AT.keep] : [])], s, ...two(intro, ...list.map(k => BUG[k.slice(1)][+k[0]]), [e, c]), q2); first = false; q2 = intro = null; };
      if (mb.length) show(mb, `One shot ${mb.length > 1 ? "on each lane " : ""}would have shown it.`, `One careful question ${mb.length > 1 ? "about each " : ""}would have shown it.`);
      if (mf.length) show(mf, "Somebody finds that out, and wins.", "Somebody outside finds that out first.");
      if (!big) { mn.forEach(k => { s.sq[k] = "missed"; }); show([], `Every ball goes in, and nobody can cheat.${mn.length ? " Nobody minds a crooked line." : ""}`, `It works, and nobody can misuse it.${mn.length ? " Nobody outside notices the style." : ""}`); }
      mn.forEach(k => { s.sq[k] = "missed"; });
      const got = v => n ? `${cap(NUM[n])} ${v ? "comment" : "note"}${n === 1 ? "" : "s"}${F.foundBig ? "" : v ? ", all about style" : ", all about the paint"}, and` : v ? "Not one comment, and" : "Not one note, and", thru = v => `${big === 1 ? v ? "a serious problem" : "a big problem" : `${NUM[big]} ${v ? "serious" : "big"} problems`} got through.`, late = inp.first === "neat" && !lint, plan = !inp.breaks.length ? late ? ["The paint came first and used up all the careful looks.", "Style came first and used up all the looks."] : ["Six lanes at once are too many for six careful looks.", "Six functions at once are too many for six looks."] : late ? ["The paint came first at every visit and took the looks.", "Style came first in every pull request and took the looks."] : ["In one visit, there was still too much to look at.", "One pull request still had too much to look at."];
      add([AT.ret], s, ...(big ? two([`${got(0)} ${thru(0)}`, `${got(1)} ${thru(1)}`], [`Only ${seen} of 18 squares got a look.`, `Only ${seen} of 18 squares got a look.`], plan)
        : F.openBig ? two(["It went well, but that was luck.", "It went well, but that was luck."], F.openBig === 1 ? ["One square that matters never got a look.", "One square that matters never got a look."] : [`${F.openBig} squares that matter never got a look.`, `${F.openBig} squares that matter never got a look.`], plan)
          : F.open.length ? two([`Yusuf played every lane and tried to cheat on each, in ${parts.length === 2 ? "only " : ""}${times} visits.`, `Every function was checked for what matters, in ${times} pull requests.`], ["Only some paint stayed open, and a crooked line stops nobody.", "Only some style stayed open, and that breaks nothing."])
            : two([`All 18 squares got a look, in ${times} visits.`, `All 18 squares got a look, in ${times} pull requests.`], ["No problem could hide from this plan, wherever it was.", "No problem could hide from this plan, wherever it was."], parts.length > 2 ? ["The price was more visits.", "The price was more reviews to wait for."] : null)));
      return [out, F.missed.map(k => [FN[+k[0]], ASK[k.slice(1)]])];
    },
    draw(s, { inp, code }) {
      const X = { ball: 168, fair: 234, neat: 300 }, gaps = i => inp.breaks.filter(n => n <= i).length, Y = i => 80 + i * 43 + gaps(i) * 11, bad = new Set(inp.wrong), nodes = [], edges = [], HEAD = { ball: "Ball in?", fair: "Fair?", neat: "Neat?" }, lint = inp.ruler === "yes", order = orderOf({ first: inp.first, ruler: lint });
      for (const q of COL) { const at = order.indexOf(q), v = code ? ASK[q] : HEAD[q]; nodes.push({ k: "h" + q, x: X[q], y: 20, box: true, bw: 62, v, sub: at < 0 ? (code ? "linter" : "by Otis") : ["first", "second", "third"][at], cls: at ? "" : "seen", ...(at < 0 ? {} : { tap: "q" + q, lbl: `${v} ${at ? "Press to begin with this question" : "This question comes first"}` }) }); }
      LANE.forEach((l, i) => {
        nodes.push(code ? { k: "l" + i, x: 52, y: Y(i), box: true, bw: 98, v: FN[i] } : { k: "l" + i, x: 18, y: Y(i), pic: l, pw: 30, lab: "right", v: cap(l) });
        for (const q of COL) { const k = i + q, z = s.sq[k], b = bad.has(k), cur = s.on.includes(k); nodes.push({ k, x: X[q], y: Y(i), box: true, bw: 60, v: z || (b ? "!" : s.rest ? "?" : ""), cls: z === "missed" ? q === "neat" ? "wait" : "bad" : z === "found" ? "ok" : cur ? "on" : z ? "seen" : b ? "wait" : s.rest ? "dim" : "" }); }
        if (i) { const c = inp.breaks.includes(i), y = (Y(i - 1) + Y(i)) / 2; nodes.push({ k: "a" + i, x: 3, y, v: "", hide: true }, { k: "b" + i, x: 104, y, v: "", hide: true }, { k: "c" + i, x: 357, y, v: "", hide: true });
          edges.push({ a: "a" + i, b: "b" + i, k: "cut" + i, v: c ? (code ? "new PR" : "break") : undefined, cls: c ? "on" : "dim", tap: "b" + i, lbl: `${c ? "Take away the" : "Put a"} ${code ? "cut" : "break"} after ${code ? FN[i - 1] : "the " + LANE[i - 1]}` }); if (c) edges.push({ a: "b" + i, b: "c" + i, k: "more" + i, cls: "on" }); }
      });
      nodes.push({ k: "you", x: s.at === null ? 18 : 120, y: s.at === null ? 20 : Y(s.at), pic: "man", pw: 28, v: s.at === null ? (code ? "Reviewer" : "Yusuf") : "", lab: "right", cls: s.at === null ? "" : "on" });
      if (lint) nodes.push({ k: "tool", x: 346, y: s.tool === null ? 20 : Y(s.tool), pic: code ? "robot" : "ruler", pw: 26, v: "", lab: "left", cls: s.tool === null ? "" : "on" });
      const seen = Object.values(s.sq).filter(z => z !== "missed").length;
      return [
        { t: "graph", k: "lanes", h: 316 + inp.breaks.length * 11, mw: 500, can: code ? "Press a question, or a line between functions" : "Press a question, or a line between lanes", alt: code ? "Six functions, three questions about each" : "Six lanes, three questions about each", nodes, edges },
        { t: "vars", k: "n", items: [s.live ? [code ? "looked at" : "Looked at", `${seen} of 18`] : [code ? "looks" : "Looks left", s.left, s.left ? "" : "wait"], [code ? "comments" : "Notes", s.notes.length], ...(s.visits > 1 ? [s.live ? [code ? "PRs" : "Visits", s.visits] : [code ? "PR" : "Visit", `${s.visit} of ${s.visits}`]] : [])] },
        { t: "lines", k: "notes", more: true, prose: true, cap: code ? "The comments" : "The notes for Anika", items: s.notes.map(k => ({ k, v: `${k.endsWith("neat") ? code ? "nit" : "Small thing" : code ? "blocking" : "Must be repaired"}: ${BUG[k.slice(1)][+k[0]][code ? 1 : 0].replace(/<[^>]+>/g, "")}`, cls: s.on.includes(k) ? "on" : "" })), empty: "nothing yet" },
      ];
    },
    tap(k, s, inp) { if (k[0] === "q") inp.first = k.slice(1); else { const n = +k[1]; inp.breaks = inp.breaks.includes(n) ? inp.breaks.filter(x => x !== n) : [...inp.breaks, n].sort((a, b) => a - b); } return { inp }; },
    goals: [
      { n: { e: "Give at least 12 of the 18 squares a look, although Yusuf comes only once", c: "Get at least 12 of the 18 squares checked with a single pull request" }, hint: { e: "Who could take over one whole question for all six lanes?", c: "What could take over one whole question for all six functions?" }, how: { e: "Otis checks the paint on all six lanes with his ruler: 6 squares. Yusuf's six looks go to the ball on each lane. Together that's 12 of 18 squares.", c: "A linter checks the style of all six functions: 6 squares. The reviewer's six looks go to \"correct\". Together that's 12 of 18 squares." }, ok: x => x.end && !x.inp.breaks.length && facts(x.inp).open.length <= 6, by: { inp: { ...START, first: "ball", ruler: "yes" } } },
      { n: { e: "Yusuf checks the paint himself and comes twice: leave nothing that matters without a look", c: "No linter, two pull requests: leave no correctness or security question open" }, hint: { e: "Two visits have 12 careful looks. Two questions matter, on six lanes each. What has to come last?", c: "Two reviews have 12 looks. Two questions matter, for six functions each. What has to come last?" }, how: { e: "Yusuf begins with the ball and takes a break after lane 3. So each visit has three lanes, and six looks are enough for the ball and for cheating. Only paint stays open.", c: "The first question is \"correct\", and the change is split after three functions. So six looks are enough for two questions on three functions. Only style stays open." }, ok: x => x.end && x.inp.ruler === "no" && x.inp.breaks.length === 1 && !facts(x.inp).openBig, by: { inp: { ...START, first: "ball", breaks: [3] } } },
      { n: { e: "Give every single square a look, in only two visits", c: "Get every single square checked, with only two pull requests" }, hint: { e: "Yusuf has 12 careful looks in two visits, but there are 18 squares. Who takes the other six?", c: "Two reviews have 12 looks, but there are 18 squares. What takes the other six?" }, how: { e: "Otis checks the paint on all six lanes. That leaves 12 squares for Yusuf. With a break after lane 3, he has six careful looks for each half: exactly enough.", c: "The linter checks the style of all six functions. That leaves 12 squares. Split in the middle, each pull request has six of them: exactly enough." }, ok: x => x.end && x.inp.breaks.length === 1 && !facts(x.inp).open.length, by: { inp: { ...START, first: "ball", breaks: [3], ruler: "yes" } } },
    ],
    think: ["Before you read the first line, ask: <b>what would hurt most if it were wrong?</b> Begin there, and leave the names for the end.", "Don't count comments. Count what was really looked at. \"No comment\" can mean \"fine\" or \"I never got to it\".", "Before you ask for a review, ask yourself: could I check all of this with care in one go? If not, cut it into pieces.", "Give a machine what a machine can check: spaces, long lines, unused names. It never gets tired, but it can't tell if the code does what was asked for."],
    life: ["You read a friend's application: first the phone number and the date, then the commas.", "Before a long bike tour, you check the brakes and the tyres. Only then do you clean the frame.", "Pilots go through a written list before each take-off, because after many flights it's easy to believe that you have looked at everything."],
    map: [["Anika's new lanes", "The pull request: a change that isn't live yet"], ["Yusuf, who checks them", "The reviewer"], ["Six careful looks", "<code>LOOKS</code>: a reviewer's attention"], ["Ball in? Fair? Neat?", "<code>correct</code>, <code>secure</code>, <code>style</code>"], ["What Yusuf looks at first", "<code>ORDER</code>"], ["Otis with his ruler", "<code>lint</code>: a program that checks style"], ["A break between two lanes", "Two small pull requests instead of a big one"], ["\"Looks good!\"", "LGTM: the approval"]],
    limit: "Six looks are an invented number, and attention fades slowly instead of stopping at once. A look at the ball takes longer than one at the paint. Real reviews ask more questions, for example about design, tests and speed. Some linters also warn of a few security mistakes. And code can't always be cut anywhere: each piece has to work without the next one.",
    py: ({ wrong }) => `ship([${wrong.map(k => `("${FN[+k[0]]}", "${ASK[k.slice(1)]}")`).join(", ")}])`,
  });
})();
// ==== swe.semver ====
// Version numbers as a promise: what a change does to others decides which number should move, the range decides who gets it, and a number that is too low or too high does harm.
(() => {
  const co = t => `<code>${t}</code>`, BASE = [1, 4, 2], RIGHT = { long: 0, leak: 2, light: 1 }, PART = ["MAJOR", "MINOR", "PATCH"], NTH = ["first", "second", "third"], DEV = ["clock", "bell", "car"], OPS = [">=", "^", "~", "="];
  const cap = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], str = v => v.join(".");
  // every text is a pair: [everyday, code]
  const NAME = { clock: ["the clock", co("blog")], bell: ["the doorbell", co("mail")], car: ["the toy car", co("tickets")] }, PIC = { clock: ["clock", "browser"], bell: ["bell", "letter"], car: ["car", "ticket"] };
  const RUNS = { clock: "the clock ticks", bell: "the doorbell rings", car: "the toy car drives" }, STOPS = { clock: "the clock stands still", bell: "the doorbell is silent", car: "the toy car doesn't move" };
  const SIGN = { ">=": ["?.?.?", ">=1.4.2"], "^": ["1.?.?", "^1.4.2"], "~": ["1.4.?", "~1.4.2"], "=": ["1.4.2", "=1.4.2"] };
  const LABEL = { base: ["so far: it leaks", "wrap(text)"], long: ["1 mm longer", "wrap(text, width)"], leak: ["no more leaks", "last word kept"], light: ["a light on top", "new: centre()"] }, LPIC = { base: ["battery", "code"], long: ["ruler", "code"], leak: ["shield", "bug"], light: ["bulb", "puzzle"] };
  const cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2], next = (v, p) => v.map((n, i) => i < p ? n : i === p ? n + 1 : 0);
  const fits = (v, op) => cmp(v, BASE) >= 0 && (op === "=" ? !cmp(v, BASE) : op === "~" ? v[0] === BASE[0] && v[1] === BASE[1] : op === "^" ? v[0] === BASE[0] : true);
  // the batteries (releases) of this input, each with everything that was changed so far
  const plan = inp => { const S = [{ v: BASE, has: [], what: "base" }]; for (const what of [inp.one, inp.two]) { const l = S[S.length - 1]; S.push({ v: next(l.v, inp[what]), has: [...l.has, what], what }); } return S; };
  const newest = (S, op) => S.reduce((b, x, i) => fits(x.v, op) && cmp(x.v, S[b].v) >= 0 ? i : b, 0), result = x => x.has.includes("long") ? "long" : x.has.includes("leak") ? "good" : "leaks";
  const facts = inp => {
    const S = plan(inp), at = Object.fromEntries(DEV.map(d => [d, newest(S, inp[d])])), of = k => DEV.filter(d => result(S[at[d]]) === k), careful = DEV.filter(d => inp[d] === "^" || inp[d] === "~");
    return { S, at, careful, broken: of("long"), leaking: of("leaks"), good: of("good"), long: S.find(x => x.what === "long"), leak: S.find(x => x.what === "leak"), leakLate: inp.two === "leak" };
  };
  const START = { one: "long", two: "leak", long: 2, leak: 2, light: 1, clock: ">=", bell: "^", car: "=" };
  const code = `def publish(index, change, part):
    newest = max(index)
    major, minor, patch = newest
    if part == "MAJOR":
        new = (major + 1, 0, 0)
    elif part == "MINOR":
        new = (major, minor + 1, 0)
    else:
        new = (major, minor, patch + 1)
    index[new] = index[newest] + [change]

def allowed(new, op, base):
    if op == "=":
        return new == base
    if op == "~":
        return new >= base and new[:2] == base[:2]
    if op == "^":
        return new >= base and new[0] == base[0]
    return new >= base

def install(op, base, index):
    return max(v for v in index if allowed(v, op, base))

def call_wrap(changes):    # wrap(text)
    if "width" in changes:
        return "TypeError"
    return "ok" if "fix" in changes else "last word lost"`;
  const ln = t => code.split("\n").findIndex(x => x.includes(t)) + 1, KEY = { long: "width", leak: "fix", light: "centre" };
  const AT = { max: ln("newest = max"), split: ln("major, minor, patch = newest"), if0: ln('== "MAJOR"'), new0: ln("(major + 1"), if1: ln('== "MINOR"'), new1: ln("minor + 1, 0)"), new2: ln("patch + 1)"), save: ln("index[new] ="), inst: ln("return max("), eq: ln('op == "="'), eqR: ln("return new == base"), ti: ln('op == "~"'), tiR: ln("new[:2]"), ca: ln('op == "^"'), caR: ln("new[0] =="), geR: ln("def install") - 2, w: ln('if "width"'), wR: ln('return "TypeError"'), okR: ln('return "ok"') };
  const PUB = [[AT.if0, AT.new0], [AT.if0, AT.if1, AT.new1], [AT.if0, AT.if1, AT.new2]], ASK = { "=": [AT.eq, AT.eqR], "~": [AT.eq, AT.ti, AT.tiR], "^": [AT.eq, AT.ti, AT.ca, AT.caR], ">=": [AT.eq, AT.ti, AT.ca, AT.geR] };

  const WHAT = {   // what changes
    long: ["you make the battery 1 mm longer. More fits in, so it lasts longer, and you are proud of it.", `${co("wrap")} gets a second argument, ${co("width")}: how long a line may be. Every call has to give it from now on. In the code, that's one word more.`],
    leak: ["you put a better seal on the battery. Nothing runs out any more, and the rest stays as it was.", `the author finds the bug. A loop stopped one word too early. Now ${co("wrap")} keeps the last word, and the rest stays as it was.`],
    light: ["you build in a small light that shows how full the battery is. You have worked on it every evening.", `the library gets a new function, ${co("centre()")}. That's 300 new lines, and nothing that was there has changed.`],
  };
  const MOVE = {   // which number moves, and what that tells everybody
    long: [v => [`It doesn't fit into the old slots, so the first number moves: ${v}. That's a warning: look at your slot first! The other two start again at 0.`, `Old calls fail from now on, so MAJOR goes up: ${v}. That's a warning: read what has changed first! MINOR and PATCH start again at 0.`],
      v => [`Dario thinks: it lasts longer, so that's something new. He prints ${v}. That tells everybody: there's more in it now, and it fits as before.`, `The author thinks: ${co("wrap")} can do more now. So it goes out as ${v}. That tells everybody: there's something new, and old calls work as before.`],
      v => [`Dario holds it next to the old one: only 1 mm! So he prints ${v}. That tells everybody: just a repair, it fits as before.`, `The author looks at the change: only one word! So it goes out as ${v}. That tells everybody: just a bug fix, old calls work as before.`]],
    leak: [v => [`Dario is proud of the new seal, so he moves the first number: ${v}. That tells everybody: careful, this one may not fit!`, `The author is proud of the fix, so it goes out as ${v}. That tells everybody: careful, old calls may fail!`],
      v => [`Dario moves the second number: ${v}. That tells everybody: there's something new to use. But it's only a repair.`, `It goes out as ${v}. That tells everybody: there's something new to use. But it's only a bug fix.`],
      v => [`Whatever ran on the last battery runs on this one too, and there's nothing new to use: a repair. So only the third number moves: ${v}.`, `Calls that worked with the last version still work, and there's nothing new to use: a bug fix. So only PATCH goes up: ${v}.`]],
    light: [v => [`Dario thinks: so much work needs a big number! He prints ${v}. That tells everybody: careful, this one may not fit!`, `The author thinks: 300 lines need a big number! So it goes out as ${v}. That tells everybody: careful, old calls may fail!`],
      v => [`There's something new to use, and it fits wherever the last one fitted. So the second number moves: ${v}. The third starts again at 0.`, `There's something new to use, and calls that worked before still work. So MINOR goes up: ${v}. PATCH starts again at 0.`],
      v => [`Dario moves only the third number: ${v}. That tells everybody: just a repair. Nobody can see from it that there's a light now.`, `It goes out as ${v}. That tells everybody: just a bug fix. Nobody can see from it that there's a new function.`]],
  };
  const MEANS = { ">=": n => [`?.?.? on ${n[0]} means: any numbers will do.`, `${co(">=1.4.2")} in ${n[1]} has no upper end.`], "^": n => [`1.?.? on ${n[0]} means: the first number has to stay 1.`, `${co("^1.4.2")} in ${n[1]} means: 1.4.2 or newer, as long as MAJOR stays 1.`],
    "~": n => [`1.4.? on ${n[0]} means: only the third number may change.`, `${co("~1.4.2")} in ${n[1]} means: 1.4.2 or newer, as long as it begins with 1.4.`], "=": n => [`1.4.2 on ${n[0]} means: this one and no other.`, `${co("=1.4.2")} in ${n[1]} means: this version and no other.`] };

  PLAY({
    id: "swe.semver",
    name: inp => inp.one === "long" || inp.two === "long" ? { e: "The new battery lasts longer. Why does the clock stop?", c: "Only one more argument. Why do apps break?" } : { e: "A light on the battery: which number has to move?", c: "A new function in the library: which number goes up?" },
    aim: { e: "See what three numbers on a battery promise, and who gets hurt when they are wrong.", c: "Choose the right version number for a change, and see which range lets it in." },
    link: { e: "The battery is a library, and its three numbers are the version. The clock, the doorbell and the toy car are apps, and their stickers are version ranges.", c: "In semantic versioning, MAJOR means that old calls break, MINOR means something new, and PATCH means a fix. A range in an app relies on that." },
    story: { e: "You build batteries, and Dario prints three numbers on each. A clock, a doorbell and a toy car take what their stickers allow.", c: "Three apps use the library <code>linekit</code>. It gets two new releases, and each app installs the newest one in its range." },
    task(inp) {
      return [inp.one, inp.two].some(w => inp[w] !== RIGHT[w]) ? { e: "Find out who gets which battery, and what stops.", c: "Find out who installs which version, and what breaks." }
        : { e: "Find out who gets which battery, and whether anything stops.", c: "Find out who installs which version, and whether anything breaks." };
    },
    press: { e: "Press a number on a battery: that one moves instead. Press a sticker to change what a thing takes.", c: "Press a part of a version: that one goes up instead. Press a range to change what an app takes." },
    watch: { e: "What do the numbers promise, and what happens when the battery goes in?", c: "What does the version promise, and what happens when the app runs with it?" },
    got(inp) {
      const F = facts(inp), low = F.long && inp.long > 0, careful = d => F.careful.includes(d), stuck = F.leak && F.leaking.some(careful);
      if (!F.careful.length) return { e: "?.?.? lets every trouble in, and 1.4.2 keeps every repair out. With these stickers, nobody reads the numbers. 1.?.? lies between them, and it needs numbers that are true.", c: `${co(">=1.4.2")} lets every breaking change in, and ${co("=1.4.2")} keeps every fix out. ${co("^1.4.2")} lies between them, and it needs versions that tell the truth.` };
      if (low && F.broken.some(careful)) return { e: "The numbers promised that the battery fits as before. It didn't, and whoever trusted them had the trouble. Numbers must say what a change does to others, not how big it is.", c: "The version promised that old calls still work. They didn't, and whoever trusted it got the error. A version must say what a change does to its users, not how big it is." };
      if (low && F.long.v[0] > 1) return { e: "The first number had moved without any need, so careful things stayed with the old battery. That saved them from the long one by luck, and it keeps every later repair out too.", c: "MAJOR had gone up without any need, so careful apps stayed with the old version. That saved them from the new argument by luck, and it keeps every later fix out too." };
      if (low) return { e: "The numbers were wrong: they made the long battery look harmless. 1.4.? kept it out, but only because the second number had moved. 1.?.? is careful too, and it would have let it in.", c: `The version was wrong: it made the new argument look harmless. ${co("~1.4.2")} kept it out, but only because MINOR had moved. ${co("^1.4.2")} is careful too, and it would have let it in.` };
      if (F.long && !F.broken.length && !F.leaking.length) return { e: "First the repair, then the change that doesn't fit, each with its own numbers. So everything runs, nothing leaks, and the long battery waits for those who want it.", c: "First the fix, then the breaking change, each with its own version. So every app runs without the bug, and the new argument waits for those who want it." };
      if (F.long && stuck && F.leakLate) return { e: "The first number was a warning, and whoever reads it was safe. But the repair came after the long battery, and nobody who stays with 1 can get it. Repairs should go first.", c: `The new MAJOR was a warning, and every range that reads it was safe. But the fix came after the breaking change, and nobody who stays with 1 can get it. Fixes should go first.` };
      if (F.long && stuck) return { e: "The long battery had the right numbers, but the numbers of the repair were too high. So a careful thing kept the old battery, and it goes on leaking.", c: "The breaking change had the right version, but the version of the fix was too high. So a careful app kept the old one, and it goes on losing words." };
      if (F.long && F.leak) return { e: "Whoever has a careful sticker got the repair, and was warned of the long battery. ?.?.? lets everything in, and 1.4.2 keeps everything out, the repair too.", c: `Whoever has a careful range got the fix, and was warned of the breaking change. ${co(">=1.4.2")} lets everything in, and ${co("=1.4.2")} keeps everything out, the fix too.` };
      if (F.long) return { e: "The first number was a warning, and every sticker that reads it kept the long battery out. It was only 1 mm, but that doesn't count. What counts is that it doesn't fit.", c: "The new MAJOR was a warning, and every range that reads it kept the new argument out. It was only one word, but that doesn't count. What counts is that old calls fail." };
      if (F.leaking.some(d => inp[d] === "^")) return { e: "The repaired battery fits everywhere, but its first number said: careful! So a careful thing never got the repair. Numbers that are too high do harm too.", c: "Old calls work as before, but the new MAJOR said: careful! So a careful app never got the fix. Versions that are too high do harm too." };
      if (stuck) return { e: "Nothing stopped, because nothing old was changed. But 1.4.? keeps out everything from 1.5.0 on, so a repair can pass it by.", c: `Nothing broke, because nothing old was changed. But ${co("~1.4.2")} keeps out everything from 1.5.0 on, so a fix can pass it by.` };
      return { e: "The light was a lot of work, and still nothing stopped: every old slot takes the new battery. So nobody has to be warned, and the first number can stay.", c: "The new function was a lot of code, and still no app broke: everything that was there works as before. So nobody has to be warned, and MAJOR can stay." };
    },
    quiz: { q: { e: "The next battery shows the time, the date and the weather, and it fits every old slot. Which of the three numbers moves?", c: "A library gets 40 new functions. Everything that was there works as before. Which part of its version goes up?" },
      opts: [{ e: "The first: so much is new that it needs a big number", c: "MAJOR: so much is new that it needs a big number" }, { e: "The second: more to use, and it still fits", c: "MINOR: more to use, and old calls still work" }, { e: "The third: it fits every old slot, as before", c: "PATCH: everything that was there works as before" }], a: 1,
      why: { e: "The first number is a warning, and here nobody has to be warned. The third is for repairs. There is something new to use, so the second one moves, however much work it was.", c: "MAJOR is a warning, and here nobody has to be warned. PATCH is for bug fixes. There is something new to use, so MINOR goes up, however much code it was." } },
    start: START,
    turn: { inp: { ...START, one: "light", two: "long", long: 0, clock: "^", bell: ">=", car: "~" }, e: "Now a light comes first, then the long battery. The numbers are right, and the stickers differ. What stops?", c: "Now a new function comes first, then the new argument. The versions are right, the ranges differ. What breaks?" },
    keep: true,
    inputs: [
      { k: "one", n: { e: "In week 1, you build", c: "First release" }, t: "pick", opts: [["long", { e: "1 mm longer", c: "a new argument" }], ["leak", { e: "no more leaks", c: "a bug fix" }], ["light", { e: "a light on top", c: "a new function" }]] },
      { k: "two", n: { e: "In week 2, you build", c: "Second release" }, t: "pick", opts: [["long", { e: "1 mm longer", c: "a new argument" }], ["leak", { e: "no more leaks", c: "a bug fix" }], ["light", { e: "a light on top", c: "a new function" }]] },
    ],
    // the same change twice makes no sense: the other week gets the long battery then, or the repair
    fix(inp, key) { if (inp.one === inp.two) inp[key === "one" ? "two" : "one"] = inp.one === "long" ? "leak" : "long"; return inp; },
    tries: [
      { n: { e: "The repair first", c: "The bug fix first" }, inp: { ...START, one: "leak", two: "long" } },
      { n: { e: "A light, then the repair", c: "A new function, then the fix" }, inp: { ...START, one: "light", two: "leak", car: "~" } },
      { n: { e: "Everything takes only 1.4.2", c: "Every app pins 1.4.2" }, inp: { ...START, clock: "=", bell: "=" } },
    ],
    random(r) {
      const of = L => L[Math.floor(r() * L.length)], [one, two] = of([["long", "leak"], ["leak", "long"], ["long", "leak"], ["leak", "long"], ["light", "long"], ["long", "light"], ["leak", "light"], ["light", "leak"]]), op = () => { const x = r(); return x < .4 ? "^" : x < .65 ? ">=" : x < .85 ? "~" : "="; };
      const inp = { one, two, long: r() < .5 ? 0 : 1 + Math.floor(r() * 2), leak: r() < .6 ? 2 : Math.floor(r() * 2), light: r() < .7 ? 1 : of([0, 2]), clock: op(), bell: op(), car: op() }; if (!DEV.some(d => inp[d] === "^")) inp[of(DEV)] = "^"; return inp;
    },
    hint: { e: "Press a number on a battery to move that one instead, or a sticker to change it. In the list above, you choose what you build in which week.", c: "Press a part of a version to raise that one instead, or a range to change it. In the list above, you choose what each release brings." },
    code,
    run(inp, add) {
      const S = plan(inp), out = [], told = {}, once = k => told[k] ? false : told[k] = true, s = { rows: 1, printed: true, has: { clock: 0, bell: 0, car: 0 }, res: { clock: "leaks", bell: "leaks", car: "leaks" }, at: null, ok: null, hot: -1 };
      const two = (...P) => [0, 1].map(v => P.filter(Boolean).map(x => x[v]).filter(Boolean).join(" ")), names = L => [0, 1].map(v => and(L.map(d => NAME[d][v]))), s1 = (L, one, more) => L.length > 1 ? more : one;
      add([], s, "Everything runs on battery 1.4.2, and it fits exactly into the slots. One thing is annoying: it leaks, and the slots get dirty.", `All three apps run with ${co("linekit")} 1.4.2 and call ${co("wrap(text)")}. One bug is annoying: ${co("wrap")} loses the last word.`);
      [1, 2].forEach(w => {
        const x = S[w], v = str(x.v), what = x.what, moved = inp[what], long = x.has.includes("long"), before = { ...s.has };
        Object.assign(s, { rows: w + 1, printed: false, at: null, ok: null, hot: w });
        add([], s, `Week ${w}: ${WHAT[what][0]}`, `${w > 1 ? "Second" : "First"} release: ${WHAT[what][1]}`);
        const noLong = inp.one !== "long" && inp.two !== "long", Q = what === "long" ? { q: { e: "It's only 1 mm. Which of the three numbers has to move?", c: "It's only one more argument, but every call has to give it. Which part of the version has to go up?" },
          opts: [{ e: "The first: it won't fit into the old slots", c: "MAJOR: old calls end with an error" }, { e: "The second: it lasts longer, and that's new", c: "MINOR: wrap can do more than before" }, { e: "The third: it's a tiny change, only 1 mm", c: "PATCH: it's a tiny change, only one word" }], a: 0,
          why: { e: "The numbers don't say how much has changed. They say whether everything that ran on the old one still runs. This one doesn't fit into the slots, so the first number has to move.", c: "A version doesn't say how much has changed. It says whether everything that used the old one still works. Here every old call fails, so MAJOR has to go up." } }
          : what === "light" && noLong ? { q: { e: "The light was a lot of work. Which of the three numbers has to move?", c: "The new function is 300 lines long. Which part of the version has to go up?" },
            opts: [{ e: "The first: so much work needs a big number", c: "MAJOR: so many lines need a big number" }, { e: "The second: it's new, and it still fits", c: "MINOR: it's new, and old calls still work" }, { e: "The third: every old slot still takes it", c: "PATCH: everything that was there still works" }], a: 1,
            why: { e: "Nobody has to be warned, so the first one stays. The third is for repairs. The second says: there's something new to use. How long you have worked on it doesn't matter.", c: "Nobody has to be warned, so MAJOR stays. PATCH is for bug fixes. MINOR says: there's something new to use. How many lines it took doesn't matter." } } : null;
        s.printed = true; add([AT.max, AT.split, ...PUB[moved], AT.save], s, ...MOVE[what][moved](v), Q);
        // Saturday: each thing gets the newest battery that its sticker allows
        DEV.forEach((d, i) => {
          const op = inp[d], ok = fits(x.v, op), n = NAME[d], N = [cap(n[0]), n[1]], had = str(S[before[d]].v), twin = DEV.slice(0, i).find(o => inp[o] === op), front = i ? null : w === 1 ? ["Saturday: everything gets the newest battery that its sticker allows.", "Each app's next build starts on an empty machine and installs the newest version in its range."] : ["Saturday again.", "The next builds."];
          let text, Q = null; s.at = d; s.ok = ok; s.hot = -1; if (ok) { s.has[d] = w; s.res[d] = null; }
          const why = x.v[0] > 1 ? [`${v} begins with a ${x.v[0]}`, `${v} has another MAJOR`] : [`${v} has another second number`, `${v} has another MINOR`], keeps = [`${n[0]} keeps ${had}`, `${n[1]} installs ${had} again`], late = !ok && op !== "=" && what === "leak", stuck = S[before[d]].has.includes("long");
          if (twin) text = [`${N[0]} has the same sticker as ${NAME[twin][0]}, so it ${ok ? `gets ${v} too` : `keeps ${had} as well`}.`, `${N[1]} has the same range as ${NAME[twin][1]}, so it installs ${ok ? v : had} too.`];
          else if (once(op)) { const m = MEANS[op](n); text = op === "=" ? [`${m[0]} So nothing changes there.`, `${m[1]} So it installs 1.4.2 again.`] : ok ? op === ">=" ? [`${m[0]} So it gets ${v}.`, `${m[1]} So it installs ${v}.`] : [`${m[0]} ${v} begins with ${op === "^" ? 1 : 1.4}, so ${n[0]} gets it.`, `${m[1]} ${v} fits, so ${n[1]} installs it.`] : [`${m[0]} ${why[0]}, so ${keeps[0]}.`, `${m[1]} ${why[1]}, so ${keeps[1]}.`]; }
          else text = op === "=" ? [`${N[0]} takes only 1.4.2, so nothing changes there.`, `${N[1]} takes only 1.4.2, so it installs that one again.`] : op === ">=" ? [`${N[0]} takes whatever comes, so it gets ${v}.`, `${N[1]} takes everything, so it installs ${v}.`]
            : ok ? op === "^" ? [`${v} still begins with 1, so ${n[0]} gets it.`, `${v} still has MAJOR 1, so ${n[1]} installs it.`] : [`${v} still begins with 1.4, so ${n[0]} gets it.`, `${v} still begins with 1.4, so ${n[1]} installs it.`] : [`${why[0]}, so ${keeps[0]}.`, `${why[1]}, so ${keeps[1]}.`];
          const range = [SIGN[op][0], SIGN[op][1]], care = op === "^" || op === "~", rule = op === "^" ? ["the first number has to stay 1", "MAJOR has to stay 1"] : ["only the third number may change", "only PATCH may change"];
          if (care && !twin && what === "long" && ok && once("safe")) Q = { q: { e: `${N[0]} is careful: ${rule[0]}. Is it safe from the long battery?`, c: `${N[1]} is careful: with ${co(range[1])}, ${rule[1]}. Is it safe from the new argument?` },
            opts: [{ e: "Yes: that's what its sticker is for", c: "Yes: that's what its range is for" }, { e: "No: the numbers make it look harmless", c: "No: the version makes it look harmless" }], a: 1, why: { e: `A sticker only knows what is printed on the battery. Dario has printed ${v}, so nothing warns ${n[0]}.`, c: `A range can only compare numbers. This release is called ${v}, so nothing warns ${n[1]}.` } };
          else if (op === "^" && !twin && what === "long" && !ok && once("warned")) Q = { q: { e: `The long battery says ${v}, and the sticker on ${n[0]} says 1.?.?. What does ${n[0]} get on Saturday?`, c: `The release with the new argument is ${v}, and ${n[1]} wants ${co("^1.4.2")}. What does the next build install?` },
            opts: [{ e: `${had}: the newest one with a 1 in front`, c: `${had}: the newest one with MAJOR 1` }, { e: `${v}: the newest one there is`, c: `${v}: the newest one there is` }], a: 0, why: { e: `1.?.? keeps everything out that begins with another number. That's good here, because the long battery wouldn't fit.`, c: `${co("^1.4.2")} keeps every other MAJOR out. That's good here, because the old call would fail.` } };
          else if (late && !twin && !stuck && once("repair")) Q = { q: { e: `This battery no longer leaks. Will ${n[0]}, with ${range[0]} on its sticker, stop leaking now?`, c: `${v} fixes the bug. Will ${n[1]}, with ${co(range[1])}, stop losing words now?` },
            opts: [{ e: "Yes: a repair is there for everybody", c: "Yes: a bug fix is there for everybody" }, { e: "No: its sticker keeps this battery out", c: "No: its range keeps this version out" }], a: 1,
            why: long ? { e: `${why[0]}, so the sticker says no. That's good, because this battery is 1 mm longer too. But the repair has to stay out with it.`, c: `${why[1]}, so it's outside the range. That's good, because ${co("wrap")} needs the new argument here too. But the fix has to stay out with it.` }
              : { e: `${why[0]}, so the sticker says no, although this battery would fit. A sticker can only read the numbers.`, c: `${why[1]}, so it's outside the range, although the old call would work. A range can only compare numbers.` } };
          add([AT.inst, ...ASK[op]], s, ...two(front, text, late && w === 2 && !twin && !Q ? ["That leaves it without the repair.", "That leaves it without the fix."] : null), Q);
        });
        // now try everything
        const lines = [], of = k => DEV.filter(d => s.res[d] === k), again = long && what !== "long"; s.at = null; s.ok = null;
        DEV.forEach(d => { s.res[d] = result(S[s.has[d]]); lines.push(AT.w, s.res[d] === "long" ? AT.wR : AT.okR); out.push([S[s.has[d]].v, { long: "TypeError", good: "ok", leaks: "last word lost" }[s.res[d]]]); });
        const B = of("long"), T = B.filter(d => s.has[d] === w), K = B.filter(d => s.has[d] !== w), L = of("leaks"), G = of("good"), nb = names(B), nt = names(T), nk = names(K), nl = names(L), ng = names(G), fixed = S.slice(0, w + 1).find(y => y.has.includes("leak")), low = inp.long > 0, took = DEV.some(d => s.has[d] === w);
        const broken = !B.length ? took && !long ? [w === 1 ? "The new battery fits wherever the old one fitted, so nothing stops." : "Nothing stops: this one fits wherever the last one fitted.", w === 1 ? "Old calls work with the new version, so nothing breaks." : "Nothing breaks: calls that worked before still work."] : took || what === "leak" ? null : what === "long" ? ["Nobody gets the long battery by surprise.", "Nobody gets the new argument by surprise."] : ["The light is a good idea, but nobody has it.", `${co("centre()")} is ready, but nobody has it.`]
          : again ? two(T.length ? [`${cap(nt[0])} still ${s1(T, "doesn't", "don't")} run: ${what === "leak" ? "the new battery is better, but as long as the last one" : "there's a light now, but the battery is as long as the last one"}.`, `${nt[1]} still ${s1(T, "ends", "end")} with a ${co("TypeError")}: the new argument is in this release too.`] : null,
            K.length ? [`${cap(nk[0])} ${T.length ? "" : "still "}${s1(K, "doesn't", "don't")} run${T.length ? " either" : ""}: ${s1(K, "it has", "they have")} kept the long ${str(S[1].v)}.`, `${nk[1]} ${T.length ? "" : "still "}${s1(K, "ends", "end")} with a ${co("TypeError")}${T.length ? " too" : ""}: ${s1(K, "it", "they")} installed ${str(S[1].v)} again, and that needs the new argument.`] : null)
            : [`${cap(and(B.map(d => STOPS[d])))}: the battery is too long for ${s1(B, "the slot", "the slots")}. ${low ? `${v} had promised that it fits.` : `${v} was a warning, but ?.?.? lets everything in.`}`, `${nb[1]} ${s1(B, "ends", "end")} with a ${co("TypeError")}: ${s1(B, "it calls", "they call")} ${co("wrap(text)")}, and ${co("width")} is missing. ${low ? `${v} had promised that old calls work.` : `${v} was a warning, but ${co(">=1.4.2")} lets everything in.`}`];
        const good = G.length ? [`${cap(and(G.map(d => RUNS[d])))}, and nothing leaks.`, `${ng[1]} ${s1(G, "runs", "run")}, and no word gets lost.`] : null;
        const leaks = L.length ? [`${cap(and(L.map(d => RUNS[d])))}, but ${s1(L, "its battery leaks", "their batteries leak")}${fixed ? `: the repair is in ${str(fixed.v)}, and ${s1(L, "the sticker keeps", "their stickers keep")} that out` : w > 1 ? " as ever" : " as before"}.`, `${nl[1]} ${s1(L, "runs", "run")}, but ${s1(L, "loses", "lose")} the last word${fixed ? `: the fix is in ${str(fixed.v)}, and ${s1(L, "the range keeps", "their ranges keep")} that out` : w > 1 ? " as ever" : " as before"}.`] : null;
        const Q2 = again && T.length ? { q: { e: `The new battery is in. ${s1(T, "Does", "Do")} ${nt[0]} run again?`, c: `The newest version is installed. ${s1(T, "Does", "Do")} ${nt[1]} work again?` }, opts: [{ e: "No: it's still 1 mm too long", c: "No: the new argument is still in it" }, { e: "Yes: the newest battery is the best one", c: "Yes: the newest version is the best one" }], a: 0,
          why: { e: "Each battery is built from the last one. What you do now comes on top, and the extra millimetre is still there.", c: `Each release is built on the one before. What's new comes on top, and ${co("wrap")} still needs its second argument.` } } : null;
        add(lines, s, ...two(broken, good, leaks), Q2);
      });
      return out;
    },
    draw(s, { inp, code: C }) {
      const v = C ? 1 : 0, A = plan(inp), S = A.slice(0, s.rows), Y = [19, 57, 95], X = { clock: 61, bell: 180, car: 299 }, x0 = 54, isLong = r => A[r].has.includes("long"), step = r => isLong(r) ? 36 : 31, mid = r => x0 + step(r), size = r => isLong(r) ? 86 : 62, nodes = [], edges = [];
      const OUT = { leaks: ["runs, but leaks", "last word lost"], long: ["too long", "TypeError"], good: ["runs, no leaks", "ok"] };
      S.forEach((x, r) => {
        const shown = r < s.rows - 1 || s.printed;
        if (!C) nodes.push({ k: "nub" + r, x: mid(r) + step(r) * 1.5 + 2, y: Y[r], r: 5, v: "" });
        DEV.forEach(d => { if (s.has[d] !== r) nodes.push({ k: `b${r}-${d}`, box: true, bw: size(r), x: mid(r), y: Y[r], v: "" }); });
        x.v.forEach((n, i) => { const now = r && inp[x.what] === i, tap = shown && r > 0 && !now ? `m-${r}-${i}` : undefined; nodes.push({ k: `d${r}-${i}`, box: true, bw: step(r) - 1, x: x0 + i * step(r), y: Y[r], v: shown ? n : "", cls: !shown ? "wait" : now ? s.hot === r ? "on" : "seen" : "", tap, lbl: tap ? C ? `${LABEL[x.what][1]}: raise ${PART[i]} instead` : `Battery ${r + 1}, ${LABEL[x.what][0]}: move the ${NTH[i]} number instead` : undefined }); });
        nodes.push({ k: "l" + r, pic: LPIC[x.what][v], pw: 30, x: 190, y: Y[r], v: LABEL[x.what][v], lab: "right" });
      });
      for (let r = s.rows; r < 3; r++) nodes.push({ k: "later" + r, box: true, bw: 92, x: mid(0), y: Y[r], v: "", cls: "wait" }, { k: "l" + r, pic: C ? "parcel" : "calendar", pw: 30, x: 190, y: Y[r], v: C ? "release " + r : "week " + r, lab: "right", cls: "dim" });
      DEV.forEach(d => {
        const r = s.has[d], cx = X[d], res = s.res[d], out = res === "long", y = !res ? 214 : out ? 222 : 232, op = inp[d], now = s.at === d;
        nodes.push({ k: "slot-" + d, box: true, bw: 76, x: cx, y: 232, v: "", cls: "wait" });
        if (res) { nodes.push({ k: "o1-" + d, x: cx, y: 263, hide: true }, { k: "o2-" + d, x: cx, y: 263, hide: true }); edges.push({ a: "o1-" + d, b: "o2-" + d, v: OUT[res][v] }); }
        if (!C && res === "leaks") [[-46, 237], [-42, 247]].forEach((p, i) => nodes.push({ k: `drop${i}-${d}`, x: cx + p[0], y: p[1], r: 3, v: "", cls: "seen" }));
        if (!C) nodes.push({ k: `cap-${d}`, x: cx + size(r) / 2 + 2, y, r: 5, v: "" });
        nodes.push({ k: `b${r}-${d}`, box: true, bw: size(r), x: cx, y, v: str(S[r].v), cls: out ? "bad" : res === "good" ? "ok" : now && s.ok ? "on" : "" });
        if (S[r].has.includes("light")) nodes.push({ k: "light-" + d, x: cx - size(r) / 2 + 9, y: y - 17, r: 4, v: "", cls: "on" });
        nodes.push({ k: "t-" + d, pic: PIC[d][v], pw: 40, x: cx - 37, y: 155, v: C ? { clock: "blog", bell: "mail", car: "tickets" }[d] : NAME[d][0].slice(4), cls: out ? "dim" : "" });
        nodes.push({ k: "s-" + d, box: true, bw: C ? 72 : 62, x: cx + 22, y: 155, v: SIGN[op][v], cls: now ? s.ok ? "ok" : "bad" : "", tap: "s-" + d, lbl: C ? `${{ clock: "blog", bell: "mail", car: "tickets" }[d]}, range ${SIGN[op][1]}: change it` : `Sticker ${SIGN[op][0]} on ${NAME[d][0]}: change it` });
      });
      return [{ t: "graph", h: 276, nodes, edges, cap: C ? "Above: the releases of linekit. Below: who uses it" : "Above: your batteries. Below: what runs on them", can: C ? "Press a version part or a range to change it" : "Press a number or a sticker to change it" },
        { t: "lines", more: true, prose: !C, cap: C ? "index: every version, with all changes so far" : "Every battery so far, and what it runs",
          items: S.map((x, r) => { const v = r < s.rows - 1 || s.printed, who = DEV.filter(d => s.has[d] === r).map(d => C ? { clock: "blog", bell: "mail", car: "tickets" }[d] : NAME[d][0].slice(4)).join(", "); return { k: r, sub: who || "nobody", v: C ? `${v ? `(${x.v.join(", ")})` : "?"}: [${x.has.map(h => `"${KEY[h]}"`).join(", ")}]` : `${v ? str(x.v) : "new"}: ${isLong(r) ? "1 mm longer" : "fits the slots"}, ${x.has.includes("leak") ? "no leaks" : "leaks"}${x.has.includes("light") ? ", with a light" : ""}` }; }) }];
    },
    tap(key, s, inp) {
      const [kind, a, b] = key.split("-"); if (kind === "m") return { inp: { ...inp, [a === "1" ? inp.one : inp.two]: +b } };
      return { inp: { ...inp, [a]: OPS[(OPS.indexOf(inp[a]) + 1) % OPS.length] } };
    },
    goals: [
      { n: { e: "The battery gets 1 mm longer, and a doorbell with the sticker 1.?.? still rings", c: "The function gets its new argument, and mail with the range ^1.4.2 still runs" }, hint: { e: "Which of the three numbers does the sticker 1.?.? look at?", c: "Which part of the version does ^1.4.2 look at?" }, how: { e: "The first number moves, so the long battery is 2.0.0. The doorbell takes only numbers that begin with 1. So it keeps the old battery and goes on ringing.", c: "The new argument comes out as 2.0.0, with a new MAJOR. ^1.4.2 takes only versions with MAJOR 1. So mail keeps 1.4.2 and goes on running." }, ok: x => { const F = facts(x.inp); return x.end && F.long && x.inp.bell === "^" && !F.broken.includes("bell"); }, by: { inp: { ...START, long: 0 } } },
      { n: { e: "You repair the leak and never build a longer battery, and still a doorbell with 1.?.? goes on leaking", c: "You fix the bug and never add the argument, and still mail with ^1.4.2 goes on losing words" }, hint: { e: "The doorbell is careful. When would it refuse a battery that fits?", c: "mail is careful. When would it refuse a version that works?" }, how: { e: "The repair comes out as 2.0.0, although it fits every slot. The doorbell takes only numbers that begin with 1, so it never gets the repair and goes on leaking.", c: "The fix comes out as 2.0.0, although old calls still work. ^1.4.2 takes only versions with MAJOR 1, so mail never gets the fix." }, ok: x => { const F = facts(x.inp); return x.end && !F.long && x.inp.bell === "^" && F.leaking.includes("bell"); }, by: { inp: { ...START, one: "leak", two: "light", leak: 0 } } },
      { n: { e: "The battery gets 1 mm longer, and still everything runs and nothing leaks", c: "The function gets its new argument, and still every app runs and keeps the last word" }, hint: { e: "The order of the two weeks counts, and the stickers of the clock and the toy car do too.", c: "The order of the two releases counts, and so do the ranges of blog and tickets." }, how: { e: "The repair comes first, as 1.4.3, and everything with 1.?.? takes it. Then the long battery comes as 2.0.0, and the same stickers keep it out.", c: "The fix comes first, as 1.4.3, and every app with ^1.4.2 takes it. Then the new argument comes as 2.0.0, and the same ranges keep it out." }, ok: x => { const F = facts(x.inp); return x.end && F.long && F.good.length === 3; }, by: { inp: { ...START, one: "leak", two: "long", long: 0, clock: "^", car: "^" } } },
    ],
    think: ["Before you change something that others use, ask: <b>what do they have that only fits the old one?</b> The answer decides which number moves, not the size of your change.", "A sticker or a range can only read the numbers. <code>^1.4.2</code> lets repairs in and keeps out what doesn't fit, as long as the numbers are true.", "Keep a repair apart from a change that doesn't fit, and send the repair first. Or repair the old version as well: 1.4.3 next to 2.0.1.", "Try a new version in one place, or let the tests run, before it goes everywhere. A number is a promise, not a proof."],
    life: ["Your bus leaves two minutes earlier: a tiny change, and you miss it. A whole new bus line is a big change, and nobody misses anything.", "A new phone has a different hole for the plug. It's a small hole, but all the cables at home are useless.", "In Python 3, <code>print \"hi\"</code> became <code>print(\"hi\")</code>. That's two brackets, and programs with the old line didn't even start."],
    map: [["The battery, and the three numbers on it", "The library <code>linekit</code>, and its version MAJOR.MINOR.PATCH"], ["Clock, doorbell and toy car", "The apps <code>blog</code>, <code>mail</code> and <code>tickets</code>"], ["A slot, made for the old battery", "An app's own line <code>wrap(text)</code>"], ["1 mm longer", "One more argument that you must give: a breaking change"], ["A light on top", "A new function: a feature"], ["No more leaks", "The last word is kept: a bug fix"], ["The sticker 1.?.?", "The range <code>^1.4.2</code>"], ["Saturday: the newest battery that the sticker allows", "<code>install</code>: the newest version that the range allows"]],
    limit: "A real slot has a spring, so it forgives a millimetre. Here everything has to fit exactly, because a program forgives nothing: one missing argument, and the call fails. If the new argument had a default value, as in <code>wrap(text, width=80)</code>, old calls would still work, and MINOR would be right. The picture draws the millimetre bigger than it is. The library <code>linekit</code> and the three apps are invented. A real installer also has to suit the ranges of all the other libraries, and with a lockfile, nothing changes until you update it. Below 1.0.0, <code>^</code> is stricter.",
    py: inp => `index = {(1, 4, 2): []}
RESULT = []
for change, part in [${[inp.one, inp.two].map(w => `("${KEY[w]}", "${PART[inp[w]]}")`).join(", ")}]:
    publish(index, change, part)
    got = [install(op, (1, 4, 2), index) for op in [${DEV.map(d => `"${inp[d]}"`).join(", ")}]]
    RESULT += [[list(v), call_wrap(index[v])] for v in got]`,
  });
})();
// ==== swe.refactor ====
// Refactoring as a loop: write down all the old answers, take one thing out, compare, then keep it or go back, because after four changes in one go nobody knows which of them did the damage.
(() => {
  const co = t => `<code>${t}</code>`, NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"], cap = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const DAYS = ["Mon", "Fri", "Sat", "Sun"], CASES = DAYS.flatMap(d => [[d, true], [d, false]]), ck = c => c[0] + (c[1] ? 1 : 0), HOW = { Mon: "Monday to Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };
  // the notes on the door, or the lines of the function: when they fit, what they answer, and their words
  const NOTE = [
    { d: ["Fri"], h: [true, false], a: 2, e: "Friday: 2 hours", c: 'if day == "Fri": return 2', py: 'day == "Fri"' },
    { d: DAYS, h: [false], a: 0, e: "Homework not done: 0 hours", c: "if not done: return 0", py: "not done" },
    { d: ["Sat"], h: [true, false], a: 3, e: "Saturday: 3 hours", c: 'if day == "Sat": return 3', py: 'day == "Sat"' },
    { d: ["Fri"], h: [true], a: 2, e: "Friday, homework done: 2 hours", c: 'if day == "Fri" and done: return 2', py: 'day == "Fri" and done' },
    { d: ["Sat", "Sun"], h: [true, false], a: 3, e: "Saturday or Sunday: 3 hours", c: 'if day in ("Sat", "Sun"): return 3', py: 'day in ("Sat", "Sun")' },
    { d: ["Mon"], h: [true, false], a: 1, e: "Monday to Thursday: 1 hour", c: 'if day == "Mon": return 1', py: 'day == "Mon"' },
    { d: DAYS, h: [true, false], a: 1, e: "All the rest: 1 hour", c: "return 1", py: "" },
  ];
  const orderOf = inp => [...inp.order].map(Number), at = (inp, id) => orderOf(inp).indexOf(id) + 1, fits = (id, c) => NOTE[id].d.includes(c[0]) && NOTE[id].h.includes(c[1]);
  const first = (door, c) => door.find(id => fits(id, c)), answer = (door, c) => { const id = first(door, c); return id === undefined ? null : NOTE[id].a; };
  const changed = (door, old) => CASES.filter(c => answer(door, c) !== answer(old, c)), same = (a, b) => a.length === b.length, needed = (door, old) => door.every(id => changed(door.filter(x => x !== id), old).length);
  const hrs = n => n === null ? "none" : `${n} ${n === 1 ? "hour" : "hours"}`, when = c => `${HOW[c[0]]}, homework ${c[1] ? "done" : "not done"}`, call = c => co(`hours("${c[0]}", ${c[1] ? "True" : "False"})`);
  const START = { order: "0123456", theo: [0, 2, 5, 6] };
  const code = inp => `DAYS = ["Mon", "Fri", "Sat", "Sun"]  # Mon means Mon to Thu
CASES = [(d, done) for d in DAYS for done in (True, False)]

def hours(day, done, kept):     # kept: lines not deleted yet
${orderOf(inp).map((id, i) => `    if ${i + 1} in kept${NOTE[id].py ? " and " + NOTE[id].py : ""}: return ${NOTE[id].a}`).join("\n")}

def record(kept):
    old = {}
    for case in CASES:
        old[case] = hours(*case, kept)
    return old

def check(kept, old):
    changed = []
    for case in old:
        if hours(*case, kept) != old[case]:
            changed.append(case)
    return changed

def tidy(kept, take_out, old):
    new = kept - take_out
    return kept if check(new, old) else new   # back or commit`;
  const LINES = code(START).split("\n"), ln = t => LINES.findIndex(x => x.includes(t)) + 1;
  const AT = { h: ln("def hours"), init: ln("old = {}"), each: ln("for case in CASES"), put: ln("old[case] = hours"), ret: ln("return old"), none: ln("changed = []"), loop: ln("for case in old"), cmp: ln("!= old[case]"), app: ln("changed.append"), out: ln("return changed"), cut: ln("new = kept"), keep: ln("return kept if") };
  const twoOf = (...P) => [0, 1].map(v => P.filter(Boolean).map(x => x[v]).filter(Boolean).join(" "));

  // what a check says about the answers that are different
  const report = (door, old, W) => {
    const L = W.slice(0, 2).map(c => { const n = answer(door, c), o = answer(old, c); return [`${when(c)}: ${n === null ? "no note fits any more" : `${c[0] === "Fri" && !c[1] ? "your sister would get " : ""}${hrs(n)} instead of ${o}`}.`, `${call(c)} is ${co(n === null ? "None" : String(n))} instead of ${o}`]; }), more = W.length - L.length, n = `${cap(NUM[W.length])} ${W.length === 1 ? "answer is" : "answers are"} different`;
    return [`${n}. ${L.map(x => x[0]).join(" ")}${more ? ` And ${NUM[more]} more.` : ""}`, `${n}: ${L.map(x => x[1]).join(", and ")}${more ? `, and ${NUM[more]} more` : ""}.`];
  };
  const ask = (s, inp, add, theo) => {
    const old = orderOf(inp), W = changed(s.now, old), off = s.good.filter(id => !s.now.includes(id)), n = off.length, lines = [AT.cut, AT.keep, AT.none, AT.loop, AT.cmp, ...(W.length ? [AT.app] : []), AT.out]; Object.assign(s, { seen: true, hot: null, wrong: W.map(ck), log: [...s.log, W.map(c => [c[0], c[1]])] });
    if (W.length) {
      const both = n === 2 && off.every(id => !changed(s.good.filter(x => x !== id), old).length); if (!theo) s.pair = s.pair || both;
      return add(lines, s, ...twoOf(report(s.now, old, W), theo ? null : n === 1 ? ["Only one note is off, so you know at once what did it.", "Only one line is gone, so you know at once what did it."] : both ? ["Each of the two notes could go on its own, but not both together.", "Each of the two lines could go on its own, but not both together."] : [`${cap(NUM[n])} notes are off, so it could be ${n === 2 ? "either of them, or both together" : "any of them, or several together"}.`, `${cap(NUM[n])} lines are gone, so it could be ${n === 2 ? "either of them, or both together" : "any of them, or several together"}.`]));
    }
    if (!theo) s.best = Math.max(s.best, n); s.good = s.now.slice(); const m = s.good.length;
    add(lines, s, ...twoOf(theo ? [`All eight answers are the same. That was luck: ${NUM[n]} notes in one go, and only one check.`, `All eight answers are the same. That was luck: ${NUM[n]} lines in one go, and only one check.`]
      : n === 1 ? ["All eight answers are the same, so the door doesn't need that note.", "All eight answers are the same, so the function doesn't need that line."]
        : [`All eight answers are the same, so the door doesn't need those ${NUM[n]} notes. If one of them had mattered, you couldn't have said which.`, `All eight answers are the same, so the function doesn't need those ${NUM[n]} lines. If one of them had mattered, you couldn't have said which.`],
      ["You take a new photo.", "You commit."], needed(s.good, old) ? [`Each of the ${NUM[m]} notes that are left is needed now.`, `Each of the ${NUM[m]} lines that are left is needed now.`] : [`${cap(NUM[m])} notes are left.`, `${cap(NUM[m])} lines are left.`]));
  };

  PLAY({
    id: "swe.refactor",
    name: { e: "You only tidied up. Why is your sister angry?", c: "You only removed a duplicate. Why is a test red?" },
    aim: { e: "See how to tidy up without changing an answer, even if you don't know every reason.", c: "Refactor old code in small steps, and let a test tell you if a result has changed." },
    link: { e: "The door is old code, and each note is a line in it. Tidying up is refactoring: the answers stay the same. Your list is a test, and the photo is a commit.", c: "Refactoring changes how code is built, but not what it returns. In old code, a characterisation test records what it returns now, odd results too." },
    story: { e: "Seven notes on the kitchen door say how long you may use the tablet. Some say the same, so you and your brother Theo tidy up.", c: "An old function has seven lines, one under the other. Some return the same, so you and your colleague Theo tidy up." },
    task: { e: "Find out if everybody still gets the same answer after Theo has tidied up.", c: "Find out if every call still returns the same after Theo has tidied up." },
    press: { e: "Press a note to take it off the door. Press it again to put it back.", c: "Press a line to delete it. Press it again to put it back." },
    watch: { e: "Which answers change, and can you still tell which note did it?", c: "Which answers change, and can you still tell which line did it?" },
    got: inp => {
      const old = orderOf(inp), sis = answer(old, ["Fri", false]) === 2 && changed(old.filter(id => !inp.theo.includes(id)), old).some(c => c[0] === "Fri" && !c[1]);
      return { e: `${sis ? "A note that looked like a double gave your sister her answer." : "A note that looks like a double may still be the first that fits for somebody."} Your list shows you that. And if you take off only one note before you ask, you also know which one it was.`,
        c: `A line that looks like a duplicate may still be the first that fits for some call. The recorded answers show you that. And if you delete only one line before you run the test, you also know which one it was.` };
    },
    quiz: { q: { e: "You copy Grandma's recipe so that it's easier to read. It says \"leave the oven door open a little\". That looks wrong. What do you write?", c: "You tidy up an old function. It returns 0 for a negative amount, and that looks wrong. What do you do?" },
      opts: [{ e: "\"Close the oven door\", because hers is a mistake", c: "Return an error instead, while you're at it" }, { e: "The same as she did, and you ask her later", c: "Keep the 0, finish tidying, then ask" }, { e: "Nothing about the door, so that it's shorter", c: "Delete that line, so that the code is shorter" }], a: 1,
      why: { e: "Tidying up means: easier to read, and the same cake. The open door may have a reason that you don't know. If it's a mistake, change it afterwards, and say so.", c: "Refactoring keeps every answer, because somebody may count on it. If the 0 is a bug, fix it afterwards in a commit of its own, so that everybody can see what has changed." } },
    start: START,
    turn: { inp: { order: "1023456", theo: [2, 4, 6] }, e: "Now the homework note hangs at the top, and Theo takes off three others. Which answers change?", c: "Now the homework line comes first, and Theo deletes three others. Which results change?" },
    keep: true,
    inputs: [
      { k: "order", n: { e: "The note at the top is about", c: "The first line is about" }, t: "pick", opts: [["0123456", { e: "Friday", c: "Fri" }], ["1023456", { e: "homework", c: "done" }], ["4013526", { e: "the weekend", c: "Sat, Sun" }], ["5103426", { e: "Monday to Thursday", c: "Mon" }]] },
      { k: "theo", n: { e: "Theo takes off in one go", c: "Theo deletes in one go" }, t: "many", num: true, opts: [[0, { e: "Friday", c: "Fri" }], [1, { e: "homework not done", c: "not done" }], [2, { e: "Saturday", c: "Sat" }], [3, { e: "Friday, done", c: "Fri and done" }], [4, { e: "Saturday or Sunday", c: "Sat, Sun" }], [5, { e: "Monday to Thursday", c: "Mon" }], [6, { e: "all the rest", c: "the last line" }]] },
    ],
    fix(inp) { inp.theo = [...new Set(inp.theo.map(Number))].sort((a, b) => a - b); return inp; },
    check: inp => inp.theo.length < 2 ? "Choose at least two for Theo." : "",
    tries: [
      { n: { e: "The homework note hangs at the top", c: "The homework line comes first" }, inp: { order: "1023456", theo: [0, 2, 3] } },
      { n: { e: "\"Homework? We know that!\"", c: "Delete the homework line too" }, inp: { order: "0123456", theo: [1, 3, 6] } },
      { n: { e: "Theo is lucky", c: "Theo is lucky" }, inp: { order: "4013526", theo: [2, 3] } },
    ],
    random(r) {
      const order = ["0123456", "1023456", "4013526", "5103426"][Math.floor(r() * 4)], door = [...order].map(Number); let theo;
      for (let i = 0; i < 6; i++) { const L = [0, 1, 2, 3, 4, 5, 6], n = 3 + Math.floor(r() * 2); theo = []; while (theo.length < n) theo.push(L.splice(Math.floor(r() * L.length), 1)[0]); if (changed(door.filter(x => !theo.includes(x)), door).length || r() < .2) break; }
      return { order, theo: theo.sort((a, b) => a - b) };
    },
    hint: { e: "Take off one note, then ask all eight. If every answer is the same, you get a new photo and go on from there.", c: "Delete one line, then run the test. If every answer is the same, you commit and go on from there." },
    code,
    run(inp, add) {
      const old = orderOf(inp), theo = old.filter(id => inp.theo.includes(id)), q = id => `"${NOTE[id].e}"`, l = id => `line ${at(inp, id)}`;
      const s = { good: old.slice(), now: old.slice(), listed: false, seen: false, wrong: [], hot: null, log: [], best: 0, pair: false };
      add([], s, "Read from the top: the first note that fits is the answer. Over the years, somebody has added a new note for every new case.", "The lines are tried from the top, and the first one that fits returns the answer. Over the years, somebody has added a new line for every new case.");
      // one question in detail: where the notes say something that people don't expect
      const odd = CASES.filter(c => !c[1]).sort((a, b) => (answer(old, b) > 0) - (answer(old, a) > 0) || (b[0] === "Fri") - (a[0] === "Fri")).find(c => old.some(id => id !== first(old, c) && fits(id, c) && NOTE[id].a !== answer(old, c))), id = first(old, odd), n = answer(old, odd), rival = old.find(x => fits(x, odd) && NOTE[x].a !== n), other = NOTE[rival].a, sis = odd[0] === "Fri";
      s.hot = [ck(odd), id]; s.show = [ck(odd)];
      add([AT.init, AT.each, AT.put, ...old.slice(0, old.indexOf(id) + 1).map(x => AT.h + at(inp, x))], s,
        n ? `${q(id)} hangs higher than the note about homework, so it's ${hrs(n)}. ${sis ? "That looks like a mistake, but your sister counts on it: she does that homework on Sunday." : "That looks odd, but somebody may count on it."}` : `It's 0 hours: ${q(id)} hangs higher than the note about ${sis ? "Friday" : "the weekend"}, so it's the first one that fits.`,
        n ? `${cap(l(id))} comes before the line about homework, so ${call(odd)} is ${co(String(n))}. That looks like a mistake, but somebody may count on it.` : `${cap(l(id))} comes before the line about ${sis ? "Friday" : "the weekend"}, so ${call(odd)} is ${co("0")}.`,
        { q: { e: `It's ${odd[0] === "Mon" ? "Monday" : HOW[odd[0]]}, and ${sis ? "your sister hasn't done her homework" : "your homework isn't done"}. What does the door say?`, c: `What does ${call(odd)} return?` }, opts: [{ e: hrs(Math.min(n, other)), c: String(Math.min(n, other)) }, { e: hrs(Math.max(n, other)), c: String(Math.max(n, other)) }, { e: "Nothing: two notes disagree", c: "An error: two lines disagree" }], a: n < other ? 0 : 1,
          why: { e: `${q(id)} and ${q(rival)} both fit, and they disagree. ${q(id)} hangs higher, so it's read first, and nobody reads on.`, c: `${cap(l(id))} and ${l(rival)} both fit, and they disagree. But ${l(id)} comes first, and ${co("return")} ends the function there.` } });
      Object.assign(s, { listed: true, hot: null, show: null });
      add([AT.each, AT.ret], s, "Before anybody touches the door, you ask all eight questions and write a list of the answers, the odd ones too. Then you take a photo of the door.", "Before anybody touches the code, you call the function for all eight cases and record what it returns, odd answers too. These are the answers that your characterisation test expects. Then you commit.");
      // Theo takes several off in one go, each with a good reason
      theo.forEach((id, i) => {
        const twin = s.now.find(x => x !== id && NOTE[x].a === NOTE[id].a && NOTE[x].d.some(d => NOTE[id].d.includes(d))), unused = !CASES.some(c => first(old, c) === id), start = i ? ["And", "And", "Theo takes off", "And"][i % 4] : "Theo takes off", go = i ? i % 4 === 2 ? "Theo deletes" : "And" : "Theo deletes";
        const why = twin !== undefined ? [`${q(twin)} says the same, he thinks.`, `${cap(l(twin))} returns the same, he thinks.`] : unused ? [id === old[6] ? "Nobody has ever had to read down that far." : "A note further up has always come first.", id === old[6] ? "No call has ever got down that far." : "A line further up has always come first."] : NOTE[id].a === 0 ? ["Everybody knows that anyway, he thinks.", "Everybody knows that anyway, he thinks."] : ["It only makes the door full, he thinks.", "It only makes the function long, he thinks."];
        const D = changed(old.filter(x => x !== id), old), c = D[0], door = old.filter(x => x !== id), next = c && first(door, c);
        const Q = i ? null : { q: { e: `Theo wants to take off ${q(id)}, and only that one for now. Will all eight answers stay the same?`, c: `Theo wants to delete ${l(id)}, and only that one for now. Will all eight answers stay the same?` }, opts: [{ e: "Yes, all eight will stay the same", c: "Yes, all eight will stay the same" }, { e: "No, at least one will be different", c: "No, at least one will be different" }], a: D.length ? 1 : 0,
          why: D.length ? next === undefined ? { e: `${when(c)}: no other note fits, so nobody would know the answer.`, c: `For ${call(c)}, no other line fits. The function would return ${co("None")}.` } : { e: `${when(c)}: the first note that fits would now be ${q(next)}. That makes ${hrs(NOTE[next].a)} instead of ${NOTE[id].a}.`, c: `For ${call(c)}, ${l(next)} would now be the first one that fits. So it returns ${NOTE[next].a} instead of ${NOTE[id].a}.` }
            : unused ? { e: "It has never been the first note that fits, so it has never had a say.", c: "It has never been the first line that fits, so no call has ever got its answer there." } : { e: "Wherever it was the first note that fits, a note further down gives the same answer.", c: "Wherever it was the first line that fits, a line further down returns the same." } };
        s.now = s.now.filter(x => x !== id); add([], s, `${start} ${q(id)}. ${why[0]}`, `${go} ${l(id)}. ${why[1]}`, Q);
      });
      const k = theo.length, W = changed(s.now, old), turn = ["Nobody knows which ones those are, because nobody asked in between.", "Nobody knows which ones those are, because nobody ran the test in between."];
      ask(s, inp, add, true);
      if (W.length) {
        const ok = theo.filter(id => !changed(old.filter(x => x !== id), old).length).length, free = !ok || k === 2 && ok === 2 ? "" : ok === 1 ? ", the harmless one too" : ", the harmless ones too";
        Object.assign(s, { now: s.good.slice(), seen: false, wrong: [] });
        add([], s, ...twoOf([`The quickest way out is the photo: ${k === 2 ? "both" : `all ${NUM[k]}`} notes go back up${free}.${free ? "" : " One note at a time would have been safer."}`, `The quickest way out is the last commit: ${k === 2 ? "both" : `all ${NUM[k]}`} lines come back${free}.${free ? "" : " One line at a time would have been safer."}`], free ? turn : null),
          { q: { e: `${cap(NUM[k])} notes are off, and ${NUM[W.length]} ${W.length === 1 ? "answer is" : "answers are"} different. Can your list tell you which notes to put back?`, c: `${cap(NUM[k])} lines are gone, and ${NUM[W.length]} ${W.length === 1 ? "answer is" : "answers are"} different. Can the test tell you which lines to put back?` },
            opts: [{ e: "No: it only shows what is different, not why", c: "No: it only shows what is different, not why" }, { e: `Yes: ${W.length === 1 ? "one wrong answer, so one note" : "each wrong answer belongs to one note"}`, c: `Yes: ${W.length === 1 ? "one wrong answer, so one line" : "each wrong answer belongs to one line"}` }], a: 0,
            why: { e: "One note can change several answers, and two notes can change one answer together. With only one note off, you would know at once.", c: "One line can change several answers, and two lines can change one answer together. With only one line gone, you would know at once." } });
      } else add([], s, ...["If an answer had been different, nobody would have known which note did it.", "If an answer had been different, nobody would have known which line did it."]);
      return null;
    },
    acts: s => { const dirty = !same(s.now, s.good); return [{ k: "ask", n: { e: "Ask all eight", c: "Run the test" }, ic: "checks", off: !dirty || s.seen }, { k: "back", n: { e: "Back to the photo", c: "Back to last commit" }, ic: "reset", off: !dirty }]; },
    act(s, key, add, inp) {
      const old = orderOf(inp), dirty = !same(s.now, s.good);
      if (key === "ask") return dirty ? ask(s, inp, add) : add([], s, "The door still looks like your photo, so there's nothing to ask. Take off a note first.", "Nothing has changed since the last commit, so there's nothing to test. Delete a line first.");
      if (key === "back") {
        const n = s.good.length - s.now.length; Object.assign(s, { now: s.good.slice(), seen: false, wrong: [], hot: null });
        return n ? add([], s, n === 1 ? "The door looks like your photo again. You have lost one small step, nothing more." : `${n === 2 ? "Both" : `All ${NUM[n]}`} notes hang there again, as on your photo. If ${n === 2 ? "one" : "some"} of them ${n === 2 ? "was" : "were"} harmless, you have to take ${n === 2 ? "it" : "them"} off once more.`, n === 1 ? "The function is as it was at the last commit. You have lost one small step, nothing more." : `${n === 2 ? "Both" : `All ${NUM[n]}`} lines are there again, as at the last commit. If ${n === 2 ? "one" : "some"} of them ${n === 2 ? "was" : "were"} harmless, you have to delete ${n === 2 ? "it" : "them"} once more.`)
          : add([], s, "The door already looks like your photo.", "The function is already as it was at the last commit.");
      }
      const id = +key.slice(1), on = s.now.includes(id), q = `"${NOTE[id].e}"`, l = `line ${at(inp, id)}`; if (!s.good.includes(id)) return;
      s.now = old.filter(x => s.good.includes(x) && (x === id ? !on : s.now.includes(x))); Object.assign(s, { seen: false, wrong: [], hot: null }); const n = s.good.length - s.now.length;
      add([], s, on ? `You take off ${q}. ${n === 1 ? "The door doesn't show you if an answer has changed. You have to ask." : `That's ${NUM[n]} notes since the photo. If an answer is different now, it could be ${n === 2 ? "either" : "any"} of them.`}` : `You put ${q} back in its place. ${n ? `${cap(NUM[n])} ${n === 1 ? "note is" : "notes are"} still off.` : "The door looks like your photo again."}`,
        on ? `You delete ${l}. ${n === 1 ? "The code doesn't show you if an answer has changed. You have to run the test." : `That's ${NUM[n]} lines since the last commit. If an answer is different now, it could be ${n === 2 ? "either" : "any"} of them.`}` : `You put ${l} back in its place. ${n ? `${cap(NUM[n])} ${n === 1 ? "line is" : "lines are"} still gone.` : "The function is as it was at the last commit."}`);
    },
    tap: key => ({ act: key }),
    draw(s, { inp, code: C }) {
      const old = orderOf(inp), nodes = [], edges = [], bw = C ? 232 : 216, x0 = C ? 139 : 120, gone = C ? 103 : 130, dot = (k, x, y) => nodes.push({ k, x, y, hide: true });
      const text = (k, x, y, v, cls) => { dot(k + "a", x, y); dot(k + "b", x, y); edges.push({ k, a: k + "a", b: k + "b", v, cls }); }, line = (k, x, y, X, Y) => { dot(k + "a", x, y); dot(k + "b", X, Y); edges.push({ k, a: k + "a", b: k + "b" }); };
      // the door behind the notes, with its handle
      if (!C) { line("d1", 3, 1, 247, 1); line("d2", 247, 1, 247, 263); line("d3", 247, 263, 3, 263); line("d4", 3, 263, 3, 1); nodes.push({ k: "knob", r: 5, x: 238, y: 132, v: "", cls: "seen" }); }
      s.good.forEach(id => { const on = s.now.includes(id), i = C ? old.indexOf(id) : s.good.indexOf(id), y = 21 + i * 37, hot = s.hot && s.hot[1] === id, passed = s.hot && old.indexOf(s.hot[1]) > old.indexOf(id); if (C) text("n" + id + "n", 10, y, String(at(inp, id))); nodes.push({ k: "n" + id, box: true, bw, x: x0 + (on ? 0 : gone), y, v: C ? NOTE[id].c : NOTE[id].e, cls: !on ? "wait" : hot ? "on" : passed ? "seen" : "", tap: "n" + id, lbl: C ? `Line ${at(inp, id)}, ${NOTE[id].c}: ${on ? "delete it" : "put it back"}` : `${NOTE[id].e}: ${on ? "take it off" : "put it back"}` }); });
      const Y = 284, X = d => 126 + DAYS.indexOf(d) * 65; text("what", 42, Y, C ? "done" : "homework"); DAYS.forEach(d => text("h" + d, X(d), Y, C ? `"${d}"` : d === "Mon" ? "Mon-Thu" : d)); text("yes", 42, Y + 29, C ? "True" : "done"); text("no", 42, Y + 68, C ? "False" : "not done");
      CASES.forEach(c => { const k = ck(c), o = answer(old, c), bad = s.wrong.includes(k), n = answer(s.now, c), h = C ? "" : " h", known = s.listed || s.show && s.show.includes(k); nodes.push({ k: "c" + k, box: true, bw: 62, x: X(c[0]), y: Y + (c[1] ? 29 : 68), v: !known ? "?" : bad ? `${o} → ${n === null ? C ? "None" : "?" : n + h}` : o + h, cls: bad ? "bad" : s.hot && s.hot[0] === k ? "on" : s.seen ? "ok" : "" }); });
      return [{ t: "graph", h: 372, nodes, edges, cap: C ? "The function, and what it returned before" : "The door, and your list: how many hours?", can: C ? "Press a line to delete it or put it back" : "Press a note to take it off or put it back" },
        { t: "vars", more: true, items: C ? [["lines at the last commit", s.good.length], ["deleted since then", s.good.length - s.now.length], ["test runs", s.log.length]] : [["notes on the photo", s.good.length], ["taken off since then", s.good.length - s.now.length], ["times you asked", s.log.length]] }];
    },
    goals: [
      { n: { e: "Get down to four notes, with all eight answers as before", c: "Get down to four lines, with all eight answers as before" }, hint: { e: "Go on from a new photo each time. Which note says what another one says anyway?", c: "Go on from a new commit each time. Which line returns what another one returns anyway?" }, how: { e: "It takes off \"Saturday\", \"Friday, homework done\" and \"All the rest\", and asks all eight after each one. Another note always gives the same answer, so four are enough.", c: "It deletes the lines for Saturday, for Friday with homework done and the last one, and runs the test after each. Another line always returns the same, so four are enough." }, ok: x => x.acts.length > 0 && x.s.good.length <= 4, by: { acts: ["n2", "ask", "n3", "ask", "n6", "ask"] } },
      { n: { e: "Take off three notes, ask only once, and no answer is different", c: "Delete three lines, run the test only once, and no answer is different" }, hint: { e: "Choose three notes that don't need each other. Which note would answer instead of each one?", c: "Choose three lines that don't need each other. Which line would answer instead of each one?" }, how: { e: "It takes off \"Saturday\", \"Friday, homework done\" and \"Monday to Thursday\". For each of them, a note that stays on the door says the same. So no answer changes.", c: "It deletes the lines for Saturday, for Friday with homework done and for Monday. For each of them, a line that stays returns the same. So no result changes." }, ok: x => x.acts.length > 0 && x.s.best >= 3, by: { acts: ["n2", "n3", "n5", "ask"] } },
      { n: { e: "Find two notes that could each go on their own, but not both together", c: "Find two lines that could each go on their own, but not both together" }, hint: { e: "Look for two notes that stand in for each other. Who gets no answer when both are gone?", c: "Look for two lines that stand in for each other. Which call gets no answer without both?" }, how: { e: "\"Monday to Thursday\" and \"All the rest\" both say 1 hour. If one goes, the other one answers. If both go, nothing is left for Monday.", c: "The line for Monday and the last line both return 1. If one goes, the other one answers. If both go, hours(\"Mon\", True) returns None." }, ok: x => x.acts.length > 0 && x.s.pair, by: { acts: ["n5", "n6", "ask"] } },
    ],
    think: ["Before you touch anything, write down <b>what it answers today</b>, the odd answers too. You don't have to understand them. You only have to notice when one of them changes.", "Make one small change, then check. If every answer is the same, save it and go on. If not, go back: you lose one small step.", "Two changes can each be harmless and still do harm together. So check after every change, not only after those that look dangerous.", "Perhaps an odd answer really is a mistake. Then change it afterwards, on purpose and in a step of its own, so that everybody can see what is new."],
    life: ["Behind the television is a knot of cables. Pull out one plug and see what goes dark. Pull out five, and you search all evening.", "You want to make a recipe simpler. Leave out one thing at a time, or you never find out which one you miss.", "Before you take a bike apart, take a photo. It shows you how it was when it still worked."],
    map: [["The notes on the door", "The lines of the old function <code>hours</code>"], ["The first note that fits is the answer", "The first condition that is true returns"], ["Your list of all eight answers", "<code>record</code>: what a characterisation test expects"], ["Ask all eight questions again", "<code>check</code>: run the test"], ["Every answer is the same: a new photo", "Commit"], ["Back to the photo", "Go back to the last commit"], ["Two hours on a Friday, homework not done", "A quirk that some caller may count on"]],
    limit: "Here there are only eight possible questions, so your list is complete. A real function often has far more inputs than you can try, so you record the ones that matter. The program doesn't really delete a line either: <code>kept</code> holds the numbers of the lines that still count. And tidying up doesn't always mean less: better names or a new function can make code longer, and still easier to read.",
    pre: `def play(acts, all_lines):
    old = record(all_lines)
    good, now, log = all_lines, all_lines, []
    for a in acts:
        if a == "ask":
            if now == good: continue
            before, good = good, tidy(good, good - now, old)
            log.append([list(case) for case in check(now, old)])
        elif a == "back":
            now = good
        else:
            now = now ^ {a} if a in good else now
    return [log, sorted(good), sorted(now)]`,
    py(inp, acts) {
      const old = orderOf(inp), theo = old.filter(id => inp.theo.includes(id)), W = changed(old.filter(x => !theo.includes(x)), old), L = [...theo.map(id => at(inp, id)), "ask", ...(W.length ? ["back"] : []), ...acts.map(a => a[0] === "n" ? at(inp, +a.slice(1)) : a)];
      return `play([${L.map(a => typeof a === "number" ? a : `"${a}"`).join(", ")}], {1, 2, 3, 4, 5, 6, 7})`;
    },
    out: R => { const s = R.steps[R.steps.length - 1].s, n = id => at(R.inp, id); return [s.log, s.good.map(n).sort((a, b) => a - b), s.now.map(n).sort((a, b) => a - b)]; },
  });
})();
// ==== swe.designdoc ====
// A design doc as a cheap place for mistakes: a reader who knows about one can only object to what the page says, on paper that costs a new line, and later everything that was built on top of it.
(() => {
  const co = t => `<code>${t}</code>`, NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], num = n => NUM[n] || String(n), cap = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const days = n => `${n} ${n === 1 ? "day" : "days"}`, sum = L => L.reduce((a, b) => a + b, 0);
  const two = (...P) => [0, 1].map(v => P.filter(Boolean).map(x => x[v]).filter(Boolean).join(" "));
  // what is built, from the bottom to the top. Every text is a pair: [everyday, code]
  const PART = {
    events: { d: 3, n: ["the frame", "the events"], s: ["frame", "events"], line: ["frame: 3 metres long", "events: own queue"], fix: ["frame: 2 metres long", "events: the event bus"], miss: ["how long the boat will be", "where the events come from"], was: ["how long the boat would be", "where the events came from"], on: ["the frame", "it"],
      up: ["you build the frame, 3 metres long. Everything else will sit on it.", "the events, from a queue of your own. Everything else is built on them."], fixed: ["the frame, only 2 metres long. Everything else will sit on it.", "the events, straight from the event bus. Everything else is built on them."], saved: ["Not one piece of wood is cut yet.", "Not one line of code exists yet."], bad: ["The boat is a metre too long", "Your own queue has to go"] },
    storage: { d: 2, n: ["the planks", "the storage"], s: ["planks", "storage"], line: ["planks: wood glue", "storage: plain text"], fix: ["planks: boat glue", "storage: encrypted"], miss: ["which glue you take", "how the phone numbers are stored"], was: ["which glue you wanted to take", "how the phone numbers were stored"], on: ["them", "the storage"],
      up: ["the planks go onto the frame, with wood glue.", "the storage, with the phone numbers as plain text."], fixed: ["the planks go onto the frame, with boat glue.", "the storage, with encrypted phone numbers."], saved: ["Not one plank is glued yet.", "Not one table exists yet."], bad: ["The planks need another glue", "The phone numbers have to be encrypted"] },
    sending: { d: 1, n: ["the engine", "the sending"], s: ["engine", "sending"], line: ["engine: a small one", "sending: at every event"], fix: ["oars, no engine", "sending: once a day"], miss: ["that you want an engine", "when a message goes out"], was: ["that you wanted an engine", "when a message went out"], on: ["it", "the sending"],
      up: ["the engine goes in. Nobody has said anything against it.", "the sending, one message for every event. Nobody has said anything against it."], fixed: ["oars instead of an engine.", "the sending, one message a day."], saved: ["Nobody has bought an engine yet.", "Nobody has built the sending yet."], bad: ["The engine has to go", "One message for every event is too much"] },
    screen: { d: 1, n: ["the paint", "the screen"], s: ["paint", "screen"], line: ["paint: blue", "screen: settings"], up: ["the paint.", "the screen for the settings."] },
  };
  const PARTS = Object.keys(PART);
  // who can read the page, and the one thing that only they know
  const WHO = {
    teammate: { n: ["Ben", "a teammate"], v: ["Ben", "teammate"], sub: ["friend", "your team"], pic: ["child", "laptop"], says: ["Great! I can't wait!", "Looks good to me!"], more: ["a flag", "a dark mode"] },
    security: { n: ["Olga", "the security team"], v: ["Olga", "security"], sub: ["carpenter", "team"], pic: ["woman", "shield"], part: "storage", knew: ["about the glue", "the rules for phone numbers"], says: ["This glue gets soft in water. Take boat glue.", "Nobody here may store phone numbers as plain text. Encrypt them."], more: ["a bench", "a weekly report"] },
    data: { n: ["Grandma", "the data team"], v: ["Grandma", "data"], sub: ["her cellar", "team"], pic: ["oldwoman", "database"], part: "events", knew: ["the bend in her stairs", "about the event bus"], says: ["Nothing longer than 2 metres gets round the bend in my stairs.", "There's an event bus already. We can't look after a second queue."], more: ["cushions", "statistics"] },
    product: { n: ["Sam", "the product manager"], v: ["Sam", "product"], sub: ["lake guard", "manager"], pic: ["man", "person"], part: "sending", knew: ["the rules of the lake", "what people want"], says: ["Engines aren't allowed on our lake. Take oars.", "People want one message a day, not one for every event."], more: ["a lamp", "a pause button"] },
  };
  const READERS = Object.keys(WHO), WRONG = READERS.map(w => WHO[w].part).filter(Boolean), knower = p => READERS.find(w => WHO[w].part === p);
  const cost = L => sum(L.map(p => PART[p] ? PART[p].d : 1)), from = (L, wrong) => L.findIndex(p => wrong.includes(p)), again = (L, wrong) => { const i = from(L, wrong); return i < 0 ? 0 : cost(L.slice(i)); };
  const facts = inp => {
    const read = READERS.filter(w => inp.read.includes(w)), found = read.map(w => WHO[w].part).filter(p => p && inp.page.includes(p)), extras = inp.page.includes("goals") ? [] : read, left = PARTS.filter(p => WRONG.includes(p) && !found.includes(p));
    const paper = inp.page.length || read.length ? 1 : 0, early = again(PARTS.slice(0, inp.stands), found), late = again([...PARTS, ...extras], left);
    return { read, found, extras, left, paper, early, late, plan: paper + cost(PARTS), twice: early + late, total: paper + cost(PARTS) + extras.length + early + late };
  };
  const ALL = [...PARTS, "goals"], START = { page: ALL, read: ["teammate", "security"], stands: 0 };
  const code = `DAYS = {"events": 3, "storage": 2, "sending": 1, "screen": 1}
KNOWS = {"security": "storage", "data": "events",
         "product": "sending"}    # who sees which mistake

def review(doc, readers):
    found, extras = [], []
    for who in readers:
        if KNOWS.get(who) in doc:
            found.append(KNOWS[who])
        if "non-goals" not in doc:
            extras.append("a wish of " + who)
    return found, extras

def again(built, wrong):
    for i, part in enumerate(built):
        if part in wrong:     # and all that is built on it
            return sum(DAYS.get(p, 1) for p in built[i:])
    return 0

def project(doc, readers, stands=0):
    days = 1 if doc or readers else 0
    found, extras = review(doc, readers)
    twice = again(list(DAYS)[:stands], found)
    parts = list(DAYS) + extras
    days += sum(DAYS.get(p, 1) for p in parts)
    missed = [p for p in KNOWS.values() if p not in found]
    twice += again(parts, missed)
    return days + twice, twice`;
  const LINES = code.split("\n"), ln = t => LINES.findIndex(x => x.includes(t)) + 1;
  const AT = { paper: ln("days = 1 if"), rev: ln("found, extras = review"), init: ln("found, extras = []"), who: ln("for who in"), knows: ln("if KNOWS.get"), found: ln("found.append"), goals: ln('if "non-goals"'), more: ln("extras.append"), early: ln("twice = again"), parts: ln("parts = list"), days: ln("days += sum"), missed: ln("missed = ["), late: ln("twice += again"), loop: ln("for i, part"), wrong: ln("if part in wrong"), sum: ln("return sum"), zero: ln("return 0"), out: ln("return days") };

  PLAY({
    id: "swe.designdoc",
    name: { e: "Your boat is finished. Why can't it leave the cellar?", c: "The service is finished. Why can't it go live?" },
    aim: { e: "See why you write a plan down and show it to others before you build.", c: "See what a design doc has to say, who should read it, and when." },
    link: { e: "The boat is a service, and the page is its design doc. Olga, Grandma and Sam are people from other teams, and \"what you leave out\" is called non-goals.", c: "A design doc says what you will build, how, and what you won't do (non-goals). Others read it and object before there is any code." },
    story: { e: "You want to build a small boat in Grandma's cellar. You can write a page about it first, and show it to a few people.", c: "You want to build a service that sends notifications. You can write a design doc first, and let a few people read it." },
    task: { e: "Find out what a mistake costs on paper, and what it costs in the finished boat.", c: "Find out what a mistake costs in the doc, and what it costs at the launch review." },
    press: { e: "Press a line to put it on the page or leave it out. Press a person to show them the page.", c: "Press a line to put it into the doc or leave it out. Press a person to let them read it." },
    watch: { e: "Who knows about which mistake, and what does it cost on the day when they say it?", c: "Who knows about which mistake, and what does it cost on the day when they say it?" },
    got: inp => {
      const F = facts(inp), p = F.left[0], w = p && WHO[knower(p)], n = again([...PARTS, ...F.extras], F.left);
      if (F.early > F.late) { const q = PARTS.slice(0, inp.stands).find(x => F.found.includes(x)), k = WHO[knower(q)]; return { e: `${k.n[0]}'s sentence is the same on any day. Before you build, it costs one new line. When ${PART[q].n[0]} ${q === "storage" ? "are" : "is"} there already, everything from there up is built again.`, c: `The objection of ${k.n[1]} is the same on any day. Before you build, it costs one new line. When ${PART[q].n[1]} ${q === "events" ? "are" : "is"} built already, everything from there up is done again.` }; }
      if (p) return inp.read.includes(knower(p)) ? { e: `${w.n[0]} read your page, but it didn't say ${PART[p].was[0]}. A reader can only object to what the page says. In the finished boat, the same sentence costs ${days(n)}.`, c: `${cap(w.n[1])} read your doc, but it didn't say ${PART[p].was[1]}. A reader can only object to what the doc says. At the launch review, the same sentence costs ${days(n)}.` }
        : { e: `From the start, ${w.n[0]} knew ${w.knew[0]}, but nobody had asked. On paper, that sentence costs one new line. In the finished boat, it costs ${days(n)}.`, c: `From the start, ${w.n[1]} knew ${w.knew[1]}, but nobody had asked. In the doc, the objection costs one new line. At the launch review, it costs ${days(n)}.` };
      return F.extras.length ? { e: "Every mistake was found on the page. But the page didn't say what you leave out this time, so every reader's wish went in, and nobody had decided that.", c: "Every mistake was found in the doc. But without non-goals, every reader's wish went in, and nobody had decided that." }
        : { e: "The people who know about the mistakes read the page before you started. So each mistake cost one new line, and nothing was built twice.", c: "The people who know about the mistakes read the doc before you started. So each mistake cost one new line, and nothing was built twice." };
    },
    quiz: { q: { e: "You plan a class party and want to show your plan to a few people first. What has to be on the page?", c: "You write a design doc for a new service. What has to be in it?" },
      opts: [{ e: "The songs and the games", c: "The names of the helper functions" }, { e: "The day and the place", c: "The public API and the tables" }, { e: "Everything, as exactly as possible", c: "Everything, as exactly as possible" }], a: 1,
      why: { e: "Everybody else plans with the day and the place, and you can't change them the evening before. A song can still be changed during the party. And a page with everything on it is hardly ever read to the end.", c: "Others will rely on the API and the tables, so they're hard to change later. You can rename a helper function any day without asking. And a doc with everything in it is hardly ever read to the end." } },
    start: START,
    turn: { inp: { page: ALL, read: ["data", "product"], stands: 0 }, e: "This time, Grandma and Sam read the page, and Olga doesn't. How much has to be built twice?", c: "This time, the data team and the product manager read the doc. How much has to be built twice?" },
    keep: true,
    inputs: [
      { k: "page", n: { e: "On the page", c: "In the doc" }, t: "many", opts: [["events", { e: "how long", c: "events" }], ["storage", { e: "which glue", c: "storage" }], ["sending", { e: "engine", c: "sending" }], ["screen", { e: "colour", c: "screen" }], ["goals", { e: "what you leave out", c: "non-goals" }]] },
      { k: "read", n: { e: "Who reads it", c: "Who reads it" }, t: "many", opts: READERS.map(w => [w, { e: WHO[w].n[0], c: WHO[w].v[1] }]) },
      { k: "stands", n: { e: "Parts that stand when you ask", c: "Parts built when you ask" }, t: "range", min: 0, max: 4 },
    ],
    fix(inp) { inp.page = ALL.filter(p => inp.page.includes(p)); inp.read = READERS.filter(w => inp.read.includes(w)); return inp; },
    tries: [
      { n: { e: "Start at once, without a page", c: "Start at once, without a doc" }, inp: { page: [], read: [], stands: 0 } },
      { n: { e: "Ask everybody when it's finished", c: "Ask everybody when it's finished" }, inp: { page: ALL, read: READERS, stands: 4 } },
      { n: { e: "Don't say what you leave out", c: "Leave out the non-goals" }, inp: { page: PARTS, read: READERS, stands: 0 } },
    ],
    random(r) { const some = (L, p) => L.filter(() => r() < p), page = some(ALL, .75), read = some(READERS, .6); return { page, read, stands: r() < .6 ? 0 : Math.floor(r() * 5) }; },
    hint: { e: "Ask yourself for each line on the page: who knows something about this that I don't?", c: "Ask yourself for each line in the doc: who knows something about this that I don't?" },
    code,
    run(inp, add) {
      const F = facts(inp), { read, found, extras, left } = F, all = [...PARTS, ...extras], k = inp.stands, told = {};
      const s = { day: [], up: {}, fixed: [], done: [], now: null, talk: null, head: null };
      const once = (key, ...t) => told[key] ? null : (told[key] = 1, t), spend = (n, twice) => { const a = s.day.length + 1, b = a + n - 1; for (let i = 0; i < n; i++) s.day.push(twice ? 1 : 0); return a === b ? `Day ${a}` : b === a + 1 ? `Days ${a} and ${b}` : `Days ${a} to ${b}`; };
      const build = p => { for (const x in s.up) if (s.up[x] === "now") s.up[x] = "up"; const x = PART[p], fixed = s.fixed.includes(p), t = spend(x.d); s.up[p] = "now"; const end = p === "screen" && !extras.length; add(p === PARTS[k] ? [AT.parts] : [], s, ...two([`${t}: ${(fixed ? x.fixed : x.up)[0]}`, `${t}: ${(fixed ? x.fixed : x.up)[1]}`], end && ["The boat is finished.", "The service is finished."])); };
      // the lowest wrong part has to go, and everything that came after it. now: is it built again at once?
      const redo = (L, wrong, lines, now) => {
        const i = from(L, wrong), p = L[i], P = PART[p], own = P.d, n = cost(L.slice(i)), above = L.slice(i + 1), ex = above.filter(x => !PART[x]).length, on = [0, 1].map(v => and([...above.filter(x => PART[x]).map(x => PART[x].n[v]), ...(ex ? [ex === 1 ? "the extra" : "the extras"] : [])]));
        const many = above.length > 1, t = now ? spend(n, true) : ""; L.slice(i).forEach((x, j) => { s.up[PART[x] ? x : "extras"] = now ? "new" : j ? "off" : "bad"; });
        const end = now ? [0, 1].map(() => `${t}: you ${above.length ? "build all of that again" : "do that part again"}.`) : [`So all of that comes off, and ${days(n)} of work ${n === 1 ? "is" : "are"} lost.`, `So all of that has to be built again, and ${days(n)} of work ${n === 1 ? "is" : "are"} lost.`];
        add(lines, s, ...two(above.length ? [`${P.bad[0]}, and ${on[0]} came on top of ${P.on[0]}.`, `${P.bad[1]}, and ${on[1]} ${many ? "are" : "is"} built on ${P.on[1]}.`] : [`${P.bad[0]}, and nothing is on top of ${P.on[0]} yet.`, `${P.bad[1]}, and nothing is built on top yet.`], end),
          above.length ? { q: { e: `${P.bad[0]}. How many days of work have to be done again?`, c: `${P.bad[1]}. How many days of work have to be done again?` }, opts: [{ e: `${days(own)}: ${P.n[0]}, and nothing else`, c: `${days(own)}: ${P.n[1]}, and nothing else` }, { e: `${days(n)}: ${P.n[0]} and what came after`, c: `${days(n)}: ${P.n[1]} and what came after` }], a: 1,
            why: { e: `You can't change ${P.n[0]} alone: ${on[0]} came on top of ${p === "storage" ? "them" : "it"}, and ${many || above[0] === "storage" ? "have" : "has"} to come off first.`, c: `You can't change ${P.n[1]} alone: ${on[1]} ${many ? "are" : "is"} built on ${p === "events" ? "them" : "it"}.` } } : null);
      };

      // day 1: a page, or not
      const start = [`You plan seven days: the frame, then the planks on it, then the engine and the paint.`, `You plan seven days: the events, the storage, the sending and the screen, each built on the one before it.`];
      if (!k && F.paper) spend(1);
      add(k ? [] : [AT.paper, AT.rev], s, ...two(start, !F.paper ? ["You start at once, without a page.", "You start at once, without a design doc."] : k ? ["You start at once: the page can wait, you think.", "You start at once: the doc can wait, you think."] : !inp.page.length ? ["Your page only says that you want to build a boat. It costs a day.", "Your doc only says that you want to build a service. It costs a day."] : ["First you write a page about it. That takes a day.", "First you write a design doc of one page. That takes a day."]));
      PARTS.slice(0, k).forEach(build);
      if (k && F.paper) { const t = spend(1); add([AT.paper, AT.rev], s, `${t}: now you write your page${read.length ? " and show it" : ", but nobody reads it"}.`, `${t}: now you write your doc${read.length ? " and send it round" : ", but nobody reads it"}.`); }
      if (!k && F.paper && !read.length) add([AT.init], s, "You put the page into a drawer. Nobody reads it, so nobody can tell you anything.", "You save the doc in a folder. Nobody reads it, so nobody can object to anything.");

      // each reader: a mistake is found when the page says it and the reader knows about it
      read.forEach((w, i) => {
        const W = WHO[w], p = W.part, on = p && inp.page.includes(p), built = p && PARTS.indexOf(p) < k, wish = extras.includes(w), quote = v => `"${W.says[v]}"`; s.now = w; s.done.push(w); s.talk = p || null; if (on) s.fixed.push(p);
        const what = !p ? [`${W.n[0]} reads the page: ${quote(0)} But ${W.n[0]} knows no more about boats than you do.`, `${cap(W.n[1])} reads the doc: ${quote(1)} But your teammate knows no more about it than you do.`]
          : !on ? [`${W.n[0]} reads the page and nods. It doesn't say ${PART[p].miss[0]}, so ${{ data: "she", security: "she", product: "he" }[w]} can't warn you.`, `${cap(W.n[1])} reads the doc and nods. It doesn't say ${PART[p].miss[1]}, so there's nothing to object to.`]
            : [`${W.n[0]} reads the page: ${quote(0)} ${built ? `But ${PART[p].n[0]} ${p === "storage" ? "are" : "is"} there already, so a new line isn't enough.` : `You change one line. ${PART[p].saved[0]}`}`, `${cap(W.n[1])} reads the doc: ${quote(1)} ${built ? `But ${PART[p].n[1]} ${p === "events" ? "are" : "is"} built already, so a new line isn't enough.` : `You change one line. ${PART[p].saved[1]}`}`];
        const more = wish ? [`"And ${W.more[0]}, please!"`, `"And ${W.more[1]}, please!"`].map((x, v) => x + (told.wish ? " One more day." : [" The page doesn't say what you leave out, so that's one more day.", " The doc has no non-goals, so that's one more day."][v])) : once("no", `And ${W.more[0]}? The page says: not this time.`, `And ${W.more[1]}? The doc says: extras are a non-goal.`);
        if (wish) told.wish = 1;
        const full = p && again(PARTS, [p]);
        const Q = wish && !i ? { q: { e: `The page doesn't say what you leave out this time, and ${num(read.length)} ${read.length === 1 ? "person reads" : "people read"} it. How many days will that cost?`, c: `The doc has no non-goals, and ${num(read.length)} ${read.length === 1 ? "person reads" : "people read"} it. How many days will that cost?` }, opts: [{ e: "None: they only look for mistakes", c: "None: they only look for mistakes" }, { e: `${days(read.length)}: ${read.length === 1 ? "the reader has a wish too" : "everybody has a wish"}`, c: `${days(read.length)}: ${read.length === 1 ? "the reader has a wish too" : "everybody has a wish"}` }], a: 1, why: { e: "Each wish is a good idea and costs only a day. Nobody says no, because the page doesn't. A line like \"not this time\" says it once for all of them.", c: "Each wish is a good idea and costs only a day. Nobody says no, because the doc doesn't. Non-goals say it once for all of them." } }
          : on && !built && once("q") ? { q: { e: `${W.n[0]} reads "${PART[p].line[0]}" and shakes ${w === "product" ? "his" : "her"} head. What does that cost you now?`, c: `${cap(W.n[1])} reads "${PART[p].line[1]}" and objects. What does that cost you now?` }, opts: [{ e: "One new line on the page", c: "One new line in the doc" }, { e: `${cap(num(full))} days of work`, c: `${cap(num(full))} days of work` }, { e: "The whole plan: you start again", c: "The whole plan: you start again" }], a: 0, why: { e: `${PART[p].saved[0]} So there's nothing that has to come off again. The same sentence would cost ${num(full)} days when the boat is finished.`, c: `${PART[p].saved[1]} So there's nothing to build again. The same objection would cost ${num(full)} days when the service is finished.` } } : null;
        add([AT.who, AT.knows, ...(on ? [AT.found] : []), AT.goals, ...(wish ? [AT.more] : [])], s, ...two(what, more), Q);
      });
      s.now = null; s.talk = null;
      if (F.early) redo(PARTS.slice(0, k), found, [AT.early, AT.loop, AT.wrong, AT.sum], true);
      PARTS.slice(k).forEach(build);
      for (const x in s.up) if (s.up[x] === "now") s.up[x] = "up";
      if (extras.length) { const t = spend(extras.length); s.up.extras = "now"; add([AT.days], s, `${t}: ${extras.length === 1 ? "the extra" : "the extras, one day each"}: ${and(extras.map(w => WHO[w].more[0]))}. The boat is finished.`, `${t}: ${extras.length === 1 ? "the extra" : "the extras, one day each"}: ${and(extras.map(w => WHO[w].more[1]))}. The service is finished.`); s.up.extras = "up"; }

      // the last day: whatever nobody has found so far comes out now
      if (left.length) {
        const p = left[0], i = PARTS.indexOf(p), rest = left.slice(1), say = (x, v) => `${v ? cap(WHO[knower(x)].n[1]) : WHO[knower(x)].n[0]}: "${WHO[knower(x)].says[v]}"`;
        s.head = ["still in the cellar", "not live"]; s.now = knower(p); s.talk = p; s.up[p] = "bad";
        add([AT.missed, AT.late, AT.loop, AT.wrong], s, `Everybody comes to carry the boat to the lake. ${say(p, 0)}`, `At the launch review, everybody looks at the service. ${say(p, 1)}`);
        redo(all, left, [AT.sum], false);
        if (rest.length) {
          const own = sum(rest.map(x => PART[x].d)), st = again(all, rest), one = rest.length === 1; s.now = knower(rest[0]); s.talk = rest[0]; rest.forEach(x => { s.up[x] = "bad"; });
          add([], s, `${rest.map(x => say(x, 0)).join(" ")} That costs nothing extra: it has to come off anyway. The mistake furthest down decides.`, `${rest.map(x => say(x, 1)).join(" ")} That costs nothing extra: it has to be built again anyway. The mistake furthest down decides.`,
            { q: { e: `${and(rest.map(x => WHO[knower(x)].n[0]))} ${one ? "has" : "have each"} found a mistake as well: ${and(rest.map(x => ({ storage: "the glue", sending: "the engine" })[x]))}. How many more days does that cost?`, c: `${cap(and(rest.map(x => WHO[knower(x)].n[1])))} ${one ? "has" : "have each"} found a mistake as well, in ${and(rest.map(x => PART[x].n[1]))}. How many more days does that cost?` }, opts: [{ e: "No more days", c: "No more days" }, { e: `${days(own)} more`, c: `${days(own)} more` }, { e: `${days(st)} more`, c: `${days(st)} more` }], a: 0, why: { e: `${cap(PART[p].n[0])} further down ${p === "storage" ? "were" : "was"} wrong, so all of that has to come off anyway. You put ${one ? "both" : "all three"} right in one go.`, c: `${cap(PART[p].n[1])} further down ${p === "events" ? "were" : "was"} wrong, so all of that is built again anyway. You put ${one ? "both" : "all three"} right in one go.` } });
        }
        s.now = null; s.talk = null; s.head = ["on the lake", "live"]; left.forEach(x => s.fixed.push(x)); all.slice(i).forEach(x => { s.up[PART[x] ? x : "extras"] = "new"; }); const t = spend(F.late, true);
        add([AT.out], s, `${t}: you build it again, with ${and(left.map(x => ({ events: "a frame of 2 metres", storage: "boat glue", sending: "oars" })[x]))}. Then the boat is on the lake. You had planned ${F.plan} days.`, `${t}: you build it again, with ${and(left.map(x => ({ events: "the event bus", storage: "encrypted phone numbers", sending: "one message a day" })[x]))}. Then the service is live. You had planned ${F.plan} days.`);
      } else {
        s.head = ["on the lake", "live"]; const n = s.day.length, why = and([F.early ? `${days(F.early)} of work ${F.early === 1 ? "was" : "were"} done twice` : "", extras.length ? `the extras took ${days(extras.length)}` : ""].filter(Boolean));
        add([AT.missed, AT.late, AT.loop, AT.wrong, AT.zero, AT.out], s, ...two([`Day ${n}: the boat gets round the bend in the stairs, the glue holds, and oars are allowed.`, `Day ${n}: the launch review finds nothing new, and the service goes live.`],
          why ? [`You had planned ${F.plan} days, but ${why}.`, `You had planned ${F.plan} days, but ${why}.`] : ["That's the day you had planned.", "That's the day you had planned."]));
      }
      return [s.day.length, sum(s.day)];
    },
    draw(s, { inp, code: C }) {
      const v = C ? 1 : 0, F = facts(inp), nodes = [], edges = [], dot = (k, x, y) => nodes.push({ k, x, y, hide: true }), text = (k, x, y, t) => { dot(k + "a", x, y); dot(k + "b", x, y); edges.push({ k, a: k + "a", b: k + "b", v: t }); };
      READERS.forEach((w, i) => { const W = WHO[w], on = inp.read.includes(w); nodes.push({ k: w, pic: W.pic[v], pw: 38, x: 48 + i * 88, y: 22, v: W.v[v], sub: W.sub[v], cls: s.now === w ? "on" : on ? "seen" : "wait", tap: "r-" + w, lbl: C ? `${W.n[1]}: ${on ? "don't send them the doc" : "let them read the doc"}` : `${W.n[0]}: ${on ? "don't show the page" : "show the page"}` }); });
      const Y = i => 268 - i * 37, L = 91, X = 269, head = s.head || ["in the cellar", "built"]; text("hl", L, 93, C ? "in the doc" : "on the page"); text("hr", X, 93, head[v]);
      ALL.forEach((p, i) => {
        const on = inp.page.includes(p), g = p === "goals", x = PART[p], fixed = s.fixed.includes(p), name = g ? ["extras", "non-goals"][v] : x.s[v];
        nodes.push({ k: "l-" + p, box: true, bw: 170, x: L, y: Y(i), v: !on ? `${name}: ?` : g ? ["extras: not this time", "non-goals: extras"][v] : (fixed ? x.fix : x.line)[v], cls: s.talk === p && on ? "on" : !on ? "wait" : fixed ? "ok" : "", tap: "l-" + p, lbl: `${name}: ${on ? "leave it out" : C ? "put it into the doc" : "put it on the page"}` });
        if (g) { const n = F.extras.filter(w => s.done.includes(w)).length; if (n) nodes.push({ k: "p-extras", box: true, bw: 170, x: X, y: Y(i), v: n === 1 ? "1 extra, 1 day" : `${n} extras, ${n} days`, cls: { now: "on", up: "seen", off: "dim", new: "ok" }[s.up.extras] || "wait" }); return; }
        const u = s.up[p]; nodes.push({ k: "p-" + p, box: true, bw: 170, x: X, y: Y(i), v: `${p === "sending" && fixed && !C ? "oars" : x.s[v]}, ${days(x.d)}`, cls: { now: "on", up: "seen", bad: "bad", off: "dim", new: "ok" }[u] || "wait" });
      });
      // one dot for each day, and a line where the plan ends
      const D = i => 14 + i * 12.8, px = D(F.plan - 1) + 6.4; dot("pa", px, 304); dot("pb", px, 324); edges.push({ k: "plan", a: "pa", b: "pb" }); text("pt", Math.max(56, px), 297, `the plan: ${F.plan} days`);
      s.day.forEach((t, i) => nodes.push({ k: "d" + i, r: 5, x: D(i), y: 314, v: "", cls: t ? "on" : "seen" }));
      const n = s.day.length, t = sum(s.day); text("dt", 180, 334, `day ${n}${t ? `, dark dots: ${days(t)} of work done twice` : ""}`);
      return [{ t: "graph", h: 344, nodes, edges, cap: C ? "Who reads the doc, and what is built" : "Who reads the page, and what you build", can: "Press a line or a person to change it" },
        { t: "vars", more: true, items: [["days so far", s.day.length], ["days of work done twice", sum(s.day)], [C ? "lines put right in the doc" : "lines put right on the page", s.fixed.filter(p => inp.page.includes(p)).length], ["wishes so far", F.extras.filter(w => s.done.includes(w)).length]] }];
    },
    tap(key, s, inp) {
      const k = key[0] === "l" ? "page" : "read", x = key.slice(2), L = inp[k].includes(x) ? inp[k].filter(y => y !== x) : [...inp[k], x];
      return { inp: { ...inp, [k]: (k === "page" ? ALL : READERS).filter(y => L.includes(y)) } };
    },
    goals: [
      { n: { e: "Get the boat onto the lake by day 8, with only four lines on the page and three readers", c: "Get the service live by day 8, with only four lines in the doc and three readers" }, hint: { e: "Which line has no mistake in it? And which reader knows no more about boats than you?", c: "Which line has no mistake in it? And which reader knows no more about it than you?" }, how: { e: "It leaves out the colour, because nothing is wrong there. Olga, Grandma and Sam each know about one mistake. So all three are put right on paper, and nothing is built twice.", c: "It leaves out the screen, because nothing is wrong there. Security, data and product each know about one mistake. So all three are put right in the doc." }, ok: x => x.end && x.result[0] <= 8 && x.inp.page.length <= 4 && x.inp.read.length <= 3, by: { inp: { page: ALL.filter(p => p !== "screen"), read: ["security", "data", "product"], stands: 0 } } },
      { n: { e: "Show the page to only one person, and do no more than four days of work twice", c: "Let only one person read the doc, and do no more than four days of work twice" }, hint: { e: "The mistake furthest down costs the most. Who knows about that one?", c: "The mistake in the lowest part costs the most. Who knows about that one?" }, how: { e: "Grandma reads the page, so the frame is right from the start. The glue is still wrong, and only the planks and what came after are built again: 4 days.", c: "The data team reads the doc, so the events are right from the start. The storage is still wrong, and only that and what is built on it is done again: 4 days." }, ok: x => x.end && x.inp.read.length === 1 && x.result[1] <= 4, by: { inp: { page: ALL, read: ["data"], stands: 0 } } },
      { n: { e: "Everybody has read the page before you start, and still you build the whole boat twice", c: "Everybody has read the doc before you start, and still you build the whole service twice" }, hint: { e: "A reader can only object to what is on the page. Which mistake has to stay hidden?", c: "A reader can only object to what is in the doc. Which mistake has to stay hidden?" }, how: { e: "The page doesn't say how long the boat will be. So Grandma reads it and can't warn you. The whole boat sits on the frame, and all 7 days are done again.", c: "The doc doesn't say where the events come from. So the data team reads it and can't object. Everything is built on the events, and all 7 days are done again." }, ok: x => x.end && x.inp.read.length === 4 && !x.inp.stands && x.inp.page.length > 0 && x.result[1] >= 7, by: { inp: { page: ALL.slice(1), read: READERS, stands: 0 } } },
    ],
    think: ["Write down first <b>what will be hard to change later</b>, and what everything else stands on. The colour can wait.", "Ask yourself for each line: who knows something about this that I don't? Show the page to exactly these people. A friend who likes everything can't warn you.", "A reader can only object to what the page says. So write down what you aren't sure about, too: perhaps somebody knows it.", "Say what you leave out this time. Every wish is a good idea, and together they make a project that never ends."],
    life: ["Before you paint your room black, ask the person who owns the flat. The question takes a minute, painting it white again takes a weekend.", "You cook for eight friends. Ask who can't eat nuts before you go shopping, and not when the food is on the table.", "When you have trousers made shorter, the tailor first puts pins into them and lets you look in the mirror. Only then does she cut."],
    map: [["The page about the boat", "The design doc"], ["Frame, planks, engine and paint, each on top of the last", "Events, storage, sending and screen, each built on the one before"], ["Grandma, Olga and Sam each know one thing", "The data team, the security team and the product manager"], ["\"Not this time\"", "Non-goals"], ["Everybody comes to carry the boat out", "The launch review"], ["A mistake that costs one new line", "<code>again</code> returns 0, because nothing is built on it yet"]],
    limit: "The days are invented, and here everything that came after a wrong part is built again. In real life, you can often keep some of the work. Each reader here knows exactly one thing and is always right. Real readers overlook things, and sometimes they're wrong. And some questions can't be answered on paper: then build a small piece first and try it out.",
    py: inp => `list(project([${ALL.filter(p => inp.page.includes(p)).map(p => `"${p === "goals" ? "non-goals" : p}"`).join(", ")}], [${READERS.filter(w => inp.read.includes(w)).map(w => `"${w}"`).join(", ")}], ${inp.stands}))`,
  });
})();
