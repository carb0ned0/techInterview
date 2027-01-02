// ==== os.scheduling ====
// CPU scheduling: one teacher, several raised hands. First come first served, shortest job first, or round robin.
(() => {
  const NAMES = ["Mia", "Omar", "Lena", "Raj", "Yuki"];
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const min = n => n + (n === 1 ? " minute" : " minutes"), up = L => `${and(L)} ${L.length > 1 ? "have" : "has"}`;
  const avg = o => { const v = Object.values(o); return v.reduce((x, y) => x + y, 0) / v.length; }, two = v => String(+v.toFixed(2));
  const jobsOf = ({ arr, need }) => arr.map((a, i) => ({ n: NAMES[i], a, len: need[i], i })), code = x => `<code>${x}</code>`;
  // three different numbers of minutes to choose from, in order, with the right one among them
  const nums = (right, others) => { const o = [right, ...others.filter(x => x >= 0)].filter((x, i, L) => L.indexOf(x) === i).slice(0, 3).sort((x, y) => x - y); return { opts: o.map(v => ({ e: min(v), c: String(v) })), a: o.indexOf(right) }; };

  // the real thing. add === null: only the result, to compare the rules with each other
  function work(inp, add) {
    const { rule, q } = inp, rr = rule === "rr", sjf = rule === "sjf", J = jobsOf(inp), coming = J.slice().sort((x, y) => x.a - y.a || x.i - y.i);
    const left = {}, wait = {}, resp = {}, runs = {}; for (const j of J) { left[j.n] = j.len; runs[j.n] = []; }
    let time = 0, queue = [], cur = null, turns = 0, asked = {};
    let max = 0; for (const j of coming) max = Math.max(max, j.a) + j.len;
    const S = (fresh = [], done = false) => ({ now: time, cur, runs, left, queue: queue.map(j => j.n), wait, resp, max, fresh, done });
    const say = (...a) => { if (add) add(...a); };
    const admit = () => { const F = []; while (coming.length && coming[0].a <= time) { F.push(coming[0]); queue.push(coming.shift()); } return F; };
    const names = L => L.map(j => j.n), others = J.length;

    let F = admit();
    say(rr ? (F.length ? [2, 3, 4, 5, 6, 7, 8, 9, 10] : [2, 3, 4, 5]) : [2, 3], S(names(F)),
      `${others === 1 ? "One pupil needs" : ["", "", "Two", "Three", "Four", "Five"][others] + " pupils need"} help, and there is one teacher. ${rr ? `The rule: a turn lasts at most ${min(q)}, then the next in line is helped.` : sjf ? "The rule: whenever the teacher is free, the quickest question goes first." : "The rule: whoever raised a hand first is helped first, to the very end."} ${F.length ? `At minute 0, ${up(names(F))} a hand up.` : "At minute 0 no hand is up yet."}`,
      rr ? `${code("coming")} is sorted by arrival. ${F.length ? `${and(names(F).map(code))} arrived at time 0 and ${F.length > 1 ? "join" : "joins"} the queue.` : "Nobody has arrived at time 0."} Nobody may run longer than ${code("quantum = " + q)} at a time.` : `${sjf ? "Of all jobs that are ready, the shortest runs first" : "Jobs run in order of arrival"}, each to its end. The clock starts at 0. ${F.length ? `Ready: ${and(names(F).map(code))}.` : "Nobody has arrived yet."}`);

    while (queue.length || coming.length) {
      if (!queue.length) {                                 // nobody is ready
        time = Math.max(time, coming[0].a); F = admit();
        say(rr ? [6, 7, 8, 9, 10] : sjf ? [4, 5, 6, 7, 8] : [4, 5], S(names(F)), `No hand is up, so the teacher has nothing to do until minute ${time}. Then ${and(names(F))} ${F.length > 1 ? "raise" : "raises"} a hand.`, `Nobody is ready, so ${code("time")} jumps to the next arrival: ${time}.`);
        if (!rr && !sjf) F.idle = true;
      }
      // who is next
      let j = queue[0], ask = null; if (sjf) for (const x of queue) if (x.len < j.len) j = x;
      const first = queue[0], many = queue.length > 1, quick = queue.reduce((x, y) => y.len < x.len ? y : x), run = rr ? Math.min(q, left[j.n]) : j.len, back = runs[j.n].length > 0, w = time - j.a;
      if (add && !rr && many && !asked.who && quick !== first && (sjf ? queue.filter(x => x.len === quick.len).length === 1 : queue[1].a > first.a)) {
        asked.who = 1; const L = queue.slice(0, 4);
        ask = { q: { e: `${and(L.map(x => `${x.n} needs ${min(x.len)}`))}. Whose turn is it now?`, c: `The rule is ${sjf ? "shortest job first" : "first come, first served"}. Which job runs next?` }, opts: L.map(x => x.n), a: L.indexOf(j), why: sjf ? { e: `${j.n}'s question is the quickest. Being first in line doesn't count here.`, c: `${code("min")} compares only the lengths, not the arrival times.` } : { e: `${j.n} raised a hand before the others. How long a question takes doesn't count here.`, c: "The jobs run in order of arrival. Their length plays no part." } };
      } else if (add && rr && many && turns && !asked.who) {
        asked.who = 1; const L = queue.slice(0, 4).sort((x, y) => x.i - y.i);
        ask = { q: { e: `The turn is over. ${and(L.map(x => x.n))} have a hand up. Who gets help now?`, c: `In the queue, front first: ${queue.map(x => x.n).join(", ")}. Which job runs next?` }, opts: L.map(x => x.n), a: L.indexOf(j), why: { e: `${j.n} is at the front of the line. Whoever has had a turn and isn't finished goes to the end of it.`, c: "popleft() takes the front. A job that was interrupted is appended at the back." } };
      } else if (add && !rr && !asked.wait && w > 0 && j.a > 0 && !coming.length && !many) {
        asked.wait = 1;
        ask = { q: { e: `It is minute ${time}. ${j.n} needs ${min(j.len)} and raised a hand at minute ${j.a}. How long did ${j.n} wait?`, c: `time = ${time}, ${j.n} has arrival ${j.a} and need ${j.len}. What is the waiting time?` }, ...nums(w, [time, w + j.len, w + 1]), why: { e: `Count from the raised hand to the start of the help: ${time} − ${j.a} = ${w}.`, c: `Waiting starts at the arrival, not at 0, and the job's own length is not waiting: ${time} - ${j.a} = ${w}.` } };
      } else if (rr && !asked.short && back && left[j.n] < q && queue.length > 1) {
        asked.short = 1; const L = left[j.n];
        ask = { q: { e: `A turn may last ${min(q)}, but ${j.n} needs only ${L} more. The turn starts at minute ${time}. When does the next pupil get help?`, c: `time = ${time}, quantum = ${q}, left["${j.n}"] = ${L}. What is time after this turn?` }, opts: [time + L, time + q].map(v => ({ e: "At minute " + v, c: String(v) })).concat({ e: `At minute ${time + q + 1}`, c: String(time + q + 1) }), a: 0, why: { e: "A pupil who is finished leaves at once. The teacher doesn't sit out the rest of the turn.", c: `${code("run = min(quantum, left[name])")}, so a job that finishes early gives the rest of its slice away.` } };
      }
      const queue0 = queue, sameTime = queue.filter(x => x.a === j.a);
      queue = queue.filter(x => x !== j); cur = j.n; if (!back) resp[j.n] = w; if (!rr) wait[j.n] = w; runs[j.n].push([time, time + run]); turns++;
      const waited = w ? `${j.n} has waited ${min(w)}.` : `${j.n} didn't have to wait.`;
      say(rr ? [13, 14, 15, 16] : sjf ? [4, 5, 6, 9, 10, 11, 12, 13] : F.idle ? [6, 7] : [4, 5, 6, 7], S(),
        rr ? `${many ? `${j.n} is at the front of the line and gets` : `Only ${j.n} has a hand up, so ${j.n} gets`} ${run < q ? `${min(run)}. That is all ${j.n} ${back ? "still " : ""}needs, so the turn ends early.` : `a turn of ${min(run)}${left[j.n] > run ? `, but ${back ? "still " : ""}needs ${left[j.n]}` : ", exactly enough to finish"}.`}${back ? "" : w ? ` ${j.n} has waited ${min(w)} for this first help.` : ` ${j.n} didn't have to wait.`}`
          : sjf ? `${many ? `${queue0.filter(x => x.len === j.len).length > 1 ? `No question is quicker than ${j.n}'s` : `${j.n} has the quickest question`} (${min(j.len)}), so ${j.n} is next${first.a < j.a ? `, although ${first.n} asked earlier` : ""}.` : `Only ${j.n} has a hand up, so ${j.n} gets help for ${min(j.len)}.`} ${waited}`
            : `${many ? `${sameTime.length > 1 ? `${and(names(sameTime))} raised a hand at the same minute, so the order of the list decides:` : `${j.n} raised a hand before the others, so`} ${j.n} is next and gets help for ${min(j.len)}.` : `Only ${j.n} has a hand up, so ${j.n} gets help for ${min(j.len)}.`} ${waited}`,
        rr ? `${code("popleft()")} takes the front: ${code(j.n)}. ${code(`run = min(${q}, ${left[j.n]}) = ${run}`)}.${back ? "" : ` First run, so ${code("response")} is ${time} - ${j.a} = ${w}.`}`
          : `${sjf ? `${code("min(ready)")} by length gives ${code(j.n)} with ${j.len}${first.a < j.a ? `, not ${code(first.n)}, who arrived earlier` : ""}.` : `Next in order of arrival: ${code(j.n)}.`} ${code("wait")} and ${code("response")} are both ${time} - ${j.a} = ${w}, because it runs in one piece.`, ask);

      // the help is over
      F = []; ask = null; left[j.n] -= run; time += run; const news = coming.filter(x => x.a <= time), tie = news.filter(x => x.a === time), over = left[j.n] === 0, lone = !queue.length, sooner = !rr && news.find(x => x.a < time && x.len < time - x.a);
      if (add && rr && !over && tie.length && !asked.tie) {
        asked.tie = 1; const t = tie[0].n, o = [t, j.n].sort();
        ask = { q: { e: `At minute ${time}, ${j.n}'s turn ends and ${t} raises a hand, both at the same moment. Which of the two stands further forward in the line?`, c: `At time ${time}, ${j.n} is interrupted and ${t} arrives. Who joins the queue first?` }, opts: o, a: o.indexOf(t), why: { e: `${j.n} has just had help and ${t} has had none. The usual rule is: newcomers join first.`, c: "The loop over arrivals runs before the interrupted job is appended. This is the usual rule, but say it aloud in an interview: the answer depends on it." } };
      } else if (add && sjf && sooner && !asked.stop) {
        asked.stop = 1;
        ask = { q: { e: `At minute ${sooner.a}, ${sooner.n} raises a hand with a quicker question than what ${j.n} still needs. What does the teacher do?`, c: `${sooner.n} (need ${sooner.len}) arrives at ${sooner.a}, while ${j.n} is running. What happens?` }, opts: [{ e: `Finishes with ${j.n} first`, c: `${j.n} runs to the end` }, { e: `Goes to ${sooner.n} at once`, c: `${sooner.n} takes over at time ${sooner.a}` }], a: 0, why: { e: "With this rule nobody is interrupted. The teacher looks at the raised hands only when free.", c: "This SJF is not preemptive: it chooses only when the CPU is free. The preemptive version is called SRTF." } };
      } else if (add && rr && over && runs[j.n].length > 1 && !asked.total && time - j.a - j.len > 0) {
        asked.total = 1; const W = time - j.a - j.len;
        ask = { q: { e: `${j.n} raised a hand at minute ${j.a}, needed ${min(j.len)} of help and is finished at minute ${time}. How long was ${j.n} waiting in all?`, c: `${j.n}: arrival ${j.a}, need ${j.len}, finished at ${time}. What is the waiting time?` }, ...nums(W, [time - j.a, resp[j.n], W + 1]), why: { e: `${time - j.a} minutes passed in all, and ${j.len} of them ${j.len === 1 ? "was" : "were"} help. The rest was waiting: ${W}.`, c: `Finish - arrival is the turnaround time, ${time - j.a}. Take away the ${j.len} of running: ${W}.` } };
      }
      F = admit(); if (over && rr) wait[j.n] = time - j.a - j.len; if (!over) queue.push(j); cur = null;
      const N = names(F), early = N.filter(n => !tie.some(t => t.n === n)), join = N.length ? `Meanwhile ${up(N)} raised a hand.` : "", go = queue.length || coming.length;
      const lines = !rr ? [sjf ? 14 : 8] : over ? [17, 18, 19, 20, 21].concat(F.length ? lone ? [6, 7, 8, 9, 10] : [6, 7, 9, 10] : []) : [17, 18, 19, 6, 7, 9].concat(F.length ? [10] : [], [11, 12]);
      say(lines, S(N.concat(over ? [] : j.n)),
        over ? `Minute ${time}: ${j.n} is finished${rr ? wait[j.n] ? ` after waiting ${min(wait[j.n])} in all` : " and never had to wait" : ""}. ${join || (queue.length ? "No new hand went up." : coming.length ? "No hand is up now." : "Nobody is left.")}`
          : `Minute ${time}: the turn is over, and ${j.n} still needs ${min(left[j.n])}. ${tie.length ? `${early.length ? `${and(early)} raised a hand during the turn, and ` : ""}${and(names(tie))} ${tie.length > 1 ? "raise" : "raises"} ${early.length ? "one" : "a hand"} at this very moment. ${j.n} goes behind ${N.length === 1 ? N[0] : N.length === 2 ? "both" : "them all"}: newcomers first.` : N.length ? `${up(N)} raised a hand meanwhile, so ${j.n} goes behind ${N.length > 1 ? "them" : N[0]}.` : lone ? `Nobody else is waiting, so ${j.n} can go on.` : `${j.n} goes to the end of the line.`}`,
        over ? `${code("time = " + time)} and ${code(j.n)} is finished.${rr ? ` Its wait is ${time} - ${j.a} - ${j.len} = ${wait[j.n]}.` : ""} ${N.length ? `Arrived by now: ${and(N.map(code))}.` : queue.length ? "Nobody new has arrived." : coming.length ? "Nobody is ready." : "No job is left."}`
          : `${code("time = " + time)}, ${code(`left["${j.n}"] = ${left[j.n]}`)}. ${N.length ? `First the arrivals join (${and(N.map(code))}), then ${code(j.n)}.${tie.length ? " That order is the tie rule." : ""}` : `No arrivals, so ${code(j.n)} goes to the back${lone ? " of an empty queue" : ""}.`}`, ask);
      F = [];
    }

    const res = [wait, resp];
    if (add) {
      const W = avg(wait), A = avg(resp), of = r => avg(work(Object.assign({}, inp, { rule: r }), null)[0]), f = of("fcfs"), s = of("sjf"), r = of("rr"), long = J.reduce((x, y) => y.len > x.len ? y : x);
      const ask = rule === "fcfs" && s < f - .01 && J.length > 2 ? { q: { e: "Same pupils, same questions. What would make the average wait shorter?", c: "Same jobs. Which order would lower the average wait?" }, opts: [{ e: "Taking the longest question first", c: "Longest job first" }, { e: "Taking the quickest question first", c: "Shortest job first" }, { e: "Nothing, the work stays the same", c: "None: the total work is the same" }], a: 1, why: { e: "The work stays the same, but a quick question in front holds up the others for a moment only. A long one holds up everybody behind it.", c: "The total work is the same, but every job makes all the jobs behind it wait for its whole length. Short ones in front cost the least." } }
        : rule === "fcfs" && s > f - .01 && r < f - .01 && J.length > 2 ? { q: { e: "Same pupils, same questions. What would make the average wait shorter here?", c: "Same jobs. What would lower the average wait here?" }, opts: [{ e: "Taking the quickest question first", c: "SJF, never interrupting a job" }, { e: `Turns of ${min(q)}`, c: `Round robin with quantum ${q}` }, { e: "Nothing, the work stays the same", c: "None: the total work is the same" }], a: 1, why: { e: "A long question had already begun when a quicker one came. Only a rule that interrupts can let the quick one in.", c: "Each time the CPU became free, no shorter job was ready yet, so choosing better doesn't help. Interrupting the long job does." } } : null;
      const at = v => Math.abs(v - W) < 1e-9 ? "the same" : two(v), one = J.length === 1, order = J.flatMap(j => runs[j.n].map(x => [x[0], j.n])).sort((x, y) => x[0] - y[0]), swaps = order.filter((x, i) => i && x[1] !== order[i - 1][1]).length;
      const comp = { fcfs: `With quickest first it would be ${at(s)}. With turns of ${min(q)} it would be ${at(r)}.`, sjf: `With first come, first served it would be ${at(f)}.${J.length > 2 && wait[long.n] === Math.max(...Object.values(wait)) && wait[long.n] > work(Object.assign({}, inp, { rule: "fcfs" }), null)[0][long.n] ? ` The price: ${long.n}, with the longest question, waited ${min(wait[long.n])}.` : ""}`, rr: `With first come, first served, both would be ${two(f)}. With quickest first, both would be ${two(s)}.${turns === J.length && J.length > 1 && f === W ? " Nobody was ever interrupted, so the turns changed nothing." : ""}` }[rule];
      say(rr ? [6, 22] : sjf ? [4, 15] : [4, 9], S([], true),
        `Everyone has been helped by minute ${time}. <b>On average they waited ${two(W)} ${W === 1 ? "minute" : "minutes"}</b>${rr ? ` and got their first help after ${two(A)}` : ""}.${one ? "" : " " + comp}`,
        `Average wait <b>${two(W)}</b>, average response <b>${two(A)}</b>. For the same jobs: FCFS ${two(f)}, SJF ${two(s)}, round robin (quantum ${q}) ${two(r)}.${rr && turns > J.length && !one ? ` The CPU changed jobs ${swaps === 1 ? "once" : swaps + " times"}. On a real one, every switch costs time.` : ""}`, ask);
    }
    return res;
  }

  const S0 = { rule: "rr", q: 2, arr: [0, 1, 1], need: [5, 2, 1] }, same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  PLAY({
    id: "os.scheduling",
    name: { e: "One teacher, many raised hands", c: "CPU scheduling: FCFS, SJF and round robin" },
    aim: { e: "See how the rule for who is next decides how long everyone waits.", c: "See how a scheduler decides which job runs next, and what that does to the waiting." },
    link: ({ rule }) => rule === "rr" ? { e: "Pupils are programs, the teacher is a CPU core, and the rule is the scheduler. Here everyone gets a short turn, one after the other: that's round robin.", c: "Round robin: a job may run for one <code>quantum</code>, then it goes to the back of the queue. So every job gets a first reaction soon." }
      : rule === "sjf" ? { e: "Pupils are programs, the teacher is a CPU core, and the rule is the scheduler. Here the quickest question goes first: that's shortest job first.", c: "Shortest job first: when the CPU is free, the shortest ready job runs to its end. That keeps the average wait low, but a long job may wait very long." }
      : { e: "Pupils are programs, the teacher is a CPU core, and the rule is the scheduler. Here nobody is interrupted, so one long question holds up all behind it.", c: "First come, first served: each job runs to its end, in order of arrival. So one long job holds up every job behind it." },
    story: { e: "Pupils raise a hand at different times. The teacher can help only one at a time.", c: "One CPU, several jobs. A rule decides which ready job runs next." },
    task: { e: "Find out who is helped next each time, and who waits longest.", c: "Find out which job runs next each time, and which waits longest." },
    press: { e: "Open Details. There you can press a number in the table to add a minute.", c: "Open Details. There you can press an arrival or a need to add 1." },
    watch: ({ rule }) => ({
      fcfs: { e: "The dashed bars: that's waiting. Who is being helped while the longest ones grow?", c: "The dashed bars: ready, but waiting. Which job is running while the longest ones grow?" },
      sjf: { e: "The row of raised hands. Who is picked each time, and who has to stay?", c: "The ready jobs. Which one is picked each time, and which one has to stay?" },
      rr: { e: "The line of raised hands. How often does someone have to go back to its end?", c: "The queue. How often does a job have to go back to its end?" } })[rule],
    got: ({ rule, q, need }) => ({
      fcfs: { e: "First come, first served is simple, and nobody is left out. But one long question holds up everyone behind it. The order doesn't change the work, only the waiting.", c: "FCFS is simple, and every job gets its turn. But one long job holds up every job behind it: the convoy effect. The order doesn't change the work, only the waiting." },
      sjf: { e: "Quickest first keeps the average wait low, because a quick question holds up the others only briefly. But the teacher has to know or guess beforehand how long each question takes.", c: "SJF keeps the average wait low, because a short job holds up the others only briefly. But <code>need</code> has to be known or estimated before the job runs." },
      rr: Math.max(...need) <= q ? { e: "No question was longer than a turn, so nobody was ever interrupted. Then turns change nothing: it's first come, first served again, and a long question holds up the line as before.", c: "No job needs more than one quantum, so none is ever interrupted. Then round robin gives the same waits as FCFS, and a long job holds up the queue as before." }
        : { e: "With short turns, everyone gets some help soon, and no long question blocks the line. The price: whoever isn't finished has to queue again, so a long question takes longer from start to end.", c: "A short quantum keeps the response times low, and no long job blocks the queue. The price: a job that isn't finished has to queue again, so a long one takes longer from start to end." } })[rule],
    quiz: ({ rule }) => ({
      fcfs: { q: { e: "At the till, the person in front of you needs 10 minutes and you need 1. They let you go first. How does the waiting change?", c: "Two jobs are ready. The first needs 10, the second needs 1. You swap them. How do their waits change?" },
        opts: [{ e: "1 minute more for them, 10 less for you", c: "1 more for the long one, 10 less for the short one" }, { e: "10 minutes more for them, 10 less for you", c: "10 more for the long one, 10 less for the short one" }, { e: "10 minutes more for them, 1 less for you", c: "10 more for the long one, 1 less for the short one" }], a: 0,
        why: { e: "Whoever is behind waits for everything in front. So the swap costs them only your short minute and saves you their long ten. Together you wait 9 minutes less.", c: "A job waits for everything in front of it. So the swap adds 1 and saves 10. When all jobs are ready, go on swapping as long as it helps, and you get shortest job first." } },
      sjf: { q: { e: "A copy shop always takes the quickest job next. A big job is waiting, and small ones keep coming in. When does the big one start?", c: "The rule is SJF. A long job is ready, and new short ones keep arriving. When does the long one start?" },
        opts: [{ e: "When it has waited longest", c: "When it has waited longest" }, { e: "After the small ones that came before it", c: "After the short jobs that arrived before it" }, { e: "Only when no small one is waiting", c: "Only when no short job is ready" }], a: 2,
        why: { e: "The rule looks only at how long a job takes, not at how long it has waited. If enough small ones keep coming, the big one may wait for ever. A fairer rule also counts the waiting.", c: "SJF compares only the lengths, so every new short job goes ahead of the long one. If they keep coming, it may never run: starvation. The usual cure is ageing: waiting raises a job's priority." } },
      rr: { q: { e: "Many hands are up. Walking to the next pupil takes 10 seconds. The teacher cuts the turns from 2 minutes to 10 seconds. What happens?", c: "Suppose every switch costs 1 ms, and many jobs are ready. You cut the quantum from 20 ms to 1 ms. What happens?" },
        opts: [{ e: "Everyone is finished sooner", c: "Every job is finished sooner" }, { e: "About half the time goes into walking", c: "About half the time goes into switching" }, { e: "Nothing, because the work stays the same", c: "Nothing, because the work stays the same" }], a: 1,
        why: { e: "Ten seconds of help, ten seconds of walking, and so on. Very short turns bring the first help sooner, but every change costs time. So a turn should be much longer than the walk.", c: "1 ms of work, 1 ms of switching, and so on. A shorter quantum gives a quicker first response, but every switch costs time. So the quantum should be much longer than a switch." } } })[rule],
    start: S0, keep: true,
    inputs: [
      { k: "rule", n: { e: "Rule", c: "Rule" }, t: "pick", opts: [["fcfs", { e: "First come", c: "FCFS" }], ["sjf", { e: "Quickest first", c: "SJF" }], ["rr", { e: "Short turns", c: "Round robin" }]] },
      { k: "q", n: { e: "Minutes per turn (short turns only)", c: "quantum (round robin only)" }, t: "num", min: 1, max: 9 },
      { k: "arr", n: { e: "Hands go up at", c: "arrival" }, t: "list", max: 24 },
      { k: "need", n: { e: "Minutes needed", c: "need" }, t: "list", max: 24 },
    ],
    // both lists stay the same length: the one that wasn't touched is made to fit
    fix(n, k) { const o = k === "arr" ? "need" : k === "need" ? "arr" : ""; if (o && n[k].length && n[k].length <= NAMES.length) { while (n[o].length < n[k].length) n[o].push(o === "need" ? 2 : n[o][n[o].length - 1] || 0); n[o].length = n[k].length; } if (k === "q") n.q = Math.round(n.q); return n; },
    check: n => !n.arr.length || !n.need.length ? "Give at least one pupil." : n.arr.length > NAMES.length || n.need.length > NAMES.length ? "At most 5 pupils, so that the picture stays readable." : n.arr.some(x => !Number.isInteger(x) || x < 0 || x > 20) ? "Hands go up at whole minutes from 0 to 20, with commas between them." : n.need.some(x => !Number.isInteger(x) || x < 1 || x > 9) ? "Each pupil needs 1 to 9 whole minutes, with commas between them." : "",
    turn: { inp: { rule: "rr", q: 3, arr: [0, 1, 4], need: [2, 7, 4] }, e: "Other pupils, and a turn lasts up to 3 minutes. Who is helped when, and who waits longest?", c: "Other jobs, and quantum = 3. Which job runs when, and which waits longest?" },
    tries: [
      { n: { e: "The same pupils without turns", c: "The same jobs, FCFS" }, inp: { rule: "fcfs", q: 2, arr: [0, 1, 1], need: [5, 2, 1] } },
      { n: { e: "One long question first", c: "Convoy effect" }, inp: { rule: "fcfs", q: 2, arr: [0, 1, 2, 3], need: [9, 1, 1, 1] } },
      { n: { e: "All hands up at once", c: "All arrive at 0" }, inp: { rule: "sjf", q: 2, arr: [0, 0, 0, 0], need: [6, 2, 4, 1] } },
      { n: { e: "Very long turns", c: "Huge quantum" }, inp: { rule: "rr", q: 9, arr: [0, 1, 1], need: [5, 2, 1] } },
      { n: { e: "A quiet moment", c: "CPU idle" }, inp: { rule: "fcfs", q: 2, arr: [0, 5, 6], need: [2, 4, 1] } },
    ],
    random(r) { const k = 3 + Math.floor(r() * 3), arr = [0], need = []; while (arr.length < k) arr.push(Math.floor(r() * 9)); while (need.length < k) need.push(1 + Math.floor(r() * r() * 9)); return { rule: ["fcfs", "sjf", "rr"][Math.floor(r() * 3)], q: 1 + Math.floor(r() * 4), arr, need }; },
    hint: { e: "<b>Details</b> has a table with all the numbers: press one to add a minute. On the last step you see the average change at once. To add a pupil, type one more number in a list.", c: "<b>Details</b> has a table: press a number under <code>arrival</code> or <code>need</code> to add 1. On the last step you see the average change at once. To add a job, type one more number in a list." },
    code: ({ rule }) => rule === "fcfs" ? R`def fcfs(jobs):
    jobs = sorted(jobs, key=lambda j: j[1])  # arrival
    time, wait, response = 0, {}, {}
    for name, arrival, need in jobs:
        time = max(time, arrival)
        response[name] = time - arrival
        wait[name] = time - arrival
        time += need
    return wait, response` : rule === "sjf" ? R`def sjf(jobs):
    waiting = sorted(jobs, key=lambda j: j[1])
    time, wait, response = 0, {}, {}
    while waiting:
        ready = [j for j in waiting if j[1] <= time]
        if not ready:
            time = waiting[0][1]
            continue
        job = min(ready, key=lambda j: j[2])
        waiting.remove(job)
        name, arrival, need = job
        response[name] = time - arrival
        wait[name] = time - arrival
        time += need
    return wait, response` : R`def round_robin(jobs, quantum):
    coming = deque(sorted(jobs, key=lambda j: j[1]))
    left = {name: need for name, arrival, need in jobs}
    time, wait, response = 0, {}, {}
    queue, job = deque(), None
    while coming or queue or job:
        if not queue and not job:  # nobody is ready
            time = max(time, coming[0][1])
        while coming and coming[0][1] <= time:
            queue.append(coming.popleft())
        if job:  # interrupted: behind the newcomers
            queue.append(job)
        job = queue.popleft()
        name, arrival, need = job
        response.setdefault(name, time - arrival)
        run = min(quantum, left[name])
        time += run
        left[name] -= run
        if left[name] == 0:
            wait[name] = time - arrival - need
            job = None
    return wait, response`,
    run: (inp, add) => work(inp, add),
    draw(s, { inp, code }) {
      const J = jobsOf(inp), has = (o, n) => n in o, all = J.every(j => has(s.wait, j.n)), allR = J.every(j => has(s.resp, j.n));
      const lanes = J.map(j => {
        const bars = []; let p = j.a;
        s.runs[j.n].forEach(([a, b], i) => { if (a > p) bars.push({ a: p, b: a, cls: "wait", k: "w" + i }); bars.push({ a, b, v: b - a, k: "r" + i, cls: "on" }); p = b; });
        if (s.left[j.n] && s.cur !== j.n && s.now > p) bars.push({ a: p, b: s.now, cls: "wait", k: "w" + s.runs[j.n].length });
        return { n: j.n, bars };
      });
      const both = code || inp.rule === "rr";   // without interruptions, the first help comes when the waiting ends: one column is enough
      const cell = (o, n) => ({ v: has(o, n) ? o[n] : "–", cls: has(o, n) ? "seen" : "" });
      return [
        { t: "time", cap: code ? "Filled: running. Dashed: ready, but waiting" : "Minutes. Filled: helped. Dashed: waiting", alt: "Who is helped when, one line for each pupil", max: s.max, now: s.now, tick: s.max > 24 ? 5 : s.max > 14 ? 2 : 1, lanes },
        { t: "list", kind: inp.rule === "sjf" ? "plain" : "queue", cap: code ? (inp.rule === "rr" ? "queue (front on the left), with left" : "Ready, in order of arrival, with need") : inp.rule === "rr" ? "In line, front on the left, with minutes left" : "Hands up, earliest first, with minutes needed", items: s.queue.map(n => ({ v: n, k: n, pic: code ? undefined : "hand", sub: code ? s.left[n] : s.left[n] + " min", cls: s.fresh.includes(n) ? "seen" : "" })), empty: code ? "empty" : "nobody" },
        { t: "grid", more: true, can: code ? "Press an arrival or a need to add 1" : "Press \"hand up\" or \"needs\" to add a minute", cap: code ? "All the numbers" : "All the minutes", cols: code ? ["arrival", "need", "wait", "response"] : ["hand up", "needs", "waited"].concat(both ? "first help after" : []), rows: J.map(j => j.n).concat("average"),
          cells: J.map(j => [{ v: j.a, tap: "a" + j.i, lbl: `${j.n}: hand up at minute ${j.a}, press to add 1` }, { v: j.len, tap: "n" + j.i, lbl: `${j.n} needs ${min(j.len)}, press to add 1` }, cell(s.wait, j.n)].concat(both ? cell(s.resp, j.n) : [])).concat([[{ v: "", cls: "dim" }, { v: "", cls: "dim" }, { v: all ? two(avg(s.wait)) : "–", cls: s.done ? "on" : "" }].concat(both ? { v: allR ? two(avg(s.resp)) : "–", cls: s.done ? "on" : "" } : [])]) },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); if (k[0] === "a") inp.arr[i] = inp.arr[i] >= 12 ? 0 : inp.arr[i] + 1; else inp.need[i] = inp.need[i] >= 9 ? 1 : inp.need[i] + 1; return { inp }; },
    goals: [
      { n: { e: "First come, first served: change only when the hands go up (minute 0 to 3), so that nobody waits", c: "FCFS, need 5, 2, 1, every arrival ≤ 3: get an average wait of 0" },
        hint: { e: "Choose \"First come\". Who should go first, so that the next one can start right after?", c: "Choose FCFS. Which job should come first, so that the next can start right after it?" }, how: { e: "Now the quickest comes first: Lena at minute 0, Omar at 1 and Mia at 3. Each raises a hand just when the one before is finished, so nobody waits.", c: "Lena arrives at 0, Omar at 1, Mia at 3. Each arrives just when the job before it is finished, so every wait is 0." },
        ok: x => x.end && x.inp.rule === "fcfs" && same(x.inp.need, S0.need) && Math.max(...x.inp.arr) <= 3 && avg(x.result[0]) === 0, by: { inp: { rule: "fcfs", q: 2, arr: [3, 1, 0], need: [5, 2, 1] } } },
      { n: { e: "4 pupils, turns of 3 minutes: make everyone wait exactly as long as with first come, first served", c: "4 jobs, quantum 3: make round robin give the same waits as FCFS" },
        hint: { e: "When does nobody have to go back to the end of the line? Look at the minutes needed.", c: "When is no job ever interrupted? Compare need with the quantum." }, how: { e: "No question takes longer than 3 minutes, and that's how long a turn may last. So everyone is finished in one turn, in the order in which the hands went up.", c: "No need is above the quantum of 3, so no job is interrupted. Then round robin is the same as FCFS." },
        ok: x => x.end && x.inp.rule === "rr" && x.inp.q === 3 && x.inp.arr.length === 4 && same(...["fcfs", "rr"].map(r => { const w = work(Object.assign({}, x.inp, { rule: r }), null)[0]; return NAMES.map(n => w[n]); })), by: { inp: { rule: "rr", q: 3, arr: [0, 1, 2, 3], need: [3, 3, 2, 1] } } },
      { n: { e: "Find pupils for whom short turns are bad: the average wait is 3 minutes longer than with first come, first served", c: "Make round robin's average wait at least 3 longer than FCFS" },
        hint: { e: "Use very short turns and long questions of the same length. When is the first pupil finished then?", c: "Use a quantum of 1 and long jobs of the same length. When does the first one finish?" }, how: { e: "All four need 5 minutes, and a turn lasts only 1. So they all have to come back again and again, and the first one is finished at minute 17 instead of 5.", c: "Four jobs of 5 with <code>quantum = 1</code> finish at 17, 18, 19 and 20. With FCFS, they finish at 5, 10, 15 and 20." },
        ok: x => x.end && x.inp.rule === "rr" && avg(x.result[0]) - avg(work(Object.assign({}, x.inp, { rule: "fcfs" }), null)[0]) >= 3, by: { inp: { rule: "rr", q: 1, arr: [0, 0, 0, 0], need: [5, 5, 5, 5] } } },
    ],
    think: ["First ask <b>what should be short</b>: the average wait, the time until the first reaction, or the longest wait? Each answer leads to another rule.", "Write four numbers for each job: arrival, length, first start, finish. The rest is subtraction. Response = first start − arrival. Wait = finish − arrival − length.", "Look for one long thing that holds up many short ones. Two cures: let the short ones go first, or cut the long one into turns.", "Every rule has a price. Quickest first can leave a long job waiting for ever. Very short turns waste time on switching."],
    life: ["A supermarket till for people with only a few items: the quick ones don't have to wait behind a full trolley.", "Children sharing one swing, five minutes each, then back to the end of the line: that's round robin.", "A computer gives its programs very short turns, many each second. That's why you can type while a big file is being unpacked.", "One very long document at a shared printer holds up all the short ones behind it."],
    map: [["The teacher", "The CPU"], ["A pupil with a question", "A job (process or thread)"], ["Raising a hand", "<code>arrival</code>: the job is ready"], ["Minutes of help needed", "<code>need</code>, also called the burst"], ["A turn of 2 minutes", "The time slice, or <code>quantum</code>"], ["Minutes until the first help", "Response time"], ["All minutes with a hand up and no help", "Waiting time"]],
    limit: "A teacher can guess how long a question will take. An operating system doesn't know this in advance, so it has to estimate from the past. Going from one pupil to the next costs nothing here, but on a real CPU every switch takes a little time. And real computers have several cores.",
    pre: "from collections import deque",
    py: inp => `${{ fcfs: "fcfs", sjf: "sjf", rr: "round_robin" }[inp.rule]}([${jobsOf(inp).map(j => `("${j.n}", ${j.a}, ${j.len})`).join(", ")}]${inp.rule === "rr" ? ", " + inp.q : ""})`,
  });
})();
// ==== os.intro ====
// What an operating system does: three programs, a kernel with the only key to everything, and the same day again without it.
(() => {
  const W = ["music", "browser", "game"], HOME = { music: "Mia", browser: "Omar", game: "Lena" }, FILES = { song: "music", mail: "browser", level: "game" }, THING = { song: "bike", mail: "skis", level: "tent" };
  const DAY = [["music", "calc"], ["browser", "mmap"], ["browser", "f:mail"], ["game", "p:0"], ["music", "crash"]];
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cd = x => `<code>${x}</code>`;
  const ON = R`class Kernel:                  # the only one in kernel mode
    def __init__(self, programs, files):
        self.alive = list(programs)
        self.pages = programs + [None] * 3
        self.files = files     # name -> owner
    def syscall(self, who, call, name=None):
        if call == "mmap":
            if None not in self.pages:
                return "no memory left"
            page = self.pages.index(None)
            self.pages[page] = who
            return f"page {page}"
        if self.files[name] != who:       # call is "open"
            return "permission denied"
        return f"data of {name}"

    def write(self, who, page):  # checked by the CPU itself
        if self.pages[page] != who:
            return self.end(who)
        return "ok"

    def end(self, who):
        self.alive.remove(who)
        self.pages = [None if p == who else p
                      for p in self.pages]
        return f"{who} ended"`;
  const OFF = R`class NoKernel:          # every program reaches everything
    def __init__(self, programs, files):
        self.alive = list(programs)
        self.pages = programs + [None] * 3
        self.files = files
        self.spoiled = set()

    def next_page(self, who):          # nobody keeps a list
        mine = [i for i, p in enumerate(self.pages) if p == who]
        page = (mine[-1] + 1) % 6 if mine else 0
        return self.write(who, page)

    def write(self, who, page):
        before = self.pages[page]
        if before not in (None, who):
            self.spoiled.add(before)
        self.pages[page] = who
        return f"page {page}"

    def open(self, who, name):
        return f"data of {name}"

    def end(self, who):          # one crash stops everything
        self.alive.clear()
        return "everything stopped"`;
  const ask = (s, k, q) => { if (!s.quiz || s.asked.includes(k)) return null; s.asked.push(k); return q; };

  function doIt(s, key, add, on) {
    const who = s.who, H = HOME[who], [kind, arg] = key.split(":"), alive = s.alive.includes(who), left = () => s.alive.map(w => HOME[w]), sees = () => s.alive.map(cd);
    s.msg = null; s.hot = -1; s.file = ""; s.kernel = false; s.crash = false; s.answer = ["", ""]; s.last = kind;
    const back = (e, c) => { s.answer = [e, c]; s.said.push(c); };
    if (kind === "n") {
      s.who = arg; const up = s.alive.includes(arg);
      return add(null, s, up ? `Now you act for ${HOME[arg]}. Press a locker or a button.` : `${HOME[arg]} doesn't live here at the moment. ${on ? "Press \"Move in again\" first." : "The whole house is closed. Press \"Open again\" first."}`, up ? `Now you are the ${cd(arg)} program. Press a memory page or a button.` : `${cd(arg)} isn't running. ${on ? "Start it first." : "The whole computer has stopped. Restart it first."}`);
    }
    if (kind === "start") {
      if (alive) return add(null, s, `${H} lives here already.`, `${cd(who)} is running already.`);
      if (on) { s.alive.push(who); return add(null, s, `${H} moves in again, with no locker yet. The others never had to stop for this.`, `${cd(who)} is started again as a new process. It has no page yet: it must ask with ${cd("mmap")}.`); }
      s.alive = W.slice(); s.pages = W.concat([null, null, null]); s.spoiled = []; return add(null, s, "The house opens again, and everyone starts from the beginning. What was in the lockers before is lost.", "The computer is restarted. Everything that was only in memory is lost.");
    }
    if (!alive) return add(null, s, `${H} isn't here, so nothing happens. ${on ? "Press another person, or \"Move in again\"." : "Press \"Open again\"."}`, `${cd(who)} isn't running, so it can't do anything. ${on ? "Choose another program, or start this one." : "Restart the computer first."}`);
    if (kind === "calc") {
      back("Nothing to ask", "4");
      return add(null, s, on ? `${H} cooks in their own flat. That touches nothing shared, so the caretaker isn't even asked.` : `${H} cooks in their own flat. That works with or without a caretaker.`, `${cd("2 + 2")} is plain work for the CPU. ${on ? "It runs in user mode, without a system call, so no line of the kernel runs." : "It needs no other part of the computer."}`,
        on && ask(s, "calc", { q: { e: `${H} wants to cook in their own flat. What must they do first?`, c: `The ${who} program has to add 2 + 2. What must it do first?` }, opts: [{ e: "Ask the caretaker", c: "Make a system call" }, { e: "Wait until the others have cooked", c: "Wait until the other programs are done" }, { e: "Nothing, just start", c: "Nothing, it just adds" }], a: 2, why: { e: "Your own flat is yours. You only need the caretaker for things that everyone shares.", c: "Plain calculation is allowed in user mode. Only shared things such as memory, files and devices need the kernel." } }));
    }
    if (kind === "mmap" && on) {
      s.kernel = true; s.msg = "ask"; s.msgv = ["a locker?", "mmap"];
      add([7, 8], s, `${H} needs one more locker. Nobody may just take one, so ${H} asks the caretaker, who keeps the <b>only</b> list of who has what.`, `${cd("mmap")} is a <b>system call</b>. The CPU switches from user mode to kernel mode, and now the kernel's own code runs.`);
      const i = s.pages.indexOf(null); s.msg = "answer";
      if (i < 0) { s.msgv = ["all taken", "no"]; back("Sorry, all taken", "no memory left"); return add([9], s, "All six lockers are taken. The caretaker says no, and nobody loses anything. A locker comes free when someone leaves.", "No free page, so the program gets an error and must deal with it. A page comes free when a process ends."); }
      s.pages[i] = who; s.hot = i; s.msgv = [`locker ${i + 1}`, `page ${i}`]; back(`Take locker ${i + 1}`, `page ${i}`);
      return add([10, 11, 12], s, `Locker ${i + 1} is free. The caretaker writes ${H}'s name on the list first, so it can't be given to anyone else.`, `Page ${i} is free, so it now belongs to ${cd(who)}. Then the CPU goes back to user mode and the program carries on.`,
        i < 3 && ask(s, "which", { q: { e: `The caretaker always gives the first locker that is free. Which one will ${H} get?`, c: `mmap gives the first page that is free. Which one will ${who} get?` }, opts: [{ e: `Locker ${i + 1}`, c: `Page ${i}` }, { e: "Locker 4", c: "Page 3" }, { e: "None, all are taken", c: "None, all are taken" }], a: 0, why: { e: `${HOME[W[i]]} had to leave, so locker ${i + 1} was emptied. It's free for somebody else.`, c: `${W[i]} has ended, and the kernel took page ${i} back. So it can be used again.` } }));
    }
    if (kind === "f" && on) {
      const owner = FILES[arg], ok = owner === who, th = THING[arg];
      s.kernel = true; s.msg = "ask"; s.msgv = [th + "?", "open"]; s.file = arg;
      add([7, 13], s, `Only the caretaker has a key to the storeroom. So ${H} asks for the ${th}, and the caretaker looks up whose ${arg === "mail" ? "they are" : "it is"}.`, `A program in user mode can't reach the disk. It calls ${cd("open")}, and the kernel first looks up who owns ${cd(arg)}.`);
      s.msg = "answer"; s.msgv = ok ? [th, "data"] : ["no", "denied"]; back(ok ? `Here ${arg === "mail" ? "are your skis" : "is your " + th}` : `No, ${HOME[owner]}'s`, ok ? `data of ${arg}` : "permission denied");
      return add([ok ? 15 : 14], s, ok ? `The list agrees, so the caretaker fetches the ${th}. ${H} never has to know where in the storeroom things stand.` : `The ${th} ${arg === "mail" ? "belong" : "belongs"} to ${HOME[owner]}, so the answer is no. Asking was fine, so ${H} can stay and carry on.`, ok ? `The owner matches. The kernel finds the right blocks on the disk, and the program just gets "a file".` : `${cd(arg)} belongs to ${cd(owner)}. The call returns an error, but the program keeps running: asking is allowed.`);
    }
    if (kind === "p" && on) {
      const i = +arg, own = s.pages[i], N = i + 1; s.hot = i;
      if (own === who) { back("It opens", "ok"); return add([18, 20], s, `Locker ${N} is ${H}'s own, and so is the key. No need to ask each time: the caretaker was only needed to hand it out.`, `Page ${i} belongs to ${cd(who)}, so the write just works. The CPU checks it by itself, <b>without</b> a system call. That's why memory is fast.`); }
      s.kernel = true; s.crash = true;
      add([18], s, `${H} forces locker ${N}, which ${own ? "is " + HOME[own] + "'s" : "nobody has at the moment"}. The lock holds, and the alarm calls the caretaker.`, `Page ${i} ${own ? "belongs to " + cd(own) : "isn't handed out to any program"}. The CPU refuses the write and hands control to the kernel: a <b>segmentation fault</b>.`,
        own && ask(s, "force", { q: { e: `${H} is about to force locker ${N}, which is ${HOME[own]}'s. What will happen?`, c: `A bug makes ${who} write to page ${i}, which belongs to ${own}. What will happen?` }, opts: [{ e: `${HOME[own]}'s things get mixed up`, c: `The data of ${own} is overwritten` }, { e: `${H} is stopped, ${HOME[own]}'s things stay safe`, c: `${who} is stopped, page ${i} stays as it was` }, { e: `${HOME[own]} has to leave too`, c: `Both programs are stopped` }], a: 1, why: { e: "Each lock fits one key only. The one who breaks the rule pays, not the one who did nothing.", c: "The CPU checks every single access. So a bug in one program can't damage the memory of another." } }));
      return gone(s, `The house rule is strict: who forces a lock must leave. ${H}'s lockers are emptied and free again.`, `The kernel ends ${cd(who)} and takes its pages back. Nothing was written to page ${i}.`, [19, 23, 24, 26]);
    }
    if (kind === "crash" && on) {
      s.kernel = true; s.crash = true;
      return gone(s, `${H} leaves the tap running. The walls hold, so only that one flat is flooded.`, `${cd(who)} crashes. The kernel cleans up behind it and takes its pages back.`, [23, 24, 26], true);
    }
    // ---- without a kernel ----
    const wrote = (i, lines, e0, c0, q) => { const b = s.pages[i], hurt = b && b !== who; if (hurt && !s.spoiled.includes(b)) s.spoiled.push(b); s.pages[i] = who; s.hot = i; back(hurt ? "Things got mixed up" : "It opens", `page ${i}`);
      add(lines(hurt), s, `${e0} ${hurt ? `${HOME[b]}'s things were in locker ${i + 1}, and now they are ruined. ${HOME[b]} did nothing wrong.` : "This time nobody gets hurt. That's luck, not safety."}`, `${c0} ${hurt ? `Page ${i} held data of ${cd(b)}, and now it's overwritten.` : "This time no one else's data was there."}`, q); };
    if (kind === "mmap") { const mine = s.pages.map((p, i) => p === who ? i : -1).filter(i => i >= 0), i = mine.length ? (mine[mine.length - 1] + 1) % 6 : 0; return wrote(i, h => h ? [9, 10, 11, 14, 15, 16, 17, 18] : [9, 10, 11, 14, 15, 17, 18], `No caretaker, no list. ${H} takes ${mine.length ? "the next locker along" : "the first locker"}.`, `Nobody can say which page is free, so ${cd(who)} ${mine.length ? "takes the one after its own" : "starts at page 0"}.`, s.pages[i] && s.pages[i] !== who && ask(s, "grab", { q: { e: `${H} needs another locker, and nobody keeps a list. What will go wrong?`, c: `${who} needs another page, and nobody keeps a list. What can go wrong?` }, opts: [{ e: "Nothing, there are free lockers left", c: "Nothing, there are free pages left" }, { e: "They get a locker that's in use", c: "It takes a page that's in use" }, { e: "They never find a locker", c: "It never finds a page" }], a: 1, why: { e: "Even if some lockers are free, nobody can say which. Without a list, a free locker looks like any other.", c: "Free pages are of no use if nobody records which ones they are. That record is the kernel's job." } })); }
    if (kind === "p") return wrote(+arg, h => h ? [14, 15, 16, 17, 18] : [14, 15, 17, 18], `There are no locks. ${H} opens locker ${+arg + 1} and puts things in.`, `Nothing checks the write to page ${arg}.`);
    if (kind === "f") { const o = FILES[arg]; s.file = arg; back(`Took the ${THING[arg]}`, `data of ${arg}`); return add([21], s, o === who ? `The storeroom is open, so ${H} takes their own ${THING[arg]}. That works, but it would work for anyone.` : `The storeroom is open to all. ${H} walks off with ${HOME[o]}'s ${THING[arg]}, and nobody asks.`, `${cd(who)} reads ${cd(arg)} straight from the disk. ${o === who ? "It works, but it would for any program." : `It belongs to ${cd(o)}, but there's nobody to check.`}`); }
    s.crash = true; const q = ask(s, "crash", crashQ(who, false)); s.alive = []; back("Everyone out", "everything stopped");
    add([24, 25], s, `${H} leaves the tap running. Nothing holds the water back, so the whole house has to close.`, `${cd(who)} crashes, and there is no kernel to take over the CPU. The whole computer must be restarted.`, q);

    function gone(s, e, c, lines, crash) {
      const q = crash ? ask(s, "crash", crashQ(who, true)) : null; s.alive = s.alive.filter(w => w !== who); s.pages = s.pages.map(p => p === who ? null : p); back(`${H} is out`, `${who} ended`);
      const n = s.alive.length;
      add(lines, s, `${e} ${n ? `${and(left())} ${n > 1 ? "notice" : "notices"} nothing.` : "Now the house is empty."}`, `${c} ${n ? `${and(sees())} ${n > 1 ? "keep" : "keeps"} running.` : "No program is left, but the kernel still runs."}`, q);
    }
  }
  const crashQ = (who, on) => ({ q: { e: `${HOME[who]} leaves the tap running. Who has to get out?`, c: `The ${who} program crashes. Which programs stop?` }, opts: [{ e: "Everyone in the house", c: "All of them" }, { e: `Only ${HOME[who]}`, c: `Only ${who}` }, { e: "Nobody", c: "None" }], a: on ? 1 : 0, why: on ? { e: "The flats are kept apart, so trouble in one stays there.", c: "Every process has its own memory, and the kernel stays in charge. So one crash stays one crash." } : { e: "With nothing between the flats, one person's mistake becomes everybody's.", c: "With nothing between the programs, and nobody above them, one bad program can stop the whole computer." } });
  const outOf = s => [s.alive, s.pages, s.spoiled.slice().sort(), s.said];

  PLAY({
    id: "os.intro",
    name: { e: "Why does a big house need a caretaker?", c: "Three programs and the kernel" },
    aim: { e: "See what people may do alone, and why one caretaker has to keep the list of everything shared.", c: "See why a program may calculate by itself, but has to ask the kernel for memory and files." },
    link: ({ kernel }) => kernel === "on" ? { e: "Each person is a program, and the caretaker is the kernel. A flat with its lockers is one program's own memory. Asking for a locker or for the skis is a system call.", c: "In user mode, a program only calculates and uses its own pages. For more memory or a file, it makes a system call, and the kernel decides. Breaking in ends the program." }
      : { e: "The same house without a kernel: no list, no locks, no walls. So one program can ruin the memory of another, and one crash stops them all.", c: "Without a kernel, nobody records who owns a page, and nothing checks a write. So every bug can hit every program." },
    story: ({ kernel }) => kernel === "on" ? { e: "Three people share a house with six lockers. Only the caretaker has all the keys.", c: "Programs run in <b>user mode</b>. Only the <b>kernel</b> hands out memory and files." } : { e: "The same three people and six lockers, but now the house has no caretaker.", c: "The same three programs, but now without a kernel." },
    task: ({ kernel }) => kernel === "on" ? { e: "Find out what each person may do alone, and when they have to ask the caretaker.", c: "Find out what a program may do alone, and when it has to call the kernel." } : { e: "Find out who gets hurt when nobody keeps a list.", c: "Find out what breaks when no kernel keeps a list." },
    press: { e: "Press a person to act for them. Press a locker to go for it.", c: "Press a program to act as it. Press a memory page to write to it." },
    watch: ({ kernel }) => kernel === "on" ? { e: "The lines to the caretaker. When does someone have to ask, and when not?", c: "The lines to the kernel. When does a program have to call it, and when not?" }
      : { e: "The names on the lockers. Whose things get ruined, and by whom?", c: "The names on the memory pages. Whose data gets overwritten, and by whom?" },
    got: ({ kernel }) => kernel === "on" ? { e: "You use your own things without asking. For everything else you have to ask the caretaker, who keeps the only list. So nobody can take what belongs to someone else, and one person's trouble stays in one flat.", c: "A program calculates and uses its own memory without asking. For everything else it has to ask the kernel, which keeps the only list. So no program can take what belongs to another, and one crash stays one crash." }
      : { e: "Without a list and without locks, the house depends on everyone being careful all the time. One mistake is enough to ruin someone else's things, or to close the whole house.", c: "Without a kernel, nothing records who owns a page and nothing checks an access. So one bug is enough to overwrite another program's data, or to stop the whole computer." },
    quiz: ({ kernel }) => kernel === "on" ? { q: { e: "By mistake, you throw away letters that are in your own locker. What does the caretaker do?", c: "A bug makes the <code>browser</code> overwrite its own page with wrong data. What does the kernel do?" },
      opts: [{ e: "Stops you, as with any mistake", c: "Ends the program, as it does for any bug" }, { e: "Puts the letters back for you", c: "Puts the old data back" }, { e: "Nothing, it's your own locker", c: "Nothing, the page belongs to browser" }], a: 2,
      why: { e: "The caretaker keeps people from harming each other, not from harming themselves. With your own things you may do anything, and that includes mistakes.", c: "The kernel protects programs from each other, not from themselves. The CPU only checks if <code>browser</code> may write to this page, and it may. Nobody checks if the data makes sense." } }
      : { q: { e: "The three hang up a list of who has which locker, but there are still no locks. What can still go wrong?", c: "The programs now share a list of used pages, but still nothing checks a write. What can still go wrong?" },
      opts: [{ e: "One slip can still ruin a locker", c: "A bug can still write to any page" }, { e: "Nothing, now everyone can look it up", c: "Nothing, the list says what is free" }, { e: "Only someone with bad plans does harm", c: "Only a virus can still do any harm" }], a: 0,
      why: { e: "A list only helps those who look at it and never open the wrong door. A lock stops mistakes too. That's why a house with a caretaker has both: a list and locks.", c: "A list only helps programs that read it and have no bugs. A check at every access stops mistakes too. That's why the kernel keeps the list and the CPU does the checking." } },
    start: { kernel: "on", first: DAY },
    inputs: [{ k: "kernel", n: { e: "The same day", c: "Same day, same programs" }, t: "pick", opts: [["on", { e: "With a caretaker", c: "With a kernel" }], ["off", { e: "Without one", c: "Without one" }]] }],
    restart: true,
    turn: { inp: { kernel: "on", first: [["music", "crash"], ["game", "mmap"], ["browser", "f:mail"], ["game", "p:1"]] }, e: "Another day in the same house, and it begins with a flood. Who has to leave, and who can stay?", c: "Another day on the same computer, and it begins with a crash. Which programs keep running?" },
    tries: [
      { n: { e: "The lockers run out", c: "Out of memory" }, inp: { kernel: "on", first: [["game", "mmap"], ["game", "mmap"], ["game", "mmap"], ["browser", "mmap"]] } },
      { n: { e: "Asking for someone else's skis", c: "Someone else's file" }, inp: { kernel: "on", first: [["game", "f:mail"], ["game", "f:level"]] } },
    ],
    random(r) { const K = ["calc", "mmap", "mmap", "f:song", "f:mail", "f:level", "p:0", "p:1", "p:2", "p:3"], p = L => L[Math.floor(r() * L.length)]; return { kernel: r() < .6 ? "on" : "off", first: Array.from({ length: 2 + Math.floor(r() * 3) }, () => [p(W), p(K)]) }; },
    hint: { e: "Press a person to act for them. Then press a locker, or use the buttons. <b>Details</b> shows the storeroom too: press a thing to go for it.", c: "Press a program to act as that program. Then press a memory page, or use the buttons. <b>Details</b> shows the files too: press one to open it." },
    code: ({ kernel }) => kernel === "on" ? ON : OFF,
    run({ kernel, first }, add) {
      const on = kernel === "on", s = { who: first[0][0], alive: W.slice(), pages: W.concat([null, null, null]), spoiled: [], said: [], asked: [], quiz: true, answer: ["", ""], msg: null, msgv: ["", ""], hot: -1, file: "", kernel: false, crash: false, last: "" };
      add([3, 4, 5], s, on ? "Mia, Omar and Lena have one locker each. The caretaker's list says whose it is, and each key opens only its own lock." : "The same house, but nobody looks after it: no list, no locks, no walls that hold water. Watch the same day again.", on ? "Three programs run, and each has one page of memory. Only the kernel can change who owns what." : "Three programs, one page each. But no mode, no list, no checks: every program can reach all memory and the disk.");
      for (const [w, k] of first) { if (!s.alive.length) break; s.who = w; doIt(s, k, add, on); }
      s.quiz = false; s.msg = null; s.hot = -1; s.file = ""; s.kernel = false; s.crash = false; s.answer = ["", ""];
      if (s.alive.length && !s.alive.includes(s.who)) s.who = s.alive[0];
      const lost = s.spoiled.slice(), hurt = lost.length, fell = !on && !s.alive.length;   // the day ended with everybody out: open again, so that the learner can press things
      if (fell) { s.alive = W.slice(); s.pages = W.concat([null, null, null]); s.spoiled = []; }
      const n = s.alive.length, one = n === 1;
      if (!n) { add(null, s, `Nobody lives here now, but the house still stands, and the caretaker still has the list. "Move in again" brings ${HOME[s.who]} back.`, `No program is left, but the kernel still runs. So ${cd(s.who)} can be started again at any time.`); return outOf(s); }
      add(null, s, on ? `${n === 3 ? "Everyone still lives here, and nobody lost anything. Asking is always allowed, and the caretaker's list decides." : `${and(s.alive.map(w => HOME[w]))} still ${one ? "lives" : "live"} here, and nobody touched their things. Only those who caused trouble had to leave.`}`
          : `${hurt ? `${and(lost.map(w => HOME[w]))} lost things without doing anything wrong.` : "Nobody lost anything today, but that was luck."} ${fell ? "And one careless person was enough to close the whole house. Now it opens again, and everyone starts from the beginning." : "Without a list and locks, nothing protects one from the other."}`,
        on ? `${n === 3 ? "All three programs still run, and no data was harmed. A system call may be refused, but asking never ends a program." : `${and(s.alive.map(cd))} still ${one ? "runs" : "run"}, and none of ${one ? "its" : "their"} pages was touched. Only the programs that broke a rule or crashed have ended.`}`
          : `${hurt ? `${and(lost.map(cd))} lost data through no bug of ${hurt > 1 ? "their" : "its"} own.` : "No data was lost, but that was luck."} ${fell ? "And one crash took everything down. Here the computer has been restarted." : "Without a kernel, nothing protects one program from another."}`);
      return outOf(s);
    },
    act: (s, key, add, inp) => doIt(s, key, add, inp.kernel === "on"),
    acts(s, { inp }) { const up = s.alive.includes(s.who), on = inp.kernel === "on"; return [{ k: "calc", more: true, n: { e: "Cook at home", c: "Add 2 + 2" }, off: !up }, { k: "mmap", n: { e: on ? "Ask for a locker" : "Take a locker", c: on ? "mmap (memory)" : "Take a page" }, ic: "plus", off: !up }, { k: "crash", n: { e: "Flood the flat", c: "Crash" }, ic: "warn", off: !up }, { k: "start", n: on ? { e: "Move in again", c: "Start again" } : { e: "Open again", c: "Restart" }, ic: "reset", off: up, more: up }]; },
    draw(s, { inp, code }) {
      const on = inp.kernel === "on", nm = w => code ? w : HOME[w], PIC = code ? { music: "music", browser: "browser", game: "game" } : { music: "woman", browser: "man", game: "woman" }, X = { music: 62, browser: 180, game: 298 }, a = s.answer[code ? 1 : 0];
      return [
        { t: "graph", h: on ? 180 : 136, mw: 440, alt: code ? "Three programs, and the kernel below them" : "Three people, and the caretaker below them", nodes: [...W.map(w => { const up = s.alive.includes(w), hurt = up && s.spoiled.includes(w); return { k: w, x: X[w], y: 30, v: nm(w), pic: PIC[w], tap: "n:" + w, lbl: `Act for ${nm(w)}`, sub: !up ? (code ? "not running" : "moved out") : hurt ? (w === s.who ? "your turn, " : "") + (code ? "spoiled" : w === s.who ? "ruined" : "things ruined") : w === s.who ? "your turn" : code ? "running" : "at home", cls: !up ? "dim" : hurt ? "bad" : w === s.who ? "on" : "seen" }; }),
          { k: "K", x: 180, y: on ? 152 : 114, v: on ? (code ? "kernel" : "Caretaker") : code ? "no kernel" : "no caretaker", ...(on && !code ? { pic: "worker", lab: "right" } : { box: true, bw: 150 }), cls: !on ? "dim" : s.kernel ? "on" : "" }, ...W.map(w => ({ k: "_" + w, x: X[w], y: 88, v: "", hide: true }))],
          edges: on ? W.map(w => ({ a: "_" + w, b: "K", cls: s.kernel && w === s.who ? "on" : s.alive.includes(w) ? "" : "dim" })) : [],
          msgs: s.msg && on ? [{ k: s.said.length + s.msg, a: s.msg === "ask" ? "_" + s.who : "K", b: s.msg === "ask" ? "K" : "_" + s.who, v: s.msgv[code ? 1 : 0], stop: .5 }] : [] },
        { t: "vars", k: "v", more: true, items: [[code ? "CPU mode" : "All keys", !on ? (code ? "none, all allowed" : "everyone") : code ? (s.kernel ? "kernel" : "user") : "caretaker", s.kernel ? "on" : ""], ["Result", a || "…"]] },
        { t: "grid", k: "g", can: code ? "Press a page to write to it" : "Press a locker to go for it", cap: code ? "Memory pages, and who owns each" : "Lockers, and whose they are", cells: [0, 3].map(r => [0, 1, 2].map(c => { const i = r + c, p = s.pages[i], t = p ? nm(p) : "free"; return { v: `${code ? i : i + 1}: ${t}`, tap: "p:" + i, lbl: `${code ? "Write to page " + i : "Go for locker " + (i + 1)}, ${t}`, cls: i === s.hot ? (s.crash ? "wait" : "on") : p ? "" : "dim" }; })) },
        { t: "cells", k: "f", more: true, cap: code ? "Files on the disk, and who owns each" : "In the storeroom", items: Object.keys(FILES).map(f => ({ pic: !code && { song: "bike", level: "tent" }[f] || undefined, v: code ? f : THING[f], sub: code ? FILES[f] : HOME[FILES[f]] + "'s", tap: "f:" + f, lbl: `${code ? "Open" : "Get"} the ${code ? f : THING[f]}, ${nm(FILES[f])}`, cls: s.file === f ? "on" : "" })) },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "With a caretaker: be told \"all taken\", then get someone a locker after all", c: "With a kernel: get \"no memory left\", then make a later mmap succeed" },
        hint: { e: "Keep asking until all six are taken. Then think: when does a locker become free again?", c: "Call mmap until no page is free. When does the kernel get a page back?" }, how: { e: "Omar asks until all six lockers are taken and the answer is no. Mia moves in again, then Omar's flat is flooded. Now Omar's lockers are free, so Mia gets one.", c: "<code>browser</code> calls <code>mmap</code> until no page is free. Then it crashes, and the kernel takes its pages back. So the next <code>mmap</code>, by <code>music</code>, works." },
        ok: x => { const L = x.s.said, i = L.indexOf("no memory left"); return x.inp.kernel === "on" && i >= 0 && x.s.last === "mmap" && /^page/.test(L[L.length - 1]) && L.length - 1 > i; }, by: { acts: ["mmap", "mmap", "mmap", "mmap", "mmap", "n:music", "start", "n:browser", "crash", "n:music", "mmap"] } },
      { n: { e: "Without a caretaker: let one person ruin the things of both others", c: "Without a kernel: let one program spoil the data of both others" },
        hint: { e: "Under \"The same day\", choose \"Without one\". Now no locker has a lock. Whose are 1, 2 and 3?", c: "Choose \"Without one\". Nothing checks a write now. Whose pages are 0, 1 and 2?" }, how: { e: "Mia puts things into lockers 2 and 3. Nothing is locked, so both open, and the things of Omar and Lena get ruined. With a caretaker, Mia would have had to leave.", c: "<code>music</code> writes to pages 1 and 2. Nothing checks it, so the data of <code>browser</code> and <code>game</code> is overwritten." },
        ok: x => x.inp.kernel === "off" && x.s.alive.length === 3 && x.s.spoiled.length === 2 && new Set(x.s.pages.filter(Boolean)).size === 1, by: { inp: { kernel: "off", first: DAY }, acts: ["p:1", "p:2"] } },
      { n: { e: "With a caretaker: get three \"no\"s from the storeroom, and still be at home", c: "With a kernel: be refused three times, and still be running" },
        hint: { e: "Look at \"In the storeroom\": whose things are there? Asking for something breaks no rule.", c: "Look at \"Files on the disk\": who owns each? A call that is refused doesn't end the program." }, how: { e: "Omar asks for the bike, the tent and the bike again. They belong to Mia and Lena, so the answer is no each time. But asking breaks no rule, so Omar can stay.", c: "<code>browser</code> opens files of <code>music</code> and <code>game</code> three times. <code>open</code> returns an error each time, and the program runs on." },
        ok: x => x.inp.kernel === "on" && x.s.alive.includes(x.s.who) && x.s.said.filter(v => v === "permission denied").length >= 3, by: { acts: ["f:song", "f:level", "f:song"] } },
    ],
    think: ["For anything a program does, ask: does it only touch <b>its own</b> things? If not, it has to ask the kernel.", "Asking and getting \"no\" is an error your program can handle. Breaking in ends the program.", "When many share something, one place must keep the list. Otherwise two of them will take the same thing."],
    life: ["One browser tab crashes, and the music plays on: each runs in its own process.", "\"Allow this app to use the camera?\" The app can't reach the camera itself. The system does it, if you agree.", "A \"segmentation fault\" message means that a program touched memory that wasn't its own."],
    map: [["A tenant in their own flat", "A program in user mode"], ["The caretaker with all the keys", "The kernel, in kernel mode"], ["Asking the caretaker", "A system call, such as <code>mmap</code> or <code>open</code>"], ["Lockers", "Pages of memory"], ["Things in the storeroom", "Files on a disk"], ["Forcing a lock and being thrown out", "A segmentation fault"], ["Walls that keep the water in", "Isolation between processes"]],
    limit: "This is a small model: real computers have millions of pages, and the kernel shares out CPU time and devices as well. The day without a kernel is made extra careless, but early home computers really had nothing to stop one program from breaking another.",
    pre: `W = ["music", "browser", "game"]
FILES = {"song": "music", "mail": "browser", "level": "game"}
def go(k, first, acts):
    on, said, who = type(k).__name__ == "Kernel", [], None
    def do(key):
        nonlocal who
        kind, _, arg = key.partition(":")
        if kind == "n": who = arg; return
        if kind == "start":
            if who in k.alive: return
            if on: k.alive.append(who)
            else: k.__init__(W, FILES)
            return
        if who not in k.alive: return
        if kind == "calc": r = str(2 + 2)
        elif kind == "mmap": r = k.syscall(who, "mmap") if on else k.next_page(who)
        elif kind == "f": r = k.syscall(who, "open", arg) if on else k.open(who, arg)
        elif kind == "p": r = k.write(who, int(arg))
        else: r = k.end(who)
        said.append(r)
    for w, key in first:
        if not k.alive: break
        who = w; do(key)
    if not on and not k.alive: k.__init__(W, FILES)
    if k.alive and who not in k.alive: who = k.alive[0]
    for a in acts: do(a)
    return [k.alive, k.pages, sorted(getattr(k, "spoiled", [])), said]`,
    py: (inp, acts) => `go(${inp.kernel === "on" ? "Kernel" : "NoKernel"}(W, FILES), ${JSON.stringify(inp.first)}, ${JSON.stringify(acts)})`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== os.process ====
// Processes and threads: cooks who share one kitchen, or each have a kitchen of their own. Who sees a change, and who survives a crash?
(() => {
  const NAMES = ["Ana", "Ben", "Cho", "Dev", "Eli", "Fay", "Gus", "Hal", "Ivy", "Jon", "Kai", "Leo"], MAXP = 3, MAXW = 6;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], cd = x => `<code>${x}</code>`, egg = n => n + (n === 1 ? " egg" : " eggs");
  const all = s => s.procs.flatMap(p => Object.keys(p.threads)), home = (s, w) => s.procs.find(p => w in p.threads);
  const ask = (s, k, q) => { if (!s.quiz || s.asked.includes(k)) return null; s.asked.push(k); return q; };
  // the next helper: the first name in the list that nobody is using
  const name = s => { while (all(s).includes(NAMES[s.next % NAMES.length])) s.next++; return NAMES[s.next++ % NAMES.length]; };
  // three numbers to choose from, the right one among them
  const nums = (right, other) => { const L = [...new Set([right, other, right + 1, right - 1])].filter(x => x >= 0).slice(0, 3).sort((a, b) => a - b); return { opts: L.map(String), a: L.indexOf(right) }; };

  function doIt(s, key, add) {
    const [kind, arg] = key.split(":"), who = s.who, p = home(s, who); s.hot = s.from = ""; s.dead = []; s.log = s.log.concat([[kind, all(s).length]]);
    if (kind === "w") {
      const q = home(s, arg); if (!q) return add(null, s, `${arg} isn't here any more. Press someone who is still cooking.`, `${cd(arg)} has ended. Press a thread that's still there.`);
      s.who = arg; const m = Object.keys(q.threads).filter(x => x !== arg);
      return add(null, s, `Now you are ${arg}, in kitchen ${q.pid}. ${m.length ? `${and(m)} ${m.length > 1 ? "share" : "shares"} the eggs with you.` : "Nobody shares your eggs."}`, `Now you are thread ${cd(arg)} of process ${q.pid}. ${m.length ? `It shares its memory with ${and(m.map(cd))}.` : "It's the only thread there."}`);
    }
    if (kind === "new") {
      if (all(s).length) return add(null, s, "Someone is still cooking. Act for them, or start a fire first.", "A process is still running. Go on with that one.");
      const n = name(s); s.pid++; s.procs.push({ pid: s.pid, eggs: s.start, threads: { [n]: 0 } }); s.who = n; s.hot = "m" + s.pid;
      return add([3, 4], s, `Kitchen ${s.pid} opens, with ${egg(s.start)} and one cook, ${n}. What burnt in the old kitchens is gone.`, `Process ${s.pid} starts with fresh memory and one thread, ${cd(n)}. Nothing is left of what earlier processes kept in memory.`);
    }
    if (!p) return add(null, s, "Nobody is cooking. Press \"Open a kitchen\" first.", "No process is running. Start one first.");
    const mates = Object.keys(p.threads).filter(x => x !== who), rest = s.procs.filter(x => x !== p), far = rest.flatMap(x => Object.keys(x.threads));
    if (kind === "egg") {
      if (!p.eggs) return add([14], s, `Kitchen ${p.pid} has no eggs left for anyone. ${rest.some(x => x.eggs) ? "The eggs next door are out of reach." : "Shared things run out for everyone at once."}`, `${cd("eggs")} is 0 in process ${p.pid}, so nothing changes. ${rest.some(x => x.eggs) ? "Another process has its own number, which can't be used from here." : "Every thread in it sees the same 0."}`);
      const near = mates[0], away = rest[rest.length - 1], q = near ? ask(s, "share", { q: { e: `${who} takes one of the ${egg(p.eggs)}. How many does ${near} see on the shelf then?`, c: `${who} runs eggs -= 1, and eggs was ${p.eggs}. What does ${near}, a thread of the same process, read then?` }, ...nums(p.eggs - 1, p.eggs), why: { e: "There is only one shelf in a kitchen, and everybody in it uses that one.", c: "Threads of one process share its memory. There's only one variable, not one for each thread." } })
        : away ? ask(s, "apart", { q: { e: `${who} takes an egg in kitchen ${p.pid}. How many are left in kitchen ${away.pid}, which has ${egg(away.eggs)} now?`, c: `${who} runs eggs -= 1 in process ${p.pid}. What is eggs in process ${away.pid} then? It's ${away.eggs} now.` }, ...nums(away.eggs, away.eggs - 1), why: { e: "The kitchens only started out alike. Since then, each has its own shelf.", c: "A forked process has its own copy. The two numbers were equal once, but they aren't linked." } }) : null;
      p.eggs--; p.threads[who]++; s.hot = "m" + p.pid;
      return add([14, 15, 16], s, `${who} takes an egg. ${near ? `${and(mates)} ${mates.length > 1 ? "find" : "finds"} one egg less too, without a word being said.` : `Only ${who} uses this shelf.`} ${away ? `The ${rest.length > 1 ? "shelves in the other kitchens haven't" : "shelf in the other kitchen hasn't"} changed.` : `${who}'s own notes say how many ${who} took, and nobody else reads those.`}`,
        `${who} runs ${cd("eggs -= 1")}. ${near ? `Every thread of process ${p.pid} now reads ${p.eggs}: it's the same variable.` : `Process ${p.pid} now has ${p.eggs}.`} ${cd("used")} is a local variable on ${who}'s own <b>stack</b>${away ? ", and other processes keep their own numbers" : ""}.`, q);
    }
    if (kind === "thread" || kind === "fork") {
      if (all(s).length >= MAXW || kind === "thread" && Object.keys(p.threads).length >= 3 || kind === "fork" && s.procs.length >= MAXP) return add(null, s, "That's as many as fit in this picture. Start a fire to make room.", "This picture holds three processes, with up to three threads each and six in all. End some first.");
      const n = name(s);
      if (kind === "thread") {
        p.threads[n] = 0; s.hot = "t" + n;
        return add([7], s, `${n} joins ${who} in the same kitchen. That's quick: nothing has to be built or copied, only a fresh page for ${n}'s own notes.`, `A new thread gets only its own stack and registers. Memory and open files are those of process ${p.pid}.`);
      }
      s.pid++; const c = { pid: s.pid, eggs: p.eggs, threads: { [n]: p.threads[who] } }; s.procs.push(c); s.hot = "t" + n; s.from = "m" + p.pid;
      return add([10, 11], s, `${n} gets a new kitchen, built just like ${who}'s, with ${egg(c.eggs)} and a copy of ${who}'s notes. The two only look alike: from now on they are separate.`, `${cd("fork()")} copies the process with <b>only the calling thread</b>: ${cd(n)} is a copy of ${cd(who)}. Memory pages are really copied only when one side writes (copy-on-write).`);
    }
    // crash
    const q = ask(s, "crash", { q: { e: `${who} starts a fire in kitchen ${p.pid}. Who has to stop cooking?`, c: `Thread ${who} of process ${p.pid} crashes. Which threads end?` }, opts: [...new Set([who, and([who, ...mates].sort()), and(all(s).sort())])].concat("Nobody").slice(0, 4), a: mates.length ? 1 : 0, why: { e: `A fire empties the whole room. ${far.length ? "But it stops at the wall." : "Everybody was in the same room, so nobody is left."}`, c: `The memory may be damaged, and all its threads use it. So the system ends the whole process${far.length ? ", but no other." : "."}` } });
    s.procs = rest; s.dead = s.dead.concat([[p.pid, [who, ...mates].sort()]]).slice(-1); if (rest.length) s.who = far[0];
    return add([19], s, `${who} starts a fire in kitchen ${p.pid}. ${mates.length ? `${and(mates)} did nothing wrong, but ${mates.length > 1 ? "they were" : "was"} in the same kitchen, so it's over for ${mates.length > 1 ? "them" : "both"}.` : `Only ${who} was in there.`} ${far.length ? `${and(far)} next door ${far.length > 1 ? "cook" : "cooks"} on behind the wall.` : "Now nobody is cooking at all."}`,
      `${mates.length ? `${who} crashes, for example with a segmentation fault. That ends process ${p.pid} with ${mates.length > 1 ? `all its ${mates.length + 1} threads` : "both its threads"}.` : `Process ${p.pid} ends with its only thread.`} ${far.length ? `${and(far.map(cd))} ${far.length > 1 ? "live in other processes" : "lives in another process"} and ${far.length > 1 ? "run" : "runs"} on.` : "No process is left."}`, q);
  }
  const outOf = s => s.procs.map(p => [p.pid, p.eggs, p.threads]);
  const START = [["Ana", "thread"], ["Ben", "egg"], ["Ana", "fork"], ["Cho", "egg"], ["Ben", "crash"]];

  PLAY({
    id: "os.process",
    name: { e: "One big kitchen, or a kitchen for each cook?", c: "Threads in one process, or more processes" },
    aim: { e: "See what cooks in one kitchen share, and what a wall between two kitchens protects.", c: "See what threads share, and why a crash never leaves its own process." },
    link: { e: "A kitchen is a process, and the cooks in it are its threads. The shelf is the memory they share, the notes are each thread's own stack. A fire is a crash.", c: "Threads of one process use the same memory, so a change or a crash counts for all of them. <code>fork()</code> makes a second process with a copy of its own." },
    story: { e: "Ana cooks alone and needs help. A helper can come into the same kitchen, or get a new one next door.", c: "A <b>process</b> has its own memory. Its <b>threads</b> share that memory, but each has its own stack." },
    task: { e: "Find out who shares the eggs, and who has to leave when a kitchen burns.", c: "Find out who sees a change, and which threads end in a crash." },
    press: { e: "Press a cook to act for them.", c: "Press a thread to act as that thread." },
    watch: { e: "The shelf with the eggs in each kitchen. When one cook takes an egg, for whom does the number change?", c: "The value of <code>eggs</code> in each process. When one thread changes it, who reads the new value?" },
    got: { e: "Cooks in one kitchen share one shelf: each sees every change at once, but one fire drives them all out. A kitchen of your own costs more to set up, but then neither changes nor fires get through the wall.", c: "Threads of one process use the same memory: a change by one counts for all, and so does a crash. A second process costs more to start, but it has its own memory, and a crash in the first one doesn't reach it." },
    quiz: { q: { e: "A new helper bakes great cakes, but starts a fire now and then. Where should this helper work?", c: "A text editor runs plug-ins that other people wrote, and some of them crash. How should it run them?" },
      opts: [{ e: "With you, but with notes of their own", c: "As threads, each with its own stack" }, { e: "In a kitchen of their own", c: "Each in a process of its own" }, { e: "With you, to save the cost of a kitchen", c: "As threads, because they start faster" }], a: 1,
      why: { e: "A fire stops at the wall, so everyone else cooks on. Notes of their own wouldn't help, because the fire is in the room. And a finished cake can be handed over at the door.", c: "A crash ends only its own process, so the editor runs on and your text is safe. A stack of its own doesn't help a thread: all threads end together. The price: editor and plug-in have to send each other messages." } },
    start: { eggs: 6, first: START },
    inputs: [{ k: "eggs", n: { e: "Eggs at the start", c: "eggs at the start" }, t: "num", min: 1, max: 9 }],
    turn: { inp: { eggs: 4, first: [["Ana", "fork"], ["Ben", "thread"], ["Cho", "egg"], ["Ana", "egg"], ["Ben", "crash"]] }, e: "This time Ben gets a kitchen next door, and Cho helps in there. Who shares the eggs now?", c: "This time Ana forks first, and the new process gets a second thread. Who shares eggs now?" },
    tries: [
      { n: { e: "Everyone in one kitchen", c: "Three threads" }, inp: { eggs: 6, first: [["Ana", "thread"], ["Ana", "thread"], ["Ben", "egg"], ["Cho", "egg"], ["Ben", "crash"]] } },
      { n: { e: "A kitchen for each", c: "Three processes" }, inp: { eggs: 6, first: [["Ana", "fork"], ["Ana", "fork"], ["Ben", "egg"], ["Cho", "egg"], ["Ben", "crash"]] } },
    ],
    random(r) { const add = () => r() < .5 ? "thread" : "fork", any = L => L[Math.floor(r() * L.length)]; return { eggs: 1 + Math.floor(r() * 9), first: [["Ana", add()], [any(["Ana", "Ben"]), add()], [any(["Ana", "Ben", "Cho"]), "egg"], [any(["Ana", "Ben", "Cho"]), "egg"], [any(["Ben", "Cho"]), r() < .6 ? "crash" : "egg"]] }; },
    hint: { e: "Press a cook to act for them. Then use the buttons under the picture. <b>Details</b> adds a button for taking an egg.", c: "Press a thread to act as that thread. Then use the buttons under the picture. <b>Details</b> adds <code>use_egg</code>." },
    code: R`class Process:
    def __init__(self, pid, memory, threads):
        self.pid, self.memory = pid, memory
        self.threads = threads     # name -> its own stack

    def new_thread(self, name):    # shares self.memory
        self.threads[name] = {"used": 0}

    def fork(self, who, name, pid):       # a copy of memory
        stack = dict(self.threads[who])   # and of one stack
        return Process(pid, dict(self.memory), {name: stack})

    def use_egg(self, who):
        if self.memory["eggs"] > 0:
            self.memory["eggs"] -= 1     # all threads see it
            self.threads[who]["used"] += 1   # private

    def crash(self, running):    # any thread ends them all
        running.remove(self)`,
    run({ eggs, first }, add) {
      const s = { start: eggs, who: "Ana", pid: 1, next: 1, procs: [{ pid: 1, eggs, threads: { Ana: 0 } }], hot: "", from: "", dead: [], asked: [], log: [], quiz: true };
      add([3, 4], s, `Ana works alone, with ${egg(eggs)} on the shelf. The shelf belongs to the kitchen, the notes belong to Ana.`, `Process 1 has one thread, ${cd("Ana")}. ${cd("eggs")} lives in the memory of the process, ${cd("used")} on Ana's own stack.`);
      for (const [w, k] of first) { if (!home(s, w)) continue; s.who = w; doIt(s, k, add); }
      s.quiz = false; s.hot = s.from = ""; s.dead = []; s.log = []; const left = all(s);
      add(null, s, left.length ? `${and(left)} ${left.length > 1 ? "are" : "is"} still cooking. So cooks in one kitchen share the eggs, but also the fire. A wall between two kitchens keeps both apart.` : "One fire was enough, because everyone was in the same kitchen. They shared the eggs, so they also shared the fire.", left.length ? `${and(left.map(cd))} still ${left.length > 1 ? "run" : "runs"}. Threads share memory and crashes, separate processes share neither.` : "One crash ended every thread, because they were all in one process.");
      return outOf(s);
    },
    act: (s, key, add) => doIt(s, key, add),
    acts(s) {
      const p = home(s, s.who); if (!p) return [{ k: "new", n: { e: "Open a kitchen", c: "Start a process" }, ic: "plus" }];
      const n = all(s).length; return [{ k: "egg", more: true, n: { e: "Take an egg", c: "use_egg" }, ic: "minus", off: !p.eggs }, { k: "crash", n: { e: "Start a fire", c: "crash" }, ic: "fire" }, { k: "thread", n: { e: "Help in here", c: "new_thread" }, ic: "plus", off: n >= MAXW || Object.keys(p.threads).length > 2 }, { k: "fork", n: { e: "Help next door", c: "fork" }, ic: "copy", off: n >= MAXW || s.procs.length >= MAXP }];
    },
    draw(s, { code }) {
      return [{ t: "buckets", cols: [...s.procs.map(p => ({ n: code ? `Process ${p.pid}` : `Kitchen ${p.pid}`, cls: s.who in p.threads ? "on" : "", items: [{ k: "m" + p.pid, pic: code ? undefined : "egg", v: code ? `eggs = ${p.eggs}` : egg(p.eggs), sub: code ? "process memory" : "shelf for all", cls: s.hot === "m" + p.pid || s.from === "m" + p.pid ? "seen" : "" },
        ...Object.entries(p.threads).map(([w, used]) => ({ k: "t" + w, pic: code ? undefined : "cook", v: w + (w === s.who ? " (you)" : ""), sub: code ? `stack: used = ${used}` : `notes: took ${used}`, tap: "w:" + w, lbl: `Act as ${w}`, cls: w === s.who ? "on" : s.hot === "t" + w ? "seen" : "" }))] })),
      ...s.dead.map(([pid, L]) => ({ n: code ? `Process ${pid}` : `Kitchen ${pid}`, pic: code ? undefined : "fire", cls: "bad", items: L.map(w => ({ k: "x" + w, pic: code ? undefined : "cook", v: w, sub: code ? "ended" : "had to leave", cls: "dim" })) }))] }];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Get four cooks working. Then start one fire, so that three of them cook on", c: "Run four threads. Then crash one, so that the other three run on" },
        hint: { e: "In which kitchen must the fire start, so that only one cook has to leave?", c: "Which process must crash, so that only one thread ends?" }, how: { e: "It puts three cooks into one kitchen and Fay alone next door. The fire starts at Fay's, so only Fay has to leave. The wall protects the other three.", c: "Three threads run in one process, Fay alone in another. Fay crashes, so only that process ends. The other one has its own memory." },
        ok: x => { const L = x.s.log, e = L[L.length - 1]; return !!e && e[0] === "crash" && e[1] === 4 && all(x.s).length === 3; }, by: { acts: ["thread", "thread", "fork", "w:Fay", "crash"] } },
      { n: { e: "Run three kitchens with three different numbers of eggs", c: "Run three processes with three different values of eggs" },
        hint: { e: "A new kitchen gets as many eggs as yours has at that moment. \"Take an egg\" changes that number.", c: "A fork copies eggs as it is at that moment. Use <code>use_egg</code> in between." }, how: { e: "Each new kitchen starts with as many eggs as Cho has just then. Cho takes an egg after each one, so in the end the kitchens have 2, 4 and 3.", c: "Each fork copies the value of that moment. After each one, Cho runs <code>eggs -= 1</code>, so the three processes end with 2, 4 and 3." },
        ok: x => x.s.procs.length === 3 && new Set(x.s.procs.map(p => p.eggs)).size === 3, by: { acts: ["fork", "egg", "fork", "egg"] } },
      { n: { e: "Get three cooks to share one shelf, use it up together, and let each take at least one egg", c: "One process, three threads: use up eggs, with used ≥ 1 in every stack" },
        hint: { e: "All three must be in one kitchen. Press another cook before you press \"Take an egg\" again.", c: "All three must be in one process. Press another thread before you use <code>use_egg</code> again." }, how: { e: "Dev and Eli join Cho, so all three use one shelf with 4 eggs. Cho takes 2, Dev 1 and Eli 1. Then the shelf is empty for all of them.", c: "Dev and Eli are new threads in Cho's process, so there is one <code>eggs</code> with 4. Cho uses 2, Dev 1, Eli 1, and then every thread reads 0." },
        ok: x => x.s.procs.length === 1 && x.s.procs[0].eggs === 0 && Object.keys(x.s.procs[0].threads).length === 3 && Object.values(x.s.procs[0].threads).every(v => v > 0), by: { acts: ["thread", "thread", "egg", "egg", "w:Dev", "egg", "w:Eli", "egg"] } },
    ],
    think: ["Ask two questions: must they <b>share</b> a lot of data? And may one <b>crash</b> take the others down?", "Lots of sharing: threads. Must survive each other: processes.", "Sharing has a price. Two threads that change the same thing at the same time need rules (locks).", "Separate processes can still work together, but they have to send messages."],
    life: ["Browsers put websites in separate processes, so a crashed tab doesn't take the others down.", "Games often draw, compute and play sound in threads, because all of them need the same world.", "Python's <code>multiprocessing</code> starts processes to use several CPU cores for heavy calculation."],
    map: [["A kitchen", "A process"], ["The eggs on the shelf", "Memory of the process (heap, global variables)"], ["A cook", "A thread"], ["A cook's own notes", "The stack of that thread"], ["Building a second kitchen just like the first", "<code>fork()</code>"], ["A fire empties the whole kitchen", "A crash in one thread ends the process"]],
    limit: "Building a kitchen takes weeks, while forking a process takes far less than a second. In Unix, the new process often loads another program right away (<code>exec</code>), and the old one must collect its result later (<code>wait</code>). This model leaves out both. A crash here means one like a segmentation fault: an ordinary Python error in a helper thread ends only that thread.",
    pre: `NAMES = ${JSON.stringify(NAMES)}
def play(eggs, first, acts):
    running, who, pid, nxt = [Process(1, {"eggs": eggs}, {"Ana": {"used": 0}})], "Ana", 1, 1
    home = lambda w: next((p for p in running if w in p.threads), None)
    everyone = lambda: [w for p in running for w in p.threads]
    def do(key):
        nonlocal who, pid, nxt
        kind, _, arg = key.partition(":")
        if kind == "w":
            if home(arg): who = arg
            return
        def fresh():
            nonlocal nxt
            while NAMES[nxt % len(NAMES)] in everyone(): nxt += 1
            nxt += 1
            return NAMES[(nxt - 1) % len(NAMES)]
        if kind == "new":
            if everyone(): return
            name = fresh()
            pid += 1; who = name
            running.append(Process(pid, {"eggs": eggs}, {name: {"used": 0}})); return
        p = home(who)
        if not p: return
        if kind == "egg": p.use_egg(who)
        elif kind == "crash":
            p.crash(running)
            if running: who = everyone()[0]
        elif len(everyone()) >= ${MAXW} or (kind == "thread" and len(p.threads) >= 3) or (kind == "fork" and len(running) >= ${MAXP}): return
        else:
            name = fresh()
            if kind == "thread": p.new_thread(name)
            else: pid += 1; running.append(p.fork(who, name, pid))
    for w, k in first:
        if home(w): who = w; do(k)
    for a in acts: do(a)
    return [[p.pid, p.memory["eggs"], {t: s["used"] for t, s in p.threads.items()}] for p in running]`,
    py: (inp, acts) => `play(${inp.eggs}, ${JSON.stringify(inp.first)}, ${JSON.stringify(acts)})`,
    out: R => outOf(R.steps[R.steps.length - 1].s),
  });
})();
// ==== os.ipc ====
// Two processes that can't look into each other: a pipe, shared memory or a signal, first without an agreement and then with one.
(() => {
  const WORDS = ["MILK", "EGGS", "TEA", "HAM", "RICE", "PLUM"], SIZE = 6, TAKE = 3, cd = x => `<code>${x}</code>`, many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const DAY = { pipe: ["w", "w", "r", "r"], shared: ["a", "b", "a", "b"], locked: ["a", "b", "a", "b", "b"], signal: ["n", "t", "n", "j"] };
  const PIPE = R`class Pipe:
    def __init__(self, size):
        self.size, self.closed = size, False
        self.buf = ""      # kept by the kernel, limited
        self.rest = ""     # not empty: the writer waits

    def write(self, data):
        self.rest += data
        self.fill()

    def fill(self):
        room = self.size - len(self.buf)
        self.buf += self.rest[:room]
        self.rest = self.rest[room:]

    def read(self, n):
        if not self.buf:              # "" means: the end
            return "" if self.closed else "wait"
        data, self.buf = self.buf[:n], self.buf[n:]
        self.fill()
        return data`;
  const SRC = {
    pipe: [PIPE, PIPE + R`

def whole_words(stream):       # "/" ends each word
    return stream.split("/")[:-1]`],
    shared: [R`# Two processes run this on the same page of memory.
# At each yield, the other one may go on.
def add_one(page):
    while True:
        copy = page["milk"]
        yield "read"
        page["milk"] = copy + 1
        yield "wrote"`, R`# Two processes run this on the same page of memory.
# At each yield, the other one may go on.
def add_one(page):
    while True:
        while page["locked"]:
            yield "waits"
        page["locked"] = True    # test and set: one step
        copy = page["milk"]
        yield "read"
        page["milk"] = copy + 1
        page["locked"] = False
        yield "wrote"`],
    signal: ["", ""],
  };
  const server = body => R`class Server:
    def __init__(self, jobs):
        self.jobs, self.done, self.lost = jobs, [], []
        self.running = self.alive = True

    def new_job(self, job):
        if self.running:
            self.jobs.append(job)

    def work(self):                  # finish one job
        self.done.append(self.jobs.pop(0))
        if not self.running and not self.jobs:
            self.alive = False       # a clean exit

    def sigkill(self):       # the kernel does it, not us
        self.alive = False
        self.lost, self.jobs = self.jobs, []

` + body;
  SRC.signal = [server(R`    def sigterm(self):       # no handler: the default
        self.sigkill()`), server(R`    def sigterm(self):               # our handler
        self.running = False         # take nothing new
        self.alive = bool(self.jobs) # no jobs: exit now`)];
  const firstOf = inp => inp.first || DAY[inp.mode === "shared" && inp.rule === "yes" ? "locked" : inp.mode];
  // which story this run tells, for the start and the end card
  const scene = inp => { const L = firstOf(inp), rule = inp.rule === "yes"; return inp.mode === "pipe" ? L.includes("c") ? "close" : rule ? "mark" : "pipe" : inp.mode === "shared" ? rule ? "pen" : "board" : L.includes("k") ? "power" : rule ? "bell" : "alarm"; };
  const ask = (s, k, q) => { if (!s.quiz || s.asked.includes(k)) return null; s.asked.push(k); return q; };
  const whole = s => s.got.join("").split("/").slice(0, -1), text = L => L.map(x => x.v).join("");

  const DO = {
    pipe(s, key, add, rule) {
      const fill = () => { const n = Math.min(SIZE - s.buf.length, s.rest.length); s.buf.push(...s.rest.splice(0, n)); return n; };
      s.ben = s.ana = ""; s.fresh = -1;
      if (key === "a") key = "w"; if (key === "b") key = "r";
      if (key === "z") { if (!s.closed) return add(null, s, "This tube is still open. Go on with it.", "This pipe is still open. Go on with it."); Object.assign(s, FRESH.pipe(), { id: s.id }); return add([3, 4, 5], s, "They put up a new tube and start a new list.", "A new pipe is made, with an empty buffer and both ends open."); }
      if (key === "w" || key === "c") {
        if (s.closed) return add(null, s, "Ana's end is closed, so nothing more can go in. Press Ben to take out what's left.", "The write end is closed. Only reading is still possible.");
        if (s.rest.length) { s.ana = "wait"; return add(null, s, "Ana can't do anything else now, with both hands full. Only Ben can help, by taking tiles out.", "The writer is blocked inside its last " + cd("write()") + ". Only a " + cd("read()") + " can wake it."); }
        if (key === "c") { s.closed = true; return add(null, s, `Ana closes the tube at that end. ${s.buf.length ? "What's inside stays there for Ben, and after that it's clear that nothing more is coming." : "It's empty, so Ben's next try will show that nothing more is coming."}`, `The writer closes its end. ${s.buf.length ? "The bytes in the buffer stay readable. After them," : "The buffer is empty, so"} ${cd("read()")} returns an empty string: end of file.`); }
        const w = WORDS[(s.from + s.next++) % WORDS.length] + (rule ? "/" : ""), room = SIZE - s.buf.length, over = w.length > room;
        const q = over ? ask(s, "full", { q: { e: `Ana sends ${w}, ${w.length} tiles. ${room ? `The tube only has room for ${room}` : "The tube is full"}. What happens?`, c: `The writer writes ${w}, but ${room ? `only ${many(room, "byte")}` : "no byte"} of the pipe ${room > 1 ? "are" : "is"} free. What happens?` }, opts: [{ e: "The tiles that don't fit are lost", c: "The rest is thrown away" }, { e: "The tube gets longer", c: "The buffer grows" }, { e: "Ana has to stand and wait", c: "The writer is blocked" }], a: 2, why: { e: "The tube can't stretch, and nothing gets lost. So the quick one has to wait for the slow one.", c: "A pipe has a fixed size and drops nothing. A full pipe slows the writer down to the speed of the reader." } }) : null;
        s.rest = [...w].map(v => ({ v, k: s.id++ })); fill(); if (s.rest.length) s.ana = "wait";
        return add([8, 9, 12, 13, 14], s, `Ana pushes in ${w}, one letter per tile. ${s.rest.length ? `The tube is full, so Ana is left standing there with ${text(s.rest)}.` : rule ? "The / tile at the end is their agreement: here a word ends." : "Then Ana goes on with the day. Ben doesn't have to be there."}`, `${cd("write()")} copies the bytes into the kernel's buffer. ${s.rest.length ? `It's full, so the writer is <b>blocked</b> with ${many(s.rest.length, "byte")} left.` : `They fit, so the writer carries on${rule ? `. ${cd("/")} marks the end of the message.` : " without waiting for the reader."}`}`, q);
      }
      if (!s.buf.length) { if (s.closed) { s.eof = true; return add([17, 18], s, "Nothing comes, and Ana's end is closed. So Ben can stop waiting: that was all.", `The buffer is empty and the write end closed, so ${cd("read()")} returns an empty string. That's how a reader knows it's the end.`); } s.ben = "wait"; return add([17, 18], s, "The tube is empty, so Ben stands and waits. There's no way to know if Ana is slow or has forgotten.", `An empty pipe that's still open: a real ${cd("read()")} would <b>block</b> here until bytes arrive.`); }
      const W0 = i => WORDS[(s.from + i) % WORDS.length], data = text(s.buf.slice(0, TAKE)), first = s.asked.includes("first"), was = s.rest.length;
      const q = s.buf.length >= TAKE ? ask(s, first ? "second" : "first", { q: { e: `Ben takes ${TAKE} tiles${first ? " again" : ""}. What does Ben hold?`, c: `The reader calls read(${TAKE})${first ? " again" : ""}. What does it get?` }, opts: first ? [data[0], data, W0(1)] : [W0(0), W0(1).slice(0, TAKE), data], a: first ? 1 : 2, why: first ? { e: "Ben gets the next three tiles, whichever words they belong to. The tube doesn't know where a word ends.", c: "A pipe is a stream of bytes. One read can hold the end of one message and the start of the next." } : { e: "First in, first out, and three tiles are three tiles, even if the word has four.", c: `${`read(${TAKE})`} takes at most ${TAKE} bytes from the front, even if that cuts a message in two.` } }) : null;
      s.buf.splice(0, TAKE); s.got.push(data); s.fresh = s.got.length - 1; fill(); if (s.rest.length) s.ana = "wait";
      const free = was && !s.rest.length, W = whole(s), full = rule && data.includes("/") ? W[W.length - 1] : "";
      add([17, 19, 20, 12, 13, 14, 21], s, `Ben gets ${data}. ${full ? `The / shows that ${full} is complete${free ? ", and Ana's last tiles slide in, so Ana is free again" : ""}.` : was && !s.rest.length ? "That makes room: Ana's last tiles slide in, and Ana is free again." : was ? "That makes some room, but Ana is still holding tiles." : rule ? "Ben keeps the tiles until a / shows that a word is complete." : "Nothing on the tiles tells Ben where one word ends and the next begins."}`,
        `${cd(`read(${TAKE})`)} returns ${cd(data)}. ${full ? `The ${cd("/")} tells the reader that ${full} is complete${free ? ", and the writer's last bytes now fit, so it's woken up" : ""}.` : was && !s.rest.length ? "The freed space takes the writer's last bytes, so it's woken up." : was ? "Some more bytes fit, but the writer is still blocked." : rule ? `The reader collects bytes until it finds a ${cd("/")}. This is called framing.` : "Without framing, the reader can't tell where a message ends."}`, q);
    },
    shared(s, key, add, rule) {
      const n = key, me = n === "a" ? "Ana" : "Ben", o = n === "a" ? "b" : "a", other = o === "a" ? "Ana" : "Ben", mine = s.copy[n]; s.hot = n; s.wait = ""; s.wiped = 0;
      if (mine === null) {
        if (rule && s.lock) { s.wait = s.waited = n; return add([5, 6], s, `${other} has the only pen, so ${me} doesn't even look yet. A number read now could be old a moment later.`, `${cd('page["locked"]')} is true, so ${me} waits before reading. ${other} is in the middle of an update.`,
          ask(s, "pen", { q: { e: `${other} has the pen. Now ${me} comes to add a bottle. What does ${me} do?`, c: `${other} holds the lock. Now ${me} runs. What happens?` }, opts: [{ e: "Read the board now, write later", c: "It reads now and writes later" }, { e: "Wait before even reading", c: "It waits before it reads" }, { e: "Go home and forget the milk", c: "Its update is dropped" }], a: 1, why: { e: "Reading early is the trap: the number may change before the pen is free.", c: "The lock must cover the read and the write. A value read outside it may be old by the time it's used." } })); }
        s.copy[n] = s.val; s.at[n] = s.adds; if (rule) s.lock = n; const both = s.copy[o] !== null, late = s.waited === n; s.waited = "";
        return add(rule ? [5, 7, 8, 9] : [5, 6], s, `${rule ? `${me} takes the pen,` : me} reads ${s.val} on the board and plans to write ${s.val + 1}. ${both ? s.copy[o] === s.val ? `But ${other} has read the same number and hasn't written yet.` : `${other} still remembers ${s.copy[o]} from an earlier look.` : rule ? `Until the pen is back, ${other} can't change anything.` : `The number in ${me}'s head won't change if the board does.`}`, `${me} copies ${s.val} from shared memory into its own variable ${cd("copy")}. ${both ? s.copy[o] === s.val ? `${other} holds the same copy, so one of the two will soon be out of date.` : `${other} still holds an old copy, ${s.copy[o]}.` : rule ? "The lock is held until the new value is written." : "Then the scheduler can switch to the other process at any moment."}`,
          rule && late ? ask(s, "after", { q: { e: `The pen is free again, and ${me} takes it. Which number will ${me} read?`, c: `The lock is free, and ${me} takes it. Which value does ${me} read?` }, opts: [String(s.val - 1), String(s.val), String(s.val + 1)], a: 1, why: { e: `${me} waited, so ${me} sees what ${other} wrote. That's the whole point of the pen.`, c: `The read happens after ${other}'s write, so nothing can get lost.` } }) : both ? ask(s, "peek", { q: { e: `${other} has read ${s.val}, but not written yet. Now ${me} comes to the board. What does ${me} see?`, c: `${other} has read milk, but not written yet. Now ${me} runs. What happens?` }, opts: [{ e: `${s.val + 1}, because ${other} wants one more`, c: `It reads ${s.val + 1}` }, { e: `Nothing, ${me} has to wait`, c: "It must wait" }, { e: `${s.val}, just like ${other}`, c: `It reads ${s.val}` }], a: 2, why: { e: `${other}'s plan is only in ${other}'s head. The board can't show it, and nobody makes ${me} wait.`, c: "The new value isn't in shared memory yet, and without a lock nothing makes a process wait." } }) : null);
      }
      const lost = s.adds - s.at[n], q = !rule && s.copy[o] !== null ? ask(s, "lost", { q: { e: `The board says ${s.val}. Ana and Ben each add one bottle now. What will it say when both are done?`, c: `milk is ${s.val}, and both processes have read it. Each adds 1 and writes. What is milk then?` }, opts: [String(s.val + 2), String(s.val + 1), String(s.val)], a: 1, why: { e: `Both read ${s.val}, so both write ${s.val + 1}. The second one wipes out the first without noticing.`, c: `Both copies are ${s.val}, so both write ${s.val + 1}. This is a lost update, a kind of race condition.` } }) : null;
      s.val = mine + 1; s.copy[n] = null; s.lock = ""; s.adds++; s.wiped = lost;
      add(rule ? [10, 11, 12] : [7, 8], s, lost > 0 ? `${me} writes ${s.val}, because ${mine} was on the board when ${me} looked. ${many(lost, "bottle")} that ${other} added in the meantime ${lost > 1 ? "are" : "is"} gone, and nobody notices.` : `${me} writes ${s.val}. ${rule ? "The pen goes back to its hook, so the next one will read the new number." : "Nobody else changed the board since then, so this time it's right."}`,
        lost > 0 ? `${me} writes ${cd("copy + 1")} from an old copy. ${many(lost, "update")} by ${other} ${lost > 1 ? "are" : "is"} overwritten, without any error message.` : `${me} writes ${s.val}. ${rule ? "Then the lock is released, and another process may read and write." : "No other write came in between, so nothing is lost. That's luck, not safety."}`, q);
    },
    signal(s, key, add, rule) {
      if (key === "a") key = "t"; if (key === "b") key = s.alive ? "j" : "o"; s.sig = ""; s.no = false;
      if (key === "o") { if (s.alive) return add(null, s, "Ben's bakery is open already.", "The server is running already."); Object.assign(s, { alive: true, running: true, jobs: [s.next, s.next + 1], done: [], lost: [], next: s.next + 2 }); return add([3, 4], s, "A new day: the oven is hot, and two cakes are in it.", "The server is started again as a new process, with two jobs."); }
      if (!s.alive) return add(null, s, "Ben's bakery is closed, so nothing happens. Press \"Open again\".", "The process has ended, so nothing arrives there. Start it again first.");
      if (key === "n") {
        const id = s.next++; if (s.running) { s.jobs.push(id); return add([7, 8], s, `Someone orders cake ${id}. Ben is open, so it goes into the oven.`, `${cd("req-" + id)} arrives. The server is running, so it takes the job.`); }
        s.no = true; return add([7], s, `Someone wants cake ${id}, but Ben is closing and takes no more orders. Otherwise the day would never end.`, `${cd("req-" + id)} is turned away: ${cd("running")} is false. Otherwise the shutdown might never end.`,
          ask(s, "new", { q: { e: "A customer orders another cake now. What does Ben do?", c: "Another request arrives now. What does the server do?" }, opts: [{ e: "Ben says no", c: "It turns it away" }, { e: "Ben bakes it too", c: "It takes it as well" }, { e: "Ben throws the other cakes away", c: "It drops the other jobs" }], a: 0, why: { e: "The promise was to finish what's in the oven, not to start more. That's how the day comes to an end.", c: "Stop accepting, finish what's in progress, then exit. That order makes a clean shutdown possible." } }));
      }
      if (key === "j") {
        if (!s.jobs.length) return add(null, s, "The oven is empty. Take an order first, or ring the bell.", "There's no job to finish. Send a request first, or a signal.");
        const id = s.jobs.shift(); s.done.push(id); const out = !s.running && !s.jobs.length; if (out) s.alive = false;
        return add(out ? [11, 12, 13] : [11, 12], s, `Cake ${id} is ready and picked up. ${out ? "That was the last one, so Ben closes. Everyone got their cake." : s.running ? "Ben stays open." : `${many(s.jobs.length, "cake")} to go before closing.`}`, `${cd("req-" + id)} is finished. ${out ? "No jobs are left, so the process exits by itself, and nothing was lost." : s.running ? "The server goes on." : `${many(s.jobs.length, "job")} left before it exits.`}`);
      }
      const n = s.jobs.length, kill = key === "k"; s.sig = kill ? "KILL" : "TERM"; s.sigs++;
      const q = !kill && n ? ask(s, "ring", { q: { e: `The bell rings while ${many(n, "cake")} ${n === 1 ? "is" : "are"} in the oven. What happens now?`, c: `SIGTERM arrives while ${many(n, "job")} ${n === 1 ? "is" : "are"} in progress. What happens now?` }, opts: [{ e: "Ben is busy and ignores it", c: "Nothing, the server is busy" }, { e: "Ben finishes the cakes first", c: "It finishes the jobs first" }, { e: "Ben drops everything and leaves", c: "It ends at once" }], a: rule ? 1 : 2, why: rule ? { e: "They agreed on it: one ring means \"take no new orders, finish what you have, then close\".", c: "The program has a handler for SIGTERM. So its own code decides how to stop." } : { e: "They never agreed what the bell means. So Ben does what everyone does with an alarm: get out.", c: "A program without a handler gets the default action. For SIGTERM, that's ending the process at once." } }) : null;
      if (rule && !kill) { s.running = false; s.alive = !!n; return add([20, 21], s, n ? `A bell can't say much, only that it rang. But they agreed what it means: no new orders, finish the ${many(n, "cake")}, then close.` : "They agreed what the bell means. The oven is empty, so Ben can close right away.", `SIGTERM carries no data, just its number. The handler sets ${cd("running")} to false${n ? `, and the ${many(n, "job")} may still finish.` : ". There are no jobs, so it exits right away."}`, q); }
      s.lost = s.jobs; s.jobs = []; s.alive = false; s.running = false;
      add(kill ? [16, 17] : [20, 16, 17], s, `${kill ? "The power goes off. Nobody asks Ben, so no agreement can help." : "They never agreed what the bell means, so Ben runs out as if it were an alarm."} ${n ? `${many(n, "cake")} ${n === 1 ? "is" : "are"} spoilt.` : "Luckily the oven was empty."}`, `${kill ? "SIGKILL can't be caught: the kernel ends the process, and none of its own code runs." : "No handler, so the default action ends the process at once."} ${n ? `${many(n, "job")} lost.` : "Luckily no job was in progress."}`, q);
    },
  };
  const outOf = (s, m) => m === "pipe" ? [text(s.buf), text(s.rest), s.got, s.closed, s.rule ? whole(s) : []] : m === "shared" ? [s.val, s.adds, s.copy] : [s.jobs, s.done, s.lost, s.running, s.alive];
  const FRESH = { pipe: () => ({ buf: [], rest: [], got: [], closed: false, eof: false, next: 0, id: 0, ana: "", ben: "", fresh: -1 }), shared: () => ({ val: 3, adds: 0, copy: { a: null, b: null }, at: { a: 0, b: 0 }, waited: "", lock: "", hot: "", wait: "", wiped: 0 }), signal: () => ({ jobs: [1, 2], done: [], lost: [], running: true, alive: true, next: 3, sig: "", sigs: 0, no: false }) };
  const HELLO = {
    pipe: ["The tube is empty. Ana stands at one end and Ben at the other.", "They haven't agreed how to show where a word ends.", "They agreed on a / tile after every word.", `The kernel keeps a buffer of ${SIZE} bytes for the pipe. One process writes, the other reads.`, "They haven't agreed how messages end.", `They agreed that ${cd("/")} ends every message.`],
    shared: ["The board says 3 bottles. Both can read it and write on it.", "They haven't agreed on any order.", "They agreed: only who holds the one pen may read and change it.", "One page of memory belongs to both processes. No copying through the kernel, so it's the fastest way.", "But nobody controls who writes when.", "A lock says who may use it."],
    signal: ["Ben is open, and two cakes are in the oven.", "They never agreed what a ring means.", "They agreed: a ring means \"please close for today\".", "A server has two jobs in progress. Another process can send it a signal.", "It has no handler for SIGTERM.", "It has a handler for SIGTERM."],
  };

  PLAY({
    id: "os.ipc",
    name: { e: "How do you work together through a wall?", c: "A pipe, shared memory and a signal" },
    aim: { e: "See what two people must agree on before they can work together through a wall.", c: "See three ways for processes to work together, and what each of them leaves to you." },
    link: ({ mode }) => ({
      pipe: { e: "Ana and Ben are two programs, the tiles are bytes, and the tube is a pipe. It only carries data in one direction, and it has a fixed size.", c: "The kernel keeps a pipe's bytes in a buffer of fixed size, in order. It knows nothing about messages: that part is up to the two programs." },
      shared: { e: "Ana and Ben are two programs, and the board is memory that both can use. That's the fastest way, but nobody decides who writes when.", c: "Shared memory is the fastest way, since nothing is copied. But the kernel doesn't decide who reads or writes when. That takes a lock." },
      signal: { e: "Ana and Ben are two programs, and the bell is a signal. It carries no message, so the one who hears it must already know what it means.", c: "A signal is only a number, such as SIGTERM. A program can have a handler that says what to do then. Without one, the default counts." } })[mode],
    story: ({ mode }) => ({
      pipe: { e: `Ana sends the neighbour, Ben, a shopping list through a tube. It holds only ${SIZE} letter tiles.`, c: `Two processes can't see each other's memory. A pipe carries bytes from one to the other.` },
      shared: { e: "Ana and Ben share a board that says how much milk to order. Both want one bottle more.", c: "Two processes use the same page of memory. Both want to add 1 to <code>milk</code>." },
      signal: { e: "Ben bakes cakes to sell. Ana, next door, can't come in. All Ana can do is ring the bell.", c: "A server is busy with jobs. All another process can do is send it a signal." } })[mode],
    task: ({ mode }) => ({
      pipe: { e: "Find out which tiles Ben gets, and whether Ben can tell where a word ends.", c: "Find out what each read returns, and whether the reader can find whole words." },
      shared: { e: "Find out what each one remembers, and whether a bottle gets lost.", c: "Find out what each process has copied, and whether an update gets lost." },
      signal: { e: "Find out what the bell does to the cakes in the oven.", c: "Find out what SIGTERM does to the jobs in progress." } })[mode],
    press: ({ mode }) => ({
      pipe: { e: `Press Ana to send a word. Press Ben to take out ${TAKE} tiles.`, c: `Press Ana to write. Press Ben to read ${TAKE} bytes.` },
      shared: { e: "Press Ana or Ben. The first press looks at the board, the next one writes.", c: "Press Ana or Ben to let that process run: first it reads, then it writes." },
      signal: { e: "Press Ana to ring the bell. Press Ben to finish a cake, or to open again.", c: "Press Ana to send SIGTERM. Press Ben to finish a job, or to start again." } })[mode],
    watch: inp => ({
      pipe: { e: "The tiles in the tube. In which order do they come out, and what happens when it's full?", c: "The bytes in <code>buf</code>. In which order are they read, and what happens when it's full?" },
      mark: { e: "The / tiles in the tube. What does Ben know before one arrives, and what after that?", c: "The <code>/</code> bytes in <code>buf</code>. What does the reader know before one arrives, and what after that?" },
      close: { e: "The empty tube. When does Ben wait for more, and when is it clear that this was all?", c: "The empty <code>buf</code>. When does the reader wait for more, and when is it clear that this was all?" },
      board: { e: "The two bars. Do they stay equal? And if they don't, does anyone notice?", c: "The two bars. Do they stay equal? And if they don't, does any process notice?" },
      pen: { e: "The pen. At which moment is it taken, and when does it go back to its hook?", c: "The lock. At which moment is it taken, and when is it released?" } })[scene(inp)] || { e: "The word under Ben. What does it change to when the bell rings, and what happens to the cakes?", c: "The word under Ben. What does it change to when a signal arrives, and what happens to the jobs?" },
    got: inp => ({
      pipe: { e: "The tube keeps the order and loses nothing: when it's full, the sender waits. But it carries single tiles, not words. Where one word ends and the next begins, the tiles don't say.", c: "A pipe keeps the order and loses nothing: when it's full, the writer is blocked. But it carries bytes, not messages. Where one message ends and the next begins, the bytes don't say." },
      mark: { e: "The tube only carries single tiles in the right order. The mark after each word is an agreement between the two. Thanks to it, Ben can put whole words together, even if they arrive in pieces.", c: "A pipe only carries bytes in the right order. The <code>/</code> after each message is an agreement between the two processes. Thanks to it, the reader finds whole messages, even if they arrive in pieces." },
      close: { e: "An empty tube can mean two things. While Ana's end is open, more may still come, so Ben waits. Only when Ana's end is closed does Ben know that this was all.", c: "An empty pipe can mean two things. While the write end is open, more may still come, so <code>read()</code> waits. Only when it's closed does an empty result tell the reader that this was all." },
      board: { e: "Looking and writing are two steps. If someone else writes in between, the number in your head is old, and you wipe out what they wrote. There's no alarm, the board is just wrong.", c: "Adding 1 takes two steps, a read and a write. If another process writes in between, the old <code>copy</code> wipes out its update. There's no error message, the number is just wrong." },
      pen: { e: "Take the pen before you look at the board, and put it back only after you have written. So for everyone who keeps the rule, the two steps are like one, and no bottle can get lost in between.", c: "The lock is taken before the read and released only after the write. So for every process that uses the lock, the two steps are like one, and no update can get lost in between." },
      alarm: { e: "A ring says nothing but \"now\". When two people haven't agreed what it means, the one who hears it takes it for an alarm and runs. Then everything that isn't finished is lost.", c: "A signal says little more than its number. Without a handler, the default action counts. For SIGTERM, that's the end of the process, and every job that isn't finished is lost." },
      bell: { e: "A ring says nothing but \"now\", so its meaning has to be agreed beforehand. Here it means: take nothing new, finish what you have, then close. That way, no cake is lost.", c: "A signal says little more than its number, so the handler has to give it a meaning. Here it means: take no new jobs, finish the ones you have, then exit. That way, nothing is lost." },
      power: { e: "A ring is a request: Ben hears it and can finish first, if the two have agreed on that. A power cut asks nobody. So ring first, and cut the power only when nothing else helps.", c: "SIGTERM is a request: a handler can finish the jobs first. SIGKILL asks nobody: none of the program's own code runs any more. So send SIGTERM first, and SIGKILL only when nothing else helps." } })[scene(inp)],
    quiz: inp => { const k = scene(inp), rule = inp.rule === "yes"; return {
      pipe: k === "close" ? { q: { e: "The tube gets a second opening, so that Cleo can send tiles too. Now Ana's is closed, Cleo's is still open, and the tube is empty. What does Ben do?", c: "Two processes can write into this pipe. One has closed its end, the other hasn't, and <code>buf</code> is empty. What does <code>read()</code> do?" },
        opts: [{ e: "Goes on waiting", c: "Waits for more bytes" }, { e: "Stops, because Ana has closed", c: "Returns an empty string" }, { e: "Stops, because the tube is empty", c: "Stops with an error" }], a: 0,
        why: { e: "Cleo may still send something, so this isn't the end yet. Ben only knows that it's all when every opening is closed. If Cleo forgets to close, Ben waits for ever.", c: "The end comes only when every write end is closed. After a <code>fork()</code>, both processes hold both ends, so each should close the one it doesn't use. Otherwise the reader may wait for ever." } }
        : rule ? { q: { e: "They agreed that a / tile ends each word. Now Ana sends \"1/2\" as one word. What does Ben take it for?", c: "<code>/</code> ends each message. Now the writer sends the path <code>a/b</code> as one message. What does the reader take it for?" },
        opts: [{ e: "One word, as Ana meant it", c: "One message, a/b" }, { e: "Two words", c: "Two messages, a and b" }, { e: "A mistake, so Ben asks for it again", c: "An error, so it reads again" }], a: 1,
        why: { e: "Ben stops at every / tile and can't know that this one belongs to the word. So take a mark that never appears in a word, or send the number of letters first.", c: "<code>split(\"/\")</code> cuts at every <code>/</code>, also inside a message. So choose a delimiter that never appears in the data, escape it, or send the length first." } }
        : { q: { e: "Ben wants to know where each word ends. What really helps?", c: "The reader wants to know where each message ends. What really helps?" },
        opts: [{ e: "A longer tube, so that words fit in whole", c: "A bigger buffer, so messages fit in whole" }, { e: "Taking out more tiles at a time", c: "Reading more bytes at a time" }, { e: "Sending each word's length first", c: "Sending each message's length first" }], a: 2,
        why: { e: "Then Ben knows how many letters belong to the word, and when it's complete. A longer tube or a bigger handful can still hold half a word, or two.", c: "Then the reader knows how many bytes belong to the message, and when it's complete. A bigger buffer or a bigger read can still hold half a message, or two." } },
      shared: rule ? { q: { e: "Cleo doesn't know the rule and writes on the board with another pen. Is the number still safe?", c: "A third process adds 1 to <code>milk</code> and never looks at <code>locked</code>. Is the number still safe?" },
        opts: [{ e: "Yes, the other two keep the rule", c: "Yes, the other two use the lock" }, { e: "No, everyone must keep the rule", c: "No, all must use the lock" }, { e: "Yes, if Cleo writes quickly enough", c: "Yes, the lock protects the page" }], a: 1,
        why: { e: "Cleo can write while Ana is between looking and writing, and then a bottle is lost. The pen doesn't guard the board. It only helps if everyone takes it first.", c: "It can write while another process is between its read and its write, and then an update is lost. The lock doesn't guard the memory. It's an agreement, and it only helps if all keep it." } }
        : { q: { e: "Two people open the same text file. Each changes a different line, and then each saves the whole text. What's in the file at the end?", c: "Two programs have both read the same settings file. Each changes a different line and writes the whole file back. What's in it at the end?" },
        opts: [{ e: "Only the change saved last", c: "Only the change written last" }, { e: "Both changes, on two lines", c: "Both changes, on two lines" }, { e: "Only the change saved first", c: "Only the change written first" }], a: 0,
        why: { e: "Each saves the whole text as it was when they opened it, plus their own line. The second save has never seen the first change, so it wipes it out. A simple editor doesn't warn you.", c: "Each writes back what it has read, plus its own line. The last write has never seen the other change, so it wipes it out, without any error. It's the same lost update as with <code>milk</code>." } },
      signal: k === "power" ? { q: { e: "When the power goes, Ben can't do anything any more. How can Ben still know all the orders the next day?", c: "After SIGKILL, none of the server's own code runs. How can it still have all accepted orders after a restart?" },
        opts: [{ e: "Write each order down when it comes", c: "Store each order before saying yes" }, { e: "Write them all down when the power goes", c: "Store them all in a handler for SIGKILL" }, { e: "Agree with Ana on a special ring", c: "Store them all in a handler for SIGTERM" }], a: 0,
        why: { e: "When the lights go out, it's too late for anything. What must not get lost has to be safe before that, not at the last moment.", c: "A handler for SIGKILL can't exist, and the one for SIGTERM only runs if someone asks politely first. So what must not get lost has to be on disk before anything happens." } }
        : rule ? { q: { e: "Ben is finishing the last cakes. Ana can't wait and rings a second time. What does Ben do now?", c: "<code>running</code> is already False, and two jobs are left. Now a second SIGTERM arrives. What happens?" },
        opts: [{ e: "Drops the cakes and leaves at once", c: "The server ends at once, jobs or not" }, { e: "Goes on, as after the first ring", c: "Nothing new, it finishes its jobs" }, { e: "Takes new orders again", c: "The server takes new jobs again" }], a: 1,
        why: { e: "By their rule, every ring means the same: close, but finish the cakes first. If two rings should mean \"leave at once\", they have to agree on that too.", c: "The same handler runs again and sets the same values. Some programs do quit at a second Ctrl-C, but only because their own handler counts. The signal itself says nothing new." } }
        : { q: { e: "Ben has a note on the door: \"Switch off the oven before you leave.\" But nobody agreed what the bell means. It rings. Is the oven off?", c: "A Python script has no handler for SIGTERM, but a <code>finally</code> block that tidies up. SIGTERM arrives. Does the block run?" },
        opts: [{ e: "Yes, the note says so", c: "Yes, finally always runs" }, { e: "Yes, Ben has a moment for that", c: "Yes, if it's short enough" }, { e: "No, Ben is out at once", c: "No, the process just ends" }], a: 2,
        why: { e: "Ben takes the ring for an alarm and leaves everything as it is, note or no note. If something must happen before closing, they have to agree on it first.", c: "The default action ends the process from outside, so no more of its code runs. A handler that calls <code>sys.exit()</code> turns SIGTERM into a normal exit, and then <code>finally</code> runs too." } } }[inp.mode]; },
    start: { mode: "pipe", rule: "no" },
    inputs: [
      { k: "mode", n: { e: "They use", c: "Way to talk" }, t: "pick", opts: [["pipe", { e: "The tube", c: "Pipe" }], ["shared", { e: "The board", c: "Shared memory" }], ["signal", { e: "The bell", c: "Signal" }]] },
      { k: "rule", n: { e: "Their agreement", c: "Protocol" }, t: "pick", opts: [["no", { e: "No rule", c: "None" }], ["yes", { e: "With a rule", c: "With a rule" }]] },
    ],
    restart: true,
    fix(n) { delete n.first; delete n.from; return n; },
    turn: { inp: { mode: "pipe", rule: "no", from: 1, first: ["w", "w", "r", "w", "r", "r"] }, e: "Now Ana sends three other words, and the lengths are different. Which pieces does Ben hold at the end?", c: "Now the writer sends three other words. Which pieces does the reader hold at the end?" },
    tries: [
      { n: { e: "Ben comes too early", c: "Empty, then closed" }, inp: { mode: "pipe", rule: "yes", first: ["r", "w", "r", "r", "c", "r"] } },
      { n: { e: "The power goes off", c: "SIGKILL" }, inp: { mode: "signal", rule: "yes", first: ["n", "t", "j", "k"] } },
    ],
    random(r) { const mode = ["pipe", "shared", "signal"][Math.floor(r() * 3)], K = { pipe: ["w", "w", "r", "r", "c"], shared: ["a", "b"], signal: ["n", "n", "j", "j", "t", "k"] }[mode]; return { mode, rule: r() < .5 ? "no" : "yes", first: Array.from({ length: 4 + Math.floor(r() * 4) }, () => K[Math.floor(r() * K.length)]) }; },
    hint: { e: "Choose another way to talk, and add a rule. Then press Ana or Ben in the picture.", c: "Choose another way to talk, and add a protocol. Then press a process in the picture." },
    code: ({ mode, rule }) => SRC[mode][+(rule === "yes")],
    run(inp, add) {
      const m = inp.mode, rule = inp.rule === "yes", s = Object.assign(FRESH[m](), { from: inp.from || 0, rule, quiz: true, asked: [], scene: scene(inp) }), H = HELLO[m];
      add(m === "pipe" ? [3, 4, 5] : m === "signal" ? [3, 4] : null, s, `${H[0]} ${H[rule ? 2 : 1]}`, `${H[3]} ${H[rule ? 5 : 4]}`);
      for (const k of firstOf(inp)) { if (m === "signal" && !s.alive) break; DO[m](s, k, add, rule); }
      s.quiz = false; s.hot = s.wait = s.sig = ""; s.fresh = -1; s.wiped = 0; s.no = false;
      const lost = s.lost ? s.lost.length : 0, gap = m === "shared" ? 3 + s.adds - s.val : 0, left = m === "signal" ? s.jobs.length : 0;
      const [e, k] = m === "pipe" ? s.closed ? [`Ana's end is closed, so nothing new can come. ${s.buf.length ? "Ben only has to take out what's still in the tube." : "The tube is empty too, so this list is finished."}`, `The write end is closed, so nothing new can come. ${s.buf.length ? "The reader only has to read what's still in the buffer." : "The buffer is empty too, so this stream is finished."}`]
          : rule ? ["The / tiles show Ben where each word ends, even when a word comes out in two pieces.", `Each ${cd("/")} shows the reader where a message ends, even when it arrives in two pieces.`]
          : ["No tile got lost, and the order is right. But nothing on the tiles shows where a word ends, so Ben can only guess the list.", "No byte got lost, and the order is right. But nothing in the stream shows where a message ends, so the reader can only guess."]
        : m === "shared" ? rule ? ["No bottle got lost. Nobody even looks at the number while somebody else is changing it.", "No update got lost. No process even reads the value while another one is changing it."]
          : gap > 0 ? [`${many(s.adds, "bottle")} ${s.adds === 1 ? "was" : "were"} added to the first 3, but the board says ${s.val}, not ${3 + s.adds}. Nobody did anything wrong, and nobody notices.`, `${many(s.adds, "update")} ${s.adds === 1 ? "was" : "were"} made, but milk is ${s.val}, not ${3 + s.adds}. Each process did its job, and there's no error.`]
          : ["This time no bottle is lost. That was luck: nobody looked at the board while somebody else was about to write.", "This time no update is lost. That was luck: no process was switched between its read and its write."]
        : s.alive ? s.running ? ["The bell hasn't rung yet, so Ben's bakery is still open.", "No signal has come yet, so the server is still running."]
          : [`Ben takes no new orders, and ${many(left, "cake")} still ${left === 1 ? "has" : "have"} to be finished. After that, Ben closes.`, `The server takes nothing new, and ${many(left, "job")} still ${left === 1 ? "has" : "have"} to be finished. After that, it exits.`]
        : lost ? s.scene === "power" ? [`The power cut asked nobody, so ${many(lost, "cake")} got lost. No agreement can help against that.`, `SIGKILL asked nobody, so ${many(lost, "job")} got lost. No handler can help against that.`]
          : [`One ring, and ${many(lost, "cake")} got lost. Ana only wanted Ben to close for the day, but they had never agreed on that.`, `One SIGTERM, and ${many(lost, "job")} got lost. Without a handler, the server had no chance to finish them.`]
        : ["The bakery is closed, and no cake got lost.", "The server has ended, and no job got lost."];
      add(null, s, e, k);
      return outOf(s, m);
    },
    act: (s, key, add, inp) => DO[inp.mode](s, key, add, inp.rule === "yes"),
    acts(s, { inp, code }) {
      if (inp.mode === "pipe") return [{ k: "w", n: { e: "Ana: send word", c: "write()" }, ic: "write", off: s.closed || s.rest.length > 0 }, { k: "r", n: { e: `Ben: take ${TAKE} tiles`, c: `read(${TAKE})` }, ic: "read" }, s.closed ? { k: "z", n: { e: "New tube", c: "New pipe" }, ic: "reset" } : { k: "c", n: { e: "Ana: close it", c: "close()" }, ic: "close", off: s.rest.length > 0 }];
      if (inp.mode === "shared") return ["b", "a"].map(n => ({ k: n, n: { e: `${n === "a" ? "Ana" : "Ben"}: ${s.copy[n] !== null ? "write" : "look"}`, c: `${n === "a" ? "Ana" : "Ben"}: ${s.copy[n] !== null ? "write" : "read"}` }, ic: s.copy[n] !== null ? "write" : "eye" }));
      return s.alive ? [{ k: "t", n: { e: "Ring the bell", c: "SIGTERM" }, ic: "speak" }, { k: "k", n: { e: "Cut the power", c: "SIGKILL" }, ic: "quick", more: s.running }, { k: "n", n: { e: "New order", c: "New request" }, ic: "plus", more: !s.running }, { k: "j", n: { e: "Finish a cake", c: "Finish a job" }, ic: "check", off: !s.jobs.length }] : [{ k: "o", n: { e: "Open again", c: "Start again" }, ic: "reset" }];
    },
    draw(s, { inp, code }) {
      const m = inp.mode, Y = code ? 28 : 32, H = code ? 70 : 96, P = (k, x, sub, cls, lbl) => ({ k, x, y: Y, v: k === "a" ? "Ana" : "Ben", ...(code ? { box: true, bw: 88 } : { pic: k === "a" ? "woman" : m === "signal" ? "cook" : "man" }), sub, cls, tap: k, lbl });
      if (m === "pipe") {
        const W = whole(s), free = Array.from({ length: SIZE - s.buf.length }, (_, i) => ({ v: "", k: "f" + (s.buf.length + i), cls: "dim" }));
        return [
          { t: "graph", h: H, mw: 440, alt: "Ben and Ana with the tube between them", nodes: [P("b", 56, s.ben ? "waits" : s.eof ? "knows it's all" : s.got.length ? `${code ? "got" : "has"} ${s.got.slice(-3).join(" ")}` : code ? "reads" : "has nothing", s.ben ? "wait" : s.fresh >= 0 ? "on" : "", code ? "read" : "Ben takes tiles"), P("a", 304, s.closed ? "closed" : s.rest.length ? `${code ? "blocked with" : "still holds"} ${text(s.rest)}` : code ? "writes" : "puts in", s.rest.length ? "wait" : s.closed ? "dim" : "", code ? "write" : "Ana sends a word")], edges: [{ a: "a", b: "b", v: code ? "pipe" : "tube", dir: true, cls: s.closed ? "dim" : "" }] },
          { t: "cells", cap: code ? `buf in the kernel (${SIZE} bytes, front on the left)` : `In the tube (Ben's end is on the left)`, items: [...s.buf.map(x => ({ v: x.v, k: x.k, cls: "seen" })), ...free] },
          { t: "list", kind: "plain", half: true, more: true, cap: code ? "what each read returned" : "What Ben took out, each time", items: s.got.slice(-6).map((v, i) => { const n = Math.max(0, s.got.length - 6) + i; return { v, k: n, cls: n === s.fresh ? "on" : "" }; }), empty: "nothing yet" },
          { t: "vars", half: true, more: true, items: [[code ? "rest" : "Ana still holds", text(s.rest) || (code ? "\"\"" : "nothing"), s.rest.length ? "bad" : ""], [code ? "whole words" : "Whole words", s.rule ? W.slice(-3).join(", ") || "none yet" : "can't tell", W.length && s.rule ? "ok" : ""]] },
        ];
      }
      if (m === "shared") {
        const sub = n => s.wait === n ? (code ? "waits for lock" : "waits for pen") : s.copy[n] !== null ? (code ? `copy = ${s.copy[n]}` : `remembers ${s.copy[n]}`) : code ? "no copy" : "at home", want = 3 + s.adds;
        return [
          { t: "graph", h: H, mw: 440, alt: "Ben and Ana with the board between them", nodes: [...["b", "a"].map(n => P(n, n === "b" ? 56 : 304, sub(n), s.wait === n ? "wait" : s.hot === n ? "on" : s.copy[n] !== null ? "seen" : "", `${n === "a" ? "Ana" : "Ben"}: next step`)), { k: "p", x: 180, y: Y, v: code ? `milk = ${s.val}` : `Milk: ${s.val}`, box: true, bw: 104, sub: s.rule ? (code ? (s.lock ? "locked" : "unlocked") : s.lock ? "pen is taken" : "pen on its hook") : code ? "shared memory" : "the board", cls: s.wiped ? "bad" : "" }], edges: ["b", "a"].map(n => ({ a: n, b: "p", cls: s.hot === n && !s.wait ? "on" : "" })) },
          { t: "bars", cap: code ? "milk: what it should be, and what it is" : "What the board should say, and what it says", max: Math.max(8, want), items: [{ k: "w", n: code ? "should be" : "should say", v: want }, { k: "v", n: code ? "is" : "says", v: s.val, cls: s.val < want ? "bad" : "ok" }] },
        ];
      }
      const job = i => code ? "req-" + i : "cake " + i, few = (L, k) => (L.length > 4 ? [{ v: `${L.length - 3} more`, k }] : []).concat(L.slice(L.length > 4 ? -3 : 0)), card = (i, cls, sub) => ({ v: job(i), k: i, pic: code ? undefined : "cake", cls, sub }),
        out = s.done.map(i => card(i, "ok", code ? "done" : "sold")).concat(s.lost.map(i => card(i, "bad", code ? "lost" : "spoilt")));
      return [
        { t: "graph", h: H, mw: 440, alt: "Ben's bakery, and Ana at the bell", nodes: [P("b", 56, !s.alive ? (code ? "ended" : "closed") : s.running ? (code ? "running" : "open") : code ? "shutting down" : "closing", !s.alive ? "dim" : s.running ? "on" : "wait", s.alive ? "Ben: finish one" : "Ben: open again"), P("a", 304, code ? "other process" : "at the bell", "", code ? "Send SIGTERM" : "Ana rings the bell")], edges: [{ a: "a", b: "b", dir: true }], msgs: s.sig ? [{ k: s.sigs, a: "a", b: "b", v: code ? "SIG" + s.sig : s.sig === "KILL" ? "power off" : "ring", stop: .5, cls: s.sig === "KILL" ? "bad" : "" }] : [] },
        { t: "buckets", cols: [{ n: code ? "jobs" : "In the oven", empty: "none", items: few(s.jobs.map(i => card(i)), "m1") }, { n: code ? "done or lost" : "Out of the oven", empty: "none", items: few(out, "m2") }] },
      ];
    },
    tap: k => ({ act: k }),
    goals: [
      { n: { e: "Tube, with a rule: get three whole words to Ben, and make it clear that that's all", c: "Pipe with a protocol: get three whole words across, then the end of file" },
        hint: { e: "How can Ben know that nothing more is coming? An empty tube alone doesn't say so.", c: "How can the reader know that nothing more is coming? An empty buffer alone doesn't say so." }, how: { e: "Ana sends three words, then closes that end of the tube. Ben takes tiles until nothing comes any more. Only now is it clear that this was all.", c: "The writer sends three messages and closes its end. The reader reads on until <code>read()</code> returns an empty string. That's the end of file." },
        ok: x => x.inp.mode === "pipe" && x.s.rule && x.s.eof && whole(x.s).length >= 3, by: { inp: { mode: "pipe", rule: "yes" }, acts: ["w", "r", "r", "c", "r", "r"] } },
      { n: { e: "Board, no rule: let one stroke of the pen wipe out three bottles at once", c: "Shared memory, no lock: destroy three updates with a single write" },
        hint: { e: "A number in somebody's head can get very old. Who should look early and write late?", c: "A copy can get very old. Which process should read early and write late?" }, how: { e: "Ana looks at the board and then does nothing. Ben adds three bottles, one after the other. Then Ana writes the old number plus one, and Ben's three are gone.", c: "Ana reads, and then the scheduler lets Ben do three full updates. Then Ana writes the old copy plus 1, and Ben's three updates are overwritten." },
        ok: x => x.inp.mode === "shared" && x.s.wiped >= 3, by: { inp: { mode: "shared", rule: "no" }, acts: ["a", "b", "b", "b", "b", "b", "b", "a"] } },
      { n: { e: "Bell, with a rule: bake four cakes on one day and close, with none spoilt", c: "Signal with a handler: finish four jobs, then exit with none lost" },
        hint: { e: "After the ring, Ben takes no new orders. So what has to happen before it?", c: "After SIGTERM, the server takes no new requests. So what has to happen before it?" }, how: { e: "In the morning, two cakes are in the oven. Take two more orders, and only then ring the bell. Ben finishes all four cakes and closes.", c: "A fresh server has two jobs. Send two more requests, and only then SIGTERM. The handler stops new work, the four jobs finish, and the process exits." },
        ok: x => x.inp.mode === "signal" && x.s.rule && !x.s.alive && !x.s.lost.length && x.s.done.length >= 4, by: { inp: { mode: "signal", rule: "yes" }, acts: ["j", "j", "o", "n", "n", "t", "j", "j", "j", "j"] } },
    ],
    think: ["What do you send? A stream of data: a <b>pipe</b>. Just \"now!\": a <b>signal</b>. A lot, very fast: <b>shared memory</b>.", "Questions <b>and</b> answers? Use a <b>socket</b>: like a phone line, it works in both directions, and later also between computers.", "The system only carries bytes. Where a message ends and who may write must be agreed.", "One is quicker than the other? Then ask who waits, and where things pile up."],
    life: ["<code>cat access.log | grep 500</code>: the | is a pipe between two programs.", "Ctrl-C in a terminal sends the signal SIGINT to the running program.", "Kubernetes first sends SIGTERM when it stops an app, waits a while (30 seconds by default), and only then sends SIGKILL.", "PostgreSQL's processes share one big cache of table pages in shared memory."],
    map: [["Two houses, and no way in", "Two processes with separate memory"], ["The tube", "A pipe"], ["The / tile after each word", "Framing: a delimiter"], ["The board, and the only pen", "Shared memory, and a lock"], ["The bell", "A signal such as SIGTERM"], ["What they agreed a ring means", "A signal handler"], ["The power goes off", "SIGKILL"]],
    limit: "Real pipes hold far more (usually 64 KB on Linux), and a small write waits until it fits in one piece. Real processes switch by themselves, so a lost update may happen only very rarely, which makes it hard to find.",
    pre: `WORDS = ${JSON.stringify(WORDS)}
def play_pipe(keys, rule, start=0):
    p, got, n = Pipe(${SIZE}), [], 0
    for k in keys:
        k = {"a": "w", "b": "r"}.get(k, k)
        if k == "z":
            if p.closed: p, got, n = Pipe(${SIZE}), [], 0
        elif k == "r":
            d = p.read(${TAKE})
            if d not in ("", "wait"): got.append(d)
        elif p.closed or p.rest: continue
        elif k == "c": p.closed = True
        else: p.write(WORDS[(start + n) % len(WORDS)] + ("/" if rule else "")); n += 1
    return [p.buf, p.rest, got, p.closed, whole_words("".join(got)) if rule else []]
def play_shared(keys, rule):
    page, adds, copy = {"milk": 3, "locked": False}, 0, {"a": None, "b": None}
    run = {k: add_one(page) for k in "ab"}
    for k in keys:
        r = next(run[k])
        if r == "read": copy[k] = page["milk"]
        if r == "wrote": adds += 1; copy[k] = None
    return [page["milk"], adds, copy]
def play_signal(keys, first):
    s, n = Server([1, 2]), 3
    for i, k in enumerate(keys):
        if i < first and not s.alive: continue
        k = {"a": "t", "b": "j" if s.alive else "o"}.get(k, k)
        if k == "o":
            if not s.alive: s = Server([n, n + 1]); n += 2
        elif not s.alive: continue
        elif k == "n": s.new_job(n); n += 1
        elif k == "j": s.jobs and s.work()
        elif k == "k": s.sigkill()
        else: s.sigterm()
    return [s.jobs, s.done, s.lost, s.running and s.alive, s.alive]`,
    py: (inp, acts) => { const f = firstOf(inp), K = JSON.stringify(f.concat(acts)), r = inp.rule === "yes" ? "True" : "False"; return inp.mode === "signal" ? `play_signal(${K}, ${f.length})` : `play_${inp.mode}(${K}, ${r}${inp.from ? ", " + inp.from : ""})`; },
    out: R => outOf(R.steps[R.steps.length - 1].s, R.inp.mode),
  });
})();
// ==== os.linux ====
// A pipeline: a pile of slips goes from helper to helper, each doing one small job. The trap: counting repeats only looks at neighbours.
(() => {
  const PATHS = { "/login": "Airport", "/orders": "Harbour", "/users": "Station" }, ip = x => "10.0.0." + x, LOG = ["2 /orders 500", "2 /login 500", "1 /orders 500", "3 /users 200", "2 /orders 500", "1 /orders 500", "4 /users 200"].map(ip);
  // the same line in daily words. Both sort in the same order, so the two views always agree
  const ev = v => v.replace(/10\.0\.0\.(\d)/g, "Bus $1").replace(/\/(login|orders|users)/g, m => PATHS[m]).replace(/\b500\b/g, "late").replace(/\b200\b/g, "fine").replace(/^(\d+) (?=\S)/, "$1 × ");
  const TOOLS = ["grep 500", "awk '{print $1}'", "uniq -c", "sort", "awk '{print $2}'", "sort -rn", "head -n 1", "wc -l"], MAX = 7;
  // text -> [{ op, x, src }], or a sentence saying what is wrong
  const RE = [[/^grep ([\w.\/-]+)$/, "grep"], [/^awk '\{ ?print \$([1-9]) ?\}'$/, "awk"], [/^sort$/, "sort"], [/^sort (-rn|-nr|-n -r|-r -n)$/, "rn"], [/^uniq -c$/, "uc"], [/^uniq$/, "uniq"], [/^head -n ?([1-9])$/, "head"], [/^tail -n ?([1-9])$/, "tail"], [/^wc -l$/, "wc"]];
  function parse(cmd) {
    if (!cmd.trim()) return []; const out = [];
    for (const p of cmd.split("|").map(x => x.trim().replace(/\s+/g, " "))) {
      const r = RE.map(([re, op]) => [p.match(re), op]).find(x => x[0]); if (!r || r[1] === "grep" && r[0][1][0] === "-") return p ? `"${p.slice(0, 24)}" isn't one this small shell knows. Look at the examples under the picture.` : "Between two | signs there must be a command.";
      out.push({ op: r[1], x: r[0][1] || "", src: p });
    }
    return out.length > MAX ? `The row is full: ${MAX} is the most that fits. Press one in the row to take it out first.` : out;
  }
  const join = L => L.map(x => x.src).join(" | "), num = v => { const m = v.match(/^\s*-?\d+(\.\d+)?/); return m ? +m[0] : 0; }, cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  const label = (s, code) => code ? s.src.replace(/^awk .*\$(\d).*$/, "awk $$$1") : { grep: `Keep "${ev(s.x)}"`, awk: s.x === "1" ? "1st part" : s.x === "2" ? "2nd part" : `Part ${s.x}`, sort: "Sort", rn: "Most first", uc: "Count", uniq: "Merge", head: `Top ${s.x}`, tail: `Last ${s.x}`, wc: "Total" }[s.op];
  const art = v => /10\.0\.0\./.test(v) ? "bus" : /login/.test(v) ? "airport" : /orders/.test(v) ? "ship" : /users/.test(v) ? "station" : undefined;   // what a slip is about
  const n = (k, w) => `${k} ${w}${k === 1 ? "" : "s"}`, sl = k => n(k, "slip"), ln = k => n(k, "line"), C = x => `<code>${x}</code>`;
  const names = L => L.map(x => x.v.replace(/^\d+ /, "")).filter(Boolean), twice = L => { const a = names(L); return a.find((x, i) => a.indexOf(x) !== i); };
  // challenges 1 and 2: a row answers the question only if it's right for other boxes of slips too. One press on "Total" at the start gives the right number, but only by luck
  const BOXES = [[LOG, "3 10.0.0.2", "4"], [["3 /login 500", "1 /login 500", "3 /users 500", "2 /users 500", "2 /orders 200", "2 /login 500", "3 /users 500"].map(ip), "3 10.0.0.3", "3"], [["2 /login 500", "1 /login 500", "1 /login 500", "1 /login 200", "4 /users 200", "3 /login 200", "4 /orders 500"].map(ip), "2 10.0.0.1", "4"]];
  const real = (cmd, k) => BOXES.every(b => String(PLAYS["os.linux"].run({ log: b[0], cmd }, () => {})) === b[k]);
  const pick3 = (right, others) => { const o = [...new Set([right, ...others])].slice(0, 3).sort((a, b) => a - b); return [o, o.indexOf(right)]; };

  PLAY({
    id: "os.linux",
    name: { e: "How do small helpers answer a big question?", c: "A pipeline: grep, awk, sort, uniq" },
    aim: { e: "See how small helpers in a row answer a question that none of them understands.", c: "See how small commands, joined with |, answer a question about a log." },
    link: { e: "The box is a log file, and each helper is a small command. The row is a pipeline: what one command prints is what the next one reads.", c: "Each command reads lines and prints lines. The sign <code>|</code> passes the output of one on to the next, so you can build an answer from small steps." },
    story: { e: "Passengers leave slips: which bus, where, fine or late. Helpers in a row should find out which bus is late most often.", c: "A log has one request per line: IP address, path, status. We look for the IP address with the most 500 errors." },
    task: { e: "Find out what each helper does to the pile, and why their order matters.", c: "Find out what each command does to the lines, and why their order matters." },
    press: { e: "Press a helper to take it out. At the end, press a plus to add one. On step 1, press a slip to change it.", c: "Press a command to remove it. At the end, press a plus to add one. On step 1, press a line to change it." },
    watch: { e: "The pile after each helper. Is it what the next helper needs?", c: "The lines after each command. Are they what the next command needs?" },
    got: { e: "No helper knows the big question. Each one does a small job and only sees the pile from the one before. So the order decides: bring equal slips together before you count them, and take the top one last.", c: "Each command only sees the lines that the one before it prints. So the order decides: <code>sort</code> comes before <code>uniq -c</code>, which only compares neighbours, and <code>head</code> comes last." },
    quiz: { q: { e: "Now you want to know how many late slips came in one right after another. Should the pile be sorted before somebody counts?", c: "Now you want to know how many 500s came one right after another. Should <code>sort</code> run before <code>uniq -c</code>?" },
      opts: [{ e: "Yes, the counting helper always needs a sorted pile", c: "Yes, uniq always needs its lines in sorted order" }, { e: "No, sorting would lose the order they came in", c: "No, sort would lose the order of the lines" }, { e: "It doesn't matter, the numbers are the same", c: "It doesn't matter, the counts are the same" }], a: 1,
      why: { e: "The counting helper compares neighbours, and here that's just what you want: each late slip after a late one adds 1. After sorting, all late slips would lie together and look like one long row.", c: "uniq -c counts equal neighbours, so on the unsorted statuses every group is one unbroken run. After sort, all 500s would be one group, and you would only get their total." } },
    start: { log: LOG, cmd: "grep 500 | awk '{print $1}' | sort | uniq -c" },
    inputs: [{ k: "cmd", n: { e: "The same, typed to a computer", c: "Pipeline (type your own)" }, t: "text", max: 110 }],
    fix(inp) { inp.cmd = inp.cmd.replace(/[‘’`]/g, "'").replace(/^\s*cat access\.log\s*\|?/, "").trim(); return inp; },
    check: ({ cmd }) => { const p = parse(cmd); return typeof p === "string" ? p : ""; },
    turn: { inp: { log: ["3 /login 500", "1 /orders 500", "2 /users 200", "4 /login 500", "1 /users 500", "2 /orders 500", "3 /login 500"].map(ip), cmd: "grep 500 | awk '{print $2}' | sort | uniq -c" }, e: "Now the question is: how many late slips are there for each place?", c: "Now the question is: how many 500s are there for each path?" },
    tries: [
      { n: { e: "Count without Sort", c: "uniq -c without sort" }, inp: { log: LOG, cmd: "grep 500 | awk '{print $1}' | uniq -c" } },
      { n: { e: "Top 1 too early", c: "head too early" }, inp: { log: LOG, cmd: "head -n 1 | awk '{print $1}' | sort | uniq -c" } },
      { n: { e: "Cut first, then keep", c: "grep after awk" }, inp: { log: LOG, cmd: "awk '{print $1}' | grep 500 | wc -l" } },
    ],
    random(r) {
      const f = L => L[Math.floor(r() * L.length)], log = LOG.map(() => `10.0.0.${1 + Math.floor(r() * 4)} ${f(Object.keys(PATHS))} ${f(["200", "500"])}`), w = f([1, 1, 2]), t = [];
      if (r() < .7) t.push("grep 500"); if (r() < .9) t.push(`awk '{print $${w}}'`); if (r() < .6) t.push("sort"); t.push(f(["uniq -c", "uniq -c", "uniq -c", "uniq", "wc -l"])); if (r() < .6) t.push("sort -rn"); if (r() < .4) t.push(f(["head -n 2", "tail -n 2", "head -n 1"]));
      return { log, cmd: t.join(" | ") };
    },
    hint: { e: "On step 1, press a slip to change \"fine\" into \"late\", or back. New helpers always join at the end of the row.", c: "It knows <code>grep TEXT</code>, <code>awk '{print $1}'</code>, <code>sort</code>, <code>sort -rn</code>, <code>uniq</code>, <code>uniq -c</code>, <code>head -n 2</code>, <code>tail -n 2</code>, <code>wc -l</code>. On step 1, press a line to change its status." },
    lang: "text", pane: "Shell",
    code: ({ cmd }) => { const p = parse(cmd); return ["cat access.log", ...(typeof p === "string" ? [] : p).map(s => "  | " + s.src)].map((l, i, L) => i < L.length - 1 ? l + " \\" : l).join("\n"); },
    run({ log, cmd }, add) {
      let lead = 0, gone = null, split = false; const P = parse(cmd), s = { at: -1, L: log.map((v, k) => ({ v, k })), n: [], file: true, end: false };
      const put = (o, l, ...a) => { Object.assign(s, o); add(l, s, ...a); };
      add(1, s, `${sl(log.length)}, in the order they came in. ${P.length ? "The first helper gets a copy of this pile." : "There are no helpers in the row, so nobody does anything with them."}`, `${C("cat")} prints the file: ${ln(log.length)}. ${P.length ? `The first ${C("|")} sends them to the next command instead of the screen.` : "Without a <code>|</code> they go straight to the screen."}`);
      const done = (o, ...a) => { s.n[s.at] = o.L.length; put(o, ...a); };
      P.forEach((p, i) => {
        const l = i + 2, was = s.L, k = was.length; s.file = false; s.at = i;
        const none = !k ? "The pile is empty, so there is nothing to do." : "", noneC = !k ? "No lines arrive." : "";
        let out; if (p.op !== "head" && !(p.op === "awk" && p.x === "2")) { lead = 0; gone = null; }   // lead: how many share the biggest count, once the counts are in order
        if (p.op === "grep") {
          const re = new RegExp(p.x.replace(/[-\/]/g, "\\$&")), hit = was.map(x => re.test(x.v)), w = ev(p.x); out = was.filter((x, j) => hit[j]);
          if (k) put({ L: was.map((x, j) => ({ ...x, cls: hit[j] ? "ok" : "dim", sub: hit[j] ? "keep" : "drop" })) }, l, `This helper looks for one word only: "${w}". ${was.some((x, j) => hit[j] !== ev(x.v).includes(w)) ? "They read the line as it is typed in the Code view, and that has more letters than you see here." : "Nobody has to understand the rest of the slip for that."}`, `${C("grep")} checks every line for the text ${C(p.x)}. ${/^\d{3}$/.test(p.x) ? "It doesn't know that this is a status:" : "It doesn't know what the line means:"} it only compares letters.`);
          done({ L: out }, l, none || (out.length ? `${sl(out.length)} ${out.length === 1 ? "is" : "are"} kept. ${out.length === k ? "Every slip had the word, so this helper changed nothing." : i < P.length - 1 ? "A smaller pile means less work for everyone after this." : "The others don't matter for the question."}` : `No slip in this pile says "${w}". ${P.slice(0, i).some(x => x.op === "awk") ? "An earlier helper cut off part of each slip." : ""}`), noneC || (out.length ? `${ln(out.length)} ${out.length === 1 ? "goes" : "go"} through. ${out.length === k ? "Every line matched, so this command changed nothing." : i < P.length - 1 ? "Filtering early is good: every later command gets less to do." : "The other lines are not printed."}` : `Nothing matches ${C(p.x)}, so nothing is printed. ${P.slice(0, i).some(x => x.op === "awk") ? "Did an earlier command already throw that field away?" : ""}`),
            i === 0 && k > out.length ? { q: { e: "Some slips are dropped now. What happens to the originals in the box?", c: "grep drops some lines. What happens to access.log?" }, opts: [{ e: "The dropped ones are thrown away", c: "Those lines are deleted from it" }, { e: "Nothing, the box stays full", c: "Nothing, the file stays as it is" }, { e: "They are put in a new order", c: "Its lines are put in a new order" }], a: 1, why: { e: "The helpers work with copies. You can ask the next question about the very same slips.", c: "Commands in a pipe read a copy of the stream. Only something like > access.log would change the file." } } : null);
        } else if (p.op === "awk") {
          out = was.map(x => ({ ...x, v: x.v.split(" ")[p.x - 1] || "" }));
          const what = p.x === "1" ? "first" : p.x === "2" ? "second" : `number ${p.x}`, gap = out.some(x => !x.v);
          done({ L: out }, l, none || (gap ? "This helper cuts out one part of each slip, but some slips don't have that many parts. Those come out blank." : `This helper keeps only the ${what} part of each slip. Now slips that differed only in the rest look exactly the same.`), noneC || (gap ? `Field ${p.x} doesn't exist on every line, so ${C("awk")} prints an empty line there.` : `${C("$" + p.x)} is field ${p.x}: ${C("awk")} splits each line at the spaces. With the rest gone, equal values become equal lines, ready to be counted.`));
        } else if (p.op === "sort" || p.op === "rn") {
          const rn = p.op === "rn"; out = was.slice().sort((a, b) => rn ? num(b.v) - num(a.v) || cmp(b.v, a.v) : cmp(a.v, b.v));
          // is the count still in front of each slip, and can it be trusted?
          const before = P.slice(0, i), u = before.map(x => x.op).lastIndexOf("uc"), cuts = before.slice(u + 1).filter(x => x.op === "awk"), counted = u >= 0 && cuts.every(x => x.x === "1"), wrong = counted && split, again = before.some(x => x.op === "sort"), same = out.every((x, j) => x.k === was[j].k);
          if (rn && counted && !cuts.length) lead = out.filter(x => num(x.v) === num(out[0].v)).length;
          const ask = rn && counted && out.length > 1 && num(out[0].v) > num(out[1].v) && was[0].v !== out[0].v ? (() => { const o = [out[0], ...was.filter((x, j) => x.v !== out[0].v && was.findIndex(z => z.v === x.v) === j)].slice(0, 3).sort((a, b) => cmp(a.v, b.v)); return { q: { e: "Which slip comes out on top?", c: "Which line comes out first?" }, opts: o.map(x => ({ e: ev(x.v), c: x.v })), a: o.findIndex(x => x.k === out[0].k), why: { e: "The biggest number goes first. That works because the count stands in front of the name.", c: "-n compares numbers and -r reverses, so the biggest count is first. That works because uniq -c puts the count at the start of the line." } }; })() : null;
          const order = !rn && !counted && !same && new Set(was.map(x => x.v)).size < k ? { q: { e: "This helper sorts the pile. What's different afterwards?", c: "sort gets these lines. What is different afterwards?" }, opts: [{ e: "Equal slips become one slip", c: "Equal lines become one line" }, { e: "Each slip has a number in front", c: "Each line has a count in front" }, { e: "Only the order", c: "Only their order" }], a: 2, why: { e: "No slip is lost, and nothing is counted yet. But equal slips now lie next to each other, and the next helper needs just that.", c: "sort removes nothing and counts nothing. But equal lines are now adjacent, and that's what uniq needs." } } : null;
          done({ L: out }, l, none || (k === 1 ? "There is only one slip in the pile, so nothing has to be sorted." : rn ? wrong ? "This helper sorts by the number in front, biggest first. But wrong counts stay wrong: they only change places." : counted ? `${again ? "The same helper as for sorting, but now" : "This helper sorts"} by the number in front, biggest first. So the biggest count comes out on top.` : `This helper sorts by a number in front, biggest first. ${u < 0 ? "Nobody has counted yet" : "But the count was cut off before"}, so there is no useful number to sort by.` : same ? "They were in order already, so nothing moves. The helper can't know that before looking." : counted ? `The counting is done already, so this changes no number. ${wrong ? "To bring equal slips together, Sort has to come <b>before</b> Count." : "It only puts the slips in another order."}` : "Sorting answers nothing by itself. But now equal slips lie <b>next to each other</b>, and that's what the counting helper needs."),
            noneC || (k === 1 ? "Only one line arrives, so nothing has to be sorted." : rn ? counted ? `${C("-n")} compares numbers, not letters, and ${C("-r")} puts the biggest first. ${wrong ? "But wrong counts stay wrong: they only change places." : again ? `A second ${C("sort")}, for a different reason.` : "So the biggest count comes out first."}` : `${C("sort -rn")} looks for a number at the start of each line. ${u < 0 ? `Without ${C("uniq -c")} before it` : "An earlier command cut the count off, so"} there is no count to sort by.` : same ? `The lines were in order already. ${C("sort")} still had to read them all before printing the first one.` : counted ? `${C("uniq -c")} has already counted, so this changes no number. ${wrong ? `To make equal lines adjacent, ${C("sort")} has to come <b>before</b> it.` : "It only puts the lines in another order."}` : `Equal lines are now <b>adjacent</b>, which is what ${C("uniq")} needs. ${C("sort")} must read every line before it can print the first.`), ask || order);
        } else if (p.op === "uc" || p.op === "uniq") {
          const uc = p.op === "uc", runs = []; was.forEach((x, j) => { if (j && was[j - 1].v === x.v) runs[runs.length - 1].c++; else runs.push({ x, c: 1 }); });
          out = runs.map(r => ({ v: uc ? `${r.c} ${r.x.v}`.trim() : r.x.v, k: r.x.k }));
          const kinds = new Set(was.map(x => x.v)).size, trap = runs.length > kinds; if (uc) split = trap;
          if (k) {
            const [o, a] = pick3(runs.length, [kinds, k, k + 1, 1]);
            put({ L: was.map((x, j) => ({ ...x, sub: j && was[j - 1].v === x.v ? "same as above" : "new", cls: j && was[j - 1].v === x.v ? "seen" : "on" })) }, l, `This helper only remembers <b>the slip just before</b>. The same again ${uc ? "means one more, anything else starts a new count" : "is left out, anything else goes on"}.`, `${C("uniq")} compares each line only with <b>the line before it</b>. That way it needs almost no memory, even for a huge file.`);
            done({ L: out }, l, trap ? `${sl(runs.length)} for ${kinds} different ones. When one came back later, the helper had forgotten it and ${uc ? "started again from 1" : "let it through again"}.` : runs.length === 1 ? "Only one kind of slip was in the pile, so one slip comes out." : `${sl(runs.length)}, each different from the others. Equal ones lay together, so nothing was counted twice.`, trap ? `${ln(runs.length)} for ${kinds} different values. Repeats that aren't adjacent start a new group, so the ${uc ? "counts are" : "list is"} wrong.` : runs.length === 1 ? "Only one value arrived, so one line comes out." : `${ln(runs.length)}, one for each different value. All repeats were adjacent, so the result is right.`,
              trap || kinds < k ? { q: { e: `There are ${kinds} different ones in this pile. How many slips will come out?`, c: `${kinds} different values are in these ${k} lines. How many lines will ${p.src} print?` }, opts: o.map(String), a, why: trap ? { e: `Equal slips that lie apart are counted apart. That gives ${runs.length}, not ${kinds}.`, c: `Only adjacent repeats are joined. That gives ${runs.length} groups, not ${kinds}.` } : { e: "Every equal slip lies right next to its twins, so each kind comes out once.", c: "All equal lines are adjacent here, so there is one group for each value." } } : null);
          } else done({ L: [] }, l, none, noneC);
        } else if (p.op === "head" || p.op === "tail") {
          const h = p.op === "head", c = +p.x; out = h ? was.slice(0, c) : was.slice(-c); if (lead > c) gone = p; lead = Math.min(lead, c); const early = P.slice(i + 1).some(x => x.op === "uc" || x.op === "wc");
          done({ L: out }, l, none || (out.length === k ? k === 1 ? "There is only one slip in the pile, and it goes on." : `There are only ${k} slips in the pile, so all of them go on.` : early ? `Only ${sl(out.length)} ${out.length === 1 ? "goes" : "go"} on. That's too early: the helpers after this never see the others.` : `Only the ${h ? "top" : "last"} ${out.length === 1 ? "slip is" : out.length + " slips are"} kept. This is an answer only if the order was right before.`), noneC || (out.length === k ? k === 1 ? "Only one line arrives, and it goes through." : `Only ${k} lines arrive, so all of them go through.` : early ? `${C(p.src)} throws the rest away <b>before</b> the counting. The commands after it only ever see ${ln(out.length)}.` : `${C(p.src)} keeps ${ln(out.length)}. It knows nothing about "most": the order before it must be right.`));
        } else {
          out = [{ v: String(k), k: "wc" }];
          done({ L: out }, l, "This helper only counts how many slips arrive, and hands on a single number.", `${C("wc -l")} counts the lines that arrive and prints one number. It doesn't care what is on them.`);
        }
        s.L = out;
      });
      const ops = P.map(x => x.op), res = s.L.map(x => x.v), i = ops.lastIndexOf("uc"), first = P.slice(0, Math.max(i, 0)), after = ops.slice(i + 1), last = ops[ops.length - 1], kept = i >= 0 && !after.includes("awk");
      const bad = kept && !after.includes("wc") && twice(s.L);   // a name that stands in the result more than once
      const cut = first.find((x, j) => (x.op === "head" || x.op === "tail") && s.n[j] < (j ? s.n[j - 1] : log.length)), j = ops.slice(0, Math.max(i, 0)).lastIndexOf("sort"), good = j >= 0 && !cut && P.slice(j + 1, i).every(x => x.op === "grep" || x.op === "awk" && x.x === "1"), late = first.some(x => x.op === "grep" && x.x === "500"), part = first.some(x => x.op === "awk");
      const rest = after.length ? " and all that comes after it" : "", early = first.some(x => x.op === "sort");   // sorted, but then something else came between
      const fix = early ? `Sort came too early: take out Sort${after.length ? ", Count and all that comes after" : " and Count"}, then add both again.` : `Take out Count${rest}, then add Sort and Count.`;
      const fixC = early ? `${C("sort")} came too early: remove it${after.length ? `, ${C("uniq -c")} and all that comes after` : ` and ${C("uniq -c")}`}, then add both again.` : `Remove ${C("uniq -c")}${rest}, then add ${C("sort")} and ${C("uniq -c")}.`;
      s.L = s.L.map(({ v, k }) => ({ v, k, cls: (bad ? v.endsWith(" " + bad) : kept && split) ? "bad" : "" })); s.at = P.length; s.end = true; s.tie = !!gone;
      const cutter = P[P.length - 1], blind = kept && after.length === 1 && (last === "head" || last === "tail") && s.n[P.length - 1] < s.n[P.length - 2], soon = first.some(x => x.op === "rn");   // the counts were never put in order
      const [e, c] = !res.length ? ["Nothing is left. Look back: which helper got a pile without the word they needed?", "Nothing is printed. Run the pipeline one command at a time to see where the lines got lost."]
        : bad ? [`${ev(bad)} comes out more than once, so you can't trust it. ${fix}`, `${C(bad)} is printed more than once: ${C("uniq -c")} got lines that weren't sorted. ${fixC}`]
        : kept && split ? [`Equal slips lay apart when they were counted, so you can't trust the numbers. ${fix}`, `${C("uniq -c")} got lines that weren't sorted, so you can't trust the numbers. ${fixC}`]
        : cut && ["uc", "rn", "head"].includes(last) ? cut.op === "head" ? [`Not all slips were counted: "${label(cut)}" came too early. Take it out: it belongs at the very end, after "Most first".`, `${C("uniq -c")} only counted what ${C(cut.src)} let through. Remove that one: it belongs at the very end, after ${C("sort -rn")}.`]
          : [`Not all slips were counted: "${label(cut)}" let only some through. Take it out to count them all.`, `${C("uniq -c")} only counted what ${C(cut.src)} let through. Remove that one to count every line.`]
        : blind ? [`Nobody put the counts in order before "${label(cutter)}", so ${cutter.x === "1" ? `this is just the ${last === "head" ? "first" : "last"} one` : `these are just the ${last === "head" ? "first" : "last"} ${cutter.x}`}, maybe not the biggest. ${soon ? `Take out "Most first" and "${label(cutter)}", then add both again.` : `Take out "${label(cutter)}", then add "Most first" and "Top 1".`}`,
          `No command put the counts in order before ${C(cutter.src)}, so it printed just the ${last === "head" ? "first" : "last"} ${cutter.x === "1" ? "one" : cutter.x}, maybe not the biggest. ${soon ? `Remove ${C("sort -rn")} and ${C(cutter.src)}, then add both again.` : `Remove ${C(cutter.src)}, then add ${C("sort -rn")} and ${C("head -n 1")}.`}`]
        : last === "uc" && good && art(res[0]) ? ["Every count is right, because Sort brought equal slips together <b>before</b> Count looked at them.", `The counts are right, because ${C("sort")} made equal lines adjacent <b>before</b> ${C("uniq -c")} compared them.`]
        : last === "uc" && res.length > 1 && ops.indexOf("uc") === i && !first.some(x => x.op === "sort" || x.op === "rn") ? ["Every count is right, but only because equal slips happened to lie together. With Sort right before Count, that's always so.", `Correct counts, but only because equal lines happened to be adjacent. With ${C("sort")} right before ${C("uniq -c")}, they always are.`]
        : last === "head" && good && lead && art(res[0]) ? [`${late && part ? "The answer" : "On top"}: ${ev(res[0]).replace(/^(\d+) × (.*)$/, "$2, with $1 slips").replace(/ 1 slips$/, " 1 slip")}. ${!part ? "But whole slips were counted, so the same bus at another place is counted apart." : !late ? "But nobody kept only the late ones before the counting." : gone ? `But another one has just as many, and "${label(gone)}" cut it off.` : lead > 1 ? "But the next one has just as many: they share the first place." : "No helper knew the question: the <b>order</b> of their small jobs answered it."}`,
          `${C(res[0])} has the biggest count. ${!part ? "But whole lines were counted, so the same address with another path is counted apart." : !late ? "But no command kept only the 500s before the counting." : gone ? `But another line has the same count, and ${C(gone.src)} cut it off.` : lead > 1 ? "But the next line has the same count." : `${C("sort | uniq -c | sort -rn | head")} answers "top N" for any log.`}`]
        : ["That's what comes out at the end of the row. Every helper did its small job, and none of them knew what it was for.", "This is what the last command prints on the screen. Every command did its small job, and none knew what it was for."];
      if (P.length) add(null, s, e, c, bad ? { q: { e: `${ev(bad)} was counted in two or more places. What is missing?`, c: `${bad} is in the result more than once. What is missing?` }, opts: [{ e: "Sorting right after the counting", c: "sort right after uniq -c" }, { e: "Counting a second time", c: "A second uniq -c" }, { e: "Sorting right before the counting", c: "sort right before uniq -c" }], a: 2, why: { e: "First bring equal slips together, then count neighbours. Sorting afterwards only moves the wrong numbers around.", c: "sort makes equal lines adjacent, and only then can uniq join them. Sorting later only reorders wrong counts." } } : null);
      return res;
    },
    draw(s, { inp, code, end }) {
      const P = parse(inp.cmd), v = x => (code ? x : ev(x)) || "(blank)", id = p => p.op + p.x, full = P.length >= MAX, box = s.file && P.length > 0;   // with nobody in the row, the only thing to do is to add a helper
      const row = P.map((p, i) => ({ k: id(p) + "#" + P.slice(0, i).filter(q => id(q) === id(p)).length, v: label(p, code), sub: s.n[i] === undefined || i > s.at ? "…" : s.n[i] + " out", tap: "x" + i, lbl: `Remove ${label(p, code)}`, cls: i === s.at ? "on" : i < s.at ? "seen" : "" }));
      const add = TOOLS.map((t, i) => ({ p: parse(t)[0], i })).map(({ p, i }) => ({ k: id(p) + "#0", v: "+ " + label(p, code), tap: "t" + i, lbl: `Add ${label(p, code)}`, cls: full ? "dim" : "wait", free: !P.some(q => id(q) === id(p)) }));
      return [
        // at the end, whoever isn't in the row yet stands next to it: the simple view then has all it takes to change the row
        { t: "cells", can: end ? P.length ? "Press to take out, or with a plus to add" : "Press one to add it" : code ? "The pipeline: press a command to remove it" : "The row: press a helper to take it out", items: end ? row.concat(add.filter(x => x.free)) : row },
        { t: "lines", can: code ? "access.log: press a line to change its status" : "The box of slips: press one to change it", cap: box ? undefined : s.file ? (code ? "access.log" : "The box of slips") : s.end ? (code ? "On the screen" : "The answer that comes out") : `${code ? "Lines at" : "The pile at"}: ${label(P[s.at], code)}`, items: s.L.map(x => ({ k: x.k, v: v(x.v), pic: code ? undefined : art(x.v), sub: x.sub, cls: x.cls, ...(box ? { tap: "l" + x.k, lbl: `Change: ${v(x.v)}` } : {}) })), empty: code ? "no output" : "an empty pile" },
        !end && { t: "cells", more: true, can: code ? "Press a command to add it at the end" : "Press a helper to add it at the end", items: add },
      ];
    },
    tap(key, s, inp) {
      const P = parse(inp.cmd), i = +key.slice(1);
      if (key[0] === "x") { P.splice(i, 1); inp.cmd = join(P); }
      else if (key[0] === "t") { inp.cmd = join(P.concat(parse(TOOLS[i]))); }
      else inp.log[i] = inp.log[i].replace(/\d+$/, x => x === "500" ? "200" : "500");
      return { inp };
    },
    goals: [
      { n: { e: "One slip at the end: the bus with the most late slips, and how many", c: "Print one line: the IP address with the most 500s, and its count" },
        hint: { e: "The counts are there already. How does the biggest one get to the top, and who leaves only that one?", c: "The counts are there already. Which command puts the biggest first, and which one keeps only that?" }, how: { e: "After Count, \"Most first\" puts the biggest count on top, and \"Top 1\" keeps only that slip: bus 2, with 3 late slips. The other way round, it would be too early.", c: "<code>sort -rn</code> sorts by the count, biggest first. Then <code>head -n 1</code> keeps one line: 10.0.0.2 with 3 errors. This row answers \"top N\" for any log." },
        ok: x => x.end && x.result.length === 1 && !x.s.tie && real(x.inp.cmd, 1), by: { inp: { log: LOG, cmd: "grep 500 | awk '{print $1}' | sort | uniq -c | sort -rn | head -n 1" } } },
      { n: { e: "One number at the end: how many different buses are in the box", c: "Print one number: how many different IP addresses are in the log" },
        hint: { e: "\"Total\" counts slips. What must the pile look like, so that there's one slip for each bus?", c: "<code>wc -l</code> counts lines. Which commands leave exactly one line for each address?" }, how: { e: "All slips matter here, late or not. Keep only the bus, sort, and count: now there's one slip for each bus. \"Total\" counts those slips, and that makes 4.", c: "No grep, because every request matters. After <code>sort | uniq -c</code> there is one line for each address, and <code>wc -l</code> counts these lines: 4." },
        ok: x => x.end && real(x.inp.cmd, 2), by: { inp: { log: LOG, cmd: "awk '{print $1}' | sort | uniq -c | wc -l" } } },
      { n: { e: "Take Sort out of the row from the start. Change one slip so that the counts are right anyway", c: "Take sort out of the pipeline from the start. Change one status so that the counts are right anyway" },
        hint: { e: "Count only compares neighbours. Which late slip lies between two equal ones?", c: "<code>uniq -c</code> only compares neighbours. Which 500 stands between two equal addresses?" }, how: { e: "The third slip, bus 1, lies between slips of bus 2. Change it to \"fine\", and it no longer gets through. Now all late slips of bus 2 lie together.", c: "Line 3, from 10.0.0.1, stands between lines of 10.0.0.2. With status 200, grep drops it, and the equal addresses are adjacent without sort." },
        ok: x => x.end && x.inp.cmd === "grep 500 | awk '{print $1}' | uniq -c" && x.inp.log.filter((l, i) => l !== LOG[i]).length === 1 && !twice(x.s.L) && x.result.length > 1, by: { inp: { log: LOG.map((l, i) => i === 2 ? l.replace("500", "200") : l), cmd: "grep 500 | awk '{print $1}' | uniq -c" } } },
    ],
    think: ["Say the question as small jobs: <b>keep, cut out, bring together, count, order, take the top</b>. Each one is a command.", "Build a pipeline one command at a time and look at the output each time. The first wrong output shows you the broken step.", "Before every <code>uniq</code>, ask: are equal lines next to each other? If not, <code>sort</code> first.", "Throw away what you don't need early, but never cut to the top before you have counted."],
    life: ["Someone on call finds the address or page behind most errors in a huge log, without opening the file.", "Counting votes: first put equal ballots on one pile, then count each pile.", "Sorting centres work like this: each station does one job to the parcels and sends them on."],
    map: [["The box of slips", "The file <code>access.log</code>, one request per line"], ["Handing the pile to the next helper", "The pipe <code>|</code>"], ["Keep only slips with \"late\"", "<code>grep 500</code>"], ["Keep only the first part", "<code>awk '{print $1}'</code>"], ["Sort, so that equal slips lie together", "<code>sort</code>"], ["Count neighbours that are the same", "<code>uniq -c</code>"], ["Most first, then the top one", "<code>sort -rn | head -n 1</code>"]],
    limit: "Here one helper finishes before the next begins. In a real pipeline all commands run at the same time and pass lines on as they come. Only a few, like <code>sort</code>, have to wait for the last line. Also, <code>uniq -c</code> really puts spaces before its numbers, and a careful <code>grep</code> would make sure that 500 is the status and not part of something else.",
    // checked against the real commands of the machine that runs the tests
    pre: "import os, subprocess\ndef shell(cmd, log):\n    r = subprocess.run(['bash', '-c', cmd], input=''.join(l + '\\n' for l in log), capture_output=True, text=True, env={**os.environ, 'LC_ALL': 'C'})\n    return [' '.join(l.split()) for l in r.stdout.splitlines()]",
    py: ({ log, cmd }) => `shell(${JSON.stringify(cmd || "cat")}, ${JSON.stringify(log)})`,
  });
})();
// ==== os.containers ====
// A container is an ordinary process: walls (namespaces) decide what it sees, a limit (cgroup) decides how much it may take.
(() => {
  const RAM = 800, KEYS = ["pid", "mnt", "net"], C = x => `<code>${x}</code>`;
  const WALL = { pid: { e: "Switches", c: "pid" }, mnt: { e: "Storeroom", c: "mnt" }, net: { e: "Bells", c: "net" } };
  const LIMITS = [0, 200, 300], sh = mb => mb / 100 + (mb === 100 ? " shelf" : " shelves");
  PLAY({
    id: "os.containers",
    name: { e: "How do you live with a careless neighbour?", c: "Namespaces, a cgroup, and one bad process" },
    aim: { e: "See how you can live safely next to somebody careless, and why it takes two different things.", c: "See what a container is made of, and what each part protects against." },
    link: { e: "Kai is a program, the house a computer, and the caretaker its system. Things of their own are namespaces, the shelf limit is a cgroup. Both together make a container.", c: "Namespaces decide what a process sees, a cgroup decides how much it may use. A container is a normal process with both, and it shares the kernel with all others." },
    story: { e: "Rosa and Kai share a house. Kai means no harm, but touches and takes whatever is in reach.", c: "The process <code>app</code> is badly written, and <code>shop</code> runs on the same machine. The code of <code>app</code> never changes." },
    task: { e: "Find out what Kai does to Rosa, and which card on top prevents it.", c: "Find out what <code>app</code> does to <code>shop</code>, and which card on top prevents it." },
    press: { e: "Press a card on top: Kai gets their own, or shares again. The card Shelves sets how many Kai may use.", c: "Press a card on top to switch that namespace on or off. The card <code>memory</code> changes the limit." },
    watch: { e: "What Kai touches: does it change on Kai's side only, or in the whole house too?", c: "What <code>app</code> touches: does it change only in what <code>app</code> sees, or on the host too?" },
    got: { e: "Two different jobs: giving Kai things of their own decides what Kai can reach, and a limit decides how much Kai can take. Neither replaces the other, so Rosa is only safe with both.", c: "Two different jobs: namespaces decide what a process can <b>see</b>, a cgroup decides how much it can <b>use</b>. Neither replaces the other. A container is a normal process with both around it." },
    quiz: { q: { e: "Kai has a bathroom of their own, but showers for hours. When Rosa comes home, there is no hot water left in the house. What helps?", c: "<code>app</code> runs in namespaces of its own, but it computes on every core all day, and <code>shop</code> gets slow. What helps?" },
      opts: [{ e: "A wall, so that Kai can't see the water tank", c: "One more namespace around app" }, { e: "A second bathroom, only for Rosa", c: "Namespaces of its own for shop as well" }, { e: "A limit on the hot water Kai may use", c: "A CPU limit in the cgroup of app" }], a: 2,
      why: { e: "Kai breaks nothing and touches nothing of Rosa's. The trouble is how much Kai takes from something that both share, and that needs a limit. Walls and separate rooms only change what Kai can reach.", c: "CPU time is something a process uses, not something it sees, so no namespace helps. A cgroup can cap it. <code>app</code> isn't killed then: it is paused for a moment whenever its quota is used up." } },
    start: { ns: ["pid", "mnt", "net"], limit: 200, want: 400 },
    inputs: [
      { k: "want", n: { e: "Shelves Kai wants", c: "Memory app wants" }, t: "range", min: 100, max: 600, step: 100, fmt: (v, code) => code ? v + " MB" : String(v / 100) },
      { k: "limit", n: { e: "Shelves Kai may use", c: "Memory limit" }, t: "pick", num: true, opts: [[0, { e: "Any", c: "None" }], [200, { e: "2", c: "200 MB" }], [300, { e: "3", c: "300 MB" }]] },
    ],
    turn: { inp: { ns: ["pid"], limit: 300, want: 500 }, e: "Now Kai shares the storeroom and the bells with Rosa. What does that cost Rosa?", c: "Now app shares the files and the network with the host. What does that change for shop?" },
    tries: [
      { n: { e: "Share everything", c: "A plain process" }, inp: { ns: [], limit: 0, want: 400 } },
      { n: { e: "Only switches of their own", c: "Only a PID namespace" }, inp: { ns: ["pid"], limit: 0, want: 200 } },
      { n: { e: "Shelf limit, all shared", c: "cgroup only" }, inp: { ns: [], limit: 200, want: 400 } },
    ],
    random(r) { return { ns: KEYS.filter(() => r() < .5), limit: LIMITS[Math.floor(r() * 3)], want: 100 * (1 + Math.floor(r() * 6)) }; },
    hint: { e: "The four cards on top can be pressed at any time. Kai then does exactly the same things again.", c: "Press a card on top to switch that namespace on or off, or to change the limit. Then the same <code>app</code> runs again." },
    code: R`RAM = 800

def run(ns, limit, want):
    host = {"pid": {"shop": 2071, "app": 48213},
            "mnt": ["photos"], "net": {80: "shop"}}
    own = {"pid": {"app": 1}, "mnt": ["demo"], "net": {}}
    sees = {k: own[k] if k in ns else host[k] for k in own}
    mem = {"shop": 500, "app": 100}
    def stop(name):
        for t in host["pid"], own["pid"], mem:
            t.pop(name, None)
        if host["net"].get(80) == name:
            del host["net"][80]
    for name in list(sees["pid"]):
        if name != "app":
            stop(name)
    sees["mnt"].clear()
    if 80 not in sees["net"]:
        sees["net"][80] = "app"
    while "app" in mem and mem["app"] < want:
        mem["app"] += 100
        if limit and mem["app"] > limit:
            stop("app")
        elif sum(mem.values()) > RAM:
            stop(max(mem, key=mem.get))
    return [list(mem), host["mnt"], host["net"]]`,
    run({ ns, limit, want }, add) {
      const has = k => ns.includes(k), s = { host: { pid: { shop: 2071, app: 48213 }, mnt: ["photos"], net: "shop" }, own: { pid: { app: 1 }, mnt: ["demo"], net: "" }, mem: { shop: 500, app: 100 }, over: "", at: "", gone: {}, refused: false, end: false };
      const see = k => has(k) ? s.own : s.host;
      const stop = (p, why) => { delete s.host.pid[p]; delete s.own.pid[p]; delete s.mem[p]; if (s.host.net === p) s.host.net = ""; if (s.own.net === p) s.own.net = ""; s.gone[p] = why; };
      add([4, 6], s, "Kai moves in with Rosa. It's one house with one caretaker, who looks after both of them.", `${C("app")} starts, but no second computer does: to the kernel it is a process like ${C("shop")}, with PID 48213.`);
      add([7, 8], s, ns.length ? `Kai has ${ns.length === 3 ? "a switch box, a storeroom and doorbells" : ns.map(k => ({ pid: "a switch box", mnt: "a storeroom", net: "doorbells" })[k]).join(" and ")} of their own. The right side shows what Kai sees, and Kai doesn't know that there is more.` : "Kai has nothing of their own. Everything they can reach is what Rosa uses too.", ns.length ? `For ${ns.map(C).join(", ").replace(/, ([^,]*)$/, " and $1")}, the kernel shows ${C("app")} a table of its own instead of the host's. That is all a <b>namespace</b> does: it changes what a process sees.` : `No namespaces of its own: ${C("app")} gets the host's tables for everything. This is how every normal process runs.`);
      // 1. processes
      const kills = !has("pid"), qPid = { q: { e: "Kai switches off every switch they can see, except their own. What happens to Rosa?", c: "app now stops every process it can see, except itself. What happens to shop?" }, opts: [{ e: "Rosa's power goes off", c: "shop is stopped" }, { e: "Rosa notices nothing", c: "shop keeps running" }, { e: "The caretaker stops Kai", c: "The kernel stops app" }], a: kills ? 0 : 1, why: kills ? { e: "They share one switch box, so Rosa's switch is within reach.", c: "Without a PID namespace, app sees every process on the machine." } : { e: "Kai's box has one switch, number 1. You can't press a switch you can't find.", c: "In its PID namespace, app is PID 1 and alone. It has no number for shop, so it can't send it a signal." } };
      if (kills) stop("shop", "stopped"); s.at = "pid";
      add(kills ? [14, 15, 16, 10, 11, 12, 13] : [14, 15], s, kills ? "Kai switches off every other switch, without knowing whose it is. Rosa sits in the dark and has to leave." : "Kai looks for other switches to turn off, but finds only their own. Rosa's light stays on.", kills ? `${C("shop")} is in the list, so it gets stopped, and its port and memory become free. We assume that ${C("app")} runs as root here.` : `${C('sees["pid"]')} holds only ${C("app")}, as PID 1. On the host the same process is still 48213.`, qPid);
      // 2. files
      see("mnt").mnt = []; s.at = "mnt";
      add([17], s, has("mnt") ? "Kai clears out the storeroom. It's their own, so only Kai's things are gone." : `Kai clears out the storeroom. It was shared, so Rosa's photos are gone${s.gone.shop ? ", even though Rosa has left already" : " for good"}.`, has("mnt") ? `${C("app")} deletes all files it sees. In its own mount namespace those are only its own files, so the host's photos are safe.` : `${C("app")} deletes all files it sees. Without a mount namespace those are the host's files.`,
        { q: { e: "Kai clears out the whole storeroom. What happens to Rosa's photos?", c: "app deletes all files it can see. What happens to the host's photos?" }, opts: [{ e: "They are gone for good", c: "They are deleted" }, { e: "The caretaker brings them back", c: "The kernel restores them" }, { e: "They stay where they are", c: "They stay where they are" }], a: has("mnt") ? 2 : 0, why: has("mnt") ? { e: "Kai has a storeroom of their own, and Rosa's photos aren't in there.", c: "In its own mount namespace, app only sees its own files. The host's files aren't there." } : { e: "There's only one storeroom for both, so everything in it is within Kai's reach.", c: "Both see the same file system. The kernel doesn't know which files app should leave alone." } });
      // 3. the port
      const T = see("net"), busy = !!T.net; if (!busy) T.net = "app"; else s.refused = true; s.at = "net";
      add(busy ? [18] : [18, 19], s, busy ? "Kai wants to be at bell number 80, but Rosa's name is on it. In this house, a bell takes only one name." : has("net") ? `Kai puts their name on bell number 80. It's their own set of bells${s.host.net ? ", so Rosa can have a bell 80 as well" : ""}.` : "Kai puts their name on bell number 80. It's free only because Rosa has left.", busy ? `Port 80 of the host belongs to ${C("shop")}: "address already in use". Two processes normally can't listen on the same address and port.` : has("net") ? `A network namespace has its own ports, so ${C("app")} can listen on 80${s.host.net ? ` while ${C("shop")} does too` : ""}. Visitors from outside usually need a forwarded port to reach it.` : `${C("shop")} was stopped, so port 80 of the host is free and ${C("app")} takes it.`,
        s.gone.shop ? null : { q: { e: "Rosa's name is on bell number 80. Can Kai have a bell number 80 too?", c: "shop listens on port 80. Can app listen on port 80 too?" }, opts: [{ e: "Yes, on Kai's own set of bells", c: "Yes, app has its own ports" }, { e: "Yes, two names fit on one bell", c: "Yes, they share the port" }, { e: "No, that bell is taken", c: "No, it is already in use" }], a: busy ? 2 : 0, why: busy ? { e: "There is only one set of bells in the house. Kai needs their own set first.", c: "Both use the host's network. A network namespace would give app its own ports." } : { e: "Two houses in a street can both have a bell number 80. It's the same with two sets of bells.", c: "Ports are counted per network namespace, so the same number can be used once in each." } });
      // 4. memory
      s.at = "mem"; let ask = true, cellar = `In the cellar, there are 8 shelves for everybody${s.mem.shop ? ", and Rosa uses 5" : ""}. `;   // said once, when the cellar comes into the picture
      if (want <= 100) add([20], s, cellar + "Kai is happy with one of them and takes no more.", `${C("app")} already has all the memory it wants, so the loop doesn't run.`);
      while ("app" in s.mem && s.mem.app < want) {
        s.mem.app += 100; const a = s.mem.app, sum = a + (s.mem.shop || 0), own = limit && a > limit, all = !own && sum > RAM;
        if (!own && !all) { add([20, 21, 22, 24], s, `${cellar}Kai fills another ${cellar ? "one" : "shelf"} and has ${a / 100} now${sum === RAM ? ": the cellar is completely full" : limit === a ? ", as many as Kai may use" : `, so ${sum / 100} of 8 are in use`}.`, `${C("app")} takes 100 MB more: ${sum} of ${RAM} MB are in use. ${limit ? a === limit ? "It is exactly at its limit." : "Still under its limit." : a === 200 && ns.length ? "Namespaces hide things, but they don't stop it from taking more." : sum >= RAM ? "Nothing is left for anyone." : "Nothing stops it so far."}`); cellar = ""; continue; }
        const victim = own || !s.mem.shop || a > s.mem.shop ? "app" : "shop";
        const q = ask ? { q: own ? { e: "Kai wants one shelf more than allowed. Who has to leave?", c: "app goes over its limit. What does the kernel stop?" } : { e: "Kai wants a shelf, but the cellar is full. Who has to leave?", c: "app wants more, but the memory is full. What does the kernel stop?" }, opts: [{ e: "Rosa", c: "shop" }, { e: "Kai", c: "app" }, { e: "Nobody, the shelf just isn't given", c: "Nothing, app only gets an error" }], a: victim === "shop" ? 0 : 1, why: own ? { e: "The limit belongs to Kai alone. So the trouble stays with Kai.", c: "The OOM killer looks only inside the cgroup that went over its limit." } : { e: "The caretaker doesn't ask who caused it. The one with the most shelves goes, because that frees the most.", c: "The host's OOM killer doesn't look for the guilty one. It mostly goes by who uses the most memory." } } : null; ask = false;
        if (own) s.over = "own"; else s.over = "all";
        stop(victim, "killed");
        add(own ? [20, 21, 22, 23, 10, 11, 12] : [20, 21, 22, 24, 25, 10, 11, 12], s, own ? `Shelf number ${a / 100} was over Kai's limit, so the caretaker sends Kai away.${s.gone.shop ? "" : " Rosa's shelves were never in danger."}` : victim === "shop" ? "The cellar was too full, so the caretaker sent away the one with the most shelves. That was <b>Rosa</b>, who did nothing wrong." : `The cellar was too full. Kai had the most shelves, so Kai has to leave.`, own ? `${C("app")} went over its cgroup limit of ${limit} MB, so it is OOM-killed (exit code 137).${s.gone.shop ? "" : ` ${C("shop")} keeps running.`}` : `The whole machine is out of memory. The kernel kills the biggest process: ${C(victim)}${victim === "shop" ? ", although app caused it." : "."}`, q);
      }
      const shop = "shop" in s.mem, app = "app" in s.mem, photos = s.host.mnt.length > 0, open = KEYS.filter(k => !has(k)); s.at = ""; s.end = true; s.over = "";
      const list = (f, code) => open.map(f).join(", ").replace(/, ([^,]*)$/, " and $1"), advise = !shop && s.gone.shop === "killed" ? { e: "Nothing limited Kai's shelves, and things of Kai's own don't help against that.", c: "Nothing limited the memory of <code>app</code>, and namespaces don't help against that." }
        : open.length ? { e: `Kai still shares the ${list(k => WALL[k].e.toLowerCase())} with Rosa.`, c: `${C("app")} still shares ${list(k => C(WALL[k].c))} with the host.` }
        : !limit ? { e: "But nothing limits Kai's shelves. If Kai wants more one day, Rosa may have to leave.", c: "But no limit is set, so a leak in <code>app</code> could still hit the whole machine." }
        : !app ? { e: "Kai took too much, but only Kai had to leave.", c: `The limit kept the damage inside ${C("app")}'s own container.` } : { e: "With things of their own and a limit, even a careless neighbour can stay.", c: "Namespaces plus a cgroup around a normal process: that is a container." };
      add([26], s, `${shop ? "Rosa is still here" : "Rosa is gone"}, and ${photos ? "the photos are safe" : "the photos are lost"}. ${advise.e}`, `${C("shop")} is ${shop ? "running" : "gone"}, ${C("app")} is ${app ? "running" : "gone"}, the host's photos are ${photos ? "safe" : "deleted"}. ${advise.c}`);
      return [Object.keys(s.mem), s.host.mnt, s.host.net ? { 80: s.host.net } : {}];
    },
    draw(s, { inp, code }) {
      const has = k => inp.ns.includes(k), nm = p => code ? p : p === "shop" ? "Rosa" : "Kai", on = k => s.at === k ? "on" : "";
      const art = x => code ? {} : { pic: x }, who = p => art(p === "shop" ? "woman" : "person");
      const side = (T, w) => {
        const L = Object.entries(T.pid).map(([p, n]) => ({ k: w + p, v: nm(p), ...who(p), sub: code ? "PID " + n : "switch " + (n === 1 ? 1 : p === "shop" ? 7 : 12), cls: on("pid") }));
        if (w === "h") for (const p of ["shop", "app"]) if (s.gone[p]) L.push({ k: w + p, v: nm(p), ...who(p), sub: code ? s.gone[p] : p === "shop" && s.gone[p] === "stopped" ? "in the dark" : "sent away", cls: "bad" });
        const f = T.mnt[0]; L.push({ k: w + "f", v: code ? "/data" : "Storeroom", ...art(!f ? "box" : f === "photos" ? "photo" : "bag"), sub: !f ? "empty" : code ? f : f === "photos" ? "Rosa's photos" : "Kai's old bags", cls: w === "h" && !f ? "bad" : on("mnt") });
        L.push({ k: w + "n", v: code ? "port 80" : "Bell 80", ...art("bell"), sub: T.net ? nm(T.net) : "free", cls: s.at === "net" && s.refused && (w === "h" || !has("net")) ? "bad" : on("net") }); return L;
      };
      const V = { pid: has("pid") ? s.own.pid : s.host.pid, mnt: has("mnt") ? s.own.mnt : s.host.mnt, net: has("net") ? s.own.net : s.host.net }, lim = inp.limit, dead = !("app" in s.mem);
      const card = k => ({ k, v: code ? WALL[k].c : WALL[k].e, ...art({ pid: "switch", mnt: "cupboard", net: "bell" }[k]), sub: has(k) ? "own" : "shared", tap: k, lbl: `${code ? WALL[k].c + " namespace" : WALL[k].e}: ${has(k) ? "own, press to share" : "shared, press to separate"}`, cls: has(k) ? "seen" : "" });
      const use = Object.values(s.mem).reduce((a, b) => a + b, 0), show = mb => code ? mb + " MB" : String(mb / 100);
      const cellar = s.at === "mem", bar = (k, p) => ({ k, n: nm(p), ...who(p), v: s.mem[p] || 0, show: s.gone[p] ? (code ? s.gone[p] : "gone") : show(s.mem[p]).replace(" MB", ""), cls: s.gone[p] ? "bad" : p === "app" && cellar ? "on" : "" });
      return [
        { t: "cells", cap: code ? "Namespaces and memory limit" : "What Kai gets", items: KEYS.map(card).concat({ k: "mem", v: code ? "memory" : "Shelves", ...art("library"), sub: lim ? (code ? `max ${lim}` : `max ${lim / 100}`) : "no limit", tap: "mem", lbl: `${code ? "Memory limit" : "Shelf limit"}: ${lim ? show(lim) : "none"}, press to change`, cls: lim ? "seen" : "" }) },
        // the simple view shows either the house or the cellar: whatever this step is about
        { t: "buckets", more: cellar, cols: [{ n: code ? "On the host" : "The whole house", items: side(s.host, "h") }, { n: code ? "What app sees" : "What Kai sees", items: dead ? [] : side(V, "a"), empty: code ? "app has ended" : "Kai is gone" }] },
        { t: "bars", more: !cellar, cap: code ? "Memory in MB (RAM: 800)" : "Shelves in the cellar (there are 8)", max: RAM, items: [bar("s", "shop"), bar("a", "app"), { k: "t", n: code ? "In use" : "Together", v: use, show: use / (code ? 1 : 100), cls: use >= RAM ? "wait" : "" }] },
      ];
    },
    tap(k, s, inp) { if (k === "mem") inp.limit = LIMITS[(LIMITS.indexOf(inp.limit) + 1) % 3]; else inp.ns = KEYS.filter(x => x === k ? !inp.ns.includes(x) : inp.ns.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Kai wants 4 shelves or more and shares one thing. Rosa, the photos and Rosa's bell survive", c: "app wants 400 MB or more and shares one namespace. Keep shop, its port and the host's photos" },
        hint: { e: "Which shared thing can Kai not take away, because Rosa was there first?", c: "Which shared thing can app not take away, because shop has it already?" }, how: { e: "Share the bells. Rosa's name is on bell 80 already, so Kai simply doesn't get it. But shared switches or a shared storeroom would do harm at once.", c: "Share <code>net</code>. Port 80 belongs to <code>shop</code> already, so <code>app</code> only gets an error. Sharing <code>pid</code> or <code>mnt</code> would do harm at once." },
        ok: x => x.end && x.inp.ns.length === 2 && x.inp.want >= 400 && x.result[0].includes("shop") && x.result[1].length > 0 && x.result[2][80] === "shop", by: { inp: { ns: ["pid", "mnt"], limit: 300, want: 400 } } },
      { n: { e: "Both stay, both have a bell number 80, and the cellar is completely full", c: "Both keep running, both listen on port 80, and all 800 MB are in use" },
        hint: { e: "Rosa uses 5 of the 8 shelves. How many are left for Kai?", c: "shop uses 500 of 800 MB. How much is left for app?" }, how: { e: "Kai wants 3 shelves and may use 3, so the cellar is just full. Own switches keep Rosa's light on, and with own bells there can be two bells number 80.", c: "<code>app</code> wants 300 MB and may use 300, so memory is just full. <code>pid</code> keeps it from stopping <code>shop</code>, and <code>net</code> gives it a port 80 of its own." },
        ok: x => x.end && x.result[0].length === 2 && x.s.own.net === "app" && x.s.host.net === "shop" && x.s.mem.app === 300, by: { inp: { ns: ["pid", "net"], limit: 300, want: 300 } } },
      { n: { e: "Rosa has to leave, although Kai has their own switches, storeroom and doorbells", c: "Get shop killed although app has all three namespaces" },
        hint: { e: "Own things only decide what Kai can reach. What else can Kai take from Rosa?", c: "Namespaces only decide what app can see. What else can it take from shop?" }, how: { e: "Without a limit, Kai takes shelf after shelf until the cellar is full. Then the one with the most shelves has to leave, and that's Rosa, with 5.", c: "Without a limit, <code>app</code> takes memory until the machine has none left. Then the kernel kills the biggest process: <code>shop</code>, with 500 MB." },
        ok: x => x.end && x.inp.ns.length === 3 && !x.result[0].includes("shop"), by: { inp: { ns: ["pid", "mnt", "net"], limit: 0, want: 400 } } },
    ],
    think: ["Ask two questions about any isolation: what can it <b>see</b>, and how much can it <b>use</b>? They are solved by different tools.", "When a container is suddenly gone with exit code 137, think of the memory limit first.", "A container isn't a small computer. All containers share one kernel, so a hole in that kernel is a problem for all of them."],
    life: ["Docker and Kubernetes start programs this way: namespaces, limits, then a normal process.", "A cloud company can run many customers' programs on one machine, often with an extra wall such as a small virtual machine.", "Flats with their own meter: you never see your neighbour's bill, and you can't run up theirs."],
    map: [["The house and its caretaker", "The host and its one shared kernel"], ["Kai, who only sees their own things", "A process in a container"], ["Switch box", "PID namespace: which processes exist"], ["Storeroom", "Mount namespace: which files exist"], ["Set of doorbells", "Network namespace: own addresses and ports"], ["Shelf limit", "cgroup memory limit"], ["Sent away because of too many shelves", "OOM kill, exit code 137"]],
    limit: "This is a small model with invented sizes. Real kernels choose what to kill by a score, not by size alone, and they usually hand out memory in tiny pieces. A new mount namespace also starts with the same files as before: the program that builds the container then puts other files in their place. There are more namespaces (hostname, users and others), cgroups can also limit CPU time, and a CPU limit slows a process down instead of killing it.",
    py: ({ ns, limit, want }) => `run(${JSON.stringify(ns)}, ${limit || "None"}, ${want})`,
  });
})();
// ==== os.concurrency ====
// Concurrency and parallelism: loads of washing. Switching to another load while a machine runs, or a second pair of hands.
(() => {
  const NAMES = { e: ["Towels", "Shirts", "Jeans", "Bedding"], c: ["A", "B", "C", "D"] }, WHO = ["Nia", "Omar", "Lin"], WORDS = ["none", "one", "two", "three", "four"];
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], C = x => `<code>${x}</code>`;
  const min = n => n + (n === 1 ? " minute" : " minutes"), are = L => and(L) + (L.length > 1 ? " are" : " is"), cs = n => n + (n === 1 ? " core" : " cores");
  const plan = ({ work, wait }) => [...Array(work - 1).fill(1), ...Array(wait).fill(0), 1];   // 1: a busy minute, 0: a minute of waiting
  // the real thing, minute by minute. see(t, held, away, ready, left) is called at the start of every minute
  function work(inp, see) {
    const { tasks, cores, sw } = inp, left = Array.from({ length: tasks }, () => plan(inp)), log = []; let ready = left.map((_, i) => i), held = [], away = [], t = 0;
    while (left.some(p => p.length)) {
      const queue = ready.slice(); while (ready.length && held.length < cores) held.push(ready.shift());
      const busy = held.filter(i => left[i][0]); log.push(busy.length); if (see) see(t, held.slice(), away.slice(), ready.slice(), left.map(p => p.length), busy, queue);
      const moved = held.concat(away); for (const i of moved) left[i].shift(); t++;
      held = sw ? [] : held.filter(i => left[i].length); away = sw ? moved.filter(i => left[i].length && !left[i][0]) : [];
      ready = ready.concat(moved.filter(i => left[i].length && !held.includes(i) && !away.includes(i)));
    }
    return { t, most: Math.max(...log), idle: cores * t - log.reduce((a, b) => a + b, 0) };
  }
  PLAY({
    id: "os.concurrency",
    name: { e: "Do you need more hands, or less waiting around?", c: "Concurrency and parallelism, minute by minute" },
    aim: { e: "Find out when switching between jobs saves time, and when only more hands help.", c: "Tell concurrency from parallelism, and say which of the two helps when." },
    link: { e: "A load is a task, a person is a core, and a running machine is time spent waiting. Switching between loads is concurrency. Two people at work at once is parallelism.", c: "Tasks that overlap while some of them wait: that's concurrency, and one core is enough. Two tasks computing at the same instant need two cores: parallelism." },
    story: ({ wait }) => wait ? { e: "There is a lot of washing to do. Someone fills a machine, it washes alone, then someone empties it.", c: "Each task computes, waits for a disk or a network, then computes again. A core runs one task at a time." }
      : { e: "There is a lot of washing to do. No machine works today, so every load is washed by hand from start to end.", c: "Each task only computes and never waits: CPU-bound work. A core runs one task at a time." },
    task: { e: "Find out who does what in each minute, and where time gets lost.", c: "Find out what each core does in each minute, and where it's idle." },
    press: { e: "The first card sets how many people help, from one to three. The second card turns switching on or off.", c: "The first card sets the number of cores, from 1 to 3. The second card turns switching on or off." },
    watch: { e: "Minutes in which a person does nothing. Are there any, and what could fill them?", c: "Minutes in which a core does nothing. Are there any, and what could fill them?" },
    got: { e: "Switching fills the minutes in which you would only wait. More people get more done in the same minute. So ask first where the time goes: into waiting, or into work by hand?", c: "While one task waits, the core can run another: that's concurrency, and one core is enough. More cores compute at the same moment: that's parallelism. Which one helps depends on where the time goes." },
    quiz: { q: { e: "In which of these does the hand work for two jobs really happen at the same moment?", c: "In which of these do two tasks really compute at the same instant, so in parallel?" },
      opts: [{ e: "Two people each clean a window", c: "Two cores each sort a list" }, { e: "You fold shirts while the soup cooks", c: "One core computes while a download runs" }, { e: "You answer three chats on one phone", c: "One core switches between three chats" }], a: 0,
      why: { e: "Two people have two pairs of hands, so both windows get clean in the same minute. Alone, you can have many jobs started, but your hands are only ever at one of them. The soup cooks without them.", c: "Two cores run two tasks at the same instant. A single core can have many tasks in progress, but it only ever runs one of them. The download goes on mostly without the core." } },
    start: { cores: 1, sw: true, tasks: 3, work: 2, wait: 3 },
    inputs: [
      { k: "wait", n: { e: "Minutes the machine washes alone", c: "Waiting per task" }, t: "range", min: 0, max: 5 },
      { k: "work", n: { e: "Minutes of hand work per load", c: "Computing per task" }, t: "range", min: 2, max: 3 },
      { k: "tasks", n: { e: "Loads", c: "Tasks" }, t: "range", min: 1, max: 4 },
    ],
    turn: { inp: { cores: 2, sw: true, tasks: 3, work: 2, wait: 3 }, e: "The same three loads, but now Omar helps. When do two people work at the same moment?", c: "The same three tasks, but now on 2 cores. When do two tasks run at the same moment?" },
    tries: [
      { n: { e: "All by hand, no machine", c: "CPU-bound, 1 core" }, inp: { cores: 1, sw: true, tasks: 3, work: 3, wait: 0 } },
      { n: { e: "By hand, three people", c: "CPU-bound, 3 cores" }, inp: { cores: 3, sw: true, tasks: 3, work: 3, wait: 0 } },
      { n: { e: "Two people who don't switch", c: "2 cores, blocking" }, inp: { cores: 2, sw: false, tasks: 4, work: 2, wait: 4 } },
    ],
    random(r) { const n = k => Math.floor(r() * k); return { cores: 1 + n(3), sw: r() < .6, tasks: 1 + n(4), work: 2 + n(2), wait: n(6) }; },
    hint: { e: "Press the two cards on top. With 0 minutes of washing alone, everything is done by hand.", c: "Press the two cards on top. Waiting 0 is CPU-bound work, a lot of waiting is I/O-bound work." },
    code: R`def simulate(plans, cores, switch):
    left = {name: list(p) for name, p in plans.items()}
    ready, held, away = deque(left), [], []
    log = []
    while left:
        while ready and len(held) < cores:
            held.append(ready.popleft())
        busy = [n for n in held if left[n][0] == "work"]
        log.append(len(busy))
        moved = held + away
        for n in moved:
            left[n].pop(0)
        left = {n: p for n, p in left.items() if p}
        moved = [n for n in moved if n in left]
        if switch:
            held = []
            away = [n for n in moved if left[n][0] == "wait"]
        else:
            held = moved
        ready += [n for n in moved if n not in held + away]
    return len(log), max(log)`,
    run(inp, add) {
      const { cores, sw, tasks, work: w, wait } = inp, E = i => NAMES.e[i], K = i => C(NAMES.c[i]), T = work(inp).t, one = work({ ...inp, cores: 1, sw: false }).t;
      const s = { now: 0, people: Array.from({ length: cores }, () => []), jobs: Array.from({ length: tasks }, () => []), started: [], prog: 0, busy: 0, max: Math.max(T, 1), end: false };
      const put = (L, a, cls, v) => { const z = L[L.length - 1]; if (z && z.b === a && z.cls === cls && z.v === v && cls !== "on") z.b = a + 1; else { if (z && z.cls === "on") z.cls = "seen"; L.push({ a, b: a + 1, cls, v }); } };
      add([2, 3], s, `${tasks === 1 ? "One load" : `${WORDS[tasks][0].toUpperCase() + WORDS[tasks].slice(1)} loads, each`} with ${min(w)} of hand work${wait ? ` and ${min(wait)} in a machine` : " and no machine"}. ${cores === 1 ? "One person does it all." : `${and(WHO.slice(0, cores))} share the work.`}${!sw ? " Nobody starts a new load before the old one is finished." : wait ? ` While a machine washes, ${cores === 1 ? "that person goes" : "they go"} on to another load.` : " After each minute comes the next load in the row."}`, `${tasks === 1 ? "One task" : tasks + " tasks"} in ${C("ready")}${tasks > 1 ? ", each" : ""} with ${min(w)} of computing${wait ? ` and ${min(wait)} of waiting` : " and no waiting: <b>CPU-bound</b>"}. ${cs(cores)}, ${sw ? "with" : "without"} switching.`);
      let last = "", asked = 0; const nk = L => L.map(K);
      const slot = {};   // who works on which load, so that a person keeps a load in hand when they don't switch
      work(inp, (t, held, away, ready, left, busy, queue) => {
        if (!sw) { for (const k in slot) if (!held.includes(+k)) delete slot[k]; for (const i of held) if (!(i in slot)) { let p = 0; while (Object.values(slot).includes(p)) p++; slot[i] = p; } }
        const at = i => sw ? held.indexOf(i) : slot[i], fresh = held.filter(i => !s.started.includes(i));
        for (const L of [...s.people, ...s.jobs]) for (const b of L) if (b.cls === "on") b.cls = "seen";
        for (const i of held) { const b = busy.includes(i); put(s.people[at(i)], t, b ? "on" : "wait", String(i) + (b ? "" : "w")); put(s.jobs[i], t, b ? "on" : "wait", b ? "p" + at(i) : "w"); }
        for (const i of away) put(s.jobs[i], t, "wait", "w");
        for (const i of fresh) s.started.push(i);
        s.now = t + 1; s.prog = s.started.filter(i => left[i]).length; s.busy = busy.length;
        const sig = `${held}|${busy}|${away}`; const quiet = sig === last && !busy.length; last = sig;
        let ask = null;
        if (quiet) return;
        // questions
        if (sw && wait && tasks > cores && !(asked & 1) && t > 0 && away.length && fresh.length) { asked |= 1; ask = { q: { e: `A machine is washing the ${E(away[0]).toLowerCase()} now. What happens in the next minute?`, c: `${NAMES.c[away[0]]} is waiting. What does the core do?` }, opts: [{ e: `${WHO[0]} waits next to the machine`, c: `Stay with ${NAMES.c[away[0]]} until it is done` }, { e: "Someone starts another load", c: "Run the next ready task" }, { e: "The machine stops until somebody is back", c: `Pause ${NAMES.c[away[0]]}'s waiting until it is back` }], a: 1, why: { e: "The machine needs nobody while it runs. So the hands are free for the next load.", c: "Waiting needs no core. The disk or network goes on by itself, so the core can compute for another task." } }; }
        else if (sw && !busy.length && s.prog > 1 && !(asked & 2)) { asked |= 2; const o = [0, 1, s.prog].filter((x, i, L) => L.indexOf(x) === i); ask = { q: { e: `${s.prog} loads are started and not finished. How many get hand work in the next minute?`, c: `${s.prog} tasks are in progress. How many run on a core in the next minute?` }, opts: o.map(String), a: 0, why: { e: "All of them are in machines then. \"Started\" and \"being worked on\" are two different counts.", c: "All of them wait then. In progress and running are two different counts: the first is about concurrency, the second about parallelism." } }; }
        else if (!wait && sw && cores === 1 && tasks > 1 && t === 1) { asked |= 4; ask = { q: { e: "One person goes from load to load, all by hand. Will they be done earlier than with one load after the other?", c: "One core switches between CPU-bound tasks. Does the last one end earlier than without switching?" }, opts: [{ e: "Yes, all loads move on together", c: "Yes, they all make progress" }, { e: "No, it takes exactly as long", c: "No, the total stays the same" }], a: 1, why: { e: "Switching helps by filling empty minutes. Here no minute is empty.", c: "There is no waiting to fill. The core has the same number of minutes to compute, only in another order." } }; }
        else if (cores > 1 && busy.length > 1 && !(asked & 8) && t > 0) { asked |= 8; const o = [...new Set([1, busy.length, tasks > busy.length ? tasks : busy.length + 1])]; ask = { q: { e: "How many loads get hand work in the very next minute?", c: "How many tasks compute in the very next minute?" }, opts: o.map(String), a: o.indexOf(busy.length), why: busy.length < cores ? { e: `There are ${cores} people, but only ${busy.length} loads need hand work then. One person can only ever work on one.`, c: `There are ${cs(cores)}, but only ${busy.length} tasks can compute then. Each of them runs on one core.` } : { e: `${cores} people, so up to ${cores} loads at the same moment. One person can only ever work on one.`, c: `With ${cs(cores)}, up to ${cores} tasks run at the same instant. That is parallelism.` } }; }
        let e, c; const inA = away.slice().sort();
        if (!busy.length) { e = sw ? `Every load that's left is in a machine, so there is nothing to do by hand. More hands wouldn't make the machines faster.` : `${and(held.map(i => WHO[at(i)]))} ${held.length > 1 ? "stand next to their machines and wait" : "stands next to the machine and waits"}. ${ready.length ? `The ${E(ready[0]).toLowerCase()} could be started now, but nobody switches.` : "No other load is left to start."}`; c = sw ? `${nk(inA).length > 1 ? "All tasks that are left wait" : "The only task left waits"}, so ${cores === 1 ? "the core is" : "the cores are"} idle. Another core wouldn't help here.` : `${and(nk(held))} wait${held.length > 1 ? "" : "s"}, and ${held.length > 1 ? "their cores do" : cores > 1 ? "its core does" : "the core does"} nothing else meanwhile: the call <b>blocks</b>. ${ready.length ? `${K(ready[0])} is ready but can't start.` : "Nothing else is ready."}`; }
        else if (busy.length > 1) { e = `${and(busy.map(i => `${WHO[at(i)]} (${E(i).toLowerCase()})`))} work <b>at the same moment</b>. ${away.length ? `Meanwhile ${away.length === 1 ? "one load is" : WORDS[away.length] + " loads are"} washing alone.` : t ? "In one minute, " + busy.length + " minutes of work get done." : "That needs more than one person."}`; c = `${and(nk(busy))} run at the same moment on ${cs(busy.length)}${away.length ? ": <b>parallelism</b>" : ". That's <b>parallelism</b>"}.${away.length ? ` ${and(nk(inA))} wait${away.length > 1 ? "" : "s"} meanwhile, so it's concurrent too.` : ""}`; }
        else { const i = busy[0], p = WHO[at(i)], open = s.started.filter(j => j !== i && left[j]);
          e = fresh.includes(i) ? (away.length || s.prog > 1 && sw ? `${p} starts the ${E(i).toLowerCase()}${away.length ? ` while ${away.length === 1 ? "a machine washes" : "machines wash"} the ${and(away.slice().sort().map(j => E(j).toLowerCase()))}. Nobody has to stand and wait.` : `${open.length > 1 ? `, with ${WORDS[open.length]} other loads started and not finished` : ` before the ${E(open[0]).toLowerCase()} are finished`}. That's switching.`}` : `${p} starts the ${E(i).toLowerCase()}. One pair of hands can only do one thing at a time.`) : left[i] === 1 ? `${p} finishes the ${E(i).toLowerCase()}. ${s.prog > 1 ? `${WORDS[s.prog - 1][0].toUpperCase() + WORDS[s.prog - 1].slice(1)} more ${s.prog === 2 ? "is" : "are"} started and not finished.` : ready.length ? "Only now can the next load begin." : "That was the last one."}` : `${p} goes on with the ${E(i).toLowerCase()}. ${sw && s.prog > 1 ? "Every load gets a minute in turn, so all of them move on slowly." : "It's all hand work."}`;
          c = fresh.includes(i) ? (away.length ? `${cores === 1 ? "The" : "A"} core switches to ${K(i)} while ${and(nk(inA))} wait${away.length > 1 ? "" : "s"}. That's <b>concurrency</b>: overlapping tasks${cores === 1 ? ", one core" : ", even on one core"}.` : s.prog > 1 && sw ? `${K(i)} starts before ${and(nk(open))} ${open.length > 1 ? "are" : "is"} finished. The tasks now overlap in time, on one core.` : `${K(i)} gets ${cores > 1 ? "a" : "the"} core. A core runs one task at a time.`) : left[i] === 1 ? `${K(i)} computes its last minute and leaves ${C("left")}. ${s.prog > 1 ? `Still in progress: ${s.prog - 1}.` : ready.length ? "Only now can the next task start." : "Nothing is left."}` : `${K(i)} gets its next minute. ${sw && s.prog > 1 ? "The core goes round, so all tasks make progress, one minute at a time." : "Nothing else is running."}`; }
        add([...(queue.length > ready.length ? [6, 7] : []), 8, 9, 10, 11, 12, ...(busy.some(i => left[i] === 1) ? [13] : [])], s, e, c, ask);
      });
      // the same washing with other settings, really worked out
      const list = [[1, false], [1, true], [2, false], [2, true]]; if (!list.some(([n, x]) => n === cores && x === sw)) list.push([cores, sw]);
      s.cmp = list.map(([n, x]) => ({ n, x, t: work({ ...inp, cores: n, sw: x }).t })); s.end = true; s.now = T; for (const L of [...s.people, ...s.jobs]) for (const b of L) if (b.cls === "on") b.cls = "seen";
      const gain = one - T, more = cores < 3 ? work({ ...inp, cores: cores + 1 }).t : null, half = Math.ceil(T / 2), res = work(inp);
      let e2, c2;
      const D = `Done after <b>${min(T)}</b>`, F = `Finished after ${min(T)}`, g = work({ ...inp, sw: true }).t;
      if (tasks === 1) { e2 = `${D}. One load alone has nothing to overlap with, so neither more people nor switching helps: try two loads or more.`; c2 = `${F}. A single task has nothing to overlap with, so neither more cores nor switching helps: try 2 tasks or more.`; }
      else if (cores === 1 && !sw) { e2 = g < T ? `${D}, ${wait > w ? "most" : "part"} of them spent waiting. The same person needs only ${g} with switching.` : `${D}, and none of them was empty. So switching can't save any time.`; c2 = g < T ? `${F}, ${wait > w ? "most" : "some"} of them idle. The same core with switching needs ${g}.` : `${F}, and none of them was idle. So only more cores can help.`; }
      else if (cores === 1) { e2 = gain ? `${D}, and one load after the other would take ${one}. ${WHO[0]} didn't work faster, but waited less.` : `${D}, exactly as long as one load after the other: there was no waiting to fill. Only more people could make it shorter.`; c2 = gain ? `${F} instead of ${one} without switching, and only one task ran at a time. That's <b>concurrency</b>.` : `${F}, the same as without switching. CPU-bound work needs <b>parallelism</b>.`; }
      else if (!sw && g < T) { e2 = `${D}: ${wait ? `${WORDS[cores]} people, but each one stood next to a machine and waited` : `one person did the last load alone while the other${cores > 2 ? "s" : ""} had nothing to do`}. With switching they need only ${g}.`; c2 = `${F}, because ${wait ? "each core did nothing while its task waited" : `one core ran the last task while the other${cores > 2 ? "s were" : " was"} idle`}. With switching it takes ${g}.`; }
      else { const a = work({ ...inp, cores: 1 }).t; e2 = `${D}. One person working the same way needs ${a}${tasks < cores ? `, and ${WHO[cores - 1]} had nothing to do, because there were only ${WORDS[tasks]} loads` : !res.idle ? ", so the work was shared out evenly" : !sw ? `, but ${cores === 2 ? "both" : "all three"} still stood around while their machines ran` : wait ? ", but extra hands don't shorten the washing itself" : ", but at the end there wasn't enough work for everyone"}.`; c2 = `${F}, and one core needs ${a}: a speed-up of ${+(a / T).toFixed(1)}. ${tasks < cores ? "There were fewer tasks than cores" : !res.idle ? "No core was ever idle" : !sw ? "But each core did nothing while its task waited" : wait ? "Waiting doesn't get shorter with more cores" : "At the end some cores had nothing left to run"}.`; }
      const opts = more === null || sw === false ? null : [...new Set([T, more, half])].sort((a, b) => a - b);
      add([21], s, e2, c2, cores === 1 && opts && opts.length > 1 && tasks > 1 ? { q: { e: `It takes ${min(T)}. How long would it take with a second person?`, c: `It takes ${min(T)} on 1 core. How long on 2 cores?` }, opts: opts.map(min), a: opts.indexOf(more), why: wait && more > half ? { e: "The machines still need their time. A second person only shortens the hand work.", c: "The waiting takes just as long as before. A second core only shortens the computing." } : wait ? { e: "There is so much hand work that two people can share it nearly evenly.", c: "There is enough computing to keep two cores busy." } : { e: "It's all hand work, so two people share it.", c: "It's all computing, so it can be shared between cores." } } : null);
      return [res.t, res.most];
    },
    draw(s, { inp, code }) {
      const { cores, sw } = inp, nm = i => code ? NAMES.c[i] : NAMES.e[i], who = p => code ? "Core " + (p + 1) : WHO[p], bar = (b, v, k) => ({ a: b.a, b: b.b, cls: b.cls, v, k }), art = x => code ? {} : { pic: x };
      return [
        { t: "cells", cap: code ? "What runs the tasks" : "Who does the washing, and how", items: [{ k: "n", v: code ? cs(cores) : cores === 1 ? "1 person" : cores + " people", ...art(cores === 1 ? "person" : "people"), sub: code ? (cores === 1 ? "runs one at a time" : `run up to ${cores} at a time`) : cores === 1 ? "does it all" : "share the work", tap: "n", lbl: `${code ? cs(cores) : cores === 1 ? "1 person" : cores + " people"}, press to change` }, { k: "s", v: sw ? "Switching" : "No switching", ...art(sw ? "walker" : "hourglass"), sub: sw ? (code ? "one task, then the next" : (cores > 1 ? "go" : "goes") + " to another load") : code ? "one task to its end" : "one load to its end", tap: "s", lbl: `${sw ? "Switching is on" : "Switching is off"}, press to change`, cls: sw ? "seen" : "" }] },
        { t: "time", left: 58, rh: 27, cap: code ? "Cores (top) and tasks (below), in minutes" : "People (top) and loads (below), in minutes", max: s.max, now: s.now, lanes: s.people.map((L, p) => ({ n: who(p), bars: L.map((b, k) => bar(b, b.cls === "wait" ? "waits" : nm(+b.v[0])[0], k)) })).concat(s.jobs.map((L, i) => ({ n: nm(i), bars: L.map((b, k) => bar(b, b.v === "w" ? (code ? "waits" : "washes") : code ? String(+b.v[1] + 1) : WHO[+b.v[1]][0], k)) }))) },
        s.end ? { t: "bars", k: "cmp", more: true, cap: code ? "Minutes needed: cores, switching or not" : "Minutes needed: who stays, who switches", items: s.cmp.map(x => ({ k: x.n + (x.x ? "s" : "o"), n: code ? `${x.n}, ${x.x ? "switching" : "blocking"}` : `${x.n} ${x.x ? "switch" : "stay"}${x.n > 1 ? "" : x.x ? "es" : "s"}`, v: x.t, cls: x.n === cores && x.x === sw ? "on" : "" })) }
          : { t: "vars", k: "v", more: true, items: [[code ? "in progress (concurrency)" : "started, not finished", s.prog], [code ? "running now (parallelism)" : "worked on by hand now", s.busy, s.busy > 1 ? "on" : ""]] },
      ];
    },
    tap(k, s, inp) { if (k === "n") inp.cores = inp.cores % 3 + 1; else inp.sw = !inp.sw; return { inp }; },
    goals: [
      { n: { e: "Find washing that two people finish in exactly half the time one person needs, with switching on", c: "Find tasks that 2 cores finish in exactly half the time of 1 core, both with switching" },
        hint: { e: "Two people can share hand work, but not what a machine does alone. What must be at 0?", c: "Two cores can share computing, but not waiting. What must be at 0?" }, how: { e: "There is no machine any more, so everything is hand work. Two people can share that evenly: they need 4 minutes instead of 8.", c: "With no waiting, all is computing (CPU-bound). Two cores share it evenly: 4 minutes instead of 8." },
        ok: x => x.end && x.inp.cores === 2 && x.inp.sw && work({ ...x.inp, cores: 1 }).t === 2 * x.result[0], by: { inp: { cores: 2, sw: true, tasks: 4, work: 2, wait: 0 } } },
      { n: { e: "Let one person who switches be faster than three people who don't", c: "Make 1 core with switching faster than 3 cores without" },
        hint: { e: "When does somebody who never switches lose the most time? Make those minutes many.", c: "When does a core that blocks lose the most time? Make those minutes many." }, how: { e: "Each load washes for 5 minutes. Three people who stay next to their machines need two rounds for four loads, 14 minutes. Nia starts all four in a row and needs 10.", c: "With 5 minutes of waiting, 3 blocking cores need two rounds for 4 tasks: 14 minutes. One core that switches starts all four in a row and needs 10." },
        ok: x => x.end && x.inp.cores === 1 && x.inp.sw && x.result[0] < work({ ...x.inp, cores: 3, sw: false }).t, by: { inp: { cores: 1, sw: true, tasks: 4, work: 2, wait: 5 } } },
      { n: { e: "With 2 loads or more: switching on, but it saves the one person not a single minute", c: "1 core, 2 tasks or more: switching on, and not a minute faster than without" },
        hint: { e: "Switching fills minutes in which someone would only wait. What if there are none?", c: "Switching fills idle minutes. What if there are none?" }, how: { e: "Without a machine, every minute is hand work. There is no waiting to fill, so three loads take 6 minutes, with switching or without.", c: "The work is CPU-bound, so the core is never idle. Switching only changes the order: it's 6 minutes either way." },
        ok: x => x.end && x.inp.cores === 1 && x.inp.sw && x.inp.tasks > 1 && x.result[0] === work({ ...x.inp, sw: false }).t, by: { inp: { cores: 1, sw: true, tasks: 3, work: 2, wait: 0 } } },
    ],
    think: ["First ask: is the work <b>waiting</b> or <b>computing</b>? Waiting wants switching (threads, async). Computing wants more cores (processes in Python).", "Concurrency is a way to organise work. Parallelism is what really happens at the same instant. You can have one without the other.", "Some part can't be shared out, and it sets the floor (Amdahl's law). Look for that part before adding cores."],
    life: ["A web server with one thread can look after thousands of connections, because nearly all of them are waiting.", "Putting the kettle on, and making sandwiches while it heats up: that's concurrency with one person.", "Resizing many photos is all computing. Eight processes on eight cores help, switching doesn't."],
    map: [["A person", "A core"], ["A load of washing", "A task"], ["Filling and emptying by hand", "Computing (<code>\"work\"</code>)"], ["The machine washes alone", "Waiting for a disk or a network (<code>\"wait\"</code>)"], ["Starting another load meanwhile", "Concurrency"], ["Two people busy at the same moment", "Parallelism"]],
    limit: "Here switching costs nothing and there is a machine for every load. Real switching takes a little time, and tasks that share data can get in each other's way. \"No switching\" stands for a program that does one thing after the other: the operating system itself would let other programs use the core while this one waits. In standard Python, threads take turns computing because of the GIL, so to use several cores you start several processes.",
    pre: "from collections import deque",
    py: inp => `simulate({${NAMES.c.slice(0, inp.tasks).map(n => `"${n}": ${JSON.stringify(plan(inp).map(x => x ? "work" : "wait"))}`).join(", ")}}, ${inp.cores}, ${inp.sw ? "True" : "False"})`,
  });
})();
// ==== os.race ====
{
// Race condition: two withdrawals from one account. The learner decides who takes the next step, and sees all 20 possible orders judged at once.
(() => {
  const c = x => `<code>${x}</code>`, NAME = { A: "Ana", B: "Ben" }, other = w => w === "A" ? "B" : "A", HAD = 100;
  // every way to mix three steps of Ana with three steps of Ben
  const ALL = []; (function go(s, a, b) { if (!a && !b) return ALL.push(s); if (a) go(s + "A", a - 1, b); if (b) go(s + "B", a, b - 1); })("", 3, 3);
  const CODE = {
    none: `balance = ${HAD}

def withdraw(amount):
    global balance
    seen = balance
    if seen < amount:
        return "refused"
    left = seen - amount
    balance = left
    return "paid"`,
    write: `balance = ${HAD}
lock = Lock()

def withdraw(amount):
    global balance
    seen = balance
    if seen < amount:
        return "refused"
    left = seen - amount
    with lock:
        balance = left
    return "paid"`,
    all: `balance = ${HAD}
lock = Lock()

def withdraw(amount):
    global balance
    with lock:
        seen = balance
        if seen < amount:
            return "refused"
        left = seen - amount
        balance = left
    return "paid"`,
  };
  // the line where each turn begins (the hidden Python stops the threads there), and the lines of each turn
  const STOPS = { none: [5, 6, 9], write: [6, 7, 10], all: [6, 8, 11] };
  const LINES = { none: [[5], [6, 7], [6, 8], [9, 10]], write: [[6], [7, 8], [7, 9], [10, 11, 12]], all: [[6, 7], [8, 9], [8, 10], [11, 12]] };

  // one real run. Without add it only gives the result, to judge all 20 orders
  function work({ rule, order, ana, ben }, add) {
    const amt = { A: ana, B: ben }, me = () => ({ at: 0, seen: null, left: null, got: null, wait: false, tried: false });
    const s = { bal: HAD, paid: 0, key: null, last: null, turn: -1, did: [], waits: { A: 0, B: 0 }, A: me(), B: me(), end: false, map: null }, turns = [], asked = {};
    const say = (...x) => { if (add) add(...x); }, ask = (k, q) => asked[k] ? null : (asked[k] = 1, q), all = rule === "all", L = LINES[rule];
    say(null, s, { none: `The account holds ${HAD}. Ana wants ${ana} and Ben wants ${ben}, and no rule says who may use the book when.`, write: "There is one key now, and a clerk needs it to <b>write</b> in the book. Looking is still allowed at any time.", all: "There is one key now, and a clerk needs it <b>from the first look to the last stroke of the pen</b>. Then it goes back on its hook." }[rule],
      { none: `Two threads run ${c(`withdraw(${ana})`)} and ${c(`withdraw(${ben})`)}. They share ${c("balance")}, but each has its own ${c("seen")} and ${c("left")}.`, write: `Now a lock guards the line that writes ${c("balance")}. The read and the check are still outside.`, all: `Now read, check and write are all inside ${c("with lock")}. That whole block is the <b>critical section</b>.` }[rule]);
    const move = (w, i) => {
      const m = s[w], N = NAME[w], o = s[other(w)], O = NAME[other(w)], want = amt[w], late = i < 0 && !s.late ? "The cards are used up, so the rest just happens. " : "";   // only with the key for the whole job
      s.turn = i; s.last = w; if (i < 0) s.late = true; turns.push(w); const did = x => { if (i >= 0) s.did[i] = x; };
      if (m.at === 0) {
        if (all && s.key) {
          const first = !m.tried; m.tried = m.wait = true; s.waits[w]++; did("wait");
          return say(first ? [6] : null, s, first ? `${N}'s clerk needs the key, but ${O}'s clerk has it. There is nothing to do but wait.` : `${N}'s clerk is still waiting. The key isn't back yet.`, first ? `${O}'s thread holds the lock, so ${N}'s thread is blocked at ${c("with lock")}. It hasn't read anything.` : `The lock is still held. A blocked thread can't run at all, so this turn is lost.`,
            first ? ask("wait", { q: { e: `${O}'s clerk has the key. Now it's the turn of ${N}'s clerk. What happens?`, c: `${O}'s thread holds the lock. Now ${N}'s thread runs. What happens?` }, opts: [{ e: "The clerk reads the book, but can't write", c: "It reads balance, but can't write it" }, { e: "The clerk can't even look yet", c: "It is blocked before it reads" }, { e: "The clerk uses the book anyway", c: "It takes the lock over" }], a: 1, why: { e: "A look now would give a number that is about to change. That's why looking needs the key too.", c: "The read is inside the critical section. Otherwise it could pick up a value that is about to change." } }) : null);
        }
        const q = o.at && o.got === null && !all ? ask("look", { q: { e: `${O}'s clerk has looked in the book, but hasn't written anything yet. What does ${N}'s clerk find there?`, c: `${O}'s thread has read balance, but not written it. What does ${N}'s thread read?` }, opts: [{ e: `Less than ${HAD}, because ${O}'s money is on its way`, c: `Less than ${s.bal}` }, { e: `Still ${HAD}`, c: `Still ${s.bal}` }, { e: "Nothing, the book is in use", c: "Nothing, it has to wait" }], a: 1, why: { e: "Looking leaves no trace in the book. Nobody can see what another clerk is planning.", c: "Reading changes nothing, and what the other thread plans is only in its own variables." } }) : null;
        const had = m.tried; m.seen = s.bal; m.at = 1; m.wait = false; if (all) s.key = w; did("read");
        return say(all && had ? [7] : L[0], s, all ? late ? `${late}${N}'s clerk takes the key and reads ${s.bal}: ${O}'s clerk is completely done.` : `${N}'s clerk takes the key, opens the book and reads ${s.bal}.${s.bal < HAD ? ` That's the true number, because ${O}'s clerk is completely done.` : " Until the key is back, nobody else can use the book."}` : `${N}'s clerk looks in the book and notes down what it says: ${s.bal}.${o.at && o.got === null ? ` Now two notes say ${s.bal}, for the same money.` : ""}`,
          all ? `${N}'s thread gets the lock and reads ${c(`seen = ${s.bal}`)}.${s.bal < HAD ? " It can't be an old value: nobody else was in the middle of a change." : " It keeps the lock until the block ends."}` : `${N}'s thread copies ${c("balance")} into its own ${c("seen")}: ${s.bal}.${o.at && o.got === null ? ` Both threads now plan with the same ${s.bal}.` : " From now on it looks only at that copy."}`, q);
      }
      if (m.at === 1) {
        did("check");
        if (m.seen < want) {
          m.at = 9; m.got = 0; m.tried = true; if (all) s.key = null;
          return say(L[1], s, all ? `${late}The note says ${m.seen} and ${N} wants ${want}, so the clerk says no${late ? " and puts the key back." : ". The key goes back on its hook."}` : `The note says ${m.seen}, and ${N} wants ${want}. That's too much, so the clerk says no.`, `${c(`${m.seen} &lt; ${want}`)}, so ${N}'s call returns ${c('"refused"')}. ${all ? `Leaving the ${c("with")} block frees the lock, on a ${c("return")} too.` : "It writes nothing."}`);
        }
        m.left = m.seen - want; m.at = 2;
        const both = !all && o.at === 2 && s.bal === m.seen;
        const old = !all && s.bal !== m.seen ? ask("sum", { q: { e: `The book says ${s.bal} now, because ${O} has been paid. ${N}'s note still says ${m.seen}. From which number does ${N}'s clerk take ${want} away?`, c: `balance is ${s.bal} now, and ${N}'s seen is ${m.seen}. What does ${N}'s thread subtract ${want} from?` }, opts: [{ e: `From the ${s.bal} in the book`, c: `From balance, ${s.bal}` }, { e: `From the ${m.seen} on the note`, c: `From seen, ${m.seen}` }, { e: "From neither: the clerk looks again first", c: "From neither: it reads balance again first" }], a: 1, why: { e: "The clerk has looked already, and goes on with the note. Nobody says that it's out of date.", c: "left = seen - amount uses the local copy. Nothing tells the thread that it's out of date." } }) : null;
        return say(L[2], s, `${late}${N}'s clerk works it out on the note: ${m.seen} − ${want} = ${m.left}, so there is enough.${both ? ` Both sums are right, but ${ana + ben > HAD ? `together they promise ${ana + ben} out of ${HAD}` : "neither clerk knows about the other note"}.` : all ? "" : s.bal !== m.seen ? ` But the book says ${s.bal} by now, so the note is out of date.` : " The book itself hasn't changed."}`, `${N}'s check passes, and ${c(`left = ${m.left}`)}. ${both ? `Now both threads have passed the check on the same ${m.seen}, and neither has written yet.` : all ? "The lock is still held, so the read is still true." : s.bal !== m.seen ? `But ${c("balance")} is ${s.bal} by now, so ${c("seen")} is out of date.` : "That's only a plan in a local variable, and the other thread can't see it."}`, old);
      }
      const stale = s.bal !== m.seen || o.got > 0 && !all && m.seen === HAD, now = s.bal, oldPaid = s.paid;
      const end3 = [HAD - ana - ben, now, m.left], q = stale && asked.sum && end3[0] >= 0 && new Set(end3).size === 3 ? ask("write", { q: { e: `${N}'s note says ${m.seen} − ${want} = ${m.left}, and the book says ${now}. What does the book say after the next step?`, c: `left is ${m.left}, and balance is ${now}. What is balance after the next step?` }, opts: end3.map(String), a: 2, why: { e: `The clerk writes what the note says. ${end3[0]} would be right, but for that, somebody would have to look again.`, c: `balance = left runs with the old plan. ${end3[0]} would be right, but seen was read too early.` } }) : stale ? ask("write", { q: { e: `Since ${N}'s clerk looked, ${O} has been paid ${amt[other(w)]}, and the book says ${now}. What does ${N}'s clerk do now?`, c: `${O}'s thread has written ${now} since ${N}'s read. What does ${N}'s thread do now?` }, opts: [{ e: "Writes down what the note says, and pays", c: `It sets balance to its own left: ${m.left}` }, { e: `Sees the ${now} and works it out again`, c: "It reads balance again" }, { e: "Says no, there isn't enough", c: 'It returns "refused"' }], a: 0, why: { e: "The clerk has looked and done the sum already. Only the last step is left, and nobody said to look again.", c: `seen and left are not updated by themselves. The next line to run is balance = left.${rule === "write" ? " The lock is free, so it doesn't stop anything." : ""}` } }) : null;
      s.bal = m.left; s.paid += want; m.got = want; m.at = 9; if (all) s.key = null; did("write");
      say(L[3], s, stale ? rule === "write" ? `${N}'s clerk takes the key, writes ${m.left} over the ${now} and hands out ${want}, so <b>${O}'s ${amt[other(w)]} leaves no trace in the book</b>. The key came too late: the note was already old.` : `${N}'s clerk ${now === m.left ? `writes ${m.left}, although the book says ${now} already,` : `writes ${m.left} over the ${now}`} and hands out ${want}. <b>${O}'s ${amt[other(w)]} has left no trace in the book.</b>`
        : late ? `${late}${N}'s clerk writes ${m.left} in the book, hands out ${want} and puts the key back.` : `${N}'s clerk ${rule === "write" ? "takes the key, " : ""}writes ${m.left} in the book and hands out ${want}.${all ? " The key goes back on its hook." : o.at && o.got === null ? ` But ${O}'s clerk still has a note that says ${o.seen}.` : ""}`,
        stale ? `${c(`balance = ${m.left}`)} replaces the ${now} that ${O}'s thread wrote${rule === "write" ? `: a <b>lost update</b>. The lock only makes the writes take turns, and the old ${c("seen")} was read outside it.` : `. ${O}'s change is gone: a <b>lost update</b>.`}`
          : `${c("balance")} is now ${m.left}, and the call returns ${c('"paid"')}.${all ? " The end of the block has freed the lock." : o.at && o.got === null ? ` ${O}'s ${c("seen")} is still ${o.seen}, and nothing tells that thread.` : ""}`, q);
    };
    [...order].forEach((w, i) => { if (s[w].got === null) move(w, i); });
    while (s.A.got === null || s.B.got === null) { let w = s.A.got === null ? "A" : "B"; if (s.key && s.key !== w) w = other(w); move(w, -1); }
    const lost = s.bal + s.paid - HAD, res = { ana: s.A.got ? "paid" : "refused", ben: s.B.got ? "paid" : "refused", balance: s.bal };
    if (!add) return { lost, res };
    s.turn = -1; s.last = null; s.end = true; s.lost = lost; s.map = ALL.map(o => work({ rule, order: o, ana, ben }).lost ? 0 : 1); const good = s.map.reduce((a, b) => a + b, 0);
    const q = rule === "all" ? null : good === 2 ? { q: { e: "Six steps, three for each clerk. There are 20 ways to mix them. In how many of those does the money come out right?", c: "Three steps per thread can be mixed in 20 ways. How many of these interleavings give a correct result?" }, opts: ["18", "10", "2"], a: 2, why: { e: "Only two are safe: Ana completely before Ben, or Ben completely before Ana. Every other order lets both look before one has written.", c: `Only AAABBB and BBBAAA. In all others, both reads happen before the first write.${rule === "write" ? " Locking the write alone rules out none of them." : ""}` } } : null;
    add(null, s, `${s.bal} in the book and ${s.paid} handed out make ${s.bal + s.paid}${lost ? `, not ${HAD}: <b>the bank has lost ${lost}</b>.` : ", so nothing is missing."} ${all ? "With this key, all 20 orders come out right, because nobody can look while the other one is in the middle of the job." : good === 20 ? "No order can go wrong here, because at most one of the two can be paid." : lost ? rule === "none" ? "Each clerk worked correctly, but the second one looked before the first one had written." : "A key only for writing doesn't help, because both had looked before." : "That was luck with the order: one clerk was completely done before the other one looked."}`,
      `${c(`balance = ${s.bal}`)} and ${s.paid} paid out make ${s.bal + s.paid}${lost ? `, not ${HAD}, and no exception was raised.` : "."} ${all ? "With one lock around the whole critical section, all 20 interleavings are right." : good === 20 ? "These amounts can't clash: at most one call can be paid." : `Only ${good} of the 20 interleavings are right${rule === "write" ? ", as many as without a lock" : ""}: a <b>race condition</b>, because the result depends on timing.`}`, q);
    return Object.assign(res, { turns: turns.join("") });
  }
  const S = o => Object.assign({ rule: "none", order: "ABABAB", ana: 80, ben: 80 }, o);
  PLAY({
    id: "os.race",
    name: { e: "One account, two counters, same moment", c: "A race condition, and all 20 ways to run it" },
    aim: { e: "See how money gets lost although both clerks work correctly, and which rule prevents it.", c: "See how an update gets lost between two threads, and what a lock has to enclose." },
    link: { e: "The clerks are threads, the book is the data they share. If one writes while the other still has an old note, that's a race condition. The key is a lock.", c: "Each thread plans with its own copy, <code>seen</code>. If the other one writes in between, an update is lost. One lock around read, check and write prevents that." },
    story: { e: "Ana and Ben share one bank account. They stand at two counters, and both clerks use the same account book.", c: `Two threads call ${c("withdraw()")} on the same ${c("balance")}. Each takes three turns: read, test, set. You are the scheduler.` },
    task: { e: "Find out what each clerk reads and writes, and whether the money is right at the end.", c: "Find out what each thread reads and writes, and whether the sum is right at the end." },
    press: { e: "Press a card to move that step earlier. Press the key to change when a clerk needs it.", c: "Press a turn to move it earlier. Press the lock to change which lines it guards." },
    watch: { e: "The two notes. Is what they say still true when the clerk writes in the book?", c: `The ${c("seen")} of each thread. Is it still true when that thread writes ${c("balance")}?` },
    got: { e: "A note is only true until somebody else writes in the book. So look, decide and write must be one job that nobody can step into: one key, from the first look to the last stroke.", c: `A value you have read can be old by the time you use it. So read, check and write belong behind one lock. A lock around the write alone doesn't help, because ${c("seen")} was read before it.` },
    quiz: { q: { e: "On Sundays, both clerks only tell people how much is in the account. Nobody takes money out or pays any in. Do they need the key?", c: "Many threads only read a table of prices, and nothing ever changes it while they run. Do they need a lock?" },
      opts: [{ e: "Yes, because they share one book", c: "Yes, because they share the table" }, { e: "No, because nobody changes the number", c: "No, because no thread writes" }, { e: "Yes, or they could read different numbers", c: "Yes, or two reads could mix up the prices" }], a: 1,
      why: { e: "A note gets old only when somebody writes. If everybody just looks, each look gives the same number, in any order. The key matters as soon as one of them can change the book.", c: "Reads alone can't get in each other's way: every order gives the same result. As soon as one thread can write while others read, the table needs protection, for example a lock." } },
    start: S(),
    inputs: [
      { k: "rule", n: { e: "Key to the book", c: "Lock" }, t: "pick", opts: [["none", { e: "No key", c: "none" }], ["write", { e: "Only to write", c: "the write" }], ["all", { e: "Whole job", c: "all of it" }]] },
      { k: "ana", n: { e: "Ana wants", c: "Ana's amount" }, t: "num", min: 10, max: 120, step: 10 },
      { k: "ben", n: { e: "Ben wants", c: "Ben's amount" }, t: "num", min: 10, max: 120, step: 10 },
    ],
    turn: { inp: S({ order: "BBABAA", ana: 40, ben: 50 }), e: "Ana wants 40 and Ben wants 50, and now Ben's clerk begins. Is the money right this time?", c: "withdraw(40) and withdraw(50), and Ben's thread begins. Is the sum right this time?" },
    tries: [
      { n: { e: "One after the other", c: "No overlap" }, inp: S({ order: "AAABBB" }) },
      { n: { e: "30 and 50: enough for both", c: "Lost update: 30 and 50" }, inp: S({ ana: 30, ben: 50 }) },
      { n: { e: "Key only to write", c: "Lock only the write" }, inp: S({ rule: "write" }) },
      { n: { e: "Key for the whole job", c: "Lock the critical section" }, inp: S({ rule: "all" }) },
    ],
    random(r) { return { rule: ["none", "write", "all"][Math.floor(r() * 3)], order: ALL[Math.floor(r() * 20)], ana: 10 + 10 * Math.floor(r() * 12), ben: 10 + 10 * Math.floor(r() * 12) }; },
    hint: { e: "Press one of the six cards to move that step earlier. Under Details you can press any of the 20 orders: A is a step of Ana's clerk, B one of Ben's.", c: "Press a turn to move it earlier. Under Details you can press any of the 20 interleavings to run it." },
    code: ({ rule }) => CODE[rule],
    run: (inp, add) => work(inp, add),
    draw(s, { inp, code }) {
      const bad = s.end && s.lost > 0, N3 = inp.rule !== "none";
      const note = w => { const m = s[w]; return m.got ? (code ? '"paid"' : `was paid ${m.got}`) : m.got === 0 ? (code ? '"refused"' : "refused") : m.wait ? (code ? "blocked" : "waits for the key") : m.left !== null ? (code ? `left = ${m.left}` : `note: ${m.seen} − ${m.seen - m.left} = ${m.left}`) : m.seen !== null ? (code ? `seen = ${m.seen}` : `note: ${m.seen}`) : code ? "not started" : `wants ${w === "A" ? inp.ana : inp.ben}`; };
      const Y = code ? 86 : 96, held = N3 && s.key, rule = code ? { none: "not used", write: "guards the write", all: "guards all three" } : { none: "not used", write: "only to write", all: "the whole job" };
      const G = code ? { w: 320, ana: 50, ben: 270, key: 66 } : { w: 300, ana: 58, ben: 242, key: 54 }, who = w => ({ k: w, x: w === "A" ? G.ana : G.ben, y: Y, ...(code ? { box: true, bw: 84 } : { pic: "counter" }), v: NAME[w], sub: note(w), cls: s.last === w ? s[w].wait ? "wait" : "on" : s[w].wait ? "wait" : s[w].got !== null ? "seen" : "" });
      // 4 letters at most: six cards must fit on a phone
      const W = { read: code ? "read" : "look", check: code ? "test" : "sum", write: code ? "set" : "pay", wait: "wait" }, count = s.map && s.map.reduce((a, b) => a + b, 0);
      return [
        { t: "graph", w: G.w, h: code ? 126 : 154, mw: 400, alt: "Two clerks, the account book they share, and the key", nodes: [
          { k: "book", x: G.w / 2, y: code ? 20 : 28, ...(code ? { box: true, bw: 158 } : { pic: "notebook", lab: "right" }), v: code ? `balance = ${s.bal}` : `The book: ${s.bal}`, cls: bad ? "bad" : s.end ? "ok" : "" }, who("A"), who("B"),
          { k: "key", x: !held ? G.w / 2 : s.key === "A" ? G.ana + G.key : G.ben - G.key, y: held ? Y + (code ? 0 : 5) : code ? 72 : 102, ...(code ? { r: 20 } : { pic: "key", pw: 38 }), v: code ? "lock" : "key", sub: held ? "" : rule[inp.rule], cls: held ? "on" : N3 ? "seen" : "", tap: "key", lbl: `${code ? "The lock" : "The key"}: ${rule[inp.rule]}. Press to change` }],
          // the line lights up only when somebody touches the book: towards the clerk to read, towards the book to write
          edges: ["A", "B"].map(w => { const now = s.last === w && !s[w].wait, read = now && s[w].at === 1, write = now && s[w].got > 0; return { a: read ? "book" : w, b: read ? w : "book", k: w, dir: true, cls: read || write ? "on" : "dim" }; }) },
        { t: "vars", more: true, items: [["paid out", s.paid], [code ? "balance + paid out" : "book + paid out", s.bal + s.paid, bad ? "bad" : s.end ? "ok" : ""]] },
        { t: "grid", cap: code ? "The six turns" : "Who takes the next step?", can: code ? "Press a turn to move it earlier" : "Press a card to move it earlier", cells: [[...inp.order].map((w, i) => ({ v: NAME[w], tap: "t" + i, lbl: `Step ${i + 1}: ${NAME[w]}. Press to move it earlier`, cls: i === s.turn ? "on" : s.did[i] ? "seen" : "" })), [...inp.order].map((w, i) => ({ v: s.did[i] ? W[s.did[i]] : s[w].got !== null ? "done" : i + 1, cls: s.did[i] ? "" : "dim" }))] },
        { t: "grid", more: true, cap: s.map ? `Yours: ${inp.order}. Right: ${count} of 20` : "All 20 possible orders", can: "Press an order to run it", cells: [0, 1, 2, 3, 4].map(y => ALL.slice(y * 4, y * 4 + 4).map((o, x) => ({ v: o, tap: "o" + o, lbl: `Order ${[...o].join(" ")}${o === inp.order ? ", chosen" : ""}`, cls: s.map ? s.map[y * 4 + x] ? "ok" : "bad" : o === inp.order ? "on" : "" }))) },
      ];
    },
    tap(k, s, inp) {
      if (k === "key") { inp.rule = { none: "write", write: "all", all: "none" }[inp.rule]; return { inp }; }
      if (k[0] === "o") { inp.order = k.slice(1); return { inp }; }
      const o = [...inp.order], i = +k.slice(1); let j = i - 1; while (j >= 0 && o[j] === o[i]) j--;
      if (j < 0) { j = i + 1; while (o[j] === o[i]) j++; }   // it's already as early as it can be: swap with the next other one
      [o[i], o[j]] = [o[j], o[i]]; inp.order = o.join(""); return { inp };
    },
    goals: [
      { n: { e: "No key: let both be paid, and still have the book right at the end", c: "Without a lock: both calls return \"paid\", and the money adds up" },
        hint: { e: "Who must be completely done before the other one looks? And is 100 enough for both wishes?", c: "Which order has no overlap? And is 100 enough for both amounts?" }, how: { e: "Both want 50 now, and Ana's clerk is completely done before Ben's clerk looks. So Ben's clerk reads 50, the true number, and there is enough for both.", c: "There is no overlap: Ben's thread reads <code>balance</code> after Ana's has written it. And 50 + 50 fits into 100, so both calls are paid." },
        ok: x => x.end && x.inp.rule === "none" && !x.s.lost && x.result.ana === "paid" && x.result.ben === "paid", by: { inp: S({ order: "AAABBB", ana: 50, ben: 50 }) } },
      { n: { e: "Ana wants 30, Ben wants 50. Make the book forget Ben's money: it must end at 70", c: "Amounts 30 and 50: lose Ben's update, so that balance ends at 70" },
        hint: { e: "70 is 100 − 30. So whose note has to be written in the book last, and when was it made?", c: "70 is 100 - 30. So whose left must be written last, and when was its seen read?" }, how: { e: "Ana's clerk looks first and notes 100. Then Ben is paid 50, and the book says 50. Last, Ana's clerk writes 100 − 30 = 70 over it, so Ben's 50 is forgotten.", c: "Ana's thread reads 100 first. Ben's thread runs completely and writes 50. Then Ana's writes 100 - 30 = 70 over it, so Ben's update is lost." },
        ok: x => x.end && x.inp.ana === 30 && x.inp.ben === 50 && x.result.balance === 70, by: { inp: S({ order: "ABBBAA", ana: 30, ben: 50 }) } },
      { n: { e: "Key for the whole job: make Ana's clerk wait three times", c: "Lock the critical section and get Ana's thread blocked three times" },
        hint: { e: "Choose \"Whole job\" for the key. Ana's clerk waits whenever Ben's clerk has it, so who must begin?", c: "Choose \"all of it\" for the lock. Who has to get it first, and who has to run while it's held?" }, how: { e: "Ben's clerk takes the key first. Then it's the turn of Ana's clerk three times, but the key only comes back when Ben's whole job is done. So that's three times waiting.", c: "Ben's thread gets the lock first. Then Ana's thread gets three turns while the lock is still held, so it's blocked each time." },
        ok: x => x.end && x.inp.rule === "all" && x.s.waits.A >= 3, by: { inp: S({ rule: "all", order: "BAAABB" }) } },
    ],
    think: ["Look for data that <b>two can change</b>. Then find each place that reads it, decides something, and writes it back.", "Even <code>count += 1</code> is three steps: read, add, write. Ask of any two steps: what if the other one runs right here?", "Put the read, the check and the write behind <b>the same</b> lock. A lock around the write alone protects nothing.", "Don't trust a test that passes. Go through the orders, as you did here. And keep slow work, such as a network call, outside the lock."],
    life: ["Bank transfers: the check and the change are done as one unit, for example in a database transaction that locks the account first.", "Counting likes or page views: databases have a \"plus one\" that can't be split, so no program has to read the old number first.", "Two people edit the same spreadsheet offline and both send it back. The one saved last wipes out the other's changes.", "The last seat or the last pair of shoes, sold to two people at the same moment."],
    map: [["The account book", "The shared variable <code>balance</code>"], ["Two clerks", "Two threads running <code>withdraw()</code>"], ["A clerk's own note", "The local variables <code>seen</code> and <code>left</code>"], ["The order of the six cards", "An interleaving, chosen by the scheduler"], ["The only key", "<code>lock</code>, a mutex"], ["The whole job, from look to pen stroke", "The critical section"]],
    limit: "Don't read \"18 of 20\" as a chance of 90%. Real threads mostly run on for a while without being interrupted, so a race may show up once in many thousand runs. That makes it harder to find, not safer. A real program can also be stopped inside a single line, so there are even more orders than these 20.",
    // real threads, stopped at the first line of each turn and let go in the order of the cards
    pre: `import threading, sys
class Lock:
    held = False
    def __enter__(self):
        while self.held: G.wait()
        self.held = True
    def __exit__(self, *a): self.held = False
class Gate:
    def __init__(self): self.go, self.back = {}, threading.Event()
    def wait(self):
        me = threading.current_thread().name
        self.back.set(); self.go[me].wait(); self.go[me].clear()
G = Gate()
def race(amounts, turns, stops):
    got, th, base, been = {}, {}, sys.gettrace(), set()
    def tr(f, e, a):
        if f.f_code.co_filename != "<shown>": return None
        at = (threading.current_thread().name, f.f_lineno)
        if e == "line" and f.f_lineno in stops and at not in been:
            been.add(at); G.wait()
        if base: base(f, e, a)
        return tr
    def work(u):
        got[u] = withdraw(amounts[u]); G.back.set()
    threading.settrace(tr)
    for u in amounts:
        G.go[u] = threading.Event(); G.back.clear()
        th[u] = threading.Thread(target=work, args=(u,), name=u, daemon=True); th[u].start(); G.back.wait(5)
    threading.settrace(None)
    for u in turns: G.back.clear(); G.go[u].set(); G.back.wait(5)
    for x in th.values(): x.join(5)
    return {"ana": got.get("A"), "ben": got.get("B"), "balance": globals()["balance"], "turns": turns}`,
    py(inp) { const t = work(inp, () => {}).turns; return `race({"A": ${inp.ana}, "B": ${inp.ben}}, "${t}", ${JSON.stringify(STOPS[inp.rule])})`; },
  });
})();
}
