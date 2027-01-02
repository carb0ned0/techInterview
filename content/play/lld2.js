// ==== lld.approach ====
// The seven steps of an LLD interview: press sentences in the order you'd say them. Work done on a guess is thrown away when the answer comes.
(() => {
  // place in the plan, minutes, what it rests on, [short name], [sentence], [what you get out of it]
  const S = {
    req: { n: 1, t: 5, on: [], name: ["Ask", "Requirements"], v: ["\"How many? Sit or lie down?\"", "\"Cars only, or vans too? No online booking?\""], got: ["Five cousins, and they want to lie down. Everything after this depends on it.", "Cars and vans, one entry, no online booking. Now you both mean the same parking lot."] },
    ent: { n: 2, t: 2, on: ["req"], name: ["List", "Entities"], v: ["\"Blankets, chairs and a lamp.\"", "\"My nouns: lot, floor, spot, ticket.\""], got: ["You list blankets, chairs and a lamp, enough for five people. So you won't fetch things that nobody needs.", "You list the nouns, and they become your classes. A detail like colour is only a field of one of them."] },
    rel: { n: 3, t: 3, on: ["ent"], name: ["Connect", "Relationships"], v: ["\"Chairs hold the blanket.\"", "\"A lot has floors with spots.\""], got: ["You decide that the chairs hold the blanket. Now every thing has its job, so nothing hangs in the air later.", "You settle who owns whom, and each class gets one clear job."] },
    api: { n: 4, t: 5, on: ["ent"], name: ["Use", "APIs"], v: ["\"You come in on this side.\"", "\"park() gives back a ticket.\""], got: ["You decide on which side people come in. You do that before you build, because moving a door later is much harder.", "The verbs become methods: what goes in, what comes out, what can go wrong."] },
    pat: { n: 5, t: 5, on: ["rel", "api"], name: ["Trick", "Patterns"], v: ["\"Pegs, so the roof comes off.\"", "\"Prices will change, so pricing is a Strategy.\""], got: ["You choose pegs, because the roof has to come off again. A trick without a reason would only cost time.", "You choose a pattern because prices will change. It solves a problem you really have. Without one, leave it out."] },
    code: { n: 6, t: 15, on: ["pat"], name: ["Build", "Code"], v: ["\"I'll build the big room.\"", "\"I'll write park() and unpark().\""], got: ["You build the big room first, and it stands. One room you can use is better than three half-finished ones.", "The main flow runs from start to end. That's worth more than five half-finished classes."] },
    walk: { n: 7, t: 5, on: ["code"], name: ["Try out", "Walk through"], v: ["\"Everybody in! Does it hold?\"", "\"Let's follow one van through.\""], got: ["Everybody goes in, and it holds. Then they ask for a window, and that's one peg more, not a new fort.", "You trace one van through the code. A new wish, like charging spots, lands in one place."] },
  };
  const PIC = { req: "chat", ent: "checklist", rel: "chair", api: "door", pat: "bulb", code: "tent", walk: "people" };
  const IDS = Object.keys(S), SHOWN = ["code", "ent", "walk", "api", "req", "pat", "rel"], END = 45;   // SHOWN: the order on screen gives nothing away
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], nm = (L, c) => and(L.map(k => c ? S[k].name[1] : `"${S[k].name[0]}"`)), mins = n => n + (n === 1 ? " minute" : " minutes"), open = k => `${S[k].name[1]} ${S[k].name[1].endsWith("s") ? "are" : "is"} still open`;
  const rests = (k, on) => S[k].on.some(x => x === on || rests(x, on)), lost = s => s.bars.filter(b => b.st === "gone").reduce((a, b) => a + b.b - b.a, 0), fresh = s => Object.assign(s, { t: 0, kept: [], guess: [], bars: [], over: false, done: false, now: null, order: [] });

  function press(s, k, add, ex) {
    let pre = ["", ""]; const x = S[k];
    if (k === "again") { fresh(s); add(null, s, "The clock is back at 45 minutes, and the floor is empty. What do you say first?", "A new interview: 45 minutes, an empty page. Which sentence comes first?"); return; }
    if (s.over || s.done) { fresh(s); pre = ["A new try, with 45 minutes again. ", "A new interview, with 45 minutes again. "]; }
    if (s.kept.includes(k)) { s.now = k; add(null, s, `You've done "${x.name[0]}", and it still fits. Choose a sentence you haven't used yet.`, `Step ${x.n}, ${x.name[1]}, is done and still holds. Choose a sentence you haven't used yet.`); return; }
    const need = x.on.filter(y => !s.kept.includes(y)), base = IDS.filter(y => !s.kept.includes(y) && rests(k, y) && S[y].on.every(z => s.kept.includes(z)))[0];
    if (s.guess.includes(k)) { s.now = k; add(null, s, `You have a guess for this one already, and guessing twice doesn't help. First find out what it rests on: "${S[base].name[0]}" is still open.`, `You already have a guess here. It becomes solid only after what it rests on, and ${open(base)}.`); return; }
    s.now = k; const a = s.t, left = END - a;
    if (x.t > left) {
      const rest = left ? `only ${left} ${left === 1 ? "is" : "are"} left` : "none are left"; s.t = END; s.over = true; if (left) s.bars.push({ k, id: s.id++, a, b: END, st: "gone" });
      add(null, s, `${pre[0]}This needs ${mins(x.t)}, and ${rest}. The cousins are at the door, and ${s.kept.includes("code") ? "nobody has tested the fort" : "there is no fort that fits them"}.`, `${pre[1]}This needs ${mins(x.t)}, and ${rest}. Time is up, and ${s.kept.includes("code") ? "the code was never walked through" : "no working code fits what was asked"}.`);
    } else {
      s.t += x.t; const ok = !need.length, bar = { k, id: s.id++, a, b: s.t, st: ok ? "kept" : "guess" }; s.bars.push(bar); s.order.push(k); if (ok) s.kept.push(k); else s.guess.push(k);
      const gone = ok ? s.guess.filter(g => rests(g, k)) : [], cost = gone.reduce((t, g) => t + S[g].t, 0); s.guess = s.guess.filter(g => !gone.includes(g)); for (const b of s.bars) if (b.st === "guess" && gone.includes(b.k)) b.st = "gone";
      const q = !ex ? null : k === "code" && !a ? { q: { e: "You want to start building at once, to save time. What's the danger?", c: "You start with code at once, to save time. What's the danger?" }, opts: [{ e: "There may be too few pegs", c: "Python may be the wrong language" }, { e: "You may build something they can't use", c: "You may build something they didn't ask for" }, { e: "None: building is the real work", c: "None: only code counts" }], a: 1, why: { e: "You don't know yet how many they are or what they want to do in it. So you can only guess.", c: "The prompt is vague on purpose. Until you ask, every class rests on a guess." } }
        : k === "req" && gone.includes("code") ? { q: { e: "Now you do ask. What happens to the 15 minutes you spent building?", c: "Now you do ask. What happens to the 15 minutes of code?" }, opts: [{ e: "They still count: a fort is a fort", c: "They still count: code is code" }, { e: "They only need a bit of tidying up", c: "They can be fixed by renaming classes" }, { e: "They are lost, as it was built for the wrong wish", c: "They are lost, as the code fits other requirements" }], a: 2, why: { e: "It's too small for five who want to lie down. The answer came too late to help.", c: "It knew only cars, and one kind of spot. The answer changes the classes under it." } } : null;
      s.done = s.kept.length === 7;
      add(null, s, pre[0] + (s.done ? `${x.got[0]} All seven steps fit${lost(s) ? `, though ${mins(lost(s))} went into guesses` : ""}. ${s.t < END ? `${mins(END - s.t)} left to enjoy it.` : "Not a minute left."}` : !ok ? `${s.guess.length > 1 ? `Another <b>guess</b>, because "${S[base].name[0]}" is still open. If one guess is wrong, everything resting on it goes too.` : `"${S[base].name[0]}" hasn't happened yet, so this is only a <b>guess</b>. The minutes are gone all the same, and it still has to turn out right.`}` : gone.length ? `${x.got[0]} ${gone.length > 2 ? `${gone.length} of your guesses` : `Your ${gone.length > 1 ? "guesses" : "guess"} ${nm(gone)}`} ${gone.length > 1 ? "don't" : "doesn't"} fit that, so ${mins(cost)} of work ${cost === 1 ? "is" : "are"} thrown away.` : x.got[0]),
        pre[1] + (s.done ? `${x.got[1]} All seven steps hold${lost(s) ? `, with ${mins(lost(s))} lost on guesses` : ""}. ${s.t < END ? `${mins(END - s.t)} left for questions.` : "No time left for questions."}` : !ok ? `${open(base)}, so this rests on a <b>guess</b>. ${s.guess.length > 1 ? "That's one more thing you may have to redo." : "It may have to be done again."}` : gone.length ? `${x.got[1]} ${gone.length > 2 ? `${gone.length} steps` : nm(gone, 1)} rested on a guess that turns out wrong: ${mins(cost)} thrown away.` : x.got[1]), q);
    }
  }
  // pressed before the example was over: it is finished first, and the learner is told so
  const after = add => { let n = 0; return (l, s, e, c, q) => add(l, s, (n ? "" : "First the example went on to its end. ") + e, (n++ ? "" : "First the example ran to its end. ") + c, q); };
  const outOf = s => ({ kept: s.kept, used: s.t, lost: lost(s), done: s.done });
  const RIGHT = ["req", "ent", "rel", "api", "pat", "code", "walk"];
  PLAY({
    id: "lld.approach",
    name: { e: "45 minutes to build a blanket fort: what comes first?", c: "Seven steps, 45 minutes" },
    aim: { e: "Put the steps of a job in an order where nothing has to be done twice.", c: "Find the order of the seven steps in which nothing has to be done twice." },
    link: { e: "Asking the cousins is clarifying the requirements. The list holds the entities, the way in is the API, and building is the code. Each step rests on the ones before it.", c: "Each step rests on earlier ones: requirements, entities, relationships and APIs, pattern, code, walk-through. A step without its base is only a guess." },
    story: { e: "Your little cousins come in 45 minutes and want a blanket fort. You could start building right now.", c: "\"Design a parking lot.\" You have 45 minutes for seven steps, and each step takes its time." },
    task: { e: "Find out which step has to come before which, and why.", c: "Find out which step has to come before which, and why." },
    press: { e: "Press a sentence to say it. That step then takes its minutes.", c: "Press a sentence to say it. That step then takes its minutes." },
    watch: { e: "The line above the sentences. How many of the used minutes are lost?", c: "The line above the sentences. How many of the used minutes are lost?" },
    got: { e: "Later steps rest on earlier ones. Skip one and you work on a guess, and what you find out later can make that work worthless. Asking takes a few minutes, while doing the work twice takes far more.", c: "Later steps rest on earlier ones. Skip one and you work on a guess, and what you find out later can make that work useless. A few minutes of questions cost far less than writing the code twice." },
    quiz: { q: { e: "You want to bake a birthday cake. Two things are open: can everyone eat nuts, and which candles go on top? Which one do you ask about first?", c: "\"Design a to-do app.\" Two things are open: can people share a list, and how long may a title be? Which one do you ask about first?" },
      opts: [{ e: "Candles, as that's a quick answer", c: "The length, as that's a quick answer" }, { e: "Nuts, as the cake depends on it", c: "Sharing, as classes depend on it" }, { e: "Neither, as I can change it later", c: "Neither, as code is easy to change" }], a: 1,
      why: { e: "If you hear too late that a guest can't eat nuts, a cake with nuts has to be made again. Candles can still change at the last minute. Ask first about the thing that most of the work rests on.", c: "Sharing decides which classes there are and who owns a list. The length is one number in one place. Ask first about the thing that most of the design rests on." } },
    second: ["Interview", "speak"],
    start: { first: RIGHT },
    turn: { inp: { first: ["code", "req", "ent", "rel", "api", "pat", "code"] }, e: "This time you start building at once and ask later. Are 45 minutes still enough?", c: "This time you start with the code and ask later. Are 45 minutes still enough?" },
    tries: [
      { n: { e: "Ask, then build at once", c: "Ask, then code at once" }, inp: { first: ["req", "code", "ent"] } },
      { n: { e: "Plan first, ask later", c: "Design first, ask later" }, inp: { first: ["ent", "rel", "api", "req"] } },
    ],
    hint: { e: "Press a sentence to say it and do that step. When the time is up, the next press starts a new try.", c: "Press a sentence to say it and do that step. After the end, the next press starts a new interview." },
    run({ first }, add) {
      const s = fresh({ id: 0 });
      add(null, s, "Seven sentences, seven steps. Most of them rest on others: you can't list what you need before you know who is coming. A step done too early is only a guess.", "Seven sentences, one for each step of the interview, in mixed order. Most steps rest on others, and a step done too early is only a guess.");
      for (const k of first) press(s, k, add, true);
      if (s.over) { s.now = null; add(null, s, "The time went into work that had to be done twice. Asking first would have taken 5 minutes and saved 15.", "The design was fine, but it came after the code. Asking first would have taken 5 minutes and saved 15.",
        { q: { e: "The fort isn't finished. Which minutes were the mistake?", c: "The code isn't finished. Which minutes were the mistake?" }, opts: [{ e: "The first 15, building on a guess", c: "The first 15, coding on a guess" }, { e: "The 20 in the middle, all that asking and planning", c: "The 20 in the middle, all those questions and that design" }, { e: "The last 10, because building was too slow", c: "The last 10, because the typing was too slow" }], a: 0, why: { e: "Asking and planning took 20 minutes, and building needs 15. That fits into 45, if nothing is built twice.", c: "Questions and design took 20 minutes, and the code needs 15. That fits into 45, if nothing is written twice." } }); }
      if (s.done && !lost(s)) { s.now = null; add(null, s, `Each step could rest on the ones before it, so nothing had to be done twice. Asking took 5 minutes of the ${s.t}, and all the others depended on it.`, `Each step could rest on the ones before it, so nothing had to be done twice. The questions took 5 minutes of the ${s.t}, and all the others depended on them.`); }
      return outOf(s);
    },
    act: (s, key, add, inp, { skipped }) => press(s, key, skipped && !s.over && !s.done && key !== "again" ? after(add) : add, false),
    acts: s => [{ k: "again", n: { e: "New try", c: "New interview" }, ic: "reset", off: !s.t }],
    draw(s, { code }) {
      const c = code ? 1 : 0, st = k => s.kept.includes(k) ? "ok" : s.guess.includes(k) ? "wait" : "", bars = f => s.bars.filter(b => b.st === f).map(b => ({ k: b.id, a: b.a, b: b.b, v: String(S[b.k].n), cls: f === "kept" ? "ok" : f === "guess" ? "wait" : "bad" }));
      const seen = k => s.bars.some(b => b.k === k);
      return [
        { t: "time", k: "clock", more: true, max: END, tick: 5, rh: 26, cap: "Which step took which minutes", alt: "Where the minutes went", now: s.t, lanes: [{ n: code ? "Holds" : "Fits", bars: bars("kept") }, { n: "Guess", bars: bars("guess") }, { n: "Lost", bars: bars("gone") }] },
        { t: "lines", k: "says", prose: true, can: "Press a sentence to say it", cap: s.over ? `Time is up. ${lost(s)} of 45 minutes lost` : `${s.t} of 45 minutes used${lost(s) ? `, ${lost(s)} of them lost` : ""}`, items: SHOWN.map(k => ({ k, pic: code ? undefined : PIC[k], v: S[k].v[c], tap: k, lbl: `Say: ${S[k].v[c]}`, sub: s.kept.includes(k) ? `${S[k].n}. ${S[k].name[c]}` : s.guess.includes(k) ? "a guess" : seen(k) ? "lost" : `${S[k].t} min`, cls: s.now === k ? "on" : st(k) })) },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Two steps can change places and nothing is lost. Finish with those two swapped", c: "Two steps can swap places without loss. Finish with them swapped" }, hint: { e: "Look for two steps next to each other that both need only the list.", c: "Look for two steps next to each other that both rest only on the entities." }, how: { e: "It decides where people come in before it connects the things. Both steps need only the list, so neither has to wait for the other.", c: "It does the APIs before the relationships. Both rest only on the entities, so neither has to wait for the other." },
        ok: x => x.s.done && !lost(x.s) && x.s.order.indexOf("api") < x.s.order.indexOf("rel"), by: { acts: ["req", "ent", "api", "rel", "pat", "code", "walk"] } },
      { n: { e: "Lose some time on a guess, and still finish in the very last minute", c: "Lose time on a guess, and still finish at exactly 45 minutes" }, hint: { e: "The seven steps need 40 minutes. Which step takes the missing 5, if you do it too early?", c: "The seven steps need 40 minutes. Which step adds the missing 5, if it comes too early?" }, how: { e: "It begins with the trick, and that's only a guess, so those 5 minutes are lost. Then the seven steps take 40 minutes: 5 + 40 = 45.", c: "It begins with the pattern, and that's only a guess, so those 5 minutes are lost. Then the seven steps take 40 minutes: 5 + 40 = 45." },
        ok: x => x.s.done && lost(x.s) > 0 && x.s.t === END, by: { acts: ["pat", ...RIGHT] } },
    ],
    think: ["Before each step ask: <b>what does this rest on</b>, and do I know that yet? If not, ask first.", "Do the cheap steps that can change everything first. Do the expensive step when little can still change.", "Keep it small and say so: \"I'll leave out online booking for now.\"", "In the prompt, nouns point to classes and verbs point to methods."],
    life: ["Someone who fits kitchens measures the room before any wood is cut.", "Teams draw a screen on paper and show it to people before they build it.", "Before a school project: read the task, agree who does what, then make the poster."],
    map: [["Asking the cousins what they want", "Clarify the requirements"], ["The list of things", "Entities: nouns become classes"], ["Connect", "Relationships and responsibilities"], ["Where you come in, how the lamp goes on", "APIs: verbs become methods"], ["Pegs, because the roof must come off", "A pattern, with the reason for it"], ["The big room first", "Code the core flow"], ["Everybody in, then new wishes", "Walk through, then extend"]],
    limit: "This is a model. The minutes are a rough plan, and in a real interview a first guess is rarely lost completely. You also go back and change things. But late answers do cost more than early ones.",
    pre: `PLAN = ${JSON.stringify(Object.fromEntries(IDS.map(k => [k, [S[k].t, S[k].on]])))}
def rests(k, on):
    return any(x == on or rests(x, on) for x in PLAN[k][1])
def interview(says):
    new = lambda: {"kept": [], "used": 0, "lost": 0, "done": False}
    s, guess, over = new(), [], False
    for k in says:
        if k == "again" or over or s["done"]:
            s, guess, over = new(), [], False
        if k == "again" or k in s["kept"] or k in guess:
            continue
        need, on = PLAN[k]
        if s["used"] + need > ${END}:
            s["lost"] += ${END} - s["used"]
            s["used"], over = ${END}, True
            continue
        s["used"] += need
        if any(x not in s["kept"] for x in on):
            guess.append(k)
            continue
        s["kept"].append(k)
        s["lost"] += sum(PLAN[g][0] for g in guess if rests(g, k))
        guess = [g for g in guess if not rests(g, k)]
        s["done"] = len(s["kept"]) == 7
    return s`,
    py: ({ first }, acts) => `interview(${JSON.stringify(first.concat(acts))})`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== lld.parking ====
{
// A car park: which spot does each vehicle get, and what does it pay? Both rules can be swapped without touching the car park itself.
(() => {
  const FITS = { bike: ["bike", "car", "truck"], car: ["car", "truck"], truck: ["truck"] }, RATE = { bike: 1, car: 2, truck: 5 }, KINDS = ["bike", "car", "truck"];
  const LAYOUT = ["truck", "car", "bike", "car", "car"], FIRST = ["bike", "bike", "car", "wait", "truck", "wait", "v2"];
  const cap = w => w[0].toUpperCase() + w.slice(1), clock = m => (9 + Math.floor(m / 60)) % 24 + ":" + String(m % 60).padStart(2, "0"), or = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " or " + L[L.length - 1];
  const choose = (rule, free, v) => { const S = FITS[v].filter(s => free[s].length); return !S.length ? null : rule === "smallest" ? S[0] : S.reduce((a, b) => free[b][0] < free[a][0] ? b : a); };
  const hours = m => Math.max(1, Math.ceil(m / 60)), long = m => m < 60 ? m + " minutes" : (Math.floor(m / 60) === 1 ? "1 hour" : Math.floor(m / 60) + " hours") + (m % 60 ? ` and ${m % 60} minutes` : "");
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const pick = (right, L) => { const o = [right, ...L.filter(x => x !== right)].slice(0, 3).sort((a, b) => a - b); return { opts: o, a: o.indexOf(right) }; };

  function press(s, key, add, inp) {
    const small = inp.rule === "smallest", hourly = inp.pay === "hourly"; s.gate = null; s.out = null; s.aim = null; s.no = null; s.fresh = null;
    if (key === "wait") { s.now += 40; add(null, s, !s.cars.length ? `40 minutes go by. It's ${clock(s.now)}, and nobody is parked, so nobody pays for it.` : hourly ? `40 minutes go by. It's ${clock(s.now)}, and everyone still parked will pay for that time when they leave.` : `40 minutes go by. It's ${clock(s.now)}. On this price rule, time costs nothing extra.`, `<code>now</code> is ${s.now} minutes. Nothing in the lot changes: a ticket stores only its start time, never how long.`); return; }
    if (key[0] === "v") {
      const id = +key.slice(1), t = s.cars.find(c => c.id === id);
      if (!t) { add(null, s, `No vehicle with ticket ${id} is parked here now. Press one that is still parked, or let a new one in.`, `Ticket ${id} isn't in <code>tickets</code>. Press a vehicle that is still parked.`); return; }
      const min = s.now - t.at, h = hours(min), fee = hourly ? h * RATE[t.size] : 3, L = fee === 3 ? [2, 5] : [hourly && h > 1 ? (h - 1) * RATE[t.size] : fee + 1, h * RATE[t.kind], fee + 3];
      const q = min % 60 && ask(s, "fee", { q: { e: `The ${t.kind} stood in a ${t.size} spot for ${long(min)}. ${hourly ? `That spot costs $${RATE[t.size]} for each started hour` : "The price is $3 a visit"}. How many dollars does it pay?`, c: `leave(${id}): size "${t.size}", ${min} minutes. ${hourly ? `RATE["${t.size}"] is ${RATE[t.size]}. ` : ""}What does self.price() return?` }, ...pick(fee, [...new Set(L)]), why: hourly ? { e: `A started hour counts as a full one: ${h} hour${h > 1 ? "s" : ""}, at $${RATE[t.size]} each. The spot sets the price, not the vehicle.`, c: `ceil(${min} / 60) is ${h}, and RATE["${t.size}"] is ${RATE[t.size]}. The rate belongs to the spot's size, not to the vehicle.` } : { e: "On this price rule the time and the spot don't matter: one visit is $3.", c: "weekend() ignores both arguments and returns 3." } });
      s.cars = s.cars.filter(c => c !== t); s.free[t.size] = s.free[t.size].concat(t.spot).sort((a, b) => a - b); s.out = { ...t, fee }; s.sum += fee; s.log.push({ k: "leave", v: t.kind, size: t.size, fee }); s.said.push(fee);
      add([23, 24, 25, 9], s, hourly ? `The ${t.kind} leaves after ${long(min)} and pays <b>$${fee}</b>: ${h} started hour${h > 1 ? "s" : ""} at $${RATE[t.size]}, the price of a ${t.size} spot. Spot ${t.spot} is free for the next one.` : `The ${t.kind} leaves and pays <b>$3</b>, however long it stayed. Spot ${t.spot} is free for the next one.`, `The ticket knows <code>("${t.size}", ${t.spot}, ${t.at})</code>. Spot ${t.spot} goes back to <code>free["${t.size}"]</code>, and <code>${inp.pay}("${t.size}", ${min})</code> returns ${fee}.`, q || null); return;
    }
    const v = key, size = choose(inp.rule, s.free, v), F = FITS[v].filter(z => s.free[z].length), all = F.flatMap(z => s.free[z]).sort((a, b) => a - b), any = KINDS.some(z => s.free[z].length); s.gate = v;
    if (!size) {
      const q = any ? ask(s, "full", { q: { e: `A truck arrives. Some spots are still free. Can it park?`, c: `park("truck") while other sizes are still free. What comes back?` }, opts: [{ e: "Yes, it takes the nearest free one", c: "A ticket for the nearest free spot" }, { e: "Yes, across two car spots", c: "A ticket for two car spots" }, { e: "No, it is turned away", c: "\"full\"" }], a: 2, why: { e: "The free spots are too small. The only kind it fits is taken.", c: "FITS[\"truck\"] holds only \"truck\", and free[\"truck\"] is empty." } }) : null;
      s.no = v; s.log.push({ k: "full", v, any }); s.said.push("full"); const thief = v === "truck" && s.cars.find(c => c.size === "truck" && c.kind !== "truck");
      const Q = any && v === "truck" ? q : null;
      add([16, 5, 6, 17], s, `The ${v} is turned away: ${any ? `the free spots are all too small for it` : "every spot is taken"}. ${thief ? thief.last ? `A ${thief.kind} had to take a big spot earlier, when nothing else was left for it.` : `A ${thief.kind} stands in a big spot, only because it was nearest.` : "It would have to come back later."}`, `No size in <code>FITS["${v}"]</code> has a free spot, so <code>${inp.rule}()</code> gives <code>None</code> and <code>park</code> says <code>"full"</code>.${thief ? ` A ${thief.kind} holds a truck spot.` : ""}`, Q); return;
    }
    const spot = s.free[size][0], own = size === v; let q = null;
    if (all.length > 1 && !s.asked.includes("which") && all[0] !== spot) q = ask(s, "which", { q: { e: `A ${v} is at the gate, and the rule is "smallest that fits". Which spot does it get?`, c: `Which spot does park("${v}") hand out?` }, ...pick(spot, all), why: { e: `Spot ${all[0]} is nearer, but a bigger vehicle may need it. So the nearest of the <b>smallest</b> kind wins.`, c: `FITS["${v}"] is tried in order, small to large. The first size with a free spot is "${size}".` } });
    else if (!small && !own && all.length > 1 && !s.asked.includes("which")) q = ask(s, "which", { q: { e: `A ${v} is at the gate, and the rule is "nearest that fits". Which spot does it get?`, c: `Which spot does park("${v}") hand out?` }, ...pick(spot, all), why: { e: `Spot ${spot} is closest to the gate and it fits. The rule doesn't ask who else might need it.`, c: `nearest() compares free[s][0] of every size that fits, and ${spot} is the lowest number.` } });
    else if (small && !own) q = ask(s, "over", { q: { e: `A ${v} comes, but no ${v} spot is free. What now?`, c: `park("${v}") while free["${v}"] is empty. What happens?` }, opts: [{ e: "It is turned away", c: "It returns \"full\"" }, { e: `It gets a ${size} spot`, c: `It takes a spot from free["${size}"]` }, { e: `It has to wait for a ${v} spot`, c: `It waits until free["${v}"] is filled` }], a: 1, why: { e: "A small vehicle fits in a bigger spot. The rule only moves up one size when it has to.", c: `The loop goes on to the next size in FITS["${v}"] that has a free spot.` } });
    s.aim = spot;
    add([16, 5, 6, 7, 17], s, small ? `A ${v} comes. ${own ? `The smallest kind that fits is a ${size} spot` : `No ${v === "bike" && size === "truck" ? "bike or car" : v} spot is free, so it may take a ${size} spot`}. ${s.free[size].length > 1 ? `Of those, spot ${spot} is nearest to the gate.` : `Only spot ${spot} is left of that kind.`}` : `A ${v} comes. Spot ${spot} is the nearest one that fits${own ? ". It happens to be the right size too." : `. It is a ${size} spot, bigger than a ${v} needs, but this rule doesn't care.`}`,
      small ? `<code>smallest()</code> tries ${FITS[v].slice(0, FITS[v].indexOf(size) + 1).map(z => `<code>"${z}"</code>`).join(", then ")} and stops at the first size with a free spot. The top of its heap is spot ${spot}.` : `<code>nearest()</code> looks at the first free spot of each size that fits (${or(F.map(z => s.free[z][0]).sort((a, b) => a - b))}) and takes the lowest number: ${spot}.`, q);
    const id = s.next++; s.free[size].shift(); s.cars.push({ id, kind: v, size, spot, at: s.now, last: F.length < 2 }); s.gate = null; s.aim = null; s.fresh = id; s.log.push({ k: "park", v, size }); s.said.push(`ticket ${id}, spot ${spot}`);
    add([18, 19, 20, 21], s, [`The guard crosses spot ${spot} off the list <b>before</b> the gate opens, so nobody else can get it. Ticket ${id} says where and since when: spot ${spot}, ${clock(s.now)}.`, `Ticket ${id} says spot ${spot}, ${clock(s.now)}. When the ${v} leaves, that paper is all the guard needs to work out the price.`, `Spot ${spot} is off the list, and ticket ${id} is written: since ${clock(s.now)}.`][Math.min(id, 3) - 1],
      [`<code>heappop</code> takes spot ${spot} out of <code>free["${size}"]</code> at once, so no later <code>park()</code> can get it. Ticket ${id} stores size, spot and start time.`, `<code>tickets[${id}]</code> is <code>("${size}", ${spot}, ${s.now})</code>. It holds everything <code>leave()</code> will need, so nothing has to be searched.`, `<code>heappop</code> gave spot ${spot}, and <code>tickets[${id}]</code> is <code>("${size}", ${spot}, ${s.now})</code>.`][Math.min(id, 3) - 1]);
  }
  const outOf = s => [s.said, s.free, s.cars.map(c => [c.id, c.size, c.spot, c.at])];
  PLAY({
    id: "lld.parking",
    name: { e: "Which parking spot do you get?", c: "A parking lot with two swappable rules" },
    aim: { e: "See how a guard finds the right spot for everyone, and why spot and price are two rules.", c: "Design a parking lot with two rules you can swap: which spot, and what price." },
    link: { e: "The car park, its spots and the tickets are the classes. Which spot and what price are two rules you can swap: that's Strategy. Finding and taking a spot is one single step.", c: "Lot keeps the free spots and the tickets. It is given choose and price as functions (Strategy), and park() finds and takes a spot in one step." },
    story: { e: "A small car park has a guard at the gate. A rule tells the guard which spot each vehicle gets.", c: "<code>Lot</code> hands out spots and tickets. Two functions it is given choose the spot and the price: the <b>Strategy</b> pattern." },
    task: { e: "Work out which spot each vehicle gets, and what it pays.", c: "Work out which spot park() hands out, and what leave() returns." },
    press: { e: "Press a parked vehicle to let it leave and pay.", c: "Press a parked vehicle to call leave() with its ticket." },
    watch: ({ pay }) => pay === "weekend" ? { e: "What each vehicle pays when it leaves. Does it matter how long it stood there?", c: "What <code>leave()</code> returns. Does it matter how long the vehicle stood there?" }
      : { e: "The spots that stay free. Does one of them always fit the next vehicle?", c: "The spots that stay free. Does one of them always fit the next vehicle?" },
    got: ({ rule, pay }) => pay === "weekend" ? { e: "At the weekend only the price rule is different. The guard, the spots and the tickets work as before. Which spot and what price are two rules of their own, so each can change alone.", c: "At the weekend only <code>price</code> is a different function. <code>park()</code>, <code>leave()</code> and the tickets work as before. <code>choose</code> and <code>price</code> are two rules of their own, so each can change alone." }
      : rule === "nearest" ? { e: "The nearest spot sounds fair, but then a bike can take the last one for trucks. Which spot and what price are two rules of their own: swap one, and the guard works as before.", c: "<code>nearest</code> takes the lowest number that fits, so a bike can take the last truck spot. <code>choose</code> and <code>price</code> are passed in, so you can swap a rule without a change to <code>Lot</code>." }
      : { e: "Each vehicle gets the smallest free spot that fits, so a bike never takes a big one while a small one is free. Which spot and what price are two rules of their own: swap one, and the guard works as before.", c: "<code>smallest</code> tries the sizes from small to large, so a bike never takes a big spot while a small one is free. <code>choose</code> and <code>price</code> are passed in, so you can swap a rule without a change to <code>Lot</code>." },
    quiz: { q: { e: "A wall has 1 big locker and 3 small ones. Each parcel goes into the nearest that fits. You bring 1 big and 3 small parcels. Which order always works?", c: "A <code>Lot</code> with 1 truck spot, 3 bike spots and <code>nearest</code> gets 1 truck and 3 bikes. In which order do all of them always fit?" },
      opts: [{ e: "The big one first", c: "The truck first" }, { e: "The small ones first", c: "The bikes first" }, { e: "Any order: there are four lockers", c: "Any order: there are four spots" }], a: 0,
      why: { e: "If a small parcel comes first and the big locker is the nearest, it goes in there. Then the big parcel has nowhere to go. With \"smallest that fits\", every order works.", c: "If a bike comes first and the truck spot has the lowest number, the bike takes it. Then the truck gets <code>\"full\"</code>. With <code>smallest</code>, every order works." } },
    start: { rule: "smallest", pay: "hourly", layout: LAYOUT, first: FIRST },
    inputs: [
      { k: "rule", n: { e: "Which spot?", c: "choose" }, t: "pick", opts: [["smallest", { e: "Smallest that fits", c: "smallest" }], ["nearest", { e: "Nearest that fits", c: "nearest" }]] },
      { k: "pay", n: { e: "Price", c: "price" }, t: "pick", opts: [["hourly", { e: "By the hour", c: "hourly" }], ["weekend", { e: "$3 a visit", c: "weekend" }]] },
      { k: "layout", n: { e: "Spots, nearest first", c: "spot sizes, 1 first" }, t: "list", max: 40 },
    ],
    fix(n, k) { if (k === "layout") n.layout = n.layout.map(x => String(x).toLowerCase()); return n; },
    check: n => !Array.isArray(n.layout) || n.layout.length < 3 || n.layout.length > 5 || !n.layout.every(x => KINDS.includes(x)) ? "Give 3 to 5 spots, each one: bike, car or truck." : n.layout.filter(x => x === "truck").length > 2 ? "At most two truck spots fit here. Make the others car or bike." : "",
    turn: { inp: { rule: "smallest", pay: "hourly", layout: ["truck", "bike", "bike", "car", "car"], first: ["car", "car", "car", "truck", "wait", "v1"] }, e: "Other spots, and three cars come before the truck. Which spot does each vehicle get?", c: "Other spots, and three cars come before the truck. What does each park() return?" },
    tries: [
      { n: { e: "Nearest spot wins", c: "The nearest rule" }, inp: { rule: "nearest", pay: "hourly", layout: LAYOUT, first: FIRST } },
      { n: { e: "No bike spots at all", c: "No bike spots" }, inp: { rule: "smallest", pay: "hourly", layout: ["car", "truck", "car"], first: ["bike", "bike", "bike", "car", "wait", "v3", "car"] } },
      { n: { e: "A weekend", c: "Weekend price" }, inp: { rule: "smallest", pay: "weekend", layout: LAYOUT, first: ["car", "bike", "wait", "wait", "wait", "v1", "v2"] } },
    ],
    random(r) { const n = k => Math.floor(r() * k), L = Array.from({ length: 3 + n(3) }, () => KINDS[n(3)]); let t = 0; const layout = L.map(x => x === "truck" && ++t > 2 ? "car" : x); return { rule: ["smallest", "nearest"][n(2)], pay: r() < .7 ? "hourly" : "weekend", layout, first: Array.from({ length: 5 }, () => KINDS[n(3)]).concat("wait", "v1") }; },
    hint: { e: "The buttons let a vehicle in. Press a parked vehicle to let it leave and pay.", c: "The buttons call <code>park()</code>. Press a parked vehicle to call <code>leave()</code> with its ticket." },
    code: ({ rule, pay }) => R`FITS = {"bike": ["bike", "car", "truck"],
        "car": ["car", "truck"], "truck": ["truck"]}
RATE = {"bike": 1, "car": 2, "truck": 5}     # per hour
` + (rule === "smallest" ? R`def smallest(free, vehicle):
    for size in FITS[vehicle]:
        if free[size]:
            return size` : R`def nearest(free, vehicle):
    sizes = [s for s in FITS[vehicle] if free[s]]
    if sizes:
        return min(sizes, key=lambda s: free[s][0])`) + "\n" + (pay === "hourly" ? R`def hourly(size, minutes):
    return max(1, ceil(minutes / 60)) * RATE[size]` : R`def weekend(size, minutes):
    return 3`) + R`

class Lot:
    def __init__(self, free, choose, price):
        self.free, self.tickets, self.ids = free, {}, count(1)
        self.choose, self.price = choose, price
    def park(self, vehicle, now):
        size = self.choose(self.free, vehicle)
        if size is None: return "full"
        spot = heappop(self.free[size])
        ticket = next(self.ids)
        self.tickets[ticket] = (size, spot, now)
        return f"ticket {ticket}, spot {spot}"
    def leave(self, ticket, now):
        size, spot, start = self.tickets.pop(ticket)
        heappush(self.free[size], spot)
        return self.price(size, now - start)`,
    run(inp, add) {
      const s = { now: 0, free: { bike: [], car: [], truck: [] }, cars: [], next: 1, sum: 0, gate: null, out: null, aim: null, no: null, fresh: null, log: [], said: [], asked: [] };
      inp.layout.forEach((k, i) => s.free[k].push(i + 1));
      add([13, 14], s, `It's 9:00 and the car park is empty. The guard keeps one list of free spots for each size, so finding one never means walking around.`, `<code>free</code> has one heap of spot numbers per size, lowest (nearest) first. <code>choose</code> is <code>${inp.rule}</code> and <code>price</code> is <code>${inp.pay}</code>.`);
      for (const k of inp.first) press(s, k, add, inp);
      s.gate = s.out = s.aim = s.no = null;
      add(null, s, inp.rule === "smallest" ? "Nobody got a bigger spot while a smaller one that fits was free. Which spot and what price are two rules, and the guard only follows them. With other rules, the guard's work stays the same." : "Everyone got the nearest spot that fits, even if it was much too big. So the only truck spot can be gone before a truck comes.", `<code>choose</code> picked every spot, and <code>price</code> worked out every fee. Pass in another function for one of them, and <code>Lot</code> itself stays the same.`);
      return outOf(s);
    },
    act(s, key, add, inp, o) {
      let E = o && o.skipped ? "What was still going on is finished first. " : "";
      press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; }, inp);
    },
    acts: (s, { code }) => [...KINDS.map(k => ({ k, n: { e: cap(k), c: `park("${k}")` }, ic: code ? "" : "plus" })), { k: "wait", more: true, n: { e: "40 min later", c: "now += 40" }, ic: code ? "" : "clock" }],
    draw(s, { inp, code }) {
      const slim = inp.layout.length > 4 && inp.layout.filter(k => k === "truck").length > 1 ? 14 : 0, W = { bike: 52, car: 62, truck: 92 - slim }, V = { bike: 46, car: 54, truck: 80 - slim }, tot = inp.layout.reduce((a, k) => a + W[k] + 3, -3); let x = (360 - tot) / 2;
      const SY = code ? 26 : 30, GY = code ? 106 : 136, art = p => code ? {} : { pic: p, pw: 46 }, at = inp.layout.map(k => { const c = x + W[k] / 2; x += W[k] + 3; return c; }), tried = s.gate || s.no;
      const spots = inp.layout.map((k, i) => { const c = s.cars.find(q => q.spot === i + 1), free = !c; if (c && !code) return null; return { k: "s" + (i + 1), x: at[i], y: SY, v: free ? "free" : "", sub: !free ? "" : code ? `${i + 1} ${k}` : `${k} ${i + 1}`, box: true, bw: W[k], cls: s.aim === i + 1 ? "on" : free && tried && !FITS[tried].includes(k) ? "dim" : free ? "wait" : "dim" }; });
      const cars = !code ? s.cars.map(c => ({ k: "c" + c.id, x: at[c.spot - 1], y: SY, v: c.kind, sub: c.size === c.kind ? `spot ${c.spot}` : `${c.size} spot ${c.spot}`, pic: c.kind, pw: 46, cls: s.fresh === c.id ? "ok" : "seen", tap: "v" + c.id, lbl: `${cap(c.kind)} with ticket ${c.id} leaves` })) : s.cars.map(c => ({ k: "c" + c.id, x: at[c.spot - 1], y: 26, v: `${c.kind} ${c.id}`, sub: `${c.spot} ${c.size}`, box: true, bw: V[c.kind], cls: s.fresh === c.id ? "ok" : "seen", tap: "v" + c.id, lbl: `${cap(c.kind)} with ticket ${c.id} leaves` }));
      const gk = s.gate && s.aim ? "c" + s.next : "gate", gate = { k: gk, x: 50, y: GY, v: s.gate || (code ? "park" : s.no || "gate"), box: true, bw: 74, ...art(s.gate || s.no || "gate"), sub: s.no ? "turned away" : s.gate ? "arriving" : "", cls: s.no ? "bad" : s.gate ? "on" : "" };
      const exit = s.out ? { k: "c" + s.out.id, x: 306, y: GY, v: code ? `${s.out.kind} ${s.out.id}` : s.out.kind, box: true, bw: 80, ...art(s.out.kind), sub: code ? "returns " + s.out.fee : "pays $" + s.out.fee, cls: "ok" } : { k: "exit", x: 306, y: GY, v: code ? "leave" : "exit", box: true, bw: 74, ...art("signpost") };
      const E = s.gate && s.aim ? [{ a: gk, b: "aim", dir: true, cls: "on" }] : s.out ? [{ a: "aim", b: "c" + s.out.id, dir: true, cls: "ok" }] : [];
      const to = s.gate ? s.aim : s.out && s.out.spot, aim = to ? [{ k: "aim", x: at[to - 1], y: code ? 66 : 92, v: "", r: .1 }] : [];
      return [
        { t: "graph", h: code ? 142 : 192, mw: 520, can: "Press a parked vehicle to let it leave", cap: code ? "spots (number and size)" : "Spots by size and number. 1 is nearest to the gate", alt: "Parking spots in a row, with the gate and the exit below", nodes: [...spots.filter(Boolean), ...cars, gate, exit, ...aim], edges: E },
        { t: "vars", k: "rule", items: [[code ? "choose" : "Rule", code ? inp.rule : cap(inp.rule) + " that fits"], [code ? "now" : "Time", code ? s.now : clock(s.now)]] },
        { t: "vars", k: "free", more: true, cap: code ? "free" : "The guard's lists of free spots", items: KINDS.map(k => [code ? `"${k}"` : cap(k) + " spots", code ? `[${s.free[k].join(", ")}]` : s.free[k].join(", ") || "none", s.aim && s.free[k][0] === s.aim ? "on" : ""]) },
        { t: "list", k: "tickets", more: true, kind: "plain", half: true, cap: code ? "tickets: size, spot, start" : "Tickets handed out", items: s.cars.map(c => ({ v: c.id, k: "t" + c.id, sub: code ? `${c.size}, ${c.spot}, ${c.at}` : `spot ${c.spot}, ${clock(c.at)}`, cls: s.fresh === c.id ? "on" : "" })), empty: code ? "{}" : "none" },
        { t: "vars", k: "sum", more: true, half: true, items: [[code ? "price" : "Price", code ? inp.pay : inp.pay === "hourly" ? "by the hour" : "$3 a visit"], [code ? "fees so far" : "Earned", code ? s.sum : "$" + s.sum]] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "With the rule \"Smallest that fits\", make a bike pay the price of a truck spot", c: "With choose = smallest, make leave() charge a bike at RATE[\"truck\"]" }, hint: { e: "A bike gets a big spot only if nothing smaller is free. Which spots must be taken first?", c: "smallest() tries \"truck\" last. Which lists in free must be empty first?" }, how: { e: "It lets the truck leave and fills the last two car spots. Now only the truck spot is left for the bike. The spot sets the price, so the bike pays $5.", c: "It frees the truck spot and fills both car spots. Then park(\"bike\") gets size \"truck\", and leave() charges by that size: 1 * 5." },
        ok: x => { const e = x.s.log[x.s.log.length - 1]; return x.end && x.inp.rule === "smallest" && x.inp.pay === "hourly" && x.inp.layout.includes("bike") && x.acts.length > 0 && !!e && e.k === "leave" && e.v === "bike" && e.size === "truck"; }, by: { acts: ["v4", "car", "car", "bike", "v7"] } },
      { n: { e: "Let a car pay exactly $6", c: "Make leave() return exactly 6 for a car" }, hint: { e: "A car spot costs $2 for each started hour. How many started hours make $6?", c: "RATE[\"car\"] is 2, and started hours are rounded up. How many hours make 6?" }, how: { e: "It lets 80 more minutes go by. The car came at 9:00, and now it's 11:40. That's 3 started hours, and 3 × $2 = $6.", c: "It adds 80 minutes, so the car has been there for 160. ceil(160 / 60) is 3, and 3 * 2 is 6." },
        ok: x => { const e = x.s.log[x.s.log.length - 1]; return !!e && e.k === "leave" && e.v === "car" && e.fee === 6; }, by: { acts: ["wait", "wait", "v3"] } },
      { n: { e: "Use \"Nearest that fits\". A truck is turned away: now make room for a truck", c: "With choose = nearest, get \"full\" for a truck, then a ticket for one" }, hint: { e: "There's only one truck spot. Who is standing in it?", c: "free[\"truck\"] is empty. Which ticket holds that spot?" }, how: { e: "It lets the bike in spot 1 leave. That's the only truck spot, and the bike got it because it was nearest. Now the truck can have it.", c: "It calls leave(1). The bike held spot 1, the only truck spot, because nearest() picks the lowest number. Now park(\"truck\") finds it free." },
        ok: x => { const L = x.s.log, i = L.findIndex(e => e.k === "full" && e.v === "truck"); return x.inp.rule === "nearest" && i >= 0 && L.slice(i).some(e => e.k === "park" && e.v === "truck"); }, by: { inp: { rule: "nearest", pay: "hourly", layout: LAYOUT, first: FIRST }, acts: ["v1", "truck"] } },
    ],
    think: ["Find the <b>things</b> first: lot, spot, vehicle, ticket. Then give each one a single job.", "Ask which rules will change for business reasons, such as prices. Keep each of those in its own function or class.", "When you hand out something scarce, ask who else may need it. The nearest or biggest isn't always the kind choice.", "Finding a spot and taking it must be <b>one step</b>. With two gates, that takes a lock. Without one, two cars can get the same spot."],
    life: ["A restaurant seats two guests at a small table and keeps the big one for a group.", "Hotels, cinemas and parcel lockers all do this: find something free that fits, take it off the list, give a code or a ticket.", "Computers hand out memory in a similar way: many programs keep lists of free blocks, one for each size."],
    map: [["The guard and the car park", "The class <code>Lot</code>"], ["The lists of free spots, one per size", "<code>self.free</code>: a heap per size"], ["The paper ticket", "<code>self.tickets[ticket]</code>"], ["The rule for who gets which spot", "The function <code>choose</code> (Strategy)"], ["The price board at the exit", "The function <code>price</code> (Strategy)"], ["\"Sorry, we're full for you\"", "<code>choose()</code> returns <code>None</code>"]],
    limit: "This car park has one floor and one gate, and the prices are made up. A real one often has several floors and several gates. Then two cars can come at the same moment, so <code>park()</code> needs a lock around finding and taking a spot.",
    pre: "from heapq import heappush, heappop\nfrom itertools import count\nfrom math import ceil",
    py(inp, acts) {
      let now = 0; const free = {}; for (const k of KINDS) free[k] = inp.layout.map((x, i) => x === k ? i + 1 : 0).filter(Boolean);
      const L = [...inp.first, ...acts].map(k => k === "wait" ? (now += 40, "") : k[0] === "v" ? `if ${k.slice(1)} in lot.tickets: log.append(lot.leave(${k.slice(1)}, ${now}))` : `log.append(lot.park("${k}", ${now}))`).filter(Boolean);
      return `lot = Lot(${JSON.stringify(free)}, ${inp.rule}, ${inp.pay})\nlog = []\n${L.join("\n")}\nRESULT = [log, {k: sorted(v) for k, v in lot.free.items()}, [[t, *v] for t, v in sorted(lot.tickets.items())]]`;
    },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== lld.library ====
// A small library: two copies of one title, one of another. A waiting list belongs to the title, and a returned copy belongs to whoever waits first.
(() => {
  const WHO = ["Ana", "Ben", "Cy", "Dee"], COPIES = { D1: "Dune", D2: "Dune", E1: "Emma" }, NAME = { D1: "Dune, copy 1", D2: "Dune, copy 2", E1: "Emma" }, TITLES = ["Dune", "Emma"];
  const FIRST = ["b:Dune:Ana", "b:Dune:Ben", "b:Dune:Cy", "w:20", "r:D1", "b:Dune:Dee", "b:Dune:Cy"];
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], usd = v => "$" + v.toFixed(2), days = n => n + (n === 1 ? " day" : " days"), py = L => "[" + L.map(x => `"${x}"`).join(", ") + "]";
  const FACE = { Ana: "woman", Ben: "man", Cy: "person", Dee: "child" }, nth = n => ["1st", "2nd", "3rd", "4th"][n - 1];
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };

  function press(s, key, add, inp) {
    const [op, x, by] = key.split(":"), hold = inp.rule === "hold"; s.hot = null;
    if (op === "w") { s.day += +x; const late = Object.entries(s.loans).filter(([, l]) => l.due < s.day); add(null, s, `${x} days go by. ${late.length ? `${and([...new Set(late.map(([, l]) => l.who))])} should have brought a book back by now.` : "Nobody is late yet."}`, `<code>today</code> is ${s.day}. ${late.length ? "Past the due date: " + and(late.map(([b]) => `<code>${b}</code>`)) + "." : "No due date has passed."} Nothing is stored for this: <code>checkin</code> compares the dates later.`); return; }
    if (op === "m") { s.desk = x; const n = Object.values(s.loans).filter(l => l.who === x).length, q = TITLES.filter(t => s.holds[t].includes(x)); add(null, s, `${x} steps up to the desk.${n ? ` They have ${n === 1 ? "one book" : n + " books"} at home${q.length ? ` and are waiting for ${and(q)}` : ""}.` : q.length ? ` They are waiting for ${and(q)}.` : ""} Now they can ask for a title.`, `The next <code>checkout()</code> is for <code>"${x}"</code>.${q.length ? ` ${x} is in <code>holds</code> for ${and(q)}.` : ""}`); return; }
    if (op === "r") {
      const l = s.loans[x], title = COPIES[x];
      if (!l) { s.hot = x; const k = keptFor(s, inp, x); add(null, s, k ? `That copy waits on a separate shelf with ${k}'s name on it. When ${k} comes to the desk and asks for ${title}, it goes home with them.` : `${NAME[x]} is on the shelf. Choose a person, then press a button to lend it.`, `<code>${x}</code> is in <code>available["${title}"]</code>, so there is no loan to end.${k ? ` It's promised to ${k}, who waits in <code>holds</code>.` : ""}`); return; }
      const late = Math.max(0, s.day - l.due), fine = late * .5, q = s.holds[title]; delete s.loans[x]; s.free[title].push(x); s.fines += fine; s.hot = x;
      const ready = q.slice(0, s.free[title].length); s.log.push({ k: "back", who: l.who, title, fine }); s.said.push([fine, ready]);
      const Q = late && ask(s, "fine", { q: { e: `A loan is ${days(inp.days)}, and each late day costs 50 cents. ${l.who} had the book for ${days(s.day - l.due + inp.days)}. What is the fine?`, c: `today is ${s.day}, due is ${l.due}, FINE_PER_DAY is 0.5. Which fine does checkin("${x}") return?` }, opts: [(late + inp.days) / 2, late === inp.days ? late + inp.days : late, fine].map(v => ({ e: usd(v), c: v.toFixed(1) })), a: 2, why: { e: `Only the days after the due date count: ${days(late)}, at 50 cents.`, c: `max(0, ${s.day} - ${l.due}) * 0.5 is ${fine.toFixed(1)}. The due date was fixed when the loan was made.` } }) || null, Who = hold && !late && q.length > 1 && s.free[title].length === 1 ? ask(s, "who", { q: { e: `${l.who} brings ${NAME[x]} back. ${q[0]} went on the list first, then ${q[1]}. Who is this copy for?`, c: `checkin("${x}") runs, and holds["${title}"] is ${py(q)}. Who is in ready?` }, opts: [{ e: `${q[0]}, first on the list`, c: `Only ${q[0]}` }, { e: `${q[1]}, last on the list`, c: `Only ${q[1]}` }, { e: "Whoever asks first now", c: "Nobody: the first to call gets it" }], a: 0, why: { e: `${q[0]} has waited longest. It doesn't matter which of the copies came back.`, c: `One copy is free, so ready holds one name: the first in the queue, ${q[0]}.` } }) : null;
      add([22, 23, 24, 25, 26], s, `${l.who} brings the book back ${late ? `${days(late)} late and pays <b>${usd(fine)}</b>, 50 cents a day` : "in time and pays nothing"}. ${!q.length ? "Nobody waits for it, so it goes on the shelf." : hold && q.length < s.free[title].length ? "Everyone on the list has a copy waiting already, so this one goes on the shelf." : hold ? `${ready[ready.length - 1]} is waiting, so the copy is <b>kept</b> under that name.` : `${q[0]} is waiting and gets a message, but the copy goes on the <b>open shelf</b>.`}`,
        `The loan is gone, <code>${x}</code> is in <code>available</code>, and the fine is <code>${fine.toFixed(1)}</code>. ${!q.length ? "The queue is empty, so nobody is told." : `<code>ready</code> is <code>${py(ready)}</code>. ${hold ? "checkout() will respect that order." : "It's only a message: checkout() never looks at it."}`}`, Q || Who); return;
    }
    const who = by || s.desk, title = x, free = s.free[title], q = s.holds[title]; s.desk = who; const has = Object.values(s.loans).filter(l => l.who === who).length;
    if (Object.entries(s.loans).some(([b, l]) => l.who === who && COPIES[b] === title)) { add(null, s, `${who} already has ${title} at home. One copy of the same book is enough, so ask for the other title or choose someone else.`, `${who} already has a loan for "${title}", so the page doesn't call <code>checkout()</code>. Choose another member or title.`); return; }
    if (has >= inp.max) { s.log.push({ k: "limit", who, title }); s.said.push("limit reached"); add([10, 11], s, `${who} already has ${has === 1 ? "one book" : has + " books"}, and that's all one person may take. This rule is checked in one place, before anything else.`, `<code>has</code> is ${has} and <code>MAX_LOANS</code> is ${inp.max}, so <code>checkout</code> stops here. The queue isn't touched.`); return; }
    const was = q.indexOf(who), ahead = hold ? was < 0 ? q.length : was : 0, stands = free.length > 0;
    if (ahead >= free.length) {
      const names = q.slice(0, ahead).filter(n => n !== who), Q = !stands && !q.length && title === "Dune" ? ask(s, "title", { q: { e: `${who} wants Dune, but ${s.loans.D1.who} has copy 1 and ${s.loans.D2.who} has copy 2. Which one should ${who} wait for?`, c: `Both copies of "Dune" are out. What does ${who} get in line for?` }, opts: [{ e: "Copy 1, it was borrowed first", c: "Copy D1" }, { e: "Whichever comes back first", c: "The title \"Dune\"" }, { e: "Both, in two lists", c: "D1 and D2, twice" }], a: 1, why: { e: "The words inside are the same. Waiting for one certain copy could take much longer.", c: "Copies of one title are interchangeable for a reader. So holds has one queue per title, not per barcode." } }) : stands && hold && was < 0 ? ask(s, "grab", { q: { e: `${who} sees a copy of ${title} behind the desk and wants it. What happens?`, c: `free has ${free.length === 1 ? "1 copy" : "2 copies"}, queue is ${py(q)}. What does checkout("${who}", "${title}") do?` }, opts: [{ e: `${who} gets it: it's there`, c: `Issues ${free[0]}` }, { e: `${who} has to line up`, c: `Puts ${who} in the queue` }, { e: `${who} is sent away`, c: "Returns \"limit reached\"" }], a: 1, why: { e: `It's already promised to ${names[0] || q[0]}. A free copy isn't free for everyone.`, c: `ahead is ${ahead}, but len(free) is only ${free.length}: what is there is spoken for.` } }) : null;
      if (was < 0) q.push(who); const place = q.indexOf(who) + 1; s.log.push({ k: "wait", who, title }); s.said.push("waiting, place " + place);
      add([10, 11, 12, 13, 14, 15, 16], s, was >= 0 ? `${who} is on the list already, in place ${place}, and asking again doesn't change that. ${!stands ? "No copy is back yet." : free.length > 1 ? "The free copies belong to people further up." : "The free copy belongs to someone further up."}` : stands ? `${free.length > 1 ? "Both copies are there, but they're" : "A copy is there, but it's"} promised to ${and(names.slice(0, free.length))}. So ${who} goes on the list, in place ${place}.` : `${title === "Dune" ? "Both copies are" : "The only copy is"} out. ${who} goes on the list for the <b>title</b>, in place ${place}${title === "Dune" ? ": any copy will do" : ""}.`,
        `<code>ahead</code> is ${ahead} and <code>len(free)</code> is ${free.length}, so there is ${stands ? "no copy left after those who came first" : "nothing to give out"}. ${was >= 0 ? `${who} keeps place ${place}.` : `${who} joins <code>holds["${title}"]</code>, place ${place}.`}`, Q); return;
    }
    const over = hold ? [] : was < 0 ? q.slice() : q.slice(0, was), Q = over.length ? ask(s, "grab", { q: { e: `${over[0]} has waited for ${title}, but ${who} reaches the shelf first. Who gets the book?`, c: `queue is ${py(q)} and ${free.length === 1 ? "one copy is" : "two copies are"} free. What does checkout("${who}", "${title}") return?` }, opts: [{ e: `${over[0]}, who waited longest`, c: `"waiting, place ${q.length + 1}"` }, { e: "Nobody, until they agree", c: "\"limit reached\"" }, { e: `${who}, who is here now`, c: `"issued ${free[0]}"` }], a: 2, why: { e: "With this rule nobody looks at the list when a book is lent. It might as well not exist.", c: "ahead is always 0 here, so any free copy goes to whoever calls first." } }) : null;
    if (was >= 0) q.splice(was, 1); const bc = free.splice(ahead, 1)[0], twin = Object.keys(s.loans).some(b => COPIES[b] === title); s.loans[bc] = { who, due: s.day + inp.days }; s.hot = bc; s.log.push({ k: "issue", who, title, over: over.length > 0, waited: was >= 0 }); s.said.push("issued " + bc);
    add([10, 11, 12, 13, 14, 17, 18, 19, 20], s, over.length ? `${who} takes it straight from the shelf. ${over[0]} was first on the list and <b>still waits</b>: nobody checked.` : was >= 0 ? `${hold ? `The copy was kept for ${who}, who now takes it home` : `Nobody took it first, so ${who} takes it home`} and leaves the list. It's due back on day ${s.day + inp.days}.` : `${who} takes ${title === "Dune" ? NAME[bc].slice(6) : "the copy"} of ${title} home until day ${s.day + inp.days}. ${s.log.filter(e => e.k === "issue").length === 1 ? "The library writes down who has <b>which copy</b>, not just the title." : twin ? "Two people have the same title now, each with their own copy and their own date." : ""}`.trim(),
      over.length ? `<code>ahead</code> is always 0 in this version, so <code>${bc}</code> goes to ${who}. <code>holds</code> still lists ${and(q)}.` : `<code>ahead</code> is ${ahead} and ${free.length ? "2 copies are" : "1 copy is"} free, so <code>${bc}</code> goes out. <code>loans["${bc}"]</code> is <code>("${who}", ${s.day + inp.days})</code>${was >= 0 ? `, and ${who} leaves the queue` : ""}.`, Q);
  }
  const keptFor = (s, inp, bc) => inp.rule === "hold" && s.holds[COPIES[bc]][s.free[COPIES[bc]].indexOf(bc)] || "";
  const outOf = s => [s.said, s.free, s.holds, Object.fromEntries(Object.entries(s.loans).map(([b, l]) => [b, [l.who, l.due]]))];
  PLAY({
    id: "lld.library",
    name: { e: "Who gets the book that just came back?", c: "Titles, copies, loans and a queue" },
    aim: { e: "See why you borrow one certain copy, but wait for the story.", c: "See why a loan belongs to one copy, while the queue belongs to the title." },
    link: { e: "The story is the title, each book on the shelf is a copy. A loan ties one copy to one person and one date. The waiting list is a queue, and it belongs to the title.", c: "Title and copy are two things: loans are kept per barcode, holds per title. checkout() counts who is ahead in the queue before it gives out a copy." },
    story: { e: "A small library has two copies of Dune and one of Emma. Four people want to read them.", c: "A <b>title</b> is not a <b>copy</b>. A loan belongs to one copy (its barcode), but people wait in one queue per title." },
    task: { e: "Find out who gets each book that comes back, and why.", c: "Find out who gets each copy that comes back, and why." },
    press: { e: "Press a person to bring them to the desk. Press the arrow next to a lent book to bring it back.", c: "Press a member to choose who calls checkout(). Press the arrow of a copy to call checkin()." },
    watch: { e: "What it says next to a book that has just come back. Can anybody take it now?", c: "The <code>state</code> of a copy that has just come back. Can any member get it now?" },
    got: ({ rule }) => rule === "hold" ? { e: "You borrow one certain copy, but you wait for the story: any copy will do. So each copy has its own date, and each story has its own list. A copy that comes back is kept for whoever has waited longest.", c: "A loan belongs to one barcode, a place in the queue belongs to a title. <code>checkout()</code> compares <code>ahead</code> with the number of free copies, so a copy that is back is kept for whoever has waited longest." }
      : { e: "You borrow one certain copy, but you wait for the story: any copy will do. A waiting list only helps if somebody looks at it before a book is lent. Here nobody does, so the quickest person gets it.", c: "A loan belongs to one barcode, a place in the queue belongs to a title. But here <code>ahead</code> is always 0: <code>checkout()</code> never looks at the queue, so a free copy goes to whoever calls first." },
    quiz: { q: { e: "Returned books are kept for the list. One person is waiting, and two copies come back. Then somebody else asks for that book. What happens?", c: "<code>checkout()</code> checks the queue. One member waits for a title, and two of its copies are free. Now another member asks for it. What do they get?" },
      opts: [{ e: "They go on the list, in place 2", c: "Place 2 in the queue" }, { e: "They get the second copy", c: "The second copy" }, { e: "They must wait for the first person", c: "Nothing until the first one has called" }], a: 1,
      why: { e: "Only one person is waiting, so only one copy is promised. The other one is free for everybody, and nobody has to line up for it.", c: "Only one member waits, so only one copy is promised. <code>ahead</code> is 1 and 2 copies are free, so the other one can go out." } },
    start: { rule: "hold", max: 2, days: 14, first: FIRST },
    inputs: [
      { k: "rule", n: { e: "A returned book", c: "checkout looks at" }, t: "pick", opts: [["hold", { e: "Is kept for the list", c: "the queue" }], ["shelf", { e: "Goes on the shelf", c: "free copies only" }]] },
      { k: "days", n: { e: "Days per loan", c: "LOAN_DAYS" }, t: "num", min: 1, max: 30 },
      { k: "max", n: { e: "Books per person", c: "MAX_LOANS" }, t: "pick", num: true, opts: [[1, "1"], [2, "2"]] },
    ],
    check: n => Number.isInteger(n.days) && n.days >= 1 && n.days <= 30 ? "" : "Give a whole number of days, from 1 to 30.",
    turn: { inp: { rule: "hold", max: 2, days: 14, first: ["b:Dune:Dee", "b:Dune:Cy", "b:Dune:Ana", "b:Dune:Ben", "w:10", "r:D2", "w:7", "r:D1", "b:Dune:Ana"] }, e: "Now Dee and Cy have the two copies, and two people wait. Who gets the first one that comes back?", c: "Now Dee and Cy have both copies, and two members wait. Who gets the first one that comes back?" },
    tries: [
      { n: { e: "Nobody checks the list", c: "Ignore the queue" }, inp: { rule: "shelf", max: 2, days: 14, first: FIRST } },
      { n: { e: "One book each", c: "MAX_LOANS = 1" }, inp: { rule: "hold", max: 1, days: 14, first: ["b:Dune:Ana", "b:Emma:Ben", "b:Emma:Ana", "r:D1", "b:Emma:Ana", "r:E1", "b:Emma:Ana"] } },
      { n: { e: "Three want one book", c: "A queue of two" }, inp: { rule: "hold", max: 2, days: 7, first: ["b:Emma:Dee", "b:Emma:Ana", "b:Emma:Ben", "w:10", "r:E1", "b:Emma:Ben", "b:Emma:Ana"] } },
    ],
    random(r) { const n = k => Math.floor(r() * k), b = () => `b:${r() < .6 ? "Dune" : "Emma"}:${WHO[n(4)]}`; return { rule: r() < .6 ? "hold" : "shelf", max: 1 + n(2), days: 5 + n(15), first: [b(), b(), b(), b(), "w:" + (5 + n(20)), "r:" + ["D1", "D2", "E1"][n(3)], b(), b()] }; },
    hint: { e: "Press a person to bring them to the desk, then a button to ask for a title. Press the arrow next to a book that is out to bring it back.", c: "Press a member to choose who calls <code>checkout()</code>. Press the arrow of a copy that is out to call <code>checkin()</code>." },
    code: ({ rule, max, days }) => R`class Library:
    MAX_LOANS, LOAN_DAYS, FINE_PER_DAY = ` + `${max}, ${days}, 0.5` + R`
    def __init__(self, copies):
        self.copies = copies             # barcode -> title
        self.available, self.holds, self.loans = {}, {}, {}
        for bc, title in copies.items():
            self.available.setdefault(title, []).append(bc)
            self.holds[title] = deque()
    def checkout(self, member, title, today):
        has = sum(m == member for m, _ in self.loans.values())
        if has >= self.MAX_LOANS: return "limit reached"
        free, queue = self.available[title], self.holds[title]
` + (rule === "hold" ? "        ahead = (list(queue) + [member]).index(member)" : "        ahead = 0                # nobody looks at the queue") + R`
        if ahead >= len(free):
            if member not in queue: queue.append(member)
            return f"waiting, place {queue.index(member) + 1}"
        if member in queue: queue.remove(member)
        bc = free.pop(ahead)          # skip the promised ones
        self.loans[bc] = (member, today + self.LOAN_DAYS)
        return f"issued {bc}"
    def checkin(self, bc, today):
        title, (_, due) = self.copies[bc], self.loans.pop(bc)
        free = self.available[title]
        free.append(bc)
        ready = list(self.holds[title])[:len(free)]
        return max(0, today - due) * self.FINE_PER_DAY, ready`,
    run(inp, add) {
      const s = { day: 0, desk: "Ana", free: { Dune: ["D1", "D2"], Emma: ["E1"] }, holds: { Dune: [], Emma: [] }, loans: {}, fines: 0, hot: null, log: [], said: [], asked: [] };
      add([4, 5, 6, 7, 8], s, "It's day 0 and all three books are in. Two of them are the same story, so the library writes a number into each copy to tell them apart.", "Three barcodes, two titles. <code>available</code> and <code>holds</code> are kept per title, <code>loans</code> per barcode.");
      for (const k of inp.first) press(s, k, add, inp);
      s.hot = null;
      add(null, s, inp.rule === "hold" ? "Each copy has its own reader and its own date, but the list belongs to the story. So a copy that comes back is kept for whoever has waited longest." : "With this rule, nobody looks at the list when a book is lent. So the quickest person gets it, and not the one who has waited longest.",
        inp.rule === "hold" ? "<code>loans</code> has one entry per copy, and <code>holds</code> has one queue per title. So a copy that comes back is promised to the first in the queue." : "<code>ahead</code> is always 0 in this version. So a free copy goes to whoever calls <code>checkout()</code> first, and the queue means nothing.");
      return outOf(s);
    },
    act(s, key, add, inp, o) {
      let E = o && o.skipped ? "The example was played to its end first. " : "";
      press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; }, inp);
    },
    acts: (s, { code }) => [...TITLES.map(t => ({ k: "b:" + t, n: { e: "Ask for " + t, c: `checkout ${t}` } })), { k: "w:10", n: { e: "10 days later", c: "today += 10" }, ic: code ? "" : "clock" }],
    draw(s, { inp, code }) {
      const n = w => Object.values(s.loans).filter(l => l.who === w).length, q = w => TITLES.some(t => s.holds[t].includes(w)), line = w => { const T = TITLES.filter(t => s.holds[t].includes(w)); return T.length > 1 ? "waits for both" : `${nth(s.holds[T[0]].indexOf(w) + 1)} for ${T[0]}`; };
      return [
        { t: "cells", can: code ? "Press a member to choose who calls" : "Press a person to bring them to the desk", cap: code ? "members" : "The readers", items: WHO.map(w => ({ k: w, v: w, pic: code ? undefined : FACE[w], sub: w === s.desk ? (code ? "calls" : "at the desk") : q(w) ? line(w) : n(w) ? (code ? `has ${n(w)}` : n(w) + (n(w) === 1 ? " book" : " books")) : code ? "has 0" : "no book", cls: w === s.desk ? "on" : q(w) ? "wait" : "", tap: "m:" + w, lbl: `${w} comes to the desk` })) },
        { t: "table", can: code ? "Press an arrow to call checkin()" : "Press an arrow to bring a book back", cap: code ? `copies (today is ${s.day})` : `The books on day ${s.day}`, cols: code ? ["bc", "title", "state"] : ["Book", "Where is it?"], rows: Object.keys(COPIES).map(b => { const l = s.loans[b], k = l ? "" : keptFor(s, inp, b), late = l && s.day > l.due; const st = l ? code ? late ? `${l.who}, late (${l.due})` : `${l.who}, due ${l.due}` : `${l.who}, ${late ? days(s.day - l.due) + " late" : "until day " + l.due}` : k ? (code ? `held for ${k}` : `kept for ${k}`) : code ? "available" : "on the shelf"; return { k: b, pic: code ? undefined : "book", cells: code ? [b, COPIES[b], st] : [NAME[b], st], cls: s.hot === b ? "on" : late ? "bad" : k ? "wait" : "", ...(l ? { ic: "back", tap: "r:" + b, lbl: `${l.who} brings back ${NAME[b]}` } : {}) }; }) },
        { t: "buckets", more: true, cap: code ? "holds: one queue per title" : "Waiting lists, first in line on top", cols: TITLES.map(t => ({ n: code ? `"${t}"` : t, items: s.holds[t].map((v, i) => ({ v: `${i + 1}. ${v}`, k: t + v, cls: v === s.desk ? "on" : "" })) })) },
        { t: "vars", more: true, items: [[code ? "today" : "Day", s.day], [code ? "fines so far" : "Fines paid", code ? s.fines.toFixed(1) : usd(s.fines)]] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Books are kept for the list: let two people wait for Emma, then both get it, in the right order", c: "With the queue checked, get two members through holds[\"Emma\"] in queue order" }, hint: { e: "There's only one copy of Emma. What has to happen between the first reader and the next?", c: "There's only one copy, E1. What has to be called between two readers?" }, how: { e: "It lends Emma to Ana, and then Ben and Dee go on the list. Each time the book comes back, it's kept for the first on the list: Ben, then Dee.", c: "Ana gets E1, then Ben and Dee join holds[\"Emma\"]. After each checkin(), only the first in the queue has ahead = 0: Ben, then Dee." },
        ok: x => { if (x.inp.rule !== "hold") return false; const got = x.s.log.filter(e => e.k === "issue" && e.title === "Emma" && e.waited), at = x.s.log.reduce((m, e, i) => e.k === "wait" && e.title === "Emma" ? m.concat(i) : m, []); return got.length >= 2 && at.length >= 2 && x.acts.length > 1 && new Set(got.map(e => e.who)).size >= 2; }, by: { acts: ["m:Ana", "b:Emma", "m:Ben", "b:Emma", "m:Dee", "b:Emma", "r:E1", "m:Ben", "b:Emma", "r:E1", "m:Dee", "b:Emma"] } },
      { n: { e: "With loans of 14 days, make someone pay a fine of exactly $8.00", c: "With LOAN_DAYS = 14, make checkin() return a fine of exactly 8.0" }, hint: { e: "How many late days make $8.00? Look for a book that's late already.", c: "How many late days make 8.0? Look for a loan that's past its due date." }, how: { e: "It lets 10 more days go by. Ben's copy was due on day 14, and now it's day 30. That's 16 late days at 50 cents: $8.00.", c: "It adds 10 days, so today is 30. Ben's copy was due on day 14, and (30 - 14) * 0.5 is 8.0." },
        ok: x => x.inp.days === 14 && x.s.log.some(e => e.k === "back" && e.fine === 8), by: { acts: ["w:10", "r:D2"] } },
      { n: { e: "Put returned books on the open shelf. Let two people overtake someone who waits for Dune", c: "Ignore the queue, and get two members past someone who waits for \"Dune\"" }, hint: { e: "Bring a copy back. Who can come to the desk before the person who is waiting?", c: "Call checkin(), then let a member who isn't first in holds call checkout()." }, how: { e: "Dee has overtaken Cy already. It brings copy 1 back and lets Ana ask for Dune first. Nobody looks at the list, so Ana gets it and Cy goes on waiting.", c: "Dee has passed Cy already. It calls checkin(\"D1\"), and then Ana calls checkout(). ahead is always 0 here, so Ana gets D1 and Cy still waits." },
        ok: x => x.inp.rule === "shelf" && x.s.log.filter(e => e.k === "issue" && e.title === "Dune" && e.over).length >= 2, by: { inp: { rule: "shelf", max: 2, days: 14, first: FIRST }, acts: ["r:D1", "m:Ana", "b:Dune"] } },
    ],
    think: ["Ask what the word really means. \"The book\" can be the story or the thing in your hand, and those need <b>two classes</b>.", "Put a list where the waiting happens. People wait for a title, so the queue belongs to the title.", "Ask \"free for whom?\" A thing can be there and still be promised to someone.", "Keep limits, dates and fines in one place, so a new rule means one change."],
    life: ["An online shop has one page for a shirt and many shirts in the store. The page is the title, each shirt is a copy.", "Airlines sell seats on a flight. Which plane flies it can still change.", "Restaurants keep a table with a \"reserved\" sign: it's empty, but not for you."],
    map: [["The story called Dune", "A title: the key in <code>available</code> and <code>holds</code>"], ["The book with number 1 in it", "A copy: the barcode <code>D1</code>"], ["The note who has it and until when", "<code>self.loans[bc]</code>"], ["The waiting list", "<code>self.holds[title]</code>, a <code>deque</code>"], ["Kept under someone's name", "<code>ahead &gt;= len(free)</code> for everyone further back"], ["The rules on the wall", "<code>MAX_LOANS</code>, <code>LOAN_DAYS</code>, <code>FINE_PER_DAY</code>"]],
    limit: "Here a kept book waits for ever, and nobody can leave the list. Real libraries keep it for some days, then offer it to the next person. They also use a rule for each kind of member, often in a separate policy object.",
    pre: `from collections import deque
def ask(lib, who, title, day):
    if any(m == who and lib.copies[b] == title for b, (m, _) in lib.loans.items()): return None
    return lib.checkout(who, title, day)
def back(lib, bc, day): return lib.checkin(bc, day) if bc in lib.loans else None`,
    py(inp, acts) {
      let day = 0, desk = "Ana"; const L = [];
      for (const k of inp.first.concat(acts)) { const [op, x, by] = k.split(":"); if (op === "w") day += +x; else if (op === "m") desk = x; else if (op === "r") L.push(`back(lib, "${x}", ${day})`); else { desk = by || desk; L.push(`ask(lib, "${desk}", "${x}", ${day})`); } }
      return `lib = Library(${JSON.stringify(COPIES)})\nlog = []\n${L.map(l => `log.append(${l})`).join("\n")}\nRESULT = [[x for x in log if x is not None], lib.available, {t: list(q) for t, q in lib.holds.items()}, lib.loans]`;
    },
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== lld.lru ====
// LRU cache: a full desk, and the book nobody touched for longest goes back. Looking counts as touching.
(() => {
  const K = ["A", "B", "C", "D", "E", "F"], BOOK = { A: "Art", B: "Bee", C: "Cat", D: "Dog", E: "Egg", F: "Fish" }, PIC = { A: "brush", B: "bee", C: "cat", D: "dog", E: "egg", F: "fish" }, FIRST = ["A", "B", "C", "A", "D", "C"];
  const code = k => `<code>"${k}"</code>`, ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; }, val = (k, n) => k.toLowerCase() + n;
  const opts = (right, L, all) => { const o = [...new Set([right, ...L])].slice(0, 3).sort(); return { opts: o.map(k => ({ e: BOOK[k], c: `"${k}"` })), a: o.indexOf(right) }; };

  // the row, most recently used first: [{ k, n, id }]
  function press(s, key, add, inp) {
    s.up = null; s.link = []; s.miss = null; s.gone = null;
    const cap = inp.cap;
    if (key === "put") {
      if (s.row.length < 2) { add(null, s, `This swaps the last book in the row for a newer edition, so there must be at least two books. ${cap < 2 ? "Give the desk more room first." : "Press another book first."}`, `This overwrites the last key, so it needs at least two in the list. ${cap < 2 ? "Make cap bigger first." : "Press another key first."}`); return; }
      const old = s.row[s.row.length - 1], k = old.k, n = old.n + 1, Q = ask(s, "over", { q: { e: `A new edition of ${BOOK[k]} arrives, and ${BOOK[k]} was last in the row. Where does the new one go?`, c: `put("${k}", "${val(k, n)}") while "${k}" is the last node. Where does "${k}" end up?` }, opts: [{ e: "In the same place", c: "It stays, only v changes" }, { e: "First in the row", c: "At the front" }, { e: "It's the next to leave", c: "It is evicted" }], a: 1, why: { e: "You just had it in your hands, so it's the last one you'd want to lose.", c: "A write is a use too. Forgetting this is a common bug in LRU answers." } });
      s.row.pop(); s.up = old; s.link = s.row.length ? [s.row[s.row.length - 1].id + "-T"] : [];
      s.vals[k] = n; const nw = { k, n, id: s.next++ }; s.row.unshift(nw); s.up = null; s.link = ["H-" + nw.id, nw.id + "-" + (s.row[1] ? s.row[1].id : "T")]; s.said.push(null); s.log.push({ k, op: "put" }); s.now = k;
      add([19, 7, 20, 21, 9, 10, 11, 22], s, `You swap ${BOOK[k]} for a newer edition and put it down <b>first</b>. Changing a book counts as using it.`, `${code(k)} exists, so its old node is taken out. The new node with <code>"${val(k, n)}"</code> goes to the front, and the size stays ${s.row.length}.`, Q); return;
    }
    const k = key, i = s.row.findIndex(x => x.k === k); s.now = k;
    if (i >= 0) {
      const x = s.row[i], last = i === s.row.length - 1; s.hits++; s.said.push(val(k, x.n)); s.log.push({ k, op: "hit" });
      if (!i) { s.link = ["H-" + x.id]; add([13, 14, 15, 7, 16, 9, 10, 11, 17], s, `${BOOK[k]} is on the desk, and it's first already. Nothing has to move.`, `${code(k)} is in <code>map</code> and at the front already. The code still takes it out and puts it back: the list looks the same.`); return; }
      const Q = ask(s, "hit", { q: { e: `You need ${BOOK[k]} again, and it's on the desk. You only read it. Does the row change?`, c: `get("${k}") finds the key and only reads it. Does the linked list change?` }, opts: [{ e: "No, reading changes nothing", c: "No, only put() changes it" }, { e: `Yes, ${BOOK[k]} moves to the front`, c: `Yes, "${k}" moves to the front` }, { e: `Yes, ${BOOK[k]} goes back to the shelf`, c: `Yes, "${k}" is removed` }], a: 1, why: { e: "The row shows when you last used each book, and you're using it now.", c: "A get is a use. Without the move, this would only be a list of when things were added." } });
      const a = s.row[i - 1], b = s.row[i + 1]; s.up = x; s.row = s.row.filter(y => y !== x); s.link = [a.id + "-" + (b ? b.id : "T")];
      add([13, 14, 15, 7], s, `${BOOK[k]} is on the desk: no walk to the shelf. You pick it up, and ${b ? `${BOOK[a.k]} and ${BOOK[b.k]} are now next to each other` : `${BOOK[a.k]} is now last`}. No other book is touched.`, `<code>map["${k}"]</code> gives the node without searching. <code>_remove</code> links ${code(a.k)} and ${b ? code(b.k) : "<code>tail</code>"} to each other: two links, however long the list is.`, Q);
      s.up = null; s.row.unshift(x); s.link = ["H-" + x.id, x.id + "-" + s.row[1].id];
      add([16, 9, 10, 11, 17], s, `You put it down <b>first in the row</b>, because you just used it. ${last ? `Now ${BOOK[s.row[s.row.length - 1].k]} is the one untouched for longest.` : "The end of the row stays as it was."}`, `<code>_front</code> links it between <code>head</code> and ${code(s.row[1].k)}. ${last ? `The last node is now ${code(s.row[s.row.length - 1].k)}.` : "The end of the list hasn't changed."} Returns <code>"${val(k, x.n)}"</code>.`); return;
    }
    const full = s.row.length >= cap, tail = s.row[s.row.length - 1], back = s.log.some(e => e.out === k);
    s.misses++; s.said.push(-1, null); s.vals[k] = s.vals[k] || 1; const nw = { k, n: s.vals[k], id: s.next++ }; s.row.unshift(nw); s.miss = k; s.link = ["H-" + nw.id, nw.id + "-" + (s.row[1] ? s.row[1].id : "T")]; const e = { k, op: "miss" }; s.log.push(e);
    const lines = [13, 19, 20, 21, 9, 10, 11, 22];
    add(lines, s, `${back ? `${BOOK[k]} went back to the shelf earlier, so you have to fetch it again` : `${BOOK[k]} isn't on the desk, so you walk to the shelf`}. ${s.misses === 2 ? "It goes in front, because it's the latest one you used." : "You put it down first in the row."} ${full ? `That makes ${s.row.length} books, and the desk only holds ${cap}.` : s.row.length === cap ? "Now the desk is full." : "There's still room."}`, `<code>get("${k}")</code> returns -1, a <b>miss</b>${back ? ": it was evicted earlier" : ""}. ${s.misses < 3 ? "The caller loads the value and calls <code>put</code>, which adds a node at the front." : `<code>put</code> adds a new node at the front.`} Size ${s.row.length}${full ? `, but <code>cap</code> is ${cap}` : ` of ${cap}`}.`);
    if (!full) return;
    const first = s.row.slice(1).reduce((a, b) => b.id < a.id ? b : a).k, Q = ask(s, first === tail.k ? "out" : "evict", { q: { e: `The desk is too full. Which book goes back to the shelf?`, c: `len(map) is ${s.row.length} and cap is ${cap}. Which key is evicted?` }, ...opts(tail.k, [first, ...s.row.slice(1).map(z => z.k).reverse(), k]), why: { e: `${BOOK[tail.k]} has gone the longest without being touched.${first !== tail.k ? ` ${BOOK[first]} came to the desk earlier, but you used it since.` : ""}`, c: `tail.prev is the node of "${tail.k}", the least recently used key.${first !== tail.k ? ` "${first}" is older, but get() moved it forward.` : ""}` } });
    s.row.pop(); s.gone = tail; e.out = tail.k; s.link = [s.row[s.row.length - 1].id + "-T"];
    add([23, 24, 7, 25], s, `${BOOK[tail.k]} goes back to the shelf. It lay at the <b>end of the row</b>, untouched for longest, so you don't have to compare anything.`, `<code>tail.prev</code> is the node of ${code(tail.k)}. It leaves <b>both</b> places: the list and <code>map</code>. That's why a node stores its key <code>k</code> too.`, Q);
  }
  const outOf = s => [s.said, s.row.map(x => [x.k, val(x.k, x.n)]), s.row.map(x => x.k).sort()];
  PLAY({
    id: "lld.lru",
    name: { e: "The desk is full. Which book goes back?", c: "An LRU cache: dict plus linked list" },
    aim: { e: "See what has to go when a cache is full, and why reading counts as using.", c: "See how a dict and a linked list give get and put of an LRU cache in O(1)." },
    link: { e: "The desk is the cache. The row keeps the books by last use, so the one at the end is the least recently used (LRU). In code, a dict finds each of them at once.", c: "map is the dict: it finds a node by its key. The linked list keeps the order of use, so tail.prev is always the least recently used key. Every use moves a node to the front." },
    story: { e: "Your desk holds only a few books, and the shelf is down the hall. The books lie in a row, the last used one first.", c: "<code>map</code> finds a node by its key. The linked list between <code>head</code> and <code>tail</code> keeps the order of use." },
    task: { e: "Work out where each book goes in the row, and which one has to leave.", c: "Work out where each key goes in the list, and which one is evicted." },
    press: { e: "Press any book, on the desk or in the list below it, when you need it.", c: "Press a key to look it up. If it is missing, it is loaded and put in front." },
    watch: ({ cap }) => cap < 2 ? { e: "The one place on the desk. When does the book in it change?", c: "The one node between <code>head</code> and <code>tail</code>. When is it replaced?" }
      : { e: "The order of the books in the row. When does it change?", c: "The order of the nodes between <code>head</code> and <code>tail</code>. When does it change?" },
    got: ({ cap }) => cap < 2 ? { e: "With room for one book, you only save a walk when you need the same book again right away. Any other book pushes it out. More room means that more of the books you used lately can stay.", c: "With <code>cap</code> 1, only the same key twice in a row is a hit. Any other key evicts it. A larger <code>cap</code> keeps more of the keys that were used lately." }
      : { e: "Every use moves a book to the front of the row, even if you only read it. So the book you haven't touched for longest is always at the end, and you never have to search for it.", c: "Every use moves a node to the front, a <code>get</code> too. So the least recently used key is always at <code>tail.prev</code>. <code>map</code> finds a node and the list moves it, both in O(1)." },
    quiz: { q: { e: "A phone keeps the 50 pictures you looked at last. You look at 50 favourites again and again, then once at 50 new ones. How many favourites are left?", c: "<code>cap</code> is 50. You look up 50 keys again and again, then 50 new keys once each. How many of the old keys are still in <code>map</code>?" },
      opts: [{ e: "None of them", c: "None of them" }, { e: "All of them: you used them most", c: "All of them: they were used most" }, { e: "About half of them", c: "About half of them" }], a: 0,
      why: { e: "Only the last time counts, not how often. Each new picture pushes out the one you haven't looked at for longest. After 50 new ones, every favourite is gone.", c: "Only the last use counts, not the number of uses. Each new key evicts the one unused for longest, so 50 new keys push out all 50. LFU counts the uses and would keep almost all of them." } },
    start: { cap: 3, first: FIRST },
    inputs: [
      { k: "cap", n: { e: "Room on the desk", c: "cap" }, t: "range", min: 1, max: 4, step: 1 },
      { k: "first", n: { e: "Books you need, by letter", c: "keys, in order" }, t: "list", max: 40 },
    ],
    fix(n, k) { if (k === "first") n.first = n.first.map(x => String(x)[0].toUpperCase()); return n; },
    check: n => !Array.isArray(n.first) || !n.first.length || n.first.length > 12 || !n.first.every(x => K.includes(x)) ? "Give 1 to 12 letters from A to F, for example: A, B, C, A." : "",
    turn: { inp: { cap: 3, first: ["D", "E", "F", "E", "A", "D"] }, e: "Other books in another order. Which one is at the end of the row when the desk is too full?", c: "Other keys in another order. Which one is at tail.prev when the cache is too full?" },
    tries: [
      { n: { e: "Four in a circle, room for 3", c: "Cycle of cap + 1 keys" }, inp: { cap: 3, first: ["A", "B", "C", "D", "A", "B", "C", "D"] } },
      { n: { e: "The same, room for 4", c: "The same, cap 4" }, inp: { cap: 4, first: ["A", "B", "C", "D", "A", "B", "C", "D"] } },
      { n: { e: "Room for one", c: "cap = 1" }, inp: { cap: 1, first: ["A", "A", "B", "A"] } },
    ],
    random(r) { const n = k => Math.floor(r() * k), w = 3 + n(4); return { cap: 1 + n(4), first: Array.from({ length: 6 + n(4) }, () => K[n(w)]) }; },
    hint: { e: "Press a book, on the desk or on the shelf list, whenever you need it.", c: "Press a key to look it up. On a miss, the page loads the value and calls <code>put</code>, as a caller would." },
    code: R`class LRU:
    def __init__(self, cap):
        self.cap, self.map = cap, {}
        self.head, self.tail = Node(), Node()    # empty ends
        self.head.next, self.tail.prev = self.tail, self.head
    def _remove(self, n):
        n.prev.next, n.next.prev = n.next, n.prev
    def _front(self, n):
        n.next, n.prev = self.head.next, self.head
        self.head.next.prev = n
        self.head.next = n
    def get(self, k):
        if k not in self.map: return -1
        n = self.map[k]
        self._remove(n)
        self._front(n)
        return n.v
    def put(self, k, v):
        if k in self.map: self._remove(self.map[k])
        n = self.map[k] = Node(k, v)
        self._front(n)
        if len(self.map) > self.cap:
            lru = self.tail.prev
            self._remove(lru)
            del self.map[lru.k]`,
    run(inp, add) {
      const s = { row: [], vals: {}, up: null, link: ["H-T"], miss: null, gone: null, now: null, next: 1, hits: 0, misses: 0, log: [], said: [], asked: [] };
      add([3, 4, 5], s, `The desk is empty. Every book from the shelf costs a walk, so the desk should keep the ones you'll want again soon.`, `<code>map</code> is empty, and <code>head</code> and <code>tail</code> point at each other. These two never leave, so no step has to ask "is the list empty?".`);
      for (const k of inp.first) press(s, k, add, inp);
      s.up = s.miss = s.gone = s.now = null; s.link = [];
      add(null, s, `${s.misses} ${s.misses === 1 ? "walk" : "walks"} to the shelf, ${s.hits} saved. Every use put a book at the front of the row. So the one at the end was always the one you hadn't touched for longest.`, `${s.misses} ${s.misses === 1 ? "miss" : "misses"}, ${s.hits} ${s.hits === 1 ? "hit" : "hits"}. Every use put a node at the front, so <code>tail.prev</code> was always the key unused for longest. No search was needed.`);
      return outOf(s);
    },
    act(s, key, add, inp, o) {
      let E = o && o.skipped ? "What was still going on is finished first. " : "";
      press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; }, inp);
    },
    acts: (s, { code }) => [{ k: "put", more: true, n: { e: s.row.length > 1 ? "New edition of " + BOOK[s.row[s.row.length - 1].k] : "New edition", c: "put(last key)" }, ic: code ? "" : "sync" }],
    draw(s, { inp, code }) {
      const n = s.row.length, gap = !code ? 66 : n > 4 ? 52 : n > 3 ? 62 : 74, w = !code ? 52 : n > 4 ? 34 : n > 3 ? 38 : 42, x0 = 180 - (n - 1) * gap / 2, xs = s.row.map((_, i) => x0 + i * gap), y = code ? 78 : 104, top = code ? 22 : 27, art = k => code ? {} : { pic: PIC[k], pw: 46 };
      const place = (x, i, more) => ({ k: "b" + x.id, x: xs[i], y, v: code ? x.k : BOOK[x.k], box: true, bw: w, ...art(x.k), sub: code ? val(x.k, x.n) : x.n > 1 ? "new" : "", tap: x.k, lbl: code ? `get ${x.k}` : `Use ${BOOK[x.k]}`, cls: s.now === x.k ? "on" : i === n - 1 && n >= inp.cap ? "wait" : "seen", ...more });
      const off = n > 3 ? gap : 70, small = { box: true, bw: n > 4 ? 35 : 40 }, H = { k: "H", x: n ? xs[0] - off : 100, y, v: "head", ...small }, T = { k: "T", x: n ? xs[n - 1] + off : 260, y, v: "tail", ...small };
      const N = s.row.map((x, i) => place(x, i)); if (s.up) N.push({ ...place(s.up, 0), x: 180, y: top, cls: "on" }); if (s.gone) N.push({ ...place(s.gone, 0), x: 316, y: top, cls: "bad", tap: undefined, sub: "" });
      const ids = ["H", ...s.row.map(x => x.id), "T"], nm = i => i === "H" || i === "T" ? i : "b" + i, E = [];
      if (code) for (let i = 0; i + 1 < ids.length; i++) { const a = ids[i], b = ids[i + 1], c = s.link.includes(a + "-" + b) ? "on" : ""; E.push({ k: `n${a}-${b}`, a: nm(a), b: nm(b), bend: -9, dir: true, cls: c }, { k: `p${a}-${b}`, a: nm(b), b: nm(a), bend: -9, dir: true, cls: c }); }
      return [
        { t: "graph", h: code ? 118 : 162, mw: 520, can: code ? "Press a key to look it up" : "Press the book you need", cap: code ? `linked list, last used first (cap ${inp.cap})` : `Your desk has room for ${inp.cap}. Last used on the left`, alt: "Books in a row, the last used one first", nodes: code ? [...N, H, T] : N.length ? N : [{ k: "none", x: 180, y, v: "empty desk", pic: "table", pw: 56, cls: "dim" }], edges: E },
        { t: "cells", can: code ? "Press a key to look it up" : "Press the book you need", cap: code ? "map" : "Which book do you need?", items: K.map(k => { const on = s.row.some(x => x.k === k) || s.up && s.up.k === k; return { k, v: code ? k : BOOK[k], pic: code ? undefined : PIC[k], sub: on ? (code ? "node" : "desk") : code ? "-" : "shelf", cls: s.now === k ? "on" : s.gone && s.gone.k === k ? "bad" : on ? "seen" : "", tap: k, lbl: `${code ? "Look up" : "I need"} ${code ? k : BOOK[k]}` }; }) },
        { t: "vars", more: true, items: [[code ? "hits" : "Found here", s.hits], [code ? "misses" : "Walks", s.misses]] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Room for 3: keep Art on the desk while three other books, one after the other, have to leave", c: "cap 3: evict three times in a row, never \"A\", which stays in the cache" }, hint: { e: "A book leaves when it's at the end of the row. What moves Art away from there?", c: "A key is evicted when it's at tail.prev. What moves \"A\" away from there?" }, how: { e: "Before each new book, it picks up Art once more. So Art is never at the end of the row, and Dog, Cat and Bee have to leave instead.", c: "It calls get(\"A\") before each new key. So \"A\" is never at tail.prev, and \"D\", \"C\" and \"B\" are evicted instead." },
        ok: x => { const L = x.s.log.slice(x.inp.first.length), o = L.map(e => e.out).filter(Boolean); return x.inp.cap === 3 && o.length >= 3 && !o.slice(-3).includes("A") && x.s.row.some(r => r.k === "A") && !L.slice(L.indexOf(L.filter(e => e.out).slice(-3)[0])).some(e => e.k === "A" && e.op === "miss"); }, by: { acts: ["A", "B", "A", "E", "A", "F"] } },
      { n: { e: "After the example, need five different books and walk only twice", c: "After the start, look up 5 different keys with only 2 misses" }, hint: { e: "Three books are on the desk already. What happens to them if you fetch a new one first?", c: "Three keys are in map already. What happens to them if a miss comes first?" }, how: { e: "It first reads the three books that are on the desk, and only then fetches the other two. A new book pushes out an old one, so the walks come last.", c: "It looks up the three keys in map first, and only then the two missing ones. Each miss evicts a key, so the misses come last." },
        ok: x => { const L = x.s.log.slice(x.inp.first.length).filter(e => e.op !== "put").slice(-5); return x.inp.cap === 3 && x.inp.first.join() === FIRST.join() && L.length === 5 && new Set(L.map(e => e.k)).size === 5 && L.filter(e => e.op === "miss").length === 2; }, by: { acts: ["A", "C", "D", "B", "E"] } },
      { n: { e: "With room for 4 books, find an order of 10 or more where every single one needs a walk", c: "cap 4: 10 or more keys and not one hit" }, hint: { e: "You always have to need the book that left last. How many different books does that take?", c: "Every key must be one that was evicted before. How many different keys does that take?" }, how: { e: "It needs five books in a circle, but there's only room for 4. So the book you need next is always the one that has gone back a moment ago.", c: "It repeats five keys in a circle with cap 4. So the key that comes next has always been evicted one step before." },
        ok: x => x.end && x.inp.cap === 4 && x.inp.first.length >= 10 && !x.s.hits, by: { inp: { cap: 4, first: ["A", "B", "C", "D", "E", "A", "B", "C", "D", "E"] } } },
    ],
    think: ["Nobody knows what you'll need next. LRU guesses: <b>what you used lately, you'll use again</b>.", "Ask what each step must do fast. Find by key: a dict. Keep an order and move things: a doubly linked list. Together they do both.", "Reading, adding and overwriting are all uses. Each must update the order.", "When the same few things are popular for months, count uses instead (LFU). When data gets old, add an end date (TTL)."],
    life: ["Web browsers and phones keep pictures you've seen, and throw out old ones when space runs low.", "Python has it built in: put <code>@lru_cache</code> above a function and it remembers its last results.", "Database servers keep recently used pages in memory, often with a rule close to LRU."],
    map: [["The desk", "The cache, at most <code>cap</code> entries"], ["Knowing at once whether a book is on the desk", "<code>k in self.map</code>"], ["The row, last used first", "The linked list from <code>head</code> to <code>tail</code>"], ["Picking up a book", "<code>_remove(n)</code>"], ["Putting it down first", "<code>_front(n)</code>"], ["The walk to the shelf", "A miss: <code>get</code> returns -1"], ["The last in the row goes back", "<code>lru = self.tail.prev</code>"]],
    limit: "On a real desk you'd push the other books aside to make room. In the program nothing slides: only a few links change, so it takes no more steps with a million entries than with three. If several threads use the cache, it also needs a lock.",
    pre: "class Node:\n    def __init__(self, k=0, v=0): self.k, self.v, self.prev, self.next = k, v, None, None",
    py: (inp, acts) => `c = LRU(${inp.cap})
log, vals = [], {}
def order():
    out, n = [], c.head.next
    while n is not c.tail: out.append(n); n = n.next
    return out
def need(k):
    log.append(c.get(k))
    if log[-1] == -1: log.append(c.put(k, k.lower() + str(vals.setdefault(k, 1))))
def renew():
    L = order()
    if len(L) > 1: k = L[-1].k; vals[k] += 1; log.append(c.put(k, k.lower() + str(vals[k])))
${inp.first.concat(acts).map(k => k === "put" ? "renew()" : `need("${k}")`).join("\n")}
RESULT = [log, [[n.k, n.v] for n in order()], sorted(c.map)]`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== lld.decorator ====
{
// Decorator pattern: a gift in layers. Each layer answers the same question by asking the one inside, then does its own little job.
(() => {
  const T = {
    box: { e: "box", c: "Box", job: "+4", at: [11], lab: "Box +4", pic: "box" }, ribbon: { e: "ribbon", c: "Ribbon", job: "+2", at: [15], lab: "Ribbon +2", pic: "gift" },
    half: { e: "half-price sticker", c: "HalfPrice", job: "/2", at: [19], lab: "Half price" }, tag: { e: "price tag", c: "PriceTag", at: [24, 25], lab: "Price tag", pic: "tag" },
  }, KINDS = Object.keys(T), MAX = 5, c = x => `<code>${x}</code>`, cap = w => w[0].toUpperCase() + w.slice(1);
  const coins = v => v === 1 ? "1 coin" : (Number.isInteger(v) ? v : v.toFixed(2)) + " coins", num = v => Number.isInteger(v) ? String(v) : v.toFixed(2);
  const py = (v, f) => f && Number.isInteger(v) ? v + ".0" : String(v);                 // Python's / always gives a float
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const expr = L => L.reduce((x, l) => `${T[l.t].c}(${x})`, "Mug()"), words = L => ["mug", ...L.map(l => l.t === "half" ? "half price" : T[l.t].e)].join(", ");
  const the = (L, i, j) => (L[j] && L[j].t === L[i].t ? "the other " : "the ") + T[L[i].t].e;          // two of a kind next to each other
  const inner = (L, i) => i ? { e: the(L, i - 1, i), c: T[L[i - 1].t].c } : { e: "the mug", c: "Mug" };
  const count = (L, k) => L.filter(l => l.t === k).length, sorted = L => L.map(l => l.t).sort().join();
  const ONCE = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };

  function wrap(s, t, add, ask) {
    const L = s.layers, N = L.length, twin = !!N && L[N - 1].t === t, old = inner(L, N), me = T[t]; s.run = null; s.now = "";
    if (L.length === MAX) return add(null, s, "Five layers are all this table has room for. Take the outer one off first, then you can put on something else.", `Python would allow more, but this picture stops at five layers. Take one off first.`);
    if (t === "half" && count(L, "half") === 3) return add(null, s, "This shop allows three half-price stickers on one gift. Take a layer off first, or put on something else.", `The picture stops at three ${c("HalfPrice")} layers. Take one off first, or use another class.`);
    L.push({ t, k: "l" + s.next++, saved: null, f: false }); s.now = L[L.length - 1].k;
    const job = { box: ["It adds 4 coins to whatever is inside.", `Its ${c("price()")} will add 4.`], ribbon: ["It adds 2 coins to whatever is inside.", `Its ${c("price()")} will add 2.`], half: ["It halves the price of whatever is inside it.", `Its ${c("price()")} will divide by 2.`], tag: ["It asks for the price once, then remembers it.", `It keeps the first answer in ${c("saved")}.`] }[t];
    add([7], s, `${twin ? "Another" : "A"} ${me.e} goes around ${old.e}. ${job[0]} Nothing inside was opened or changed.`, `${c(`gift = ${me.c}(gift)`)}. The new layer only keeps the old object in ${c("self.inner")}. ${job[1]}`, ask);
  }

  // ask layer i (-1 is the mug). slow: one step for each layer on the way in
  function price(s, i, add, slow, ask) {
    const L = s.layers, N = L.length; let j = i, hit = false; const R = s.run = { top: i, wait: [], got: {}, py: {} }, who = k => k < 0 ? "mug" : L[k].k, saw = [], lines = [];
    const from = i === N - 1 ? "" : i < 0 ? "You ask only the mug. " : `You ask only the ${T[L[i].t].e}, not what is around it. `, fromC = i === N - 1 ? "" : `You call ${c("price()")} on an inner object, ${c(i < 0 ? "Mug" : T[L[i].t].c)}. `;
    for (; j >= 0; j--) {
      const l = L[j]; s.now = l.k;
      if (l.t === "tag" && l.saved !== null) { hit = true; break; }
      R.wait.push(l.k); saw.push(j); lines.push(...T[l.t].at);
      if (slow) add(T[l.t].at, s, j === i ? `You ask the outside: "What do you cost?" The ${T[l.t].e} can't say yet, so it asks what is <b>inside</b> it.` : `${cap(j < i ? the(L, j, j + 1) : the(L, j))} doesn't know either. It passes the same question on to ${inner(L, j).e}.`,
        j === i ? `${c("gift.price()")} calls the outermost object. Before ${c(T[l.t].c)} can do its own job, it needs ${c("self.inner.price()")}.` : `The same call again: ${c("self.inner.price()")}. ${c(T[l.t].c)} doesn't care which class is inside, as long as it has ${c("price()")}.`, j === i && ask ? ask.first : null);
    }
    // the answer is out: note it before the last add(), because later changes would be lost
    const note = () => { s.log = s.log.concat({ e: `${words(L.slice(0, i + 1))}: ${num(v)}`, c: `${expr(L.slice(0, i + 1))} → ${py(v, f)}`, k: "p" + s.next++ }).slice(-3); s.out.push(v); s.last.v = v; s.last.outer = i === N - 1; };
    let v, f = false; const path = saw.length > 3 ? [`${saw.length === 5 ? "five" : "four"} layers`] : saw.map(k => "the " + T[L[k].t].e);
    if (hit) {
      const l = L[j], q = i === N - 1 && count(L, "tag") === 1 ? ONCE(s, "tag", { q: { e: "This price tag was asked before. How far in does the question go this time?", c: "PriceTag has a saved value now. How far does the call go this time?" }, opts: [{ e: "To the mug, as always", c: "To Mug, as always" }, { e: "Only as far as the price tag", c: "Only to PriceTag" }, { e: "Nobody hears it", c: "No object is called" }], a: 1, why: { e: "The price tag remembers its answer, so it has no reason to ask further in.", c: "saved is not None, so the line with self.inner.price() is skipped." } }) : null;
      v = l.saved; f = l.f; R.got[l.k] = v; R.py[l.k] = py(v, f); s.last = { hit: j, i }; if (j === i) note();
      add([...lines, 24, 26], s, `${from}${path.length ? `The question passes ${and(path)}. ` : ""}The price tag still knows its answer, ${coins(v)}, and nothing inside it is asked again.`, `${fromC}${c("saved")} is ${c(py(v, f))}, so ${c("PriceTag")} returns it and never calls ${c("inner")}. That is what a cache does.`, q);
    } else {
      v = 8; s.now = "mug"; R.got.mug = 8; R.py.mug = "8"; s.last = { hit: -1, i }; if (i < 0) note();
      add([...(slow ? [] : lines), 3], s, slow || !path.length ? `${from}The mug is the only one that asks nobody. It costs 8 coins, and it says so.` : `${from}The question goes in through ${and(path)}, up to the mug. The mug says 8.`, slow || !path.length ? `${fromC}${c("Mug")} has no ${c("inner")}. It is the real object, so the chain of calls ends here with ${c("8")}.` : `${fromC}Each layer calls ${c("self.inner.price()")} and waits. ${c("Mug.price()")} returns ${c("8")}.`, slow && ask ? ask.total : null);
      j = -1;
    }
    for (let k = j + 1; k <= i; k++) {
      const l = L[k], a = v, fa = f, last = k === i; R.wait = R.wait.filter(x => x !== l.k); s.now = l.k;
      if (l.t === "half") { v /= 2; f = true; } else if (l.t === "box") v += 4; else if (l.t === "ribbon") v += 2; else { l.saved = v; l.f = f; }
      R.got[l.k] = v; R.py[l.k] = py(v, f); const out = last ? "" : ` It tells ${the(L, k + 1, k)}.`, A = py(a, fa), V = py(v, f);
      const above = last ? "" : L.slice(k + 1, i + 1).some(x => x.t === "box" || x.t === "ribbon") ? " It does nothing to the layers further out." : "";
      if (last) note();
      add(l.t === "tag" ? [25, 26] : T[l.t].at, s, l.t === "tag" ? `The price tag writes down ${coins(v)}, so that next time it can answer alone.${out}` : l.t === "half" ? `The sticker halves the ${num(a)} it hears from inside: ${num(v)}.${above || out}` : `The ${T[l.t].e} hears ${num(a)} and adds its own ${T[l.t].job.slice(1)}: ${num(v)}.${out}`,
        l.t === "tag" ? `${c("self.saved")} becomes ${c(V)}. If a call gets here again, it stops here.` : `${c("self.inner.price()")} gave ${c(A)}, and ${c(T[l.t].c)} returns ${c(`${A} ${T[l.t].job[0]} ${T[l.t].job.slice(1)}`)}, which is ${c(V)}. ${l.t === "half" ? above ? "Layers further out come later, so they aren't part of that." : "It covers everything inside it." : "It doesn't know where that number came from."}`);
    }
  }
  const res = s => [s.out, s.layers.map(l => T[l.t].c), s.layers.map(l => l.saved)];
  const START = { layers: ["box", "half", "ribbon"], asks: 1 };
  PLAY({
    id: "lld.decorator",
    name: { e: "What does the whole gift cost?", c: "Layers around an object that has price()" },
    aim: { e: "See how layers add something to a thing without opening it, and why their order counts.", c: "See how decorators add to price() without changing Mug, and why their order counts." },
    link: { e: "The mug is the object, each layer is a decorator. It answers the same question as the mug: it asks what is inside, then does a little extra. The outer layer gets the call first.", c: "Box, Ribbon and HalfPrice are decorators. Each has price() like Mug, calls self.inner.price() and changes the result. The outermost one is called first." },
    story: { e: "A mug costs 8 coins and gets wrapped in layers. Each layer can say what it costs, with everything inside it.", c: `Each decorator has the same ${c("price()")} as ${c("Mug")}, and keeps the object it wraps in ${c("self.inner")}.` },
    task: { e: "Work out who is asked first, and what each layer does to the price.", c: "Work out which price() runs first, and what each layer does to the result." },
    press: { e: "Press the mug or a layer to ask only that one what it costs.", c: "Press an object to call price() on that one only." },
    watch: ({ layers, asks }) => !layers.length ? { e: "The mug. Does it have to ask anybody before it can name its price?", c: "<code>Mug</code>. Does its <code>price()</code> call another object before it returns?" }
      : asks > 1 && layers.includes("tag") ? { e: "The right side when you ask a second time. Which ones say nothing at all, and why?", c: "The right side during the second call. Which objects show no value at all, and why?" }
      : { e: "The question marks on the right. Which one turns into a price first, and which one last?", c: "Each <code>?</code> is a call that still waits. Which one gets its number first, and which one last?" },
    got: ({ layers, asks }) => !layers.length ? { e: "The mug answers the same question as a wrapped gift does. So whoever asks doesn't have to know if there are layers around it, and you can add them at any time.", c: "<code>Mug</code> has the same <code>price()</code> as every layer. So a caller doesn't have to know if the object is wrapped, and you can wrap it at any time without changing <code>Mug</code>." }
      : asks > 1 && layers.includes("tag") ? { e: "The price tag asked inside once and wrote the answer down. The second time, the question stops there: whatever is around the tag does its job again, and nothing inside it is asked.", c: "<code>PriceTag</code> called <code>self.inner.price()</code> once and kept the result in <code>saved</code>. The second call stops there: layers around it run again, the ones inside don't. So a cache can be a layer too." }
      : layers.includes("half") && layers.some(t => t === "box" || t === "ribbon") ? { e: "Each layer can say what it costs, just like the mug: it asks inside, then does one small job. So layers fit in any mix, and nothing inside changes. The order counts: a half-price sticker halves only what is inside it.", c: "Every layer has the same <code>price()</code> and calls <code>self.inner.price()</code> first. So layers stack in any mix, with no class for the mix. The order counts: <code>HalfPrice</code> halves only what is inside it." }
      : { e: "Each layer can say what it costs, just like the mug: it asks inside, then does one small job. It doesn't matter if a mug, a box or another layer is inside. So layers fit in any mix, and nothing inside changes.", c: "Every layer has the same <code>price()</code> and calls <code>self.inner.price()</code> first. It doesn't care which class is inside, so layers stack in any mix, with no class for the mix." },
    quiz: { q: { e: "Shoes cost 40 coins. You have a half-price sticker and a voucher for 10 coins off. Which one goes on first, if you want to pay as little as possible?", c: "<code>Shoes().price()</code> is 40. <code>HalfPrice</code> divides by 2, and <code>TenOff</code> takes 10 off. Which of these costs the least?" },
      opts: [{ e: "The voucher, then the sticker", c: "HalfPrice(TenOff(Shoes()))" }, { e: "The sticker, then the voucher", c: "TenOff(HalfPrice(Shoes()))" }, { e: "It makes no difference", c: "Both cost the same" }], a: 1,
      why: { e: "Half of 40 is 20, and 10 off makes 10. The other way round, 30 is halved to 15, so the sticker also halves what the voucher gives you. Each layer works on what is already inside it.", c: "With <code>HalfPrice</code> inside, 40 becomes 20.0, and <code>TenOff</code> makes it 10.0. The other way round, 30 is halved to 15.0, so the discount is halved too. A layer only sees what <code>self.inner.price()</code> returns." } },
    start: START,
    turn: { inp: { layers: ["half", "box", "ribbon"], asks: 1 }, e: "The same three layers, but now the half-price sticker goes on first. What does the gift cost?", c: "The same three layers, but HalfPrice goes on first. What does price() return now?" },
    tries: [
      { n: { e: "Two stickers", c: "HalfPrice twice" }, inp: { layers: ["half", "half"], asks: 1 } },
      { n: { e: "Price tag, asked twice", c: "PriceTag, two calls" }, inp: { layers: ["box", "tag", "ribbon"], asks: 2 } },
      { n: { e: "Two ribbons", c: "Ribbon twice" }, inp: { layers: ["ribbon", "ribbon"], asks: 1 } },
      { n: { e: "Only the mug", c: "No layers" }, inp: { layers: [], asks: 1 } },
    ],
    random(r) { const n = 2 + Math.floor(r() * 3); return { layers: Array.from({ length: n }, () => KINDS[Math.floor(r() * 4)]).filter((t, i, L) => t !== "half" || L.slice(0, i).filter(x => x === t).length < 3), asks: r() < .4 ? 2 : 1 }; },
    hint: { e: "The buttons put a new layer on the outside. Press a layer in the picture to ask only that one.", c: `The buttons wrap ${c("gift")} once more. Press an object in the picture to call ${c("price()")} on that one.` },
    code: R`class Mug:
    def price(self):
        return 8

class Layer:
    def __init__(self, inner):
        self.inner = inner

class Box(Layer):
    def price(self):
        return self.inner.price() + 4

class Ribbon(Layer):
    def price(self):
        return self.inner.price() + 2

class HalfPrice(Layer):
    def price(self):
        return self.inner.price() / 2

class PriceTag(Layer):
    saved = None
    def price(self):
        if self.saved is None:
            self.saved = self.inner.price()
        return self.saved`,
    run(inp, add) {
      const s = { layers: [], next: 1, run: null, now: "mug", log: [], out: [], asked: [], last: null }, first = JSON.stringify(inp.layers) === JSON.stringify(START.layers) && inp.asks === 1, N = inp.layers.length;
      add(null, s, "A plain mug stands on the table. It costs 8 coins, and it knows nothing about wrapping.", `${c("gift = Mug()")}. This class stays exactly as it is, whatever you add later.`);
      inp.layers.forEach((t, i) => wrap(s, t, add, i === 1 ? { q: { e: `Next, something goes around the ${T[inp.layers[0]].e}. What has to change on the ${T[inp.layers[0]].e} for that?`, c: `gift is a ${T[inp.layers[0]].c} now and gets wrapped again. What must change in class ${T[inp.layers[0]].c}?` }, opts: [{ e: "It must be told what comes around it", c: "It needs a link to its wrapper" }, { e: "Nothing", c: "Nothing" }, { e: "It must become a new kind of thing", c: "It needs a subclass for this mix" }], a: 1, why: { e: "A layer only looks inwards. A wrapped gift is still a gift, so it can be wrapped again.", c: "Only the new object holds a reference, self.inner. The wrapped one has price() like any other, and that's enough." } } : null));
      const kinds = inp.layers.map(t => T[t]), q1 = N > 1 && inp.layers[N - 1] !== inp.layers[0] ? { q: { e: "Now you ask the finished gift for its price. Who gets the question first?", c: "Now gift.price() is called. Whose price() runs first?" }, opts: [{ e: "The " + kinds[N - 1].e, c: kinds[N - 1].c }, { e: "The mug", c: "Mug" }, { e: "The " + kinds[0].e, c: kinds[0].c }], a: 0, why: { e: "You can only reach the outside. The question has to go in from there.", c: `gift is the last object you made, the ${kinds[N - 1].c}. It holds the others inside it.` } } : null;
      const q2 = first ? { q: { e: "Mug 8, box 4, half-price sticker, then ribbon 2. What will the whole gift cost?", c: "What will Ribbon(HalfPrice(Box(Mug()))).price() return?" }, opts: [{ e: "7, half of all 14", c: "7.0, half of all 14" }, { e: "14, because the sticker is hidden under the ribbon", c: "14, only the outermost class counts" }, { e: "8, because the ribbon isn't halved", c: "8.0, the ribbon isn't halved" }], a: 2, why: { e: "The sticker halves what is inside it: mug and box, 12, become 6. The ribbon came later and adds its full 2.", c: "HalfPrice only sees its inner object: 12 / 2 is 6.0. Ribbon is outside it and adds 2 afterwards." } }
        : inp.layers.join() === "half,box,ribbon" ? { q: { e: "Mug 8, then the half-price sticker, then box 4 and ribbon 2. What will the whole gift cost?", c: "What will Ribbon(Box(HalfPrice(Mug()))).price() return?" }, opts: [{ e: "7, half of all 14", c: "7.0, half of all 14" }, { e: "10, because only the mug is halved", c: "10.0, only the mug is halved" }, { e: "8, as with the other order", c: "8.0, as with the other order" }], a: 1, why: { e: "Only the mug is inside the sticker, so 8 becomes 4. The box and the ribbon add their full 4 and 2.", c: "HalfPrice only sees Mug: 8 / 2 is 4.0. Box adds 4 and Ribbon adds 2 afterwards." } } : null;
      for (let k = 0; k < inp.asks; k++) price(s, N - 1, add, !k, k ? null : { first: q1, total: q2 });
      s.now = "";
      const v = s.last.v, h = inp.layers.indexOf("half"), paid = t => t === "box" || t === "ribbon", late = h >= 0 && inp.layers.slice(h + 1).some(paid);
      add(null, s, !N ? "The mug costs 8 coins. It answers the same question as a wrapped gift, so whoever asks doesn't have to know if there are layers." : late ? `${cap(coins(v))} for the whole gift. The sticker halved only what is inside it. Each layer did one small job, and nobody had to open the box or change the mug.` : h >= 0 && !inp.layers.some(paid) ? `${cap(coins(v))}, because each sticker halves the price it hears from inside.` : h >= 0 ? `${cap(coins(v))} for the whole gift. The sticker is outside the other layers, so it halves what they cost, too.` : `${cap(coins(v))} in all. Each layer asked what is inside it, then did one small job, and nothing inside was changed.`,
        `${!N ? `${c("Mug")} works without any decorator.` : `${N === 1 ? "One small class" : `${new Set(inp.layers).size === 1 ? "One small class" : "A few small classes"}`} made this mix, and no class was written for the mix itself.`} ${h >= 0 && inp.layers.some(paid) ? `The order counts: ${c("HalfPrice")} halves only what ${c("self.inner.price()")} returns.` : N ? `Each layer called ${c("self.inner.price()")} first, then did its own job.` : `It has the same ${c("price()")} as a wrapped object.`}`);
      return res(s);
    },
    act(s, key, add, inp, o) {
      let E = o && o.skipped ? "The gift was finished first. " : ""; const put = (l, st, e, x, q) => { add(l, st, E + e, E + x, q); E = ""; };
      if (T[key]) wrap(s, key, put);
      else if (key === "off") { const l = s.layers.pop(); s.run = null; s.now = ""; add(null, s, `${E}You take off the ${T[l.t].e}. What was inside is still whole, because nobody had changed it.`, `${E}${c("gift = gift.inner")}. The ${c(T[l.t].c)} object is gone, and the one inside never knew about it.`); }
      else { const i = key === "ask" ? s.layers.length - 1 : key === "mug" ? -1 : s.layers.findIndex(l => l.k === key);
        if (i < 0 && key !== "mug" && key !== "ask") { s.run = null; s.now = ""; return add(null, s, "That layer has been taken off since then. Press one that is still on the gift.", "That object isn't part of the gift any more. Press one that still is."); }
        price(s, i, put, false); }
    },
    acts: (s, { code }) => [...["half", "box", "ribbon", "tag"].map(k => ({ k, more: k !== "half", n: { e: k === "half" ? "Half price" : cap(T[k].e), c: T[k].c }, ic: "plus" })), { k: "off", n: { e: "Take one off", c: "gift.inner" }, ic: "minus", off: !s.layers.length }, { k: "ask", n: { e: "Ask the price", c: "gift.price()" }, ic: code ? "play" : "speak" }],
    draw(s, { code }) {
      const L = s.layers, n = Math.max(3, L.length), dx = 98 / n, top = n * 29 + 6, R = s.run, sh = [];
      const say = k => !R ? "" : k in R.got ? (code ? R.py[k] : num(R.got[k])) : R.wait.includes(k) ? "?" : "", cls = k => s.now === k ? "on" : R && k in R.got ? "seen" : R && R.wait.includes(k) ? "wait" : "";
      // the small hand sits in the middle of a shape's points: extra points on the top and left edge bring it next to the price, so hands never pile up
      const edge = (x0, y0, x1, y1, hx, hy) => { const P = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], m = Math.max(0, Math.ceil(2 * (y1 - y0) / (hy - y0)) - 5), px = Math.min(x1 - 1, (hx * (m + 5) - 2 * (x0 + x1) - x0) / Math.max(1, m)), ly = hy * (m + 5) - 2 * (y0 + y1) - m * y0; return [P[0], ...Array(m).fill([px, y0]), P[1], P[2], P[3], [x0, Math.min(y1, Math.max(y0, ly))]]; };
      const rect = (k, d, lab, lbl, h, pic) => { const x0 = 104 - d * dx, x1 = 242 + d * dx, y0 = top - d * 29, y1 = top + 34 + d * 7, v = say(k), z = k === "mug" ? 26 : 20, in0 = pic ? z + 6 : 0;
        sh.push({ s: "poly", k, pts: k === "mug" ? [[x0, y0], [x1, y0], ...Array(4).fill([x1, y0 + 17]), [x1, y1], [x0, y1]] : edge(x0, y0, x1, y1, x1 - 58, y0 + h), cls: cls(k), tap: k, lbl: `Ask the ${lbl}: what do you cost?` });
        if (pic) sh.push({ s: "pic", k: k + "p", pic, r: z, x: x0 + 7 + z / 2, y: y0 + h });
        sh.push({ s: "text", k: k + "n", x: x0 + 12 + in0 + lab.length * 3.2, y: y0 + h, v: lab }); if (v) sh.push({ s: "text", k: k + "v", x: x1 - 10 - v.length * 3.8, y: y0 + h, v }); };
      for (let i = L.length - 1; i >= 0; i--) { const l = L[i], t = T[l.t]; rect(l.k, i + 1, (code ? t.c : t.lab) + (l.t === "tag" && l.saved !== null ? ": " + (code ? py(l.saved, l.f) : num(l.saved)) : ""), code ? t.c : t.e, 15, code ? "" : t.pic); }
      rect("mug", 0, "Mug", "mug", 17, code ? "" : "cup");
      return [
        { t: "scene", h: top + 34 + n * 7 + 18, x: [0, 346], y: [0, top + 34 + n * 7 + 4], down: true, mw: 440, ...(code ? {} : { cap: "The gift: on the right, the price in coins" }), can: code ? "Press an object to call price() on it" : "Press a layer to ask only its price", alt: "The gift, layer around layer", shapes: sh },
        code ? { t: "text", cap: "gift", v: expr(L) } : null,
        { t: "lines", k: "log", more: true, cap: code ? "price() returned" : "Prices so far, from the inside out", items: s.log.map(x => ({ v: code ? x.c : x.e, k: x.k })), empty: code ? "not called yet" : "nobody has asked yet" },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Use one box, one ribbon and one sticker again, but make the whole gift cost 7", c: "Use Box, Ribbon and HalfPrice once each, so that gift.price() returns 7.0" }, hint: { e: "7 is half of 14. What must be inside the sticker, so that it halves all of it?", c: "7.0 is 14 / 2. Which objects must be inside HalfPrice?" }, how: { e: "It takes off the ribbon and the sticker, then puts the ribbon on first. Now the sticker is outside and halves everything: 8 + 4 + 2 = 14, and half of it is 7.", c: "It builds HalfPrice(Ribbon(Box(Mug()))). HalfPrice is the outermost object now, so it halves everything: (8 + 4 + 2) / 2 is 7.0." },
        ok: x => !!x.s.last && x.s.last.outer && !!x.s.run && x.s.last.v === 7 && sorted(x.s.layers) === "box,half,ribbon", by: { acts: ["off", "off", "ribbon", "half", "ask"] } },
      { n: { e: "Harder: one box, one ribbon and two stickers, and it costs exactly 7", c: "Harder: one Box, one Ribbon, two HalfPrice, and price() returns 7.0" }, hint: { e: "Work back from 7. If the box is the outer layer, what must the gift cost without it?", c: "Work back from 7.0. If Box is outermost, what must its inner.price() return?" }, how: { e: "It puts a sticker on the mug: 8 becomes 4. The ribbon makes it 6, the second sticker 3, and the box outside adds its full 4: 7.", c: "It builds Box(HalfPrice(Ribbon(HalfPrice(Mug())))). From inside out: 8, 4.0, 6.0, 3.0, and the box adds 4: 7.0." },
        ok: x => !!x.s.last && x.s.last.outer && !!x.s.run && x.s.last.v === 7 && sorted(x.s.layers) === "box,half,half,ribbon", by: { acts: ["off", "off", "off", "half", "ribbon", "half", "box", "ask"] } },
      { n: { e: "Ask the whole gift so that the mug is left in peace, but a ribbon still adds its 2", c: "Call gift.price() so that Mug.price() doesn't run, but Ribbon.price() does" }, hint: { e: "A price tag remembers the answer after the first time. Where must the ribbon be, to be asked again?", c: "PriceTag returns its saved value from the second call on. Where must Ribbon be, to run again?" }, how: { e: "It puts on a price tag, and a ribbon outside it. When you ask the second time, the tag knows its answer. So the mug isn't asked, but the ribbon still adds 2.", c: "It wraps with PriceTag, then Ribbon, and calls price() twice. The second call stops at saved, so Mug doesn't run, but Ribbon outside it does." },
        ok: x => { const l = x.s.last; return !!l && !!x.s.run && l.outer && l.hit >= 0 && x.s.layers.slice(l.hit + 1).some(y => y.t === "ribbon") && x.acts.length > 0; }, by: { acts: ["off", "tag", "ribbon", "ask", "ask"] } },
    ],
    think: ["Is it still <b>the same kind of thing</b> after you added something? Then wrap it, and give the wrapper the same methods.", "Count the mixes. With 4 extras, each on or off, there are 16 mixes. Wrappers need 4 small classes, not 16.", "Always ask <b>which layer is outside</b>. It works first, and it decides whether the ones inside are asked at all.", "A wrapper must pass on <b>every</b> method of the thing inside. Forget one, and the wrapped object can do less than before."],
    life: ["A coffee with milk and caramel: each extra goes on top of the price of what's already there.", "Programs put a layer that remembers answers around a slow database, and a layer that tries again around a shaky connection.", "Reading a compressed file in Python: one object unpacks, and around it another turns bytes into text."],
    map: [["The mug", "<code>Mug</code>, the real object"], ["A layer", "A decorator: a subclass of <code>Layer</code>"], ["\"What do you cost?\"", "<code>price()</code>, the same in every class"], ["What is inside a layer", "<code>self.inner</code>"], ["Asking what is inside first", "Delegating: <code>self.inner.price()</code>"], ["The price tag that remembers", "A cache, like <code>Cached</code> in the lesson's example"]],
    limit: "In a shop, someone adds up the prices, and no sticker talks to a ribbon. A real price tag can also become wrong when the mug gets more expensive. So can a cache: it needs a rule for when to forget.",
    py: (inp, acts) => { const wr = t => `g.append(${T[t].c}(g[-1])); ids.append("l%d" % n); n += 1`, ask = i => `out.append(${i}.price()); n += 1`;
      return "g, ids, out, n = [Mug()], ['mug'], [], 1\n" + inp.layers.map(wr).concat(Array(inp.asks).fill(ask("g[-1]")), acts.map(a => a === "ask" ? ask("g[-1]") : a === "off" ? "g.pop(); ids.pop()" : T[a] ? `if len(g) < 6${a === "half" ? " and sum(type(x) is HalfPrice for x in g) < 3" : ""}: ${wr(a)}` : `if "${a}" in ids: ${ask(`g[ids.index("${a}")]`)}`)).join("\n") + "\nRESULT = [out, [type(x).__name__ for x in g[1:]], [getattr(x, 'saved', None) for x in g[1:]]]"; },
    out: R => res(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== lld.state ====
{
// State machines: an order card that hangs in exactly one place, next to an old slip with one tick box for each button.
(() => {
  const E = { CREATED: "New", PAID: "Paid", SHIPPED: "On its way", DELIVERED: "Delivered", CANCELLED: "Cancelled" }, POS = { CREATED: [42, 24], PAID: [180, 24], SHIPPED: [318, 24], DELIVERED: [312, 166], CANCELLED: [120, 166] };
  const WALL = { CREATED: [40, 48], PAID: [180, 48], SHIPPED: [314, 48], DELIVERED: [316, 194], CANCELLED: [120, 194] }, PICS = { CREATED: "shop", PAID: "coins", SHIPPED: "truck", DELIVERED: "house", CANCELLED: "hand" };
  const EV = { pay: "Pay", ship: "Send", deliver: "Arrive", cancel: "Cancel" }, FLAG = { pay: "paid", ship: "shipped", deliver: "delivered", cancel: "cancelled" }, FE = { paid: "Paid", shipped: "Sent", delivered: "Arrived", cancelled: "Cancelled" };
  const RULES = { "CREATED:pay": "PAID", "CREATED:cancel": "CANCELLED", "PAID:ship": "SHIPPED", "PAID:cancel": "CANCELLED", "SHIPPED:deliver": "DELIVERED", "SHIPPED:cancel": "CANCELLED" }, ALL = Object.keys(RULES), BASE = ALL.slice(0, 5);
  const c = x => `<code>${x}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], q = w => `"${w}"`;
  const wrong = s => Object.keys(FE).filter(f => s.slip.includes(f) !== s.truth.includes(f)), leave = s => s.rules.filter(r => r.startsWith(s.state + ":"));
  const ONCE = (s, k, x) => { if (s.asked.includes(k)) return null; s.asked.push(k); return x; };
  const CALL = { pay: "The customer pays.", ship: "Someone says: send it.", deliver: "Someone says: it has arrived.", cancel: "The customer calls: cancel it, please." };

  function fire(s, ev, add, o = {}) {
    const f = FLAG[ev], from = s.state, key = from + ":" + ev, to = s.rules.includes(key) ? RULES[key] : null, was = s.slip.includes(f), ways = leave(s).length;
    s.ev = ev; s.edge = ""; s.look = ""; s.msg = { e: "Looking for an arrow…", c: `fire(${q(ev)})` }; if (!was) s.slip.push(f); s.fresh = f;
    const q1 = o.quiz && from === "PAID" && ev === "ship" && ways === 2 ? ONCE(s, "ways", { q: { e: "The card hangs at Paid. How many of the four buttons can move it from here?", c: "state is PAID. How many of the four events have an entry in the table?" }, opts: ["1", "2", "4"], a: 1, why: { e: "Two arrows leave Paid: send and cancel. The other buttons do nothing for now.", c: "Two keys begin with S.PAID: ship and cancel. For the other events, get() finds nothing." } })
      : o.quiz && from === "CANCELLED" && ev === "ship" && !ways ? ONCE(s, "dead", { q: { e: "The order is cancelled. Now somebody says: send it. What will happen to the card?", c: "state is CANCELLED and the event is ship. What will fire() do?" }, opts: [{ e: "It stays, and the shop says no", c: "It raises an error, state stays" }, { e: "It moves to On its way", c: "It sets SHIPPED" }, { e: "It goes back to New", c: "It goes back to CREATED" }], a: 0, why: { e: "No arrow leaves Cancelled, so no button can move the card from there.", c: "No key begins with S.CANCELLED, so get() returns None for every event." } }) : null;
    add([18, 19], s, `${CALL[ev]} ${was ? "The slip has that tick already." : s.hist.length < 2 ? "The slip is ticked at once, but the card first looks at <b>where it is</b>." : "The slip is ticked at once."}${s.hist.length < 2 && !was ? "" : ` Is there an arrow for it at ${q(E[from])}?`}`, `${c(`fire(${q(ev)})`)} looks up ${c(`(S.${from}, ${q(ev)})`)}. ${s.hist.length < 2 ? `Code with flags would set ${c(`is_${f} = True`)}.` : `The flag ${c("is_" + f)} is set.`}`, q1);
    s.ev = "";
    if (ev === "cancel") s.tried.push(to ? from : "no " + from);
    if (!to) {
      const qq = from === "SHIPPED" && ev === "cancel" ? ONCE(s, "late", { q: { e: "The parcel is already on its way, and Cancel was pressed. What happens to the card?", c: "state is SHIPPED and the event is cancel. What does fire() do?" }, opts: [{ e: "It moves to Cancelled", c: "It sets CANCELLED" }, { e: "It goes one step back, to Paid", c: "It goes back to PAID" }, { e: "It stays, and the shop says no", c: "It raises an error, state stays" }], a: 2, why: { e: "No cancel arrow leaves On its way. What isn't drawn isn't allowed.", c: "The table has no key (S.SHIPPED, \"cancel\"), so get() returns None. Nothing is changed." } }) : null;
      s.look = "bad"; s.no++; s.msg = { e: `No. ${EV[ev]} does nothing at ${q(E[from])}`, c: `ValueError: can't ${ev} when ${from}` };
      const bad = wrong(s);
      add([20, 21, 22], s, `No ${q(EV[ev].toLowerCase())} arrow leaves ${q(E[from])}, so the card doesn't move.${bad.length ? ` The slip was less careful: its ${and(bad.map(x => q(FE[x])))} ${bad.length > 1 ? "ticks are" : "tick is"} wrong.` : " The slip is still right, but only by luck."}`, `${c("nxt")} is ${c("None")}, so ${c("fire")} raises before it changes anything.${bad.length ? ` With flags, ${c(bad.map(x => "is_" + x).join(", "))} would now be ${c("True")} and wrong.` : ` The flags are right too, but nothing checked them.`}`, qq); return;
    }
    const pay = ev === "cancel" && from === "PAID", lost = ev === "cancel" && from === "SHIPPED", qr = pay && o.act ? ONCE(s, "refund", { q: { e: "This order is paid. What must happen besides moving the card?", c: "The state is PAID. What else must fire(\"cancel\") do?" }, opts: [{ e: "The money goes back", c: "Refund the payment" }, { e: "Nothing, Cancel is always the same", c: "Nothing, cancel is always the same" }, { e: "The parcel is called back", c: "Stop the delivery" }], a: 0, why: { e: "The same button does more here than at New, because the order has been somewhere else.", c: "The same event needs different work in different states. That's why the state is checked." } })
      : pay && o.quiz ? ONCE(s, "early", { q: { e: "The card hangs at Paid, and the customer cancels. What happens to the card?", c: "state is PAID and the event is cancel. What does fire() do?" }, opts: [{ e: "It stays: what is paid is paid", c: "It raises an error, state stays" }, { e: "It goes back to New", c: "It goes back to CREATED" }, { e: "It moves to Cancelled", c: "It sets CANCELLED" }], a: 2, why: { e: "An arrow for cancel leads from Paid to Cancelled, so this call is allowed.", c: "The table has the key (S.PAID, \"cancel\"), and its value is S.CANCELLED." } }) : null;
    s.state = to; s.hist.push(to); s.truth.push(f); s.edge = key; s.look = "ok"; if (pay) s.back++;
    s.msg = { e: pay ? "Cancelled. Your money comes back" : lost ? "Cancelled, but no money back yet" : `Fine: ${E[to]}`, c: pay ? "refunding payment" : `state is ${to}` };
    const left = leave(s).length, stop = left ? "" : `. No arrow leaves from there, so this is an end.`;
    add([20, 23, ...(pay ? [24] : []), 25, 26], s, pay ? `The arrow is there, so the card moves. This order was paid, so the money goes back too, which a new order doesn't need.` : lost ? `Your new arrow works. But the shop only pays money back for a cancel at Paid, so a new rule needs a second look at the money.` : `There is an arrow, so the card moves to ${q(E[to])}${stop || ". It is there now, and nowhere else."}`,
      pay ? `${c("cancel")} from ${c("PAID")} is allowed, and this state has an extra job: the refund. Then the state changes.` : lost ? `The new entry allows it. But the refund line checks for ${c("S.PAID")}, so it doesn't run: a new transition needs its side effects too.` : `${c("nxt")} is ${c("S." + to)}, so ${c("self.state")} changes and the history grows.${left ? " One field can only hold one state." : " No key begins with this state: it's a final one."}`, qr);
  }
  const fresh = s => { s.no1++; s.state = "CREATED"; s.hist = ["CREATED"]; s.slip = []; s.truth = []; s.fresh = ""; s.edge = ""; s.ev = ""; };
  const res = s => [s.state, s.hist, Object.keys(FE).filter(f => s.slip.includes(f)), s.no, s.back, s.rules.slice().sort()];
  PLAY({
    id: "lld.state",
    name: { e: "Can this order still be cancelled?", c: "An order as a state machine" },
    aim: { e: "See why one card that hangs in one place is safer than four boxes to tick.", c: "See why one state field and a table of allowed steps are safer than four flags." },
    link: { e: "The places on the wall are the states, the buttons are the events. The arrows are the table of allowed steps: no arrow, no move. The slip shows what yes/no flags would do.", c: "state holds exactly one value. TRANSITIONS maps (state, event) to the next state, and what isn't in it is refused. The flags below accept everything." },
    story: { e: "A shop sells kites. It keeps each order twice: as a card that hangs in one place, and as an old slip with four boxes.", c: `${c("TRANSITIONS")} says which event leads where. Below: what four flags would say after the same events.` },
    task: { e: "Find out when the card may move, and when the shop has to say no.", c: "Find out which events fire() accepts, and which it refuses." },
    press: { e: "Press an arrow to take that rule away, and again to bring it back.", c: "Press an arrow to delete its entry from TRANSITIONS, or to add it." },
    watch: { e: "The card and the slip below it. Do the two always tell the same story?", c: "<code>state</code> and the four flags below it. Do they always tell the same story?" },
    got: { e: "What a button does depends on where the card hangs. If no arrow for it leaves from there, the shop says no, and the card stays. And a card hangs in one place, so it can't say two things at once, as four boxes can.", c: "What an event does depends on <code>state</code>. If <code>TRANSITIONS</code> has no entry for that state and event, <code>fire()</code> raises an error and changes nothing. And one field holds one value, so it can't contradict itself, as four flags can." },
    quiz: { q: { e: "A music player has one big button. It starts the music, or it stops it. A song can also end by itself. What must the player look at when you press?", c: "The event <code>\"press\"</code> starts a music player or stops it. A song can also end by itself. What must <code>fire(\"press\")</code> look at?" },
      opts: [{ e: "Whether it is playing now", c: "The state it is in now" }, { e: "What the last press did", c: "What the last press did" }, { e: "How often you have pressed", c: "How many presses came before" }], a: 0,
      why: { e: "The same button does different things, depending on what the player is doing now. Once a song has ended by itself, the last press and the count both give a wrong answer.", c: "The same event leads to different states, depending on <code>self.state</code>. When a song ends by itself, the state changes without a press. Then the last press and the count are both wrong." } },
    start: { first: ["pay", "ship", "cancel", "deliver"] },
    turn: { inp: { first: ["pay", "cancel", "ship"] }, e: "Another order: this customer pays and then cancels. Which calls move the card?", c: "Another order: pay, then cancel, then ship. Which calls does fire() accept?" },
    tries: [
      { n: { e: "Send before paying", c: "ship, pay, ship" }, inp: { first: ["ship", "pay", "ship"] } },
      { n: { e: "Cancel, then pay", c: "cancel, pay" }, inp: { first: ["cancel", "pay"] } },
      { n: { e: "Pay twice", c: "pay, pay" }, inp: { first: ["pay", "pay", "ship"] } },
    ],
    random(r) { return { first: Array.from({ length: 3 + Math.floor(r() * 3) }, () => Object.keys(EV)[Math.floor(r() * 4)]) }; },
    hint: { e: "The buttons are the calls. Press an arrow to take that rule away, or to bring it back.", c: `The buttons call ${c("fire()")}. Press an arrow to delete its entry from ${c("TRANSITIONS")}, or to add it.` },
    code: R`class S(Enum):
    CREATED = auto(); PAID = auto(); SHIPPED = auto()
    DELIVERED = auto(); CANCELLED = auto()

TRANSITIONS = {
    (S.CREATED, "pay"): S.PAID,
    (S.CREATED, "cancel"): S.CANCELLED,
    (S.PAID, "ship"): S.SHIPPED,
    (S.PAID, "cancel"): S.CANCELLED,
    (S.SHIPPED, "deliver"): S.DELIVERED,
}

class Order:
    def __init__(self):
        self.state = S.CREATED
        self.history = [S.CREATED]
    def fire(self, event):
        key = (self.state, event)
        nxt = TRANSITIONS.get(key)
        if nxt is None:
            why = f"can't {event} when {self.state.name}"
            raise ValueError(why)
        if key == (S.PAID, "cancel"):
            print("refunding payment")
        self.state = nxt
        self.history.append(nxt)`,
    run(inp, add) {
      const s = { state: "CREATED", hist: ["CREATED"], slip: [], truth: [], fresh: "", rules: BASE.slice(), ev: "", edge: "", look: "", msg: { e: "A new order for a kite", c: "Order()" }, no: 0, back: 0, no1: 1, tried: [], asked: [] };
      add([15, 16], s, "A new order comes in, and its card hangs at New. The card may move only along an arrow. The slip gets a tick for every call, and it has none yet.", `${c("state")} starts as ${c("S.CREATED")}. The solid arrows in the picture are the entries of ${c("TRANSITIONS")}.`);
      for (const ev of inp.first) fire(s, ev, add, { quiz: true });
      const bad = wrong(s), on = Object.keys(FE).filter(f => s.slip.includes(f)); s.edge = ""; s.fresh = "";
      const qe = s.state === "DELIVERED" ? { q: { e: "The kite is delivered. Which button could still move the card?", c: "state is DELIVERED. Which event would still be accepted?" }, opts: [{ e: "Cancel", c: "cancel" }, { e: "None of them", c: "None of them" }, { e: "Pay", c: "pay" }], a: 1, why: { e: "No arrow leaves Delivered. If the shop wants to take kites back, it has to draw a new one.", c: "No key begins with S.DELIVERED. Returns would need a new event and a new entry." } } : null;
      add(null, s, `${bad.length ? `The slip says ${and(on.map(x => FE[x].toLowerCase()))}${on.length > 1 ? ", all at once" : ""}, and the card says it in one word: ${q(E[s.state])}.` : s.no ? "The card and the slip agree in the end, but only by luck." : "The card and the slip agree, because every call came at a good moment."} The card hangs in one place only, so it can't say two things at once.`, `${bad.length ? `Four flags have 16 mixes, and most make no sense. One ${c("state")} has 5 values, and each is possible.` : s.no ? `The flags agree with ${c("state")} in the end, but nothing made sure of it.` : `The flags agree with ${c("state")}, because no event was refused.`} The table decides, so a wrong step never changes the state.`, qe);
      return res(s);
    },
    act(s, key, add, inp, o) {
      let X = o && o.skipped ? "The calls before that were finished first. " : ""; const put = (l, st, e, x, qq) => { add(l, st, X + e, X + x, qq); X = ""; };
      if (EV[key]) return fire(s, key, put, { act: true });
      s.ev = s.edge = s.look = s.fresh = "";
      if (key === "new") { fresh(s); s.msg = { e: "Another order for a kite", c: "Order()" }; return put([15, 16], s, "The next customer, a new card and a clean slip. The rules on the wall are the same for every order.", `A second ${c("Order")} has its own ${c("state")} and ${c("history")}. The table is shared by all orders.`); }
      const on = s.rules.includes(key), [from, ev] = key.split(":"), to = RULES[key]; s.rules = ALL.filter(r => r === key ? !on : s.rules.includes(r)); const n = s.rules.filter(r => r.startsWith(from + ":")).length;
      s.msg = { e: on ? "One rule less" : "One rule more", c: on ? "entry deleted" : "entry added" };
      put(null, s, on ? `You take away the arrow from ${q(E[from])} to ${q(E[to])}. ${n ? "The other arrows stay as they were." : `Now nothing leaves ${q(E[from])}, so a card that gets there is stuck.`}` : `You draw an arrow: from ${q(E[from])}, ${q(EV[ev].toLowerCase())} now leads to ${q(E[to])}. Nothing else had to change.`,
        on ? `As if you deleted the line ${c(`(S.${from}, ${q(ev)}): S.${to}`)}. ${n ? `${c("fire()")} stays the same.` : `No key begins with ${c("S." + from)} now, so it became a final state.`}` : `As if you added the line ${c(`(S.${from}, ${q(ev)}): S.${to}`)}. ${c("fire()")} stays the same, only the data grew.`);
    },
    acts: () => [{ k: "new", n: { e: "New order", c: "Order()" }, ic: "plus" }, ...["pay", "cancel", "ship", "deliver"].map(k => ({ k, more: k === "ship" || k === "deliver", n: { e: EV[k], c: `"${k}"` } }))],
    draw(s, { code }) {
      const at = k => code ? POS[k] : WALL[k], [x, y] = at(s.state), low = y > 90, dy = code ? 31 : 37, bad = wrong(s).filter(f => !s.ev || f !== s.fresh);          // a new tick isn't judged before the shop has answered
      return [
        { t: "graph", h: code ? 188 : 240, mw: 470, can: code ? "Press an arrow to change the table" : "Press an arrow to change a rule", alt: "Five places for the card, and the arrows between them",
          nodes: [...Object.keys(POS).map(k => { const [a, b] = at(k); return { k, x: a, y: b, v: code ? k : E[k], ...(code ? { box: true, bw: b > 90 ? 90 : 72 } : { pic: PICS[k], ...(b < 90 ? { lab: "top" } : {}) }), cls: k === s.state ? "on" : "" }; }), { k: "card", x, y: low ? y - dy : y + dy, v: code ? "state" : "Order " + s.no1, box: true, bw: 54, cls: "seen" }],
          edges: ALL.map(r => { const [a, ev] = r.split(":"), on = s.rules.includes(r), w = code ? ev : EV[ev].toLowerCase(); return { a, b: RULES[r], k: r, dir: true, ...(r === "SHIPPED:cancel" ? { bend: -34 } : {}), v: on ? w : "no " + w, tap: r, cls: !on ? "dim" : r === s.edge ? "on" : "", lbl: `${E[a]} to ${E[RULES[r]]}, ${EV[ev]}: ${on ? "allowed, press to take it away" : "not allowed, press to allow it"}` }; }) },
        { t: "text", k: "says", more: true, cap: code ? "What fire() did" : "What the shop says", v: code ? s.msg.c : s.msg.e, cls: s.look },
        { t: "vars", k: "slip", cap: code ? "The same with four flags" : "The old slip, four boxes", items: Object.keys(FE).map(f => [code ? "is_" + f : FE[f], code ? (s.slip.includes(f) ? "True" : "False") : s.slip.includes(f) ? "ticked" : "empty", bad.includes(f) ? "bad" : f === s.fresh ? "on" : ""]) },
        { t: "list", k: "hist", kind: "plain", more: true, cap: code ? "history" : "Where the card has been", items: s.hist.map((h, i) => ({ v: code ? h : E[h], k: s.no1 + "h" + i, cls: i === s.hist.length - 1 ? "on" : "" })) },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Press Cancel in three different places on the wall, and get three different results", c: "Fire cancel in CREATED, PAID and SHIPPED: three different results" }, hint: { e: "The example has tried Cancel at \"On its way\". Where else can the card hang when you press it?", c: "The example has fired cancel in SHIPPED. In which other states can you fire it?" }, how: { e: "The example was refused at \"On its way\". Now it cancels a new order, and only the card moves. Then it cancels a paid one, and the money goes back too.", c: "The example raised an error in SHIPPED. Now it fires cancel in CREATED, which only changes the state, and then in PAID, which also refunds the payment." },
        ok: x => ["CREATED", "PAID"].every(k => x.s.tried.includes(k)) && x.s.tried.some(k => k.endsWith("SHIPPED")), by: { acts: ["new", "cancel", "new", "pay", "cancel"] } },
      { n: { e: "The boss changes their mind: cancel an order that is already on its way", c: "Change the table, then cancel an order in state SHIPPED" }, hint: { e: "Look at the line between \"On its way\" and \"Cancelled\". It isn't an arrow yet.", c: "TRANSITIONS has no key (S.SHIPPED, \"cancel\") yet. Find its dashed line in the picture." }, how: { e: "It draws the missing arrow first. Then a new order is paid, sent and cancelled. The card finds an arrow now, so it may move, and nothing else had to change.", c: "It adds (S.SHIPPED, \"cancel\") to the table. Then pay, ship and cancel all find an entry. fire() itself stays the same." },
        ok: x => { const h = x.s.hist; return x.s.state === "CANCELLED" && h[h.length - 2] === "SHIPPED"; }, by: { acts: ["SHIPPED:cancel", "new", "pay", "ship", "cancel"] } },
      { n: { e: "Make Paid a trap: an order gets in, and no button gets it out", c: "Make PAID a final state, with an order in it" }, hint: { e: "A card can only leave along an arrow. How many arrows begin at Paid?", c: "A state is final if no key begins with it. Which keys begin with S.PAID?" }, how: { e: "It takes away both arrows that begin at Paid: send and cancel. Then a new order is paid. Its card hangs at Paid, and no button can move it any more.", c: "It deletes both entries that begin with S.PAID, then pays a new order. Every event finds None now, so PAID has become a final state." },
        ok: x => x.s.state === "PAID" && !leave(x.s).length, by: { acts: ["PAID:ship", "PAID:cancel", "new", "pay"] } },
    ],
    think: ["<b>Draw first.</b> Which places are there, and which arrows? Then ask of every place: what does each button do here?", "If two yes/no notes can say opposite things, use <b>one</b> field that can hold only one value.", "Say no clearly to what isn't allowed. Silence leaves people guessing, and a wrong change is worse.", "When each state has a lot of its own work to do, give each one a class, and let the object pass the call to its current state. That's the State pattern."],
    life: ["A washing machine won't open its door while it runs. The same handle works again when it's done.", "A traffic light goes from one colour to the next in a fixed order. No button makes it show red and green at once.", "In many online shops the cancel button is gone once the parcel is on its way."],
    map: [["The place where the card hangs", "<code>self.state</code>"], ["The arrows on the wall", "The entries of <code>TRANSITIONS</code>"], ["A call: pay, send, cancel", "An event, given to <code>fire()</code>"], ["\"No, not from here\"", "<code>get()</code> gives <code>None</code>, then a <code>ValueError</code>"], ["The old slip with four boxes", "Four flags, such as <code>is_paid</code>"], ["Where the card has been", "<code>self.history</code>"]],
    limit: "The slip here is as careless as it can be: it never checks anything. Real code with flags does have checks, but they are spread over many places, and one is easily forgotten. A real shop must also save the state in its database.",
    pre: "from enum import Enum, auto\nsaid, no = [], [0]\ndef print(x): said.append(x)\ndef flip(a, ev, b):\n    k = (S[a], ev)\n    if k in TRANSITIONS: del TRANSITIONS[k]\n    else: TRANSITIONS[k] = S[b]\ndef go(o, slip, ev):\n    slip.add(ev)\n    try: o.fire(ev)\n    except ValueError: no[0] += 1",
    py: (inp, acts) => "o, slip = Order(), set()\n" + inp.first.concat(acts).map(a => a === "new" ? "o, slip = Order(), set()" : EV[a] ? `go(o, slip, "${a}")` : `flip("${a.split(":")[0]}", "${a.split(":")[1]}", "${RULES[a]}")`).join("\n") + `\nRESULT = [o.state.name, [x.name for x in o.history], [f for e, f in ${JSON.stringify(Object.entries(FLAG))} if e in slip], no[0], len(said), sorted(a.name + ":" + e for a, e in TRANSITIONS)]`,
    out: R => res(R.steps[R.steps.length - 1].s),
  });
})();
}
// ==== lld.adapter ====
// Adapter: Ines always writes the same note; an interpreter turns it into what each mill needs. Leave one translation out and see what breaks.
(() => {
  const NAME = { north: ["north mill", "StripeLike"], south: ["south mill", "PayPalLike"] }, SDK = {
    north: R`class StripeLike:      # their library: we can't change it
    def create_charge(self, cents, currency, source):
        ok = source != "acct_empty"
        self.taken = cents if ok else 0
        word = "succeeded" if ok else "failed"
        return {"id": "ch_1", "status": word, "amount": cents}`,
    south: R`class PayPalLike:      # their library: we can't change it
    def make_payment(self, total_str, account):
        cents = int(total_str.replace(".", ""))
        ok = account != "acct_empty"
        self.taken = cents if ok else 0
        return "PAY-9", "COMPLETED" if ok else "DECLINED"`,
  };
  const has = (inp, k) => inp.parts.includes("name") && inp.parts.includes(k);
  const adapter = inp => inp.mill === "north" ? `class StripeAdapter:   # ours
    def __init__(self, sdk):
        self.sdk = sdk
    def charge(self, amount, account):
        cents = ${has(inp, "units") ? "round(amount * 100)" : "amount"}
        r = self.sdk.create_charge(cents, "usd", account)
        return ${has(inp, "answer") ? `r["status"] == "succeeded", r["id"]` : "r"}` : `class PayPalAdapter:   # ours
    def __init__(self, sdk):
        self.sdk = sdk
    def charge(self, amount, account):
        total = ${has(inp, "units") ? `f"{amount:.2f}"` : "amount"}
        pid, status = self.sdk.make_payment(total, account)
        return ${has(inp, "answer") ? `status == "COMPLETED", pid` : "pid, status"}`;
  const code = inp => `${SDK[inp.mill]}\n\n${has(inp, "name") ? adapter(inp) + "\n\n" : ""}def checkout(gateway, amount, account):
    ok, ref = gateway.charge(amount, account)
    print("paid" if ok else "failed", ref)

def pay(amount, account):
    gateway = ${has(inp, "name") ? `${inp.mill === "north" ? "Stripe" : "PayPal"}Adapter(${NAME[inp.mill][1]}())` : `${NAME[inp.mill][1]}()`}
    checkout(gateway, amount, account)`;

  PLAY({
    id: "lld.adapter",
    name: { e: "Who translates the order?", c: "An adapter between checkout and a library" },
    aim: { e: "See how someone in between makes two sides fit, without a change to either of them.", c: "See how one small class makes a library fit your code, without a change to either." },
    link: { e: "Ines is your own code, the mill is someone else's library, and the interpreter is the adapter between them. The facade, one desk in front of many helpers, isn't in this picture.", c: "checkout() is ours, the library isn't, and the adapter class between them translates names, units and answers. The facade, one method in front of many steps, isn't shown here." },
    story: { e: "Ines orders cloth in metres and wants a yes or no back. The cloth mill abroad does things its own way, so an interpreter helps.", c: "<code>checkout()</code> calls <code>charge(amount, account)</code> and expects <code>(ok, ref)</code>. The library works differently." },
    task: { e: "Find out what the interpreter has to translate, on the way there and back.", c: "Find out what the adapter has to translate, on the way there and back." },
    press: { e: "Press a card to let the interpreter translate that too, or to stop it.", c: "Press a card to put that translation into the adapter, or to take it out." },
    watch: inp => has(inp, "name") ? { e: "The notes left and right of the interpreter. What has changed between them, and what hasn't?", c: "The calls left and right of the adapter. What has changed between them, and what hasn't?" }
      : { e: "Her note on its way to the mill. Does anybody there know what to do with it?", c: `The call on its way to <code>${NAME[inp.mill][1]}</code>. Does that class have a method called <code>charge()</code>?` },
    got: inp => !has(inp, "name") ? { e: "The mill could do the job, and the note was clear. They only speak different languages. You don't have to change either of them: somebody in between who translates is enough.", c: "The library can take payments, but under another name. You don't have to change <code>checkout()</code> or the library: a small class between them, with a method <code>charge()</code>, can translate." }
      : has(inp, "units") && has(inp, "answer") ? { e: "Ines writes the same note as always, and the mill works as always. The words, the number and the answer are all translated in between. For another mill, you only need another interpreter.", c: "<code>checkout()</code> always calls <code>charge()</code>, and the library stays as it is. Names, units and answers are translated in one small class between them. For another library, you write another adapter." }
      : { e: "Translating the words isn't enough. Numbers and answers can also mean something else on the other side. What the interpreter leaves out can end in an error or, worse, in a mistake that nobody notices.", c: "Renaming the method isn't enough: units, formats and answers can differ too. What the adapter leaves out can end in an error or, worse, in a wrong result that nobody notices." },
    quiz: { q: { e: "A weather app shows the wind in kilometres an hour. A new station sends 25, in metres a second. The program in between copies the number. What do people see?", c: "An app expects km/h from <code>wind()</code>. A new sensor measures in m/s and says 25. The adapter returns that number as it is. What does the app show?" },
      opts: [{ e: "More wind than there really is", c: "More wind than there really is" }, { e: "Less wind than there really is", c: "Less wind than there really is" }, { e: "An error message", c: "An error, the units don't match" }], a: 1,
      why: { e: "25 metres a second is a storm: 90 kilometres an hour. The app says 25, which is only a breeze. Nothing breaks, because a number doesn't say what it was measured in. So nobody is warned.", c: "25 m/s is a storm: 90 km/h. The app shows 25 km/h, which is only a breeze. A number carries no unit, so there is no error. The adapter has to multiply by 3.6." } },
    start: { mill: "north", parts: ["name", "units", "answer"], money: "yes", n: 3 },
    inputs: [
      { k: "mill", n: { e: "Cloth from", c: "Library" }, t: "pick", opts: [["north", { e: "North mill", c: "StripeLike" }], ["south", { e: "South mill", c: "PayPalLike" }]] },
      { k: "money", n: { e: "Ines has", c: "account" }, t: "pick", opts: [["yes", { e: "Money", c: "acct_1" }], ["no", { e: "No money", c: "acct_empty" }]] },
      { k: "n", n: { e: "Metres", c: "amount ($)" }, t: "num", min: 1, max: 9 },
    ],
    turn: { inp: { mill: "north", parts: ["name", "answer"], money: "yes", n: 3 }, e: "Now the interpreter doesn't translate the length. What does the mill cut, and what does Ines hear?", c: "Now the adapter passes the amount on as it is. What does the library take, and what is printed?" },
    tries: [
      { n: { e: "No interpreter", c: "No adapter" }, inp: { mill: "north", parts: [], money: "yes", n: 3 } },
      { n: { e: "The mill says no", c: "Payment refused" }, inp: { mill: "north", parts: ["name", "units", "answer"], money: "no", n: 3 } },
    ],
    random(r) { return { mill: r() < .5 ? "north" : "south", parts: ["name", "units", "answer"].filter((k, i) => r() < (i ? .6 : .85)), money: r() < .7 ? "yes" : "no", n: 1 + Math.floor(r() * 9) }; },
    hint: { e: "Press one of the three cards to switch a translation on or off. Then choose the other mill here.", c: "Press a card to put a translation into the adapter or take it out: the code changes too. Then swap the library." },
    code,
    run(inp, add) {
      const { mill, n } = inp, north = mill === "north", on = k => has(inp, k), src = code(inp).split("\n"), L = (...T) => T.map(t => src.findIndex(l => l.includes(t)) + 1);
      const [ME, MC] = NAME[mill], acct = inp.money === "yes" ? "acct_1" : "acct_empty", paid = inp.money === "yes", M = n === 1 ? "1 metre" : n + " metres", D = n === 1 ? "1 dollar" : n + " dollars", all = on("units") && on("answer");
      const s = { rows: [], got: null, told: null, look: "" }, row = (a, b, e, c, x) => s.rows.push({ a, b, e, c, k: "r" + s.rows.length, ...x });
      const id = north ? ["1", "ch_1"] : ["9", "PAY-9"], end = (out) => [out, s.got || 0];
      add(L("gateway = "), s, on("name") ? `Ines orders from the ${ME} today. ${all ? "Her interpreter translates the words, the length and the answer." : "Her interpreter is new, and doesn't translate everything yet."}` : `Ines orders from the ${ME} today, and nobody stands in between.`,
        on("name") ? `<code>pay()</code> wraps a <code>${MC}</code> in the adapter. This is the <b>only</b> line that decides which library is used.` : `<code>pay()</code> hands the <code>${MC}</code> object itself to <code>checkout()</code>.`);
      if (!on("name")) {
        row(0, 2, `Send ${M}`, `charge(${n}, …)`, { cls: "bad", stop: .8 }); row(2, undefined, "What does that say?", "AttributeError", { cls: "bad" }); s.told = ["nothing", "crash"]; s.got = 0; s.look = "bad";
        add(L("    checkout(gateway", "ok, ref ="), s, "Her note is in a language the mill doesn't read, so nothing happens at all. Somebody in between has to translate it.", `<code>${MC}</code> has no method called <code>charge</code>, so this line raises <code>AttributeError</code>. Neither side is wrong: what's missing is a class between them.`,
          { q: { e: "Ines sends her usual note straight to the mill abroad. What happens?", c: `checkout() calls gateway.charge(), and gateway is a ${MC}. What happens?` }, opts: [{ e: "The mill works out what she means", c: "Python picks the closest method" }, { e: "Nothing: they can't read it", c: "An error: it has no charge()" }, { e: "Cloth comes, but the wrong length", c: "It charges the wrong amount" }], a: 1, why: { e: "The mill can do the job. It's only asked in a way it doesn't know.", c: `The library can take payments, but under another name: ${north ? "create_charge" : "make_payment"}. Python never guesses.` } });
        return end("AttributeError");
      }
      row(0, 1, `Send ${M}`, `charge(${n}, …)`);
      add(L("    checkout(gateway", "ok, ref ="), s, "She writes the note she has always written. She doesn't know the mill's language, and she doesn't have to.", `<code>checkout()</code> calls <code>gateway.charge(${n}, "${acct}")</code>. It can't tell which library is behind it.`);
      const sent = north ? (on("units") ? n * 100 : n) : on("units") ? n + ".00" : n;
      row(1, undefined, on("units") ? (north ? `${M} = ${sent} cm` : `${n} → "${sent}"`) : `just "${n}"`, north ? `cents = ${sent}` : `total = ${on("units") ? `"${sent}"` : n}`, { cls: on("units") ? "ok" : "wait" });
      add(L(north ? "cents = " + (on("units") ? "round" : "amount") : "total = "), s,
        on("units") ? (north ? `The north mill measures in <b>centimetres</b>. So the interpreter doesn't only change the words, but the number too: ${M} become${n === 1 ? "s" : ""} ${sent} centimetres.` : `The south mill only reads lengths written with two digits after the point. So the interpreter writes ${sent}.`) : `The interpreter changes the words, but copies the number as it is. Nobody told them that ${north ? "this mill measures in centimetres" : "this mill only reads lengths written like 3.00"}.`,
        on("units") ? (north ? `This library counts in <b>cents</b>: ${D} become${n === 1 ? "s" : ""} <code>${sent}</code>. An adapter translates values, not only names.` : `This library wants the amount as <b>text</b> with two decimals: <code>"${sent}"</code>.`) : north ? `<code>cents = amount</code> looks harmless. But <code>amount</code> is in dollars, and the library counts in cents.` : `<code>total</code> is still the number ${n}, but the library wants text such as <code>"3.00"</code>.`);
      const crash = !north && !on("units"), qUnits = !on("units") ? { q: { e: north ? `The mill reads "Cut ${n}, please". What will it do?` : `The mill reads "${n}", without the ".00" it needs. What will it do?`, c: north ? `create_charge(${n}, …) is about to run. What does the library do?` : `make_payment(${n}, …) is about to run, with a number. What does the library do?` },
        opts: [{ e: `Send ${M}`, c: `Take ${D}` }, { e: north ? "Ask back, because it's so little" : "Refuse to read it", c: north ? "Raise an error" : "Stop with an error" }, { e: `Send only ${n} centimetre${n === 1 ? "" : "s"}`, c: `Take ${n} cent${n === 1 ? "" : "s"}` }], a: north ? 2 : 1, why: north ? { e: "For this mill, a bare number means centimetres. The order looks fine to them, so nobody notices.", c: "The number is allowed, it only means something else. Wrong units don't raise an error." } : { e: "It's annoying, but at least everybody notices at once that something is wrong.", c: "It calls total_str.replace(), and a number has no such method. A loud mistake is easier to find than a quiet one." } } : null;
      row(1, 2, north ? `Cut ${sent}, please` : `Order: ${sent}`, north ? `create_charge(${sent}, …)` : `make_payment(${on("units") ? `"${sent}"` : n}, …)`, { cls: crash ? "bad" : "" });
      if (crash) {
        row(2, undefined, "Can't read this!", "AttributeError", { cls: "bad" }); s.got = 0; s.told = ["nothing", "crash"]; s.look = "bad";
        add(L("= self.sdk.make_payment", "int(total_str"), s, `The mill can't read a plain ${n}, so it stops. Nothing is sent, and Ines gets no answer. At least everybody notices this mistake at once.`, `<code>${n}</code> is an <code>int</code> and has no <code>replace()</code>: <code>AttributeError</code>. At least everybody notices this mistake at once.`, qUnits);
        return end("AttributeError");
      }
      s.got = paid ? (on("units") ? n * 100 : n) : 0; const cm = c => c >= 100 ? (c === 100 ? "1 metre" : c / 100 + " metres") : c === 1 ? "1 centimetre" : c + " centimetres";
      row(2, 1, north ? `Form: ${paid ? "green" : "red"}, 1, ${sent}` : `9, ${paid ? "DONE" : "REFUSED"}`, north ? "{id, status, amount}" : `"PAY-9", "${paid ? "COMPLETED" : "DECLINED"}"`);
      add(north ? L("= self.sdk.create", "ok = source", "self.taken", "word = ", "return {") : L("= self.sdk.make", "int(total_str", "ok = account", "self.taken", 'return "PAY-9"'), s,
        `${paid ? `The mill cuts <b>${cm(s.got)}</b>.` : "Ines has no money there, so the mill cuts nothing."} ${north ? `It answers with a form of three things: a colour (${paid ? "green means yes" : "red means no"}), the order number and the length.` : `It answers in its own way: the order number first, then ${paid ? "DONE" : "REFUSED"}.`}`,
        `${paid ? `The library takes <b>${s.got} cent${s.got === 1 ? "" : "s"}</b>.` : "The account is empty, so the library takes nothing."} ${north ? "Its answer is a dict with three keys" : "Its answer is a tuple with the id first"}, not the <code>(ok, ref)</code> that <code>checkout()</code> expects.`, qUnits);
      const T = on("answer") ? [paid ? "Yes" : "No", paid ? "True" : "False"] : null;
      row(1, 0, T ? `${T[0]}, order ${id[0]}` : north ? "the form, as it is" : `9, ${paid ? "DONE" : "REFUSED"}`, T ? `(${T[1]}, "${id[1]}")` : north ? "{id, status, amount}" : `"PAY-9", "${paid ? "COMPLETED" : "DECLINED"}"`, { cls: T ? "ok" : "wait" });
      add(L("        return " + (north ? "r" : on("answer") ? "status ==" : "pid, status")), s, T ? `The interpreter turns ${north ? "the form" : "that"} into the two things Ines asked for: ${paid ? "yes" : "no"}, and an order number. The answer needs translating as much as the question.` : "The interpreter hands the answer over as it is. Ines expects two things: first yes or no, then an order number.",
        T ? `<code>${north ? `r["status"] == "succeeded"` : `status == "COMPLETED"`}</code> gives <code>${T[1]}</code>. The library's own words and types stop here, and don't reach <code>checkout()</code>.` : `The library's own answer leaks through the adapter. <code>checkout()</code> will unpack it with <code>ok, ref = …</code>.`,
        T && on("units") ? { q: { e: `Next week she wants to order from the ${north ? "south" : "north"} mill instead. What has to be different?`, c: `Next week the shop moves to ${north ? "PayPalLike" : "StripeLike"}. What has to be written or changed?` }, opts: [{ e: "Ines's note", c: "checkout()" }, { e: "The way the new mill works", c: `${north ? "PayPalLike" : "StripeLike"}` }, { e: "Only the interpreter", c: "A new adapter, and one line in pay()" }], a: 2, why: { e: "The note stays the same for ever. For each mill you need somebody who knows its habits.", c: "That's the point of the pattern: what is special about a library lives in one small class." } } : null);
      if (!T && north) {
        row(0, undefined, "What is this?", "ValueError", { cls: "bad" }); s.told = ["a riddle", "crash"]; s.look = "bad";
        add(L("ok, ref ="), s, `Three things on a form, where she expects two: she can't read it. ${paid ? "And the cloth is already on its way, so if she orders again, she pays twice." : "She has no idea that the mill refused."}`, `<code>ok, ref = …</code> can't unpack a dict with three keys: <code>ValueError</code>. ${paid ? "And the money is already taken, so trying again would charge twice." : "Nobody learns that the payment failed."}`,
          { q: { e: "What will Ines make of the form?", c: "ok, ref = {a dict with three keys}. What happens?" }, opts: [{ e: `She can see that it means ${paid ? "yes" : "no"}`, c: `ok becomes the status` }, { e: "She can't read it", c: "ValueError: too many values" }, { e: "She waits for another one", c: "ref becomes None" }], a: 1, why: { e: "She has never seen a form like this. She only knows \"yes or no, and a number\".", c: "Unpacking needs exactly two values. The names of the keys don't matter to it." } });
        return end("ValueError");
      }
      const okay = T ? paid : true, ref = T ? id[1] : paid ? "COMPLETED" : "DECLINED"; s.told = okay ? ["it worked", "paid"] : ["it failed", "failed"]; s.look = (okay === paid) && T && (!paid || s.got === n * 100) ? "ok" : "bad";
      row(0, undefined, okay ? "Great, it worked!" : "So it failed.", `${okay ? "paid" : "failed"} ${ref}`, { cls: s.look });
      const bad = `She looks at the first thing, sees something written there, and takes it for a yes.`;
      add(L('print("paid"'), s, !T ? `${bad} ${paid ? "This time it's true, by pure luck: she would take a refusal for a yes, too." : "But the mill refused! She'll wait for cloth that never comes."}` : !paid ? `The mill's ${north ? "red form" : "REFUSED"} reached Ines as a clear no. She knows what to do, and she didn't have to learn a new language.` : on("units") ? `She has a clear yes, and ${cm(s.got)} ${n === 1 ? "is" : "are"} on the way. Her note was the same as always, and the mill worked as always. Only the interpreter knows what is special about this mill.` : `She was told yes, and ${cm(s.got)} of cloth ${s.got === 1 ? "is" : "are"} coming for her curtains. Nobody made a fuss, so nobody noticed. That's worse than an error.`,
        !T ? `<code>ok</code> is <code>"PAY-9"</code>, and any text that isn't empty counts as true. ${paid ? "It prints the right word by luck: with a declined payment, it would print <code>paid</code> too." : `So it prints <code>paid DECLINED</code>, and no money was taken.`}` : !paid ? `It prints <code>failed ${ref}</code>. A refusal is an ordinary answer here, in the same shape for every library.` : on("units") ? `It prints <code>paid ${ref}</code>, and ${n * 100} cents were taken. Everything that is special about this library stays in the adapter, so <code>checkout()</code> never has to change.` : `It prints <code>paid ${ref}</code>, but only ${s.got} cent${s.got === 1 ? " was" : "s were"} taken. No error, no warning: nobody notices.`,
        on("units") ? (!T ? { q: { e: "What will Ines think?", c: `ok gets "PAY-9" and ref gets "${ref}". What does checkout() print?` }, opts: [{ e: "It worked", c: `paid ${ref}` }, { e: "It failed", c: `failed ${ref}` }, { e: "She can't tell", c: "Nothing, it stops with an error" }], a: 0, why: { e: bad, c: "Two values fit into ok and ref, so there's no error. But ok holds an id, not True or False." } } : null) : { q: { e: "What will Ines believe now?", c: "What does checkout() print?" }, opts: [{ e: "Something went wrong", c: `failed ${ref}` }, { e: okay ? "Everything is fine" : "The mill can't be trusted", c: okay ? `paid ${ref}` : "It stops with an error" }].concat(okay ? [{ e: "She'll measure and find out", c: "It stops with an error" }] : [{ e: "Everything is fine", c: `paid ${ref}` }]), a: okay ? 1 : 0, why: okay ? { e: "The mill said yes, and it did what it was asked. Only the question was wrong.", c: "The library succeeded in charging the wrong amount, so ok is true." } : { e: "The mill said no, and the interpreter passed that on correctly.", c: "The payment was refused, and the adapter reports that correctly." } });
      return end(`${okay ? "paid" : "failed"} ${ref}`);
    },
    draw(s, { inp, code: C }) {
      const north = inp.mill === "north", nm = has(inp, "name"), card = (k, e, c, on, off, pic) => ({ k, tap: k, ...(C ? {} : { pic }), v: C ? c : e, sub: has(inp, k) ? on : off, cls: has(inp, k) ? "on" : "dim", lbl: `${C ? c : e}: ${has(inp, k) ? "switched on, press to take it out" : "missing, press to add it"}` });
      const len = c => C ? `${c} cent${c === 1 ? "" : "s"}` : c >= 100 ? c / 100 + " m" : c + " cm";
      return [
        { t: "cells", cap: C ? "What the adapter translates" : "What the interpreter translates", can: C ? "Press a part to add it or take it out" : "Press a card to switch it on or off", items: [
          card("name", "The words", "method", C ? "renamed" : "translated", C ? "no adapter" : "nobody there", "chat"),
          card("units", "The length", "amount", C ? (north ? "$ to cents" : "to \"3.00\"") : north ? "m to cm" : "3 to 3.00", C ? "as it is" : "just copied", "ruler"),
          card("answer", "The answer", "answer", C ? "(ok, ref)" : "to yes or no", C ? "as it is" : "just copied", "letter")] },
        { t: "seq", rh: 33, mw: 460, alt: "Who says what to whom", who: [C ? "checkout" : "Ines", { v: nm ? (C ? "Adapter" : "Interpreter") : C ? "(none)" : "(nobody)", cls: nm ? "on" : "dim" }, C ? NAME[inp.mill][1] : north ? "North mill" : "South mill"], msgs: s.rows.map(r => ({ a: r.a, b: r.b, v: C ? r.c : r.e, cls: r.cls, stop: r.stop, k: r.k })) },
        { t: "vars", more: true, items: [[C ? "wanted" : "she ordered", len(inp.n * 100)], [C ? "sdk.taken" : "the mill cut", s.got === null ? "…" : s.got ? len(s.got) : "nothing", s.told ? (inp.money === "yes" ? s.got === inp.n * 100 : !s.got) ? "ok" : "bad" : ""], [C ? "printed" : "she was told", s.told ? s.told[C ? 1 : 0] : "…", s.told ? s.look : ""]] },
      ];
    },
    tap(k, s, inp) {
      const P = inp.parts, had = k !== "name" && !P.includes("name");   // a translation needs somebody who does it
      inp.parts = ["name", "units", "answer"].filter(x => x === k ? had || !P.includes(k) : P.includes(x) || had && x === "name");
      return { inp };
    },
    goals: [
      { n: { e: "Change the mill, not the note: get the right length and a clear yes from the south mill", c: "Swap the library: get \"paid PAY-9\" with the full amount taken" }, hint: { e: "The note and the three cards stay as they are. Which other thing can you choose?", c: "checkout() and the three translations stay. Which other thing can you swap?" }, how: { e: "It only chooses the south mill. This mill gets another interpreter, who knows how it writes lengths and how it says yes. Ines's note is the same as before.", c: "It only swaps the library. pay() now uses PayPalAdapter, which knows its text format and its words. checkout() is the same as before." },
        ok: x => x.end && x.result[0] === "paid PAY-9" && x.result[1] === x.inp.n * 100, by: { inp: { mill: "south", parts: ["name", "units", "answer"], money: "yes", n: 3 } } },
      { n: { e: "Get the right length from the north mill, but leave Ines with an answer she can't read", c: "Make StripeLike take the full amount, and let checkout() crash on the answer" }, hint: { e: "Three cards, three translations. Which one is for the way back?", c: "Three parts of the adapter. Which one is for the return value?" }, how: { e: "It switches off \"The answer\". The length is still translated, so the mill cuts 3 metres. But Ines gets the form as it is, with three things, and can't read it.", c: "It takes out the \"answer\" part. The amount is still right, so 300 cents are taken. But checkout() gets a dict with three keys and can't unpack it." },
        ok: x => x.end && x.inp.mill === "north" && x.result[0] === "ValueError" && x.result[1] === x.inp.n * 100, by: { inp: { mill: "north", parts: ["name", "units"], money: "yes", n: 3 } } },
      { n: { e: "The dangerous one: the mill says no, and Ines still believes it worked", c: "Make checkout() print \"paid\" although the payment was refused" }, hint: { e: "Ines takes the first thing she sees for a yes. Which mill puts its order number first?", c: "checkout() tests the first value. Which library returns its id first?" }, how: { e: "The south mill refuses, because Ines has no money, and nobody translates the answer. It begins with the number 9. Ines sees something written there and takes it for a yes.", c: "The south library declines, and the adapter returns (pid, status) as it is. So ok is \"PAY-9\". Text that isn't empty counts as true, so it prints \"paid\"." },
        ok: x => x.end && x.inp.money === "no" && x.result[0].startsWith("paid"), by: { inp: { mill: "south", parts: ["name", "units"], money: "no", n: 3 } } },
    ],
    think: ["Start with the caller: what would it <b>like</b> to say? Write that down as your own interface, then make each library fit it.", "For every adapter ask four things: other <b>names</b>? other <b>units</b>? other <b>answers</b>? other <b>errors</b>?", "Don't edit the library and don't edit the callers. The difference belongs in one small class between them.", "<b>Facade</b> is the neighbour: one simple method in front of <b>many</b> steps, like <code>place(order)</code> for stock, payment and shipping. Adapter makes <b>one</b> thing fit."],
    life: ["A travel plug adapter changes only the shape. It doesn't change the voltage, so some devices still can't be used: the same trap as forgetting the units.", "In 1999 a Mars probe was lost because one program gave numbers in imperial units and another expected metric ones.", "Shops that take several payment companies usually keep one adapter for each."],
    map: [["Ines's note, always the same", "<code>gateway.charge(amount, account)</code>"], ["Ines", "<code>checkout()</code>, the caller"], ["The interpreter", "The adapter class"], ["The mill abroad", "The payment library (<code>sdk</code>)"], ["Metres into centimetres", "<code>round(amount * 100)</code>"], ["The form becomes yes or no", "<code>return status == …, id</code>"], ["Choosing the mill", "The one line in <code>pay()</code>"]],
    limit: "Both libraries are tiny models that take no real money, and \"acct_empty\" is their made-up rule for a refusal. A real adapter also translates the library's errors, and is tested against the real thing.",
    pre: "import io, contextlib",
    py: inp => `made, buf = [], io.StringIO()\n${NAME[inp.mill][1]}.__init__ = lambda self: made.append(self)\ntry:\n    with contextlib.redirect_stdout(buf):\n        pay(${inp.n}, "${inp.money === "yes" ? "acct_1" : "acct_empty"}")\n    out = buf.getvalue().strip()\nexcept Exception as e:\n    out = type(e).__name__\nRESULT = [out, getattr(made[-1], "taken", 0)]`,
  });
})();
// ==== lld.proxy ====
{
// Proxy: a doorkeeper stands in front of a busy director. Four habits to switch on and off, and the same day with each of them.
(() => {
  const NAME = { ada: "Ada", ben: "Ben", eve: "Eve", new: "Change", "-": "Nobody" }, NEXT = ["ada", "ben", "eve", "new", "-"], IN = ["ada", "ben"], c = x => `<code>${x}</code>`, pm = n => n + " pm";
  const START = { parts: ["guard", "lazy", "note", "clear"], day: ["ada", "ada", "eve", "new", "ben", "-"] };
  const on = (inp, k) => inp.parts.includes(k) && (k !== "clear" || inp.parts.includes("note"));
  const code = inp => `ACL = {"ada", "ben"}

class Document:
    def __init__(self):
        sleep(5)          # loading is slow
        self.text = "5 pm"
    def read(self, user):
        sleep(1)          # every look is slow too
        return self.text
    def write(self, text):
        self.text = text

class DocumentProxy:      # the same methods
    def __init__(self):
        self._real${on(inp, "note") ? ", self.saved" : ""} = ${on(inp, "lazy") ? "None" : "Document()"}${on(inp, "note") ? ", None" : ""}
    def real(self):
        if not self._real: self._real = Document()
        return self._real
    def read(self, user):${on(inp, "guard") ? "\n        if user not in ACL:\n            raise PermissionError(user)" : ""}
${on(inp, "note") ? `        if not self.saved: self.saved = self.real().read(user)
        return self.saved` : "        return self.real().read(user)"}
    def write(self, text):
        self.real().write(text)${on(inp, "clear") ? "\n        self.saved = None" : ""}`;
  const times = n => n === 1 ? "once" : n === 2 ? "twice" : n + " times", known = (inp, d) => IN.includes(d) || !on(inp, "guard");

  PLAY({
    id: "lld.proxy",
    name: { e: "Ask the doorkeeper, not the director", c: "A proxy in front of a slow document" },
    aim: { e: "See how someone at the door can guard a busy person and save them work.", c: "See how an object with the same methods controls access to a slow one." },
    link: { e: "Tom is the proxy, the director is the real object. People ask Tom as they would ask her, and he decides what reaches her. Flyweight, one thing shared by many, isn't shown here.", c: "DocumentProxy has the same methods as Document and decides which calls reach it: a check, a lazy start, a cache. Flyweight, one shared object for many, isn't shown here." },
    story: { e: "Actors ask at the stage door: what time do we rehearse? Only the director knows, but Tom at the door decides who disturbs her.", c: `${c("DocumentProxy")} has the same methods as ${c("Document")}. It decides which calls reach the real object.` },
    task: { e: "Find out which questions reach the director, and which ones Tom can answer alone.", c: "Find out which calls reach the Document, and which ones the proxy answers alone." },
    press: { e: "Press one of Tom's four habits to switch it on or off. The same day then starts again.", c: "Press a card to add that part to the proxy or take it out. The same calls then run again." },
    watch: inp => on(inp, "note") ? { e: "Tom's note and the director's plan, under the two pictures. Do they always say the same?", c: `${c("saved")} in the proxy and ${c("text")} in the document. Do they always say the same?` }
      : { e: "How far each question gets. Which ones reach the director, and which ones stop at the door?", c: `How far each ${c("read()")} gets. Which ones reach the ${c("Document")}, and which ones stop at the proxy?` },
    got: inp => on(inp, "clear") ? { e: "You ask Tom exactly as you would ask the director. So he can stand in for her: turn strangers away, and answer from his note. The note is only safe because he tears it up when the plan changes.", c: `The proxy has the same methods as ${c("Document")}, so callers use it in the same way. That lets it answer from ${c("saved")}. It's only safe because ${c("write()")} goes through the proxy too, and clears ${c("saved")}.` }
      : on(inp, "note") ? { e: "You ask Tom exactly as you would ask the director. So he can stand in for her: turn strangers away, and answer from his note. But a note can't know when the plan changes, and from then on it's wrong.", c: `The proxy has the same methods as ${c("Document")}, so callers use it in the same way. That lets it refuse calls and answer from ${c("saved")}. But if ${c("write()")} doesn't clear ${c("saved")}, callers get a stale answer.` }
      : { e: "Everybody asks at the door first, so Tom can decide what reaches the director. With a list, strangers get no further. Without a note, actors disturb her every time, even for the same answer.", c: `Every call meets the proxy first, so it can decide what reaches the ${c("Document")}. With the check, strangers get no further. Without a cache, each allowed call does the slow work again.` },
    quiz: { q: { e: "The time is on Tom's note. He tears it up when he hears of a change. Today the owner phones the director, and nobody tells Tom. What does the next actor hear?", c: `${c("saved")} is filled, and the proxy's ${c("write()")} clears it. Now somebody calls ${c("write()")} on the real ${c("Document")}. What does the proxy's next ${c("read()")} return?` },
      opts: [{ e: "The new time", c: "The new text" }, { e: "No time at all", c: "None" }, { e: "The old time", c: "The old text" }], a: 2,
      why: { e: "This change went past Tom's door. So he never tore up his note, and he doesn't know that it's wrong. A doorkeeper can only look after what comes by his door.", c: `This call went past the proxy, so nothing cleared ${c("saved")}. It's stale, and no line notices. Clearing the cache on a write only works if every write goes through the proxy.` } },
    start: START,
    turn: { inp: { parts: ["guard", "lazy", "note"], day: ["eve", "ben", "ada", "new", "ada", "-"] }, e: "Another day, and Tom has one habit less: he never tears up his note. Who hears what?", c: "Other calls, and write() no longer clears saved. What does each read() return?" },
    tries: [
      { n: { e: "Tom only passes questions on", c: "Only forward calls" }, inp: { parts: [], day: START.day } },
      { n: { e: "A day with only Eve", c: "Only refused calls" }, inp: { parts: ["guard"], day: ["eve", "eve", "-", "-", "-", "-"] } },
      { n: { e: "The plan keeps changing", c: "Many writes" }, inp: { parts: ["guard", "lazy", "note", "clear"], day: ["ada", "ben", "new", "ben", "new", "ada"] } },
    ],
    random(r) { return { parts: ["guard", "lazy", "note", "clear"].filter(() => r() < .6), day: ["ada", ...Array.from({ length: 5 }, () => NEXT[Math.floor(r() * 5)])] }; },
    check: inp => inp.day.every(d => d === "-") ? "Nobody comes today. Press a card in the day to send somebody." : "",
    hint: { e: "Press one of Tom's four habits to switch it on or off. In <b>Details</b> you can also change who comes to the door.", c: "Press a card to add that part to the proxy or take it out: the code changes too. In <b>Details</b> you can also change the calls." },
    code,
    run(inp, add) {
      const src = code(inp).split("\n"), P = src.findIndex(l => l.startsWith("class DocumentProxy")), L = (...T) => T.map(t => { const p = t[0] === "!"; return src.findIndex((l, i) => (p ? i < P : i > P) && l.includes(p ? t.slice(1) : t)) + 1; }).filter(Boolean);
      const lazy = on(inp, "lazy"), guard = on(inp, "guard"), note = on(inp, "note"), clear = on(inp, "clear");
      const s = { i: -1, who: "", here: !lazy, plan: 5, saved: 0, msgs: [], heard: [], asks: 0, loads: lazy ? 0 : 1, stale: 0, leaks: 0, look: "" }; let m = 0, asked = {};
      const send = (a, b, v, cls, stop) => { s.msgs = [{ k: "m" + m++, a, b, v, cls, stop }]; }, once = (k, q) => asked[k] ? null : (asked[k] = 1, q);
      const load = why => { s.here = true; s.loads++; send("real", "door", { e: "Coming!", c: "Document()" });
        add(L("if not self._real", "!sleep(5)", "!self.text ="), s, `${why} So Tom calls the director, and she takes the long train ride in. From now on she sits upstairs.`, `${c("_real")} is still ${c("None")}, so ${c("real()")} creates the ${c("Document")} now. This slow step happens once, at the first use.`); };
      add(L("self._real"), s, lazy ? "The stage door opens. The director is still at home, because nobody has asked anything yet." : "The stage door opens. The director took the long train ride in already, in case somebody asks.",
        lazy ? `The proxy is ready at once. ${c("_real")} is ${c("None")}: nothing slow has happened yet.` : `The proxy creates the ${c("Document")} straight away, and that takes long. Nobody knows yet if it will be used.`);
      inp.day.forEach((d, i) => {
        if (d === "-") return;
        const N = NAME[d]; s.i = i; s.look = "";
        if (d === "new") {
          s.who = "new"; const t = s.plan + 1; send("who", "door", { e: `Now ${pm(t)}!`, c: `write("${pm(t)}")` });
          add(L("self.real().write"), s, `The owner of the hall phones: rehearse one hour later. ${s.here ? "Tom has to tell the director." : "Tom has to tell the director, and she isn't here."}`, `Somebody calls ${c(`write("${pm(t)}")`)} on the proxy. It has to forward this too: a proxy needs <b>all</b> the methods of the real object.`);
          if (!s.here) load("Only she can change the plan.");
          s.plan = t; const had = s.saved; if (clear) s.saved = 0; send("door", "real", { e: pm(t), c: `write("${pm(t)}")` });
          add(L("self.real().write", "!self.text = text").concat(clear ? [src.length] : []), s, `She writes ${pm(t)} into her plan. ${!note ? "Tom keeps no note, so there's nothing else to do." : clear ? had ? "Tom <b>tears up his note</b>, because it can't be right any more." : "Tom has no note to tear up yet." : had ? `Look at Tom's note: it still says ${pm(had)}.` : "Tom has no note yet, so nothing can be out of date."}`,
            `The real object now holds ${c(`"${pm(t)}"`)}. ${!note ? "Without a cache, nothing else can be out of date." : clear ? `${c("self.saved = None")} throws the cached answer away, so the next ${c("read")} must fetch a new one.` : had ? `But ${c("saved")} is still ${c(`"${pm(had)}"`)}: no line in ${c("write")} touches it.` : `${c("saved")} is empty, so nothing is out of date yet.`}`);
          s.heard.push(null); return;
        }
        s.who = d; send("who", "door", { e: "What time?", c: `read("${d}")` });
        const actor = IN.includes(d), old = s.saved && s.saved !== s.plan;
        add(L(...(guard ? ["if user not in"] : []), ...(guard && !actor ? [] : note ? ["if not self.saved"] : ["return self.real().read"])), s, `${N} ${actor ? "is in the play" : "is <b>not</b> in the play, only curious"}, and asks. ${guard ? "Tom looks at his list of actors first." : "Tom has no list, so he doesn't check who it is."}`,
          guard ? `${c(`read("${d}")`)} arrives at the proxy. First it checks if ${c(`"${d}"`)} is in ${c("ACL")}.` : `${c(`read("${d}")`)} arrives at the proxy. No line here checks who ${c("user")} is.`,
          !guard && !actor ? once("eve", { q: { e: "Next comes Eve, who isn't in the play. What will Tom do without a list?", c: 'Next: read("eve"). Eve isn\'t in ACL, and the check is switched off. What happens?' }, opts: [{ e: "He answers like for everybody else", c: "It returns the text, as always" }, { e: "He sees that something is wrong", c: "It raises PermissionError" }, { e: "He sends Eve up to the director", c: "The Document refuses" }], a: 0, why: { e: "Tom only does what his habits tell him. Without a list, everybody looks the same.", c: "ACL is only data. If no line looks at it, it protects nothing." } })
          : !note && s.asks === 1 && !s.heard.includes(null) ? once("twice", { q: { e: `${N} asks what somebody asked before. Tom wrote nothing down. What now?`, c: `read("${d}") asks for the same text again, and nothing is cached. What happens?` }, opts: [{ e: "He answers from memory", c: "Python remembers the answer" }, { e: "He disturbs the director again", c: "Document.read() runs again" }, { e: `He sends ${N} to the first one who asked`, c: "The first caller's text is shared" }], a: 1, why: { e: "The answer hasn't changed, but Tom has no way to know it. So she is disturbed for nothing.", c: "Without saved, every call is forwarded, and the slow work is done each time." } }) : null);
        if (!known(inp, d)) {
          send("door", "who", { e: "Sorry, no", c: "PermissionError" }, "bad"); s.heard.push("no"); s.look = "ok";
          add(L("raise Perm"), s, `Eve isn't on the list, so Tom says no. ${s.here ? "The director upstairs doesn't even notice." : "The director can stay at home."}`, `${c("PermissionError")} is raised before any other line runs. The real ${c("Document")} has no idea that somebody tried.`,
            once("eve", { q: { e: "Eve isn't on the list. What does the director notice of this?", c: 'What does the real Document see of read("eve")?' }, opts: [{ e: "She is asked and says no", c: "It gets the call and refuses" }, { e: "Nothing at all", c: "Nothing at all" }, { e: "Tom asks her if it's all right", c: "It is asked for permission" }], a: 1, why: { e: "The check is done at the door. A no costs the director no time.", c: "The check comes first in the proxy. A refused call is never forwarded." } })); return;
        }
        let q = null, fresh = false;
        if (note && s.saved) q = old ? once("old", { q: { e: `The plan says ${pm(s.plan)}, and Tom's note says ${pm(s.saved)}. What will ${N} hear?`, c: `text is "${pm(s.plan)}" and saved is "${pm(s.saved)}". What does read("${d}") return?` }, opts: [{ e: pm(s.plan) + ", Tom asks to be sure", c: `"${pm(s.plan)}", it checks first` }, { e: pm(s.saved) + ", from the note", c: `"${pm(s.saved)}", from saved` }, { e: "Nothing, Tom sees the mistake", c: "An error, they don't match" }], a: 1, why: { e: "Tom has a note, so he doesn't ask. A note can't know that it's out of date.", c: "saved isn't empty, so the real object is never asked. A cache doesn't notice that it's old." } })
          : once("again", { q: { e: `The director answered this question before. Will ${N}'s question disturb her again?`, c: `saved is "${pm(s.saved)}". Does this read() reach the Document?` }, opts: [{ e: "Yes, every question goes to her", c: "Yes, every call is forwarded" }, { e: `Only if ${N} insists`, c: "Only if the user is new" }, { e: "No, Tom has written it down", c: "No, saved is returned" }], a: 2, why: { e: "The answer is on Tom's note. The same question needs no second walk upstairs.", c: "saved isn't empty, so the line that calls the real object is skipped." } });
        if (!note || !s.saved) {
          if (!s.here) load("Only the director knows.");
          s.asks++; send("door", "real", { e: "What time?", c: `read("${d}")` }); fresh = true;
          add(L(note ? "if not self.saved" : "return self.real().read").concat(L("!sleep(1)", "!return self.text")), s, note && s.asks > 1 ? `Tom has no note now, so he goes upstairs and asks the director again. This time the answer is a new one.` : `Tom goes upstairs and disturbs the director. ${note ? "It would be a pity to do this again for the same answer." : "He will do the same for the next person."}`, note && s.asks > 1 ? `${c("saved")} is ${c("None")} again, so the call is forwarded to ${c("Document.read()")}. It brings back the new text.` : `The call is forwarded: ${c("Document.read()")} does its slow work. ${note ? `The answer goes into ${c("saved")}.` : "Nothing keeps the answer, so the next call does it all again."}`);
          if (note) s.saved = s.plan;
        }
        const v = note ? s.saved : s.plan, bad = v !== s.plan; if (bad) s.stale++; if (!actor) s.leaks++; s.look = bad || !actor ? "bad" : "ok"; s.heard.push(pm(v)); send("door", "who", { e: pm(v), c: `"${pm(v)}"` }, s.look);
        add(L(note ? "return self.saved" : "return self.real().read"), s, bad ? actor ? `${N} hears ${pm(v)} from the note, and will come ${s.plan - v > 1 ? s.plan - v + " hours" : "an hour"} too early. Tom was quick, and <b>wrong</b>.` : `Eve hears ${pm(v)} from the note. That's out of date, and Eve shouldn't hear anything at all.` : !actor ? `Eve gets the answer like everybody else. The plan was only for the actors, but nobody checked.` : fresh ? `${N} gets the answer. ${note ? "Tom also writes it on a note for the next one who asks." : "Tom doesn't write it down."}` : `Tom reads it from his note. The director isn't disturbed, and ${N} can't tell the difference.`,
          bad ? `The proxy returns the cached ${c(`"${pm(v)}"`)} although the document says ${c(`"${pm(s.plan)}"`)}. This is a <b>stale</b> answer: ${c("write")} never cleared the cache.` : !actor ? `The caller isn't in ${c("ACL")} and still gets ${c(`"${pm(v)}"`)}. Without the check, the proxy hands out everything.` : fresh ? `The caller gets ${c(`"${pm(v)}"`)}. ${note ? `${c("saved")} now holds it too, for the next call.` : "It looks the same as an answer from the real object."}` : `${c("saved")} is returned, and the slow object isn't touched. The caller can't tell the difference.`, q);
      });
      s.i = -1; s.who = ""; s.msgs = []; s.look = "";
      const reads = inp.day.filter(d => d !== "-" && d !== "new" && known(inp, d)).length, D = `The director was asked ${s.asks ? times(s.asks) : "nothing"} today.`, DC = `${c("Document.read()")} ${s.asks ? "ran " + times(s.asks) : "didn't run"}.`;
      const T = s.leaks ? [`${D} But Eve knows the plan now, because Tom doesn't look at a list before he answers.`, `${DC} But a user outside ${c("ACL")} got the text, because no line checks the user.`]
        : s.stale ? [`${D} But an old time was given out ${times(s.stale)}. A note is only safe if Tom tears it up as soon as the plan changes.`, `${DC} But ${s.stale === 1 ? "one answer was" : s.stale + " answers were"} stale. A cache is only safe if ${c("write")} empties it.`]
        : !lazy && !s.asks && !inp.day.includes("new") ? [`The director came all the way for nothing: nobody needed her.`, `The slow ${c("Document()")} was created and never used. A lazy proxy would have waited for the first use.`]
        : !note && reads > 1 ? [`${D} Tom wrote nothing down, so he had to go upstairs again for every actor.`, `${DC} Nothing was cached, so every allowed call did the slow work again.`]
        : !s.loads ? ["The director stayed at home all day, and nobody missed her. Tom could deal with everybody on his own.", `The ${c("Document")} was never created, and no caller noticed. The proxy answered alone.`]
        : !s.heard.some(x => x) ? ["Nobody asked for the time today, the plan only changed. So everything went through to the director.", `Only ${c("write")} was called, and every call reached the ${c("Document")}.`]
        : [`${D} Everybody asked Tom, and everybody heard what they should. He only disturbed her when he didn't know the answer himself.`, `${DC} Every caller got what they should, through the same ${c("read()")}. The real object only worked when the proxy had no answer.`];
      add(null, s, T[0], T[1]);
      return [s.heard.filter(x => x), s.loads, s.asks];
    },
    draw(s, { inp, code: C }) {
      const h = (k, e, cc, y, n, pic) => { const o = on(inp, k); return { k, tap: k, ...(C ? {} : { pic }), v: C ? cc : e, sub: o ? y : n, cls: o ? "on" : "dim", lbl: `${C ? cc : e}: ${o ? "on, press to switch off" : "off, press to switch on"}` }; };
      const Y = C ? 54 : 64, pic = p => C ? {} : { pic: p };
      let r = 0; const res = inp.day.map(d => d === "-" ? "" : s.heard[r++]), done = i => inp.day.slice(0, i + 1).filter(d => d !== "-").length <= s.heard.length;
      return [
        { t: "cells", k: "habits", cap: C ? "What the proxy does" : "Tom's habits", can: C ? "Press a part to add it or take it out" : "Press a habit to switch it on or off", items: [
          h("guard", "List", "guard", C ? "check ACL" : "actors only", C ? "no check" : "lets all in", "checklist"), h("lazy", "Call her", "lazy", C ? "if used" : "if needed", C ? "at once" : "every day", "call"),
          h("note", "Note", "cache", C ? "saved" : "writes it", C ? "no cache" : "asks again", "notebook"), h("clear", "New plan", "clear", C ? "on write" : "tears note", C ? "not done" : "keeps note", "calendar")] },
        { t: "graph", k: "door", h: C ? 92 : 138, mw: 460, alt: "The visitor, the doorkeeper and the director", nodes: [
          { k: "who", x: 44, y: Y, ...pic({ ben: "man", new: "call" }[s.who] || "person"), v: s.who === "new" ? (C ? "owner" : "Owner") : s.who ? (C ? s.who : NAME[s.who]) : C ? "caller" : "Visitor", box: true, bw: 70, cls: s.who ? "on" : "dim" },
          { k: "door", x: 178, y: Y, ...pic("worker"), v: C ? "Proxy" : "Tom", box: true, bw: 70, cls: s.msgs.length ? "on" : "", sub: on(inp, "note") ? (C ? `saved: ${s.saved ? pm(s.saved) : "None"}` : s.saved ? "his note: " + pm(s.saved) : "no note yet") : C ? "no cache" : "keeps no note" },
          { k: "real", x: 312, y: Y, ...pic(s.here ? "woman" : "house"), v: C ? "Document" : "Director", box: true, bw: 84, cls: s.here ? s.msgs.some(m => m.a === "real" || m.b === "real") ? "on" : "" : "dim", sub: s.here ? (C ? "text: " : "her plan: ") + pm(s.plan) : C ? "None" : "at home" },
          ...[["who", 44], ["door", 178], ["real", 312]].map(([k, x]) => ({ k: k + "2", x, y: 16, v: "", hide: true }))],   // what is said floats above the boxes
          edges: [{ a: "who", b: "door" }, { a: "door", b: "real", cls: s.here ? "" : "dim" }], msgs: s.msgs.map(m => ({ ...m, a: m.a + "2", b: m.b + "2", v: C ? m.v.c : m.v.e })) },
        { t: "cells", k: "day", more: true, cap: C ? "The calls" : "The day", can: C ? "Press a call to change it" : "Press a card to change who comes", items: inp.day.map((d, i) => ({ v: C ? { new: "write", "-": "none" }[d] || d : d === "new" ? "Later" : d === "-" ? "None" : NAME[d], sub: d === "-" ? "" : done(i) ? res[i] ? res[i] : "done" : "…", tap: "d" + i, lbl: `Card ${i + 1}: ${d === "new" ? "the plan changes to an hour later" : NAME[d]}. Press to change`, cls: i === s.i ? "on" : d === "-" ? "dim" : done(i) ? "seen" : "" })) },
        { t: "vars", k: "sum", more: true, items: [[C ? "loads" : "she came in", C ? s.loads : s.loads ? "yes" : "no"], [C ? "real reads" : "she was asked", C ? s.asks : s.asks + "×"], [C ? "stale" : "old answers", s.stale, s.stale ? "bad" : ""], [C ? "leaked" : "told a stranger", s.leaks, s.leaks ? "bad" : ""]] },
      ];
    },
    tap(k, s, inp) {
      if (k[0] === "d") { const i = +k.slice(1); inp.day = inp.day.map((d, j) => j === i ? NEXT[(NEXT.indexOf(d) + 1) % 5] : d); return { inp }; }
      const was = on(inp, k), P = new Set(inp.parts); if (was) P.delete(k); else P.add(k);
      if (k === "note" && was) P.delete("clear"); if (k === "clear" && !was) P.add("note");   // tearing up a note needs a note
      inp.parts = ["guard", "lazy", "note", "clear"].filter(x => P.has(x)); return { inp };
    },
    goals: [
      { n: { e: "On the same day as in the example, make Tom disturb the director three times, and tell Eve nothing", c: "The starting calls: 3 real reads, nothing leaked" }, hint: { e: "The director was asked twice. Which habit saved her one of Ada's questions?", c: "Document.read() ran twice. Which part of the proxy saved one call?" }, how: { e: "It switches off the note. Now Tom has to go upstairs for each of the three questions, even when Ada asks the same thing twice. The list still stops Eve at the door.", c: "It takes out the cache. Now every allowed read() is forwarded: ada, ada and ben, so 3. The check still stops eve before that." },
        ok: x => x.end && x.inp.day.join() === START.day.join() && !x.s.leaks && x.s.asks === 3, by: { inp: { parts: ["guard", "lazy"], day: START.day } } },
      { n: { e: "Two or more people come to the door, and the director still never leaves home", c: "At least two calls, and the Document is never created" }, hint: { e: "Who never gets as far as the director? In \"The day\" you can choose who comes.", c: "Which caller never gets past the check? In \"The calls\" you can choose the users." }, how: { e: "It sends Eve twice, and nobody else. Tom says no at the door, so he never has to call the director. She only comes when somebody needs her.", c: "Only eve calls read(). The check refuses both calls before real() runs, so Document() is never created." },
        ok: x => x.end && !x.s.loads && x.inp.day.filter(d => d !== "-").length > 1, by: { inp: { parts: ["guard", "lazy", "note"], day: ["eve", "eve", "-", "-", "-", "-"] } } },
      { n: { e: "Tom keeps a note and nobody gets an old answer. Still, three actors ask and she is disturbed three times", c: "Keep the cache, get nothing stale, and still 3 real reads for 3 allowed reads" }, hint: { e: "When does Tom have to throw his note away? Look at \"The day\".", c: "When is saved set back to None? Look at \"The calls\"." }, how: { e: "It changes the plan after each question. Tom tears up his note each time, so he has to ask her again for the next actor. The note is right, but it saves nothing.", c: "It puts a write() between the reads. Each one clears saved, so each read() must be forwarded again. The cache is correct, but it saves nothing." },
        ok: x => x.end && on(x.inp, "note") && !x.s.stale && x.s.asks === 3 && x.inp.day.filter(d => IN.includes(d)).length === 3 && !x.s.leaks, by: { inp: { parts: ["guard", "lazy", "note", "clear"], day: ["ada", "new", "ben", "new", "ada", "-"] } } },
    ],
    think: ["Ask what is <b>slow, rare or private</b> about the real object. That tells you which kind of stand-in you need: lazy, caching or protecting.", "Every time you keep a copy of an answer, ask at once: <b>when does it become wrong, and who throws it away?</b>", "A proxy keeps the same methods and decides about <b>access</b>. A decorator looks alike in code, but its aim is to add behaviour.", "<b>Flyweight</b> is the other idea in this lesson: a million trees in a game share one model for each kind of tree, and each tree keeps only its own place."],
    life: ["Many web pages load a picture only when you scroll near it. An empty box stands in for it until then.", "Your browser keeps copies of pages and pictures. That's why you sometimes see an old version until you reload.", "A program that calls another computer often uses a local stand-in object that sends the call over the network."],
    map: [["The director", "<code>Document</code>, the real object"], ["Tom at the stage door", "<code>DocumentProxy</code>"], ["\"What time?\", asked the same way of both", "The same method <code>read(user)</code>"], ["The list of actors", "<code>ACL</code> (a protection proxy)"], ["She comes in only when needed", "<code>_real</code> starts as <code>None</code> (a virtual, or lazy, proxy)"], ["Tom's note", "<code>self.saved</code> (a caching proxy)"], ["Tearing up the note", "<code>self.saved = None</code> in <code>write</code>"]],
    limit: "The two <code>sleep</code> lines stand for slow work, and their numbers are invented. One proxy does three jobs here so that you can compare them. Real code often gives each job its own class, and also decides who may <code>write</code>.",
    pre: "naps, heard = [], []\ndef sleep(n): naps.append(n)\ndef ask(p, user):\n    try: heard.append(p.read(user))\n    except PermissionError: heard.append('no')",
    py: inp => { let t = 5; return "p = DocumentProxy()\n" + inp.day.filter(d => d !== "-").map(d => d === "new" ? `p.write("${pm(++t)}")` : `ask(p, "${d}")`).join("\n") + "\nRESULT = [heard, naps.count(5), naps.count(1)]"; },
  });
})();
}
