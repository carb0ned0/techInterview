// ==== lld.approach ====
// The seven steps of an LLD interview: press sentences in the order you'd say them. Work done on a guess is thrown away when the answer comes.
(() => {
  // place in the plan, minutes, what it rests on, [short name], [sentence], [what you get out of it]
  const S = {
    req: { n: 1, t: 5, on: [], name: ["Ask", "Requirements"], v: ["\"How many are you? Do you want to sit in it or lie down?\"", "\"Cars only, or vans too? Can we leave out online booking?\""], got: ["Five cousins, and they want to lie down. Everything after this depends on it.", "Cars and vans, one entry, no online booking. Now you both mean the same parking lot."] },
    ent: { n: 2, t: 2, on: ["req"], name: ["List", "Entities"], v: ["\"We need blankets, chairs and a lamp.\"", "\"My nouns: lot, floor, spot, ticket.\""], got: ["A short list, made for five people. You won't fetch things that nobody needs.", "The nouns become your classes. A detail like colour is only a field of one of them."] },
    rel: { n: 3, t: 3, on: ["ent"], name: ["Connect", "Relationships"], v: ["\"The chairs hold up the big blanket.\"", "\"A lot has floors, a floor has spots.\""], got: ["Every thing has its place and its job, so nothing hangs in the air later.", "You settle who owns whom, and each class gets one clear job."] },
    api: { n: 4, t: 5, on: ["ent"], name: ["Use", "APIs"], v: ["\"You come in here, on this side.\"", "\"park(vehicle) gives back a ticket.\""], got: ["You know how people will use it before you build it. Moving a door later is much harder.", "The verbs become methods: what goes in, what comes out, what can go wrong."] },
    pat: { n: 5, t: 5, on: ["rel", "api"], name: ["Trick", "Patterns"], v: ["\"The roof has to come off again, so pegs are better than tape.\"", "\"Prices will change, so I'd make pricing a Strategy.\""], got: ["You chose a trick you know because there is a reason for it. A trick without a reason only costs time.", "The word \"so\" matters: the pattern solves a problem you really have. Without one, leave it out."] },
    code: { n: 6, t: 15, on: ["pat"], name: ["Build", "Code"], v: ["\"I'm building the big room now.\"", "\"I'll write park() and unpark() first.\""], got: ["The big room stands. One room you can use is better than three half-finished ones.", "The main flow runs from start to end. That's worth more than five half-finished classes."] },
    walk: { n: 7, t: 5, on: ["code"], name: ["Try out", "Walk through"], v: ["\"Everybody in! Does it hold? What else would you like?\"", "\"Let me follow one van through it. What should we add?\""], got: ["It holds. They ask for a window, and that's one peg more, not a new fort.", "You trace one van through the code. A new wish, like charging spots, lands in one place."] },
  };
  const IDS = Object.keys(S), SHOWN = ["code", "ent", "walk", "api", "req", "pat", "rel"], END = 45;   // SHOWN: the order on screen gives nothing away
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], nm = (L, c) => and(L.map(k => c ? S[k].name[1] : `"${S[k].name[0]}"`)), mins = n => n + (n === 1 ? " minute" : " minutes");
  const rests = (k, on) => S[k].on.some(x => x === on || rests(x, on)), lost = s => s.bars.filter(b => b.st === "gone").reduce((a, b) => a + b.b - b.a, 0), fresh = s => Object.assign(s, { t: 0, kept: [], guess: [], bars: [], over: false, done: false, now: null, order: [] });

  function press(s, k, add, ex) {
    let pre = ["", ""]; const x = S[k];
    if (k === "again") { fresh(s); add(null, s, "The clock is back at 45 minutes, and the floor is empty. What do you say first?", "A new interview: 45 minutes, an empty page. Which sentence comes first?"); return; }
    if (s.over || s.done) { fresh(s); pre = ["A new try, with 45 minutes again. ", "A new interview, with 45 minutes again. "]; }
    if (s.kept.includes(k)) { s.now = k; add(null, s, `You've done "${x.name[0]}", and it still fits. Choose a sentence you haven't used yet.`, `Step ${x.n}, ${x.name[1]}, is done and still holds. Choose a sentence you haven't used yet.`); return; }
    const need = x.on.filter(y => !s.kept.includes(y)), base = IDS.filter(y => !s.kept.includes(y) && rests(k, y) && S[y].on.every(z => s.kept.includes(z)))[0];
    if (s.guess.includes(k)) { s.now = k; add(null, s, `You have a guess for this one already, and guessing twice doesn't help. First find out what it rests on: "${S[base].name[0]}" is still open.`, `You already have a guess here. It becomes solid only after what it rests on, and ${S[base].name[1]} is still open.`); return; }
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
        pre[1] + (s.done ? `${x.got[1]} All seven steps hold${lost(s) ? `, with ${mins(lost(s))} lost on guesses` : ""}. ${s.t < END ? `${mins(END - s.t)} left for questions.` : "No time left for questions."}` : !ok ? `${S[base].name[1]} ${["ent", "rel", "req", "api", "pat"].includes(base) ? "are" : "is"} still open, so this rests on a <b>guess</b>. ${s.guess.length > 1 ? "That's one more thing you may have to redo." : "It may have to be done again."}` : gone.length ? `${x.got[1]} ${gone.length > 2 ? `${gone.length} steps` : nm(gone, 1)} rested on a guess that turns out wrong: ${mins(cost)} thrown away.` : x.got[1]), q);
    }
  }
  // pressed before the example was over: it is finished first, and the learner is told so
  const after = add => { let n = 0; return (l, s, e, c, q) => add(l, s, (n ? "" : "First the example went on to its end. ") + e, (n++ ? "" : "First the example ran to its end. ") + c, q); };
  const outOf = s => ({ kept: s.kept, used: s.t, lost: lost(s), done: s.done });
  const RIGHT = ["req", "ent", "rel", "api", "pat", "code", "walk"];
  PLAY({
    id: "lld.approach",
    name: { e: "45 minutes to build a blanket fort: what comes first?", c: "Seven steps, 45 minutes" },
    story: { e: "Your little cousins come in 45 minutes and want a blanket fort. You could start building right now. Watch what happens then, and after that press the sentences in a better order.", c: "\"Design a parking lot.\" You have 45 minutes. This candidate starts typing at once. Watch where the time goes, then run the interview yourself: press the sentences in the order you'd say them." },
    second: ["Interview", "speak"],
    start: { first: ["code", "req", "ent", "rel", "api", "pat", "code"] },
    tries: [
      { n: { e: "Ask, then build at once", c: "Ask, then code at once" }, inp: { first: ["req", "code", "ent"] } },
      { n: { e: "Plan first, ask later", c: "Design first, ask later" }, inp: { first: ["ent", "rel", "api", "req"] } },
    ],
    hint: { e: "Press a sentence to say it and do that step. When the time is up, the next press starts a new try.", c: "Press a sentence to say it and do that step. After the end, the next press starts a new interview." },
    run({ first }, add) {
      const s = fresh({ id: 0 });
      add(null, s, "Seven sentences, seven steps. Some only make sense after others, and the clock doesn't wait.", "Seven sentences, one for each step of the interview. They are mixed up: finding the order is your job.");
      for (const k of first) press(s, k, add, true);
      if (s.over) { s.now = null; add(null, s, "The fort wasn't too hard. The time went into work that had to be done twice. Now you: press the sentence you'd say <b>first</b>.", "The design was fine, but it came after the code. Now it's your interview: press the sentence you'd say <b>first</b>.",
        { q: { e: "The fort isn't finished. Which minutes were the mistake?", c: "The code isn't finished. Which minutes were the mistake?" }, opts: [{ e: "The first 15, building on a guess", c: "The first 15, coding on a guess" }, { e: "The 20 in the middle, all that asking and planning", c: "The 20 in the middle, all those questions and that design" }, { e: "The last 10, because building was too slow", c: "The last 10, because the typing was too slow" }], a: 0, why: { e: "Asking and planning took 20 minutes, and building needs 15. That fits into 45, if nothing is built twice.", c: "Questions and design took 20 minutes, and the code needs 15. That fits into 45, if nothing is written twice." } }); }
      return outOf(s);
    },
    act: (s, key, add, inp, { skipped }) => press(s, key, skipped && !s.over && !s.done && key !== "again" ? after(add) : add, false),
    acts: s => [{ k: "again", n: { e: "New try", c: "New interview" }, ic: "reset", off: !s.t }],
    draw(s, { code }) {
      const c = code ? 1 : 0, st = k => s.kept.includes(k) ? "ok" : s.guess.includes(k) ? "wait" : "", bars = f => s.bars.filter(b => b.st === f).map(b => ({ k: b.id, a: b.a, b: b.b, v: String(S[b.k].n), cls: f === "kept" ? "ok" : f === "guess" ? "wait" : "bad" }));
      const seen = k => s.bars.some(b => b.k === k);
      return [
        { t: "time", max: END, tick: 5, rh: 26, cap: `${s.t} of 45 minutes used${s.over ? ": time is up" : s.done ? ": finished" : ""}`, alt: "Where the minutes went", now: s.t, lanes: [{ n: code ? "Holds" : "Fits", bars: bars("kept") }, { n: "Guess", bars: bars("guess") }, { n: "Lost", bars: bars("gone") }] },
        { t: "lines", prose: true, cap: "What you say (press one)", items: SHOWN.map(k => ({ k, v: S[k].v[c], tap: k, lbl: `Say: ${S[k].v[c]}`, sub: seen(k) ? `${S[k].n}. ${S[k].name[c]}` : `${S[k].t} min`, cls: s.now === k ? "on" : st(k) })) },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Finish all seven steps without losing a minute", c: "Get all seven steps to hold with nothing thrown away" }, ok: x => x.s.done && !lost(x.s), by: { acts: RIGHT } },
      { n: { e: "Lose some time on a guess, and still finish in the very last minute", c: "Lose time on a guess, and still finish at exactly 45 minutes" }, ok: x => x.s.done && lost(x.s) > 0 && x.s.t === END, by: { acts: ["pat", ...RIGHT] } },
      { n: { e: "Two steps can change places and nothing is lost. Finish with those two swapped", c: "Two steps can swap places without loss. Finish with them swapped" }, ok: x => x.s.done && !lost(x.s) && x.s.order.indexOf("api") < x.s.order.indexOf("rel"), by: { acts: ["req", "ent", "api", "rel", "pat", "code", "walk"] } },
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
    if (key[0] === "s") {
      const n = +key.slice(1), k = inp.layout[n - 1]; s.aim = n;
      add(null, s, `Spot ${n} is free, and big enough for ${k === "truck" ? "anything" : k === "car" ? "a car or a bike" : "a bike"}. Drivers don't choose here, your rule does. Let somebody in with the buttons.`, `Spot ${n} has size <code>${k}</code> and waits in <code>free["${k}"]</code>. Call <code>park()</code> with a button to see who gets it.`); return;
    }
    if (key[0] === "v") {
      const id = +key.slice(1), t = s.cars.find(c => c.id === id);
      if (!t) { add(null, s, `No vehicle with ticket ${id} is parked here now. Press one that is still parked, or let a new one in.`, `Ticket ${id} isn't in <code>tickets</code>. Press a vehicle that is still parked.`); return; }
      const min = s.now - t.at, h = hours(min), fee = hourly ? h * RATE[t.size] : 3, L = fee === 3 ? [2, 5] : [hourly && h > 1 ? (h - 1) * RATE[t.size] : fee + 1, h * RATE[t.kind], fee + 3];
      const q = min % 60 && ask(s, "fee", { q: { e: `The ${t.kind} stood in a ${t.size} spot for ${long(min)}. What does it pay, in dollars?`, c: `leave(${id}): size "${t.size}", ${min} minutes. What does self.price() return?` }, ...pick(fee, [...new Set(L)]), why: hourly ? { e: `A started hour counts as a full one: ${h} hour${h > 1 ? "s" : ""}, at $${RATE[t.size]} each. The spot sets the price, not the vehicle.`, c: `ceil(${min} / 60) is ${h}, and RATE["${t.size}"] is ${RATE[t.size]}. The rate belongs to the spot's size, not to the vehicle.` } : { e: "On this price rule the time and the spot don't matter: one visit is $3.", c: "weekend() ignores both arguments and returns 3." } });
      s.cars = s.cars.filter(c => c !== t); s.free[t.size] = s.free[t.size].concat(t.spot).sort((a, b) => a - b); s.out = { ...t, fee }; s.sum += fee; s.log.push({ k: "leave", v: t.kind, size: t.size, fee }); s.said.push(fee);
      add([23, 24, 25, 9], s, hourly ? `It pays <b>$${fee}</b>: ${h} started hour${h > 1 ? "s" : ""} at $${RATE[t.size]}, the price of a ${t.size} spot. Spot ${t.spot} is free for the next one.` : `It pays <b>$3</b>, however long it stayed. Spot ${t.spot} is free for the next one.`, `The ticket knows <code>("${t.size}", ${t.spot}, ${t.at})</code>. Spot ${t.spot} goes back to <code>free["${t.size}"]</code>, and <code>${inp.pay}("${t.size}", ${min})</code> returns ${fee}.`, q || null); return;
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
    const id = s.next++; s.free[size].shift(); s.cars.push({ id, kind: v, size, spot, at: s.now, last: all.length < 2 }); s.gate = null; s.aim = null; s.fresh = id; s.log.push({ k: "park", v, size }); s.said.push(`ticket ${id}, spot ${spot}`);
    add([18, 19, 20, 21], s, [`The guard crosses spot ${spot} off the list <b>before</b> the gate opens, so nobody else can get it. Ticket ${id} says where and since when: spot ${spot}, ${clock(s.now)}.`, `Ticket ${id} says spot ${spot}, ${clock(s.now)}. When the ${v} leaves, that paper is all the guard needs to work out the price.`, `Spot ${spot} is off the list, and ticket ${id} is written: since ${clock(s.now)}.`][Math.min(id, 3) - 1],
      [`<code>heappop</code> takes spot ${spot} out of <code>free["${size}"]</code> at once, so no later <code>park()</code> can get it. Ticket ${id} stores size, spot and start time.`, `<code>tickets[${id}]</code> is <code>("${size}", ${spot}, ${s.now})</code>. It holds everything <code>leave()</code> will need, so nothing has to be searched.`, `<code>heappop</code> gave spot ${spot}, and <code>tickets[${id}]</code> is <code>("${size}", ${spot}, ${s.now})</code>.`][Math.min(id, 3) - 1]);
  }
  const outOf = s => [s.said, s.free, s.cars.map(c => [c.id, c.size, c.spot, c.at])];
  PLAY({
    id: "lld.parking",
    name: { e: "Which parking spot do you get?", c: "A parking lot with two swappable rules" },
    story: { e: "A small car park with a guard at the gate. The guard needs two rules: who gets which spot, and what it costs. Watch the morning, then change a rule and see who is turned away.", c: "<code>Lot</code> hands out spots and tickets. Which spot and which price come from two functions it is given: that's the <b>Strategy</b> pattern. Swap one, and <code>Lot</code> stays the same." },
    start: { rule: "smallest", pay: "hourly", layout: LAYOUT, first: FIRST },
    inputs: [
      { k: "rule", n: { e: "Which spot?", c: "choose" }, t: "pick", opts: [["smallest", { e: "Smallest that fits", c: "smallest" }], ["nearest", { e: "Nearest that fits", c: "nearest" }]] },
      { k: "pay", n: { e: "Price", c: "price" }, t: "pick", opts: [["hourly", { e: "By the hour", c: "hourly" }], ["weekend", { e: "$3 a visit", c: "weekend" }]] },
      { k: "layout", n: { e: "Spots, nearest first", c: "spot sizes, 1 first" }, t: "list", max: 40 },
    ],
    fix(n, k) { if (k === "layout") n.layout = n.layout.map(x => String(x).toLowerCase()); return n; },
    check: n => !Array.isArray(n.layout) || n.layout.length < 3 || n.layout.length > 5 || !n.layout.every(x => KINDS.includes(x)) ? "Give 3 to 5 spots, each one: bike, car or truck." : n.layout.filter(x => x === "truck").length > 2 ? "At most two truck spots fit here. Make the others car or bike." : "",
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
      add(null, s, inp.rule === "smallest" ? "Now the gate is yours. Let vehicles in, press a parked one to let it leave, or change a rule further down and see who gets in." : "Now the gate is yours. Can a truck still get in? Press parked vehicles to let them leave.", `Your turn: call <code>park()</code> and <code>leave()</code>. Or swap <code>choose</code> or <code>price</code> below, and see that <code>Lot</code> itself doesn't change.`);
      return outOf(s);
    },
    act(s, key, add, inp, o) {
      let E = o && o.skipped ? "What was still going on is finished first. " : "";
      press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; }, inp);
    },
    acts: (s, { code }) => [...KINDS.map(k => ({ k, n: { e: cap(k), c: `park("${k}")` }, ic: code ? "" : "plus" })), { k: "wait", n: { e: "40 min later", c: "now += 40" }, ic: code ? "" : "clock" }],
    draw(s, { inp, code }) {
      const slim = inp.layout.length > 4 && inp.layout.filter(k => k === "truck").length > 1 ? 14 : 0, W = { bike: 52, car: 62, truck: 92 - slim }, V = { bike: 46, car: 54, truck: 80 - slim }, tot = inp.layout.reduce((a, k) => a + W[k] + 3, -3); let x = (360 - tot) / 2;
      const at = inp.layout.map(k => { const c = x + W[k] / 2; x += W[k] + 3; return c; }), tried = s.gate || s.no;
      const spots = inp.layout.map((k, i) => { const c = s.cars.find(q => q.spot === i + 1), free = !c; return { k: "s" + (i + 1), x: at[i], y: 26, v: free ? "free" : "", sub: free ? `${i + 1} ${k}` : "", box: true, bw: W[k], cls: s.aim === i + 1 ? "on" : free && tried && !FITS[tried].includes(k) ? "dim" : free ? "wait" : "dim", ...(free ? { tap: "s" + (i + 1), lbl: `Spot ${i + 1}, ${k} size, free` } : {}) }; });
      const cars = s.cars.map(c => ({ k: "c" + c.id, x: at[c.spot - 1], y: 26, v: `${c.kind} ${c.id}`, sub: `${c.spot} ${c.size}`, box: true, bw: V[c.kind], cls: s.fresh === c.id ? "ok" : "seen", tap: "v" + c.id, lbl: `${cap(c.kind)} with ticket ${c.id} leaves` }));
      const gk = s.gate && s.aim ? "c" + s.next : "gate", gate = { k: gk, x: 50, y: 106, v: s.gate ? s.gate : code ? "park" : "gate", box: true, bw: 74, sub: s.no ? "turned away" : s.gate ? "arriving" : "", cls: s.no ? "bad" : s.gate ? "on" : "" };
      const exit = s.out ? { k: "c" + s.out.id, x: 306, y: 106, v: `${s.out.kind} ${s.out.id}`, box: true, bw: 80, sub: code ? "returns " + s.out.fee : "pays $" + s.out.fee, cls: "ok" } : { k: "exit", x: 306, y: 106, v: code ? "leave" : "exit", box: true, bw: 74 };
      const E = s.gate && s.aim ? [{ a: gk, b: "aim", dir: true, cls: "on" }] : s.out ? [{ a: "aim", b: "c" + s.out.id, dir: true, cls: "ok" }] : [];
      const to = s.gate ? s.aim : s.out && s.out.spot, aim = to ? [{ k: "aim", x: at[to - 1], y: 66, v: "", r: .1 }] : [];
      return [
        { t: "graph", h: 142, mw: 520, cap: code ? "spots (number and size)" : "Spots by number and size (press a vehicle)", alt: "Parking spots in a row, with the gate and the exit below", nodes: [...spots, ...cars, gate, exit, ...aim], edges: E },
        { t: "vars", cap: code ? "free" : "The guard's lists of free spots", items: KINDS.map(k => [code ? `"${k}"` : cap(k) + " spots", code ? `[${s.free[k].join(", ")}]` : s.free[k].join(", ") || "none", s.aim && s.free[k][0] === s.aim ? "on" : ""]) },
        { t: "list", kind: "plain", half: true, cap: code ? "tickets: size, spot, start" : "Tickets handed out", items: s.cars.map(c => ({ v: c.id, k: "t" + c.id, sub: code ? `${c.size}, ${c.spot}, ${c.at}` : `spot ${c.spot}, ${clock(c.at)}`, cls: s.fresh === c.id ? "on" : "" })), empty: code ? "{}" : "none" },
        { t: "vars", half: true, items: [[code ? "now" : "Time", code ? s.now : clock(s.now)], [code ? "fees so far" : "Earned", code ? s.sum : "$" + s.sum]] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "With the rule \"Smallest that fits\", make a bike pay the price of a truck spot", c: "With choose = smallest, make leave() charge a bike at RATE[\"truck\"]" }, ok: x => { const e = x.s.log[x.s.log.length - 1]; return x.end && x.inp.rule === "smallest" && x.inp.pay === "hourly" && x.inp.layout.includes("bike") && x.acts.length > 0 && !!e && e.k === "leave" && e.v === "bike" && e.size === "truck"; }, by: { acts: ["v4", "car", "car", "bike", "v7"] } },
      { n: { e: "Let a car pay exactly $6", c: "Make leave() return exactly 6 for a car" }, ok: x => { const e = x.s.log[x.s.log.length - 1]; return !!e && e.k === "leave" && e.v === "car" && e.fee === 6; }, by: { acts: ["wait", "wait", "v3"] } },
      { n: { e: "Use \"Nearest that fits\". A truck is turned away: now make room for a truck", c: "With choose = nearest, get \"full\" for a truck, then a ticket for one" }, ok: x => { const L = x.s.log, i = L.findIndex(e => e.k === "full" && e.v === "truck"); return x.inp.rule === "nearest" && i >= 0 && L.slice(i).some(e => e.k === "park" && e.v === "truck"); }, by: { inp: { rule: "nearest", pay: "hourly", layout: LAYOUT, first: FIRST }, acts: ["v1", "truck"] } },
    ],
    think: ["Find the <b>things</b> first: lot, spot, vehicle, ticket. Then give each one a single job.", "Ask which rules will change for business reasons, such as prices. Keep each of those in its own function or class.", "When you hand out something scarce, ask who else may need it. The nearest or biggest isn't always the kind choice.", "Finding a spot and taking it must be <b>one step</b>. With two gates, that takes a lock, or two cars get the same spot."],
    life: ["A restaurant seats two guests at a small table and keeps the big one for a group.", "Hotels, cinemas and parcel lockers all do this: find something free that fits, take it off the list, give a code or a ticket.", "Computers hand out memory in a similar way: many programs keep lists of free blocks, one for each size."],
    map: [["The guard and the car park", "The class <code>Lot</code>"], ["The lists of free spots, one per size", "<code>self.free</code>: a heap per size"], ["The paper ticket", "<code>self.tickets[ticket]</code>"], ["The rule for who gets which spot", "The function <code>choose</code> (Strategy)"], ["The price board at the exit", "The function <code>price</code> (Strategy)"], ["\"Sorry, we're full for you\"", "<code>choose()</code> returns <code>None</code>"]],
    limit: "This car park has one floor and one gate, and the prices are made up. A real one has several floors and gates open at once, so <code>park()</code> needs a lock around finding and taking a spot.",
    pre: "from heapq import heappush, heappop\nfrom itertools import count\nfrom math import ceil",
    py(inp, acts) {
      let now = 0; const free = {}; for (const k of KINDS) free[k] = inp.layout.map((x, i) => x === k ? i + 1 : 0).filter(Boolean);
      const L = [...inp.first, ...acts].map(k => k === "wait" ? (now += 40, "") : k[0] === "s" ? "" : k[0] === "v" ? `if ${k.slice(1)} in lot.tickets: log.append(lot.leave(${k.slice(1)}, ${now}))` : `log.append(lot.park("${k}", ${now}))`).filter(Boolean);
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
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], usd = v => "$" + v.toFixed(2), days = n => n + (n === 1 ? " day" : " days"), py = L => "[" + L.join(", ") + "]";
  const ask = (s, k, q) => { if (s.asked.includes(k)) return null; s.asked.push(k); return q; };

  function press(s, key, add, inp) {
    const [op, x, by] = key.split(":"), hold = inp.rule === "hold"; s.hot = null;
    if (op === "w") { s.day += +x; const late = Object.entries(s.loans).filter(([, l]) => l.due < s.day); add(null, s, `${x} days go by. ${late.length ? `${and([...new Set(late.map(([, l]) => l.who))])} should have brought a book back by now.` : "Nobody is late yet."}`, `<code>today</code> is ${s.day}. ${late.length ? "Past its due date: " + and(late.map(([b]) => `<code>${b}</code>`)) + "." : "No due date has passed."} Nothing is stored for this: <code>checkin</code> compares the dates later.`); return; }
    if (op === "m") { s.desk = x; const n = Object.values(s.loans).filter(l => l.who === x).length, q = TITLES.filter(t => s.holds[t].includes(x)); add(null, s, `${x} steps up to the desk.${n ? ` They have ${n === 1 ? "one book" : n + " books"} at home${q.length ? ` and are waiting for ${and(q)}` : ""}.` : q.length ? ` They are waiting for ${and(q)}.` : ""} Press a button to ask for a title.`, `The next <code>checkout()</code> is for <code>"${x}"</code>.${q.length ? ` ${x} is in <code>holds</code> for ${and(q)}.` : ""}`); return; }
    if (op === "r") {
      const l = s.loans[x], title = COPIES[x];
      if (!l) { s.hot = x; const k = keptFor(s, inp, x); add(null, s, k ? `That copy waits on a separate shelf with ${k}'s name on it. When ${k} comes to the desk and asks for ${title}, it goes home with them.` : `${NAME[x]} is on the shelf. Choose a person, then press a button to lend it.`, `<code>${x}</code> is in <code>available["${title}"]</code>, so there is no loan to end.${k ? ` The first place in <code>holds</code> is taken by ${k}.` : ""}`); return; }
      const late = Math.max(0, s.day - l.due), fine = late * .5, q = s.holds[title]; delete s.loans[x]; s.free[title].push(x); s.fines += fine; s.hot = x;
      const ready = q.slice(0, s.free[title].length); s.log.push({ k: "back", who: l.who, title, fine }); s.said.push([fine, ready]);
      const Q = late && ask(s, "fine", { q: { e: `A loan is ${days(inp.days)}, and each late day costs 50 cents. ${l.who} had the book for ${days(s.day - l.due + inp.days)}. What is the fine?`, c: `today is ${s.day}, due is ${l.due}, FINE_PER_DAY is 0.5. Which fine does checkin("${x}") return?` }, opts: [(late + inp.days) / 2, late === inp.days ? late + inp.days : late, fine].map(v => ({ e: usd(v), c: v.toFixed(1) })), a: 2, why: { e: `Only the days after the due date count: ${days(late)}, at 50 cents.`, c: `max(0, ${s.day} - ${l.due}) * 0.5 is ${fine.toFixed(1)}. The due date was fixed when the loan was made.` } });
      add([22, 23, 24, 25, 26], s, `${l.who} brings the book back ${late ? `${days(late)} late and pays <b>${usd(fine)}</b>` : "in time and pays nothing"}. ${!q.length ? "Nobody waits for it, so it goes on the shelf." : hold && q.length < s.free[title].length ? "Everyone on the list has a copy waiting already, so this one goes on the shelf." : hold ? `${ready[ready.length - 1]} is waiting, so the copy is <b>kept</b> under that name.` : `${q[0]} is waiting and gets a message, but the copy goes on the <b>open shelf</b>.`}`,
        `The loan is gone, <code>${x}</code> is in <code>available</code>, and the fine is <code>${fine.toFixed(1)}</code>. ${!q.length ? "The queue is empty, so nobody is told." : `<code>ready</code> is <code>${py(ready)}</code>. ${hold ? "checkout() will respect that order." : "It's only a message: checkout() never looks at it."}`}`, Q || null); return;
    }
    const who = by || s.desk, title = x, free = s.free[title], q = s.holds[title]; s.desk = who; const has = Object.values(s.loans).filter(l => l.who === who).length;
    if (Object.entries(s.loans).some(([b, l]) => l.who === who && COPIES[b] === title)) { add(null, s, `${who} already has ${title} at home. One copy of the same book is enough, so ask for the other title or choose someone else.`, `${who} already has a loan for "${title}", so the page doesn't call <code>checkout()</code>. Choose another member or title.`); return; }
    if (has >= inp.max) { s.log.push({ k: "limit", who, title }); s.said.push("limit reached"); add([10, 11], s, `${who} already has ${has === 1 ? "one book" : has + " books"}, and that's all one person may take. This rule is checked at one place, before anything else.`, `<code>has</code> is ${has} and <code>MAX_LOANS</code> is ${inp.max}, so <code>checkout</code> stops here. The queue isn't touched.`); return; }
    const was = q.indexOf(who), ahead = hold ? was < 0 ? q.length : was : 0, stands = free.length > 0;
    if (ahead >= free.length) {
      const names = q.slice(0, ahead).filter(n => n !== who), Q = !stands && !q.length && title === "Dune" ? ask(s, "title", { q: { e: `${who} wants Dune, but ${s.loans.D1.who} has copy 1 and ${s.loans.D2.who} has copy 2. Which one should ${who} wait for?`, c: `Both copies of "Dune" are out. What does ${who} get in line for?` }, opts: [{ e: "Copy 1, it was borrowed first", c: "Copy D1" }, { e: "Whichever comes back first", c: "The title \"Dune\"" }, { e: "Both, in two lists", c: "D1 and D2, twice" }], a: 1, why: { e: "The words inside are the same. Waiting for one certain copy could take much longer.", c: "Copies of one title are interchangeable for a reader. So holds has one queue per title, not per barcode." } }) : stands && hold && was < 0 ? ask(s, "grab", { q: { e: `${who} sees a copy of ${title} behind the desk and wants it. What happens?`, c: `free has ${free.length}, queue is ${py(q)}. What does checkout("${who}", "${title}") do?` }, opts: [{ e: `${who} gets it: it's there`, c: `Issues ${free[0]}` }, { e: `${who} is sent away`, c: "Returns \"limit reached\"" }, { e: `${who} has to line up`, c: `Puts ${who} in the queue` }], a: 2, why: { e: `It's already promised to ${names[0] || q[0]}. A free copy isn't free for everyone.`, c: `ahead is ${ahead} and only ${free.length} free: the copy is spoken for.` } }) : null;
      if (was < 0) q.push(who); const place = q.indexOf(who) + 1; s.log.push({ k: "wait", who, title }); s.said.push("waiting, place " + place);
      add([10, 11, 12, 13, 14, 15, 16], s, was >= 0 ? `${who} is on the list already, in place ${place}, and asking again doesn't change that. ${stands ? "The free copy belongs to someone further up." : "No copy is back yet."}` : stands ? `A copy is there, but it's promised to ${and(names.slice(0, free.length))}. So ${who} goes on the list, in place ${place}.` : `${title === "Dune" ? "Both copies are" : "The only copy is"} out. ${who} goes on the list for the <b>title</b>, in place ${place}${title === "Dune" ? ": any copy will do" : ""}.`,
        `<code>ahead</code> is ${ahead} and <code>len(free)</code> is ${free.length}, so there is ${stands ? "no copy left after those who came first" : "nothing to give out"}. ${was >= 0 ? `${who} keeps place ${place}.` : `${who} joins <code>holds["${title}"]</code>, place ${place}.`}`, Q); return;
    }
    const over = hold ? [] : was < 0 ? q.slice() : q.slice(0, was), Q = over.length ? ask(s, "grab", { q: { e: `${over[0]} has waited for ${title}, but ${who} reaches the shelf first. Who gets the book?`, c: `queue is ${py(q)} and ${free.length === 1 ? "one copy is" : "two copies are"} free. What does checkout("${who}", "${title}") return?` }, opts: [{ e: `${over[0]}, who waited longest`, c: `"waiting, place ${q.length + 1}"` }, { e: "Nobody, until they agree", c: "\"limit reached\"" }, { e: `${who}, who is here now`, c: `"issued ${free[0]}"` }], a: 2, why: { e: "With this rule nobody looks at the list when a book is lent. It might as well not exist.", c: "ahead is always 0 here, so any free copy goes to whoever calls first." } }) : null;
    if (was >= 0) q.splice(was, 1); const bc = free.splice(ahead, 1)[0], twin = Object.keys(s.loans).some(b => COPIES[b] === title); s.loans[bc] = { who, due: s.day + inp.days }; s.hot = bc; s.log.push({ k: "issue", who, title, over: over.length > 0, waited: was >= 0 }); s.said.push("issued " + bc);
    add([10, 11, 12, 13, 14, 17, 18, 19, 20], s, over.length ? `${who} simply takes it from the shelf. ${over[0]} was first on the list and <b>still waits</b>: nobody checked.` : was >= 0 ? `${hold ? `The copy was kept for ${who}, who now takes it home` : `Nobody took it first, so ${who} takes it home`} and leaves the list. It's due back on day ${s.day + inp.days}.` : `${who} takes ${title === "Dune" ? NAME[bc].slice(6) : "it"} home until day ${s.day + inp.days}. ${s.log.filter(e => e.k === "issue").length === 1 ? "The library writes down who has <b>which copy</b>, not just the title." : twin ? "Two people have the same title now, each with their own copy and their own date." : ""}`.trim(),
      over.length ? `<code>ahead</code> is always 0 in this version, so <code>${bc}</code> goes to ${who}. <code>holds</code> still lists ${and(q)}.` : `<code>ahead</code> is ${ahead} and ${free.length + 1} free, so <code>${bc}</code> goes out. <code>loans["${bc}"]</code> is <code>("${who}", ${s.day + inp.days})</code>${was >= 0 ? `, and ${who} leaves the queue` : ""}.`, Q);
  }
  const keptFor = (s, inp, bc) => inp.rule === "hold" && s.holds[COPIES[bc]][s.free[COPIES[bc]].indexOf(bc)] || "";
  const outOf = s => [s.said, s.free, s.holds, Object.fromEntries(Object.entries(s.loans).map(([b, l]) => [b, [l.who, l.due]]))];
  PLAY({
    id: "lld.library",
    name: { e: "Who gets the book that just came back?", c: "Titles, copies, loans and a queue" },
    story: { e: "A small library has two copies of Dune and one of Emma. Four people want to read. Watch what happens when a book comes back that someone else has been waiting for.", c: "A <b>title</b> is not a <b>copy</b>. Loans belong to a copy (its barcode), reservations wait in one queue per title. The rules live in one class." },
    start: { rule: "hold", max: 2, days: 14, first: FIRST },
    inputs: [
      { k: "rule", n: { e: "A returned book", c: "checkout looks at" }, t: "pick", opts: [["hold", { e: "Is kept for the list", c: "the queue" }], ["shelf", { e: "Goes on the shelf", c: "free copies only" }]] },
      { k: "days", n: { e: "Days per loan", c: "LOAN_DAYS" }, t: "num", min: 1, max: 30 },
      { k: "max", n: { e: "Books per person", c: "MAX_LOANS" }, t: "pick", num: true, opts: [[1, "1"], [2, "2"]] },
    ],
    check: n => Number.isInteger(n.days) && n.days >= 1 && n.days <= 30 ? "" : "Give a whole number of days, from 1 to 30.",
    tries: [
      { n: { e: "Nobody checks the list", c: "Ignore the queue" }, inp: { rule: "shelf", max: 2, days: 14, first: FIRST } },
      { n: { e: "One book each", c: "MAX_LOANS = 1" }, inp: { rule: "hold", max: 1, days: 14, first: ["b:Dune:Ana", "b:Emma:Ben", "b:Emma:Ana", "r:D1", "b:Emma:Ana", "r:E1", "b:Emma:Ana"] } },
      { n: { e: "Three want one book", c: "A queue of two" }, inp: { rule: "hold", max: 2, days: 7, first: ["b:Emma:Dee", "b:Emma:Ana", "b:Emma:Ben", "w:10", "r:E1", "b:Emma:Ben", "b:Emma:Ana"] } },
    ],
    random(r) { const n = k => Math.floor(r() * k), b = () => `b:${r() < .6 ? "Dune" : "Emma"}:${WHO[n(4)]}`; return { rule: r() < .6 ? "hold" : "shelf", max: 1 + n(2), days: 5 + n(15), first: [b(), b(), b(), b(), "w:" + (5 + n(20)), "r:" + ["D1", "D2", "E1"][n(3)], b(), b()] }; },
    hint: { e: "Press a person to bring them to the desk, then a button to ask for a title. Press a book that is out to bring it back.", c: "Press a member to choose who calls <code>checkout()</code>. Press a copy that is out to call <code>checkin()</code>." },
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
      add(null, s, "Now you run the desk. Press a person, let them ask for a book, or press a book that is out to bring it back.", "Your turn: press a member, then a <code>checkout</code> button. Press a copy that is out to call <code>checkin()</code>.");
      return outOf(s);
    },
    act(s, key, add, inp, o) {
      let E = o && o.skipped ? "The example was played to its end first. " : "";
      press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; }, inp);
    },
    acts: (s, { code }) => [...TITLES.map(t => ({ k: "b:" + t, n: { e: "Ask for " + t, c: `checkout ${t}` } })), { k: "w:10", n: { e: "10 days later", c: "today += 10" }, ic: code ? "" : "clock" }],
    draw(s, { inp, code }) {
      const n = w => Object.values(s.loans).filter(l => l.who === w).length, q = w => TITLES.some(t => s.holds[t].includes(w));
      return [
        { t: "cells", cap: code ? "member (press to choose who calls)" : "The readers (press one)", items: WHO.map(w => ({ k: w, v: w, sub: w === s.desk ? (code ? "calls" : "at the desk") : q(w) ? "waiting" : n(w) ? (code ? `has ${n(w)}` : n(w) + (n(w) === 1 ? " book" : " books")) : code ? "has 0" : "no book", cls: w === s.desk ? "on" : q(w) ? "wait" : "", tap: "m:" + w, lbl: `${w} comes to the desk` })) },
        { t: "table", cap: code ? "copies" : "Books (the arrow brings one back)", cols: code ? ["bc", "title", "state"] : ["Book", "Where is it?"], rows: Object.keys(COPIES).map(b => { const l = s.loans[b], k = l ? "" : keptFor(s, inp, b), late = l && s.day > l.due; const st = l ? code ? late ? `${l.who}, late (${l.due})` : `${l.who}, due ${l.due}` : `${l.who}, ${late ? days(s.day - l.due) + " late" : "until day " + l.due}` : k ? (code ? `held for ${k}` : `kept for ${k}`) : code ? "available" : "on the shelf"; return { k: b, cells: code ? [b, COPIES[b], st] : [NAME[b], st], cls: s.hot === b ? "on" : late ? "bad" : k ? "wait" : "", ic: l ? "back" : "info", tap: "r:" + b, lbl: l ? `${l.who} brings back ${NAME[b]}` : `About ${NAME[b]}` }; }) },
        { t: "buckets", cap: code ? "holds: one queue per title" : "Waiting lists, first in line on top", cols: TITLES.map(t => ({ n: code ? `"${t}"` : t, items: s.holds[t].map((v, i) => ({ v: `${i + 1}. ${v}`, k: t + v, cls: v === s.desk ? "on" : "" })) })) },
        { t: "vars", items: [[code ? "today" : "Day", s.day], [code ? "fines so far" : "Fines paid", code ? s.fines.toFixed(1) : usd(s.fines)]] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Books are kept for the list: let two people wait for Emma, then both get it, in the right order", c: "With the queue checked, get two members through holds[\"Emma\"] in queue order" }, ok: x => { if (x.inp.rule !== "hold") return false; const got = x.s.log.filter(e => e.k === "issue" && e.title === "Emma" && e.waited), at = x.s.log.reduce((m, e, i) => e.k === "wait" && e.title === "Emma" ? m.concat(i) : m, []); return got.length >= 2 && at.length >= 2 && x.acts.length > 1 && new Set(got.map(e => e.who)).size >= 2; }, by: { acts: ["m:Ana", "b:Emma", "m:Ben", "b:Emma", "m:Dee", "b:Emma", "r:E1", "m:Ben", "b:Emma", "r:E1", "m:Dee", "b:Emma"] } },
      { n: { e: "With loans of 14 days, make someone pay a fine of exactly $8.00", c: "With LOAN_DAYS = 14, make checkin() return a fine of exactly 8.0" }, ok: x => x.inp.days === 14 && x.s.log.some(e => e.k === "back" && e.fine === 8), by: { acts: ["w:10", "r:D2"] } },
      { n: { e: "Put returned books on the open shelf. Let two people overtake someone who waits for Dune", c: "Ignore the queue, and get two members past someone who waits for \"Dune\"" }, ok: x => x.inp.rule === "shelf" && x.s.log.filter(e => e.k === "issue" && e.title === "Dune" && e.over).length >= 2, by: { inp: { rule: "shelf", max: 2, days: 14, first: FIRST }, acts: ["r:D1", "m:Ana", "b:Dune"] } },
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
  const K = ["A", "B", "C", "D", "E", "F"], BOOK = { A: "Art", B: "Bee", C: "Cat", D: "Dog", E: "Elf", F: "Fox" }, FIRST = ["A", "B", "C", "A", "D", "C"];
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
    const first = s.row.slice(1).reduce((a, b) => b.id < a.id ? b : a).k, Q = ask(s, first === tail.k ? "out" : "evict", { q: { e: `The desk is too full. Which book goes back to the shelf?`, c: `len(map) is ${s.row.length} and cap is ${cap}. Which key is evicted?` }, ...opts(tail.k, [first, ...s.row.slice(1).map(z => z.k).reverse(), k]), why: { e: `${BOOK[tail.k]} has gone the longest without being touched.${first !== tail.k ? ` ${BOOK[first]} came to the desk earlier, but you used it since.` : ""}`, c: `tail.prev is "${tail.k}", the least recently used.${first !== tail.k ? ` "${first}" is older, but get() moved it forward.` : ""}` } });
    s.row.pop(); s.gone = tail; e.out = tail.k; s.link = [s.row[s.row.length - 1].id + "-T"];
    add([23, 24, 7, 25], s, `${BOOK[tail.k]} goes back to the shelf. It lay at the <b>end of the row</b>, untouched for longest, so you don't have to compare anything.`, `<code>tail.prev</code> is ${code(tail.k)}. It leaves <b>both</b> places: the list and <code>map</code>. That's why a node stores its key <code>k</code> too.`, Q);
  }
  const outOf = s => [s.said, s.row.map(x => [x.k, val(x.k, x.n)]), s.row.map(x => x.k).sort()];
  PLAY({
    id: "lld.lru",
    name: { e: "The desk is full. Which book goes back?", c: "An LRU cache: dict plus linked list" },
    story: { e: "Your desk holds only a few books, and the bookshelf is down the hall. The books lie in a row, last used first. Press any book you need and see which one has to leave.", c: "<code>map</code> finds a node by its key. The doubly linked list keeps the order of use between two empty end nodes, <code>head</code> and <code>tail</code>. A <code>Node</code> holds k, v, prev and next." },
    start: { cap: 3, first: FIRST },
    inputs: [
      { k: "cap", n: { e: "Room on the desk", c: "cap" }, t: "range", min: 1, max: 4, step: 1 },
      { k: "first", n: { e: "Books you need, by letter", c: "keys, in order" }, t: "list", max: 40 },
    ],
    fix(n, k) { if (k === "first") n.first = n.first.map(x => String(x)[0].toUpperCase()); return n; },
    check: n => !Array.isArray(n.first) || !n.first.length || n.first.length > 12 || !n.first.every(x => K.includes(x)) ? "Give 1 to 12 letters from A to F, for example: A, B, C, A." : "",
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
      add([3, 4, 5], s, `The desk is empty and has room for ${inp.cap === 1 ? "one book" : inp.cap + " books"}. Every book you need from the shelf costs a walk, so the desk should keep the ones you'll want again soon.`, `<code>map</code> is empty, and <code>head</code> and <code>tail</code> point at each other. These two never leave, so no step has to ask "is the list empty?".`);
      for (const k of inp.first) press(s, k, add, inp);
      s.up = s.miss = s.gone = s.now = null; s.link = [];
      add(null, s, `${s.misses} ${s.misses === 1 ? "walk" : "walks"} to the shelf, ${s.hits} saved. Now you choose: press any book, and guess who leaves <b>before</b> you press.`, `${s.misses} ${s.misses === 1 ? "miss" : "misses"}, ${s.hits} ${s.hits === 1 ? "hit" : "hits"}. Your turn: press a key, and say which one will be evicted before you do.`);
      return outOf(s);
    },
    act(s, key, add, inp, o) {
      let E = o && o.skipped ? "What was still going on is finished first. " : "";
      press(s, key, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; }, inp);
    },
    acts: (s, { code }) => [{ k: "put", n: { e: "Renew last book", c: "put(last key)" }, ic: code ? "" : "sync" }],
    draw(s, { inp, code }) {
      const n = s.row.length, gap = !code ? 66 : n > 4 ? 52 : n > 3 ? 62 : 74, w = !code ? 52 : n > 4 ? 34 : n > 3 ? 38 : 42, x0 = 180 - (n - 1) * gap / 2, xs = s.row.map((_, i) => x0 + i * gap), y = 78;
      const place = (x, i, more) => ({ k: "b" + x.id, x: xs[i], y, v: code ? x.k : BOOK[x.k], box: true, bw: w, sub: code ? val(x.k, x.n) : x.n > 1 ? "new" : "", tap: x.k, lbl: code ? `get ${x.k}` : `Use ${BOOK[x.k]}`, cls: s.now === x.k ? "on" : i === n - 1 && n >= inp.cap ? "wait" : "seen", ...more });
      const off = n > 3 ? gap : 70, small = { box: true, bw: n > 4 ? 35 : 40 }, H = { k: "H", x: n ? xs[0] - off : 100, y, v: "head", ...small }, T = { k: "T", x: n ? xs[n - 1] + off : 260, y, v: "tail", ...small };
      const N = s.row.map((x, i) => place(x, i)); if (s.up) N.push({ ...place(s.up, 0), x: 180, y: 22, cls: "on" }); if (s.gone) N.push({ ...place(s.gone, 0), x: 316, y: 22, cls: "bad", tap: undefined, sub: "" });
      const ids = ["H", ...s.row.map(x => x.id), "T"], nm = i => i === "H" || i === "T" ? i : "b" + i, E = [];
      if (code) for (let i = 0; i + 1 < ids.length; i++) { const a = ids[i], b = ids[i + 1], c = s.link.includes(a + "-" + b) ? "on" : ""; E.push({ k: `n${a}-${b}`, a: nm(a), b: nm(b), bend: -9, dir: true, cls: c }, { k: `p${a}-${b}`, a: nm(b), b: nm(a), bend: -9, dir: true, cls: c }); }
      return [
        { t: "graph", h: 118, mw: 520, cap: code ? "linked list, most recently used first" : `Desk, room for ${inp.cap}. Last used on the left`, alt: "Books in a row, the last used one first", nodes: code ? [...N, H, T] : N.length ? N : [{ k: "none", x: 180, y, v: "empty desk", box: true, bw: 110, cls: "dim" }], edges: E },
        { t: "cells", cap: code ? "map (press a key to look it up)" : "Which book do you need? Press it", items: K.map(k => { const on = s.row.some(x => x.k === k) || s.up && s.up.k === k; return { k, v: code ? k : BOOK[k], sub: on ? (code ? "node" : "desk") : code ? "-" : "shelf", cls: s.now === k ? "on" : s.gone && s.gone.k === k ? "bad" : on ? "seen" : "", tap: k, lbl: `${code ? "Look up" : "I need"} ${code ? k : BOOK[k]}` }; }) },
        { t: "vars", items: [[code ? "hits" : "Found here", s.hits], [code ? "misses" : "Walks", s.misses]] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Room for 3: keep Art on the desk while three other books, one after the other, have to leave", c: "cap 3: evict three times in a row, never \"A\", which stays in the cache" }, ok: x => { const L = x.s.log.slice(x.inp.first.length), o = L.map(e => e.out).filter(Boolean); return x.inp.cap === 3 && o.length >= 3 && !o.slice(-3).includes("A") && x.s.row.some(r => r.k === "A") && !L.slice(L.indexOf(L.filter(e => e.out).slice(-3)[0])).some(e => e.k === "A" && e.op === "miss"); }, by: { acts: ["A", "B", "A", "E", "A", "F"] } },
      { n: { e: "After the example, need five different books and walk only twice", c: "After the start, look up 5 different keys with only 2 misses" }, ok: x => { const L = x.s.log.slice(x.inp.first.length).filter(e => e.op !== "put").slice(-5); return x.inp.cap === 3 && x.inp.first.join() === FIRST.join() && L.length === 5 && new Set(L.map(e => e.k)).size === 5 && L.filter(e => e.op === "miss").length === 2; }, by: { acts: ["A", "C", "D", "B", "E"] } },
      { n: { e: "With room for 4 books, find an order of 10 or more where every single one needs a walk", c: "cap 4: 10 or more keys and not one hit" }, ok: x => x.end && x.inp.cap === 4 && x.inp.first.length >= 10 && !x.s.hits, by: { inp: { cap: 4, first: ["A", "B", "C", "D", "E", "A", "B", "C", "D", "E"] } } },
    ],
    think: ["Nobody knows what you'll need next. LRU guesses: <b>what you used lately, you'll use again</b>.", "Ask what each step must do fast. Find by key: a dict. Keep an order and move things: a doubly linked list. Together they do both.", "Reading, adding and overwriting are all uses. Each must update the order.", "When the same few things are popular for months, count uses instead (LFU). When data gets old, add an end date (TTL)."],
    life: ["Web browsers and phones keep pictures you've seen, and throw out old ones when space runs low.", "Python has it built in: put <code>@lru_cache</code> above a function and it remembers its last results.", "Database servers keep recently used pages in memory, often with a rule close to LRU."],
    map: [["The desk", "The cache, at most <code>cap</code> entries"], ["Knowing at once whether a book is on the desk", "<code>k in self.map</code>"], ["The row, last used first", "The linked list from <code>head</code> to <code>tail</code>"], ["Picking up a book", "<code>_remove(n)</code>"], ["Putting it down first", "<code>_front(n)</code>"], ["The walk to the shelf", "A miss: <code>get</code> returns -1"], ["The last in the row goes back", "<code>lru = self.tail.prev</code>"]],
    limit: "On a real desk you'd push the other books aside to make room. In the program nothing slides: only a few links change, so it takes the same time with a million entries. If several threads use the cache, it also needs a lock.",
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
