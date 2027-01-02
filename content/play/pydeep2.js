// ==== pydeep.async ====
{
// async / await: one person, several chores. Machines run alone, so one pair of hands can keep many chores going.
(() => {
  const JOBS = [["laundry", "load the washing machine", "hang up the clothes", "The washing machine"], ["soup", "put the soup on the stove", "fill the bowls", "The pot of soup"], ["toast", "put bread into the toaster", "butter the toast", "The toaster"], ["dishes", "load the dishwasher", "put the plates away", "The dishwasher"]];
  const c = x => `<code>${x}</code>`, min = n => n + (n === 1 ? " minute" : " minutes"), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const nm = i => JOBS[i][0], names = L => L.map(nm), NUM = ["", "One chore", "Two chores", "Three chores", "Four chores"];
  const START = { way: "gather", n: 3, wait: [6, 4, 1, 5], watch: [0, 0, 0, 0] }, S3 = JSON.stringify(START.wait.slice(0, 3));
  const nums = (right, others) => { const o = [...new Set([right, ...others])].slice(0, 3).sort((a, b) => a - b); return { opts: o.map(v => ({ e: min(v), c: v + " s" })), a: o.indexOf(right) }; };

  // the real thing: a queue of chores that are ready, and a list of machines that are still running. add === null: only the result
  function work({ way, n, wait, watch }, add) {
    const gather = way === "gather", all = Array.from({ length: n }, (_, i) => i), fin = all.map(() => null), bars = all.map(() => []), you = [], asked = {}, seq = all.reduce((s, i) => s + wait[i] + 2, 0);
    let t = 0, ready = gather ? all.slice() : [0], next = gather ? n : 1, timers = [], idle = 0;
    const say = (...a) => { if (add) add(...a); }, S = (now, done = false) => ({ t, now, bars, you, ready: ready.slice(), timers: timers.slice(), fin, idle, seq, done });
    const bar = (i, a, b, cls, v) => { if (b > a) bars[i].push({ a, b, cls, v }); }, hands = (i, d, v) => { bar(i, t, t + d, "on", v); you.push({ a: t, b: t + d, cls: v === "watch" ? "bad" : "on", v, i }); t += d; };
    const wake = () => { timers.sort((x, y) => x.at - y.at || x.no - y.no); while (timers.length && timers[0].at <= t) ready.push(timers.shift().i); };
    // machines that run by themselves grow in the picture as time goes by
    const grow = () => all.forEach(i => { const q = timers.find(x => x.i === i); if (q) { const b = bars[i][bars[i].length - 1]; if (b && b.cls === "seen") b.b = Math.min(t, q.at); else bar(i, q.from, Math.min(t, q.at), "seen", "runs"); if (t > q.at) bar(i, q.at, t, "wait"); } else if (ready.includes(i) && began[i]) { const b = bars[i][bars[i].length - 1]; if (b.cls === "wait") b.b = t; else bar(i, b.b, t, "wait"); } });
    let rest = 0; const began = all.map(() => false); let no = 0;
    say(gather ? [11, 12] : [11, 12, 13], S(null), `${NUM[n]} and one pair of hands. ${gather ? "You may switch between them, but you can only do one thing at a time." : `You take them one by one: a new chore begins only when the one before is completely done.`}`,
      gather ? `${c("gather")} turns ${n > 1 ? `all ${n} coroutines into tasks and puts them` : "the coroutine into a task and puts it"} in line on the event loop. There is one thread, so only one task runs at a time.` : `The ${c("for")} loop awaits each ${c("chore()")} to its end before it even calls the next one.`);
    while (fin.includes(null)) {
      if (!ready.length) {                                  // nothing to do: go straight to the next machine that stops
        const a = t, L = names(timers.map(x => x.i)); t = Math.min(...timers.map(x => x.at)); idle += t - a; grow(); const who = timers.slice().sort((x, y) => x.at - y.at || x.no - y.no);
        let q = null; if (gather && who.length > 1 && who[0].at < who[1].at && !asked.first && add) { asked.first = 1; const o = names(who.map(x => x.i).sort()), w = nm(who[0].i); q = { q: { e: `The ${and(L)} are running, and you have nothing to do. Which chore will you finish first?`, c: `${and(L.map(c))} are paused at ${c("await")}. Which task goes on first?` }, opts: o.map(x => ({ e: "The " + x, c: x })), a: o.indexOf(w), why: { e: `Its machine stops first, at minute ${who[0].at}. What you started first doesn't matter.`, c: `Its sleep ends first, at ${who[0].at} s. The loop goes by what is ready, not by the order of the calls.` } }; }
        const later = timers.length > 1; wake();
        say(null, S(null), !gather ? `You wait beside the ${nm(ready[0])} for ${min(t - a)}. ${next < n ? `The ${nm(next)} could have started long ago, but you didn't allow yourself to.` : "It's the last chore, so there's nothing else to do."}` : `Your hands are free for ${min(t - a)}, because ${later ? "no machine needs you yet" : "only one machine is left, and it still runs"}.${rest++ ? "" : " There's room for one more chore here."}`,
          !gather ? `${c(nm(ready[0]))} is paused, and the event loop has no other task${next < n ? `: ${c("main()")} hasn't called ${c(`chore("${nm(next)}")`)} yet` : ""}. So it just waits.` : rest > 1 ? `Nothing is ready, so the loop waits ${t - a} s for the next sleep to end.` : `Every task is paused at ${c("await")}. The loop waits ${t - a} s and uses no CPU. A server would take the next request here.`, q);
        continue;
      }
      const i = ready.shift(), J = JOBS[i], from = t;
      if (!began[i]) {
        const call = !gather && i ? [12, 13] : []; began[i] = true; hands(i, 1, "start");
        if (watch[i]) {                                     // time.sleep: the hands (the thread) are held the whole time
          const frozen = names(ready.concat(timers.map(x => x.i))), due = timers.filter(x => x.at < t + wait[i]);
          let q = null; if (due.length && !asked.block) { asked.block = 1; const d = nm(due[0].i); q = { q: { e: `You will stand and watch the ${nm(i)} until minute ${t + wait[i]}. The ${d} will be ready at minute ${due[0].at}. What happens to it?`, c: `${c(nm(i))} calls ${c("time.sleep(" + wait[i] + ")")}. During that time the sleep of ${c(d)} runs out. What happens?` }, opts: [{ e: `You go and finish the ${d} quickly`, c: `The loop switches to ${d}` }, { e: "It has to wait for you", c: `${d} stays paused until the loop is free` }, { e: "It finishes by itself", c: `${d} goes on in another thread` }], a: 1, why: { e: "You promised to stay and watch. Nobody else is there to do it.", c: `${c("time.sleep()")} never gives control back. The loop can only switch at an ${c("await")}.` } }; }
          hands(i, wait[i], "watch"); hands(i, 1, "end"); fin[i] = t; grow(); wake();
          say(call.concat(2, 3, 4, 7, 8), S(i), `You ${J[1]} and <b>stand there watching</b> for ${min(wait[i])}. ${frozen.length && gather ? `Meanwhile nobody can do anything about the ${and(frozen)}.` : "Your hands are held the whole time."}`,
            `${c("time.sleep(" + wait[i] + ")")} <b>blocks the thread</b>, and the event loop runs in that thread. ${frozen.length && gather ? `${and(frozen.map(c))} can't go on, ready or not.` : "Nothing else could run now."}`, q);
        } else {
          let q = null; if (!asked.leave) { asked.leave = 1; q = gather && ready.length ? { q: { e: `You ${J[1]}, which takes a minute. Then it runs for ${min(wait[i])}. What do you do meanwhile?`, c: `${c(nm(i))} reaches ${c("await asyncio.sleep(" + wait[i] + ")")}. What does the event loop do?` }, opts: [{ e: `Wait ${min(wait[i])}, then finish the ${nm(i)}`, c: "It waits until the sleep is over" }, { e: "Start the next chore", c: "It runs the next task that is ready" }, { e: "Ask somebody to help", c: "It starts a second thread" }], a: 1, why: { e: "The machine doesn't need you now. Your hands are free, so use them.", c: `${c("await")} on something that isn't ready pauses this task and gives control back to the loop.` } }
            : !gather && next < n ? { q: { e: `You ${J[1]} and it runs for ${min(wait[i])}. You do your chores one by one. When does the ${nm(next)} begin?`, c: `${c(nm(i))} pauses at ${c("await asyncio.sleep(" + wait[i] + ")")}. When does ${c(nm(next))} start?` }, opts: [{ e: "Right now, while the machine runs", c: "Now, because await switches tasks" }, { e: `Only when the ${nm(i)} is completely done`, c: `After ${nm(i)} has returned` }], a: 1, why: { e: "One by one means: finish first, then begin the next. The free minutes are wasted.", c: `The loop could switch, but there is nothing to switch to: ${c("main()")} is still waiting for the first ${c("chore()")}.` } } : null; }
          timers.push({ i, from: t, at: t + wait[i], no: no++ }); grow(); wake();
          const free = ready.slice(1).filter(x => began[x]);
          say(call.concat(2, 3, 6), S(i), `You ${J[1]}. ${J[3]} now needs ${min(wait[i])}, but not you${!gather ? "" : ready.length ? `, so you walk on to the ${nm(ready[0])}` : ", so your hands are free"}.${free.length ? ` The ${and(names(free))} ${free.length > 1 ? "are" : "is"} already waiting for you.` : ""}`,
            `${c(nm(i))} runs until ${c("await asyncio.sleep(" + wait[i] + ")")} and pauses there. ${ready.length ? `Control goes back to the loop, which takes ${c(nm(ready[0]))} next.` : gather ? "Control goes back to the loop, but no other task is ready." : "Control goes back to the loop, but it has no other task."}`, q);
        }
      } else {
        const late = bars[i][bars[i].length - 1].cls === "wait" ? bars[i][bars[i].length - 1] : null, lost = late ? late.b - late.a : 0; hands(i, 1, "end"); fin[i] = t; grow(); wake();
        const were = i === 3 ? "were" : "was", left = fin.filter(x => x === null).length;
        say([7, 8], S(i), `${lost ? `The ${nm(i)} ${were} ready ${min(lost)} ago, but your hands were busy. Only now you ${J[2]}.` : `${J[3]} is done, and your hands are free, so you ${J[2]} at once.`}${left ? "" : " That was the last one."}`,
          `${lost ? `The sleep of ${c(nm(i))} ended ${lost} s ago, but the loop was busy. "Ready" only means: in line for the loop.` : `The sleep of ${c(nm(i))} is over, so the loop goes on after its ${c("await")}.`} It returns ${c(`"${nm(i)}"`)}.`);
      }
      if (!gather && fin[i] !== null && next < n) ready.push(next++);
    }
    if (add) {
      const W = all.filter(i => watch[i]), long = all.reduce((a, b) => wait[b] > wait[a] ? b : a), w2 = watch.slice(); w2[long] = 1; const alt = work({ way, n, wait, watch: w2 }, null)[0];
      const q = gather && !W.length && n > 1 && alt > t ? { q: { e: `Everything was done after ${min(t)}. Now imagine you stand and watch the ${nm(long)} the whole time. When are you done?`, c: `This took ${t} s. Now imagine ${c(nm(long))} used ${c("time.sleep(" + wait[long] + ")")}. How long would it take?` }, ...nums(alt, [t, seq, t + 1, alt + 3]), why: { e: "While you watch, no other chore can go on. One chore that won't let you go holds up all of them.", c: "One blocking call freezes every task on the loop, not only its own." } } : null;
      const best = gather ? "" : work({ way: "gather", n, wait, watch: watch.map(() => 0) }, null)[0];
      say(gather ? [13] : [12, 14], S(null, true), `All done after <b>${min(t)}</b>. ${n < 2 ? "With a single chore there's nothing to switch to." : !gather ? `If you let the machines run side by side, it takes ${best}.` : t < seq ? `One by one, it would take ${seq}. ${W.length ? `You watched the ${and(names(W))}. While you stood there, no other chore got your hands.` : `You didn't work faster, you only stopped waiting.`}` : `That's no better than one by one, because no machine ever ran while you did something else.`}`,
        `${c("main()")} took <b>${t} s</b>. ${n < 2 ? "One task gains nothing from async." : !gather ? `The code is async, but nothing overlaps. With ${c("gather")} and only ${c("await")}, it takes ${best} s.` : t < seq ? `One after the other: ${seq} s. ${W.length ? `Replace ${c("time.sleep")} by ${c("await asyncio.sleep")} and the loop is free again.` : `Still one thread: only the waits overlap.`}` : "No faster: no wait ever overlapped with other work."}`, q);
    }
    return [t, fin, idle];
  }

  PLAY({
    id: "pydeep.async",
    name: { e: "One pair of hands, many chores", c: "async, await and the event loop" },
    aim: { e: "Use the time in which a machine runs for other work, with one pair of hands.", c: "Let one thread look after several tasks by switching at every await." },
    link: ({ way }) => way === "gather" ? { e: "You are the event loop, and each chore is a task. To walk away from a machine is await: this task pauses, and your hands go to one that is ready.", c: `The event loop is one thread with a line of ready tasks. At ${c("await")} a task leaves the thread, and the loop takes the next one from the line.` } : { e: "You are the event loop, and each chore is a task. At an await you may walk away. But the next chore hasn't begun, so there is nowhere to go.", c: `${c("await")} gives control to the event loop. But ${c("main()")} hasn't started another task yet, so the loop has nothing else to run.` },
    story: { e: "You are alone at home. Each chore needs your hands for a minute, then a machine runs, then it needs your hands again.", c: `Each chore is a coroutine. At ${c("await")} it pauses, and the <b>event loop</b> runs another one that is ready. One thread does it all.` },
    task: ({ way }) => way === "gather" ? { e: "Find out what your hands do while a machine runs, and when everything is done.", c: "Find out which task runs at each moment, and why it is that one." } : { e: "Find the minutes in which you only stand beside a machine.", c: "Find the seconds in which nothing runs." },
    press: { e: "Press \"walk away\" to stay and watch a machine instead. Press the minutes to make it run longer.", c: "Press an await to turn it into a blocking call. Press the seconds to add one." },
    watch: { e: "The lowest row of the time picture: what do your hands do while a machine runs?", c: "The lowest row of the time picture: what does the event loop do while a task waits?" },
    got: ({ way }) => way === "gather" ? { e: "A machine that runs doesn't need you, so one pair of hands can keep many chores going. Only the waiting overlaps, not your own work. If you stay and watch one machine, no other chore gets your hands.", c: `One thread can keep many tasks going: at an ${c("await")}, a task that has to wait hands control back to the event loop. Only the waits overlap, not the work. A blocking call holds up every task.` }
      : { e: "If you finish each chore before you begin the next, you wait beside every machine. Start them all first and walk away, and the machines run side by side. Your hands do the same work either way.", c: `${c("await")} in a ${c("for")} loop runs one coroutine after the other, so all the waits add up. The code is async, but nothing overlaps. ${c("asyncio.gather")} starts them together, so their waits can overlap.` },
    quiz: { q: { e: "A hairdresser works alone and has three customers in the chairs. Which of these holds up the other two?", c: "A web server runs 200 requests as tasks on one event loop. Which of these, inside one coroutine, holds up all the others?" },
      opts: [{ e: "Half an hour of cutting one customer's hair", c: "A calculation that takes 5 seconds" }, { e: "Hair colour that has to soak in for half an hour", c: "An await on a database that takes 5 seconds" }, { e: "Half an hour under the dryer for one customer", c: "await asyncio.sleep(5)" }], a: 0,
      why: { e: "Colour and dryer work by themselves, so the hairdresser can go to somebody else. Cutting needs the hairdresser's hands the whole time, and nobody else is there for the other two.", c: `A task gives control back only at an ${c("await")} that has to wait. A calculation has none, so the loop can't switch until it's over. During the other two, the loop runs other tasks.` } },
    start: START, keep: true,
    inputs: [
      { k: "way", n: { e: "How you do them", c: "main()" }, t: "pick", opts: [["gather", { e: "Side by side", c: "gather" }], ["loop", { e: "One by one", c: "await in a loop" }]] },
      { k: "n", n: { e: "Chores", c: "Coroutines" }, t: "num", min: 1, max: 4 },
    ],
    turn: { inp: { way: "gather", n: 3, wait: [5, 2, 2, 5], watch: [0, 0, 0, 0] }, e: "The machines run for other times today. Where do your hands go, and when are you done?", c: "The same three tasks with other waits. Which one goes on first, and how long does it all take?" },
    tries: [
      { n: { e: "Watch the laundry", c: "One blocking call" }, inp: { way: "gather", n: 3, wait: [6, 4, 1, 5], watch: [1, 0, 0, 0] } },
      { n: { e: "One by one", c: "await in a loop" }, inp: { way: "loop", n: 3, wait: [6, 4, 1, 5], watch: [0, 0, 0, 0] } },
      { n: { e: "All ready together", c: "All wake at once" }, inp: { way: "gather", n: 4, wait: [7, 6, 5, 4], watch: [0, 0, 0, 0] } },
    ],
    random(r) { return { way: r() < .75 ? "gather" : "loop", n: 2 + Math.floor(r() * 3), wait: JOBS.map(() => 1 + Math.floor(r() * 8)), watch: JOBS.map(() => r() < .2 ? 1 : 0) }; },
    hint: { e: "Press \"walk away\" to stay and watch a machine instead. Press the minutes to make it run longer. On the last step you see the result at once.", c: "Press an <code>await</code> to turn it into a blocking call. Press the seconds to add one. On the last step you see the result at once." },
    code: ({ way }) => R`async def chore(name, wait, blocking):
    hands_on(name)  # 1 s of work
    if blocking:
        time.sleep(wait)  # blocks
    else:
        await asyncio.sleep(wait)
    hands_on(name)  # 1 s of work
    return name

async def main(chores):
` + (way === "gather" ? R`    coros = [chore(*c) for c in chores]
    done = await asyncio.gather(*coros)
    return done

asyncio.run(main(chores))` : R`    done = []
    for c in chores:
        done.append(await chore(*c))
    return done

asyncio.run(main(chores))`),
    run: (inp, add) => work(inp, add),
    draw(s, { inp, code }) {
      const all = Array.from({ length: inp.n }, (_, i) => i), max = s.seq, px = 288 / max, T = { start: code ? "run" : "do", end: code ? "run" : "do", watch: code ? "sleep" : "watch", runs: code ? "await" : "runs" };
      const v = b => { const x = T[b.v]; return x && (b.b - b.a) * px - 2 > x.length * 7 ? x : undefined; }, lane = B => B.map((b, k) => ({ a: b.a, b: b.b, cls: b.cls === "bad" ? "on" : b.cls, v: v(b), k }));
      return [
        { t: "grid", k: "chores", cap: code ? "chores: how long they wait, and how" : "How long the machine runs, and what you do", can: code ? "Press the seconds or an await" : "Press the minutes, or what you do", rows: all.map(i => nm(i)),
          cells: all.map(i => [{ v: code ? inp.wait[i] + " s" : inp.wait[i] + " min", tap: "m" + i, lbl: `${nm(i)}: ${code ? inp.wait[i] + " s, press to add one" : min(inp.wait[i]) + ", press to add one"}` }, { pic: code ? undefined : inp.watch[i] ? "hourglass" : "shoe", v: inp.watch[i] ? (code ? "time.sleep" : "watch it") : code ? "await" : "walk away", cls: inp.watch[i] ? "bad" : "", tap: "w" + i, lbl: `${nm(i)}: ${inp.watch[i] ? (code ? "blocking, press for await" : "you watch it, press to walk away") : code ? "await, press for a blocking call" : "you walk away, press to watch it"}` }]) },
        { t: "time", k: "time", rh: 24, max, now: s.t, tick: max > 30 ? 5 : max > 10 ? 2 : 1, cap: code ? "Filled: runs. Outlined: awaits. Dashed: ready" : "Filled: you. Outlined: machine. Dashed: waits", alt: "What happens to every chore, over time", lanes: all.map(i => ({ n: nm(i), bars: lane(s.bars[i]) })).concat({ n: code ? "the loop" : "you", bars: lane(s.you) }) },
        { t: "list", k: "ready", more: true, kind: "queue", half: true, cap: code ? "Ready, in line for the loop" : "Needs your hands next", items: s.ready.map(i => ({ v: nm(i), k: nm(i) })), empty: code ? "empty" : "nothing" },
        { t: "vars", k: "free", more: true, half: true, items: [[code ? "time" : "minute", code ? s.t + " s" : s.t], [code ? "loop idle" : "free minutes", code ? s.idle + " s" : s.idle]] },
      ];
    },
    tap(k, s, inp) { const i = +k.slice(1); if (k[0] === "m") inp.wait[i] = inp.wait[i] % 8 + 1; else inp.watch[i] = inp.watch[i] ? 0 : 1; return { inp }; },
    goals: [
      { n: { e: "3 chores side by side, with 6, 4 and 1 minutes: watch one machine, and still be done after 8", c: "gather, 3 chores, waits 6, 4 and 1: make one call blocking and still take only 8 s" }, ok: x => x.end && x.inp.way === "gather" && x.inp.n === 3 && JSON.stringify(x.inp.wait.slice(0, 3)) === S3 && x.inp.watch.slice(0, 3).filter(Boolean).length === 1 && x.result[0] === 8, by: { inp: { way: "gather", n: 3, wait: START.wait, watch: [0, 0, 1, 0] } },
        hint: { e: "If you watch a machine, your hands are gone for as long as it runs. Which one costs you least?", c: "A blocking call freezes the loop for its whole wait. Which wait costs least?" }, how: { e: "It watches the toaster. That takes only 1 minute, and the soup and the laundry still run by then. So nothing has to wait for you.", c: "It makes toast block. The loop is frozen for 1 s only, and no other sleep ends in that time, so nobody waits." } },
      { n: { e: "3 or more chores, nothing watched, and your hands are never free for a moment", c: "3 or more coroutines, no blocking call, and the loop is never idle" }, ok: x => x.end && x.inp.n > 2 && !x.inp.watch.slice(0, x.inp.n).some(Boolean) && x.result[2] === 0, by: { inp: { way: "gather", n: 3, wait: [2, 2, 2, 5], watch: [0, 0, 0, 0] } },
        hint: { e: "The first machine should be done just when you have loaded the last one.", c: "The first sleep should end just when the last task has started." }, how: { e: "It lets every machine run for 2 minutes. That's how long you need to load the other two, so the laundry is ready just when your hands are free.", c: "It sets every wait to 2 s. The other two tasks need 2 s to start, so the first sleep is over just when the loop is free." } },
      { n: { e: "3 or more chores side by side, and yet it takes as long as one by one", c: "gather with 3 or more coroutines that is no faster than one after the other" }, ok: x => x.end && x.inp.way === "gather" && x.inp.n > 2 && x.result[0] === x.s.seq, by: { inp: { way: "gather", n: 3, wait: START.wait, watch: [1, 1, 1, 0] } },
        hint: { e: "What do you have to do so that no machine ever runs while you do something else?", c: "When do no two waits overlap, although gather started all the tasks?" }, how: { e: "It watches all three machines. You never walk away, so each chore is finished before the next begins. That takes 17 minutes, just like one by one.", c: "It makes all three calls block. No task ever gives control back, so they run one after the other, in 17 s." } },
    ],
    think: ["Ask of every slow line: does it <b>wait</b> for something else, or does it <b>work</b>? Only waiting can overlap in one thread.", "Look for calls without <code>await</code> that take long: <code>time.sleep</code>, <code>requests.get</code>, a big calculation. Each one freezes all tasks. For a wait, use an async library or <code>asyncio.to_thread</code>. For a calculation, use a process.", "<code>await</code> in a loop means one after the other. To let the waits overlap, start them together with <code>gather</code>.", "With thousands of tasks, set a limit with <code>asyncio.Semaphore</code>, or the other side will be flooded."],
    life: ["Web servers written with FastAPI use it: while one request waits for the database, others are answered.", "A program that checks many web pages keeps lots of requests open at once, all in one thread.", "Your browser works in a similar way. When a page's own code runs too long without a pause, the page freezes."],
    map: [["You, with one pair of hands", "The event loop in one thread"], ["A chore", "A coroutine, run as a task"], ["\"It runs alone, I walk away\"", "<code>await asyncio.sleep()</code>, or a network call"], ["Standing there and watching", "A blocking call such as <code>time.sleep()</code>"], ["Things that need your hands next", "The queue of ready tasks"], ["Starting all the machines", "<code>asyncio.gather()</code>"]],
    limit: "A washing machine that has finished waits for you, and so does a paused task. But the times are a model: a second of your own code between two waits would be far too long in a real async program. Usually it takes a tiny part of a second, so one loop can handle thousands of tasks.",
    // a clock that jumps instead of really waiting; the event loop itself is Python's own
    pre: R`
import asyncio, itertools
class K: now = 0; idle = 0; fin = {}; no = itertools.count()
class Loop(asyncio.SelectorEventLoop):
    def time(self): return K.now
    def call_at(self, when, *a, **k): return super().call_at(when + next(K.no) * 1e-6, *a, **k)
    def _run_once(self):
        if not self._ready and self._scheduled:
            t = round(self._scheduled[0]._when)
            if t > K.now: K.idle += t - K.now; K.now = t
            self._clock_resolution = 0.5
        super()._run_once()
class time:
    @staticmethod
    def sleep(s): K.now += s
def hands_on(name): K.now += 1; K.fin[name] = K.now
class _A:
    def __getattr__(self, k): return getattr(asyncio_real, k)
    def run(self, co):
        lp = Loop()
        try: return lp.run_until_complete(co)
        finally: lp.close()
asyncio_real, asyncio = asyncio, _A()
chores = []`,
    py: ({ n, wait, watch }) => `K.now, K.idle, K.fin = 0, 0, {}\nL = [${JOBS.slice(0, n).map((j, i) => `("${j[0]}", ${wait[i]}, ${watch[i] ? "True" : "False"})`).join(", ")}]\nout = asyncio.run(main(L))\nassert out == [x[0] for x in L]\nRESULT = [K.now, [K.fin[x[0]] for x in L], K.idle]`,
  });
})();
}
// ==== pydeep.typing ====
{
// Type hints: labels on jars. A checker compares labels before anything runs; the robot (Python) never reads them.
(() => {
  // what can be in each field: [everyday, code], its type, and what using it does. "fine" | "odd" (goes on, wrong result) | "stop" (error)
  const F = [
    { k: "name", type: "str", label: "eggs", opts: [
      { e: "eggs", c: "\"Mia\"", t: "str", does: "fine" },
      { e: "stones", c: "None", t: "None", does: "stop" }] },
    { k: "items", type: "int", label: "milk", opts: [
      { e: "milk", c: "3", t: "int", does: "fine" },
      { e: "water", c: "\"3\"", t: "str", does: "odd" },
      { e: "sour milk", c: "-3", t: "int", does: "odd", sour: true }] },
    { k: "express", type: "bool", label: "sugar", opts: [
      { e: "sugar", c: "False", t: "bool", does: "fine" },
      { e: "salt", c: "\"no\"", t: "str", does: "odd" }] },
  ];
  const T = s => `<code>${s}</code>`, thing = (inp, i) => F[i].opts[inp.has[i]], fits = (inp, i) => inp.any[i] || thing(inp, i).t === F[i].type;
  const lab = (inp, i, code) => code ? `${F[i].k}: ${inp.any[i] ? "Any" : F[i].type}` : inp.any[i] ? "\"anything\"" : `"${F[i].label}"`;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  PLAY({
    id: "pydeep.typing",
    name: { e: "Who reads the labels on the jars?", c: "Who checks type hints, and when?" },
    aim: { e: "Know who reads a type hint, and when a wrong value is found.", c: "Tell what a type checker finds before the run from what Python does during it." },
    link: { e: "The labels are type hints. Kim is a type checker such as mypy: it compares before the start. The robot is Python: it runs the program and never checks the hints.", c: "mypy reads the hints without running anything. Python runs the code and ignores them. At runtime only a check in your own code looks at the value." },
    story: { e: "A robot makes pudding from three jars. It <b>can't read</b> labels. Kim can, and looks at the jars before the robot starts.", c: "A type checker such as mypy reads the hints <b>before</b> the program runs. Then Python runs it." },
    task: { e: "Find out who notices the wrong jar, and when: Kim or the robot.", c: "Find out who notices the wrong value, and when: the checker or Python." },
    press: { e: "Press what is inside a jar to swap it. Press a label to change it to \"anything\".", c: "Press a value to change it. Press a hint to turn it into Any, and again to put it back." },
    watch: { e: "The rows \"Kim\" and \"robot\": do the two agree about each jar?", c: "The rows <code>mypy</code> and <code>run</code>: do the two agree about each value?" },
    // three scenes: a wrong thing that its label can't show, a robot with a test of its own, and all the others
    got: inp => F.some((_, i) => thing(inp, i).does !== "fine" && fits(inp, i)) ? { e: "Kim can only compare a jar with its label. A label that says \"anything\" is never wrong, and \"milk\" doesn't tell you whether it's still good. For that, somebody has to test what is inside.", c: `A type checker can only compare a value with its hint. ${T("Any")} switches that off, and a value of the right type can still be wrong. To catch that, your own code has to check the value while it runs.` }
      : inp.door ? { e: "The robot can't read, so a label never stops it. A test of its own does: it looks at the thing inside, whatever the label says, and finds a wrong one before the cooking starts.", c: `Hints check nothing while the program runs, but your own code can. A test in ${T("__post_init__")} looks at the value itself and raises an error at once, before a wrong value is used anywhere.` }
      : { e: "A label helps only those who read it. Kim does, so a warning can come before the cooking starts. The robot takes whatever is inside, and then a wrong jar shows up late, or never.", c: "Python doesn't check type hints while it runs. A type checker does it earlier, without running the program. A wrong type that gets through can raise an error later, or give a wrong result in silence." },
    quiz: { q: { e: "A sorting machine without a camera throws parcels onto a belt. One of them has a sticker: \"Glass, be careful\". What does the sticker do?", c: "A script has the line <code>age: int = input(\"Age? \")</code>. You run it without a type checker and type 42. What is in <code>age</code>?" },
      opts: [{ e: "The machine puts this parcel down gently", c: "The number 42" }, { e: "The machine stops and calls for help", c: "Nothing, because Python raises a TypeError" }, { e: "Only people who read it take more care", c: "The text \"42\"" }], a: 2,
      why: { e: "The machine can't see the sticker, so this is a parcel like all the others. A sticker doesn't protect the glass by itself. It helps only people who read it in time.", c: "<code>input()</code> always returns text, and a hint neither converts nor checks it. A type checker would report this line. To get a number, write <code>int(input(\"Age? \"))</code>." } },
    start: { has: [0, 0, 1], any: [false, false, false], door: false },
    inputs: [{ k: "door", n: { e: "The robot", c: "Check at runtime" }, t: "pick", opts: [[false, { e: "Just starts", c: "No check" }], [true, { e: "Tests each jar first", c: "__post_init__" }]] }],
    turn: { inp: { has: [1, 0, 1], any: [false, false, true], door: false }, e: "Two jars are wrong this time, and one label says \"anything\". What does Kim notice, and what does the robot do?", c: "Two values are wrong, and one hint is Any. What does the checker report, and what happens in the run?" },
    tries: [
      { n: { e: "Stones for eggs", c: "None for a str" }, inp: { has: [1, 0, 0], any: [false, false, false], door: false } },
      { n: { e: "Right label, bad milk", c: "Right type, bad value" }, inp: { has: [0, 2, 0], any: [false, false, false], door: false } },
      { n: { e: "A label that says nothing", c: "Hint is Any" }, inp: { has: [1, 0, 1], any: [true, false, true], door: false } },
      { n: { e: "Robot tests first", c: "Check at runtime" }, inp: { has: [0, 1, 1], any: [false, false, false], door: true } },
    ],
    random(r) { return { has: F.map(f => Math.floor(r() * f.opts.length)), any: F.map(() => r() < .25), door: r() < .4 }; },
    hint: { e: "Press what is in a jar to swap it. Press a label to change it to \"anything\", and again to put it back.", c: "Press a value to change it. Press a hint to turn it into <code>Any</code>, and again to put it back." },
    code: inp => R`@dataclass
class Order:
` + F.map((f, i) => `    ${lab(inp, i, true)}\n`).join("") + (inp.door ? R`
    def __post_init__(self):
        if not isinstance(self.name, str):
            raise TypeError("name")
        if not isinstance(self.items, int):
            raise TypeError("items")
        if self.items < 1:
            raise ValueError("items")
        if not isinstance(self.express, bool):
            raise TypeError("express")
` : "") + R`
def ship(order: Order) -> str:
    to = order.name.upper()
    price = order.items * 5
    how = "express" if order.express else "normal"
    return f"{to}: {price} by {how}"

def main() -> str:
    order = Order(name=${thing(inp, 0).c}, items=${thing(inp, 1).c}, express=${thing(inp, 2).c})
    return ship(order)`.replace(/\$\{thing\(inp, (\d)\)\.c\}/g, (_, i) => thing(inp, +i).c),
    run(inp, add) {
      const X = F.map((_, i) => thing(inp, i)), D = inp.door ? 10 : 0, s = { who: "", at: null, kim: [null, null, null], use: [null, null, null], stop: "", out: null, end: false };
      const warn = []; let asked = 0;
      add(null, s, `Three jars stand on the shelf, each with a label. First Kim compares labels and contents. Only then does the robot start.`, `First the type checker reads the code, without running it. Then Python runs ${T("main()")}.`);
      s.who = "kim";
      F.forEach((f, i) => {
        const x = X[i], ok = fits(inp, i), any = inp.any[i], sly = any && x.t !== f.type || x.sour; s.at = i; s.kim[i] = ok ? "ok" : "bad"; if (!ok) warn.push(f.k);
        const ask = sly && !asked ? { q: { e: `The label says ${lab(inp, i)}, and there ${/s$/.test(x.e) ? "are" : "is"} ${x.e} inside. Will Kim say something?`, c: `The hint is ${lab(inp, i, true)} and the value is ${x.c}. Does the checker complain?` }, opts: [{ e: "Yes, that can't be right", c: "Yes, this is a mistake" }, { e: "No, label and jar agree", c: "No, the type fits the hint" }], a: 1, why: any ? { e: "Everything fits \"anything\". A label that promises nothing can't be broken.", c: "Any switches checking off for this field. Every value fits it." } : { e: "It is milk, so the label is true. Kim compares, but doesn't taste.", c: "-3 is an int. A hint says which type, not which values make sense." } } : null;
        if (ask) asked++;
        add(null, s, any ? `The label says "anything", so whatever is inside fits. Kim has nothing to compare it with.` : ok ? x.sour ? `The label says "milk", and it is milk. Labels say what kind of thing it is, not whether it's any good.` : `The label says ${lab(inp, i)}, and there ${/s$/.test(x.e) ? "are" : "is"} ${x.e} inside. So Kim has nothing to say.` : `The label says ${lab(inp, i)}, but there ${/s$/.test(x.e) ? "are" : "is"} ${x.e} inside. Kim writes a note. The jar stays where it is.`,
          any ? `${T("Any")} means "don't check this one". The checker accepts every value here.` : ok ? x.sour ? `${T("-3")} is an ${T("int")}, so the type is right. That a negative number makes no sense is not a question of type.` : `${T(x.c)} is ${x.t === "int" ? "an" : "a"} ${T(x.t)}. That fits the hint.` : `${x.t === "None" ? `${T("None")} is not a ${T(f.type)}` : `${T(x.c)} is a ${T(x.t)}, but the hint says ${T(f.type)}`}. The checker reports it. It changes nothing in the program.`, ask);
      });
      const bad = X.findIndex(x => x.does !== "fine"), W = warn.length;
      s.at = null; s.who = inp.door ? "door" : "robot";
      add([14 + D], s, inp.door ? `Now the robot. It still can't read labels, but this one has been told to <b>test each jar itself</b> before it cooks.` : W ? `The robot starts <b>all the same</b>. Kim's note is lying on the table, and the robot never looks at notes or labels.` : `Kim has no complaints. The robot would have started in any case: it never looks at notes or labels.`,
        inp.door ? `${T("Order(...)")} stores the three values. Then the generated ${T("__init__")} calls ${T("__post_init__")}, where you can write checks of your own.` : `The ${T("__init__")} that ${T("@dataclass")} wrote just stores the three values. Python compares nothing with the hints.`,
        { q: { e: W ? `Kim has written ${W === 1 ? "a note" : W + " notes"}. What does this robot do now?` : "Kim is happy. What does this robot do now?", c: W ? `The checker reported ${W === 1 ? "one mistake" : W + " mistakes"}. You run the program anyway. What does Order(...) do first?` : "The checker is happy. You run the program. What does Order(...) do first?" }, opts: [{ e: "It compares the labels once more", c: "It compares the values with the hints" }, { e: "It waits until every jar is right", c: "It refuses to start until mypy is happy" }, inp.door ? { e: "It tests each jar in its own way", c: "It stores them, then runs our own check" } : { e: "It starts, whatever is inside", c: "It stores whatever it gets" }], a: 2, why: { e: "Labels are for people who read. The robot does only what it was told to do.", c: "Hints are notes for people and tools. At runtime, only code that you write (or a library like Pydantic) checks anything." } });
      if (inp.door) {
        const no = bad, L = no === 0 ? [8, 9] : no === 1 ? (X[1].sour ? [8, 10, 12, 13] : [8, 10, 11]) : no === 2 ? [8, 10, 12, 14, 15] : [8, 10, 12, 14];
        if (no >= 0) {
          const err = X[no].sour ? "ValueError" : "TypeError"; s.at = no; s.use = s.use.map((_, i) => i < no ? "fine" : i === no ? "stop" : null); s.stop = err; s.out = err; s.end = true;
          add(L, s, `It opens the ${F[no].label} jar, finds ${X[no].e}, and stops. Nothing has been cooked, so nothing is spoilt. ${fits(inp, no) ? "Kim could not have seen this one." : "Kim's note had warned about it."}`, `The value of ${T(F[no].k)} is ${T(X[no].c)}, so our own check raises ${T(err)} at once. ${fits(inp, no) ? "The checker had nothing to report here." : "This error comes from the <code>if</code>, not from the hint."}`,
            { q: { e: "The robot opens the jars one by one. What happens?", c: "What does __post_init__ do with these three values?" }, opts: [{ e: "It finds nothing wrong", c: "All checks pass" }, { e: `It stops at the ${F[no].label} jar`, c: `It raises an error for ${F[no].k}` }, { e: "It puts in the right thing", c: "It converts the wrong value" }], a: 1, why: { e: "It looks for itself, so it finds out before the cooking starts.", c: "A check at the start fails early, close to the real mistake. It converts nothing." } });
          return { warn, out: err };
        }
        add(L, s, `It tests all three jars and finds nothing wrong. Now it can cook.`, `All four checks pass, so the new ${T("Order")} is ready.`);
      }
      s.who = "robot";
      const S = 8 + D, line = i => i ? [S + i] : [15 + D, S], TXT = [
        [["It cracks the eggs into the bowl.", `${T('"Mia".upper()')} gives ${T('"MIA"')}.`], ["The mixer jams, and the robot stops. The label had said \"eggs\" the whole time.", `${T("None")} has no ${T("upper()")}, so Python raises ${T("AttributeError")}. It is the <b>use</b> that fails, not the wrong type itself.`]],
        [["It pours in the milk.", `${T("3 * 5")} is 15.`], ["Water pours just as well as milk. No alarm, so the robot goes on.", `${T('"3" * 5')} is allowed: it repeats the text. So ${T("price")} becomes ${T('"33333"')}, and no error comes.`], ["Sour milk pours like fresh milk. No alarm, and Kim's label check had nothing to say either.", `${T("-3 * 5")} is -15. Python is happy, and so was the checker. The price is nonsense.`]],
        [["It pours in the sugar.", `${T("False")} means normal.`], ["Salt looks like sugar and pours like sugar. The robot can't tell, so it goes on.", `A text that isn't empty counts as true, even ${T('"no"')}. So someone who said no gets express.`]]];
      for (let i = 0; i < 3; i++) {
        const x = X[i], stop = x.does === "stop"; s.at = i; s.use[i] = x.does; if (inp.any[i] && i === 0 && stop) TXT[0][1] = ["The mixer jams, and the robot stops. Kim had said nothing, because the label said \"anything\".", TXT[0][1][1]];
        const ask = i === bad ? { q: { e: `Next is the ${F[i].label} jar, with ${x.e} inside. What happens?`, c: ["order.name is None. What does order.name.upper() do?", x.sour ? "order.items is -3. What does order.items * 5 do?" : "order.items is \"3\". What does order.items * 5 give?", "order.express is \"no\". What does the if see?"][i] },
          opts: i === 0 ? [{ e: "It skips them and goes on", c: "It gives None" }, { e: "The machine jams", c: "It raises an error" }, { e: "It puts in real eggs", c: "It gives \"NONE\"" }] : i === 1 ? [{ e: "It stops, because it's the wrong thing", c: "It raises an error" }, { e: "It pours it in and goes on", c: x.sour ? "-15, without a complaint" : "\"33333\", without a complaint" }, { e: "It tastes it first", c: "15" }] : [{ e: "It pours it in and goes on", c: "Something true, so express" }, { e: "It stops, because it isn't sugar", c: "The wrong type, so an error" }, { e: "It leaves it out", c: "\"no\", so normal" }], a: i === 2 ? 0 : 1,
          why: i === 0 ? { e: "Stones don't crack open. Trouble comes only when the wrong thing is really used.", c: "None has no method upper(). The error appears where the value is used, which can be far from where it came in." } : i === 1 ? { e: "It can be poured, so nothing stops it. A wrong jar without an alarm is the nastiest kind.", c: x.sour ? "It is an int, so * works as always. Only a check of the value could help." : "* also works for text and a number. So the mistake travels on without an error." } : { e: "It can be poured, so nothing stops it. You find out at dinner.", c: "Python doesn't read the word. Every text except the empty one counts as true." } } : null;
        if (stop) { s.stop = "AttributeError"; s.out = s.stop; s.end = true; }
        const t = TXT[i][inp.has[i]]; add(line(i), s, t[0], t[1], ask);
        if (stop) return { warn, out: "AttributeError" };
      }
      const price = ["15", "33333", "-15"][inp.has[1]], out = `MIA: ${price} by ${inp.has[2] ? "express" : "normal"}`; s.at = null; s.out = out; s.end = true;
      const odd = X.map((x, i) => x.does === "odd" ? i : -1).filter(i => i >= 0), quiet = odd.filter(i => fits(inp, i)), hid = quiet.filter(i => X[i].t !== F[i].type).length;
      add([S + 3], s, !odd.length ? `A good pudding, because the right things were in the jars. The labels only made that easier to see.` : `Pudding with ${and(odd.map(i => X[i].e))}. The robot never complained. ${!quiet.length ? `Kim's ${W > 1 ? "notes were the only warnings, and they" : "note was the only warning, and it"} came in time.` : quiet.length === odd.length ? "Kim didn't either: the labels were not broken." : "Kim noticed only part of it."}`,
        !odd.length ? `The result is right because the values are right. Python never compared them with the hints.` : `A wrong result, and no error. ${!quiet.length ? `Only the checker saw it, <b>before</b> the program ran.` : quiet.length === odd.length ? `The checker was quiet too: ${hid === quiet.length ? "Any hid it" : hid ? "Any hid one mistake, and in the other only the value was wrong" : "the type was right, only the value was wrong"}.` : "The checker saw only part of it."}`,
        bad < 0 ? { q: { e: "What did the labels do while the robot was cooking?", c: "What did the hints do while ship() was running?" }, opts: [{ e: "They kept wrong things out", c: "They kept wrong types out" }, { e: "They told the robot what to take", c: "They converted the values" }, { e: "Nothing at all", c: "Nothing at all" }], a: 2, why: { e: inp.door ? "The robot can't read. Its own test of the jars would have found the salt, not the label." : "The robot can't read. With salt in the sugar jar it would have done exactly the same.", c: "Turn every hint into Any and the result stays the same. The help comes earlier: from the checker and your editor." } } : null);
      return { warn, out };
    },
    draw(s, { inp, code }) {
      const v = (e, c) => code ? c : e, X = F.map((_, i) => thing(inp, i));
      const said = i => !s.kim[i] ? { v: v("...", "...") } : s.kim[i] === "bad" ? { v: v(`${X[i].e}: not ${F[i].label}!`, `${F[i].k}: ${X[i].t}, not ${F[i].type}`), cls: "bad" } : { v: v(inp.any[i] ? "anything goes" : `${F[i].label}: fine`, `${F[i].k}: ${inp.any[i] ? "not checked" : "fine"}`), cls: "seen" };
      // who said what, short, under the jar it is about
      const kim = i => !s.kim[i] ? { v: "not yet", cls: "dim" } : s.kim[i] === "bad" ? { v: v("wrong", "error"), cls: "bad" } : { v: inp.any[i] ? v("it fits", "no check") : v("it fits", "ok"), cls: "seen" };
      const tests = s.who === "door" || s.stop && inp.door, rob = i => !s.use[i] ? { v: s.end ? "not used" : "not yet", cls: "dim" } : s.use[i] === "stop" ? { v: v(tests ? "refused" : "jams", "error"), cls: "bad" } : { v: v(tests ? "tested" : "went in", tests ? "passed" : i === 0 ? "MIA" : i === 1 ? ["15", "33333", "-15"][inp.has[1]] : inp.has[2] ? "express" : "normal"), cls: "seen" };
      // the same width in every step, so that the columns stay where they are
      const wide = x => { const n = Math.max(0, 7 - x.v.length), l = n >> 1; return { ...x, v: "\u00a0".repeat(l) + x.v + "\u00a0".repeat(n - l) }; };
      return [
        { t: "grid", k: "jars", cap: v("The jars, and what Kim and the robot do", "The order, the checker and the run"), can: v("Press a label, or what is inside", "Press a hint or a value"), cols: F.map((f, i) => v("jar " + (i + 1), f.k)), rows: [v("label", "hint"), v("inside", "value"), v("Kim", "mypy"), v("robot", "run")], cells: [
          F.map((f, i) => ({ pic: code ? undefined : "jar", v: v(inp.any[i] ? "anything" : f.label, inp.any[i] ? "Any" : f.type), tap: "l" + i, lbl: v(`Label ${lab(inp, i)}: press to change it`, `Hint ${lab(inp, i, true)}: press to change it`), cls: s.who === "kim" && s.at === i ? "on" : "" })),
          F.map((f, i) => ({ v: v(X[i].e, X[i].c), tap: "v" + i, lbl: v(`${X[i].e}: press to swap`, `${X[i].c}: press to change`), cls: s.at === i ? s.use[i] === "stop" ? "bad" : "on" : s.use[i] === "stop" ? "bad" : s.use[i] ? "seen" : "" })),
          F.map((f, i) => wide(kim(i))), F.map((f, i) => wide(rob(i)))] },
        { t: "lines", k: "kim", more: true, half: true, cap: v("Kim, before it starts", "Type checker, before running"), items: F.map((f, i) => ({ k: f.k, ...said(i) })) },
        { t: "lines", k: "robot", more: true, half: true, prose: false, cap: v("The robot, while it cooks", "Python, while running"), items: F.map((f, i) => { const u = s.use[i], w = s.who === "door" || s.stop && inp.door; return { k: f.k, v: !u ? "..." : u === "stop" ? v(w ? `${X[i].e}: refused` : `${X[i].e}: jammed`, `${f.k}: ${s.stop}`) : v(w ? `${X[i].e}: tested` : `${X[i].e}: in the bowl`, w ? `${f.k}: check passed` : i === 0 ? "to = \"MIA\"" : i === 1 ? `price = ${["15", "\"33333\"", "-15"][inp.has[1]]}` : `how = ${inp.has[2] ? "\"express\"" : "\"normal\""}`), cls: u === "stop" ? "bad" : u ? "seen" : "" }; }) },
        s.end ? { t: "text", k: "end", cap: v("On the table", "Result"), v: s.stop ? v("No pudding today", s.stop) : v(X.some(x => x.does === "odd") ? "A pudding nobody wants" : "A good pudding", `"${s.out}"`), cls: s.stop || X.some(x => x.does === "odd") ? "bad" : "ok" } : null,
      ];
    },
    tap(k, s, inp) { const i = +k[1]; if (k[0] === "l") inp.any[i] = !inp.any[i]; else inp.has[i] = (inp.has[i] + 1) % F[i].opts.length; return { inp }; },
    goals: [
      { n: { e: "Kim has nothing to say, and still the machine jams", c: "Get no report from the checker, and an AttributeError at runtime" }, ok: x => x.end && !x.result.warn.length && x.result.out === "AttributeError", by: { inp: { has: [1, 0, 0], any: [true, false, false], door: false } },
        hint: { e: "The machine jams on stones. Which label would let them pass?", c: "None breaks upper(). Which hint keeps the checker quiet about it?" }, how: { e: "It puts stones in the first jar and changes the label to \"anything\". Every thing fits that, so Kim is quiet. The stones jam the machine all the same.", c: "It sets name to None and its hint to Any. Any accepts every value, so there is no report. But None still has no upper()." } },
      { n: { e: "Leave all the labels alone. Get a bad pudding without any warning", c: "Without Any: get a wrong result, no report and no error" }, ok: x => x.end && !x.inp.any.some(Boolean) && !x.result.warn.length && !/Error|MIA: 15 by normal/.test(x.result.out), by: { inp: { has: [0, 2, 0], any: [false, false, false], door: false } },
        hint: { e: "What can be wrong with something, although it's exactly what the label says?", c: "Which value has the right type and still makes no sense?" }, how: { e: "It puts sour milk in the milk jar. It is milk, so the label is true and Kim is content. The robot pours it in, because it doesn't taste anything.", c: "It sets items to -3. That's an int, so the checker is quiet, and -3 * 5 works too. The price is nonsense." } },
      { n: { e: "Stop the salt before anything is cooked, although its label says \"anything\"", c: "Set express: Any and express=\"no\", and still stop it before ship() runs" }, ok: x => x.end && x.inp.any[2] && same(x.inp.has, [0, 0, 1]) && x.result.out === "TypeError", by: { inp: { has: [0, 0, 1], any: [false, false, true], door: true } },
        hint: { e: "Kim can't help with such a label. Who else could look into the jar?", c: "Any keeps the checker quiet. Where could your own code look at the value?" }, how: { e: "It lets the robot test each jar first. The test looks at the thing inside and not at the label, so the salt is found before the cooking starts.", c: "It turns on __post_init__. The isinstance check looks at the value, not at the hint, so \"no\" raises a TypeError before ship() runs." } },
    ],
    think: ["Ask <b>who checks this, and when</b>: a tool before the program runs, or your own code while it runs?", "Write hints for the people and tools that read your code. Then really run the checker, or the labels help nobody.", "Test values that come from outside, such as a web form or a file, while the program runs. No label can know what a stranger types.", "A right type is not yet a right value. \"-3 items\" is a number too."],
    life: ["Your code editor underlines a wrong argument while you type. It reads the hints.", "Pydantic, used by the FastAPI web framework, reads hints and checks incoming data at runtime.", "Many teams run mypy or pyright on every change, so that mistakes are found before the program is used."],
    map: [["A label on a jar", "A type hint, such as <code>items: int</code>"], ["What is really inside", "The value"], ["Kim, who compares before the start", "A type checker (mypy, pyright)"], ["The robot that can't read", "Python at runtime"], ["A label that says \"anything\"", "<code>Any</code>"], ["The robot tests each jar itself", "Your own check in <code>__post_init__</code>"]],
    limit: "Kim is a small model of a type checker: it only compares each value with its own label. Real checkers read the whole program, follow values from one function to the next, and also use hints on return values. One thing in Python does read the hints here: <code>@dataclass</code> takes the field names from them, but it doesn't check any value.",
    pre: `from dataclasses import dataclass
from typing import Any
def play(values):
    kinds = {k: f.type for k, f in Order.__dataclass_fields__.items()}
    warn = [k for k, v in zip(kinds, values) if kinds[k] is not Any and type(v) is not kinds[k]]
    try:
        out = main()
    except Exception as e:
        out = type(e).__name__
    return {"warn": warn, "out": out}`,
    py: inp => `play([${F.map((_, i) => thing(inp, i).c).join(", ")}])`,
  });
})();
}
// ==== pydeep.pytest ====
// Tests as a card of checks: choose which numbers to check, run them on a till someone has changed, and see which faults slip through.
(() => {
  const NUM = [-1, 0, 3, 9, 10, 20], VER = "ABCDEF".split("");
  // the six versions differ in one place: when it refuses, from how many pens there is a discount, and how much comes off
  const W = {
    A: {}, B: { from: "qty > 10", disc: q => q > 10 }, C: { off: "10", take: () => 10 }, D: { check: null, no: () => false },
    E: { check: "qty <= 0", no: q => q <= 0 }, F: { from: "qty >= 5", disc: q => q >= 5 },
  };
  for (const v of VER) W[v] = Object.assign({ check: "qty < 0", no: q => q < 0, from: "qty >= 10", disc: q => q >= 10, off: "cost // 10", take: c => Math.floor(c / 10) }, W[v]);
  const calc = (v, q) => { const w = W[v]; if (w.no(q)) return "err"; const c = q * 10; return w.disc(q) ? c - w.take(c) : c; };
  const want = q => calc("A", q), passes = (v, q) => calc(v, q) === want(q), clean = (v, L) => L.every(q => passes(v, q));
  const fn = v => ["def total(qty):", ...(W[v].check ? [`    if ${W[v].check}:`, "        raise ValueError(\"below 0\")"] : []), "    cost = qty * 10", `    if ${W[v].from}:`, `        cost -= ${W[v].off}`, "    return cost"];
  const normal = L => L.filter(q => q >= 0);
  const src = ({ ver, tests }) => {
    const n = normal(tests), L = fn(ver);
    if (n.length) L.push("", "@pytest.mark.parametrize(\"qty, expected\", [", `    ${n.map(q => `(${q}, ${want(q)})`).join(", ")}])`, "def test_total(qty, expected):", "    assert total(qty) == expected");
    if (tests.includes(-1)) L.push("", "def test_rejects_negative():", "    with pytest.raises(ValueError):", "        total(-1)");
    return L;
  };
  const T = x => `<code>${x}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const pens = q => q + (q === 1 ? " pen" : " pens"), says = x => x === "err" ? "refuses" : `asks for ${x}`, N = ["no", "one", "two", "three", "four", "five", "six"], some = (n, w) => `${N[n]} ${w}${n === 1 ? "" : "s"}`;
  // what is wrong with each version, told once it is known
  const FAULT = {
    B: ["The discount starts at 11 pens, not at 10.", "The line says <code>qty > 10</code> where the rule needs <code>>=</code>."],
    C: ["It always takes 10 off, not a tenth. For exactly 10 pens that happens to be the same.", "<code>cost -= 10</code> gives the right answer only when a tenth is 10."],
    D: ["It no longer refuses a number below zero.", "The check for <code>qty < 0</code> is gone."],
    E: ["It refuses 0 pens too, but buying nothing should cost nothing.", "<code>qty <= 0</code> refuses an empty cart too."],
    F: ["The discount starts at 5 pens already.", "The line says <code>qty >= 5</code>, so 5 to 9 pens get a discount too."],
  };
  for (const v in FAULT) FAULT[v][1] = FAULT[v][1].replace(/<(?!\/?code>)/g, "&lt;");
  PLAY({
    id: "pydeep.pytest",
    name: { e: "All checks are fine. Is the till?", c: "Which tests catch which bug?" },
    aim: { e: "Choose test numbers that can find a mistake, and know what \"all fine\" means.", c: "Pick test cases that catch bugs, and know what a green run proves." },
    link: { e: "The card is a pytest file. Each number on it is a test case: an input and the result you expect. To compare the till with the card is the assert.", c: "parametrize runs one test for many cases, and assert compares each result. pytest.raises is for an input that must be refused. A green run speaks for these cases only." },
    story: { e: "Pens cost 10 each, a tenth less from 10 pens on. Below 0 is refused. Noor tests a changed till with the numbers on a card.", c: "<code>total(qty)</code> comes in six versions, and most have a bug. The same tests run after every change." },
    task: { e: "Find out which numbers on the card show a fault in the till, and which ones can't.", c: "Find out which test cases show a bug in <code>total</code>, and which ones can't." },
    press: { e: "Press a number of pens to put it on the card or take it off. At the end, press a till to check it.", c: "Press a qty to add or remove a test case. At the end, press a letter to load that version." },
    watch: { e: "Where do the rows \"rule\" and \"till\" differ? And is that number on the card?", c: "Where do the rows <code>want</code> and <code>got</code> differ? And is that <code>qty</code> one of the test cases?" },
    got: { e: "A card finds only what it asks about, so \"all fine\" can still hide a fault. Choose the numbers with care: the one where a rule begins, the one before it, zero, and one that must be refused.", c: "A test sees only the inputs it uses, so a green run can still hide a bug. Choose the inputs with care: both sides of a boundary, zero, and one that must be refused." },
    quiz: { q: { e: "On a bus, children under 6 ride free. From 6 to 17 they pay half, and from 18 on it's the full price. Which four ages are the best test?", c: "<code>fare(age)</code> gives 0 under 6, half price from 6 to 17, and full price from 18 on. You may write four test cases. Which ages are best?" },
      opts: ["3, 10, 30 and 60", "5, 6, 17 and 18", "5, 6, 7 and 8"], a: 1,
      why: { e: "Mistakes like to sit where a rule begins or ends: a child of 6 rides free, or somebody of 17 pays the full price. These four ages stand on both sides of each border. The other lists miss at least one border.", c: "A mix-up of <code>&lt;</code> and <code>&lt;=</code> shows up only right at a boundary. These four cases stand on both sides of each one. The other lists miss at least one boundary." } },
    start: { ver: "B", tests: [3, 9, 10, 20] },
    inputs: [],
    check: n => n.tests.length ? "" : "Leave at least one number on the list. Without any checks you would learn nothing.",
    turn: { inp: { ver: "F", tests: [3, 10, 20] }, e: "Another till, and a card with three numbers. Can this card find the fault?", c: "Version F, and three cases. Can these tests find the bug?" },
    tries: [
      { n: { e: "Only easy numbers", c: "Happy path only" }, inp: { ver: "C", tests: [3] } },
      { n: { e: "Forget to check 10", c: "Without the boundary" }, inp: { ver: "B", tests: [3, 9, 20] } },
      { n: { e: "Very small numbers", c: "0 and -1" }, inp: { ver: "E", tests: [-1, 0] } },
    ],
    random(r) { const L = NUM.filter(() => r() < .5); return { ver: VER[Math.floor(r() * 6)], tests: L.length ? L : [NUM[Math.floor(r() * 6)]] }; },
    hint: { e: "Press a number of pens to put it on the card or take it off. Press a letter to check another till.", c: "Press a <code>qty</code> to add or remove a test case. Press a letter to load another version of <code>total</code>." },
    code: inp => src(inp).join("\n"),
    run({ ver, tests }, add) {
      const code = src({ ver, tests }), at = t => code.indexOf(t) + 1, order = normal(tests).concat(tests.includes(-1) ? [-1] : []), w = W[ver];
      const s = { now: null, got: {}, said: "", show: false, all: null }, report = [];
      const inside = q => [w.check && at(`    if ${w.check}:`), ...(w.no(q) ? [at("        raise ValueError(\"below 0\")")] : [at("    cost = qty * 10"), at(`    if ${w.from}:`), w.disc(q) && at(`        cost -= ${w.off}`), at("    return cost")])].filter(Boolean);
      add(null, s, `Till ${ver} was changed last night. Noor doesn't have to understand the change: the card says what to type in, and what must come out.`, `This is version ${ver}. Each test case is a promise: this ${T("qty")} must give this result. The tests don't look at how ${T("total")} works.`);
      let red = 0, asked = 0;
      for (const [i, q] of order.entries()) {
        const g = calc(ver, q), ok = passes(ver, q), first = !red; let ask = null;
        if (red === 1 && !asked) { asked = 1; ask = { q: { e: "One check went wrong. What does Noor do with the rest of the card?", c: "One case failed. What does pytest do with the others?" }, opts: [{ e: "Goes on to the end", c: "It runs them too" }, { e: "Stops, the till is broken anyway", c: "It stops at the first failure" }], a: 0, why: { e: "Each check stands alone. Knowing exactly which ones fail helps to find the fault.", c: "Every case is a test of its own. The full list of failures points to the bug." } }; }
        s.now = q; s.got[q] = g; if (!ok) red++; report.push([q, ok]);
        const line = q < 0 ? [at("    with pytest.raises(ValueError):"), at("        total(-1)"), ...inside(q)] : [at("    assert total(qty) == expected"), ...inside(q)];
        add(line, s,
          q < 0 ? ok ? "Noor types -1, and the till refuses. Here <b>refusing is the right answer</b>, so the check is fine." : `Noor types -1, and the till ${says(g)}. It should have refused, so this check fails.`
            : ok ? [`${pens(q)[0].toUpperCase() + pens(q).slice(1)}: the till ${says(g)}, just as the card says.${q === 0 ? " Nothing bought, nothing to pay." : ""}`, `The till ${says(g)} for ${q} pens. That matches the card.`][i % 2] : `For ${pens(q)} the card says ${want(q)}, but the till ${says(g)}. ${first ? "Good that somebody looked: customers would have found it." : "That is wrong too."}`,
          q < 0 ? ok ? `${T("total(-1)")} raises ${T("ValueError")}, and ${T("pytest.raises")} expects exactly that. The test passes.` : `${T("total(-1)")} returns ${g} and raises nothing. ${T("pytest.raises")} was waiting for a ${T("ValueError")}, so the test fails.`
            : ok ? `${T(`total(${q})`)} returns ${T(g)}, so the ${T("assert")} holds and this case passes.` : g === "err" ? `${T(`total(${q})`)} raises a ${T("ValueError")}, but the test wanted ${T(want(q))}. An unexpected error fails a test too.` : `${T(`total(${q})`)} returns ${T(g)}, not ${T(want(q))}. The ${T("assert")} is false, so pytest reports this case with both values.`, ask);
      }
      const n = order.length, wrong = NUM.filter(q => !passes(ver, q)), missed = wrong.filter(q => !tests.includes(q));
      s.now = null; s.said = `${n - red} passed${red ? `, ${red} failed` : ""}`;
      add(null, s, red ? `${red === 1 ? "One check" : `${N[red][0].toUpperCase() + N[red].slice(1)} checks`} went wrong, so this till doesn't go into the shop. The card has done its job.` : `Every check on the card is fine. That says something about ${n === 1 ? "this one number" : `these ${N[n]} numbers`}, and nothing about the others.`,
        red ? "One failing test is enough to stop the change before anybody uses it." : `Green means: these ${n === 1 ? "is one case" : `are ${n} cases`} that ${n === 1 ? "works" : "work"}. It can't prove that there is no bug.`.replace("these is one case", "this is one case"),
        red ? null : { q: { e: "Nothing on the card went wrong. What does Noor know now?", c: "All cases pass. What do you know now?" }, opts: [{ e: "The till works", c: "total() has no bugs" }, { e: n === 1 ? "It works for this one number" : "It works for these numbers", c: "These cases work" }, { e: "The change was a small one", c: "The change was harmless" }], a: 1, why: { e: "A card can only find what it asks about.", c: "A test only sees the inputs it uses. So the choice of inputs matters more than how many there are." } });
      s.show = true;
      for (const q of NUM) s.got[q] = calc(ver, q);
      const edge = ver === "B" && !tests.includes(10), late = ver === "F" && tests.includes(3) && tests.includes(10) && !tests.includes(9);
      add(null, s, !wrong.length ? "Now the other numbers too. This till really is right, and there was nothing to find. A good card doesn't complain without a reason." : missed.length === wrong.length ? `Now the other numbers too. <b>There was a fault, and nobody saw it</b>: ${FAULT[ver][0]}` : `Here are all the numbers. ${FAULT[ver][0]} The card caught it.`,
        !wrong.length ? "All six values are right: this version has no bug here. A good test passes on every correct version." : missed.length === wrong.length ? `Here are the values nobody tested. <b>The bug got through</b>: ${FAULT[ver][1]}` : `Here are all six values. ${FAULT[ver][1]} Your tests caught it.`,
        edge ? { q: { e: "This till does have a fault. For which number would you look first?", c: "There is a bug all the same. Which qty would you try first?" }, opts: [{ e: "4, a normal small number", c: "4, a normal small case" }, { e: "1000, a really big one", c: "1000, a really big case" }, { e: "10, where the rule changes", c: "10, where the rule changes" }], a: 2, why: { e: "\"From 10 on\" is easy to mix up with \"more than 10\". Faults like to sit where a rule begins.", c: "&gt; and &gt;= differ at one single value: the boundary. No other input can show this bug." } } : late ? { q: { e: "3 and 10 pens were fine, but this till has a fault. Which number would you check next?", c: "3 and 10 pass, but there is a bug all the same. Which qty would you try next?" }, opts: [{ e: "9, the last one before the rule begins", c: "9, the last one before the boundary" }, { e: "11, right after the rule has begun", c: "11, one past the boundary" }, { e: "1000, a really big one", c: "1000, a really big case" }], a: 0, why: { e: "At 10 the discount is right. But nobody has checked that there's none yet just before it. A rule has two sides, so check both.", c: "10 shows that the discount is there. Only a case just below the boundary shows that it doesn't begin too early." } } : null);
      const faulty = VER.slice(1), hit = faulty.filter(v => !clean(v, tests)).length, left = 5 - hit; s.all = Object.fromEntries(VER.map(v => [v, clean(v, tests)]));
      const o = [...new Set([hit, 5, hit ? 0 : 1, 2])].slice(0, 3).sort((x, y) => x - y);
      add(null, s, left ? `Noor tries the same card on six tills. Five of them have a fault, and this card catches ${hit || "none"} of the five. ${hit ? "The others go wrong" : "They go wrong"} only at numbers that aren't on the card.` : `The same card on six tills: it catches all five faulty ones, and lets the right one pass. ${tests.length < 6 ? "Each of the five numbers finds a fault that the other four miss." : "Only 3 isn't needed: every till gets it right."}`,
        left ? `The same tests against all six versions: ${hit} of the 5 bugs ${hit === 1 ? "is" : "are"} caught. The others show only with a ${T("qty")} that no case uses.` : `The same tests against all six versions: all 5 bugs caught, and the correct one passes. ${tests.length < 6 ? "Each of the five cases finds a bug that the other four miss." : `Only ${T("3")} isn't needed: every version gets it right.`}`,
        { q: { e: `Five of the six tills have a fault. How many does this card (${and(tests.map(String))}) catch?`, c: `Five of the six versions have a bug. How many does this list (${and(tests.map(String))}) catch?` }, opts: o.map(x => x ? String(x) : "None"), a: o.indexOf(hit), why: { e: "Each fault shows up only at certain numbers. A number that isn't on the card catches nothing.", c: "Each bug changes the result only for certain inputs. A test sees it only with one of those." } });
      return { report, all: s.all };
    },
    draw(s, { inp, code }) {
      const v = (e, c) => code ? c : e, on = q => inp.tests.includes(q), word = x => x === "err" ? v("no", "err") : x;
      return [
        { t: "grid", k: "pens", can: v("Press a number of pens", "Press a qty"), cap: v("Pens (marked: on the card). \"no\" means refused", "Cases (marked: in the tests). err: ValueError"), rows: [v("pens", "qty"), v("rule", "want"), v("till", "got")], cells: [
          NUM.map(q => ({ v: q, tap: "n" + q, lbl: v(`${q} pens: ${on(q) ? "take it off the card" : "put it on the card"}`, `qty ${q}: ${on(q) ? "remove this case" : "add this case"}`), cls: s.now === q ? "on" : on(q) ? "seen" : "" })),
          NUM.map(q => ({ v: word(want(q)), cls: on(q) ? "seen" : "" })),
          NUM.map(q => { const g = s.got[q], ok = g === want(q); return { v: g === undefined ? on(q) ? "?" : "" : word(g), cls: g === undefined ? "" : ok ? on(q) ? "ok" : "" : "bad" }; })] },
        { t: "grid", k: "tills", more: !s.all, can: v("Press a till to check it", "Press a version to load it"), cap: v("What this card says about each till", "The same tests on each version"), rows: [v("till", "ver"), v("card", "tests")], cells: [
          VER.map(k => ({ v: k, tap: "v" + k, lbl: v(`Check till ${k}`, `Load version ${k}`), cls: k === inp.ver ? "on" : "" })),
          VER.map(k => ({ v: s.all ? s.all[k] ? "ok" : "bad" : k === inp.ver && s.said ? s.said.includes("failed") ? "bad" : "ok" : "", cls: s.all ? s.all[k] ? "" : "bad" : "" }))] },
        code ? { t: "text", k: "said", more: !!s.all, cap: "pytest says", v: s.said || "running" } : { t: "lines", k: "said", more: !!s.all, prose: true, items: [{ pic: "woman", v: "Noor", sub: s.said ? s.said.replace("passed", "fine").replace("failed", "wrong") : s.now === null ? "is about to start" : "is checking" }] },
      ];
    },
    tap(k, s, inp) { if (k[0] === "v") inp.ver = k.slice(1); else { const q = +k.slice(1); inp.tests = inp.tests.includes(q) ? inp.tests.filter(x => x !== q) : NUM.filter(x => x === q || inp.tests.includes(x)); } return { inp }; },
    goals: [
      { n: { e: "Catch till C with one single number on the card", c: "Make version C fail with just one test case" }, ok: x => x.end && x.inp.ver === "C" && x.inp.tests.length === 1 && !x.result.all.C, by: { inp: { ver: "C", tests: [20] } },
        hint: { e: "Till C gets the discount for 10 pens right. Is it also right for another order with a discount?", c: "Version C passes for 10. Does it also pass for another qty with a discount?" }, how: { e: "It puts only 20 on the card. A tenth of 200 is 20, but this till always takes 10 off. So it asks for 190 and not for 180.", c: "It tests only 20. A tenth of 200 is 20, but version C always subtracts 10, so it returns 190 and not 180." } },
      { n: { e: "Catch all five faulty tills with only five numbers", c: "Catch all 5 bugs with only 5 test cases" }, ok: x => x.end && x.inp.tests.length === 5 && VER.slice(1).every(v => !x.result.all[v]), by: { inp: { ver: "B", tests: [-1, 0, 9, 10, 20] } },
        hint: { e: "There are six numbers to choose from. Which one is right on every till?", c: "There are six inputs to choose from. Which one does every version get right?" }, how: { e: "It leaves out 3. Each of the others finds one till: -1 finds D, 0 finds E, 9 finds F, 10 finds B and 20 finds C.", c: "It leaves out 3. Each of the others catches one version: -1 catches D, 0 catches E, 9 catches F, 10 catches B and 20 catches C." } },
      { n: { e: "Put four numbers or more on the card, and still miss the fault in the till you check", c: "Use at least 4 cases and still get a green run on a version with a bug" }, ok: x => x.end && x.inp.tests.length >= 4 && x.inp.ver !== "A" && x.result.all[x.inp.ver], by: { inp: { ver: "D", tests: [0, 3, 9, 20] } },
        hint: { e: "Pick a till. Which one number would show its fault? That one must not be on the card.", c: "Pick a version. Which qty shows its bug? Leave out that case." }, how: { e: "It checks till D with 0, 3, 9 and 20. This till forgot to refuse numbers below zero, and only -1 could show that. So many checks are not enough.", c: "It tests version D with 0, 3, 9 and 20. Its bug is the missing check for negative numbers, and only -1 would show it." } },
    ],
    think: ["Look for the places where a rule changes. Test the value just before it and the value right on it.", "Always try nothing, one, and something that isn't allowed. Refusing can be the right answer, so test that too.", "When a bug is found, first write a test that fails because of it. Then fix it. That bug can't come back unnoticed.", "One promise per test. Then a red test already tells you what broke."],
    life: ["Pilots go through a checklist before every flight, also when yesterday's flight went well.", "Many programming teams let a server run all tests on every change, before it goes to the users.", "The coding practice in this course checks your solution with test cases too."],
    map: [["The till", "The function <code>total(qty)</code>"], ["One line on the card", "A test case: <code>(qty, expected)</code>"], ["The whole card", "The list in <code>parametrize</code>"], ["Comparing the till with the card", "<code>assert total(qty) == expected</code>"], ["\"It must refuse\"", "<code>pytest.raises(ValueError)</code>"], ["Going through the card again after a change", "Running <code>pytest</code> again"]],
    limit: "Here five faults were prepared in advance, so you can count which ones you catch. In real work nobody tells you how many bugs there are, and a list that catches these five can still miss a sixth.",
    // a very small stand-in for pytest: it collects the cases and catches what goes wrong
    pre: `import contextlib, types
def _param(names, cases):
    def deco(f):
        f.cases = cases
        return f
    return deco
@contextlib.contextmanager
def _raises(kind):
    try:
        yield
    except kind:
        return
    raise AssertionError("did not raise")
pytest = types.SimpleNamespace(mark=types.SimpleNamespace(parametrize=_param), raises=_raises)
def suite():
    out = []
    def one(q, f, *a):
        try:
            f(*a)
            out.append([q, True])
        except Exception:
            out.append([q, False])
    if "test_total" in globals():
        for q, e in test_total.cases:
            one(q, test_total, q, e)
    if "test_rejects_negative" in globals():
        one(-1, test_rejects_negative)
    return out
def play(versions):
    report, every = suite(), {}
    for name, text in versions.items():
        exec(text, globals())
        every[name] = all(ok for _, ok in suite())
    return {"report": report, "all": every}`,
    py: () => `play(${JSON.stringify(Object.fromEntries(VER.map(v => [v, fn(v).join("\n")])))})`,
  });
})();
// ==== pydeep.memory ====
// Dogs on leads: a dog whose lead nobody holds goes home at once. Two dogs that hold each other's lead need somebody who walks round and looks.
(() => {
  const P = { a: "Ana", b: "Ben", c: "Cleo" }, D = { R: "Rex", L: "Luna", M: "Milo" }, NO = { R: "#1", L: "#2", M: "#3" }, AT = { a: [40, 58], b: [40, 124], c: [40, 196], R: [178, 58], L: [302, 124], M: [178, 196] }, PLACE = { a: [36, 34], b: [36, 128], c: [36, 222], R: [180, 60], L: [274, 128], M: [180, 222] }, WHO = { a: "woman", b: "man", c: "person" }, MAX = 10;
  const T = x => `<code>${x}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const START = { ops: ["RL", "LR", "c-", "a-", "b-", "gc"] };
  // the real thing in small: who holds which lead (one each at most), and which dogs are still there
  const begin = () => ({ hold: { a: "R", b: "L", c: "M", R: null, L: null, M: null }, gone: [] });
  const live = s => Object.keys(D).filter(d => !s.gone.includes(d)), count = (s, d) => Object.values(s.hold).filter(x => x === d).length;
  const reach = s => { const r = []; let w = Object.keys(P).map(p => s.hold[p]); while (w.length) { const d = w.shift(); if (d && !r.includes(d)) { r.push(d); w.push(s.hold[d]); } } return r; };
  const lost = s => live(s).filter(d => !reach(s).includes(d));
  // how a program can get at an object: a name, and from there .other as often as needed
  const expr = (s, d) => { let w = Object.keys(P).filter(p => s.hold[p]).map(p => [p, s.hold[p]]); const was = []; while (w.length) { const [x, o] = w.shift(); if (o === d) return x; if (!was.includes(o)) { was.push(o); if (s.hold[o]) w.push([x + ".other", s.hold[o]]); } } return "?"; };
  const line = (s, o) => { if (o === "gc") return "gc.collect()"; const [h, t] = o; if (P[h]) return t === "-" ? `del ${h}` : `${h} = ${expr(s, t)}`; return `${expr(s, h)}.other = ${t === "-" ? "None" : expr(s, t)}`; };
  const drop = (s, L) => { for (const d of L) { s.gone.push(d); s.hold[d] = null; } };
  // left behind for good: no person leads there, and it isn't about to go home by itself (count 0, or held only by a dog that is about to go)
  const leaked = s => { const c = { hold: { ...s.hold }, gone: s.gone.slice() }; for (let d; (d = live(c).find(x => !count(c, x)));) drop(c, [d]); return lost(c); };
  // a change, then everything that falls to zero because of it. tell() is called after each part
  const apply = (s, o, tell = () => {}) => {
    if (o === "gc") { const L = lost(s); tell("walk", L); drop(s, L); if (L.length) tell("swept", L); return; }
    s.hold[o[0]] = o[1] === "-" ? null : o[1]; tell("set");
    for (let d; (d = live(s).find(x => !count(s, x)));) { const fell = s.hold[d]; drop(s, [d]); tell("free", d, fell); }
  };
  const legal = (s, o) => o === "gc" || (reach(s).includes(o[0]) || P[o[0]]) && (o[1] === "-" ? s.hold[o[0]] : reach(s).includes(o[1]) && s.hold[o[0]] !== o[1] && o[0] !== o[1]);
  const HEAD = ["import gc", "class Node:", "    def __init__(self):", "        self.other = None", "a = Node()  # 1", "b = Node()  # 2", "c = Node()  # 3"];
  const rest = ops => { const s = begin(); return ops.map(o => { const l = line(s, o); apply(s, o); return l; }); };
  PLAY({
    id: "pydeep.memory",
    name: { e: "Who holds the dog's lead?", c: "Reference counts, and a cycle" },
    aim: { e: "Find out when Python throws an object away, and when counting isn't enough.", c: "Follow reference counts to zero, and see which objects only the collector can free." },
    link: { e: "A dog is an object in memory, a person is a variable, and a lead is a reference. The number is the reference count. The keeper is the garbage collector.", c: "The reference count says how many names and attributes refer to an object. Objects that refer to each other are a cycle, and only the cyclic collector can free it." },
    story: { e: "One rule in this park: a dog whose lead <b>nobody holds</b> goes home at once. Dogs can hold a lead in their mouth too.", c: "An object lives as long as something refers to it: a name, or an attribute such as <code>other</code>. At a count of zero it is freed." },
    task: { e: "Find out when a dog goes home, and which dogs the rule can't send home.", c: "Find out when an object is freed, and which ones only the collector can free." },
    press: { e: "Press a lead to let go. To take one: press who takes it, then the dog. The keeper looks for lost dogs.", c: "Press an arrow to remove it. To add one: press a name or object, then an object. gc.collect() finds leaks." },
    watch: { e: "The number on each dog: when does it change, and what is it when a dog goes home?", c: "The number on each object: when does it change, and what is it when an object is freed?" },
    got: { e: "A dog goes home the moment nobody holds its lead. But dogs that hold each other's leads can stay for good, although no person leads to them. To find those, somebody has to start at the people and follow every lead.", c: "CPython frees an object the moment its last reference goes. Objects in a cycle keep each other's count above zero, so counting can't free them. For those, a collector looks for what the program can't reach any more." },
    quiz: { q: { e: "In a club you may stay if somebody there knows you. Two strangers slip in. They know each other, but nobody else knows them. What does this rule do?", c: "Three objects form a ring: each refers to the next. The list <code>todo</code> still holds one of them. How many of the three does <code>gc.collect()</code> free?" },
      opts: [{ e: "It lets both of them stay", c: "None" }, { e: "It sends both of them away", c: "All three, because they are a cycle" }, { e: "It sends one of them away", c: "The two that the list doesn't hold" }], a: 0,
      why: { e: "The rule only asks if somebody knows you, and each of the two has somebody. To find them, you have to start at the people who run the club and follow who knows whom.", c: "The collector frees only what the program can't reach any more. From <code>todo</code> you get to one object, and from there round the ring to the others. A cycle is garbage only when no way leads into it." } },
    start: START, inputs: [], keep: true,
    check: n => n.no ? "No person or name leads to this one any more, so nobody can use it. Only a walk through everything (gc.collect) can still find it." : n.ops.length > MAX ? "Ten changes are plenty. Take the last one back, or open Change it and start over." : "",
    turn: { inp: { ops: ["RL", "LM", "MR", "b-", "c-", "a-", "gc"] }, e: "This time each of the three dogs holds the next one's lead. What happens when the people let go?", c: "This time all three objects form a ring. What happens when the names go, one after the other?" },
    tries: [
      { n: { e: "Ana still holds on", c: "A cycle that a name still holds" }, inp: { ops: ["RL", "LR", "b-", "gc"] } },
      { n: { e: "A row of two dogs", c: "A chain, no cycle" }, inp: { ops: ["RL", "b-", "a-"] } },
      { n: { e: "Luna lets go in time", c: "Break the cycle first" }, inp: { ops: ["RL", "LR", "L-", "b-", "a-"] } },
    ],
    random(r) { const s = begin(), ops = [], n = 3 + Math.floor(r() * 5), H = "abcRLM", G = "RLM-"; for (let i = 0; i < 60 && ops.length < n; i++) { const o = r() < .12 ? "gc" : H[Math.floor(r() * 6)] + G[Math.floor(r() * 4)]; if (legal(s, o)) { ops.push(o); apply(s, o); } } return { ops }; },
    hint: { e: "Press a lead to let go of it. To take a lead: press the person or dog who takes it, then the dog on the other end.", c: "Press an arrow to remove that reference. To add one: press a name or an object, then the object it should refer to." },
    code: ({ ops }) => HEAD.concat(rest(ops)).join("\n"),
    run({ ops }, add) {
      const s = Object.assign(begin(), { n: 0, now: null, seen: null }), asked = {};
      const turn = last => { if (!last) return ["", ""]; return lost(s).length ? [" Only somebody who starts at the people and follows every lead can find them.", ""] : ["", ""]; };
      const say = (l, e, c, q, last) => { const t = turn(last); add(l, s, e + t[0], c + t[1], q); };
      say([5, 6, 7], "Three people, three dogs, and every lead is held by one hand. The number on a dog says how many hold its lead: 1. So all the dogs may stay.", `Three objects, and one name refers to each. Every reference count is 1. (${T("sys.getrefcount")} usually shows one more, for its own argument.)`, null, !ops.length);
      ops.forEach((o, k) => {
        const l = HEAD.length + 1 + k, src = line(s, o), before = JSON.parse(JSON.stringify(s)), h = o[0], t = o[1] === "-" ? null : o[1], old = o === "gc" ? null : s.hold[h], after = JSON.parse(JSON.stringify(s)), log = []; s.n = k + 1; apply(after, o, (...x) => log.push(x[0]));
        const who = P[h] || D[h], person = !!P[h], gone = after.gone.filter(d => !before.gone.includes(d)), stuck = lost(after).filter(d => !lost(before).includes(d)); let m = 0;
        // one question of each kind, at the moment it matters
        const quiz = () => {
          const Q = (key, q) => asked[key] ? null : (asked[key] = 1, q);
          if (o === "gc") { const L = lost(before); return L.length ? Q("gc", { q: { e: "The keeper starts at the people and follows every lead. Who will be taken home?", c: "The collector starts at the names and follows every reference. What does it free?" }, opts: [{ e: "Nobody, all the leads are held", c: "Nothing, no count is zero" }, ...(L.length < live(before).length ? [live(before), L] : [L, L.slice(0, 1)]).map(G => ({ e: (G.length === 1 ? "Only " : "") + and(G.map(d => D[d])), c: (G.length === 1 ? "Only " : "") + and(G.map(d => NO[d])) }))], a: L.length < live(before).length ? 2 : 1, why: { e: "A dog led by another dog is fine, as long as the row starts at a person. Only a dog the walk never gets to goes home.", c: "It doesn't matter how high a count is. Only what can be reached from the program counts." } }) : null; }
          if (stuck.length) return Q("stuck", { q: { e: `${who} is about to let go of ${D[old]}'s lead. No other person leads to ${and(stuck.map(d => D[d]))}. Does the rule take them home?`, c: `Next: ${T(src)}. After that no name leads to ${and(stuck.map(d => NO[d]))}. Are they freed?` }, opts: [{ e: "Yes, at once", c: "Yes, at once" }, { e: "No, each lead is still held", c: "No, their counts aren't zero" }, { e: "Only one of them", c: "Only one of them" }], a: 1, why: { e: "The rule only asks \"does anybody hold this lead?\". Here a dog does.", c: "Reference counting looks at one number per object. In a cycle the objects keep each other's number up." } });
          if (old && gone.includes(old)) return Q("zero", { q: { e: `${t ? `${who} is going to take ${D[t]}'s lead, and drops ${D[old]}'s.` : `${who} is about to let go of ${D[old]}'s lead.`} What happens to ${D[old]}?`, c: `Next: ${T(src)}. What happens to ${T(NO[old])}?` }, opts: [{ e: "Stays until somebody walks round", c: "It stays until the collector runs" }, { e: "Goes home at once", c: "It is freed at once" }, { e: "Stays in the park for good", c: "It stays until the program ends" }], a: 1, why: { e: "That was the only one who held it. The rule doesn't wait.", c: "That was its last reference. At zero, CPython frees the object immediately, without a collector." } });
          if (old && !t) return Q("still", { q: { e: `${who} is about to let go of ${D[old]}'s lead. Is ${D[old]} taken home?`, c: `Next: ${T(src)}. Does that delete ${T(NO[old])}?` }, opts: [{ e: `Yes, ${D[old]} was ${who}'s dog`, c: person ? "Yes, del deletes the object" : "Yes, None deletes it" }, { e: "No, the lead is still held", c: `No, its count only drops to ${count(after, old)}` }], a: 1, why: { e: "Whose dog it was doesn't matter. The rule only asks if anybody still holds the lead.", c: person ? "del removes a name, not an object. The object goes only when its last reference goes." : "This removes one reference. The object goes only when its last one goes." } });
          if (t && count(after, t) > 1) return Q("two", { q: { e: `${who} is going to take ${D[t]}'s lead as well. How many are holding it then?`, c: `Next: ${T(src)}. What is the reference count of ${T(NO[t])} after that?` }, opts: [{ e: "One", c: "1" }, { e: "Two", c: "2" }, { e: "Three", c: "3" }], a: count(after, t) - 1, why: { e: "People and dogs both count. The rule doesn't care who is holding.", c: "Names and attributes both count. The object isn't copied, it just gets one more reference." } });
          return null;
        };
        const ask = quiz(); s.now = o; s.seen = null;
        apply(s, o, (kind, x, fell) => {
          const last = k === ops.length - 1 && ++m === log.length, q = kind === "set" || kind === "walk" ? ask : null, all = (L, f) => and(L.map(f));
          if (kind === "walk") { s.seen = reach(s); const ok = s.seen.length; say(l, x.length ? `Now the park keeper comes, starts at the people and follows every lead. ${ok ? `The walk gets to ${all(s.seen, d => D[d])}, but never to` : "But no person holds a lead any more, so the walk never gets to"} ${all(x, d => D[d])}.` : live(s).length ? "The keeper starts at the people, follows every lead, and gets to every dog. So nobody has to go home." : "The keeper walks round an empty park.", x.length ? `The collector finds what the program can still reach: ${ok ? all(s.seen, d => T(NO[d])) : "nothing"}. It never gets to ${all(x, d => T(NO[d]))}.` : live(s).length ? `Every object that is left can be reached from a name, so ${T("gc.collect()")} frees nothing.` : `None of the three objects is left, so ${T("gc.collect()")} has nothing to free here.`, q, last); return; }
          if (kind === "swept") { s.seen = null; say(null, `The keeper never got to ${all(x, d => D[d])} from any person, so ${x.length > 1 ? "they go" : "this dog goes"} home. That a dog was holding the lead doesn't help.`, `${all(x, d => T(NO[d]))} couldn't be reached from any name, so the collector frees ${x.length > 1 ? "them together" : "it"}, although no count was zero.`, null, last); return; }
          if (kind === "free") { say(null, `Nobody holds ${D[x]}'s lead any more, so ${D[x]} goes home at once.${fell ? ` That drops ${D[fell]}'s lead too${count(s, fell) ? ", but it is held elsewhere" : ""}.` : ""}`, `The count of ${T(NO[x])} fell to 0, so it is freed at once.${fell ? ` Its ${T("other")} goes with it, so ${T(NO[fell])} loses one reference${count(s, fell) ? "" : " as well"}.` : ""}`, null, last); return; }
          const c1 = old ? count(s, old) : 0, L = stuck.length && !gone.length ? stuck : [];
          const E = L.length ? `<b>Nobody can get to ${and(L.map(d => D[d]))} now</b>. But each lead is still in some dog's mouth, so the rule sees nothing wrong.` : t ? old ? `${who} now holds ${D[t]}'s lead instead of ${D[old]}'s. ${c1 ? `${D[old]}'s lead is still held by somebody.` : `So the last hand on ${D[old]}'s lead is gone.`}` : `${who} takes ${D[t]}'s lead${person ? "" : " into the mouth"}. For the rule, a ${person ? "hand" : "mouth"} counts as much as a ${person ? "mouth" : "hand"}.` : `${who} lets go. ${c1 ? `But ${D[old]}'s lead is still held ${["", "once", "twice"][c1] || c1 + " times"}, so ${D[old]} stays.` : `That was the last one who held ${D[old]}'s lead.`}`;
          const C = L.length ? `${T(src)}: <b>no name leads to ${and(L.map(d => T(NO[d])))} any more</b>. But nothing dropped to 0, so reference counting frees nothing. They leak, until the collector looks.` : t ? old ? `${T(src)} moves the reference from ${T(NO[old])} (now ${c1}) to ${T(NO[t])} (now ${count(s, t)}).` : `${T(src)} makes one more reference to ${T(NO[t])}. ${person ? "Nothing is copied." : "An attribute counts just like a name."}` : `${person ? `${T(src)} removes the name, not the object.` : `${T(src)} removes one reference.`} ${T(NO[old])} has ${c1 ? `${c1} left, so it stays` : "none left"}.`;
          say(l, E, C, q, last);
        });
      });
      return { alive: live(s).map(d => NO[d]), counts: live(s).map(d => count(s, d)) };
    },
    draw(s, { inp, code, end }) {
      const v = (e, c) => code ? c : e, R = reach(s), sel = inp.sel && inp.sel[0] === s.n ? inp.sel[1] : null, L = leaked(s), none = !live(s).length, key = x => s.n + ":" + x, name = x => code ? P[x] ? x : NO[x] : P[x] || D[x], o = s.now || "";
      const nodes = Object.entries(code ? AT : PLACE).map(([k, [x, y]]) => {
        if (P[k]) return { k, x, y, r: 21, pic: code ? undefined : WHO[k], v: name(k), tap: none ? undefined : key(k), lbl: v(`${P[k]}: press, then a dog, to take its lead`, `${k}: press, then an object, to make ${k} refer to it`), cls: k === sel || o[0] === k ? "on" : s.hold[k] ? "" : "dim", sub: s.hold[k] ? undefined : v("free hands", "deleted") };
        const g = s.gone.includes(k), n = count(s, k), cut = L.includes(k);
        return { k, x, y, box: true, bw: 74, pic: code ? undefined : "dog", lab: { R: "top", L: "right" }[k], v: g ? name(k) : `${name(k)}: ${n}`, tap: g ? undefined : key(k), lbl: v(`${D[k]}, held by ${n}`, `${NO[k]}, reference count ${n}`), sub: g ? v("gone home", "freed") : cut ? v("lost", "leaked") : undefined, cls: k === sel ? "on" : g ? "dim" : cut ? "bad" : s.seen && s.seen.includes(k) ? "seen" : !n ? "wait" : "" };
      });
      const edges = Object.entries(s.hold).filter(([h, t]) => t).map(([h, t]) => ({ k: h + t, a: h, b: t, dir: true, bend: D[h] ? 24 : undefined, tap: P[h] || R.includes(h) ? key(h + "-") : undefined, lbl: v(`${name(h)} holds ${name(t)}'s lead: press to let go`, `${h in P ? h : NO[h] + ".other"} refers to ${NO[t]}: press to remove`), cls: o === h + t ? "on" : s.seen && (P[h] || R.includes(h)) ? "on" : "" }));
      const mine = !end && inp.mine === s.n, b = [{ k: "gc", pic: code ? undefined : "worker", v: v("Keeper walks round", "gc.collect()"), tap: key("gc") }];
      if (inp.ops.length && end) b.push({ k: "u", v: v("Take it back", "Remove last line"), tap: "undo" });
      return [
        { t: "graph", k: "park", h: code ? 238 : 284, mw: 480, can: v("Press a lead, a person or a dog", "Press an arrow, a name or an object"), cap: sel ? v(`${name(sel)} takes a lead. Now press the dog.`, `${P[sel] ? sel : NO[sel] + ".other"} = ... Now press an object.`) : mine ? "Press Next to see your change" : v("Arrow: holds the lead. Number: how many hold it", "Arrow: refers to. Number: the reference count"), alt: v("People and dogs, and who holds which lead", "Names and objects, and what refers to what"), nodes, edges },
        { t: "cells", k: "do", more: !end, items: b },
        { t: "text", k: "left", more: true, v: L.length ? v("Lost: no person leads there", "Leaked: no name leads there") : v(`Dogs in the park: ${live(s).length}`, `Objects in memory: ${live(s).length}`) },
      ];
    },
    tap(k, s, inp) {
      const sel = inp.sel; delete inp.sel; delete inp.no;
      if (k === "undo") { inp.ops.pop(); delete inp.mine; return { inp }; }
      const i = k.indexOf(":"), n = +k.slice(0, i), x = k.slice(i + 1), S = begin(); inp.ops.slice(0, n).forEach(o => apply(S, o));
      const put = o => { inp.ops = inp.ops.slice(0, n).concat(o); inp.mine = n; return { inp }; };
      if (x === "gc" || x[1] === "-") return put(x);
      if (D[x] && !reach(S).includes(x)) { inp.no = true; return { inp }; }
      const h = sel && sel[0] === n ? sel[1] : null;
      if (h && D[x] && h !== x) return S.hold[h] === x ? { inp } : put(h + x);
      if (h !== x) inp.sel = [n, x];
      return { inp };
    },
    goals: [
      { n: { e: "Make all three dogs stay in the park although no person holds a lead", c: "Leak all three objects: no name leads to them, but their counts aren't 0" }, ok: x => x.end && lost(x.s).length === 3, by: { inp: { ops: ["RL", "LM", "MR", "a-", "b-", "c-"] } },
        hint: { e: "Begin at the first step. Which dog should hold whose lead, before the people let go?", c: "Begin at the first step. Which references keep three counts above zero without any name?" }, how: { e: "It makes a ring: Rex holds Luna, Luna holds Milo, Milo holds Rex. When the people let go, each lead is still held by a dog, so the rule sends none home.", c: "It makes a ring of #1, #2 and #3, and then deletes a, b and c. Every count stays at 1, although the program can't reach them any more." } },
      { n: { e: "Empty the whole park without the keeper, with one last let-go that sends three dogs home", c: "Free all three objects with one single line, without gc.collect()" }, ok: x => x.end && !x.inp.ops.includes("gc") && !live(x.s).length && x.steps.slice(-3).every(s => s.s.n === x.inp.ops.length && s.s.gone.length), by: { inp: { ops: ["RL", "LM", "b-", "c-", "a-"] } },
        hint: { e: "When a dog goes home, it drops the lead in its mouth. How can one let-go set off all the others?", c: "A freed object drops its own reference. How can one line set off all the others?" }, how: { e: "It builds a row: Ana holds Rex, Rex holds Luna, Luna holds Milo. Ben and Cleo let go first. When Ana lets go too, each dog that goes home drops the next lead.", c: "It builds a chain from a: #1, #2, #3. After del b and del c, the last line frees #1. That drops #2 to zero, and then #3." } },
      { n: { e: "Let the keeper walk round and take home two dogs, but not the third", c: "Make gc.collect() free exactly two objects and keep one" }, ok: x => x.end && x.inp.ops[x.inp.ops.length - 1] === "gc" && live(x.s).length === 1 && x.steps[x.steps.length - 2].s.gone.length === 0, by: { inp: { ops: ["RL", "LR", "a-", "b-", "gc"] } },
        hint: { e: "The keeper takes home only dogs that no person leads to. Which dog keeps its person?", c: "The collector frees only what no name leads to. Which object keeps its name?" }, how: { e: "It lets Rex and Luna hold each other, and their people let go. Cleo still holds Milo. So the keeper gets to Milo, but never to the other two.", c: "It makes a cycle of #1 and #2 and deletes their names. c still refers to #3, so the collector reaches that one and frees the other two." } },
    ],
    think: ["Ask <b>who still refers to it</b>, not \"did I delete it?\". <code>del</code> removes a name, never an object.", "When memory keeps growing, look first for things you still hold by accident: a cache without a limit, a global list, a listener that was never removed.", "A parent and a child that refer to each other are a cycle. One of the two links can be a weak reference, which doesn't count."],
    life: ["The collector runs by itself from time to time in CPython. You rarely call <code>gc.collect()</code> yourself.", "On Linux, a file that is deleted while a program has it open keeps its space until the last program closes it.", "Swift, used for iPhone apps, counts references too, and has no collector for cycles. Its programmers break cycles with weak references."],
    map: [["A dog", "An object"], ["A person", "A name (variable)"], ["Holding a lead", "A reference"], ["The number next to a dog: how many hold its lead", "The reference count"], ["Nobody holds it: goes home at once", "Count 0: freed immediately"], ["Two dogs with each other's lead", "A reference cycle"], ["The keeper who walks round from the people", "The cyclic garbage collector"]],
    limit: "The real collector doesn't start at the names. It looks for groups whose counts come only from inside the group, and that finds the same objects. It also checks young objects more often than old ones. And real objects can refer to many others at once, not just one.",
    // the shown program is run for real: weak references tell which objects are left, and getrefcount how often each is referred to
    pre: `import gc as _gc, sys, weakref
_gc.disable()
def go(src):
    lines, g = src.split("\\n"), {}
    exec(compile("\\n".join(lines[:7]), "<shown>", "exec"), g)
    refs = {"#1": weakref.ref(g["a"]), "#2": weakref.ref(g["b"]), "#3": weakref.ref(g["c"])}
    exec(compile("\\n" * 7 + "\\n".join(lines[7:]), "<shown>", "exec"), g)
    alive = [k for k in refs if refs[k]() is not None]
    out = {"alive": alive, "counts": [sys.getrefcount(refs[k]()) - 1 for k in alive]}
    g.clear()
    _gc.collect()
    return out`,
    py: ({ ops }) => `go(${JSON.stringify(HEAD.concat(rest(ops)).join("\n"))})`,
  });
})();
// ==== pydeep.bytecode ====
// A pile of number cards: a sum becomes a list of tiny orders, and a helper who never sees the sum carries them out with one pile.
(() => {
  const T = x => `<code>${x}</code>`, SIGN = { "+": "+", "-": "−", "*": "×" }, CALC = { "+": (x, y) => x + y, "-": (x, y) => x - y, "*": (x, y) => x * y }, WORD = { "+": "add", "-": "take away", "*": "multiply" };
  const toks = t => String(t).replace(/×/g, "*").replace(/−/g, "-").match(/\d+|[a-z]+|\S/gi) || [], tidy = L => L.join(" ").replace(/\( /g, "(").replace(/ \)/g, ")");
  // the tree of a sum: × before + and −, from left to right, brackets first. A string says what is wrong
  const parse = t => {
    const L = toks(t); let i = 0;
    if (!L.length) return "Write a sum first, such as a + 2 * b."; if (L.some(x => /^0\d/.test(x))) return "Write numbers without a 0 in front."; const bad = L.find(x => !/^(\d+|[abc]|[-+*()])$/.test(x)); if (bad) return `"${bad}" doesn't work here. Use a, b, c, whole numbers, + - * and brackets.`;
    const atom = () => { const x = L[i++]; if (x === "(") { const n = sum(); if (L[i++] !== ")") throw "A closing bracket is missing, or a sign between two numbers."; return n; } if (x === undefined) throw "Something is missing at the end."; if (!/^(\d+|[abc])$/.test(x)) throw `There should be a number or a letter where "${x}" is.`; return /\d/.test(x) ? { v: +x } : { n: x }; };
    const chain = (next, S) => { let n = next(); while (S.includes(L[i])) { const o = L[i++]; n = { o, l: n, r: next() }; } return n; }, prod = () => chain(atom, "*"), sum = () => chain(prod, "+-");
    try { const n = sum(); return i < L.length ? L[i] === ")" ? "There is a closing bracket too many." : `A sign is missing before "${L[i]}".` : n; } catch (e) { return String(e); }
  };
  // two plain numbers next to each other are worked out at once, as CPython does it too
  const fold = n => { if (!n.o) return n; const l = fold(n.l), r = fold(n.r); return l.v !== undefined && r.v !== undefined ? { v: CALC[n.o](l.v, r.v), pre: true } : { o: n.o, l, r }; };
  const emit = (n, L = []) => { if (n.o) { emit(n.l, L); emit(n.r, L); L.push(["BINARY_OP", n.o]); } else L.push(n.n ? ["LOAD_FAST", n.n] : ["LOAD_CONST", n.v, !!n.pre]); return L; };
  const text = (n, up = 0) => { if (!n.o) return n.n || String(n.v); const p = n.o === "*" ? 2 : 1, t = `${text(n.l, p)} ${n.o} ${text(n.r, p + 1)}`; return p < up ? `(${t})` : t; }, nice = t => t.replace(/\*/g, "×").replace(/-/g, "−");
  const firstOp = n => n.o ? firstOp(n.l) || firstOp(n.r) || n : null, ops = n => n.o ? [...ops(n.l), ...ops(n.r), n] : [], leaves = t => toks(t).filter(x => /^(\d+|[abc])$/.test(x)).length;
  const NUM = ["no", "one", "two", "three", "four", "five", "six"], deep = L => { let d = 0, m = 0; for (const [o] of L) { d += o === "BINARY_OP" ? -1 : 1; m = Math.max(m, d); } return m; };
  PLAY({
    id: "pydeep.bytecode",
    name: { e: "One pile of cards works out any sum", c: "Bytecode on a stack machine" },
    aim: { e: "See how Python turns a line into small steps, and runs them with a pile of values.", c: "Read simple bytecode, and follow what it does to the stack." },
    link: { e: "The sum is a line of Python. Nia is the compiler, her list is the bytecode, and Omar is the virtual machine that runs it. The pile of cards is his stack.", c: "CPython compiles source code to bytecode first. Then the virtual machine runs one instruction after the other, and a stack holds the values that wait." },
    story: { e: "Nia turns a sum into tiny orders. Omar only <b>puts a card on the pile</b> or <b>swaps the top two for their result</b>, until it's done.", c: "CPython compiles code to <b>bytecode</b>: small instructions. A virtual machine runs them, and values wait on a <b>stack</b>." },
    task: { e: "Find out how Omar gets the right answer without ever seeing the sum.", c: "Find out what each instruction does to the stack." },
    press: { e: "Press a sign, a number or a letter in the sum to change it. The sum is there at the start and the end.", c: "Press an operator, a name or a number to change it. You see them at the start and the end." },
    watch: { e: "The pile of cards: how high does it get, and which orders make it shrink again?", c: "The stack: how high does it get, and which instructions make it shrink again?" },
    got: { e: "One pile of cards is enough for any sum, if somebody puts the steps in the right order first. In the list, each sign comes after the two things it needs. So Omar can follow it without knowing the sum.", c: "CPython first translates your code into bytecode: small instructions, in the order in which they have to run. So the machine needs no brackets. It pushes values on a stack, and an operator takes the top two." },
    quiz: { q: { e: "Some pocket calculators use a pile too: a sign takes the top two numbers and puts the result back. You enter 8, 2 and 3, then +, then −. What do you get?", c: "A function pushes <code>a</code>, <code>b</code> and <code>c</code>, then runs <code>BINARY_OP +</code>, then <code>BINARY_OP -</code>, and returns the result. Which line is its source?" },
      opts: [{ e: "9, because it's 8 − 2 + 3", c: "return a - b + c" }, { e: "−3, because it's (2 + 3) − 8", c: "return (b + c) - a" }, { e: "3, because it's 8 − (2 + 3)", c: "return a - (b + c)" }], a: 2,
      why: { e: "The plus takes the top two, 2 and 3, and puts 5 back. Then the minus takes 8 and 5. The 8 was put down earlier, so it stands on the left: 8 − 5 is 3.", c: "The <code>+</code> pops the top two, <code>c</code> and <code>b</code>, and pushes their sum. Then the <code>-</code> finds that sum on top and <code>a</code> below. The deeper one is the left value, so it's <code>a - (b + c)</code>." } },
    start: { expr: "a - b * (c + 1)", a: 20, b: 3, c: 4 },
    inputs: [
      { k: "expr", n: { e: "Your own sum", c: "return ..." }, t: "text" },
      { k: "a", n: "a", t: "num", min: -99, max: 99 }, { k: "b", n: "b", t: "num", min: -99, max: 99 }, { k: "c", n: "c", t: "num", min: -99, max: 99 },
    ],
    check(n) {
      const t = parse(n.expr); if (typeof t === "string") return t;
      if ([n.a, n.b, n.c].some(x => !Number.isInteger(x) || Math.abs(x) > 99)) return "Give a, b and c whole numbers from -99 to 99.";
      if (toks(n.expr).some(x => +x > 99)) return "Numbers up to 99 are enough here.";
      return leaves(n.expr) < 2 ? "Write at least two numbers or letters with a sign between them." : leaves(n.expr) > 6 ? "At most 6 numbers and letters, so that the picture stays readable." : deep(emit(fold(t))) > 4 ? "That would need more than 4 cards on the pile at once. Use fewer brackets." : "";
    },
    turn: { inp: { expr: "a - (b + 2) * c", a: 30, b: 3, c: 4 }, e: "Another sum, with the brackets in the middle. In which order does Omar get his orders?", c: "Another expression, with the brackets in the middle. Which instruction runs when?" },
    tries: [
      { n: { e: "Without brackets", c: "No brackets" }, inp: { expr: "a - b * c + 1", a: 20, b: 3, c: 4 } },
      { n: { e: "A long, flat sum", c: "Left to right" }, inp: { expr: "a + b - c + 5 - a", a: 7, b: 2, c: 4 } },
      { n: { e: "Two plain numbers", c: "Constant folding" }, inp: { expr: "a + 2 * 3", a: 5, b: 1, c: 1 } },
    ],
    random(r) { const n = k => Math.floor(r() * k), leaf = () => r() < .7 ? "abc"[n(3)] : String(1 + n(9)), op = () => "+-*"[n(3)], pair = () => `${leaf()} ${op()} ${leaf()}`, P = [() => `${pair()} ${op()} ${leaf()}`, () => `(${pair()}) ${op()} ${leaf()}`, () => `${leaf()} ${op()} (${pair()})`, () => `(${pair()}) ${op()} (${pair()})`, () => `${leaf()} ${op()} ${leaf()} ${op()} (${pair()})`]; return { expr: P[n(5)](), a: 1 + n(20), b: 1 + n(9), c: 1 + n(9) }; },
    hint: { e: "Press a sign in the sum to change it, or a number or letter to swap it. You can also type a sum of your own.", c: "Press an operator, a name or a number in the expression to change it. Or type an expression of your own." },
    code: R`OPS = {"+": add, "-": sub, "*": mul}

def run(code, names):
    stack = []
    for op, arg in code:
        if op == "LOAD_FAST":
            stack.append(names[arg])
        elif op == "LOAD_CONST":
            stack.append(arg)
        elif op == "BINARY_OP":
            right = stack.pop()
            left = stack.pop()
            stack.append(OPS[arg](left, right))
        elif op == "RETURN_VALUE":
            return stack.pop()`,
    run(inp, add) {
      const raw = parse(inp.expr), tree = fold(raw), L = emit(tree).concat([["RETURN_VALUE", null]]), s = { list: null, at: -1, pile: [], hand: null, out: null }, W = nice(tidy(toks(inp.expr))), src = T(tidy(toks(inp.expr)));
      let id = 0, asked = {};
      add(null, s, `Nia looks at the whole sum and decides what has to come first. Omar will never see the sum, only the list.`, `Python doesn't run your line as text. It first reads ${src} and builds a tree from it, so the rules for brackets and ${T("*")} are settled here, once.`);
      const O = ops(tree), f = O[0], opts = O.slice(0, 3).map(n => text(n)).sort(); s.list = L;
      const pre = L.some(x => x[2]); add(null, s, pre ? `The list is ready, and it is <b>shorter than the sum</b>. Where Nia saw two plain numbers side by side, she wrote down the answer at once.` : `The list is ready. The letters and numbers come in the same order as in the sum, but <b>each sign comes after the two things it needs</b>. So no brackets are needed.`, pre ? `This is the bytecode. An operation on two constants never changes, so the compiler <b>worked it out already</b>. Any operator that is left comes after its two values.` : `This is the bytecode. An operator comes <b>after</b> its two values, so no brackets are left. Imported modules keep theirs in ${T("__pycache__")}.`,
        new Set(opts).size > 1 && O.filter(n => !n.l.o && !n.r.o).length === 1 ? { q: { e: "Which part will Omar have to work out first?", c: "Which operation runs first?" }, opts: opts.map(x => ({ e: nice(x), c: x })), a: opts.indexOf(text(f)), why: { e: "It is the only part that needs no other part first. Everything else has to wait for its answer.", c: "An operation can only run when both its values are ready. The tree decides that, not the place on the line." } } : null);
      L.forEach(([op, arg, pre], i) => {
        const P = s.pile, first = i === 0; s.at = i; s.hand = null;
        if (op === "LOAD_FAST" || op === "LOAD_CONST") {
          const v = op === "LOAD_FAST" ? inp[arg] : arg; P.push([v, id++]); const n = P.length;
          add(op === "LOAD_FAST" ? (first ? [4, 5, 6, 7] : [5, 6, 7]) : (first ? [4, 5, 6, 8, 9] : [5, 6, 8, 9]), s,
            pre ? `A card with ${v} goes on top. Nia had only plain numbers there, so that part was <b>worked out while writing the list</b>.` : first ? `Omar puts a card with ${v} on the empty pile${op === "LOAD_FAST" ? `: that is what ${arg} stands for today` : ""}.` : `${op === "LOAD_FAST" ? `The value of ${arg}` : `The number ${v}`} goes on top. ${n > 2 ? `The ${NUM[n - 1]} cards below wait: it isn't their turn yet.` : "It waits there until an order needs it."}`,
            pre ? `The compiler saw only constants here and stored the result, ${T(v)}. This is called constant folding.` : op === "LOAD_FAST" ? `${T("LOAD_FAST " + arg)} pushes the value of the local variable ${T(arg)}. ${first ? "Locals sit in fixed places, so this is quick. A global has to be looked up by its name." : n > 2 ? "What is below stays and waits." : ""}`.trim() : `${T("LOAD_CONST " + v)} pushes a number that is written in the code itself.`);
        } else if (op === "BINARY_OP") {
          const r = P.pop(), l = P.pop(), res = CALC[arg](l[0], r[0]), X = l[0], Y = r[0], br = v => v < 0 ? `(${v})` : v, m = t => t.replace(/-/g, "−"), again = asked.take; asked.take = 1; s.hand = [l[0], arg, r[0]];
          add([5, 6, 8, 10, 11, 12], s, again ? `Again the top two. ${m(String(Y))} was on top, so it goes on the right of the sign, and ${m(String(X))} goes on the left.` : `Omar takes the top two, ${m(String(Y))} and then ${m(String(X))}. The <b>top one goes on the right</b> of the sign, because it was put down last.`, `Two times ${T("pop()")}. ${again ? `${T("right = " + Y)} came off first, then ${T("left = " + X)}.` : `The first one is ${T("right")}: it was pushed last.`} ${P.length ? `The ${P.length === 1 ? "value" : P.length + " values"} below ${P.length === 1 ? "stays" : "stay"}.` : "The stack is empty for a moment."}`,
            arg === "-" && X !== Y && !asked.minus ? (asked.minus = 1, { q: { e: `The next order is "take away". On the pile, ${m(String(Y))} lies on top of ${m(String(X))}. What will Omar work out?`, c: `Next: BINARY_OP -. On the stack, ${Y} is on top of ${X}. What does it calculate?` }, opts: [{ e: m(`${br(Y)} - ${br(X)} = ${Y - X}`), c: `${Y} - ${br(X)} = ${Y - X}` }, { e: m(`${br(X)} - ${br(Y)} = ${X - Y}`), c: `${X} - ${br(Y)} = ${X - Y}` }], a: 1, why: { e: "The card below was put down earlier, so it stands on the left in the sum.", c: "The left value was pushed first, so it lies deeper and comes off second. With + and * you would never notice a mix-up." } })
              : P.length && !asked.two ? (asked.two = 1, { q: { e: `The order is "${WORD[arg]}". There are ${P.length + 2} cards on the pile. Which does Omar take?`, c: `Next: BINARY_OP ${arg}. The stack holds ${P.length + 2} values. Which two are used?` }, opts: [{ e: "The first two that were put down", c: "The two at the bottom" }, { e: "The two on top", c: "The two on top" }, { e: "All of them", c: "All of them" }], a: 1, why: { e: "Nia wrote the list so that the right two are always on top at the right moment.", c: "A stack gives back only what is on top. The compiler puts the instructions in an order where that is always the right pair." } }) : null);
          P.push([res, id++]); s.hand = [l[0], arg, r[0], res]; const [x, y] = [l[0], r[0]], par = v => v < 0 ? `(${v})` : v, E = `${par(x)} ${SIGN[arg]} ${par(y)}`.replace(/-/g, "−"), C = `${x} ${arg} ${par(y)}`;
          const last = i === L.length - 2;
          add([13], s, `${E} is ${String(res).replace("-", "−")}. ${last ? "Only one card is left on the pile: the answer." : "One card goes back, and it can be used like any other."}`, `${T(`${C} = ${res}`)} is pushed. Two values became one, ${last ? "and it is the last one." : "ready for a later instruction."}`);
        } else {
          const v = P.pop()[0]; s.out = v; s.at = i;
          add([5, 6, 8, 10, 14, 15], s, `Omar hands over the last card: <b>${v}</b>. The whole sum is done, though Omar only did tiny steps and never saw it.`, `${T("RETURN_VALUE")} takes the last value off the stack: ${T(v)}. The highest the stack ever got was ${deep(L.slice(0, -1))}.`);
        }
      });
      return { code: L.map(([o, x]) => [o, x]), value: s.out };
    },
    draw(s, { inp, code }) {
      const v = (e, c) => code ? c : e, show = x => code || typeof x === "number" ? String(x) : SIGN[x] || x, num = x => code && x[0] === "LOAD_FAST" ? `${x[1]} (${inp[x[1]]})` : String(x[1]);
      const run = s.at >= 0 && s.out === null;   // Omar at work: he sees the list and the pile, not the sum
      // brackets are drawn together with the number or letter next to them, so that the sum fits on one line
      const parts = []; let open = ""; toks(inp.expr).forEach((x, i) => { if (x === "(") open += x; else if (x === ")") parts[parts.length - 1].v += x; else { parts.push({ v: open + show(x), k: "p" + i, tap: "t" + i, sub: x in inp ? String(inp[x]) : undefined, lbl: `${x}: press to change it` }); open = ""; } });
      return [
        { t: "cells", k: "sum", more: run, can: v("Press any part of the sum to change it", "Press any part to change it"), cap: v("Nia's sum", "return ..."), items: parts },
        s.list ? { t: "cells", k: "code", cap: v("Omar's list of orders", "Bytecode"), items: s.list.map((x, i) => ({ k: "i" + i, v: x[0] === "RETURN_VALUE" ? v("done", "RETURN") : x[0] === "BINARY_OP" ? show(x[1]) : num(x), sub: x[0] === "RETURN_VALUE" ? v("hand over", "VALUE") : x[0] === "BINARY_OP" ? v("top two", x[0]) : v(x[0] === "LOAD_FAST" ? `put ${inp[x[1]]}` : "put", x[0]), cls: i === s.at ? "on" : i < s.at ? "seen" : "" })) }
          : code ? { t: "text", k: "none", cap: "Bytecode", v: "not compiled yet" } : { t: "cells", k: "who", items: [{ k: "n", pic: "woman", v: "Nia", sub: "writes the list", cls: "seen" }, { k: "o", pic: "man", v: "Omar", sub: "waits for it" }] },
        { t: "list", k: "pile", more: !run, kind: "stack", half: true, cap: v("The pile, top card first", "stack, top first"), items: s.pile.map(([x, k]) => ({ v: x, k: "c" + k })), empty: v("no cards", "empty") },
        s.out === null && !s.hand ? null : { t: "vars", k: "hands", more: true, half: true, items: s.out !== null ? [[v("answer", "returned"), s.out, "ok"]] : [[v("in Omar's hands", "left, right"), `${s.hand[0]} ${show(s.hand[1])} ${s.hand[2] < 0 ? `(${s.hand[2]})` : s.hand[2]}${s.hand.length > 3 ? " = " + s.hand[3] : ""}`]] },
      ];
    },
    tap(k, s, inp) { const L = toks(inp.expr), i = +k.slice(1), x = L[i]; L[i] = /\d/.test(x) ? String(+x % 9 + 1) : ({ "+": "-", "-": "*", "*": "+", a: "b", b: "c", c: "a" })[x]; inp.expr = tidy(L); return { inp }; },
    goals: [
      { n: { e: "Use four or more numbers or letters, but never have more than two cards on the pile", c: "Four or more values, and the stack never higher than 2" }, ok: x => x.end && x.result.code.filter(o => o[0][0] === "L").length >= 4 && deep(x.result.code.slice(0, -1)) === 2, by: { inp: { expr: "a - b + c - 1", a: 20, b: 3, c: 4 } },
        hint: { e: "What keeps the pile low: a sign early in the list, or all the signs at the end?", c: "The stack stays low if an operator comes as soon as two values are there." }, how: { e: "It writes a − b + c − 1, without brackets. After each new card there's a sign, so two cards become one before the next card comes.", c: "It uses a - b + c - 1. From left to right, each operator follows its second value at once, so two values become one before the next push." } },
      { n: { e: "Take the first sum. Move only the brackets, so that the answer becomes 69", c: "From a - b * (c + 1), move only the brackets and return 69" }, ok: x => x.end && toks(x.inp.expr).filter(t => !/[()]/.test(t)).join("") === "a-b*c+1" && x.inp.a === 20 && x.inp.b === 3 && x.inp.c === 4 && x.result.value === 69, by: { inp: { expr: "(a - b) * c + 1", a: 20, b: 3, c: 4 } },
        hint: { e: "Without brackets, × comes before − and +. Which part should come first this time?", c: "* binds tighter than - and +. Which operation has to run before it?" }, how: { e: "It puts the brackets around a − b, so that comes first: 20 − 3 is 17. Then 17 × 4 is 68, and 68 + 1 is 69.", c: "It uses (a - b) * c + 1. The subtraction runs first: 17. Then 17 * 4 = 68, and 68 + 1 = 69." } },
      { n: { e: "Write a sum in which Nia works out a part before Omar even starts", c: "Write an expression in which the compiler folds two constants into one" }, ok: x => x.end && x.steps.some(s => s.s.list && s.s.list.some(o => o[2])), by: { inp: { expr: "a * (2 + 5)", a: 3, b: 1, c: 1 } },
        hint: { e: "Nia knows every plain number, but not what a, b and c will stand for.", c: "The compiler knows constants, but not the values of a, b and c." }, how: { e: "It writes 2 + 5 in brackets. Both are plain numbers, so Nia writes down 7 at once. Omar gets one card, and no \"add\" for this part.", c: "It uses a * (2 + 5). Both values are constants, so the compiler stores 7. The bytecode has one LOAD_CONST and no BINARY_OP for the sum." } },
    ],
    think: ["Compile and run are two steps. A syntax error stops you before the first line runs, because it is found while the list is being written.", "Working out a sum with one stack is a well-known interview problem (reverse Polish notation). Values are pushed, an operator pops two.", "Mind the order: the first value you pop belongs on the right of the sign. With minus and divided by, that matters.", "To see the real instructions of a function, call <code>dis.dis(f)</code>. Use it to explain a speed difference, not to guess one."],
    life: ["Java programs are compiled to bytecode for a stack machine too, called the JVM.", "The <code>__pycache__</code> folders next to your Python files hold saved bytecode, so an import needn't compile again.", "WebAssembly, which browsers can run, is described as a stack machine as well."],
    map: [["The sum Nia wants to know", "The source code"], ["Nia, who writes the list", "The compiler"], ["The list of tiny orders", "The bytecode"], ["Omar, who follows it", "The virtual machine"], ["The pile of cards", "The stack"], ["\"Put a card on the pile\"", "<code>LOAD_FAST</code>, <code>LOAD_CONST</code>"], ["\"Take the top two\"", "<code>BINARY_OP</code>"]],
    limit: "This machine knows four instructions, and the real one has far more. Their names and details change with the Python version: 3.13, for example, can load two local variables with one instruction. The real machine is written in C, not in Python.",
    // the list of instructions is made a second time, by Python's own parser
    pre: `import ast
from operator import add, mul, sub
def build(src):
    signs = {ast.Add: "+", ast.Sub: "-", ast.Mult: "*"}
    def go(n):
        if isinstance(n, ast.Name):
            return [["LOAD_FAST", n.id]]
        if isinstance(n, ast.Constant):
            return [["LOAD_CONST", n.value]]
        l, r, s = go(n.left), go(n.right), signs[type(n.op)]
        if len(l) == len(r) == 1 and l[0][0] == r[0][0] == "LOAD_CONST":
            return [["LOAD_CONST", OPS[s](l[0][1], r[0][1])]]
        return l + r + [["BINARY_OP", s]]
    return go(ast.parse(src, mode="eval").body) + [["RETURN_VALUE", None]]
def play(src, names):
    code = build(src)
    value = run(code, names)
    assert value == eval(src, {}, names)
    return {"code": code, "value": value}`,
    py: ({ expr, a, b, c }) => `play(${JSON.stringify(tidy(toks(expr)))}, {"a": ${a}, "b": ${b}, "c": ${c}})`,
  });
})();
