// ==== career.resume ====
// A résumé line that only names the task leaves the reader's question open. What came of it answers it, but only if it stands where the reader still reads.
(() => {
  const T = (e, c) => ({ e, c }), v = (x, code) => typeof x === "string" ? x : code ? x.c : x.e;
  // what can be said about the umbrella (or about you): as a task, and as what came of it. The praise has no second form, it can only be left out
  const FACT = {
    praise: { d: T("A really good umbrella.", "Motivated team player.") },
    dry: { d: T("Responsible for 40 rainy days.", "Responsible for 40 web pages."), r: T("40 rainy days: nobody got wet.", "Made 40 pages load in 1 s, not in 5."), q: T("Do I stay dry?", "Makes it fast?"), about: T("the rain", "speed"), only: T("that it was out in it", "that you had 40 web pages") },
    wind: { d: T("Took part in two storms.", "Took part in the night duty."), r: T("Two storms: it held both times.", "Cut alarms from 9 a month to 1."), q: T("Strong in the wind?", "Keeps it running?"), about: T("the wind", "the nights"), only: T("that it was there", "that you were on duty") },
    room: { d: T("Also used by two people.", "Helped new colleagues."), r: T("Two people under it: both stay dry.", "Wrote the guide new people use."), q: T("Room for two?", "Helps new people?"), about: T("two people", "new people"), only: T("that they used it", "that you helped") },
  };
  const KEYS = Object.keys(FACT), WORD = ["no", "one", "two", "three"];
  // the other two: their lines, and which question each line answers
  const OTHERS = [
    [[T("12 rainy days: my hair stayed dry.", "Made a blog load in 2 s, not in 4."), "dry"], [T("With fish all over it.", "One year in a team of three."), null]],
    [[T("Very elegant.", "Creative and reliable."), null], [T("From Paris.", "Python, React, Docker, AWS, Kafka."), null]],
  ];
  const NAMES = [T("fish", "Ben"), T("flower", "Ina"), T("yours", "you")];
  const WHO = {
    nora: { needs: ["dry", "wind"], one: true, n: T("Nora", "The web shop"), low: T("Nora", "the web shop"), tag: T("Nora", "web shop"), pick: T("Nora, on a windy day", "A web shop") },
    omar: { needs: ["dry", "room"], n: T("Omar and his son", "The newspaper"), low: T("Omar and his son", "the newspaper"), tag: T("Omar and son", "newspaper"), pick: T("Omar with his little son", "A newspaper") },
    both: { needs: ["wind", "room"], n: T("The two friends", "The hospital"), low: T("the two friends", "the hospital"), tag: T("two friends", "hospital"), pick: T("Two friends in the wind", "A hospital") },
  };
  const out = (inp, k) => k === "praise" && inp.done.includes(k), mine = inp => inp.order.filter(k => !out(inp, k)), said = (inp, k) => FACT[k][inp.done.includes(k) && FACT[k].r ? "r" : "d"], shows = (inp, k) => !!FACT[k].r && inp.done.includes(k);
  // what a tag answers within the lines that are read
  const lineOf = (inp, i) => i < 2 ? OTHERS[i].map(([t, a], j) => ({ id: `x${i}${j}`, t, a })) : mine(inp).map(k => ({ id: k, k, t: said(inp, k), a: shows(inp, k) ? k : null }));
  const answers = (inp, i, read) => WHO[inp.who].needs.filter(n => lineOf(inp, i).slice(0, read).some(l => l.a === n));
  function choose(inp) { let best = 0, most = 0; const counts = [0, 1, 2].map(i => { const n = answers(inp, i, inp.lines).length; if (n > most) { best = i; most = n; } return n; }); return { taken: best, counts }; }
  const few = n => `${WORD[n]} ${n === 1 ? "line" : "lines"}`;

  PLAY({
    id: "career.resume",
    name: ({ who }) => T(`Your umbrella is the best. Will ${WHO[who].one ? "Nora" : "they"} notice?`, "You'd be the best for this job. Will they notice?"),
    story: ({ who, lines }) => T(`Rain! Three umbrellas can be borrowed, and each has a tag. One is yours. ${WHO[who].one ? "Nora has" : `${WHO[who].n.e} have`} time for ${few(lines)} of each tag.`, `Three people have applied for one job. ${WHO[who].n.c} reads ${few(lines)} of each résumé.`),
    second: ["Résumé", "note"],
    task: ({ who }) => T(`See which umbrella ${WHO[who].one ? "Nora takes" : "they take"}. Then change your own tag until it's yours.`, "See who gets invited. Then change your own résumé until it's you."),
    press: "Press a line to write it another way, or to leave the praise out. Press an arrow to move a line to the top.",
    watch: ({ who }) => T(`Which lines answer a question? And how far ${WHO[who].one ? "does Nora" : "do they"} read?`, "Which lines answer a question? And how far do they read?"),
    got(inp) {
      const R = choose(inp), W = WHO[inp.who], w = few(inp.lines), enough = `But now ${w} ${inp.lines === 1 ? "was" : "were"} enough to answer ${R.counts[2] === 2 ? "both questions" : "a question"}, and no other`;
      if (R.taken === 2) return T(`Your tag says what came of it, and it says so where ${W.one ? "Nora still reads" : "they still read"}. The umbrella was the same all along. ${enough} tag did that.`, `Your résumé says what came of your work, and it says so where they still read. You were the same all along. ${enough} résumé did that.`);
      if (KEYS.some(k => shows(inp, k))) return T(`A line that says what came of it is worth a lot. But ${W.one ? "Nora reads" : "they read"} only ${w}, and ${W.one ? "looks" : "look"} for ${W.one ? "her" : "their"} own questions. The answers to those have to be at the top.`, `A line that says what came of your work is worth a lot. But they read only ${w}, and look for their own questions. The answers to those have to be at the top.`);
      return T("Every word on your tag was true. But what it had to do isn't the same as how it went, and nobody had time to ask. So the better umbrella stayed in the stand.", "Every word on your résumé was true. But what you had to do isn't the same as how it went, and nobody had time to ask. So somebody else got the invitation.");
    },
    quiz({ who }) {
      const w = who === "omar";   // somebody whom they haven't just seen
      return {
        q: w ? T("All the lines on your tag say what came of it. Now somebody needs an umbrella for a walk by the stormy sea. What do you change?", "All the lines on your résumé say what came of it. Now you apply where computers must run at night. What do you change?") : T("All the lines on your tag say what came of it. Now a father with a child needs an umbrella. What do you change?", "All the lines on your résumé say what came of it. Now you apply where they need help with new people. What do you change?"),
        opts: ["Nothing: good lines are good for everybody", w ? T("The line about the storms goes to the top", "The line about the alarms goes to the top") : T("The line about two people goes to the top", "The line about new people goes to the top"), T("Everything: a new person needs a new tag", "Everything: a new job needs a new résumé")], a: 1,
        why: T("Somebody else asks something else, and reads no further than the others. There's nothing to invent, because the umbrella has done it all already. Only the order changes.", "They ask something else, and they don't read far either. There's nothing to invent, because you've done it all already. The order changes, and perhaps a word or two, so that they match the ad."),
      };
    },
    start: { who: "nora", lines: 2, order: ["praise", "dry", "room", "wind"], done: [] },
    inputs: [
      { k: "who", n: T("Who needs one", "Who reads"), t: "pick", opts: Object.keys(WHO).map(k => [k, WHO[k].pick]) },
      { k: "lines", n: T("Time for each tag", "Time for each résumé"), t: "range", min: 1, max: 3, step: 1, fmt: n => n + (n === 1 ? " line" : " lines") },
    ],
    tries: [
      { n: "Three good lines, but the praise on top", inp: { who: "nora", lines: 2, order: ["praise", "dry", "room", "wind"], done: ["dry", "room", "wind"] } },
      { n: T("What Nora needs, at the top", "What the web shop needs, at the top"), inp: { who: "nora", lines: 2, order: ["dry", "wind", "room", "praise"], done: ["dry", "wind", "room", "praise"] } },
      { n: T("The same tag, but Omar comes", "The same résumé, for a newspaper"), inp: { who: "omar", lines: 2, order: ["dry", "wind", "room", "praise"], done: ["dry", "wind", "room", "praise"] } },
    ],
    random(r) {
      const order = KEYS.slice(); for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      return { who: Object.keys(WHO)[Math.floor(r() * 3)], lines: [1, 2, 2, 2, 3][Math.floor(r() * 5)], order, done: KEYS.filter(() => r() < .55) };
    },
    keep: true,
    hint: T("Another person has other questions. Which two of your lines does this one need?", "Another company has other questions. Which two of your lines does this one need?"),
    run(inp, add) {
      const W = WHO[inp.who], one = W.one, she = one ? "she" : "they", She = one ? "She" : "They", her = one ? "her" : "their", V = (a, b) => one ? a : b, L = few(inp.lines), R = choose(inp), my = mine(inp), asks = n => W.needs.includes(n);
      const s = { i: null, read: 0, hand: null, open: 0, end: false };
      let asked = false;
      add(null, s, `Yours is the best of the three. But ${W.low.e} can't know that: all ${she} ${V("has", "have")} is the tags.`, `You'd be the best of the three. But ${W.low.c} can't know that: all they have is the three résumés.`);
      add(null, s, `${{ nora: "There's a strong wind, so Nora has two questions.", omar: "Omar has his little son with him, so they have two questions.", both: "Two friends want to share one, and it's windy. So they have two questions." }[inp.who]} The bus leaves in a minute: ${she} can read ${L} of each tag, no more.`,
        `The job ad says what they need: ${{ nora: "a fast website, and a shop that runs at night", omar: "a fast website, and somebody who helps new people", both: "computers that run at night, and somebody who helps new people" }[inp.who]}. They have a few seconds for each résumé, enough for ${L}.`);
      s.i = 0; s.open = 1; s.read = Math.min(2, inp.lines); s.hand = 0;
      add(null, s, `The small one with fish: somebody's hair stayed dry. ${asks("dry") ? `That answers one question, so ${she} ${V("takes", "take")} it in ${her} hand and ${V("reads", "read")} on.` : "That isn't what they asked. But it's the first one, so they take it in their hand and read on."}`,
        `Ben made a blog load twice as fast. ${asks("dry") ? "That answers one question, so for now he's in front." : `A good line, but ${W.low.c} didn't ask for that. For now he's in front, because his résumé came first.`}`);
      s.i = 1; s.open = 2;
      add(null, s, `The one with the flower is "very elegant"${inp.lines > 1 ? " and \"from Paris\"" : ""}. That's nice to know, but it answers no question. So ${she} ${V("keeps", "keep")} the one with fish.`,
        `Ina calls herself creative and reliable${inp.lines > 1 ? ", and names five tools. But what did she do with them?" : "."} That answers no question, so Ben stays in front.`);
      s.i = 2; let found = 0;
      my.slice(0, inp.lines).forEach((k, j) => {
        const r = shows(inp, k), hit = r && asks(k), now = t => j ? t : t[0] === '"' ? "Now yours. " + t : "Now yours: " + t[0].toLowerCase() + t.slice(1), end = hit ? ++found === 1 ? "and one question is answered." : "and the second question is answered, too." : "";
        const E = k === "praise" ? `"A really good umbrella": everybody writes that about their own. It answers no question, and it has cost you a line.`
          : k === "dry" ? r ? `40 days of rain, and nobody got wet. ${hit ? `So ${she} ${V("knows", "know")} how it went, ${end}` : "A good line, but they didn't ask that."}` : "It was out on 40 rainy days. But did anybody get wet? The line says what it had to do, and not how it went."
          : k === "wind" ? r ? `Two storms, and it held. ${hit ? `So ${she} ${V("knows", "know")} how it went, ${end}` : "A good line, but they didn't ask that."}` : "It was out in two storms. But did it hold, or did it fly away? The line doesn't say."
          : r ? `Two people under it, and nobody gets wet. ${hit ? `So they know how it goes, ${end}` : "A good line, but Nora is alone."}` : "Two people have used it. Together, or one after the other? The line doesn't say.";
        const C = k === "praise" ? `"Motivated team player": nearly everybody writes that. It answers no question, and it has cost you a line.`
          : k === "dry" ? r ? `From five seconds to one. ${hit ? `So they know how it went, ${end}` : `A good line, but ${W.low.c} didn't ask for that.`}` : "You looked after 40 web pages. But are they fast? The line says what you had to do, and not how it went."
          : k === "wind" ? r ? `From nine alarms a month to one. ${hit ? `So they know how it went, ${end}` : `A good line, but ${W.low.c} didn't ask for that.`}` : "You were on duty at night. But did everything run? The line doesn't say."
          : r ? `New people use your guide. ${hit ? `So they know that your help was of use, ${end}` : `A good line, but ${W.low.c} didn't ask for that.`}` : "You helped. With what, and was it of any use? The line doesn't say.";
        const ask = !r && k !== "praise" && !asked ? (asked = true, {
          dry: { q: T(`${j ? "The next" : "Your first"} line says: "Responsible for 40 rainy days." What ${V("does Nora", "do they")} know then?`, `${j ? "The next" : "Your first"} line says: "Responsible for 40 web pages." What do they know about you then?`), opts: [T("That nobody gets wet under it", "That your web pages are fast"), T("What it had to do, but not how it went", "What you had to do, but not how it went"), T("That it's old and worn out", "That you're better than Ben")], a: 1, why: T("40 sounds like a lot. But perhaps somebody got wet 40 times. The number counts the days, and not the dry heads.", "40 sounds like a lot. But somebody with 40 slow web pages could write the same line. The number counts the pages, and not what you did for them.") },
          wind: { q: T(`${j ? "The next" : "Your first"} line says: "Took part in two storms." What ${V("does Nora", "do they")} know then?`, `${j ? "The next" : "Your first"} line says: "Took part in the night duty." What do they know about you then?`), opts: [T("That it's strong in the wind", "That everything runs when you're there"), T("That it was there, but not if it held", "That you were there, but not if it helped"), T("That it's bigger than the others", "That you like to work at night")], a: 1, why: T("An umbrella that flew away in both storms took part in them, too.", "Somebody who slept through every alarm took part in it, too.") },
          room: { q: T(`${j ? "The next" : "Your first"} line says: "Also used by two people." What ${V("does Nora", "do they")} know then?`, `${j ? "The next" : "Your first"} line says: "Helped new colleagues." What do they know about you then?`), opts: [T("That two people stay dry under it", "That new people learn fast with you"), T("That somebody used it, but not how that went", "That you did something, but not what came of it"), T("That it's quite new", "That you were new there yourself")], a: 1, why: T("Perhaps two people had one dry shoulder each. The line says that they used it, and not if they stayed dry.", "Perhaps you showed somebody the coffee machine. The line says that you helped, and not how much it helped them.") },
        }[k]) : null;
        s.read = j + 1; add(null, s, now(E), now(C), ask);
      });
      const late = W.needs.find(n => shows(inp, n) && my.indexOf(n) >= inp.lines), lateAt = late ? my.indexOf(late) + 1 : 0;
      if (my.length > inp.lines) add(null, s, `That's all ${she} ${V("has", "have")} time for. What stands further down on your tag, ${she} never ${V("sees", "see")}.`, "That's all the time they have for your résumé. What stands further down, they never see.",
        late ? { q: T(`On line ${lateAt} of your tag is an answer about ${FACT[late].about.e}. Does it help you?`, `On line ${lateAt} of your résumé is an answer about ${FACT[late].about.c}. Does it help you?`), opts: [T("Yes, it's on the tag after all", "Yes, it's on the résumé after all"), T(`No, ${she} ${V("doesn't", "don't")} get that far`, "No, they don't get that far"), "Yes, if the line is short"], a: 1, why: T(`${She} ${V("stops", "stop")} after ${L}. What's below that is as good as not written, so the most important lines belong at the top.`, `They stop after ${L}. What's below that is as good as not written, so the most important lines belong at the top.`) } : null);
      // the choice, and what comes of it
      const n = R.counts[2], n0 = R.counts[0], win = R.taken === 2, miss = W.needs.find(x => !answers(inp, 2, inp.lines).includes(x)), num = ["No answer", "One answer", "Two answers"]; s.end = true; s.hand = R.taken;
      const wet = { nora: "On the way, the wind turns it inside out, and she gets wet.", omar: "It's so small that only the son stays dry.", both: "It's small, and the wind turns it inside out: both get wet." }[inp.who];
      const why = c => late ? ` Your answer about ${v(FACT[late].about, c)} was on line ${lateAt}, too far down.`
        : n ? ` About ${v(FACT[miss].about, c)}, your ${c ? "résumé" : "tag"} ${my.includes(miss) ? `only says ${v(FACT[miss].only, c)}` : "says nothing"}.`
        : c ? " What could your résumé say, so that they invite you?" : ` What could your tag say, so that ${she} ${V("takes", "take")} yours?`;
      const pickQ = { q: T(`Which umbrella ${V("does Nora", "do they")} take?`, "Who gets the invitation?"), opts: [T("The one with fish", "Ben"), T("The one with the flower", "Ina"), T("Yours", "You")], a: R.taken,
        why: win ? T(`Your tag answers ${n === 2 ? "both questions" : "one question"}, and no other tag answers as many.`, `Your résumé answers ${n === 2 ? "both questions" : "one question"}, and no other résumé answers as many.`)
          : n < n0 ? T(`It's the only tag that answered a question. Yours may be better, but ${she} can't see that.`, "His is the only résumé that answered a question. You may be better, but they can't see that.")
          : n ? T(`Your tag and the one with fish answer one question each. ${She} already ${V("has", "have")} the one with fish in ${her} hand, so there's no reason to swap.`, "You and Ben answer one question each. He was in front already, so there's no reason to change that.")
          : T("No tag answered anything. So they keep the one that they already have in their hand.", "No résumé answered anything. So the one who was in front stays there.") };
      add(null, s,
        win ? `${num[n]} on your tag, and ${n0 ? "one on the tag with fish" : "none on the others"}. So ${she} ${V("puts", "put")} the other one back and ${V("takes", "take")} yours. ${{ nora: "The wind blows hard, and she stays dry.", omar: "It's big enough, and both stay dry.", both: "It holds in the wind, and both stay dry." }[inp.who]}`
          : `${num[n]} on your tag, and ${n0 ? "one" : "none"} on the tag with fish, so ${she} ${V("keeps", "keep")} ${n === n0 ? `the one in ${her} hand` : "that one"}. ${wet}${why(false)}`,
        win ? `${num[n]} on your résumé, and ${n0 ? "one on Ben's" : "none on the others"}. So they invite you, and they already have a question for you: how did you do that?`
          : `${num[n]} on your résumé, and ${n0 ? "one" : "none"} on Ben's${n === n0 ? ", who was in front already" : ""}. So they invite him.${why(true)}`, pickQ);
      return R;
    },
    draw(s, { inp, code }) {
      const W = WHO[inp.who], who = inp.who, round = (x, y, w, h, r) => [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]].flatMap(([a, b, d]) => [0, 18, 36, 54, 72, 90].map(i => [a + r * Math.cos((d + i) * Math.PI / 180), b + r * Math.sin((d + i) * Math.PI / 180)]));
      const text = (k, x, y, t, cls) => ({ s: "text", k, x, y, v: t, cls: cls || "" }), tick = (k, x, y) => ({ s: "poly", k, open: true, pts: [[x - 5, y], [x - 1.5, y + 4], [x + 5.5, y - 5]], cls: "ok" }), pic = (k, p, x, y, r) => ({ s: "pic", k, pic: p, x, y, r });
      const win = s.end && s.hand === 2, wet = s.end && !win && !code;
      // who needs one, and what they want to know. The umbrella that's taken in the end is over their heads: [x, y, size] of a small one and of yours
      const people = code ? [["boss", 36, 76, 54]] : { nora: [["woman", 42, 80, 54]], omar: [["man", 26, 80, 50], ["child", 68, 89, 34]], both: [["woman", 24, 84, 44], ["person", 68, 84, 44]] }[who];
      const over = code ? [[106, 80, 44], [106, 80, 44]] : { nora: [[43, 37, 42], [43, 28, 64]], omar: [[68, 55, 38], [47, 25, 78]], both: [[46, 46, 44], [46, 34, 78]] }[who];
      const roof = over[1], rain = code ? [] : [0, 1, 2, 3, 4].flatMap(r => [0, 1, 2, 3, 4, 5].map(c => [6 + c * 19 + (r % 2) * 9, r * 22])).filter(([x, y]) => x < 116 && !(win && y > 18 && Math.abs(x - roof[0]) < roof[2] / 2 + 3)).map(([x, y]) => ({ s: "line", k: "r" + x + "-" + y, a: [x, y], b: [x - 4, y + 10], line: "var(--acline)" }));
      const drops = wet ? { nora: [[14, 62], [72, 66], [16, 92]], omar: [[8, 60], [44, 58], [10, 92]], both: [[8, 66], [84, 64], [46, 92]] }[who].map(([x, y], i) => pic("d" + i, "water", x, y, 15)) : [];
      const got = s.i === null ? [] : answers(inp, s.i, s.read), needs = W.needs.map(n => v(FACT[n].q, code)).map(t => who === "nora" || code ? t : t.replace("Do I", "Do we"));
      const pills = needs.flatMap((t, i) => { const y = 34 + 34 * i, ok = got.includes(W.needs[i]); return [{ s: "poly", k: "q" + i, pts: round(146, y, 182, 27, 13), cls: ok ? "ok" : "" }, { s: "circle", k: "o" + i, x: 163, y: y + 13.5, r: 7, cls: ok ? "ok" : "" }, ...(ok ? [tick("t" + i, 163, y + 13.5)] : []), text("a" + i, 246, y + 13.5, t)]; });
      // the three tags. Those of the others are grey until they are read. The dashed line is where the time ends
      const TOP = [124, 183, 242], own = [...lineOf(inp, 2), ...(out(inp, "praise") ? [{ id: "praise", k: "praise", t: FACT.praise.d, gone: true }] : [])], cut = own.length > inp.lines && inp.lines < mine(inp).length, Y = j => TOP[2] + 21 + 34 * j + (cut && j >= inp.lines ? 17 : 0), H = [53, 53, Y(3) - TOP[2] + 21], end = TOP[2] + H[2];
      const tags = [0, 1, 2].flatMap(i => {
        const y0 = TOP[i], here = s.i === i, held = s.hand === i, mineIs = i === 2, big = mineIs && !code, p = code ? ["man", "woman", "person"][i] : "umbrella", at = !held ? [28, y0 + (big ? 24 : 20), big ? 42 : code ? 34 : 32] : s.end ? over[mineIs ? 1 : 0] : code ? over[0] : [96, 86, 30];
        const rows = mineIs ? own : lineOf(inp, i), shut = !mineIs && s.open <= i, w = mineIs ? 252 : 284, cx = 56 + 24 + (252 - 32) / 2;
        return [{ s: "poly", k: "card" + i, pts: round(0, y0, 346, H[i], 10), ...(here && !s.end ? { cls: "on", fill: "var(--card);fill-opacity:.35" } : { fill: "var(--card);fill-opacity:.35", line: "var(--inbd)" }) },
          text("n" + i, 28, y0 + (big ? 54 : 44), v(NAMES[i], code)),
          ...(shut ? [0, 1].map(j => ({ s: "poly", k: `z${i}${j}`, pts: round(64, y0 + 13 + 19 * j, [190, 130][j], 8, 4), fill: "var(--plane)", line: "var(--plane)" })) : rows.flatMap((l, j) => {
            const y = mineIs ? Y(j) : y0 + 14.5 + 24 * j, h = mineIs ? 30 : 21, read = !l.gone && (mineIs ? here : true) && j < (mineIs ? s.read : inp.lines), ok = read && W.needs.includes(l.a), now = read && here && mineIs && j === s.read - 1 && !s.end, t = v(l.t, code), top = mineIs && j > 0;
            return [{ s: "poly", k: "l" + l.id, pts: round(56, y - h / 2, w, h, 8), cls: l.gone ? "wait" : ok ? "ok" : now ? "on" : read ? "seen" : "", ...(mineIs ? { tap: "w" + l.k, lbl: l.gone ? `Put it back on: ${t}` : l.k === "praise" ? `Leave it out: ${t}` : `Write it another way: ${t}` } : {}) },
              ...(ok ? [tick("m" + l.id, 71, y)] : read && !l.a ? [text("m" + l.id, 71, y, "?")] : []), text("w" + l.id, cx, y, l.gone ? "left out: " + t : t, l.gone || !mineIs && !read ? "dim" : ""),
              ...(top ? [{ s: "poly", k: "b" + l.id, pts: round(311, y - 15, 30, 30, 8), tap: "u" + l.k, lbl: `${l.gone ? "Put it back on, at the top" : "Move to the top"}: ${t}` }, { s: "poly", k: "h" + l.id, open: true, pts: [[326, y + 7], [326, y - 7], [320.5, y - 1], [326, y - 7], [331.5, y - 1]] }] : [])];
          })), pic("u" + i, p, ...at), ...(code || mineIs ? [] : [pic("f" + i, ["fish", "flower"][i], at[0], at[1] - at[2] * .15, at[2] * .36)])];
      });
      const yc = Y(inp.lines) - 25.5, stop = cut ? [{ s: "line", k: "cut1", a: [58, yc], b: [118, yc], cls: "wait" }, text("cut", 186, yc, "reading stops here"), { s: "line", k: "cut2", a: [254, yc], b: [338, yc], cls: "wait" }] : [];
      const alt = `${v(W.n, code)}: ${needs.join(" ")} ${code ? "Your résumé" : "Your tag"}: ${own.map((l, j) => `${j + 1}. ${v(l.t, code)}`).join(" ")}`;
      return [{ t: "scene", k: "stand", can: "Press a line or an arrow", alt, x: [0, 346], y: [0, end + 3], h: Math.round(end + 17), down: true, mw: 490, shapes: [
        ...rain, ...(code ? [pic("side", { nora: "shop", omar: "paper", both: "hospital" }[who], 36, 26, 34)] : who === "omar" ? [] : [pic("side", "wind", 104, 18, 28)]), ...people.map(([p, x, y, r], i) => pic("p" + i, p, x, y, r)), text("who", code ? 36 : who === "nora" ? 42 : 47, 113, v(W.tag, code)), ...(code && s.hand !== null ? [text("st", 106, 46, s.end ? "invited" : "in front"), text("hn", 106, 113, v(NAMES[s.hand], true))] : []),
        text("asks", 237, 18, s.end ? `Does your ${code ? "résumé" : "tag"} answer this?` : code ? "The job ad asks:" : W.one ? "Nora wants to know:" : "They want to know:"), ...pills, ...tags, ...stop, ...drops] }];
    },
    tap(key, s, inp) {
      const k = key.slice(1); if (!KEYS.includes(k)) return null;
      if (key[0] === "u") { inp.order = [k, ...inp.order.filter(x => x !== k)]; if (k === "praise") inp.done = inp.done.filter(x => x !== k); } else inp.done = KEYS.filter(x => x === k ? !inp.done.includes(x) : inp.done.includes(x));
      return { inp };
    },
    goals: [
      { n: T("Nora has time for two lines. Make her take your umbrella", "The web shop reads two lines. Make them invite you"), ok: x => x.end && x.inp.who === "nora" && x.inp.lines === 2 && x.result.taken === 2, by: { inp: { who: "nora", lines: 2, order: ["dry", "wind", "praise", "room"], done: ["dry", "wind"] } } },
      { n: T("Leave \"A really good umbrella\" as the first line, and get it taken all the same", "Leave \"Motivated team player\" as the first line, and get invited all the same"), ok: x => x.end && mine(x.inp)[0] === "praise" && x.result.taken === 2, by: { inp: { who: "both", lines: 2, order: ["praise", "wind", "dry", "room"], done: ["wind"] } } },
      { n: T("Get it taken by somebody who has time for one line only", "Get invited by somebody who has time for one line only"), ok: x => x.end && x.inp.lines === 1 && x.result.taken === 2, by: { inp: { who: "both", lines: 1, order: ["wind", "dry", "praise", "room"], done: ["wind"] } } },
    ],
    think: ["Read each line and ask: <b>and, did it work?</b> If the line doesn't say, write down what was different afterwards.", "A number alone isn't a result. 40 rainy days say how much there was to do, and not how it went.", "Read the job ad as a list of questions. The lines that answer them go to the top, even if you like others better.", "Then say how you did it, in a few words. And write only what's true: that's the first thing they'll ask you about."],
    life: ["\"Goes to swimming lessons\" tells a teacher little before a trip to the lake. \"Swims 200 metres without a break\" says what matters at a lake.", "\"We've worked on your bike\" leaves you asking if you can ride it. \"The brakes work again, but the light doesn't yet\" tells you.", "Before you buy something, you skip the praise from the shop, and look for people who have used it for a year."],
    map: [["The tag on your umbrella", "Your résumé"], ["The other umbrellas in the stand", "The other people who apply"], ["Nora, who has time for two lines", "A recruiter with a few seconds for each résumé"], ["What Nora wants to know today", "What the job ad asks for"], ["\"Responsible for 40 rainy days\"", "A duty: what you had to do"], ["\"40 rainy days: nobody got wet\"", "A result: what came of it"], ["\"A really good umbrella\"", "Empty praise, such as \"motivated team player\""], ["Moving a line to the top", "Tailoring: the same true lines in another order"]],
    limit: "Nobody counts answers. Real readers also look at where you worked and for how long, they read on when the first lines are good, and they often invite more than one person. The two lines and all the numbers are invented. The lines are short, so that they fit here: a real one also says how you did it, for example with which tools. And here everybody believes a tag. In an interview, somebody asks how you know.",
    pre: `NEEDS = {"nora": ["dry", "wind"], "omar": ["dry", "room"], "both": ["wind", "room"]}
FISH, FLOWER = ["dry: it worked", "a pattern"], ["praise", "a place"]
def answers(tag, needs, lines):
    return [n for n in needs if n + ": it worked" in tag[:lines]]
def choose(who, lines, order, done):
    mine = [k + (": it worked" if k in done else "") for k in order if not (k == "praise" and k in done)]
    best, most, counts = 0, 0, []
    for i, tag in enumerate([FISH, FLOWER, mine]):
        n = len(answers(tag, NEEDS[who], lines))
        counts.append(n)
        if n > most:
            best, most = i, n
    return {"taken": best, "counts": counts}`,
    py: ({ who, lines, order, done }) => `choose("${who}", ${lines}, ${JSON.stringify(order)}, ${JSON.stringify(done)})`,
  });
})();
// ==== career.learning ====
// Practice in blocks goes smoothly because you know what comes next, so you never practise choosing. Mixed practice goes worse, and pays on the day that counts.
(() => {
  const T = (e, c) => ({ e, c }), CORNERS = ["r", "m", "l"], SATURDAY = ["r", "l", "l", "m", "r", "m"];
  // a corner, and what gives it away: where Rafi starts his run, or a word in the problem
  const NEEDS = { r: "binary search", m: "BFS", l: "sliding window" }, WORD = { r: "sorted", m: "fewest", l: "longest" };
  const INTO = { r: "into the right corner", m: "into the middle", l: "into the left corner" }, FROM = { r: "on the left", m: "in the middle", l: "on the right" }, TO = { r: "to the right", m: "to the middle", l: "to the left" }, A = c => (c === "l" ? "a " : "") + NEEDS[c];
  const X = { l: 72, m: 173, r: 274 }, START = { r: 72, m: 173, l: 274 }, NUM = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], big = t => t[0].toUpperCase() + t.slice(1);
  // the program itself: every shot with what tells her where to jump, and what comes of it
  function season(shots) {
    const back = { r: 0, m: 0, l: 0 };
    const play = (list, practice) => { let last = null; return list.map(c => { const how = back[c] >= 2 ? "know" : last ? "last" : "none", jump = how === "know" ? c : last, hit = jump === c; if (!hit && practice) back[c]++; const x = { c, how, hit, last, jump: jump || (c === "l" ? "r" : "l"), n: back[c] }; last = c; return x; }); };
    const home = play(shots, true), known = CORNERS.filter(c => back[c] >= 2).length, day = play(SATURDAY, false), sum = L => L.filter(x => x.hit).length;
    return { home, day, back, known, a: sum(home), b: sum(day) };
  }
  // a longer training goes on with the next corner, a shorter one loses its last shots
  const fix = inp => { const s = inp.shots.slice(0, inp.n); while (s.length < inp.n) s.push(CORNERS[(CORNERS.indexOf(s[s.length - 1]) + 1) % 3]); inp.shots = s; return inp; };
  const code = `NEEDS = {"sorted": "binary search", "fewest": "BFS",
         "longest": "sliding window"}

def solve(problems, missed, practice):
    right, last = 0, None
    for word in problems:
        if missed[word] >= 2:
            guess = NEEDS[word]  # it has fooled me twice
        else:
            guess = last         # the same as last time?
        last = NEEDS[word]       # now I see the solution
        if guess == last:
            right += 1
        elif practice:
            missed[word] += 1    # what could I have seen?
    return right

def prepare(home, interview):
    missed = dict.fromkeys(NEEDS, 0)
    at_home = solve(home, missed, True)
    return at_home, solve(interview, missed, False)`;

  PLAY({
    id: "career.learning",
    name: T("Training goes so well. Why does Elin miss on Saturday?", "You solve so many at home. Why not in the interview?"),
    story: T("Rafi shoots, Elin is in goal. You're the coach: in training you choose the corners. On Saturday there's a test with six balls.", "You practise three kinds of problems at home, and you choose the order. Then comes the interview."),
    task: T("See how many balls Elin saves on Saturday. Then change the training until it's all six.", "See how many you solve in the interview. Then change the order at home until it's all six."),
    press: T("Press a training shot to send it into another corner. Plus and minus make the training longer or shorter.", "Press a problem at home to swap it for another kind. Plus and minus make the list longer or shorter."),
    watch: T("What tells Elin where to jump: the last ball, or how Rafi starts his run?", "What tells you the technique: the last problem, or the words in this one?"),
    got({ shots }) {
      const S = season(shots);
      if (S.b === 6) return T("The training full of misses was the good one. Each time another corner came, Elin had to look at Rafi. And that's what she needs on Saturday.", "The practice full of mistakes was the good one. Each time another kind came, you had to look for the word that gives it away. And that's what you need in the interview.");
      if (!S.known) return T("Training went well because the same corner came again and again. That feels like learning. But on Saturday she had to choose a corner, and she had never practised choosing.", "It went well at home because the same kind came again and again. That feels like learning. But in the interview you had to choose a technique, and you had never practised choosing.");
      return T("Elin is only sure where a start has fooled her twice. The same corner again looks good in training, but it teaches her nothing new.", "You're only sure where a word has fooled you twice. The same kind again looks good at home, but it teaches you nothing new.");
    },
    quiz: {
      q: T("You've learned three kinds of maths tasks. Twelve are left to practise, and there's a test on Friday. In which order do you do them?", "You've learned four techniques. Twelve problems are left to practise, and there's an interview on Friday. In which order do you do them?"),
      opts: ["Kind by kind, so that you learn each one properly", "Mixed, so that you have to see each time what it is", "Only the kind that you're good at"], a: 1,
      why: T("In the test nobody tells you which kind it is. Done kind by kind, you know it before you've read the task, so you never practise seeing it. Mixed goes worse at first, and that's all right.", "In the interview nobody tells you which technique it is. Done kind by kind, you know it before you've read the problem, so you never practise seeing it. Mixed goes worse at first, and that's all right."),
    },
    start: { n: 9, shots: ["r", "r", "r", "m", "m", "m", "l", "l", "l"] },
    inputs: [{ k: "n", n: T("Shots in training", "Problems at home"), t: "range", min: 6, max: 9, step: 1 }],
    fix,
    tries: [
      { n: T("Always another corner", "Always another kind"), inp: { n: 9, shots: ["r", "m", "l", "r", "m", "l", "r", "m", "l"] } },
      { n: T("Nine times the same corner", "Nine times the same kind"), inp: { n: 9, shots: ["r", "r", "r", "r", "r", "r", "r", "r", "r"] } },
      { n: T("Always two of the same", "Always two of the same"), inp: { n: 9, shots: ["r", "r", "m", "m", "l", "l", "r", "r", "m"] } },
    ],
    random(r) { const n = 6 + Math.floor(r() * 4), shots = [CORNERS[Math.floor(r() * 3)]]; while (shots.length < n) { const last = shots[shots.length - 1]; shots.push(r() < .4 ? last : CORNERS.filter(c => c !== last)[Math.floor(r() * 2)]); } return { n, shots }; },
    hint: T("Which training makes her think back to how Rafi started, and which one doesn't?", "Which practice makes you look back at the words, and which one doesn't?"),
    code,
    run({ shots }, add) {
      const S = season(shots), n = shots.length, seen = c => shots.filter(x => x === c).length;   // with six shots or more, somebody who knows no start has saved at least half
      const LAST = "<code>last</code>", SAME = "<code>guess = last</code>", MISSED = w => `<code>missed["${w}"]</code>`, KNOW = w => `<code>guess = NEEDS["${w}"]</code>`;
      const s = { phase: 0, now: [], ball: null, jump: null, how: null, home: [], day: [], back: { r: 0, m: 0, l: 0 } };
      const lines = (x, practice) => [6, 7, x.how === "know" ? 8 : 10, 11, 12, ...(x.hit ? [13] : practice ? [14, 15] : [14])];
      add([19, 20, 5], s, "Nobody has noticed it yet, but Rafi gives himself away. When he starts his run on the left, the ball goes into the right corner, and the other way round.",
        `Each problem has a word that gives the technique away: "sorted", for example, needs binary search. You haven't noticed that yet, so <code>missed</code> is 0 for all three words.`);
      // neighbours that tell the same story go into one step
      const groups = (L, same) => L.reduce((G, x, i) => { const g = G[G.length - 1]; if (g && same(g[g.length - 1], x, i)) g.push(x); else G.push([Object.assign({ i }, x)]); return G; }, []);
      const show = (g, list, phase) => { const x = g[g.length - 1]; s.phase = phase; s.ball = x.c; s.jump = x.jump; s.how = x.how; s.now = g.map((_, k) => g[0].i + k); for (const y of g) { list.push(y.hit); if (phase === 1) s.back[y.c] = y.n; } };
      const firstKnown = S.home.findIndex(x => x.how === "know");   // that one is told by itself
      let easy = false, asked = false, knew = false;
      const whereTo = (x, why) => ({ q: T(`Now Rafi starts ${FROM[x.c]}. Where does Elin jump?`, `Now <code>word</code> is "${WORD[x.c]}". What does <code>guess</code> become?`), opts: [T(`${big(TO[x.last])}, where the last ball went`, `"${NEEDS[x.last]}", as last time`), T(`${big(TO[x.c])}, because she sees how he starts`, `"${NEEDS[x.c]}", because of the word`), T("Nowhere: she waits for the ball", "None, because the word is new")], a: 0, why });
      for (const g of groups(S.home, (a, b, i) => a.hit && b.hit && a.how === b.how && i - 1 !== firstKnown)) {
        const x = g[0], k = g.length, w = WORD[x.c]; let e, c, ask = null;
        if (x.how === "none") {
          e = `Rafi starts ${FROM[x.c]} and shoots ${INTO[x.c]}. Elin can only guess, and jumps the wrong way. Then she thinks back: does his start mean something?`;
          c = `The first one says "${w}" and needs ${A(x.c)}. But ${LAST} is still <code>None</code>, so <code>guess</code> is <code>None</code> too: wrong. Looking back, you ask what "${w}" tells you, and ${MISSED(w)} is 1.`;
        } else if (x.how === "last" && x.hit) {
          e = `${k === 1 ? "The same corner again" : `The same corner, ${NUM[k]} more times`}. Elin jumps where the last ball went, and saves ${k === 1 ? "it" : k === 2 ? "both" : `all ${NUM[k]}`}. ${easy ? "Once more she doesn't have to look at Rafi." : "That's easy: she doesn't have to look at Rafi at all."}`;
          c = `${k === 1 ? "The same kind again" : `The same kind, ${NUM[k]} more times`}, so ${SAME} is right. ${easy ? "Once more you don't have to look at the words." : "That's easy: you don't have to look at the words at all."}`; easy = true;
        } else if (x.how === "last") {
          e = x.n === 1 ? `Elin jumps ${TO[x.last]}, where the last ball went, but this one goes ${INTO[x.c]}. She thinks back: he started ${FROM[x.c]}. Does that mean something?` : `Again Elin jumps where the last ball went, but this one goes ${INTO[x.c]}. And he started ${FROM[x.c]}, as always when it goes there. Now she knows that start.`;
          c = x.n === 1 ? `${SAME} is "${NEEDS[x.last]}", but this one needs ${A(x.c)}. Looking back, you ask what the word "${w}" tells you, and ${MISSED(w)} is 1.` : `${SAME} is wrong again: this one needs ${A(x.c)}. And the word was "${w}", as always with this technique. ${MISSED(w)} is 2, so now you know it.`;
          if (!asked) { asked = true; ask = whereTo(x, easy ? T("The last ball was enough so far, so she jumps there again. She sees Rafi start, but she hasn't had a reason to think about it.", `${MISSED(w)} is still 0, so <code>guess</code> comes from ${LAST}. You read the word, but you haven't had a reason to think about it.`) : T("She doesn't know yet that his start means anything. So the last ball is all she has.", `${MISSED(w)} is still 0: you don't know yet that the word means anything. So ${LAST} is all you have.`)); }
        } else if (knew) {
          e = k > 1 ? `${big(NUM[k])} more starts that have fooled her twice. She looks at Rafi first, and saves ${k === 2 ? "both" : `all ${NUM[k]}`}.` : `He starts ${FROM[x.c]}. That has fooled her twice, so she knows it: saved.`;
          c = k > 1 ? `${big(NUM[k])} more words that have fooled you twice. <code>guess = NEEDS[word]</code> is right for ${k === 2 ? "both" : `all ${NUM[k]}`}.` : `${MISSED(w)} is 2, so ${KNOW(w)} is right.`;
        } else {
          knew = true; e = `He starts ${FROM[x.c]}, and that has fooled her twice. So now Rafi tells her where to jump, and not the last ball: saved.`; c = `${MISSED(w)} is 2. So now the word tells you the technique, and not ${LAST}: ${KNOW(w)} is right.`;
          ask = { q: T(`Rafi starts ${FROM[x.c]}. That has fooled Elin twice. What tells her where to jump now?`, `Now ${MISSED(w)} is 2. Where does <code>guess</code> come from?`), opts: [T("The last ball, as always", "From last, as always"), T("How he starts", "From NEEDS, by the word"), T("Nothing: she has to guess", "From nowhere: it's None")], a: 1, why: T("Twice she thought back and asked what she could have seen. Now she looks for it before he shoots.", "Twice you looked back and asked what you could have seen. Now you look for it before you start.") };
        }
        show(g, s.home, 1); add(g.flatMap(y => lines(y, true)), s, e, c, ask);
      }
      s.phase = 2; s.now = []; s.ball = s.jump = s.how = null;
      add([16], s, `${S.a || "None"} of ${n} saved in training${S.known === 3 ? ": that doesn't look good. But every start has fooled Elin twice, and each time she thought back." : S.known ? `. Elin knows ${NUM[S.known]} of Rafi's three starts by now, the ${S.known === 1 ? "one that has" : "ones that have"} fooled her twice.` : ", and everybody's pleased. But Elin hardly ever had to look at Rafi."} On Saturday the corners come mixed.`,
        `${S.a || "None"} of ${n} solved at home${S.known === 3 ? ": that doesn't look good. But every word has fooled you twice, and each time you looked back." : S.known ? `. You know ${NUM[S.known]} of the three words by now, the ${S.known === 1 ? "one that has" : "ones that have"} fooled you twice.` : ", and you're pleased. But you hardly ever had to look at the words."} In the interview the kinds come mixed.`);
      let why = false;
      groups(S.day, (a, b, i) => i > 2 && a.how === b.how && a.hit === b.hit).forEach((g, j) => {
        const x = g[0], k = g.length, w = WORD[x.c], t = seen(x.c), often = t === 2 ? "twice" : NUM[t] + " times"; let e, c, ask = null;
        if (x.how === "know" && !j) { e = `Saturday. Rafi starts ${FROM[x.c]}, and that fooled Elin twice in training. So she jumps ${TO[x.c]} at once: saved.`; c = `The interview, so <code>practice</code> is <code>False</code>. The word is "${w}", and that fooled you twice at home: ${KNOW(w)} is right.`; }
        else if (x.how === "know") { e = k > 1 ? `And so it goes on: ${NUM[k]} more starts that she knows, and ${NUM[k]} more balls saved.` : `He starts ${FROM[x.c]}. She knows that one, and jumps ${TO[x.c]}: saved.`; c = k > 1 ? `And so it goes on: ${NUM[k]} more words that you know, and <code>guess = NEEDS[word]</code> is right each time.` : `The word is "${w}". You know that one, so ${KNOW(w)} is right.`; }
        else if (x.how === "none") { e = `Saturday. Rafi starts ${FROM[x.c]}, and Elin ${t ? "isn't sure what that means" : "has never seen that"}. There's no last ball to help her either, so she jumps the wrong way.`; c = `The interview, so <code>practice</code> is <code>False</code>. The word is "${w}", ${t ? `but ${MISSED(w)} is only ${S.back[x.c]}: you don't know it` : "and it never came at home"}. And ${LAST} is <code>None</code>, so it's wrong.`; }
        else if (x.hit) { e = "Twice the same corner, by chance. So this once it works to jump where the last ball went."; c = `Twice the same kind, by chance. So this once, ${SAME} is right.`; }
        else {
          e = k > 1 ? `${big(NUM[k])} more starts that she doesn't know. She jumps where the last ball went, and it's the wrong corner ${k === 2 ? "both times" : "each time"}.` : `He starts ${FROM[x.c]}. Elin ${t ? "isn't sure what that means" : "has never seen that"}, and jumps where the last ball went. Wrong, and in the test there's no time to think back.`;
          c = k > 1 ? `${big(NUM[k])} more words that you don't know. So ${SAME}, and it's wrong ${k === 2 ? "both times" : "each time"}.` : `The word is "${w}", ${t ? `but ${MISSED(w)} is only ${S.back[x.c]}` : "and it never came at home"}. So ${SAME}: wrong. And nobody tells you afterwards which word you've overlooked.`;
          if (!why && t > 1) { why = true; ask = { q: T(`Now he starts ${FROM[x.c]}. Elin saw that ${often} in training. Does she know what it means?`, `The word is "${w}", and it came ${often} at home. Is ${MISSED(w)} at least 2?`), opts: [T("Yes, she has seen it often enough", "Yes, it came often enough"), T("No, it has fooled her only once", "No, it went wrong only once"), T("Yes, but she's too nervous", "Yes, each time counts")], a: 1, why: T("The same corner came again right away, and the last ball told her enough. You only learn to look at what you need.", `Only a miss counts. The same kind came again right away, and ${LAST} was enough. You only learn to look at what you need.`) }; }
          else if (!asked && !t && k === 1) { asked = true; ask = whereTo(x, T("That start never came in training, so she doesn't know what it means. The last ball is all she has.", `"${w}" never came at home, so ${MISSED(w)} is 0, and <code>guess</code> comes from ${LAST}.`)); }
        }
        if (!j) ask = { q: T("Now Saturday, with six balls in mixed order. How many does Elin save?", "Now the interview, with six problems in mixed order. How many do you solve?"), opts: ["Five or six", "Three or four", "Two at most"], a: S.b > 4 ? 0 : S.b > 2 ? 1 : 2, why: S.known === 3 ? T("She knows all three starts now, because each one has fooled her twice. The order doesn't matter to her any more.", "You know all three words now, because each one has fooled you twice. The order doesn't matter to you any more.")
          : !S.known ? T("She knows none of the three starts, so she jumps where the last ball went. That helps only once, when the left corner comes twice in a row.", `You know none of the three words, so ${SAME}. That helps only once, when "longest" comes twice in a row.`)
          : T(`Each start comes twice on Saturday. She knows ${NUM[S.known]} of the three, so that's ${NUM[2 * S.known]} balls. ${S.back.l < 2 ? "And the left corner comes twice in a row: there the last ball helps once." : `With the ${S.known === 2 ? "third" : "others"} she jumps where the last ball went, and here that never helps.`}`,
            `Each word comes twice in the interview. You know ${NUM[S.known]} of the three, so that's ${NUM[2 * S.known]} problems. ${S.back.l < 2 ? `And "longest" comes twice in a row: there ${LAST} helps once.` : `With the ${S.known === 2 ? "third" : "others"}, ${SAME}, and here that's never right.`}`) };
        show(g, s.day, 3); add([...(j ? [] : [21, 5]), ...g.flatMap(y => lines(y, false))], s, e, c, ask);
      });
      s.phase = 4; s.now = [];
      add([16], s, `${S.b} of 6 on Saturday, after ${S.a} of ${n} in training. ${S.b === 6 ? "Another corner came so often that the last ball was no help. So Elin had to find out what gives Rafi away." : S.known ? `She knows ${NUM[S.known]} of the three starts, and with ${S.known === 2 ? "the third" : "the others"} she can only guess. What does her training still need?` : "The last ball was enough so often that she never learned to look at Rafi. Which order would make her look?"}`,
        `${S.b} of 6 in the interview, after ${S.a} of ${n} at home. ${S.b === 6 ? `Another kind came so often that ${LAST} was no help. So you had to find out which word gives the technique away.` : S.known ? `You know ${NUM[S.known]} of the three words, and with ${S.known === 2 ? "the third" : "the others"} you can only guess. What does your practice still need?` : `${LAST} was right so often that you never learned to look at the words. Which order would make you look?`}`);
      return [S.a, S.b];
    },
    draw(s, { inp, code }) {
      const round = (x, y, w, h, r) => [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]].flatMap(([a, b, d]) => [0, 30, 60, 90].map(i => [a + r * Math.cos((d + i) * Math.PI / 180), b + r * Math.sin((d + i) * Math.PI / 180)]));
      const text = (k, x, y, t, cls) => ({ s: "text", k, x, y, v: t, cls: cls || "" }), pic = (k, p, x, y, r) => ({ s: "pic", k, pic: p, x, y, r }), line = (k, a, b, col) => ({ s: "line", k, a, b, ...(col ? { line: col } : { cls: "wait" }) }), ink = "var(--ink)", soft = "var(--plane)", grey = "var(--inbd)";
      const hit = s.ball && s.ball === s.jump, side = s.ball === "r" ? -1 : 1, shot = `${s.phase}-${s.now[s.now.length - 1]}`;
      // the goal with its three parts: the corners, or the techniques
      const net = code ? [] : [44, 66, 88, 107].map((y, i) => line("ny" + i, [22, y], [324, y], soft)).concat([1, 2, 3, 4, 5, 6, 7, 8].map(i => line("nx" + i, [22 + i * 33.56, 22], [22 + i * 33.56, 124], soft)));
      const goal = [...net, ...[122.7, 223.3].map((x, i) => ({ s: "line", k: "z" + i, a: [x, 22], b: [x, 124], cls: "wait", line: grey })), { s: "poly", k: "goal", open: true, pts: [[22, 124], [22, 22], [324, 22], [324, 124]], line: ink }, line("ground", [0, 124], [346, 124], grey), ...CORNERS.map(c => text("c" + c, X[c], 35, code ? NEEDS[c] : { r: "right", m: "middle", l: "left" }[c]))];
      const idea = !s.how ? "" : s.how === "none" ? code ? "last is None" : "Elin has no idea yet" : s.how === "last" ? code ? "guess = last" : "Elin: the same corner again?" : code ? `guess = NEEDS["${WORD[s.ball]}"]` : `Elin: he starts ${{ r: "left", m: "in the middle", l: "right" }[s.ball]}, so it's ${{ r: "right", m: "the middle", l: "left" }[s.ball]}!`;
      const who = code ? s.how === "none" ? [pic("me", "person", 24, 146, 34), text("g", 82, 144, "guess: None")] : s.jump ? [pic("me", "person", X[s.jump] - (hit ? side * 13 : 0), 80, 44), text("g", X[s.jump] - (hit ? side * 13 : 0), 115, "guess")] : [pic("me", "person", 173, 146, 30)] : [pic("me", "woman", s.jump ? X[s.jump] - (hit ? side * 8 : 0) : X.m, 97, 52)];
      const ball = code ? s.ball ? [pic("key" + shot, "key", X[s.ball] + (hit ? side * 24 : 0), hit ? 80 : 68, 28), ...(hit ? [] : [text("nd" + shot, X[s.ball], 95, "needed")])] : [] : [pic("ball" + shot, "ball", ...(!s.ball ? [173, 148, 20] : hit ? [X[s.jump] + side * 20, 84, 22] : [X[s.ball], 70, 22]))];
      // where Rafi starts, and how often Elin has thought back to it. Two places to fill: then she knows that start
      const paths = (s.phase === 0 ? CORNERS : s.ball ? [s.ball] : []).flatMap(c => { const d = c === "m" ? 0 : c === "r" ? -1 : 1, gap = s.ball ? 5 : code ? 18 : 12, end = !s.ball ? [X[c], 126] : hit ? [X[c] + side * (code ? 24 : 20), code ? 99 : 98] : [X[c], code ? 104 : 86]; return [line("run" + c, [START[c], 171], [173 + d * gap, d ? 148 + gap * .28 : 148 + gap]), { s: "arrow", k: "fly" + c, a: [173 - d * gap, d ? 148 - gap * .28 : 148 - gap], b: end, cls: "on" }]; });
      const starts = CORNERS.flatMap(c => { const x = START[c], here = s.ball === c, n = s.back[c]; return [{ s: "poly", k: "s" + c, pts: round(x - 47, 172, 94, 42, 9), cls: here ? "on" : n >= 2 ? "ok" : "" },
        ...[0, 1].flatMap(i => [{ s: "circle", k: `o${c}${i}`, x: x + 9 + i * 23, y: 193, r: 10, cls: i < n ? "ok" : "" }, ...(i < n ? [pic(`g${c}${i}`, "magnifier", x + 9 + i * 23, 193, 16)] : [])]), text("t" + c, x, 226, code ? `"${WORD[c]}"` : { r: "starts left", m: "starts middle", l: "starts right" }[c])]; });
      const rafi = code ? s.ball ? [pic("rafi", "paper", START[s.ball] - 25, 193, 30)] : [] : [pic("rafi", "runner", s.ball ? START[s.ball] - 25 : START.r - 25, 193, 34)];
      // the shots of the training, which can be pressed, and those of Saturday
      const n = inp.shots.length, W = 38.5, left = k => 173 - k * W / 2 + 1.75, sum = L => L.filter(Boolean).length, kind = c => code ? NEEDS[c] : { r: "right corner", m: "middle", l: "left corner" }[c];
      const cells = (L, done, id, y, now, tap) => L.flatMap((c, i) => { const x = left(L.length) + i * W, m = x + 17.5, a = y + 15, t = { r: [[-6, 6], [6, -6], [-1, -6], [6, -6], [6, 1]], m: [[0, 7], [0, -8], [-5, -3], [0, -8], [5, -3]], l: [[6, 6], [-6, -6], [1, -6], [-6, -6], [-6, 1]] }[c], b = y + 32, ok = done[i];
        return [{ s: "poly", k: id + i, pts: round(x, y, 35, 41, 7), cls: ok === undefined ? now && now.includes(i) ? "on" : "" : ok ? "ok" : "bad", ...(tap ? { tap: id + i, lbl: `${code ? "Problem" : "Training shot"} ${i + 1}: ${kind(c)}. Change it` } : {}) }, { s: "poly", k: id + i + "a", open: true, pts: t.map(([u, v]) => [m + u, a + v]), line: ink },
          ...(ok === undefined ? [] : [{ s: "poly", k: id + i + "m", open: true, pts: (ok ? [[-5, 0], [-1.5, 4], [5, -4]] : [[-4, -4], [4, 4], [0, 0], [4, -4], [-4, 4]]).map(([u, v]) => [m + u, b + v]), cls: ok ? "ok" : "bad" }])]; });
      const under = s.now.length ? [{ s: "line", k: "now", a: [left(s.phase === 1 ? n : 6) + s.now[0] * W + 3, s.phase === 1 ? 318.5 : 387.5], b: [left(s.phase === 1 ? n : 6) + s.now[s.now.length - 1] * W + 32, s.phase === 1 ? 318.5 : 387.5], cls: "on" }] : [];
      const size = [["less", 276, n > 6, [[-6, 0], [6, 0]], code ? "One problem less" : "One shot less"], ["more", 312, n < 9, [[-6, 0], [6, 0], [0, 0], [0, -6], [0, 6]], code ? "One problem more" : "One shot more"]].flatMap(([k, x, on, t, lbl]) => [{ s: "poly", k, pts: round(x, 239, 29, 29, 8), ...(on ? { tap: k, lbl } : { cls: "dim" }) }, { s: "poly", k: k + "t", open: true, pts: t.map(([u, v]) => [x + 14.5 + u, 253.5 + v]), ...(on ? { line: ink } : { cls: "dim" }) }]);
      const L1 = code ? s.home.length ? `home: ${sum(s.home)} of ${s.home.length} solved` : "home" : s.home.length ? `Training: ${sum(s.home)} of ${s.home.length} saved` : "Training", L2 = code ? s.day.length ? `interview: ${sum(s.day)} of ${s.day.length} solved` : "interview" : s.day.length ? `Saturday: ${sum(s.day)} of ${s.day.length} saved` : "Saturday";
      return [{ t: "scene", k: "pitch", can: code ? "Press a problem at home to change its kind" : "Press a training shot to change its corner", alt: `${L1}. ${L2}. ${idea}`, x: [0, 346], y: [0, 391], h: 405, down: true, mw: 480, shapes: [
        ...goal, ...paths, ...(s.ball ? [{ s: "dot", k: "spot", x: 173, y: 148, r: 2.5 }] : []), ...starts, ...rafi, ...who, ...ball, ...(idea ? [text("idea", 173, 9, idea)] : []), text("L1", 173, 254, L1), ...size, ...cells(inp.shots, s.home, "h", 273, s.phase === 1 && s.now, true), text("L2", 173, 331, L2), ...cells(SATURDAY, s.day, "d", 342), ...under] }];
    },
    tap(key, s, inp) {
      if (key === "less" || key === "more") { inp.n += key === "more" ? 1 : -1; return inp.n < 6 || inp.n > 9 ? null : { inp: fix(inp) }; }
      const i = +key.slice(1); if (key[0] !== "h" || !(i < inp.shots.length)) return null;
      inp.shots[i] = CORNERS[(CORNERS.indexOf(inp.shots[i]) + 1) % 3]; return { inp };
    },
    goals: [
      { n: T("Elin saves all six balls on Saturday", "Solve all six problems in the interview"), ok: x => x.end && x.result[1] === 6, by: { inp: { n: 9, shots: ["r", "m", "l", "r", "m", "l", "r", "m", "l"] } } },
      { n: T("Elin saves eight of nine in training, and still two at most on Saturday", "Solve eight of nine at home, and still two at most in the interview"), ok: x => x.end && x.result[0] === 8 && x.result[1] <= 2, by: { inp: { n: 9, shots: ["m", "m", "m", "m", "m", "m", "m", "m", "m"] } } },
      { n: T("Elin saves nothing in training, and all six on Saturday", "Solve nothing at home, and all six in the interview"), ok: x => x.end && x.result[0] === 0 && x.result[1] === 6, by: { inp: { n: 6, shots: ["r", "m", "l", "r", "m", "l"] } } },
    ],
    think: ["Before you start on a task, say which method it needs, and what told you so. A chapter full of the same tasks takes exactly that away from you.", "Wrong? Don't only read the solution. Ask: <b>what could I have seen?</b> That's what makes the difference next time.", "Is it quite new to you? Do two or three of the same kind first, until it works at all. Then mix.", "Don't measure your practice by how well it goes today. Try a few mixed tasks some days later: that shows what has stayed."],
    life: ["In your homework all ten tasks are about percentages. In the test nobody tells you that this one is.", "You play a song on the guitar ten times in a row, and it works. The next evening it's the third song, and you can't find the beginning.", "You've learned the dance steps one after the other, always in the same order. At the party the music doesn't follow that order."],
    map: [["A shot", "A problem"], ["How Rafi starts his run", "word: what the text says"], ["The corner", "NEEDS[word]: the technique"], ["Jumping where the last ball went", "guess = last: whatever the chapter is about"], ["Thinking back after a miss", "missed[word] += 1: what could I have seen?"], ["The same corner again and again", "Twenty problems of one kind in a row"], ["Always another corner", "Interleaving: mixing the kinds"], ["The test on Saturday", "The interview"]],
    limit: "That it takes two misses, and that Elin is sure from then on, is invented. People also learn from what goes right, they often need more tries, and they forget. And one word is rarely enough to know the technique. But that mixed practice often goes worse at first and helps more later has been tested, for example with maths exercises.",
    py: ({ shots }) => `prepare(${JSON.stringify(shots.map(c => WORD[c]))}, ${JSON.stringify(SATURDAY.map(c => WORD[c]))})`,
  });
})();
// ==== career.projects ====
{
// Six nice extras tell you nothing about what stops your first user. One try does, but only the first thing in the way, so the tries have to start early.
(() => {
  const T = (e, c) => ({ e, c }), v = (x, code) => typeof x === "string" ? x : code ? x.c : x.e, WEEKS = 8, cap = t => t[0].toUpperCase() + t.slice(1);
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"], ORD = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth"];
  const and = L => L.length < 2 ? L.join("") : `${L.slice(0, -1).join(", ")} and ${L[L.length - 1]}`;
  // who tries it: name, she, her, her. And what stops this one, from the bottom to the top
  const F = ["she", "her", "her"], M = ["he", "him", "his"], WHO = {
    mimi: { e: ["Mimi", ...F], c: ["Samir", ...M], way: ["high", "slip", "wobble"], pick: T("Mimi, still small", "Samir, in a hurry") },
    otto: { e: ["Otto", ...M], c: ["Ruth", ...F], way: ["high", "slip", "dark"], pick: T("Otto, an old cat", "Ruth, with weak eyes") },
    luna: { e: ["Luna", ...F], c: ["Jonas", ...M], way: ["rain", "slip", "wobble", "bell"], pick: T("Luna, easily scared", "Jonas, at the machine") },
  };
  // the plan. w: the word on the card, d: what you build, shut: nobody can try it yet, fine: it bothers nobody
  const THING = {
    paint: { pic: T("brush", "photo"), w: T("paint", "photo"), the: T("the paint", "the photo"), d: T(() => "a coat of blue paint", () => "a photo of your house as the background"),
      shut: T((n, s) => `It looks lovely. But the plank lies in the grass, so ${n} can't show you what ${s} thinks of it.`, (n, s) => `It looks lovely. But the page is only on your laptop, so ${n} can't show you what ${s} thinks of it.`) },
    flag: { pic: T("flag", "sock"), w: T("flag", "logo"), the: T("the flag", "the logo"), d: T(() => "a flag", () => "a logo, a small sock"),
      shut: T((n, s, o) => `You like it. But at five ${n} miaows as always, because a flag doesn't let ${o} in.`, () => "You like it. But they still argue in the cellar, because a logo doesn't book a time."), fine: T(n => `${n} walks past it, and comes in as always. You sleep till seven.`, n => `${n} hardly notices it, and books as always.`) },
    lamp: { pic: T("bulb", "magnifier"), w: T("lamp", "big text"), the: T("the lamp", "the big text"), d: T(() => "a lamp above the plank", () => "a switch for big text"),
      shut: T(n => `Does ${n} need one at all? As long as the plank lies in the grass, you can only guess.`, n => `Does ${n} need it at all? As long as the page is only on your laptop, you can only guess.`), fine: T((n, s) => `${n} sees well enough without it, and comes in as always. You sleep till seven.`, n => `${n} reads well enough without it, and books as always.`) },
    bell: { pic: T("bell", "envelope"), w: T("bell", "alerts"), the: T("the bell", "the alerts"), d: T(() => "a small bell", () => "alerts, a message for every booking"),
      shut: T(n => `It sounds pretty. What ${n} makes of it, you'll only find out when the plank is up.`, n => `It feels like a real app. What ${n} makes of it, you'll only find out when the page is online.`), fine: T((n, s, o, h) => `${n} taps it once with ${h} paw, and comes in as always. You sleep till seven.`, n => `${n} reads the first one, ignores the rest, and books as always.`) },
    roof: { pic: T("house", "wifi"), w: T("roof", "offline"), the: T("the roof", "the offline mode"), d: T(() => "a roof over the plank", () => "the page works offline, and sends the booking later"),
      shut: T(n => `That was a lot of sawing. Perhaps ${n} needs it, and perhaps not: nobody knows yet.`, n => `That was a lot of work. Perhaps ${n} needs it, and perhaps not: nobody knows yet.`), fine: T((n, s) => `${n} stays dry on the way now. But ${s} came in on rainy nights before, too.`, (n, s) => `But ${n} always books from the sofa, and there ${s} has a signal.`) },
    sign: { pic: T("sign", "people"), w: T("sign", "about"), the: T("the sign", "the page about you"), d: T((n, s, o, h) => `a sign with ${h} name`, () => "a page about you and your idea"),
      shut: T(n => `Now everybody can read whose plank it is. Only ${n} has never been on it.`, () => "Now everybody could read who made it. Only nobody can open it yet."), fine: T(n => `${n} can't read it, and comes in as always. You sleep till seven.`, n => `${n} never opens it, and books as always.`) },
  };
  const PLAN = Object.keys(THING);
  // what stops them. at: the place on the way, by: what helps, needs: only there because you've built this
  const STOP = {
    high: { at: 0, by: "box", tag: T("too high", "account?"), ok: T("a box", "just a link"), job: T("a box as a first step", "a link, not an account"), it: T("the step", "the account"),
      d: T(() => "a box in front of the plank, as a first step", () => "the account goes, for twelve flats a secret link is enough"), why: T(() => "That wasn't in your plan, because your own legs are longer.", () => "That wasn't in your plan, because your own laptop remembers your password."),
      first: T((n, s, o) => `${n} stretches up to the plank, and walks away again. The first step is too high for ${o}.`, n => `"Create an account, with a password." For one wash? ${n} closes the page.`), still: T(n => `${n} still can't get up onto the plank`, n => `${n} still closes the page when it asks for an account`), easy: T("A box would be enough", "A secret link would be enough") },
    rain: { at: 0, by: "roof", tag: T("wet paws", "no signal"), ok: T("the roof", "offline"), job: T("the roof from your plan", "make it work without a signal"), it: T("the rain", "the cellar"),
      first: T(n => `It's raining. ${n} puts one paw on the wet plank, shakes it, and runs off.`, n => `${n} stands in the cellar in front of the machine and opens the page. But there's no signal down there, so it stays white.`), still: T(n => `${n} still doesn't put a paw on the wet plank`, n => `${n} still sees a white page in the cellar`), easy: T("The roof from your plan would help", "The offline mode from your plan would help") },
    slip: { at: 1, by: "carpet", needs: "paint", tag: T("slippery", "can't read"), ok: T("carpet", "dark on white"), job: T("carpet over the paint", "dark letters on plain white"), it: T("the paint", "the photo"),
      d: T(() => "strips of old carpet over the paint", () => "the times in dark letters on plain white again"), why: T(() => "So one weekend went into the paint, and now one more goes against it.", () => "So one weekend went into the photo, and now one more goes against it."),
      first: T(n => `${n} gets onto the plank, and slides back down. Claws hold on bare wood, but not on your smooth paint.`, (n, s) => `${n} wants to pick a time. But the times are white on your photo, and ${s} can't read them.`), next: T((n, s) => `Now ${s} gets onto the plank, and slides back down. Claws hold on bare wood, but not on your smooth paint.`, (n, s) => `Now ${s} gets in. But the times are white on your photo, and ${s} can't read them. On a plain page ${s} could.`),
      now: T((n, s, o, h) => `The next night ${n} slides back down, because ${h} claws don't hold on it. At five you're awake, but this time you know at once why.`, (n, s) => `The next day ${n} can't read the times any more, and goes back to the paper list. But this time you know at once why.`), worse: T((n, s, o, h) => `Now ${n} doesn't even get as far as before: ${h} claws don't hold on the paint.`, (n, s) => `Now ${n} doesn't even get as far as before: ${s} can't read the times on the photo.`),
      still: T(n => `${n} still slides down on the paint`, n => `${n} still can't read the times on the photo`), easy: T("Some old carpet would be enough", "Dark letters on plain white would be enough") },
    wobble: { at: 2, by: "ropes", tag: T("wobbles", "no answer"), ok: T("two ropes", "\"Booked!\""), job: T("two ropes to hold it", "an answer at once"), short: T("two ropes", "an answer"), it: T("the wobbling", "the missing answer"),
      d: T(() => "two ropes hold the plank, as with a tent", () => "the button answers at once, and says \"Booked!\" when it's done"), why: T(() => "You hadn't noticed, because you've never stood on it.", () => "You hadn't noticed, because on your laptop it was always quick."),
      first: T((n, s) => `${n} runs up, and halfway the plank wobbles. ${cap(s)} jumps down at once.`, (n, s) => `${n} picks a time and presses "Book". For ten seconds nothing happens, so ${s} uses the paper list.`), next: T((n, s) => `Now ${s} gets halfway up. There the plank wobbles, and ${s} jumps down.`, (n, s) => `Now ${s} picks a time and presses "Book". For ten seconds nothing happens, so ${s} uses the paper list.`),
      still: T(n => `${n} still turns round where it wobbles`, n => `${n} still doesn't trust a button that doesn't answer`), easy: T("Two ropes would be enough", "A quick answer would be enough") },
    dark: { at: 2, by: "lamp", tag: T("too dark", "too small"), ok: T("the lamp", "big text"), job: T("the lamp from your plan", "the big text from your plan"), it: T("the dark", "the small letters"),
      next: T((n, s, o, h) => `Now ${s} gets halfway up. But there it's dark, and with ${h} old eyes ${s} can't see the rest of the way.`, (n, s) => `Now ${s} picks a time. But ${s} can't read the small word on the button, and doesn't dare to press it.`), still: T(n => `${n} still turns round where it's dark`, n => `${n} still can't read the small word on the button`), easy: T("The lamp from your plan would be enough", "Big text would be enough, as in your plan") },
    bell: { at: 3, by: "quiet", needs: "bell", tag: T("it rings", "30 alerts"), ok: T("no bell", "no alerts"), job: T("take the bell down", "switch the alerts off"), short: T("bell off", "alerts off"), it: T("the bell", "the alerts"),
      d: T(n => `the bell comes down, and a piece of fish brings ${n} back`, n => `no more alerts, and you go to ${n} and tell ${n === "Ruth" ? "her" : "him"} so`), why: T(() => "Getting somebody back takes longer than hanging up a bell.", () => "Getting somebody back takes longer than switching something off."),
      next: T((n, s) => `Now ${s} gets nearly to the top. Then the wind rings your bell, and ${s} shoots back down.`, (n, s) => `Now ${s} books a time. Then the alerts come, one for every booking in the house, and ${s} blocks your page.`), now: T(n => `The next night the wind rings it, and ${n} shoots back down. At five you're awake, but this time you know at once why.`, n => `After the tenth one ${n} blocks your page: it was always somebody else's wash. But this time you know at once why.`),
      still: T(n => `${n} is still afraid of the bell`, n => `${n} still blocks your page because of the alerts`), easy: T("You'd only have to take it down", "You'd only have to switch them off") },
  };
  const FIX = Object.fromEntries(Object.values(STOP).map(x => [x.by, x]));
  // what they did need is already there when they come: then the story says so
  const DRY = T(() => "It's raining, but your roof keeps the plank dry.", () => "There's no signal in the cellar, but your page works all the same.");
  const COMES = { lit: T((n, s, o, h) => `Now ${s} walks right up, because your lamp shows ${h} old eyes the way. In at the window, onto your bed, and you sleep till seven.`, (n, s) => `Now ${n} switches to big text, so ${s} can read the button, and books a time. The neighbours want the link as well, and the paper list stays empty.`), first: T((n, s) => `Now ${s} walks right up, in at the window and onto your bed. You sleep till seven.`, n => `Now ${n} books a time with three taps. The neighbours want the link as well, and the paper list stays empty.`), again: T((n, s) => `Now ${s} comes in again, and you sleep till seven.`, (n, s) => `Now ${s} books again, and so do the others.`) };
  const say = (inp, x) => T(typeof x.e === "function" ? x.e(...WHO[inp.cat].e) : x.e, typeof x.c === "function" ? x.c(...WHO[inp.cat].c) : x.c), join = (...L) => T(L.map(x => v(x, false)).filter(Boolean).join(" "), L.map(x => v(x, true)).filter(Boolean).join(" "));

  // ---- eight weekends. done: all that's built, nights: a quiet week or not, known: what has stopped them so far, late: weekends before the first try, other: weekends for something else, although they knew what was in the way, right: what was in the plan and really needed
  const fresh = demo => ({ demo, up: false, w: 0, done: [], jobs: [], nights: [], stop: null, at: "home", known: [], late: 0, other: 0, right: [] });
  const stopOf = (s, inp) => WHO[inp.cat].way.find(k => (!STOP[k].needs || s.done.includes(STOP[k].needs)) && !s.done.includes(STOP[k].by)) || null;
  const next = s => PLAN.find(k => !s.done.includes(k)), nights = s => 7 * s.nights.filter(Boolean).length, over = s => s.w === WEEKS, things = s => PLAN.filter(k => s.done.includes(k)), open = s => s.known.filter(k => !s.done.includes(STOP[k].by));
  function look(s, inp) { s.stop = stopOf(s, inp); s.at = s.stop ? STOP[s.stop].at : "in"; if (s.stop && !s.known.includes(s.stop)) s.known.push(s.stop); }
  function spend(s, job) { if (PLAN.includes(job) && FIX[job] && s.known.includes(Object.keys(STOP).find(k => STOP[k].by === job))) s.right.push(job); s.w++; s.jobs.push(job); s.done.push(job); }
  const what = (s, inp, job) => { const x = say(inp, (THING[job] || FIX[job]).d), known = THING[job] && s.right.includes(job); return T(`${ORD[s.w - 1]} weekend: ${x.e}.${known ? ` It was in your plan, and now you know that ${WHO[inp.cat].e[1]} needs it.` : ""}`, `${ORD[s.w - 1]} weekend: ${x.c}.${known ? ` It was in your plan, and now you know that ${WHO[inp.cat].c[1]} needs it.` : ""}`); };
  const comes = (s, inp, was) => COMES[was ? "again" : WHO[inp.cat].way.includes("dark") && !s.right.includes("lamp") ? "lit" : "first"], first = (s, inp) => join(WHO[inp.cat].way[0] === "rain" && s.stop !== "rain" ? say(inp, DRY) : "", say(inp, STOP[s.stop].first));
  // a weekend's work and the week after it, in one sentence each
  function weekend(s, inp, job) {
    const before = s.stop, was = s.nights.some(Boolean), got = s.right.length; spend(s, job); if (before && THING[job] && s.right.length === got) s.other++;
    if (!s.up) { s.nights.push(false); return join(what(s, inp, job), say(inp, THING[job].shut)); }
    look(s, inp); s.nights.push(!s.stop); const after = s.stop, way = WHO[inp.cat].way;
    return join(what(s, inp, job), say(inp, !before ? after ? STOP[after].now : THING[job].fine : !after ? comes(s, inp, was)
      : after === before ? T((...a) => `But ${STOP[after].still.e(...a)}.`, (...a) => `But ${STOP[after].still.c(...a)}.`) : way.indexOf(after) < way.indexOf(before) ? STOP[after].worse : STOP[after].next));
  }
  function result(s, inp) {
    const q = nights(s), all = things(s).length === 6, k = s.nights.indexOf(true) + 1, [n, , o] = WHO[inp.cat].e, [m, , p] = WHO[inp.cat].c, told = s.known.filter(x => s.done.includes(STOP[x].by)), wk = n => n === 1 ? "one weekend" : `${NUM[n]} weekends`, late = wk(s.late), left = s.stop ? say(inp, STOP[s.stop].still) : null, done = s.jobs.filter(j => j !== "rest").length, work = done < 5 ? `, for only ${NUM[done]} weekends of work` : "";
    const why = c => s.late && s.other <= s.late ? `For ${late} ${c ? "it was only on your laptop" : "the plank lay in the grass"}, so ${c ? m : n} couldn't show you what was in the way.` : `You could see what stopped ${c ? p : o}, but you worked on other things.`;
    const mid = c => { const x = c ? m : n; return !s.late ? s.other ? `For ${wk(s.other)} you built other things, although you could see what stopped ${x}.` : `${x} could try on the very first day, so every week you could see what was in the way.` : s.other ? `For ${late} ${x} couldn't even try. For ${NUM[s.other]} more you built other things instead of a repair.` : `The first of them came in week ${k}. For ${late} before that, ${x} couldn't even try.`; };
    const e = !q ? `${all ? `Your ladder has everything, and ${n} sits in the garden.` : "Eight weekends, and not one quiet night."} ${why(false)}`
      : `Eight weekends, and ${q} quiet nights${work}. ${mid(false)}${left ? ` ${s.other ? "At" : "But at"} the end ${left.e}.` : ""}`;
    const c = !q ? `${all ? "Your page has everything, and nobody uses it." : "Eight weekends, and not one booking."} ${why(true)}`
      : `Eight weekends, and ${q} days in use${work}. ${mid(true)}${left ? ` ${s.other ? "At" : "But at"} the end ${left.c}.` : ""}`;
    return T(e, c + (told.length ? ` Your ${told.length === 1 ? "story" : "stories"} for an interview: ${and(told.map(x => STOP[x].it.c))}.` : ""));
  }

  PLAY({
    id: "career.projects",
    name: ({ first }) => first === 6 ? T("A perfect cat ladder. Why is the cat still in the garden?", "Everything in your plan is built. Why does nobody use it?") : T("The plank isn't perfect. May the cat try it already?", "The page isn't finished. Do you show it already?"),
    story: ({ cat }) => T(`${WHO[cat].e[0]} miaows under your window at five every morning. You build ${WHO[cat].e[2]} a way up. You have eight weekends until your exams.`, "Twelve flats share a washing machine, and the paper list is always wrong. You build a page to book it. You have eight weekends."),
    second: ["Project", "tool"],
    task: T("See what your plan brings. Then you decide what comes first, and sleep till seven.", "See what your plan brings. Then you decide what comes first, and get it used."),
    press: ({ cat }) => T(`Press the cat to put the plank up. Press a thing to build it. Press what stops ${WHO[cat].e[2]}, and you repair it.`, `Press ${WHO[cat].c[0]} to put it online. Press a feature to build it. Press what stops ${WHO[cat].c[2]}, and you repair it.`),
    watch: ({ cat }) => T(`What stops ${WHO[cat].e[0]} each time? And on which weekend could you have known it?`, `What stops ${WHO[cat].c[0]} each time? And on which weekend could you have known it?`),
    got: T("No plan can tell you what stops the cat. One try can, and it takes only a few minutes. But each try shows only the first thing in the way, so you need several of them, and they have to start early.", "No plan can tell you what stops your first user. One try can, and it takes only a few minutes. But each try shows only the first thing in the way, so you need several of them, and they have to start early."),
    quiz: {
      q: T("You've invented a board game. The board is only drawn in pencil, but the game can be played. When do your friends try it for the first time?", "Your app for learning words has only one list so far, and it looks plain. When does somebody else try it for the first time?"),
      opts: [T("This evening, with the pencil board", "Today, with the one list"), T("When the board and the figures look good", "When it looks good"), T("When you've found every mistake yourself", "When it can do what other apps can")], a: 0,
      why: T("This evening they show you which rule nobody understands. Once the board is painted, you won't want to change it any more, even if the game needs it.", "Today they show you where they get stuck, and that's your next job. What you add before that is a guess, and each guess costs you time."),
    },
    start: { cat: "mimi", first: 6 },
    inputs: [
      { k: "cat", n: T("Who wants to come in", "Who tries it first"), t: "pick", opts: Object.keys(WHO).map(k => [k, WHO[k].pick]) },
      { k: "first", n: T("Built before the first try", "Built before the first try"), t: "range", min: 0, max: 6, step: 1, fmt: n => n === 6 ? "all six" : n ? `${n} of 6` : "nothing" },
    ],
    tries: [
      { n: T("Put the bare plank up at once", "Put the first version online at once"), inp: { cat: "mimi", first: 0 } },
      { n: "Only half of the plan first", inp: { cat: "mimi", first: 3 } },
      { n: T("All six things, for Luna", "All six features, for Jonas"), inp: { cat: "luna", first: 6 } },
    ],
    random: r => ({ cat: Object.keys(WHO)[Math.floor(r() * 3)], first: Math.floor(r() * 7) }),
    keep: true,
    hint: T("In which week does the first quiet night come? Change how much you build before it.", "In which week is it used for the first time? Change how much you build before that."),
    run(inp, add) {
      const s = fresh(true), W = WHO[inp.cat], [n, she, her] = W.e, [m, he, him] = W.c, A = inp.first, put = (x, q) => add(null, s, x.e, x.c, q);
      put(T(`Each time you get up and let ${her} in, and then you're wide awake. With a plank up to your open window, ${n} could come in without you.`, "The list hangs in the cellar, and nearly every day two people come at the same time and argue. On a small page, everybody could book a time from the sofa."));
      const plan = c => A === 6 ? `You want it to be perfect, so ${c ? "you build all of them before anybody sees it" : "all of them come first, and only then the plank goes up"}.` : A ? `You want to do ${NUM[A]} of them first. Then ${c ? "you put it online" : "the plank goes up"}.` : c ? "But you leave them for later. It goes online today, just as it is." : "But you leave them for later. The plank goes up today, just as it is.";
      const yet = A ? "But there" : "There"; put(T(`The bare plank is ready. ${yet} are six more nice things in your plan, and each one takes a weekend. ${plan(false)}`, `A first version is ready: sign in, pick a time, book. ${yet} are six more features in your plan, and each one takes a weekend. ${plan(true)}`));
      if (A) put(weekend(s, inp, PLAN[0]));
      if (A > 1) {
        const L = PLAN.slice(1, A); for (const k of L) weekend(s, inp, k);
        const more = A === 2 ? "One more weekend" : `${cap(NUM[A - 1])} more weekends`, list = i => and(L.map(k => ({ flag: ["a flag", "a logo"], lamp: ["a lamp", "big text"], bell: ["a bell", "alerts"], roof: ["a roof", "an offline mode"], sign: [`a sign with ${W.e[3]} name`, "a page about you"] })[k][i]));
        put(T(`${more}: ${list(0)}. At five ${n} miaows as always, because ${A === 2 ? "a flag doesn't let" : "none of it lets"} ${her} in.`, `${more}: ${list(1)}. In the cellar they go on arguing, because ${A === 2 ? "a logo doesn't book a time" : "nobody can use any of it yet"}.`));
      }
      // the first try
      s.up = true; s.late = s.w; look(s, inp); const at = s.stop ? STOP[s.stop].at : 3, seen = A ? T("As long as the plank lay in the grass, nobody could see that.", "As long as the page was only on your laptop, nobody could tell you that.") : T("You can't see that by looking at the plank. The cat shows it to you in a minute.", "You can't see that on your own laptop. Somebody else shows it to you in a minute.");
      put(join(first(s, inp), A && s.stop === "high" ? T("It was too high from the very first day.", "That was in the way from the very first day.") : ""), {
        q: T(`${A === 6 ? "All six things are done. You put the plank up" : A ? `${cap(NUM[A])} of the six ${A === 1 ? "is" : "are"} done. You put the plank up` : "It's only a bare plank. You put it up"}. How far will ${n} get?`, `${A === 6 ? "All six features are done. You put the page online" : A ? `${cap(NUM[A])} of the six ${A === 1 ? "is" : "are"} done. You put the page online` : "It's only a first version. You put it online"} and send ${m} the link. How far will ${he} get?`),
        opts: [T("Not even onto the plank", "Not even past the first screen"), T("Only the first few steps", "As far as the list of times"), T("Halfway up", "As far as the button"), T("Right up to your window", "To a booked time")], a: at,
        why: join({ high: T(`The first step is too high for ${her}.`, `The page wants an account first, and that's too much for ${him}.`), rain: T(`The plank is wet, and ${n} hates wet paws.`, `${m} opens it in the cellar, and there's no signal down there.`), slip: T("Your paint is too smooth for claws.", "The photo makes the times unreadable."), wobble: T("In the middle the plank wobbles.", "The button doesn't answer for ten seconds.") }[s.stop], seen) });
      let asked = false;
      while (!over(s)) {
        if (s.stop) {
          const k = s.stop, was = s.nights.some(Boolean); spend(s, STOP[k].by); s.stop = null; s.at = "home";
          put(join(what(s, inp, STOP[k].by), STOP[k].why ? say(inp, STOP[k].why) : ""));
          const q = asked ? null : (asked = true, { q: T(`${{ high: "Now there's a box", rain: "Now there's a roof", slip: "Now there's carpet on it", wobble: "Now it stands firm" }[k]}. What do you know about the rest of the way up?`, `${{ high: "The account is gone", rain: "Now it works in the cellar", slip: "Now the times can be read", wobble: "Now the button answers" }[k]}. What do you know about the rest of the page?`),
            opts: [T("It's all right: only that one thing was wrong", "It's all right: only that one thing was wrong"), T(`Nothing yet: ${she} has never been up there`, `Nothing yet: ${he} has never got that far`), T(`It's too steep for ${her}`, `${cap(he)} would like an app better`)], a: 1,
            why: T(`Whoever turns round at the first thing can't tell you about the second. Only the next try shows it.`, "Whoever gives up at the first thing can't tell you about the second. Only the next try shows it.") });
          look(s, inp); s.nights.push(!s.stop);
          put(join(say(inp, s.stop ? STOP[s.stop].next : comes(s, inp, was)), s.stop && over(s) ? T(`${STOP[s.stop].easy.e}, but there's no weekend left.`, `${STOP[s.stop].easy.c}, but there's no weekend left.`) : ""), q);
        } else {
          const k = next(s), q = k === "paint" ? { q: T(`${n} comes in every night now. Then you paint the plank. What happens?`, `${m} uses the page every week now. Then you make a photo the background. What happens?`), opts: [T(`${cap(she)} comes in as before`, `${cap(he)} books as before`), T(`${cap(she)} slides back down`, `${cap(he)} can't read the times any more`), T(`${cap(she)} likes it even better`, `${cap(he)} likes it even better`)], a: 1, why: T("Smooth paint gives claws no hold. But you know it the very next day, because the plank is in use. In the grass, nobody would have noticed.", "White times on a photo are hard to read. But you know it the very next day, because the page is in use. On your laptop, nobody would have noticed.") } : null;
          put(weekend(s, inp, k), q);
        }
      }
      const B = things(s), good = { otto: "lamp", luna: "roof" }[inp.cat], helped = good && s.done.includes(good) ? good : null, other = helped || "lamp";
      if (s.stop) s.at = "home"; put(result(s, inp), B.length < 3 ? null : {
        q: T(`${B.length === 6 ? "Six" : cap(NUM[B.length])} things from your plan are built. Which of them has helped ${n}?`, `${B.length === 6 ? "Six" : cap(NUM[B.length])} features from your plan are built. Which of them has helped ${m}?`),
        opts: [cap(THING.paint.the.e), cap(THING[other].the.e), "None of them"].map((e, i) => T(e, [cap(THING.paint.the.c), cap(THING[other].the.c), "None of them"][i])), a: helped ? 1 : 2,
        why: helped ? T(`Without it, ${n} would turn round again. So one of the six was right. But from your desk you couldn't tell which one.`, `Without it, ${m} would give up again. So one of the six was right. But from your desk you couldn't tell which one.`) : T("A step, smooth paint, a wobble: your plan had nothing against those, and the paint has even made it harder.", "An account, white letters on a photo, no answer: your plan had nothing against those, and the photo has even made it harder.") });
      return [nights(s), s.jobs, s.known];
    },
    acts(s) {
      const k = next(s), Y = s.stop && STOP[s.stop]; if (s.demo || over(s)) return [{ k: "again", n: s.demo ? "Back to weekend 1: now you decide" : "Once more from weekend 1", ic: "reset" }];
      return [...(s.up ? [] : [{ k: "show", n: T("Let the cat try", "Put it online"), ic: "eye" }]), ...(Y ? [{ k: "fix", n: T(`Repair: ${(Y.short || Y.ok).e}`, `Repair: ${(Y.short || Y.ok).c}`), ic: "tool" }] : []),
        ...(k ? [{ k: "build", n: T(`Build: ${THING[k].w.e}`, `Build: ${THING[k].w.c}`), ic: "plus" }] : []), ...(s.up && !s.stop ? [{ k: "rest", n: "Leave it as it is", ic: "check" }] : [])];
    },
    act(s, key, add, inp) {
      const put = x => add(null, s, x.e, x.c), back = T("Back to the first weekend.", "Back to the first weekend."); let lead = "";
      if (key === "again" || s.demo || over(s)) {
        const own = s.demo && key !== "again" && key !== "fix"; for (const k of Object.keys(s)) delete s[k]; Object.assign(s, fresh(false));
        if (!own) return put(T("Back to the first weekend: a bare plank in the grass, eight weekends and your plan. What comes first?", "Back to the first weekend: a first version on your laptop, eight weekends and your plan. What comes first?")); lead = back;
      }
      const end = () => { if (over(s)) { if (s.stop) s.at = "home"; put(result(s, inp)); } };
      if (key === "show" || key === "cat") { if (s.up) return; s.up = true; s.late = s.w; look(s, inp); return put(join(lead, lead ? T("This time the bare plank goes up at once.", "This time the first version goes online at once.") : "", first(s, inp))); }
      if (key === "rest") { if (!s.up || s.stop) return; const k = WEEKS - s.w; while (!over(s)) { s.w++; s.jobs.push("rest"); s.nights.push(true); } const [n] = WHO[inp.cat].e; put(T(`You leave it as it is, and have your weekends back. ${n} comes in night after night: ${7 * k} more quiet nights.`, `You leave it as it is, and have your weekends back. The neighbours book day after day: ${7 * k} more days in use.`)); return end(); }
      const job = key === "build" ? next(s) : key === "fix" ? s.stop && STOP[s.stop].by : key.slice(0, 2) === "f:" ? open(s).includes(key.slice(2)) ? STOP[key.slice(2)].by : null : PLAN.includes(key.slice(2)) && !s.done.includes(key.slice(2)) ? key.slice(2) : null;
      if (!job) return; const x = weekend(s, inp, job), cut = y => lead ? y.replace("First weekend: ", "Back to the first weekend: ") : y; put(T(cut(x.e), cut(x.c))); end();
    },
    tap: (key, s) => key === "cat" ? { act: s.demo || !s.up ? "cat" : "again" } : { act: key },
    draw(s, { inp, code }) {
      const [name, , her] = WHO[inp.cat][code ? "c" : "e"], G = 204, wall = 274, A = code ? [66, 118] : s.up ? [92, 166] : [78, 197], B = code ? [278, 118] : s.up ? [wall, 92] : [256, 197], P = (t, h) => [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1]) - h], has = k => s.done.includes(k), mine = !s.demo && !over(s), inside = s.at === "in", ink = { line: "var(--ink)" }, solid = "var(--card);fill-opacity:1";
      const round = (x, y, w, h, r) => [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]].flatMap(([a, b, d]) => [0, 30, 60, 90].map(i => [a + r * Math.cos((d + i) * Math.PI / 180), b + r * Math.sin((d + i) * Math.PI / 180)])), wide = t => [...t].reduce((a, x) => a + ("ilj'.\"! ".includes(x) ? 3.7 : "tfr-".includes(x) ? 4.8 : "mw".includes(x) ? 10.5 : 7), 0);
      const text = (k, x, y, t) => ({ s: "text", k, x, y, v: t }), line = (k, a, b, o) => ({ s: "line", k, a, b, ...o }), pic = (k, p, x, y, r, o) => ({ s: "pic", k, pic: p, x, y, r, ...o }), box = (k, x, y, w, h, r, o) => ({ s: "poly", k, pts: round(x, y, w, h, r), ...o });
      const tick = (k, x, y) => ({ s: "poly", k, open: true, pts: [[x - 5, y], [x - 1.5, y + 4], [x + 5.5, y - 5]], cls: "ok" }), cross = (k, x, y) => ({ s: "poly", k, open: true, pts: [[x - 4, y - 4], [x + 4, y + 4], [x, y], [x + 4, y - 4], [x - 4, y + 4]], cls: "bad" });
      // the way in: a plank in the grass or up at the window. In the project: a page with three screens, on your laptop or online
      const leg = t => { const [x, y] = P(t, -7); return line("l" + t, [x, y], [x, G], ink); }, mid = P(.5, 0), X = [100, 167, 234];
      const way = code ? [
        box("page", 66, 14, 202, 194, 10, { fill: "none", ...(s.up ? ink : { cls: "wait" }) }), ...(s.up ? [] : [text("where", 167, 186, "only on your laptop")]), line("path", A, B, s.up ? ink : {}),
        ...X.flatMap((x, i) => [box("s" + i, x - 28, 104, 56, 28, 7, { fill: solid, ...ink }), text("t" + i, x, 118, [has("box") ? "open" : "sign in", "times", "Book"][i])]),
        ...PLAN.filter(k => has(k) && (k !== "bell" || !has("quiet"))).map(k => pic("x" + k, THING[k].pic.c, 88 + 32 * PLAN.indexOf(k), 36, 22)),
      ] : [
        ...(has("roof") ? [{ s: "poly", k: "roof", pts: [P(.1, 76), P(.93, 76), P(.93, 84), P(.1, 84)], fill: "var(--acline)", ...ink }, line("rp1", P(.13, 0), P(.13, 76), ink), line("rp2", P(.9, 0), P(.9, 76), ink)] : []),
        ...(s.up ? [leg(.02), leg(.5)] : []), ...(has("ropes") ? [-1, 1].map(d => line("rope" + d, P(.5, -7), [mid[0] + 13 * d, G], { cls: "ok" })) : []),
        { s: "poly", k: "plank", pts: [P(0, 0), P(1, 0), P(1, -7), P(0, -7)], fill: has("paint") ? "var(--ac)" : solid, ...ink },
        ...(has("carpet") ? [.1, .18, .26, .34, .42].map((t, i) => ({ s: "poly", k: "carpet" + i, pts: [P(t, 2), P(t + .045, 2), P(t + .045, -9), P(t, -9)], fill: solid, ...ink })) : []),
        ...(has("box") ? [{ s: "poly", k: "box", pts: [[68, 184], [90, 184], [90, G], [68, G]], fill: solid, ...ink }] : []),
        ...(s.stop === "high" && s.at === 0 ? [{ s: "poly", k: "gap", open: true, pts: [[78, G - 2], [84, G - 2], [81, G - 2], [81, 170], [78, 170], [84, 170]], cls: "bad" }] : []), ...(s.stop === "wobble" && s.at === 2 ? [-1, 1].map(d => ({ s: "poly", k: "shake" + d, open: true, pts: [0, 1, 2, 3].map(i => [mid[0] + d * (i % 2 ? 9 : 5), mid[1] + 12 + 6 * i]), cls: "bad" })) : []),
        ...(s.up ? [] : [text("where", 167, 217, "not up yet")]), pic("sky", WHO[inp.cat].way[0] === "rain" ? "rain" : "moon", 30, 28, 34),
        ...(has("flag") ? [pic("xflag", "flag", ...P(.055, 13), 26)] : []), ...(has("lamp") ? [line("pole", P(.385, 0), P(.385, 52), ink), pic("xlamp", "bulb", ...P(.385, 60), 24)] : []), ...(has("bell") && !has("quiet") ? [pic("xbell", "bell", ...(s.up ? P(.93, -21) : P(.72, 13)), 24)] : []), ...(has("sign") ? [pic("xsign", "sign", 310, 138, 40), text("xname", 310, 168, name)] : []),
      ];
      const [gx, gy] = code ? [312, 100] : [310, 61], goal = [...(code ? [box("wall", 278, 62, 68, 100, 10, { cls: inside ? "ok" : "" })] : [{ s: "poly", k: "wall", pts: [[wall, 4], [346, 4], [346, G], [wall, G]], fill: "var(--card);fill-opacity:.45" }, { s: "poly", k: "win", pts: [[279, 38], [341, 38], [341, 84], [279, 84]], fill: solid, ...(inside ? { cls: "ok" } : ink) }, line("ground", [0, G], [346, G], ink)]),
        inside ? pic("goal", code ? "washer" : "bed", gx + 15, gy, 24) : pic("goal", code ? "paper" : "alarm", gx, gy, 32), text("state", gx, code ? 145 : 100, inside ? code ? "in use" : "asleep" : code ? "paper list" : "awake")];
      // what has stopped them, and what helped
      const SPOT = code ? [[115, 157], [167, 189], [218, 157], [306, 187]] : [[46, 138], [138, 186], [232, 157], [232, 188]];
      const pills = s.known.flatMap(k => { const Y = STOP[k], fixed = has(Y.by), t = v(fixed ? Y.ok : Y.tag, code), [x, y] = SPOT[Y.at], w = Math.round(wide(t) + 31), h = fixed ? 24 : 30;
        return [...(code && Y.at === 1 ? [line("j" + k, [x, 132], [x, y], { cls: fixed ? "ok" : "bad" })] : []), box("p" + k, x - w / 2, y - h / 2, w, h, 9, { cls: fixed ? "ok" : "bad", fill: solid, ...(mine && !fixed ? { tap: k === s.stop ? "fix" : "f:" + k, lbl: `Repair it: ${v(Y.job, code)}` } : {}) }), (fixed ? tick : cross)("m" + k, x - w / 2 + 14, y), text("w" + k, x + 8, y, t)]; });
      const press = s.demo || !s.up || over(s), at = s.at === "home" ? code ? [24, 118] : [24, 186] : inside ? [gx - 15, gy] : code ? [[41, 118], [X[1], 77], [X[2], 77], [248, 77]][s.at] : s.at === 0 ? [50, 187] : P([0, .27, .5, .76][s.at], 19);
      const who = [pic("cat", code ? "person" : "cat", ...at, inside ? 23 : 32, press ? { tap: "cat", lbl: over(s) && !s.demo ? "Once more from weekend 1" : code ? `Put it online and send ${name} the link` : `Put the plank up and let ${name} try` } : {}), ...(s.at === "home" ? [text("name", 24, code ? 150 : 217, name)] : [])];
      // the plan and the weekends: what you've built moves from one to the other
      const left = PLAN.filter(k => !has(k)), can = s.demo || mine, n = nights(s);
      const plan = [text("pl", code ? 120 : 113, 236, `Your plan: each ${code ? "feature" : "thing"} takes a weekend`), ...PLAN.flatMap((k, i) => { const x = i * 58.4, b = has(k), w = v(THING[k].w, code); return [box("c" + k, x, 246, 54, 44, 8, { cls: b ? "seen" : "", ...(can && !b ? { tap: "t:" + k, lbl: `Build this: ${w}` } : {}) }), ...(b ? [tick("k" + k, x + 27, 261)] : []), text("n" + k, x + 27, 281, w)]; })];
      const tally = `${n} ${code ? "days in use" : "quiet nights"}`, weeks = [text("wl", 62, 308, "Your eight weekends"), text("wn", 345 - wide(tally) / 2, 308, tally), ...Array.from({ length: WEEKS }, (_, i) => { const x = i * 43.7, j = s.jobs[i], q = s.nights[i]; return [box("wk" + i, x, 318, 40, 30, 7, { cls: !j ? "" : THING[j] || j === "rest" ? "seen" : "ok" }), ...(q === undefined ? [] : [pic("q" + i, q ? code ? "washer" : "moon" : code ? "paper" : "alarm", x + 20, 361, 19)]), ...(j && !THING[j] && j !== "rest" ? [pic("r" + i, code ? "tool" : "hammer", x + 20, 333, 20)] : [])]; }).flat(),
        ...PLAN.map((k, i) => { const j = s.jobs.indexOf(k); return pic("i" + k, v(THING[k].pic, code), ...(j < 0 ? [i * 58.4 + 27, 261, 20] : [j * 43.7 + 20, 333, 20])); })];
      const one = code ? name : "the cat", word = code ? "feature" : "thing", sign = !s.demo && over(s) ? `Press ${one} to start once more` : s.demo && !left.length ? `Press ${one} to do it your own way` : s.demo || !s.up ? `Press ${one} or a ${word} in your plan` : s.stop ? left.length ? `Press what stops ${her}, or a ${word}` : `Press what stops ${her} to repair it` : `Press a ${word} in your plan`;
      const alt = `${code ? s.up ? "The page is online." : "The page is only on your laptop." : s.up ? "The plank leads up to the window." : "The plank lies in the grass."} ${name}: ${s.stop ? `stopped, ${v(STOP[s.stop].tag, code)}` : inside ? code ? "has booked a time" : "is inside, and you sleep" : "waits"}. ${s.w} of 8 weekends used, ${n} ${code ? "days in use" : "quiet nights"}.`;
      return [{ t: "scene", k: "yard", can: sign, alt, x: [0, 346], y: [0, 372], h: 386, down: true, mw: 490, shapes: [...goal, ...way, ...pills, ...who, ...plan, ...weeks] }];
    },
    goals: [
      { n: T("Sleep till seven on at least 40 nights", "Get the page used on at least 40 days"), ok: x => nights(x.s) >= 40, by: { inp: { cat: "mimi", first: 6 }, acts: ["again", "show", "fix", "fix", "rest"] } },
      { n: T("Get 49 quiet nights, and four things from your plan as well", "Get 49 days in use, and four features from your plan as well"), ok: x => nights(x.s) === 49 && things(x.s).length >= 4, by: { inp: { cat: "mimi", first: 6 }, acts: ["again", "show", "fix", "fix", "t:flag", "t:lamp", "t:roof", "t:sign", "rest"] } },
      { n: T("Find a cat that really needs something from your plan", "Find somebody who really needs a feature from your plan"), ok: x => x.s.right.length > 0, by: { inp: { cat: "otto", first: 6 }, acts: ["again", "show", "fix", "fix"] } },
    ],
    think: ["Before each new thing, ask: <b>who has told me that they need it?</b> If it was only you, let somebody try first.", "While somebody tries it, keep quiet and look where they stop. If you explain it to them, you hide the very thing that you wanted to see.", "Repair the first thing that's in the way, and let them try again. Behind it, the next one is waiting.", "Write down what stopped them and what you changed. That's your answer when somebody asks: \"What went wrong, and what did you do?\""],
    life: ["You've written down the way to your house. Give the note to somebody who has never been there, before you print it on forty invitations.", "A cook lets somebody taste the soup while there's still time to add salt.", "Before you knit the whole jumper, you knit a small square and measure it. Then you know if the size will be right."],
    map: [["The bare plank", "The first version (MVP): one job, no extras"], ["The plank lies in the grass", "The page runs only on your laptop"], ["You put it up", "A live link, sent to one real person"], ["The spot where the cat turns round", "The spot where people give up"], ["Paint, flag and bell", "Features that nobody has asked for (scope creep)"], ["A quiet night", "A day on which the page is used"], ["The box, the carpet, the ropes", "What went wrong and what you changed: your stories for an interview"]],
    limit: "The weekends, the nights and the list of what stops whom are invented, and a real repair can take an hour or a month. Somebody with patience can show you three things in one try. Others don't show you anything: they just don't come back, so ask them. And some things must be right before the first try: a plank that could break, or a page that shows other people's data. A secret link is enough for a washing machine, but not for private things.",
    pre: `WAY = {"mimi": ["high", "slip", "wobble"], "otto": ["high", "slip", "dark"], "luna": ["rain", "slip", "wobble", "bell"]}
HELPS = {"high": "box", "rain": "roof", "slip": "carpet", "wobble": "ropes", "dark": "lamp", "bell": "quiet"}
ONLY_WITH = {"slip": "paint", "bell": "bell"}
PLAN = ["paint", "flag", "lamp", "bell", "roof", "sign"]
class Weekends:
    def __init__(self, cat):
        self.cat, self.up, self.jobs, self.nights, self.known, self.stop = cat, False, [], [], [], None
    def look(self):
        self.stop = None
        for thing in WAY[self.cat]:
            there = thing not in ONLY_WITH or ONLY_WITH[thing] in self.jobs
            if there and HELPS[thing] not in self.jobs:
                self.stop = thing
                if thing not in self.known:
                    self.known.append(thing)
                break
    def show(self):
        self.up = True
        self.look()
    def work(self, job):
        self.jobs.append(job)
        if self.up:
            self.look()
        self.nights.append(self.up and self.stop is None)
    def left(self):
        return [k for k in PLAN if k not in self.jobs]
    def full(self):
        return len(self.jobs) == 8
    def result(self):
        return [7 * sum(self.nights), self.jobs, self.known]
def demo(cat, first):
    w = Weekends(cat)
    for k in PLAN[:first]:
        w.work(k)
    w.show()
    while not w.full():
        w.work(HELPS[w.stop] if w.stop else w.left()[0])
    return w
def play(cat, first, acts):
    w, own = demo(cat, first), False
    for a in acts:
        if a == "again" or not own or w.full():
            fresh_start = a in ("again", "fix") or own
            w, own = Weekends(cat), True
            if fresh_start:
                continue
        if a in ("show", "cat"):
            if not w.up:
                w.show()
        elif a == "rest":
            while w.up and not w.stop and not w.full():
                w.work("rest")
        elif a == "build":
            if w.left():
                w.work(w.left()[0])
        elif a == "fix":
            if w.stop:
                w.work(HELPS[w.stop])
        elif a[:2] == "f:":
            if a[2:] in w.known and HELPS[a[2:]] not in w.jobs:
                w.work(HELPS[a[2:]])
        elif a[2:] in w.left():
            w.work(a[2:])
    return w.result()`,
    py: ({ cat, first }, acts) => `play("${cat}", ${first}, ${JSON.stringify(acts)})`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [nights(s), s.jobs, s.known]; },
  });
})();
}
// ==== career.network ====
// Three messages in a small world of four circles: best friends all reach the same families, somebody from another circle reaches new ones, but only if the message gives them something to say.
(() => {
  // the four circles, how many families belong to each, and which of them needs somebody
  const CIRCLES = { class: [2], choir: [3, 1], club: [3, 0], street: [3, 2] }, NAMES = Object.keys(CIRCLES), ALL = 11;
  const LABEL = { class: ["Your class", "Your course"], choir: ["The choir", "Internship"], club: ["Swimming club", "Meetup"], street: ["Grandma's street", "Open source"] };
  // from: where you know them from. so: how well. seen: what they've seen of you, first in your message, then in their own words
  const PEOPLE = {
    Ines: { in: ["class"], near: true, she: "she", her: "her", pic: "woman" }, Paul: { in: ["class"], near: true, she: "he", her: "him", pic: "man" }, Samir: { in: ["class"], near: true, she: "he", her: "him", pic: "man" },
    Rosa: { in: ["choir"], she: "she", her: "her", pic: "oldwoman", from: ["from the choir", "from your internship"], so: ["You say hello to each other, and not much more", "You haven't talked for a year"], seen: ["for a year, you've locked up the choir room", "you repaired the export that failed every night"], says: ["has locked up our choir room for a year", "repaired our nightly export"] },
    Timo: { in: ["choir"], she: "he", her: "him", pic: "man", from: ["from the choir", "from your internship"], so: ["You say hello to each other, and not much more", "You haven't talked for a year"], seen: ["for a year, you've locked up the choir room", "you repaired the export that failed every night"], says: ["has locked up our choir room for a year", "repaired our nightly export"] },
    Uma: { in: ["club", "street"], she: "she", her: "her", pic: "woman", from: ["from the swimming club", "from the meetup"], so: ["You've talked twice, and only about the weather", "You've talked twice, and never for long"], seen: ["last summer, you had the key to the clubhouse", "you found two bugs in her open-source project"], says: ["had the key to our clubhouse all summer", "found two bugs in our project"] },
    Viktor: { in: ["street"], she: "he", her: "him", pic: "oldman", from: ["from your grandma's street", "from an open-source project"], so: ["You only see each other when you visit her", "You only know each other from messages"], seen: ["you once fed his fish for two weeks", "you found two bugs in the project"], says: ["fed my fish for two weeks", "found two bugs in our project"] },
  };
  const ORDER = Object.keys(PEOPLE), START = ["Ines", "Paul", "Rosa"], word = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"][n], Up = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const homes = c => Array.from({ length: CIRCLES[c][0] }, (_, i) => c + i), needs = h => NAMES.some(c => h === c + CIRCLES[c][1]), near = p => PEOPLE[p].near, both = f => ({ e: f(0), c: f(1) });
  const FAM = ["families", "teams"], ONE = ["family", "team"], SEEK = ["going away", "hiring"], invited = (n, v) => n === 1 ? ["an invitation", "an interview"][v] : `${word(n)} ${["invitations", "interviews"][v]}`;

  // The last sentence: why it came out like this
  function ending(s, L, note, v) {
    const N = L.filter(near), F = L.filter(p => !near(p)), one = F.length === 1, left = ALL - s.heard.length, they = one ? PEOPLE[F[0]].she : "they", them = one ? PEOPLE[F[0]].her : "them", twice = s.same.length ? ` ${and(s.same)} reached nobody new.` : "";
    if (!F.length) return `${N.length > 1 ? "Your friends" : N[0]} did all ${N.length > 1 ? "they" : PEOPLE[N[0]].she} could, but that only reached your own ${["class", "course"][v]}. The other nine ${FAM[v]} have never heard of you. Who could tell them?`;
    if (note === "short") return N.length ? `${N.length > 1 ? `${and(N.slice(1))} reached the same ${FAM[v]} as ${N[0]}` : `${N[0]} only reached your own ${["class", "course"][v]}`}. ${and(F)} could have reached others, but ${they} had nothing to tell them. So nine ${FAM[v]} still don't know you. What would you change?`
      : `Nobody has heard of you. ${and(F)} ${one ? "knows" : "know"} many ${FAM[v]}, but your message gave ${them} nothing to pass on. What would ${they} have to know?`;
    if (s.inv.length === 3) return `${left ? "" : `All eleven ${FAM[v]} have heard of you. `}Every ${ONE[v]} that needs somebody has invited you, and you hardly know the people who got you there.${twice || ` ${Up(word(L.length))} messages were enough, because each one went into a new circle.`}`;
    return `It wasn't a best friend who got you ${invited(s.inv.length, v)}. ${one ? "Somebody who hardly knows" : "People who hardly know"} you could do it, because your message said what ${they} had seen.${twice} ${Up(word(left))} ${FAM[v]} still don't know you.`;
  }

  PLAY({
    id: "career.network",
    name: { e: "Everyone is going on holiday. Who gives you their key?", c: "Who tells a team about you, and what can they say?" },
    story: { e: "When families go away, somebody has to feed the cat. You'd like to do it. But who gives their house key to a stranger?", c: "You're looking for a job. For the teams you're one CV among a hundred, unless somebody they know tells them about you." },
    second: ["Job search", "search"],
    task: { e: "See how far three messages travel. Then change the people or the message until a family invites you.", c: "See how far three messages travel. Then change the people or the message until you get an interview." },
    press: { e: "Press a person to write to them, or to take the message back. Press one of the two messages to choose it.", c: "Press a person to write to them, or to take the message back. Press one of the two messages to choose it." },
    watch: { e: "The houses. Which message brings your name to new ones, and which one brings it nowhere?", c: "The teams. Which message brings your name to new ones, and which one brings it nowhere?" },
    got({ asked, note }) {
      const N = asked.filter(near).length, F = asked.length - N;
      if (!F) return { e: "Your best friends would do anything for you, but they all know the same families. New ones are in other circles: near people you've sung, swum or worked with, and whom you hardly ever see.", c: "Your friends from the course would do anything for you, but they all know the same teams. New ones are in other circles: near people you once worked with, and whom you hardly ever see." };
      if (note === "full") return { e: "People who hardly know you got you invited. They know other families, and your message told them what to say: something that they'd seen themselves. That's why their word counted.", c: "People who hardly know you got you invited. They know other teams, and your message told them what to say: something that they'd seen themselves. That's why their word counted." };
      if (N) return { e: "Best friends know the same families, so soon nobody new hears of you. Somebody from another circle knows others, but can't say much about you. So it takes both: another circle, and words to pass on.", c: "Friends from one course know the same teams, so soon nobody new hears of you. Somebody from another circle knows others, but can't say much about you. So it takes both: another circle, and words to pass on." };
      return { e: "People from other circles can reach families that you've never met. But they know little about you. If your message doesn't say what you'd like and what they've seen of you, it stays where it is.", c: "People from other circles can reach teams that you've never met. But they know little about you. If your message doesn't say which job you mean and what they've seen of your work, it stays where it is." };
    },
    quiz: { q: { e: "You have time for one message a week, just to say hello. Who gets it, so that as many doors as possible stay open?", c: "You have time for one message a week, just to say hello. Who gets it, so that as many doors as possible stay open?" },
      opts: [{ e: "Your best friend: you can always count on her", c: "Your best friend at work: you can always count on her" }, { e: "Somebody from last year's course whom you never see", c: "Somebody from your last job whom you never see" }, { e: "Nobody: you write when you need something", c: "Nobody: you write when you need a job" }], a: 1,
      why: { e: "You see your best friend anyway. But you'll soon lose touch with last year's course, and then the way to everybody there is gone. And if you only write when you need something, people notice.", c: "You see your best friend at work anyway. But you'll soon lose touch with your last job, and then the way to everybody there is gone. And if you only write when you need a job, people notice." } },
    start: { asked: START, note: "short" },
    inputs: [
      { k: "asked", n: { e: "You write to (three at most)", c: "You write to (three at most)" }, t: "many", opts: ORDER.map(p => [p, p]) },
      { k: "note", n: { e: "Your message", c: "Your message" }, t: "pick", opts: [["short", { e: "Short", c: "Short" }], ["full", { e: "Full", c: "Full" }]] },
    ],
    check: ({ asked }) => asked.length > 3 ? "There's only time for three messages. First take one back: press somebody who gets one." : asked.length ? "" : "Write to at least one person.",
    tries: [
      { n: { e: "Your three best friends", c: "Three friends from your course" }, inp: { asked: ["Ines", "Paul", "Samir"], note: "full" } },
      { n: { e: "Three people you hardly know", c: "Three people you hardly know" }, inp: { asked: ["Rosa", "Timo", "Viktor"], note: "full" } },
    ],
    random(r) { const L = ORDER.map(p => [r(), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, r() < .75 ? 3 : 2); return { asked: ORDER.filter(p => L.includes(p)), note: r() < .7 ? "full" : "short" }; },
    hint: { e: "A full message says what you'd like, what they've seen of you, and that a no is fine.", c: "A full message names the job, says what they've seen of your work, and that a no is fine." },
    run({ asked, note }, add) {
      const L = ORDER.filter(p => asked.includes(p)), s = { sent: [], now: null, mode: "write", heard: [], fresh: [], inv: [], lost: [], same: [], got: {} }, asks = {};
      const say = (f, q) => add(null, s, f(0), f(1), q), once = (k, q) => asks[k] ? null : (asks[k] = 1, q);
      say(v => `${["There's a note with your number at the baker's, next to twenty others. But nobody gives their key to a name on a note", "Your CV is on a job site, next to a hundred others. But a CV can't say what it's like to work with you"][v]}. So tonight, you write to ${L.length > 1 ? `${word(L.length)} people who know you` : "one person who knows you"}.`);
      L.forEach((p, i) => {
        const x = PEOPLE[p], first = L[0], turn = !i ? L.length > 1 ? "First" : "Your only message goes to" : i === L.length - 1 && i > 1 ? "And last" : "Then", who = `${turn}${turn === "First" ? "," : ""} ${p}`, mate = L.slice(0, i).find(q => x.in.every(c => PEOPLE[q].in.includes(c)));
        s.sent.push(p); s.now = p; s.mode = "send"; s.fresh = [];
        // the letter arrives
        say(v => {
          const cl = ["class", "course"][v];
          if (x.near) return i ? `${who}. ${Up(x.she)}'s in your ${cl}, too, and ${x.she} would do anything for you.` : `${who}. You see each other every day in your ${cl}. ${Up(x.she)} knows what you're looking for and what you can do, so ${note === "short" ? "a short message is enough" : "the short message would have been enough"} for ${x.her}.`;
          const twin = mate ? `${Up(x.she)}'s in the same circle as ${mate}, and you don't know ${x.her} any better.` : `${x.so[v]}.`;
          return note === "full" ? `${who} ${x.from[v]}. ${twin} So your message ${["says what you'd like, and", "names the job, and says"][v]} what ${x.she} has seen: ${x.seen[v]}.` : `${who} ${x.from[v]}. ${twin} ${mate ? "" : `But ${x.she} knows ${FAM[v]} that you've never met.`}`.trim();
        });
        // nothing to pass on: it stops here
        if (!x.near && note === "short") {
          s.mode = "stop"; s.lost.push(p);
          return say(v => s.lost.length > 1 ? `${p} has the same two questions: ${["what exactly do you want", "which job do you mean"][v]}, and what could ${x.she} say about you? So ${x.she} leaves it for tomorrow, too.` : `${p} would like to help. But ${["what exactly do you want", "which job do you mean"][v]}? And what could ${x.she} say about you? ${Up(x.she)}'d have to work that out first. So ${x.she} leaves it for tomorrow, and then it's forgotten.`,
            once("stop", { q: both(v => `${p} reads: "${["I'm looking for something to do in the holidays", "I'm looking for a new job"][v]}. Can you help me?" What will ${x.she} probably do?`), opts: [{ e: `Tell everybody ${x.she} knows`, c: `Tell everybody ${x.she} knows` }, { e: "Leave it for tomorrow", c: "Leave it for tomorrow" }, { e: `Say no: ${x.she} hardly knows you`, c: `Say no: ${x.she} hardly knows you` }], a: 1, why: both(v => `${Up(x.she)}'d like to help, so ${x.she} won't say no. But ${x.she} can't pass this on as it is: ${x.she}'d have to ask you back first. That takes time, so it has to wait.`) }));
        }
        // it is passed on to everybody in the same circle
        s.fresh = x.in.flatMap(homes).filter(h => !s.heard.includes(h)); s.heard.push(...s.fresh); s.got[p] = s.fresh.length; s.mode = "tell"; const k = s.fresh.length, was = L.slice(0, i).find(q => PEOPLE[q].in.includes(x.in[0])); if (!k) s.same.push(p);
        say(v => {
          const cl = ["class", "course"][v];
          if (x.near && k) return `${p} asks everybody ${x.she} knows: that's your ${cl}. Two ${FAM[v]} hear of you, but neither is ${SEEK[v]}. And if one of them were, you'd probably have heard about it already.`;
          if (x.near) return i > 1 ? `${p} asks the same people once more. That makes ${word(i + 1)} messages, and only the first one has reached anybody.` : `${p} asks everybody ${x.she} knows. But ${first} has asked them all already! Your best friends are friends with each other, too, so they know the same people. Nobody new hears of you.`;
          if (!k) return `${p} passes it on, too. But ${was} has told everybody there already. So it isn't only like that with best friends: two people from the same circle reach the same ${FAM[v]}.`;
          return `Now ${p} has something to say: "I know somebody who ${x.says[v]}!" ${x.in.length > 1 ? `And ${x.she} says it in two circles. So one message reaches six ${FAM[v]}.` : `That's easy to pass on, so all three ${FAM[v]} around ${x.her} hear it.`}`;
        }, k ? null : once("same", { q: both(v => `${p} ${x.near ? `asks everybody ${x.she} knows, too` : "passes your message on, too"}. How many new ${FAM[v]} hear of you?`), opts: [x.near ? "Two more" : "Three more", "One more", "None"], a: 2, why: both(v => x.near ? `${first} and ${p} are friends with each other, too. They know the same ${FAM[v]}, and those have all heard it from ${first}.` : `${was} and ${p} are in the same circle. Every ${ONE[v]} there has heard it from ${was}.`) }));
        // somebody there needs you, and trusts the one who speaks for you
        const yes = s.fresh.filter(needs); if (!yes.length) return;
        s.mode = "invite"; s.fresh = yes; s.inv.push(...yes); const more = s.inv.length > yes.length, two = yes.length > 1;
        say(v => more ? `${two ? `Two of these ${FAM[v]} are` : `One of these ${FAM[v]} is`} ${SEEK[v]}, too, and there it's ${p}'s word that counts. So you get ${two ? "two more" : "one more"} ${v ? "interview" : "invitation"}${two ? "s" : ""}.`
          : `${two ? `Two of the ${FAM[v]} are` : `One of the ${FAM[v]} is`} ${SEEK[v]}. They've never met you. But they know ${p}, and ${x.she} only says what ${x.she} has seen. So they invite you${two && !v ? ", both of them" : ""}: ${["\"Come round and meet the cat!\"", `${two ? "two interviews" : "an interview"}. The rest is up to you.`][v]}`,
          once("invite", { q: both(v => `${two ? `Two of the ${FAM[v]} are` : `One of the ${FAM[v]} is`} ${SEEK[v]}. Why would they invite you, although they've never met you?`), opts: [{ e: "Nobody else has asked them", c: "Nobody else has applied" }, { e: `${p} is a close friend of yours`, c: `${p} is a close friend of yours` }, { e: `They trust what ${p} says about you`, c: `They trust what ${p} says about you` }], a: 2, why: both(v => `Anybody can write "I'm careful" ${["on a note", "in a CV"][v]}. But if ${p} says it and it isn't true, it falls back on ${x.her}. That's why ${x.her === "her" ? "her" : "his"} word counts, although you hardly know each other.`) }));
      });
      s.now = null; s.mode = "end"; s.fresh = []; say(v => ending(s, L, note, v));
      return [s.heard.length, s.inv.length];
    },
    draw(s, { inp: { asked, note }, code: C }) {
      const v = C ? 1 : 0, P = [], push = (...x) => P.push(...x), text = (k, x, y, t, cls) => push({ s: "text", k, x, y, v: t, cls }), small = (k, x, y, t, cls) => push({ s: "circle", k, x, y: y + 9, r: 0, v: t, cls });
      const wide = t => [...t].reduce((a, h) => a + ("ijl:,.!' ".includes(h) ? 3.6 : "ftr-?\"".includes(h) ? 5.2 : "mwMW".includes(h) ? 11 : /[A-Z]/.test(h) ? 8.8 : 7.3), 0);
      const round = (x, y, a, b) => Array.from({ length: 44 }, (_, i) => { const t = i * Math.PI / 22, f = q => Math.sign(q) * Math.abs(q) ** .8; return [x + a * f(Math.cos(t)), y + b * f(Math.sin(t))]; });
      const SHAPE = { class: [173, 216, 172, 42], choir: [54, 86, 54, 70], club: [178, 86, 66, 70], street: [280, 86, 66, 70] };
      const SPOT = { You: [173, 206], Ines: [80, 206], Paul: [126, 206], Samir: [220, 206], Rosa: [29, 114], Timo: [77, 114], Uma: [229, 108], Viktor: [292, 114] };
      const HOME = { class0: [35, 214], class1: [270, 214], choir0: [22, 50], choir1: [54, 38], choir2: [86, 50], club0: [132, 50], club1: [160, 36], club2: [188, 50], street0: [266, 42], street1: [296, 36], street2: [325, 50] };
      // a bubble with a point: up = the speaker is above it
      const bubble = (k, x, y, t, tx, up) => { const w = wide(t) + 14, m = Math.max(w / 2 + 1, Math.min(345 - w / 2, x)), a = m - w / 2, b = m + w / 2, h = 9.5, q = 4, c = Math.max(a + 9, Math.min(b - 9, tx)); push({ s: "poly", k: "b" + k, cls: "on", fill: "var(--card);fill-opacity:1", pts: up ? [[a + q, y - h], [c - 4, y - h], [tx, y - h - 6], [c + 4, y - h], [b - q, y - h], [b, y - h + q], [b, y + h - q], [b - q, y + h], [a + q, y + h], [a, y + h - q], [a, y - h + q]] : [[a + q, y - h], [b - q, y - h], [b, y - h + q], [b, y + h - q], [b - q, y + h], [c + 4, y + h], [tx, y + h + 6], [c - 4, y + h], [a + q, y + h], [a, y + h - q], [a, y - h + q]] }); text("w" + k, m, y, t); };
      const live = c => homes(c).some(h => s.heard.includes(h)), hot = c => s.now && PEOPLE[s.now].in.includes(c) && s.mode === "tell";
      for (const c of NAMES) { const [x, y, a, b] = SHAPE[c]; push({ s: "poly", k: "c-" + c, pts: round(x, y, a, b), cls: hot(c) ? "on" : live(c) ? "seen" : "" }); }
      // the way of each message: a straight line into another circle, an arc over the heads in your own
      for (const p of ORDER) if (asked.includes(p)) { const [x, y] = SPOT[p], cls = s.lost.includes(p) ? "bad" : s.now === p ? "on" : s.sent.includes(p) ? "seen" : "wait"; if (near(p)) { const d = Math.abs(x - 173), h = 5 + d / 11; push({ s: "poly", k: "l-" + p, open: true, cls, pts: Array.from({ length: 13 }, (_, i) => [173 + (x - 173) * i / 12, 188 - h * Math.sin(i * Math.PI / 12)]) }); } else push({ s: "line", k: "l-" + p, a: [173, 188], b: [x + (173 - x) * .05, y + 36], cls }); }
      for (const c of NAMES) for (const h of homes(c)) { const [x, y] = HOME[h], ok = s.inv.includes(h), k = s.heard.includes(h); if (k) push({ s: "circle", k: "o-" + h, x, y, r: 15, cls: ok ? "ok" : "seen", fill: ok ? "var(--okbg);fill-opacity:1" : "var(--acsoft);fill-opacity:1" }); push({ s: "pic", k: "h-" + h, pic: C ? "office" : "house", x, y, r: 21, cls: "" }); if (ok) push({ s: "pic", k: "k-" + h, pic: C ? "chat" : "cat", x: x + 12, y: y + 11, r: 17 }); }
      push({ s: "pic", k: "you", pic: "person", x: SPOT.You[0], y: SPOT.You[1], r: 29, v: "You" });
      for (const p of ORDER) { const [x, y] = SPOT[p], sel = asked.includes(p); push({ s: "pic", k: "p-" + p, pic: PEOPLE[p].pic, x, y, r: 27, v: p, tap: p, lbl: sel ? `${p} gets a message: take it back` : `Write to ${p}`, cls: s.now === p ? "on" : "" }); }
      asked.forEach((p, i) => { const [x, y] = SPOT[p], sent = s.sent.includes(p); push({ s: "pic", k: "e-" + p, pic: s.lost.includes(p) ? "hourglass" : "letter", x: sent ? x + 16 : 185 + i * 4, y: sent ? y - 16 : 191 - i * 3, r: 16 }); });
      small("n-class", 317, 172, LABEL.class[v]); small("n-choir", 54, 7, LABEL.choir[v]); small("n-club", 168, 7, LABEL.club[v]); small("n-street", 292, 7, LABEL.street[v]);
      if (s.now) {
        const [x, y] = SPOT[s.now], x0 = PEOPLE[s.now], up = y - 34;
        if (s.mode === "stop") bubble("p", x, up, "Maybe tomorrow...", x);
        if (s.mode === "tell") bubble("p", x, up, !s.fresh.length ? "They all know!" : x0.near ? ["Who needs somebody?", "Who's hiring?"][v] : "I know somebody!", x);
        if (s.mode === "invite") s.fresh.forEach((h, i) => bubble("h" + i, HOME[h][0], HOME[h][1] + 32, ["Come round!", "Let's talk!"][v], HOME[h][0], true));
      }
      [["short", "Short message:", "\"Can you help me?\""], ["full", "Full message:", "what, why me, a no is fine"]].forEach(([k, t, u], i) => { const x = i * 176, y = 268, on = note === k; push({ s: "poly", k: "m-" + k, pts: [[x, y], [x + 170, y], [x + 170, y + 40], [x, y + 40]], tap: k, lbl: `${t} ${u}`, cls: on ? "on" : "", fill: on ? "var(--acsoft);fill-opacity:1" : undefined }); if (on) push({ s: "pic", k: "mark", pic: "letter", x: x + 24, y: y + 13, r: 17 }); text("t-" + k, x + 88, y + 13, t); small("u-" + k, x + 85, y + 29, u); });
      const inv = s.inv.length, heard = s.heard.length;
      return [
        { t: "scene", k: "map", can: "Press a person or a message", x: [0, 346], y: [0, 310], h: 324, down: true, mw: 480, shapes: P, alt: `Four circles of people: ${NAMES.map(c => LABEL[c][v]).join(", ")}. Uma stands in two of them. ${heard} of ${ALL} ${FAM[v]} have heard of you, and you have ${inv ? invited(inv, v) : v ? "no interview" : "no invitation"}.` },
        { t: "vars", k: "sum", items: [["Heard of you", `${heard} of ${ALL}`], [C ? "Interviews" : "Invitations", inv, inv ? "ok" : ""]] },
        { t: "bars", k: "who", more: true, cap: C ? "New teams each message has reached" : "New families each message has reached", max: 6, items: asked.map(p => ({ k: p, n: p, v: s.got[p] || 0, show: s.got[p] === undefined ? s.lost.includes(p) ? "stopped" : "-" : s.got[p], cls: s.now === p ? "on" : "" })) },
      ];
    },
    tap(k, s, inp) { if (k === "short" || k === "full") inp.note = k; else inp.asked = ORDER.filter(p => p === k ? !inp.asked.includes(p) : inp.asked.includes(p)); return { inp }; },
    goals: [
      { n: { e: "Write to the same three people as at the start, but get an invitation", c: "Write to the same three people as at the start, but get an interview" }, ok: x => x.end && x.result[1] >= 1 && x.inp.asked.join() === START.join(), by: { inp: { asked: START, note: "full" } } },
      { n: { e: "Get all three invitations with only two messages", c: "Get all three interviews with only two messages" }, ok: x => x.end && x.result[1] === 3 && x.inp.asked.length === 2, by: { inp: { asked: ["Rosa", "Uma"], note: "full" } } },
      { n: { e: "Let all 11 families hear of you", c: "Let all 11 teams hear of you" }, ok: x => x.end && x.result[0] === ALL, by: { inp: { asked: ["Samir", "Timo", "Uma"], note: "full" } } },
    ],
    think: ["Write down the circles you've been in: school, courses, clubs, every job. One person from each usually reaches further than five from the same one.", "Before you send it, read it as the other person: <b>could I pass this on without asking back?</b> A good message says what you're looking for, what they've seen of you, and that a no is fine.", "If somebody has never seen you work, don't ask for a recommendation yet. Ask one question about their work, or for ten minutes to talk.", "Say hello when you don't need anything. Your best friends you see anyway. It's the others you lose touch with."],
    life: ["You're looking for a used drum kit: one message to the class, one to your cousin, one to the neighbour who plays in a band.", "A cat has run away. Tell the person who brings the post, and more streets hear about it than if you tell all your friends.", "Somebody asks you for a good dentist. You name the one you've been to yourself, and they trust you more than any advert."],
    map: [["A family that's going away", "A team with an open job"], ["Your note at the baker's, next to twenty others", "An application on a job site"], ["Your class: everybody knows everybody", "Your course: the same people and the same adverts"], ["Rosa from the choir, whom you hardly know", "Somebody you once worked with, and haven't talked to for a year"], ["Uma, who stands in two circles", "Somebody who knows people in several companies"], ["\"I know somebody who has locked up our choir room for a year\"", "A referral: somebody says what they've seen of your work"], ["What you'd like, what they've seen, and that a no is fine", "The job link, your CV, two lines on why you fit, and an easy way to say no"], ["\"Come round and meet the cat!\"", "The interview: from here on, it's up to you"]],
    limit: "Real circles overlap more, and people are harder to predict: some pass on even a vague message, and others don't answer a good one. The numbers are invented. And a recommendation only opens the door: the interviews are usually the same for everybody.",
    pre: `CIRCLES = {"class": ["Ines", "Paul", "Samir"], "choir": ["Rosa", "Timo"], "club": ["Uma"], "street": ["Uma", "Viktor"]}
NEEDS = {"class": [False, False], "choir": [False, True, False], "club": [True, False, False], "street": [False, False, True]}
def evening(asked, note):
    heard = set()
    for name in asked:
        if name in CIRCLES["class"] or note == "full":
            heard |= {c for c, people in CIRCLES.items() if name in people}
    return [sum(len(NEEDS[c]) for c in heard), sum(sum(NEEDS[c]) for c in heard)]`,
    py: ({ asked, note }) => `evening(${JSON.stringify(asked)}, "${note}")`,
  });
})();
// ==== career.process ====
// Three buyers who need two, four and six weeks: if all of them begin together, their offers never meet, and only counting backwards from one week brings all three onto the table at once.
(() => {
  const WHO = ["shop", "collector", "museum"], NEED = { shop: 2, collector: 4, museum: 6 }, PRICE = { shop: 60, collector: 90, museum: 75 }, LAST = 9;
  const NAME = { shop: ["the shop", "the small firm"], collector: ["the collector", "the mid-size firm"], museum: ["the museum", "the large firm"] };
  const TAG = { shop: ["Shop", "Small"], collector: ["Collector", "Mid-size"], museum: ["Museum", "Large"] }, FACE = { shop: ["shop", "house"], collector: ["woman", "office"], museum: ["bank", "city"] };
  const AWAY = { shop: ["the owner is away", "an interviewer is away"], collector: ["she's away on a trip", "an interviewer is away"], museum: ["the director is away", "an interviewer is away"] };
  const MAIL = ["letter", "application"], HEAD = { shop: "The shop's owner", collector: "The collector", museum: "The museum's director" };
  // what they do, week by week, after your letter: a drawing and a few words for each view
  const ROUNDS = {
    shop: [["magnifier", "sends somebody to look at it"], ["code", "holds the technical screen"]],
    collector: [["call", "phones you"], ["call", "holds the recruiter screen"], ["magnifier", "comes to look at it"], ["code", "holds the technical screen"], ["brain", "thinks it over"], ["people", "invites you to the onsite loop"]],
    museum: [["call", "phones you"], ["call", "holds the recruiter screen"], ["magnifier", "sends somebody to look at it"], ["code", "holds the technical screen"], ["people", "sends three experts"], ["people", "invites you to the onsite loop"], ["log", "writes a report"], ["log", "compares all the notes in the debrief"], ["boss", "shows the report to the director"], ["queue", "asks the hiring committee"]],
  };
  const round = (x, i, v) => ROUNDS[x][(i - 1) * 2 + v];
  const num = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"][n], weeks = n => `${num(n)} week${n === 1 ? "" : "s"}`, up = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const name = (x, v) => NAME[x][v], names = (L, v) => and(L.map(x => name(x, v))), money = x => "£" + PRICE[x], both = f => ({ e: f(0), c: f(1) }), top = L => L.reduce((a, b) => PRICE[b] > PRICE[a] ? b : a);

  // When does each offer come? r0: without your two questions, r: with them. most: how many lie on the table together at best, and in which week
  function facts({ talk, late, ...st }) {
    const ask = talk === "ask", r0 = {}, r = {}; for (const x of WHO) r0[x] = st[x] + NEED[x] + (late === x ? 1 : 0);
    const first = Math.min(...WHO.map(x => r0[x])), keep = ask ? 2 : 1; for (const x of WHO) r[x] = ask && r0[x] > first ? r0[x] - 1 : r0[x];
    let most = 0, best = 0; for (let w = 1; w <= LAST + 1; w++) { const n = WHO.filter(x => r[x] <= w && w < r[x] + keep).length; if (n > most) { most = n; best = w; } }
    return { st, ask, late, r0, r, first, keep, most, best };
  }
  // What is true in week w. asked: you have put your two questions
  function at(F, w, asked) {
    const R = asked ? F.r : F.r0, K = asked ? F.keep : 1;
    return { R, K, fresh: WHO.filter(x => R[x] === w), valid: WHO.filter(x => R[x] <= w && w < R[x] + K), gone: WHO.filter(x => R[x] + K === w), past: WHO.filter(x => R[x] + K <= w), later: WHO.filter(x => R[x] > w), starts: WHO.filter(x => F.st[x] === w), held: WHO.filter(x => x === F.late && F.st[x] + NEED[x] === w && R[x] > w) };
  }

  // The sentences for one week: what happens, and why
  function week(F, w, v) {
    const asked = F.ask && w > F.first, { R, K, fresh, valid, gone, past, later, starts, held } = at(F, w, asked), T = [], still = valid.filter(x => !fresh.includes(x));
    const n = x => name(x, v), N = L => names(L, v), S = x => up(n(x)), x = fresh[0], z = later[0], quick = asked && x && F.r0[x] > F.first, began = Math.min(...WHO.map(y => F.st[y])) < w;
    const missing = y => starts.includes(y) ? "" : `But ${n(y)} ${F.st[y] > w ? `hasn't even got your ${MAIL[v]} yet` : "isn't finished yet"}.`, delay = held.length ? `${S(held[0])} should have decided this week${fresh.length ? ", too" : ""}, but ${AWAY[held[0]][v]}: that takes one week more.` : "";
    if (fresh.length) {
      const only = valid.length === 1 && !past.length;
      T.push(fresh.length === 3 ? ["All three offers come in the same week: £60, £90 and £75.", "All three offers come in the same week."][v]
        : fresh.length === 2 ? [`Two offers at once: ${fresh.map(y => `${money(y)} from ${n(y)}`).join(" and ")}.`, `Two offers at once: one from ${n(x)}, one from ${n(fresh[1])}.`][v]
          : quick && x === F.late ? [`${HEAD[x]} is away, but knows about your other offer and decides by phone: ${money(x)}.`, `An interviewer is away. But ${n(x)} knows about your offer, finds somebody else, and makes its own this week.`][v]
            : `${[`${S(x)} offers you ${money(x)}`, `${S(x)} makes you an offer`][v]}${quick ? ", one week sooner than planned" : only ? ", but only for this week" : ""}.`);
      if (valid.length === 3) T.push(still.length ? `${up(N(still))} ${still.length > 1 ? "are" : "is"} still waiting for your answer, so all three are on your table.` : "", ["Now you can lay them next to each other, and you see at once which one is best.", "Now you can lay them next to each other: the pay, the team, and what you'd learn there."][v]);
      else if (valid.length === 2) T.push(still.length ? `${S(still[0])}'s ${v ? "offer" : money(still[0])} is still on your table, so you can compare these two.` : `You can compare these two${v ? "" : `, and ${money(top(valid))} is better`}.`, delay || (later.length ? missing(z) : `But ${n(past[0])}'s offer is gone already.`));
      else if (only) T.push(F.ask ? delay ? "" : "You'd like to compare first, and the other two aren't finished yet." : `${["Is that a lot?", "Is it a good one?"][v]} You'd like to compare first, so you don't say yes.`, delay);
      else if (delay) T.push(delay, "By then, this offer will be gone, too.");
      else if (later.length) {
        const y = top(past); T.push([PRICE[x] > PRICE[y] ? `That's more than ${n(y)}'s ${money(y)} was. But is it more than ${n(z)}'s?` : `${S(y)}'s ${money(y)} was more, but it's gone. And how much will ${n(z)} offer?`, `Is it better than ${n(z)}'s?`][v], R[z] >= w + K ? "When you find out, this offer will be gone, too." : starts.length ? "" : "You'll find out next week, and this offer will still be good.");
      } else T.push(`Now you know all three${[" prices", ""][v]}, but the other two are gone${F.late !== "nobody" && !F.ask && gone.length ? ": you didn't ask anybody to wait" : ""}. You can only say yes or no to this one.`);
    } else {
      if (gone.length) T.push(gone.length > 1 ? `The two offers lasted ${weeks(K)}, and now they're gone.` : `${S(gone[0])}'s offer lasted ${weeks(K)}, and now it's gone.`);
      if (still.length > 1) T.push("Both offers are still on your table, because you asked for time.", missing(z)); else if (still.length) T.push(`${S(still[0])}'s offer is still on your table, because you asked for time.${starts.length ? "" : " But nobody else is ready yet."}`);
      T.push(delay);
    }
    if (starts.length) T.push(...letters(F, w, v, began, asked, T.some(Boolean)));
    else if (!fresh.length && !still.length && !held.length) T.push(...rounds(F, w, v, R, asked, gone.length > 0));
    return `Week ${w}. ${T.filter(Boolean).join(" ")}`;
  }
  // Somebody gets your letter this week
  function letters(F, w, v, began, asked, more) {
    const L = WHO.filter(x => F.st[x] === w), N = names(L, v), x = L[0], one = L.length === 1, sure = F.late === "nobody", her = x === "collector" && !v;
    if (!began) return L.length === 3 ? [`All three get your ${MAIL[v]}. Now you can only wait: each of them decides how long it takes.`]
      : L.includes("museum") ? [`${up(N)} ${one ? `gets your ${MAIL[v]}` : `get your ${MAIL[v]}s`} first.`, one ? "It takes the longest, so the other two can wait." : L.includes("shop") ? `But ${name("shop", v)} is the quickest of all: it could have waited.` : `${up(name("shop", v))} is the quickest of all, so it can wait.`]
        : [`${up(N)} ${one ? `gets your ${MAIL[v]}` : `get your ${MAIL[v]}s`} first.`, one ? `In week ${F.st[x] + NEED[x]} you should have ${her ? "her" : "its"} offer.` : "", `But ${name("museum", v)} takes the longest, and it hasn't even begun.`];
    if (asked) return [`Now you ${["write", "apply"][v]} to ${N}${more ? ", too," : ""} and mention your offer: so it takes ${and(L.map(y => num(NEED[y] - 1)))} week${L.length > 1 || NEED[x] > 2 ? "s" : ""} instead of ${and(L.map(y => num(NEED[y])))}.`];
    const when = [...new Set(L.map(y => w + NEED[y]))], same = WHO.filter(y => !L.includes(y) && F.st[y] + NEED[y] === when[0]), run = WHO.filter(y => F.st[y] < w && F.r0[y] > w).sort((a, b) => F.r0[b] - F.r0[a])[0];
    if (!one) return [`${more ? "And" : "Now"} ${N} get your ${MAIL[v]}s: that takes them ${and(L.map(y => num(NEED[y])))} weeks, until week${when.length > 1 ? "s" : ""} ${when.join(" and ")}.`];
    if (more) return [`And ${N} gets your ${MAIL[v]}: ${weeks(NEED[x])} from now is week ${when[0]}.`];
    return [`Now ${N} gets your ${MAIL[v]}. ${up(weeks(NEED[x]))} from now is week ${when[0]}${same.length ? `, and that's when ${names(same, v)} should decide, too` : ""}.`, !same.length && run ? `${up(name(run, v))} should decide in week ${F.st[run] + NEED[run]}.` : ""];
  }
  // A week in which nothing is decided: what each of them is doing, and how long it will take
  function rounds(F, w, v, R, asked, lost) {
    const busy = WHO.filter(x => F.st[x] < w && w - F.st[x] < NEED[x] && R[x] > w), plan = x => asked ? R[x] : F.st[x] + NEED[x], n = x => name(x, v), wait = WHO.filter(x => F.st[x] > w), D = [];
    if (!busy.length) return lost ? ["Your table is empty."] : [];
    for (const x of busy) { const t = round(x, w - F.st[x], v)[1], d = D.find(e => e[1] === t); if (d) d[0].push(x); else D.push([[x], t]); }
    const twin = D.some(d => d[0].length > 1), parts = D.map(([L, t]) => `${n(L[0])} ${t}${L.length > 1 ? `, and so does ${n(L[1])}` : ""}`), text = twin ? parts.map(up).join(". ") : up(parts.length === 2 ? parts.join(", and ") : and(parts)), when = [...new Set(busy.map(plan))], next = busy.filter(x => plan(x) === w + 1), slow = busy.filter(x => plan(x) > w + 1), x = busy[0];
    if (lost) return [`${text}.`, "Nobody is ready yet, so your table is empty."];
    if (busy.length === 1) return [`${text}.`, `${x === "collector" && !v ? "She" : "It"} should decide ${when[0] === w + 1 ? "next week" : `in week ${when[0]}`}${!wait.length ? "." : wait.every(y => w + 1 + NEED[y] <= when[0]) ? `, so ${wait.length > 1 ? `nobody else needs your ${MAIL[v]} yet` : `${n(wait[0])} can still wait`}.` : wait.includes("museum") ? `. But ${n("museum")} takes the longest, and it hasn't even begun.` : "."}`];
    return [`${text}.`, when.length === 1 ? `They should ${busy.length === 2 ? "both" : "all"} decide ${when[0] === w + 1 ? "next week" : `in week ${when[0]}`}.` : next.length ? `${up(names(next, v))} should decide next week, ${slow.length > 1 ? "the other two need" : `${n(slow[0])} needs`} longer.` : `${up(busy.map((y, i) => i ? `${n(y)} in week ${plan(y)}` : `${n(y)} should decide in week ${plan(y)}`).join(", "))}.`];
  }

  // Two offers were together: how many weeks away was the third, and what would have helped?
  function gap({ r, keep, best }, v) {
    const here = x => r[x] <= best && best < r[x] + keep, two = WHO.filter(here), x = WHO.find(y => !here(y)), end = Math.min(...two.map(y => r[y])) + keep - 1, begin = Math.max(...two.map(y => r[y]));
    return r[x] > end ? [`${name(x, v)}'s came ${weeks(r[x] - end)} too late`, "The other two could have waited."] : [`${name(x, v)}'s was gone ${weeks(begin - (r[x] + keep - 1))} too early`, `${up(name(x, v))} could have waited.`];
  }
  // The last sentence: why it came out like this
  function ending(F, v) {
    const { st, ask, late, r0, r, first, most } = F, same = new Set(WHO.map(x => st[x])).size === 1, N = L => names(L, v), swapped = st.shop < st.museum || st.collector < st.museum || st.shop < st.collector;
    if (most === 3) return !ask ? `Nobody hurried for you. You only chose when to ${["write", "apply"][v]}: first to the one who takes the longest, last to the quickest. That's counting backwards, from the week in which you want to compare.`
      : new Set(WHO.map(x => r0[x])).size === 1 ? "Your plan had brought all three together already, so you didn't need your two questions. But if somebody is a week late one day, you'll be glad to have them."
        : late !== "nobody" ? `${up(name(late, v))} was a week late, and your plan still worked, because you had asked for time. Each question wins you one week. For more than that, you need the plan.`
          : "Your plan brought the three offers close together, and your two questions did the rest: each of them wins you one week. For more than that, you need the plan.";
    if (!ask && late !== "nobody" && most === 2 && new Set(WHO.map(x => st[x] + NEED[x])).size === 1) return `Your plan was right, and then ${name(late, v)} was a week late. That happens a lot. It's what the two questions are for: "One more week?" and "Can you decide sooner?"`;
    const tail = ask ? " Your two questions won you a week each time, and that wasn't enough." : "";
    if (most === 2) { const [what, help] = gap(F, v); return `You could compare two offers, but never all three: ${what}.${tail} ${same ? "The same start doesn't mean the same end: the quick ones could have waited." : help} Which week would you change?`; }
    return `Three good offers, and never two in the same week.${tail} ${same ? `They decide how long it takes. But you decide when you ${["write to them", "apply"][v]}, and the quick ones could have waited. Press a later week for them.` : swapped ? `You ${["wrote", "applied"][v]} to a quick one before a slower one, and that pulls their offers even further apart. Who should begin?` : "Choose one week for all three offers, and count backwards from there."}`;
  }

  PLAY({
    id: "career.process",
    name: { e: "Three offers for one painting. Why can't you compare them?", c: "Three firms, three offers. Why can't you compare them?" },
    story: { e: "An old painting from the attic, and three who'd like to have it. Each one takes their own time, and no offer waits for long.", c: "Three firms want to get to know you. Each one takes its own time, and no offer waits for long." },
    second: ["Job search", "search"],
    task: { e: "Go through the weeks. Then choose when to write to whom, until all three offers lie on your table at once.", c: "Go through the weeks. Then choose when to apply where, until you have all three offers at once." },
    press: { e: "Press a week in a row: that's when you write to them. Press one of the two cards to ask for time, or not.", c: "Press a week in a row: that's when you apply there. Press one of the two cards to ask for time, or not." },
    watch: { e: "The green boxes: those are the offers. Is there a week in which all three have one?", c: "The green boxes: those are the offers. Is there a week in which all three have one?" },
    got(inp) {
      const F = facts(inp);
      if (F.most === 3) return { e: `You can't change how long somebody takes, but you can choose when they begin: the slowest first, the quickest last. Then all the offers can come together${F.ask ? ". And each of your two questions wins you one more week." : ", and you can compare them."}`, c: `You can't change how long a firm takes, but you can choose when you apply: to the slowest first, to the quickest last. Then all the offers can come together${F.ask ? ". And each of your two questions wins you one more week." : ", and you can compare them."}` };
      return { e: "Everybody takes their own time, and an offer doesn't wait. So offers only come together if you plan it: choose one week, count backwards from there, and write to the slowest first.", c: "Every firm takes its own time, and an offer doesn't wait. So offers only come together if you plan it: choose one week, count backwards from there, and apply to the slowest first." };
    },
    quiz: { q: { e: "Another buyer writes today. She decides within one week. Your other offers come in five weeks. What do you answer?", c: "Another firm writes today. It decides within one week. Your other offers come in five weeks. What do you answer?" },
      opts: [{ e: "Come today: the sooner, the better", c: "Let's start today: the sooner, the better" }, { e: "Gladly, but could we start in four weeks?", c: "Gladly, but could we start in four weeks?" }, { e: "Sorry, you're too late", c: "Sorry, you're too late" }], a: 1,
      why: { e: "If she starts today, her offer is long gone when the others come. If she starts in four weeks, it lies right next to them. You can't choose how long somebody takes, but you can ask to begin later.", c: "If it starts today, its offer is long gone when the others come. If it starts in four weeks, it lies right next to them. You can't choose how long a firm takes, but you can ask to begin later." } },
    start: { shop: 1, collector: 1, museum: 1, talk: "wait", late: "nobody" },
    inputs: [
      ...WHO.map(x => ({ k: x, n: { e: `You write to ${NAME[x][0]} in week`, c: `You apply to ${NAME[x][1]} in week` }, t: "num", min: 1, max: LAST - NEED[x] })),
      { k: "talk", n: { e: "When an offer comes", c: "When an offer comes" }, t: "pick", opts: [["wait", { e: "You just wait", c: "You just wait" }], ["ask", { e: "You ask for time", c: "You ask for time" }]] },
      { k: "late", n: { e: "Who takes a week longer", c: "Who takes a week longer" }, t: "pick", opts: [["nobody", { e: "Nobody", c: "Nobody" }], ...WHO.map(x => [x, { e: TAG[x][0], c: TAG[x][1] }])] },
    ],
    fix(inp, k) { if (k === "late") for (const x of WHO) inp[x] = Math.min(inp[x], LAST - NEED[x] - (inp.late === x ? 1 : 0)); return inp; },
    check({ talk, late, ...st }) {
      const i = WHO.findIndex(x => st[x] + NEED[x] + (late === x ? 1 : 0) > LAST), need = NEED[WHO[i]] + (late === WHO[i] ? 1 : 0);
      return i < 0 ? "" : `${["First", "Second", "Third"][i]} row: that takes ${need} weeks, so the offer would come after week ${LAST}. Choose week ${LAST - need} or an earlier one.`;
    },
    tries: [
      { n: { e: "The quickest one first", c: "The quickest one first" }, inp: { shop: 1, collector: 2, museum: 3, talk: "wait", late: "nobody" } },
      { n: { e: "Same start, but you ask for time", c: "Same start, but you ask for time" }, inp: { shop: 1, collector: 1, museum: 1, talk: "ask", late: "nobody" } },
    ],
    random(r) {
      const late = r() < .3 ? WHO[Math.floor(r() * 3)] : "nobody", goal = 7 + Math.floor(r() * 3), inp = { talk: r() < .5 ? "ask" : "wait", late };
      for (const x of WHO) { const max = LAST - NEED[x] - (late === x ? 1 : 0), off = r() < .5 ? 0 : r() < .5 ? -1 : r() < .5 ? 1 : -2; inp[x] = Math.max(1, Math.min(max, goal - NEED[x] + off)); }
      return { shop: inp.shop, collector: inp.collector, museum: inp.museum, talk: inp.talk, late };
    },
    hint: { e: "An offer lasts one week, or two if you ask for time.", c: "An offer lasts one week, or two if you ask for time." },
    run(inp, add) {
      const F = facts(inp), { st, ask, late, r0, r, first, keep, most, best } = F, s = { w: 0, asked: false, end: false }, say = (f, q) => add(null, s, f(0), f(1), q), quiet = late === "nobody";
      const order = WHO.slice().sort((a, b) => st[a] - st[b]), equal = new Set(WHO.map(x => st[x])).size === 1, from = st[order[0]], group = []; for (const x of order) { const g = group.find(h => h[0] === st[x]); if (g) g[1].push(x); else group.push([st[x], [x]]); }
      say(v => `${["You can sell the old painting only once. A shop, a collector and a museum would like to look at it first: that takes them two, four and six weeks.", "You can take only one job. A small, a mid-size and a large firm want to get to know you first: that takes them two, four and six weeks."][v]} ${equal ? [`You write to all three in week ${from}: the same start for everybody, that's only fair.`, `You apply to all three in week ${from}: the same start for everybody, that sounds sensible.`][v] : `You ${["write", "apply"][v]} ${and(group.map(([w, L]) => `to ${names(L, v)} in week ${w}`))}.`}${ask ? " And when an offer comes, you'll ask for time." : ""}`);
      let q = null;
      if (!ask && quiet) {
        const come = WHO.map(x => r0[x]).sort((a, b) => a - b), opts = most === 3 ? [`In week ${Math.max(...WHO.map(x => st[x]))}`, `In week ${best}`, "In no week"] : [`In week ${come[0]}`, `In week ${come[2]}`, "In no week"];
        q = { q: { e: "Each offer lasts for one week only. In which week can you lay all three next to each other?", c: "Each offer lasts for one week only. In which week can you lay all three next to each other?" }, opts, a: most === 3 ? 1 : 2,
          why: most === 3 ? { e: `Letter plus duration: ${WHO.slice().reverse().map(x => `${st[x]} + ${NEED[x]}`).join(", ")}. That's week ${best} every time.`, c: `Application plus duration: ${WHO.slice().reverse().map(x => `${st[x]} + ${NEED[x]}`).join(", ")}. That's week ${best} every time.` } : both(() => `${equal ? "The same start isn't the same end. " : ""}The offers come in weeks ${and(come.filter((x, i) => come.indexOf(x) === i).map(String))}, and each one lasts for that week only.`) };
      }
      for (let w = from; ; w++) {
        const A = at(F, w, ask && w > first); s.w = w; s.asked = ask && w > first;
        if (!q && !ask && w === first && A.fresh.length === 1) q = { q: both(v => [`${up(name(A.fresh[0], 0))} offers you ${money(A.fresh[0])}, but only for this week. The other two aren't finished yet. Is ${money(A.fresh[0])} a good price?`, `${up(name(A.fresh[0], 1))} makes you an offer, but only for this week. The other two aren't finished yet. Is it a good one?`][v]), opts: [{ e: "Yes: better than nothing", c: "Yes: a job is a job" }, { e: "No: the first price is always low", c: "No: the first offer is always low" }, { e: "You can't tell yet", c: "You can't tell yet" }], a: 2,
          why: { e: "A price is only high or low next to another one. And when the next offer comes, this one is gone.", c: "Good compared with what? You don't know the other two yet. And when the next one comes, this one is gone." } };
        if (!q && !ask && late !== "nobody" && w > first && A.fresh.length === 1 && A.fresh[0] === late && A.gone.length) q = { q: both(v => `${up(name(late, v))} needs one week more, and ${A.gone.length > 1 ? "your two offers last" : "your offer lasts"} for this week only. What would help you now?`), opts: [{ e: "Nothing: the plan is broken", c: "Nothing: the plan is broken" }, { e: "To ask for one more week", c: "To ask for one more week" }, { e: "To take an offer quickly", c: "To take an offer quickly" }], a: 1,
          why: { e: "A week isn't much to ask for, and somebody who really wants the painting will usually wait that long. Asking politely rarely does any harm.", c: "A week isn't much to ask for, and a firm that really wants you will usually wait that long. Asking politely rarely does any harm." } };
        say(v => week(F, w, v), q); q = null;
        if (ask && w === first && A.later.length) {
          s.asked = true; const B = at(F, w, true), now = B.fresh.filter(x => !A.fresh.includes(x)), one = A.fresh.length === 1, win = x => `${r[x]} and ${r[x] + 1}`;
          // only those who have your letter already can hurry. Whoever gets it later will read about the offer in it
          const here = A.later.filter(x => st[x] <= w), soon = A.later.find(x => st[x] > w), fast = v => here.length > 1 ? "the other two if they can decide sooner" : `${name(here[0], v)} if ${here[0] === "collector" && !v ? "she" : "it"} can decide sooner`;
          say(v => `${one ? `You ask two things. ${up(name(A.fresh[0], v))}: "May I have one more week?" ${here.length > 1 ? "The other two" : up(name(here[0], v))}: "I have an offer. Can you decide sooner?" They ${here.length > 1 ? "all" : "both"} say yes` : `You ask ${names(A.fresh, v)} for one more week. And you tell ${name(A.later[0], v)} that you have two offers: "Can you decide sooner?" They all say yes`}, and that wins you one week each time.${soon ? ` ${up(name(soon, v))} will read about your offer in your ${MAIL[v]}.` : ""}${now.length ? ` So ${names(now, v)} ${now.length > 1 ? "decide" : "decides"} this week already${v ? "" : `: ${and(now.map(money))}`}.` : ""}${B.valid.length === 3 ? " Now all three offers are on your table." : ""}`,
            !quiet && st[late] + NEED[late] > first ? null : { q: both(v => `You ask ${names(A.fresh, v)} for one more week, and ${fast(v)}.${soon ? ` Later, you tell ${name(soon, v)}, too.` : ""} That wins you one week each time. Is it enough for all three at once?`), opts: one ? ["Yes, for all three", "Only for two at once", "No, not even for two"] : ["Yes, for all three", "No, only for these two"], a: one ? 3 - most : most === 3 ? 0 : 1,
              why: both(v => `${WHO.slice().sort((a, b) => r[a] - r[b]).map((x, i) => i ? `${name(x, v)}'s in weeks ${win(x)}` : `${up(name(x, v))}'s offer is now on your table in weeks ${win(x)}`).join(", ")}.`) });
        }
        const Z = at(F, w, ask && w >= first); if (w >= first && (Z.valid.length === 3 || !Z.later.length)) break;
      }
      s.end = true; const planned = new Set(WHO.map(x => st[x] + NEED[x])).size === 1;
      say(v => ending(F, v), most === 3 ? !ask ? { q: both(v => [`Nobody hurried. Why ${late === "nobody" ? "are" : "were"} all three ready in the same week?`, `Nobody hurried. Why ${late === "nobody" ? "are" : "were"} all three ready in the same week?`][v]), opts: [{ e: "You were lucky", c: "You were lucky" }, { e: "You wrote to the slowest one first", c: "You applied to the slowest one first" }, { e: "You wrote to the best one first", c: "You applied to the best one first" }], a: 1, why: both(v => `${up(name("museum", v))} needs the most time, so it had to begin first. ${up(name("shop", v))} needs the least, so it could wait until the end.`) }
          : quiet ? null : { q: both(v => `${up(name(late, v))} was a week late. What saved your plan?`), opts: ["Luck", "Asking for time", "The best price"].map((e, i) => ({ e, c: i === 2 ? "Being the best candidate" : e })), a: 1, why: { e: "If the others wait one more week, or if the last one decides a week sooner, a late week does no harm. Your two questions do exactly that.", c: "If the others wait one more week, or if the last one decides a week sooner, a late week does no harm. Your two questions do exactly that." } }
        : planned && !quiet ? null : st.museum < st.collector && st.museum < st.shop ? { q: both(v => `${up(name("museum", v))} takes six weeks, ${name("shop", v)} two. You want both offers in the same week. How many weeks after ${name("museum", v)} does ${name("shop", v)} begin?`), opts: ["Two", "Four", "Six"], a: 1, why: both(v => `Six minus two is four: ${name("shop", v)} begins four weeks later, and then both of them end in the same week.`) }
          : { q: both(v => `You want all three offers in the same week. Who gets your ${MAIL[v]} first?`), opts: [{ e: "The shop: it answers fastest", c: "The small firm: it answers fastest" }, { e: "The museum: it takes the longest", c: "The large firm: it takes the longest" }, { e: "All three at once: that's fair", c: "All three at once: that's fair" }], a: 1, why: both(v => `Count backwards from the week in which you want to compare. ${up(name("museum", v))} needs six weeks, so it has to begin first, and the quick ones can wait.`) });
      return [most, best];
    },
    draw(s, { inp, code: C }) {
      const v = C ? 1 : 0, F = facts(inp), P = [], push = (...x) => P.push(...x), text = (k, x, y, t, cls) => push({ s: "text", k, x, y, v: t, cls }), small = (k, x, y, t, cls) => push({ s: "circle", k, x, y: y + 9, r: 0, v: t, cls });
      const X0 = 57, W = 32, X = w => X0 + (w - 1) * W, Y = i => 19 + i * 58, box = (a, b, y, h) => [[a, y], [b, y], [b, y + h], [a, y + h]], asked = s.asked, A = at(F, s.w, asked), all = A.valid.length === 3 && s.w > 0;
      if (s.w) push({ s: "poly", k: "now", pts: box(X(s.w) - 1, X(s.w) + W + 1, 0, 192), cls: all ? "ok" : "", fill: all ? "var(--okbg);fill-opacity:1" : "var(--acsoft);fill-opacity:1", line: all ? undefined : "none" });
      small("wk", 27, 8, "Week"); for (let w = 1; w <= LAST; w++) (w === s.w ? text : small)("w" + w, X(w) + W / 2, w === s.w ? 9 : 8, String(w));
      WHO.forEach((x, i) => {
        const y = Y(i), st = F.st[x], ready = A.R[x], gone = s.w >= ready + A.K, came = s.w > 0 && s.w >= ready, more = x === F.late && s.w >= st + NEED[x] && ready > st + NEED[x];
        push({ s: "pic", k: "f-" + x, pic: FACE[x][v], x: 27, y: y + 12, r: 25 }); small("n-" + x, 27, y + 33, TAG[x][v]); small("d-" + x, 27, y + 46, `${NEED[x] + (more ? 1 : 0)} weeks`);
        for (let w = 1; w <= LAST; w++) { const i = w - st, on = w >= st && w <= s.w && w < ready; push({ s: "poly", k: `c-${x}-${w}`, pts: box(X(w) + 1.5, X(w) + W - 1.5, y + 3, 36), cls: on ? w === s.w ? "on" : "seen" : w === st ? "wait" : "", line: on || w === st ? undefined : "color-mix(in srgb,var(--inbd) 60%,transparent)", tap: `${x}-${w}`, lbl: v ? `Apply to ${NAME[x][1]} in week ${w}` : `Write to ${NAME[x][0]} in week ${w}` });
          if (on || w === st) push({ s: "pic", k: `r-${x}-${i}`, pic: !i ? v ? "paper" : "letter" : i >= NEED[x] ? "hourglass" : round(x, i, v)[0], x: X(w) + W / 2, y: y + 21, r: 21 }); }
        if (came) {
          const end = Math.min(LAST + 1, ready + A.K), m = (X(ready) + X(end)) / 2; push({ s: "poly", k: "o-" + x, pts: box(X(ready) + 1.5, X(end) - 1.5, y + 3, 36), cls: gone ? "wait" : "ok", line: gone ? "var(--inbd)" : undefined, fill: gone ? "var(--card);fill-opacity:1" : "var(--okbg);fill-opacity:1" });
          if (v) push({ s: "pic", k: "p-" + x, pic: "certificate", x: m, y: y + 21, r: 21, cls: "" }); else (gone ? small : text)("p-" + x, m, y + 21, money(x)); if (gone) push({ s: "line", k: "x-" + x, a: [m - 13, y + 34], b: [m + 13, y + 8], line: "var(--bad);stroke-width:2" });
        }
      });
      [["wait", "You just wait", "an offer lasts one week"], ["ask", "You ask for time", "one more week? any sooner?"]].forEach(([k, t, u], i) => { const x = i * 176, y = 202, on = inp.talk === k; push({ s: "poly", k: "m-" + k, pts: box(x, x + 170, y, 40), tap: k, lbl: `${t}: ${u}`, cls: on ? "on" : "", fill: on ? "var(--acsoft);fill-opacity:1" : undefined }); text("t-" + k, x + 85, y + 13, t); small("u-" + k, x + 85, y + 29, u); });
      const best = s.end ? F.most : s.w ? Math.max(...Array.from({ length: s.w }, (_, i) => at(F, i + 1, asked).valid.length)) : 0;
      return [
        { t: "scene", k: "plan", can: `Press a week: that's when you ${v ? "apply" : "write"}`, x: [0, 346], y: [0, 244], h: 258, down: true, mw: 500, shapes: P, alt: `A calendar of nine weeks with a row for each of the three. ${WHO.map(x => `${up(NAME[x][v])}: ${v ? "application" : "letter"} in week ${F.st[x]}${s.w && s.w >= A.R[x] ? `, offer in week ${A.R[x]}` : ""}`).join(". ")}.` },
        { t: "vars", k: "sum", items: [["On your table", s.w ? A.valid.length : 0, all ? "ok" : ""], ["Most at once", `${best} of 3`, best === 3 ? "ok" : ""]] },
        { t: "table", k: "calc", more: true, cap: v ? "Week of your application + duration = week of the offer" : "Week of your letter + duration = week of the offer", cols: ["", v ? "Applied" : "Letter", "Takes", "Offer"], rows: WHO.map(x => { const more = x === F.late && s.w >= F.st[x] + NEED[x], less = asked && F.r0[x] > F.first; return { k: x, cells: [TAG[x][v], `week ${F.st[x]}`, `${NEED[x]}${more ? " + 1" : ""}${less ? " - 1" : ""} weeks`, `week ${F.st[x] + NEED[x] + (more ? 1 : 0) - (less ? 1 : 0)}`], cls: A.valid.includes(x) && s.w ? "ok" : "" }; }) },
      ];
    },
    tap(k, s, inp) { if (k === "ask" || k === "wait") inp.talk = k; else { const [x, w] = k.split("-"); inp[x] = +w; } return { inp }; },
    goals: [
      { n: { e: "Have all three offers on your table in the same week", c: "Have all three offers on your table in the same week" }, ok: x => x.end && x.result[0] === 3, by: { inp: { shop: 5, collector: 3, museum: 1, talk: "wait", late: "nobody" } } },
      { n: { e: "Write to two of them in the same week, and still have all three offers at once", c: "Apply to two of them in the same week, and still have all three offers at once" }, ok: x => x.end && x.result[0] === 3 && new Set(WHO.map(y => x.inp[y])).size === 2, by: { inp: { shop: 3, collector: 3, museum: 1, talk: "ask", late: "nobody" } } },
      { n: { e: "The museum takes a week longer: have all three offers at once anyway", c: "The large firm takes a week longer: have all three offers at once anyway" }, ok: x => x.end && x.result[0] === 3 && x.inp.late === "museum", by: { inp: { shop: 5, collector: 3, museum: 1, talk: "ask", late: "museum" } } },
    ],
    think: ["Ask in the very first call: <b>how many rounds are there, and how long does it usually take?</b> If it's quicker than you thought, you can still ask to have the next round later.", "Choose the week in which you want to compare. Then count backwards from there, for each of them.", "Tell the others about an offer on the day it comes, and ask for more time on the same day. A week can often be won, a month hardly ever.", "The weeks before the quick ones begin aren't lost: they're your time to practise."],
    life: ["Cooking: the potatoes go in first, the peas last. They're only hot together because they don't start together.", "Three friends come to the cinema from different ends of the town. Whoever has the longest way leaves home first.", "You're looking for a room and see one today and one next month. By then, somebody else lives in the first one."],
    map: [["The painting, which you can sell only once", "You: you can take only one job"], ["A shop, a collector and a museum", "A small, a mid-size and a large firm"], ["Your letter", "Your application, with your CV"], ["A phone call, a visit, three experts, the director", "Recruiter screen, technical screen, onsite loop, hiring committee"], ["An offer that lasts one week", "A job offer with a deadline"], ["\"May I have one more week?\"", "Asking for more time before you answer an offer"], ["\"I have an offer. Can you decide sooner?\"", "Telling the other recruiters, so that they can speed things up"], ["Three offers on your table in the same week", "Comparing pay, team and what you'd learn"]],
    limit: "The weeks, the prices and the deadline are invented. You often learn only in the first call how long it takes, and real processes don't run to the week. Some of them end with a no, and not everybody gives you more time. So talk to more than three. And if the one you really want comes first, take it: the plan is there for you, not the other way round.",
    pre: `NEED = {"shop": 2, "collector": 4, "museum": 6}
def together(start, talk, late):
    ready = {n: start[n] + NEED[n] + (n == late) for n in NEED}
    first = min(ready.values())
    if talk == "ask":
        ready = {n: w - 1 if w > first else w for n, w in ready.items()}
    keep = 2 if talk == "ask" else 1
    count = [sum(w <= week < w + keep for w in ready.values()) for week in range(1, 11)]
    return [max(count), count.index(max(count)) + 1]`,
    py: ({ talk, late, shop, collector, museum }) => `together({"shop": ${shop}, "collector": ${collector}, "museum": ${museum}}, "${talk}", "${late}")`,
  });
})();
// ==== career.trends ====
// Seven new tricks in seven weeks: an evening for what's new fills one box of one trick, an evening for an old move fills a whole row, also for tricks that nobody knows yet.
(() => {
  const MOVES = ["hide", "look", "swap"], WEEKS = 7;
  // ROW: the name of the row. fill: how you practise it. miss: what goes wrong as long as you can't do it
  const ROW = { hide: [["Hide it"], ["Storing", "data"]], look: [["Look", "there!"], ["Networks"]], swap: [["Swap it"], ["Finding", "fast"]], own: [["What's", "new"], ["What's", "new"]] };
  const MOVE = {
    hide: { pic: ["hand", "database"], fill: ["hide a walnut in your hand, all evening", "learn how data is stored, copied and kept up to date"], miss: ["you still can't hide anything", "where its data stays"], name: ["hiding things", "storing data"] },
    look: { pic: ["megaphone", "wifi"], fill: ["say \"Look there!\" until everybody really looks there", "learn how computers talk, and what happens if no answer comes"], miss: ["everybody keeps looking at your hands", "what happens if the network fails"], name: ["\"Look there!\"", "networks"] },
    swap: { pic: ["", "magnifier"], fill: ["swap two spoons until nobody notices it", "learn how an index finds things without looking at everything"], miss: ["you still can't swap it unseen", "why it finds things so fast"], name: ["swapping", "finding things fast"] },
  };
  // need: the two old moves in it. show: what everybody talks about. own: how you practise what's new. gap: the move that is missing first, and what that looks like
  const TRICKS = {
    dove: { need: ["hide", "look"], pic: ["bird", "robot"], tag: [["Dove"], ["AI", "agent"]], n: ["the dove", "the AI agent"], show: ["A dove comes out of an empty hat!", "An AI agent works through tasks on its own."], own: ["practise with the dove until it sits still", "give the AI agent a small task, and that goes well"], gap: [["hide", "you can't hide it yet: on Saturday, it looks out of your sleeve"], ["look", "what if one of its calls to another program never gets an answer? You can't tell"]] },
    coin: { need: ["hide", "look"], pic: ["coin", "pin"], tag: [["Coin"], ["Edge", "cache"]], n: ["the coin", "the edge cache"], show: ["A coin appears behind somebody's ear!", "An edge cache keeps copies of your pages close to your users."], own: ["let a coin roll over your fingers until it no longer falls", "switch the edge cache on for one page"], gap: [["hide", "you can't hide it: everybody sees it in your hand"], ["hide", "how do you notice that a copy is out of date? You can't tell"]] },
    rope: { need: ["hide", "swap"], pic: ["rope", "compass"], tag: [["Rope"], ["Vector", "DB"]], n: ["the rope", "the vector database"], show: ["A rope is cut in two, and then it's whole again!", "A vector database finds texts that mean something similar."], own: ["learn the right knot for the rope", "load a hundred texts into the vector database"], gap: [["swap", "there are two ropes, and you can't swap them unseen"], ["swap", "how does it find the similar ones without comparing them all? You can't tell"]] },
    egg: { need: ["hide", "look"], pic: ["egg", "cloud"], tag: [["Egg"], ["Server-", "less"]], n: ["the egg", "the serverless functions"], show: ["An egg vanishes!", "Serverless functions run only when something calls them."], own: ["practise with an egg until it doesn't break any more", "put a small function online"], gap: [["hide", "it has to vanish in your hand, and you can't hide things"], ["hide", "where does your data stay when the function has ended? You can't tell"]] },
    flowers: { need: ["hide", "look"], pic: ["flower", "pipe"], tag: [["Flowers"], ["Event", "stream"]], n: ["the flowers", "the event stream"], show: ["Flowers come out of an empty sleeve!", "An event stream passes every change on to many programs."], own: ["fold paper flowers until they open by themselves", "send a few messages through the event stream"], gap: [["look", "nobody looks away when you reach for them"], ["hide", "what does a program get if it was offline for an hour? You can't tell"]] },
    ticket: { need: ["hide", "swap"], pic: ["ticket", "books"], tag: [["Ticket"], ["Search", "engine"]], n: ["the ticket", "the search engine"], show: ["A torn ticket is whole again!", "A search engine finds every page of yours that has a certain word."], own: ["practise tearing a ticket, slowly and loudly", "let the search engine read fifty pages"], gap: [["swap", "there are two tickets, and you can't swap them unseen"], ["swap", "how does it find a word without reading every page again? You can't tell"]] },
    balloon: { need: ["hide", "look"], pic: ["balloon", "phone"], tag: [["Balloon"], ["Offline", "app"]], n: ["the balloon", "the offline app"], show: ["A balloon bursts, and a lost ring falls out!", "An app works without a network, and catches up later."], own: ["practise getting a ring into a balloon", "build a small shopping list that works offline"], gap: [["look", "nobody looks away when you take the ring"], ["look", "how does it notice that the network is gone, and not only slow? You can't tell"]] },
  };
  const ORDERS = [["dove", "coin", "rope", "egg", "flowers", "ticket", "balloon"], ["egg", "rope", "flowers", "dove", "ticket", "balloon", "coin"], ["coin", "balloon", "egg", "ticket", "dove", "rope", "flowers"], ["ticket", "flowers", "coin", "balloon", "rope", "egg", "dove"]];
  const num = n => ["no", "one", "two", "three", "four", "five", "six", "seven"][n], up = t => t[0].toUpperCase() + t.slice(1), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], both = f => ({ e: f(0), c: f(1) }), names = (L, v) => and(L.map(t => TRICKS[t].n[v])), few = (n, w) => `${num(n)} ${w}${n === 1 ? "" : "s"}`;
  const low = t => t.replace(/^An? /, a => a.toLowerCase()).replace(/^(Flowers|Serverless)/, a => a.toLowerCase());

  // the season: w: the week, know: what you can do, ready: tricks that work, new: how many of them worked in their very first week
  const season = (order, mine) => ({ order, mine, w: 1, know: [], ready: [], new: 0, now: "", done: false }), out = s => ORDERS[s.order - 1].slice(0, s.w), full = (s, t) => TRICKS[t].need.concat(t).filter(x => s.know.includes(x)).length;
  // One evening: practise a move or what's new about one trick. Gives back the tricks that work from now on
  function evening(s, skill) {
    s.know.push(skill); s.now = skill; const L = out(s).filter(t => !s.ready.includes(t) && full(s, t) === 3);
    s.ready.push(...L); if (L.includes(out(s)[s.w - 1])) s.new++;
    return L;
  }
  const lack = (L, v) => v ? `you still don't know ${L.map(m => MOVE[m].miss[1]).join(", or ")}` : L.map(m => MOVE[m].miss[0]).join(", and ");
  const can = (L, v) => v ? `judge ${names(L, v)}` : `show ${names(L, v)}`;

  // The learner's own evening, and what the next week brings
  function mine(s, skill, v, L, w) {
    const basic = MOVES.includes(skill), T = [`Week ${w}. You ${basic ? MOVE[skill].fill[v] : TRICKS[skill].own[v]}.`], seen = ORDERS[s.order - 1].slice(0, w), next = ORDERS[s.order - 1][w];
    if (basic) { const n = seen.filter(t => TRICKS[t].need.includes(skill)).length; const again = MOVES.some(m => m !== skill && s.know.includes(m)); T.push(n ? `That fills ${n === 1 ? "one box" : `${num(n)} boxes at once`}${next && !again ? `, and the row stays full for every new ${["trick", "tool"][v]}` : ""}.` : `No ${["trick", "tool"][v]} needs that yet, but the row stays full for all that come.`); if (L.length && next) T.push(`Now you can ${L.length > 1 ? `${["show", "judge"][v]} ${num(L.length)} ${["tricks", "tools"][v]} at once` : can(L, v)}.`); }
    else if (L.length) T.push(next ? `All three boxes are full: you can ${["show the trick", "judge the tool"][v]}${seen[w - 1] === skill ? ", in its very first week" : ""}!` : "All three boxes are full!");
    else T.push(`That fills one box. But ${lack(TRICKS[skill].need.filter(m => !s.know.includes(m)), v)}.`);
    if (next) { const k = full(s, next); T.push(`<b>New in week ${w + 1}:</b> ${low(TRICKS[next].show[v])} ${k ? `${up(num(k))} ${k === 1 ? "box is" : "boxes are"} full already.` : "All three boxes are empty."}`); }
    else T.push(ending(s, v));
    return T.join(" ");
  }
  function ending(s, v) {
    const n = s.ready.length, b = MOVES.filter(m => s.know.includes(m)).length, lost = WEEKS - b - n, what = ["trick", "tool"][v], can = ["show", "judge"][v], hour = ["evening", "hour"][v], old = `old ${["moves", "ideas"][v]}`;
    const sum = `<b>The end:</b> you ${n ? `can ${can} ${few(n, what)}` : `can't ${can} a single ${what}`}${s.new ? `, ${n === 1 ? "from its" : `${s.new < n ? `${num(s.new)} of them` : n === 2 ? "both" : "all of them"} from ${s.new === 1 ? "its" : "their"}`} first week on` : ""}.`;
    if (n > 4) return `${sum} More isn't possible: two ${hour}s for ${old}, and all the others for what's new.`;
    if (!s.know.includes("hide")) return `${sum} Every single one needs "${ROW.hide[v].join(" ")}".`;
    if (b < 2) return `${sum} Every ${what} needs two ${old}, and you've ${["practised", "learned"][v]} only one.`;
    if (b > 2) return `${sum} "${ROW.swap[v].join(" ")}" is only in two of these seven. Was it worth ${["an evening", "an hour"][v]}?`;
    return `${sum} ${up(few(lost, hour))} went into ${lost > 1 ? `${what}s` : `a ${what}`} that ${[lost > 1 ? "don't work yet" : "doesn't work yet", "you still can't judge"][v]}. ${n ? lost > 1 ? "Which ones?" : "Which one?" : `Which old ${["move", "idea"][v]} do they all need?`}`;
  }

  PLAY({
    id: "career.trends",
    name: ({ plan }) => plan === "new" ? { e: "A new trick every week. Why can you still do none?", c: "A new tool every week. Why can you still judge none?" } : { e: "A new trick every week. What do you practise?", c: "A new tool every week. What do you learn?" },
    story: { e: "In the magic club, everybody wants to see the newest trick on Saturday. You have one evening a week to practise.", c: "Everybody talks about the newest tool. You have one hour a week for new things." },
    second: ["In tech", "trends"],
    task: ({ plan }) => plan === "mine" ? { e: "Seven weeks, seven evenings: choose what you practise, and be able to show as many tricks as you can.", c: "Seven weeks, seven hours: choose what you learn, and be able to judge as many tools as you can." } : { e: "See how far you get in seven weeks. Then it's your turn: choose yourself what you practise.", c: "See how far you get in seven weeks. Then it's your turn: choose yourself what you learn." },
    press: { e: "On your turn, press an empty box: that's what you practise this week. Then the next week begins.", c: "On your turn, press an empty box: that's what you learn this week. Then the next week begins." },
    watch: { e: "The empty boxes. How many of them does one evening fill?", c: "The empty boxes. How many of them does one hour fill?" },
    got: { e: "An evening for what's new fills one box of one trick. An evening for an old move fills a whole row, also for tricks that don't exist yet. So with the old moves, each new trick takes only one evening.", c: "An hour for what's new fills one box of one tool. An hour for an old idea fills a whole row, also for tools that don't exist yet. So with the old ideas, each new tool takes only one hour." },
    quiz: { q: { e: "Next month, there will be a trick that nobody knows yet. How can you prepare for it today?", c: "Next month, there will be a tool that nobody knows yet. How can you prepare for it today?" }, opts: [{ e: "You can't: first it has to come out", c: "You can't: first it has to come out" }, { e: "Practise an old move that's in most tricks", c: "Learn an old idea that's in most tools" }, { e: "Practise every trick of this month", c: "Try out every tool of this month" }], a: 1,
      why: { e: "What's new about it, you can only practise when it's there. But most of it will be made of old moves. So you're nearly ready for it, before anybody has seen it.", c: "What's new about it, you can only try when it's there. But most of it will be made of old ideas. So you're nearly ready for it, before anybody has seen it." } },
    start: { plan: "new", order: 1 },
    restart: true,
    inputs: [
      { k: "plan", n: { e: "What you practise", c: "What you learn" }, t: "pick", opts: [["new", { e: "Always the newest", c: "Always the newest" }], ["old", { e: "Old moves first", c: "Old ideas first" }], ["mine", { e: "I choose", c: "I choose" }]] },
      { k: "order", n: { e: "Order of the tricks", c: "Order of the tools" }, t: "pick", opts: [1, 2, 3, 4].map(n => [n, String(n)]) },
    ],
    tries: [
      { n: { e: "The old moves first", c: "The old ideas first" }, inp: { plan: "old", order: 1 } },
      { n: { e: "Let me choose at once", c: "Let me choose at once" }, inp: { plan: "mine", order: 2 } },
    ],
    random(r) { return { plan: r() < .5 ? "old" : "new", order: 1 + Math.floor(r() * 4) }; },
    hint: { e: "A trick works when all the boxes in its column are full.", c: "You can judge a tool when all the boxes in its column are full." },
    run({ plan, order }, add) {
      const O = ORDERS[order - 1], s = season(order, plan === "mine"), say = (f, q) => add(null, s, f(0), f(1), q), first = O[0], T = TRICKS, own = (t, v) => v ? T[t].own[1].replace(T[t].n[1], "it") : T[t].own[0];
      const rule = (v, long) => ["Every week there's a new trick" + (long ? " that everybody wants to see" : "") + ", and you have one evening to practise. Each trick has three boxes: two old moves, and what's new about it. If all three are full, you can show it.", "Every week there's a new tool" + (long ? " that everybody talks about" : "") + ", and you have one hour for it. Each tool has three boxes: two old ideas behind it, and what's new about it. If all three are full, you can judge it" + (long ? ": what it's good for, and where it breaks." : ".")][v];
      if (plan === "mine") { say(v => `${rule(v)} <b>New in week 1:</b> ${low(T[first].show[v])} Press an empty box.`); return [0, 0]; }
      say(v => rule(v, true));
      for (let w = 1; w <= WEEKS; w++) {
        const t = O[w - 1], skill = plan === "new" ? t : w <= 3 ? MOVES[w - 1] : t; s.w = w; let q = null;
        if (plan === "new" && w === 1) q = { q: { e: `${T[t].show[0]} You ${own(t, 0)}. Can you show the trick on Saturday?`, c: `${T[t].show[1]} You ${own(t, 1)}. Can you judge it now?` }, opts: [{ e: "Yes: you've practised it", c: "Yes: you've tried it out" }, { e: "Yes, but not very well yet", c: "Yes, but only roughly" }, { e: "No: two boxes are still empty", c: "No: two boxes are still empty" }], a: 2,
          why: both(v => `That was only one of three boxes. ${up(lack(T[t].need, v))}.`) };
        if (plan === "new" && w === 4) q = { q: both(v => `If you go on like this until week 7: how many ${["tricks can you show", "tools can you judge"][v]} then?`), opts: ["All seven", "Two or three", "None"], a: 2, why: { e: "Each evening goes into what's new about one trick. The old moves stay empty, and no trick works without them.", c: "Each hour goes into what's new about one tool. The old ideas stay empty, and without them you can't judge any tool." } };
        if (plan === "old" && w === 4) q = { q: both(v => `Three weeks are over, and you can't ${["show a single trick", "judge a single tool"][v]}. How many will it be after week 7?`), opts: ["One at most", "Four", "All seven"], a: 1, why: { e: "From now on, two boxes of every new trick are full from the start. So each one takes a single evening: that's one trick a week, from week 4 to week 7.", c: "From now on, two boxes of every new tool are full from the start. So each one takes a single hour: that's one tool a week, from week 4 to week 7." } };
        evening(s, skill);
        say(v => {
          const x = T[t], head = `Week ${w}. ${plan === "new" && w === 2 ? `Nobody talks about ${T[first].n[v]} any more. ` : ""}${x.show[v]}`;
          if (plan === "new") {
            const [move, gap] = x.gap[v], before = O.slice(0, w - 1).filter(y => T[y].gap[v][0] === move);
            return `${head} ${w === 1 ? "Everybody talks about that, so you" : "So you"} ${own(t, v)}. But ${gap}${[before.length ? `. ${up(names(before, 0))} failed for the same reason.` : ".", `: the box "${ROW[move][1].join(" ")}" is empty${before.length ? `, as it was for ${names(before, 1)}` : ""}.`][v]}`;
          }
          if (w <= 3) return `${head} ${["Everybody practises that", "Everybody tries that out"][v]}. You don't: you ${MOVE[skill].fill[v]}. ${w === 1 ? [`No trick works yet, but the row is full to the end: also for tricks that nobody knows yet.`, `You can't judge any tool yet, but the row is full to the end: also for tools that nobody knows yet.`][v] : w === 2 ? `Another row that's full to the end, and still no ${["trick to show", "tool that you can judge"][v]}.` : `Three weeks, and still no ${["trick to show", "tool that you can judge"][v]}. But now all the old ${["moves", "ideas"][v]} are there.`}`;
          return `${head} The ${["trick", "tool"][v]} is brand new, and two of its three boxes are full already. You ${own(t, v)}. ${w === 4 ? `Now you can ${["show the trick", "judge the tool"][v]}, in its very first week!` : w === 5 ? "Again, that's enough." : w === 6 ? "That's all it takes." : "That's the fourth in four weeks."}`;
        }, q);
      }
      s.done = true; s.now = ""; const five = O.filter(t => T[t].need.includes("look")).length;
      if (plan === "new") say(v => [`Seven evenings, seven new things, and not one trick. The two top rows are empty all the way. Two evenings there, and ${num(five)} tricks would work at once! Now it's your turn.`, `Seven hours, seven tools tried out, and you can't judge a single one. The two top rows are empty all the way. Two hours there, and you could judge ${num(five)} of them at once! Now it's your turn.`][v],
        { q: { e: "You get one more evening. Which one helps you the most?", c: "You get one more hour. Which one helps you the most?" }, opts: [both(v => `One more for ${T[O[6]].n[v]}: that's the newest`), { e: "One for hiding things in your hand", c: "One for how data is stored" }, both(v => `One more for ${T[O[0]].n[v]}: you began with that`)], a: 1, why: { e: "Look along the top row: all seven tricks need it. No other evening fills seven boxes at once.", c: "Look along the top row: with all seven tools, there's data that has to stay somewhere. No other hour fills seven boxes at once." } });
      else say(v => `Three weeks without a single ${["trick", "tool"][v]}, and then one new ${["trick", "tool"][v]} every week. And ${names(O.slice(0, 3), v)}? One ${["evening", "hour"][v]} each, whenever you like. Can you do even better? Now it's your turn.`,
        { q: both(v => `You left out ${names(O.slice(0, 3), v)}. What do you still need for them?`), opts: [{ e: "It's too late for them now", c: "It's too late for them now" }, { e: "One evening for each of them", c: "One hour for each of them" }, { e: "Three evenings for each of them", c: "Three hours for each of them" }], a: 1, why: { e: "Their old moves are full, too: the rows go all the way. Only what's new about each of them is missing. So you haven't missed anything.", c: "Their old ideas are full, too: the rows go all the way. Only what's new about each of them is missing. So you haven't missed anything." } });
      return [s.ready.length, s.new];
    },
    acts(s, { code: C }) {
      const v = C ? 1 : 0, go = { k: "mine", n: s.mine ? "Once more" : "Now I choose", ic: s.mine ? "reset" : "press" };
      if (!s.mine) return [go];
      if (s.done) return [go, { k: "next", n: "Another order", ic: "shuffle" }];
      return [...MOVES, ...out(s)].filter(x => !s.know.includes(x)).map(x => ({ k: x, n: MOVES.includes(x) ? both(w => `${["Practise", "Learn"][w]}: ${ROW[x][w].join(" ").replace("- ", "")}`) : both(w => `${["Practise", "Try out"][w]}: ${TRICKS[x].tag[w].join(" ").replace("- ", "")}`), more: true }));
    },
    act(s, k, add) {
      const say = f => add(null, s, f(0), f(1));
      if (k === "mine" || k === "next") {
        const order = k === "next" ? s.order % ORDERS.length + 1 : s.order; Object.assign(s, season(order, true));
        return say(v => `${k === "next" ? `The same seven ${["tricks", "tools"][v]}, in another order` : "Back to the beginning, and now you choose"}. <b>New in week 1:</b> ${low(TRICKS[ORDERS[order - 1][0]].show[v])} What do you ${["practise", "learn"][v]} first? Press an empty box.`);
      }
      if (!s.mine || s.done || s.know.includes(k)) return;
      const w = s.w, L = evening(s, k); if (w === WEEKS) s.done = true; else s.w++;
      say(v => mine(s, k, v, L, w));
    },
    tap: k => ({ act: k }),
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.ready.length, s.new]; },
    draw(s, { code: C }) {
      const v = C ? 1 : 0, P = [], push = (...x) => P.push(...x), text = (k, x, y, t) => push({ s: "text", k, x, y, v: t }), small = (k, x, y, t) => push({ s: "circle", k, x, y: y + 9, r: 0, v: t });
      const X0 = 62, W = 40.5, X = i => X0 + i * W, Y = { hide: 62, look: 97, swap: 132, own: 171 }, H = 33, box = (a, b, y, h) => [[a, y], [b, y], [b, y + h], [a, y + h]], O = ORDERS[s.order - 1], L = out(s), open = s.mine && !s.done;
      // the names of the rows can be pressed, too. A row that you can do is full from its name to the end
      for (const m of [...MOVES, "own"]) {
        const has = s.know.includes(m), key = m === "own" ? L[s.w - 1] : m, free = open && !s.know.includes(key);
        if (has) push({ s: "poly", k: "band-" + m, pts: box(1, 346, Y[m], H), cls: s.now === m ? "on" : "seen", fill: "var(--acsoft);fill-opacity:1" });
        else if (free) push({ s: "poly", k: "name-" + m, pts: box(1, 57, Y[m] + (m === "own" ? 0 : 1), H - (m === "own" ? 0 : 2)), cls: "wait", fill: "var(--card);fill-opacity:1", tap: key, lbl: m === "own" ? `${["Practise what's new", "Try out what's new"][v]}: ${TRICKS[key].n[v]}` : `${["Practise", "Learn"][v]}: ${MOVE[m].name[v]}` });
      }
      if (!s.done) push({ s: "poly", k: "now", pts: box(X(s.w - 1), X(s.w), 60.5, 176), line: "var(--ac)", fill: "none" });
      small("week", 29, 7, "Week"); for (const m of [...MOVES, "own"]) { const R = ROW[m][v], y = Y[m] + H / 2; R.forEach((t, i) => small(`r-${m}-${i}`, 29, y + (i - (R.length - 1) / 2) * 13.5, t)); }
      const last = ["On stage", "You can judge it"][v].split(/ (?=stage|judge)/); last.forEach((t, i) => small("r-end-" + i, 29, 214 + i * 13.5, t));
      O.forEach((t, i) => {
        const x = X(i) + W / 2, x0 = X(i) + 2, x1 = X(i + 1) - 2, T = TRICKS[t]; (i === s.w - 1 && !s.done ? text : small)("w" + i, x, 7, String(i + 1));
        if (i >= L.length) return text("q" + i, x, 31, "?");
        push({ s: "pic", k: "t-" + t, pic: T.pic[v], x, y: T.tag[v].length > 1 ? 23 : 29, r: T.tag[v].length > 1 ? 20 : 22 }); T.tag[v].forEach((n, j, A) => small(`n-${t}-${j}`, x, A.length > 1 ? 38 + j * 13 : 49, n));
        for (const m of [...T.need, t]) {
          const own = m === t, y = Y[own ? "own" : m], has = s.know.includes(m), hot = s.now === m, cy = y + H / 2;
          push({ s: "poly", k: `b-${t}-${own ? "own" : m}`, pts: box(x0, x1, y + (own ? 0 : 2), H - (own ? 0 : 4)), cls: has ? hot ? "on" : "seen" : open ? "wait" : "", fill: has ? "var(--acsoft);fill-opacity:1" : "var(--card);fill-opacity:1", tap: open && !has ? m : undefined, lbl: own ? `${["Practise", "Try out"][v]}: ${T.n[v]}` : `${["Practise", "Learn"][v]}: ${MOVE[m].name[v]}` });
          if (!has) continue;
          const pic = own ? T.pic[v] : MOVE[m].pic[v]; if (pic) push({ s: "pic", k: `p-${t}-${own ? "own" : m}`, pic, x, y: cy, r: own ? 20 : 19 }); else push({ s: "arrow", k: `p1-${t}`, a: [x - 13, cy - 5.5], b: [x + 12, cy - 5.5], cls: "on" }, { s: "arrow", k: `p2-${t}`, a: [x + 13, cy + 5.5], b: [x - 12, cy + 5.5], cls: "on" });
        }
        if (s.ready.includes(t)) push({ s: "poly", k: "s-" + t, pts: box(x0, x1, 207, 27), cls: "ok", fill: "var(--okbg);fill-opacity:1" }, { s: "pic", k: "st-" + t, pic: C ? "scales" : "stage", x, y: 220.5, r: 20 });
      });
      const n = s.ready.length;
      return [
        { t: "scene", k: "club", can: "Press an empty box", x: [0, 346], y: [0, 236], h: 250, down: true, mw: 500, shapes: P, alt: `Seven columns, one for each week's ${["trick", "tool"][v]}, with boxes for two old ${["moves", "ideas"][v]} and for what's new. ${L.map(t => `${up(TRICKS[t].n[v])}: ${full(s, t)} of 3 boxes full`).join(". ")}.` },
        { t: "vars", k: "sum", items: [[C ? "You can judge" : "You can show", `${n} of 7`, n ? "ok" : ""], ...(n ? [["In their first week", s.new, s.new ? "ok" : ""]] : [])] },
        { t: "bars", k: "gain", more: true, cap: C ? "Boxes that one hour fills, over all seven tools" : "Boxes that one evening fills, over all seven tricks", max: 7, items: s.know.map(x => { const b = MOVES.includes(x), g = b ? O.filter(t => TRICKS[t].need.includes(x)).length : 1; return { k: x, n: b ? ROW[x][v].join(" ") : TRICKS[x].tag[v].join(" ").replace("- ", ""), v: g, show: g, cls: s.now === x ? "on" : "" }; }) },
      ];
    },
    goals: [
      { n: { e: "On your turn, be able to show a trick in its very first week", c: "On your turn, be able to judge a tool in its very first week" }, ok: x => x.s.mine && x.s.new >= 1, by: { acts: ["mine", "hide", "look", "dove", "egg"] } },
      { n: { e: "On your turn, be able to show five tricks after week 7", c: "On your turn, be able to judge five tools after week 7" }, ok: x => x.s.mine && x.s.done && x.s.ready.length >= 5, by: { acts: ["mine", "hide", "look", "dove", "egg", "flowers", "coin", "balloon"] } },
      { n: { e: "On your turn, show four tricks, each in its very first week", c: "On your turn, judge four tools, each in its very first week" }, ok: x => x.s.mine && x.s.new >= 4, by: { acts: ["mine", "hide", "look", "swap", "egg", "flowers", "ticket", "balloon"] } },
    ],
    think: ["When you read about a new tool, ask first: <b>which old idea is behind it?</b> Storing, sending, finding, copying: you'll meet these again and again.", "What's in many tools at once deserves your best hours. What's in only one can wait until you need it.", "One new thing at a time: one hour, one question that has an answer, two lines of notes.", "Leave most of the news out. What stays will still be there next year, with better instructions."],
    life: ["Every month there's a new recipe that everybody bakes. If you can make dough, you read it once and begin.", "Somebody who knows four chords on the guitar can play along with a great many songs, also with next year's.", "A new phone, and you find the Wi-Fi settings at once: your old phone had them, too."],
    map: [["A new trick every week", "A new tool that everybody talks about"], ["Your one evening a week", "Your hour a week for new things"], ["Hiding something in your hand", "How data is stored and copied"], ["\"Look there!\"", "How computers talk to each other over a network"], ["Swapping two things unseen", "How you find something fast"], ["What's new: the dove, the coin, the egg", "The tool's own commands and settings, which you try out"], ["All three boxes full: you can show it", "You can judge it: what it's good for, and where it breaks"], ["A row that's full to the end", "Fundamentals: they also count for tools that don't exist yet"]],
    limit: "One evening or one hour for each box is invented. A real old idea takes weeks or months to learn, but it often stays useful for decades. So don't put off the new tools until you know all the old ideas: learn both side by side. And there are more than two old ideas behind a real tool: an AI agent is also a loop, for example.",
    pre: `NEED = {"dove": {"hide", "look"}, "coin": {"hide", "look"}, "rope": {"hide", "swap"}, "egg": {"hide", "look"}, "flowers": {"hide", "look"}, "ticket": {"hide", "swap"}, "balloon": {"hide", "look"}}
ORDERS = ${JSON.stringify(ORDERS)}
def season(order, evenings):
    known, ready, fresh = set(), set(), 0
    for week, skill in enumerate(evenings, 1):
        known.add(skill)
        for trick in order[:week]:
            if trick not in ready and NEED[trick] | {trick} <= known:
                ready.add(trick)
                fresh += order.index(trick) == week - 1
    return [len(ready), fresh]
def play(plan, number, acts):
    order = ORDERS[number - 1]
    evenings = {"new": order, "old": ["hide", "look", "swap"] + order[3:], "mine": []}[plan]
    mine = plan == "mine"
    for key in acts:
        if key in ("mine", "next"):
            number, evenings, mine = number % 4 + 1 if key == "next" else number, [], True
        elif mine and len(evenings) < 7 and key not in evenings:
            evenings = evenings + [key]
    return season(ORDERS[number - 1], evenings)`,
    py: ({ plan, order }, acts) => `play("${plan}", ${order}, ${JSON.stringify(acts || [])})`,
  });
})();
// ==== career.levels ====
// The fastest carrier isn't enough when three friends wait for answers that only you have: an answer helps one person once, and a plan on the right door lets everybody go on without you.
(() => {
  const TRIPS = 8, ORDER = "010201300102010301020103010201020010".split("").map(Number), N = ORDER.length, OF = [0, 1, 2, 3].map(r => ORDER.filter(x => x === r).length);
  const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"], num = n => NUM[n] || String(n), Up = t => t[0].toUpperCase() + t.slice(1), T = (e, c) => ({ e, c }), both = f => ({ e: f(0), c: f(1) });
  const BEST = [0, 24, 30, 36, 36, 36];   // the most that is possible with that many friends (every order of plans, answers and boxes was tried out)
  // the four rooms, or the four areas of the checkout: name, drawing, how a sentence calls it, what the boxes are for, a question that somebody has, and what the answer was about
  const ROOM = [
    { n: ["Dogs", "Payment"], pic: ["dog", "card"], the: ["the dog room", "payment"], box: ["for a dog", "about payment"], all: ["dogs", "payment"], ask: ["Which cage is Bella's?", "What if a card is refused?"], on: ["Bella", "refused cards"] },
    { n: ["Cats", "Basket"], pic: ["cat", "basket"], the: ["the cat room", "the basket"], box: ["for a cat", "about the basket"], all: ["cats", "the basket"], ask: ["Where does Pepper sleep?", "How long do we keep a full basket?"], on: ["Pepper", "full baskets"] },
    { n: ["Birds", "Delivery"], pic: ["bird", "truck"], the: ["the bird room", "delivery"], box: ["for a bird", "about delivery"], all: ["birds", "delivery"], ask: ["Where does Polly live?", "What if nobody is at home?"], on: ["Polly", "parcels that come back"] },
    { n: ["Fish", "Emails"], pic: ["fish", "letter"], the: ["the fish room", "the emails"], box: ["for a fish", "about the emails"], all: ["fish", "the emails"], ask: ["Which tank is for Bubbles?", "Who gets the invoice?"], on: ["Bubbles", "invoices"] },
  ];

  // ----- the afternoon. Everybody in the hall holds one box. hall: [who, which box], the one who has waited longest comes first -----
  function afternoon(F, mine) {
    const s = { F, mine, t: 0, from: 0, next: F, hall: [], rooms: [[], [], [], []], plan: [0, 0, 0, 0], did: [], per: [], own: 0, by: { marit: 0, told: 0, plan: 0 }, fresh: [], late: [], in: 0, ready: true, over: false };
    for (let p = 0; p < F; p++) s.hall.push([p, p]);
    return s;
  }
  // one trip. a: "c" carry two boxes, "a" answer everybody, "p0" to "p3" draw the plan for a room
  function trip(s, a) {
    const x = { a, t: s.t + 1, own: 0, plan: 0, now: 0, told: 0, marit: null, stuck: [], took: 0 }, room = h => ORDER[h[1]], clear = h => s.plan[room(h)] > 0, put = b => { s.rooms[ORDER[b]].push(b); s.fresh.push(b); s.in++; };
    s.t++; s.late = [];
    if (a === "c") for (let k = 0; k < 2; k++) {
      if (s.next < N) { put(s.next++); x.own++; continue; }
      let i = s.hall.map(h => !clear(h)).lastIndexOf(true); if (i < 0) i = s.hall.length - 1;   // the van is empty: you take a box from somebody in the hall
      if (i >= 0) { put(s.hall.splice(i, 1)[0][1]); x.own++; x.took++; }
    }
    const old = s.plan.slice(), free = [], stay = []; if (a[0] === "p") s.plan[+a[1]] = s.t;
    for (const h of s.hall) {
      if (clear(h)) { x.plan++; if (!old[room(h)]) x.now++; } else if (a === "a") x.told++; else if (x.marit === null) x.marit = room(h); else { stay.push(h); s.late.push(h[0]); x.stuck.push(room(h)); continue; }
      put(h[1]); free.push(h[0]);
    }
    for (const p of free.sort()) if (s.next < N) stay.push([p, s.next++]);
    s.hall = stay; s.own += x.own; s.by.plan += x.plan; s.by.told += x.told; if (x.marit !== null) s.by.marit++; s.did.push(a);
    x.total = x.own + x.plan + x.told + (x.marit === null ? 0 : 1); s.per.push(x.total); s.over = s.t === TRIPS || s.in === N;
    return x;
  }
  const trips = (s, L) => { const X = []; s.from = s.t; s.fresh = []; for (const a of L) if (!s.over) X.push(trip(s, a)); return X; }, times = (a, n) => Array(n).fill(a), outOf = s => [s.in, s.own, s.per];
  const sum = L => L.reduce((a, x) => a + x, 0), clock = t => ["four o'clock", "a quarter past four", "half past four", "a quarter to five", "five o'clock", "a quarter past five", "half past five", "a quarter to six", "six o'clock"][t];

  // ----- your own turn: what one trip was good for -----
  const and = L => L.length < 2 ? L[0] : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], held = (L, v) => L.length < 2 ? `${["a box", "a ticket"][v]} ${ROOM[L[0]].box[v]}` : `${["boxes for", "tickets about"][v]} ${and([...new Set(L)].map(r => ROOM[r].all[v]))}`;
  function tale(s, x, v) {
    const M = ["friend", "colleague"][v], out = [`${["Trip", "Week"][v]} ${x.t}.`], some = (n, one, more) => `${Up(num(n))} ${M}${n > 1 ? "s " + more : " " + one}`, left = N - s.next, plans = s.plan.filter(Boolean).length, stuck = x.stuck.length;
    const read = () => [some(x.plan, "reads on the door where to go.", `read on the door${plans > 1 ? "s" : ""} where to go.`), some(x.plan, "finds the answer in a design doc.", "find the answer in a design doc.")][v], wait = () => `${num(stuck)} ${[stuck > 1 ? "still wait" : "still waits", stuck > 1 ? "are stuck" : "is stuck"][v]}`;
    if (x.a === "c") {
      const lot = x.took > 1;
      out.push(x.took && x.own > x.took ? ["You carry the last box from the van, and take over one from somebody in the hall.", "You close the last open ticket, and take over one from a colleague."][v]
        : x.took ? [`The van is empty, so you take over ${lot ? "two boxes from the others" : "one box from somebody"} in the hall.`, `There are no open tickets left, so you take over ${lot ? "two" : "one"} from your colleagues.`][v] : [`You carry ${x.own === 1 ? "the last box from the van" : "two boxes"}.`, `You close ${x.own === 1 ? "the last open ticket" : "two tickets"}.`][v]);
      if (x.plan) out.push(read());
      if (stuck) out.push(`Marit answers one question, and ${wait()}, with ${held(x.stuck, v)}.`);
      else if (x.marit !== null) out.push(`Marit answers the only question${x.plan ? " that's left" : ""}, so nobody ${["has to wait", "is stuck"][v]}.`);
      else if (x.plan) out.push("Nobody has to ask.");
      out.push(`That makes ${num(x.total)}.`);
    } else if (x.a === "a") {
      if (x.plan) out.push(read());
      if (!x.told) out.push(["You stay in the hall, but nobody has a question.", "You keep your calendar free, but nobody has a question."][v], ...(left ? [[left > 1 ? "Your own two boxes are still in the van." : "The last box is still in the van.", "And you haven't closed a ticket yourself."][v]] : []));
      else out.push(`You answer ${x.told === 1 ? `the only question${x.plan ? " that's left" : ""}` : x.told === 2 ? "both questions" : `all ${num(x.told)} questions`}, so nobody ${["has to wait", "is stuck"][v]}.`, ...(x.told === 1 ? ["Marit could have done that, too."] : s.hall.length ? [["But each answer was for one box, and they're already back for the next ones.", "But each answer was for one ticket, and they already have the next ones."][v]] : []));
      out.push(`That makes ${num(x.total)}.`);
    } else {
      const r = +x.a[1], q = ROOM[r], more = OF[r] - s.rooms[r].length, old = x.plan - x.now, late = !more && !x.now;   // old: those who go by a plan from before
      out.push(late ? [`You draw a plan of ${q.the[v]}, but nobody needs it now: no more boxes for ${q.all[v]} will come.`, `You write the design doc for ${q.the[v]}, but nobody needs it now: there are no more tickets about ${q.all[v]}.`][v]
        : [`You draw a plan of ${q.the[v]} and hang it on the door.`, `You write the design doc for ${q.the[v]}.`][v]);
      // who gets in all the same: those with a box for this room, those who use a plan from before, and the one who asks Marit
      const L = [], many = x.now > 1;
      if (x.now) L.push([`${num(x.now)} ${M}${many ? "s" : ""} with ${many ? "boxes for " + q.all[v] : "a box " + q.box[v]} ${many ? "go" : "goes"} in at once`, `${num(x.now)} ${M}${many ? "s" : ""} with ${many ? "tickets about " + q.all[v] : "a ticket " + q.box[v]} can go on`][v]);
      else if (more) out.push([`Nobody holds a box ${q.box[v]} right now.`, `Nobody has a ticket ${q.box[v]} right now.`][v]);
      if (old) L.push(`${num(old)} ${x.now ? ["more ", ""][v] : M + (old > 1 ? "s " : " ")}${old > 1 ? "use the" : "uses an"} older ${["plan", "doc"][v]}${old > 1 && plans > 2 ? "s" : ""}`);
      if (x.marit !== null) L.push("Marit answers one question"); if (stuck) L.push(wait());
      if (L.length) out.push(Up(L.slice(0, -1).join(", ") + (L.length > 1 ? ", and " : "") + L[L.length - 1]) + ".");
      out.push(`That makes ${num(x.total)}, without ${["a box", "one"][v]} from you.`);
      const n = more > 5 ? Up(num(more)) : `Only ${num(more)}`, are = more === 1 ? "is" : "are";
      if (!late) out.push(more ? [`${n} ${more === 1 ? "box" : "boxes"} for ${q.all[v]} ${are} still to come.`, `${n} ${more === 1 ? "ticket" : "tickets"} about ${q.all[v]} ${are} still open.`][v] : [`No more boxes for ${q.all[v]} will come.`, `There are no more tickets about ${q.all[v]}.`][v]);
    }
    return out.join(" ");
  }
  // the end of your own afternoon: the result, and one thing to think about
  function ending(s, v) {
    const n = s.in, F = s.F, P = s.plan, made = P.filter(Boolean).length, told = s.did.includes("a"), friends = num(F) + [" friends", " colleagues"][v], ask = s.own ? "could ask you" : "could always ask you";
    if (n === N) return [`It's ${clock(s.t)}, and all 36 boxes are in. ${s.own ? `You carried only ${num(s.own)} of them. The others` : "You haven't carried one. They"} got in because your friends ${made ? "knew where to go" : ask}. Now Marit knows who can help when three shelters move on one day.`,
      `Week ${s.t}, and all 36 tickets are done. ${s.own ? `You closed only ${num(s.own)} of them. The others` : "None of them is yours. They"} got done because your colleagues ${made ? "knew what to build" : ask}. Now Marit has something to show when it's about your next level.`][v];
    const head = [`Six o'clock, and ${n} of 36 boxes are in.`, `The launch, and ${n} of 36 tickets are done.`][v], small = [3, 2].find(r => P[r]), extra = small || (F === 2 && P[1] ? 1 : 0), end = (e, c) => `${head} ${[e, c][v]}`;
    if (n === BEST[F]) return F === 1 ? end("With only one friend, more isn't possible. Nobody had to wait, so your own hands counted the most.", "With only one colleague, more isn't possible. Nobody was stuck, so your own tickets counted the most.")
      : end(`With only ${friends}, more isn't possible. One plan was worth it, because most of the boxes are for dogs. A second one would have cost more than it brings.`, `With only ${friends}, more isn't possible. One design doc was worth it, because most of the tickets are about payment. A second one would have cost more than it brings.`);
    if (F === 1) return end("With one friend, nobody has to wait anyway. So a plan or an answer from you only costs you two boxes of your own.", "With one colleague, nobody is stuck for long anyway. So a design doc or an answer from you only costs you two tickets of your own.");
    if (!made && !told) return end("As long as you only run, it's always 24. What else could you do with one of your trips?", "As long as you only close tickets, it's always 24. What else could you do with one of your weeks?");
    if (!made) return end(...(F === 2 ? ["With only two friends, a trip with answers gets one box fewer in than a trip with your own two.", "With only two colleagues, a week of answers gets one ticket fewer done than a week of your own two."] : F === 3 ? ["When you answer, just as many boxes get in as when you carry. But each answer helps only once.", "When you answer, just as many tickets get done as when you close your own. But each answer helps only once."] : ["Your answers helped, but each one only once.", "Your answers helped, but each one only once."]).map(t => t + " What could answer the same questions without you?"));
    if (!P[0]) return end("Most of the boxes are for dogs, and there was no plan on that door.", "Most of the tickets are about payment, and there was no design doc for that.");
    if (P[0] > 1) return end(`The plan for the dogs came on trip ${P[0]}, and it only helps from then on. What if it had been the first thing you did?`, `The design doc for payment came in week ${P[0]}, and it only helps from then on. What if it had been the first thing you did?`);
    if (F > 2 && !P[1]) return small ? end(`You drew a plan for ${ROOM[small].the[0]}, with ${num(OF[small])} boxes. The cat room has nine, and there was no plan on that door.`, `You wrote a doc for ${ROOM[small].the[1]}, with ${num(OF[small])} tickets. The basket has nine tickets, and there was no doc for that.`)
      : told ? end("Nobody had to ask about dogs any more. But nine boxes are for cats, and there was no plan on that door. Who had to answer those questions?", "Nobody had to ask about payment any more. But nine tickets are about the basket, and there was no design doc for that. Who had to answer those questions?")
        : end("One plan has changed a lot. But who was still waiting in the hall, and for which room?", "One design doc has changed a lot. But who was still stuck, and in which area?");
    if (extra) return end(`Every plan costs you two boxes of your own. Was the one for ${ROOM[extra].the[0]} worth it, with only ${num(OF[extra])} boxes?`, `Every design doc costs you two tickets of your own. Was the one for ${ROOM[extra].the[1]} worth it, with only ${num(OF[extra])} tickets?`);
    if (P[1] > 2) return end(`The plan for the cats came on trip ${P[1]}, and it only helps from then on. What if you had drawn it sooner?`, `The design doc for the basket came in week ${P[1]}, and it only helps from then on. What if you had written it sooner?`);
    // the right plans came first. What was missing then are the boxes that you could have carried instead of answering
    return end(`Once ${F === 2 ? "the plan for the dogs was" : "the plans for dogs and cats were"} up, there was never more than one question at a time, and Marit has time for one. So what did your own answers cost?`, `Once ${F === 2 ? "the design doc for payment was" : "the design docs for payment and the basket were"} there, there was never more than one question at a time, and Marit has time for one. So what did your own answers cost?`);
  }

  // ----- the three demonstrations -----
  function run({ how, friends: F }, add) {
    const s = afternoon(F, false), one = F === 1, W = F - 1, w = num(W), say = (e, c, ask) => add(null, s, e, c, ask), O = ["one", "One", "two", "Two"];
    // first everybody stands there with empty hands
    const hall = s.hall; s.hall = []; s.next = 0; s.ready = false;
    say("Each box is for one animal: its blanket, its bowl, its toys. But which cage is Bella's? Nothing is written there. Only you and Marit, who's in charge, know who lives where. And Marit is on the phone: she has time for one question on each trip.",
      "Every ticket has an open question. What if a card is refused, for example? That isn't written down anywhere. Only you and Marit, your manager, know the answers. And Marit sits in meetings: she has time for one question a week.");
    s.hall = hall; s.next = F; s.ready = true;
    const go = L => { const X = trips(s, L); return X[X.length - 1]; };

    if (how === "carry") {
      say(`There's time for eight trips. ${one ? "Your friend carries one box each time" : `Your ${num(F)} friends carry one box each`}. You're quick and strong, and carry two. So what do you do? You run, of course.`,
        `You have eight weeks. ${one ? "Your colleague closes one ticket a week" : `Your ${num(F)} colleagues close one ticket a week each`}. You're fast, and close two. So what do you do? You close tickets, of course.`);
      go(["c"]);
      say(`You run, and your two boxes are in. "Which cage is Bella's?" asks ${one ? "your friend" : "a friend"}, and Marit has the answer. ${one ? "So your friend can go in as well." : `So that's one more box. The other ${W === 1 ? "friend has a question, too, and waits" : w + " have questions, too, and wait"} in the hall.`}`,
        `You close two tickets. "What if a card is refused?" asks ${one ? "your colleague" : "a colleague"}, and Marit has the answer. ${one ? "So your colleague can go on as well." : `So that's one more ticket. The other ${W === 1 ? "colleague has a question, too, and is" : w + " have questions, too, and are"} stuck.`}`,
        one ? null : { q: T(`You carry two boxes, and your ${num(F)} friends one each. How many boxes get in on the first trip?`, `You close two tickets a week, and your ${num(F)} colleagues one each. How many tickets are done after the first week?`), opts: [Up(num(F + 2)), "Three", "Two"], a: 1,
          why: T("Your friends don't know which cage is the right one. They have to ask, and Marit only has time for one question. So it's two boxes from you, and one more.", "Your colleagues can't go on until somebody answers their questions, and Marit only has time for one. So it's two tickets from you, and one more.") });
      go(["c"]);
      say(`The next box, the next question: "${ROOM[one ? 2 : 1].ask[0]}" It doesn't help to know which cage is Bella's, because each box is for a different animal. So whoever comes back from the rooms has to ask again.`,
        `The next ticket, the next question: "${ROOM[one ? 2 : 1].ask[1]}" It doesn't help to know what happens with refused cards. So whoever has finished a ticket is stuck again on the next one.`);
      go(["c"]);
      say(one ? "Three trips: six boxes from you, three from your friend. Everybody's impressed. And your friend never has to wait: there's only one question on each trip, and Marit has time for one." : "Three trips: six boxes from you, and three from all the others together. Everybody's impressed. And you know all the answers, too! But nobody can ask somebody who's running.",
        one ? "Three weeks: six tickets from you, three from your colleague. Everybody's impressed. And your colleague never has to wait: there's only one question a week, and Marit has time for one." : "Three weeks: six tickets from you, and three from all the others together. Everybody's impressed. And you know all the answers, too! But you look so busy that nobody asks you.");
      go(["c", "c"]);
      say(one ? "Two more trips, and again three boxes each time. With only one friend, nobody stands around. So it all runs as fast as it can." : `Two more trips, and again three boxes each time. It isn't hands that are missing: on every trip, ${w} of your friends just ${W === 1 ? "stands" : "stand"} there with a box and ${W === 1 ? "waits" : "wait"}.`,
        one ? "Two more weeks, and again three tickets each time. With only one colleague, nobody is stuck. So it all runs as fast as it can." : `Two more weeks, and again three tickets each time. It isn't people that are missing: every week, ${w} of your colleagues ${W === 1 ? "is" : "are"} stuck and just ${W === 1 ? "waits" : "wait"}.`,
        { q: T("Suppose one more friend came along to help. How many boxes would get in on each trip then?", "Suppose one more colleague joined the team. How many tickets would get done each week then?"), opts: ["Three", "Four", "Five"], a: 0,
          why: T("Three, as before. The new one would have a question, too, and Marit only has time for one. More hands don't help while everybody waits for the same person.", "Three, as before. The new one would have questions, too, and Marit only has time for one. More people don't help while everybody waits for the same person.") });
      go(["c", "c", "c"]);
      say(`You run as fast as you can until the end. Even if you could carry three at once, only 32 boxes would be in by six, and not 36.${one ? "" : " That would help a little, but your friends in the hall would still be waiting."}`,
        `You work as fast as you can until the end. Even if you could close three a week, only 32 tickets would be done at the launch, and not 36.${one ? "" : " That would help a little, but your colleagues would still be stuck."}`);
      s.from = s.t; s.fresh = [];
      say(one ? "Six o'clock, and the animals are here. 24 boxes are in, and 16 of them are yours. Twelve are missing, but with only one friend, more isn't possible. When nobody has to wait, running is the best you can do." : "Six o'clock, and the animals are here. 24 boxes are in, and 16 of them are yours. But twelve animals find an empty cage. You did your part better than anybody, and it wasn't enough.",
        one ? "The launch. 24 of 36 tickets are done, and 16 of them are yours. Twelve are missing, but with only one colleague, more isn't possible. When nobody is stuck, closing tickets is the best you can do." : "The launch. 24 of 36 tickets are done, and 16 of them are yours. For your level, that's excellent. But a third of the checkout is missing, and the next level is about the whole of it.",
        one ? { q: T("On which trip should you have hung a plan on the dogs' door, to show which cage is whose?", "In which week should you have written down how payment is meant to work?"), opts: [T("On the first trip", "In the first week"), T("On the last trip", "In the last week"), T("On none of them", "In none of them")], a: 2, why: T("A plan saves people from waiting for an answer. Here nobody had to wait, so it would only have cost you two boxes of your own.", "A design doc saves people from waiting for an answer. Here nobody had to wait, so it would only have cost you two tickets of your own.") }
          : { q: T("Next month, a shelter twice as big as this one moves. Will Marit put you in charge?", "The next project is twice as big. Will Marit let you lead it?"), opts: [T("Yes: nobody carries as much as you", "Yes: nobody closes as many tickets as you"), T("Not yet: she has only seen you carry", "Not yet: she has only seen you close tickets"), T("No: you were too slow", "No: you were too slow")], a: 1,
            why: T("A move like that is far too much for one pair of arms. She needs somebody who makes sure that all the others can carry, and she hasn't seen you do that yet.", "A whole project is too much for one fast person. She needs somebody who makes sure that all the others can work. That's the next level, and she hasn't seen you do it yet.") });
    } else if (how === "answer") {
      say(`There's time for eight trips. You could carry two boxes each time. But ${one ? "your friend has a question" : `your ${num(F)} friends ${F === 2 ? "both" : "all"} have a question`}, and you know the answer${one ? "" : "s"}. So today you stay in the hall, and answer whatever ${one ? "your friend asks" : "they ask"}.`,
        `You have eight weeks. You could close two tickets a week. But ${one ? "your colleague has a question" : `your ${num(F)} colleagues ${F === 2 ? "both" : "all"} have a question`}, and you know the answer${one ? "" : "s"}. So you keep your calendar free, and answer whatever ${one ? "your colleague asks" : "they ask"}.`);
      const d = F - 3; go(["a"]);
      say(one ? "You answer the only question, and one box is in. Marit could have done that, too. And your own two boxes are still in the van." : `You answer ${F === 2 ? "both" : `all ${num(F)}`} questions, so nobody has to wait. ${Up(num(F))} boxes are in: ${d ? `${num(Math.abs(d))} ${d < 0 ? "fewer" : "more"} than` : "just as many as"} when you run, and you haven't carried one of them.`,
        one ? "You answer the only question, and one ticket is done. Marit could have done that, too. And you haven't closed one yourself." : `You answer ${F === 2 ? "both" : `all ${num(F)}`} questions, so nobody is stuck. ${Up(num(F))} tickets are done: ${d ? `${num(Math.abs(d))} ${d < 0 ? "fewer" : "more"} than` : "just as many as"} when you close your own, and none of them is yours.`,
        { q: T("You carry nothing on this trip, and answer every question. Do more boxes get in than when you run?", "You close no ticket this week, and answer every question. Do more tickets get done than when you close your own?"), opts: [T("Yes, more", "Yes, more"), "Just as many", "No, fewer"], a: d > 0 ? 0 : d ? 2 : 1,
          why: T(`When you run, it's three: two from you, and one that Marit has an answer for. Now it's ${num(F)}: ${one ? "your friend's box" : "one from each of your friends"}.`, `When you close your own, it's three: two from you, and one that Marit has an answer for. Now it's ${num(F)}: ${one ? "your colleague's ticket" : "one from each of your colleagues"}.`) });
      const other = s.hall.map(h => ORDER[h[1]]).find(r => r) || 1; go(["a"]);
      say(`The next ${one ? "box, the next question" : "boxes, the next questions"}. What you said about Bella doesn't help with ${ROOM[other].on[0]}, because each box is for a different animal. So you have to answer again, on every single trip.`,
        `The next ${one ? "ticket, the next question" : "tickets, the next questions"}. What you said about refused cards doesn't help with ${ROOM[other].on[1]}. So you have to answer again, every single week.`);
      go(["a", "a", "a"]);
      say(one ? "Three more trips, three more boxes. Marit would have had time for that one question on each trip. So it makes no difference that you're there." : `Three more trips, ${num(3 * F)} more boxes, and everybody's glad that you're there. But you can't leave the hall for a minute: each answer helps one person once, and then it's used up.`,
        one ? "Three more weeks, three more tickets. Marit would have had time for that one question a week. So it makes no difference that you're there." : `Three more weeks, ${num(3 * F)} more tickets, and everybody's glad that you're there. But you can't take a day off: each answer helps one person once, and then it's used up.`,
        { q: T("Suppose you had to leave for one trip. How many boxes would get in without you?", "Suppose you were ill for a week. How many tickets would get done without you?"), opts: ["None", "One", T("As many as with you: they know it by now", "As many as with you: they know it by now")].slice(0, one ? 2 : 3), a: 1,
          why: one ? T("Marit has time for one question, and there's only one. So it would be the same without you.", "Marit has time for one question, and there's only one. So it would be the same without you.") : T("Only Marit would be left, and she has time for one question. What you've said so far was about other animals.", "Only Marit would be left, and she has time for one question. What you've said so far was about other tickets.") });
      go(["a", "a", "a"]);
      say(one ? "You stand there until the end. Your two arms would have been worth more than your answers." : "You stand there until the end, and they go on asking. What could give them the answers if you weren't there?", one ? "You sit there until the end. Two tickets a week would have been worth more than your answers." : "You sit there until the end, and they go on asking. What could give them the answers if you weren't there?");
      s.from = s.t; s.fresh = [];
      say(["", "Six o'clock, and the animals are here. Only 8 boxes are in: when you run, it's 24. With one friend, Marit can answer everything, and nobody needs you in the hall.", "Six o'clock, and the animals are here. 16 boxes are in: when you run, it's 24. For two friends, it isn't worth standing in the hall all afternoon.", "Six o'clock, and the animals are here. 24 boxes are in: just as many as when you run, and you haven't carried one. So helping counts as much as carrying. But it all depended on you, until the last minute.", "Six o'clock, and the animals are here. 32 boxes are in, eight more than when you run. The more people have questions, the more your answers are worth. But it all depended on you, until the last minute.", "Six o'clock, and the animals are here. All 36 boxes are in, and you haven't carried one. With five friends, your answers are worth more than your arms. But it all depended on you, until the last minute."][F],
        ["", "The launch. Only 8 tickets are done: when you close your own, it's 24. With one colleague, Marit can answer everything, and nobody needs your free calendar.", "The launch. 16 tickets are done: when you close your own, it's 24. For two colleagues, it isn't worth keeping your whole calendar free.", "The launch. 24 tickets are done: just as many as when you close your own, and none of them is yours. So helping counts as much as closing tickets. But it all depended on you, until the last day.", "The launch. 32 tickets are done, eight more than when you close your own. The more people have questions, the more your answers are worth. But it all depended on you, until the last day.", "The launch. All 36 tickets are done, and none of them is yours. With five colleagues, your answers are worth more than your own tickets. But it all depended on you, until the last day."][F]);
    } else {
      say("There's time for eight trips. You could carry two boxes each time. But today you begin with a plan for every room: it shows which cage is whose, and it hangs on the door. Each plan takes you as long as one trip.",
        "You have eight weeks. You could close two tickets a week. But this time you begin with a design doc for every area: one page that says how it should work. Each one takes you a week.");
      const k = s.hall.filter(h => !ORDER[h[1]]).length, x = go(["p0"]), y = x.total, some = [...new Set([1, k, y])].sort((a, b) => a - b);   // only Marit's one, only the dogs, or both
      say(`You draw a plan of the dog room, and hang it on the door. ${k === 1 ? `${one ? "Your friend" : "One friend"} holds a box for a dog, looks at the plan and goes in` : `${Up(num(k))} friends hold a box for a dog, look at the plan and go in`}. From now on, nobody has to ask about dogs any more.`,
        `You write the design doc for payment. ${k === 1 ? `${one ? "Your colleague" : "One colleague"} has a ticket about payment, reads it and can go on` : `${Up(num(k))} colleagues have a ticket about payment, read it and can go on`}. From now on, nobody has to ask about payment any more.`,
        { q: T("You draw a plan of the dog room, and carry nothing on this trip. How many boxes get in all the same?", "You write a design doc for payment, and close no ticket this week. How many get done all the same?"), opts: ["None", ...some.map(n => Up(num(n)))], a: some.length,
          why: T(`${one ? "Your friend holds" : k === 1 ? "One friend holds" : `${Up(num(k))} friends hold`} a box for a dog, and ${k === 1 ? "sees" : "see"} on the door where it goes.${x.marit === null ? "" : " And Marit answers one question, as always."} ${y === 3 ? "That makes three: just as many as when you run." : `That makes ${num(y)}.`}`, `${one ? "Your colleague has" : k === 1 ? "One colleague has" : `${Up(num(k))} colleagues have`} a ticket about payment, and ${k === 1 ? "finds" : "find"} the answer in there.${x.marit === null ? "" : " And Marit answers one question, as always."} ${y === 3 ? "That makes three: just as many as when you close your own." : `That makes ${num(y)}.`}`) });
      const y2 = go(["p1"]).total;
      say(`The second plan, for the cats. You still haven't carried anything, and it doesn't look like work. ${one ? "Only one box gets in on each trip." : `But again ${num(y2)} boxes are in, and nobody needs you for dogs and cats any more.`}`,
        `The second design doc, for the basket. You still haven't closed a ticket, and it doesn't look like much. ${one ? "Only one ticket gets done each week." : `But again ${num(y2)} tickets are done, and nobody needs you for payment and the basket any more.`}`);
      go(["p2"]);
      say("You want to do it properly, so you draw a plan for the birds, too. But only five boxes are for birds. Marit could have answered those few questions.", "You want to do it properly, so you write one for delivery, too. But only five tickets are about delivery. Marit could have answered those few questions.",
        F > 4 ? null : { q: T("Only five boxes are for birds, and three for fish. Are plans for them worth two of your trips?", "Only five tickets are about delivery, and three about emails. Are docs for them worth two of your weeks?"), opts: [T("Yes, then nobody has to ask at all", "Yes, then nobody has to ask at all"), T("No, Marit has time for those few questions", "No, Marit has time for those few questions"), T("Yes, it's only fair to the birds and the fish", "Yes, every area deserves a document")], a: 1,
          why: T("From now on, there's never more than one question at a time about birds or fish, and Marit has time for one. So these two plans only cost you four boxes of your own.", "From now on, there's never more than one question at a time about delivery or emails, and Marit has time for one. So these two only cost you four tickets of your own.") });
      go(["p3"]);
      say("And the last plan, for three fish. Now there's one on every door. Half of the time is over, and you haven't carried a single box.", "And the last one, for three tickets about emails. Now every area has a design doc. Half of the time is over, and you haven't closed a single ticket.");
      const z = go(["c"]).total;
      say(one ? "Now you run, too. Your friend goes straight in. But Marit would have had time for that one question anyway. So it's three boxes on each trip, just as many as without any plans." : `Now you run, too. And look at the hall: nobody waits, because everybody can read on the doors where to go. That's ${num(z)} boxes on one trip. Without any plans, it was always three.`,
        one ? "Now you close tickets, too. Your colleague never has to ask. But Marit would have had time for that one question anyway. So it's three tickets a week, just as many as without any docs." : `Now you close tickets, too. And nobody is stuck, because everybody finds the answers in the docs. That's ${num(z)} tickets in one week. Without any docs, it was always three.`);
      if (!s.over) go(["c", "c", "c"]);
      say(one ? "Three more trips, and three boxes each time. The four trips from the beginning are missing now." : "And so it goes on. Two boxes on each trip are yours. The others would get in without you, too: the plans hang there, whether you're in the hall or not.",
        one ? "Three more weeks, and three tickets each time. The four weeks from the beginning are missing now." : "And so it goes on. Two tickets a week are yours. The others would get done without you, too: the docs are there, whether you are or not.");
      s.from = s.t; s.fresh = [];
      say(["", "Six o'clock, and the animals are here. Only 16 boxes are in: when you just run, it's 24. A plan helps people who would have to wait. With only one friend, nobody has to.", "Six o'clock, and the animals are here. 24 boxes are in: just as many as when you only run. The plans have brought as much as they've cost. Would fewer have been better?", "Six o'clock, and the animals are here. 32 boxes are in: when you just run, it's 24. And you carried only eight of them. But four are missing. Did every room need a plan?", "Six o'clock, and the animals are here. All 36 boxes are in: when you just run, it's 24. And you carried only eight of them. Not every room needed a plan, but it was enough.", "It's a quarter to six, and all 36 boxes are in. You carried only six of them. With five friends, a plan saves so many questions that it pays off quickly."][F],
        ["", "The launch. Only 16 tickets are done: when you just close your own, it's 24. A design doc helps people who would have to wait. With only one colleague, nobody has to.", "The launch. 24 tickets are done: just as many as when you only close your own. The docs have brought as much as they've cost. Would fewer have been better?", "The launch. 32 tickets are done: when you just close your own, it's 24. And only eight of them are yours. But four are missing. Did every area need a design doc?", "The launch. All 36 tickets are done: when you just close your own, it's 24. And only eight of them are yours. Not every area needed a design doc, but it was enough.", "Week 7, and all 36 tickets are done. Only six of them are yours. With five colleagues, a design doc saves so many questions that it pays off quickly."][F]);
    }
    return outOf(s);
  }

  PLAY({
    id: "career.levels",
    name: ({ how }) => how === "carry" ? T("You carry twice as much. Why isn't it enough?", "You close the most tickets. Why aren't you senior yet?") : how === "answer" ? T("Everybody asks you. Is that the best way to help?", "Everybody asks you. Is that the best way to help?") : T("A plan on every door. Is that the best way to help?", "A design doc for everything. Is that the best way?"),
    story: ({ friends: F }) => T(`An animal shelter moves today. 36 boxes must be in the right cages when the animals come at six. ${F === 1 ? "A friend helps you." : "Your friends help."}`, `The new checkout goes live in eight weeks: 36 tickets for you and ${F === 1 ? "a colleague" : "your team"}. Nobody is as fast as you.`),
    second: ["At work", "blocks"],
    task: T("See how far you get. Then it's your turn: use your eight trips so that as many boxes as possible get in.", "See how far you get. Then it's your turn: use your eight weeks so that as many tickets as possible get done."),
    press: T("On your turn, press the van to carry, a friend to answer all questions, or a room to hang a plan on its door.", "On your turn, press the tickets to close two, a colleague to answer all, or an area to write its design doc."),
    watch: ({ how, friends: F }) => F === 1 ? T("The hall. Does your friend ever have to wait there?", "Your colleague in the middle. Is there ever more than one question at a time?") : how === "carry" ? T("Your friends in the hall. What are they waiting for, and what would get them going?", "Your colleagues in the middle. What are they waiting for, and what would get them going?") : how === "answer" ? T("The hall after each trip. Can anybody go on without you?", "Your colleagues after each week. Can anybody go on without you?") : T("The hall. Who still has to ask, and which plans made the difference?", "Your colleagues. Who still has to ask, and which docs made the difference?"),
    got({ how, friends: F }) {
      if (how === "carry") return F === 1 ? T("With only one friend, nobody has to wait: Marit can answer every question. So running is right. It stops being enough as soon as several people wait for an answer at the same time.", "With only one colleague, nobody has to wait: Marit can answer every question. So closing tickets is right. It stops being enough as soon as several people wait for answers.")
        : T("If you only carry, twelve boxes are missing at six, although nobody is as fast as you. It isn't hands that are missing, but answers. You have them all, but nobody can ask somebody who's running.", "If you only close tickets, twelve are missing at the launch, although nobody is as fast as you. It isn't speed that's missing, but answers. You have them all, but nobody asks somebody who looks so busy.");
      if (how === "answer") return F < 3 ? T("Helping isn't always the best use of your time. With so few friends, hardly anybody has to wait. So your own two boxes are worth more than your answers.", "Helping isn't always the best use of your time. With so few colleagues, hardly anybody has to wait. So your own two tickets are worth more than your answers.")
        : T(`If you only answer questions, ${F === 3 ? "just as many" : "more"} boxes get in. So helping others counts. But an answer helps one person once, and on the next trip they all need you again.`, `If you only answer questions, ${F === 3 ? "just as many" : "more"} tickets get done. So helping others counts. But an answer helps one person once, and the week after that they all need you again.`);
      return F === 1 ? T("A plan helps people who would have to wait for an answer. With only one friend, nobody has to. So the four plans only cost you boxes of your own.", "A design doc helps people who would have to wait for an answer. With only one colleague, nobody has to. So the four docs only cost you tickets of your own.")
        : T("Drawing plans looks like doing nothing. But after that, everybody goes on without you, on every trip. Not every room needs one, though: if there are only a few questions, somebody can just answer them.", "Writing a design doc looks like doing nothing. But after that, everybody goes on without you, every week. Not every area needs one, though: if there are only a few questions, somebody can just answer them.");
    },
    quiz: { q: T("Marit needs somebody to organise the summer party, with thirty helpers. What would show her that you can do it?", "Marit writes down why you should become a senior. Which sentence helps you the most?"),
      opts: [T("You carried more boxes than anybody else", "Closed more tickets than anybody else"), T("Because of you, everybody could carry", "Wrote the plan that the whole team worked from"), T("You didn't sit down for a minute", "Was the last to go home every evening")], a: 1,
      why: T("With thirty helpers, two more boxes make no difference. What counts then is that thirty people know what to do, without having to wait for you.", "Closing the most tickets shows that you're very good at your present level. The next level is about problems that are too big for one person. So the sentence has to show what others could do because of you.") },
    start: { how: "carry", friends: 3 },
    inputs: [
      { k: "how", n: T("What you do", "What you do"), t: "pick", opts: [["carry", T("Carry boxes", "Close tickets")], ["answer", T("Answer questions", "Answer questions")], ["plans", T("A plan for every room", "A doc for every area")]] },
      { k: "friends", n: T("Friends who help", "Colleagues"), t: "range", min: 1, max: 5 },
    ],
    restart: true,
    tries: [
      { n: T("Answer every question", "Answer every question"), inp: { how: "answer", friends: 3 } },
      { n: T("A plan for every room", "A doc for every area"), inp: { how: "plans", friends: 3 } },
      { n: T("Plans, but only one friend", "Docs, but only one colleague"), inp: { how: "plans", friends: 1 } },
    ],
    random: r => ({ how: ["carry", "answer", "plans"][Math.floor(r() * 3)], friends: 1 + Math.floor(r() * 5) }),
    hint: T("Count the empty cages in each room. For which room will you be asked most often?", "Count the open tickets in each area. In which one will you be asked most often?"),
    run,
    acts(s) {
      if (!s.mine) return [{ k: "mine", n: "Now it's my turn", ic: "press" }];
      const again = { k: "mine", n: T("Once more from four o'clock", "Once more from week 1"), ic: "reset" };
      if (s.over) return [again];
      return [{ k: "c", n: T("Carry two boxes", "Close two tickets"), ic: "fwd" }, { k: "a", n: "Answer all questions", ic: "speak" }, ...ROOM.map((q, r) => ({ k: "p" + r, more: true, n: both(v => `${["Plan", "Doc"][v]}: ${q.n[v]}`), ic: "note", off: s.plan[r] > 0 })), { ...again, more: true }];
    },
    act(s, k, add) {
      if (k === "mine") {
        Object.assign(s, afternoon(s.F, true));
        return add(null, s, `It's four o'clock again, and now you decide. Press the van, and you carry two boxes. Press a friend, and you answer ${s.F === 1 ? "the question" : "all the questions"}. Press a room, and you draw a plan for its door: which cage is whose. Each of these takes one trip.`,
          `Back to the start, and now you decide. Press the tickets, and you close two. Press a colleague, and you answer ${s.F === 1 ? "the question" : "all the questions"}. Press an area, and you write its design doc: one page that says how it should work. Each of these takes a week.`);
      }
      if (!s.mine || s.over || k[0] === "p" && s.plan[+k[1]]) return;
      const x = trips(s, [k])[0]; add(null, s, tale(s, x, 0), tale(s, x, 1));
      if (s.over) { s.from = s.t; s.fresh = []; add(null, s, ending(s, 0), ending(s, 1)); }
    },
    tap: k => ({ act: k }),
    out: R => outOf(R.steps[R.steps.length - 1].s),
    draw(s, { code: C }) {
      const v = C ? 1 : 0, P = [], push = (...x) => P.push(...x), text = (k, x, y, t) => push({ s: "text", k, x, y, v: t }), small = (k, x, y, t) => push({ s: "circle", k, x, y: y + 9, r: 0, v: t }), pic = (k, p, x, y, r, cls) => push({ s: "pic", k, pic: p, x, y, r, cls: cls || "" });
      const box = (a, y, w, h, r = 8) => [[a + w - r, y + r, -90], [a + w - r, y + h - r, 0], [a + r, y + h - r, 90], [a + r, y + r, 180]].flatMap(([p, q, d]) => [0, 30, 60, 90].map(i => [p + r * Math.cos((d + i) * Math.PI / 180), q + r * Math.sin((d + i) * Math.PI / 180)])), rect = (k, a, y, w, h, o = {}) => push({ s: "poly", k, pts: box(a, y, w, h, o.r), ...o });
      const open = s.mine && !s.over, CARD = "var(--card);fill-opacity:1", hours = ["4:00", "4:15", "4:30", "4:45", "5:00", "5:15", "5:30", "5:45", "6:00"][s.t], what = a => a === "c" ? C ? "ticket" : "parcel" : a === "a" ? "chat" : C ? "paper" : "map";
      text("head", 173, 4, C ? `${s.t ? `Week ${s.t} of 8` : "The start"}: ${s.in} of 36 tickets are done` : `${hours}: ${s.in} of 36 boxes are in`);

      // the house: four rooms with their cages, and in each door a place for a plan
      rect("house", -2, 15, 350, 242, { r: 10, fill: CARD });
      const Y0 = 20, S = 20;
      ROOM.forEach((q, r) => {
        const x0 = [2.5, 112.5, 190.8, 269.1][r], W = r ? 74.3 : 106, cols = r ? 3 : 5, has = s.plan[r] > 0, gx = x0 + (W - cols * S) / 2, gy = Y0 + 25, at = i => [gx + i % cols * S, gy + Math.floor(i / cols) * S];
        rect("room" + r, x0, Y0, W, 135, { cls: open && !has ? "wait" : "", fill: has ? "var(--acsoft);fill-opacity:1" : CARD, ...(open && !has ? { tap: "p" + r, lbl: C ? `${q.n[v]}: write the design doc` : `${q.n[v]}: draw a plan of this room` } : {}) });
        pic("ani" + r, q.pic[v], x0 + (r ? 11.5 : 13.5), Y0 + 12.5, r ? 17 : 20); text("nam" + r, x0 + 24 + (W - 26) / 2, Y0 + 12.5, q.n[v]);
        // the new ones, one mark for each row
        for (let row = 0; row * cols < s.rooms[r].length; row++) {
          const f = [0, 1, 2, 3, 4].slice(0, cols).filter(c => s.fresh.includes(s.rooms[r][row * cols + c])); if (!f.length) continue;
          const [x, y] = at(row * cols + f[0]), e = x + f.length * S; push({ s: "poly", k: `new${r}-${row}`, pts: [[x, y], [e, y], [e, y + S], [x, y + S]], cls: "on", fill: "var(--acline);fill-opacity:1" });
        }
        // one line that runs round every cage
        const L = []; for (let i = 0; i < OF[r]; i++) { const [x, y] = at(i); if (i && i % cols === 0) L.push([gx, y - S], [gx, y]); L.push([x, y], [x + S, y], [x + S, y + S], [x, y + S], [x, y]); if (i % cols === cols - 1 && i + 1 < OF[r]) L.push([gx, y]); }
        push({ s: "poly", k: "cages" + r, open: true, pts: L });
        rect("door" + r, x0 + W / 2 - 14, Y0 + 109, 28, 26, { r: 3, cls: has ? "on" : "wait", fill: CARD, ...(has ? {} : { line: "var(--inbd)" }) }); if (has) pic("plan" + r, C ? "paper" : "map", x0 + W / 2, Y0 + 122, 21);
        s.rooms[r].forEach((b, i) => { const [x, y] = at(i); pic("b" + b, C ? "ticket" : "parcel", x + S / 2, y + S / 2, 16); });
      });

      // the hall: you, your friends with what they hold, and Marit
      const n = s.F + 2, cw = 346 / n, cx = i => cw * (i + .5), last = s.did[s.did.length - 1], HY = 181, BY = 219, LY = 245;
      const who = C ? ["man", "woman", "boss", "worker", "oldman"] : ["man", "woman", "worker", "child", "oldman"];
      rect("meR", cx(0) - cw / 2 + 2, 160, cw - 4, 94, open ? { cls: "wait", fill: CARD, tap: "c", lbl: C ? "You: close two tickets" : "You: carry two boxes" } : { fill: "none", line: "none" });
      for (let p = 0; p < s.F; p++) {
        const h = s.hall.find(q => q[0] === p), x = cx(p + 1), knows = h && s.plan[ORDER[h[1]]] > 0;
        rect("fr" + p, x - cw / 2 + 2, 160, cw - 4, 94, open ? { cls: "wait", fill: CARD, tap: "a", lbl: C ? "A colleague: answer everybody's questions" : "A friend: answer everybody's questions" } : { fill: "none", line: "none" });
        pic("man" + p, who[p], x - (h && !knows ? 5 : 0), HY, 34);
        if (h) { pic("b" + h[1], ROOM[ORDER[h[1]]].pic[v], x, BY, 21, "seen"); text("st" + p, x, LY, knows ? "knows" : s.late.includes(p) ? "waits" : "asks"); if (!knows) text("q" + p, x + 14, HY - 9, "?"); } else if (s.ready) text("st" + p, x, LY, "done");
      }
      if (!s.ready) text("team", (cx(1) + cx(s.F)) / 2, BY - 8, C ? s.F > 1 ? "your team" : "your colleague" : s.F > 1 ? "your friends" : "your friend");
      pic("me", !C && last === "c" ? "runner" : "person", cx(0), HY, 34); if (last) pic("do", what(last), cx(0), BY, 22); text("you", cx(0), LY, "You");
      pic("marit", "oldwoman", cx(n - 1), HY, 34); pic("busy", C ? "calendar" : "call", cx(n - 1), BY, 20); text("mar", cx(n - 1), LY, "Marit");

      // the van and what comes next
      const left = N - s.next, show = Math.min(left, 7);
      rect("van", -2, 262, 350, 44, open ? { cls: "wait", fill: CARD, tap: "c", lbl: C ? "Open tickets: close two" : "The van: carry two boxes" } : { fill: "none", line: "none" });
      pic("truck", C ? "checklist" : "truck", 23, 284, C ? 30 : 36);
      for (let i = 0; i < show; i++) pic("b" + (s.next + i), ROOM[ORDER[s.next + i]].pic[v], 63 + i * 36, 284, 21, "seen");
      if (left > show) text("rest", 324, 284, `+ ${left - show}`); else if (!left) text("rest", 173, 284, C ? "no open tickets left" : "the van is empty");

      // how many got in on each trip, and what you did
      small("s0", 22, 319, C ? "Tickets" : "Boxes"); small("s1", 22, 332, C ? "a week" : "per trip");
      for (let i = 0; i < TRIPS; i++) { const x = 48 + i * 37.3, a = s.did[i], hot = i >= s.from && i < s.t; rect("c" + i, x, 312, 35, 27, { r: 6, cls: hot ? "on" : open && i === s.t ? "wait" : a ? "seen" : "" }); if (a) { pic("a" + i, what(a), x + 11, 325.5, 15); text("n" + i, x + 25.5, 325.5, String(s.per[i])); } }
      const B = s.by;
      return [{ t: "scene", k: "move", can: C ? "Press the tickets, a colleague or an area" : "Press the van, a friend or a room", x: [0, 346], y: [0, 341], h: 355, down: true, mw: 500, shapes: P, alt: `${C ? "" : hours + ": "}${s.in} of 36 ${C ? "tickets are done" : "boxes are in"}. ${ROOM.map((q, r) => `${q.n[v]}: ${s.rooms[r].length} of ${OF[r]}${s.plan[r] ? C ? ", with a design doc" : ", with a plan on the door" : ""}`).join(". ")}.` },
        { t: "bars", k: "who", more: true, cap: C ? "Who closed the tickets" : "Who carried the boxes", max: 36, items: [["You", s.own], ["Others, after asking Marit", B.marit], ["Others, after asking you", B.told], [C ? "Others, with a design doc" : "Others, with a plan", B.plan]].map(([n, x], i) => ({ k: "w" + i, n, v: x, show: x })) }];
    },
    goals: [
      { n: T("On your turn, get at least 30 boxes in with three friends", "On your turn, get at least 30 tickets done with three colleagues"), ok: x => x.s.mine && x.s.in >= 30 && x.inp.friends === 3, by: { acts: ["mine", "p0", ...times("c", 7)] } },
      { n: T("With three friends, get all 36 boxes in", "With three colleagues, get all 36 tickets done"), ok: x => x.s.mine && x.s.in === N && x.inp.friends === 3, by: { acts: ["mine", "p0", "p1", ...times("c", 6)] } },
      { n: T("With only one friend, get 24 boxes in on your turn", "With only one colleague, get 24 tickets done on your turn"), ok: x => x.s.mine && x.s.in >= 24 && x.inp.friends === 1, by: { inp: { how: "carry", friends: 1 }, acts: ["mine", ...times("c", 8)] } },
    ],
    think: ["Ask yourself once a week: <b>who is waiting for something that only I know?</b> That's often the most useful thing you can work on.", "Faster isn't bigger. Twice as many small tasks are still small tasks. Look for what stops several people at once.", "Do many people ask the same kind of question? Write the answer down where they walk past it. If it's only one or two, just answer.", "When it's done, say what others could do because of it. Whoever decides about your level can only go by what they've seen."],
    life: ["A big family cooks together. The best cook could chop everything alone. But it's faster to write down first who does what.", "You know the way, and your friends don't. If you run ahead, you're there first, and then you wait. If you draw a map, everybody arrives.", "Everybody used to ask Grandpa which rubbish goes into which bin. Since he put pictures on the bins, he can drink his coffee in peace."],
    map: [["A box that somebody hands you", "A task: what a junior is trusted with"], ["The whole cat room is ready", "A feature: mid-level"], ["Every box is in its cage by six", "A whole project: senior"], ["Three shelters move on one day", "Several teams: staff"], ["\"Which cage is Bella's?\"", "An open question that blocks a ticket"], ["You answer in the hall", "You answer in a private message: it helps one person, once"], ["A plan on the door", "A design doc: it answers everybody, even when you aren't there"], ["What Marit has seen you do", "The evidence for a promotion"]],
    limit: "Real colleagues find out a lot by themselves, and they don't get stuck on every ticket. A design doc needs other people's questions and ideas, too, and it's rarely finished in one go. All the numbers are invented. And one good project is seldom enough: for a promotion, many companies want to see it more than once, and each one draws the lines between the levels in its own way.",
    pre: `BOXES = [int(x) for x in "${ORDER.join("")}"]
TRIPS = {"carry": ["c"] * 8, "answer": ["a"] * 8, "plans": ["p0", "p1", "p2", "p3"] + ["c"] * 4}
def afternoon(friends, trips):
    van, plans, own, per = BOXES[friends:], set(), 0, []
    hall = BOXES[:friends]
    for what in trips:
        if len(per) == 8 or sum(per) == len(BOXES):
            break
        got_in = 0
        if what[0] == "p":
            plans.add(int(what[1]))
        for _ in range(2 if what == "c" else 0):
            if van:
                van.pop(0)
            elif hall:
                waits = [i for i, box in enumerate(hall) if box not in plans]
                hall.pop(waits[-1] if waits else -1)
            else:
                continue
            got_in += 1
        own += got_in
        asked, stay = False, []
        for box in hall:
            if box in plans or what == "a":
                got_in += 1
            elif not asked:
                asked, got_in = True, got_in + 1
            else:
                stay.append(box)
        hall = stay + [van.pop(0) for _ in range(min(friends - len(stay), len(van)))]
        per.append(got_in)
    return [sum(per), own, per]
def play(how, friends, acts):
    if "mine" not in acts:
        return afternoon(friends, TRIPS[how])
    last = len(acts) - 1 - acts[::-1].index("mine")
    return afternoon(friends, acts[last + 1:])`,
    py: ({ how, friends }, acts) => `play("${how}", ${friends}, ${JSON.stringify(acts || [])})`,
  });
})();
// ==== career.onboarding ====
// You try one key after the other and never know whether the next one fits or none at all: a limit that you set before you start keeps one single door from eating up the whole hour.
(() => {
  const DAY = 30, NEVER = 9, RING = 20, FLAGS = 11;   // time in steps of one key (2 minutes) or one idea (10 minutes)
  const DAYS = { usual: [1, 2, 1, 4, 0, 1, 3, 1], sorted: [1, 1, 2, 1, 1, 2, 1, 1], mess: [6, 0, 5, 8, 0, 7, 0, 5] };   // which key opens each door, 0: none of them
  const MORE = [[1, 2, 0, 1, 3], [2, 1, 5, 1, 2], [1, 3, 1, 0, 2], [2, 1, 1, 7, 1], [1, 0, 2, 1, 2], [1, 2, 1, 3, 6]];   // the doors of the learner's own turns
  const T = (e, c) => ({ e, c }), Up = t => t[0].toUpperCase() + t.slice(1), NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], num = n => NUM[n] || String(n);
  const ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth", "13th", "14th", "15th", "16th", "17th", "18th", "19th", "20th"], and = L => L.length < 2 ? L[0] : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  // a length of time in words, and the time on the clock
  const dur = (u, v) => { const m = u * (v ? 10 : 2), h = Math.floor(m / 60), r = m % 60; return [h ? h === 1 ? "an hour" : `${num(h)} hours` : "", r || !h ? `${num(r)} minutes` : ""].filter(Boolean).join(" and "); };
  const short = (u, v) => { const m = u * (v ? 10 : 2); return v && m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? " " + m % 60 : ""}` : `${m} min`; };
  const clock = (t, v) => { const m = (v ? 720 : 540) + t * (v ? 10 : 2), h = Math.floor(m / 60); return `${h > 12 ? h - 12 : h}:${String(m % 60).padStart(2, "0")}`; };
  // the glass houses, or the problems on the way: name, drawing, what Samira says about the right key, and what she says if no key fits
  const DOOR = [
    { n: ["the palm house", "the program that won't start"], pic: ["island", "terminal"], key: ["It's the small round one.", "It needs a settings file. Copy the example."] },
    { n: ["the rose house", "the red test"], pic: ["flower", "bug"], key: ["It's the one with the red dot.", "It only works from the main folder."], odd: ["That door slides. You have to push it to the left.", "It's been red for weeks. We all skip it, and nobody has written that down."] },
    { n: ["the bee house", "the missing file"], pic: ["bee", "folder"], key: ["It's the flat one with the two holes.", "It has had a new name since last month."] },
    { n: ["the jungle house", "the broken build"], pic: ["leaf", "gear"], key: ["It's the long one with the green ribbon.", "Clear away the old files first."] },
    { n: ["the night house", "the locked test data"], pic: ["moon", "database"], key: ["It's the black one.", "Choose 'test' at the top, and not 'real'."], odd: ["It isn't locked at all. The door only sticks: you have to lift it a little.", "You need access for that, and only I can give it to you. There you are."] },
    { n: ["the fruit house", "the strange word"], pic: ["fruit", "book"], key: ["It's the thin one, next to the bottle opener.", "That's our old name for the shop."] },
    { n: ["the bird house", "the style check"], pic: ["bird", "checklist"], key: ["It's the one with the broken head.", "One line is too long. Break it in two."], odd: ["There's a hook at the top, on the inside. You can reach it through the little window.", "It wants the number of the ticket in the title. That isn't written anywhere."] },
    { n: ["the pond house", "the review"], pic: ["fish", "people"], key: ["It's the heavy one, right at the end.", "Put my name on it. Then I'll have a look."] },
  ];
  const ODD = [["It isn't locked at all. You have to lift the door a little.", "You need access for that. One moment, there you are."], ["That one opens to the other side: pull, don't push.", "That isn't your mistake. The test system had stopped. I've started it again."], ["The lock is new. I still have its key in my pocket.", "That's an old rule: the name has to begin with a small letter. It isn't written anywhere."]];
  const KEYS = [["It's the small round one.", "That's in the guide, right at the bottom."], ["It's the long one with the green ribbon.", "Somebody else had that last month. Here's the link."], ["It's the one with the broken head.", "It has a new name now. Look for that."], ["It's the thin one, next to the bottle opener.", "Look at the last change. It's the same problem."], ["It's the flat one with the two holes.", "You have to start it again after that."]];

  // ----- the hour. t: your time, her: what Samira has lost, i: the door you're at, n: keys tried there, per: what each door has cost -----
  const begin = (places, q, mine, round) => ({ places, q, mine, round, t: 0, now: 0, her: 0, i: 0, n: 0, open: 0, per: [], log: [], help: false, over: false });
  const at = s => s.per[s.i] || (s.per[s.i] = { n: 0, ask: 0, you: 0, her: 0, open: 0, from: s.t });
  const done = s => { at(s).open = 1; s.open++; };
  function key(s) { const p = at(s); p.n++; p.you++; s.n = p.n; s.t++; s.now = s.t; if (p.n === s.places[s.i]) { done(s); return true; } return false; }
  function call(s) { const p = at(s), d = Math.min(s.q, DAY - s.t); p.ask = 1; p.you += d; p.her += d; s.log.push([s.t, d]); s.t += d; s.now = s.t; s.her += d; if (d === s.q) { done(s); return true; } return false; }
  // the whole hour with one rule, without a story
  function rule(places, limit, q) {
    const s = begin(places, q, false, 0);
    for (; s.i < places.length && s.t < DAY; s.i++) { let ok = false; while (!ok && s.t < DAY) { if (limit !== NEVER && at(s).n === limit) { ok = call(s); break; } ok = key(s); } }
    return s;
  }
  const outOf = s => [s.open, s.t, s.her, s.per.map(p => p.you + p.her)], least = (k, q) => k ? Math.min(k, 2 * q) : 2 * q, flags = s => Math.max(0, Math.min(FLAGS, Math.floor((s.now - s.her) / 2)));
  const names = (L, v) => and(L.map(i => DOOR[i].n[v]));

  // ----- the demonstration -----
  function run({ limit, day, cost: q }, add) {
    const places = DAYS[day], s = begin(places, q, false, 0), never = limit === NEVER, say = (e, c, ask) => add(null, s, e, c, ask), both = (f, ask) => say(f(0), f(1), ask), n2 = 2 * q, N = places.length;
    say("It's nine, on the first day of your holiday job. At ten, visitors walk through eight glass houses, one behind the other, and you open the doors. You get a ring with twenty keys, and nothing is written on them. The locks are stiff, so each key takes you two minutes.",
      "Your first small change in a new team is written. It's noon, and at five the next version of the app goes out. On the way there, eight problems come up, one after the other. For each of them, you try one idea after the next, and each idea takes you ten minutes.");
    both(v => [`Samira knows every door. But she's up on a ${q === 1 ? "low" : q === 2 ? "high" : "very high"} ladder, hanging up flags for the visitors. If you call her, she has to climb down and up again. That costs each of you ${dur(q, 0)}.`, `Samira knows every problem here. But she's deep in her own work, and that has to be ready at five, too. If you ask her, she has to get out of it and back in. That costs each of you ${dur(q, 1)}.`][v]
      + (never ? [" You don't want to disturb her, so you'll do it alone.", " You don't want to look slow, so you'll do it alone."][v] : limit ? ` So you set a timer: ${dur(limit, v)} for each ${["door", "problem"][v]}. When it rings, you'll ask.` : [" You call her anyway, at every door, before you try a key.", " You ask her anyway, each time, before you try anything yourself."][v]));

    const easy = i => i < N && places[i] > 0 && (never || places[i] <= limit), told = { quick: 0, ask: 0, hard: 0, flag: 0 };
    const own = L => both(v => {
      const first = !told.quick, big = L.length === 1 && places[L[0]] > 3, k0 = places[L[0]], t = L.map((i, j) => `${Up(DOOR[i].n[v])}: ${big ? "only " : j || k0 > 1 ? "" : first ? "your very " : ""}${big || j || k0 > 1 || !first ? "the " : ""}${ORD[places[i]]}${j ? "" : [" key fits", " idea helps"][v]}.`.replace("your very first key", "the very first key")).join(" ");
      if (big) return `${t} ${places[L[0]] === limit ? "That was just before the timer rang. " : ""}It's ${clock(s.t, v)}, and ${num(s.open)} of the eight ${[s.open === 1 ? "glass houses is open" : "glass houses are open", s.open === 1 ? "problems is solved" : "problems are solved"][v]}.`;
      if (s.open === N) return `${t} ${[`It's ${clock(s.t, 0)}, and the last door is open.`, `It's ${clock(s.t, 1)}, and the last problem is solved.`][v]}`;
      return `${t} ${never ? first ? "Nobody had to help you." : told.quick === 1 ? "See? You don't need anybody." : "And you still haven't asked anybody." : first ? ["For such doors, you don't need anybody.", "For such problems, you don't need anybody."][v] : told.ask ? "The timer didn't ring." : "The timer hasn't rung yet."}`;
    });
    let i = 0;
    while (i < N && s.t < DAY) {
      s.help = false;
      if (easy(i)) {   // doors that you open yourself: up to three in one step
        const L = []; while (easy(i) && L.length < (told.quick ? 3 : 1) && s.t < DAY && (L.length === 0 || places[i] < 4 && places[L[0]] < 4)) { s.i = i; while (s.t < DAY && !key(s)); if (at(s).open) { L.push(i); i++; } else break; }
        if (L.length) { own(L); told.quick++; } if (s.t >= DAY && !at(s).open) break; continue;
      }
      s.i = i; s.n = 0;
      if (never) { stuck(i); i++; break; }
      while (at(s).n < limit && s.t < DAY) key(s);
      if (s.t >= DAY) break;
      const k = places[i], odd = k === 0, words = v => (odd ? DOOR[i].odd || ODD[0] : DOOR[i].key)[v];
      if (limit && !told.ask) both(v => `${Up(DOOR[i].n[v])}. ${[`The first key doesn't fit${limit > 1 ? `, and ${limit === 2 ? "neither does the second" : `neither do the next ${num(limit - 1)}`}` : ""}.`, `Your first idea doesn't help${limit > 1 ? `, and ${limit === 2 ? "neither does the second" : `neither do the next ${num(limit - 1)}`}` : ""}.`][v]} The timer rings: ${dur(limit, v)} ${dur(limit, v) === "an hour" ? "is" : "are"} over.`);
      s.help = true; const ok = call(s); if (!ok) break;
      const after = v => odd ? [" No key in the world would have opened it.", " None of your ideas would have changed that."][v] : limit && k === limit + 1 ? [" That was the next key! But you couldn't know that.", " That was your next idea! But you couldn't know that."][v] : ` It would have been your ${ORD[k]} ${["try", "idea"][v]}.`;
      if (limit && !told.ask) both(v => `You: "${[`It isn't one of these ${num(limit)}.`, `I've tried these ${num(limit)} things.`][v].replace("one of these one", "the first one").replace("these one things", "one thing")}" ${["Samira climbs down.", "Samira stops her work."][v]} "${Up(DOOR[i].n[v])}? ${words(v)}"${after(v)}`,
        { q: T("The timer rings. But the next key could be the right one! What do you do?", "The timer rings. But the next idea could be the right one! What do you do?"), opts: [T("Try just one more key", "Try just one more idea"), T("Call Samira, as planned", "Ask Samira, as planned"), T("Try the whole ring first", "Try everything else first")], a: 1,
          why: T("The next key could always be the right one. That's true now, and it will be true after ten more keys. So it's no reason to go on. That's why you decide before you start.", "The next idea could always be the right one. That's true now, and it will be true after ten more ideas. So it's no reason to go on. That's why you decide before you start.") });
      else if (limit) both(v => `${Up(DOOR[i].n[v])}: the timer rings again, and you ask. "${words(v)}"${after(v)}`);
      else if (!told.ask) both(v => [`${Up(DOOR[i].n[0])}. You call Samira before you try a key. She climbs down. "${words(0)}" Then she climbs up again.`, `${Up(DOOR[i].n[1])}. You ask Samira before you try anything. She stops her work. "${words(1)}" Then she has to find her way back in.`][v] + ` ${Up(dur(q, v))} for you, and ${dur(q, v)} for her.` + (k === 1 ? [" The very first key would have fitted.", " Your very first idea would have helped."][v] : after(v)));
      else if (odd || k > n2) { both(v => `${Up(DOOR[i].n[v])}. "${words(v)}"${after(v)}${told.hard ? "" : [" Here it was good to call her at once.", " Here it was good to ask at once."][v]}`); told.hard++; }
      else {   // at once, at doors where you could have found the key: up to three in one step
        const L = [i]; while (L.length < 3 && i + 1 < N && places[i + 1] > 0 && places[i + 1] <= n2 && DAY - s.t >= q) { i++; s.i = i; s.n = 0; call(s); L.push(i); }
        told.flag++; both(v => [`The same at ${names(L, 0)}: Samira climbs down and up${L.length > 1 ? " each time" : ""}.${flags(s) ? "" : ["", " She hasn't hung up a single flag since nine o'clock.", " There still isn't a single flag up."][told.flag] || ""}`, `The same with ${names(L, 1)}: Samira stops her work${L.length > 1 ? " each time" : ""}.${flags(s) ? "" : ["", " She hasn't got anything done herself since noon.", " She still hasn't got anything done herself."][told.flag] || ""}`][v]);
      }
      told.ask++; i++;
    }
    // no limit, and no key fits
    function stuck(i) {
      const from = s.t; while (at(s).n < n2 && s.t < DAY) key(s);
      both(v => `${Up(DOOR[i].n[v])}. ${[`The first key doesn't fit, and ${n2 === 2 ? "neither does the second" : `neither do the next ${num(n2 - 1)}`}. That's ${dur(n2, 0)} for this one door.`, `Your first idea doesn't help, and ${n2 === 2 ? "neither does the second" : `neither do the next ${num(n2 - 1)}`}. That's ${dur(n2, 1)} for this one problem.`][v]}`,
        { q: T(`${Up(num(s.open))} ${s.open === 1 ? "door" : "doors"} in ${dur(from, 0)}, and nobody had to help you. How many of the eight will be open at ten?`, `${Up(num(s.open))} ${s.open === 1 ? "problem" : "problems"} in ${dur(from, 1)}, and nobody had to help you. How many of the eight will be solved at five?`), opts: ["All eight", "Seven", Up(num(s.open))], a: 2,
          why: T("One hard door is enough. It looks just like the others, so you keep trying, and nothing tells you when to stop.", "One hard problem is enough. It looks just like the others, so you keep trying, and nothing tells you when to stop.") });
      while (at(s).n < RING && s.t < DAY) key(s);
      both(v => [`But you don't call her. Just one more key, and one more! Now you've tried all twenty, and none fits. But one of them has to! Maybe you didn't turn it hard enough? So you start again with the first one.`, `But you don't ask her. Just one more idea, and one more! Now you've tried twenty, and none of them helped. But something has to! Maybe you made a mistake the first time? So you start again with the first one.`][v],
        { q: T(`You've tried ${num(n2)} keys at this door. The next one could be right. What's the best thing to do?`, `You've tried ${num(n2)} ideas for this problem. The next one could be right. What's the best thing to do?`), opts: [T("Go on: you're surely nearly there", "Go on: you're surely nearly there"), T("Call Samira", "Ask Samira"), T("Try all twenty once, and then see", "Try everything once, and then see")], a: 1,
          why: T(`You can't know whether it's the next key or none of them. A question costs the two of you ${dur(n2, 0)} together, and then it's over. Going on can cost you the whole hour.`, `You can't know whether it's the next idea or none of them. A question costs the two of you ${dur(n2, 1)} together, and then it's over. Going on can cost you the whole afternoon.`) });
      while (s.t < DAY) key(s); s.help = true;
      both(v => [`Ten o'clock. The visitors are at the gate, and you're still standing at the same door. Samira climbs down. "${Up(DOOR[i].n[0])}? ${(DOOR[i].odd || ODD[0])[0]}" No key in the world would have opened it.`, `Five o'clock. The new version goes out, and you're still sitting at the same problem. Samira looks over. "${Up(DOOR[i].n[1])}? ${(DOOR[i].odd || ODD[0])[1]}" None of your ideas would have changed that.`][v]);
    }

    // the end: what is ready
    const D = s.open, where = Math.min(s.i, N - 1), late = s.t >= DAY && D < N && !never && !(s.per[where] && s.per[where].open), asks = s.per.filter(p => p.ask).length, total = s.t + s.her; s.now = DAY; s.help = never && D < N; s.over = true;
    const F = flags(s), hard = s.per.filter((p, i) => p.ask && least(places[i], q) === n2).length, big = s.per.map((p, i) => [p.you, i]).sort((a, b) => b[0] - a[0])[0];
    both(v => {
      const e = v === 0, head = never && D < N ? "" : late ? [`Ten o'clock, and you're still at ${DOOR[where].n[0]}. `, `Five o'clock, and you're still busy with ${DOOR[where].n[1]}. `][v] : ["Ten o'clock. ", "Five o'clock. "][v];
      const a = D === N ? ["All eight glass houses are open", "Your change goes out with the new version"][v] : [`Only ${num(D)} of the eight glass houses ${D === 1 ? "is" : "are"} open`, `Only ${num(D)} of the eight problems ${D === 1 ? "is" : "are"} solved, so your change doesn't go out`][v];
      if (never && D < N) { const rest = N - 1 - where, soon = places.slice(where + 1).filter(k => k > 0 && k < 4).length; return `${a}. ${[`One door has cost you ${dur(big[0], 0)}. You never got to the ${num(rest)} behind it${soon === rest ? `, and they would have opened with one of the first three keys` : ""}.`, `One problem has cost you ${dur(big[0], 1)}. You never got to the ${num(rest)} after it${soon === rest ? `, and one of your first three ideas would have solved each of them` : ""}.`][v]}`; }
      const b = F === FLAGS ? ["all the flags are up", "Samira's own work is done"][v] : F === 0 ? ["not one flag is up", "Samira hasn't got anything done herself"][v] : [`${num(FLAGS - F)} ${FLAGS - F === 1 ? "flag is" : "flags are"} missing`, `Samira hasn't finished her own work`][v];
      const link = (D === N) === (F === FLAGS) ? ", and " : ", but ", lost = `All that has cost the two of you ${dur(total, v)}`;
      const why = never || !asks ? e ? "Nobody had to climb down. It went well today, but you only know that now." : "Nobody had to stop their work. It went well today, but you only know that now."
        : !limit ? day === "mess" ? e ? "With so many hard doors, that's still the best rule." : "With so many hard problems, that's still the best rule." : F < FLAGS ? e ? `She climbed down ${num(asks)} times, and that cost her ${dur(s.her, 0)}.` : `She stopped her work ${num(asks)} times, and that cost her ${dur(s.her, 1)}.` : e ? "Her ladder is low, so a question costs little." : "She gets back into her work quickly, so a question costs little."
          : D < N ? e ? "On a day with so many hard doors, it's better to call her sooner." : "On a day with so many hard problems, it's better to ask sooner."
            : F < FLAGS ? e ? "Your timer rings so early that Samira has to climb down again and again." : "Your timer rings so early that Samira has to stop her work again and again."
              : hard === 1 ? e ? "One door could have cost you the whole hour. The timer stopped you in time." : "One problem could have cost you the whole afternoon. The timer stopped you in time." : e ? "No door could eat up the whole hour." : "No problem could eat up the whole afternoon.";
      return `${head}${a}${link}${b}. ${lost}. ${why}`;
    }, never ? D < N ? { q: T("At nine, you don't know yet which doors are hard. What would have been a good rule?", "At noon, you don't know yet which problems are hard. What would have been a good rule?"), opts: [q > 1 && day !== "mess" ? T("Call her before the first key", "Ask her before the first idea") : T("Call her when it's nearly ten", "Ask her when it's nearly five"), T(`Call her after ${num(n2)} keys`, `Ask her after ${num(n2)} ideas`), T("Call her after all twenty keys", "Ask her after twenty ideas")], a: 1,
      why: T(`${Up(num(n2))} keys take you ${dur(n2, 0)}, and a question costs the two of you ${dur(n2, 0)} as well. So a hard door costs ${dur(2 * n2, 0)} in all, and not ${dur(big[0], 0)}. And easy doors open without her.`, `${Up(num(n2))} ideas take you ${dur(n2, 1)}, and a question costs the two of you ${dur(n2, 1)} as well. So a hard problem costs ${dur(2 * n2, 1)} in all, and not ${dur(big[0], 1)}. And you solve the easy ones without her.`) }
      : { q: T("It worked without any help. Is it a good rule never to ask?", "It worked without any help. Is it a good rule never to ask?"), opts: [T("Yes: today has shown that it works", "Yes: today has shown that it works"), T("No: one hard door would have been enough", "No: one hard problem would have been enough"), T("Yes: that way, nobody is disturbed", "Yes: that way, nobody is disturbed")], a: 1,
        why: T("Today every key was among the first two. That was luck, not the rule. On another day one door doesn't open at all, and then you stand there for the whole hour.", "Today one of your first two ideas was always right. That was luck, not the rule. On another day one problem can't be solved that way at all, and then you sit there until five.") }
      : !limit ? { q: T("You've asked at every door. What did all your questions cost?", "You've asked about every problem. What did all your questions cost?"), opts: [T("Nothing: asking is free", "Nothing: asking is free"), T(`${Up(dur(s.t, 0))}`, `${Up(dur(s.t, 1))}`), T(`${Up(dur(total, 0))}`, `${Up(dur(total, 1))}`)], a: 2,
        why: T(`${Up(dur(s.t, 0))} is only your part. Each question took Samira just as long. You don't notice that if you only look at your own doors.`, `${Up(dur(s.t, 1))} is only your part. Each question took Samira just as long. You don't notice that if you only look at your own problems.`) }
        : { q: T("Suppose the ladder were twice as high, so that a question cost twice as much. How would a good timer change?", "Suppose a question cost the two of you twice as much. How would a good timer change?"), opts: ["It would ring later", "It would ring sooner", "It would ring at the same time"], a: 0,
          why: T("The more a question costs, the longer it's worth trying alone first. A good time is about as long as the question costs the two of you together.", "The more a question costs, the longer it's worth trying alone first. A good time is about as long as the question costs the two of you together.") });
    return outOf(s);
  }

  // ----- your own turn -----
  function step(s, k, v) {
    const p = s.per[s.i], j = s.i + 1, n = p.n, q2 = 2 * s.q, place = s.places[s.i];
    if (k === "k") {
      if (p.open) return [`The ${ORD[n]} key fits! Door ${j} has cost you ${dur(n, 0)}.`, `Your ${ORD[n]} idea helps! Problem ${j} has cost you ${dur(n, 1)}.`][v];
      if (n > RING) return [`${n === RING + 1 ? "You start again with the first key." : `The ${ORD[n - RING]} key, once more.`} It still doesn't fit. That's ${dur(n, 0)}.`, `${n === RING + 1 ? "You start again with your first idea." : `Your ${ORD[n - RING]} idea, once more.`} It still doesn't help. That's ${dur(n, 1)}.`][v];
      return [`The ${ORD[n]} key doesn't fit${n > 1 ? ", either" : ""}.`, `Your ${ORD[n]} idea doesn't help${n > 1 ? ", either" : ""}.`][v] + (n === q2 ? ` That's ${dur(n, v)}: as long as a question would cost the two of you.` : n > q2 ? ` That's ${dur(n, v)}. ${n === RING ? ["You've tried the whole ring now.", "You're running out of ideas."][v] : ["Perhaps it's the next key. Perhaps it's none.", "Perhaps it's the next idea. Perhaps it's none."][v]}` : "");
    }
    const odd = place === 0, words = (odd ? ODD[((s.round >> 1) + 1) % 3] : KEYS[(s.round + s.i) % 5])[v];
    return `${n ? `You: "${[n === 1 ? "It isn't the first one." : n < RING ? `It isn't one of these ${num(n)}.` : "None of these keys fits.", n === 1 ? "I've tried one thing." : n > RING ? "I've tried everything, and some of it twice." : `I've tried ${num(n)} things.`][v]}" ` : ""}${["Samira climbs down.", "Samira stops her work."][v]} "${words}" ` + (odd ? ["No key on your ring would have opened it.", "None of your ideas would have changed that."][v] : place === n + 1 && n ? ["That was the next key! But you couldn't know that.", "That was your next idea! But you couldn't know that."][v] : `It would have been your ${ORD[place]} ${["try", "idea"][v]}.`) + (p.open ? [` Door ${j} has cost the two of you ${dur(p.you + p.her, 0)}.`, ` Problem ${j} has cost the two of you ${dur(p.you + p.her, 1)}.`][v] : "");
  }
  function result(s, v) {
    const N = s.places.length, q2 = 2 * s.q, T1 = s.t + s.her, R = rule(s.places, q2, s.q), T2 = R.t + R.her, L = s.per.map((p, i) => ({ p, i, k: s.places[i], c: p.you + p.her, b: least(s.places[i], s.q) })), most = f => L.filter(f).sort((a, b) => b.c - b.b - a.c + a.b)[0];
    if (s.open < N) {   // the time is over, and that's always because of one door
      const w = [...L].sort((a, b) => b.p.n - a.p.n)[0], all = w.p.n > RING;
      return [`Ten o'clock, and only ${num(s.open)} of the five doors ${s.open === 1 ? "is" : "are"} open. At door ${w.i + 1}, you tried ${all ? "all the keys, and then you started again" : `${num(w.p.n)} keys`}. When would you have called Samira if you had decided that before you started?`,
        `Five o'clock, and only ${num(s.open)} of the five problems ${s.open === 1 ? "is" : "are"} solved. For problem ${w.i + 1}, you tried ${all ? "all your ideas, and then you started again" : `${num(w.p.n)} ideas`}. When would you have asked Samira if you had decided that before you started?`][v];
    }
    const long = most(x => x.p.n > q2 && x.p.ask), luck = most(x => x.p.n > q2), early = most(x => x.c > 2 * x.b);
    return [`All five doors are open at ${clock(s.t, 0)}. That has cost the two of you ${dur(T1, 0)}. With a timer for ${dur(q2, 0)}, it would have been ${T1 === T2 ? "just as much" : dur(T2, 0)}.`, `All five problems are solved at ${clock(s.t, 1)}. That has cost the two of you ${dur(T1, 1)}. With a timer for ${dur(q2, 1)}, it would have been ${T1 === T2 ? "just as much" : dur(T2, 1)}.`][v] + " "
      + (long ? [`At door ${long.i + 1}, you tried ${num(long.p.n)} keys before you called her.`, `For problem ${long.i + 1}, you tried ${num(long.p.n)} ideas before you asked.`][v]
        : T1 < T2 ? ["This time, your own way was better. Would you bet on it again, with five other doors?", "This time, your own way was better. Would you bet on it again, with five other problems?"][v]
          : luck ? [`At door ${luck.i + 1}, the ${ORD[luck.p.n]} key was the right one. But it could also have been none of them.`, `For problem ${luck.i + 1}, your ${ORD[luck.p.n]} idea was the right one. But it could also have been none of them.`][v]
            : early ? [`Door ${early.i + 1} would have opened with the ${ORD[early.k]} key. That's ${dur(early.b, 0)}, and not ${dur(early.c, 0)}.`, `Your ${ORD[early.k]} idea would have solved problem ${early.i + 1}. That's ${dur(early.b, 1)}, and not ${dur(early.c, 1)}.`][v]
              : ["And no door has cost you more than double what it had to.", "And no problem has cost you more than double what it had to."][v]);
  }

  PLAY({
    id: "career.onboarding",
    name: ({ limit, day }) => limit === NEVER && day === "sorted" ? T("You never ask, and it works. Is that a good rule?", "You never ask, and it works. Is that a good rule?") : limit === NEVER ? T("Just one more key! Why is it ten o'clock already?", "Just one more try! Why is it five o'clock already?") : limit ? T("A timer for every door. When do you stop trying?", "A timer for every problem. When do you stop trying?") : T("You ask at once, every time. Who pays for it?", "You ask at once, every time. Who pays for it?"),
    story: T("First day of a holiday job in a big garden. At ten, visitors walk through eight glass houses, and you open the doors.", "Your first small change in a new team. It could go out at five today, but eight problems come up on the way."),
    second: ["At work", "blocks"],
    task: T("See how the hour goes. Then it's your turn with five more doors: one more key, or ask Samira?", "See how the afternoon goes. Then it's your turn with five more problems: one more idea, or ask Samira?"),
    press: T("On your turn, press the door to try the next key, or Samira to call her down from the ladder.", "On your turn, press the problem to try the next idea, or Samira to ask her."),
    watch: ({ limit, day }) => limit === NEVER ? day === "sorted" ? T("The two bars at the bottom. How much of your hour do eight easy doors take?", "The two bars at the bottom. How much of your afternoon do eight easy problems take?") : T("The two bars at the bottom. Which door takes up most of your hour?", "The two bars at the bottom. Which problem takes up most of your afternoon?") : limit ? T("The two bars at the bottom. How much can one single door cost you now?", "The two bars at the bottom. How much can one single problem cost you now?") : T("The two bars at the bottom. Who pays for your questions?", "The two bars at the bottom. Who pays for your questions?"),
    got: ({ limit }) => limit === NEVER ? T("Before each key, you can say: just one more. You never know whether it's the next one or none at all. So without a limit, one single door can eat up the whole hour.", "Before each try, you can say: just one more. You never know whether it's the next one or none at all. So without a limit, one single problem can eat up the whole afternoon.")
      : limit ? T("With a timer, no single door can eat up the whole hour. A good length is about what a question costs the two of you: then no door ever costs you more than double what it had to.", "With a timer, no single problem can eat up the whole afternoon. A good length is about what a question costs the two of you: then nothing ever costs you more than double what it had to.")
        : T("If you ask at once, somebody else pays for it, too, even at doors that open with the first key. That's only a good rule if nearly every door is a hard one, or if a question costs next to nothing.", "If you ask at once, somebody else pays for it, too, even when your first idea would have helped. That's only a good rule if nearly everything is hard, or if a question costs next to nothing."),
    quiz: { q: T("Tomorrow, there's another lock. When do you decide how long you'll try alone?", "On Monday, something new stops you. When do you decide how long you'll try alone?"),
      opts: [T("Before the first key", "Before the first try"), T("When it begins to feel too long", "When it begins to feel too long"), T("When you've tried every key", "When you've run out of ideas")], a: 0,
      why: T("Once you've started, the next key always looks like the right one. Before you start, you can still think about it calmly. Then the timer decides, and not your hope.", "Once you've started, the next idea always looks like the right one. Before you start, you can still think about it calmly. Then the timer decides, and not your hope.") },
    start: { limit: NEVER, day: "usual", cost: 2 },
    inputs: [
      { k: "limit", n: T("You ask", "You ask"), t: "range", min: 0, max: NEVER, fmt: (x, C) => x === NEVER ? "never" : x ? `after ${x * (C ? 10 : 2)} min` : "at once" },
      { k: "day", n: T("The keys", "The problems"), t: "pick", opts: [["usual", T("As usual", "As usual")], ["sorted", T("Well sorted", "Easy ones")], ["mess", T("A mess", "Hard ones")]] },
      { k: "cost", n: T("A question costs each of you", "A question costs each of you"), t: "pick", num: true, opts: [[1, T("2 min", "10 min")], [2, T("4 min", "20 min")], [4, T("8 min", "40 min")]] },
    ],
    keep: true,
    tries: [
      { n: T("Ask at once", "Ask at once"), inp: { limit: 0, day: "usual", cost: 2 } },
      { n: T("A timer for 16 minutes", "A timer for 80 minutes"), inp: { limit: 8, day: "usual", cost: 2 } },
      { n: T("Never ask, and it goes well", "Never ask, and it goes well"), inp: { limit: NEVER, day: "sorted", cost: 2 } },
    ],
    random(r) { const day = ["usual", "sorted", "mess"][Math.floor(r() * 3)], cost = [1, 2, 4][Math.floor(r() * 3)], limit = Math.floor(r() * 10); return { limit: !limit && (day === "mess" || cost === 1) ? 1 : day === "usual" && cost === 2 && limit === 4 ? 6 : limit, day, cost }; },
    hint: T("What does a question cost the two of you together? How many keys can you try in that time?", "What does a question cost the two of you together? How many ideas can you try in that time?"),
    run,
    acts(s) {
      if (!s.mine) return [{ k: "mine", n: "Now it's my turn", ic: "press" }];
      const more = { k: "mine", n: T("Five more doors", "Five more problems"), ic: "reset" };
      return s.over ? [more] : [{ k: "k", n: T("Try the next key", "Try the next idea"), ic: "fwd" }, { k: "q", n: "Ask Samira", ic: "speak" }, { ...more, more: true }];
    },
    act(s, k, add) {
      if (k === "mine") {
        const round = (s.mine ? s.round : 0) + 1; Object.assign(s, begin(MORE[(round - 1) % MORE.length], s.q, true, round));
        return add(null, s, `The next morning: five more glass houses, one behind the other, and another ring of keys. This time, you decide. Press the door to try the next key: two minutes. Or press Samira, and she climbs down and helps: ${dur(s.q, 0)} for each of you.`,
          `Your next change, and five more problems, one after the other. This time, you decide. Press the problem to try the next idea: ten minutes. Or press Samira, and she helps: ${dur(s.q, 1)} for each of you.`);
      }
      if (!s.mine || s.over) return;
      if (s.per[s.i] && s.per[s.i].open) { s.i++; s.n = 0; }
      s.help = k === "q"; const ok = k === "q" ? call(s) : key(s);
      add(null, s, step(s, k, 0), step(s, k, 1));
      if (ok && s.i === s.places.length - 1 || s.t >= DAY) { s.over = true; s.help = false; add(null, s, result(s, 0), result(s, 1)); }
    },
    tap: k => ({ act: k }),
    out: R => outOf(R.steps[R.steps.length - 1].s),
    draw(s, { code: C }) {
      const v = C ? 1 : 0, P = [], push = (...x) => P.push(...x), text = (k, x, y, t) => push({ s: "text", k, x, y, v: t }), small = (k, x, y, t) => push({ s: "circle", k, x, y: y + 9, r: 0, v: t }), pic = (k, p, x, y, r, cls) => push({ s: "pic", k, pic: p, x, y, r, cls: cls || "" });
      const CARD = "var(--card);fill-opacity:1", SOFT = "var(--acsoft);fill-opacity:1", LINE = "var(--acline);fill-opacity:1", DARK = "var(--ac);fill-opacity:1", poly = (k, pts, o = {}) => push({ s: "poly", k, pts, ...o }), rect = (k, a, y, w, h, o) => poly(k, [[a, y], [a + w, y], [a + w, y + h], [a, y + h]], o);
      const N = s.places.length, open = s.mine && s.open < N && s.t < DAY, cx = i => 25 + (i < 4 ? i : 7 - i) * 53, cy = i => i < 4 ? 40 : 124, F = flags(s);
      text("head", 173, 3, C ? `${clock(s.now, 1)}: ${s.open} of ${N} problems are solved` : `${clock(s.now, 0)}: ${s.open} of ${N} glass houses are open`);

      // the glass houses, or the problems on the way
      const here = !s.over || s.open < N ? Math.min(s.i, N - 1) : -1;
      const next = s.per[s.i] && s.per[s.i].open ? s.i + 1 : s.i;   // the door that a press belongs to
      if (open) { const x = cx(next), y = cy(next); poly("press", [[x - 26, y - 27], [x + 26, y - 27], ...Array(40).fill([x + 26, y + 62]), [x - 26, y + 62]], { cls: "wait", fill: CARD, tap: "k", lbl: C ? `Problem ${next + 1}: try the next idea` : `Door ${next + 1}: try the next key` }); }
      poly("way", [[cx(0), 48], [214, 48], [214, 132], [cx(N - 1), 132]], { open: true });
      for (let i = 0; i < N; i++) {
        const x = cx(i), y = cy(i), p = s.per[i], ok = p && p.open, o = { fill: ok ? SOFT : CARD, cls: ok ? "on" : "" };
        if (C) rect("h" + i, x - 21, y - 21, 42, 42, o); else poly("h" + i, [[x, y - 23], [x + 22, y - 9], [x + 22, y + 22], [x - 22, y + 22], [x - 22, y - 9]], o);
        if (s.mine) text("p" + i, x, y + 1, String(i + 1)); else pic("p" + i, DOOR[i].pic[v], x, y + (C ? -2 : 1), 21);
        if (ok) poly("ok" + i, [[x + 8, y + 14], [x + 12, y + 18], [x + 19, y + 9]], { open: true, cls: "on" }); else if (!C) pic("lock" + i, "lock", x + 14, y + 14, 13);
      }
      if (here >= 0) { const x = cx(here), y = cy(here) + 41; pic("me", "person", x - (s.help ? 12 : s.n ? 7 : 0), y, 28); if (s.help) pic("sam", C ? "woman" : "worker", x + 14, y, 28); else if (s.n) pic("key", C ? "bulb" : "key", x + 15, y, 17); }

      // Samira and her own work: a high ladder and a row of flags, or a desk and a row of tasks
      const H = { 1: 62, 2: 92, 4: 122 }[s.q], GY = 184, top = C ? 62 : GY - H - 26, fx = j => 230 + j * 10.6;
      if (open) poly("sampress", [[218, top - 12], [347, top - 12], [347, GY + 3], [347, GY + 3], [347, GY + 3], [218, GY + 3]], { cls: "wait", fill: CARD, tap: "q", lbl: C ? "Samira: ask her" : "Samira: call her down" });
      if (C) { for (let j = 0; j < FLAGS; j++) rect("f" + j, fx(j) - 4, top, 8.6, 12, j < F ? { fill: LINE, cls: "on" } : { fill: CARD }); pic("desk", "laptop", 283, 112, 46); }
      else {
        poly("rope", [[224, GY], [224, top], [342, top], [342, GY]], { open: true });
        for (let j = 0; j < FLAGS; j++) poly("f" + j, [[fx(j) - 4.6, top], [fx(j) + 4.6, top], [fx(j), top + 14]], j < F ? { fill: LINE, cls: "on" } : { fill: CARD });
        const a = 272, b = 294, L = [[a, GY], [a, top + 22]]; for (let y = top + 28, l = 0; y < GY; y += 12, l++) L.push([a, y], [b, y], [a, y]); push({ s: "poly", k: "ladder", open: true, pts: [[a, GY], ...L.slice(1), [a, GY]] }); poly("rail", [[b, GY], [b, top + 22]], { open: true });
      }
      if (!s.help) pic("sam", C ? "woman" : "worker", 283, C ? 152 : top + 30, 32);
      small("fl", C ? 283 : 250, C ? top + 23 : top + 24, C ? `${F} of ${FLAGS} of her tasks` : `${F} of ${FLAGS}`);

      // the hour: what your time went on, and Samira's
      const X0 = 50, U = 8.3, X = t => X0 + t * U, R1 = 207, R2 = 227, h = 15, p = s.per[here];
      text("you", 21, R1 + h / 2, "You"); text("sname", 21, R2 + h / 2, "Samira"); rect("b1", X0, R1, DAY * U, h, { fill: CARD }); rect("b2", X0, R2, DAY * U, h, { fill: CARD });
      s.per.forEach((q, i) => { if (!q) return; const a = q.from, k = q.you - q.her; if (k) rect("k" + i, X(a), R1, k * U, h, { fill: LINE }); if (q.her) { rect("q" + i, X(a + k), R1, q.her * U, h, { fill: DARK }); rect("r" + i, X(a + k), R2, q.her * U, h, { fill: DARK }); } if (k > 2 && !s.mine) pic("t" + i, DOOR[i].pic[v], X(a + k / 2), R1 + h / 2, 13); });
      small("m1", 322, R1 + 11, short(s.t, v)); small("m2", 322, R2 + 11, short(s.her, v));
      (C ? [0, 6, 12, 18, 24, 30] : [0, 7.5, 15, 22.5, 30]).forEach((t, j) => small("a" + j, X(t), R2 + 27, clock(t, v)));
      rect("g1", 84, R2 + 34, 11, 9, { fill: LINE }); small("g2", 128, R2 + 43, C ? "trying ideas" : "trying keys"); rect("g3", 184, R2 + 34, 11, 9, { fill: DARK }); small("g4", 226, R2 + 43, "a question");
      if (s.now) poly("now", [[X(s.now), R1 - 3], [X(s.now), R2 + h + 3]], { open: true, cls: "on" });

      const rows = s.per.map((q, i) => q ? { k: "d" + i, cells: [s.mine ? `${C ? "Problem" : "Door"} ${i + 1}` : Up(DOOR[i].n[v].replace(/^the (locked )?| that won't start$/g, "")), `${q.n}${q.ask ? " + question" : ""}`, short(q.you + q.her, v), q.open ? short(least(s.places[i], s.q), v) : "?"] } : null).filter(Boolean);
      return [{ t: "scene", k: "hour", x: [0, 346], y: [0, 275], h: 289, down: true, mw: 500, shapes: P, alt: `${clock(s.now, v)}. ${s.open} of ${N} ${C ? "problems are solved" : "glass houses are open"}. You've used ${short(s.t, v)}, and Samira has lost ${short(s.her, v)}. ${F} of ${FLAGS} ${C ? "of her tasks are done" : "flags are up"}.` },
        { t: "table", k: "per", more: true, cap: C ? "What each problem cost the two of you" : "What each door cost the two of you", cols: [C ? "Problem" : "Door", C ? "Ideas" : "Keys", "Cost", "At best"], rows }];
    },
    goals: [
      { n: T("With the usual keys and 4 minutes for a question, open all the doors in 42 minutes, yours and Samira's together", "With the usual problems and 20 minutes for a question, solve them all in 3 hours 30, yours and Samira's together"), ok: x => x.end && !x.s.mine && x.inp.day === "usual" && x.inp.cost === 2 && x.s.open === 8 && x.s.t + x.s.her === 21, by: { inp: { limit: 4, day: "usual", cost: 2 } } },
      { n: T("On your turn, ask Samira at least once, and the two of you need no more time than with the timer", "On your turn, ask Samira at least once, and the two of you need no more time than with the timer"), ok: x => { if (!x.s.mine || !x.s.over || !x.s.her || x.s.open < x.s.places.length) return false; const r = rule(x.s.places, 2 * x.s.q, x.s.q); return x.s.t + x.s.her <= r.t + r.her; }, by: { acts: ["mine", "k", "k", "k", "k", "k", "k", "k", "q", "k", "k", "k", "k"] } },
      { n: T("Find a case in which it's best to ask at once, and show it", "Find a case in which it's best to ask at once, and show it"), ok: x => { if (!x.end || x.s.mine || x.inp.limit) return false; const a = rule(DAYS[x.inp.day], 0, x.inp.cost); for (let l = 1; l <= NEVER; l++) { const b = rule(DAYS[x.inp.day], l, x.inp.cost); if (b.open > a.open || b.open === a.open && b.t + b.her < a.t + a.her) return false; } return true; }, by: { inp: { limit: 0, day: "mess", cost: 2 } } },
    ],
    think: ["Decide <b>before you start</b> how long you'll try alone. Once you've started, \"just one more\" always sounds right.", "How long? About as long as a question costs the two of you together. At work, 30 to 60 minutes is a good first guess. If nearly everything is new to you, ask sooner.", "When you ask, say what you've already tried. Then the other person doesn't have to begin at zero.", "Write the answer down where the next person will look for it. Then nobody has to climb down for it again."],
    life: ["One maths problem takes up the whole evening, and the other five aren't done. Give each one 15 minutes, then go on, and ask tomorrow.", "You can't find the right platform. Looking around for two minutes is fine. Then ask somebody, before the train leaves.", "You've been stuck in a game all weekend. Set an alarm before you start. When it rings, look at the hint."],
    map: [["A door that won't open", "A problem that stops you"], ["The next key on the ring", "The next idea that you try"], ["The timer", "The time-box"], ["Samira climbs down and up again", "A colleague gets out of her work, and has to find her way back in"], ["The door that isn't locked at all", "Something you can't solve alone: missing access, a habit, an old decision"], ["\"It isn't one of these four\"", "You say what you've tried"], ["The flags", "Samira's own work: you don't see what your question costs there"]],
    limit: "Real problems aren't a ring of keys: with a little experience, you try the most likely idea first. In a chat, an answer can take hours, so do something else in the meantime. All the minutes are invented: what a question costs depends on the people and on their work. And in a good team, somebody shows you round on your first day, and you can collect small questions for one talk.",
    pre: `DAYS = {"usual": [1, 2, 1, 4, 0, 1, 3, 1], "sorted": [1, 1, 2, 1, 1, 2, 1, 1], "mess": [6, 0, 5, 8, 0, 7, 0, 5]}
MORE = [[1, 2, 0, 1, 3], [2, 1, 5, 1, 2], [1, 3, 1, 0, 2], [2, 1, 1, 7, 1], [1, 0, 2, 1, 2], [1, 2, 1, 3, 6]]
def with_rule(doors, limit, cost):
    you = her = opened = 0
    each = []
    for place in doors:
        if you == 30:
            break
        alone = limit if limit < 9 else 10 ** 6
        found = 0 < place <= alone
        keys = min(place if found else alone, 30 - you)
        you += keys
        ask = 0 if found else min(cost, 30 - you)
        you, her = you + ask, her + ask
        opened += (keys == place) if found else (ask == cost)
        each.append(keys + 2 * ask)
    return [opened, you, her, each]
def by_hand(doors, cost, moves):
    you = her = 0
    each, keys, opened = [], 0, 0
    for move in moves:
        if opened == len(doors) or you >= 30:
            break
        if keys == 0:
            each.append(0)
        if move == "k":
            keys, you, each[-1] = keys + 1, you + 1, each[-1] + 1
            solved = keys == doors[opened]
        else:
            spent = min(cost, 30 - you)
            you, her, each[-1] = you + spent, her + spent, each[-1] + 2 * spent
            solved = spent == cost
        if solved:
            opened, keys = opened + 1, 0
    return [opened, you, her, each]
def play(limit, day, cost, acts):
    rounds = acts.count("mine")
    if rounds == 0:
        return with_rule(DAYS[day], limit, cost)
    last = len(acts) - 1 - acts[::-1].index("mine")
    return by_hand(MORE[(rounds - 1) % len(MORE)], cost, acts[last + 1:])`,
    py: ({ limit, day, cost }, acts) => `play(${limit}, "${day}", ${cost}, ${JSON.stringify(acts || [])})`,
  });
})();
