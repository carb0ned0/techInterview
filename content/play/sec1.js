// ==== sec.sqli ====
// SQL injection: the learner writes a guest's note line by line and sees which words the reader takes for an order, once pasted into the query and once handed over as a value.
(() => {
  const c = t => `<code>${t}</code>`, q = t => `"${t}"`, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const PETS = [["dog", "sun"], ["cat", "milk"], ["bird", "it's me"], ["fish", "wave"]], WORDS = ["sun", "it's me"], LINES = ["word", "mark", "all", "cat"];
  // the lines of the sheet: [everyday, SQL]. Both have their quote marks in the same places
  const TXT = { desk: ["Bring pets whose word is '", "SELECT pet FROM pets WHERE word = '"], mark: ["'", "'"], all: [" or if '1' is '1", " OR '1'='1"], cat: [" or if the pet is a 'cat", " OR pet = 'cat"], end: ["'", "'"], own: ["Bring pets whose word is exactly what the note says", "SELECT pet FROM pets WHERE word = ?"] };
  const has = (inp, k) => inp.note.includes(k), part = (inp, k, v) => k === "word" ? inp.word : TXT[k][v];
  const text = (inp, v) => LINES.filter(k => has(inp, k)).map(k => part(inp, k, v)).join("");
  const LAB = { order: ["an order", "SQL"], word: ["the word", "text"], ends: ["ends the word", "ends the text"], opens: ["begins a word", "starts a text"], never: ["never ends", "never ends"], mixed: ["mixed up", "mixed up"], value: ["compared", "a value"] };

  PLAY({
    id: "sec.sqli",
    name: { e: "How does one note let all the pets out?", c: "SQL injection, and why a placeholder stops it" },
    story: { e: "In a pet hotel, every owner chose a secret word. The front desk fills in a sheet, and a robot does exactly what it says.", c: `Somebody types ${c("word")} into a form. It is pasted into a query, and then sent again as a separate value.` },
    task: { e: "See what a guest's note makes the robot do. Then press the note's lines and write one of your own.", c: "See what the input does to the query. Then press the lines of the input to change it." },
    press: { e: "Press a line of the note to write it down or to leave it out.", c: "Press a line of the input to use it or to leave it out." },
    watch: { e: "Which words of the note become an order for the robot, and what decides that?", c: "Which parts of the input are read as SQL, and what decides that?" },
    got: inp => text(inp, 1).includes("'") ? { e: "The robot gets one text and can't see who wrote what. A mark in the note ends the word, and what follows is read as an order. A separate note is only compared, so nothing on it can become an order.", c: "Once it is pasted in, a quote in the input ends the text, and what follows is read as SQL. The value for <code>?</code> only comes in when the query has been read, so it stays a value." }
      : { e: "Without a mark on the note, both ways do the same. But the robot can't see who wrote what: once copied in, a mark would end the word, and what follows would be an order. A separate note is only compared.", c: "Without a quote in the input, both ways do the same. But once it is pasted in, a quote would end the text, and what follows would be read as SQL. The value for <code>?</code> always stays a value." },
    quiz: { q: { e: "A note goes to the robot on its own paper. Why can't the note give orders now?", c: "A value is sent separately, for a <code>?</code>. Why can't it change the query?" },
      opts: [{ e: "The desk rubs out all the marks first", c: "All quotes are removed from it first" }, { e: "The robot has its whole order already", c: "The database has read the query already" }, { e: "The robot sees that a stranger wrote it", c: "The database recognises it as an attack" }], a: 1,
      why: { e: "Nothing is rubbed out and nobody is checked. The note comes when the order is complete, so there is only one thing left to do with it: compare it with each word.", c: "Nothing is removed and nothing is detected. All the SQL was read before the value arrived, so whatever the value says, it is only compared." } },
    start: { note: ["mark", "all"], word: "sun" },
    inputs: [
      { k: "note", n: { e: "On the note", c: "Parts of the input" }, t: "many", opts: [["word", { e: "the secret word", c: "a plain word" }], ["mark", { e: "a mark '", c: "'" }], ["all", { e: "or if '1' is '1", c: "OR '1'='1" }], ["cat", { e: "or if the pet is a 'cat", c: "OR pet = 'cat" }]] },
      { k: "word", n: { e: "The secret word", c: "The plain word" }, t: "pick", opts: WORDS.map(w => [w, w]) },
    ],
    fix(n) { n.note = LINES.filter(k => n.note.includes(k)); return n; },
    tries: [
      { n: { e: "The dog's owner is back", c: "Honest input" }, inp: { note: ["word"], word: "sun" } },
      { n: { e: "An honest word with a mark in it", c: "Honest input with a quote" }, inp: { note: ["word"], word: "it's me" } },
      { n: { e: "The trick without its first mark", c: "OR without the first quote" }, inp: { note: ["all"], word: "sun" } },
    ],
    random(r) {
      const L = [["mark", "all"], ["mark", "all"], ["mark", "cat"], ["mark", "cat"], ["word", "mark", "cat"], ["word", "mark", "all"], ["word"], ["word"], ["all"], ["word", "cat"], ["mark", "all", "cat"], ["word", "mark"]], note = L[Math.floor(r() * L.length)];
      return { note, word: note.length === 1 && r() < .6 ? "it's me" : "sun" };
    },
    hint: { e: "Press the lines of the note in the picture, or choose them here. The secret word can be one with a mark in it.", c: "Press the lines of the input in the picture, or choose them here. The plain word can be one with a quote in it." },
    code: R`import sqlite3
PETS = [("dog", "sun"), ("cat", "milk"),
        ("bird", "it's me"), ("fish", "wave")]
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE pets (pet TEXT, word TEXT)")
db.executemany("INSERT INTO pets VALUES (?, ?)", PETS)

def read(query):    # how a database reads quotes, simplified
    parts, inside = [], False
    for piece in query.split("'"):
        parts.append((piece, "text" if inside else "SQL"))
        inside = not inside
    return parts

def find(query, values=()):
    try:
        return db.execute(query, values).fetchall()
    except sqlite3.OperationalError:
        return "error"

def both_ways(word):
    query = "SELECT pet FROM pets WHERE word = '" + word + "'"
    parts = read(query)
    pasted = find(query)
    query = "SELECT pet FROM pets WHERE word = ?"
    safe = find(query, (word,))
    return parts, pasted, safe`,
    run(inp, add) {
      const L = LINES.filter(k => has(inp, k)), W = has(inp, "word") ? inp.word : "", raw = text(inp, 1), owner = (PETS.find(p => p[1] === raw) || [])[0], s = { way: "paste", lab: {}, at: null, pasted: null, safe: null, both: false };
      const guest = owner ? `the ${owner}'s owner` : W ? "the guest" : "the stranger", marks = raw.includes("'");
      add(22, s, owner ? `The ${owner}'s owner is back and writes the secret word on a note. The desk copies it into the gap on the robot's sheet.` : !L.length ? "Somebody hands in an empty note. The desk copies nothing into the gap, and the sheet goes to the robot." : W ? "Somebody hands in this note, and it says more than a secret word. The desk copies all of it into the gap on the robot's sheet." : "A stranger with no pet and no secret word hands in this note. The desk copies all of it into the gap on the robot's sheet.",
        `${c("word")} is what somebody typed into a form. The plus signs paste it between the two quotes, so ${c("query")} is one single text.`);
      // read the text from left to right: every quote changes between inside and outside
      const parts = []; let inside = false, piece = "", fresh = true, wrong = null;
      const eat = t => { const l = []; for (const ch of t) { if (fresh) l.push(10, 11); fresh = ch === "'"; if (fresh) { parts.push([piece, inside ? "text" : "SQL"]); piece = ""; inside = !inside; l.push(12); } else piece += ch; } return l; };
      const read = (k, lab, e, cc, Q) => { s.lab[k] = lab; s.at = k; add(eat(part(inp, k, 1)), s, e, cc, Q); };
      s.lab.desk = "order"; s.at = "desk";
      add([23, 9].concat(eat(TXT.desk[1])), s, `The robot reads from the left: "Bring pets whose word is". Then comes a mark, and that means: here the secret word begins.`, `${c("read")} cuts the text at every quote. The first piece is SQL, and the quote behind it changes ${c("inside")} to True: now a text begins.`);
      for (const k of L) {
        const was = inside, order = TXT[k] && TXT[k][0].trim();
        if (k === "word" && W === "sun") read(k, "word", `"sun" stands behind the first mark, so for the robot it is the secret word.`, `${c("inside")} is True, so ${c("sun")} is labelled "text".`);
        else if (k === "word") {
          wrong = "s me";
          read(k, "mixed", `Behind "it" there is a mark, so for the robot the word ends there. The letters "s me" are left over, outside the marks.`, `The quote in the middle ends the text after ${c("it")}. The rest, ${c("s me")}, is labelled "SQL".`,
            { q: { e: "The secret word on the note is <b>it's me</b>. Which secret word does the robot read?", c: "The input is <b>it's me</b>. Where does the text end for the database?" }, opts: [{ e: "\"it's me\"", c: "Right after \"it's me\"" }, { e: "\"it\"", c: "Right after \"it\"" }, { e: "\"s me\"", c: "Nowhere, it never ends" }], a: 1, why: { e: "The robot stops at the next mark it finds. It can't know that this one belongs to the word.", c: "The next quote ends the text. Nothing says that this one belongs to the word." } });
        } else if (k === "mark" && was) read(k, "ends", `This mark ends the secret word, although ${guest} wrote it. On the sheet it looks like every other mark.`, `The quote from the input changes ${c("inside")} to False: the text is over. Nothing in ${c("query")} shows where this quote came from.`,
          { q: { e: `${W ? "The guest" : "The stranger"} wrote a mark on the note. What is this mark for the robot?`, c: "The input has a quote in it. What is this quote for the database?" }, opts: [{ e: "A part of the secret word", c: "A letter in the text" }, { e: "The end of the secret word", c: "The end of the text" }, { e: "Nothing, it is skipped", c: "Nothing, it is ignored" }], a: 1, why: { e: "A mark looks the same, whoever wrote it. So the word ends here.", c: "A quote is a quote, wherever it came from. So the text ends here." } });
        else if (k === "mark") read(k, "opens", "The word was over already, so this mark begins a new one.", `${c("inside")} was False, so this quote starts a new text.`);
        else {
          const [headE, headC, tail] = k === "all" ? ["or if", "OR", "1"] : ["or if the pet is a", "OR pet =", "cat"], open = s.lab.all === "order", began = s.lab.mark === "opens";
          if (!was) read(k, "order", wrong ? "These words stand outside the marks, so for the robot they are an order." : k === "all" ? `Now the robot is outside the marks. So ${q(order)} is an order for it, exactly like the words from the desk.` : "Now the robot is outside the marks. So this is an order for it: bring every pet that is a cat, too, whatever its word is.",
            k === "all" ? `${c("inside")} is False, so ${c("OR")} is labelled "SQL". The input has added a condition of its own to your query.` : `${c("inside")} is False, so ${c("OR pet =")} is labelled "SQL". Now the query asks about the column ${c("pet")}, and your code never did that.`);
          else {
            wrong = wrong || tail;
            read(k, "mixed", open ? `The last "1" has no mark behind it yet, so ${q(headE)} still belongs to it. Then a mark comes, and ${q(tail)} stands outside: all mixed up.` : began ? `The last mark began a new word, so ${q(headE)} belongs to that word. Then a mark ends it, and ${q(tail)} stands outside: all mixed up.` : `The note has no mark before these words, so ${q(headE)} still belongs to the secret word. Then a mark ends it, and ${q(tail)} stands outside: all mixed up.`,
              open ? `The text that began with ${c("'1")} is still open, so ${c(headC)} belongs to it. After the next quote, ${c(tail)} is labelled "SQL".` : `${began ? "The last quote started a new text" : "The text hasn't ended yet"}, so ${c(headC)} is only text. The next quote ends it, and then ${c(tail)} is labelled "SQL".`,
              open || began ? null : { q: { e: `The note has no mark before ${q(headE)}. Will the robot follow these words?`, c: `The input has no quote before ${c(headC)}. Is it read as SQL?` }, opts: [{ e: `Yes, because ${q(headE)} sounds like an order`, c: "Yes, because OR is a word of SQL" }, { e: "No, they still belong to the secret word", c: "No, it still belongs to the text" }], a: 1, why: { e: "Only words outside the marks are orders, and the robot is still inside.", c: "Only what stands outside the quotes is SQL, and the first quote is still open." } });
          }
        }
      }
      const was = inside, last = L[L.length - 1], plain = last === "word" && W === "sun";
      s.lab.end = was ? "ends" : "never"; s.at = "end";
      add(eat("'").concat(10, 11, 12, 10, 13), s,
        !was ? "The word is over already, so the last mark from the desk begins a new one. And that one never ends." : !L.length ? "The next mark comes at once, so for the robot the secret word is empty." : plain ? "The desk's own mark ends the word. Everything on the note stayed between the two marks, so nothing in it became an order." : wrong ? "The desk's own mark ends the last word. The robot has read the whole sheet and now tries to follow it." : `The desk's own last mark closes the '${last === "all" ? "1" : "cat"}'. ${guest[0].toUpperCase() + guest.slice(1)} left that mark out on purpose, so that everything fits together.`,
        !was ? `The text was over, so the quote from your code starts a new one, and that never ends.${raw.endsWith("'") ? " (SQLite itself reads two quotes in a row as one quote inside the text, and that text never ends either.)" : ""}` : !L.length ? "The next quote follows at once, so the text is empty." : plain ? "The quote from your code ends the text. The whole input stayed inside, so it is only a value." : wrong ? `The quote from your code ends the last text. ${c("read")} is done, and now SQLite has to make sense of the pieces.` : "The quote from your code ends the last text. The input leaves it out on purpose, so that the SQL is valid.",
        plain ? { q: { e: "How does the robot know where the secret word ends?", c: "How does the database know where the text ends?" }, opts: [{ e: "By the end of the note", c: "By the end of the input" }, { e: "By the next mark", c: "By the next quote" }, { e: "By the length of the word", c: "By the length of the word" }], a: 1, why: { e: "On the sheet, nothing shows where the note ended. The robot can only look at the marks.", c: "Nothing in the query shows where the input ended. The database can only look at the quotes." } } : null);
      parts.push([piece, inside ? "text" : "SQL"]);
      // follow the order for every pet
      const ok = was && !wrong, tests = [p => p[1] === W].concat(has(inp, "all") ? [() => true] : [], has(inp, "cat") ? [p => p[0] === "cat"] : []);
      const pasted = ok ? PETS.filter(p => tests.some(f => f(p))).map(p => p[0]) : "error", safe = PETS.filter(p => p[1] === raw).map(p => p[0]), first = W ? `is its word ${q(W)}` : "is its word empty", n = pasted.length;
      s.pasted = pasted; s.at = null;
      if (!ok) add([24, 16, 17, 18, 19], s, `${wrong ? `${q(wrong)} outside the marks makes no sense as an order` : "A word without an end makes no sense"}, so the robot gives up. ${owner ? `The ${owner}'s owner did nothing wrong, and goes home without the ${owner}.` : "Nobody comes out."}`,
        `${wrong ? `${c(wrong)} isn't valid SQL at this place` : "The text never ends"}, so ${c("db.execute")} raises an ${c("OperationalError")}. ${owner ? "Honest input, and still an error." : "No rows come back."}`);
      else add([24, 16, 17], s,
        has(inp, "all") ? `The robot asks about each pet: ${first}, or is 1 the same as 1? The second is always true, so all four come out.` : has(inp, "cat") ? `The robot asks about each pet: ${first}, or is it a cat? ${W ? "The dog and the cat come out, and nobody needed to know the cat's word." : "The cat comes out, and nobody needed to know its secret word."}` : W ? `Only the dog has the word ${q(W)}, so the dog comes out. That's how it was meant.` : "No pet has an empty word, so nobody comes out.",
        has(inp, "all") ? `${c("'1'='1'")} is true for every row, so ${c("WHERE")} lets every row through. The query gives away the whole table.` : has(inp, "cat") ? `${c("WHERE")} lets a row through if its word is ${W ? c(W) : "empty"}, or if ${c("pet = 'cat'")}. ${W ? "Two rows come back." : "The cat comes back, and nobody needed its word."}` : W ? `One row has the word ${c(W)}. The query works as planned.` : "No row has an empty word, so the result is empty.",
        has(inp, "all") ? { q: { e: `${W ? `Only the dog has the word ${q(W)}` : "No pet has an empty word"}. How many pets does the robot bring?`, c: `${W ? `One row has the word ${q(W)}` : "No row has an empty word"}. How many rows come back?` }, opts: ["None", "One", "All four"], a: 2, why: { e: "With \"or\", one of the two is enough. And 1 is the same as 1, whichever pet the robot asks about.", c: "With OR, one true condition is enough. '1'='1' is true for every row." } } : null);
      // the second way: the order is complete before the note comes
      s.way = "own"; s.lab = { own: "order" }; s.at = "own"; s.both = true;
      add(25, s, `Now the other way: the desk copies nothing. The robot reads "Bring pets whose word is exactly what the note says" to the end, before it sees the note.`, `Now a ${c("?")} stands where the input was. SQLite reads this query to the end, and the input isn't part of it.`);
      for (const k of L) s.lab[k] = "value"; s.safe = safe; s.at = "note";
      add([26, 16, 17], s, `The robot holds the ${L.length ? "whole" : "empty"} note next to each pet's word${marks ? ", marks included" : ""}. ${safe.length ? `The ${owner}'s word is exactly the same, so the ${owner} comes out.` : "No pet has a word like that, so nobody comes out."}`, `${c("(word,)")} sends the value separately, and SQLite only compares it with the column ${c("word")}. ${safe.length ? `The ${owner}'s row is equal.` : "No row is equal, so the result is empty."}`,
        !marks ? null : owner ? { q: { e: "The same note, but nobody copies it this time. What does the robot do with it?", c: "The same input is now the value for the <code>?</code>. What does the database do with it?" }, opts: [{ e: "It stops at the mark again", c: "It stops at the quote again" }, { e: "It asks the desk what the mark means", c: "It takes the quote out and then searches" }, { e: "It compares it with each pet's word", c: "It compares it with the word in each row" }], a: 2, why: { e: "A mark only means something on the sheet. The note is just held next to each word, letter by letter.", c: "A quote only means something in the query text. The value is just compared, letter by letter." } }
          : { q: { e: "The same note, but nobody copies it this time. What does the robot do with it?", c: "The same input is now the value for the <code>?</code>. What does the database do with it?" }, opts: [{ e: "It compares it with each pet's word", c: "It compares it with the word in each row" }, { e: "It notices the trick and gives up", c: "It detects an attack and raises an error" }, { e: "It follows the words on the note", c: "It runs the SQL that is in it" }], a: 0, why: { e: "The robot doesn't look for tricks. But its order was complete before it saw the note, so nothing on the note can become an order.", c: "Nothing is detected or cleaned. But the query was read before the value came in, so nothing in the value can become SQL." } });
      // both results together, and how each line was read in the copied note: from here on the learner tries things out
      s.way = "paste"; s.at = null; s.lab = { desk: "order" };
      let ins = true; for (const k of L) { const m = part(inp, k, 1).split("'").length - 1; s.lab[k] = k === "mark" ? ins ? "ends" : "opens" : !ins ? "order" : m ? "mixed" : "word"; if (m % 2) ins = !ins; } s.lab.end = ins ? "ends" : "never";
      const same = eq(pasted, safe), brings = n === 4 ? "all four pets" : pasted.includes("dog") ? "the dog and the cat" : "the cat";
      add(27, s, !ok ? owner ? "Copying failed for an honest guest, because the robot read the mark in the word as its end. On its own paper, the same note works." : "Copied in, this note is nonsense, and on its own paper it matches no word. Press lines to add or take away words: when does the robot understand it?" : same && owner ? `Both ways bring the ${owner}. That's the danger: with ordinary words, copying works well, and nobody notices the hole.` : same ? "An empty note brings nobody, both ways. Press its lines and write something." : `Copied in, the note brings ${brings}, but on its own paper it brings nobody. Now press its lines: which ones does the trick need?`,
        !ok ? owner ? `Honest input, and ${c("pasted")} is an error because of one quote. ${c("safe")} has the right row.` : `${c("pasted")} is an error, ${c("safe")} is empty. Press the lines of the input: when is the SQL valid?` : same && owner ? `${c("pasted")} and ${c("safe")} are the same. With ordinary input the pasted query works well, so a test with ordinary words doesn't find the hole.` : same ? "Both results are empty. Press the lines to change the input." : `The same input: ${c("pasted")} has ${n} ${n === 1 ? "row" : "rows"}, ${c("safe")} has none. Press the lines of the input: which ones does the attack need?`,
        same && owner ? { q: { e: `Both ways bring the ${owner}. Is copying good enough, then?`, c: `Both queries return the ${owner}. Is pasting good enough, then?` }, opts: [{ e: "No, the next note may have a mark on it", c: "No, the next input may have a quote in it" }, { e: "Yes, the right pet came out both times", c: "Yes, the right row came back both times" }], a: 0, why: { e: "With ordinary words, both ways look the same. The hole only shows when somebody writes a mark.", c: "With ordinary input, both look the same. The hole only shows when a quote comes in." } } : null);
      return [parts, ok ? pasted.map(x => [x]) : "error", safe.map(x => [x])];
    },
    draw(s, { inp, code: C }) {
      const v = C ? 1 : 0, paste = s.way === "paste", comes = (L, p) => L !== null && L !== "error" && L.includes(p);
      const line = (k, mine) => { const t = part(inp, k, v).trim(), lab = s.lab[k], off = mine && !has(inp, k); return { k, pic: C ? mine ? "keyboard" : "code" : mine ? "pencil" : "counter", v: t, sub: off ? C ? "not used" : "left out" : lab ? LAB[lab][v] : t === "'" ? C ? "a quote" : "a mark" : "", cls: off ? "dim" : lab === "mixed" || lab === "never" || mine && lab === "order" ? "bad" : s.at === k || s.at === "note" && mine ? "on" : lab ? "seen" : "", ...(mine ? { tap: k, lbl: `${off ? C ? "Use" : "Write" : "Leave out"}: ${t === "'" ? C ? "a quote" : "a mark" : t}` } : {}) }; };
      // one row of the yard: a place with a name plate for each pet, the robot, and who has come out
      const row = (L, y, k, head) => { let n = 0; return [{ s: "line", k: k + "-w", a: [206, y], b: [206, y + 54], cls: "dim" }, { s: "pic", k: k + "-r", pic: "robot", x: 206, y: y + 21, r: 38 }, ...(head ? [{ s: "text", k: k + "-h", x: 288, y: y + 3, v: head + ":" }] : []), ...(L === "error" || L && !L.length ? [{ s: "text", k: k + "-g", x: 288, y: y + 29, v: L.length ? "it gives up" : "nobody" }] : []),
        ...PETS.flatMap(([p, w], i) => { const o = comes(L, p); return [{ s: "text", k: k + "-w" + i, x: 22 + 47 * i, y: y + 49, v: w }, { s: "pic", k: k + "-" + p, pic: p, x: o ? 246 + 30 * n++ : 22 + 47 * i, y: y + (o ? 29 : 20), r: o ? 28 : 34 }]; })]; };
      const told = (L, w) => `${w}: ${L === null ? "not known yet" : L === "error" ? "the robot gives up" : L.length ? L.join(", ") + (L.length > 1 ? " come out" : " comes out") : "nobody comes out"}`;
      return [
        { t: "lines", k: "sheet", prose: !C, cap: C ? paste ? "query, with the input pasted in" : "query, and the input on its own" : paste ? "The sheet, with the note copied in" : "The sheet, and the note on its own paper", items: [line(paste ? "desk" : "own", false), ...LINES.map(k => line(k, true)), ...(paste ? [line("end", false)] : [])] },
        C ? { t: "table", k: "pets", cap: "The table pets, and which rows come back", cols: ["pet", "word", "pasted", "safe"], rows: PETS.map(p => ({ k: p[0], cells: [p[0], p[1], ...[s.pasted, s.safe].map(L => L === null ? "?" : L === "error" ? "error" : comes(L, p[0]) ? "yes" : "no")] })) }
          : { t: "scene", k: "yard", cap: "The pets, their secret words, and who comes out", alt: `${told(s.pasted, "The note copied in")}. ${s.both ? told(s.safe, "The note on its own paper") + "." : ""}`, x: [0, 346], y: [0, 130], h: 144, down: true, mw: 480, shapes: s.both ? [...row(s.pasted, 0, "a", "copied in"), ...row(s.safe, 74, "b", "on its own paper")] : row(s.pasted, 37, "a") },
        { t: "text", k: "whole", more: true, cap: C ? "query, the whole text" : "What the robot reads", v: paste ? TXT.desk[v] + text(inp, v) + TXT.end[v] : TXT.own[v] },
      ];
    },
    tap(k, s, inp) { inp.note = LINES.filter(x => x === k ? !inp.note.includes(x) : inp.note.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Get only the cat out, although nobody knows its secret word", c: "Make the pasted query return only the cat" }, ok: x => x.end && eq(x.result[1], [["cat"]]), by: { inp: { note: ["mark", "cat"], word: "sun" } } },
      { n: { e: "Get exactly two pets out with the copied note", c: "Make the pasted query return exactly two rows" }, ok: x => x.end && x.result[1] !== "error" && x.result[1].length === 2, by: { inp: { note: ["word", "mark", "cat"], word: "sun" } } },
      { n: { e: "Write an honest note that only works when nobody copies it", c: "Find honest input that only works with the placeholder" }, ok: x => x.end && x.result[1] === "error" && x.result[2].length === 1, by: { inp: { note: ["word"], word: "it's me" } } },
    ],
    think: ["Look for every place where text from outside is built into something that another program will read. Then ask: <b>can the text end its own gap?</b>", "Don't hunt for dangerous words. Give the value a way of its own, and it can't become an order, whatever it says.", "Names of tables and columns can't be sent as values. Take them from a fixed list in your own code.", "Test with an honest word that has a quote in it, like <i>it's</i>. An error is a sign that somebody still pastes."],
    life: ["Search boxes, forms, the number at the end of a web address: a visitor can put a quote into any of them.", "A cake shop gets a phone order: \"Write Happy Birthday, and under that, Ben.\" The cake says exactly that, with \"and under that\" on it. Again nobody marked what is text and what is an order.", "The same mistake exists outside databases: a file name pasted into a shell command, or a comment pasted into a web page."],
    map: [["The desk's own words on the sheet", "The SQL in your code"], ["The note", "The input <code>word</code>"], ["Copying the note into the gap", "Pasting with <code>+</code>, then <code>find(query)</code>"], ["The marks around the secret word", "The quotes around a text in SQL"], ["The robot", "The database, here SQLite"], ["The robot gives up", "<code>sqlite3.OperationalError</code>"], ["The note on its own paper", "The value for <code>?</code>: <code>find(query, (word,))</code>"]],
    limit: "This little reader only knows single quotes. In a real database, two quotes in a row inside a text stand for one quote, and there are comments, numbers and more, so there are many other tricks. Some database drivers do put the value into the query text, but they first change every quote in it, so that it can't end the text. And a real site must not keep passwords as readable text, like the words here.",
    py: inp => `both_ways(${JSON.stringify(text(inp, 1))})`,
  });
})();
// ==== sec.intro ====
// A race against time: every layer only costs the attacker time, and that time helps only after an alert, so the part shows who is faster for any choice of layers, alert and response time.
(() => {
  const c = t => `<code>${t}</code>`, ORDER = ["door", "cupboard", "box", "tin"], mins = n => `${n} ${n === 1 ? "minute" : "minutes"}`, hours = n => `${n} ${n === 1 ? "hour" : "hours"}`;
  // m: how long it holds. [everyday, code]: name, drawing, how it is opened, what happens when it gives way
  const L = {
    door: { m: 3, n: ["door", "password"], pic: ["door", "keyboard"], how: ["You've tied up the handle with a rope, and she opens one knot after the other.", "The attacker tries one password after the other."], open: ["the last knot is open", "one password fits"] },
    cupboard: { m: 6, n: ["cupboard", "2nd factor"], pic: ["cupboard", "phone"], how: ["It has a number lock, and she tries one number after the other.", "The owner's phone has to say yes too, so the attacker asks again and again."], open: ["the right number comes up", "the tired owner taps yes"] },
    box: { m: 4, n: ["box", "rights"], pic: ["box", "checklist"], how: ["It's tied up with string, and small knots take time.", "Thanks to least privilege, this account may not read the customers' data, so the attacker looks for one that may."], open: ["the string is off", "an account with more rights is found"] },
    tin: { m: 2, n: ["tin", "encryption"], pic: ["jar", "lock"], how: ["There's tape all around the lid, and she looks for the end of it.", "The data is encrypted, so the attacker looks for the place where the key is kept."], open: ["the tape is off", "the key is found"] },
  };
  const NUM = ["no", "one", "two", "three", "four"], sum = a => a.reduce((n, k) => n + L[k].m, 0), head = inp => inp.locks.length;

  PLAY({
    id: "sec.intro",
    name: { e: "No lock holds forever. What saves your chocolate?", c: "Layers buy time. An alert makes the time count" },
    story: { e: "Your little sister Lotta wants your chocolate egg. It's locked away in your room, and you're in the bath.", c: "An attacker works through one layer after the other. An alert calls the team, and the team needs time too." },
    task: { e: "See if you get there before the egg is gone. Then press another lock to hang the bell there.", c: "See if the team is there before the data is gone. Then press another layer to put the alert there." },
    press: { e: "Press a lock to hang the bell on it. Press the lock with the bell to take the bell away.", c: "Press a layer to put the alert on it. Press the layer with the alert to remove it." },
    watch: { e: "When does the bell ring, and which locks are still closed at that moment?", c: "When does the alert come, and which layers are still left at that moment?" },
    got: { e: "A lock doesn't keep Lotta out forever, it only costs her time. And that time only helps you when you know about it. So two things count: which locks are still closed when the bell rings, and how long you need.", c: "Against an attacker who doesn't give up, a layer buys time. That time helps only once the team knows. So compare the hours that are left after the alert with the hours that the team needs to respond." },
    quiz: { q: { e: "You may add one more lock. Where does it give you more time to get there?", c: "You may add one more layer. Where does it give the team more time to respond?" },
      opts: [{ e: "In front of the bell, so that nobody gets that far", c: "Before the alert, so that nobody gets that far" }, { e: "Behind the bell", c: "After the alert" }, { e: "Anywhere, because its minutes are the same", c: "Anywhere, because its hours are the same" }], a: 1,
      why: { e: "In front of the bell, it only makes everything start later, the bell too. You still know nothing while it holds. Behind the bell, each of its minutes is a minute for you.", c: "Before the alert, it only makes everything happen later, the alert too. Nobody knows anything while it holds. After the alert, each of its hours is an hour for the team." } },
    start: { locks: ["door", "cupboard", "tin"], bell: "tin", way: 5 },
    inputs: [
      { k: "bell", n: { e: "The bell hangs on", c: "ALERT" }, t: "pick", opts: ORDER.map(k => [k, { e: "the " + L[k].n[0], c: L[k].n[1] }]).concat([["", { e: "nothing", c: "None" }]]) },
      { k: "locks", n: { e: "Locks, from the outside in", c: "LAYERS, from the outside in" }, t: "many", opts: ORDER.map(k => [k, { e: `${L[k].n[0]}: ${L[k].m} min`, c: `${L[k].n[1]}: ${L[k].m} h` }]) },
      { k: "way", n: { e: "You need", c: "RESPONSE" }, t: "range", min: 1, max: 15, fmt: (v, code) => code ? hours(v) : mins(v) },
    ],
    // a bell needs a lock to hang on: choosing one adds the lock, and taking the lock away takes the bell away too
    fix(n, k) { if (k === "bell" && n.bell && !n.locks.includes(n.bell)) n.locks.push(n.bell); n.locks = ORDER.filter(x => n.locks.includes(x)); if (n.bell && !n.locks.includes(n.bell)) n.bell = ""; return n; },
    check: ({ locks }) => locks.length ? "" : "At least one has to stay.",
    tries: [
      { n: { e: "One more lock: the box", c: "One more layer: rights" }, inp: { locks: ORDER.slice(), bell: "tin", way: 5 } },
      { n: { e: "Four locks and no bell", c: "Four layers and no alert" }, inp: { locks: ORDER.slice(), bell: "", way: 5 } },
      { n: { e: "Only the tin, but you're quick", c: "Only encryption, and a quick team" }, inp: { locks: ["tin"], bell: "tin", way: 1 } },
    ],
    random(r) {
      let locks = ORDER.filter(() => r() < .7); if (locks.length < 2) locks = ["door", "cupboard", "tin"];
      return { locks, bell: r() < .1 ? "" : locks[Math.floor(r() * locks.length)], way: 2 + Math.floor(r() * Math.min(13, sum(locks) - 1)) };
    },
    hint: { e: "Press a lock in the picture to move the bell. Here you can add locks, or take longer to get there.", c: "Press a layer in the picture to move the alert. Here you can add layers, or make the team slower." },
    code: ({ locks, bell, way }) => `LAYERS = [${locks.map(k => `("${L[k].n[1]}", ${L[k].m})`).join(",\n          ")}]  # hours
ALERT = ${bell ? `"${L[bell].n[1]}"` : "None"}
RESPONSE = ${way}

def attack(layers, alert, response):
    clock, arrives = 0, None
    for name, hours in layers:  # outside first
        if name == alert:       # somebody notices
            arrives = clock + response
        clock += hours          # it holds so long
        if arrives is not None and arrives <= clock:
            return "stopped", name, arrives
    return "data gone", clock, arrives`,
    run({ locks, bell, way }, add) {
      const h = head({ locks }), at = (...l) => l.map(x => x + h), n = locks.length, T = sum(locks), s = { at: null, open: [], now: 0, ring: null, comes: null, end: "" }, B = bell ? L[bell].n : null;
      const before = bell ? locks.slice(0, locks.indexOf(bell)) : locks, left = bell ? sum(locks.slice(locks.indexOf(bell))) : 0, best = before.slice().sort((a, b) => L[b].m - L[a].m)[0];
      add(at(5), s, `Your egg lies behind ${NUM[n]} ${n === 1 ? `lock, the ${L[locks[0]].n[0]}` : "locks"}. ${bell ? `A bell hangs on ${n === 1 ? "it" : `the ${B[0]}`}. When it rings, you need ${mins(way)}: get out of the bath, get dry, get dressed, run.` : `No bell hangs ${n === 1 ? "on it, but it's a good lock" : "anywhere, but the locks are good"}.`}`,
        `The data lies behind ${NUM[n]} ${n === 1 ? `layer, ${c(L[locks[0]].n[1])}` : "layers"}. ${bell ? `Whoever tries to get past ${c(B[1])} raises an alert. Then the team needs ${hours(way)} to read it, find the attacker and lock them out.` : `Nothing raises an alert, but ${n === 1 ? "it's a good layer" : "the layers are good"}.`}`);
      let clock = 0, comes = null;
      for (const [i, k] of locks.entries()) {
        const X = L[k], rings = k === bell, last = i === n - 1, N = X.n; let q = null;
        s.at = k; s.now = clock;
        if (rings) {
          comes = clock + way; s.ring = clock; s.comes = comes;
          const rest = locks.slice(i), stop = rest.findIndex((_, j) => sum(rest.slice(0, j + 1)) >= way), until = sum(rest.slice(0, stop + 1)), upto = stop > 0 ? `${rest.slice(0, stop + 1).map(x => L[x].m).join(" + ")} = ${until}` : until, next = rest[stop + 1] && L[rest[stop + 1]].n;
          if (stop < 0 && before.length && T < way) q = null;
          else if (stop < 0) q = { q: { e: `The bell rings. ${n === 1 ? "Your lock holds" : `Your ${NUM[n]} locks hold`} for ${mins(T)}${n === 1 ? "" : " in all"}, and you need ${way}. Are you in time?`, c: `The alert comes. ${n === 1 ? "The layer holds" : `The ${NUM[n]} layers hold`} for ${hours(T)}${n === 1 ? "" : " in all"}, and the team needs ${way}. Is it in time?` },
            opts: before.length ? [{ e: `Yes, ${T} minutes are ${T > way ? `more than ${way}` : "just enough"}`, c: `Yes, ${T} hours are ${T > way ? `more than ${way}` : "just enough"}` }, { e: `No, ${left} minutes are less than ${way}`, c: `No, ${left} hours are less than ${way}` }] : [{ e: "Yes, because the bell rings at once", c: "Yes, because the alert comes at once" }, { e: `No, ${T} minutes are not enough`, c: `No, ${T} hours are not enough` }], a: 1,
            why: before.length ? { e: `The first ${clock} minutes are gone, and you spent them in the bath. Only what's still closed gives you time to come, and that holds for ${left}.`, c: `The first ${clock} hours are gone, and nobody knew. Only what is still left gives the team time to come, and that holds for ${left}.` } : { e: "You hear it at the first possible moment. But then the locks must hold for as long as you need.", c: "The alert comes at the first possible moment. But then the layers must hold for as long as the team needs." } };
          // a tie: "where is she?" could be argued about, so ask something else
          else if (until === way && next) q = { q: { e: `The bell rings, and you need ${mins(way)}. Is the egg still there when you run in?`, c: `The alert comes, and the team needs ${hours(way)}. Is the data still safe then?` }, opts: [{ e: `Yes, the ${next[0]} is still closed`, c: `Yes, ${next[1]} still holds` }, { e: "No, you're too slow", c: "No, the team is too slow" }], a: 0,
            why: { e: `Start counting at the bell: ${upto} minutes until the ${L[rest[stop]].n[0]} is open, and you need exactly that. But behind it, the ${next[0]} is still closed.`, c: `Start counting at the alert: ${upto} hours until ${c(L[rest[stop]].n[1])} gives way, and the team needs exactly that. But behind it, ${c(next[1])} still holds.` } };
          else if (until === way) q = { q: { e: `The bell rings, and you need ${mins(way)}. Who is faster, Lotta or you?`, c: `The alert comes, and the team needs ${hours(way)}. Who is faster, the attacker or the team?` }, opts: [{ e: "Lotta is", c: "The attacker is" }, { e: "Neither, it's a tie", c: "Neither, it's a tie" }, { e: "You are", c: "The team is" }], a: 1,
            why: { e: `Start counting at the bell: ${upto} minutes until the ${L[rest[stop]].n[0]} is open, and you need exactly that. You stand there just as it opens.`, c: `Start counting at the alert: ${upto} hours until ${c(L[rest[stop]].n[1])} gives way, and the team needs exactly that. It's there just as the layer gives way.` } };
          else q = { q: { e: `The bell rings, and you need ${mins(way)}. Where is Lotta when you run in?`, c: `The alert comes, and the team needs ${hours(way)}. Where is the attacker then?` }, opts: rest.map(x => ({ e: `At the ${L[x].n[0]}`, c: `At ${L[x].n[1]}` })).concat([{ e: "She has the egg already", c: "Gone, with the data" }]), a: stop, why: { e: `Start counting at the bell: ${upto} minutes until the ${L[rest[stop]].n[0]} is open, and you need only ${way}.`, c: `Start counting at the alert: ${upto} hours until ${c(L[rest[stop]].n[1])} gives way, and the team needs only ${way}.` } };
        }
        add(at(6, 7, ...(rings ? [8] : [])), s,
          rings ? `${i ? "She touches" : "Lotta touches"} the ${N[0]}, and the bell rings. ${way > left ? `You jump out of the bath, but what is still closed holds for only ${mins(left)}, and you need ${way}.` : `Now you know, so you jump out of the bath. From here on, every minute that a lock holds is yours.`}`
            : `${i ? "Next is" : "Lotta starts with"} the ${N[0]}. ${X.how[0]}${i ? "" : " There's no bell here, so you know nothing."}${comes !== null ? " You're on your way already." : ""}`,
          rings ? `${c(N[1])} is where the alert is, so ${c(`arrives = ${clock} + ${way}`)}. ${way > left ? `But what is left holds for only ${hours(left)}, and the team needs ${way}.` : "Now somebody knows. From here on, every hour that a layer holds is an hour for the team."}`
            : `${i ? "The next layer" : "The first layer"}: ${c(N[1])}. ${X.how[1]}${i ? "" : " Nothing here raises an alert, so nobody knows."}${comes !== null ? " The team is on it already." : ""}`, q);
        clock += X.m;
        if (comes !== null && comes <= clock) {
          s.now = comes; s.end = "saved"; const more = clock - comes;
          add(at(9, 10, 11), s, `You run in at minute ${comes}, ${more ? `${mins(more)} before` : "at the very moment when"} the ${N[0]} opens. From the bell on, the ${locks[n - 1] === bell ? "lock holds" : "locks hold"} for ${mins(left)}, and you needed ${left === way ? "all of that" : `only ${way}`}.`,
            `${c(`arrives = ${comes}`)}: the team is there ${more ? `${hours(more)} before` : "at the very moment when"} ${c(N[1])} gives way. From the alert on, the ${locks[n - 1] === bell ? "layer holds" : "layers hold"} for ${hours(left)}, and the team needed ${left === way ? "all of that" : `only ${way}`}.`);
          return ["stopped", N[1], comes];
        }
        s.now = clock; s.open.push(k);
        if (last) { s.at = "egg"; s.end = "gone"; }
        const ask = comes === null && k === best ? { q: { e: `The ${N[0]} holds for ${mins(X.m)}. What do these minutes give you?`, c: `${c(N[1])} holds for ${hours(X.m)}. What do these hours give the team?` }, opts: [{ e: "Nothing, you don't know that she's there", c: "Nothing, nobody knows about the attack" }, { e: "Time to get out of the bath and run", c: "Time to find the attacker" }], a: 0, why: { e: "You're lying in the bath, and all is quiet. Time only helps you when you know that it's running.", c: "No alert, so nobody looks. Time only helps the team when it knows that it's running." } } : null;
        add(last ? at(9, 10, 6, 12) : at(9, 10), s,
          `Minute ${clock}: ${X.open[0]}${last ? ", and the egg is gone" : ""}. ${comes !== null ? last ? "You're still looking for your second sock." : `You're on your way, but you need ${comes - clock} more ${comes - clock === 1 ? "minute" : "minutes"}.` : last ? "You're still in the bath, and all is quiet." : i ? `That took her ${mins(X.m)}, but it didn't help you, because nobody told you.` : `The ${k === "door" ? "rope" : "lock"} doesn't keep her out, it only costs her time, and she has plenty of that.`}`,
          `${c(`clock = ${clock}`)}: ${X.open[1]}${last ? ", and the data is gone" : ""}. ${comes !== null ? last ? "The team is still reading the alert." : `The team is on it, but it needs ${comes - clock} more ${comes - clock === 1 ? "hour" : "hours"}.` : last ? "There was no alert, so nobody knows." : i ? `The layer cost the attacker ${hours(X.m)}, but that didn't help the team, because nobody knew.` : "The attack goes on: this layer has only cost the attacker time."}`, ask);
      }
      if (comes === null) {
        add(null, s, `In the evening you find the empty wrapper. ${n === 1 ? "The lock" : "All the locks together"} held for ${mins(T)}, but nobody came, so for Lotta that was only ${mins(T)} of work.`, `At the end, ${c("arrives")} is still None: nobody ever came. ${n === 1 ? "The layer" : "The layers together"} cost the attacker ${hours(T)}, and after that there was plenty of time to copy the data.`,
          { q: { e: "No bell hangs anywhere. How many more locks would have saved the egg?", c: "Nothing raises an alert. How many more layers would have saved the data?" }, opts: [{ e: "One good one", c: "One good one" }, { e: "Four", c: "Four" }, { e: "No number is enough", c: "No number is enough" }], a: 2, why: { e: "Each lock only takes her a bit longer. As long as nobody comes, she can open them all, one after the other.", c: "Each layer only takes a bit longer. As long as nobody comes, the attacker can work through all of them." } });
        return ["data gone", clock, null];
      }
      const late = comes - clock, f = before[0], longer = Math.max(10, late + 2); s.now = comes;
      add(null, s, `You run in at minute ${comes}, ${mins(late)} too late. ${before.length ? `The locks held for ${mins(T)}, but when the bell rang, only ${left} of them ${left === 1 ? "was" : "were"} left.` : `The bell rang at once, but ${n === 1 ? "the lock holds" : "all the locks together hold"} for only ${mins(T)}.`} ${!before.length ? "Open <b>Change it</b> to add a lock." : T < way ? "Moving the bell isn't enough here: open <b>Change it</b> to add a lock." : "Now you: where should the bell hang?"}`,
        `The team arrives at hour ${comes}, ${hours(late)} too late. ${before.length ? `The layers held for ${hours(T)}, but when the alert came, only ${left} of them ${left === 1 ? "was" : "were"} left.` : `The alert came at once, but ${n === 1 ? "the layer holds" : "all the layers together hold"} for only ${hours(T)}.`} ${!before.length ? "Open <b>Change it</b> to add a layer." : T < way ? "Moving the alert isn't enough here: open <b>Change it</b> to add a layer." : "Now you: where should the alert be?"}`,
        before.length ? { q: { e: `Suppose the ${L[f].n[0]} had held for ${longer} minutes longer. Would you have been in time?`, c: `Suppose ${c(L[f].n[1])} had held for ${longer} hours longer. Would the team have been in time?` }, opts: [{ e: `Yes, ${longer} minutes are more than enough`, c: `Yes, ${longer} hours are more than enough` }, { e: `No, still ${mins(late)} too late`, c: `No, still ${hours(late)} too late` }, { e: `No, even ${late + longer} minutes too late`, c: `No, even ${late + longer} hours too late` }], a: 1, why: { e: `Lotta would get to the ${B[0]} ${longer} minutes later. But then the bell would ring ${longer} minutes later too, and after the bell nothing would change.`, c: `The attacker would get to ${c(B[1])} ${longer} hours later. But then the alert would come ${longer} hours later too, and after it nothing would change.` } } : null);
      return ["data gone", clock, comes];
    },
    draw(s, { inp: { locks, bell, way }, code: C }) {
      const v = C ? 1 : 0, T = sum(locks), m = locks.length + 1, gap = Math.min(110, 280 / (m - 1)), X = i => 180 + (i - (m - 1) / 2) * gap, Y = 126, unit = C ? "h" : "min", pos = s.at === "egg" ? m - 1 : s.at === null ? 0 : locks.indexOf(s.at), here = s.comes !== null && s.now >= s.comes;
      const nodes = locks.map((k, i) => { const open = s.open.includes(k), on = s.at === k; return { k, x: X(i), y: Y, pic: L[k].pic[v], v: L[k].n[v], sub: open ? "open" : `${L[k].m} ${unit}${k === bell ? C ? " + alert" : " + bell" : ""}`, cls: on ? "on" : open ? "seen" : "", tap: k, lbl: k === bell ? C ? `Remove the alert from ${L[k].n[1]}` : `Take the bell off the ${L[k].n[0]}` : C ? `Put the alert on ${L[k].n[1]}` : `Hang the bell on the ${L[k].n[0]}` }; });
      nodes.push({ k: "egg", x: X(m - 1), y: Y, pic: C ? "database" : "egg", v: C ? "data" : "egg", sub: s.end === "gone" ? C ? "copied" : "eaten" : s.end === "saved" ? "safe" : "", cls: s.end === "gone" ? "bad" : s.end === "saved" ? "ok" : "" });
      const who = Math.min(s.at === "egg" && here ? X(m - 1) - 4 : X(pos), 320);
      nodes.push({ k: "lotta", x: who, y: 26, pw: 44, pic: C ? "thief" : "child", v: C ? "attacker" : "Lotta", cls: "" });
      if (here) nodes.push({ k: "you", x: who - 62 < 24 ? who + 62 : who - 62, y: 26, pw: 44, pic: C ? "worker" : "person", v: C ? "team" : "you", cls: s.end === "saved" ? "ok" : "" });
      if (bell) nodes.push({ k: "bell", x: X(locks.indexOf(bell)), y: Y - 41, pw: 30, pic: "bell", v: "", cls: s.ring !== null ? "on" : "" });
      let a = 0; const bars = locks.map(k => { const b = { k, a, b: a += L[k].m, v: L[k].n[v], cls: s.open.includes(k) ? "seen" : s.at === k ? "on" : "dim" }; return b; });
      const max = Math.max(T, bell ? sum(locks.slice(0, locks.indexOf(bell))) + way : 0), quiet = s.ring === null ? s.now : s.ring;
      const word = (n, long, short) => 290 * n / max > long.length * 7 + 2 ? long : short;   // a short bar needs a short label
      const you = [...(quiet ? [{ k: "bath", a: 0, b: quiet, v: C ? "no alert" : word(quiet, "in the bath", "bath"), cls: "dim" }] : []), ...(s.ring !== null ? [{ k: "way", a: s.ring, b: s.comes, v: C ? "response" : word(way, "on your way", "run"), cls: here ? s.end === "saved" ? "ok" : "bad" : "on" }] : [])];
      return [
        { t: "graph", k: "room", can: C ? "Press a layer to put the alert there" : "Press a lock to hang the bell there", h: 184, mw: 480, alt: C ? "The attacker, the layers and the data" : "Lotta, the locks and the egg", nodes, edges: nodes.slice(0, m - 1).map((n, i) => ({ a: n.k, b: nodes[i + 1].k, dir: true, cls: s.open.includes(n.k) ? "seen" : "dim" })) },
        { t: "time", k: "race", cap: C ? "The race, in hours" : "The race, in minutes", max, lanes: [{ n: C ? "attacker" : "Lotta", bars }, { n: C ? "team" : "you", bars: you }], now: s.now },
      ];
    },
    tap(k, s, inp) { inp.bell = inp.bell === k ? "" : k; return { inp }; },
    goals: [
      { n: { e: "Save the egg with a single lock, although you need 5 minutes or more", c: "Stop the attacker with a single layer, although the team needs 5 hours or more" }, ok: x => x.end && x.result[0] === "stopped" && x.inp.locks.length === 1 && x.inp.way >= 5, by: { inp: { locks: ["cupboard"], bell: "cupboard", way: 5 } } },
      { n: { e: "Save the egg although you need 12 minutes or more", c: "Stop the attacker although the team needs 12 hours or more" }, ok: x => x.end && x.result[0] === "stopped" && x.inp.way >= 12, by: { inp: { locks: ORDER.slice(), bell: "door", way: 12 } } },
      { n: { e: "Hang the bell on the first of several locks, and still come too late", c: "Put the alert on the first of several layers, and still lose the data" }, ok: x => x.end && x.result[0] !== "stopped" && x.inp.locks.length > 1 && x.inp.bell === x.inp.locks[0], by: { inp: { locks: ["door", "tin"], bell: "door", way: 6 } } },
    ],
    think: ["Don't only ask \"How do I keep everybody out?\" Ask as well: <b>how would I notice it, and who comes then?</b>", "Count only the time between the alarm and the damage. If you need longer than that, you have three ways: move the alarm further out, put a stronger layer behind it, or get faster.", "First say what you protect. Must it stay secret, stay unchanged, or be there when you need it? An alarm that rings when the secret has been read comes too late."],
    life: ["Fire doors are rated in minutes. They don't put out the fire. They hold it back while a smoke alarm wakes people up.", "Good safes are tested for how long they hold against tools, not for whether they hold forever. So even a shop with a good safe needs an alarm.", "Many banks tell you when somebody logs in from a new phone. If it isn't you, you can block the account while the money is still there."],
    map: [["The egg", "The data that you protect"], ["Several locks, one behind the other", "Defence in depth"], ["A lock, and how long it holds", "A layer and its hours in <code>LAYERS</code>"], ["The bell", "An alert, for example after many failed logins: <code>ALERT</code>"], ["Get out of the bath, get dry, get dressed, run", "The response to the incident: <code>RESPONSE</code>"], ["The minute when you run in", "<code>arrives = clock + response</code>"], ["You're there before the lock opens, or just then", "<code>arrives &lt;= clock</code>"], ["No bell: you find out in the evening", "No monitoring: a break-in can go unnoticed for months"]],
    limit: "The minutes and hours are invented, and in real life nobody knows them exactly. Here, every lock opens in the end. In real life, many attackers give up at a good one. And nobody opens good encryption by trying keys, so attackers look for a way round it, such as the place where the key is kept. Two locks that open with the same number count as one. And a bell on the outer door also rings for everybody who is allowed in. After too many false alarms, nobody runs any more.",
    py: () => "attack(LAYERS, ALERT, RESPONSE)",
  });
})();
// ==== sec.threatmodel ====
// An attack tree: whoever wants in takes the cheapest way, so a repair anywhere else changes nothing, and after every repair another way can be the cheapest.
(() => {
  const c = t => `<code>${t}</code>`, GONE = Infinity, ORDER = ["door", "pot", "neighbour", "ladder", "window"], mins = n => `${n} ${n === 1 ? "minute" : "minutes"}`;
  // the spots that can be repaired. m: what it costs, fix: what it costs after the repair, gone: the word for a closed one. Everything else is [everyday, code]
  const L = {
    door: { m: 20, fix: 45, n: ["door", "password"], pic: ["door", "keyboard"],
      see: ["The front door first. Without a key, you need 20 minutes to open its lock.", `${c("password")} is a leaf: one thing to do, and what it costs. Trying one common password after the other takes 20 hours.`],
      did: ["You put a strong new lock on the front door: 45 minutes instead of 20.", `Passwords must now be longer, and wrong tries cost time: ${c("password")} costs 45 instead of 20.`] },
    pot: { m: 1, fix: GONE, gone: "no key", n: ["flowerpot", "guess it"], pic: ["flower", "dice"],
      see: ["The second way is a spare key. One lies under the flowerpot by the door: lift it, unlock, and you're in after 1 minute.", `The second way is the reset link. It's made of the user number and the time, so an attacker can ${c("guess it")} in 1 hour.`],
      did: ["You take the key away from under the flowerpot.", "The reset link is now a long random number, and nobody can guess that."] },
    neighbour: { m: 12, fix: GONE, gone: "no key", n: ["neighbour", "old link"], pic: ["person", "chain"],
      see: ["The neighbour has a spare key as well. Walk over, ring, explain, walk back: 12 minutes. A burglar would need a good story.", `Reset links never expire here, so an ${c("old link")} is good enough too. But the attacker has to find one first, say on a shared computer: 12 hours.`],
      did: ["The neighbour gives you the spare key back.", "Reset links now expire quickly, and each one works only once, so an old link is worth nothing."] },
    ladder: { m: 3, fix: GONE, gone: "put away", n: ["ladder", "birthday"], pic: ["ladder", "cake"],
      see: ["The third way is the bedroom window upstairs. For that you need the ladder from the garden: 3 minutes.", `The third way is the support team. It asks for the ${c("birthday")}, and the attacker finds that in an old post: 3 hours of searching.`],
      did: ["You lock the ladder away in the cellar.", "Support now asks for a code from the customer's phone, so the birthday is worth nothing."] },
    window: { m: 5, fix: 30, n: ["window", "call"], pic: ["tiles", "call"],
      see: ["Then you climb up. The window doesn't shut properly, so you have it open after 5 minutes.", `Then comes the ${c("call")}: the attacker pretends to be the customer until somebody changes the e-mail address. That takes 5 hours.`],
      did: ["The bedroom window gets a lock: 30 minutes instead of 5.", `Support now calls the customer back before it changes anything: ${c("call")} costs 30 instead of 5.`] },
  };
  const TREE = { k: "in", or: [{ k: "door" }, { k: "key", or: [{ k: "pot" }, { k: "neighbour" }] }, { k: "bed", and: [{ k: "ladder" }, { k: "window" }] }] };
  const N = { in: { n: ["inside", "account"], pic: ["house", "idcard"] }, key: { n: ["spare key", "reset link"], pic: ["key", "letter"] }, bed: { n: ["bedroom", "support"], pic: ["bed", "person"] } };
  // the whole way that a leaf belongs to, for the sentences: its name, how you get in there, and the name in the code
  const WAY = { door: ["the front door", "through the front door", "password"], pot: ["the key under the flowerpot", "with the key under the flowerpot", "guess it"], neighbour: ["the neighbour's key", "with the neighbour's key", "old link"], ladder: ["the bedroom window", "through the bedroom window", "support"] };
  const AT = { in: [160, 26], door: [36, 124], key: [136, 124], bed: [272, 124], pot: [100, 216], neighbour: [172, 216], ladder: [240, 216], window: [308, 216] };
  const cheapest = (node, now, seen) => {
    const kids = node.or || node.and; if (!kids) { const r = [node.k in now ? now[node.k] : L[node.k].m, [node.k]]; if (seen) seen(node, r); return r; }
    const all = kids.map(kid => cheapest(kid, now, seen)), r = node.or ? all.reduce((a, b) => b[0] < a[0] ? b : a) : [all.reduce((n, a) => n + a[0], 0), all.flatMap(a => a[1])]; if (seen) seen(node, r); return r; };
  const src = ({ fixed }) => `GONE = float("inf")  # nobody gets through
TREE = ("or", "account", [
    ("leaf", "password", 20),
    ("or", "reset link", [
        ("leaf", "guess it", 1),
        ("leaf", "old link", 12)]),
    ("and", "support", [
        ("leaf", "birthday", 3),
        ("leaf", "call", 5)])])
REPAIRS = [${fixed.map(k => `("${L[k].n[1]}", ${L[k].fix === GONE ? "GONE" : L[k].fix})`).join(",\n           ")}]

def cheapest(node, now):
    kind, name, rest = node
    if kind == "leaf":
        return now.get(name, rest), [name]
    kids = [cheapest(kid, now) for kid in rest]
    if kind == "or":  # one of them is enough
        return min(kids, key=lambda kid: kid[0])
    total = sum(cost for cost, _ in kids)  # needs all
    return total, [n for _, names in kids for n in names]

def report(tree, repairs):
    now, log = {}, [cheapest(tree, {})]
    for name, cost in repairs:
        now[name] = cost
        log.append(cheapest(tree, now))
    return log`;
  // the controls give the repairs in a fixed order; "order" remembers in which order they were chosen
  const tidy = n => { n.order = n.order.filter(k => n.fixed.includes(k)).concat(n.fixed.filter(k => !n.order.includes(k))); n.fixed = n.order.slice(); return n; };
  const I = (...k) => ({ fixed: k, order: k.slice() }), last = x => x.result[x.result.length - 1][0];

  PLAY({
    id: "sec.threatmodel",
    name: { e: "Locked out! How fast are you in without your key?", c: "An attack tree: the cheapest way in decides" },
    story: { e: "Your front door has fallen shut, and the key is inside. Whatever gets you in now can get a burglar in too.", c: "A team has drawn every way to take over an account, and what each one costs an attacker, in hours of work." },
    task: { e: "Find the quickest way in. Then press a weak spot to repair it, and see if that helps.", c: "Find the cheapest way in. Then press a leaf to repair it, and see if the cost goes up." },
    press: { e: "Press a weak spot to repair it. Press it again to undo the repair.", c: "Press a leaf to repair it. Press it again to undo the repair." },
    watch: { e: "Which way is the quickest after each repair, and has it got any longer?", c: "Which way is the cheapest after each repair, and has its cost gone up?" },
    got: { e: "Whoever wants to get in usually takes the quickest way, so a repair anywhere else changes nothing for now. And after a good repair, another way can be the quickest. That's why you walk round the house again each time.", c: "An attacker usually takes the cheapest way, so a repair anywhere else changes nothing for now. And after a good repair, another way can be the cheapest. That's why you work out the tree again each time." },
    quiz: { q: { e: "Three ways into a house take 10, 20 and 60 minutes. You choose one and make it an hour longer. If you choose well, how long does the quickest way take then?", c: "Three attacks cost 10, 20 and 60 hours. You choose one and add 60 hours to it. If you choose well, what does the cheapest one cost then?" },
      opts: [{ e: "20 minutes", c: "20 hours" }, { e: "60 minutes", c: "60 hours" }, { e: "70 minutes", c: "70 hours" }], a: 0,
      why: { e: "The best you can do is repair the 10-minute way, which then takes 70. But nobody has to take it: the next one still takes only 20. One repair gets you as far as the second-weakest spot, and no further.", c: "The best you can do is repair the attack that costs 10, which then costs 70. But the attacker switches to the next one, and that still costs 20. One repair gets you as far as the second-cheapest way, and no further." } },
    start: I("door"),
    inputs: [{ k: "fixed", n: { e: "Repaired", c: "REPAIRS" }, t: "many", opts: ORDER.map(k => [k, { e: L[k].n[0], c: L[k].n[1] }]) }],
    fix: tidy,
    tries: [
      { n: { e: "Only the flowerpot", c: "Only guess it" }, inp: I("pot") },
      { n: { e: "Door, neighbour and window", c: "password, old link and call" }, inp: I("door", "neighbour", "window") },
      { n: { e: "Repair everything", c: "Repair everything" }, inp: I("pot", "ladder", "neighbour", "door", "window") },
    ],
    random(r) { const a = ORDER.slice(), k = []; for (let n = 2 + Math.floor(r() * 3); n; n--) k.push(a.splice(Math.floor(r() * a.length), 1)[0]); return I(...k); },
    hint: { e: "Switch repairs on and off. They're done in the order in which you choose them.", c: "Switch repairs on and off. They're in REPAIRS in the order in which you choose them." },
    code: src,
    run({ fixed }, add) {
      const o = src({ fixed }).split("\n").findIndex(l => l.startsWith("def cheapest")) + 1, at = (...l) => l.map(x => x + o), n = fixed.length, s = { at: "in", val: {}, path: [], log: [], now: {} }, log = [];
      add(at(11, 1, 2, 4), s, "You walk round the house. There are three ways in, and you want the quickest one. A burglar would look at it just as you do.", `At the top is what the attacker wants: the account. Below it are three ways to get it, and ${c("cheapest")} looks for the one with the least work.`);
      const first = cheapest(TREE, {}, (node, [m, names]) => {
        s.at = node.k; s.val[node.k] = m;
        if (node.k in L) add(at(1, 2, 3), s, ...L[node.k].see);
        else if (node.k === "key") add(at(5, 6), s, "One key is enough, so you take the one under the flowerpot: 1 minute. You don't even have to ring the neighbour's bell.", `${c("reset link")} is an ${c("or")}: one of the two is enough. So ${c("min")} takes the cheaper one, and the reset link costs 1.`);
        else if (node.k === "bed") add(at(5, 7, 8), s, "You need both, one after the other: 3 + 5 = 8 minutes. The ladder alone opens nothing, and without it you don't get up to the window.", `${c("support")} is an ${c("and")}: every step is needed, so ${c("sum")} adds them up: 3 + 5 = 8.`,
          { q: { e: "The ladder takes 3 minutes, the window 5. How long does the way through the bedroom take?", c: `${c("birthday")} costs 3, ${c("call")} costs 5. What does ${c("support")} cost?` }, opts: [{ e: "3 minutes, the quicker one counts", c: "3, the cheaper one counts" }, { e: "5 minutes, the longer one counts", c: "5, the more expensive one counts" }, { e: "8 minutes, you need both", c: "8, both are needed" }], a: 2, why: { e: "With the keys, one was enough. Here one is no use without the other, so the minutes add up.", c: `In an ${c("or")}, one child is enough. In an ${c("and")}, one is no use without the other, so the costs add up.` } });
        else { s.at = null; s.path = names; s.log.push({ k: "", m }); add(at(5, 6), s, `20, 1 or 8 minutes: one way is enough, so you lift the flowerpot. After 1 minute you're inside, and a burglar would be too.${n ? "" : " Now you: press a weak spot to repair it."}`, `${c("account")} is an ${c("or")} too: 20, 1 or 8. ${c("min")} takes the 1: the attacker guesses the reset link and never tries a password.${n ? "" : " Now you: press a leaf to repair it."}`,
          n ? null : { q: { e: "You have time for one repair. Where does it help?", c: "You have time for one repair. Where does it help?" }, opts: [{ e: "At the front door, the main way in", c: "At the password, the main way in" }, { e: "At the flowerpot", c: "At the reset link that can be guessed" }, { e: "At the bedroom window", c: "At the call to support" }], a: 1, why: { e: "As long as the key lies there, nobody needs another way. Every other repair changes nothing for now.", c: "As long as the link can be guessed, nobody needs another way. Every other repair changes nothing for now." } }); }
      });
      log.push([first[0], first[1].map(k => L[k].n[1])]);
      let was = first[0], way = first[1], asked = false;
      for (const [i, k] of fixed.entries()) {
        const X = L[k], gone = x => x in s.now && s.now[x] === GONE; s.now[k] = X.fix;
        const [m, names] = cheapest(TREE, s.now, (node, [v]) => { s.val[node.k] = v; }), W = WAY[names[0]], w = c(W[2]), same = names[0] === way[0]; let e, d, q = null;
        s.at = k; s.path = names; s.log.push({ k, m, was });
        // what the repair does to its own way ...
        if (k === "pot" || k === "neighbour") [e, d] = gone("pot") && gone("neighbour") ? ["That was the last key outside, so this way is closed.", `${k === "pot" ? "Old links don't work either" : "Nobody can guess a link either"}, so ${c("reset link")} is ${c("GONE")}.`] : ["", ""];
        else if (k === "ladder") [e, d] = ["Without it, nobody gets up to the window, so this whole way is closed.", `${c("support")} needs both steps, so this whole way is ${c("GONE")}.`];
        else if (k === "window" && !gone("ladder") && !same) [e, d] = ["With the ladder, this way takes 33 minutes.", `With the birthday, ${c("support")} costs 33.`];
        else [e, d] = ["", ""];
        // ... and to the quickest way of all
        const still = [`you're still in after ${mins(m)}`, `${c("log")} gets the same ${m} again`], ask = i === n - 1 && !e && m === was && names.some(x => !(x in s.now)) ? " Where would a repair help?" : "";
        const [e2, d2] = m !== was
          ? same ? k === "door" ? [`All the other ways are closed, so this repair helps at once: the quickest way takes ${mins(m)} now.`, `Everything else is ${c("GONE")}, so this repair helps at once: the cheapest way costs ${m} now.`]
            : [`With the ladder, this way takes ${m} now instead of ${was}, and it's still the quickest one.`, `With the birthday, ${c("support")} costs ${m} now instead of ${was}, and it's still the cheapest way.`]
          : k === "pot" && !gone("neighbour") ? names[0] === "neighbour" ? [`But the neighbour still has one, and that's the quickest way now: ${mins(m)} instead of ${was}.`, `But an old link still works, and that's the cheapest way now: ${m} instead of ${was}.`]
            : [`The neighbour still has one, but ${W[0]} is quicker now: ${mins(m)} instead of ${was}.`, `An old link still works, but ${w} is the cheapest way now: ${m} instead of ${was}.`]
          : [`Now ${W[0]} is the quickest way: ${mins(m)} instead of ${was}.`, `Now ${w} is the cheapest way: ${m} instead of ${was}.`]
          : k === "neighbour" ? !gone("pot") ? [`But the other one still lies under the flowerpot, so ${still[0]}.`, `But a new link can still be guessed, so ${still[1]}.`] : [`But ${W[0]} was quicker anyway, so ${still[0]}.`, `But ${w} was cheaper anyway, so ${still[1]}.`]
          : k === "window" && gone("ladder") ? [`But without the ladder, nobody got up there anyway, so ${still[0]}, ${W[1]}.`, `But without the birthday, ${c("support")} was ${c("GONE")} already, so ${still[1]}, for ${w}.`]
          : [`But the quickest way doesn't ${k === "ladder" ? "need the ladder" : "go through it"}, so ${still[0]}, ${W[1]}.`, `But the cheapest way doesn't need ${k === "ladder" ? "the birthday" : "it"}, so ${still[1]}, for ${w}.`];
        if (i < 3) {
          if (k === "ladder") q = { q: { e: `${X.did[0]} The window still opens after ${mins(s.now.window || 5)}. How long does the way through the bedroom take now?`, c: `${X.did[1]} ${c("call")} still costs ${s.now.window || 5}. What does ${c("support")} cost now?` }, opts: [{ e: `${s.now.window || 5} minutes, only the window is left`, c: `${s.now.window || 5}, only the call is left` }, { e: "Nobody gets in this way any more", c: "Nobody gets through this way any more" }], a: 1, why: { e: "This way needs both. Take one of them away, and the other one is no use.", c: `An ${c("and")} needs all its steps. Take one of them away, and the others are no use.` } };
          else if (m === was) { if (!asked) q = { q: { e: `${X.did[0]} How long does the quickest way in take now?`, c: `${X.did[1]} What does the cheapest way cost now?` }, opts: [{ e: `Still ${mins(m)}`, c: `Still ${m}` }, k === "door" ? { e: "45 minutes, the house is safe now", c: "45, the account is safe now" } : { e: "Longer than before, that was a good repair", c: "More than before, that was a good repair" }], a: 0, why: { e: `It ${k === "door" ? "is a good lock" : "may be a good repair"}. But nobody has to go that way: ${W[0]} still takes ${mins(m)}.`, c: `It may be a good repair. But no attacker has to go that way: ${w} still costs ${m}.` } }; asked = true; }
          else if (!same) { const tops = [[s.val.pot < s.val.neighbour ? "pot" : "neighbour", s.val.key], ["ladder", s.val.bed], ["door", s.val.door]].filter(t => t[1] < GONE), a = tops.findIndex(t => t[0] === names[0]); if (tops.length > 1) q = { q: { e: `${X.did[0]} Which way is the quickest now?`, c: `${X.did[1]} Which way is the cheapest now?` }, opts: tops.map(t => ({ e: WAY[t[0]][0][0].toUpperCase() + WAY[t[0]][0].slice(1), c: WAY[t[0]][2] })), a, why: { e: `One way is enough, so compare the ways that are left: ${tops.map(t => `${WAY[t[0]][0]} takes ${t[1]}`).join(", ")}.`, c: `One way is enough, so compare the ways that are left: ${tops.map(t => `${c(WAY[t[0]][2])} costs ${t[1]}`).join(", ")}.` } }; }
        }
        add(at(12, 13, 14), s, [X.did[0], e, e2 + ask].filter(Boolean).join(" "), [X.did[1], d, d2 + ask].filter(Boolean).join(" "), q);
        log.push([m, names.map(x => L[x].n[1])]); was = m; way = names;
      }
      return log;
    },
    draw(s, { code: C }) {
      const v = C ? 1 : 0, amount = m => m === GONE ? C ? "GONE" : "closed" : `${m} ${C ? "h" : "min"}`, on = k => s.path.includes(k) || s.path.length && (k === "in" || k === "key" && s.path.some(x => x === "pot" || x === "neighbour") || k === "bed" && s.path.includes("ladder"));
      const cls = k => on(k) || !s.path.length && s.at === k ? "on" : s.val[k] === GONE ? "dim" : s.val[k] !== undefined ? "seen" : "";
      const node = (k, more) => ({ k, x: AT[k][0], y: AT[k][1], pw: 44, pic: (L[k] || N[k]).pic[v], v: (L[k] || N[k]).n[v], sub: s.val[k] === undefined ? "" : s.val[k] === GONE && L[k] && !C ? L[k].gone : amount(s.val[k]), cls: cls(k), ...more });
      const gate = (k, w) => ({ k: "g-" + k, x: AT[k][0], y: AT[k][1] + 37, r: 15, v: w, cls: on(k) ? "on" : "" });
      const nodes = [node("in", { lab: "right" }), gate("in", "or"), node("key", { lab: "right" }), gate("key", "or"), node("bed", { lab: "right" }), gate("bed", "and"), ...ORDER.map(k => node(k, { tap: k, lbl: `${k in s.now ? "Undo the repair" : "Repair"}: ${L[k].n[v]}` }))];
      for (const k of ORDER) if (k in s.now) nodes.push({ k: "fix-" + k, x: AT[k][0] + 22, y: AT[k][1] - 20, pw: 22, pic: "tool", v: "" });
      const edge = (a, b) => ({ a: "g-" + a, b, cls: on(b) ? "on" : s.val[b] === GONE ? "dim" : "" });
      return [
        { t: "graph", k: "tree", can: C ? "Press a leaf to repair it" : "Press a weak spot to repair it", h: 274, mw: 480, alt: C ? "The attack tree" : "The ways into the house", nodes, edges: [edge("in", "door"), edge("in", "key"), edge("in", "bed"), edge("key", "pot"), edge("key", "neighbour"), edge("bed", "ladder"), edge("bed", "window")] },
        { t: "cells", k: "log", cap: C ? "log: the cheapest way after each repair" : "The quickest way in, after each repair", items: s.log.length ? s.log.map((x, i) => ({ k: "l" + i, v: amount(x.m), sub: x.k ? L[x.k].n[v] : "at first", cls: x.k ? x.m > x.was ? "ok" : "bad" : "" })) : [{ k: "l0", v: "?", sub: "at first" }] },
      ];
    },
    tap(k, s, inp) { inp.fixed = inp.fixed.includes(k) ? inp.fixed.filter(x => x !== k) : inp.fixed.concat(k); return { inp: tidy(inp) }; },
    goals: [
      { n: { e: "Make three repairs, and still be in after 1 minute", c: "Make three repairs, and still leave an attack that costs 1 hour" }, ok: x => x.end && x.inp.fixed.length >= 3 && last(x) === 1, by: { inp: I("door", "neighbour", "ladder") } },
      { n: { e: "Make the quickest way take 20 minutes or more, with only three repairs", c: "Make the cheapest way cost 20 or more, with only three repairs" }, ok: x => x.end && x.inp.fixed.length <= 3 && last(x) >= 20, by: { inp: I("pot", "neighbour", "window") } },
      { n: { e: "Make the quickest way take 45 minutes, with only four repairs", c: "Make the cheapest way cost 45, with only four repairs" }, ok: x => x.end && x.inp.fixed.length <= 4 && last(x) >= 45, by: { inp: I("door", "pot", "neighbour", "ladder") } },
    ],
    think: ["Start with what the attacker wants, and write down <b>every</b> way that leads there. Only then ask which one is the easiest.", "Look at how the steps belong together. If one of several is enough, you have to repair them all. If all of them are needed, one good repair closes the way.", "After each repair, work it out again. If the easiest way hasn't got any harder, the repair hasn't helped yet, however good it is.", "You don't have to close every way. You may also leave one open on purpose, as long as somebody decides that and writes it down."],
    life: ["The police often advise people to lock away ladders and tools, because burglars use what they find in the garden.", "The thickest bike lock is no use on a thin wooden fence. A thief looks at the fence first.", "Many attackers don't try passwords at all. They press \"Forgot password?\", or they call the support team and say that they're the customer."],
    map: [["Getting into the house", "What the attacker wants: the root of the attack tree"], ["A weak spot, such as the flowerpot", "A leaf: <code>(\"leaf\", name, cost)</code>"], ["Flowerpot or neighbour: one is enough", "An <code>or</code> node, so <code>min</code>"], ["Ladder and window: you need both", "An <code>and</code> node, so <code>sum</code>"], ["Minutes", "The attacker's hours of work: <code>cost</code>"], ["A repair", "A mitigation: the leaf costs more, or it's <code>GONE</code>"], ["Walking round the house again", "The last of the four questions: did we do a good job?"]],
    limit: "The minutes and hours are invented. Real teams often can't do better than low, medium and high, and few repairs close a way for good. The tree knows only the ways that somebody thought of: nobody has drawn the cat flap here, and a list such as STRIDE helps you to find what is missing. Time isn't everything either, because a burglar also fears noise and light. And every repair has its price: the next time you lock yourself out, you're the one who has to wait.",
    py: () => "report(TREE, REPAIRS)",
  });
})();
// ==== sec.owasp ====
// Broken access control (IDOR): the desk checks that your card is real, but not that the phone is yours, so the part shows what every number brings you under three rules and with two kinds of numbers.
(() => {
  const c = t => `<code>${t}</code>`, OWNER = c('order["owner"]'), ALL = [11, 12, 13, 14, 15, 16], ME = 12, HERS = 14, OTHERS = ALL.filter(n => n !== ME);
  // what is in the pockets (13 and 16 are empty). In the code view, an order holds an address instead of a phone
  const WHO = { 11: "Pip", 12: "you", 14: "Nele", 15: "Zola" }, TO = { 11: "5 Lake Street", 12: "2 Hill Road", 14: "7 Mill Lane", 15: "1 Park Row" }, USERS = ["you", "Pip", "Nele", "Zola"];
  const IDS = { 11: "w2hd", 12: "k7qp", 14: "m3xt", 15: "r9fb" }, GUESS = ["abcd", "1234", "zzzz", "a1b2", "qwer", "xy99", "7777", "ohno"];
  const known = (n, inp) => inp.ids === "row" || n === ME || n === HERS, idOf = (n, inp, s) => inp.ids === "row" ? n : known(n, inp) ? IDS[n] : GUESS[s.tries++ % GUESS.length], lit = id => typeof id === "string" ? `"${id}"` : String(id);
  // the program that the code view shows, and the lines that it runs (counted from the def line)
  const get = (user, id, { rule, ids }) => {
    if (!USERS.includes(user)) return { r: [401, "log in first"], l: [1, 2] };
    const n = ids === "row" ? id : +Object.keys(IDS).find(k => IDS[k] === id), who = WHO[n]; if (!who) return { r: [404, "not found"], l: [1, 3, 4, 5] };
    if (who !== user && rule === "tell") return { r: [403, "not yours"], l: [1, 3, 4, 6, 7] };
    if (who !== user && rule === "hide") return { r: [404, "not found"], l: [1, 3, 4, 5] };
    return { r: [200, TO[n]], l: rule === "card" ? [1, 3, 4, 7] : rule === "tell" ? [1, 3, 4, 6, 8] : [1, 3, 4, 6] };
  };
  const src = ({ rule, ids }) => `USERS = {"you", "Pip", "Nele", "Zola"}
ORDERS = {${ids === "row" ? "" : "  # random ids"}
${Object.keys(WHO).map(n => `    ${ids === "row" ? n : `"${IDS[n]}"`}: {"owner": "${WHO[n]}", "to": "${TO[n]}"}`).join(",\n")}}

def get_order(user, order_id):
    if user not in USERS:
        return 401, "log in first"
    order = ORDERS.get(order_id)
    if order is None${rule === "hide" ? ' or order["owner"] != user' : ""}:
        return 404, "not found"
${rule === "card" ? "    # whose order is it? nobody asks\n" : rule === "tell" ? '    if order["owner"] != user:\n        return 403, "not yours"\n' : ""}    return 200, order["to"]`;
  const HEAD = 8, at = l => l.map(x => x + HEAD);
  const script = ({ ids }) => ids === "row" ? [[null, HERS], ["you", ME], ["you", HERS], ["you", 13]] : [[null, HERS], ["you", ME], ["you", 13]];
  // one request: what comes back, and what you know about this pocket afterwards
  const ask = (s, user, n, inp) => {
    const sure = user && known(n, inp), id = idOf(n, inp, s), { r, l } = get(user, id, inp), who = WHO[n]; s.out.push(r); s.at = n; s.id = id; s.who = user ? "you" : "visitor"; s.msg = null;
    s.ask = { one: !!user, two: !user ? null : sure && !!who, own: !user || inp.rule === "card" || !sure || !who ? null : who === user };
    s.log.push({ k: s.n++, id, user, r, n });
    if (user) s.known[n] = r[0] === 200 ? n === ME ? "mine" : "got" : r[0] === 403 ? "used" : inp.rule === "hide" || !sure ? "no" : "empty";
    if (user && r[0] === 200 && n !== ME && !s.got.includes(n)) s.got.push(n);
    return { id, r, l, who, sure };
  };
  const back = (s, r, n) => { s.msg = { k: "b" + s.n++, a: "desk", b: s.who, st: r[0], n }; };
  const NO = "Nothing here for you", NOT = "That one isn't yours", list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

  // the learner presses a pocket: one step
  function press(s, n, add, inp) {
    const { id, r, l, who, sure } = ask(s, "you", n, inp), { rule } = inp, call = c(`get_order("you", ${lit(id)})`); back(s, r, n);
    if (!sure) return add(at(l), s, `You don't know the code of this pocket, so you make one up: ${id}. "${NO}." There is no such code, so you've learned nothing.`, `You don't know this id, so you make one up: ${call}. No order has it, so you get 404 and learn nothing.`);
    if (n === ME) return add(at(l), s, rule === "card" ? `You say ${id} and get your own phone. Tilda didn't check whose it is, she only saw a real card.` : `You say ${id}. The list says that it's yours, and so does your card. Here's your phone.`,
      rule === "card" ? `${call} gives 200: it's your own order. But ${OWNER} was never read.` : `${OWNER} is "you", the same as ${c("user")}. So ${call} gives 200.`);
    if (who) return add(at(l), s, rule === "card" ? `You say ${id} and get ${who}'s phone. The card is real and the pocket is full, and Tilda asks nothing else.` : rule === "tell" ? `You say ${id}. The list says ${who}, so Tilda says: "${NOT}." You don't get the phone, but now you know that there is one.` : `You say ${id}. The list says ${who}, but Tilda only says: "${NO}." She'd say the same for an empty pocket.`,
      rule === "card" ? `${call} gives 200. Now you know where ${who} lives, because nothing compares ${OWNER} with ${c("user")}.` : rule === "tell" ? `${OWNER} is "${who}", not "you", so you get 403. You can't read the order, but now you know that it exists.` : `${OWNER} is "${who}", not "you", so you get 404. An order that doesn't exist gives the same.`);
    add(at(l), s, `You say ${id}. "${NO}." ${rule === "hide" ? "Is the pocket empty, or is it somebody else's? You can't tell." : rule === "tell" ? "For somebody else's phone she'd say something else, so you know that this pocket is empty." : "Every phone gets handed out, so this can only mean that the pocket is empty."}`,
      `${call} gives 404. ${rule === "hide" ? "Is there no such order, or is it somebody else's? You can't tell." : rule === "tell" ? "Somebody else's order would give 403, so you know that this one doesn't exist." : "Every order that exists gives 200, so you know that this one doesn't."}`);
  }
  // the learner tries all of them at once: one step
  function every(s, add, inp) {
    const lines = []; for (const n of ALL) lines.push(...at(ask(s, "you", n, inp).l)); const { rule, ids } = inp, row = ids === "row"; s.at = null; s.ask = null; s.msg = null; s.all = true;
    const used = list(OTHERS.filter(n => WHO[n])), free = list(OTHERS.filter(n => !WHO[n])), names = list(OTHERS.filter(n => WHO[n]).map(n => WHO[n]));
    add(lines, s, row ? `You say every number from 11 to 16. ${rule === "card" ? `You get your own phone, and those of ${names} as well. One question is missing, and no phone is safe.` : rule === "tell" ? `You get only your own phone. But now you know that ${used} are in use, and that ${free} are empty.` : "You get only your own phone, and five times the same answer. You've learned nothing about the other pockets."}`
        : `For four pockets you have to guess, and that gets you nothing. ${rule === "card" ? "But the code from Nele's bag works, and you get her phone." : rule === "tell" ? `With the code from Nele's bag you hear: "${NOT}." So you only get your own phone.` : "With the code from Nele's bag you hear the same as for a wrong code. So you only get your own phone."}`,
      row ? `You ask for 11 to 16. ${rule === "card" ? `200 for your own order, and 200 for those of ${names} as well. A small program could go through a million numbers like this.` : rule === "tell" ? `200 for your own order, 403 for ${used}, 404 for ${free}. You can't read the others, but now you know which of them exist.` : "200 for your own order, and 404 for the other five. You can't read those, and you can't tell which of them exist."}`
        : `Four made-up ids give 404. ${rule === "card" ? "But the id from the chat works: 200, and you know where Nele lives." : rule === "tell" ? "The id from the chat gives 403: that order exists, but it isn't yours." : "The id from the chat gives 404 too. Only your own order comes back."}`);
  }
  const opt = (...L) => L.map(([e, x]) => ({ e, c: x === undefined ? e : x }));

  PLAY({
    id: "sec.owasp",
    name: ({ ids }) => ({ e: ids === "code" ? "A code hangs on Nele's bag. Who can get her phone?" : "You say 14, but that isn't your number. What now?", c: "You're logged in. But is it your order?" }),
    story: ({ ids }) => ({ e: `At school, all phones hang in pockets on a wall. After school you show Tilda your pupil card and say your ${ids === "row" ? "number" : "code"}.`, c: `A web shop. The address /api/orders/${ids === "row" ? 12 : "k7qp"} shows your order, and everybody can type another ${ids === "row" ? "number" : "id"} into the address bar.` }),
    task: { e: "See what you get for a pocket that isn't yours. Then press others, and give Tilda new rules.", c: "See what you get for an order that isn't yours. Then ask for others, and change the checks." },
    press: ({ rule }) => ({ e: `Press a pocket to ask for it. Press question 3 to ${rule === "card" ? "make Tilda ask it" : "take it away, or the last line to change her answer"}.`, c: `Press an order to ask for it. Press check 3 to ${rule === "card" ? "add it" : "remove it, or the last line to change the answer"}.` }),
    watch: ({ rule }) => rule === "card" ? { e: "Which questions does Tilda ask before she hands out a phone, and which one does nobody ask?", c: "Which checks run before the order comes back, and which one is missing?" } : { e: "What does Tilda say when it isn't your phone, and does that tell you anything?", c: "What comes back when it isn't your order, and does that tell you anything?" },
    got: ({ rule, ids }) => rule === "card" ? ids === "row" ? { e: "The card says who you are, the number only says what you want. Nobody checked if the two belong together, so every pupil can get every phone. The list with the names was there all the time.", c: "The login says who you are, the number only says what you want. Nothing compared the owner with the user, so every user can read every order. This hole is called IDOR, a kind of broken access control." }
        : { e: "With codes, nobody can try one pocket after the other. But Tilda still doesn't ask whose phone it is. So whoever reads a code somewhere gets the phone.", c: "With random ids, nobody can count through the orders. But nothing compares the owner with the user. So whoever finds an id somewhere can read the order." }
      : rule === "tell" ? { e: "Tilda compares the card with the list, so you get only your own phone. But \"That one isn't yours\" gives something away: there is a phone in that pocket.", c: "The owner is compared with the user, so you get only your own order. But 403 gives something away: an order with this id exists." }
      : { e: "Tilda compares the card with the list. For everything else she always says the same, whether there is a phone or not. So you get your own phone and learn nothing about the others.", c: "The owner is compared with the user. Everything else gives the same 404, whether the order exists or not. So you get your own order and learn nothing about the others." },
    quiz: { q: { e: "A school uses long codes instead of the numbers 1, 2, 3, so nobody can guess them. Does somebody still have to look at the list of names?", c: "A shop uses long random ids instead of the numbers 1, 2, 3, so nobody can guess them. Does the server still have to check the owner?" },
      opts: opt(["No, because nobody can guess another code", "No, because nobody can guess another id"], ["Yes, because a code can be seen or passed on", "Yes, because an id can be seen or passed on"], ["No, it's enough if every card is checked", "No, it's enough if every user is logged in"]), a: 1,
      why: { e: "A code in a photo, in a chat or on a bag works for everybody who reads it. It's hard to guess, so it's a good extra. But only the list says whose phone it is.", c: "Ids turn up in links, screenshots, log files and browser histories. An id that is hard to guess is a good extra. But only the owner check says whose order it is." } },
    start: { rule: "card", ids: "row" },
    inputs: [
      { k: "rule", n: { e: "What Tilda asks", c: "If it isn't yours" }, t: "pick", opts: [["card", { e: "only for the card", c: "no check" }], ["tell", { e: "for the name too: \"Not yours\"", c: "403" }], ["hide", { e: "for the name too: \"Nothing here\"", c: "404" }]] },
      { k: "ids", n: { e: "On the pockets", c: "Ids of the orders" }, t: "pick", opts: [["row", { e: "numbers in a row", c: "numbers in a row" }], ["code", { e: "codes made up by chance", c: "random" }]] },
    ],
    keep: true,
    tries: [
      { n: { e: "Tilda looks at the list", c: "Check the owner: 403" }, inp: { rule: "tell", ids: "row" } },
      { n: { e: "She looks, and says less", c: "Check the owner: 404" }, inp: { rule: "hide", ids: "row" } },
      { n: { e: "Codes instead of numbers", c: "Random ids, no check" }, inp: { rule: "card", ids: "code" } },
    ],
    random: r => ({ rule: ["card", "tell", "hide"][Math.floor(r() * 3)], ids: r() < .5 ? "row" : "code" }),
    hint: { e: "A new rule starts a new day: the same people say the same things, and Tilda follows the new sheet.", c: "A new rule starts from the beginning: the same requests come in, and get_order answers them." },
    code: src,
    run(inp, add) {
      const { rule, ids } = inp, row = ids === "row", card = rule === "card", s = { at: null, id: null, who: "you", ask: null, msg: null, known: { [ME]: "own" }, got: [], out: [], log: [], n: 1, tries: 0, all: false };
      const me = row ? "12" : IDS[ME], her = row ? "14" : IDS[HERS];
      add(null, s, `In the morning, everybody put their phone into a pocket and their name on the list. ${row ? "Your number is 12." : `This time the pockets have codes, made up by chance. Yours is ${me}.`} Tilda hands the phones out again.`,
        `Every order has ${row ? "a number" : "a random id"} and an ${c("owner")}. ${c("user")} comes from the login. ${c("order_id")} comes from the address, and there everybody can type what they like.`);
      let a = ask(s, null, HERS, inp); back(s, a.r, HERS);
      add(at(a.l), s, `Somebody without a pupil card ${row ? "says 14" : `reads ${her} on Nele's bag and says it`}. Tilda sends them away: no card, no phone. That looks safe.`, `Somebody who isn't logged in asks for ${row ? "order 14" : `${c(her)}, an id from a chat`}. The first check stops them with 401. That looks safe.`);
      a = ask(s, "you", ME, inp); s.known[ME] = "own"; s.ask.own = null; s.msg = { k: "a" + s.n++, a: "you", b: "desk", id: a.id };
      add(at(a.l.slice(0, 2)), s, `Now you. You show your card and say ${me}. The card is real, and there's a phone in the pocket.`, `Now you: ${c(`get_order("you", ${lit(a.id)})`)}. You're logged in, and the order exists.`);
      s.known[ME] = "mine"; s.ask.own = card ? null : true; back(s, a.r, ME);
      add(at(a.l.slice(2)), s, card ? "So Tilda gives you the phone, and it's yours. Everything works, and nobody sees a mistake." : `Then Tilda looks at the list. Next to ${me} is your name, the same as on your card. So you get your phone.`, card ? "So your order comes back with 200. Everything works, and nobody sees a mistake." : `${OWNER} is "you", the same as ${c("user")}. So your order comes back with 200.`);
      if (row) {
        a = ask(s, "you", HERS, inp); const k14 = s.known[HERS]; s.known[HERS] = ""; s.got = []; s.ask.own = null; s.msg = { k: "a" + s.n++, a: "you", b: "desk", id: a.id };
        add(at(a.l.slice(0, 2)), s, "The next day you're in a hurry, and you say 14 instead of 12. Your card is real, and there's a phone in this pocket too.", `Now you change 12 to 14 in the address: ${c('get_order("you", 14)')}. You're logged in, and this order exists too.`);
        s.known[HERS] = k14; if (card) s.got = [HERS]; else s.ask.own = false; back(s, a.r, HERS);
        add(at(a.l.slice(2)), s, card ? "So Tilda gives you a phone, but it's Nele's. She asked everything that's on her sheet. Nobody asked whose phone it is." : rule === "tell" ? `Then Tilda looks at the list. Next to 14 is Nele's name, and that isn't the name on your card. "${NOT}," she says.` : `Then Tilda looks at the list. Next to 14 is Nele's name, but she doesn't tell you that. She only says: "${NO}."`,
          card ? `So the order comes back with 200, and you can read where Nele lives. No line compares ${OWNER} with ${c("user")}.` : rule === "tell" ? `${OWNER} is "Nele", and ${c("user")} is "you". So you get 403: "not yours".` : `${OWNER} is "Nele", and ${c("user")} is "you". So you get 404, as if there were no order 14.`,
          card ? { q: { e: "Your card is real, but 14 isn't your number. What do you get?", c: "You're logged in, but order 14 isn't yours. What comes back?" }, opts: opt(["Nothing, because 14 isn't yours", "Nothing, because it isn't your order"], ["Your own phone, because your name is on the card", "Your own order, because you're logged in as you"], ["The phone in pocket 14", "Order 14"]), a: 2, why: { e: "Tilda does what is on her sheet: look at the card, then look into the pocket. It doesn't say that she has to find out whose phone it is.", c: "The program does what it says: is somebody logged in, and does the order exist? It never asks whose order it is." } }
            : rule === "hide" ? { q: { e: "The list says that 14 is Nele's. What does Tilda tell you?", c: 'The owner of order 14 is "Nele". What comes back?' }, opts: opt(["\"That's Nele's phone\"", '200 and only the name "Nele"'], [`"${NOT}"`, '403, "not yours"'], [`"${NO}"`, '404, "not found"']), a: 2, why: { e: "Every other answer would tell you that there's a phone in this pocket.", c: "Every other answer would tell you that this order exists." } } : null);
        a = ask(s, "you", 13, inp); back(s, a.r, 13);
        add(at(a.l), s, card ? `You give it back and say 13. This pocket is empty: "${NO}." With a real card, you get nothing only if the pocket is empty.` : rule === "tell" ? `You say 13. This pocket is empty: "${NO}." That's another answer than before, so you can tell the two pockets apart.` : `You say 13. This pocket is empty, and you hear the same as before: "${NO}." So you can't tell 13 and 14 apart.`,
          card ? "You ask for order 13. It doesn't exist, so you get 404. Once you're logged in, that's the only error you can get." : rule === "tell" ? "You ask for order 13. It doesn't exist, so you get 404. That's another answer than 403, so you can tell which orders exist." : "You ask for order 13. It doesn't exist, so you get 404, the same as before. So you can't tell 13 and 14 apart.",
          rule === "tell" ? { q: { e: `"${NOT}." What do you know about pocket 14 now?`, c: 'You got 403, "not yours". What do you know about order 14 now?' }, opts: opt(["Nothing at all"], ["There's a phone in it", "It exists"], ["It's empty", "It doesn't exist"]), a: 1, why: { e: "For an empty pocket, Tilda says something else. So this answer tells you that somebody's phone is in there.", c: "A number without an order gets 404. So this answer tells you that somebody has an order 14." } }
            : rule === "hide" ? { q: { e: "Now you say 13, and this pocket really is empty. What does Tilda say?", c: "Now you ask for order 13, which really doesn't exist. What comes back?" }, opts: opt(["\"That pocket is empty\"", '404, "no such order"'], [`"${NO}", as before`, '404, "not found", as before']), a: 1, why: { e: "The answer gives nothing away only if it's the same for both pockets.", c: "The answer gives nothing away only if it's the same for both orders, down to the last word." } } : null);
        s.at = null; s.ask = null; s.msg = null;
        add(null, s, card ? "The card says who you are, and the number says what you want. Only the list says whose phone it is, and nobody looks at it. Now you: say other numbers, or press question 3." : rule === "tell" ? "You get only your own phone. But with each number you find out if the pocket is in use. Now you: press the last line to change that." : "You get only your own phone, and you don't even learn which pockets are in use. Now you: try to find out more.",
          card ? `${c("user")} is who you are, and ${c("order_id")} is what you want. Only ${c("owner")} says whose order it is, and nobody reads it. Now you: ask for other orders, or press the missing check.` : rule === "tell" ? "You get only your own order. But with each number you find out if the order exists. Now you: press the last line to change that." : "You get only your own order, and you don't even learn which orders exist. Now you: try to find out more.",
          card ? { q: { e: "Which question would have saved Nele's phone?", c: "Which check would have protected Nele's address?" }, opts: opt(["Is this card real?", "Is somebody logged in?"], ["Whose phone is in this pocket?", "Whose order is it?"], ["Is there a phone in this pocket?", "Does this order exist?"]), a: 1, why: { e: "Your card was real, and the pocket was full. Nobody compared the name on the card with the name on the list.", c: "You were logged in, and the order exists. Nothing compared the owner with the user." } }
            : rule === "tell" ? { q: { e: "What should Tilda say, so that nobody can tell which pockets are in use?", c: "What should come back, so that nobody can tell which orders exist?" }, opts: opt([`"${NO}", every time`, "404 every time"], ["\"That one is Nele's\"", "403 with the owner's name"], ["\"Show me your card again\"", "401 every time"]), a: 0, why: { e: "If she always says the same, the answer gives nothing away.", c: "If both cases give the same, the answer gives nothing away. 401 would be wrong here, because you are logged in." } } : null);
      } else {
        a = ask(s, "you", 13, inp); back(s, a.r, 13);
        add(at(a.l), s, `You'd like to try the pocket next to yours, but you don't know its code. So you make one up: ${a.id}. "${NO}." There is no such code.`, `You'd like to read the next order, but you don't know its id. So you make one up: ${c(`get_order("you", ${lit(a.id)})`)}. No order has it: 404.`,
          { q: { e: "Can you find the code of the next pocket by trying?", c: "Can you find the id of the next order by trying?" }, opts: opt(["Yes, it's one more than yours"], ["Hardly, any code could be next", "Hardly, any id could be next"]), a: 1, why: { e: "After 12 comes 13. But after k7qp comes nothing in particular, because chance has made up every code.", c: "After 12 comes 13. But after k7qp comes nothing in particular, because every id is random." } });
        s.at = null; s.ask = null; s.msg = null;
        add(null, s, `Now nobody can try one pocket after the other. ${card ? "But one code isn't secret, because it hangs on Nele's bag. Now you: press her pocket." : "And Tilda looks at the list as well. Now you: does the code on Nele's bag help you?"}`, `Now nobody can count through the orders. ${card ? "But one id isn't secret, because Nele sent her link to a chat. Now you: ask for her order." : "And the owner is checked as well. Now you: does the id from the chat help you?"}`,
          { q: { e: "Somebody with a real pupil card reads the code on Nele's bag and says it. What does Tilda do?", c: "Somebody who is logged in finds Nele's id in a chat and asks for it. What comes back?" }, opts: card ? opt(["She hands over Nele's phone", "Nele's order"], ["She sees that it's the wrong person", "Nothing, because it isn't their order"]) : opt(["She hands over Nele's phone", "Nele's order"], ["She looks at the list and says no", "Nothing, because it isn't their order"]), a: card ? 0 : 1, why: card ? { e: "A code that's hard to guess can still be easy to read. And Tilda still doesn't ask whose phone it is.", c: "An id that's hard to guess can still be passed on. And nothing compares the owner with the user." } : { e: "The code only says which pocket it is. If it's your phone, that's in the list.", c: "The id only says which order it is. Whose order it is, the owner check decides." } });
      }
      return s.out;
    },
    acts: (s, { inp }) => [{ k: "all", n: inp.ids === "row" ? { e: "Say every number", c: "Ask for 11 to 16" } : { e: "Try every pocket", c: "Try all six orders" }, ic: "repeat" }],
    act: (s, k, add, inp) => k === "all" ? every(s, add, inp) : press(s, +k.slice(1), add, inp),
    tap: (k, s, inp) => { if (k === "own") inp.rule = inp.rule === "card" ? "tell" : "card"; else if (k === "say") inp.rule = inp.rule === "tell" ? "hide" : "tell"; else return { act: k }; return { inp }; },
    draw(s, { inp, code: C }) {
      const { rule, ids } = inp, card = rule === "card", Y = 58, y = 154, nm = n => ids === "row" ? String(n) : known(n, inp) ? IDS[n] : "????", A = s.ask, uses = A && !card && A.own !== null, m = s.msg, st = m && m.st;
      const word = { own: "yours", mine: "yours", used: C ? "exists" : "in use", empty: C ? "none" : "empty", no: "?" }, cls = { mine: "ok", got: "bad", used: "wait", empty: "dim", no: "seen" };
      const nodes = [
        s.who === "you" ? { k: "you", x: 38, y: Y, pic: C ? "laptop" : "person", v: "you", sub: C ? "logged in" : "pupil card", lab: "top", cls: A && A.one && !st ? "on" : "" } : { k: "visitor", x: 38, y: Y, pic: C ? "laptop" : "man", v: C ? "no login" : "visitor", sub: C ? "" : "no card", lab: "top", cls: "" },
        { k: "desk", x: 196, y: Y, pic: C ? "server" : "counter", v: C ? "get_order" : "Tilda", lab: "top", cls: s.at ? "on" : "" },
        { k: "list", x: 320, y: Y, pic: C ? "tag" : "checklist", v: C ? "owner" : "the list", sub: uses ? `${C ? "" : nm(s.at) + ": "}${WHO[s.at]}` : card ? C ? "never read" : "not used" : "", lab: "top", cls: uses ? "on" : card ? "dim" : "" },
        ...ALL.map((n, i) => { const k = s.known[n] || "", full = ["own", "mine", "got", "used"].includes(k); return { k: "p" + n, x: 30 + 60 * i, y, pw: 42, pic: full ? C ? "parcel" : "phone" : "box", v: nm(n), sub: k === "got" ? `${WHO[n]}'s` : word[k] || (ids === "code" && n === HERS ? C ? "in a chat" : "on her bag" : "?"), cls: s.at === n && s.who === "you" && !st ? "on" : cls[k] || "", tap: "p" + n, lbl: known(n, inp) ? `Ask for ${nm(n)}` : C ? `Make up an id for order ${i + 1} of 6` : `Make up a code for pocket ${i + 1} of 6` }; }),
      ];
      const edges = [{ a: s.who, b: "desk", cls: s.at ? "on" : "" }, { a: "desk", b: "list", cls: uses ? "on" : "dim" }]; if (s.at && s.who === "you" && known(s.at, inp)) edges.push({ a: "desk", b: "p" + s.at, k: "look", cls: "on" });
      const what = m && (st === undefined ? { v: C ? `${m.id}?` : `"${m.id}"`, cls: "" } : st === 200 ? { v: C ? TO[m.n] : m.n === ME ? "your phone" : `${WHO[m.n]}'s phone`, cls: m.n === ME ? "ok" : "bad" } : { v: C ? String(st) : st === 401 ? "no card" : st === 403 ? "not yours" : "nothing", cls: "" });
      const yes = v => v === null || v === undefined ? undefined : C ? v ? "True" : "False" : v ? "yes" : "no", mark = v => v === null || v === undefined ? "" : v ? "ok" : "bad";
      return [
        { t: "graph", k: "wall", can: C ? "Press an order to ask for it" : "Press a pocket to ask for it", h: 210, mw: 480, alt: C ? "You, get_order and six orders" : "You, Tilda and the six pockets", nodes, edges, msgs: m ? [{ k: m.k, a: m.a, b: m.b, stop: .5, ...what }] : [] },
        { t: "lines", k: "sheet", prose: !C, cap: C ? "The checks in get_order" : "Tilda's sheet: what she asks", items: [
          { k: "one", v: C ? "1  user in USERS" : "1. Is the card real?", sub: A ? yes(A.one) : undefined, cls: A ? mark(A.one) : "" },
          { k: "two", v: C ? "2  order_id in ORDERS" : "2. Is there a phone in the pocket?", sub: A ? yes(A.two) : undefined, cls: A ? mark(A.two) : "" },
          { k: "own", v: C ? '3  order["owner"] == user' : card ? "3. Whose phone is it?" : "3. Same name on card and list?", sub: card ? C ? "missing" : "nobody asks" : A ? yes(A.own) : undefined, cls: card ? "dim" : A ? mark(A.own) : "", tap: "own", lbl: card ? C ? "Add the owner check" : "Make Tilda ask whose phone it is" : C ? "Remove the owner check" : "Take question 3 away" },
          ...(card ? [] : [{ k: "say", v: C ? "   if not:" : "If not, she says:", sub: C ? rule === "tell" ? '403, "not yours"' : '404, "not found"' : `"${rule === "tell" ? NOT : NO}"`, tap: "say", lbl: C ? "Change the answer" : "Change what Tilda says" }]),
        ] },
        { t: "lines", k: "log", more: true, prose: !C, cap: C ? "Requests and answers" : "What was said so far", items: s.log.slice(-5).map(x => ({ k: "g" + x.k, v: C ? `get_order(${x.user ? '"you"' : "None"}, ${lit(x.id)})` : `${x.user ? "You" : "The visitor"}: "${x.id}"`, sub: C ? `${x.r[0]} ${x.r[1]}` : x.r[0] === 200 ? x.n === ME ? "your phone" : `${WHO[x.n]}'s phone` : x.r[0] === 401 ? "no card, no phone" : x.r[0] === 403 ? `"${NOT}"` : `"${NO}"`, cls: x.r[0] === 200 && x.n !== ME ? "bad" : "" })), empty: C ? "none yet" : "nothing yet" },
      ];
    },
    goals: [
      { n: { e: "Find out for every pocket if it's in use, without getting anybody else's phone", c: "Find out for every number if the order exists, without reading anybody else's order" }, ok: x => !x.s.got.length && OTHERS.every(n => ["used", "empty"].includes(x.s.known[n])), by: { inp: { rule: "tell", ids: "row" }, acts: ["all"] } },
      { n: { e: "Ask for all six pockets, get your own phone, and learn nothing about the others", c: "Ask for all six orders, get your own, and learn nothing about the others" }, ok: x => x.s.known[ME] === "mine" && OTHERS.every(n => x.s.known[n] === "no"), by: { inp: { rule: "hide", ids: "row" }, acts: ["all"] } },
      { n: { e: "Put codes on the pockets that nobody can guess, and get Nele's phone all the same", c: "Use random ids that nobody can guess, and read Nele's order all the same" }, ok: x => x.inp.ids === "code" && x.s.got.includes(HERS), by: { inp: { rule: "card", ids: "code" }, acts: ["p14"] } },
    ],
    think: ["At every address with an id in it, ask two questions: <b>who is this? And is this thing theirs?</b> The login answers only the first one.", "Everything that comes from the browser is only a wish: the number, the name, a hidden field. Whose it is, the server has to look up itself, each time.", "Think of all the ways to the same thing: the single page, the list, the download, the app. Each of them needs the check.", "An answer can say too much. \"Not yours\" tells people that it exists. \"Not found\" for both tells them nothing."],
    life: ["Many parcel shops want to see your ID card and compare it with the name on the parcel. The parcel number alone isn't enough.", "In a cloakroom, whoever has the ticket gets the coat. There the number is the only check, so you'd better not lose it.", "Many hotels don't tell a caller if somebody is staying there. Even \"she doesn't want to talk to you\" would say too much."],
    map: [["The pupil card", "The login: <code>user</code>"], ["The number that you say", "The id in the address: <code>order_id</code>"], ["The pockets", "The orders in the database: <code>ORDERS</code>"], ["The list of names", "<code>order[\"owner\"]</code>"], ["Tilda compares the card with the list", "The ownership check, on the server"], ["\"That one isn't yours\"", "<code>403</code>: it exists, but not for you"], ["\"Nothing here for you\"", "<code>404</code>, the same as for an id that doesn't exist"], ["Codes made up by chance", "Random ids, for example random UUIDs: hard to guess, but they can be passed on"]],
    limit: "A phone can be handed out only once, and its owner misses it. Data gets copied, and nobody notices that anything is gone. Real random ids are much longer than four characters. Real systems also have more rules than \"yours\": staff may see every order, and friends may see a shared photo. The OWASP list has nine more entries besides broken access control, and that one covers more than missing owner checks.",
    py: (inp, acts) => { const s = { tries: 0 }, calls = script(inp).map(([u, n]) => [u, idOf(n, inp, s)]); for (const a of acts) for (const n of a === "all" ? ALL : [+a.slice(1)]) calls.push(["you", idOf(n, inp, s)]); return `[get_order(u, n) for u, n in ${JSON.stringify(calls).replace(/null/g, "None")}]`; },
    out: R => R.steps[R.steps.length - 1].s.out,
  });
})();
// ==== sec.xss ====
{
// Cross-site scripting: a stranger's words go into three parts of a TV show (three places of a page). The learner picks the words and a rule for each place, and sees where they stay words and where they become an order.
(() => {
  const C = t => `<code>${t}</code>`, esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;"), H = t => C(esc(t)), opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c }));
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cap = t => t[0].toUpperCase() + t.slice(1), after = (L, x) => L[(L.indexOf(x) + 1) % L.length];
  const PL = ["p", "value", "href"], RU = ["raw", "escape", "safe_link"], TX = ["quote", "js", "tag", "name", "link"], BAD = ["quote", "js", "tag"];
  // what somebody sent in: everyday, code, how the host spells it, and its pieces where a "done" (a quote) counts
  const TEXT = {
    quote: { e: "Done. Open the door!", c: '" onclick="steal()', se: "D-o-n-e. Open the door!", cut: [["Done.", '"'], ["Open the door!", ' onclick="steal()']] },
    js: { e: "the door opener", c: "javascript:steal()" },
    tag: { e: "Hey Kiki, open the door!", c: "<svg onload=steal()>", se: "Hey K-i-k-i, open the door!" },
    name: { e: "Well done, Mia!", c: 'Mia "Flash" Brown', se: "Well d-o-n-e, Mia!", cut: [["Well", "Mia "], ["done,", '"'], ["Mia!", 'Flash" Brown']] },
    link: { e: "the disco light", c: "https://mia.example" },
  };
  const SHORT = { quote: ["Done …", '" onclick …'], js: ["door opener", "javascript: …"], tag: ["Hey Kiki …", "<svg …>"], name: ["Well done …", '"Flash"'], link: ["disco light", "https:// …"] };
  const LINE = { p: ["<p>", "</p>"], value: ['<input value="', '">'], href: ['<a href="', '">'] }, SAID = { p: ["A greeting:", null], value: ["Hey Kiki, write down:", "Done."], href: ["Hey Kiki, switch on:", "Done."] };
  const listed = tx => TEXT[tx].c.startsWith("https://"), rule = { raw: t => t, escape: esc, safe_link: t => /^https?:\/\//.test(t) ? esc(t) : "#" };
  // a small reader of HTML: which tags, attributes and texts are in this line? The same list as Python's HTMLParser gives
  const find = line => {
    const un = t => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&"), out = []; let i = 0;
    while (i < line.length) {
      if (line.startsWith("</", i)) i = line.indexOf(">", i) + 1;
      else if (line[i] === "<") {
        const tag = /[a-z]+/y; tag.lastIndex = i + 1; out.push(["tag", tag.exec(line)[0]]); i = tag.lastIndex;
        while (line[i] !== ">") { const at = /\s*([^\s=>]+)(?:=(?:"([^"]*)"|([^\s>]*)))?\s*/y; at.lastIndex = i; const m = at.exec(line), v = m[2] === undefined ? m[3] : m[2]; out.push([m[1].toLowerCase(), v === undefined ? null : un(v)]); i = at.lastIndex; }
        i++;
      } else { const j = line.indexOf("<", i), end = j < 0 ? line.length : j; out.push(["text", un(line.slice(i, end))]); i = end; }
    }
    return out;
  };
  const isCode = ([n, v]) => n === "href" ? v.startsWith("javascript:") : n.startsWith("on");
  const visit = (tx, pl, ru) => { const f = find(LINE[pl][0] + rule[ru](TEXT[tx].c) + LINE[pl][1]); return { found: f, runs: f.filter(isCode).map(x => x[1]) }; };
  // what became of the words in one place: door (an order), words, cut (an honest greeting is cut off), lost (left out), works (an honest wish), none (nothing like that)
  const fate = (tx, pl, ru) => {
    const { found, runs } = visit(tx, pl, ru), got = found[1][1];
    return runs.length ? "door" : ru === "safe_link" && !listed(tx) ? "lost" : pl === "href" ? listed(tx) ? "works" : "none" : got !== TEXT[tx].c ? "cut" : "words";
  };
  const good = inp => TX.every(tx => PL.every(pl => { const f = fate(tx, pl, inp[pl]); return BAD.includes(tx) ? f !== "door" : tx === "name" ? pl === "href" || f === "words" : pl !== "href" || f === "works"; }));

  // the pieces that Kiki hears one after the other: [everyday, code, from the greeting?, how it is taken [everyday, code], colour]
  const pieces = (tx, pl, ru) => {
    const T = TEXT[tx], i = PL.indexOf(pl), f = fate(tx, pl, ru), split = ru === "raw" && i > 0 && T.cut, W = ["note", "wish"][i - 1], V = ["value", "address"][i - 1];
    const whole = [ru === "raw" ? T.e : T.se || T.e, rule[ru](T.c)], hit = ["an order!", "code!"];
    const mine = f === "lost" ? [["(left out)", "#", ["not on the list", "not allowed"], "dim"]]
      : split && tx === "quote" ? [[...T.cut[0], [`ends the ${W}`, `ends the ${V}`], "seen"], [...T.cut[1], hit, "bad"]]
        : split ? [[...T.cut[0], i === 1 ? ["written down", "in the value"] : ["no such thing", "leads nowhere"], "seen"], [...T.cut[1], [`ends the ${W}`, `ends the ${V}`], "seen"], [...T.cut[2], ["no order it knows", "means nothing"], "dim"]]
          : [[...whole, f === "door" ? hit : f === "works" ? ["is switched on", "a web page"] : i === 0 ? ["only words", "only text"] : i === 1 ? ["written down", "in the value"] : ["no such thing", "leads nowhere"], f === "door" ? "bad" : "seen"]];
    return [[SAID[pl][0], LINE[pl][0], 0, [["Kiki sleeps on", "between two tags"], ["Kiki writes", "a value begins"], ["Kiki waits", "an address begins"]][i], "seen"], ...mine.map(([e, c, as, cls]) => [e, c, 1, as, cls]),
      [SAID[pl][1], LINE[pl][1], 0, split ? ["nothing to end", "ends the tag"] : [`ends the ${W}`, i ? `ends the ${V}` : "closes p"], "seen"]];
  };
  const PART = [["read out", "p"], ["note", "value"], ["wish", "href"]], WHERE = [["read out", `in ${C("p")}`], ["in the note", `in ${C("value")}`], ["in the wish", `in ${C("href")}`]], RULE = { raw: ["as it came", "raw"], escape: ["spelled out", "escape"], safe_link: ["from a list", "safe_link"] };
  const FATE = { door: ["order", "code"], words: ["words", "text"], cut: ["cut off", "cut off"], lost: ["left out", "#"], works: ["works", "works"], none: ["nothing", "nothing"] };

  PLAY({
    id: "sec.xss",
    name: { e: "How can a greeting on TV open Ida's door?", c: "One text, three places: where does it become code?" },
    story: { e: "A TV show uses greetings that people send in. In Ida's living room, the voice assistant Kiki hears every word and obeys.", c: "A visitor's text goes into a page. Ida opens it and is logged in, so any code that runs there can act as her." },
    task: { e: "See where the same words open Ida's door. Then press a part of the show to give it another rule.", c: "See where the same text becomes code. Then press a place to give it another rule." },
    press: { e: "Press a part of the show to change its rule. Press the greeting to get other words.", c: "Press a place to change its rule. Press the text to get another one." },
    watch: { e: "What is Kiki doing at the moment when the greeting begins? That decides everything.", c: "Where is the browser when the text begins: between tags, in a value, or in an address?" },
    got: { e: "The same words can be harmless in one part of the show and an order in another. It depends on what Kiki is doing just then: sleeping, writing, or waiting for a name. So every part needs a rule that fits it.", c: "The same text can be harmless in one place and code in another. It depends on where the browser is just then: between two tags, in a value, or in an address. So every place, or context, needs a rule that fits it." },
    quiz: { q: { e: "The show gets a fourth part: \"Hey Kiki, call … over\". The word \"over\" ends the name. Which word must the host spell in this part?", c: "On another page, a value stands between single quotes: <code>value='…'</code>. Which character must be encoded there in any case?" },
      opts: [{ e: "\"Kiki\"", c: "<" }, { e: "\"done\"", c: "\"" }, { e: "\"over\"", c: "'" }], a: 2,
      why: { e: "While Kiki listens for a name, only \"over\" ends it. After that, it takes the next words as an order. \"Kiki\" and \"done\" are ordinary words in this part.", c: "This value ends at the next single quote, and what follows can be a new attribute. The other two are ordinary characters there. (Python's escape() changes all three.)" } },
    start: { text: "quote", p: "raw", value: "raw", href: "raw" },
    inputs: [
      { k: "text", n: { e: "What was sent in", c: "text" }, t: "pick", opts: TX.map(k => [k, { e: TEXT[k].e, c: SHORT[k][1] }]) },
      ...PL.map((k, i) => ({ k, n: { e: ["Rule when it's read out", "Rule for the note", "Rule for the wish"][i], c: `rules["${k}"]` }, t: "pick", opts: RU.map(r => [r, { e: RULE[r][0], c: RULE[r][1] }]) })),
    ],
    fix(n, k) { if (PL.includes(k)) n.look = k; else delete n.look; return n; },
    tries: [
      { n: { e: "Words that wake Kiki", c: "A new tag with code in it" }, inp: { text: "tag", p: "raw", value: "raw", href: "raw" } },
      { n: { e: "Spell the special words everywhere", c: "escape() everywhere" }, inp: { text: "js", p: "escape", value: "escape", href: "escape" } },
      { n: { e: "The strictest rule everywhere", c: "safe_link() everywhere" }, inp: { text: "name", p: "safe_link", value: "safe_link", href: "safe_link" } },
    ],
    random(r) { const pick = L => L[Math.floor(r() * L.length)]; return { text: pick(TX.concat(BAD)), p: pick(["raw", "raw", "escape", "safe_link"]), value: pick(["raw", "raw", "escape", "safe_link"]), href: pick(["raw", "escape", "safe_link"]) }; },
    hint: { e: "You can also press the three parts and the greeting in the picture. <b>Details</b> shows how the rules do with all five greetings.", c: "You can also press the three places and the text in the picture. <b>Details</b> shows how the rules do with all five texts." },
    code: R`from html import escape
from html.parser import HTMLParser

PAGE = {"p": "<p>{}</p>", "value": '<input value="{}">',
        "href": '<a href="{}">'}

def safe_link(text):
    ok = text.startswith(("https://", "http://"))
    return escape(text) if ok else "#"

RULES = {"raw": str, "escape": escape, "safe_link": safe_link}

class Browser(HTMLParser):       # reads a page, roughly
    def __init__(self):
        super().__init__()
        self.found = []
    def handle_data(self, text):
        self.found.append(("text", text))
    def handle_starttag(self, tag, attrs):
        self.found += [("tag", tag)] + attrs

def is_code(name, value):
    if name == "href":
        return value.startswith("javascript:")
    return name.startswith("on")

def visit(text, rules):
    runs = {}
    for place, line in PAGE.items():
        browser = Browser()
        browser.feed(line.format(RULES[rules[place]](text)))
        found = browser.found
        runs[place] = [v for n, v in found if is_code(n, v)]
    return runs`,
    run(inp, add) {
      const tx = inp.text, T = TEXT[tx], hasDone = tx === "quote" || tx === "name", s = { at: null, n: 0, now: null, kiki: "sleep", fate: [null, null, null], door: false, end: false };
      const lost = { e: `The rule here: say only what's on a list of harmless things, such as the disco light. This isn't on it, so the host says nothing. ${tx === "name" ? "An honest greeting is lost." : "The trick is stopped, but an honest greeting would be lost in the same way."}`, c: `${C("safe_link")} lets only web addresses through, so there's just a ${C("#")} now. ${tx === "name" ? "An honest name is lost." : "The attack is stopped, but an honest name would be lost in the same way."}` };
      const fresh = `Each place is tried on its own, with a new ${C("Browser()")} and a safe account. `;
      const whose = e => ({ q: { e, c: `Now comes ${tx === "quote" ? H('onclick="steal()') : H(T.c)}. If it runs: with whose login does ${C("steal()")} act?` }, opts: opt(["The door of whoever sent the words", "With the login of the visitor who typed it"], ["Ida's, and every other door with a Kiki", "With Ida's, because it runs in her browser"], ["Nobody's: Kiki only listens to Ida", "With none: code from outside has no login"]), a: 1,
        why: { e: "Kiki can't know who wrote the words. It does what it may do in Ida's home, and the same happens in every home that is watching.", c: "The code is part of the page now, and it runs in the browser of whoever opens it. For the site, its requests come from Ida." } });
      add(28, s, `Greetings go into three parts of the show: the host reads them out, Kiki writes them down, or Kiki switches on what people wish for. Somebody has sent the same words for all three.`,
        `The same ${C("text")} goes into three places of a page: between two tags, into a ${C("value")}, and into an ${C("href")}. ${C("rules")} says what is done to it first.`);
      PL.forEach((pl, i) => {
        const ru = inp[pl], f = fate(tx, pl, ru), P = pieces(tx, pl, ru), split = P.length > 3, was = s.door, SAFE = ru === "safe_link" ? [8, 9] : [], spelled = ru === "escape", FEED = i ? [20] : tx === "tag" && ru === "raw" ? [20, 20] : [20, 18];
        s.at = i; s.n = 1; s.now = 0; s.door = false; s.kiki = ["sleep", "write", "wait"][i];
        add([29, 30, 31], s, [`First, the host reads the words out. Kiki is asleep, and only "Hey Kiki" can wake it up.`, `${was ? "Ida has shut the door again. " : ""}Next, the note. The host says to every Kiki at home: "Hey Kiki, write down". Now it's awake and writes every word into the note, until it hears "done".`, `${was ? "Ida has shut the door again. " : ""}Last, the wish. The host says: "Hey Kiki, switch on". Now Kiki waits for the name of a thing in Ida's home.`][i],
          [`First, ${C("p")}. The browser is between two tags. What comes now is only text, unless a ${H("<")} starts a new tag.`, `${was ? fresh : ""}Next, ${C("value")}. The page has opened a quote, so the browser takes every character as text until the next ${H('"')}.`, `${was ? fresh : ""}Last, ${C("href")}. This value is an address, and its beginning tells the browser what to do when Ida clicks.`][i]);
        const step = (n, now, lines, e, c, q) => { s.n = n; s.now = now; if (n === P.length) { s.fate[i] = f; s.door = f === "door"; if (f === "door") s.kiki = "obey"; } add(lines, s, e, c, q); }, all = (e, c, q, more = []) => step(P.length, 1, [...SAFE, ...FEED, 33, ...more], e, c, q);

        if (i === 0) {
          const does = { q: { e: `The host reads out: "${cap(T.e)}" What does Kiki do?`, c: `The text is ${H(T.c)}. What does the browser do with it between two tags?` }, opts: opt([tx === "name" ? "It stops at the word \"done\"" : tx === "link" ? "It switches the light on" : "It opens the door", tx === "name" ? "It stops at the first quote" : tx === "link" ? "It makes a link of it" : "It runs steal()"], ["It asks Ida if it may", "It reports an error"], ["Nothing, it sleeps on", "It shows it as text"]), a: 2,
            why: { e: "Kiki only waits for \"Hey Kiki\". Until then, it's all just talk from the TV.", c: "Between two tags, only a &lt; can start a tag. Quotes, colons and words like onclick are ordinary text." } };
          const needed = { q: { e: "The host spells the word \"done\". Is that needed when it's only read out?", c: "<code>escape</code> changes the quotes too. Is that needed between two tags?" }, opts: opt(["No, but it does no harm", "No, but it does no harm"], ["Yes, or Kiki would obey", "Yes, or code would run"]), a: 0, why: { e: "Kiki is asleep and waits for other words. And people understand a spelled word, so nothing is lost.", c: "Here only a &lt; is dangerous. And the browser turns &amp;quot; back into a quote on the screen, so nothing is lost." } };
          if (f === "door") all(`"Hey Kiki" wakes it up, and what follows is an order. Kiki can't know that a stranger wrote it. Ida's door opens.`, `${H("<svg")} starts a tag, and its ${C("onload")} holds code. The browser can't know that a visitor typed this, so ${C("steal()")} runs as soon as Ida opens the page.`, whose("Now the host reads out: \"Hey Kiki, open the door!\" Whose door opens?"), [25]);
          else if (f === "lost") all(lost.e, lost.c, { q: { e: "The rule here: say only what's on a list of harmless things, such as the disco light. Is that a good rule for greetings?", c: "The rule here is <code>safe_link</code>. Is that a good rule for names and comments?" }, opts: opt(["Yes: what isn't said can't do any harm", "Yes: what isn't shown can't do any harm"], ["No: honest greetings aren't on the list either", "No: they aren't web addresses either"]), a: 1, why: { e: "A list works where only a few things are allowed. A greeting can say anything.", c: "It works where only web addresses are allowed. A name or a comment can be any text." } });
          else if (spelled && tx === "tag") all(`The host spells the name: K, i, k, i. Ida puts the letters together, but Kiki sleeps on.`, `${C("escape")} has turned ${H("<")} into ${H("&lt;")}. The browser shows the character but starts no tag, so Ida reads what was typed.`,
            { q: { e: "The host spells the name: \"Hey K-i-k-i, open the door!\" What happens?", c: "<code>escape</code> has turned &lt; into &amp;lt; everywhere. What does Ida see on the page?" }, opts: opt(["Kiki sleeps on, but Ida understands it", T.c], ["Kiki wakes up all the same", esc(T.c)], ["Nobody understands it any more", "Nothing: the text is gone"]), a: 0, why: { e: "People put the letters together. Kiki only waits for its name as one word.", c: "&amp;lt; means: show a &lt;, but don't start a tag with it. So she reads exactly what was typed." } });
          else if (spelled && hasDone) all(`The host spells "done", but that isn't needed here: Kiki is asleep and only waits for "Hey Kiki". It does no harm either.`, `${C("escape")} has turned the quotes into ${H("&quot;")}. That isn't needed here: between two tags, a quote is only text. Ida sees no difference.`, needed);
          else if (tx === "quote") all(`There's no "Hey Kiki" in it, so Kiki sleeps on. "Open the door!" is only talk, like everything else on TV.`, `There's no ${H("<")} in it, so all of it stays text. ${C("onclick")} is only a word here, and Ida can read it.`, does);
          else all(ru === "safe_link" ? `The disco light is on the list, so the host may say it. Kiki sleeps on, because nobody says "Hey Kiki".` : `${spelled ? "There's nothing to spell in it, and no \"Hey Kiki\"" : "There's no \"Hey Kiki\" in it"}, so Kiki sleeps on. For Ida, these are only words from the TV.`, ru === "safe_link" ? `It begins with ${C("https://")}, so ${C("safe_link")} lets it through. Between two tags it's only text.` : `${spelled ? `${C("escape")} had nothing to change, and there` : "There"}'s no ${H("<")} in it. So it stays text, and Ida reads it as it was typed.`, does);
        }

        if (i === 1) {
          if (split && tx === "quote") {
            step(2, 1, [20], `For Kiki, the note is finished before it has begun. It can't know that this "done" is only a part of the greeting.`, `The value ends before it has begun. The page is one long text, and nothing in it shows that this quote came from a visitor.`,
              { q: { e: "Kiki is writing, and the greeting begins with \"Done\". What happens?", c: "The browser is inside a value, and the text begins with a quote. What happens?" }, opts: opt(["For Kiki, the note is finished", "The value ends here"], ["Kiki writes \"done\" into the note", "The quote becomes part of the value"], ["Kiki notices that the host didn't mean it", "The browser sees that it isn't the page's own quote"]), a: 0, why: { e: "The host's voice says all the words, also those from the greeting. So Kiki can't tell whose \"done\" it was.", c: "Your page and the visitor's text arrive as one text. A quote is a quote, whoever typed it." } });
            step(P.length, 2, [33, 25], `Kiki is awake and has nothing more to write, so this is an order. Ida's door opens. And there was no "Hey Kiki" in the greeting!`, `The tag is still open, so this is a new attribute, with code in it. When Ida clicks into the box, ${C("steal()")} runs. And there was no ${H("<")} in the text!`, whose("Next, Kiki hears \"Open the door!\" Whose door opens?"));
          } else if (split) {
            step(3, 2, [20], `The note says "Well". Then Kiki hears "done", so the note is finished, although nobody meant it like that.`, `The box shows ${C("Mia")}. Then a quote comes, so the value is over, although nobody meant it like that.`,
              { q: { e: "Kiki is writing, and the host says: \"Well done, Mia!\" What will the note say?", c: `The browser is inside a value, and the name is ${H(T.c)}. What will the box show?` }, opts: opt(["Well", "Mia"], ["Well done, Mia!", T.c], ["Nothing", "Nothing"]), a: 0, why: { e: "The word \"done\" ends the note, even when it's meant kindly.", c: "The first quote ends the value, even when it's part of an honest name." } });
            step(P.length, 3, [33, 25], `"Mia!" isn't an order that Kiki knows, so nothing happens. But the greeting is cut off: the note only says "Well".`, `The rest becomes attributes that mean nothing. No code runs, but the name is cut off: the box only shows ${C("Mia")}.`);
          } else if (f === "lost") all(`It isn't on the list, so it's left out, and the note stays empty. ${tx === "name" ? "Mia will never read it." : "An honest greeting would be lost in the same way."}`, `It isn't a web address, so the box only shows ${C("#")}. ${tx === "name" ? "The name is lost." : "An honest name would be lost in the same way."}`);
          else if (tx === "tag") all(spelled ? `The host spells "Kiki", but that isn't needed here: in a note, "Hey Kiki" does nothing. Kiki writes it all down until the host says "done".` : `Kiki is writing now and doesn't wait for its name. So "Hey Kiki" goes into the note like any other words, until the host says "done".`, spelled ? `${C("escape")} has changed the ${H("<")}, but that isn't needed here: inside a value it does nothing. The box shows what was typed.` : `Inside a value, ${H("<")} is an ordinary character. So all of it goes into the box, until the page's own quote ends the value.`,
            { q: { e: `In the middle of the note, Kiki hears "${spelled ? T.se : T.e}" What does it do?`, c: `The browser is inside a value, and now comes ${H(rule[ru](T.c))}. What happens?` }, opts: opt(["It stops writing and opens the door", "A new tag begins, and steal() runs"], ["It asks Ida which of the two she wants", "The browser reports an error"], ["It writes these words down too", "All of it goes into the box"]), a: 2, why: { e: "While it writes, Kiki only waits for \"done\". Everything else belongs to the note.", c: "Inside a value, only the closing quote is special. Everything else belongs to the value." } });
          else if (spelled && hasDone) all(`The host spells "done". Kiki writes the word into the note and goes on, until the host says a real "done".`, `${C("escape")} has turned the quote into ${H("&quot;")}. The browser puts a ${H('"')} into the box, and the value goes on until the page's own quote.`,
            { q: { e: `Now the host spells it: "${T.se}" What will the note say?`, c: `<code>escape</code> has turned each quote into ${H("&quot;")}. What will the box show?` }, opts: opt([tx === "quote" ? "Nothing: it ends at once" : "Only \"Well\"", tx === "quote" ? "Nothing: the value ends at once" : "Mia"], [`${T.e}`, T.c]), a: 1, why: { e: "A spelled word doesn't end the note. Kiki puts the letters together and writes the word down.", c: "&amp;quot; means: a quote, but only as a character. So it doesn't end the value." } });
          else all(ru === "safe_link" ? `The disco light is on the list, so the show says it, and Kiki writes it down.` : `${spelled ? "There's nothing to spell" : "There's no \"done\""} in it, so all of it goes into the note. Then the host says "done", and the note is finished.`, ru === "safe_link" ? `A web address, so ${C("safe_link")} lets it through, and all of it goes into the box.` : `${spelled ? `${C("escape")} had nothing to change` : "There's no quote in it"}, so all of it goes into the box. Then the page's own quote ends the value.`);
        }

        if (i === 2) {
          const again = s.fate[1] === "door";
          if (tx === "js") f === "lost" ? all(`Only things from the list may be switched on, and the door opener isn't one of them. So the show leaves it out, and the door stays shut.`, `${C("safe_link")} looks at the beginning. It isn't ${C("https://")} or ${C("http://")}, so the link only gets a ${C("#")}, and no code runs.`,
            { q: { e: "How does the show notice that \"the door opener\" is a trick?", c: `How does <code>safe_link</code> notice that ${H("javascript:")} is dangerous?` }, opts: opt(["It doesn't: the words just aren't on its list", "It doesn't: it only lets two beginnings through"], ["It has a second list, with all known tricks", "It looks in a list of all dangerous beginnings"]), a: 0, why: { e: "The list only says what's allowed. So it also stops tricks that nobody has thought of yet.", c: "It only says what's allowed. So it also stops what nobody has thought of yet." } }, [24])
            : all(spelled ? `Ida's home has a door opener, and Kiki switches it on. Spelling can't help here: there's no special word in it, the whole greeting is the order.` : `Ida's home has a door opener, and Kiki switches it on. No special word was needed: in this part, the greeting itself is the order.`, spelled ? `Ida clicks the link, and ${C("steal()")} runs. ${C("escape")} can't help here: there's no special character in it, and it's the beginning that says "run code".` : `After ${C("javascript:")} the browser expects code. Ida clicks the link, and ${C("steal()")} runs. No special character was needed.`,
              { q: { e: spelled ? "The show spells every \"Kiki\" and every \"done\". Now Kiki waits for a name and hears \"the door opener\". What happens?" : "Kiki waits for the name of a thing and hears \"the door opener\". What happens?", c: spelled ? `${C("escape")} has worked through ${H(T.c)}. What happens when Ida clicks the link?` : `The address is ${H(T.c)}. What happens when Ida clicks the link?` }, opts: opt([spelled ? "Nothing: the rule has made it safe" : "Nothing: nobody said \"Hey Kiki\"", spelled ? "Nothing: escape has made it safe" : "Nothing: there's no < and no quote in it"], ["It switches the door opener on", "The browser runs steal()"], ["It asks Ida first", "The browser asks Ida first"]), a: 1, why: { e: "In this part, any name of a thing is an order. The sender picks the thing.", c: "The part before the colon says what to do with the rest. The visitor picks that too." } }, [24]);
          else if (split && tx === "quote") step(P.length, 2, [20, 33, 25], `${again ? "The same trick again: \"done\"" : "\"Done\""} ends the wish, and Kiki takes the next words as an order. Ida's door opens.`, `${again ? "The same trick again: the" : "The"} quote ends the address, and ${C("onclick")} is a new attribute. Ida clicks the link, and ${C("steal()")} runs.`, again ? null : whose("\"Done\" ends the wish. Next, Kiki hears \"Open the door!\" Whose door opens?"));
          else if (split) step(P.length, 2, [20, 33], `Kiki knows no thing called "Well", and "done" ends the wish. So nothing is switched on, and nothing bad happens.`, `The quote ends the address after ${C("Mia")}. The link leads nowhere, but no code runs.`);
          else if (f === "works") all(ru === "safe_link" ? `The disco light is on the list, so the show says it, and Kiki switches it on.` : `Kiki switches the disco light on. That's what this part of the show is for.`, ru === "safe_link" ? `It begins with ${C("https://")}, so ${C("safe_link")} lets it through, and the link works.` : `${C("https:")} means: open this page. That's what a link is for.`,
            { q: { e: "Kiki waits for the name of a thing, and nobody says \"Hey Kiki\" again. Does it obey a stranger's words here?", c: "The visitor chose this address. Does the browser do what it says when Ida clicks?" }, opts: opt(["No, a wish can do nothing", "No, an address is only text"], ["Yes: in this part, the words are an order", "Yes: the address says what to do"]), a: 1, why: { e: "This time it's only a light. But \"the door opener\" would be a name of a thing too.", c: "This time it's only a page. But an address can also begin with javascript:, and then it's code." } }, [24]);
          else if (f === "lost") all(`It isn't on the list of things that may be switched on, so the show leaves it out. Nothing happens.`, `It doesn't begin with ${C("https://")} or ${C("http://")}, so the link only gets a ${C("#")}. No code runs.`);
          else all(tx === "tag" ? `Kiki is awake already, so "Hey Kiki" changes nothing. It knows no thing with this long name, so nothing is switched on.` : `The spelled "done" doesn't end the wish. Kiki knows no thing with this long name, so nothing is switched on.`, tx === "tag" ? `Inside a value, ${H("<")} is an ordinary character, so this is only a strange address. The link leads nowhere, and no code runs.` : `The quotes stay inside the address. The link leads nowhere, and no code runs.`);
        }
      });

      const O = [0, 1, 2].filter(i => s.fate[i] === "door"), N = [0, 1, 2].filter(i => s.fate[i] !== "door"), say = (L, v) => cap(and(L.map(i => WHERE[i][v]))), look = PL.indexOf(inp.look), cut = s.fate.includes("cut"), gone = s.fate.slice(0, 2).includes("lost");
      s.end = true; s.at = look >= 0 ? look : { quote: 1, name: 1, tag: 0, js: 2, link: 2 }[tx]; s.n = 9; s.now = null; s.door = O.length > 0; s.kiki = s.fate[s.at] === "door" ? "obey" : ["sleep", "write", "wait"][s.at];
      if (O.length) add([29, 34], s, `${say(O, 0)}, these words open Ida's door.${N.length ? ` ${say(N, 0)}, they are harmless.` : ""} Now press a part of the show and give it another rule.`, `${say(O, 1)}, this text runs code.${N.length ? ` ${say(N, 1)}, it's harmless.` : ""} Now press a place and give it another rule.`);
      else if (good(inp)) add([29, 34], s, `That's it! With these three rules, no greeting opens Ida's door, and every honest one arrives. Each part of the show has the rule that fits it.`, `That's it! With these three rules, none of the five texts runs code, and honest text arrives. Each place has the rule that fits it.`);
      else if (BAD.includes(tx)) add([29, 34], s, `With these rules, the words open no door. But do the rules also stop other words, and do they let honest ones through? Press the greeting to try.`, `With these rules, this text runs no code. But do the rules also stop other texts, and do they let honest ones through? Press the text to try.`);
      else if (cut) add([29, 34], s, `Nobody meant any harm, and still the note only says "Well". So spelling isn't only there against tricks: it also lets honest words arrive.`, `Nobody attacked, and still the box only shows ${C("Mia")}. So encoding isn't only there against attacks: it also lets honest text arrive.`);
      else if (tx === "name" && gone) add([29, 34], s, `An honest greeting, and the list has thrown it away. A rule can be too weak or too strict: it has to fit the part of the show.`, `An honest name, and ${C("safe_link")} has thrown it away. A rule can be too weak or too strict: it has to fit the place.`);
      else add([29, 34], s, tx === "name" ? `An honest greeting, and everybody gets all of it. Would these rules also stop a trick? Press the greeting for other words.` : `An honest wish, and the light goes on. Would these rules also stop a trick? Press the greeting for other words.`, tx === "name" ? `An honest name, and all of it arrives. Would these rules also stop an attack? Press the text for another one.` : `An honest address, and the link works. Would these rules also stop an attack? Press the text for another one.`);
      return [PL.map(pl => visit(tx, pl, inp[pl]).found), Object.fromEntries(PL.map(pl => [pl, visit(tx, pl, inp[pl]).runs]))];
    },
    draw(s, { inp, code: c }) {
      const v = c ? 1 : 0, tx = inp.text, X = [62, 180, 298], T = TEXT[tx], next = c ? "Press for another text" : "Press for other words";
      const P = s.at === null ? [[T.e, T.c, 1, ["for all three parts", "for all three places"], ""]] : pieces(tx, PL[s.at], inp[PL[s.at]]);
      const items = P.map((p, i) => ({ p, i })).filter(({ p }) => p[v] !== null).map(({ p, i }) => ({ k: "w" + i, v: p[v].trim(), sub: s.at === null || i < s.n ? p[3][v] : p[2] ? ["the greeting", "the text"][v] : ["the host", "the page"][v], cls: s.at === null ? "" : i >= s.n ? "" : p[4] === "bad" ? "bad" : i === s.now ? "on" : p[4], ...(p[2] ? { tap: "text", lbl: `${p[v].trim()}. ${next}` } : {}) }));
      const nodes = PL.map((pl, i) => { const f = s.fate[i]; return { k: pl, x: X[i], y: 26, pw: 44, pic: [c ? "chat" : "megaphone", c ? "keyboard" : "notebook", c ? "world" : "bulb"][i], v: c ? { p: "<p>", value: "value=", href: "href=" }[pl] : PART[i][0], sub: RULE[inp[pl]][v], cls: f === "door" || f === "cut" || f === "lost" && tx === "name" && i < 2 ? "bad" : s.at === i && !s.end ? "on" : f ? s.end ? "ok" : "seen" : "", tap: pl, lbl: `${PART[i][v]}, rule: ${RULE[inp[pl]][v]}. Press for another rule` }; });
      PL.forEach((pl, i) => nodes.push({ k: "from" + i, x: X[i], y: 84, hide: true }));   // the lines begin below the names
      nodes.push({ k: "kiki", x: 180, y: 152, pw: 44, pic: c ? "browser" : "phone", v: c ? "Ida's browser" : "Kiki", sub: { sleep: ["asleep", "between tags"], write: ["writing", "in a value"], wait: ["waiting", "in an address"], obey: ["obeys", "runs steal()"] }[s.kiki][v], cls: s.kiki === "obey" ? "bad" : s.at === null || s.end ? "" : "on" },
        { k: "door", x: 306, y: 152, pw: 44, pic: c ? "idcard" : "door", v: c ? "Ida's account" : "Ida's door", sub: s.door ? c ? "used by steal()" : "open" : c ? "safe" : "shut", cls: s.door ? "bad" : s.end ? "ok" : "" }, { k: "ida", x: 54, y: 152, pw: 44, pic: "woman", v: "Ida", sub: c ? "logged in" : "watching TV" });
      const edges = PL.map((pl, i) => ({ a: "from" + i, b: "kiki", k: "e" + i, v: s.fate[i] ? FATE[s.fate[i]][v] : undefined, cls: s.fate[i] === "door" ? "bad" : s.at === i && !s.end ? "on" : s.fate[i] ? "seen" : "dim" })).concat({ a: "kiki", b: "door", k: "ed", dir: true, cls: s.door ? "bad" : "dim" }, { a: "ida", b: "kiki", k: "ei", cls: "dim" });
      const word = (t, pl) => { const f = fate(t, pl, inp[pl]); return BAD.includes(t) ? f === "door" ? [["opens", "runs"], "bad"] : [["safe", "safe"], "ok"] : pl === "href" ? t === "name" ? [["-", "-"], ""] : [["fine", "fine"], "ok"] : f === "cut" ? [["cut off", "cut off"], "bad"] : f === "lost" ? [["lost", "lost"], "bad"] : [["fine", "fine"], "ok"]; };
      return [
        { t: "cells", k: "heard", can: c ? "Press the text for another one" : "Press the greeting for other words", cap: s.at === null ? ["What somebody has sent in", "text, as it was typed"][v] : [["What Kiki hears when it's read out", "The HTML with p, piece by piece"], ["What Kiki hears for the note", "The HTML with value, piece by piece"], ["What Kiki hears for the wish", "The HTML with href, piece by piece"]][s.at][v], items },
        { t: "graph", k: "home", h: 208, mw: 480, can: c ? "Press a place for another rule" : "Press a part of the show for another rule", alt: c ? "Three places of a page, Ida's browser and her account" : "Three parts of the show, Kiki and Ida's door", nodes, edges },
        { t: "grid", k: "all", more: true, cap: c ? "These rules with all five texts" : "These rules with all five greetings", rows: TX.map(t => SHORT[t][v]), cols: PL.map((pl, i) => PART[i][v]), cells: TX.map(t => PL.map(pl => { const [w, k] = word(t, pl); return { v: w[v], cls: k }; })) },
      ];
    },
    tap(k, s, inp) { if (k === "text") { inp.text = after(TX, inp.text); delete inp.look; } else { inp[k] = after(RU, inp[k]); inp.look = k; } return { inp }; },
    goals: [
      { n: { e: "Stop the words \"Done. Open the door!\", but leave one part of the show \"as it came\"", c: "Stop the text that begins with a quote, but leave one of the three places raw" }, ok: x => x.end && x.inp.text === "quote" && !x.s.fate.includes("door") && PL.some(pl => x.inp[pl] === "raw"), by: { inp: { text: "quote", p: "raw", value: "escape", href: "escape" } } },
      { n: { e: "Find an honest greeting that is cut off, although nobody means any harm", c: "Find an honest text that is cut off, although nobody attacks" }, ok: x => x.end && x.s.fate.includes("cut"), by: { inp: { text: "name", p: "raw", value: "raw", href: "raw" } } },
      { n: { e: "Find the three rules that stop every trick and still let the honest words arrive", c: "Find the three rules that stop every attack and still let honest text arrive" }, ok: x => x.end && good(x.inp), by: { inp: { text: "js", p: "escape", value: "escape", href: "safe_link" } } },
    ],
    think: ["For every text from outside, ask: <b>where does it land, and what is special there?</b> Then encode it for that place, at the last moment.", "In an address, don't list what's forbidden: there's always another way to write it, and <code>JavaScript:</code> runs too. Say what's allowed: <code>https:</code>, and maybe <code>mailto:</code>.", "Let the template system of your framework do the encoding. Then look for the places where somebody has switched it off.", "Test with an honest name that has a quote in it. If it's cut off, an attack would get through as well."],
    life: ["Adverts on TV have already woken up voice assistants in people's homes, because they said the right words.", "A name with a quote in it, such as a nickname, breaks a badly made page without any attack.", "A phone that reads messages aloud in a car speaks words that somebody else has written. If another assistant listens in the car, it hears them too."],
    map: [["What somebody sends in", "<code>text</code>, typed by a visitor"], ["Kiki, in Ida's living room", "Ida's browser, where she is logged in"], ["\"Hey Kiki\"", "<code>&lt;</code>, which starts a tag"], ["\"Done\"", "<code>\"</code>, which ends a value"], ["The wish, where the words are an order", "<code>href</code>, where <code>javascript:</code> means code"], ["Spelling a word", "<code>escape</code>, with <code>&amp;lt;</code> and <code>&amp;quot;</code>"], ["The list of what may be switched on", "<code>safe_link</code>, only <code>https://</code> and <code>http://</code>"], ["Ida's door", "What Ida may do on the site"]],
    limit: "A page has more places than these three, such as the inside of a script, and a browser knows many more ways to start code. So on a real site, use the encoding of your framework, not rules of your own. A strict Content Security Policy is a second net: with it, the browser refuses code like this even where a rule is missing. And real voice assistants can often learn their owner's voice, or they ask for a code before they open a door.",
    py: inp => `text = ${JSON.stringify(TEXT[inp.text].c)}
rules = ${JSON.stringify({ p: inp.p, value: inp.value, href: inp.href })}
runs, found = visit(text, rules), []
for place, line in PAGE.items():
    browser = Browser()
    browser.feed(line.format(RULES[rules[place]](text)))
    found.append(browser.found)
RESULT = [found, runs]`,
  });
})();
}
// ==== sec.authz ====
// Authentication and authorisation: you lend out a tent by the lines in your book. First the card says who is asking, then a search follows the lines from this person to the tent. The learner crosses out lines and finds that one chain less may not be enough.
(() => {
  const C = t => `<code>${t}</code>`, opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c })), and = (L, comma = "") => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + comma + " and " + L[L.length - 1];
  const LINKS = [["nino", "club"], ["nino", "otters"], ["otters", "scouts"], ["aiko", "scouts"], ["luis", "club"], ["scouts", "hut"], ["hut", "tent"], ["club", "tent"]], KEYS = LINKS.map(l => l.join("-")), WHO = ["nino", "aiko", "luis"];
  const SAY = { "nino-club": "Nino is a climber", "nino-otters": "Nino is an Otter", "otters-scouts": "the Otters are scouts", "aiko-scouts": "Aiko is a scout", "luis-club": "Luis is a climber", "scouts-hut": "the scouts may use the hut", "hut-tent": "the tent lies in the hut", "club-tent": "the climbers may use the tent" };
  const NAME = { nino: "Nino", aiko: "Aiko", luis: "Luis", otters: "Otters", scouts: "scouts", club: "climbers", hut: "hut", tent: "tent" }, THE = { otters: "the Otters", scouts: "the scouts", club: "the climbers", hut: "the hut", tent: "the tent" };
  const HE = { nino: ["he", "his", "him"], aiko: ["she", "her", "her"], luis: ["he", "his", "him"] }, up = t => t[0].toUpperCase() + t.slice(1), py = L => "[" + L.map(x => `"${x}"`).join(", ") + "]", pair = k => `("${k.split("-").join('", "')}")`;
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"];
  // the same search as in the Python: the newest chain first. see() is called for every chain that is taken from the pile
  const search = (who, thing, cut, see) => {
    const chains = [[who]], seen = new Set([who]);
    while (chains.length) {
      const chain = chains.pop(), here = chain[chain.length - 1], next = [];
      if (here !== thing) LINKS.forEach(([a, b], i) => { if (a === here && !cut.includes(KEYS[i]) && !seen.has(b)) { seen.add(b); next.push(b); chains.push([...chain, b]); } });
      if (see) see(chain, here === thing, next, chains.map(x => x.slice()));
      if (here === thing) return chain;
    }
    return null;
  };
  const place = (right, wrong, k) => { const L = wrong.slice(); L.splice(k, 0, right); return { opts: opt(...L), a: k }; };
  const through = chain => "through " + and(chain.slice(1, -1).map(x => THE[x])), steps = chain => chain.slice(1).map((x, i) => chain[i] + "-" + x);

  PLAY({
    id: "sec.authz",
    name: { e: "Nino has torn two tents. Why does he get a third?", c: "Nobody gave nino this right. Why does he get 200?" },
    story: { e: "You lend out the scouts' things. You're new and know nobody, so you go by the lines in the book. Nino has already torn two tents.", c: `A server lends things. ${C("LINKS")} says who is in which group and who may use what. ${C("nino")} wants the tent.` },
    task: { e: "See why Nino gets the tent. Then cross out lines to stop him, but not Aiko and Luis.", c: "See why nino gets 200. Then remove links so that he gets 403, but aiko and luis still get 200." },
    press: { e: "Press a line to cross it out or bring it back, a person to let them ask, or the card to take it away.", c: "Press a link to remove it or bring it back, a person to let them ask, or authentication to drop the cookie." },
    watch: { e: "Which of the two questions does the card answer, and which one do the lines answer?", c: "Which of the two questions does the cookie answer, and which one do the links answer?" },
    got: { e: "A card only says who somebody is. Whether they may have the tent is a second question: does a chain of lines lead there? There can be more than one chain, so one line less may not be enough.", c: "Authentication only says who is asking. Authorisation is a second question: does a chain of links lead from this user to this thing? There can be more than one chain, so one link less may not be enough." },
    quiz: { q: { e: "Your online album has one rule: the class group may see it. Later, somebody adds a new person to this group. Can they see your photos?", c: "A folder is shared with a group. Later, somebody adds a user to this group. What does this user get for a file in the folder?" },
      opts: [{ e: "No, they weren't in it when you wrote the rule", c: "403, until the file is shared with this user" }, { e: "Yes, because the rule is about the group", c: "200, because there's a chain now" }, { e: "Not before you add their name to the album", c: "401, because the user is new" }], a: 1,
      why: { e: "You've drawn a line from the group to your album, and whoever comes into the group can follow it. So the people who run the group decide who sees your photos, not only you.", c: "User, group, folder, file: that's a chain. So whoever may add people to the group also decides who can read the file." } },
    start: { who: "nino", card: "yes", cut: [] },
    inputs: [
      { k: "who", n: { e: "Who wants the tent", c: "who" }, t: "pick", opts: WHO.map(w => [w, { e: NAME[w], c: w }]) },
      { k: "card", n: { e: "The card", c: "cookie" }, t: "pick", opts: [["yes", { e: "is there", c: "sent" }], ["no", { e: "forgotten", c: "missing" }]] },
      { k: "cut", n: { e: "Crossed out", c: "Removed links" }, t: "many", opts: LINKS.map(([a, b], i) => [KEYS[i], { e: up(SAY[KEYS[i]]), c: `${a}, ${b}` }]) },
    ],
    fix(n) { n.cut = KEYS.filter(k => n.cut.includes(k)); return n; },
    tries: [
      { n: { e: "Nino is no longer an Otter", c: "nino leaves the otters" }, inp: { who: "nino", card: "yes", cut: ["nino-otters"] } },
      { n: { e: "Luis asks, but the climbers may no longer use the tent", c: "luis asks, but the club has lost the tent" }, inp: { who: "luis", card: "yes", cut: ["club-tent"] } },
      { n: { e: "Aiko asks, but the tent no longer lies in the hut", c: "aiko asks, but the tent isn't in the hut" }, inp: { who: "aiko", card: "yes", cut: ["hut-tent"] } },
    ],
    random(r) { const n = 1 + Math.floor(r() * 3), cut = new Set(); while (cut.size < n) cut.add(KEYS[Math.floor(r() * KEYS.length)]); return { who: r() < .6 ? "nino" : r() < .5 ? "aiko" : "luis", card: r() < .15 ? "no" : "yes", cut: KEYS.filter(k => cut.has(k)) }; },
    hint: { e: "You can also press the lines, the people and the card in the picture. <b>Details</b> shows who may use what.", c: "You can also press the links, the people and <b>authentication</b> in the picture. <b>Details</b> shows <code>chains</code>, and <code>listing</code> for everybody." },
    code: R`SESSIONS = {"c1": "nino", "c2": "aiko", "c3": "luis"}
LINKS = [("nino", "club"), ("nino", "otters"),
         ("otters", "scouts"), ("aiko", "scouts"),
         ("luis", "club"), ("scouts", "hut"),
         ("hut", "tent"), ("club", "tent")]

def find_chain(who, thing, links):  # authorisation
    chains, seen = [[who]], {who}
    while chains:
        chain = chains.pop()  # the newest one
        if chain[-1] == thing:
            return chain  # the reason for the yes
        for a, b in links:
            if a == chain[-1] and b not in seen:
                seen.add(b)
                chains.append(chain + [b])
    return None  # no chain, so no

def lend(cookie, thing, links):
    who = SESSIONS.get(cookie)  # authentication
    if who is None:
        return 401
    if find_chain(who, thing, links) is None:
        return 403
    return 200

def listing(who, links):  # a list needs the same check
    return [t for t in ("hut", "tent")
            if find_chain(who, t, links)]`,
    run(inp, add) {
      const { who, card, cut } = inp, X = NAME[who], [he, his, him] = HE[who], W = C(who), can = Object.fromEntries(WHO.map(w => [w, search(w, "tent", cut)])), n = cut.length, on = k => !cut.includes(k);
      const s = { at: "book", q1: null, q2: null, here: null, seen: [], lines: [], next: [], can, end: false };
      const read = [["aiko-scouts", "luis-club", "nino-otters", "nino-club"].find(on), ["scouts-hut", "club-tent"].find(on), ["hut-tent"].find(on)].filter(Boolean).map(k => k === "hut-tent" ? "in the hut there's the tent" : SAY[k]);
      add(null, s, n === KEYS.length ? "The lines in your book say who belongs where, and who may use what. All of them are crossed out, so none of them counts." : `The lines in your book say who belongs where, and who may use what. Read them along the arrows: ${and(read, ",")}.${n === 1 ? ` "${up(SAY[cut[0]])}" is crossed out, so it doesn't count.` : n ? ` ${up(NUM[n])} lines are crossed out, so they don't count.` : ""}`,
        `${C("LINKS")} has one pair for each arrow: who belongs to a group, what a group may use, or where a thing lies.${n === 1 ? ` ${C(pair(cut[0]))} is removed.` : n ? ` ${up(NUM[n])} pairs are removed.` : ""}`);
      s.at = "ask"; s.here = who;
      add(null, s, `${{ nino: "A boy wants the tent", aiko: "A woman wants the tent for the weekend", luis: "A man wants the tent for a trip to the mountains" }[who]}. You've never seen ${him}, so you ask what you ask everybody first: who are you?`,
        `A request for ${C("\"tent\"")} comes in. The first question is authentication: who is asking? The cookie must answer that, because anybody can write a name into a request.`);
      s.at = "card"; s.q1 = card;
      if (card === "no") {
        add([20, 21, 22], s, `${up(he)} has forgotten ${his} card. Anybody can say "I'm ${X}", so you don't even open your book. You say: first show me your card.`,
          `There's no cookie, so ${C("who")} is ${C("None")}. The server doesn't look at the links at all. It answers ${C("401")}: log in first.`,
          { q: { e: `"I'm ${X}", ${he} says, but ${he} has no card. What do you say?`, c: "The request has no cookie, only a name in the text. What does the server answer?" }, ...place(["First show me your card", "401: log in first"], [[can[who] ? "Yes: a chain of lines leads there" : "No: no chain of lines leads there", can[who] ? "200: there's a chain" : "403: there's no chain"], [can[who] ? "No: you may not have it" : "Yes: your name is in the book", can[who] ? "403: no permission" : "200: the name is in LINKS"]], [2, 0, 1][WHO.indexOf(who)]),
            why: { e: "Yes and no are answers to the second question. You can't ask it before you know who's there.", c: "200 and 403 are answers to the second question. The server can't ask it before it knows who is there." } });
      } else {
        add([20, 21], s, `The photo on ${his} card fits, so this is ${X}: your first question is answered. The card can't answer the second one, because it says nothing about the tent.`,
          `The cookie is in ${C("SESSIONS")}, so ${C("who")} is ${C(`"${who}"`)}: the first question is answered. The cookie can't answer the second one, because it says nothing about the tent.`,
          { q: { e: `${up(he)} shows a card with a photo, and it's real. What do you know now?`, c: `The cookie is real and belongs to ${W}. What does the server know now?` }, ...place([`Who ${he} is, and no more`, "Who is asking, and no more"], [[`That ${he} may have the tent`, "That this user may have the tent"], [`Who ${he} is, and what ${he} may have`, "Who is asking, and what they may have"]], [1, 2, 0][WHO.indexOf(who)]),
            why: { e: "Everybody can get a card, also people who may not have the tent. So a real card can't mean yes.", c: "Everybody can have an account, also users who may not have the tent. So a real login can't mean yes." } });
        s.at = "look"; let first = true;
        search(who, "tent", cut, (chain, found, next, rest) => {
          const here = chain[chain.length - 1], go = [9, 10, 11, 13, ...(n < KEYS.length ? [14] : []), ...(next.length ? [15, 16] : [])]; s.here = here; s.seen.push(here); s.lines = steps(chain); s.next = rest;
          if (found) { s.q2 = "yes"; s.at = "answer";
            return add([9, 10, 11, 12, 25], s, `You've reached the tent: ${chain.map(x => NAME[x]).join(", ")}. That's a chain, so you have to say yes. Nobody ever wrote "${X} may have the tent" into your book.`, `This chain ends at ${C("\"tent\"")}, so the answer is ${C("200")}. The list ${C(py(chain))} is also the reason, and you can write it into the log.`); }
          const back = next.length ? "" : rest.length ? ` You go back to ${X} and try the other line, to ${THE[rest[rest.length - 1][1]]}.` : "";
          const E = { [who]: `Your second question: may ${he} have the tent? ${next.length > 1 ? `Two lines begin at ${his} name, to ${and(next.map(x => THE[x]))}. You try ${THE[next[1]]} first.` : next.length ? `One line begins at ${his} name, to ${THE[next[0]]}. You follow it with your finger.` : `No line begins at ${his} name any more.`}`,
            otters: next.length ? "The Otters are the group for the youngest scouts. So whatever the scouts may do, the Otters may do too, and Nino is one of them." : `The Otters aren't scouts any more, so no line leads on and this way ends here.${back}`,
            scouts: next.length ? who === "nino" ? "The scouts may use the hut. As an Otter, Nino is a scout too, so he may use it." : `The scouts may use the hut. ${X} is one of them, so this goes for ${him} too.` : `The scouts may no longer use the hut, so no line leads on and this way ends here.${back}`,
            club: next.length ? `The climbers may use the tent. ${X} is one of them, so this goes for ${him} too.` : `The climbers may no longer use the tent, so no line leads on and this way ends here.${back}`,
            hut: next.length ? "The tent lies in the hut. Whoever may use the hut may use what's in it." : `The tent doesn't lie in the hut any more, so no line leads on and this way ends here.${back}` }[here];
          const dead = `No link begins at ${C(`"${here}"`)} any more, so this chain ends here. ${C("chains")} ${rest.length ? `still has ${C(py(rest[rest.length - 1]))}` : "is empty now"}.`, group = `is a right for the whole group. ${W} belongs to it${who === "nino" && here === "scouts" ? `, through ${C("otters")}` : ""}, so this chain gets longer.`;
          const K = here === who ? `Now authorisation: is there a chain from ${C(`"${who}"`)} to ${C("\"tent\"")}? ${next.length > 1 ? `Two links begin there, to ${and(next.map(x => C(`"${x}"`)))}. The next ${C("pop()")} takes the newest chain.` : next.length ? `One link begins there, to ${C(`"${next[0]}"`)}.` : "No link begins there any more."}`
            : !next.length ? dead : { otters: `${C(pair("otters-scouts"))} is a group in a group. What the scouts may do, the otters may do too, so this chain gets longer.`, scouts: `${C(pair("scouts-hut"))} ${group}`, club: `${C(pair("club-tent"))} ${group}`, hut: `${C(pair("hut-tent"))} is like a file in a folder. Here, whoever may open the folder may open what's in it.` }[here];
          const Q = first ? { q: { e: n > 1 ? `${up(NUM[n])} lines are crossed out. Does ${X} still get the tent?` : n ? `"${up(SAY[cut[0]])}" is crossed out. Does ${X} still get the tent?` : `There's no line from ${X} straight to the tent. Does ${he} get it?`, c: n > 1 ? `${up(NUM[n])} links are removed. What does ${W} get for the tent?` : n ? `${C(pair(cut[0]))} is removed. What does ${W} get for the tent?` : `There's no link ${C(pair(who + "-tent"))}. What does ${W} get for the tent?` },
            opts: n ? opt(["Yes, there's still a chain of lines", "200, there's still a chain"], ["No, no chain of lines is left", "403, no chain is left"]) : opt(["Yes, if a chain of lines leads there", "200, if a chain of links leads there"], [`No, somebody has to write down ${his} name for it`, "403, somebody has to give this user the right"]), a: can[who] ? 0 : 1,
            why: !n ? { e: "A line doesn't have to name the person. A right can also come from a group, or from the place where a thing lies.", c: "A right doesn't have to name the user. It can also come from a group, or from the folder that a file lies in." }
              : can[who] ? { e: "A crossed-out line only breaks the chains that need it. One whole chain is enough for a yes.", c: "A removed link only breaks the chains that need it. One whole chain is enough for a 200." }
                : { e: `Every chain from ${X} needed a crossed-out line. And without a chain, the answer is no.`, c: `Every chain from ${W} needed a removed link. And without a chain, the answer is 403.` } } : null;
          add(first ? [23, 8, ...go] : go, s, E, K, Q); first = false;
        });
        if (!can[who]) { s.at = "answer"; s.q2 = "no"; s.here = who; s.lines = [];
          add([9, 17, 24], s, "No line is left to try, and your finger hasn't reached the tent. Nobody has written \"no\". But nobody has written \"yes\" either, so you say no.", `${C("chains")} is empty, and no chain has reached ${C("\"tent\"")}. No link says "no". But none says "yes" either, so the answer is ${C("403")}: deny by default.`); }
      }
      s.at = "end"; s.end = true; s.here = null; s.lines = card === "yes" && can[who] ? steps(can[who]) : [];
      const lost = ["aiko", "luis"].filter(w => !can[w]), others = lost.filter(w => w !== who), L = and(lost.map(w => NAME[w])), LC = and(lost.map(w => C(w))), N = can.nino, two = lost.length > 1, its = two ? "their chains" : lost.length ? `${HE[lost[0]][1]} chain` : "", hit = [["nino-club", "club-tent"], ["nino-otters", "otters-scouts", "scouts-hut", "hut-tent"]].some(L => L.some(k => cut.includes(k)));
      let E, K;
      if (card === "no") {
        E = can[who] ? `In your book, a chain leads from ${X} to the tent. But you can't know if this is ${X}, so you can't say yes. Press "Who are you?" to give ${him} the card back.` : `In your book, no chain leads from ${X} to the tent. But you can't know if this is ${X}, so you say neither yes nor no. Press "Who are you?" to give ${him} the card back.`;
        K = `With a cookie, ${W} would get ${C(can[who] ? "200" : "403")}. Without one, the server can't know who is asking, so it's ${C("401")}. Press ${C("authentication")} to send the cookie again.`;
      } else if (who === "nino") {
        E = N ? n ? `${hit ? `You've broken one of Nino's chains, but there's another: he still gets the tent ${through(N)}.` : `Nino's chains don't need ${n > 1 ? "these lines" : "this line"}, so he still gets the tent.`}${lost.length ? ` And now ${L} can't get it any more.` : ""} Cross out another line, or press one again to bring it back.` : "So Nino gets his third tent. Aiko and Luis may have it too, and they need it. Now press a line to cross it out: can you stop Nino, but not the other two?"
          : lost.length ? `Nino can't get the tent any more. But ${L} can't either, because ${its} needed a crossed-out line too. Press a line again to bring it back.` : "That's it! No chain leads from Nino to the tent any more, and Aiko and Luis still get it. There were two chains, so one line wasn't enough.";
        K = N ? n ? `${hit ? `One chain of ${W} is broken, but there's another: ${C(py(N))} still gives ${C("200")}.` : `The chains of ${W} don't need ${n > 1 ? "these links" : "this link"}, so it's still ${C("200")}.`}${lost.length ? ` And now ${LC} ${two ? "get" : "gets"} ${C("403")}.` : ""} Remove another link, or press one again to bring it back.` : `So ${W} gets ${C("200")}, and ${C("aiko")} and ${C("luis")} do too. Now press a link to remove it: can you get ${C("403")} for ${W}, but not for the other two?`
          : lost.length ? `${W} gets ${C("403")} now. But so ${two ? "do" : "does"} ${LC}, because ${its} needed a removed link as well. Press a link again to bring it back.` : `That's it! There's no chain from ${W} to the tent any more, and ${C("aiko")} and ${C("luis")} still get ${C("200")}. There were two chains, so one link wasn't enough.`;
      } else {
        E = (can[who] ? `${X} gets the tent, ${through(can[who])}.` : `This is really ${X}, and still ${he} gets no tent, because no chain leads there.`) + (N ? ` And Nino gets it ${can[who] ? "too" : "all the same"}. Can you stop him, but not the other two?` : lost.length ? `${!others.length ? " Nino can't get it either." : can[who] ? ` But Nino and ${NAME[others[0]]} can't get it any more.` : " The other two can't get it either."} Press a line again to bring it back.` : " And Nino can't get it any more. That's it!");
        K = (can[who] ? `${W} gets ${C("200")}, by ${C(py(can[who]))}.` : `This is really ${W}, and still the answer is ${C("403")}, because there's no chain to the tent.`) + (N ? ` And ${C("nino")} gets ${C("200")}${can[who] ? " too" : " all the same"}. Can you stop him, but not the other two?` : lost.length ? `${!others.length ? ` ${C("nino")} gets ${C("403")} too.` : can[who] ? ` But ${C("nino")} and ${C(others[0])} get ${C("403")} now.` : ` The other two get ${C("403")} too.`} Press a link again to bring it back.` : ` And ${C("nino")} gets ${C("403")} now. That's it!`);
      }
      add(card === "no" ? [20, 21] : can[who] ? [12] : [17], s, E, K);
      return [card === "no" ? 401 : can[who] ? 200 : 403, can[who], WHO.map(w => can[w] ? 200 : 403), WHO.map(w => ["hut", "tent"].filter(t => search(w, t, cut)))];
    },
    draw(s, { inp, code: c }) {
      const v = c ? 1 : 0, { who, cut } = inp, X = { nino: [180, 64], aiko: [74, 64], luis: [276, 64], otters: [180, 142], scouts: [74, 142], club: [276, 142], hut: [74, 218], tent: [276, 218] };
      const PIC = { nino: "child", aiko: "woman", luis: "man", otters: "people", scouts: "people", club: "people", hut: "barn", tent: "tent" }, LAB = { nino: "top", aiko: "top", luis: "top", otters: "right", scouts: "left", club: "right", hut: "left", tent: "right" };
      const wait = s.next.map(x => x[x.length - 1]), good = w => w === "nino" ? !s.can[w] : !!s.can[w];
      const nodes = Object.keys(X).map(k => {
        const man = WHO.includes(k), no = inp.card === "no" && k === who, cls = s.end ? man ? no ? "" : good(k) ? "ok" : "bad" : s.lines.some(l => l.split("-").includes(k)) ? "seen" : "" : s.here === k ? "on" : s.at !== "look" && s.at !== "answer" ? "" : wait.includes(k) ? "wait" : s.seen.includes(k) ? "seen" : "";
        return { k, x: X[k][0], y: X[k][1], pw: 38, pic: PIC[k], lab: LAB[k], v: c ? k : NAME[k], cls, ...(man ? { sub: s.end ? no ? c ? "401" : "no card" : c ? s.can[k] ? "200" : "403" : s.can[k] ? "gets it" : "no tent" : k === who && s.at !== "book" ? c ? "asks" : "wants it" : "", tap: k, lbl: `${NAME[k]}${s.end && !no ? s.can[k] ? ", gets the tent" : ", doesn't get the tent" : ""}. Press to let ${HE[k][2]} ask` } : {}) };
      });
      const edges = LINKS.map(([a, b], i) => { const k = KEYS[i], off = cut.includes(k); return { a, b, k, dir: true, v: off ? "x" : undefined, cls: off ? "dim" : s.lines.includes(k) ? "on" : s.next.some(ch => ch[ch.length - 2] === a && ch[ch.length - 1] === b) && !s.end ? "wait" : "", tap: k, lbl: off ? `${c ? "Removed" : "Crossed out"}: ${SAY[k]}. Press to bring it back` : `${up(SAY[k])}. Press to ${c ? "remove" : "cross out"} this ${c ? "link" : "line"}` }; });
      const q1 = s.q1 === null ? [s.at === "ask" ? "your first question" : "comes first", "who is asking?"] : s.q1 === "yes" ? [`${NAME[who]}, by the card`, `who = "${who}"`] : ["no card", "who = None: 401"];
      const q2 = s.q2 === "yes" ? ["a chain: yes", "a chain: 200"] : s.q2 === "no" ? ["no chain: no", "no chain: 403"] : s.q1 === "no" ? ["not asked", "not asked"] : s.at === "look" ? ["follow the lines", "find_chain(…)"] : ["comes second", "may they?"];
      return [
        { t: "cells", k: "two", cap: c ? "Two questions for every request" : "Your two questions", items: [
          { k: "q1", pic: "idcard", v: c ? "authentication" : "Who are you?", sub: q1[v], cls: s.at === "ask" || s.at === "card" ? "on" : s.q1 ? "seen" : "", tap: "card", lbl: c ? `Authentication: ${q1[1]}. Press to ${inp.card === "yes" ? "drop" : "send"} the cookie` : `Who are you? ${q1[0]}. Press to ${inp.card === "yes" ? "take the card away" : "give the card back"}` },
          { k: "q2", pic: "notebook", v: c ? "authorisation" : "May you have it?", sub: q2[v], cls: s.at === "look" || s.at === "answer" ? "on" : s.q2 ? "seen" : s.q1 === "no" ? "dim" : "" }] },
        { t: "graph", k: "book", h: 246, mw: 480, can: c ? "Press a link to remove it" : "Press a line to cross it out", alt: c ? "Users, groups and things, with the links between them" : "People, groups and things in your book, with lines between them", nodes, edges },
        { t: "list", k: "pile", kind: "stack", more: true, cap: c ? "chains, the newest one on top" : "Where you could still look, the next one on top", items: s.next.map(ch => ({ v: c ? ch.join(", ") : NAME[ch[ch.length - 1]], k: ch[ch.length - 1] })), empty: c ? "[]" : "nothing left" },
        { t: "table", k: "all", more: true, cap: c ? "listing(who): what each one sees in a list" : "Who may use what", cols: [c ? "who" : "", "hut", "tent"], rows: WHO.map(w => ({ k: w, pic: PIC[w], cells: [c ? w : NAME[w], ...["hut", "tent"].map(t => search(w, t, cut) ? "yes" : "no")] })) },
      ];
    },
    tap(k, s, inp) { if (k === "card") inp.card = inp.card === "yes" ? "no" : "yes"; else if (WHO.includes(k)) { inp.who = k; inp.card = "yes"; } else inp.cut = KEYS.filter(x => x === k ? !inp.cut.includes(k) : inp.cut.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Stop Nino, so that Aiko and Luis still get the tent", c: "Get 403 for nino, but still 200 for aiko and luis" }, ok: x => x.end && !x.s.can.nino && !!x.s.can.aiko && !!x.s.can.luis, by: { inp: { who: "nino", card: "yes", cut: ["nino-otters", "nino-club"] } } },
      { n: { e: "Find a case where somebody may have the tent, and still you can't say yes", c: "Get a 401 for somebody who may have the tent" }, ok: x => x.end && x.inp.card === "no" && !!x.s.can[x.inp.who], by: { inp: { who: "aiko", card: "no", cut: [] } } },
      { n: { e: "Cross out only two lines, so that nobody gets the tent any more", c: "Remove only two links, so that nobody gets the tent any more" }, ok: x => x.end && x.inp.cut.length === 2 && WHO.every(w => !x.s.can[w]), by: { inp: { who: "nino", card: "yes", cut: ["scouts-hut", "club-tent"] } } },
    ],
    think: ["Ask two questions, always in this order: <b>who is asking?</b> And then: <b>may they do this, with this thing?</b> A yes to the first says nothing about the second.", "Ask of every right: where does it come from? If your program can show the chain, you can find a wrong one.", "Before you take a right away, look for all the chains. And check who else needs the same link.", "A list needs the same check as a single thing. Otherwise somebody finds in the search what they may not open."],
    life: ["At the airport, your passport says who you are. Only your boarding pass says that you may get on this plane.", "Your neighbour has a spare key to your flat. Whoever waters the plants at the neighbour's can get into your flat too.", "Somebody moves to another team but stays in the old group. Months later, this group still opens the old files to them."],
    map: [["The card with a photo", "The cookie: <code>SESSIONS.get(cookie)</code> says who is asking"], ["\"First show me your card\"", "<code>401</code>: logging in would help"], ["\"No\", because no chain leads there", "<code>403</code>: logging in again as the same user wouldn't help"], ["A line in your book", "A pair in <code>LINKS</code>. A system that decides by such links uses ReBAC"], ["The Otters are scouts", "A group in a group: <code>(\"otters\", \"scouts\")</code>"], ["The tent lies in the hut", "A file in a folder: here, whoever may open the folder may open the file"], ["Your finger follows the lines", "<code>find_chain</code>, a search through a graph"], ["Nobody has written \"yes\"", "Deny by default: <code>return None</code>"]],
    limit: "Your book knows only one right, and it can't say \"everybody but Nino\". Real systems keep apart who may read, change or share something, and a rule says which links pass on which right. Some can also store a no that beats every yes. Often there are conditions too, such as the time of day. With millions of links, a server often prepares parts of the answer or remembers them for a short time. Until that time is over, a right that you've taken away may still work. And real cookies are long and random, so that nobody can guess one.",
    py: inp => `cut = ${JSON.stringify(inp.cut)}
links = [l for l in LINKS if "-".join(l) not in cut]
answer = lend(${inp.card === "no" ? "None" : { nino: '"c1"', aiko: '"c2"', luis: '"c3"' }[inp.who]}, "tent", links)
RESULT = [answer, find_chain("${inp.who}", "tent", links), [lend(c, "tent", links) for c in SESSIONS], [listing(w, links) for w in SESSIONS.values()]]`,
  });
})();
// ==== sec.csrf ====
// Cross-site request forgery: a farmer goes by the name on your box, and a friend drops in a note too (a form from another page that arrives with your cookie). The learner changes the farmer's rule, the place of the box and the false note, and sees which checks have a hole.
(() => {
  const C = t => `<code>${t}</code>`, opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c })), after = (L, x) => L[(L.indexOf(x) + 1) % L.length];
  const SITE = "farm.example", RU = ["cookie", "if_sent", "any", "session"], TK = ["none", "aaaa", "p3Zw"], PG = ["games.example", "blog.farm.example"], SS = ["None", "Lax"];
  const WORD = { k7Qx: "moonboat", none: "no word", aaaa: "pineapple", p3Zw: "teaspoon" }, RULE = { cookie: "only the name", if_sent: "no wrong word", any: "any real word", session: "only your word" };
  // the same three functions as in the Python: which cookie goes along, does the token fit, what does the server answer
  const send = (page, same) => same === "Lax" && page !== SITE && !page.endsWith("." + SITE) ? null : "c-12";
  const fits = (token, rule) => rule === "cookie" || (rule === "if_sent" ? ["none", "k7Qx"] : rule === "any" ? ["k7Qx", "p3Zw"] : ["k7Qx"]).includes(token);
  const order = (page, token, inp) => send(page, inp.same_site) === null ? 401 : fits(token, inp.rule) ? 200 : 403;
  const said = (a, n) => ({ 200: `200 ${n} cabbages`, 401: "401 who are you?", 403: "403 not from our form" })[a];

  PLAY({
    id: "sec.csrf",
    name: { e: "Forty cabbages at your door. Who ordered them?", c: "The cookie is yours. Was the order your idea?" },
    story: { e: "A farmer brings you vegetables. What you want goes on a note, into the box with your name. Your friend Milo knows that.", c: "You're logged in at farm.example. In another tab, you open a page where Milo has hidden a form that orders from the farm." },
    task: { e: "See how Milo orders in your name. Then press the farmer until only your own notes count.", c: "See how Milo's page orders in your name. Then press the server until only your own form counts." },
    press: { e: "Press the farmer for another rule. You can also press Milo, his word and your box.", c: "Press the server for another rule. You can also press Milo's page, its csrf and your cookie." },
    watch: { e: "What does the farmer know about a note, and what can't she know?", c: "What does the cookie tell the server, and what doesn't it tell?" },
    got: { e: "The name on the box only says whose box a note was in, not who wrote it. So the farmer needs something that Milo can't know: he can drop notes in, but he can't look into your kitchen.", c: "The cookie only says whose browser sent a form, not which page started it. So the server needs something that Milo's page can't know: it can send forms, but it can't read the farm's pages." },
    quiz: { q: { e: "Another farmer has no boxes. You hand her your note yourself and show your card each time. Can Milo still order in your name with a note?", c: "Another site uses no cookies. Its own script adds <code>Authorization: Bearer …</code> to each request. Can Milo's hidden form still order in your name?" },
      opts: [{ e: "Yes, if he knows your word", c: "Yes: the browser adds this header too" }, { e: "Yes, if he drops it at the right place", c: "Yes, if he knows the right address" }, { e: "No: nothing puts your name on his note", c: "No: nothing adds this header to his form" }], a: 2,
      why: { e: "The trick only works where your name gets onto a note by itself. Here you have to show your card, and you don't do that for Milo.", c: "A form can't send this header, and the browser doesn't add it by itself, as it does with a cookie. So his form arrives without a login." } },
    start: { rule: "cookie", token: "aaaa", page: "games.example", same_site: "None" },
    inputs: [
      { k: "rule", n: { e: "The farmer's rule", c: "rule" }, t: "pick", opts: RU.map(r => [r, { e: RULE[r], c: r }]) },
      { k: "token", n: { e: "Milo's word", c: "csrf" }, t: "pick", opts: TK.map(t => [t, { e: WORD[t], c: t === "none" ? "None" : t }]) },
      { k: "page", n: { e: "Milo is", c: "page" }, t: "pick", opts: PG.map((p, i) => [p, { e: ["in the street", "in the house"][i], c: p }]) },
      { k: "same_site", n: { e: "Your box stands", c: "same_site" }, t: "pick", opts: SS.map((x, i) => [x, { e: ["in the street", "in the hallway"][i], c: x }]) },
    ],
    tries: [
      { n: { e: "No wrong word gets through, so Milo leaves his out", c: "A wrong token is refused, so Milo sends none" }, inp: { rule: "if_sent", token: "none", page: "games.example", same_site: "None" } },
      { n: { e: "Your box stands in the hallway", c: "The cookie has SameSite=Lax" }, inp: { rule: "cookie", token: "aaaa", page: "games.example", same_site: "Lax" } },
      { n: { e: "Only your own word counts", c: "Only the token of this session counts" }, inp: { rule: "session", token: "aaaa", page: "games.example", same_site: "None" } },
    ],
    random(r) { const pick = L => L[Math.floor(r() * L.length)], [rule, token] = pick([["cookie", "none"], ["cookie", "p3Zw"], ["if_sent", "none"], ["if_sent", "p3Zw"], ["any", "p3Zw"], ["any", "aaaa"], ["session", "p3Zw"], ["session", "none"]]); return { rule, token, page: pick(PG), same_site: pick(SS) }; },
    hint: { e: "You can also press Milo, his word and your box in the picture. <b>Details</b> shows which of his tricks get through.", c: "You can also press Milo's page, its <code>csrf</code> and your cookie in the picture. <b>Details</b> shows the answers to all six forms." },
    code: R`from hmac import compare_digest  # compares in constant time

SITE = "farm.example"
SESSIONS = {"c-12": {"user": "you", "csrf": "k7Qx"},
            "c-30": {"user": "milo", "csrf": "p3Zw"}}

def send(page, form, same_site):
    cookie = "c-12"  # your browser adds it itself
    same = page == SITE or page.endswith("." + SITE)
    if same_site == "Lax" and not same:
        cookie = None  # another site started it
    return cookie, form

def fits(token, right, rule):
    if rule == "cookie":  # looks at nothing else
        return True
    if rule == "if_sent":  # refuses only a wrong one
        return token is None or token == right
    if rule == "any":  # any token it has given out
        return token in [s["csrf"] for s in SESSIONS.values()]
    return token is not None and compare_digest(token, right)

def order(cookie, form, rule):
    session = SESSIONS.get(cookie)
    if session is None:
        return "401 who are you?"
    if not fits(form.get("csrf"), session["csrf"], rule):
        return "403 not from our form"
    return f"200 {form['cabbages']} cabbages"`,
    run(inp, add) {
      const { rule, token, page, same_site } = inp, hall = same_site === "Lax", inside = page !== PG[0], goes = send(page, same_site) !== null, ans = order(page, token, inp), no = token === "none", w = `"${WORD[token]}"`, W = w[0] + w[1].toUpperCase() + w.slice(2), T = C(token);
      const FIT = { cookie: [15, 16], if_sent: [15, 17, 18], any: [15, 17, 19, 20], session: [15, 17, 19, 21] }[rule], s = { who: null, at: "start", you: {}, max: {}, end: false };
      add(null, s, hall ? "Your box stands in the hallway now, behind the front door. The farmer has a key, so every Friday she can still take the notes out and bring what they say." : "Your box stands in the street, in front of your house. Every Friday, the farmer takes the notes out of it and brings what they say.",
        `You're logged in at ${C(SITE)}, so your browser has a cookie: ${C("c-12")}. ${hall ? `It adds this cookie to your orders by itself. But with ${C("SameSite=Lax")}, it leaves the cookie out when another site starts a ${C("POST")}.` : "It adds this cookie to your orders by itself, whichever page sends the form."}`);
      s.who = "you"; s.at = "write"; s.you.note = true;
      add(null, s, `You want two cabbages, so you take a page from the pad in your kitchen. The farmer has printed a word on it that only you two know: "moonboat".`,
        `You order two cabbages. The form on ${C(SITE)} has a hidden field ${C("csrf")}, with a random value that only this page and the server know: ${C("k7Qx")}.`);
      s.at = "put"; s.you.name = true;
      add([8, 9, 10, 12], s, `You drop the note into your box. The name is on the box, not on the note.`, `You press Order, and your browser sends the form. It adds ${C("c-12")} by itself: the cookie isn't a part of the form.`);
      s.at = "word"; s.you.ans = 200;
      add([24, 25, 27, ...FIT, 29], s, { cookie: `The farmer sees your name on the box. She looks at nothing else, so you get two cabbages.`, if_sent: `The farmer sees your name on the box, and there's no wrong word on the note. So you get two cabbages.`, any: `The farmer sees your name on the box, and she finds "moonboat" in her book of all words. So you get two cabbages.`, session: `The farmer sees your name on the box. In her book, the word for this box is "moonboat", and that's on the note. So you get two cabbages.` }[rule],
        { cookie: `The server looks up the cookie and finds your session. The rule ${C("cookie")} looks at nothing else, so you get two cabbages.`, if_sent: `The server looks up the cookie and finds your session. ${C("k7Qx")} isn't a wrong token, so you get two cabbages.`, any: `The server looks up the cookie and finds your session. ${C("k7Qx")} is a token that it has given out, so you get two cabbages.`, session: `The server looks up the cookie and finds your session. Its token is ${C("k7Qx")}, the same as in the form, so you get two cabbages.` }[rule]);

      s.who = "max"; s.at = "write"; s.max.note = true;
      add(null, s, `${inside ? "Your friend Milo is visiting your neighbours, so he's in the house." : "Your friend Milo walks past."} For fun, he writes a note: 40 cabbages. ${no ? "He doesn't know your word, so he leaves it out." : token === "aaaa" ? "He knows that every pad has a word, so he makes one up: \"pineapple\"." : "It's a page from his own pad, so there's a real word on it: \"teaspoon\"."}`,
        `${inside ? `You read an old blog of the farm, ${C(page)}. Milo has got into it, and has hidden a form there that orders 40 cabbages.` : `In another tab, you open ${C(page)}. Milo has hidden a form there that orders 40 cabbages from the farm.`} ${no ? `He doesn't know your token, so his form has no ${C("csrf")}.` : token === "aaaa" ? `For ${C("csrf")}, he has made up a value: ${T}.` : `He's a customer too, so his ${C("csrf")} is a real token, his own: ${T}.`}`);
      s.at = "put"; s.max.name = goes ? 1 : -1;
      add([8, 9, 10, ...(goes ? [] : [11]), 12], s, !goes ? `Your box stands behind the front door, and Milo can't get in. So he sticks his note on the farmer's truck.` : hall ? `The front door keeps people in the street out, but Milo is in the house already. He drops his note into your box, and now it has your name too.` : `He drops it into your box. He didn't have to steal anything: the name is on the box, so now his note has your name too.`,
        !goes ? `The page sends the form off by itself. It comes from another site, and your cookie has ${C("SameSite=Lax")}. So your browser sends the form, but leaves the cookie out.` : hall ? `The page sends the form off by itself. ${C(page)} and ${C(SITE)} are one site, so ${C("Lax")} doesn't help here: your browser adds the cookie.` : `The page sends the form off by itself. It goes to the farm, so your browser adds your cookie. Milo has never seen this cookie, and he doesn't need to.`,
        !goes ? { q: { e: "Your box stands behind the front door now. Milo sticks his note on the farmer's truck. What does the farmer find?", c: `Your cookie has ${C("SameSite=Lax")}, and the form is on ${C(page)}. What does your browser do with this form?` }, opts: opt(["A note with your name", "It sends it with your cookie"], ["No note at all", "It doesn't send it at all"], ["A note without a name", "It sends it without your cookie"]), a: 2, why: { e: "The name is on the box, and this note was never in it.", c: "SameSite only decides about the cookie. The form still reaches the server, but for the server, nobody is logged in." } }
          : hall ? { q: { e: "Your box stands behind the front door now, and Milo is visiting your neighbours. Can he drop his note in?", c: `Your cookie has ${C("SameSite=Lax")}, and the form is on ${C(page)}. Does your browser add the cookie?` }, opts: opt(["No: the front door is shut", "No: it's another page than the farm's shop"], ["No: only you can reach your box", "No: Milo doesn't know your cookie"], ["Yes: he's in the house already", "Yes: both belong to the same site"]), a: 2, why: { e: "So the hallway is safer than the street, but it isn't safe. Neighbours and their visitors get that far too.", c: "Both names end in farm.example, so they are one site. They are two origins, but SameSite doesn't look at that." } }
            : { q: { e: "What does Milo need, so that the farmer takes his note for yours?", c: "What does Milo need, so that the server takes his form for yours?" }, opts: opt(["Your handwriting, so that it looks real", "Your password, to log in as you"], rule === "cookie" ? ["Only your box: he drops the note in", "Only a form: your browser adds the cookie"] : ["Your box, and a way past her rule", "A form, and a way past the rule"], ["A copy of the sign with your name", "A copy of your cookie, to send it himself"]), a: 1, why: { e: "Your name comes from the box, so Milo needs nothing from your flat for that. A better lock on your door wouldn't help.", c: "Your browser adds the cookie, so Milo doesn't have to read it. HttpOnly and HTTPS keep others from reading a cookie, so they don't help here." } });
      s.at = "name"; if (!goes) s.max.ans = 401;
      add(goes ? [24, 25] : [24, 25, 26], s, goes ? `The farmer takes the note out of the box with your name. She knows whose box it was in, but she can't know who wrote it.` : `This note wasn't in a box, so there's no name with it. The farmer doesn't know who wants the cabbages, and throws it away.`,
        goes ? `The cookie is real, so the server finds your session. The cookie says whose browser sent the form, but not which page started it.` : `Without a cookie, there's no session. The server doesn't know who wants the cabbages, so it answers ${C("401")}.`,
        goes ? { q: { e: "This note was in the box with your name. What does the farmer know for certain?", c: "The form comes with your real cookie. What does the cookie tell the server?" }, opts: opt(["That it was in your box, and no more", "Only that your browser sent it"], ["That you wrote it yourself", "That you pressed Order"], ["That you want to pay for it", "That it comes from the farm's own page"]), a: 0, why: { e: "A real name on the box doesn't make the note real. For that, there has to be something on the note that only you can know.", c: "A real cookie doesn't make the order real. For that, there has to be something in the form that only the farm's own page can know." } } : null);
      if (goes) {
        s.at = "word"; s.max.ans = ans;
        const away = { e: "throws the note away", c: `answers ${C("403")}` }, come = { e: "40 more cabbages are on their way", c: "40 more cabbages go on your bill" };
        const E = { cookie: no ? `There's no word on the note. But the farmer only looks at the name, so ${come.e}.` : `${W} isn't your word. But the farmer only looks at the name, so ${come.e}.`,
          if_sent: no ? `There's no word on the note, so there's no wrong word on it either. The farmer's rule has nothing against it, and ${come.e}.` : token === "aaaa" ? `${W} isn't your word. So it's a wrong word, and the farmer ${away.e}.` : `${W} is a real word, but it isn't yours. So it's a wrong word here, and the farmer ${away.e}.`,
          any: no ? `There's no word on the note, so there's nothing that the farmer could find in her book. She ${away.e}.` : token === "aaaa" ? `The farmer looks for ${w} in her book of all words. It isn't there, so she ${away.e}.` : `The farmer looks for ${w} in her book of all words. It's there, because Milo is a customer too. So ${come.e}.`,
          session: no ? `With this rule, the right word has to be there, and there's none. So the farmer ${away.e}.` : token === "aaaa" ? `In the farmer's book, the word for this box is "moonboat", not ${w}. So she ${away.e}.` : `In the farmer's book, the word for this box is "moonboat". ${W} belongs to Milo's box, so she ${away.e}.` }[rule];
        const K = { cookie: no ? `There's no ${C("csrf")} in this form. But the rule ${C("cookie")} doesn't look at it, so ${come.c}.` : `${T} isn't your token. But the rule ${C("cookie")} doesn't look at it, so ${come.c}.`,
          if_sent: no ? `${C("token")} is ${C("None")}, so the server doesn't compare anything. This rule lets the form through, and ${come.c}.` : token === "aaaa" ? `${T} isn't the token of your session, so the server ${away.c}.` : `${T} is a real token, but not the one of your session. So the server ${away.c}.`,
          any: no ? `${C("token")} is ${C("None")}, and that isn't in the list. So the server ${away.c}.` : token === "aaaa" ? `The server has never given out ${T}, so it ${away.c}.` : `The server has given out ${T}, to Milo. This rule doesn't ask whose token it is, so ${come.c}.`,
          session: no ? `With this rule, there has to be a token, and there's none. So the server ${away.c}.` : token === "aaaa" ? `The token of your session is ${C("k7Qx")}, not ${T}. So the server ${away.c}.` : `The token of your session is ${C("k7Qx")}. ${T} belongs to Milo's session, so the server ${away.c}.` }[rule];
        const why = { q: { e: "Milo can drop notes into your box. Why doesn't he write the right word on them?", c: "Milo's page can send any form to the farm. Why doesn't it send the right token?" }, opts: opt(["He'd need your handwriting for that", "A page can't send hidden fields to another site"], ["He doesn't know that there's a word", "It doesn't know that there's a token"], ["He can't look into your kitchen", "It can't read the pages of farm.example"]), a: 2, why: { e: "From outside, he can put something in. But he can't read what lies in your kitchen, and that makes the word so useful.", c: "A page may send a form to another origin, but it can't read that origin's pages, unless the server allows it. So it never learns your token." } };
        const Q = { if_sent: { none: { q: { e: "The farmer throws away every note with a wrong word. What does she do with a note that has no word?", c: `The server refuses every wrong ${C("csrf")}. What does it answer when a form has none?` }, opts: opt(["She throws it away", "403, because the token is missing"], ["She brings the cabbages", "200, and the cabbages come"], ["She asks you first", "401, because nobody is logged in"]), a: 1, why: { e: "If you get past a check by writing nothing, it isn't a good check. So always try it with nothing, too.", c: "This mistake turns up in real programs: the check only runs when there is a token. So always test it without one, too." } }, aaaa: why,
          p3Zw: { q: { e: "\"Teaspoon\" is a real word, from Milo's own pad. Does it get past the rule \"no wrong word\"?", c: `${T} is a real token, but it's Milo's own. Does it get past the rule ${C("if_sent")}?` }, opts: opt(["No: it isn't your word", "No: it isn't your token"], ["Yes: it's a real word", "Yes: it's a real token"]), a: 0, why: { e: "This rule stops every word but yours. But Milo doesn't have to write a word at all.", c: "This rule stops every token but yours. But Milo doesn't have to send a token at all." } } },
        any: { none: { q: { e: "Now a word has to be in the farmer's book. What does she do with a note that has no word?", c: `This rule takes any token that was given out. What does the server answer when there's no ${C("csrf")}?` }, opts: opt(["She brings the cabbages", "200, and the cabbages come"], ["She throws it away", "403, because None isn't in the list"]), a: 1, why: { e: "So it no longer helps to leave the word out. But your word isn't the only one in her book.", c: "So it no longer helps to send no token. But yours isn't the only one in the list." } }, aaaa: why,
          p3Zw: { q: { e: "\"Teaspoon\" is from Milo's own pad, and it's in the farmer's book of all words. What happens?", c: `${T} is a real token, but it's Milo's own. This rule takes any token that was given out. What does the server answer?` }, opts: opt(["She throws the note away: it isn't your word", "403, because it isn't your token"], ["She brings the cabbages, on Milo's bill", "200, on Milo's bill"], ["She brings the cabbages, on your bill", "200, on your bill"]), a: 2, why: { e: "She only asks if the word is in her book, not whose word it is. And the name on the box is still yours.", c: "It only asks if the token was given out, not to whom. And the cookie is still yours." } } },
        session: { none: { q: { e: "Now the farmer wants to see the word for your box. What does she do with a note that has no word?", c: `Now the server wants to see the token of your session. What does it answer when there's no ${C("csrf")}?` }, opts: opt(["She throws it away: the right word is missing", "403, because the right token is missing"], ["She brings the cabbages: there's no wrong word", "200, because there's no wrong token"]), a: 0, why: { e: "The farmer doesn't look for something wrong any more. She asks for the one word that is right, and everything else is out.", c: "The server doesn't look for something wrong any more. It asks for the one token that is right, and everything else is out." } }, aaaa: why,
          p3Zw: { q: { e: "\"Teaspoon\" is a real word, from Milo's own pad. Now the farmer looks up the word for your box. What happens?", c: `${T} is a real token, but it's Milo's own. Now the server compares it with the token of your session. What does it answer?` }, opts: opt(["She brings the cabbages: it's a real word", "200, because it's a real token"], ["She throws it away: it's for another box", "403, because it belongs to another session"]), a: 1, why: { e: "Every customer has a real word. It only helps with the box that it belongs to.", c: "Every customer has a real token. It only helps with the session that it belongs to." } } } };
        add([27, ...FIT, ans === 200 ? 29 : 28], s, E, K, rule === "cookie" ? null : Q[rule][token]);
      }
      s.who = null; s.at = "end"; s.end = true;
      const E = !goes ? `Friday: two cabbages, as you wanted, because nobody can reach your box from the street now. But what if Milo is in the house? Press him to see.`
        : { cookie: `Friday: 42 cabbages, and all of them are on your bill. The farmer only asks whose box it was. Press her to give her a better rule.`,
          if_sent: no ? `Friday: 42 cabbages! The farmer throws away wrong words, so Milo has left the word out. This rule has a hole: press her for another one.` : `Friday: two cabbages, because ${token === "aaaa" ? `${w} is a wrong word` : `${w} is a real word, but not yours`}. Can Milo still get past this rule? Press his word to try.`,
          any: token === "p3Zw" ? `Friday: 42 cabbages! Milo has used the word from his own pad, and the farmer doesn't ask whose it is. Press her for another rule.` : `Friday: two cabbages, because ${no ? "there's no word on Milo's note, and the farmer only takes words from her book" : `${w} isn't in the farmer's book`}. But whose words are in it? Press Milo's word to try another one.`,
          session: `That's it: two cabbages! Only the word for your box counts, and it lies in your kitchen. Milo can drop in notes, but he can't see this word.` }[rule];
      const K = !goes ? `Two cabbages, as you wanted, because a form on another site now comes without your cookie. But what if the page belongs to the same site? Press Milo's page to see.`
        : { cookie: `You get 42 cabbages, and all of them are on your bill. The server only asks whose cookie it is. Press it to give it a better rule.`,
          if_sent: no ? `42 cabbages! The server refuses wrong tokens, so Milo has sent none. This rule has a hole: press the server for another one.` : `Two cabbages, because ${token === "aaaa" ? `${T} is a wrong token` : `${T} is a real token, but not yours`}. Can Milo still get past this rule? Press his ${C("csrf")} to try.`,
          any: token === "p3Zw" ? `42 cabbages! Milo has sent his own token, and the server doesn't ask whose it is. Press the server for another rule.` : `Two cabbages, because ${no ? "Milo has sent no token, and the server only takes those that it has given out" : `the server has never given out ${T}`}. But who else has got a token? Press Milo's ${C("csrf")} to try another one.`,
          session: `That's it: two cabbages! Only the token of your session counts, and it's in the farm's own form. Milo's page can send forms, but it can't read that one.` }[rule];
      add([goes ? FIT[FIT.length - 1] : 11], s, E, K);
      return [said(200, 2), said(ans, 40), TK.map(t => PG.map(p => said(order(p, t, inp), 40)))];
    },
    draw(s, { inp, code: c }) {
      const v = c ? 1 : 0, hall = inp.same_site === "Lax", inside = inp.page !== PG[0], goes = send(inp.page, inp.same_site) !== null, ans = order(inp.page, inp.token, inp), all = ans === 200, me = s.who === "you", max = s.who === "max", reads = s.at === "name" || s.at === "word", note = c ? "form" : "note";
      const P = { max: inside ? [66, 54] : [66, 154], box: hall ? [188, 54] : [184, 154], you: [299, 54], farmer: hall ? [188, 154] : [300, 154] };
      const pt = (k, x, y) => ({ k, x, y, hide: true }), wall = (a, b, t, cls) => ({ a, b, k: a + b, v: t, cls });
      const nodes = [pt("a", 6, 12), pt("b", 234, 12), pt("c", 354, 12), pt("d", 6, 116), pt("e", 234, 116), pt("f", 354, 116), pt("g", 6, 218), pt("h", 354, 218), pt("out", P.box[0], 109), pt("in", 277, 57),
        { k: "you", x: P.you[0], y: P.you[1], pw: 40, pic: c ? "browser" : "person", v: c ? SITE : "you", sub: c ? "csrf: k7Qx" : "pad: moonboat", cls: me && s.at === "write" ? "on" : "" },
        { k: "max", x: P.max[0], y: P.max[1], pw: 40, pic: c ? "browser" : "child", v: c ? inp.page : "Milo", sub: c ? "by Milo" : "pad: teaspoon", cls: max && s.at === "write" ? "on" : "", tap: "page", lbl: c ? `Milo's page: ${inp.page}. Press for another page` : `Milo is ${inside ? "in the house" : "in the street"}. Press to move him` },
        { k: "box", x: P.box[0], y: P.box[1], pw: 40, pic: c ? "idcard" : "box", v: c ? "your cookie" : "your box", sub: c ? `SameSite=${inp.same_site}` : s.end ? `${all ? 42 : 2} cabbages` : "", cls: s.end && !c ? all ? "bad" : "ok" : s.at === "put" && (me || goes) ? "on" : "", tap: "same_site", lbl: c ? `Your cookie, SameSite=${inp.same_site}. Press to change it` : `Your box stands ${hall ? "in the hallway" : "in the street"}. Press to move it` },
        { k: "farmer", x: P.farmer[0], y: P.farmer[1], pw: 40, pic: c ? "server" : "worker", v: c ? "server" : "farmer", sub: c ? `rule: ${inp.rule}` : RULE[inp.rule], cls: reads ? "on" : s.end ? all ? "bad" : "ok" : "", tap: "rule", lbl: c ? `The server's rule: ${inp.rule}. Press for another rule` : `The farmer's rule: ${RULE[inp.rule]}. Press for another rule` }];
      const edges = [wall("a", "b", c ? "same site, another origin" : "hallway of your house"), wall("b", "c", c ? "same origin" : "your flat"), wall("a", "d"), wall("b", "e"), wall("c", "f"), wall("d", "e", c ? undefined : "front door"), wall("e", "f"), wall("g", "h", c ? "the rest of the web" : "street", "dim"),
        { a: "in", b: "box", k: "yb", dir: true, cls: me && s.at === "put" ? "on" : "dim" }, { a: "max", b: goes ? "box" : "farmer", k: "mb", dir: true, cls: max && (s.at === "put" || !goes && reads) ? "on" : "dim" }, { a: hall ? "out" : "box", b: "farmer", k: "bf", dir: true, cls: reads && (me || goes) ? "on" : "dim" }];
      const msgs = me && s.at === "put" ? [{ k: "m1", a: "in", b: "box", v: note }] : me && reads ? [{ k: "m2", a: hall ? "out" : "box", b: "farmer", v: note }] : max && (s.at === "put" || reads && !goes) ? [{ k: "m3", a: "max", b: goes ? "box" : "farmer", v: note }] : max && reads ? [{ k: "m4", a: hall ? "out" : "box", b: "farmer", v: note }] : [];
      const row = (q, n, t, mine) => [{ v: !q.name ? "" : c ? q.name > 0 || mine ? "c-12" : "None" : q.name > 0 || mine ? "yours" : "none", cls: q.name ? s.at === "put" && (mine ? me : max) ? "on" : "seen" : "" }, { v: q.note ? n : "", cls: q.note ? "seen" : "" },
        { v: q.note ? c ? t === "none" ? "None" : t : WORD[t] : "", cls: !q.note ? "" : q.ans && q.ans !== 401 ? t === "k7Qx" ? "ok" : "bad" : "seen", ...(mine || !q.note ? {} : { tap: "token", lbl: c ? `Milo's csrf: ${t === "none" ? "None" : t}. Press for another one` : `Milo's word: ${WORD[t]}. Press for another one` }) },
        { v: !q.ans ? "" : c ? String(q.ans) : q.ans === 200 ? "yes" : "no", cls: q.ans ? (mine ? me : max) && reads ? "on" : "seen" : "" }];
      return [
        { t: "graph", k: "house", h: 228, mw: 480, can: c ? "Press the server for another rule" : "Press the farmer for another rule", alt: c ? "Your page, Milo's page, your cookie and the server" : "Your house, your box, Milo and the farmer", nodes, edges, msgs },
        { t: "grid", k: "notes", cap: c ? "What the server sees of the two forms" : "What the farmer sees of the two notes", rows: ["you", "Milo"], cols: c ? ["cookie", "\u00a0cabbages\u00a0", "csrf", "\u00a0answer"] : ["name", "wants", "word", "farmer"], cells: [row(s.you, 2, "k7Qx", true), row(s.max, 40, inp.token, false)] },
        { t: "grid", k: "tricks", more: true, cap: c ? "The answers to all six forms of Milo" : "Which of Milo's tricks get through now?", rows: TK.map(t => c ? t === "none" ? "None" : t : WORD[t]), cols: c ? ["another site", "\u00a0same site"] : ["in the street", "\u00a0in the house"], cells: TK.map(t => PG.map(p => { const a = order(p, t, inp); return { v: c ? String(a) : a === 200 ? "40 come" : "stopped", cls: a === 200 ? "bad" : "ok" }; })) },
      ];
    },
    tap(k, s, inp) { inp[k] = after({ rule: RU, token: TK, page: PG, same_site: SS }[k], inp[k]); return { inp }; },
    goals: [
      { n: { e: "Give the farmer the rule \"any real word\". Then get the 40 cabbages past her", c: "Give the server the rule \"any\". Then get the 40 cabbages past it" }, ok: x => x.end && x.inp.rule === "any" && x.s.max.ans === 200, by: { inp: { rule: "any", token: "p3Zw", page: "games.example", same_site: "None" } } },
      { n: { e: "Put your box into the hallway. Then find a way for Milo's note to get through all the same", c: "Give the cookie SameSite=Lax. Then find a way for Milo's form to get through all the same" }, ok: x => x.end && x.inp.same_site === "Lax" && x.s.max.ans === 200, by: { inp: { rule: "cookie", token: "aaaa", page: "blog.farm.example", same_site: "Lax" } } },
      { n: { e: "Put Milo into the house, with his real word. Stop him by a rule that also stops a note without a word", c: "Put Milo's page on the same site, with his real token. Stop it by a rule that also stops a missing token" }, ok: x => x.end && x.inp.page === PG[1] && x.inp.token === "p3Zw" && x.s.max.ans === 403 && !fits("none", x.inp.rule), by: { inp: { rule: "session", token: "p3Zw", page: "blog.farm.example", same_site: "Lax" } } },
    ],
    think: ["Ask two things about every request that changes something: <b>whose browser</b> sent it, and <b>which page</b> started it? A cookie only answers the first one.", "Look for what a stranger's page can't know. It can send a form to your site, but it can't read your site's pages. So put a random value into your own form, and you can tell the two apart.", "Test a check three times: with a wrong value, with no value, and with a real value that belongs to somebody else.", "Use more than one layer: the token check of your framework, <code>SameSite</code>, and no change by <code>GET</code>. One day, somebody forgets one of them."],
    life: ["You leave your phone on the table, unlocked, and a friend posts something. It comes from your account, but it wasn't your idea.", "In a café, somebody calls: one more ice cream for table 5! The table is real. But did anybody at table 5 order it?", "Before a large payment, many banks ask you again in their own app. So a form on a stranger's page isn't enough."],
    map: [["The box with your name", "Your browser with the cookie <code>c-12</code>: what it sends to the farm counts as yours"], ["A note in the box", "A form that arrives with your cookie"], ["Milo in the street", "A page of another site, <code>games.example</code>"], ["Milo in the house", "A page of the same site, but of another origin, <code>blog.farm.example</code>"], ["The box in the street or in the hallway", "<code>SameSite=None</code> or <code>SameSite=Lax</code>"], ["The word on your pad", "<code>csrf</code>, the random token in the farm's own form"], ["Milo can't look into your kitchen", "A page can't read the pages of another origin"], ["The farmer and her rule", "<code>order</code> on the server, with <code>fits</code>"]],
    limit: "In the story, Milo brings his note himself. On the web, your own browser sends it, because his page tells it to. Real tokens are long and random: these are short, so that you can read them. With <code>Lax</code>, the cookie still goes along when you follow a link, so a <code>GET</code> must never order anything. Many servers also read the headers <code>Origin</code> and <code>Sec-Fetch-Site</code>, in which the browser says where a request comes from. And if Milo's code runs on the farm's own page (XSS), he stands in your kitchen: then the word doesn't help any more.",
    py: inp => `same_site, rule = ${JSON.stringify(inp.same_site)}, ${JSON.stringify(inp.rule)}
def form(n, token):
    return {"cabbages": n} if token == "none" else {"cabbages": n, "csrf": token}
own = order(*send(SITE, form(2, "k7Qx"), same_site), rule)
forged = order(*send(${JSON.stringify(inp.page)}, form(40, ${JSON.stringify(inp.token)}), same_site), rule)
RESULT = [own, forged, [[order(*send(p, form(40, t), same_site), rule) for p in ${JSON.stringify(PG)}] for t in ${JSON.stringify(TK)}]]`,
  });
})();
// ==== sec.passwords ====
// A stolen password table as four jars of sauce: one pot checks every jar until each label names an extra of its own, a slow recipe makes every guess expensive, and a popular secret is out first all the same.
(() => {
  const C = t => `<code>${t}</code>`, two = (e, c) => ({ e, c: c === undefined ? e : c }), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], num = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, up = t => t[0].toUpperCase() + t.slice(1);
  const WHO = ["Mia", "Leo", "Zoe", "Sam"], KEYS = WHO.map(w => w.toLowerCase()), ALL = [0, 1, 2, 3], WORD = ["none", "one", "two", "three", "four"];
  // the first four are the rival's notebook, in this order. The last one isn't in it
  const IDEAS = ["honey", "lemon", "apple", "plum", "coffee"], WORDS = ["12345", "admin", "hello", "tiger", "9 owls ate my jam"], KNOWN = 4, short = i => i < KNOWN ? WORDS[i] : "9 owls…";
  const EXTRA = ["nuts", "milk", "egg", "soy"], SALT = ["a7", "f2", "t5", "w8"], SLOW = 1000;

  // PBKDF2 with HMAC-SHA-256 for short texts: the same numbers as hashlib.pbkdf2_hmac
  const K = [], H0 = []; for (let n = 2; K.length < 64; n++) { let i = 2; while (i * i <= n && n % i) i++; if (i * i <= n) continue; const f = x => (x % 1) * 4294967296 | 0; if (H0.length < 8) H0.push(f(Math.sqrt(n))); K.push(f(Math.cbrt(n))); }
  const rot = (x, n) => x >>> n | x << 32 - n, bytes = t => [...t].map(x => x.charCodeAt(0));
  const block = (h, m) => {
    const w = m.slice(); for (let i = 16; i < 64; i++) w[i] = w[i - 16] + (rot(w[i - 15], 7) ^ rot(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 7] + (rot(w[i - 2], 17) ^ rot(w[i - 2], 19) ^ w[i - 2] >>> 10) | 0;
    let [a, b, c, d, e, f, g, z] = h; for (let i = 0; i < 64; i++) { const x = z + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + (e & f ^ ~e & g) + K[i] + w[i] | 0, y = (rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + (a & b ^ a & c ^ b & c) | 0; z = g; g = f; f = e; e = d + x | 0; d = c; c = b; b = a; a = x + y | 0; }
    return [a, b, c, d, e, f, g, z].map((x, i) => x + h[i] | 0);
  };
  const pack = (b, len) => { const w = Array(16).fill(0); b.forEach((x, i) => w[i >> 2] |= x << 24 - i % 4 * 8); if (len) { w[b.length >> 2] |= 128 << 24 - b.length % 4 * 8; w[15] = len * 8; } return w; };
  const pbkdf2 = (pw, salt, rounds) => {
    const key = v => block(H0, pack(bytes(pw)).map(x => x ^ v)), I = key(0x36363636), O = key(0x5c5c5c5c), full = h => h.concat(128 << 24, 0, 0, 0, 0, 0, 0, 96 * 8);
    let u = block(O, full(block(I, pack(bytes(salt).concat(0, 0, 0, 1), 68 + salt.length)))), out = u;
    for (let i = 1; i < rounds; i++) { u = block(O, full(block(I, full(u)))); out = out.map((x, k) => x ^ u[k]); }
    return out.map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
  };
  const roomy = (w, len) => { const n = len - w.length, a = n >> 1; return "\u00a0".repeat(a) + w + "\u00a0".repeat(n - a); };   // a little air between the names of the columns
  const made = {}, digest = (i, salt, rounds) => { const k = i + "|" + salt + "|" + rounds; return made[k] = made[k] || pbkdf2(WORDS[i], salt, rounds); };

  // the attack: idea after idea, jar after jar. What has been cooked once is never cooked again
  const attack = (saved, salts, rounds) => {
    const known = {}, pots = [], out = {};
    for (let g = 0; g < KNOWN; g++) for (const j of ALL) {
      if (j in out) continue;
      const key = g + "|" + salts[j]; if (!known[key]) { known[key] = { n: pots.length + 1, g, j, jars: [], fit: [], hash: digest(g, salts[j], rounds) }; pots.push(known[key]); }
      const p = known[key]; p.jars.push(j); if (p.hash === saved[j]) { out[j] = p.n; p.fit.push(j); }
    }
    return { pots, out };
  };
  const CODE = R`from hashlib import pbkdf2_hmac

GUESSES = ["12345", "admin", "hello", "tiger"]

def digest(password, salt, rounds):
    result = pbkdf2_hmac("sha256", password.encode(),
                         salt.encode(), rounds)
    return result.hex()

def save(users, salts, rounds):      # what the site keeps
    table = {}
    for name, password in users.items():
        salt = salts[name]
        table[name] = salt, digest(password, salt, rounds)
    return table

def attack(table, rounds):           # what the thief does
    known, found = {}, {}
    for guess in GUESSES:
        for name, (salt, saved) in table.items():
            if name in found:
                continue
            key = guess, salt
            if key not in known:             # never twice
                known[key] = digest(guess, salt, rounds)
            if known[key] == saved:
                found[name] = guess
    return found, len(known)`;
  const T = CODE.split("\n"), at = (...L) => L.map(t => T.findIndex(l => l.includes(t)) + 1), SAVE = at("table = {}", "for name, password", "salt = salts", "table[name] =", "result = pbk", "return result"), JAR = at("for name, (salt", "key = guess", "not in known", "known[key] = d", "result = pbk", "return result", "== saved"), IDEA = at("for guess").concat(JAR), FOUND = at("found[name] ="), DONE = at("return found");

  PLAY({
    id: "sec.passwords",
    name: { e: "A rival has a spoonful of your sauce. Is the secret out?", c: "Salt and slow hash: what a stolen password table gives away" },
    story: { e: "Four food stands, one sauce, and each adds a secret ingredient. A rival has a spoonful of each, and a notebook of popular ideas.", c: "A password table has leaked. It holds only hashes, but the thief also has a list of popular passwords." },
    task: { e: "See what the rival finds out with each pot. Then press a jar to change its secret ingredient.", c: "See what the thief finds out with each hash. Then press a user to change the password." },
    press: { e: "Press a jar to give that stand another secret ingredient.", c: "Press a user to give them another password." },
    watch: { e: "How many jars can the rival check with one pot? In the notebook, the same number means the same pot.", c: "How many rows can the thief check with one hash? The same letters in a column were calculated only once." },
    got: ({ label }) => label === "own" ? { e: "Nobody can take a sauce apart, but anybody can cook a guess and compare. A different extra on each label means a new pot for each jar, and with a slow recipe, each pot takes a day. Popular ideas still come first.", c: "Nobody can turn a hash back, but anybody can hash a guess and compare. A <code>salt</code> for each user means a new hash for each row, and with many <code>rounds</code>, each hash is slow. Popular passwords still come first." }
      : { e: "If the extra is the same everywhere, it goes into the rival's pot too, and one pot checks all the jars again. What counts isn't the extra, but that every label has a different one.", c: "If the <code>salt</code> is the same for everybody, the thief hashes it along, and one hash checks all the rows again. What counts isn't the salt, but that every user has a different one." },
    quiz: { q: { e: "A hundred stands all add the same very rare extra, and it's on every label. How many pots does the rival need to check one idea everywhere?", c: "A site has 100 users and one long, random salt for all of them. How many hashes does a thief need to check one guess for all 100?" },
      opts: [two("One pot", "One hash"), two("A hundred pots", "A hundred hashes"), two("Too many: nobody can guess such a rare extra", "Too many: nobody can guess such a long salt")], a: 0,
      why: { e: "Nobody has to guess it, because it's on the label. The rival adds it once, and tastes the pot next to all hundred jars. An extra doesn't have to be rare. It has to be different at every stand.", c: "Nobody has to guess it, because it's saved in the table. The thief hashes it along once and compares the result with all 100 rows. A salt only slows this down if every user has a different one." } },
    start: { mia: "honey", leo: "plum", zoe: "honey", sam: "coffee", label: "own" },
    inputs: KEYS.map((k, j) => ({ k, n: { e: `${WHO[j]}'s secret`, c: `Password of ${k}` }, t: "pick", opts: IDEAS.map((v, i) => [v, { e: v, c: WORDS[i] }]) }))
      .concat({ k: "label", n: { e: "The extra on the labels", c: "The salts" }, t: "pick", opts: [["own", { e: "different at each stand", c: "one for each user" }], ["same", { e: "nuts for everybody", c: "the same for everybody" }]] }),
    tries: [
      { n: { e: "Everybody adds nuts", c: "One salt for everybody" }, inp: { mia: "honey", leo: "plum", zoe: "honey", sam: "coffee", label: "same" } },
      { n: { e: "Four stands, one secret", c: "Four users, one password" }, inp: { mia: "lemon", leo: "lemon", zoe: "lemon", sam: "lemon", label: "own" } },
    ],
    random(r) { const one = () => IDEAS[[0, 0, 0, 1, 1, 2, 3, 3, 4, 4][Math.floor(r() * 10)]], [mia, leo, zoe, sam] = [one(), one(), one(), one()]; return { mia, leo, zoe, sam, label: r() < .85 ? "own" : "same" }; },
    hint: { e: "Press a jar, or choose the secrets here. On the last step, you see at once on which day each one is out.", c: "Press a user, or choose the passwords here. On the last step, you see at once with which hash each one is found." },
    code: CODE,
    run(inp, add) {
      const sec = KEYS.map(k => IDEAS.indexOf(inp[k])), own = inp.label === "own", none = ALL.map(() => ""), salts = own ? SALT : ALL.map(() => SALT[0]), extra = own ? EXTRA : ALL.map(() => EXTRA[0]), res = [];
      const s = { ph: 0, pots: [], cell: {}, out: {}, tot: [0, 0], saved: [], end: false };
      const start = (ph, sl, rounds) => { s.ph = ph; s.saved = sec.map((i, j) => digest(i, sl[j], rounds)); const w = attack(s.saved, sl, rounds); res.push([[Object.fromEntries(Object.keys(w.out).map(Number).sort((a, b) => w.pots[w.out[a] - 1].n - w.pots[w.out[b] - 1].n || a - b).map(j => [KEYS[j], WORDS[sec[j]]])), w.pots.length], s.saved.map(h => h.slice(0, 4))]); return w; };
      const cook = ps => { s.pots = ps; for (const p of ps) for (const j of p.jars) { s.cell[j + "-" + p.g] = [p.n, p.hash.slice(0, 4), p.fit.includes(j)]; if (p.fit.includes(j)) s.out[j] = p.n; } }, lines = (ps, L = IDEA) => L.concat(ps.some(p => p.fit.length) ? FOUND : []);
      const whose = L => and(L.map(j => WHO[j] + "'s")), user = L => and(L.map(j => C(KEYS[j])));
      const rest = L => L.length === 4 ? "all four" : `the ${WORD[L.length]} that are left`, notE = L => `different from ${L.length > 2 ? rest(L) : whose(L)}`, notC = L => `different from ${L.length > 2 ? rest(L) : `the hash${L.length > 1 ? "es" : ""} of ${user(L)}`}`;
      const news = (n, w, gone) => { const was = Object.keys(s.out).length > n; return n === 4 ? `all four ${w}s are ${gone}` : n === 1 ? `one ${was ? "more " : ""}${w} is ${gone}` : `${WORD[n]} ${was ? "more " : ""}${w}s are ${gone}`; }, secrets = n => news(n, "secret", "out"), found = n => news(n, "password", "found"), like = f => f.length === 4 ? "all four sauces taste" : `${whose(f)} sauce${f.length > 1 ? "s taste" : " tastes"}`;

      // 1: nothing extra in any jar, so one pot checks all of them
      let W = start(0, none, 1);
      add(SAVE, s, "Only you can see the secrets under the jars. The rest of the recipe is the same everywhere, and the rival knows it. Nobody can take a cooked sauce apart, but anybody can cook one with a popular idea, which takes a minute, and see if it tastes the same.",
        `Only you can see the passwords here. The thief sees ${C("saved")}, a hash that nobody can turn back into a password. But the thief has the same function: hash a popular password, and see if the result is in the table.`);
      W.pots.forEach((p, i) => {
        cook([p]); const f = p.fit, n = f.length, idea = IDEAS[p.g], word = C(WORDS[p.g]);
        if (!i) add(lines([p]), s, `The rival cooks one pot with ${idea} and tastes it next to all four jars. ${!n ? `It's like none of them. One pot, and ${idea} is ruled out for everybody.` : `It's just like ${n === 4 ? "all of them" : whose(f)}. One pot, and ${secrets(n)}.`}`,
          `${C("digest")} runs once for ${word}, and the result is compared with all four rows. ${!n ? `It's equal to none of them. One hash, and ${word} is ruled out for everybody.` : `It's equal for ${n === 4 ? "all of them" : user(f)}. One hash, and ${found(n)}.`}`,
          { q: { e: `The rival has cooked one pot with ${idea}. How many jars can it be compared with?`, c: `The thief has calculated one hash, for ${word}. How many rows can it be compared with?` }, opts: [two("Only one jar", "Only one row"), two("All four jars", "All four rows"), two("None: nobody can take a sauce apart", "None: nobody can turn a hash back")], a: 1,
            why: { e: "Nobody has to take a sauce apart. Cooking is the work, tasting is quick. So one pot checks every jar, and with a thousand stands it would still be one pot.", c: "Nobody has to turn a hash back. Hashing is the work, comparing is quick. The same password has the same hash for every user, so with a million users it would still be one hash." } });
        else add(lines([p]), s, n ? `The next pot is for ${idea}, and ${like(f)} just like it. ${up(secrets(n))}.` : i === 1 ? `The next pot is for ${idea}. It's ${notE(p.jars)}. Again, one pot was enough to know that.` : `A pot with ${idea} is no help either: it's ${notE(p.jars)}.`,
          n ? `The next hash is for ${word}, and it's equal for ${user(f)}. ${up(found(n))}.` : i === 1 ? `The next hash is for ${word}. It's ${notC(p.jars)}. Again, one hash was enough to know that.` : `The hash for ${word} is no help either: it's ${notC(p.jars)}.`);
      });
      s.tot[0] = W.pots.length; const outA = Object.keys(W.out).length;

      // 2: an extra on every label
      s.pots = []; s.cell = {}; s.out = {}; W = start(1, salts, 1);
      const sum = [`${up(WORD[s.tot[0]])} ${s.tot[0] === 1 ? "pot" : "pots"}, and ${outA ? `${outA === 4 ? "all four" : WORD[outA] + " of four"} secrets ${outA === 1 ? "is" : "are"} out` : "no secret is out"}.`, `${up(WORD[s.tot[0]])} ${s.tot[0] === 1 ? "hash" : "hashes"}, and ${outA ? `${outA === 4 ? "all four" : WORD[outA] + " of four"} passwords ${outA === 1 ? "is" : "are"} found` : "no password is found"}.`];
      add(SAVE, s, `${sum[0]} Now a new start: ${own ? "every stand puts in one more thing, each a different one," : "all four stands put nuts in"} and print${own ? "s it" : " that"} on the label, for people with allergies. The rival can read that too.`,
        `${sum[1]} Now a new start: ${own ? `every user gets a random ${C("salt")} of their own` : `everybody gets the same ${C("salt")}`}, and it's hashed together with the password. It's saved in the open, because the site needs it again at every login.`);
      const first = W.pots[0], asked = {}, label = own ? { q: { e: "The rival can read every label. Do the extras help anyway?", c: "The thief can read every salt. Do the salts help anyway?" }, opts: [two("No, because they aren't secret"), two("Yes, one pot now checks only one jar", "Yes, one hash now checks only one row"), two("Yes, the rival has to guess the extra as well", "Yes, the thief has to guess the salt as well")], a: 1, why: { e: "An extra doesn't have to be secret, only different. What was cooked for one label says nothing about another, and nothing can be cooked before the rival has seen the labels.", c: "A salt doesn't have to be secret, only different. A hash made with one says nothing about another, and nothing can be calculated before the thief has seen the table." } }
        : { q: { e: "All four labels say \"nuts\". How many jars can one pot be compared with now?", c: `All four rows have the salt ${C(SALT[0])}. How many rows can one hash be compared with now?` }, opts: [two("Only one jar", "Only one row"), two("All four jars", "All four rows")], a: 1, why: { e: "The rival puts nuts in the pot as well, and one pot checks every jar again.", c: "The thief hashes the same salt along, and one hash checks every row again." } };
      for (let g = 0; g < KNOWN; g++) {
        const ps = W.pots.filter(p => p.g === g), idea = IDEAS[g], word = C(WORDS[g]); if (!ps.length) break;
        if (!own) {
          const p = ps[0], f = p.fit, n = f.length; cook([p]);
          add(lines(ps), s, p === first ? `The rival cooks one pot with ${idea} and nuts, and it checks all four jars. ${n ? `It tastes just like ${n === 4 ? "all of them" : whose(f)}, so ${secrets(n)}.` : `It's like none of them, so ${idea} is ruled out for everybody.`} The nuts don't cost the rival a single pot more than before.` : n ? `One pot with ${idea} and nuts, and ${like(f)} just like it: ${secrets(n)}.` : g === 1 ? `One pot with ${idea} and nuts. It's ${notE(p.jars)}. Again, one pot was enough to know that.` : `A pot with ${idea} and nuts is no help either: it's ${notE(p.jars)}.`,
            p === first ? `The thief hashes ${word} with ${C(SALT[0])}, and that one hash checks all four rows. ${n ? `It's equal for ${n === 4 ? "all of them" : user(f)}, so ${found(n)}.` : `It's equal to none of them, so ${word} is ruled out for everybody.`} This salt doesn't cost the thief a single hash more than before.` : n ? `One hash for ${word} and ${C(SALT[0])}. It's equal for ${user(f)}: ${found(n)}.` : g === 1 ? `One hash for ${word} and ${C(SALT[0])}. It's ${notC(p.jars)}. Again, one hash was enough to know that.` : `The hash for ${word} and ${C(SALT[0])} is no help either: it's ${notC(p.jars)}.`, p === first ? label : null);
        } else if (!g) for (const p of ps) {
          const j = p.j, fit = p.fit.length > 0, w = WHO[j], x = EXTRA[j], twin = ALL.find(k => k < j && k in s.out && sec[k] === sec[j]); cook([p]);
          add(lines([p], j ? JAR : IDEA), s,
            !j ? `${w}'s label says ${x}, so the rival puts ${x} in the pot as well. ${fit ? "It tastes the same: this secret is out." : `It tastes different, so ${w} doesn't use ${idea}.`} But this pot doesn't help with the other jars, because none of them has ${x} in it.`
              : fit && twin !== undefined ? `${w} uses ${idea} just like ${WHO[twin]}, but ${x} and ${EXTRA[twin]} make two different sauces. Only a pot of its own, with ${x}, gives ${w}'s secret away.`
                : `For ${w}'s jar, the rival has to cook again: ${idea}, but with ${x}. ${fit ? "It tastes the same, so this secret is out." : `It tastes different, so ${w}'s secret isn't ${idea}.`}${j === 3 ? ` That's ${WORD[ps.length]} pots for one idea. Before, one was enough.` : ""}`,
            !j ? `${C(KEYS[j])} has the salt ${C(SALT[j])}, so the thief hashes ${word} with it. ${fit ? "It's equal: this password is found." : `It's different, so the password isn't ${word}.`} But this hash doesn't help with the other rows, because none of them has the salt ${C(SALT[j])}.`
              : fit && twin !== undefined ? `${C(KEYS[j])} and ${C(KEYS[twin])} have the same password, but ${C(SALT[j])} and ${C(SALT[twin])} make two different hashes. Only a hash with ${C(SALT[j])} gives it away.`
                : `${C(KEYS[j])} has another salt, so the thief has to hash ${word} again, with ${C(SALT[j])}. ${fit ? "It's equal, so this password is found." : `It's different, so the password isn't ${word}.`}${j === 3 ? ` That's ${WORD[ps.length]} hashes for one guess. Before, one was enough.` : ""}`,
            p === first ? label : fit && twin !== undefined && !asked.twin ? (asked.twin = 1, { q: { e: `${WHO[twin]}'s secret is out: ${idea}. ${w} uses ${idea}, too. Does the rival know that now?`, c: `The thief has found the password of ${C(KEYS[twin])}. ${C(KEYS[j])} has the same one. Does the thief know that now?` }, opts: [two("Yes, the two sauces taste the same", "Yes, the two hashes are the same"), two("No, the two sauces taste different", "No, the two hashes are different")], a: 1, why: { e: `There's ${EXTRA[twin]} in one and ${x} in the other. Nobody can tell from the taste that both have ${idea} in them.`, c: "The salts are different, so the hashes are different. Nobody can tell from the table that the passwords are the same." } }) : null);
        } else {
          cook(ps); const f = ps.flatMap(p => p.fit), n = f.length, k = ps.length, last = g === KNOWN - 1;
          add(lines(ps), s, `${up(idea)}: ${k === 1 ? `one more pot, for ${WHO[ps[0].j]}'s jar` : `${WORD[k]} more pots, one for each jar that isn't solved yet`}. ${n ? `${k === 1 ? "It tastes" : like(f).replace(/^a/, "A")} the same, so ${secrets(n)}.` : k === 1 ? "It tastes different." : k === 2 ? "Neither of them tastes the same." : "None of them tastes the same."}${g === 1 && k > 1 ? " No pot can be used for two jars, because no two labels are the same." : last ? ` That was the last idea: ${num(W.pots.length, "pot")} in all. Without the extras, it was ${s.tot[0]}.` : ""}`,
            `${word}: ${k === 1 ? `one more hash, for ${C(KEYS[ps[0].j])}` : `${WORD[k]} more hashes, one for each row that isn't solved yet`}. ${n ? `${k === 1 ? "It's equal" : n === 1 ? `One of them is equal, for ${user(f)}` : `${n === k ? k === 2 ? "Both are" : `All ${WORD[k]} are` : `${up(WORD[n])} of them are`} equal, for ${user(f)}`}, so ${found(n)}.` : k === 1 ? "It's different." : k === 2 ? "Neither of them is equal." : "None of them is equal."}${g === 1 && k > 1 ? " No hash can be used for two rows, because no two salts are the same." : last ? ` That was the last guess: ${W.pots.length} hashes in all. Without the salts, it was ${s.tot[0]}.` : ""}`);
        }
      }
      s.tot[1] = W.pots.length;

      // 3: the same attack once more, but every pot takes a day
      const N = s.tot[1]; s.pots = []; W = start(2, salts, SLOW); s.cell = {}; for (const p of W.pots) for (const j of p.jars) s.cell[j + "-" + p.g] = [p.n, p.hash.slice(0, 4), p.fit.includes(j)]; s.out = W.out;
      add(SAVE, s, `Then the stands change the recipe: now a sauce has to cook for a whole day before it tastes right. They cook one pot a day anyway. The rival needs one for every guess: ${num(N, "day")} instead of ${num(N, "minute")}.`,
        `Then the site makes its hash slow: with ${C(`rounds = ${SLOW}`)}, each hash takes 1,000 rounds, one after the other. The site needs one hash for each login. The thief needs one for every guess: ${(N * SLOW).toLocaleString("en-GB")} rounds instead of ${N}.`,
        { q: { e: "From now on, a sauce has to cook for a whole day before it tastes right. Who does that slow down more?", c: `From now on, a hash takes ${C("rounds = 1000")} instead of 1. Who does that slow down more?` }, opts: [two("The stands: they cook every day", "The site: people log in all day"), two("The rival: every guess costs a pot", "The thief: every guess costs a hash"), two("Both the same")], a: 1, why: { e: "A stand knows its own secret, so one pot a day is enough. The rival has to guess, and every wrong guess costs a day, too.", c: "Somebody who logs in knows the password, so one hash is enough. The thief has to guess, and every wrong guess costs a slow hash, too." } });

      const L = Object.keys(s.out).map(Number).sort((a, b) => s.out[a] - s.out[b] || a - b), safe = ALL.filter(j => !(j in s.out)), f = L[0], days = L.length ? s.out[L[L.length - 1]] : 0; s.end = true;
      add(DONE, s, `${!L.length ? `Nobody uses an idea from the notebook, so ${num(N, "day")} of cooking ${N === 1 ? "was" : "were"} for nothing.` : `${sec[f] === 0 ? `But ${WHO[f]}'s honey is the first idea in the notebook, so it's out on day ${s.out[f]} all the same.` : `The first secret that comes out is ${WHO[f]}'s ${IDEAS[sec[f]]}, on day ${s.out[f]}, because it's number ${sec[f] + 1} in the notebook.`} ${safe.length ? `Coffee isn't in there at all, so ${whose(safe)} secret${safe.length === 1 ? " is" : "s are"} still safe.` : `All four are in there, so all four are out by day ${days}.`}`} Press a jar and change a secret.`,
        `${!L.length ? `No password is in ${C("GUESSES")}, so all ${W.pots.length} hashes were for nothing.` : `${sec[f] === 0 ? `But ${C(WORDS[0])} is the first guess, so ${C(KEYS[f])} is found with hash ${s.out[f]} all the same.` : `The first one that is found is ${C(KEYS[f])}, with hash ${s.out[f]}, because ${C(WORDS[sec[f]])} is guess number ${sec[f] + 1}.`} ${safe.length ? `The password${safe.length === 1 ? "" : "s"} of ${user(safe)} ${safe.length === 1 ? "isn't" : "aren't"} in ${C("GUESSES")}, so ${safe.length === 1 ? "it isn't" : "they aren't"} found.` : `All four are in ${C("GUESSES")}, so all four are found.`}`} That's why a site should also refuse popular passwords. Press a user and change one.`);
      return res;
    },
    draw(s, { inp, code: c }) {
      const own = inp.label === "own", X = [46, 135, 225, 314], sec = KEYS.map(k => IDEAS.indexOf(inp[k])), ex = j => (c ? SALT : EXTRA)[own ? j : 0], name = j => c ? KEYS[j] : WHO[j];
      const nodes = [], edges = [], idle = s.ph === 2 ? { pic: "hourglass", v: c ? "one hash" : "one pot", sub: c ? "1,000 rounds" : "a whole day" } : { pic: c ? "thief" : "cook", v: c ? "the thief" : "the rival", sub: s.ph ? c ? "sees the salts" : "reads the labels" : c ? "has the table" : "has a spoonful of each" }, wide = s.pots.length === 1 && s.pots[0].jars.length > 1;
      if (!s.pots.length) nodes.push({ k: "who" + s.ph, x: 180, y: 64, pw: 44, lab: "top", ...idle });
      for (const p of s.pots) {
        const k = "p" + s.ph + "-" + p.n;
        nodes.push({ k, x: wide || !s.ph ? 180 : X[p.j], y: 64, pw: 44, pic: c ? "gear" : "pan", lab: "top", v: `${c ? "hash" : "pot"} ${p.n}`, sub: c ? WORDS[p.g] + (s.ph ? " + " + ex(p.j) : "") : IDEAS[p.g] + (s.ph ? " + " + ex(p.j) : ""), cls: "on" });
        for (const j of p.jars) edges.push({ k: k + "-" + j, a: k, b: "j" + j, v: p.fit.includes(j) ? c ? "equal" : "same" : "no", cls: p.fit.includes(j) ? "ok" : "" });
      }
      for (const j of ALL) {
        const out = j in s.out, day = s.ph === 2, sub = day ? out ? c ? `found: hash ${s.out[j]}` : `out on day ${s.out[j]}` : "not found" : s.ph ? c ? "salt " + ex(j) : "+ " + ex(j) : "";
        nodes.push({ k: "j" + j, x: X[j], y: 150, pw: 46, pic: c ? "idcard" : "jar", v: `${name(j)}: ${c ? short(sec[j]) : IDEAS[sec[j]]}`, sub, cls: out ? "bad" : day ? "ok" : "", tap: "j" + j, lbl: `${name(j)}: ${c ? WORDS[sec[j]] : IDEAS[sec[j]]}${s.ph ? `, ${c ? "salt" : "label:"} ${ex(j)}` : ""}${out ? c ? ", found" : ", the secret is out" : ""}. Press for another ${c ? "password" : "secret"}` });
      }
      const box = (j, g) => { const x = s.cell[j + "-" + g]; return x ? { v: c ? x[1] : x[0], cls: x[2] ? "ok" : s.pots.some(p => p.g === g && p.jars.includes(j)) ? "on" : "seen" } : { v: "", cls: j in s.out ? "dim" : "" }; };
      return [
        { t: "graph", k: "pots", h: 212, mw: 480, alt: c ? "What the thief hashes, and the rows it is compared with" : "The rival's pots, and the jars they are compared with", nodes, edges },
        { t: "grid", k: "notes", cap: c ? s.ph === 2 ? "Again, with 1,000 rounds for each hash" : "Each box: the hash of that guess (4 of 64 letters)" : s.ph === 2 ? "The rival's notebook: which day it was" : "The rival's notebook: which pot it was", rows: ALL.map(j => c ? `${KEYS[j]}: ${s.saved[j].slice(0, 4)}` : WHO[j]), cols: (c ? WORDS : IDEAS).slice(0, KNOWN).map(w => roomy(w, c ? 6 : 7)), cells: ALL.map(j => ALL.map(g => box(j, g))) },
        { t: "vars", k: "sum", more: true, items: [[c ? "hashes without a salt" : "Pots without extras", s.ph ? s.tot[0] : Object.values(s.cell).reduce((m, x) => Math.max(m, x[0]), 0)], [c ? "hashes with a salt" : "Pots with extras", s.ph === 2 ? s.tot[1] : s.ph ? Object.values(s.cell).reduce((m, x) => Math.max(m, x[0]), 0) : "?"], [c ? "rounds for one hash" : "One pot takes", c ? s.ph === 2 ? SLOW : 1 : s.ph === 2 ? "1 day" : "1 minute"]] },
        c && { t: "table", k: "db", more: true, cap: "The stolen table", cols: ["name", "salt", "saved"], rows: ALL.map(j => ({ k: "r" + j, cells: [KEYS[j], s.ph ? ex(j) : "none", s.saved[j].slice(0, 16) + "…"] })) },
      ];
    },
    tap(k, s, inp) { const j = KEYS[+k[1]]; inp[j] = IDEAS[(IDEAS.indexOf(inp[j]) + 1) % IDEAS.length]; return { inp }; },
    goals: [
      { n: { e: "Let the rival cook 16 pots with extras, and all of them for nothing", c: "Let the thief calculate 16 hashes with salts, and all of them for nothing" }, ok: x => x.end && x.result[1][0][1] === 16 && !Object.keys(x.result[1][0][0]).length, by: { inp: { mia: "coffee", leo: "coffee", zoe: "coffee", sam: "coffee", label: "own" } } },
      { n: { e: "All four secrets are in the notebook, one of them is lemon, and none is out in the first 7 days", c: "All four passwords are in GUESSES, one of them is admin, and none is found with the first 7 slow hashes" }, ok: x => x.end && KEYS.every(k => x.inp[k] !== "coffee") && KEYS.some(k => x.inp[k] === "lemon") && Object.values(x.s.out).every(n => n > 7), by: { inp: { mia: "apple", leo: "plum", zoe: "apple", sam: "lemon", label: "own" } } },
      { n: { e: "Without extras, let one single pot give away all four secrets", c: "Without salts, let one single hash give away all four passwords" }, ok: x => x.end && x.result[0][0][1] === 1 && Object.keys(x.result[0][0][0]).length === 4, by: { inp: { mia: "honey", leo: "honey", zoe: "honey", sam: "honey", label: "own" } } },
    ],
    think: ["Begin with the bad day: the table is stolen, and nobody limits the tries any more. Then ask two questions: <b>what does one guess cost, and how many accounts does it check?</b>", "A slow hash makes every guess expensive. A salt for each account makes sure that a guess checks only one of them. You need both, and a good library for Argon2id, scrypt or bcrypt gives you both.", "Neither of them saves a password that comes first in every list. So compare a new password with the leaked ones, and refuse it if it's among them."],
    life: ["Two people with the same password don't know it, and the site shouldn't know it either. If two entries in its table are the same, the salts are missing, or everybody has the same one.", "With WPA2 at home, your Wi-Fi password goes through 4,096 rounds of hashing, together with the name of the network. So a list that was made for one network name is useless for all others.", "When a site tells you that its passwords were stolen, the clock is running. Change yours there, and everywhere else where you've used the same one."],
    map: [["The secret ingredient", "The password"], ["The finished sauce in a jar", "<code>saved</code>, the hash in the table"], ["Nobody can take a sauce apart", "Nobody can calculate a hash backwards"], ["The notebook of popular ideas", "<code>GUESSES</code>, a list of popular passwords"], ["Cook one pot, then taste", "<code>digest(guess, salt, rounds)</code>, then compare with <code>saved</code>"], ["The extra on the label, different at each stand", "<code>salt</code>, saved in the open next to the hash"], ["A sauce that cooks for a whole day", "<code>rounds</code>, the work factor of a slow hash"]],
    limit: "You can often taste what's in a sauce, at least a little, and a nearly right one tastes nearly right. A hash gives no such hint: one different letter gives a completely different hash. The rest is small here: real lists have many millions of passwords, real salts are long and random, 1,000 rounds are far too few, and a slow hash takes a part of a second, not a day. And a thief has more than one stove: a graphics card calculates thousands of hashes at the same time. That's why Argon2id and scrypt also need a lot of memory for each hash.",
    py: inp => `users = {${KEYS.map(k => `"${k}": "${WORDS[IDEAS.indexOf(inp[k])]}"`).join(", ")}}
none = dict.fromkeys(users, "")
salts = dict(zip(users, ${JSON.stringify(inp.label === "own" ? SALT : ALL.map(() => SALT[0]))}))
RESULT = []
for chosen, rounds in ((none, 1), (salts, 1), (salts, ${SLOW})):
    table = save(users, chosen, rounds)
    RESULT.append([attack(table, rounds), [saved[:4] for salt, saved in table.values()]])`,
  });
})();
