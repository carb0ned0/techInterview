// ==== db.sqlinterview ====
// Gaps and islands: who sat together? Everybody moves up to close the gaps, and neighbours all move by the same number.
(() => {
  const MAX = 11, SEATS = Array.from({ length: MAX }, (_, i) => i + 1), DAY = [2, 3, 5, 6, 6, 7, 10, 11];
  const list = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], times = (L, x) => L.filter(y => y === x).length, uniq = L => [...new Set(L)], seats = L => (L.length > 1 ? "seats " : "seat ") + list(L), up = t => t[0].toUpperCase() + t.slice(1);
  // the groups that are really there, found by looking at neighbours: only used to say when the query is wrong
  const real = L => { const out = []; for (const x of uniq(L)) { const g = out[out.length - 1]; if (g && g[g.length - 1] === x - 1) g.push(x); else out.push([x]); } return out; };
  const people = n => n === 1 ? "1 person" : n + " people";
  PLAY({
    id: "db.sqlinterview",
    lang: "sql",
    name: { e: "Who came to the cinema together?", c: "Gaps and islands: find the streaks" },
    story: { e: "You see the groups in this row at once. But a computer gets only a list of seat numbers from the ticket scanner. There is a trick: let everyone move left to close the gaps, and watch how far each one moves.", c: "<code>logins</code> has the days on which one user logged in. A run of days without a gap is a <b>streak</b>. No row knows its neighbours, but <code>day - ROW_NUMBER()</code> is the same all along a streak." },
    start: { days: DAY, distinct: "yes", ans: "three" },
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
      if (!days.length) { add([1, 2, 3], s(), "The whole row is empty, so there is nobody to look for. Press a few seats to fill them.", "<code>logins</code> has no rows. So every step has no rows either, and the result is empty. Press a few days to add them."); return []; }
      add([1, 2], s({ raw: true }), `The top row is the cinema. The scanner gives you only this list: ${days.join(", ")}. You can't see from one number whether somebody sits next to it.`,
        `The rows of <code>logins</code>: ${days.join(", ")}. Each step gets a name with <code>WITH</code>, so you can look at its rows before you go on.`);
      const askTwice = twice.length ? { q: { e: `${twice[0]} is in the list twice. How many people sit on seat ${twice[0]}?`, c: `Day ${twice[0]} is in logins twice. What should the query do about it first?` },
        opts: [{ e: "Two", c: "Nothing: more logins make a longer streak" }, { e: "One", c: "Keep each day only once" }, { e: "None, it's a mistake", c: "Throw both rows away" }], a: 1, why: { e: "One seat, one person. The ticket went through the scanner twice.", c: "A streak counts days, not logins. Say this out loud in an interview: can the same day come twice?" } } : null;
      add([2], s({}), !twice.length ? "No ticket was scanned twice, so every number in the list is one person." : once ? `${up(seats(twice))} ${twice.length > 1 ? "were" : "was"} scanned twice, but only one person sits there. So each number is kept <b>once</b>.` : `${up(seats(twice))} ${twice.length > 1 ? "were" : "was"} scanned twice, and this time nobody tidies the list. Watch what that does.`,
        !twice.length ? `Every day is in <code>logins</code> once${once ? ", so <code>DISTINCT</code> changes nothing. It's still right to write it" : ". Without <code>DISTINCT</code> you only got lucky"}.` : once ? `<code>DISTINCT</code> keeps one row for ${twice.length > 1 ? "each of the days" : "day"} ${list(twice)}. That leaves ${L.length} rows.` : `Without <code>DISTINCT</code>, ${twice.length > 1 ? "days" : "day"} ${list(twice)} ${twice.length > 1 ? "keep" : "keeps"} both rows. The extra ${twice.length > 1 ? "rows push" : "row pushes"} up the row numbers of all later days.`, askTwice);
      add([4, 5, 6, 7], s({ n }), `Now everyone moves left until no seat between them is empty. The first person sits on 1, the next on 2, and so on. That's the bottom row.${once || !twice.length ? "" : ` ${twice.length > 1 ? "Whoever was scanned twice" : "The person on " + twice[0]} gets two seats.`}`,
        `<code>ROW_NUMBER()</code> counts the rows from 1, in the order of <code>day</code>. The numbers have no gaps, even where the days do.`);
      const q2 = G.findIndex((x, i) => i && x.L.length > 1), moved = [];
      G.forEach((x, i) => {
        const L2 = x.L, one = L2.length === 1, wrong = L2.some((v, j) => j && v !== L2[j - 1] + 1), a = L2[0], ra = n.find(r => r[0] === a && r[2] === x.g)[1];
        const o = [`${x.g} seats each`, `${L2.map((_, j) => x.g + j).join(", then ")}`, `${x.g - 1 ? x.g - 1 + (x.g === 2 ? " seat" : " seats") + " each" : "They stay where they are"}`];
        const ask = i === q2 && once ? { q: { e: `${up(seats(L2))} sat next to each other. How far does each of them move?`, c: `Days ${list(L2)} follow each other. Their rn is ${list(n.filter(r => r[2] === x.g).map(r => r[1]))}. What is day - rn?` },
          opts: [{ e: o[1], c: `${L2.map((_, j) => x.g + j).join(", ")}: one more each time` }, { e: o[0], c: `${x.g} for all of them` }, { e: o[2], c: `${x.g - 1} for all of them` }], a: 1,
          why: { e: "All the empty seats on their left are closed, and those are the same for neighbours. So they all move by the same number.", c: "From one day to the next, day grows by 1 and rn grows by 1. So the difference stays the same until there is a gap." } } : null;
        moved.push(x.g);
        add([10], s({ n, moved: moved.slice(), now: x.g }), wrong ? `${up(seats(uniq(L2)))} ${uniq(L2).length > 2 ? "all " : ""}move ${x.g < 0 ? "one seat to the right" : "by " + x.g}, but they did <b>not</b> all sit together. The double scan used up a seat, so the trick breaks here.` : i === 0 ? `${up(seats(L2))} ${one ? "moves" : "move"} by <b>${x.g}</b>${x.g ? `, because ${x.g === 1 ? "one seat was" : x.g + " seats were"} empty before ${one ? "it" : "them"}` : `: there is no gap before ${one ? "it" : "them"}`}. The number on a line is how far someone moved.` : once || !twice.length ? `After the gap, ${seats(L2)} ${one ? "moves" : "move"} by <b>${x.g}</b>. ${i === 1 ? "Every new gap makes the number bigger, so two groups can't have the same one." : "Same rule again: a new gap, a bigger number."}` : `${up(seats(uniq(L2)))} ${one ? "moves" : "move"} ${x.g < 0 ? "one seat to the right" : `by <b>${x.g}</b>`}. With a double scan in the list, people who sat together can now have different numbers.`,
          wrong ? `<code>grp</code> is ${x.g} for days ${list(L2)}, although there is a gap between them. The extra row raised <code>rn</code> and cancelled the gap out.` : `<code>${a} - ${ra} = ${x.g}</code>${one ? ". This day stands alone." : `, and the same for ${list(L2.slice(1).map(String))}. ${i ? "" : "Inside a streak <code>day</code> and <code>rn</code> both grow by 1."}`}${i && once ? " A gap raises only <code>day</code>, so <code>grp</code> is larger than before." : ""}`, ask);
      });
      const rows = G.map(x => ({ g: x.g, start: x.L[0], days: x.L.length }));
      add([12, 13, 14], s({ n, moved, G: rows }), `Put everyone with the same number together and count them. That gives ${rows.length === 1 ? "one group" : rows.length + " groups"}, and nobody had to look at a neighbour.`,
        `<code>GROUP BY grp</code> makes one row for each value. <code>MIN(day)</code> is where a streak starts, and <code>COUNT(*)</code> is how long it is.`);
      const best = Math.max(...rows.map(x => x.days)), ties = rows.filter(x => x.days === best), keep = ans === "three" ? rows.filter(x => x.days >= 3) : [ties.reduce((a, b) => b.start < a.start ? b : a)], res = keep.map(x => [x.start, x.days]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const askTie = ans === "one" && ties.length > 1 ? { q: { e: `${ties.length} groups have ${people(best)}. You asked for only the biggest. What do you get?`, c: `${ties.length} streaks have ${best} ${best === 1 ? "day" : "days"}. What does LIMIT 1 return?` }, opts: [{ e: `All ${ties.length}, because they are equal`, c: `All ${ties.length} rows, because they tie` }, { e: "One, and no word about the others", c: "One row, without a warning" }, { e: "Nothing, because nobody is the biggest", c: "No row, because no streak is the longest" }], a: 1, why: { e: "\"Only the biggest\" means one line on the paper. So ask first what should happen when groups are equal.", c: "LIMIT counts rows and knows nothing about ties. To keep them all, use DENSE_RANK() and filter on 1." } } : null;
      const out3 = ans === "three" ? rows.filter(x => x.days < 3).length : 0;
      add([15, 16], s({ n, moved, G: rows, keep: keep.map(x => x.g) }), ans === "three" ? (out3 ? `You asked for groups of 3 or more. ${out3 === rows.length ? "None is big enough, so the answer is empty." : `${out3 === 1 ? "One group is" : out3 + " groups are"} too small and ${out3 === 1 ? "drops" : "drop"} out.`}` : "You asked for groups of 3 or more, and all of them are big enough.") : ties.length > 1 ? `The biggest group comes first, and only one line is kept. The other ${ties.length === 2 ? "group is" : ties.length - 1 + " groups are"} just as big, and <b>nobody tells you</b>.` : `The biggest group comes first, and only that line is kept. It has ${people(best)}.`,
        ans === "three" ? `<code>HAVING</code> filters whole groups after they are counted. <code>WHERE</code> couldn't do this: it runs before there are any groups.` : ties.length > 1 ? `Sorted by <code>days</code>, then by <code>start</code>. <code>LIMIT 1</code> keeps the first row, although ${ties.length === 2 ? "another streak is" : ties.length - 1 + " others are"} just as long.` : `Sorted by <code>days</code>, longest first. <code>LIMIT 1</code> keeps the first row.`, askTie);
      const RL = real(days).filter(g => ans === "three" ? g.length >= 3 : g.length === Math.max(...real(days).map(x => x.length))).map(g => [g[0], g.length]), okay = JSON.stringify(RL) === JSON.stringify(res) || ans === "one" && RL.some(x => JSON.stringify([x]) === JSON.stringify(res));
      const either = L => ans === "one" ? L.join(" or ") : list(L), say = L => L.length ? either(L.map(([a, k]) => `${people(k)} from seat ${a}`)) : "no such group", sayC = L => L.length ? either(L.map(([a, k]) => `${k} ${k === 1 ? "day" : "days"} from day ${a}`)) : "no streak";
      add([16], s({ n, moved, G: rows, keep: keep.map(x => x.g), end: true, bad: !okay }), okay ? `The answer: <b>${say(res)}</b>. ${(g => g ? `Now press seat ${g}, which is empty, and see which groups grow together.` : "Now press a seat to empty it, and see the group fall apart.")(SEATS.find(x => !days.includes(x) && days.includes(x - 1) && days.includes(x + 1)))}` : `The answer says ${say(res)}. <b>That's wrong.</b> Look at the top row: it should be ${say(RL)}. Choose "Count once" to put it right.`,
        okay ? `Result: <b>${sayC(res)}</b>. ${once ? "Press days to add or delete them, and try the edges: a tie, one single day, no gap at all." : "It is right here, but only by luck. Without <code>DISTINCT</code> a double day can break it."}` : `Result: ${sayC(res)}. <b>That's wrong</b>: it should be ${sayC(RL)}. There is no error message, so test your query with a double day.`);
      return res;
    },
    draw(s, { inp: { days }, code }) {
      const X = i => 18 + (i - 1) * 32.4, on = r => s.moved.includes(r[2]);
      const T = SEATS.map(x => { const c = times(days, x), dbl = c > 1 && (s.raw || s.n.length > uniq(days).length); return { k: "t" + x, x: X(x), y: 24, r: 15, v: dbl ? x + "×2" : x, tap: "s" + x, lbl: `${code ? "Day" : "Seat"} ${x}: ${c === 0 ? "empty, press to add" : c === 1 ? "taken, press to scan twice" : "scanned twice, press to empty"}`, cls: !c ? "dim" : s.now !== null && s.n.some(r => r[0] === x && r[2] === s.now) ? "on" : "seen" }; });
      const B = SEATS.map(i => { const r = s.n[i - 1]; return { k: "b" + i, x: X(i), y: 128, r: 13, v: i, cls: !r ? "dim" : r[2] === s.now ? "on" : "seen" }; });
      return [
        { t: "graph", h: 146, mw: 470, cap: code ? "day (top) → rn (bottom)" + (s.moved.length ? ", on the line: grp" : "") : "Seats (top), after moving left (bottom)", alt: "Seats with people in the top row, and the seats they get after moving left", nodes: T.concat(B),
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
      { n: { e: "Add just one person to the row from the start, so that 6 people sit together", c: "Add just one day to the starting rows, so that the longest streak is 6" }, ok: x => { const U = uniq(x.inp.days), S = uniq(DAY); return x.end && x.inp.distinct === "yes" && U.length === S.length + 1 && S.every(v => U.includes(v)) && x.result.some(r => r[1] === 6); }, by: { inp: { days: [2, 3, 4, 5, 6, 6, 7, 10, 11], distinct: "yes", ans: "three" } } },
      { n: { e: "Count double scans twice, so that a real group of 3 is missing and the answer is empty", c: "Without DISTINCT, make a real streak of 3 vanish, so that the result is empty" }, ok: x => x.end && x.inp.distinct === "no" && x.inp.ans === "three" && !x.result.length && real(x.inp.days).some(g => g.length > 2), by: { inp: { days: [2, 5, 6, 6, 7, 10], distinct: "no", ans: "three" } } },
      { n: { e: "Ask for only the biggest group, while three groups of 2 or more are equally big", c: "Use LIMIT 1 while three streaks tie for the longest, each at least 2 days" }, ok: x => { const L = real(x.inp.days).map(g => g.length), m = Math.max(...L); return x.end && x.inp.ans === "one" && x.inp.distinct === "yes" && m > 1 && L.filter(v => v === m).length > 2; }, by: { inp: { days: [1, 2, 4, 5, 7, 8], distinct: "yes", ans: "one" } } },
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
      if (s.split) return add(null, s, "There is no city on the slips any more. Press the pencil in the address list instead.", "<code>orders</code> has no <code>city</code> column any more. Update the row in <code>customers</code> instead.");
      if (!o) return add(null, s, `Order ${id} was cancelled, so its slip is gone. Press another slip.`, `There is no row with <code>id = ${id}</code> any more, so an <code>UPDATE</code> would change 0 rows.`);
      const now = home(s, o[1]); s.hit = [id];
      if (o[2] === now) return add(null, s, `Slip ${id} already says ${now}, and that's right. ${old().length ? `Look at ${slips(old())}.` : "All the other slips are right too."}`, `The row with <code>id = ${id}</code> already has the right city.${old().length ? ` The old copies are in ${old().length > 1 ? "rows" : "row"} ${list(old())}.` : ""}`);
      const was = o[2]; o[2] = now; const L = old();
      add(AT.fix, s, `You change slip ${id} from ${was} to ${now}. ${L.length ? `Paper doesn't know what is on other paper, so ${slips(L)} still ${L.length > 1 ? "say" : "says"} ${was === row(s, L[0])[2] && uniq(L.map(i => row(s, i)[2])).length === 1 ? was : "an old city"}.` : "<b>Now every slip is right.</b> But you had to think of each one. Try \"Address list\"."}`,
        `This changes one copy of the fact. ${L.length ? `The ${L.length > 1 ? "copies in rows" : "copy in row"} ${list(L)} ${L.length > 1 ? "stay" : "stays"} old, and there is no error.` : "All copies are equal again, but only because you found them all. Now try the split."}`);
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
      add(null, s, s.split && k ? `Ann moves to ${now}. Only the list has a city, so only <b>one line</b> is out of date.${s.mine ? " Press its pencil." : ""}` : k ? `Ann moves to ${now}. The shop has no list of customers, only slips. So the new city must go on <b>every</b> slip that says Ann.` : `Ann moves back to ${now}, which is what the ${s.split ? "list still says" : "slips still say"}. So there is nothing to correct.`,
        s.split && k ? `The fact is stored in one row of <code>customers</code>, so one <code>UPDATE</code> is enough.${s.mine ? " Press the button in that row." : ""}` : k ? `"Ann lives in ${now}" has to be written into ${k} ${k > 1 ? "rows" : "row"}. Nothing in the table says that these copies belong together.` : `${s.split ? "Ann's row says" : "All of Ann's rows say"} ${now} already, so nothing has to be updated.`, k === 3 || s.split && k ? ask(s, s.split ? "one" : "three", q) : null);
    } else if (key === "dee") {
      const q = ask(s, s.split ? "dee2" : "dee1", { q: { e: "Dee from Bath wants to be a customer, but orders nothing yet. Where can the shop write Dee's city down?", c: "Dee from Bath has no order yet. Can this database store Dee's city?" }, opts: s.split ? [{ e: "On an order slip without an order", c: "Yes, in orders" }, { e: "In the address list", c: "Yes, in customers" }, { e: "Nowhere", c: "No, the INSERT is refused" }] : [{ e: "Nowhere", c: "No, the INSERT is refused" }, { e: "On a slip for one of Ann's orders", c: "Yes, in one of Ann's rows" }, { e: "On a slip, and that counts as an order", c: "Yes, item is filled in by itself" }], a: s.split ? 1 : 0,
        why: s.split ? { e: "Customers have a list of their own now, with or without orders.", c: "customers has rows of its own, so they don't need an order." } : { e: "There are only order slips here, and Dee has no order.", c: "Without an order there is no item, and item is NOT NULL. A customer can't exist alone here." } });
      if (s.split) { if (!s.cust.some(c => c[0] === "Dee")) s.cust.push(["Dee", "Bath"]); s.dee = "yes"; s.hitC = "Dee"; } else s.dee = "no";
      add(s.split ? AT.dee2 : AT.dee, s, s.split ? "Dee gets a line in the address list. An order can come later, or never." : "The shop has only order slips, and Dee has no order. So there is <b>no place</b> to write down where Dee lives.",
        s.split ? "A customer without orders is simply one row in <code>customers</code>. The <b>insert anomaly</b> is gone." : "The database refuses this row, because <code>item</code> can't be empty. That is an <b>insert anomaly</b>: no order, so no customer.", q);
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
      add(AT.join, s, "To send a parcel, you now look in two places: the slip for the name, the list for the city. That is a bit more work, but there is only one city for each name.", "The join puts the city back next to each order. That is the price of the split. Copy data back (<b>denormalise</b>) only when you have measured that reading is too slow.");
    }
  }
  const outOf = s => ({ rows: s.orders.map(o => [o[0], o[1], s.split ? says(s, o[1])[0] : o[2], o[3]]), customers: s.cust, two: s.split ? [] : ["Ann", "Bo"].filter(n => says(s, n).length > 1) });
  const right = s => !wrong(s).length;
  PLAY({
    id: "db.normalization",
    lang: "sql",
    name: { e: "Ann moves house. How many slips are wrong now?", c: "Update anomalies, and the split that ends them" },
    story: { e: "A small shop writes the customer's name and city on every order slip. Then Ann moves. Watch what happens to the slips, then put them right yourself.", c: "The rule <code>customer → city</code> says: the name decides the city. One flat table stores that fact again in every order. A table of its own stores it <b>once</b>." },
    start: { shape: "one", fixed: [1] },
    inputs: [{ k: "shape", n: { e: "The shop starts with", c: "Schema at the start" }, t: "pick", opts: [["one", { e: "Only order slips", c: "1 flat table" }], ["two", { e: "Slips + address list", c: "2 tables (3NF)" }]] }],
    tries: [
      { n: { e: "Nobody corrects a slip", c: "No UPDATE at all" }, inp: { shape: "one", fixed: [] } },
      { n: { e: "The same with an address list", c: "The same with 2 tables" }, inp: { shape: "two", fixed: [1] } },
    ],
    random(r) { return { shape: r() < .6 ? "one" : "two", fixed: [1, 3, 4].filter(() => r() < .5) }; },
    hint: { e: "The pencil in a line writes the right city there. The buttons under the picture make things happen in the shop.", c: "The pencil in a row runs an <code>UPDATE</code>. The buttons run the other statements." },
    code: SQL,
    run({ shape, fixed }, add) {
      const s = { orders: O.map(o => [o[0], o[1], o[1] === "Ann" ? "London" : "York", o[2]]), cust: null, split: false, cut: false, join: false, ann: 0, moved: false, seen: false, mine: false, dee: "", hit: [1, 3, 4], hitC: "", asked: [] };
      const go = key => { s.hitC = ""; press(s, key, add); };
      add(AT.orders, s, "Four orders. Ann ordered three times, so Ann's city was written down <b>three times</b>. As long as nobody moves, that works.", "<code>city</code> depends on <code>customer</code>, not on the key <code>id</code>. That breaks <b>3NF</b>, and you can see it: the same fact is stored three times.");
      if (shape === "two") {
        go("split"); go("move"); go("cAnn"); go("dee"); s.hitC = "";
        add(null, s, "Everything is right, and it took one press. Now it's your turn: press \"Bo cancels\" or \"Ann moves\", then do the same with only order slips.", "Each fact is stored once, so the copies can't disagree. Now it's your turn: delete Bo's order or let Ann move again, then compare with 1 flat table.");
        return outOf(s);
      }
      go("move");
      for (const id of fixed) { const o = row(s, id); o[2] = "Leeds"; s.hit = [id];
        add(AT.fix, s, `Someone changes slip ${id} to Leeds. ${wrong(s).length ? "The other slips don't change by themselves: paper doesn't know what is on other paper." : "That was the last old one."}`, `This changes one copy, in the row with <code>id = ${id}</code>. ${wrong(s).length ? "The others stay as they are, and there is no error." : "Now all copies are equal again."}`); }
      s.hit = []; s.seen = true; const C = says(s, "Ann");
      add(AT.check, s, C.length > 1 ? "Ask the slips where Ann lives, and they give two answers. <b>The shop contradicts itself</b>, and no slip can tell you which one is right." : right(s) ? "All slips with the same name agree, and they are right. But someone had to think of every single one." : "All of Ann's slips agree, and all of them are wrong. Copies can be old together, and nobody notices.",
        C.length > 1 ? "This query finds <b>Ann</b>, because <code>COUNT(DISTINCT city)</code> is 2. That is an <b>update anomaly</b>: one fact, two answers." : right(s) ? "The query finds nobody with two cities. But the table has no rule that keeps it like that: the next update can miss a row." : "The query finds nobody with two cities. It can find a contradiction, but not a fact that is old in every row.",
        C.length > 1 ? { q: { e: "You look through the slips. Where does Ann live?", c: "Now ask the table for Ann's city. What comes back?" }, opts: [{ e: "Leeds, because the newest one counts", c: "Leeds, because the last UPDATE wins" }, { e: "The slips say Leeds and London", c: "Two cities, Leeds and London" }, { e: "London, because most slips say so", c: "London, because the first row wins" }], a: 1, why: { e: "A slip doesn't say when it was written or corrected. All of them look equally true.", c: "Each row is as valid as the others. The table has no rule that says these copies must be equal." } } : null);
      go("dee");
      const L = wrong(s);
      add(null, s, L.length ? `Now it's your turn. Press the ${L.length > 1 ? "pencils" : "pencil"} on ${slips(L)}. Then press "Address list" and let Ann move again.` : "Every slip is right, after three corrections. Now it's your turn: press \"Address list\", then let Ann move again.", L.length ? `Now it's your turn. Update ${L.length > 1 ? "rows" : "row"} ${list(L)}, then split the table and let Ann move again.` : "All rows are right, after three updates. Now it's your turn: split the table, then let Ann move again.");
      return outOf(s);
    },
    act(s, key, add, inp, o) {   // o.skipped: they pressed before the story had finished playing
      let E = o && o.skipped ? "The story ran to its end first. " : ""; s.hitC = ""; s.mine = true;
      press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; });
    },
    acts: s => [{ k: "split", n: { e: "Address list", c: "Split the table" }, ic: "plus", off: s.split }, { k: "move", n: "Ann moves", ic: "fwd" }, { k: "bo", n: { e: "Bo cancels", c: "Delete Bo" }, ic: "close", off: !row(s, 2) }, { k: "dee", n: { e: "Dee signs up", c: "Insert Dee" }, ic: "write", off: s.dee === "yes" }],
    out: R => outOf(R.steps[R.steps.length - 1].s),
    draw(s, { code }) {
      const col = !s.cut || s.join, C = o => s.split && s.cut ? says(s, o[1])[0] : o[2], A = uniq(says(s, "Ann")), V = [[code ? "true now" : "Ann really lives in", code ? "Ann → " + CITY[s.ann] : CITY[s.ann], s.moved ? "seen" : ""]]; if (s.seen) V.push([code ? "stored" : s.split && s.cut ? "The list says" : "The slips say", A.join(", "), A.length === 1 && A[0] === CITY[s.ann] ? "ok" : "bad"]);
      if (!row(s, 2)) V.push(["Bo", s.split && s.cust.some(c => c[0] === "Bo") ? (code ? "still stored" : "still on the list") : code ? "lost" : "forgotten", s.split && s.cust.some(c => c[0] === "Bo") ? "ok" : "bad"]);
      if (s.dee) V.push(["Dee", s.dee === "yes" ? (code ? "stored" : "on the list") : code ? "refused" : "no place", s.dee === "yes" ? "ok" : "bad"]);
      const L = [{ t: "vars", items: V }, { t: "table", k: "o", half: !!s.cust, cap: code ? (s.join ? "orders JOIN customers" : "orders") : s.join ? "Order slips, with the city looked up" : "The order slips", cols: [code ? "id" : "No.", code ? "customer" : "Name"].concat(col ? [code ? "city" : "City"] : [], [code ? "item" : "Order"]),
        rows: s.orders.map(o => ({ k: o[0], cells: [o[0], o[1]].concat(col ? [C(o)] : [], [o[3]]), cls: s.hit.includes(o[0]) ? "on" : col && C(o) !== home(s, o[1]) ? "bad" : "", tap: s.split ? undefined : "o" + o[0], ic: "write", lbl: `Correct the city in order ${o[0]} for ${o[1]}` })) }];
      if (s.cust) L.push({ t: "table", k: "c", half: true, cap: code ? "customers (name is the key)" : "The address list", cols: code ? ["name", "city"] : ["Name", "City"],
        rows: s.cust.map(c => ({ k: c[0], cells: c, cls: s.hitC === c[0] ? "on" : c[1] !== home(s, c[0]) ? "bad" : "", tap: "c" + c[0], ic: "write", lbl: `Correct the city of ${c[0]}` })) });
      return L;
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "With only order slips, put every one of the four slips right", c: "With 1 flat table, make all four rows right" }, ok: x => x.acts.length > 0 && !x.s.split && x.s.orders.length === 4 && x.s.moved && right(x.s), by: { acts: ["o3", "o4"] } },
      { n: { e: "Start with only order slips. Let Bo cancel, but still know where Bo lives", c: "Start with 1 flat table. Delete Bo's order, but keep Bo's city" }, ok: x => x.inp.shape === "one" && x.s.split && !row(x.s, 2) && x.s.cust.some(c => c[0] === "Bo"), by: { acts: ["o3", "o4", "split", "bo"] } },
      { n: { e: "Ann moves again. Put everything right with a single press", c: "Let Ann move again, and make all rows right with a single UPDATE" }, ok: x => { const L = x.acts.slice(-2); return L[0] === "move" && L[1] === "cAnn" && right(x.s); }, by: { acts: ["o3", "o4", "split", "move", "cAnn"] } },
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
