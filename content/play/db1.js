// ==== db.joins ====
// SQL joins: a guest list matched with meal cards. Which rows stay, which go missing, and which come out twice.
(() => {
  const NAME = { 1: "Nora", 2: "Omar", 3: "Lea", 4: "Tomas", 5: "Kim" }, DISH = ["curry", "pasta", "pizza", "salad", "soup", "toast"], NUMS = [1, 2, 3, 4, 5, 7];
  const PIC = { 1: "woman", 2: "man", 3: "oldwoman", 4: "person", 5: "child", curry: "bowl", pasta: "pasta", pizza: "pizza", salad: "salad", soup: "pan", toast: "bread" };
  const list = (L, w = "and") => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + ` ${w} ` + L[L.length - 1];
  const keepL = j => j === "left" || j === "full", keepR = j => j === "right" || j === "full", rows = n => n === 1 ? "1 row" : n + " rows", WORD = { inner: "INNER JOIN", left: "LEFT JOIN", right: "RIGHT JOIN", full: "FULL OUTER JOIN" };
  const START = [[3, "curry"], [1, "pasta"], [7, "pizza"], [1, "soup"]];
  PLAY({
    id: "db.joins",
    lang: "sql",
    name: { e: "Who is coming, and what do they eat?", c: "INNER, LEFT, RIGHT and FULL OUTER JOIN" },
    aim: { e: "See which rows a join keeps, which it leaves out, and which come out twice.", c: "See which rows each kind of join keeps, drops or repeats." },
    link: { e: "Guests and cards are two tables. A join pairs the rows with the same number. A list that must have every guest is a LEFT JOIN, and a blank on it is NULL.", c: "Two tables, one shared number: a join makes a row of each pair that matches. LEFT, RIGHT and FULL also keep rows without a partner, with NULL in the gap." },
    story: ({ join }) => ({ e: `Each guest has a number. A meal card has a guest's number and a dish. The kitchen list must have ${{ inner: "only pairs of guest and card", left: "every guest on it", right: "every card on it", full: "every guest and every card" }[join]}.`, c: "<code>meals.guest_id</code> points at <code>guests.id</code>. <code>ON</code> decides which rows pair up. The kind of join decides what happens to the rest." }),
    task: { e: "Work out who gets on the kitchen list, and how many times.", c: "Work out which rows are in the result, and how many each guest has." },
    press: ({ press }) => ({ e: `Press a guest to cross them off. Press a card to ${press === "drop" ? "take it away" : "change its number"}. Press a pale one with a + to add it.`, c: `Press a guest to delete the row. Press a meal to ${press === "drop" ? "delete it" : "change <code>guest_id</code>"}. Press a pale one with a + to insert it.` }),
    watch: { e: "The guests and the cards that have no line. What happens to them on the kitchen list?", c: "The rows that have no line. What does the result do with them?" },
    got: ({ join }) => ({
      inner: { e: "Only pairs get on this list. A guest without a card and a card without a guest are both missing, and nothing tells you so. So ask first: who must not get lost?", c: "<code>INNER JOIN</code> gives one row for each pair that matches, and nothing else. Rows without a match are missing, on both sides and without an error. So ask first whose rows must not get lost." },
      left: { e: "Each guest is on this list: once for every card, or once with a blank when no card came. But a card that fits no guest is missing, and nothing tells you so. Which side must be complete is your choice.", c: "<code>LEFT JOIN</code> gives one row for each pair that matches. It also keeps left rows without a match, with <code>NULL</code> for the other table. Right rows without a match are dropped, without an error." },
      right: { e: "Each card is on this list, and one that fits no guest has a blank for the name. But a guest without a card is missing, and nothing tells you so. Which side must be complete is your choice.", c: "<code>RIGHT JOIN</code> gives one row for each pair that matches. It also keeps right rows without a match, with <code>NULL</code> for the other table. Left rows without a match are dropped, without an error." },
      full: { e: "Nothing gets lost on this list. Each pair has a row, and a guest or a card without a partner has a row with a blank. So you see the gaps on both sides.", c: "<code>FULL OUTER JOIN</code> gives one row for each pair that matches, and keeps the unmatched rows of both tables, with <code>NULL</code> for the other side. So you see the gaps on both sides." } })[join],
    quiz: { q: { e: "20 pupils need a form. 17 have handed in one each, 3 haven't. You join the list of pupils with the forms, and every pupil must be on it. How many rows?", c: "<code>pupils</code> has 20 rows, <code>forms</code> has one row each for 17 of them. <code>FROM pupils LEFT JOIN forms</code>: how many rows come out?" },
      opts: ["3", "17", "20"], a: 2,
      why: { e: "17 pairs, and 3 rows with a blank for the form. On a list of pairs only, those 3 pupils would be missing, and nothing would tell you.", c: "17 pairs that match, and 3 pupils with <code>NULL</code> for the form. An <code>INNER JOIN</code> would give 17 rows, and the 3 pupils would be missing without an error." } },
    start: { join: "left", press: "move", guests: [1, 2, 3, 4], cards: START },
    turn: { inp: { join: "left", press: "move", guests: [1, 2, 3, 5], cards: [[2, "curry"], [5, "pasta"], [5, "salad"], [4, "soup"]] }, e: "Other guests, other cards. Again every guest must be on the list. Who gets a row, and who gets two?", c: "Other rows, again a LEFT JOIN. How many rows does each guest get, and what is NULL?" },
    inputs: [
      { k: "join", n: { e: "Put on the list", c: "Join" }, t: "pick", opts: [["inner", { e: "Pairs", c: "INNER" }], ["left", { e: "All guests", c: "LEFT" }], ["right", { e: "All cards", c: "RIGHT" }], ["full", { e: "All guests and all cards", c: "FULL" }]] },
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
      const s = o => Object.assign({ g: null, c: null, out, gone, done, lost: false }, o);
      const orphans = cards.filter(([g]) => !guests.includes(g)), many = guests.find(g => cards.filter(c => c[0] === g).length > 1), alone = guests.find(g => !cards.some(c => c[0] === g));
      const goalC = { inner: "<code>INNER</code> is about pairs that match.", left: "The word <code>LEFT</code> speaks about <code>guests</code>.", right: "The word <code>RIGHT</code> speaks about <code>meals</code>.", full: "The word <code>FULL</code> speaks about both." };
      add([2, 3], s(), "Your guests are on the left, the cards on the right. A line joins each card to the guest with the same number. Now write the kitchen list, one guest after the other.",
        `<code>guests</code> is the left table because it stands after <code>FROM</code>. <code>meals</code> is the right one. ${goalC[join]}`);
      let none = 0;
      for (const g of guests) {
        const mine = cards.filter(c => c[0] === g), n = NAME[g];
        if (!mine.length) {
          const ask = g === alone ? { q: { e: `${n} is number ${g}, and no card has a ${g}. What happens to ${n}?`, c: `No meal has guest_id ${g}. What does this ${W} do with ${n}?` },
            opts: [{ e: `${n} is on the list with a blank dish`, c: `A row (${n}, NULL)` }, { e: `${n} is not on the list`, c: "No row at all" }, { e: `${n} gets a row for every card`, c: `One row for every meal` }].slice(0, cards.length ? 3 : 2), a: L ? 0 : 1,
            why: L ? { e: "This list must have every guest. A blank dish shows you who to ask.", c: `${join === "left" ? "LEFT" : "FULL"} keeps left rows without a match. The columns of the other table become NULL.` } : { e: join === "inner" ? "This list is only for pairs, and one guest alone isn't a pair." : "This list must have every card, not every guest.", c: join === "inner" ? "INNER keeps a row only if ON is true for a pair." : "For rows without a match, RIGHT keeps those of the right table. guests is the left one." } } : null;
          if (L) { out.push([n, null]); done.push("g" + g); } else gone.push("g" + g);
          add([3], s({ g, lost: !L }), L ? none++ ? `${n} is number ${g}, and no card has that number either. So ${n} gets a row with a blank dish as well.` : `${n} is number ${g}, and no card has a ${g}. But every guest must be on this list, so ${n} gets a row with a blank dish. Now you can see who to ask.` : none++ ? `${n} is number ${g}, and no card has that number either. So ${n} isn't on the list.` : `${n} is number ${g}, and no card has a ${g}. ${join === "inner" ? "This list is only for pairs" : "This list must have every card, not every guest"}, so ${n} isn't on it. Nothing tells you that someone is missing.`,
            L ? `No <code>m.guest_id</code> is ${g}, but <code>${W}</code> keeps the left row. It fills <code>dish</code> with <code>NULL</code>.` : `No <code>m.guest_id</code> is ${g}, and <code>${W}</code> doesn't keep left rows without one. ${n} is dropped without a warning.`, ask);
        }
        mine.forEach((c, i) => {
          const ask = i === 0 && g === many ? { q: { e: `${n} is number ${g}, and ${mine.length} cards have a ${g}. How many rows will ${n} get on the list?`, c: `How many rows will the result have for ${n}?` }, opts: [{ e: `1, because ${n} is one person`, c: "1, because id is unique in guests" }, { e: `${mine.length}, one for each card`, c: `${mine.length}, one for each matching meal` }, { e: `1, with ${mine.length} dishes in it`, c: `1, with ${mine.length} dishes in it` }], a: 1,
            why: { e: "Every pair of guest and card is a row of its own. So the number of rows is not the number of guests.", c: "A join makes one row for each pair that matches. One row on the left can be repeated many times." } } : null;
          out.push([n, c[1]]); done.push("c" + c[1]); if (i === mine.length - 1) done.push("g" + g);
          add([4, 1], s({ g, c: c[1] }), i ? `The ${c[1]} card has a ${g} as well. That's another pair, so ${n} gets another row. One guest, ${i + 1} rows: a join writes one row for each pair.` : `${n} is number ${g}, and the ${c[1]} card has a ${g}. That's a pair, so "${n}: ${c[1]}" goes on the list.`,
            i ? `<code>'${c[1]}'</code> matches as well. ${n}'s name is repeated: a join gives one row for <b>each</b> matching pair.` : `${n} has <code>id</code> ${g}. <code>${g} = ${g}</code> is true for <code>'${c[1]}'</code>, so <code>g.name</code> and <code>m.dish</code> become one row.`, ask);
        });
      }
      const askR = o => ({ q: { e: `The ${o[1]} card says ${o[0]}, and no guest has that number. What happens to it?`, c: `The meal '${o[1]}' has guest_id ${o[0]}, and no guest has that id. What does this ${W} do with it?` },
        opts: [{ e: "It is left out", c: "It is dropped" }, { e: "It goes on the list with a blank name", c: `A row (NULL, ${o[1]})` }, { e: `It goes to ${NAME[guests[0]]}, the first guest`, c: `A row (${NAME[guests[0]]}, ${o[1]})` }], a: Rt ? 1 : 0,
        why: Rt ? { e: "This list must have every card. A blank name shows you which card to check.", c: `${join === "right" ? "RIGHT" : "FULL"} keeps right rows without a match. The columns of guests become NULL.` } : { e: join === "inner" ? "This list is only for pairs, and a card alone isn't a pair." : "This list must have every guest, not every card.", c: join === "inner" ? "INNER keeps a row only if ON is true for a pair." : "For rows without a match, LEFT keeps those of the left table. meals is the right one." } });
      if (Rt) orphans.forEach((o, i) => { out.push([null, o[1]]); done.push("c" + o[1]);
        add([3], s({ c: o[1] }), `No guest has the number ${o[0]}. The ${o[1]} card still goes on the list, with the name left blank. Perhaps someone wrote the wrong number.`, `Nothing in <code>guests</code> has id ${o[0]}. <code>${W}</code> keeps the right row and fills <code>name</code> with <code>NULL</code>.`, i ? null : askR(o)); });
      else if (orphans.length) { gone.push(...orphans.map(o => "c" + o[1])); const one = orphans.length === 1, D = list(orphans.map(o => o[1]));
        add([3], s({ lost: true, c: one ? orphans[0][1] : null, bad: orphans.map(o => o[1]) }), one ? `The ${D} card has the number ${orphans[0][0]}, which no guest has. This list is made from ${join === "inner" ? "pairs" : "guests"}, so the card is left out, and nothing tells you so.` : `The cards for ${D} have numbers that no guest has. They aren't on the kitchen list, and nothing tells you so.`,
          `${one ? "One row" : orphans.length + " rows"} of <code>meals</code> found no guest. <code>${W}</code> drops unmatched rows of the right table without a warning.`, askR(orphans[0])); }
      const noDish = out.filter(r => r[1] === null).length, noName = out.filter(r => r[0] === null).length, twice = guests.filter(g => out.filter(r => r[0] === NAME[g]).length > 1).map(g => NAME[g]), left = gone.map(k => k[0] === "g" ? NAME[k.slice(1)] : `the ${k.slice(1)} card`), leftC = gone.map(k => k[0] === "g" ? NAME[k.slice(1)] : `the meal <code>'${k.slice(1)}'</code>`);
      const parts = [], pc = [];
      if (noDish) { parts.push(`${noDish === 1 ? "One guest has" : noDish + " guests have"} no dish yet, so you know who to ask.`); pc.push(`${noDish === 1 ? "One guest has" : noDish + " guests have"} <code>NULL</code> as dish.`); }
      if (noName) { parts.push(`${noName === 1 ? "One dish has" : noName + " dishes have"} no name.`); pc.push(`${noName === 1 ? "One dish has" : noName + " dishes have"} <code>NULL</code> as name.`); }
      if (left.length) { parts.push(`Not on it: ${list(left)}.`); pc.push(`Dropped: ${list(leftC)}.`); }
      if (twice.length) { parts.push(`${list(twice)} ${twice.length > 1 ? "have" : "has"} more than one row.`); pc.push(`${list(twice)} ${twice.length > 1 ? "are" : "is"} repeated, so <code>COUNT(*)</code> doesn't count guests.`); }
      if (!parts.length) { parts.push("Every guest has exactly one dish, and every card has its guest."); pc.push("Every row found exactly one partner, so all four joins give this same result."); }
      add([5], s({ end: true }), `The list is done: <b>${rows(out.length)}</b>. ${out.length ? parts.join(" ") : cards.length ? `No card has the number of a guest, so there isn't a single pair.` : `Without cards there is nothing to put on ${join === "right" ? "this list of cards" : "a list of pairs"}.`}`,
        `<b>${rows(out.length)}</b>${out.length > 1 ? ", sorted by <code>g.id</code>" : ""}${noName && out.length > noName ? ", and rows without a guest come last" : ""}. ${out.length ? pc.join(" ") : "No two rows matched, so the result is empty. That is not an error."}`);
      return out;
    },
    draw(s, { inp: { guests, cards, press }, code }) {
      // everybody and every dish has a fixed row, so nothing jumps; what isn't in the tables is pale and has a +
      const Y = i => 20 + i * 40, on = k => s.gone.includes(k) ? "bad" : s.done.includes(k) ? "seen" : "", lost = s.lost ? "bad" : "on", sep = code ? " | " : " ";
      const G = [1, 2, 3, 4, 5].map((g, i) => { const has = guests.includes(g); return { k: "g" + g, y: Y(i), v: has ? g + sep + NAME[g] : "+ " + NAME[g], ...(code ? { x: 66, box: true, bw: 118 } : { x: 22, pic: PIC[g], pw: 34, lab: "right" }), tap: (has ? "g" : "G") + g, lbl: has ? `Guest ${g}, ${NAME[g]}: press to cross off` : `${NAME[g]} is not on the list: press to add`, cls: !has ? "dim" : g === s.g ? lost : on("g" + g) }; });
      const C = DISH.map((d, i) => { const c = cards.find(x => x[1] === d); return { k: "c" + d, y: Y(i), v: c ? c[0] + sep + d : "+ " + d, ...(code ? { x: 288, box: true, bw: 130 } : { x: 262, pic: PIC[d], pw: 34, lab: "right" }), tap: (c ? "c" : "C") + d, lbl: c ? `Card ${d} for number ${c[0]}: press to ${press === "drop" ? "take it away" : "change the number"}` : `No card for ${d}: press to add one`, cls: !c ? "dim" : d === s.c ? lost : (s.bad || []).includes(d) ? "bad" : on("c" + d) }; });
      // the lines start and end at small dots on the inner sides of the boxes, so that they never run behind another box
      const E = cards.filter(c => guests.includes(c[0])), now = c => c[0] === s.g && c[1] === s.c, dot = (n, x, cls) => ({ k: "p" + n.k, x, y: n.y, r: 3.5, v: "", cls });
      const P = G.filter(n => E.some(c => "g" + c[0] === n.k)).map(n => dot(n, code ? 125 : 110, n.k === "g" + s.g && s.c ? "on" : "")).concat(C.filter(n => E.some(c => "c" + c[1] === n.k)).map(n => dot(n, code ? 223 : 236, n.k === "c" + s.c ? "on" : "")));
      const hot = i => !s.end && !s.lost && i === s.out.length - 1 ? "on" : "";   // the row that has just been written
      return [
        { t: "graph", h: 240, mw: 440, can: code ? "Press a row of either table" : "Press a guest or a card", cap: code ? "guests (id | name) and meals (guest_id | dish)" : "Your guests, and the cards that came back", alt: "Guests and meal cards, with a line where the numbers are the same", nodes: G.concat(C, P),
          edges: E.map(c => ({ a: "pg" + c[0], b: "pc" + c[1], cls: now(c) ? "on" : s.done.includes("c" + c[1]) ? "seen" : "", v: now(c) ? `${c[0]} = ${c[0]}` : undefined })) },
        code ? { t: "table", k: "r", cap: `Result: ${rows(s.out.length)}`, cols: ["name", "dish"], empty: "no rows", rows: s.out.map(([n, d], i) => ({ k: (n || "-") + "-" + (d || "-"), cls: hot(i), cells: [n, d] })) }
          : { t: "lines", k: "r", prose: true, cap: `The kitchen list: ${rows(s.out.length)}`, empty: "nothing on it", items: s.out.map(([n, d], i) => ({ k: (n || "-") + "-" + (d || "-"), cls: hot(i), v: `${n || "(blank)"}: ${d || "(blank)"}` })).concat(s.end ? [] : [0, 1, 2, 3, 4].slice(s.out.length).map(i => ({ k: "free" + i, v: "" }))) },   // an empty sheet with room for five, so that the Next button doesn't move with every row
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
      { n: { e: "Make one list with a blank dish and a blank name on it", c: "Get NULL in both columns of one result" }, ok: x => x.end && x.result.some(r => r[0] === null) && x.result.some(r => r[1] === null), by: { inp: { join: "full", press: "move", guests: [1, 2, 3, 4], cards: START } },
        hint: { e: "Under \"Put on the list\", which choice loses neither guests nor cards?", c: "Which join keeps the unmatched rows of both tables?" }, how: { e: "It puts all guests and all cards on the list, a FULL JOIN. Omar and Tomas have no card: blank dish. The pizza card fits nobody: blank name.", c: "It uses FULL OUTER JOIN. Omar and Tomas have no meal, so dish is NULL. The pizza has no guest, so name is NULL." } },
      { n: { e: "Keep 4 guests, but get a list of exactly 4 rows that are all about one of them", c: "4 guests, and exactly 4 result rows that all have the same name" }, ok: x => x.end && x.inp.guests.length === 4 && x.result.length === 4 && x.result.every(r => r[0] && r[0] === x.result[0][0]), by: { inp: { join: "inner", press: "move", guests: [1, 2, 3, 4], cards: [[2, "curry"], [2, "pasta"], [2, "pizza"], [2, "soup"]] } },
        hint: { e: "Guests without a card must not get a row. Which kind of list leaves them out?", c: "Which join drops guests without a meal?" }, how: { e: "All 4 cards have Omar's number, so Omar gets 4 rows. The list is for pairs only, so the three guests without a card are left out.", c: "All 4 meals have guest_id 2, so Omar matches 4 times. INNER drops the three guests without a meal." } },
      { n: { e: "Keep 4 guests, and change the cards until no guest and no card is without a partner", c: "4 guests: make INNER, LEFT, RIGHT and FULL give the same rows" }, ok: x => x.end && x.inp.guests.length === 4 && x.inp.cards.every(c => x.inp.guests.includes(c[0])) && x.inp.guests.every(g => x.inp.cards.some(c => c[0] === g)), by: { inp: { join: "left", press: "move", guests: [1, 2, 3, 4], cards: [[3, "curry"], [1, "pasta"], [2, "pizza"], [4, "soup"]] } },
        hint: { e: "Press a card to change its number. Each guest needs a card with their number.", c: "Every guest_id must exist in guests, and every guest needs a meal." }, how: { e: "It gives the pizza card to Omar and the soup card to Tomas. Now nothing is left over, so all four kinds of list come out the same.", c: "The pizza gets guest_id 2, the soup gets 4. No row is unmatched, so there's nothing that the four joins could treat differently." } },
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
// ==== db.intro ====
// A tool shed with two linked lists: members, and loan slips that carry only a member's number. With rules, wrong entries are refused; without them, the lists slowly stop being true.
(() => {
  const TOOLS = ["drill", "saw", "ladder", "rake", "tent"], NEW = ["Kim", "Leo", "Mia", "Noa", "Pia", "Sam", "Tom", "Uma"], FIRST = ["lend2", "dup", "phone", "lend9", "ask"];
  const PIC = { Ana: "woman", Ben: "man", Cleo: "oldwoman", Kim: "person", Leo: "man", Mia: "woman", Noa: "person", Pia: "woman", Sam: "man", Tom: "oldman", Uma: "woman" };
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cap = w => w[0].toUpperCase() + w.slice(1), n1 = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const own = (s, l) => s.members.filter(m => m.id === l.id), aim = s => s.members.find(m => m.id === 2) || s.members[0], free = s => { let n = 1; while (s.members.some(m => m.id === n)) n++; return n; };
  const right = s => new Set(s.members.map(m => m.id)).size === s.members.length && s.loans.every(l => own(s, l).length === 1 && own(s, l)[0].u === l.who);   // no number twice, and every slip leads to the one who has the tool
  const fresh = () => ({ members: [["Ana", 1], ["Ben", 2], ["Cleo", 3]].map(([name, id]) => ({ u: id, id, name, phone: "555-010" + id })), loans: [{ tool: "drill", id: 2, who: 2 }, { tool: "saw", id: 1, who: 1 }], made: 3, calls: 0, hotM: [], hotL: [], ans: null, msg: null, log: [], left: [], asked: [] });
  const YES = { e: "Written down.", c: "OK", cls: "ok" }, UNIQUE = { e: "Rosa says no. Nothing was written.", c: "UNIQUE constraint failed: members.id", cls: "bad" }, FOREIGN = { e: "Rosa says no. Nothing was written.", c: "FOREIGN KEY constraint failed", cls: "bad" };

  // one thing that happens at the desk. s.log keeps the number of the statement, its values and what came back
  function desk(s, key, add, { keys }) {
    s.hotM = []; s.hotL = []; s.ans = null; s.msg = YES;
    const once = (k, q) => s.asked.includes(k) ? null : (s.asked.push(k), q), note = (n, vals, out) => s.log.push([n, vals, out]), told = (e, c) => { s.msg = { e: "Nothing to write.", c: "no statement needed", cls: "" }; add(null, s, e, c); };
    if (key === "join" || key === "dup") {
      const id = key === "join" ? free(s) : (aim(s) || { id: 1 }).id, has = s.members.filter(m => m.id === id), name = NEW[(s.made - 3) % NEW.length], u = s.made + 1;
      if (s.members.length > 4) return told("The members list is full for this picture. Let somebody leave first.", "This picture shows five members at most. Delete one first.");
      s.made++;
      const q = has.length ? once("dup", { q: { e: `${name} wants to join and asks for the number ${id}. ${has[0].name} already has it. What happens?`, c: `A new row (${id}, '${name}') comes in, and id ${id} exists already. What happens?` }, opts: [{ e: `${name} gets it, and ${has[0].name} loses it`, c: `It replaces ${has[0].name}'s row` }, { e: "It is refused", c: "The database refuses the row" }, { e: "Both have the same number now", c: "Two rows have the same id" }], a: keys ? 1 : 2,
        why: keys ? { e: "A number is only useful if it means exactly one person. Rosa looks it up before she writes.", c: "A primary key is unique. The database itself checks it, whichever program sends the row." } : { e: "Nobody looks. A piece of paper takes whatever is written on it.", c: "Without PRIMARY KEY, id is a column like any other. Nothing says that its values must differ." } }) : null;
      if (has.length && keys) { note(7, [id, name, "555-01" + (20 + u)], "refused"); s.msg = UNIQUE; s.hotM = has.map(m => m.u);
        return add([7, 2], s, `${name} wants to join with the number ${id}, but that one belongs to ${has[0].name}. If both had it, nobody could say whose slips those are. So Rosa refuses, and ${name} must take another number.`, `<code>id</code> is the <b>primary key</b>: one value, one row. The <code>INSERT</code> fails and the table stays as it was.`, q); }
      const m = { u, id, name, phone: "555-01" + (20 + u) }, old = s.loans.filter(l => l.id === id); s.members.push(m); s.hotM = [u]; note(7, [id, name, m.phone], "ok");
      return has.length ? add([7], s, `Nobody checks, so now ${and(has.map(x => x.name).concat(name))} are ${has.length === 1 ? "both" : "all"} number ${id}. ${old.length ? `A slip with a ${id} leads to more than one person` : "From now on, a slip for " + id + " could mean any of them"}.`, `Accepted: without <code>PRIMARY KEY</code>, ${n1(has.length + 1, "row")} share <code>id = ${id}</code>. The number no longer identifies anybody.`, q)
        : old.length ? add([7], s, `Number ${id} was free again, so ${name} gets it. But old slips still say ${id}: now it looks as if ${name} has the ${and(old.map(l => l.tool))}.`, `<code>id = ${id}</code> was free, but ${n1(old.length, "row")} of <code>loans</code> still ${old.length === 1 ? "has it, and now points" : "have it, and now point"} at the wrong person.`)
          : add([7, ...(keys ? [2] : [])], s, `${name} joins with the number ${id}, which nobody has. ${keys ? `From now on, ${id} is enough to say who is meant` : "That's luck, because nobody checks it"}.`, `A new row in <code>members</code>. Its <code>id</code> is ${keys ? "checked and unique" : "unique by luck, because nothing checks it"}.`);
    }
    if (key.startsWith("lend")) {
      const u = +key.slice(4), ghost = u === 9, m = s.members.find(x => x.u === u), tool = TOOLS.find(t => !s.loans.some(l => l.tool === t));
      if (!ghost && !m) return told("This person isn't a member any more, so nobody lends them anything. Press somebody on the list.", "That row was deleted already. Press a member who is still in the table.");
      if (!tool) return told("Every tool is out. Press a slip to bring one back first.", "All five tools are in <code>loans</code>. Press a loan to delete it first.");
      const id = ghost ? 9 : m.id, q = ghost ? once("ghost", { q: { e: `Somebody writes a slip: the ${tool} goes to number 9. No member has the number 9. What happens?`, c: `A loan ('${tool}', 9) comes in, but members has no id 9. What happens?` }, opts: [{ e: "The slip is kept", c: "The row is stored" }, { e: "Number 9 becomes a member without a name", c: "A member 9 is created, with NULLs" }, { e: "The slip is refused", c: "The database refuses the row" }], a: keys ? 2 : 0,
        why: keys ? { e: "A slip that leads to nobody is worthless: the tool would be gone. Rosa checks the list before she gives it away.", c: "A foreign key must point at a row that exists. The database looks in members before it stores the loan." } : { e: "Nobody compares it with the list. The mistake only shows when somebody needs the tool.", c: "Without REFERENCES, member_id is only a number. Nothing compares it with members." } }) : null;
      if (ghost && keys) { note(8, [tool, 9], "refused"); s.msg = FOREIGN; return add([8, 6], s, `Somebody writes a slip: the ${tool} goes to number 9. But there's no 9 on the members list, so Rosa refuses it, and the ${tool} stays in the shed. The mistake is found now, not in three months.`, `<code>member_id</code> is a <b>foreign key</b>: it must match an <code>id</code> in <code>members</code>. There is no 9, so the <code>INSERT</code> fails.`, q); }
      s.loans.push({ tool, id, who: ghost ? 0 : u }); s.hotL = [tool]; if (m) s.hotM = [u]; note(8, [tool, id], "ok"); const same = s.members.filter(x => x.id === id).length;
      return ghost ? add([8], s, `Somebody writes a slip for number 9, and nobody checks it. So it leads to nobody. The ${tool} has left the shed, and the lists can't say where it is.`, `Stored without a check. This row has no partner in <code>members</code>, so it points at nothing.`, q)
        : add([8, ...(keys ? [6] : [])], s, `The ${tool} goes to ${m.name}. The slip says only "${id}", not the name or the phone${same > 1 ? ". But more than one person has that number" : ": those are on the members list already"}.`, `<code>loans</code> stores only <code>member_id = ${id}</code>. ${same > 1 ? `But ${same} rows have that <code>id</code>.` : "Name and phone stay in <code>members</code>, in one place."}`);
    }
    if (key.startsWith("ret:")) {
      const tool = key.slice(4), l = s.loans.find(x => x.tool === tool);
      if (!l) return told(`The ${tool} is back in the shed already. Press a slip that is still there.`, `There is no loan for <code>'${tool}'</code> any more. Press one that is still in the table.`);
      s.loans = s.loans.filter(x => x !== l); note(10, [tool], "ok");
      return add([10], s, `The ${tool} is back, so its slip goes into the bin. The members list doesn't change.`, `<code>DELETE</code> removes one row of <code>loans</code>. Nothing points at a loan, so nothing can break.`);
    }
    if (key === "ask") {
      s.ans = s.loans.flatMap(l => own(s, l).map(m => [l.tool, m.name, m.phone])).sort((a, b) => a[0] + a[1] < b[0] + b[1] ? -1 : 1); note(12, [], s.ans.map(r => r.slice()));
      const none = s.loans.filter(l => !own(s, l).length).map(l => l.tool), two = s.loans.filter(l => own(s, l).length > 1).map(l => l.tool), wrong = s.loans.filter(l => l.who && own(s, l).length === 1 && own(s, l)[0].u !== l.who).map(l => l.tool), N = s.loans.length;
      if (!N) return add([12, 13, 14, 15], s, "Every tool is in the shed, so there's nobody to call.", "<code>loans</code> is empty, so the result has no rows.");
      if (none.length || two.length || wrong.length) return add([12, 13, 14, 15], s, `${none.length ? `The ${and(none)} ${none.length > 1 ? "are" : "is"} missing: ${none.length > 1 ? "those slips lead" : "its slip leads"} to nobody. ` : ""}${two.length ? `The ${and(two)} ${two.length > 1 ? "are" : "is"} listed more than once. ` : ""}${wrong.length ? `The ${and(wrong)} ${wrong.length > 1 ? "stand" : "stands"} next to somebody who never borrowed ${wrong.length > 1 ? "them" : "it"}.` : ""}`.trim(),
        `No error, just a wrong answer. ${none.length ? `<code>JOIN</code> finds no member for ${n1(none.length, "loan")} and leaves ${none.length > 1 ? "them" : "it"} out. ` : ""}${two.length ? `${n1(two.length, "loan")} ${two.length > 1 ? "match" : "matches"} several rows. ` : ""}${wrong.length ? `${n1(wrong.length, "loan")} ${wrong.length > 1 ? "match" : "matches"} a new row with a reused <code>id</code>.` : ""}`.trim());
      return add([12, 13, 14, 15], s, keys ? "Rosa follows every slip to the list and reads out name and phone. Each tool has exactly one name next to it, and the phones are up to date." : "Every slip leads to exactly one person, and to the right one. That's good luck or good care, because nobody checks what is written.", `<code>JOIN</code> follows each <code>member_id</code> to its row in <code>members</code>. ${n1(N, "loan")}, ${n1(N, "row")}: ${keys ? "the keys make sure that each one has" : "each one happens to have"} exactly one partner.`);
    }
    const m = aim(s); if (!m) return told("Nobody is on the members list. Let somebody join first.", "<code>members</code> is empty. Insert somebody first.");
    const all = s.members.filter(x => x.id === m.id), mine = s.loans.filter(l => l.id === m.id);
    if (key === "phone") {
      const phone = "555-01" + (50 + s.calls++ % 40), q = mine.length > 1 && mine.every(l => l.who === m.u) ? once("phone", { q: { e: `${m.name} has a new phone number, and ${n1(mine.length, "tool")} at home. In how many places must Rosa change it?`.replace(" Rosa", keys ? " Rosa" : " somebody"), c: `${mine.length} loans point at member ${m.id}. How many rows must change when the phone does?` }, opts: [{ e: `${mine.length + 1}: on the list and on every slip`, c: `${mine.length + 1}: in both tables` }, { e: `${mine.length}: on every slip`, c: `${mine.length}: every loan` }, { e: `Only on the list`, c: `Only the rows of members with id ${m.id}` }], a: 2, why: { e: "The slips never had the phone on them, only the number. That's why the lists can't disagree about it.", c: "loans stores member_id, not the phone. A fact that is stored once can't disagree with itself." } }) : null;
      all.forEach(x => { x.phone = phone; }); s.hotM = all.map(x => x.u); note(9, [phone, m.id], "ok");
      return add([9], s, all.length > 1 ? `The new phone is for number ${m.id}. But ${and(all.map(x => x.name))} share that number, so it's written next to ${all.length > 2 ? "all" : "both"} of them.` : `${m.name} has a new phone number. It is written once, on the members list. ${mine.length ? "Every slip with a " + m.id + " leads there, so all of them are right at once." : "Later slips will lead there too."}`,
        all.length > 1 ? `<code>WHERE id = ${m.id}</code> finds ${all.length} rows, so ${all.length > 2 ? "all of them get" : "both get"} the new phone. For only one of them is it right.` : `<code>UPDATE</code> changes one row. ${mine.length ? `The ${mine.length > 1 ? mine.length + " loans need" : "loan needs"} no change, because the phone was never copied there.` : "No loan has a copy of the phone."}`, q);
    }
    if (key === "leave") {
      const q = mine.length && keys ? once("leave", { q: { e: `${m.name} wants to leave, but still has the ${and(mine.map(l => l.tool))}. What does Rosa do?`, c: `DELETE member ${m.id}, while ${n1(mine.length, "loan")} still ${mine.length > 1 ? "point" : "points"} there. What happens?` }, opts: [{ e: `She says no until ${mine.length > 1 ? "they are" : "it is"} back`, c: "It is refused" }, { e: `She crosses out ${m.name}, the slips stay`, c: "The member goes, the loans stay" }, { e: "She throws the slips away too", c: "The loans are deleted too" }], a: 0, why: { e: "Without the name on the list, the slips would lead to nobody. So the tools must come back first.", c: "REFERENCES protects both sides. Deleting the loans too is possible, but only if you ask for it with ON DELETE CASCADE." } }) : null;
      if (mine.length && keys) { note(11, [m.id], "refused"); s.msg = FOREIGN; s.hotM = [m.u]; s.hotL = mine.map(l => l.tool); return add([11, 6], s, `${m.name} wants to leave, but ${mine.length > 1 ? "slips still say" : "a slip still says"} ${m.id}. Without ${m.name} on the list, ${mine.length > 1 ? "they" : "it"} would lead to nobody. So Rosa refuses until ${mine.length > 1 ? "the tools are" : "the tool is"} back.`, `The foreign key works in this direction too: ${n1(mine.length, "loan")} would point at nothing. Delete ${mine.length > 1 ? "them" : "it"} first.`, q); }
      s.members = s.members.filter(x => x.id !== m.id); s.left.push(...all.map(x => x.name)); note(11, [m.id], "ok");
      return add([11], s, `${and(all.map(x => x.name))} ${all.length > 1 ? `are ${all.length > 2 ? "all" : "both"} crossed out, because they share`+" the number " + m.id : "is crossed out"}. ${mine.length ? `The ${and(mine.map(l => l.tool))} ${mine.length > 1 ? "are" : "is"} still out, and now nobody knows with whom.` : all.length > 1 ? `No slip says ${m.id}, so at least no tool is lost.` : `No slip has the number ${m.id}, so nothing is lost.`}`,
        `<code>WHERE id = ${m.id}</code> removes ${n1(all.length, "row")}. ${mine.length ? `${n1(mine.length, "loan")} now ${mine.length > 1 ? "point" : "points"} at nothing, and nothing stopped it.` : keys ? "No loan points there, so the database allows it." : "No loan points there, so no loan loses its member."}`);
    }
  }
  const redo = (inp, acts) => { const s = fresh(); for (const k of inp.first.concat(acts)) desk(s, k, () => {}, inp); return s; };
  PLAY({
    id: "db.intro",
    lang: "sql",
    name: { e: "Who has the drill? Two lists in a tool shed", c: "Tables, rows and keys" },
    aim: { e: "See why each fact is written down once, and how wrong entries are kept out.", c: "See how keys let one table point at another, and keep wrong rows out." },
    link: { e: "The two lists are tables: a row for each thing, a column for each fact. A member's number is the primary key, the number on a slip a foreign key. Rosa is the database.", c: "members has one row per person. loans only points there with member_id. The database checks every INSERT and DELETE, so each pointer leads to exactly one row." },
    story: ({ keys }) => ({ e: "Neighbours share a tool shed. A slip for a tool on loan has only the member's number on it. " + (keys ? "Rosa checks every entry." : "Rosa, who checks the entries, is away."), c: "<code>loans.member_id</code> points at <code>members.id</code>. " + (keys ? "The rules are part of the tables, so the database checks every row." : "But no rule in the tables says so here, so the database takes any number.") }),
    task: { e: "Work out which entries are written down, which ones are refused, and why.", c: "Work out which rows are stored, which ones are refused, and why." },
    press: { e: "Press a member to lend them the next tool. Press a slip to bring that tool back.", c: "Press a member to insert a loan for them. Press a loan to delete it." },
    watch: { e: "The lines: does every slip lead to exactly one person?", c: "The lines: does every <code>member_id</code> lead to exactly one row of <code>members</code>?" },
    got: ({ keys }) => keys ? { e: "Each fact has one place: the phone is on the members list, and a slip has only the number. That works as long as every number leads to exactly one person. So each entry is checked before it's written down.", c: "<code>loans</code> stores only <code>member_id</code>, so name and phone stand in one row of <code>members</code>. The primary key keeps every <code>id</code> unique. The foreign key refuses a number that no member has." }
      : { e: "Without a check, a list takes every entry, right or wrong, and nobody notices. It comes out when you need the answer: a slip can lead to nobody, to two people, or to the wrong one.", c: "Without <code>PRIMARY KEY</code> and <code>REFERENCES</code>, the database stores a wrong number like a right one. Later there's still no error, only a wrong answer: rows can be missing, doubled, or show the wrong member." },
    quiz: { q: { e: "Ana is number 1. A second Ana joins and gets number 7. What has to change, so that the slips still lead to the right Ana?", c: "<code>members</code> has the row (1, 'Ana'). Now (7, 'Ana') comes in too. What has to change, so that each loan still finds its member?" },
      opts: [{ e: "Nothing: the numbers are different", c: "Nothing: the two ids are different" }, { e: "One Ana has to join with another name", c: "One Ana has to be stored with another name" }, { e: "The slips: they need the last name too", c: "loans needs a column for the last name" }], a: 0,
      why: { e: "A slip says 1 or 7 and never a name, so it still leads to one Ana only. That's why every member gets a number: two people can have the same name, and a name can change.", c: "The query compares <code>member_id</code> with <code>id</code>, never with <code>name</code>. That's why a row gets an <code>id</code>: two people can have the same name, and a name can change." } },
    start: { keys: 1, first: FIRST },
    turn: { inp: { keys: 1, first: ["lend3", "leave", "ret:drill", "lend9", "ask"] }, e: "Another day at the desk, and Ben wants to leave. Which entries does Rosa refuse this time?", c: "Other statements, and one of them deletes Ben's row. Which ones does the database refuse?" },
    inputs: [{ k: "keys", n: { e: "At the desk", c: "Rules in the tables" }, t: "pick", num: true, opts: [[1, { e: "Rosa checks", c: "With keys" }], [0, { e: "Nobody checks", c: "Without keys" }]] }],
    restart: true,
    tries: [{ n: { e: "The same day, but nobody checks", c: "The same statements, no keys" }, inp: { keys: 0, first: FIRST } }, { n: { e: "Nobody checks, and Ben leaves", c: "No keys: delete, then insert" }, inp: { keys: 0, first: ["lend2", "leave", "ask", "join", "ask"] } }],
    random(r) { const A = ["lend1", "lend2", "lend3", "dup", "phone", "lend9", "leave", "join", "phone", "ask"], n = 3 + Math.floor(r() * 3); return { keys: r() < .5 ? 1 : 0, first: Array.from({ length: n }, () => A[Math.floor(r() * A.length)]).concat("ask") }; },
    hint: { e: "Press a member to lend them the next tool. Press a slip to bring the tool back. The buttons do the rest.", c: "Press a member to insert a loan. Press a loan to delete it. Each <code>?</code> is filled with a value when a statement runs." },
    code: ({ keys }) => `CREATE TABLE members (
  id INTEGER${keys ? " PRIMARY KEY" : ""},
  name TEXT, phone TEXT);
CREATE TABLE loans (
${keys ? "  tool TEXT, member_id INTEGER\n    REFERENCES members(id)" : "  tool TEXT,\n  member_id INTEGER"});
INSERT INTO members VALUES (?, ?, ?);
INSERT INTO loans VALUES (?, ?);
UPDATE members SET phone = ? WHERE id = ?;
DELETE FROM loans WHERE tool = ?;
DELETE FROM members WHERE id = ?;
SELECT l.tool, m.name, m.phone
FROM loans l
JOIN members m ON m.id = l.member_id
ORDER BY l.tool, m.name;`,
    run(inp, add) {
      const s = fresh();
      add([1, 2, 3, 4, 5, 6], s, "Three members, two tools on loan. A line goes from each slip to the person with that number.", inp.keys ? "Each row of <code>members</code> is one person, each column one fact. <code>PRIMARY KEY</code> and <code>REFERENCES</code> are the two rules." : "The same tables without <code>PRIMARY KEY</code> and <code>REFERENCES</code>. The database now takes every row it gets.");
      inp.first.forEach((k, i) => desk(s, k, i < inp.first.length - 1 ? add : (l, st, e, c, q) => add(l, st, e + (inp.keys ? " That's because every entry was checked before it was written down." : right(st) ? "" : " Nobody checked the entries, so nobody noticed."), c, q), inp));
      return s.log.map(x => x[2]);
    },
    act(s, key, add, inp, o) { let E = o && o.skipped ? "The example was played to its end first. " : ""; desk(s, key, (l, st, e, c, q) => add(l, st, E + e, E + c, q), inp); },
    acts(s, { code }) {
      const m = aim(s), n = free(s), full = s.members.length > 4;
      const who = NEW[(s.made - 3) % NEW.length];
      return [{ k: "join", n: { e: `${who} joins as ${n}`, c: "Add id " + n }, ic: "plus", off: full }, { k: "dup", more: true, n: { e: `${who} joins as ${m ? m.id : 1}`, c: `Add id ${m ? m.id : 1}` }, ic: "plus", off: full || !m }, { k: "lend9", more: true, n: { e: "Lend to number 9", c: "Loan for 9" }, ic: "tool", off: s.loans.length > 4 },
        { k: "phone", more: true, n: { e: `${m ? m.name : "?"}: new phone`, c: "UPDATE " + (m ? m.name : "") }, ic: "phone", off: !m }, { k: "leave", n: { e: `${m ? m.name : "?"} leaves`, c: "DELETE " + (m ? m.name : "") }, ic: "close", off: !m }, { k: "ask", n: { e: "Who has what?", c: "SELECT" }, ic: "search" }];
    },
    draw(s, { code }) {
      const Y = i => 20 + i * 40, sep = code ? " | " : " · ", twin = m => s.members.filter(x => x.id === m.id).length > 1;
      // the lines run between small dots at the inner sides of the boxes, so that they never cross another box
      const dot = (k, x, y) => ({ k, x, y, r: 3.5, v: "" }), N = [], E = [];
      s.members.forEach((m, i) => { N.push({ k: "m" + m.u, y: Y(i), ...(code ? { x: 82, v: m.id + sep + m.name + sep + m.phone, box: true, bw: 160 } : { x: 24, v: m.id + sep + m.name, sub: m.phone, pic: PIC[m.name], pw: 36, lab: "right" }), tap: "lend" + m.u, lbl: `Number ${m.id}, ${m.name}, ${m.phone}: press to lend a tool`, cls: s.hotM.includes(m.u) ? "on" : twin(m) ? "bad" : "" }); if (s.loans.some(l => l.id === m.id)) N.push(dot("pm" + m.u, code ? 162 : 116, Y(i))); });
      s.loans.forEach((l, i) => { const M = own(s, l); N.push({ k: "l" + l.tool, x: 304, y: Y(i), v: l.tool + sep + l.id, box: true, bw: 106, tap: "ret:" + l.tool, lbl: `Slip: ${l.tool} for number ${l.id}. Press to bring it back`, cls: s.hotL.includes(l.tool) ? "on" : M.length ? "" : "bad" }); if (M.length) N.push(dot("pl" + l.tool, 251, Y(i)));
        M.forEach(m => E.push({ a: "pl" + l.tool, b: "pm" + m.u, cls: s.hotM.includes(m.u) || s.hotL.includes(l.tool) ? "on" : M.length > 1 ? "bad" : "" })); });
      return [
        { t: "graph", h: 40 * Math.max(4, s.members.length, s.loans.length), mw: 460, can: code ? "Press a row of either table" : "Press a person or a slip", cap: code ? "members, and loans (tool | member_id)" : "The members, and the slips for tools on loan", alt: "Members on the left, slips on the right, with a line from each slip to the member with that number", nodes: N, edges: E },
        s.ans && code ? { t: "table", k: "ans", cap: `Result: ${n1(s.ans.length, "row")}, for ${n1(s.loans.length, "loan")}`, cols: ["tool", "name", "phone"], empty: "no rows", rows: s.ans.slice(0, 8).map(r => ({ k: r[0] + r[1], cells: r })).concat(s.ans.length > 8 ? { k: "more", cells: ["…", `${s.ans.length - 8} more`, ""] } : []) }
          : s.ans ? { t: "text", k: "msg", cap: `Who has what? ${n1(s.ans.length, "line")}, for ${n1(s.loans.length, "tool")} on loan`, v: s.ans.length ? s.ans.slice(0, 6).map(r => `${r[0]}: ${r[1]}, ${r[2]}`).join("\n") + (s.ans.length > 6 ? `\n… and ${s.ans.length - 6} more` : "") : s.loans.length ? "Not one name." : "Nothing is out." }
          : { t: "text", k: "msg", cap: code ? "The database answers" : "At the desk", v: s.msg ? (code ? s.msg.c : s.msg.e) : code ? "Tables are ready" : "Nothing yet today.", cls: s.msg ? s.msg.cls : "" },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Rosa checks: let Ben leave the shed for good", c: "With keys: delete Ben's row" }, hint: { e: "Which slips still say 2? Without Ben, they would lead to nobody.", c: "Which loans still have member_id 2? Without Ben, they would point at nothing." }, how: { e: "It brings back the drill and the ladder first. Now no slip says 2, so Ben can be crossed out, and no slip leads to nobody.", c: "It deletes the two loans of member 2 first. Now no row points at Ben, so the foreign key allows the DELETE." }, ok: x => !!x.inp.keys && x.s.left.includes("Ben"), by: { acts: ["ret:drill", "ret:ladder", "leave"] } },
      { n: { e: "Rosa checks: one person has three tools. Ask who has what, and find the same phone three times", c: "With keys: get three rows with the same phone from SELECT" }, hint: { e: "Who has two tools already? One more is enough, and then somebody has to ask.", c: "Which member has two loans already? Insert one more, then run the SELECT." }, how: { e: "Ben has the drill and the ladder, and now he gets the rake. All three slips only say 2, so his one phone number is read out three times.", c: "Ben gets a third loan. All three rows hold only member_id 2, so the JOIN finds the same row, and the same phone, three times." }, ok: x => !!x.inp.keys && !!x.s.ans && x.s.ans.some(r => x.s.ans.filter(q => q[2] === r[2]).length > 2), by: { acts: ["lend2", "ask"] } },
      { n: { e: "Nobody checks: tidy up until 3 or more tools are out and each leads to the one who really has it", c: "Without keys: repair the data. 3 loans or more, each with its one true member, then SELECT" }, hint: { e: "Which slips lead to nobody, or to two people? Lend only to people who have their number alone.", c: "Which loans match no member, or two? Insert loans only for an id that is there once." }, how: { e: "It brings back the tools whose slips lead to nobody or to two people. Then Ana and Cleo borrow: their numbers belong to one person only.", c: "It deletes the loans that match no member or two. The new ones go to ids 1 and 3, and each of these belongs to only one row." }, ok: x => !x.inp.keys && !!x.s.ans && x.s.loans.length > 2 && x.s.loans.every(l => own(x.s, l).length === 1 && own(x.s, l)[0].u === l.who) && x.acts.length > 0, by: { inp: { keys: 0, first: FIRST }, acts: ["ret:rake", "ret:drill", "ret:ladder", "lend1", "lend3", "ask"] } },
    ],
    think: ["For every fact ask: <b>where does it belong, once?</b> A phone belongs to a person, not to each thing they borrow.", "Give each thing a number that never changes and never repeats. Let others point at it with that number.", "Put the rules where the data is. Then no program and no tired person can forget them."],
    life: ["A library card has a number. The loans are stored with that number, so moving house means changing one entry.", "Online shops link each order to a customer number and to product numbers.", "On your phone, a chat is linked to a contact. Change the name once, and it changes in every chat."],
    map: [["The members list", "The table <code>members</code>"], ["One line on it", "A row"], ["The number of a member", "The primary key, <code>members.id</code>"], ["The number on a slip", "The foreign key, <code>loans.member_id</code>"], ["Rosa's checks", "Constraints"], ["\"Who has what?\"", "A query with <code>SELECT</code>"]],
    limit: "This shows one part of what a database does. It also lets many people read and write at the same time, survives a crash in the middle of a change, and finds one row among millions quickly. A detail: SQLite checks <code>REFERENCES</code> only after <code>PRAGMA foreign_keys = ON</code>. The phone numbers are made up.",
    pre: `import sqlite3
def shed(sql, log):
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys = ON")
    S = sql.split(";")
    db.execute(S[0]); db.execute(S[1])
    # the line of the code where each statement starts
    AT = {7: S[2], 8: S[3], 9: S[4], 10: S[5], 11: S[6], 12: S[7]}
    for n, vals in [(7, (1, "Ana", "555-0101")), (7, (2, "Ben", "555-0102")), (7, (3, "Cleo", "555-0103")), (8, ("drill", 2)), (8, ("saw", 1))]:
        db.execute(AT[n], vals)
    out = []
    for n, vals in log:
        try:
            rows = db.execute(AT[n], vals).fetchall()
            out.append(rows if n == 12 else "ok")
        except sqlite3.IntegrityError:
            out.append("refused")
    return [out, sorted(db.execute("SELECT * FROM members")), sorted(db.execute("SELECT * FROM loans"))]`,
    py: (inp, acts) => `shed(SQL, ${JSON.stringify(redo(inp, acts).log.map(x => [x[0], x[1]]))})`,
    out: R => { const s = R.steps[R.steps.length - 1].s, by = (a, b) => a[0] === b[0] ? (a[1] < b[1] ? -1 : 1) : a[0] < b[0] ? -1 : 1; return [s.log.map(x => x[2]), s.members.map(m => [m.id, m.name, m.phone]).sort(by), s.loans.map(l => [l.tool, l.id]).sort(by)]; },
  });
})();
// ==== db.sql ====
// One SELECT on a stall at a school fair: every row is tested, cut down, sorted and counted off, in the order the database really works.
(() => {
  const NAMES = [["camera", "Omar"], ["clock", "Lea"], ["lamp", "Kim"], ["book", "Ana"], ["kite", "Lea"], ["game", "Tom"]], STEPS = [4, 8, 12, 18, 25, 30, null];
  const START = [30, 18, null, 4, 12, 25], and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cap = w => w[0].toUpperCase() + w.slice(1);
  const rows = n => n === 1 ? "1 row" : n + " rows", things = n => n === 1 ? "1 thing" : n + " things", p = v => v === null ? "NULL" : v;
  const COND = { lt: m => `price < ${m}`, ge: m => `price >= ${m}`, null: () => "price IS NULL", eq: () => "price = NULL" };
  const sql = ({ where, max, order, limit }) => ["SELECT name, price", "FROM things", ...(where === "all" ? [] : ["WHERE " + COND[where](max)]), ...(order === "none" ? [] : [`ORDER BY price${order === "desc" ? " DESC" : ""}, name`]), ...(limit ? ["LIMIT " + limit] : [])];
  // the whole question in words, and what the helper has to find out about each card
  const Q = max => ({ lt: `under ${max}`, ge: `${max} or more`, null: "with no price on the card", eq: "that costs the same as \"?\"" });
  const words = ({ where, max, order, limit }) => `Name and price of ${where === "all" ? "everything" : `everything ${Q(max)[where]}`}${order === "none" ? "" : order === "asc" ? ", cheapest first" : ", most expensive first"}${limit ? `, but only ${limit}` : ""}.`;
  // true, false, or null when nobody can say
  const test = (v, where, max) => where === "null" ? v === null : where === "eq" || v === null ? null : where === "lt" ? v < max : v >= max;
  PLAY({
    id: "db.sql",
    lang: "sql",
    name: { e: "Ask a stall: what is cheap enough, cheapest first?", c: "One SELECT, clause by clause" },
    aim: { e: "Find out in which order the parts of a question are worked out.", c: "Find out in which order the clauses of a SELECT take effect." },
    link: { e: "The stall is a table, each card a row. Your question is a SELECT: the stall is FROM, \"under 20\" is WHERE, \"cheapest first\" ORDER BY, \"only 2\" LIMIT. No price is NULL.", c: "You say what you want, not how to get it. FROM comes first, then WHERE, SELECT, ORDER BY, LIMIT. A NULL price is unknown, so WHERE drops that row." },
    story: inp => ({ e: `${inp.where === "eq" || inp.where === "null" ? "Six things, six cards." : "A stall has six things, each with a card."} You ask: "${words(inp)}"`, c: "The table <code>things</code> has the columns <code>name</code>, <code>price</code> and <code>seller</code>. You write <code>SELECT</code> first, but the database doesn't start there." }),
    task: { e: "Work out which things are in the answer, and in which order.", c: "Work out which rows come back, and in which order." },
    press: { e: "Press a thing to change its price. After 30 comes a card with no price.", c: "Press a row of <code>things</code> to change its <code>price</code>. After 30 comes <code>NULL</code>." },
    watch: { e: "Which job comes first, which one last, and how many cards are left after each.", c: "Which clause takes effect first, which one last, and how many rows are left after each." },
    got: ({ where, order, limit }) => where === "eq" ? { e: "A price that nobody knows is never \"the same\" as another one, so nothing is picked, and nobody warns you. To find the cards without a price, ask for exactly that.", c: "<code>= NULL</code> is never true, not even where the value is <code>NULL</code>. There's no error, only an empty result. To find the missing values, write <code>IS NULL</code>." }
      : where === "null" ? { e: "You can't compare a price that isn't there. But you can ask if it's missing, and that has a clear yes or no for every card.", c: "A comparison with <code>NULL</code> is unknown, but <code>IS NULL</code> is true or false for every row. That makes it the right test for a missing value." }
      : order === "none" && limit ? { e: "You said how many, but not in which order. So the helper counts off what happens to lie in front. \"The first ones\" only means something after sorting.", c: "<code>LIMIT</code> without <code>ORDER BY</code> gives you some rows, and nobody promises which. \"The first rows\" only means something after sorting." }
      : where === "all" ? { e: "The parts of a question are worked out in another order than you say them: take, read, sort, count. And when you don't ask for a certain price, a card with no price can be in the answer too.", c: "Clauses don't take effect in the order you write them. It's <code>FROM</code>, <code>SELECT</code>, <code>ORDER BY</code>, <code>LIMIT</code>. And without <code>WHERE</code>, a row with a <code>NULL</code> price can be in the result too." }
      : { e: "The parts of a question are worked out in another order than you say them: take, pick, read, sort, count. And a card with no price is never picked when you ask for cheap or for expensive things.", c: "Clauses don't take effect in the order you write them. It's <code>FROM</code>, <code>WHERE</code>, <code>SELECT</code>, <code>ORDER BY</code>, <code>LIMIT</code>. And a <code>NULL</code> price passes neither <code>&lt;</code> nor <code>&gt;=</code>." },
    quiz: { q: { e: "Ten children fill in a card, and two of them leave the age empty. You ask for everyone over 12 and get 5 names. How many do you get for \"12 or younger\"?", c: "<code>people</code> has 10 rows, and in two of them <code>age</code> is <code>NULL</code>. <code>WHERE age &gt; 12</code> returns 5 rows. How many does <code>WHERE age &lt;= 12</code> return?" },
      opts: ["5", { e: "Nobody can know that", c: "You can't know that" }, "3"], a: 2,
      why: { e: "Without an age, nobody can say yes to \"over 12\", and not to \"12 or younger\" either. So those two are in neither answer. Of the other eight, 5 are over 12, and 3 are left.", c: "For <code>NULL</code> both tests are unknown, and <code>WHERE</code> keeps only rows where the test is true. So two rows are in neither result, and 8 - 5 = 3 are left." } },
    start: { where: "lt", max: 20, order: "asc", limit: 2, prices: START },
    turn: { inp: { where: "lt", max: 20, order: "desc", limit: 2, prices: [8, null, 25, 4, 30, 12] }, e: "Other prices, and now the most expensive ones first. Which 2 things are in the answer?", c: "Other prices, and now ORDER BY price DESC. Which 2 rows come back?" },
    inputs: [
      { k: "where", n: { e: "Which ones?", c: "WHERE" }, t: "pick", opts: [["all", { e: "All", c: "(none)" }], ["lt", { e: "Under", c: "price <" }], ["ge", { e: "At least", c: "price >=" }], ["null", { e: "No price", c: "IS NULL" }], ["eq", { e: "Same as \"?\"", c: "= NULL" }]] },
      { k: "max", n: { e: "Under / at least", c: "< or >= this" }, t: "range", min: 5, max: 40, step: 5 },
      { k: "order", n: { e: "Sort", c: "ORDER BY" }, t: "pick", opts: [["none", { e: "Don't", c: "(none)" }], ["asc", { e: "Cheapest first", c: "price" }], ["desc", { e: "Priciest first", c: "price DESC" }]] },
      { k: "limit", n: { e: "How many?", c: "LIMIT" }, t: "pick", num: true, opts: [[1, "1"], [2, "2"], [3, "3"], [0, { e: "All", c: "(none)" }]] },
    ],
    tries: [
      { n: { e: "20 or more: is the lamp there?", c: "The other half: price >= 20" }, inp: { where: "ge", max: 20, order: "asc", limit: 0, prices: START } },
      { n: { e: "Same price as \"?\"", c: "The = NULL trap" }, inp: { where: "eq", max: 20, order: "asc", limit: 0, prices: START } },
      { n: { e: "Two things, not sorted", c: "LIMIT without ORDER BY" }, inp: { where: "lt", max: 20, order: "none", limit: 2, prices: START } },
    ],
    keep: true,
    random(r) { const n = k => Math.floor(r() * k); return { where: ["all", "lt", "ge", "null", "eq", "lt", "ge"][n(7)], max: 5 + 5 * n(8), order: ["none", "asc", "desc"][n(3)], limit: n(4), prices: NAMES.map(() => STEPS[n(7)]) }; },
    hint: { e: "Press a thing on the stall to change its price. After 30 comes a card with no price.", c: "Press a row of <code>things</code> to change its <code>price</code>. After 30 comes <code>NULL</code>." },
    code: n => sql(n).join("\n") + ";",
    run(inp, add) {
      const { where, max, order, limit, prices } = inp, L = sql(inp), line = w => L.findIndex(x => x.startsWith(w)) + 1, W = where !== "all", C = W ? COND[where](max) : "", name = i => NAMES[i][0];
      let left = NAMES.map((_, i) => i); const s = { at: "", rows: [], now: null, res: "", out: [], unk: [], short: false, n: {}, end: false };
      const what = Q(max)[where];
      add(null, s, "The helper makes a small job of each part of your question, but won't do them in the order you said them.", `You write the parts in this order, and they say <b>what</b> you want. How to get it is up to the database, and it works the parts out in another order.`);
      s.at = "FROM"; s.rows = left.slice(); s.n.FROM = 6;
      add([line("FROM")], s, "The first job is to take every card. The helper can't pick or sort before they know which stall you mean.", "<code>FROM</code> is worked out first: it says where the rows come from. All six rows start the journey, with all their columns.",
        { q: { e: "What must the helper do before anything else?", c: "Which part of the query is worked out first?" }, opts: [{ e: "Read out names and prices", c: "SELECT, because it is on the first line" }, { e: order === "none" ? "Count to a number" : "Sort the cards", c: order === "none" ? "LIMIT" : "ORDER BY" }, { e: "Get all the cards of this stall", c: "FROM" }], a: 2, why: { e: "Every other job needs the cards. We say the question in one order and do it in another.", c: "The written order and the working order differ. Without the rows there is nothing to choose, sort or count." } });
      s.at = "WHERE";
      if (W) for (let i = 0; i < 6; i++) {
        const v = prices[i], ok = test(v, where, max), n = name(i), first = !s.unk.some(k => prices[k] === null);
        const ask = v === null && first && where !== "null" ? where === "eq" ? { q: { e: `You ask for the same price as "?". The ${n}'s price is "?" too. Is it picked?`, c: `price is NULL in this row. Is NULL = NULL true?` }, opts: [{ e: "Yes, both are \"?\"", c: "Yes, both sides are NULL" }, { e: "No, because nobody can say if they are equal", c: "No, the result is unknown" }], a: 1, why: { e: "Two prices you don't know may be very different. To find cards without a price, ask for exactly that: \"no price\".", c: "NULL stands for a value nobody knows, and two unknown values may differ. To find them, write IS NULL." } }
          : { q: { e: `The ${n}'s card has no price. Is the ${n} ${where === "lt" ? "under " + max : max + " or more"}?`, c: `price is NULL in this row. Does it pass ${C}?` }, opts: [where === "lt" ? { e: "Yes, no price means it's free", c: "Yes, NULL counts as 0" } : { e: "Yes, or somebody would have written a price", c: "Yes, NULL counts as very large" }, { e: "Nobody can say, so it isn't picked", c: "The answer is unknown, so the row is left out" }, { e: "The helper stops and asks you", c: "The query stops with an error" }], a: 1, why: { e: "No price isn't the same as zero. Only cards where the answer is a clear yes are kept.", c: "NULL isn't 0. A comparison with NULL is unknown, and WHERE keeps only rows where the test is true." } } : null;
        s.now = i; s.res = ok ? "ok" : "bad"; if (ok === null) s.unk.push(i); if (!ok) { left = left.filter(x => x !== i); s.out.push(i); }
        s.rows = NAMES.map((_, k) => k).filter(k => left.includes(k) || k === i); s.n.WHERE = left.length;
        add([line("WHERE")], s, where === "eq" ? (v === null ? `The ${n} has no price either. Two unknown prices needn't be the same, so the answer isn't yes. The ${n} is left out.` : `Does ${v} equal a price that nobody knows? No one can say, so the ${n} is left out.`)
          : where === "null" ? (ok ? `The ${n} has no price on its card. That's what you asked for.` : `The ${n} has a price, so it isn't one of these.`)
            : ok === null ? `Nobody knows what the ${n} costs. Is it ${what}? The answer isn't yes, so it's left out, and nobody tells you.` : ok ? `The ${n} costs ${v}. That's ${where === "lt" ? "under " + max : `at least ${max}`}, so it stays.` : `The ${n} costs ${v}. That's not ${what}${v === max ? `: "under ${max}" doesn't include ${max} itself` : ""}, so it's left out.`,
          where === "null" ? (ok ? `<code>IS NULL</code> is the right test for a missing value: it is true for <code>'${n}'</code>.` : `<code>${v} IS NULL</code> is false, so <code>'${n}'</code> is dropped.`)
            : ok === null ? `<code>${p(v)} ${C.slice(6)}</code> is <b>unknown</b>. ${where === "eq" ? i ? `So <code>'${n}'</code> is dropped too.` : "This test is never true, whatever the price is, so it drops every row." : `<code>WHERE</code> keeps only true, so <code>'${n}'</code> is dropped without a warning.`}` : `<code>${v} ${C.slice(6)}</code> is ${ok}, so <code>'${n}'</code> ${ok ? "stays" : "is dropped"}.`, ask);
      }
      s.now = null; s.res = ""; s.rows = left.slice(); s.at = "SELECT"; s.short = true; s.n.SELECT = left.length;
      add([line("SELECT")], s, left.length ? "Now only what you want to hear: the name and the price. A card also says who brought the thing, but you didn't ask for that." : "Nothing is left, so there's no name and no price to read out. An empty answer is an answer too.",
        left.length ? "Only now does <code>SELECT</code> pick the columns, so <code>seller</code> goes. That's why most databases don't know a new name from <code>AS</code> in <code>WHERE</code> yet." : "No rows are left for <code>SELECT</code>. The result will be empty, which is not an error.");
      if (order !== "none") {
        const was = left.join(), dir = order === "asc" ? 1 : -1, cheap = order === "asc" ? "cheapest" : "most expensive", nul = left.filter(i => prices[i] === null).length, real = left.length - nul;
        const askO = limit && limit < left.length && real > 1 ? { q: { e: `You want the ${limit === 1 ? cheap + " one" : `${limit} ${cheap}`}. What if the helper took ${limit === 1 ? "one card" : limit + " cards"} first and sorted after that?`, c: `What if LIMIT ${limit} ran before ORDER BY?` }, opts: [{ e: "The answer would be the same", c: "The same result, only faster" }, { e: `They might miss the ${cheap}`, c: `It could keep the wrong ${limit === 1 ? "row" : "rows"}` }, { e: "They would have to start again", c: "It would be an error" }], a: 1, why: { e: `You only know what is ${cheap} once all are compared. So sort first, then count.`, c: `Which rows are ${cheap} is only known after all are sorted. So ORDER BY comes first, then LIMIT.` } } : null;
        left.sort((a, b) => { const x = prices[a], y = prices[b]; return x === y ? (name(a) < name(b) ? -1 : 1) : x === null ? -dir : y === null ? dir : (x - y) * dir; });
        s.at = "ORDER BY"; s.rows = left.slice(); s.n["ORDER BY"] = left.length;
        add([line("ORDER BY")], s, left.length < 2 ? `${left.length ? "With only one thing" : "With nothing left"} there's nothing to sort.` : nul && real ? `The cards are put in order, ${cheap} first. ${nul === 1 ? "The one" : "Those"} without a price can't be compared, so this helper lays ${nul === 1 ? "it" : "them"} ${order === "asc" ? "in front" : "at the end"}.` : `The cards are put in order, ${real ? cheap + " first" : "by name, because no price is known"}. ${left.join() === was ? "They were in this order already, but only now can you count on it." : "Only the answer is sorted: the stall itself stays as it is."}`,
          left.length < 2 ? `With ${left.length ? "one row" : "no rows"}, <code>ORDER BY</code> has nothing to sort.` : nul && real ? `<code>NULL</code> has no place among numbers. SQLite, used here, treats it as the smallest. PostgreSQL would put it at the other end.` : `Only the result is sorted, never the table. ${left.some((x, i) => i && prices[x] === prices[left[i - 1]]) ? "When two prices are equal, <code>name</code> decides." : "<code>name</code> would decide if two prices were equal."}`, askO);
      }
      if (limit) {
        const cut = left.slice(limit), ask = order === "none" && cut.length ? { q: { e: `Nothing was sorted. Which ${limit === 1 ? "one do" : limit + " do"} you get?`, c: `There is no ORDER BY. Which ${rows(limit)} will LIMIT ${limit} return?` }, opts: [{ e: "The cheapest", c: "The cheapest" }, { e: "Whatever happens to come first", c: "Any, no order is promised" }, { e: "Always those that were put on the stall first", c: "Always the ones inserted first" }], a: 1, why: { e: "You didn't say what \"first\" means, so nobody promised you anything. Another day it could be other cards.", c: "Without ORDER BY the database may return rows in any order. It often looks like insertion order, until one day it doesn't." } } : null;
        left = left.slice(0, limit); s.at = "LIMIT"; s.rows = left.slice(); s.n.LIMIT = left.length;
        add([line("LIMIT")], s, cut.length ? `Last job: count off ${limit} and stop.${order === "none" ? (limit === 1 ? " This one just happened to lie in front. Nobody promised which one it would be." : " These just happened to lie in front. Nobody promised which ones they would be.") : ` The ${and(cut.map(name))} ${cut.length > 1 ? "come" : "comes"} too late in the order, so you don't hear about ${cut.length > 1 ? "them" : "it"}.`}` : `You allowed ${limit}, and there ${left.length === 1 ? "is" : "are"} ${left.length ? left.length : "none"}. It's a limit, not a wish: nothing is added to fill it up.`,
          cut.length ? `<code>LIMIT ${limit}</code> cuts at the very end. ${order === "none" ? "Without <code>ORDER BY</code>, which rows you get is luck." : `${rows(cut.length)} got this far, but ${cut.length > 1 ? "are" : "is"} not in the result.`}` : `<code>LIMIT ${limit}</code> means "at most ${limit}". Here ${rows(left.length)} ${left.length === 1 ? "is" : "are"} left, so nothing is cut.`, ask);
      }
      s.at = ""; s.end = true;
      const lost = where === "lt" || where === "ge" ? s.unk : [], T = left.map(name);
      add(null, s, `${T.length ? `The answer: <b>${and(T)}</b>.` : "The answer is empty."} ${lost.length ? `The ${and(lost.map(name))} would be missing from "under ${max}" and also from "${max} or more".` : where === "eq" ? "\"Same as unknown\" never gives anything. Ask for \"no price\" instead." : "The stall itself hasn't changed."}`,
        `Result: <b>${rows(T.length)}</b>. ${lost.length ? `<code>${and(lost.map(name))}</code> ${lost.length > 1 ? "pass" : "passes"} neither <code>price &lt; ${max}</code> nor <code>price &gt;= ${max}</code>.` : where === "eq" ? "<code>= NULL</code> gives no error, just nothing. Write <code>IS NULL</code>." : "<code>SELECT</code> only reads: <code>things</code> is the same as before."}`);
      return left.map(i => [name(i), prices[i]]);
    },
    draw(s, { inp, code }) {
      const O = [["FROM", "Take", true], ["WHERE", "Pick", inp.where !== "all"], ["SELECT", "Read", true], ["ORDER BY", "Sort", inp.order !== "none"], ["LIMIT", "Count", inp.limit > 0]], has = i => s.rows.includes(i), said = !s.at && !s.end;
      if (said) O.unshift(...O.splice(2, 1)); // first as it is said, then in working order: the boxes glide to their new places
      const late = s.at === "ORDER BY" || s.at === "LIMIT" || s.end, X = k => 31 + k * 59.6;   // from the sorting on, the cards stand in the order of the answer
      const cards = NAMES.map(([n], i) => { const v = inp.prices[i], up = said || has(i); return { k: "t" + i, x: X(late && up ? s.rows.indexOf(i) : i), y: up ? 27 : 131, v: n, sub: v === null ? (code ? "NULL" : "?") : String(v), ...(code ? { box: true, bw: 54 } : { pic: n, pw: 44 }), tap: "t" + i, lbl: `${n}, ${v === null ? "no price" : v}: press for another price`, cls: i === s.now ? s.res : said ? "" : up ? "seen" : "dim" }; });
      return [
        { t: "cells", k: "job", cap: said ? (code ? "The parts, as you write them" : "The jobs, as you said them") : code ? "Worked out in this order (rows left)" : "The helper's jobs, in this order", items: O.map(([c, e, on]) => ({ k: c, v: code ? c : e, sub: !on ? "not used" : s.n[c] === undefined ? "…" : s.n[c] + " left", cls: !on ? "dim" : c === s.at ? "on" : s.n[c] === undefined ? "" : "seen" })) },
        { t: "graph", k: "all", h: 190, mw: 480, cap: s.end ? (code ? `Result: ${rows(s.rows.length)}` : `The answer: ${things(s.rows.length)}`) : code ? "The rows of things" : "The cards of the six things", alt: code ? "The rows of things: those still in are above the line, those left out below" : "One card for each thing: those still in are above the line, those left out below", nodes: [{ k: "l0", x: 0, y: 97, v: "", hide: true }, { k: "l1", x: 360, y: 97, v: "", hide: true }, ...cards], edges: [{ a: "l0", b: "l1", k: "line", v: "left out", cls: "dim" }] },
        { t: "table", k: "r", more: true, cap: s.end ? (code ? `Result: ${rows(s.rows.length)}` : `The answer: ${things(s.rows.length)}`) : code ? "Rows on their way to the result" : "Cards in the helper's hand", cols: (code ? ["name", "price", "seller"] : ["Thing", "Price", "Brought by"]).slice(0, s.short ? 2 : 3), empty: code ? "no rows" : "nothing",
          rows: s.rows.map(i => ({ k: NAMES[i][0], cls: i === s.now ? s.res : "", cells: [NAMES[i][0], inp.prices[i] === null && !code ? "?" : inp.prices[i], NAMES[i][1]].slice(0, s.short ? 2 : 3) })) },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.prices[i] = STEPS[(STEPS.indexOf(inp.prices[i]) + 1) % STEPS.length]; return { inp }; },
    goals: [
      { n: { e: "Get only the most expensive thing on the stall", c: "Return exactly one row: the highest price" }, hint: { e: "Sort so that it lies in front. How many cards do you need then?", c: "Sort so that it is the first row. How many rows do you need then?" }, how: { e: "It sorts all six by price, the most expensive first, and counts off one. Without the sorting, the card in front would be luck.", c: "ORDER BY price DESC puts the highest price first, and LIMIT 1 keeps only that row. Without ORDER BY, no row is promised." }, ok: x => x.end && x.inp.order === "desc" && x.result.length === 1 && x.result[0][1] !== null && x.result[0][1] === Math.max(...x.inp.prices), by: { inp: { where: "all", max: 20, order: "desc", limit: 1, prices: START } } },
      { n: { e: "Make two cards lose their price, then ask for exactly those two", c: "Set two prices to NULL and get exactly those two rows" }, hint: { e: "Press a thing again and again until its price is gone. Which question asks for such cards?", c: "Press a row until its price is NULL. Which test is true for a missing value?" }, how: { e: "The lamp and the book have no price now, and the question asks for cards without one. That's a clear yes or no for every card, so only these two come.", c: "Two prices are NULL, and the query says IS NULL. That is true or false for every row, never unknown, so exactly these two come back." }, ok: x => x.end && x.inp.where === "null" && x.result.length === 2 && x.inp.prices.filter(v => v === null).length === 2, by: { inp: { where: "null", max: 20, order: "asc", limit: 0, prices: [30, 18, null, null, 12, 25] } } },
      { n: { e: "Ask for things \"under\" a price, and get all six in the answer", c: "Keep WHERE price < … and still get all 6 rows" }, hint: { e: "Which card is never picked, whatever the limit is? And which price is the highest?", c: "Which row never passes the test, whatever the number is? And which price is the highest?" }, how: { e: "The lamp gets a price, because a card without one is never picked. And the limit is 35, above the 30 of the camera. So all six are clearly under it.", c: "The NULL gets a value, because NULL < 35 would be unknown. And 35 is above the highest price, 30. So the test is true for all six rows." }, ok: x => x.end && x.inp.where === "lt" && x.result.length === 6, by: { inp: { where: "lt", max: 35, order: "asc", limit: 0, prices: [30, 18, 4, 4, 12, 25] } } },
    ],
    think: ["Read a query in working order: <b>where from, which rows, which columns, in what order, how many</b>.", "For each column ask: <b>can the value be missing?</b> Then decide what should happen to those rows, and say it with <code>IS NULL</code> or <code>COALESCE</code>.", "Whenever you say \"first\", \"top\" or \"latest\", you need <code>ORDER BY</code>. Without it, nobody promises an order."],
    life: ["The filters of an online shop: under a price, cheapest first, 20 on a page. That's WHERE, ORDER BY and LIMIT.", "Your messages: only the unread ones, newest first, and only as many as fit on the screen.", "A survey about favourite food: people who left the question empty are neither in \"likes pizza\" nor in \"doesn't like pizza\"."],
    map: [["All cards of the stall", "<code>FROM things</code>"], ["\"Under 20\"", "<code>WHERE price &lt; 20</code>"], ["Only name and price", "<code>SELECT name, price</code>"], ["Cheapest first", "<code>ORDER BY price</code>"], ["\"Only 2\"", "<code>LIMIT 2</code>"], ["A card without a price", "<code>NULL</code>, tested with <code>IS NULL</code>"]],
    limit: "This is the order that decides the result. Inside, a database may take shortcuts, for example an index that is already sorted, as long as the answer is the same. <code>GROUP BY</code> and <code>HAVING</code> would come between WHERE and SELECT. Not every database writes <code>LIMIT</code>: SQL Server uses <code>TOP</code>.",
    pre: `import sqlite3
def ask(sql, things):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE things(name TEXT, price INTEGER, seller TEXT)")
    db.executemany("INSERT INTO things VALUES (?, ?, ?)", things)
    return db.execute(sql).fetchall()`,
    py: ({ prices }) => `ask(SQL, [${NAMES.map(([n, w], i) => `("${n}", ${prices[i] === null ? "None" : prices[i]}, "${w}")`).join(", ")}])`,
  });
})();
// ==== db.groupby ====
// Receipts go into piles, and every pile becomes one line. The same limit before the sorting (WHERE) or after it (HAVING) gives another answer.
(() => {
  const R0 = [["Deli", "Ana"], ["Toys", "Max"], ["Bike", "Zoe"], ["Deli", "Zoe"], ["Toys", "Ana"], ["Deli", "Max"], ["Bike", "Ana"], ["Toys", "Max"]], STEPS = [5, 9, 12, 18, 25, 30, 40, null];
  const START = [12, 40, 25, null, 9, 18, 30, 5], X = i => 62 + i * 118, r2 = v => v === null ? null : +v.toFixed(2);
  const PIC = { Deli: "cheese", Toys: "ball", Bike: "bike", Ana: "woman", Max: "man", Zoe: "oldwoman" };
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], rec = n => n === 1 ? "1 receipt" : n + " receipts", rows = n => n === 1 ? "1 row" : n + " rows";
  const sql = ({ by, where, having }) => [`SELECT ${by}, COUNT(*),`, "       SUM(amount), AVG(amount)", "FROM receipts", ...(where ? ["WHERE amount >= " + where] : []), "GROUP BY " + by, ...(having ? ["HAVING SUM(amount) >= " + having] : []), "ORDER BY " + by];
  PLAY({
    id: "db.groupby",
    lang: "sql",
    name: { e: "Where did the money go? Make piles of receipts", c: "GROUP BY, aggregates, WHERE and HAVING" },
    aim: { e: "See how many receipts become one line for each shop, with a count and a total.", c: "See how GROUP BY turns many rows into one row for each group." },
    link: { e: "Each receipt is a row. Sorting them into piles is GROUP BY, adding up a pile is SUM. A limit for single receipts is WHERE, a limit for the total of a pile is HAVING.", c: "WHERE tests single rows, GROUP BY puts equal values together, SUM and COUNT turn each group into one row, and HAVING tests whole groups." },
    story: ({ by, where, having }) => ({ e: `Ana, Max and Zoe share a box of receipts. You write one line for each ${by === "shop" ? "shop" : "person"}.${where || having ? ` ${where ? `Receipts under ${where}` : ""}${where && having ? " and totals" : having ? "Totals" : ""}${having ? ` under ${having}` : ""} are left out.` : ""}`, c: "<code>GROUP BY</code> puts rows with the same value into one group. Aggregates turn every group into <b>one row</b>. An <code>amount</code> can be <code>NULL</code>." }),
    task: { e: "Work out who gets a line on the list, and what the total on it is.", c: "Work out which rows come back, and with what sum." },
    press: { e: "Press a receipt to change its amount. After 40 comes a ?, an amount that nobody can read.", c: "Press a row to change its <code>amount</code>. After 40 comes <code>NULL</code>." },
    watch: { e: "How many lines does a pile give? And what can you still read there about a single receipt?", c: "How many rows does a group give? And what can you still read there about a single row?" },
    got: ({ by, where, having }) => where && having ? { e: "Two limits, two moments. The one for single receipts comes before the sorting, the one for totals after the adding. In between, the piles are made, and each pile becomes one line.", c: "<code>WHERE</code> drops single rows before <code>GROUP BY</code>. <code>HAVING</code> drops whole groups after it, when the sums exist. In between, every group becomes one row." }
      : where ? { e: `The limit was for single receipts, so it was checked before the sorting, when nobody knew a total. A ${by === "shop" ? "shop" : "person"} with no receipt left has no pile, and so no line, not even one with a 0.`, c: `<code>WHERE</code> tested each row before the grouping, when no sum existed. A ${by} with no row left has no group, so it's missing from the result. There is no row with a 0.` }
      : having ? { e: "Each pile gives one line, however many receipts lie on it. The limit was for totals, so it had to wait until the piles were added up. Then it kept or removed whole piles.", c: "Each group becomes one row. <code>HAVING</code> tests <code>SUM(amount)</code> of whole groups, so it has to wait for <code>GROUP BY</code>. <code>WHERE</code> can't do that: it sees one row at a time." }
      : { e: "What you sort by decides the answer: one pile for each different name, and one line for each pile. A line has a count, a total and an average, but no single receipt any more.", c: "<code>GROUP BY</code> decides what a row of the result stands for: one row for each different value. The single amounts are gone. Only what the aggregates made of them is left." },
    quiz: { q: { e: "Only classes with an average of at least 60 go on a list. One class has the marks 40, 80 and 90. What does the list say about it?", c: "A query groups by <code>class</code>, with <code>HAVING AVG(mark) &gt;= 60</code> and no <code>WHERE</code>. One class has the marks 40, 80 and 90. What does the result say about it?" },
      opts: ["Its average is 85, without the 40", "Its average is 70", "Nothing, because of the 40"], a: 1, why: { e: "The limit is for averages, not for single marks. So the 40 counts too: 210 shared by 3 is 70, and that's enough. A limit for single marks would take the 40 out first, and then the average would be 85.", c: "<code>HAVING</code> tests the whole group, so the 40 is still in it: 210 / 3 is 70. <code>WHERE mark &gt;= 60</code> would drop that row before the grouping, and then the average would be 85." } },
    start: { by: "shop", where: 0, having: 40, am: START },
    turn: { inp: { by: "buyer", where: 0, having: 45, am: [25, 9, 30, 12, 18, null, 5, 40] }, e: "Now one pile for each person, and totals under 45 are left out. Who gets a line?", c: "Now GROUP BY buyer, and HAVING SUM(amount) >= 45. Which rows come back?" },
    inputs: [
      { k: "by", n: { e: "One pile for each", c: "GROUP BY" }, t: "pick", opts: [["shop", { e: "Shop", c: "shop" }], ["buyer", { e: "Person", c: "buyer" }]] },
      { k: "where", n: { e: "Receipts of at least", c: "WHERE >=" }, t: "range", min: 0, max: 40, step: 5, fmt: (v, c) => v ? v : c ? "none" : "any" },
      { k: "having", n: { e: "Piles of at least", c: "HAVING SUM >=" }, t: "range", min: 0, max: 80, step: 5, fmt: (v, c) => v ? v : c ? "none" : "any" },
    ],
    tries: [
      { n: { e: "A limit of 10 for each receipt", c: "WHERE 10, no HAVING" }, inp: { by: "shop", where: 10, having: 0, am: START } },
      { n: { e: "Who paid how much?", c: "GROUP BY buyer" }, inp: { by: "buyer", where: 0, having: 0, am: START } },
      { n: { e: "Both limits", c: "WHERE and HAVING" }, inp: { by: "shop", where: 10, having: 50, am: START } },
    ],
    keep: true,
    random(r) { const n = k => Math.floor(r() * k); return { by: r() < .6 ? "shop" : "buyer", where: r() < .5 ? 0 : 5 * n(9), having: r() < .4 ? 0 : 5 * n(17), am: R0.map(() => STEPS[n(8)]) }; },
    hint: { e: "Press a receipt to change its amount. After 40 comes \"?\", an amount that nobody can read.", c: "Press a receipt to change its <code>amount</code>. After 40 comes <code>NULL</code>." },
    code: n => sql(n).join("\n") + ";",
    run({ by, where, having, am }, add) {
      const L = sql({ by, where, having }), line = w => L.findIndex(x => x.startsWith(w)) + 1, key = i => R0[i][by === "shop" ? 0 : 1], K = [...new Set(R0.map((_, i) => key(i)))].sort(), one = by === "shop" ? "shop" : "person";
      const s = { piles: {}, out: [], now: null, fresh: [], look: null, res: [], gone: [], sums: {}, judged: false, up: false, end: false }, plus = L => L.join(" + ");
      add([line("FROM")], s, `Eight receipts lie on the table, each with a shop, an amount and a name.${am.includes(null) ? " A ? means that nobody can read the amount." : ""}`, "The table <code>receipts</code> has eight rows, one for each receipt. No single row can say what a whole <code>" + by + "</code> adds up to.");
      if (where) {
        s.out = am.map((_, i) => i).filter(i => am[i] === null || am[i] < where); const nul = s.out.some(i => am[i] === null), left = 8 - s.out.length;
        add([line("WHERE")], s, `Before any sorting, every receipt under ${where} is put aside. ${nul ? "A ? goes too, because nobody can say it's big enough. " : ""}${left ? rec(left) + (left === 1 ? " is" : " are") + " left." : "Nothing is left."}`, `<code>WHERE</code> tests single rows, before there are groups. ${rows(left)} ${left === 1 ? "passes" : "pass"}.${nul ? ` <code>NULL >= ${where}</code> is unknown, so a <code>NULL</code> is dropped too.` : ""}`,
          { q: { e: `A shop has two receipts of 25 and 30. You only allow receipts of at least 40. What is left of that shop?`, c: "A shop has two rows, 25 and 30. What does WHERE amount >= 40 leave of it?" }, opts: [{ e: "Both, because together they are 55", c: "Both rows, because their sum is 55" }, { e: "Nothing", c: "No rows" }, { e: "A pile with the total 0", c: "One group with the sum 0" }], a: 1, why: { e: "Each receipt is looked at alone, long before any total exists. Neither 25 nor 30 is enough.", c: "WHERE sees one row at a time and runs before grouping, so it can't know any sum." } });
      }
      const go = am.map((_, i) => i).filter(i => !s.out.includes(i));
      const put = i => (s.piles[key(i)] = s.piles[key(i)] || []).push(i); let fresh = 0, again = 0;
      go.slice(0, go.length > 5 ? 4 : 5).forEach((i, j) => {
        const k = key(i), first = !s.piles[k]; put(i); s.now = i; if (first) fresh++; else again++;
        add([line("GROUP BY")], s, !first ? again > 1 ? `${k} again, so this receipt goes on the ${k} pile too.` : `${k} has a pile already, so this receipt goes there. The amount doesn't matter for that, only the ${one}.` : fresh === 1 ? `Take the first receipt: ${k}. There is no pile for ${k} yet, so it starts one.` : `The next receipt: ${k}. There is no pile for ${k} yet, so it starts a new one.`,
          !first ? `The same <code>${by}</code>, so the same group: <code>'${k}'</code> now has ${rows(s.piles[k].length)}.` : fresh === 1 ? `The value <code>'${k}'</code> is new, so a group begins. Groups come from the data: nobody lists them before.` : `<code>'${k}'</code> is another value of <code>${by}</code>, so it is another group.`);
      });
      const rest = go.slice(5 - (go.length > 5)); s.now = null;
      if (rest.length) { rest.forEach(put); s.fresh = rest;
        add([line("GROUP BY")], s, `The other ${rest.length} go the same way. Now every receipt${s.out.length ? " that is left" : ""} lies on exactly one pile.`, `The other ${rest.length} rows follow the same rule. Every row${s.out.length ? " that passed" : ""} belongs to exactly one group.`); s.fresh = []; }
      const G = K.filter(k => s.piles[k]); let asked = false;
      G.forEach((k, j) => {
        const v = s.piles[k].map(i => am[i]), real = v.filter(x => x !== null), sum = real.length ? real.reduce((a, b) => a + b, 0) : null, avg = real.length ? sum / real.length : null, un = v.length - real.length;
        const ask = un && real.length && !asked ? (asked = true, { q: { e: `The ${k} pile has ${rec(v.length)}, but one can't be read. How is the average worked out?`.replace("one can't", un > 1 ? un + " can't" : "one can't"), c: `Group '${k}' has the amounts ${v.map(x => x === null ? "NULL" : x).join(", ")}. What is AVG(amount)?` }, opts: [{ e: `${sum} shared by ${v.length}, all of them`, c: `${sum} / ${v.length} = ${r2(sum / v.length)}` }, { e: `${sum} shared by ${real.length}, the readable ${real.length === 1 ? "one" : "ones"}`, c: `${sum} / ${real.length} = ${r2(avg)}` }, { e: "There is no average then", c: "NULL" }], a: 1, why: { e: "An unreadable amount isn't zero. Counting it as zero would make the average too small.", c: "SUM and AVG skip NULL. So AVG is SUM(amount) / COUNT(amount), and not SUM(amount) / COUNT(*)." } })
          : j === G.length - 1 && !asked && v.length > 1 && new Set(s.piles[k].map(i => R0[i][by === "shop" ? 1 : 0])).size > 1 ? { q: { e: `Someone wants a ${one === "shop" ? "person's" : "shop's"} name on the line for ${k} too. Why is that a problem?`, c: `What if you also SELECT ${by === "shop" ? "buyer" : "shop"}, without grouping by it?` }, opts: [{ e: "The line would get too long", c: "Nothing, it's a normal column" }, { e: `The pile has more than one, and there's room for one`, c: "The group has several values, and one row can show only one" }, { e: "Names can't be counted", c: "Text columns can't be used with GROUP BY" }], a: 1, why: { e: "One pile gives one line. Whose name should be on it? A total is clear, a single name isn't.", c: "Most databases refuse such a query. SQLite picks some row's value, which looks right and isn't." } } : null;
        const many = !j && !ask && G.length > 1 && go.length > G.length ? { q: { e: `${rec(go.length)}, ${G.length} piles. How many lines will be written?`, c: `${rows(go.length)} in ${G.length} groups. How many rows will the aggregates give?` }, opts: [{ e: `${go.length}, one for each receipt`, c: `${go.length}, each with the sum of its group` }, { e: "1, with everything added up", c: "1, the sum of all rows" }, { e: `${G.length}, one for each pile`, c: `${G.length}, one for each group` }], a: 2, why: { e: `You wanted to know something about each ${one}. So each pile gets one line, however thick it is.`, c: "GROUP BY gives one row for each different value. Without GROUP BY, the aggregates would give a single row for the whole table." } } : null;
        s.up = true; s.sums[k] = [sum]; s.look = k; s.res.push([k, v.length, sum, avg]);
        add([line("GROUP BY"), 1, 2], s, sum === null ? `${v.length === 1 ? "There is 1 receipt" : `There are ${v.length} receipts`}, but not one amount can be read. So the total isn't 0: it's unknown.` : `${v.length === 1 ? "A pile can be a single receipt. It still gets a line." : j ? "One pile, one line again." : "The whole pile becomes one line. The single amounts aren't on it."} ${v.length === 1 ? `Total and average are both ${sum}.` : real.length === 1 ? `Of ${v.length} receipts you can read only 1, so total and average are both ${sum}.` : `${plus(real)} makes ${sum}. ${un ? `Of ${v.length} receipts you can read only ${real.length}, so the average is ${sum} shared by ${real.length}: ${r2(avg)}.` : `Shared by ${real.length}, the average is ${r2(avg)}.`}`}`,
          sum === null ? `<code>COUNT(*)</code> counts rows, so it's ${v.length}. With only <code>NULL</code> amounts, <code>SUM</code> and <code>AVG</code> are <code>NULL</code>, not 0.` : `${v.length === 1 ? "A group of one row is fine too." : `${rows(v.length)} become one.`} ${un ? `<code>COUNT(*)</code> is ${v.length}, but <code>COUNT(amount)</code> would be ${real.length}: it skips <code>NULL</code>, just as <code>SUM</code> and <code>AVG</code> do.` : `<code>SUM</code> is ${sum}, and <code>AVG</code> is ${sum} / ${v.length}.`}`, ask || many);
      });
      s.look = null;
      if (having && G.length) {
        const bad = s.res.filter(x => x[2] === null || x[2] < having), big = bad.find(x => s.piles[x[0]].length > 1); s.judged = true; s.gone = bad.map(x => x[0]); s.res = s.res.filter(x => !bad.includes(x)); const n = s.gone.length;
        const lone = bad.filter(x => x[2] === null), small = bad.filter(x => x[2] !== null).map(x => x[0]);
        add([line("HAVING")], s, n ? `Now whole piles are judged by their total. ${small.length ? `${and(small)} ${small.length > 1 ? "are" : "is"} under ${having}` : ""}${small.length && lone.length ? ", and " : ""}${lone.length ? `${and(lone.map(x => x[0]))} can't be judged` : ""}, so the complete ${n > 1 ? "piles go" : "pile goes"}.` : `Now whole piles are judged by their total. Every one reaches ${having}, so all stay.`,
          n ? `<code>HAVING</code> tests groups, after the sums exist. ${and(s.gone.map(k => `<code>'${k}'</code>`))} ${n > 1 ? "fail" : "fails"} <code>SUM(amount) >= ${having}</code>${lone.length ? " (<code>NULL</code> never passes)" : ""}.` : `<code>HAVING</code> tests groups, after the sums exist. <code>SUM(amount) >= ${having}</code> is true for all.`,
          { q: { e: `Only piles with a total of at least ${having} should stay. Why couldn't the others be thrown out before the sorting?`, c: `Could this condition also stand in WHERE, as WHERE SUM(amount) >= ${having}?` }, opts: [{ e: "Nobody had asked for it yet", c: "Yes, WHERE and HAVING mean the same" }, { e: "The totals weren't known yet", c: "No, WHERE runs before there is any sum" }, { e: "Eight receipts are too many to add up", c: "Yes, if GROUP BY is written first" }], a: 1, why: { e: "A total only exists once the pile is complete. A limit for single receipts comes before the sorting, a limit for totals after it.", c: "The order is WHERE, GROUP BY, HAVING. A condition on an aggregate belongs in HAVING, and in WHERE it's an error." } });
      }
      s.end = true; const none = K.filter(k => !s.piles[k]), T = s.res.map(x => x[0]), both = where && having && s.out.length && s.gone.length;
      add([1, 2, line("ORDER BY")], s, `${T.length ? `Eight receipts became ${T.length === 1 ? "1 line" : T.length + " lines"}${none.length || having || T.length === 1 ? "" : ", one for each " + one}.` : "No line is left."}${none.length ? ` ${and(none)} ${none.length > 1 ? "have" : "has"} no line, not even with a 0: a pile needs at least one receipt.` : having && !where && T.length ? ` Each line describes a whole pile, and no single receipt can be read there any more.` : both ? ` The limits took out ${rec(s.out.length)} before the sorting, and ${s.gone.length === 1 ? "1 pile" : s.gone.length + " piles"} after it.` : ""}`,
        `Result: <b>${rows(T.length)}</b>${T.length ? ", one for each group that is left" : ""}. ${none.length ? `${and(none.map(k => `<code>'${k}'</code>`))} ${none.length > 1 ? "have" : "has"} no rows after <code>WHERE</code>, so there's no group. To see zeros, start from a list of all ${by === "shop" ? "shops" : "buyers"} and use a <code>LEFT JOIN</code>.` : having && !where && T.length ? `Each row describes a whole group. The single amounts are gone.` : both ? `<code>WHERE</code> dropped ${rows(s.out.length)} before the grouping, <code>HAVING</code> dropped ${s.gone.length === 1 ? "1 group" : s.gone.length + " groups"} after it.` : ""}`);
      return s.res;
    },
    draw(s, { inp: { by, am }, code }) {
      const col = by === "shop" ? 0 : 1, K = [...new Set(R0.map(r => r[col]))].sort(), W = Object.keys(s.piles).length > 0, P = code ? 38 : 40, top = s.up ? 20 : code ? 138 : 156, deep = Math.max(0, ...Object.values(s.piles).map(x => x.length)), low = top + 40 * (deep > 0) + deep * P;
      // once all are sorted, the piles move up and what was put aside lies below them
      const N = R0.map((r, i) => {
        const k = r[col], pos = s.piles[k] ? s.piles[k].indexOf(i) : -1, a = am[i] === null ? (code ? "NULL" : "?") : am[i], out = s.out.includes(i);
        return { k: "r" + i, x: X(pos < 0 ? (s.up ? s.out.indexOf(i) : i) % 3 : K.indexOf(k)) - (code ? 0 : 40), y: pos < 0 ? s.up ? low + 14 + Math.floor(s.out.indexOf(i) / 3) * P : 20 + Math.floor(i / 3) * P : top + 40 + pos * P, ...(code ? { v: `${r[0]} ${r[1]} ${a}`, box: true, bw: 110 } : { v: `${k} ${a}`, sub: r[1 - col], pic: PIC[k], pw: 34, lab: "right" }), tap: "r" + i, lbl: `${r[0]}, ${r[1]}, ${am[i] === null ? "no amount" : am[i]}: press for another amount`, cls: i === s.now || s.fresh.includes(i) || k === s.look && !out ? "on" : out || s.gone.includes(k) ? "dim" : pos >= 0 ? "seen" : "" };
      });
      // a pile's name appears together with its first receipt
      const H = K.filter(k => s.piles[k]).map(k => { const d = s.sums[k]; return { k: "h" + k, x: X(K.indexOf(k)), y: top, v: d ? `${k}: ${d[0] === null ? (code ? "NULL" : "?") : d[0]}` : k, box: true, bw: 110, cls: s.gone.includes(k) ? "bad" : k === s.look ? "on" : d ? (s.judged ? "ok" : "seen") : "wait" }; });
      const n = s.res.length;
      return [
        { t: "graph", h: s.up ? low + (s.out.length ? 14 + Math.ceil(s.out.length / 3) * P : 0) - 12 : top + 136, mw: 440, can: code ? "Press a row to change its amount" : "Press a receipt to change its amount", cap: code ? W ? "Groups of receipts" : "receipts" : s.up ? "The piles" + (s.out.length ? ", and what was put aside" : "") : W ? "The receipts, and the piles below" : "The receipts", alt: "Eight receipts and the piles they are sorted into", nodes: N.concat(H) },
        { t: "table", k: "t", cap: s.end ? (code ? `Result: ${rows(n)}` : `The answer: ${n === 1 ? "1 line" : n + " lines"}`) : code ? "One row for each group" : "One line for each pile", cols: code ? [by, "COUNT(*)", "SUM", "AVG"] : [by === "shop" ? "Shop" : "Person", "Receipts", "Total", "Average"], empty: s.end ? (code ? "no rows" : "nothing") : code ? "no rows yet" : "nothing yet",
          rows: s.res.map(r => ({ k: r[0], ...(code ? {} : { pic: PIC[r[0]] }), cls: r[0] === s.look ? "on" : "", cells: [r[0], r[1], r[2], r2(r[3])].map(v => v === null && !code ? "?" : v) })) },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); inp.am[i] = STEPS[(STEPS.indexOf(inp.am[i]) + 1) % STEPS.length]; return { inp }; },
    goals: [
      { n: { e: "End with a single line, but let all eight receipts into the piles", c: "Get a one-row result without using WHERE" }, hint: { e: "The limit for piles decides. What are the three totals, and which one is the highest?", c: "HAVING decides. What are the three sums, and which one is the highest?" }, how: { e: "It sets the limit for piles to 55. Bike has exactly 55, Toys only 54 and Deli 30. So all eight receipts were added up, but only one pile stays.", c: "HAVING is 55. The sum of Bike is exactly 55, Toys has 54 and Deli 30. So all eight rows are grouped, but only one group stays." }, ok: x => x.end && !x.inp.where && x.result.length === 1, by: { inp: { by: "shop", where: 0, having: 55, am: START } } },
      { n: { e: "Allow piles of any size, and still make one pile disappear", c: "No HAVING, and still get fewer than 3 rows" }, hint: { e: "A pile that gets no receipt is never made. Which limit works before the sorting?", c: "A group without rows doesn't exist. Which clause works before the grouping?" }, how: { e: "It allows only receipts of at least 35. Only the 40 from Toys is left. Deli and Bike have no receipt any more, so they get no pile and no line.", c: "WHERE amount >= 35 keeps only the 40 of Toys. Deli and Bike have no rows left, so there's no group and no row for them." }, ok: x => x.end && !x.inp.having && x.result.length > 0 && x.result.length < 3, by: { inp: { by: "shop", where: 35, having: 0, am: START } } },
      { n: { e: "Get a line with receipts in it, but an unknown total", c: "Get a row where COUNT(*) is at least 1 and SUM is NULL" }, hint: { e: "What if not one amount in a pile can be read? Which pile has the fewest receipts?", c: "What if every amount in a group is NULL? Which group has the fewest rows?" }, how: { e: "Both Bike receipts have a ? now. They still make a pile of 2, but there is nothing to add up. So the total is unknown, and not 0.", c: "Both amounts of Bike are NULL now. COUNT(*) still counts 2 rows, but SUM has no value to add, so it's NULL and not 0." }, ok: x => x.end && x.result.some(r => r[2] === null), by: { inp: { by: "shop", where: 0, having: 0, am: [12, 40, null, null, 9, 18, null, 5] } } },
    ],
    think: ["Listen for \"<b>for each</b>\" or \"per\": per shop, per day, per person. That's what goes into GROUP BY.", "For every condition ask: <b>is it about one receipt or about the whole pile?</b> One receipt: WHERE. The pile: HAVING.", "Check with one group by hand. Then look for missing values, and for groups that are missing because they have no rows."],
    life: ["A bank app that shows how much you spent on food, travel and clothes this month: one group for each kind.", "A school report with one average mark for each subject, made from many single marks.", "The stars of a product in a shop: many ratings, grouped by product, shown as one average and one count."],
    map: [["One receipt", "A row of <code>receipts</code>"], ["A pile", "A group: <code>GROUP BY shop</code>"], ["The line written for a pile", "One row of the result"], ["Only receipts of at least 10", "<code>WHERE amount &gt;= 10</code>"], ["Only piles of at least 40 in total", "<code>HAVING SUM(amount) &gt;= 40</code>"], ["An amount nobody can read", "<code>NULL</code>"]],
    limit: "The totals are worked out as soon as the groups are ready, because <code>HAVING</code> needs them. <code>SELECT</code> only writes them out at the end. A database doesn't really carry rows into piles. It often keeps only a running count and sum for each group, or sorts the rows first; the result is the same. Averages are shown with two decimals here. Some databases give a whole number for the <code>AVG</code> of whole numbers.",
    pre: `import sqlite3
def ask(sql, receipts):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE receipts(shop TEXT, buyer TEXT, amount INTEGER)")
    db.executemany("INSERT INTO receipts VALUES (?, ?, ?)", receipts)
    return db.execute(sql).fetchall()`,
    py: ({ am }) => `ask(SQL, [${R0.map(([p, w], i) => `("${p}", "${w}", ${am[i] === null ? "None" : am[i]})`).join(", ")}])`,
  });
})();
// ==== db.er ====
// Data modelling: a link between two things has to be written down somewhere. One box on a card holds one value, so "many" on both sides needs slips.
(() => {
  const S = { 1: "Ana", 2: "Ben", 3: "Cleo" }, K = { 1: "Music", 2: "Chess", 3: "Art" }, ID = [1, 2, 3], ALL = ID.flatMap(s => ID.map(k => "" + s + k));
  const FIVE = ["11", "21", "13", "32", "22"], mark = p => "ABC"[(+p[0] * 2 + +p[1]) % 3], num = n => ["No", "One", "Two", "Three", "Four", "Five", "Six"][n] || String(n), links = n => num(n) + (n === 1 ? " link" : " links");
  const T = { student: "students", class: "classes", slip: "enrolments" }, PICS = ["woman", "man", "oldwoman"], PICK = ["music", "knight", "brush"];
  const code = ({ where, sm, cm }) => {
    const u = m => m === "one" ? " UNIQUE" : "", card = (t, col, to, q) => R`CREATE TABLE ${t}(
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL` + (col ? R`,
  ${col} INTEGER${q}
    REFERENCES ${to}(id)` : "") + "\n);";
    const st = card("students", where === "student" && "class_id", "classes", u(cm)), kl = card("classes", where === "class" && "student_id", "students", u(sm));
    if (where !== "slip") return where === "student" ? kl + "\n" + st : st + "\n" + kl; // the table that is pointed at comes first
    return st + "\n" + kl + R`
CREATE TABLE enrolments(
  student_id INTEGER NOT NULL${u(sm)}
    REFERENCES students(id),
  class_id INTEGER NOT NULL${u(cm)}
    REFERENCES classes(id),
  grade TEXT,
  PRIMARY KEY (student_id, class_id)
);`;
  };
  PLAY({
    id: "db.er",
    lang: "sql",
    name: { e: "Who takes which class, and where do you write it?", c: "From an ER diagram to tables" },
    aim: { e: "Find out where a link between two things is written down, so that none gets lost.", c: "Find out which table gets the foreign key, and when a third table is needed." },
    link: { e: "Cards are rows, a line is a relationship, a box is a foreign key. One class per student: the box goes on the student's card. Many on both sides: each pair needs a slip.", c: "Ask both ways: how many on each side? One-to-many: the foreign key goes on the \"many\" side. Many-to-many: a junction table has one row for each pair." },
    story: { e: "Three students sign up for evening classes. Each student and each class has a card. <b>A box on a card holds one thing.</b>", c: "Two entities, <code>students</code> and <code>classes</code>, and a relationship between them. A column holds <b>one</b> value in each row." },
    task: { e: "Work out which sign-ups find a place on a card, and which ones don't.", c: "Work out which links can be stored, and which ones can't." },
    press: { e: "Press a place at the top to write the sign-ups there. Press a rule at the bottom to change it.", c: "Press a table to put the foreign key there. Press the \"takes\" or the \"has\" box to change that rule." },
    watch: { e: "Does every sign-up find a free place? If not, what is in its way?", c: "Does every link get stored? If not, what is in its way?" },
    got: ({ sm, cm }) => sm === "many" && cm === "many" ? { e: "A student can have many classes, and a class many students. So one box is too small, whichever card you put it on. Every pair needs a slip of its own.", c: "Many-to-many doesn't fit into one foreign key, whichever table you put it in. It needs a junction table: one row for each pair, with a foreign key to both sides." }
      : sm === cm ? { e: "Each student has one class, and each class has one student. So one box is enough, on either card. It takes a second rule to keep it that way: no name twice.", c: "One-to-one: one foreign key is enough, in either table. <code>UNIQUE</code> makes sure that no id comes twice. Without it, many rows could point at the same one." }
      : sm === "one" ? { e: "Ask both ways. A student has only one class, so one box on the student's card is enough. A class has many students, so its card would need many boxes.", c: "Ask both ways. A class has many students, but a student has one class. So the foreign key goes on the \"many\" side: <code>students.class_id</code> holds one id." }
      : { e: "Ask both ways. A class has only one student, so one box on the class's card is enough. A student has many classes, so that card would need many boxes.", c: "Ask both ways. A student has many classes, but a class has one student. So the foreign key goes on the \"many\" side: <code>classes.student_id</code> holds one id." },
    quiz: { q: { e: "A dog has one owner, and a person can have many dogs. You write down who owns which dog. On which card is one box enough?", c: "A dog has one owner, and a person can have many dogs. You don't want a third table. Where does the foreign key go?" },
      opts: [{ e: "On the person's card", c: "In people" }, { e: "On the dog's card", c: "In dogs" }, { e: "On neither, it takes slips", c: "In both, one in each" }], a: 1, why: { e: "Each dog has just one owner, so one name in one box says it all. Somebody with three dogs would need three boxes on their own card.", c: "Each row of <code>dogs</code> has one owner, so <code>owner_id</code> holds one id. In <code>people</code>, somebody with three dogs would need three ids in one row." } },
    start: { where: "student", sm: "one", cm: "many", links: ["11", "21", "13", "32"] },
    turn: { inp: { where: "student", sm: "many", cm: "many", links: FIVE }, e: "New rule: a student may take many classes. Is one box on the student's card still enough?", c: "Now it's many-to-many. Is one foreign key in students still enough?" },
    inputs: [
      { k: "where", n: { e: "Write it on", c: "Foreign key in" }, t: "pick", opts: [["student", { e: "Student cards", c: "students" }], ["class", { e: "Class cards", c: "classes" }], ["slip", { e: "Slips", c: "enrolments" }]] },
      { k: "sm", n: { e: "A student takes", c: "Classes per student" }, t: "pick", opts: [["one", { e: "one class", c: "one" }], ["many", { e: "many classes", c: "many" }]] },
      { k: "cm", n: { e: "A class has", c: "Students per class" }, t: "pick", opts: [["one", { e: "one student", c: "one" }], ["many", { e: "many students", c: "many" }]] },
    ],
    tries: [
      { n: { e: "Each class has one student", c: "One student, many classes" }, inp: { where: "class", sm: "many", cm: "one", links: ["11", "12", "21", "23"] } },
      { n: { e: "Private lessons", c: "One-to-one" }, inp: { where: "class", sm: "one", cm: "one", links: ["11", "22", "21", "33"] } },
      { n: { e: "One class each, but on slips", c: "A junction table for one-to-many" }, inp: { where: "slip", sm: "one", cm: "many", links: ["11", "21", "32"] } },
    ],
    random(r) { const p = L => L[Math.floor(r() * L.length)], L = ALL.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); return { where: p(["student", "class", "slip"]), sm: p(["one", "many"]), cm: p(["one", "many"]), links: L.slice(0, 2 + Math.floor(r() * 4)) }; },
    hint: { e: "The places at the top of the picture and the rules at the bottom do the same as the switches here. To add or cancel a sign-up, open <b>Details</b> and press a square.", c: "The boxes in the picture do the same as the switches here. To add or remove a link, open <b>Details</b> and press a square." },
    code,
    run(inp, add) {
      const { where, sm, cm } = inp, src = code(inp).split("\n"), at = (t, w) => { const a = src.findIndex(l => l.includes("TABLE " + t)); return a + 1 + src.slice(a).findIndex(l => l.includes(w)); };
      const st = {}, kept = [], slip = where === "slip", tiny = where === "student" ? sm === "many" : where === "class" && cm === "many"; // tiny: the box is on a side that needs many
      const fk = where === "student" ? [at("students", "class_id")] : where === "class" ? [at("classes", "student_id")] : [at("enrolments", "student_id"), at("enrolments", "class_id")];
      const s = o => Object.assign({ st, kept, now: null, box: true, rule: true, marks: false }, o);
      const one = where === "student" ? "student" : "class", colC = where === "student" ? "class_id" : "student_id";
      add([at("students", "TABLE"), at("classes", "TABLE")].sort((a, b) => a - b), s({ box: false, rule: false }), "Students are on the left, classes on the right. A line is a <b>sign-up</b>. So far, it isn't written down on any card.", "The nouns become tables: <code>students</code> and <code>classes</code>. The verb \"takes\" is a <b>relationship</b>, and it has no place yet.");
      add(null, s({ box: false }), `The rules first: a student takes ${sm === "many" ? "many classes" : "one class"}, and a class has ${cm === "many" ? "many students" : "one student"}.`,
        `${sm === "many" ? cm === "many" ? "Many-to-many" : "One student to many classes" : cm === "many" ? "One class to many students" : "One-to-one"}. In an ER diagram this is drawn with crow's feet: the fork means "many", the bar means "one".`);
      add(fk, s(), slip ? "You write each sign-up on a slip of its own. A slip holds one pair: a student and a class." : `You write it on the ${one}'s card. So the card of each ${one} gets one box, for the ${one === "student" ? "class" : "student"}.`,
        slip ? "The link gets a table of its own, <code>enrolments</code>, with a foreign key to each side. That's a <b>junction table</b>." : `<code>${T[where]}</code> gets the foreign key <code>${colC}</code>. It holds the <code>id</code> of one row in <code>${where === "student" ? "classes" : "students"}</code>.`);
      let asked = 0, asked2 = 0; const both = sm === "many" && cm === "many";
      for (const p of inp.links) {
        const a = S[p[0]], c = K[p[1]], hasS = kept.find(q => q[0] === p[0]), hasC = kept.find(q => q[1] === p[1]), box = where === "student" ? hasS : where === "class" ? hasC : null;
        const why = sm === "one" && hasS ? "s" : cm === "one" && hasC ? "c" : box ? "lost" : "", who = where === "student" ? a : c, old = box && (where === "student" ? K[box[1]] : S[box[0]]), neu = where === "student" ? c : a;
        const other1 = where === "student" ? cm === "one" && hasC : sm === "one" && hasS, q = box && !other1 && !asked++ ? { q: { e: `${who}'s card already says ${old}. Now ${a} signs up for ${c}. What happens?`, c: `${colC} of ${who} is already ${where === "student" ? box[1] : box[0]} (${old}). Now ${neu} comes too, with the id ${where === "student" ? p[1] : p[0]}. What happens?` },
          opts: [{ e: `The box now says "${old}, ${neu}"`, c: "The column holds both values" }, { e: `${neu} fits only if ${old} is rubbed out`, c: "It can only replace the old value" }, { e: `${who} gets a second box`, c: "The row gets another column" }], a: 1,
          why: { e: `One box is for one thing. If you squeeze in lists, nobody can quickly find ${where === "student" ? "everyone who takes Chess" : "all of Ben's classes"}.`, c: "One column, one value. A text such as '1,3' can't be a foreign key, and it's hard to search or join." } }
          : slip && hasS && !why && !asked2++ ? { q: { e: `${a} is on a slip already. Can ${a} sign up for ${c} too?`, c: `student_id ${p[0]} is in enrolments already. Can it be there again, with class_id ${p[1]}?` }, opts: [{ e: "No, each name only once", c: "No, student_id must be unique" }, { e: "Yes, on the same slip", c: "Yes, in the same row" }, { e: "Yes, on a new slip", c: "Yes, in a new row" }], a: 2, why: { e: "One slip is one pair. A second class gets a second slip, so there's always room.", c: "The primary key is the pair (student_id, class_id). So the same student may come again with another class." } } : null;
        if (!why) {
          kept.push(p); st[p] = "ok";
          add(fk, s({ now: p }), slip ? `A new slip: ${a}, ${c}. ${hasS || hasC ? "There can be many slips with the same name." : "It needs no space on any card."}` : `${a} signs up for ${c}. The box on ${who}'s card is empty, so "${neu}" fits. ${where === "student" && hasC ? `Two cards may both say ${c}.` : where === "class" && hasS ? `Two cards may both say ${a}.` : "This sign-up is written down."}`,
            slip ? `A new row <code>(${p[0]}, ${p[1]})</code>: ${a} takes ${c}. ${hasS && hasC ? "Both ids were there before, but not as this pair." : hasS ? `The id of ${a} may come again, because a student takes many classes.` : hasC ? `The id of ${c} may come again, because a class has many students.` : "Each link is a row of its own, so no column ever needs to hold two ids."}` : `<code>${colC}</code> of ${who} was <code>NULL</code> and is now ${where === "student" ? p[1] : p[0]} (${neu}).${(where === "student" ? hasC : hasS) ? " Several rows may point at the same id." : ""}`, q);
        } else if (why === "lost") {
          st[p] = "lost"; add(fk, s({ now: p, bad: p }), `${a} signs up for ${c}. But there's no room on ${who}'s card: to write "${neu}", you would have to rub out "${old}". The rule says many, but the card has one box. So <b>this sign-up is lost</b>.`, `<code>${colC}</code> can hold one id, and setting it again would wipe out the old one. ${both ? `The relationship says "many" on both sides, so <b>one foreign key isn't enough</b>.` : `The relationship says "many" here, so the foreign key is on the <b>wrong side</b>.`}`, q);
        } else {
          st[p] = "no"; const has = why === "s" ? `${a} signs up for ${c} too, but already has ${K[hasS[1]]}, and here a student takes one class.` : `${a} signs up for ${c}, but it already has ${S[hasC[0]]}, and here a class has one student.`, natural = why === "s" ? where === "student" : where === "class";
          add(fk, s({ now: p }), `${has.replace(", and here", ", and")} So this one is <b>rightly refused</b>. ${natural ? "The single box keeps the rule by itself." : `For that you need a second rule: no ${why === "s" ? "student" : "class"} twice.`}`, `${has} ${natural ? `One column holds one value, so <code>${colC}</code> keeps that rule by itself.` : `<code>${why === "s" ? "student_id" : "class_id"}</code> is <code>UNIQUE</code>, so the same id can't come twice.`}`, q);
        }
      }
      const lost = inp.links.filter(p => st[p] === "lost").length;
      if (slip && kept.length) add([at("enrolments", "grade")], s({ marks: true }), "At the end of term there are marks. A mark belongs to one student <b>in one class</b>, so the slip is its place.", "<code>grade</code> is a fact about the link, not about a student or a class. So it's a column of the junction table, like a quantity on <code>order_items</code>.",
        both ? { q: { e: "Each student gets a mark in each of their classes. Where do you write it?", c: "Each student gets a grade in each of their classes. Which table gets the column?" }, opts: [{ e: "On the student's card", c: "students" }, { e: "On the class's card", c: "classes" }, { e: "On the slip", c: "enrolments" }], a: 2, why: { e: "On a student's card you couldn't tell which class the mark is for. On a class's card you couldn't tell whose it is.", c: "The grade depends on both ids together, and only a row of enrolments has both." } } : null);
      const other = where === "student" ? "class" : "student";
      const q = lost && both ? { q: { e: "Where could you write the sign-ups so that none gets lost?", c: "Where does a many-to-many relationship belong?" }, opts: [{ e: `In a second box on each ${one}'s card`, c: `In a second column, ${colC}_2` }, { e: `On the ${other}'s card instead`, c: `As a foreign key in ${T[other]}` }, { e: "On slips, one for each pair", c: "In a third table, one row for each pair" }], a: 2, why: { e: `Two boxes are too few for three ${other === "class" ? "classes" : "students"}. And on the other card the same thing goes wrong, because that side has many too.`, c: "A second column only moves the limit. The other side has the same problem, because it's \"many\" too." } } : null;
      const E = lost ? `${lost === 1 ? "One sign-up is" : num(lost) + " sign-ups are"} lost. ${both ? "Both rules say \"many\", so no card has enough room." : `Each ${other} has just one ${one}, so one box on the ${other}'s card would be enough.`}`
        : tiny ? `Nothing is lost so far, but that's luck. The rule allows many, and a card has one box. The next sign-up could get lost.`
        : slip ? both ? "Nothing is lost. When both rules say \"many\", each pair needs a slip of its own." : `It works, but it's more paper than you need. ${sm === "one" ? "A student has one class, so one box on the student's card" : "A class has one student, so one box on the class's card"} would be enough.`
        : `Nothing is lost${kept.length < inp.links.length ? ", and what was refused broke a rule" : ""}. ${sm === cm ? "With \"one\" in both rules, one box is enough, on either card." : `Each ${one} has just one ${other}, so one box is enough.`}`;
      const C = lost ? `${links(lost)} couldn't be stored. ${both ? "Many-to-many never fits into one foreign key. It needs a junction table, with one row for each pair." : `This is one-to-many: the foreign key belongs on the "many" side, in <code>${T[other]}</code>.`}`
        : tiny ? "Nothing is lost, but only by luck: the relationship allows more than this one column can hold. Model what is <b>allowed</b>, not only today's data."
        : slip ? both ? "Many-to-many becomes a junction table with two foreign keys, and the pair is the primary key." : `Correct, but one table too many. A foreign key in <code>${sm === "one" ? "students" : "classes"}</code> can say the same.`
        : sm === cm ? `One-to-one: a foreign key with <code>UNIQUE</code>. It could be in either table.` : `One-to-many: the foreign key is on the "many" side, in <code>${T[where]}</code>. There, one column is enough, because each row has only one partner.`;
      add(null, s({ end: true }), E, C, q);
      return kept;
    },
    draw(s, { inp: { where, sm, cm, links: L }, code }) {
      const slip = where === "slip", y = 66, mid = code ? "enrolments" : "slips", bw = slip ? (code ? 92 : 64) : code ? 104 : 72, l = 180 - bw / 2, r = 180 + bw / 2;
      const P = {}, E = [], pt = (x, yy) => { const k = "p" + x + "_" + yy; P[k] = { k, x, y: yy, hide: true, v: "" }; return k; }, ln = (k, x1, y1, x2, y2) => E.push({ k, a: pt(x1, y1), b: pt(x2, y2), cls: slip ? "seen" : "" });
      // the end of a line at x, coming from the side d: a fork for "many", a bar for "one"
      const end = (k, x, d, many) => { if (!s.rule) return; if (many) { ln(k + "a", x + d * 13, y, x, y - 9); ln(k + "b", x + d * 13, y, x, y + 9); } else ln(k + "a", x + d * 9, y - 8, x + d * 9, y + 8); };
      if (slip) { ln("m1", 88, y, l, y); ln("m2", r, y, 272, y); end("f1", 88, 1, false); end("f2", l, -1, sm === "many"); end("f3", r, 1, cm === "many"); end("f4", 272, -1, false); }
      else { ln("m1", 88, y, l, y); ln("m2", r, y, 272, y); end("f1", 88, 1, cm === "many"); end("f4", 272, -1, sm === "many"); }
      const box = (k, x, v, w) => ({ k, x, y, v, box: true, bw: w, tap: "w" + k, lbl: `Write the links here: ${v}`, cls: s.box && where === k ? "on" : k === "slip" && !slip ? "dim" : "", sub: s.box && where === k && k !== "slip" ? (code ? (k === "student" ? "class_id" : "student_id") : "+ 1 box") : undefined });
      const rule = (k, yy, v, lbl) => ({ k, x: 180, y: yy, v, box: true, bw: 104, tap: k, lbl, cls: s.rule ? "seen" : "" });
      const N = [box("student", 46, code ? "students" : "Students", 84), box("class", 314, code ? "classes" : "Classes", 84), box("slip", 180, slip ? mid : "+ " + mid, bw), rule("sm", 18, "takes " + sm, `A student takes ${sm}: press to change`), rule("cm", 114, "has " + cm, `A class has ${cm}: press to change`)];
      const CL = { ok: ["yes", "ok"], lost: ["lost", "bad"], no: ["no", ""] };
      const g = ID.map(a => ID.map(c => { const p = "" + a + c, on = L.includes(p), x = s.st[p]; return { v: !on ? "" : x ? CL[x][0] : "?", cls: !on ? "" : p === s.now && x === "ok" ? "on" : x ? CL[x][1] : "wait", tap: "l" + p, lbl: `${S[a]} and ${K[c]}: ${on ? "press to cancel" : "press to add"}` }; }));
      const v = (id, M) => id ? (code ? id : M[id]) : code ? null : "", of = (i, j) => { const q = s.kept.find(q => q[i] === "" + j); return q && q[1 - i]; };
      const rows = slip ? s.kept.map(p => ({ k: p, cls: p === s.now ? "on" : "", cells: [p[0], p[1], s.marks || s.end ? mark(p) : null] }))
        : ID.map(j => { const i = where === "student" ? 0 : 1; return { k: j, cls: s.now && s.now[i] === "" + j ? (s.bad ? "bad" : s.st[s.now] === "ok" ? "on" : "seen") : "", cells: (code ? [j] : []).concat((i ? K : S)[j], s.box ? [v(of(i, j), i ? S : K)] : []) }; });
      // everyday: one picture. Students and classes with their cards, a line for each sign-up, and the box or the slip where it is written
      const cards = () => {
        const y0 = 72, gap = slip ? 42 : 54, y1 = y0 + (slip ? Math.max(2.6, L.length - 1) : 2) * gap, Y = i => y0 + (y1 - y0) * i / 2, slot = L.slice().sort(), ySlip = p => (y0 + y1) / 2 + (slot.indexOf(p) - (L.length - 1) / 2) * gap, st = s.box && where === "student", kl = s.box && where === "class", now = s.now || "", wide = s.marks || s.end ? 118 : 96;
        const place = (k, x, v, w) => ({ k: "w" + k, x, y: 20, v, box: true, bw: w, tap: "w" + k, lbl: `Write the sign-ups here: ${v}`, cls: s.box && where === k ? "on" : "" });
        const law = (k, x, v, lbl) => ({ k, x, y: y1 + 52, v, box: true, bw: 168, tap: k, lbl, cls: s.rule && !s.box ? "on" : "" });
        const who = (i, j) => ({ k: "sk"[i] + j, x: i ? 338 : 22, y: Y(j - 1), v: (i ? K : S)[j], pic: (i ? PICK : PICS)[j - 1], pw: 34, lab: i ? "left" : "right", cls: now[i] === "" + j ? "on" : "" });
        const field = j => { const q = s.kept.find(q => q[st ? 0 : 1] === "" + j), me = now[st ? 0 : 1] === "" + j; return { k: "x" + j, x: st ? 116 : 241, y: Y(j - 1), v: q ? st ? K[q[1]] : S[q[0]] : "", box: true, bw: 62, cls: me && s.bad ? "bad" : me && q === now ? "on" : q ? "seen" : "wait" }; };
        const lx = st ? 153 : 84, rx = kl ? 204 : 272, dots = {}, dot = (i, j) => { const k = "d" + i + j; dots[k] = { k, x: i ? rx : lx, y: Y(j - 1), r: 3.5, v: "" }; return k; };
        const lines = L.flatMap(p => { const x = s.st[p], cls = p === now ? { ok: "on", lost: "bad", no: "wait" }[x] : { ok: "seen", lost: "bad", no: "dim" }[x] || "", a = dot(0, p[0]), b = dot(1, p[1]); if (!slip) return [{ k: p, a, b, cls }]; const [l, r] = [-1, 1].map(d => { const k = "m" + d + p; dots[k] = { k, x: 180 + d * wide / 2, y: ySlip(p), hide: true, v: "" }; return k; }); return [[a, l], [l, r], [r, b]].map(([a, b], i) => ({ k: p + i, a, b, cls })); });
        const paper = slip ? s.kept.map(p => ({ k: "p" + p, x: 180, y: ySlip(p), v: `${S[p[0]]}, ${K[p[1]]}${s.marks || s.end ? ": " + mark(p) : ""}`, box: true, bw: wide, cls: p === now ? "on" : "seen" })) : [];
        return { t: "graph", h: y1 + 73, mw: 440, cap: "Where do you write each sign-up?", alt: "Three students and three classes, with a line for each sign-up and the place where it is written", edges: lines,
          nodes: [place("student", 58, "Student cards", 110), place("slip", 180, "Slips", 70), place("class", 304, "Class cards", 104), law("sm", 88, "A student takes " + sm, `A student takes ${sm}: press to change`), law("cm", 272, "A class has " + cm, `A class has ${cm}: press to change`)].concat(ID.map(j => who(0, j)), ID.map(j => who(1, j)), st || kl ? ID.map(field) : [], Object.values(dots), paper) };
      };
      const plan = { t: "graph", h: 134, mw: 460, cap: code ? undefined : "As a plan: a fork means many, a bar means one", more: !code, alt: "Students and classes, and the rules between them", nodes: Object.values(P).concat(N), edges: E.concat([["student", "sm"], ["sm", "class"], ["class", "cm"], ["cm", "student"]].map(([a, b]) => ({ a, b, dir: b !== "sm" && b !== "cm" }))) };
      const wish = { t: "grid", half: true, more: true, can: code ? "Press a square to add or remove a link" : "Press a square to add or cancel a sign-up", cap: code ? "The links to store" : "Who wants what", cols: ID.map(c => (code ? c + " " : "") + K[c] + "\u00a0"), rows: ID.map(a => code ? a + " " + S[a] : S[a]), cells: g };
      if (!code) return [cards(), plan, wish];
      return [plan, wish,
        slip && L.length > 5 ? { t: "cells", half: true, cap: "enrolments: one card is one row (student_id, class_id)", items: s.kept.map(p => ({ k: p, v: `(${p[0]}, ${p[1]})`, sub: "grade " + (s.marks || s.end ? mark(p) : "NULL"), cls: p === s.now ? "on" : "" })), empty: "none yet" }
          : { t: "table", half: true, cap: T[where], cols: slip ? ["student_id", "class_id", "grade"] : ["id", "name", where === "student" ? "class_id" : "student_id"].slice(0, s.box ? 3 : 2), rows, empty: "no rows yet" },
      ];
    },
    tap(k, s, inp) {
      if (k[0] === "w") inp.where = k.slice(1);
      else if (k[0] === "l") { const p = k.slice(1); inp.links = inp.links.includes(p) ? inp.links.filter(x => x !== p) : inp.links.concat(p); }
      else inp[k] = inp[k] === "one" ? "many" : "one";
      return { inp };
    },
    check: n => n.links.length ? "" : "Keep at least one sign-up, or there's nothing to write down.",
    goals: [
      { n: { e: "Both rules stay \"many\". Store five sign-ups or more, and lose none", c: "Many-to-many: store five links or more, and lose none" }, hint: { e: "No box is large enough for many. Is there a place where each pair gets its own paper?", c: "One column holds one id. Which table could have one row for each pair?" }, how: { e: "It writes every sign-up on a slip of its own. A slip needs room for one pair only, so any number of sign-ups fit, and none gets lost.", c: "It uses the junction table enrolments. Each link is a row of its own, so no column ever has to hold two ids, and none gets lost." }, ok: x => x.end && x.inp.sm === "many" && x.inp.cm === "many" && x.result.length >= 5 && x.result.length === x.inp.links.length, by: { inp: { where: "slip", sm: "many", cm: "many", links: FIVE } } },
      { n: { e: "Without slips: one student takes all three classes, and nothing is lost", c: "Without a junction table: store all three classes for one student" }, hint: { e: "One side must say \"one\". Whose card has only one name to hold then?", c: "One side must be \"one\". Which table has only one id to hold then?" }, how: { e: "Each class has one student here, and the box is on the class's card. Ana's name stands on all three cards, once on each, so one box is enough.", c: "Each class has one student here, and the key is in classes. All three rows hold the id of Ana, one each, so one column is enough." }, ok: x => x.end && x.inp.where !== "slip" && x.result.length === x.inp.links.length && ID.some(a => x.result.filter(p => p[0] === "" + a).length === 3), by: { inp: { where: "class", sm: "many", cm: "one", links: ["11", "12", "13"] } } },
      { n: { e: "Without slips: all three students are in one class, and nothing is lost", c: "Without a junction table: store all three students in one class" }, hint: { e: "This is the same the other way round. Which card has only one thing to hold now?", c: "This is the same the other way round. Which table has only one id to hold now?" }, how: { e: "Each student takes one class, and the box is on the student's card. All three cards say Music, once each, so one box is enough.", c: "Each student takes one class, and the key is in students. All three rows hold the id of Music, one each, so one column is enough." }, ok: x => x.end && x.inp.where !== "slip" && x.result.length === x.inp.links.length && ID.some(a => x.result.filter(p => p[1] === "" + a).length === 3), by: { inp: { where: "student", sm: "one", cm: "many", links: ["11", "21", "31"] } } },
    ],
    think: ["Ask the question <b>both ways</b>: how many classes can one student have? How many students can one class have?", "One side \"many\": write the link on the cards of the many, because each of them has just one partner. Both sides \"many\": give every pair its own row.", "Look for facts that belong to the pair, such as a mark, a date or an amount. They show you that the link needs a table of its own.", "Plan for what is allowed, not for what happens to be true today."],
    life: ["A shop's order has many products, and a product is in many orders. Each line on the receipt is one pair, with its amount.", "Likes on a photo: one person likes many photos, and a photo has many likes. Each like is a small record of its own.", "A child's coat has the owner's name in it. Nobody writes a list of coats on the child: the name goes on the side of the many."],
    map: [["A pile of cards of one kind", "An entity: a table"], ["One box on a card", "A column, with one value in each row"], ["The name of a class on a student's card", "The foreign key <code>class_id</code>"], ["A slip with one student and one class", "A row of the junction table <code>enrolments</code>"], ["\"No class twice\"", "<code>UNIQUE</code>"], ["The mark on the slip", "The column <code>grade</code>"]],
    limit: "On paper, you could squeeze a second class into the box or write on the back. A column won't give you that room in a useful way: a list inside one text can't be a foreign key. Real plans also have many more kinds of things, and each link between two of them gets the same two questions. The marks are made up.",
    pre: `import sqlite3
def store(sql, where, links):
    db = sqlite3.connect(":memory:"); db.executescript(sql); db.execute("PRAGMA foreign_keys = ON")
    db.executemany("INSERT INTO students(id, name) VALUES (?, ?)", [(1, "Ana"), (2, "Ben"), (3, "Cleo")])
    db.executemany("INSERT INTO classes(id, name) VALUES (?, ?)", [(1, "Music"), (2, "Chess"), (3, "Art")])
    kept = []
    for s, c in links:
        try:
            if where == "student": n = db.execute("UPDATE students SET class_id = ? WHERE id = ? AND class_id IS NULL", (c, s)).rowcount
            elif where == "class": n = db.execute("UPDATE classes SET student_id = ? WHERE id = ? AND student_id IS NULL", (s, c)).rowcount
            else: n = db.execute("INSERT INTO enrolments(student_id, class_id) VALUES (?, ?)", (s, c)).rowcount
        except sqlite3.IntegrityError: n = 0
        if n: kept.append(f"{s}{c}")
    q = {"student": "SELECT id, class_id FROM students WHERE class_id IS NOT NULL", "class": "SELECT student_id, id FROM classes WHERE student_id IS NOT NULL", "slip": "SELECT student_id, class_id FROM enrolments"}[where]
    assert sorted(kept) == sorted(f"{a}{b}" for a, b in db.execute(q))
    return kept`,
    py: ({ where, links: L }) => `store(SQL, "${where}", ${JSON.stringify(L.map(p => [+p[0], +p[1]]))})`,
  });
})();
// ==== db.keys ====
// Keys and constraints: the same eight attempts on the loan list of a school library. Switch rules on and off and see what gets through.
(() => {
  const NAME = { 1: "Ana", 2: "Ben", 3: "Cleo" }, DEL = ["restrict", "cascade", "setnull"], SQLDEL = { restrict: "RESTRICT", cascade: "CASCADE", setnull: "SET NULL" };
  const PIC = { 1: "woman", 2: "man", 3: "person" }, TRY = [["Atlas", 2, 14], ["Atlas", 1, 14], ["Comics", 9, 14], ["Poems", 1, -3], ["Maps", null, 14]];   // the five loans that people try to write
  // what is wrong with a line of the list, in both views, or null
  const wrong = (l, loans, st) => l.c === null && !l.ok ? ["no number", "NULL"] : l.c !== null && !st.includes(l.c) ? [`no card ${l.c}`, "orphan"] : l.d <= 0 ? ["odd days", "days"] : loans.findIndex(m => m.b === l.b) < loans.indexOf(l) ? ["lent twice", "double"] : null;
  const has = (inp, r) => inp.rules.includes(r), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const RULE = { fk: ["Card must exist", "FOREIGN KEY"], uq: ["Each book once", "UNIQUE"], ck: ["Days above 0", "CHECK"], nn: ["Card filled in", "NOT NULL"] };
  const ins = (c, b, d) => `INSERT INTO loans\n  (student_id, book, days)\nVALUES (${c === null ? "NULL" : c}, '${b}', ${d})`;
  PLAY({
    id: "db.keys",
    lang: "sql",
    name: { e: "Which nonsense does the loan list let in?", c: "PRIMARY KEY, FOREIGN KEY, UNIQUE, CHECK, NOT NULL" },
    aim: { e: "See how rules in the list itself keep nonsense out, whoever writes it.", c: "See which constraint stops which bad row, whichever program sends it." },
    link: { e: "A card's number is a primary key. The number on a loan is a foreign key: it must lead to a real card. The other rules are constraints, and the database checks them at every write.", c: "PRIMARY KEY tells rows apart, FOREIGN KEY makes sure that a reference exists. UNIQUE, CHECK and NOT NULL stop repeated, senseless and missing values." },
    story: { e: "A school library writes every loan in one list. The list has <b>rules</b>, and nobody can get around them, not even in a hurry.", c: "Every <code>INSERT</code> and <code>DELETE</code> is checked by the constraints of the table, whichever program sends it." },
    task: { e: "Work out for each line if the list takes it, and which rule decides.", c: "Work out for each statement if the table takes it, and which constraint decides." },
    press: { e: "Press a rule to switch it on or off. Press <b>Student leaves</b> to choose what happens to the loans.", c: "Press a constraint to add or remove it. Press <code>ON DELETE</code> to change what a delete does." },
    watch: { e: "Which rule stops which line? And does any nonsense get past all of them?", c: "Which constraint stops which statement? And does any bad row get past all of them?" },
    got: inp => !inp.rules.length ? { e: "Without rules, the list takes everything, even from careful people: both desks had looked, and still the book went out twice. A rule that must always hold belongs to the list itself.", c: "Without constraints, the table takes almost any row. Checking first didn't help: both requests looked before either of them wrote. A rule that must always hold belongs in the table." }
      : has(inp, "fk") && inp.del !== "restrict" ? { e: "What happens to a loan when its student leaves is your choice: forbid it, let the loan go too, or leave a blank. Each time, no loan names a card that is gone. But the list may forget something that you still need.", c: "<code>ON DELETE</code> decides about the rows that point at a deleted one: refuse, delete them too, or write <code>NULL</code>. No orphan is left, but you may lose something that you still need." }
      : { e: "The list checks each line at the moment of writing, whoever writes it and however well they looked before. But a rule stops only its own kind of nonsense. Every gap needs a rule of its own.", c: "The database itself checks every write, whichever program sends it. But a constraint stops only its own kind of bad row: a foreign key, for example, lets <code>NULL</code> through." },
    quiz: { q: { e: "A gym writes a line for each visit: member and day. Nobody may be counted twice on the same day. Everything else is allowed. Which rule is right?", c: "<code>visits</code> has <code>member_id</code> and <code>day</code>. Nobody may be counted twice on the same day. Everything else is allowed. Which rule is right?" },
      opts: [{ e: "Each member only once", c: "UNIQUE (member_id)" }, { e: "Each member once, and each day once", c: "UNIQUE (member_id), UNIQUE (day)" }, { e: "Each pair of member and day once", c: "UNIQUE (member_id, day)" }], a: 2, why: { e: "\"Each member once\" allows one visit in a whole life, and \"each day once\" one visitor a day. Only the same member on the same day must not come twice.", c: "On its own, <code>UNIQUE (member_id)</code> allows one visit per member for ever, and <code>UNIQUE (day)</code> one visitor per day. Here the pair must not come twice." } },
    start: { rules: ["fk", "uq", "ck", "nn"], del: "restrict" },
    turn: { inp: { rules: ["fk", "ck"], del: "restrict" }, e: "The same lines come again, but two rules are off now. Which nonsense gets in?", c: "The same statements, but without UNIQUE and NOT NULL. Which bad rows get in?" },
    inputs: [{ k: "del", n: { e: "A student with loans leaves:", c: "ON DELETE" }, t: "pick", opts: [["restrict", { e: "not allowed", c: "RESTRICT" }], ["cascade", { e: "loans go too", c: "CASCADE" }], ["setnull", { e: "blank the card", c: "SET NULL" }]] }],
    check: n => n.no || "",
    tries: [
      { n: { e: "No rules at all", c: "No constraints" }, inp: { rules: [], del: "restrict" } },
      { n: { e: "A single rule is off", c: "Without NOT NULL" }, inp: { rules: ["fk", "uq", "ck"], del: "restrict" } },
      { n: { e: "Loans go with the student", c: "ON DELETE CASCADE, no UNIQUE" }, inp: { rules: ["fk", "ck", "nn"], del: "cascade" } },
    ],
    keep: true,
    random(r) { return { rules: Object.keys(RULE).filter(() => r() < .6), del: DEL[Math.floor(r() * 3)] }; },
    hint: { e: "Press a rule in the picture to switch it on or off. You stay at the same step, so you see at once what the rule was good for.", c: "Press a constraint to add or remove it. You stay at the same step and see what the same statement does now." },
    code: inp => R`PRAGMA foreign_keys = ON;
CREATE TABLE students(
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);
CREATE TABLE loans(
  id INTEGER PRIMARY KEY,
  student_id INTEGER` + (has(inp, "nn") ? " NOT NULL" : "") + (has(inp, "fk") ? `\n    REFERENCES students(id)\n    ON DELETE ${SQLDEL[inp.del]},` : ",\n    -- no foreign key") + `
  book TEXT` + (has(inp, "uq") ? " UNIQUE" : "") + `,
  days INTEGER` + (has(inp, "ck") ? " CHECK (days > 0)" : "") + `
);`,
    run(inp, add) {
      const on = r => has(inp, r), st = [1, 2, 3], loans = [], said = []; let n = 1;
      const F = on("fk") ? 1 : 0, s = o => Object.assign({ st, loans, said, tryE: "", tryC: "", how: "", good: true, hit: null, now: null }, o);
      const lend = (c, b, d) => { loans.push({ k: n++, c, b, d }); said.push(true); return n - 1; }, no = () => { said.push(false); return null; };
      add([2, 6], s(), "Three students have a card with a number. Soon, people will write loans: a book, a card number and the days. Some of it is nonsense.", "<code>loans.student_id</code> is meant to point at <code>students.id</code>. Most of the statements that come now are bad. Watch which constraint stops which statement.");
      no();
      add([3], s({ tryE: "New card: number 2, for Dan", tryC: "INSERT INTO students(id, name)\nVALUES (2, 'Dan')", how: "refused", hit: "pk" }), "Someone writes a new card for Dan, with number 2. But that is Ben's number, so it's refused. A card number exists <b>only once</b>.", "<code>id</code> is the <b>primary key</b>: unique and never empty. It's a surrogate key, a number without meaning, so it never has to change.");
      add(null, s({ tryE: "Two desks look: is the Atlas free?", tryC: "SELECT COUNT(*) FROM loans\nWHERE book = 'Atlas'", how: "both see it free", howC: "both get 0" }), "Two people want the only Atlas, at two desks, at the same moment. Both desks look in the list first, and both see that it's free.", "Two requests check first, as careful programs do. Both count 0 rows, because neither has written anything yet.");
      const a = lend(2, "Atlas", 14);
      add([10 + F], s({ tryE: "Desk 1: lend the Atlas to card 2, 14 days", tryC: ins(2, "Atlas", 14), how: "accepted", now: a }), "Desk 1 is a little faster and writes its line. Card 2 exists, the Atlas is free, and 14 days is fine.", "This row breaks no constraint, so it goes in. The second request doesn't know about it.");
      const q1 = { q: { e: "Desk 2 looked, too, and saw that the Atlas was free. What happens to its loan?", c: "Request 2 has checked as well, and counted 0 rows. What happens to its INSERT?" }, opts: [{ e: "The list takes it as well", c: "It goes in as well" }, { e: "The list refuses it", c: "The database refuses it" }, { e: "The list crosses out the loan of desk 1", c: "It replaces the first row" }], a: on("uq") ? 1 : 0, why: on("uq") ? { e: "What desk 2 saw is out of date by now. The rule looks at the moment of writing.", c: "UNIQUE is checked at the moment of the write. A SELECT before it can be out of date." } : { e: "Without the rule, the list trusts whoever writes in it. What desk 2 saw was already out of date.", c: "Without UNIQUE, nothing compares the new row with the others. This is a race condition." } };
      const b = on("uq") ? no() : lend(1, "Atlas", 14);
      add([10 + F], s({ tryE: "Desk 2: lend the Atlas to card 1, 14 days", tryC: ins(1, "Atlas", 14), how: on("uq") ? "refused" : "accepted", hit: on("uq") ? "uq" : null, now: b, good: on("uq") }), on("uq") ? "The Atlas is in the list already, so the line of desk 2 is refused. Looking first wasn't enough. The <b>rule in the list</b> was." : "Now the only Atlas is lent out twice. Both desks were careful, and it still went wrong, because they looked at the same moment.",
        on("uq") ? "<code>book</code> is <code>UNIQUE</code>. The second insert fails every time, even when both checks said yes." : "Two rows share one copy. A check in the program can't prevent that on its own. A <code>UNIQUE</code> constraint can.", q1);
      const c = on("fk") ? no() : lend(9, "Comics", 14);
      add([9], s({ tryE: "Lend the Comics to card 9, 14 days", tryC: ins(9, "Comics", 14), how: on("fk") ? "refused" : "accepted", hit: on("fk") ? "fk" : null, now: c, good: on("fk") }), on("fk") ? "Someone lends the Comics to card 9 by mistake. There is no card 9, so the list refuses. Every loan must belong to a real card." : "Someone lends the Comics to card 9. There is no card 9, but nobody checked. The Comics are gone, and nobody knows who to ask.",
        on("fk") ? "The <b>foreign key</b> says that <code>student_id</code> must exist in <code>students.id</code>. There is no 9." : "The row points at nothing. It's called an <b>orphan row</b>, and a plain <code>JOIN</code> with <code>students</code> silently leaves it out.");
      const d = on("ck") ? no() : lend(1, "Poems", -3);
      add([11 + F], s({ tryE: "Lend the Poems to card 1, -3 days", tryC: ins(1, "Poems", -3), how: on("ck") ? "refused" : "accepted", hit: on("ck") ? "ck" : null, now: d, good: on("ck") }), on("ck") ? "Someone lends the Poems for -3 days, and the list refuses. This rule looks only at the line itself: the days must be more than 0." : "Someone lends the Poems for -3 days. The list takes it, because nobody told it that the days must be more than 0.",
        on("ck") ? "<code>CHECK (days &gt; 0)</code> is false for -3, so the row is refused. A check looks at one row at a time." : "Without a <code>CHECK</code>, <code>-3</code> is a whole number like any other.");
      const q2 = on("fk") && !on("nn") ? { q: { e: "Someone leaves the card number blank. The rule \"card must exist\" is on. Does it stop this?", c: "student_id is NULL, and there is a foreign key. Is the row refused?" }, opts: [{ e: "Yes, a blank isn't an existing card", c: "Yes, no student has the id NULL" }, { e: "No, a blank gets past that rule", c: "No, a foreign key lets NULL through" }], a: 1, why: { e: "The rule checks a number that is written down. When nothing is written, there's nothing to look up.", c: "NULL means \"unknown\", so a foreign key doesn't check it. CHECK lets it pass as well, and in most databases so does UNIQUE." } } : null;
      const e = on("nn") ? no() : lend(null, "Maps", 14);
      add([8], s({ tryE: "Lend the Maps to card (blank), 14 days", tryC: ins(null, "Maps", 14), how: on("nn") ? "refused" : "accepted", hit: on("nn") ? "nn" : null, now: e, good: on("nn") }), on("nn") ? "Someone forgot the card number for the Maps, and the list refuses. \"Card must exist\" would let a blank pass. This rule doesn't." : `The Maps are out, but the card number is blank${on("fk") ? ". \"Card must exist\" checks only numbers that are there" : ", so nobody knows who has them"}. A blank needs a rule of its own.`,
        on("nn") ? "<code>NOT NULL</code> refuses it. The foreign key alone would accept <code>NULL</code>." : `${on("fk") ? "A <code>NULL</code> passes the foreign key." : "Nothing here stops a <code>NULL</code>."} If a value is required, add <code>NOT NULL</code>.`, q2);
      // Ben leaves. Ben has the Atlas
      const D = inp.del, fk = on("fk"), way = !fk ? "orphan" : D === "restrict" || (D === "setnull" && on("nn")) ? "no" : D, base = { tryE: "Ben leaves: throw away card 2", tryC: "DELETE FROM students\nWHERE id = 2" };
      const q3 = { q: { e: "Ben moves away, but Ben still has the Atlas. What happens when you throw away card 2?", c: "Ben's row is deleted, and a loan still points at it. What happens?" }, opts: [{ e: "The list refuses: Ben has a loan", c: "The DELETE is refused" }, { e: "The card goes, and Ben's loan goes too", c: "The loan is deleted as well" }, { e: "The card goes, and the loan gets a blank", c: "student_id becomes NULL" }, { e: "The card goes, and the loan still says 2", c: "The loan keeps student_id 2" }], a: { no: 0, cascade: 1, setnull: 2, orphan: 3 }[way],
        why: way === "orphan" ? { e: "No rule connects the loans with the cards, so nobody notices that number 2 is gone.", c: "Without a foreign key, the database doesn't know that the two tables belong together." } : way === "no" ? D === "restrict" ? { e: "You chose \"not allowed\" for students who still have a loan.", c: "RESTRICT blocks the delete while a row points at it." } : { e: "The list wants to blank the card number, but another rule says that it must be filled in.", c: "SET NULL would write a NULL, and NOT NULL forbids it. So the whole DELETE fails." } : way === "cascade" ? { e: "You chose that a student's loans go too.", c: "CASCADE deletes every row that points at the deleted one." } : { e: "You chose a blank, and no rule forbids a blank card number.", c: "SET NULL empties the foreign key, and the column allows NULL." } };
      said.push(way !== "no"); let gone = false;
      if (way !== "no") st.splice(st.indexOf(2), 1);
      if (way === "cascade") { loans.splice(loans.findIndex(l => l.c === 2), 1); gone = on("uq"); }
      const hid = way === "cascade" && !on("uq");
      if (way === "setnull") { const l = loans.find(l => l.c === 2); l.c = null; l.ok = true; }
      add([way === "no" && D === "setnull" ? 8 : 9 + F], s({ ...base, how: way === "no" ? "refused" : "accepted", hit: way === "no" ? (D === "setnull" ? "nn" : "del") : fk ? "del" : null, good: way !== "orphan", now: way === "orphan" || way === "setnull" ? a : null }),
        way === "orphan" ? "Ben's card is gone, but the loan still says 2. If a new student ever gets number 2, <b>they</b> will be asked for the Atlas." : way === "cascade" ? "Ben's card is gone, and Ben's loan went with it. The list is tidy, but the Atlas is still at Ben's home, and no line says so any more." : way === "setnull" ? "Ben's card is gone, and the loan is still there with a blank. You know that the Atlas is out, but no longer who has it." : D === "restrict" ? "Ben leaves, but card 2 can't be thrown away: Ben still has the Atlas. First the book comes back, then the card can go." : "Card 2 can't be thrown away: the loan would get a blank, and your other rule forbids blanks. Two rules can get in each other's way.",
        way === "orphan" ? "No foreign key guards the loans, so Ben's loan becomes an <b>orphan</b>: its <code>student_id</code> 2 exists nowhere." : way === "cascade" ? "<code>CASCADE</code> deletes the children too. That's right for the lines of an order, and dangerous for things you still need to know." : way === "setnull" ? "<code>SET NULL</code> keeps the row and empties <code>student_id</code>. That works only without <code>NOT NULL</code>." : D === "restrict" ? "<code>RESTRICT</code> blocks the delete while a loan points at it. The program has to deal with the loan first." : "<code>SET NULL</code> and <code>NOT NULL</code> contradict each other, so the <code>DELETE</code> fails. Some databases don't even accept such a table.", q3);
      const odd = []; loans.forEach(l => { l.bad = wrong(l, loans, st); if (l.bad) odd.push(l.b); });
      const off = Object.keys(RULE).filter(r => !on(r));
      add(null, s({ end: true }), odd.length ? `The final check: ${odd.length === 1 ? "one line makes" : odd.length + " lines make"} no sense (${and([...new Set(odd)])}). ${way === "setnull" ? "The blank in Ben's old loan is fine: you chose it. " : ""}${off.length ? `${off.length === 1 ? "One rule is" : off.length + " rules are"} off, and each gap lets in its own kind of nonsense.` : ""}` : gone ? "The final check: no nonsense got in. But the list is empty now, although the Atlas is still out. You chose that loans go with the student." : hid ? "The final check finds nothing wrong, but only because Ben's line is gone: the Atlas was lent twice. The rule \"Each book once\" is off." : "The final check: every line makes sense. Each kind of nonsense was stopped by a rule of its own.",
        odd.length ? `${odd.length === 1 ? "One bad row" : odd.length + " bad rows"} in <code>loans</code> (${and([...new Set(odd)])}). ${way === "setnull" ? "The <code>NULL</code> in Ben's old loan is fine: <code>SET NULL</code> put it there on purpose. " : ""}${off.length ? `Missing: ${and(off.map(r => `<code>${RULE[r][1]}</code>`))}.` : ""}` : hid ? "No bad row is left, but only because <code>CASCADE</code> removed one of the two Atlas loans. <code>UNIQUE</code> would have refused the second one." : `No bad row got in, whichever program wrote it. ${gone ? "But <code>CASCADE</code> removed a loan that you may still need. " : ""}Each constraint stopped its own kind of bad row.`);
      return [said, st, loans.map(l => [l.c, l.b, l.d])];
    },
    draw(s, { inp, code }) {
      const r = k => ({ k, v: RULE[k][code ? 1 : 0], sub: has(inp, k) ? "on" : "off", tap: k, lbl: `${RULE[k][code ? 1 : 0]}, ${has(inp, k) ? "on: press to switch off" : "off: press to switch on"}`, cls: s.hit === k ? "on" : has(inp, k) ? "seen" : "" }), fk = has(inp, "fk");
      const del = !fk ? "no rule" : code ? SQLDEL[inp.del] : { restrict: "not allowed", cascade: "loans go too", setnull: "blank the card" }[inp.del];
      const rules = { t: "cells", cap: code ? "Constraints" : "The rules of the list", items: [{ k: "pk", v: code ? "PRIMARY KEY" : "Own number", sub: "always on", tap: "pk", cls: s.hit === "pk" ? "on" : "seen", lbl: "Always on" }, r("fk"), r("uq"), r("ck"), r("nn"), { k: "del", v: code ? "ON DELETE" : "Student leaves", sub: del, tap: "del", lbl: `When a student with loans leaves: ${del}. Press to change`, cls: s.hit === "del" ? "on" : fk ? "seen" : "" }] };
      // everyday: the cards on the left, what people try to write on the right, and a line where a loan leads to a card. Pale: refused
      if (!code) {
        const doing = !s.end && /^(acc|ref)/.test(s.how) ? s.said.length : 0, wait = /^both/.test(s.how), Y = i => 20 + i * 42, H = j => 20 + (j - 1) * 56, dot = (k, x, y) => ({ k, x, y, r: 3.5, v: "" }), N = [], E = [];
        for (const j of [1, 2, 3]) N.push({ k: "s" + j, x: 22, y: H(j), v: j + " " + NAME[j], pic: PIC[j], pw: 34, lab: "right", ...(s.st.includes(j) ? { cls: j === 2 && (doing === 1 || doing === 7) || doing && s.loans.some(l => l.k === s.now && l.c === j) ? "on" : "" } : { cls: "dim", sub: "gone" }) });
        if (doing === 1) N.push({ k: "dan", x: 22, y: H(4), v: "2 Dan", pic: "child", pw: 34, lab: "right", cls: "wait", sub: "refused" });
        TRY.forEach(([b, c, d], i) => {
          const told = s.said[i + 1], l = told && s.loans.find(l => i ? l.b === b && l.k > 1 : l.k === 1), me = doing === i + 2, card = l ? l.c : c, y = Y(i), days = d + " days", bad = l && wrong(l, s.loans, s.st);
          if (told === undefined && !(i < 2 && (wait || s.said.length === 2))) return;
          N.push({ k: "b" + i, x: 200, y, v: `${b}, card ${card === null ? "(blank)" : card}`, pic: "book", pw: 34, lab: "right", sub: told === undefined ? days + ", desk " + (i + 1) : told === false ? days + ": refused" : !l ? "gone with Ben" : bad && d > 0 ? bad[0] : days, cls: told === undefined || told === false && me ? "wait" : !l ? "dim" : bad ? "bad" : me || l.k === s.now ? "on" : "seen" });
          if (!l || l.c === null) return;
          const to = s.st.includes(l.c); N.push(dot("d" + i, 175, y)); if (to) N.push(dot("e" + l.c, 100, H(l.c))); else N.push({ k: "f" + i, x: 118, y, v: "", hide: true });
          E.push({ k: "l" + i, a: "d" + i, b: to ? "e" + l.c : "f" + i, cls: !to ? "bad" : me ? "on" : "seen" });
        });
        return [rules, { t: "graph", h: 208, mw: 440, cap: "The cards, and what people write in the loan list", alt: "Three students with their card numbers, the loans that people write, and a line from each loan to its card." + (s.tryE ? ` Now: ${s.tryE}: ${s.how}` : ""), nodes: N.filter((n, i) => N.findIndex(m => m.k === n.k) === i), edges: E }];
      }
      return [rules,
        !s.end && { t: "text", cap: s.how ? "The statement: " + (s.howC || s.how) + (s.how === "accepted" && !s.good ? ", with a problem" : "") : "The statement", v: s.tryC || "(nothing yet)", cls: s.how === "accepted" ? (s.good ? "ok" : "bad") : "" },
        { t: "cells", half: true, more: true, cap: "students (id, name)", items: [1, 2, 3].map(i => ({ k: "s" + i, v: i + " " + NAME[i], cls: s.st.includes(i) ? "" : "dim" })) },
        { t: "table", half: true, more: !s.end, cap: "loans", empty: "no rows", cols: ["student_id", "book", "days"].concat(s.end && s.loans.some(l => l.bad) ? ["problem"] : []), rows: s.loans.map(l => ({ k: l.k, cls: s.end ? (l.bad ? "bad" : "") : s.now === l.k ? (s.good ? "on" : "bad") : "", cells: [l.c, l.b, l.d].concat(s.end && s.loans.some(x => x.bad) ? [l.bad ? l.bad[1] : ""] : []) })) },
      ].filter(Boolean);
    },
    tap(k, s, inp) {
      if (k === "pk") inp.no = "This one stays on: without its own number, nobody can tell which card or loan is meant.";
      else if (k === "del") { if (has(inp, "fk")) inp.del = DEL[(DEL.indexOf(inp.del) + 1) % 3]; else inp.no = "This belongs to the rule that ties loans to cards. Switch that one on first: it's the second in the list."; }
      else inp.rules = Object.keys(RULE).filter(r => r === k ? !inp.rules.includes(k) : inp.rules.includes(r));
      return { inp };
    },
    goals: [
      { n: { e: "Refuse every bad loan, and still let Ben's card be thrown away", c: "Refuse every bad INSERT, and still let Ben be deleted" }, hint: { e: "All four rules can stay on. What else could happen to Ben's loan when he leaves?", c: "All four constraints can stay. What else could ON DELETE do with Ben's loan?" }, how: { e: "All four rules are on, and a student's loans go with the student. So no line names card 2 any more, and the card can be thrown away.", c: "All four constraints are on, and ON DELETE is CASCADE. Ben's loan is deleted with him, so nothing points at a missing row." }, ok: x => x.end && !x.s.st.includes(2) && !x.result[0].slice(2, 6).includes(true), by: { inp: { rules: ["fk", "uq", "ck", "nn"], del: "cascade" } } },
      { n: { e: "Leave out one single rule, so that two loans name a card that doesn't exist", c: "Leave out one single constraint and get exactly two orphan rows" }, hint: { e: "Which rule looks up the card number? Remember that Ben's card goes at the end, too.", c: "Which constraint looks up student_id? Remember that Ben is deleted at the end, too." }, how: { e: "\"Card must exist\" is off. So the Comics go to card 9, which was never there, and the Atlas still names card 2 after Ben's card is gone.", c: "FOREIGN KEY is off. So the Comics row names student 9, who was never there, and the Atlas row still names student 2 after the DELETE." }, ok: x => x.end && x.inp.rules.length === 3 && x.s.loans.filter(l => l.c !== null && !x.s.st.includes(l.c)).length === 2, by: { inp: { rules: ["uq", "ck", "nn"], del: "restrict" } } },
      { n: { e: "Ben's card goes, and the list still remembers that the Atlas is out, without a wrong number", c: "Delete Ben and keep the Atlas loan, with student_id NULL" }, hint: { e: "The number has to become a blank. Which rule forbids blanks?", c: "student_id has to become NULL. Which constraint forbids that?" }, how: { e: "When Ben leaves, his loan gets a blank. For that, \"Card filled in\" has to be off, or the list would refuse the blank and keep Ben's card.", c: "ON DELETE SET NULL empties student_id and keeps the row. For that, NOT NULL has to go, or the whole DELETE would fail." }, ok: x => x.end && !x.s.st.includes(2) && x.s.loans.some(l => l.b === "Atlas" && l.c === null), by: { inp: { rules: ["fk", "uq", "ck"], del: "setnull" } } },
    ],
    think: ["For each column, ask four things. May it be empty? May it repeat? Must it exist somewhere else? Which values make no sense?", "If a rule must <b>always</b> hold, put it in the table. A check in the program can be forgotten, skipped, or out of date a moment later.", "Before you delete something, ask who points at it. Then choose: refuse, delete those too, or leave a blank.", "Give each thing a number without meaning as its key. An email or a phone number can change, and then everything that points at it has to change too."],
    life: ["Signing up twice with one email address: a unique rule on the address makes the second sign-up fail.", "Seats in a cinema: \"one ticket for one seat at one show\" is a unique rule over two columns together.", "An online form with fields you must fill in: often there is a <code>NOT NULL</code> behind it."],
    map: [["The number on a student's card", "The primary key <code>students.id</code>"], ["\"Card must exist\"", "The foreign key: <code>REFERENCES students(id)</code>"], ["\"Each book once\"", "<code>UNIQUE</code>"], ["\"Days above 0\"", "<code>CHECK (days &gt; 0)</code>"], ["\"Card filled in\"", "<code>NOT NULL</code>"], ["What happens when a student leaves", "<code>ON DELETE</code>: <code>RESTRICT</code>, <code>CASCADE</code> or <code>SET NULL</code>"]],
    limit: "Each book here is a single copy, and a loan is taken out of the list when it comes back. If it kept old loans, \"each book once\" would need more thought. The two desks are played one after the other here, which is how a database sorts them out too. SQLite checks foreign keys only after <code>PRAGMA foreign_keys = ON</code>.",
    pre: `import sqlite3
def attempts(sql):
    db = sqlite3.connect(":memory:", isolation_level=None); db.executescript(sql)
    db.executemany("INSERT INTO students VALUES (?, ?)", [(1, "Ana"), (2, "Ben"), (3, "Cleo")])
    new = "INSERT INTO loans(student_id, book, days) VALUES (?, ?, ?)"
    said = []
    for q, v in [("INSERT INTO students VALUES (?, ?)", (2, "Dan")), (new, (2, "Atlas", 14)), (new, (1, "Atlas", 14)), (new, (9, "Comics", 14)), (new, (1, "Poems", -3)), (new, (None, "Maps", 14)), ("DELETE FROM students WHERE id = ?", (2,))]:
        try: db.execute(q, v); said.append(True)
        except sqlite3.IntegrityError: said.append(False)
    return [said, [r[0] for r in db.execute("SELECT id FROM students ORDER BY id")], db.execute("SELECT student_id, book, days FROM loans ORDER BY id").fetchall()]`,
    py: () => "attempts(SQL)",
  });
})();
// ==== db.window ====
// Window functions: every runner keeps their own line and gets a number that comes from the runners around them.
(() => {
  const N = ["Ana", "Ben", "Cleo", "Dan", "Eva", "Finn", "Gia"], T0 = { Ana: "Red", Ben: "Blue", Cleo: "Red", Dan: "Red", Eva: "Blue", Finn: "Blue", Gia: "Blue" }, L0 = { Ana: 8, Ben: 5, Cleo: 8, Dan: 6, Eva: 7, Finn: 7, Gia: 9 };
  const laps = n => n === 1 ? "1 lap" : n + " laps", START = { fn: "rank", part: "team", ord: "desc", team: T0, laps: L0 };
  const code = ({ fn, part, ord }) => {
    const P = part === "team", O = ord === "desc" ? "laps DESC" : "laps", last = `ORDER BY ${P ? "team, " : ""}${O}, name;`, win = (o, d) => (P ? `${d}PARTITION BY team\n` : "") + `${d}ORDER BY ${o}`;
    if (fn === "rank") return `SELECT name, team, laps,
  ROW_NUMBER() OVER (
${win(O + ", name", "    ")}
  ) AS rn,
  RANK() OVER w AS rk,
  DENSE_RANK() OVER w AS dr
FROM runners
WINDOW w AS (
${win(O, "  ")}
)
${last}`;
    if (fn === "sum") return `SELECT name, team, laps,
  SUM(laps) OVER (
${win(O + ", name", "    ")}
    ROWS BETWEEN UNBOUNDED PRECEDING
             AND CURRENT ROW
  ) AS so_far
FROM runners
${last}`;
    return `SELECT name, team, laps,
  LAG(laps) OVER w AS prev,
  laps - LAG(laps) OVER w AS diff
FROM runners
WINDOW w AS (
${win(O + ", name", "  ")}
)
${last}`;
  };
  const tied = ({ part, team, laps: L }) => N.some((a, i) => N.slice(i + 1).some(b => L[a] === L[b] && (part === "all" || team[a] === team[b])));   // do two runners of one group have the same laps?
  const word = n => ["No", "One", "Two", "Three", "Four", "Five", "Six"][n], num = L => { return [...new Set(L)].sort((a, b) => a - b).map(String); };
  PLAY({
    id: "db.window",
    lang: "sql",
    name: ({ fn }) => ({ e: { rank: "What place did I get, and in which group?", sum: "How many laps is that so far?", lag: "How far am I from the line above?" }[fn], c: "Window functions: OVER, PARTITION BY, ORDER BY" }),
    aim: { e: "See how everyone keeps a line of their own and still gets a place in a group.", c: "See how each row keeps its place in the result and still gets a rank in its group." },
    link: { e: "Each runner is a row, and no row disappears. Comparing only within a team is PARTITION BY, standing in order of laps is ORDER BY. The new numbers are the extra column.", c: "OVER says which rows are looked at: PARTITION BY makes the groups, ORDER BY the order in them. Unlike GROUP BY, every row stays and gets one more column." },
    story: ({ fn }) => ({ e: `Seven runners ran laps for two teams. Everyone looks for <b>their own line</b> on the results sheet, ${{ rank: "with their place next to it", sum: "with the total so far next to it", lag: "and compares it with the line above" }[fn]}.`, c: "A window function gives each row a value worked out from related rows, its <b>window</b>. <code>OVER</code> says which rows belong to it." }),
    task: { e: "Work out what stands on each runner's line in the new column.", c: "Work out what each row gets in the new column." },
    press: { e: "Press a number of laps to add one lap (after 9 comes 4). Press a team to move the runner to the other one.", c: "Press a value of <code>laps</code> to add 1 (after 9 comes 4), or a <code>team</code> to change it. The query runs again." },
    watch: inp => ({
      rank: tied(inp) ? { e: "What happens when runners tie. Which of the three new numbers do they share?", c: "What happens on a tie. Which of the three functions give both rows the same number?" }
        : { e: "The three new numbers on each line. Do they ever differ when nobody ties?", c: "The three ranks in each row. Do they ever differ when there is no tie?" },
      sum: { e: "Each new total. Which lines are already in it, and which ones aren't?", c: "Each new <code>so_far</code>. Which rows are already in it, and which ones aren't?" },
      lag: { e: "Which line each runner is compared with, and what happens when there isn't one.", c: "Which row <code>LAG</code> reads each time, and what it gives when there isn't one." },
    })[inp.fn],
    got: ({ fn }) => ({
      rank: { e: "Nobody loses their line. The number next to it says where a runner stands in a group: the team, or everyone. When runners tie, you choose: different numbers, or a shared place, with or without a gap after it.", c: "Every row stays and gets a value from the rows of its window. The three rankings differ only on ties: <code>ROW_NUMBER</code> never shares, <code>RANK</code> leaves a gap afterwards, <code>DENSE_RANK</code> doesn't." },
      sum: { e: "Nobody loses their line, and next to it you see the total so far. Within a group, each total is the one above plus this line, so the last one is the sum of the whole group. A single sum would show you only that one.", c: "Every row stays, and <code>SUM(laps)</code> adds up only its frame: from the first row of the window to the current one. So each row shows the total so far, and the last row of a window shows all of it." },
      lag: { e: "Each line looks at the one above and says how big the difference is. Whoever is first in a group gets a dash, because there is nobody to compare with. Without an order, \"the line above\" would mean nothing.", c: "<code>LAG</code> brings a value from the row before into the current row, so you can subtract. <code>ORDER BY</code> decides which row that is, and the first row of each window gets <code>NULL</code>." },
    })[fn],
    quiz: ({ fn }) => ({
      rank: { q: { e: "Places are counted within each team. A new runner joins team Red and runs more laps than anybody else. Who moves down?", c: "<code>RANK()</code> has <code>PARTITION BY team ORDER BY laps DESC</code>. A new Red row has more laps than any other row. Which of the old rows get another rank?" },
        opts: [{ e: "Everybody, in both teams", c: "All of them, in both teams" }, { e: "Everybody else in team Red", c: "All the old rows of team Red" }, { e: "Only the runner who was first in Red", c: "Only the row that was first in Red" }], a: 1,
        why: { e: "Everybody else in Red now has one more runner ahead of them, so each of them moves down by one. The other team is a group of its own and doesn't even notice.", c: "<code>RANK</code> is 1 plus the rows ahead in the same window. Each Red row now has one more ahead of it. The rows of the other team are in another window and never see the new one." } },
      sum: { q: { e: "A list of payments shows the total so far on each line. You turn the list round and add up again. Which total is sure to be the same?", c: "A running total has <code>ORDER BY day</code>. You change that to <code>ORDER BY day DESC</code>. Which total is sure to be the same?" },
        opts: [{ e: "The one on the first line", c: "The one in the first row of the window" }, { e: "Every one, because the payments are the same", c: "Every one, because the amounts are the same" }, { e: "The one on the last line", c: "The one in the last row of the window" }], a: 2,
        why: { e: "The last line adds up everything, and a sum doesn't depend on the order. The lines before it have now added up other payments, so their totals can be different.", c: "In the last row, the frame covers the whole window, and a sum doesn't depend on the order. In the rows before it, other rows have been added, so their totals can be different." } },
      lag: { q: { e: "Each line of a list says how much warmer that day was than the one above. You take out a line in the middle. Which other lines can change?", c: "Each day's row shows <code>temp - LAG(temp)</code>. You delete one row in the middle. Which other rows can get another result?" },
        opts: [{ e: "Only the line below it", c: "Only the row after it" }, { e: "All the lines below it", c: "All the rows after it" }, { e: "None of them", c: "None of them" }], a: 0,
        why: { e: "Only that line looked at the one you took out. Now it looks one line further up, so its number spans two days, and nobody can see that.", c: "Only that row was looking at the deleted one. Now it reads the row before that, so the change spans two days. <code>LAG</code> counts rows, not days." } },
    })[fn],
    start: START,
    turn: { inp: { ...START, team: { Ana: "Blue", Ben: "Blue", Cleo: "Red", Dan: "Red", Eva: "Blue", Finn: "Red", Gia: "Red" }, laps: { Ana: 6, Ben: 9, Cleo: 5, Dan: 8, Eva: 6, Finn: 8, Gia: 7 } }, e: "Another race, with other teams and other ties. Which three numbers does each runner get?", c: "Other rows, other ties. What do ROW_NUMBER, RANK and DENSE_RANK give for each one?" },
    inputs: [
      { k: "fn", n: { e: "New column", c: "Function" }, t: "pick", opts: [["rank", { e: "Places", c: "Ranks" }], ["sum", { e: "Total so far", c: "SUM" }], ["lag", { e: "Line above", c: "LAG" }]] },
      { k: "part", n: { e: "Compare within", c: "PARTITION BY" }, t: "pick", opts: [["team", { e: "each team", c: "team" }], ["all", { e: "everyone", c: "(none)" }]] },
      { k: "ord", n: { e: "Order", c: "ORDER BY" }, t: "pick", opts: [["desc", { e: "most laps first", c: "laps DESC" }], ["asc", { e: "fewest first", c: "laps" }]] },
    ],
    tries: [
      { n: { e: "Everyone in one group", c: "No PARTITION BY" }, inp: { ...START, part: "all" } },
      { n: { e: "Add up the laps", c: "Running total" }, inp: { ...START, fn: "sum" } },
      { n: { e: "Look at the line above", c: "LAG" }, inp: { ...START, fn: "lag" } },
    ],
    keep: true,
    random(r) { const p = L => L[Math.floor(r() * L.length)]; return { fn: p(["rank", "rank", "sum", "lag"]), part: r() < .7 ? "team" : "all", ord: r() < .7 ? "desc" : "asc", team: Object.fromEntries(N.map(n => [n, p(["Red", "Blue"])])), laps: Object.fromEntries(N.map(n => [n, 4 + Math.floor(r() * 6)])) }; },
    hint: { e: "In the picture, press a number of laps to add one lap (after 9 it goes back to 4). Press a team to move the runner to the other team.", c: "Press a value of <code>laps</code> to add 1 (after 9 it goes back to 4), or a <code>team</code> to change it. The query runs again at once." },
    code,
    run(inp, add) {
      const { fn, part, ord, team, laps: L } = inp, src = code(inp).split("\n"), at = w => src.map((l, i) => l.includes(w) ? i + 1 : 0).filter(Boolean), P = part === "team", desc = ord === "desc";
      const less = (a, b) => (desc ? L[b] - L[a] : L[a] - L[b]) || (a < b ? -1 : 1), gs = P ? ["Blue", "Red"].map(t => N.filter(n => team[n] === t)).filter(g => g.length) : [N.slice()], teams = new Set(Object.values(team)).size;
      const out = {}, s = o => Object.assign({ rows, out, now: null, win: null, mark: [], show: null }, o); let rows = N.slice(), q;
      const W = { rank: ["their place, counted in three ways", "ranks, counted in three ways"], sum: ["a total", "a running total"], lag: ["the number from the line above", "the value of the row before"] }[fn], more = desc ? "more" : "fewer";
      add([1], s(), `Here is the sheet, in order of names. Next to each runner you want to write ${W[0]}. For that, you have to look at other runners too, not only at one line.`, `The table <code>runners</code>. The new ${fn === "sum" ? "column needs" : "columns need"} ${W[1]}, so each row has to look at <b>other rows</b>. A plain column sees only its own row.`);
      rows = gs.flat();
      add(P ? at("PARTITION BY") : at("OVER"), s({ groups: true }), P ? `First, the teams are separated${teams === 1 ? " (here, everyone is in one team)" : ""}. ${fn === "rank" ? "Each runner will be compared only with their own team." : "Each team will be worked out on its own."} But they all stay on the sheet.` : "You didn't ask for teams, so all seven runners belong to one group. The team is just a word on their line.",
        P ? "<code>PARTITION BY team</code> makes one window for each team. Unlike <code>GROUP BY</code>, it doesn't squash the rows together." : "Without <code>PARTITION BY</code>, the whole result is one window.",
        { q: { e: `There ${teams === 1 ? "is 1 team" : "are 2 teams"} and 7 runners. How many lines will the finished sheet have?`, c: `7 rows, ${teams === 1 ? "1 team" : "2 teams"}. How many rows does the query return?` }, opts: [{ e: teams === 1 ? "1, for the team" : "2, one for each team", c: teams === 1 ? "1, one per team" : "2, one per team" }, { e: "7, one for each runner", c: "7, one per runner" }, { e: `${7 + teams}, with an extra line for each team`, c: `${7 + teams}, one more per team` }], a: 1, why: { e: "Nobody loses their line. They only get something extra next to it.", c: "GROUP BY team would return one row per team. A window function keeps every row and adds a column." } });
      gs.forEach(g => g.sort(less)); rows = gs.flat();
      add(at("ORDER BY").filter(l => l < src.length), s({ groups: true }), `Now they stand in order, ${desc ? "most" : "fewest"} laps first${P ? ", in each team" : ""}. ${fn === "rank" ? "\"Line\" will number them one by one. \"Place\" and \"Level\" will treat equal laps alike, each in its own way." : `"${fn === "sum" ? "So far" : "The line above"}" means something only when there is an order.`}`,
        `<code>ORDER BY</code> inside <code>OVER</code> puts the rows of each window in order. ${fn === "rank" ? "For <code>ROW_NUMBER</code>, <code>name</code> breaks ties, so that the result is always the same." : "Adding <code>name</code> breaks ties. Without a clear order, the result could change from run to run."}`);
      const asked = {}, once = (k, x) => asked[k] ? null : (asked[k] = 1, x);
      gs.forEach((g, gi) => g.forEach((n, i) => {
        const tie = i > 0 && L[g[i - 1]] === L[n], prev = g[i - 1], ahead = g.slice(0, i).filter(m => L[m] !== L[n]), diff = new Set(ahead.map(m => L[m])).size, rn = i + 1, rk = ahead.length + 1, dr = diff + 1, first = !i && gi > 0; q = null;
        if (fn === "rank") {
          out[n] = [rn, rk, dr];
          if (tie) { const o = num([rn, rk]); q = once("tie", { q: { e: `${n} and ${prev} have the same number of laps. What does the column "Place" say for ${n}?`, c: `${n} has the same laps as ${prev}. What is RANK() for ${n}?` }, opts: o, a: o.indexOf(String(rk)), why: { e: `${ahead.length ? `Just as many runners are ahead of ${n} as of ${prev}` : `Nobody is ahead of ${prev}, and nobody is ahead of ${n}`}. So they share the place.`, c: "RANK is 1 plus the number of rows that are strictly ahead. A row with the same value doesn't count." } }); }
          else if (rk !== dr) q = once("gap", { q: { e: `After runners who share a place, ${n} is next. Which place does ${n} get?`, c: `After a tie comes ${n}. What is RANK() for ${n}?` }, opts: [dr - 1, dr, rk].map(String), a: 2, why: { e: `${word(ahead.length)} runners are ahead of ${n}, so ${n} is number ${rk}. Shared places use up the ones after them.`, c: `${word(ahead.length)} rows are ahead, so RANK is ${rk}. DENSE_RANK counts different values and says ${dr}.` } });
          else if (first) { const o = num([gs[0].length + 1, 1]); q = once("new", { q: { e: `${n} is the first in the next team. Which place does ${n} get?`, c: `${n} is the first row of a new partition. What is ROW_NUMBER()?` }, opts: o, a: 0, why: { e: "Each team counts for itself, so it starts again at 1.", c: "PARTITION BY starts the count again for every team." } }); }
          const E = tie ? `${n} has as many laps as ${prev}. "Line" needs different numbers, so the names decide. "Place" and "Level" let them <b>share</b>.` : !i ? `Nobody ${P ? "in the team " : ""}is ahead of ${n}, so all three numbers are 1.${first ? " The other team doesn't count here." : ""}` : rk !== dr ? `${word(rk - 1)} runners have ${more} laps, so ${n} gets <b>place ${rk}</b>. "Level" doesn't skip: it counts results, not runners. Only ${diff === 1 ? "one other result" : diff + " other results"} came before, so it says ${dr}.` : `${rk === 2 ? `One runner has ${more} laps` : `${word(rk - 1)} runners have ${more} laps, ${rk === 3 ? "both" : "all"} with different results`}. So all three columns say ${rk}.`;
          const C = tie ? `A tie. <code>ROW_NUMBER</code> goes on to ${rn}, using <code>name</code>. <code>RANK</code> stays ${rk} and <code>DENSE_RANK</code> stays ${dr}.` : !i ? `The first row of the window: nothing is ahead, so all three functions give 1.${first ? " The rows of the other team are in another window." : ""}` : rk !== dr ? `<code>RANK</code> = rows ahead + 1 = ${rk}, so there's a gap after the tie. <code>DENSE_RANK</code> = different values ahead + 1 = ${dr}, without a gap.` : `No tie so far in this window, so <code>ROW_NUMBER</code>, <code>RANK</code> and <code>DENSE_RANK</code> are all ${rk}.`;
          add([...at("ROW_NUMBER"), ...at("RANK()")], s({ now: n, win: g, mark: ahead, show: [["Line", "rn", i, "above", i === 1 ? "row before" : "rows before"], ["Place", "rk", ahead.length, "with " + more, ahead.length === 1 ? "row ahead" : "rows ahead"], ["Level", "dr", diff, diff === 1 ? "other result" : "other results", diff === 1 ? "value ahead" : "values ahead"]] }), E, C, q);
        } else if (fn === "sum") {
          const add1 = g.slice(0, i + 1).map(m => L[m]), t = add1.reduce((a, b) => a + b, 0), all = g.reduce((a, m) => a + L[m], 0), before = rows.slice(0, rows.indexOf(n) + 1).reduce((a, m) => a + L[m], 0); out[n] = [t];
          if (i === 1 && g.length > 2) { const o = num([L[n], all, t]); q = once("sum", { q: { e: `What does "so far" say on ${n}'s line?`, c: `What is so_far in ${n}'s row?` }, opts: o, a: 1, why: { e: `Only the lines down to ${n} are added. The runners below come later.`, c: "The frame goes from the first row of the window to the current row, not to the end." } }); }
          else if (first) q = once("new", { q: { e: `${n} is the first in the next team. What does "so far" say?`, c: `${n} is the first row of a new partition. What is so_far?` }, opts: num([before, t]), a: 0, why: { e: "The total belongs to one team, so it starts again with the next one.", c: "The frame can't reach beyond its partition." } });
          add([...at("SUM"), ...at("ROWS"), ...at("CURRENT")], s({ now: n, win: g, mark: g.slice(0, i), calc: add1.join(" + ") + " = " + t }), !i ? `${n} is the first, so the total so far is ${laps(L[n])}.${first ? " The laps of the other team don't belong here." : ""}` : `${n}'s ${L[n]} is added to what was there. ${i === g.length - 1 ? `This is the last line${P ? " of the team" : ""}, so it shows the total of the whole ${P ? "team" : "sheet"}.` : "The ones below don't count yet."}`,
            !i ? `The frame begins at the first row of the window, so it holds only this row.${first ? " It never reaches into another partition." : ""}` : `The frame has grown by one row: from <code>UNBOUNDED PRECEDING</code> to <code>CURRENT ROW</code>. ${i === g.length - 1 ? "In the last row it covers the whole window." : "Rows further down aren't in it."}`, q);
        } else {
          const d = i ? L[n] - L[prev] : null; out[n] = i ? [L[prev], d] : [null, null]; const up = rows[rows.indexOf(n) - 1];
          if (first) q = once("new", { q: { e: `${n} is the first in the next team. The line above belongs to ${up}. Does it count?`, c: `${n} is the first row of a new partition. Does LAG see the row of ${up}?` }, opts: [{ e: `Yes, it says ${L[up]}`, c: `Yes, prev is ${L[up]}` }, { e: "No, it stays blank", c: "No, prev is NULL" }], a: 1, why: { e: "You compare within a team, and there's nobody before them in their team.", c: "LAG looks only inside the partition. Outside it, there is no previous row." } });
          else if (!i) q = once("none", { q: { e: `Nobody stands above ${n}. What goes into the new column?`, c: `${n} is the first row. What does LAG(laps) return?` }, opts: ["0", { e: "A blank", c: "NULL" }, { e: `${n}'s own ${L[n]}`, c: `Its own value, ${L[n]}` }], a: 1, why: { e: "0 would mean that somebody ran 0 laps. There is nobody, so it stays blank.", c: "There is no previous row, so LAG gives NULL. LAG(laps, 1, 0) would give 0 instead." } });
          add(i ? at("LAG") : at("LAG").slice(0, 1), s({ now: n, win: g, mark: i ? [prev] : [], calc: i ? `${L[n]} - ${L[prev]} = ${d}` : "" }), !i ? `${n} is the first${P ? " of the team" : ""}${first ? ", and the line above belongs to the other team. So both" : ", so there is no line above to look at. Both"} boxes stay blank, and a dash shows it.` : `Look one line up: ${prev} ran ${L[prev]}. ${d ? `So ${n} ran ${laps(Math.abs(d))} ${d < 0 ? "fewer" : "more"}.` : "That's the same, so the difference is 0."}`,
            !i ? "No previous row in the window: <code>LAG(laps)</code> is <code>NULL</code>, and a calculation with <code>NULL</code> gives <code>NULL</code> too." : `<code>LAG(laps)</code> brings ${L[prev]} into this row, so you can subtract. Without it, you would need a self-join or a subquery.`, q);
        }
      }));
      const ties = gs.some(g => g.some((n, i) => i && L[n] === L[g[i - 1]]));
      add([src.length], s({ end: true }), fn === "rank" ? ties ? `All seven are still there. When runners tie, "Line" lets the names decide, "Place" shares and then skips, and "Level" shares without skipping.` : `All seven are still there. Nobody ties${P ? " within a team" : ""}, so the three columns say the same.` : `All seven lines are still there, each with something extra.`,
        fn === "rank" ? ties ? `Seven rows in, seven rows out. The three functions differ <b>only on ties</b>: use <code>RANK</code> or <code>DENSE_RANK</code> when equal values should share.` : "Seven rows in, seven rows out. Without ties, all three functions give the same." : `Seven rows in, seven rows out. The <code>ORDER BY</code> inside <code>OVER</code> decides the values, the last one only the order of the output.`);
      return rows.map(n => [n, team[n], L[n], ...out[n]]);
    },
    draw(s, { inp: { fn, team, laps: L, part }, code }) {
      const cols = { rank: [["Line", "rn"], ["Place", "rk"], ["Level", "dr"]], sum: [["So far", "so_far"]], lag: [["Above", "prev"], ["Change", "diff"]] }[fn], gone = n => s.win && !s.win.includes(n);
      const cl = n => n === s.now ? "on" : s.mark.includes(n) ? "seen" : gone(n) ? "dim" : "", v = x => x === null ? (code ? "NULL" : "–") : x === undefined ? "" : x;
      return [
        { t: "grid", half: true, can: code ? "Press a team or a value of laps" : "Press a team or a number of laps", cap: code ? "runners" : "The results sheet", cols: (code ? ["team", "laps"] : ["Team", "Laps"]).concat(cols.map(c => c[code ? 1 : 0])), rows: s.rows,
          cells: s.rows.map(n => [{ pic: n === s.now && !code ? "runner" : undefined, v: team[n], tap: "t" + n, lbl: `${n}, team ${team[n]}: press to change the team`, cls: cl(n) }, { v: L[n], tap: "l" + n, lbl: `${n}, ${laps(L[n])}: press to add one`, cls: cl(n) }].concat(cols.map((c, j) => ({ v: s.out[n] ? v(s.out[n][j]) : "", cls: cl(n) })))) },
        s.show ? { t: "vars", more: true, half: true, cap: `${s.now}: count, then add 1`, items: s.show.map(x => [x[code ? 1 : 0], `${x[2]} ${x[code ? 4 : 3]} + 1`]) }
          : { t: "text", more: true, half: true, cap: s.now ? (code && fn === "sum" ? `The frame of ${s.now}` : `Worked out for ${s.now}`) : code ? "The windows" : "Who is compared with whom", v: s.calc || (s.now ? (code ? "no previous row" : "nobody above") : !s.groups && !s.end ? (code ? "not decided yet" : "nobody yet") : part === "all" ? "all 7 together" : ["Blue", "Red"].map(t => [t, N.filter(n => team[n] === t).length]).filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`).join(", ")) },
      ];
    },
    tap(k, s, inp) { const n = k.slice(1); if (k[0] === "t") inp.team[n] = inp.team[n] === "Red" ? "Blue" : "Red"; else inp.laps[n] = inp.laps[n] >= 9 ? 4 : inp.laps[n] + 1; return { inp }; },
    goals: [
      { n: { e: "Make someone's line say Place 4 and Level 2", c: "Get a row with RANK 4 and DENSE_RANK 2" }, hint: { e: "Place 4 means that 3 runners are ahead. When does Level count them as one result?", c: "RANK 4 means that 3 rows are ahead. When does DENSE_RANK count them as one value?" }, how: { e: "Eva and Finn get 9 laps, like Gia. Three runners are ahead of Ben, so he has place 4. But they all have the same result, so \"Level\" says 2.", c: "Eva and Finn get 9 laps, like Gia. Three rows are ahead of Ben, so RANK is 4. But they hold only one different value, so DENSE_RANK is 2." }, ok: x => x.end && x.inp.fn === "rank" && x.result.some(r => r[4] === 4 && r[5] === 2), by: { inp: { ...START, laps: { ...L0, Eva: 9, Finn: 9 } } } },
      { n: { e: "Within the teams, make Line, Place and Level agree for all seven", c: "With PARTITION BY team, make all three ranks equal in every row" }, hint: { e: "The three numbers differ only when two runners of one team have the same laps.", c: "The three ranks differ only when two rows of one partition have equal laps." }, how: { e: "It takes the ties away: Ana gets 9 laps and Finn 8. Now all laps inside a team are different. Equal laps in different teams don't matter.", c: "Ana gets 9 laps and Finn 8, so there's no tie inside a partition any more. Equal values in different partitions don't matter." }, ok: x => x.end && x.inp.fn === "rank" && x.inp.part === "team" && new Set(Object.values(x.inp.team)).size === 2 && x.result.every(r => r[3] === r[4] && r[4] === r[5]), by: { inp: { ...START, laps: { ...L0, Ana: 9, Finn: 8 } } } },
      { n: { e: "Make the last line of the sheet show the laps of all seven together", c: "Make so_far in the last row the total of all seven rows" }, hint: { e: "The new column has to be a total. And who must be in one group for that?", c: "Which function adds up? And which rows must be in one window for that?" }, how: { e: "The new column is \"Total so far\", and everyone is in one group. Each line adds its laps to the total above, so the last line has the laps of all seven.", c: "SUM without PARTITION BY has one window for all rows. The frame grows row by row, so in the last row it covers all seven." }, ok: x => x.end && x.inp.fn === "sum" && x.result[6][3] === Object.values(x.inp.laps).reduce((a, b) => a + b, 0), by: { inp: { ...START, fn: "sum", part: "all" } } },
    ],
    think: ["Should everyone <b>keep their own line</b>? Then it's a window function. One line per group is <code>GROUP BY</code>.", "Then ask two things: compared with <b>whom</b> (<code>PARTITION BY</code>), and in <b>which order</b> (<code>ORDER BY</code>)?", "Before you choose a ranking, ask what should happen with a tie: different numbers, a gap, or no gap.", "\"The best two of each team\": rank first, then filter in an outer query. <code>WHERE</code> runs before the window, so it can't see the rank."],
    life: ["A race sheet that says \"3rd in the age group\" next to every name.", "A bank statement: each payment is a line, with the balance so far next to it.", "\"2 degrees warmer than yesterday\" in the weather report: each day looks at the line before."],
    map: [["The runners you are compared with", "The window: <code>PARTITION BY team</code>"], ["Most laps first", "<code>ORDER BY laps DESC</code>"], ["\"Line\": everyone gets a different number", "<code>ROW_NUMBER()</code>"], ["\"Place\": shared, then skipped", "<code>RANK()</code>"], ["\"Level\": shared, nothing skipped", "<code>DENSE_RANK()</code>"], ["The laps so far", "<code>SUM(laps) OVER (…)</code>"], ["A look at the line above", "<code>LAG(laps)</code>"]],
    limit: "On paper you would walk down the sheet line by line. A database may work it out in another way, as long as the numbers are the same. Sports have their own rules for ties, too: some give a shared place, others look at a second result.",
    pre: `import sqlite3
def ask(sql, rows):
    db = sqlite3.connect(":memory:"); db.execute("CREATE TABLE runners(name TEXT, team TEXT, laps INTEGER)")
    db.executemany("INSERT INTO runners VALUES (?, ?, ?)", rows)
    return db.execute(sql).fetchall()`,
    py: ({ team, laps: L }) => `ask(SQL, ${JSON.stringify(N.map(n => [n, team[n], L[n]]))})`,
  });
})();
// ==== db.cte ====
// A recursive CTE as a phone chain: each round only the people reached in the last round look for the ones they have to call.
(() => {
  const N = ["Asha", "Ben", "Chen", "Dara", "Eli", "Fay", "Gus"], DAY = { Asha: "", Ben: "Asha", Chen: "Asha", Dara: "", Eli: "Ben", Fay: "Chen", Gus: "Eli" };
  const plan = o => Object.assign({}, DAY, o), team = (boss, n) => N.filter(x => boss[x] === n);
  const list = (L, w = "and") => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + ` ${w} ` + L[L.length - 1], codes = L => list(L.map(n => `<code>${n}</code>`)), rounds = n => n === 1 ? "1 round" : n + " rounds";
  // the people in the circle that n is part of, or nothing
  const circle = (boss, n) => { const L = [n]; for (let x = boss[n]; x && !L.includes(x); x = boss[x]) L.push(x); return boss[L[L.length - 1]] === n ? L : []; };
  const watch = ring => ring.length ? ring.length + 1 : 9;   // a circle never ends, so this page stops watching soon after the news came back
  const PIC = { Asha: "woman", Ben: "man", Chen: "person", Dara: "oldwoman", Eli: "man", Fay: "woman", Gus: "oldman" };
  // how the calls end: "loop" (never), "cut" (by the rule for stopping), or because nobody is left to phone: "end", and "short" when there was such a rule but nobody needed it
  const ending = ({ from, cap, boss }) => { if (cap === "no") return circle(boss, from).length ? "loop" : "end"; let L = team(boss, from); for (let d = 1; d < 3; d++) L = L.flatMap(n => team(boss, n)); return L.length ? "cut" : "short"; };
  // where everybody stands: one tree for the start, then the others. The line that closes a circle runs round the left side
  function layout(boss, from, pics) {
    const deep = {}, X = {}, back = []; let n = 0;
    const go = (k, d) => { deep[k] = d; const xs = team(boss, k).filter(c => c in deep ? (back.push(c), false) : true).map(c => go(c, d + 1)); return X[k] = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : n++; };
    for (const r of [from].concat(N.filter(k => !boss[k]), N)) if (!(r in deep)) go(r, 0);
    if (pics) return people(boss, X, deep, back, n);
    const m = back.length ? 24 + 7 * back.length : 0, gap = Math.min(76, (306 - m) / Math.max(1, n - 1)), left = Math.max(27 + m, (360 - gap * (n - 1)) / 2), top = m ? 42 : 26, deepest = Math.max(...Object.values(deep)), dy = deepest > 4 ? 50 : 56;
    return { low: 29, at: Object.fromEntries(N.map(k => [k, [left + X[k] * gap, top + deep[k] * dy]])), back, edge: left - 32, h: top + (m ? 38 : 26) + deepest * dy, r: deepest > 4 ? 19 : 21 };
  }
  // the same with a drawing for each person. The name stands beside it, on the first side where no line, person or other name is in the way
  function people(boss, X, deep, back, n) {
    const wide = n > 4, m = back.length ? 24 + 7 * back.length : 0, deepest = Math.max(...Object.values(deep)), pw = deepest > 4 ? 36 : deepest > 3 ? 40 : 44, r = pw / 2, lo = r + 2 + m, hi = wide ? 358 - r : 322 - r, gap = Math.min(86, (hi - lo) / Math.max(1, n - 1)), left = Math.max(lo, ((wide ? 360 : 324) - gap * (n - 1)) / 2);
    const dy = wide ? 82 : deepest > 4 ? 50 : deepest > 3 ? 58 : 66, top = m ? r + 23 : wide ? r + 19 : r + 4, h = top + deepest * dy + r + (wide ? 20 : m ? 17 : 4), at = Object.fromEntries(N.map(k => [k, [left + X[k] * gap, top + deep[k] * dy]])), edge = left - r - 11, side = {}, taken = N.map(k => [at[k][0] - r - 2, at[k][1] - r - 2, at[k][0] + r + 2, at[k][1] + r + 2]);
    const lines = N.filter(k => boss[k]).flatMap(k => { const j = back.indexOf(k), [x, y] = at[boss[k]], e = edge - 7 * j, P = j < 0 ? [[x, y], at[k]] : [[x, y], [x, y + r + 9], [e, y + r + 9], [e, 5], [at[k][0], 5], at[k]]; return P.slice(1).map((q, i) => [P[i], q]); });
    const spot = ([x, y], w, s) => ({ right: [x + r + 6, y - 8, x + r + 6 + w, y + 8], left: [x - r - 6 - w, y - 8, x - r - 6, y + 8], bottom: [x - w / 2, y + r + 3, x + w / 2, y + r + 18], top: [x - w / 2, y - r - 18, x + w / 2, y - r - 3] })[s];
    const free = ([a, b, c, d]) => a > 1 && c < 359 && b > -1 && d < h + 1 && !taken.some(([e, f, g, i]) => a < g && c > e && b < i && d > f) && !lines.some(([p, q]) => { for (let t = 0; t <= 60; t++) { const x = p[0] + (q[0] - p[0]) * t / 60, y = p[1] + (q[1] - p[1]) * t / 60; if (x > a - 2 && x < c + 2 && y > b && y < d) return true; } return false; });
    for (const k of N) {
      const leaf = !team(boss, k).length, w = k.length * 7.4, own = taken[N.indexOf(k)]; taken[N.indexOf(k)] = [0, 0, 0, 0];
      const S = wide ? leaf ? ["bottom", "right", "left", "top"] : deep[k] ? ["right", "left", "top", "bottom"] : ["top", "right", "left", "bottom"] : ["right", "left", "bottom", "top"];
      side[k] = S.find(s => free(spot(at[k], w, s))) || S[0]; taken[N.indexOf(k)] = own; taken.push(spot(at[k], w, side[k]));
    }
    return { at, back, edge, h, side, pw, low: r + 9 };
  }
  PLAY({
    id: "db.cte",
    lang: "sql",
    name: { e: "Snow day: who gets the phone call?", c: "A recursive CTE walks down a tree" },
    aim: { e: "See how one rule, repeated in rounds, reaches everyone in a chain, and how it ends.", c: "See how a recursive CTE finds all levels below a row, and what makes it end." },
    link: { e: "The cards are a table. The first calls are the first part of a recursive CTE, and each later round is the part that uses itself. It ends when a round reaches nobody new.", c: "The anchor gives the first rows. The second part joins emp to the rows of the last round, again and again, until a round gives no rows." },
    story: { e: "School is closed, and one person hears it first. Everybody's card says only who will phone them. Who hears it in the end?", c: "Each row of <code>emp</code> knows only its own manager. One join goes one level down. A recursive CTE repeats that join." },
    task: { e: "Work out who gets a call in each round, and when the calls end.", c: "Work out which rows each round adds, and when it ends." },
    press: { e: "Press a person, then the one who should phone them. Press the same person twice: nobody phones them.", c: "Press a person, then their new manager. Press the same person twice to set <code>manager</code> to <code>NULL</code>." },
    watch: inp => ({
      loop: { e: "What happens when somebody hears the news for the second time. Does anything stop the calls?", c: "What happens when a name comes up for the second time. Does anything stop the rounds?" },
      cut: { e: "The moment when the calls stop. Is there really nobody left to phone?", c: "The moment when the rounds stop. Is there really nobody left below?" },
    })[ending(inp)] || { e: "Who looks for cards in each round. Is it everybody who knows the news by then?", c: "Which rows are <code>r</code> in each round. Is it all the rows found by then?" },
    got: inp => ({
      loop: { e: "Nobody checks who knows the news already, so in a circle the calls go round for ever. A chain ends by itself only if it never leads back. If it can, add a rule: count the rounds, or remember who had a call.", c: "<code>UNION ALL</code> doesn't check whether a name was there before, so a cycle in the data gives new rows for ever. If the data can have one, limit <code>depth</code>, or carry the path along and check it." },
      cut: { e: "A rule such as \"stop after round 3\" always ends the calls, even when they go in a circle. But it can't know whether somebody is still waiting. So in a long chain, it leaves people out.", c: "<code>r.depth &lt; 3</code> always ends the recursion, even with a cycle in the data. But it can't know whether there are more rows below. So it also cuts off everything deeper, without an error." },
      end: { e: "In each round, only those who were just phoned look for the next ones, and a round that reaches nobody is the last. So the news gets to everybody it can reach, and nobody has to know how long the chain is.", c: "The query never says how deep to go. Each round joins <code>emp</code> to the rows of the last round only, and the first round without new rows ends it. So it finds everybody below, at any depth." },
      short: { e: "In each round, only those who were just phoned look for the next ones, and a round that reaches nobody is the last. Nobody needed the rule for stopping this time, because the chain was short.", c: "Each round joins <code>emp</code> to the rows of the last round only, and the first round without new rows ends it. Here that came before the limit <code>r.depth &lt; 3</code>, so nothing was cut off." },
    })[ending(inp)],
    quiz: { q: { e: "A phone chain has no circle and no rule for stopping. A new family joins: the last person will phone them. What else has to change, so that they get the call?", c: "Somebody is hired and reports to a person at the lowest level. How must a recursive CTE without a depth limit change, to find them too?" },
      opts: [{ e: "The first person has to know about them", c: "The anchor has to include the new row" }, { e: "Everybody has to plan one more round", c: "It needs one more JOIN for the new level" }, { e: "Nothing", c: "Not at all" }], a: 2,
      why: { e: "The last person looks for cards with their own name, as everybody does, and now finds one. So one more round comes by itself. The rule is the same for a short chain and for a long one.", c: "The same join runs once more and finds the new row. The number of rounds comes from the data, not from the query. With plain joins, you would have to write one more for each level." } },
    start: { from: "Asha", cap: "no", boss: plan(), sel: "" },
    turn: { inp: { from: "Dara", cap: "no", boss: { Asha: "Dara", Ben: "Chen", Chen: "", Dara: "", Eli: "Asha", Fay: "Asha", Gus: "Fay" }, sel: "" }, e: "Another plan, and this time Dara hears it first. Who gets a call, and in which round?", c: "Another tree, and now we start under Dara. Which rows come out, and at which depth?" },
    inputs: [
      { k: "from", n: { e: "Hears it first", c: "Start under" }, t: "pick", opts: ["Asha", "Ben", "Dara"].map(n => [n, n]) },
      { k: "cap", n: { e: "Rule for stopping", c: "Depth limit" }, t: "pick", opts: [["no", { e: "None", c: "None" }], ["3", { e: "After round 3", c: "r.depth < 3" }]] },
    ],
    tries: [
      { n: { e: "The calls go in a circle", c: "A cycle in the data" }, inp: { from: "Asha", cap: "no", boss: plan({ Asha: "Gus" }), sel: "" } },
      { n: { e: "Asha phones everybody", c: "Only one level" }, inp: { from: "Asha", cap: "no", boss: Object.fromEntries(N.map(n => [n, n === "Asha" ? "" : "Asha"])), sel: "" } },
      { n: { e: "Start with Dara", c: "Dara has no reports" }, inp: { from: "Dara", cap: "no", boss: plan(), sel: "" } },
    ],
    random(r) { const boss = {}; N.forEach((n, i) => { const k = r() < .12 ? Math.floor(r() * 7) : Math.floor(r() * i); boss[n] = r() < .85 && k !== i ? N[k] || "" : ""; }); return { from: ["Asha", "Asha", "Ben", "Dara"][Math.floor(r() * 4)], cap: r() < .8 ? "no" : "3", boss, sel: "" }; },
    keep: true,
    hint: { e: "Press a person, then press who should phone them. Press the same person twice, and nobody phones them.", c: "Press a person, then their new manager. Press the same person twice to set <code>manager</code> to <code>NULL</code>." },
    code: ({ from, cap }) => R`WITH RECURSIVE reports(name, depth) AS (
  SELECT name, 1 FROM emp
  WHERE manager = '${from}'
  UNION ALL
  SELECT e.name, r.depth + 1
  FROM emp e
  JOIN reports r ON e.manager = r.name`.replace("${from}", from) + (cap === "3" ? "\n  WHERE r.depth < 3" : "") + "\n)\nSELECT name, depth FROM reports;",
    run({ from, cap, boss }, add) {
      const out = [], lim = cap === "3", STEP = lim ? [5, 6, 7, 8] : [5, 6, 7], END = lim ? 10 : 9, ring = circle(boss, from), loops = ring.length > 0 && !lim;
      const s = o => Object.assign({ who: [], fresh: [], out, round: 0, end: false, loop: false }, o);
      const finish = (e, c, loop) => { add(loop ? STEP : [END], s({ end: true, loop, who: loop ? last : [], round: loop ? 9 : 0 }), e, c); return out; };
      let last = team(boss, from);
      add([1], s(), `${from} has just heard that the school is closed. ${from} knows only this: phone everyone whose card says "${from}". The list of people who were phoned is still empty.`,
        `<code>emp</code> has two columns, <code>name</code> and <code>manager</code>. An arrow goes from a manager to a direct report. We want everybody below ${from}, ${lim ? "down to depth 3" : "at any depth"}.`);
      last.forEach(n => out.push([n, 1]));
      add([2, 3], s({ who: [from], fresh: last.slice(), round: 1 }), last.length ? `Round 1: ${from} phones ${list(last)}. No other card says "${from}", so ${from} is finished.` : `Round 1: no card says "${from}", so ${from} has nobody to phone.`,
        last.length ? `The first query, the <b>anchor</b>, runs once. It finds the direct reports of ${from}, with depth 1. Without the second part, the query would end here.` : `The <b>anchor</b> finds no row with <code>manager = '${from}'</code>. So the second query has nothing to start from.`);
      let asked = 0, back = false;
      for (let d = 1; last.length; d++) {
        const who = last, again = who.includes(from), idle = d > 3 ? [] : N.filter(n => n === from || out.some(r => r[0] === n)).filter(n => !who.includes(n)), stopped = lim && d >= 3;
        if (loops && d >= watch(ring)) return finish(`${rounds(d)} and the phones still ring. The calls go round between ${list(ring)}, so this <b>never ends</b>. This page stopped watching, but the chain would not stop.`,
          `Every round finds rows, so the CTE <b>never ends</b>. A real server goes on until some limit or its memory stops it. Limit <code>depth</code>, or remember the path.`, true);
        const every = [...new Set([from].concat(out.map(r => r[0])))];
        const ask = d === 2 && !again && every.length > who.length ? { q: { e: "Round 3 starts. Who has to look at the cards now?", c: "The join runs again. Which rows does it see as r?" },
          opts: [{ e: `Everyone who knows it: ${list(every)}`, c: "All rows found so far" }, { e: `Only ${list(who)}`, c: `Only the rows of the last round: ${list(who)}` }, { e: `${from} again, from the top`, c: "The rows of the anchor again" }], a: 1,
          why: { e: "The others have made their calls already. If they did it again, people would be phoned twice.", c: "Inside the recursive part, reports means the rows of the last round, not the whole result. Older rows have had their turn." } } : null;
        const askBack = again && !back ? { q: { e: `${ring.length > 1 ? ring[1] : from} has just phoned ${from}, who knew it first. What does ${from} do?`, c: `${from} is now a row in reports. What does the next round do?` },
          opts: [{ e: "Stops, because the news is old", c: "It sees the repetition and stops" }, { e: "Phones the same people again", c: `It finds the reports of ${from} again` }], a: 1,
          why: { e: "The rule only says: when you get a call, phone the people whose card has your name. It doesn't say: only the first time.", c: "UNION ALL never compares a new row with older ones. The depth is different too, so even UNION wouldn't see a repeat." } } : null;
        if (again) back = true;
        add(STEP, s({ who, round: d + 1 }), stopped ? `Three rounds are over, and the rule says stop. ${list(who)} ${who.length > 1 ? "make" : "makes"} no more calls, even if somebody is still waiting for one.` : again && who.length === 1 ? `${from} gets the news back and follows the same rule again. Nobody looks at who knows it already.` : `Round ${d + 1}: now ${list(who)} ${who.length > 1 ? "look" : "looks"} for cards with ${who.length > 1 ? "their names" : `the name "${who[0]}"`}. ${idle.length ? `${list(idle)} already did that.` : ""}`.trim(),
          stopped ? `Every row of the last round has <code>depth = 3</code>, so <code>r.depth &lt; 3</code> is false. The round gives no rows.` : `The recursive part runs with ${who.length > 1 ? "the last round's rows" : "the last round's row"} as <code>r</code>: ${codes(who)}. It looks for rows of <code>emp</code> with ${who.length > 1 ? "one of them" : "that name"} as <code>manager</code>.`, ask || askBack);
        if (stopped) { last = []; const cut = [...new Set(who.flatMap(n => team(boss, n)))]; 
          return finish(`The list ends with ${out.length} ${out.length === 1 ? "call" : "calls"}. ${cut.length ? `${list(cut)} would have been next. ` : ""}A limit always ends the calls, but it can also leave someone out.`, `${out.length} ${out.length === 1 ? "row" : "rows"}. ${cut.length ? `The next would have been ${codes(cut)}. ` : ""}A depth limit makes any recursion end, but it cuts off deeper levels too.`, false); }
        const next = who.flatMap(n => team(boss, n)); next.forEach(n => out.push([n, d + 1]));
        const askEnd = !next.length && !asked++ ? { q: { e: `No card says ${list(who.map(n => `"${n}"`), "or")}. What happens now?`, c: `This round gives 0 rows. What does the database do?` },
          opts: [{ e: "The person before looks once more", c: "It goes back one level and tries again" }, { e: `The next card in the pile gets a call`, c: "It takes the next row of emp" }, { e: "Nobody was phoned, so it's over", c: "It stops, and the CTE is complete" }], a: 2,
          why: { e: "Only people who just got a call can make new ones. If nobody got one, there is nobody left to go on.", c: "The next round would work on 0 rows and find nothing. No new rows is the only way it ends by itself." } } : null;
        const pairs = who.filter(n => team(boss, n).length).map(n => `${n} phones ${list(team(boss, n))}`), none = who.filter(n => !team(boss, n).length);
        add(next.length ? [4, ...STEP] : [4], s({ who, fresh: next, round: d + 1 }), next.length ? `${pairs.join(". ")}.${none.length ? ` No card says ${list(none.map(n => `"${n}"`), "or")}.` : ""} ${next.length > 1 ? "The new names go" : "The new name goes"} on the list, and the next round belongs to ${next.length > 1 ? "them" : next[0]}.` : `Nobody has to be phoned in this round. So nobody gets the news, and nobody passes it on. That's how the chain ends.`,
          next.length ? `<code>UNION ALL</code> adds ${codes(next)} with depth ${d + 1}. ${next.length > 1 ? "These rows are" : "This row is"} also <code>r</code> in the next round.` : `The join finds <b>0 rows</b>, so there is nothing to add and nothing to go on with. The recursion ends.`, askEnd);
        last = next;
      }
      const miss = N.filter(n => n !== from && !out.some(r => r[0] === n)), deepest = out.length ? out[out.length - 1][1] : 0;
      return finish(out.length ? `The list is complete after ${rounds(deepest)} of calls.${miss.length ? ` ${list(miss)} got no call: no chain leads there from ${from}.` : " Everybody knows it."} Nobody had to know how long the chain is.` : `Nobody got a call, so the list stays empty. Nobody's card says "${from}".`,
        out.length ? `${out.length} ${out.length === 1 ? "row" : "rows"}, down to depth ${deepest}, ${lim ? "so the depth limit had nothing to cut off" : "and the query never said how deep to go"}.${miss.length ? ` ${list(miss)} ${miss.length > 1 ? "are" : "is"} not below ${from}.` : ""}` : `The result is empty, which is not an error. Nobody has ${from} as <code>manager</code>.`, false);
    },
    draw(s, { inp: { boss, from, sel }, code }) {
      const L = layout(boss, from, !code), P = L.at, bend = [], tone = k => s.who.includes(boss[k]) && s.fresh.includes(k) ? "on" : s.end && !know.has(boss[k]) ? "dim" : "", know = new Set([from].concat(s.out.map(r => r[0])));
      return [
        { t: "graph", h: L.h, mw: 440, alt: "Seven people, with an arrow from each one to the people they call", can: sel ? (code ? `Press the new manager of ${sel}` : `Press who should phone ${sel}`) : code ? "Press a person to change their manager" : "Press a person to change who phones them", cap: sel ? (code ? `${sel} again: manager is NULL` : `${sel} again: nobody phones ${sel}`) : code ? "emp: manager → direct report" : "Who phones whom",
          nodes: N.map(k => ({ k, x: P[k][0], y: P[k][1], v: k, r: L.r, pic: code ? undefined : PIC[k], pw: L.pw, lab: code || L.side[k] === "bottom" ? undefined : L.side[k], tap: k, lbl: sel ? (sel === k ? `${k} again: nobody phones ${k}` : `${k} should phone ${sel}`) : `Change who phones ${k}`, cls: k === sel ? "wait" : s.fresh.includes(k) ? "wait" : s.who.includes(k) ? "on" : know.has(k) ? "seen" : s.end ? "dim" : "" })).concat(L.back.flatMap((k, j) => { const [x, y] = P[boss[k]], e = L.edge - 7 * j, q = [[x, y + L.low], [e, y + L.low], [e, 5], [P[k][0], 5]].map(([x, y], i) => ({ k: k + i, x, y, v: "", hide: true }));
            bend.push({ a: boss[k], b: k + 0 }, { a: k + 0, b: k + 1 }, { a: k + 1, b: k + 2 }, { a: k + 2, b: k + 3 }, { a: k + 3, b: k, dir: true }); bend.slice(-5).forEach(z => { z.cls = tone(k); }); return q; })),
          edges: N.filter(k => boss[k] && !L.back.includes(k)).map(k => ({ a: boss[k], b: k, dir: true, cls: tone(k) })).concat(bend) },
        { t: "list", more: true, kind: "plain", half: true, cap: code ? "r: rows of the last round" : "Their turn to phone", items: s.end && !s.loop || !s.round || code && s.round === 1 ? [] : s.who.map(n => ({ v: n, cls: "on" })), empty: code ? (s.round === 1 ? "not used yet" : "no rows") : "nobody" },
        { t: "list", kind: "plain", half: true, cap: code ? `reports: name and depth (${s.out.length})` : `Got a call, and in which round (${s.out.length})`, items: s.out.map(([n, d], i) => ({ v: n, sub: d, k: i, cls: i >= s.out.length - s.fresh.length ? "wait" : "" })), empty: code ? "no rows" : "nobody" },
      ];
    },
    tap(k, s, inp) {
      if (!inp.sel) inp.sel = k;
      else { inp.boss[inp.sel] = inp.sel === k ? "" : k; inp.sel = ""; }
      return { inp };
    },
    goals: [
      { n: { e: "Reach all six others in 2 rounds, and nobody phones more than 2 people", c: "All six others at depth 2 or less, with at most 2 direct reports each" }, hint: { e: "Two people can be phoned in round 1, and each of them can phone two more.", c: "Two rows at depth 1, and each of them can have two reports." }, how: { e: "Asha phones Ben and Chen, and each of them phones two more: 2 + 4 = 6 people in 2 rounds. Dara's card has a name now, so the news reaches her too.", c: "Asha has two reports, and each of them has two: 2 + 4 = 6 rows, and none is deeper than 2. Dara has a manager now, so she's found too." }, ok: x => x.end && !x.s.loop && new Set(x.result.map(r => r[0])).size === 6 && x.result.length === 6 && x.result.every(r => r[1] < 3) && N.every(n => team(x.inp.boss, n).length < 3), by: { inp: { from: "Asha", cap: "no", boss: { Asha: "", Ben: "Asha", Chen: "Asha", Dara: "Ben", Eli: "Ben", Fay: "Chen", Gus: "Chen" }, sel: "" } } },
      { n: { e: "Make a circle of exactly 3 people, so that the calls never end", c: "Make a cycle of exactly 3 rows, so that the recursion never ends" }, hint: { e: "Follow a chain of 3 people, beginning with Asha. What if the last one phones her?", c: "Follow a path of 3 rows, beginning with Asha. What if the last one is her manager?" }, how: { e: "Eli phones Asha now, so the news goes round: Asha, Ben, Eli, and Asha again. Nobody checks who knows it already, so the calls never end.", c: "Eli is Asha's manager now: Asha, Ben, Eli, and Asha again. UNION ALL never checks for repeats, so every round finds new rows." }, ok: x => x.end && x.s.loop && circle(x.inp.boss, x.inp.from).length === 3, by: { inp: { from: "Asha", cap: "no", boss: plan({ Asha: "Eli" }), sel: "" } } },
      { n: { e: "Keep a circle in the plan, but make the calls stop, with at least 6 calls made", c: "Keep the cycle, but make the query end, with at least 6 rows" }, hint: { e: "The circle may stay if something else ends the calls. Is there a rule for that?", c: "The cycle may stay if something else ends the recursion. Is there a limit for that?" }, how: { e: "Ben phones Asha, so there's a circle. But the rule stops the calls after round 3, and by then 6 or more were made, some of them to the same person.", c: "Ben is Asha's manager, so there's a cycle. But r.depth < 3 ends it after three rounds, and by then there are 6 rows or more." }, ok: x => x.end && !x.s.loop && x.result.length > 5 && circle(x.inp.boss, x.inp.from).length > 0, by: { inp: { from: "Asha", cap: "3", boss: plan({ Asha: "Ben" }), sel: "" } } },
    ],
    think: ["Everything under, above or connected to something, and <b>you don't know how many levels</b>? That is a job for a recursive CTE.", "Write two small queries: <b>where do I start</b>, and <b>how do I get from one round to the next</b>.", "Then ask: <b>what makes it stop?</b> A tree ends by itself. A circle or a counter needs a limit.", "The same trick makes rows out of nothing: start with one date and add a day each round, until a <code>WHERE</code> ends it."],
    life: ["\"Everyone in a director's part of the company\": the team, their teams, and so on down.", "Categories in an online shop: electronics, computers, laptops, gaming laptops.", "Comments with replies to replies, shown as one thread.", "The parts list of a bicycle: a wheel is made of parts, and some of those are made of parts again."],
    map: [["A card: who will phone me", "A row of <code>emp</code> with its <code>manager</code>"], ["The first person's calls", "The anchor query"], ["Look for cards with your name", "<code>JOIN reports r ON e.manager = r.name</code>"], ["The people whose turn it is", "The rows of the last round, <code>r</code>"], ["The list of people who were phoned", "The result of <code>reports</code>"], ["Nobody was phoned in this round", "0 new rows: the recursion ends"]],
    limit: "Real people don't wait for a round to be over, and they would notice a circle. A real table would link people by <code>id</code> and <code>manager_id</code>, because two people can have the same name. The order of the rows isn't promised without <code>ORDER BY</code>. SQL Server writes only <code>WITH</code>, without <code>RECURSIVE</code>, and by default it stops with an error after 100 rounds.",
    pre: `import sqlite3
def chain(sql, emp, limit):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE emp(name TEXT, manager TEXT)")
    db.executemany("INSERT INTO emp VALUES (?, ?)", emp)
    return db.execute(sql.rstrip(";") + (f" LIMIT {limit}" if limit else "")).fetchall()`,
    out: R => R.result,
    py({ from, cap, boss }) {
      let limit = 0; if (cap === "no" && circle(boss, from).length) for (let L = team(boss, from), d = 1; d <= watch(circle(boss, from)); d++) { limit += L.length; L = L.flatMap(n => team(boss, n)); }
      return `chain(SQL, [${N.map(n => `("${n}", ${boss[n] ? `"${boss[n]}"` : "None"})`).join(", ")}], ${limit})`;
    },
  });
})();
