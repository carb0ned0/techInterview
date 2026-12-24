// ==== db.joins ====
// SQL joins: a guest list matched with meal cards. Which rows stay, which go missing, and which come out twice.
(() => {
  const NAME = { 1: "Nora", 2: "Omar", 3: "Lea", 4: "Tomas", 5: "Kim" }, DISH = ["curry", "pasta", "pizza", "salad", "soup", "tacos"], NUMS = [1, 2, 3, 4, 5, 7];
  const list = (L, w = "and") => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + ` ${w} ` + L[L.length - 1];
  const keepL = j => j === "left" || j === "full", keepR = j => j === "right" || j === "full", rows = n => n === 1 ? "1 row" : n + " rows", WORD = { inner: "INNER JOIN", left: "LEFT JOIN", right: "RIGHT JOIN", full: "FULL OUTER JOIN" };
  const START = [[3, "curry"], [1, "pasta"], [7, "pizza"], [1, "soup"]];
  PLAY({
    id: "db.joins",
    lang: "sql",
    name: { e: "Who is coming, and what do they eat?", c: "INNER, LEFT, RIGHT and FULL OUTER JOIN" },
    story: { e: "Every guest has a number. Each meal card that came back has a guest's number and a dish on it. You make one list for the kitchen. But a guest may have sent nothing, and a card may have a number that isn't on your list.", c: "<code>meals.guest_id</code> points at <code>guests.id</code>. The <code>ON</code> line decides which rows pair up. The kind of join decides what happens to rows without a partner." },
    start: { join: "left", press: "move", guests: [1, 2, 3, 4], cards: START },
    inputs: [
      { k: "join", n: { e: "Put on the list", c: "Join" }, t: "pick", opts: [["inner", { e: "Pairs", c: "INNER" }], ["left", { e: "All guests", c: "LEFT" }], ["right", { e: "All cards", c: "RIGHT" }], ["full", { e: "Both", c: "FULL" }]] },
      { k: "press", n: { e: "Pressing a card", c: "Pressing a meal" }, t: "pick", opts: [["move", { e: "changes its number", c: "changes guest_id" }], ["drop", { e: "takes it away", c: "deletes it" }]] },
    ],
    fix(n) { n.cards.sort((a, b) => a[1] < b[1] ? -1 : 1); n.guests.sort((a, b) => a - b); return n; },
    check: n => !n.guests.length ? "Keep at least one guest on the list." : "",
    tries: [
      { n: { e: "One guest sent all the cards", c: "One id in every meal" }, inp: { join: "left", press: "move", guests: [1, 2, 3], cards: [[2, "curry"], [2, "pasta"], [2, "soup"]] } },
      { n: { e: "Nobody sent a card", c: "meals is empty" }, inp: { join: "left", press: "move", guests: [1, 2, 3, 4], cards: [] } },
      { n: { e: "Pairs only, but no number fits", c: "INNER with no match" }, inp: { join: "inner", press: "move", guests: [1, 2], cards: [[4, "pasta"], [7, "soup"]] } },
    ],
    keep: true,
    random(r) {
      const guests = [1, 2, 3, 4, 5].filter(() => r() < .75), cards = DISH.filter(() => r() < .7).map(d => [NUMS[Math.floor(r() * 6)], d]);
      return { join: ["inner", "left", "right", "full"][Math.floor(r() * 4)], press: "move", guests: guests.length ? guests : [1], cards };
    },
    hint: { e: "Press a guest to cross them off the list. Press a card to change its number, or to take it away. Press a pale one with a + to add it.", c: "Press a guest to delete that row. Press a meal to change its <code>guest_id</code>, or to delete it. Press a pale one with a + to insert it." },
    code: ({ join }) => R`SELECT g.name, m.dish
FROM guests g
` + WORD[join] + R` meals m
  ON m.guest_id = g.id
ORDER BY g.id` + (keepR(join) ? " NULLS LAST" : "") + ", m.dish;",
    run({ join, guests, cards }, add) {
      const out = [], L = keepL(join), Rt = keepR(join), W = WORD[join], gone = [], done = [];
      const s = o => Object.assign({ g: null, c: null, look: false, out, gone, done, lost: false }, o);
      const orphans = cards.filter(([g]) => !guests.includes(g)), many = guests.find(g => cards.filter(c => c[0] === g).length > 1), alone = guests.find(g => !cards.some(c => c[0] === g));
      const goal = { inner: "This time it is only for pairs: a guest together with a card.", left: "This time it must have every guest.", right: "This time it must have every card.", full: "This time it must have every guest and every card." };
      const goalC = { inner: "<code>INNER</code> is about pairs that match.", left: "The word <code>LEFT</code> speaks about <code>guests</code>.", right: "The word <code>RIGHT</code> speaks about <code>meals</code>.", full: "The word <code>FULL</code> speaks about both." };
      add([2, 3], s(), `Your guests are on the left, the cards on the right. A line joins a card to the guest with the same number. The kitchen list is still empty. ${goal[join]}`,
        `<code>guests</code> is the left table because it stands after <code>FROM</code>. <code>meals</code> is the right one. ${goalC[join]}`);
      for (const g of guests) {
        const mine = cards.filter(c => c[0] === g), n = NAME[g];
        add([4], s({ g, look: true }), `${g === guests[0] ? "Start with" : "Next is"} ${n}, number ${g}. Look at every card for a ${g}.`, `Take the row <code>(${g}, '${n}')</code> and test every meal: is <code>m.guest_id = ${g}</code>?`);
        if (!mine.length) {
          const ask = g === alone ? { q: { e: `No card has ${n}'s number. What happens to ${n}?`, c: `No meal has guest_id ${g}. What does this ${W} do with ${n}?` },
            opts: [{ e: `${n} is on the list with a blank dish`, c: `A row (${n}, NULL)` }, { e: `${n} is not on the list`, c: "No row at all" }, { e: `${n} gets a row for every card`, c: `One row for every meal` }].slice(0, cards.length ? 3 : 2), a: L ? 0 : 1,
            why: L ? { e: "This list must have every guest. A blank dish shows you who to ask.", c: `${join === "left" ? "LEFT" : "FULL"} keeps left rows without a match. The columns of the other table become NULL.` } : { e: join === "inner" ? "This list is only for pairs, and one guest alone isn't a pair." : "This list must have every card, not every guest.", c: join === "inner" ? "INNER keeps a row only if ON is true for a pair." : "For rows without a match, RIGHT keeps those of the right table. guests is the left one." } } : null;
          if (L) { out.push([n, null]); done.push("g" + g); } else gone.push("g" + g);
          add([3], s({ g, lost: !L }), L ? `No card has a ${g}. ${n} still goes on the list, with the dish left blank.` : `No card has a ${g}, so ${n} doesn't get on the list. Nothing tells you that someone is missing.`,
            L ? `No match, but <code>${W}</code> keeps the left row. It fills <code>dish</code> with <code>NULL</code>.` : `No match, and <code>${W}</code> doesn't keep left rows without one. ${n} is dropped without a warning.`, ask);
        }
        mine.forEach((c, i) => {
          const ask = i === 0 && g === many ? { q: { e: `How many times will ${n} be on the kitchen list?`, c: `How many rows will the result have for ${n}?` }, opts: [{ e: `Once, because ${n} is one person`, c: "1, because id is unique in guests" }, { e: `${mine.length} times, once for each card`, c: `${mine.length}, one for each matching meal` }, { e: `Once, with ${mine.length} dishes in one row`, c: `1, with ${mine.length} dishes in it` }], a: 1,
            why: { e: "Every pair of guest and card is a row of its own. So the number of rows is not the number of guests.", c: "A join makes one row for each pair that matches. One row on the left can be repeated many times." } } : null;
          out.push([n, c[1]]); done.push("c" + c[1]); if (i === mine.length - 1) done.push("g" + g);
          add([4, 1], s({ g, c: c[1] }), i ? `The ${c[1]} card has a ${g} too, so ${n} is on the list again. One guest, ${i + 1} rows.` : `The ${c[1]} card has a ${g}. That's a pair, so "${n}, ${c[1]}" goes on the list.`,
            i ? `<code>'${c[1]}'</code> matches as well. ${n}'s name is repeated: a join gives one row for <b>each</b> matching pair.` : `<code>${g} = ${g}</code> is true for <code>'${c[1]}'</code>, so <code>g.name</code> and <code>m.dish</code> become one row.`, ask);
        });
      }
      const askR = o => ({ q: { e: `The ${o[1]} card says ${o[0]}, and no guest has that number. What happens to it?`, c: `The meal '${o[1]}' has guest_id ${o[0]}, and no guest has that id. What does this ${W} do with it?` },
        opts: [{ e: "It is left out", c: "It is dropped" }, { e: "It goes on the list with a blank name", c: `A row (NULL, ${o[1]})` }, { e: `It goes to ${NAME[guests[0]]}, the first guest`, c: `A row (${NAME[guests[0]]}, ${o[1]})` }], a: Rt ? 1 : 0,
        why: Rt ? { e: "This list must have every card. A blank name shows you which card to check.", c: `${join === "right" ? "RIGHT" : "FULL"} keeps right rows without a match. The columns of guests become NULL.` } : { e: join === "inner" ? "This list is only for pairs, and a card alone isn't a pair." : "This list must have every guest, not every card.", c: join === "inner" ? "INNER keeps a row only if ON is true for a pair." : "For rows without a match, LEFT keeps those of the left table. meals is the right one." } });
      if (Rt) orphans.forEach((o, i) => { out.push([null, o[1]]); done.push("c" + o[1]);
        add([3], s({ c: o[1] }), `No guest has the number ${o[0]}. The ${o[1]} card still goes on the list, with the name left blank. Perhaps someone wrote the wrong number.`, `Nothing in <code>guests</code> has id ${o[0]}. <code>${W}</code> keeps the right row and fills <code>name</code> with <code>NULL</code>.`, i ? null : askR(o)); });
      else if (orphans.length) { gone.push(...orphans.map(o => "c" + o[1])); const one = orphans.length === 1, D = list(orphans.map(o => o[1]));
        add([3], s({ lost: true, c: one ? orphans[0][1] : null, bad: orphans.map(o => o[1]) }), one ? `The ${D} card has the number ${orphans[0][0]}, which no guest has. It isn't on the kitchen list, and nothing tells you so.` : `The cards for ${D} have numbers that no guest has. They aren't on the kitchen list, and nothing tells you so.`,
          `${one ? "One row" : orphans.length + " rows"} of <code>meals</code> found no guest. <code>${W}</code> drops unmatched rows of the right table without a warning.`, askR(orphans[0])); }
      const noDish = out.filter(r => r[1] === null).length, noName = out.filter(r => r[0] === null).length, twice = guests.filter(g => out.filter(r => r[0] === NAME[g]).length > 1).map(g => NAME[g]), left = gone.map(k => k[0] === "g" ? NAME[k.slice(1)] : `the ${k.slice(1)} card`);
      const parts = [], pc = [];
      if (noDish) { parts.push(`${noDish === 1 ? "One guest has" : noDish + " guests have"} no dish yet, so you know who to ask.`); pc.push(`${noDish === 1 ? "One guest has" : noDish + " guests have"} <code>NULL</code> as dish.`); }
      if (noName) { parts.push(`${noName === 1 ? "One dish has" : noName + " dishes have"} no name.`); pc.push(`${noName === 1 ? "One dish has" : noName + " dishes have"} <code>NULL</code> as name.`); }
      if (left.length) { parts.push(`Not on it: ${list(left)}.`); pc.push(`Dropped: ${list(left)}.`); }
      if (twice.length) { parts.push(`${list(twice)} ${twice.length > 1 ? "are" : "is"} on it more than once, so don't count rows to count people.`); pc.push(`${list(twice)} ${twice.length > 1 ? "are" : "is"} repeated, so <code>COUNT(*)</code> doesn't count guests.`); }
      if (!parts.length) { parts.push("Every guest has exactly one dish, and every card has its guest."); pc.push("Every row found exactly one partner, so all four joins give this same result."); }
      add([5], s({ end: true }), `The list is done: <b>${rows(out.length)}</b>. ${out.length ? parts.join(" ") : cards.length ? `No card has the number of a guest, so there isn't a single pair.` : `Without cards there is nothing to put on ${join === "right" ? "this list of cards" : "a list of pairs"}.`}`,
        `<b>${rows(out.length)}</b>, sorted by <code>g.id</code>${Rt ? ", with rows that have no guest last" : ""}. ${out.length ? pc.join(" ") : "No two rows matched, so the result is empty. That is not an error."}`);
      return out;
    },
    draw(s, { inp: { guests, cards, press }, code }) {
      // everybody and every dish has a fixed row, so nothing jumps; what isn't in the tables is pale and has a +
      const Y = i => 20 + i * 40, on = k => s.gone.includes(k) ? "bad" : s.done.includes(k) ? "seen" : "", lost = s.lost ? "bad" : "on", sep = code ? " | " : "  ";
      const G = [1, 2, 3, 4, 5].map((g, i) => { const has = guests.includes(g); return { k: "g" + g, x: 66, y: Y(i), v: has ? g + sep + NAME[g] : "+ " + NAME[g], box: true, bw: 118, tap: (has ? "g" : "G") + g, lbl: has ? `Guest ${g}, ${NAME[g]}: press to cross off` : `${NAME[g]} is not on the list: press to add`, cls: !has ? "dim" : g === s.g ? lost : on("g" + g) }; });
      const C = DISH.map((d, i) => { const c = cards.find(x => x[1] === d); return { k: "c" + d, x: 288, y: Y(i), v: c ? c[0] + sep + d : "+ " + d, box: true, bw: 130, tap: (c ? "c" : "C") + d, lbl: c ? `Card ${d} for number ${c[0]}: press to ${press === "drop" ? "take it away" : "change the number"}` : `No card for ${d}: press to add one`, cls: !c ? "dim" : d === s.c ? lost : (s.bad || []).includes(d) ? "bad" : s.look ? "wait" : on("c" + d) }; });
      // the lines start and end at small dots on the inner sides of the boxes, so that they never run behind another box
      const E = cards.filter(c => guests.includes(c[0])), now = c => c[0] === s.g && c[1] === s.c, dot = (n, x, cls) => ({ k: "p" + n.k, x, y: n.y, r: 3.5, v: "", cls });
      const P = G.filter(n => E.some(c => "g" + c[0] === n.k)).map(n => dot(n, 125, n.k === "g" + s.g && s.c ? "on" : "")).concat(C.filter(n => E.some(c => "c" + c[1] === n.k)).map(n => dot(n, 223, n.k === "c" + s.c ? "on" : "")));
      return [
        { t: "graph", h: 240, mw: 440, cap: code ? "guests (id | name) and meals (guest_id | dish)" : "Your guests, and the cards that came back", alt: "Guests and meal cards, with a line where the numbers are the same", nodes: G.concat(C, P),
          edges: E.map(c => ({ a: "pg" + c[0], b: "pc" + c[1], cls: now(c) ? "on" : s.done.includes("c" + c[1]) ? "seen" : "", v: now(c) ? `${c[0]} = ${c[0]}` : undefined })) },
        { t: "table", k: "r", cap: code ? `Result: ${rows(s.out.length)}` : `The kitchen list: ${rows(s.out.length)}`, cols: code ? ["name", "dish"] : ["Guest", "Dish"], empty: code ? "no rows" : "nothing on it",
          rows: s.out.map(([n, d], i) => ({ k: (n || "-") + "-" + (d || "-"), cls: !s.end && !s.look && !s.lost && i === s.out.length - 1 ? "on" : "", cells: code ? [n, d] : [n || "(blank)", d || "(blank)"] })) },
      ];
    },
    tap(k, s, inp) {
      const v = k.slice(1), g = +v;
      if (k[0] === "g") inp.guests = inp.guests.filter(x => x !== g);
      else if (k[0] === "G") inp.guests = inp.guests.concat(g).sort((a, b) => a - b);
      else if (k[0] === "C") inp.cards = inp.cards.concat([[inp.guests.find(x => !inp.cards.some(c => c[0] === x)) || 7, v]]).sort((a, b) => a[1] < b[1] ? -1 : 1);
      else if (inp.press === "drop") inp.cards = inp.cards.filter(c => c[1] !== v);
      else inp.cards = inp.cards.map(c => c[1] === v ? [NUMS[(NUMS.indexOf(c[0]) + 1) % NUMS.length], v] : c);
      return { inp };
    },
    goals: [
      { n: { e: "Make one list that shows guests without a card and also a card without a guest", c: "Get NULL in both columns of one result" }, ok: x => x.end && x.result.some(r => r[0] === null) && x.result.some(r => r[1] === null), by: { inp: { join: "full", press: "move", guests: [1, 2, 3, 4], cards: START } } },
      { n: { e: "Keep 4 guests, but get a list with exactly 4 rows that are all about one guest", c: "4 guests, and exactly 4 result rows that all have the same name" }, ok: x => x.end && x.inp.guests.length === 4 && x.result.length === 4 && x.result.every(r => r[0] && r[0] === x.result[0][0]), by: { inp: { join: "inner", press: "move", guests: [1, 2, 3, 4], cards: [[2, "curry"], [2, "pasta"], [2, "pizza"], [2, "soup"]] } } },
      { n: { e: "Change the cards until all four kinds of list would come out the same, with 4 guests", c: "4 guests: make INNER, LEFT, RIGHT and FULL give the same rows" }, ok: x => x.end && x.inp.guests.length === 4 && x.inp.cards.every(c => x.inp.guests.includes(c[0])) && x.inp.guests.every(g => x.inp.cards.some(c => c[0] === g)), by: { inp: { join: "left", press: "move", guests: [1, 2, 3, 4], cards: [[3, "curry"], [1, "pasta"], [2, "pizza"], [4, "soup"]] } } },
    ],
    think: ["Ask first: <b>whose rows must not get lost?</b> Put that table on the left and use a LEFT JOIN.", "Then ask: <b>how many partners can one row have?</b> With more than one, its row is repeated, and sums and counts grow.", "To find what is missing (\"guests without a card\"), keep everybody and look for the blanks: <code>LEFT JOIN … WHERE m.guest_id IS NULL</code>."],
    life: ["A school checks which pupils haven't handed in a form: all pupils on the left, forms on the right, then look for the gaps.", "An online shop lists every customer with their orders. With an inner join, customers who never ordered would be missing.", "Comparing your own notes of payments with a bank statement: things can be missing on either side, so you need both (full outer).", "A spreadsheet lookup such as <code>VLOOKUP</code> with an exact match is like a left join that takes only the first match."],
    map: [["Your guest list", "The left table, <code>guests</code>"], ["The cards that came back", "The right table, <code>meals</code>"], ["The number on a card", "<code>meals.guest_id</code>, a foreign key"], ["\"The numbers are the same\"", "<code>ON m.guest_id = g.id</code>"], ["A blank place on the list", "<code>NULL</code>"], ["The kitchen list", "The rows of the result"]],
    limit: "You would go through the cards guest by guest. A database chooses its own way, for example with an index or a hash table, and it promises an order only if you write <code>ORDER BY</code>. MySQL has no <code>FULL OUTER JOIN</code> and no <code>NULLS LAST</code>; there you put a LEFT and a RIGHT JOIN together with <code>UNION</code>. A real table would also use the foreign key to refuse a card with a number that doesn't exist.",
    // SQLite knows RIGHT and FULL OUTER JOIN only from version 3.39 on; before that the same rows come from LEFT JOINs
    pre: `import sqlite3
def joined(sql, kind, guests, meals, old=sqlite3.sqlite_version_info < (3, 39)):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE guests(id INTEGER PRIMARY KEY, name TEXT)")
    db.execute("CREATE TABLE meals(guest_id INTEGER, dish TEXT)")
    db.executemany("INSERT INTO guests VALUES (?, ?)", guests)
    db.executemany("INSERT INTO meals VALUES (?, ?)", meals)
    if old and kind in ("right", "full"):
        right = "SELECT g.id AS i, g.name AS n, m.dish AS d FROM meals m LEFT JOIN guests g ON m.guest_id = g.id"
        extra = " UNION ALL SELECT g.id, g.name, NULL FROM guests g WHERE g.id NOT IN (SELECT guest_id FROM meals)"
        sql = "SELECT n, d FROM (" + right + (extra if kind == "full" else "") + ") ORDER BY i IS NULL, i, d"
    return db.execute(sql).fetchall()`,
    py: ({ join, guests, cards }) => `joined(SQL, "${join}", ${JSON.stringify(guests.map(g => [g, NAME[g]]))}, ${JSON.stringify(cards.map(c => c.slice()))})`,
  });
})();
