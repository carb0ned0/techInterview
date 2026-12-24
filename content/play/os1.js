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
      `${others === 1 ? "One pupil needs" : ["", "", "Two", "Three", "Four", "Five"][others] + " pupils need"} help today, and there is one teacher. ${F.length ? `At minute 0, ${up(names(F))} a hand up.` : "At minute 0 no hand is up yet."}`,
      rr ? `${code("coming")} is sorted by arrival. ${F.length ? `${and(names(F).map(code))} arrived at time 0 and ${F.length > 1 ? "join" : "joins"} the queue.` : "Nobody has arrived at time 0."} Nobody may run longer than ${code("quantum = " + q)} at a time.` : `The jobs are sorted by arrival, and the clock starts at 0. ${F.length ? `Ready: ${and(names(F).map(code))}.` : "Nobody has arrived yet."}`);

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
        rr ? `${many ? `${j.n} is at the front of the line and gets` : `Only ${j.n} has a hand up, so ${j.n} gets`} ${run < q ? `${min(run)}. That is all ${j.n} ${back ? "still " : ""}needs, so the turn ends early.` : `a turn of ${min(run)}${left[j.n] > run ? `, but ${back ? "still " : ""}needs ${left[j.n]}` : ", exactly enough to finish"}.`}${back ? "" : w ? ` First help after ${min(w)}.` : " First help at once."}`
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
      const comp = { fcfs: `With quickest first it would be ${at(s)}. With turns of ${min(q)} it would be ${at(r)}.`, sjf: `With first come, first served it would be ${at(f)}.${J.length > 2 && wait[long.n] === Math.max(...Object.values(wait)) && wait[long.n] > work(Object.assign({}, inp, { rule: "fcfs" }), null)[0][long.n] ? ` The price: ${long.n}, with the longest question, waited ${min(wait[long.n])}.` : ""}`, rr: `With first come, first served it would be ${at(f)}. With quickest first it would be ${at(s)}.${turns === J.length && J.length > 1 && f === W ? " Nobody was ever interrupted, so the turns changed nothing." : ""}` }[rule];
      say(rr ? [6, 22] : sjf ? [4, 15] : [4, 9], S([], true),
        `Everyone has been helped by minute ${time}. <b>On average they waited ${two(W)} ${W === 1 ? "minute" : "minutes"}</b>${rr ? ` and got their first help after ${two(A)}` : ""}.${one ? "" : " " + comp}`,
        `Average wait <b>${two(W)}</b>, average response <b>${two(A)}</b>. For the same jobs: FCFS ${two(f)}, SJF ${two(s)}, round robin (quantum ${q}) ${two(r)}.${rr && turns > J.length && !one ? ` The CPU changed jobs ${swaps === 1 ? "once" : swaps + " times"}. On a real one, every switch costs time.` : ""}`, ask);
    }
    return res;
  }

  const S0 = { rule: "fcfs", q: 2, arr: [0, 1, 2, 3], need: [3, 7, 2, 1] }, same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  PLAY({
    id: "os.scheduling",
    name: { e: "One teacher, many raised hands", c: "CPU scheduling: FCFS, SJF and round robin" },
    story: { e: "Pupils raise a hand at different times, and some need more help than others. The teacher can help only one at a time. Choose the rule and see who waits, and for how long.", c: "One CPU, several jobs. A job is <code>(name, arrival, need)</code>. The rule decides which ready job runs next, and that alone changes the waiting times." },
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
    tries: [
      { n: { e: "One long question first", c: "Convoy effect" }, inp: { rule: "fcfs", q: 2, arr: [0, 1, 2, 3], need: [9, 1, 1, 1] } },
      { n: { e: "All hands up at once", c: "All arrive at 0" }, inp: { rule: "sjf", q: 2, arr: [0, 0, 0, 0], need: [6, 2, 4, 1] } },
      { n: { e: "Turns", c: "Round robin" }, inp: { rule: "rr", q: 2, arr: [0, 1, 2, 3], need: [3, 7, 2, 1] } },
      { n: { e: "Very long turns", c: "Huge quantum" }, inp: { rule: "rr", q: 9, arr: [0, 1, 2, 3], need: [3, 7, 2, 1] } },
      { n: { e: "A quiet moment", c: "CPU idle" }, inp: { rule: "fcfs", q: 2, arr: [0, 5, 6], need: [2, 4, 1] } },
    ],
    random(r) { const k = 3 + Math.floor(r() * 3), arr = [0], need = []; while (arr.length < k) arr.push(Math.floor(r() * 9)); while (need.length < k) need.push(1 + Math.floor(r() * r() * 9)); return { rule: ["fcfs", "sjf", "rr"][Math.floor(r() * 3)], q: 1 + Math.floor(r() * 4), arr, need }; },
    hint: { e: "Press a number in the table to add a minute. Go to the last step first, and you see the average change at once. To add a pupil, type one more number in a list.", c: "Press a number under <code>arrival</code> or <code>need</code> to add 1. On the last step you see the average change at once. To add a job, type one more number in a list." },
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
        { t: "time", cap: code ? "Filled: running. Dashed: ready, but waiting" : "Minutes. Filled: being helped. Dashed: hand up, waiting", alt: "Who is helped when, one line for each pupil", max: s.max, now: s.now, tick: s.max > 24 ? 5 : s.max > 14 ? 2 : 1, lanes },
        { t: "list", kind: inp.rule === "sjf" ? "plain" : "queue", half: true, cap: code ? (inp.rule === "rr" ? "queue (front on the left), with left" : "Ready, in order of arrival, with need") : inp.rule === "rr" ? "Waiting in line, front on the left" : "Hands up, earliest on the left", items: s.queue.map(n => ({ v: n, k: n, sub: code ? s.left[n] : s.left[n] + " min", cls: s.fresh.includes(n) ? "seen" : "" })), empty: code ? "empty" : "nobody" },
        { t: "grid", half: true, cap: code ? "Press arrival or need to add 1" : "Press \"hand up\" or \"needs\" to add a minute", cols: code ? ["arrival", "need", "wait", "response"] : ["hand up", "needs", "waited"].concat(both ? "first help after" : []), rows: J.map(j => j.n).concat("average"),
          cells: J.map(j => [{ v: j.a, tap: "a" + j.i, lbl: `${j.n}: hand up at minute ${j.a}, press to add 1` }, { v: j.len, tap: "n" + j.i, lbl: `${j.n} needs ${min(j.len)}, press to add 1` }, cell(s.wait, j.n)].concat(both ? cell(s.resp, j.n) : [])).concat([[{ v: "", cls: "dim" }, { v: "", cls: "dim" }, { v: all ? two(avg(s.wait)) : "–", cls: s.done ? "on" : "" }].concat(both ? { v: allR ? two(avg(s.resp)) : "–", cls: s.done ? "on" : "" } : [])]) },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); if (k[0] === "a") inp.arr[i] = inp.arr[i] >= 12 ? 0 : inp.arr[i] + 1; else inp.need[i] = inp.need[i] >= 9 ? 1 : inp.need[i] + 1; return { inp }; },
    goals: [
      { n: { e: "First come, first served, with needs 3, 7, 2, 1. Change only the hands (0 to 3): get the average wait under 1.5", c: "FCFS, need 3, 7, 2, 1, every arrival ≤ 3: get the average wait under 1.5" }, ok: x => x.end && x.inp.rule === "fcfs" && same(x.inp.need, S0.need) && Math.max(...x.inp.arr) <= 3 && avg(x.result[0]) < 1.5, by: { inp: { rule: "fcfs", q: 2, arr: [2, 3, 1, 0], need: [3, 7, 2, 1] } } },
      { n: { e: "4 pupils, 3 of them wait, turns of 3 minutes or less: make every wait the same as with first come, first served", c: "Quantum ≤ 3, 4 jobs, 3 or more of them wait: make round robin give the same waits as FCFS" }, ok: x => x.end && x.inp.rule === "rr" && x.inp.q <= 3 && x.inp.arr.length >= 4 && Object.values(x.result[0]).filter(w => w > 0).length >= 3 && same(...["fcfs", "rr"].map(r => { const w = work(Object.assign({}, x.inp, { rule: r }), null)[0]; return NAMES.map(n => w[n]); })), by: { inp: { rule: "rr", q: 3, arr: [0, 1, 2, 3], need: [3, 3, 2, 1] } } },
      { n: { e: "Find pupils for whom short turns are bad: the average wait is 3 minutes longer than with first come, first served", c: "Make round robin's average wait at least 3 longer than FCFS" }, ok: x => x.end && x.inp.rule === "rr" && avg(x.result[0]) - avg(work(Object.assign({}, x.inp, { rule: "fcfs" }), null)[0]) >= 3, by: { inp: { rule: "rr", q: 1, arr: [0, 0, 0, 0], need: [5, 5, 5, 5] } } },
    ],
    think: ["First ask <b>what should be short</b>: the average wait, the time until the first reaction, or the longest wait? Each answer leads to another rule.", "Write four numbers for each job: arrival, length, first start, finish. The rest is subtraction. Response = first start − arrival. Wait = finish − arrival − length.", "Look for one long thing that holds up many short ones. Two cures: let the short ones go first, or cut the long one into turns.", "Every rule has a price. Quickest first can leave a long job waiting for ever. Very short turns waste time on switching."],
    life: ["A supermarket till for people with only a few items: the quick ones don't have to wait behind a full trolley.", "Children sharing one swing, five minutes each, then back to the end of the line: that's round robin.", "A computer gives its programs very short turns, many each second. That's why you can type while a big file is being unpacked.", "One very long document at a shared printer holds up all the short ones behind it."],
    map: [["The teacher", "The CPU"], ["A pupil with a question", "A job (process or thread)"], ["Raising a hand", "<code>arrival</code>: the job is ready"], ["Minutes of help needed", "<code>need</code>, also called the burst"], ["A turn of 2 minutes", "The time slice, or <code>quantum</code>"], ["Minutes until the first help", "Response time"], ["All minutes with a hand up and no help", "Waiting time"]],
    limit: "A teacher can guess how long a question will take. An operating system doesn't know this in advance, so it has to estimate from the past. Going from one pupil to the next costs nothing here, but on a real CPU every switch takes a little time. And real computers have several cores.",
    pre: "from collections import deque",
    py: inp => `${{ fcfs: "fcfs", sjf: "sjf", rr: "round_robin" }[inp.rule]}([${jobsOf(inp).map(j => `("${j.n}", ${j.a}, ${j.len})`).join(", ")}]${inp.rule === "rr" ? ", " + inp.q : ""})`,
  });
})();
