// ==== behav.star ====
// STAR: choose which sentences to tell, and see what a listener can write down about you. No code: the second view is the interview.
(() => {
  // part of the story, seconds it takes to say, [everyday, interview], what the listener notes [everyday, interview]
  const POOL = {
    long: { y: "People listen best at the start, and this uses it up.", p: "S", t: 45, e: "First, how we chose the campsite, who came, and what we ate on the way...", c: "First, some history: the company, the old system, and who sat in which team...", ne: "Is this going somewhere?", nc: "Long background. Nothing about the person yet." },
    s: { y: "Ten seconds are enough to understand the problem.", p: "S", t: 10, e: "On the first night, in heavy rain, our tent fell down.", c: "Our checkout page had become slow: 1.8 seconds. People were leaving.", ne: "Oh no. I see the problem.", nc: "Clear problem, with a number." },
    t: { y: "Now it's clear why it was yours to solve.", p: "T", t: 8, e: "I had promised to keep the two youngest dry.", c: "I owned that service. My goal was under half a second.", ne: "So it was up to you.", nc: "It was their job, and there is a goal." },
    we: { y: "\"We\" could be anyone. Nobody learns what you did.", p: "A", t: 6, we: true, e: "We sorted it out somehow.", c: "We looked into it and fixed it.", ne: "Who did? How?", nc: "Unclear what this person did." },
    a1: { y: "What you did first shows how you handle trouble.", p: "A", t: 25, e: "I checked every part first, and found one broken pole.", c: "I measured before changing anything. Three database queries took 70% of the time.", ne: "You stayed calm and looked first.", nc: "Looks for the cause before acting." },
    a2: { y: "\"Because\" is the most useful word here: it shows how you think.", p: "A", t: 40, why: true, e: "I tied a strong branch to the pole, because the shop was closed. Then I shook it to test it.", c: "I fixed those three first, because they cost the most. Then I tried it on 10% of users.", ne: "Clever, and I know why you did it.", nc: "Gives the reason for the choice. Works safely." },
    r1: { y: "Without this, nobody would know if it worked.", p: "R", t: 15, res: true, e: "It held for three nights, and nobody got wet.", c: "It dropped to 0.38 seconds, and 6% fewer people gave up.", ne: "It worked!", nc: "Result with numbers." },
    r2: { y: "One sentence about what you learned is plenty.", p: "R", t: 12, e: "Since then I always pack a spare pole.", c: "I learned to measure first: my first guess was wrong.", ne: "You learned from it.", nc: "Learns from experience." },
  };
  const ORDER = Object.keys(POOL), NAMES = { S: { e: "Where we were", c: "Situation" }, T: { e: "What was up to me", c: "Task" }, A: { e: "What I did", c: "Action" }, R: { e: "How it ended", c: "Result" } };
  const CHECKS = [["The start is short", "Situation and Task: a third at most"], ["You say what YOU did", "\"I\", not \"we\""], ["You say why", "A reason for your choice"], ["It has an ending", "A result you can check"], ["Not too short, not too long", "1 to 2½ minutes"]];
  const judge = told => {
    const sec = { S: 0, T: 0, A: 0, R: 0 }; for (const k of told) sec[POOL[k].p] += POOL[k].t;
    const total = sec.S + sec.T + sec.A + sec.R, has = f => told.some(k => POOL[k][f]);
    return { sec, total, ok: [total > 0 && (sec.S + sec.T) * 3 <= total, sec.A > 0 && !has("we"), has("why"), has("res"), total >= 60 && total <= 150] };
  };
  const pc = (a, b) => b ? Math.round(100 * a / b) : 0, list = n => n === 1 ? "1 thing is" : n + " things are";
  PLAY({
    id: "behav.star",
    name: { e: "How do you tell a story that people believe?", c: "A STAR answer, sentence by sentence" },
    story: { e: "A friend asks: \"Have you ever saved the day?\" You have a good story about a camping trip.", c: "\"Tell me about a time you improved something.\" The interviewer takes notes." },
    second: ["Interview", "speak"],
    tall: "all eight sentences must be there to choose from",
    task: { e: "Choose the sentences to say. Then press Next and see what your friend remembers of you.", c: "Choose the sentences of your answer. Then press Next and read the interviewer's notes." },
    press: { e: "Press a sentence to say it or to leave it out.", c: "Press a sentence to use it or to leave it out." },
    start: { say: ["long", "s", "we"] },
    tries: [
      { n: { e: "Only the ending", c: "Only the result" }, inp: { say: ["r1", "r2"] } },
      { n: { e: "Say everything", c: "Say everything" }, inp: { say: ORDER.slice() } },
    ],
    random(r) { const a = ORDER.filter(() => r() < .55); return { say: a.length ? a : ["s"] }; },
    check: ({ say }) => say.length ? "" : "Choose at least one sentence.",
    hint: { e: "Press a sentence to say it or leave it out. The story is always told from top to bottom.", c: "Press a sentence to use it or leave it out. The order stays Situation, Task, Action, Result." },
    run({ say }, add) {
      const s = { told: [], now: null, end: false };
      add(null, s, `Your story has ${say.length} ${say.length === 1 ? "sentence" : "sentences"}. Press Next to say the first one, or change the story first.`, `Your answer has ${say.length} ${say.length === 1 ? "sentence" : "sentences"}. The interviewer's page is still empty.`);
      say.forEach((k, i) => {
        const x = POOL[k]; s.told.push(k); s.now = k;
        const J = judge(s.told);
        const ask = x.we ? { q: { e: "What will your friend remember about you after this sentence?", c: "What can the interviewer write down about you after this sentence?" }, opts: [{ e: "That you solved it", c: "That you solved it" }, { e: "Nothing about you", c: "Nothing about you" }, { e: "That you are modest", c: "That you work well in a team" }], a: 1, why: { e: "\"We\" and \"somehow\" hide you. Your friend can't tell if you did everything or just watched.", c: "\"We fixed it\" could be true of someone who only watched. Only what you did counts as evidence." } } : null;
        add(null, s, `${x.y} You have talked for ${J.total} seconds.`, `${x.y} ${x.t} seconds, ${J.total} so far.`, ask);
      });
      const J = judge(say), bad = J.ok.filter(x => !x).length;
      s.now = null; s.end = true;
      const big = pc(J.sec.S + J.sec.T, J.total), act = pc(J.sec.A, J.total);
      add(null, s, bad ? `${list(bad)} still missing. ${!J.ok[1] || !J.ok[2] ? "The middle matters most: what did YOU do, and why?" : !J.ok[0] ? `The start took ${big}% of the time. Get to your part sooner.` : !J.ok[3] ? "How did it end? People wait for it." : "Think about how long you speak."}` : `A great story. Your friend knows what happened, what you did, why, and how it ended. ${act}% of the time was about what you did.`,
        bad ? `${list(bad)} still missing. Situation and Task took ${big}%, Action ${act}%, Result ${pc(J.sec.R, J.total)}%. Aim for about 20, 60 and 20.` : `Strong evidence: ${big}% Situation and Task, ${act}% Action, ${pc(J.sec.R, J.total)}% Result, in ${J.total} seconds. Now stop and let them ask.`,
        { q: { e: "Which part of a good story should take the most time?", c: "Which part should take the most time?" }, opts: [{ e: "Where we were", c: "Situation" }, { e: "What I did", c: "Action" }, { e: "How it ended", c: "Result" }], a: 1, why: { e: "People want to know what you did, step by step. The start only has to make that clear.", c: "The interviewer scores what you did and why. About 60% of your time belongs there." } });
      return { total: J.total, sec: J.sec, ok: J.ok };
    },
    draw(s, { inp, code }) {
      const J = judge(s.told), v = x => code ? x.c : x.e;
      return [
        { t: "lines", prose: true, cap: code ? "Your answer (press to change it)" : "Your story (press to change it)", items: ORDER.map(k => { const x = POOL[k], on = inp.say.includes(k); return { k, v: v(x), sub: `${x.t} s`, tap: k, lbl: `${on ? "Leave out" : "Say"}: ${v(x)}`, cls: !on ? "dim" : k === s.now ? "on" : s.told.includes(k) ? "seen" : "" }; }) },
        { t: "bars", half: true, more: true, cap: `Seconds for each part (${J.total} in all)`, max: 75, items: Object.keys(NAMES).map(p => ({ k: p, n: v(NAMES[p]), v: J.sec[p], cls: s.now && POOL[s.now].p === p ? "on" : "" })) },
        s.end ? { t: "lines", k: "end", half: true, more: true, prose: true, cap: code ? "What the interviewer needed" : "What makes a good story", items: CHECKS.map((c, i) => ({ k: "c" + i, v: `${J.ok[i] ? "Yes" : "No"}: ${c[code ? 1 : 0]}`, cls: J.ok[i] ? "ok" : "bad" })) }
          : { t: "chat", k: "note", half: true, cap: code ? "The interviewer's notes" : "Your friend is thinking", items: s.told.slice(-1).map(k => ({ k, pic: code ? "boss" : "man", v: code ? POOL[k].nc : POOL[k].ne, cls: k === s.now ? "on" : "" })), empty: "nothing yet" },
      ];
    },
    tap(k, s, inp) { inp.say = ORDER.filter(x => x === k ? !inp.say.includes(x) : inp.say.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Tell a story with all five signs of a good one", c: "Give an answer that gets all five" }, ok: x => x.end && x.result.ok.every(Boolean), by: { inp: { say: ["s", "t", "a1", "a2", "r1", "r2"] } } },
      { n: { e: "Do it with as few sentences as you can (3 are enough)", c: "Get all five with only 3 sentences" }, ok: x => x.end && x.result.ok.every(Boolean) && x.inp.say.length === 3, by: { inp: { say: ["a1", "a2", "r1"] } } },
    ],
    think: ["Ask yourself what the listener could <b>write down about you</b>. If the answer is nothing, the sentence isn't helping.", "Change every \"we\" into what <b>you</b> did, then add \"because\".", "Start as late as you can: only what people need to understand your part."],
    life: ["Telling the doctor what happened, what you already tried, and what changed.", "Explaining to a teacher or a parent how you solved a problem yourself.", "A good film shows the problem in the first minutes and spends its time on what the hero does."],
    map: [["Where we were", "Situation"], ["What was up to me", "Task"], ["What I did, and why", "Action"], ["How it ended, and what I do since then", "Result, and what you learned"], ["What your friend remembers", "The interviewer's notes"]],
    limit: "Real interviewers judge more than five signs, and they ask follow-up questions. The seconds and limits here are a rule of thumb, not a law.",
    pre: `POOL = ${JSON.stringify(Object.fromEntries(ORDER.map(k => [k, [POOL[k].p, POOL[k].t]])))}
def judge(say):
    sec = {p: sum(POOL[k][1] for k in say if POOL[k][0] == p) for p in "STAR"}
    total = sum(sec.values())
    return {"total": total, "sec": sec, "ok": [sec["S"] + sec["T"] <= total / 3, "we" not in say and sec["A"] > 0,
            "a2" in say, "r1" in say, 60 <= total <= 150]}`,
    py: ({ say }) => `judge(${JSON.stringify(say)})`,
  });
})();
