// ==== py.comprehension ====
// Comprehensions: one line that takes items one at a time, checks each, and makes something new from it. Beside it, the loop it stands for.
(() => {
  // how each part is written in Python, said in everyday words, and really worked out
  const MAKE = {
    less: { c: "x - 3", e: "3 less", f: x => x - 3 }, dbl: { c: "x * 2", e: "Double", f: x => x * 2 }, same: { c: "x", e: "Same price", f: x => x },
    some: { c: "x - 3 if x > 10 else x", e: "Over 10: 3 less", f: x => x > 10 ? x - 3 : x },
  };
  const TEST = { gt: { c: "x > 5", e: "Over 5?", y: "is over 5", n: "isn't over 5", f: x => x > 5 }, even: { c: "x % 2 == 0", e: "Even?", y: "is even", n: "is odd", f: x => x % 2 === 0 }, all: { c: "", e: "No check", f: () => true } };
  const INTO = { list: { a: "[", z: "]", e: "One long row" }, set: { a: "{", z: "}", e: "Each price once" }, dict: { a: "{", z: "}", e: "Old next to new" }, sum: { a: "sum(", z: ")", e: "One total" } };
  const cyc = (o, k) => { const K = Object.keys(o); return K[(K.indexOf(k) + 1) % K.length]; }, tags = (n, w = "tag") => `${n} ${w}${n === 1 ? "" : "s"}`;
  const program = ({ make, test, into }) => {
    const E = MAKE[make].c, C = TEST[test].c, K = INTO[into], head = K.a + (into === "dict" ? "x: " : "") + E, tail = "for x in nums" + (C ? " if " + C : "") + K.z;
    const one = `    return ${head} ${tail}`, L = ["def short(nums):", ...(one.length > 62 ? [`    return ${head}`, " ".repeat(11 + K.a.length) + tail] : [one]), "", "def loop(nums):", `    ${into === "sum" ? "total = 0" : "result = " + { list: "[]", set: "set()", dict: "{}" }[into]}`, "    for x in nums:"];
    const at = { one: one.length > 62 ? [2, 3] : [2], init: L.length - 1, loop: L.length };
    if (C) { L.push(`        if ${C}:`); at.test = L.length; }
    L.push(`${C ? "            " : "        "}${{ list: `result.append(${E})`, set: `result.add(${E})`, dict: `result[x] = ${E}`, sum: `total += ${E}` }[into]}`); at.put = L.length;
    L.push(`    return ${into === "sum" ? "total" : "result"}`); at.end = L.length;
    return { src: L.join("\n"), at };
  };
  const pyset = (into, out, total) => into === "sum" ? String(total) : into === "dict" ? (out.length ? `{${out.map(o => `${o.x}: ${o.v}`).join(", ")}}` : "{}") : into === "set" ? (out.length ? `{${out.map(o => o.v).join(", ")}}` : "set()") : `[${out.map(o => o.v).join(", ")}]`;
  PLAY({
    id: "py.comprehension",
    name: { e: "How do you write new price tags in one go?", c: "A comprehension, and the loop inside it" },
    story: { e: "A flea market is about to close. You go through the old price tags one at a time, with a rule card in your hand.", c: "<code>short</code> does the whole job in one line. <code>loop</code> does the same steps written out." },
    aim: { e: "See how one short rule turns a whole row of things into a new row.", c: "See which part of a comprehension runs first, and which loop it stands for." },
    link: ({ make, test }) => ({ e: `The rule card is the comprehension: "${MAKE[make].e}" is the front part, ${TEST[test].c ? `"${TEST[test].e}" is the if at the end` : "and no check means no if"}. Going through the tags one at a time is the loop.`, c: "<code>[front for x in items if test]</code> runs as a loop: take an <code>x</code>, test it, then work out the front part. Without an <code>if</code>, every item counts." }),
    task: { e: "Find out which tags are left out, and what stands on each new one.", c: "Find out which part of the line runs next for each number." },
    press: { e: "Press the check or the new price on the rule card to change it.", c: "Press the front part or the <code>if</code> part of the line to change it." },
    watch: ({ test }) => ({ e: "The last part of the rule card, with the pencil. For which tags does it light up?", c: TEST[test].c ? "The parts of the one line. In which order do they light up?" : "The front part of the line. Is there a number for which it stays dark?" }),
    got: ({ nums, make, test, into }) => !nums.some(x => TEST[test].f(x)) ? { e: "A check can leave out everything. Then there's nothing new, even though you did everything right. Whoever uses the result next has to be ready for that.", c: "When no item passes the <code>if</code>, the result is empty: <code>[]</code>, <code>set()</code>, <code>{}</code>, or a sum of 0. That's no error, but the next line has to cope with it: <code>max([])</code> raises a <code>ValueError</code>." }
      : into === "sum" ? { e: "The total is all you had to remember. Each new price was added and then forgotten. So it doesn't matter how many tags there are: you never need room for a second row.", c: "Without square brackets, <code>sum</code> gets a generator: one value at a time, and no list is built. It still takes O(n) steps, but only O(1) extra memory. <code>any</code>, <code>all</code> and <code>max</code> can use one as well." }
      : into === "set" ? { e: "Every new price is kept only once. So you learn which prices exist, but not how many things have them. And there can be fewer new prices than old tags, even if no tag is left out.", c: "With <code>{ }</code> and no colon, the line builds a set, and a set keeps equal values once. So it can be smaller than <code>nums</code>, even if no item is dropped. To know how often a value came, count with a dict." }
      : into === "dict" ? { e: "The old and the new price are written side by side. So you can look up an old price later and find its new one. An old price that comes twice still has only one line.", c: "With <code>{ }</code> and a colon, the line builds a dict: here <code>x</code> is the key, and what follows the colon is its value. A number that comes twice gives one entry, because each key exists once." }
      : TEST[test].c ? { e: "The check looks at the old tag and decides if it counts. Only then do you write a new one, and nobody checks that. The old tags stay as they were, because you only ever write new ones.", c: "Read the line like the loop it stands for: take an <code>x</code>, test it with <code>if</code>, and only then work out the front part. So the <code>if</code> never sees the new value. You get a new list, and <code>nums</code> stays as it was." }
      : make === "some" ? { e: "This rule always writes a price, a lower one or the same one. So no tag is lost. Choosing what to write is one job, leaving tags out is another, and only a check can do that.", c: "An <code>if ... else</code> at the front chooses between two values, so every item gives one. An <code>if</code> at the end is something else: it has no <code>else</code>, and it decides if an item counts at all." }
      : { e: "One rule, written once, worked for the whole table. Without a check nothing is left out, so each old tag gives exactly one new one, in the same order. The old tags stay as they were.", c: "Without an <code>if</code>, each item of <code>nums</code> gives exactly one value, in the same order. So the new list is as long as <code>nums</code>, and <code>nums</code> itself stays as it was." },
    quiz: { q: { e: "A rule says: \"Carry each cup to the table, if it isn't hot.\" Only the second cup is steaming. What happens?", c: "What does this line give when <code>a</code> is <code>[2, 0, 3]</code>?<br><code>[6 / x for x in a if x != 0]</code>" },
      opts: [{ e: "You burn your fingers at that cup", c: "An error, because 6 / 0 isn't allowed" }, { e: "You leave it and carry the others", c: "[3.0, 2.0]" }, { e: "You stop there and leave the rest", c: "[3.0], because it stops at the 0" }], a: 1,
      why: { e: "The rule names the carrying first, but you look at a cup before you touch it. A hot one stays where it is, and you go on with the next.", c: "The front part is written first, but the <code>if</code> is tested before it. So <code>6 / 0</code> is never worked out. A <code>False</code> only drops that one item, then the loop goes on." } },
    start: { nums: [8, 3, 12, 7, 8], make: "less", test: "gt", into: "list" },
    inputs: [
      { k: "nums", n: { e: "Old price tags", c: "nums" }, t: "list", max: 30 },
      { k: "into", n: { e: "The new prices go into", c: "Build" }, t: "pick", opts: [["list", { e: "a row", c: "list [ ]" }], ["set", { e: "each once", c: "set { }" }], ["dict", { e: "old and new", c: "dict { : }" }], ["sum", { e: "one total", c: "sum( )" }]] },
    ],
    check: ({ nums }) => !nums.length || nums.length > 8 ? "Give 1 to 8 numbers." : nums.every(x => Number.isInteger(x) && x >= 3 && x <= 99) ? "" : "Use whole numbers from 3 to 99, with commas between them.",
    turn: { inp: { nums: [10, 7, 4, 12, 10], make: "less", test: "even", into: "list" }, e: "Another rule card: now only even prices count. Which tags do you leave out this time?", c: "Another test: <code>x % 2 == 0</code>, only even numbers. Which ones are dropped now?" },
    tries: [
      { n: { e: "Lower some, keep all", c: "if ... else at the front" }, inp: { nums: [8, 14, 12, 7], make: "some", test: "all", into: "list" } },
      { n: { e: "Each price once", c: "A set" }, inp: { nums: [8, 3, 12, 8, 9], make: "less", test: "gt", into: "set" } },
      { n: { e: "Only the total", c: "A generator in sum" }, inp: { nums: [8, 3, 12, 7, 10], make: "less", test: "gt", into: "sum" } },
      { n: { e: "Nothing passes", c: "Empty result" }, inp: { nums: [7, 3, 9], make: "dbl", test: "even", into: "list" } },
    ],
    random(r) { const k = o => { const K = Object.keys(o); return K[Math.floor(r() * K.length)]; }; return { nums: Array.from({ length: 3 + Math.floor(r() * 5) }, () => 3 + Math.floor(r() * 13)), make: k(MAKE), test: k(TEST), into: k(INTO) }; },
    hint: { e: "Type other prices, or choose where the new ones go.", c: "Type other numbers, or choose what to build." },
    code: inp => program(inp).src,
    run({ nums, make, test, into }, add) {
      const M = MAKE[make], T = TEST[test], L = program({ make, test, into }).at, F = T.f, C = T.c, E = M.c, out = [], pass = [], asked = {}; let total = 0;
      const s = (o = {}) => ({ now: null, on: [], out, pass, total, hand: null, fresh: null, done: false, ...o });
      const once = (k, q) => asked[k] ? null : (asked[k] = 1, q);
      add([...L.one, L.init], s(), `${tags(nums.length, "old tag")} on the table, and nothing new yet. ${C ? `The rule card says what to do with each one: check "${T.e}" first. If it counts, write a new tag: "${M.e}".` : `The rule card says "${M.e}", and it has no check, so every tag gets a new one.`}`, `Both functions get the same <code>nums</code>. The loop starts with ${into === "sum" ? "a total of 0" : "an empty result"}, and the one line does that part for you.`);
      nums.forEach((x, i) => {
        const v = M.f(x), ok = F(x), last = into !== "sum" && out.find(o => into === "dict" ? o.x === x : o.v === v);
        // what is asked before this tag is looked at
        let q = null;
        if (!i && C) q = once("first", { q: { e: `The first tag says ${x}. What do you do first?`, c: `The line starts with <code>${E}</code>. What does Python do first with each number?` }, opts: [{ e: "Write the new price", c: `Work out ${E}` }, { e: "Put it with the others", c: "Add it to the result" }, { e: "See if it counts", c: `Test ${C}` }], a: 2, why: { e: "No point in working out a price for something that doesn't count.", c: "The line is written result first, but it runs in another order: <code>for</code>, then <code>if</code>, and only then the front part." } });
        else if (C && i && ok !== F(v)) q = once("old", { q: { e: `The old tag says ${x}, and the new one would say ${v}. The check on the card is "${T.e}" Does this tag count?`, c: `<code>x</code> is ${x}, and <code>${E}</code> would give ${v}. Does it pass <code>if ${C}</code>?` }, opts: ok ? [{ e: `No, ${v} ${TEST[test].n}`, c: `No, ${v} fails the test` }, { e: `Yes, only the old ${x} is checked`, c: `Yes, the test looks at x, which is ${x}` }] : [{ e: `Yes, ${v} ${T.y}`, c: `Yes, ${v} passes the test` }, { e: `No, only the old ${x} is checked`, c: `No, the test looks at x, which is ${x}` }], a: 1, why: { e: "You check the old tag before a new one is written. The new price is never checked.", c: `The <code>if</code> at the end tests the item that comes in, not the value that goes out.` } });
        if (C) {
          add([L.loop, L.test], s({ now: i, on: ["for", "if"], drop: !ok }), ok ? `${!i ? "The check comes first, before you write anything. " : ""}${x} ${T.y}${nums.slice(0, i).some(F) ? ", so it counts too." : ", so this tag counts."}` : nums.slice(0, i).every(F) ? `${x} ${T.n}. You leave it out and don't even work out a new price for it.` : `${x} ${T.n}, so it's left out too.`,
            ok ? `<code>x</code> is ${x} and <code>${C}</code> is <code>True</code>, so the front part gets its turn.` : `<code>${C}</code> is <code>False</code> for ${x}. The front part <code>${E}</code> isn't worked out at all.`, q);
          if (!ok) return;
        }
        let q2 = null;
        if (make === "some" && x <= 10) q2 = once("some", { q: { e: `The card says "over 10: 3 less". This tag says ${x}. What happens to it?`, c: `The <code>if</code> stands at the front, with an <code>else</code>. <code>x</code> is ${x}. What happens?` }, opts: [{ e: "It is left out", c: "It is dropped" }, { e: "It is kept, at the same price", c: `${x} goes into the result unchanged` }, { e: "It gets 3 less anyway", c: `${x - 3} goes into the result` }], a: 1, why: { e: "This rule only says WHAT to write. Leaving a tag out is the job of the check.", c: "An <code>if ... else</code> at the front chooses a value, so every item gives one. Only an <code>if</code> at the end drops items." } });
        else if (into === "sum" && i) q2 = once("sum", { q: { e: "You only need the total. How many new tags do you keep on the table?", c: "How many new values are kept in memory while <code>sum</code> works?" }, opts: [{ e: "One for every old tag that counts", c: "All of them, in a list" }, { e: "Two, to add them up", c: "The last two" }, { e: "None: add each one, then forget it", c: "One at a time, and no list" }], a: 2, why: { e: "The total is all you have to remember, however many tags there are.", c: "Without square brackets it's a generator: it hands over one value at a time. A million numbers need no more extra memory than ten." } });
        else if (last) q2 = once("dup", { q: { e: into === "dict" ? `The old price ${x} is in the notebook already. What now?` : `The new price ${v} is there already. What now?`, c: into === "dict" ? `The key ${x} is in <code>result</code> already. What now?` : `${v} is in <code>result</code> already. What now?` }, opts: [{ e: `Now ${into === "dict" ? x : v} is there twice`, c: `${into === "dict" ? x : v} is in the result twice` }, { e: "It's still there only once", c: "It stays in there once" }, { e: "You have to stop", c: "It's an error" }], a: into === "list" ? 0 : 1, why: { list: { e: "A row takes everything, in the order it comes.", c: "A list keeps every item. Only <code>{ }</code> makes duplicates disappear." }, set: { e: "This list shows which prices exist, not how many things have them.", c: "A set holds each value once. Adding it again changes nothing." }, dict: { e: "One old price, one line in the notebook. Writing it again changes nothing here.", c: "Each key exists once. The second time, the value is written again." } }[into] });
        pass.push(i);
        if (into === "sum") { total += v; } else if (!last || into === "list") out.push({ x, v });
        const same = v === x, n = pass.length;
        const e = into === "sum" ? `${same ? `It counts as ${v}` : `The new price is ${v}`}. You add it to the total and forget it again.` : last && into !== "list" ? `${into === "dict" ? `The line for ${x}` : `The price ${v}`} is there already, so nothing changes.` : n === 1 ? `${into === "list" ? `${{ less: `${x} - 3 = ${v}, so the`, dbl: `2 × ${x} = ${v}, so the` }[make] || "The"} new tag says ${v}` : into === "dict" ? `You write the new price, ${v}, next to the old one` : `The new price, ${v}, goes on your list`}. The old tag stays as it was: you write something new, you never change the old ones.` : make === "some" ? (x > 10 ? `${x} is over 10, so the new price is ${v}.` : `${x} isn't over 10, so the price stays. It's still kept.`) : last ? `The new price is ${v} again. A row takes everything, so now ${v} is there twice.` : same ? `The price stays ${v} and joins the others.` : C && !F(v) ? `The new price is ${v}. That ${T.n}, but that doesn't matter: nobody checks the new price.` : `The new price is ${v}. ${{ list: "Its tag goes at the end of the row", set: "It isn't on your list yet, so you add it", dict: `You write it next to ${x}` }[into]}.`;
        const c = into === "sum" ? `<code>${E}</code> gives ${v}. <code>sum</code> adds it at once, and no list is ever built.` : last && into !== "list" ? (into === "dict" ? `The key ${x} exists, so its value ${v} is written again.` : `<code>add(${v})</code> changes nothing: ${v} is in the set already.`) : n === 1 ? `<code>${E}</code> gives ${v}. It goes into a <b>new</b> ${into}, and <code>nums</code> is never changed.` : make === "some" ? `<code>x > 10</code> is <code>${x > 10 ? "True" : "False"}</code>, so the value is <code>${x > 10 ? "x - 3" : "x"}</code>. Either way something is added.` : into === "dict" ? `The key is the old number and the value is <code>${E}</code>, here ${v}.` : `<code>${E}</code> gives ${v}. ${C && !F(v) ? `${v} would fail the test, but only <code>x</code> is ever tested.` : into === "list" ? "<code>append</code> puts it at the end." : "<code>add</code> puts it in, because it isn't there yet."}`;
        add(C ? [L.put] : [L.loop, L.put], s({ now: i, on: C ? ["make"] : ["for", "make"], hand: v, fresh: into === "sum" ? null : last && into !== "list" ? out.indexOf(last) : out.length - 1 }), e, c, q2);
      });
      const n = into === "sum" ? pass.length : out.length, R = pyset(into, out, total);
      add([L.loop, L.end], s({ done: true }), !pass.length ? `No tag passed the check, so ${into === "sum" ? "the total stays 0" : "there's nothing new"}. That's a normal answer, not a mistake.` : into === "sum" ? `The total is ${total}, from ${tags(pass.length)}. You never had a second row on the table.` : `${tags(nums.length)} in, ${n} out. ${n === nums.length ? C ? `Every tag passed the check${into === "list" ? "" : ", and there were no doubles"}.` : `Without a check${into === "list" ? "" : " and without doubles"}, every tag gives a new one.` : pass.length < nums.length && n < pass.length ? "The check left some out, and doubles were kept once." : n < pass.length ? `The missing ${nums.length - n === 1 ? "one was a double" : "ones were doubles"}.` : `The missing ${nums.length - n === 1 ? "one" : "ones"} didn't pass the check.`}`,
        `Both return <code>${R}</code>. The one line is the loop folded up: the same steps in the same order, so also O(n)${into === "sum" ? ", and only O(1) extra memory" : ""}.`);
      return into === "sum" ? total : into === "dict" ? Object.fromEntries(out.map(o => [o.x, o.v])) : into === "set" ? out.map(o => o.v).sort((a, b) => a - b) : out.map(o => o.v);
    },
    draw(s, { inp, code }) {
      const M = MAKE[inp.make], T = TEST[inp.test], K = INTO[inp.into], on = p => s.on.includes(p) ? "on" : "", into = inp.into;
      const make = { k: "make", pic: code ? undefined : "pencil", v: code ? (into === "dict" ? "x: " : "") + M.c : M.e, sub: code ? "what to keep" : "new tag", tap: "make", lbl: `${code ? M.c : "New price: " + M.e}. Press to change`, cls: on("make") }, test = { k: "if", pic: code ? undefined : "magnifier", v: code ? (T.c ? "if " + T.c : "no if") : T.e, sub: code ? "which ones" : "check", tap: "test", lbl: `${code ? T.c || "no if" : "Check: " + T.e}. Press to change`, cls: on("if") || (T.c ? "" : "dim") };
      // under each number: its new value, "–" when the check left it out, "=" when it was there already. With a total, only the newest value is still known
      const past = i => s.done || (s.now !== null && i < s.now), again = i => (into === "set" || into === "dict") && s.pass.some(j => j < i && (into === "dict" ? inp.nums[j] === inp.nums[i] : M.f(inp.nums[j]) === M.f(inp.nums[i]))), at = s.done ? inp.nums.length - 1 : s.pass.length ? s.pass[s.pass.length - 1] : 0, marks = [T.c && (code ? "–: skipped" : "–: left out"), inp.nums.some((x, i) => s.pass.includes(i) && again(i)) && (code ? "=: already in" : "=: already there")].filter(Boolean);
      const below = (x, i) => s.pass.includes(i) ? into === "sum" && i !== s.now ? { v: "", cls: "dim" } : again(i) ? { v: "=", cls: i === s.now ? "on" : "dim" } : { v: M.f(x), cls: i === s.now ? "on" : s.done ? "ok" : "seen" } : past(i) || (i === s.now && s.drop) ? { v: "–", cls: "dim" } : { v: "" };
      return [
        { t: "cells", cap: code ? "The one line" : "The rule card", can: code ? "Press the front or the if part to change it" : "Press the check or the new price to change it", items: code ? [{ k: "a", v: K.a }, make, { k: "for", v: "for x in nums", sub: "where from", cls: on("for") }, test, { k: "z", v: K.z }] : [{ k: "for", pic: "tag", v: s.now === null ? "Take a tag" : "Tag " + inp.nums[s.now], sub: "one at a time", cls: on("for") }, test, make] },
        { t: "grid", k: "tags", cap: (code ? (into === "sum" ? "x, value, total" : "Each x and its value") : (into === "sum" ? "Old tag, new tag, total" : "Old tags, new ones below")) + (marks.length ? ` (${marks.join(", ")})` : ""), rows: inp.nums.length > 5 ? undefined : [code ? "x" : "old", code ? "value" : "new", ...(into === "sum" ? ["total"] : [])],
          cells: [inp.nums.map((x, i) => ({ v: x, cls: i === s.now ? (s.drop ? "bad" : "on") : s.pass.includes(i) ? "seen" : past(i) ? "dim" : "" })), inp.nums.map((x, i) => below(x, i)), ...(into === "sum" ? [inp.nums.map((x, i) => i === at ? { v: s.total, cls: s.done ? "ok" : "on" } : { v: "", cls: "dim" })] : [])] },
        into === "sum" ? { t: "vars", k: "sum", more: true, cap: code ? "What is in memory" : "What you have to remember", items: [[code ? "value now" : "new price", s.hand === null ? "none" : s.hand, s.hand === null ? "" : "seen"], [code ? "total" : "total so far", s.total, s.done ? "ok" : s.hand === null ? "" : "on"]] }
          : { t: "cells", k: into, more: true, cap: code ? "result" : { list: "New tags", set: "Which prices exist now", dict: "Notebook: old price, new price" }[into], items: s.out.map((o, i) => ({ k: i, v: into === "dict" ? (code ? `${o.x}: ${o.v}` : `${o.x} → ${o.v}`) : o.v, cls: i === s.fresh ? "on" : s.done ? "ok" : "" })), empty: code ? "empty" : "nothing yet" },
      ];
    },
    tap(k, s, inp) { if (k === "make") inp.make = cyc(MAKE, inp.make); else inp.test = cyc(TEST, inp.test); return { inp }; },
    goals: [
      { n: { e: "Lower some prices and leave others as they are, but lose no tag", c: "Change some items and keep others as they are, without losing any" }, ok: x => x.end && x.s.out.length === x.inp.nums.length && x.s.out.some(o => o.v < o.x) && x.s.out.some(o => o.v === o.x), by: { inp: { nums: [8, 14, 12, 7], make: "some", test: "all", into: "list" } },
        hint: { e: "Without a check, no tag is left out. So the \"new tag\" part must treat cheap and dear tags differently.", c: "Without an if at the end, nothing is dropped. So the front part must choose between two values." }, how: { e: "It has no check, so no tag is left out. \"Over 10: 3 less\" lowers 14 and 12, and the 8 and the 7 keep their price.", c: "It has no <code>if</code> at the end, so nothing is dropped. The <code>if ... else</code> at the front lowers 14 and 12 and gives 8 and 7 back unchanged." } },
      { n: { e: "With the check \"Over 5?\", leave out a tag whose new price would be over 5", c: "With if x > 5, drop an x whose new value would be over 5" }, ok: x => x.end && x.inp.test === "gt" && x.inp.nums.some(v => v <= 5 && MAKE[x.inp.make].f(v) > 5), by: { inp: { nums: [8, 3, 12, 7, 8], make: "dbl", test: "gt", into: "list" } },
        hint: { e: "The check only sees the old price. Which kind of new price is higher than the old one?", c: "The test only sees x. Which front part gives more than x?" }, how: { e: "It writes double prices. The 3 isn't over 5, so it's left out, although its new price would be 6. The check never sees a new price.", c: "The front part is <code>x * 2</code>. For 3 the test <code>3 > 5</code> is <code>False</code>, so 3 is dropped, although 6 would pass. Only <code>x</code> is tested." } },
      { n: { e: "No check, all old prices different, \"each once\": still get fewer new prices than old ones", c: "All nums different and no filter, but the set is smaller than nums" }, ok: x => x.end && x.inp.into === "set" && x.inp.test === "all" && new Set(x.inp.nums).size === x.inp.nums.length && x.result.length < x.inp.nums.length, by: { inp: { nums: [12, 9, 7], make: "some", test: "all", into: "set" } },
        hint: { e: "Two different old prices must end up with the same new price.", c: "Two different numbers must give the same value at the front." }, how: { e: "12 is over 10, so it becomes 9. The old 9 stays 9. Two old prices give the same new one, and \"each once\" keeps only one of them.", c: "<code>12 - 3</code> is 9, and 9 itself isn't over 10, so it stays 9. The set keeps equal values once: 3 numbers, 2 values." } },
    ],
    think: ["Say it as a sentence first: \"<b>this</b>, for each item in <b>that</b>, if it counts\". The line has the same three parts in the same order.", "Ask: do I want <b>fewer</b> items, or <b>different</b> ones? Fewer: <code>if</code> at the end. Different: <code>a if c else b</code> at the front.", "If you only need a total, a yes or no, or the biggest one, don't build a list for it. Put a generator inside <code>sum</code>, <code>any</code> or <code>max</code>.", "If the line gets too long to read aloud, write the loop. It does the same work."],
    life: ["A filter in a spreadsheet shows only some rows, and a formula column works out something new for each.", "Playing only the songs you liked is a filter. Showing them as \"artist: title\" is a change to each one.", "A counter at a museum door adds one for each visitor. It remembers one number, not a list of people."],
    map: [["The old price tags", "<code>nums</code>"], ["Taking one tag at a time", "<code>for x in nums</code>"], ["The check on the rule card", "<code>if x > 5</code> at the end"], ["What you write on the new tag", "<code>x - 3</code> at the front"], ["A row, each price once, old next to new", "<code>[ ]</code>, <code>{ }</code>, <code>{ : }</code>"], ["Adding up without keeping tags", "A generator inside <code>sum( )</code>"]],
    limit: "You might look at several tags at a glance, but Python takes them strictly one by one. A set also has no fixed order: the picture shows its values in the order they came in.",
    pre: "def plain(r):\n    return sorted(r) if isinstance(r, set) else r",
    py: ({ nums }) => `[plain(short([${nums}])), plain(loop([${nums}]))]`,
    out: R => [R.result, R.result],
  });
})();
// ==== py.control ====
// if / elif / else: people at a cinema desk fall down a board of price rules. The order of the rules decides who pays what.
(() => {
  const RULES = {
    child: { e: "Under 18", c: "age < 18", p: 8, f: a => a < 18 },
    old: { e: "65 or older", c: "age >= 65", p: 9, f: a => a >= 65 },
    free: { e: "Under 6, or 90 and up", c: "age < 6 or age >= 90", p: 0, f: a => a < 6 || a >= 90 },
  };
  const ALL = Object.keys(RULES), FULL = 12, EDGE = [6, 18, 65, 90];
  const fair = a => Math.min(FULL, ...ALL.filter(k => RULES[k].f(a)).map(k => RULES[k].p));
  const pays = p => p ? "pays " + p : "gets in free", and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const prices = (right, more) => { const o = [...new Set([right, ...more])].slice(0, 3).sort((a, b) => a - b); return { opts: o.map(p => ({ e: p ? "Pays " + p : "Gets in free", c: String(p) })), a: o.indexOf(right) }; };
  // a rule that no visitor can ever reach, because the rules above it already catch everyone it fits
  const dead = order => order.find((k, i) => i && Array.from({ length: 111 }, (_, a) => a).every(a => !RULES[k].f(a) || order.slice(0, i).some(j => RULES[j].f(a))));
  PLAY({
    id: "py.control",
    name: { e: "Why does the 4-year-old have to pay?", c: "if / elif / else: the first true branch wins" },
    story: { e: "A cinema promises everybody the lowest price that fits. The ticket desk reads the rules on its board from the top down.", c: "<code>ticket(age)</code> should return the lowest price that fits. The order of its conditions matters." },
    // with separate ifs no order gives everybody the right price, so the task asks that instead
    aim: { e: "See why the order of the rules decides which one counts.", c: "See why only the first true branch of an if / elif / else chain runs." },
    link: ({ mode }) => mode === "elif" ? { e: "Each rule on the board is a condition. The top one is the if, the others are elif, and \"Everyone else\" is the else. The first one that is true decides.", c: "<code>if</code> / <code>elif</code> / <code>else</code> is one chain: the first true condition runs its branch, and the rest is skipped. So the narrowest condition goes first." }
      : { e: "Each rule on the board is an if of its own, so every one is read. In a chain with elif, the first true one would decide, and the rest would be skipped.", c: "Separate <code>if</code>s are all tested. Only in one chain of <code>if</code> / <code>elif</code> / <code>else</code> does the first true one end the search." },
    task: ({ mode }) => mode === "elif" ? { e: "Work out what each person pays, and which rule decides it.", c: "Work out what each call returns, and which condition decides it." }
      : { e: "Work out what each person pays when the desk reads every rule.", c: "Work out what each call returns when every condition is tested." },
    press: { e: "Press a rule to hang it one place higher. The top one goes to the bottom.", c: "Press a condition to move it one place up. The top one goes to the bottom." },
    watch: ({ mode }) => mode === "elif" ? { e: "The rule where each person leaves. Is there a better one for them further down?", c: "The condition where each call stops. Would a better one further down be true as well?" }
      : { e: "The prices on the right. How many light up for one person, and which one counts?", c: "The prices on the right. How many are set for one age, and which one is returned?" },
    got: ({ mode }) => mode === "elif" ? { e: "The first rule that fits decides, even if a better one hangs lower. So rules for few people must hang above rules for many. Otherwise people are caught before they reach the rule that was made for them.", c: "Only the first true branch runs, and the rest of the chain is skipped. So narrow conditions must stand before broad ones. Otherwise a broad one catches the values that were meant for a narrow one." }
      : { e: "This desk reads every rule, and each one that fits writes over the price before it. So the last writing counts, not the best price. The line at the bottom only looks at the rule right above it.", c: "Separate <code>if</code>s are all tested, so a later one can overwrite <code>price</code>. The <code>else</code> belongs only to the last <code>if</code>. When only one branch may run, write one chain with <code>elif</code>." },
    quiz: ({ mode }) => mode === "elif" ? { q: { e: "Parcels up to 1 kg cost 3, up to 5 kg cost 6, up to 20 kg cost 10. The first rule that fits decides. How must the rules hang?", c: "Parcels cost 3 for <code>kg &lt;= 1</code>, 6 for <code>kg &lt;= 5</code>, 10 for <code>kg &lt;= 20</code>. In which order must the chain test them?" },
      opts: [{ e: "The rule for the heaviest parcels at the top", c: "kg <= 20, then kg <= 5, then kg <= 1" }, { e: "In any order, only one rule fits a parcel", c: "In any order, only one of them is true" }, { e: "The rule for the lightest parcels at the top", c: "kg <= 1, then kg <= 5, then kg <= 20" }], a: 2,
      why: { e: "A parcel of 1 kg fits all three rules, so the one made for light parcels has to be read first. With \"up to 20 kg\" at the top, every one of these parcels would cost 10.", c: "For 1 kg all three are true, so the narrowest has to come first. With <code>kg &lt;= 20</code> first, each of these parcels would cost 10. With <code>&gt;=</code> it's the other way round: there the largest number goes first." } }
      : { q: { e: "A pizza desk adds 1 for cheese and 2 for mushrooms. Some people want both. Which desk gets the price right?", c: "Cheese adds 1 to <code>price</code>, mushrooms add 2, and a pizza can have both. How do you write the two checks?" },
      opts: [{ e: "One that stops at the first rule that fits", c: "One if, then one elif" }, { e: "One that reads every rule", c: "Two separate ifs" }, { e: "Both kinds of desk", c: "Either way, the result is the same" }], a: 1,
      why: { e: "Both rules can fit one pizza, and then both have to do their part. A desk that stops at the first one forgets the mushrooms. Stopping is right when only one rule may count, as with the tickets.", c: "Both can be true for one pizza, and then both have to run. With <code>elif</code>, the mushrooms are skipped as soon as there is cheese. A chain is for choices of which only one may count." } },
    start: { ages: [4, 30, 92, 12], order: ["child", "old", "free"], mode: "elif" },
    inputs: [
      { k: "mode", n: { e: "The desk", c: "Chain" }, t: "pick", opts: [["elif", { e: "Stops at the first rule that fits", c: "if, elif, elif" }], ["if", { e: "Reads every rule", c: "if, if, if" }]] },
      { k: "ages", n: { e: "Ages in the queue", c: "ages" }, t: "list", max: 30 },
    ],
    check: ({ ages }) => !ages.length ? "Let at least one person in." : ages.length > 5 ? "At most 5 people, so that the picture stays readable." : ages.some(a => !Number.isInteger(a) || a < 0 || a > 110) ? "Use whole ages from 0 to 110, with commas between them." : "",
    turn: { inp: { ages: [70, 3, 95, 16], order: ["old", "free", "child"], mode: "elif" }, e: "The rules hang in another order. Who gets the right price now, and who is caught too early?", c: "Another order of the conditions. Which calls return the right price now, and which one doesn't?" },
    tries: [
      { n: { e: "People right on the border", c: "Border cases" }, inp: { ages: [6, 18, 65, 90], order: ["free", "child", "old"], mode: "elif" } },
      { n: { e: "Read every rule", c: "Three separate ifs" }, inp: { ages: [4, 30, 92, 12], order: ["child", "old", "free"], mode: "if" } },
    ],
    random(r) { const o = ALL.slice(); for (let i = 2; i; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { ages: Array.from({ length: 2 + Math.floor(r() * 3) }, () => r() < .3 ? EDGE[Math.floor(r() * 4)] : Math.floor(r() * 100)), order: o, mode: r() < .7 ? "elif" : "if" }; },
    hint: { e: "Press a rule on the board to hang it one place higher. The top one goes to the bottom.", c: "Press a condition to move it one place up (the top one goes to the bottom). The code changes with it." },
    code: ({ order, mode }) => "def ticket(age):\n" + order.map((k, i) => `    ${i && mode === "elif" ? "elif" : "if"} ${RULES[k].c}:\n        price = ${RULES[k].p}\n`).join("") + `    else:\n        price = ${FULL}\n    return price`,
    run({ ages, order, mode }, add) {
      const chain = mode === "elif", paid = [], used = {}, once = k => used[k] || Object.keys(used).length > 2 ? false : (used[k] = true);
      const s = { who: null, row: 0, at: null, hit: [], miss: [], price: null, paid, left: false, done: false };
      add(null, s, chain ? "Each person starts at the top rule. The first rule that fits decides, and they leave." : "Each person must listen to all the rules, even after one has fitted.",
        chain ? "Python tests the conditions from top to bottom and runs <b>only the first branch that is true</b>." : "These are separate <code>if</code> statements, so Python tests <b>every one</b>. The <code>else</code> belongs only to the last <code>if</code>.");
      ages.forEach((age, w) => {
        Object.assign(s, { who: w, hit: [], miss: [], price: null, left: false });
        let out = false;
        for (let i = 0; i < 3 && !out; i++) {
          const k = order[i], R = RULES[k], yes = R.f(age), line = 2 + 2 * i, before = s.price, fits = order.filter(x => RULES[x].f(age)); let ask = null;
          if (i === 0 && chain && w && fits.length > 1 && once("which")) ask = { q: { e: `Next comes someone aged ${age}. What will they pay?`, c: `Now ticket(${age}). What does it return?` }, ...prices(RULES[fits[0]].p, [...fits.map(x => RULES[x].p), FULL]), why: { e: `Two rules fit, but "${RULES[fits[0]].e}" hangs higher, so it decides.`, c: `Two conditions are true. ${RULES[fits[0]].c} comes first, so its branch runs.` } };
          else if (EDGE.includes(age) && !yes && i < 3 && ((age === 18 && k === "child") || (age === 6 && k === "free")) && once("edge")) ask = { q: { e: `Exactly ${age} years old. Does "${R.e}" fit?`, c: `age is ${age}. Is ${R.c} true?` }, opts: [{ e: "Yes, just about", c: "True" }, { e: "No, not any more", c: "False" }], a: 1, why: { e: `"Under ${age}" ends the day before the ${age}th birthday.`, c: `${age} < ${age} is False. Including ${age} would need <=.` } };
          else if (!chain && yes && before !== null && before !== R.p && once("twice")) ask = { q: { e: `The price is ${before || "free"} so far, but the next rule fits too. Which one counts?`, c: `price is ${before} and ${R.c} is true as well. What is price afterwards?` }, ...prices(R.p, [before, before + R.p, FULL]), why: { e: "This desk writes the new price over the old one.", c: "price is assigned again, and the old value is gone." } };
          else if (k === "free" && age < 6 && i === 0 && once("half")) ask = { q: { e: `${age} is under 6. Does the desk still have to check "90 and up"?`, c: `age < 6 is True. Does Python still look at age >= 90?` }, opts: [{ e: "Yes, the rule has two halves", c: "Yes, both sides are always tested" }, { e: "No, one half is enough", c: "No, it stops at the first True" }], a: 1, why: { e: "The rule says \"or\". Once one half fits, the other can't change the answer.", c: "This is short-circuiting: with or, one True is enough, so the right side is skipped." } };
          s.row = i; s.at = yes ? "price" : "rule"; if (yes) { s.price = R.p; s.hit.push(k); } else s.miss.push(k);
          const half = k === "free" && yes;
          add(yes ? [line, line + 1] : line, s,
            yes ? before !== null ? `This rule fits as well. The desk crosses out ${before || "\"free\""} and writes ${R.p || "\"free\""}.` : `${age} fits "${R.e}"${half ? ", and one half of it is enough" : ""}. The desk writes down ${R.p || "\"free\""}.`
              : i < 2 ? `${age} doesn't fit "${R.e}", so the desk goes down to the next rule.` : `${age} doesn't fit "${R.e}" either, and there are no more rules to try.`,
            yes ? before !== null ? `This condition is true too, so <code>price</code> changes from ${before} to ${R.p}.` : `<code>${R.c}</code> is <b>True</b>${half ? (age < 6 ? " (the left side already decides)" : " (thanks to the right side)") : ""}, so this branch runs: <code>price = ${R.p}</code>.`
              : `<code>${R.c}</code> is <b>False</b> for ${age}, so its branch is skipped.`, ask);
          if (yes && chain) out = true;
        }
        const last = order[2];
        if (!out && !RULES[last].f(age)) {
          const had = s.price;
          const ask = had !== null && once("else") ? { q: { e: `The desk has written ${had || "\"free\""}. Below the last rule it says "Does the rule above not fit? Pay ${FULL}". What now?`, c: `price is ${had}, and the last if was False. What does the else do?` }, opts: [{ e: `The ${had || "\"free\""} stays`, c: `Nothing, price stays ${had}` }, { e: `It becomes ${FULL}`, c: `It sets price to ${FULL}` }], a: 1, why: { e: "That line only looks at the rule right above it, not at what was written before.", c: "else belongs to the nearest if only. The earlier ifs are separate statements." } } : null;
          Object.assign(s, { row: 3, at: "price", price: FULL });
          add(9, s, had !== null ? `The last line only looks at the rule right above it. That one didn't fit, so the desk crosses out ${had || "\"free\""} and writes ${FULL}.` : `Nothing fitted, so the last line catches them: the full price, ${FULL}.`,
            had !== null ? `This <code>else</code> is tied to the last <code>if</code> alone. That one was false, so <code>price</code> changes from ${had} to ${FULL}, although an earlier condition was true.` : `No condition was true, so <code>else</code> runs. It needs no condition: it takes everything left over.`, ask);
        }
        const skipped = chain ? order.slice(s.row + 1) : [], better = skipped.filter(k => RULES[k].f(age) && RULES[k].p < s.price)[0];
        const ask = better && once("skip") ? { q: { e: `"${RULES[better].e}" hangs lower on the board, and fits ${age} too. What happens with it?`, c: `${RULES[better].c} further down is true for ${age} as well. What does Python do with it?` }, opts: [{ e: "It's read next, and the price changes", c: "Tests it, and changes price" }, { e: "It's never read", c: "Never tests it" }, { e: "The desk compares both prices", c: "Keeps the smaller price" }], a: 1, why: { e: "This desk stops at the first rule that fits. It doesn't look for the best one.", c: "After one branch has run, all remaining elif and else parts are skipped." } } : null;
        paid.push(s.price); s.at = "price"; s.left = true;
        add(10, s, better ? `The ${age}-year-old ${pays(s.price)} and leaves. "${RULES[better].e}" would be ${RULES[better].p ? "only " + RULES[better].p : "free"}, but it hangs lower, so it was never read.` : !chain ? `All rules are done, so the last price written down is the one that counts.` : s.row === 3 ? `The ${age}-year-old pays the full price, ${FULL}. The desk had to try every rule before it could know that.` : `The ${age}-year-old ${pays(s.price)} and leaves. No other rule would have been better, so that's the right price.`,
          better ? `The rest of the chain is skipped, so it returns ${s.price}. Python looks for the <b>first</b> true condition, not the best one.` : !chain ? `<code>return price</code> gives back the last value that was assigned: ${s.price}.` : s.row === 3 ? `Returns ${s.price}. An age gets to <code>else</code> only when every condition above it is false.` : `One branch has run, so Python jumps over the rest of the chain and returns ${s.price}.`, ask);
      });
      const wrong = ages.filter((a, i) => paid[i] !== fair(a)), D = chain && dead(order);
      const all = Array.from({ length: 111 }, (_, a) => { const hit = order.filter(k => RULES[k].f(a)), p = chain ? (hit[0] ? RULES[hit[0]].p : FULL) : RULES[order[2]].f(a) ? RULES[order[2]].p : FULL; return p === fair(a); }).every(Boolean);
      Object.assign(s, { who: null, at: null, hit: [], miss: [], price: null, left: false, done: true });
      const odd = [...new Set(wrong)], tail = and(odd);
      add(null, s, !wrong.length ? (all ? "The promise holds, for every age. Rules for few people hang above rules for many, so nobody is caught too early." : "The promise holds for this queue. But some other ages would still pay the wrong price, so one good queue proves little.") : chain ? `The promise is broken for ${odd.length > 1 ? "the ages" : "age"} ${tail}. A rule for many people hung higher and caught them first. So rules for few people must be read first.` : `The promise is broken for ${odd.length > 1 ? "the ages" : "age"} ${tail}. What the desk writes last wins, even when an earlier price was better.`,
        !wrong.length ? (all ? "All results are right, for every age. Narrow conditions stand before broad ones, so each branch can be reached." : "All results are right for these <code>ages</code>. But this function still fails for other ages: passing one test proves little.") : chain ? `Wrong for ${tail}. A broad condition stands before a narrow one, and catches them first. So the narrow one must come first.` : `Wrong for ${tail}. Whatever runs last overwrites <code>price</code>, and that may be the <code>else</code>. When only one price may count, use <code>elif</code>.`,
        D ? { q: { e: "One rule on this board can never be used, whoever comes. Which one?", c: "One branch can never run, whatever age is. Which one?" }, opts: ALL.map(k => ({ e: RULES[k].e, c: RULES[k].c })), a: ALL.indexOf(D), why: { e: `Everyone it fits also fits a rule that hangs higher, and leaves there.`, c: `Every age that makes it true has already made an earlier condition true.` } } : null);
      return paid;
    },
    draw(s, { inp: { ages, order, mode }, code }) {
      const face = a => a < 18 ? "child" : a < 65 ? "woman" : "oldman", chain = mode === "elif", busy = s.who !== null, Y = i => 24 + 58 * i, nodes = [], edges = [];
      order.forEach((k, i) => {
        const R = RULES[k], hit = s.hit.includes(k), miss = s.miss.includes(k), skip = busy && !hit && !miss && chain && s.left, now = busy && s.row === i && s.at === "rule";
        nodes.push({ k, x: 132, y: Y(i), v: code ? R.c : R.e, box: true, bw: 172, tap: "r" + k, lbl: `${code ? R.c : R.e}: move it ${i ? "one place up" : "to the bottom"}`, cls: now ? "on" : hit || miss ? "seen" : skip ? "dim" : "" });
        nodes.push({ k: "p" + k, x: 284, y: Y(i), v: R.p || (code ? "0" : "free"), box: true, bw: 46, cls: hit && s.row === i ? "on" : hit ? "seen" : busy ? "dim" : "" });
        edges.push({ a: k, b: "p" + k, dir: true, cls: hit ? "on" : busy ? "dim" : "" });
        const to = order[i + 1] || "else"; edges.push({ a: k, b: to, dir: true, cls: miss && (s.miss.includes(to) || s.hit.includes(to) || s.row > i) ? "on" : busy ? "dim" : "" });
        if (!chain && i < 2) edges.push({ a: "p" + k, b: to, dir: true, cls: hit && s.row > i ? "on" : busy ? "dim" : "" });
      });
      const end = busy && s.row === 3;
      nodes.push({ k: "else", x: 132, y: Y(3), v: code ? "else" : chain ? "Everyone else" : "If not:", box: true, bw: 172, cls: end ? "seen" : s.left ? "dim" : "" });
      nodes.push({ k: "pelse", x: 284, y: Y(3), v: FULL, box: true, bw: 46, cls: end ? "on" : busy ? "dim" : "" }); edges.push({ a: "else", b: "pelse", dir: true, cls: end ? "on" : busy ? "dim" : "" });
      if (busy) nodes.push({ k: "me", x: s.at === "price" ? 334 : 22, y: Y(s.row), v: ages[s.who], cls: "on", ...(code ? { r: 16 } : { pic: face(ages[s.who]), pw: 34 }) });
      return [
        { t: "cells", cap: code ? "each age, and what ticket(age) returns" : "Each person's age, and what they pay", items: ages.map((a, i) => { const p = s.paid[i], ok = p === fair(a); return { k: i, v: a, pic: code ? undefined : face(a), sub: p === undefined ? (code ? "…" : "pays ?") : s.done && !ok ? `${p}, not ${code ? fair(a) : fair(a) || "free"}` : code ? p : p ? "pays " + p : "free", cls: s.done ? (ok ? "ok" : "bad") : i === s.who ? "on" : p !== undefined ? "seen" : "" }; }) },
        { t: "graph", can: code ? "Press a condition to move it one place up" : "Press a rule to hang it one place higher", h: code ? 222 : 236, mw: 500, cap: code ? "Right: True. Down: False" : chain ? "Right: the rule fits, pay this. Down: next rule" : "Right: the rule fits, write this price", alt: "The rules from top to bottom, each with its price", nodes, edges },
      ];
    },
    tap(k, s, inp) { const o = inp.order, i = o.indexOf(k.slice(1)); if (i > 0) [o[i - 1], o[i]] = [o[i], o[i - 1]]; else o.push(o.shift()); return { inp }; },
    goals: [
      { n: { e: "With the desk that stops at the first rule that fits, hang the rules so that ages 4 and 92 both get in free", c: "Order the elif chain so that ages 4 and 92 both give 0" }, ok: x => x.end && x.inp.mode === "elif" && [4, 92].every(a => x.inp.ages.includes(a)) && x.inp.ages.every((a, i) => x.result[i] === fair(a)), by: { inp: { ages: [4, 30, 92, 12], order: ["free", "child", "old"], mode: "elif" } },
        hint: { e: "Which rule is meant for the fewest people? It has to be read before the others catch them.", c: "Which condition is true for the fewest ages? It has to be tested before the others." }, how: { e: "It hangs \"Under 6, or 90 and up\" at the top. Ages 4 and 92 fit it and leave there, before a rule for many people can catch them.", c: "<code>age &lt; 6 or age >= 90</code> is tested first now. 4 and 92 make it true, so the broader conditions below are never tested for them." } },
      { n: { e: "Make a queue of 3 or more where only the top rule is ever read", c: "Find 3 or more ages for which only the first condition is tested" }, ok: x => x.end && x.inp.mode === "elif" && x.inp.ages.length > 2 && x.inp.ages.every(a => RULES[x.inp.order[0]].f(a)), by: { inp: { ages: [3, 9, 17], order: ["child", "old", "free"], mode: "elif" } },
        hint: { e: "If a person fits the top rule, no other rule is read. Who fits it?", c: "If the first condition is true, no other is tested. Which ages make it true?" }, how: { e: "It only lets in ages 3, 9 and 17. All of them fit \"Under 18\" at the top, so each one leaves there, and no lower rule is read.", c: "3, 9 and 17 all make <code>age &lt; 18</code> true. So each call runs the first branch and skips the rest of the chain." } },
      { n: { e: "With the desk that reads every rule, charge a 70-year-old the full 12", c: "Use separate ifs and make ticket(70) return 12" }, ok: x => x.end && x.inp.mode === "if" && x.inp.ages.some((a, i) => a === 70 && x.result[i] === FULL), by: { inp: { ages: [70, 30], order: ["old", "child", "free"], mode: "if" } },
        hint: { e: "The last line only looks at the rule right above it. So which rule must not hang there?", c: "The else belongs only to the last if. So which condition must not stand there?" }, how: { e: "\"65 or older\" hangs at the top, so the desk writes 9 first. But the rule at the bottom doesn't fit, and the last line then writes 12 over the 9.", c: "<code>age >= 65</code> sets <code>price</code> to 9. But the last <code>if</code> is false for 70, so its <code>else</code> sets <code>price</code> to 12." } },
    ],
    think: ["Ask who a check catches <b>too early</b>. If the checks above already catch everyone that a check fits, its branch can never run.", "Put the special cases first: the empty list, the zero, the missing value. Then the rest can be simple.", "May only one branch run? Then use one chain with <code>elif</code>, even if several conditions can be true. Must every true condition do its part? Then use separate <code>if</code>s.", "Test the exact border: 18 for <code>age &lt; 18</code>. That's where <code>&lt;</code> and <code>&lt;=</code> differ."],
    life: ["Email filters are often read from top to bottom, and you can choose that a match stops the rest.", "Many firewalls go through their rules in order, and the first match decides.", "Marking a test: ask \"90 or more?\" before \"60 or more?\", or nobody ever gets the top grade."],
    map: [["The board with rules", "The <code>if</code> / <code>elif</code> chain"], ["A rule that fits", "A condition that is <code>True</code>"], ["Leaving at the first rule that fits", "The rest of the chain is skipped"], ["\"Everyone else\"", "<code>else</code>"], ["\"Under 6, or 90 and up\"", "<code>age &lt; 6 or age &gt;= 90</code>"], ["Writing a new price over the old one", "Assigning <code>price</code> again"]],
    limit: "A person at a real desk would notice that a small child is paying and use common sense. Python follows the order as it is written and gives no warning. The prices are made up.",
    py: ({ ages }) => `[ticket(a) for a in ${JSON.stringify(ages)}]`,
  });
})();
// ==== py.dicts ====
// Dicts and sets: a class votes on its trip. The board counts votes per place, the list of names knows who has voted.
(() => {
  // the calls that are played first: the demonstration, and with plan: 1 the ones for "Your turn"
  const PLANS = [["w0", "p0", "w1", "p1", "w2", "p0", "w0", "p2", "w3", "p1"], ["w0", "p1", "w1", "p1", "w1", "w2", "p0", "w3", "p1", "p1"]], SCRIPT = inp => PLANS[inp.plan || 0];
  const c = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const get = (s, p) => { const x = s.counts.find(x => x[0] === p); return x ? x[1] : 0; }, slips = n => n === 1 ? "the one slip" : `all ${n} slips`;
  const once = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };

  function act(s, key, add, inp) {
    const i = +key.slice(1), { who, places } = inp; s.ans = null; s.now = null; s.new = null; s.hit = null;
    if (key[0] === "w") {
      const x = who[i]; if (!x) return;
      const back = s.at && s.at !== x ? `${s.at} steps back. ` : "", seen = s.voted.indexOf(x);
      s.dict++; s.pile += seen < 0 ? s.voted.length : seen + 1; s.out.push(seen >= 0); s.now = x;
      if (seen < 0) {
        s.at = x;
        const v = s.voted.length, F = `${c(`"${x}" in voted`)} is ${c("False")}`;
        add([7], s, !v ? `${x} comes to the table. The list of names is still empty, so ${x} may vote.` : back + (v % 2 ? `${x} isn't on the list of names, so ${x} may vote. Without the list, you'd have to go through ${slips(v)} to be sure.` : `${x} isn't on the list, so ${x} may vote. One look is enough, however many slips are in the box.`),
          !v ? `${F}, because the set is still empty. So ${x} may vote.` : v % 2 ? `${F}, so ${x} may vote. A set answers in about one step. A plain list of names would be searched to its end first.` : `${F}, so ${x} may vote. With a million names in the set, this would still take about one step: O(1) on average.`);
      } else {
        s.at = null;
        add([7], s, `${back}${x} comes ${back ? "to the table" : "back"}, but the name is on the list. So there's no second vote, and the board stays right.`, `${c(`"${x}" in voted`)} is ${c("True")}, so ${c("vote")} isn't called. Even ${c(`voted.add("${x}")`)} would change nothing: a set holds each item once.`,
          once(s, "twice", { q: { e: `${x} wants to vote again. Could you catch that with the board alone?`, c: `${x} is back. Would counts alone be enough to see that ${x} has already voted?` }, opts: [{ e: `Yes, one of the marks is from ${x}`, c: `Yes: "${x}" is one of its keys` }, { e: "No, a mark doesn't say who made it", c: `No: its keys are ${thing(inp) === "dish" ? "dishes" : "places"}` }, { e: "Yes, there would be too many marks", c: "Yes: a value would be too big" }], a: 1, why: { e: `The board only says how many votes each ${thing(inp)} has. That's why the names are kept on a list of their own.`, c: "counts knows how many, not who. That's why there is a second collection: a set, for \"is this one in it?\"." } }));
      }
      return;
    }
    const p = places[i]; if (!p) return;
    if (s.at) {
      const x = s.at, n = get(s, p), any = s.counts.length; s.voted.push(x); s.new = x; s.at = null; s.now = null;
      const ask = !n ? once(s, "first", { q: { e: `${x} votes for the ${p}, but the board has no line for it. What now?`, c: `"${p}" isn't in counts yet. What does counts.get("${p}", 0) do?` }, opts: [{ e: "The vote can't be counted", c: "It raises a KeyError" }, { e: "The vote goes to another line", c: "It returns None" }, { e: "A new line starts from 0", c: "It returns 0" }], a: 2, why: { e: "No line means no votes so far, which is 0. Add 1 and write the new line.", c: "The second value is what you get when the key is missing. Then 0 + 1 is stored, and the key exists." } })
        : once(s, "same", { q: { e: `The ${p} already has a line. What happens when ${x} also votes for it?`, c: `"${p}" is already a key of counts. What does counts["${p}"] = old + 1 do?` }, opts: [{ e: `A second line for the ${p}`, c: `It adds "${p}" a second time` }, { e: "One more mark on the same line", c: "It replaces the value" }, { e: "Nothing, it's there already", c: "Nothing: the key exists" }], a: 1, why: { e: `Each ${thing(inp)} has one line only. That's what makes it easy to read the result.`, c: "A key exists only once. Storing under it again replaces the old value, here with old + 1." } });
      if (n) s.counts.find(x => x[0] === p)[1]++; else s.counts.push([p, 1]);
      s.hit = p;
      add([10, 11, 12], s, n ? `The ${p} has a line, so it gets one more mark. ${x}'s name goes on the list.` : `${any ? "Another" : "The first"} new line: ${p}, with one mark. ${x}'s name goes on the list${any ? ", too" : ", so it's known who has voted"}.`,
        n ? `${c(`counts.get("${p}", 0)`)} finds ${n}, so ${c(`counts["${p}"]`)} becomes ${n + 1}. Python doesn't search through the other keys.` : `${c(`counts.get("${p}", 0)`)} finds no such key and gives 0. So ${c(`counts["${p}"] = 0 + 1`)} makes the key.`, ask);
    } else {
      const n = get(s, p), v = s.voted.length; s.dict++; s.pile += v; s.hit = n ? p : null; s.ans = { p, n }; s.out.push(n || "KeyError"); if (n && s.missed.includes(p)) s.fixed = true; if (!n && !s.missed.includes(p)) s.missed.push(p);
      add([15], s, n ? `Someone asks about the ${p}. One look at its line is enough: ${n}. With only the slips, you'd go through ${slips(v)} to be sure.` : `Someone asks about the ${p}. There's no such line, and a careless helper is stuck. A better one says: no line means 0 votes.`,
        n ? `${c(`counts["${p}"]`)} goes straight to the key: ${n}. ${c(".count()")} on a list of votes would look at ${v === 1 ? "the only entry" : `all ${v} entries`}, every time.` : `${c(`counts["${p}"]`)} raises ${c("KeyError")}, which stops a program that doesn't expect it. ${c(`counts.get("${p}", 0)`)} would answer 0.`,
        n ? once(s, "found", { q: { e: `There are ${v} votes now. Someone asks how many the ${p} has. How much do you have to look at?`, c: `${v} names have voted. How does <code>counts["${p}"]</code> find its answer?` }, opts: [{ e: `All ${v} slips in the box`, c: `It counts ${v} entries` }, { e: "Every line on the board", c: "It compares all the keys, one by one" }, { e: `Only the line of the ${p}`, c: "It goes straight to the key" }], a: 2, why: { e: "The marks were made when the votes came in, so the answer is on the line already.", c: "The value was stored with each vote. A dict works out from the key where it is, so it doesn't search." } }) : once(s, "none", { q: { e: `Nobody has voted for the ${p}. What does the board say about it?`, c: `Nobody has voted for the ${p}. What does counts["${p}"] give?` }, opts: [{ e: "0 votes", c: "0" }, { e: "Nothing: it has no line", c: "A KeyError" }, { e: "An empty line with no marks", c: "None" }], a: 1, why: { e: "Lines only appear with the first vote. You have to know that \"no line\" means 0.", c: "Square brackets need the key to exist. To read a key that may be missing, use get with a default." } }));
    }
  }
  const outOf = s => [Object.fromEntries(s.counts), s.voted.slice().sort(), s.out, s.dict, s.pile];

  const FACE = x => "Ana Cleo Fay Mia Noa Tia".split(" ").includes(x) ? "woman" : "Ben Dev Eli Raj Wes Gil Hal".split(" ").includes(x) ? "man" : "person";
  const SIGN = { zoo: "elephant", lake: "lake", park: "tree", farm: "barn", castle: "castle", pizza: "pizza", soup: "bowl", salad: "salad" };
  // the learner can also let the class vote on food: then the words follow
  const FOOD = ["pizza", "soup", "salad"], thing = inp => inp.places.every(p => FOOD.includes(p)) ? "dish" : "place";
  PLAY({
    id: "py.dicts",
    name: inp => ({ e: thing(inp) === "dish" ? "What will the class eat?" : "Where does the class trip go?", c: "Counting with a dict, remembering with a set" }),
    story: inp => ({ e: `Everybody puts one slip with a name and a ${thing(inp)} in a box. A board counts the votes, a list keeps the names.`, c: `The dict ${c("counts")} maps each ${thing(inp)} to its votes. The set ${c("voted")} knows who has voted.` }),
    aim: { e: "See how a board counts votes, and how a list of names stops anybody from voting twice.", c: "See how a dict counts things, and how a set remembers what was there already." },
    link: { e: "The board is a dict: the word on a line is the key, its marks are the value. The list of names is a set: it only knows who is in it. Both answer with one look.", c: "A dict finds the value of a key without searching. A set tells you if something is in it. Both take about the same few steps, however many entries there are." },
    task: { e: "Work out what each vote changes on the board and on the list of names.", c: "Work out what each call changes in <code>counts</code> and in <code>voted</code>." },
    press: inp => ({ e: `Press a person to call them to the table. Then choose a ${thing(inp)} for their vote.`, c: `Press a name to check if it is in ${c("voted")}. Then press a call of ${c("vote")}.` }),
    watch: { e: "The board: does it get a new line with every vote?", c: `${c("counts")}: does it get a new key with every call of ${c("vote")}?` },
    got: inp => ({ e: `Each ${thing(inp)} with votes has one line on the board, so one look gives you the number, however many people voted. But a mark doesn't say who made it. "Who has voted?" is another question and needs a list of its own.`, c: `A dict has one value for each key and finds it in O(1) on average, however many keys there are. ${c("counts")} can't say who voted: that's the job of the set ${c("voted")}. A missing key starts from 0 with ${c("counts.get(place, 0)")}.` }),
    quiz: { q: { e: "A box holds 500 slips with votes for 20 songs. You want to know how many each song got. How many times do you need to go through the whole box?", c: `${c("votes")} is a list of 500 entries with 20 different songs. You want the count of each song. How many times does a program need to go through the list?` },
      opts: ["1", "20", "500"], a: 0,
      why: { e: "Once is enough: you take each of the 500 slips one time and put a mark on the line of its song. Counting one song after the other would mean 20 times, each time with all the slips.", c: `One loop is enough, because ${c("counts[x] = counts.get(x, 0) + 1")} finds its key without searching. ${c("votes.count(x)")} reads the whole list at every call: 20 times for the songs, even 500 times if you call it for every entry.` } },
    start: { who: ["Ana", "Ben", "Cleo", "Dev", "Eli", "Fay"], places: ["zoo", "lake", "park"] },
    inputs: [{ k: "places", n: { e: "Places", c: "places" }, t: "list", max: 26 }, { k: "who", n: { e: "The class", c: "who" }, t: "list", max: 42 }],
    check: ({ who, places }) => {
      const bad = (L, a, b, n) => !Array.isArray(L) || L.length < a || L.length > b || L.some(x => !new RegExp(`^[A-Za-z]{1,${n}}$`).test(x)) || new Set(L).size !== L.length;
      return bad(places, 2, 3, 7) ? "Give 2 or 3 different places, each one word of at most 7 letters." : bad(who, 3, 6, 5) ? "Give 3 to 6 different names of at most 5 letters." : "";
    },
    turn: { inp: { who: ["Gil", "Hal", "Mia", "Noa", "Raj"], places: ["soup", "pizza", "salad"], plan: 1 }, e: "Another class votes on food, in another order. What does the board say after each vote?", c: "Other names, other keys, other calls. What is in <code>counts</code> after each one?" },
    tries: [
      { n: { e: "Only two places", c: "Two keys" }, inp: { who: ["Ana", "Ben", "Cleo", "Dev", "Eli", "Fay"], places: ["zoo", "lake"] } },
      { n: { e: "Vote on food instead", c: "Other keys" }, inp: { who: ["Mia", "Noa", "Raj", "Tia", "Wes"], places: ["pizza", "soup", "salad"] } },
    ],
    random(r) { const pick = (L, n) => L.filter(() => r() < .7).slice(0, n), w = pick(["Ana", "Ben", "Cleo", "Dev", "Eli", "Fay", "Gil", "Hal"], 6), p = pick(["zoo", "lake", "park", "farm", "castle"], 3); return { who: w.length > 2 ? w : ["Ana", "Ben", "Cleo"], places: p.length > 1 ? p : ["zoo", "lake"] }; },
    hint: { e: "Press a person to call them to the table, then press a place. With nobody at the table, you can also ask how many votes a place has.", c: "Press a name to check it, then press a call of " + c("vote") + ". With nobody waiting, you can also read from " + c("counts") + "." },
    code: R`class Election:
    def __init__(self):
        self.counts = {}    # votes
        self.voted = set()  # names

    def has_voted(self, who):
        return who in self.voted

    def vote(self, who, place):
        self.voted.add(who)
        old = self.counts.get(place, 0)
        self.counts[place] = old + 1

    def ask(self, place):
        return self.counts[place]`,
    run(inp, add) {
      const s = { at: null, now: null, new: null, hit: null, voted: [], counts: [], ans: null, out: [], dict: 0, pile: 0, asked: [], missed: [], fixed: false };
      add([3, 4], s, `The board is empty and so is the list of names. Everybody may vote once. A ${thing(inp)} gets its line on the board with its first vote.`, `${c("counts")} is an empty dict and ${c("voted")} an empty set. An empty set is written ${c("set()")}, because ${c("{}")} already means an empty dict.`);
      for (const k of SCRIPT(inp)) act(s, k, add, inp);
      const left = inp.who.filter(x => !s.voted.includes(x)), v = s.voted.length, l = s.counts.length; s.now = s.new = s.hit = s.ans = null;
      add(null, s, `${v} people have voted, and the board has only ${l} line${l === 1 ? "" : "s"}. One look at a line gives its number, and one look at the list says who has voted.${left.length ? ` ${and(left)} ${left.length > 1 ? "aren't" : "isn't"} on it yet.` : ""}`, `${v} votes, but ${c("counts")} has only ${l} key${l === 1 ? "" : "s"}, each with its number. ${c("voted")} holds the names${left.length ? `. ${and(left)} ${left.length > 1 ? "aren't" : "isn't"} in it yet` : ""}.`);
      return outOf(s);
    },
    act,
    acts(s, { inp, code: C }) {
      if (s.at) return inp.places.map((p, i) => ({ k: "p" + i, ic: "plus", n: C ? `vote("${s.at}", "${p}")` : `${s.at}: ${p}` }));
      // nobody at the table: first those who still have to vote, the questions about places wait under "More actions"
      const left = inp.who.map((x, i) => [x, i]).filter(([x]) => !s.voted.includes(x)).slice(0, 3);
      return left.map(([x, i]) => ({ k: "w" + i, ic: "press", n: C ? `"${x}" in voted` : `Call ${x}` })).concat(inp.places.map((p, i) => ({ k: "p" + i, ic: "find", more: left.length > 0, n: C ? `counts["${p}"]` : `Ask: ${p}?` })));
    },
    tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const w = x => C ? `"${x}"` : x;
      return [
        { t: "cells", k: "people", can: C ? "Press a name to check if it is in voted" : "Press a person to call them to the table", cap: C ? "who" : "The class", items: inp.who.map((x, i) => ({ v: x, k: x, pic: C ? undefined : FACE(x), sub: s.voted.includes(x) ? (C ? "voted" : "on list") : x === s.at ? "now" : "…", tap: "w" + i, lbl: C ? `Check whether ${x} is in voted` : `Call ${x} to the table`, cls: x === s.at ? "on" : x === s.now ? "bad" : x === s.new ? "seen" : "" })) },
        { t: "vars", k: "now", more: true, items: s.ans ? [[C ? `counts["${s.ans.p}"]` : `Votes for ${s.ans.p}`, s.ans.n || (C ? "KeyError" : "no such line"), s.ans.n ? "ok" : "bad"]] : s.now ? [[C ? `"${s.now}" in voted` : `${s.now} on the list?`, C ? (s.at ? "False" : "True") : s.at ? "no, may vote" : "yes, no second vote", s.at ? "ok" : "bad"]] : [[C ? "waiting to vote" : "At the table", s.at || "nobody"]] },
        C ? { t: "table", k: "board", cols: ["counts: key", "value"], rows: s.counts.map(([p, n]) => ({ k: p, cells: [w(p), n], cls: p === s.hit ? "seen" : "" })), empty: "{}" }
          : { t: "lines", k: "board", cap: "The board", prose: true, items: s.counts.map(([p, n]) => ({ k: p, pic: SIGN[p], v: p, sub: "| ".repeat(n) + " " + n, cls: p === s.hit ? "seen" : "" })), empty: "no lines yet" },
        { t: "list", k: "voted", more: true, half: true, kind: "plain", cap: C ? "voted, a set" : "Names of those who have voted", items: s.voted.map(x => ({ v: w(x), k: x, cls: x === s.new ? "on" : x === s.now ? "bad" : "" })), empty: C ? "set()" : "no names yet" },
        { t: "bars", k: "looks", more: true, half: true, cap: C ? "Entries looked at so far, for all answers" : "Things looked at so far, for all answers", max: Math.max(12, s.pile, s.dict), items: [{ n: C ? "dict and set" : "Board, list", v: s.dict, cls: "on" }, { n: C ? "only a list" : "Only slips", v: s.pile }] },
      ];
    },
    goals: [
      { n: { e: "Everybody has voted, and the board still has only two lines", c: "Everybody is in " + c("voted") + ", and " + c("counts") + " has only two keys" }, ok: x => x.s.voted.length === x.inp.who.length && x.s.counts.length === 2, by: { acts: ["w4", "p0", "w5", "p1"] },
        hint: { e: "The last two people may still vote. Which places have a line already?", c: "The last names may still vote. Which keys does counts have already?" }, how: { e: "Eli votes for the zoo, and Fay for the lake. Both places have a line already, so each vote is one more mark, and no new line starts.", c: "Eli votes for the zoo and Fay for the lake. Both keys exist, so only their values grow, and no key is added." } },
      { n: { e: "Get an answer about a place that had no line when someone asked before", c: "Read a value with a key that gave a KeyError before" }, ok: x => x.s.fixed, by: { acts: ["w4", "p2", "p2"] },
        hint: { e: "Somebody asked about the park. What has to happen before it gets a line?", c: "Which key gave the KeyError, and what puts it into counts?" }, how: { e: "Eli votes for the park, so it gets a line with one mark. Now the same question has an answer: 1.", c: "<code>vote(\"Eli\", \"park\")</code> stores the key with the value 1. Now <code>counts[\"park\"]</code> gives 1 and no <code>KeyError</code>." } },
      { n: { e: "Ask how many votes a place has, and get 3 or more as the answer", c: "Read a value of 3 or more from " + c("counts") }, ok: x => !!x.s.ans && x.s.ans.n >= 3, by: { acts: ["w4", "p0", "p0"] },
        hint: { e: "First make one line longer. You can ask when nobody stands at the table.", c: "First make one value bigger. You can read it when nobody is waiting to vote." }, how: { e: "Eli votes for the zoo, so its line has 3 marks. Then one look at that line gives the answer, without going through the slips.", c: "Eli's vote makes <code>counts[\"zoo\"]</code> 3. Reading it goes straight to the key, while counting a list would look at all 5 votes." } },
    ],
    think: ["When you catch yourself <b>searching the same list again and again</b>, build a dict or a set once and ask that instead.", "Need something stored for each thing (a count, a price, a list)? Dict. Only \"is it in there?\" Set.", "Always ask what happens the <b>first time</b> a key turns up. <code>d.get(key, 0)</code> or <code>defaultdict</code> is the answer."],
    life: ["The contacts in a phone: choose the name and you have the number.", "A price scanner in a shop: the barcode is the key, the name and price are the value.", "A guest list at a door: the only question is whether a name is on it.", "Finding out who ordered more than once: count the orders by customer, in one pass."],
    map: [["The board", "The dict <code>counts</code>"], ["The name of a place", "A key: it exists only once"], ["The marks behind it", "The value"], ["\"No line means 0\"", "<code>counts.get(place, 0)</code>"], ["The list of names", "The set <code>voted</code>"], ["Going through the slips", "Searching a list: O(n)"]],
    limit: "On a real board, your eyes still search for the right line. A dict doesn't search: it works out from the key itself where the value is stored, so a million keys take about as long as four. A set also keeps no order, so printing it may show the names in another order.",
    pre: `def play(who, places, ops):
    e, at, out, slips, looks, pile = Election(), None, [], [], 0, 0
    for op in ops:
        i = int(op[1:])
        if op[0] == "w":
            if i >= len(who): continue
            seen = e.has_voted(who[i])
            looks += 1
            pile += slips.index(who[i]) + 1 if who[i] in slips else len(slips)
            out.append(seen)
            at = None if seen else who[i]
        elif i < len(places):
            if at:
                e.vote(at, places[i]); slips.append(at); at = None
            else:
                looks += 1; pile += len(slips)
                try: out.append(e.ask(places[i]))
                except KeyError: out.append("KeyError")
    return [e.counts, sorted(e.voted), out, looks, pile]`,
    py: (inp, acts) => `play(${JSON.stringify(inp.who)}, ${JSON.stringify(inp.places)}, ${JSON.stringify(SCRIPT(inp).concat(acts))})`,
    out: r => outOf(r.steps[r.steps.length - 1].s),
  });
})();
// ==== py.errors ====
// try / except / else / finally at a theatre door: which blocks run for each ticket, and where an error goes when nobody there handles it.
(() => {
  const SEATS = { 7: "Ana", 12: "Ben", 20: "Eli" }, CYCLE = ["12", "7x", "30"];
  // the helpers: which error each one takes (all: a bare except), and what they say
  const NETS = { V: { c: "except ValueError:", say: "can't read this", n: "ValueError", e: "Torn ticket", who: "the helper for torn tickets" }, K: { c: "except KeyError:", say: "no such seat", n: "KeyError", e: "Wrong seat", who: "the helper for unknown seats" }, all: { c: "except:", say: "bad ticket", n: "except:", e: "Anything", who: "the helper for anything" } };
  const program = ({ nets, scanner }) => {
    const L = ['SEATS = {7: "Ana", 12: "Ben", 20: "Eli"}', "", "def scan(text):", "    try:", "        number = int(text)", `        name = ${scanner === "typo" ? "SEAT" : "SEATS"}[number]`], at = { read: 5, seat: 6 };
    for (const k of Object.keys(NETS)) if (nets.includes(k)) { L.push("    " + NETS[k].c, `        answer = "${NETS[k].say}"`); at[k] = [L.length - 1, L.length]; }
    L.push("    else:", '        answer = f"welcome, {name}"'); at.ok = L.length;
    L.push("    finally:", '        print("lamp off")'); at.fin = L.length;
    L.push("    return answer"); at.ret = L.length;
    L.push("", "def door(tickets):", "    for text in tickets:"); at.loop = L.length;
    L.push("        answer = scan(text)", '        print(text, "->", answer)'); at.call = L.length - 1; at.out = L.length;
    L.push('    print("everyone is in")'); at.end = L.length;
    return { src: L.join("\n"), at };
  };
  // what really happens to one ticket: the value, or the error, at the line that raises it
  const trial = (text, scanner) => {
    if (!/^-?\d+$/.test(text)) return { err: "ValueError", msg: `invalid literal for int() with base 10: '${text}'`, at: "read" };
    const number = +text;
    if (scanner === "typo") return { err: "NameError", msg: "name 'SEAT' is not defined", at: "seat", number };
    return number in SEATS ? { number, name: SEATS[number] } : { err: "KeyError", msg: String(number), at: "seat", number };
  };
  const taker = (err, nets) => err === "ValueError" && nets.includes("V") ? "V" : err === "KeyError" && nets.includes("K") ? "K" : nets.includes("all") ? "all" : null;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const list = t => t.split(/[\s,;]+/).filter(Boolean), cap = w => w[0].toUpperCase() + w.slice(1);
  PLAY({
    id: "py.errors",
    name: { e: "Who helps when a ticket can't be scanned?", c: "try, except, else and finally" },
    story: { e: "A theatre scans every ticket at its door. If a scan goes wrong, a helper may step in.", c: "<code>door</code> calls <code>scan</code> for each ticket. An error goes to the first <code>except</code> that fits." },
    aim: { e: "See who deals with a problem, and what happens if nobody can.", c: "See which <code>except</code> catches an error, and what an uncaught one does." },
    link: ({ nets }) => ({ e: `Scanning is the try. ${nets.length > 1 ? "Each helper is an except" : "The helper is an except"}: ready for ${nets.includes("all") ? "any problem at all" : "one kind of problem"}. A problem nobody takes is an uncaught exception, and the program stops.`, c: "<code>try</code> holds what may go wrong, <code>except</code> what you do then. An error that fits no <code>except</code> ends the program with a traceback. Read that from the bottom." }),
    task: { e: "Work out who deals with each ticket, and if the queue can go on.", c: "Work out which block runs next, and if the loop goes on." },
    press: { e: "Press a ticket to swap it. Press a helper to call them or send them home. One must stay.", c: "Press a ticket to change it. Press an <code>except</code> to add or remove it. One must stay." },
    watch: { e: "The way of each ticket after its scan. When does one ticket stop the whole queue, and when not?", c: "The path of each ticket through <code>scan</code>. When does an error end the whole loop, and when not?" },
    got: ({ tickets, nets, scanner }) => {
      const errs = list(tickets).map(t => trial(t, scanner).err).filter(Boolean), lost = errs.find(x => !taker(x, nets));
      return lost === "NameError" ? { e: "No helper here knows what to do about a broken scanner, so everything stops. That's good: now somebody will repair it. Helpers are for the problems you expect.", c: "No <code>except</code> here fits a <code>NameError</code>, so the typo ends the program, and the report names line 6. That's what you want with a bug: handle the errors you expect, and let the others come out." }
        : !lost && errs.includes("NameError") ? { e: "The helper for anything says \"bad ticket\", whatever is wrong. So the queue keeps moving, but every visitor is sent away, and nobody learns that the scanner is broken.", c: "A bare <code>except:</code> catches every error, even the one from your own typo in line 6. The program runs to its end, turns every ticket away and never reports the typo. So name the errors you expect, and let the others come out." }
        : { e: "One bad ticket doesn't have to end the evening: a helper who knows the problem sends back only this one, and the queue moves on. If nobody can help, everything stops. The lamp goes off in both cases.", c: "An error jumps straight to the first <code>except</code> that fits. The rest of the <code>try</code> is skipped, and the loop goes on. If none fits, the error leaves <code>scan</code> and ends the program. <code>finally</code> runs in both cases." };
    },
    quiz: { q: { e: "This time, a problem that no helper knows goes to the door, then to the office, then to the director. When does it stop the evening?", c: "<code>a()</code> calls <code>b()</code>, and <code>b()</code> calls <code>c()</code>. An error comes up in <code>c()</code>, and no <code>except</code> there fits. When does this error end the program?" },
      opts: [{ e: "As soon as no helper at the scanner knows it", c: "At once, because c() didn't catch it" }, { e: "Only if nobody on this way can deal with it", c: "Only if no except on the way up fits" }, { e: "Never, somebody will let the visitor in", c: "Never, because b() gets None and goes on" }], a: 1,
      why: { e: "A problem is passed on until somebody can deal with it. Then the evening goes on. So a helper doesn't have to know everything, as long as somebody further up does.", c: "The error leaves <code>c()</code>, then <code>b()</code>, then <code>a()</code>, until an <code>except</code> fits. From there the program goes on. So catch an error where you know what to do about it, not everywhere." } },
    start: { tickets: "12, 7x, 30, 20", nets: ["V"], scanner: "works" },
    inputs: [
      { k: "tickets", n: { e: "Tickets in the queue", c: "tickets" }, t: "text", max: 34 },
      { k: "scanner", n: { e: "The scanner", c: "Line 6 says" }, t: "pick", opts: [["works", { e: "works", c: "SEATS (right)" }], ["typo", { e: "is broken", c: "SEAT (a typo)" }]] },
    ],
    check: ({ tickets, nets }, T = list(tickets)) => !nets.length ? "One of the three has to stay. (Python wants an except before an else.)" : !T.length || T.length > 4 ? "Give 1 to 4 tickets." : T.every(t => /^-?[0-9A-Za-z?.]{1,5}$/.test(t)) ? "" : "A ticket has 1 to 5 letters, digits, dots or question marks. Put commas between tickets.",
    turn: { inp: { tickets: "30, 20, 7x, 12", nets: ["K"], scanner: "works" }, e: "Tonight another helper is here: the one for unknown seats. Which ticket stops the evening now?", c: "Now only <code>KeyError</code> is caught. Which ticket ends the loop this time?" },
    tries: [
      { n: { e: "Two helpers", c: "Catch both errors" }, inp: { tickets: "12, 7x, 30, 20", nets: ["V", "K"], scanner: "works" } },
      { n: { e: "Broken scanner, helper for anything", c: "Bare except hides a typo" }, inp: { tickets: "12, 7, 20", nets: ["all"], scanner: "typo" } },
      { n: { e: "Broken scanner, two helpers", c: "The typo comes out" }, inp: { tickets: "7x, 12, 20", nets: ["V", "K"], scanner: "typo" } },
    ],
    random(r) { const T = ["7", "12", "20", "7x", "30", "1?", "5", "12.5"], nets = Object.keys(NETS).filter(() => r() < .5); return { tickets: Array.from({ length: 2 + Math.floor(r() * 3) }, () => T[Math.floor(r() * T.length)]).join(", "), nets: nets.length ? nets : ["V"], scanner: r() < .8 ? "works" : "typo" }; },
    hint: { e: "A ticket can be good, torn or for an unknown seat. You can also type your own.", c: "The code changes with every <code>except</code> you remove or put back." },
    code: inp => program(inp).src,
    run({ tickets, nets, scanner }, add) {
      const L = program({ nets, scanner }).at, out = [], said = [], fate = [], asked = {}; let k = 0, died = null;
      const T = list(tickets), once = (key, q) => asked[key] ? null : (asked[key] = 1, q);
      const s = (o = {}) => ({ now: null, at: null, went: [], vars: [], out, said, fate, msg: null, dead: null, ...o });
      add([L.loop], s(), `Three seats were sold tonight: 7, 12 and 20. The scanner has a lamp that shines during each scan. ${cap(and(nets.map(n => NETS[n].who)))} ${nets.length > 1 ? "stand" : "stands"} ready.`, `<code>door</code> takes the tickets one by one. Nothing in <code>door</code> itself catches errors.`);
      for (let i = 0; i < T.length; i++) {
        const t = T[i], r = trial(t, scanner), vars = [["text", `'${t}'`]].concat(r.number === undefined ? [] : [["number", r.number]]), torn = r.err === "ValueError";
        if (!r.err) {
          vars.push(["name", r.name]);
          add([L.call, L.read, L.seat], s({ now: i, at: "try", went: ["try"], vars, msg: { k: ++k, v: t, a: "in", b: "try" } }), `The scanner reads ${t} and finds the seat: it's ${r.name}'s. ${fate.length ? "No problem here, so no helper is needed." : "Nothing went wrong, so no helper is needed."}`, `Both lines of the <code>try</code> run without an error, so every <code>except</code> is skipped.`);
          said.push(`${t}: welcome, ${r.name}`);
          add([L.ok], s({ now: i, at: "else", went: ["try", "else"], vars: vars.concat([["answer", `welcome, ${r.name}`]]), msg: { k: ++k, v: "fine", a: "try", b: "else", cls: "ok" } }), `The scan went well, so the welcome is said. That only happens when nothing at all went wrong.`, `<code>else</code> runs because the <code>try</code> finished without an exception.`);
          fate[i] = "ok"; out.push("lamp off", `${t} -> welcome, ${r.name}`);
          add([L.fin, L.ret, L.out], s({ now: i, at: "fin", went: ["try", "else", "fin"], vars: vars.concat([["answer", `welcome, ${r.name}`]]), msg: { k: ++k, v: "done", a: "fin", b: "next", cls: "ok" } }), `The lamp goes off, as after every scan, and ${r.name} goes in.`, `<code>finally</code> runs, then <code>scan</code> returns its answer and <code>door</code> prints it.`);
          continue;
        }
        const who = taker(r.err, nets), bug = r.err === "NameError", short = { ValueError: "torn?", KeyError: "no seat", NameError: "broken!" }[r.err];
        const E = { ValueError: `The scanner can't make a number out of ${t}. It gives up right there and calls out: "I can't read this!"`, KeyError: `The scanner reads ${t}, but there's no such seat. It calls out: "I don't know this seat!"`, NameError: `The number ${t} can be read, but the scanner itself is broken. It calls out: "I can't find my list of seats!"` }[r.err];
        add(torn ? [L.call, L.read] : [L.call, L.read, L.seat], s({ now: i, at: "try", went: ["try"], vars, err: r.err, bad: true, msg: { k: ++k, v: t, a: "in", b: "try" } }), E, { ValueError: `<code>int('${t}')</code> raises <code>ValueError</code>: this text isn't a whole number.`, KeyError: `<code>int</code> worked, but <code>SEATS[${r.number}]</code> raises <code>KeyError</code>: the dict has no such key.`, NameError: `<code>SEAT</code> is a typo for <code>SEATS</code>, so line 6 raises <code>NameError</code>. That's a bug in the code, whatever the ticket says.` }[r.err],
          bug ? once("bug", { q: { e: "The scanner has lost its list of seats, but the next number can be read. Whose fault will it look like?", c: "Line 6 has a typo: <code>SEAT</code>. What kind of error does the next number cause now?" }, opts: who ? [{ e: "The scanner's", c: "None, Python guesses SEATS" }, { e: "The visitor's: \"bad ticket\"", c: "One that the bare except swallows" }] : [{ e: "Nobody's, the scan works anyway", c: "None, Python guesses SEATS" }, { e: "The scanner's, and everybody will notice", c: "One that no except here expects" }], a: 1, why: who ? { e: "The helper for anything has one answer for everything, so nobody hears that the scanner is broken.", c: "A bare <code>except:</code> catches every error, even your own typos. That's how bugs stay hidden." } : { e: "Nobody here knows this kind of problem, so it comes out into the open.", c: "<code>NameError</code> means a bug. It's good that nobody catches it: now you can see it and fix it." } }) : null);
        if (who) {
          said.push(`${t}: ${NETS[who].say}`);
          const V = [...vars, ["answer", NETS[who].say]];
          add(L[who], s({ now: i, at: who, went: ["try", who], vars: V, err: r.err, msg: { k: ++k, v: short, a: "try", b: who, cls: "bad" } }), bug ? `The helper for anything says "bad ticket". That blames the visitor, and nobody learns that the scanner is broken.` : who === "all" ? `The helper for anything takes it, and can only say "bad ticket". The visitor doesn't learn what is wrong.` : `${cap(NETS[who].who)} knows this problem and says: "${NETS[who].say}".${torn ? " The rest of the scan is skipped." : ""}`,
            bug ? `The bare <code>except:</code> catches <code>NameError</code> too. The bug in line 6 stays, and nobody sees it.` : `${who === "all" ? "The bare <code>except:</code> takes any error, so its answer has to be vague." : `<code>${NETS[who].c}</code> fits.`} The rest of the <code>try</code> is skipped, and so is <code>else</code>.`,
            torn ? once("skip", { q: { e: "It couldn't read the ticket. What about the second part of the scan, finding the seat?", c: `<code>int('${t}')</code> failed. What about the next line, <code>name = SEATS[number]</code>?` }, opts: [{ e: "It's tried anyway", c: "It runs, with number = None" }, { e: "It's skipped, a helper comes at once", c: "It's skipped" }, { e: "It's done after the helper is finished", c: "It runs after the except block" }], a: 1, why: { e: "Without a number there's nothing to look up. A scan that went wrong is never picked up again half way.", c: "An exception jumps out of the <code>try</code> at once, and Python never goes back into it." } })
              : !bug && i < T.length - 1 ? once("taken", { q: { e: `Tonight ${NETS[who].who} is here. What happens to the visitors behind this one?`, c: `<code>${NETS[who].c}</code> fits this error. What happens to the tickets after this one?` }, opts: [{ e: "They are scanned as usual", c: "The loop goes on with them" }, { e: "They are sent home as well", c: "They get the same answer" }, { e: "The evening stops for everybody", c: "The program ends before them" }], a: 0, why: { e: "The problem is dealt with, so it only costs this one visitor the evening.", c: "A caught error is over. <code>scan</code> returns an answer, and the loop never notices that anything went wrong." } }) : null);
          fate[i] = "help"; out.push("lamp off", `${t} -> ${NETS[who].say}`);
          add([L.fin, L.ret, L.out], s({ now: i, at: "fin", went: ["try", who, "fin"], vars: V, msg: { k: ++k, v: "done", a: "fin", b: "next", cls: "ok" } }), i < T.length - 1 ? bug ? "The lamp goes off, and the queue moves on as if nothing were wrong." : "The lamp goes off, and the queue moves on. One bad ticket doesn't stop the others." : "The lamp goes off. That was the last ticket.", `The error is dealt with, so <code>finally</code> runs and <code>scan</code> returns normally. ${i < T.length - 1 ? "The loop goes on." : "That was the last one."}`);
          continue;
        }
        fate[i] = "bad"; out.push("lamp off");
        const here = and(nets.map(n => NETS[n].who));
        add([L.fin], s({ now: i, at: "fin", went: ["try", "fin"], vars, err: r.err, bad: true, msg: { k: ++k, v: short, a: "try", b: "fin", cls: "bad" } }), `${cap(here)} can't help with this. The lamp still goes off, because that happens after every scan, good or bad.`, `No <code>except</code> here fits a <code>${r.err}</code>. On the way out <code>finally</code> still runs, but <code>return</code> isn't reached.`,
          { q: { e: `Nobody here can help with this. The lamp of the scanner is still on. Does it go off?`, c: `No <code>except</code> here fits <code>${r.err}</code>. Does <code>print("lamp off")</code> still run?` }, opts: [{ e: "Yes, before anything else happens", c: "Yes, before the error leaves scan" }, { e: "No, everyone stops at once", c: "No, the program stops at line " + (torn ? L.read : L.seat) }, { e: "Only if somebody helps", c: "Only if an except fits" }], a: 0, why: { e: "Some things must be tidied up whatever happens. That's what this last job is for.", c: "<code>finally</code> runs on every way out: after success, after an <code>except</code>, and on the way to a crash." } });
        died = { err: r.err, msg: r.msg, line: torn ? L.read : L.seat }; const left = T.length - 1 - i;
        add([], s({ now: i, at: "stop", went: ["try", "fin"], vars, err: r.err, bad: true, dead: died, msg: { k: ++k, v: short, a: "fin", b: "stop", cls: "bad" } }), `The problem goes to the people at the door, and they have no plan either. So the evening stops${left ? `, and ${left === 1 ? "the last visitor is" : `${left} visitors are`} never scanned` : ""}.${bug ? " But now everybody knows that the scanner is broken." : ""}`,
          `The error leaves <code>scan</code>, then <code>door</code>, and the program ends. Its report names the error, <code>${r.err}</code>, and the place, line ${died.line}.`,
          left ? { q: { e: `Good or bad, ${left === 1 ? "one more visitor is" : `${left} more visitors are`} waiting. What happens to them?`, c: `The error leaves <code>scan</code>, and <code>door</code> doesn't catch it. What about the ${left === 1 ? "ticket" : left + " tickets"} after it?` }, opts: [{ e: "The scanner goes on with the next one", c: "The loop goes on with the next one" }, { e: "They wait until this one is solved", c: "The loop tries this ticket again" }, { e: "The evening is over for them too", c: "They are never scanned" }], a: 2, why: { e: "A problem nobody takes stops everything, not only this ticket.", c: "An uncaught exception ends the whole program. One bad row in a file can cost you all the good rows after it." } } : null);
        return { out, died };
      }
      out.push("everyone is in");
      const hid = scanner === "typo" && T.some(t => /^-?\d+$/.test(t)), lost = hid && T.some(t => +t in SEATS);
      add([L.loop, L.end], s({ at: "end" }), hid ? `The evening ends quietly, and ${lost ? "good tickets were turned away" : "nobody knows that the scanner is broken"}. A helper for anything hides the one problem you needed to hear about.` : fate.includes("help") ? "Everyone in the queue was scanned. A bad ticket got its answer, and the evening went on." : "Everyone got in, and no helper had anything to do.", hid ? "No crash and no report. <code>except:</code> turned a bug you could fix in a minute into one you may never notice." : `The loop reached its end${fate.includes("help") ? ", because every error was caught inside the call for its own ticket" : ""}.`);
      return { out, died };
    },
    draw(s, { inp, code }) {
      const T = list(inp.tickets), here = k => k === s.at ? (s.bad && k === "try" || k === "stop" ? "bad" : k in NETS ? "wait" : "on") : s.went.includes(k) ? "seen" : "";
      const net = (k, x) => { const on = inp.nets.includes(k), v = code ? NETS[k].n : NETS[k].e; return { k, x, y: Y, v, box: true, bw: 84, tap: "n" + k, lbl: `${code ? NETS[k].c.replace(":", "") : cap(NETS[k].who)}, ${on ? "there. Press to take away" : "not there. Press to add"}`, sub: on ? undefined : code ? "removed" : "at home", cls: !on ? "dim" : here(k) }; };
      // everyday: the people stand above their signs, and the lines go in at the top and out at the bottom
      const Y = code ? 98 : 118, F = code ? 176 : 190, Z = code ? 226 : 238, P = k => code ? k : "f" + k, man = (k, x, pic, cls) => ({ k: "f" + k, x, y: Y - 35, v: "", pic, pw: 36, cls });
      const e = (a, b, on) => ({ a, b, dir: true, cls: on ? "on" : "" }), w = k => s.went.includes(k), d = s.dead;
      return [
        { t: "cells", can: code ? "Press a ticket to change it" : "Press a ticket to swap it", cap: code ? "tickets" : "The queue", items: T.map((t, i) => ({ v: t, pic: code ? undefined : "ticket", tap: "t" + i, lbl: `Ticket ${t}. Press to change it`, sub: s.fate[i] ? { ok: "in", help: "sent back", bad: "stopped" }[s.fate[i]] : i === s.now ? "now" : d ? "never" : undefined, cls: d && i === s.now ? "bad" : i === s.now ? "on" : s.fate[i] ? "seen" : d ? "dim" : "" })) },
        { t: "graph", can: code ? "Press an except to add or remove it" : "Press a helper to call them or send them home", h: code ? 246 : 258, mw: 480, cap: code ? "The way through scan()" : "The way of a ticket. Each helper has a sign.", alt: "The way of a ticket through try, except, else and finally", nodes: [{ k: "in", x: 40, y: 26, v: "", r: 1 }, { k: "try", x: 180, y: 26, v: code ? "try" : "Scan the ticket", box: true, bw: code ? 90 : 128, cls: here("try") }, ...(code ? [] : [["V", 46], ["K", 134], ["all", 226]].map(([k, x]) => man(k, x, "worker", inp.nets.includes(k) ? here(k) : "dim")).concat(man("else", 314, "door", here("else")), { k: "lamp", x: 115, y: F, v: "", pic: "lamp", pw: 36, cls: here("fin") })), net("V", 46), net("K", 134), net("all", 226), { k: "else", x: 314, y: Y, v: code ? "else" : "Welcome", box: true, bw: 78, cls: here("else") }, { k: "fin", x: 180, y: F, v: code ? "finally" : "Lamp off", box: true, bw: 92, cls: here("fin") }, { k: "next", x: 74, y: Z, v: code ? "return answer" : "Next ticket", box: true, bw: 124, cls: s.msg && s.msg.b === "next" ? "ok" : "" }, { k: "stop", x: 286, y: Z, v: code ? "to door()" : "All stops", box: true, bw: 104, cls: here("stop") }],
          edges: [e("in", "try"), ...inp.nets.flatMap(k => [e("try", P(k), w(k)), e(k, "fin", w(k) && w("fin"))]), e("try", P("else"), w("else")), e("else", "fin", w("else") && w("fin")), { ...e("try", "fin", w("fin") && s.err), k: "through" }, e("fin", "next", s.msg && s.msg.b === "next"), e("fin", "stop", d)], msgs: s.msg ? [{ ...s.msg, b: s.msg.b in NETS || s.msg.b === "else" ? P(s.msg.b) : s.msg.b }] : [] },
        code && !d ? { t: "vars", k: "in", more: true, cap: "Inside scan()", items: s.vars.length ? s.vars.concat(s.bad ? [["error", s.err, "bad"]] : []) : [["text", "none yet"]] } : null,
        { t: "lines", k: "said", more: true, cap: code ? (d ? "The report of the crash (scan is gone)" : "Printed") : "Heard at the door", items: code ? (d ? [] : s.out.slice(-2)).map((v, i, A) => ({ k: "o" + (s.out.length - A.length + i), v })).concat(d ? [{ k: "t1", v: "Traceback (most recent call last):" }, { k: "t2", v: `  line ${program(inp).at.call}, in door` }, { k: "t3", v: `  line ${d.line}, in scan` }, { k: "t4", v: `${d.err}: ${d.msg}`, cls: "bad" }] : [])
          : s.said.slice(-2).map((v, i, A) => ({ k: "o" + (s.said.length - A.length + i), v })).concat(d ? [{ k: "x", v: { ValueError: `Unreadable ticket: ${T[s.now]}. Who can help?`, KeyError: `Unknown seat: ${T[s.now]}. Who can help?`, NameError: "The scanner is broken!" }[d.err], cls: "bad" }] : []), empty: "nothing yet" },
      ];
    },
    tap(k, s, inp) {
      if (k[0] === "n") { const n = k.slice(1); inp.nets = Object.keys(NETS).filter(x => x === n ? !inp.nets.includes(n) : inp.nets.includes(x)); }
      else { const i = +k.slice(1), T = list(inp.tickets); T[i] = CYCLE[(CYCLE.indexOf(T[i]) + 1) % 3]; inp.tickets = T.join(", "); }
      return { inp };
    },
    goals: [
      { n: { e: "Have a torn ticket and an unknown seat, scan everybody, and don't use the helper for anything", c: "Get through a ValueError and a KeyError without a bare except" }, ok: x => x.end && !x.result.died && x.inp.scanner === "works" && !x.inp.nets.includes("all") && ["ValueError", "KeyError"].every(e => list(x.inp.tickets).some(t => trial(t, "works").err === e)), by: { inp: { tickets: "12, 7x, 30, 20", nets: ["V", "K"], scanner: "works" } },
        hint: { e: "Each kind of problem needs a helper who knows it. How many kinds are in the queue?", c: "Each kind of error needs its own except. How many kinds are there?" }, how: { e: "It calls the helper for unknown seats as well. Now 7x and 30 each find somebody who knows the problem, so the whole queue is scanned.", c: "It adds <code>except KeyError</code>. Now <code>'7x'</code> and <code>'30'</code> each find an <code>except</code> that fits, so the loop reaches its end." } },
      { n: { e: "Break the scanner so that good visitors are sent away and nobody finds out why", c: "Hide the typo: wrong answers for good tickets, and no crash" }, ok: x => x.end && !x.result.died && x.inp.scanner === "typo" && list(x.inp.tickets).some(t => +t in SEATS), by: { inp: { tickets: "12, 7, 20", nets: ["all"], scanner: "typo" } },
        hint: { e: "Which helper has the same answer for every problem, even for a broken scanner?", c: "Which except also catches the NameError from a typo?" }, how: { e: "The helper for anything also takes the problem of the broken scanner, and says \"bad ticket\" to everybody. So nothing stops, and nobody learns what is broken.", c: "A bare <code>except:</code> also catches the <code>NameError</code> from the typo. Every ticket gets \"bad ticket\", and no traceback shows the bug." } },
      { n: { e: "Find a ticket that is a proper number, and the scanner still can't read it", c: "Find a text that is a number, but int() still raises ValueError" }, ok: x => x.end && list(x.inp.tickets).some(t => isFinite(+t) && !/^0[a-z]/i.test(t) && trial(t, "works").err === "ValueError"), by: { inp: { tickets: "12, 12.5, 20", nets: ["V"], scanner: "works" } },
        hint: { e: "Seat numbers are whole numbers. What other kinds of number can you write?", c: "int() reads whole numbers from text. What other numbers can you write?" }, how: { e: "It puts 12.5 in the queue. That's a number, but not a whole one, and the scanner can only read whole numbers.", c: "<code>int('12.5')</code> raises <code>ValueError</code>: from text, <code>int</code> reads only whole numbers. <code>float('12.5')</code> would work." } },
    ],
    think: ["For each line ask: <b>what can go wrong here that I expect?</b> Catch exactly that, by name, and let everything else come out.", "Keep the <code>try</code> short: only the lines that can fail. What comes after success belongs in <code>else</code>.", "Many items to work through? Put the <code>try</code> <b>inside</b> the loop, so that one bad item can't stop the good ones.", "Read an error report from the bottom: what happened, then where."],
    life: ["A cash machine that can't read your card gives it back and is ready for the next person.", "Reading a file that people typed by hand: skip and list the bad rows, keep the good ones.", "Closing a file or a connection has to happen even when the work with it failed. <code>finally</code> and <code>with</code> do that."],
    map: [["Scanning the ticket", "<code>try</code>"], ["\"I can't read this!\"", "An exception: <code>ValueError</code>"], ["A helper for one kind of problem", "<code>except ValueError</code>"], ["The helper for anything", "A bare <code>except:</code>"], ["The welcome, only if all went well", "<code>else</code>"], ["The lamp goes off every time", "<code>finally</code>"], ["The evening stops", "An uncaught exception and its traceback"]],
    limit: "People at a real door would find some way to help. Python doesn't improvise: if no <code>except</code> fits, here or in any function that called this one, the program ends.",
    pre: `import sys, traceback
lines = []
def print(*a): lines.append(" ".join(map(str, a)))
def show(tickets):
    lines.clear(); died = None
    try: door(tickets)
    except Exception as e:
        died = {"err": type(e).__name__, "msg": str(e), "line": traceback.extract_tb(e.__traceback__)[-1].lineno}
    return {"out": lines[:], "died": died}`,
    py: ({ tickets }) => `show(${JSON.stringify(list(tickets))})`,
  });
})();
// ==== py.files ====
// A file and its modes: a notebook that is read, added to, started afresh (which empties it first) or only created when there is none.
(() => {
  const DAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], PATH = "cat.txt", OLD = "Mon Ana\nTue Ben\n";
  const START = { names: ["Cho", "Dev", "Eli"], nl: "yes", has: "yes", first: ["a", "r", "w"] };
  const rows = t => t === "" ? [] : (t.endsWith("\n") ? t.slice(0, -1) : t).split("\n"), n = (x, w) => `${x} ${w}${x === 1 ? "" : "s"}`;
  const MODE = { a: "add at the end", x: "only if none yet", w: "start afresh", r: "just read" };
  const once = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);

  function press(s, key, add, inp) {
    const line = `${DAY[s.day % 7]} ${inp.names[(s.day - 2) % inp.names.length]}`, had = s.file, old = had === null ? [] : rows(had), nl = inp.nl === "yes", mode = key === "w5" ? "w" : key, glued = had && !had.endsWith("\n");
    Object.assign(s, { open: null, pen: null, gone: [], fresh: false, msg: null, note: null, done: false }); const send = (v, back, cls) => { s.msg = { k: ++s.n, v, a: back ? "file" : "you", b: back ? "you" : "file", cls, stop: .5 }; };
    const fail = (err, e) => { s.log.push(err); s.note = { e, c: err, bad: true }; s.open = null; s.pen = null; s.done = true; };
    if (key === "rm") {
      s.file = null; s.out = []; s.log.push("ok"); s.done = true; s.gone = old; s.note = { e: "Thrown away", c: "deleted" };
      add(null, s, `The notebook goes into the bin, and ${old.length ? "every line with it" : "it was empty anyway"}. Now there's no notebook on the shelf at all.`, `<code>Path("${PATH}").unlink()</code> deletes the file. A missing file isn't the same as an empty one, as the next <code>open</code> will show.`); return;
    }
    if (key === "r") {
      s.out = [];
      if (had === null) {
        send("not there", false, "bad"); fail("FileNotFoundError", "There's nothing to read");
        add([6], s, "There's no notebook, so there's nothing to read. Opening just to read never makes a new one.", `<code>open</code> with <code>"r"</code> raises <code>FileNotFoundError</code>. Reading never creates a file.`, once(s, "rnone", { q: { e: "There's no notebook on the shelf. What happens if you want to read it?", c: `<code>${PATH}</code> doesn't exist. What does opening it with <code>"r"</code> do?` }, opts: [{ e: "You get a new, empty one", c: "It gives an empty file" }, { e: "It doesn't work", c: "It raises an error" }], a: 1, why: { e: "You can't read what isn't there. Only the ways that write can start a new one.", c: `<code>"w"</code>, <code>"a"</code> and <code>"x"</code> can create a file. <code>"r"</code> can't.` } })); return;
      }
      s.open = "r"; s.pen = 0; send("open");
      add([6], s, "You open the notebook at the first page, only to read. Nothing in it can change this way.", `<code>open(path)</code> without a mode means <code>"r"</code>. It starts at the first letter.`);
      s.out = old.slice(); s.pen = old.length; if (old.length) send(n(old.length, "line"), true, "ok");
      add(old.length ? [7, 8] : [7], s, old.length ? "You read one line after the other, so you never have to remember the whole book. The notebook stays as it was." : "The notebook is there, but its pages are empty. That's not a mistake, there's just nothing to read.", old.length ? `The loop holds one line at a time, so a huge file is no problem. ${glued ? "The last line has no <code>\\n</code>, because nobody wrote one." : "Each line still ends in <code>\\n</code>, and <code>strip()</code> takes it off."}` : "The file is empty, so the loop runs zero times. That's no error.",
        old.length && s.day > 2 ? once(s, "count", { q: { e: "You are going to read the whole notebook. How many lines will you find?", c: `Lines were written to <code>${PATH}</code> before. How many does the loop find now?` }, opts: [...new Set([1, 2, 3, old.length])].map(String), a: [...new Set([1, 2, 3, old.length])].indexOf(old.length), why: { e: "Adding keeps the lines that were there. Only starting afresh throws them away.", c: `<code>"a"</code> keeps what was there, and only <code>"w"</code> empties the file.` } }) : null);
      s.open = null; s.pen = null; s.msg = null; s.log.push(old.slice()); s.done = true; s.note = { e: "Read and closed", c: "closed" };
      add([6], s, "You close it and put it back. You opened it only to read, so there was no way to write anything in it.", "The <code>with</code> block ends, and that closes the file.",
        once(s, "ro", { q: { e: "You opened it only to read. Could you write a line now, before closing it?", c: `The file is open with <code>"r"</code>. Would <code>f.write(...)</code> work now?` }, opts: [{ e: "Yes, it lands at the end", c: "Yes, it writes at the end" }, { e: "Yes, but over the first line", c: "Yes, it overwrites the start" }, { e: "No, this way is only for reading", c: "No, it raises an error" }], a: 2, why: { e: "You decide what you want to do when you open it. To write, you have to open it again in another way.", c: `The mode is fixed when the file is opened. In <code>"r"</code>, <code>write</code> raises <code>UnsupportedOperation: not writable</code>.` } })); return;
    }
    s.out = [];
    if (key === "x" && had !== null) {
      send("refused", false, "bad"); fail("FileExistsError", "Refused: there is one already");
      add([2], s, `A notebook is there already, so you stop before touching it. ${!old.length ? "Even an empty one counts" : old.length === 1 ? "Its line is safe" : old.length === 2 ? "Both lines are safe" : `All ${old.length} lines are safe`}, and today's line isn't written.`, `<code>"x"</code> raises <code>FileExistsError</code> instead of touching the old file. <code>f.write</code> is never reached.`, !old.length ? null : once(s, "xhas", { q: { e: "This way is for new notebooks only, and one is there already. What happens to its lines?", c: `<code>${PATH}</code> exists, and you open it with <code>"x"</code>. What happens to its content?` }, opts: [{ e: "Nothing at all", c: "Nothing, open raises an error" }, { e: "They are replaced", c: "It is replaced" }, { e: "The new line goes under them", c: "The new line is added to it" }], a: 0, why: { e: "It would rather do nothing than destroy something. That makes it the careful way to start.", c: `<code>"x"</code> means: create, or fail. It can never overwrite a file.` } })); return;
    }
    s.open = mode; send("open");
    if (mode === "w") { s.gone = old; s.file = ""; s.pen = 0; }
    else if (mode === "a") { s.file = had || ""; s.pen = rows(s.file).length; } else { s.file = ""; s.pen = 0; }
    add([2], s, mode === "w" ? (old.length ? `Now you open it to start afresh, and that means: first tear out every page. The old ${old.length === 1 ? "line is" : "lines are"} gone <b>before</b> you have written a word.` : had === null ? "There's no notebook, so you take a new one. Nothing could be lost." : "The notebook was empty already, so nothing is lost.") : mode === "a" ? (had === null ? "There's no notebook yet, so you take a new one. Adding works even with nothing to add to." : had === "" ? "The pages are empty, so the end is also the start: you put your pen at the top." : `You open the notebook to add something, so you put your pen ${glued ? "right behind the last word, because that line was never ended" : "under the last line"}. What's there stays there.`) : "There's no notebook, so you may take a new one. This is the way that can never destroy an old one.",
      mode === "w" ? (old.length ? `<code>open</code> with <code>"w"</code> empties the file at once. <code>f.write</code> hasn't run yet, and the old content is already gone.` : had === null ? `<code>"w"</code> creates the file if it doesn't exist.` : `<code>"w"</code> empties the file, but it had nothing in it.`) : mode === "a" ? (had === null ? `<code>"a"</code> creates the file if it doesn't exist. Only <code>"r"</code> insists that it is there.` : `<code>"a"</code> means append: every <code>write</code> goes to the end, and nothing is erased.`) : `<code>"x"</code> creates the file. It would have raised an error if there had been one.`,
      mode === "a" && had === null ? once(s, "anone", { q: { e: "There's no notebook. What happens if you want to add a line?", c: `<code>${PATH}</code> doesn't exist. What does opening it with <code>"a"</code> do?` }, opts: [{ e: "You start a new one", c: "It creates the file" }, { e: "It doesn't work, like reading", c: "It raises FileNotFoundError" }], a: 0, why: { e: "Adding to nothing gives you the first line.", c: `<code>"a"</code> is safe both ways: it creates a missing file and never erases an existing one.` } })
        : mode === "a" && had ? once(s, "a", { q: { e: "You open the notebook to add something. Where does your pen go?", c: `The file is opened with <code>"a"</code>. Where will <code>write</code> put the text?` }, opts: [{ e: "At the top of the first page", c: "At the start of the file" }, { e: "Where you stopped reading last time", c: "Where the last read stopped" }, { e: "After the last thing written", c: "After the last letter" }], a: 2, why: { e: "Adding always happens at the end, so nothing old is touched.", c: `<code>"a"</code> always writes at the end, wherever that is now.` } })
          : mode === "w" && old.length ? once(s, "w", { q: { e: `You open it to "start afresh". You haven't written anything yet. What is in the notebook now?`, c: `The file has just been opened with <code>"w"</code>, and nothing is written yet. What does it hold?` }, opts: [{ e: "The old lines, until you write", c: "The old content, until write runs" }, { e: "Nothing any more", c: "Nothing, it is empty" }, { e: "The old lines, crossed out", c: "The old content, marked as deleted" }], a: 1, why: { e: "Starting afresh means empty pages first. It happens on opening, not on writing.", c: `<code>"w"</code> empties the file inside <code>open</code>. Many people lose data because they expect it later.` } }) : null);
    const q3 = glued && mode === "a" ? once(s, "glue", { q: { e: `Last time you didn't start a new line at the end. You write "${line}". What does the page look like?`, c: `The file doesn't end in <code>\\n</code>. What does it look like after <code>f.write</code>?` }, opts: [{ e: "The new day has its own line", c: "The new text has its own line" }, { e: "Two days are stuck together in one line", c: "Two entries are on the same line" }], a: 1, why: { e: "A pen goes on exactly where it stopped. You have to start the new line yourself.", c: "<code>write</code> puts down exactly the letters you give it. It never adds a line break, unlike <code>print</code>." } }) : null;
    if (key === "w5") {
      s.gone = []; send("broken", false, "bad"); fail("TypeError", old.length ? "Pen broke. Old lines gone too" : "Pen broke. Nothing written");
      add([3], s, `The pen breaks before the first word. The notebook gets closed properly anyway${old.length ? ", but the torn-out pages don't come back" : ""}.`, `The text is the number 5 and not a string, so this line raises <code>TypeError</code>. <code>with</code> still closes the file${old.length ? ", but the old content is lost" : ""}.`, old.length ? once(s, "w5", { q: { e: "Now the pen breaks before you can write a word. What do you have left?", c: "Now line 3 raises an error, before anything is written. What does the file hold?" }, opts: [{ e: "The old lines, since nothing new came", c: "The old content, open is undone" }, { e: "Empty pages", c: "Nothing" }, { e: "No notebook at all", c: "The file is deleted" }], a: 1, why: { e: "Tearing out was the first thing you did. Nobody glues the pages back in.", c: `<code>with</code> promises to close the file. It doesn't promise to undo anything.` } }) : null); return;
    }
    s.gone = []; s.file += line + (nl ? "\n" : ""); s.day++; s.fresh = true; send(line, false, "ok"); s.pen = null; s.open = null; s.log.push("ok"); s.done = true; const now = rows(s.file).length;
    s.note = { e: "Written and closed", c: "closed" };
    add([3], s, `You write "${line}"${glued && mode === "a" ? ", and it lands right behind the last word" : ""}. ${nl ? "Then you start a new line for the next person." : "You don't start a new line after it."} The notebook goes back on the shelf.`, `<code>f.write</code> puts down ${nl ? `the text and <code>\\n</code>, the line break it would never add by itself` : `exactly these ${line.length} characters, and no line break`}. Then <code>with</code> closes the file${now === 1 && old.length > 1 ? ", which now has one line" : ""}.`, q3);
  }
  PLAY({
    id: "py.files",
    name: { e: "You open the notebook: what happens to the old lines?", c: "A file and its modes: r, w, a, x" },
    story: { e: "Whoever feeds the cat writes a line in the notebook on the shelf.", c: "Each button runs <code>add_line</code> or <code>show</code>. The mode decides what <code>open</code> does to the file." },
    aim: { e: "See which way of opening a file keeps the old lines, and which one throws them away.", c: "See which mode keeps the old content of a file, and which one empties it." },
    link: { e: "The notebook is a file, and each way to open it is a mode: adding is \"a\", starting afresh is \"w\", only reading is \"r\". Putting it back on the shelf closes the file.", c: "<code>open(path, mode)</code> decides what happens to the old content: <code>\"r\"</code> only reads, <code>\"a\"</code> adds at the end, <code>\"w\"</code> empties the file first. <code>with</code> closes it." },
    task: { e: "Find out what happens to the old lines each time the notebook is opened.", c: "Find out what each mode does to the old lines in <code>cat.txt</code>." },
    watch: ({ has }) => has === "no" ? { e: "The empty place on the shelf. Which way of opening puts a new notebook there, and which one doesn't?", c: "The file that doesn't exist. Which mode creates it, and which one raises an error?" }
      : { e: "The old lines in the notebook. What happens to them when you open it? And when you write?", c: "The old lines in <code>cat.txt</code>. What does <code>open</code> do to them, and what does <code>write</code> do?" },
    got: ({ nl, has, first }) => nl === "no" ? { e: "The pen goes on exactly where it stopped, so two days can end up stuck together in one line. A new line only starts when you start it yourself.", c: "<code>write</code> puts down exactly the letters you give it. It adds no line break, unlike <code>print</code>. If every entry needs its own line, write the <code>\\n</code> yourself." }
      : first.includes("x") ? { e: "The careful way only starts a notebook when there is none. If one is there, it refuses, and the old lines stay as they were. So it can never destroy anything.", c: "<code>\"x\"</code> creates a new file, or raises <code>FileExistsError</code> when there is one. It never touches old content, so it's the safe choice when overwriting would be a disaster." }
      : has === "no" ? { e: "You can only read a notebook that is there. The ways that write start a new one when there is none. So \"no notebook\" and \"an empty notebook\" are two different things.", c: "<code>\"r\"</code> needs a file that exists, or it raises <code>FileNotFoundError</code>. <code>\"a\"</code>, <code>\"w\"</code> and <code>\"x\"</code> create a missing file. And a missing file isn't the same as an empty one." }
      : first.includes("w") && !first.includes("a") ? { e: "Starting afresh tears out every old page as soon as you open the notebook. Do that every day, and only the last day is left. To keep the old lines, open it to add at the end.", c: "<code>\"w\"</code> empties the file each time <code>open</code> runs. A script that does this every day keeps only its last run. To keep the old lines, open the file with <code>\"a\"</code>." }
      : { e: "How you open the notebook decides what happens to the old lines, before you write a word. Adding keeps them. Starting afresh tears them out at once, even if you never write anything.", c: "The mode decides what <code>open</code> does to the old content, before <code>write</code> runs. <code>\"a\"</code> keeps it and adds at the end. <code>\"w\"</code> empties the file at once. <code>\"r\"</code> only reads." },
    quiz: { q: { e: "You want to rewrite the whole notebook, but you may be called away at any moment. How do you make sure a complete one, old or new, is always there?", c: "A program rewrites a settings file, but it may crash at any moment. How do you make sure a complete file, old or new, is always there?" },
      opts: [{ e: "Tear out the old pages, then write as fast as you can", c: "Open it with \"w\" in a with block, which always closes it" }, { e: "Write the new lines under the old ones", c: "Open it with \"a\", so that nothing is erased" }, { e: "Write a second one first, then throw the old one away", c: "Write a second file, then replace the old one with it" }], a: 2,
      why: { e: "The old notebook stays on the shelf until the new one is finished. If you tear out the pages first, there's a time when nothing is complete. New lines under the old ones give you a mix of both.", c: "The old file stays whole until the new one is complete. Then <code>os.replace</code> puts the new one in its place. <code>\"w\"</code> empties the file first, and <code>with</code> only closes it. <code>\"a\"</code> gives a mix of old and new." } },
    start: START,
    inputs: [
      { k: "names", n: { e: "Who feeds it next", c: "Names for the next lines" }, t: "list", max: 30 },
      { k: "nl", n: { e: "After each entry", c: "f.write(...)" }, t: "pick", opts: [["yes", { e: "start a new line", c: "text + \"\\n\"" }], ["no", { e: "just stop", c: "text" }]] },
    ],
    check: ({ names }) => names.length && names.length <= 4 && names.every(x => /^[A-Za-z]{1,8}$/.test(String(x))) ? "" : "Give 1 to 4 names of at most 8 letters (a to z), with commas between them.",
    turn: { inp: { names: ["Mia", "Raj"], nl: "yes", has: "yes", first: ["w", "a", "r"] }, e: "The same notebook, but this time starting afresh comes first. What can you still read at the end?", c: "The same file, but now <code>\"w\"</code> comes first, then <code>\"a\"</code>. What is left to read?" },
    tries: [
      { n: { e: "Start afresh every day", c: "\"w\" every day" }, inp: { ...START, first: ["w", "w", "r"] } },
      { n: { e: "No notebook yet", c: "File doesn't exist" }, inp: { ...START, has: "no", first: ["r", "a", "r"] } },
      { n: { e: "Forget the new line", c: "No \\n" }, inp: { ...START, nl: "no", first: ["a", "a", "r"] } },
      { n: { e: "The careful way", c: "\"x\", twice" }, inp: { ...START, first: ["x", "rm", "x"] } },
    ],
    random(r) { const K = ["a", "w", "r", "x", "a"], p = L => L[Math.floor(r() * L.length)]; return { names: ["Ana", "Ben", "Cho", "Dev", "Eli"].filter(() => r() < .5).slice(0, 4).concat("Fay").slice(0, 4), nl: r() < .8 ? "yes" : "no", has: r() < .7 ? "yes" : "no", first: [p(K), p(K), p(K)] }; },
    hint: { e: "Press the buttons under the picture in any order. Each one opens the notebook, does one thing, and closes it.", c: "Each button is one whole call: open, do one thing, close." },
    code: ({ nl }) => R`def add_line(path, mode, text):
    with open(path, mode, encoding="utf-8") as f:
        f.write(${nl === "yes" ? 'text + "\\n"' : "text"})

def show(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            print(line.strip())`,
    run(inp, add) {
      const has = inp.has === "yes", s = { file: has ? OLD : null, day: 2, open: null, pen: null, gone: [], fresh: false, msg: null, note: null, out: [], log: [], asked: [], n: 0, done: true };
      add(null, s, has ? "Ana fed the cat on Monday, Ben on Tuesday. Their two lines are still in the notebook today." : "There's no notebook on the shelf yet.", has ? `<code>${PATH}</code> has two lines from an earlier program. That program has ended, and the file is still there.` : `There's no <code>${PATH}</code> yet.`);
      for (const k of inp.first) press(s, k, add, inp);
      const times = [, "Once", "Twice", "Three times"][inp.first.filter(k => k !== "rm").length], left = s.file === null ? null : rows(s.file).length;
      Object.assign(s, { msg: null, fresh: false });
      add(null, s, `${s.log.some(x => /Error/.test(x)) ? `${times} you wanted to open the notebook.` : `You opened the notebook ${times.toLowerCase()}.`} ${left === null ? "In the end there is none" : left ? `In the end it has ${n(left, "line")}` : "In the end its pages are empty"}. Each time, the way of opening decided what happened to the lines before it.`, `${times} the code called <code>open</code>. ${left === null ? `In the end there is no <code>${PATH}</code>` : `In the end <code>${PATH}</code> has ${n(left, "line")}`}. Each time, the mode decided what happened to the old content.`);
      return { file: s.file, log: s.log };
    },
    act: (s, key, add, inp) => press(s, key, add, inp),
    acts: (s, { code }) => { const full = s.file !== null && s.file.length > 44; return [{ k: "a", n: { e: "Add at the end", c: "mode \"a\"" }, off: full, ic: code ? "" : "plus" }, { k: "w", n: { e: "Start afresh", c: "mode \"w\"" }, ic: code ? "" : "write" }, { k: "x", n: { e: "Only if none yet", c: "mode \"x\"" }, more: true, ic: code ? "" : "star" }, { k: "r", n: { e: "Read", c: "show()" }, ic: code ? "" : "read" }, { k: "w5", n: { e: "Afresh, pen breaks", c: "\"w\", text = 5" }, more: true, ic: code ? "" : "warn" }, { k: "rm", n: { e: "Throw it away", c: "unlink()" }, more: true, ic: code ? "" : "trash", off: s.file === null }]; },
    draw(s, { code }) {
      const L = s.file === null ? [] : rows(s.file), it = L.map((v, i) => ({ k: "l" + i, v, cls: s.fresh && i === L.length - 1 ? "ok" : s.open === "r" && s.out.length ? "seen" : "" })), torn = s.gone.map((v, i) => ({ k: "g" + i, v, sub: s.file === null ? (code ? "deleted" : "thrown away") : code ? "erased" : "torn out", cls: "bad" }));
      if (s.pen !== null) it.splice(s.pen, 0, { k: "pen", v: "", sub: s.open === "r" ? (code ? "reads from here" : "you are here") : code ? "writes here" : "your pen is here", cls: "on" });
      const st = s.file === null ? (code ? "doesn't exist" : "none on the shelf") : s.open ? (code ? `open, mode "${s.open}"` : `open: ${MODE[s.open]}`) : code ? "closed" : "on the shelf";
      return [
        { t: "graph", h: 80, mw: 440, alt: code ? "Your program and the file" : "You and the notebook", nodes: [{ k: "you", x: 62, y: 30, v: code ? "program" : "You", pic: code ? "code" : "person" }, { k: "file", x: 298, y: 30, v: code ? PATH : "Notebook", pic: code ? "file" : "notebook", cls: s.file === null ? "dim" : s.open ? "on" : "" }], edges: [{ a: "you", b: "file", cls: s.open ? "on" : s.file === null ? "dim" : "" }], msgs: s.msg ? [s.msg] : [] },
        { t: "lines", num: false, k: "file", cap: code ? `${PATH}: ${st}` : `The notebook, ${st}`, items: torn.concat(it), empty: s.file === null ? (code ? "no such file" : "no notebook") : code ? "0 letters" : "empty pages" },
        s.out.length ? { t: "lines", k: "out", more: true, cap: code ? "Printed" : "What you read", items: s.out.map((v, i) => ({ k: i, v })) } : !s.note ? null : { t: "text", k: "note", more: true, cap: code ? "What came of it" : "How it went", v: code ? s.note.c : s.note.e, cls: s.note.bad ? "bad" : "ok" },
      ];
    },
    goals: [
      { n: { e: "Lose every old line without writing a new one, but still have a notebook", c: "End with a file of 0 letters" }, ok: x => x.acts.length > 0 && x.s.done && x.s.file === "", by: { acts: ["w5"] },
        hint: { e: "The old pages go as soon as you start afresh. What if the pen breaks right after that?", c: "\"w\" empties the file before write runs. Which call fails at write?" }, how: { e: "It starts afresh, so the old pages are torn out at once. Then the pen breaks before the first word. What is left is an empty notebook.", c: "<code>\"w\"</code> empties the file. Then <code>write</code> gets the number 5 and raises a <code>TypeError</code>. The file is still there, with 0 letters." } },
      { n: { e: "Begin a new notebook in the way that can never destroy an old one, then bring it to three lines", c: "Create the file with \"x\", then get three lines into it" }, ok: x => { const A = x.acts, i = A.lastIndexOf("rm"), B = A.slice(i + 1); return i >= 0 && x.s.done && x.s.file !== null && !B.includes("w") && !B.includes("w5") && B.find(k => k !== "r") === "x" && rows(x.s.file).length === 3; }, by: { acts: ["rm", "x", "a", "a"] },
        hint: { e: "\"Only if none yet\" refuses while a notebook is there. So what has to happen to the old one first?", c: "\"x\" raises an error while the file exists. So what has to happen first?" }, how: { e: "It throws the old notebook away. Now \"Only if none yet\" may start a new one with one line, and adding twice makes it three.", c: "<code>unlink()</code> removes the file, so <code>\"x\"</code> can create a new one. Two calls with <code>\"a\"</code> add the other two lines." } },
      { n: { e: "Get two days stuck together in one line", c: "Get two entries into one line of the file" }, ok: x => x.s.done && x.s.file !== null && rows(x.s.file).some(l => l.split(" ").length > 2), by: { inp: { ...START, nl: "no" }, acts: ["a"] },
        hint: { e: "What does everybody do after writing, so that the next person gets a new line?", c: "What ends a line in the file? write doesn't add it by itself." }, how: { e: "Now people just stop after their entry. So \"Fri Eli\" lands right behind \"Thu Dev\", because nobody has started a new line.", c: "Without <code>\"\\n\"</code> there is no line break. So <code>write</code> puts \"Fri Eli\" right behind \"Thu Dev\", on the same line." } },
    ],
    think: ["Before you open a file, ask: <b>what may happen to what's in it now?</b> Keep it: <code>\"a\"</code>. Throw it away: <code>\"w\"</code>. Not sure: <code>\"x\"</code>.", "Always use <code>with open(...)</code> and an encoding. Then the file is closed even when something goes wrong.", "For a big file, go line by line: <code>for line in f</code>. You only ever hold one line.", "Commas inside a name break <code>split(\",\")</code>. Use the <code>csv</code> and <code>json</code> modules, and turn CSV text into numbers yourself."],
    life: ["\"Save as\" asks before it replaces a file. That question is there because replacing is final.", "Servers add one line to a log file for every request. That's appending.", "Wiping a whiteboard before you know what to write is mode <code>\"w\"</code>: if you are called away, the old notes are gone anyway."],
    map: [["The notebook on the shelf", "The file <code>cat.txt</code>"], ["Add at the end", "Mode <code>\"a\"</code>"], ["Tear out all pages, then write", "Mode <code>\"w\"</code>"], ["Only if there's none yet", "Mode <code>\"x\"</code>"], ["Just read", "Mode <code>\"r\"</code>, the default"], ["Start a new line after your entry", "<code>\"\\n\"</code>"], ["Closing it, even if the pen breaks", "<code>with</code>"]],
    limit: "You would notice that you are tearing out pages. <code>open(path, \"w\")</code> doesn't ask. And what a program writes may only reach the disk when the file is closed, which the picture shows as one step.",
    pre: `import os, tempfile
from pathlib import Path
lines = []
def print(*a): lines.append(" ".join(map(str, a)))
DAYS = "Mon Tue Wed Thu Fri Sat Sun".split()
def play(has, names, keys):
    os.chdir(tempfile.mkdtemp()); p = "cat.txt"; day = 2; log = []
    if has: Path(p).write_text("Mon Ana\\nTue Ben\\n", encoding="utf-8", newline="")
    for k in keys:
        lines.clear()
        try:
            if k == "rm": Path(p).unlink()
            elif k == "r": show(p); log.append(lines[:]); continue
            elif k == "w5": add_line(p, "w", 5)
            else: add_line(p, k, DAYS[day % 7] + " " + names[(day - 2) % len(names)]); day += 1
            log.append("ok")
        except Exception as e: log.append(type(e).__name__)
    return {"file": Path(p).read_text(encoding="utf-8") if os.path.exists(p) else None, "log": log}`,
    py: ({ has, names, first }, acts) => `play(${has === "yes" ? "True" : "False"}, ${JSON.stringify(names)}, ${JSON.stringify(first.concat(acts))})`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return { file: s.file, log: s.log }; },
  });
})();
// ==== py.functions ====
// Functions: a packing desk. You hand over a thing and get a ticket back; the slip of names is thrown away after each call.
// Another desk (a default list) uses one basket of its own for everybody who brings none: that is the example of "Your turn".
(() => {
  const WHO = ["mia", "leo", "kim"], THING = ["apple", "book", "cup"], NEXT = { none: "own", own: "prev", prev: "none" }, up = w => w[0].toUpperCase() + w.slice(1);
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], py = L => "[" + L.map(x => `"${x}"`).join(", ") + "]";
  const arg = (ways, i) => ways[i] === "own" ? ", []" : ways[i] === "prev" ? ", " + WHO[i - 1] : "";
  const source = ({ kind, ways }) => (kind === "shared" ? "def add_item(item, items=[]):\n    items.append(item)\n    return items" : "def add_item(item, items=None):\n    if items is None:\n        items = []\n    items.append(item)" + (kind === "fresh" ? "\n    return items" : ""))
    + "\n\n" + WHO.map((w, i) => `${w} = add_item("${THING[i]}"${arg(ways, i)})`).join("\n");
  PLAY({
    id: "py.functions",
    name: { e: "What do you hand over, and what do you get back?", c: "Calls, arguments, local names and return" },
    story: { e: "You hand a thing to the packing desk. It packs it in a basket and gives you a ticket that leads to that basket.", c: "<code>add_item</code> is called three times. An arrow shows which list a name points to." },
    aim: { e: "See what goes into a function, what comes back out, and what is gone afterwards.", c: "See what a call gets, what it returns, and which names are gone afterwards." },
    link: { e: "Asking the desk is a call. What you hand over are the arguments, and the ticket is what return gives back. The slip holds the names inside, and nobody else sees it.", c: "<code>def</code> explains the job once. Each call passes its own arguments and gets new local names. The result comes out through <code>return</code>, and the local names are gone." },
    task: { e: "Work out what each person gets back, and what is in their basket.", c: "Work out what each call returns, and what is in each list." },
    press: { e: "Press a person: they bring no basket, their own one, or share with the person before them.", c: "Press a name to change its call: no list, <code>[]</code>, or the list before it." },
    watch: ({ kind }) => kind === "lost" ? { e: "What each person has when they leave. An arrow is a ticket that leads to a basket.", c: "What each name gets when its call ends. An arrow leads from a name to its list." }
      : kind === "fresh" ? { e: "The slip for each job. When is it there, and when is it gone?", c: "The local name <code>items</code>. When does it exist, and when is it gone?" }
      : { e: "How many baskets there are for three people, and where their arrows lead.", c: "How many lists there are for three calls, and where the arrows of the names lead." },
    got: ({ kind }) => ({
      shared: { e: "The desk has only one basket of its own, put out once when it opened. Everybody who brings none gets that same one, with all that others have put in. Bringing none doesn't mean getting an empty one.", c: "A default is made once, when <code>def</code> runs. So all calls that pass no list share one list, and it keeps what earlier calls added. Use <code>items=None</code> and make a new list inside the function." },
      fresh: { e: "You hand something over, and a ticket comes back. What the desk writes on its slip is its own business, and the slip is thrown away. So the same job can be done for anybody, each time with another thing.", c: "Values go in through the brackets, and the result comes out through <code>return</code>. The names inside belong to one call and are gone when it ends. So you can call the same function again and again with other values." },
      lost: { e: "The desk did its work, but nobody got a ticket, so nobody can find their basket. However well a job is done, it's no use to you if you can't get at the result.", c: "Without <code>return</code>, a call gives back <code>None</code>, whatever it has done inside. Its local names are gone when it ends, and here the list with them. So <code>return</code> what the caller needs." },
    })[kind],
    quiz: ({ kind }) => kind === "lost" ? { q: { e: "You hold a ticket for a basket. A desk sorts the basket, but hands you nothing. Your rule: \"Keep what I'm handed, forget the rest.\" What do you have now?", c: "<code>tidy(nums)</code> sorts the list <code>nums</code> itself and has no <code>return</code>. What is <code>nums</code> after <code>nums = tidy(nums)</code>?" },
      opts: [{ e: "A ticket for the sorted basket", c: "The sorted list" }, { e: "A ticket for the basket, not sorted", c: "The list as it was before" }, { e: "Nothing", c: "None" }], a: 2,
      why: { e: "The basket was sorted, but you were handed nothing, and your rule made you throw the old ticket away. Without the rule, that ticket would still lead you to the sorted basket.", c: "The call gives back <code>None</code>, and now the name <code>nums</code> points at that. Write only <code>tidy(nums)</code>: then <code>nums</code> is still the list, and it's sorted. <code>nums.sort()</code> works the same way." } }
      : { q: { e: "A counting desk has a rule: \"If nobody says where to start, start at 0.\" It counts 5 things for Mia, then 3 for Leo. What does it write on their slips?", c: "<code>def add(n, total=0):</code> runs <code>total += n</code>, then <code>return total</code>. What do <code>add(5)</code> and then <code>add(3)</code> return?" },
      opts: ["5 and 8", "5 and 3", "8 and 8"], a: 1,
      why: { e: "Everyone gets a new slip, and that starts at 0 again. The rule itself never changes, however often it's used. A basket is different: what people put in stays in it.", c: "<code>total += n</code> gives the local name <code>total</code> a new number. The default is still 0, because a number can't be changed in place. A list can: <code>append</code> changes the default itself." } },
    start: { kind: "fresh", ways: ["none", "none", "none"] },
    inputs: [{ k: "kind", n: { e: "No basket? The desk...", c: "Function" }, t: "pick", opts: [["shared", { e: "uses its own one", c: "items=[]" }], ["fresh", { e: "takes a new one", c: "items=None" }], ["lost", { e: "takes a new one, gives no ticket", c: "no return" }]] }],
    check: ({ ways }) => ways[0] === "prev" ? "Mia is the first, so there is nobody to share with." : "",
    turn: { inp: { kind: "shared", ways: ["none", "none", "none"] }, e: "Another desk: it has one basket of its own, for everybody who brings none. What will Leo find in it?", c: "Another function: its default is one list, <code>items=[]</code>. What does each call find in it?" },
    tries: [
      { n: { e: "Kim brings a basket", c: "Pass a list" }, inp: { kind: "shared", ways: ["none", "none", "own"] } },
      { n: { e: "Leo shares on purpose", c: "Pass mia's list" }, inp: { kind: "fresh", ways: ["none", "prev", "none"] } },
      { n: { e: "The forgotten ticket", c: "Forgotten return" }, inp: { kind: "lost", ways: ["none", "own", "none"] } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)]; return { kind: p(["shared", "shared", "fresh", "fresh", "lost"]), ways: [p(["none", "own"]), p(["none", "own", "prev"]), p(["none", "none", "own", "prev"])] }; },
    hint: { e: "Press a person: they bring nothing, their own basket, or share with the person before them.", c: "Press a name to change its call: no list, <code>[]</code>, or the result before it." },
    code: source,
    run({ kind, ways }, add) {
      const shared = kind === "shared", lost = kind === "lost", first = shared ? 5 : lost ? 6 : 7, app = shared ? 2 : 4;
      const s = { objs: [], names: {}, frame: null, who: null, fresh: null, done: false }, make = (def, by) => { s.objs.push({ items: [], def, by }); s.fresh = s.objs.length - 1; return s.fresh; };
      const L = r => `list ${r + 1}`, B = r => `basket ${r + 1}`, asked = {}, once = k => asked[k] ? false : (asked[k] = true);
      if (shared) make(true);
      add(1, s, shared ? "The desk opens. It puts out one basket of its own, for people who bring none. This happens once, before anybody comes." : "The desk knows one job: take a thing, pack it in a basket, hand back a ticket. The job was explained once. Now anybody can ask for it, each with another thing.",
        shared ? "The <code>def</code> line runs <b>once</b>. It also creates the default value now: one list, kept with the function. No call has happened yet." : "The <code>def</code> line runs once and only stores the job. The lines inside wait for a call. The default <code>None</code> means \"nothing was passed\".");
      WHO.forEach((w, i) => {
        const t = THING[i], N = up(w), way = ways[i], prev = WHO[i - 1], line = first + i, fr = { item: t, items: null }; s.fresh = null;
        if (way === "own") fr.items = make(false, w); else if (way === "prev") fr.items = s.names[prev]; else if (shared) fr.items = 0;
        s.frame = fr; s.who = i;
        const got = fr.items;
        // a new basket: asking for the job and taking the basket are one step
        const quick = !shared && way === "none"; if (quick) fr.items = make(false, w);
        add(quick ? [line, 2, 3] : line, s, quick ? (i ? `${N} brings a ${t}. A new slip for ${N}, and a new basket as well: ${B(fr.items)}.` : `${N} brings ${/^[aeiou]/.test(t) ? "an" : "a"} ${t}. The desk writes that on a new slip. ${N} has no basket, so the desk takes a new one and writes its number on the slip: ${B(fr.items)}.`) : way === "own" ? `${N} brings an empty basket, so the desk will use that one. A new slip says what to do for ${N}.` : way === "prev" ? got === null ? `${N} wants to share ${up(prev)}'s basket. But ${up(prev)} never got a ticket, so nobody knows which one it is.` : `${N} asks to share ${up(prev)}'s basket and shows that ticket. The desk writes it on a new slip.` : shared ? `${N} brings no basket, so the desk writes "basket 1", its own one, on a slip for this job.` : "",
          quick ? (i ? `New local names for this call: <code>item</code> is <code>"${t}"</code>, and <code>items</code> is a new list again. The names of the last call are gone.` : `The call makes new local names. <code>item</code> is <code>"${t}"</code>. Nothing was passed for <code>items</code>, so it is <code>None</code>, and the <code>if</code> makes a new list for it.`) : way === "own" ? `The call passes a new list, so <code>items</code> is that list. The default isn't used.` : way === "prev" ? got === null ? `<code>${prev}</code> is <code>None</code>, so the call passes <code>None</code>.` : `The call passes <code>${prev}</code>. Python doesn't copy the list: <code>items</code> and <code>${prev}</code> are two names for it.` : shared ? `A call makes new local names. Nothing was passed for <code>items</code>, so it points to the <b>default list</b>.` : "");
        let ask = null;
        if (i && way === "none" && s.objs[0].items.length && once("what")) {
          const had = s.objs[0].items.slice(), no = { e: `Only the ${t}`, c: py([t]) }, yes = { e: `The ${and(had.concat(t))}`, c: py(had.concat(t)) };
          ask = { q: { e: `When the desk has packed ${N}'s ${t}, what is in ${N}'s basket?`, c: `What will be in items after items.append("${t}")?` }, opts: [no, yes, { e: "Nothing yet", c: "[]" }], a: shared ? 1 : 0, why: shared ? { e: "The desk has only one basket of its own, and nobody ever empties it.", c: "The default list was made once, by def. Earlier calls have already changed it." } : { e: "This desk takes a new basket for everyone who brings none.", c: "items = [] runs inside the call, so each such call gets a new list." } };
        }
        if (!shared && fr.items === null) { fr.items = make(false, w); add([2, 3], s, "The space on the slip is empty, so the desk takes a new basket from the pile and writes down its number.", `<code>items is None</code> is true, so this call makes a <b>new list</b>. The next call can't see it.`, ask); ask = null; }
        const o = s.objs[fr.items], before = o.items.slice(); s.fresh = fr.items; o.items.push(t);
        const lines = !shared && !quick && got !== null ? [2, app] : app;
        add(lines, s, before.length ? `The ${t} goes in. ${way === "prev" ? `It joins the ${and(before)}, as ${N} wanted.` : `But the ${and(before)} ${before.length > 1 ? "were" : "was"} still in there from before.`}` : `The ${t} goes into ${B(fr.items)}. It was empty, so that's all there is in it now.`,
          `${!shared && !quick && got !== null ? "A list was passed, so the <code>if</code> is skipped. " : ""}<code>append</code> changes ${L(fr.items)} itself. ${before.length ? "Every name that points to this list shows the change." : "It doesn't make a new list."}`, ask);
        const qSlip = i === 0 && !lost ? { q: { e: "Mia is about to leave. What happens to the desk's slip, and to the basket?", c: "This call is about to end. What happens to its names item and items?" }, opts: [{ e: "Both are thrown away", c: "The names and the list vanish" }, { e: "The slip goes, the basket stays", c: "The names vanish, the list stays" }, { e: "The slip is kept for the next person", c: "They keep their values for the next call" }], a: 1, why: { e: "The slip was only for this one job. The ticket that Mia gets now will lead to the basket.", c: "Local names live as long as the call. The list stays, because return hands it to mia." } } : null;
        const twin = i ? WHO.slice(0, i).find(x => s.names[x] === fr.items) : null, twins = !lost && twin && once("twin") ? { q: { e: `${N} gets a ticket now. If ${N} takes the ${t} out, will ${up(twin)} notice?`, c: `Now ${w} gets its value. After ${w}.append("pen"), is "pen" in ${twin} too?` }, opts: [{ e: `No, each has their own basket`, c: `No, ${w} is a copy` }, { e: `Yes, both tickets lead to one basket`, c: `Yes, both are names for one list` }], a: 1, why: { e: `The number on both tickets is the same: ${B(fr.items)}.`, c: `return hands back the list itself, not a copy. ${twin} is ${w} would be True.` } } : null;
        const qLost = lost && once("lost") ? { q: { e: `The desk has packed everything, but forgets the ticket. What does ${N} have now?`, c: `The function ends without return. What is ${w} now?` }, opts: [{ e: "A ticket, as always", c: "The list" }, { e: "Nothing at all", c: "None" }, { e: "Their thing, unpacked", c: `"${t}"` }], a: 1, why: { e: "The work was done, but only the ticket can lead you back to the basket.", c: "A function without return gives back None. The work it did inside doesn't come out by itself." } } : null;
        s.names[w] = lost ? null : fr.items; s.frame = null; s.fresh = null;
        add(lost ? null : app + 1, s, lost ? `${N} leaves with empty hands. The basket was packed, but nobody can say which one it is.` : i ? `${N} gets a ticket for ${B(fr.items)} and leaves. This slip goes into the bin as well.` : `${N} gets a ticket for ${B(fr.items)} and leaves. That's all the desk gives back. The slip goes into the bin, because it was only for this job.`,
          lost ? `No <code>return</code>, so the call gives back <code>None</code>. The local name <code>items</code> was the only way to ${L(fr.items)}, and it's gone.` : `<code>return</code> hands ${L(fr.items)} to <code>${w}</code> and ends the call. <code>item</code> and <code>items</code> are gone; the list isn't.`, qLost || twins || qSlip);
      });
      s.who = null; s.done = true;
      const D = WHO.filter(w => shared && s.names[w] === 0), U = ways.filter(x => x === "none").length, P = ways.some(x => x === "prev");
      add(null, s, lost ? "Three things packed, and three people without a ticket. A job that nobody can get the result of is no help to anybody." : U > 1 && shared ? `${and(D.map(up))} all have a ticket for basket 1, the desk's own. It was put out only once, so everybody's things ended up in it.`.replace("all have", D.length > 2 ? "all have" : "both have") : shared && U ? "It went well this time, but only because the desk's own basket wasn't needed twice. The next person without one will find something in it." : shared ? "Nobody needed the desk's own basket, so nothing went wrong. The trap is still there for the next two people who bring none." : P ? "Some share a basket, but only because they asked for it. Nobody shares by accident." : "The job was explained once and done three times, each time with another thing. Everybody has a ticket for a basket of their own, and no slip is left.",
        lost ? "All three names hold <code>None</code>. If a function works out something you need, <code>return</code> it." : U > 1 && shared ? `${and(D.map(x => `<code>${x}</code>`))} are names for the same default list. Use <code>items=None</code> and create the list inside the function.` : shared && U ? "The results are right, but the default list keeps its items for the next call. That's why this bug is often found late." : shared ? "Every call passed a list, so the default was never used. The bug only shows when two calls rely on it." : P ? "A list is shared only where a call passes it on. With <code>None</code> as the default, no call shares by accident." : "One function, three calls, each with its own argument and its own result. Each call that passes no list runs <code>items = []</code>, so no call depends on an earlier one.");
      const val = WHO.map(w => s.names[w] === null ? null : s.objs[s.names[w]].items.slice());
      return { lists: val, same: [s.names.mia === s.names.leo, s.names.leo === s.names.kim, s.names.mia === s.names.kim] };
    },
    draw(s, { inp: { ways }, code }) {
      const FACE = { mia: "woman", leo: "man", kim: "person" }, NY = i => code ? 32 + 64 * i : 22 + 76 * i, OY = i => code ? 30 + 52 * i : 34 + 56 * i, nodes = [], edges = [], used = new Set(Object.values(s.names));
      WHO.forEach((w, i) => { const y = ways[i], has = w in s.names, none = has && s.names[w] === null;
        nodes.push({ k: w, x: 42, y: NY(i), v: code ? w : up(w), ...(code ? { box: true, bw: 60 } : { pic: FACE[w], pw: 36 }), tap: w, sub: none ? (code ? "None" : "no ticket") : code ? `"${THING[i]}"${arg(ways, i)}` : THING[i] + (y === "own" ? " + basket" : y === "prev" ? ` to ${up(WHO[i - 1])}'s` : ""), lbl: `${up(w)}, ${THING[i]}, ${y === "own" ? (code ? "passes a new list" : "brings a basket") : y === "prev" ? (code ? "passes " + WHO[i - 1] : "shares with " + up(WHO[i - 1])) : (code ? "passes no list" : "brings no basket")}: press to change`, cls: s.who === i && s.frame ? "on" : none ? "bad" : has ? "seen" : "" });
        if (has && !none) edges.push({ a: w, b: "n" + s.names[w], dir: true, cls: s.who === i ? "on" : "seen" }); });
      // arrows end at the number (or at the drawing of the basket), so that they never cross the words
      s.objs.forEach((o, i) => { const v = (code ? "" : `${i + 1}: `) + (o.items.length ? (code ? py(o.items) : o.items.join(", ")) : code ? "[]" : "empty"), bw = Math.max(52, v.length * 6.3 + 14), cls = s.fresh === i ? "on" : !o.def && !s.frame && !used.has(i) ? "dim" : "";
        const sub = o.def ? (code ? "the default" : "the desk's own") : undefined;
        nodes.push(...(code ? [{ k: "n" + i, x: 172, y: OY(i), v: i + 1, r: 11, cls }, { k: "o" + i, x: 190 + bw / 2, y: OY(i), v, box: true, bw, sub, cls }] : [{ k: "n" + i, x: 184, y: OY(i), v, sub, pic: "basket", pw: 38, lab: "right", cls }])); });
      if (s.frame) { nodes.push({ k: "loc", x: 112, y: NY(s.who), v: code ? "items" : "slip", ...(code ? { box: true, bw: 46 } : { pic: "paper", pw: 34 }), cls: "wait" }); if (s.frame.items !== null) edges.push({ a: "loc", b: "n" + s.frame.items, dir: true, cls: "wait" }); }
      const f = s.frame, ref = f && (f.items === null ? (code ? "None" : "?") : `${code ? "list" : "basket"} ${f.items + 1}`);
      return [
        { t: "graph", can: code ? "Press a name to change its call" : "Press a person to change what they bring", h: code ? 220 : 228, mw: 520, cap: code ? "Names, and the lists they point to" : "A person's arrow is their ticket", alt: "Three people on the left, baskets on the right, arrows between them", nodes, edges },
        f ? { t: "frames", k: "call", more: true, cap: code ? "Local names of the running call" : "The desk's slip for this job", items: [{ k: s.who, n: code ? "add_item" : "For " + up(WHO[s.who]), cls: "on", vars: [[code ? "item" : "thing", code ? `"${f.item}"` : f.item], [code ? "items" : "basket", ref, s.fresh !== null && s.fresh === f.items ? "on" : ""]] }] }
          : { t: "text", k: "idle", more: true, v: code ? "add_item isn't running, so its local names don't exist." : "Nobody is at the desk, and there is no slip." },
      ];
    },
    tap(k, s, inp) { const i = WHO.indexOf(k); inp.ways[i] = NEXT[inp.ways[i]]; if (!i && inp.ways[0] === "prev") inp.ways[0] = "none"; return { inp }; },
    goals: [
      { n: { e: "At the desk that takes new baskets, put all three things into one basket, on purpose", c: "With items=None, make all three names point to one list" }, ok: x => x.end && x.inp.kind === "fresh" && x.result.same.every(Boolean), by: { inp: { kind: "fresh", ways: ["none", "prev", "prev"] } },
        hint: { e: "Press Leo until Leo asks for Mia's basket. What must Kim do then?", c: "Press leo until the call passes mia. What must kim pass then?" }, how: { e: "Leo asks to share Mia's basket, and Kim asks to share Leo's. Each one shows a ticket for basket 1, so the desk takes no new basket.", c: "<code>leo</code> passes <code>mia</code>, and <code>kim</code> passes <code>leo</code>. An argument is never copied, so all three calls work on one list." } },
      { n: { e: "At the desk that uses its own basket, let all three find only their own thing", c: "Keep items=[], but make all three lists hold one item each" }, ok: x => x.end && x.inp.kind === "shared" && x.result.lists.every(l => l.length === 1), by: { inp: { kind: "shared", ways: ["none", "own", "own"] } },
        hint: { e: "Only one of the three may use the desk's own basket. What can the others bring?", c: "Only one call may use the default list. What can the others pass?" }, how: { e: "Mia uses the desk's own basket, and Leo and Kim bring their own. So nobody finds somebody else's thing.", c: "Only <code>mia</code> uses the default list. The other two calls pass a new list <code>[]</code>, so the default isn't touched again." } },
      { n: { e: "At the desk that uses its own basket, let Leo and Kim share one, but not Mia", c: "With items=[], make leo is kim true, but mia is leo false" }, ok: x => x.end && x.inp.kind === "shared" && x.result.same[1] && !x.result.same[0], by: { inp: { kind: "shared", ways: ["own", "none", "none"] } },
        hint: { e: "Who ends up with the desk's own basket? Only people who bring none.", c: "Which calls use the default list? Only those that pass no list." }, how: { e: "Mia brings a basket. Leo and Kim bring none, so both get the desk's own one, and the book and the cup end up together.", c: "<code>mia</code> passes a list. <code>leo</code> and <code>kim</code> pass none, so both get the one default list: <code>leo is kim</code> is <code>True</code>." } },
    ],
    think: ["Look at a function from outside: what goes in, what comes out? If something else can change the result, look for a hidden shared thing.", "Need a value after the call? <code>return</code> it. Names made inside are gone when the call ends.", "A default should be something that can't change: a number, a string, <code>None</code>. Never a list or a dict.", "Ask: is this a copy, or a second name for the same thing?"],
    life: ["A coat check gives you a number, not a copy of your coat. Two people with the same number get the same coat.", "A calculator forgets your last sum when you clear it. A shared notepad doesn't.", "Two people editing the same online document see each other's changes. With two copies, they don't."],
    map: [["The packing desk", "The function <code>add_item</code>"], ["One person being served", "One call"], ["The thing you hand over", "The argument for <code>item</code>"], ["The slip for this job", "The local names"], ["The ticket", "The returned value, a reference to a list"], ["The desk's own basket", "The default list, made once by <code>def</code>"]],
    limit: "A clerk would see the apple and ask about it. Python uses the default list again without a warning. And a list that nobody can reach is removed by Python, while a real basket would stay there.",
    py: inp => `exec(compile(${JSON.stringify(source(inp))}, "<shown>", "exec"), globals())\nRESULT = {"lists": [mia, leo, kim], "same": [mia is leo, leo is kim, mia is kim]}`,
  });
})();
// ==== py.lists ====
// Lists: a row of numbered chairs. The end is cheap, the front makes everybody move, and a copy is not a second name.
(() => {
  const NEW = ["Fay", "Gil", "Hal", "Ida", "Jon", "Kim", "Leo", "Mia", "Noa", "Ole", "Pia", "Raj", "Sam", "Tia", "Uma", "Vic", "Wes", "Yan", "Zoe", "Lou"];
  // what is played first: the demonstration, and with plan: 1 the example of "Your turn"
  const PLANS = [["put", "add", "s2", "cut", "s0", "out"], ["s1", "put", "s2", "cut", "s1", "out"]], SCRIPT = inp => PLANS[inp.plan || 0], MAX = 8;
  const c = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const people = n => n === 0 ? "nobody" : n === 1 ? "1 person" : n + " people", times = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const next = s => NEW[s.n % NEW.length], names = L => L.map(x => x.v), py = L => "[" + L.join(", ") + "]";
  const once = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  // the question about b, asked just before a changes
  const askB = (s, after) => {
    const b = s.b; if (!b || b.kind === "copy" && (!b.items.length || names(b.items).join() === names(after).slice(0, b.items.length).join())) return null;
    const same = b.kind === "same";
    return once(s, b.kind, { q: same ? { e: "The row is about to change. What will you see through the window afterwards?", c: "a is about to change. What will b hold afterwards?" } : { e: `The photo shows ${and(names(b.items))}. The row is about to change. What will the photo show afterwards?`, c: `b is ${py(names(b.items))}. Now a is about to change. What will b hold afterwards?` },
      opts: [{ e: "The new row", c: "The same change as a" }, { e: "Still the people from before", c: "The same items as before" }, { e: "Nothing any more", c: "Nothing: b becomes empty" }], a: same ? 0 : 1,
      why: same ? { e: "A window isn't a photo. There is only one row, and you see it as it is right now.", c: "<code>b = a</code> made no new list. There is one list with two names, so a change made through one name shows under both." } : { e: "A photo is a thing of its own. What happens in the room later doesn't change it.", c: "A slice makes a new list. It holds the same items, but adding, removing and moving in <code>a</code> doesn't touch it." } });
  };
  const log = (s, e, code, n, w) => { s.log = s.log.concat([{ k: s.step++, e, c: code, n, w }]).slice(-3); };

  function put(s, i, add, end) {
    const x = { k: "p" + s.n, v: next(s) }, L = s.a, n = L.length, m = n - i, call = end ? `a.append("${x.v}")` : `a.insert(${i}, "${x.v}")`, q = askB(s, [...L.slice(0, i), x, ...L.slice(i)]);
    s.n++; s.moves = s.mine = s.left = 0; if (s.b && s.b.kind === "same") s.both = true;
    const done = () => { log(s, end ? `${x.v} joined at the end` : `${x.v} got chair ${i}`, call, m, "move"); s.total += m; };
    if (!m) {
      s.a = [...L, x]; s.now = [x.k]; s.tone = "on"; done();
      add([2, 3, 5], s, `${x.v} takes a new chair at the end. ${n ? "Nobody else has to stand up, however long the row is." : "The row was empty, so that is chair 0."}`, `${c(call)} puts the item in place ${n}. ${n ? "Nothing sits behind it, so the loop has nothing to move: O(1)." : "The first item of a list is at index 0."}`,
        q || (n > 2 ? once(s, "end", { q: { e: `${x.v} joins at the end. How many of the ${n} people have to move?`, c: `${call} on a list of ${n}. How many items have to move?` }, opts: [{ e: "One", c: "1" }, { e: "None", c: "0" }, { e: "All of them", c: String(n) }], a: 1, why: { e: "People only move to make room. Behind the last chair there is room already.", c: "Only items behind the new one have to move, and there are none." } }) : null));
      return;
    }
    s.a = [...L, null]; s.old = "None"; s.now = [];
    add([2], s, `${x.v} should get chair ${i}, but ${L[i].v} is sitting there. First, one more chair is put at the end.`, `${c(call)} needs place ${i}, which is taken. So the list first grows by one place at the end.`, q);
    const last = L[n - 1], ask = m > 1 ? once(s, "first", { q: { e: "One person moves at a time, and nobody may sit on anybody. Who has to move first?", c: `The loop makes room for index ${i}. Which item does it move first?` }, opts: [{ e: `${L[i].v}, who sits on chair ${i}`, c: `a[${i}], which is ${L[i].v}` }, { e: `${last.v}, who sits last`, c: `a[${n - 1}], which is ${last.v}` }, { e: "It makes no difference", c: "The order doesn't matter" }], a: 1, why: { e: `Only ${last.v} has a free chair beside them. Then the next chair is free, and so on.`, c: `Starting at the front would write ${L[i].v} over ${L[i + 1].v}, and ${L[i + 1].v} would be lost. So the loop runs from the end.` } }) : null;
    s.a = [...L.slice(0, n - 1), null, last]; s.old = last.v; s.now = [last.k]; s.moves = 1;
    add([3, 4], s, m > 1 ? `${last.v} moves first, onto the free chair. Now the chair before it is free.` : `${last.v} moves over by one, and chair ${i} is free.`, `${c(`a[${n}] = a[${n - 1}]`)} copies ${last.v} one place to the right. Place ${n - 1} may be overwritten now.`, ask);
    if (m > 1) {
      s.a = [...L.slice(0, i), null, ...L.slice(i)]; s.old = L[i].v; s.now = L.slice(i, n - 1).map(p => p.k); s.moves = m;
      add([3, 4], s, `One after the other, ${and(names(L.slice(i, n - 1)).reverse())} ${m > 2 ? "do" : "does"} the same. That makes ${m} people who moved so that one could sit down.`, `The loop goes on down to index ${i + 1}. That is one move for every item from index ${i} on: ${m} in all.`);
    }
    s.a = [...L.slice(0, i), x, ...L.slice(i)]; s.now = [x.k]; s.tone = "on"; done();
    add([5], s, `${x.v} sits down on chair ${i}. ${i ? `The people before chair ${i} never noticed.` : "In a row of 1,000 people, all 1,000 would have to move."}`, `${c(`a[${i}] = "${x.v}"`)}. ${i ? `Items before index ${i} stayed where they were.` : "At the front of a list of n items, all n move: O(n)."}`);
  }

  function out(s, i, add, end) {
    const L = s.a, n = L.length, x = L[i], m = n - 1 - i, call = end ? "a.pop()" : `a.pop(${i})`, rest = L.filter((_, k) => k !== i), q = askB(s, rest);
    s.moves = 0; s.now = []; if (s.b && s.b.kind === "same") s.both = true;
    const done = () => { log(s, end ? `${x.v}, the last one, left` : `${x.v} left chair ${i}`, call, m, "move"); s.total += m; if (s.me) { s.mine += m; s.left++; } s.sel = Math.max(0, Math.min(s.sel, rest.length - 1)); };
    if (!m) { s.a = rest; done(); add([8, 9, 11, 12], s, `${x.v} goes, and the chair is taken away. ${rest.length ? "Nobody sits behind it, so nobody has to move." : "The room is empty."}`, `${c(call)} returns ${c(`"${x.v}"`)}. ${rest.length ? "Nothing comes after the last item, so nothing moves: O(1)." : `Now ${c("a")} is ${c("[]")}, and another ${c("a.pop()")} would raise an ${c("IndexError")}.`}`, q); return; }
    s.a = L.map((p, k) => k === i ? null : p); s.old = x.v;
    add([8], s, `${x.v} is called in. Chair ${i} is empty, and the row must never have a gap.`, `${c(call)} keeps ${c(`"${x.v}"`)} aside to return it. A list can't have a gap, so place ${i} has to be filled.`, q);
    s.a = rest; s.now = L.slice(i + 1).map(p => p.k); s.moves = m; done();
    add([9, 10, 11, 12], s, `Everybody behind the gap moves up by one: ${people(m)}. ${i ? "Whoever sat before it stays." : "Calling in the first one always moves the whole row."}${s.b && s.b.kind === "copy" && s.b.items.length && !s.me ? ` Your photo still shows ${and(names(s.b.items))}.` : ""}`, `${times(m, "item")} ${m === 1 ? "moves" : "move"} one place to the left, and the last place is removed. ${i ? `Only what is behind index ${i} moves.` : `A queue built on ${c("pop(0)")} pays this every time. ${c("deque.popleft()")} doesn't.`}`,
      i ? once(s, "gone", { q: { e: `Chair ${i} is empty now. Who moves up to close the gap?`, c: `Place ${i} is free now. Which items does the loop move?` }, opts: [{ e: "Everybody in the row", c: "All items of the list" }, { e: `Only those who sit before chair ${i}`, c: `Only the items before index ${i}` }, { e: `Only those who sit behind chair ${i}`, c: `Only the items behind index ${i}` }], a: 2, why: { e: "Those before the gap sit right already: their numbers don't change.", c: "Items before the gap keep their index, so the loop starts at the gap." } }) : null);
  }

  function act(s, key, add) {
    const n = s.a.length, i = Math.min(s.sel, n); s.now = []; s.tone = "seen";   // moved or copied; somebody who joins is "on"
    if (key[0] === "s" && key !== "same") {
      if (!n) return; s.sel = Math.min(+key.slice(1), n - 1); s.moves = 0; const x = s.a[s.sel].v;
      add(null, s, `You point at chair ${s.sel}: ${x}. ${s.sel ? `The number tells you that ${people(s.sel)} ${s.sel === 1 ? "sits" : "sit"} before ${x}.` : "The first chair is number 0, because nobody sits before it."} You go straight there, without counting.`, `${c(`a[${s.sel}]`)} is ${c(`"${x}"`)}, and so is ${c(`a[${s.sel - n}]`)}, counted from the end. One look finds it, however long the list is: O(1).`);
    } else if (key === "add") put(s, n, add, true);
    else if (key === "put") put(s, i, add);
    else if (key === "last") out(s, n - 1, add, true);
    else if (key === "out") out(s, i, add);
    else if (key === "cut") {
      const L = s.a.slice(0, i), q = i > 0 && i < n ? once(s, "slice", { q: { e: `You take a photo of the chairs before number ${i}. Who is in it?`, c: `b = a[:${i}]. Which items are in b?` }, opts: [...new Set([s.a[i].v, and(names(s.a.slice(0, i + 1))), and(names(L))])], a: 2, why: { e: `${i === 1 ? "Only chair 0 comes" : `Chairs 0 ${i === 2 ? "and" : "to"} ${i - 1} come`} before number ${i}. That makes ${people(i)}, the same as the number.`, c: `A slice stops <b>before</b> the second number. So ${c(`a[:${i}]`)} has exactly ${times(i, "item")}.` } }) : null;
      if (q) { const right = q.opts.indexOf(and(names(L))); q.a = right; }
      s.b = { kind: "copy", items: L, i }; s.moves = 0; s.now = L.map(p => p.k); log(s, `Photo before chair ${i}`, `b = a[:${i}]`, i, "copy");
      add(i ? [15, 16, 17, 18] : [15, 16, 18], s, i ? `You take a photo of the chairs before number ${i}. ${and(names(L))} ${i > 1 ? "are" : "is"} in it. Taking it changed nothing in the room.` : "No chair comes before number 0, so the photo is empty. That's allowed.", i ? `A new list with ${times(i, "item")}: ${i > 1 ? `index 0 to ${i - 1}` : "only index 0"}. Every slice copies what it takes, so ${c("a[:]")} copies the whole list.` : `${c("a[:0]")} is ${c("[]")}. That's not an error: a slice may be empty.`, q);
    } else {
      s.b = { kind: "same" }; s.moves = 0; log(s, "Opened the window", "b = a", 0, "copy");
      add(null, s, "You open the window to the room. This is no photo: you are looking at the very same chairs.", `${c("b = a")} copies nothing, so none of the functions runs. One list now has two names, and that surprises many beginners.`);
    }
  }
  const FACE = x => "Ana Cleo Fay Ida Kim Mia Noa Pia Tia Uma Zoe Lou Bea Ruth".split(" ").includes(x) ? "woman" : "Ben Dev Eli Gil Hal Jon Leo Ole Raj Sam Vic Wes Yan Tom".split(" ").includes(x) ? "man" : "person";
  const outOf = s => [names(s.a), !s.b ? null : names(s.b.kind === "same" ? s.a : s.b.items), s.total];

  PLAY({
    id: "py.lists",
    name: { e: "Who has to move when somebody joins the row?", c: "Lists: what insert, pop and a slice cost" },
    story: { e: "People wait on numbered chairs. There must be no empty chair between them.", c: "You call " + c("insert") + ", " + c("pop") + " or a slice. The functions show what a list does inside." },
    aim: { e: "See why the end of a list is quick, and why the front is slow.", c: "See which calls move many items of a list, and which move none." },
    link: { e: "The row is the list, and the number under a chair is the index. Joining at the end is append, taking a chair in the row is insert, and calling somebody in is pop.", c: "A list finds <code>a[i]</code> at once and grows at the end without moving anything. <code>insert</code> and <code>pop(i)</code> move all items behind <code>i</code>, so the front is slow." },
    task: { e: "Work out who has to change chairs each time somebody joins or leaves.", c: "Work out how many items have to move at each call." },
    press: { e: "Press a person to point at their chair. The buttons with a number use it.", c: "Press an item to choose " + c("i") + ". The calls with a number use it." },
    watch: { e: "When somebody joins or leaves: who changes chairs, the people before that place or behind it?", c: "When a call inserts or removes: which items move, those before index " + c("i") + " or behind it?" },
    got: { e: "Only people behind the newcomer or the gap have to move. At the end nobody does, however long the row is. At the front everybody does. A photo of the row doesn't change when the row does.", c: "Only items behind the new one or the gap move. So " + c("append") + " and " + c("pop()") + " are O(1), but " + c("insert(0, x)") + " and " + c("pop(0)") + " are O(n). A slice is a new list: later changes to " + c("a") + " don't show in it." },
    quiz: { q: { e: "People sit on chairs 0 to 9, and every gap is closed at once. The ones on chairs 2 and 5 are called in, chair 2 first. Which chair number do you call next?", c: "The items at index 2 and index 5 have to go. You start with " + c("a.pop(2)") + ". Which call comes next?" },
      opts: [{ e: "3", c: "a.pop(3)" }, { e: "4", c: "a.pop(4)" }, { e: "5", c: "a.pop(5)" }], a: 1,
      why: { e: "Everybody behind chair 2 moved up by one, so the person from chair 5 sits on chair 4 now. If you call the higher number first, the person on chair 2 hasn't moved when their turn comes.", c: "Everything behind index 2 moved one place to the left, so the item from index 5 is at index 4 now. Start with the larger index, and the smaller one stays right: " + c("a.pop(5)") + ", then " + c("a.pop(2)") + "." } },
    start: { who: ["Ana", "Ben", "Cleo", "Dev", "Eli"] },
    inputs: [{ k: "who", n: { e: "Already waiting", c: "a at the start" }, t: "list", max: 44 }],
    check: ({ who }) => !Array.isArray(who) || !who.length ? "Give at least one name." : who.length > 6 ? "At most 6 names, so that the picture stays readable." : who.some(x => !/^[A-Za-z]{1,5}$/.test(x)) ? "Use names of 1 to 5 letters, with commas between them." : "",
    turn: { inp: { who: ["Bea", "Tom", "Ruth", "Ana"], plan: 1 }, e: "Now somebody joins in the middle of the row, not at the front. Who has to move, and who stays?", c: "Now the calls use index 1, not index 0. Which items move, and which stay?" },
    tries: [
      { n: { e: "Only two are waiting", c: "A short list" }, inp: { who: ["Ana", "Ben"] } },
      { n: { e: "Six are waiting", c: "Six items" }, inp: { who: ["Ana", "Ben", "Cleo", "Dev", "Eli", "Bea"] } },
    ],
    random(r) { const L = ["Ana", "Ben", "Cleo", "Dev", "Eli", "Bea", "Tom", "Ruth"].filter(() => r() < .6).slice(0, 6); return { who: L.length ? L : ["Ana"] }; },
    hint: { e: "Press a person to point at that chair. The buttons with a number use it: the photo shows everybody before that chair.", c: "Press an item to choose " + c("i") + ". The calls with a number use it." },
    code: R`def insert(a, i, x):  # a.insert(i, x)
    a.append(None)
    for k in range(len(a) - 1, i, -1):
        a[k] = a[k - 1]  # one move
    a[i] = x

def pop(a, i):  # a.pop(i)
    x = a[i]
    for k in range(i, len(a) - 1):
        a[k] = a[k + 1]  # one move
    del a[-1]
    return x

def first(a, i):  # a[:i]
    b = []
    for k in range(i):
        b.append(a[k])  # one copy
    return b`,
    run(inp, add) {
      const who = inp.who;
      const s = { a: who.map((v, i) => ({ k: "w" + i, v })), sel: 0, moves: 0, total: 0, mine: 0, left: 0, me: false, both: false, now: [], tone: "on", old: "", b: null, log: [], n: 0, step: 0, asked: [] };
      add(null, s, `The number under a chair says how many people sit before it, so the first one is 0. ${inp.plan ? `Fay arrives and wants to sit beside ${who[0]}.` : "Fay arrives, and it's urgent, so chair 0 is for Fay."}`, `${c("a")} has ${times(who.length, "item")}, with ${who.length > 1 ? `indexes 0 to ${who.length - 1}` : "index 0"}. The last index is always ${c("len(a) - 1")}. Next: ${c(`a.insert(${inp.plan ? 1 : 0}, "Fay")`)}.`);
      for (const k of SCRIPT(inp)) act(s, k, add);
      return outOf(s);
    },
    act(s, key, add) { s.me = true; act(s, key, add); },
    acts(s, { code: C }) {
      const i = Math.min(s.sel, s.a.length), x = next(s), full = s.a.length >= MAX, none = !s.a.length;
      return [
        { k: "add", off: full, n: C ? `a.append("${x}")` : `${x} joins at end` },
        { k: "put", off: full, n: C ? `a.insert(${i}, "${x}")` : `${x} takes chair ${i}` },
        { k: "out", off: none, n: C ? `a.pop(${i})` : `Call in chair ${i}` },
        { k: "last", more: true, off: none, n: C ? "a.pop()" : "The last one goes" },
        { k: "cut", more: true, off: none, n: C ? `b = a[:${i}]` : `Photo before ${i}` },
        { k: "same", more: true, off: !!s.b && s.b.kind === "same", n: C ? "b = a" : "Open the window" },
      ];
    },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const row = (L, tap) => L.map((x, i) => !x ? { v: C ? s.old : "free", pic: C ? undefined : "chair", k: "hole", cls: C ? "dim" : "wait" } : { v: x.v, k: x.k, pic: C ? undefined : FACE(x.v), cls: s.now.includes(x.k) ? s.tone : "", ...(tap ? { tap: "s" + i, lbl: C ? `Look at a[${i}], ${x.v}` : `Point at chair ${i}, ${x.v}` } : {}) });
      const B = s.b, same = B && B.kind === "same";
      return [
        { t: "cells", can: C ? "Press an item to choose i" : "Press a person to point at their chair", cap: C ? "a" : undefined, idx: true, items: row(s.a, true), ptr: s.a.length ? { [C ? "i" : "chosen"]: Math.min(s.sel, s.a.length - 1) } : {}, empty: C ? "[]" : "nobody is waiting" },
        !B ? null : { t: "list", k: "b", kind: "plain", cap: C ? (same ? "b: a second name for the same list" : "b: a list of its own") : same ? "Through the window: the same row" : "The photo", items: (same ? s.a : B.items).map(x => x ? { k: x.k, v: x.v, cls: same ? "wait" : "seen" } : { k: "hole", v: C ? s.old : "empty chair", cls: "dim" }), empty: C ? "[]" : "nobody" },
        { t: "table", k: "log", more: true, cols: C ? ["call", "work"] : ["What happened", "How much work"], rows: s.log.map((x, i) => ({ k: x.k, cells: [C ? x.c : x.e, x.w === "copy" && (C || x.c !== "b = a") ? (C ? `${x.n} ${x.n === 1 ? "copy" : "copies"}` : !x.n ? "nobody in it" : x.n === 1 ? "1 in the photo" : x.n + " in the photo") : C ? times(x.n, "move") : x.n === 1 ? "1 person moved" : x.n ? x.n + " people moved" : "nobody moved"], cls: i === s.log.length - 1 ? "seen" : "" })), empty: C ? "no call yet" : "nothing yet" },
      ];
    },
    goals: [
      { n: { e: "Empty the room, one by one, without anybody having to change chairs", c: "Empty the list without a single move" }, ok: x => !x.s.a.length && x.s.left > 1 && !x.s.mine, by: { acts: ["last", "last", "last", "last", "last", "last"] },
        hint: { e: "Who can go without leaving a gap in the row? Point at that person first.", c: "Which item can go without leaving a gap? Choose that index first." }, how: { e: "It always sends the last one home. Nobody sits behind that chair, so there is no gap to close, and nobody has to move.", c: "It calls <code>a.pop()</code> each time. Nothing comes after the last item, so there is nothing to move: O(1) for each call." } },
      { n: { e: "Make 7 people move with one press", c: "Make 7 items move with a single call" }, ok: x => x.s.moves >= 7, by: { acts: ["add", "put"] },
        hint: { e: "How many people must sit in the row first? And which chair makes all of them move?", c: "How long must the list be first? And which index makes all items move?" }, how: { e: "One more person joins at the end, so now there are 7. Then somebody takes chair 0, and all 7 have to move over by one.", c: "<code>append</code> makes the list 7 items long without a move. Then <code>insert(0, x)</code> has to move all 7." } },
      { n: { e: "Get a view of the row that changes by itself when somebody joins or leaves", c: "Change only " + c("a") + ", so that " + c("b") + " changes too" }, ok: x => x.s.both, by: { acts: ["same", "add"] },
        hint: { e: "A photo stays as it is. But what do you see when you look through a window?", c: "A slice is a list of its own. What does b = a give you?" }, how: { e: "It opens the window to the room. That's no photo: you see the very same chairs, so you also see the person who joins.", c: "<code>b = a</code> makes no new list, only a second name. So what <code>append</code> does to <code>a</code> shows in <code>b</code> too." } },
    ],
    think: ["Ask <b>where</b> you add and remove. At the end, a list is fast. At the front, everything behind has to move: take a <code>deque</code>.", "Before you change a list, ask who else uses it. <code>b = a</code> is a second name, <code>a[:]</code> is a copy.", "<code>[[0] * 3] * 2</code> holds the same row twice, so one change shows in both places. Build rows with a comprehension.", "If a row should never change, like a position (row, column), use a tuple. It can also be a dict key."],
    life: ["The Undo button of an editor: the newest change is added at the end and taken back from the end.", "A song list on a phone: putting a song first moves all the others down by one.", "Two people with the same shared document see each other's changes. Two people with a copy each don't."],
    map: [["The row of chairs", "The list <code>a</code>"], ["The number on a chair", "The index, starting at 0"], ["A person moves one chair", "One run of <code>a[k] = a[k - 1]</code>"], ["The last one goes", "<code>a.pop()</code>: O(1)"], ["The first one is called in", "<code>a.pop(0)</code>: O(n)"], ["A photo", "A slice: a new list"], ["The window", "<code>b = a</code>: the same list"]],
    limit: "Python moves the items as one block, which is much faster than a loop like this, but it still has to move them all. A copy also shares its items: if an item is itself a list, both lists see a change inside it. And once in a while <code>append</code> has to copy the whole list to a bigger place, so it is O(1) on average.",
    pre: `class Row(list):
    sets = 0
    def __setitem__(self, k, x):
        self.sets += 1
        list.__setitem__(self, k, x)
def play(who, new, ops):
    a, b, n, sel, puts = Row(who), None, 0, 0, 0
    for op in ops:
        i = min(sel, len(a))
        if op == "same": b = a
        elif op == "cut": b = first(a, i)
        elif op in ("add", "put"):
            insert(a, len(a) if op == "add" else i, new[n % len(new)])
            n += 1
        elif op in ("last", "out"):
            pop(a, len(a) - 1 if op == "last" else i)
            sel = max(0, min(sel, len(a) - 1))
        elif a: sel = min(int(op[1:]), len(a) - 1)
    return [a, b, a.sets - n]`,
    py: (inp, acts) => `play(${JSON.stringify(inp.who)}, ${JSON.stringify(NEW)}, ${JSON.stringify(SCRIPT(inp).concat(acts))})`,
    out: r => outOf(r.steps[r.steps.length - 1].s),
  });
})();
// ==== py.loops ====
{
// Loops: a walk along a row of berry bushes. range() says which ones, continue skips one, break ends the walk.
(() => {
  const R0 = "ripe", G = "green", W = "wasp", NEXT = { [R0]: G, [G]: W, [W]: R0 }, B0 = [R0, G, R0, R0, W, R0], N = 6;
  const rep = (n, f = () => R0) => Array.from({ length: n }, (_, i) => f(i));
  const range = (a, b, s) => { const o = []; for (let i = a; s > 0 ? i < b : i > b; i += s) o.push(i); return o; };
  const nums = L => L.length > 1 ? L.slice(0, -1).join(", ") + " and " + L[L.length - 1] : L.join(""), at = L => (L.length > 1 ? "bushes " : "bush ") + nums(L), cap = x => x[0].toUpperCase() + x.slice(1);
  const berry = "        if bushes[i] == \"wasp\":\n            break\n        if bushes[i] == \"green\":\n";
  // how the walk ends: at wasps, past the last bush, never, or where the plan says. "none": there was nothing to visit. "lucky": the forgetful walker met no green bush
  const ends = ({ bushes, start, stop, step, kind }) => { const bad = kind === "stuck"; if (!range(start, stop, step).length) return "none"; for (const i of range(start, stop, step)) { if (bushes[i] === undefined) return "past"; if (bushes[i] === W) return bad ? "lucky" : "wasps"; if (bushes[i] === G && bad) return "never"; } return bad ? "lucky" : "plan"; };
  PLAY({
    id: "py.loops",
    name: { e: "Which bushes do you visit?", c: "for, while, range, break and continue" },
    story: { e: "You walk along a row of fruit bushes. You pick ripe fruit, skip green bushes, and go home when you see wasps.", c: "<code>range()</code> gives the numbers for <code>i</code>. <code>continue</code> ends one round, <code>break</code> ends the whole loop." },
    aim: { e: "See which rounds a loop does, which one it skips, and what makes it stop.", c: "See which values <code>i</code> gets, and what <code>continue</code> and <code>break</code> do to the rounds." },
    link: ({ kind }) => ({ e: `Each visit is one round of the loop. ${kind === "for" ? "Your plan is the range" : "\"Stop before number ...\" is the test of the while"}. Skipping a green bush is continue, and going home because of wasps is break.`, c: "<code>for</code> takes the next number by itself. <code>while</code> goes on as long as its test is true, and your code must change <code>i</code>. <code>continue</code> ends one round, <code>break</code> the whole loop." }),
    task: { e: "Work out which bushes you visit, and where the walk ends.", c: "Work out which values <code>i</code> gets, and where the loop ends." },
    press: { e: "Press a bush to change it: ripe, green, wasp.", c: "Press a value of <code>bushes</code> to change it: ripe, green, wasp." },
    watch: { e: "The sign \"stop\" above the row. How close do you get to it, and why no further?", c: "The sign <code>stop</code> above the row. How close does <code>i</code> get to it, and why no further?" },
    got: inp => ({
      wasps: { e: "Your plan names the bushes, but what you find there can change it. A green bush is only skipped, and the walk goes on. Wasps end the whole walk, so you never see what's behind them.", c: "<code>continue</code> ends only the round that is running, then the loop goes on. <code>break</code> ends the whole loop. The values that were still to come never get a round, even if they were planned." },
      plan: { e: "The walk ends before the stop number, so a bush with that number is never visited. That's how people plan one bush too few. A green bush on the way is only skipped, it doesn't end the walk.", c: "<code>stop</code> itself never gets a round: the loop ends before it. That's a common reason for one round too few. <code>continue</code> ends only the round that is running, then the loop goes on." },
      past: { e: "The plan went past the last bush. The numbers begin at 0, so the last one is one less than the number of bushes. Nobody shortens a plan that is too long: the walk breaks down.", c: "Positions begin at 0, so the last one is <code>len(bushes) - 1</code>. A loop that goes further asks for a value that isn't there: an <code>IndexError</code>. <code>range(len(bushes))</code> gives exactly the positions that exist." },
      never: { e: "Saying \"skip\" doesn't move anybody. Without a step, the next visit is the same one again, for ever. So every visit has to end with a step, also when you only skip the bush.", c: "Without <code>break</code>, this loop ends only when the test at its top is false. <code>continue</code> jumped over the line that changes <code>i</code>, so the test stayed true. Every path through the loop has to make progress." },
      none: { e: "You look at the plan before the first step, not after it. If you stand at the stop number already, or past it, you visit no bush at all. That isn't a mistake, it's a walk with zero visits.", c: "A loop can have zero rounds: the end is tested before the first round, not after it. That's not an error. A <code>range</code> that starts at its <code>stop</code>, or beyond it, is empty, like a list without items." },
      lucky: { e: "The forgetful walker got home, but only because no green bush was in the way. At a green one they would stand still for ever. One walk that goes well doesn't prove that nothing is wrong.", c: "The loop ended, but only because <code>continue</code> never ran. The step is still missing there, so a single <code>\"green\"</code> on the way would keep it running for ever. One good run proves little." },
    })[ends(inp)],
    quiz: { q: { e: "You look for your bag in a row of 100 lockers. The 10th is locked, so you skip it. Your bag is in the 40th, so you go home. How many did you walk up to?", c: "A loop goes over 100 values. The 10th one runs into <code>continue</code>, the 40th one into <code>break</code>. How many rounds have started?" },
      opts: ["10", "39", "40", "100"], a: 2,
      why: { e: "You did walk up to the locked one, so it counts, and skipping it didn't end your search. Finding the bag did: you never see the other 60.", c: "<code>continue</code> ends its own round early, but that round had started, and the loop goes on. <code>break</code> ends the loop in round 40, so the other 60 values never get a round." } },
    start: { bushes: B0, start: 0, stop: 6, step: 1, kind: "for" },
    inputs: [
      { k: "kind", n: { e: "How you walk", c: "Loop" }, t: "pick", opts: [["for", { e: "With a list of numbers", c: "for" }], ["while", { e: "Step by step", c: "while" }], ["stuck", { e: "Forgetful", c: "while, a step missing" }]] },
      { k: "start", n: { e: "Start at bush", c: "start" }, t: "range", min: 0, max: N - 1 },
      { k: "stop", n: { e: "Stop before number", c: "stop" }, t: "range", min: -1, max: N + 1 },
      { k: "step", n: { e: "Visit", c: "step" }, t: "pick", num: true, opts: [[1, { e: "Every bush", c: "1" }], [2, { e: "Every second", c: "2" }], [-1, { e: "Backwards", c: "-1" }]] },
    ],
    turn: { inp: { bushes: [G, R0, R0, G, R0, R0], start: 1, stop: 5, step: 1, kind: "for" }, e: "Start at bush 1 and stop before number 5. No wasps today. Which bush is the last one you visit?", c: "Now <code>range(1, 5, 1)</code>, and no <code>\"wasp\"</code>. Which value of <code>i</code> is the last one?" },
    tries: [
      { n: { e: "One bush too few", c: "Off by one" }, inp: { bushes: rep(N), start: 0, stop: 5, step: 1, kind: "for" } },
      { n: { e: "One bush too many", c: "Past the end" }, inp: { bushes: rep(N, i => i === 4 ? G : R0), start: 2, stop: 7, step: 1, kind: "for" } },
      { n: { e: "The forgetful walker", c: "It never ends" }, inp: { bushes: B0, start: 0, stop: 6, step: 1, kind: "stuck" } },
    ],
    random(r) { const n = k => Math.floor(r() * k), step = [1, 1, 2, -1][n(4)], start = step < 0 ? 3 + n(3) : n(3); return { bushes: rep(N, () => { const x = r(); return x < .6 ? R0 : x < .88 ? G : W; }), start, stop: step < 0 ? n(4) - 1 : 4 + n(4), step, kind: ["for", "for", "while", "stuck"][n(4)] }; },
    hint: { e: "Press a bush to change it: ripe, green, wasp.", c: "Press a value of <code>bushes</code> to change it: ripe, green, wasp." },
    code: ({ kind, step }) => "def pick(bushes, start, stop, step):\n    picked = []\n" + (kind === "for"
      ? "    for i in range(start, stop, step):\n" + berry + "            continue\n        picked.append(i)\n    return picked"
      : `    i = start\n    while i ${step > 0 ? "<" : ">"} stop:\n` + berry + (kind === "while" ? "            i += step\n" : "") + "            continue\n        picked.append(i)\n        i += step\n    return picked"),
    run({ bushes, start, stop, step, kind }, add) {
      const F = kind === "for", K = kind === "while", L = F ? { init: [], head: 3, w: 4, br: 5, g: 6, go: [7], ap: [8], ret: 9 } : { init: [3], head: 4, w: 5, br: 6, g: 7, go: K ? [8, 9] : [8], ap: K ? [10, 11] : [9, 10], ret: K ? 12 : 11 };
      const all = range(start, stop, step), picked = [], rows = [], s = { i: null, picked, rows, fail: null, stuck: false, done: false }, cmp = step > 0 ? "<" : ">", asked = {}, once = k => asked[k] ? false : (asked[k] = true);
      add([2, ...L.init], s, `You start at bush ${start} and ${step < 0 ? "walk backwards" : step > 1 ? "visit every second one" : "visit them one by one"}. The plan says: stop before number ${stop}.`,
        F ? `<code>picked</code> is empty. <code>range(${start}, ${stop}, ${step})</code> will hand out the numbers for <code>i</code>, one per round.` : `<code>picked</code> is empty and <code>i</code> starts at ${start}. A <code>while</code> loop has no range: your code has to change <code>i</code> itself.`);
      let i = start, last = null, over = "end";
      for (;;) {
        if (!(step > 0 ? i < stop : i > stop)) break;
        const v = bushes[i]; last = i;
        if (v === undefined) {
          Object.assign(s, { i, fail: i }); rows.push([i, "nothing", "error"]);
          add(F ? [L.head, L.w] : [L.head, L.w], s, `There is no bush ${i}. The numbers start at 0, so ${bushes.length} bushes end at number ${bushes.length - 1}, and your walk breaks down.`, `<code>bushes[${i}]</code> raises an <b>IndexError</b>. ${bushes.length} values have the positions 0 to ${bushes.length - 1}.`,
            once("over") ? { q: { e: `You passed bush ${i - step}. The plan says stop before ${stop}. What is at number ${i}?`, c: `stop is ${stop}, so i becomes ${i}. What is bushes[${i}]?` }, opts: [{ e: "The last bush", c: "The last value" }, { e: "Nothing: there is no such bush", c: "An error: no such position" }, { e: "The first bush again", c: "The first value again" }], a: 1, why: { e: "Count from 0: the sixth bush has number 5.", c: `With ${bushes.length} values, the last position is ${bushes.length - 1}.` } } : null);
          return "IndexError";
        }
        s.i = i;
        if (v === W) {
          rows.push([i, v, "break"]); over = "break";
          const rest = all.slice(all.indexOf(i) + 1).filter(k => k < bushes.length);
          add([L.head, L.w, L.br], s, rest.length ? `Wasps at bush ${i}! You go straight home. ${cap(at(rest))} ${rest.length > 1 ? "were" : "was"} on the plan, but you never get there.` : `Wasps at bush ${i}! You go straight home. This was the last bush on the plan anyway.`, `<code>break</code> leaves the loop at once. ${rest.length ? `The ${rest.length > 1 ? "rounds" : "round"} with i = ${nums(rest)} never ${rest.length > 1 ? "happen" : "happens"}.` : all.indexOf(i) < all.length - 1 ? `The next value of i would have been ${i + step}, where there is no bush.` : "This was the last round anyway."}`,
            rest.length && once("break") ? { q: { e: `The next bush has wasps. What about bush ${rest[0]} behind it?`, c: `bushes[${i}] is "wasp", so break runs. What about i = ${rest[0]}?` }, opts: [{ e: "You go round, and carry on there", c: "The loop goes on with it" }, { e: "You never get there", c: "It never happens" }], a: 1, why: { e: "Wasps end the whole walk, not only the visit to one bush.", c: "break ends the whole loop. Only continue goes on with the next round." } } : null);
          break;
        }
        if (v === G) {
          const again = rows.filter(r => r[0] === i).length, next = i + step, ok = step > 0 ? next < stop : next > stop; rows.push([i, v, "continue"]);
          const ask = !again && kind === "stuck" && once("stuck") ? { q: { e: "This walker sees a green bush and says \"skip it\", but doesn't take a step. What comes next?", c: "At a green bush this code runs continue, but not i += step. What comes next?" }, opts: [{ e: `Bush ${next}`, c: `i = ${next}` }, { e: `Bush ${i} again`, c: `i = ${i} again` }, { e: "The walk is over", c: "The loop ends" }], a: 1, why: { e: "Nobody moves the walker. Saying \"skip\" doesn't move their feet.", c: "Only i += step changes i. Without it, the condition and the bush stay the same." } }
            : !again && kind !== "stuck" && ok && bushes[next] !== undefined && once("skip") ? { q: { e: `Bush ${i} is green. What happens to the walk?`, c: `bushes[${i}] is "green", so continue runs. What happens?` }, opts: [{ e: "It ends here", c: "The loop ends" }, { e: `It goes on at bush ${next}`, c: `The next round starts, with i = ${next}` }, { e: `Bush ${i} is picked anyway`, c: `${i} is still added to picked` }], a: 1, why: { e: "A green bush is only skipped. The walk itself goes on.", c: "continue jumps over the rest of this round only. break would end the loop." } } : null;
          if (kind !== "stuck") { add([L.head, L.w, L.g, ...L.go], s, `Bush ${i} is green. Green fruit is sour, so you leave it and walk on. Only this one bush is skipped.`, F ? `<code>continue</code> jumps over <code>append</code> and back to the <code>for</code> line, which takes the next number.` : `<code>i += step</code> has to come <b>before</b> <code>continue</code>. Otherwise <code>i</code> would stay ${i}.`, ask); i = next; continue; }
          add([L.head, L.w, L.g, ...L.go], s, !again ? "Green, so you skip it. But you forgot to take a step, so you're still standing here." : again === 1 ? "You look up and see a green bush. \"Skip it!\" And you still haven't moved." : "Nothing has changed, so nothing will ever change. You'll stand here until somebody fetches you.",
            !again ? `<code>continue</code> jumps back to the condition, but <code>i</code> is still ${i}.` : again === 1 ? `<code>${i} ${cmp} ${stop}</code> is still true, and the bush is still green. The same round again.` : `An <b>infinite loop</b>: nothing in this round changes <code>i</code>, so the condition stays true. You would have to stop the program yourself.`, ask);
          if (again > 1) { s.stuck = true; s.i = i; add(null, s, "To get home, take the step before you say \"skip\". Every round has to bring you closer to the end.", "The fix is one line: <code>i += step</code> before <code>continue</code>. Every <code>while</code> loop needs progress towards its end in <b>every</b> path."); return "forever"; }
          continue;
        }
        picked.push(i); rows.push([i, v, "pick"]);
        add([L.head, L.w, L.g, ...L.ap], s, [`Bush ${i} has no wasps and isn't green, so you pick. The first fruit is in the basket.`, `Bush ${i}: the same two checks again. Any wasps? Still green? Neither, so you pick.`, `At bush ${i} you check the same things: first wasps, then green. Only the bush is a different one. You pick again.`][picked.length - 1] || `Bush ${i} is ripe too, so you pick and walk on.`,
          `${["Neither <code>if</code> is true, so the round gets to <code>append(" + i + ")</code>.", `The same lines run again, now with i = ${i}.${F ? " The <code>for</code> line set it for you." : ""}`, "Each round starts at the top of the loop. Only <code>i</code> and <code>picked</code> are different."][picked.length - 1] || `Both conditions are false, so <code>append(${i})</code> runs.`}${F ? "" : ` Then <code>i += step</code> makes i = ${i + step}.`}`);
        i += step;
      }
      s.i = null; s.done = true;
      const near = over === "end" && stop >= 0 && stop < bushes.length && all.length && last + step === stop, none = !all.length;
      add(over === "break" ? [L.ret] : [L.head, L.ret], s,
        `${none ? (start === stop ? `You never set off: you already stand at number ${stop}, and you must stop before it.` : `You never set off: walking ${step > 0 ? "forwards" : "backwards"} from ${start}, you are past ${stop} already.`) : near ? `You stop before bush ${stop}, so you don't visit it. That's the bush people forget.` : over === "break" ? (picked.length ? "The wasps ended the walk, but you keep what is already in the basket." : "The wasps came before you could pick anything.") : stop < 0 ? "To reach bush 0 on the way back, the plan had to say -1." : `The next number would be ${last + step}, and you must stop before ${stop}.`} ${picked.length ? `You picked at ${at(picked)}.` : "The basket is empty."}`,
        `${none ? `The loop does <b>zero rounds</b>: ${F ? `range(${start}, ${stop}, ${step}) is empty` : `<code>${start} ${cmp} ${stop}</code> is false from the start`}. That's not an error.` : over === "break" ? "<code>break</code> jumped to the line after the loop." : near ? `<code>stop</code> itself is never visited: the last round had i = ${last}.` : stop < 0 ? "<code>stop</code> is left out when counting down too, so reaching 0 takes a stop of -1." : `The next value would be ${last + step}, and that is not before ${stop}.`} Returns <code>[${picked.join(", ")}]</code>.`,
        near ? { q: { e: `The plan says "stop before number ${stop}". Do you still visit bush ${stop}?`, c: `stop is ${stop}. Is there a round with i = ${stop}?` }, opts: [{ e: "Yes, it's the last one", c: `Yes, as the last round` }, { e: `No, ${last} was the last one`, c: `No, i = ${last} was the last round` }], a: 1, why: { e: `To include bush ${stop}, the plan must say one number further.`, c: `The stop value is left out. To include ${stop}, write ${stop + Math.sign(step)}.` } }
          : none ? { q: { e: `You start at ${start}, walk ${step > 0 ? "forwards" : "backwards"}, and must stop before ${stop}. How many bushes do you visit?`, c: `How many rounds does ${F ? `range(${start}, ${stop}, ${step})` : `while i ${cmp} stop`} give?` }, opts: [{ e: "None", c: "0" }, { e: "Just the first one", c: "1" }, { e: "You walk for ever", c: "It never ends" }], a: 0, why: { e: "The check comes before the first step, not after it.", c: "The condition is tested before the first round, so a loop may do nothing at all." } } : null);
      return picked.slice();
    },
    draw(s, { inp: { bushes, start, stop, step }, code }) {
      const was = Object.fromEntries(s.rows.map(r => [r[0], r[2]])), DO = { pick: { e: "pick", c: "append" }, continue: { e: "skip", c: "continue" }, break: { e: "go home", c: "break" }, error: { e: "no bush here", c: "IndexError" } }, T = s.stuck ? s.rows.slice(-3) : s.rows;
      const P = code ? {} : { [R0]: "berries", [G]: "leaf", [W]: "wasp" }, y = code ? 66 : 62;   // drawings only in the everyday view
      const X = i => 24 + 45 * (stop < 0 ? i + 1 : i), me = s.i !== null ? s.i : s.rows.length || s.done ? null : start, nodes = [];
      nodes.push({ k: "stop", x: X(stop), y: 18, v: "stop", box: true, bw: 36, cls: "wait" });
      bushes.forEach((v, i) => nodes.push({ k: i, x: X(i), y, v, box: true, bw: 40, pic: P[v], pw: 32, sub: i, tap: "b" + i, lbl: `Bush ${i}, ${v}: change to ${NEXT[v]}`, cls: i === s.i ? "on" : was[i] === "pick" ? "ok" : was[i] === "continue" || was[i] === "break" ? "seen" : s.done || s.fail !== null ? "dim" : "" }));
      for (const i of [-1, N, N + 1]) if (i === stop || i === s.i || (i === N && stop > N)) nodes.push({ k: "x" + i, x: X(i), y, v: "", box: true, bw: code ? 40 : 32, sub: i, cls: i === s.i ? "bad" : "dim" });
      if (me !== null) nodes.push({ k: "me", x: X(me), y: code ? 120 : 138, v: code ? "i" : "you", r: 16, pic: code ? undefined : "person", pw: 34, cls: code ? "on" : "" });
      return [
        { t: "graph", h: code ? 142 : 176, mw: 520, can: code ? "Press a value to change it" : "Press a bush to change it", cap: code ? "bushes (tick: its number is in picked)" : "The row of bushes (tick: picked)", alt: "Six bushes, where you stand, and where to stop", nodes, edges: [{ a: "stop", b: stop < 0 || stop >= N ? "x" + stop : stop, cls: "wait" }] },
        { t: "table", more: true, cap: code ? "Trace: one row per round" : "Your notes: one line per bush", cols: code ? ["round", "i", "bushes[i]", "runs"] : ["visit", "bush", "you see", "you do"], rows: T.map((r, j) => ({ k: s.rows.length - T.length + j, cells: [s.rows.length - T.length + j + 1, r[0], r[1], DO[r[2]][code ? "c" : "e"]], cls: j === T.length - 1 && !s.done ? "on" : "" })), empty: code ? "no rounds yet" : "no bush visited yet" },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.bushes[i] = NEXT[inp.bushes[i]]; return { inp }; },
    goals: [
      { n: { e: "Visit all 6 bushes, starting with the last one", c: "Visit all 6 positions, from 5 down to 0" }, ok: x => x.end && String(x.s.rows.map(r => r[0])) === "5,4,3,2,1,0", by: { inp: { bushes: rep(N), start: 5, stop: -1, step: -1, kind: "for" } },
        hint: { e: "You want to reach bush 0 on the way back. Which number comes after it, if you go on walking?", c: "You want i to reach 0 while counting down. Which value would come after 0?" }, how: { e: "It starts at bush 5 and walks backwards. The plan says: stop before number -1. With \"stop before 0\" you would never visit bush 0.", c: "<code>range(5, -1, -1)</code> counts down from 5 to 0. The stop value is never used, so a stop of 0 would leave out position 0." } },
      { n: { e: "Visit only bushes 1 and 3, and end without wasps", c: "Make i take only the values 1 and 3, without break" }, ok: x => x.end && Array.isArray(x.result) && String(x.s.rows.map(r => r[0])) === "1,3" && x.s.rows[1][2] !== "break", by: { inp: { bushes: B0, start: 1, stop: 4, step: 2, kind: "for" } },
        hint: { e: "From bush 1 to bush 3 you leave one out. And where are the wasps?", c: "From 1 to 3, i grows by 2. And where is the \"wasp\"?" }, how: { e: "It starts at bush 1 and visits every second one: 1, then 3. The next would be 5, but the plan says to stop before number 4.", c: "<code>range(1, 4, 2)</code> gives 1 and 3. The next value would be 5, which isn't before 4, so the loop ends without <code>break</code>." } },
      { n: { e: "Send the forgetful walker home, past at least 4 bushes", c: "Keep the missing step, but let 4 or more rounds end normally" }, ok: x => x.end && x.inp.kind === "stuck" && Array.isArray(x.result) && x.s.rows.length > 3, by: { inp: { bushes: rep(N), start: 0, stop: 6, step: 1, kind: "stuck" } },
        hint: { e: "The forgetful walker only gets stuck at one kind of bush. Which one?", c: "The step is only missing before continue. Which value leads there?" }, how: { e: "All bushes are ripe now. The forgetful walker only forgets the step at a green bush, so nothing goes wrong in 6 visits.", c: "No value is <code>\"green\"</code>, so <code>continue</code> never runs, and <code>i += step</code> runs in every round. The mistake is still in the code." } },
    ],
    think: ["Say the first and the last value of <code>i</code> out loud. Most wrong loops are wrong at one of these two ends.", "Do you know the values in advance? Use <code>for</code>. Do you only know when to stop? Use <code>while</code>.", "In a <code>while</code> loop, follow every path to the bottom: does each one move towards the end?", "Not sure? Write the table: one row per round, one column per variable."],
    life: ["Looking for your keys, pocket after pocket: you stop as soon as you find them. That's <code>break</code>.", "Going through your messages and passing over the adverts, but reading on. That's <code>continue</code>.", "Stirring until the soup boils is a <code>while</code> loop, and it only ends because the stove is on."],
    map: [["The numbers on your plan", "<code>range(start, stop, step)</code>"], ["The bush where you stand", "<code>i</code>"], ["One visit", "One round of the loop"], ["Skipping a green bush", "<code>continue</code>"], ["Going home because of wasps", "<code>break</code>"], ["Taking a step yourself", "<code>i += step</code>"], ["The basket", "<code>picked</code>"]],
    limit: "You would notice quickly that you're standing still. A computer doesn't: it repeats the same round very fast, for ever, until someone stops it.",
    pre: `class Tired(Exception):
    pass
class Row(list):
    looks = 0
    def __getitem__(self, i):
        self.looks += 1
        if self.looks > 200:
            raise Tired
        return list.__getitem__(self, i)`,
    py: ({ bushes, start, stop, step }) => `try:\n    RESULT = pick(Row(${JSON.stringify(bushes)}), ${start}, ${stop}, ${step})\nexcept IndexError:\n    RESULT = "IndexError"\nexcept Tired:\n    RESULT = "forever"`,
  });
})();
}
// ==== py.start ====
// A first program: five instructions the learner can put in another order. The robot (Python) does exactly what they say, top to bottom.
(() => {
  const ALL = ["D", "N", "H", "C", "P"], Q = v => JSON.stringify(v);
  const SHORT = { D: "def greet", N: "name =", H: "print Hello", C: "card =", P: "print card" };
  const card = (k, { name, end }) => ({
    D: `Learn to greet: ${end === "return" ? "write \"Hi\" and a name on a card, and bring it back" : "shout \"Hi\" and a name"}.`,
    N: `Write ${name} on a name tag.`,
    H: `Shout "Hello," and the name tag.`,
    C: "Greet the person on the name tag. Put what comes back on a tray.",
    P: "Shout what is on the tray.",
  })[k];
  const src = ({ order, name, end }) => order.map(k => ({
    D: `def greet(person):\n    ${end === "return" ? `return "Hi " + person` : `print("Hi " + person)`}`,
    N: `name = ${Q(name)}`, H: `print("Hello,", name)`, C: "card = greet(name)", P: "print(card)",
  })[k]).join("\n");
  // does this order stop with an error? (the same test as in `task`)
  const stops = ({ order }) => { const p = k => order.indexOf(k); return p("N") > p("H") || p("N") > p("C") || p("D") > p("C") || p("C") > p("P"); };
  PLAY({
    id: "py.start",
    name: { e: "The robot that never guesses", c: "Your first program, line by line" },
    story: { e: "A robot helps at a party and follows your instructions from top to bottom. Someone in the next room wants a greeting on a card.", c: "Python runs a program from the top, one line at a time. At the end, a test calls <code>greet</code>." },
    aim: { e: "See how Python runs a program line by line, and how a function hands its answer back.", c: "See what each line does, and what comes back from a call." },
    link: { e: "The instructions are the program, and the robot is Python. \"Learn to greet\" makes a function. Shouting is print, and bringing a card back is return.", c: "Python runs the lines from the top and never guesses. <code>def</code> stores a function, a call runs it. <code>print</code> only shows a value, <code>return</code> hands it over." },
    task: inp => stops(inp) ? { e: "Find out where the robot stops, and what is missing there.", c: "Find out where the program stops, and which name is missing there." }
      : { e: "Find out what the robot does at each instruction, and what the next room gets.", c: "Find out what each line does, and what the test gets back." },
    press: { e: "Press an instruction to move it one place up. The top one goes to the bottom.", c: "Press a block to move it one place earlier. The first one goes to the end." },
    watch: inp => stops(inp) ? { e: "What the robot has and knows so far. Is it enough for the next instruction?", c: "The names Python knows so far. Is every name there that the next line uses?" }
      : { e: "The tray below the instructions: what does the robot put on it after it has greeted?", c: "The name <code>card</code>: which value does it get when the call <code>greet(name)</code> is over?" },
    got: inp => stops(inp) ? { e: "The robot works from the top down, one instruction at a time, and never looks ahead. It can only use what earlier instructions have given it. So whatever is needed has to come first.", c: "Python runs the lines from the top, one at a time. A name exists only after the line that creates it has run. Use it earlier, and the program stops with a <code>NameError</code>." }
      : inp.end === "return" ? { e: "The robot brought the greeting back instead of shouting it. So a later instruction could use it, and so could someone who never hears the robot. Shouting only reaches people who can hear it.", c: "<code>return</code> gives the value to the code that called <code>greet</code>. So a later line can use it, and a test can check it, even if nothing is ever printed." }
        : { e: "Shouting a greeting and handing it over are two different things. The robot did exactly what it had learned, and that was only to shout. So the tray stayed empty, and the next room got nothing.", c: "<code>print</code> shows a value on the screen, <code>return</code> gives it to the code that called. <code>greet</code> has no <code>return</code>, so its call gives <code>None</code>, and the test fails although the screen looks right." },
    quiz: inp => stops(inp) ? { q: { e: "The robot has 10 instructions. Number 7 needs something that only number 9 makes. Which ones get done?", c: "A program has 10 lines and no functions. Line 7 uses a name that only line 9 creates. Which lines do their work?" },
      opts: [{ e: "None, it checks the whole list first", c: "None, Python checks all the names first" }, { e: "1 to 6, and nothing after that", c: "Lines 1 to 6, and nothing after that" }, { e: "All of them except number 7", c: "All of them except line 7" }], a: 1,
      why: { e: "It works from the top down and checks nothing beforehand. So 1 to 6 are done, at 7 it gets stuck, and it never comes to 8.", c: "A missing name shows up only when its line runs. By then lines 1 to 6 have run, and what they printed stays. After the error, Python doesn't go on with line 8." } }
      : { q: { e: "The robot has learned to count guests and shout the number. You say: \"Count, and add one to the number that comes back.\" There are 12 guests. What happens?", c: "<code>count()</code> prints 12 and has no <code>return</code>. What does <code>n = count() + 1</code> do?" },
      opts: [{ e: "It shouts 12 and ends up with 13", c: "It prints 12, and n becomes 13" }, { e: "It shouts 12 and ends up with 1", c: "It prints 12, and n becomes 1" }, { e: "It shouts 12 and then gets stuck", c: "It prints 12, then an error" }], a: 2,
      why: { e: "No number comes back, not even a zero, so there is nothing to add one to. The 12 was only for the ears. If the robot brought it back on a card, it could go on to 13.", c: "The call gives <code>None</code>. That isn't the number 0, so adding 1 to it is a <code>TypeError</code>. The 12 was only for the screen. With <code>return 12</code>, <code>n</code> would be 13." } },
    start: { order: ALL, name: "Asha", end: "return" },
    inputs: [
      { k: "end", n: { e: "The greeting is", c: "Last line of greet" }, t: "pick", opts: [["print", { e: "Shouted", c: "print" }], ["return", { e: "Brought on a card", c: "return" }]] },
      { k: "name", n: { e: "Name on the tag", c: "name" }, t: "text", max: 8 },
    ],
    fix(inp) { inp.name = String(inp.name).trim(); return inp; },
    check: ({ name }) => /^\p{L}{1,8}$/u.test(name) ? "" : "Type a name with 1 to 8 letters and no spaces.",
    turn: { inp: { order: ["N", "D", "H", "C", "P"], name: "Ravi", end: "print" }, e: "Another name, and this robot has only learned to shout. What does the next room get now?", c: "Now <code>greet</code> ends with <code>print</code>, not <code>return</code>. What does the test get back?" },
    tries: [
      { n: { e: "Learn to greet too late", c: "Call before def" }, inp: { order: ["N", "C", "D", "H", "P"], name: "Asha", end: "return" } },
      { n: { e: "No name tag yet", c: "Name used too early" }, inp: { order: ["D", "H", "N", "C", "P"], name: "Ravi", end: "return" } },
    ],
    random(r) { const L = ALL.slice(); for (let i = 4; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return { order: L, name: ["Ravi", "Mina", "Leo", "Noor"][Math.floor(r() * 4)], end: r() < .5 ? "print" : "return" }; },
    hint: { e: "Press an instruction to move it one place up. The top one goes to the bottom.", c: "Press a block to move it one place earlier. The first one goes to the end." },
    code: src,
    run({ order, name, end }, add) {
      const hands = end === "return", hi = "Hi " + name, at = {}; let n = 1; for (const k of order) { at[k] = n; n += k === "D" ? 2 : 1; }
      const s = { done: [], now: null, has: {}, job: null, out: [], err: "", test: null };
      const shout = v => s.out.push(v);
      add(null, s, "The robot has done nothing yet. It will start with the top instruction, whatever that is.", "Nothing has run yet. Python always starts with line 1.");
      for (const k of order) {
        const miss = k === "H" && !("name" in s.has) ? "name" : k === "C" && !("greet" in s.has) ? "greet" : k === "C" && !("name" in s.has) ? "name" : k === "P" && !("card" in s.has) ? "card" : "";
        s.now = k;
        if (miss) {
          s.err = `NameError: name '${miss}' is not defined`;
          const later = { name: "N", greet: "D", card: "C" }[miss], w = { name: "name tag", card: "tray" }[miss];
          add(at[k], s, `${miss === "greet" ? "The robot hasn't learned to greet yet" : `There is no ${w} yet`}. That comes further down, but the robot never looks ahead, so it stops here.`,
            `<code>${miss}</code> gets its meaning on line ${at[later]}, and that line hasn't run yet. The program stops here with a <code>NameError</code>. ${s.out.length ? "What was printed before stays." : "Nothing has been printed."}`,
            { q: { e: `${miss === "greet" ? "Now the robot has to know how to greet" : `Now the ${w} is needed`}, but that comes in a later instruction. What does the robot do?`, c: `Line ${at[k]} uses <code>${miss}</code>, but line ${at[later]} comes later. What happens?` }, opts: [{ e: "It looks further down", c: `Python runs line ${at[later]} first` }, { e: "It stops", c: "The program stops with an error" }, { e: "It skips this one", c: "The line is skipped" }], a: 1, why: { e: "It only knows what it has already done. It doesn't guess and doesn't look ahead.", c: "Python knows only the names from lines that have already run. The last line of the error tells you which name is missing." } });
          return { out: s.out, err: s.err, test: null };
        }
        if (k === "D") {
          s.has.greet = 1;
          add(at.D, s, `The robot now knows how to greet. It hasn't greeted anyone, because nobody has asked for it yet.`, `<code>def</code> stores the steps under the name <code>greet</code>. The indented line below it waits until someone calls <code>greet</code>.`,
            { q: { e: "Next instruction: \"Learn to greet\". What will you hear?", c: "Next comes <code>def greet</code>. What does Python print when it reaches it?" }, opts: [{ e: `"${hi}"`, c: hi }, { e: "\"Hi\", without a name", c: "Hi person" }, { e: "Nothing", c: "Nothing" }], a: 2, why: { e: "Learning how to do something is not the same as doing it.", c: "Defining a function and calling it are two different things. The body runs only when it's called." } });
        } else if (k === "N") { s.has.name = name; add(at.N, s, `The robot writes ${name} on a name tag. From now on every later instruction can use it.`, `<code>name</code> now stands for <code>${Q(name)}</code>. The quotes tell Python to take it as text.`); }
        else if (k === "H") { shout("Hello, " + name); add(at.H, s, `The robot doesn't shout the words "name tag". It looks at the tag and shouts what is written there: "Hello, ${name}".`, `"Hello," has quotes, so it's printed as it is. <code>name</code> has none, so Python uses its value.`); }
        else if (k === "C") {
          s.job = name;
          add(at.C, s, `Now somebody asks for a greeting. The robot looks up how it learned to greet, and takes the name ${name} along.`, `The brackets call <code>greet</code>. Inside it, <code>person</code> stands for the same value as <code>name</code>.`);
          if (!hands) shout(hi); s.now = "D"; s.from = 1;
          add(at.D + 1, s, hands ? "The greeting is written on a card, so nobody hears it. Now the robot goes back to the instruction that asked for it." : "Everybody in the room hears the greeting, and that was all it learned to do. Now the robot goes back to the instruction that asked for it.",
            hands ? "<code>return</code> ends <code>greet</code>, and Python goes back to the line that called it. Nothing is printed." : "<code>print</code> shows the text on the screen. That was the last line of <code>greet</code>, so Python goes back to the line that called it.");
          s.has.card = hands ? hi : null; s.job = null; s.now = "C"; s.from = 0; s.got = 1;
          add(at.C, s, hands ? "The robot comes back with the card, so there is something to put on the tray." : "The robot comes back with empty hands, because it never learned to bring anything. So the tray stays empty.",
            hands ? "<code>greet(name)</code> now stands for the text that came back, so <code>card</code> gets it." : "<code>greet</code> has no <code>return</code>. Then a call gives back <code>None</code>, and <code>card</code> gets that.",
            { q: { e: "The robot is back. What does it put on the tray?", c: "Back on the line that called. What does <code>card</code> get?" }, opts: hands ? [{ e: `A card: ${hi}`, c: Q(hi) }, { e: "Nothing, nobody heard a greeting", c: "None, because nothing was printed" }, { e: `The name tag of ${name}`, c: Q(name) }] : [{ e: `A card: ${hi}`, c: Q(hi) }, { e: `The name tag of ${name}`, c: Q(name) }, { e: "Nothing", c: "None" }], a: hands ? 0 : 2,
              why: { e: hands ? "It learned to bring the card back. Then a later instruction can use it." : "Shouting is for ears. Only what is brought back can be used again later.", c: hands ? "<code>return</code> hands the value to the line that called. It doesn't need the screen." : "Showing a value and giving it back are different things. Without <code>return</code>, a call gives <code>None</code>." } });
          s.got = 0; s.done.push("C"); continue;
        } else { shout(s.has.card === null ? null : s.has.card); add(at.P, s, hands ? `The robot shouts what is on the tray: "${hi}". It brought the card back earlier, so it can still use it now.` : "The robot should shout what is on the tray. The tray is empty, so it shouts \"Nothing\". It does exactly what it was told, even when that makes no sense.", hands ? "The value was given back, so a later line can print it, or do something else with it." : "<code>card</code> is <code>None</code>, Python's word for \"nothing here\", and that is what appears."); }
        if (!s.done.includes(k)) s.done.push(k);
      }
      s.now = null; s.test = hands ? "ok" : "bad";
      add(null, s, hands ? `Someone in the next room asks for a greeting and gets a card: ${hi}. That works, even if they can't hear the robot.` : `Someone in the next room asks for a greeting. They can't hear the robot, and no card comes. It has only learned to shout, so it has nothing to bring.`,
        hands ? `A test calls <code>greet(${Q(name)})</code> and gets <code>${Q(hi)}</code> back. That's what an interview asks for.` : `A test calls <code>greet(${Q(name)})</code> and looks at what comes back, not at the screen. It gets <code>None</code>, so it fails. Only <code>return</code> hands the text over.`,
        { q: { e: "Someone in the next room can't hear the robot. They ask for a greeting. Do they get one?", c: `A test checks <code>greet(${Q(name)}) == ${Q(hi)}</code>. Does it pass?` }, opts: [{ e: hands ? "No, they had to hear it" : "Yes, it was loud and correct", c: hands ? "No, nothing was printed inside greet" : "Yes, the right text was on the screen" }, { e: hands ? "Yes, a card comes back" : "No, no card comes back", c: hands ? "Yes, that text comes back" : "No, it gets None" }], a: 1, why: { e: hands ? "The card is brought to them, so nobody has to hear anything." : "They only get what the robot brings, and it learned only to shout.", c: "Tests check the value a function returns. They don't read the screen." } });
      return { out: s.out.map(x => x === null ? "None" : x), err: "", test: s.has.card };
    },
    draw(s, { inp, code }) {
      const has = [], kn = "greet" in s.has, tag = "name" in s.has, tr = "card" in s.has;
      if (kn) has.push(["greet", "a function", s.now === "D" && !s.from ? "on" : ""]);
      if (tag) has.push(["name", Q(s.has.name), s.now === "N" ? "on" : ""]);
      if (tr) has.push(["card", s.has.card === null ? "None" : Q(s.has.card), s.got ? "on" : ""]);
      const loud = s.now === "H" || s.now === "P" || s.from && inp.end === "print";
      const cls = k => k === s.now ? (s.err ? "bad" : "on") : k === "C" && s.job ? "wait" : s.done.includes(k) ? "seen" : s.err ? "dim" : "";
      const fr = [{ k: "all", n: "the whole program", vars: has }]; if (s.job) fr.push({ k: "job", n: "inside greet", vars: [["person", Q(s.job)]], cls: "on" });
      return [
        code ? { t: "cells", cap: "Order of the blocks", can: "Press a block to move it one place earlier", items: inp.order.map(k => ({ k, v: SHORT[k], tap: k, lbl: `Move up: ${SHORT[k]}`, cls: cls(k) })) }
          : { t: "lines", num: true, prose: true, cap: "Your instructions", can: "Press an instruction to move it up", items: inp.order.map(k => ({ k, v: card(k, inp), pic: { D: "book", N: "tag", H: "megaphone", C: "handshake", P: "megaphone" }[k], tap: k, lbl: `Move up: ${card(k, inp)}`, cls: cls(k) })) },
        code ? { t: "frames", half: true, k: "has", cap: "Names Python knows now", items: fr }
          : { t: "cells", k: "had", items: [
            { k: "tag", pic: "tag", v: tag ? s.has.name : "none yet", sub: "name tag", cls: s.now === "N" ? "on" : tag ? "" : "dim" },
            { k: "tray", pic: s.has.card ? "paper" : "tray", v: tr ? (s.has.card === null ? "empty" : "card: " + s.has.card) : "none yet", sub: "tray", cls: s.got ? "on" : tr ? "" : "dim" },
            s.test ? { k: "room", pic: "person", v: s.test === "ok" ? "got a card" : "got nothing", sub: "next room", cls: s.test }
              : { k: "says", pic: "robot", v: s.err ? "stopped" : loud ? (s.out[s.out.length - 1] || "Nothing") + "!" : "...", sub: s.err ? "robot" : loud ? "robot shouts" : "robot is silent", cls: s.err ? "bad" : loud ? "on" : "" }] },
        code ? { t: "lines", half: true, more: true, k: "out", cap: "On the screen", items: s.out.map((v, i) => ({ k: "o" + i, v: v === null ? "None" : v })), empty: "nothing printed yet" }
          : { t: "list", kind: "plain", half: true, more: true, k: "say", cap: "What everybody hears", items: s.out.map((v, i) => ({ k: "o" + i, v: v === null ? "Nothing!" : v + "!" })), empty: "silence" },
        s.err || s.test ? { t: "lines", k: "end", more: true, prose: true, cap: s.err ? (code ? "The error" : "Stopped") : (code ? "The test" : "In the next room"), items: [{ k: "t", cls: s.err ? "bad" : s.test, v: s.err ? (code ? s.err : "The robot stands still.") : code ? `greet(${Q(inp.name)}) gave ${s.has.card === null ? "None" : Q(s.has.card)}` : s.test === "ok" ? `They got a card: ${s.has.card}` : "They got nothing" }] } : null,
      ];
    },
    tap(k, s, inp) { const L = inp.order, i = L.indexOf(k); if (i < 0) return null; if (!i) L.push(L.shift()); else [L[i - 1], L[i]] = [L[i], L[i - 1]]; return { inp }; },
    goals: [
      { n: { e: "Make the robot stop at the very first instruction", c: "Make the program stop with an error at its first line" }, ok: x => x.end && !!x.result.err && !x.s.done.length, by: { inp: { order: ["H", "D", "N", "C", "P"], name: "Asha", end: "return" } },
        hint: { e: "Which instruction needs something that isn't there yet at the beginning?", c: "Which line uses a name that doesn't exist yet at the beginning?" }, how: { e: "\"Shout Hello\" is at the top now. It needs the name tag, but that comes later, and the robot never looks ahead. So it stops at once.", c: "<code>print(\"Hello,\", name)</code> comes first now. <code>name</code> only gets its value on a later line, so Python stops with a <code>NameError</code>." } },
      { n: { e: "Let the robot shout exactly once, and then stop because something is missing", c: "Print exactly one line, then stop with a NameError" }, ok: x => x.end && !!x.result.err && x.result.out.length === 1, by: { inp: { order: ["D", "N", "H", "P", "C"], name: "Asha", end: "print" } },
        hint: { e: "It shouts at \"Shout Hello\". What must be missing for the instruction after that?", c: "The first print may run. Which name must be missing on the line after it?" }, how: { e: "After \"Hello\" comes \"Shout what is on the tray\". But nothing has been put on the tray yet, so the robot stops there.", c: "<code>print(card)</code> comes before <code>card = greet(name)</code>. So \"Hello\" is printed, and then <code>card</code> is missing: a <code>NameError</code>." } },
      { n: { e: "Move \"Learn to greet\" as far down as it can go, without the robot getting stuck", c: "Move def greet as late as possible, without an error" }, ok: x => x.end && !x.result.err && x.inp.order.indexOf("D") === 2, by: { inp: { order: ["N", "H", "D", "C", "P"], name: "Asha", end: "print" } },
        hint: { e: "Which instruction needs the robot to know how to greet? It may come right before that one.", c: "Which line calls greet? The def may come right before that one." }, how: { e: "The robot only has to know how to greet when somebody asks for a greeting. So \"Learn to greet\" may come right before that, in place 3.", c: "The name <code>greet</code> is first needed at <code>card = greet(name)</code>. So <code>def greet</code> may stand right before that line, but not after it." } },
    ],
    think: ["Read a program with your finger on <b>one line</b>. Ask what is known at this moment, not what comes later.", "Ask of every function: does someone need the answer <b>afterwards</b>? Then it has to <code>return</code> it.", "An error is help, not a punishment. Its last line says what went wrong, and the line number says where Python stopped."],
    life: ["A route planner says \"turn left\" one instruction at a time. Swap two of them and you may end up somewhere else.", "A calculator app hands its result to the screen part. If it only spoke the answer, you couldn't go on calculating with it.", "A furniture manual that uses a part before you have built it leaves you stuck at that page."],
    map: [["The robot", "The Python interpreter"], ["The instructions, top to bottom", "The lines of the program"], ["The name tag", "The variable <code>name</code>"], ["Learning to greet, and greeting", "<code>def greet</code>, and the call <code>greet(name)</code>"], ["Shouting", "<code>print</code>"], ["Bringing a card back", "<code>return</code>"], ["An empty tray", "<code>None</code>"]],
    limit: "The robot starts at once. Python first reads the whole file: with a grammar mistake, such as a forgotten colon, it runs nothing at all. A missing name is only noticed when its line runs. Built-in names such as <code>print</code> are known from the start, so the picture leaves them out.",
    // The program is run in a clean place, because some orders stop with an error. After a call Python goes on with the line
    // that called, but a trace doesn't report that line again: "card = greet(name)" is split in two so that it does.
    pre: `name = card = ""
greet = lambda person: ""
print = lambda *a: None
def go(src, who):
    import ast, io, contextlib
    tree = ast.parse(src)
    i = next(i for i, x in enumerate(tree.body) if ast.unparse(x) == "card = greet(name)")
    parts = ast.parse("back = greet(name)\\nback\\ncard = back").body
    for x, line in zip(parts, (tree.body[i].lineno, 99, tree.body[i].lineno)):
        for y in ast.walk(x):
            if hasattr(y, "lineno"):
                y.lineno = y.end_lineno = line
    tree.body[i:i + 1] = parts
    g, buf, err = {}, io.StringIO(), ""
    with contextlib.redirect_stdout(buf):
        try:
            exec(compile(tree, "<shown>", "exec"), g)
        except NameError as e:
            err = type(e).__name__ + ": " + str(e)
    out = buf.getvalue().splitlines()
    with contextlib.redirect_stdout(io.StringIO()):
        test = None if err else g["greet"](who)
    return {"out": out, "err": err, "test": test}`,
    py: inp => `go(${Q(src(inp))}, ${Q(inp.name)})`,
  });
})();
// ==== py.strings ====
// Strings can't be changed: every new text is a new sign. Slices choose the letters, and joining once beats adding one by one.
(() => {
  const c = t => `<code>${t}</code>`, q = t => `"${t}"`, let_ = n => n === 1 ? "1 letter" : n + " letters", chr = n => n === 1 ? "1 character" : n + " characters";
  const cut = ({ step }) => step < 0 ? "[start:stop][::-1]" : "[start:stop:step]";
  const real = ({ start, stop, step }) => step < 0 ? `s[${start}:${stop}][::-1]` : `s[${start}:${stop}${step > 1 ? ":" + step : ""}]`;
  const pick = (n, a, b, step) => { const L = Array.from({ length: n }, (_, i) => i).slice(a, b); return step < 0 ? L.reverse() : L.filter((_, k) => k % step === 0); };
  const tri = n => n * (n + 1) / 2, start = { s: "strawberry", start: 0, stop: 5, step: 1, how: "plus" }, inp = o => Object.assign({}, start, o);
  // a space can't be seen, so the sentences name it
  const nm = x => x === " " ? "a space" : x, Nm = x => x === " " ? "A space" : x;
  // how many letters the marks take: none and one are cases of their own
  const taken = ({ s, start, stop, step }) => pick(s.length, start, stop, step).length;
  // the options in the order given, without repeats
  const opts = (L, right, f) => { const u = [...new Set(L)]; return u.length > 1 ? { opts: u.map(f), a: u.indexOf(right) } : null; };

  PLAY({
    id: "py.strings",
    name: { e: "How do you change an engraved sign?", c: "Slicing a string and building a new one" },
    story: { e: "The letters of an old sign are cut into wood. You want some of them on a new sign, in capitals. Every cut is work.", c: "A string can't change, so " + c("build") + " makes a new one: a slice of " + c("s") + ", in capitals." },
    aim: { e: "See why a text can't be changed, and why you collect the pieces before you build a new one.", c: "See what a slice takes, and why <code>+=</code> in a loop copies so much." },
    link: { e: "The old sign is a string, and the two marks cut a slice out of it. What is cut into wood can't change, and a string can't either. So every new wording is a new string.", c: "<code>s[start:stop]</code> is a new string that stops before <code>stop</code>. <code>s</code> never changes. If there are many pieces, collect them in a list and <code>join</code> them once." },
    task: ({ how }) => how === "edit" ? { e: "Find out if one letter of the old sign can be changed.", c: "Find out if <code>s[i] = ...</code> works." }
      : { e: "Work out how many letters have to be cut for the new sign.", c: "Work out how many characters are copied for the new string." },
    press: { e: "Press a letter on the old sign to move the nearer mark there.", c: "Press a character to move the nearer end of the slice there." },
    watch: ({ how }) => how === "edit" ? { e: "The letters on the old sign. Does one of them change?", c: `The characters of ${c("s")}. Does one of them change?` }
      : how === "join" ? { e: "The loose letters on the table. When does the cutting begin?", c: `The list ${c("parts")}. When is the new string made?` }
      : { e: "The number of cut letters above the new signs. Does it grow by 1 for each letter?", c: `The number of copied characters above the values of ${c("out")}. Does it grow by 1 each time?` },
    got: x => !taken(x) ? { e: "When the start mark doesn't stand before the stop mark, no letter is taken. Nothing goes wrong: an empty piece is allowed, so nobody has to check for it first.", c: `An empty slice isn't an error: the loop has nothing to do. A slice may even reach past the end of ${c("s")}. Only a single index can be out of range, as in ${c("s[99]")}.` }
      : x.how === "edit" ? { e: "What is cut into wood stays as it is. You can read the old sign and choose letters from it, but every other wording needs a new sign. Making one leaves the old sign as it was.", c: `A string is immutable: you can read ${c("s[i]")}, but ${c("s[i] = ...")} is a ${c("TypeError")}. Every change makes a new string and leaves ${c("s")} as it was. So keep what you get back: ${c("t = s.upper()")}.` }
      : taken(x) === 1 ? { e: "With one letter there's nothing to cut again, so both ways are the same work. The difference starts with the second letter, and it grows with every one that follows.", c: `With one character there's nothing to copy again, so ${c("+=")} and ${c("join")} cost the same. The difference starts with the second one and grows with every one that follows.` }
      : x.how === "plus" ? { e: "A finished sign can't grow. So every new letter means a new board, with all the earlier letters cut again. The longer the wording, the more of your work is repetition. Know the whole wording first, then cut once.", c: `A string can't grow: ${c("out += ch")} makes a new one and copies the old characters into it. For a long text that can add up to O(n²). Collect the pieces in a list and join them once: that's O(n).` }
      : { e: "Loose letters can wait on the table, and a new one doesn't disturb the others. You only cut when the whole wording is there, so each letter is cut once. Collect first, then build once.", c: `A list can grow, so every ${c("append")} is one small step. ${c('"".join(parts)')} then knows all the pieces and copies each character once: O(n). Collect the pieces first, then build the string once.` },
    quiz: { q: { e: "You and a friend share one engraved sign: BIKE. Now you need BIKES, but there's no room for an S. What does the shared sign say when you're done?", c: `First ${c("s = \"bike\"")}, then ${c("t = s")}, then ${c("t += \"s\"")}. What does ${c("print(s)")} show now?` },
      opts: [{ e: "BIKE, as before", c: "bike" }, { e: "BIKES, because you share it", c: "bikes, because s and t are one string" }, { e: "Nothing, it went in the bin", c: "Nothing, += raises an error" }], a: 0,
      why: { e: "BIKES needs a new board, and that one is yours. The shared sign stays as it is, so your friend can go on using it. An old sign only goes in the bin when nobody needs it any more.", c: `${c("t += \"s\"")} makes a new string and points ${c("t")} at it. ${c("s")} still points at the old one, which can't change. With lists it's different: there ${c("+=")} changes the list itself, and both names show it.` } },
    start,
    inputs: [
      { k: "how", n: { e: "How", c: "Way" }, t: "pick", opts: [["edit", { e: "On the old sign", c: "s[i] = ..." }], ["plus", { e: "Letter by letter", c: "out +=" }], ["join", { e: "All at once", c: "join" }]] },
      { k: "start", n: { e: "Start mark", c: "start" }, t: "range", min: 0, max: 12 },
      { k: "stop", n: { e: "Stop mark", c: "stop" }, t: "range", min: 0, max: 12 },
      { k: "step", n: { e: "Take", c: "step" }, t: "pick", num: true, opts: [[1, { e: "all", c: "1" }], [2, { e: "every 2nd", c: "2" }], [3, { e: "every 3rd", c: "3" }], [-1, { e: "backwards", c: "[::-1]" }]] },
      { k: "s", n: { e: "Old sign", c: "s" }, t: "text", max: 11 },
    ],
    check: ({ s }) => !s.length ? "The old sign needs at least one letter." : s.length > 11 ? "At most 11 letters, so that the picture stays readable." : !/^[A-Za-z0-9 .,!?-]+$/.test(s) ? "Use plain letters, digits, spaces and . , ! ? -" : "",
    keep: true,
    turn: { inp: { s: "sunflower", start: 3, stop: 7, step: 1, how: "join" }, e: "Another sign. This time you lay out loose letters first, and cut once at the end. Is it less work?", c: "Another string. This time a list collects the characters, and <code>join</code> comes last. Is it less work?" },
    tries: [
      { n: { e: "Change the old sign itself", c: "Assign to s[i]" }, inp: inp({ how: "edit" }) },
      { n: { e: "Every 2nd letter of \"schooled\"", c: "\"schooled\"[0:8:2]" }, inp: { s: "schooled", start: 0, stop: 8, step: 2, how: "join" } },
      { n: { e: "\"stressed\" backwards", c: "\"stressed\"[::-1]" }, inp: { s: "stressed", start: 0, stop: 8, step: -1, how: "plus" } },
    ],
    random(r) { const W = ["strawberry", "understand", "carpet", "blackboard", "good night", "sunflower", "newspaper"], s = W[Math.floor(r() * W.length)], a = Math.floor(r() * 5); return { s, start: a, stop: a + 1 + Math.floor(r() * (12 - a)), step: [1, 1, 2, 3, -1][Math.floor(r() * 5)], how: ["plus", "plus", "join", "join", "edit"][Math.floor(r() * 5)] }; },
    hint: { e: "Press a letter on the old sign to move the nearer mark there.", c: "Press a character to move the nearer end of the slice there." },
    code(n) {
      const def = `def build(s, start, stop${n.step < 0 ? "" : ", step"}):\n`;
      return def + (n.how === "edit" ? `    for i in range(len(s))${cut(n)}:
        s[i] = s[i].upper()
    return s` : n.how === "plus" ? `    out = ""
    for ch in s${cut(n)}:
        out += ch.upper()
    return out` : `    parts = []
    for ch in s${cut(n)}:
        parts.append(ch.upper())
    return "".join(parts)`);
    },
    run({ s, start: a, stop: b, step, how }, add) {
      const L = s.length, P = pick(L, a, b, step), n = P.length, word = P.map(i => s[i]).join(""), W = word.toUpperCase(), R = real({ start: a, stop: b, step });
      const st = { P, open: false, now: null, signs: [], loose: [], cost: 0, end: false, fail: null }, edit = how === "edit", plus = how === "plus";
      add(edit ? null : 2, st, `The two marks show which letters you want. ${edit ? "You want to save the wood and work on the old sign itself." : plus ? "You will add them to the new sign one after the other." : "You will lay out loose letters first, and cut the sign at the end."}`,
        `${c("s")} is ${c(q(s))}, with ${L > 1 ? `indexes 0 to ${L - 1}` : "index 0"}. ${edit ? `This version tries to change ${c("s")} itself.` : plus ? `${c("out")} starts as an empty string and grows by one character at a time.` : `${c("parts")} is a list, so it may grow and change.`}`);
      const incl = pick(L, a, Math.max(a, b) + 1, step).map(i => s[i]).join(""), late = pick(L, a + 1, b + 1, step).map(i => s[i]).join(""), C3 = [incl, late].filter(x => x && x !== word); C3.splice(L % 3, 0, word);
      const edge = C3.some(x => x !== x.trim());   // "d" and "d " look the same without the quotation marks
      const o = n ? opts(C3, word, x => ({ e: edge ? q(x) : x, c: q(x) })) : null;
      const past = b < L ? `The stop mark stands at ${s[b] === " " ? "the space" : q(s[b])}, and that one is not taken.` : b > L ? "The stop mark is past the end of the sign, which does no harm." : "The stop mark stands after the last letter, so the end is taken too.";
      st.open = true;
      add(edit ? 2 : 3, st, !n ? `${Math.min(a, L) > Math.min(b, L) ? "The start mark stands behind the stop mark" : "There is nothing between the marks"}, so no letter is taken. That's allowed.` : `You take ${q(word)}. ${step === -1 ? "First the piece between the marks is chosen, then it is read from right to left." : step > 1 ? `Begin at the start mark, then go ${step} further each time, as long as you are before the stop mark.` : past}`,
        !n ? `${c(R)} is an empty string. That's not an error, even if ${c("start")} is behind ${c("stop")}.` : `${c(R)} is ${c(q(word))}. ${step === -1 ? `${c("[::-1]")} gives the piece in reverse, as one more new string.` : step > 1 ? `Index ${a}, then +${step} each time, always below ${b}.` : b > L ? `${c("stop")} may be bigger than ${c("len(s)")}: a slice just ends there.` : b === L ? `${c("stop")} is ${c("len(s)")}, one past the last index, so the last character is taken too.` : `The character at ${c("stop")} is left out, so the length is ${b} − ${a} = ${b - a}.`}`,
        o && { q: { e: step > 1 ? `You take every ${step === 2 ? "2nd" : "3rd"} letter between the marks. Which ones are those?` : `Which letters lie between the two marks${step < 0 ? ", read backwards" : ""}?`, c: `What is ${R}?` }, ...o, why: { e: `Start with the letter at the start mark, and stop <b>before</b> the letter at the stop mark.${step > 1 ? " In between, skip." : step < 0 ? " Then read them from right to left." : ""}`, c: `${c("start")} is included, ${c("stop")} is not.${step === -1 ? " Then [::-1] turns the piece around." : step > 1 ? ` With a step of ${step}, only every ${step === 2 ? "2nd" : "3rd"} character counts.` : ""}` } });
      if (edit && n) {
        const i = P[0], x = s[i].toUpperCase(); st.now = i; st.fail = i;
        add(3, st, `It doesn't work. The old letter is already cut into the wood, and you can't put wood back. The sign still says ${q(s)}, so you need a new one.`, `${c(`s[${i}] = ${q(x)}`)} raises ${c("TypeError: 'str' object does not support item assignment")}. ${c("s")} is unchanged. Only a new string can have another letter there.`,
          { q: { e: x === s[i] ? `${q(x)} is on the sign already, and you want to cut it once more. What happens?` : `You want ${q(x)} where the sign has ${q(s[i])}. What happens?`, c: `What does s[${i}] = ${q(x)} do?` }, opts: [{ e: "The sign now has the new letter", c: "It changes that one character" }, { e: "It can't be done", c: "It raises an error" }, { e: "You get a second sign by itself", c: "It makes a new string" }], a: 1, why: { e: "Carved wood stays as it is. A new wording always needs a new sign.", c: "Lists allow this, strings don't: they are immutable. Even upper() and replace() leave s alone and return a new string." } });
        return ["TypeError", 0];
      }
      P.forEach((i, k) => {
        const x = s[i].toUpperCase(), now = W.slice(0, k + 1); st.now = i;
        if (plus) {
          st.signs = st.signs.concat([{ k, v: now }]); st.cost += k + 1;
          add(k ? [3, 4] : 4, st, !k ? `Your first new sign has one letter: ${nm(x)}.` : k === 1 ? `A finished sign can't get longer. So you take a new board, cut ${let_(k)} again and add ${nm(x)}. The sign before it goes in the bin.` : k === 2 ? `Again a new board: ${let_(k)} that you had already cut, and one new one. ${k === n - 1 ? "Now it's complete." : "The longer it gets, the more you repeat."}` : `Board ${k + 1}: ${k} letters cut once more, and one new one.${k === n - 1 ? " Now it's complete." : ""}`,
            !k ? `${c('""')} plus ${c(q(x))} makes a new string with 1 character.` : `${c("out += " + q(x))} makes a new string: ${chr(k)} copied from the old ${c("out")}, and one new. ${k > 1 ? `Total so far: ${st.cost}.` : "The old one is thrown away."}`,
            k === 2 ? { q: { e: `The new sign says ${q(W.slice(0, k))}. How many letters must you cut to get ${q(now)}?`, c: `out is ${q(W.slice(0, k))}. How many characters does out += ${q(x)} write into the new string?` }, opts: [{ e: "1", c: "1" }, { e: "2", c: "2" }, { e: "3", c: "3" }], a: 2, why: { e: "You can't add to a finished sign. All 3 letters go on a new board.", c: "Strings can't grow in place, so the 2 old characters are copied as well." } } : null);
        } else {
          if (n > 5 && k > 3 && k < n - 1) return;   // the ones in the middle go together: nothing new happens
          const many = n > 5 && k === 3 ? P.slice(3, n - 1).map(j => s[j].toUpperCase()) : [x];
          st.loose = st.loose.concat(many);
          add(k ? [3, 4] : 4, st, !k ? `You lay ${x === " " ? "a space" : "a loose " + x} on the table. Nothing is cut yet.` : k === n - 1 ? `${Nm(x)} is the last one. The letters lie ready, and you can still move them around.` : many.length > 1 ? `The next ${many.length} are laid out the same way. Nothing that lies there has to be touched again.` : `${Nm(x)} goes beside ${k === 1 ? "it" : "the others"}. You don't have to start again for that.`,
            !k ? `${c(`parts.append(${q(x)})`)} puts a short string at the end of the list.` : many.length > 1 ? `The loop appends the next ${many.length}. Each ${c("append")} is one small step.` : k === 1 ? `${c("append")} doesn't copy the strings that are already in the list. So on average this step costs the same, however long the list gets: O(1).` : k === n - 1 ? `The last piece is in. ${c("parts")} has ${n} items, and there is still no new string.` : `One more piece in the list: ${k + 1} so far. The ones before it stay where they are.`,
            k === 2 ? { q: { e: `${q(W.slice(0, 2))} lies on the table, and ${nm(x)} comes next. How many letters have been cut into wood after that?`, c: `parts holds 2 items, and ${q(x)} is appended. How many characters have been written into the new string after that?` }, opts: ["3", "None", "6"], a: 1, why: { e: "Laying out isn't cutting. You only cut when you know the whole wording.", c: "The final string doesn't exist yet. The list only collects the pieces, and join writes them once." } } : null);
        }
      });
      if (!plus && !edit && n) { st.now = null; st.signs = [{ k: 0, v: W }]; st.cost = n; }
      st.now = null; st.end = true;
      const other = plus ? n : tri(n), dbl = plus ? tri(2 * n) : 2 * n;
      const O = n > 2 && !edit ? opts(plus ? [2 * st.cost, dbl, 2 * n] : [2 * n, n, tri(2 * n)], dbl, String) : null;
      add(edit ? 4 : 5, st, !n ? edit ? "Nothing was to be done, so the old sign is as it was." : "The new sign is blank." : plus ? `${q(W)} took ${n > 1 ? `${st.cost} cut letters and ${n} boards. Cutting it once at the end would have taken ${n}` : "one cut letter. With a single letter, both ways are the same work"}. The old sign still says ${q(s)}.` : `Now you know the wording, so you cut it once: ${let_(n)}. ${n > 1 ? `Letter by letter it would have been ${other}. ` : ""}The old sign still says ${q(s)}.`,
        !n ? `Returns ${c(edit ? "s" : '""')}. The loop had nothing to do.` : plus ? `Returns ${c(q(W))} after copying ${st.cost}${n > 1 ? ` = ${n < 5 ? P.map((_, k) => k + 1).join(" + ") : `1 + 2 + ... + ${n}`}` : ""}. ${n > 1 ? `That grows like n²: O(n²) in the worst case. ${c("join")} copies ${n}.` : `${c("join")} copies 1 as well, so here both ways cost the same.`} ${c("s")} is unchanged.` : `${c('"".join(parts)')} knows all the pieces, so it makes one string and copies ${chr(n)} once: O(n). With ${c("+=")} it ${n > 1 ? `could be ${other}` : "would be the same"}. ${c("s")} is unchanged.`,
        O && { q: { e: `${plus ? `Letter by letter, ${let_(n)} took ${st.cost} cuts.` : `Now you cut all ${n} at once.`} How many cuts would a sign of ${2 * n} letters take this way?`, c: `${plus ? `${n} characters with += copied ${st.cost}.` : `join now writes ${n} characters once.`} How many would ${2 * n} characters need?` }, ...O, why: plus ? { e: `1 + 2 + 3 and so on, up to ${2 * n}, makes ${dbl}. Twice as long is close to four times the work.`, c: `1 + 2 + ... + ${2 * n} = ${dbl}. Doubling n makes it close to four times as much: that's O(n²).` } : { e: "Each letter is cut once. Twice as long is twice the work, not more.", c: "join writes every character once: O(n). Doubling n doubles the work." } });
      return edit ? [s, 0] : [W, st.cost];
    },
    draw(x, { inp: n, code: C }) {
      const L = n.s.length, plus = n.how === "plus", edit = n.how === "edit", made = x.signs.length, shown = x.signs.slice(made > 5 ? -4 : 0);
      return [
        { t: "cells", cap: C ? "s" : "The old sign", can: C ? "Press a character to move an end there" : "Press a letter to move a mark there", idx: true, items: [...n.s].map((v, i) => ({ v, tap: "i" + i, lbl: `${v === " " ? "space" : v}, position ${i}: move the nearest mark here`, cls: x.fail === i ? "bad" : !x.open ? "" : i === x.now ? "on" : x.P.includes(i) ? "seen" : "dim" })), ptr: { start: Math.min(n.start, L), stop: Math.min(n.stop, L) } },
        n.how === "join" && !made ? { t: "list", k: "l", kind: "plain", cap: C ? "parts" : "Loose letters on the table", items: x.loose.map((v, k) => ({ v: C ? `"${v}"` : v, k })), empty: x.end ? (C ? '""' : "a blank sign") : C ? "[]" : "nothing yet" }
          : edit ? null : { t: "lines", k: "s", cap: (C ? (plus ? "each value of out" : "the result") : plus ? "New signs" : "The new sign") + (made ? `: ${x.cost} ${C ? "copied" : x.cost === 1 ? "letter cut" : "letters cut"}${plus && made > 1 ? " in all" : ""}` : "") + (made > 5 ? ` (last 4 of ${made})` : ""), items: shown.map(g => ({ k: g.k, pic: C ? undefined : "sign", v: C ? `"${g.v}"` : g.v, sub: C ? `${g.v.length} copied` : `${let_(g.v.length)}${g.k < made - 1 ? ", in the bin" : ""}`, cls: g.k === made - 1 ? (x.end ? "ok" : "on") : "dim" })), empty: x.end ? (C ? '""' : "a blank sign") : C ? '""' : "none yet" },
        edit ? { t: "vars", more: true, items: [[C ? "result" : "The old sign", x.fail !== null ? (C ? "TypeError" : "can't be changed") : x.end ? n.s : C ? "–" : "as it was", x.fail !== null ? "bad" : ""]] }
          : x.end && x.P.length ? { t: "bars", more: true, cap: C ? "Characters copied" : "Letters cut into wood", max: tri(x.P.length), items: [{ n: C ? "+=" : "Letter by letter", v: tri(x.P.length), cls: plus ? "on" : "" }, { n: C ? "join" : "All at once", v: x.P.length, cls: plus ? "" : "on" }] }
            : { t: "vars", more: true, items: [[C ? "characters copied" : "Letters cut", x.cost]] },
      ];
    },
    tap(k, s, n) { const i = +k.slice(1), a = Math.min(n.start, n.s.length - 1), z = Math.max(a, Math.min(n.stop, n.s.length) - 1), d = Math.abs(i - a) - Math.abs(i - z); if (d < 0 || !d && i < z) n.start = i; else n.stop = i + 1; if (n.stop <= n.start) n.stop = n.start + 1; return { inp: n }; },
    goals: [
      { n: { e: "Get a new sign that says TAB out of \"strawberry\"", c: "Build \"TAB\" out of \"strawberry\"" }, ok: x => x.end && x.inp.s === "strawberry" && x.result[0] === "TAB", by: { inp: inp({ start: 1, stop: 6, step: 2 }) },
        hint: { e: "Which letters do you need, and how many lie between one and the next?", c: "At which indexes are t, a and b? How far is it from one to the next?" }, how: { e: "The start mark stands at T, and every 2nd letter is taken. So R and W are left out, and the stop mark comes right after B.", c: "<code>s[1:6:2]</code> takes the indexes 1, 3 and 5: t, a and b. Index 6 is the stop, so nothing behind b is taken." } },
      { n: { e: "Make a sign with 6 letters or more, and cut at most 12 letters in all", c: "Build 6 characters or more while copying at most 12" }, ok: x => x.end && x.inp.how !== "edit" && x.result[0].length >= 6 && x.result[1] <= 12, by: { inp: inp({ stop: 10, how: "join" }) },
        hint: { e: "Which way of working cuts each letter only once?", c: "Which way copies each character only once?" }, how: { e: "It cuts all letters at once: 10 letters, 10 cuts. Letter by letter, even 6 letters take 1 + 2 + 3 + 4 + 5 + 6 = 21 cuts.", c: "<code>join</code> copies each character once: 10 in all. With <code>+=</code>, even 6 characters cost 1 + 2 + 3 + 4 + 5 + 6 = 21." } },
      { n: { e: "Find a new sign (not a blank one) for which both ways are the same work", c: "Find a result, not empty, for which += and join copy equally much" }, ok: x => x.end && x.inp.how !== "edit" && x.result[0].length === 1, by: { inp: inp({ stop: 1 }) },
        hint: { e: "When is there nothing that has to be cut again?", c: "When is there nothing that has to be copied again?" }, how: { e: "With one letter there is only one board, so nothing is cut twice. The difference starts with the second letter.", c: "With one character there is nothing to copy again, so both ways cost 1. The difference starts with the second one." } },
    ],
    think: ["Text <b>never changes in place</b>. <code>s.upper()</code> alone does nothing you can see: keep the result, <code>s = s.upper()</code>.", "Building a long text in a loop? Collect the pieces in a list, then one <code>\"\".join(parts)</code>.", "For a slice, think of the marks as standing <b>between</b> letters. If both stand on the text, <code>start</code> first, then <code>stop - start</code> is the length."],
    life: ["A misprint on 500 printed posters: you can't correct the paper, you print again. So people check the whole text first.", "Programs that write long reports or web pages often collect the lines and join them once at the end.", "The last four digits of a card number on a receipt are a slice: <code>number[-4:]</code>."],
    map: [["The old sign", "The string <code>s</code>"], ["The two marks", "<code>start</code> and <code>stop</code>"], ["\"You can't put wood back\"", "Strings are immutable: <code>TypeError</code>"], ["A new board for each letter", "<code>out += ch</code>"], ["Loose letters on the table", "The list <code>parts</code>"], ["Cutting the sign once", "<code>\"\".join(parts)</code>"]],
    limit: "Python sometimes has a trick that lets <code>+=</code> grow a string without copying it all. You can't rely on it, so the picture shows the worst case. Also, a sign takes days to cut, while a computer copies thousands of characters in no time: the difference only shows with long texts.",
    pre: `def work(how, args):
    try: out = build(*args)
    except TypeError: return ["TypeError", 0]
    if how == "edit": return [out, 0]
    return [out, sum(len(out[:k + 1]) for k in range(len(out))) if how == "plus" else len(out)]`,
    py: n => `work("${n.how}", ${JSON.stringify([n.s, n.start, n.stop].concat(n.step < 0 ? [] : [n.step]))})`,
  });
})();
// ==== py.vars ====
// Two names on a number line: every line of the program the learner builds moves a name to another value. The values never change.
(() => {
  const LO = -10, HI = 15, MAX = 8, NM = { x: "Cat", y: "Bird" }, PIC = { x: "cat", y: "bird" }, Q = v => JSON.stringify(v);
  const OPS = { inc: ["One step on", "x = x + 1"], fl: ["Half, rounded down", "x = x // 2"], mod: ["What's left over", "x = x % 2"], half: ["Exact half", "x = x / 2"], copy: ["Bird to Cat", "y = x"], swap: ["Change places", "x, y = y, x"], add: ["Add Bird's number", "x = x + y"], str: ["Write it down", "x = str(x)"] };
  const KEYS = Object.keys(OPS), src = ({ a, ops }) => ["x = " + a, ...ops.map(o => OPS[o][1])].join("\n");
  // a value: its Python type and what it is. rep() writes it as Python does: 4.0 for a float, "4" for text
  const val = (t, v) => ({ t, v }), rep = o => o.t === "str" ? Q(o.v) : o.t === "float" && Number.isInteger(o.v) ? o.v + ".0" : String(o.v), num = o => o.t !== "str", low = v => Math.floor(v / 2), rest = v => v - 2 * low(v);
  // one line of the program, on the two names. Gives an error message, or nothing
  const step = (s, o) => {
    const { x, y } = s, bad = (op, r) => `TypeError: unsupported operand type(s) for ${op}: '${x.t}' and '${r}'`, join = r => `TypeError: can only concatenate str (not "${r}") to str`;
    if (!y && (o === "swap" || o === "add")) return "NameError: name 'y' is not defined";
    if (o === "copy") s.y = x;
    else if (o === "swap") { s.x = y; s.y = x; }
    else if (o === "str") s.x = val("str", x.t === "str" ? x.v : rep(x));
    else if (o === "add") { if (num(x) !== num(y)) return num(x) ? bad("+", "str") : join(y.t); s.x = num(x) ? val(x.t === "int" && y.t === "int" ? "int" : "float", x.v + y.v) : val("str", x.v + y.v); }
    else if (!num(x)) return o === "inc" ? join("int") : o === "mod" ? "TypeError: not all arguments converted during string formatting" : bad(o === "fl" ? "//" : "/", "int");
    else s.x = o === "half" ? val("float", x.v / 2) : val(x.t, o === "inc" ? x.v + 1 : o === "fl" ? low(x.v) : rest(x.v));
    return "";
  };
  const trail = ({ a, ops }) => { const s = { x: val("int", a) }, T = [s.x]; for (const o of ops) { if (step(s, o)) break; T.push(s.x); if (s.y) T.push(s.y); } return T; };
  // what a run shows: Bird used before it is there, writing on paper, two pieces, or Cat alone
  const about = ({ a, ops }) => { const s = { x: val("int", a) }; for (const o of ops) { const err = step(s, o); if (err) return err[0] === "N" ? "early" : "paper"; } return [s.x, s.y].some(o => o && !num(o)) ? "paper" : s.y ? "two" : "one"; };
  const check = inp => inp.ops.length > MAX ? `The list is full: ${MAX} cards at most. Take the last one off.` : trail(inp).some(o => num(o) && (o.v < LO || o.v > HI)) ? `That leaves the track, which goes from ${LO} to ${HI}.` : trail(inp).some(o => !num(o) && o.v.length > 12) ? "That is too long for the paper." : "";
  PLAY({
    id: "py.vars",
    name: { e: "Cat moves on. Does Bird come along?", c: "Names that point at values" },
    aim: { e: "See why two names can share a value, and still go their own ways afterwards.", c: "See what <code>=</code> does to a name, and why <code>y = x</code> doesn't link the two." },
    link: { e: "Cat and Bird are variables: names that point at a value. The square is the value, and each card is a line of code. A card moves a name, it never changes a value.", c: "A variable is a name that points at a value. Each line works out a value first, then <code>=</code> makes a name point at it. The value itself never changes." },
    story: { e: "Cat and Bird are pieces on a number track. Each card moves one of them to another square.", c: "<code>x</code> and <code>y</code> are names. Each line works out a value and makes a name point at it." },
    task: { e: "Work out where Cat and Bird are after each card.", c: "Work out what <code>x</code> and <code>y</code> are after each line." },
    press: { e: "Press a square to let Cat start there. At the last step, press a card to play it.", c: "Press a square to change the first value of <code>x</code>. At the end, press a line to add it." },
    watch: ({ ops }) => ops.includes("copy") ? { e: "Bird, each time a card moves only Cat. Does Bird come along?", c: "<code>y</code>, each time a line changes only <code>x</code>. Does <code>y</code> change too?" }
      : { e: "What a card changes: the square, or the place of the piece?", c: "What a line changes: the value itself, or where <code>x</code> points?" },
    got: inp => ({
      two: { e: "A card moves only the piece it is about. Two pieces can share a square, but nothing ties them together: when one moves on, the other stays. The squares themselves never change.", c: "A line works out its right side first, then makes a name point at the result. After <code>y = x</code> one value has two names, but they aren't linked: a new value for <code>x</code> leaves <code>y</code> as it was." },
      one: { e: "Cat stays where it is until a card moves it. A card looks where Cat is, works out a new place, and moves Cat there. The squares themselves never change.", c: "<code>=</code> isn't a question: it makes a name point at a value. The right side is worked out first, then <code>x</code> points at the result. A number itself never changes, only what the name points at." },
      paper: { e: "A number on paper is only writing. It has no next square and no half, so you can't calculate with it. What you can do with a thing depends on what kind of thing it is, not on how it looks.", c: "Text that looks like a number is still a <code>str</code>. The type of a value decides what works: <code>+</code> adds two numbers or joins two texts, but mixing them is a <code>TypeError</code>." },
      early: { e: "A card that needs Bird can't be played while Bird isn't on the track. The game doesn't invent a place for it, it stops. So a piece has to be on the track before a card can use it.", c: "A name needs a value before you can use it. <code>y</code> had none yet, so the program stopped with a <code>NameError</code>. Python never makes up a value, such as 0, for a missing name." },
    })[about(inp)],
    quiz: { q: { e: "Ten cards are going to move Cat. Afterwards you want to know where Cat began. How can Bird help?", c: "<code>x</code> is a number, and ten lines are going to change it. Afterwards you still need its first value. What do you do?" },
      opts: [{ e: "Nobody has to help, the track remembers where Cat was", c: "Nothing, Python remembers the first value" }, { e: "Bird goes to Cat's square before the ten cards", c: "Write y = x before the ten lines" }, { e: "Bird goes to Cat's square after the ten cards", c: "Write y = x after the ten lines" }], a: 1,
      why: { e: "Bird stays there while Cat moves on, so Bird shows where Cat began. After the ten cards it's too late: the track doesn't remember who stood where.", c: "<code>y</code> stays on the first value while <code>x</code> moves on. After the ten lines it's too late: <code>x</code> points at the last value, and Python keeps no list of the old ones." } },
    start: { a: 7, ops: ["copy", "fl", "inc", "half"] },
    turn: { inp: { a: 10, ops: ["copy", "inc", "fl", "half"] }, e: "Cat starts on 10, and the cards come in another order. Where do Cat and Bird end up?", c: "<code>x</code> starts at 10, and the lines come in another order. What are <code>x</code> and <code>y</code> at the end?" },
    inputs: [{ k: "a", n: { e: "Cat starts on", c: "First value of x" }, t: "num", min: LO, max: HI }],
    check,
    tries: [
      { n: { e: "Only Cat, on 8", c: "Only x = 8" }, inp: { a: 8, ops: [] } },
      { n: { e: "Change places", c: "Swap x and y" }, inp: { a: 7, ops: ["copy", "fl", "swap", "mod"] } },
      { n: { e: "Below zero", c: "A negative number" }, inp: { a: -7, ops: ["copy", "fl", "swap", "mod"] } },
      { n: { e: "Number or writing?", c: "7 or \"7\"?" }, inp: { a: 7, ops: ["copy", "str"] } },
    ],
    random(r) { const inp = { a: Math.floor(r() * 21) - 8, ops: ["copy"] }, n = 3 + Math.floor(r() * 4); for (let i = 0; i < 20 && inp.ops.length < n; i++) { const o = KEYS[Math.floor(r() * KEYS.length)]; if (o === "str" && r() < .6) continue; inp.ops.push(o); if (check(inp)) inp.ops.pop(); } return inp; },
    hint: { e: "Press a square to let Cat start there. At the last step, the cards to play are under the track.", c: "Press a square to change the first value of x. The lines to add are under the picture at the last step." },
    code: src,
    run(inp, add) {
      const { a, ops } = inp, nums = trail(inp).filter(num).map(o => o.v), lo = Math.min(0, ...nums.map(Math.floor)), hi = Math.max(lo + 12, ...nums.map(Math.ceil));
      const s = { lo, hi, x: null, y: null, now: [], err: "", n: 0 }, asked = new Set(); let tied = false;
      add(null, s, "The track is still empty. Every card is one line of a small program, and the first card puts Cat on a square.", "No line has run yet, so there are no names. The values are there to be pointed at.");
      s.x = val("int", a); s.now = ["x"]; s.n = 1;
      add(1, s, `The first card puts Cat on ${a}. So the name "Cat" now points at the number ${a}. The square with the ${a} doesn't change.`, `<code>=</code> isn't a question. It means: from now on, <code>x</code> points at <code>${a}</code>, a whole number (<code>int</code>).`);
      for (let i = 0; i < ops.length; i++) {
        const o = ops[i], x = s.x, y = s.y, X = rep(x), Y = y && rep(y), line = i + 2, err = step(s, o), N = rep(s.x), v = x.v; s.n = line;
        s.now = o === "copy" ? ["y"] : o === "swap" ? ["x", "y"] : ["x"]; let q = null; const once = (k, z) => { if (!asked.has(k) && asked.size < 4) { asked.add(k); q = z; } };
        if (err) {
          s.err = err; const none = err[0] === "N", why = {
            inc: `<code>x</code> is the text <code>${X}</code>. Python won't guess if you want to add 1 or write a 1 behind it, so the program stops with a <code>TypeError</code>.`,
            mod: `<code>x</code> is the text <code>${X}</code>, so there is no remainder. The message talks about formatting because <code>%</code> has another job with text.`,
            add: `One side is a <code>str</code> and the other a number. Python won't choose between joining and adding, so it stops with a <code>TypeError</code>.`,
          }[o] || `<code>x</code> is the text <code>${X}</code>, and text can't be divided. The line fails with a <code>TypeError</code>, and the program stops.`;
          if (o === "inc" && !isNaN(+v)) once("err", { q: { e: `Cat's ${v} is only writing on paper. Next card: "One step on". What happens?`, c: `<code>x</code> is <code>${X}</code>. What does <code>x + 1</code> give?` }, opts: [{ e: `Cat goes to ${+v + 1}`, c: String(+v + 1) }, { e: `The paper says ${v}1`, c: Q(v + "1") }, { e: "The game stops", c: "An error" }], a: 2, why: { e: "Writing isn't a place on the track, so it has no next square.", c: `Text and numbers don't mix with <code>+</code>. Use <code>${v.includes(".") ? "float" : "int"}(x) + 1</code> to add, or <code>x + "1"</code> to join.` } });
          add(line, s, none ? "Bird isn't on the track yet, so this card makes no sense. The game stops here." : o === "add" ? "One of them is a number on the track, the other is writing on paper. They can't be added up, so the game stops." : "A piece of paper has no next square and no half. The card can't be done, so the game stops here.",
            none ? "<code>y</code> has never been given a value. Using a name before that is a <code>NameError</code>, and the program stops." : why, q);
          break;
        }
        // both names on the same value, and now one of them moves: the most common wrong idea
        if (tied && !["copy", "swap"].includes(o) && N !== Y) once("tied", { q: { e: `Cat and Bird ${num(y) ? `are both on ${Y}` : `both have ${v} on paper`}. Next card, only for Cat: "${OPS[o][0]}". What happens to Bird?`, c: `<code>y = x</code> has run. This line changes <code>x</code> to <code>${N}</code>. What is <code>y</code> now?` }, opts: [{ e: "The same as to Cat", c: N }, { e: "Nothing", c: Y }], a: 1, why: { e: "The card \"Bird to Cat\" counted for one moment. It didn't tie the two together.", c: "<code>y = x</code> copied where <code>x</code> pointed at that moment. The two names aren't linked." } });
        else if (o === "swap" && X !== Y) once("swap", { q: { e: `Next card: "Change places". If Cat goes to Bird's ${Y} first, does Bird still know where Cat was?`, c: `<code>x</code> is <code>${X}</code> and <code>y</code> is <code>${Y}</code>. What are they after <code>x, y = y, x</code>?` }, opts: [{ e: `Yes, Bird gets ${X}`, c: `x is ${Y}, y is ${X}` }, { e: `No, both end with ${Y}`, c: `Both are ${Y}` }], a: 0, why: { e: "The card looks at both before anyone moves, so nothing is lost.", c: "Two separate lines, <code>x = y</code> and then <code>y = x</code>, would lose the old <code>x</code>. One line with a comma doesn't." } });
        else if (o === "half" && x.t === "int") { const odd = v % 2 !== 0; once("half", { q: { e: odd ? `Next card: "Exact half". Where does Cat go from ${v}?` : `Next card: "Exact half". How does it write half of ${v}?`, c: `What is <code>${v} / 2</code> in Python?` }, opts: odd ? [String(low(v)), String(low(v) + 1), N] : [String(v / 2), N], a: odd ? 2 : 1, why: { e: odd ? "This card doesn't round. Cat can stop between two squares." : "This card always writes a decimal point, even when it isn't needed.", c: odd ? "<code>/</code> keeps the exact part. <code>//</code> is the one that rounds down." : "<code>/</code> gives a <code>float</code> every time, even when the division comes out evenly." } }); }
        else if (o === "fl" && v < 0 && x.t === "int" && v % 2) once("neg", { q: { e: `Half of ${v} is ${v / 2}. The next card rounds that down. Where to?`, c: `What is <code>${v} // 2</code>?` }, opts: [String(low(v)), String(low(v) + 1)], a: 0, why: { e: "Down always means to the left on the track. Below zero, that is further away from 0.", c: "<code>//</code> rounds down, not towards zero." } });
        else if (o === "fl" && v > 0 && x.t === "int" && v % 2) once("odd", { q: { e: `Half of ${v} is ${v / 2}. Next card: "Half, rounded down". Where does Cat go?`, c: `What is <code>${v} // 2</code>?` }, opts: [String(v / 2), String(low(v)), String(low(v) + 1)], a: 1, why: { e: "This card always rounds down to a whole number, even from exactly halfway.", c: "<code>//</code> divides and rounds down to a whole number. <code>/</code> would keep the exact part." } });
        else if (o === "mod" && v < 0 && x.t === "int" && v % 2) once("negm", { q: { e: `The rounded-down half of ${v} is ${low(v)}. Next card: "What's left over". Where does Cat go?`, c: `What is <code>${v} % 2</code>?` }, opts: ["-1", "0", "1"], a: 2, why: { e: `Two times ${low(v)} is ${2 * low(v)}. From there it's one step up to ${v}.`, c: "In Python the remainder has the sign of the number you divide by, here 2." } });
        const fl = x.t === "float", m = fl ? " It was a decimal number, so the answer is one too." : "", fm = fl ? ` <code>x</code> was a <code>float</code>, so the answer is one too.` : "", even = rest(v) === 0, stays = tied && y && rep(s.x) !== Y ? ` Bird stays on ${num(y) ? Y : "its paper"}, because the card is only about Cat.` : "";
        const T = {
          inc: () => [`Cat goes one step on, from ${X} to ${N}.${stays}${m}`, `The right side comes first: ${X} + 1 is ${N}. Then <code>x</code> points at ${N}. The ${X} itself didn't change.`],
          fl: () => [(even ? `Half of ${X} is ${rep(val(x.t, low(v)))}, a whole number, so there's nothing to round. Cat goes there.${m}` : `Half of ${X} is ${v / 2}. This card rounds down to a whole number, so Cat goes ${v < 0 ? `left to ${N}, not right to ${low(v) + 1}` : `to ${N}`}.`) + stays, even ? `<code>${X} // 2</code> comes out evenly: ${N}.${fl ? fm : " With <code>//</code>, two <code>int</code> give an <code>int</code>."}` : `<code>//</code> divides and rounds <b>down</b> to a whole number: ${v / 2} gives ${N}${v < 0 ? `, not ${low(v) + 1}` : ""}.${fm}`],
          mod: () => [`Share ${X} between two: each gets ${low(v)}, and ${even ? "nothing is" : `${N} is`} left over. So Cat goes to ${N}.${stays}`, `<code>%</code> gives the remainder: ${X} is ${low(v)} * 2 + ${N}.${fl ? fm : " <code>x % 2</code> is 1 for odd numbers and 0 for even ones."}`],
          half: () => [(Number.isInteger(s.x.v) ? `Half of ${X} is ${s.x.v}. But this card always answers with a decimal number, so it writes ${N}. Now the type is another one: decimal number, not whole number.` : `Half of ${X} is ${N}. This card doesn't round, so Cat stops between two squares. Now the type is another one: decimal number, not whole number.`) + stays, `<code>/</code> always gives a <code>float</code>, a number with a decimal point${Number.isInteger(s.x.v) ? ", even when it comes out evenly" : ""}. Compare <code>//</code>, which would give ${rep(val(x.t, low(v)))}.`],
          copy: () => [num(x) ? `Bird goes to the square where Cat is at this moment: ${N}. Now two names point at the same number.` : "Bird gets the same writing that Cat has at this moment.", `Python looks up <code>x</code>, finds ${N}, and makes <code>y</code> point at it as well. Now one value has two names.`],
          swap: () => [`Cat and Bird change places: Cat goes to ${N}, Bird to ${rep(s.y)}. The card looks where both are before it moves anyone, so neither place gets lost.`, "The right side is worked out first, with both old values. Then each name gets its new one, without a third name."],
          add: () => num(x) ? [`Bird's number is added to Cat's: ${X} + ${Y} = ${N}. Cat goes there. Bird was only read, so it doesn't move.${s.x.t === "float" && y.t !== x.t ? " One of the two is a decimal number, so the answer is one too." : ""}`, `${X} + ${Y} is ${N}.${y.t !== x.t ? " An <code>int</code> and a <code>float</code> together give a <code>float</code>." : ""} Reading <code>y</code> doesn't change it.`] : [`Both are text, so nothing is added up. The two papers are put side by side, and now Cat's says ${s.x.v}.`, `Both are <code>str</code>, and for text <code>+</code> means join, not add.`],
          str: () => x.t === "str" ? ["It's on paper already, so nothing changes.", "<code>x</code> is text already, so <code>str</code> gives the same text."] : [`Cat gets a paper that says ${X}. It looks like the number, but it's text now, not a place on the track. Text is another type.${stays}`, `<code>str(x)</code> makes a new value, the text <code>${N}</code>. It looks like the number, but it has another type.`],
        }[o]();
        add(line, s, T[0], T[1], q); tied = o === "copy" || (tied && (o === "swap" || rep(s.x) === Y));
      }
      const out = o => o ? [o.t, o.t === "str" ? o.v : rep(o)] : null;
      return { x: out(s.x), y: out(s.y), err: s.err };
    },
    draw(s, { inp, code, end }) {
      const n = s.hi - s.lo + 1, w = 344 / n, X = v => 8 + w * (v - s.lo + .5), nodes = [], edges = [], at = { x: 24, y: 144 }, onSq = k => s[k] && s[k].t === "int" ? s[k].v : null;
      for (let v = s.lo; v <= s.hi; v++) nodes.push({ k: "s" + v, x: X(v), y: 84, box: true, bw: w - 2, v: n > 14 && v % 2 ? "" : v, tap: "s" + v, lbl: `Start on ${v}`, cls: onSq("x") === v || onSq("y") === v ? "seen" : "" });
      // a drawn piece has its name beside it, because the arrow leaves it on the side of the track
      const piece = (k, x, cls) => { if (code) return nodes.push({ k, x, y: at[k], r: 17, v: k, cls }); nodes.push({ k, x, y: at[k], pic: PIC[k], pw: 36, v: "", cls }, { k: "n" + k, x: x > 300 ? x - 35 : x + 35, y: at[k], r: .1, v: NM[k], cls: cls === "dim" ? "dim" : "" }); };
      for (const k of ["x", "y"]) {
        const o = s[k], cls = s.now.includes(k) ? (s.err ? "bad" : "on") : "";
        if (!o) { if (!code) piece(k, 26, "dim"); continue; }
        if (num(o)) {
          piece(k, Math.max(18, Math.min(342, X(o.v))), cls);
          if (o.t === "float") nodes.push({ k: "d" + k, x: X(o.v), y: k === "x" ? 67 : 101, r: 4, v: "", cls: "on" });
          edges.push({ k: "e" + k, a: k, b: o.t === "float" ? "d" + k : "s" + o.v, dir: true });
        } else {
          const bw = Math.max(40, rep(o).length * 7.6 + 18); piece(k, 26, cls); nodes.push({ k: "p" + k, x: (code ? 74 : 104) + bw / 2, y: at[k], box: true, bw, v: rep(o), cls: "wait" });
          if (!code) nodes.push({ k: "h" + k, x: 78, y: at[k], hide: true });   // the arrow begins after the name
          edges.push({ k: "e" + k, a: code ? k : "h" + k, b: "p" + k, dir: true });
        }
      }
      const kind = o => code ? o.t : { int: "whole number", float: "decimal number", str: "on paper" }[o.t];
      const cards = !end ? [] : (s.err ? [] : ["inc", "fl", "swap", "add", "mod", "str", "half", "copy"]).map(o => { const no = check({ a: inp.a, ops: inp.ops.concat(o) }); return { k: o, v: OPS[o][code ? 1 : 0], tap: no ? undefined : "+" + o, lbl: `Add: ${OPS[o][code ? 1 : 0]}`, cls: no ? "dim" : "" }; });
      const grey = L => L.some(c => c.cls === "dim") ? (inp.ops.length && !num(s.x) ? " (grey: too long)" : code ? " (grey: too far for this picture)" : " (grey: off the track)") : "";
      if (end && inp.ops.length) cards.push({ k: "undo", v: code ? "Undo" : "Take back", tap: "undo", lbl: code ? "Remove the last line" : "Take the last card back", cls: "wait" });
      return [
        { t: "graph", h: 164, mw: 560, can: code ? "Press a number: x starts there" : "Press a square: Cat starts there", cap: code ? (s.x ? ["x", "y"].filter(k => s[k]).map(k => `${k} is ${rep(s[k])} (${s[k].t})`).join(", ") : "Values, with no names yet") : !s.n ? `First card: Cat starts on ${inp.a}` : (s.n === 1 ? `Card 1: Cat starts on ${inp.a}` : `Card ${s.n}: ${OPS[inp.ops[s.n - 2]][0]}. ${["x", "y"].filter(k => s[k]).map(k => `${NM[k]} ${rep(s[k])}`).join(", ")}`) + (!s.err && inp.ops[s.n - 1] ? `. Next card: ${OPS[inp.ops[s.n - 1]][0]}` : ""), alt: "A number track with two pieces", nodes, edges },
        { t: "cells", k: "now", more: true, items: ["x", "y"].map(k => { const o = s[k], nm = code ? k : NM[k]; return { k, v: o ? rep(o) : "...", sub: o ? `${nm}: ${kind(o)}` : code ? `${k}: no such name` : `${nm}: not here yet`, cls: s.now.includes(k) ? (s.err ? "bad" : "on") : "" }; }) },
        end ? { t: "cells", k: "add", can: code ? "Press a line to add it" : "Press a card to play it", cap: s.err ? (code ? s.err : "The game has stopped at this card") : inp.ops.length >= MAX ? "The list is full" : (code ? "Add a line" : "Play another card") + grey(cards), items: cards } : null,
      ];
    },
    tap(k, s, inp) { if (k[0] === "s") inp.a = +k.slice(1); else if (k === "undo") inp.ops.pop(); else inp.ops.push(k.slice(1)); return { inp }; },
    goals: [
      { n: { e: "Cat starts on 7. End with Cat on 3, its rounded half, and Bird on 1, what was left over", c: "Start with x = 7. End with x equal to 7 // 2 and y equal to 7 % 2, both int" }, ok: x => x.end && x.inp.a === 7 && !x.result.err && Q([x.result.x, x.result.y]) === Q([["int", "3"], ["int", "1"]]), by: { inp: { a: 7, ops: ["copy", "fl", "swap", "mod", "swap"] } },
        hint: { e: "You need the 7 twice, so let Bird keep it. Cards only change Cat, but the two can change places.", c: "You need the 7 twice, so keep it in y. Then swap to work on it." }, how: { e: "Bird keeps the 7 while Cat goes to 3. They change places, and \"What's left over\" turns the 7 into 1. Then they change places again.", c: "y keeps the 7 while x becomes 3. After the swap, x % 2 turns the 7 into 1. A second swap puts both in the right place." } },
      { n: { e: "Give Cat a paper that says 77", c: "Give x the text \"77\"" }, ok: x => x.end && !x.result.err && Q(x.result.x) === Q(["str", "77"]), by: { inp: { a: 7, ops: ["str", "copy", "add"] } },
        hint: { e: "What happens if you add two papers that both say 7?", c: "What does + do with two texts?" }, how: { e: "It writes 7 on paper, lets Bird have the same, and adds the two. Text isn't added up: 7 and 7 are put side by side, and that's 77.", c: "It makes the text \"7\", copies it to y and adds the two. With text, + joins: \"7\" + \"7\" is \"77\", not 14." } },
      { n: { e: "Write Cat's number on paper. Then find a card that can't be done with paper", c: "Cause a TypeError, and read it" }, ok: x => x.end && x.result.err.startsWith("TypeError"), by: { inp: { a: 7, ops: ["str", "inc"] } },
        hint: { e: "Which cards need a number to calculate with?", c: "Which lines need a number, not a text?" }, how: { e: "On paper, the 7 is only text. \"One step on\" needs a number to add 1 to, so the program stops with an error.", c: "str(x) makes the text \"7\". Then x + 1 mixes text and a number, and Python stops with a TypeError." } },
    ],
    think: ["Read <code>x = ...</code> from right to left: first work out the value, then move the name.", "Need the old value later? Give it a <b>second name before</b> you change the first one.", "Think of <code>//</code> and <code>%</code> as a pair: how many whole groups, and what is left. 125 minutes: <code>125 // 60</code> is 2 hours, <code>125 % 60</code> is 5 minutes.", "Most decimals are stored only approximately: <code>0.1 + 0.2 == 0.3</code> is False. Check if they are close instead."],
    life: ["A clock turns seconds into minutes and seconds with whole division and what is left over.", "Sharing 7 slices between 2 people: 3 each and 1 left over, or 3.5 each if you cut one.", "A phone number is text, not a number: nobody adds 1 to it, and the 0 at the front must stay."],
    map: [["A piece, Cat or Bird", "A name: <code>x</code> or <code>y</code>"], ["A place on the track", "A value"], ["Moving a piece", "<code>=</code>, assignment"], ["Both on the same place", "Two names for one value"], ["Whole number, decimal number, on paper", "<code>int</code>, <code>float</code>, <code>str</code>"], ["Half rounded down, and what's left over", "<code>// 2</code> and <code>% 2</code>"], ["Exact half", "<code>/ 2</code>"]],
    limit: "The track ends; a Python <code>int</code> can be as big as you like. On the track 4 and 4.0 are the same place, and <code>4 == 4.0</code> is True, but Python remembers that their types differ.",
    // the shown lines are run in a clean place, because some of them stop with an error
    pre: `y, str = 0, lambda v: v
def go(src):
    g, err = {}, ""
    try:
        exec(compile(src, "<shown>", "exec"), g)
    except (TypeError, NameError) as e:
        err = type(e).__name__ + ": " + e.args[0]
    def out(k):
        return [type(g[k]).__name__, "%s" % (g[k],)] if k in g else None
    return {"x": out("x"), "y": out("y"), "err": err}`,
    py: inp => `go(${Q(src(inp))})`,
  });
})();
