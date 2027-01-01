// ==== behav.feedback ====
// Feedback as two halves: "a bit quieter, please" makes the neighbour change the wrong thing; when and what point at the right one, what it led to makes it matter, and only a question brings out the reason that you can't see.
(() => {
  const NIGHTS = 5, ONCE = 1, TWICE = 2, KEYS = ["S", "B", "I", "Q"];
  // Four things that the other person does. Each pair of facts: does "when" fit, does "what" fit? Only the last one fits both
  const FIT = [[false, false], [true, false], [false, true], [true, true]], IT = 3;
  // who: name, he/she, him/her, his/her. th: [name, drawing, when, what, what it is like once it's changed, the change in a sentence, the reason, the new "when" if it moves]
  const CASES = [
    { e: { who: ["Selma", "she", "her", "her"], cap: ["At night, 23:00", "The next day, up at Selma's", "The next five nights"], noise: "BANG! BANG!", bad: "bang", ok: "quiet", day: "night", mean: "which noise", saw: "what you heard",
        S: "It's about this week, every night at eleven.", B: "I heard two bangs above us.", I: "Each time, my little brother woke up.", P: "Could you be a bit quieter, please?", L: "You're so noisy!", soft: "quieter", hard: "noisy",
        th: [["radio", "music", "19:00", "music", "off now", "The radio stays off now", "Without it, it's so quiet here."], ["bath", "tap", "23:00", "water", "no more", "She doesn't have a bath at eleven any more", "It's good for my back."], ["cupboard", "cupboard", "14:00", "bangs", "softly", "She closes her cupboard softly now", "I have both hands full then."], ["boots", "shoe", "23:00", "bangs", "on a mat", "", "My back hurts. I can't bend down."]],
        why: ["that's the loudest thing up there for her", "for her that's the louder one", "for her that's the louder one"], small: "My boots? That's only two seconds!", tiny: "it's only two seconds of noise", far: "Nobody can hear him up there",
        past: "the radio is off already", still: "at eleven it goes bang, five nights in a row", once: "She puts the boots down softly once, as a favour to you. But for her it's only two seconds of noise, so the next night she lets them drop again.",
        twice: "For two nights she puts the boots down softly, although it hurts. On the third night she can't bend down any more.", fix: "You bring up an old mat, and the boots land softly. That fits your brother's sleep and Selma's back, and her radio can play again." },
      c: { who: ["Robin", "he", "him", "his"], cap: ["Friday, 17:30", "On Monday, just the two of you", "The next five Fridays"], noise: "ALARM!", bad: "alarm", ok: "quiet", day: "Friday", mean: "what you mean", saw: "what you saw", low: ["alarm", "on call till ten", "a free evening"],
        S: "It's about the last few Fridays.", B: "You released something at half past five.", I: "It broke, and I spent the evening on it.", P: "Could you be a bit more careful, please?", L: "You're so careless!", soft: "careful", hard: "careless",
        th: [["notes", "pencil", "Monday", "mistakes", "checked", "He checks his Monday notes now", "I'm always in a hurry."], ["report", "paper", "Friday", "late", "on time", "The Friday report is on time now", "I never know what to write."], ["hotfix", "tool", "Wednesday", "release", "asks first", "He asks before every hotfix now", "A customer was waiting for it."], ["update", "rocket", "Friday", "release", "tested", "", "The test system is only free after four.", "Thursday"]],
        why: ["he always writes them in a hurry", "he never likes writing it", "everybody had been waiting for it"], small: "The update? It was only a small one!", tiny: "it was only a small update", far: "Robin had gone home by then",
        past: "his notes are checked already", still: "on Friday evening the alarm goes off, five weeks in a row", once: "He releases at noon once, as a favour to you. But he doesn't know what came of it, so the next Friday it's half past five again.",
        twice: "For two Fridays he releases at noon, without the test system. On the third one he's afraid of a mistake, so he waits for it again.", fix: "Another team has the test system all day. You ask them for Thursday mornings, so Robin can test early and release before lunch. Five quiet Fridays: that's the result for your story." } },
    { e: { who: ["Karim", "he", "him", "his"], cap: ["In the morning, 6:00", "In the evening, up at Karim's", "The next five mornings"], noise: "SCRRRAPE!", bad: "scrape", ok: "quiet", day: "morning", mean: "which noise", saw: "what you heard",
        S: "It's about this week, every morning at six.", B: "Something scrapes over the floor.", I: "Each time, my little brother wakes up.", P: "Could you be a bit quieter, please?", L: "You're so noisy!", soft: "quieter", hard: "noisy",
        th: [["TV", "desktop", "20:00", "voices", "quieter", "The TV is quieter now", "I can't hear so well any more."], ["shower", "water", "6:00", "water", "later", "He doesn't shower at six any more", "I start work at seven.", "20:00"], ["chairs", "chair", "18:00", "scraping", "lifted", "He lifts his chairs in the evening now", "My friends come to dinner."], ["table", "table", "6:00", "scraping", "on pads", "", "I need the space for my exercises."]],
        why: ["that's the loudest thing up there for him", "for him that's the louder one", "with all his friends there, it's louder"], small: "My table? I only push it once!", tiny: "it's only one push", far: "Nobody can hear him up there",
        still: "at six something scrapes over the floor, five mornings in a row", once: "He lifts the table once, as a favour to you. But for him it's only one push, so the next morning he pushes it again.",
        twice: "For two mornings he lifts the table, although it's heavy. On the third one he's too tired for that.", fix: "You stick soft pads under the legs, and the table glides. Five quiet mornings, because this fits your brother's sleep and Karim's exercises.",
        turn: "In another house, something scrapes over the floor above you, every morning at six. What do you say to Karim, who lives up there?" },
      c: { who: ["Dana", "she", "her", "her"], cap: ["Wednesday, 11:00", "Your weekly talk with Dana", "The next five Wednesdays"], noise: "NEW TASKS!", bad: "changed", ok: "steady", day: "Wednesday", mean: "what you mean", saw: "what you saw", low: ["paper", "2 days wasted", "your work counts"],
        S: "It's about the last three Wednesdays.", B: "You put two new tasks into our plan.", I: "Each time, I threw away two days of work.", P: "Could you plan a bit better, please?", L: "You're so chaotic!", soft: "better", hard: "chaotic",
        th: [["meeting", "people", "Tuesday", "too long", "shorter", "The Tuesday meeting is shorter now", "I want to hear everybody."], ["demo", "desktop", "Wednesday", "40 slides", "20 slides", "The Wednesday demo is shorter now", "The customers like it."], ["planning", "calendar", "Monday", "new tasks", "fewer", "She plans fewer tasks on Mondays now", "That's what Mondays are for."], ["changes", "box", "Wednesday", "new tasks", "planned", "", "Customers ring me, and I can't say no.", "Monday"]],
        why: ["it always takes longer than she wants", "that's the biggest thing on a Wednesday", "Monday is her day for new tasks"], small: "The changes? They're only small ones!", tiny: "they're only small changes", far: "Dana sees the plan, but not what you throw away",
        still: "on Wednesday there are new tasks, five weeks in a row", once: "She leaves the plan alone for one week, as a favour to you. But she doesn't know what a change costs you, so the next Wednesday there are new tasks again.",
        twice: "For two weeks Dana tells the customers no. In the third week one of them gets angry, and she gives in.", fix: "Together you find a sentence for the customers: \"We'll plan it on Monday.\" Five steady weeks, because this fits your work and Dana's customers.",
        turn: "This one is harder, because Dana is your manager. Every Wednesday, two new tasks land in your plan. What do you say to her?" } },
    { e: { who: ["Ruth", "she", "her", "her"], cap: ["In the morning, 5:00", "In the evening, up at Ruth's", "The next five mornings"], noise: "SQUEEEAK!", bad: "squeak", ok: "quiet", day: "morning", mean: "which noise", saw: "what you heard",
        S: "It's about this week, every morning at five.", B: "I hear a long squeak.", I: "Each time, my little brother wakes up.", P: "Could you be a bit quieter, please?", L: "You're so noisy!", soft: "quieter", hard: "noisy",
        th: [["parrot", "bird", "18:00", "talking", "covered", "There's a blanket over the parrot in the evening now", "He keeps me company."], ["kettle", "cup", "5:00", "whistling", "no whistle", "The kettle doesn't whistle any more", "I need my tea in the morning."], ["bed", "bed", "22:00", "squeaking", "oiled", "Her old bed is oiled now", "It was my grandmother's bed."], ["drawer", "drawers", "5:00", "squeaking", "waxed", "", "It sticks, so I have to pull hard."]],
        why: ["that's the loudest thing up there for her", "for her that's the louder one", "that squeak is right next to her ear"], small: "My drawer? I only open it once!", tiny: "it's only one pull", far: "Nobody can hear him up there",
        still: "at five you hear the squeak, five mornings in a row", once: "She opens the drawer slowly once, as a favour to you. But for her it's only one pull, so the next morning it squeaks again.",
        twice: "For two mornings she pulls the drawer slowly. On the third one it's stuck, so she has to pull hard again.", fix: "You rub some candle wax on the wood, and the drawer glides. Five quiet mornings, because this fits your brother's sleep and Ruth's stuck drawer.",
        turn: "In the next house, there's a long squeak above you, every morning at five. What do you say to Ruth, who lives up there?" },
      c: { who: ["Jonas", "he", "him", "his"], cap: ["In the morning, 9:00", "At lunch, just the two of you", "The next five mornings"], noise: "TESTS FAIL!", bad: "failed", ok: "passed", day: "morning", mean: "what you mean", saw: "what you saw", low: ["checklist", "2 hours lost", "tests you can trust"],
        S: "It's about this week, every morning at nine.", B: "You deleted the test data.", I: "My tests failed, and I searched for two hours.", P: "Could you be a bit nicer to us, please?", L: "You're so selfish!", soft: "nicer", hard: "selfish",
        th: [["calls", "call", "afternoon", "too loud", "outside", "He takes his calls outside now", "The line is so bad in here."], ["bike", "bike", "9:00", "in the way", "outside", "His bike stands outside now", "My last one was stolen."], ["clean-up", "broom", "Friday", "data gone", "asks first", "He asks before the Friday clean-up now", "We had agreed on Fridays."], ["reset", "database", "9:00", "data gone", "own copy", "", "My demo at ten needs an empty list."]],
        why: ["people have complained about them before", "somebody fell over it yesterday", "he deletes much more on Fridays"], small: "The reset? It only takes a minute!", tiny: "it only takes a minute", far: "Jonas doesn't see your tests",
        still: "at nine the test data is gone, five mornings in a row", once: "He leaves the data alone once, as a favour to you. But he doesn't know what a reset costs you, so the next morning it's gone again.",
        twice: "For two mornings he leaves the data alone. On the third one his demo shows the wrong list, so he deletes it again.", fix: "You give his demo a database of its own. Five good mornings, because this fits your tests and Jonas's demo.",
        turn: "The next one is Jonas, a colleague. Every morning at nine he deletes the test data, and your tests fail. What do you say to him?" } },
  ];
  const Q = "How do you see it?", LAYOUT = ["S", "LQ", "B", "P", "I"], Up = t => t[0].toUpperCase() + t.slice(1), both = (a, b) => a.map((e, i) => ({ e, c: b[i] }));
  const fresh = (c, n) => ({ c, n, said: [], now: null, will: 0, told: false, hurt: false, old: false, say: null, nights: null });
  const out = (s, i) => s.said.includes("S") && !FIT[i][0] || s.said.includes("B") && !FIT[i][1], guess = s => [0, 1, 2, 3].find(i => !out(s, i));
  const free = (s, k) => s.mine && !s.nights && (!s.said.includes(k) || k === "Q" && !s.told && s.said[s.said.length - 1] !== "Q");
  const quiet = s => guess(s) !== IT ? 0 : s.will < 2 ? s.will * ONCE : s.told ? NIGHTS : TWICE, did = s => s.will && !(s.old && !guess(s)) ? guess(s) : null, result = s => [did(s), quiet(s)];   // old: the first of the four things was changed before
  const once = (s, k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
  // the same step for both views: f gets the texts of the case, the person's name and pronouns, and v: 0 everyday, 1 interview
  const tell = (s, add, f, q) => add(null, s, ...["e", "c"].map((w, v) => { const K = CASES[s.c][w], [N, he, him, his] = K.who; return f(K, v, { N, he, him, his, He: Up(he) }); }), q);

  // You say one sentence. It changes what the other person knows, and with that what they think of
  function say(s, k, add, how) {
    const was = guess(s), first = !s.said.length; s.said.push(k); s.now = k; const g = guess(s), found = g === IT && was !== IT;
    if (k === "L") s.hurt = true;
    if (k === "I") s.will = 2; else if (k === "P" || k === "L") s.will = Math.max(s.will, 1);
    if (k === "Q") {
      if (first) { s.say = "what"; return tell(s, add, (K, v, p) => `"See what?" asks ${p.N}. Your question comes too early, because ${p.he} doesn't know yet what it's about.`); }
      if (g !== IT) { s.say = "why"; return tell(s, add, (K, v, p) => `"${K.th[g][6]}" ${p.N} tells you about ${p.his} ${K.th[g][0]}, because that's what ${p.he}'s thinking of. It's true, but it isn't about ${v ? "what you saw" : "the noise that you mean"}.`); }
      if (s.hurt) { s.say = "fine"; return tell(s, add, (K, v, p) => `"It's fine," says ${p.N}, and nothing more. After "${K.L}", ${p.he} doesn't want to tell you what's hard for ${p.him}.`, how && how.ask); }
      s.told = true; s.say = "why"; const known = s.will === 2;
      return tell(s, add, (K, v, p) => `"${Q}" you ask, and you wait. "${K.th[IT][6]}" You couldn't know that. ${known ? "Now both of you know both halves of the story." : `But ${p.he} doesn't know your half yet: what does it lead to?`}`, how && how.ask);
    }
    if (k === "P" || k === "L") {
      s.say = k === "P" ? "sure" : "me"; const rude = k === "L";
      if (rude && (s.told || g || s.will === 2)) return tell(s, add, (K, v, p) => `"Me?" ${p.N} is hurt. ${s.told ? `${p.He} had just told you ${p.his} reason, and "${K.hard}" doesn't help either of you.` : `"${Up(K.hard)}" doesn't tell ${p.him} anything new, and from now on ${p.he} won't tell you what's hard for ${p.him}.`}`);
      if (g === IT) return tell(s, add, (K, v, p) => s.will === 2 ? `"Of course!" says ${p.N}. That's friendly, but ${p.he} already knows what you mean and why it matters.` : `"Of course," says ${p.N}. ${p.He} knows what you mean, and that you'd like it to stop. But ${p.he} doesn't know why it matters: for ${p.him}, ${K.tiny}.`);
      if (g || s.will === 2) return tell(s, add, (K, v, p) => `"Of course!" says ${p.N}, and still thinks of ${p.his} ${K.th[g][0]}. ${p.He} knows that something bothers you, but still not what.`);
      return tell(s, add, (K, v, p) => rude ? `"${K.L}" you say. ${p.N} is hurt: "Me?" ${p.He} thinks of ${p.his} ${K.th[0][0]}, because ${K.why[0]}. "${Up(K.hard)}" doesn't say ${K.mean}.` : `"${K.P}" you ask. "Of course!" says ${p.N}, and thinks of ${p.his} ${K.th[0][0]}, because ${K.why[0]}.`);
    }
    if (k === "I") {
      s.say = g === IT ? "oh" : "sorry";
      return tell(s, add, (K, v, p) => g === IT ? `${v ? "The Impact" : "You say what it led to"}: "${K.I}" ${K.far}, so it's new to ${p.him}. Now it matters to ${p.him}, and ${p.he} wants to change something.` : `${how && how.again ? `A new talk: "${K.I}" ` : ""}"Oh, I'm sorry!" ${p.N} wants to change something at once. But ${s.old && !g ? `${K.past}, and ${p.he} can't think of anything else` : `${p.he}'s thinking of ${p.his} ${K.th[g][0]}, because you haven't said ${s.said.includes("S") ? K.saw : s.said.includes("B") ? "when it was" : K.mean}`}.`);
    }
    // when or what: things drop out, until only one is left
    s.say = found ? s.will === 2 ? "oh" : "small" : "idea"; const word = (K, v) => k === "S" ? v ? "The Situation" : "You say when" : v ? "The Behaviour" : "You say what you heard";
    if (found) return tell(s, add, (K, v, p) => `${word(K, v)}: "${K[k]}" Now only the ${K.th[IT][0]} fit${/s$/.test(K.th[IT][0]) ? "" : "s"}. ${s.will === 2 ? `${p.N} knows what you mean now, and why it matters.` : `"${K.small}" ${p.N} means it, because ${p.he} doesn't know what it leads to.`}`, how && how.ask);
    const o = k === "S" ? 1 : 2;
    tell(s, add, (K, v, p) => `${how && how.again ? v ? "A new talk, and first the " + (k === "S" ? "Situation" : "Behaviour") : `You go up again, and this time you say ${k === "S" ? "when" : "what you heard"}` : word(K, v)}: "${K[k]}" That fits the ${K.th[o][0]} and the ${K.th[IT][0]}. ${p.N} thinks of the ${K.th[o][0]}, because ${K.why[o]}.`);
  }
  // What follows from the talk: five nights, or five weeks
  function night(s, add, ask) {
    const g = guess(s), n = quiet(s), has = k => s.said.includes(k), spoke = has("S") || has("B"); s.nights = Array.from({ length: NIGHTS }, (_, i) => i < n); s.now = null; s.say = null; s.done.push(result(s));
    const lack = (K, v) => has("S") ? `you said when, but not ${K.saw}` : has("B") ? `you said ${K.saw}, but not when` : has("I") ? `you never said ${v ? "what it was" : "which noise it was"}` : `"${has("L") ? K.hard : K.soft}" doesn't say ${K.mean}`;
    tell(s, add, (K, v, p) => n === NIGHTS ? K.fix
      : n === TWICE ? `${K.twice} ${s.hurt && has("Q") ? `${p.He} never told you why, because you had called ${p.him} ${K.hard}.` : has("Q") ? `You couldn't help: when you asked, ${p.he} didn't know yet what it was about.` : `You couldn't help, because you never asked how it is ${v ? `for ${p.him}` : "up there"}.`}`
      : n === ONCE ? K.once
      : s.old && !g ? `${p.N} can't guess ${K.mean}${v ? "" : " it is"}, because you still haven't said it. So nothing changes: ${K.still}.`
      : s.will && g !== IT ? `${K.th[g][5]}. But ${K.still}. ${p.N} did something for you, and it was the wrong thing: ${lack(K, v)}.`
      : g === IT ? `${p.N} knows exactly what you mean, but not that it's a problem for you. So nothing changes: ${K.still}.`
      : spoke ? `${p.N} still wonders what you wanted: ${lack(K, v)}, and not why it matters. So nothing changes: ${K.still}.`
      : `Nobody has told ${p.N} that something is wrong. So nothing changes: ${K.still}.`, ask);
  }
  const MOVE = {
    night(s, add) { night(s, add, quiet(s) === TWICE && !s.said.includes("Q") ? once(s, "last", LAST(s)) : null); },
    again(s, add) { Object.assign(s, fresh(s.c, s.n + 1)); tell(s, add, (K, v, p) => `The same talk once more, and ${p.N} doesn't know anything yet. What do you say this time, and what do you leave out?`); },
    next(s, add) { const c = s.c === 1 ? 2 : 1; Object.assign(s, fresh(c, s.n + 1)); tell(s, add, K => K.turn); },
  };
  const LAST = s => { const K = CASES[s.c], e = K.e.who, c = K.c.who; return { q: { e: `${e[0]} knows ${K.e.mean} it is, and why it matters. Will it stay quiet now?`, c: `${c[0]} knows what you mean, and why it matters. Will it stay like that now?` }, opts: both([`Yes: ${e[1]} knows everything that ${e[1]} needs`, "Not for long: nobody has asked for the reason"], [`Yes: ${c[1]} knows everything that ${c[1]} needs`, "Not for long: nobody has asked for the reason"]), a: 1, why: { e: `${Up(e[1])} knows your half, but you don't know ${e[3]} half. Something up there makes it hard for ${e[2]}, and that's still the same as before.`, c: `${Up(c[1])} knows your half, but you don't know ${c[3]} half. Something makes it hard for ${c[2]}, and that's still the same as before.` } }; };
  // The talks to watch: a first try, five nights, a second try with the sentences that were chosen, five nights
  function show(s, inp, add) {
    say(s, inp.first, add);
    night(s, add, { q: { e: `Selma ${inp.first === "P" ? "says \"Of course!\", and she means it" : "is hurt, but she wants to be quieter"}. What do you hear at eleven tonight?`, c: `Robin ${inp.first === "P" ? "says \"Of course!\", and he means it" : "is hurt, but he wants to be more careful"}. What happens on Friday evening?` }, opts: both(["Nothing: she has understood", "The same two bangs", "One bang instead of two"], ["Nothing: he has understood", "The same alarm", "The alarm, but later"]), a: 1,
      why: { e: "She wants to do something for you, but she doesn't know which noise you mean. So she has to guess.", c: "He wants to do something for you, but he doesn't know what you mean. So he has to guess." } });
    const hurt = s.hurt, L = KEYS.filter(k => inp.said.includes(k)); Object.assign(s, fresh(0, 2), { hurt, will: 1, old: true });   // she knows from the first talk that something bothers you
    L.forEach((k, i) => {
      const facts = s.said.includes("S") && s.said.includes("I") && s.said.includes("B");
      const ask = k === "B" && s.said.includes("S") ? { q: { e: "You've said when. Now you add: \"I heard two bangs above us.\" What fits both sentences?", c: "You've said when. Now you add: \"You released something at half past five.\" What fits both sentences?" }, opts: both(["The boots and the cupboard", "The boots and the bath", "Only the boots"], ["The update and the hotfix", "The update and the report", "Only the update"]), a: 2, why: { e: "The cupboard bangs too, but not at eleven. The bath is at eleven, but it doesn't bang. Only the two facts together point at one thing.", c: "The hotfix was released too, but on a Wednesday. The report is on Fridays, but it isn't a release. Only the two facts together point at one thing." } }
        : k === "Q" && facts && hurt ? { q: { e: "Now you ask: \"How do you see it?\" What does Selma say, after your first talk?", c: "Now you ask: \"How do you see it?\" What does Robin say, after your first talk?" }, opts: both(["What makes it hard for her", "That it's fine, and nothing more"], ["What makes it hard for him", "That it's fine, and nothing more"]), a: 1, why: { e: "You called her noisy. Would you tell somebody like that about your sore back?", c: "You called him careless. Would you tell somebody like that what you can't manage?" } }
        : k === "Q" && facts ? { q: { e: "Selma knows which noise it is, and she's sorry. What do you say next?", c: "Robin knows what you mean, and he's sorry. What do you say next?" }, opts: both(["\"Then please put them down softly.\"", "\"How do you see it?\"", "Nothing: she knows everything now"], ["\"Then please release at noon.\"", "\"How do you see it?\"", "Nothing: he knows everything now"]), a: 1, why: { e: "You don't know why she lets them drop. If you choose the answer alone, you may ask for something that she can't do.", c: "You don't know why it's always so late. If you choose the answer alone, you may ask for something that he can't do." } } : null;
      say(s, k, add, { ask, again: !i });
    });
    night(s, add, quiet(s) === TWICE && !s.said.includes("Q") ? LAST(s) : null);
  }
  const verdict = inp => { const has = k => inp.said.includes(k); return !has("S") || !has("B") ? "wrong" : !has("I") ? "shrug" : has("Q") ? inp.first === "L" ? "hurt" : "fits" : "short"; };

  PLAY({
    id: "behav.feedback",
    name: ({ first }) => first === "P" ? { e: "You asked nicely. Why does it still go bang at night?", c: "\"Be more careful, please.\" Why is Friday no better?" } : { e: "You called her noisy. Why does it still go bang at night?", c: "\"You're so careless!\" Why is Friday no better?" },
    story: { e: "Every night at eleven, two bangs above you wake your little brother. So you go upstairs and talk to Selma.", c: "\"Tell me about a time you gave difficult feedback.\" Robin's Friday updates keep breaking things, and you're on call." },
    second: ["Interview", "speak"],
    task: { e: "See what Selma changes after your words. Then talk to Karim yourself, until it's quiet every morning.", c: "See what Robin changes after your words. Then talk to Dana, your manager, until every week is steady." },
    press: { e: "On your turn: press a sentence to say it. You choose which ones, and in which order.", c: "On your turn: press a sentence to say it. You choose which ones, and in which order." },
    watch: { e: "Which of the four things upstairs still fit what you've said? And which one does she think of?", c: "Which of the four things still fit what you've said? And which one does he think of?" },
    got: inp => ({
      fits: { e: "\"Quieter\" doesn't say which noise, so Selma changed the wrong thing. \"When\" and \"what\" showed her the right one, and your little brother made it matter. The reason was in her half: you had to ask for it.", c: "\"Careful\" doesn't say what you saw, so Robin changed the wrong thing. Situation and Behaviour showed him the right one, and the Impact made it matter. The reason was in his half: you had to ask for it." },
      hurt: { e: "When, what, and what it led to: this time everything was in it. But \"noisy\" had hurt Selma, so she kept her reason to herself. A harsh word costs you the half that only the other person knows.", c: "Situation, Behaviour, Impact: this time everything was in it. But \"careless\" had hurt Robin, so he kept his reason to himself. A harsh word costs you the half that only the other person knows." },
      short: { e: "Selma knew which noise it was and why it mattered, so she changed the right thing. But it didn't last: something made it hard for her, and you didn't know that, because you hadn't asked.", c: "Robin knew what you meant and why it mattered, so he changed the right thing. But it didn't last: something made it hard for him, and you didn't know that, because you hadn't asked." },
      shrug: { e: "Selma knew which noise you meant, and still it was quiet only once. For her it was two seconds, nothing more. What it leads to happens in your half of the house, so she can only know it from you.", c: "Robin knew what you meant, and still it went well only once. For him it was a small update, nothing more. What it leads to happens on your side, so he can only know it from you." },
      wrong: { e: "Selma never knew which noise you meant, so the bangs stayed. One fact fits several things: only \"when\" and \"what\" together point at one of them. Until then, the other person has to guess.", c: "Robin never knew what you meant, so the alarms stayed. One fact fits several things: only Situation and Behaviour together point at one of them. Until then, the other person has to guess." },
    })[verdict(inp)],
    quiz: { q: { e: "Your coach says: \"You have to try harder!\" What do you answer, so that you can really change something?", c: "Your manager says: \"You're not a team player.\" What do you answer, so that you can really change something?" },
      opts: [{ e: "\"When did you notice that? What did I do?\"", c: "\"When did you notice that? What did I do?\"" }, { e: "\"Okay, I'll try harder from today on.\"", c: "\"Okay, I'll be more of a team player.\"" }, { e: "\"But I come to every training session!\"", c: "\"But I help somebody nearly every day!\"" }], a: 0,
      why: { e: "\"Harder\" is as empty as \"quieter\": you'd have to guess what to change. So ask for the facts. A promise without them, or a defence, leaves you guessing.", c: "\"Not a team player\" is as empty as \"careful\": you'd have to guess what to change. So ask for the facts. A promise without them, or a defence, leaves you guessing." } },
    start: { first: "P", said: KEYS.slice() },
    inputs: [
      { k: "first", n: { e: "The first time you say", c: "The first time you say" }, t: "pick", opts: [["P", { e: "\"A bit quieter, please?\"", c: "\"More careful, please?\"" }], ["L", { e: "\"You're so noisy!\"", c: "\"You're so careless!\"" }]] },
      { k: "said", n: { e: "The second time you say", c: "The second time you say" }, t: "many", opts: [["S", { e: "when it was", c: "Situation" }], ["B", { e: "what you heard", c: "Behaviour" }], ["I", { e: "what it led to", c: "Impact" }], ["Q", { e: "\"How do you see it?\"", c: "\"How do you see it?\"" }]] },
    ],
    check: ({ said }) => said.length ? "" : "Choose at least one sentence for the second talk.",
    restart: true,
    tries: [
      { n: { e: "Call her noisy first", c: "Call him careless first" }, inp: { first: "L", said: KEYS.slice() } },
      { n: { e: "Tell her everything, but ask nothing", c: "Tell him everything, but ask nothing" }, inp: { first: "P", said: ["S", "B", "I"] } },
      { n: { e: "Say when, but not what", c: "Leave out the Behaviour" }, inp: { first: "P", said: ["S", "I", "Q"] } },
    ],
    random(r) { const said = KEYS.filter(() => r() < .7); return { first: r() < .6 ? "P" : "L", said: said.length ? said : ["I"] }; },
    hint: { e: "This changes the two talks with Selma that you watch. On your turn, somebody else lives above you.", c: "This changes the two talks with Robin that you watch. On your turn, it's about somebody else." },
    run(inp, add) {
      const s = { ...fresh(0, 1), mine: false, asked: {}, done: [] };
      add(null, s, "Two bangs above you at eleven, and your little brother cries. It's the third time this week, and from down here you can't see what it is. So tomorrow you'll go up to Selma.", "Robin releases an update, something breaks, and you're on call. It's the third time, so on Monday you'll talk to him, just the two of you.");
      show(s, inp, add);
      Object.assign(s, fresh(1, 3), { mine: true });
      tell(s, add, K => `Now it's your turn. ${K.turn}`);
      return s.done.slice();
    },
    acts: (s, { inp }) => s.nights ? [{ k: "again", n: { e: "Talk again", c: "Talk again" }, ic: "reset" }, { k: "next", n: { e: "Another house", c: "Someone else" }, ic: "fwd" }] : [{ k: "night", n: { e: `That's all: see the ${CASES[s.c].e.day}s`, c: "That's all: see what follows" }, ic: "sun" }],
    act: (s, k, add) => MOVE[k] ? MOVE[k](s, add) : say(s, k, add),
    tap: (k, s) => free(s, k) ? { act: k } : null,
    draw(s, { code: C }) {
      const K = CASES[s.c][C ? "c" : "e"], [N, he] = K.who, P = [], T = (e, c) => C ? c : e, talk = s.said.length > 0 && !s.nights, g = guess(s), fresh0 = !s.said.length && !s.nights, n = s.nights ? quiet(s) : 0, loud = !talk && n < NIGHTS;
      const text = (k, x, y, v, cls) => P.push({ s: "text", k, x, y, v, cls }), small = (k, x, y, v, cls) => P.push({ s: "circle", k, x, y: y + 9, r: 0, v, cls }), box = (x, y, X, Y) => [[x, y], [X, y], [X, Y], [x, Y]], wide = t => [...t].reduce((a, h) => a + ("ijl:,.!' ".includes(h) ? 3.7 : "ftr-?\"".includes(h) ? 5.4 : "mwMW".includes(h) ? 11.4 : /[A-Z]/.test(h) ? 9 : 7.4), 0);
      // upstairs: the other person and the four things
      P.push({ s: "poly", k: "up", pts: box(0, 0, 346, 110) }, { s: "pic", k: "who" + s.c, pic: K.who[1] === "she" ? "woman" : "man", x: 25, y: 55, r: 40 }); text("name" + s.c, 25, 87, N);
      const SAY = { what: "See what?", fine: "It's fine.", sure: "Of course!", me: "Me?", oh: "Oh! I didn't know that.", sorry: "Oh, I'm sorry!", why: K.th[g][6], small: K.small, idea: `The ${K.th[g][0]}?` }, t = s.say && SAY[s.say];
      if (t) { const w = wide(t) + 20, x = 8; P.push({ s: "poly", k: "bub", pts: [[x + 5, 3], [x + w - 5, 3], [x + w, 8], [x + w, 18], [x + w - 5, 23], [30, 23], [25, 31], [20, 23], [x + 5, 23], [x, 18], [x, 8]], cls: "on" }); text("bubt", x + w / 2, 13, t); }
      else small("hid", 235, 13, talk || s.nights || !fresh0 ? "" : T("from below, you can't see this", "you don't see this side"));
      const after = i => [s.nights && i === did(s) && (i !== IT || n === NIGHTS), !i && s.old && (C || n < NIGHTS)], when = (h, i) => after(i)[0] && h[7] || h[2], what = (h, i) => after(i).some(Boolean) ? h[4] : h[3];   // changed in the nights after this talk, or after the talk before (Selma's radio may play again at the end)
      K.th.forEach((h, i) => {
        const x = 126 + i * 61.5, no = talk && out(s, i), me = talk && s.say !== "what" && i === g, [done, off] = after(i), cls = no ? "dim" : me || done && i !== IT ? "on" : !talk && i === IT ? loud ? "bad" : "ok" : "box";
        P.push({ s: "pic", k: "t" + s.c + i, pic: h[1], x, y: 46, r: 28, cls }); if (no) P.push({ s: "poly", k: "x" + i, open: true, cls: "bad", pts: [[x - 16, 30], [x + 16, 62]] });
        text("n" + s.c + i, x, 76, h[0], no ? "dim" : ""); small("w" + s.c + i, x, 89, when(h, i), no && !(s.said.includes("S") && !FIT[i][0]) ? "dim" : ""); small("h" + s.c + i + (done || off ? "d" : ""), x, 101, what(h, i), no && !(s.said.includes("B") && !FIT[i][1]) ? "dim" : "");
      });
      P.push({ s: "poly", k: "ceil", pts: box(0, 110, 346, 116), fill: "var(--inbd)" }, { s: "poly", k: "down", pts: box(0, 116, 346, 177) });
      // downstairs: you, and what it leads to
      P.push({ s: "pic", k: "you", pic: "person", x: talk ? 72 : 25, y: talk ? 58 : 142, r: 32 }); text("youn", talk ? 72 : 25, talk ? 87 : 169, "You");
      if (C) { P.push({ s: "pic", k: "low" + s.c, pic: K.low[0], x: 78, y: 146, r: 32 }); small("lowt" + s.c, 146, 146, loud || talk ? K.low[1] : K.low[2]); }
      else { P.push({ s: "pic", k: "kid", pic: "child", x: 76, y: 144, r: 30 }, { s: "pic", k: "bed", pic: "bed", x: 126, y: 147, r: 36 }); text("kidt", 126, 126, loud || talk ? "Waaah!" : "z z z", talk ? "dim" : ""); small("kidn", 92, 169, "your little brother"); }
      if (talk) small("hid2", 266, 146, T(`${N} can't hear this`, `${N} doesn't see this side`));
      if (loud) { const q = [270, 146], R = [...Array(20)].map((_, i) => { const a = i * Math.PI / 10, z = i % 2 ? .76 : 1; return [q[0] + 70 * z * Math.cos(a), q[1] + 26 * z * Math.sin(a)]; }); P.push({ s: "poly", k: "boom", pts: R, cls: "bad" }); text("boomt", q[0], q[1], K.noise); }
      // the nights after the talk, one box each
      for (let i = 0; i < NIGHTS; i++) { const x = i * 70, v = s.nights ? s.nights[i] : null; P.push({ s: "poly", k: "d" + i, pts: box(x, 182, x + 66, 203), cls: v === null ? "dim" : v ? "ok" : "bad" }); (v === null ? small : text)("dt" + i, x + 33, 192.5, v === null ? `${K.day.length > 8 ? "week" : K.day} ${i + 1}` : v ? K.ok : K.bad, v === null ? "dim" : ""); }
      // the sentences you can say
      LAYOUT.forEach((row, j) => [...row].forEach((k, i) => {
        const y = 209 + j * 30.5, w = row.length > 1 ? 171 : 346, x = i * 175, Y = y + 28.5, X = x + w, said = s.said.includes(k), v = k === "Q" ? Q : K[k], can = free(s, k);
        P.push({ s: "poly", k: "c" + k, pts: [[x, y], [X, y], ...Array(40).fill([X, y + 14]), [X, Y], [x, Y]], cls: s.now === k ? "on" : said ? "seen" : s.mine && !s.nights ? "" : "dim", ...(can ? { tap: k, lbl: `Say: ${v}` } : {}) });
        text("ct" + k, (x + X) / 2 - (can ? 6 : 0) + (said ? 6 : 0), y + 14, `"${v}"`, said || s.mine && !s.nights ? "" : "dim"); if (said) small("cn" + k, x + 11, y + 14, `${s.said.lastIndexOf(k) + 1}.`);
      }));
      const has = k => s.said.includes(k), yes = b => b ? "yes" : "no", row = (k, n, you, they) => ({ k, cells: [n, yes(you), yes(they)], cls: you && they ? "ok" : "" });
      const page = [["Clear: when and what", has("S") && has("B"), has("S") || has("B") ? "only half of it" : "nothing yet"], ["What it led to", has("I"), "not said"], ["Asks for the other view", has("Q"), "not asked"], ["Treats people with respect", !s.hurt && s.said.length > 0, s.hurt ? `"${K.L}"` : "nothing yet"], ["A result that lasts", n === NIGHTS, s.nights ? `${n} of ${NIGHTS}` : "nothing yet"]];
      return [
        { t: "scene", k: "house", can: "Press a sentence to say it", cap: s.nights ? K.cap[2] : talk ? K.cap[1] : K.cap[0], x: [0, 346], y: [0, 360], h: 374, down: true, mw: 470, shapes: P,
          alt: `${N}: ${talk ? `${s.say === "what" ? "doesn't know yet what it's about" : `thinks of the ${K.th[g][0]}`}; still possible: ${K.th.filter((h, i) => !out(s, i)).map(h => h[0]).join(", ")}` : K.th.map((h, i) => `${h[0]} ${when(h, i)} ${what(h, i)}`).join(", ")}. ${t ? `${Up(he)} says: ${t} ` : ""}${loud ? `${K.noise} ` : ""}${s.nights ? `Then: ${s.nights.map(x => x ? K.ok : K.bad).join(", ")}.` : ""}` },
        { t: "table", k: "halves", more: true, cap: "Who knows what?", cols: ["", "you", N], rows: [row("k1", T("when, and which noise", "when, and what happened"), true, has("S") && has("B")), row("k2", "what it leads to", true, has("I")), row("k3", "why it happens", s.told, true)] },
        C ? { t: "lines", k: "page", more: true, prose: true, cap: "What the interviewer writes down", items: page.map(([v, ok, no], i) => ({ k: "p" + i, v, sub: ok ? "plus" : no, cls: ok ? "ok" : "" })) }
          : { t: "table", k: "talks", more: true, cap: "Your talks so far", cols: ["talk", "what changed", "quiet"], rows: s.done.slice(-4).map(([i, q], j, L) => ({ k: "r" + (s.done.length - L.length + j), cells: [s.done.length - L.length + j + 1, i === null ? "nothing" : i === IT ? "the right thing" : "the wrong thing", `${q} of ${NIGHTS}`], cls: q === NIGHTS ? "ok" : "" })) },
      ];
    },
    goals: [
      { n: { e: "On your turn, get five quiet mornings with only 4 sentences", c: "On your turn, make it last all five times, with only 4 sentences" }, ok: x => x.s.mine && !!x.s.nights && quiet(x.s) === NIGHTS && x.s.said.length === 4, by: { acts: ["S", "B", "I", "Q", "night"] } },
      { n: { e: "On your turn, say two true facts, and still make the wrong thing change", c: "On your turn, say two true facts, and still make the wrong thing change" }, ok: x => x.s.mine && !!x.s.nights && x.s.will === 2 && guess(x.s) !== IT && ["S", "B"].some(k => x.s.said.includes(k)) && !["P", "L"].some(k => x.s.said.includes(k)), by: { acts: ["S", "I", "night"] } },
      { n: { e: "On your turn, make the right thing change, but only for two mornings", c: "On your turn, make the right thing change, but only two times" }, ok: x => x.s.mine && !!x.s.nights && quiet(x.s) === TWICE, by: { acts: ["B", "S", "I", "night"] } },
    ],
    think: ["Test each sentence before you say it: <b>could a camera or a microphone have recorded it?</b> \"Two bangs at eleven\": yes. \"Noisy\": no, that's your opinion.", "You see what somebody does and what it leads to. They know why. So tell them your half, ask for theirs, and only then look for an answer.", "If somebody gives you only a label (\"You're careless\"), ask for what's missing: when was it, what did I do, what did it lead to?", "In the interview, say word for word what you told the other person, what you learned from them, and what was different afterwards."],
    life: ["\"Great soup!\" is nice to hear. \"You put lemon in it, and I had three plates\" tells the cook what to do again.", "\"My bike is broken\" keeps the mechanic searching. \"It clicks in third gear, only uphill\" points at one part.", "At the doctor's: when does it hurt, where, and what can't you do because of it? The same three questions."],
    map: [["The things that go on upstairs", "Everything the other person could change"], ["\"This week, every night at eleven\"", "Situation"], ["\"I heard two bangs\"", "Behaviour: what anybody could have seen or heard"], ["\"My little brother woke up\"", "Impact"], ["\"How do you see it?\"", "Asking for their view"], ["The mat under the boots", "A next step that fits both of you"], ["The ceiling between you", "Each of you sees only one half"]],
    limit: "Real people don't follow such simple rules. The four things, the order in which they come to mind, and the one, two or five quiet nights are invented, so that you can see what each sentence does. You can also say sorry for a harsh word, and ask again. In an interview, tell a story that really happened.",
    pre: `THINGS = [(False, False), (True, False), (False, True), (True, True)]
def talk(said, hurt=False, will=0, old=False):
    guess, told = 0, False
    for i, x in enumerate(said):
        heard = said[:i + 1]
        guess = next(j for j, (when, what) in enumerate(THINGS)
                     if (when or "S" not in heard) and (what or "B" not in heard))
        if x == "L": hurt = True
        if x in "PL": will = max(will, 1)
        if x == "I": will = 2
        if x == "Q" and guess == 3 and not hurt: told = True
    change = guess if will and not (old and guess == 0) else None
    if change != 3: return [change, 0]
    return [3, ${ONCE} if will == 1 else ${NIGHTS} if told else ${TWICE}]`,
    py: ({ first, said }, acts) => `second = [k for k in "${KEYS.join("")}" if k in ${JSON.stringify(said)}]
talks, now = [talk(["${first}"]), talk(second, ${first === "L" ? "True" : "False"}, 1, True)], []
for k in ${JSON.stringify(acts)}:
    if k == "night": talks.append(talk(now))
    elif k in ("again", "next"): now = []
    else: now.append(k)
RESULT = [talks, now]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.done, s.said]; },
  });
})();
// ==== behav.weakness ====
// A weakness as a limit that the other person has to know: a boast leaves a question mark at all six places of a human pyramid, while an honest limit, a step and a new number turn five of them into ticks.
(() => {
  // The pyramid: 0 is the top, 1 and 2 the middle row, 3 to 5 the bottom row. ON: who kneels on you at this place
  const ON = [[], [0], [0], [1], [1, 2], [2]], SIX = [0, 1, 2, 3, 4, 5], PLACE = { top: 0, middle: 2, edge: 5, centre: 4 };
  const load = i => ON[i].reduce((a, u) => a + (1 + load(u)) / 2, 0);   // everybody kneels on two people, so each of them gets half
  const KEYS = ["B", "W", "H", "S", "P", "N"], LAYOUT = ["H", "BN", "S", "W", "P"], CREW = ["Lea", "Ida", "Ben", "Tom", "Mia", "Kim"], Up = t => t[0].toUpperCase() + t.slice(1), both = (a, b) => a.map((e, i) => ({ e, c: b[i] }));
  // need: what each place asks of you. lim: your limit before and today. u: a need or a limit in words
  const JOBS = [["Nights", "moon"], ["App", "phone"], ["Tests", "checklist"], ["Projects", "calendar"], ["Hotline", "call"], ["Setup", "tool"]];
  const AT = [["at the top", "in the middle row", "in the middle row", "at the edge of the bottom row", "in the middle of the bottom row", "at the edge of the bottom row"], ["on the night shift", "in the App team", "in the Tests team", "in Projects", "on the Hotline", "in the Setup team"]];
  const SETS = {
    shoulder: [
      { need: SIX.map(load), lim: [.5, 1], u: { 0: "nobody", .5: "½ person", .75: "¾ person", 1: "1 person", 1.5: "1½ people" }, what: "carrying",
        B: "I'm just too strong!", W: "I have a weak shoulder.", H: "In spring, I could only carry half a person.", S: "Since spring, I've trained every morning.", P: "Now it's twice as much. Any more still hurts.", N: "It's all fine now!", as: "Twice as much as what?", how: "How weak is it?", does: "trains every morning",
        w: "Now Amira knows what to look at: how many people rest on you. At the top it's nobody, so there you'd be safe. For the rest, she'd have to know how weak it is.",
        h: "That's just enough for the middle row. The bottom row has to carry more, and as far as Amira knows, nothing has changed since spring.",
        hs: "That's just enough for the middle row. You've trained since then, so the bottom row may be possible too. But how much can you carry today?",
        s: "So it may be better by now, and the crosses in the bottom row disappear. But how much better? Amira doesn't know, so question marks come back.",
        p: "Twice half a person is one. At the edges only ¾ rests on you: ticks. In the middle of the bottom row it's 1½: a cross.",
        p0: "Twice half a person is one, so 1½ are too much: a cross. The edges would be all right. But if it was only one good day, Amira can't count on it.",
        s2: "So it wasn't only one good day, and it will still be like that at the show. Now Amira can count on one whole person, and the edges get ticks.",
        none: "nobody on you", zero: "nobody rests on your shoulder there", there: { .75: "¾ of a person would rest on you there", 1.5: "1½ people would rest on you there" }, lims: ["half a person", "one person"], then: "spring", bad: "if you couldn't hold them, all six would fall" },
      { need: [0, 2, 2, 8, 60, 8], lim: [2, 10], u: { 0: "no calls", 2: "2 calls a day", 8: "8 calls a day", 10: "10 calls a day", 60: "60 calls a day" }, what: "phoning",
        B: "I just help too much!", W: "I find it hard to phone people.", H: "Two years ago, two calls a day were my limit.", S: "Every morning, I take the first call.", P: "Now it's five times as many, but no more.", N: "It's all fine now!", as: "Five times as many as what?", how: "How many are too many?", does: "takes the first call",
        w: "Now Amira knows what to compare: the calls a day. On the night shift there are none, so that job is safe. For the rest, she'd have to know how many are too many.",
        h: "That's enough for App and Tests. The three jobs at the bottom have more calls, and as far as Amira knows, nothing has changed since then.",
        hs: "That's enough for App and Tests. You've practised since then, so the other three may be possible too. But how many calls can you manage today?",
        s: "That's a real step, so it may be better by now, and the crosses disappear. But how much better? Amira doesn't know, so question marks come back.",
        p: "Five times two is ten. Projects and Setup have eight calls a day: ticks. The Hotline has 60: a cross. Only your \"before\" turns the \"now\" into proof.",
        p0: "Five times two is ten, so 60 are too many: a cross. Eight would be all right. But what did you do? If it was only luck, Amira can't count on it.",
        s2: "So it wasn't luck: you've done something for it. Now Amira can count on ten calls a day, and Projects and Setup get ticks.",
        zero: "nobody has to phone there", there: { 8: "there are eight calls a day", 60: "there are 60 calls a day" }, lims: ["two calls", "ten calls"], then: "two years ago", bad: "after a few weeks, you and Amira would both be sorry" }],
    heights: [
      { need: [4, 2, 2, 0, 0, 0], lim: [1, 2], u: { 0: "on the floor", 1: "1 rung up", 2: "2 rungs up", 4: "4 rungs up" }, what: "being high up",
        B: "I'm just too brave!", W: "High up, I get dizzy.", H: "In spring, one rung of a ladder was my limit.", S: "Since spring, I've climbed a little every day.", P: "Now it's twice as high, but no higher.", N: "It's all fine now!", as: "Twice as high as what?", how: "How high is too high?", does: "climbs every day",
        w: "Now Amira knows what to look at: how high up you'd be. In the bottom row you kneel on the floor, so all three places are safe. For the rest, she'd have to know how high is too high.",
        h: "The bottom row is on the floor, so that's safe. The other places are more than one rung up, and as far as Amira knows, nothing has changed since spring.",
        hs: "The bottom row is on the floor, so that's safe. You've practised since then, so more may be possible. But how high up can you be today?",
        s: "So it may be better by now, and the crosses higher up disappear. But how much better? Amira doesn't know, so question marks come back.",
        p: "Twice one rung is two. The middle row is exactly two rungs up: ticks. The top is four rungs up: a cross.",
        p0: "Twice one rung is two, so the top is too high: a cross. The middle row would be all right. But if it was only one good day, Amira can't count on it.",
        s2: "So it wasn't only one good day, and it will still be like that at the show. Now Amira can count on two rungs, and the middle row gets ticks.",
        zero: "you're on the floor there", there: { 2: "you'd be two rungs up there", 4: "you'd be four rungs up there" }, lims: ["one rung", "two rungs"], then: "spring", bad: "if you fell, you'd pull others down with you" },
      { need: [5, 1, 1, 0, 0, 0], lim: [.5, 2], u: { 0: "never alone", .5: "½ day alone", 1: "1 day alone", 2: "2 days alone", 5: "5 days alone" }, what: "working alone",
        B: "I just help too much!", W: "When I work alone, I get stuck.", H: "Two years ago, half a day alone was my limit.", S: "Every evening, I write a plan for the next day.", P: "Now it's four times as long, but no longer.", N: "It's all fine now!", as: "Four times as long as what?", how: "How long is too long?", does: "plans the next day",
        w: "Now Amira knows what to compare: the days alone. In the three jobs at the bottom you're never alone, so those are safe. For the rest, she'd have to know how long is too long.",
        h: "In the three jobs at the bottom you're never alone, so those are safe. The others need more than half a day, and as far as Amira knows, nothing has changed since then.",
        hs: "In the three jobs at the bottom you're never alone, so those are safe. You plan your days now, so more may be possible. But how long can you work alone today?",
        s: "That's a real step, so it may be better by now, and the crosses disappear. But how much better? Amira doesn't know, so question marks come back.",
        p: "Four times half a day is two days. App and Tests have one day alone: ticks. The night shift has five: a cross. Only your \"before\" turns the \"now\" into proof.",
        p0: "Four times half a day is two, so five are too many: a cross. One day would be all right. But what did you do? If it was only luck, Amira can't count on it.",
        s2: "So it wasn't luck: you've done something for it. Now Amira can count on two days alone, and App and Tests get ticks.",
        zero: "you're never alone there", there: { 1: "you'd be alone for a whole day", 5: "you'd be alone for five days" }, lims: ["half a day", "two days"], then: "two years ago", bad: "after a few weeks, you and Amira would both be sorry" }],
  };
  const ASK = ["What can't you do well?", "What's your greatest weakness?"], spot = (i, v) => v ? `job ${AT[1][i]}` : `place ${AT[0][i]}`, one = i => i % 4 ? "a" : "the";   // there are two edges and two in the middle row

  // What she knows is what you've said since the last "all fine": from it follows what she can count on, and where it surely ends
  const since = said => said.slice(said.lastIndexOf("N") + 1);
  function bounds(weak, said) {
    const has = k => since(said).includes(k), [was, now] = SETS[weak][0].lim;
    if (!has("W") && !has("H")) return null;
    if (!has("H")) return [0, Infinity];
    return [has("S") && has("P") ? now : was, has("P") ? now : has("S") ? Infinity : was];
  }
  const marks = (weak, said) => { const b = bounds(weak, said); return SETS[weak][0].need.map(n => !b ? "?" : n <= b[0] ? "yes" : n > b[1] ? "no" : "?"); };
  const TURNS = { shoulder: ["edge", "centre", "middle", "top"], heights: ["middle", "top", "edge"] };
  const fresh = (weak, place) => ({ weak, place, said: [], now: null, say: "ask", end: null, fall: false });
  const tell = (s, add, f, q) => add(null, s, ...[0, 1].map(v => f(SETS[s.weak][v], v)), q);
  const free = (s, k) => s.mine && !s.end && !s.said.includes(k), all = s => marks(s.weak, s.said).every(m => m === "?");

  function say(s, k, add, q) {
    const had = since(s.said), has = x => had.includes(x), knew = has("W") || has("H"); s.said.push(k); s.now = k;
    const go = (bub, f) => { s.say = bub; tell(s, add, (K, v) => `"${K[k]}" ${f(K, v)}`, q); };
    if (k === "B") return go("nice", (K, v) => knew ? "That's praise. It doesn't tell Amira anything about your limit, so nothing changes on her plan." : v ? "That's a disguised strength. Amira still doesn't know what you find hard, so she has to be careful with all six jobs." : "That's praise, and not an answer. Amira still doesn't know what could go wrong, so she has to be careful at all six places.");
    if (k === "N") return go(knew ? "again" : "what", () => knew ? "Then it isn't a weakness any more, and she had asked for one. So she's back at the start: what can't you do today? It could be anything." : "\"What is?\" asks Amira. She doesn't know what you mean, so nothing changes on her plan.");
    if (k === "W") return has("H") ? go("know", () => "That's true, but it isn't new to Amira: your limit has already told her more.") : go("how", K => K.w);
    if (k === "H") return has("S") && has("P") ? go("clear", K => K.p) : has("P") ? go("why", K => K.p0) : has("S") ? go("today", K => K.hs) : go("today", K => K.h);
    if (k === "S") return !knew ? go("for", () => "\"What for?\" asks Amira. As long as she doesn't know what's hard for you, that doesn't help her.") : !has("H") ? go("know", () => "That's good. But where did you start, and where are you now? As long as Amira doesn't know that, nothing changes on her plan.") : has("P") ? go("clear", K => K.s2) : go("help", K => K.s);
    return !has("H") ? go("as", K => `"${K.as}" asks Amira. Without your limit from before, that doesn't say how much it is.`) : has("S") ? go("clear", K => K.p) : go("why", K => K.p0);
  }
  // She decides by the mark at the free place
  function ask(s, add) {
    const i = PLACE[s.place], m = marks(s.weak, s.said), b = bounds(s.weak, s.said), n = m.filter(x => x === "yes").length; s.end = m[i]; s.now = null; s.say = m[i] === "yes" ? "in" : "sorry"; s.done.push([i, s.said.length, m[i]]);
    tell(s, add, (K, v) => {
      const at = AT[v][i], need = K.need[i], now = b && b[0] === SETS[s.weak][0].lim[1] || b && b[1] === SETS[s.weak][0].lim[1];
      if (m[i] === "yes") return `${v ? `You get the job ${at}.` : `You kneel down ${at}, and the pyramid holds.`} ${n === 5 ? `Amira could count on you, because she knew your limit. Your answer has closed one ${v ? "job" : "place"} to you, and opened five.` : `Amira didn't need to know more: ${need ? `even your limit from ${K.then} is enough there` : `${K.zero}, so your weakness doesn't matter`}.`}`;
      if (m[i] === "no") return `${v ? "Not this job" : "Not this place"}: ${K.there[need]}, and ${now ? "" : "as far as Amira knows, "}${K.lims[now ? 1 : 0]} is your limit. So Kim gets it. ${now ? `That's good for you too: ${K.bad}.` : "You haven't told her what has changed since then."}`;
      return `There's still a question mark at this ${v ? "job, and if it goes wrong, the whole team has to help out" : "place, and if it goes wrong, all six fall"}. So Kim gets it. Kim isn't better than you, but Amira knows what Kim can't do.`;
    });
  }
  const MOVE = {
    ask,
    again(s, add) { Object.assign(s, fresh(s.weak, s.place)); tell(s, add, (K, v) => `The same question once more, and Amira knows nothing yet. Which sentences does she really need for ${v ? "this job" : "this place"}?`); },
    next(s, add) { const L = TURNS[s.weak]; Object.assign(s, fresh(s.weak, L[(L.indexOf(s.place) + 1) % L.length])); const i = PLACE[s.place]; tell(s, add, (K, v) => `Now ${v ? "the" : one(i)} ${spot(i, v)} is free, and your weakness is the same. What does Amira have to know this time?`); },
  };

  // The questions of the demonstration
  const QS = {
    B: w => ({ q: { e: `Amira asks what you can't do well, and you say: "${SETS[w][0].B}" What becomes of the six question marks?`, c: `Amira asks for your greatest weakness, and you say: "${SETS[w][1].B}" What becomes of the six question marks?` }, opts: both(["Ticks: she likes the answer", "They stay question marks", "Crosses: she doesn't want you"], ["Ticks: she likes the answer", "They stay question marks", "Crosses: she doesn't want you"]), a: 1, why: { e: "You haven't told her what could go wrong. And whoever doesn't know that has to be careful everywhere.", c: "You haven't told her what you find hard. And whoever doesn't know that has to be careful everywhere." } }),
    W: w => ({ q: { e: `Now you name your weakness: "${SETS[w][0].W}" What becomes of the six question marks?`, c: `Now you name your weakness: "${SETS[w][1].W}" What becomes of the six question marks?` }, opts: both(["All of them turn into crosses", "All of them stay", "At least one turns into a tick"], ["All of them turn into crosses", "All of them stay", "At least one turns into a tick"]), a: 2, why: { e: `If Amira knows what's hard for you, she also knows where it doesn't matter: ${w === "shoulder" ? "at the top, nobody rests on you" : "in the bottom row, you're on the floor"}.`, c: `If Amira knows what's hard for you, she also knows where it doesn't matter: ${w === "shoulder" ? "on the night shift, nobody phones" : "in three of the jobs, you're never alone"}.` } }),
    S: w => ({ q: { e: `Now you add: "${SETS[w][0].S}" What becomes of the crosses?`, c: `Now you add: "${SETS[w][1].S}" What becomes of the crosses?` }, opts: both(["They turn into question marks", "They turn into ticks", "They stay crosses"], ["They turn into question marks", "They turn into ticks", "They stay crosses"]), a: 0, why: { e: "Practice helps, but how much? Amira only knows that it may be better by now. So the crosses disappear, and the ticks have to wait for a number.", c: "Practice helps, but how much? Amira only knows that it may be better by now. So the crosses disappear, and the ticks have to wait for a number." } }),
    P: w => ({ q: { e: `Now you add: "${SETS[w][0].P}" How many of the six places get a tick?`, c: `Now you add: "${SETS[w][1].P}" How many of the six jobs get a tick?` }, opts: ["3", "5", "6"], a: 1, why: { e: w === "shoulder" ? "Twice half a person is one person. That's enough everywhere, except in the middle of the bottom row: 1½ people rest there." : "Twice one rung is two. That's enough everywhere, except at the top: it's four rungs up.", c: w === "shoulder" ? "Five times two calls is ten. That's enough everywhere, except on the Hotline with its 60 calls a day." : "Four times half a day is two days. That's enough everywhere, except on the night shift with its five days." } }),
    N: () => ({ q: { e: "Now you say: \"It's all fine now!\" What becomes of the marks?", c: "Now you say: \"It's all fine now!\" What becomes of the marks?" }, opts: both(["Six ticks: there's no problem left", "Six question marks", "Nothing changes"], ["Six ticks: there's no problem left", "Six question marks", "Nothing changes"]), a: 1, why: { e: "Nobody is good at everything. If this isn't your weakness any more, then what is? You haven't said, so she knows nothing again.", c: "Nobody is good at everything. If this isn't your weakness any more, then what is? You haven't said, so she knows nothing again." } }),
  };
  const outcome = ({ weak, place, said }) => marks(weak, KEYS.filter(k => said.includes(k)))[PLACE[place]];

  PLAY({
    id: "behav.weakness",
    name: ({ weak }) => weak === "shoulder" ? { e: "Your shoulder is weak. Why is it better to say so?", c: "Phoning is hard for you. Why say so in an interview?" } : { e: "You get dizzy high up. Why is it better to say so?", c: "You get stuck alone. Why say so in an interview?" },
    story: { e: "A gym club builds a human pyramid of six, and one place is free. Amira, the trainer, asks what you can't do well.", c: "\"What's your greatest weakness?\" Amira leads a team with six jobs, and you'd like to have the free one." },
    second: ["Interview", "speak"],
    task: { e: "See what each sentence changes on Amira's plan. Then it's your turn: talk to her until you get the place.", c: "See what each sentence changes for the six jobs. Then it's your turn: answer until you get the job." },
    press: { e: "On your turn: press a sentence to say it. When Amira knows enough, ask for the place.", c: "On your turn: press a sentence to say it. When Amira knows enough, ask for the job." },
    watch: { e: "The six question marks. Which sentence turns them into ticks, and which one brings them back?", c: "The six question marks. Which sentence turns them into ticks, and which one brings them back?" },
    got(inp) {
      const o = outcome(inp), K = SETS[inp.weak][0], need = K.need[PLACE[inp.place]], L = KEYS.filter(k => inp.said.includes(k));
      if (o === "yes" && need > K.lim[0]) return { e: "Your honest answer closed one place and opened five. What was your limit, what did you do, and where is it now? With these three, Amira could count on you, although this place needs what's hard for you.", c: "Your honest answer closed one job and opened five. How was it, what did you do, and how is it now? With these three, Amira could count on you, although this job needs what's hard for you." };
      if (o === "yes") return { e: "This place asks for little of what's hard for you, so Amira didn't have to know much. The closer a place comes to your weakness, the more she has to know: how it was, what you did, and how it is now.", c: "This job asks for little of what's hard for you, so Amira didn't have to know much. The closer a job comes to your weakness, the more she has to know: how it was, what you did, and how it is now." };
      if (o === "no" && !L.includes("P")) return { e: "You told Amira how it was, but not how it is now. So she had to plan with your old limit, and that's too little for this place. An honest answer has a second half: what you did, and where your limit is today.", c: "You told Amira how it was, but not how it is now. So she had to plan with your old limit, and that's too little for this job. An honest answer has a second half: what you did, and where your limit is today." };
      if (o === "no") return { e: "This place needs more than Amira can count on, and then no nice words help. Better a \"no\" now than a fall at the show. Look for a place where your weakness matters less: the same sentence does no harm there.", c: "This job needs more than Amira can count on, and then no nice words help. Better a \"no\" now than a bad year. Look for a job where your weakness matters less: the same sentence does no harm there." };
      return { e: "Amira didn't say no because of your weakness. She said no because she knew too little: a question mark counts like the worst case. Only what she knows can become a tick.", c: "Amira didn't say no because of your weakness. She said no because she knew too little: a question mark counts like the worst case. Only what she knows can become a tick." };
    },
    quiz: { q: { e: "Your neighbours need somebody to walk their dog after school. They ask what you find hard. Which answer gives you the best chance?", c: "You'd like a job where you test software all day. Which answer about your weakness gives you the best chance?" },
      opts: [{ e: "\"Nothing really. I'm good with every animal!\"", c: "\"I never stop until everything is perfect.\"" }, { e: "\"I'm a bit afraid of dogs, but I'll get used to it.\"", c: "\"I overlook small things, but I'm working on it.\"" }, { e: "\"I overslept every week. With two alarms: once a month.\"", c: "\"I often talked too fast. With notes, nobody asks twice.\"" }], a: 2,
      why: { e: "It's a real weakness, but in the morning, and the dog goes out after school. And there's a step and a number. \"Nothing\" leaves a question mark, and fear of dogs is the one thing that doesn't fit here.", c: "It's a real weakness, but testers don't have to give talks all day. And there's a step and a result. \"Perfect\" leaves a question mark, and overlooking things is the one weakness that doesn't fit here." } },
    start: { weak: "shoulder", place: "edge", said: ["B", "W", "H", "S", "P"] },
    inputs: [
      { k: "place", n: { e: "The free place", c: "The free job" }, t: "pick", opts: [["top", { e: "top", c: "Nights" }], ["middle", { e: "middle row", c: "Tests" }], ["edge", { e: "bottom, edge", c: "Setup" }], ["centre", { e: "bottom, middle", c: "Hotline" }]] },
      { k: "weak", n: { e: "What's hard for you", c: "What's hard for you" }, t: "pick", opts: [["shoulder", { e: "carrying", c: "phoning" }], ["heights", { e: "being high up", c: "working alone" }]] },
      { k: "said", n: { e: "What you tell Amira", c: "What you tell Amira" }, t: "many", opts: [["B", { e: "praise yourself", c: "disguised strength" }], ["W", { e: "what's hard", c: "the weakness" }], ["H", { e: "how it was", c: "how it was" }], ["S", { e: "what you do", c: "the step" }], ["P", { e: "how it is now", c: "progress" }], ["N", { e: "\"All fine!\"", c: "\"All fine!\"" }]] },
    ],
    check: ({ said }) => said.length ? "" : "Choose at least one sentence to tell Amira.",
    restart: true,
    tries: [
      { n: { e: "Only praise yourself", c: "Only the disguised strength" }, inp: { weak: "shoulder", place: "edge", said: ["B"] } },
      { n: { e: "The place with the most weight is free", c: "The job with the most calls is free" }, inp: { weak: "shoulder", place: "centre", said: ["W", "H", "S", "P"] } },
      { n: { e: "Say \"All fine!\" and no number", c: "Say \"All fine!\" and no number" }, inp: { weak: "shoulder", place: "edge", said: ["W", "H", "S", "N"] } },
    ],
    random(r) { const said = KEYS.filter(k => r() < ({ B: .4, N: .15 }[k] || .75)); return { weak: r() < .5 ? "shoulder" : "heights", place: Object.keys(PLACE)[Math.floor(r() * 4)], said: said.length ? said : ["W"] }; },
    hint: { e: "This changes the talk that you watch. On your turn, you have the other weakness.", c: "This changes the interview that you watch. On your turn, you have the other weakness." },
    run(inp, add) {
      const s = { ...fresh(inp.weak, inp.place), mine: false, done: [], fall: true, say: "never" }, i = PLACE[inp.place];
      add(null, s, "At last year's show, somebody had a bad knee and told nobody. The knee didn't hold, and all six fell on the mats. So this year, Amira asks everybody first.", "Last year, somebody in this team kept quiet about what they found hard. When it came out, the other five had to do their work as well. So now, Amira asks everybody first.");
      s.fall = false; s.say = "ask";
      tell(s, add, (K, v) => v ? `"${ASK[1]}" she asks you. The ${spot(i, 1)} is free. She doesn't know you yet, and it could be anything. So every job gets a question mark.` : `"${ASK[0]}" she asks you. ${Up(one(i))} ${spot(i, 0)} is free. Is it your back, your knee, the height? She can't know, so every place gets a question mark.`);
      for (const k of KEYS.filter(k => inp.said.includes(k))) { const has = x => s.said.includes(x); say(s, k, add, k === "B" || k === "W" || k === "S" && has("H") || k === "P" && has("H") && has("S") || k === "N" && has("H") ? QS[k](inp.weak) : null); }
      ask(s, add);
      const weak = inp.weak === "shoulder" ? "heights" : "shoulder"; Object.assign(s, fresh(weak, TURNS[weak][0]), { mine: true }); const j = PLACE[s.place];
      tell(s, add, (K, v) => `Now it's your turn, and you have another weakness: ${v ? weak === "shoulder" ? "phoning people is hard for you" : "alone, you get stuck" : weak === "shoulder" ? "your shoulder is weak" : "high up, you get dizzy"}. ${v ? "The" : Up(one(j))} ${spot(j, v)} is free. What do you tell Amira?`);
      return s.done.slice();
    },
    acts: (s, { code: C }) => s.end ? [{ k: "again", n: { e: "Talk again", c: "Talk again" }, ic: "reset" }, { k: "next", n: { e: "Another place", c: "Another job" }, ic: "fwd" }] : [{ k: "ask", n: { e: "Ask for the place", c: "Ask for the job" }, ic: "check" }, { k: "next", n: { e: "Another place", c: "Another job" }, ic: "fwd" }],
    act: (s, k, add) => MOVE[k] ? MOVE[k](s, add) : say(s, k, add),
    tap: (k, s) => free(s, k) ? { act: k } : null,
    draw(s, { code: C }) {
      const v = C ? 1 : 0, K = SETS[s.weak][v], m = marks(s.weak, s.said), b = bounds(s.weak, s.said), f = PLACE[s.place], P = [], done = s.end, box = (x, y, X, Y) => [[x, y], [X, y], [X, Y], [x, Y]];
      const text = (k, x, y, t, cls) => P.push({ s: "text", k, x, y, v: t, cls }), small = (k, x, y, t, cls) => P.push({ s: "circle", k, x, y: y + 9, r: 0, v: t, cls }), wide = t => [...t].reduce((a, h) => a + ("ijl:,.!' ".includes(h) ? 3.7 : "ftr-?\"".includes(h) ? 5.4 : "mwMW".includes(h) ? 11.4 : /[A-Z]/.test(h) ? 9 : 7.4), 0);
      const X = i => 173 + (i ? i < 3 ? (i - 1.5) * 112 : (i - 4) * 112 : 0), Y = i => 31 + (i ? i < 3 ? 1 : 2 : 0) * 54, INK = "var(--ink)";
      // what Amira says
      const SAY = { never: "Never again!", ask: ASK[v], nice: "That's nice. And?", how: K.how, today: "And how is it today?", help: "And does it help?", clear: "That's clear. Thank you!", why: "How did you do that?", for: "What for?", as: K.as, know: "And the rest?", again: "And what's hard today?", what: "What is?", in: C ? "The job is yours!" : "The place is yours!", sorry: C ? "Not this job, sorry." : "Not this place, sorry." }, t = SAY[s.say], w = wide(t) + 20;
      P.push({ s: "poly", k: "bub", pts: [[13, 3], [3 + w, 3], [8 + w, 8], [8 + w, 18], [3 + w, 23], [30, 23], [25, 31], [20, 23], [13, 23], [8, 18], [8, 8]], cls: "on" }); text("bubt", 8 + w / 2, 13, t);
      P.push({ s: "pic", k: "amira", pic: "woman", x: 25, y: 55, r: 40 }); text("amiran", 26, 87, "Amira");
      const inside = done === "yes"; if (!s.fall && !inside) { P.push({ s: "pic", k: "you", pic: "person", x: 321, y: 55, r: 40 }); text("youn", 321, 87, "You"); }
      if (!C) P.push({ s: "poly", k: "mat", pts: box(0, 193, 346, 199), fill: "var(--inbd)" });
      const face = (i, x, y, r, oh, cls) => { P.push({ s: "circle", k: "m" + i, x, y, r, cls }); text("e" + i, x, y - 2, "\u2022 \u2022"); P.push(oh ? { s: "circle", k: "o" + i, x, y: y + 4.5, r: 1.6, line: INK } : { s: "poly", k: "o" + i, open: true, line: INK, pts: [[x - 4, y + 3], [x - 2, y + 5], [x + 2, y + 5], [x + 4, y + 3]] }); };
      // last year: six bodies, each turned by an angle
      const BODY = [[3, -13], [8, -12], [23, -22], [27, -18], [10, -4], [8, 6], [15, 26], [9, 29], [0, 13]], ALL = BODY.concat(BODY.slice(0, -1).reverse().map(([p, q]) => [-p, q])), turn = (x, y, a, L) => L.map(([p, q]) => [x + p * Math.cos(a) - q * Math.sin(a), y + p * Math.sin(a) + q * Math.cos(a)]);
      if (s.fall && !C) [[70, 165, -1.5], [118, 158, 2.6], [172, 166, .4], [226, 160, -2.3], [282, 164, 1.7], [176, 112, 3.6]].forEach(([x, y, a], i) => { P.push({ s: "poly", k: "b" + i, pts: turn(x, y, a, ALL), cls: i ? "seen" : "bad" }); const [h] = turn(x, y, a, [[0, -22]]); face(i, h[0], h[1], 10, true, i ? "" : "bad"); });
      else SIX.forEach(i => {
        const x = X(i), y = Y(i), mine = i === f, who = mine ? done ? inside ? "You" : "Kim" : "free" : CREW[i < f ? i : i - 1], need = !done && b ? K.u[K.need[i]] : "";
        if (C) {
          P.push({ s: "poly", k: "f" + i, pts: box(x - 54, y + 2, x + 54, y + 52), cls: s.fall ? i === 4 ? "bad" : "wait" : mine ? "on" : "" }, { s: "pic", k: "p" + i, pic: JOBS[i][1], x: x - 38, y: y + 19, r: 26 }); text("n" + i, x + 2, y + 17, JOBS[i][0]);
          (done && mine ? text : small)("w" + i, x + (need ? 10 : 2), y + 38, s.fall ? i === 4 ? "gone" : "+1 hour" : need || who);
        } else {
          P.push({ s: "poly", k: "f" + i, pts: [[-52, 6], [-46, 0], [46, 0], [52, 6], [52, 54], [41, 54], [41, 18], [-41, 18], [-41, 54], [-52, 54]].map(([p, q]) => [x + p, y + q]), cls: mine ? "on" : done ? "seen" : "" }); (mine ? text : small)("n" + i, x - 29, y + 9, who);
          if (need) small("w" + i, x, y + 45, need);
        }
        if (s.fall) return; if (done) return C ? 0 : face(i, x, y + 22, 13, false, mine ? "on" : "");
        const q = m[i], cx = C ? x + 41 : x, cy = C ? y + 15 : y + 22, r = C ? 10 : 12, cls = q === "?" ? "wait" : q === "yes" ? "ok" : "bad"; P.push({ s: "circle", k: "m" + i, x: cx, y: cy, r, cls });
        if (q === "?") text("q" + i, cx, cy + .5, "?"); else P.push({ s: "poly", k: "t" + i, open: true, cls, pts: q === "yes" ? [[cx - 5, cy], [cx - 1, cy + 4], [cx + 5, cy - 5]] : [[cx - 4, cy - 4], [cx, cy], [cx + 4, cy - 4], [cx, cy], [cx + 4, cy + 4], [cx, cy], [cx - 4, cy + 4]] });
      });
      // the sentences you can say
      LAYOUT.forEach((row, j) => [...row].forEach((k, i) => {
        const y = 204 + j * 30.5, w = row.length > 1 ? 171 : 346, x = i * 175, Y = y + 28.5, X = x + w, said = s.said.includes(k), can = free(s, k);
        P.push({ s: "poly", k: "c" + k, pts: [[x, y], [X, y], ...Array(w > 171 ? 40 : 24).fill([X, y + 14]), [X, Y], [x, Y]], cls: s.now === k ? "on" : said ? "seen" : s.mine && !s.end ? "" : "dim", ...(can ? { tap: k, lbl: `Say: ${K[k]}` } : {}) });
        text("ct" + k, (x + X) / 2 - (can ? 6 : 0) + (said ? 6 : 0), y + 14, `"${K[k]}"`, said || s.mine && !s.end ? "" : "dim"); if (said) small("cn" + k, x + 11, y + 14, `${s.said.indexOf(k) + 1}.`);
      }));
      const S = since(s.said), has = k => S.includes(k), low = b && (b[0] === 0 ? K.none || K.u[0] : K.u[K.lim[b[0] === SETS[s.weak][0].lim[0] ? 0 : 1]]);
      const know = [["what's hard for you", b ? K.what : "?"], ["how it was", has("H") ? K.u[K.lim[0]] : "?"], ["what you do about it", has("S") ? b ? K.does : "something" : "?"], ["how it is now", has("P") && has("H") ? K.u[K.lim[1]] : "?"], ["what's surely all right", b ? low : "nothing yet"]];
      const page = [["A real weakness", !!b, "not said"], ["How it shows up, or how it was", has("H"), "not said"], ["A step against it", has("S"), "not said"], ["Progress: before and now", has("H") && has("P"), has("P") ? "no \"before\"" : "not said"], ["It fits this job", m[f] === "yes", m[f] === "no" ? "no" : "can't tell"]];
      return [
        { t: "scene", k: "plan", can: "Press a sentence to say it", cap: s.fall ? C ? "Last year in the team" : "Last year at the show" : done ? C ? "The team" : "The show" : C ? `Free job: ${JOBS[f][0]}. Which jobs could you do?` : "Amira's plan: where would you be safe?", x: [0, 346], y: [0, 357], h: 371, down: true, mw: 470, shapes: P,
          alt: `${s.fall ? C ? "The Hotline has nobody, and the other five jobs take one hour more" : "All six lie on the mats" : done ? `${inside ? "You are" : "Kim is"} ${AT[v][f]}` : SIX.map(i => `${C ? JOBS[i][0] : AT[0][i]}${i === f ? " (free)" : ""}: ${b ? K.u[K.need[i]] + ", " : ""}${{ yes: "tick", no: "cross", "?": "question mark" }[m[i]]}`).join("; ")}. Amira says: ${t}` },
        { t: "table", k: "know", more: true, cap: "What Amira knows about you", cols: ["", "so far"], rows: know.map(([n, x], i) => ({ k: "k" + i, cells: [n, x], cls: x === "?" || x === "nothing yet" ? "" : "ok" })) },
        C ? { t: "lines", k: "page", more: true, prose: true, cap: "What the interviewer writes down", items: page.map(([n, ok, no], i) => ({ k: "p" + i, v: n, sub: ok ? "plus" : no, cls: ok ? "ok" : "" })) }
          : { t: "table", k: "talks", more: true, cap: "Your talks so far", cols: ["free place", "said", "yours?"], rows: s.done.slice(-4).map(([i, n, r], j, L) => ({ k: "r" + (s.done.length - L.length + j), cells: [["top", "middle row", "middle row", "bottom, edge", "bottom, middle", "bottom, edge"][i], n, r === "yes" ? "yes" : r === "no" ? "too much" : "not sure"], cls: r === "yes" ? "ok" : "" })) },
      ];
    },
    goals: [
      { n: { e: "On your turn, get a place that was too much for you in spring, with only 3 sentences", c: "On your turn, get a job that was too much for you two years ago, with only 3 sentences" }, ok: x => x.s.mine && x.s.end === "yes" && x.s.said.length === 3 && SETS[x.s.weak][0].need[PLACE[x.s.place]] > SETS[x.s.weak][0].lim[0], by: { acts: ["H", "S", "P", "ask"] } },
      { n: { e: "On your turn, get a place with one single sentence", c: "On your turn, get a job with one single sentence" }, ok: x => x.s.mine && x.s.end === "yes" && x.s.said.length === 1, by: { acts: ["next", "next", "W", "ask"] } },
      { n: { e: "On your turn, tell her how it was, what you do and how it is now, and still get a no", c: "On your turn, tell her how it was, what you do and how it is now, and still get a no" }, ok: x => x.s.mine && x.s.end === "no" && ["H", "S", "P"].every(k => since(x.s.said).includes(k)), by: { acts: ["next", "H", "S", "P", "ask"] } },
    ],
    think: ["Before the interview, make this plan for your job: <b>what does it need every single day?</b> Pick a true weakness that isn't on that list.", "One number says little. Two numbers show how far you've come: how it was, and how it is now. In between stands what you did.", "Say what's still left. \"It's all gone\" sounds better, but it sends the other person back to the start.", "Whoever hears nothing doesn't think \"no problem\". They think \"I don't know\", and they plan for the worst."],
    life: ["The sign in a lift says: eight people at most. That's bad news for the ninth, but eight can ride without worrying.", "You find a mushroom in the forest and don't know it. Perhaps it's delicious, but you leave it there: a question mark counts like a no.", "A swimming teacher first asks how far you can swim. Then nobody ends up in water that's too deep."],
    map: [["Amira's plan", "What the interviewer has to find out: can you do this job?"], ["What a place asks of you", "What the job needs every day"], ["\"I'm just too strong!\"", "A disguised strength"], ["\"In spring, I could only carry half a person\"", "How the weakness shows up"], ["\"I've trained every morning\"", "A concrete step"], ["\"Twice as much. Any more still hurts\"", "Evidence of progress, and what's still left"], ["The place where the most people rest on you", "A core skill: a weakness here may rule you out"]],
    limit: "Real interviewers don't put ticks on a plan. They also look at everything that you do well, and if something isn't clear, they can ask again. The weights fit only if all six are equally heavy, and lean evenly on the two below them. The rungs, calls and days are invented. And in an interview, talk about how you work, not about your health: that's private.",
    pre: `ON = [[], [0], [0], [1], [1, 2], [2]]
def load(place):
    return sum((1 + load(above)) / 2 for above in ON[place])
NEED = {"shoulder": [load(p) for p in range(6)],
        "heights": [4, 2, 2, 0, 0, 0]}
LIMIT = {"shoulder": (0.5, 1), "heights": (1, 2)}
def marks(weak, said):
    while "N" in said: said = said[said.index("N") + 1:]
    was, now = LIMIT[weak]
    if "W" not in said and "H" not in said: return ["?"] * 6
    low, high = 0, float("inf")
    if "H" in said:
        low = now if "S" in said and "P" in said else was
        high = now if "P" in said else high if "S" in said else was
    return ["yes" if n <= low else "no" if n > high else "?" for n in NEED[weak]]
TURNS = {"shoulder": [5, 4, 2, 0], "heights": [2, 0, 5]}`,
    py: ({ weak, place, said }, acts) => `weak, place, done = "${weak}", ${PLACE[place]}, []
said = [k for k in "${KEYS.join("")}" if k in ${JSON.stringify(said)}]
def ask(): done.append([place, len(said), marks(weak, said)[place]])
ask()
weak = "heights" if weak == "shoulder" else "shoulder"
row, said = TURNS[weak], []
place = row[0]
for k in ${JSON.stringify(acts)}:
    if k == "ask": ask()
    elif k == "again": said = []
    elif k == "next": place, said = row[(row.index(place) + 1) % len(row)], []
    else: said.append(k)
RESULT = [done, said, marks(weak, said)]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.done, s.said, marks(s.weak, s.said)]; },
  });
})();
// ==== behav.salary ====
// Three offers as three lines over time: eight red tomatoes today count once, one more a day counts every day, and the green ones count only if you're still there on the day when they turn red.
(() => {
  const OFFERS = { Early: { joining: 8, base: 5, shares: 0 }, Steady: { joining: 0, base: 6, shares: 0 }, Late: { joining: 0, base: 5, shares: 2 } }, NAMES = Object.keys(OFFERS);
  const CLIFF = 12, ASKS = { once: ["joining", 6], monthly: ["base", 1] }, TURNS = [10, 4, 20, 11];
  const askFor = (o, a) => a ? { ...o, [ASKS[a][0]]: o[ASKS[a][0]] + ASKS[a][1] } : o;
  function received(offer, months, price) {
    let total = offer.joining;
    for (let m = 1; m <= months; m++) { total += offer.base; if (m === CLIFF) total += CLIFF * offer.shares * price; else if (m > CLIFF) total += offer.shares * price; }
    return total;
  }
  const totals = (n, p, a) => NAMES.map(k => received(askFor(OFFERS[k], a), n, p)), front = L => L.indexOf(Math.max(...L));
  const co = t => `<code>${t}</code>`, few = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, word = n => ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] || n, opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c }));
  const CODE = `CLIFF = 12   # the first shares: after a year, all at once

offers = {
    "Early":  {"joining": 8, "base": 5, "shares": 0},
    "Steady": {"joining": 0, "base": 6, "shares": 0},
    "Late":   {"joining": 0, "base": 5, "shares": 2},
}

def received(offer, months, price):
    total = offer["joining"]  # once
    for month in range(1, months + 1):
        total += offer["base"]  # every month
        if month == CLIFF:
            total += CLIFF * offer["shares"] * price
        elif month > CLIFF:
            total += offer["shares"] * price
    return total

def best_offer(months, price):
    return max(offers, key=lambda name:
               received(offers[name], months, price))

def counter_offers(offer, months, price):
    once = {**offer, "joining": offer["joining"] + 6}
    monthly = {**offer, "base": offer["base"] + 1}
    return [received(o, months, price)
            for o in (once, monthly)]`;
  const ln = t => CODE.split("\n").findIndex(l => l.includes(t)) + 1, LOOP = [ln("for month"), ln("total += offer[\"base\"]")], DUE = ln("if month == CLIFF"), AT = d => d === 0 ? [ln("total = offer")] : d < CLIFF ? LOOP : d === CLIFF ? [...LOOP, DUE, DUE + 1] : [...LOOP, DUE, DUE + 2, DUE + 3];

  // What to say about a day, for both views. Every plant gives at least five a day, so only what comes on top makes a difference
  function tale(d, n, p) {
    const g = 2 * d, end = d === n, hol = end ? " Your holiday starts today" : "", go = end ? " You leave now" : "";
    if (d === 0) return [`Your holiday starts ${n === 1 ? "tomorrow" : `in ${n} days`}. Every plant gives at least five red ones a day, so the lines show only what comes on top. Today that's eight on Early, and nothing yet on the others.`,
      `You'll leave after ${few(n, "month")}. Every offer pays at least 5 a month, so the lines show only what comes on top. Today that's 8 in ${co("joining")} for Early, and nothing yet for the others.`];
    if (d === 1) return [`One day later, Steady has one on top. Early's eight stay eight, because they came only once. And on Late, the first two are still green, so they don't count.${end ? hol + ", and Early is far in front." : ""}`,
      `Month 1: Steady's ${co("base")} is 6, so it has 1 on top. Early's 8 stay 8, because ${co("joining")} comes only once. And Late's first 2 in ${co("shares")} aren't yours yet (not vested), so they don't count.${end ? go + ", and Early is far in front." : ""}`];
    if (d < 8) return [`Steady has ${word(d)} on top now, and Early still has eight. Early's line is flat, and Steady's climbs by one every day.${end ? hol + ", so there's no time left to catch up." : " So it's only a question of time."}`,
      `Steady has ${d} on top now, and Early still has 8. Early's line is flat, and Steady's climbs by 1 every month.${end ? go + ", so there's no time left to catch up." : " So it's only a question of time."}`];
    if (d === 8) return [`Now they have the same: one a day for eight days makes eight.${end ? hol + ", so both are equally good." : " From tomorrow, Steady is in front."}`, `Now they have the same: 1 a month for 8 months makes 8.${end ? go + ", so both are equally good." : " From next month, Steady is in front."}`];
    if (d < CLIFF) return [`Steady has ${word(d)} on top now, Early still has eight. On Late, there are ${g} green ones. ${end ? `Your holiday starts today, so they all stay behind: ${p === 1 ? "they'd have turned red" : "some of them might have turned red"} ${d === 11 ? "tomorrow" : "on day 12"}.` : p === 1 ? "If your holiday started today, they'd all stay behind, because they turn red only tomorrow." : "If your holiday started today, they'd all stay behind, because none of them turns red before tomorrow."}`,
      `Steady has ${d} on top now, Early still has 8. Late has collected ${g} in ${co("shares")}, but ${co("month")} hasn't reached ${co("CLIFF")}. ${end ? "You leave now, so you lose all of them." : "If you left now, you'd lose all of them."}`];
    if (d === CLIFF) return p === 1 ? [`All 24 green ones turn red today${end ? ", just before your holiday starts" : ""}. For eleven days, Late had nothing on top. Now it has twice as much on top as Steady.`, `${co("month == CLIFF")}: 24 in ${co("shares")} come all at once${end ? ", just before you leave" : ""}. For eleven months, Late had nothing on top. Now it has twice as much on top as Steady.`]
      : p ? [`Twelve of the 24 green ones turn red today, the others are rotten. So Late has twelve on top, just like Steady. Waiting for them is only worth it if more than half turn red.`, `${co("month == CLIFF")}: 24 in ${co("shares")} come, but with a ${co("price")} of 0.5 they're worth 12. That's as much as Steady has on top. The shares are only worth it if the price is above 0.5.`]
      : [`All 24 green ones are rotten. So Late still has nothing on top. They looked like a lot, but nobody had promised that they'd turn red.`, `${co("month == CLIFF")}: 24 in ${co("shares")} times a ${co("price")} of 0 makes 0. So Late still has nothing on top. They looked like a lot, but nobody had promised what they'd be worth.`];
    return p === 1 ? [`On Late, two more turn red every day now. So its line climbs twice as fast as Steady's: ${g} to ${d}. And Early still has its eight.${end ? hol + "." : ""}`, `After ${co("CLIFF")}, 2 in ${co("shares")} come every month. So Late's line climbs twice as fast as Steady's: ${g} to ${d}. And Early still has its 8.${end ? go + "." : ""}`]
      : p ? [`On Late, only one of two green ones turns red. That makes one a day, just like on Steady: both have ${word(d)} on top. And Early still has its eight.${end ? hol + "." : ""}`, `After ${co("CLIFF")}, 2 in ${co("shares")} times 0.5 makes 1 a month, just like Steady: both have ${d} on top. And Early still has its 8.${end ? go + "." : ""}`]
      : [`On Late, nothing green turns red any more. It has nothing on top, while Steady has ${word(d)}, and even Early has eight.${end ? hol + "." : ""}`, `With a ${co("price")} of 0, the ${co("shares")} add nothing, month after month. Late has nothing on top, while Steady has ${d}, and even Early has 8.${end ? go + "." : ""}`];
  }
  function question(d, n) {
    if (d === n && n > 1 && n < 8) return { q: { e: `Early had eight more at the start, and Steady catches up by one every day. Who's in front when your holiday starts, after ${n} days?`, c: `Early got 8 in joining, and Steady's base is 1 higher every month. Who's in front when you leave, after ${n} months?` }, opts: opt(["Early"], ["Steady"], ["They have the same"]), a: 0, why: { e: `After ${n} days, Steady has caught up by ${n}. It would need eight.`, c: `After ${n} months, Steady has caught up by ${n}. It would need 8.` } };
    if (d === 8) return { q: { e: "Early started with eight more, and Steady catches up by one every day. On which day do they have the same?", c: "Early started with 8 more, and Steady catches up by 1 every month. In which month do they have the same?" }, opts: opt(["On day 5", "In month 5"], ["On day 8", "In month 8"], ["Never: eight is too much", "Never: 8 is too much"]), a: 1, why: { e: "Eight behind, and one closer every day: that takes eight days. A small plus that comes every day beats a big one that comes once. It only needs time.", c: "8 behind, and 1 closer every month: that takes 8 months. A small plus that comes every month beats a big one that comes once. It only needs time." } };
    if (d === 11) return { q: { e: `It's day 11, and 22 green ones hang on Late. How many of them ${n === 11 ? "can you take with you, if your holiday starts today" : "could you take with you, if your holiday started today"}?`, c: "It's month 11, and Late has promised you 22 in shares so far. How many of them do you have if you leave now?" }, opts: opt(["All 22", "All 22"], ["Nearly all: only one day is missing", "Nearly all: only one month is missing"], ["None"]), a: 2, why: { e: "Only red ones count, and none of them turns red before day 12. One day too early is as bad as eleven days too early.", c: "Before the cliff, nothing is yours. One month too early is as bad as eleven months too early." } };
    return null;
  }

  // Your turn: a plant, a wish, and then the days pass
  const mine = (turn, was) => ({ n: TURNS[turn], p: 1, d: 0, step: "mine", turn, pick: null, ask: null, res: null, done: was });
  const wish = { once: ["six red ones today", `${co("joining")} + 6`], monthly: ["one more every day", `${co("base")} + 1`] };
  function result(s) {
    const n = s.n, all = Object.keys(ASKS).flatMap(a => NAMES.map(k => [received(askFor(OFFERS[k], a), n, 1), k, a])), B = all.reduce((x, y) => y[0] > x[0] ? y : x), T = received(askFor(OFFERS[s.pick], s.ask), n, 1);
    return { T, B: B[0], who: B[1], ask: B[2] };
  }
  function verdict(s, v) {
    const { T, B, who, ask } = s.res, n = s.n, day = v ? "month" : "day", why = [];
    if (T === B) return [`${v ? `After ${n} months, you leave with ${T}.` : `Day ${n}: your holiday starts, and you've picked ${T}.`} More wasn't possible${v && ask === "once" ? ", if you may keep the joining bonus" : ""}.`, n < 6 ? `${v ? "You weren't there" : "The time wasn't"} long${v ? "" : " enough for more"}, so what came at the start counted most.` : n < CLIFF ? `What comes every ${day} had enough time. And ${v ? "Late's shares would have come" : "the green ones on Late would have turned red"} too late.` : `${v ? "Late's shares came" : "The green ones turned red"} in time, and ${v ? "what you asked for" : "your wish"} came ${n} times.`].join(" ");
    if (s.pick !== who) why.push(s.pick === "Late" ? `On Late, ${2 * n} ${v ? "in shares" : "green ones"} stay behind, because you leave before ${day} 12.` : who === "Early" ? `${s.pick} hadn't caught up with Early's eight yet.` : who === "Late" ? `The ${2 * n} ${v ? "in shares" : "green ones"} on Late ${v ? "came" : "turned red"} in time.` : `Early's eight came once, but Steady gives one more every ${day}.`);
    if (s.ask !== ask) why.push(s.ask === "once" ? `Your six came once. One more every ${day} would have come ${n} times.` : `One more every ${day} came only ${n} times. Six at the start would have been more.`);
    return `${v ? `After ${n} months, you leave with ${T}.` : `Day ${n}: your holiday starts, and you've picked ${T}.`} ${B} was possible. ${why.join(" ")}`;
  }
  const MOVE = {
    go(s, add) {
      if (!s.pick || !s.ask) return add(null, s, "First choose a plant and a wish. Then the days can pass.", "First choose an offer and what you ask for. Then the months can pass.");
      s.d = s.n; s.res = result(s); s.done.push([s.n, s.pick, s.ask, s.res.T, s.res.B]); add(AT(s.n), s, verdict(s, 0), verdict(s, 1));
    },
    again(s, add) { Object.assign(s, mine(s.turn, s.done)); add(null, s, `The same ${s.n} days once more. Which plant and which wish give the most?`, `The same ${s.n} months once more. Which offer and which counter-offer give the most?`); },
    next(s, add) { Object.assign(s, mine((s.turn + 1) % TURNS.length, s.done)); add(null, s, `Another summer: your holiday starts in ${s.n} days. Which plant do you take, and what do you wish for?`, `Another time: you'll leave after ${s.n} months. Which offer do you take, and what do you ask for?`); },
  };
  function choose(s, k, add) {
    if (NAMES.includes(k)) {
      s.pick = k; const o = OFFERS[k], more = s.ask ? ["Now let the days pass.", "Now let the months pass."] : ["And what do you wish for?", "And what do you ask for?"];
      return add(null, s, `You take ${k}: ${o.joining ? "eight red ones today, and " : ""}${o.base === 6 ? "six" : "five"} every day${o.shares ? ", and two green ones that turn red from day 12 on" : ""}. ${more[0]}`, `You take ${k}: ${o.joining ? `8 in ${co("joining")}, and ` : ""}${o.base} a month${o.shares ? `, and 2 in ${co("shares")}, but only from month 12 on` : ""}. ${more[1]}`);
    }
    s.ask = k; add(null, s, `You wish for ${wish[k][0]}. ${s.pick ? "Now let the days pass." : "And which plant do you take?"}`, `You ask for ${wish[k][1]}. ${s.pick ? "Now let the months pass." : "And which offer do you take?"}`);
  }

  PLAY({
    id: "behav.salary",
    name: { e: "Red now, or more later: which tomato plant do you take?", c: "Three offers: why does the best one change with time?" },
    story: { e: "Three tomato plants, and your balcony has room for only one. Only red ones that you've picked before your holiday count.", c: "Three job offers: one pays more at the start, one more every month, one adds shares. All in thousands." },
    task: { e: "See which plant gives the most until your holiday. Then choose a plant and a wish yourself.", c: "See which offer has paid the most when you leave. Then choose an offer and a counter-offer yourself." },
    press: { e: "On your turn: press a plant and a wish. Then let the days pass.", c: "On your turn: press an offer and what you ask for. Then let the months pass." },
    watch: ({ months: n }) => n < 8 ? { e: "The three lines. Is there enough time for somebody to overtake Early?", c: "The three lines. Is there enough time for somebody to overtake Early?" } : n < CLIFF ? { e: "The three lines. Who catches up with Early? And what becomes of the green ones?", c: "The three lines. Who catches up with Early? And what becomes of the shares?" } : { e: "The three lines. Who starts in front, who overtakes, and what happens on day 12?", c: "The three lines. Who starts in front, who overtakes, and what happens in month 12?" },
    got: ({ months: n, price: p }) => n < 8 ? { e: "The time was short, so the red ones from the start counted most. What comes every day needs time before it's worth more. So first ask how long you'll be there, and only then which plant is best.", c: "The time was short, so the joining bonus counted most, unless you have to pay it back. What comes every month needs time. So first ask how long you'll stay, and only then which offer is best." }
      : n < CLIFF ? { e: "Eight at the start came once, one more a day came every day, and in the end it was worth at least as much. The green ones were worth nothing, because you left too early. It all depends on how long you're there.", c: "The joining bonus came once, the higher base came every month, and in the end it was worth at least as much. The shares were worth nothing, because you left too early. It all depends on how long you stay." }
      : p === 1 ? { e: "Early looked best, then Steady, then Late. What comes once is soon caught up. What's green counts only if you're still there when it turns red. So it all depends on how long you're there.", c: "Early looked best, then Steady, then Late. What comes once is soon caught up. Shares count only if you're still there at the cliff. So it all depends on how long you stay." }
      : { e: "Eight at the start came once and were soon caught up. And the green ones looked like a lot, but nobody could promise that they'd turn red. What comes every day was the safest thing here.", c: "The joining bonus came once and was soon caught up. And the shares looked like a lot, but nobody could promise what they'd be worth. What comes every month was the safest thing here." },
    quiz: { q: { e: "A friend says: \"My plant gives 100 tomatoes!\" You'd like to know if it's better than yours. What do you ask first?", c: "An offer says: \"Worth 100,000 in total!\" You'd like to know if it's better than another one. What do you ask first?" },
      opts: [{ e: "\"In how many days, and when are they red?\"", c: "\"What comes once, what every month, what only later?\"" }, { e: "\"Is that more than other plants give?\"", c: "\"Is that more than other people get?\"" }, { e: "\"Can you also make it 110?\"", c: "\"Can you also make it 110,000?\"" }], a: 0,
      why: { e: "100 in one week is a lot, 100 in three years isn't. Only when you know the times can you compare the two plants for the day on which you leave.", c: "A total says nothing about time: is it for one year or for four, and what do you lose if you leave early? Only then can you put two offers next to each other, and only then do you know what to ask for." } },
    code: CODE,
    start: { months: 12, price: 1 },
    inputs: [
      { k: "months", n: { e: "Days until your holiday", c: "months" }, t: "range", min: 1, max: 24, step: 1 },
      { k: "price", n: { e: "How many green ones turn red", c: "price" }, t: "pick", num: true, opts: [[1, { e: "all", c: "1.0" }], [.5, { e: "half", c: "0.5" }], [0, { e: "none", c: "0.0" }]] },
    ],
    restart: true,
    tries: [
      { n: { e: "Your holiday starts one day earlier", c: "Leave one month earlier" }, inp: { months: 11, price: 1 } },
      { n: { e: "Only 5 days", c: "Only 5 months" }, inp: { months: 5, price: 1 } },
      { n: { e: "Half of the green ones rot", c: "The shares are worth only half" }, inp: { months: 18, price: .5 } },
    ],
    random: r => ({ months: 3 + Math.floor(r() * 20), price: [1, 1, .5, 0][Math.floor(r() * 4)] }),
    hint: { e: "This changes the summer that you watch. On your turn, all the green ones turn red.", c: "This changes the time that you watch. On your turn, the price is 1.0." },
    run({ months: n, price: p }, add) {
      const s = { n, p, d: 0, step: "watch", turn: 0, pick: null, ask: null, res: null, done: [] };
      for (const d of [0, 1, 4, 8, 11, 12].filter(d => d < n).concat(n)) { s.d = d; add(AT(d), s, ...tale(d, n, p), question(d, n)); }
      const T = totals(n, p), i = front(T), once = T[i] + 6, mon = T[i] + n, W = NAMES[i], best = { T: T.slice(), W, once, mon }; s.step = "wish"; s.pick = W;
      add([ln("once ="), ln("monthly ="), ln("return [received")], s, `Back to the first day: the gardener grants you one wish. Six red ones at the start lift ${W}'s line by six, once. One more every day makes it steeper: after ${few(n, "day")}, that's ${n} more.`, `Back to the start: before you sign, you can make a counter-offer. 6 more in ${co("joining")} lift ${W}'s line by 6, once. 1 more in ${co("base")} makes it steeper, because it's inside the loop: after ${few(n, "month")}, that's ${n} more.`,
        { q: { e: `Back to the first day: the gardener grants you one wish, six red ones today or one more every day. Your holiday starts ${n === 1 ? "tomorrow" : `in ${n} days`}. What gives you more?`, c: `Back to the start: before you sign, you may ask for one thing, 6 more in joining or 1 more in base. You'll leave after ${few(n, "month")}. What gives you more?` }, opts: opt(["Six red ones today", "6 more in joining"], ["One more every day", "1 more in base"], ["Both give the same"]), a: n < 6 ? 0 : n > 6 ? 1 : 2,
          why: { e: `Six at the start come once. One more a day comes ${n === 1 ? "once" : `${n} times`}, and that makes ${n}.`, c: `6 in joining come once. 1 in base comes ${n === 1 ? "once" : `${n} times`}, and that makes ${n}.` } });
      Object.assign(s, mine(0, s.done));
      add(null, s, `Now it's your turn. Another summer: your holiday starts in ${s.n} days. Which plant do you take, and what do you wish for?`, `Now it's your turn. This time, you'll leave after ${s.n} months. Which offer do you take, and what do you ask for?`);
      return best;
    },
    acts: s => s.res ? [{ k: "again", n: { e: "Same days again", c: "Same again" }, ic: "reset" }, { k: "next", n: { e: "Next summer", c: "Another time" }, ic: "fwd" }] : [{ k: "go", n: { e: `Let ${s.n} days pass`, c: `Let ${s.n} months pass` }, ic: "sun", off: !s.pick || !s.ask }, { k: "next", n: { e: "Next summer", c: "Another time" }, ic: "fwd" }],
    act: (s, k, add) => MOVE[k] ? MOVE[k](s, add) : choose(s, k, add),
    tap: (k, s) => s.step === "mine" && !s.res && k !== s.pick && k !== s.ask ? { act: k } : null,
    draw(s, { code: C }) {
      const P = [], your = s.step === "mine", open = your && !s.res, T = totals(s.d, s.p, s.res ? s.ask : null), top = Math.max(...T), max = Math.max(s.n, CLIFF), g = 2 * s.d, box = (x, y, X, Y) => [[x, y], [X, y], [X, Y], [x, Y]];
      const text = (k, x, y, t, cls) => P.push({ s: "text", k, x, y, v: String(t), cls }), small = (k, x, y, t, cls) => P.push({ s: "circle", k, x, y: y + 9, r: 0, v: String(t), cls }), wide = t => [...t].reduce((a, h) => a + ("ijl:,.!' ".includes(h) ? 3.7 : "ftr-?\"".includes(h) ? 5.4 : "mwMW".includes(h) ? 11.4 : /[A-Z]/.test(h) ? 9 : 7.4), 0);
      const RED = "var(--bad)", GREEN = "var(--ok)", dot = (k, x, y, c, cls) => P.push({ s: "dot", k, x, y, r: 3.3, fill: c, line: c, cls });
      // the three plants, or the three offers
      NAMES.forEach((name, i) => {
        const o = askFor(OFFERS[name], s.res ? s.ask : null), x = i * 117, X = x + 112, lead = your ? s.pick === name : s.step === "wish" ? s.pick === name : T[i] === top, tap = open && s.pick !== name, cx = x + 36;
        P.push({ s: "poly", k: "f" + i, pts: [[x, 0], ...Array(tap ? 40 : 1).fill([X, 0]), [X, 148], [x, 148]], cls: s.res && T[i] === s.res.B ? "ok" : lead ? "on" : "", ...(tap ? { tap: name, lbl: `Take ${name}` } : {}) }); text("n" + i, x + 56, 12, name);
        if (C) {
          P.push({ s: "pic", k: "p" + i, pic: "letter", x: x + 86, y: 46, r: 36 });
          [["joining", o.joining], ["base", o.base], ["shares", o.shares]].forEach(([w, n], j) => small(w + i, x + 34, 34 + j * 17, `${w} ${n}`, n ? "" : "dim"));
          text("t" + i, x + 56, 96, `total ${T[i]}`);
        } else {
          P.push({ s: "poly", k: "b" + i, pts: [...Array(18)].map((_, j) => { const a = j * Math.PI / 9, z = j % 2 ? 1 : .86; return [cx + 34 * z * Math.sin(a), 66 - 42 * z * Math.cos(a)]; }), fill: "color-mix(in srgb,var(--ok) 20%,var(--card));fill-opacity:1", line: "color-mix(in srgb,var(--ok) 50%,var(--card))" }, { s: "poly", k: "q" + i, pts: [[cx - 19, 108], [cx + 19, 108], [cx + 14, 126], [cx - 14, 126]], fill: "var(--plane);fill-opacity:1" });
          P.push({ s: "pic", k: "p" + i, pic: "basket", x: x + 91, y: 104, r: 38 }); text("t" + i, x + 91, 74, T[i]);
          small("w" + i, x + 56, 138, ["5 a day + 8 today", "5 + 1 a day", "5 a day + 2 green"][i]);
        }
        // tomatoes: today's red ones, and the green ones that don't count yet. For the offers: a bar for what comes on top, and an empty one for what isn't yours yet
        const wait = s.d < CLIFF ? o.shares * s.d : 0, due = s.d === CLIFF && o.shares ? 24 : 0, ok = due * s.p;
        if (C) {
          const v = received(o, s.d, s.p) - 5 * s.d, px = 96 / ((your ? 3 : 2) * max), bar = (k, from, w, cls, fill) => P.push({ s: "poly", k, pts: box(x + 8 + from * px, 107, x + 8 + (from + w) * px, 119), cls, fill });
          if (wait) bar("wait" + i, v, wait, "wait", "var(--card)"); if (v) bar("bar" + i, 0, v, "on", "var(--acline)"); if (s.d || v) small("w" + i, x + 56, 134, wait ? `${wait} not yours yet` : `+${v}${v === o.joining ? ", once" : ""}`);
          return;
        }
        const spot = j => { const a = j * 2.4, r = 5.7 * Math.sqrt(j + .4); return [cx + r * Math.cos(a), 66 + 1.12 * r * Math.sin(a)]; }, red = s.d === 0 ? o.joining : o.base + (s.d > CLIFF ? o.shares * s.p : 0);
        for (let j = 0; j < Math.max(wait, due); j++) { const [a, b] = spot(j), bad = due && j % 2 >= (s.p === 1 ? 2 : s.p ? 1 : 0); dot("g" + j, a, b, bad ? "var(--mute)" : due ? RED : GREEN, bad ? "dim" : ""); }
        for (let j = 0; j < red; j++) { const [a, b] = spot(o.shares ? 24 + j : j * 3 + 1); dot(`r${i}-${j}`, a, b, RED); }
        if (wait || due) small("gw", x + 91, 36, wait || `+${ok}`); if (wait) small("gn", x + 91, 49, "green");
      });
      // the lines: what each one has given on top of five a day
      const L = 22, R = 272, B = 262, H = 88, X = d => L + (R - L) * d / max, more = (o, d) => received(o, d, s.p) - 5 * d, high = Math.max(...NAMES.map(k => more(askFor(OFFERS[k], s.res || s.step === "wish" ? "monthly" : null), max)), 14), Y = v => B - H * v / high, path = (o, to) => { const pts = []; for (let d = 0; d <= to; d++) { if (d === CLIFF && o.shares) pts.push([X(d), Y(more({ ...o, shares: 0 }, d))]); pts.push([X(d), Y(more(o, d))]); } return pts; };
      P.push({ s: "poly", k: "axis", open: true, pts: [[L, B - H - 8], [L, B], [R + 6, B]] }, { s: "line", k: "hol", a: [X(s.n), open ? B - H / 2 + 9 : B - H + 3], b: [X(s.n), B], cls: "dim" }); small("top", L + 62, B - H - 4, C ? "on top of 5 a month" : "on top of 5 a day");
      for (let d = 0; d <= max; d += 4) if (d === s.n || X(d) < X(s.n) - 22 || X(d) > X(s.n) + 38) small("x" + d, X(d), B + 11, d); if (s.n % 4) small("xn", X(s.n), B + 11, s.n); P.push({ s: "pic", k: "case", pic: C ? "door" : "suitcase", x: X(s.n) + 20, y: B + 12, r: 22 });
      const lines = open ? [] : NAMES.map((name, i) => ({ k: name, n: name, o: askFor(OFFERS[name], s.res ? s.ask : null), on: your ? s.pick === name : s.step !== "wish" && T[i] === top, ok: !!s.res && T[i] === s.res.B }));
      if (s.step === "wish") for (const a of ["once", "monthly"]) lines.push({ k: a, o: askFor(OFFERS[s.pick], a), n: a === "once" ? C ? "joining" : "6 today" : C ? "base" : "1 a day", on: true });
      if (s.res && s.res.B > top) lines.push({ k: "best", o: askFor(OFFERS[s.res.who], s.res.ask), n: "best", ok: true });
      let last = B + 5, was = false; lines.map(l => ({ ...l, v: more(l.o, s.d) })).sort((a, b) => a.v - b.v || (a.on ? 1 : -1)).forEach(l => { const n = `${l.n} +${l.v}`, big = l.on || l.ok; P.push({ s: "poly", k: "l" + l.k, open: true, pts: s.d ? path(l.o, s.d) : [[X(0), Y(l.v)], [X(0) + 4, Y(l.v)]], cls: l.ok ? "ok" : l.on ? "on" : "" }); last = Math.min(Y(l.v), last - (big && was ? 16 : big || was ? 14.5 : 13)); was = big; (big ? text : small)("e" + l.k, X(s.d) + 8 + wide(n) / 2, last, n); });
      if (open) small("soon", (L + R) / 2 + 10, B - H / 2, "choose first, then you'll see the lines");
      // the two wishes
      ["once", "monthly"].forEach((a, i) => { const x = i * 175, X = x + 171, y = 286, tap = open && s.ask !== a, v = C ? a === "once" ? "joining + 6" : "base + 1" : a === "once" ? "6 red ones today" : "1 more every day", lit = s.ask === a || s.step === "wish"; P.push({ s: "poly", k: "a" + a, pts: [[x, y], [X, y], ...Array(24).fill([X, y + 14]), [X, y + 28.5], [x, y + 28.5]], cls: s.ask === a ? "on" : s.step === "wish" ? "seen" : open ? "" : "dim", ...(tap ? { tap: a, lbl: C ? `Ask for ${v}` : `Wish for ${v}` } : {}) }); text("v" + a, x + 85 - (tap ? 6 : 0), y + 14, v, lit || open ? "" : "dim"); });
      const rows = NAMES.map((name, i) => { const o = askFor(OFFERS[name], s.res ? s.ask : null), sh = received(o, s.d, s.p) - o.joining - o.base * s.d; return { k: name, cells: [name, o.joining, o.base * s.d, s.d && s.d < CLIFF && o.shares ? `${g} ${C ? "later" : "green"}` : sh, T[i]], cls: T[i] === top ? "ok" : "" }; });
      return [
        { t: "scene", k: "plants", can: C ? "Press an offer and what you ask for" : "Press a plant and a wish", cap: open ? C ? `You'll leave after ${s.n} months` : `Your holiday starts in ${s.n} days` : s.step === "wish" ? C ? `Month ${s.d}: what a counter-offer adds` : `Day ${s.d}: what one wish adds` : `${C ? "Month" : "Day"} ${s.d}: ${C ? "received" : "picked"} so far${s.res ? C ? ", with your counter-offer" : ", with your wish" : ""}`, x: [0, 346], y: [0, 315], h: 329, down: true, mw: 470, shapes: P,
          alt: `${open ? `Your choice: ${s.pick || (C ? "no offer yet" : "no plant yet")}, ${s.ask ? C ? `${ASKS[s.ask][0]} + ${ASKS[s.ask][1]}` : s.ask === "once" ? "6 red ones today" : "1 more every day" : C ? "no counter-offer yet" : "no wish yet"}. ` : ""}${NAMES.map((k, i) => `${k}: ${T[i]}`).join(", ")}${s.d && s.d < CLIFF ? `, and ${g} ${C ? "in shares that aren't yours yet" : "green ones on Late"}` : ""}.` },
        { t: "table", k: "parts", more: true, cap: C ? "What the total is made of" : "Where they come from", cols: C ? ["", "joining", "base", "shares", "total"] : ["", "start", "daily", "green", "all"], rows },
        { t: "table", k: "turns", more: true, cap: C ? "Your choices so far" : "Your summers so far", cols: [C ? "months" : "days", "choice", "you", "best"], rows: s.done.slice(-4).map(([n, k, a, T, B], j, D) => ({ k: "r" + (s.done.length - D.length + j), cells: [n, `${k}, ${a === "once" ? "+6 once" : C ? "+1 a month" : "+1 a day"}`, T, B], cls: T === B ? "ok" : "" })) },
      ];
    },
    goals: [
      { n: { e: "On your turn, pick the most that's possible before a holiday", c: "On your turn, get the most that's possible before you leave" }, ok: x => !!x.s.res && x.s.res.T === x.s.res.B, by: { acts: ["Steady", "monthly", "go"] } },
      { n: { e: "Now get the most that's possible with \"6 red ones today\"", c: "Now get the most that's possible with \"joining + 6\"" }, ok: x => !!x.s.res && x.s.res.T === x.s.res.B && x.s.ask === "once", by: { acts: ["next", "Early", "once", "go"] } },
      { n: { e: "Change the holiday so that both wishes give exactly the same", c: "Change months so that both counter-offers pay exactly the same" }, ok: x => x.result.once === x.result.mon, by: { inp: { months: 6, price: 1 } } },
    ],
    think: ["Cross out what all the offers have in common. Then pull the rest apart: <b>what comes once, what comes again and again, and what comes only if you're still there?</b>", "Then choose three days: when might you leave at the earliest, when probably, and when at the latest? Look who's in front on each of them.", "If you may ask for one thing, count how often it comes. Six once is less than one more, ten times.", "Before you leave, look at what's nearly ripe. Sometimes it's worth waiting a month, or asking the next company to make up for it."],
    life: ["A phone for 1 euro with an expensive contract, or an expensive phone with a cheap one: add up all the months of the contract, then compare.", "A stamp card in a café: nine stamps are worth nothing, and with the tenth you get a free cake.", "A season ticket for the swimming pool costs more today. After how many visits is it cheaper?"],
    map: [["The red ones on the first day", "joining: a joining bonus, paid once"], ["So many red ones every day", "base: the salary"], ["The green ones on Late", "shares that aren't yours yet (not vested)"], ["Day 12", "CLIFF: the first shares become yours"], ["Your holiday starts", "months: when you leave the company"], ["Some green ones rot", "price: shares can be worth less than the offer says"], ["The wish", "Your counter-offer"]],
    limit: "Real tomatoes don't all turn red on one day, and green ones can ripen in the kitchen. All amounts are invented, and taxes, bonuses and raises are left out. Contracts differ: a joining bonus must sometimes be paid back if you leave early, and shares may come every three months, or mostly in the later years. Nobody knows today what they'll be worth. And a job is more than money: the work, the people and what you learn count too.",
    pre: "",
    py: ({ months, price }, acts) => `totals = [received(o, ${months}, ${price}) for o in offers.values()]
best = best_offer(${months}, ${price})
counters = counter_offers(offers[best], ${months}, ${price})
TURNS = [10, 4, 20, 11]
PART = ("once", "monthly")
def give(name, wish, n): return counter_offers(offers[name], n, 1.0)[wish == "monthly"]
turn, pick, wish, passed, done = 0, None, None, False, []
for k in ${JSON.stringify(acts)}:
    if k in offers: pick = k
    elif k in PART: wish = k
    elif k == "go":
        if pick and wish:
            n, passed = TURNS[turn], True
            done.append([n, pick, wish, give(pick, wish, n), max(give(o, w, n) for o in offers for w in PART)])
    else:
        turn, pick, wish, passed = (turn + (k == "next")) % 4, None, None, False
RESULT = [totals, best, *counters, done, pick, wish]`,
    out: R => { const s = R.steps[R.steps.length - 1].s, r = R.result; return [r.T, r.W, r.once, r.mon, s.done, s.pick, s.ask]; },
  });
})();
// ==== behav.leadership ====
{
// Leading without being the boss: in a street of eight houses a note moves nobody, doing it all yourself lasts as long as you do, and one lantern at the right door brings the next ones, until it goes on without you.
(() => {
  const N = 8, ALL = [...Array(N).keys()], WORDS = ["none", "one", "two", "three", "four", "five", "six", "seven"];
  // the learner's own streets. w: somebody walks home in the dark, c: they come by car. me: your own house
  // min: the fewest visits after which all seven others burn without you (in the second street only if you light one yourself for a while)
  const OWN = [{ who: "cwcwcwwc", me: 3, min: 2 }, { who: "wwccwwcw", me: 1, min: 3 }, { who: "cwwwwwcw", me: 7, min: 1 }];
  const beside = i => [i - 1, i + 1].filter(j => j >= 0 && j < N), bright = (s, i) => beside(i).filter(j => s.lit[j]).length;
  // who hangs up a lantern this evening? They look next door: one light is enough for those who walk, the others want one on every side
  const joins = s => ALL.filter(i => !s.lit[i] && bright(s, i) >= (s.who[i] === "w" ? 1 : beside(i).length));
  const own = s => s.lit.filter(x => x === "own").length, mine = s => s.ill ? 0 : s.lit.filter(x => x === "you").length, dark = s => ALL.filter(i => !s.lit[i]);
  const night = s => { s.eve++; s.hist.push(own(s) + mine(s)); }, calm = s => { s.fresh = []; s.call = null; s.at = s.me; };
  const spread = s => { for (let L; (L = joins(s)).length;) for (const i of L) s.lit[i] = "own"; };
  const street = (n, who, me, begun, min = 0) => {
    const s = { n, who, me, min, lit: Array(N).fill(""), eve: 0, hist: [], doors: 0, no: null, said: [], fresh: [], at: me, call: null, yes: 0, ill: false, over: false, your: begun, note: null, know: { w: begun, c: begun } };
    if (begun) { s.lit[me] = "you"; spread(s); night(s); }
    return s;
  };
  const pair = s => ALL.filter(i => i && s.who[i] === "c" && s.who[i - 1] === "c");   // two houses with a car, side by side
  const Up = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], many = (n, w) => `${WORDS[n] || n} ${w}${n === 1 ? "" : "s"}`;
  const E = L => `${L.length > 1 ? "numbers" : "number"} ${and(L.map(i => i + 1))}`, C = L => `${L.length > 1 ? "Teams" : "Team"} ${and(L.map(i => i + 1))}`, first = (s, k) => !s.seen[k] && !!(s.seen[k] = 1);

  // evening after evening, until nobody new joins in
  function evenings(s, add) {
    for (let k = 1, L; (L = joins(s)).length; k++) {
      const back = L.filter(i => s.said.includes(i)), W = L.filter(i => s.who[i] === "w"), K = L.filter(i => s.who[i] === "c" && !back.includes(i)), end = K.filter(i => beside(i).length < 2), mid = K.filter(i => beside(i).length > 1), b = back[0];
      const ask = back.length && !s.your && beside(b).length === 2 && first(s, "back") ? { q: { e: `At number ${b + 1} they said no. Tonight there's a light on both sides of that house. What happens there?`, c: `Team ${b + 1} said no. Now the teams on both sides use the checklist. What does Team ${b + 1} do?` },
        opts: [{ e: "It stays dark, because no means no", c: "Nothing, because no means no" }, { e: "They ask you to light one for them", c: "They ask you to do it for them" }, { e: "They hang one up without being asked", c: "They start too, without being asked" }], a: 2,
        why: { e: "You haven't convinced them. But now there's a light on both sides, so a lantern is normal here, and nobody likes to be the dark gap in between.", c: "You haven't convinced them. But now both teams next to them use the checklist, so it's normal around them, and nobody likes to be the gap in between." } } : null;
      calm(s); for (const i of L) s.lit[i] = "own"; if (s.no !== null && s.lit[s.no]) s.no = null; s.fresh = L; night(s);
      const row = k > 2 && L.length === 1, e = [], c = []; let more = 0;
      if (row) for (let M; (M = joins(s)).length; more++) { for (const i of M) s.lit[i] = "own"; s.fresh = s.fresh.concat(M); night(s); }   // a long row, one house every evening: shown in one step
      if (W.length || row) s.know.w = true; if (K.length || back.length) s.know.c = true;
      if (more) { e.push("And so it goes on, one house every evening. Nobody has to convince anybody: they all look at the light next door."); c.push("After that, one team after the other began"); }
      else {
        if (W.length) { const f = first(s, "walk"); e.push(f ? `At ${E(W)} they hang one up as well. They walk home in the dark, and then one light next door is enough.` : `At ${E(W)} they see the light next door and hang one up too.`); c.push(f ? `${C(W)} saw that the team next to them slept through the night again, and wanted it too` : `${C(W)} saw it next door and followed`); }
        if (mid.length) { const f = first(s, "car"); e.push(f ? `At ${E(mid)} it's bright on both sides now, and nobody likes to be the dark gap in between.` : `At ${E(mid)} it's bright on both sides now, so they close the gap.`); c.push(f ? `${C(mid)} had it on both sides now and didn't want to be the gap in between` : `${C(mid)} had it on both sides now and closed the gap`); }
        if (end.length) { e.push(`${Up(E(end))} ${end.length > 1 ? "are the two ends" : "is the end"} of the street: there's only one house next door, and that's bright.`); c.push(`${C(end)} had only one team next to them, and that one used it`); }
        if (back.length) { e.push(`At ${E(back)} they said no to you. But now a lantern is normal around here, so they hang one up after all.`); c.push(`Even ${C(back)}, who had said no, began: by now it was normal all around them`); }
      }
      const full = !dark(s).length, d = s.doors;
      if (full) e.push(`Now the whole street is bright, and ${d ? `it took ${d < 4 ? "only " : ""}${many(d, "visit")}` : "you never rang at a door"}.${s.your ? " Does it last when you're ill?" : ""}`);
      else if (!s.your && back.length) e.push("You didn't ring there again.");
      const why = full ? `That's all eight teams, and nobody was told to do it.${s.your ? " Does it last when you're away?" : ""}` : back.length && !s.your ? "You didn't ask them again: that's the strongest part of your story." : ["They've seen it work next to them, and that convinces more than any message.", "Every team that joins makes it easier for the next one.", "Nobody had to ask them. That's what you want to be able to tell."][s.why++ % (back.length ? 2 : 3)];
      s.note = full ? ["Eight teams, and no order from above.", "ok"] : ["Others follow without being asked.", "ok"];
      add(null, s, e.join(" "), `"${c.join(". ")}." ${why}`, ask);
    }
  }
  const word = (s, add) => { s.call = { note: true }; night(s); s.note = ["Nobody followed at first. What now?", ""];
    add(null, s, "You put a note into all seven letterboxes, and everybody calls \"Good idea!\" Saying that costs nothing, but a lantern is work. So tonight, everybody waits for somebody else to begin.",
      "\"I sent it to all seven teams. I got seven thumbs up, and nobody used it.\" Don't leave this out: it shows that the others weren't on board yet, and that somebody had to lead.",
      { q: { e: "Seven neighbours read your note, and all of them call \"Good idea!\" How many new lanterns burn that evening?", c: "You send your checklist to seven teams and get seven thumbs up. How many of them use it the week after?" }, opts: ["None", "Two or three", "All seven"], a: 0,
        why: { e: "\"Good idea\" costs nothing. A lantern costs work today, and nobody has seen yet that it's worth it. So everybody waits for the others.", c: "A thumbs up costs nothing. The checklist costs time today, and nobody has seen yet that it helps. So everybody waits for the others." } }); };
  const begin = (s, add) => { calm(s); s.lit[s.me] = "you"; night(s); s.note = ["Starts with their own team.", ""]; const car = s.who[1] === "c";
    add(null, s, car ? "So you begin yourself, and your own lantern burns. At number 2 they come by car and hardly notice the dark, so a good example alone changes nothing." : "So you begin yourself, and your own lantern burns. At number 2 somebody walks home in the dark every evening, and now they can see how nice a light is.",
      `"So my own team went first. We used it before every release, and everybody could see how it went." ${car ? "Team 2 next to you sleeps well and has no reason to change anything, so a good example alone isn't enough." : "Team 2 next to you is often woken at night, and now they can see that it helps."}`); };

  function ring(s, i, add) {
    const n = i + 1, walks = s.who[i] === "w"; calm(s); s.at = i;
    if (i === s.me) return add(null, s, "That's your own house, and your lantern burns already. Ring at another door.", "That's your own team, and you use the checklist already. Talk to another team.");
    if (s.lit[i] === "own") return add(null, s, `At number ${n} they already look after a lantern of their own, so there's nothing left to do there.`, `Team ${n} already uses the checklist without you, so there's nothing left to do there.`);
    s.doors++; const took = s.lit[i] === "you", v = s.said[0];
    if (walks || took && bright(s, i) === beside(i).length) {
      // a house with a car that has a light on both sides once this one burns
      const gap = beside(i).find(j => s.who[j] === "c" && !s.lit[j] && beside(j).length === 2 && beside(j).every(k => k === i || s.lit[k]));
      const ask = s.your ? null : s.seen.stop && gap !== undefined ? first(s, "gap") && { q: { e: `At number ${gap + 1} they come by car, and only one side is bright. Where do you ring now?`, c: `Team ${gap + 1} sleeps well, and only one of the teams next to them uses it. Who do you talk to now?` },
        opts: [{ e: `At number ${gap + 1}, with good reasons`, c: `To Team ${gap + 1}, with good reasons` }, { e: `At number ${n}, on the other side of it`, c: `To Team ${n}, on the other side of them` }, { e: "Nowhere: they need more time", c: "To nobody: they need more time" }], a: 1,
        why: { e: `They go by the houses next door, not by your reasons. One side is bright already, so the light that's missing is at number ${n}. Waiting changes nothing: tomorrow, everybody sees the same street.`, c: `They go by the teams next to them, not by your reasons. One side uses it already, so what's missing is Team ${n}. Waiting changes nothing: next week, everybody sees the same.` } }
        : s.said.length && first(s, "who") && { q: { e: `At number ${v + 1} they said no. Where do you ring next?`, c: `Team ${v + 1} said no. Who do you talk to next?` }, opts: [{ e: `At number ${v + 1} again, with better reasons`, c: `To Team ${v + 1} again, with better reasons` }, { e: "Where somebody walks home in the dark", c: "To a team that is often woken at night" }, { e: "Where they know everybody in the street", c: "To the most important team of all" }], a: 1,
          why: { e: "Whoever has the problem every evening wants a light already. Only the work was in the way, and you take that off their hands. The others say no, however many people they know.", c: "Whoever has the problem every week wants a way out already. Only the effort was in the way, and you take that off their hands. The others say no, however important they are." } };
      s.lit[i] = "own"; s.yes++; if (s.no === i) s.no = null; if (walks) s.know.w = true; s.call = { i, yes: true }; night(s);
      if (took) { s.note = ["Hands it over in time.", "ok"]; add(null, s, walks ? `At number ${n} they walk home in the dark, so they like your lantern. "We can light it ourselves," they say. From today it's theirs, and you have one job less.` : `By now, there's a light on every side of number ${n}. "Of course we'll look after ours," they say. From today it's theirs, and you have one job less.`,
        `"Then I asked Team ${n} to take it over, and they did." ${walks ? "They have the problem, so they want to keep it." : "Everybody around them does it by now, so it's normal for them too."} It's no longer your job, and that's what makes it last.`); return evenings(s, add); }
      const f = first(s, "yes"); s.note = f ? ["Goes where the problem is. Makes the first step small.", "ok"] : ["Doesn't push. Helps where it's needed.", "ok"];
      add(null, s, f ? `You ring at number ${n}, where somebody walks home in the dark every evening. They've wanted a light for a long time, but had no time to make one. You've brought one, so it burns tonight.`
          : `At number ${n} somebody walks home in the dark${s.yes > 1 ? " too" : ""}, so your finished lantern is welcome. ${gap !== undefined ? `Now number ${gap + 1} has a light on both sides.` : "It burns tonight, and the people next door can see it."}`,
        f ? `"Then I went to Team ${n}. They were woken almost every week, so I set it up with them in one afternoon." You went where the problem was, and you made the first step small.`
          : `"Team ${n} had bad nights${s.yes > 1 ? " too" : ""}, so I helped them ${s.yes > 1 ? "next" : "first"}." ${gap !== undefined ? `Now the teams on both sides of Team ${gap + 1} use it.` : "You help where it's needed, not where people talk loudest."}`, ask || null);
      return evenings(s, add);
    }
    s.call = { i, yes: false }; night(s);
    if (took) { s.note = ["Still their own job. Who takes it over?", ""]; return add(null, s, `"It's nice," they say at number ${n}, "but it was your idea." They come by car and don't have the problem, so this lantern stays your job for now.`, `"Team ${n} liked that I did it for them, but they didn't want to take it over." They don't have the problem, so it stays your job for now.`); }
    const f = first(s, "no"), near = i === s.me + 1; s.no = i; if (!s.said.includes(i)) s.said.push(i); s.note = f ? ["Asks why they say no, and listens.", "ok"] : ["They say no. What now?", ""];
    add(null, s, f ? `You ring the bell at number ${n}${near ? ", the nearest door," : ""} and you've even brought a finished lantern. "That's nice," they say, "but we always come by car." If you don't have the problem, even a gift is too much trouble.`
        : `At number ${n} they come by car as well${s.who.some((w, j) => w === "w" && j !== s.me) ? "" : ", like everybody here"}. "Nice, but we don't need it," they say. They only go by the houses next door, so the way to them leads through those.`,
      f ? `"I asked Team ${n}${near ? " next to us first" : ""} and offered to set it up for them. They said no, because their releases had never gone wrong." Say why people were against it: that shows that you asked and listened.`
        : `"Team ${n} said no: they've never had a bad night." ${s.who.some((w, j) => w === "w" && j !== s.me) ? "For them" : "It's the same with every team here. For them"} it's only extra work. They go by the teams next to them, so the way to them leads through those.`);
  }
  const alone = (s, add) => { const D = dark(s), one = D.length === 1; calm(s); for (const i of D) s.lit[i] = "you"; s.no = null; night(s); s.note = ["Helps a lot, and does it all alone.", ""];
    add(null, s, s.your ? `You make ${one ? "one more lantern and light it" : `${WORDS[D.length]} more lanterns and light them all`} yourself. The whole street is bright tonight, and everybody says thank you.` : "You make eight lanterns, one for every house, and light them all yourself. The very next evening the whole street is bright, and everybody says thank you.",
      `"So I did it myself: before every release, I went through the list for ${D.length > 6 ? "all the other teams" : C(D)} too." It helps at once, and that's why it's so tempting.`); };
  function ill(s, add) {
    const y = mine(s) - 1, k = own(s), D = dark(s), min = s.min, d = s.doors, won = k === N - 1, tip = s.your && won;
    calm(s); s.ill = true; s.over = true; night(s); s.note = won ? ["Works without them, and others gain from it. That's leading.", "ok"] : k ? [`${Up(WORDS[k])} of seven teams ${k > 1 ? "go" : "goes"} on without them. A start.`, ""] : ["Helpful and hard-working. Leading: nothing seen yet.", "bad"];
    const ask = y > 5 && !s.your ? { q: { e: "For two weeks the street has been bright, because you light all eight lanterns. Tonight you're ill. How many burn?", c: "For three months you've gone through the list for all eight teams. Now you're away. How many teams go through it?" }, opts: ["All eight", "About half of them", "None of them"], a: 2,
      why: { e: "All eight were your job, and nobody else has got used to looking after one. What only you do stops when you stop.", c: "All of it was your job, and nobody else has got used to it. What only you do stops when you stop." } } : null;
    const eTip = !tip ? "" : d > min ? ` You made ${many(d, "visit")}, and ${WORDS[min]} would have been enough.` : ["", " One visit was enough: the houses where they walk stand side by side.", " Two visits were enough: one for each group of houses where they walk.", " Three visits were enough, because you lit one yourself until they took it over."][min];
    const cTip = !tip ? "" : d > min ? ` You had ${many(d, "talk")}, and ${WORDS[min]} would have been enough.` : ["", " One talk was enough: the teams with bad nights sit side by side.", " Two talks were enough: one for each group of teams with bad nights.", " Three talks were enough, because you did it for one team until they took it over."][min];
    add(null, s, won ? `You're in bed with a fever, and your own lantern stays dark. The other seven burn. Nobody told them to and nobody checks: it goes on without you, and that's leading.${eTip}`
        : !k ? `You're in bed with a fever, and the street is as dark as before. Everybody liked your ${y > 0 ? "lights, but nobody else has a lantern of their own" : "idea, but nobody has made it their own"}.`
        : `You're in bed with a fever, and ${WORDS[k]} of the other seven lanterns ${k > 1 ? "burn" : "burns"} without you. ${y > 0 ? `The ${y > 1 ? WORDS[y] + " that you looked after stay" : "one that you looked after stays"} dark.` : `At ${E(D)} nothing has changed.`}`,
      won ? `"Then I was away for two weeks, and all seven teams went on with it." That's the ending to look for: others do it, it helps them, and it works without you.${cTip}`
        : !k ? `"${y > 0 ? "When I was away for two weeks, it stopped." : "In the end, only my own team used it."}" The interviewer writes down: ${y > 0 ? "works hard, but the other teams haven't changed anything" : "had a good idea, but no other team has changed anything"}. So it isn't a leadership story yet.`
        : `"When I was away for two weeks, ${WORDS[k]} of the seven teams went on with it." ${y > 0 ? `What you did for ${y > 1 ? "the others" : "one team"} stopped, because it was still your job.` : `${C(D)} still ${D.length > 1 ? "do" : "does"} without it: say so honestly, and say why.`}`, ask);
  }
  const result = s => [s.lit, s.doors, s.over, s.hist];
  function press(s, k, add) {
    if (k === "again") {
      if (s.over) s.done.push(result(s));
      const o = OWN[(s.n - 1) % OWN.length], f = !s.your; Object.assign(s, street(s.n + 1, o.who.split(""), o.me, true, o.min)); const L = ALL.filter(i => s.lit[i] === "own"); s.note = ["A new story. How do they win people over?", ""];
      return add(null, s, `${f ? "Now it's your turn. Another" : "Another"} street: here you live at number ${o.me + 1}. Everybody has your note, and your own lantern burns.${L.length ? ` At ${E(L)} they've seen it and have one too.` : ""} Where do you ring?`,
        `${f ? "Now it's your turn. Another" : "Another"} company: here you're in Team ${o.me + 1}. Everybody has your message, and your own team has begun.${L.length ? ` ${C(L)} followed.` : ""} Who do you talk to?`);
    }
    if (s.over) return add(null, s, "This street is finished. Go on to another one.", "This story is finished. Go on to another one.");
    if (k === "ill") return ill(s, add);
    if (k === "all") return dark(s).length ? alone(s, add) : 0;
    if (k !== "mine") return ring(s, +k[1], add);
    if (s.no === null) return;
    const i = s.no, L = beside(i).filter(j => !s.lit[j]); calm(s); s.lit[i] = "you"; s.no = null; s.at = i; night(s); s.note = ["Does the work for a while. And then?", ""];
    add(null, s, `"Put one up if you like," they say at number ${i + 1}. So you do, and you light it yourself every evening. That's work for you${L.length ? `, but at ${E(L)} they see a light next door now` : ""}.`, `"For a while, I did it for Team ${i + 1} myself." That's work for you${L.length ? `, but ${C(L)} can see it next to them now` : ""}. Think early about who takes it over.`);
    evenings(s, add);
  }
  function run({ how, cars }, add) {
    const s = { ...street(1, ALL.map(i => cars.includes(i + 1) ? "c" : "w"), 0, false), seen: {}, why: 0, done: [] }; s.note = ["No title. How do they win people over?", ""];
    add(null, s, "It's five o'clock and already dark. You live at number 1, and you have an idea: a lantern in front of every house. But nobody in this street has to listen to you.",
      "\"Releases went wrong too often, and then somebody was woken at night. I wrote a short checklist, and all eight teams could use it.\" Nobody there has to listen to you, so it's a leadership question.");
    word(s, add);
    if (how === "all") {
      s.lit[0] = "you"; alone(s, add); calm(s); for (let k = 0; k < 14; k++) night(s);   // 14 evenings, or 14 weeks
      s.note = ["And if this person leaves?", "bad"];
      add(null, s, "Two weeks later, you still walk from door to door every evening. Nobody takes it over, because in front of every house there's already a light: yours.", "\"Three months later, I was still doing it.\" Nobody takes it over, because for the other teams it's already done. The interviewer hears about one person who works a lot.");
    } else {
      begin(s, add); evenings(s, add);
      if (!s.lit[1]) ring(s, 1, add);
      if (cars.length === N - 1) ring(s, 4, add);
      for (let i; (i = ALL.find(j => !s.lit[j] && s.who[j] === "w")) !== undefined;) {
        const g = ALL.find(j => !s.lit[j] && s.who[j] === "c" && bright(s, j) === 1 && beside(j).length === 2);
        if (own(s) && g !== undefined && first(s, "stop")) { const f = beside(g).find(j => !s.lit[j]); calm(s); night(s); s.note = ["Notices where it stops, and why.", "ok"];
          add(null, s, `The next evening, nobody new joins in. At number ${g + 1} they come by car, and only one side is bright. At number ${f + 1} ${s.who[f] === "w" ? "they see no light next door" : bright(s, f) ? "it's the same" : "they come by car too, and see no light next door"}. So it has stopped here.`,
            `"Then it stopped at Team ${g + 1}. They sleep well, and only one of the teams next to them used it." Say where it stopped, and why: that shows that you looked, and didn't only push.`); }
        ring(s, i, add);
      }
      const D = dark(s); if (own(s) && D.length) { calm(s); night(s); s.note = ["Knows where it doesn't work, and why.", ""];
        add(null, s, `At ${E(D)} they all come by car, and each of them waits for the next one. Nobody there has the problem, so it stays dark. In a street of your own, you can try to change that.`, `"${C(D)} never joined: they sleep well, and each of them waited for the next one." Say it honestly. Not everybody has your problem.`); }
    }
    ill(s, add); const r = result(s); press(s, "again", add); return r;
  }

  PLAY({
    id: "behav.leadership",
    name: ({ how }) => how === "all" ? { e: "You light every lantern yourself. And when you're ill?", c: "You do it for all eight teams. And when you're away?" } : { e: "Everybody says \"good idea\". Why is the street still dark?", c: "Seven thumbs up, and nobody uses it. How do you lead?" },
    story: { e: "In winter your street is dark. A lantern at every house would help, but nobody is the boss of a street.", c: "\"Tell me about a time you led without being the boss.\" You had a good checklist, and seven other teams could use it." },
    second: ["Interview", "speak"],
    task: { e: "See what gets the neighbours to join in. Then try it yourself in another street.", c: "See what gets the other teams to join in. Then try it yourself in another company." },
    press: { e: "On your turn: press a house to ring there. You always bring a finished lantern.", c: "On your turn: press a team to talk to them. You always offer to set it up with them." },
    watch: { e: "The number \"Burn without you\". What makes it grow, and what doesn't?", c: "When does another team begin? And what have they seen just before that?" },
    got(inp) {
      const J = [], [lit, doors] = run(inp, (_, s) => J.push([s.yes, s.fresh.length])), full = lit.every(Boolean), before = J.some(([y, f]) => !y && f), later = J.some(([y, f]) => y && f);   // who followed your light, and who followed after a visit
      if (inp.how === "all") return { e: "You worked the most, and at once the whole street was bright. But nobody else had changed anything, so without you it was dark. That's helping. It's leading when it goes on without you.", c: "You worked the most, and it helped at once. But no other team had changed anything, so without you it stopped. That's helping. It's leading when it goes on without you." };
      if (!lit.includes("own")) return { e: "Nobody here walks home, so nobody has the problem. Then a good example isn't enough, and not even a gift. Before you try to convince people, find out who needs it.", c: "No other team has bad nights, so nobody has the problem. Then a good example isn't enough, and not even your help. Before you try to convince people, find out who needs it." };
      if (!doors && !full) return { e: "Where people had the problem, your good example was enough: each of them followed the light next door. The rest waited for each other, so there it stayed dark.", c: "Where teams had the problem, your good example was enough: each of them followed the team next to them. The rest waited for each other, so there nothing changed." };
      if (!doors) return { e: "Here your good example was enough: one house after the other followed the light next door. That works when the people next to you have the problem themselves.", c: "Here your good example was enough: one team after the other followed. That works when the teams next to you have the problem themselves." };
      return { e: `Everybody liked the idea, and nobody began. ${before ? "The first to join in had the problem themselves: some saw your light, others got a lantern from you." : "It began where somebody had the problem, and you took the work off their hands."} ${later ? "After that, people followed the light next door, not your words." : "The rest waited for each other, so there it stayed dark."}`,
        c: `Everybody liked the idea, and nobody began. ${before ? "The first to join in had the problem themselves: some saw it next to them, others got your help." : "It began where a team had the problem, and you made the first step small."} ${later ? "After that, people followed the team next to them, not your words." : "The rest waited for each other, so there nothing changed."}` };
    },
    quiz: { q: { e: "After training, hardly anybody puts the mats away. You want the whole club to help. Where do you start?", c: "Every team should write down what to do when an alarm goes off. Nobody has to listen to you. Where do you start?" },
      opts: [{ e: "With the one who always tidies up alone", c: "With the team that is woken most often" }, { e: "With the one who is most against it", c: "With the team that is most against it" }, { e: "With a message to the whole club", c: "With a message to all the teams" }], a: 0,
      why: { e: "They have the problem every week, so they say yes at once. And when two people are already doing it, it's much easier for the next one to join in.", c: "They have the problem, so it's worth it for them, and you can write the first page with them. Then the other teams can see it working, and that convinces more than a message." } },
    start: { how: "one", cars: [2, 5, 8] },
    inputs: [
      { k: "how", n: { e: "After the note", c: "After the message" }, t: "pick", opts: [["one", { e: "Ring at some doors", c: "Talk to some teams" }], ["all", { e: "Light them all yourself", c: "Do it for everybody" }]] },
      { k: "cars", n: { e: "Houses where they come by car", c: "Teams that sleep well at night" }, t: "many", opts: ALL.slice(1).map(i => [i + 1, { e: `Number ${i + 1}`, c: `Team ${i + 1}` }]) },
    ],
    restart: true,
    tries: [
      { n: { e: "Light them all yourself", c: "Do it for everybody" }, inp: { how: "all", cars: [2, 5, 8] } },
      { n: { e: "Everybody walks home", c: "Every team has bad nights" }, inp: { how: "one", cars: [] } },
      { n: { e: "Everybody comes by car", c: "Every team sleeps well" }, inp: { how: "one", cars: [2, 3, 4, 5, 6, 7, 8] } },
    ],
    random(r) { const n = 2 + Math.floor(r() * 3), L = new Set(); while (L.size < n) L.add(2 + Math.floor(r() * 7)); return { how: r() < .85 ? "one" : "all", cars: [...L].sort((a, b) => a - b) }; },
    hint: { e: "This changes the street that you watch. After that, it's your turn in other streets, and you decide where you ring.", c: "This changes the story that you watch. After that, it's your turn in other companies, and you decide who you talk to." },
    run,
    acts: s => s.over ? [{ k: "again", n: { e: "Another street", c: "Another company" }, ic: "reset" }] : [
      ...(s.no !== null ? [{ k: "mine", n: { e: `Light one at number ${s.no + 1} yourself`, c: `Do it for Team ${s.no + 1}` }, ic: "idea" }] : []),
      ...(dark(s).length > (s.no === null ? 0 : 1) ? [{ k: "all", n: { e: "Light all the dark ones yourself", c: "Do it for all the others" }, ic: "fire" }] : []),
      { k: "ill", n: { e: "Be ill for one evening", c: "Go away for two weeks" }, ic: "moon" }],
    act: (s, k, add) => press(s, k, add),
    tap: k => ({ act: k }),
    draw(s, { code: K }) {
      const T = (e, c) => K ? c : e, S = [], X = i => 21.6 + i * 43.25, turn = s.your && !s.over, burns = i => s.lit[i] && !(s.ill && s.lit[i] === "you");
      const box = (x, y, X, Y) => [[x, y], [X, y], [X, Y], [x, Y]], text = (k, x, y, v) => S.push({ s: "text", k, x, y, v }), small = (k, x, y, v) => S.push({ s: "circle", k, x, y: y + 9, r: 0, v }), pic = (k, name, x, y, r, cls) => S.push({ s: "pic", k, pic: name, x, y, r, cls });
      // speech bubbles, in two rows if two houses side by side speak at once
      const WIDE = { "Good idea!": 63, "No, thanks": 61, "Oh yes!": 43, "Us too!": 40 }, speak = (L, v) => { const two = L.some(i => L.includes(i + 1)); for (const r of two ? [0, 1] : [0]) { let right = 346; for (const i of L.filter(j => !two || j % 2 === r).sort((a, b) => b - a)) { const w = WIDE[v] / 2 + 7, x = X(i), y = r ? 1 : 21, m = Math.max(w + 1, Math.min(right - w - 1, x)), z = Math.max(m - w + 5, Math.min(m + w - 5, x)); right = m - w - 1;
        S.push({ s: "poly", k: "b" + i, pts: [[m - w, y], [m + w, y], [m + w, y + 18], [z + 4, y + 18], [z, y + 24], [z - 4, y + 18], [m - w, y + 18]], fill: "var(--card);fill-opacity:1", line: "var(--inbd)" }); text("bt" + i, m, y + 9.5, v); } } };
      if (K) S.push({ s: "poly", k: "back", pts: box(0, 0, 346, 102) });
      else S.push({ s: "poly", k: "back", pts: box(0, 0, 346, 102), fill: "#1b2943;fill-opacity:1", line: "#1b2943" }, { s: "circle", k: "moon", x: 324, y: 15, r: 8, fill: "#f3e9c6", line: "#f3e9c6" }, ...[[30, 12], [118, 27], [196, 11], [262, 30]].map(([x, y], i) => ({ s: "circle", k: "star" + i, x, y, r: 1, fill: "#cfd9ea", line: "transparent" })));
      for (const i of ALL) {
        const x = X(i), on = burns(i), you = i === s.me;
        if (K) { pic("h" + i, "people", x, 82, 35, s.at === i && !you ? "on" : ""); if (on) pic("l" + i, "checklist", x, 52, 22); }
        else {
          S.push({ s: "poly", k: "way" + i, pts: box(x - 21.6, 90, x + 21.6, 102), fill: on ? "#e3bb58;fill-opacity:1" : "#31425f;fill-opacity:1", line: "transparent" });
          if (on) S.push({ s: "circle", k: "glow" + i, x, y: 71, r: 21, fill: "#ffd76e;fill-opacity:.5", line: "transparent" });
          pic("h" + i, "house", x, 70, 43); if (on) S.push({ s: "circle", k: "l" + i, x: x + 16, y: 86, r: 4.8, fill: "#fff4c9;fill-opacity:1", line: "#e09a1c" });
        }
        text("n" + i, x, 113, String(i + 1)); pic("w" + i, you ? "person" : s.who[i] === "w" ? T("walker", "alarm") : T("car", "bed"), x, 131, 23);
        small("o" + i, x, 151, you ? "you" : !s.lit[i] ? "" : s.lit[i] === "own" ? "theirs" : "yours");
        if (turn && !you && s.lit[i] !== "own") S.push({ s: "poly", k: "t" + i, pts: box(x - 20.5, 45, x + 20.5, 158), fill: "transparent", line: T("#7fb2e2", "var(--ac)"), tap: "h" + i, lbl: `${T("Ring at number", "Talk to Team")} ${i + 1}: ${s.who[i] === "w" ? T("they walk home", "often woken at night") : T("they come by car", "they sleep well")}${s.lit[i] ? T(", you light the lantern", ", you do it for them") : ""}` });
      }
      if (s.ill) pic("me", T("bed", "suitcase"), X(s.me), T(84, 52), T(26, 22)); else if (s.at !== s.me && !K) pic("me", "person", X(s.at) - 11, 84, 25);
      if (s.call && s.call.note) speak(ALL.filter(i => i !== s.me), "Good idea!"); else if (s.call) speak([s.call.i], s.call.yes ? "Oh yes!" : "No, thanks"); else if (!s.ill) speak(s.fresh.filter(i => s.lit[i] === "own"), "Us too!");
      // what the two small pictures mean. The rule behind them appears once it has been seen
      [["w", T("walker", "alarm"), s.know.w ? T(["walk home: one light next door is enough, or your visit", 280], ["woken at night: one team next to them, or your help", 267]) : T(["here they walk home in the dark every evening", 239], ["often woken at night", 105])], ["c", T("car", "bed"), s.know.c ? T(["come by car: only with a light on both sides", 224], ["sleep well: only when both teams beside them do it", 263]) : T(["here they come by car", 116], ["sleep well at night", 92])]]
        .forEach(([k, p, [t, w]], j) => { pic("k" + k, p, 12, 170 + j * 18, 18); small("kt" + k, 27 + w / 2, 171 + j * 18, t); });
      const kind = i => i === s.me ? T("your house", "your team") : s.who[i] === "w" ? T("they walk home", "often woken at night") : T("they come by car", "they sleep well");
      const alt = ALL.map(i => `${i + 1}: ${kind(i)}, ${burns(i) ? i === s.me ? T("your lantern burns", "you use it") : s.lit[i] === "own" ? T("a lantern of their own burns", "they use it") : T("your lantern burns", "you do it for them") : T("dark", "not in use")}`).join(". ") + ".";
      const H = s.hist, from = Math.max(0, H.length - 10);
      return [
        { t: "scene", k: "street", can: T("Press a house to ring there", "Press a team to talk to them"), cap: s.eve ? `${s.your ? T("Your own street, evening", "Your own story, week") : T("Evening", "Week")} ${s.eve}${s.ill ? T(": you're ill", ": you're away") : ""}` : T("Your street", "Eight teams"), alt, x: [0, 346], y: [0, 197], h: 211, down: true, mw: 560, shapes: S },
        ...(K ? [{ t: "chat", k: "note", items: [{ k: "n", who: "The interviewer writes", pic: "boss", v: s.note[0], cls: s.note[1] }] }] : []),
        { t: "vars", k: "count", more: K, items: [[T("Burn without you", "Go on without you"), own(s), own(s) ? "ok" : ""], [T("Your visits", "Talks you had"), s.doors]] },
        { t: "bars", k: "hist", more: true, cap: T("How many lanterns burn, evening by evening", "How many teams use it, week by week"), max: N, items: H.length ? H.slice(from).map((v, i) => ({ k: "e" + (from + i), n: `${T("Evening", "Week")} ${from + i + 1}`, v, cls: from + i === H.length - 1 ? "on" : "" })) : [{ k: "e", n: T("Today", "Now"), v: 0, cls: "on" }] },
      ];
    },
    goals: [
      { n: { e: "In a street of your own, get all seven other lanterns to burn while you're ill, with two visits at most", c: "In a story of your own, get all seven other teams to go on while you're away, with two talks at most" }, ok: x => x.s.n > 1 && x.s.over && own(x.s) === N - 1 && x.s.doors < 3, by: { acts: ["h1", "h5", "ill"] } },
      { n: { e: "Where two houses with a car stand side by side, get both to look after a lantern", c: "Where two teams that sleep well sit side by side, get both to go on without you" }, ok: x => x.s.n > 1 && pair(x.s).some(i => x.s.lit[i] === "own" && x.s.lit[i - 1] === "own"), by: { acts: ["h1", "h5", "ill", "again", "h4", "h2", "mine", "h2"] } },
      { n: { e: "Where two houses with a car stand side by side, get seven lanterns to burn without you, with three visits at most", c: "Where two teams that sleep well sit side by side, get all seven to go on without you, with three talks at most" }, ok: x => x.s.n > 1 && pair(x.s).length > 0 && own(x.s) === N - 1 && x.s.doors < 4, by: { acts: ["h1", "h5", "ill", "again", "h3", "mine", "h7", "h3"] } },
    ],
    think: ["Ask of everybody: <b>what does it cost them today, and what do they get for it?</b> If they don't have the problem, even a gift is too much trouble.", "Don't start with all of them at once, and not with the one who is most against it. Start where the problem hurts, and make the first step small.", "Look at where it stops. Often the way to a \"no\" leads through the people next to them.", "In your story, the strongest sentence is about somebody you never had to ask. If you did it all yourself, say who took it over."],
    life: ["At a concert, one person claps along, then the people around them, and in the end the whole hall. Nobody gave an order.", "A new game in the school yard: two play it, a third asks how it works, and a week later there's a queue.", "At work, one team tries a new way of testing for two weeks. The team next door has seen it, and asks if they can have it too."],
    map: [["The dark street", "A problem that everybody knows and nobody owns"], ["A note in every letterbox", "A message to all teams: praise, but no change"], ["You light every lantern yourself", "You do the work for all of them, and it stops without you"], ["They walk home in the dark", "A team that has the problem every week"], ["The finished lantern that you bring", "The first step, done together: a template, a script, one afternoon"], ["The light next door", "A small pilot whose result others can see"], ["They come by car", "A team with other worries: it joins when it's normal around it"], ["You're ill, and the lanterns burn", "An outcome through other people, without you"]],
    limit: "Real people don't follow two simple rules, and nothing on the door tells you who thinks what: you find out by asking. Some never join, and some stop again. The numbers of evenings and weeks are invented. Sometimes an idea isn't good for everybody, and then a \"no\" is right. And in an interview you wouldn't go from team to team: one that said no, one that began, and the end are enough.",
    pre: `N = 8
OWN = ${JSON.stringify(OWN.map(o => [o.who, o.me]))}

def beside(i):
    return [j for j in (i - 1, i + 1) if 0 <= j < N]

class Street:
    def __init__(self, who, me, begun):
        self.who, self.me, self.lit = who, me, [""] * N
        self.doors, self.no, self.over, self.hist = 0, None, False, []
        if begun:
            self.lit[me] = "you"
            self.follow()
            self.hist = []
            self.night()
    def night(self):
        self.hist.append(sum(1 for x in self.lit if x))
    def lights(self, i):
        return sum(1 for j in beside(i) if self.lit[j])
    def follow(self):
        # evening after evening: whoever sees enough lights next door joins in
        while True:
            new = [i for i in range(N) if not self.lit[i] and self.lights(i) >= (1 if self.who[i] == "w" else len(beside(i)))]
            if not new: return
            for i in new: self.lit[i] = "own"
            if self.no in new: self.no = None
            self.night()
    def ring(self, i):
        if i == self.me or self.lit[i] == "own": return
        self.doors += 1
        took = self.lit[i] == "you"
        if self.who[i] == "w" or took and self.lights(i) == len(beside(i)):
            self.lit[i] = "own"
            if self.no == i: self.no = None
            self.night()
            self.follow()
        else:
            if not took: self.no = i
            self.night()
    def press(self, k):
        if self.over: return
        if k == "ill":
            self.over = True
            self.hist.append(self.lit.count("own"))
        elif k == "all":
            if all(self.lit): return
            self.lit = [x or "you" for x in self.lit]
            self.no = None
            self.night()
        elif k == "mine":
            if self.no is None: return
            self.lit[self.no] = "you"
            self.no = None
            self.night()
            self.follow()
        else: self.ring(int(k[1]))
    def result(self):
        return [self.lit, self.doors, self.over, self.hist]

def watch(how, cars):
    s = Street("".join("c" if i + 1 in cars else "w" for i in range(N)), 0, False)
    s.night()
    s.lit[0] = "you"
    if how == "all":
        s.press("all")
        for _ in range(14): s.night()
    else:
        s.night()
        s.follow()
        if not s.lit[1]: s.ring(1)
        if len(cars) == N - 1: s.ring(4)
        stopped = False
        while True:
            todo = [i for i in range(N) if not s.lit[i] and s.who[i] == "w"]
            if not todo: break
            waits = [i for i in range(1, N - 1) if not s.lit[i] and s.who[i] == "c" and s.lights(i) == 1]
            if "own" in s.lit and waits and not stopped:
                stopped = True
                s.night()
            s.ring(todo[0])
        if "own" in s.lit and not all(s.lit): s.night()
    s.press("ill")
    return s`,
    py: ({ how, cars }, acts) => `done, s = [], watch(${JSON.stringify(how)}, ${JSON.stringify(cars)})
for k in ${JSON.stringify(["again", ...acts])}:
    if k == "again":
        done.append(s.result())
        who, me = OWN[(len(done) - 1) % len(OWN)]
        s = Street(who, me, True)
    else: s.press(k)
RESULT = done + [s.result()]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [...s.done, result(s)]; },
  });
})();
}
// ==== behav.ambiguity ====
{
// A vague task: nobody can say how much "a bit" is, but one question about the reason sets two limits, tries that can be undone find the rest, and the scissors only go where it's already sure.
(() => {
  const L = 10, WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], Up = t => t[0].toUpperCase() + t.slice(1), many = (n, w) => `${WORDS[n]} ${w}${n === 1 ? "" : "s"}`;
  const cm = k => many(k, "centimetre"), old = k => `older than ${many(L - k, "year")}`, ago = k => `${many(L - k + 1, "year")} ago`;   // k: how much goes, counted from the end
  // lo goes in any case, more than hi must not go. w: what the person really means. early: after the first move, only one minute is left
  const CASES = [
    { lo: 2, hi: 7, pic: "woman", n: "Tessa", he: "she", his: "her", him: "her", thing: "orders", says: ["Just a bit shorter, please.", "Delete the old orders, please."], short: ["The ends are dry and broken!", "Support needs three years."] },
    { lo: 2, hi: 6, w: 4, t: 5, pic: "man", n: "Jonas", he: "he", his: "his", him: "him", thing: "photos", says: ["Much shorter, please!", "Delete lots of old photos!"], short: ["There's chewing gum in it!", "The shop shows four years."],
      open: ["Jonas sits down. \"Much shorter, please!\"", "Another vague task: \"We have far too many product photos. Delete lots of the old ones!\""],
      why: ["There's chewing gum in the last two centimetres! But Jonas still wants to tie it back, so four of the ten must stay.", "The shop shows the photos of the last four years, and nobody can open the two oldest years any more."] },
    { lo: 3, hi: 8, w: 6, t: 5, early: true, pic: "woman", n: "Mia", he: "she", his: "her", him: "her", thing: "accounts", cap: "The accounts, by years since the last login", says: ["Only the tips, please.", "Delete a few old accounts."], short: ["The ends are still green!", "The oldest were only tests."],
      open: ["Mia sits down. \"Only the tips, please.\"", "Another vague task: \"Delete a few of the old accounts, please.\""],
      why: ["The last three centimetres are still green from the carnival, says Mia. But a hair band must still hold, so two of the ten must stay.", "The three oldest years are only test accounts. But whoever was here in the last two years must still be able to log in."] },
    { lo: 4, hi: 8, w: 7, t: 4, pic: "man", n: "Ravi", he: "he", his: "his", him: "him", thing: "messages", says: ["Like last time, please.", "Clean up, like last time."], short: ["It gets caught in my zip!", "Customers read two years."],
      open: ["Ravi sits down. \"Like last time, please.\" But last time it was somebody else who cut his hair.", "Another vague task: \"Clean up the old messages, like last time.\" But last time it was somebody else who did it."],
      why: ["The last four centimetres always get caught in his zip, says Ravi. But he's playing a pirate next week, so two of the ten must stay.", "The four oldest years come from an old chat that nobody can open. But customers can still read the last two years."] },
  ];
  const caseOf = n => n === 1 ? 0 : 1 + (n - 2) % 3, wish = n => { const c = CASES[caseOf(n)]; return n < 5 ? c.w : c.lo + (2 * n + 1) % (c.hi - c.lo + 1); };
  const task = (n, w, t) => ({ n, w, t, T: t, cut: 0, lo: 0, hi: L, sel: 0, fold: 0, snip: false, asked: false, cuts: 0, moves: 0, risk: false, over: false, res: "", yes: 0, say: CASES[caseOf(n)].says, note: null, log: [] });
  const of = s => CASES[caseOf(s.n)], open = s => s.hi - s.lo, result = s => [s.cut, s.lo, s.hi, s.t, s.cuts, s.risk, s.res];

  // ----- the moves. Each one takes a minute -----
  const pass = s => { s.t--; s.moves++; s.fold = 0; s.snip = false; };
  // what they say to k centimetres, the same for the clip and for the scissors: one centimetre less than they had in mind isn't seen
  const answer = (s, k) => k > s.w ? "short" : s.w - k < 2 && k >= of(s).lo ? "yes" : "long";
  function learn(s, k) {   // what the answer at k tells you about the wish. yes: the place they said yes to
    const a = answer(s, k);
    if (a === "long") s.lo = Math.max(s.lo, k + 1); else if (a === "short") s.hi = Math.min(s.hi, k - 1); else s.lo = s.hi = s.yes = Math.max(s.yes, k);
    return a;
  }
  const why = s => { pass(s); s.asked = true; const c = of(s); s.lo = Math.max(s.lo, c.lo); s.hi = Math.min(s.hi, c.hi); s.log.push(["why", 0, "", open(s)]); };
  const fold = (s, k) => { pass(s); s.fold = k; const a = learn(s, k); s.log.push(["fold", k, a, open(s)]); return a; };
  function cut(s, k) {
    pass(s); s.cuts++; s.snip = true; s.risk = s.risk || k > s.lo; s.cut = k; const a = answer(s, k);
    if (a === "long") s.lo = Math.max(s.lo, k + 1); else { s.over = true; s.res = a === "short" ? "short" : "right"; if (a === "short") s.hi = Math.min(s.hi, k - 1); else s.lo = s.hi = s.yes = k; }
    s.sel = 0; s.log.push(["cut", k, a, open(s)]); return a;
  }
  const late = s => { s.over = true; s.fold = 0; s.snip = false; s.sel = 0; if (!s.res) s.res = s.cut ? "better" : "none"; };
  const say = (s, e, c, note, cls = "") => { s.say = [e, c]; if (note) s.note = [note, cls]; };
  const OUT = { long: ["Still too long!", "That isn't enough yet."], short: ["Too short!", "Where are our orders?!"], yes: ["Yes, just like that!", "Perfect, that's enough."] };
  const halves = (s, first) => s.lo + (first ? Math.ceil(open(s) / 2) : Math.floor(open(s) / 2));

  // ----- the demonstration: Tessa -----
  function run({ how, want, time }, add) {
    const s = { ...task(1, want, time), first: want, told: false, done: [] }, n = WORDS[time]; s.note = ["A vague task. What do they do with it?", ""];
    const number = ask => { pass(s); s.log.push(["num", 0, "", open(s)]); say(s, "Hm, no idea. Not too much!", "How many? Well, the old ones!", "Asks for a number. Nobody has one.");
      add(null, s, "\"How many centimetres?\" you ask. \"Hm, no idea. Not too much!\" says Tessa. She has a picture in her head, not a number. One minute is gone, and you know as much as before.", "\"I asked how many years. She said: well, the old ones.\" Most people can't give you a number, because they've never thought about it. One week is gone, and nothing is clearer.", ask); };
    add(null, s, `Tessa sits in your kitchen in front of a mirror. "Just a bit shorter, please," she says. You have the scissors in your hand, and her bus leaves in ${n} minutes.`, `"The disk was nearly full, and my manager said: delete the old orders. Nobody had said how old is old." ${Up(n)} weeks are left, and what's deleted is gone for good.`);
    if (how === "cut") {
      const a = cut(s, 5), res = s.res, known = [s.lo, s.hi]; s.over = false; s.res = ""; s.lo = 0; s.hi = L; say(s, "...", "...", "Guesses, and deletes for good.", "bad");
      add(null, s, "You don't want to look unsure, so you guess: \"a bit\", that'll be about five centimetres. Snip, and they're off.", "\"I didn't want to bother anybody. So I guessed that old means older than five years, and deleted it all on the same day.\" It looks fast and sure.");
      s.snip = false; s.over = !!res; s.res = res; [s.lo, s.hi] = known; say(s, a === "short" ? "Oh no!" : OUT[a][0], OUT[a][1], a === "short" ? "Can't be undone. Why not hide it first?" : "Went well. But was it luck?", a === "short" ? "bad" : "");
      add(null, s, a === "short" ? `Tessa looks in the mirror and goes quiet: she meant ${WORDS[want]}. Hair grows about one centimetre a month, so it'll take ${many(5 - want, "month")} until it's right.` : a === "yes" ? "\"Yes, just like that!\" says Tessa. You were lucky: with the same words, she could just as well have meant two centimetres." : "\"Still too long,\" says Tessa. You were lucky: what's too long can still be cut. The other way round, it would be too late now.",
        a === "short" ? `"Two days later, the accountants called: where are the orders from ${ago(5)}?" They're gone, and nobody can bring them back.` : a === "yes" ? "\"Nobody missed anything, and there was enough space.\" You were lucky: \"old\" could just as well have meant something else." : "\"Nobody missed anything, but the disk was still too full.\" You were lucky: you can still delete more. The other way round, it would be too late now.",
        { q: { e: "You've cut five centimetres off, just by guessing. If Tessa meant only two, what can you do now?", c: "You've deleted everything older than five years, just by guessing. If somebody still needs some of it, what can you do now?" }, opts: [{ e: "Nothing, it has to grow again", c: "Nothing, it's gone" }, { e: "Put it up with a clip", c: "Hide it instead" }, { e: "Cut the rest to match", c: "Delete the rest as well" }], a: 0,
          why: { e: "What you cut off stays off. That's why a guess belongs on the clip first, and not on the scissors.", c: "What's deleted stays deleted. That's why you hide something first when you're only guessing." } });
      if (a === "long") { cut(s, 7); say(s, OUT.yes[0], OUT.yes[1], "Went well. But was it luck?"); add(null, s, "So you guess again: two more. \"Yes, just like that!\" Twice you've cut without knowing, and twice it went well.", "\"So I deleted two more years.\" Now it fits. Twice you've deleted something without knowing if anybody needs it, and twice it went well."); }
      s.snip = false; add(null, s, s.res === "short" ? "Tessa goes to her bus with her hood up. One minute with a clip and a mirror would have shown it in time." : `Tessa goes to her bus, and she's happy. But a good ending doesn't make it a good way. ${time > 2 ? "There was enough time to find out." : "Even one minute with a clip would have told you more."}`,
        s.res === "short" ? "The interviewer asks: \"How did you know what old meant?\" And you'd have to say: \"I guessed.\" Hiding it for a week would have shown it in time." : `It ended well. But the interviewer asks how you knew, and all you can say is: "I was lucky." ${time > 2 ? "There was enough time to find out." : "Even one week of hiding would have told you more."}`);
    } else if (how === "ask") {
      number(); pass(s); s.log.push(["num", 0, "", open(s)]); say(s, "You've got the scissors!", "You know that better than me!", "Asks again. And when do they start?");
      add(null, s, "\"As short as your sister's?\" \"No idea, you're the one with the scissors!\" Another minute is gone, and nothing has happened yet.", "\"Then I asked which orders count as old. She said: you know that better than me.\" Another week is gone, and nothing has happened yet.");
      if (s.t) { while (s.t) { pass(s); s.log.push(["num", 0, "", open(s)]); } say(s, "I really don't know!", "I really don't know!", "Asks again. And when do they start?"); add(null, s, "And so it goes on, question after question. Each one sounds careful, but none of them helps, because Tessa can't say it in words.", "\"After that I sent more questions, every week.\" Each one sounds careful, but none of them helps, because nobody has the answer ready."); }
      late(s); say(s, "Bye! And my hair?", "Now it's full!", "Asked a lot. Nothing is done.", "bad");
      add(null, s, "The bus is at the stop, and Tessa runs. Her hair is exactly as long as before. Nothing has gone wrong, but nothing is done either.", "\"Then the disk was full, and the shop stood still.\" Nothing was deleted by mistake. But nothing was done either.",
        { q: { e: "You've used every minute for questions. What does Tessa have from that when the bus comes?", c: "You've used every week for questions. What do you have from that when the disk is full?" }, opts: [{ e: "Hair that's exactly as long as before", c: "A disk that's exactly as full as before" }, { e: "The right length, because you were careful", c: "The right rule, because you were careful" }, { e: "At least a little less hair", c: "At least a little space" }], a: 0,
          why: { e: "Questions feel safe. But from a certain point on, a small try tells you more than the next question.", c: "Questions feel safe. But from a certain point on, a small try tells you more than the next question." } });
    } else {
      const Q = { q: { e: "\"How many centimetres?\" you ask. How much will you know after that?", c: "\"How many years?\" you ask. How much will you know after that?" }, opts: [{ e: "The exact number", c: "The exact number" }, { e: "Roughly the number", c: "Roughly the number" }, { e: "Not more than before", c: "Not more than before" }], a: 2,
        why: { e: "People have a picture in their head, not a number. It's easier for them to say what bothers them, or to look at something and say \"shorter\".", c: "People have a problem, not a number. It's easier for them to say what they need it for, or to look at something and say \"more\"." } };
      if (time > 5) number(Q);
      why(s); say(s, CASES[0].short[0], CASES[0].short[1], "Asks what it's for. Now there's a goal.", "ok");
      add(null, s, `${time > 5 ? "So you ask for the reason" : "There isn't much time, so you ask for the reason"}: "What bothers you about it?" The last two centimetres are dry and broken, says Tessa. But it should still cover her shoulders, so three of the ten must stay. One question, and half of it is decided.`,
        `${time > 5 ? "\"So I asked what it was for, and who still needed them." : "\"There wasn't much time, so I asked what it was for, and who still needed them."} We had to make space, support looked things up for three years, and nobody could even open the two oldest." One question, and half of it is decided.`);
      if (s.t > 3) { const more = cut(s, 2) === "long"; s.over = false; say(s, more ? "Good, but still too long!" : OUT.yes[0], more ? "Good, but it's still too full." : OUT.yes[1], "Starts with what's right in any case.", "ok");
        add(null, s, more ? "The two broken centimetres come off: they go in any case, whatever \"a bit\" means. \"Still too long,\" says Tessa, so at least one more has to go. But if the bus comes early now, the worst part is gone." : "The two broken centimetres come off. That's right in any case, whatever she means by \"a bit\". And Tessa looks in the mirror: \"Yes, just like that!\" What was sure was enough.",
          more ? "\"So we deleted the two oldest years at once.\" They can go in any case, whatever \"old\" means. It isn't enough yet, so at least one more year has to go. But there's a little space already." : "\"So we deleted the two oldest years at once.\" That's right in any case. And it turns out that there's enough space already: what was sure was enough.",
          { q: { e: "Nobody knows yet how much she wants off. What can the scissors do now?", c: "Nobody knows yet how much can go. What can you delete now?" }, opts: [{ e: "Nothing, until she says a number", c: "Nothing, until somebody says a number" }, { e: "Cut off the two broken centimetres", c: "The two years that nobody can open" }, { e: "Cut in the middle of the open part", c: "Half of what's open" }], a: 1,
            why: { e: "They go in any case, whatever \"a bit\" means. And if the bus comes early, she's got something from it already.", c: "They go in any case, whatever \"old\" means. And if time runs out, you've got something from it already." } }); }
      const early = s.cut > 0; let first = true, a = "", k = 0;
      while (!s.res && s.t > 1 && open(s) > 1) {
        k = halves(s, first); a = fold(s, k); say(s, OUT[a][0], OUT[a][1], "Tries it in a way that can be undone.", "ok");
        if (first) {
          add(null, s, `${early ? "And the rest? What you cut off stays off" : "What you cut off stays off"}, so first you only try it: you fold the hair up at ${cm(k)} and hold it with a clip. Tessa looks in the mirror. ${a === "short" ? "\"Too short!\"" : a === "long" ? "\"Still too long!\"" : "\"Yes, just like that!\""}`,
            `"${early ? "The rest we only hid" : "We only hid them at first"}: everything ${old(k)}, for a week. ${a === "short" ? `Then the accountants asked: where are the orders from ${ago(k)}?"` : a === "long" ? "Nobody missed anything, but deleting it wouldn't make enough space.\"" : "Nobody missed anything, and deleting it would make enough space.\""} Hiding makes no space yet, but you can go back: it's a two-way door. Deleting is a one-way door.`);
          if (a !== "yes") { s.fold = 0; s.note = ["Learns from it, and nothing is lost.", "ok"];
            add(null, s, a === "short" ? `The clip comes out, and everything is as before. But now you know: less than ${WORDS[k]}. A wrong try that can be undone helps you just as much as a right one.` : `The clip comes out again. Now you know: more than ${WORDS[k]}. And you've found that out without cutting anything off.`,
              a === "short" ? `"One click, and they were back." Now you know that the last ${many(L - k + 1, "year")} must stay. A wrong try that can be undone helps you just as much as a right one.` : `So more has to go, and you've found that out without losing anything.`,
              a === "short" ? { q: { e: "\"Too short!\" says Tessa. What has this try cost you?", c: "\"Where are our orders?\" What has this try cost you?" }, opts: [{ e: "One minute", c: "One week, and one click" }, { e: `${Up(cm(k))} of hair`, c: "The orders of a whole year" }, { e: "Her trust, because you were wrong", c: "Your manager's trust" }], a: 0,
                why: { e: "You take the clip out, and the hair is as long as before. With the scissors, the same mistake would have to grow out for weeks.", c: "You show them again, and everything is as before. If you'd deleted them, the same mistake would be there for good." } } : null); }
        } else add(null, s, `Now you fold it up at ${WORDS[k]}. ${a === "short" ? `"Too short!" So it's less than ${WORDS[k]}, and ${WORDS[s.lo]} are sure: that fits exactly.` : "\"Yes, just like that!\" says Tessa. Now you know the place, and nothing was lost on the way."}`,   // after two tries, "still too long" can't happen any more
          `"Then we hid everything ${old(k)}. ${a === "short" ? `Somebody missed the orders from ${ago(k)}." So only the ${WORDS[s.lo]} oldest years can go.` : "Nobody missed anything, and deleting it would make enough space.\" Now you know what can go, and nothing was lost on the way."}`);
        first = false;
      }
      const sure = open(s) < 2, two = open(s) === 1;
      if (!s.res) {
        const m = s.lo; k = m; a = cut(s, m); say(s, a === "yes" ? OUT.yes[0] : "Better already!", a === "yes" ? OUT.yes[1] : "Good. And the rest?", sure ? "Knows when to stop asking." : "Only one move left: does what's sure.", "ok"); s.fold = 0; s.over = false; const res = s.res; s.res = "";
        add(null, s, sure ? `${two ? `Is it ${WORDS[m]} centimetres, or ${WORDS[m + 1]}` : `Is it ${cm(m)}, or ${WORDS[m]} and a half`}? Nobody will see that, so you stop asking and cut at ${WORDS[m]}. "Yes, just like that!" says Tessa.` : `Only one minute is left. ${first ? "There's no time for tries, so you" : "So you stop trying, and"} cut off what's sure: ${cm(m)}. ${a === "yes" ? "\"Yes, just like that!\" says Tessa." : "\"Better already,\" says Tessa."}`,
          sure ? `"${two ? `${Up(many(L - m - 1, "year"))}, or ${WORDS[L - m]}` : `${Up(many(L - m, "year"))}, or ${WORDS[L - m]} and a half`}? That made no difference any more, so we deleted everything ${old(m)}." There's enough space, and nobody misses anything.` : `"There was only one week left. ${first ? "So there was no time for tries, and we" : "So we stopped trying, and"} deleted what was sure: everything ${old(m)}." ${a === "yes" ? "It turned out to be enough." : "It wasn't enough for ever, but it was enough for now."}`,
          sure ? { q: two ? { e: `It's ${WORDS[m]} centimetres, or ${WORDS[m + 1]}. How do you find out which?`, c: `Older than ${WORDS[L - m - 1]} years, or older than ${WORDS[L - m]}? How do you find out?` } : { e: `Now you know: ${cm(m)}. Or ${WORDS[m]} and a half? How do you find out?`, c: `Now you know: ${old(m)}. Or ${WORDS[L - m]} and a half? How do you find out?` }, opts: [{ e: "You fold it up once more", c: "You hide it once more" }, { e: "You ask Tessa again", c: "You ask your manager again" }, { e: "You don't: nobody will see it", c: "You don't: it makes no difference" }], a: 2,
            why: { e: "When the answer no longer changes anything, stop asking. From here on, every question only costs time.", c: "When the answer no longer changes what you do, stop asking. From here on, every question only costs time." } } : null);
        s.over = !!res; s.res = res;
      }
      const good = s.res === "right"; late(s); if (!good) say(s, "Better already! Bye!", "Good. And the rest?", "Does less, not worse. And says so.", "ok"); else say(s, "Thank you! Bye!", "Perfect, that's enough.", "In time, and nothing is lost.", "ok");
      add(null, s, good ? `Tessa catches her bus${s.t ? `, with ${many(s.t, "minute")} to spare` : " just in time"}. ${s.cuts > 1 ? "You've used the scissors twice, and both times you were sure." : "You've used the scissors only once, and you were sure."}` : "The bus is at the stop, and Tessa runs. It's better than before, nothing is lost, and the rest can come off next time.",
        good ? "\"In the end there was enough space, and nobody missed anything.\" Tell them how you got from \"old\" to a number: that's what this question is about." : "\"I told my manager what was done, and when the rest would come.\" When time is short, do less. Don't guess more.");
    }
    const r = result(s); press(s, "again", add); return r;
  }

  // ----- the learner's own turn -----
  function press(s, k, add) {
    const c = of(s), N = c.n;
    if (k === "again") {
      if (s.over) s.done.push(result(s)); const f = s.n === 1, n = s.n + 1, d = CASES[caseOf(n)]; Object.assign(s, task(n, wish(n), d.t)); s.note = ["A vague task. What do they do with it?", ""];
      return add(null, s, `${f ? "Now it's your turn. " : ""}${d.open[0]} ${Up(d.his)} bus leaves in ${WORDS[d.t]} minutes. Press the hair to choose a place, or ask ${d.him} first.`, `${f ? "Now it's your turn. " : ""}${d.open[1]} In ${WORDS[d.t]} weeks the disk is full. Press a year to choose how much, or ask first.`);
    }
    if (s.over) return add(null, s, "You're finished here. Go on to the next one.", "This task is finished. Go on to the next one.");
    if (k[0] === "p") {
      const m = +k.slice(1); s.fold = 0; s.snip = false; if (m <= s.cut) return add(null, s, "That part is off already. Choose a place that's still there.", "That's deleted already. Choose something that's still there."); s.sel = m; const told = s.told; s.told = told || m > s.lo && m <= s.hi;
      if (s.yes && m >= s.yes) return add(null, s, m > s.yes ? `${Up(cm(m))}: but ${c.he} was happy with ${WORDS[s.yes]} already. Why take off more?` : `${Up(cm(m))}: ${N} said yes to that, so you can cut there without any risk.`,
        m > s.yes ? `Everything ${old(m)}: that's more than you need. Everything ${old(s.yes)} was enough already.` : `Everything ${old(m)}: nobody missed it, and it's enough. So you can delete it without any risk.`);
      return add(null, s, m <= s.lo ? `${Up(cm(m))}: that goes in any case, so you can cut there without any risk.` : m <= s.hi ? `${Up(cm(m))}: nobody knows yet if that's too much. ${told ? "Do you fold it up, or cut it off?" : "With the clip you can find out. With the scissors, there's no way back."}` : `${Up(cm(m))}: that's too much, and you know that already.`,
        m <= s.lo ? `Everything ${old(m)}: that goes in any case, so you can delete it without any risk.` : m <= s.hi ? `Everything ${old(m)}: nobody knows yet if that's too much. ${told ? "Do you hide it, or delete it?" : "If you hide it, you can find out. If you delete it, there's no way back."}` : `Everything ${old(m)}: that's too much, and you know that already.`);
    }
    const m = s.sel; if (k !== "why" && !m) return add(null, s, "First choose a place: press the hair.", "First choose how much: press a year.");
    let e, x; const had = s.yes > 0;
    if (k === "why") {
      const was = open(s); why(s); say(s, c.short[0], c.short[1], "Asks what it's for. Now there's a goal.", "ok"); const o = open(s);
      e = `"What bothers you about it?" ${c.why[0]} ${had ? "You had your answer already, so this changes nothing." : o === was ? "You knew that already." : o ? `${Up(cm(o))} ${o > 1 ? "are" : "is"} still open.` : "Now nothing is open any more."}`; x = `"What is it for, and who still needs it?" ${c.why[1]} ${had ? "You had your answer already, so this changes nothing." : o === was ? "You knew that already." : o ? `${Up(many(o, "year"))} ${o > 1 ? "are" : "is"} still open.` : "Now nothing is open any more."}`;
    } else if (k === "fold") {
      const known = m > s.hi || m < s.lo || !open(s), a = fold(s, m), o = open(s), near = !known && o === 1; say(s, OUT[a][0], a === "short" ? `Where are our ${c.thing}?!` : OUT[a][1], known ? "Tries what they know already." : "Tries it in a way that can be undone.", known ? "" : "ok");
      e = `You fold it up at ${WORDS[m]}, and ${N} looks in the mirror. ${a === "short" ? "\"Too short!\"" : a === "long" ? "\"Still too long!\"" : "\"Yes, just like that!\""} ${had ? "But you had your answer already, and a minute is gone." : known ? "But you knew that already, and a minute is gone." : a === "short" ? `The clip comes out again, nothing is lost, and you know: less than ${WORDS[m]}.` : a === "long" ? `So it has to be more than ${WORDS[m]}.` : "Now you know exactly where to cut."}${near ? ` Is it ${WORDS[s.lo]}, or ${WORDS[s.hi]}? Nobody will see that.` : ""}`;
      x = `You hide everything ${old(m)} for a week. ${a === "short" ? `Then somebody misses the ${c.thing} from ${ago(m)}.` : a === "long" ? "Nobody misses anything, but deleting it wouldn't make enough space." : "Nobody misses anything, and deleting it would make enough space."} ${had ? "But you had your answer already, and a week is gone." : known ? "But you knew that already, and a week is gone." : a === "short" ? "One click, and they're back. Nothing is lost." : a === "long" ? "So more has to go." : "Now you know what can go."}${near ? " What's still open makes no difference any more." : ""}`;
    } else {
      const risk = m > s.lo, a = cut(s, m); say(s, a === "short" ? "Oh no!" : a === "long" ? "Better, but still too long." : OUT.yes[0], a === "short" ? "We still needed those!" : a === "long" ? "Good, but it's still too full." : OUT.yes[1], a === "short" ? "Can't be undone. Why not hide it first?" : risk ? "Went well. But was it luck?" : a === "yes" ? "Knows when to stop asking." : "Does what's right in any case.", a === "short" ? "bad" : risk ? "" : "ok");
      const same = s.n === 2 && a === "yes" && !risk && s.w === s.first;
      e = a === "short" ? `You cut at ${WORDS[m]}. ${N} looks in the mirror and goes quiet: ${c.he} meant ${WORDS[s.w]}. Hair grows about one centimetre a month, so it'll take ${many(m - s.w, "month")} until it's right.` : a === "long" ? `You cut at ${WORDS[m]}. "Better," says ${N}, "but still too long." You can always cut off more. The other way round, you can't.`
        : risk ? `You cut at ${WORDS[m]} without knowing if that's too much. "Yes, just like that!" says ${N}. This time you were lucky.` : `You cut at ${WORDS[m]}, and you're sure. "Yes, just like that!" says ${N}. That took ${many(s.moves, "move")}, and none of them was luck.${same ? " Tessa meant just as much, and called it \"just a bit\"." : ""}`;
      x = a === "short" ? `You delete everything ${old(m)}. Then somebody needs the ${c.thing} from ${ago(m)}, and they're gone for good.` : a === "long" ? `You delete everything ${old(m)}. Nobody misses anything, but the disk is still too full. You can always delete more. The other way round, you can't.`
        : risk ? `You delete everything ${old(m)}, without knowing if anybody needs it. Nobody does. This time you were lucky.` : `You delete everything ${old(m)}, and you're sure. There's enough space, and nobody misses anything. That took ${many(s.moves, "move")}, and none of them was luck.${same ? " So \"lots\" was just as much as \"old\" before." : ""}`;
    }
    if (!s.over && c.early && s.moves === 1 && s.t > 1) { s.t = 1; e += ` Then ${c.his} phone rings: the bus is early, and only one minute is left!`; x += " Then the disk fills up faster than expected: only one week is left!"; }
    add(null, s, e, x);
    if (!s.over && !s.t) { late(s); const some = s.cut > 0; say(s, some ? "Better already! Bye!" : "And my hair?", some ? "Good. And the rest?" : "Now it's full!", some ? "Does less, not worse. And says so." : "Nothing is done.", some ? "ok" : "bad");
      add(null, s, some ? `The bus comes, and ${N} has to run. ${Up(cm(s.cut))} ${s.cut > 1 ? "are" : "is"} off, nothing is lost, and the rest can come off next time.` : `The bus comes, and ${N} has to run. ${Up(c.his)} hair is exactly as long as before.`,
        some ? "The time is up. There's some space, nothing is lost, and the rest comes later. Say so, and say when." : "The disk is full, and nothing has been deleted. Nothing has gone wrong, but nothing is done either."); }
  }

  const wide = t => [...String(t)].reduce((a, ch) => a + (/[ .,!'ilIj:]/.test(ch) ? 3.6 : /[ftrs?]/.test(ch) ? 5.7 : /[mwMW]/.test(ch) ? 11 : /[A-Z]/.test(ch) ? 8.7 : 7.3), 0);   // how wide a word is in the picture, roughly
  PLAY({
    id: "behav.ambiguity",
    name: { e: "\"Just a bit shorter, please.\" How much do you cut off?", c: "\"Delete the old orders.\" How old is old?" },
    story: { e: "Your friend wants her hair \"just a bit shorter\". You have the scissors, she has a bus to catch, and nobody says how much.", c: "\"Tell me about a time the task was unclear.\" The disk was nearly full, and you had to delete \"the old orders\"." },
    second: ["Interview", "speak"],
    task: { e: "See how to find out what she means. Then cut other people's hair yourself.", c: "See how an unclear task becomes a clear one. Then do it yourself." },
    press: { e: "On your turn: press the hair to choose a place. Then fold it up there, or cut it off.", c: "On your turn: press a year to choose how much. Then hide it, or delete it." },
    watch: { e: "The part that \"nobody knows yet\". What makes it smaller, and what doesn't?", c: "The part that \"nobody knows yet\". What makes it smaller, and what doesn't?" },
    got(inp) {
      const R = run(inp, () => {}), r = R[6];
      if (inp.how === "ask") return { e: "You wanted to do everything right, and in the end nothing was done. She couldn't put it into words. Then don't ask the same thing again: ask for the reason, or show her something.", c: "You wanted to do everything right, and in the end nothing was done. Nobody had the answer ready. Then don't ask the same thing again: ask what it's for, or show them something." };
      if (inp.how === "cut") return r === "short" ? { e: "One quick cut, and it was too much. What you cut off stays off. If you'd folded it up first, you'd have seen the same thing one minute later, and nothing would be lost.", c: "One quick decision, and it was too much. What's deleted stays deleted. If you'd hidden it first, you'd have seen the same thing, and nothing would be lost." }
        : { e: "This time your guess was good. But that was luck: the same cut would have been wrong if she'd meant less. What can't be undone shouldn't depend on luck.", c: "This time your guess was good. But that was luck: with the same words, she could have meant something else. What can't be undone shouldn't depend on luck." };
      if (r === "right" && R[0] === CASES[0].lo) return { e: "Nobody could tell you what \"a bit\" means, and it still went well. The reason showed you what goes in any case. You cut off only that, and it was already enough.", c: "Nobody could tell you what \"old\" means, and it still went well. The reason showed you what can go in any case. You deleted only that, and it was already enough." };
      return r === "right" ? { e: "Nobody could tell you what \"a bit\" means, and it still went well. The reason gave you two limits, the clip showed you the rest, and the scissors only went where you were sure.", c: "Nobody could tell you what \"old\" means, and it still went well. The reason gave you two limits, hiding showed you the rest, and you only deleted what you were sure of." }
        : { e: "There was no time to find out everything. So you cut off only what was sure. It's better than before, nothing is lost, and the rest can wait. That's not guessing, that's doing less.", c: "There was no time to find out everything. So you deleted only what was sure. It helps already, nothing is lost, and the rest can wait. That's not guessing, that's doing less." };
    },
    quiz: { q: { e: "Your sports club wants \"a bit more colour\" on the wall of the changing room. What do you do first?", c: "\"Make our start page simpler.\" What do you do first?" },
      opts: [{ e: "Hang up coloured paper for a week", c: "Ask what's difficult, and show a sketch" }, { e: "Paint it yellow, so that something happens", c: "Remove half of the page today, to save time" }, { e: "Wait until they tell you the exact colour", c: "Wait until somebody writes down every detail" }], a: 0,
      why: { e: "Paper comes off again in a minute, and everybody can say what they like about it. Paint stays. And most people only know the right colour when they see it.", c: "The question gives you a goal, and a sketch can be thrown away. If half the page is gone, visitors are annoyed at once. And nobody can write down every detail in advance." } },
    start: { how: "try", want: 4, time: 6 },
    inputs: [
      { k: "how", n: { e: "What you do", c: "What you do" }, t: "pick", opts: [["try", { e: "Find out, then cut", c: "Find out, then delete" }], ["cut", { e: "Guess and cut", c: "Guess and delete" }], ["ask", { e: "Ask for a number", c: "Ask for a number" }]] },
      { k: "want", n: { e: "What Tessa means by \"a bit\"", c: "Years that can really go" }, t: "range", min: 2, max: 7, fmt: (v, code) => code ? `${v} years` : `${v} cm` },
      { k: "time", n: { e: "Minutes until the bus leaves", c: "Weeks until the disk is full" }, t: "range", min: 2, max: 7 },
    ],
    restart: true,
    tries: [
      { n: { e: "Guess and cut", c: "Guess and delete" }, inp: { how: "cut", want: 2, time: 6 } },
      { n: { e: "Ask until she says a number", c: "Ask until somebody says a number" }, inp: { how: "ask", want: 4, time: 6 } },
      { n: { e: "Only two minutes", c: "Only two weeks" }, inp: { how: "try", want: 5, time: 2 } },
      { n: { e: "Guess, and be lucky", c: "Guess, and be lucky" }, inp: { how: "cut", want: 5, time: 6 } },
    ],
    random(r) { return { how: r() < .7 ? "try" : r() < .7 ? "cut" : "ask", want: 2 + Math.floor(r() * 6), time: 3 + Math.floor(r() * 5) }; },
    hint: { e: "The words stay the same: \"just a bit\". Change what she means by them, or how much time you have, and see which way still works.", c: "The words stay the same: \"the old orders\". Change what can really go, or how much time you have, and see which way still works." },
    run,
    acts: s => s.over ? [{ k: "again", n: { e: "Next, please", c: "Next task" }, ic: "reset" }] : [
      ...(s.sel ? [{ k: "fold", n: { e: `Fold it up at ${s.sel} and look`, c: `Hide everything ${old(s.sel)}` }, ic: "pin" }, { k: "cut", n: { e: `Cut it off at ${s.sel}`, c: `Delete everything ${old(s.sel)}` }, ic: "trash" }] : []),
      ...(s.asked ? [] : [{ k: "why", n: { e: `Ask what bothers ${of(s).him}`, c: "Ask what it's for" }, ic: "speak" }])],
    act: (s, k, add) => press(s, k, add),
    tap: k => ({ act: k }),
    draw(s, { code: K }) {
      const T = (e, c) => K ? c : e, c = of(s), S = [], W = 26.6, X = m => 60 + (L - m) * W, Yc = 62, turn = s.n > 1 && !s.over, HAIR = "var(--ink);fill-opacity:1", box = (x, y, X, Y) => [[x, y], [X, y], [X, Y], [x, Y]];
      const text = (k, x, y, v) => S.push({ s: "text", k, x, y, v }), small = (k, x, y, v) => S.push({ s: "circle", k, x, y: y + 9, r: 0, v }), pic = (k, name, x, y, r, cls) => S.push({ s: "pic", k, pic: name, x, y, r, cls });
      // the hair (or the years), a ruler under it, and what is known about each part
      if (!K) S.push({ s: "poly", k: "neck", pts: [[38, Yc - 8], [52, Yc - 7], [66, Yc - 10], [66, Yc + 10], [52, Yc + 5], [38, Yc + 2]], fill: HAIR, line: HAIR });
      for (let m = L; m > s.cut; m--) { const a = X(m), up = [[1, 7], [6, 13], [15, 14.5], [24, 11.5], [31, 5]];
        if (K) pic("h" + m, "folder", a + W / 2, Yc, 25); else S.push({ s: "poly", k: "h" + m, cls: m <= s.fold ? "dim" : "", pts: [...up.map(([x, y]) => [a + x, Yc - y]), [a + 35, Yc], ...up.reverse().map(([x, y]) => [a + x, Yc + y]), [a + 10, Yc]], fill: HAIR, line: "var(--soft)" }); }
      if (K && s.fold > s.cut) S.push({ s: "poly", k: "veil", cls: "wait", pts: box(X(s.fold) + 1, 47, X(s.cut) - 1, 78), fill: "var(--soft);fill-opacity:.72" });
      const tip = Math.max(s.cut, s.fold), x = X(tip); if (!K) S.push({ s: "poly", k: "tuft", pts: [[x + 3, Yc - 7], [x + 17, Yc - 12], [x + 14, Yc - 4], [x + 19, Yc], [x + 14, Yc + 4], [x + 17, Yc + 12], [x + 3, Yc + 7]], fill: HAIR, line: "var(--soft)" }, { s: "poly", k: "band", pts: box(x - 2, Yc - 10, x + 5, Yc + 10), fill: "var(--ac);fill-opacity:1", line: "var(--soft)" });
      S.push({ s: "poly", k: "ruler", pts: box(X(L), 82, X(0), 99) }); for (let m = L; m; m--) { if (m < L) S.push({ s: "line", k: "t" + m, a: [X(m), 82], b: [X(m), 87] }); small("n" + m, X(m) + W / 2, 91, T(m, L + 1 - m)); }
      const fit = (w, ...V) => V.find(v => wide(v) * .87 < w - 3) || ""; let at = 0;
      for (const [k, m, fill, line, ...V] of [["off", s.cut, "transparent", "var(--inbd)", T("cut off", "deleted"), T("off", "gone"), "-"], ["goes", s.lo, "var(--acsoft);fill-opacity:1", "var(--ac)", T("goes in any case", "can go in any case"), T("goes", "can go"), "*"], ["open", s.hi, "var(--warnbg);fill-opacity:1", "var(--warn)", "nobody knows yet", "open", "?"], ["stay", L, "var(--okbg);fill-opacity:1", "var(--ok)", s.yes ? "stays" : "must stay", "stay"]]) if (m > at) {
        const l = X(m), r = X(at), sure = k !== "stay" || s.hi < L; if (sure) { S.push({ s: "poly", k: "z" + k, pts: box(l + 1.5, 105, r - 1.5, 124), fill, line }); const v = fit(r - l, ...V); if (v === "*") pic("zt" + k, "scissors", (l + r) / 2, 114.5, 16); else small("zt" + k, (l + r) / 2, 115, v); } at = m; }
      if (s.fold && s.fold > s.cut) { small("fold", (X(s.fold) + X(s.cut)) / 2 + T(6, 0), 37, fit((s.fold - s.cut) * W + 30, T("folded up", "hidden"), T("up", "hid"))); }
      if (s.snip) pic("cutter", T("scissors", "scissors"), X(s.cut) + 8, 36, 22);
      if (s.sel > s.cut) S.push({ s: "poly", k: "sel", cls: "on", pts: box(X(s.sel) + 1, 44, X(s.cut) - 1, 102), fill: "transparent" });
      if (turn) for (let m = L - 1; m > s.cut; m--) S.push({ s: "poly", k: "p" + m, pts: box(X(m) + 1.5, 45, X(m - 1) - 1.5, 101), fill: "transparent", line: "var(--ac)", tap: "p" + m, lbl: T(`${cm(m)} from the end`, `Everything ${old(m)}`) });
      const v = T(s.say[0], s.say[1]); pic("who", T(c.pic, /^(Where are our|We still)/.test(v) ? "people" : "woman"), 29, 60, 56);
      const w = Math.max(42, wide(v) + 12), left = `${s.t} ${T("min", s.t === 1 ? "week" : "weeks")} left`, lw = wide(left);
      S.push({ s: "poly", k: "bub", pts: [[3, 2], [3 + w, 2], [3 + w, 22], [34, 22], [29, 30], [24, 22], [3, 22]], fill: "var(--card);fill-opacity:1", line: "var(--inbd)" }); text("say", 3 + w / 2, 12, v);
      pic("clock", T("bus", "disk"), 340 - lw - 16, 12, 24); text("left", 342 - lw / 2, 12, left);
      const WHAT = { num: "Ask how much", why: T("Ask for the reason", "Ask what for") }, SAY = { long: T("too long", "not enough"), short: T("too short", "too much"), yes: "just right" };
      const size = v => T(`${v} cm`, `${v} year${v === 1 ? "" : "s"}`), rows = s.log.map(([k, m, a, o], i) => ({ k: "r" + i, cells: [WHAT[k] || (k === "fold" ? T(`Fold up at ${m}`, `Hide over ${L - m} years`) : T(`Cut at ${m}`, `Delete over ${L - m} years`)), k === "num" ? "no idea" : k === "why" ? "two limits" : SAY[a], o], cls: i === s.log.length - 1 ? "on" : "" }));
      return [
        { t: "scene", k: "hair", can: T("Press the hair to choose a place", "Press a year to choose how much"), cap: T(`The last ten centimetres of ${c.n}'s hair`, c.cap || `The ${c.thing}, and how many years old they are`), alt: `${c.n && !K ? c.n : "Your manager"} says: ${v} ${s.cut ? T(`${cm(s.cut)} already off. `, `${many(s.cut, "year")} already deleted. `) : ""}${T("Goes in any case", "Can go in any case")}: ${s.lo}. Nobody knows yet: ${open(s)}. Must stay: ${L - s.hi}.`, x: [0, 346], y: [0, 127], h: 141, down: true, mw: 560, shapes: S },
        ...(K ? [{ t: "chat", k: "note", items: [{ k: "n", who: "The interviewer writes", pic: "boss", v: s.note[0], cls: s.note[1] }] }] : []),
        { t: "vars", k: "known", more: true, items: [[T("Goes in any case", "Can go in any case"), size(s.lo), s.lo ? "ok" : ""], ["Nobody knows yet", size(open(s))], [s.yes ? "Stays" : "Must stay", size(L - s.hi)]] },
        { t: "table", k: "log", more: true, cap: T("What each minute has brought", "What each week has brought"), cols: ["Move", "Answer", T("Open, cm", "Open, years")], rows, empty: "nothing yet" },
      ];
    },
    goals: [
      { n: { e: "Get one of your own customers just right, and only cut where you're sure", c: "Get a task of your own just right, and only delete what you're sure of" }, ok: x => x.s.n > 1 && x.s.res === "right" && !x.s.risk, by: { acts: ["why", "p2", "cut", "p4", "fold", "cut"] } },
      { n: { e: "Do that in three moves", c: "Do that in three moves" }, ok: x => x.s.n > 1 && x.s.res === "right" && !x.s.risk && x.s.moves < 4, by: { acts: ["why", "p4", "fold", "cut"] } },
      { n: { e: "Mia's bus comes early: send her off with better hair, and without guessing", c: "With the accounts, time runs out: get something done, and without guessing" }, ok: x => x.s.n > 1 && of(x.s).early && x.s.over && x.s.cut > 0 && !x.s.risk, by: { acts: ["why", "p4", "fold", "cut", "again", "why", "p3", "cut"] } },
    ],
    think: ["When a task is unclear, ask two things: <b>what is it for, and what must not happen?</b> That gives you a limit on each side.", "Then sort: what's right in any case, do it now. What's open, try it out in a way that you can undo. What can't be undone comes last.", "Stop asking when the answer no longer changes what you do next.", "When time runs short, do less, and say what's missing and when it comes. Don't guess more."],
    life: ["Before you drill holes in the wall, you hold the shelf up, and somebody says: a bit to the left.", "In a shoe shop, the number on the box isn't enough. You put the shoes on and walk up and down.", "\"Can you play something nice?\" You play ten seconds of three songs, and the faces tell you the rest."],
    map: [["\"Just a bit shorter\"", "A task without a number: \"clean it up\", \"make it better\""], ["\"What bothers you about it?\"", "What is it for, and who still needs it? That gives you a goal you can check"], ["The broken ends", "The part that's right in any case: do it at once"], ["The clip and the mirror", "A two-way door: a sketch, a test, hiding before deleting"], ["The scissors", "A one-way door: only where you're sure"], ["\"Too short!\"", "A test that fails: it costs little, and you know more"], ["\"Three centimetres, or four? Nobody will see that\"", "The point where you stop asking"], ["The bus comes early", "The date moves: do less, and say when the rest comes"]],
    limit: "Real wishes aren't fixed numbers: people often change their mind when they see something new. Here, one centimetre less is never noticed, and one too many always is. Questions and tries don't all take the same time, and all the minutes, weeks and years here are invented. How long a company has to keep its data can also be fixed by law, so ask somebody who knows. And some things can't be tried out first: then ask more people, or start very small.",
    pre: `LENGTH = 10
# goes in any case, at most, wish, minutes, does the bus come early?
CASES = ${JSON.stringify(CASES.slice(1).map(c => [c.lo, c.hi, c.w, c.t, c.early ? 1 : 0]))}

class Task:
    def __init__(self, low, high, wish, minutes, early=0):
        self.limits, self.wish, self.minutes, self.early = (low, high), wish, minutes, early
        self.low, self.high = 0, LENGTH        # what you know so far
        self.cut_off, self.cuts, self.moves = 0, 0, 0
        self.risk, self.result = False, ""
        self.happy = 0                         # the place they said yes to
    def answer(self, at):
        # the same for the clip and the scissors: one centimetre less than the wish isn't seen
        if at > self.wish: return "short"
        return "yes" if self.wish - at < 2 and at >= self.limits[0] else "long"
    def move(self):
        self.minutes -= 1
        self.moves += 1
    def ask_why(self):
        self.move()
        self.low = max(self.low, self.limits[0])
        self.high = min(self.high, self.limits[1])
    def fold(self, at):
        self.move()
        said = self.answer(at)
        if said == "long": self.low = max(self.low, at + 1)
        elif said == "short": self.high = min(self.high, at - 1)
        else: self.low = self.high = self.happy = max(self.happy, at)
    def cut(self, at):
        self.move()
        self.cuts += 1
        self.risk = self.risk or at > self.low                   # only guessed
        self.cut_off = at
        said = self.answer(at)
        if said == "long": self.low = max(self.low, at + 1)
        elif said == "short":
            self.result = "short"
            self.high = min(self.high, at - 1)
        else:
            self.result = "right"
            self.low = self.high = self.happy = at
    def bus(self):
        if not self.result: self.result = "better" if self.cut_off else "none"
    def report(self):
        return [self.cut_off, self.low, self.high, self.minutes, self.cuts, self.risk, self.result]

def watch(how, wish, minutes):
    t = Task(${CASES[0].lo}, ${CASES[0].hi}, wish, minutes)
    if how == "cut":
        t.cut(5)
        if not t.result: t.cut(7)
    elif how == "ask":
        while t.minutes: t.move()
    else:
        if minutes > 5: t.move()                 # "how many centimetres?"
        t.ask_why()
        if t.minutes > 3:                        # what's sure comes off at once
            t.cut(t.low)
        first = True
        while not t.result and t.minutes > 1 and t.high - t.low > 1:
            gap = t.high - t.low
            t.fold(t.low + ((gap + 1) // 2 if first else gap // 2))
            first = False
        if not t.result: t.cut(t.low)            # only what's sure
    t.bus()
    return t`,
    py: ({ how, want, time }, acts) => `done, t, place, n = [], watch(${JSON.stringify(how)}, ${want}, ${time}), 0, 1
for k in ${JSON.stringify(["again", ...acts])}:
    if k == "again":
        done.append(t.report())
        n += 1
        low, high, wish, minutes, early = CASES[(n - 2) % 3]
        if n > 4: wish = low + (2 * n + 1) % (high - low + 1)
        t, place = Task(low, high, wish, minutes, early), 0
    elif t.result: continue
    elif k[0] == "p":
        if int(k[1:]) > t.cut_off: place = int(k[1:])
    elif k == "why" or place:
        if k == "why": t.ask_why()
        elif k == "fold": t.fold(place)
        else:
            t.cut(place)
            place = 0
        if not t.result and t.early and t.moves == 1 and t.minutes > 1: t.minutes = 1
        if not t.minutes: t.bus()
RESULT = done + [t.report()]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [...s.done, result(s)]; },
  });
})();
}
// ==== behav.amazon ====
// The story matrix: whoever uses the best costume (or story) first stands there with nothing on the day that only this one fitted. The gap opens on Monday, and it shows on Friday.
(() => {
  // costumes and, for the interview, stories. A story and its costume fit the same rows
  const BOX = {
    owl: { e: "owl", L: "A", c: "Monday crash", pic: "bug" }, lion: { e: "lion", L: "B", c: "report", pic: "chart" }, bee: { e: "bee", L: "C", c: "broken button", pic: "cart" }, tree: { e: "tree", L: "D", c: "help page", pic: "browser" }, cook: { e: "cook", L: "E", c: "wrong folder", pic: "folder" },
    moon: { e: "moon", L: "F", c: "slow search", pic: "magnifier" }, fox: { e: "fox", L: "F", c: "office move", pic: "box" }, doctor: { e: "doctor", L: "F", c: "worried colleague", pic: "handshake" }, snow: { e: "snowflake", short: "snow", L: "F", c: "bad plan", pic: "megaphone" }, plane: { e: "plane", L: "F", c: "offline demo", pic: "wifi" },
  };
  const FIVE = ["owl", "lion", "bee", "tree", "cook"], DAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], NTH = ["first", "second", "third", "fourth", "last"], WORDS = ["no", "one", "two", "three", "four", "five", "six"];
  // each row: a theme, a value, the interviewer's question, and what fits: [why the costume fits, the sentence in the story that proves the value]
  const QUICK = ["I didn't know the cause yet. So I switched off the part that we could do without.", "I put the old version back, without waiting for a meeting."], CAUSE = { owl: ["owls are awake at night", "I wrote down every minute before the crash. Two programs were emptying the same table."], moon: ["it shines at night", "I measured every step, and one line of code took four seconds."] };
  const HONEST = "I had deleted the wrong folder, and I said so before anybody noticed.", LATE = "The numbers came three days late", FIXED = "Two hours before the sale, nobody could pay. I fixed it, and the sale started on time.";
  const AMAZON = [
    { e: "Flying", c: "Bias for Action", q: "When did you have to decide quickly?", f: { owl: ["owls fly", QUICK[0]], bee: ["bees fly", QUICK[1]], plane: ["planes fly", "The internet was down, so I showed it on my phone."] } },
    { e: "Jobs", c: "Earn Trust", q: "How did you win somebody's trust?", f: { cook: ["cooking is a job", HONEST], doctor: ["that's a job too", "I asked what worried him, and then I changed it."] } },
    { e: "Animals", c: "Deliver Results", q: "When did you get something done in spite of problems?", f: { owl: ["an owl is an animal", "It took me two days, but it hasn't crashed since."], lion: ["a lion is an animal", LATE + ", and I still had the report ready on Friday."], bee: ["a bee is an animal", FIXED], fox: ["a fox is an animal", "The van came a day late, but on Monday everybody could work."] } },
    { e: "Forest", c: "Ownership", q: "When did you do something that wasn't your job?", f: { owl: ["owls live in the forest", "Nobody had asked me, but every Monday our customers had to wait."], tree: ["a forest is made of trees", "Nobody looked after the page, so I took it over."], fox: ["foxes live in the forest", "Nobody felt responsible for the move, so I made a plan."] } },
    { e: "Night", c: "Dive Deep", q: "When was it hard to find the cause?", f: CAUSE },
  ];
  const WEEKS = [
    { rows: AMAZON, days: [0, 1, 2, 3, 4], extra: ["moon", "fox", "doctor"] },
    { own: true, days: [0, 1, 2, 3, 4], extra: [], end: ["In the first week, you had to save the owl. Here it was the tree. Every new list needs a new look at the dots.", "On the first day, you had to save story A. Here it was story D. Every new list of values needs a new look at the dots."], rows: [
      { e: "Wings", c: "Is fast", q: "When did you have to be really quick?", f: { owl: ["owls have wings", QUICK[0]], bee: ["bees have wings", QUICK[1]] } },
      { e: "Kitchen", c: "Is honest", q: "When did you make a mistake?", f: { cook: ["a cook works in a kitchen", HONEST] } },
      { e: "Spring", c: "Customers first", q: "When did you help a customer?", f: { bee: ["bees fly out again in spring", "Nobody could pay, so I did that first, before everything else."], tree: ["trees blossom in spring", "People kept asking the same three things, so I wrote the answers down."] } },
      { e: "Big teeth", c: "Team player", q: "When did your team need you?", f: { lion: ["lions have big teeth", "One of us was ill, so I took over half of her work."] } },
      { e: "Green", c: "Explains well", q: "What have you explained to beginners?", f: { tree: ["its leaves are green", "I let a beginner read it first. Now hardly anybody has to ask."] } }] },
    { own: true, days: [0, 1, 2, 3, 4], extra: ["moon", "snow", "fox"], end: ["You found the gap on Sunday, when there was still time to fill it.", "You found the gap before the interviews, when there was still time to fill it."], rows: [
      { e: "Honey", c: "Stays calm", q: "When did everything go wrong at once?", f: { bee: ["bees make honey", "Everybody was shouting. I looked for the last version that worked."], cook: ["cooks use honey", "First I stopped everything. Then I looked for a copy."] } },
      { e: "Yellow", c: "Is on time", q: "When was the time really short?", f: { lion: ["lions are yellow", "I had promised it for Friday, and on Friday it was there."], bee: ["bees are yellow and black", FIXED] } },
      { e: "Hunters", c: "Never gives up", q: "When did you nearly give up?", f: { owl: ["owls hunt mice", "On the first evening, I had found nothing. On the second, I had it."], lion: ["lions hunt", LATE + ". I finished the report anyway."], fox: ["foxes hunt mice", "At the third try, all the desks fitted in."] } },
      { e: "Night", c: "Finds causes", q: "When was it hard to find the cause?", f: CAUSE },
      { e: "Winter", c: "Says no", q: "When were you against a plan?", f: { snow: ["it snows in winter", "I said why I was against it. Then I helped anyway."] } }] },
    { rows: AMAZON.slice(0, 4), twice: true, days: [1, 2, 1, 0, 3], extra: ["fox", "plane", "doctor"], end: ["With the doctor, you had at least two for each theme. So it didn't matter which one came twice.", "With story F, you had at least two for each value. So it didn't matter which one came twice."] },
  ];
  const Up = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const rows = s => WEEKS[s.w].rows, fits = (s, id, r) => id in rows(s)[r].f, free = s => s.box.filter(id => !(id in s.used)), left = (s, r) => free(s).filter(id => fits(s, id, r)), rest = s => s.days.slice(s.d);
  // how many of these days must stay empty at the least, and why: the smallest group that needs more costumes than fit it. No part of the group has that problem alone, and "by" would have helped
  const MASKS = [...Array(32).keys()].slice(1).sort((a, b) => [...a.toString(2)].filter(x => +x).length - [...b.toString(2)].filter(x => +x).length || a - b);
  function tight(s, days, box, by) {
    let lack = 0, R = null, N = null; const small = [];
    for (const m of MASKS) {
      if (m >> days.length) continue; const g = days.filter((_, i) => m >> i & 1), u = box.filter(id => g.some(r => fits(s, id, r))), gap = g.length - u.length; lack = Math.max(lack, gap);
      if (gap > 0 && !small.some(k => (k & m) === k)) { small.push(m); if (!R && (!by || g.some(r => fits(s, by, r)))) { R = g; N = u; } }
    }
    return { lack, R, N };
  }
  const missed = s => s.log.filter(x => !x.ok).length, worst = s => missed(s) + tight(s, rest(s), free(s)).lack;
  // best: what fits the most themes. save: what you'd miss least, so never the only one for a later theme, and else the one that fits the fewest of them
  const lost = (s, id, later) => later.filter(r => !free(s).some(x => x !== id && fits(s, x, r)));
  function choose(s, how) {
    const can = left(s, s.days[s.d]), later = s.days.slice(s.d + 1), top = f => can.reduce((a, b) => f(b) > f(a) ? b : a, can[0]);
    return !can.length ? "" : how === "best" ? top(id => rows(s).filter(r => id in r.f).length) : top(id => -10 * lost(s, id, later).length - later.filter(r => fits(s, id, r)).length);
  }
  const week = (n, w, box, days) => ({ n, w, box, days, d: 0, used: {}, log: [], warned: [], gap: null, prep: false, cause: null, over: false });
  // wear a costume (or none) on the day that it is. When that opens a gap, the first such moment is kept, and what can't be filled any more is returned
  function wear(s, id) {
    const was = worst(s), d = s.d, r = s.days[d], ok = !!id && fits(s, id, r), could = left(s, r);
    if (id) s.used[id] = [d, r, ok]; s.log.push({ r, id, ok }); s.d++; if (s.d === s.days.length) s.over = true;
    const L = rest(s), F = free(s), t = id && tight(s, L, F).lack > tight(s, L, [...F, id]).lack ? tight(s, L, F, id) : null;
    if (worst(s) <= was) return null; if (!s.cause) s.cause = ok ? { d, id, R: t.R, N: t.N } : { d, id, could }; return t;
  }
  const result = s => [s.log.map(x => x.id), s.log.map(x => +x.ok), worst(s), s.over];
  // how many of the 120 possible weeks go well with this rule
  const COUNT = {}, orders = L => L.length < 2 ? [L] : L.flatMap((x, i) => orders([...L.slice(0, i), ...L.slice(i + 1)]).map(p => [x, ...p]));
  const count120 = (how, extra) => COUNT[how + extra] = COUNT[how + extra] !== undefined ? COUNT[how + extra] : orders([0, 1, 2, 3, 4]).filter(days => { const s = week(1, 0, extra === "none" ? FIVE : [...FIVE, extra], days); while (!s.over) wear(s, choose(s, how)); return !missed(s); }).length;

  // ----- words -----
  const the = id => `the ${BOX[id].e}`, story = id => `story ${BOX[id].L}`, nmE = (s, r) => `"${rows(s)[r].e}"`, nmC = (s, r) => WEEKS[s.w].own ? `"${rows(s)[r].c}"` : rows(s)[r].c, proof = (s, id, r) => rows(s)[r].f[id], or = L => and(L).replace(" and ", " or ");
  const listE = L => and(L.map(the)), listC = L => and(L.map(id => BOX[id].L)), dayE = s => `${DAY[s.d]}'s theme is ${nmE(s, s.days[s.d])}.`, dayC = s => `The ${NTH[s.d]} one asks: "${rows(s)[s.days[s.d]].q}" It's about ${nmC(s, s.days[s.d])}.`, tells = (s, id, r) => `You tell ${BOX[id].L}, the ${BOX[id].c}: "${proof(s, id, r)[1]}"`;
  function jam(s, { R, N }, past) {   // why a group of days can't all be filled, in both views
    const same = R.length > 1 && R.every(r => r === R[0]), p = (a, b) => past ? b : a, T = (nm, things, one) => R.length === 1 ? `nothing ${p("is", "was")} left for ${nm(s, R[0])}` : same ? `${nm(s, R[0])} ${p("comes", "came")} twice, and ${N.length ? `only ${one(N[0])} ${p("fits", "fitted")}` : `nothing ${p("fits", "fitted")}`}`
      : N.length === 1 && R.length === 2 ? `${and(R.map(r => nm(s, r)))} both ${p("need", "needed")} ${one(N[0])}` : `${and(R.map(r => nm(s, r)))} ${p("need", "needed")} ${WORDS[R.length]} ${things}, and only ${WORDS[N.length]} ${p("fit", "fitted")}: ${and(N.map(one))}`;
    return [T(nmE, "costumes", the), T(nmC, "stories", story)];
  }
  function end(s, add, last) {
    const m = missed(s), c = s.cause, k = s.log.length - m; s.show = -1; s.gap = null; let e, x;
    if (!m) { e = "Five days, and no empty one."; x = "Afterwards, the five compare their notes: five strong stories, and nobody heard one twice."; }
    else {
      const j = c.R ? jam(s, c, true) : null, at = j ? s.log.findIndex((y, i) => !y.ok && i > c.d && c.R.includes(y.r)) : 0, no = j && !c.N.length && c.R.length === 1, one = m === 1; if (j) s.gap = [c.d, at];
      e = one ? "One empty day." : `${Up(WORDS[m])} empty days.`; x = `Afterwards, the five compare their notes: ${WORDS[k]} strong ${k === 1 ? "story" : "stories"}, and ${one ? "one empty sheet" : `${WORDS[m]} empty sheets`}.`;
      if (!j) { e += ` On ${DAY[c.d]}, ${or(c.could.map(the))} would have fitted.`; x += ` In the ${NTH[c.d]} talk, ${or(c.could.map(story))} would have fitted.`; }
      else if (c.d < 0) { const G = one ? "The gap" : "One of the gaps"; e += ` ${G} was there on Sunday already: ${no ? `nothing in your box fitted ${nmE(s, c.R[0])}` : j[0]}.`; x += ` ${G} was there before the first talk: ${no ? `none of your stories proved ${nmC(s, c.R[0])}` : j[1]}.`; }
      else { e += one ? ` The gap showed on ${DAY[at]}, but it opened on ${DAY[c.d]}, when` : ` The gap on ${DAY[at]} opened on ${DAY[c.d]} already, when`; x += one ? ` The gap showed in the ${NTH[at]} talk, but it opened in the ${NTH[c.d]} one, when` : ` The gap in the ${NTH[at]} talk opened in the ${NTH[c.d]} one already, when`; e += ` you went as ${the(c.id)}: after that, ${j[0]}.`; x += ` you told ${story(c.id)}: after that, ${j[1]}.`; }
    }
    add(null, s, e + (last ? " " + last[0] : ""), x + (last ? " " + last[1] : ""));
  }

  // ----- the demonstration -----
  function run({ how, extra, first }, add) {
    const box = extra === "none" ? FIVE : [...FIVE, extra], s = { ...week(1, 0, box, [0, 1, 2, 3, 4].map(i => (first + i) % 5)), done: [], look: 1, show: -1 }, n = WORDS[box.length], count = count120(how, extra);
    add(null, s, `Theme week at your school. Five themes are in a hat, and every morning one of them is drawn. You have ${n} costumes in your box, and nobody wants to see one twice.`, `Five interviewers, and each one asks about one value from Amazon's list. You don't know who asks about what. You have ${n} stories, and each one counts only once, because the five compare their notes afterwards.`);
    s.look = 2;
    add(null, s, "A dot means: this costume fits. The owl is your best one: it flies, it's an animal, it lives in the forest, and it's awake at night. On the right you see how many costumes are left for each theme.", "A dot means: there's a sentence in this story that proves the value. A is your best one, because it proves four of the five. On the right you see how many stories are left for each value.");
    s.look = 0; let which = false, quiet = false, alt = "", wrong = "", saves = 0, kept = "";
    while (!s.over) {
      const r = s.days[s.d], d = s.d, can = left(s, r), id = choose(s, how), later = s.days.slice(d + 1), before = s.cause, o = free(s); let q = null, e = dayE(s) + " ", x = dayC(s) + " ";
      const other = can.find(y => y !== id && lost(s, y, later).length) || can.find(y => y !== id), gone = other ? lost(s, other, later) : [];
      if (how === "save" && gone.length && !which) {   // offered: the right one, and those that open a gap. Another one that does no harm would be right as well
        which = true; const without = y => o.filter(z => z !== y), V = can.filter(y => y === id || tight(s, later, without(y)).lack > tight(s, later, o).lack), also = V.filter(y => y !== id && y !== other).map(y => [y, jam(s, tight(s, later, without(y), y))]);
        q = { q: { e: `${dayE(s)} Which costume do you take?`, c: `The ${NTH[d]} one asks about ${nmC(s, r)}. Which story do you tell?` }, opts: V.map(y => ({ e: Up(the(y)), c: `${Up(story(y))}, the ${BOX[y].c}` })), a: V.indexOf(id),
          why: { e: `If you take ${the(other)}, nothing is left for ${nmE(s, gone[0])}.${also.map(([y, j]) => ` If you take ${the(y)}, ${j[0]}.`).join("")} You won't miss ${the(id)} so much.`, c: `If you tell ${story(other)}, nothing is left for ${nmC(s, gone[0])}.${also.map(([y, j]) => ` If you tell ${story(y)}, ${j[1]}.`).join("")} You won't miss ${story(id)} so much.` } }; }
      if (how === "best" && before && !which && later.length) { which = true; const g = before.R[0], opts = [r, ...later].filter(y => y !== g).slice(0, 2).concat(g).sort((a, b) => a - b);
        q = { q: { e: `It's only ${DAY[d - 1]}, and one day is lost already. Which one? Look at the numbers on the right.`, c: `The ${NTH[d - 1]} talk is over, and one value is lost already. Which one? Look at the numbers on the right.` }, opts: opts.map(y => ({ e: rows(s)[y].e, c: rows(s)[y].c })), a: opts.indexOf(g), why: { e: `Only the owl fits ${nmE(s, g)}, and everybody has seen it now. Nobody notices that today. You'll notice it when ${nmE(s, g)} is drawn.`, c: `Only story A proves ${nmC(s, g)}, and you've told it now. Nobody notices that yet. You'll notice it when somebody asks.` } }; }
      if (!id) q = { q: { e: `${dayE(s)} Nothing that's left fits. What do you do?`, c: `They ask about ${nmC(s, r)}, and nothing that's left proves it. What do you do?` }, opts: [{ e: "Go in normal clothes, and say why", c: "Say so honestly, and say what you'd do" }, { e: `Go as ${the(o[0])}, with a sign: "${rows(s)[r].e}"`, c: `Tell ${BOX[o[0]].L}, and say that it shows ${rows(s)[r].c}` }, { e: "Go as the owl again", c: "Tell A again: this one hasn't heard it" }], a: 0,
        why: { e: `A sign doesn't make ${the(o[0])} fit, and everybody has seen the owl. An empty day is a pity, but at least nobody has to pretend.`, c: "They write down what they hear, not what you call it. And this one hasn't heard A, but the five compare their notes, so it doesn't count twice. Being honest costs you one value, but not their trust." } };
      if (before === null && how === "best") { const a = choose(s, "save"); if (id && lost(s, id, later).length && a !== id) { alt = a; wrong = can.find(y => y !== a && y !== id && tight(s, later, o.filter(z => z !== y)).lack) || o.find(y => !can.includes(y)); } }
      wear(s, id); s.show = d;
      if (!id) { e += `${Up(listE(o))} ${o.length > 1 ? "are" : "is"} still there, but ${o.length > 2 ? "none of them fits" : o.length > 1 ? "neither of them fits" : "it doesn't fit"}. So you go in normal clothes: an empty day.`; x += `${listC(o)} ${o.length > 1 ? "are" : "is"} still there, but no sentence in ${o.length > 1 ? "them" : "it"} proves that. So you say honestly that you have no good example, and what you'd do.`; }
      else if (how === "save" && other && gone.length) {
        saves++; kept = other; const O = Up(the(other)), L = BOX[other].L, g = gone[0];
        e += saves === 1 ? `${O} would fit too, but then nothing is left for ${nmE(s, g)}. So you save it, and go as ${the(id)}.` : saves === 2 ? `${O} would fit again, but it's still the only one for ${nmE(s, g)}. So you go as ${the(id)}, because ${proof(s, id, r)[0]}.` : `Once more, ${the(other)} has to wait. You go as ${the(id)}, because ${proof(s, id, r)[0]}.`;
        x += (saves === 1 ? `${L} would fit too, but then nothing is left for ${nmC(s, g)}. So you save it. ` : saves === 2 ? `${L} would fit again, but it's still the only one for ${nmC(s, g)}. ` : `Once more, ${L} has to wait. `) + tells(s, id, r); }
      else if (how === "save" && kept && id === kept && can.length === 1) { e += `This is what you saved ${the(id)} for: ${proof(s, id, r)[0]}.`; x += `This is what you saved ${BOX[id].L} for: "${proof(s, id, r)[1]}"`; }
      else if (how === "save" && other) { const k = later.filter(y => fits(s, other, y)).length; e += k ? `${Up(the(other))} would fit too, but it also fits ${k === 1 ? "a theme that's still to come" : `${WORDS[k]} of the themes to come`}. So you go as ${the(id)}.` : `You go as ${the(id)}, because ${proof(s, id, r)[0]}.`; x += (k ? `${BOX[other].L} would fit too, but it also proves ${k === 1 ? "a value that's still to come" : `${WORDS[k]} of the values to come`}. ` : "") + tells(s, id, r); }
      else if (how === "best" && id === "owl" && d === 0) { e += "You want to start with your best one, so you go as the owl. Everybody claps."; x += `You want to start with your best story, so you tell A: "${proof(s, id, r)[1]}" She nods.`; }
      else if (how === "best" && id === "owl") { e += `You take your best one, the owl, because ${proof(s, id, r)[0]}. Everybody claps.`; x += `You tell your best story, A: "${proof(s, id, r)[1]}" She nods.`; }
      else { e += `You go as ${the(id)}, because ${proof(s, id, r)[0]}.`; x += tells(s, id, r); }
      if (how === "best" && id && before && missed(s) === 0 && !quiet) { quiet = true; e += " Nobody notices anything yet."; x += " Nobody notices anything yet."; }
      add(null, s, e, x, q);
      if (s.over && alt) { const c = s.cause, r0 = s.log[c.d].r, g = c.R[0], O = [alt, wrong].sort((a, b) => box.indexOf(a) - box.indexOf(b)); s.ask = { q: { e: `${Up(n)} costumes, five themes. What should you have done on ${DAY[c.d]}, when ${nmE(s, r0)} was drawn?`, c: `${Up(n)} stories, five values. What should you have told in the ${NTH[c.d]} talk, about ${nmC(s, r0)}?` }, opts: [...O.map(y => ({ e: `Go as ${the(y)}`, c: `${Up(story(y))}, the ${BOX[y].c}` })), { e: "Nothing: this box isn't enough", c: "Nothing: these stories aren't enough" }], a: O.indexOf(alt),
        why: { e: `${Up(the(alt))} fits ${nmE(s, r0)} too, and then the owl is still there for ${nmE(s, g)}. The box was fine, only the order was wrong.`, c: `${Up(story(alt))} proves ${nmC(s, r0)} too, and then A is still there for ${nmC(s, g)}. The stories were fine, only the order was wrong.` } }; }
    }
    const q = s.ask || null; delete s.ask;
    const T = how === "save" ? ["You always took the one that you'd miss least, and never the only one for another theme. Five themes can come in 120 different orders, and this works in all of them.", "You always told the one that you'd miss least, and never the only one for another value. Five values can come in 120 different orders, and this works in all of them."]
      : extra === "moon" ? [`Two costumes fit the night now, so nothing is lost when the owl is gone. Five themes can come in 120 different orders. "The best one first" works in ${count} of them now, instead of ${count120("best", "none")}.`, `Two stories prove Dive Deep now, so nothing is lost when A is gone. Five values can come in 120 different orders. "The best one first" works in ${count} of them now, instead of ${count120("best", "none")}.`]
        : [`But you were lucky. Five themes can come in 120 different orders, and "the best one first" works in only ${count} of them.`, `But you were lucky. Five values can come in 120 different orders, and "the best one first" works in only ${count} of them.`];
    end(s, (a, z, e, x) => add(a, z, e, x, q), missed(s) ? null : T);
    const R = [...result(s), count]; press(s, "again", add); return R;
  }

  // ----- the learner's own weeks -----
  function press(s, k, add) {
    const W = WEEKS[s.w];
    if (k === "again") {
      if (s.log.length) s.done.push(result(s)); const f = s.n === 1, n = s.n + 1, w = 1 + (n - 2) % 3, turn = Math.floor((n - 2) / 3), D = WEEKS[w].days; Object.assign(s, week(n, w, FIVE, D.map((_, i) => D[(i + turn) % 5]))); s.prep = !!WEEKS[w].extra.length;
      const lead = f ? "Now it's your turn. " : "";
      if (w === 1) return add(null, s, `${lead}Another week with new themes, but the same box. What fitted nearly everything may fit very little now, so look at the dots again. ${dayE(s)}`, `${lead}Another company with its own list of values, but the same five stories. What fitted nearly everything may fit very little now. ${dayC(s)}`);
      if (w === 2) return add(null, s, `${lead}Another week, and nothing in your box fits "Winter". It's still Sunday, so you can make one more costume. Which one?`, `${lead}Another company, and you have no story for "Says no". The interviews are next week, so you can still prepare one more story. Which one?`);
      return add(null, s, `${lead}This week has only four themes, so one of them comes twice. Nobody knows which one. It's still Sunday, and you can make one more costume. Which one?`, `${lead}Back to Amazon's list. Five interviewers, but only four values: two of them will ask about the same one. You can still prepare one more story. Which one?`);
    }
    if (s.over) return add(null, s, "This week is over. Go on to the next one.", "This interview day is over. Go on to the next one.");
    if (k[0] === "x") {
      const id = k.slice(1); if (!s.prep || !W.extra.includes(id)) return add(null, s, "The week has begun, so there's no time to make anything new.", "The day has begun, so there's no time to prepare anything new.");
      s.box = [...s.box, id]; s.prep = false; const t = tight(s, s.days, s.box), R = rows(s).map((_, r) => r).filter(r => fits(s, id, r)); const none = rows(s).findIndex((_, r) => !left(s, r).length); if (t.lack) s.cause = { d: -1, id: "", R: t.R, N: t.N };
      return add(null, s, `You make one more costume: ${the(id)}. It fits ${and(R.map(r => nmE(s, r)))}.${none >= 0 ? ` But for ${nmE(s, none)}, there's still nothing.` : ""} ${dayE(s)}`, `You prepare story F, the ${BOX[id].c}. It proves ${and(R.map(r => nmC(s, r)))}.${none >= 0 ? ` But for ${nmC(s, none)}, there's still nothing.` : ""} ${dayC(s)}`);
    }
    if (s.prep) return add(null, s, "First choose which costume you make for this week.", "First choose which story you prepare for this day.");
    const id = k === "skip" ? "" : k.slice(1), r = s.days[s.d], d = s.d; if (id && !s.box.includes(id)) return add(null, s, "That one isn't in your box this week.", "You haven't prepared that story for today."); if (id && id in s.used) return add(null, s, `Everybody has seen ${the(id)} already. Take another one.`, `${BOX[id].L} is in the notes already. Tell another one.`);
    const gap = wear(s, id), ok = s.log[d].ok; let e, x;
    if (!id) { e = `You go in normal clothes. That's an empty day, but no costume is used up.`; x = "You say honestly that you have no good example. This sheet stays empty, but no story is used up."; }
    else if (!ok) { e = `You go as ${the(id)}. "What has that got to do with ${nmE(s, r).replace(/"/g, "'")}?" they ask. The day counts as empty, and ${the(id)} is used up.`; x = `You tell ${BOX[id].L}. "What does that show about ${nmC(s, r).replace(/"/g, "'")}?" she asks. This sheet stays empty, and the story is used up.`; }
    else { e = `You go as ${the(id)}, because ${proof(s, id, r)[0]}.`; x = tells(s, id, r); }
    if (!s.over) {   // what this choice means for the days to come. As long as nobody knows which theme comes twice, only an empty row counts
      const past = s.days.slice(0, s.d), open = W.twice && past.every((r, i) => past.indexOf(r) === i), z = open ? rows(s).findIndex((_, i) => !left(s, i).length && !s.warned.includes(i)) : -1;
      if (z >= 0) { const again = past.includes(z); s.warned = [...s.warned, z]; const B = ok ? "But" : "And"; e += again ? ` ${B} if ${nmE(s, z)} comes again, nothing is left for it.` : ` ${B} now nothing is left for ${nmE(s, z)}.`; x += again ? ` ${B} if somebody asks about ${nmC(s, z)} again, nothing is left.` : ` ${B} now nothing is left for ${nmC(s, z)}.`; }
      else if (!open && gap) { const j = jam(s, gap), B = ok ? "But" : "And"; e += ` ${B} now ${j[0]}.`; x += ` ${B} now ${j[1]}.`; }
      e += ` ${dayE(s)}`; x += ` ${dayC(s)}`;
    }
    add(null, s, e, x); if (s.over) end(s, add, missed(s) ? null : W.end);
  }

  PLAY({
    id: "behav.amazon",
    name: { e: "Your best costume fits nearly every day. Wear it first?", c: "Your best story fits nearly every question. Tell it first?" },
    story: { e: "Theme week at school: every morning, the theme is drawn from a hat. You may wear each costume in your box only once.", c: "Five interviewers ask about five values. You don't know who asks what, and each of your stories counts only once." },
    second: ["Interview", "speak"],
    task: { e: "See if a day stays empty, and when that's decided. Then get through other weeks yourself.", c: "See if a value stays empty, and when that's decided. Then get through other interviews yourself." },
    press: { e: "On your turn: press the costume for the day. A dot in the framed row means that it fits.", c: "On your turn: press the story that you'll tell. A dot in the framed row means that it fits." },
    watch: { e: "The numbers on the right: how many costumes are left for each theme? When does one become 0?", c: "The numbers on the right: how many stories are left for each value? When does one become 0?" },
    got({ how, extra, first }) {
      if (how === "save") return { e: "You didn't ask which costume is the best. You asked which one you'd miss least, and never took the only one for another theme. With this box, that works in every order.", c: "You didn't ask which story is the best. You asked which one you'd miss least, and never told the only one for another value. With these stories, that works in every order." };
      if (first === 4) return extra === "moon" ? { e: "The night came first, so you didn't even need the moon. In most other weeks you do, because the owl is gone before the night comes.", c: "They asked about Dive Deep first, so you didn't even need the slow search. In most other orders you do, because A is gone before they ask." }
        : { e: "The night came first, before anybody had seen the owl. That was luck. In most other weeks, the owl is gone by then.", c: "They asked about Dive Deep first, before you had told story A. That was luck. In most other orders, A is gone by then." };
      if (extra === "moon") return { e: "The owl was gone early again, but this time it didn't matter: the moon fits the night too. That's why you want two costumes for each theme.", c: "Story A was gone early again, but this time it didn't matter: the slow search proves Dive Deep too. That's why you want two stories for each value." };
      return { e: `The owl fitted four of the five themes, so it was gone early. But only the owl fitted the night. ${extra === "none" ? "The box was fine: in another order, all five days would have worked." : "The sixth costume didn't help, because it doesn't fit the night."}`, c: `Story A proved four of the five values, so it was gone early. But only A proved Dive Deep. ${extra === "none" ? "The stories were fine: in another order, all five talks would have worked." : "The sixth story didn't help, because it doesn't prove Dive Deep."}` };
    },
    quiz: { q: { e: "In a quiz, you may skip one question. One of them will be about chemistry, and you know nothing about that. When do you skip?", c: "Story X proves Ownership and Earn Trust, story Y only Ownership. They ask about Ownership first. Which one do you tell?" },
      opts: [{ e: "When chemistry comes", c: "Y, and keep X for Earn Trust" }, { e: "At the first hard question", c: "X, because it proves more" }, { e: "At the very beginning, to be safe", c: "Both, to be on the safe side" }], a: 0,
      why: { e: "Every other question you can at least try. With chemistry you can't, and you may skip only once. So keep it until chemistry comes.", c: "For Earn Trust, there's only X. If you tell it now, you'll have nothing when they ask. And before the next interview, look for a second story for Earn Trust." } },
    start: { how: "best", extra: "none", first: 0 },
    inputs: [
      { k: "how", n: { e: "What you take", c: "What you tell" }, t: "pick", opts: [["best", { e: "The best one first", c: "The best one first" }], ["save", { e: "Save the only one", c: "Save the only one" }]] },
      { k: "extra", n: { e: "One more costume", c: "One more story" }, t: "pick", opts: [["none", { e: "None", c: "None" }], ["moon", { e: "Moon", c: "Slow search" }], ["fox", { e: "Fox", c: "Office move" }], ["doctor", { e: "Doctor", c: "Worried colleague" }]] },
      { k: "first", n: { e: "First theme", c: "First question" }, t: "range", min: 0, max: 4, fmt: (v, code) => AMAZON[v][code ? "c" : "e"] },
    ],
    restart: true,
    tries: [
      { n: { e: "Save the only one", c: "Save the only one" }, inp: { how: "save", extra: "none", first: 0 } },
      { n: { e: "One more: a fox", c: "One more: the office move" }, inp: { how: "best", extra: "fox", first: 0 } },
      { n: { e: "One more: a moon", c: "One more: the slow search" }, inp: { how: "best", extra: "moon", first: 0 } },
      { n: { e: "The night comes first", c: "Dive Deep comes first" }, inp: { how: "best", extra: "none", first: 4 } },
    ],
    random(r) { return { how: r() < .6 ? "best" : "save", extra: ["none", "moon", "fox", "doctor"][Math.floor(r() * 4)], first: Math.floor(r() * 5) }; },
    hint: { e: "Six costumes are more than five. Does it always help? Try each of the extra ones, and look at the numbers on the right.", c: "Six stories are more than five. Does it always help? Try each of the extra ones, and look at the numbers on the right." },
    run,
    acts: s => s.over ? [{ k: "again", n: { e: "Next week", c: "Next interview day" }, ic: "reset" }] : s.prep ? WEEKS[s.w].extra.map(id => ({ k: "x" + id, n: { e: `One more: the ${BOX[id].e}`, c: `Prepare "${BOX[id].c}"` }, ic: "plus" })) : [{ k: "skip", n: { e: "Go in normal clothes", c: "Say: I have no example" }, ic: "flag" }],
    act: (s, k, add) => press(s, k, add),
    tap: k => ({ act: k }),
    draw(s, { code: K }) {
      const T = (e, c) => K ? c : e, S = [], W = WEEKS[s.w], R = rows(s), H = 140 / R.length, X = i => 116 + i * 36, Y = i => 41 + H * (i + .5), low = 181, turn = s.n > 1 && !s.over && !s.prep, at = s.n === 1 ? s.show : s.over || s.prep ? -1 : s.d, now = at < 0 ? -1 : s.days[at], name = i => R[i][K ? "c" : "e"], box = (x, y, X, Y) => [[x, y], [X, y], [X, Y], [x, Y]];
      const past = s.days.slice(0, s.d), done = i => past.includes(i) && !(W.twice && past.every((r, j) => past.indexOf(r) === j)), good = i => s.log.every(l => l.r !== i || l.ok);
      const text = (k, x, y, v) => S.push({ s: "text", k, x, y, v }), small = (k, x, y, v) => S.push({ s: "circle", k, x, y: y + 9, r: 0, v }), area = (k, pts, more) => S.push({ s: "poly", k, pts, fill: "transparent", ...more }), tick = (k, x, y, ok) => S.push(ok ? { s: "poly", k, open: true, cls: "ok", pts: [[x - 6, y], [x - 2, y + 5], [x + 6, y - 6]] } : { s: "poly", k, open: true, cls: "bad", pts: [[x - 5, y - 5], [x + 5, y + 5], [x, y], [x - 5, y + 5], [x + 5, y - 5]] });
      if (s.look === 2) area("best", box(X(0) - 17, 0, X(0) + 17, low), { fill: "var(--acsoft);fill-opacity:1", line: "var(--ac)" });
      if (now >= 0) S.push({ s: "poly", k: "now", cls: "on", pts: box(1, Y(now) - H / 2, 345, Y(now) + H / 2), fill: "var(--acsoft);fill-opacity:1" });
      R.forEach((r, i) => { if (i && i !== now && i - 1 !== now) S.push({ s: "line", k: "l" + i, a: [2, 41 + H * i], b: [344, 41 + H * i], line: "var(--pbd)" }); text("r" + i, 51, Y(i), name(i)); });
      s.box.forEach((id, i) => { const b = BOX[id], u = s.used[id], x = X(i);
        S.push({ s: "pic", k: "p" + id, pic: T(id, b.pic), x, y: 14, r: T(28, 22) }); small("n" + id, x, 33, T(b.short || b.e, b.L));
        R.forEach((r, j) => { if (id in r.f && !u) S.push({ s: "circle", k: id + j, x, y: Y(j), r: 5.5, fill: "var(--ac);fill-opacity:1", line: "var(--ac)" }); });
        if (u) { area("u" + id, box(x - 17, 0, x + 17, 39), { fill: "var(--soft);fill-opacity:.72", line: "transparent" }); tick("t" + id, x, Y(u[1]), u[2]); } });
      if (s.prep) { S.push({ s: "poly", k: "new", cls: "wait", pts: box(X(5) - 15, 1, X(5) + 15, 29) }); text("?", X(5), 15, "?"); }
      small("left", 330, 33, "left"); R.forEach((r, i) => { const n = left(s, i).length; if (done(i)) return tick("c" + i, 330, Y(i), good(i)); text("c" + i, 330, Y(i), String(n)); if (!n) S.push({ s: "circle", k: "z" + i, x: 330, y: Y(i), r: 11, fill: "transparent", line: "var(--bad)" }); });
      s.days.forEach((_, i) => { const x = 1 + i * 69, l = s.log[i]; area("d" + i, box(x, 188, x + 67, 208), { cls: i === at ? "on" : s.gap && s.gap.includes(i) ? "bad" : "" }); small("n" + i, x + (l ? 25 : 33.5), 199, T(DAY[i].slice(0, 3), `Talk ${i + 1}`)); if (l) tick("k" + i, x + 53, 198, l.ok); });
      if (K) s.box.forEach((id, i) => small("s" + i, 58 + i % 3 * 115, i < 3 ? 221 : 236, `${BOX[id].L}: ${BOX[id].c}`));
      if (turn) s.box.forEach((id, i) => { if (id in s.used) return; const lbl = `${T(Up(the(id)), Up(story(id)))}: ${fits(s, id, now) ? "fits" : "doesn't fit"} ${name(now)}`; area("a" + id, box(X(i) - 16.5, 0, X(i) + 16.5, 39), { line: "var(--acline)", tap: "c" + id, lbl }); area("b" + id, box(X(i) - 16.5, Y(now) - H / 2 - 1, X(i) + 16.5, Y(now) + H / 2 + 1), { line: "var(--ac)", tap: "c" + id, lbl: lbl + ", in the table" }); });
      const h = K ? 243 : 210, w = worst(s), g = s.gap, cap = at >= 0 ? T(`${DAY[at]}: ${name(now)}`, `Talk ${at + 1}: ${name(now)}`) : s.prep ? T("Sunday: one more costume?", "Before the day: one more story?") : !s.over ? T("Your box and the themes", "Your stories and the values") : g ? g[0] < 0 ? T("The gap was there on Sunday", "The gap was there before the day") : T(`Opened on ${DAY[g[0]]}, showed on ${DAY[g[1]]}`, `Opened in talk ${g[0] + 1}, showed in talk ${g[1] + 1}`) : missed(s) ? T("The week is over", "The interviews are over") : T("Five days, no empty one", "Five talks, five strong stories");
      return [
        { t: "scene", k: "table", can: T("Press the costume for today", "Press the story for this question"), cap, alt: `${R.map((r, i) => `${name(i)}: ${left(s, i).length ? `${and(left(s, i).map(T(the, story)))} ${left(s, i).length > 1 ? "fit" : "fits"}` : "nothing left"}`).join(". ")}. ${s.log.map((l, i) => `${T(DAY[i], `Talk ${i + 1}`)}: ${l.id ? T(the, story)(l.id) : "nothing"}, ${l.ok ? "fitted" : "empty"}`).join(". ")}`, x: [0, 346], y: [0, h], h: h + 14, down: true, mw: 560, shapes: S },
        { t: "vars", k: "sure", more: true, items: [[T("Good days so far", "Strong stories so far"), s.log.length - missed(s), s.log.length && !missed(s) ? "ok" : ""], ...(W.twice && !s.over ? [] : [[T("Empty days, at best", "Values without a story, at best"), w, w ? "bad" : ""]])] },
        ...(s.n === 1 ? [{ t: "bars", k: "all", more: true, cap: T("In how many of the 120 orders is no day empty?", "In how many of the 120 orders is no value empty?"), max: 120, items: [["best", "The best one first"], ["save", "Save the only one"]].map(([h, n]) => ({ k: h, n, v: count120(h, s.box[5] || "none"), cls: "" })) }] : []),
      ];
    },
    goals: [
      { n: { e: "Get through your own first week without an empty day", c: "Get through your own first interview day with a story for each value" }, ok: x => x.s.n > 1 && x.s.w === 1 && x.s.over && !missed(x.s), by: { acts: ["cowl", "ccook", "cbee", "clion", "ctree"] } },
      { n: { e: "The week with \"Winter\": make the right costume, and leave no day empty", c: "The company with \"Says no\": prepare the right story, and leave no value empty" }, ok: x => x.s.w === 2 && x.s.over && !missed(x.s), by: { acts: ["cowl", "ccook", "cbee", "clion", "ctree", "again", "xsnow", "ccook", "cbee", "clion", "cowl", "csnow"] } },
      { n: { e: "A theme comes twice: get through that week too", c: "Two of them ask about the same value: get through that day too" }, ok: x => x.s.w === 3 && x.s.over && !missed(x.s), by: { acts: ["cowl", "ccook", "cbee", "clion", "ctree", "again", "xsnow", "ccook", "cbee", "clion", "cowl", "csnow", "again", "xdoctor", "ccook", "clion", "cdoctor", "cbee", "ctree"] } },
    ],
    think: ["Don't ask which one is your best. Ask which one you'd miss least later.", "Look at the smallest number first. Where only one is left, that one is reserved.", "Two rows with a 1 can need the same one. Then there's a gap already, although no number is 0.", "One more helps only where a number is small. So look for the small numbers while there's still time."],
    life: ["Four jobs for the party, and only Nora can drive. If she peels the potatoes, nobody can fetch the drinks.", "Your grandmother can only come on Saturday. So don't give Saturday to a friend who has time on any day.", "On the bus, leave the space by the door free. You can stand anywhere, but a wheelchair fits only there.", "In a card game, the joker fits everywhere. If you play it at once, you may miss it in the last round."],
    map: [["The list of themes", "The company's published list of values"], ["The hat in the morning", "You don't know who will ask about what"], ["A costume in the box", "A story that you've prepared"], ["A dot in the table", "A sentence in the story that proves the value"], ["The table with the dots", "The story matrix"], ["Everybody has seen the owl", "The interviewers compare their notes"], ["A lion with a sign that says \"Night\"", "A story that's forced onto a value"], ["One more costume on Sunday", "A second story for a value, found in time"]],
    limit: "In real interviews, each person usually asks about more than one value, and then about many details. You may tell a story twice if you show another side of it, but then they learn less about you. A story can also prove a value a little or very well, and here a dot is just a dot. Amazon's list has 16 principles, and only five of them are used here. The other companies, their values and all the stories are invented.",
    pre: `from itertools import combinations, permutations

FIVE = ${JSON.stringify(FIVE)}
# for each week: which costumes fit each theme, and the order of the days
WEEKS = [
${WEEKS.map(w => `    (${JSON.stringify(w.rows.map(r => Object.keys(r.f)))}, ${JSON.stringify(w.days)}),`).join("\n")}
]

def lack(days, box, fits):
    # some days share so few costumes that they must stay empty
    worst = 0
    for size in range(1, len(days) + 1):
        for group in combinations(days, size):
            useful = [c for c in box if any(c in fits[t] for t in group)]
            worst = max(worst, size - len(useful))
    return worst

def best_first(today, later, box, fits):
    can = [c for c in box if c in fits[today]]
    return max(can, key=lambda c: sum(c in row for row in fits), default="")

def save_the_only_one(today, later, box, fits):
    can = [c for c in box if c in fits[today]]
    def harm(c):
        rest = [x for x in box if x != c]
        lost = [t for t in later if not any(x in fits[t] for x in rest)]
        return len(lost), sum(c in fits[t] for t in later)
    return min(can, key=harm, default="")

RULES = {"best": best_first, "save": save_the_only_one}

def week(rule, days, box, fits):
    box, worn = list(box), []
    for i, today in enumerate(days):
        c = RULES[rule](today, days[i + 1:], box, fits)
        worn.append(c)
        if c: box.remove(c)
    return worn

def report(worn, days, box, fits):
    ok = [int(c in fits[t]) for c, t in zip(worn, days)]
    free = [c for c in box if c not in worn]
    return [worn, ok, ok.count(0) + lack(days[len(worn):], free, fits), len(worn) == len(days)]`,
    py: ({ how, extra, first }, acts) => `fits, days = WEEKS[0]
box = FIVE + ${extra === "none" ? "[]" : JSON.stringify([extra])}
days = days[${first}:] + days[:${first}]
worn = week(${JSON.stringify(how)}, days, box, fits)
count = sum("" not in week(${JSON.stringify(how)}, list(p), box, fits) for p in permutations(range(5)))
done, n = [], 1
for k in ${JSON.stringify(["again", ...acts])}:
    if k == "again":
        if worn: done.append(report(worn, days, box, fits))
        n += 1
        fits, days = WEEKS[1 + (n - 2) % 3]
        turn = (n - 2) // 3
        days, box, worn = days[turn:] + days[:turn], list(FIVE), []
        ready = n % 3 == 2
    elif len(worn) == 5: continue
    elif k[0] == "x":
        if not ready: box, ready = box + [k[1:]], True
    elif ready:
        c = "" if k == "skip" else k[1:]
        if not c or c in box and c not in worn: worn.append(c)
RESULT = [count, done + [report(worn, days, box, fits)]]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [R.result[4], [...s.done, result(s)]]; },
  });
})();
