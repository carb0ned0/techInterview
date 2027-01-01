// ==== data.intro ====
// Two teams get different numbers for the same children: follow every name from the sheets through notebook, list and photo, and see at which place the two numbers part.
(() => {
  const co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], opt = (...L) => L.map(([e, c]) => ({ e, c }));
  const DAYS = ["Mon", "Tue", "Wed", "Thu"], NEXT = { notebook: "list", list: "photo", photo: "notebook" };
  const WHERE = { notebook: { e: "the notebook", c: "raw" }, list: { e: "your list", c: "members" }, photo: { e: "the photo", c: "copy" } };
  // what is written on the two sheets, in the order in which it is copied: day, name, yes or no, place (0 school, 1 library)
  const linesOf = week => {
    const has = k => week.includes(k), late = has("late");
    return [[0, "Lea", 1, 0], [0, "Kai", 1, 0], [1, "Sam", 1, 0], has("twice") && [1, "Lea", 1, 1], !late && [1, "Zoe", 1, 1], [2, "Ivo", 1, 0], has("no") && [2, "Kai", 0, 0], late && [3, "Zoe", 1, 1]]
      .filter(Boolean).map(([d, n, yes, p], j) => ({ d, n, yes: !!yes, p, j }));
  };
  // the clean list: everybody once, and nobody whose last word is no
  const clean = L => { const out = []; for (const x of L) { const i = out.indexOf(x.n); if (x.yes && i < 0) out.push(x.n); if (!x.yes && i >= 0) out.splice(i, 1); } return out; };
  const work = inp => {
    const all = linesOf(inp.week), got = all.filter(x => !x.p || inp.lib === "yes"), T = { notebook: got.filter(x => x.yes).map(x => x.n), list: clean(got), photo: clean(got.filter(x => x.d < 3)) };
    const truth = clean(all), names = [...new Set(all.map(x => x.n))], cnt = (t, n) => T[t].filter(x => x === n).length;
    // everybody who gets too much or too little, and why
    const why = n => !got.some(x => x.n === n) ? "lost" : !truth.includes(n) ? "no" : cnt(inp.beds, n) > 1 || cnt(inp.food, n) > 1 ? "twice" : "late";
    const off = names.filter(n => [inp.beds, inp.food].some(t => cnt(t, n) !== +truth.includes(n))).map(n => ({ n, b: cnt(inp.beds, n), f: cnt(inp.food, n), t: +truth.includes(n), why: why(n) }));
    return { all, got, T, truth, names, cnt, off, b: T[inp.beds].length, f: T[inp.food].length, t: truth.length };
  };
  const kind = W => W.b !== W.f ? "differ" : W.off.length ? W.b === W.t ? "luck" : "same" : "right";
  const oneList = inp => inp.beds === "list" && inp.food === "list";

  PLAY({
    id: "data.intro",
    name: inp => { const W = work(inp); return { e: `${W.b} beds, ${W.f} pizzas. ${W.b === W.f ? "Is that right?" : "Who counted wrong?"}`, c: `Sales says ${W.b} members, finance says ${W.f}: trace them back` }; },
    story: { e: "Children may sleep at the fire station for a night. A sheet to sign up hangs at school, another one at the library.", c: "Users join and leave in an app and on a website. Two dashboards show how many members there are." },
    task: inp => { const W = work(inp); return W.b === W.f ? { e: "Both numbers are the same. Find out if they are right. Then press a team or the library.", c: "Both dashboards agree. Find out if they are right. Then press a dashboard or the web source." } : { e: "Find out why the two teams get different numbers. Then press a team to let it look somewhere else.", c: "Find out why the dashboards differ. Then press one of them to let it read another table." }; },
    press: { e: "Press a team: it looks at the next place. Press the library: your friend Tess stays away, or goes there again.", c: "Press a dashboard: it reads the next table. Press the web source to stop loading it, or to load it." },
    watch: { e: "Follow one name from top to bottom. At which place is it there twice, or not at all?", c: "Follow one user from top to bottom. In which table does it appear twice, or not at all?" },
    got(inp) {
      const k = kind(work(inp));
      if (k === "right" && oneList(inp)) return { e: "Both teams looked at the same list, and that list is kept right every evening: each child once, and nobody who said no. One good place for everybody is easier to look after than two numbers.", c: "Both dashboards read the same table, and one piece of code keeps it right: each user once, nobody who has left. That is a <b>single source of truth</b>." };
      if (k === "right") { const raw = inp.beds === "notebook" || inp.food === "notebook", old = inp.beds === "photo" || inp.food === "photo", L = (...t) => t.filter(Boolean).join(", or ");
        return { e: `This week, the places where the teams looked say the same as your list. That's luck: as soon as somebody ${L(raw && "signs up twice or says no", old && "signs up after the photo")}, a number is wrong.`, c: `This week, the tables that the dashboards read agree with ${co("members")}. That's luck: as soon as a user ${L(raw && "joins twice or leaves", old && "joins after the copy")}, a number is wrong.` }; }
      if (k === "luck") return { e: "The numbers were right, and the names were not. One name too many and one too few hide each other in a sum. So don't only compare numbers: follow the names.", c: "The totals were right, and the rows were not. One row too many and one too few hide each other in a total. So don't only compare totals: compare rows." };
      if (k === "same" && inp.lib !== "yes") return { e: "Both teams said the same, and both were wrong. Zoe's line was never copied, so she is missing in every place after that. Equal numbers prove little: follow a name from the very start.", c: "Both dashboards agreed, and both were wrong. Zoe's row was never loaded, so she is missing in every table. Agreement proves little: trace a user from the source." };
      if (k === "same") return { e: "Both teams said the same, and both were wrong: they looked at the same place, and it isn't the right one. Equal numbers prove little: follow a name from the very start.", c: "Both dashboards agreed, and both were wrong: they read the same table, and it isn't the right one. Agreement proves little: trace a user from the source." };
      return { e: "Nobody counted wrong. The teams looked at different places, and what is written there isn't the same. Follow one name from the sheet to the number, and you see at which place it goes wrong.", c: "Nobody counted wrong. The dashboards read different tables, and those don't hold the same rows. Trace one user from the source to the number, and you see in which table it goes wrong." };
    },
    quiz: { q: { e: "The band says that 812 people came to its concert. The newspaper says 640. What do you ask first?", c: "The website shows 812 orders for yesterday, the report shows 640. What do you check first?" },
      opts: opt(["Which of the two is better at counting", "Which of the two programs has a bug"], ["What exactly each of them counted, and when", "What each of them counts, and how fresh its data is"], ["Which number is nearer to what everybody expected", "Which number is closer to the usual number of orders"]), a: 1,
      why: { e: "Both can be right: perhaps 812 tickets were sold, and 640 people had come in by eight o'clock. As long as you don't know what a number counts, you can't say that it's wrong.", c: "Both can be right: perhaps 812 orders were placed, and 640 of them weren't cancelled. Or one table is from last night. Look for doubled rows after that, and for bugs last." } },
    start: { beds: "notebook", food: "photo", lib: "yes", week: ["twice", "no", "late"] },
    inputs: [
      { k: "beds", n: { e: "The bed team looks at", c: "The sales dashboard reads" }, t: "pick", opts: Object.keys(WHERE).map(k => [k, WHERE[k]]) },
      { k: "food", n: { e: "The pizza team looks at", c: "The finance dashboard reads" }, t: "pick", opts: Object.keys(WHERE).map(k => [k, WHERE[k]]) },
      { k: "lib", n: { e: "Tess goes to the library", c: "The web source is loaded" }, t: "pick", opts: [["yes", "yes"], ["no", "no"]] },
      { k: "week", n: { e: "What happens this week", c: "What is in the data" }, t: "many", opts: [["twice", { e: "Lea is signed up twice", c: "Lea joins twice" }], ["no", { e: "Kai can't come", c: "Kai leaves" }], ["late", { e: "Zoe signs up on Thursday", c: "Zoe joins on Thursday" }]] },
    ],
    check: () => "",
    tries: [
      { n: { e: "A week without surprises", c: "Clean data" }, inp: { beds: "notebook", food: "photo", lib: "yes", week: [] } },
      { n: { e: "Both look at the notebook", c: "Both read raw" }, inp: { beds: "notebook", food: "notebook", lib: "yes", week: ["twice", "no", "late"] } },
    ],
    random(r) {
      const pick = L => L[Math.floor(r() * L.length)], P = Object.keys(WHERE); let inp;
      for (let i = 0; i < 20; i++) { inp = { beds: pick(P), food: pick(P), lib: r() < .7 ? "yes" : "no", week: ["twice", "no", "late"].filter(() => r() < .7) }; if (work(inp).off.length) break; }
      return inp;
    },
    hint: { e: "Open <b>Details</b> to see how often each name stands in each place.", c: "Open <b>Details</b> to see how often each user is in each table." },
    code: ({ beds, food, lib }) => `LOADED = [${lib === "yes" ? `"app", "web"]` : `"app"]           # "web" is missing`}
SALES, FINANCE = "${WHERE[beds].c}", "${WHERE[food].c}"

def build_members(raw):          # the analytics engineer
    members = []
    for day, user, event in raw:
        if event == "join" and user not in members:
            members.append(user)
        if event == "leave" and user in members:
            members.remove(user)
    return members

def pipeline(sources):           # the data engineer
    raw, copy = [], []
    for day in ["Mon", "Tue", "Wed", "Thu"]:
        for name in LOADED:
            raw += [r for r in sources[name] if r[0] == day]
        members = build_members(raw)
        if day == "Wed":
            copy = list(members)     # nobody updates it
    joins = [u for day, u, event in raw if event == "join"]
    tables = {"raw": joins, "members": members, "copy": copy}
    sales = len(tables[SALES])
    finance = len(tables[FINANCE])
    return tables, sales, finance

def trace(user, tables):         # one user in every table
    return {name: t.count(user) for name, t in tables.items()}`,
    run(inp, add) {
      const W = work(inp), { all, got, T, off } = W, lib = inp.lib === "yes", has = k => inp.week.includes(k), photo = T.photo;
      const s = { day: -1, list: [], photo: null, b: null, f: null, look: null, focus: [], told: [], mark: false, end: false }, LOAD = [15, 16, 17, 18];
      const n = (k, one, many) => `${k} ${k === 1 ? one : many}`, beds = k => n(k, "bed", "beds"), pizzas = k => n(k, "pizza", "pizzas");
      add(null, s, "This is what people write on the two sheets from Monday to Thursday. On Friday, the bed team and the pizza team both want to know how many children will come.",
        `The rows of one week: a user and an event, ${co("join")} or ${co("leave")}, in two sources. On Friday, sales and finance both ask how many members there are.`);
      const evening = d => { s.day = d; s.list = clean(got.filter(x => x.d <= d)); };
      evening(0);
      add([...LOAD, 6, 7, 8], s, "Monday: Lea and Kai are on the sheet at school. In the evening, your friend Tess copies the new lines into the notebook. From the notebook you write a clean list: each child once.",
        `Monday: the pipeline copies two ${co("join")} rows from the app into ${co("raw")}, just as they are. Then ${co("build_members")} makes a clean table from them: ${co("members")}.`);
      evening(1);
      { const two = has("twice"), z = !has("late");
        add([...LOAD, 6, 7, 8], s, `Tuesday: Sam signs up at school${two && z ? ", and Zoe at the library. Lea's dad writes Lea on that sheet as well, a second time" : two ? ", and at the library Lea's dad signs her up a second time" : z ? ", and Zoe at the library" : ""}. ${!two && !z ? "The notebook gets one more line, and your list one more name." : !lib ? "But Tess doesn't go to the library this week, so what is written there stays there." : two ? "The notebook keeps both of her lines, and your list has her only once." : "The notebook gets both lines, and your list both names."}`,
          `Tuesday: Sam joins in the app${two && z ? ", and Zoe on the website. Lea joins there as well, a second time" : two ? ", and on the website Lea joins a second time" : z ? ", and Zoe on the website" : ""}. ${!two && !z ? `${co("raw")} gets one more row, and ${co("members")} too.` : !lib ? `But ${co("LOADED")} doesn't name ${co("web")}, so what is new there stays there, and no error is raised.` : two ? `${co("raw")} keeps every row, but ${co("user not in members")} is False for Lea, so the clean table has her once.` : `Both rows go into ${co("raw")}, and both users into ${co("members")}.`}`); }
      evening(2);
      { const no = has("no");
        add(no ? [...LOAD, 6, 7, 9, 10] : [...LOAD, 6, 7, 8], s, no ? "Wednesday: Ivo signs up, and Kai writes a no, because he can't come after all. His yes stays in the notebook, where Tess only adds lines, but you take him off your list." : "Wednesday: Ivo signs up at school. The notebook gets his line, and your list his name.",
          no ? `Wednesday: Ivo joins, and Kai leaves. His ${co("join")} row stays in ${co("raw")}, because raw data isn't changed, but ${co("members.remove")} takes him out of the clean table.` : `Wednesday: Ivo joins in the app. His row goes into ${co("raw")}, and ${co("members")} gets him too.`); }
      s.photo = photo;
      { const who = inp.food === "photo" ? "the pizza team" : inp.beds === "photo" ? "the bed team" : "somebody", whoC = inp.food === "photo" ? "for finance" : inp.beds === "photo" ? "for sales" : "\"just for now\"";
        add([19, 20], s, `On Wednesday evening, ${who} takes a photo of your list, to have it at hand. ${photo.length} names are on it: ${and(photo)}.`, `On Wednesday, somebody saves a copy of ${co("members")} ${whoC}, with ${photo.length} rows. From now on, no job writes to ${co("copy")}.`); }
      evening(3);
      { const late = has("late");
        add(late && lib ? [...LOAD, 6, 7, 8] : LOAD, s, !late ? "Thursday: nobody writes anything. The sheets are taken down, and everything stays as it is." : lib ? "Thursday: Zoe signs up at the library. The notebook gets her line and your list her name, but the photo stays as it was: a photo doesn't change." : "Thursday: Zoe signs up at the library. But Tess doesn't go there this week, so neither the notebook nor your list knows about her.",
          !late ? "Thursday: no new rows. All tables stay as they are." : lib ? `Thursday: Zoe joins on the website, so ${co("raw")} and ${co("members")} get her. ${co("copy")} still has ${photo.length} rows, because nothing updates it.` : `Thursday: Zoe joins on the website. But ${co("LOADED")} doesn't name ${co("web")}, so her row never gets into ${co("raw")} or ${co("members")}.`); }
      s.day = 4;
      const reads = (t, unit) => t === "notebook" ? `opens the notebook and counts every line with a yes: ${unit}` : t === "list" ? `counts the names on your list: ${unit}` : `counts the names on the photo: ${unit}`;
      const readsC = (t, k) => t === "notebook" ? `counts the ${co("join")} rows in ${co("raw")}: ${k}` : t === "list" ? `counts the rows of ${co("members")}: ${k}` : `counts the rows of ${co("copy")}: ${k}`;
      s.b = W.b; s.look = "beds"; add([21, 22, 23], s, `Friday: the bed team ${reads(inp.beds, beds(W.b))}.`, `The sales dashboard ${readsC(inp.beds, W.b)}.`);
      s.f = W.f; s.look = "food"; add([24], s, `The pizza team ${reads(inp.food, pizzas(W.f))}.${W.b !== W.f ? ` ${beds(W.b)} and ${pizzas(W.f)}, for the same children!` : ""}`, `The finance dashboard ${readsC(inp.food, W.f)}.${W.b !== W.f ? " Two answers to the same question." : ""}`);

      // is it right? Name by name, from the sheets down to the teams
      const same = W.b === W.f, one = inp.beds === inp.food;
      const Q1 = !same ? { q: { e: `${beds(W.b)}, ${pizzas(W.f)}. Who counted wrong?`, c: `Sales shows ${W.b}, finance shows ${W.f}. Which count is wrong?` }, opts: opt(["The bed team counted wrong", "The count for sales is wrong"], ["The pizza team counted wrong", "The count for finance is wrong"], ["Nobody, both counted right", "Neither, both counts are right"]), a: 2,
        why: { e: `${W.b} and ${W.f} are both right, each for the place where the team looked. So counting again won't help. Ask where each number comes from.`, c: `${W.b} and ${W.f} are both right, each for the table that was read. So running the queries again won't help. Ask where each number comes from.` } }
        : { q: { e: `Both teams say ${W.b}. Does that prove that ${W.b} is right?`, c: `Both dashboards say ${W.b}. Does that prove that ${W.b} is right?` }, opts: opt(["Yes, two teams don't make the same mistake", "Yes, two dashboards don't fail in the same way"], ["No, a mistake further up would be in both numbers", "No, a mistake further up would be in both numbers"]), a: 1,
          why: { e: one ? "Both looked at the same place. If a name is missing there, or is there twice, both numbers are wrong in the same way." : "They looked at different places, but every name has come the same way from the sheets. A line that got lost early is missing everywhere.", c: one ? "Both read the same table. If a user is missing there, or is there twice, both numbers are wrong in the same way." : "They read different tables, but every row has come the same way from the sources. A row that got lost early is missing everywhere." } };
      const has2 = (o, w) => [o.b && w && (o.b > 1 ? `${o.b} beds` : "a bed"), o.f && w && (o.f > 1 ? `${o.f} pizzas` : "a pizza")].filter(Boolean).join(" and "), lacks = o => [!o.b && "no bed", !o.f && "no pizza"].filter(Boolean).join(" and ");
      const tr = u => `${co(`trace("${u}")`)} finds ${["notebook", "list", "photo"].map(t => `${W.cnt(t, u)}${t === "notebook" ? W.cnt(t, u) === 1 ? " join" : " joins" : ""} in ${WHERE[t].c}`).join(", ")}`;
      const walk = ["twice", "no", "late", "lost"].flatMap(w => off.filter(o => o.why === w));
      let first = true; s.look = null; s.mark = true;
      const TRACE = [28];
      if (!walk.length) { s.focus = []; add(TRACE, s, `Follow each name from the sheets down to the teams: ${W.t} children come, and each of them has one bed and one pizza. This time, both numbers are right.`, `Now user by user, from the source to the dashboards: ${W.t} have joined and not left, and each of them counts once. This time, both numbers are right.`, Q1); }
      for (const o of walk) {
        let q = first ? Q1 : null, e, c; s.focus = [o.n];
        const lead = first ? "Follow each name from the sheets down to the teams: " : "", leadC = first ? "Now user by user: " : "";
        if (o.why === "twice") { e = `${lead}Lea has ${[o.b > 1 && `${o.b} beds`, o.f > 1 && `${o.f} pizzas`].filter(Boolean).join(" and ")}, because the notebook has two lines for her. A line is not a child.`; c = `${leadC}${tr("Lea")}. A row in ${co("raw")} is not a member: the same user can be there twice.`; }
        if (o.why === "no") { e = `${lead}Kai has ${has2(o, 1)}, but he isn't coming. His yes is still in the notebook, and nobody looked for a no after it.`; c = `${leadC}${tr("Kai")}. Whoever counts the ${co("join")} rows never sees that he left: that is another meaning of "member".`; }
        if (o.why === "late") { e = `${lead}Zoe has ${lacks(o)}. She signed up on Thursday, and the photo is from Wednesday.`; c = `${leadC}${tr("Zoe")}. She joined on Thursday, and ${co("copy")} is from Wednesday: it is <b>stale</b>.`; }
        if (o.why === "lost") { e = `${lead}Zoe has ${lacks(o)}, because Tess never copied her line at the library. No place after that can know about her.`; c = `${leadC}${co('trace("Zoe")')} finds her in no table, because her row in the web source was never loaded. Whatever comes after ${co("raw")} can't know about her.`; }
        if (!first && (o.why === "late" || o.why === "lost")) q = { q: { e: `Zoe has ${lacks(o)}${has2(o, 1) ? `, although there is ${has2(o, 1)} for her` : ""}. Where did she get lost?`, c: `Zoe is missing in ${o.b ? "finance" : o.f ? "sales" : "both dashboards"}. Where does her row get lost?` },
          opts: opt(["On the way from the sheet to the notebook", "Between the source and raw"], ["On the way from the notebook to your list", "Between raw and members"], ["On the way from your list to the photo", "Between members and copy"]), a: o.why === "late" ? 2 : 0,
          why: o.why === "late" ? { e: "Go down from the sheet: Zoe is in the notebook and on your list. Only the photo doesn't have her name.", c: "Go down from the source: Zoe is in raw and in members. Only copy doesn't have her row." } : { e: "Go down from the sheet: Zoe is at the library, and already missing in the notebook.", c: "Go down from the source: Zoe is in web, and already missing in raw." } };
        first = false; s.told.push(o.n); add(TRACE, s, e, c, q);
      }

      // the last step: what the numbers were worth, and what to press now
      s.focus = []; s.end = true;
      const lost = off.some(o => o.why === "lost"), late2 = has("late") && [inp.beds, inp.food].includes("photo"), k = kind(W), turn = " Your turn: press a team or the library.", turnC = " Your turn: press a dashboard or the web source.";
      const luckB = W.b === W.t && off.some(o => o.b !== o.t), luckF = W.f === W.t && off.some(o => o.f !== o.t), key = luckB ? "b" : "f";
      const plus = off.find(o => o[key] > o.t), minus = off.find(o => o[key] < o.t);
      const Q3 = !off.length ? null : { q: lost ? { e: "What helps everybody who signs up at the library, also next week?", c: "Which repair helps everybody who joins on the website, also next week?" } : { e: "What would you change, so that the numbers fit next week too?", c: "Which repair still holds next week?" }, opts: lost ? opt(["Both teams add one for Zoe", "Add 1 in both dashboards"], ["Tess goes to the library again", "Load the web source again"], ["Both teams count once more", "Refresh both dashboards"])
        : opt(["The teams add or take off what was wrong", "Correct the number in each dashboard"], ["Both teams look at your list", "Both dashboards read members"], ["Both teams count once more", "Refresh both dashboards"]), a: 1,
        why: lost ? { e: `Adding one fits this week only. Repair the first place where a name is missing: as long as Tess doesn't go there, no place after it can be right.${late2 ? " After that, look at the photo: it's too old for Zoe, too." : ""}`, c: `Adding 1 fits this week only. Repair the first place where a row is missing: as long as ${co("web")} isn't loaded, no table after it can be right.${late2 ? ` After that, look at ${co("copy")}: it's too old for Zoe, too.` : ""}` }
          : { e: "What you add or take off fits this week only. Your list is made new every evening, by the same rule for everybody.", c: "A correction by hand fits this week only. members is built anew every day, by one rule for everybody." } };
      const uses = t => inp.beds === t || inp.food === t, gap = off.filter(o => o.b !== o.f).map(o => o.n), hi = Math.max(W.b, W.f), lo = Math.min(W.b, W.f);
      const gapE = gap.length === 1 ? `${hi} and ${lo} are one name apart, and now you know it: ${gap[0]}.` : `${hi} and ${lo} are ${gap.length} names apart, and now you know them: ${and(gap)}.`, gapC = gap.length === 1 ? `${hi} and ${lo} are one user apart, and now you know who: ${gap[0]}.` : `${hi} and ${lo} are ${gap.length} users apart, and now you know them: ${and(gap)}.`;
      const luck = (e, c) => add(null, s, e + turn, c + turnC, Q3);
      if (k === "right" && oneList(inp)) add(null, s, `${beds(W.b)}, ${pizzas(W.f)}, ${W.t} children. Both teams look at the same list, and you keep it right for both. Now press the library: what if Tess stops going there?`, `${W.b} in sales, ${W.f} in finance, ${W.t} real members. Both read the same table, and one function keeps it right. Now press the web source: what if it isn't loaded?`);
      else if (k === "right") add(null, s, `Both numbers are right, but only because ${[uses("notebook") && "nobody was signed up twice or said no", uses("photo") && "nobody signed up on Thursday"].filter(Boolean).join(", and ")}. Open <b>Change it</b> and let that happen this week.`, `Both numbers are right, but only because ${[uses("notebook") && `${co("raw")} has no duplicates and nobody who left`, uses("photo") && "nobody joined on Thursday"].filter(Boolean).join(", and ")}. Open <b>Change it</b> and add such rows to the data.`);
      else if (luckB || luckF) luck(`${luckB ? beds(W.b) : pizzas(W.f)} for ${W.t} children: the number fits, the names don't. ${plus.n} has ${key === "b" ? "a bed" : "a pizza"} and stays at home, ${minus.n} comes and has none, and in a sum the two mistakes hide each other.`, `${luckB ? "Sales" : "Finance"} shows ${W.t}, and there are ${W.t} members. But ${plus.n} has left and is counted, ${minus.n} is a member and isn't, and in a total the two mistakes hide each other.`);
      else if (k === "same") luck(`Both teams say ${W.b}, and ${W.t} children come. The two numbers agree because they have the same mistake in them, not because they are right.`, `Both dashboards say ${W.b}, and there are ${W.t} members. The numbers agree because they share a mistake, not because they are right.`);
      else luck(`${gapE} ${W.t} children come, and ${lost ? `your list has only ${W.T.list.length} of them` : `your list says so too`}.`, `${gapC} There are ${W.t} members, and ${lost ? `${co("members")} has only ${W.T.list.length} of them` : `${co("members")} says so too`}.`);
      return { sales: W.b, finance: W.f, tables: [T.notebook, T.list, T.photo], trace: W.names.map(u => [u, W.cnt("notebook", u), W.cnt("list", u), W.cnt("photo", u)]) };
    },
    draw(s, { inp, code: C }) {
      const W = work(inp), { all, got } = W, lib = inp.lib === "yes", Y = { school: 38, library: 98, notebook: 156, list: 214, photo: 268 }, X = j => 73 + j * 30.5, nodes = [], edges = [], done = s.day === 4, intro = s.day < 0;
      const pt = (k, x, y) => nodes.push({ k, x, y, hide: true, v: "" }), foc = n => s.focus.includes(n), offBy = n => s.told.includes(n) ? W.off.find(o => o.n === n) : null;
      // the days, as brackets over their columns
      DAYS.forEach((d, i) => { const L = all.filter(x => x.d === i); if (!L.length) return; pt("a" + i, X(L[0].j) - 11, 9); pt("z" + i, X(L[L.length - 1].j) + 11, 9); edges.push({ k: "day" + i, a: "a" + i, b: "z" + i, v: d, cls: s.day === i ? "on" : "" }); });
      const place = (k, pic, v, more) => nodes.push({ k, x: 28, y: Y[k], pic, pw: 34, v, ...more });
      place("school", C ? "phone" : "school", C ? "app" : "school"); place("library", C ? "browser" : "library", C ? "web" : "library", { tap: "lib", cls: lib ? "" : "bad", lbl: C ? `The web source is ${lib ? "loaded. Press to stop loading it" : "not loaded. Press to load it"}` : lib ? "Tess goes to the library. Press to stop her" : "Tess doesn't go to the library. Press to send her there" });
      place("notebook", C ? "database" : "notebook", C ? "raw" : "notebook"); place("list", C ? "database" : "checklist", C ? "members" : "your list"); place("photo", C ? "file" : "photo", C ? "copy" : "photo");
      // which place a team looks at: a line from there to the team
      edges.push({ k: "rb", a: inp.beds, b: "beds", cls: s.look === "beds" ? "on" : "" }, { k: "rf", a: inp.food, b: "food", cls: s.look === "food" ? "on" : "" });
      const slip = (k, n, j, y, more) => nodes.push({ k, v: n, x: X(j), y, box: true, bw: 29, ...more }), seen = d => intro || s.day >= d, readBy = t => (s.look === "beds" && inp.beds === t) || (s.look === "food" && inp.food === t);
      const first = n => got.find(x => x.n === n && x.yes).j, used = [inp.beds, inp.food];
      // copies and names wait behind the line on the sheet until their day comes, and glide down then
      for (const n of [...new Set(got.map(x => x.n))]) { const j = first(n), L = got.find(x => x.n === n && x.yes), y0 = L.p ? Y.library : Y.school;
        const onList = s.list.includes(n), onPhoto = s.photo && s.photo.includes(n), bad = t => used.includes(t) && offBy(n) && W.cnt(t, n) !== offBy(n).t;
        if (W.T.photo.includes(n)) slip("p" + n, onPhoto ? n : "", j, onPhoto ? Y.photo : onList ? Y.list : y0, onPhoto ? { cls: readBy("photo") || foc(n) ? "on" : "" } : {});
        else if (bad("photo")) slip("q" + n, "?", j, Y.photo, { cls: "bad" });
        if (onList || intro || s.day < L.d) slip("n" + n, onList ? n : "", j, onList ? Y.list : y0, onList ? { cls: s.day === L.d || readBy("list") || foc(n) ? "on" : "" } : {}); }
      for (const x of got) { const here = s.day >= x.d, o = offBy(x.n), wrong = used.includes("notebook") && x.yes && o && W.cnt("notebook", x.n) !== o.t && (o.t === 0 || x.j !== first(x.n));
        slip("c" + x.j, here ? x.n : "", x.j, here ? Y.notebook : x.p ? Y.library : Y.school, here ? { sub: x.yes ? C ? "join" : "yes" : C ? "leave" : "no", cls: wrong ? "bad" : s.day === x.d || (readBy("notebook") && x.yes) || foc(x.n) ? "on" : "" } : {}); }
      for (const x of all) { const lost = x.p && !lib, y = x.p ? Y.library : Y.school; slip("o" + x.j, x.n, x.j, y, { sub: x.yes ? C ? "join" : "yes" : C ? "leave" : "no", cls: !seen(x.d) ? "dim" : lost && offBy(x.n) && offBy(x.n).why === "lost" ? "bad" : s.day === x.d || foc(x.n) ? "on" : "" }); }
      for (const o of W.off.filter(o => o.why === "lost" && s.told.includes(o.n))) { const j = all.find(x => x.n === o.n).j; for (const t of new Set(used)) slip("m" + t + o.n, "?", j, Y[t], { cls: "bad" }); }
      const team = (k, x, v, t, pic, name) => nodes.push({ k, x, y: Y[t], pic, pw: 34, v: v === null ? "?" : String(v), sub: name, tap: k, cls: s.look === k ? "on" : s.mark && v !== null ? W.off.some(o => (k === "beds" ? o.b : o.f) !== o.t) ? "bad" : "ok" : "", lbl: `${C ? `The ${name} dashboard reads ${WHERE[t].c}` : `The ${k === "beds" ? "bed" : "pizza"} team looks at ${WHERE[t].e}`}${v === null ? "" : `: ${v}`}. Press for ${C ? WHERE[NEXT[t]].c : WHERE[NEXT[t]].e}` });
      team("beds", 300, s.b, inp.beds, C ? "chart" : "bed", C ? "sales" : "beds"); team("food", 345, s.f, inp.food, C ? "chart" : "pizza", C ? "finance" : "pizzas");
      const right = k => s.mark ? k ? "ok" : "bad" : "";
      return [
        { t: "graph", k: "way", h: 316, mw: 500, alt: C ? "Two sources, three tables, and the dashboards that read them" : "Two sheets, the notebook, the list and the photo, and where the teams look", nodes, edges },
        { t: "vars", k: "sum", items: [[C ? "sales" : "Beds", s.b === null ? "?" : s.b, right(W.b === W.t)], [C ? "finance" : "Pizzas", s.f === null ? "?" : s.f, right(W.f === W.t)], [C ? "real members" : "Children", s.mark ? W.t : "?"]] },
        { t: "table", k: "trace", more: true, cap: C ? "How often each user is in each table" : "How often each name stands in each place", cols: C ? ["user", "member?", "raw", "members", "copy"] : ["Name", "Comes?", "Notebook", "List", "Photo"], rows: W.names.map(n => ({ k: n, cells: [n, s.mark ? W.truth.includes(n) ? "yes" : "no" : "?", got.filter(x => x.yes && x.n === n && x.d <= s.day).length, +s.list.includes(n), s.photo ? +s.photo.includes(n) : 0], cls: foc(n) ? "on" : "" })) },
      ];
    },
    tap(k, s, inp) { if (k === "lib") inp.lib = inp.lib === "yes" ? "no" : "yes"; else inp[k] = NEXT[inp[k]]; return { inp }; },
    goals: [
      { n: { e: "One bed and one pizza for each child who comes, in a week with all three surprises", c: "Both dashboards count each member once, with all three events in the data" }, ok: x => x.end && x.inp.week.length === 3 && !work(x.inp).off.length, by: { inp: { beds: "list", food: "list", lib: "yes", week: ["twice", "no", "late"] } } },
      { n: { e: "Both teams look at your list, say the same number, and both are wrong", c: "Both dashboards read members, agree, and both are wrong" }, ok: x => x.end && oneList(x.inp) && x.result.sales !== work(x.inp).t, by: { inp: { beds: "list", food: "list", lib: "no", week: ["twice", "no", "late"] } } },
      { n: { e: "As many beds as children who come, and still one of them has no bed", c: "Sales shows the right total, although one member isn't counted" }, ok: x => { const W = work(x.inp); return x.end && W.b === W.t && W.off.some(o => o.b < o.t); }, by: { inp: { beds: "notebook", food: "photo", lib: "no", week: ["twice", "no", "late"] } } },
    ],
    think: ["Two numbers don't agree? Don't ask who is wrong. Ask <b>what each of them counts, where it looks, and how old that is</b>.", "Take one name and follow it from the start to the number. The first place where it goes wrong is the place to repair.", "Repair as far up as you can: then everybody who looks further down gets it right, also next week.", "Equal numbers prove little if both have come the same way."],
    life: ["Two people go shopping with a photo of the same list. One photo is from the morning, the other from the evening, and only one of them brings milk.", "A website says that two pairs of shoes are left, and the shelf is empty. The website may show the numbers of last night.", "Your watch and your phone count your steps, and the two numbers differ. The phone was in your bag while you played football."],
    map: [["The sheets at school and at the library", "Two sources: the app and the website"], ["Tess, who copies new lines every evening", "Ingestion: the data engineer's part"], ["The notebook that keeps every line", "Storage: <code>raw</code>, just as it came"], ["Your list: each child once, nobody who said no", "Transformation: <code>build_members</code>, the analytics engineer's part"], ["The photo from Wednesday", "<code>copy</code>, a table that no job updates"], ["The number of beds, the number of pizzas", "Two dashboards"], ["Both teams look at your list", "A single source of truth"]],
    limit: "Here you see at once who comes, and a few lines can be checked by eye. With millions of rows, people first compare the totals per day, and then a few single rows. And in a company somebody has to decide first what a word like \"member\" means. Who does which part also differs: in a small company, one person may do it all.",
    py: ({ week }) => { const L = linesOf(week), src = p => JSON.stringify(L.filter(x => x.p === p).map(x => [DAYS[x.d], x.n, x.yes ? "join" : "leave"])); return `tables, sales, finance = pipeline({"app": ${src(0)}, "web": ${src(1)}})
users = ${JSON.stringify([...new Set(L.map(x => x.n))])}
RESULT = {"sales": sales, "finance": finance, "tables": list(tables.values()), "trace": [[u] + list(trace(u, tables).values()) for u in users]}`; },
  });
})();
// ==== data.pandas ====
// Row labels in pandas: after a filter and a sort every row still has its old number, and a new column goes to the row with the same number, not down the table from the top.
(() => {
  const co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], opt = (...L) => L.map(([e, c]) => ({ e, c })), Up = t => t[0].toUpperCase() + t.slice(1);
  const WHO = ["Ada", "Ben", "Cem", "Dina", "Elif"], PRIZE = ["gold", "silver", "bronze", "ball", "book"], OWN = WHO.map(n => n + "'s"), TH = ["first", "second", "third", "fourth", "fifth"];
  const HE = i => i === 1 || i === 2, he = i => HE(i) ? "he" : "she", him = i => HE(i) ? "him" : "her", his = i => HE(i) ? "his" : "her";
  const THING = { gold: "the gold medal", silver: "the silver medal", bronze: "the bronze medal", ball: "a ball", book: "a book" };
  // rows and values have numbers from 0, as in pandas. The everyday view counts from 1
  const work = ({ way, what, fresh, out, times }) => {
    const all = WHO.map((_, i) => i), on = all.filter(i => !out.includes(WHO[i])), off = all.filter(i => !on.includes(i)), row = on.slice().sort((a, b) => times[a] - times[b]);
    const prize = what === "prize", num = way === "number", again = fresh === "yes", vals = prize ? PRIZE.slice(0, row.length) : OWN, err = !num && vals.length !== row.length;
    const got = row.map((i, p) => { const label = again ? p : i, from = err ? null : !num ? p : label < vals.length ? label : null, want = prize ? PRIZE[p] : OWN[i]; return { i, p, label, from, v: from === null ? null : vals[from], want, ok: from !== null && vals[from] === want }; });
    const right = got.filter(g => g.ok).length, meant = prize ? !num || again : num && !again;
    return { on, off, row, vals, err, got, right, prize, num, again, left: err ? [] : vals.map((_, b) => b).filter(b => !got.some(g => g.from === b)), moved: row.some((i, p) => i !== on[p]),
      kind: err ? "stop" : right === row.length ? meant ? "right" : "luck" : "wrong" };
  };

  PLAY({
    id: "data.pandas",
    name: inp => { const { got: g, prize, num, kind } = work(inp);
      return prize && kind === "wrong" && g[g.length - 1].v === "gold" && g[0].from === null ? { e: "The slowest gets gold, the fastest gets nothing. Why?", c: "A new column, and the first row is empty. Why?" }
        : num ? { e: `Same number, same person. Is that right for ${prize ? "prizes" : "bags"}?`, c: `Same label, same row. Is that right for ${prize ? "prizes" : "bags"}?` } : { e: `Down the list, one by one. Is that right for ${prize ? "prizes" : "bags"}?`, c: `From the top, one by one. Is that right for ${prize ? "prizes" : "bags"}?` }; },
    story: { e: "Five lanes, five swimmers. You keep the list with the lanes and the times, and Tim hands out what is on the shelf.", c: "A table of swimmers is filtered and sorted. Then it gets a new column from somewhere else." },
    task: inp => { const { prize, num, kind } = work(inp), T = prize ? "prize" : "bag", ok = kind === "right" || kind === "luck";
      return { e: `${ok ? `See why every ${T} goes to the right person` : kind === "stop" ? "Find out why nobody gets a bag" : `Find out why the ${T}s don't go to the right people`}. Then press a ${T} to ${num ? "take the numbers off" : "put numbers on"}.`, c: `${ok ? "See why the new column is right" : kind === "stop" ? "Find out why there is no new column" : "Find out why the new column isn't right"}. Then press a value to use a ${num ? "plain list, without labels" : "Series, with labels"}.` }; },
    press: ({ what }) => ({ e: `Press a ${what}: the numbers come off, or go on again. Press a name: off the list, or back.`, c: "Press a value: a plain list without labels, or a Series again. Press a name: its row is dropped, or kept." }),
    watch: ({ what, way }) => way === "number" ? { e: `Compare the number on a ${what} with the number on the list. Do they mean the same?`, c: "Compare the label of a value with the label of a row. Do they mean the same?" } : { e: `Tim goes down the list, one by one. Does a ${what} belong to a place on the list, or to a person?`, c: `The values go in from the top. Does a ${what} belong to a place in the table, or to a certain row?` },
    got(inp) {
      const { kind, prize, num, moved } = work(inp);
      if (kind === "stop") return { e: "Tim stopped because there were more bags than names. With five names he would have gone on, right or wrong, and nobody would have noticed.", c: "A list of the wrong length raises an error. That's all pandas can check: with five rows the line runs, right or wrong, and tells you nothing." };
      if (kind === "luck") return { e: "Everything was right, but only because the lanes came in one after the other. In another race, the same way can go wrong. So test with a list in another order.", c: "The column was right, but only because the old labels were in order, from 0 on. With other data, the same line can go wrong. So test with rows in another order." };
      if (prize && !num) return { e: "A prize belongs to a place, so going down the sorted list is right. A bag belongs to a person. For that, Tim needs the number of the lane.", c: "A plain list has no labels, so the values go in from the top. That's right for places. For values that belong to a certain row, you need labels." };
      if (prize && kind === "right") return { e: "Now 1 means first place on both sides, so going by number is right. But the lanes are gone: with this list, nobody can hand out the bags any more.", c: "After <code>reset_index</code>, the label of a row says its place, so the match is right. But the old labels are gone: tables that use them no longer fit." };
      if (kind === "right") return moved ? { e: "The bags were in another order than the list, and it didn't matter. The lane number means the same on both sides, so Tim finds everybody.", c: "The values were in another order than the rows, and it didn't matter. Each row takes its label along, so pandas finds the right one. That's what labels are for." }
        : { e: "The lane number means the same on both sides, so Tim finds everybody. Even if you turn the list upside down, each bag goes to the right person.", c: "The labels mean the same on both sides, so pandas finds the right value for every row. Sort the table in any way you like: the column stays right." };
      if (prize) return { e: "Tim did what the numbers said. But on a prize the number meant a place, and on the list a lane. Before you match two lists by a number, ask what it means on each side.", c: "pandas matched equal labels. But a label is not a place: after a filter and a sort, each row has its old one. Before you add a column, ask what the labels mean on each side." };
      return { e: "A bag belongs to a person, and only the lane number says to whom. If the number is missing or crossed out, everybody still gets a bag, and nobody tells you that some are wrong.", c: "A bag belongs to a row, and only the old label says to which. Without it, every row still gets a value, and no error says that some are wrong." };
    },
    quiz: { q: { e: "There are 30 letters and 30 names on your list, both with numbers. You hand them out by number, and 12 people get nothing. What do you check first?", c: "<code>cities</code> is a Series without gaps. <code>df[\"city\"] = cities</code> runs, but most of the new column is empty. What do you check first?" },
      opts: opt(["If somebody has taken two letters by mistake", "If the new column has the right type"], ["If the numbers mean the same on both sides", "If the labels mean the same on both sides"], ["If the letters lie in the same order as the names", "If cities is in the same order as df"]), a: 1,
      why: { e: "12 people without a letter, and 12 letters left over: the numbers on the two sides don't fit. Perhaps one side was numbered again, or it counts something else. The order plays no part, because you go by number.", c: "A row stays empty when its label finds no partner in <code>cities</code>. The order plays no part. Print <code>df.index</code> and <code>cities.index</code>: perhaps one side was filtered, or has other labels from the start." } },
    start: { way: "number", what: "prize", fresh: "no", out: ["Ben"], times: [38, 33, 31, 35, 29] },
    inputs: [
      { k: "what", n: { e: "Tim hands out", c: "The new column" }, t: "pick", opts: [["prize", { e: "prizes for the places", c: "prize" }], ["bag", { e: "everybody's own bag", c: "bag" }]] },
      { k: "way", n: { e: "On them is", c: "It comes from" }, t: "pick", opts: [["number", { e: "a number", c: "a Series" }], ["along", { e: "no number", c: "a plain list" }]] },
      { k: "fresh", n: { e: "After sorting", c: "After sorting" }, t: "pick", opts: [["no", { e: "everybody keeps the lane number", c: "the rows keep their labels" }], ["yes", { e: "you number the list again", c: "reset_index(drop=True)" }]] },
      { k: "out", n: { e: "Started too early", c: "ok is False for" }, t: "many", opts: WHO.map(n => [n, n]) },
      { k: "times", n: { e: "Seconds, from lane 1 to lane 5", c: "seconds, from label 0 to label 4" }, t: "list" },
    ],
    fix(n) { n.out = WHO.filter(x => n.out.includes(x)); return n; },
    check: ({ out, times }) => times.length !== 5 || times.some(t => !Number.isInteger(t) || t < 10 || t > 99) ? "Write five times in whole seconds, from 10 to 99." : new Set(times).size < 5 ? "Write five different times, so that it's clear who was faster." : out.length > 3 ? "Leave at least two names on the list." : "",
    tries: [
      { n: { e: "Nobody starts too early", c: "No row is dropped" }, inp: { way: "number", what: "prize", fresh: "no", out: [], times: [38, 33, 31, 35, 29] } },
      { n: { e: "Bags without numbers", c: "The bags from a plain list" }, inp: { way: "along", what: "bag", fresh: "no", out: [], times: [38, 33, 31, 35, 29] } },
    ],
    random(r) {
      let inp;
      for (let i = 0; i < 30; i++) {
        const times = [28, 29, 31, 33, 34, 36, 38, 41].map(t => [r(), t]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(x => x[1]);
        inp = { way: r() < .6 ? "number" : "along", what: r() < .6 ? "prize" : "bag", fresh: r() < .25 ? "yes" : "no", out: WHO.filter(() => r() < .25).slice(0, 2), times };
        const W = work(inp); if (W.moved && W.kind !== "luck") break;
      }
      return inp;
    },
    hint: { e: "Open <b>Details</b> to see what everybody should get.", c: "Open <b>Details</b> to see the whole table, and what the new column should be." },
    code: ({ way, what, fresh }) => `from math import nan

def sort_values(df, column):        # a table is {label: row}
    order = sorted(df, key=lambda label: df[label][column])
    return {label: df[label] for label in order}

def set_column(df, column, new):
    if isinstance(new, list):       # a list: from the top
        if len(new) != len(df):
            raise ValueError("Length of values is wrong")
        for label, value in zip(df, new):
            df[label][column] = value
    else:                           # a Series: by label
        for label in df:
            df[label][column] = new.get(label, nan)
    return df

def hand_out(df, values):           # the comments are pandas
    # df = df[df["ok"]]
    df = {i: row for i, row in df.items() if row["ok"]}
    ${way === "number" ? `# ${what}s = pd.Series(${what === "prize" ? "values[:len(df)]" : "values"})` : "# a plain list: no labels"}
    ${what}s = ${(v => way === "number" ? `dict(enumerate(${v}))` : v)(what === "prize" ? "values[:len(df)]" : "values")}
    # df = df.sort_values("seconds")
    df = sort_values(df, "seconds")
${fresh === "yes" ? `    # df = df.reset_index(drop=True)\n    df = dict(enumerate(df.values()))\n` : ""}    # df["${what}"] = ${what}s
    return set_column(df, "${what}", ${what}s)`,
    run(inp, add) {
      const W = work(inp), { row, off, vals, got, prize, num, again, kind, moved } = W, SET = again ? 28 : 26, m = row.length, T = prize ? "prize" : "bag", cols = co(T + "s"), line = co(`df["${T}"] = ${T}s`), q = v => `"${v}"`, G0 = got[0], top = WHO[G0.i], lane0 = G0.i + 1;
      const s = { order: WHO.map((_, i) => i), off: [], sorted: false, again: false, tags: false, at: null, from: null, done: [], left: false, why: false, end: false };
      add(null, s, prize ? "The race is over. On the left is your list, and on the right are the prizes, the best on top. The fastest should get gold." : "The race is over. On the left is your list, on the right are the bags, in the order of the lanes. The names on the right are only for you: Tim can't see whose bag is whose.",
        `${co("df")} has a row for each swimmer. The number in front is its label: pandas counts from 0 when a table is new. ${co("values")} is a plain list${prize ? ", the best prize first" : ", in the same order as the rows"}.`);
      if (off.length) {
        s.order = W.on; s.off = off; const one = off.length === 1;
        add([20], s, `${and(off.map(i => WHO[i]))} started too early, so ${one ? he(off[0]) + "'s" : "they are"} off the list. The others keep their numbers: a lane is a lane.`,
          `${co('df[df["ok"]]')} keeps the rows with ${co("True")} in the mask. Their labels don't change, so ${one ? `the label ${off[0]} is` : `the labels ${and(off)} are`} missing now.`);
      }
      s.tags = true;
      if (num) add([22], s, prize ? `You put a number on each prize, for the place: 1 on gold${m > 2 ? ", 2 on silver, and so on" : " and 2 on silver"}. ${m} names, so ${m} prizes.` : "You put a number on each bag: the lane of the person it belongs to.",
        prize ? `${co("pd.Series")} gives each value a label. pandas counts from 0 again: 0 is "gold", 1 is "silver". ${m} rows, so ${m} values.` : `${co("pd.Series")} gives each value a label. The bags are in the order of the old table, so each one gets the label that its row had there.`);
      else add([22], s, prize ? `${m} names, so you need ${m} prizes. You don't write any numbers on them: the best is on top, and that's all.` : "You don't write any numbers on the bags. They only lie there in the order of the lanes.",
        `${cols} is a plain list${prize ? ` with ${m} values, one for each row` : ""}. It has an order, but no labels.`);
      s.order = row; s.sorted = true; const labels = and(got.map(g => g.i));
      add([24, 4, 5], s, moved ? "You sort your list by time, the fastest on top. The names move, and each of them takes the lane number along." : "You sort your list by time, the fastest on top. Nothing moves: the lanes came in one after the other.",
        moved ? `${co("sort_values")} moves whole rows, and each row takes its label along. From top to bottom, the labels are ${labels} now.` : `${co("sort_values")} finds the rows in the right order already. From top to bottom, the labels are still ${labels}.`);
      if (again) { s.again = true; add([26], s, `Then you cross out the lanes, and number the list from the top: ${WHO[row[0]]} is 1 now, ${WHO[row[1]]} is 2.`, `${co("reset_index(drop=True)")} throws the old labels away and counts from 0 again, from top to bottom. Now the label of a row says where it stands.`); }
      add([SET, 8], s, num ? `Tim hands out the ${T}s. There is a number on each, so he takes it to the same number on your list.` : `${W.err ? "Tim wants to hand" : "Tim hands"} out the ${T}s. There is no number on them, so he can only go down your list from the top, one after the other.`,
        num ? `${line} finds labels on both sides. So each value goes to the row with the same label, wherever that row stands.` : `${line} finds no labels in a list. So the values can only go in from the top, one after the other.`);

      // the question before the first one gets something: where people guess wrong
      const byLane = lane0 > m && prize ? { e: `Nothing, because no prize has a ${lane0}`, c: `nan, because prizes has no label ${G0.i}` } : { e: prize ? `${Up(THING[vals[G0.i]])}, because it has a ${lane0}` : `${top}'s bag, because it has a ${lane0}`, c: `${vals[G0.i]}, the value with the label ${G0.i}` };
      const first = { e: prize ? "The gold medal" : "Ada's bag", c: `${vals[0]}, the first value` }, best = { e: `The gold medal, because ${he(G0.i)} was the fastest`, c: `${vals[0]}, because this row is at the top` }, who = `${top} is on top of your list${prize ? ", the fastest of all" : ""}`; let ask = null;
      if (W.err) ask = { q: { e: `There are 5 bags and ${m} names, and no numbers on the bags. What does Tim do?`, c: `There are 5 values for ${m} rows. What does pandas do?` }, opts: opt([`Tim gives out ${m} bags, and ${5 - m === 1 ? "one is" : `${5 - m} are`} left over`, `The first ${m} values go into the table`], ["Tim stops, and nobody gets a bag", "An error stops it, and nothing is added"]), a: 1,
        why: { e: "He can't know which bag is the one too many. Each choice could be wrong, so he asks you.", c: "A list has no labels, so pandas can't know which value is the one too many. It refuses to guess." } };
      else if (num && !again && prize && !G0.ok) ask = { q: { e: `${who}. What does Tim bring ${him(G0.i)}?`, c: `The top row has the label ${G0.i}. What does it get?` }, opts: [best, byLane, ...(G0.from === null ? [{ e: `${Up(THING[vals[m - 1]])}, the last of the prizes`, c: `${vals[m - 1]}, the last value` }] : [])], a: 1,
        why: { e: `Tim looks for the number ${lane0}, and for nothing else. That ${he(G0.i)} was the fastest isn't written on any prize.`, c: G0.from === null ? `pandas looks for the label ${G0.i}, and prizes has only 0 to ${m - 1}. It doesn't take another value, and it doesn't raise an error.` : `pandas looks for the label ${G0.i} in prizes. The place of the row doesn't count.` } };
      else if (num && !again && !prize && moved) ask = { q: { e: "The list is in another order than the bags. Does everybody get their own bag?", c: "df is sorted, and bags isn't. Does every row get the right value?" }, opts: opt(["No, because you have sorted the list", "No, because df is in another order"], ["Yes, because both numbers mean the lane", "Yes, because the labels mean the same on both sides"]), a: 1,
        why: { e: "Tim looks for a number, wherever it stands on the list. And the lanes are on both sides.", c: "pandas looks for a label, wherever the row stands. Sorting moves the rows and changes no label." } };
      else if (num && again && G0.i) ask = { q: { e: `${top} swam in lane ${lane0}, and now there is a 1 in front of ${his(G0.i)} name. What does Tim bring ${him(G0.i)}?`, c: `The top row had the label ${G0.i} before reset_index. What does it get?` }, opts: [byLane, { e: first.e, c: `${vals[0]}, because its label is 0 now` }], a: 1,
        why: { e: `The lane is crossed out. Tim sees only the new number, and that is the place.`, c: "The old label is gone. pandas sees only the new one, and that one says where the row stands." } };
      else if (!num && G0.i) ask = { q: { e: `${who}. ${Up(he(G0.i))} swam in lane ${lane0}. What does Tim bring ${him(G0.i)} now?`, c: `The top row ${again ? `had the label ${G0.i} before reset_index` : `has the label ${G0.i}`}. What does it get from a plain list?` }, opts: [prize ? { e: `Nothing, because ${he(G0.i)} swam in lane ${lane0}`, c: "nan, because a list has no labels" } : { e: `${top}'s bag`, c: `${OWN[G0.i]}, because this is ${OWN[G0.i]} row` }, first], a: 1,
        why: { e: "There are no numbers to look for. The first one on the list gets the first thing on the shelf.", c: "A list has no labels to compare. The first row gets the first value." } };

      if (W.err) { s.end = true; add([9, 10], s, `5 bags for ${m} names: that can't be right. So Tim stops and asks you, before anybody has a stranger's bag.`, `5 values for ${m} rows: ${co("ValueError")}. A list has no labels, so its length is the only thing that can be checked.`, ask); }
      const FIRST = num ? [14, 15] : [9, 11, 12], NEXT = num ? [14, 15] : [11, 12];
      if (!W.err) got.forEach((g, p) => {
        const { i, from, v, ok, label: L } = g, n = WHO[i], N = i + 1, last = p === m - 1, th = TH[p]; let e, c; s.at = i; s.from = from; s.done.push(i);
        if (!num) {
          const thing = prize ? THING[v] : from === i ? his(i) + " own bag" : WHO[from] + "'s bag";
          e = `${p ? `Next on the list is ${n}, and next on the shelf is` : `${n} is on top of the list, and gets what is on top of the shelf:`} ${thing}.${!prize && ok ? " That's luck." : prize && !p ? " Nobody asks about the lane." : ""}`;
          c = `${p ? `${Up(th)} row, ${th} value` : `${co("zip")} pairs the first row with the first value`}: ${n} gets ${q(v)}.${!prize && ok ? " That's right, but only by luck." : p ? "" : ` Nobody asks for the label ${L}.`}`;
        } else if (from === null) {
          e = `${n} swam in lane ${N}, and no prize has a ${N}. ${p ? `${Up(he(i))} came in ${th}, and gets nothing` : "So the fastest of all gets nothing"}.`;
          c = `The ${p ? "next" : "top"} row has the label ${L}, and ${cols} has no ${L}. ${co("get")} finds nothing, so the field stays empty: ${co("nan")}.`;
        } else if (again) {
          e = prize ? p ? `${n} is number ${L + 1}, so ${he(i)} gets ${THING[v]}.` : `${n} is number 1 now, and there is a 1 on ${THING[v]}. On both sides, the number means the place.`
            : ok ? `${n} is number ${L + 1} now, and there is a ${L + 1} on ${his(i)} own bag. That's luck.` : `${n} is number ${L + 1} now, so ${he(i)} gets the bag with the ${L + 1}. That's ${WHO[from]}'s bag.`;
          c = `${n}'s row has the label ${L} now, so it gets ${q(v)}.${prize ? p ? "" : " On both sides, 0 means first place." : ok ? " That's right, but only by luck." : ""}`;
        } else if (prize) {
          e = ok ? `${n} swam in lane ${N} and came in ${th}, so the prize with the ${N} is the right one. That's luck.` : `${n} ${p ? last ? "was the slowest" : `came in ${th}` : "was the fastest"}, but ${he(i)} swam in lane ${N}. So ${he(i)} gets the prize with the ${N}: ${THING[v]}${last && from === 0 ? "!" : "."}`;
          c = `Label ${L} gets the value with the label ${L}: ${q(v)}. ${ok ? `This row is also at position ${L}, so it's right by luck.` : `That ${n} was ${p ? last ? "the slowest" : th : "the fastest"} plays no part.`}`;
        } else {
          e = `${n} swam in lane ${N}, and there is a ${N} on ${his(i)} ${p ? "bag" : "own bag"}.${p ? "" : ` Where ${he(i)} stands on the list makes no difference.`}`;
          c = `Label ${L} gets the value with the label ${L}: ${q(v)}.${p ? "" : " Where the row stands makes no difference."}`;
        }
        add(p ? NEXT : FIRST, s, e, c, p ? null : ask);
      });
      s.at = null; s.from = null; let RET = [16];
      if (W.left.length) {
        const L = W.left, one = L.length === 1, things = and(L.map(b => prize ? THING[vals[b]] : WHO[b] + "'s bag")), gone = and(L.map(b => q(vals[b]))); s.left = true;
        const c = `The label${one ? "" : "s"} ${and(L)} ${one ? "is" : "are"} only in ${cols}, so ${gone} ${one ? "is" : "are"} left out.`;
        if (prize || again) add(RET, s, `${Up(things)} ${one ? "stays" : "stay"} on the shelf: nobody on the list has ${one ? `the number ${L[0] + 1}` : `the numbers ${and(L.map(b => b + 1))}`}. And nobody tells you about it.`, `${c} There is no error and no warning.`);
        else add(RET, s, `${things} ${one ? "stays" : "stay"} on the shelf, because ${one ? he(L[0]) + " isn't" : "they aren't"} on the list. That's right: nobody else gets ${one ? "it" : "them"}.`, `${c} That's right: ${one ? "that row is" : "those rows are"} no longer in the table.`);
        RET = null;
      }
      const turn = ` Your turn: press a ${T} or a name.`, turnC = " Your turn: press a value or a name.", open = " Now open <b>Change it</b>, and let Tim hand out the bags.", openC = ` Now open <b>Change it</b>, and add the column ${co("bag")}.`, some = W.right > 0, every = m === 2 ? "Both" : `All ${m}`;
      if (kind === "wrong" && prize) {
        s.why = true;
        add(RET, s, "On a prize, 1 means first place. On your list, 1 means lane 1. Tim made no mistake: he matched two numbers that don't mean the same.", `In ${co("prizes")}, 0 means first place. In ${co("df")}, 0 means the first row of the old table. pandas made no mistake: it matched labels that don't mean the same.`,
          { q: { e: `Tim followed the numbers. Why do${some ? " some" : " the"} prizes go to the wrong people?`, c: "There is no error, and the column is wrong. Why?" }, opts: opt(["The prizes have to be sorted, too", "prizes has to be sorted, too"], ["Somebody has put a wrong number on one of the prizes", "One of the labels in df or in prizes must be wrong"], ["The numbers don't mean the same on both sides", "The labels don't mean the same on both sides"]), a: 2,
            why: { e: "Put the prizes in any order: Tim goes by number, so nothing changes. And no number is wrong. One means a place, the other a lane.", c: "Put the values in any order: pandas goes by label, so nothing changes. And no label is wrong. One means a place, the other an old row." } });
        s.end = true;
        add(null, s, `Take the numbers off the prizes, and Tim goes down the list. Or number the list again after sorting: then 1 means first place on both sides.${turn}`, `Use a plain list, ${co("prizes.tolist()")}. Or call ${co("reset_index(drop=True)")} after sorting: then 0 means first place on both sides.${turnC}`,
          { q: { e: "What helps?", c: "Which change makes the column right?" }, opts: opt(["Take the numbers off the prizes", "Use a plain list, without labels"], ["Put the prizes on the shelf in another order", "Put the values of prizes into another order"], ["Sort the list by time once more", "Call sort_values once more"]), a: 0,
            why: { e: "A prize belongs to a place, and your list is in the order of the places. As long as Tim goes by number, no other order changes anything.", c: "A prize belongs to a place, and the rows are in the order of the places. As long as pandas goes by label, no other order changes anything." } });
        return got.map(g => [g.label, WHO[g.i], g.v]);
      }
      s.end = true;
      if (kind === "luck") add(RET, s, `${every} are right, but only because the lanes came in one after the other. In another race, the same way can go wrong.${turn}`, `${every} values are right, but only because the old labels are in order here: 0, 1 and so on. With other data, the same line can go wrong.${turnC}`);
      else if (kind === "right" && prize) add(RET, s, num ? `${every} are right: 1 means first place on the prizes and on your list.${open}` : `${every} are right: a prize belongs to a place, and your list is in the order of the places.${open}`, num ? `${every} values are right: 0 means first place on both sides.${openC}` : `${every} values are right: a prize belongs to a place, and the rows are in the order of the places.${openC}`,
        num ? null : { q: { e: "Would Tim hand out everybody's own bag in the same way, without numbers?", c: "Would you add everybody's own bag in the same way, from a plain list?" }, opts: opt(["Yes, down the list is always right", "Yes, a list is always right"], ["No, a bag belongs to a person, not to a place", "No, a bag belongs to a row, not to a place"]), a: 1,
          why: { e: "The bags are in the order of the lanes, and the list is in the order of the times. Only a number says which bag is whose.", c: "The bags are in the order of the old rows, and df is in the order of the times. Only the label says which bag belongs to which row." } });
      else if (kind === "right") add(RET, s, `Everybody has their own bag${moved ? ", although the bags are in another order than the list" : ""}. The number means the lane on both sides.${turn}`, `Every row has the right value${moved ? `, although ${co("df")} is sorted and ${cols} isn't` : ""}. A label means the same row on both sides.${turnC}`);
      else if (kind === "stop") add(null, s, `Nobody has a bag yet, and that's better than a wrong one. ${again ? "Tim needs the lanes on the bags and on your list, so don't cross them out." : "Put the numbers on: the lanes are on your list, too."}${turn}`, `${co("df")} has no new column, and that's better than a wrong one. Use a Series${again ? `, and no ${co("reset_index")}` : ""}: then the labels say which value belongs to which row.${turnC}`);
      else add(RET, s, `${some ? `Only ${W.right} of ${m} ${W.right > 1 ? "have" : "has"} the right bag.` : "Nobody has the right bag."} ${num ? "The new numbers mean places, and the numbers on the bags mean lanes." : "Only the lane says whose bag it is, and there is no number on the bags."}${turn}`, `${some ? `Only ${W.right} of ${m} values ${W.right > 1 ? "are" : "is"} right` : "No value is right"}, and there is no error. ${num ? "The new labels mean places, and the labels of the bags mean the old rows." : "Only a label says which row a bag belongs to, and a list has none."}${turnC}`);
      return W.err ? "ValueError" : got.map(g => [g.label, WHO[g.i], g.v]);
    },
    draw(s, { inp, code: C }) {
      const W = work(inp), { got, prize, num } = W, all = prize ? PRIZE : OWN, vals = s.tags ? W.vals : all, tags = s.tags && num, nodes = [], edges = [], Y = j => 44 + j * 38, base = C ? 0 : 1, what = prize ? "prize" : "bag";
      const head = (k, a, b, v, cls) => { nodes.push({ k: k + "a", x: a, y: 11, hide: true, v: "" }, { k: k + "b", x: b, y: 11, hide: true, v: "" }); edges.push({ k, a: k + "a", b: k + "b", v, cls }); }, HOT = s.why ? "on" : "";
      head("h1", 5, 37, C ? "label" : s.again ? "place" : "lane", HOT); head("h2", 44, 128, C ? "name" : "name"); if (s.done.length) head("h3", 134, 212, C ? what : "gets");
      if (tags) head("h5", 236, 266, C ? "label" : prize ? "place" : "lane", HOT); head("h4", tags ? 280 : 272, 354, C && !s.tags ? "values" : what + "s");
      WHO.forEach((n, i) => {
        const p = s.order.indexOf(i), here = p >= 0, j = here ? p : s.order.length + s.off.indexOf(i), lit = s.at === i, L = s.again ? p : i, g = got.find(x => x.i === i);
        nodes.push({ k: "n" + i, v: here ? L + base : s.again ? "" : i + base, x: 21, y: Y(j), box: true, bw: 30, cls: here ? lit && num ? "on" : "" : "dim" });
        nodes.push({ k: "p" + i, v: here ? `${n}, ${inp.times[i]}${C ? "" : " s"}` : `${n}, out`, x: 86, y: Y(j), box: true, bw: 86, tap: "p" + i, cls: here ? lit ? "on" : "" : "dim", lbl: here ? `${n}, ${inp.times[i]} seconds. Press to take ${him(i)} off the list` : `${n} isn't on the list. Press to put ${him(i)} back` });
        if (here && g && g.from === null && s.done.includes(i)) nodes.push({ k: "z" + i, v: C ? "nan" : "nothing", x: 173, y: Y(j), box: true, bw: 76, cls: "bad" });
      });
      vals.forEach((v, b) => {
        const g = got.find(x => x.from === b && s.done.includes(x.i)), lit = s.from === b, name = C || prize ? v : v + " bag", lbl = `${name}. Press ${num ? C ? "to use a plain list, without labels" : "to take the numbers off" : C ? "to use a Series, with labels" : "to put numbers on"}`;
        if (tags) nodes.push({ k: "s" + b, v: b + base, x: 251, y: Y(b), box: true, bw: 30, cls: lit ? "on" : g ? "seen" : "" });
        // in the code view, the value stays where it is and a copy goes into the table
        if (C && g) nodes.push({ k: "o" + b, v, x: 314, y: Y(b), box: true, bw: 80, cls: "seen", tap: "way", lbl });
        const at = { k: "b" + b, v, y: Y(g ? s.order.indexOf(g.i) : b), cls: g ? g.ok ? "ok" : "bad" : s.left ? "wait" : "" };
        nodes.push(C ? { ...at, x: g ? 173 : 314, box: true, bw: g ? 76 : 80, ...(g ? {} : { tap: "way", lbl }) } : { ...at, x: g ? 150 : 290, pic: prize ? b < 3 ? "medal" : v : "bag", pw: 30, lab: "right", tap: "way", lbl });
      });
      const n = s.done.length, r = got.filter(g => g.ok && s.done.includes(g.i)).length, m = W.row.length, gaps = got.filter(g => g.from === null && s.done.includes(g.i)).length, stop = W.err && s.end;
      return [
        { t: "graph", k: "list", h: 218, mw: 520, can: C ? "Press a value or a name" : `Press a ${what} or a name`, alt: C ? "The table with its labels, and the values for the new column" : "Your list, and what Tim hands out", nodes, edges },
        { t: "vars", k: "sum", items: [[C ? "right" : "Right", stop ? `0 of ${m}` : n ? `${r} of ${n}` : "?", n === m ? r === m ? "ok" : "bad" : ""], [C ? "nan" : "Empty hands", stop ? C ? "0" : m : n ? gaps : "?"]] },
        { t: "table", k: "all", more: true, cap: C ? "df, and what the new column should be" : "Who gets what, and what it should be", cols: C ? ["", "name", "seconds", what, "should be"] : ["Name", "Place", "Lane", "Gets", "Should get"], rows: s.order.map((i, p) => { const g = got.find(x => x.i === i), show = v => C || prize ? v : v + " bag", has = !s.done.includes(i) ? "" : g.v === null ? C ? "nan" : "nothing" : show(g.v), want = g && s.sorted ? show(g.want) : ""; return { k: WHO[i], cells: C ? [s.again ? p : i, WHO[i], inp.times[i], has, want] : [WHO[i], s.sorted ? p + 1 : "?", i + 1, has, want], cls: s.at === i ? "on" : "" }; }) },
      ];
    },
    tap(k, s, inp) { if (k === "way") inp.way = inp.way === "number" ? "along" : "number"; else { const n = WHO[+k.slice(1)]; inp.out = inp.out.includes(n) ? inp.out.filter(x => x !== n) : [...inp.out, n]; } return { inp }; },
    goals: [
      { n: { e: "Every prize goes to the right person, in any race, and the numbers stay on the prizes", c: "Every prize is right in any order of the rows, and prizes is still a Series" }, ok: x => { const W = work(x.inp); return x.end && W.prize && W.num && W.kind === "right"; }, by: { inp: { way: "number", what: "prize", fresh: "yes", out: ["Ben"], times: [38, 33, 31, 35, 29] } } },
      { n: { e: "Everybody gets their own bag, in any race", c: "Every row has the right bag, in any order of the rows" }, ok: x => { const W = work(x.inp); return x.end && !W.prize && W.kind === "right"; }, by: { inp: { way: "number", what: "bag", fresh: "no", out: ["Ben"], times: [38, 33, 31, 35, 29] } } },
      { n: { e: "Numbers on the prizes, lanes on the list, and still every prize is right", c: "prizes is a Series, no reset_index, and still every prize is right" }, ok: x => { const W = work(x.inp); return x.end && W.prize && W.num && !W.again && W.kind === "luck"; }, by: { inp: { way: "number", what: "prize", fresh: "no", out: [], times: [29, 31, 33, 35, 38] } } },
    ],
    think: ["Before you match two lists by a number, ask <b>what the number means on each side</b>. A place and a person are not the same.", "After a filter or a sort, everybody still has the old number. That's right when you look for somebody, and wrong when you count places.", "A gap is good luck, because you see it. If every field is full, check two or three of them by hand.", "Test with a list in another order. If it's in order from the start, the wrong way works too."],
    life: ["In a cloakroom, you get your coat back by its number, even if somebody has hung up the coats in another order.", "Bus 2 is not the second bus of the day, and seat 1 is not for whoever comes first.", "You sort a table by name, and paste in a column of phone numbers from an unsorted copy. Every field is full, and almost everybody has a stranger's number."],
    map: [["Your list, one line for each swimmer", "<code>df</code>, a DataFrame"], ["The lane number in front of a name", "The label of the row, its index"], ["Whoever started too early is off the list", "<code>df[df[\"ok\"]]</code>, a filter with a mask"], ["You sort, and everybody keeps the lane", "<code>sort_values</code> keeps the labels"], ["Things on the shelf, with a number on each", "A Series: values with labels"], ["Things on the shelf, without numbers", "A plain list, or a NumPy array"], ["Nothing with this number: empty hands", "<code>nan</code>, an empty field"], ["You number the list again from the top", "<code>reset_index(drop=True)</code>"]],
    limit: "pandas counts from 0, so lane 1 has the label 0. In a printed table, <code>nan</code> looks like this: NaN. The code is a small model: pandas does the same with whole columns, in compiled code. And labels don't have to be numbers: names or dates are harder to mistake for places.",
    py: ({ what, out, times }) => `try: RESULT = [[label, r["name"], r["${what}"] if r["${what}"] == r["${what}"] else None] for label, r in hand_out({${WHO.map((n, i) => `${i}: {"name": "${n}", "seconds": ${times[i]}, "ok": ${out.includes(n) ? "False" : "True"}}`).join(", ")}}, ${JSON.stringify(what === "prize" ? PRIZE : OWN)}).items()]
except ValueError: RESULT = "ValueError"`,
  });
})();
// ==== data.stats ====
// Houses with a cat have more mice, because families get a cat where the mice are: each place says that a cat helps, all houses together say the opposite, until a coin decides who gets a cat.
(() => {
  const co = t => `<code>${t}</code>`, opt = (...L) => L.map(([e, c]) => ({ e, c })), x1 = v => (v < 0 ? -1 : 1) * Math.floor(Math.abs(v) * 10 + .5 + 1e-9) / 10 || 0, ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const ASKED = [0, 1, 2, 3, 6], FIELD = 5, FEW = 2;      // houses 0 to 4 stand next to the field, 5 to 9 in the village
  // a small random number generator (mulberry32). A simpler one would give each house a rhythm from toss to toss
  const dice = seed => { let x = seed; return () => { x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, x | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  // a fair coin for ten houses. The generator has a fixed start, so toss number 3 is the same for everybody
  const coin = t => { const r = dice(t * 7919 + 16); let L; do { L = ALL.filter(() => r() < .5); } while (!L.length || L.length === 10); return L; };
  // the same coin for a thousand houses, 500 in each place: how many of them get a cat
  const BIG = Array.from({ length: 20 }, (_, t) => { const r = dice(t * 104729 + 7), half = () => { let n = 0; for (let i = 0; i < 500; i++) if (r() < .5) n++; return n; }; return [half(), half()]; });
  // cats in a of n houses next to the field and in b of n in the village: mice with a cat, minus mice without
  const gap = (a, b, n, m, f) => m * (a * f + b * FEW) / (a + b) - ((n - a) * f + (n - b) * FEW) / (2 * n - a - b);
  const work = ({ cats, skill, field }) => {
    const half = skill === "half", m = half ? .5 : 1, mice = h => (h < FIELD ? field : FEW) * (cats.includes(h) ? m : 1);
    const part = L => { const w = L.filter(h => cats.includes(h)), o = L.filter(h => !cats.includes(h)), sum = Q => Q.reduce((s, h) => s + mice(h), 0), sw = sum(w), so = sum(o), W = w.length ? sw / w.length : null, O = o.length ? so / o.length : null, d = W === null || O === null ? null : W - O;
      return { w, o, sw, so, W, O, d, show: d === null ? null : x1(x1(W) - x1(O)) }; };
    const total = part(ALL), near = part(ALL.slice(0, FIELD)), far = part(ALL.slice(FIELD)), truth = half ? -(field + FEW) / 4 : 0, d = total.d, off = d - truth, zero = v => Math.abs(v) < 1e-9;
    const kind = zero(off) ? "right" : off < 0 ? "better" : zero(d) ? "hidden" : d < 0 ? "worse" : "turned";
    return { half, m, mice, total, near, far, a: near.w.length, b: far.w.length, truth, kind, flat: field === FEW, fair: near.d === null || far.d === null ? null : (near.d + far.d) / 2 };
  };

  PLAY({
    id: "data.stats",
    name: inp => { const d = work(inp).total.show; return d > 0 ? { e: "Houses with a cat have more mice. Should the cats go?", c: "Users with a reminder miss more days. Switch it off?" } : d < 0 ? { e: "Houses with a cat have fewer mice. Is it the cat?", c: "Users with a reminder miss fewer days. Is it the reminder?" } : { e: "As many mice with a cat as without. Do cats do nothing?", c: "Reminder on or off: as many missed days. Is it useless?" }; },
    story: { e: "Ten houses: five stand next to a field, five in the middle of the village. Some of them have a cat.", c: "A learning app can send a reminder every day. Here are ten users, and the days that each of them missed this month." },
    task: ({ by }) => by === "asked" ? { e: "Find out if the cats bring the mice. Then press the coin: it decides which houses get a cat.", c: "Find out if the reminder does harm. Then press the coin: it decides who gets a reminder." } : { e: "Find out if all ten houses together tell the truth about cats. Then press the coin or a house.", c: "Find out if all ten users together tell the truth about the reminder. Then press the coin or a user." },
    press: { e: "Press a house: a cat moves in or out. Press the coin: it decides for all ten houses.", c: "Press a user: the reminder goes on or off. Press the coin: it decides for all ten users." },
    watch: { e: "Where do the cats live? And what do you see if you only compare houses in the same place?", c: "Who has the reminder on? And what do you see if you only compare users of the same group?" },
    got(inp) {
      const { near, far, flat } = work(inp), P = near.d === null ? near : far, all = P.w.length > 0, here = P === near;
      if (near.d === null && far.d === null) return { e: "In one place every house has a cat, in the other none. So you can't tell what comes from the cat and what from the place. No sum can fill such a gap, you need other houses.", c: "In one group everybody has the reminder on, in the other nobody. So you can't tell what comes from the reminder and what from the group. No formula can fill such a gap, you need other data." };
      if (P.d === null) return { e: `${here ? "Next to the field" : "In the village"}, ${all ? "every" : "no"} house has a cat. So you can't see there how it would be ${all ? "without" : "with"} one. No sum can fill such a gap, you need other houses.`, c: `${all ? "All" : "None of the"} ${here ? "forgetful" : "regular"} users have the reminder on. So you can't see how they would do ${all ? "without" : "with"} it. No formula can fill such a gap, you need other data.` };
      if (flat) return { e: "Next to the field there are no more mice than in the village. So it doesn't matter who gets a cat, and all houses together tell the truth. But you only know that because you looked at each place.", c: "Forgetful users miss no more days than the others. So it doesn't matter who has the reminder on, and the total is right. But you only know that because you looked at each group." };
      if (inp.by === "coin") return { e: "A coin doesn't look at the mice, so it prefers no place. With ten houses, chance can still push the result far off. With a thousand, both places get nearly the same share of cats, and the result is close to the truth.", c: "A coin doesn't look at the users, so it prefers no group. With ten users, chance can still push the total far off. With a thousand, both groups get nearly the same share of reminders, and the total is close to the truth." };
      if (inp.by === "you") return { e: "No cat gets better or worse by moving. Still, the result for all houses goes up or down when cats change from one place to the other. So always ask who is in which group, and why.", c: "No reminder gets better or worse when somebody else gets it. Still, the total goes up or down when reminders move from one group to the other. So always ask who is in which group, and why." };
      return { e: "Families with many mice get a cat, so the houses were different before the cats came. Compare houses in the same place, or let a coin decide who gets a cat.", c: "Forgetful users switch the reminder on, so the groups were different from the start. Compare users of the same group, or let a coin decide who gets a reminder." };
    },
    quiz: { q: { e: "Pupils who take extra maths lessons have worse marks than the others. What does that show?", c: "Customers who called the support team leave more often than the others. What does that show?" },
      opts: opt(["That the extra lessons do more harm than good", "That the support team drives customers away"], ["Little, because pupils with bad marks go there", "Little, because people who call already have a problem"], ["That the extra lessons should start much earlier", "That people wait too long before somebody helps them"]), a: 1,
      why: { e: "Whoever has good marks hardly needs extra lessons. So the two groups were different before the first lesson. Compare pupils who had the same marks at the start, or draw lots for the places.", c: "Whoever has no problem doesn't call. So the two groups were different before the first call. Compare customers who had the same problem, or offer help to a random half of them." } },
    start: { cats: ASKED, by: "asked", toss: 0, skill: "half", field: 10 },
    inputs: [
      { k: "by", n: { e: "Who gets a cat", c: "Who gets a reminder" }, t: "pick", opts: [["asked", { e: "families with many mice", c: "whoever switches it on" }], ["coin", { e: "the coin decides", c: "the coin decides" }], ["you", { e: "you decide", c: "you decide" }]] },
      { k: "skill", n: { e: "The cats", c: "A reminder" }, t: "pick", opts: [["half", { e: "catch half of the mice", c: "halves the missed days" }], ["none", { e: "only sleep", c: "changes nothing" }]] },
      { k: "field", n: { e: "Mice in a house next to the field, without a cat", c: "Missed days of a forgetful user, without a reminder" }, t: "range", min: 2, max: 14, step: 2 },
    ],
    fix(n, key) { if (key === "by" && n.by === "asked") n.cats = ASKED.slice(); if (key === "by" && n.by === "coin") { n.toss = n.toss || 1; n.cats = coin(n.toss); } return n; },
    check: ({ cats }) => cats.length && cats.length < 10 ? "" : "Leave at least one with it and one without it, so that you can compare.",
    tries: [
      { n: { e: "Cats that only sleep", c: "A reminder that changes nothing" }, inp: { cats: ASKED, by: "asked", toss: 0, skill: "none", field: 10 } },
      { n: { e: "A cat in every house next to the field", c: "Every forgetful user has it on" }, inp: { cats: [0, 1, 2, 3, 4, 6], by: "asked", toss: 0, skill: "half", field: 10 } },
    ],
    random(r) { let inp; for (let i = 0; i < 20; i++) { const toss = 1 + Math.floor(r() * 90); inp = { cats: coin(toss), by: "coin", toss, skill: r() < .75 ? "half" : "none", field: 6 + 2 * Math.floor(r() * 5) }; if (work(inp).kind !== "right") break; } return inp; },
    hint: { e: "Open <b>Details</b> to see 20 tosses side by side: with ten houses, and with a thousand.", c: "Open <b>Details</b> to see 20 tosses side by side: with ten users, and with a thousand." },
    code: ({ by, skill, field }) => `# ${{ asked: "who has the reminder on? Every user decides", coin: "who gets a reminder? A coin decides: an A/B test", you: "who gets a reminder? You decide" }[by]}
def month(group, reminder):          # how it really works
    days = ${field} if group == "forgetful" else ${FEW}
    return ${skill === "half" ? "days / 2 if reminder else days" : "days                      # it changes nothing"}

def compare(rows):                   # mean on minus mean off
    on = [days for _, reminder, days in rows if reminder]
    off = [days for _, reminder, days in rows if not reminder]
    if not on or not off:
        return None                  # nobody to compare with
    return sum(on) / len(on) - sum(off) / len(off)

def study(users):
    rows = [(g, on, month(g, on)) for g, on in users]
    total = compare(rows)
    parts = []
    for group in ["forgetful", "regular"]:
        same = [row for row in rows if row[0] == group]
        parts.append(compare(same))
    fair = None if None in parts else sum(parts) / len(parts)
    return total, parts, fair`,
    run(inp, add) {
      const { half, total: T, near, far, fair, a, b, truth, kind, flat } = work(inp), { by } = inp, asked = by === "asked", tossed = by === "coin", n1 = T.w.length, n0 = T.o.length, d1 = T.show, f1 = fair === null ? null : x1(fair);
      const s = { look: null, all: 0, near: 0, far: 0, why: false, fair: false, end: false }, cats = n => `${n || "no"} ${n === 1 ? "cat" : "cats"}`, M = n => `${n} ${n === 1 ? "mouse" : "mice"}`, D = n => `${n} ${n === 1 ? "day" : "days"}`;
      const ab = Math.abs(T.d - d1) > 1e-9 ? "about " : "", mean = v => (Math.abs(v - x1(v)) > 1e-9 ? "about " : "") + x1(v), few = d => d > 0 ? `${d} more` : d < 0 ? `${-d} fewer` : "no change", sg = d => d > 0 ? "+" + d : String(d), none = b ? String(b) : "none", U = (n, kind) => n ? `${n} ${kind} ${n === 1 ? "user" : "users"}` : `none of the ${kind} users`;
      const [on, off, cmp, same, parts, all, fr, NO] = ["on", "off", "compare", "same", "parts", "total", "fair", "None"].map(co);
      add([14, 3, 4], s, asked ? `Under each house you see the mice of this week. ${n1} of the 10 houses have a cat, so you can compare.` : tossed ? `You have tossed the coin for each house: heads means a cat, tails means no cat. Now ${n1} of the 10 houses ${n1 === 1 ? "has" : "have"} one.` : `You decide where the cats live: now ${n1} of the 10 houses ${n1 === 1 ? "has" : "have"} one. Under each house you see the mice of this week.`,
        asked ? `Under each user you see the days they missed this month. ${n1} of the 10 users have the reminder on, so you can compare.` : tossed ? `You have tossed the coin for each user: heads means on, tails means off. Now ${n1} of the 10 users ${n1 === 1 ? "has" : "have"} the reminder on.` : `You decide who has the reminder on: now it's ${n1} of the 10 users. Under each user you see the days they missed this month.`);
      s.look = T.w; s.all = 1; add([15, 7], s, n1 === 1 ? `First take the one house with a cat. It has ${M(T.sw)}.` : `First take all houses with a cat: ${T.sw} mice in ${n1} houses. The average is ${T.sw} divided by ${n1}, so ${mean(T.W)}.`, n1 === 1 ? `${on} holds the missed days of the one user with a reminder: ${T.sw}.` : `${on} holds the missed days of the ${n1} users with a reminder: ${T.sw} together, so ${mean(T.W)} on average.`);
      s.look = T.o; s.all = 2; add([8], s, n0 === 1 ? `Then the one house without a cat. It has ${M(T.so)}.` : `Then all houses without a cat: ${T.so} mice in ${n0} houses, so ${mean(T.O)} on average.`, n0 === 1 ? `${off} holds the missed days of the one user without a reminder: ${T.so}.` : `${off} holds the missed days of the ${n0} users without a reminder: ${T.so} together, so ${mean(T.O)} on average.`);
      s.look = null; s.all = 3;
      add([9, 11], s, d1 > 0 ? `So with a cat, a house has ${ab}${d1} more ${d1 === 1 ? "mouse" : "mice"}. It looks as if the cats bring them. But are these houses alike?` : d1 < 0 ? `So with a cat, a house has ${ab}${-d1} fewer ${d1 === -1 ? "mouse" : "mice"}. But is that the cat? Or are these houses different in another way, too?` : "So a house has as many mice with a cat as without. It looks as if cats do nothing. But are these houses alike?",
        d1 > 0 ? `${cmp} returns ${ab}${sg(d1)}: users with a reminder miss more days. It looks as if the reminder does harm. But are these users alike?` : d1 < 0 ? `${cmp} returns ${ab}${d1}: users with a reminder miss fewer days. But is that the reminder? Or are these users different in another way, too?` : `${cmp} returns 0. It looks as if the reminder does nothing. But are these users alike?`,
        kind === "turned" ? { q: { e: "The houses with a cat have more mice. Should the cats go?", c: "The users with a reminder miss more days. Should it be switched off?" }, opts: opt(["Yes, the numbers are clear", "Yes, the numbers are clear"], ["Count a thousand houses first, ten are too few", "Wait for a thousand users first, ten are too few"], ["First ask why these houses have a cat", "First ask why these users have it on"]), a: 2,
          why: { e: "If the houses were different before the cats came, you don't see what the cats do. A thousand houses would show the same mistake, and it would only look more certain.", c: "If the users were different before, you don't see what the reminder does. A thousand users would show the same mistake, and it would only look more certain." } } : null);
      s.look = T.w;
      add([16, 17], s, asked ? flat ? `${a} of the ${n1} cats live next to the field. But this week there are no more mice there than in the village.` : `${a} of the ${n1} cats live next to the field, where the mice come from. Families with many mice get a cat, so the mice were there first.` : `${tossed ? "The coin has put" : "You have put"} ${cats(a)} next to the field and ${none} in the village. ${flat ? "Without a cat, a house has 2 mice in both places." : tossed ? "It doesn't know where the mice are." : "Next to the field there are more mice, with a cat or without."}`,
        asked ? flat ? `${a} of the ${n1} reminders belong to forgetful users. But this month they forget no more than the others.` : `${a} of the ${n1} reminders belong to forgetful users. Whoever misses many days switches it on, so the missed days were there first.` : `${tossed ? "The coin has" : "You have"} switched it on for ${U(a, "forgetful")} and for ${U(b, "regular")}. ${flat ? "Without it, both groups miss 2 days." : tossed ? "It doesn't know who forgets a lot." : "Forgetful users miss more days, with a reminder or without."}`);
      const place = (P, e, c, first) => P.d === null ? [`${P.w.length ? "Every" : "No"} house ${e} has a cat. So there is no house to compare with, and this place can't tell you what a cat changes.`, `${P.w.length ? "All" : "None of the"} ${c} users have the reminder on. So there is nobody to compare with, and ${cmp} returns ${NO}.`]
        : [`${first ? "Now compare only the" : "Then only the"} houses ${e}: ${M(P.W)} with a cat, ${P.O} without. So here a cat ${P.d ? `means ${-P.d} fewer` : "changes nothing"}.`, `${first ? "Now" : "Then"} ${same} holds only the ${c} users: ${D(P.W)} with a reminder, ${P.O} without. So ${cmp} returns ${P.d}: here the reminder ${P.d ? "helps" : "changes nothing"}.`];
      const ln = P => [18, 19, 7, 8, 9, P.d === null ? 10 : 11];
      s.near = 3; s.look = ALL.slice(0, FIELD); add(ln(near), s, ...place(near, "next to the field", "forgetful", true));
      s.far = 3; s.look = ALL.slice(FIELD); add([17, ...ln(far)], s, ...place(far, "in the village", "regular"));
      s.look = null; const say = ab + few(d1), sayC = ab + sg(d1);
      if (fair === null) { const two = near.d === null && far.d === null; s.fair = true; add([20], s, `So ${two ? "each place shows only one side. These ten houses can't tell you what a cat changes" : "one place shows only one side. These ten houses can't tell you what a cat changes there"}: the numbers for it are missing.`, `${two ? `Both ${parts} are` : `One of the ${parts} is`} ${NO}, so ${fr} is ${NO} too. These ten rows can't tell you what the reminder changes${two ? "" : " in that group"}: the numbers for it are missing.`); }
      else {
        const e0 = `In both places a cat ${half ? "helps" : "changes nothing"}`, c0 = `In both groups the reminder ${half ? "helps" : "changes nothing"}`;
        const why = { turned: ["The houses with a cat are mostly next to the field, the others mostly in the village. So all houses together compare field with village, not cat with no cat.", half ? `${all} says the opposite of both ${parts}: that's Simpson's paradox. In ${on} most users are forgetful, in ${off} most are regular, so it compares two kinds of people.` : `In ${on} most users are forgetful, in ${off} most are regular. So ${all} compares two kinds of people, not with and without a reminder.`],
          hidden: [`${e0}, but all houses together say that it does nothing. Most cats live next to the field, where there are more mice anyway, and that hides what they do.`, `${c0}, but ${all} says that it does nothing. Most reminders belong to forgetful users, who miss more days anyway, and that hides what it does.`],
          worse: [`All houses together say: only ${say}. Most cats live next to the field, where there are more mice anyway. So they look worse than they are.`, `${all} says only ${sayC}. Most reminders belong to forgetful users, who miss more days anyway. So the reminder looks worse than it is.`],
          better: half ? [`All houses together say: ${say}. Most cats live in the village, where there are fewer mice anyway. So they look better than they are.`, `${all} says ${sayC}. Most reminders belong to regular users, who miss fewer days anyway. So the reminder looks better than it is.`] : [`${e0}, but all houses together say that cats catch mice. Most of them live in the village, where there are fewer mice anyway.`, `${c0}, but ${all} says that it helps. Most reminders belong to regular users, who miss fewer days anyway.`],
          right: flat ? ["Next to the field there are no more mice than in the village. So it doesn't matter where the cats live, and all houses together tell the truth.", `Forgetful users miss no more days than the others. So it doesn't matter who has the reminder on, and ${all} is right.`] : ["There are as many cats next to the field as in the village. So with a cat or without, half of the houses stand next to the field. Only the cat is different: all houses together tell the truth.", `As many forgetful as regular users have the reminder on. So on both sides, half of the users are forgetful. Only the reminder is different: ${all} is right.`] }[kind];
        const ask = kind === "turned" ? { q: { e: half ? "A cat helps next to the field, and it helps in the village. How can all houses together say the opposite?" : "These cats only sleep. So why do the houses with a cat have more mice?", c: half ? "It helps forgetful users, and it helps regular users. How can the total say the opposite?" : "The reminder changes nothing. So why do users with a reminder miss more days?" }, opts: opt(["There must be a mistake in the sums", "There must be a mistake in the sums"], ["Most cats live where most mice are", "Most reminders belong to users who forget a lot"], [half ? "The cats in the village are better hunters" : "The cat food brings them in", half ? "It works better for regular users" : "The reminders annoy them, so they stay away"]), a: 1,
            why: half ? { e: "The sums are right. But even with a cat, a house next to the field has more mice than a village house without one. That pulls the average of the houses with a cat up.", c: `The sums are right. But even with a reminder, a forgetful user misses more days than a regular user without one. That pulls the average of ${on} up.` } : { e: "Next to the field there are more mice, with a cat or without. Most cats live there, and that pulls the average of the houses with a cat up.", c: `Forgetful users miss more days, with a reminder or without. Most reminders are theirs, and that pulls the average of ${on} up.` } }
          : kind === "better" && !half ? { q: { e: "These cats only sleep. So why does it look as if they caught mice?", c: "The reminder changes nothing. So why does it look as if it helped?" }, opts: opt(["The mice are afraid of them", "Users like to be reminded"], ["Most of them live where there are few mice anyway", "Most of them go to users who miss few days anyway"], ["Ten houses are too few for an average", "Ten users are too few for an average"]), a: 1,
            why: { e: "In each place, a house has as many mice with a cat as without. Only the places are different.", c: "In each group, users miss as many days with a reminder as without. Only the groups are different." } } : null;
        s.why = true; s.look = T.w; add(null, s, ...why, ask);
        s.fair = true; s.look = null;
        add([20], s, !half ? "Place by place you see it: no change next to the field, no change in the village. These cats only sleep." : kind === "right" ? `Place by place you get the same: ${-near.d} fewer and ${-far.d} fewer, on average ${-f1} fewer. The quick way and the careful way agree.` : `So look place by place: ${-near.d} fewer next to the field and ${-far.d} fewer in the village, on average ${-f1} fewer. That's what a cat really changes.`,
          !half ? `${fr} is the average of ${parts}: 0 and 0 give 0. The reminder changes nothing, and now you see it.` : `${fr} is the average of ${parts}: ${near.d} and ${far.d} give ${f1}. ${kind === "right" ? `Here ${all} says the same.` : "Both groups have five users, so both count the same."}`);
      }
      s.end = true; const lead = fair === null ? "So let" : "Or let";
      if (asked) add([21], s, `${lead} the coin decide who gets a cat. It doesn't look at the mice, so it prefers neither place. Your turn: press the coin.`, `${lead} a coin decide who gets the reminder: an A/B test. It doesn't look at the users, so it prefers neither group. Your turn: press the coin.`,
        { q: flat ? { e: "This week both places are alike. If you didn't know that, how would you find out what a cat changes?", c: "This month both groups are alike. If you didn't know that, how would you find out what the reminder changes?" } : { e: "And if you don't know what makes the houses different? How do you find out what a cat changes?", c: "And if you don't know what makes the users different? How do you find out what the reminder changes?" }, opts: opt(["Let a coin decide which houses get a cat", "Let a coin decide who gets the reminder"], ["Count many more houses in the same way", "Wait for many more users"], ["Ask the families if they like their cat", "Ask the users if they like the reminder"]), a: 0,
          why: { e: "With enough houses, a coin spreads every difference almost evenly, also those that nobody has thought of. If you only count more houses in the same way, you repeat the mistake.", c: "With enough users, a coin spreads every difference almost evenly, also those that nobody has thought of. If you only wait for more users, you repeat the mistake." } });
      else if (tossed) add([21], s, fair === null ? "An unlucky toss: one place has no house to compare with. With only ten houses, that happens. Press the coin again." : flat ? `All houses together tell the exact truth: ${say}. Next to the field there are no more mice than in the village, so every toss gives the same result.` : kind === "right" ? `The coin has put as many cats next to the field as in the village, so all houses together tell the exact truth: ${say}. Press it again: the next toss may be off.` : `All houses together say ${say}, the truth is ${few(x1(truth))}. By chance, ${a > b ? "the field got more cats than the village" : "the village got more cats than the field"}: with only ten houses, that happens. Press the coin again.`,
        fair === null ? "An unlucky toss: one group has nobody to compare with. With only ten users, that happens. Press the coin again." : flat ? `${all} is exactly right: ${sayC}. Forgetful users miss no more days than the others, so every toss gives the same result.` : kind === "right" ? `The coin has given as many reminders to forgetful as to regular users, so ${all} is exactly right: ${sayC}. Press it again: the next toss may be off.` : `${all} says ${sayC}, the truth is ${sg(x1(truth))}. By chance, more reminders went to ${a > b ? "forgetful users than to regular ones" : "regular users than to forgetful ones"}: with only ten users, that happens. Press the coin again.`);
      else add([21], s, fair === null ? "You need at least one house with a cat and one without it in each place. Then you can compare in both of them." : flat ? "Move the cats as you like: all houses together tell the truth. Open <b>Change it</b> and let more mice come from the field." : `Press more houses: how far up or down can you push the number for all houses, although ${half ? "every cat catches half of the mice, wherever it lives" : "these cats only sleep"}?`,
        fair === null ? "You need at least one user with a reminder and one without it in each group. Then you can compare in both of them." : flat ? `Switch the reminders as you like: ${all} stays right. Open <b>Change it</b> and let forgetful users miss more days.` : `Press more users: how far up or down can you push ${all}, although the reminder ${half ? "halves the missed days of everybody" : "changes nothing"}?`);
      return [T.d, [near.d, far.d], fair];
    },
    draw(s, { inp, code: C }) {
      const W = work(inp), { cats, by } = inp, tossed = by === "coin", shapes = [], unit = n => C ? `${n} ${n === 1 ? "day" : "days"}` : `${n} ${n === 1 ? "mouse" : "mice"}`;
      shapes.push({ s: "text", k: "t0", x: C ? 34 : 54, y: 7, v: C ? "forgetful" : "next to the field" }, { s: "text", k: "t1", x: C ? 26 : 44, y: 101, v: C ? "regular" : "in the village" });
      if (!C) for (let i = 0; i < 8; i++) shapes.push({ s: "pic", k: "f" + i, pic: "leaf", x: 116 + i * 22, y: 4, r: 15 });
      ALL.forEach(h => { const x = 24 + h % 5 * 60, y = h < FIELD ? 42 : 136, has = cats.includes(h), dim = s.look && !s.look.includes(h), cat = { s: "pic", k: "c" + h, pic: C ? "bell" : "cat", x: x + 13, y: y + 10, r: 21 };
        if (has && dim) shapes.push(cat);      // under a pale house, so that the cat looks pale as well
        shapes.push({ s: "pic", k: "h" + h, pic: C ? "person" : "house", x, y, r: 34, v: unit(W.mice(h)), tap: "h" + h, cls: dim ? "dim" : s.look ? "on" : "", lbl: `${C ? "User" : "House"} ${h + 1}, ${unit(W.mice(h))}, ${has ? "with" : "without"} a ${C ? "reminder" : "cat"}. Press to ${has ? C ? "switch it off" : "take the cat away" : C ? "switch it on" : "bring a cat"}` });
        if (has && !dim) shapes.push(cat); });
      shapes.push({ s: "pic", k: "coin", pic: "coin", x: 324, y: 88, r: 34, v: "coin", tap: "coin", cls: tossed ? "seen" : "", lbl: "Coin. Press to let it decide for all ten" });
      const say = d => d === null ? C ? "None" : "can't tell" : C ? d > 0 ? "+" + d : String(d) : d > 0 ? `${d} more` : d < 0 ? `${-d} fewer` : "no change", no = "-";
      const row = (k, n, P, lv, cls) => ({ k, cells: [n, lv > 0 ? P.W === null ? no : String(x1(P.W)) : "?", lv > 1 ? P.O === null ? no : String(x1(P.O)) : "?", lv > 2 ? say(P.show) : "?"], cls: cls || "" });
      const verdict = W.kind === "right" ? "ok" : "bad", boards = [
        { t: "scene", k: "map", h: 180, mw: 500, x: [0, 346], y: [0, 166], down: true, can: C ? "Press a user or the coin" : "Press a house or the coin", alt: C ? "Ten users in two groups, some with a reminder" : "Ten houses in two places, some with a cat", shapes },
        { t: "table", k: "sum", cap: C ? "Missed days per user, on average" : "Mice per house, on average", cols: C ? ["", "on", "off", "on - off"] : ["", "cat", "no cat", "a cat means"], rows: [row("all", C ? "total" : "all houses", W.total, s.all, s.why ? verdict : s.all && !s.near ? "on" : ""), row("near", C ? "forgetful" : "next to the field", W.near, s.near, s.near && !s.far ? "on" : ""), row("far", C ? "regular" : "in the village", W.far, s.far, s.far && s.look && !s.why ? "on" : ""), { k: "fair", cells: [C ? "fair" : "place by place", "", "", s.fair ? say(W.fair === null ? null : x1(W.fair)) : "?"], cls: s.fair && W.fair !== null ? "ok" : "" }] },
      ];
      // twenty tosses side by side: with ten houses the result jumps around the truth, with a thousand it stays close to it
      const G = (a, b, n) => gap(a, b, n, W.m, inp.field), ten = BIG.map((_, t) => { const L = coin(t + 1), a = L.filter(h => h < FIELD).length; return G(a, L.length - a, 5); }), big = BIG.map(([a, b]) => G(a, b, 500)), own = by === "asked" ? W.total.d : G(4, 1, 5), lo = Math.floor(Math.min(...ten, own, 0) - .5), hi = Math.ceil(Math.max(...ten, own, 0) + .5), one = Math.abs(own - W.truth) < 1e-9;
      boards.push({ t: "plot", k: "luck", more: true, h: 200, mw: 520, cap: C ? "total for 20 tosses of the coin. Circles: 10 users, small dots: 1000 users" : "What all houses together say, for 20 tosses of the coin (-3 means 3 fewer mice). Circles: 10 houses, small dots: 1000 houses", x: [0, 21], y: [lo, hi], xt: [1, 5, 10, 15, 20], yt: [lo, W.truth, 0, hi].filter((v, i, L) => L.indexOf(v) === i), xn: "toss number", lines: [{ pts: [[0, W.truth], [21, W.truth]], cls: "ok" }, ...(one ? [] : [{ pts: [[0, own], [21, own]], cls: "bad" }])],
        dots: [...ten.map((y, t) => ({ k: "d" + t, x: t + 1, y, r: 5, cls: tossed && inp.toss === t + 1 ? "on" : "" })), ...big.map((y, t) => ({ k: "b" + t, x: t + 1, y, r: 2.5, cls: "ok" })), { k: "lt", x: 20.9, y: W.truth, r: 0, v: one ? C ? "truth, and users decide" : "truth, and families decide" : "truth" }, ...(one ? [] : [{ k: "lo", x: 20.9, y: own, r: 0, v: C ? "users decide" : "families decide" }])] });
      return boards;
    },
    tap(k, s, inp) { if (k === "coin") { inp.toss = inp.toss % 90 + 1; inp.by = "coin"; inp.cats = coin(inp.toss); } else { const h = +k.slice(1); inp.by = "you"; inp.cats = inp.cats.includes(h) ? inp.cats.filter(x => x !== h) : [...inp.cats, h].sort((p, q) => p - q); } return { inp }; },
    goals: [
      { n: { e: "Move the cats so that all houses together tell the exact truth", c: "Switch reminders on or off so that the total is exactly right" }, ok: x => x.end && x.inp.by === "you" && work(x.inp).kind === "right", by: { inp: { cats: [0, 1, 5, 6], by: "you", toss: 0, skill: "half", field: 10 } } },
      { n: { e: "The cats only sleep, and all houses together say that cats catch mice", c: "The reminder changes nothing, and the total says that it helps" }, ok: x => x.end && x.inp.skill === "none" && work(x.inp).kind === "better", by: { inp: { cats: [0, 5, 6, 7], by: "you", toss: 0, skill: "none", field: 10 } } },
      { n: { e: "The families choose, no cat moves, and still all houses together tell the exact truth", c: "The users choose, no reminder changes, and still the total is exactly right" }, ok: x => x.end && x.inp.by === "asked" && work(x.inp).kind === "right", by: { inp: { cats: ASKED, by: "asked", toss: 0, skill: "half", field: 2 } } },
    ],
    think: ["Two groups have different results? First ask <b>why somebody is in one group and not in the other</b>.", "Compare like with like: people who were alike before.", "If you can, let chance decide. With enough people, the two groups are then almost alike, also in what nobody has thought of.", "More data doesn't repair a comparison that isn't fair. It only makes the same mistake look more certain."],
    life: ["Whoever carries an umbrella gets wet more often. Umbrellas go out when it looks like rain.", "A hospital that takes the hardest cases loses more patients than others. That doesn't make it a bad hospital.", "The members of a gym are fitter than other people. Many of them were fit when they came."],
    map: [["A house", "One user, one row"], ["Next to the field, or in the village", "<code>group</code>, the confounder: it was there before"], ["A cat lives there", "<code>reminder</code> is on"], ["The mice of this week", "<code>days</code>, the outcome"], ["Families with many mice get a cat", "Self-selection: users switch it on themselves"], ["All houses with a cat against all without", "<code>compare(rows)</code>, the simple comparison"], ["Only houses in the same place", "<code>compare(same)</code>, inside one group"], ["The coin", "Random assignment, an A/B test"]],
    limit: "The numbers are invented, and all houses in one place are alike. Real houses differ, so every average is a bit off by chance. In real life you also see only one side of each house: with its cat, or without. And place by place only works for differences that you know and have written down. The tosses come from a random number generator with a fixed start, so toss number 3 is the same for everybody.",
    py: ({ cats }) => `study([${ALL.map(h => `("${h < 5 ? "forgetful" : "regular"}", ${cats.includes(h) ? "True" : "False"})`).join(", ")}])`,
  });
})();
// ==== data.abtest ====
// Peeking: eight friends test lucky socks that do nothing, and you choose on which evenings somebody looks, to see how often luck looks like proof.
(() => {
  const F = 8, D = 7, P = 8, M = 2147483647, C0 = 1609872536, DAYS = [1, 2, 3, 4, 5, 6, 7], Z = { usual: 1.96, wider: 2.5 }, SHARE = { nothing: .5, warm: 2 / 3 };
  const NAMES = ["Ada", "Ben", "Cem", "Dia", "Eli", "Hana", "Jon", "Lea"], DAY = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], IDS = NAMES.map((_, t) => t);
  const co = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], one = (L, a, b) => L.length === 1 ? a : b;
  const E = L => and(L.map(t => NAMES[t])), T = L => and(L.map(t => "T" + t)), span = (a, b) => a === b ? DAY[a] : `${DAY[a]} ${b === a + 1 ? "and" : "to"} ${DAY[b]}`, spanC = (a, b) => a === b ? "Day " + a : `Days ${a} ${b === a + 1 ? "and" : "to"} ${b}`;
  const lines = (L, a = "is", b = "are") => L.length === 1 ? `${NAMES[L[0]]}'s line ${a}` : `The lines of ${E(L)} ${b}`;
  const cent = q => Math.round(100 * q), keys = o => Object.keys(o).map(Number), num = v => v < 0 ? "−" + -v : String(v);
  // every win is one mark: +1 in the lucky socks, -1 in the plain ones. A small random generator, the same one as in the Python
  const kept = {};
  const walks = ({ seed, sock }) => kept[seed + sock] || (kept[seed + sock] = (() => {
    let x = (seed * 48271 + C0) % M; const next = () => (x = x * 16807 % M) / M, W = IDS.map(() => [0]); for (let i = 0; i < 5; i++) next();
    for (let d = 0; d < D; d++) for (const t of IDS) for (let i = 0; i < P; i++) W[t].push(W[t][W[t].length - 1] + (next() < SHARE[sock] ? 1 : -1));
    return W;
  })());
  const outside = (W, t, d, z) => Math.abs(W[t][d * P]) > z * Math.sqrt(d * P);
  // the edge of the road lies between the last lead that is still ordinary and the first one that counts
  const edge = (d, z) => { const n = d * P, top = Math.floor(z * Math.sqrt(n)); return d ? ((top - n) % 2 ? top - 1 : top) + 1 : 1; };
  const stopsOf = (W, looks, z) => { const s = {}; for (const d of looks) for (const t of IDS) if (!(t in s) && outside(W, t, d, z)) s[t] = d; return s; };
  // the exact share of notebooks that stop somewhere: carry along how likely each lead is. If the socks really help, only a line that leaves on their side counts
  const chance = (looks, z, share) => {
    let run = { 0: 1 }, stop = 0;
    for (let n = 1; n <= D * P; n++) {
      const a = {}; for (const l of keys(run)) { a[l + 1] = (a[l + 1] || 0) + run[l] * share; a[l - 1] = (a[l - 1] || 0) + run[l] * (1 - share); } run = a;
      if (n % P === 0 && looks.includes(n / P)) for (const l of keys(run)) if (Math.abs(l) > z * Math.sqrt(n)) { if (share === .5 || l > 0) stop += run[l]; delete run[l]; }
    }
    return stop;
  };
  const mine = i => chance(i.looks, Z[i.line], SHARE[i.sock]), sunday = i => chance([D], Z.usual, SHARE[i.sock]);
  // the plan to compare with: the usual road for somebody who chose the wide one, else one look on Sunday, or every evening for somebody who chose just that
  const other = i => i.line === "wider" ? { looks: i.looks, line: "usual" } : { looks: i.looks.length === 1 && i.looks[0] === D ? DAYS : [D], line: "usual" };
  const X0 = 10, CW = 47, Y0 = 52, TALL = 226;
  PLAY({
    id: "data.abtest",
    name: ({ sock }) => sock === "warm" ? { e: "Warm socks really help. Who notices it?", c: "8 tests in which B really is better" } : { e: "Socks can't bring luck. Why does the notebook say they do?", c: "8 A/A tests: how many false winners does peeking find?" },
    story: { e: "Do lucky socks help at cards? Eight friends test it for a week. Before each round, a coin decides: lucky socks or plain ones?", c: "Eight A/B tests run for 7 days. A coin decides who sees A and who sees B. Every buyer is counted." },
    task: ({ sock }) => sock === "warm" ? { e: "See how many friends notice that the socks help. Then open the notebooks on fewer evenings.", c: "See how many tests find the better B. Then look at the results on fewer days." }
      : { e: "See how many friends luck can fool. Then open the notebooks on fewer evenings.", c: "See how many tests are stopped with a winner. Then look at the results on fewer days." },
    press: { e: "Press an evening to open the notebooks on it, or to leave them closed.", c: "Press a day to look at the results on it, or not." },
    watch: { e: "The moment when a line leaves the grey road. And where is the same line on Sunday?", c: "The moment when a line leaves the grey road. And where is the same line on day 7?" },
    got: ({ sock }) => sock === "warm" ? { e: "What really helps pulls the lines further and further off the road, and with more looks you find it earlier. But a line that has only just left the road can also be luck. So plan the looks before you start.", c: "If B really is better, <code>lead</code> grows with the data, and more looks find it earlier. But a lead just beyond <code>limit</code> can also be chance. So plan the looks before you start." }
      : { e: "A line that only wanders leaves the road now and then. Looking doesn't change it. But if you stop as soon as you like what you see, every extra look is one more chance for luck to win.", c: "If A and B are the same, <code>lead</code> only wanders, and now and then it crosses <code>limit</code>. With every look that may stop the test, a false winner gets more likely. So plan the looks before you start." },
    quiz: { q: { e: "You toss a coin with your brother for the last piece of cake: best of 3. He loses. \"Best of 5!\" He loses. \"Best of 7!\" What is unfair?", c: "A team checks the p-value every day and stops as soon as it is below 0.05. A and B are the same. How often does it find a \"winner\"?" },
      opts: [{ e: "Nothing: the coin is fair each time", c: "In 5% of such tests: 0.05 means 5%" }, { e: "He stops only when he is ahead", c: "In more than 5% of such tests" }, { e: "More tosses help the better player", c: "In fewer than 5%: it checks more often" }], a: 1,
      why: { e: "Every toss is fair, but the end isn't. He goes on when he is behind and stops when he is ahead. So luck gets one chance after another, always for him.", c: "The 5% holds for one look at a planned moment. With a look every day, chance can cross the line on any of them, and the first time ends the test." } },
    start: { looks: DAYS.slice(), line: "usual", sock: "nothing", seed: 42 },
    inputs: [
      { k: "looks", n: { e: "Open the notebooks on", c: "LOOKS (days)" }, t: "many", num: true, opts: DAYS.map(d => [d, { e: DAY[d].slice(0, 3), c: String(d) }]) },
      { k: "line", n: { e: "The grey road", c: "LINE" }, t: "pick", opts: [["usual", { e: "usual", c: "1.96 (one look: about 5%)" }], ["wider", { e: "wider", c: "2.5 (stricter)" }]] },
      { k: "sock", n: { e: "The lucky socks", c: "B_SHARE" }, t: "pick", opts: [["nothing", { e: "do nothing", c: "0.5: B is no better" }], ["warm", { e: "are warm, and that helps", c: "2/3: B is better" }]] },
      { k: "seed", n: { e: "Another week, other luck", c: "seed" }, t: "range", min: 1, max: 999, fmt: (v, code) => code ? String(v) : "week " + v },
    ],
    fix(n) { n.looks = DAYS.filter(d => n.looks.includes(d)); return n; },
    check: ({ looks }) => looks.length ? "" : "Choose at least one day to look.",
    tries: [
      { n: { e: "The same week, one look on Sunday", c: "The same data, one look on day 7" }, inp: { looks: [7], line: "usual", sock: "nothing", seed: 42 } },
      { n: { e: "Every evening, a wider road", c: "Look every day, stricter line" }, inp: { looks: DAYS.slice(), line: "wider", sock: "nothing", seed: 42 } },
      { n: { e: "Warm socks that really help", c: "B really is better" }, inp: { looks: DAYS.slice(), line: "usual", sock: "warm", seed: 42 } },
    ],
    random(r) {
      const looks = r() < .6 ? DAYS.slice() : DAYS.filter(() => r() < .5);
      return { looks: looks.length ? looks : [D], line: r() < .8 ? "usual" : "wider", sock: r() < .8 ? "nothing" : "warm", seed: 1 + Math.floor(r() * 999) };
    },
    hint: { e: "Press an evening in the picture to open or close the notebooks. The marks stay the same: only what you see of them changes.", c: "Press a day in the picture to look or not. The data stay the same: only the days with a look change." },
    code: ({ looks, line, sock }) => `LOOKS = [${looks.join(", ")}]
LINE = ${line === "usual" ? "1.96      # chance stays inside in about 95% of looks" : "2.5       # stricter: inside in about 99%"}
B_SHARE = ${sock === "warm" ? "2 / 3  # of 3 buyers, 2 saw B: B is better" : "0.5    # half of the buyers saw B: no better"}

def run_tests(tests=8, days=7, per_day=8):
    lead = [0] * tests       # buyers with B minus with A
    winners = {}             # test -> day it was stopped
    for day in range(1, days + 1):
        for t in range(tests):
            for _ in range(per_day):
                lead[t] += 1 if random() < B_SHARE else -1
        if day in LOOKS:
            limit = LINE * sqrt(day * per_day)
            for t in range(tests):
                if t not in winners and abs(lead[t]) > limit:
                    winners[t] = day
    return winners`,
    run(inp, add) {
      const W = walks(inp), z = Z[inp.line], warm = inp.sock === "warm", wide = inp.line === "wider", L = inp.looks.length, only = L === 1 ? inp.looks[0] : 0;
      const s = { day: 0, won: {}, now: [], looks: inp.looks, line: inp.line, end: false };
      const lead = (t, d) => W[t][d * P], lim = d => z * Math.sqrt(d * P), out = (t, d) => outside(W, t, d, z);
      // how many of 100 lines are off the road on this one evening by luck alone. With so few rounds the usual 5% is only roughly right, so work it out exactly
      const luck = d => 100 * chance([d], z, .5), few = q => q < 1 ? "not even 1 of 100 lines is" : `only about ${Math.round(q)} of 100 lines ${Math.round(q) === 1 ? "is" : "are"}`;
      // who has found what is really there? If the socks help, a line that went down has only been turned round by luck
      const hits = won => keys(won).filter(t => !warm || lead(t, won[t]) > 0);
      // off the road during the day, but back in the evening: the picture shows it, but nobody looks then
      const poke = (t, d) => !out(t, d) && IDS.slice(1).some(i => Math.abs(W[t][(d - 1) * P + i]) - (edge(d - 1, z) * (P - i) + edge(d, z) * i) / P >= 1.5);
      add([6, 7], s, warm ? "The room is cold, and the lucky socks are warm. With warm feet you think better, so now they really help: about two of three wins come in them. The friends don't know that. They see only their marks, and the grey road that shows how far luck usually gets." : "After each win, a mark goes into the notebook: up if it came in the lucky socks, down if it came in the plain ones. Socks can't play cards, so all of this is luck. The grey road shows how far luck usually gets: the more rounds, the further.",
        warm ? `${co("B_SHARE")} is 2/3: of three buyers, about two saw B. So B really is better, and ${co("lead")} will tend to grow. The team doesn't know that yet.` : `All 8 tests compare two identical versions: ${co("B_SHARE")} is 0.5. So each step of ${co("lead")} is a coin toss, up for a buyer who saw B, down for one who saw A. This is called an A/A test.`);
      let from = 1, stops = 0, told = [], asked = false, poked = false;
      // "what comes next?", asked in the step after the first friend has stopped
      const next = d => {
        if (warm || asked || !stops) return null; asked = true;
        const f = keys(s.won)[0], up = lead(f, s.day) > 0;
        return { q: { e: `${NAMES[f]} has stopped counting, but plays on, and we secretly go on counting. Where will the line go from here?`, c: `T${f} has been stopped, but the simulation goes on. Where will lead[${f}] go from here?` },
          opts: [{ e: up ? "Further up: it's a winning streak" : "Further down: it's a losing streak", c: up ? "Further up: B is winning" : "Further down: A is winning" }, { e: `Back to the middle: it's the ${up ? "plain" : "lucky"} socks' turn now`, c: `Back to 0: it's ${up ? "A" : "B"}'s turn now` }, { e: "Nobody can know: the next round is a new toss", c: "Nobody can know: each buyer is a new toss" }], a: 2,
          why: { e: "The coin remembers nothing, so up and down are equally likely in each round. But the more rounds there are, the less one lucky evening counts.", c: "The buyers don't know about each other, so up and down stay equally likely. But the limit grows every day, and an old lucky lead counts for less and less." } };
      };
      const first = { q: { e: "Why does a coin decide about the socks? The friends could just choose.", c: "Why does a coin decide who sees B? The users could just choose." }, opts: [{ e: "A coin is quicker than thinking", c: "A coin is quicker to program" }, { e: "They might keep the lucky socks for the easy games", c: "Those who choose B might buy more anyway" }, { e: "With a coin, both pairs are worn equally often, exactly", c: "With a coin, both groups have exactly the same size" }], a: 1, why: { e: "Then the lucky socks would win more often, but only because the games were easier. A coin has no favourites. It doesn't share the rounds out exactly equally, but that isn't needed.", c: "Then B would get the praise for its users. After a random split, only the version differs in a systematic way. The two groups are only roughly equal in size, and that's fine." } };
      const quiet = to => {   // days on which nobody stops, all of them open or all of them closed: at most three in one step
        const open = inp.looks.includes(to), n = to - from + 1; if (n < 1) return; const k = open && from === 1 ? 1 : Math.ceil(n / Math.ceil(n / 3)); if (k < n) { calm(from + k - 1, open); quiet(to); } else calm(to, open);
      };
      const calm = (to, open) => {
        const a = from, days = span(a, to), dayC = spanC(a, to), these = DAYS.filter(d => d >= a && d <= to), gone = keys(s.won), all = gone.length === F, q = a === 1 ? warm ? null : first : next(to); s.day = to; s.now = [];
        const back = gone.filter(t => !out(t, to) && !told.includes(t)), still = gone.filter(t => out(t, to)), free = IDS.filter(t => !(t in s.won)), hid = free.filter(t => these.some(d => out(t, d))), day = open && !poked && !only ? free.filter(t => these.some(d => poke(t, d))) : [];
        // luck gets its next chance at the next look, which isn't always tomorrow
        const after = inp.looks.find(d => d > to), go = `${gone.length ? "The others go" : "Everybody goes"} on counting`, was = one(day, "was", "were");
        const rest = to === D ? "The week is over." : all ? "All eight have stopped." : warm ? `${go}. A real help shows more clearly with every round.` : after ? `${go}, and ${after === to + 1 ? "tomorrow" : "on " + DAY[after]} luck gets its next chance.` : "Nobody looks again this week, so luck gets no other chance.";
        const restC = to === D ? "The tests are over." : all ? "All of them have been stopped." : warm ? "A real difference needs some buyers before it shows." : gone.length ? "The others run on." : "All of them run on.";
        if (!open) add([8, 11, 12], s, `${days}: the notebooks stay closed. ${hid.length ? `${lines(hid, "was", "were")} off the road for a while, but nobody looked, so nobody ${warm ? "noticed" : "stopped"}.` : all ? "All eight have stopped already." : warm ? `Nobody looks, so nobody ${gone.length ? "else " : ""}can notice anything.` : "Nobody looks, so nobody can stop too early."}`,
          `${dayC}: not in ${co("LOOKS")}, so the results stay closed. ${hid.length ? `${T(hid)} ${one(hid, "was", "were")} beyond the limit for a while, but ${warm ? "nobody saw it" : "no test was stopped for it"}.` : all ? "All tests have been stopped already." : `The ${gone.length ? "other " : ""}tests just run on.`}`, q);
        else if (a === 1) add([8, 11, 12, 13, 15], s, `Monday evening: each friend has won ${to * P} rounds, and you open the notebooks. All lines are on the road. ${warm ? "Even a real help needs some rounds before it shows." : "Luck often gets this far, so nobody stops."}`,
          `${dayC}: ${to * P} buyers in each test, and ${co("limit")} is ${lim(to).toFixed(1)}. No ${co("abs(lead[t])")} is beyond it. ${wide ? "So all tests run on." : "The z-test says p > 0.05 everywhere, so all tests run on."}`, q);
        else add([8, 11, 12, 13, 15], s, `${days}: ${only === D ? `you open the notebooks for the first time. All lines are on the road, so ${warm ? "nobody notices that the socks help" : "luck fools nobody"}.` : `in the evening${to > a ? "s" : ""}, no ${gone.length ? "new " : ""}line is off the road. ${day.length ? `${one(day, "One was", "Some were")} during the day, but nobody looked then, so it doesn't count. ` : ""}${warm ? rest : back.length ? `${lines(back)} back on it. But ${one(back, NAMES[back[0]] + " has", "they have")} stopped counting and never ${one(back, "finds", "find")} out.` : still.length ? `${lines(still)} still off the road, so it really looks like proof.${day.length ? "" : " " + rest}` : rest}`}`,
          `${dayC}: ${co("limit")} is ${lim(to).toFixed(1)} now, and no ${gone.length ? "other " : ""}test is beyond it. ${day.length ? `${T(day)} ${was} off the road during the day, but the code compares only at the end of a day. ` : ""}${warm ? restC : back.length ? `${T(back)} ${one(back, "is", "are")} inside again: ${co("lead")} ${and(back.map(t => num(lead(t, to))))}. But ${one(back, "that test was", "those tests were")} stopped, so nobody sees it.` : still.length ? `${T(still)} ${one(still, "is", "are")} still beyond it, so it looks like a real effect.` : restC}`, q);
        if (day.length) poked = true; if (open) told = told.concat(back); from = to + 1;
      };
      for (const d of DAYS) {
        const fresh = inp.looks.includes(d) ? IDS.filter(t => !(t in s.won) && out(t, d)) : [];
        if (d > from && inp.looks.includes(d) !== inp.looks.includes(d - 1)) quiet(d - 1);
        if (!fresh.length) { if (d === D) quiet(d); continue; }
        quiet(d - 1); const q = next(d) || (d === 1 && !warm ? first : null); from = d + 1; s.day = d; s.now = fresh; for (const t of fresh) s.won[t] = d; stops++;
        const n = d * P, a = fresh[0], w = (n + lead(a, d)) / 2, up = fresh.filter(t => lead(t, d) > 0), down = fresh.filter(t => lead(t, d) < 0), N = E(fresh), won = `${w === n ? "all" : w ? (w * 2 < n ? "only " : "") + w : "none"} of ${NAMES[a]}'s ${n} wins came in the lucky socks`;
        const say = one(fresh, up.length ? "\"My socks work!\"" : "\"My socks bring bad luck!\"", up.length === fresh.length ? "\"Our socks work!\"" : up.length ? "\"The socks matter!\"" : "\"Our socks bring bad luck!\"");
        const winner = one(fresh, `a winner: ${up.length ? "B" : "A"}`, "winners"), late = warm ? fresh.filter(t => DAYS.some(x => x < d && !inp.looks.includes(x) && out(t, x) && lead(t, x) > 0)) : [];
        const why = warm ? !up.length ? "That's wrong: the socks do help. But luck can even turn a line round." : down.length ? `The socks do help. But luck has turned ${one(down, "one", "some")} of these lines round.` : stops === 1 ? "This time it's true. But a notebook with nothing but luck could look the same."
          : late.length ? `${one(fresh, "It was", late.length === fresh.length ? "They were" : "Some of them were")} off the road before, but nobody looked.` : d === D ? "It took a whole week to show, but now it does." : ["What really helps, helps every evening.", "The longer they count, the clearer it gets.", "Some need more rounds than others, because luck still plays a part."][(stops - 2) % 3]
          : d === D ? `Even one look at the very end can hit a lucky moment, in about ${Math.round(luck(D))} of 100 notebooks.` : ["", "Every new look is a new chance for luck to look like proof.", "One evening off the road is enough. All the evenings on it don't count, because nobody stops on those.", "The socks still do nothing. With enough looks, luck finds somebody."][Math.min(stops - 1, 3)];
        const whyC = warm ? !up.length ? "But B is better: chance has turned the result round." : down.length ? `B is better, but chance has turned ${one(down, "one", "some")} of these results round.` : stops === 1 ? `This time the ${one(fresh, "winner is", "winners are")} real. But from this one look you can't tell.`
          : late.length ? `${one(fresh, "It was", late.length === fresh.length ? "They were" : "Some of them were")} beyond the limit before, but nobody looked.` : d === D ? "It took the whole week to show." : ["A real difference adds up with every buyer.", "The more data, the clearer it gets.", "Some tests need more buyers than others, because chance still plays a part."][(stops - 2) % 3]
          : d === D ? `Even a single look on day ${D} finds a false winner in about ${Math.round(luck(D))}% of the tests.` : ["", "Every look gives chance a new try.", "One day beyond the limit ends a test. A day inside doesn't, so only the lucky days count.", "A and B are still the same. With enough looks, chance finds a winner."][Math.min(stops - 1, 3)];
        add([8, 11, 12, 13, 15, 16], s, `${DAY[d]}: ${fresh.length === 1 ? `${won}, and the line is off the road.` : `the lines of ${N} are off the road. For example, ${won}.`} ${stops === 1 && !warm && d < D ? `By luck alone, ${few(luck(d))} off the road on a ${DAY[d]}. So ${N} ${one(fresh, "stops", "stop")} counting: ${say}` : `${N} ${one(fresh, "stops", "stop")}${stops > 1 ? ", too" : ""}: ${say} ${why}`}`,
          `Day ${d}: ${co("lead")} of ${T(fresh)} is ${and(fresh.map(t => num(lead(t, d))))}, further from 0 than ${co("limit")} = ${lim(d).toFixed(1)}. ${stops === 1 && !warm && d < D ? `The z-test says p < ${wide ? "0.0125" : "0.05"}, so the team stops and announces ${winner}. But A and B are the same: ${one(fresh, "a <b>false positive</b>", "<b>false positives</b>")}.` : `The team stops and announces ${winner}. ${whyC}`}`, q);
      }
      // the same notebooks with another plan
      const K = keys(s.won), H = hits(s.won), k = H.length, wrong = K.filter(t => !H.includes(t)), B = other(inp), won = stopsOf(W, B.looks, Z[B.line]), O = hits(won), o = O.length, all7 = B.looks.length === D && !wide, start = Math.min(...O.map(t => won[t])), pc = cent(mine(inp)), base = cent(sunday(inp));
      const third = all7 ? k ? { e: "None, because more looks make you more careful", c: "None, because more looks find mistakes" } : null : o < k ? { e: "More, because after many rounds things are clearer", c: "More, because more data find more" } : { e: `All ${F}, because after a whole week it must show`, c: `All ${F}, because more data find more` };
      const ask = !warm && !wide && k !== o ? { q: { e: all7 ? "Suppose you had opened the same notebooks every evening. How many friends would luck have fooled?" : "Suppose you had opened the same notebooks only once, on Sunday. How many friends would luck have fooled?", c: `The same data, but LOOKS = [${B.looks.join(", ")}]. How many tests would be stopped with a winner?` },
        opts: [all7 ? { e: `${o}, because every look is a new chance`, c: `${o}, because every look is a new chance` } : { e: `${o}, because only Sunday counts`, c: `${o}, because only day ${D} counts` }, { e: `${k}, because the marks are the same`, c: `${k}, because the data are the same` }, third].filter(Boolean), a: 0,
        why: only && !all7 ? { e: "The marks are the same, but the moment isn't. If you may choose the evening after you have seen the lines, you can often choose a lucky one.", c: "The data are the same, but the moment isn't. If the day may be chosen after the data are in, somebody can often choose a lucky one." }
          : o > k && !all7 ? { e: "The marks are the same, but the evenings aren't. This week, Sunday happens to be a lucky evening. On average, one planned look fools fewer friends than many.", c: `The data are the same, but the days aren't. This time, day ${D} happens to be a lucky one. On average, one planned look finds fewer false winners than many.` }
            : { e: "The marks are the same, but the rule isn't. One look gives luck one chance to be off the road at the right moment. Many looks give it many.", c: "The data are the same, but the rule isn't. One look gives chance one try. Every extra look that may stop the test gives it another." } } : null;
      Object.assign(s, { day: D, now: [], looks: B.looks, line: B.line, won });
      const what = wide ? "The same notebooks and the same looks, but with the usual road" : all7 ? "The same notebooks, opened every evening" : "The same notebooks, opened only on Sunday", whatC = wide ? `The same data and the same looks, but ${co("LINE = 1.96")}` : `The same data with ${co(`LOOKS = [${B.looks.join(", ")}]`)}`;
      add(null, s, warm ? `${what}: ${o ? `${o === F ? "all 8 friends" : `${o} of 8 friends`} would notice that the socks help, ${!all7 && !wide ? "but nobody before Sunday" : o > 1 ? `the first of them on ${DAY[start]}` : `on ${DAY[start]}`}.` : "nobody would notice that the socks help."} ${wide ? "On a wider road, a real help has to go further before it counts. That's the price for being fooled less often." : all7 || L > 1 ? "With more looks, you can notice a real help earlier. That's why people like to look." : "The more rounds, the clearer a real help shows. But you have to wait for it."}`
        : wide ? `${what}: luck would have fooled ${o ? E(O) : "nobody, either"}. On a wider road, a line has to go further before it counts. ${L > 1 ? "That makes up for the many chances." : "With only one look, you don't need that."}`
          : `${what}: luck would have fooled ${o ? E(O) : "nobody"}. The marks haven't changed. ${all7 ? "But luck would have had seven chances, not one." : L === 1 ? "Only your evening has." : o > k ? "Luck would have had only one chance, but this week it takes it." : `But luck would have had one chance, not ${L}.`}`,
        warm ? `${whatC}: ${o} of 8 tests find the better B${o ? all7 || wide ? `, ${o > 1 ? "the first " : ""}on day ${start}` : `, but only on day ${D}` : ""}. ${wide ? `With a stricter ${co("LINE")}, a real difference needs a bigger lead. That's the price for fewer false winners.` : all7 || L > 1 ? "More looks can find a real difference earlier. That's why peeking is so tempting." : "The more data, the clearer a real difference shows. But you have to wait for it."}`
          : wide ? `${whatC}: ${o ? `${T(O)} would have been stopped.` : "no test would have been stopped, either."} ${L > 1 ? `The stricter ${co("LINE")} makes up for the many looks. That's the idea of <b>sequential tests</b>.` : `With only one planned look, you don't need a stricter ${co("LINE")}.`}`
            : `${whatC}: ${o ? `${T(O)} would have been stopped` : "no test would have been stopped"}. The data haven't changed. ${all7 ? "But chance would have had seven tries, not one." : L === 1 ? "Only the day of the look has." : o > k ? "Chance would have had only one try, but this time it takes it." : `But chance would have had one try, not ${L}.`}`, ask);
      const stay = H.filter(t => out(t, D) && lead(t, D) > 0).length, miss = F - K.length, looks = (L === 1 ? `one look on ${DAY[only]}` : L + " looks") + (wide ? " and the wider road" : "");
      const later = only === D ? "" : stay === k ? k === 1 ? ", and the line is still off the road on Sunday" : `, and all ${k} lines are still off the road on Sunday` : !stay ? k === 1 ? ", but the line is back on the road on Sunday" : ", but on Sunday these lines are back on the road" : `, and ${stay} of these ${k} lines ${stay === 1 ? "is" : "are"} still off the road on Sunday`;
      Object.assign(s, { looks: inp.looks, line: inp.line, won: stopsOf(W, inp.looks, z), end: true });
      add([17], s, warm ? `With your plan, ${k ? `${k === F ? "all 8 friends" : `${k} of 8 friends`} ${k === 1 ? "has" : "have"} noticed that the socks help${later}` : "nobody has noticed that the socks help"}.${wrong.length ? ` ${E(wrong)} ${one(wrong, "believes", "believe")} the opposite.` : ""} With more rounds, a real help pulls the lines further and further off the road. Luck can't do that.`
        : `With your ${looks}, luck has fooled ${k > 2 ? `${k} of 8 friends` : k ? E(K) : "nobody"}. ${wide ? `On average, it now fools ${pc ? `only about ${pc}` : "fewer than 1"} of 100 friends. The price: if something really helps a little, you notice it later, or not at all.`
          : only === D ? `On average, it still fools about ${pc} of 100 friends. No test can rule that out. But with one planned look, you know the risk before you start.`
            : only ? "One look is fair only if you choose the evening before the first round. Now that you can see the lines, you could pick the luckiest evening."
              : `That was one week. On average, luck fools ${pc} of 100 friends like this, and only ${base} of 100 with one look on Sunday.`}`,
        warm ? `Returns ${co("winners")}: ${k ? `${k} of 8 tests` : "no test"} found the better B.${wrong.length ? ` ${T(wrong)} announced A, because chance turned the result round.` : ""} ${miss ? `${miss === 1 ? "One" : miss === F ? "All 8" : miss} missed it: too little <b>power</b>.` : "With a smaller difference, some would miss it."} With more buyers, a real difference moves ${co("lead")} further and further beyond the limit. Chance can't do that.`
          : `Returns ${co("winners")}: ${k} of 8, although A and B are the same. ${wide ? `On average, ${L === 1 ? "one look finds" : `${L} looks find`} a false winner in ${pc ? `about ${pc}%` : "fewer than 1%"} of the tests. The price: a B that really is better needs a bigger lead, too.`
            : only === D ? `On average it's about ${pc}%: with one planned look, the test keeps what the 5% line promises.`
              : only ? "One look is fair only if the day was fixed before the test. Choosing it now, with the data in view, is peeking, too."
                : `On average, ${L} looks find a false winner in ${pc}% of the tests, and one look on day ${D} in ${base}%.`}`);
      return s.won;
    },
    draw(s, { inp, code }) {
      const W = walks(inp), z = Z[s.line], warm = inp.sock === "warm", sh = [], flat = [].concat(...W), hi = Math.max(20, ...flat) + 6, lo = Math.min(-20, ...flat) - 2, end = Y0 + TALL;
      const x = i => X0 + i * CW / P, at = v => Y0 + (hi - v) * TALL / (hi - lo), bow = t => (t - (F - 1) / 2) * .9;   // bow: lines with the same lead lie side by side
      const pts = (t, a, b) => Array.from({ length: b - a + 1 }, (_, j) => [x(a + j), at(W[t][a + j]) + bow(t)]);
      const all = [0, ...DAYS];
      sh.push({ s: "poly", k: "road", pts: all.map(d => [x(d * P), at(edge(d, z))]).concat(all.slice().reverse().map(d => [x(d * P), at(-edge(d, z))])), fill: "var(--plane)", line: "var(--inbd)" });
      const note = (k, y, v) => ({ s: "circle", k, x: X0 + 52, y, r: .1, v, fill: "transparent", line: "transparent" });
      for (const d of DAYS) {
        const on = s.looks.includes(d), me = inp.looks.includes(d), cur = d === s.day && !s.end;
        if (on) sh.push({ s: "line", k: "v" + d, a: [x(d * P), d < 3 ? Y0 + 14 : Y0], b: [x(d * P), d < 3 ? end - 14 : end], line: cur ? "var(--ac)" : "var(--acline)" });
        sh.push({ s: "pic", k: "b" + d, pic: code ? on ? "chart" : "lock" : on ? "book" : "notebook", x: x((d - .5) * P), y: 13, r: 22, v: code ? "day " + d : DAY[d].slice(0, 3), cls: cur ? "on" : on ? "open" : "" });
        sh.push({ s: "poly", k: "c" + d, pts: [[x((d - 1) * P) + 1, 0], [x(d * P) - 1, 0], [x(d * P) - 1, end], [x((d - 1) * P) + 1, end]], fill: "transparent", line: "transparent", tap: "d" + d, lbl: `${code ? "Day " + d : DAY[d]}: ${me ? code ? "you look. Press to skip it" : "notebooks open. Press to leave them closed" : code ? "no look. Press to look" : "notebooks closed. Press to open them"}` });
      }
      sh.push(note("up", Y0 + 13, code ? "B is ahead" : "lucky socks ahead"), note("dn", end + 3, code ? "A is ahead" : "plain socks ahead"));
      const to = s.day * P, gone = keys(s.won), cut = t => t in s.won ? s.won[t] * P : to;
      for (const t of IDS) if (to && !(t in s.won)) sh.push({ s: "poly", k: "p" + t, open: true, pts: pts(t, 0, to), line: "var(--inbd)" });
      for (const t of gone) if (to > cut(t)) sh.push({ s: "poly", k: "q" + t, open: true, pts: pts(t, cut(t), to), line: "color-mix(in srgb, var(--ac) 50%, var(--plane))" });
      for (const t of gone) sh.push({ s: "poly", k: "p" + t, open: true, pts: pts(t, 0, cut(t)), line: s.now.includes(t) ? "var(--ac)" : "var(--ink)" });
      for (const t of gone) { const v = W[t][cut(t)], X = x(cut(t)), Y = at(v) + bow(t); sh.push({ s: "dot", k: "w" + t, x: X, y: Y, r: 5.5, fill: warm && v > 0 ? "var(--ok)" : "var(--bad)", line: "var(--card)" }); }
      const put = [[X0 + 52, Y0 + 11, 38], [X0 + 52, end + 1, 38]];   // where a word stands already: middle, height, half its width
      for (const d of DAYS) for (const g of [1, -1]) {   // friends who stop on the same evening share a label
        const L = gone.filter(t => s.won[t] === d && W[t][d * P] * g > 0); if (!L.length) continue; const v = L.length > 2 ? `${L.length} ${code ? "tests" : "friends"}` : L.map(t => code ? "T" + t : NAMES[t]).join(", "), half = v.length * 3.2 + 1;
        const X = Math.max(half + 2, x(d * P) - 7 - half), base = at(g * Math.max(...L.map(t => Math.abs(W[t][d * P])))) - g * 14, y = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, -4, -5, -6, -7, -8, -9].map(j => base - g * 8 * j).find(y => y > Y0 && y < end && put.every(b => Math.abs(b[0] - X) > b[2] + half + 2 || Math.abs(b[1] - y) >= 16)) || base;   // further out, else on the other side of the dot
        put.push([X, y, half]); sh.push({ s: "text", k: "n" + d + g, x: X, y, v });
      }
      const bar = (n, q, k) => ({ k, n, v: s.end ? cent(q) : 0, show: s.end ? `${cent(q)} of 100` : "?", cls: k === "you" && s.end ? "on" : "" });
      return [
        { t: "scene", k: "road", h: end + 14, mw: 520, x: [0, 346], y: [0, end], down: true, can: code ? "Press a day: look or don't look" : "Press an evening: open or closed", cap: code ? "lead of each test. The grey road: within limit" : "One line for each friend", alt: code ? "The lead of 8 tests over 7 days" : "Eight lines, one for each friend, over seven evenings", shapes: sh },
        { t: "bars", k: "of100", max: 100, cap: warm ? code ? "Tests that find the better B, on average" : "How many of 100 notice that the socks help?" : code ? "False winners, on average" : "How many of 100 friends does luck fool?", items: [bar(code ? "your LOOKS" : "Your plan", mine(inp), "you"), bar(code ? "only day 7" : "Sunday only", sunday(inp), "one")] },
        { t: "vars", k: "now", more: true, items: code ? [["day", s.day], ["limit", (z * Math.sqrt(to)).toFixed(1)], ["winners", `{${gone.map(t => `${t}: ${s.won[t]}`).join(", ")}}`]] : [["Wins of each friend", to], ["Off the road from", s.day ? `${edge(s.day, z) + 1} ahead` : "-"], [warm ? "Noticed the help" : "Fooled by luck", `${gone.filter(t => !warm || W[t][s.won[t] * P] > 0).length} of ${F}`]] },
      ];
    },
    tap(k, s, inp) { const d = +k.slice(1); inp.looks = DAYS.filter(x => x === d ? !inp.looks.includes(x) : inp.looks.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Look on 5 evenings or more, and still let luck fool at most 5 of 100 friends", c: "Look on 5 days or more, with at most 5% false winners" }, ok: x => x.end && x.inp.sock === "nothing" && x.inp.looks.length >= 5 && cent(mine(x.inp)) <= 5, by: { inp: { looks: DAYS.slice(), line: "wider", sock: "nothing", seed: 42 } } },
      { n: { e: "Look only once, and still let luck fool 2 friends or more", c: "Get 2 false winners or more with one single look" }, ok: x => x.end && x.inp.sock === "nothing" && x.inp.looks.length === 1 && keys(x.result).length >= 2, by: { inp: { looks: [4], line: "usual", sock: "nothing", seed: 42 } } },
    ],
    think: ["Before the test, write down three things: <b>what you count, how long, and when you look</b>. Afterwards, everybody can find a moment that suits them.", "If somebody shows you a winner, ask: how often did you look, and what would have made you go on?", "Looking isn't the mistake. Stopping because of what you see is. If you must be able to stop early, use a stricter line (a sequential test).", "Eight friends, or eight numbers in one test: the more things you check, the more often luck wins somewhere. So before you start, choose the one that decides."],
    life: ["You throw at the basket until three balls in a row go in. Then you go home and say: \"I always score.\"", "You time your way to school every morning, and tell everybody about the fastest one.", "Studies of new medicines may stop early, too. But the rule for that, a stricter line, is written down before the first patient."],
    map: [["The coin before each round", "Random assignment to A or B"], ["Plain socks, lucky socks", "Control (A) and treatment (B)"], ["A mark after a win", "One buyer: a step of <code>lead</code>"], ["Opening the notebooks in the evening", "A look at the results: <code>day in LOOKS</code>"], ["The edge of the grey road", "<code>limit</code>: beyond it, the z-test says p &lt; 0.05"], ["\"My socks work!\"", "A test in <code>winners</code>. If A and B are the same: a false positive"]],
    limit: "The first week is a lively one: on average, luck fools fewer than two of the eight friends. The two bars are worked out exactly, for this small model. With so few rounds, the usual road is only roughly right: on a single evening, luck leaves it in 4 to 8 of 100 notebooks, not in exactly 5. That everybody wins 8 rounds a day is invented, and so is how much warm socks help. Real tests often have thousands of users, and they compare shares, because the groups are hardly ever exactly equal in size. And when a real test is stopped, nobody sees how its line would have gone on.",
    pre: `from math import sqrt
X = [0]
def random():
    X[0] = X[0] * 16807 % ${M}
    return X[0] / ${M}
def start(seed):
    X[0] = (seed * 48271 + ${C0}) % ${M}
    for _ in range(5): random()
def chance(looks, line, share):
    run, stop = {0: 1.0}, 0.0
    for n in range(1, ${D * P} + 1):
        after = {}
        for l, q in run.items():
            after[l + 1] = after.get(l + 1, 0) + q * share
            after[l - 1] = after.get(l - 1, 0) + q * (1 - share)
        run = after
        if n % ${P} == 0 and n // ${P} in looks:
            for l in list(run):
                if abs(l) > line * sqrt(n):
                    q = run.pop(l)
                    if share == 0.5 or l > 0: stop += q
    return stop`,
    py: inp => `start(${inp.seed})
RESULT = [run_tests(), chance(LOOKS, LINE, B_SHARE), chance([${D}], 1.96, B_SHARE)]
LOOKS, LINE = ${JSON.stringify(other(inp).looks)}, 1.96
start(${inp.seed})
RESULT.append(run_tests())`,
    out: R => [R.result, mine(R.inp), sunday(R.inp), stopsOf(walks(R.inp), other(R.inp).looks, 1.96)],
    tol: 1e-9,
  });
})();
// ==== data.metrics ====
// Vanity metrics and retention: in six weeks of a running group the list of names only grows, but the number of people who come again shows if your plan works.
(() => {
  const N = 6, NEW = 10, GAIN = 2, TOP = 9, ALL = [1, 2, 3, 4, 5, 6];
  const co = t => `<code>${t}</code>`, WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], word = n => WORDS[n] || String(n), Cap = t => t[0].toUpperCase() + t.slice(1);
  // Python's round(): a half goes to the even neighbour
  const round = x => { const f = Math.floor(x), d = x - f; return d > .5 || d === .5 && f % 2 ? f + 1 : f; };
  const FIX = [
    { say: "It's too fast for beginners.", so: "So now there is a slow group, too", row: "slow group" },
    { say: "On Sundays we forget about it.", so: "So now you send a message on Saturday", row: "message" },
    { say: "Afterwards everybody just goes home.", so: "So now there is tea after the run", row: "tea" },
    { say: "It's always the same way.", so: "So now you run another way each week", row: "new ways" },
  ];
  const share = (first, fixes) => Math.min(TOP, first + GAIN * fixes);
  // the plan without any words: how many people come again in the last week?
  const quick = (ads, first) => {
    const C = []; let fixes = 0, again = 0;
    for (const w of ALL) { C.forEach((n, i) => { C[i] = round(n * share(first, fixes) / 10); }); again = C.reduce((a, b) => a + b, 0); if (ads.includes(w)) C.push(NEW); else if (again) fixes++; }
    return again;
  };
  const kept = {};   // for each start: the most people who come again, for 0 to 6 weeks with posters
  const best = first => kept[first] || (kept[first] = Array.from({ length: 1 << N }, (_, b) => ALL.filter(w => b >> (w - 1) & 1)).reduce((M, ads) => { M[ads.length] = Math.max(M[ads.length], quick(ads, first)); return M; }, Array(N + 1).fill(0)));
  const RH = 40, H = N * RH + 4;
  PLAY({
    id: "data.metrics",
    name: { e: "The list gets longer and longer. Who still comes to run?", c: "Registered, active, retained: which number warns you?" },
    story: { e: "You start a running group, every Sunday in the park. Each week you have time for one thing: posters, or making the run better.", c: "An app has six weeks to grow. Each week the team has time for one thing: ads, or fixing what drives users away." },
    task: { e: "Choose what you do in each week, so that as many people as possible come again in week 6.", c: "Choose the work for each week, so that retained is as high as possible in week 6." },
    press: { e: "Press the picture next to a week to swap: put up posters, or ask the runners what is missing.", c: "Press the picture next to a week to swap its work: \"ads\" or \"fix\"." },
    watch: { e: "The list of names, and the people who come again. When do these two numbers go different ways?", c: "registered and retained. When do these two numbers go different ways?" },
    got: { e: "The list of names can only grow, so it can't warn you. Look at who comes again. When few do, posters only fill the gaps. So start small, find out what is missing, and only then put up more posters.", c: "<code>registered</code> can only grow, so it can't warn you. Look at <code>retained</code>: how many of each cohort come back? When few do, ads only replace those who leave. So start with a few users, fix, then advertise." },
    quiz: { q: { e: "A library is proud: 5,000 people have a library card, more than ever before. What do you ask to find out if people like it?", c: "An app loses more and more of its users, but the ads go on. Which number still rises?" },
      opts: [{ e: "How many new cards did you give out last month?", c: "Users who come back each week" }, { e: "How many of last year's new members still come?", c: "Registered users" }, { e: "How many people live in the town?", c: "Share of last week's new users who return" }], a: 1,
      why: { e: "A card is given out once and then counts for ever. Only people who come again show that the library is worth a second visit.", c: "Nobody is taken off that list, so each new account makes it longer. It looks good whatever happens. That's a vanity metric." } },
    start: { ads: [1, 2, 3, 4], first: 3 },
    inputs: [
      { k: "ads", n: { e: "Posters in week", c: "weeks with \"ads\"" }, t: "many", num: true, opts: ALL.map(w => [w, String(w)]) },
      { k: "first", n: { e: "Come again at the start", c: "START" }, t: "range", min: 1, max: 9, fmt: (v, code) => code ? v * 10 + "%" : v + " of 10" },
    ],
    fix(n) { n.ads = ALL.filter(w => n.ads.includes(w)); return n; },
    check: () => "",
    tries: [
      { n: { e: "Posters every week", c: "Ads every week" }, inp: { ads: ALL.slice(), first: 3 } },
      { n: { e: "First ask, then posters", c: "First fix, then ads" }, inp: { ads: [3, 4, 5, 6], first: 3 } },
      { n: { e: "People love the run already", c: "Users love the app already" }, inp: { ads: ALL.slice(), first: 8 } },
    ],
    random(r) {
      const ads = ALL.filter(w => r() < (w === 1 ? .85 : .55));
      return { ads: ads.length > 1 ? ads : [1, 4, 6], first: r() < .6 ? 3 : 1 + Math.floor(r() * 9) };
    },
    hint: { e: "Asking helps only when somebody is there to answer. And posters help more when people like what they find.", c: "\"fix\" needs users who can tell you what is wrong. And \"ads\" are worth more when keep is high." },
    code: ({ ads, first }) => `PLAN = [${ALL.map(w => ads.includes(w) ? '"ads"' : '"fix"').join(", ")}]
START = ${first * 10}   # % of the users who come back in the next week

def run_app(plan, new=10):
    cohorts = []     # for each, its active users week by week
    fixes = 0
    for work in plan:
        keep = min(90, START + 20 * fixes)
        for c in cohorts:
            c.append(round(c[-1] * keep / 100))
        retained = sum(c[-1] for c in cohorts)
        if work == "ads":
            cohorts.append([new])
        elif retained:   # no users: nobody to ask
            fixes += 1
    registered = sum(c[0] for c in cohorts)
    active = sum(c[-1] for c in cohorts)
    return registered, active, retained`,
    run(inp, add) {
      const { ads, first } = inp, s = { w: 0, rows: [], names: 0, today: 0, again: 0, end: false }, C = () => s.rows.filter(r => r.c);
      add([5, 6], s, `The pictures on the left are your plan. Posters bring ten new people. Asking the runners makes the run better, so that more of them come again. At the start, ${first === 1 ? "only one of ten does" : `${word(first)} of ten do`}.`,
        `The pictures on the left are the ${co("PLAN")}. ${co("\"ads\"")} bring ten new users. ${co("\"fix\"")} removes something that drives users away, so more of them come back. At the start it's ${first * 10}% a week: ${co("START")}.`);
      let fixes = 0, told = false, askedFlat = false, askedStop = false, askedOnly = false, before = "", grewBy = 0; const seen = { better: 0, grow: 0, slower: 0, flat: 0, gone: 0, empty: 0, full: 0 };
      for (const w of ALL) {
        const post = ads.includes(w), was = s.today, K = share(first, fixes), had = C().length, W = `Week ${w}: `;
        const now = C().map(r => round(r.c[r.c.length - 1] * K / 10)), back = now.reduce((a, b) => a + b, 0), away = was - back;
        // the questions: three moments where people guess wrong
        let q = null;
        if (post && !askedFlat && before === "P" && back && Math.abs(back + NEW - was) <= 1) {
          askedFlat = true;
          q = { q: { e: `The posters bring ten new people again. How big will the group be on Sunday?`, c: `The ads bring ten new users again. How will active change?` },
            opts: [{ e: "Ten people bigger than last week", c: "It rises by about 10" }, { e: "Much bigger: runners bring their friends", c: "It rises faster every week" }, { e: "About as big as last week", c: "It stays about the same" }], a: 2,
            why: { e: `Last week ${was} people came. ${Cap(word(back))} of them come${back === 1 ? "s" : ""} again, the others stay away. The new people only fill the gaps.`, c: `Of last week's ${was} users, ${back} come${back === 1 ? "s" : ""} back. The ${away} who are gone (churn) take away what the ads bring.` } };
        } else if (!post && !askedStop && before === "P" && back && away > 2) {
          askedStop = true;
          q = { q: { e: `This week you have no time for posters. ${was} people came last Sunday, and ${s.names} names are on the list. How many will come now?`, c: `No ads this week. ${was} users were active last week, and ${s.names} are registered. How many are active now?` },
            opts: [{ e: `About ${was}, as last week`, c: `About ${was}, as last week` }, { e: `${back}: only the people who come again`, c: `${back}: only those who come back` }, { e: "Nobody: without posters, nobody thinks of it", c: "None: without ads, nobody opens it" }], a: 1,
            why: { e: `${s.names > NEW ? "Each time you put up posters, ten people were there for the first time. Without them you see how many really like the run." : `Everybody was there for the first time. Only now do you see how many of them like the run.`}`, c: `${s.names > NEW ? "In each week with ads, ten of the active users were new. Without them you see what the app is really worth to people." : "They were all new. Only now do you see to how many of them the app is worth a second visit."}` } };
        } else if (!post && !askedOnly && before === "A" && back && back < was && K > share(first, fixes - 1)) {
          askedOnly = true;
          q = { q: { e: `The run is better now: ${K} of 10 come again, not ${share(first, fixes - 1)}. But again you put up no posters. What happens to the group?`, c: `keep is ${K * 10}% now, not ${share(first, fixes - 1) * 10}%. But again there are no ads. What happens to active?` },
            opts: [{ e: "It still gets smaller, only more slowly", c: "It still falls, only more slowly" }, { e: "It grows, because people like the run more", c: "It rises, because the app is better" }, { e: "It stays the same size", c: "It stays the same" }], a: 0,
            why: { e: `Better means that fewer people stay away. But some still do, and nobody new comes. A group grows only when more people come than stay away.`, c: `A higher ${co("keep")} means less churn, not none. And nobody is new. active rises only when more users join than leave.` } };
        }
        C().forEach((r, i) => { r.c.push(now[i]); });
        s.w = w; s.again = back;
        if (post) { s.rows.push({ c: [NEW] }); s.names += NEW; } else s.rows.push({ e: "", c2: "" });
        s.today = back + (post ? NEW : 0);
        const row = s.rows[w - 1], base = had ? [7, 8, 9, 10, 11, 12] : [7, 8, 9, 11, 12], turn = (k, list) => list[Math.min(seen[k]++, list.length - 1)];
        const circles = had && !told && away > 0; if (circles) told = true;
        let e, c;
        if (post) {
          const diff = s.today - was, rings = circles ? " The circles are the people who stay away." : "";
          if (!had) [e, c] = ["your posters bring ten people, and everybody writes a name on the list. Next Sunday you will see if they like the run.",
            `${co("cohorts")} gets its first list, ${co("[10]")}: the users who joined this week. Next week you will see if the app is worth coming back to.`];
          else if (!back) [e, c] = [`nobody from the weeks before comes again.${rings} The posters bring ten new people, so you start from the beginning.`,
            `${co("retained")} is 0: nobody from the earlier cohorts comes back. The ten new users start from zero.`];
          else if (before === "A" && K > first) [e, c] = turn("better", [
            [`the posters bring ten people again. But the run isn't the same as before: ${K} of these ten will come again, not ${first}. So the same posters are worth more now.${rings}`,
              `ten new users again. But ${co("keep")} is ${K * 10}% now, not ${first * 10}%, so ${K} of them will come back next week. The same ads are worth more.`],
            [`the posters bring ten people again, and ${K} of them will come again. Each change helps with everybody who comes later.`,
              `ten new users again, and ${K} of them will come back next week: ${co("keep")} is ${K * 10}%. A fix helps with every later cohort, too.`]]);
          else if (diff > 1 && !(seen.grow && diff < grewBy)) seen.grow++, [e, c] = [`${back} of last week's ${was} people come again, and ten are new.${rings} More people come than stay away, so the group grows.`,
            `${co("keep")} is ${K * 10}%, so ${back} of last week's ${was} users come back. 10 are new and ${away} ${away === 1 ? "is" : "are"} gone (churn${circles ? ", the circles" : ""}), so ${co("active")} grows to ${s.today}.`];
          else if (diff > 1) [e, c] = turn("slower", [
            [`${back} of last week's ${was} people come again, and ten are new.${rings} In a bigger group, more people stay away: ${word(away)} this time. So it still grows, but more slowly.`,
              `the more users there are, the more of them leave: ${away} this time. So ${co("active")} still grows, but more slowly, to ${s.today}.`],
            [`ten people come and ${word(away)} ${away === 1 ? "stays" : "stay"} away. The group grows by the difference, and that is only ${word(diff)} now.`,
              `10 users are new and ${away} ${away === 1 ? "is" : "are"} gone, so ${co("active")} grows by the difference: ${diff}. Now it's ${s.today}.`],
            [`ten come and ${word(away)} stay away. The posters bring the same number every week, but a bigger group loses more. So the gain gets smaller.`,
              `10 new minus ${away} gone is ${diff}. The ads bring the same number every week, but churn rises with the number of users.`],
            [`ten come and ${word(away)} stay away. Once ten people stay away every week, the group stops growing.`,
              `10 new minus ${away} gone is ${diff}. Once churn reaches 10 users a week, ${co("active")} stops growing.`]]);
          else [e, c] = turn("flat", [
            [`ten people are new, but ${away} of last week's ${was} stay away.${rings} So the group ${diff ? "hardly changes" : "stays as big as it was"}, and only the list gets longer.`,
              `10 users are new, but ${away} of last week's ${was} are gone (churn${circles ? ", the circles" : ""}). New minus churned is ${NEW - away}, so ${co("active")} ${diff ? "hardly moves" : "stands still"}. Only ${co("registered")} grows.`],
            [`again ten people come and ${word(away)} stay away. It's like a bucket with a hole: you pour and pour, but it never gets fuller.`,
              `again 10 users are new and ${away} are gone. It's a leaky bucket: the ads only replace the users who leave.`],
            [`the same again. The list says ${s.names} now, and that sounds like a success. But only ${s.today} people run.`,
              `the same again. ${co("registered")} is ${s.names} now, which looks like success. ${co("active")} is ${s.today}.`],
            [`one more week of posters, ten more names, and still only ${s.today} people.`,
              `one more week of ads. ${co("registered")} is ${s.names}, but ${co("active")} is only ${s.today}, and ${co("retained")} is ${back}.`]]);
          grewBy = diff;
          add(base.concat(13), s, W + e, W + c, q);
        } else if (back) {
          const f = FIX[Math.min(fixes, FIX.length - 1)], K2 = share(first, fixes + 1), full = K >= TOP, late = w === N; fixes++;
          row.e = full ? "nothing is missing" : late ? `${f.row}: ${K2} of 10 would come again` : `${f.row}: now ${K2} of 10 come again`; row.c2 = `fixes = ${fixes}${late ? ", but no week is left" : `, next week keep = ${K2 * 10}%`}`;
          e = `${before === "P" ? "no posters, so nobody is new. " : ""}${was === 1 ? "the one person from last week comes" : `${back} of last week's ${was} come${back === 1 ? "s" : ""}`} again${circles ? " (the circles are the others)" : ""}. You ask ${fixes > 1 ? "again " : ""}what is missing. `
            + (full ? seen.full++ ? `Still nothing. ${away ? "But without new people, even a group that likes the run gets smaller." : "Everybody likes the run, but nobody new hears of it."}` : `Nothing: ${K} of 10 come again already, and it can hardly get better.` : `"${f.say}" ${f.so}, and ${late ? `${K2} of 10 would come again. But the six weeks are over.` : `from now on ${K2} of 10 come again.`}`);
          c = `${before === "P" ? "no ads, so nobody is new. " : ""}${co("retained")} is ${back}. `
            + (full ? seen.full > 1 ? `${co("keep")} stays at 90%: ${co("min")} allows no more. ${away ? `Without new users, ${co("active")} still falls.` : "And nobody is new."}` : `The team fixes something, but ${co("keep")} is at 90% already, and ${co("min")} allows no more.` : `${fixes > 1 ? "The team asks again and fixes the next problem." : "The team asks them what drives users away, and fixes it."} ${co("fixes")} becomes ${fixes}, so ${late ? `${co("keep")} would be ${K2 * 10}% from now on. But the six weeks are over.` : `next week ${co("keep")} is ${K2 * 10}%.`}`);
          add(base.concat(14, 15), s, W + e, W + c, q);
        } else {
          row.e = "nobody to ask"; row.c2 = "retained = 0: nobody to ask";
          [e, c] = had ? turn("gone", [
            [`nobody comes any more, so there is nobody to ask. All ${s.names} names are still on the list, but nobody runs.`, `${co("retained")} is 0: nobody comes back, so nobody can say what is wrong. ${co("registered")} is still ${s.names}.`],
            [`nobody again. Without posters nobody new comes, and there is nobody who could tell you what is wrong.`, `${co("retained")} is 0 again. Without ads nobody new comes, and there is nobody to ask.`],
            [`still nobody. Only the list looks as good as ever.`, `still nobody. Only ${co("registered")} looks as good as ever.`]])
            : turn("empty", [
              [`you want to ask the runners what is missing. But nobody has come yet, so nobody can tell you. The run stays as it is.`, `${co("retained")} is 0, so there is nobody to ask, and ${co("fixes")} stays 0. The work of this week is lost.`],
              [`still nobody here, so there is still nobody to ask. First, people have to hear about the run.`, `${co("retained")} is 0 again, and so is ${co("fixes")}. First, somebody has to join.`],
              [`nobody again. Another week without posters is another week without people.`, `still 0 users. Another week without ads is another week without anybody to ask.`]]);
          add(base.concat(14), s, W + e, W + c, q);
        }
        before = post ? "P" : "A";
      }
      const B = best(first), p = ads.length, same = B[p], top = Math.max(...B), least = B.indexOf(top), asks = N - B.lastIndexOf(top), lastPost = ads.includes(N), k = s.again;
      s.end = true;
      const have = `${s.names} names are on the list, ${lastPost ? `and ${s.today} people run today. But ${k ? "ten" : "all"} of them are here for the first time: ${k ? `only ${k} came again` : "nobody came again"}.` : k ? `but only ${k} ${k === 1 ? "person comes" : "people come"} to run.` : "but nobody comes to run."}`;
      const haveC = `Returns ${co(`(${s.names}, ${s.today}, ${k})`)}.`;
      add([16, 17, 18], s, !p ? "Six weeks, and nobody has come. A good run doesn't help if nobody has heard of it. Put up posters in at least one week."
        : k === top ? `${lastPost ? `${s.today} people run today, and ${k} of them came again.` : `${k} people came again today.`} No other plan brings more. ${first >= TOP ? `${Cap(word(first))} of ten like the run anyway, so there is nothing to repair, and every poster pays.` : "First ten people came, then the run got better, and only then the posters went up again. So more of the new people stay."}`
          : k === same ? p === N ? `${have} ${first > 6 ? `${Cap(word(first))} of ten like the run anyway, so posters pay. Even so, with` : "Posters bring people, but they don't make them stay. With"} ${word(asks)} week${asks === 1 ? "" : "s"} for asking, up to ${top} would come again.` : `${have} No other order of these weeks does better. But with ${p < least ? "more" : "fewer"} poster weeks, up to ${top} would come again.`
            : `${have} In every order of these weeks, the list gets just as long. But in the best order, ${same} ${same === 1 ? "person" : "people"} would come again.`,
        !p ? `Returns ${co("(0, 0, 0)")}. Even a good app has no users if nobody has heard of it. Put ${co("\"ads\"")} into at least one week.`
          : k === top ? `${haveC} No other plan has a higher ${co("retained")}. ${first >= TOP ? `${co("START")} is 90% already, so there is nothing to fix, and ads pay in every week.` : `First ten users joined, then ${co("keep")} went up, and only then the ads ran again. So more of the new users stay.`}`
            : k === same ? p === N ? `${haveC} ${first > 6 ? `${co("START")} is high, so the ads pay. Even so, with` : "Ads bring users, but they don't make them stay. With"} ${word(asks)} ${co("\"fix\"")} ${asks === 1 ? "week" : "weeks"}, ${co("retained")} could be ${top}.` : `${haveC} No other order of this plan has a higher ${co("retained")}. But with ${p < least ? "more" : "fewer"} weeks of ads, it could be ${top}.`
              : `${haveC} In every order of this plan, ${co("registered")} is ${s.names}. So it can't tell a good plan from a bad one. ${co("retained")} can: in the best order it is ${same}.`);
      return [s.names, s.today, s.again];
    },
    draw(s, { inp, code }) {
      const sh = [];
      for (const w of ALL) {
        const y = (w - .5) * RH + 2, on = inp.ads.includes(w), cur = w === s.w && !s.end, r = s.rows[w - 1];
        if (cur) sh.push({ s: "poly", k: "band", pts: [[0, y - RH / 2 + 1], [351, y - RH / 2 + 1], [351, y + RH / 2 - 1], [0, y + RH / 2 - 1]], fill: "var(--plane)", line: "var(--inbd)" });
        sh.push({ s: "text", k: "t" + w, x: 25, y, v: (code ? "week " : "Week ") + w });
        sh.push({ s: "pic", k: "b" + w, pic: on ? "megaphone" : code ? "tool" : "chat", x: 70, y, r: 22, cls: cur ? "on" : "", tap: "w" + w, lbl: `Week ${w}: ${code ? on ? "ads. Press for fix" : "fix. Press for ads" : on ? "posters. Press to ask the runners instead" : "asking the runners. Press to put up posters instead"}` });
        if (!r) { sh.push({ s: "circle", k: "p" + w, x: 204, y: y + 9, r: .1, v: code ? on ? "\"ads\": ten new users" : "\"fix\": what drives users away?" : on ? "posters: ten new people" : "ask: what is missing?", fill: "transparent", line: "transparent" }); continue; }
        if (r.c) {
          const n = r.c[r.c.length - 1];
          for (let i = 0; i < NEW; i++) sh.push(i < n ? { s: "pic", k: `r${w}-${i}`, pic: code ? "person" : "runner", x: 103 + i * 19.6, y, r: 22 } : { s: "circle", k: `o${w}-${i}`, x: 103 + i * 19.6, y, r: 3.5, fill: "transparent", line: "var(--inbd)" });
          sh.push({ s: "text", k: "n" + w, x: 324, y, v: code ? `${n} / ${NEW}` : `${n} of ${NEW}` });
        } else sh.push({ s: "text", k: "f" + w, x: 208, y, v: code ? r.c2 : r.e });
      }
      const bar = (k, n, v, cls) => ({ k, n, v, show: String(v), cls }), T = s.rows.map((r, i) => [r, i + 1]).filter(([r]) => r.c);
      return [
        { t: "scene", k: "weeks", h: H + 14, mw: 520, x: [0, 346], y: [0, H], down: true, cap: code ? "Each row of ten: one cohort, and who is active now" : "Each row of ten: the new people of that week", alt: code ? "Six weeks with their work, and the cohort of each week" : "Six weeks: what you do, who came first in that week, and who still comes", shapes: sh },
        { t: "bars", k: "nums", max: N * NEW, cap: code ? `After week ${s.w}` : s.w ? `On Sunday of week ${s.w}` : "Before the first Sunday", items: [bar("reg", code ? "registered" : "On the list", s.names, ""), bar("act", code ? "active" : "Here today", s.today, ""), bar("ret", code ? "retained" : "Came again", s.again, "on")] },
        { t: "table", k: "coh", more: true, cap: code ? "cohorts: active users, by weeks after joining" : "How many still run, 0 to 5 weeks after the first time", cols: [code ? "cohort" : "New in", "0", "1", "2", "3", "4", "5"], rows: T.length ? T.map(([r, w]) => ({ k: "c" + w, cells: [(code ? "week " : "week ") + w].concat([0, 1, 2, 3, 4, 5].map(i => i < r.c.length ? r.c[i] : "")) })) : [{ k: "none", cells: ["-", "", "", "", "", "", ""] }] },
      ];
    },
    tap(k, s, inp) { const w = +k.slice(1); inp.ads = ALL.filter(x => x === w ? !inp.ads.includes(x) : inp.ads.includes(x)); return { inp }; },
    goals: [
      { n: { e: "At the start, 3 of 10 come again. Plan the weeks so that 12 people or more come again in the end", c: "With START = 30, get retained up to 12 or more" }, ok: x => x.end && x.inp.first <= 3 && x.s.again >= 12, by: { inp: { ads: [1, 4, 5, 6], first: 3 } } },
      { n: { e: "The same start, but only 20 names on the list. Even so, let 10 people come again", c: "With START = 30 and only 20 registered users, get retained up to 10" }, ok: x => x.end && x.inp.first <= 3 && x.inp.ads.length <= 2 && x.s.again >= 10, by: { inp: { ads: [1, 5], first: 3 } } },
      { n: { e: "Find a start for which posters in all six weeks are the best plan", c: "Find a START for which ads in all six weeks are the best plan" }, ok: x => x.end && x.inp.ads.length === N && x.s.again === Math.max(...best(x.inp.first)), by: { inp: { ads: ALL.slice(), first: 9 } } },
    ],
    think: ["Ask about every number: can it fall when things go badly? If it can't, it can't warn you.", "Don't look only at the total. Take the people who came for the first time in the same week, and follow them: how many are still there later?", "Few people come again? Find out why before you invite more. Ask those who left, too: they know best what was missing.", "Say exactly what counts as active. Somebody who has only received your message hasn't run."],
    life: ["You opened an app once and never again. In its number of downloads, you still count.", "Many people join a gym in January. Only in March can you see how many of them like it there.", "The list of books that you have started gets longer every year. How many of them you finish tells you more."],
    map: [["A name on the list", "A registered user: <code>registered</code> can only grow"], ["The new people of one week, one row", "A cohort: one list in <code>cohorts</code>"], ["Putting up posters", "<code>\"ads\"</code>: acquisition"], ["Asking what is missing, and changing it", "<code>\"fix\"</code>: one more in <code>fixes</code>, so <code>keep</code> rises"], ["3 of 10 come again", "Retention: <code>keep</code> is 30%"], ["Here today, came again", "<code>active</code> and <code>retained</code>"], ["A circle in the row", "Churn: a user who didn't come back"]],
    limit: "The numbers are invented. No poster brings exactly ten people, and no change makes exactly two more of ten come again. People don't come in halves, so the numbers in each row are rounded. Here the same share stays away every week. In real groups many leave early and few leave later, and some come back after a while (resurrected users). Real teams also do both kinds of work at the same time.",
    pre: `from itertools import product
def most(count):
    plans = [p for p in product(["ads", "fix"], repeat=${N}) if p.count("ads") == count]
    return max(run_app(list(p))[2] for p in plans)`,
    py: () => `[list(run_app(PLAN)), [most(n) for n in range(${N + 1})]]`,
    out: R => [R.result, best(R.inp.first)],
  });
})();
// ==== data.etl ====
// ETL or ELT: all tracks in the sand are gone at nine, so you choose which ones go into the notebook, and on Friday somebody asks about an animal that may not be in it.
(() => {
  const DAYS = 6, NEW = 5, D = [1, 2, 3, 4, 5, 6], DAY = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const co = t => `<code>${t}</code>`, and = (L, w = "and") => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + ` ${w} ` + L[L.length - 1], WORD = ["no", "one", "two", "three", "four", "five", "six"];
  // who comes at night, and the column of the shop that stands for it in the code view. t: how often, from Monday to Saturday
  const KIND = {
    cat: { e: "cat", the: "the cat", c: "orders", pic: "cat", cpic: "cart", t: [2, 0, 1, 2, 1, 2] },
    bird: { e: "birds", the: "the birds", c: "visits", pic: "bird", cpic: "mouse", t: [3, 2, 3, 3, 2, 3],
      name: "The seeds are gone. Since when have the birds been coming?", what: "Friday: the birds have eaten all the seeds in the flower box.", ask: "Since when have the birds been coming?",
      found: "They were there on the very first page. So they may have been coming for much longer: a notebook knows nothing about the time before it.", c2: "since when does the page have visitors?", foundC: "There were visits on day 1 already. So they may have begun much earlier: a warehouse knows nothing about the time before its first load." },
    dog: { e: "dog", the: "the dog", c: "signups", pic: "dog", cpic: "idcard", t: [0, 1, 0, 1, 1, 0],
      name: "The ball is flat. Since when has the dog been coming?", what: "Friday: a dog has bitten a hole into the children's ball.", ask: "Since when has the dog been coming?",
      found: "Since Tuesday! On Monday, new people moved in, and they have a dog. Now you know whom to ask about the ball.", c2: "since when do people sign up?", foundC: "The first one came on day 2. On that day, the sign-up button moved to the top of the page. Now the team has a first idea why." },
    fox: { e: "fox", the: "the fox", c: "refunds", pic: "fox", cpic: "parcel", t: [0, 0, 1, 1, 2, 1],
      name: "A shoe is gone. Since when has the fox been coming?", what: "Friday: a fox has taken a shoe from the doorstep.", ask: "Since when has the fox been coming?",
      found: "Since Wednesday! On Tuesday evening the lock of the gate broke. So that is the first thing to repair.", c2: "since when are there refunds?", foundC: "The first one came on day 3. On that day, a new size table went online. Now the team knows where to look first." },
    rosa: { e: "Rosa", the: "Rosa", c: "emails", pic: "woman", cpic: "letter", t: [1, 0, 1, 1, 0, 1] },
  };
  const ALL = Object.keys(KIND), MORE = ALL.slice(1), WILD = ["bird", "dog", "fox"], Q = c => `"${c}"`;
  PLAY({
    id: "data.etl",
    name: ({ ask }) => ({ e: KIND[ask].name, c: "ETL or ELT: can you still ask a new question on day 5?" }),
    story: { e: "The sandpit in the yard shows who came at night. You make notes every morning, before the children play and all tracks are gone.", c: "A shoe shop's system keeps the numbers of a day for one day only. A job loads the columns you choose into the data warehouse." },
    task: { e: "Choose whose tracks you write down each morning, so that you can answer the question on Friday.", c: "Choose the columns that go into the warehouse, so that you can answer the new question on day 5." },
    press: { e: "Press an animal or Rosa: write down these tracks every morning, or leave them out.", c: "Press a column: load it every day, or drop it before the load." },
    watch: { e: "The new question on Friday. What can your notebook say about the days before?", c: "The new question on day 5. What does the warehouse know about the days before?" },
    got: { e: "What you leave out before you write is gone, because the sand remembers nothing. What is in the notebook can answer new questions about old days. So leave out only what nobody may know.", c: "ETL: what is dropped before the load is gone once the source has deleted it. ELT: with raw data in the warehouse, you can build new reports for old days. So drop only what must not be stored." },
    quiz: { q: { e: "After every match you write down only the result. In spring the trainer asks: who has scored the most goals? What would have helped?", c: "For a year, a job has loaded only the revenue of each day. Now you need it per product, and the shop has deleted the old orders. What can you do?" },
      opts: [{ e: "Writing every result down twice", c: "Run a backfill: it works out the old days again" }, { e: "Writing down every goal, with the name", c: "Nothing for the past: the raw orders are gone" }, { e: "Adding up all the results", c: "Share each day's revenue out over the products" }], a: 1,
      why: { e: "From the single goals you can work out the result, and also who has scored. From the result alone, no way leads back to the names.", c: "A backfill needs something to read. A total can't be taken apart again. With ELT, the raw orders would still be in the warehouse." } },
    start: { also: [], ask: "fox" },
    inputs: [
      { k: "also", n: { e: "Write down the cat, and also", c: "KEEP: \"orders\", and also" }, t: "many", opts: MORE.map(k => [k, { e: KIND[k].e, c: KIND[k].c }]) },
      { k: "ask", n: { e: "On Friday they ask about", c: "question from day 5 on" }, t: "pick", opts: WILD.map(k => [k, { e: KIND[k].the, c: KIND[k].c }]) },
    ],
    fix(n) { n.also = MORE.filter(k => n.also.includes(k)); return n; },
    check: () => "",
    tries: [
      { n: { e: "Write down all tracks", c: "Load all columns" }, inp: { also: MORE.slice(), ask: "fox" } },
      { n: { e: "Ready for the fox, but it's the dog", c: "Ready for refunds, but it's signups" }, inp: { also: ["fox"], ask: "dog" } },
    ],
    random(r) { return { also: MORE.filter(() => r() < .5), ask: WILD[Math.floor(r() * 3)] }; },
    hint: { e: "The notebook can only tell you what was written into it. What might they ask next? And who doesn't want to be in it?", c: "The warehouse can only tell you what was loaded into it. What might they ask next? And what must not be stored?" },
    code: ({ also, ask }) => `# what the job loads each day, and the question of each day
KEEP = [${["cat"].concat(also).map(k => Q(KIND[k].c)).join(", ")}]
ASKED = ["orders"] * 4 + ["${KIND[ask].c}"] * 2

def run_days(source, asked):
    keep, warehouse, report = list(KEEP), {}, []
    for day, question in enumerate(asked, start=1):
        row = source.pop(day)        # the source forgets it
        if question not in keep:
            keep.append(question)    # loaded from today on
        warehouse[day] = {c: row[c] for c in keep}
        report = [w.get(question) for w in warehouse.values()]
    return warehouse, report`,
    run(inp, add) {
      const { also, ask } = inp, A = KIND[ask], keep = ["cat"].concat(also), had = also.includes(ask), rosa = also.includes("rosa"), n = keep.length, all = also.length === MORE.length;
      const wild = WILD.filter(k => !also.includes(k)), s = { d: 0, from: {}, pages: [], q: "cat", list: [], sand: true, end: false };
      for (const k of keep) s.from[k] = 1;
      const num = (k, d) => KIND[k].t[d - 1], names = L => and(L.map(k => KIND[k].the)), cols = L => and(L.map(k => co(KIND[k].c)));
      const morning = d => { s.d = d; const p = {}; for (const k of keep) p[k] = num(k, d); s.pages.push(p); s.list = s.pages.map(p => s.q in p ? p[s.q] : null); };
      const row = L => L.map(v => v === null ? "?" : v).join(", ");
      add([6], s, `You want to know how often the cat comes. So every morning you write down ${n === 1 ? "only the cat" : all ? "the cat, and all other tracks as well" : names(keep)}. From that you make the list on the right. At nine the children play in the sand, and all tracks are gone.`,
        `The question is: how many orders are there each day? ${n === 1 ? `So ${co("KEEP")} has only this one column. Dropping the rest before the load is a small transform: <b>ETL</b>.` : all ? `Even so, ${co("KEEP")} has all columns. The job loads the raw rows, and transforms them later: <b>ELT</b>.` : `${co("KEEP")} has ${n} of the 5 columns: ${cols(keep)}. The others are dropped before the load: <b>ETL</b>.`} Each night, the source deletes the day.`);
      morning(1);
      add([7, 8, 9, 11, 12], s, n === 1 ? "Monday: you write a 2 for the cat. The birds and Rosa from the second floor were here, too, but nobody wants to know that. At nine their tracks are gone." : `Monday: you write down ${n === 2 ? "two" : WORD[n]} numbers, and the first line of your list for the cat. At nine the tracks are gone. ${all ? "But everything is in your notebook." : "What you have left out is lost."}`,
        `Day 1: ${co("source.pop(1)")} reads the row, and the source deletes it. ${all ? "All five numbers go" : `Only ${cols(keep)} ${n === 1 ? "goes" : "go"}`} into ${co("warehouse[1]")}. ${all ? "Nothing is lost." : "The rest of the row is gone for ever."}`);
      morning(2);
      add([7, 8, 9, 11, 12], s, "Tuesday: no cat last night, so you write a 0. That is an answer, too: you have looked, and there was none.",
        `Day 2: no orders, so a 0 goes into the warehouse. That isn't the same as a missing value: 0 means "nothing came", ${co("None")} means "nobody knows".`,
        { q: { e: "Tuesday: there are no tracks of the cat. What do you write down for the cat?", c: "Day 2: there were no orders. What should the warehouse store for orders?" }, opts: [{ e: "Nothing: there is nothing to write", c: "Nothing: there is no value" }, { e: "A 0", c: "0" }, { e: "The same number as yesterday", c: "The value of the day before" }], a: 1, why: { e: "With an empty place, you would never know later: was there no cat, or did you forget to look?", c: "Later you need to know: were there no orders, or did the load fail? Only a stored 0 can tell you that." } });
      const fox = also.includes("fox"); morning(3);
      add([7, 8, 9, 11, 12], s, fox ? "Wednesday: the lock of the gate broke last night, and a fox was here for the first time. You write it down like everything else. Nobody has asked for it." : "Wednesday: the lock of the gate broke last night, and a fox was here for the first time. But you don't write down foxes. At nine the tracks are gone, and nobody has noticed.",
        fox ? `Day 3: a new size table goes online, and the first refund comes in. ${co("refunds")} is in ${co("keep")}, so the number is stored, although nobody has asked for it.` : `Day 3: a new size table goes online, and the first refund comes in. But ${co("refunds")} isn't in ${co("keep")}. The number is dropped before the load, and nobody notices.`);
      morning(4);
      add([7, 8, 9, 11, 12], s, `Thursday: ${n === 1 ? `one number a day, and your list for the cat is ready: ${row(s.list)}. That's quick, and it's all that you need. So far.` : `${WORD[n]} numbers every morning, but your list for the cat needs only one of them. So far, the other${n === 2 ? " one has" : "s have"} been a waste of time.`}`,
        `Day 4: ${n === 1 ? `one number a day, and ${co("report")} is ready: ${co(`[${row(s.list)}]`)}. That is small and fast, and it's enough for this question.` : `${n} numbers a day, but ${co("report")} reads only one of them. So far, the other${n === 2 ? " one only costs" : "s only cost"} space.`}`);
      // Friday: the question that nobody expected
      s.q = ask; if (!had) { keep.push(ask); s.from[ask] = NEW; } morning(5);
      const q5 = had ? { q: { e: `${A.what} Everybody asks: ${A.ask[0].toLowerCase() + A.ask.slice(1)} How do you find out about Monday to Thursday?`, c: `Day 5, a new question: ${A.c2} How do you find out about days 1 to 4?` },
        opts: [{ e: "You count again, on the old pages", c: "Build a new report from the warehouse" }, { e: "Not at all: the question comes too late", c: "Not at all: the question comes too late" }, { e: "You look more closely at the sand", c: "Ask the source again" }], a: 0,
        why: { e: "You wrote these tracks down before anybody had a question. So now you can put a new question to the old days. The sand only knows last night.", c: `The numbers were loaded before anybody had this question. So now you can put it to the old days, too. The source only knows today.` } }
        : { q: { e: `${A.what} Everybody asks: ${A.ask[0].toLowerCase() + A.ask.slice(1)} What can your list say about Monday to Thursday?`, c: `Day 5, a new question: ${A.c2} What can the report say about days 1 to 4?` },
          opts: [{ e: "A 0 for each day: nobody has seen any tracks", c: "0 for each day: the warehouse has no such rows" }, { e: "The right numbers, once there is a column for it", c: "The right numbers, once the column is in KEEP" }, { e: "Nothing: those tracks are gone", c: "Nothing: these numbers were never loaded" }], a: 2,
          why: { e: "A 0 would say: I looked, and there were no tracks. But you didn't look, and the sand can't show it any more. So only a question mark is honest.", c: "A 0 would say: there were none. But nobody loaded the numbers, and the source has deleted them. So only None is honest." } };
      add([7, 8, 9].concat(had ? [] : [10], [11, 12]), s, had ? `${A.what} "${A.ask}" You turn back the pages and count again: ${row(s.list)}. So the old days answer a question that nobody had at the time.` : `${A.what} "${A.ask}" From today on you write ${A.the} down as well. But for the four days before, your list has only question marks.`,
        had ? `Day 5, a new question: ${A.c2} All numbers are in the warehouse already, so ${co("report")} is built again for the old days, too. That's a <b>backfill</b>.` : `Day 5, a new question: ${A.c2} So ${co("keep")} gets ${co(`"${A.c}"`)}, but only from today on. The source has deleted the days before: ${co("None")}.`, q5);
      morning(6);
      add([7, 8, 9, 11, 12], s, had ? "Saturday: you make the list once more, from all pages, and throw yesterday's list away. So nothing is counted twice, however often you do it." : `Saturday: one more day with an answer. But the four question marks stay for ever. However careful you are now, nobody can bring those tracks back.`,
        had ? `Day 6: ${co("report = [...]")} builds the list again from all days and replaces the old one. It adds nothing to it. So the step is <b>idempotent</b>: run it twice, and nothing changes.` : `Day 6: ${co("report")} is built again and has one more number. But ${co("None")} stays ${co("None")}: the source has deleted those days, so a <b>backfill</b> has nothing to read.`,
        had ? { q: { e: "On Saturday you make the list once more, from all pages of the notebook. What happens to the numbers from yesterday?", c: "On day 6, report is built again from the whole warehouse. What happens to the numbers of the days before?" }, opts: [{ e: "They are counted a second time", c: "They are counted twice" }, { e: "They are gone: only today is on the list", c: "They are gone: only the new day is in it" }, { e: "They come out the same as before", c: "They come out the same as before" }], a: 2, why: { e: "The new list is made from the pages, not from the old list. It takes its place. So you can do it a hundred times, and it stays right.", c: "The new report is made from the warehouse, not from the old report, and it takes its place. So a second run can't double anything." } } : null);
      s.sand = false;
      add(null, s, had ? `So, since when? ${A.found}` : `So, since when? You can only say: since Friday, or for longer. What happened on the day it began? Nobody can tell you.`,
        had ? `And the answer? ${A.foundC}` : `And the answer? There were ${co(A.c)} on day 5. When they began, and what happened on that day, the warehouse can't say.`);
      const nights = KIND.rosa.t.filter(v => v).length;
      add(null, s, rosa ? `Rosa asks you to forget that she walks in the sand at night. But she is on ${WORD[nights]} pages of your notebook. You must find them all, and also every copy that somebody has made.` : "Rosa asks you to forget that she walks in the sand at night. That's easy: you left her out before you wrote anything down, so there is nothing to remove.",
        rosa ? `A customer wants her e-mail address deleted. The warehouse has addresses from ${WORD[nights]} days. You must find them all, and also every copy that somebody has made.` : `A customer wants her e-mail address deleted. That's easy: ${co("emails")} was dropped before the load, so the warehouse never had it. For personal data, that's the good side of ETL.`,
        { q: { e: "Rosa from the second floor walks in the sand when she can't sleep. She asks you to forget it. What do you have to do?", c: "A customer wants her e-mail address deleted everywhere. What do you have to do in the warehouse?" }, opts: [{ e: "Nothing: she isn't in the notebook", c: "Nothing: it was never loaded" }, { e: "Go through all old pages and cross her out", c: "Go through all old days and delete it" }, { e: "Stop writing her down from tomorrow on", c: "Stop loading emails from tomorrow on" }], a: rosa ? 1 : 0,
          why: rosa ? { e: "The sand forgets her, your notebook doesn't. If you only stop now, she is still on the old pages.", c: "The source forgets it, the warehouse doesn't. If the job only stops loading it, the old days still have it." } : { e: "What isn't written down can't be found, copied or lost. So decide about private things before you write.", c: "What isn't stored can't leak and doesn't have to be deleted. So decide about personal data before the load." } });
      s.end = true; const lost = names(wild), lostC = cols(wild);
      add([13], s, !had ? `Two of six days have an answer. What you leave out in the morning is gone at nine, and you can't know what they will ask next. Whose tracks would you write down next time?`
        : !wild.length ? rosa ? "Every day has an answer, and that would be so for every animal. Only Rosa shouldn't be in there. What must stay private, you leave out before you write." : "Every day has an answer, and that would be so for every animal. And Rosa isn't in the notebook. You have left out only what nobody may know."
          : `Every day has an answer, because ${A.the} ${ask === "bird" ? "were" : "was"} in the notebook. But that was luck: nobody knew the question. If they had asked about ${and(wild.map(k => KIND[k].the), "or")}, you would have question marks.${rosa ? " And Rosa is in there, too." : ""}`,
      !had ? `Returns the ${co("warehouse")} and a ${co("report")} with four times ${co("None")}. The transform came before the load and dropped ${co(A.c)}, and by now the source has deleted these numbers. With ELT, all columns would be in the warehouse, and no day would be ${co("None")}.`
        : !wild.length ? rosa ? `Returns a ${co("report")} without ${co("None")}, and that would be so for every column: ELT. But raw data often has personal data in it. Drop or mask ${co("emails")} before the load.` : `Returns a ${co("report")} without ${co("None")}, and that would be so for every column: ELT. Only ${co("emails")} is dropped before the load, because it must not be stored.`
          : `Returns a ${co("report")} without ${co("None")}, because ${co(A.c)} was in ${co("KEEP")}. That was luck: nobody knew the question. For ${and(wild.map(k => co(KIND[k].c)), "or")}, four days would be ${co("None")}.${rosa ? ` And ${co("emails")} is in the warehouse, too.` : ""}`);
      return [s.pages.map(p => Object.fromEntries(Object.entries(p).map(([k, v]) => [KIND[k].c, v]))), s.list];
    },
    draw(s, { inp, code }) {
      const sh = [], X = i => 68 + i * 47, LX = 319, SAND = 62, TOP = 114, RH = 27, Y = d => TOP + RH * (d - .5), END = TOP + RH * DAYS;
      const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], note = (k, x, y, v) => ({ s: "circle", k, x, y: y + 9, r: .1, v, fill: "transparent", line: "transparent" });
      const spot = n => n === 1 ? [[0, 0]] : n === 2 ? [[-10, 0], [10, 0]] : [[-10, -9], [10, -9], [0, 9]];   // places for the tracks of one animal
      sh.push({ s: "poly", k: "sand", pts: box(0, SAND, 280, SAND + 42), fill: "var(--plane)", line: "var(--inbd)" });
      if (s.d && s.sand) sh.push({ s: "poly", k: "today", pts: box(0, TOP + RH * (s.d - 1) + 1, 346, TOP + RH * s.d - 1), fill: "var(--acsoft)", line: "var(--acline)" });
      ALL.forEach((k, i) => {
        const K = KIND[k], on = k in s.from, always = k === "cat", put = always || inp.also.includes(k), n = s.d && s.sand ? K.t[s.d - 1] : 0;
        sh.push({ s: "pic", k: "h" + k, pic: code ? K.cpic : K.pic, x: X(i), y: 19, r: 26, cls: on ? "on" : "", tap: always ? undefined : k, lbl: `${code ? K.c : K.e}: ${put ? code ? "loaded. Press to drop it" : "written down. Press to leave out" : code ? "dropped. Press to load it" : "left out. Press to write down"}` }, note("m" + k, X(i), 50, code ? K.c : K.e));
        if (on) sh.push({ s: "poly", k: "p" + k, pts: box(X(i) - 20, TOP + RH * (s.from[k] - 1), X(i) + 20, END), fill: "var(--card)", line: "var(--inbd)" });
        if (on && s.from[k] > 1) sh.push({ s: "poly", k: "hole", pts: box(X(i) - 20, TOP + 1, X(i) + 20, TOP + RH * (s.from[k] - 1) - 3), cls: "wait", fill: "transparent" });
        if (code) { if (s.d && s.sand) sh.push({ s: "text", k: "t" + k, x: X(i), y: SAND + 21, v: String(n) }); }
        else if (n) spot(n).forEach(([dx, dy], j) => sh.push({ s: "pic", k: `t${k}${j}`, pic: K.pic, x: X(i) + dx, y: SAND + 21 + dy, r: 18 }));
        s.pages.forEach((p, d) => { if (k in p) sh.push({ s: "text", k: `n${k}${d}`, x: X(i), y: Y(d + 1), v: String(p[k]) }); });
      });
      if (!s.sand) sh.push(note("gone", X(2), SAND + 21, code ? "the source has deleted all six days" : "the children play, and all tracks are gone"));
      sh.push({ s: "text", k: "ls", x: 22, y: SAND + 21, v: code ? "source" : "sand" });
      for (const d of D) sh.push({ s: "text", k: "l" + d, x: 22, y: Y(d), v: code ? "day " + d : DAY[d].slice(0, 3) });
      sh.push({ s: "pic", k: "ask", pic: "magnifier", x: LX, y: 19, r: 26 }, note("q", LX, 50, (code ? KIND[s.q].c : KIND[s.q].e) + "?"), { s: "poly", k: "list", pts: box(LX - 24, TOP, LX + 24, END), fill: "var(--card)", line: "var(--ac)" }, note("rep", LX, TOP - 11, code ? "report" : "your list"));
      s.list.forEach((v, d) => sh.push({ s: "text", k: "a" + d, x: LX, y: Y(d + 1), v: v === null ? code ? "None" : "?" : String(v) }));
      const bar = (k, n, a, b, cls) => ({ k, n, v: b ? 100 * a / b : 0, show: b ? `${a} of ${b}` : "-", cls }), sum = s.pages.reduce((a, p) => a + Object.keys(p).length, 0), rosa = s.pages.filter(p => p.rosa).length, ok = s.list.filter(v => v !== null).length;
      return [
        { t: "scene", k: "yard", h: END + 14, mw: 520, x: [0, 346], y: [0, END], down: true, cap: code ? "Thick frame: the job loads this column" : "Thick frame: you write these tracks down", alt: code ? "Five columns of the source, the rows of the warehouse and the report" : "The tracks in the sand, the notebook with a line for each day, and your list", shapes: sh },
        { t: "bars", k: "sums", max: 100, cap: code ? "Days answered, values stored, days with emails" : "Days answered, numbers written, pages with Rosa", items: [bar("ok", code ? "report" : "Answers", ok, s.d, s.d && ok === s.d ? "on" : ""), bar("sum", code ? "warehouse" : "Numbers", sum, 5 * s.d, ""), bar("rosa", code ? "emails" : "Rosa", rosa, s.d, rosa ? "bad" : "")] },
      ];
    },
    tap(k, s, inp) { inp.also = MORE.filter(x => x === k ? !inp.also.includes(x) : inp.also.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Every day has an answer, and you have written down 12 numbers at most", c: "A report without None, and at most 12 values in the warehouse" }, ok: x => x.end && x.s.list.every(v => v !== null) && x.s.pages.reduce((a, p) => a + Object.keys(p).length, 0) <= 12, by: { inp: { also: ["fox"], ask: "fox" } } },
      { n: { e: "Be ready for a question about any animal, and still keep Rosa out of the notebook", c: "Be ready for a question about orders, visits, signups or refunds, with no emails in the warehouse" }, ok: x => x.end && WILD.every(k => x.inp.also.includes(k)) && !x.inp.also.includes("rosa"), by: { inp: { also: WILD.slice(), ask: "fox" } } },
    ],
    think: ["Before you leave something out, ask: can I get it again later? If not, keep it. A new list is made quickly, lost data never comes back.", "Nobody can tell you next year's questions. So store things as they came, and work with them later, as often as you like.", "Three wishes pull in different directions: answers for later, little space, and privacy. Say which one counts most here, and why.", "A 0 and an empty place are two different answers: \"nothing came\" and \"nobody looked\"."],
    life: ["A doctor keeps the X-ray, not only the sentence about it. So a second doctor can look again.", "In the school report there is only the mark. Only the corrected paper shows what went wrong.", "A form shouldn't ask for more than it needs. What nobody has written down can't be stolen."],
    map: [["The sand, smooth again every day", "The source: it keeps a row for one day only"], ["Your notebook", "The data <code>warehouse</code>"], ["Writing down only some tracks", "ETL: columns that aren't in <code>KEEP</code> are dropped before the load"], ["Writing down all tracks", "ELT: load the raw data, transform it later"], ["Your list for the question", "<code>report</code>, built again from the warehouse every day"], ["Counting again on the old pages", "A backfill"], ["Rosa", "Personal data, such as <code>emails</code>"]],
    limit: "The numbers are invented and very small. Here, \"transform\" before the load only means leaving columns out. A real ETL job also cleans, joins and adds up, and each of these steps can lose something, too. Many sources keep their rows for longer than a day, so you can load them once more. And many teams keep a raw copy next to an ETL job, too, for exactly this reason. Raw data costs space, and it needs a date on which it is deleted. The number under <code>emails</code> stands for the addresses of that day.",
    pre: `COLUMNS = [${ALL.map(k => Q(KIND[k].c)).join(", ")}]
ROWS = ${JSON.stringify(D.map(d => ALL.map(k => KIND[k].t[d - 1])))}
def source():
    return {d: dict(zip(COLUMNS, r)) for d, r in enumerate(ROWS, start=1)}
def flat(result):
    return [list(result[0].values()), result[1]]`,
    py: () => `flat(run_days(source(), ASKED))`,
  });
})();
// ==== data.parquet ====
// Row groups with min and max: twelve families are phoned one after the other, and the order of the calls decides which voice messages can stay unplayed.
(() => {
  const SIZE = 3, FROM = 3, TO = 10, c = t => `<code>${t}</code>`, ORD = ["first", "second", "third", "fourth"];
  const up = L => L.every((x, i) => !i || L[i - 1] <= x), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const sum = L => L.reduce((a, b) => a + b, 0), NUM = ["none", "one", "two", "three", "four"], Up = t => t[0].toUpperCase() + t.slice(1);
  const pairs = n => n.trains.map((t, i) => [t, n.people[i]]), put = (n, L) => { n.trains = L.map(x => x[0]); n.people = L.map(x => x[1]); return n; };
  const byTrain = L => L.slice().sort((a, b) => a[0] - b[0]), MIX = [2, 10, 5, 9, 6, 0, 4, 3, 11, 7, 1, 8];   // MIX puts an early and a late train into every message
  const START = [5, 9, 6, 9, 8, 4, 6, 5, 9, 8, 4, 8], COME = [3, 2, 4, 5, 2, 6, 2, 5, 3, 1, 4, 4];
  const made = (trains, people, ask) => ({ order: up(trains) ? "sorted" : "mixed", trains, people, ask });
  const sorted = ask => { const n = put({}, byTrain(START.map((t, i) => [t, COME[i]]))); return made(n.trains, n.people, ask); };
  const song = i => "ABCDEFGHIJKL"[i];

  PLAY({
    id: "data.parquet",
    name: ({ ask: W }) => ({ e: `It says 5 to 9. Is anybody on the ${W} o'clock train?`, c: "Min and max: which row groups can be skipped?" }),
    story: { e: "You fetch wedding guests from the station. Pavel has phoned twelve families and sent you voice messages. Now his phone is off.", c: "A table with 12 rows is written as a Parquet file with four row groups. Then a query filters by <code>hour</code>." },
    task: ({ ask: W }) => ({ e: `Find out how many seats your bus needs at ${W} o'clock. Then press families, so that you have to listen less.`, c: `Add up the people with <code>hour</code> = ${W}. Then press rows, so that the query reads less.` }),
    press: { e: "Press a family, and Pavel phones them last. Then they are in the last message.", c: "Press a row to move it to the end of the table, into the last row group." },
    watch: { e: "The two numbers under each train message. When do they save you from playing it?", c: "Min and max under each <code>hour</code> chunk. When do they save the query from reading it?" },
    got: { e: "The two numbers can tell you for certain that a message has nobody for you. But not if it mixes trains from before and after yours. That was decided when Pavel phoned, not when you listened.", c: "Min and max can only rule a row group out, and they can't if its values lie on both sides of the wanted one. So the order of the rows at the moment of writing decides how much a query can skip." },
    quiz: { q: { e: "Pavel phones in the order of the trains. Then you ask something else: which families have five people or more? Does his order help here too?", c: "The rows are sorted by <code>hour</code>. The next query filters by <code>people</code>. Does the order help here too?" },
      opts: [{ e: "Hardly: big families can be in any message", c: "Hardly: every group has small and large families" }, { e: "Yes: the list is in order", c: "Yes: the file is sorted" }, { e: "No, it may even make the answer wrong", c: "No, it may even make the result wrong" }], a: 0,
      why: { e: "A list can have only one order. Big families come early and late, so they are spread over all the messages. Put the list in the order that fits the question you ask most.", c: "A file can have only one order. Sorting by hour leaves small and large families in every row group, so min and max of people rule out little. Sort by what is filtered most." } },
    start: made(START, COME, 8),
    inputs: [
      { k: "ask", n: { e: "Your train", c: "wanted" }, t: "range", min: FROM, max: TO, fmt: (v, code) => code ? String(v) : v + " o'clock" },
      { k: "order", n: { e: "Pavel phones", c: "Rows" }, t: "pick", opts: [["mixed", { e: "in any order", c: "not sorted" }], ["sorted", { e: "in the order of the trains", c: "sorted by hour" }]] },
      { k: "trains", n: { e: "Trains of the 12 families", c: "hour, 12 rows" }, t: "list", max: 40 },
    ],
    fix(n, k) {
      if (n.trains.length !== 12 || !n.trains.every(Number.isInteger)) return n;
      const L = byTrain(pairs(n));
      if (k === "order") return put(n, n.order === "sorted" ? L : MIX.map(i => L[i]));
      if (n.order === "sorted") put(n, L);
      n.order = up(n.trains) ? "sorted" : "mixed";
      return n;
    },
    check: ({ trains: t }) => t.length !== 12 ? `Give the trains of exactly 12 families. Now there are ${t.length}.` : t.some(x => !Number.isInteger(x) || x < FROM || x > TO) ? `Use whole hours from ${FROM} to ${TO}, with commas between them.` : "",
    tries: [
      { n: { e: "Phone in the order of the trains", c: "Rows sorted by hour" }, inp: sorted(8) },
      { n: { e: "Only your families together", c: "Only the matching rows together" }, inp: made([5, 9, 6, 9, 4, 6, 5, 9, 4, 8, 8, 8], [3, 2, 4, 5, 6, 2, 5, 3, 4, 2, 1, 4], 8) },
      { n: { e: "One family was forgotten", c: "Sorted, but one row came late" }, inp: made([4, 5, 5, 6, 6, 6, 8, 8, 8, 9, 9, 4], [6, 3, 5, 4, 2, 3, 2, 1, 4, 2, 5, 4], 8) },
      { n: { e: "A train that nobody takes", c: "An hour that no row has" }, inp: made(START, COME, 7) },
    ],
    random(r) {
      const R = (a, b) => a + Math.floor(r() * (b - a + 1)), trains = Array.from({ length: 12 }, () => R(4, 9)), n = made(trains, trains.map(() => R(1, 6)), r() < .8 ? trains[R(0, 11)] : R(4, 9)), L = byTrain(pairs(n)), how = r();
      if (how < .3) put(n, L); else if (how < .55) { L.push(L.splice(R(0, 3), 1)[0]); put(n, L); }   // in order, or in order with one forgotten family
      n.order = up(n.trains) ? "sorted" : "mixed"; return n;
    },
    hint: { e: "Open <b>Details</b> to compare the seconds with playing everything. Move your own families first, then look at the numbers again.", c: "Open <b>Details</b> to compare <code>read</code> with reading everything. Move the matching rows first, then look at min and max again." },
    code: `def write(rows, size=3):
    file, footer = [], []
    for i in range(0, len(rows), size):
        hour, people, song = zip(*rows[i:i + size])
        file.append(dict(hour=hour, people=people, song=song))
        footer.append((min(hour), max(hour)))
    return file, footer

def seats(file, footer, wanted):
    maybe = [i for i, (low, high) in enumerate(footer)
             if low <= wanted <= high]
    total = read = 0
    for i in maybe:
        hours = file[i]["hour"]
        read += len(hours)
        if wanted in hours:
            people = file[i]["people"]
            read += len(people)
            total += sum(p for h, p in zip(hours, people)
                         if h == wanted)
    return total, read`,
    run({ trains: T, people: P, ask: W }, add) {
      const G = Array.from({ length: T.length / SIZE }, (_, g) => { const h = T.slice(g * SIZE, g * SIZE + SIZE), p = P.slice(g * SIZE, g * SIZE + SIZE); return { h, p, lo: Math.min(...h), hi: Math.max(...h) }; });
      const st = { songs: false, maybe: null, now: null, trains: [], people: [], vain: [], hit: [], total: 0, read: 0 }, all = T.length * 3, inOrder = up(T);
      add([3, 4, 5, 6], st, `At the top you see what Pavel heard: the trains of the twelve families, in the order of his calls. You only have his messages. After every three calls he sent three: about their trains, how many they are, and the songs they want to hear.`,
        `${c("write")} cuts the 12 rows into four row groups. In each one, every column is stored by itself, as a column chunk. The smallest and the largest ${c("hour")} of a group go into the footer.`);
      st.songs = true;
      add(null, st, `You want to know how many seats the bus needs at ${W} o'clock. The songs can't tell you that, so you leave all four messages about them unplayed.`,
        `The query adds up ${c("people")} where ${c("hour")} is ${W}. No line of ${c("seats")} asks for ${c("song")}, so these four chunks are never read: projection pushdown.`);

      const maybe = G.map((g, i) => i).filter(i => G[i].lo <= W && W <= G[i].hi), m = maybe.length; st.maybe = maybe; st.now = "look";
      add([10, 11], st,
        m === G.length ? `A family at ${W} is possible every time: no message ends before ${W}, and none starts after it. So you can't leave out a single one.`
          : !m ? `Every message ends before ${W} or starts after it. So nobody can be on your train, and you know that before you have played anything.`
            : `A family at ${W} is possible in ${NUM[m]} ${m > 1 ? "messages" : "message"} only. ${m === 3 ? `The other one ends before ${W} or starts` : `The others end before ${W} or start`} after it, so nobody in there can be on your train. That's certain.`,
        `The footer comes first. ${c(`low &lt;= ${W} &lt;= high`)} is True for ${m === G.length ? "all four row groups, so none can be skipped" : !m ? "none of the row groups, so nothing has to be read" : `row group${m > 1 ? "s" : ""} ${and(maybe)}. ${m === 3 ? "The other one is" : "The others are"} skipped without a look inside: predicate pushdown`}.`,
        { q: { e: "Under each train message, Pavel has typed its earliest and its latest train. Which ones can you leave unplayed?", c: `The footer has min and max of <code>hour</code> for each row group. Which groups can be skipped?` },
          opts: [{ e: `Those where ${W} isn't one of the two numbers`, c: `Those where ${W} is neither min nor max` }, { e: `Those that end before ${W} or start after ${W}`, c: `Those with a max below ${W} or a min above ${W}` }, { e: "None: only the sound can tell you", c: "None: only the data itself can tell" }], a: 1,
          why: { e: `If the latest train is before ${W}, or the earliest one after ${W}, nobody in there can be yours. But between the two numbers, there may be a family on your train.`, c: `If ${W} lies outside of min and max, no row of the group can match. Between them, a match is possible, even if neither of the two numbers is ${W}.` } });

      let asked = false;
      for (const i of maybe) {
        const g = G[i], own = [0, 1, 2].filter(k => g.h[k] === W), heard = g.h.join(", "); st.now = "t" + i; st.trains.push(i); st.read += SIZE;
        const ask = !asked && g.lo < W && W < g.hi ? { q: { e: `Under the ${ORD[i]} train message it says "${g.lo} to ${g.hi}". Is one of its three families on your train?`, c: `Row group ${i} has min ${g.lo} and max ${g.hi}. Does it have a row with <code>hour</code> = ${W}?` },
          opts: [{ e: `Yes: ${W} is between ${g.lo} and ${g.hi}`, c: `Yes: ${W} is between ${g.lo} and ${g.hi}` }, { e: `No, or he would have typed ${W}`, c: `No, or ${W} would be in the footer` }, { e: "The two numbers can't tell you", c: "Min and max can't tell" }], a: 2,
          why: { e: `They are the trains of two families. About the third one they only say: not before ${g.lo}, and not after ${g.hi}. To know more, you have to play the message.`, c: `Min and max are two of the three values. The third one lies somewhere between them, and only the data itself shows where.` } } : null;
        if (ask) asked = true;
        if (!own.length) {
          st.vain.push(i); const n = st.vain.length;
          add([13, 14, 15, 16], st,
            n === 1 ? `You hear ${heard}. No ${W}! "${g.lo} to ${g.hi}" was true, but it names only the earliest and the latest train. What lies between them, it doesn't say. 3 seconds in vain.`
              : n === 2 ? `You hear ${heard}: again nobody for you. An early and a late train share this message, so its two numbers leave everything open.`
                : `You hear ${heard}. In vain once more, for the same reason: one family comes before ${W}, another one after ${W}.`,
            n === 1 ? `${c(`${W} in hours`)} is False. Min ${g.lo} and max ${g.hi} were right, but they only said "maybe". 3 values were read for nothing. At least the ${c("people")} chunk can stay closed.`
              : `${c(`${W} in hours`)} is False again: ${heard}. ${c("hour")} goes from ${g.lo} to ${g.hi} in this row group, so the footer couldn't rule it out.`, ask);
          continue;
        }
        const who = own.length === SIZE ? "All three families are" : `The ${and(own.map(k => ORD[k]))} ${own.length > 1 ? "families are" : "family is"}`;
        st.hit.push(...own.map(k => i * SIZE + k));
        add([13, 14, 15, 16], st, `You hear ${heard}. ${who} on your train. How many people are they? The message below tells you.`,
          `${c(`${W} in hours`)} is True, ${own.length > 1 ? `at positions ${and(own)}` : `at position ${own[0]}`}. So the ${c("people")} chunk of the same row group is needed too.`, ask);
        const mine = own.map(k => g.p[k]); st.now = "p" + i; st.people.push(i); st.read += SIZE; st.total += sum(mine);
        const plus = mine.length > 1 ? `${mine.join(" + ")} = ${sum(mine)}` : `${mine[0]}`;
        add([17, 18, 19, 20], st, `You hear ${g.p.join(", ")}, in the same order as the trains. ${own.length === SIZE ? "All three numbers are yours" : `So the ${and(own.map(k => ORD[k]))} number${own.length > 1 ? "s are" : " is"} yours`}: ${plus} ${sum(mine) === 1 ? "seat" : "seats"}.`,
          `Both chunks keep the rows in the same order, so ${c("zip")} can put them side by side again. ${own.length > 1 ? `Positions ${and(own)} match` : `Position ${own[0]} matches`}: ${c("total")} grows by ${plus}.`);
      }

      st.now = null; const inGroups = st.people.length, v = st.vain.length, seat = `${st.total} ${st.total === 1 ? "seat" : "seats"}`, R = c(`(${st.total}, ${st.read})`), family = st.hit.length > 1 ? "Your families share one message" : "Only one family is on your train";
      const more = { q: { e: "Soon you'll ask about other trains too. What would save you the most listening?", c: "More queries for a single hour will come. What makes <code>read</code> much smaller?" },
        opts: [{ e: "If Pavel phoned in the order of the trains", c: "Sort the rows by hour before writing" }, { e: "If Pavel left out the songs", c: "Leave the song column out of the file" }, { e: "If he sent one message for each family, with everything", c: "Store whole rows, one after the other" }], a: 0,
        why: { e: "In that order, a message holds trains that are close together, so its two numbers say much more. The songs cost you nothing: you never play them. And in a message with everything, you'd have to hear the songs too.", c: "Then each row group covers only a small range of hours, and min and max rule out most groups. The song chunks cost nothing, because nobody reads them. With whole rows, you'd have to read the songs too." } };
      const again = { q: { e: "This list is in the order of the trains. Tomorrow you ask about another train. Is it quick again?", c: "The rows are sorted by <code>hour</code>. Is a query for another hour quick as well?" },
        opts: [{ e: "Yes, for any train", c: "Yes, for any hour" }, { e: `No, only for ${W} o'clock`, c: `No, only for ${W}` }], a: 0,
        why: { e: "In this order, families on the same train are always side by side, whichever train it is. So all the other messages can stay unplayed.", c: "In a sorted file, equal hours always lie side by side, whichever hour it is. So all the other row groups can be skipped." } };
      const same = { q: { e: "This list isn't in the order of the trains. Why is it just as quick?", c: "The rows aren't sorted. Why does the query read just as little?" },
        opts: [{ e: "Only who shares a message counts", c: "Only which rows share a row group counts" }, { e: "Because the songs are left out", c: "Because the song chunks are skipped" }], a: 0,
        why: { e: "You can swap families inside a message, and its earliest and latest train stay the same. A sorted list is only the easiest way to bring the right ones together.", c: "You can swap rows inside a row group, and min and max stay the same. Sorting is only the easiest way to bring similar rows together." } };
      const last = inOrder ? m < 3 ? again : null : v ? more : inGroups === 1 ? same : null;
      if (!st.total) add([21], st, v ? `Nobody is on the ${W} o'clock train. To be sure of that, you had to play ${NUM[v]} ${v > 1 ? "messages" : "message"}: the two numbers allowed a ${W}, but you never heard one.` : `Nobody is on the ${W} o'clock train, and you know it without playing a single message. That works because no message mixes trains from before and after ${W}.`,
        v ? `Returns ${R}. No row has ${c("hour")} = ${W}. To find that out, the query had to read ${NUM[v]} ${c("hour")} ${v > 1 ? "chunks" : "chunk"}, because ${v > 1 ? "their" : "its"} min and max left it open.` : `Returns ${R}. No row group can hold ${W}, and the footer alone proves it: not one value was read.`, last);
      else if (v && inGroups > 1) add([21], st, `${seat}, after ${st.read} seconds. ${Up(NUM[v])} ${v > 1 ? "messages were" : "message was"} played in vain, because ${v > 1 ? "they mix" : "it mixes"} early and late trains. What if Pavel had phoned your families last? Press each of them.`,
        `Returns ${R}. ${Up(NUM[v])} of ${m} row groups ${v > 1 ? "were" : "was"} read for nothing, because early and late hours are mixed in ${v > 1 ? "them" : "it"}. What if the matching rows were the last ones? Press each of them.`, last);
      else if (v) add([21], st, `${seat}, after ${st.read} seconds. ${family}. But ${v > 1 ? NUM[v] + " other messages were" : "another message was"} played in vain: ${v > 1 ? "in each of them," : "in it,"} somebody comes before ${W} and somebody after it. Whom do you move next?`,
        `Returns ${R}. All matching rows are in one row group. But ${v > 1 ? NUM[v] + " other groups" : "another group"} still ${v > 1 ? "have" : "has"} a min below ${W} and a max above ${W}. Which rows have to move next?`, last);
      else if (inGroups === 1) add([21], st, `${seat}, after only ${st.read} seconds: one message about trains, one about people. ${inOrder ? "In this order, the two numbers told you to leave all the others alone." : "The list isn't in order, but no other message has a train before and a train after " + W + "."}`,
        `Returns ${R}, so ${st.read} of ${all} values were read. Min and max ruled out three row groups. ${inOrder ? `That works so well because the rows were sorted by ${c("hour")} before they were written.` : "The rows aren't sorted, but no other group spans " + W + "."}`, last);
      else add([21], st, `${seat}, after ${st.read} seconds. Nothing was in vain: every message you played had a family for you. ${st.hit.length <= SIZE ? "If they all shared one message, you could do it in less time." : `${st.hit.length} families don't fit into one message, so you need more than one.`}`,
        `Returns ${R}. No row group was read for nothing, but the matching rows lie in ${NUM[inGroups]} of them. ${st.hit.length <= SIZE ? "If they all shared one group, fewer values could do." : `${st.hit.length} rows don't fit into one group of ${SIZE}.`}`, last);
      return [st.total, st.read];
    },
    draw(s, { inp: { trains: T, people: P, ask: W }, code }) {
      const nodes = [], seen = {}, X = i => 45 + 90 * Math.floor(i / SIZE) + (i % SIZE - 1) * 29;
      T.forEach((t, i) => {
        const id = t + "." + P[i], g = Math.floor(i / SIZE); seen[id] = (seen[id] || 0) + 1;
        nodes.push({ k: `f${id}.${seen[id]}`, x: X(i), y: 20, box: true, bw: 27, v: t, tap: "f" + i, lbl: code ? `Row ${i}, hour ${t}. Move it to the end` : `Family ${i + 1}, on the ${t} o'clock train. Phone them last`, cls: s.hit.includes(i) ? "ok" : s.maybe && !s.maybe.includes(g) ? "dim" : s.trains.includes(g) ? "seen" : "" });
      });
      for (let g = 0; g < T.length / SIZE; g++) {
        const h = T.slice(g * SIZE, g * SIZE + SIZE), p = P.slice(g * SIZE, g * SIZE + SIZE), out = s.maybe && !s.maybe.includes(g), vain = s.vain.includes(g), lo = Math.min(...h), hi = Math.max(...h);
        const box = (k, y, name, heard, vals, cls) => nodes.push({ k: k + g, x: 45 + 90 * g, y, box: true, bw: 86, ic: code ? "data" : "play", v: heard ? vals.join(", ") : name, cls: s.now === k + g ? "on" : cls });
        box("t", 80, code ? "hour" : "trains", s.trains.includes(g), h, out ? "dim" : vain ? "bad" : s.trains.includes(g) ? "seen" : "");
        nodes.push({ k: "n" + g, x: 45 + 90 * g, y: 124, box: true, bw: 86, v: code ? `(${lo}, ${hi})` : `${lo} to ${hi}`, cls: s.now === "look" && !out ? "on" : "" });
        box("p", 180, "people", s.people.includes(g), p, out || vain ? "dim" : s.people.includes(g) ? "seen" : "");
        box("s", 234, code ? "song" : "songs", false, [], s.songs ? "dim" : "");
      }
      return [
        { t: "graph", k: "calls", h: 262, mw: 480, can: code ? "Press a row to move it to the end" : "Press a family: Pavel phones them last", cap: code ? "The rows, and the file with its row groups" : "Pavel's calls, and the messages he sent", alt: code ? "Twelve rows, and below them four row groups with three column chunks each" : "Twelve families in the order of the calls, and below them Pavel's voice messages", nodes, edges: [] },
        code ? { t: "vars", k: "sum", items: [["total", s.total, s.now && s.now[0] === "p" ? "on" : ""], ["read", s.read], ["maybe", s.maybe ? `[${s.maybe.join(", ")}]` : "?"]] }
          : { t: "list", k: "sum", kind: "plain", items: [{ k: "seats", pic: "bus", v: `Seats at ${W}: ${s.total}`, cls: s.now && s.now[0] === "p" ? "on" : "" }, { k: "sec", pic: "clock", v: `Listened: ${s.read} s` }] },
        { t: "bars", k: "cost", more: true, max: 36, cap: code ? "Values read" : "Seconds of listening", items: [{ k: "all", n: code ? "whole rows, as in a CSV file" : "One message for each family", v: 36 }, { k: "two", n: code ? "hour and people, no footer" : "All trains and people, no songs", v: 24 }, { k: "you", n: code ? "with min and max" : "What you have played", v: s.read, cls: "on" }] },
      ];
    },
    tap(k, s, inp) { const L = pairs(inp); L.push(L.splice(+k.slice(1), 1)[0]); put(inp, L); inp.order = up(inp.trains) ? "sorted" : "mixed"; return { inp }; },
    goals: [
      { n: { e: "Get your answer in 6 seconds, although the list isn't in the order of the trains", c: "Get a total above 0 with read = 6, although the rows aren't sorted by hour" }, ok: x => x.end && x.result[0] > 0 && x.result[1] === 6 && !up(x.inp.trains), by: { inp: made([5, 6, 4, 6, 5, 4, 8, 8, 8, 9, 9, 9], [3, 4, 6, 2, 5, 4, 2, 1, 4, 2, 5, 3], 8) } },
      { n: { e: "List in the order of the trains: find a train for which you have to play two train messages", c: "Rows sorted by hour: find an hour for which two row groups are read" }, ok: x => x.end && up(x.inp.trains) && x.s.maybe.length === 2, by: { inp: sorted(5) } },
      { n: { e: "Be sure that nobody is on your train without playing anything, though some come before it and some after it", c: "Get total = 0 and read = 0 for an hour between the smallest and the largest one" }, ok: x => x.end && !x.result[0] && !x.result[1] && Math.min(...x.inp.trains) < x.inp.ask && x.inp.ask < Math.max(...x.inp.trains), by: { inp: sorted(7) } },
    ],
    think: ["For every slow query, ask two things: <b>which columns does it need, and which row groups can't have a match?</b>", "Min and max can say \"certainly not\". In every other case, the row group has to be read.", "A reader can only skip what the writer has put together. So think of the most common filter before you write the file.", "One row in the wrong place can open up a whole row group. Watch out for rows that arrive late."],
    life: ["The signs in a supermarket: you need bread, so you walk past \"Drinks\". If everything stood anywhere, no sign could help you.", "A box labelled \"summer clothes\" can stay shut in winter. As soon as one warm jumper is in there, you have to open it.", "Photos sorted by date: you jump to last August at once. But if you look for all photos of your dog, that order doesn't help."],
    map: [["Twelve families, three facts about each", "The table: 12 rows with <code>hour</code>, <code>people</code> and <code>song</code>"], ["Three calls, one after the other", "A row group"], ["One voice message", "A column chunk: one column of one row group"], ["The two typed numbers", "Min and max in the footer"], ["You never play the songs", "Projection pushdown: columns that nobody needs aren't read"], ["You skip a message because of its numbers", "Predicate pushdown: row groups that can't match aren't read"], ["The order of the calls", "The sort order when the file is written"], ["Seconds of listening", "<code>read</code>, the number of values that are read"]],
    limit: "A real row group holds many thousands of rows, and opening one costs a little extra, so very small groups don't pay. Real footers usually have min and max for every column. And many readers fetch all the columns they need at once: they don't wait for a match in the first one. One second for each value is invented.",
    py: ({ trains, people, ask }) => `seats(*write([${trains.map((t, i) => `(${t}, ${people[i]}, "${song(i)}")`).join(", ")}]), ${ask})`,
  });
})();
// ==== data.spark ====
// Skew: a stage is done when its longest task is done. Helpers give out tickets at desks by letter, and half the village has the same name.
(() => {
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", OTHERS = "ANVDSWFPZBRKCTXEOUGQYH", ALL = 24, ROOM = 10, c = t => `<code>${t}</code>`;
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], Up = t => t[0].toUpperCase() + t.slice(1), n1 = (k, w) => `${NUM[k] || k} ${w}${k === 1 ? "" : "s"}`;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], sum = L => L.reduce((a, b) => a + b, 0), still = k => k === 1 ? "one person is" : `${k} people are`, rows = k => k === 1 ? "one row" : `${k} rows`;
  // who gets off the buses: the Millers are spread evenly among the others
  const people = m => { const o = OTHERS.slice(0, ALL - m).split(""); return Array.from({ length: ALL }, (_, i) => Math.floor((i + 1) * m / ALL) > Math.floor(i * m / ALL) ? "M" : o.shift()); };
  const desk = (key, n) => Math.floor(ABC.indexOf(key) * n / 26), sign = (p, n) => { const L = ABC.split("").filter(x => desk(x, n) === p); return L[0] + "-" + L[L.length - 1]; };
  // every desk with its queue: one for each copy of a list
  const plan = ({ millers, desks: n, copies }) => {
    const D = copies.flatMap((k, p) => Array.from({ length: k }, (_, q) => ({ p, q, sign: sign(p, n), who: [] }))), turn = Array(n).fill(0);
    people(millers).forEach((key, i) => { const p = desk(key, n); D.find(d => d.p === p && d.q === turn[p] % copies[p]).who.push(i); turn[p]++; });
    return D;
  };
  const minutes = (D, h) => { const todo = D.map(d => d.who.length).filter(Boolean); let busy = [], m = 0; while (todo.length || busy.length) { while (todo.length && busy.length < h) busy.push(todo.shift()); m++; busy = busy.map(x => x - 1).filter(Boolean); } return m; };
  const made = (helpers, desks, millers, copies) => ({ helpers, desks, millers, copies: copies || Array(desks).fill(1) });
  const time = inp => minutes(plan(inp), inp.helpers), hot = inp => desk("M", inp.desks), alone = inp => made(inp.helpers, inp.desks, inp.millers, inp.copies.map((k, p) => p === hot(inp) ? 1 : k));

  PLAY({
    id: "data.spark",
    name: ({ millers: m }) => ({ e: `${m === ALL / 2 ? "Half the village is" : `${m} of ${ALL} people are`} called Miller. When can the boat leave?`, c: "Skew: why doesn't the stage get any faster?" }),
    story: ({ millers: m }) => ({ e: "The whole village goes on a boat trip. First, everybody fetches a ticket at the desk with the first letter of their name.", c: `A join by key: ${ALL} rows are shuffled into partitions, and ${m} of them have the key M. One task works on each partition.` }),
    task: { e: "Let the boat leave as early as you can: copy a list for one more desk, or call more helpers.", c: "Get the stage done as early as you can: split a partition with a salt, or add cores." },
    press: { e: "Press a desk to copy its list for one more desk. Press +1 for one more helper, or a helper to send them home.", c: "Press a partition to split it with a salt. Press +1 for one more core, or a core to take it away." },
    watch: { e: "Which helpers have nothing to do, and whom is everybody waiting for?", c: "Which cores have nothing to do, and which task are they all waiting for?" },
    got: { e: "The boat can't leave before the longest queue is empty. Helpers who stand beside it don't make it shorter, only splitting it does. So look for the longest queue first, and count the helpers after that.", c: "A stage takes at least as long as its longest task, and one task runs on one core. So more cores can't make it shorter, only splitting it can. Look at the biggest partition first, then at the number of cores." },
    quiz: { q: { e: "Next time you put up twice as many desks, each for fewer letters, one list on each. What about the Millers' queue?", c: "One key has half of all the rows. You double the number of partitions. What happens to the longest task?" },
      opts: [{ e: "It stays about as long as before", c: "It takes about as long as before" }, { e: "It's half as long", c: "It takes half as long" }, { e: "It's gone: everybody gets their ticket at once", c: "It's gone: all tasks take the same time" }], a: 0,
      why: { e: "However few letters stand on a sign, all the Millers still go to the same desk. Fewer letters only send the others away from it. To split the Millers, you need a second list with their names.", c: "Rows with the same key always go to the same partition, however many there are. More partitions separate different keys, never one key. For that you need a salt." } },
    start: made(4, 4, 12),
    inputs: [
      { k: "helpers", n: { e: "Helpers", c: "cores" }, t: "range", min: 1, max: 8 },
      { k: "desks", n: { e: "Letters shared by", c: "n (partitions)" }, t: "pick", num: true, opts: [[3, { e: "3 desks", c: "3" }], [4, { e: "4 desks", c: "4" }], [8, { e: "8 desks", c: "8" }]] },
      { k: "millers", n: { e: "Millers among 24 people", c: "Rows with key M" }, t: "range", min: 2, max: 16 },
    ],
    fix(n, k) { if (k === "desks" || n.copies.length !== n.desks) n.copies = Array(n.desks).fill(1); return n; },
    check: ({ copies }) => sum(copies) > ROOM ? `More than ${ROOM} don't fit in here. Press one that is there more than once, and its copies go away.` : "",
    tries: [
      { n: { e: "Twice as many helpers", c: "Twice as many cores" }, inp: made(8, 4, 12) },
      { n: { e: "Send two helpers home", c: "Half as many cores" }, inp: made(2, 4, 12) },
      { n: { e: "Twice as many desks, fewer letters each", c: "Twice as many partitions" }, inp: made(4, 8, 12) },
      { n: { e: "Only three Millers", c: "No hot key" }, inp: made(4, 4, 3) },
    ],
    random(r) {
      const R = (a, b) => a + Math.floor(r() * (b - a + 1)), inp = made(R(2, 6), [3, 4, 4, 8][R(0, 3)], R(3, 16));
      if (r() < .45) inp.copies[r() < .8 ? hot(inp) : R(0, inp.desks - 1)] = inp.desks === 8 ? R(2, 3) : R(2, 4);
      return inp;
    },
    hint: { e: "Open <b>Details</b> for a line for each helper, and for the two limits that decide when the boat can leave. After four copies of a list, the next press takes them away.", c: "Open <b>Details</b> for a line for each core, as in the Spark UI, and for the two limits of a stage. After four salts, the next press takes them away." },
    code: `ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

def shuffle(rows, n, salts):
    parts, turn = {}, [0] * n
    for key in rows:
        p = ABC.index(key) * n // 26      # same key: same p
        salt = turn[p] % salts[p]         # 0 without a copy
        turn[p] += 1
        parts.setdefault((p, salt), []).append(key)
    return [parts[k] for k in sorted(parts)]

def run_stage(parts, cores):
    todo, busy, minute = parts, [], 0
    while todo or busy:
        while todo and len(busy) < cores:
            busy.append(todo.pop(0))      # one task, one core
        minute += 1
        for part in busy:
            part.pop(0)                   # one row a minute
        busy = [part for part in busy if part]
    return minute`,
    run(inp, add) {
      const { helpers: H, millers: m, copies } = inp, D = plan(inp), jobs = D.map((d, i) => i).filter(i => D[i].who.length), len = i => D[i].who.length, L = Math.max(...jobs.map(len)), T = minutes(D, H), big = jobs.find(i => len(i) === L);
      const st = { phase: "bus", minute: 0, done: D.map(() => 0), at: Array(H).fill(null), free: Array(H).fill(true), bars: [], end: null }, fair = Math.ceil(ALL / H), extra = copies.some(k => k > 1), letters = [...new Set(D[big].who.map(i => people(m)[i]))];
      const say = i => D[i].sign, hers = i => copies[D[i].p] > 1 ? `one of the desks ${say(i)}` : say(i), P = i => copies[D[i].p] > 1 ? `(${D[i].p}, ${D[i].q})` : `${D[i].p}`;
      // names of desks in a sentence: "A-G and two of the desks H-M"
      const places = L => and([...new Set(L.map(i => D[i].p))].map(p => { const all = copies[p], k = L.filter(i => D[i].p === p).length, t = sign(p, inp.desks); return all < 2 ? t : k < all ? `${NUM[k]} of the desks ${t}` : `${k === 2 ? "both" : "all " + NUM[k]} desks ${t}`; }));
      add(null, st, `${ALL} people get off three buses. Every circle shows the first letter of a name: ${m} of them are Millers. The boat waits until the last one has a ticket.`,
        `${ALL} rows lie in three input partitions. Every circle is a row and shows its key: ${m} rows have the key M. A stage is only over when its last task is done, and the next stage has to wait for that.`);
      st.phase = "desk";
      add([4], st, `On every desk lies a list for the letters on its sign, with names and seats. A helper needs the list to write a ticket, so only one can work at each desk.`,
        `The rows need their partner from another table. That table is split by the same rule: each partition holds its own range of keys, and one task works on it.`);
      st.phase = "walk";
      const twice = copies.map((k, p) => k > 1 ? p : -1).filter(p => p >= 0), names = twice.map(p => sign(p, inp.desks)), lists = names.length > 1 ? `The lists ${and(names)} are there more than once` : extra ? `The list ${names[0]} is there ${copies[twice[0]] === 2 ? "twice" : NUM[copies[twice[0]]] + " times"}` : "";
      add([5, 6, 7, 8, 9, 10], st, extra ? `Everybody walks to the desk with their letter. ${lists}, so these people take turns: one goes here, the next one there.`
        : `Nobody can choose a desk. Everybody walks to the one with their letter, because their name is only on that list.`,
        extra ? `The shuffle: every row goes to the partition of its key. For ${twice.length > 1 ? "the partitions" : "partition"} ${and(twice.map(String))}, a salt counts 0, 1, ... in turn and splits the rows. The rows of the other table are copied for each salt.`
          : `The shuffle: every row travels to the partition of its key, because its partner from the other table is there too. The same key always gives the same ${c("p")}.`);

      const todo = jobs.slice(), cur = Array(H).fill(null), sit = () => { const A = []; for (let h = 0; h < H && todo.length; h++) if (cur[h] === null) { const i = todo.shift(); cur[h] = i; st.at[h] = i; st.free[h] = false; A.push(i); } return A; };
      sit(); st.phase = "work";
      const few = jobs.length - H, wait = few > 0;
      const q1 = T === L && fair < T ? { q: { e: `${Up(n1(H, "helper"))}, ${ALL} tickets, one minute for each ticket. When can the boat leave?`, c: `${Up(n1(H, "core"))}, ${ALL} rows, one minute for each row. When is the stage done?` },
        opts: [{ e: `After ${fair} minutes: ${ALL} tickets, shared by ${H}`, c: `After ${fair} minutes: ${ALL} rows, shared by ${H}` }, { e: `After ${T} minutes: the longest queue decides`, c: `After ${T} minutes: the longest task decides` }, { e: `After ${ALL} minutes: one ticket after the other`, c: `After ${ALL} minutes: one row after the other` }], a: 1,
        why: { e: `Shared out fairly, it would be ${fair} minutes. But a helper can only work where a list is free, and the longest queue has ${L} people.`, c: `Shared out fairly, it would be ${fair} minutes. But a partition is never shared between cores, and the biggest one has ${L} rows.` } }
        : wait ? { q: { e: `There are ${n1(jobs.length, "desk")} with a queue, and ${n1(H, "helper")}. What happens at the other desks?`, c: `There are ${n1(jobs.length, "task")}, and ${n1(H, "core")}. What happens to the other tasks?` },
          opts: [{ e: "The people wait until a helper has finished a queue", c: "They wait until a core has finished a task" }, { e: "Every helper looks after two queues at once", c: "Every core works on two tasks at once" }, { e: "The people go to a desk that has a helper", c: "Their rows go to a partition that has a core" }], a: 0,
          why: { e: "A helper stays at a desk until the queue is empty. And at any other desk, the people's names aren't on the list.", c: "A core runs one task from beginning to end, then it takes the next one. The rows can't move: their partners are in the same partition." } } : null;
      add([13, 14, 15, 16], st, few > 0 ? `Minute 0. ${Up(n1(H, "helper"))} for ${n1(jobs.length, "queue")}: ${few === 1 ? "one queue has" : NUM[few] + " queues have"} to wait until somebody is free. The longest queue has ${L} people.` : few < 0 ? `Minute 0. ${Up(n1(-few, "helper"))} can't find a list that is free, and can only watch. The longest queue has ${L} people, at ${say(big)}.` : `Minute 0. Every queue has a helper, and a ticket takes one minute. The longest queue has ${L} people, at ${say(big)}.`,
        few > 0 ? `${Up(n1(H, "core"))} for ${n1(jobs.length, "task")}: ${NUM[few]} ${few === 1 ? "stays" : "stay"} in ${c("todo")}. The biggest partition has ${L} rows, and a row takes one minute.` : few < 0 ? `${c("todo")} is empty before all the cores have a task: ${n1(-few, "core")} ${few === -1 ? "stays" : "stay"} idle from the start. The biggest partition has ${L} rows.` : `One task for each core, and ${c("todo")} is empty. A row takes one minute, and partition ${P(big)} has ${L} rows.`, q1);

      let asked = false, mid = false;
      const idle = () => cur.filter(x => x === null).length, left = i => len(i) - st.done[i];
      const go = k => { st.minute += k; cur.forEach(i => { if (i !== null) st.done[i] += k; }); };
      while (cur.some(x => x !== null)) {
        const step = Math.min(...cur.filter(x => x !== null).map(left)), work = cur.filter(x => x !== null);
        if (!mid && !todo.length && idle() && work.length === 1 && step >= 6) {   // a look at the clock while everybody waits
          mid = true; go(Math.floor(step / 2)); const k = idle();
          add([17, 18, 19, 20, 14, 15], st, `Minute ${st.minute}. One helper works, ${k === 1 ? "the other one watches" : NUM[k] + " watch"}. ${left(work[0])} people are still waiting at ${hers(work[0])}, and everybody who has a ticket waits for them.`,
            `Minute ${st.minute}: ${k} of ${H} cores ${k === 1 ? "is" : "are"} idle. ${c("len(busy) &lt; cores")} is True, but ${c("todo")} is empty, so there is no task for ${k === 1 ? "it" : "them"}.`);
          continue;
        }
        go(step); const F = cur.map((i, h) => i !== null && !left(i) ? h : -1).filter(h => h >= 0).sort((a, b) => cur[a] - cur[b]), was = F.map(h => cur[h]);
        F.forEach(h => { st.bars.push([h, st.minute - len(cur[h]), st.minute, cur[h]]); cur[h] = null; st.free[h] = true; });
        const A = sit(), rest = cur.filter(x => x !== null), k = idle(), s = F.length > 1 ? "s" : "", done = places(was), t = st.minute;
        if (!rest.length) { add([17, 18, 19, 20], st, `Minute ${t}. ${F.length > 1 ? "The last tickets are" : "The last ticket is"} written at ${done}. Now the boat can leave.`, `Minute ${t}: the last ${F.length > 1 ? NUM[F.length] + " tasks are" : "task is"} done, ${c("todo")} and ${c("busy")} are empty. Now the next stage can start.`); break; }
        const far = rest.slice().sort((a, b) => left(b) - left(a))[0], near = left(far);
        const empty = s ? `The queues at ${done} are empty` : `The queue at ${done} is empty`, gone = `${s ? "partitions" : "partition"} ${and(was.map(P))} ${s ? "are" : "is"} done`;
        if (A.length) { const over = F.length - A.length; add([17, 18, 19, 20, 14, 15, 16], st, `Minute ${t}. ${empty}${over ? `. ${A.length === 1 ? "One helper goes" : `${Up(NUM[A.length])} helpers go`} on to ${places(A)}, and for ${over === 1 ? "the other one" : "the others"} there is no list left.` : `, so ${s ? "these helpers go" : "this helper goes"} on to ${places(A)}. The people there have been waiting since the start.`}`,
          `Minute ${t}: ${gone}. ${c("todo")} still has tasks, so ${A.length === 1 ? "a free core takes" : "free cores take"} partition${A.length > 1 ? "s" : ""} ${and(A.map(P))}.${over ? ` For ${over === 1 ? "the other one" : "the others"}, nothing is left.` : ""}`); continue; }
        const q2 = !asked && near >= 3 ? { q: { e: `At ${done}, everybody has a ticket. At ${hers(far)}, ${near} people are still waiting. What ${k > 1 ? "do the free helpers" : "does the free helper"} do now?`, c: `${Up(gone)}, partition ${P(far)} still has ${near} rows. What ${k > 1 ? "do the free cores" : "does the free core"} do now?` },
          opts: [{ e: "Help with the long queue: then it goes faster", c: "Take over a part of these rows" }, { e: "Wait: the list for that queue is in use", c: "Nothing: a task stays on its core" }, { e: "Take those who have a ticket to the boat, and leave", c: "Start with the next stage" }], a: 1,
          why: { e: `The names of these people are only on the list that somebody is working with. And the boat goes when all of them are on board, not before.`, c: `One task runs on one core until it's done, so nobody can take rows from it. And the next stage can only start when every task of this one is done.` } } : null;
        if (q2) asked = true;
        const first = !st.bars.slice(0, -F.length).length, too = first ? "" : " too";
        add([17, 18, 19, 20, 14, 15], st, k === F.length ? `Minute ${t}. ${empty}. ${s ? `These ${NUM[F.length]} helpers have` : "This helper has"} nothing more to do, because ${rest.length > 1 ? "every other queue already has a helper, and the lists there are in use" : "the last queue already has a helper, and the list there is in use"}.` : `Minute ${t}. ${Up(done)} ${s ? "are" : "is"} done${too}. Now ${NUM[k]} of ${NUM[H]} helpers have nothing to do, and ${still(near)} still waiting at ${hers(far)}.`,
          k === F.length ? `Minute ${t}: ${gone}. ${c("todo")} is empty, so ${s ? "these cores get" : "this core gets"} no new task.` : `Minute ${t}: ${gone}${too}. ${k} of ${H} cores are idle, and partition ${P(far)} still has ${rows(near)}.`, q2);
      }

      st.end = T; const lazy = H * T - ALL, hotP = D[big].p, mine = D[big].who.filter(i => people(m)[i] === "M").length, oneName = mine > L / 2 + 1, one = { ...inp, copies: copies.map((k, p) => p === hotP ? k + 1 : k) }, pair = time(one) >= T && time({ ...one, helpers: H + 4 }) < T;
      const gain = T - L > T * .2, list = `One more list ${say(big)}, for a desk of its own`, salt = `${copies[hotP] > 1 ? "One more" : "A"} salt for partition ${hotP}`;
      const q3 = T === fair ? { q: { e: `Could the boat leave earlier with ${H === 1 ? "this one helper" : "these " + NUM[H] + " helpers"}, if the queues were split in another way?`, c: `Could the stage be done earlier with ${n1(H, "core")}, if the partitions were split in another way?` }, opts: [{ e: "Yes, with more copies of the lists", c: "Yes, with more salts" }, { e: `No: ${ALL} tickets for ${H} are ${T} minutes at least`, c: `No: ${ALL} rows for ${H} are ${T} minutes at least` }], a: 1, why: { e: `Every ticket takes a minute, whoever writes it. The best you can do is to give everybody the same amount of work, and that's what happened here.`, c: `Every row takes a minute, wherever it lies. The best you can do is to give every core the same amount of work, and that's what happened here.` } }
        : T > L ? { q: { e: `The longest queue had ${L} people. Why did the boat wait for ${T} minutes, and not just for ${L}?`, c: `The longest task takes ${L} minutes. Why did the stage take ${T}, and not just ${L}?` }, opts: [{ e: "One queue had to wait for a free helper first", c: "A task had to wait for a free core first" }, { e: "One queue was much longer than the others", c: "One partition was much bigger than the others" }, { e: "The way from the buses was too long", c: "The shuffle took too long" }], a: 0, why: { e: `There were more queues than helpers, so some queues started late. If a helper had been there from the start, even the longest one would have been empty after ${L} minutes.`, c: `There were more tasks than cores, so some had to stay in ${c("todo")} first. If every task had started at once, the longest one would have been done after ${L} minutes.` } }
          : oneName && pair ? { q: { e: "What lets the boat leave earlier?", c: "What makes this stage shorter?" }, opts: [{ e: "Four more helpers", c: "Four more cores" }, { e: list, c: salt }, { e: "Only both together", c: "Only both together" }], a: 2,
            why: { e: `More helpers alone can't share the list of the longest queue. One more list alone only makes one more queue, and ${n1(H, "helper")} have no time for it. You need both.`, c: `More cores alone can't share the longest task. A salt alone only makes one more task, and ${n1(H, "core")} have no time for it. You need both.` } }
          : oneName ? { q: { e: "Most people in the longest queue are Millers. What splits them up?", c: "Most rows of the longest task have the key M. What splits them up?" }, opts: [{ e: "Four more helpers", c: "Four more cores" }, { e: "More desks, with fewer letters on each sign", c: "More partitions" }, { e: list, c: salt }], a: 2, why: { e: "Helpers can't share one list. With fewer letters on the signs, the others go to another desk, but for the Millers nothing changes. Only one more list splits them up.", c: `Cores can't share one task. With more partitions, the rows with other keys go elsewhere, but the same key still gives the same ${c("p")}. Only a salt splits these rows.` } }
            : { q: { e: "You call twice as many helpers. When does the boat leave?", c: "You double the number of cores. When is the stage done?" }, opts: [{ e: "In half the time", c: "In half the time" }, { e: `After ${T} minutes again`, c: `After ${T} minutes again` }], a: 1, why: { e: `The longest queue has ${L} people, and only one helper can work there. So it can't be quicker than ${L} minutes.`, c: `The biggest partition has ${L} rows, and one core works on it. So it can't be quicker than ${L} minutes.` } };
      add([14, 21], st, T === fair ? `The boat leaves after ${T} minutes. ${H === 1 ? `One helper has to write all ${ALL} tickets. A second one would find enough to do.` : `With ${NUM[H]} helpers, quicker isn't possible: ${ALL} tickets are ${ALL} minutes of work, and it was shared out fairly.`}`
        : T > L ? `The boat leaves after ${T} minutes${gain ? `, although the longest queue had only ${L} people. ` : `. The longest queue had ${L} people, but `}${gain ? Up(NUM[jobs.length]) : NUM[jobs.length]} queues had to share ${n1(H, "helper")}, so some had to wait. ${gain ? "Now it's worth calling more helpers." : `More helpers could save ${n1(T - L, "minute")} at most.`}`
          : `The boat leaves after ${T} minutes, because the longest queue had ${L} people. In that time, ${n1(H, "helper")} could have written ${H * T} tickets, not just ${ALL}. ${oneName ? "How can this queue get shorter?" : "The people in it have different letters, so fewer letters on each sign would make it shorter."}`,
        T === fair ? `Returns ${T}. ${ALL} rows on ${n1(H, "core")} need ${T} minutes at least, so no other split could be faster.`
          : T > L ? `Returns ${T}. The biggest partition needs ${gain ? "only " : ""}${L} minutes, but ${n1(jobs.length, "task")} had to share ${n1(H, "core")}. ${gain ? "Now more cores would help." : `More cores could save ${n1(T - L, "minute")} at most.`}`
            : `Returns ${T}: the biggest partition has ${L} rows. ${lazy} of the ${H * T} core minutes were idle. ${oneName ? "More cores alone would only add to that." : `This partition has ${letters.length} different keys, so more partitions could split it.`}`, q3);
      return [jobs.map(len), T];
    },
    draw(s, { inp, code }) {
      const { helpers: H, copies, desks: n, millers } = inp, D = plan(inp), key = people(millers), long = Math.max(...plan(made(H, n, millers)).map(d => d.who.length)), nodes = [], end = s.end !== null;
      const cols = Math.max(D.length, H) + (H < 8 ? 1 : 0), gap = Math.min(66, 352 / cols), X = i => 180 + (i - (cols - 1) / 2) * gap, w = Math.min(34, gap - 3), busy = d => s.phase === "work" && !end && s.at.some((x, h) => x === d && !s.free[h]);
      const base = 12 + 15.5 * (Math.max(long, 9, ...D.map((d, i) => X(i) > 290 ? d.who.length + 4 : 0)) - 1), home = s.phase === "bus" || s.phase === "desk", ship = [326, 26];
      // buses first, then queues that move down to the desk. Whoever has a ticket goes on board
      if (home) for (let b = 0; b < 3; b++) nodes.push({ k: "bus" + b, x: 46 + 90 * b, y: 26, pic: code ? "disk" : "bus", pw: 40, v: code ? "input " + b : "bus " + (b + 1) });
      const spot = {}; if (home) key.forEach((k, i) => { const b = Math.floor(i / 8), j = i % 8; spot[i] = [46 + 90 * b + (j % 4 - 1.5) * 19, 80 + 19 * Math.floor(j / 4), ""]; });
      else D.forEach((d, i) => d.who.forEach((p, j) => { const q = j - s.done[i]; spot[p] = q < 0 ? [...ship, "", true] : [X(i), base - 15.5 * q, busy(i) && !q ? "on" : ""]; }));
      key.forEach((k, i) => nodes.push({ k: "r" + i, x: spot[i][0], y: spot[i][1], r: 7.5, v: spot[i][3] ? "" : k, cls: spot[i][2] }));
      nodes.push({ k: "ship", x: ship[0], y: ship[1], pic: code ? "factory" : "ship", pw: 40, v: code ? "next stage" : `${sum(s.done)} on board`, sub: code ? `${sum(s.done)} rows ready` : "", cls: end ? "ok" : "" });
      D.forEach((d, i) => { const N = d.who.length, wall = end && N === s.end; nodes.push({ k: "d" + d.p + "." + d.q, x: X(i), y: base + 30, pic: code ? "database" : "checklist", pw: w, v: code ? copies[d.p] > 1 ? `${d.p}, ${d.q}` : "" + d.p : d.sign, tap: "d" + d.p, cls: s.phase === "desk" || wall ? "on" : s.phase === "work" && s.done[i] >= N && !end ? "dim" : "", lbl: code ? `Partition ${d.p}, ${N} rows. Split it with one more salt` : `Desk ${d.sign}, ${N} people. Copy its list for one more desk` });
        if (end) nodes.push({ k: "n" + i, x: X(i), y: base - 28, box: true, bw: w, v: N, sub: gap > 50 ? code ? "rows" : "people" : "", cls: wall ? "on" : "" }); });
      for (let h = 0; h < H; h++) { const at = s.at[h], on = s.phase === "work" && !s.free[h] && !end; nodes.push({ k: "h" + h, x: X(at === null ? h : at), y: base + 94, pic: code ? "chip" : "worker", pw: Math.min(32, w), v: s.phase !== "work" || end || on ? "" : code ? "idle" : "free", tap: "less", cls: on ? "seen" : s.phase === "work" && !end ? "wait" : "", lbl: code ? `Core ${h}. Take it away` : `Helper ${h + 1}. Send them home` }); }
      if (H < 8) nodes.push({ k: "plus", x: X(cols - 1), y: base + 94, r: 15, v: "+1", tap: "more", lbl: code ? "One more core" : "One more helper" });
      const k = s.phase === "work" && s.end === null ? s.free.filter(Boolean).length : 0, T = s.end, L = Math.max(...D.map(d => d.who.length));
      const runs = s.phase === "work" && !end ? s.at.map((i, h) => i === null || s.free[h] || !s.done[i] ? null : [h, s.minute - s.done[i], s.minute, i]).filter(Boolean) : [];
      const lanes = Array.from({ length: H }, (_, h) => ({ n: code ? "core " + h : "helper " + (h + 1), bars: [...s.bars, ...runs].filter(b => b[0] === h).map(b => ({ k: b[3], a: b[1], b: b[2], v: code ? `${D[b[3]].p}` : D[b[3]].sign, cls: end && b[2] - b[1] === L ? "on" : "" })) }));
      return [
        { t: "graph", k: "pier", h: base + 130, mw: 480, can: code ? "Press a partition, a core or +1" : "Press a desk, a helper or +1", cap: code ? "Rows, partitions and cores" : "Everybody queues where their letter is", alt: code ? "Partitions with their rows, and the cores below them" : "Desks with a queue each, and the helpers below them", nodes, edges: [] },
        code ? { t: "vars", k: "now", items: [["minute", s.minute], ["idle cores", k, k ? "on" : ""], ...(T === null ? [] : [["return", T, "ok"]])] }
          : { t: "list", k: "now", kind: "plain", items: T === null ? [{ k: "clock", pic: "clock", v: `Minute ${s.minute}` }, { k: "free", pic: "worker", v: `Free helpers: ${k}`, cls: k ? "on" : "" }] : [{ k: "clock", pic: "ship", v: `The boat leaves: minute ${T}`, cls: "ok" }] },
        { t: "time", k: "lanes", more: true, cap: code ? "What each core did, minute by minute" : "What each helper did, minute by minute", max: Math.max(minutes(D, H), 1), tick: 2, lanes, now: s.phase === "work" ? s.minute : null },
        { t: "bars", k: "limits", more: true, max: ALL, cap: code ? "The two limits of this stage, in minutes" : "Two limits for the boat, in minutes", items: [{ k: "long", n: code ? "longest task" : "Longest queue", v: L }, { k: "fair", n: code ? "all rows / cores" : "All tickets, shared fairly", v: ALL / H }, { k: "real", n: code ? "the stage" : "The boat leaves", v: T || 0, show: T === null ? "?" : T, cls: "on" }] },
      ];
    },
    tap(k, s, inp) {
      if (k === "more") inp.helpers = Math.min(8, inp.helpers + 1); else if (k === "less") inp.helpers = Math.max(1, inp.helpers - 1);
      else { const p = +k.slice(1), had = inp.copies[p]; inp.copies[p] = had === 1 || had < 4 && sum(inp.copies) < ROOM ? had + 1 : 1; }   // no room for one more: check() says so
      return { inp };
    },
    goals: [
      { n: { e: "12 of the 24 are Millers: let the boat leave after 7 minutes, with only 4 helpers", c: "12 rows with key M: get the stage done in 7 minutes with only 4 cores" }, ok: x => x.end && x.inp.millers === 12 && x.inp.helpers === 4 && x.result[1] <= 7, by: { inp: made(4, 4, 12, [1, 2, 1, 1]) } },
      { n: { e: "12 of the 24 are Millers: let the boat leave after 4 minutes", c: "12 rows with key M: get the stage done in 4 minutes" }, ok: x => x.end && x.inp.millers === 12 && x.result[1] <= 4, by: { inp: made(7, 4, 12, [1, 4, 1, 1]) } },
      { n: { e: "Copy the list with the Millers, and still don't gain a single minute", c: "Salt the partition with the key M, and still don't gain a single minute" }, ok: x => x.end && x.inp.copies[hot(x.inp)] > 1 && x.result[1] >= time(alone(x.inp)), by: { inp: made(2, 4, 12, [1, 2, 1, 1]) } },
    ],
    think: ["Don't ask first how much work there is in all. Ask how big the <b>biggest piece</b> is, because everybody waits for it.", "A stage takes at least as long as its longest task, and at least as long as all the work divided by the cores. Look which of the two is bigger: that's the one to change.", "More partitions separate different keys. They never split a single key.", "In the Spark UI, compare the longest task of a stage with the median. If it takes many times as long, look for a hot key."],
    life: ["Ten friends cook together. The table is laid and the salad is ready, but the potatoes still need forty minutes.", "A group of hikers is as fast as its slowest member, however many fast ones walk along.", "Moving house: with twenty helpers, there is still only one lorry, and one staircase."],
    map: [["Three buses full of people", "The input partitions with their rows"], ["The first letter of a name", "The key of the join"], ["Everybody walks to the desk with their letter", "The shuffle"], ["A desk with its list and its queue", "A partition, and the one task that works on it"], ["A helper", "A core of an executor"], ["Half the village is called Miller", "Data skew: one hot key"], ["One more copy of a list, and people take turns", "Salting: the rows are split, their partners in the other table are copied"], ["The boat waits for the last ticket", "The next stage starts when every task of this one is done"]],
    limit: "One ticket a minute is invented, and here copying a list takes no time. In a join, Spark normally chooses the partition by a hash of the key, not by the alphabet. A salt becomes a part of that key: it adds no partitions, it only spreads the rows over those that are there. If all the lists were short, every helper could get a full set, and nobody would have to go to a certain desk: that's a broadcast join. For sums and counts, Spark first adds up inside each task, before the shuffle, so a hot key hurts less. And newer versions can split such a partition by themselves in many joins (adaptive query execution).",
    py: ({ helpers, desks, millers, copies }) => `parts = shuffle(list("${people(millers).join("")}"), ${desks}, ${JSON.stringify(copies)})
RESULT = [[len(p) for p in parts], run_stage(parts, ${helpers})]`,
  });
})();
