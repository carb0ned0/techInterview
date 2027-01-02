// ==== behav.star ====
// STAR: choose which sentences to tell, and see what a listener can write down about you. No code: the second view is the interview.
(() => {
  // part of the story, seconds it takes to say, [everyday, interview], what the listener notes [everyday, interview]
  const POOL = {
    long: { y: "This is 45 seconds about the campsite and the food. Nobody knows yet what the problem was.", yc: "A long history of the company. The interviewer doesn't know yet what the problem was.", p: "S", t: 45, e: "First, how we chose the campsite, who came, and what we ate on the way...", c: "First, some history: the company, the old system, and who sat in which team...", ne: "Is this going somewhere?", nc: "Long background. Nothing about the person yet." },
    s: { y: "<b>Situation:</b> where you were, and what went wrong. One short sentence, and your friend can see the tent in the rain.", yc: "<b>Situation:</b> what was wrong, with a number. That's enough to understand the problem.", p: "S", t: 10, start: true, e: "On the first night, in heavy rain, our tent fell down.", c: "Our checkout page had become slow: 1.8 seconds. People were leaving.", ne: "Oh no. I see the problem.", nc: "Clear problem, with a number." },
    t: { y: "<b>Task:</b> what was up to you. You had made a promise, so your friend knows why you had to act.", yc: "<b>Task:</b> what was up to you, and the goal. Now it's clear that this was your problem to solve.", p: "T", t: 8, e: "I had promised to keep the two youngest dry.", c: "I owned that service. My goal was under half a second.", ne: "So it was up to you.", nc: "It was their job, and there is a goal." },
    we: { y: "Who is \"we\", and what is \"somehow\"? Your friend can't tell which part was yours.", yc: "Who is \"we\"? The interviewer can't tell which part was yours, so there's nothing to write down.", p: "A", t: 6, we: true, e: "We sorted it out somehow.", c: "We looked into it and fixed it.", ne: "Who did? How?", nc: "Unclear what this person did." },
    a1: { y: "<b>Action:</b> what you did. You say \"I\", and you looked for the cause first. So your friend sees that you stayed calm.", yc: "<b>Action:</b> what you did. You say \"I\", and you measured first. So it's clear that you look for the cause before you act.", p: "A", t: 25, e: "I checked every part first, and found one broken pole.", c: "I measured before changing anything. Three database queries took 70% of the time.", ne: "You stayed calm and looked first.", nc: "Looks for the cause before acting." },
    a2: { y: "<b>Action</b>, the most important part: what you did, and why. \"Because\" shows how you think.", yc: "<b>Action</b>, the most important part: what you did, and why. \"Because\" shows how you decide.", p: "A", t: 40, why: true, e: "I tied a strong branch to the pole, because the shop was closed. Then I shook it to test it.", c: "I fixed those three first, because they cost the most. Then I tried it on 10% of users.", ne: "Clever, and I know why you did it.", nc: "Gives the reason for the choice. Works safely." },
    r1: { y: "<b>Result:</b> how it ended. Without this sentence, nobody would know if it worked.", yc: "<b>Result:</b> what changed, in numbers. Without this, nobody would know if it worked.", p: "R", t: 15, res: true, e: "It held for three nights, and nobody got wet.", c: "It dropped to 0.38 seconds, and 6% fewer people gave up.", ne: "It worked!", nc: "Result with numbers." },
    r2: { y: "One more sentence for the <b>Result:</b> what you learned. It shows that you'd do even better next time.", yc: "One more sentence for the <b>Result:</b> what you learned. It shows that you'd do even better next time.", p: "R", t: 12, e: "Since then I always pack a spare pole.", c: "I learned to measure first: my first guess was wrong.", ne: "You learned from it.", nc: "Learns from experience." },
  };
  const ORDER = Object.keys(POOL), NAMES = { S: { e: "Where we were", c: "Situation" }, T: { e: "What was up to me", c: "Task" }, A: { e: "What I did", c: "Action" }, R: { e: "How it ended", c: "Result" } };
  const CHECKS = [["The start is short and shows the problem", "A clear problem. Situation and Task: a third at most"], ["You say what YOU did", "\"I\", not \"we\""], ["You say why", "A reason for your choice"], ["It has an ending", "A result you can check"], ["Not too short, not too long", "1 to 2½ minutes"]];
  const judge = told => {
    const sec = { S: 0, T: 0, A: 0, R: 0 }; for (const k of told) sec[POOL[k].p] += POOL[k].t;
    const total = sec.S + sec.T + sec.A + sec.R, has = f => told.some(k => POOL[k][f]);
    return { sec, total, ok: [has("start") && (sec.S + sec.T) * 3 <= total, sec.A > 0 && !has("we"), has("why"), has("res"), total >= 60 && total <= 150] };
  };
  const pc = (a, b) => b ? Math.round(100 * a / b) : 0, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  // what to leave out and what is missing, in words: v is 0 for the everyday view, 1 for the interview
  const toFix = (say, v) => {
    const has = k => say.includes(k), own = has("a1") || has("a2");
    const out = [has("long") && ["the start is too long", "the Situation is too long"][v], has("we") && (own ? "the \"we\" hides your part" : "\"we\" says nothing about you")].filter(Boolean);
    const miss = [!has("s") && ["what the problem was", "a clear problem"][v], !own && "what you did", !has("a2") && (own ? ["why you did it like that", "the reason for your choice"][v] : "why"), !has("r1") && ["how it ended", "a result"][v]].filter(Boolean);
    return (out.length ? ` ${and(out).replace(/[a-z]/, x => x.toUpperCase())}.` : "") + (miss.length ? ` Still missing: ${and(miss)}.` : "");
  };
  PLAY({
    id: "behav.star",
    name: { e: "How do you tell a story that shows what you did?", c: "A STAR answer, sentence by sentence" },
    aim: { e: "Tell a true story in four parts, so that people know what you did, and why.", c: "Give a STAR answer that leaves the interviewer with something to write down." },
    link: { e: "Where you were is the Situation, what was up to you the Task, what you did the Action, and how it ended the Result. That's STAR, and your friend is the interviewer.", c: "STAR is the order: Situation, Task, Action, Result. Each sentence belongs to one of them, and the notes show what it proves about you." },
    story: { e: "A friend asks: \"Have you ever saved the day?\" You have a good story about a camping trip.", c: "\"Tell me about a time you improved something.\" The interviewer takes notes." },
    second: ["Interview", "speak"],
    tall: "all eight sentences must be there to choose from",
    task: { e: "Find out what your friend learns about you from each sentence.", c: "Find out what the interviewer can write down after each sentence." },
    press: { e: "Press a sentence to say it or to leave it out.", c: "Press a sentence to use it or to leave it out." },
    watch: { e: "Your friend's thoughts under the story, after each sentence. Which ones are about you?", c: "The interviewer's notes under your answer, after each sentence. Which ones are about you?" },
    got({ say }) {
      const J = judge(say), own = say.includes("a1") || say.includes("a2");
      if (!own && J.ok[3]) return { e: "It worked. But was it you, or was it luck? The ending alone can't answer that. Only the middle can: what you did, and why you did it like that.", c: "A good result says little about you if nobody knows how it came about. Your actions and your reasons come first. Then the result proves that they worked." };
      if (!own) return { e: "A story can be true and long, and still not say what you did. Then your friend only knows that something happened. What you did, and why, is the part that shows who you are.", c: "An answer can be true and long, and still hold no evidence. The interviewer then knows what happened, but not what you can do. Only your own actions and reasons show that." };
      if (!J.ok[2] || !J.ok[3]) return { e: "Now your friend knows what you did. Two answers turn that into a good story: why you did it like that, and what came of it. If one is missing, people have to guess.", c: "Your own action is in there. Two things turn it into evidence: the reason for your choice, and a result that can be checked. If one is missing, the interviewer has to guess." };
      if (say.includes("long") || !J.ok[1] || J.total > 150) return { e: "More isn't better. What you did, why, and how it ended are all in there, but other sentences cover them up. Leave out what doesn't help people to see your part.", c: "More isn't better. Your action, your reason and the result are all in there, but other sentences take time and attention from them. Leave out what doesn't make your part clearer." };
      if (!say.includes("s")) return { e: "What you did, why, and how it ended are all in there. But your friend doesn't know what the problem was, so nobody can see how well you solved it. One sentence at the start is enough.", c: "Your action, your reason and the result are all in there. But without a Situation, the interviewer can't tell how hard the problem was. One or two sentences at the start are enough." };
      return { e: "The biggest part was what you did, and why. Everything else has one of two jobs: to make that part clear, or to show what came of it. That's why a good story can be short.", c: "The biggest part was your own action, with a reason. Situation and Task only have to make it clear, and the Result shows what came of it. That's why a strong answer can be short." };
    },
    quiz: { q: { e: "You and four friends saved a school party together. How do you tell it, so that it's true and people learn something about you?", c: "You solved a problem in a team of five. How do you tell it in an interview, so that it's honest and still says something about you?" },
      opts: [{ e: "Always say \"I\": people want to hear about you", c: "Always say \"I\": you are the one they score" }, { e: "Name the group once, then tell your own part", c: "Name the team once, then tell your own part" }, { e: "Always say \"we\": \"I\" would sound like showing off", c: "Always say \"we\": \"I\" would be unfair to the team" }], a: 1,
      why: { e: "There was a group, and one part of the work was yours: both are true. If you claim all of it, the first question about a detail can show that it isn't true. If you only say \"we\", nobody knows what you did.", c: "The team is part of the truth, and your own part is the evidence. With \"I\" for everything, the first follow-up question can show that it isn't the whole truth. With \"we\" for everything, there's nothing to write down about you." } },
    start: { say: ["s", "t", "a1", "a2", "r1", "r2"] },
    turn: { inp: { say: ["long", "s", "we", "r1"] }, e: "The same trip, told in another way. What does your friend learn about you this time?", c: "The same work, told in another way. What can the interviewer write down this time?" },
    tries: [
      { n: { e: "Only the ending", c: "Only the result" }, inp: { say: ["r1", "r2"] } },
      { n: { e: "Say everything", c: "Say everything" }, inp: { say: ORDER.slice() } },
      { n: { e: "A long start and \"we\"", c: "Long background and \"we\"" }, inp: { say: ["long", "s", "we"] } },
    ],
    random(r) { const a = ORDER.filter(() => r() < .55); return { say: a.length ? a : ["s"] }; },
    check: ({ say }) => say.length ? "" : "Choose at least one sentence.",
    hint: { e: "Press a sentence to say it or leave it out. The story is always told from top to bottom.", c: "Press a sentence to use it or leave it out. The order stays Situation, Task, Action, Result." },
    run({ say }, add) {
      const s = { told: [], now: null, end: false };
      add(null, s, `Your story has ${say.length} ${say.length === 1 ? "sentence" : "sentences"}, and you tell it from top to bottom. ${say.length < ORDER.length ? "You leave out the pale ones." : "You leave nothing out."} Your friend doesn't know anything yet.`, `Your answer has ${say.length} ${say.length === 1 ? "sentence" : "sentences"}${say.length < ORDER.length ? ", and the pale ones are left out" : ""}. The interviewer's page is still empty.`);
      say.forEach((k, i) => {
        const x = POOL[k]; s.told.push(k); s.now = k;
        const J = judge(s.told);
        const ask = k === "s" && say.includes("long") ? { q: { e: "45 seconds are gone. What does your friend know about the problem?", c: "45 seconds are gone. What does the interviewer know about the problem?" }, opts: [{ e: "That the tent fell down", c: "That the page was slow" }, { e: "Nothing yet", c: "Nothing yet" }, { e: "That you solved it", c: "That you solved it" }], a: 1, why: { e: "The problem comes only now. People listen best at the start, so begin with the sentence that shows the problem.", c: "The problem comes only now. People listen best at the start, so begin with the sentence that shows the problem." } } : x.we ? { q: { e: "What will your friend remember about you after this sentence?", c: "What can the interviewer write down about you after this sentence?" }, opts: [{ e: "That you solved it", c: "That you solved it" }, { e: "Nothing about you", c: "Nothing about you" }, { e: "That you are modest", c: "That you work well in a team" }], a: 1, why: { e: "\"We\" and \"somehow\" hide you. Your friend can't tell if you did everything or just watched.", c: "\"We fixed it\" could be true of someone who only watched. Only what you did counts as evidence." } } : null;
        add(null, s, `${x.y} ${J.total} seconds so far.`, `${x.yc} ${x.t} seconds, ${J.total} so far.`, ask);
      });
      const J = judge(say), bad = J.ok.includes(false); s.now = null; s.end = true;
      const big = pc(J.sec.S + J.sec.T, J.total), act = pc(J.sec.A, J.total);
      add(null, s, bad ? `Not there yet.${toFix(say, 0)}` : `A great story. Your friend knows what happened, what you did, why, and how it ended. You spent ${J.sec.A} of ${J.total} seconds on your own part, and only ${J.sec.S + J.sec.T} on the start.`,
        bad ? `Not there yet.${toFix(say, 1)} Situation and Task took ${big}%, Action ${act}%, Result ${pc(J.sec.R, J.total)}%. Aim for about 20, 60 and 20.` : `Strong evidence: ${big}% Situation and Task, ${act}% Action, ${pc(J.sec.R, J.total)}% Result, in ${J.total} seconds. Now stop and let them ask.`,
        !J.ok[1] && !say.includes("a1") && !say.includes("a2") ? { q: { e: "The story is over. What is missing the most?", c: "The answer is over. What is missing the most?" }, opts: [{ e: "More about the campsite", c: "More about the company" }, { e: "What I did, and why", c: "What I did, and why" }, { e: "How everybody felt", c: "How the team felt" }], a: 1, why: { e: "Your friend knows that something happened, but not that it was you. Only your own part can show that.", c: "The interviewer knows that something happened, but not what you can do. Only your own actions and reasons show that." } } : { q: { e: "Which part of a good story should take the most time?", c: "Which part should take the most time?" }, opts: [{ e: "Where we were", c: "Situation" }, { e: "What I did", c: "Action" }, { e: "How it ended", c: "Result" }], a: 1, why: { e: "People want to know what you did, step by step. The start only has to make that clear.", c: "The interviewer scores what you did and why. About 60% of your time belongs there." } });
      return { total: J.total, sec: J.sec, ok: J.ok };
    },
    draw(s, { inp, code }) {
      const J = judge(s.told), v = x => code ? x.c : x.e;
      return [
        { t: "lines", prose: true, can: code ? "Press a sentence to use it or leave it out" : "Press a sentence to say it or leave it out", cap: code ? "Your answer" : "Your story", items: ORDER.map(k => { const x = POOL[k], on = inp.say.includes(k); return { k, v: v(x), sub: `${x.t} s`, tap: k, lbl: `${on ? "Leave out" : "Say"}: ${v(x)}`, cls: !on ? "dim" : k === s.now ? "on" : s.told.includes(k) ? "seen" : "" }; }) },
        { t: "bars", half: true, more: true, cap: `Seconds for each part (${J.total} in all)`, max: 75, items: Object.keys(NAMES).map(p => ({ k: p, n: v(NAMES[p]), v: J.sec[p], cls: s.now && POOL[s.now].p === p ? "on" : "" })) },
        s.end ? { t: "lines", k: "end", half: true, more: true, prose: true, cap: code ? "What the interviewer needed" : "What makes a good story", items: CHECKS.map((c, i) => ({ k: "c" + i, v: `${J.ok[i] ? "Yes" : "No"}: ${c[code ? 1 : 0]}`, cls: J.ok[i] ? "ok" : "bad" })) }
          : { t: "chat", k: "note", half: true, cap: code ? "The interviewer's notes" : "Your friend is thinking", items: s.told.slice(-1).map(k => ({ k, pic: code ? "boss" : "man", v: code ? POOL[k].nc : POOL[k].ne, cls: k === s.now ? "on" : "" })), empty: "nothing yet" },
      ];
    },
    tap(k, s, inp) { inp.say = ORDER.filter(x => x === k ? !inp.say.includes(x) : inp.say.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Tell a good story with only 3 sentences", c: "Give a strong answer with only 3 sentences" }, ok: x => x.end && x.result.ok.every(Boolean) && x.inp.say.length === 3, by: { inp: { say: ["s", "a2", "r1"] } },
        hint: { e: "Your friend needs three things: the problem, what you did and why, and how it ended.", c: "The interviewer needs a problem, an action with a reason, and a result." }, how: { e: "It keeps one sentence each for the problem, what you did and why, and the ending. Your friend needs no more to see your part.", c: "It keeps one sentence each for Situation, Action and Result. The one with \"because\" gives the action and the reason together." } },
      { n: { e: "Talk for a minute or more, and still tell your friend nothing about what you did", c: "Talk for a minute or more, and still give no evidence about you" }, ok: x => x.end && x.result.total >= 60 && !x.inp.say.includes("a1") && !x.inp.say.includes("a2"), by: { inp: { say: ["long", "s", "we"] } },
        hint: { e: "Which sentences take long and don't have the word \"I\" in them?", c: "Which sentences take long and don't say what you did?" }, how: { e: "A long start and \"we sorted it out somehow\" fill 61 seconds. But your own part isn't in there, so nobody can remember it.", c: "Long background and \"we fixed it\" fill 61 seconds. But your own part isn't in there, so there's nothing to write down." } },
      { n: { e: "Spoil the good story with six sentences by adding just one more", c: "Spoil the strong answer with six sentences by adding just one more" }, ok: x => x.end && x.inp.say.length === 7 && ["s", "t", "a1", "a2", "r1", "r2"].every(k => x.inp.say.includes(k)), by: { inp: { say: ["long", "s", "t", "a1", "a2", "r1", "r2"] } },
        hint: { e: "Which sentence takes the longest before anything happens?", c: "Which sentence takes the longest before the problem comes?" }, how: { e: "It adds the long start. Now 63 seconds pass before your friend hears what you did. The good part is still there, but it comes too late.", c: "It adds the long background. Now 63 seconds pass before your first action. The good part is still there, but it comes too late." } },
    ],
    think: ["Ask yourself what the listener could <b>write down about you</b>. If the answer is nothing, the sentence isn't helping.", "Change every \"we\" into what <b>you</b> did, then add \"because\".", "Start as late as you can: only what people need to understand your part."],
    life: ["Telling the doctor what happened, what you already tried, and what changed.", "Explaining to a teacher or a parent how you solved a problem yourself.", "A good film shows the problem in the first minutes and spends its time on what the hero does."],
    map: [["Where we were", "Situation"], ["What was up to me", "Task"], ["What I did, and why", "Action"], ["How it ended, and what I do since then", "Result, and what you learned"], ["What your friend remembers", "The interviewer's notes"]],
    limit: "Real interviewers judge more than five signs, and they ask follow-up questions. Each line here stands for a longer piece of talking, and the seconds and limits are a rule of thumb, not a law.",
    pre: `POOL = ${JSON.stringify(Object.fromEntries(ORDER.map(k => [k, [POOL[k].p, POOL[k].t]])))}
def judge(say):
    sec = {p: sum(POOL[k][1] for k in say if POOL[k][0] == p) for p in "STAR"}
    total = sum(sec.values())
    return {"total": total, "sec": sec, "ok": ["s" in say and sec["S"] + sec["T"] <= total / 3, "we" not in say and sec["A"] > 0,
            "a2" in say, "r1" in say, 60 <= total <= 150]}`,
    py: ({ say }) => `judge(${JSON.stringify(say)})`,
  });
})();
// ==== behav.conflict ====
// A disagreement, move by move: two friends want one snowman in two places, a louder voice changes nothing, and asking, one list for both and a small test settle it, whichever place wins.
(() => {
  const TIRED = 3, FRONT = "front", BACK = "back"; // the third time, Noor gives in
  const PL = { front: { e: "in front", c: "Friday" }, back: { e: "behind the house", c: "Monday" } };
  // Before the test both only guess if the snow in front lasts, each in their own favour
  const lasts = (s, who) => s.tried ? !s.melts : who === "you";
  // Where somebody wants it: the first point on their list that differs between the two places decides. "": nothing speaks against either
  const wants = (s, who) => { const L = s.agreed ? ["lasts", "seen"] : who === "you" ? ["seen"] : ["lasts"]; for (const p of L) { if (p === "seen") return FRONT; if (!lasts(s, who)) return BACK; } return ""; };
  const fresh = (inp, n) => ({ n, melts: (inp.snow === "melts") === (n % 2 === 1), loud: 0, counted: false, asked: false, agreed: false, late: false, balls: false, tried: false, how: null, place: null, built: null, over: false, hot: [], when: 0 });
  const stands = s => !(s.place === FRONT && s.melts), result = s => [s.how, s.place, s.built, s.built ? stands(s) : null];
  const once = (s, k, q) => s.q[k] ? null : (s.q[k] = 1, q), both = (a, b) => a.map((e, i) => ({ e, c: b[i] }));
  const settle = s => { const a = wants(s, "you"), b = wants(s, "noor"); if (!b || a === b) { s.place = a; s.how = b ? "list" : "fine"; } };

  // Each move changes the state and tells what follows from it
  const MOVE = {
    argue(s, add) {
      s.loud++; s.hot = s.agreed ? ["lasts"] : ["seen"];
      if (s.loud === TIRED) {
        s.how = "gave"; s.place = FRONT; s.hot = [];
        add(null, s, `The third time, Noor says "Do what you want" and goes home. She hasn't changed her mind, she's only tired of hearing it.`, `"In the end, she gave in." That's a weak ending even if you were right, because nobody was convinced.`,
          once(s, "gave", { q: { e: "You say it a third time, and Noor says: \"Do what you want.\" Is she on your side now?", c: "\"I kept explaining it, and in the end she gave in.\" What does the interviewer take from that?" }, opts: both(["Yes: now she agrees", "No: she has only stopped talking"], ["You can convince people", "You get your way, but convinced nobody"]), a: 1, why: { e: "Her reason is still there. She's only tired of talking about it.", c: "Giving up isn't agreeing. The interviewer asks: would Noor want to work with you again?" } }));
        s.built = "you"; add(null, s, "You have your place. But one person can't lift the big ball, so your snowman stays small.", "\"So I released it on Friday, on my own.\" A decision that only one person supports is weak, because nobody helps to carry it out.");
        return week(s, add);
      }
      if (s.loud === 2) return add(null, s, "You say it once more. For Noor there's nothing new in it, so it only makes her tired.", "\"I said it once more.\" Repeating something isn't evidence, so the page stays as it is.");
      if (s.agreed) return add(null, s, "You say it louder: \"It won't melt!\" Noor says it will, and neither of you knows.", "\"I said that nothing would break.\" That's an opinion, and the page still waits for evidence.");
      if (s.asked) return add(null, s, "You say it louder, but Noor only shakes her head. You know her reason now, and a louder voice doesn't answer it.", "\"I explained my view again, though I knew hers.\" That doesn't answer her worry, so nothing new is on the page.");
      add(null, s, "You say it louder: \"Everybody will see it here!\" Noor doesn't move, because she has heard that already.", "\"I explained again why Friday was better.\" The page shows one view only, because you haven't said what Noor thought.");
    },
    count(s, add) {
      s.counted = true; s.hot = ["seen"];
      add(null, s, "You count the people: 20 in front, nobody behind the house. Noor believes you and still stays, because that was never her reason.", "\"I showed her that 40 customers were waiting.\" Good numbers, but Noor never doubted them: they answer your question, not hers.",
        once(s, "count", { q: { e: "You count: 20 people walk past in front, and nobody behind the house. What does Noor do now?", c: "You show Noor that 40 customers are waiting for it. What does she say now?" }, opts: both(["She comes to the front: now it's proved", "She stays where she is", "She wants to count again"], ["Friday, then: now it's proved", "Still Monday", "She wants better numbers"]), a: 1, why: { e: "Your number is right, and she never doubted it. You still don't know her reason.", c: "The number is right, and she never doubted it. You still don't know what worries her." } }));
    },
    ask(s, add) {
      s.asked = true; s.hot = ["lasts"];
      add(null, s, "Noor says: \"Last year mine stood in the sun, and a week later it was gone.\" So that's her reason: it has to last.", "\"I asked what worried her: in spring, a Friday release had stopped all payments for a weekend.\" Now the story has two views, and both make sense.");
    },
    agree(s, add) {
      s.agreed = true; s.late = s.tried; s.hot = ["lasts", "seen"]; settle(s);
      add(null, s, `You suggest one list for both of you: first it has to last, because nobody looks at a puddle, and then people should see it. ${s.late ? "That's harder to say now, because you know where it sends you: behind the house." : "Noor nods, because her reason is on the list as well."}`,
        s.late ? "\"Then we agreed on criteria: safe payments first, speed second.\" That's weaker than before the test, because now it looks as if you had made the list to fit the result." : "\"We agreed on criteria before we tested anything: safe payments first, speed second.\" Nobody knew yet who would win, so the list is fair to both.");
    },
    try(s, add) {
      s.balls = true; s.hot = ["lasts"];
      add(null, s, "You put one snowball in front and one behind the house, and go in for lunch. Now the snow can answer, and nobody has to guess.", "\"We sent last week's orders through a copy of the new version.\" No customer can lose anything there, and after one afternoon nobody has to guess.",
        s.agreed ? once(s, "list", { q: { e: "Now you both use the same list. Is it decided?", c: "You agree: safe payments first, then speed. Is it decided?" }, opts: both(["Yes: it has to last, so behind the house", "Yes: people see it in front", "No: nobody knows yet what the sun does"], ["Yes: safe comes first, so Monday", "Yes: Friday is faster", "No: nobody knows yet if Friday is safe"]), a: 2, why: { e: "You think the snow in front will last, Noor thinks it will melt. Both of you are guessing, each for your own place.", c: "You think nothing will break, Noor thinks something will. Without a test, these are two opinions." } }) : null);
      s.tried = true; s.when = 1; settle(s); if (s.agreed && !s.melts) s.hot = ["seen"];
      if (s.melts) return add(null, s, s.agreed ? "In front there's only a puddle, behind the house the ball is whole. The first point on your list is that it lasts, so both of you go behind the house." : "In front there's only a puddle. Noor was right about the sun, but your own reason is still there: behind the house, nobody sees it.",
        s.agreed ? "\"Three payments failed, so by our own list it was Monday.\" The test decided, not the louder voice, and you can explain that to anybody." : "\"Three payments failed.\" That alone decides nothing yet: you haven't said what counts more, speed or safe payments.");
      add(null, s, s.agreed ? "Both balls are whole, so it lasts in both places. Then the second point on your list decides: in front, people see it." : "Both balls are whole. That was Noor's only worry, so now she has nothing against the place in front.",
        s.agreed ? "\"Every payment worked, so speed decided, and it was Friday.\" The test decided, not the louder voice, and you can explain that to anybody." : "\"Every payment worked, so her worry was gone.\" She has nothing left against Friday, and now the story has a decision.");
    },
    help(s, add) {
      const back = s.place === BACK; s.built = "both"; s.hot = [];
      add(null, s, back ? "You roll the biggest ball, although it's Noor's place. Two people can lift the next one onto it, so this snowman gets really tall." : "You don't say \"I told you so\", you say \"Good that we tried it\". Two people can lift the big balls, so this snowman gets really tall.",
        back ? "\"I told the customers about Monday and fixed the three payments with her.\" You wanted something else and still made it work: that's disagree and commit." : "\"I thanked her for the question, and we released it together.\" You don't say who was right, so nobody has to lose.",
        s.n > 1 ? null : { q: back ? { e: "It's going to be Noor's place. What do you do now?", c: "The decision is Monday, and you wanted Friday. What do you do now?" } : { e: "It's going to be your place. What do you say to Noor?", c: "The decision is Friday, as you wanted. What do you say to Noor?" },
          opts: back ? both(["Help her, as if it were my idea", "Help, but say that in front is nicer", "Let her build it: it was her wish"], ["Support it fully", "Support it, but say that Friday was better", "Let her do it: it was her idea"]) : both(["\"Good that we tried it. Come on!\"", "\"I told you so!\"", "Nothing: it's my snowman now"], ["\"Good question. Now we know it's safe.\"", "\"I was right from the start.\"", "Nothing: the test says it all"]), a: 0,
          why: back ? { e: "You agreed how to decide, so it's your decision too. And nobody can lift the big ball alone.", c: "Before the decision you argue, after it you help. That's what \"disagree and commit\" means." } : { e: "You want her help today. And next time, you want to hear her worry again.", c: "Her worry led to the test. If you make people look small, they keep the next worry to themselves." } });
      week(s, add);
    },
    leave(s, add) {
      const back = s.place === BACK; s.built = back ? "noor" : "you"; s.hot = [];
      add(null, s, back ? "\"Then build it yourself,\" you say and go in. Noor can't lift the big ball alone, so the snowman stays small." : "\"I told you so!\" you say, and Noor goes home. You can't lift the big ball alone, so the snowman stays small.",
        back ? "\"I still thought Friday was better, so I left Monday to her.\" You agreed how to decide, and now you don't support what came out." : "\"I told her that I had been right all along.\" This makes Noor look small, and it says more about you than about her.");
      week(s, add);
    },
    again(s, add, inp) { s.done.push(result(s)); start(s, inp, s.n + 1); add(null, s, "The same morning once more, and you don't know Noor's reason yet. The sun may do something else this time, so what do you do first?", "The same question again, and an empty page. The test may end differently this time, so what do you say first?"); },
  };
  function week(s, add) {
    const G = s.how === "gave", B = s.built === "both", back = s.place === BACK; s.when = 2; s.over = true;
    add(null, s, !stands(s) ? `A week later there's only a puddle with a carrot in it. ${s.tried ? "The snowball had melted there on the first day, and you still wanted your place." : s.asked ? "Noor had told you about the sun, and her reason was never answered." : "Noor knew about the sun, but nobody had asked her."}`
      : G ? "A week later it still stands, small and alone. You were right about the sun, but who will help you with the next one?"
      : B ? back ? "A week later it still stands, taller than you. It wasn't your place, and it's your snowman all the same." : "A week later it still stands, and everybody who walks past looks up at it. It was your place, and it's Noor's snowman as well."
      : back ? "A week later it still stands, but it's small. The place was right, and you have no part in it." : "A week later it still stands, but it's small. You were right about the sun, and next time Noor may keep her reason to herself.",
      !stands(s) ? `"On Saturday the payments failed, and I was alone with it." ${s.tried ? "The test had shown it, and you released anyway" : s.asked ? "Noor had warned you" : "Noor could have warned you, but nobody had asked her"}: that's what stays in the interviewer's mind.`
      : G ? "\"Nothing broke.\" You were right about Friday, and still the interviewer asks: would Noor work with you again?"
      : B ? `"${PL[s.place].c} went well, and Noor still asks me for a second opinion." End with the result and with how you work together now, not with ${back ? "whose idea it was" : "who was right"}.`
      : back ? "\"Monday went well.\" A good result, but nobody can write down that you had a part in it." : "\"Friday went well.\" A good result, but will Noor tell you her worries next time?");
  }
  const start = (s, inp, n) => Object.assign(s, fresh(inp, n));
  const script = inp => inp.first === "win" ? ["argue", "argue", "argue"] : [...(inp.first === "loud" ? ["argue", "count"] : []), "ask", ...(inp.order === "list" ? ["agree", "try"] : inp.snow === "melts" ? ["try", "agree"] : ["try"]), "help"];

  PLAY({
    id: "behav.conflict",
    name: { e: "You say it louder. Why doesn't Noor move?", c: "A disagreement, and what the interviewer writes down" },
    story: { e: "You and Noor have snow for one big snowman. You want it in front of the house, Noor wants it behind.", c: "\"Tell me about a time you disagreed with a colleague.\" You wanted to release on Friday, Noor on Monday." },
    second: ["Interview", "speak"],
    task: { e: "See what brings you both to one place. Then play the same morning yourself, move by move.", c: "See which sentences earn a plus. Then tell the story yourself, sentence by sentence." },
    watch: { e: "Which reason is yours, and which one is Noor's? When do both count for both of you?", c: "Which sentences are only about you? And which one makes the first plus?" },
    got: ({ first, order, snow }) => first === "win" ? { e: "You got your place, and Noor never changed her mind. Ask for her reason, agree what counts, then test it: after that it doesn't matter whose idea wins.", c: "You got your way, and nobody was convinced. Ask for the reason, agree what counts, then test it: after that it doesn't matter whose idea wins." }
      : order === "list" ? { e: "Noor had another reason, and you only heard it when you asked. Then you agreed what counts, and tried it out: after that it doesn't matter whose idea wins.", c: "Noor had another reason, and you only heard it when you asked. Then came criteria and a test: after that it doesn't matter whose idea wins." }
      : snow === "melts" ? { e: "Noor had another reason, and you only heard it when you asked. Trying it out wasn't enough: you still had to agree what counts more.", c: "Noor had another reason, and you only heard it when you asked. The test wasn't enough: you still had to agree what counts more." }
      : { e: "Noor had another reason, and you only heard it when you asked. Trying it out took her only worry away, so there was nothing left to argue about.", c: "Noor had another reason, and you only heard it when you asked. The test took her only worry away, so there was nothing left to argue about." },
    quiz: { q: { e: "You can prove that you're right, and your friend still says no. What do you ask yourself first?", c: "Your numbers are right, and your colleague still says no. What do you ask yourself first?" },
      opts: [{ e: "How can I explain it more clearly?", c: "How can I explain it more clearly?" }, { e: "Does my proof answer their question?", c: "Do my numbers answer their question?" }, { e: "Who else could decide this for us?", c: "Which manager can decide this for us?" }], a: 1,
      why: { e: "Often they don't doubt your reason at all: they have another one. You only hear it when you ask.", c: "Often they don't doubt your numbers at all: something else worries them. You only hear it when you ask." } },
    start: { first: "loud", order: "list", snow: "melts" },
    inputs: [
      { k: "first", n: { e: "What you do first", c: "How your story starts" }, t: "pick", opts: [["loud", { e: "Say it louder, count people", c: "Repeat it, show numbers" }], ["ask", { e: "Ask Noor why", c: "Ask what worries her" }], ["win", { e: "Say it until she gives in", c: "Repeat it until she gives in" }]] },
      { k: "order", n: { e: "After asking", c: "After asking" }, t: "pick", opts: [["list", { e: "The list, then the snowballs", c: "Criteria, then the test" }], ["test", { e: "The snowballs, then the list", c: "The test, then criteria" }]] },
      { k: "snow", n: { e: "The snow in front", c: "In the test" }, t: "pick", opts: [["melts", { e: "melts", c: "3 payments fail" }], ["stays", { e: "stays", c: "every payment works" }]] },
    ],
    restart: true,
    tries: [
      { n: { e: "Say it until Noor gives in", c: "Repeat it until she gives in" }, inp: { first: "win", order: "list", snow: "melts" } },
      { n: { e: "Ask at once, and the snow stays", c: "Ask at once, and the test goes well" }, inp: { first: "ask", order: "list", snow: "stays" } },
      { n: { e: "The snowballs first, then the list", c: "The test first, then the criteria" }, inp: { first: "ask", order: "test", snow: "melts" } },
    ],
    random: r => ({ first: ["loud", "ask", "win"][Math.floor(r() * 3)], order: r() < .5 ? "list" : "test", snow: r() < .5 ? "melts" : "stays" }),
    hint: { e: "This changes the morning you watch. When it's your turn, the sun does the opposite, and after that it changes every time.", c: "This changes the story you watch. When it's your turn, the test ends the other way, and after that it changes every time." },
    run(inp, add) {
      const s = { ...fresh(inp, 1), done: [], q: {} };
      add(null, s, "You stand in front of the house and call: \"Here, everybody will see it!\" Noor stands behind it and calls \"Here!\" too, and you don't know why.", "The interviewer's page is empty. You begin: \"I wanted to release the new version on Friday, and my colleague Noor wanted Monday.\"");
      for (const k of script(inp)) MOVE[k](s, add, inp);
      s.done.push(result(s)); start(s, inp, 2);
      add(null, s, "Now it's your turn: the same morning again, and you don't know Noor's reason yet. The sun may do something else this time, so what do you do first?", "Now it's your turn: the same question, and an empty page. The test may end differently this time, so what do you say first?");
      return s.done[0];
    },
    acts: s => s.over ? [{ k: "again", n: { e: "Try it another way", c: "Tell it another way" }, ic: "reset" }]
      : s.place ? [{ k: "help", n: s.place === BACK ? { e: "Help Noor build it", c: "Support the decision" } : { e: "Build it with Noor", c: "Do it together" }, ic: "tool" }, { k: "leave", n: s.place === BACK ? { e: "Let her do it alone", c: "Leave it to her" } : { e: "Say \"I told you so\"", c: "Say \"I was right\"" }, ic: "close" }]
      : [{ k: "argue", n: { e: "Say it louder", c: "Repeat your view" }, ic: "speak" }, ...(!s.asked ? [...(s.counted ? [] : [{ k: "count", n: { e: "Count the people", c: "Show your numbers" }, ic: "eye" }]), { k: "ask", n: { e: "Ask Noor why", c: "Ask what worries her" }, ic: "help" }]
        : [...(s.agreed ? [] : [{ k: "agree", n: { e: "Agree what counts", c: "Agree on criteria" }, ic: "list" }]), ...(s.tried ? [] : [{ k: "try", n: { e: "Put out two snowballs", c: "Test it on a copy" }, ic: "target" }])])],
    act: (s, k, add, inp) => MOVE[k](s, add, inp),
    draw(s, { code: C }) {
      const v = x => C ? x.c : x.e, T = (e, c) => C ? c : e, gone = { you: s.built === "noor", noor: s.how === "gave" || s.built === "you" }, at = { you: s.place || wants(s, "you"), noor: s.place || wants(s, "noor") || FRONT }, face = { you: "person", noor: "woman" };
      const g = C ? 96 : 136, big = C ? 38 : 46, X = C ? { front: 116, back: 230 } : { front: 112, back: 236 }, wide = t => [...t].reduce((n, h) => n + ("ijl:,. ".includes(h) ? 3.2 : "ftr-".includes(h) ? 4.8 : "mw".includes(h) ? 10.5 : 7.2), 0);
      const text = (k, x, y, t) => ({ s: "text", k, x, y, v: t }), box = (x, y, X, Y) => [[x, y], [X, y], [X, Y], [x, Y]], oval = (x, y, a, b) => [...Array(18)].map((_, i) => [x + a * Math.cos(i * Math.PI / 9), y + b * Math.sin(i * Math.PI / 9)]);
      // the two places, with the snowballs and the snowman, or with the two days
      const puddle = (x, a) => ({ s: "poly", k: "puddle", pts: oval(x, g + 1, a, a * .26), fill: "#8fc1ea", line: "#3b7ddd" }), ball = (k, x, y, r) => ({ s: "circle", k, x, y, r, fill: "#ffffff" }), carrot = (x, y, z) => ({ s: "poly", k: "nose", pts: [[x, y - z * .3], [x + z, y], [x, y + z * .3]], fill: "#e8833a", line: "#b85f1f" });
      const snowman = (x, tall) => { const L = tall ? [22, 16, 12] : [13, 9.5]; let y = g + 2; const B = L.map((r, i) => { y -= r; const b = ball("m" + i, x, y, r); y -= r * .82; return b; }), h = B[B.length - 1]; return [...B, ...[-.35, .4].map((d, i) => ({ s: "dot", k: "eye" + i, x: x + h.r * d, y: h.y - h.r * .25, r: h.r * .13, fill: "#1b2733", line: "#1b2733" })), carrot(x + 1, h.y + h.r * .2, h.r * 1.2)]; };
      const over = s.when === 2 && !stands(s);
      const things = C ? [{ s: "pic", k: "mid", pic: "office", x: 173, y: g - 28, r: 58 }, ...[FRONT, BACK].map(p => ({ s: "pic", k: "day-" + p, x: X[p], y: g - 18, r: 38, pic: s.built && s.place === p ? over ? "bug" : "rocket" : "calendar" }))]
        : [{ s: "poly", k: "sunny", pts: box(0, g, 138, g + 9), fill: "#fbe08a", line: "transparent" }, { s: "poly", k: "shade", pts: box(208, g, 346, g + 9), fill: "#a9bdd3", line: "transparent" }, { s: "pic", k: "sun", pic: "sun", x: 22, y: 40, r: 38 }, { s: "pic", k: "mid", pic: "house", x: 173, y: g - 30, r: 74 },
          ...(s.built ? over ? [puddle(X.front, 25), carrot(X.front - 8, g - 2, 16)] : snowman(X[s.place], s.built === "both") : s.balls ? [s.tried && s.melts ? puddle(X.front, 15) : ball("b1", X.front, g - 9, 11), ball("b2", X.back, g - 9, 11)] : [])];
      const stand = { you: { front: 68, back: 326 }, noor: { front: 20, back: 282 } }, call = { you: T("Here", "Friday") + ["!", "!!", "!!!"][Math.min(s.loud, 2)], noor: T("Here!", "Monday!") }, name = { you: "You", noor: "Noor" };
      const people = ["you", "noor"].filter(w => !gone[w]).flatMap(w => { const x = stand[w][at[w]]; return [{ s: "pic", k: w, pic: face[w], r: big, x, y: g - big / 2 + 4, v: name[w] }, ...(s.place ? [] : [text("say-" + w, x, g - big - 8, call[w])])]; });
      // the two lines: what counts, who looks at it, and what is known about both places
      const tick = (k, x, y) => [{ s: "poly", k, open: true, cls: "ok", pts: [[x - 7, y], [x - 2, y + 5], [x + 8, y - 6]] }], cross = (k, x, y) => [[-6, 6], [6, -6]].map(([a, b], i) => ({ s: "poly", k: k + i, open: true, cls: "bad", pts: [[x + a, y - 6], [x + b, y + 6]] }));
      const mark = (k, x, y, ok, word) => { if (ok === null) return [text(k, x, y, "?")]; const l = x - (wide(word) + 21) / 2; return [...(ok ? tick : cross)(k, l + 7, y), text(k + "w", l + 21 + wide(word) / 2, y, word)]; };
      const row = (p, y) => {
        const seen = p === "seen", known = seen || s.asked, F = s.agreed ? ["you", "noor"] : [seen ? "you" : "noor"], w = s.agreed ? seen ? "second for both" : "first for both" : seen ? "your reason" : T("Noor's reason", "Noor's worry"), l = 173 - (wide(w) + F.length * 19 + 3) / 2;
        return [{ s: "poly", k: "r" + p, pts: box(0, y, 346, y + 46), cls: s.hot.includes(p) ? "on" : "" }, text("n" + p, 173, y + 14, known ? seen ? T("people see it", "it comes sooner") : T("it lasts a week", "payments work") : "?"), ...F.map((f, i) => ({ s: "pic", k: "f" + p + f, pic: face[f], r: 19, x: l + 9 + i * 19, y: y + 32 })), text("w" + p, l + F.length * 19 + 3 + wide(w) / 2, y + 33, w),
          ...(known ? [...mark("a" + p, 54, y + 23, seen ? true : s.tried ? !s.melts : null, seen ? s.counted ? T("20 people", "40 get it") : "yes" : s.melts ? T("melts", "3 failed") : T("lasts", "all work")), ...mark("b" + p, 292, y + 23, !seen, seen ? s.counted ? T("nobody", "they wait") : "no" : s.tried ? T("lasts", "all work") : "yes")] : [])];
      };
      const order = s.agreed ? ["lasts", "seen"] : ["seen", "lasts"], rows = order.flatMap((p, i) => row(p, g + 32 + i * 53));
      const told = p => p === "seen" ? `${T("People see it", "It comes sooner")}: ${v(PL.front)} yes, ${v(PL.back)} no` : s.asked ? `${T("It lasts a week", "Payments work")}: ${v(PL.front)} ${s.tried ? s.melts ? "no" : "yes" : "nobody knows"}, ${v(PL.back)} yes` : `${T("Noor's reason", "Noor's worry")}: not known`;
      const alt = `${gone.you ? "You left" : `You: ${v(PL[at.you])}`}. ${gone.noor ? "Noor left" : `Noor: ${v(PL[at.noor])}`}. ${order.map(told).join(". ")}.${s.built ? ` ${T("The snowman", "The release")}: ${v(PL[s.place])}, ${s.built === "both" ? "by both" : "by one"}${s.when === 2 ? stands(s) ? ", a week later still fine" : ", a week later broken" : ""}.` : ""}`;
      const G = s.how === "gave", B = s.built === "both", back = s.place === BACK, line = (k, e, c, x, cls) => ({ k, v: `${T(e, c)}: ${x}`, sub: C ? cls === "ok" ? "plus" : cls === "bad" ? "minus" : "" : "", cls });
      const notes = [
        line("n1", "Noor's reason", "Listens", s.asked ? T("it has to last", "asks for her reason") : s.loud || s.counted ? T("you haven't asked", "only one side so far") : T("you don't know it", "nothing yet"), s.asked ? "ok" : s.loud || s.counted ? "bad" : ""),
        line("n2", "What counts", "Way to decide", s.agreed ? T("one list for both", s.late ? "criteria, but late" : "criteria first") : s.how === "fine" ? T("only Noor's reason", "tests the one worry") : G ? "who talks most" : T("two reasons, no list", "nothing yet"), s.agreed || s.how === "fine" ? "ok" : G ? "bad" : ""),
        line("n3", "The sun", "Evidence", s.tried ? T(s.melts ? "melts the snow in front" : "doesn't melt the snow", "a small test") : T(!s.over ? "nobody knows" : s.melts ? "has melted the snowman" : "hasn't melted the snowman", s.counted ? "numbers for one side only" : s.over ? "none" : "nothing yet"), s.tried ? "ok" : ""),
        line("n4", "The place", "Decision", s.place ? G ? T("in front, as Noor gave up", "Friday, as Noor gave up") : T(`${back ? "behind" : "in front"}, for a reason`, `${PL[s.place].c}, with a reason`) : T("not decided", "nothing yet"), s.place ? G ? "bad" : "ok" : ""),
        line("n5", "The snowman", "Commits", s.built ? B ? T("tall, built by both", back ? "helps, though the idea lost" : "shares the success") : T(s.over && !stands(s) ? "melted, built by one" : "small, built by one", G ? "no, stands alone" : back ? "no, leaves it to her" : "no, makes her look small") : T("not built", "nothing yet"), s.built ? B ? "ok" : "bad" : ""),
      ];
      return [
        { t: "scene", k: "place", cap: C ? "The disagreement in your story" : ["This morning", "After lunch", "A week later"][s.when], alt, x: [0, 346], y: [0, g + 131], h: g + 145, down: true, mw: 500, shapes: [text("pf", 66, 6, T("in front, in the sun", "release on Friday")), text("pb", 280, 6, T("behind it, in the shade", "release on Monday")), ...things, ...people, ...rows] },
        { t: "lines", k: "notes", more: !C, prose: true, cap: C ? "The interviewer's page" : "How far you are", items: notes },
      ];
    },
    goals: [
      { n: { e: "On your own morning, get your place, with Noor's help", c: "In your own story, get Friday, with Noor's support" }, ok: x => x.s.n > 1 && x.s.place === FRONT && x.s.built === "both", by: { acts: ["ask", "agree", "try", "help"] } },
      { n: { e: "On your own morning, settle it without making a list", c: "In your own story, reach a decision without agreeing on criteria" }, ok: x => x.s.n > 1 && x.s.how === "fine", by: { acts: ["ask", "try"] } },
      { n: { e: "On your own morning, let Noor's place win, and build a tall one together", c: "In your own story, let your idea lose and still get a plus in all five lines" }, ok: x => x.s.n > 1 && x.s.place === BACK && x.s.built === "both", by: { inp: { first: "ask", order: "list", snow: "stays" }, acts: ["ask", "agree", "try", "help"] } },
    ],
    think: ["Before you bring proof, ask yourself: <b>whose question does it answer?</b> If you don't know theirs, ask.", "Agree what counts while nobody knows the result. Later, everybody can see which list lets them win.", "For the interview, choose a disagreement about the work, not about a person. Tell the other view so fairly that the other person would nod.", "Talk to the person first. If you're still stuck after that, go to a manager together: that's asking for help, not complaining."],
    life: ["Before the coin lands, each side says heads or tails. Afterwards, nobody would accept it.", "You want to eat at six, your brother at eight. You ask why: he has training until seven. Now you're looking for a time, not for a winner.", "Before a family looks at pictures of holiday flats, everybody says what matters: the price, the sea, a short trip. Then the nicest photo doesn't decide."],
    map: [["In front or behind the house", "Two options: a design, a date, a priority"], ["Saying it louder, counting the people", "Repeating your view, with numbers for your own side"], ["Asking Noor why", "Understanding the other view, in private first"], ["One list for both", "Decision criteria, agreed before the comparison"], ["Two snowballs and a lunch break", "A small test: a prototype, a trial, a benchmark"], ["Rolling the big ball at Noor's place", "Disagree and commit"], ["She tells you her reason next time too", "The relationship survives"]],
    limit: "Real people have more than one reason each, and one test doesn't always settle it. That Noor gives in the third time, and all the numbers, are invented. The interviewer's page with its five lines is a model too: each company has its own. In a real interview, tell what really happened, even if it didn't go this well.",
    pre: `def wants(who, agreed, tried, melts):
    lasts = (not melts) if tried else who == "you"
    good = {"front": {"seen": True, "lasts": lasts}, "back": {"seen": False, "lasts": True}}
    points = ["lasts", "seen"] if agreed else [{"you": "seen", "noor": "lasts"}[who]]
    for p in points:
        if good["front"][p] != good["back"][p]:
            return "front" if good["front"][p] else "back"
    return None

def day(moves, melts):
    how = place = built = None
    for i, m in enumerate(moves):
        if m == "argue" and moves[:i + 1].count("argue") == ${TIRED}:
            how, place, built = "gave", "front", "you"
        if m in ("agree", "try"):
            now = ["agree" in moves[:i + 1], "try" in moves[:i + 1], melts]
            you, noor = wants("you", *now), wants("noor", *now)
            if noor is None or you == noor:
                how, place = "list" if noor else "fine", you
        if m == "help": built = "both"
        if m == "leave": built = "you" if place == "front" else "noor"
    return [how, place, built, (place == "back" or not melts) if built else None]`,
    py: (inp, acts) => `days = [[]]
for k in ${JSON.stringify([...script(inp), "again", ...acts])}:
    if k == "again": days.append([])
    else: days[-1].append(k)
RESULT = [day(d, (i % 2 == 0) == ${inp.snow === "melts" ? "True" : "False"}) for i, d in enumerate(days)]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [...s.done, result(s)]; },
  });
})();
// ==== behav.questions ====
// Questions at the end: two very different kitchens give the same answer to "Is it spicy?", because everybody measures with their own tongue; what was in the pot yesterday tells them apart, and so does somebody who is new there.
(() => {
  const TIME = 3;   // so many questions fit into one call
  // two families for each call; old: has always lived there, neu: came a short time ago
  const CALLS = [
    { at: ["by the lake", "on the hill"], c: ["team A", "team B"], old: [["Rosa", "she", "her", "her"], ["Paul", "he", "his", "him"]], neu: ["Emre", "Suki"] },
    { at: ["at the harbour", "in the village"], c: ["team C", "team D"], old: [["Nils", "he", "his", "him"], ["Vera", "she", "her", "her"]], neu: ["Aya", "Tomas"] },
    { at: ["by the forest", "in the old town"], c: ["team E", "team F"], old: [["Lena", "she", "her", "her"], ["Omar", "he", "his", "him"]], neu: ["Ivo", "Mei"] },
    { at: ["at the mill", "on the island"], c: ["team G", "team H"], old: [["Hugo", "he", "his", "him"], ["Sofia", "she", "her", "her"]], neu: ["Tim", "Zuri"] },
  ];
  const PAIRS = [[1, 4], [6, 2], [3, 1], [2, 5], [5, 1], [1, 6]];   // what is in the two pots when it's the learner's turn
  const ASK = [{ e: "Is your food spicy?", c: "Is being on call OK here?" }, { e: "How is the food at your place?", c: "What's it like to be on call?" }, { e: "What was in the pot yesterday?", c: "What happened in your last week on call?" }];
  const SAY = [{ e: ["No, mild!", "A bit, yes.", "Yes, very!"], c: ["It's fine!", "Mostly, yes.", "No, too much."] }, { e: ["Great!", "Good, with water!", "I eat lots of bread!"], c: ["You learn a lot!", "A bit tiring.", "I'm always tired."] }];
  const chil = t => t === 1 ? "1 chilli" : t ? `${t} chillies` : "no chilli", call = t => t === 1 ? "1 call" : t ? `${t} calls` : "no calls", Up = t => t[0].toUpperCase() + t.slice(1);
  // an opinion: whoever has always lived there is used to it, a newcomer isn't. 0 = fine, 1 = a bit much, 2 = too much
  const feel = (t, isNew) => !isNew || !t ? 0 : t < 3 ? 1 : 2;
  const heard = (s, q, i) => q < 2 ? feel(s.pots[i], s.neu[i]) : s.pots[i];
  const words = (q, v) => q < 2 ? { e: SAY[q].e[v], c: SAY[q].c[v] } : { e: `Beans, ${chil(v)}`, c: `${Up(call(v))} at night` };
  const cmp = ([a, b]) => a === b ? -1 : a < b ? 0 : 1;   // which of two is less (-1: neither)
  // an opinion tells you something about the pot only if it comes from a guest, who isn't used to it either: the first guest you've asked on each side
  const guests = L => [0, 1].map(i => L.find(x => x.q < 2 && x.neu[i]));
  // What the paper says: side = which one sounds better (-1: neither), sure = does that really follow from the answers?
  const paper = s => {
    const L = s.log, f = L.find(x => x.q === 2), g = guests(L), mild = g.findIndex((x, i) => x && !x.v[i]), m = L.slice().reverse().find(x => cmp(x.v) >= 0);
    if (f) return { side: cmp(f.v), sure: true, by: "last" };
    if (g[0] && g[1]) return { side: cmp([g[0].v[0], g[1].v[1]]), sure: true, by: "new" };
    if (mild >= 0) return { side: mild, sure: true, by: "mild" };   // what a guest finds mild is mild for you, too, whatever the other pot is like
    return m ? { side: cmp(m.v), sure: false, by: "mix" } : { side: -1, sure: false, by: L.length ? "same" : "none" };
  };
  const fresh = (n, pots, neu) => ({ n, pots, neu, log: [], q: null, hello: null, know: false, went: null, over: false });
  const K = s => CALLS[s.n === 1 ? 0 : 1 + (s.n - 2) % 3], nm = (s, i) => s.neu[i] ? K(s).neu[i] : K(s).old[i][0], old = (s, i) => K(s).old[i];
  const last = (s, q) => s.log.slice().reverse().find(x => x.q === q), once = (s, k, q) => s.seen[k] ? null : (s.seen[k] = 1, q), both = (a, b) => a.map((e, i) => ({ e, c: b[i] }));
  const result = s => { const p = paper(s); return [s.log.length, s.went, s.went === null ? null : s.pots[s.went], p.side, p.sure, s.log.map(x => x.v)]; };

  function ask(s, q, add) {
    const v = [heard(s, q, 0), heard(s, q, 1)], same = v[0] === v[1], W = s.neu, k = K(s), t = Math.max(...s.pots), had = guests(s.log), pair = x => x.neu[0] === W[0] && x.neu[1] === W[1];
    const twice = s.log.some(x => x.q === q && pair(x)), still = s.log.some(x => x.q < 2 && pair(x));
    s.q = q; s.hello = null; s.log.push({ q, v, neu: W.slice() }); if (q === 2) s.know = true;
    const w = words(q, v[0]), oi = W[0] ? 1 : 0, gi = 1 - oi, O = nm(s, oi), G = nm(s, gi);   // oi, gi: where somebody is on the phone who is used to it, and where a guest is
    if (twice) return add(null, s, "You've asked the same two people the same thing, so you hear the same again. That was one of your questions.", "You've asked the same two people the same thing, so you hear the same again. That was one of your questions.");
    if (q === 2) return add(null, s, same ? `Both remember the same: ${chil(v[0])}. So for your tongue the two pots are equal, and you can choose by something else.` : `Nobody has to judge anything here, only to remember. ${Up(chil(v[0]))} or ${v[1] || "none"}: now you can judge for yourself, with your own tongue.`,
      same ? `Both remember the same: ${call(v[0])} at night. So for your sleep the two teams are equal, and you can choose by something else.` : `Nobody has to judge anything here, only to remember. ${Up(call(v[0]))} at night or ${v[1] || "none"}: now you can judge for yourself how many are too many.`);
    if (!W[0] && !W[1]) return add(null, s, q ? `This one can't be answered with yes or no, and still you hear "${w.e}" twice. You've asked what they think of their food, and most people like what they know.` : `Both say "${w.e}" If two kitchens give you the same answer, it doesn't help you to choose between them.`,
      q ? `An open question this time, and still you hear "${w.c}" twice. You've asked what they think of it, and both are used to it.` : `Both say "${w.c}" If two teams give you the same answer, it doesn't help you to choose between them.`,
      q || t < 3 ? null : once(s, "yes", { q: { e: `One of the two families has always put ${t} chillies into every pot. You ask: "Is your food spicy?" What do they say?`, c: `One of the two teams has had ${t} calls at night in every week on call, for years. You ask: "Is being on call OK here?" What do they say?` }, opts: both(["\"A bit, yes.\"", "\"Yes, very!\"", "\"No, mild!\""], ["\"I can't tell you that.\"", "\"No, too much.\"", "\"It's fine!\""]), a: 2, why: { e: "They eat it every day, so for them it's normal. Nobody finds their own food strange.", c: "They've had it for years, so for them it's normal. They aren't hiding anything: they've stopped noticing it." } }));
    if (W[0] && W[1] && still) return add(null, s, same ? "Both guests agree again, so for a tongue like yours there isn't much difference." : "Another question to the same two guests, and the same picture. Both still taste what you would taste.", same ? "Both agree again, so for somebody like you there isn't much difference." : "Another question to the same two new people, and the same picture. Both still notice what you would notice.");
    if (W[0] && W[1]) return add(null, s, same ? `Both are guests and not used to the food yet. They say the same, so for a tongue like yours there isn't much difference.` : `Both are guests and not used to the food yet, so they taste what you would taste. That's why these two answers really tell you something about the pots.`,
      same ? `Both are new and not used to it yet. They say the same, so for somebody like you there isn't much difference.` : `Both are new and not used to it yet, so they notice what you would notice. That's why these two answers really tell you something about the teams.`,
      q || t < 3 ? null : once(s, "yes", { q: { e: `Two guests are on the phone, and in one of the two houses there are ${t} chillies in every pot. You ask: "Is your food spicy?" What does the guest there say?`, c: `You talk to two new people, and one of the two teams has ${t} calls at night in every week on call. You ask: "Is being on call OK here?" What does the new person there say?` }, opts: both(["\"No, mild!\"", "\"Yes, very!\"", "\"I don't know yet.\""], ["\"It's fine!\"", "\"No, too much.\"", "\"I can't say yet.\""]), a: 1, why: { e: "The guest came two weeks ago and isn't used to it yet. So it burns there as it would burn for you.", c: "They joined a short time ago and aren't used to it yet. So it bothers them as it would bother you." } }));
    if (same) return add(null, s, `Both say the same, but it isn't worth the same. ${G} is a guest and would notice every chilli, and ${O} wouldn't.`, `Both say the same, but it isn't worth the same. ${G} is new and would mind every call, and ${O} wouldn't.`);
    // two guests, one after the other: that's as good as both at once
    if (had[0] && had[1]) return add(null, s, "You had already heard a guest from each place, so this question tells you nothing new.", "You had already heard somebody new from each team, so this question tells you nothing new.");
    if (had[oi]) { const x = words(had[oi].q, had[oi].v[oi]), y = words(q, v[gi]); return add(null, s, `Now you've heard a guest from each place: ${k.neu[oi]} said "${x.e}" and ${G} says "${y.e}" Both taste what you would taste, so you can compare these two answers.`, `Now you've heard somebody new from each team: ${k.neu[oi]} said "${x.c}" and ${G} says "${y.c}" Both notice what you would notice, so you can compare these two answers.`); }
    if (still) return add(null, s, `Another question, but the same two people. ${O} is used to the food and ${G} isn't, so you're still comparing two tongues.`, `Another question, but the same two people. ${O} is used to it and ${G} isn't, so you're still comparing two people.`);
    add(null, s, `Two different answers. But ${O} is used to the food and ${G} isn't, so you're comparing two tongues, not two pots.`, `Two different answers. But ${O} is used to it and ${G} isn't, so you're comparing two people, not two teams.`,
      once(s, "mix", { q: { e: `${O} ${k.at[oi]} says "${words(q, 0).e}", and ${G} ${k.at[gi]}, a guest, says "${words(q, v[gi]).e}" Which pot is milder?`, c: `${O} in ${k.c[oi]} says "${words(q, 0).c}", and ${G} in ${k.c[gi]}, who is new, says "${words(q, v[gi]).c}" Which team has fewer calls at night?` }, opts: [{ e: `The one ${k.at[oi]}`, c: Up(k.c[oi]) }, { e: `The one ${k.at[gi]}`, c: Up(k.c[gi]) }, { e: "You can't know that yet", c: "You can't know that yet" }], a: 2, why: { e: `${O} is happy with any pot, and ${G} notices each chilli. You'd hear the same two answers if both pots were equal.`, c: `${O} is fine with any number, and ${G} minds each call. You'd hear the same two answers if both teams had equally many.` } }));
  }
  function change(s, i, add) {
    s.neu[i] = !s.neu[i]; s.hello = i; s.q = null; const N = nm(s, i), [, she, , obj] = old(s, i);
    add(null, s, s.neu[i] ? `Now ${N} is on the phone, a guest who came two weeks ago. What's in the pot there is still new for ${N}, as it would be for you.` : `Now ${N} is on the phone. ${Up(she)} has always eaten there, so ${she} hardly notices any more what would burn your mouth.`,
      s.neu[i] ? `Now you're talking to ${N}, who joined four months ago. What the nights are like there is still new for ${N}, as it would be for you.` : `Now you're talking to ${N}. ${Up(she)} has been there for nine years, so what would be too much for you is normal for ${obj}.`);
  }
  function go(s, i, add) {
    const o = 1 - i, k = K(s), t = s.pots[i], u = s.pots[o], p = paper(s), win = t < u, eq = t === u, [O, she, her, obj] = old(s, i), g = guests(s.log)[i], told = s.log.find(x => x.q < 2 && !x.neu[i]), N = k.neu, there = eq ? "it would have been the same" : `there would have been ${!u ? "none" : u < t ? `only ${u}` : u}`;
    s.went = i; s.know = true; s.q = null; s.hello = null; s.over = true;
    add(null, s, `Your first dinner ${k.at[i]}: ${t > 2 ? `${chil(t)} in the pot, and after two spoons your mouth burns` : t ? `${chil(t)} in the pot, and a glass of water is enough` : "no chilli in the pot, and you take a second plate"}. ${Up(k.at[o])} ${there}.`,
      `Your first week on call in ${k.c[i]}: ${t > 2 ? `${call(t)} at night, and by Friday you can't think straight` : t ? `${call(t)} at night, and ${t > 1 ? "two tired mornings" : "one tired morning"}` : "no calls at night, so you sleep"}. In ${k.c[o]} ${there}.`);
    const lie = !win && !eq && t > 2 && !s.neu[i] && told ? once(s, "lie", { q: { e: `${O} had told you: "${words(told.q, 0).e}" Did ${she} lie to you?`, c: `${O} had told you: "${words(told.q, 0).c}" Did ${she} lie to you?` }, opts: both(["Yes, so that you'd come", `No, for ${obj} it's true`, "No, today's pot was an exception"], ["Yes, so that you'd join", `No, for ${obj} it's true`, "No, this week was an exception"]), a: 1, why: { e: "Whoever eats spicy food every day gets used to it. So the answer was true, but only for one tongue.", c: "Whoever is called every week gets used to it. So the answer was true, but only for one person." } }) : null;
    const end = () => {
      if (t > 2 && u > 2 && p.by === "new") return ["Both guests had told you: both pots are too much for a tongue like yours. This time you had the right answers, but no good choice.", "Both new people had told you: both teams have too many calls for somebody like you. This time you had the right answers, but no good choice."];
      if (t > 2 && u > 2 && p.by === "mix") return [`Both pots are too much for you. ${N[o]} had warned you about the other one, but ${O} couldn't warn you about this one, because for ${obj} it's mild.`, `Both teams have too many calls for you. ${N[o]} had warned you about the other one, but ${O} couldn't warn you about this one, because for ${obj} it's normal.`];
      if (t > 2 && u > 2 && p.by !== "last") return ["Both pots are too much for you. People who are used to it couldn't tell you that, because for them it's mild.", "Both teams have too many calls for you. People who are used to it couldn't tell you that, because for them it's normal."];
      if (eq) return ["The two pots are equal, so this time it made no difference where you went.", "The two teams are equal, so this time it made no difference which one you joined."];
      if (p.by === "none") return win ? ["It went well, but only by luck: you hadn't asked anything.", "It went well, but only by luck: you hadn't asked anything."] : ["You hadn't asked anything, so you could only guess. Now it's too late to ask.", "You hadn't asked anything, so you could only guess. Now it's too late to ask."];
      if (p.sure && p.side === o) return ["It was on your paper before you came. You asked a good question, and then you didn't use the answer.", "It was in your notes before you joined. You asked a good question, and then you didn't use the answer."];
      if (p.by === "last") return ["You didn't have to guess: you knew what was in both pots. People may see it differently, but the number stays the same.", "You didn't have to guess: you knew the number for both teams. People may see it differently, but the number stays the same."];
      if (p.by === "mild") return [`You didn't have to guess. ${N[i]} is a guest, as you will be, so what's mild for ${N[i]} is mild for you, too.`, `You didn't have to guess. ${N[i]} is new there, as you will be, so what's fine for ${N[i]} is fine for you, too.`];
      if (p.by === "new") return p.side < 0 ? [`The guests were right: with ${t} or with ${u}, a glass of water is enough for you.`, `The two new people were right: with ${t} or with ${u}, there isn't much between the two teams for you.`]
        : [`You didn't have to guess. ${N[0]} and ${N[1]} are guests, as you will be, so what burns their mouths would burn yours too.`, `You didn't have to guess. ${N[0]} and ${N[1]} are new there, as you will be, so what tires them would tire you too.`];
      if (p.by === "mix" && p.side === i) return win ? [`It went well, but you couldn't know that. You had compared two tongues, not two pots: ${O} would call any pot mild.`, `It went well, but you couldn't know that. You had compared two people, not two teams: ${O} would call anything fine.`]
        : [`It only sounded milder here. ${O} is used to ${chil(t)}, and ${N[o]} isn't even used to ${u}: you had compared two tongues, not two pots.`, `It only sounded better here. ${O} is used to ${call(t)}, and ${N[o]} isn't even used to ${u}: you had compared two people, not two teams.`];
      if (p.by === "mix" && win) return [`Your paper said the opposite, and you were right not to believe it. ${old(s, o)[0]} is used to ${chil(u)}, so "mild" didn't mean anything.`, `Your notes said the opposite, and you were right not to believe them. ${old(s, o)[0]} is used to ${call(u)}, so "fine" didn't mean anything.`];
      if (p.by === "mix") return g.v[i] > 1 ? [`${N[i]} had warned you: a guest tastes what you taste. That was the one answer on your paper that was true for your tongue, too.`, `${N[i]} had warned you: somebody new notices what you notice. That was the one answer in your notes that was true for you, too.`]
        : ["This time your paper was right. But you couldn't know that, because it compared two tongues, not two pots.", "This time your notes were right. But you couldn't know that, because they compared two people, not two teams."];
      if (win) return u < 3 ? ["It went well, but only by luck: your paper said the same on both sides.", "It went well, but only by luck: your notes said the same on both sides."]
        : [`It went well, but only by luck. Your paper said the same on both sides, and ${k.at[o]} your mouth would be burning now.`, `It went well, but only by luck. Your notes said the same on both sides, and in ${k.c[o]} you'd get ${call(u)} at night.`];
      return !s.neu[i] ? [`${O} didn't lie. ${Up(she)} has eaten here all ${her} life, so for ${obj} ${chil(t)} ${t === 1 ? "is" : "are"} mild: the answer was about ${her} tongue, not about the pot.`, `${O} didn't lie. After nine years, ${call(t)} at night ${t === 1 ? "is" : "are"} normal for ${obj}: the answer was about ${obj}, not about the nights.`]
        : ["Your paper said the same on both sides, so you could only guess. And both answers were true, each for one tongue.", "Your notes said the same on both sides, so you could only guess. And both answers were true, each for one person."];
    };
    const [e, c] = end(); add(null, s, e, c, lie);
  }
  function press(s, k, add) {
    if (k === "again") { s.done.push(result(s)); Object.assign(s, fresh(s.n + 1, PAIRS[(s.n - 1) % PAIRS.length].slice(), [false, false])); return add(null, s, "Two other families, two other pots, and your paper is empty again. Who do you want on the phone, and what do you ask?", "Two other teams, other nights, and your notes are empty again. Who do you want to talk to, and what do you ask?"); }
    if (k[0] === "p") return change(s, +k[1], add);
    if (k[0] === "g") return go(s, +k[1], add);
    ask(s, +k[1], add);
    if (s.log.length === TIME) { s.q = null; s.hello = 2; add(null, s, "Both have to go now, because dinner is ready. That was the last question, so decide: where will you live?", "The time is up, and the next candidate is waiting. That was the last question, so decide: which team do you join?"); }
  }

  PLAY({
    id: "behav.questions",
    name: ({ lake, wl, wh }) => wl !== wh ? { e: "One guest, and one who's used to it. Whose food is milder?", c: "One is new, one is used to it. Which team sleeps better?" } : wl === "new" ? { e: "Two guests tell you about the food. Where do you end up?", c: "Two new people, two answers. Which team sleeps better?" } : { e: lake > 2 ? "Both say their food is mild. Why does your mouth burn?" : "Both say their food is mild. Is it mild for you, too?", c: "Both teams say \"it's fine\". Will you sleep at night?" },
    story: { e: "Three months abroad! Two host families want you, but you can't eat spicy food. So you phone both of them first.", c: "Two teams want you. When something breaks at night, whoever is on call gets a call. Both ask: \"Any questions for me?\"" },
    second: ["Interview", "speak"],
    task: { e: "See where the two answers take you. Then phone two other families, and find the milder pot yourself.", c: "See where the two answers take you. Then talk to two other teams, and find the quieter one yourself." },
    press: { e: "On your turn: press a question to ask it, or a person to get somebody else on the phone.", c: "On your turn: press a question to ask it, or a person to talk to somebody else in that team." },
    watch: { e: "Compare the two answers with the two pots. When do they fit together, and when not?", c: "Compare the two answers with the two teams' nights. When do they fit together, and when not?" },
    got: { e: "\"Spicy\" means something different to everybody, so the answer tells you about the person. What was in the pot yesterday tells you about the kitchen. Then you judge it yourself, with your own tongue.", c: "\"OK\" means something different to everybody, so the answer tells you about the person. What happened last week tells you about the team. Then you judge yourself if it's OK for you." },
    quiz: { q: { e: "You're thinking of changing schools. Is there a lot of homework? What do you ask a pupil there?", c: "Do meetings eat up the whole day in this team? What do you ask an engineer there?" },
      opts: [{ e: "\"Do you get a lot of homework?\"", c: "\"Do you have a lot of meetings?\"" }, { e: "\"How long did you sit at it yesterday?\"", c: "\"What was in your calendar yesterday?\"" }, { e: "\"What do you honestly think of the homework?\"", c: "\"What do you honestly think of your meetings?\"" }], a: 1,
      why: { e: "\"A lot\" means something different to everybody, and so does \"not too bad\". Yesterday's time is a number, and you can judge it yourself.", c: "\"A lot\" means something different to everybody, and so does \"not too bad\". Yesterday's calendar is a fact, and you can judge it yourself." } },
    start: { lake: 5, hill: 1, wl: "old", wh: "old" },
    inputs: [
      { k: "lake", n: { e: "By the lake: chillies in the pot", c: "Team A: calls at night, per week" }, t: "range", min: 0, max: 6 },
      { k: "hill", n: { e: "On the hill: chillies in the pot", c: "Team B: calls at night, per week" }, t: "range", min: 0, max: 6 },
      { k: "wl", n: { e: "By the lake you talk to", c: "In team A you talk to" }, t: "pick", opts: [["old", { e: "Rosa, always there", c: "Rosa, 9 years there" }], ["new", { e: "Emre, a guest", c: "Emre, new there" }]] },
      { k: "wh", n: { e: "On the hill you talk to", c: "In team B you talk to" }, t: "pick", opts: [["old", { e: "Paul, always there", c: "Paul, 9 years there" }], ["new", { e: "Suki, a guest", c: "Suki, new there" }]] },
    ],
    restart: true,
    tries: [
      { n: { e: "Six chillies against none", c: "Six calls against none" }, inp: { lake: 6, hill: 0, wl: "old", wh: "old" } },
      { n: { e: "Two guests on the phone", c: "Talk to two new people" }, inp: { lake: 5, hill: 1, wl: "new", wh: "new" } },
      { n: { e: "A guest on one side only", c: "Only one of them is new" }, inp: { lake: 5, hill: 1, wl: "old", wh: "new" } },
    ],
    random(r) { const a = Math.floor(r() * 7), b = (a + 1 + Math.floor(r() * 6)) % 7, w = () => r() < .6 ? "old" : "new"; return { lake: a, hill: b, wl: w(), wh: w() }; },
    hint: { e: "This changes the two calls that you watch. On your turn, other families are on the phone, and you don't know what's in their pots.", c: "This changes the two interviews that you watch. On your turn, they are other teams, and you don't know what their nights are like." },
    run(inp, add) {
      const s = { ...fresh(1, [inp.lake, inp.hill], [inp.wl === "new", inp.wh === "new"]), seen: {}, done: [] }, A = nm(s, 0), B = nm(s, 1);
      add(null, s, `${A} is on the phone by the lake, ${B} on the hill, and both ask: "Any questions for us?" You can't look into their pots, so all you'll know is what they tell you.`, `${A} from team A and ${B} from team B both ask: "Any questions for me?" You can't see their nights, so all you'll know is what they tell you.`);
      ask(s, 0, add); ask(s, 1, add); s.q = null;
      const p = paper(s), a = Math.max(0, p.side), G = nm(s, a), hot = p.by === "new" && Math.min(...s.pots) > 2;
      add(null, s, p.by === "mild" ? `Both say that it's mild, but only ${G} would notice a chilli, as you would. So you trust ${G}, and that's where you go.` : p.side >= 0 ? `On your paper, the family ${K(s).at[a]} sounds milder. So that's where you go.` : hot ? "Both guests have warned you, so neither house is good for your tongue. You choose the lake, because you like to swim." : p.by === "new" ? "Both guests say the same, so for you there isn't much between the two houses. You choose the lake, because you like to swim." : "Your paper says the same on both sides, so the two calls haven't helped you. You choose the lake, because you like to swim.",
        p.by === "mild" ? `Both say that it's fine, but only ${G} would mind a call, as you would. So you trust ${G}, and that's the team you join.` : p.side >= 0 ? `In your notes, team ${a ? "B" : "A"} sounds better. So that's the one you join.` : hot ? "Both new people have warned you, so neither team is good for your sleep. You join team A, because its office is nearer." : p.by === "new" ? "Both new people say the same, so for you there isn't much between the two teams. You join team A, because its office is nearer." : "Your notes say the same on both sides, so your questions haven't helped you. You join team A, because its office is nearer.");
      go(s, a, add);
      s.done.push(result(s)); const [x, y] = s.pots;
      // the same two calls once more, with the third question. Whoever has just learned it from a guest hears what it's still good for
      const two = x !== y, top = Math.max(x, y), used = !s.neu[x === top ? 0 : 1], lucky = p.by === "new" || p.by === "mild", both2 = p.by === "new";
      s.went = null; s.over = false; s.log.push({ q: 2, v: [x, y], neu: s.neu.slice() }); s.q = 2;
      add(null, s, lucky ? "You won't always find a guest to ask. So go back to the two calls, and ask what was in the pot yesterday: nobody has to judge that, only to remember it."
          : `Go back to the two calls, before you chose, and ask what was in the pot yesterday. Nobody has to judge anything now, only to remember, ${p.by === "mix" ? `so this time you compare two pots, not two tongues${two ? "" : ", and they're equal"}` : two ? "and this time the two answers are different" : "and you hear that the two pots are equal"}.`,
        lucky ? "You won't always meet somebody new. So go back to the two interviews, and ask what happened in the last week on call: nobody has to judge that, only to remember it."
          : `Go back to the two interviews, before you chose, and ask what happened in the last week on call. Nobody has to judge anything now, only to remember, ${p.by === "mix" ? `so this time you compare two teams, not two people${two ? "" : ", and they're equal"}` : two ? "and this time the two answers are different" : "and you hear that the two teams are equal"}.`,
        top < 3 ? null : { q: { e: `Back to the phone. You ask: "What was in the pot yesterday?" What do you hear from the house with the ${top} chillies?`, c: `Back to the interviews. You ask: "What happened in your last week on call?" What do you hear from the team with the ${top} calls?` }, opts: both([`"Beans, ${chil(top)}."`, used ? "\"Something mild.\"" : "\"Something very spicy.\"", "They don't want to talk about it"], [`"${Up(call(top))} at night."`, used ? "\"Nothing special.\"" : "\"It was a bad week.\"", "They don't want to talk about it"]), a: 0,
          why: { e: `You didn't ask how it tasted, you asked what was in it. "${used ? "Mild" : "Very spicy"}" is no answer to that.`, c: `You didn't ask how they felt about it, you asked what happened. "${used ? "Nothing special" : "A bad week"}" is hardly an answer to that.` } });
      add(null, s, !two && !x ? "So \"no chilli\" helps you more than \"mild\": nobody's tongue had to judge it, so you can be sure of it." : `${two ? `"${Up(chil(x))}" and "${chil(y)}" help` : `So "${chil(x)}" helps`} you ${both2 ? "even more than what the two guests feel" : "more than \"mild\""}. You know your own tongue, and only you can say ${two ? "what is" : "if that's"} too much for it.`,
        !two && !x ? "So \"no calls at night\" helps you more than \"fine\": nobody had to judge it, so you can be sure of it." : `${two ? `"${Up(call(x))}" and "${call(y)}" help` : `So "${call(x)} at night" helps`} you ${both2 ? "even more than how the two new people feel" : "more than \"fine\""}. Only you can say ${two ? "what is" : "if that's"} too much for you.`);
      Object.assign(s, fresh(2, PAIRS[0].slice(), [false, false])); s.mine = true;
      add(null, s, `Now it's your turn. Two other families are on the phone, and there's time for ${TIME} questions. Who do you ask, and what?`, `Now it's your turn. Two other teams want you, and there's time for ${TIME} questions. Who do you ask, and what?`);
      return s.done[0];
    },
    acts: s => s.over ? [{ k: "again", n: { e: "Phone two other families", c: "Talk to two other teams" }, ic: "reset" }] : [0, 1].map(i => ({ k: "g" + i, n: { e: `Live ${K(s).at[i]}`, c: `Join ${K(s).c[i]}` }, ic: "flag" })),
    act: (s, k, add) => press(s, k, add),
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const T = (e, c) => C ? c : e, v = x => C ? x.c : x.e, k = K(s), S = [], turn = s.mine && !s.over && s.log.length < TIME, wide = t => [...t].reduce((n, h) => n + ("ijl:,.!'\" ".includes(h) ? 3.8 : "ftr-?".includes(h) ? 5.6 : "mwMW".includes(h) ? 11.6 : 7.7), 0);
      const text = (key, x, y, t) => S.push({ s: "text", k: key, x, y, v: t }), small = (key, x, y, t) => S.push({ s: "circle", k: key, x, y: y + 9, r: 0, v: t }), box = (x, y, X, Y) => [[x, y], [X, y], [X, Y], [x, Y]], pic = (key, name, x, y, r, more) => S.push({ s: "pic", k: key, pic: name, x, y, r, ...more });
      const bubble = (key, x, L, t) => { const w = wide(t) / 2 + 9, m = Math.min(Math.max(x, L + w), L + 150 - w); S.push({ s: "poly", k: key, pts: [[m - w + 5, 22], [m + w - 5, 22], [m + w, 27], [m + w, 41], [m + w - 5, 46], [x + 5, 46], [x, 53], [x - 5, 46], [m - w + 5, 46], [m - w, 41], [m - w, 27]] }); text(key + "t", m, 34, t); };
      // one chilli, or one phone that rings at night
      const one = (key, x, y) => C ? pic(key, "call", x, y, 17) : S.push({ s: "poly", k: key + "b", pts: [[-6.6, -4], [-2.6, -4.8], [2.4, -3.2], [6, -.4], [9, 5.4], [4.2, 2.8], [0, 2], [-4, 1], [-7, -1.4]].map(([a, b]) => [x + a, y + b]), fill: "#c92a1b", line: "#8f1d12" }, { s: "poly", k: key + "s", open: true, pts: [[x - 6.4, y - 3.2], [x - 9.4, y - 6.4]], line: "#3f8f3f" });
      const P = 142, Q = 165, H = 45, who = (i, g) => g ? `${k.neu[i]} ${T("is a guest", "is new here")}` : `${k.old[i][0]}${T(" lives here", ", 9 years here")}`;
      for (const i of [0, 1]) {
        const L = i ? 196 : 0, m = L + 75, px = i ? 262 : 84, here = s.went === i, N = nm(s, i), a = s.q === null ? null : last(s, s.q), t = s.pots[i];
        if (here) S.push({ s: "poly", k: "here", pts: box(L - 5, -5, L + 155, P + 19), cls: "on" });
        text("at" + i, m, 9, Up(T(k.at[i], k.c[i]))); pic("h" + i, T("house", "office"), i ? 320 : 26, 78, 46);
        pic("p" + i + (s.neu[i] ? "n" : ""), s.neu[i] ? "person" : k.old[i][1] === "she" ? "woman" : "man", px, 76, 37, turn ? { tap: "p" + i, lbl: `${T(`On the phone ${k.at[i]}`, `You talk to somebody in ${k.c[i]}`)}: ${who(i, s.neu[i])}. Press to talk to ${s.neu[i] ? k.old[i][0] : k.neu[i]}` } : {});
        text("w" + i, here ? px : m, 115, here ? N : who(i, s.neu[i]));
        const says = a ? v(words(a.q, a.v[i])) : s.over ? "" : s.hello === 2 ? T("Dinner is ready!", "Time is up!") : s.hello === i ? `Hello, I'm ${N}.` : !s.log.length && s.hello === null ? T("Any questions for us?", "Any questions for me?") : ""; if (says) bubble("b" + i, px, L, says);
        // the pot, or the nights: unknown until somebody tells you or you are there
        S.push({ s: "poly", k: "pot" + i, pts: box(L, P - 14, L + 150, P + 14) }); pic("pan" + i, T("pan", "moon"), L + 17, P, 23);
        if (!s.know || !t) text("no" + i, m + 10, P, s.know ? T("no chilli", "no calls") : "?"); else for (let j = 0; j < t; j++) one(`c${i}-${j}`, L + 42 + j * 19, P);
      }
      const you = s.went === null ? 173 : s.went ? 222 : 124; if (!s.over) for (const i of [0, 1]) S.push({ s: "line", k: "l" + i, a: [i ? 192 : 154, 78], b: [i ? 236 : 110, 78], cls: "dim" });
      pic("you", "person", you, 78, s.over ? 38 : 32); text("me", you, 115, "You"); if (s.over) { const t = s.pots[s.went]; bubble("mine", you, s.went ? 196 : 0, t > 2 ? T("Water!", "Not again!") : t ? T("Water, please.", "I'm a bit tired.") : T("More, please!", "I slept well.")); }
      // the paper: each question with the two answers below it, each on its own side. The many equal corners put the small hand to the right
      ASK.forEach((q, j) => {
        const y = Q + j * H, a = last(s, j), g = guests(s.log.filter(x => x.q === j)), A = g[0] && g[1] && !(s.q === j && !a.neu[0] && !a.neu[1]) ? g : [a, a];   // once a guest from each side has answered it, these two answers stay: they can be compared
        const said = i => `"${v(words(j, A[i].v[i]))}"${A[i].neu[i] === s.neu[i] ? "" : ` (${A[i].neu[i] ? k.neu[i] : k.old[i][0]})`}`;
        S.push({ s: "poly", k: "q" + j, pts: [[0, y], [346, y], ...Array(30).fill([346, y + 10]), [346, y + H - 4], [0, y + H - 4]], cls: s.q === j ? "on" : "", ...(turn ? { tap: "q" + j, lbl: `Ask: ${v(q)}${a ? ` ${Up(T(k.at[0], k.c[0]))}: ${said(0)}. ${Up(T(k.at[1], k.c[1]))}: ${said(1)}` : ""}` } : {}) });
        if (a) {   // two long answers with names behind them need the whole row
          const w = [0, 1].map(i => wide(said(i)) * .45); text("t" + j, 173, y + 12, v(q)); text("a" + j + 0, Math.max(75, 8 + w[0]), y + 30, said(0)); text("a" + j + 1, Math.min(271, 338 - w[1]), y + 30, said(1));
          if (Math.max(...w) < 70) small("s" + j, 173, y + 30, A[0].v[0] === A[1].v[1] ? "the same" : "different");
        } else text("t" + j, 173, y + 20.5, v(q));
      });
      const alt = [0, 1].map(i => `${Up(T(k.at[i], k.c[i]))}: ${who(i, s.neu[i])}, ${s.know ? T(`${chil(s.pots[i])} in the pot`, `${call(s.pots[i])} at night`) : T("the pot is unknown", "the nights are unknown")}`).join(". ") + (s.over ? `. You are ${T(k.at[s.went], `in ${k.c[s.went]}`)}` : "");
      return [{ t: "scene", k: "call", cap: s.over ? T("Your first dinner, and your paper", "Your first week on call, and your notes") : T("Two phone calls, and your paper", "Two interviews, and your notes"), can: "Press a question or a person", alt, x: [0, 346], y: [0, Q + 3 * H - 4], h: Q + 3 * H + 10, down: true, mw: 500, shapes: S },
        { t: "table", k: "all", more: true, cap: "What each of them would say", cols: ["", v(ASK[0]).replace("your food", "it").replace("being on call OK here", "it OK"), T("In the pot", "Calls at night")], rows: s.know ? [0, 1].flatMap(i => [false, true].map(g => ({ k: `${i}${g}`, cells: [who(i, g), v(words(0, feel(s.pots[i], g))), T(chil(s.pots[i]), call(s.pots[i]))] }))) : [], empty: T("You'll see it as soon as you know the pots", "You'll see it as soon as you know the nights") }];
    },
    goals: [
      { n: { e: "On your turn, ask only one question, and know for sure where the milder pot is before you go there", c: "On your turn, ask only one question, and know for sure which team is quieter before you join it" }, ok: x => x.s.n > 1 && x.s.over && x.s.log.length === 1 && paper(x.s).sure && paper(x.s).side === x.s.went, by: { acts: ["q2", "g0"] } },
      { n: { e: "Find the milder pot for sure, and ask nothing but \"Is your food spicy?\"", c: "Find the quieter team for sure, and ask nothing but \"Is being on call OK here?\"" }, ok: x => x.s.n > 1 && x.s.over && x.s.log.every(a => a.q === 0) && paper(x.s).sure && paper(x.s).side === x.s.went, by: { acts: ["p0", "p1", "q0", "g0"] } },
      { n: { e: "On your turn, make the spicier pot sound like the milder one", c: "On your turn, make the team with more calls sound like the better one" }, ok: x => x.s.n > 1 && x.s.log.some(a => a.q < 2 && a.v[0] !== a.v[1] && (a.v[0] < a.v[1]) === (x.s.pots[0] > x.s.pots[1])), by: { acts: ["p0", "q0"] } },
    ],
    think: ["Test every question at home: what would a good team say, and what would a bad one say? <b>If both would say the same, ask something else.</b>", "Leave out words such as good, much, fast or quiet, because everybody measures them differently. Ask <b>when it last happened</b>.", "Ask people how long they've been there. Somebody new still notices what the others no longer see: \"What surprised you?\"", "Often there's time for only two or three questions. Don't use them for what's on the website, or for what this person can't know: pay is a question for the recruiter."],
    life: ["\"It isn't far\", says somebody who walks there every day. Ask how long it took them last time.", "\"Is it a good film?\" only helps you if you know the other person's taste. \"What is it about?\" helps you more.", "Doctors who want to know how you sleep often ask you to write down when you went to bed and when you woke up."],
    map: [["Two families that want you", "Two teams that would hire you"], ["\"Is your food spicy?\"", "\"Is being on call OK here?\": asks for an opinion"], ["\"What was in the pot yesterday?\"", "\"What happened in your last week on call?\": asks for something that happened"], ["Rosa, who has always eaten there", "Somebody who has been there for years and is used to it"], ["Emre, a guest for two weeks", "Somebody who joined a few months ago"], ["Your paper with two sides", "Your notes, written straight after each interview"], ["The first dinner", "Your first week on call: too late to ask"]],
    limit: "Real people aren't that simple: some never get used to it, and new people may be polite too. One pot or one week can be an exception, so ask about two or three. And an opinion isn't useless: it shows you who you'd live or work with, but it doesn't tell two places apart. All numbers here are invented.",
    pre: `PAIRS = ${JSON.stringify(PAIRS)}
def feel(n, new):
    return 0 if not new or n == 0 else 1 if n < 3 else 2

def paper(log):
    side = lambda a, b: -1 if a == b else 0 if a < b else 1
    facts = [v for q, v, new in log if q == 2]
    guest = [[v[i] for q, v, new in log if q < 2 and new[i]] for i in (0, 1)]
    other = [v for q, v, new in log if v[0] != v[1]]
    if facts: return side(*facts[0]), True
    if guest[0] and guest[1]: return side(guest[0][0], guest[1][0]), True
    for i in (0, 1):
        if guest[i] and guest[i][0] == 0: return i, True
    return (side(*other[-1]) if other else -1), False

def trip(keys, pots, new):
    log, went = [], None
    for k in keys:
        i = int(k[1])
        if k[0] == "p": new = [not n if j == i else n for j, n in enumerate(new)]
        if k[0] == "g": went = i
        if k[0] == "q": log.append((i, [n if i == 2 else feel(n, w) for n, w in zip(pots, new)], new))
    side, sure = paper(log)
    return [len(log), went, None if went is None else pots[went], side, sure, [v for q, v, n in log]]`,
    py: (inp, acts) => `first = trip(["q0", "q1"], ${JSON.stringify([inp.lake, inp.hill])}, [${inp.wl === "new" ? "True" : "False"}, ${inp.wh === "new" ? "True" : "False"}])
calls, n = [[]], 0
for k in ${JSON.stringify(acts)}:
    if k == "again": calls.append([])
    else: calls[-1].append(k)
RESULT = [trip(["q0", "q1", "g" + str(max(0, first[3]))], ${JSON.stringify([inp.lake, inp.hill])}, [${inp.wl === "new" ? "True" : "False"}, ${inp.wh === "new" ? "True" : "False"}])]
RESULT += [trip(c, PAIRS[i % len(PAIRS)], [False, False]) for i, c in enumerate(calls)]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [...s.done, result(s)]; },
  });
})();
// ==== behav.failure ====
// Failures and mistakes: a promise to be careful works for as long as you think of it, a change of the thing itself works when you don't, and only a day on which you forget proves it.
(() => {
  const N = 8, WAYS = ["promise", "note", "wood"], KEEP = { promise: 3, note: 6, wood: 3 };   // for so many evenings after a puddle you still think of the door
  // one evening: "quiet" (a free hand), "me" (busy, but you thought of the door), "self" (you forgot it, and it fell shut), "melt"
  const live = busy => Object.fromEntries(WAYS.map(w => { const out = []; let last = 0; for (let i = 1; i <= N; i++) { const r = !busy.includes(i) ? "quiet" : i - last <= KEEP[w] ? "me" : w === "wood" ? "self" : "melt"; if (r === "melt") last = i; out.push(r); } return [w, out]; }));
  const count = (L, r) => L.filter(x => x === r).length, NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"], Up = t => t[0].toUpperCase() + t.slice(1), times = n => n === 1 ? "once" : n === 2 ? "twice" : `${NUM[n]} times`;
  const both = (a, b) => a.map((e, i) => ({ e, c: b[i] })), lastMelt = (L, i) => L.slice(0, i - 1).lastIndexOf("melt") + 1;
  const STORY = [
    [{ e: "What happened?", c: "What happened?" }, { e: "It melted. It was me.", c: "Five hours down. My mistake." }],
    [{ e: "What did I do first?", c: "What did I do first?" }, { e: "I rang the others.", c: "I told the team." }],
    [{ e: "Why did it melt?", c: "Why did nobody notice?" }, { e: "The door was open.", c: "The alarm was off." }],
    [{ e: "Why was it open?", c: "Why was it off?" }, { e: "The phone rang, and I forgot it.", c: "I was called away, and forgot it." }],
    [{ e: "Why was that enough?", c: "Why was that enough?" }, { e: "It stays where I leave it.", c: "It stays off until I think of it." }],
  ];

  PLAY({
    id: "behav.failure",
    name: ({ busy }) => count(live(busy).promise, "melt") ? { e: "You promise to be careful. Why is there a new puddle?", c: "You promise to be careful. Why is the alarm off again?" } : { e: "No new puddle for eight evenings. What does that prove?", c: "The alarm was never off again. What does that prove?" },
    story: { e: "Your youth club has its summer party today, but 40 ice creams have melted. Last night, you left the freezer open.", c: "One night, your online shop was down for five hours. Nobody noticed, because you had left the alarm switched off." },
    second: ["Interview", "speak"],
    task: { e: "See which of three ideas still works when you forget the door. Then choose the busy evenings yourself.", c: "See which of three ideas still works when you forget the alarm. Then choose the busy releases yourself." },
    press: { e: "On the last step: press an evening to make it busy or quiet.", c: "On the last step: press a release to make it busy or quiet." },
    watch: { e: "On a busy evening, what makes sure that the door is shut: you, the note or the wood?", c: "On a busy release, what makes sure that the alarm is on: you, the checklist or the timer?" },
    got: { e: "A promise lasts until you think of something else, and a note until you no longer see it. A door that falls shut works without you. The best proof is an evening on which you forget it, and nothing melts.", c: "A promise lasts until you think of something else, and a checklist until nobody reads it. A timer works without you. The best proof is a day on which you forget the alarm, and it comes back by itself." },
    quiz: { q: { e: "You've missed the school bus twice. What will help, even on a bad morning?", c: "You ran a script on the live server by mistake. Which change will help, even on a bad day?" },
      opts: [{ e: "\"From now on, I'll really get up in time\"", c: "\"I read the name of the server twice now\"" }, { e: "A second alarm clock, far away from the bed", c: "\"The script stops if it isn't the test server\"" }, { e: "A big note next to the bed: \"Get up at once!\"", c: "\"There's a big warning at the top of our guide now\"" }], a: 1,
      why: { e: "You have to get up to switch it off, even if you've forgotten every promise. A promise and a note need you at the very moment when you're not awake.", c: "The script checks it, even on a day when you're tired. Reading twice and a warning need your attention at the very moment when it's missing." } },
    start: { busy: [2, 5, 7] },
    inputs: [{ k: "busy", n: { e: "Busy evenings (all others are quiet)", c: "Busy releases (all others are quiet)" }, t: "many", num: true, opts: [1, 2, 3, 4, 5, 6, 7, 8].map(i => [i, { e: `Evening ${i}`, c: `Release ${i}` }]) }],
    tries: [
      { n: { e: "Eight quiet evenings", c: "Eight quiet releases" }, inp: { busy: [] } },
      { n: { e: "Busy only at the start", c: "Busy only at the start" }, inp: { busy: [1, 2] } },
      { n: { e: "Every evening is busy", c: "Every release is busy" }, inp: { busy: [1, 2, 3, 4, 5, 6, 7, 8] } },
    ],
    random(r) { const p = .3 + r() * .4, busy = [1, 2, 3, 4, 5, 6, 7, 8].filter(() => r() < p), one = 1 + Math.floor(r() * 8); return { busy: busy.length ? busy : [one] }; },
    hint: { e: "In this story, you think of a puddle for 3 evenings, and you see a note for 6. After that, you forget the door on a busy evening.", c: "In this story, you think of a bad night for 3 releases, and you read a checklist for 6. After that, you forget the alarm on a busy release." },
    run({ busy }, add) {
      const R = live(busy), s = { part: 1, upto: 0, now: [], R }, step = (e, c, q) => add(null, s, e, c, q), seen = {}, nth = k => seen[k] = (seen[k] || 0) + 1, no = n => n === 1 ? ["yesterday", "one release ago"] : [`${NUM[n]} evenings ago`, `${NUM[n]} releases ago`];
      step("At eight in the morning, you find a puddle in front of the freezer. You were the last one there, and you left the door open. So it was your mistake, and there's nobody else to blame.",
        "Any online shop can break down. But an alarm should have woken somebody after a few minutes. You had switched it off for a release, while a new version went live, and then forgotten it. So the five hours were your mistake, and there's nobody else to blame.");
      s.part = 2;
      step("You ring the others at once, although you have no solution yet. That's why there's still time: two of them get new ice cream before the party starts at four.",
        "You tell the team at once, although you have no solution yet. That's why there's still time: one of them gets the shop running again, and two write to the customers before they order somewhere else.",
        { q: { e: "It's eight in the morning, and you don't know yet what to do about the ice cream. When do you tell the others?", c: "It's eight in the morning, the shop is down, and you don't know yet how to get it running again. When do you tell your team?" },
          opts: both(["At once, and that it was me", "As soon as I have a solution", "When somebody asks who it was"], ["At once, and I say what I did", "As soon as I have a solution", "When somebody asks who it was"]), a: 0,
          why: { e: "At eight, the others still have time to help. If you look for a way out on your own until noon, it may be too late for new ice cream, whatever they do.", c: "At eight, others can still help. If you look for a way out on your own until noon, many customers will have gone, whatever your team does then." } });
      s.part = 4;
      step("The party is saved, but it could happen again. So you ask why, and then why again: the door was open, and you had forgotten it because the phone rang while both your hands were full.",
        "The shop is running again, but it could happen again. So you ask why, and then why again: the alarm was off, and you had forgotten it because somebody called you away.");
      s.part = 5;
      step("Here you can stop asking, because you've found something that you can change. Phones will ring again, and you'll forget things again. But a door doesn't have to stay open.",
        "Here you can stop asking, because you've found something that you can change. Somebody will call you away again, and you'll forget things again. But an alarm doesn't have to stay off.",
        { q: { e: "Everybody forgets a door sometimes. Why was that enough to melt 40 ice creams?", c: "Everybody forgets something sometimes. Why was that enough for a whole night without an alarm?" },
          opts: both(["I wasn't careful enough", "The door stays where I leave it", "The phone rang at the wrong moment"], ["I wasn't careful enough", "The alarm stays off until I think of it", "Somebody called me away at the wrong moment"]), a: 1,
          why: { e: "The other two will happen again: people forget things, and phones ring. A door is something that you can change.", c: "The other two will happen again: people forget things, and somebody always needs them. A tool is something that you can change." } });
      s.part = 6;
      step("Three ideas: you promise to be careful, you stick a note on the door, or you push wood under the front feet. Then the freezer leans back, and the door falls shut by itself. Each idea gets the same eight club evenings.",
        "Three ideas: you promise to be careful, you add a line to the checklist, or a timer switches the alarm on again after 30 minutes. Each idea gets the same eight releases.");
      for (let i = 1; i <= N;) {
        let j = i; while (!busy.includes(i) && j < N && !busy.includes(j + 1)) j++;
        const n = j - i + 1; s.now = [i, j]; s.upto = j;
        if (!busy.includes(i)) {
          const k = nth("quiet"), one = n === 1;
          if (n === N) step("All eight evenings are quiet. You always have a free hand and shut the door yourself, so none of the three ideas has been tested.", "All eight releases are quiet. Nobody calls you away, and you switch the alarm on again yourself, so none of the three ideas has been tested.");
          else if (i === 1) step(`The first ${one ? "evening is" : `${NUM[n]} evenings are`} quiet. You have a free hand and shut the door, as you usually do. So ${one ? "this evening doesn't" : "these evenings don't"} test any of the three ideas.`, `The first ${one ? "release is" : `${NUM[n]} releases are`} quiet. Nobody calls you away, and you switch the alarm on again. So ${one ? "this release doesn't" : "these releases don't"} test any of the three ideas.`);
          else if (k <= 2 && !seen.fade) { seen.fade = 1; step(`${one ? "A quiet evening" : `${Up(NUM[n])} quiet evenings`}, so nothing is tested. But time passes, and with every evening you think a little less of the puddle.`, `${one ? "A quiet release" : `${Up(NUM[n])} quiet releases`}, so nothing is tested. But time passes, and with every release you think a little less of that night.`); }
          else if (!seen.same) { seen.same = 1; step(`${one ? "Quiet again" : `${Up(NUM[n])} more quiet evenings`}, and you shut the door yourself. ${one ? "An evening like this looks" : "Evenings like these look"} just as good with every idea, or with none at all.`, `${one ? "Quiet again" : `${Up(NUM[n])} more quiet releases`}, and you switch the alarm on yourself. ${one ? "A release like this looks" : "Releases like these look"} just as good with every idea, or with none at all.`); }
          else step(`${one ? "Another quiet evening" : `${Up(NUM[n])} more quiet evenings`}. The door is shut, but only because you had a free hand.`, `${one ? "Another quiet release" : `${Up(NUM[n])} more quiet releases`}. The alarm is on, but only because nobody called you away.`);
        } else {
          const p = R.promise[i - 1], m = R.note[i - 1], d = i - lastMelt(R.promise, i), dn = i - lastMelt(R.note, i), key = p + m, k = nth(i <= 3 ? "early" : key), [ago, agoC] = no(d);
          if (i <= 3) step([`The phone rings, and both your hands are full. But the puddle was only ${ago}, so you think of the door by yourself. You would have done that without any of the three ideas.`, `Busy again, and again you think of the door, because the puddle is still fresh in your head. So this evening doesn't show which idea is good, either.`, "Busy for the third time, and you still think of the puddle. So far, all three ideas look perfect, and none of them has had anything to do."][k - 1],
            [`A colleague calls you away. But that night was only ${agoC}, so you think of the alarm by yourself. You would have done that without any of the three ideas.`, `Busy again, and again you think of the alarm, because that night is still fresh in your head. So this release doesn't show which idea is good, either.`, "Busy for the third time, and you still think of that night. So far, all three ideas look perfect, and none of them has had anything to do."][k - 1]);
          else if (p === "melt") step(m === "me" ? k === 1 ? `The puddle was ${ago}, and you forget the door. With only the promise, everything melts again. The note still catches your eye, and with the wood, the door falls shut by itself.` : `With only the promise, you forget the door again: the last puddle was ${ago}. The note catches your eye, and the wood doesn't need you at all.`
              : `With the promise, you forget the door, because the last puddle was ${ago}. The note has hung there for ${NUM[dn]} evenings, so you don't see it any more, either. Only the wood doesn't need you: the door falls shut by itself.`,
            m === "me" ? k === 1 ? `That night was ${agoC}, and you forget the alarm. With only the promise, it stays off all night. The checklist still reminds you, and the timer switches the alarm on again by itself.` : `With only the promise, you forget the alarm again: the last bad night was ${agoC}. The checklist reminds you, and the timer doesn't need you at all.`
              : `With the promise, you forget the alarm, because the last bad night was ${agoC}. After ${NUM[dn]} releases, you tick off the checklist without reading it. Only the timer doesn't need you: it switches the alarm on again.`,
            seen.ask ? null : (seen.ask = 1, { q: { e: `Evening ${i}: the phone rings, and both your hands are full. The puddle was ${ago}. With which ideas is the door shut in the morning?`, c: `Release ${i}: a colleague calls you away. That night was ${agoC}. With which ideas is the alarm on again tonight?` },
              opts: both(["With all three", "With the note and the wood", "Only with the wood"], ["With all three", "With the checklist and the timer", "Only with the timer"]), a: m === "me" ? 1 : 2,
              why: m === "me" ? { e: `After ${NUM[d]} evenings, other things are in your head, and a promise has nothing that reminds you. You still see the note, and the wood works without you.`, c: `After ${NUM[d]} releases, other things are in your head, and a promise has nothing that reminds you. You still read the checklist, and the timer works without you.` }
                : { e: `After ${NUM[d]} evenings, other things are in your head. And you've walked past the note so often that you don't see it any more. Only the wood works without you.`, c: `After ${NUM[d]} releases, other things are in your head. And you've ticked off the checklist so often that you don't read it any more. Only the timer works without you.` } }));
          else if (m === "melt") step(`The note has hung there for ${NUM[dn]} evenings, so you don't see it any more, and everything melts. With the promise it goes well, but only because the last puddle was ${ago}. With the wood, the door falls shut by itself.`,
            `After ${NUM[dn]} releases, you tick off the checklist without reading it, and the alarm stays off. With the promise it goes well, but only because the last bad night was ${agoC}. The timer switches the alarm on by itself.`);
          else step(k === 1 ? `With the promise, the last puddle was ${ago}, so you think of the door. The note catches your eye, too. With the wood, nothing has melted for a long time, so you forget the door, and it falls shut by itself.` : `The promise works again, because its last puddle was ${ago}. The note catches your eye, too. And with the wood, you forget the door again, and nothing happens.`,
            k === 1 ? `With the promise, the last bad night was ${agoC}, so you think of the alarm. The checklist reminds you, too. With the timer, nothing has gone wrong for a long time, so you forget the alarm, and it comes back by itself.` : `The promise works again, because its last bad night was ${agoC}. The checklist reminds you, too. And with the timer, you forget the alarm again, and nothing happens.`);
        }
        i = j + 1;
      }
      const f = count(R.wood, "self"), p = count(R.promise, "melt"), m = count(R.note, "melt"), at = (r, no) => { const i = R.wood.indexOf(r) + 1; return i ? [no(i)] : []; };
      s.now = []; s.part = 7; s.end = true;
      if (f) step(`The others ask if it can happen again. With the wood, you can now say: "I've forgotten the door ${times(f)} since then, and nothing melted." ${p === m ? "With the promise or the note, there would be a new puddle." : `With only the promise, there would be ${p > 1 ? "two new puddles" : "a new puddle"}${m ? ", and with the note one" : ""}.`}`,
        `The interviewer asks what has changed. With the timer, you can now say: "I've forgotten the alarm ${times(f)} since then, and ${f > 1 ? "each time it" : "it"} came back by itself." ${p === m ? "With the promise or the checklist, it would have been off for another night." : `With only the promise, it would have been off for ${p > 1 ? "two more nights" : "another night"}${m ? ", and with the checklist for one" : ""}.`}`,
        { q: { e: "You want to show the others that the wood works. Which evening is the proof?", c: "You want to show that the timer works. Which release is the proof?" },
          opts: both([...at("quiet", i => `Evening ${i}: quiet, and nothing melted`), ...at("me", i => `Evening ${i}: busy, and you thought of the door in time`), ...at("self", i => `Evening ${i}: you forgot the door, nothing melted`)], [...at("quiet", i => `Release ${i}: quiet, and the alarm was on`), ...at("me", i => `Release ${i}: busy, and you thought of the alarm in time`), ...at("self", i => `Release ${i}: you forgot the alarm, and it came back`)]), a: at("quiet", i => i).length + at("me", i => i).length,
          why: { e: "On the other evenings you shut the door yourself, so they'd look just as good with any idea. The wood has something to do only when you forget the door.", c: "On the other days you switched the alarm on yourself, so they'd look just as good with any idea. The timer has something to do only when you forget the alarm." } });
      else step(`The others ask if it can happen again. You can say: "It went well for eight evenings." That's true, but it's weak, because you never forgot the door: ${busy.length ? "on the busy evenings, the puddle was still fresh in your head" : "all eight evenings were quiet"}.`,
        `The interviewer asks what has changed. You can say: "It went well for eight releases." That's true, but it's weak, because you never forgot the alarm: ${busy.length ? "on the busy days, that night was still fresh in your head" : "all eight releases were quiet"}.`,
        { q: { e: "With the wood, nothing has melted for eight evenings. Does that prove that the wood works?", c: "With the timer, the alarm was on after all eight releases. Does that prove that the timer works?" },
          opts: both(["Yes, eight good evenings are enough", "No, because you never forgot the door"], ["Yes, eight good releases are enough", "No, because you never forgot the alarm"]), a: 1,
          why: { e: "You shut the door yourself every time. With the promise, or with no idea at all, these eight evenings would look just as good.", c: "You switched the alarm on yourself every time. With the promise, or with no idea at all, these eight releases would look just as good." } });
      return WAYS.map(w => R[w]);
    },
    tap: (k, s, inp) => { const i = +k; return { inp: { busy: [1, 2, 3, 4, 5, 6, 7, 8].filter(x => x === i ? !inp.busy.includes(i) : inp.busy.includes(x)) } }; },
    draw(s, { inp, code: C, end }) {
      const T = (e, c) => C ? c : e, v = x => C ? x.c : x.e, S = [], wide = t => [...t].reduce((n, h) => n + ("ijl:,.!'\" ".includes(h) ? 3.8 : "ftr-?".includes(h) ? 5.6 : "mwMW".includes(h) ? 11.6 : 7.7), 0);
      const text = (key, x, y, t) => S.push({ s: "text", k: key, x, y, v: t }), small = (key, x, y, t) => S.push({ s: "circle", k: key, x, y: y + 9, r: 0, v: t }), pic = (key, name, x, y, r, more) => S.push({ s: "pic", k: key, pic: name, x, y, r, ...more }), box = (x, y, X, Y) => [[x, y], [X, y], [X, Y], [x, Y]], poly = (key, pts, fill, line, more) => S.push({ s: "poly", k: key, pts, fill, line, ...more });
      const bubble = (key, x, y, t, lo, hi) => { const w = wide(t) / 2 + 9, m = Math.min(Math.max(x, lo + w), hi - w); S.push({ s: "poly", k: key, pts: [[m - w + 5, y], [m + w - 5, y], [m + w, y + 5], [m + w, y + 19], [m + w - 5, y + 24], [x + 5, y + 24], [x, y + 31], [x - 5, y + 24], [m - w + 5, y + 24], [m - w, y + 19], [m - w, y + 5]] }); text(key + "t", m, y + 12, t); };
      // the freezer from the front. x: its middle, y: its top
      const LINE = "#5a6a78", freezer = (key, x, y, w, h, o) => {
        const L = x - w / 2, X = x + w / 2, B = y + h, g = L + w * .47, oval = (cx, cy, rx, ry) => [...Array(20)].map((_, i) => [cx + rx * Math.cos(i * Math.PI / 10), cy + ry * Math.sin(i * Math.PI / 10)]);
        for (const [n, a] of [["l", L + 3], ["r", X - w * .24 - 3]]) poly(key + "f" + n, box(a, B, a + w * .24, B + (o.wood ? 7 : 3)), o.wood ? "#c98a4b" : LINE, o.wood ? "#7a4b1d" : LINE);
        poly(key, box(L, y, X, B), "#eef3f7", LINE);
        if (!o.open) poly(key + "h", box(X - w * .17, y + h * .4, X - w * .09, y + h * .6), LINE, LINE);
        else {
          poly(key + "i", box(L + w * .08, y + w * .08, X - w * .08, B - w * .08), "#bfe3f2", "#7fa9bd");
          for (const j of [1, 2]) S.push({ s: "line", k: key + "s" + j, a: [g, y + h * j / 3], b: [X - w * .08, y + h * j / 3], line: "#7fa9bd" });
          for (const j of [0, 1, 2]) { pic(key + "c" + j, "icecream", X - w * .29, y + h * (.18 + j / 3), h * .23); poly(key + "o" + j, oval(X - w * .29, y + h * (.3 + j * .32), w * .17, h * .018), "#f6b1c6", "#c4607f"); }
          poly(key + "p", oval(X - w * .06, B + h * .035, w * .48, h * .055), "#f6b1c6", "#c4607f");
          poly(key + "d", [[L, y], [g, y - h * .06], [g, B + h * .06], [L, B]], "#dbe5ec", LINE); poly(key + "h", [[g - w * .11, y + h * .4], [g - w * .05, y + h * .395], [g - w * .05, y + h * .605], [g - w * .11, y + h * .6]], LINE, LINE);
        }
        if (o.note) { const a = o.open ? L + w * .09 : x - w * .25, b = o.open ? L + w * .3 : x + w * .15; poly(key + "n", box(a, y + h * .16, b, y + h * .42), "#ffe27a", "#a98300"); for (const j of [0, 1]) S.push({ s: "line", k: key + "w" + j, a: [a + 3, y + h * (.245 + j * .09)], b: [b - 3, y + h * (.245 + j * .09)], line: "#a98300" }); }
      };
      // the alarm: a bell, crossed out when it's off
      const alarm = (key, x, y, r, off) => { pic(key, "bell", x, y, r); if (off) { const a = r * .5, b = r * .07; poly(key + "x", [[x - a - b, y - a + b], [x - a + b, y - a - b], [x + a + b, y + a - b], [x + a - b, y + a + b]], "#d23b2c", "#8f1d12"); } };
      let alt;
      if (s.part < 6) {
        const Q = 206, H = 34, n = s.part;
        if (C) { pic("shop", "shop", 66, 118, 104); alarm("bell", 66, 34, 50, true); } else freezer("fr", 66, 12, 106, 158, { open: true });
        pic("you", "person", 200, 104, 84); text("me", 200, 162, "You"); bubble("say", 200, 24, n === 1 ? "Oh no!" : n === 2 ? T("It was me.", "My mistake.") : "Why?", 140, 346);
        if (n === 1) { pic("time", "sun", 302, 104, 66); text("they", 302, 162, "8 o'clock"); } else { pic("all", "people", 302, 104, 80); text("they", 302, 162, T("The others", "Your team")); if (n === 2) bubble("help", 302, 24, "We'll help!", 252, 346); }
        STORY.forEach(([q, a], i) => { const y = Q + i * H, on = i < n; S.push({ s: "poly", k: "r" + i, pts: box(0, y, 346, y + H - 3), cls: !on ? "dim" : i === n - 1 || n === 4 && i === 2 ? "on" : "" }); if (on) { small("q" + i, 66, y + 15.5, v(q)); text("a" + i, 238, y + 15.5, v(a)); } });
        alt = STORY.slice(0, n).map(x => `${v(x[0])} ${v(x[1])}`).join(" ");
      } else {
        const Q = 120, H = 32, X = [138, 222, 306], i = s.now[0], hot = s.now.length && inp.busy.includes(i), shown = s.end ? N : s.upto;
        if (s.end) { pic("they", T("people", "boss"), 45, 50, 62); small("ask", 45, 98, T("And next time?", "What changed?")); }
        else { pic("you", "person", 40, 50, 62); if (hot) { pic("full", T("box", "laptop"), 40, 74, 30); pic("ring", "call", 76, 24, 28); } small("ev", 45, 98, i ? `${T("Evening", "Release")}${s.now[1] > i ? `s ${i} ${s.now[1] > i + 1 ? "to" : "and"} ${s.now[1]}` : ` ${i}`}` : "You"); }
        WAYS.forEach((w, j) => {
          const L = s.R[w].slice(0, shown), r = s.now.length ? L[L.length - 1] : "", n = count(L, "melt"), off = r === "melt";
          if (C) { alarm("b" + j, X[j], 40, 50, off); if (j) pic("m" + j, j > 1 ? "clock" : "checklist", X[j] + 27, 60, 26); } else freezer("f" + j, X[j], 8, 44, 64, { open: off, note: j === 1, wood: j === 2 });
          text("n" + j, X[j], 93, T(["Promise", "Note", "Wood"], ["Promise", "Checklist", "Timer"])[j]); small("c" + j, X[j], 107, T(["no puddle", "1 puddle", "2 puddles"], ["never off", "off once", "off twice"])[n]);
        });
        for (let e = 1; e <= N; e++) {
          const y = Q + (e - 1) * H, b = inp.busy.includes(e), now = s.now.length && e >= s.now[0] && e <= s.now[1], mid = y + 15;
          S.push({ s: "poly", k: "r" + e, pts: box(0, y, 346, y + H - 2), cls: now ? "on" : "", ...(end ? { tap: String(e), lbl: `${T("Evening", "Release")} ${e}, ${b ? "busy" : "quiet"}. Press to make it ${b ? "quiet" : "busy"}` } : {}) });
          pic("i" + e, b ? "call" : "moon", 15, mid + .5, 19); text("e" + e, 57, mid, `${e}  ${b ? "busy" : "quiet"}`);
          if (e > shown) continue;
          if (!b) { small("t" + e, X[1], mid, "no test"); for (const [n, a, z] of [["l", 100, 190], ["r", 253, 342]]) S.push({ s: "line", k: `t${n}${e}`, a: [a, mid], b: [z, mid], cls: "dim" }); continue; }
          WAYS.forEach((w, j) => { const r = s.R[w][e - 1], k = `${w}${e}`; if (r !== "me") S.push({ s: "poly", k: k + "b", pts: box(X[j] - 40, y + 4, X[j] + 38, y + H - 6), cls: r === "melt" ? "bad" : "ok" }); text(k, X[j] - 1, mid, r === "me" ? T("you shut it", "you did it") : r === "self" ? T("fell shut", "came back") : T("puddle", "off all night")); });
        }
        alt = `${T("Evenings", "Releases")} 1 to ${shown}. ` + WAYS.map((w, j) => `${T(["Promise", "Note", "Wood"], ["Promise", "Checklist", "Timer"])[j]}: ${T(["no puddle", "1 puddle", "2 puddles"], ["never off", "off once", "off twice"])[count(s.R[w].slice(0, shown), "melt")]}`).join(", ");
      }
      const f = count(s.R.wood, "self"), say = [
        [1, "What happened? 40 ice creams melted, because I had left the freezer open.", "What happened? Our shop was down for five hours, and nobody noticed. I had left an alarm switched off."],
        [2, "What did I do first? I rang the others at eight and told them.", "What did you do first? I told the team at eight, before I had a solution. So one of us got the shop running again, and two wrote to the customers."],
        [5, "Why could it happen? The door stayed where I left it.", "Why could it happen? The alarm stayed off until I thought of it."],
        [6, "What did I change? There's wood under the front feet now, so the door falls shut.", "What did you change? A timer switches the alarm on again after 30 minutes."],
        [7, `How do I know that it works? ${f ? `I've forgotten the door ${times(f)} since then, and nothing melted.` : "I don't know yet, because I haven't forgotten the door since then."}`, `How do you know that it works? ${f ? `I've forgotten the alarm ${times(f)} since then, and ${f > 1 ? "each time it" : "it"} came back by itself.` : "I don't know yet, because I haven't forgotten the alarm since then."}`],
      ].filter(x => s.part >= x[0]);
      return [{ t: "scene", k: "pic", cap: s.part < 6 ? T("The morning of the party", `Your answer, part ${["", "1: own it", "2: limit the damage", "", "3: the root cause", "3: the root cause"][s.part]}`) : T("Three ideas, the same eight evenings", s.end ? "Your answer, part 5: the evidence" : "Your answer, part 4: the change"), can: T("Press an evening", "Press a release"), alt, x: [0, 346], y: [0, 374], h: 388, down: true, mw: 480, shapes: S },
        { t: "lines", k: "story", more: true, prose: true, cap: T("Your story in five sentences", "Your answer in five sentences"), items: say.map(([p, e, c]) => ({ k: "s" + p, v: T(e, c) })) }];
    },
    goals: [
      { n: { e: "Make three evenings busy, and still get through all eight with only the promise", c: "Make three releases busy, and still get through all eight with only the promise" }, ok: x => x.end && x.inp.busy.length >= 3 && !count(x.s.R.promise, "melt"), by: { inp: { busy: [1, 2, 3] } } },
      { n: { e: "Only two evenings are busy, and with the promise, everything melts on both of them", c: "Only two releases are busy, and with the promise, the alarm stays off after both of them" }, ok: x => x.end && x.inp.busy.length === 2 && count(x.s.R.promise, "melt") === 2, by: { inp: { busy: [4, 8] } } },
      { n: { e: "Let the door fall shut by itself on three evenings, while the note still looks perfect", c: "Let the alarm come back by itself after three releases, while the checklist still looks perfect" }, ok: x => x.end && count(x.s.R.wood, "self") >= 3 && !count(x.s.R.note, "melt"), by: { inp: { busy: [4, 5, 6] } } },
    ],
    think: ["Ask why until the answer is a thing that you can change: a door, a list, a rule. <b>If the answer is a person, ask once more.</b>", "Test your change in your head: <b>I forget it again. What happens now?</b> If the answer is \"the same as last time\", nothing has changed yet.", "A month without trouble is weak evidence: perhaps you were never in a hurry. <b>Count how often you slipped, and nothing happened.</b>", "Tell the others before you have a solution. Everything that you do alone in the first hour, they could have done with you."],
    life: ["Many cash machines give you your card first and the money second. The other way round, people took the money and forgot the card.", "Many bathroom sinks have a second hole near the top. It's there for the day on which somebody forgets the tap.", "Most electric kettles switch themselves off when the water boils, so nobody has to think of it."],
    map: [["40 ice creams have melted", "The shop was down for five hours, and nobody noticed"], ["The door that you left open", "The alarm that you left switched off"], ["You ring the others at eight", "You tell your team before you have a solution"], ["Your promise", "\"I'll be more careful\""], ["The note on the door", "A line in the checklist: it helps for as long as somebody reads it"], ["Wood under the front feet", "A timer that switches the alarm on again after 30 minutes"], ["A quiet evening", "A quiet release: no test for your change, so it's weak evidence"], ["You forget the door, and nothing melts", "The strongest evidence that you can report in an interview"]],
    limit: "Nobody forgets by such a strict rule. Here, you think of a puddle for 3 evenings and see a note for 6, and both numbers are invented, like the others in this story. A note or a checklist is still worth having, as long as it isn't your only help. And a real freezer door falls shut only if it isn't wide open.",
    pre: `def evenings(busy, thinks, falls_shut):
    last, out = 0, []
    for day in range(1, 9):
        if day not in busy:
            out.append("quiet")
        elif day - last <= thinks:
            out.append("me")
        elif falls_shut:
            out.append("self")
        else:
            out.append("melt")
            last = day
    return out`,
    py: ({ busy }) => `[evenings(${JSON.stringify(busy)}, 3, False), evenings(${JSON.stringify(busy)}, 6, False), evenings(${JSON.stringify(busy)}, 3, True)]`,
  });
})();
// ==== behav.project ====
// Your projects: a decision is right up to a certain number, one try answers for all numbers below it or above it, and between the last good try and the first bad one lies the edge of what you know.
(() => {
  const BIG = 10, OURS = 4, LAST = 5, NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], Up = t => t[0].toUpperCase() + t.slice(1), C10 = n => String(10 * n);   // in the second view, one rider is 10 photos a minute
  // the learner's turn: cap = how many it really carries, tried = what has been tried before the questions. Each of them leaves one number that nobody has tried
  const RAFTS = [{ cap: 5, tried: [3, 9], ask: [2, 6, 7, 4, 10] }, { cap: 8, tried: [5], ask: [9, 10, 3, 7, 6] }, { cap: 4, tried: [2, 7], ask: [5, 6, 1, 3, 8] }, { cap: 6, tried: [2, 10], ask: [7, 1, 5, 8, 4] }];
  const both = (a, b) => a.map((e, i) => ({ e, c: b[i] })), good = s => s.log.filter(x => x.kind === "reason" || x.kind === "tried").length, ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const edges = (cap, T) => ({ lo: Math.max(0, ...T.filter(t => t <= cap)), hi: Math.min(BIG + 1, ...T.filter(t => t > cap)) });
  const fresh = (n, cap, tried, ask) => ({ n, cap, tests: tried.slice(), ...edges(cap, tried), ask, i: 0, q: null, load: OURS, bub: null, say: null, pick: null, shown: Object.fromEntries(tried.map(t => [t, t <= cap ? "b" : "x"])), log: [], over: false });
  const know = (s, q) => q <= s.lo ? "b" : q >= s.hi ? "x" : "?", and = q => ({ e: `And ${NUM[q]}?`, c: `And ${C10(q)}?` }), result = s => [s.log.map(x => [x.q, x.kind]), s.lo, s.hi];
  const test = (s, q) => { const dry = q <= s.cap; s.load = q; if (!s.tests.includes(q)) s.tests.push(q); s.shown[q] = dry ? "b" : "x"; if (dry) s.lo = Math.max(s.lo, q); else s.hi = Math.min(s.hi, q); return dry; };

  function newRaft(s, n, add) {
    const R = RAFTS[(n - 1) % RAFTS.length]; Object.assign(s, fresh(n, R.cap, R.tried, R.ask)); s.mine = true; s.load = s.lo; s.q = R.ask[0]; s.bub = and(s.q);
    const some = s.hi > BIG;
    add(null, s, `${n === 1 ? "Now it's your turn, with another raft." : "The next raft."} ${Up(NUM[s.lo])} of you stayed dry on it, and ${some ? "you've never tried more" : `with ${NUM[s.hi]} it went under`}. Lotte asks: "${and(s.q).e}" Do you know that, or would you have to try it?`,
      `${n === 1 ? "Now it's your turn, with another photo page." : "The next photo page."} ${C10(s.lo)} photos a minute were fine, and ${some ? "you've never tested more" : `at ${C10(s.hi)} the program fell behind`}. Your friend asks: "${and(s.q).c}" Do you know that, or would you have to test it?`);
  }
  function answer(s, key, add) {
    const q = s.q, k = know(s, q), { lo, hi } = s, E = NUM[q], c = C10(q), had = (...K) => s.log.some(x => K.includes(x.kind)); let e, d;
    if (k === "?") {
      const gap = hi > BIG ? [`you've never tried more than ${NUM[lo]}`, `you've never tested more than ${C10(lo)}`] : [`${NUM[lo]} were fine, ${NUM[hi]} weren't, and ${E} lie in between`, `${C10(lo)} was fine, ${C10(hi)} wasn't, and ${c} lies in between`];
      const dry = test(s, q), kind = key === "d" ? "tried" : (key === "b") === dry ? "luck" : "wrong", see = [dry ? `${E} stay dry` : `with ${E} it goes under`, dry ? `${c} a minute are fine` : `at ${c} the program falls behind`];
      if (key === "d") { const H = had("tried") ? "Honest again:" : "That's honest, because"; e = `${H} ${gap[0]}. You try it, and ${see[0]}: now you know it.`; d = `${H} ${gap[1]}. You test it, and ${see[1]}: now you know it.`; }
      else {
        const H = `"How do you know?" ${had("luck", "wrong") ? "Again you have no answer" : "You have no answer to that"}.`;
        e = `${H} You try it, and ${see[0]}: ${kind === "luck" ? "you were right, but only by luck" : dry ? "you'd have paid £60 for nothing" : "now everybody has wet feet, because you guessed"}.`;
        d = `${H} You test it, and ${see[1]}: ${kind === "luck" ? "you were right, but only by luck" : dry ? "the queue would have been work for nothing" : "with real users, the photos would have piled up"}.`;
      }
      s.log.push({ q, key, kind });
    } else {
      const kind = key === "d" ? "shy" : key === k ? "reason" : "against", why = k === "b" ? [`${NUM[lo]} stayed dry, and ${E} ${q === 1 ? "weighs" : "weigh"} less`, `${C10(lo)} a minute were fine, and ${c} is less work`] : [`with ${NUM[hi]} it went under, and ${E} weigh more`, `at ${C10(hi)} the program fell behind, and ${c} is even more`], again = had(kind); s.load = k === "b" ? lo : hi;   // the try that answers this one, too
      if (kind === "reason") { e = `You know that, and you can say why: ${why[0]}.${again ? "" : " One try answers for more than one number."}`; d = `You know that, and you can say why: ${why[1]}.${again ? "" : " One test answers for more than one number."}`; }
      else if (kind === "shy") { const Z = again ? "" : " \"I don't know\" is honest only where you have no reason."; e = `But you do know it: ${why[0]}.${Z}`; d = `But you do know it: ${why[1]}.${Z}`; }
      else { e = `That goes against your own try: ${why[0]}. ${k === "b" ? "The barrels would cost £60, and you don't need them." : "You had the answer, and didn't look."}`; d = `That goes against your own test: ${why[1]}. ${k === "b" ? "The queue would be more work, and you don't need it." : "You had the answer, and didn't look."}`; }
      s.log.push({ q, key, kind }); s.shown[q] = k;
    }
    s.i++; s.say = null; s.pick = null;
    if (s.i < LAST) { s.q = s.ask[s.i]; s.bub = and(s.q); const j = s.i - 1; return add(null, s, `${e} ${["Lotte goes on", "Next she asks", "She isn't finished", "Her last question"][j]}: "${s.bub.e}"`, `${d} ${["The next question", "Your friend goes on", "And then", "The last question"][j]}: "${s.bub.c}"`); }
    s.q = null; s.bub = { e: "Aha!", c: "I see." }; add(null, s, e, d);
    const g = good(s), a = s.lo, b = s.hi, n = g === LAST ? "All five of your answers were good" : g ? `${Up(NUM[g])} of your five answers ${g === 1 ? "was" : "were"} good` : "None of your five answers was good";
    s.over = true; s.load = a; for (const x of ALL) s.shown[x] = know(s, x); s.say = { e: `Up to ${NUM[a]} for sure.`, c: `Up to ${C10(a)} for sure.` };
    const say = g ? `${n}: with a reason, or an honest "I don't know".` : `${n}: a good one has a reason, or is an honest "I don't know".`;
    add(null, s, `${say} Now you can say: "Up to ${NUM[a]}, bottles are enough. From ${NUM[b]} on, I'd pay for barrels. With ${NUM[a + 1]}, I'd have to try it."`, `${say} Now you can say: "Up to ${C10(a)}, one program is enough. From ${C10(b)} on, I'd take a queue. With ${C10(a + 1)}, I'd have to test it."`);
  }

  PLAY({
    id: "behav.project",
    name: { e: "Why bottles? Why not barrels?", c: "Why one program? Why not a queue?" },
    story: { e: "You've built a raft from empty bottles for a shallow lake. Your little cousin Lotte asks why, and then why again.", c: "Tomorrow is your interview. Today a friend asks about the photo page that you've built for your sports club: why, and why again." },
    second: ["Interview", "speak"],
    task: { e: "See how Lotte's questions find the edge of what you know. Then answer her questions about another raft.", c: "See how the questions find the edge of what you know. Then answer them for another photo page." },
    watch: { e: "Which numbers do you really know, and which would be a guess?", c: "Which numbers do you really know, and which would be a guess?" },
    got: { e: "Bottles or barrels? That depends on a number. A try that goes well answers for every smaller number, one that goes wrong for every bigger one. In between, say that you don't know, and how you'd find out.", c: "One program or a queue? That depends on a number. A test that goes well answers for every smaller number, one that goes wrong for every bigger one. In between, say that you don't know, and how you'd find out." },
    quiz: { q: { e: "You ride to school by bike. \"Why not by bus?\" Which answer shows that you've compared the two?", c: "Your program is written in Python. \"Why not in C++?\" Which answer shows that you've compared the two?" },
      opts: [{ e: "\"The bus is awful, nobody takes it\"", c: "\"C++ is old, nobody likes it\"" }, { e: "\"It's dry, but slower. When it snows, I take it\"", c: "\"Faster, but more work. For huge files, I'd take it\"" }, { e: "\"I've always gone by bike, and so have all my friends\"", c: "\"Everybody uses Python for this, so it can't be wrong\"" }], a: 1,
      why: { e: "It says what's good about the bus, why you still don't take it, and when you would. The other two say nothing about how you decided.", c: "It says what's good about C++, why you still didn't take it, and when you would. The other two say nothing about how you decided." } },
    start: { cap: 6, tried: [8] },
    inputs: [
      { k: "cap", n: { e: "How many of you the raft really carries", c: "How many photos a minute it can really do" }, t: "range", min: 4, max: 9, fmt: (v, code) => code ? C10(v) : String(v) },
      { k: "tried", n: { e: "Besides four, you've already tried it with", c: "Besides 40 a minute, you've already tested" }, t: "many", num: true, opts: ALL.filter(n => n !== OURS).map(n => [n, { e: String(n), c: C10(n) }]) },
    ],
    restart: true,
    tries: [
      { n: { e: "Tried it with four only", c: "Only 40 tested" }, inp: { cap: 6, tried: [] } },
      { n: { e: "It carries four, no more", c: "It can do 40, no more" }, inp: { cap: 4, tried: [8] } },
      { n: { e: "A much bigger raft", c: "A much faster program" }, inp: { cap: 9, tried: [8] } },
    ],
    random(r) { const cap = 4 + Math.floor(r() * 6), p = .1 + r() * .25, T = ALL.filter(n => n !== OURS && r() < p), E = edges(cap, [OURS, ...T]); return { cap, tried: T.length <= 2 && E.lo === cap && E.hi === cap + 1 ? [] : T }; },
    hint: { e: "This changes the raft that you watch. On your turn, Lotte asks about other rafts, and nobody tells you how many they carry.", c: "This changes the page that you watch. On your turn, the questions are about other pages, and nobody tells you how much they can do." },
    run({ cap, tried }, add) {
      const s = { ...fresh(0, cap, [OURS, ...tried], []), done: [] }, log = [], P = (e, c) => ({ e, c }), fill = (a, b) => { for (let n = a; n <= b; n++) s.shown[n] = know(s, n); }, set = (q, bub, say, pick) => Object.assign(s, { q, bub, say, pick }), wet = P("Wet feet!", "It falls behind."), dryS = P("All dry!", "It keeps up."), HOW = P("How do you know?", "How do you know?");
      // asked once, at the first number that nobody has tried
      let asked = false; const honest = q => asked ? null : (asked = true, { q: { e: `Lotte asks: "${and(q).e}" With ${NUM[s.lo]} it was fine, and ${s.hi > BIG ? "you've never tried more" : `with ${NUM[s.hi]} it went under`}. What do you tell her?`, c: `Your friend asks: "${and(q).c}" ${C10(s.lo)} a minute were fine, and ${s.hi > BIG ? "you've never tested more" : `at ${C10(s.hi)} the program fell behind`}. What do you say?` },
        opts: both(["\"That's fine, I'm quite sure of it\"", "\"No, that's certainly too many\"", "\"I don't know. Let's try it\""], ["\"That's fine, I'm quite sure of it\"", "\"No, that's certainly too much\"", "\"I don't know. I'd test it\""]), a: 2, why: { e: "One of the other two answers is right. But you couldn't say why, and Lotte's next question would be: how do you know?", c: "One of the other two answers is right. But you couldn't say why, and in the interview the next question would be: how do you know?" } });
      set(null, P("Why bottles?", "Why one program?"), null, null);
      add(null, s, "Four of you float on a shallow lake, on a raft that you built from empty bottles. Lotte asks: \"Why bottles?\" She wants to know how you decided, not what bottles can do.", "Your page makes each photo smaller as soon as it arrives, with one program. Your friend asks: \"Why one program?\" That's a question about how you decided, not about what your page can do.");
      set(OURS, s.bub, P("It's enough for us.", "It's enough for us."), "b");
      add(null, s, "You say: \"It carries the four of us, and the bottles cost nothing.\" That's a reason, because it names what you needed and what you paid for it.", "You say: \"On match days, 40 photos a minute come in. One program can do that, and there's nothing else to look after.\" That's a reason, because it names what you needed and what you paid for it.",
        { q: { e: "Lotte asks: \"Why bottles?\" Which answer tells her how you decided?", c: "Your friend asks: \"Why one program?\" Which answer shows how you decided?" }, opts: both(["\"They carry the four of us, and cost nothing\"", "\"Bottles are strong, and they float really well\"", "\"Everybody builds rafts from bottles\""], ["\"It does our 40 a minute, with no extra parts\"", "\"It's fast and modern, and it's very easy to use\"", "\"Most photo pages are built like that\""]), a: 0,
          why: { e: "\"They float well\" is just as true for barrels, and what others do says nothing about you. A reason names what you needed and what it cost.", c: "\"Fast and modern\" fits any system, and what others do says nothing about your page. A reason names what you needed and what it cost." } });
      set(OURS, P("Why not barrels?", "Why not a queue?"), P("We don't need them.", "We don't need it."), "x");
      add(null, s, "\"Why not barrels?\" doesn't mean that barrels are better. You say what's good about them, and why you still didn't take them: they carry more, but they cost £60, and for four of you, bottles are enough.", "\"Why not a queue?\" Then photos would stand in line until one of several programs is free. The question doesn't mean that this is better. You say what's good about it, and why you still didn't take it: it can do more, but more parts can break, and for 40 a minute, one program is enough.");
      set(OURS, HOW, P("We've tried it.", "I've tested it."), "b"); s.load = s.lo; log.push([OURS, "b"]); fill(1, s.lo);
      add(null, s, `"How do you know that it carries four?" ${s.lo > OURS ? `You've even tried it with ${NUM[s.lo]}, and everybody stayed dry. So it carries every smaller number` : "You've tried it, and everybody stayed dry. So it carries three, two or one of you"} as well, because they weigh less.`, `"How do you know that it can do 40?" ${s.lo > OURS ? `You've even tested ${C10(s.lo)}, and no photo had to wait. So it can do every smaller number` : "You've tested it, and no photo had to wait. So it can do 30, 20 or 10"} as well, because that's less work.`);
      const ten = s.tests.includes(BIG), h = ten ? BIG : s.hi, H = NUM[h];
      if (h <= BIG) {
        set(BIG, and(BIG), P(`${Up(H)} were too many.`, `${C10(h)} was too much.`), "x"); s.load = h; log.push([BIG, "x"]); fill(s.hi, BIG);
        add(null, s, ten ? "\"And ten?\" You've tried that, and the raft went under. So for ten of you, you'd pay for the barrels." : `"And ten?" You haven't tried ten. But with ${H} the raft went under, and ten weigh even more. So for ten of you, you'd pay for the barrels.`,
          ten ? "\"And 100?\" You've tested that, and the program fell behind. So for 100 photos a minute, you'd take the queue." : `"And 100?" You haven't tested 100. But at ${C10(h)} the program fell behind, and 100 is even more. So for that, you'd take the queue.`,
          ten ? null : { q: { e: "Lotte asks: \"And ten?\" You've never tried it with ten. What do you know about ten?", c: "Your friend asks: \"And 100?\" You've never tested 100. What do you know about 100?" }, opts: both(["Nothing at all, because I've never tried it with ten", `It goes under, because ${H} were too many`, "It's fine, because four were fine"], ["Nothing at all, because I've never tested it with 100", `It falls behind, because ${C10(h)} was too much`, "It's fine, because 40 was fine"]), a: 1,
            why: { e: `Ten weigh more than ${H}. So a try that goes wrong answers for all the numbers above it, too, and a good one for all the numbers below it.`, c: `100 is more work than ${C10(h)}. So a test that goes wrong answers for all the numbers above it, too, and a good one for all the numbers below it.` } });
      } else {
        const Q = honest(BIG); test(s, BIG); set(BIG, and(BIG), wet, "x"); log.push([BIG, "?"]);
        add(null, s, "\"And ten?\" The raft has never gone under, so you don't know where that begins. You try it with ten, and everybody has wet feet. For ten of you, you'd pay for the barrels.", "\"And 100?\" The program has never fallen behind, so you don't know where that begins. You test it with 100, and photos wait longer and longer. For that, you'd take the queue.", Q);
      }
      for (let first = true; s.hi - s.lo > 1; first = false) {
        const a = s.lo, b = s.hi, q = Math.floor((a + b) / 2), E = NUM[q], c = C10(q), Q = honest(q); log.push([q, "?"]); fill(1, BIG);
        if (first) {
          set(q, and(q), P("I don't know. Let's try!", "I don't know. I'd test it."), null); s.load = a;
          add(null, s, `"And ${E}?" ${Up(NUM[a])} were fine, ${NUM[b]} weren't, and ${E} lie in between. This is the edge of what you know. So you say "I don't know", and how you'll find out.`, `"And ${c}?" ${C10(a)} was fine, ${C10(b)} wasn't, and ${c} lies in between. This is the edge of what you know. So you say "I don't know", and how you'd find out.`, Q);
        }
        const dry = test(s, q); set(q, and(q), dry ? dryS : wet, dry ? "b" : "x"); fill(1, BIG);
        if (first) add(null, s, `${Up(E)} of you climb on, and everybody ${dry ? "stays dry" : "has wet feet"}. Now you know it for ${E}, and for every number ${dry ? "below" : "above: you'd pay for the barrels"}.`, `Today there's still time, so you test it: at ${c} photos a minute, ${dry ? "none has to wait" : "they wait longer and longer"}. Now you know it for ${c}, and for every number ${dry ? "below" : "above: you'd take the queue"}.`);
        else add(null, s, `"And ${E}?" That's between ${NUM[a]} and ${NUM[b]}, so you don't know it yet. You try it, and everybody ${dry ? "stays dry" : "has wet feet"}.`, `"And ${c}?" That's between ${C10(a)} and ${C10(b)}, so you don't know it yet. You test it, and ${dry ? "no photo has to wait" : "the photos wait longer and longer"}.`);
      }
      fill(1, BIG); s.load = s.lo; set(null, P("Why bottles?", "Why one program?"), P(`Up to ${NUM[s.lo]}. Then barrels.`, `Up to ${C10(s.lo)}. Then a queue.`), null);
      add(null, s, `Now you know where your answer changes: "Up to ${NUM[s.lo]} of us, bottles are enough. From ${NUM[s.hi]} on, I'd pay for barrels." That answers "Why bottles?" and "Why not barrels?" at the same time.`, `Now you know where your answer changes: "Up to ${C10(s.lo)} a minute, one program is enough. From ${C10(s.hi)} on, I'd take a queue." That answers "Why one program?" and "Why not a queue?" at the same time.`);
      const demo = [log, s.lo, s.hi]; s.done = [demo]; newRaft(s, 1, add); return demo;
    },
    acts: (s, { code } = {}) => s.over ? [{ k: "again", n: { e: "Another raft", c: "Another photo page" }, ic: "reset" }] : [{ k: "b", n: { e: "Bottles are enough", c: "One program is enough" }, ic: "check" }, { k: "x", n: { e: "I'd take barrels", c: "I'd take a queue" }, ic: code ? "list" : "box" }, { k: "d", n: { e: "I don't know. Let's try!", c: "I don't know. I'd test it" }, ic: "help" }],
    act(s, k, add) { if (k === "again") { s.done.push(result(s)); newRaft(s, s.n + 1, add); } else answer(s, k, add); },
    draw(s, { code: C }) {
      const T = (e, c) => C ? c : e, v = x => C ? x.c : x.e, S = [], wet = s.load > s.cap, wide = t => [...t].reduce((n, h) => n + ("ijl:,.!'\" ".includes(h) ? 3.8 : "ftr-?".includes(h) ? 5.6 : "mwMW".includes(h) ? 11.6 : 7.7), 0);
      const text = (key, x, y, t) => S.push({ s: "text", k: key, x, y, v: t }), small = (key, x, y, t) => S.push({ s: "circle", k: key, x, y: y + 9, r: 0, v: t }), pic = (key, name, x, y, r) => S.push({ s: "pic", k: key, pic: name, x, y, r }), box = (x, y, X, Y) => [[x, y], [X, y], [X, Y], [x, Y]], poly = (key, pts, fill, line) => S.push({ s: "poly", k: key, pts, fill, line });
      const bubble = (key, x, y, t, lo, hi) => { const w = wide(t) / 2 + 9, m = Math.min(Math.max(x, lo + w), hi - w); S.push({ s: "poly", k: key, pts: [[m - w + 5, y], [m + w - 5, y], [m + w, y + 5], [m + w, y + 19], [m + w - 5, y + 24], [x + 5, y + 24], [x, y + 31], [x - 5, y + 24], [m - w + 5, y + 24], [m - w, y + 19], [m - w, y + 5]] }); text(key + "t", m, y + 12, t); };
      // the two things you decide between: a bottle or a barrel, one program or several
      const icon = (key, kind, x, y, h) => {
        if (kind === "?") return text(key, x, y, "?"); if (kind === "b") return pic(key, T("bottle", "gear"), x, y, T(h * 1.1, h));
        if (C) return [[0, -.24], [-.27, .22], [.27, .22]].forEach(([a, b], i) => pic(key + i, "gear", x + a * h, y + b * h, h * .56));
        const w = h * .36, z = h * .46; poly(key, [[x - w * .8, y - z], [x + w * .8, y - z], [x + w, y - z * .4], [x + w, y + z * .4], [x + w * .8, y + z], [x - w * .8, y + z], [x - w, y + z * .4], [x - w, y - z * .4]], "#5b8fc7", "#23466e"); for (const i of [-1, 1]) S.push({ s: "line", k: key + "l" + i, a: [x - w, y + i * z * .4], b: [x + w, y + i * z * .4], line: "#23466e" });
      };
      if (C) {
        pic("me", "person", 26, 88, 56); small("you", 26, 128, "You"); text("rate", 106, 56, `${C10(s.load)} a minute`); for (let i = 0; i < (wet ? 8 : 1); i++) pic("ph" + i, "photo", wet ? 72 + i % 4 * 23 : 140, wet ? 77 + (i > 3 ? 23 : 0) : 88, 23);
        text("ln", 106, 128, wet ? "the line grows" : "no photo waits"); pic("prog", "gear", 200, 88, 62); small("pn", 200, 128, "one program"); pic("ask", "woman", 312, 88, 58); small("an", 312, 128, "Your friend");
        if (s.say) bubble("say", 26, 6, v(s.say), 0, 208); if (s.bub) bubble("bub", 312, 6, v(s.bub), 212, 346);
      } else {
        // the raft lies the deeper, the more of you ride on it
        const top = wet ? 118 : 91 + 9 * s.load / s.cap, step = Math.min(30, 192 / s.load), x0 = 126 - step * (s.load - 1) / 2, water = key => poly(key, [[0, 108], [266, 108], [250, 156], [0, 156]], "#7cbce6", "#3b7fb0");
        water("lake"); poly("shore", [[250, 156], [268, 103], [346, 96], [346, 156]], "#ecd9a6", "#b89a55");
        for (let i = 0; i < 6; i++) { const x = 25 + i * 34, y = top + 8; poly("bo" + i, [[x, y], [x + 21, y], [x + 26, y + 3.5], [x + 31, y + 3.5], [x + 31, y + 8.5], [x + 26, y + 8.5], [x + 21, y + 12], [x, y + 12]], "#a6e0bd", "#1f6b48"); }
        poly("deck", box(20, top, 232, top + 8), "#c98a4b", "#7a4b1d"); for (let i = 0; i < s.load; i++) pic("r" + i, ["woman", "man", "person"][i % 3], x0 + i * step, top - 17, 37);
        if (wet) water("over"); pic("ask", "child", 310, 72, 54); text("an", 262, 76, "Lotte");
        if (s.say) bubble("say", x0, wet ? 38 : 20, v(s.say), 0, 206); if (s.bub) bubble("bub", 310, 4, v(s.bub), 210, 346);
      }
      // what each of them costs you
      for (const [k, x, a, b] of [["b", 0, T("Bottles", "One program"), T("cost nothing", "no extra parts")], ["x", 177, T("Barrels", "A queue"), T("cost £60, carry more", "more parts, does more")]]) { S.push({ s: "poly", k: "card" + k, pts: box(x, 166, x + 169, 206), cls: s.pick === k ? "on" : "" }); icon("ci" + k, k, x + 20, 186, 28); text("ca" + k, x + 102, 179, a); small("cb" + k, x + 102, 196, b); }
      small("axis", 173, 219, T("How many of you?", "How many photos a minute?"));
      for (const n of ALL) { const x = (n - 1) * 34.7, t = s.tests.includes(n), k = s.shown[n]; S.push({ s: "poly", k: "n" + n, pts: box(x, 228, x + 32.7, 274), cls: s.q === n ? "on" : t ? n <= s.cap ? "ok" : "bad" : k ? "" : "dim" }); text("t" + n, x + 16.3, 240, T(String(n), C10(n))); if (k) icon("k" + n, k, x + 16.3, 260, 20); if (t) small("y" + n, x + 16.3, 284, T("tried", "tested")); }
      const list = k => ALL.filter(n => s.shown[n] === k).map(n => T(String(n), C10(n))).join(", ") || "none", KIND = { reason: "with a reason", tried: "honest", luck: "right by luck", wrong: "a wrong guess", against: T("against your try", "against your test"), shy: "you did know it" };
      return [{ t: "scene", k: "pic", cap: !s.mine ? T("Your raft, and what you know about it", "Your page, and what you know about it") : s.over ? `Your turn: ${good(s)} of 5 answers were good` : `Your turn: question ${Math.min(s.i + 1, LAST)} of 5`, alt: `${T("On the raft", "Photos a minute")}: ${T(NUM[s.load], C10(s.load))}, ${wet ? T("it goes under", "the program falls behind") : T("everybody stays dry", "no photo waits")}. ${T("Bottles are enough for", "One program is enough for")}: ${list("b")}. ${T("Barrels for", "A queue for")}: ${list("x")}. ${s.bub ? v(s.bub) : ""}`, x: [0, 346], y: [0, 292], h: 306, down: true, mw: 500, shapes: S },
        { t: "table", k: "log", more: true, cap: T("Your answers about this raft", "Your answers about this photo page"), cols: ["Question", "You said", "How good?"], rows: s.log.map((x, i) => ({ k: "a" + i, cells: [v(and(x.q)), x.key === "d" ? "I don't know" : x.key === "b" ? T("bottles", "one program") : T("barrels", "a queue"), KIND[x.kind]] })), empty: "They'll stand here when it's your turn" }];
    },
    goals: [
      { n: { e: "Give five good answers about one raft: with a reason, or an honest \"I don't know\"", c: "Give five good answers about one page: with a reason, or an honest \"I don't know\"" }, ok: x => x.s.mine && x.s.over && good(x.s) === LAST, by: { acts: ["b", "d", "x", "d", "x"] } },
      { n: { e: "Give an answer that's right, and still have nothing to say to \"How do you know?\"", c: "Give an answer that's right, and still have nothing to say to \"How do you know?\"" }, ok: x => x.s.mine && x.s.log.some(a => a.kind === "luck"), by: { acts: ["b", "x"] } },
      { n: { e: "Change it: besides four, try only two numbers, and know the answer for every number from 1 to 10", c: "Change it: besides 40, test only two numbers, and know the answer for every number from 10 to 100" }, ok: x => { const { cap, tried } = x.inp, E = edges(cap, [OURS, ...tried]); return tried.length <= 2 && E.lo === cap && E.hi === cap + 1; }, by: { inp: { cap: 6, tried: [6, 7] } } },
    ],
    think: ["Write one sentence for each decision: what I needed, what I took, what it cost me. <b>If the sentence fits any project, the reason is missing.</b>", "Prepare three things for every \"Why not X?\": what's good about X, why you still didn't take it, and <b>from which number on you would</b>.", "Do the sum before the test. A second for each photo, one after the other, makes 60 a minute at most. An empty, closed 1.5-litre bottle carries almost 1.5 kilos, so 180 of them carry about 260: six people of 40 kilos, and a light deck.", "When you don't know, say so. Then say what you do know on both sides, and how you'd find out what lies between. A guess is fine, too, <b>if you call it a guess</b> and give your reason."],
    life: ["The sign in a lift says how many people it may carry. Somebody has worked that out and tested it, so nobody has to guess.", "\"Does your tent keep the rain out?\" \"In light rain, yes. I've never had it in a storm\" helps your friend more than \"Sure!\"", "A recipe for four isn't always right for twelve: the pan may be too small. Ask somebody who has cooked it for that many."],
    map: [["Your raft of bottles", "One program that does the work right away"], ["Barrels", "The alternative: a queue, with several programs that take work from it"], ["The bottles cost nothing, the barrels cost £60", "The price of each choice: how many parts you have to look after"], ["How many of you ride on it", "The load: how much comes in per minute"], ["It stays dry, or it goes under", "The program keeps up, or it falls behind"], ["You try it out in shallow water", "A load test, before the real users come"], ["Lotte asks why, and why again", "The interviewer keeps asking until the edge of what you know. Let a friend do it first"], ["\"I don't know. Let's try!\"", "\"I don't know, but here's how I'd find out\""]],
    limit: "All loads and prices here are invented, and a real raft for so many people needs far more bottles than the picture shows. It doesn't change from fine to useless at one number: it sinks a little deeper with everybody who climbs on, and a busy program gets slower before it falls behind. And in the interview itself you can't try anything out. There, it's enough to say how you'd do it.",
    pre: `RAFTS = ${JSON.stringify(RAFTS.map(r => [r.cap, r.tried, r.ask]))}
def edges(cap, tried):
    return max([n for n in tried if n <= cap], default=0), min([n for n in tried if n > cap], default=11)

def known(n, lo, hi):
    return "b" if n <= lo else "x" if n >= hi else "?"

def demo(cap, tried):
    (lo, hi), log, todo = edges(cap, tried + [4]), [], [4, 10]
    while todo or hi - lo > 1:
        n = todo.pop(0) if todo else (lo + hi) // 2
        log.append([n, known(n, lo, hi)])
        if log[-1][1] == "?":
            lo, hi = (n, hi) if n <= cap else (lo, n)
    return [log, lo, hi]

def talk(raft, keys):
    cap, tried, ask = raft
    (lo, hi), log = edges(cap, tried), []
    for n, key in zip(ask, keys):
        right, k = "b" if n <= cap else "x", known(n, lo, hi)
        if k == "?":
            log.append([n, "tried" if key == "d" else "luck" if key == right else "wrong"])
            lo, hi = (n, hi) if n <= cap else (lo, n)
        else:
            log.append([n, "shy" if key == "d" else "reason" if key == k else "against"])
    return [log, lo, hi]`,
    py: (inp, acts) => `talks = [[]]
for k in ${JSON.stringify(acts)}:
    if k == "again": talks.append([])
    else: talks[-1].append(k)
RESULT = [demo(${inp.cap}, ${JSON.stringify(inp.tried)})] + [talk(RAFTS[i % len(RAFTS)], t) for i, t in enumerate(talks)]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [...s.done, result(s)]; },
  });
})();
// ==== behav.explain ====
{
// Explaining: a listener can only place what answers a question they have right now. The same true sentences win or lose a quiz, depending on when the answer comes.
(() => {
  const T = (e, c) => ({ e, c }), ROOM = 2, LONG = 3; // room for loose facts; in the interview everything takes three times as long
  // t: seconds. s: what you say. lab: what stays of it. q: the question it answers, ask: the same question, spoken. early: said before the answer. fits: said when its question is open
  const P = {
    eight: { t: 9, s: T("So, there are eight planets, and…", "So, there's HTTPS, firewalls, and…"), lab: T("eight planets", "HTTPS"),
      early: T("Nadia thinks: \"Yes, and which one is the hottest?\" That's all she wants to know now. Your eight planets don't answer it, so they stay loose in her head.", "They think: \"And the passwords?\" That's all they want to know now. HTTPS and firewalls don't answer it, so they stay loose."),
      late: T("Nadia thinks: \"OK. And?\" It's true, but it answers none of her questions. So it stays loose, and it costs you 9 seconds.", "They think: \"OK. And?\" It's true, but it answers none of their questions. So it stays loose, and it costs you 27 seconds.") },
    like: { t: 3, s: T("It works like a thick blanket.", "You wait once, a thief waits every time."), lab: T("like a blanket", "you wait once"), q: T("How?", "And at login?"), ask: T("How can air do that?", "But isn't every login slow, too?"),
      early: T("Nadia thinks: \"What works like a blanket?\" You know what \"it\" is. She hasn't heard of any air yet, so the comparison stays loose.", "They think: \"Wait for what?\" You're thinking of a slow hash, but you haven't said so. That's why the comparison stays loose."),
      late: T("Nadia thinks: \"What works like a blanket?\" She knows the planet, but not yet what keeps it hot. The comparison comes too early, so it stays loose.", "They think: \"Every time what?\" They know what you'd store, but not yet that a thief has to guess. The comparison comes too early, so it stays loose."),
      fits: T("Nadia thinks: \"Now I can picture it!\" A comparison helps as soon as she knows what it's about.", "They think: \"One short wait at login? That's fine.\" A comparison helps as soon as they know what it's about.") },
    not: { t: 4, s: T("The other one is ice cold at night.", "One stolen key would open them all."), lab: T("cold at night", "a stolen key"), q: T("Why not Mercury?", "Why not encrypt?"), ask: T("Why isn't it Mercury?", "Why don't you encrypt them?"),
      early: T("Nadia thinks: \"The other one? Which one?\" You mean Mercury. But she can't know that, because you haven't said which planet you're for.", "They think: \"Which key?\" You mean it as a reason against encryption, but you haven't said what you're for."),
      fits: T("Nadia thinks: \"So being near the Sun isn't enough.\" Mercury was her own idea. Now she knows what's wrong with it, so she stops doubting.", "They think: \"True, a key can be stolen.\" Many people would say \"encrypt them\" here. Now it's clear why you don't.") },
    why: { t: 3, s: T("The thick air there traps the heat.", "A thief can only guess, and slowly."), lab: T("thick air", "slow guessing"), q: T("Why?", "Why hashes?"), ask: T("Why is it so hot there?", "Why hashes?"),
      early: T("Nadia thinks: \"The air where?\" It's your best reason, but only you know which planet you mean.", "They think: \"Why slowly?\" It's your best reason, but only you know what you'd do with the passwords."),
      fits: T("Nadia thinks: \"So the heat can't get out!\" That's just what she wanted to know, so it has a place at once. And it raises the next question: how can air do that?", "They think: \"So a thief can't read them!\" That's just what they wanted to know, so it has a place at once. And it raises the next question: isn't every login slow, too?") },
    top: { t: 2, s: T("The answer is B, Venus.", "I'd store only slow, salted hashes."), lab: T("B: Venus", "slow, salted hashes"), q: T("Which planet?", "How to store them?"), ask: T("Which planet is it?", "So how would you store them?"),
      fits: T("Nadia thinks: \"Venus? I'd have said Mercury!\" Her question is answered, and two new ones open at once: why Venus, and why not Mercury?", "They think: \"A hash, OK.\" Their question is answered, and two new ones open at once: why hashes, and why not encryption?") },
  };
  const ASK = { t: 3, s: T("What else do you want to know?", "Which part should I go deeper on?") };
  // the places in a listener's head: each one is a question, and it only opens when the one above it is answered
  const NEEDS = { top: null, why: "top", not: "top", like: "why" }, SPOTS = Object.keys(NEEDS), TALK = Object.keys(P);
  const open = s => SPOTS.filter(k => !s.known.includes(k) && (!NEEDS[k] || s.known.includes(NEEDS[k])));
  const fresh = n => ({ n, t: 0, known: [], loose: [], gone: [], fell: null, log: [], now: null, wait: false, cut: false, over: false });
  const outOf = s => [s.n, s.t, SPOTS.filter(k => s.known.includes(k)), s.loose, s.gone, s.cut, s.over];
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], labs = (L, v) => and(L.map(k => `"${P[k].lab[v]}"`)), first = t => t.replace(/[a-z]/i, x => x.toUpperCase());
  const once = (s, k, q) => s.q[k] ? null : (s.q[k] = 1, q), pair = (e, c) => e.map((x, i) => T(x, c[i]));

  // what Nadia says on stage, or what the interviewer writes down: only what has a place
  const says = s => { const h = k => s.known.includes(k);
    if (!h("top")) return T("I'll take A, Mercury. It's the closest to the Sun.", `No answer.${s.loose.length ? ` Something about ${labs(s.loose, "c").replace(/"/g, "'")}?` : ""}`);
    return T(`I'll take B, Venus${h("why") ? `: its thick air traps the heat${h("like") ? " like a blanket" : ""}` : ""}.${h("not") ? " Mercury is near the Sun, but ice cold at night." : ""}${h("why") || h("not") ? "" : " A friend told me."}`,
      `Stores slow, salted hashes.${h("why") ? " A thief can only guess." : ""}${h("like") ? " A login waits once, a thief every time." : ""}${h("not") ? " Knows why not to encrypt." : ""}${h("why") || h("not") ? "" : " No reason given."}`); };

  // and what comes back: right or wrong, or the next question
  const back = s => { const top = s.known.includes("top"), o = open(s)[0]; return T(top ? "Correct!" : "Sorry, it's Venus.", s.cut ? "Let's move on to the next question." : o ? P[o].ask.c : "Good. And what is the salt for?"); };

  function verdict(s, add) {
    const h = k => s.known.includes(k), lost = s.gone.filter(k => k !== "eight"), why = h("why") || h("not"); s.over = true; s.now = null; s.fell = null;
    const q = h("top") ? null : once(s, "end", { q: T("All your sentences were true. What does Nadia choose now?", "Everything you said was true, and the interviewer knows the topic. Can they write down that you'd hash the passwords?"), opts: pair(["A: she still believes it's Mercury", "B: all the facts point to Venus", "Nothing: she gives up"], ["No: you never said it", "Yes: all the facts point to it", "Yes: nothing you said was wrong"]), a: 0,
      why: T("The facts could only point to Venus if she knew which planet each of them was about. You knew it. She didn't.", "They can only score what you said. If they fill the gap themselves, it's their answer, not yours.") });
    if (!h("top")) return add(null, s, "None of your sentences answered her question, so she went back to what she had believed before. Every one of them was true, and still she's out.", "They can only write down what you said. In your head there's a good answer, but on the page there's none.", q);
    if (!why) return add(null, s, "Right! But she wasn't sure of it, because she had an answer and no reason. One reason would have been enough.", "There's an answer on the page, but no reason. For them it could be something you once heard, so it isn't worth much yet.");
    if (s.known.length === SPOTS.length) return add(null, s, `Right, and she can even explain it. ${s.wait ? "Not every sentence had a place at once, but in the end all her questions are answered." : "Each of your sentences answered the question she had at that moment, so nothing got lost."}`,
      `Your answer and all your points are on the page. ${s.wait ? "Not every sentence had a place at once, but in the end all their questions are answered." : "Each of your sentences answered what they wanted to know at that moment."}`);
    add(null, s, `Right, and she has a reason for it. ${lost.length ? `${first(labs(lost, "e"))} got lost, because ${lost.length > 1 ? "they" : "it"} came before she could do anything with ${lost.length > 1 ? "them" : "it"}.` : s.cut ? "It did no harm that your microphone was switched off, because she already had the most important part." : "One of her questions is still open, but she had what she needed."}`,
      `There's an answer on the page, and a reason for it. ${lost.length ? `${first(labs(lost, "c"))} got lost, because ${lost.length > 1 ? "they" : "it"} came before the interviewer could do anything with ${lost.length > 1 ? "them" : "it"}.` : s.cut ? "It did no harm that they moved on, because they already had the most important part." : "One question is still open, and they can ask it."}`);
  }
  // you say one sentence. If its question is open, it finds its place; if not, it stays loose
  function speak(s, k, add, sec, asked) {
    const x = P[k], before = s.t, begin = !s.log.length; s.now = k; s.fell = null; s.gone = s.gone.filter(g => g !== k);
    s.t = Math.min(sec, before + x.t); s.log.push({ k, t: s.t - before });
    if (before + x.t > sec) {
      s.cut = true; const h = s.known.includes("top");
      add(null, s, k === "top" ? "Now the answer comes, but your time is up. Nadia hears \"The answer is…\", and then nothing more." : h ? `Your microphone is switched off in the middle of the sentence. ${first(labs([k], "e"))} doesn't reach Nadia any more, but she already has the answer.` : "Your microphone is switched off in the middle of the sentence, and Nadia still doesn't know which planet you mean.",
        k === "top" ? "Now the answer comes, but your time is up. \"Let's move on,\" says the interviewer after your first two words." : h ? `"Let's move on." ${first(labs([k], "c"))} doesn't reach the interviewer any more, but they already have your answer.` : "\"Let's move on,\" says the interviewer, and still doesn't know what you'd do.");
      return verdict(s, add);
    }
    if (!open(s).includes(k)) {
      const t = s.known.includes("top") ? x.late : x.early; s.loose.push(k); s.wait = true; if (s.loose.length > ROOM) { s.fell = s.loose.shift(); s.gone.push(s.fell); }
      const f = s.fell, q = k === "like" && t === x.early ? once(s, "it", { q: T(`You say: "${x.s.e}" What can Nadia do with that?`, `You say: "${x.s.c}" What can the interviewer do with that?`), opts: pair(["Work out that it must be Venus", "Cross out Mercury", "Nothing yet: what is \"it\"?"], ["Write down that you'd hash them", "Cross out encryption", "Nothing yet: wait for what?"]), a: 2, why: T("You know what \"it\" is, so the sentence sounds clear to you. Nadia has only the sentence.", "You know what you'd wait for, so the sentence sounds clear to you. The interviewer has only the sentence.") }) : null;
      const out = v => !f ? "" : s.gone.length > 1 ? ` And ${labs([f], v)} is forgotten: there's no room left.` : ` Only two loose things fit, so ${labs([f], v)} is forgotten.`;
      return add(null, s, t.e + out("e"), t.c + out("c"), q);
    }
    const late = s.loose.length === ROOM && s.loose.every(l => NEEDS[l] === k) && s.gone.length; s.known.push(k); const moved = [];
    for (let m; (m = s.loose.find(l => open(s).includes(l)));) { s.loose = s.loose.filter(l => l !== m); s.known.push(m); moved.push(m); }
    const lost = s.gone.filter(g => g !== "eight"), it = moved.length > 1;
    const q = k !== "top" ? null : late ? once(s, "late", { q: T("Now Nadia hears the answer. Which of your sentences can she use now?", "Now they hear your answer. Which of your sentences can they use now?"), opts: pair(["All of them: now everything is clear", "The two that are still in her head", "None of them: it's too late"], ["All of them: now everything is clear", "The two they still have in mind", "None of them: it's too late"]), a: 1, why: T("The answer shows what the reasons are for. But it can't bring back what she has forgotten.", "The answer shows what your points are for. But it can't bring back what they have forgotten.") })
      : begin ? once(s, "next", { q: T("You say the answer first. What does Nadia want to know next?", "You say the answer first. What does the interviewer want to know next?"), opts: pair(["Nothing: she has what she needs", "Why Venus, and why not Mercury", "How many planets there are"], ["Nothing: the question is answered", "Why hashes, and why not encryption", "What else you know about security"]), a: 1, why: T("She has to say it in front of everybody, so she wants to be sure. An answer raises new questions, and your reasons are the answers to them.", "An answer raises new questions, and your points are the answers to them. That's why they come right after it.") }) : null;
    const tell = v => { const you = asked ? `You say: "${x.s[v]}" ` : "";
      if (!moved.length) return you + x.fits[v];
      const now = `Now ${labs(moved, v)} ${it ? "have" : "has"} a place, because ${v === "e" ? "she knows" : "it's clear"} what ${it ? "they're" : "it's"} for.`;
      return `${you}${k === "top" ? v === "e" ? "Nadia thinks: \"Ah, Venus!\"" : "They think: \"Ah, a hash!\"" : x.fits[v].slice(0, x.fits[v].indexOf("\" ") + 1)} ${now}${k === "top" && lost.length ? ` But ${labs(lost, v)} ${lost.length > 1 ? "are" : "is"} gone, and the answer can't bring ${lost.length > 1 ? "them" : "it"} back.` : ""}`; };
    add(null, s, tell("e"), tell("c"), q);
    if (s.known.length === SPOTS.length) verdict(s, add);
  }
  // the check-in: they name the first question that is still open, and you answer it
  function askBack(s, add, sec) {
    const before = s.t; s.now = "ask"; s.fell = null; s.t = Math.min(sec, before + ASK.t); s.log.push({ k: "ask", t: s.t - before });
    if (before + ASK.t > sec) { s.cut = true; add(null, s, "You ask what else she wants to know, but your microphone is switched off before you've finished.", "You ask where to go deeper, but your time is up before they can say it."); return verdict(s, add); }
    const k = open(s)[0], f = k === "top";
    add(null, s, `You ask what else she wants to know, and she says: "${P[k].ask.e}" ${f ? "It's still her first question, because you haven't answered it yet." : "Now she's waiting for it, so your next sentence is sure to find a place."}`,
      `You ask where to go deeper, and they say: "${P[k].ask.c}" ${f ? "It's still their first question, because you haven't answered it yet." : "Now they're waiting for it, so your next sentence is sure to find a place."}`);
    speak(s, k, add, sec, true);
  }
  const step = (s, k, add, sec) => k === "ask" ? askBack(s, add, sec) : speak(s, k, add, sec);
  const call = ({ say, sec }, add) => { const s = { ...fresh(1), q: {} }; for (const k of say) if (!s.over) step(s, k, add, sec); if (!s.over) verdict(s, add); return s; };

  PLAY({
    id: "behav.explain",
    name: { e: "Every word is true. Does Nadia win?", c: "The answer first: what a listener does with your words" },
    story: ({ sec }) => ({ e: `Nadia is on a quiz show and may ask you: which planet is the hottest? After ${sec} seconds, your microphone is switched off.`, c: `"How would you store our users' passwords?" You know a lot about it. After ${sec * LONG} seconds, the interviewer moves on.` }),
    second: ["Interview", "speak"],
    task: { e: "See what stays in Nadia's head. Then help her yourself, one sentence after the other.", c: "See what reaches the interviewer. Then give the answer yourself, one sentence after the other." },
    press: { e: "Press the sentence you want to say next. Nadia hears it at once.", c: "Press the sentence you want to say next. They hear it at once." },
    watch: { e: "Which of your sentences find a place in Nadia's head, and which ones stay loose?", c: "Which of your sentences find a place, and which ones stay loose?" },
    got(inp) {
      const s = call(inp, () => {}), h = k => s.known.includes(k), i = s.log.findIndex(x => x.k === "top");
      if (!h("top")) return { e: "Nadia had one question: which planet? None of your sentences answered it. They were all true, but they stayed loose. If the answer comes first, your reasons have a place to go.", c: "They had one question: how would you store the passwords? None of your sentences answered it. They were all true, but they stayed loose. If the answer comes first, your points have a place to go." };
      if (!h("why") && !h("not")) return { e: "The answer alone was enough to win, but not to be sure. An answer raises the next questions: why this one, and why not the other? Your reasons belong right after it.", c: "The answer alone is on the page, but nothing that supports it. An answer raises the next questions: why this way, and why not the other? Your points belong right after it." };
      if (i > 0 && s.log.slice(0, i).every(x => x.k === "eight")) return { e: "The eight planets only cost time. Then came the answer. It raised Nadia's next questions, so a reason that came after it had a place at once.", c: "The long start only cost time. Then came the answer. It raised their next questions, so a point that came after it had a place at once." };
      if (i > 0) return { e: "The answer did come, but late. Until then, Nadia had to keep your reasons in her head without knowing what they were for, and there isn't much room for such things.", c: "The answer did come, but late. Until then, they had to keep your points in mind without knowing what they were for, and there isn't much room for such things." };
      return { e: "You said the answer first. It raised Nadia's next questions, so a reason that came after it had a place at once. And whatever happens later, she already has the most important part.", c: "You said the answer first. It raised their next questions, so a point that came after it had a place at once. And whatever happens later, they already have the most important part." };
    },
    quiz: { q: { e: "A friend says: \"I give my reasons first. Then people understand my answer when it comes.\" Is that a good plan?", c: "A colleague says: \"I give my reasons first. Then they understand my answer when it comes.\" Is that a good plan?" },
      opts: ["Yes: people want to hear the reasons before the answer", "No: until then, nobody knows what the reasons are for", "No: reasons only count if somebody asks for them"], a: 1,
      why: { e: "\"Why?\" is a question that people have after they've heard the answer. Before that, they must keep every reason in mind without knowing what it's good for.", c: "\"Why?\" is a question that people have after they've heard the answer. Before that, they must keep every reason in mind without knowing what it's good for." } },
    start: { say: ["eight", "like", "not", "why", "top"], sec: 20 },
    inputs: [{ k: "sec", n: { e: "Your microphone is on for", c: "They move on after" }, t: "range", min: 15, max: 40, step: 5, fmt: (v, code) => (code ? v * LONG : v) + " s" }],
    restart: true,
    tries: [
      { n: { e: "The same, but the answer first", c: "The same, but the answer first" }, inp: { say: ["top", "eight", "like", "not", "why"], sec: 20 } },
      { n: { e: "The answer last, with more time", c: "The answer last, with more time" }, inp: { say: ["eight", "like", "not", "why", "top"], sec: 30 } },
      { n: { e: "Only the answer", c: "Only the answer" }, inp: { say: ["top"], sec: 20 } },
    ],
    random(r) {
      const a = TALK.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      const say = a.slice(0, 3 + Math.floor(r() * 3)); if (!say.includes("top") && r() < .7) say[say.length - 1] = "top"; return { say, sec: [15, 20, 20, 25, 30][Math.floor(r() * 5)] };
    },
    check: ({ say }) => say.length ? "" : "Say at least one sentence.",
    hint: { e: "The slider changes how long you may talk, in the example and when it's your turn.", c: "The slider changes how long you may talk, in the example and when it's your turn." },
    run(inp, add) {
      const { say, sec } = inp, s = { ...fresh(1), q: {} };
      add(null, s, "Nadia would say Mercury, but she isn't sure. In her head there's only one question: which planet? You know that it's Venus, and you start to talk.", "The interviewer has only one question: how would you store the passwords? You know the answer: keep only a hash of each one. That's a fingerprint that can't be turned back into the password. So you start to talk.");
      for (const k of say) if (!s.over) step(s, k, add, sec);
      if (!s.over) verdict(s, add);
      const res = outOf(s); Object.assign(s, fresh(2));
      add(null, s, "Now it's your turn: Nadia asks you again, and you choose what you say. Which question is in her head right now?", "Now it's your turn: the same question again, and you choose what you say. What do they want to know right now?");
      return res;
    },
    acts: s => s.over ? [{ k: "again", n: { e: "Help her once more", c: "Answer it once more" }, ic: "reset" }] : [],
    act(s, k, add, { sec }) {
      if (k === "again") { Object.assign(s, fresh(s.n + 1)); return add(null, s, "Nadia asks you again, and nothing you said before is in her head. Which question is there right now?", "The same question again, and an empty page. What do they want to know right now?"); }
      if (!s.over && (k === "ask" || !s.known.includes(k) && !s.loose.includes(k))) step(s, k, add, sec);
    },
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      const v = x => code ? x.c : x.e, sec = inp.sec, X = { why: 54, not: 169, top: 116, like: 54 }, Y = { top: 20, why: 58, not: 58, like: 96 }, side = 291, W = 98, S = n => (code ? n * LONG : n);
      const round = (x, y, w, h, r) => [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]].flatMap(([a, b, d]) => [0, 30, 60, 90].map(i => [a + r * Math.cos((d + i) * Math.PI / 180), b + r * Math.sin((d + i) * Math.PI / 180)]));
      const box = (k, x, y, w, t, cls, tc) => [{ s: "poly", k: "b" + k, pts: round(x - w / 2, y - 12, w, 24, 7), cls }, { s: "text", k: "t" + k, x, y, v: t, cls: tc || "" }];
      const done = s.over, fine = s.known.includes("top"), wide = k => k === "top" ? 132 : k === "not" ? 120 : 98;
      const edges = SPOTS.filter(k => NEEDS[k] && (s.known.includes(k) || !done && open(s).includes(k))).map(k => ({ s: "line", k: "e" + k, a: [X[NEEDS[k]], Y[NEEDS[k]] + 12], b: [X[k], Y[k] - 12], cls: s.known.includes(k) ? "seen" : "dim" }));
      const places = [...(done && !fine ? box("none", X.top, Y.top, 132, code ? "no answer" : "A: Mercury", "bad") : []), ...(done && !fine ? [] : open(s)).filter(k => !done).flatMap(k => box("q" + k, X[k], Y[k], wide(k), v(P[k].q), "wait"))];
      const inside = s.known.flatMap(k => box(k, X[k], Y[k], wide(k), v(P[k].lab), k === s.now ? "on" : done && k === "top" ? "ok" : "seen"));
      const loose = s.loose.flatMap((k, i) => box(k, side, Y.why + i * 38, W, v(P[k].lab), k === s.now ? "on" : ""));
      const free = [0, 1].filter(i => i >= s.loose.length).map(i => ({ s: "poly", k: "f" + i, pts: round(side - W / 2, Y.why + i * 38 - 12, W, 24, 7), cls: "dim" }));
      const fell = s.fell ? [...box(s.fell, side, 136, W, v(P[s.fell].lab), "dim"), { s: "line", k: "x" + s.fell, a: [side - W / 2 + 6, 136], b: [side + W / 2 - 6, 136], cls: "bad" }, { s: "text", k: "gone", x: side - W / 2 - 34, y: 136, v: "forgotten" }] : [];
      const a = 62, len = 284 / sec; let at = a; const strip = s.log.map((l, i) => { const x = at; at += l.t * len; return { s: "poly", k: "l" + i, pts: [[x, 158], [at, 158], [at, 168], [x, 168]], fill: i === s.log.length - 1 && s.now ? "var(--ac);fill-opacity:1" : "var(--acline);fill-opacity:1", line: "var(--card)" }; });
      const said = k => v(k === "ask" ? ASK.s : P[k].s), half = k => k === "top" ? code ? "I'd store…" : "The answer is…" : said(k).split(" ").slice(0, 4).join(" ").replace(/[,:.…]+$/, "") + "…";
      const fate = l => l.k === "ask" ? "a question back" : s.known.includes(l.k) ? "has a place" : s.loose.includes(l.k) ? "loose" : s.gone.includes(l.k) ? "forgotten" : "not heard";
      const who = code ? "The interviewer" : "Nadia", alt = `${who}: ${SPOTS.filter(k => s.known.includes(k)).map(k => v(P[k].lab)).join(", ") || "no answer yet"}. ${done ? "" : `Open: ${open(s).map(k => v(P[k].q)).join(" ")}. `}Loose: ${s.loose.map(k => v(P[k].lab)).join(", ") || "nothing"}. ${S(s.t)} of ${S(sec)} seconds.`;
      const scene = { t: "scene", k: "head", cap: code ? "What the interviewer has in mind" : "In Nadia's head", alt, x: [0, 346], y: [0, 172], h: 186, down: true, mw: 560, shapes: [
        { s: "poly", k: "cloud", pts: round(0, 0, 346, 116, 16) }, { s: "circle", k: "c1", x: 37, y: 122, r: 4 }, { s: "circle", k: "c2", x: 32, y: 130, r: 2.5 }, { s: "line", k: "wall", a: [235, 10], b: [235, 106], cls: "dim" },
        { s: "text", k: "loose", x: side, y: 20, v: "loose" }, ...free, ...edges, ...places, ...fell, ...loose, ...inside,
        { s: "pic", k: "who", pic: code ? "boss" : "woman", x: 26, y: 153, r: 38 }, { s: "poly", k: "strip", pts: [[a, 158], [346, 158], [346, 168], [a, 168]] }, ...strip,
        { s: "text", k: "time", x: a + (s.cut ? 45 : 49), y: 146, v: s.cut ? code ? "\"Let's move on\"" : "microphone off" : `${S(s.t)} of ${S(sec)} seconds` }] };
      const list = TALK.concat("ask").filter(k => k === "ask" || !s.known.includes(k) && !s.loose.includes(k));
      return [
        scene,
        done ? { t: "chat", k: "out", items: [{ k: "end" + s.n, who: code ? "The interviewer's notes" : "Nadia", pic: code ? "notebook" : "woman", v: v(says(s)), cls: fine ? "ok" : "bad" }, { k: "back" + s.n, who: code ? "Interviewer" : "Quizmaster", pic: "boss", v: v(back(s)) }] }
          : s.n === 1 ? { t: "chat", k: "say", items: s.now ? [{ k: "s" + s.log.length, me: true, who: "You", v: s.cut ? half(s.now) : said(s.now), cls: "on" }] : [{ k: "hi", who: code ? "Interviewer" : "Nadia", pic: code ? "boss" : "woman", v: code ? "How would you store our users' passwords?" : "Which planet is the hottest: A, Mercury, or B, Venus?" }] }
          : { t: "lines", k: "list", prose: true, can: "Press the sentence you want to say next", items: list.map(k => ({ k, v: said(k), sub: `${S(k === "ask" ? ASK.t : P[k].t)} s`, tap: k, lbl: `Say: ${said(k)}` })) },
        { t: "lines", k: "log", more: true, prose: true, cap: "What became of your sentences", items: s.log.map((l, i) => ({ k: "g" + i, v: said(l.k), sub: s.cut && i === s.log.length - 1 ? "not heard" : fate(l), cls: s.cut && i === s.log.length - 1 || fate(l) === "forgotten" ? "bad" : fate(l) === "has a place" ? "ok" : "" })), empty: "nothing said yet" },
      ];
    },
    goals: [
      { n: { e: "Answer all of Nadia's questions before your microphone is switched off", c: "Answer everything they want to know before they move on" }, ok: x => x.s.n > 1 && x.s.known.length === 4, by: { acts: ["top", "why", "like", "not"] } },
      { n: { e: "Get cut off in the middle of a sentence, with the answer and both reasons already in Nadia's head", c: "Get cut off in the middle of a sentence, with your answer and both reasons already in place" }, ok: x => x.s.n > 1 && x.s.cut && ["top", "why", "not"].every(k => x.s.known.includes(k)), by: { acts: ["top", "why", "not", "eight", "like"] } },
      { n: { e: "Say only the answer yourself, and let Nadia ask you for both reasons", c: "Say only the answer yourself, and let them ask you for both reasons" }, ok: x => { const own = x.s.log.filter((l, i, L) => l.k !== "ask" && !(i && L[i - 1].k === "ask")).map(l => l.k); return x.s.n > 1 && own.join() === "top" && x.s.known.includes("why") && x.s.known.includes("not"); }, by: { acts: ["top", "ask", "ask"] } },
    ],
    think: ["Before you speak, ask: <b>which question does my listener have right now?</b> Answer that one. Your answer raises the next question.", "Listen for small words like \"it\", \"there\" and \"the other one\". You know what they mean. Can your listener know it?", "Will it take longer than half a minute? Then say after the answer how many points are coming. That's the signpost: it opens a place for each of them.", "You don't have to say everything. Ask what they want to know: a sentence that somebody has asked for always has a place."],
    life: ["In an emergency call, you say first where you are. If the line breaks after that, help can still come. And you don't hang up before they do, because they may have questions.", "A news report begins with what happened, and the details follow. You can stop reading anywhere, and you still know the most important thing.", "In experiments, people listened to a text that was hard to follow. They remembered more of it when they were told the topic first than when they were told it afterwards. The words were the same, only the order was different."],
    map: [["Nadia's question: which planet?", "The interviewer's question, the only thing they're waiting for"], ["\"The answer is B, Venus\"", "The headline"], ["Why? Why not Mercury?", "The questions that a headline raises: your points answer them"], ["\"Like a thick blanket\"", "An example or a comparison: it needs the point it belongs to"], ["Loose, and then forgotten", "Facts before the headline: true, but nobody knows what they're for"], ["\"What else do you want to know?\"", "The check-in"], ["Your microphone is switched off", "\"Let's move on\""]],
    limit: "Nobody can look into a head like this. The room for two loose things and all the seconds are invented, and a clever listener can work out more than Nadia does. In the interview view, each line stands for a longer piece of talking.",
    pre: `SEC = ${JSON.stringify(Object.fromEntries(TALK.map(k => [k, P[k].t]).concat([["ask", ASK.t]])))}
NEEDS = {"top": None, "why": "top", "not": "top", "like": "why"}

class Listener:
    def __init__(self, n, limit):
        self.n, self.limit, self.t = n, limit, 0
        self.known, self.loose, self.gone = [], [], []
        self.cut = self.over = False
    def open(self):
        return [k for k, need in NEEDS.items() if k not in self.known and (need is None or need in self.known)]
    def hear(self, k):
        self.gone = [g for g in self.gone if g != k]
        self.t += SEC[k]
        if self.t > self.limit:
            self.t, self.cut, self.over = self.limit, True, True
        elif k not in self.open():
            self.loose.append(k)
            if len(self.loose) > ${ROOM}: self.gone.append(self.loose.pop(0))
        else:
            self.known.append(k)
            while fit := [x for x in self.loose if x in self.open()]:
                self.loose.remove(fit[0]); self.known.append(fit[0])
            self.over = len(self.known) == len(NEEDS)
    def ask(self):
        self.t += SEC["ask"]
        if self.t > self.limit:
            self.t, self.cut, self.over = self.limit, True, True
        else:
            self.hear(self.open()[0])
    def all(self):
        return [self.n, self.t, [k for k in NEEDS if k in self.known], self.loose, self.gone, self.cut, self.over]

def show(say, sec, acts):
    first = Listener(1, sec)
    for k in say:
        if not first.over: first.ask() if k == "ask" else first.hear(k)
    first.over = True
    now = Listener(2, sec)
    for a in acts:
        if a == "again": now = Listener(now.n + 1, sec)
        elif now.over or a in now.known or a in now.loose: continue
        elif a == "ask": now.ask()
        else: now.hear(a)
    return [first.all(), now.all()]`,
    py: ({ say, sec }, acts) => `show(${JSON.stringify(say)}, ${sec}, ${JSON.stringify(acts)})`,
    out: R => [R.result, outOf(R.steps[R.steps.length - 1].s)],
  });
})();
}
// ==== behav.tellme ====
{
// An introduction is a choice for one listener: every sentence is judged by what they need and what they know about you so far, and the last one becomes their first question.
(() => {
  const T = (e, c) => ({ e, c }), FLOORS = 6, HOLD = 2, SEC = 15; // time for six sentences; after two in a row that don't help, nobody listens; in the interview a sentence takes about 15 seconds
  // the listeners: what they need decides which sentences help
  const WHO = {
    parrot: { N: "Petra", S: "She", s: "she", o: "her", p: "her", pic: "oldwoman", other: "boxes", it: "her parrot",
      note: T("Petra's note: \"Who'll look after my parrot in July? He bites, and he's awake at six.\"", "The job ad: \"We sell tickets. Keep our site running when everybody comes at once.\""),
      want: T("somebody for her parrot", "somebody who keeps their site running"), can: T("look after a parrot", "keep a site running") },
    boxes: { N: "Oskar", S: "He", s: "he", o: "him", p: "his", pic: "man", other: "parrot", it: "his boxes",
      note: T("Oskar's note: \"Who'll help me move house on Saturday? I've got 60 boxes of books.\"", "The job ad: \"We make learning games. Build screens that children understand.\""),
      want: T("somebody for his boxes", "somebody who builds screens for children"), can: T("carry boxes", "build screens for children") },
  };
  // is: today, before, next, a story without its end, or nothing of these. yes and no: [what the listener thinks, why]
  const SAY = {
    born: { is: "before", fits: [], lab: T("by the sea", "my degree"), s: T("I was born in a small town by the sea.", "I finished my degree in 2012."),
      no: { parrot: [T("By the sea. How nice. And?", "That's in your CV. And today?"), T("Many people begin like this. But it doesn't tell Petra whether you can look after a parrot.", "Many people begin like this. But it's in your CV already, and it doesn't tell them whether you can keep a site running.")],
        boxes: [T("By the sea. How nice. And?", "That's in your CV. And today?"), T("Many people begin like this. But it doesn't tell Oskar whether you can carry boxes.", "Many people begin like this. But it's in your CV already, and it doesn't tell them whether children understand your screens.")] } },
    afraid: { is: "before", fits: ["parrot"], lab: T("afraid of birds", "once a cook"), s: T("When I was five, I was afraid of birds.", "For five years, I was a cook."),
      no: { parrot: [T("Afraid of birds? Then why my parrot?", "A cook? Is this the right CV?"), T("Today you feed nine geese, but Petra doesn't know that yet. So this speaks against you.", "Today you run a toy shop site, but they don't know that yet. So this speaks against you.")],
        boxes: [T("There are no birds in my boxes.", "A cook? And our screens?"), T("It's honest. But it has nothing to do with his boxes.", "It's part of your life. But it has nothing to do with screens for children.")] },
      yes: { parrot: [T("And now geese? You don't give up!", "A full kitchen? Then you stay calm."), T("Petra knows about your geese already. So this speaks for you: you were afraid, and today you aren't any more.", "That's your past. They know about the toy shop already, so it speaks for you: in a full kitchen, you learn to stay calm.")] } },
    bag: { is: "before", fits: ["boxes"], lab: T("a heavy bag", "once a teacher"), s: T("At ten, I couldn't lift my school bag.", "I also taught at a primary school."),
      no: { parrot: [T("Poor you. And my parrot?", "A teacher? And our site?"), T("It's part of your life. But it has nothing to do with her parrot.", "It's part of your life. But it has nothing to do with keeping a site running.")],
        boxes: [T("My boxes are heavier than that.", "A teacher? Is this the right CV?"), T("Today you row, and you've even won a medal. But Oskar doesn't know that yet, so this speaks against you.", "Today you build an app for children, but they don't know that yet. So this speaks against you.")] },
      yes: { boxes: [T("And now a medal? You don't give up!", "Then you know what children need."), T("Oskar knows about your medal already. So this speaks for you: you were weak, and today you aren't any more.", "That's your past. They know about the app already, so it speaks for you: you've seen how children learn.")] } },
    goose: { is: "story", fits: ["parrot"], lab: T("the goose story", "the 300 bears"), s: T("A goose once locked me in. Long story.", "Once we sold 300 bears we didn't have."), about: T("the goose", "the 300 bears"), talk: T("a goose", "toy bears"),
      yes: [T("Locked in? By a goose?", "300 bears? How did that happen?")] },
    sofa: { is: "story", fits: ["boxes"], lab: T("the sofa story", "the 40 dragons"), s: T("I once took a sofa to the wrong flat.", "A child of five once bought 40 dragons."), about: T("the sofa", "the 40 dragons"), talk: T("a sofa", "toy dragons"),
      yes: [T("The wrong flat? What happened?", "40 dragons? How did that happen?")] },
    medal: { is: "today", fits: ["boxes"], lab: T("rowing medal", "4,000 children"), s: T("I row. Last year, I won a medal.", "I build an app that 4,000 children use."),
      no: { parrot: [T("A medal, well done! And my parrot?", "A nice number. And our site?"), T("It's your biggest success. But it doesn't tell Petra whether you can look after a parrot.", "It's your biggest success. But they don't need an app for children. They need a site that keeps running.")] },
      yes: { boxes: [T("You row? Then you've got strong arms!", "For children? That's what we do!"), T("Now Oskar knows who's standing there, and it fits his note: if you can row, you can carry boxes.", "That's your present, with a number, and it fits the ad. Now they know who they're talking to.")] } },
    geese: { is: "today", fits: ["parrot"], lab: T("nine geese", "900 orders a day"), s: T("Every day at six, I feed nine geese.", "I run a toy shop site: 900 orders a day."),
      no: { boxes: [T("Geese? And who carries my books?", "Good. But do children understand it?"), T("It's about today, and it even has a number. But nobody has to feed his boxes.", "It's about today, and it even has a number. But this ad asks for something else: screens for children.")] },
      yes: { parrot: [T("Geese bite, too! And you're up at six!", "That's just our kind of problem!"), T("Now Petra knows who's standing there, and it fits her note: you're up at six anyway, and you know birds that bite.", "That's your present, with a number, and it fits the ad. Now they know who they're talking to.")] } },
    love: { is: "", fits: [], lab: T("love animals", "love learning"), s: T("I love animals.", "I love learning new things."),
      no: { parrot: [T("That's what they all say.", "That's what they all say."), T("It sounds right for a parrot. But everybody who wants to do it says that, so it tells Petra nothing about you.", "It sounds good. But it fits everybody and every job, so it tells them nothing about you.")],
        boxes: [T("My books aren't animals.", "That's what they all say."), T("It's nice, but it has nothing to do with his boxes.", "It sounds good. But it fits everybody and every job, so it tells them nothing about you.")] } },
    next: { is: "next", fits: ["parrot", "boxes"], lab: T("a job at a zoo", "what's next"),
      s: { parrot: T("Next year, I want to work at a zoo.", "Next: the same, but for your big days."), boxes: T("Next year, I want to work at a zoo.", "Next: the same, but for your games.") },
      no: { parrot: [T("At a zoo? Selling ice cream?", "The same? The same as what?"), T("It's a nice plan. But Petra doesn't know yet that you feed geese every day, so to her it's only a dream.", "It's good that you've read the ad. But they don't know yet what you do today, so \"the same\" tells them nothing.")],
        boxes: [T("At a zoo? And my boxes?", "The same? The same as what?"), T("It's a nice plan. But Oskar doesn't know yet how strong you are, so to him it has nothing to do with boxes.", "It's good that you've read the ad. But they don't know yet what you do today, so \"the same\" tells them nothing.")] },
      yes: { parrot: [T("First geese, then a zoo. I see!", "Our big days! You've read the ad."), T("Now Petra can see why you'd do this: after the geese, her parrot is your next step on the way to the zoo. So it's good for both of you.", "That's your future. It follows from what you do today, so they can see why you've applied here.")],
        boxes: [T("A zoo? There's a lot to carry there!", "Our games! You've looked at them."), T("Now Oskar can see why you'd do this: there's a lot to carry at a zoo, so his boxes are good training. It's good for both of you.", "That's your future. It follows from what you do today, so they can see why you've applied here.")] } },
  };
  const ALL = Object.keys(SAY), fits = (k, note) => SAY[k].fits.includes(note), per = (x, note) => x.e ? x : x[note], said = (k, note) => per(SAY[k].s, note), lab = (k, note) => per(SAY[k].lab, note);
  const fresh = (n, note) => ({ n, note, said: [], left: HOLD, known: false, over: false, asks: null });
  const outOf = s => [s.n, s.note, s.said.map(x => x.k), s.said.map(x => (x.h < 0 ? null : x.h > 0)), s.known, s.asks];
  const once = (s, k, q) => s.q[k] ? null : (s.q[k] = 1, q), pair = (e, c) => e.map((x, i) => T(x, c[i])), last = s => s.said[s.said.length - 1];
  const MIND = ["Four …", "Three …", "Two …", "One …", "Here we are."], DRIFT = ["Did I lock my bike?", "What's for lunch today?", "I must answer that mail.", "What shall I ask next?", "Nearly time."];

  // what the listener thinks about the last sentence
  const thought = s => { const { k, h } = last(s), x = SAY[k], i = s.said.length - 2; return h < 0 ? T(MIND[i], DRIFT[i]) : x.is === "story" ? x.yes[0] : (h ? x.yes : x.no)[s.note][0]; };
  // and what they say when you stop talking
  const reply = s => s.asks === "none" ? T("Bye!", "Thank you. Let's move on.") : s.asks === "own" ? T("And do you like it here so far?", "There's a gap here in 2021. Why?") : SAY[s.asks].yes[0];

  function question(s, k) {
    const { note } = s, w = WHO[note], heard = s.left > 0, x = SAY[k], q = v => `"${said(k, note)[v]}"`;
    if (heard && x.is === "before" && fits(k, note)) {
      const was = k === "afraid", ask = T(`You say: ${q("e")} Does that speak for you or against you?`, `You say: ${q("c")} Does that speak for you or against you?`);
      return s.known ? once(s, "for", { q: ask, opts: pair([`For you: ${w.s} knows about the ${was ? "geese" : "medal"} already`, `Against you: ${w.s} needs ${was ? "somebody for a parrot" : "strong arms"}`, "Neither: it's a long time ago"], [`For you: they know about the ${was ? "toy shop" : "app"} already`, `Against you: they don't need a ${was ? "cook" : "teacher"}`, "Neither: it's a long time ago"]), a: 0,
        why: T(`After the ${was ? "geese" : "medal"}, it's the story of somebody who didn't give up. Before ${was ? "them" : "it"}, it would only have been a ${was ? "fear" : "weakness"}.`, `After the ${was ? "toy shop" : "app"}, it shows how you got here. Before it, they would only have heard: a ${was ? "cook" : "teacher"}.`) })
        : once(s, "against", { q: ask, opts: pair(["For you: it shows that you're honest", `Against you: ${w.s} needs ${was ? "somebody for a parrot" : "strong arms"}`, "Neither: it's a long time ago"], ["For you: it shows that you can work hard", `Against you: they don't need a ${was ? "cook" : "teacher"}`, "Neither: it's a long time ago"]), a: 1,
          why: T(`All ${w.N} hears is that you were ${was ? "afraid of birds" : "weak"}. ${w.S} can't know what has become of it, because you haven't said that yet.`, `All they hear is: a ${was ? "cook" : "teacher"}. They can't know what has become of you since then, because you haven't said that yet.`) });
    }
    if (!heard && x.is === "today" && fits(k, note)) return once(s, "late", { q: T(`Now you say the sentence that fits ${w.p} note: ${q("e")} What does it change?`, `Now you say the sentence that fits the job ad: ${q("c")} What does it change?`), opts: pair([`Everything: that's just what ${w.s} needs`, `${w.S} forgets what you said before`, `Nothing: ${w.s} isn't listening any more`], ["Everything: that's just what they need", "They forget what you said before", "Nothing: they aren't listening any more"]), a: 2,
      why: T("A good sentence only helps if somebody hears it. That's why your best one belongs at the beginning.", "A good sentence only helps if somebody hears it. That's why your best one belongs at the beginning.") });
    if (heard && k === "medal" && note === "parrot") return once(s, "best", { q: T("The medal is the best thing you've ever done. Is it also the best thing to tell Petra?", "The app is the best thing you've ever made. Is it also the best thing to tell them?"), opts: pair(["Yes: a success always makes a good impression", "No: she needs something else", "Only if she likes rowing"], ["Yes: a big number always makes a good impression", "No: this job needs something else", "Only if they have children"]), a: 1,
      why: T("She isn't asking what you're proud of. She's asking herself whether her parrot will be all right with you.", "They aren't asking what you're proud of. They're asking themselves whether their site will be all right with you.") });
    if (heard && k === "geese" && note === "boxes") return once(s, "tailor", { q: T("Somebody with a parrot would be happy about your geese. And Oskar?", "For a site with many orders, the toy shop would be just right. And here?"), opts: pair(["He's happy, too: it's a good sentence", "It would help if you had more geese", "It doesn't help him: he needs strong arms"], ["It helps here, too: it's a good number", "It would help if the number was bigger", "Not here: they need screens for children"]), a: 2,
      why: T("No sentence is good for everybody. What helps depends on what the listener needs.", "No highlight is good for every job. What helps depends on what the ad asks for.") });
    if (heard && k === "love" && note === "parrot") return once(s, "all", { q: T("You say: \"I love animals.\" What does Petra learn about you?", "You say: \"I love learning new things.\" What do they learn about you?"), opts: pair(["Nothing: everybody says that", "That you'd be kind to her parrot", "That you know a lot about birds"], ["Nothing: everybody says that", "That you learn fast", "That you know a lot already"]), a: 0,
      why: T("Nobody says: \"I don't like animals, but I'd take your parrot.\" So the sentence doesn't make you any different from the others.", "Nobody says: \"I don't like learning.\" So the sentence doesn't make you any different from the others.") });
    return null;
  }

  // you say one sentence, the lift goes down one floor, and the listener reacts
  function speak(s, k, add) {
    const { note } = s, w = WHO[note], x = SAY[k], prev = last(s), ask = question(s, k), hook = x.is === "story", mine = fits(k, note);
    const h = s.left === 0 ? -1 : hook || mine && (x.is === "today" || s.known) ? 1 : 0;
    if (h > 0 && x.is === "today") s.known = true;
    if (h >= 0) s.left = h ? HOLD : s.left - 1;
    s.said.push({ k, h });
    if (h < 0) {
      if (mine && x.is === "today") add(null, s, `That's the sentence ${w.N} needed. But ${w.s}'s counting floors and isn't listening any more, so it changes nothing.`, "That's the sentence they needed. But they're thinking of something else, so it changes nothing.", ask);
      else if (prev.h >= 0) add(null, s, `You don't notice it, because you're already thinking of your next sentence. ${w.N} hears nothing of this one.`, "You don't notice it, because you're already thinking of your next sentence. They hear nothing of this one.", ask);
      else add(null, s, `${w.S} doesn't hear this one, either. ${w.S}'s only waiting for the door to open.`, "They don't hear this one, either. They're only waiting for you to finish.", ask);
    } else {
      const cut = prev && prev.h > 0 && SAY[prev.k].is === "story" ? SAY[prev.k].about : null, more = s.said.length < FLOORS;
      const late = k === "born" && prev && !h ? T("It's true, but it doesn't tell {N} whether you can {e}.", "It's true, but it's in your CV already, and it doesn't tell them whether you can {c}.") : null;
      const why = late ? T(late.e.replace("{N}", w.N).replace("{e}", w.can.e), late.c.replace("{c}", w.can.c)) : hook ? T(`You tell only the beginning. The end is missing, so ${w.N} wants to hear it${more ? `. If you stop talking now, ${w.s}'ll ask` : ""}.`, `That's a hook: the beginning of a story, without its end. They want to hear it${more ? ". If you stop talking now, they'll ask" : ""}.`) : (h ? x.yes : x.no)[note][1];
      const then = h ? T("", "") : s.left ? T(` One more like that, and ${w.s} stops listening.`, " One more like that, and they stop listening.") : T(` It's the second one in a row that doesn't help ${w.o}, so ${w.s} starts to read the numbers above the door.`, " It's the second one in a row that doesn't help them, so they start to think of something else.");
      add(null, s, `${cut ? `${w.S} wanted to ask about ${cut.e}, but you went on talking. ` : ""}${why.e}${then.e}`, `${cut ? `They wanted to ask about ${cut.c}, but you went on talking. ` : ""}${why.c}${then.c}`, ask);
    }
    if (s.said.length === FLOORS) stop(s, add);
  }

  // you stop talking (or the lift has arrived): what does the listener ask?
  function stop(s, add) {
    const { note } = s, w = WHO[note], { k } = last(s), x = SAY[k], hook = s.left > 0 && x.is === "story"; s.over = true;
    s.asks = !s.left ? "none" : hook ? k : "own";
    const ask = hook ? once(s, "hook", { q: T(`You stop talking. What does ${w.N} ask about?`, "You stop talking. What do they ask about?"), opts: pair(["What you do today", `${x.about.e[0].toUpperCase() + x.about.e.slice(1)}`, `Nothing: ${w.s} has heard enough`], ["What you do today", `${x.about.c[0].toUpperCase() + x.about.c.slice(1)}`, "Nothing: they've heard enough"]), a: 1,
      why: T(`It's the last thing ${w.s} has heard, and the end is missing. Things like that make people curious.`, "It's the last thing they've heard, and the end is missing. Things like that make people curious.") }) : null;
    if (!s.left) { const late = s.said.some(y => y.h < 0 && fits(y.k, note) && SAY[y.k].is === "today");
      return add(null, s, late ? `The door opens, and ${w.N} gets out. Everything you said was true, and the sentence ${w.s} needed was there. It only came too late.` : `The door opens, and ${w.N} gets out. Everything you said was true. But two sentences in a row didn't help ${w.o}, and after that ${w.s} heard nothing more.`,
        late ? "No question about you. Everything you said was true, and the sentence they needed was there. It only came too late." : "No question about you. Everything you said was true. But two sentences in a row didn't help them, and after that they heard nothing more."); }
    if (!hook) return add(null, s, s.known ? `${w.N} knows what you do today. But you haven't left anything open, so ${w.s} has to think of a question. This one leads away from ${w.it}.` : `${w.N} has listened. But ${w.s} still doesn't know whether you can ${w.can.e}, so ${w.s} asks something polite.`,
      s.known ? "They know what you do today. But you haven't left anything open, so they look for a question in your CV. That's not the topic you wanted." : `They've listened. But they still don't know whether you can ${w.can.c}, so they look for a question in your CV.`);
    const good = fits(k, note);
    add(null, s, `${w.S} asks how the story ends. You've chosen ${w.p} question${!good ? `, but now you'll talk about ${x.talk.e}, and ${w.s} needs ${w.want.e}` : s.known ? ", and nobody can answer it better than you" : `. But ${w.s} doesn't know yet what you do today, so the story has to tell ${w.o} that, too`}.`,
      `They ask how the story ends. You've chosen their first question${!good ? `, but now you'll talk about ${x.talk.c}, and they need ${w.want.c}` : s.known ? ", and you could prepare the answer at home" : ". But they don't know yet what you do today, so the story has to tell them that, too"}.`, ask);
  }
  const ride = (s, list, add) => { for (const k of list) if (!s.over) speak(s, k, add); if (!s.over) stop(s, add); return s; };
  const call = ({ note, say }) => ride({ ...fresh(1, note), q: {} }, say, () => {});

  PLAY({
    id: "behav.tellme",
    name: T("Six floors in a lift. What makes them curious?", "90 seconds about you. What do they ask next?"),
    story: ({ note }) => note === "parrot" ? T("You've just moved in, and you've offered to look after Petra's parrot. In the lift she asks: \"And who are you?\"", "\"Tell me about yourself.\" You have about 90 seconds. They need somebody who keeps their ticket site running.")
      : T("You've just moved in, and you've offered to carry boxes for Oskar. In the lift he asks: \"And who are you?\"", "\"Tell me about yourself.\" You have about 90 seconds. They need somebody who builds screens for children."),
    second: ["Interview", "speak"],
    task: T("See how your neighbour reacts to each sentence. Then choose yourself what you say, and what they'll ask.", "See how the interviewer reacts to each sentence. Then choose yourself what you say, and what they'll ask."),
    press: T("Press what you want to say next. It takes one floor, and your neighbour reacts at once.", "Press what you want to say next. It takes about 15 seconds, and they react at once."),
    watch: T("Which sentences help your neighbour? And what's the last thing they hear?", "Which sentences help the interviewer? And what's the last thing they hear?"),
    got(inp) {
      const s = call(inp), w = WHO[inp.note], good = fits(last(s).k, inp.note), late = s.said.some(y => y.h < 0 && fits(y.k, inp.note) && SAY[y.k].is === "today"), early = s.said.some(y => y.h === 0 && fits(y.k, inp.note));
      if (s.asks === "none") return late ? T(`Every sentence was true, and the one ${w.N} needed was there. But ${w.s} had stopped listening before it came. If you begin with what you do today, ${w.s} knows who you are, and your past and your plans make sense, too.`, "Every sentence was true, and the one they needed was there. But they had stopped listening before it came. If you begin with the present, they know who you are, and your past and your plans make sense, too.")
        : early ? T(`Every sentence was true. But two in a row didn't help ${w.N}, and after that ${w.s} heard nothing more. If you begin with what you do today, ${w.s} knows who you are, and more of your sentences make sense.`, "Every sentence was true. But two in a row didn't help them, and after that they heard nothing more. If you begin with the present, they know who you are, and more of your sentences make sense.")
        : T(`Every sentence was true. But two in a row didn't help ${w.N}, and after that ${w.s} heard nothing more. What helps depends on ${w.p} note, so leave out the rest, even if it's true.`, "Every sentence was true. But two in a row didn't help them, and after that they heard nothing more. What helps depends on the job, so leave out the rest, even if it's true.");
      if (s.asks === "own") return T(`${w.N} listened to you. But nothing in your last sentence made ${w.o} curious, so ${w.s} had to look for a question ${w.o}self. End with a story that isn't finished, and ${w.s}'ll probably ask how it ends.`, "They listened to you. But nothing in your last sentence made them curious, so they had to look for a question themselves. End with a hook, and they'll probably ask about that.");
      if (!good) return T(`The last thing ${w.N} heard became ${w.p} question, whether it helps you or not. So choose a story that has to do with ${w.p} note.`, "The last thing they heard became their question, whether it helps you or not. So choose a hook that has to do with this job.");
      return s.known ? T(`${w.N} knew what you do today, so ${w.s} knew who was talking. And the last thing ${w.s} heard became ${w.p} question. You knew it before ${w.s} did.`, "They knew what you do today, so they knew who was talking. And the last thing they heard became their first question. You knew it before they did.")
        : T(`The last thing ${w.N} heard became ${w.p} question. But ${w.s} still doesn't know what you do today. If you say that first, the story has something to stand on.`, "The last thing they heard became their first question. But they still don't know what you do today. If you say that first, the hook has something to hang on.");
    },
    quiz: { q: T("You've offered to water another neighbour's plants in August, and now they ask who you are. How do you begin?", "The same week, you have an interview for a very different job. What do you change?"),
      opts: pair(["With your biggest success, because it impresses people", "With a plant you look after today, because it fits the job", "With the place where you grew up, because it comes first"], ["Nothing: a good introduction fits everywhere", "The facts you choose, but not the order", "The order, but not the facts"]), a: 1,
      why: T("Nobody can use everything about you. They want to know whether you can help them. So begin with something you do today, and choose it for this job.", "Present, past, future works for every job. But which highlight and which hook you take depends on what this job needs.") },
    start: { note: "parrot", say: ["born", "afraid", "medal", "geese", "next"] },
    inputs: [{ k: "note", n: T("Who's in the lift with you?", "What does the job need?"), t: "pick", opts: [["parrot", T("Petra: a parrot in July", "A site that keeps running")], ["boxes", T("Oskar: 60 boxes", "Screens for children")]] }],
    restart: true,
    tries: [
      { n: T("Begin with today", "Begin with the present"), inp: { note: "parrot", say: ["geese", "afraid", "next", "goose"] } },
      { n: T("Your biggest success first", "Your biggest success first"), inp: { note: "parrot", say: ["medal", "love", "geese", "next"] } },
      { n: T("The same words for Oskar", "The same words, another job"), inp: { note: "boxes", say: ["geese", "afraid", "next", "goose"] } },
      { n: T("End with the wrong story", "End with the wrong hook"), inp: { note: "parrot", say: ["geese", "next", "sofa"] } },
    ],
    random(r) {
      const note = r() < .6 ? "parrot" : "boxes", a = ALL.filter(k => SAY[k].is !== "story"); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      const say = a.slice(0, 2 + Math.floor(r() * 3)), now = ALL.find(k => SAY[k].is === "today" && fits(k, note)); if (r() < .6) { const i = say.indexOf(now); if (i >= 0) say.splice(i, 1); say.unshift(now); }
      if (r() < .6) say.push(r() < .65 ? ALL.find(k => SAY[k].is === "story" && fits(k, note)) : ALL.find(k => SAY[k].is === "story" && !fits(k, note))); return { note, say: say.slice(0, FLOORS) };
    },
    check: ({ say }) => say.length ? "" : "Say at least one sentence.",
    hint: T("Another listener needs something else. Your nine sentences stay the same.", "Another job needs something else. Your nine facts stay the same."),
    run(inp, add) {
      const { note, say } = inp, w = WHO[note], s = { ...fresh(1, note), q: {} };
      add(null, s, note === "parrot" ? "You've read Petra's note next to the front door, and you've left her a message: you'd like to do it. Now you meet her in the lift. She knows what you'd like to do, but not who you are." : "You've read Oskar's note next to the front door, and you've left him a message: you'd like to help. Now you meet him in the lift. He knows what you'd like to do, but not who you are.",
        "You've applied for this job, so they know what you'd like to do. But they don't know yet who you are. The interview begins with the question that often comes first.");
      add(null, s, "Below are nine things you could say, and all of them are true. But there are only six floors, and a sentence takes one floor. So you have to choose. What you leave out, nobody will miss.", "Below are nine things from your life, and all of them are true. But you have about 90 seconds, and each one takes about 15. So you have to choose. What you leave out isn't lost: they can still ask.");
      ride(s, say, add);
      const res = outOf(s), q = s.q; Object.assign(s, fresh(2, note), { q });
      add(null, s, `Now it's your turn: the same lift, and the same nine things. ${w.N} asks you again. What should ${w.s} hear first?`, "Now it's your turn: the same question, and the same nine facts. What should they hear first?");
      return res;
    },
    acts: (s, { code }) => s.over ? [{ k: "again", n: T("Ride once more", "Once more"), ic: "reset" }, { k: "other", n: T(`Ride with ${WHO[WHO[s.note].other].N}`, "The other company"), ic: "speak" }] : s.said.length ? [{ k: "talk", n: T("Stop talking", "Stop talking"), ic: "check" }] : [],
    act(s, k, add) {
      if (k === "again" || k === "other") {
        if (!s.over) return; const note = k === "other" ? WHO[s.note].other : s.note, w = WHO[note]; Object.assign(s, fresh(s.n + 1, note));
        return k === "again" ? add(null, s, `The same lift again, and ${w.N} doesn't know anything about you. What should ${w.s} hear first?`, "The same question again, and they don't know anything about you. What should they hear first?")
          : add(null, s, `This time you've offered to help ${w.N}, and ${w.s} asks who you are. You still have the same nine things. But ${w.p} note says something else.`, "Another company, and the same question. You still have the same nine facts. But the job ad says something else.");
      }
      if (s.over) return; if (k === "talk") { if (s.said.length) stop(s, add); return; }
      if (SAY[k] && !s.said.some(x => x.k === k)) speak(s, k, add);
    },
    tap: k => ({ act: k }),
    draw(s, { code }) {
      const v = x => code ? x.c : x.e, { note } = s, w = WHO[note], n = s.said.length, top = 60, dy = 26, lvl = s.asks === "none" && !code ? FLOORS : n, X = 184, RW = 268, Yr = i => top + dy * i + 13;
      const round = (x, y, w, h, r) => [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]].flatMap(([a, b, d]) => [0, 30, 60, 90].map(i => [a + r * Math.cos((d + i) * Math.PI / 180), b + r * Math.sin((d + i) * Math.PI / 180)]));
      const talks = !n || s.over, line = !n ? T("So you'd like to help. And who are you?", "Tell me about yourself.") : s.over ? reply(s) : thought(s), gone = n && s.left === 0, hook = s.over && SAY[s.asks];
      const mark = (i, { k, h }) => { const y = Yr(i); return h < 0 ? [{ s: "line", k: "m" + i, a: [302, y], b: [311, y] }] : h && SAY[k].is === "story" ? [{ s: "text", k: "m" + i, x: 307, y, v: "?", cls: "on" }] : h ? [{ s: "poly", k: "m" + i, open: true, pts: [[301, y], [305, y + 4], [312, y - 5]], cls: "ok" }] : [{ s: "line", k: "m" + i, a: [302, y - 4], b: [311, y + 4], cls: "bad" }, { s: "line", k: "n" + i, a: [311, y - 4], b: [302, y + 4], cls: "bad" }]; };
      const rows = Array.from({ length: FLOORS }, (_, i) => { const x = s.said[i]; return { s: "poly", k: "r" + i, pts: round(X - RW / 2, Yr(i) - 11, RW, 22, 6), cls: !x ? "dim" : x.h > 0 && SAY[x.k].is === "story" ? "on" : x.h > 0 ? "ok" : x.h === 0 ? "bad" : "wait" }; });
      const place = k => s.said.findIndex(x => x.k === k), cx = i => 51 + (i % 3) * 108, cy = i => 247 + Math.floor(i / 3) * 34, play = s.n > 1 && !s.over;
      const cards = ALL.flatMap((k, i) => { const p = place(k), used = p >= 0, t = used ? v(said(k, note)) : v(lab(k, note));
        return [{ s: "poly", k: "c" + k, pts: round(cx(i) - 51, cy(i) - 15, 102, 30, 8), cls: used ? "dim" : "", ...(play && !used ? { tap: k, lbl: `Say: ${v(said(k, note))}` } : {}) }, { s: "text", k: "t" + k, x: used ? X - 9 : cx(i), y: used ? Yr(p) : cy(i), v: t }]; });
      const levels = Array.from({ length: FLOORS + 1 }, (_, i) => ({ s: "text", k: "f" + i, x: 9, y: top + dy * i, v: code ? String(i * SEC) : String(FLOORS - i), cls: i === lvl ? "on" : "dim" }));
      const alt = `${code ? "The interviewer" : w.N}: "${v(line)}" ${s.said.map(x => `${v(said(x.k, note))} ${x.h > 0 && SAY[x.k].is === "story" ? "makes them curious" : x.h > 0 ? "helps" : x.h === 0 ? "doesn't help" : "isn't heard"}.`).join(" ")} ${code ? `${n * SEC} seconds are over.` : `The lift is at ${FLOORS - lvl ? "floor " + (FLOORS - lvl) : "the bottom"}.`}`;
      return [
        { t: "scene", k: "lift", cap: v(w.note), alt, can: "Press what you want to say next", x: [0, 318], y: [0, 331], h: 345, down: true, mw: 560, shapes: [
          { s: "pic", k: "who" + (code ? "" : note), pic: code ? "boss" : w.pic, x: 22, y: 22, r: 40 },
          { s: "poly", k: "say", pts: round(56, 4, 262, 33, 12), cls: hook ? "on" : gone && !s.over ? "wait" : "" }, ...(talks ? [{ s: "poly", k: "tail", pts: [[56, 14], [46, 20], [56, 26]], cls: hook ? "on" : "" }] : [{ s: "circle", k: "d1", x: 51, y: 26, r: 3 }, { s: "circle", k: "d2", x: 45, y: 31, r: 2 }]),
          { s: "text", k: "line", x: 187, y: 20.5, v: talks ? `"${v(line)}"` : v(line) },
          { s: "line", k: "shaft", a: [31, top], b: [31, top + dy * FLOORS], cls: "dim" }, ...levels, ...rows, ...s.said.flatMap((x, i) => mark(i, x)),
          { s: "pic", k: "cab", pic: code ? "clock" : "lift", x: 31, y: top + dy * lvl, r: 28 }, ...cards] },
        { t: "vars", k: "in", more: true, cap: code ? "In the interviewer's head" : `In ${w.N}'s head`, items: [["knows what you do today", s.known ? "yes" : "no", s.known ? "ok" : ""], ["still listening", s.left === HOLD ? "yes" : s.left ? "one more chance" : "no", s.left ? "" : "bad"]] },
      ];
    },
    goals: [
      { n: T("Only two floors: let Petra know what you do today, and make her ask about the goose", "The ticket site, in 30 seconds: say what you do today, and make them ask about the 300 bears"), ok: x => x.s.n > 1 && x.s.note === "parrot" && x.s.asks === "goose" && x.s.known && x.s.said.length === 2, by: { acts: ["geese", "goose", "talk"] } },
      { n: T("Ride with Oskar: say three sentences that help him, and then make him ask about the sofa", "The company with the learning games: three sentences that help, and then the question about the dragons"), ok: x => x.s.n > 1 && x.s.asks === "sofa" && x.s.known && x.s.said.length >= 4 && x.s.said.every(y => y.h > 0 && fits(y.k, x.s.note)), by: { acts: ["geese", "talk", "other", "medal", "bag", "next", "sofa", "talk"] } },
      { n: T("Make your neighbour stop listening with two sentences that would have helped a little later", "Make them stop listening with two sentences that would have helped a little later"), ok: x => x.s.n > 1 && x.s.left === 0 && x.s.said.every(y => fits(y.k, x.s.note)), by: { acts: ["afraid", "next"] } },
    ],
    think: ["Before you speak, ask: <b>what does this person need?</b> If a sentence doesn't help with that, leave it out, even if it's true.", "Begin with today. If they know what you do now, your past explains how you got there. If they don't, it's only a riddle.", "End with a story you like to tell, but leave out its end. Then you can guess the first question, and practise the answer.", "If they look away, don't talk faster. Stop, and ask what they'd like to hear more about."],
    life: ["A trailer shows who the film is about, and it often stops at the most exciting moment. That's why you want to see the rest.", "You look for a room in a shared flat. Everybody writes that they're friendly and tidy. \"I cook for everybody on Sundays\" is a sentence that people remember.", "At a party, \"And what do you do?\" is the same question. One sentence about today and one small story are enough, and the other person knows what to ask."],
    map: [["Petra's note, and your offer to help", "The job ad, and your application"], ["Six floors, one sentence on each", "60 to 90 seconds"], ["Nine things you could say", "Your CV: much more than you have time for"], ["Nine geese, every day at six", "The present: what you do now, with a highlight that fits the job"], ["Afraid of birds, and then the geese", "The past: how you got here"], ["\"Next year, I want to work at a zoo.\"", "The future: why this role is your next step"], ["\"A goose once locked me in.\"", "The hook: they'll want to ask about it"], ["What helps Petra doesn't help Oskar", "Tailoring: the same order, but other facts"]],
    limit: "Nobody stops listening after exactly two sentences, and a good one can bring a listener back. This rule and the 15 seconds are invented. And a hook is only an offer: they may ask about something else, so know the rest of your story well, too.",
    pre: `IS = ${JSON.stringify(Object.fromEntries(ALL.map(k => [k, SAY[k].is])))}
FITS = ${JSON.stringify(Object.fromEntries(ALL.map(k => [k, SAY[k].fits])))}

class Ride:
    def __init__(self, n, note):
        self.n, self.note, self.said, self.helps, self.asks = n, note, [], [], None
    def gone(self):
        return any(a is False and b is False for a, b in zip(self.helps, self.helps[1:]))
    def known(self):
        return any(h and IS[k] == "today" for k, h in zip(self.said, self.helps))
    def say(self, k):
        fits = self.note in FITS[k]
        if self.gone(): h = None
        elif IS[k] == "story": h = True
        elif IS[k] == "today": h = fits
        else: h = fits and self.known()
        self.said.append(k); self.helps.append(h)
        if len(self.said) == ${FLOORS}: self.stop()
    def stop(self):
        k = self.said[-1]
        self.asks = "none" if self.gone() else k if IS[k] == "story" else "own"
    def out(self):
        return [self.n, self.note, self.said, self.helps, self.known(), self.asks]

def play(note, say, acts):
    r = Ride(1, note)
    for k in say:
        if r.asks is None: r.say(k)
    if r.asks is None: r.stop()
    first, r = r.out(), Ride(2, note)
    for a in acts:
        if a == "again": r = Ride(r.n + 1, r.note)
        elif a == "other": r = Ride(r.n + 1, "boxes" if r.note == "parrot" else "parrot")
        elif a == "talk": r.stop()
        else: r.say(a)
    return [first, r.out()]`,
    py: ({ note, say }, acts) => `play(${JSON.stringify(note)}, ${JSON.stringify(say)}, ${JSON.stringify(acts || [])})`,
    out: R => [R.result, outOf(R.steps[R.steps.length - 1].s)],
  });
})();
}
// ==== behav.whyus ====
{
// "Why us?": a sentence that fits everybody crosses out nobody. Only something about them, something about you and what joins the two leave one pair and a reason.
(() => {
  const T = (e, c) => ({ e, c }), N = 6, ALL = [0, 1, 2, 3, 4, 5], ME = 2, IT = 2; // rows: who could say it, columns: who it could be said to; you and Priya (or the company) are number 2
  // to: whom the sentence would fit. by: who could say it
  const SAY = {
    nice: { to: ALL, by: ALL, s: T("You're so nice.", "You're a great company.") },
    hands: { to: ALL, by: [2], s: T("I make shadow birds.", "I wrote a reminder app.") },
    bird: { to: [2], by: ALL, s: T("You whistle like a bird.", "1 in 8 patients forgets.") },
    win: { to: ALL, by: ALL, s: T("I'd love to win.", "I can learn a lot here.") },
    link: { to: ALL, by: ALL, s: T("They need a voice.", "It's the same problem.") },
    stage: { to: ALL, by: [0, 1, 2, 3], s: T("I've been on stage.", "I know Python and SQL.") },
    music: { to: [0, 1, 2], by: ALL, s: T("You're good at music.", "I like online booking.") },
    coat: { to: [2], by: ALL, s: T("Your coat is so yellow.", "You began in a mill.") },
  };
  const KEYS = Object.keys(SAY), WORDS = { 1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six" };
  const TOP = [["Jonah", "music", "flights", "plane"], ["Marta", "music", "hotels", "hotel"], ["Priya", "bird", "doctors", "doctor"], ["Sasha", "ball", "bank", "bank"], ["Alma", "dice", "games", "game"], ["Tuva", "runner", "news", "paper"]], SIDE = ["Ayo", "Elif", "you", "Mika", "Maja", "Joris"];
  const fresh = n => ({ n, said: [], to: ALL, by: ALL, hist: [N * N], linked: false, over: false }), left = s => s.to.length * s.by.length, has = (s, k) => s.said.includes(k), joined = s => ["bird", "hands", "link"].every(k => has(s, k)), last = s => s.said[s.said.length - 1];
  const outOf = s => [s.n, s.said, s.hist, s.to, s.by, s.linked, s.over];
  const once = (s, k, q) => s.q[k] ? null : (s.q[k] = 1, q), pair = (e, c) => e.map((x, i) => T(x, c[i]));
  const kind = s => s.linked ? "yes" : s.to.length > 1 ? s.by.length > 1 ? "both" : "why" : s.by.length > 1 ? "fan" : "side";

  // what the listener thinks after a sentence; b: the state before it
  function thought(s) {
    const k = last(s), b = s.said.slice(0, -1), bird = b.includes("bird"), hands = b.includes("hands");
    if (s.linked) return T("So that's why it has to be us two!", "So that's why you want to join us!");
    if (k === "nice") return !bird ? T("Thanks. But why me?", "Thanks. But why us?") : !hands ? T("Thanks. But why you?", "Thanks. But why you?") : T("Thanks. And what would we do together?", "Thanks. And what would you do here?");
    if (k === "win") return T("Who wouldn't?", "You can learn a lot anywhere.");
    if (k === "music") return bird ? T("Yes, you've said that.", "Yes, that's what we do.") : T("So are Jonah and Marta.", "So a hotel would do, too?");
    if (k === "stage") return !hands ? T("So has Ayo.", "So do most of the others.") : !bird ? T("Fine. But why me?", "Fine. But why us?") : T("Fine. And what would we do there?", "Fine. And what would you do here?");
    if (k === "bird") return s.by.length > 1 ? T("That's me! But why you?", "You've read our blog! But why you?") : T("That's me! And your birds?", "That's our blog! And your app?");
    if (k === "hands") return s.to.length > 1 ? T("Oh, nice! But why me?", "Good work! But why us?") : bird ? T("Your birds, my whistling. And?", "Your app, our blog. And?") : T("Birds? And my coat?", "An app? And our old mill?");
    if (k === "coat") return T("And what has that got to do with it?", "True. And what follows from it?");
    return hands ? T("And why my voice?", "The same as what?") : T("Who needs a voice?", "The same as what?");
  }
  const REPLY = { yes: T("Yes! When do we practise?", "Which reminder worked best?"), both: T("Ask Marta. It fits her, too.", "You could tell a hotel the same."), fan: T("Ayo could say that, too. Why you?", "Others could say that, too. Why you?"), why: T("That would work with Marta, too.", "You could do that for a hotel, too."), side: T("And what would we do together?", "And how does that fit together?") };

  function question(s, k) {
    const c = s.to.length, r = s.by.length, all = c * r === N * N;
    if (k === "nice" && all) return once(s, "nice", { q: T("You say: \"You're so nice.\" How many dots disappear?", "You say: \"You're a great company.\" How many dots disappear?"), opts: pair(["All except one: you and Priya", "About half of them", "None"], ["All except one: you and this company", "About half of them", "None"]), a: 2,
      why: T("Put in another name: \"Marta, you're so nice.\" It still fits. And Ayo could say it just as well as you.", "Say it to the airline: \"You're a great company.\" It still fits. And the other candidates could say it just as well as you.") });
    if (k === "bird" && c > 1 && r > 1) return once(s, "bird", { q: T("You say: \"You whistle like a bird.\" Only Priya can do that. How many dots are left?", "You've read it on their blog: \"1 in 8 patients forgets.\" Only they have written that. How many dots are left?"), opts: pair(["1: only the big one, you and Priya", `${r}: Priya, and everybody who could say it`, `${c * r / 2}: half of the dots`], ["1: only the big one, you and this company", `${r}: this company, and everybody who could say it`, `${c * r / 2}: half of the dots`]), a: 1,
      why: T("The sentence shows who's meant, but not who's speaking. Everybody at school knows how well she whistles.", "The sentence shows which company is meant, but not who's speaking. Everybody can read their blog.") });
    if (k === "coat" && c > 1) return once(s, "coat", { q: T("You say: \"Your coat is so yellow.\" That's true for nobody else here. Does it bring you closer to a yes?", "You say: \"You began in a mill.\" That's true for no other company here. Does it bring you closer to a yes?"), opts: pair(["Yes: it shows that you mean only her", "No: it has nothing to do with the evening", "No: a sentence like that is too short"], ["Yes: it shows how much you've read", "No: it has nothing to do with the job", "No: a sentence like that is too short"]), a: 1,
      why: T("It's only about her, but it isn't a reason. A reason has to do with what the two of you would do on stage.", "It's only about them, but it isn't a reason. A reason has to do with what you would do there.") });
    if (k === "link" && has(s, "bird") && has(s, "hands")) return once(s, "link", { q: T("Only one dot is left already. Does Priya still need the sentence: \"They need a voice\"?", "Only one dot is left already. Do they still need the sentence: \"It's the same problem\"?"), opts: pair(["Yes: she doesn't know yet what you'd do together", "No: with one dot left, everything has been said", "Yes: every extra sentence helps"], ["Yes: they don't know yet what joins the two", "No: with one dot left, everything has been said", "Yes: every extra sentence helps"]), a: 0,
      why: T("One dot only means that it fits nobody else. What the two of you could do together, you have to say yourself.", "One dot only means that it fits nobody else. What your app has to do with their patients, you have to say yourself.") });
    return null;
  }
  function endQuestion(s) {
    const w = WORDS[s.said.length], t = kind(s);
    if (t === "both") return once(s, "end", { q: T(`The bell rings. You've said ${w} true sentences. What does Priya think?`, `Time's up. You've said ${w} true sentences. What do they think?`), opts: pair(["No: you could say all of it to Marta", "Nearly: two or three more of them, and it's a yes", "Yes: that was a lot of good reasons"], ["No: you could say all of it to a hotel", "Nearly: two or three more of them, and it's a yes", "Yes: that was a lot of good reasons"]), a: 0,
      why: T("More of them wouldn't help. Every one of your sentences leaves Marta in, so all of them together leave her in, too.", "More of them wouldn't help. Every one of your sentences leaves the hotel in, so all of them together leave it in, too.") });
    if (t === "fan") return once(s, "end", { q: T("The bell rings. Now Priya knows that you mean her. What does she think?", "Time's up. Now they know that you mean them. What do they think?"), opts: pair(["Yes: you know me so well", "I want to hear more about myself", "Others could say that, too. Why you?"], ["Yes: you know us so well", "We want to hear more about ourselves", "Others could say that, too. Why you?"]), a: 2,
      why: T("She has heard something about herself, but nothing that only you could bring. That's how a fan talks, not a partner.", "They've heard something about themselves, but nothing that only you could bring. That's how a customer talks, not a colleague.") });
    if (t === "side") return once(s, "end", { q: T("The bell rings, and only one dot is left: you and Priya. Does she say yes?", "Time's up, and only one dot is left: you and this company. Is that a yes?"), opts: pair(["Yes: it fits nobody else", "No: she wants to hear something nice first", "No: she doesn't see how it fits together"], ["Yes: it fits nobody else", "No: they want to hear something nice first", "No: they don't see how it fits together"]), a: 2,
      why: T("Now she knows something about you and something about herself. But nobody has told her what comes out of the two.", "Now they know something about you and something about themselves. But nobody has told them what joins the two.") });
    return null;
  }

  // you say one sentence, and every pair that it doesn't fit disappears
  function speak(s, k, add, max) {
    const x = SAY[k], ask = question(s, k), c0 = s.to.length, r0 = s.by.length, bird = has(s, "bird"), hands = has(s, "hands"); s.said = s.said.concat(k);
    s.to = s.to.filter(i => x.to.includes(i)); s.by = s.by.filter(i => x.by.includes(i)); s.hist = s.hist.concat(left(s)); s.linked = joined(s);
    const c = s.to.length, r = s.by.length, W = WORDS; let t;
    if (k === "nice") t = T("It's friendly, and she's pleased. But all six could say it, and they could say it to all six. So no dot disappears.", "It's polite, and it may even be true. But every candidate could say it to every company. So no dot disappears.");
    else if (k === "win") t = T("That's what you'd get out of it. But everybody who's looking would love to win, and with any partner. So no dot disappears.", "That's what you'd get out of it. But every candidate could say that to every company. So no dot disappears.");
    else if (k === "music") t = c < c0 ? T("Now it's about something she's good at. But Jonah plays the trumpet and Marta sings, so it fits them, too. Only three columns disappear.", "Now it's about what they do. But people book flights and hotels online, too, so it fits those companies as well. Only three columns disappear.") : T("It's true, but you've said something about her already that fits nobody else. So no more dots disappear.", "It's true, but you've said something about them already that fits nobody else. So no more dots disappear.");
    else if (k === "stage") t = r < r0 ? T("Now it's about you. But Ayo, Elif and Mika have been on stage, too. So only the rows of Maja and Joris disappear.", "Now it's about you. But Ayo, Elif and Mika know that, too. So only the rows of Maja and Joris disappear.") : T("It's true, but you've said something about yourself already that fits nobody else. So no more dots disappear.", "It's true, but you've said something about yourself already that fits nobody else. So no more dots disappear.");
    else if (k === "bird" && s.linked) t = T(`${c < c0 ? "Nobody else whistles like that, so only one dot is left: you and Priya. And" : "At the top, only Priya was left already. But"} now she understands who needs a voice: your birds are silent, and she can whistle for them.`,
      `${c < c0 ? "One in eight patients forgets to come, their blog says. Only one dot is left. And" : "At the top, only this company was left already. But"} now they see what you meant by "the same problem": people forget, at the doctor's as well as at your salon.`);
    else if (k === "bird") t = c === c0 ? T("At the top, only Priya was left already. But her whistling has something to do with the evening, and her coat hasn't.", "At the top, only this company was left already. But the patients who forget have something to do with the job, and the mill hasn't.")
      : r > 1 ? T(`Nobody else whistles like that, so all other columns disappear. But ${W[r]} people could say it. Now she knows why you ask her, but not why it should be you.`, `One in eight patients forgets to come. Only their blog says so, and all other columns disappear. But ${W[r]} candidates could have read it. Now they know why it's them, but not why it's you.`)
        : T("Nobody else whistles like that, so only one dot is left: you and Priya. But she still wonders what her whistling has to do with your birds.", "One in eight patients forgets to come, their blog says. Only one dot is left now. But they still wonder what that has to do with your app.");
    else if (k === "hands" && s.linked) t = T("Nobody else makes birds with their hands, so only one dot is left: you and Priya. And now she understands who needs a voice: your birds are silent, and she can whistle for them.",
      "People forgot their appointments at your hair salon, so you wrote an app that reminds them. Only one dot is left. And now they see what you meant by \"the same problem\".");
    else if (k === "hands") t = c > 1 ? T(`Nobody else makes birds with their hands, so all other rows disappear. But you could say it to ${W[c]} people. Now she knows why it's you, but not why it should be her.`, `People forgot their appointments at your hair salon, so you wrote an app that reminds them. That's only you. But you could tell ${W[c]} companies about it: why this one?`)
      : bird ? T("Nobody else makes birds with their hands, so only one dot is left: you and Priya. But she still wonders what your birds have to do with her whistling.", "People forgot their appointments at your hair salon, so you wrote an app that reminds them. Only one dot is left. But they still wonder what that has to do with their blog.")
        : T("Nobody else makes birds with their hands, so only one dot is left: you and Priya. But what do your birds have to do with her coat?", "People forgot their appointments at your hair salon, so you wrote an app that reminds them. Only one dot is left. But what does that have to do with the old mill?");
    else if (k === "coat") t = c < c0 ? T("It's true for nobody else, so all other columns disappear. But it has nothing to do with the evening. It only shows that you've looked at her.", "It's true for no other company, so all other columns disappear. But it has nothing to do with the job. It only shows that you've read their website.") : T("At the top, only Priya was left already. And her coat has nothing to do with the evening.", "At the top, only this company was left already. And the mill has nothing to do with the job.");
    else t = s.linked ? T("The dots stay as they are. But now the two belong together: your birds are silent, and she can give them a voice. Neither of you could do that alone.", "The dots stay as they are. But now the two belong together: people forget, at the doctor's as well as at your salon. And you've done something about it.")
      : hands ? T("So your birds need a voice. But why hers? You haven't said yet how well she can whistle, so no dot disappears.", "They know about your app. But you haven't named their problem yet, so \"the same\" tells them nothing. No dot disappears.")
        : bird ? T("Who needs a voice? You haven't said yet what you can do with your hands, so she can't know who you mean. No dot disappears.", "They know their own problem. But you haven't named yours yet, so \"the same\" tells them nothing. No dot disappears.")
          : T("Who needs a voice, and why hers? This sentence joins two things, and she hasn't heard of either yet. So no dot disappears.", "The same as what? This sentence joins two things, and they haven't heard of either yet. So no dot disappears.");
    add(null, s, t.e, t.c, ask);
    if (s.linked || s.said.length >= max) stop(s, add);
  }

  // the bell rings, or the listener has heard enough
  function stop(s, add) {
    const ask = endQuestion(s), t = kind(s), p = left(s), c = WORDS[s.to.length], r = WORDS[s.by.length]; s.over = true;
    const X = { yes: ["Priya says yes. You could have said that to nobody else here, and nobody else here could have said it to her.", "They want to hear more. You could have said that to no other company here, and nobody else here could have said it to them."],
      both: [`The bell rings, and your words still fit ${p} pairs. All of it was true. But Priya can't see why it should be her, or why it should be you.`, `Time's up, and your answer still fits ${p} pairs. All of it was true. But they can't see why it should be them, or why it should be you.`],
      fan: [`The bell rings. Priya knows that you mean her. But ${r} people could have said all this, and she hasn't heard what only you would bring.`, `Time's up. They know that you mean them. But ${r} candidates could have said all this, and they haven't heard what only you would bring.`],
      why: [`The bell rings. Priya knows what you can do. But you could have said all this to ${c} people, and she hasn't heard why you're asking her.`, `Time's up. They know what you can do. But you could have said all this to ${c} companies, and they haven't heard why you've come to them.`],
      side: ["The bell rings. Only one dot is left, but Priya doesn't see what you two would do together. Two facts side by side aren't a reason yet.", "Time's up. Only one dot is left, but they don't see how the two fit together. Two facts side by side aren't a reason yet."] }[t];
    add(null, s, X[0], X[1], ask);
  }
  const talk = (s, say, add, max) => { for (const k of say) if (!s.over) speak(s, k, add, max); if (!s.over) stop(s, add); return s; };
  const call = ({ say, max }) => talk({ ...fresh(1), q: {} }, say, () => {}, max);

  PLAY({
    id: "behav.whyus",
    name: T("Nice words! Would you say them to everybody?", "Nice words! Would you say them to every company?"),
    story: ({ max }) => T(`At the talent evening, only pairs may go on stage. You ask Priya, and she says: "Why me?" After ${WORDS[max]} sentences, the bell rings.`, `A company makes an app for booking doctor's appointments. They ask: "Why us?" You have time for ${WORDS[max]} sentences.`),
    second: ["Interview", "speak"],
    task: T("See which dots your words take away. Then find words that fit only Priya and you.", "See which dots your words take away. Then find words that fit only this company and you."),
    press: T("Press the sentence you want to say next. All pairs that it doesn't fit disappear.", "Press the sentence you want to say next. All pairs that it doesn't fit disappear."),
    watch: T("How many dots does each sentence take away? The nice ones may surprise you.", "How many dots does each sentence take away? The polite ones may surprise you."),
    got: inp => ({
      yes: T("One sentence was only about Priya, one was only about you, and one said what comes out of the two. So nobody else here could have said it, and you could have said it to nobody else here.", "One sentence was only about them, one was only about you, and one joined the two. So nobody else here could have said it, and you could have said it to no other company."),
      both: T("All of it was true. But every single sentence would have fitted Ayo and Marta, too. That's why Priya couldn't see why it should be the two of you.", "All of it was true. But every single sentence would have fitted another candidate and a hotel, too. That's why they couldn't see why it should be you and them."),
      fan: T("Priya heard something that's only true for her. But others could have said it, too. She still didn't know what you would bring.", "They heard something that's only true for them. But others could have said it, too. They still didn't know what you would bring."),
      why: T("Priya heard something that's only true for you. But you could have said it to others, too. She still didn't know why you were asking her.", "They heard something that's only true for you. But you could have said it to others, too. They still didn't know why you had come to them."),
      side: T("One dot was left, and still it was a no. Something about her and something about you aren't enough. The two must have something to do with each other, and you have to say what.", "One dot was left, and still it was a no. Something about them and something about you aren't enough. The two must have something to do with each other, and you have to say what."),
    })[kind(call(inp))],
    quiz: { q: T("You've found five nice things to say to Priya, and each of them would fit Marta, too. Are five better than one?", "You've found five good things to say about a company, and each of them would fit its rival, too. Are five better than one?"),
      opts: pair(["Yes: the more good reasons, the better", "No: all five together still fit Marta", "Yes: it shows that you really mean it"], ["Yes: the more good reasons, the better", "No: all five together still fit the rival", "Yes: it shows how interested you are"]), a: 1,
      why: T("Each of the five leaves Marta in, so nothing is gained. One sentence that doesn't fit her is worth more than all of them.", "Each of the five leaves the rival in, so nothing is gained. One sentence that doesn't fit it is worth more than all of them.") },
    start: { say: ["nice", "win", "music", "stage"], max: 4 },
    inputs: [{ k: "max", n: T("The bell rings after", "They move on after"), t: "range", min: 3, max: 5, step: 1, fmt: v => v + " sentences" }],
    restart: true,
    fix({ say, max }) { // with more time, the example goes on until the bell rings
      const all = say.slice(); for (const k of ["link", "nice", "win", "stage", "music", "coat", "hands", "bird"]) if (all.length < max && !all.includes(k) && !call({ say: all, max }).linked) all.push(k);
      return { say: all, max };
    },
    tries: [
      { n: T("About her, about you, and what joins you", "About them, about you, and the link"), inp: { say: ["bird", "hands", "link"], max: 4 } },
      { n: T("A lot about her", "A lot about them"), inp: { say: ["bird", "music", "coat", "nice"], max: 4 } },
      { n: T("One dot left, and still a no", "One dot left, and still a no"), inp: { say: ["coat", "hands", "win", "stage"], max: 4 } },
    ],
    random(r) {
      const a = KEYS.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      const max = [3, 4, 4, 5][Math.floor(r() * 4)]; let say = a.slice(0, max);
      if (r() < .4) { say = [...new Set(["bird", "hands", ...a.filter(k => k !== "link")])].slice(0, max - 1).sort((x, y) => a.indexOf(x) - a.indexOf(y)); say.push(r() < .7 ? "link" : a.find(k => k !== "link" && !say.includes(k))); } return { say, max };
    },
    check: ({ say }) => say.length ? "" : "Say at least one sentence.",
    hint: T("The fewer sentences you have, the more an empty one costs you.", "The fewer sentences you have, the more an empty one costs you."),
    run({ say, max }, add) {
      const s = { ...fresh(1), q: {} };
      add(null, s, "Six people are looking for a partner: you and five others, on the left. At the top are the six they could ask. Each dot is a pair, and the big one is you and Priya.", "Six people want a job: you and five others, on the left. At the top are six companies. Each dot is a pair, and the big one is you and the company you're talking to.");
      add(null, s, "Priya wants to know why it should be the two of you. So every sentence gets a test: who else could say it, and to whom? The pairs that it doesn't fit disappear.", "They want to know why it should be you and them. So every sentence gets a test: who else could say it, and to which company? The pairs that it doesn't fit disappear.");
      talk(s, say, add, max);
      const res = outOf(s), q = s.q; Object.assign(s, fresh(2), { q });
      add(null, s, "Now it's your turn. All 36 dots are back, and Priya asks once more: why me? Which sentence takes away the most dots?", "Now it's your turn. All 36 dots are back, and they ask once more: why us? Which sentence takes away the most dots?");
      return res;
    },
    acts: s => s.over ? [{ k: "again", n: T("Ask her once more", "Answer once more"), ic: "reset" }] : [],
    act(s, k, add, { max }) {
      if (k === "again") { if (!s.over) return; Object.assign(s, fresh(s.n + 1)); return add(null, s, "All 36 dots are back, and Priya asks: why me? Which sentence does she need first?", "All 36 dots are back, and they ask: why us? Which sentence do they need first?"); }
      if (!s.over && SAY[k] && !has(s, k)) speak(s, k, add, max);
    },
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      const v = x => code ? x.c : x.e, n = s.said.length, X = i => 65 + 46 * i, Y = i => 100 + 20 * i, now = last(s), play = s.n > 1 && !s.over, talks = !n || s.over, line = !n ? T("Why me?", "Why do you want to work here?") : s.over ? REPLY[kind(s)] : thought(s);
      const round = (x, y, w, h, r) => [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]].flatMap(([a, b, d]) => [0, 30, 60, 90].map(i => [a + r * Math.cos((d + i) * Math.PI / 180), b + r * Math.sin((d + i) * Math.PI / 180)]));
      const heads = TOP.flatMap((t, i) => { const c = s.to.includes(i) ? i === IT ? "on" : "" : "dim"; return [...(c === "dim" ? [] : [{ s: "pic", k: "h" + i, pic: t[code ? 3 : 1], x: X(i), y: 58, r: 23 }]), { s: "text", k: "n" + i, x: X(i), y: 80, v: t[code ? 2 : 0], cls: c }]; });
      const names = SIDE.map((t, i) => ({ s: "text", k: "s" + i, x: i === ME ? 13 : 21, y: Y(i), v: t, cls: s.by.includes(i) ? i === ME ? "on" : "" : "dim" })).concat({ s: "pic", k: "mine", pic: code ? "alarm" : "hand", x: 36, y: Y(ME), r: 18 });
      const soft = { fill: s.linked ? "var(--okbg);fill-opacity:1" : "var(--acsoft);fill-opacity:1", line: "transparent" }, bands = [{ s: "poly", k: "bc", pts: round(X(IT) - 25, 43, 50, 166, 9), ...soft }, { s: "poly", k: "br", pts: round(0, Y(ME) - 10, 316, 20, 9), ...soft }];
      const dots = SIDE.flatMap((_, r) => TOP.map((_, c) => { const live = s.by.includes(r) && s.to.includes(c), mine = r === ME && c === IT; return { s: "circle", k: "d" + r + c, x: X(c), y: Y(r), r: !live ? 1.5 : mine ? 7.5 : 5.5, cls: !live ? "dim" : mine ? s.linked ? "ok" : "on" : "", ...(live ? { fill: mine && s.linked ? "var(--ok);fill-opacity:1" : `var(--ac);fill-opacity:${mine ? 1 : .5}`, line: mine && s.linked ? "var(--ok)" : "var(--ac)" } : {}) }; }));
      const join = s.linked ? [{ s: "line", k: "j1", a: [X(IT), 88], b: [X(IT), Y(ME) - 8], cls: "ok" }, { s: "line", k: "j2", a: [48, Y(ME)], b: [X(IT) - 8, Y(ME)], cls: "ok" }] : [];
      const cards = KEYS.flatMap((k, i) => { const x = i % 2 ? 239 : 79, y = 250 + Math.floor(i / 2) * 33, used = has(s, k), t = v(SAY[k].s); return [{ s: "poly", k: "c" + k, pts: round(x - 77, y - 14.5, 154, 29, 8), cls: k === now ? "on" : used ? "wait" : "", ...(play && !used ? { tap: k, lbl: `Say: ${t}` } : {}) }, { s: "text", k: "t" + k, x, y, v: t, cls: "" }]; });
      const who = code ? "The interviewer" : "Priya", alt = `${who}: "${v(line)}" ${n ? `You've said: ${s.said.map(k => v(SAY[k].s)).join(" ")}` : ""} ${left(s)} of 36 pairs are left. ${code ? "Companies" : "To be asked"}: ${s.to.map(i => TOP[i][code ? 2 : 0]).join(", ")}. ${code ? "Candidates" : "Looking"}: ${s.by.map(i => SIDE[i]).join(", ")}.`;
      return [
        { t: "scene", k: "field", cap: code ? "Each dot is a pair that your answer would fit" : "Each dot is a pair that your words would fit", alt, can: "Press what you want to say next", x: [0, 318], y: [0, 366], h: 380, down: true, mw: 560, shapes: [
          { s: "pic", k: "who", pic: code ? "boss" : "woman", x: 22, y: 22, r: 40 }, { s: "poly", k: "say", pts: round(56, 4, 262, 33, 12), cls: s.over ? s.linked ? "ok" : "bad" : "" },
          ...(talks ? [{ s: "poly", k: "tail", pts: [[56, 14], [46, 20], [56, 26]], cls: s.over ? s.linked ? "ok" : "bad" : "" }] : [{ s: "circle", k: "d1", x: 51, y: 26, r: 3 }, { s: "circle", k: "d2", x: 45, y: 31, r: 2 }]), { s: "text", k: "line", x: 187, y: 20.5, v: talks ? `"${v(line)}"` : v(line) },
          ...bands, ...join, ...heads, ...names, ...dots, { s: "text", k: "count", x: 159, y: 221, v: `${s.hist.join(" → ")} ${left(s) === 1 ? "pair" : "pairs"}` }, ...cards] },
        { t: "lines", k: "log", more: true, prose: true, cap: `Your sentences, ${n} of ${inp.max}, and how many dots each one took away`, items: s.said.map((k, i) => ({ k: "g" + i, v: v(SAY[k].s), sub: String(s.hist[i] - s.hist[i + 1]) })), empty: "nothing said yet" },
      ];
    },
    goals: [
      { n: T("Get a yes from Priya with only three sentences", "Make them want to hear more with only three sentences"), ok: x => x.s.n > 1 && x.s.linked && x.s.said.length === 3, by: { acts: ["bird", "hands", "link"] } },
      { n: T("Leave only one dot, and still get a no", "Leave only one dot, and still get a no"), ok: x => x.s.n > 1 && x.s.over && !x.s.linked && left(x.s) === 1, by: { acts: ["coat", "hands", "nice", "win", "stage"] } },
      { n: T("Say three sentences that tell Priya nothing at all: all 36 dots must be left", "Say three sentences that tell them nothing at all: all 36 dots must be left"), ok: x => x.s.n > 1 && x.s.said.length >= 3 && left(x.s) === N * N, by: { acts: ["nice", "win", "link"] } },
    ],
    think: ["Read each sentence aloud with another name in it. <b>If nobody would notice, it says nothing.</b> Leave it out, or say exactly what you mean.", "Do the same with yourself: could the next person in the queue say it, too? Then they still don't know why it should be you.", "Don't collect everything you can find out about them. Look for the one thing on their side that has to do with something on yours.", "\"I'd love to win\" is what you get. Say as well what the others get when you're there."],
    life: ["\"All the best for your birthday!\" fits everybody. \"All the best to you and your three-legged cat\" can only go to one person, and she'll keep it.", "\"Great product, I'd buy it again\" could be about anything. \"The zip broke after two weeks\" helps you to choose.", "There's a game in which you guess a face by asking questions. \"Has it got a nose?\" is a wasted question: whatever you hear, nobody is crossed out."],
    map: [["\"Why me?\"", "\"Why do you want to work here?\""], ["The six you could ask", "All the companies you could say the same to"], ["The six who are looking", "All the candidates who could say the same"], ["\"You're so nice\"", "A cliché, such as \"a great company\""], ["\"You whistle like a bird\"", "Something specific about them, from your research"], ["\"I make shadow birds\"", "Something specific about you, and what you bring"], ["\"They need a voice\", when she knows about your birds and her whistling", "The link: what the role has to do with you"], ["\"Your coat is so yellow\"", "A fact about the company that has nothing to do with the job"]],
    limit: "Nobody counts dots, and more than one person can be right for a job. The six, all the numbers and who fits what are invented. And each short sentence here stands for two or three real ones.",
    pre: `TO = ${JSON.stringify(Object.fromEntries(KEYS.map(k => [k, SAY[k].to])))}
BY = ${JSON.stringify(Object.fromEntries(KEYS.map(k => [k, SAY[k].by])))}

def pairs(said):
    return [(r, c) for r in range(6) for c in range(6) if all(r in BY[k] and c in TO[k] for k in said)]

class Talk:
    def __init__(self, n, limit):
        self.n, self.limit, self.said, self.ended = n, limit, [], False
    def linked(self):
        return {"bird", "hands", "link"} <= set(self.said)
    def over(self):
        return self.ended or self.linked() or len(self.said) >= self.limit
    def out(self):
        now = pairs(self.said)
        hist = [len(pairs(self.said[:i])) for i in range(len(self.said) + 1)]
        return [self.n, self.said, hist, sorted({c for r, c in now}), sorted({r for r, c in now}), self.linked(), self.over()]

def play(say, limit, acts):
    t = Talk(1, limit)
    for k in say:
        if not t.over(): t.said.append(k)
    t.ended = True
    first, t = t.out(), Talk(2, limit)
    for a in acts:
        if a == "again": t = Talk(t.n + 1, limit)
        else: t.said.append(a)
    return [first, t.out()]`,
    py: ({ say, max }, acts) => `play(${JSON.stringify(say)}, ${max}, ${JSON.stringify(acts || [])})`,
    out: R => [R.result, outOf(R.steps[R.steps.length - 1].s)],
  });
})();
}
