// ==== db.sqlinterview ====
// Gaps and islands: who sat together? Everybody moves up to close the gaps, and neighbours all move by the same number.
(() => {
  const MAX = 11, SEATS = Array.from({ length: MAX }, (_, i) => i + 1), DAY = [2, 3, 5, 6, 6, 7, 10, 11];
  const list = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], times = (L, x) => L.filter(y => y === x).length, uniq = L => [...new Set(L)], seats = L => (L.length > 1 ? "seats " : "seat ") + list(L), up = t => t[0].toUpperCase() + t.slice(1);
  // the groups that are really there, found by looking at neighbours: only used to say when the query is wrong
  const real = L => { const out = []; for (const x of uniq(L)) { const g = out[out.length - 1]; if (g && g[g.length - 1] === x - 1) g.push(x); else out.push([x]); } return out; };
  const people = n => n === 1 ? "1 person" : n + " people", folk = L => (L.length > 1 ? "the people on seats " : "the person on seat ") + list(L), by = g => g < 0 ? `${g === -1 ? "one seat" : -g + " seats"} to the right` : `by <b>${g}</b>`;
  const WHO = ["man", "woman", "person", "child", "woman", "man", "oldman", "person", "oldwoman", "man", "woman"];
  // what the input shows: "empty" (no seat is taken), "double" (a second scan counts too), "tie" (only one of several biggest groups is kept) or "" (the trick works)
  const shows = ({ days, distinct, ans }) => { const m = real(days).map(g => g.length), top = Math.max(...m); return !days.length ? "empty" : distinct === "no" && uniq(days).length < days.length ? "double" : ans === "one" && m.filter(v => v === top).length > 1 ? "tie" : ""; };
  PLAY({
    id: "db.sqlinterview",
    lang: "sql",
    name: { e: "Who came to the cinema together?", c: "Gaps and islands: find the streaks" },
    aim: { e: "See how a plain list of numbers shows who belongs together.", c: "See how a plain list of days shows which of them follow each other." },
    link: { e: "Seats are days, and a group of neighbours is a streak. How far someone moves is the day minus the row number: the same along a streak, and bigger after every gap.", c: "Sort the days, number the rows, and subtract. <code>day - rn</code> is the same along a streak and grows at every gap, so you can group by it." },
    story: { e: "You see at once who sits together. A computer gets only a list of seat numbers. How can it find the groups?", c: "Each row of <code>logins</code> is a day on which one user logged in. How do you find the <b>streaks</b>, the runs of days without a gap?" },
    task: { e: "Work out how far each person moves, and who belongs together.", c: "Work out <code>day - rn</code> for each row, and which days make a streak." },
    press: { e: "Press an empty seat to fill it. Press again: the ticket is scanned twice. Once more, and the seat is empty.", c: "Press a day to add a row. Press again to add the same day twice, and once more to delete both rows." },
    watch: inp => ({
      empty: { e: "What comes out when nobody is in the list. Is that a mistake?", c: "What the query returns when <code>logins</code> has no rows. Is that an error?" },
      double: { e: "The person who is in the list twice. What does that do to everyone who comes after them?", c: "The day that is in <code>logins</code> twice. What does the extra row do to <code>rn</code> and <code>grp</code>?" },
      tie: { e: "The table at the end. Do you get every group that is as big as the biggest?", c: "The last step. Do you get every streak that is as long as the longest?" },
      "": { e: "The numbers on the lines. Which people get the same number, and which don't?", c: "The numbers on the lines, <code>grp</code>. When do they stay the same, and when do they change?" },
    })[shows(inp)],
    got: inp => ({
      empty: { e: "An empty list gives an empty answer, and that isn't a mistake. Test it anyway: an empty list, doubles and groups of the same size are easy to forget.", c: "No rows in, no rows out, and that isn't an error. Test it anyway: an empty table, the same day twice and a tie are easy to forget." },
      double: { e: "The trick needs each person once. A second scan takes a place of its own, and everyone after it moves one seat less than they should. So tidy the list first, then count.", c: "<code>day - rn</code> needs each day once. An extra row raises <code>rn</code> for all later rows, so their <code>grp</code> is too small, and no error tells you. So <code>DISTINCT</code> comes first." },
      tie: { e: "\"Only the biggest\" gives you one group, even when another one is just as big, and nobody tells you. So ask before you search: what should happen when two are equal?", c: "<code>LIMIT 1</code> keeps one row, even when another streak is just as long, and it doesn't warn you. So ask first what should happen with a tie. <code>DENSE_RANK()</code> can keep them all." },
      "": { e: "People who sit together have the same empty seats on their left, so they all move by the same number. After every gap the number is bigger. So the same number means the same group.", c: "Along a streak, <code>day</code> and <code>ROW_NUMBER()</code> both grow by 1, so the difference stays the same. A gap makes it bigger. So <code>GROUP BY</code> that difference gives one row for each streak." },
    })[shows(inp)],
    quiz: { q: { e: "Numbered tickets lie in order, but some are lost. The 10th ticket is number 14, and the 12th is number 16. Is one missing between these two?", c: "The ids in a table have gaps. The row with <code>rn</code> 10 has id 14, and the row with <code>rn</code> 12 has id 16. Is an id missing between these two?" },
      opts: [{ e: "You have to look at the 11th to know", c: "You have to look at the row with rn 11" }, { e: "No", c: "No" }, { e: "Yes, number 15", c: "Yes, id 15" }], a: 1,
      why: { e: "Both are 4 ahead of their place: 14 - 10 and 16 - 12. A lost ticket between them would make the second difference bigger. So the 11th has to be number 15.", c: "<code>id - rn</code> is 4 for both. A gap between them would make the second difference bigger. So the row with <code>rn</code> 11 has to have id 15, and all three are one island." } },
    start: { days: DAY, distinct: "yes", ans: "three" },
    turn: { inp: { days: [1, 2, 4, 4, 5, 6, 9], distinct: "yes", ans: "three" }, e: "Other people, other seats. How far does each of them move, and which group is big enough?", c: "Other days in logins. What is day - rn for each one, and which streak is long enough?" },
    inputs: [
      { k: "ans", n: { e: "I want", c: "Return" }, t: "pick", opts: [["three", { e: "Groups of 3 or more", c: "HAVING >= 3" }], ["one", { e: "Only the biggest", c: "LIMIT 1" }]] },
      { k: "distinct", n: { e: "A ticket scanned twice", c: "Same day twice" }, t: "pick", opts: [["yes", { e: "Count once", c: "DISTINCT" }], ["no", { e: "Count twice", c: "keep both" }]] },
    ],
    check: n => n.days.length > MAX ? "The list is full: only 11 scans fit. Press a seat that is taken until it is empty, then try again." : "",
    tries: [
      { n: { e: "Two groups of the same size", c: "A tie with LIMIT 1" }, inp: { days: [1, 2, 3, 6, 7, 8, 11], distinct: "yes", ans: "one" } },
      { n: { e: "Nobody has a neighbour", c: "No two days in a row" }, inp: { days: [1, 3, 5, 8, 10], distinct: "yes", ans: "three" } },
      { n: { e: "Count the double scan twice", c: "Forget DISTINCT" }, inp: { days: DAY, distinct: "no", ans: "three" } },
    ],
    random(r) { const days = []; for (const x of SEATS) if (r() < .65 && days.length < MAX) { days.push(x); if (r() < .15 && days.length < MAX) days.push(x); } return { days, distinct: r() < .7 ? "yes" : "no", ans: r() < .6 ? "three" : "one" }; },
    keep: true,
    hint: { e: "Press an empty seat in the top row to fill it. Press it again, and its ticket is scanned twice. Press once more to empty it.", c: "Press a day to add a row, press again to add the same day twice, and once more to delete both." },
    code: ({ distinct, ans }) => R`WITH d AS (
  SELECT ` + (distinct === "yes" ? "DISTINCT " : "") + R`day FROM logins
),
n AS (
  SELECT day,
    ROW_NUMBER() OVER (ORDER BY day) AS rn
  FROM d
),
g AS (
  SELECT day, rn, day - rn AS grp FROM n
)
SELECT MIN(day) AS start,
       COUNT(*) AS days
FROM g GROUP BY grp
` + (ans === "three" ? "HAVING COUNT(*) >= 3\nORDER BY start, days;" : "ORDER BY days DESC, start\nLIMIT 1;"),
    run({ days, distinct, ans }, add) {
      const once = distinct === "yes", twice = uniq(days.filter(x => times(days, x) > 1)), L = once ? uniq(days) : days.slice();
      const n = L.map((x, i) => [x, i + 1, x - i - 1]), G = uniq(n.map(r => r[2])).map(g => ({ g, L: n.filter(r => r[2] === g).map(r => r[0]) }));
      const s = o => Object.assign({ raw: false, n: [], moved: [], now: null, G: [], keep: null }, o);
      if (!days.length) { add([1, 2, 3], s(), "The whole row is empty, so there is nobody to look for.", "<code>logins</code> has no rows. So every step has no rows either, and the result is empty."); return []; }
      add([1, 2], s({ raw: true }), `The top row is the cinema. The scanner gives you only this list: ${days.join(", ")}. One number alone doesn't tell you whether the seat next to it is taken.`,
        `The rows of <code>logins</code>: ${days.join(", ")}. Each step gets a name with <code>WITH</code>, so you can look at its rows before you go on.`);
      const askTwice = twice.length ? { q: { e: `${twice[0]} is in the list twice. How many people sit on seat ${twice[0]}?`, c: `Day ${twice[0]} is in logins twice. What should the query do about it first?` },
        opts: [{ e: "Two", c: "Nothing: more logins make a longer streak" }, { e: "One", c: "Keep each day only once" }, { e: "None, it's a mistake", c: "Throw both rows away" }], a: 1, why: { e: "One seat, one person. The ticket went through the scanner twice.", c: "A streak counts days, not logins. Say this out loud in an interview: can the same day come twice?" } } : null;
      add([2], s({ raw: !once }), !twice.length ? "No ticket was scanned twice, so every number in the list is one person." : once ? `${up(seats(twice))} ${twice.length > 1 ? "were" : "was"} scanned twice, but only one person sits ${twice.length > 1 ? "on each" : "there"}. So each number is kept <b>once</b>.` : `${up(seats(twice))} ${twice.length > 1 ? "were" : "was"} scanned twice, and this time nobody tidies the list.`,
        !twice.length ? `Every day is in <code>logins</code> once${once ? ", so <code>DISTINCT</code> changes nothing. It's still right to write it" : ". Without <code>DISTINCT</code> you only got lucky"}.` : once ? `<code>DISTINCT</code> keeps one row for ${twice.length > 1 ? "each of the days" : "day"} ${list(twice)}. That leaves ${L.length} rows.` : `Without <code>DISTINCT</code>, ${twice.length > 1 ? "days" : "day"} ${list(twice)} ${twice.length > 1 ? "keep" : "keeps"} both rows. The extra ${twice.length > 1 ? "rows push" : "row pushes"} up the row numbers of all later days.`, askTwice);
      add([4, 5, 6, 7], s({ n }), `Now everyone moves left until no seat between them is empty: that's the bottom row. The first person sits on 1, the next on 2, and so on.${once || !twice.length ? "" : ` ${twice.length > 1 ? "Whoever was scanned twice" : "The person on " + twice[0]} gets two seats.`}`,
        `<code>ROW_NUMBER()</code> counts the rows from 1, in the order of <code>day</code>. The numbers have no gaps, even where the days do.`);
      const q2 = G.findIndex((x, i) => i && x.L.length > 1), moved = [];
      G.forEach((x, i) => {
        const L2 = x.L, one = L2.length === 1, wrong = L2.some((v, j) => j && v !== L2[j - 1] + 1), a = L2[0], ra = n.find(r => r[0] === a && r[2] === x.g)[1];
        const o = [`${x.g} ${x.g === 1 ? "seat" : "seats"} each`, `${L2.map((_, j) => x.g + j).join(", then ")}`, `${x.g - 1 ? x.g - 1 + (x.g === 2 ? " seat" : " seats") + " each" : "They stay where they are"}`];
        const ask = i === q2 && once ? { q: { e: `${up(folk(L2))} sit next to each other. How far does each of them move?`, c: `Days ${list(L2)} follow each other. Their rn is ${list(n.filter(r => r[2] === x.g).map(r => r[1]))}. What is day - rn?` },
          opts: [{ e: o[1], c: `${L2.map((_, j) => x.g + j).join(", ")}: one more each time` }, { e: o[0], c: `${x.g} for all of them` }, { e: o[2], c: `${x.g - 1} for all of them` }], a: 1,
          why: { e: "All the empty seats on their left are closed, and those are the same for neighbours. So they all move by the same number.", c: "From one day to the next, day grows by 1 and rn grows by 1. So the difference stays the same until there is a gap." } } : null;
        moved.push(x.g);
        add([10], s({ n, moved: moved.slice(), now: x.g }), wrong ? `${up(folk(uniq(L2)))} ${uniq(L2).length > 2 ? "all " : ""}move ${by(x.g)}, but they do <b>not</b> ${uniq(L2).length > 2 ? "all " : ""}sit together. The double scan used up a seat, so the trick breaks here.` : i === 0 ? `${up(folk(L2))} ${one ? "moves" : "move"} ${by(x.g)}${x.g ? `, because ${x.g === 1 ? "one seat was" : x.g + " seats were"} empty before them` : ": there is no gap before them"}. The number on a line is how far someone moved.` : once || !twice.length ? `After the gap, ${folk(L2)} ${one ? "moves" : "move"} ${by(x.g)}. ${i === 1 ? "Every new gap makes the number bigger, so two groups can't have the same one." : "Same rule again: a new gap, a bigger number."}` : `${up(folk(uniq(L2)))} ${one ? "moves" : "move"} ${by(x.g)}. With a double scan in the list, people who sit together can now have different numbers.`,
          wrong ? `<code>grp</code> is ${x.g} for days ${list(L2)}, although there is a gap between them. The extra row raised <code>rn</code> and cancelled the gap out.` : `<code>${a} - ${ra} = ${x.g}</code>${one ? ". This day stands alone." : `, and the same for ${list(L2.slice(1).map(String))}.${i ? "" : " Inside a streak <code>day</code> and <code>rn</code> both grow by 1."}`}${i && once ? " A gap raises only <code>day</code>, so <code>grp</code> is larger than before." : ""}`, ask);
      });
      const rows = G.map(x => ({ g: x.g, start: x.L[0], days: x.L.length }));
      add([12, 13, 14], s({ n, moved, G: rows }), `Put everyone with the same number together and count them. That gives ${rows.length === 1 ? "one group" : rows.length + " groups"}, and nobody had to look at a neighbour.`,
        `<code>GROUP BY grp</code> makes one row for each value. <code>MIN(day)</code> is where a streak starts, and <code>COUNT(*)</code> is how long it is.`);
      const best = Math.max(...rows.map(x => x.days)), ties = rows.filter(x => x.days === best), keep = ans === "three" ? rows.filter(x => x.days >= 3) : [ties.reduce((a, b) => b.start < a.start ? b : a)], res = keep.map(x => [x.start, x.days]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const askTie = ans === "one" && ties.length > 1 ? { q: { e: `${ties.length} groups have ${people(best)}${best === 1 ? " each" : ""}. Only the biggest group is wanted. What do you get?`, c: `${ties.length} streaks have ${best} ${best === 1 ? "day" : "days"}. What does LIMIT 1 return?` }, opts: [{ e: `${ties.length === 2 ? "Both" : `All ${ties.length}`}, because they are equal`, c: `${ties.length === 2 ? "Both" : `All ${ties.length}`} rows, because they tie` }, { e: `One, and no word about the other${ties.length > 2 ? "s" : ""}`, c: "One row, without a warning" }, { e: "Nothing, because nobody is the biggest", c: "No row, because no streak is the longest" }], a: 1, why: { e: "\"Only the biggest\" means one line on the paper. So ask first what should happen when groups are equal.", c: "LIMIT counts rows and knows nothing about ties. To keep them all, use DENSE_RANK() and filter on 1." } } : null;
      const out3 = ans === "three" ? rows.filter(x => x.days < 3).length : 0, sorted = ans === "three" ? rows : rows.slice().sort((a, b) => b.days - a.days || a.start - b.start);
      add([15, 16], s({ n, moved, G: sorted, keep: keep.map(x => x.g) }), ans === "three" ? (out3 ? `Only groups of 3 or more count here. ${out3 === rows.length ? "None is big enough, so the answer is empty." : `${out3 === 1 ? "One group is" : out3 + " groups are"} too small and ${out3 === 1 ? "drops" : "drop"} out.`}` : rows.length > 1 ? `Only groups of 3 or more count here, and ${rows.length === 2 ? "both" : "all of them"} are big enough.` : "Only groups of 3 or more count here, and this one is big enough.") : ties.length > 1 ? `The biggest group comes first, and only one line is kept. The other ${ties.length === 2 ? "group is" : ties.length - 1 + " groups are"} just as big, and <b>nobody tells you</b>.` : `The biggest group comes first, and only that line is kept. It has ${people(best)}.`,
        ans === "three" ? `<code>HAVING</code> filters whole groups after they are counted. <code>WHERE</code> couldn't do this: it runs before there are any groups.` : ties.length > 1 ? `Sorted by <code>days</code>, then by <code>start</code>. <code>LIMIT 1</code> keeps the first row, although ${ties.length === 2 ? "another streak is" : ties.length - 1 + " others are"} just as long.` : `Sorted by <code>days</code>, longest first. <code>LIMIT 1</code> keeps the first row.`, askTie);
      const RL = real(days).filter(g => ans === "three" ? g.length >= 3 : g.length === Math.max(...real(days).map(x => x.length))).map(g => [g[0], g.length]), okay = JSON.stringify(RL) === JSON.stringify(res) || ans === "one" && RL.some(x => JSON.stringify([x]) === JSON.stringify(res));
      const either = L => ans === "one" ? L.join(" or ") : list(L), say = L => L.length ? either(L.map(([a, k]) => `${people(k)} from seat ${a}`)) : "no such group", sayC = L => L.length ? either(L.map(([a, k]) => `${k} ${k === 1 ? "day" : "days"} from day ${a}`)) : "no streak";
      add([16], s({ n, moved, G: sorted, keep: keep.map(x => x.g), end: true, bad: !okay }), okay ? `The answer: <b>${say(res)}</b>. The numbers on the lines were enough to find out who sits together.` : `The answer says ${res.length ? "" : "that there is "}${say(res)}. <b>That's wrong</b>: the top row shows ${say(RL)}. Each person had to be counted once.`,
        okay ? `Result: <b>${sayC(res)}</b>. ${once ? "The edges matter too: a tie, a single day, no gap at all." : "It is right here, but only by luck. Without <code>DISTINCT</code> a double day can break it."}` : `Result: ${sayC(res)}. <b>That's wrong</b>: it should be ${sayC(RL)}. There is no error message, so test your query with a double day.`);
      return res;
    },
    draw(s, { inp: { days }, code }) {
      const X = i => 18 + (i - 1) * 32.4, on = r => s.moved.includes(r[2]);
      const T = SEATS.map(x => { const c = times(days, x), dbl = c > 1 && (s.raw || s.n.length > uniq(days).length); return { k: "t" + x, x: X(x), y: code ? 24 : 36, r: 15, pw: 30, pic: code ? undefined : c ? WHO[x - 1] : "seat", lab: code ? undefined : "top", v: dbl ? x + "×2" : x, tap: "s" + x, lbl: `${code ? "Day" : "Seat"} ${x}: ${c === 0 ? "empty, press to add" : c === 1 ? "taken, press to scan twice" : "scanned twice, press to empty"}`, cls: !c ? "dim" : s.now !== null && s.n.some(r => r[0] === x && r[2] === s.now) ? "on" : "seen" }; });
      const B = SEATS.map(i => { const r = s.n[i - 1]; return { k: "b" + i, x: X(i), y: code ? 128 : 140, r: 13, pw: 30, pic: code ? undefined : r ? WHO[r[0] - 1] : "seat", v: i, cls: !r ? "dim" : r[2] === s.now ? "on" : "seen" }; });
      return [
        { t: "graph", h: code ? 146 : 176, mw: 470, can: code ? "Press a day in the top row" : "Press a seat in the top row", cap: code ? "day (top) → rn (bottom)" + (s.moved.length ? ", on the line: grp" : "") : "Seats (top), after moving left (bottom)", alt: "Seats with people in the top row, and the seats they get after moving left", nodes: T.concat(B),
          edges: s.n.map(r => ({ k: r[0] + "-" + r[1], a: "t" + r[0], b: "b" + r[1], dir: true, v: on(r) ? r[2] : undefined, cls: r[2] === s.now ? "on" : on(r) ? "seen" : "" })) },
        { t: "table", cap: code ? "g, grouped by grp" : "People who moved by the same number", cols: code ? ["grp", "start", "days"] : ["Moved by", "First seat", "People"], empty: "not counted yet",
          rows: s.G.map(x => ({ k: x.g, cells: [x.g, x.start, x.days], cls: !s.keep ? "" : s.keep.includes(x.g) ? (s.bad ? "bad" : "ok") : "dim" })) },
      ];
    },
    tap(k, s, inp) {
      const x = +k.slice(1), c = times(inp.days, x);
      inp.days = c === 0 || c === 1 && inp.days.length < MAX ? inp.days.concat(x).sort((a, b) => a - b) : inp.days.filter(y => y !== x);
      return { inp };
    },
    goals: [
      { n: { e: "Add just one person to the row from the start, so that 6 people sit together", c: "Add just one day to the starting rows, so that the longest streak is 6" }, hint: { e: "Which empty seat has people on both sides?", c: "Which missing day has logins on both sides?" }, how: { e: "Seat 4 is the only gap between two groups. With someone on it, seats 2 to 7 are one group: six people, and all of them move by 1.", c: "Day 4 is the gap between two streaks. With it, days 2 to 7 follow each other: six days, and day - rn is 1 for all of them." }, ok: x => { const U = uniq(x.inp.days), S = uniq(DAY); return x.end && x.inp.distinct === "yes" && U.length === S.length + 1 && S.every(v => U.includes(v)) && x.result.some(r => r[1] === 6); }, by: { inp: { days: [2, 3, 4, 5, 6, 6, 7, 10, 11], distinct: "yes", ans: "three" } } },
      { n: { e: "Count double scans twice, so that a real group of 3 is missing and the answer is empty", c: "Without DISTINCT, make a real streak of 3 vanish, so that the result is empty" }, hint: { e: "After a double scan, everyone moves one seat less. Where in a group of 3 does that hurt?", c: "After an extra row, day - rn is one less. Where in a streak of 3 does that hurt?" }, how: { e: "On seats 5, 6 and 7, the one in the middle was scanned twice. After that, people move one seat less. So 5 and 7 get different numbers, and no number comes three times.", c: "Days 5, 6 and 7, with 6 twice. The extra row raises rn, so day - rn is 3, 3, 2, 2. No value comes three times, and HAVING drops both groups." }, ok: x => x.end && x.inp.distinct === "no" && x.inp.ans === "three" && !x.result.length && real(x.inp.days).some(g => g.length > 2), by: { inp: { days: [2, 5, 6, 6, 7, 10], distinct: "no", ans: "three" } } },
      { n: { e: "Ask for only the biggest group, while three groups of 2 or more are equally big", c: "Use LIMIT 1 while three streaks tie for the longest, each at least 2 days" }, hint: { e: "Small groups need little room. How many pairs fit in the row, with a gap between them?", c: "Short streaks need little room. How many pairs of days fit, with a gap between them?" }, how: { e: "Seats 1 and 2, 4 and 5, 7 and 8 are three groups of 2. Only one line is kept, and nobody says that two others are just as big.", c: "Days 1 and 2, 4 and 5, 7 and 8 are three streaks of 2. LIMIT 1 keeps one row, and nothing says that two others are just as long." }, ok: x => { const L = real(x.inp.days).map(g => g.length), m = Math.max(...L); return x.end && x.inp.ans === "one" && x.inp.distinct === "yes" && m > 1 && L.filter(v => v === m).length > 2; }, by: { inp: { days: [1, 2, 4, 5, 7, 8], distinct: "yes", ans: "one" } } },
    ],
    think: ["Things that follow each other: subtract a counter that never skips. <b>The difference stays the same until there is a gap.</b>", "Top N of every group is a cousin: <b>number the rows inside each group</b> (<code>PARTITION BY</code>), then keep the numbers up to N.", "Doubles: <code>GROUP BY … HAVING COUNT(*) > 1</code> finds them, <code>ROW_NUMBER() = 1</code> keeps one of each.", "Build it step by step, and look at the rows after each step. Then test ties, doubles and an empty table."],
    life: ["A fitness or language app that says \"7 days in a row\".", "Finding times when a machine or a website was down without a break, from a list of minutes with errors.", "Finding free seats next to each other when you book tickets for a group."],
    map: [["The list from the ticket scanner", "The table <code>logins</code>"], ["Count each person once", "<code>SELECT DISTINCT day</code>"], ["Everyone moves left to close the gaps", "<code>ROW_NUMBER() OVER (ORDER BY day)</code>"], ["How far someone moves", "<code>day - rn AS grp</code>"], ["People who sat together", "One <code>GROUP BY grp</code> group: a streak"], ["Only groups of 3 or more", "<code>HAVING COUNT(*) >= 3</code>"]],
    limit: "Two groups of strangers who sit side by side look like one group here. In the code, <code>day</code> is a plain number and there is only one user. With real dates you subtract days from the date (in SQLite <code>julianday(day) - ROW_NUMBER()</code>), and for many users you add <code>PARTITION BY user</code> and group by <code>user, grp</code>.",
    pre: `import sqlite3
def streaks(sql, days):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE logins(day INTEGER)")
    db.executemany("INSERT INTO logins VALUES (?)", [(d,) for d in days])
    return db.execute(sql).fetchall()`,
    py: ({ days }) => `streaks(SQL, ${JSON.stringify(days)})`,
  });
})();
// ==== db.normalization ====
// One fact, copied on every slip: Ann moves house, and the slips contradict each other. With an address list they can't.
(() => {
  const O = [[1, "Ann", "tea"], [2, "Bo", "lamp"], [3, "Ann", "cups"], [4, "Ann", "pens"]], CITY = ["London", "Leeds", "Hull"];
  const PIC = { Ann: "woman", Bo: "man", Dee: "oldwoman" };
  const list = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], uniq = L => [...new Set(L)];
  const home = (s, n) => n === "Ann" ? CITY[s.ann] : n === "Bo" ? "York" : "Bath", row = (s, id) => s.orders.find(o => o[0] === id);
  // what the shop's papers say about somebody, and which of them are out of date
  const says = (s, n) => s.split ? s.cust.filter(c => c[0] === n).map(c => c[1]) : uniq(s.orders.filter(o => o[1] === n).map(o => o[2]));
  const wrong = s => s.split ? s.cust.filter(c => c[1] !== home(s, c[0])).map(c => c[0]) : s.orders.filter(o => o[2] !== home(s, o[1])).map(o => o[0]);
  const slips = L => (L.length > 1 ? "slips " : "slip ") + list(L), ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const SQL = R`-- orders(id, customer, city, item)
UPDATE orders SET city = :city
WHERE id = :id;
-- which customers have two cities?
SELECT customer FROM orders
GROUP BY customer
HAVING COUNT(DISTINCT city) > 1;
-- no order yet (item is NOT NULL)
INSERT INTO orders(customer, city)
VALUES ('Dee', 'Bath');
DELETE FROM orders WHERE customer = 'Bo';

-- the split: customer -> city
CREATE TABLE customers(
  name TEXT PRIMARY KEY, city TEXT);
INSERT INTO customers
SELECT DISTINCT customer, city
FROM orders;
ALTER TABLE orders DROP COLUMN city;
UPDATE customers SET city = :city
WHERE name = :name;
INSERT INTO customers
VALUES ('Dee', 'Bath');
SELECT o.id, o.customer, c.city, o.item
FROM orders o
JOIN customers c ON c.name = o.customer;`;
  const AT = { orders: [1], fix: [2, 3], check: [5, 6, 7], dee: [9, 10], bo: [11], make: [14, 15], copy: [16, 17, 18], drop: [19], one: [20, 21], dee2: [22, 23], join: [24, 25, 26] };

  function press(s, key, add) {
    s.hit = [];
    const id = +key.slice(1), old = () => wrong(s);
    if (key[0] === "o") {
      const o = row(s, id);
      if (s.split) return add(null, s, "There is no city on the slips any more. Press the line in the address list instead.", "<code>orders</code> has no <code>city</code> column any more. Update the row in <code>customers</code> instead.");
      if (!o) return add(null, s, `Order ${id} was cancelled, so its slip is gone. Press another slip.`, `There is no row with <code>id = ${id}</code> any more, so an <code>UPDATE</code> would change 0 rows.`);
      const now = home(s, o[1]); s.hit = [id];
      if (o[2] === now) return add(null, s, `Slip ${id} already says ${now}, and that's right. ${old().length ? `Look at ${slips(old())}.` : "All the other slips are right too."}`, `The row with <code>id = ${id}</code> already has the right city.${old().length ? ` The old copies are in ${old().length > 1 ? "rows" : "row"} ${list(old())}.` : ""}`);
      const was = o[2]; o[2] = now; const L = old();
      add(AT.fix, s, `You change slip ${id} from ${was} to ${now}. ${L.length ? `Paper doesn't know what is on other paper, so ${slips(L)} still ${L.length > 1 ? "say" : "says"} ${was === row(s, L[0])[2] && uniq(L.map(i => row(s, i)[2])).length === 1 ? was : "an old city"}.` : "<b>Now every slip is right.</b> But you had to think of each one."}`,
        `This changes one copy of the fact. ${L.length ? `The ${L.length > 1 ? "copies in rows" : "copy in row"} ${list(L)} ${L.length > 1 ? "stay" : "stays"} old, and there is no error.` : "All copies are equal again, but only because you found them all."}`);
    } else if (key[0] === "c") {
      const n = key.slice(1), c = (s.cust || []).find(x => x[0] === n);
      if (!c && s.split) return add(null, s, `${n} is not on the list: the last slip was gone before the list was made.`, `<code>customers</code> has no row for ${n}: the last order was deleted before the split.`);
      if (!c) return add(null, s, "There is no address list yet. Press \"Address list\" to make one.", "There is no table <code>customers</code> yet. Split the table first.");
      const now = home(s, n); s.hitC = n;
      if (c[1] === now) add(null, s, `The list already has the right city for ${n}. Press "Ann moves" to give it something to do.`, `The row of <code>${n}</code> is right already. Let Ann move again, and then update it.`);
      else { c[1] = now; add(AT.one, s, `<b>One line</b> changes to ${now}. All of ${n}'s orders have the new city at once, because the slips only lead to this line.`, `One <code>UPDATE</code>, one row, and the join shows ${now} for every order of ${n}. It can't be half done: there is no second copy.`); }
    } else if (key === "move") {
      s.ann = (s.ann + 1) % 3; s.moved = true; const now = CITY[s.ann], k = s.split ? wrong(s).length : s.orders.filter(o => o[1] === "Ann" && o[2] !== now).length;
      const q = s.split ? { q: { e: `Ann moves to ${now}. How many places have to be changed this time?`, c: `Ann moves to ${now}. How many rows need an UPDATE this time?` }, opts: [{ e: "3, one for each of Ann's slips", c: "3, one for each of Ann's orders" }, { e: "1, Ann's line in the list", c: "1, Ann's row in customers" }, { e: "4, the list and Ann's slips", c: "4, in both tables" }], a: 1, why: { e: "Ann's city is written down in one place. The slips only have the name, and that stays the same.", c: "The fact is stored once. The rows in orders hold only the name, and that doesn't change." } }
        : { q: { e: `Ann moves to ${now}. How many slips are wrong now?`, c: `Ann moves to ${now}. How many rows are out of date now?` }, opts: [{ e: "1, because Ann has one address", c: "1, because it's one fact" }, { e: "None, the shop knows Ann", c: "0, the database updates them" }, { e: "3, every slip with Ann's name", c: "3, every row with customer Ann" }], a: 2, why: { e: "The city was copied onto each slip. Moving once makes every copy wrong.", c: "One fact changed, but it is stored in three rows. Each copy has to be updated." } };
      add(null, s, s.split && k ? `Ann moves to ${now}. Only the list has a city, so only <b>one line</b> is out of date.${s.mine ? " Press that line to correct it." : ""}` : k ? `Ann moves to ${now}. The shop has no list of customers, only slips. So the new city must be on <b>every</b> slip that says Ann.` : `Ann moves back to ${now}, which is what the ${s.split ? "list still says" : "slips still say"}. So there is nothing to correct.`,
        s.split && k ? `The fact is stored in one row of <code>customers</code>, so one <code>UPDATE</code> is enough.${s.mine ? " Press the button in that row." : ""}` : k ? `"Ann lives in ${now}" has to be written into ${k} ${k > 1 ? "rows" : "row"}. Nothing in the table says that these copies belong together.` : `${s.split ? "Ann's row says" : "All of Ann's rows say"} ${now} already, so nothing has to be updated.`, k === 3 || s.split && k ? ask(s, s.split ? "one" : "three", q) : null);
    } else if (key === "dee") {
      const q = ask(s, s.split ? "dee2" : "dee1", { q: { e: "Dee from Bath wants to be a customer, but orders nothing yet. Where can the shop write Dee's city down?", c: "Dee from Bath has no order yet. Can this database store Dee's city?" }, opts: s.split ? [{ e: "On an order slip without an order", c: "Yes, in orders" }, { e: "In the address list", c: "Yes, in customers" }, { e: "Nowhere", c: "No, the INSERT is refused" }] : [{ e: "Nowhere", c: "No, the INSERT is refused" }, { e: "On a slip for one of Ann's orders", c: "Yes, in one of Ann's rows" }, { e: "On a slip, and that counts as an order", c: "Yes, item is filled in by itself" }], a: s.split ? 1 : 0,
        why: s.split ? { e: "Customers have a list of their own now, with or without orders.", c: "customers has rows of its own, so they don't need an order." } : { e: "There are only order slips here, and Dee has no order.", c: "Without an order there is no item, and item is NOT NULL. A customer can't exist alone here." } });
      if (s.split) { if (!s.cust.some(c => c[0] === "Dee")) s.cust.push(["Dee", "Bath"]); s.dee = "yes"; s.hitC = "Dee"; } else s.dee = "no";
      add(s.split ? AT.dee2 : AT.dee, s, s.split ? "Dee gets a line in the address list. An order can come later, or never." : "The shop has only order slips, and Dee has no order. So there is <b>no place</b> to write down where Dee lives.",
        s.split ? "A customer without orders is one row in <code>customers</code>. The <b>insert anomaly</b> is gone." : "The database refuses this row, because <code>item</code> can't be empty. That is an <b>insert anomaly</b>: no order, so no customer.", q);
    } else if (key === "bo") {
      if (!row(s, 2)) return add(null, s, "Bo has no order left to cancel. Start over to bring it back.", "Bo has no row in <code>orders</code> any more, so this <code>DELETE</code> would remove 0 rows.");
      const q = ask(s, s.split ? "bo2" : "bo1", { q: { e: "Bo's only order is cancelled. Does the shop still know where Bo lives?", c: "Bo's only row in orders is deleted. Can you still find Bo's city?" }, opts: s.split ? [{ e: "Yes, from the address list", c: "Yes, in customers" }, { e: "No, it goes with the slip", c: "No, it goes with the row" }] : [{ e: "Yes, a shop remembers its customers", c: "Yes, SQL keeps a copy of old rows" }, { e: "No, it goes with the slip", c: "No, it goes with the row" }], a: s.split ? 0 : 1,
        why: s.split ? { e: "Orders and addresses are on different papers now. You can throw one away and keep the other.", c: "The city is a fact about the customer, and it has a row of its own now." } : { e: "The slip was the only paper with Bo's city on it.", c: "The city was stored only as part of the order. Delete the order, and the fact is gone too." } });
      s.orders = s.orders.filter(o => o[1] !== "Bo");
      add(AT.bo, s, s.split ? "The slip goes in the bin, and nothing else does. Bo's line is still in the address list, ready for the next order." : "The slip goes in the bin, and Bo's city was only on that slip. The shop wanted to cancel an order, and it <b>lost a customer</b>.",
        s.split ? "<code>DELETE</code> touches only <code>orders</code>. The row of Bo in <code>customers</code> stays, so there is no delete anomaly." : "A <b>delete anomaly</b>: you wanted to delete an order, and the only row with Bo's city went with it.", q);
    } else if (key === "split") {
      if (s.split) return add(null, s, "The shop already has an address list. Press \"Ann moves\" and see what it is good for.", "The table is split already. Let Ann move again and count the updates.");
      const C = says(s, "Ann");
      if (C.length > 1) { s.hit = s.orders.filter(o => o[1] === "Ann").map(o => o[0]);
        return add(AT.copy, s, `The shop wants to copy each name into a list, with one city. But the slips say Ann lives in ${list(C)}. <b>Which one is right?</b> Correct ${slips(old())} first, then try again.`, `<code>DISTINCT</code> gives ${C.length} rows for Ann, and the <b>primary key</b> refuses the second one. Clean up ${old().length > 1 ? "rows" : "row"} ${list(old())} first, then try again.`); }
      s.hit = s.orders.map(o => o[0]); s.split = s.seen = true; s.join = false; s.cut = false; s.dee = ""; s.cust = uniq(s.orders.map(o => o[1])).map(n => [n, s.orders.find(o => o[1] === n)[2]]);
      add([].concat(AT.make, AT.copy), s, "If you know the name, you know the city. So names and cities get a list of their own, each name <b>only once</b>. Ann's three slips become one line.", "<code>customer → city</code>: the left side of that arrow becomes the <b>primary key</b> of a new table. <code>DISTINCT</code> turns Ann's three equal pairs into one row.");
      s.hit = []; s.cut = true;
      add(AT.drop, s, "Now the city is crossed out on every slip. The name stays, and it leads to the right line in the list.", "The <code>city</code> column goes. <code>orders.customer</code> stays and points to <code>customers.name</code>.",
        ask(s, "lossless", { q: { e: "Next, the city is crossed out on every slip. Is something lost?", c: "Next, orders loses its city column. Is information lost?" }, opts: [{ e: "Yes: nobody can tell where order 4 goes", c: "Yes: order 4 has no city any more" }, { e: "No: the name on the slip leads to the city", c: "No: customer leads to the city" }], a: 1, why: { e: "Order 4 says Ann, and the list says where Ann lives.", c: "The split is lossless: a join on the customer gives exactly the rows from before." } }));
      s.join = true;
      add(AT.join, s, "To send a parcel, you now look in two places: the slip for the name, the list for the city. That is a bit more work, but there is only one city for each name.", "The join puts the city back next to each order. That is the price of the split: reading needs both tables.");
    }
  }
  // everyday view: the slips on the left. When there is an address list, it stands on the right, and the name on each slip leads to its line there
  const papers = s => {
    const X = s.cust ? 135 : 215, Y = { Bo: 40, Ann: 112, Dee: 172 };
    return { t: "graph", k: "p", h: 196, mw: 440, cap: s.cust ? "Order slips (left), address list (right)" : "The order slips", alt: s.cut ? "Order slips with a name on each, and lines from the names to the address list" : "The order slips, each with a name and a city",
      nodes: s.orders.map(o => ({ k: "o" + o[0], x: X, y: 27 + (o[0] - 1) * 47, pw: 38, pic: PIC[o[1]], lab: "left", v: s.cut ? o[1] : `${o[1]}, ${o[2]}`, sub: `slip ${o[0]}: ${o[3]}`, cls: s.hit.includes(o[0]) ? "on" : !s.cut && o[2] !== home(s, o[1]) ? "bad" : "", tap: s.split ? undefined : "o" + o[0], lbl: `Correct the city on slip ${o[0]} for ${o[1]}` }))
        .concat((s.cust || []).map(c => ({ k: "c" + c[0], x: 250, y: Y[c[0]], pw: 38, pic: PIC[c[0]], lab: "right", v: c.join(", "), cls: s.hitC === c[0] ? "on" : c[1] !== home(s, c[0]) ? "bad" : "", tap: "c" + c[0], lbl: `Correct the city of ${c[0]} on the list` }))),
      edges: s.cut ? s.orders.map(o => ({ a: "o" + o[0], b: "c" + o[1], dir: true, cls: s.hitC === o[1] ? "on" : "" })) : [] };
  };
  const outOf = s => ({ rows: s.orders.map(o => [o[0], o[1], s.split ? says(s, o[1])[0] : o[2], o[3]]), customers: s.cust, two: s.split ? [] : ["Ann", "Bo"].filter(n => says(s, n).length > 1) });
  const right = s => !wrong(s).length;
  PLAY({
    id: "db.normalization",
    lang: "sql",
    name: { e: "Ann moves house. How much has to be changed?", c: "Update anomalies, and the split that ends them" },
    aim: { e: "See how one list of addresses saves you from correcting every slip.", c: "See how a second table turns many updates into one." },
    link: { e: "Slips and address list are two tables. The name on a slip leads to one line in the list, so each fact stands in one place. That's what normalising means.", c: "A column goes to the table whose key decides it. The city depends on the customer, so it goes to <code>customers</code>, and a join brings it back." },
    story: ({ shape }) => shape === "two" ? { e: "A small shop has a name and a city on every order slip. It makes an address list instead, and then Ann moves to another city.", c: "The name decides the city: <code>customer → city</code>. So the city moves to a table of its own, and then Ann moves." } : { e: "A small shop writes each customer's name and city on every order slip. Then Ann moves to another city.", c: "The name decides the city: <code>customer → city</code>. But one flat table stores that city again with every order." },
    task: ({ shape }) => shape === "two" ? { e: "Work out how much has to be changed when a city is written down only once.", c: "Work out which rows change when each city is stored only once." } : { e: "Work out which slips are right after each change, and which aren't.", c: "Work out which rows are right after each change, and which aren't." },
    press: ({ shape }) => ({ e: shape === "two" ? "Press a line in the address list, and the right city is written there. The buttons make other things happen." : "Press a slip, and the right city is written on it. The buttons make other things happen in the shop.", c: "The pencil in a row runs an <code>UPDATE</code>. The buttons run the other statements." }),
    watch: ({ shape }) => shape === "two" ? { e: "The city on the slips, when the address list is made. Where is it after that?", c: "The column <code>city</code> of <code>orders</code>, when the table is split. Where is it after that?" } : { e: "Ann's slips after the move. Do they all say the same, and is it right?", c: "Ann's rows after the move. Do they all have the same city, and is it right?" },
    got: ({ shape }) => shape === "two" ? { e: "The city is written down once, and the name on a slip leads to it. So a move changes one line, the slips can't contradict each other, and a customer can be on the list without an order.", c: "The city is stored once, in <code>customers</code>, and the join puts it next to each order. So one <code>UPDATE</code> is enough, and a customer can be there without an order." } : { e: "One fact was copied onto many slips, so one move made all the copies wrong, and nothing forces them to agree. Write each fact down once, and let everything else lead to that place.", c: "<code>city</code> is a fact about the customer, but every order stores a copy. So one change needs many updates, and if you miss one, the table contradicts itself: an <b>update anomaly</b>. A table <code>customers</code> stores the fact once." },
    quiz: { q: { e: "Each line of a list has a pupil, their club and the club's room. How can you be sure that there are never two different rooms for one club?", c: "<code>members(pupil, club, room)</code> repeats the room of a club in many rows. What makes two rooms for one club impossible?" },
      opts: [{ e: "Change all lines of a club on the same day", c: "Always UPDATE with WHERE club = ..." }, { e: "Write the date next to each room, so that the newest counts", c: "A column with the date of the last change in every row" }, { e: "Move the rooms to a list with one line per club", c: "Move room to a table with the key club" }], a: 2,
      why: { e: "The room is a fact about the club, not about the pupil. With one line per club there is only one place for it, so nothing can disagree. If you change many lines by hand, you can still miss one.", c: "<code>room</code> is a fact about the club, not about the pupil. As a <b>primary key</b>, <code>club</code> can't come twice, so there is only one room. A careful <code>UPDATE</code> works too, but nothing forces everybody to write it like that." } },
    start: { shape: "two", fixed: [1] },
    turn: { inp: { shape: "one", fixed: [1] }, e: "The same move, but the shop has no address list. What goes wrong this time?", c: "The same move, but with one flat table. What goes wrong this time?" },
    inputs: [{ k: "shape", n: { e: "The shop starts with", c: "Schema at the start" }, t: "pick", opts: [["one", { e: "Only order slips", c: "1 flat table" }], ["two", { e: "Slips + address list", c: "2 tables (3NF)" }]] }],
    tries: [
      { n: { e: "Nobody corrects a slip", c: "No UPDATE at all" }, inp: { shape: "one", fixed: [] } },
      { n: { e: "One slip is forgotten", c: "One row is forgotten" }, inp: { shape: "one", fixed: [1, 3] } },
    ],
    random(r) { return { shape: r() < .6 ? "one" : "two", fixed: [1, 3, 4].filter(() => r() < .5) }; },
    hint: { e: "Press a slip, and the right city is written on it. The buttons under the picture make things happen in the shop.", c: "The pencil in a row runs an <code>UPDATE</code>. The buttons run the other statements." },
    code: SQL,
    run({ shape, fixed }, add) {
      const s = { orders: O.map(o => [o[0], o[1], o[1] === "Ann" ? "London" : "York", o[2]]), cust: null, split: false, cut: false, join: false, ann: 0, moved: false, seen: false, mine: false, dee: "", hit: [1, 3, 4], hitC: "", asked: [] };
      const go = key => { s.hitC = ""; press(s, key, add); };
      add(AT.orders, s, "Four orders. Ann ordered three times, so Ann's city was written down <b>three times</b>. As long as nobody moves, that works.", "<code>city</code> depends on <code>customer</code>, which isn't the key. That breaks <b>3NF</b>, and you can see it: the same fact is stored three times.");
      if (shape === "two") {
        go("split"); go("move"); go("cAnn"); go("dee"); s.hitC = "";
        add(null, s, "Everything is right, and only one line had to change. The slips can't contradict the list, because no city stands on them.", "Each fact is stored once, so one move changed one row. There is no second copy that could be old.");
        return outOf(s);
      }
      go("move");
      for (const id of fixed) { const o = row(s, id); o[2] = "Leeds"; s.hit = [id];
        add(AT.fix, s, `Someone changes slip ${id} to Leeds. ${wrong(s).length ? "The other slips don't change by themselves: paper doesn't know what is on other paper." : "That was the last old one."}`, `This changes one copy, in the row with <code>id = ${id}</code>. ${wrong(s).length ? "The others stay as they are, and there is no error." : "Now all copies are equal again."}`); }
      s.hit = []; s.seen = true; const C = says(s, "Ann");
      add(AT.check, s, C.length > 1 ? "Ask the slips where Ann lives, and they give two answers. <b>The shop contradicts itself</b>, and no slip can tell you which one is right." : right(s) ? "All slips with the same name agree, and they are right. But someone had to think of every single one." : "All of Ann's slips agree, and all of them are wrong. Copies can be old together, and nobody notices.",
        C.length > 1 ? "This query finds <b>Ann</b>, because <code>COUNT(DISTINCT city)</code> is 2. That is an <b>update anomaly</b>: one fact, two answers." : right(s) ? "The query finds nobody with two cities. But the table has no rule that keeps it like that: the next update can miss a row." : "The query finds nobody with two cities. It can find a contradiction, but not a fact that is old in every row.",
        C.length > 1 ? { q: { e: "You look through the slips. Where does Ann live?", c: "Now ask the table for Ann's city. What comes back?" }, opts: [{ e: "Leeds, because the newest one counts", c: "Leeds, because the last UPDATE wins" }, { e: "The slips say Leeds and London", c: "Two cities, Leeds and London" }, { e: `${fixed.length > 1 ? "Leeds" : "London"}, because most slips say so`, c: `${fixed.length > 1 ? "Leeds" : "London"}, because most rows say so` }], a: 1, why: { e: "A slip doesn't say when it was written or corrected. All of them look equally true.", c: "Each row is as valid as the others. The table has no rule that says these copies must be equal." } } : null);
      go("dee");
      const L = wrong(s);
      add(null, s, L.length ? `${slips(L).replace("s", "S")} still ${L.length > 1 ? "have" : "has"} the old city. It stays like that until somebody thinks of ${L.length > 1 ? "them" : "it"}, and the next move starts the same trouble again.` : "Every slip is right, after three corrections. And the next move will need three corrections again.", L.length ? `${L.length > 1 ? "Rows" : "Row"} ${list(L)} still ${L.length > 1 ? "have" : "has"} the old city, and no error says so. The next move can go wrong in the same way.` : "All rows are right, after three updates. And the next move will need three updates again.");
      return outOf(s);
    },
    act(s, key, add, inp, o) {   // o.skipped: they pressed before the story had finished playing
      let E = o && o.skipped ? "The story ran to its end first. " : ""; s.hitC = ""; s.mine = true;
      press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; });
    },
    // a button that has nothing left to do goes away: that leaves room for the picture on a phone
    acts: s => [!s.split && { k: "split", n: { e: "Address list", c: "Split the table" }, ic: "plus" }, { k: "move", n: "Ann moves", ic: "fwd" }, row(s, 2) && { k: "bo", n: { e: "Bo cancels", c: "Delete Bo" }, ic: "close" }, s.dee !== "yes" && { k: "dee", more: true, n: { e: "Dee signs up", c: "Insert Dee" }, ic: "write" }].filter(Boolean),
    out: R => outOf(R.steps[R.steps.length - 1].s),
    draw(s, { code }) {
      const A = uniq(says(s, "Ann")), V = code ? [["true now", "Ann → " + CITY[s.ann], s.moved ? "seen" : ""]] : []; if (s.seen) V.push([code ? "stored" : s.split && s.cut ? "The list says" : "The slips say", A.join(", "), A.length === 1 && A[0] === CITY[s.ann] ? "ok" : "bad"]);
      if (!row(s, 2)) V.push(["Bo", s.split && s.cust.some(c => c[0] === "Bo") ? (code ? "still stored" : "still on the list") : code ? "lost" : "forgotten", s.split && s.cust.some(c => c[0] === "Bo") ? "ok" : "bad"]);
      if (s.dee) V.push(["Dee", s.dee === "yes" ? (code ? "stored" : "on the list") : code ? "refused" : "no place", s.dee === "yes" ? "ok" : "bad"]);
      if (!code) return [
        { t: "list", k: "who", kind: "plain", cap: "Where they really live", items: [["Ann", CITY[s.ann], s.moved ? "seen" : ""], ["Bo", "York", ""]].concat(s.dee ? [["Dee", "Bath", ""]] : []).map(([n, c, cls]) => ({ k: n, v: n, sub: c, pic: PIC[n], cls })) },
        papers(s), V.length && { t: "vars", k: "v", more: true, cap: "What the shop's papers say", items: V },
      ];
      const col = !s.cut || s.join, C = o => s.split && s.cut ? says(s, o[1])[0] : o[2];
      const L = [{ t: "vars", k: "v", more: !!s.cust, items: V }, { t: "table", k: "o", half: !!s.cust, can: "Press a pencil to update a row", cap: s.join ? "orders JOIN customers" : "orders", cols: ["id", "customer"].concat(col ? ["city"] : [], ["item"]),
        rows: s.orders.map(o => ({ k: o[0], cells: [o[0], o[1]].concat(col ? [C(o)] : [], [o[3]]), cls: s.hit.includes(o[0]) ? "on" : col && C(o) !== home(s, o[1]) ? "bad" : "", tap: s.split ? undefined : "o" + o[0], ic: "write", lbl: `Correct the city in order ${o[0]} for ${o[1]}` })) }];
      if (s.cust) L.push({ t: "table", k: "c", half: true, can: "Press a pencil to update a row", cap: "customers (name is the key)", cols: ["name", "city"],
        rows: s.cust.map(c => ({ k: c[0], cells: c, cls: s.hitC === c[0] ? "on" : c[1] !== home(s, c[0]) ? "bad" : "", tap: "c" + c[0], ic: "write", lbl: `Correct the city of ${c[0]}` })) });
      return L;
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "With only order slips, put every one of the four slips right", c: "With 1 flat table, make all four rows right" }, hint: { e: "Ann has three slips. Which of them still say the old city?", c: "Ann has three rows. Which of them still have the old city?" }, how: { e: "Slip 1 was corrected already, so slips 3 and 4 are left. Bo's slip was right all the time. If the shop forgets one, its slips contradict each other.", c: "Row 1 was updated already, so rows 3 and 4 are left. Bo's row was right all the time. If one is forgotten, the table contradicts itself." }, ok: x => x.acts.length > 0 && !x.s.split && x.s.orders.length === 4 && x.s.moved && right(x.s), by: { inp: { shape: "one", fixed: [1] }, acts: ["o3", "o4"] } },
      { n: { e: "Start with only order slips. Let Bo cancel, but still know where Bo lives", c: "Start with 1 flat table. Delete Bo's order, but keep Bo's city" }, hint: { e: "Bo's city must stand somewhere else before the slip goes. And what do Ann's slips have to say?", c: "Bo's city must be somewhere else before the row goes. And what about Ann's rows?" }, how: { e: "First, all of Ann's slips get the right city, so that the address list can be made. Bo has a line there. So the slip can go, and the list still says York.", c: "First, all of Ann's rows get the right city, or the split is refused. Then customers has a row for Bo, and it stays when the order is deleted." }, ok: x => x.inp.shape === "one" && x.s.split && !row(x.s, 2) && x.s.cust.some(c => c[0] === "Bo"), by: { inp: { shape: "one", fixed: [1] }, acts: ["o3", "o4", "split", "bo"] } },
      { n: { e: "Ann moves again. Put everything right with a single press", c: "Let Ann move again, and make all rows right with a single UPDATE" }, hint: { e: "A single press is enough if the city stands in only one place.", c: "One UPDATE is enough if the city is stored in only one place." }, how: { e: "With an address list, Ann's city stands on one line. Ann moves, that line gets the new city, and every slip leads to it.", c: "With two tables, Ann's city is stored in one row of customers. Ann moves, that row is updated, and the join shows it for every order." }, ok: x => { const L = x.acts.slice(-2); return L[0] === "move" && L[1] === "cAnn" && right(x.s); }, by: { acts: ["move", "cAnn"] } },
    ],
    think: ["Ask of every column: <b>what is this a fact about?</b> If the answer isn't \"the thing this row is about\", it belongs in another table.", "Test a table with three questions: what if a fact <b>changes</b>, what if I <b>delete</b> the last row, what if there is <b>no order yet</b>?", "3NF in one line: every other column depends on the key, the whole key, and nothing but the key.", "Copies are fine if you choose them on purpose: first measure that reading is too slow, then plan how the copies stay equal."],
    life: ["Your phone's contacts: change a friend's number once, and it is right for every call and message.", "The same price typed into three spreadsheets: change one, and the other two are old.", "Online shops keep customers, products and orders in separate tables.", "Copied on purpose: a finished invoice keeps its own address, because it must show what was true that day."],
    map: [["The city on every slip", "A repeated fact: <code>customer → city</code> inside <code>orders</code>"], ["Slips that say different cities", "An update anomaly"], ["Bo's city goes in the bin with the slip", "A delete anomaly"], ["No order, so no place for Dee", "An insert anomaly"], ["The address list", "The table <code>customers</code>"], ["The name on a slip", "A foreign key"], ["Looking up the city by name", "<code>JOIN customers c ON c.name = o.customer</code>"]],
    limit: "<code>UPDATE orders … WHERE customer = 'Ann'</code> would change all copies in one go. The trouble is that nothing forces everyone who writes to the table to do it that way. A real shop would use a customer number as the key, because two people can be called Ann, and a <code>REFERENCES</code> rule so that no order names an unknown customer.",
    pre: `import sqlite3
def shop(sql, keys):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY, customer TEXT, city TEXT, item TEXT NOT NULL)")
    db.executemany("INSERT INTO orders VALUES (?, ?, ?, ?)", [(1, "Ann", "London", "tea"), (2, "Bo", "York", "lamp"), (3, "Ann", "London", "cups"), (4, "Ann", "London", "pens")])
    S = [x.strip() for x in "\\n".join(l for l in sql.split("\\n") if not l.startswith("--")).split(";") if x.strip()]
    fix, check, dee, bo, make, copy, drop, one, dee2, join = S
    towns, split = ["London", "Leeds", "Hull"], False
    true = {"Ann": "London", "Bo": "York", "Dee": "Bath"}
    for k in keys:
        if k == "move": true["Ann"] = towns[(towns.index(true["Ann"]) + 1) % 3]
        elif k == "bo": db.execute(bo)
        elif k == "dee":
            try: db.execute(dee2 if split else dee)
            except sqlite3.IntegrityError: pass
        elif k == "split" and not split:
            db.execute(make)
            try: db.execute(copy)
            except sqlite3.IntegrityError: db.execute("DROP TABLE customers"); continue
            if sqlite3.sqlite_version_info >= (3, 35): db.execute(drop)
            else: db.executescript("CREATE TABLE t AS SELECT id, customer, item FROM orders; DROP TABLE orders; ALTER TABLE t RENAME TO orders;")
            split = True
        elif k[0] == "o" and not split:
            who = db.execute("SELECT customer FROM orders WHERE id = ?", (int(k[1:]),)).fetchone()
            if who: db.execute(fix, {"city": true[who[0]], "id": int(k[1:])})
        elif k[0] == "c" and split: db.execute(one, {"city": true[k[1:]], "name": k[1:]})
    q = lambda x: db.execute(x).fetchall()
    return {"rows": sorted(q(join if split else "SELECT * FROM orders")), "customers": q("SELECT * FROM customers ORDER BY rowid") if split else None, "two": [] if split else [r[0] for r in q(check)]}`,
    py: ({ shape, fixed }, acts) => `shop(SQL, ${JSON.stringify((shape === "two" ? ["split", "move", "cAnn", "dee"] : ["move", ...fixed.map(i => "o" + i), "dee"]).concat(acts))})`,
  });
})();
// ==== db.indexes ====
{
// A small B+ tree: signs lead to the right drawer, drawers are linked, a full one splits. The same books can also be searched one by one.
(() => {
  const MAX = 3, KEYS = [52, 17, 71, 34, 88, 23, 60, 41, 95, 12], POOL = [66, 29, 80, 47, 5, 74, 38, 91, 56, 20, 63, 9, 84, 44, 32, 77, 2];
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], W = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], num = n => W[n] || String(n), cap = t => t[0].toUpperCase() + t.slice(1);
  const slot = (keys, k) => keys.filter(x => x <= k).length, leaves = p => p.kids ? p.kids.flatMap(leaves) : [p], deep = p => p.kids ? 1 + deep(p.kids[0]) : 1, books = n => n === 1 ? "one book" : num(n) + " books";
  const tree = p => p.kids ? [p.keys, p.kids.map(tree)] : p.keys;
  // put a key in and split what is too full. show(kind, page, split) is called after every change that can be seen
  function insert(s, page, key, show) {
    const ends = () => {
      if (page.keys.length <= MAX) return null;
      const label = page.keys[2], fresh = { id: s.id++, keys: page.keys.splice(2) };
      if (page.kids) { fresh.keys.shift(); fresh.kids = page.kids.splice(3); }
      s.splits++; return { label, fresh };
    };
    if (!page.kids) { page.keys.push(key); page.keys.sort((a, b) => a - b); show("leaf", page); return ends(); }
    const i = slot(page.keys, key); show("sign", page, null, i);
    const sp = insert(s, page.kids[i], key, show);
    if (sp) { page.keys.splice(i, 0, sp.label); page.kids.splice(i + 1, 0, sp.fresh); show("split", page, sp); }
    return ends();
  }
  function add1(s, key, show) {
    s.order.push(key); const sp = insert(s, s.root, key, show);
    if (sp) { s.root = { id: s.id++, keys: [sp.label], kids: [s.root, sp.fresh] }; show("top", s.root, sp); }
  }
  const build = keys => { const s = { root: { id: 0, keys: [] }, id: 1, order: [], splits: 0, path: [], now: null, fetched: [], reads: 0, walk: [], asked: [], cards: [] }; keys.forEach(k => add1(s, k, () => {})); s.splits = 0; return s; };
  const FIND = R`class Page:                    # its keys are sorted
    def __init__(self, keys, kids=None, next=None, end=INF):
        self.keys, self.kids = keys, kids
        self.next, self.end = next, end  # end = next.keys[0]

def find(root, low, high):
    page, reads = root, 0
    while page.kids:
        reads += 1
        page = page.kids[bisect_right(page.keys, low)]
    found = []
    while True:
        reads += 1
        for key in page.keys:
            if low <= key <= high:
                found.append(key)
                reads += 1     # fetch the row itself
        if page.end > high:
            return found, reads
        page = page.next       # the neighbour leaf`, SCAN = R`def scan(table, low, high):
    found, reads = [], 0
    for key in table:          # rows, in no useful order
        reads += 1
        if low <= key <= high:
            found.append(key)
    return found, reads`, ADD = R`def insert(page, key):
    if page.kids:
        i = bisect_right(page.keys, key)
        split = insert(page.kids[i], key)
        if split:
            page.keys.insert(i, split[0])
            page.kids.insert(i + 1, split[1])
    else:
        insort(page.keys, key)
    if len(page.keys) <= MAX:
        return None
    label, right = page.keys[2], page.keys[2:]
    if page.kids:
        new = Page(right[1:], page.kids[3:])
        del page.kids[3:]
    else:
        new = Page(right, None, page.next, page.end)
        page.next, page.end = new, label
    del page.keys[2:]
    return label, new

def add(root, key):
    split = insert(root, key)
    if split:
        return Page([split[0]], [root, split[1]])
    return root`;
  PLAY({
    id: "db.indexes",
    name: { e: "How do small card drawers find a book?", c: "Searching and growing a B+ tree index" },
    aim: { e: "See how sorted cards and a few signs lead you straight to a book.", c: "See how a B+ tree leads you to a few rows without reading the table." },
    link: { e: "The shelf is the table. Signs and drawers are the pages of an index. Each sign leads to one page below it, so a few looks are enough, even in a huge table.", c: "Inner pages say where to go, leaves hold the keys in order and the place of each row. So a search reads one page per level, and then the rows." },
    story: { e: "Books stand on the shelf in the order they came in. But each book has a card in sorted drawers, and signs show the way.", c: "The table keeps its rows in no useful order. The index is a sorted B+ tree. Its <b>pages</b> hold at most 3 keys each." },
    task: ({ job }) => job === "add" ? { e: "Work out where each new card goes, and what happens when a drawer is full.", c: "Work out where each new key goes, and what happens when a page is full." } : job === "walk" ? { e: "Work out how many books you have to look at without the cards.", c: "Work out how many rows a full scan has to read." } : { e: "Work out which sign or drawer comes next, and which drawers stay closed.", c: "Work out which page is read next, and which pages are never read." },
    press: ({ job }) => job === "add" ? { e: "Press a button to add that book. Press a card to look for its book.", c: "Press a button to insert that key. Press a key in a leaf to search for it." } : { e: "Press any card or book to look for that number.", c: "Press a key in a leaf or a row to search for it." },
    watch: ({ job }) => job === "add" ? { e: "A drawer that gets a fourth card. What changes then, and what stays as it was?", c: "A page that gets a fourth key. What changes then, and what stays as it was?" } : job === "walk" ? { e: "How many books do you look at before you can be sure that you have all you want?", c: "How many rows does <code>scan()</code> read before it can be sure that it has every match?" } : { e: "The drawers that stay closed. How do you know that you can leave them out?", c: "The pages that aren't read. How does <code>find()</code> know that it can leave them out?" },
    got: ({ job }) => job === "add" ? { e: "Each card has one place. A drawer that is too full becomes two, and the sign above gets one more number. Signs split in the same way, so new levels come at the top, and every way down stays equally long.", c: "A key belongs in one leaf. A leaf with more than <code>MAX</code> keys splits, and its parent gets one more key. If the root splits, there is a new level on top, so all leaves stay equally deep." } : job === "walk" ? { e: "Without order, you have to look at every book, and you can't stop early. So the work grows with the shelf, even if you want a single book. Sorted cards are there to save you that walk.", c: "A full table scan reads every row, because nothing says where the matches are. So the work grows with the table, O(n), even for a single row. An index is there to avoid that." } : { e: "Sorted cards let you jump. The signs show where to begin, and everything before and after what you want stays closed. So the cards help most when you want few books out of many.", c: "The keys are sorted, so each level leads to one child, and linked leaves give the rest of a range. Pages that can't have a match are never read. So an index helps most when few rows match." },
    quiz: ({ job }) => job === "add" ? { q: { e: "From now on, each new book gets the next higher number: 101, 102, 103 and so on. Which drawer gets the new cards?", c: "From now on, every new key is higher than all the others, like an id that counts up. Which leaf gets the new keys?" },
      opts: [{ e: "The last one, each time", c: "The last one, each time" }, { e: "The one with the most room", c: "The one with the most room" }, { e: "A different one each time, in turn", c: "A different one each time, in turn" }], a: 0,
      why: { e: "The cards are in order, so the highest number belongs at the very end. That's where the drawers fill up and split. How full the other drawers are doesn't matter.", c: "<code>bisect_right</code> leads to the last child on every level, so all inserts go to the right edge of the tree. That's where the leaves split. Random keys go to leaves all over the tree." } }
      : { q: { e: "The cards are sorted by number. Now somebody wants all books with a red cover. How do you find them?", c: "The only index is on <code>topic</code>. What does the database do for <code>WHERE author = 'Lee'</code>?" },
      opts: [{ e: "Start at the top sign, as always", c: "It starts at the root, as always" }, { e: "Walk along the whole shelf", c: "It reads every row of the table" }, { e: "It can't be done without cards for colours", c: "It gives an error, because an index is missing" }], a: 1,
      why: { e: "The order of the numbers says nothing about colours, so no sign can show you the way. An order helps only with the question it was made for. Cards sorted by colour would be a second set.", c: "The index is sorted by <code>topic</code>, and that says nothing about <code>author</code>. You can search an index only by the columns it is sorted by. An index on <code>author</code> would lead straight to the rows." } },
    start: { job: "cards", low: 34, high: 59, keys: KEYS },
    turn: { inp: { job: "cards", low: 15, high: 30, keys: KEYS }, e: "Somebody else wants all books from 15 to 30. Which drawers do you open, and where do you stop?", c: "Another query: topic BETWEEN 15 AND 30. Which pages are read, and where does it stop?" },
    inputs: [
      { k: "job", n: { e: "Do this", c: "Run" }, t: "pick", opts: [["cards", { e: "Use the cards", c: "find()" }], ["walk", { e: "Walk along the shelf", c: "scan()" }], ["add", { e: "Add books", c: "insert()" }]] },
      { k: "low", n: { e: "From number", c: "low" }, t: "range", min: 1, max: 99 },
      { k: "high", n: { e: "To number", c: "high" }, t: "range", min: 1, max: 99 },
      { k: "keys", n: { e: "The books", c: "topic, row by row" }, t: "list", max: 60 },
    ],
    fix(inp, k) { if (k === "low" && inp.low > inp.high) inp.high = inp.low; if (k === "high" && inp.high < inp.low) inp.low = inp.high; return inp; },
    check: n => !Array.isArray(n.keys) || n.keys.length < 3 || n.keys.length > 16 || !n.keys.every(x => Number.isInteger(x) && x > 0 && x < 100) ? "Give 3 to 16 whole numbers from 1 to 99." : new Set(n.keys).size < n.keys.length ? "Every book needs its own number here." : "",
    tries: [
      { n: { e: "Just one book", c: "low = high = 41" }, inp: { job: "cards", low: 41, high: 41, keys: KEYS } },
      { n: { e: "A number nobody has", c: "A key that isn't there" }, inp: { job: "cards", low: 45, high: 45, keys: KEYS } },
      { n: { e: "The same, without cards", c: "Full scan" }, inp: { job: "walk", low: 34, high: 59, keys: KEYS } },
      { n: { e: "Add books", c: "Inserts" }, inp: { job: "add", low: 34, high: 59, keys: KEYS } },
    ],
    random(r) { const K = []; while (K.length < 12) { const k = 1 + Math.floor(r() * 99); if (!K.includes(k)) K.push(k); } K.length = 7 + Math.floor(r() * 6); const a = 1 + Math.floor(r() * 99), b = Math.min(99, a + Math.floor(r() * 30)); return { job: ["cards", "cards", "walk", "add"][Math.floor(r() * 4)], low: a, high: b, keys: K }; },
    hint: { e: "Press any card or book to look for that number.", c: "Press a key in a leaf or a row to search for it." },
    code: ({ job }) => job === "add" ? ADD : job === "walk" ? SCAN : FIND,
    run(inp, add) {
      const s = build(inp.keys), { low, high, job } = inp, n = inp.keys.length, one = low === high, hit = k => k >= low && k <= high, want = { e: one ? `book ${low}` : `all books from ${low} to ${high}`, c: one ? `<code>topic = ${low}</code>` : `<code>topic BETWEEN ${low} AND ${high}</code>` };
      if (job === "add") { if (n >= 16) add(null, s, "All 16 places are taken, so no more books fit here. Press a card to look for that book.", "16 rows are all this page can show. Press a key to search for it."); else add(null, s, "Every drawer and every sign has room for three numbers. The buttons below add new books, and each new card has only one right place.", "This is the index before an <code>INSERT</code>. <code>MAX</code> is 3, so a fourth key is one too many for a page. The buttons below insert new keys."); return tree(s.root); }
      if (job === "walk") {
        const found = []; add([2], s, `Now without the cards: you want ${want.e}. You start at the left end of the shelf.`, `No index this time: ${want.c} is checked row by row.`);
        for (let i = 0; i < n; i++) {
          const k = inp.keys[i]; s.walk.push(k); s.reads++; if (hit(k)) found.push(k);
          const q = i === 3 && n > 5 ? { q: { e: "Can you stop as soon as you find a book you want?", c: "Can the scan stop at the first match?" }, opts: [{ e: "Yes, one is enough", c: "Yes, the first match ends it" }, { e: "Yes, the rest is higher", c: "Yes, later keys are bigger" }, { e: "No, look at all of them", c: "No, it reads every row" }], a: 2, why: { e: one ? `Nothing promises that there is only one book ${low}. Another one could stand at the very end.` : "The books stand in no useful order. Another one you want could be at the very end.", c: "Nothing says where matches are, or how many there are. So a full table scan reads all rows." } } : null;
          add(hit(k) ? [3, 4, 5, 6] : [3, 4, 5], s, hit(k) ? `Book ${k} is one you want. You take it and walk on, because there may be more.` : `Book ${k} isn't one you want. But you only know that after looking at it.`, hit(k) ? `<code>${k}</code> matches and goes into <code>found</code>. The scan goes on.` : `<code>${k}</code> doesn't match, but reading it cost as much as reading a match.`, q);
        }
        add([7], s, `${n} books on the shelf, ${n} looks. With twice as many books it would take twice as long, even for one single book. That's what the cards are for.`, `<code>reads = ${n}</code>, one for each row: O(n). Twice the rows means twice the work, whatever you look for. That's what an index is for.`);
        return [found, n];
      }
      let p = s.root, first = true; const found = [];
      add([7], s, `Someone wants ${want.e}. The books themselves aren't sorted, but the cards are. ${p.kids ? "You start at the sign on top." : "They all fit into one drawer, so no sign is needed yet."}`, `The query has ${want.c}. The search starts at the root, not at the table.${p.kids ? "" : " Here the root is a leaf as well."}`);
      while (p.kids) {
        const i = slot(p.keys, low), c = p.kids[i], to = c.kids ? "sign" : "drawer"; s.path.push(p.id); s.reads++; s.now = p.id;
        const from = i ? p.keys[i - 1] : null, till = i < p.keys.length ? p.keys[i] : null, o = p.keys.length > 1 ? p.kids.map((_, j) => ({ e: j === 0 ? `Below ${p.keys[0]}` : j === p.keys.length ? `${p.keys[j - 1]} and up` : `From ${p.keys[j - 1]} to just below ${p.keys[j]}`, c: `kids[${j}]` })) : null;
        s.ask = i; add([8, 9, 10], s, `The numbers on the sign say where the next ${to} begins. ${low} belongs ${from === null ? `below ${till}` : till === null ? `in the part from ${from} on` : `in the part from ${from} up to ${till}`}, so you know where to begin.${i ? " Everything to the left of that is too low." : ""}`, `<code>bisect_right([${p.keys.join(", ")}], ${low})</code> is ${i}, so the search goes on in <code>kids[${i}]</code>. ${i ? "Every key left of that is too small." : "Nothing smaller comes before it."}`,
          first && o ? { q: { e: `The sign says ${and(p.keys)}. Which way do you go for ${low}?`, c: `keys = [${p.keys.join(", ")}] and low = ${low}. Which child is next?` }, opts: o, a: i, why: { e: "A number on the sign is the first one of the part to its right. Everything smaller is on its left.", c: "bisect_right counts the keys that are not bigger than low. That count is the index of the child." } } : null);
        first = false; p = c;
      }
      const L = leaves(s.root); let j = L.indexOf(p), done = false, begin = j;
      for (; j < L.length && !done; j++) {
        p = L[j]; s.path.push(p.id); s.reads++; s.now = p.id;
        const got = p.keys.filter(hit), next = L[j + 1] ? L[j + 1].keys[0] : null; done = next === null || next > high;
        const over = j > begin, last = L[j - 1] && L[j - 1].keys[L[j - 1].keys.length - 1];
        s.cards = s.cards.concat(got);
        const q = over && j === begin + 1 ? { q: { e: `The last card here is ${last}, and you want everything up to ${high}. What now?`, c: `The last key here is ${last}, and high is ${high}. Which page is next?` }, opts: [{ e: "Back to the top sign", c: "The root, for another search" }, { e: "Stop, that was all", c: "None, the search ends" }, { e: "The drawer next to it", c: "The neighbour, page.next" }], a: 2, why: { e: "The cards are sorted across all drawers, so the next higher number can only be next door.", c: "Leaves are linked in key order. A range scan finds its start once, then follows the links." } } : null;
        add(over ? [20, 12, 13, 14, 15] : [11, 12, 13, 14, 15], s, `${over ? "You just open the drawer next to it." : "You open the one drawer where the search can begin."} ${got.length ? `${got.length === 1 ? "The card" : "The cards"} ${and(got)} ${got.length === 1 ? "is" : "are"} what you want.` : "No card in it has a number you want."}${done ? "" : ` The next drawer begins at ${next}, so it can have more of them.`}`, `${over ? "<code>page.next</code> leads to the neighbour leaf, without going up again." : "This page has no <code>kids</code>: it's a leaf."} ${got.length ? `${got.map(k => `<code>${k}</code>`).join(", ")} ${got.length === 1 ? "is" : "are"} in the range.` : "No key is in the range."}${done ? "" : ` <code>page.end</code> is ${next}, not above <code>high</code>.`}`, q);
        if (got.length) {
          const end1 = done && !one && !over && next !== null;
          s.fetched = s.fetched.concat(got); s.reads += got.length; found.push(...got);
          add(done ? [16, 17, 18] : [16, 17], s, `${got.length === 1 ? "The card tells" : "The cards tell"} you the place on the shelf. You fetch ${got.length === 1 ? "that book, and that's one more look" : `those ${num(got.length)} books, and each one is one more look`}.${end1 ? ` The next drawer begins at ${next}, which is too high, so it stays closed.` : ""}`, `A leaf entry holds the key and where its row is. Every match costs one more read, in the table itself.${end1 ? ` <code>page.end</code> is ${next}, so the next leaf isn't read.` : ""}`,
            end1 ? { q: { e: `The next drawer begins at ${next}, and you want everything up to ${high}. Do you open it?`, c: `page.end is ${next}, and high is ${high}. Is the next leaf read?` }, opts: [{ e: "Yes, to be sure", c: "Yes, to be sure" }, { e: "No, every card in it is too high", c: "No, every key in it is too big" }, { e: "Yes, but only its last card", c: "Yes, but only its last key" }], a: 1, why: { e: "The cards are in order. If the first one is too high, all the others are too.", c: "The keys are sorted. If the first one is above high, so are all the others." } } : null);
        } else if (done) add([18], s, `${next === null ? "This is the last drawer" : `The next drawer begins at ${next}, which is too high`}. So ${found.length ? "that was all" : `there is no such book, and you know it without going to the shelf`}.`, `${next === null ? "This is the last leaf, so <code>page.end</code> is infinite" : `<code>page.end</code> is ${next}, above <code>high</code>`}. ${found.length ? "The search ends here." : "The search ends, and the table wasn't read at all."}`);
      }
      s.now = null; s.end = true; const r = s.reads;
      add([19], s, r < n ? `${cap(num(r))} ${r === 1 ? "look" : "looks"} instead of ${num(n)} along the shelf. With 300 cards in each drawer, <b>four</b> looks would find one card out of 8 billion.` : r === n ? `${cap(num(r))} looks, just as many as along the shelf: with so few books, the cards save nothing here. With 300 cards in each drawer, <b>four</b> looks would find one card out of 8 billion.` : `${cap(num(r))} looks, and walking along the shelf takes only ${num(n)}! For ${found.length} of ${n} books the cards are a detour. They pay off when you want few out of many.`,
        r <= n ? `<code>reads = ${r}</code> against ${n} for a scan. Real pages hold hundreds of keys: with 300, a tree of 4 levels covers 300⁴, about 8 billion rows. That's O(log n).` : `<code>reads = ${r}</code> against ${n} for a scan. When a filter matches a big part of the rows, a real database usually ignores the index and scans the table.`,
        r <= n ? { q: { e: "Now think of 8 billion books, with 300 cards in each drawer and 300 numbers on each sign. How many signs and drawers do you open for one card?", c: "Now think of 8 billion rows and 300 keys per page. How many index pages does one lookup read?" }, opts: [{ e: "Millions", c: "Millions" }, { e: "Four", c: "4" }, { e: "About 300", c: "About 300" }], a: 1, why: { e: "Each sign leaves only one part in 300. After three signs you stand at the right drawer.", c: "Every level divides what is left by 300. So a huge table adds only a level or two." } }
          : { q: { e: `You wanted ${found.length} of ${n} books. What is wiser next time you want that many?`, c: `${found.length} of ${n} rows match. What would a good query planner do?` }, opts: [{ e: "Use the cards anyway, order always helps", c: "Use the index, it's always faster" }, { e: "Sort the cards again first", c: "Build a second index first" }, { e: "Walk along the shelf", c: "Scan the whole table" }], a: 2, why: { e: "You take a big part of the shelf anyway. Then the way through signs and drawers comes on top.", c: "Each match costs a table read either way. The index pages come on top of that." } });
      return [found, r];
    },
    acts: (s, { inp, code }) => inp.job !== "add" ? [] : POOL.filter(k => !s.order.includes(k)).slice(0, 5).map((k, i) => ({ k: "a" + k, more: i > 2, n: { e: "Book " + k, c: "add " + k }, ic: code ? "" : "plus", off: s.order.length >= 16 })),
    act(s, key, add, inp) {
      const k = +key.slice(1); s.path = []; s.cards = []; s.now = null; s.fetched = [k]; s.over = null;
      const once = (n, q) => s.asked.includes(n) ? null : (s.asked.push(n), q), from = s.splits;
      add1(s, k, (kind, page, sp, i) => {
        s.path.push(page.id); s.now = page.id; s.over = page.keys.length > MAX ? page.id : null; const full = s.over !== null;
        if (kind === "sign") add([2, 3, 4], s, s.path.length > 1 ? `This sign shows the rest of the way. Only one ${page.kids[i].kids ? "part" : "drawer"} below it can hold ${k}.` : `Book ${k} is new. Its card can't go just anywhere: the ${page.kids[i].kids ? "signs lead" : "sign leads"} to the one place where it belongs.`, `<code>insert</code> goes down just like a search: <code>kids[${i}]</code> is the only subtree where <code>${k}</code> may stand.`);
        else if (kind === "leaf") add(full ? [2, 9, 10] : [2, 9, 10, 11], s, full ? `The card for ${k} goes in at its place. But now there are four cards in a drawer for three.` : `There was room, so the card for ${k} just slides in at its place. No other drawer and no sign has to change.`, full ? `<code>insort</code> puts <code>${k}</code> in order. That makes 4 keys, more than <code>MAX</code>.` : `<code>insort</code> keeps the leaf sorted. It has ${page.keys.length} keys now, so <code>insert</code> returns <code>None</code>. Only one page was written.`);
        else if (kind === "split") {
          const leaf = !sp.fresh.kids;
          add([12, 13].concat(leaf ? [17, 18] : [14, 15], [19, 20, 5, 6, 7, 10], full ? [] : [11]), s, `${leaf ? `The full drawer becomes two, with two cards in each. The new one starts at ${sp.label}, so ${sp.label} goes on the sign.` : `The sign becomes two signs, and ${sp.label} moves up to the sign above them.`} ${full ? "But now the <b>sign</b> has four numbers." : "There was room for it, so that's all."}`, `${leaf ? `The leaf splits, and <code>${sp.label}</code> is <b>copied</b> up into its parent.` : `The page splits, and <code>${sp.label}</code> <b>moves</b> up into its parent.`} ${full ? "Now the parent has 4 keys, so it has to split too." : "The parent still fits, so the splitting stops here."}`,
            leaf ? once("split", { q: { e: "Four cards in a drawer for three. What is the least work?", c: "The leaf has 4 keys and MAX is 3. What happens?" }, opts: [{ e: "Pass a card on to each drawer after it", c: "Every later leaf shifts by one key" }, { e: "Make two drawers out of this one", c: "It splits into two leaves" }, { e: "Sort all the cards again", c: "The whole index is built again" }], a: 1, why: { e: "Only this drawer and its sign change. And both drawers have room for the next cards.", c: "A split touches this leaf, a new one and the parent. The rest of the index stays as it is." } }) : null);
        } else add([12, 13].concat(sp.fresh.kids ? [14, 15] : [17, 18], [19, 20, 23, 24, 25]), s, `The top was full, so it became two, with a <b>new sign above both</b>. Every search now has one more look, but it's the same for every book.`, `The root split, so <code>add</code> makes a new root. A B+ tree grows <b>at the top</b>, so all leaves stay equally deep.`,
          once("top", { q: { e: "The top one is too full as well. Where does the new sign go?", c: "The root has 4 keys. Where does the tree grow?" }, opts: [{ e: "Above, over both halves", c: "At the top: a new root" }, { e: "Below the fullest drawer", c: "At the bottom, under one leaf" }, { e: "At the right end", c: "To the side, as a second root" }], a: 0, why: { e: "Then the way down is equally long for every card. A branch that grows at the bottom would be longer than the others.", c: "Growing at the root adds one level for all leaves at once. That's why the tree is always balanced." } }));
      });
      if (s.splits > from || s.order.length >= 16) s.path = [], s.now = null, add(null, s, s.order.length >= 16 ? "That's all the room we have here. Press a card to look for that book." : "All cards are still in order. That's the price: each new book also means work on the cards.", s.splits > from ? "One <code>INSERT</code>, and several index pages were written. With five indexes on a table, every insert pays five times." : "16 rows are all that fit here. Press a key to search for it.");
    },
    draw(s, { inp, code }) {
      const L = leaves(s.root), D = deep(s.root) - 1, y0 = 20 + 62 * D, w = Math.min(84, 358 / L.length), x0 = 180 - w * (L.length - 1) / 2, X = {}, nodes = [], edges = [];
      L.forEach((l, j) => { X[l.id] = x0 + w * j; });
      const key = p => p.kids ? "p" + p.id : "k" + p.keys[0], onP = id => s.path.includes(id);
      const go = (p, d) => {
        if (!p.kids) return;
        p.kids.forEach(k => go(k, d + 1)); X[p.id] = (X[p.kids[0].id] + X[p.kids[p.kids.length - 1].id]) / 2;
        nodes.push({ k: "p" + p.id, x: X[p.id], y: 20 + 62 * d, v: p.keys.join(" · "), box: true, bw: 26 + 22 * p.keys.length, cls: s.over === p.id ? "bad" : s.now === p.id ? "on" : onP(p.id) ? "seen" : "" });
        p.kids.forEach(k => edges.push({ k: "e" + p.id + "-" + k.id, a: "p" + p.id, b: key(k), dir: true, cls: s.path.some((x, i) => x === p.id && s.path[i + 1] === k.id) ? "on" : "" }));
      };
      if (inp.job !== "walk") go(s.root, 0);
      L.forEach((l, j) => {
        l.keys.forEach((k, r) => nodes.push({ k: "k" + k, x: X[l.id], y: y0 + 36 * r, v: String(k), box: true, bw: 36, tap: "k" + k, lbl: `${code ? "Search for" : "Look for book"} ${k}`, cls: s.over === l.id ? (inp.job === "add" && s.fetched.includes(k) ? "on" : "bad") : inp.job === "add" ? (s.fetched.includes(k) ? "on" : "") : s.cards.includes(k) ? "ok" : onP(l.id) ? "seen" : "" }));
        if (j && D) edges.push({ k: "n" + l.id, a: "k" + L[j - 1].keys[0], b: "k" + l.keys[0], cls: inp.job === "cards" && onP(l.id) && onP(L[j - 1].id) ? "on" : "dim" });
      });
      const few = s.order.length < 13, tall = !code && D > 1 && inp.job !== "walk";   // a big tree leaves no room for the places below the books, and more than two rows of books none for drawings: all of it has to fit on a phone
      const m = inp.job === "add" ? 4 : 3, shelf = { t: "cells", can: code ? "Press a row to search for its key" : "Press a book to look for it", cap: code ? "the table, row by row" : "The shelf, in the order the books came in", idx: few && !tall ? s.order.map((_, i) => i + 1) : undefined, items: s.order.map((k, i) => ({ k, v: k, pic: code || !few ? undefined : "book", tap: "k" + k, lbl: `${code ? "Search for" : "Look for book"} ${k}`, cls: inp.job === "walk" ? (s.walk.includes(k) ? (k >= inp.low && k <= inp.high ? "ok" : s.walk[s.walk.length - 1] === k ? "on" : "seen") : "") : s.fetched.includes(k) ? "ok" : "" })) };
      const n = s.order.length, vars = inp.job === "add" ? [[code ? "rows" : "Books", n], [code ? "leaves" : "Drawers", L.length], [code ? "levels" : "Levels", D + 1], [code ? "splits" : "Split so far", s.splits, s.over !== null && s.over !== undefined ? "bad" : ""]] : [[code ? "reads" : "Looks so far", s.reads, s.end ? (s.reads < n ? "ok" : "bad") : ""], ...(inp.job === "cards" ? [[code ? "scan() reads" : "Along the shelf", n]] : [])];
      return [
        inp.job === "walk" ? null : { t: "graph", h: y0 + 36 * (m - 1) + 22, mw: 480, can: code ? "Press a key in a leaf to search for it" : "Press a card to look for its book", cap: code ? "the index (leaves at the bottom)" : D ? "Signs on top, drawers with cards below" : "One drawer with cards", alt: "A tree of signs and drawers", nodes, edges },
        inp.job === "add" ? null : shelf, { t: "vars", more: inp.job !== "walk", items: vars },
      ];
    },
    tap(k, s, inp) { const n = +k.slice(1); if (inp.job === "add") { inp.keys = s.order.slice(); inp.job = "cards"; } inp.low = inp.high = n; return { inp }; },
    goals: [
      { n: { e: "Ask for books in a way that makes the cards slower than walking along the shelf", c: "Find a range for which find() reads more than scan()" }, hint: { e: "Every book you want costs a look of its own. What if you want nearly all of them?", c: "Every match costs one more read. What if nearly all rows match?" }, how: { e: "From 1 to 99, you want every book. Each one costs a look, as on the shelf, and the signs and drawers come on top.", c: "From 1 to 99, every row matches. Each one costs a read, as in a scan, and the index pages come on top." }, ok: x => x.end && x.inp.job === "cards" && x.result[1] > x.inp.keys.length, by: { inp: { job: "cards", low: 1, high: 99, keys: KEYS } } },
      { n: { e: "Add two books without splitting any drawer", c: "Insert two keys without a single split" }, hint: { e: "Which drawers have only two cards? Look for numbers that belong there.", c: "Which leaves have only two keys? Look for keys that belong there." }, how: { e: "66 and 47 both belong in a drawer that has a place left. Their cards slide in, and no other drawer and no sign has to change.", c: "66 and 47 both belong in a leaf with room for one more key. So nothing splits, and each insert writes a single leaf." }, ok: x => x.inp.job === "add" && x.acts.length >= 2 && !x.s.splits && x.inp.keys.length >= 10, by: { inp: { job: "add", low: 34, high: 59, keys: KEYS }, acts: ["a66", "a47"] } },
      { n: { e: "Make a new sign appear on top of all the others with just one new book", c: "Split the root itself with a single insert" }, hint: { e: "The sign on top is full. What happens if a drawer below it needs one more number there?", c: "The root is full. What happens if a leaf below it splits?" }, how: { e: "29 belongs in a drawer that is full, so it becomes two. The sign above gets a fourth number and is too full as well. It splits, and a new sign goes on top.", c: "29 belongs in a full leaf. The leaf splits and pushes a key up into the root, which is full too. The root splits, and a new root goes on top." }, ok: x => x.inp.job === "add" && x.acts.length === 1 && deep(x.s.root) > deep(build(x.inp.keys).root), by: { inp: { job: "add", low: 34, high: 59, keys: KEYS }, acts: ["a29"] } },
    ],
    think: ["Something is slow although you want only a few things? Ask if everything is being read to find them. Then sort or index by <b>what you search for</b>.", "A sorted list helps only from the front. In a phone book sorted by last name, then first name, you can't jump to all people called Emma. An index on (a, b) usually doesn't help a search on b alone.", "Every index has a price: more space, and work on every insert. Add one for the questions you ask often, not one for each column."],
    life: ["Relational databases such as PostgreSQL, MySQL and SQLite use B-trees for their normal indexes.", "Many file systems keep the names in a folder in a B-tree, so that big folders stay fast.", "The signs in a big hotel: rooms 100 to 149 to the left, 150 to 199 to the right."],
    map: [["The shelf, in the order the books came in", "The table"], ["A sign", "An inner page: only keys and links"], ["A drawer with cards", "A leaf page"], ["The place written on a card", "The pointer to the row"], ["The drawer next to it", "<code>page.next</code>, used for ranges and <code>ORDER BY</code>"], ["One drawer becomes two", "A page split"]],
    limit: "Real pages hold hundreds of keys, not three, and a table page holds many rows. So real trees are far wider and flatter, and an index wins by much more than here. Real databases also handle numbers that appear twice, and deleting.",
    pre: R`from bisect import bisect_right, insort
MAX, INF = 3, float("inf")
class Page:
    def __init__(self, keys, kids=None, next=None, end=INF):
        self.keys, self.kids, self.next, self.end = keys, kids, next, end
def _put(p, key):
    if p.kids:
        i = sum(k <= key for k in p.keys)
        s = _put(p.kids[i], key)
        if s: p.keys[i:i], p.kids[i + 1:i + 1] = [s[0]], [s[1]]
    else: p.keys = sorted(p.keys + [key])
    if len(p.keys) < 4: return None
    n = Page(p.keys[3:], p.kids[3:]) if p.kids else Page(p.keys[2:], None, p.next, p.end)
    if p.kids: p.kids = p.kids[:3]
    else: p.next, p.end = n, p.keys[2]
    up, p.keys = p.keys[2], p.keys[:2]
    return up, n
def build(keys):
    root = Page([])
    for k in keys:
        s = _put(root, k)
        if s: root = Page([s[0]], [root, s[1]])
    return root
def tree(p): return [p.keys, [tree(k) for k in p.kids]] if p.kids else p.keys`,
    py: (inp, acts) => inp.job === "add" ? `root = build(${JSON.stringify(inp.keys)})\n${acts.map(a => `root = add(root, ${a.slice(1)})\n`).join("")}RESULT = tree(root)` : inp.job === "walk" ? `list(scan(${JSON.stringify(inp.keys)}, ${inp.low}, ${inp.high}))` : `list(find(build(${JSON.stringify(inp.keys)}), ${inp.low}, ${inp.high}))`,
    out: R => R.inp.job === "add" ? tree(R.steps[R.steps.length - 1].s.root) : R.result,
  });
})();
}
// ==== db.acid ====
{
// A transfer that can be cut off after any single write. With a log, whoever comes next can undo it or finish it; without one, nobody can.
(() => {
  const OLD = { Ann: 100, Bob: 20 }, SUM = 120, plus = n => (n < 0 ? "- " : "+ ") + Math.abs(n), sg = n => (n < 0 ? "-" : "+") + Math.abs(n);
  // the writes of one transfer, in order: n = a note in the log, w = a change on the board, ok = the word COMMIT
  const ops = ({ how, order, amount }) => {
    const [a, b] = order === "take" ? [["Ann", -amount], ["Bob", amount]] : [["Bob", amount], ["Ann", -amount]], bad = x => OLD[x[0]] + x[1] < 0, L = [];
    const op = (k, x) => ({ k, who: x[0], by: x[1], old: OLD[x[0]], now: OLD[x[0]] + x[1] });
    for (const [i, x] of [[1, a], [2, b]]) { if (how === "log") L.push(op("n" + i, x)); if (how !== "log" || i === 1) L.push(op("w" + i, x)); }
    if (how === "log") L.push({ k: "ok" }, op("w2", b));
    return { L, a, b, stop: bad(a) ? 1 : bad(b) ? 2 : 0 };
  };
  // how a run ends: "undo", "redo", "fine", "stop1", "stop2" (the rule stops the first or the second change), and without a diary also "half" (only the first change was made)
  const ends = inp => {
    const { L, stop } = ops(inp), log = inp.how === "log", at = L.findIndex(o => o.k === inp.crash), no = stop ? L.findIndex(o => o.k === (log ? "n" : "w") + stop) : -1;
    if (at >= 0 && (no < 0 || at < no)) return log ? (at > 2 ? "redo" : "undo") : at ? "fine" : "half";
    return stop ? "stop" + stop : "fine";
  };
  // everything that is written, in one picture: the wall board on the left, the diary on the right, the helper between them, with an arrow to what is being written now
  const desk = (s, inp, code) => {
    const log = inp.how === "log", total = s.disk.Ann + s.disk.Bob, X = log ? 98 : 136, H = log ? 181 : 250, moving = ["undo", "redo"].includes(s.phase) && s.mark, line = w => "l" + s.log.findIndex(x => x[0] === w);
    const who = (w, y) => ({ k: w, y, v: `${w}: ${s.disk[w]}`, cls: s.mark === w ? (s.phase === "stop" ? "bad" : "on") : "", ...(code ? { x: X - 36, box: true, bw: 104 } : { x: X, pw: 40, pic: w === "Ann" ? "woman" : "man", lab: "left" }) });
    const last = s.log.length - 1, to = s.now && s.phase !== "stop" ? (s.now[0] === "w" ? s.mark : "l" + last) : moving || "", from = moving ? line(moving) : s.phase !== "read" ? "" : "l" + (s.log.includes("COMMIT") ? last : last + 1);
    const y = i => 64 + i * 41, end = k => k[0] === "l" ? "p" + k.slice(1) : k;   // p0, p1, p2: hidden points at the left edge of the diary, where the arrows begin and end
    return { t: "graph", k: "desk", h: 180, mw: 440, alt: code ? `The balances on disk${log ? ", the server and the log" : " and the server"}` : `The wall board${log ? ", the helper and the diary" : " and the helper"}`,
      nodes: [{ k: "hb", x: 26, y: 22, pw: 32, pic: code ? "disk" : "sign", lab: "right", v: code ? "disk" : "wall board" }, who("Ann", 66), who("Bob", 112),
        { k: "sum", x: X - 36, y: 158, box: true, bw: 116, v: `${code ? "sum" : "together"}: ${total}`, cls: s.end ? (total === SUM ? "ok" : "bad") : total === SUM ? "" : "wait" },
        { k: "h", x: H, y: 98, lab: "top", pic: code ? "server" : s.down ? "runner" : s.at ? "worker" : "person", v: s.down ? (code ? "down" : "called away") : s.at ? (code ? "restarted" : "new helper") : code ? "server" : "helper", cls: s.down ? "bad" : "" }]
        .concat(log ? [{ k: "hd", x: 250, y: 22, pw: 32, pic: code ? "log" : "notebook", lab: "right", v: code ? "log" : "diary" }] : [],
          log ? (s.log.length ? s.log.map((x, i) => ({ k: "l" + i, x: 294, y: y(i), box: true, bw: 124, v: x === "COMMIT" ? (code ? "COMMIT" : "DONE") : `${x[0]} ${x[1]} → ${x[2]}`, cls: x === "COMMIT" ? "ok" : "l" + i === from || "l" + i === to ? "on" : "" })).concat(s.phase === "read" && !s.log.includes("COMMIT") ? [{ k: "no", x: 294, y: y(last + 1), box: true, bw: 124, v: code ? "no COMMIT" : "no DONE", cls: "dim" }] : []) : [{ k: "none", x: 294, y: y(0), box: true, bw: 124, v: code ? "empty" : "nothing written", cls: "dim" }]) : [], [0, 1, 2].map(i => ({ k: "p" + i, x: 232, y: y(i), hide: true }))),
      edges: [from && { a: end(from), b: "h", dir: true, cls: "on" }, to && { a: "h", b: end(to), dir: true, cls: "on" }].filter(Boolean) };
  };
  const LOG = R`def note(disk, log, name, change):
    new = disk[name] + change
    if new < 0:                    # the rule: never below 0
        raise ValueError("not enough")
    log.append((name, disk[name], new))
    return new

def transfer(disk, log, first, second):
    try:
        new = note(disk, log, *first)
        disk[first[0]] = new       # this one is saved early
        new = note(disk, log, *second)
        log.append("COMMIT")       # from here on it counts
        disk[second[0]] = new      # this one is saved late
    except ValueError:
        recover(disk, log)         # ROLLBACK

def recover(disk, log):
    if "COMMIT" in log:
        for name, old, new in log[:-1]:
            disk[name] = new       # redo
    else:
        for name, old, new in reversed(log):
            disk[name] = old       # undo
    log.clear()`, PLAIN = R`def transfer(disk, first, second):
    for name, change in (first, second):
        if disk[name] + change < 0:    # the rule: never below 0
            return
        disk[name] += change           # saved at once`;
  PLAY({
    id: "db.acid",
    name: { e: "What if you're called away in the middle?", c: "A crash during a transfer, and the log" },
    aim: { e: "See how a few notes save a job that stops in the middle.", c: "See how a log makes two changes happen together or not at all." },
    link: { e: "The two changes are one transaction. The diary is its log, and DONE is the COMMIT. After a crash, a database does what the new helper does: it reads the log.", c: "Every change goes into the log first, and COMMIT says that it counts. After a crash, the database reads the log and undoes or finishes the transaction." },
    story: ({ how }) => how === "log" ? { e: "A helper moves points from Ann to Bob on a club's wall board, but can be called away at any moment. That's why there is a diary.", c: "A transfer is two updates, and the server can crash after any write. Only <code>disk</code> and the write-ahead <code>log</code> survive." }
      : { e: "A helper moves points from Ann to Bob on a club's wall board, but can be called away at any moment. There is no diary.", c: "A transfer is two updates, and the server can crash after any write. Only the balances in <code>disk</code> survive." },
    task: ({ how }) => how === "log" ? { e: "Work out at each moment what the diary says, and what a new helper could do with it.", c: "Work out after each write what the log says, and what recovery could do with it." } : { e: "Work out what is on the board if the helper stops in the middle.", c: "Work out what is in <code>disk</code> if the server stops in the middle." },
    press: { e: "Press a line of the plan: the helper is called away right after it. Press it again, and nobody is.", c: "Press a write to crash right after it. Press it again for no crash." },
    watch: inp => ({
      undo: { e: "The diary, when a new helper comes. Is the word DONE in it?", c: "The <code>log</code> after the restart. Is <code>COMMIT</code> in it?" },
      redo: { e: "The diary, when a new helper comes. Is the word DONE in it?", c: "The <code>log</code> after the restart. Is <code>COMMIT</code> in it?" },
      fine: { e: "The wall board when DONE is written into the diary. Are both numbers right by then?", c: "The balances at the moment of <code>COMMIT</code>. Are both of them new by then?" },
      stop1: { e: "The diary, when the helper sees that Ann has too few points. Is anything in it?", c: "The <code>log</code>, when the rule stops the transfer. Is anything in it?" },
      stop2: { e: "Bob's number. Does it stay when the helper sees that Ann has too few points?", c: "Bob's balance. Does it stay when Ann's update breaks the rule?" },
    })[inp.how === "log" ? ends(inp) : ""] || { e: "The points that both have together. Are there as many at the end as at the start?", c: "The sum of the two balances. Is it the same at the end as at the start?" },
    got: inp => (inp.how === "log" ? {
      undo: { e: "Every change is noted in the diary first. So the next helper can take a half-finished move back, and the missing DONE says that they have to. That way, a move happens as a whole, or not at all.", c: "Each old value goes into the log before its balance changes, and there was no <code>COMMIT</code>. So <code>recover()</code> could undo everything: all of a transaction happens, or nothing. That's <b>atomicity</b>." },
      redo: { e: "Once DONE is in the diary, the move counts, even if the board isn't finished yet. Every new number is in the diary by then, so whoever comes next can finish the move.", c: "Once <code>COMMIT</code> is in the log, the transfer counts, even if a balance on disk is still old. After a crash, <code>recover()</code> writes the new values from the log. That's <b>durability</b>." },
      fine: { e: "Each number went into the diary before it changed on the board. Nobody needed those notes this time. But you can't know that in advance, so they are written every time.", c: "Each value went into the log before it went to <code>disk</code>, and <code>COMMIT</code> came before the last write. This time nobody needed the log. But you can't know that in advance, so it's always written." },
      stop1: { e: "A move that breaks a rule must not happen, not even half of it. This time the rule stopped it before anything was written, so nothing had to be taken back.", c: "A transfer that breaks a constraint must not leave anything behind. Here <code>note()</code> refused the first change already, so <code>recover()</code> found nothing to undo." },
      stop2: { e: "One half of the move broke a rule, so the other half had to go too. That was easy, because the diary had Bob's old number: a move happens as a whole, or not at all.", c: "Ann's update broke the rule, so Bob's had to go too. This <code>ROLLBACK</code> takes the old value from the log, as recovery does after a crash: all of a transaction happens, or nothing." },
    } : {
      half: { e: "The two changes belong together, but nothing on the board says so. If only one of them is made, the next helper sees two ordinary numbers, and can't put them right.", c: "The two updates belong together, but without a transaction the database doesn't know that. A crash between them leaves half a transfer, and nothing in <code>disk</code> shows it." },
      fine: { e: "It went well, because nobody was called away between the two changes. But a board alone can't tell anybody that they belong together, so nothing protected that moment.", c: "It went well, because no crash came between the two updates. But nothing protected that moment: without a transaction, the database doesn't know that they belong together." },
      stop1: { e: "The rule stopped the first change, so no half was left behind. That was luck: nothing says that the two changes belong together.", c: "The rule stopped the first update, so no half was left behind. That was luck: the database doesn't know that the two updates belong together." },
      stop2: { e: "The two changes belong together, but nothing says so. The rule stopped one of them, and the other one stayed: points out of nothing.", c: "The two updates belong together, but without a transaction the database doesn't know that. The rule stopped one, and the other one stayed: money out of nothing." },
    })[ends(inp)],
    quiz: ({ how }) => how === "log" ? { q: { e: "One helper is called away in the middle of a move, the next one in the middle of putting it right. Can a third one still do it?", c: "The server crashes, restarts, and crashes again in the middle of <code>recover()</code>. Can the next start still repair <code>disk</code>?" },
      opts: [{ e: "Yes, the diary still says all they need", c: "Yes, it starts again with the same log" }, { e: "No, nobody knows how far the last one got", c: "No, nobody knows how far it got" }, { e: "Only if the last one left a note about it", c: "Only if recover() logged its own progress" }], a: 0,
      why: { e: "The page is thrown away only at the end, so all the notes are still there. And a note says which number belongs on the board, not how much to add. So it does no harm to write it a second time.", c: "<code>log.clear()</code> comes last, so every record is still there. And a record holds the value itself, not a difference: writing it twice changes nothing. So it doesn't matter how far the first try got." } }
      : { q: { e: "The helper gets so quick that both numbers are changed within one second. Is the board alone safe now?", c: "Both updates now run within one millisecond. Is it safe now to leave out the transaction?" },
        opts: [{ e: "Yes, nobody is called away that fast", c: "Yes, no crash hits such a short gap" }, { e: "Yes, if Bob gets his points first", c: "Yes, if Bob's update runs first" }, { e: "No, it can still happen in between", c: "No, a crash can still hit that gap" }], a: 2,
        why: { e: "Being quick makes it rarer, not impossible. The more moves there are, the more likely it is that one of them is cut in half some day. And the board won't show it.", c: "A short gap makes it rarer, not impossible. With many transfers, one of them can still be cut in half, and nothing in the data shows it. An error in the second update leaves the same half." } },
    start: { how: "log", order: "take", amount: 80, crash: "n2" },
    turn: { inp: { how: "log", order: "give", amount: 50, crash: "w2" }, e: "50 points this time, Bob comes first, and the helper leaves at another moment. What now?", c: "50 this time, Bob's update comes first, and the crash is at another moment. What now?" },
    inputs: [
      { k: "how", n: { e: "The helper uses", c: "Run" }, t: "pick", opts: [["log", { e: "Board and diary", c: "In a transaction" }], ["plain", { e: "Only the board", c: "Without one" }]] },
      { k: "amount", n: { e: "Points to move", c: "amount" }, t: "range", min: 10, max: 150, step: 10 },
      { k: "order", n: { e: "Start with", c: "first" }, t: "pick", opts: [["take", { e: "Taking from Ann", c: "Ann -" }], ["give", { e: "Giving to Bob", c: "Bob +" }]] },
    ],
    fix(inp, k) { if (k === "how" && inp.how === "plain" && inp.crash && inp.crash[0] !== "w") inp.crash = "w1"; return inp; },
    tries: [
      { n: { e: "No diary", c: "No transaction" }, inp: { how: "plain", order: "take", amount: 80, crash: "w1" } },
      { n: { e: "Called away after the first note", c: "Crash after the first record" }, inp: { how: "log", order: "take", amount: 80, crash: "n1" } },
      { n: { e: "Ann has too few points", c: "Broken rule" }, inp: { how: "log", order: "take", amount: 150, crash: "" } },
      { n: { e: "Nobody is called away", c: "No crash" }, inp: { how: "log", order: "take", amount: 80, crash: "" } },
    ],
    random(r) { const how = r() < .7 ? "log" : "plain", K = how === "log" ? ["n1", "w1", "n2", "ok", "w2", ""] : ["w1", "w2", ""]; return { how, order: r() < .5 ? "take" : "give", amount: 10 * (1 + Math.floor(r() * 12)), crash: K[Math.floor(r() * K.length)] }; },
    hint: { e: "Press a line of the plan: the helper is called away right after it. Press it again, and nobody is.", c: "Press a write to crash right after it. Press it again for no crash." },
    code: ({ how }) => how === "log" ? LOG : PLAIN,
    run(inp, add) {
      const { L, a, b, stop } = ops(inp), log = inp.how === "log", s = { disk: { ...OLD }, log: [], done: [], now: null, told: false, down: false, phase: "", mark: "", end: false }, n = inp.amount;
      add(log ? [9] : [2], s, `${n} points should go from Ann to Bob. ${log ? "The board can't show that a move is only half finished, so this helper also keeps a diary." : "This helper has only the board, and changes one number after the other."}`, log ? `The transfer changes <code>disk</code> in two places. Neither may happen without the other: that's the A in ACID, <b>atomicity</b>.` : "Without <code>BEGIN</code>, most databases treat each update as a transaction of its own: it's saved as soon as it's done.");
      let down = false;
      for (const o of L) {
        const i = o.k === "ok" ? 0 : +o.k[1];
        if (stop && i === stop && (o.k[0] === "n" || !log)) {
          s.now = o.k; s.mark = "Ann"; s.phase = "stop";
          const half = i === 2;
          if (!log) { s.end = true; add([3, 4], s, half ? `Ann has only 100, so ${n} can't be taken from her. But Bob <b>already has his ${n}</b>: together they have ${s.disk.Ann + s.disk.Bob} points now instead of ${SUM}.` : `Ann has only 100, so taking ${n} isn't allowed, and the helper stops. Nothing was changed yet, but that's luck: if Bob's number came first, he would have his points already.`, half ? `The rule stops the second update, but the first is saved already. ${n} came from nothing.` : `The rule stops the first update, so nothing was changed. That's luck: if Bob's update came first, it would be saved already.`, half ? { q: { e: `Bob has his points already. Now ${n} should be taken from Ann, who has 100. What will happen?`, c: `Bob's update is saved. Now Ann's would make her balance ${100 - n}. What happens?` }, opts: [{ e: "Ann goes below zero", c: "It's saved as a negative number" }, { e: "Bob keeps his, and Ann loses nothing", c: "Only Ann's update is refused" }, { e: "Both changes are taken back", c: "Both updates are undone" }], a: 1, why: { e: "The rule only stops the change it's asked about. Nobody wrote down that Bob's belongs to it.", c: "Without a transaction, the database doesn't know that the two updates belong together." } } : null); return [s.disk.Ann, s.disk.Bob]; }
          add(i === 1 ? [10, 2, 3, 4, 15, 16] : [12, 2, 3, 4, 15, 16], s, `Stop: Ann has only 100, and nobody may go below zero. ${half ? "So the whole move is off, and Bob's part has to go as well." : "So the whole move is off before anything was written."}`, `The new balance would be ${100 - n}. A constraint like <code>CHECK (bal &gt;= 0)</code> refuses that, so the rule still holds: that's <b>consistency</b>. Many databases undo only this one update, so the code has to ask for a <code>ROLLBACK</code>.`);
          break;
        }
        s.now = o.k; s.done.push(o.k); s.mark = ""; const first = o.k === "n1", W = o.who;
        if (o.k[0] === "n") {
          s.log.push([W, o.old, o.now]);
          add(first ? [10, 2, 3, 5] : [12, 2, 3, 5], s, first ? `Before touching the board, the helper writes in the diary what ${W}'s number was and what it will be. The board itself is still unchanged.` : `The same for ${W}: old number and new number, into the diary. Both parts are noted now, but the last word is missing.`, first ? `The log comes <b>before</b> the change: that's why it's called a write-ahead log. The old value makes undo possible, the new one redo.` : `<code>${W}</code> is logged with its old and new value. Without <code>COMMIT</code>, the transaction still doesn't count.`,
            first ? { q: { e: `The first line goes into the diary. Why does ${W}'s old number belong in it too?`, c: `The log record gets the new value. Why ${W}'s old value as well?` }, opts: [{ e: "To check the adding up later", c: "To check the arithmetic" }, { e: `So that ${W} can see it was fair`, c: "To show the client what changed" }, { e: "It will soon be wiped off the board", c: "It will soon be overwritten in disk" }], a: 2, why: { e: "Once the board has the new number, the old one stands nowhere else. Without it, nobody could take the move back.", c: "After the write to disk, the log is the only place that still has it. Without it, undo is impossible." } } : null);
        } else if (o.k === "ok") {
          s.log.push("COMMIT"); s.told = true;
          add([13], s, `One word, DONE, and the move <b>counts</b>. ${b[0]}'s number on the board is still the old one, but the helper can already tell both that it's settled.`, `One small write decides everything. Once <code>COMMIT</code> is safely in the log, the client is told "done", though <code>disk</code> isn't complete yet.`, { q: { e: "When can the helper safely tell Ann and Bob that it's settled?", c: "When may the client be told that the transfer is done?" }, opts: [{ e: "When DONE is in the diary", c: "When COMMIT is in the log" }, { e: "Only when both numbers are on the board", c: "Only when both balances are on disk" }, { e: "After the first note", c: "After the first log record" }], a: 0, why: { e: "From then on, anyone who reads the diary can finish the job. The board can wait.", c: "From then on, recovery can redo the rest. So a database only has to flush the log before it answers." } });
        } else {
          s.disk[W] += o.by; s.mark = W; const early = o.k === "w1", half = s.disk.Ann + s.disk.Bob; if (!log && !early) s.told = true;
          add(log ? [early ? 11 : 14] : early ? [3, 5] : [2, 3, 5], s, early ? `${W}'s number changes. For a moment the board is <b>wrong</b>: together it's ${half}, not ${SUM}.` : log ? `Now ${W}'s number follows on the board. Together it's ${SUM} again.` : `${W}'s number changes too. Together it's ${SUM} again. It went well, but only because nobody had to leave in between.`,
            early ? `<code>disk["${W}"]</code> is ${o.now} now, and the balances add up to ${half}. ${log ? "Real databases may also write a changed page to disk before the commit." : "This is saved, whatever happens next."}` : log ? `<code>disk["${W}"]</code> is written after the commit. That's allowed, because the log already has its new value.` : `Both updates are saved. Nothing in this code protected the moment between them.`);
        }
        if (o.k === inp.crash) { down = true; break; }
      }
      s.now = null; s.mark = "";
      if (down) {
        const total = s.disk.Ann + s.disk.Bob, full = s.log.includes("COMMIT"); s.down = true; s.phase = "crash"; s.at = inp.crash;
        add(null, s, `Someone shouts, the helper drops the pen and is gone. ${log ? "A new helper comes, sees the board and the diary, and knows nothing else." : "A new helper comes and sees only the board."}`, `The server crashes. Memory is empty, and the program that was running is gone. Only ${log ? "<code>disk</code> and <code>log</code> are" : "<code>disk</code> is"} still there.`);
        s.down = false;
        if (!log) {
          s.end = true; const lost = total !== SUM, half = `Ann ${s.disk.Ann}, Bob ${s.disk.Bob}`;
          add(null, s, lost ? `Together it's ${total} now, not ${SUM}. ${total < SUM ? `${n} points have vanished` : `${n} points came from nothing`}, and nothing on the board says so. With a note made first, the new helper could take the move back.` : "The move was complete before the helper left, so all is well. One moment earlier, half of it would have been missing.", lost ? `${total < SUM ? `${n} is gone for good` : `${n} was created from nothing`}. With <code>BEGIN</code> and <code>COMMIT</code> around the two updates, this can't happen.` : "Both updates were saved before the crash. Crash one write earlier, and it's different.",
            lost ? { q: { e: `The new helper reads: ${half}. Can they put it right?`, c: `After the restart, disk says: ${half}. Can the database repair it?` }, opts: [{ e: "Yes, they can see what's missing", c: "Yes, it can see what's missing" }, { e: "No, nothing shows that a move was going on", c: "No, nothing shows that a transfer was running" }, { e: "Yes, by doing the move again", c: "Yes, by running the transfer again" }], a: 1, why: { e: "Those are two ordinary numbers. Doing the whole move again doesn't help either: the total would still be wrong.", c: "The balances look perfectly valid. Running the whole transfer again doesn't help either: the sum would still be wrong." } } : null);
          return [s.disk.Ann, s.disk.Bob];
        }
        s.phase = "read";
        add([19], s, full ? "The diary ends with DONE. So the move counts, and Ann and Bob may already have heard it. The new helper has to <b>finish it</b>." : "There is no DONE in the diary. So the move <b>never counted</b>, and nobody was told that it did. The new helper takes everything back.", full ? `<code>"COMMIT" in log</code> is true. The client may have been told "done", so the change must survive: that's <b>durability</b>.` : `<code>"COMMIT" in log</code> is false, so this transaction never happened. Whatever it left in <code>disk</code> has to go.`,
          { q: { e: `The diary ${full ? "ends with DONE" : s.log.length > 1 ? "has both notes, but no DONE" : "has one note and no DONE"}. What should the new helper do?`, c: `The log has ${s.log.length === 1 ? "one record" : `${full ? 2 : s.log.length} records`} and ${full ? "a COMMIT" : "no COMMIT"}. What should recovery do?` }, opts: [{ e: "Finish the move", c: "Redo: write the new values" }, { e: "Take the move back", c: "Undo: write the old values" }, inp.crash === "n1" ? { e: "Write DONE, so that it counts", c: "Add the COMMIT that is missing" } : inp.crash === "w2" ? { e: "Do the whole move once more", c: "Run the whole transfer again" } : { e: "Leave the board as it is", c: "Keep disk as it is" }], a: full ? 0 : 1, why: full ? { e: "DONE is a promise. Every new number is in the diary, so finishing is easy.", c: "After COMMIT the client counts on it. The log holds every new value, so redo is always possible." } : { e: "Without DONE it's never sure that every part was noted. Taking back always works, because the old numbers are there.", c: "Recovery can't know if more changes were still to come. The old values are all there, so undo is always possible." } });
      }
      if (down || s.phase === "stop") {
        const full = s.log.includes("COMMIT"), T = s.log.filter(x => x !== "COMMIT"), Q = full ? T : T.slice().reverse(); let l0 = down ? [] : [19];
        for (const [w, old, now] of Q) {
          const to = full ? now : old, same = s.disk[w] === to; s.disk[w] = to; s.mark = w; s.phase = full ? "redo" : "undo";
          add(l0.concat(full ? [20, 21] : [23, 24]), s, same ? `${w} gets the ${full ? "new" : "old"} number from the diary, ${to}. It was already there, so writing it again does no harm.` : `The diary says ${w}'s ${full ? "new" : "old"} number: ${to}. ${full ? "It goes on the board now." : "It goes back on the board."}`, same ? `<code>disk["${w}"]</code> is ${to} already. Recovery doesn't check that: writing the same value twice changes nothing.` : `${full ? "Redo" : "Undo"}: <code>disk["${w}"]</code> becomes its <code>${full ? "new" : "old"}</code> value, ${to}.`);
          l0 = [];
        }
        s.mark = ""; s.log = []; s.phase = "end"; s.end = true; s.how = full ? "redo" : T.length ? "undo" : "none";
        add(l0.concat([25]), s, T.length ? `${full ? "The whole move happened." : "It's as if the move never began."} Together it's ${SUM}, and the diary page can go. ${!down ? "Without the diary, Bob would have kept his points." : full ? "Ann and Bob were told the truth." : "No half of it is left anywhere."}` : `Nothing was written yet, so there is nothing to take back. Together it's still ${SUM}. If Bob's number came first, it would have to go back now.`, `${full ? "All of it happened" : "None of it happened"}, and the balances add up to ${SUM}. ${!down ? (T.length ? "Without a transaction, Bob's update would have stayed." : "If Bob's update came first, it would have to be undone now.") : full ? "The client was told the truth." : "No half of it is left anywhere."}`);
      } else { s.end = true; s.phase = "fine"; add(null, s, `Nobody was called away, and all is well. ${log ? "The notes weren't needed this time, but nobody knew that before." : "But nothing would have helped if somebody had been."}`, `No crash, so ${log ? "nobody needs the log this time" : "it worked"}. But nobody could know that before.`); }
      return [s.disk.Ann, s.disk.Bob];
    },
    draw(s, { inp, code }) {
      const { L } = ops(inp), log = inp.how === "log", total = s.disk.Ann + s.disk.Bob, end = s.end && total !== SUM;
      const nm = o => o.k === "ok" ? (code ? "log: COMMIT" : "Diary: DONE") : o.k[0] === "n" ? `${code ? "log" : "Diary"}: ${o.who} ${o.old} → ${o.now}` : code ? `disk: ${o.who} ${plus(o.by)}` : `Board: ${o.who} ${sg(o.by)}`;
      const bar = w => ({ k: w, n: w, v: s.disk[w], cls: s.mark === w ? (s.phase === "stop" ? "bad" : "on") : "" });
      return [
        { t: "lines", can: code ? "Press a write to crash after it" : "Press a line of the plan", cap: code ? "The writes" : "The plan", items: L.flatMap((o, i) => { const cut = inp.crash === o.k, over = s.down || s.end || s.phase; return [{ k: o.k, v: `${i + 1} ${nm(o)}`, pic: code ? (o.k[0] === "w" ? "disk" : "log") : o.k[0] === "w" ? "sign" : "notebook", tap: o.k, lbl: `${nm(o)}: ${cut ? "don't stop here" : code ? "crash right after this" : "called away right after this"}`, cls: s.now === o.k ? (s.phase === "stop" ? "bad" : "on") : s.done.includes(o.k) ? "seen" : over ? "dim" : "" }]
          .concat(cut ? [{ k: "cut", v: code ? "crash" : "called away", pic: code ? "plug" : "runner", cls: s.down ? "bad" : s.at ? "seen" : over ? "dim" : "wait" }] : []); }) },
        desk(s, inp, code),
        { t: "bars", half: true, more: true, cap: code ? "disk" : "The wall board", max: 270, items: [bar("Ann"), bar("Bob"), { k: "sum", n: "Together", v: total, cls: end ? "bad" : s.end ? "ok" : "" }] },
        { t: "vars", half: true, more: true, items: [[code ? "server" : "Helper", s.down ? (code ? "down" : "gone") : s.phase === "fine" || !s.at ? (code ? "running" : "first one") : code ? "restarted" : "a new one", s.down ? "bad" : ""], [code ? "client told \"done\"" : "Told \"it's settled\"", s.told ? "yes" : "no", s.told ? "ok" : ""]] },
      ];
    },
    tap(k, s, inp) { inp.crash = inp.crash === k ? "" : k; return { inp }; },
    goals: [
      { n: { e: "Make points out of nothing, using only the board", c: "Without a transaction, create money from nothing" }, hint: { e: "Who has to come first, so that there are too many points for a moment?", c: "Which update has to come first, so that the sum is too high for a moment?" }, how: { e: "Bob gets his 80 first, and the helper is called away right then. Ann still has all of hers, so together it's 200 instead of 120.", c: "Bob's update is saved first, and then the server crashes. Ann still has all of hers, so the sum is 200 instead of 120." }, ok: x => x.end && x.inp.how === "plain" && x.result[0] + x.result[1] > SUM, by: { inp: { how: "plain", order: "give", amount: 80, crash: "w1" } } },
      { n: { e: "Leave when the board is still wrong, but the new helper must finish the move", c: "Crash so that recovery has to redo a balance that isn't on disk yet" }, hint: { e: "From which word on does the move count, although the board isn't finished yet?", c: "From which record on does the transfer count, although disk isn't complete yet?" }, how: { e: "The helper leaves right after writing DONE. Bob's number on the board is still old, but the move counts. His new number is in the diary, so it can be finished.", c: "The crash comes right after COMMIT. Bob's balance on disk is still old, but the transfer counts. The log has the new value, so recovery can write it." }, ok: x => x.end && x.inp.how === "log" && x.s.how === "redo" && x.inp.crash === "ok", by: { inp: { how: "log", order: "take", amount: 80, crash: "ok" } } },
      { n: { e: "Without anyone leaving, make a move that has to take back what Bob already got", c: "Without a crash, get a ROLLBACK that undoes Bob's credit" }, hint: { e: "Ann has 100 points. What if the move needs more, and Bob's part comes first?", c: "Ann has 100. What if the transfer needs more, and Bob's update comes first?" }, how: { e: "Bob gets his 150 first. Then it's Ann's turn, but she has only 100, and the rule says stop. So Bob goes back to the old number in the diary, 20.", c: "Bob's credit of 150 is written first. Then Ann's update breaks the rule, because she has only 100. So ROLLBACK writes Bob's old value back, 20." }, ok: x => x.end && x.inp.how === "log" && !x.s.at && x.s.how === "undo", by: { inp: { how: "log", order: "give", amount: 150, crash: "" } } },
    ],
    think: ["Ask of every pair of steps: <b>what if it stops right here?</b> If the answer hurts, the two belong in one transaction.", "Write down what you're going to do <b>before</b> you do it. One small last word then decides if it counts.", "What can't be taken back, like a sent email or a charged card, doesn't belong inside a transaction."],
    life: ["Relational databases such as PostgreSQL, MySQL (InnoDB) and SQLite keep a log or journal for crash recovery.", "Many file systems keep a journal, so a power cut in the middle of a change doesn't damage the list of files and folders.", "In Python, <code>with con:</code> on a sqlite3 connection commits on success and rolls back on an exception."],
    map: [["The numbers on the board", "The data on disk"], ["The diary", "The write-ahead log (WAL)"], ["DONE", "<code>COMMIT</code>"], ["Taking it back, or finishing it", "Undo and redo"], ["All of it or none of it", "Atomicity"], ["Nobody goes below zero", "Consistency: rules hold"], ["Once settled, it stays settled", "Durability"]],
    limit: "This is a small model with one move at a time. Real databases run many transactions at once and must hide half-done work from the others: that's the I in ACID, isolation, with a lesson of its own. They also differ in how they undo: PostgreSQL keeps old row versions instead.",
    pre: `class Crash(Exception): pass
class Count:
    left = 0
    def hit(self):
        Count.left -= 1
        if Count.left == 0: raise Crash()
class Disk(dict, Count):
    def __setitem__(self, k, v):
        dict.__setitem__(self, k, v)
        self.hit()
class Log(list, Count):
    def append(self, x):
        list.append(self, x)
        self.hit()`,
    py: inp => { const { L, a, b } = ops(inp), log = inp.how === "log", at = L.findIndex(o => o.k === inp.crash) + 1; return `Count.left = ${at}
disk, log = Disk(Ann=100, Bob=20), Log()
try:
    transfer(disk, ${log ? "log, " : ""}${JSON.stringify(a).replace("[", "(").replace("]", ")")}, ${JSON.stringify(b).replace("[", "(").replace("]", ")")})
except Crash:
    ${log ? "recover(disk, log)" : "pass"}
RESULT = [disk["Ann"], disk["Bob"]]`; },
  });
})();
}
// ==== db.nosql ====
// The same notes and people, put away in four ways. Each question is really looked up, and every box that has to be opened is counted.
(() => {
  const KIDS = ["Ana", "Cho", "Dev", "Ben", "Eli"], TENTS = ["Fox", "Owl"], LIKES = { Ana: "chess", Ben: "football", Cho: "drums", Dev: "baking", Eli: "maps" };
  const NOTES = [[1, "Fox", "Ana"], [2, "Owl", "Ben"], [3, "Fox", "Cho"], [4, "Owl", "Eli"], [5, "Fox", "Ana"], [6, "Fox", "Dev"]].map(([nr, tent, kid]) => ({ nr, tent, kid }));
  const KNOWS = [["Ana", "Ben"], ["Ana", "Cho"], ["Ben", "Dev"], ["Cho", "Eli"]], friends = k => KNOWS.filter(p => p.includes(k)).map(p => p[0] === k ? p[1] : p[0]);
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], W = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], num = n => W[n] || String(n), cap = t => t[0].toUpperCase() + t.slice(1), quo = L => L.map(x => `"${x}"`).join(", ");
  const STORES = { kv: { e: "Lockers", c: "Key-value", box: "locker", eg: "Redis" }, doc: { e: "Folders", c: "Document", box: "folder", eg: "MongoDB" }, wide: { e: "Drawers", c: "Wide-column", box: "drawer", eg: "Cassandra" }, graph: { e: "Wall", c: "Graph", box: "card", eg: "Neo4j" } }, ORDER = Object.keys(STORES), PIC = { kv: "lock", doc: "folder", wide: "drawers", graph: "graph" }, QS = ["about", "number", "newest", "friends"];
  // one entry for every time you have to ask: what is opened (o), what was useful in it (u), what the app sends (cmd)
  function plan(store, q, { kid, tent, nr }) {
    const all = NOTES.map(n => "n" + n.nr), n = NOTES.find(x => x.nr === nr), her = NOTES.filter(x => x.kid === kid), inT = NOTES.filter(x => x.tent === tent), top = inT.slice(-2).reverse(), K = KIDS.map(k => "k" + k), T = TENTS.map(t => "t" + t), near = friends(kid), far = [...new Set(near.flatMap(friends))].filter(x => x !== kid && !near.includes(x)), ks = L => L.map(x => "k" + x), ns = L => L.map(x => "n" + x.nr);
    const r = (o, u, ...cmd) => ({ o, u, cmd }), many = NOTES.map(x => "note:" + x.nr).join(" ");
    if (q === "about") return { kv: [r(["k" + kid, ...all], ["k" + kid, ...ns(her)], `MGET kid:${kid} ${many}`)], doc: [r(["k" + kid], ["k" + kid], `db.kids.find({ _id: "${kid}" })`)], wide: [r(["k" + kid], ["k" + kid], `SELECT * FROM kids WHERE name = '${kid}';`), r(T, T.filter(t => her.some(x => "t" + x.tent === t)), "SELECT * FROM notes_by_tent", `WHERE kid = '${kid}' ALLOW FILTERING;`)], graph: [r(["k" + kid, ...ns(her)], ["k" + kid, ...ns(her)], `MATCH (k:Kid {name: "${kid}"})-[:WROTE]->(n:Note)`, "RETURN k, n")] }[store];
    if (q === "number") return { kv: [r(["n" + nr], ["n" + nr], `GET note:${nr}`)], doc: [r(K, ["k" + n.kid], `db.kids.find({ "notes.nr": ${nr} })`)], wide: [r(T, ["t" + n.tent], "SELECT * FROM notes_by_tent", `WHERE nr = ${nr} ALLOW FILTERING;`)], graph: [r(["n" + nr], ["n" + nr], `MATCH (n:Note {nr: ${nr}}) RETURN n`)] }[store];
    if (q === "newest") return { kv: [r(all, ns(top), `MGET ${many}`)], doc: [r(K, [...new Set(ks(top.map(x => x.kid)))], `db.kids.find({ "notes.tent": "${tent}" })`)], wide: [r(["t" + tent], ["t" + tent], "SELECT * FROM notes_by_tent", `WHERE tent = '${tent}' LIMIT 2;`)], graph: [r(["t" + tent, ...ns(inT)], ["t" + tent, ...ns(top)], `MATCH (:Tent {name: "${tent}"})<-[:IN]-(n:Note)`, "RETURN n ORDER BY n.nr DESC LIMIT 2")] }[store];
    const hops = [[kid], near, far].map(ks), one = { kv: L => "MGET " + L.map(k => "kid:" + k).join(" "), doc: L => `db.kids.find({ _id: { $in: [${quo(L)}] } })`, wide: L => `SELECT * FROM kids WHERE name IN (${L.map(k => `'${k}'`).join(", ")});` }[store];
    return store === "graph" ? [r(hops.flat(), hops.flat(), `MATCH (:Kid {name: "${kid}"})-[:KNOWS*2]-(far:Kid)`, "RETURN far.name, far.likes")] : [[kid], near, far].map(L => r(ks(L), ks(L), one(L)));
  }
  const cost = P => [P.length, P.reduce((a, r) => a + r.o.length, 0)], work = P => { const [a, b] = cost(P); return a + b; };
  // among the copies we keep, take the one that costs least; the least of all four is the mark to reach
  const pick = (inp, q) => inp.keep.slice().sort((a, b) => work(plan(a, q, inp)) - work(plan(b, q, inp)) || ORDER.indexOf(a) - ORDER.indexOf(b))[0], best = (inp, q) => Math.min(...ORDER.map(s => work(plan(s, q, inp))));
  const ask = (q, { kid, tent, nr }) => ({ about: { e: `All about ${kid}, and ${kid}'s notes`, c: `${kid} + notes` }, number: { e: `Note number ${nr}`, c: `note ${nr}` }, newest: { e: `The 2 newest notes in tent ${tent}`, c: `newest 2 in ${tent}` }, friends: { e: `What friends of ${kid}'s friends like`, c: `${kid}: friends of friends` } }[q]);
  // what is said each time somebody asks: one entry for each entry of plan()
  const asks = (st, q, inp) => { const L = plan(st, q, inp).map(r => r.o.map(k => k.slice(1))), do_ = l => l.length > 1 ? "do" : "does", first = { about: { e: `Tell me all about ${inp.kid}, with the notes.`, c: `All about ${inp.kid}, with the notes` }, number: { e: `Note number ${inp.nr}, please.`, c: `Note number ${inp.nr}` }, newest: { e: `The 2 newest notes in tent ${inp.tent}, please.`, c: `The 2 newest notes in tent ${inp.tent}` }, friends: { e: `What do the friends of ${inp.kid}'s friends like?`, c: `What the friends of ${inp.kid}'s friends like` } }[q];
    return L.map((l, i) => !i ? first : q === "about" ? { e: `And which notes are from ${inp.kid}?`, c: `Request 2: the notes by ${inp.kid}` } : i === 1 ? { e: `Who are the friends of ${and(l)}?`, c: `Request 2: ${and(l)}` } : { e: `And what ${do_(l)} ${and(l)} like?`, c: `Request 3: ${and(l)}` }); };
  const lay = inp => { const code = [], at = {}; for (const q of QS) { const s = pick(inp, q); code.push(`-- ${ask(q, inp).c} (${STORES[s].eg})`); at[q] = plan(s, q, inp).map(r => { const from = code.length + 1; code.push(...r.cmd); return r.cmd.map((_, i) => from + i); }); } return { code: code.join("\n"), at }; };
  const WHY = {
    kv: { about: ["The notes are in closed lockers with only a number on the door. So every one of them has to be opened to see who wrote it.", "The value is opaque: the store can't search in it. So the app fetches every note and filters them itself."], number: ["The number is on the door, so the helper goes straight to that locker. Nothing is faster than this.", "The key is all you need: one <code>GET</code>, one value. Sessions and caches work like this."], newest: ["The doors have numbers, but they don't say which tent. So the helper takes out all six notes, and you need only two of them.", "No key says which tent a note belongs to, so the app fetches all of them. A list per tent would have to be planned earlier."] },
    doc: { about: ["Everything about one child is in one folder, likes and notes together. The helper opens it once and is done.", "What is read together is <b>embedded</b> in one document. One read by <code>_id</code> brings it all."], number: ["The folders have names on them, not note numbers. So the helper opens one after the other, and with bad luck the right one comes last.", "The notes sit inside the documents of their writers. Without an extra index on <code>notes.nr</code>, all documents are scanned."], newest: ["The notes of one tent are spread over the folders of whoever wrote them. So all the folders are opened.", "The documents are built around kids, and this query is about tents. Without another index, it scans everything."] },
    wide: { about: ["", ""], number: ["A drawer has a tent on it, not a number. So the helper searches one after the other, and with bad luck the right one comes last.", "<code>nr</code> alone isn't the partition key. Without an index, Cassandra refuses such a query unless you add <code>ALLOW FILTERING</code>, and then it reads every partition."], newest: ["One drawer per tent, with the newest note in front. Open it, take the first two, close it.", "<code>tent</code> is the partition key, so it finds the right partition. <code>nr</code> is the clustering key: it keeps the newest first. The messages of a chat are often kept like this."] },
    graph: { about: ["The strings lead from the child to each note. That works well, but every note is a card of its own to look at.", "The notes are nodes of their own, so each one is another read. One document would hold them all."], number: ["The helper can start at any card on the wall, and here one card is enough.", "With an index on <code>nr</code>, one node is found at once. But you don't need a graph for this."], newest: ["The strings lead to every note of that tent. All of them are looked at, and the two newest are used.", "It follows every <code>IN</code> edge of the tent, then sorts. Nothing here is kept in order for you."], friends: ["You ask once, and the helper follows the strings from card to card. With three or four steps between friends it would still be one question.", "One query walks the edges: <code>KNOWS*2</code> means two steps. A longer chain changes only that number."] },
  };
  const story = (st, q, i, inp, P) => {
    if (q === "friends" && st !== "graph") { const f = friends(inp.kid), b = STORES[st].box, L = P[i].o.map(k => k.slice(1)); const next = i === 1 ? P[2].o.map(k => k.slice(1)) : [], many = f.length > 1; return i === 0 ? [`${inp.kid}'s ${b} gives you only ${many ? "the names of friends" : "the name of one friend"}: ${and(f)}. It doesn't say who ${many ? "their" : f[0] + "'s"} friends are, so you have to ask again.`, `Of the friends, the result holds only the ${many ? "names" : "name"}: ${and(f)}. ${{ kv: "The store can't follow a name", doc: "<code>find</code> doesn't join", wide: "CQL has no join" }[st]}, so your app sends the next query itself.`] : i === 1 ? [`${many ? `The ${b}s of ${and(f)} give` : `${f[0]}'s ${b} gives`} you ${next.length > 1 ? num(next.length) + " new names" : "one new name"}: ${and(next)}. What ${next.length > 1 ? `they like is in their own ${b}s` : `${next[0]} likes is in ${next[0]}'s own ${b}`}, so you have to ask once more.`, `The second round gives the next names. Each step along the friendships is one more trip over the network.`] : [`At last: ${and(L.map(k => `${k} likes ${LIKES[k]}`))}. You had to ask three times, because each answer only told you the next question.`, `Three rounds for two steps: your code does the join. ${st === "doc" ? "MongoDB can also do it on the server, with <code>$lookup</code> in an aggregation." : "The store itself can't do one."}`]; }
    if (st === "wide" && q === "about") return i === 0 ? [`There is a small drawer for each child as well, with what they like. But the notes aren't in it.`, `The <code>kids</code> table has one partition per child, without the notes: they live in another table.`] : [`The notes are sorted by tent, not by writer. So you ask again, and every tent's drawer is searched.`, `<code>notes_by_tent</code> can't be searched by <code>kid</code> without reading every partition. A third table, notes by kid, would fix that.`];
    return WHY[st][q];
  };
  PLAY({
    id: "db.nosql",
    name: { e: "How would you put these notes away?", c: "One set of data, four kinds of NoSQL store" },
    aim: { e: "See why the questions decide how you should keep things.", c: "See why the queries decide which kind of store you should use." },
    link: { e: "The helper is a program, and the four ways are four kinds of NoSQL store. Each one is quick for certain questions, so you begin with the questions.", c: "Each store finds data by its own keys. Queries that use those keys read little, and all others read a lot. So you list the queries first." },
    story: { e: "At a summer camp, a helper keeps the children's notes and finds them again. There are four ways to put them away.", c: "The same data in a key-value, document, wide-column and graph store. Each item that a query has to read is counted." },
    task: ({ keep }) => ({ e: `Work out ${keep.length > 1 ? "which copy" : keep[0] === "graph" ? "how many cards" : "how many " + STORES[keep[0]].box + "s"} each question needs, and which questions are quick.`, c: `Work out ${keep.length > 1 ? "which store serves each query" : "how much each query reads"}, and which queries are served well.` }),
    press: { e: "At the start or end, press a way to add or remove it. In between, press a child, tent or note to ask about it.", c: "At the start or end, press a store to add or remove it. In between, press a kid, tent or note to query it." },
    watch: ({ keep }) => keep.length > 1 ? { e: "Which copy each question goes to, and how much the helper has to open there.", c: "Which copy each query goes to, and how much of it has to be read." }
      : keep[0] === "graph" ? { e: "How many cards the helper looks at for each question, and how many of them for nothing.", c: "How many nodes each query reads, and how many of them it doesn't need." }
      : { e: `How many ${STORES[keep[0]].box}s the helper opens for each question, and how many of them for nothing.`, c: `How many ${{ kv: "values", doc: "documents", wide: "partitions" }[keep[0]]} each query reads, and how many of them it doesn't need.` },
    got: { e: "Each way of keeping things makes some questions quick and others slow. So list the questions first. Then choose the way that fits, or keep a second copy for a question that it answers badly.", c: "A store is fast for the queries its keys and its layout were made for, and slow for the rest. So in NoSQL you list the queries first. Then you design for them, often with one copy of the data per query." },
    quiz: { q: { e: "A theatre looks after 300 coats. All evening, guests come back with a numbered ticket. Once a year, somebody asks for all red coats. How do you hang them up?", c: "An app reads a basket by user id all day long. Once a month, somebody wants every basket with a laptop in it. What should the key be?" },
      opts: [{ e: "All coats of one colour together", c: "The product" }, { e: "In the order of the numbers", c: "The user id" }, { e: "It makes no difference", c: "A random number, to spread the load" }], a: 1,
      why: { e: "The question that comes all evening decides: with the number, you go straight to the coat. For the red ones you look at all 300, but only once a year.", c: "The query that runs all day decides: with the user id, each read goes to one key. Once a month you can read everything, or keep a second copy by product." } },
    start: { keep: ["doc"], kid: "Ana", nr: 3, tent: "Fox" },
    turn: { inp: { keep: ["wide"], kid: "Ben", nr: 2, tent: "Owl" }, e: "Now everything is in drawers, one for each tent. Which questions are quick this time?", c: "Now all data is in a wide-column store. Which of the four queries does it serve well?" },
    second: ["Databases", "data"],
    inputs: [
      { k: "kid", n: { e: "Ask about", c: "kid" }, t: "pick", opts: KIDS.slice().sort().map(k => [k, k]) },
      { k: "tent", n: { e: "Tent", c: "tent" }, t: "pick", opts: TENTS.map(k => [k, k]) },
      { k: "nr", n: { e: "Note number", c: "nr" }, t: "range", min: 1, max: 6 },
    ],
    check: ({ keep }) => keep.length ? "" : "Keep at least one: press one of the four.",
    tries: [
      { n: { e: "Only lockers", c: "Only key-value" }, inp: { keep: ["kv"], kid: "Ana", nr: 3, tent: "Fox" } },
      { n: { e: "Lockers and folders", c: "Key-value and document" }, inp: { keep: ["kv", "doc"], kid: "Ana", nr: 3, tent: "Fox" } },
    ],
    random(r) { const n = k => Math.floor(r() * k), K = ORDER.filter(() => r() < .4); return { keep: K.length ? K : [ORDER[n(4)]], kid: KIDS[n(5)], nr: 1 + n(6), tent: TENTS[n(2)] }; },
    hint: { e: "Press one of the four ways to add it or take it away. If you keep several, each question goes to the one that suits it best.", c: "Press a store to add or remove it. With several, each query goes to the cheapest copy." },
    lang: "text", pane: "What the app sends",
    code: inp => lay(inp).code,
    run(inp, add) {
      const { at } = lay(inp), s = { q: "", store: "", open: {}, i: 0, rows: [], end: false }, one = inp.keep.length === 1, names = v => and(inp.keep.map(k => v ? STORES[k].c.toLowerCase() : k === "graph" ? "on a wall with strings" : "in " + STORES[k].e.toLowerCase()));
      s.store = inp.keep[0];
      add(null, s, `Everything is kept ${names()}. ${one ? "Now you ask the helper for four things, one after the other." : `So every note is written ${num(inp.keep.length)} times, and each question goes to the copy that suits it best.`}`, one ? `You use a ${names(1)} store. All four queries have to be answered from it.` : `You use ${num(inp.keep.length)} stores: ${names(1)}. So each new note is written ${num(inp.keep.length)} times. In return, each query can use the copy that fits.`);
      for (const q of QS) {
        const st = pick(inp, q), P = plan(st, q, inp), S = STORES[st], total = cost(P), Q = ask(q, inp).e, total1 = { kv: 6, doc: 5, wide: 7, graph: 13 }[st];
        let question = null;
        if (q === "number") { const o = [...new Set([1, 2, total[1], total1])].sort((a, b) => a - b).slice(0, 4); question = { q: { e: `Next: "${Q}". At worst, how many ${S.box}s ${st === "graph" ? "must you look at" : "must be opened"}?`, c: `Next: note ${inp.nr} by its number. How many ${{ kv: "values", doc: "documents", wide: "partitions", graph: "nodes" }[st]} are read?` }, opts: o.map(String), a: o.indexOf(total[1]), why: total[1] === 1 ? { e: "The number itself leads to the right place. That's why it takes only one.", c: "The number is what this store looks things up by. So one read is enough." } : { e: `What's written on the outside of a ${S.box} is not a note number. So the helper can't know where to look, and the right one may come last.`, c: `The store isn't organised by note number, and it can't know that only one note has number ${inp.nr}. So it looks at everything.` } }; }
        if (q === "friends") question = { q: { e: `Next: "${Q}". How often do you have to go and ask?`, c: "Next: what friends of friends like. How many requests, one after another?" }, opts: ["1", "2", "3"], a: P.length - 1, why: st === "graph" ? { e: "The strings are part of the wall, so the helper can follow them without coming back to you.", c: "The edges are stored, so the database can follow them itself, inside one query." } : { e: "First the child, then the friends, then their friends. Each answer only tells you what to ask next.", c: "Each response holds the keys for the next request, so they can't be sent at the same time." } };
        P.forEach((r, i) => {
          s.q = q; s.store = st; s.i = i + 1; s.last = i === P.length - 1; const old = Object.keys(i ? s.open : {}); s.open = i ? s.open : {}; old.forEach(k => { if (s.open[k] === "on") s.open[k] = "ok"; });
          r.o.forEach(k => { s.open[k] = r.u.includes(k) ? "ok" : "bad"; });
          if (s.last) s.rows.push([q, st, total[0], total[1]]);
          const [e, c] = story(st, q, i, inp, P); add(at[q][i], s, e, c, i ? null : question);
        });
      }
      const slow = QS.filter(q => work(plan(pick(inp, q), q, inp)) > best(inp, q)), n = slow.length, K = inp.keep.length;
      s.end = true; s.q = "";
      add(null, s, n ? `${n === 4 ? "Every question" : cap(num(n)) + (n === 1 ? " question" : " questions")} took more than needed. ${one ? "No single way is good at everything." : "These copies don't cover it all yet."}` : K > 3 ? "Every question is as quick as it can be. But each note is written four times, and that's once more than needed." : "Every question is as quick as it can be. The price: each new note is written three times, and all copies have to stay the same.",
        n ? `${cap(num(n))} of the four access patterns ${n === 1 ? "isn't" : "aren't"} served well. In NoSQL you design for the queries, and often keep a <b>copy</b> for each one.` : K > 3 ? "All four access patterns are served well, with four copies. One of them isn't needed." : "All four access patterns are served well, with three copies. That's the trade: fast reads for duplicated data and more writes.",
        { q: { e: "A new question comes up every week, and nobody knows the next one. What does that mean for your choice?", c: "The queries keep changing and nobody knows the next one. What follows?" }, opts: [{ e: "Folders are always a safe choice", c: "A document store is always safe" }, { e: "It's hard to choose any of them well", c: "A relational database may suit better" }, { e: "It doesn't matter how you put things away", c: "Any store will do" }], a: 1, why: { e: "All of these are quick only for the questions you planned for. For unknown ones, plain lists that you can search and combine in any way are better.", c: "These stores are fast for queries you planned for. SQL with joins handles new questions far better." } });
      return s.rows.map(r => r.slice());
    },
    draw(s, { inp, code }) {
      const v = x => code ? x.c : x.e, st = s.store, o = k => s.open[k] || "", pic = k => code ? undefined : k, bx = (k, t, sub, p) => ({ k, v: t, pic: pic(p), sub: s.q && o(k) === "bad" ? v({ e: "not it", c: "unused" }) : sub, cls: o(k), tap: k, lbl: `Ask about ${t}` });
      // the four ways are for the start and the end. In between, the simple view shows what is asked and what is opened
      const top = { t: "cells", k: "top", more: !!s.q, cap: code ? "Stores you use" : "How the notes are kept", items: ORDER.map(k => ({ k, v: v(STORES[k]), pic: pic(PIC[k]), sub: inp.keep.includes(k) ? (s.q && st === k ? "asked" : "in use") : "off", tap: "s" + k, lbl: `${inp.keep.includes(k) ? "Remove" : "Add"} ${v(STORES[k])}`, cls: !inp.keep.includes(k) ? "dim" : s.q && st === k ? "on" : "seen" })) };
      if (s.end) { const L = s.rows.map(([q, x, a, b]) => ({ q, x, a, b, ok: a + b <= best(inp, q) })), sum = i => s.rows.reduce((n, r) => n + r[i], 0), name = q => code ? ask(q, inp).c.replace(/^.*: friends of friends/, "2 steps away").replace(/ in .*/, "") : { about: "All about " + inp.kid, number: "Note " + inp.nr, newest: "Newest in " + inp.tent, friends: "Friends' friends" }[q];
        const side = (ok, n) => ({ n, items: L.filter(r => r.ok === ok).map(r => ({ k: r.q, v: name(r.q), pic: inp.keep.length > 1 ? pic(PIC[r.x]) : undefined, sub: (code && inp.keep.length > 1 ? STORES[r.x].eg + ": " : "") + (code ? `sent ${r.a}, read ${r.b}` : `asked ${r.a}, ${r.x === "graph" ? "saw" : "opened"} ${r.b}`), cls: ok ? "ok" : "bad" })) });
        return [top, { t: "buckets", k: "how", cols: [side(true, code ? "Served well" : "As quick as can be"), side(false, "More than needed")].filter(x => x.items.length) },
          { t: "table", k: "sum", more: true, cap: code ? "Requests and items read" : "How often you asked, and boxes opened", cols: [code ? "Query" : "Question", code ? "Store" : "Kept in", code ? "Asks" : "Asked", code ? "Read" : "Opened"], rows: L.map(r => ({ k: r.q, cells: [name(r.q), code && r.x === "wide" ? "Wide" : v(STORES[r.x]), r.a, r.b], cls: r.ok ? "ok" : "bad" })) },
          { t: "vars", more: true, items: [[code ? "copies to write" : "Copies to write", inp.keep.length], [code ? "requests" : "Asked", sum(2)], [code ? "items read" : "Opened", sum(3)]] }]; }
      const kids = (p, sub, more) => ({ t: "cells", k: "kids", more, can: `Press a ${code ? "kid" : "child"} to ask about them`, cap: st === "doc" ? (code ? "kids: one document each" : "A folder for each child, notes inside") : code ? "kids: one partition each" : "A small drawer for each child", items: KIDS.slice().sort().map(k => bx("k" + k, k, sub(k), p(k))) }), board = [];
      if (st === "kv") {   // two rows on every screen: the notes, and the children under them
        const w = code ? 336 : 306, gap = w / 6, door = (k, i, y, t, x) => ({ ...bx(k, t, o(k) ? x : "closed", o(k) ? "unlock" : "lock"), x: gap * (i + .5), y, pw: 40, box: true, bw: 53 });
        board.push({ t: "graph", k: "lockers", w, h: code ? 118 : 162, mw: code ? 440 : 400, can: code ? "Press a key to ask for it" : "Press a locker to ask about it", cap: code ? "Every value is closed: only its key can be seen" : "Lockers: only a number or a name outside", alt: code ? "Eleven keys, each with a value" : "Eleven lockers in two rows", nodes: [...NOTES.map((n, i) => door("n" + n.nr, i, code ? 20 : 26, code ? "note:" + n.nr : String(n.nr), n.kid)), ...KIDS.slice().sort().map((k, i) => door("k" + k, i, code ? 80 : 108, code ? "kid:" + k : k, LIKES[k]))] });
      }
      if (st === "doc") board.push(kids(() => "folder", k => { const L = NOTES.filter(n => n.kid === k).map(n => n.nr); return (L.length > 1 ? "notes " : "note ") + L.join(", "); }));
      if (st === "wide") {   // a drawer for each tent, and a small one for each child: only the ones that are asked now show in the simple view
        const small = s.q === "friends" || s.q === "about" && s.i === 1;
        board.push({ t: "grid", k: "tents", more: small, can: "Press a note to ask about it", cap: code ? "notes_by_tent: partition tent, newest nr first" : "A drawer for each tent, newest note in front", rows: code ? TENTS : undefined, cells: TENTS.map(t => { const L = NOTES.filter(n => n.tent === t).reverse(), x = o("t" + t); return (code ? [] : [{ v: t, pic: "drawers", tap: "t" + t, lbl: "Ask about tent " + t, cls: x }]).concat([0, 1, 2, 3].map(i => { const n = L[i]; if (!n) return { v: "" }; const use = x === "ok" && (s.q === "newest" ? i < 2 : s.q === "about" ? n.kid === inp.kid : n.nr === inp.nr); return { v: n.nr + " " + n.kid, tap: "n" + n.nr, lbl: "Ask about note " + n.nr, cls: use ? "ok" : x && s.q !== "newest" ? "bad" : "" }; })); }) }, kids(() => "drawers", k => LIKES[k], !small));
      }
      if (st === "graph") {
        const X = { Ana: 60, Cho: 134, Dev: 194, Ben: 262, Eli: 328 }, nx = { 1: 34, 5: 84, 3: 134, 6: 194, 2: 262, 4: 328 }, both = (a, b) => o(a) && o(b) ? (o(a) === "bad" || o(b) === "bad" ? "" : "on") : "", y = code ? [20, 80, 146] : [24, 92, 164];
        board.push({ t: "graph", k: "wall", h: code ? 226 : 236, mw: 460, can: code ? "Press a node to ask about it" : "Press a child, tent or note to ask about it", cap: code ? "nodes and edges" : "Cards on a wall, joined by strings", alt: "Tents, notes and children, joined by lines", nodes: [...TENTS.map((t, i) => ({ k: "t" + t, x: i ? 295 : 112, y: y[0], v: "Tent " + t, box: true, bw: 74, pic: pic("tent"), pw: 40, lab: i ? "left" : "right", tap: "t" + t, cls: o("t" + t) })), ...NOTES.map(n => ({ k: "n" + n.nr, x: nx[n.nr], y: y[1], v: String(n.nr), r: 15, box: !code, bw: 30, tap: "n" + n.nr, lbl: "Ask about note " + n.nr, cls: o("n" + n.nr) })), ...KIDS.map(k => ({ k: "k" + k, x: X[k], y: y[2], v: k, box: true, bw: 46, pic: pic("child"), pw: 40, tap: "k" + k, lbl: "Ask about " + k, cls: o("k" + k) }))],
          edges: [...NOTES.flatMap(n => [{ k: "a" + n.nr, a: "t" + n.tent, b: "n" + n.nr, cls: s.q === "newest" ? both("t" + n.tent, "n" + n.nr) : "" }, { k: "b" + n.nr, a: "n" + n.nr, b: "k" + n.kid, cls: s.q === "about" ? both("n" + n.nr, "k" + n.kid) : "" }]), ...KNOWS.map(([a, b]) => ({ k: a + b, a: "k" + a, b: "k" + b, bend: { AnaCho: 0, BenDev: 0, AnaBen: 1, ChoEli: 1 }[a + b] * (code ? 70 : 110), cls: s.q === "friends" ? both("k" + a, "k" + b) : "" }))] });
      }
      const row = s.q && s.last && s.rows[s.rows.length - 1], sofar = s.q ? row ? row[3] : Object.keys(s.open).length : 0;
      return [top, s.q && { t: "chat", k: "ask", items: asks(st, s.q, inp).slice(0, s.i).map((x, i) => ({ k: s.q + i, me: true, who: i ? undefined : code ? "app" : "You", pic: pic("person"), v: v(x) })) }, ...board, { t: "vars", more: true, items: [[code ? "requests" : "Asked", s.q ? s.i : 0], [code ? "items read" : "Opened", sofar]] }];
    },
    tap(k, s, inp) {
      const x = k.slice(1);
      if (k[0] === "s") inp.keep = ORDER.filter(y => y === x ? !inp.keep.includes(y) : inp.keep.includes(y));
      else if (k[0] === "k") inp.kid = x; else if (k[0] === "t") inp.tent = x; else inp.nr = +x;
      return { inp };
    },
    goals: [
      { n: { e: "Keep things in only one way, and get all four answers by asking just four times", c: "Serve all four queries from one store with 4 requests in all" }, hint: { e: "Friends of friends took three trips. Who could follow the friendships without coming back?", c: "Friends of friends took three requests. Which store can follow the links by itself?" }, how: { e: "On the wall, strings join the cards. So the helper goes from Ana to her friends and on to theirs, and you ask only once. The other three answers take one question anyway.", c: "In a graph, the links are stored. So one query goes from Ana to her friends and on to theirs. The other three queries take one request each as well." }, ok: x => x.end && x.inp.keep.length === 1 && x.result.reduce((a, r) => a + r[2], 0) === 4, by: { inp: { keep: ["graph"], kid: "Ana", nr: 3, tent: "Fox" } } },
      { n: { e: "Make every question as quick as can be, with as few copies as you can", c: "Serve every query as cheaply as possible with only 3 stores" }, hint: { e: "Look for the best way for each question. Which way is never the only best one?", c: "Look for the best store for each query. Which store is never the only best one?" }, how: { e: "Folders for all about one child, drawers for the newest notes of a tent, the wall for a note by its number and for friends of friends. So lockers aren't needed.", c: "Document for one kid with notes, wide-column for the newest in a tent, graph for a note by number and for friends of friends. Key-value isn't needed." }, ok: x => x.end && x.inp.keep.length === 3 && x.result.every(r => r[2] + r[3] <= best(x.inp, r[0])), by: { inp: { keep: ["doc", "wide", "graph"], kid: "Ana", nr: 3, tent: "Fox" } } },
    ],
    think: ["List the <b>questions</b> first, and how often each is asked. Only then decide what to write on the outside of the boxes.", "What is read together is kept together. What is needed in two ways may be stored twice.", "If everybody wants the same box, there's a queue in front of it. That's a <b>hot partition</b>: split it, for example into Fox-1 and Fox-2.", "Many different or unknown questions, or changes that must happen together? Then a relational database is usually the better start."],
    life: ["Shopping sites often keep the basket or the login session in a key-value store: always fetched by one key.", "Product catalogues suit documents: a shoe and a laptop need different fields.", "Chat messages suit wide-column stores: one partition per chat, sorted by time.", "\"People you may know\" is a question about friends of friends."],
    map: [["Lockers: only a number outside", "Key-value (Redis, DynamoDB)"], ["A folder per child, all inside", "Document (MongoDB, Firestore)"], ["A drawer per tent, in order", "Wide-column (Cassandra, Bigtable)"], ["Cards and strings", "Graph (Neo4j)"], ["What's written on the outside", "The key, or partition key"], ["The order inside a drawer", "The clustering (sort) key"], ["Keeping a second copy", "Duplicating data, one copy per access pattern"]],
    limit: "This is a model with six notes: it counts requests and items, not time. When one thing has to be searched for, it counts the worst case. Real stores have more tools, such as extra indexes, and MongoDB can join with <code>$lookup</code>. It also leaves out why many NoSQL stores exist: spreading data over many machines, which is much harder for graphs.",
    pre: `NOTES = [(1, "Fox", "Ana"), (2, "Owl", "Ben"), (3, "Fox", "Cho"), (4, "Owl", "Eli"), (5, "Fox", "Ana"), (6, "Fox", "Dev")]
KNOWS = {"Ana": {"Ben", "Cho"}, "Ben": {"Ana", "Dev"}, "Cho": {"Ana", "Eli"}, "Dev": {"Ben"}, "Eli": {"Cho"}}
def costs(store, kid, nr, tent):
    his = sum(k == kid for _, _, k in NOTES)
    here = sum(t == tent for _, t, _ in NOTES)
    near = KNOWS[kid]
    far = set().union(*(KNOWS[k] for k in near)) - near - {kid}
    people = 1 + len(near) + len(far)
    return {"kv": [(1, 1 + 6), (1, 1), (1, 6), (3, people)], "doc": [(1, 1), (1, 5), (1, 5), (3, people)],
            "wide": [(2, 1 + 2), (1, 2), (1, 1), (3, people)], "graph": [(1, 1 + his), (1, 1), (1, 1 + here), (1, people)]}[store]
def serve(keep, kid, nr, tent):
    out = []
    for i, q in enumerate(["about", "number", "newest", "friends"]):
        s = min((s for s in ["kv", "doc", "wide", "graph"] if s in keep), key=lambda s: sum(costs(s, kid, nr, tent)[i]))
        out.append([q, s, *costs(s, kid, nr, tent)[i]])
    return out`,
    py: ({ keep, kid, nr, tent }) => `serve(${JSON.stringify(keep)}, "${kid}", ${nr}, "${tent}")`,
  });
})();
// ==== db.explain ====
// EXPLAIN: the planner guesses the cost of each way from old notes and picks the cheaper one. Change the data, and the notes stay old.
(() => {
  const FULL = 8, SEQ = 1, RND = 4, sum = L => L.reduce((a, b) => a + b, 0), SIZE = { 2: [1, 0], 12: [0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0] };
  const START = [1, 0, 2, 0, 1, 0, 0, 4, 0, 1, 0, 1];
  const parcels = n => n === 1 ? "1 heavy parcel" : n + " heavy parcels", rows = n => n === 1 ? "1 row" : n + " rows", mins = n => n === 1 ? "1 minute" : n + " minutes", trips = n => n === 1 ? "1 trip" : n + " trips";
  const usable = i => i.index === "yes" && i.ask === "kg", expect = note => Math.max(1, note);   // PostgreSQL never expects fewer than 1 row, whatever the statistics say
  // the list is sorted by weight, so one line after the other sends you all over the place
  const hops = S => S.flatMap((n, p) => Array.from({ length: n }, (_, j) => [(j * 41 + p * 29 + 7) % 97, p])).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const where = i => i.ask === "kg" ? "salary > 100" : "salary * 12 > 1200";
  // what this input is about: no list ("none"), a list that doesn't fit the request ("lb"), a note that led to the slower way ("old"), or the right way for a few or for many parcels
  const scene = i => { if (i.index === "no") return "none"; if (!usable(i)) return "lb"; const walk = i.shelves.length * SEQ, list = g => 1 + RND * g, few = list(expect(i.note)) < walk, real = list(sum(i.shelves)); return i.note !== sum(i.shelves) && (few ? real > walk : real < walk) ? "old" : few ? "few" : "many"; };
  const code = i => R`ANALYZE emp;  -- ` + `${rows(i.note)} above 100
${sum(i.shelves) === i.note ? "-- nothing changed since" : `-- changed since: now ${sum(i.shelves)}`}

${i.index === "yes" ? "CREATE INDEX idx_salary ON emp(salary);" : "-- there is no index on salary"}

EXPLAIN ANALYZE
SELECT * FROM emp
WHERE ${where(i)};`;

  PLAY({
    id: "db.explain",
    lang: "sql",
    code,
    name: { e: "Use the list, or walk past every shelf?", c: "How the planner picks a plan, and EXPLAIN" },
    aim: { e: "See how somebody picks the quicker way with only an old number to go by.", c: "See how the planner compares two plans with estimated numbers." },
    link: { e: "Noor is the planner of a database. The shelves are the pages of a table, the list is an index, and the note is the statistics. EXPLAIN shows which way was picked.", c: "The planner prices each plan with the statistics and takes the cheapest. EXPLAIN shows its choice, and EXPLAIN ANALYZE also shows the real rows." },
    story: { e: "Noor needs every parcel over 20 kg. Push a trolley past all the shelves once? Or use the list at the door, one trip for each?", c: "The planner estimates the cost of each plan from its <b>statistics</b> and takes the cheapest one. Was it really the cheapest?" },
    task: i => usable(i) ? { e: "Work out which way Noor takes, and if it's really the quicker one.", c: "Work out which plan is chosen, and if it's really the cheaper one." } : { e: "Work out which way is left for Noor, and what it costs.", c: "Work out which plan is left, and what it costs." },
    press: { e: "Press a shelf to change how many heavy parcels it has. Press the note to count them all again.", c: "Press a page to change how many of its rows match. Press the statistics to run <code>ANALYZE</code>." },
    watch: i => ({
      none: { e: "How many shelves Noor passes where there's nothing to take.", c: "How many pages are read without a single matching row in them." },
      lb: { e: "The time next to the list. Why is there none?", c: "The cost next to Index Scan. Why is there none?" },
    })[scene(i)] || { e: "The note at the door. Noor believes it, but does it fit what's on the shelves?", c: "The statistics. The planner believes them, but do they fit the rows in the pages?" },
    got: i => ({
      old: { e: "Noor's choice was only as good as the note: an old number made the slow way look quick. You notice it when you compare the note with what was really there. So count again first.", c: "The plan was only as good as the estimate: old statistics made the wrong plan look cheap. You notice it when the expected rows are far from the real ones. So run <code>ANALYZE emp</code> first." },
      few: { e: "For a few parcels, the list is quicker: it leads straight to them. But each one is a trip of its own, so with many of them, a walk past every shelf wins. That's why the note matters.", c: "For a few rows, the index is cheaper: it leads straight to them. But each one is a jump of its own, so when many rows match, a scan of the whole table wins. That's why the estimate matters." },
      many: { e: "The walk takes the same time, however many parcels are heavy. So with many of them, or in a small room, it beats the list: there, each parcel would be a trip of its own.", c: "A Seq Scan costs the same, however many rows match. So when many match, or the table is tiny, it beats the index: there, each row would be a jump of its own. A Seq Scan isn't always bad." },
      none: { e: "Without a list, there's only one way: past every shelf, even for a single parcel. A list is worth having when a few parcels are wanted out of a big room.", c: "Without an index, there's only one plan: read every page, even for a single row. An index is worth having when a few rows are wanted out of a big table." },
      lb: { e: "A list only helps if you ask the way it's written. This one is in kilos, so a request in pounds makes Noor walk past everything. Change the request, not the list.", c: "An index on a column only helps if the condition uses the bare column. With maths or a function around it, this index is no use. So write <code>salary > 100</code>, not <code>salary * 12 > 1200</code>." },
    })[scene(i)],
    quiz: { q: { e: "Another room has 100 shelves: 100 minutes with the trolley. The list takes 1 minute, then 4 for each parcel. From how many heavy parcels is the trolley quicker?", c: "A table has 100 pages with 8 rows each. A scan costs 100. The index costs 1, then 4 for each row. From how many matching rows is the scan cheaper?" },
      opts: [{ e: "About 100, one on each shelf", c: "About 400, half of all rows" }, { e: "Never, a list is always quicker", c: "Never, an index is always cheaper" }, { e: "About 25", c: "About 25" }], a: 2,
      why: { e: "25 trips of 4 minutes are 100 minutes, plus 1 for the list. With 8 parcels on each shelf, the room holds 800. So a list is only worth it if very few of them are heavy.", c: "25 rows cost 1 + 25 × 4 = 101, and that's only about 3% of the 800 rows. So an index is for a small part of the table, not for half of it." } },
    start: { shelves: START, note: 10, index: "yes", ask: "kg" },
    turn: { inp: { shelves: START, note: 2, index: "yes", ask: "kg" }, e: "The same shelves, but the note is old and says 2. Which way does Noor take now?", c: "The same rows, but the statistics are old and say 2. Which plan is chosen now?" },
    inputs: [
      { k: "index", n: { e: "List at the door", c: "Index" }, t: "pick", opts: [["yes", { e: "Sorted by weight", c: "idx_salary" }], ["no", { e: "No list", c: "None" }]] },
      { k: "ask", n: { e: "The request says", c: "WHERE" }, t: "pick", opts: [["kg", { e: "Over 20 kg", c: "salary > 100" }], ["lb", { e: "Over 44 pounds", c: "salary * 12 > 1200" }]] },
    ],
    tries: [
      { n: { e: "No list at the door", c: "No index" }, inp: { shelves: START, note: 10, index: "no", ask: "kg" } },
      { n: { e: "A tiny store room", c: "A tiny table" }, inp: { shelves: SIZE[2], note: 1, index: "yes", ask: "kg" } },
    ],
    random(r) {
      const n = [2, 6, 12, 12][Math.floor(r() * 4)], few = r() < .5, shelves = Array.from({ length: n }, () => r() < (few ? .2 : .6) ? 1 + Math.floor(r() * (few ? 1 : FULL)) : 0), real = sum(shelves);
      return { shelves, note: r() < .5 ? real : Math.floor(r() * r() * n * FULL), index: r() < .85 ? "yes" : "no", ask: r() < .8 ? "kg" : "lb" };
    },
    hint: { e: "Press a shelf to change how many of its 8 parcels are heavy. The note at the door stays as it is, until you press it to count again.", c: "Press a page to change how many of its 8 rows match. The statistics stay old until you press them to run ANALYZE." },
    run(inp, add) {
      const { shelves: S, note } = inp, n = S.length, real = sum(S), can = usable(inp), guess = inp.ask === "kg" ? expect(note) : Math.round(n * FULL / 3), scan = n * SEQ, byList = 1 + RND * guess;
      const src = code(inp).split("\n"), at = t => src.findIndex(l => l.startsWith(t)) + 1, sel = at("SELECT"), wh = at("WHERE"), exp = at("EXPLAIN"), ix = inp.index === "yes" ? at("CREATE") : at("-- there");
      const s = { scan: null, list: null, plan: null, guess, read: [], now: [], got: 0, spent: 0, end: false, flag: false };
      add([sel, wh], s, `${inp.ask === "kg" ? "" : "The request says 44 pounds, which is about 20 kg. "}You can see what is on the shelves, but Noor decides at the door and can't. There is only a note with the number from the last count.`, `You wrote <b>what</b> you want. <b>How</b> to get it is up to the planner. It doesn't look at the rows first, only at its statistics.`);
      s.scan = scan;
      add([sel], s, `First idea: the trolley. ${mins(SEQ)} for each shelf, ${n} shelves: ${mins(scan)}. That's the same for one heavy parcel or for many.`, `Plan 1, a <b>Seq Scan</b>: read all ${n} pages, one after the other. Cost: ${n} × ${SEQ} = ${scan}, however many rows match.`);
      s.list = can ? byList : 0;
      add([ix, wh], s, can ? `Second idea: the list. ${mins(1)} to read it, then ${mins(RND)} for each trip. ${note ? `The note says ${parcels(note)}, so Noor expects ${mins(byList)}.` : `The note says there are none, but Noor allows for one trip, just in case: ${mins(byList)}.`}` : inp.index === "no" ? "There is no list, so the trolley is the only way." : "The list is in kilos, but the request is in pounds. Noor follows the request word for word and finds no such numbers on the list.",
        can ? `Plan 2, an <b>Index Scan</b>: 1 for the index, then a jump to another page for each row: ${RND} each. ${note ? `The statistics promise ${rows(note)}, so` : "The statistics promise 0 rows, but PostgreSQL always expects at least 1:"} 1 + ${guess} × ${RND} = ${byList}.` : inp.index === "no" ? "No index on <code>salary</code>, so there is no second plan to compare." : `The index is sorted by <code>salary</code>, not by <code>salary * 12</code>. Maths or a function on the column hides it from the planner.`);
      const useList = can && byList < scan, other = 1 + RND * real; s.plan = useList ? "list" : "scan";
      add([exp], s, useList ? `${mins(byList)} against ${scan}: Noor takes the list. Everything depends on whether the note is right.` : can ? `${mins(scan)} against ${byList}: Noor takes the trolley and leaves the list alone.` : "So the trolley it is, past every shelf.",
        useList ? `${byList} is less than ${scan}: Index Scan. Plain <code>EXPLAIN</code> stops here. <code>EXPLAIN ANALYZE</code> also runs the query.` : can ? `${scan} is less than ${byList}: Seq Scan, although an index exists. Now <code>EXPLAIN ANALYZE</code> really runs it.` : `Seq Scan. ${inp.ask === "lb" ? "Without statistics about <code>salary * 12</code>, the planner just guesses that a third of the rows match." : "Now <code>EXPLAIN ANALYZE</code> really runs it."}`,
        can ? { q: { e: "How does Noor decide now?", c: "Which plan does the planner take?" }, opts: [{ e: "The list, one trip for each parcel", c: "Index Scan" }, { e: "A quick look at the shelves first", c: "It counts the matching rows first" }, { e: "The trolley, past every shelf", c: "Seq Scan" }], a: useList ? 0 : 2, why: useList ? { e: `Going by the note, ${byList} is less than ${scan}. Counting first would take as long as the whole walk.`, c: `By its estimate, ${byList} is less than ${scan}. It doesn't count first: that would already be part of the work.` } : { e: `Going by the note, the list means ${trips(guess)}, and each trip is slow. One long walk is quicker.`, c: `By its estimate, ${guess === 1 ? "even one jump costs" : guess + " jumps cost"} more than reading everything in order. An index is only good for a few rows.` } } : null);
      if (useList) {
        const H = hops(S), one = H.length > 4 ? 3 : H.length;
        if (!H.length) { s.spent = 1; add([sel, wh], s, "The list has no parcel over 20 kg. Noor is done after one look.", "The index has no entry above 100, so no page of the table is read at all."); }
        for (let k = 0; k < one; k++) {
          const p = H[k]; if (!s.read.includes(p)) s.read.push(p); s.now = [p]; s.got++; s.spent = 1 + RND * s.got;
          const again = H.slice(0, k).includes(p);
          add([sel, wh], s, k === 0 ? "Trip 1: straight to a shelf with a heavy parcel, past all the others. Up to now, the list is a great idea." : k === guess ? `Trip ${k + 1}${again ? ", to a shelf where Noor has been before" : ""}. The note promised ${note ? "only " + note : "none at all"}, but the list goes on.` : `Trip ${k + 1}, to ${again ? "the same shelf again" : "another shelf"}. Each trip starts at the door, so each one costs ${mins(RND)}.`,
            k === 0 ? "The first index entry points into one page. Only that page is read." : k === guess ? `Row ${k + 1}. The estimate was ${rows(guess)}, but the index has more entries above 100.` : `Row ${k + 1}, in ${again ? "the same page again" : "another page"}. Index order isn't page order, so every row is a jump: cost ${RND}.`,
            k === guess && real > guess + 1 ? { q: { e: `The note promised ${note || "none"}, but the list goes on. What does Noor do?`, c: `The estimate was ${rows(guess)}, and there are more. What does PostgreSQL do?` }, opts: [{ e: "Put them back and get the trolley", c: "It switches to a Seq Scan" }, { e: note ? "Stop after " + note : "Stop here", c: `It stops after ${rows(guess)}` }, { e: "Go on with the list, trip by trip", c: "It goes on with the Index Scan" }], a: 2, why: { e: "Noor decided once, at the door, and sticks to it. Nobody may leave out a parcel because a note was wrong.", c: "PostgreSQL fixes the plan before the query runs. A wrong estimate never gives a wrong result, only a slow one." } } : null);
        }
        if (H.length > one) { s.now = [...new Set(H.slice(one))]; s.read = [...new Set(H)]; s.got = real; s.spent = other; add([sel, wh], s, `And so on: ${real - one === 1 ? "1 more trip" : real - one + " more trips"}, back and forth, sometimes to the same shelf again.`, `${real - one} more ${real - one === 1 ? "row" : "rows"}, ${RND} each. A page can come up several times.`); }
      } else {
        const cut = n > 2 ? [n / 2, n] : [n]; let from = 0;
        for (const to of cut) { s.now = Array.from({ length: to - from }, (_, k) => from + k); s.read = Array.from({ length: to }, (_, k) => k); s.got = sum(S.slice(0, to)); s.spent = to * SEQ; from = to;
          add([sel, wh], s, to < n ? "Shelf after shelf, without going back. Shelves without heavy parcels take just as long." : `The last shelf. ${real ? `${real === 1 ? "One heavy parcel is" : parcels(real) + " are"} on the trolley, after one walk.` : "The trolley is still empty."}`, to < n ? "Page after page, in order. <code>Filter</code> throws away the rows that don't match, but they had to be read." : `All ${n * FULL} rows were read, and ${rows(real)} ${real === 1 ? "matches" : "match"}.`); }
      }
      s.now = []; s.end = true; const bad = can && note !== real && (useList ? other > scan : other < scan), S1 = s.spent, none = can && !useList && !real, small = n < 6 || real < 3, worth = 1 + RND * expect(real) < scan;   // none: nothing to fetch, but one trip was allowed for. worth: with a fresh note, the list would be taken and win
      s.flag = bad;
      add([exp], s, useList ? bad ? `${mins(S1)}, and the trolley would have needed ${scan}. The list wasn't the mistake: the note was too old.` : `${mins(S1)} instead of ${scan}. For so few parcels, the list is worth it.` : bad ? `${mins(S1)}, and the list would have needed only ${other}. The old note scared Noor away from it.` : none ? `${mins(S1)}. The list would have needed only ${other}, because there was nothing to fetch. But Noor had allowed for one trip, just in case.` : can ? `${mins(S1)}. The list would have needed ${other}. ${small ? "In such a small room, a list isn't worth it." : "With so many heavy parcels, one long walk is the better way."}` : inp.index === "no" ? `${mins(S1)}. ${worth ? `With a list, ${other} would have been enough.` : n < 6 ? "In such a small room, a list isn't worth it." : `A list wouldn't have helped: it would have taken ${other}.`}` : `${mins(S1)}. ${worth ? `With the request in kilos, ${other} would have been enough.` : n < 6 ? "Here that did no harm, because the room is so small." : `Here that did no harm: the list would have taken ${other}.`} A list only helps if the request is written the same way.`,
        useList ? bad ? `Look at the plan: <b>${rows(guess)} expected, ${real} real</b>. That gap is the red flag, and the Seq Scan would have cost only ${scan}. <code>ANALYZE emp</code> brings fresh statistics.` : `Expected ${rows(guess)}, got ${real}. Cost ${S1} instead of ${scan}. For so few rows, the index is worth it.` : bad ? `Expected ${rows(guess)}, got ${real}. The index would have cost ${other}. <code>ANALYZE emp</code> brings fresh statistics.` : none ? `Expected ${rows(guess)}, got ${real}. The index would have cost only ${other}, but PostgreSQL always expects at least 1 row.` : can ? `A Seq Scan isn't always bad: the index would have cost ${other} here. ${small ? "On a tiny test table you rarely see the plan of the real one." : "With so many matches, one pass over the table is cheaper."}` : inp.index === "no" ? `A Seq Scan for ${rows(real)}. ${worth ? `An index would bring the cost down to ${other}.` : n < 6 ? "An index wouldn't help on such a tiny table." : `An index wouldn't help here: it would cost ${other}.`}` : `Write <code>salary > 100</code> instead, with the bare column. Then the index can be used${worth ? `, at a cost of ${other}` : ""}.`,
        real && !bad ? { q: { e: `Suppose there were twice as many heavy parcels. How long would ${useList ? "the list" : "the trolley"} take then?`, c: `Suppose twice as many rows matched. What would this ${useList ? "Index Scan" : "Seq Scan"} cost then?` }, opts: [{ e: "Just as long", c: "The same" }, { e: "About twice as long", c: "About twice as much" }, { e: "Four times as long", c: "Four times as much" }], a: useList ? 1 : 0, why: useList ? { e: `Every parcel is a trip of its own: ${1 + 2 * real * RND} minutes instead of ${other}. That's why the list is only good for a few.`, c: `Every row is a jump of its own: ${1 + 2 * real * RND} instead of ${other}. That's why an index is only good for a few rows.` } : { e: "The trolley passes every shelf anyway. How much ends up on it changes nothing.", c: "Every page is read anyway. How many rows pass the filter changes nothing." } } : null);
      return [useList ? "Index Scan" : "Seq Scan", guess, real, useList ? byList : scan, s.spent];
    },
    draw(s, { inp, code: C }) {
      const S = inp.shelves, n = S.length, can = usable(inp), all = [s.scan || 0, s.list || 0, s.spent], u = v => C ? v : v + " min", real = sum(S), list = inp.index === "yes", old = s.end && inp.note !== real;
      // the room from above: two rows of shelves with an aisle between them, and the door on the left. A trolley goes up one side and back along the other
      const half = Math.ceil(n / 2), X = i => (C ? 100 : 90) + (C ? 40 : 42) * (i < half ? i : n - 1 - i), up = i => i < half, MID = 134, front = i => MID + (up(i) ? -15 : 15), way = [], tone = i => s.now.includes(i) ? "on" : "seen", me = !C || list;
      if (s.plan === "list") for (const i of s.read.slice().sort((a, b) => s.now.includes(a) - s.now.includes(b))) way.push({ k: "a" + i, a: "me", b: "m" + i, cls: tone(i) }, { k: "b" + i, a: "m" + i, b: "p" + i, dir: true, cls: tone(i) });
      if (s.plan === "scan") { for (const i of s.read) if (i || !C) way.push({ k: "a" + i, a: i ? "f" + (i - 1) : "me", b: "f" + i, dir: i === s.read.length - 1 && i < n - 1, cls: tone(i) }); if (s.read.length === n && !C) way.push({ k: "home", a: "f" + (n - 1), b: "me", dir: true, cls: s.end ? "seen" : "on" }); }
      const map = { t: "graph", k: "room", w: 320, h: 204, mw: 440, can: C ? "Press a page or the statistics" : "Press a shelf or the note", cap: C ? "emp: matching rows in each page" : "Heavy parcels on each shelf, seen from above", alt: C ? "The statistics, and the pages of the table in two rows" : "The note, Noor at the door, and two rows of shelves", edges: way, nodes: [
        C ? { k: "note", x: 114, y: 20, v: `Statistics: ${rows(inp.note)} above 100`, sub: old ? `old: there are ${real} now` : "from the last ANALYZE", box: true, bw: 226, tap: "note", lbl: "Run ANALYZE", cls: old ? "bad" : "" }
          : { k: "note", x: 24, y: 24, v: `Note at the door: ${parcels(inp.note)}`, sub: old ? `too old: there are ${real} now` : "from the last count", pic: "paper", pw: 40, lab: "right", tap: "note", lbl: "Count the heavy parcels again", cls: old ? "bad" : "" },
        me && (C ? { k: "me", x: 38, y: MID, v: "idx_salary", box: true, bw: 76, cls: s.plan === "list" ? "seen" : s.plan ? "dim" : "" } : { k: "me", x: 30, y: MID, v: "Noor", sub: { list: "list", scan: "trolley" }[s.plan] || "", pic: s.plan === "scan" ? "cart" : "person", pw: 42 }),
        ...S.map((v, i) => ({ k: "p" + i, x: X(i), y: up(i) ? 88 : 180, v: String(v), box: true, bw: 36, tap: "p" + i, lbl: `${C ? "Page" : "Shelf"} ${i + 1}: ${v} of ${FULL} ${C ? "rows match" : "are heavy"}, press to change`, cls: s.now.includes(i) ? "on" : s.read.includes(i) ? "seen" : "" })),
        ...S.flatMap((v, i) => [{ k: "m" + i, x: X(i), y: MID, v: "", hide: true }, { k: "f" + i, x: X(i), y: front(i), v: "", hide: true }])].filter(Boolean) };
      return [
        map,
        { t: "bars", k: "time", more: C && !!s.plan, cap: C ? "Cost: two estimates, then the real one" : "Time: two guesses, then the real one", max: Math.max(12, ...all), items: [
          { k: "a", n: C ? "Seq Scan" : "Trolley", pic: C ? undefined : "cart", v: s.scan || 0, show: s.scan === null ? "?" : u(s.scan), cls: s.plan === "scan" ? "seen" : s.plan ? "dim" : "" },
          { k: "b", n: C ? "Index Scan" : "List", pic: C ? undefined : "checklist", v: s.list || 0, show: s.list === null ? "?" : can ? u(s.list) : C ? "not usable" : "no way", cls: s.plan === "list" ? "seen" : s.plan ? "dim" : "" },
          { k: "c", n: "Really", pic: C ? undefined : "clock", v: s.spent, show: u(s.spent), cls: s.spent ? "on" : "" }] },
        C ? { t: "lines", k: "plan", more: !s.plan, cap: "The plan (shortened)", empty: "not chosen yet", items: !s.plan ? [] : [
          { k: "n", v: s.plan === "list" ? "Index Scan using idx_salary on emp" : "Seq Scan on emp", cls: "seen" }, { k: "f", v: `  ${s.plan === "list" ? "Index Cond" : "Filter"}: (${where(inp)})` },
          { k: "e", v: `  cost=${s.plan === "list" ? s.list : s.scan} rows=${s.guess}` }, { k: "a", v: s.end ? `  actual rows=${s.got}` : "  actual rows=...", cls: s.end ? (s.flag || Math.max(s.guess, s.got) > 3 * Math.max(1, Math.min(s.guess, s.got)) ? "bad" : "ok") : "" }] } : null,
      ];
    },
    tap(k, s, inp) {
      if (k === "note") inp.note = sum(inp.shelves);
      else { const i = +k.slice(1), n = inp.shelves[i]; inp.shelves[i] = n === 0 ? 1 : n < FULL ? FULL : 0; }
      return { inp };
    },
    goals: [
      { n: { e: "In the big room, make Noor take the list and really save time with it", c: "With 12 pages, get an Index Scan that is really cheaper than the scan" }, hint: { e: "How many trips fit into less than 12 minutes? And what must the note say?", c: "How many jumps cost less than 12? And what must the statistics say?" }, how: { e: "Only 2 parcels are heavy, and the note says 2. So the list takes 1 + 2 × 4 = 9 minutes. The trolley would take 12.", c: "Only 2 rows match, and the statistics say 2. So the Index Scan costs 1 + 2 × 4 = 9. The Seq Scan would cost 12." }, ok: x => x.end && x.inp.shelves.length === 12 && x.result[0] === "Index Scan" && x.result[2] > 0 && x.result[4] < 12, by: { inp: { shelves: SIZE[12], note: 2, index: "yes", ask: "kg" } } },
      { n: { e: "Make Noor push the trolley, although the list hangs there and would be faster", c: "Get a Seq Scan although the index is usable and would be cheaper" }, hint: { e: "Noor believes the note. What must it say, so that the list looks slow?", c: "The planner believes the statistics. What must they say, so that the index looks expensive?" }, how: { e: "The note says 16, from a day when two shelves were full. Now only 2 parcels are heavy, so the list would take 9 minutes. But Noor believes the 16 and walks for 12.", c: "The statistics say 16, but only 2 rows match by now. So the index would cost 9. But the planner expects 1 + 16 × 4 = 65 and takes the Seq Scan for 12." }, ok: x => x.end && usable(x.inp) && x.result[0] === "Seq Scan" && 1 + RND * x.result[2] < x.result[4], by: { inp: { shelves: SIZE[12], note: 16, index: "yes", ask: "kg" } } },
      { n: { e: "Big room, 1 or 2 heavy parcels, the note is right, the list hangs there. Still, make Noor walk past everything", c: "12 pages, 1 or 2 rows match, fresh statistics, an index. Still get a Seq Scan" }, hint: { e: "The list is in kilos. What if somebody asks in another way?", c: "The index is sorted by salary. What if the condition isn't about the bare column?" }, how: { e: "The request says 44 pounds, but the list is in kilos. Noor finds no such number on it, so there's only the walk past every shelf.", c: "The condition is salary * 12 > 1200, and the index is sorted by salary. So the planner can't use it, and only the Seq Scan is left." }, ok: x => x.end && x.inp.shelves.length === 12 && x.inp.index === "yes" && x.result[0] === "Seq Scan" && x.result[2] > 0 && x.result[2] < 3 && x.inp.note === x.result[2], by: { inp: { shelves: SIZE[12], note: 2, index: "yes", ask: "lb" } } },
    ],
    think: ["Slow query? <b>Look at the plan before you change anything.</b> Guessing often adds an index that nobody uses.", "Compare the expected rows with the real ones. Far apart means the planner chose with wrong numbers. <code>ANALYZE emp</code> refreshes them. <code>EXPLAIN ANALYZE</code> doesn't: it only runs the query.", "An index is for <b>a few rows out of many</b>. For most of a table, reading it all is cheaper.", "One good plan, run 100 times in a loop, is slow too. Ask once with a <code>JOIN</code> instead."],
    life: ["To find one name in a book, you use its index. To read most of the book, you start on page 1.", "A shop that orders by last year's sales list buys the wrong things when customers have changed.", "PostgreSQL refreshes its statistics by itself, but after a big import people often run <code>ANALYZE</code> by hand."],
    map: [["A shelf with 8 parcels", "A page of the table with 8 rows"], ["The trolley, past every shelf", "<code>Seq Scan</code>"], ["The list, sorted by weight", "The index <code>idx_salary</code>"], ["One trip for each parcel", "A jump to a page: costs more than reading in order"], ["The note at the door", "Table statistics"], ["Counting again", "<code>ANALYZE emp</code>"], ["Asked in pounds", "<code>salary * 12 > 1200</code>: maths on the column"]],
    limit: "Noor could see from the length of the list that the note is wrong. The planner doesn't count the index entries first: that would already be part of the work. In a big table, <code>ANALYZE</code> looks only at a sample of the rows, so even fresh statistics are an estimate. The costs are a small model too: 1 (next page) and 4 (jump) are PostgreSQL's standard settings, but a real planner adds more, such as the size of the index and the work for each row. PostgreSQL also has a plan in between, the Bitmap Scan, which collects the pages first. And SQLite's <code>EXPLAIN QUERY PLAN</code> says <code>SCAN</code> or <code>SEARCH</code> and shows no costs.",
    pre: `def plan(shelves, note, index, ask):
    pages, rows, real = len(shelves), 8 * len(shelves), sum(shelves)
    guess = max(1, note) if ask == "kg" else round(rows / 3)
    costs = {"Seq Scan": pages * 1}
    if index and ask == "kg": costs["Index Scan"] = 1 + 4 * guess
    best = min(costs, key=costs.get)
    spent = 1 + sum(4 for page in shelves for _ in range(page)) if best == "Index Scan" else pages
    return [best, guess, real, costs[best], spent]`,
    py: i => `plan(${JSON.stringify(i.shelves)}, ${i.note}, ${i.index === "yes" ? "True" : "False"}, "${i.ask}")`,
  });
})();
// ==== db.isolation ====
// Isolation levels: two people use one whiteboard at the same moment. The learner orders their turns and picks the rule for unfinished notes.
(() => {
  const M = "Mia", T = "Tom", other = p => p === M ? T : M, PC = { [M]: "mia", [T]: "tom" }, SHE = { [M]: "She", [T]: "He" }, HER = { [M]: "her", [T]: "his" };
  const LV = { ru: "READ UNCOMMITTED", rc: "READ COMMITTED", rr: "REPEATABLE READ", sr: "SERIALIZABLE" }, photo = l => l === "rr" || l === "sr";
  // r: read, w: write, c: commit, b: roll back
  const ST = {
    lost: { db: { visitors: 41 }, ops: { [M]: "rwc", [T]: "rwc" }, first: "MTMTMT", see: v => `${v} visitors`, name: "lost update",
      e: "Mia lets a visitor in, and so does Tom. Each looks at the number, adds 1 in their head and writes the new number." },
    atomic: { db: { visitors: 41 }, ops: { [M]: "wc", [T]: "wc" }, first: "MTMT", see: v => `${v} visitors`, name: "lost update",
      e: "Mia and Tom each let a visitor in. Nobody does sums now: each adds a stroke to whatever is on the board." },
    twice: { db: { places: 4 }, ops: { [M]: "wc", [T]: "rrc" }, first: "TMMTT", see: v => `${v} free places`, name: "non-repeatable read",
      e: "Tom writes the free places on a poster and then on the door, and looks at the board both times. Meanwhile, Mia sells one." },
    dirty: { db: { pool: "open" }, ops: { [M]: "wb", [T]: "rc" }, first: "MTMT", see: v => `"${v}"`, name: "dirty read",
      e: "Mia starts to write \"closed\", notices that it's a mistake and wipes it away. Tom looks at the board to tell the people outside." },
    skew: { db: { mia: "on", tom: "on" }, ops: { [M]: "rwc", [T]: "rwc" }, first: "MTMTMT", see: v => v === 1 ? "1 guard on duty" : `${v} guards on duty`, name: "write skew",
      e: "Both guards want to go home, but the pool needs one of them. So each looks at the board first, and leaves only if two are on duty." },
  };
  // the start and end text: one for each scene, and another one where the rule makes a difference
  const START = {
    lost: { e: "Work out what the board says at the end.", c: "Work out the value at the end." }, atomic: { e: "Work out what the board says at the end.", c: "Work out the value at the end." },
    twice: { e: "Work out if Tom gets the same number twice.", c: "Work out if Tom's two reads agree." }, dirty: { e: "Work out what Tom tells the people outside.", c: "Work out what Tom's SELECT returns." }, skew: { e: "Work out who is on duty at the end.", c: "Work out who is on duty at the end." },
  };
  const WATCH = {
    lost: { e: "The number that each one saw, and the number on the board when they write.", c: "What each one has read, and what the row holds when they write." },
    atomic: { e: "The number on the board at the moment when each stroke is added.", c: "What the row holds at the moment when each UPDATE runs." },
    twice: { e: "The two numbers under Tom. Are they the same?", c: "The two values that Tom has read. Are they the same?" },
    dirty: { e: "Is Mia's note finished when Tom looks?", c: "Has Mia committed when Tom reads?" },
    skew: { e: "What each guard saw, and which line each of them writes on.", c: "What each one has read, and which row each one changes." },
  };
  const GOT = {
    lost: [{ e: "Between looking and writing, the number can change. Whoever then writes a sum made from the old number wipes out somebody else's work.", c: "Between SELECT and UPDATE, the row can change. Whoever then writes a value made from the old read overwrites the other change: a <b>lost update</b>." },
      { e: "Your photo can be out of date when you want to write. This rule notices it and makes you start again, so nobody's work gets wiped out.", c: "A snapshot can be out of date when you want to write. PostgreSQL notices it and stops the second writer with an error. The program has to retry, but no update gets lost." }],
    atomic: [{ e: "Nobody carries an old number around: each stroke goes on top of what is there at that moment. So the order of the turns doesn't matter.", c: "The database reads and adds in one step, on the newest value. No old number waits in a program, so the order of the turns doesn't matter." },
      { e: "Adding a stroke is safe under every rule, because nobody works with an old number. But a photo rule can still make one of them start again.", c: "An atomic UPDATE is safe at every level, because no old number waits in a program. But a snapshot level can still cost a retry." }],
    twice: [{ e: "Every look shows what counts at that moment. If somebody changes the board in between, two looks in one job can give two answers.", c: "At this level, every statement takes a new look. If somebody changes the row in between, two reads in one transaction can differ." },
      { e: "A photo doesn't change while you work. All your numbers come from one moment, so they fit together, even if the board has moved on.", c: "One snapshot for the whole transaction: all its reads come from one moment and fit together, whatever others commit in between." }],
    dirty: [{ e: "A note that isn't finished may still be wiped away. If you act on it, you may act on something that was never true.", c: "An uncommitted change may still be rolled back. Whoever reads it may work with a value that never counts: a <b>dirty read</b>." },
      { e: "Only what is finished counts. So a note that gets wiped away again never reaches anyone else.", c: "From READ COMMITTED upwards, nobody reads uncommitted data. So a change that is rolled back never reaches anyone else." }],
    skew: [{ e: "Each guard checks first, and each writes on a line of their own. Nothing asks later if what they saw is still true, so together they can leave the pool without a guard.", c: "Both check the same rows, and each changes a different one. Nothing asks later if the old reads are still true, so together they can break the rule: a <b>write skew</b>." },
      { e: "This rule asks at the end: is what you saw still true? If not, you start again and decide with the new facts. So one guard always stays.", c: "SERIALIZABLE also looks at what a transaction has read. If no order \"one after the other\" fits any more, one of them fails, and its retry sees the new values. So one guard always stays." }],
  };
  const late = ({ story, level }) => story === "dirty" ? level !== "ru" : story === "skew" ? level === "sr" : photo(level);   // does the rule prevent this?
  const count = ph => ({ q: { e: `${ph ? "No photos this time. " : ""}The board says 10. Three people each let one visitor in: all three look first, then all three write. What does it say now?`, c: "n is 10. Three transactions at READ COMMITTED each SELECT n first, and only then does each one write :n + 1. What is n at the end?" }, opts: ["11", "12", "13"], a: 0,
    why: { e: "All three do the same sum, 10 plus 1, and write 11 over each other. So two visitors are lost, not one.", c: "All three hold :n = 10 and write 11, one over the other. So two of the three updates are lost, not one." } });
  const QUIZ = {
    twice: { q: { e: "You add up all prices in a shop while somebody changes the tags. What gives a sum that was true at one moment?", c: "A report adds up all accounts with many SELECTs while people move money. What gives a total that was true at one moment?" },
      opts: [{ e: "Going from tag to tag as fast as you can", c: "READ COMMITTED, as fast as possible" }, { e: "Adding up from one photo of all tags", c: "REPEATABLE READ for the whole report" }, { e: "Adding up twice and taking the second sum", c: "READ COMMITTED, run twice, take the second total" }], a: 1,
      why: { e: "On a photo, all tags are from the same moment. If you walk, one tag can change behind you and the next one ahead of you: the sum mixes old and new prices.", c: "One snapshot means that all rows are from the same moment. At READ COMMITTED each SELECT takes a new look, so the total can mix old and new balances." } },
    dirty: { q: { e: "Which of these is like trusting a note that isn't finished?", c: "Which of these is a dirty read?" },
      opts: [{ e: "Asking for a price twice, and it has changed in between", c: "T2 reads twice, and T1 has committed in between" }, { e: "Reading the news in a paper from yesterday", c: "T2 reads its snapshot, and T1 has committed since" }, { e: "Telling a score while the goal is still being checked", c: "T2 reads a value that T1 can still roll back" }], a: 2,
      why: { e: "The goal may still be taken back. The old news and both prices were true once: they are old or changed, but never unfinished.", c: "A value that is rolled back never counted. In the other two cases, T2 only gets committed values: a newer one, or an older one." } },
    skew: { q: { e: "Two biscuits are left, and one must stay in the jar. Two children look, see two, and each takes one. What would have helped?", c: "Two transactions count the rows that are \"on\", see 2, and each switches off a different row. What helps at READ COMMITTED?" },
      opts: [{ e: "Looking into the jar twice before taking one", c: "Sending the SELECT twice before the UPDATE" }, { e: "Holding the jar while you look and take", c: "Locking the counted rows with FOR UPDATE" }, { e: "Making sure that each takes a different biscuit", c: "An atomic UPDATE that touches only your own row" }], a: 1,
      why: { e: "Then the second child looks after the first one is done, and sees only one biscuit. They did take different ones: that's why nobody noticed.", c: "Then the second one has to wait, and counts again after the first COMMIT. Different rows are the problem here: no lock was in the way." } },
  };
  const turns = o => [...o].map(c => c === "M" ? M : T);
  const src = ({ story, level }) => {
    const B = `BEGIN ISOLATION LEVEL ${LV[level]};\n`, both = "-- Mia and Tom both send this\n" + B;
    if (story === "lost") return both + "SELECT visitors FROM pool;\n-- the program keeps this number as :n\nUPDATE pool SET visitors = :n + 1;\nCOMMIT;";
    if (story === "atomic") return both + "UPDATE pool SET visitors = visitors + 1;\nCOMMIT;";
    if (story === "skew") return both + "SELECT COUNT(*) FROM guards\nWHERE duty = 'on';\n-- the program goes on if it got 2 or more\nUPDATE guards SET duty = 'off'\nWHERE name = :me;\nCOMMIT;";
    if (story === "twice") return "-- Mia\n" + B + "UPDATE pool SET places = places - 1;\nCOMMIT;\n\n-- Tom\n" + B + "SELECT places FROM pool;  -- for the poster\nSELECT places FROM pool;  -- for the door\nCOMMIT;";
    return "-- Mia\n" + B + "UPDATE pool SET status = 'closed';\nROLLBACK;\n\n-- Tom\n" + B + "SELECT status FROM pool;\nCOMMIT;";
  };
  const line = (inp, p, k) => {   // the line of step k of this person
    const L = src(inp).split("\n"), from = L.findIndex(l => l === "-- " + p), op = ST[inp.story].ops[p][k], w = { r: "SELECT", w: "UPDATE", c: "COMMIT", b: "ROLLBACK" }[op];
    const nth = [...ST[inp.story].ops[p].slice(0, k)].filter(x => x === op).length, at = L.map((l, i) => [l, i]).filter(([l, i]) => i > from && l.startsWith(w))[nth][1] + 1;
    return (L[at] || "").startsWith("WHERE") ? [at, at + 1] : [at];
  };

  function play(inp, add) {
    const { story, level } = inp, S = ST[story], ph = photo(level), begin = src(inp).split("\n").findIndex(l => l.startsWith("BEGIN")) + 1;
    const s = { db: { ...S.db }, ver: Object.fromEntries(Object.keys(S.db).map(k => [k, 0])), draft: {}, p: {}, at: -1, now: null, msg: null, n: 0, end: null, asked: [], again: 0 };
    const fresh = () => ({ pc: 0, snap: null, base: null, saw: [], wrote: null, st: "" }); s.p[M] = fresh(); s.p[T] = fresh();
    const ask = (k, q) => s.asked.includes(k) || s.asked.length > 3 ? null : (s.asked.push(k), q), say = (p, e, c, q) => add(line(inp, p, s.now2), s, e, c, q);
    const see = S.see, C = v => `<code>${v}</code>`, keys = Object.keys(S.db);
    const view = D => story === "skew" ? keys.filter(k => D[k] === "on").length : D[keys[0]];
    const start = p => { const q = s.p[p]; if (ph && !q.snap) { q.snap = { ...s.db }; q.base = { ...s.ver }; return true; } return false; };
    const lose = (p, atEnd, Q) => {   // start again: throw away what they had
      const O = other(p), key = Object.keys(s.draft).find(k => s.draft[k].by === p); if (key) delete s.draft[key];
      s.again++; s.p[p] = { ...fresh(), st: "again" }; s.msg = null;
      say(p, atEnd ? `Before finishing, ${p} compares the board with the photo: ${O} has changed something that ${p} relied on. So ${p} wipes ${HER[p]} own note away and must start again.` : `${O} has changed this line since ${p}'s photo. With this rule, nobody may write on a line that is newer than their photo, so ${p} must start again.`,
        `<b>ERROR: could not serialize access</b>. ${atEnd ? `A row that ${p} read was changed by ${O}, so no order "one after the other" fits.` : `The row was changed after ${p}'s snapshot.`} The database rolls back ${p}'s transaction, and the program must send it again.`, Q);
      s.p[p].st = "again"; wake(O);
    };
    const wake = p => { if (s.p[p].st === "wait") { s.p[p].st = ""; turn(p, true); } };
    const turn = (p, woke) => {
      const q = s.p[p], O = other(p), op = S.ops[p][q.pc]; s.now = p; s.now2 = q.pc; s.msg = null; s.n++;
      if (q.st === "wait") return say(p, `${p} still waits for ${O}. This turn is lost, and ${p} will catch up later.`, `${p}'s <code>UPDATE</code> is still waiting for ${O}'s lock. Nothing else in this transaction can run.`);
      const redo = q.st === "again"; if (redo) q.st = ""; const took = start(p);
      if (op === "r") {
        const D = ph ? q.snap : level === "ru" ? { ...s.db, ...Object.fromEntries(Object.entries(s.draft).map(([k, d]) => [k, d.v])) } : s.db, v = view(D), old = view(s.db), half = view({ ...s.db, ...Object.fromEntries(Object.entries(s.draft).map(([k, d]) => [k, d.v])) });
        const before = q.saw[q.saw.length - 1]; q.saw.push(v); s.msg = took ? { a: "r0", b: "s" + p, v } : { a: ph ? "s" + p : "r0", b: p, v };
        const opts = L => L.map(x => ({ e: see(x), c: String(x) }));
        let Q = null;
        if (half !== old && !ph) Q = ask("dirty", { q: { e: `${O} has started to write, but isn't done. ${p} looks now. What does ${p} see?`, c: `${O} has written but not committed. ${p} reads at ${LV[level]}${level === "ru" ? ", in a database that really has this level" : ""}. What does the SELECT return?` }, opts: opts([old, half].sort()), a: [old, half].sort().indexOf(v), why: level === "ru" ? { e: "Under this rule, everything on the board counts, even a note that may still be wiped away.", c: "READ UNCOMMITTED shows changes that may still be rolled back: a dirty read. MySQL does this. PostgreSQL treats the level like READ COMMITTED." } : { e: "A note only counts when its writer says \"done\". Until then, the old one stands.", c: "READ COMMITTED returns the last committed value, and doesn't wait for the writer." } });
        else if (before !== undefined && before !== old) Q = ask("twice", { q: { e: `${p} looks a second time. The board has changed since the first look. What does ${p} see?`, c: `${p} sends the same SELECT again. ${O} has committed in between. What comes back?` }, opts: opts([before, old].sort()), a: [before, old].sort().indexOf(v), why: ph ? { e: `${p} only looks at the photo, and a photo doesn't change.`, c: "At this level, the whole transaction reads from one snapshot." } : { e: `This rule says nothing about looking twice. ${p} gets what counts right now.`, c: "READ COMMITTED takes a new look for every statement, so one transaction can see two different values." } });
        say(p, took ? `${redo ? `${p} starts again and takes a new photo` : `${p} takes a photo of the board`}: ${see(v)}. From now on ${p} reads only from this photo.` : ph ? `${p} looks at the photo again: still ${see(v)}. ${v !== old ? `The board says ${see(old)} by now, but ${p}'s numbers fit together.` : ""}` : before !== undefined ? `${p} looks again and sees ${see(v)}. ${v !== before ? `Just now it was ${see(before)}, so the poster and the door disagree.` : "Same as before."}` : v !== old ? `${p} sees ${see(v)}. But ${O} isn't done with this note. It may still be wiped away.` : `${p} sees ${see(v)}. ${half !== old ? `${O}'s note isn't finished, so it doesn't count yet.` : story === "lost" ? `${SHE[p]} keeps this number in ${HER[p]} head and will add 1 to it.` : story === "skew" ? v > 1 ? "That's enough to go home." : `${p} is the only one left.` : ""}`,
          took ? `The snapshot is taken at the first statement${redo ? " of the new attempt" : ""}: ${C(v)}. ${ph ? `All of ${p}'s reads will use it.` : ""}` : ph ? `${p} reads ${C(v)} from the snapshot again. ${v !== old ? `The committed value is ${C(old)} now, but this transaction never sees it: no non-repeatable read.` : ""}` : before !== undefined ? `This statement sees the newest committed data: ${C(v)}. ${v !== before ? `Before, it was ${C(before)}. That's a <b>non-repeatable read</b>.` : ""}` : v !== old ? `${p} gets ${C(v)}, which isn't committed. That's a <b>dirty read</b>.` : `${p} gets ${C(v)}, ${story === "skew" ? "counted from the committed rows" : "the last committed value"}. ${half !== old ? `${O}'s ${C(half)} is hidden.` : story === "lost" ? `The program now has ${C(":n = " + v)}. Reading takes no lock on the row.` : story === "skew" && v > 1 ? "That's 2 or more, so the program goes on." : ""}`, Q);
      } else if (op === "w") {
        const key = story === "skew" ? PC[p] : keys[0], d = s.draft[key];
        if (story === "skew" && q.saw[q.saw.length - 1] < 2) { q.pc++; return say(p, `${p} is the only guard on duty, so ${p} stays. Nothing to write.`, `The count is ${C(1)}, so the program skips the <code>UPDATE</code>. The rule holds.`); }
        if (d) {
          q.st = "wait"; s.msg = { a: p, b: "r0", v: "?", stop: .5 };
          return say(p, `${p} wants to write on the same line. But ${O} still has it, so ${p} has to wait until ${O} is done.`, `${O}'s uncommitted <code>UPDATE</code> holds a lock on this row. Writers block writers at every level, so ${p} waits.`, ask("lock", { q: { e: `${p} wants to write now, but ${O}'s note on this line isn't finished. What happens?`, c: `${p} sends the UPDATE. ${O} has changed the same row and not committed. What happens?` }, opts: [{ e: `${p} writes over it`, c: "It overwrites the row" }, { e: `${p} waits for ${O}`, c: `It waits for ${O}'s lock` }, { e: `${O} has to stop`, c: `${O} gets an error` }], a: 1, why: { e: "Two people can't write on one line at the same time. All four rules agree on that.", c: "The row is locked until the first transaction ends. That holds at all four levels." } }));
        }
        if (ph && s.ver[key] !== q.base[key]) return lose(p, false, ask("newer", { q: { e: `${O} is done, and the line has changed since ${p}'s photo. What happens to ${p}?`, c: `${O} has committed a newer version of the row. ${p}'s snapshot is older. What does ${p}'s UPDATE do in PostgreSQL?` }, opts: [{ e: `${p} must start again`, c: "It fails, and the transaction must be retried" }, { e: `${p} writes over it`, c: "It overwrites the row" }, { e: `${p} writes nothing and is done`, c: "It changes 0 rows and goes on" }], a: 0, why: { e: `${p}'s photo is out of date. Starting again is the only way to work with the real number.`, c: "PostgreSQL refuses to change a row that is newer than the snapshot. That's how REPEATABLE READ stops a lost update." } }));
        const cur = s.db[key], v = story === "lost" ? q.saw[q.saw.length - 1] + 1 : story === "atomic" ? cur + 1 : story === "twice" ? cur - 1 : story === "dirty" ? "closed" : "off", stale = story === "lost" && v !== cur + 1;
        s.draft[key] = { v, by: p }; q.wrote = key; s.msg = { a: p, b: key === keys[1] ? "r1" : "r0", v }; const go = woke ? `${O} is done, so ${p} can write. ` : took && !woke ? `${p} takes a photo first. ` : "", goC = woke ? `The lock is free. ` : "";
        say(p, go + (story === "lost" ? `${p} writes ${v}: the ${v - 1} from before, plus 1. ${stale ? `But the board already says ${cur}, and ${p} doesn't look again.` : level === "ru" ? "With this rule, the note counts at once." : `The note counts once ${p} says "done".`}` : story === "atomic" ? `${p} adds one stroke to what is there now: ${v}. No number from before is needed.` : story === "twice" ? `${p} sells a place and starts to write ${v}.` : story === "dirty" ? `${p} starts to write "closed" on the board.` : `${p} saw two guards, so ${SHE[p].toLowerCase()} writes "off duty" next to ${HER[p]} own name. Each guard has a different line, so nobody has to wait.`),
          goC + (story === "lost" ? `${C(`:n + 1 = ${v}`)}. ${stale ? `The row holds ${C(cur)} by now, but <code>:n</code> is old. ${O}'s change gets overwritten.` : "The new value isn't committed yet, and the row is locked."}` : story === "atomic" ? `The database reads the row and adds 1 in <b>one step</b>: ${C(v)}. The program holds no old number.` : story === "skew" ? `${p} changes only the row ${C(PC[p])}. The two rows are different, so no lock is in the way.` : `The new value ${C(v)} isn't committed. The row is locked for other writers.`), stale ? ask("stale", { q: { e: `Now ${p} writes. The board says ${cur}. Which number does ${p} write?`, c: `Now ${p}'s UPDATE runs. The row holds ${cur}. Which value does it write?` }, opts: [String(cur + 1), String(v)], a: 1, why: { e: `${p} did the sum with the ${v - 1} from before. Nobody told ${p} to look again.`, c: `The program sends :n + 1, and :n is still ${v - 1}. The database can't know that it's old.` } }) : null);
      } else {
        const key = q.wrote, base = ph && key ? keys.filter(k => s.ver[k] !== q.base[k]) : [], other2 = story === "skew" && key && s.ver[PC[O]] > 0, clash = level === "sr" && base.length > 0;
        const Q = other2 ? ask("skew", { q: { e: `${O} has gone home. Now ${p} wants to be done too. Does the rule for the board stop ${HER[p] === "her" ? "her" : "him"}?`, c: `${O} has committed "off". ${p} commits now. What does ${LV[level]} do?` }, opts: [{ e: `Yes, ${p} has to start again`, c: "Error: the transaction must be retried" }, { e: `No, ${p} may leave too`, c: "The COMMIT succeeds" }], a: clash ? 0 : 1, why: clash ? { e: `${p} relied on ${O} being there, and the check at the end notices that this is no longer true.`, c: "SERIALIZABLE also looks at what a transaction has read, not only at what it writes." } : { e: ph ? `This rule only checks the line that ${p} writes on. Nobody else touched that line.` : `Nobody checks if what ${p} saw is still true.`, c: ph ? "A snapshot level only checks for two writes to the same row. These are two different rows." : "This level never checks old reads again." } }) : null;
        if (clash) { if (Q) say(p, `${p} is ready to say "done".`, `${p} is ready to commit.`); return lose(p, true, Q); }
        if (op === "b") { delete s.draft[key]; q.wrote = null; } else if (key) { s.db[key] = s.draft[key].v; s.ver[key]++; delete s.draft[key]; }
        q.st = "done"; q.pc++; const v = key ? s.db[key] : null, blind = ph && s.p[O].snap && s.p[O].st !== "done";   // blind: the other one goes on with an older photo
        say(p, op === "b" ? `${p} notices the mistake and wipes the note away. The board says "open", as if nothing had happened.` : key ? `${p} says "done". ${story === "skew" ? blind ? `The board says that ${p} is off duty, but ${O}'s photo doesn't show it.` : `From now on, ${p} is off duty for everyone who looks.` : blind ? `Now ${v} counts, but ${O}'s photo doesn't show it.` : `Now ${v} counts for everyone.`}` : `${p} is done${story === "skew" ? " and stays on duty" : ""}.`, op === "b" ? `<code>ROLLBACK</code>: "closed" was never committed. The row is unlocked.` : key ? `<code>COMMIT</code>: ${C(story === "skew" ? `${PC[p]} = off` : v)} is final, and the lock is gone.` : `<code>COMMIT</code>. ${p} changed nothing.`, Q);
        return wake(O);
      }
      q.pc++;
    };
    s.now2 = 0;
    add([begin], s, S.e, { lost: "Both read, add 1 in the program, and write back. Is every visitor counted?", atomic: "Same job, but the database does the sum itself. No number travels to the program and back.", twice: "Tom reads the same row twice in one transaction, while Mia changes it. Do the two reads agree?", dirty: "Mia changes the row and then rolls back. Tom reads somewhere in between. What does the SELECT return?", skew: "Both check the same rule, then each writes a different row. Each transaction is correct on its own." }[story]);
    const O = turns(inp.order); O.forEach((p, i) => { s.at = i; if (s.p[p].st !== "done") turn(p); }); s.at = O.length;
    for (let g = 0; g < 20; g++) { const p = [M, T].find(x => s.p[x].st !== "done" && s.p[x].st !== "wait"); if (!p) break; turn(p); }
    s.now = null; s.msg = null; return s;
  }
  const out = s => ({ board: s.db, saw: [s.p[M].saw, s.p[T].saw] });
  const queue = story => { const o = [...ST[story].first].sort(), a = o.join(""), b = o.reverse().join(""); return [a, b].map(order => out(play({ story, level: "sr", order }, () => {}))); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  PLAY({
    id: "db.isolation",
    lang: "sql",
    code: src,
    name: { e: "One whiteboard, two people at the same moment", c: "Isolation levels and what each one prevents" },
    aim: { e: "See how a rule for a shared board keeps one person from wiping out another's work.", c: "See how an isolation level stops a lost update." },
    link: { e: "Mia and Tom are two transactions, the board is the database. The rule is the isolation level: it says what each one sees of the other's work.", c: "The isolation level decides what one transaction sees of others that run at the same time. Stricter levels prevent more, and sometimes demand a retry." },
    story: { e: "At a swimming pool, Mia and Tom use one whiteboard at the same moment. A rule says which notes count.", c: "Two transactions overlap. The <b>isolation level</b> decides what each one sees of the other." },
    task: i => START[i.story],
    press: { e: "Press a turn: it changes places with the other person's next turn.", c: "Press a statement: it changes places with the other transaction's next one." },
    watch: i => photo(i.level) ? { e: "The photo under each person. Does it still match the board?", c: "The snapshot of each transaction. Does it still match the table?" } : WATCH[i.story],
    got: i => GOT[i.story][late(i) ? 1 : 0],
    quiz: i => QUIZ[i.story] || count(photo(i.level)),
    start: { story: "lost", level: "rr", order: "MTMTMT" },
    turn: { inp: { story: "lost", level: "rc", order: "MTMTMT" }, e: "The same turns, but only the rule \"Only finished notes\". What does the board say at the end?", c: "The same order at READ COMMITTED. Which value is in the row at the end?" },
    inputs: [
      { k: "level", n: { e: "Rule for the board", c: "Isolation level" }, t: "pick", opts: [["ru", { e: "All notes count", c: "Read uncommitted" }], ["rc", { e: "Only finished notes", c: "Read committed" }], ["rr", { e: "Photo first", c: "Repeatable read" }], ["sr", { e: "Photo, then check", c: "Serializable" }]] },
      { k: "story", n: { e: "What they do", c: "Transactions" }, t: "pick", opts: [["lost", { e: "Count visitors", c: "Read, then write" }], ["atomic", { e: "Add a stroke", c: "Atomic update" }], ["twice", { e: "Look twice", c: "Read twice" }], ["dirty", { e: "Wipe a mistake", c: "Roll back" }], ["skew", { e: "Go home", c: "On-call check" }]] },
    ],
    fix(n, k) { if (k === "story") n.order = ST[n.story].first; return n; },
    restart: true,
    tries: [
      { n: { e: "Both guards want to leave", c: "Write skew" }, inp: { story: "skew", level: "rr", order: ST.skew.first } },
      { n: { e: "A note that was a mistake", c: "Dirty read" }, inp: { story: "dirty", level: "ru", order: ST.dirty.first } },
      { n: { e: "Two looks, two numbers", c: "Non-repeatable read" }, inp: { story: "twice", level: "rc", order: ST.twice.first } },
    ],
    random(r) { const story = Object.keys(ST)[Math.floor(r() * 5)], o = [...ST[story].first]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { story, level: Object.keys(LV)[Math.floor(r() * 4)], order: o.join("") }; },
    hint: { e: "Press one of the turns at the top: it changes places with the other person's next turn. Then try the same order with another rule for the board.", c: "Press a statement: it changes places with the other transaction's next one. Then run the same order at another level." },
    run(inp, add) {
      const s = play(inp, add), R = out(s), Q = queue(inp.story), k = Q.findIndex(x => same(x, R)), S = ST[inp.story], apart = /^(M+T+|T+M+)$/.test(inp.order), ok = k >= 0;
      s.end = { Q, R, ok };
      const why = { lost: `Two visitors came in, but the board says ${R.board.visitors}, not 43. One is lost, although nobody made a mistake.`, twice: `Tom's poster says ${R.saw[1][0]} and the door says ${R.saw[1][1]}. If they had come one after the other, that couldn't happen.`, dirty: `Tom tells everyone "closed", but the pool was open all the time.`, skew: "Both guards are gone, and nobody watches the pool. Yet each of them looked first and saw two on duty." }[inp.story];
      const next = { lost: "With a rule that uses photos, somebody would have noticed it.", twice: "On a photo, both looks would have given the same number.", dirty: "With \"Only finished notes\", Tom would have read \"open\".", skew: "Nobody asked again if that was still true." }[inp.story];
      const nextC = { lost: "PostgreSQL's REPEATABLE READ prevents it, and so does the atomic update.", twice: "REPEATABLE READ prevents it.", dirty: "READ COMMITTED prevents it. PostgreSQL never shows a dirty read, at any level.", skew: "A snapshot alone doesn't prevent it." }[inp.story];
      add(null, s, ok ? `Good: the same as if ${k ? T : M} had been first and ${k ? M : T} after. ${s.again ? "It took a second try, but nothing went wrong. " : ""}${apart ? "No wonder, because the turns didn't mix." : "The turns were mixed, and it still fits."}` : `${why} ${next}`,
        ok ? `Equal to the serial order ${k ? "Tom, Mia" : "Mia, Tom"}. ${s.again ? "The price was a retry. " : ""}${apart ? "The transactions didn't overlap, so any level would do." : "The transactions overlapped, and it still fits."}` : `No serial order gives this result: a <b>${S.name}</b>. ${LV[inp.level]} allows it. ${nextC}`);
      return { ...R, again: s.again };
    },
    draw(s, { inp, code: C }) {
      const S = ST[inp.story], keys = Object.keys(S.db), O = turns(inp.order), n = { [M]: 0, [T]: 0 }, W = C ? { r: "SELECT", w: "UPDATE", c: "COMMIT", b: "ROLLBACK" } : { r: "looks", w: "writes", c: "done", b: "wipes" };
      const lab = { visitors: "Visitors", places: "Free places", pool: "Pool", mia: M, tom: T }, FACE = { [M]: "woman", [T]: "man" }, ph = photo(inp.level), skew = inp.story === "skew", N = [], E = [];
      const word = v => skew && !C ? `${v} duty` : v, count = D => keys.filter(k => D[k] === "on").length, show = D => C || !skew ? keys.map(k => D[k]).join(", ") : keys.filter(k => D[k] === "on").map(k => lab[k]).join(", ") || "nobody";
      const bad = s.end && !s.end.ok, k = s.end ? s.end.Q.findIndex(x => same(x, s.end.R)) : 0, at = !s.end ? "" : bad ? "bad" : "ok", onBoard = inp.story !== "twice" && inp.story !== "dirty";   // at the end: what went wrong is on the board, or in what Tom saw
      const bw = C ? { lost: 116, atomic: 116, twice: 108, dirty: 126, skew: 96 }[inp.story] : { lost: 108, atomic: 108, twice: 122, dirty: 96, skew: 116 }[inp.story], py = skew ? 58 : 28;
      keys.forEach((k, i) => { const d = s.draft[k]; N.push({ k: "r" + i, x: 160, y: 26 + i * 66, box: true, bw, v: C ? `${k === "pool" ? "status" : k} = ${s.db[k]}` : `${lab[k]}: ${word(s.db[k])}`,
        sub: d ? `${d.v}, ${C ? "uncommitted" : "not finished"}${skew ? "" : ` (${d.by})`}` : bad && onBoard && !skew ? `${C ? "in any serial order:" : "should be"} ${s.end.Q[0].board[k]}` : "", cls: d ? "wait" : onBoard ? at : "" }); });
      for (const [p, x] of [[M, 36], [T, 284]]) {
        const q = s.p[p], saw = q.saw.length ? (C ? "read " : "saw ") + q.saw.join(", ") : "", wrong = bad && !onBoard && p === T;
        N.push({ k: p, x, y: py, pic: C ? "laptop" : FACE[p], pw: 48, v: p, sub: q.st === "wait" ? "waits" : q.st === "again" ? (C ? "error, retry" : "starts again") : saw, cls: wrong ? "bad" : q.st === "wait" ? "wait" : q.st === "again" ? "bad" : s.now === p ? "on" : q.st === "done" ? "ok" : "" });
        if (ph) N.push({ k: "s" + p, x, y: py + 92, pic: C ? "camera" : "photo", pw: 40, v: !q.snap ? "none yet" : C || !skew ? show(q.snap) : `${count(q.snap)} on duty`, sub: C ? "snapshot" : `${p}'s photo`, cls: !q.snap ? "dim" : s.msg && s.msg.a === "s" + p ? "on" : "seen" });
        keys.forEach((k, i) => E.push({ a: p, b: "r" + i, cls: s.now === p && s.msg && s.msg.b !== "s" + p && [s.msg.a, s.msg.b].includes("r" + i) ? "on" : "" }));
        if (s.msg && s.msg.b === "s" + p) E.push({ a: "r0", b: "s" + p, dir: true, cls: "on" });
      }
      const rule = { ru: "all notes count, finished or not", rc: "only finished notes count", rr: "take a photo first, read only from it", sr: "photo first, and a check at the end" }[inp.level];
      return [
        { t: "cells", k: "turns", cap: C ? "The statements, from left to right" : "The turns, from left to right", can: C ? "Press a statement to swap it with the next" : "Press a turn to swap it with the next", items: O.map((p, i) => { const j = n[p]++, op = S.ops[p][j]; return { k: p + j, v: p, sub: W[op], ...(C ? {} : { pic: FACE[p] }), tap: "t" + i, lbl: `${p} ${W[op]}. Press to swap with the next turn of ${other(p)}`, cls: i === s.at ? "on" : i < s.at ? "seen" : "" }; }) },
        { t: "graph", k: "board", w: 320, h: py + (ph ? 150 : 62), mw: 460, cap: C ? `Isolation level: ${LV[inp.level]}` : `Rule: ${rule}`, alt: C ? "Two transactions and the table" : "Mia, Tom and the whiteboard", nodes: N, edges: E, msgs: s.msg && s.msg.a[0] !== "s" ? [{ k: s.n, ...s.msg }] : [] },
        { t: "table", k: "check", more: true, cap: !s.end ? (C ? "Both serial orders, and this run" : "What comes out one after the other, and this time") : bad ? (C ? "This run matches no serial order" : "This time, it's like neither of the two") : C ? `This run matches ${k ? "Tom, then Mia" : "Mia, then Tom"}` : `This time, it's like "${k ? T : M} first"`,
          cols: ["", C ? "table" : skew ? "On duty" : "Board", C ? "Mia read" : "Mia saw", C ? "Tom read" : "Tom saw"], rows: [...queue(inp.story).map((x, i) => [C ? ["Mia, then Tom", "Tom, then Mia"][i] : ["Mia first", "Tom first"][i], x, ""]), [C ? "this run" : "This time", out(s), at]].map(([h, x, cls], i) => ({ k: i, cells: [h, show(x.board), x.saw[0].join(", ") || "-", x.saw[1].join(", ") || "-"], cls })) },
      ];
    },
    tap(k, s, inp) {
      const i = +k.slice(1), o = [...inp.order]; let j = o.findIndex((c, x) => x > i && c !== o[i]); if (j < 0) for (let x = i - 1; x >= 0 && j < 0; x--) if (o[x] !== o[i]) j = x;
      [o[i], o[j]] = [o[j], o[i]]; inp.order = o.join(""); return { inp };
    },
    goals: [
      { n: { e: "Count visitors with \"Only finished notes\", and change the turns so that both are counted", c: "Read, then write at READ COMMITTED: find an order without a lost update" }, hint: { e: "A visitor gets lost when both look before anyone has written. What order avoids that?", c: "An update gets lost when both read before anyone has committed. What order avoids that?" }, how: { e: "All of Mia's turns come first, then all of Tom's. So Tom looks at a board that already says 42, and writes 43.", c: "All of Mia's statements come first, then all of Tom's. So Tom reads the committed 42 and writes 43." }, ok: x => x.end && x.inp.story === "lost" && x.inp.level === "rc" && x.s.end.ok, by: { inp: { story: "lost", level: "rc", order: "MMMTTT" } } },
      { n: { e: "Let both guards look before anyone writes, and still one of them stays", c: "On-call check: both read before anyone writes, and still one stays on duty" }, hint: { e: "Which rule asks at the end if what you saw is still true?", c: "Which level also checks what a transaction has read?" }, how: { e: "With \"Photo, then check\", the second guard isn't allowed to finish, because the first one has left. So the second starts again, sees only one guard, and stays.", c: "With SERIALIZABLE, the second COMMIT fails, because a row it has read was changed. The retry counts only 1 guard, so it skips the UPDATE." }, ok: x => x.end && x.inp.story === "skew" && Object.values(x.result.board).includes("on") && x.inp.order[0] !== x.inp.order[1], by: { inp: { story: "skew", level: "sr", order: "MTMTMT" } } },
      { n: { e: "Mix the turns, avoid the photo, and still count both visitors whatever the order", c: "Interleaved updates at READ COMMITTED, and still 43, without a snapshot" }, hint: { e: "The trouble is the sum in their heads. What else could they do with a visitor?", c: "The trouble is the old number in the program. Who else could do the adding?" }, how: { e: "With \"Add a stroke\", each of them adds to what is there at that moment. Nobody carries an old number around, so every order gives 43.", c: "With visitors = visitors + 1, the database reads and adds in one step. No old number waits in a program, so every order gives 43." }, ok: x => x.end && x.inp.story === "atomic" && !photo(x.inp.level) && x.result.board.visitors === 43 && /MT+M|TM+T/.test(x.inp.order), by: { inp: { story: "atomic", level: "rc", order: "MTMT" } } },
    ],
    think: ["Look for <b>read, decide, write</b>. Then ask: what if someone changes it right after I read?", "Test a result like this: would <b>any order, one after the other</b>, give the same? If not, it's an anomaly.", "Let the database do the sum in one step (<code>n = n + 1</code>), or lock what you rely on with <code>SELECT ... FOR UPDATE</code>.", "Strict levels say no sometimes. So write the retry into your program."],
    life: ["Two people buy the last ticket: both were told that one is left.", "Two people edit the same text file on a shared drive, and the second one to save wipes out the work of the first.", "A like counter that shows fewer likes than people who pressed the button."],
    map: [["The whiteboard", "The table, with its last committed values"], ["Someone's visit to the board, from first look to \"done\"", "A transaction"], ["A note that isn't finished", "An uncommitted change"], ["All notes count", "READ UNCOMMITTED"], ["Only finished notes", "READ COMMITTED"], ["Photo first", "REPEATABLE READ, one snapshot"], ["Photo, then check", "SERIALIZABLE"], ["Start again", "The error, and the retry in your program"]],
    limit: "Databases differ. This model behaves like PostgreSQL at REPEATABLE READ: it stops the second writer with an error. MySQL's REPEATABLE READ lets this lost update happen. PostgreSQL treats READ UNCOMMITTED like READ COMMITTED, so nobody gets a dirty read there. And its SERIALIZABLE finds conflicts in a cleverer way than comparing at the end. A phantom, a new row that appears in a repeated search, isn't shown here.",
    pre: `DB = {"lost": {"visitors": 41}, "atomic": {"visitors": 41}, "twice": {"places": 4}, "dirty": {"pool": "open"}, "skew": {"mia": "on", "tom": "on"}}
OPS = {"lost": ("rwc", "rwc"), "atomic": ("wc", "wc"), "twice": ("wc", "rrc"), "dirty": ("wb", "rc"), "skew": ("rwc", "rwc")}
def simulate(story, level, order):
    db, draft, ver, again = dict(DB[story]), {}, {k: 0 for k in DB[story]}, 0
    new = lambda: {"pc": 0, "snap": None, "base": None, "saw": [], "wrote": None, "st": ""}
    P, first = [new(), new()], list(db)[0]
    look = lambda d: sum(v == "on" for v in d.values()) if story == "skew" else d[first]
    def abort(i):
        nonlocal again
        for k in [k for k in draft if draft[k][1] == i]: del draft[k]
        P[i] = new(); again += 1; wake(1 - i)
    def wake(i):
        if P[i]["st"] == "wait": P[i]["st"] = ""; turn(i)
    def turn(i):
        p = P[i]
        if p["st"]: return
        if level in ("rr", "sr") and p["snap"] is None: p["snap"], p["base"] = dict(db), dict(ver)
        op = OPS[story][i][p["pc"]]
        if op == "r": p["saw"].append(look(p["snap"] or ({**db, **{k: d[0] for k, d in draft.items()}} if level == "ru" else db)))
        elif op == "w":
            k = ("mia", "tom")[i] if story == "skew" else first
            if story == "skew" and p["saw"][-1] < 2: p["pc"] += 1; return
            if k in draft: p["st"] = "wait"; return
            if p["base"] and p["base"][k] != ver[k]: return abort(i)
            draft[k] = ({"lost": lambda: p["saw"][-1] + 1, "atomic": lambda: db[k] + 1, "twice": lambda: db[k] - 1, "dirty": lambda: "closed", "skew": lambda: "off"}[story](), i); p["wrote"] = k
        else:
            k = p["wrote"]
            if level == "sr" and k and p["base"] != ver: return abort(i)
            if k:
                v = draft.pop(k)[0]
                if op == "c": db[k] = v; ver[k] += 1
            p["st"] = "done"; wake(1 - i); return
        p["pc"] += 1
    for c in order: turn("MT".index(c))
    while any(p["st"] != "done" for p in P): turn(next(i for i in (0, 1) if P[i]["st"] == ""))
    return {"board": db, "saw": [P[0]["saw"], P[1]["saw"]], "again": again}`,
    py: i => `simulate("${i.story}", "${i.level}", "${i.order}")`,
  });
})();
// ==== db.mvcc ====
// MVCC: nothing is overwritten. Every change is a new slip, and each reader sees only the slips that were finished when they came.
(() => {
  const KEYS = ["shed", "hall"], NAMES = ["Ana", "Ben", "Cleo", "Dan", "Eva", "Finn"], SHE = ["Ana", "Cleo", "Eva"], AMT = [4, 2, 3, 1, 5], ALL = 15, ROOM = 4;
  const FIRST = ["new", "r2", "move", "done", "r2", "new", "r4", "r4", "tidy", "r2", "tidy"];
  const C = v => `<code>${v}</code>`, set = L => `{${L.join(", ")}}`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], slips = n => n === 1 ? "1 old slip" : n + " old slips";
  const sees = (snap, x) => snap.includes(x.made) && !(x.gone && snap.includes(x.gone));
  const newest = (s, k) => s.rows[k][s.rows[k].length - 1], total = r => r.saw.shed && r.saw.hall ? r.saw.shed.v + r.saw.hall.v : null;
  const she = n => SHE.includes(n) ? "she" : "he", her = n => SHE.includes(n) ? "her" : "his", Cap = w => w[0].toUpperCase() + w.slice(1);
  const nums = L => L.length < 2 ? `only number ${L[0]}` : L.length < 5 ? `numbers ${and(L)}` : `all ${L.length} numbers on the "Done" list`, few = (L, n = 0) => { const t = (n ? ["…"] : []).concat(L.slice(n)).join(", "); return t.length > 10 ? few(L, n + 1) : t; };   // a long list shows its last numbers
  const sum = r => { const a = KEYS.map(k => r.saw[k] ? r.saw[k].v : "?"); return `${a.join(" + ")}${total(r) === null ? "" : " = " + total(r)}`; };
  const ask = (s, k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q);

  function act(s, key, add, inp) {
    const each = inp.level === "st", snapOf = L => L.length > 1 ? "the snapshots of " + and(L) : L[0] + "'s snapshot"; s.ev = key; s.now = null;
    if (key === "new") {
      if (s.R.length > 2) { s.ev = "full"; return add(null, s, "Three people are here already. Press one of them until they go home, then the next one can come.", "Three readers are enough for this picture. Press one until its transaction ends."); }
      const r = { id: ++s.last, n: NAMES[s.count++ % 6], snap: each ? null : s.done.slice(), saw: {} }; s.R.push(r); s.now = r.id;
      return add([6, 7], s, `${r.n} comes to add up the slips and draws number ${r.id}. ${each ? `${Cap(she(r.n))} keeps no card: ${she(r.n)} will check the "Done" list again before each look.` : `On ${her(r.n)} card, ${she(r.n)} notes who is <b>done</b> at this moment: ${nums(r.snap)}.`}`, `${C("begin()")} gives ${r.n} the id ${r.id}. ${each ? "<code>snap</code> is <code>None</code>: every read will take a new look at <code>done</code>." : `The snapshot is a <b>copy</b> of ${C("done")}: ${C(set(r.snap))}. What commits later isn't in it.`}`);
    }
    if (key === "move") {
      if (s.W) { s.last++; s.ev = "busy"; return add([14, 15, 16], s, `Lea wants to move balls too. But the newest slips are Omar's, and he isn't done, so <b>Lea has to wait</b> and comes back later. Press "Finish the move".`, `The newest version was made by ${C(s.W.id)}, which isn't in ${C("done")}. Readers never wait, but <b>writers still wait for writers</b>.`); }
      if (s.rows.shed.length >= ROOM) { s.ev = "full"; return add(null, s, `Each place has room for ${ROOM} slips, and no more. Press "Tidy up" first. If that doesn't help, someone with an old card is still here.`, `This picture has room for ${ROOM} versions of a row. Run ${C("vacuum()")} first, and end the readers that hold it back.`); }
      const id = ++s.last, from = newest(s, "shed").v >= newest(s, "hall").v ? "shed" : "hall", to = from === "shed" ? "hall" : "shed", n = AMT[s.moves++ % 5], old = newest(s, from).v;
      const q = ask(s, "move", { q: { e: `Omar carries ${n} balls from the ${from} to the ${to}. The slip in the ${from} says ${old}. What happens to it?`, c: `Omar's transaction updates the row "${from}", which holds ${old}. What happens to the old value?` }, opts: [{ e: `Omar changes the ${old} into ${old - n}`, c: `${old - n} overwrites it` }, { e: "It goes into the bin, and a new one comes", c: "It's erased at once, and a new row takes its place" }, { e: "It stays, and a new one hangs next to it", c: `It stays, marked with gone = ${id}` }], a: 2, why: { e: `Someone may still be adding up with it. So nothing is rubbed out. The old slip only gets a note: replaced by number ${id}.`, c: "A running snapshot may still need it. An update only adds a version and marks the old one." } });
      for (const k of KEYS) { const o = newest(s, k); o.gone = id; s.rows[k].push({ v: o.v + (k === from ? -n : n), made: id, gone: null }); }
      s.W = { id, snap: each ? null : s.done.slice() }; s.now = id;
      return add([14, 15, 17, 18], s, `Omar, number ${id}, moves ${n} ${n === 1 ? "ball" : "balls"} from the ${from} to the ${to}. In each place he hangs a <b>new</b> slip next to the old one. The new ones don't count yet: he isn't done.`, `Each ${C("write()")} sets ${C("gone = " + id)} on the old version and appends a new one with ${C("made = " + id)}. ${id} isn't in ${C("done")}, so nobody else sees it.`, q);
    }
    if (key === "done") {
      if (!s.W) { s.ev = "none"; return add(null, s, "Nobody is moving balls right now. Press \"Start a move\" first.", "No writer is open. Start a move first."); }
      const id = s.W.id, H = s.R.filter(r => r.snap && !r.snap.includes(id)).map(r => r.n); s.done.push(id); s.W = null; s.now = "done";
      return add([20], s, `Omar is done, and number ${id} goes on the "Done" list. ${each ? "From now on, the new slips count for everyone." : "For everyone who comes from now on, the new slips count."} ${H.length ? `${and(H)} came earlier, so ${H.length > 1 ? "their cards stay as they are" : `${her(H[0])} card stays as it is`}.` : ""}`, `${C("commit()")} only adds ${id} to ${C("done")}. No version is touched. ${H.length ? `${snapOf(H).replace("the", "The")} ${H.length > 1 ? "were" : "was"} copied before, so ${id} isn't in ${H.length > 1 ? "them" : "it"}.` : ""}`);
    }
    if (key === "tidy") {
      const snaps = s.R.concat(s.W || []).map(r => r.snap || s.done), old = x => x.gone && s.done.includes(x.gone), dead = x => old(x) && snaps.every(p => p.includes(x.gone)), L = KEYS.flatMap(k => s.rows[k]), drop = L.filter(dead).length, held = L.filter(x => old(x) && !dead(x));
      const by = s.R.filter(r => r.snap && held.some(x => !r.snap.includes(x.gone))).map(r => r.n), here = s.R.map(r => r.n), G = [...new Set(held.map(x => x.gone))], many = held.length > 2;   // G: the numbers that replaced the slips that stay
      const q = held.length && !drop ? ask(s, "held", { q: { e: `Tidying up: ${held.length} slips have been replaced. May they go now?`, c: `vacuum() runs. ${held.length} versions are replaced, and the change is committed. Can they be removed?` }, opts: [{ e: "Yes, there are newer ones", c: "Yes, newer versions exist" }, { e: `No, ${and(by)} may look again`, c: `No, their gone isn't in ${snapOf(by)}` }, { e: many ? "Only those in the shed" : "Only the one in the shed", c: many ? "Only those in \"shed\"" : "Only the one in \"shed\"" }], a: 1, why: { e: `An old slip may go only when the newer one counts for everybody who is here. By ${by.length > 1 ? "their cards" : her(by[0]) + " card"}, it doesn't count.`, c: "A version may go only when the transaction that replaced it is in every running snapshot." } })
        : drop && here.length && !held.length ? ask(s, "free", { q: { e: `${and(here)} ${here.length > 1 ? "are" : "is"} still here. May the ${slips(drop)} go now?`, c: `${and(here)} ${here.length > 1 ? "are" : "is"} still running. Can vacuum() remove ${drop === 1 ? "the old version" : `the ${drop} old versions`}?` }, opts: [{ e: "No, not while anyone is here", c: "No, a transaction is still open" }, { e: "Yes, nobody who is here needs them", c: "Yes, no running snapshot can see them" }], a: 1, why: { e: each ? "Everyone checks the \"Done\" list before each look, so they always want the newest slip that counts." : "Everyone who is here came after the change. By their cards, the newer slips count.", c: "Being open isn't enough to hold it back. It counts what the snapshot can see." } }) : null;
      for (const k of KEYS) s.rows[k] = s.rows[k].filter(x => !dead(x)); s.held = held.length; s.heldBy = by;
      return add([22, 23, 24, 25].concat(L.some(old) ? 26 : []), s, drop ? `${slips(drop)} ${drop === 1 ? "goes" : "go"} into the bin, because nobody can need ${drop === 1 ? "it" : "them"} any more. ${held.length ? `${slips(held.length)} must stay until ${and(by)} ${by.length > 1 ? "have" : "has"} gone home.` : "Each place has only the slips that still count."}` : held.length ? `Nothing can go. ${and(by)} may look again, and ${G.length > 1 ? `numbers ${and(G)} aren't` : `number ${G[0]} isn't`} on ${by.length > 1 ? "every card" : her(by[0]) + " card"}. So the ${slips(held.length)} that ${G.length > 1 ? "they" : "it"} replaced must stay.` : `There is nothing to tidy up: ${s.W ? "Omar isn't done, so the older slips still count" : "each place has only its newest slip"}.`,
        drop ? `${drop} ${drop === 1 ? "version is" : "versions are"} removed: ${drop === 1 ? "its" : "their"} ${C("gone")} is in every running snapshot. ${held.length ? `${held.length} stay for ${and(by)}.` : "In PostgreSQL, autovacuum does this in the background."}` : held.length ? `Their ${C("gone")} isn't in ${snapOf(by)}. <b>One long transaction holds back the whole cleanup</b>, and the table grows.` : "No version has a committed <code>gone</code>, so nothing is removed.", q);
    }
    const r = s.R.find(x => "r" + x.id === key);
    if (!r) { s.ev = "none"; return add(null, s, "They have gone home already. Let a new person come, or press someone who is still here.", "That transaction has ended. Start a new reader."); }
    s.now = r.id; const k = KEYS.find(x => !r.saw[x]);
    if (!k) {
      s.R = s.R.filter(x => x !== r); s.now = null; const sn = s.R.concat(s.W || []).map(x => x.snap || s.done), free = KEYS.flatMap(x => s.rows[x]).filter(x => x.gone && s.done.includes(x.gone) && sn.every(p => p.includes(x.gone))).length;
      return add(null, s, `${r.n} goes home. ${free ? `Now nobody can need the ${slips(free)} any more.` : "Somebody else may still need the slips."}`, `${r.n}'s transaction ends, and its snapshot is gone. ${free ? `No running snapshot needs the ${free} old ${free === 1 ? "version" : "versions"} now.` : ""}`);
    }
    const snap = (r.snap || s.done).concat(r.id), i = s.rows[k].findIndex(x => sees(snap, x)), V = s.rows[k][i], N = newest(s, k), open = N.made === (s.W || {}).id, o = [V.v, N.v].sort((a, b) => a - b), before = KEYS.filter(x => r.saw[x]).map(x => r.saw[x].v);
    const same = o[0] === o[1], opt = L => L.map(v => ({ e: `The one with ${v}`, c: String(v) }));
    const q = V === N && !(k === "hall" && r.saw.shed && r.saw.shed.gone) ? null : V === N ? (() => { const p = s.rows[k].length > 1 ? s.rows[k][s.rows[k].length - 2].v : -1; if (p < 0 || p === V.v) return null; const L = [p, V.v].sort((a, b) => a - b); return ask(s, "each", { q: { e: `${r.n} saw ${r.saw.shed.v} in the shed. Now ${she(r.n)} checks the "Done" list again and goes to the hall. Which slip counts there?`, c: `${r.n} read ${r.saw.shed.v} from "shed". Now ${she(r.n)} reads "hall" at READ COMMITTED. What comes back?` }, opts: opt(L), a: L.indexOf(V.v), why: { e: `${r.n} keeps no card. Before each look, ${she(r.n)} checks who is done by now.`, c: "At READ COMMITTED, every statement gets its own snapshot." } }); })()
      : same ? null : ask(s, open ? "open" : "old", { q: { e: `${r.n} goes to the ${k}. The newest slip there says ${N.v}${open ? ", but Omar isn't done" : ""}. Which slip counts for ${r.n}?`, c: `${r.n} reads "${k}". The newest version is ${N.v}, made by ${N.made}${open ? ", which hasn't committed" : ""}. What does read() return?` }, opts: opt(o), a: o.indexOf(V.v), why: open ? { e: "Omar may still change his mind. A slip counts only when its writer is done.", c: `${N.made} isn't in done, so it's in no snapshot.` } : { e: `Number ${N.made} isn't on ${her(r.n)} card. So the older slip is the right one for ${r.n}.`, c: `${N.made} committed after ${r.n}'s snapshot was copied, so that version is invisible here.` } });
    r.saw[k] = { v: V.v, made: V.made, gone: V.gone }; s.log.push(V.v);
    const T = before.length ? before[0] + V.v : null, plus = T === null ? "" : `${before[0]} + ${V.v} = ${T}`, whyE = V === N ? `It's the newest slip, and its number ${V.made} is on ${each ? "the \"Done\" list" : her(r.n) + " card"}.` : open ? `The slip with ${N.v} doesn't count yet, because Omar isn't done.` : `The slip with ${N.v} is newer, but its number ${N.made} isn't on ${her(r.n)} card.`;
    const whyC = `made ${V.made} is in the snapshot, ${V.gone ? `gone ${V.gone} isn't` : "and nothing replaced it"}`;
    add([9, 10, 11, 12], s, T === null ? `${r.n} goes to the ${k} and reads ${V.v}. ${whyE}` : T === ALL ? `${r.n} reads ${V.v} in the ${k}, and ${plus}. ${V === N || before[0] + N.v === ALL ? "That's right." : `Right, and nobody had to wait. With the new slip it would be ${before[0] + N.v}, which is wrong.`}` : `${r.n} reads ${V.v} in the ${k}, and ${plus}. But there are only ${ALL} balls! ${T > ALL ? "Some were counted twice" : "Some were missed"}, because the "Done" list changed between the two looks.`,
      T === null ? `${C(`read("${k}")`)} returns ${V.v}: ${whyC}.` : T === ALL ? `Returns ${V.v}: ${whyC}. ${each ? `The total is ${T}: this time, both reads fit together.` : `The total is ${T}, from <b>one consistent snapshot</b>.`}` : `Each read looked at ${C("done")} again, so the sum mixes two moments: ${plus}. The table never held ${T} balls. REPEATABLE READ prevents this.`, q);
  }
  const out = s => ({ rows: Object.fromEntries(KEYS.map(k => [k, s.rows[k].map(x => [x.v, x.made, x.gone])])), done: s.done, log: s.log });

  PLAY({
    id: "db.mvcc",
    name: { e: "Adding up while someone moves things", c: "MVCC: versions, snapshots and cleanup" },
    aim: { e: "See how people can add up correctly while somebody else changes the numbers.", c: "See how versions let readers get a right sum while a writer is at work." },
    link: { e: "Each slip is a version of a row, and a card is a snapshot. Databases keep old versions too, so readers don't wait for writers. That's called MVCC.", c: "Each version stores who made it and who replaced it. A snapshot lists who had committed, and so it picks one version of every row." },
    story: { e: `A club has ${ALL} balls in two places. Paper slips say how many. People add them up while Omar moves balls. Can the sum be right?`, c: "An update never overwrites a row, it adds a <b>version</b>. A <b>snapshot</b> tells each reader which versions count." },
    task: { e: "Work out which slip counts for each person, and when an old slip may go.", c: "Work out which version each reader gets, and when <code>vacuum()</code> may remove old ones." },
    press: { e: "Press a person: first they look in the shed, then in the hall, then they go home.", c: "Press a reader: it reads <code>shed</code>, then <code>hall</code>, then its transaction ends." },
    watch: ({ level }) => level === "tx" ? { e: "The card of each person, and the small numbers under the slips.", c: "The <code>snap</code> of each reader, and the ids <code>[made, gone]</code> of each version." } : { e: "The \"Done\" list. Is it the same at the first and at the second look?", c: "The set <code>done</code>. Is it the same at the first and at the second read?" },
    got: ({ level }) => level === "tx" ? { e: "Nothing is overwritten: old and new slips hang side by side, and each card says which ones count. So no reader waits, and the sums are right. The price: old slips stay as long as someone with an old card is here.", c: "An update adds a version and overwrites nothing. A snapshot picks versions from one moment, so readers never wait for writers. The price: old versions stay as long as an old snapshot is open." }
      : { e: "Whoever checks the \"Done\" list again before each look can mix two moments, and then the sum is wrong. A card that is written once, on arrival, keeps both looks in the same moment.", c: "At READ COMMITTED every statement takes a new snapshot, so two reads can come from two moments. One snapshot for the whole transaction, as in REPEATABLE READ, prevents that." },
    quiz: ({ level }) => level === "tx" ? { q: { e: "Someone adds up all accounts of a bank, with a card from the start. Meanwhile, 5 coins move from an account already counted to a later one. What happens?", c: "A REPEATABLE READ report adds up all rows. Meanwhile, a transfer moves 5 from a row it has read to one it reads later, and commits. What happens?" },
        opts: [{ e: "The 5 coins are counted twice", c: "The report counts the 5 twice" }, { e: "The 5 coins are counted once", c: "The report counts the 5 once" }, { e: "The move waits until the sum is ready", c: "The commit waits until the report ends" }], a: 1,
        why: { e: "By this card, the move isn't done. So the later account counts with its old slip, without the 5 coins. Nobody had to wait, because the old slip is still there.", c: "The move isn't in the snapshot. So the later row counts with its old version, without the 5. Nobody waits: the update has added a new version next to it." } }
      : { q: { e: "Someone adds up all accounts and checks the \"Done\" list before each one. Meanwhile, 5 coins move from a later account to one already counted. What happens?", c: "A READ COMMITTED report sends one SELECT per row. Meanwhile, a transfer moves 5 from a row it hasn't read to one it has read, and commits. What happens?" },
        opts: [{ e: "The 5 coins are counted twice", c: "The report counts the 5 twice" }, { e: "The 5 coins are counted once", c: "The report counts the 5 once" }, { e: "The 5 coins are missed", c: "The report misses the 5" }], a: 2,
        why: { e: "The first account was counted before the coins came, and the later one is counted after they left. A move in the other direction would count them twice.", c: "One row was read before the 5 came, the other one is read after they left. A move in the other direction would count them twice." } },
    start: { level: "tx", first: FIRST },
    turn: { inp: { level: "tx", first: ["move", "new", "r3", "done", "r3", "new", "r4", "r4", "r3", "tidy"] }, e: "Now Omar starts before Ana comes, and she goes home before the tidying. Which slips count?", c: "Now the writer starts before Ana, and Ana ends before vacuum(). Which versions count?" },
    restart: true,
    inputs: [{ k: "level", n: { e: "When do they note who is done?", c: "Isolation level" }, t: "pick", opts: [["tx", { e: "Once, on arrival", c: "Repeatable read" }], ["st", { e: "Before each look", c: "Read committed" }]] }],
    tries: [
      { n: { e: "Both looks at a quiet moment", c: "Read committed, nobody writes" }, inp: { level: "st", first: ["new", "r2", "r2", "move", "done"] } },
      { n: { e: "Tidy up when nobody is here", c: "vacuum() without readers" }, inp: { level: "tx", first: ["move", "done", "move", "done", "tidy"] } },
      { n: { e: "Not done yet", c: "Uncommitted write" }, inp: { level: "tx", first: ["move", "new", "r3", "r3", "done"] } },
    ],
    random(r) { const s = 1 + Math.floor(r() * 3), a = Array(s).fill(["move", "done"]).flat(), at = Math.floor(r() * (a.length + 1)); a.splice(at, 0, "new"); const id = 2 + a.slice(0, at).filter(x => x === "move").length; a.splice(at + 1, 0, "r" + id); a.push("r" + id, "tidy"); return { level: r() < .6 ? "tx" : "st", first: a }; },
    hint: { e: "Press a person in the picture: they read a slip in the shed, then one in the hall, then they go home. The buttons do the rest.", c: "Press a reader: it reads <code>shed</code>, then <code>hall</code>, then its transaction ends. The buttons do the rest." },
    code: ({ level }) => R`class MVCC:
    def __init__(self, data):
        self.rows = {k: [[data[k], 1, None]] for k in data}
        self.last, self.done = 1, {1}
    def begin(self):
        self.last += 1
        return {"id": self.last, "snap": ` + (level === "tx" ? "set(self.done)}" : "None}") + R`
    def read(self, tx, key):
        snap = (tx["snap"] or self.done) | {tx["id"]}
        for value, made, gone in self.rows[key]:
            if made in snap and gone not in snap:
                return value
    def write(self, tx, key, value):
        old = self.rows[key][-1]
        if old[1] not in self.done:
            return "wait"  # another writer isn't done
        old[2] = tx["id"]
        self.rows[key].append([value, tx["id"], None])
    def commit(self, tx):
        self.done.add(tx["id"])
    def vacuum(self, running):
        snaps = [tx["snap"] or self.done for tx in running]
        for key, rows in self.rows.items():
            self.rows[key] = [r for r in rows if
                r[2] not in self.done or
                any(r[2] not in s for s in snaps)]`,
    run(inp, add) {
      const s = { rows: { shed: [{ v: 10, made: 1, gone: null }], hall: [{ v: 5, made: 1, gone: null }] }, last: 1, done: [1], R: [], W: null, count: 0, moves: 0, log: [], asked: [], now: null, ev: "", held: 0, heldBy: [] };
      add([3, 4], s, `10 balls in the shed, 5 in the hall. "From 1" means: the person with number 1 wrote this slip. Everyone who comes draws the next number.`, `Two rows with one version each: ${C("[value, made, gone]")}. Transaction 1 made them, and it has committed.`);
      for (const a of inp.first) act(s, a, add, inp);
      return out(s);
    },
    draw(s, { inp, code }) {
      const N = [], Y = { shed: 24, hall: 88 }, gone = s.rows.shed.find(x => x.gone), PIC = { shed: "barn", hall: "warehouse" }, snaps = s.R.concat(s.W || []).map(r => r.snap || s.done), cur = s.R.find(r => r.id === s.now), D = code ? `{${few(s.done)}}` : few(s.done);
      for (const k of KEYS) {
        N.push(code ? { k, x: 24, y: Y[k], box: true, bw: 44, v: k } : { k, x: 24, y: Y[k], pic: PIC[k], pw: 40, v: Cap(k) });
        s.rows[k].forEach((x, i) => N.push({ k: k + x.made, x: 86 + i * 67, y: Y[k], box: true, bw: 58, v: String(x.v), sub: code ? `[${x.made}, ${x.gone || "None"}]` : x.gone ? `${x.made} to ${x.gone}` : `from ${x.made}`, cls: !s.done.includes(x.made) ? "wait" : cur && cur.saw[k] && cur.saw[k].made === x.made ? "on" : x.gone && s.done.includes(x.gone) && snaps.every(p => p.includes(x.gone)) ? "dim" : "" }));
      }
      N.push(code ? { k: "done", x: 2 + D.length * 3.7 + 23, y: 152, box: true, bw: D.length * 7.4 + 46, v: `done ${D}`, cls: s.now === "done" ? "on" : "" } : { k: "done", x: 24, y: 152, pic: "checklist", pw: 40, lab: "right", v: "Done", sub: D, cls: s.now === "done" ? "on" : "" });
      if (s.W) N.push({ k: "omar", x: code ? 158 : 150, y: 152, pic: code ? "laptop" : "worker", pw: 38, lab: "right", v: `Omar, ${s.W.id}`, sub: code ? "open" : "not done", cls: s.now === s.W.id ? "on" : "wait" });
      if (s.ev === "busy") N.push({ k: "lea", x: 262, y: 152, pic: code ? "laptop" : "woman", pw: 38, lab: "right", v: "Lea", sub: "waits", cls: "wait" });
      return [
        { t: "graph", k: "slips", w: 320, h: 176, mw: 480, alt: code ? "The versions of two rows, and the committed transactions" : "The slips in the shed and in the hall, and the list of those who are done", cap: code ? "Versions: a value, and [made, gone]" : gone ? `${gone.made} to ${gone.gone}: written by number ${gone.made}, replaced by number ${gone.gone}` : `From ${newest(s, "shed").made}: written by number ${newest(s, "shed").made}`, nodes: N },
        { t: "cells", k: "people", cap: code ? "Readers" : "Who is adding up", can: code ? "Press a reader to go on" : "Press a person to go on", empty: code ? "no readers" : "nobody right now", items: s.R.map(r => ({ k: r.id, v: r.n, sub: `${sum(r)}\n${r.snap ? code ? `snap {${few(r.snap)}}` : `card: ${few(r.snap)}` : code ? "snap None" : "no card"}`, pic: code ? "laptop" : SHE.includes(r.n) ? "woman" : "man", tap: "r" + r.id, lbl: `${r.n}: ${!r.saw.shed ? "read the slip in the shed" : !r.saw.hall ? "read the slip in the hall" : "go home"}`, cls: total(r) === null ? r === cur ? "on" : "" : total(r) === ALL ? "ok" : "bad" })) },
        { t: "table", k: "all", more: true, cap: code ? "What each reader sees" : "Every card and every sum", cols: code ? ["Reader", "snap", "shed", "hall", "sum"] : ["Who", "Done list", "Shed", "Hall", "All"], rows: [{ k: "now", cells: [code ? "done" : "Done now", code ? set(s.done) : s.done.join(", "), "", "", ""], cls: s.now === "done" ? "on" : "" }].concat(s.R.map(r => ({ k: "t" + r.id, cells: [r.n, r.snap ? code ? set(r.snap) : r.snap.join(", ") : code ? "None" : "no card", r.saw.shed ? r.saw.shed.v : "", r.saw.hall ? r.saw.hall.v : "", total(r) === null ? "" : total(r)], cls: total(r) === null ? s.now === r.id ? "on" : "" : total(r) === ALL ? "ok" : "bad" }))) },
      ];
    },
    acts: s => [
      { k: "new", n: { e: "New person", c: "New reader" }, ic: "plus" },
      ...(s.W ? [{ k: "done", n: { e: "Finish the move", c: "commit()" }, ic: "check" }] : [{ k: "move", n: { e: "Start a move", c: "Update" }, ic: "repeat" }]),
      { k: "tidy", n: { e: "Tidy up", c: "vacuum()" }, ic: "trash" },
      ...(s.W ? [{ k: "move", n: { e: "Start another move", c: "Another update" }, ic: "repeat", more: true }] : []),
    ],
    act: (s, key, add, inp) => act(s, key, add, inp),
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Make someone get a wrong total", c: "Make a reader get a sum that isn't " + ALL }, hint: { e: "The two looks must come from different moments. When do people note who is done?", c: "The two reads must come from different moments. Which level allows that?" }, how: { e: "Ana checks the \"Done\" list again before each look. She reads 10 in the shed, then Omar finishes, and in the hall she reads 9. That makes 19 instead of 15.", c: "At READ COMMITTED, each read takes a new snapshot. Ana reads 10, then Omar commits, and then she reads 9. That makes 19 instead of 15." }, ok: x => x.s.R.some(r => total(r) !== null && total(r) !== ALL), by: { inp: { level: "st", first: ["new", "r2", "move", "done", "r2"] } } },
      { n: { e: "Tidy up, but one single person forces you to keep 4 old slips or more", c: "Let one open transaction keep 4 or more old versions from vacuum()" }, hint: { e: "Each move replaces two slips. Who must have come before the moves?", c: "Each move replaces two versions. Whose snapshot must be older than the moves?" }, how: { e: "Ana comes first, so neither of the two moves is on her card. Each move replaced 2 slips, and she may still need them. So all 4 have to stay.", c: "Ana's snapshot is older than both moves. Each move replaced 2 versions, and she may still read them. So vacuum() has to keep all 4." }, ok: x => x.s.ev === "tidy" && x.s.held >= 4 && x.s.heldBy.length === 1, by: { inp: { level: "tx", first: ["new", "move", "done", "move", "done", "tidy"] } } },
      { n: { e: "People who read never wait here. Find someone who does have to wait", c: "Readers never wait here. Find a transaction that does" }, hint: { e: "Many people can read one slip. What if two people want to replace it?", c: "Many can read one row. What if two transactions want to change it?" }, how: { e: "Omar has started a move and isn't done. Lea wants to move balls as well, but the newest slips are his and don't count yet. So she has to wait.", c: "Omar's update isn't committed. Lea wants to update the same rows, but their newest version is his. So her write has to wait for his commit." }, ok: x => x.s.ev === "busy", by: { inp: { level: "tx", first: FIRST }, acts: ["move", "move"] } },
    ],
    think: ["When readers and writers get in each other's way, ask: can I <b>keep the old copy</b> for a while?", "To know what a reader sees, ask two questions for each version: was its maker done when the reader began? And was it already replaced then?", "Old copies aren't free. Ask who cleans up, and who can stop the cleanup.", "One snapshot doesn't solve everything: two transactions can still each check a rule and break it together (write skew)."],
    life: ["A long report in PostgreSQL, MySQL (InnoDB) or Oracle adds up all accounts while customers go on paying.", "In a shared online document, you can open yesterday's version while others are writing in it.", "A bank statement printed on the 1st stays right for the 1st, whatever you pay on the 2nd."],
    map: [["A slip with a number of balls", "A row version"], ["\"From 1 to 3\"", "<code>made</code> and <code>gone</code> (in PostgreSQL <code>xmin</code> and <code>xmax</code>)"], ["The number each person draws", "The transaction id"], ["The card", "The snapshot"], ["The \"Done\" list", "The committed transactions"], ["Tidying up", "<code>VACUUM</code>, or the purge in InnoDB"], ["Lea has to wait for Omar", "A write conflict"]],
    limit: "This is a small model. A real snapshot doesn't copy the whole list, only the newest number and the ones still open. In PostgreSQL, someone who only reads draws no number, and at REPEATABLE READ the card is written at the first look, not on arrival. A writer who waited gets an error there if the other one commits, and must try again. The rule for tidying up is as simple there as here: even a slip in between, that nobody can see any more, stays while an older card is in use. And InnoDB keeps the old versions in an undo log, not next to the new ones.",
    pre: `def play(MVCC, acts):
    db, readers, w, log, moves = MVCC({"shed": 10, "hall": 5}), [], None, [], 0
    for a in acts:
        if a == "new":
            if len(readers) < 3: readers.append((db.begin(), []))
        elif a == "move":
            if w:
                assert db.write(db.begin(), "shed", 0) == "wait"
            elif len(db.rows["shed"]) < 4:
                w = db.begin(); shed, hall = db.read(w, "shed"), db.read(w, "hall")
                n = [4, 2, 3, 1, 5][moves % 5] * (1 if shed >= hall else -1); moves += 1
                db.write(w, "shed", shed - n); db.write(w, "hall", hall + n)
        elif a == "done":
            if w: db.commit(w); w = None
        elif a == "tidy": db.vacuum([r[0] for r in readers] + ([w] if w else []))
        else:
            for r in readers:
                if "r" + str(r[0]["id"]) == a:
                    if len(r[1]) == 2: readers.remove(r)
                    else: r[1].append(db.read(r[0], ("shed", "hall")[len(r[1])])); log.append(r[1][-1])
                    break
    return {"rows": db.rows, "done": sorted(db.done), "log": log}`,
    out: R => out(R.steps[R.steps.length - 1].s),
    py: (inp, acts) => `play(MVCC, ${JSON.stringify(inp.first.concat(acts))})`,
  });
})();
