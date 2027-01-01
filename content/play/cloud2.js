// ==== cloud.serverless ====
// Functions that grow with the calls until the database runs out of connections: an agency sends a face painter for every child, but each painter needs one of the few water taps. You choose when the children come and set a limit.
(() => {
  const COLD = 2, KEEP = 3, NONE = 6, TIMES = [0, 2, 4, 6, 8, 10], MANY = 5, MOST = 9, NAMES = ["Ida", "Ben", "Zoe", "Raj", "Lin", "Sam", "Eva", "Kim"];
  const co = t => `<code>${t}</code>`, w = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][n], nth = n => ["", "first", "second", "third", "fourth", "fifth", "sixth"][n], up = t => t[0].toUpperCase() + t.slice(1);
  const opt = (...L) => L.map(([e, c]) => ({ e, c: c === undefined ? e : c })), and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], count = (L, t) => L.filter(x => x === t).length;
  // the platform: who takes which call, and when. The same rules as in the code
  const plan = ({ calls, takes, limit, taps }, cold = COLD) => {
    const max = limit < NONE ? limit : null, kids = [], men = []; let live = [], peak = 0;
    calls.forEach((now, i) => {
      live = live.filter(m => m.free + KEEP > now);
      const warm = live.filter(m => m.free <= now), kid = { i, now, name: i === calls.length - 1 ? "Mo" : NAMES[i], live: live.length, spare: warm.length }; let m; kids.push(kid);
      if (warm.length) { m = warm[0]; kid.kind = "warm"; kid.start = now; }
      else if (live.length === max) { kid.kind = "wait"; kid.start = Math.min(...live.map(x => x.free)); m = live.find(x => x.free === kid.start); }
      else if (live.length === taps) { kid.kind = "error"; return; }
      else { kid.kind = "cold"; kid.start = now + cold; m = { row: [0, 1, 2, 3, 4].find(r => !live.some(x => x.row === r)), from: now, jobs: [] }; men.push(m); }
      live = [...live.filter(x => x !== m), m]; kid.end = kid.start + takes; m.free = kid.end; m.jobs.push(kid); peak = Math.max(peak, live.length);
    });
    return { max, kids, men, peak, lost: kids.filter(k => k.kind === "error"), late: kids.filter(k => k.kind === "wait"), last: Math.max(...kids.map(k => k.end || 0)) };
  };
  const TURN = [" Your turn: press a time or the sign, or open <b>Change it</b> for slower painters or more taps.", " Your turn: press a time or the limit, or open <b>Change it</b> for slower calls or more connections."];
  const start = [0, 4, 6, 6, 6, 6, 6];

  PLAY({
    id: "cloud.serverless",
    name: { e: "A painter for every child. Why is Mo still not a tiger?", c: "More calls, more instances. Does the database keep up?" },
    story: { e: "At your summer party, an agency sends a face painter for every child who wants to be a tiger. The garden has a few water taps.", c: "A function takes calls from a queue. Calls at the same moment need one instance each, and each opens a database connection." },
    task: { e: "Find out when a child goes home without paint. Then make sure that every child becomes a tiger.", c: "Find out when a call fails. Then make sure that every call gets done." },
    press: { e: "Press a time to add a child: after five, it's empty again. Press the sign to limit the painters.", c: "Press a time to add a call: after five, it's empty again. Press the limit to change it." },
    watch: { e: "The water taps. What happens when a painter comes and all of them are taken?", c: "The connections. What happens when an instance starts and all of them are taken?" },
    got: { e: "An agency can send a painter for every child, but that doesn't give the garden more taps. So set a limit: then children wait for a moment, instead of going home without paint.", c: "A function grows with the calls, but the database behind it doesn't. So set a limit for the instances: then calls from a queue wait for their turn, instead of ending in an error." },
    quiz: { q: { e: "Next time two hundred children come to the same garden together, and you've set no limit. What goes wrong first?", c: "Next time 500 calls come at the same time, with the same database and no limit. What goes wrong first?" },
      opts: opt(["Nothing: a painter comes for every child", "Nothing: the platform starts enough instances"], ["The painters find no taps", "The database runs out of connections"], ["The painters need too long to unpack", "The cold starts take too long"]), a: 1,
      why: { e: "The agency grows with the crowd, but the garden doesn't. Always ask what all the painters have to share.", c: "The function grows with the crowd, but the database doesn't. Always ask what all the instances have to share." } },
    start: { calls: start, takes: 2, limit: NONE, taps: 3 },
    inputs: [
      { k: "calls", n: { e: "Children come at minute (0, 2, 4, 6, 8 or 10)", c: "calls (at 0, 2, 4, 6, 8 or 10)" }, t: "list" },
      { k: "limit", n: { e: "Painters at the same time, at most", c: "limit" }, t: "range", min: 2, max: NONE, fmt: (v, C) => v < NONE ? String(v) : C ? "None" : "no limit" },
      { k: "takes", n: { e: "Minutes it takes to paint a face", c: "takes" }, t: "range", min: 1, max: 3 },
      { k: "taps", n: { e: "Water taps in the garden", c: "connections" }, t: "range", min: 2, max: 5 },
    ],
    fix(inp) { const L = [].concat(inp.calls).map(Number).filter(isFinite).map(v => Math.max(0, Math.min(10, 2 * Math.floor(v / 2)))).sort((a, b) => a - b); return { ...inp, calls: L.filter((v, i) => L.indexOf(v) > i - MANY).slice(0, MOST) }; },
    check: ({ calls }) => calls.length ? "" : "At least one has to come. Type a time, for example 0.",
    tries: [
      { n: { e: "At most four painters", c: "limit = 4" }, inp: { calls: start, takes: 2, limit: 4, taps: 3 } },
      { n: { e: "One child every two minutes", c: "One call after the other" }, inp: { calls: [0, 2, 4, 6, 8, 10], takes: 3, limit: NONE, taps: 3 } },
      { n: { e: "A long break", c: "A long break" }, inp: { calls: [0, 10], takes: 2, limit: NONE, taps: 3 } },
    ],
    random(r) { const c = []; for (const t of TIMES) { const x = r(), n = x < .35 ? 0 : x < .7 ? 1 : x < .82 ? 2 : 4; for (let j = 0; j < n && c.length < MOST; j++) c.push(t); } return { calls: c.length > 1 ? c : [0, 6, 6, 6, 6], takes: 1 + Math.floor(r() * 3), limit: r() < .5 ? NONE : 2 + Math.floor(r() * 3), taps: 2 + Math.floor(r() * 3) }; },
    hint: { e: "Unpacking takes two minutes. Painters who have had nothing to do for three minutes go home.", c: "A cold start takes COLD = 2. After KEEP = 3 without a call, an instance is gone." },
    code: `COLD = 2     # time that a new instance needs first
KEEP = 3     # an idle instance is gone after this time

def serve(calls, takes, limit, connections):
    free_at, done = [], []     # free_at: one per instance
    for now in calls:
        free_at = [t for t in free_at if t + KEEP > now]
        warm = [t for t in free_at if t <= now]
        if warm:                       # a warm start
            start = now
            free_at.remove(warm[0])
        elif len(free_at) == limit:    # wait for an instance
            start = min(free_at)
            free_at.remove(start)
        elif len(free_at) == connections:
            done.append("error")       # too many connections
            continue
        else:                          # a cold start
            start = now + COLD
        free_at.append(start + takes)
        done.append(start + takes)
    return done`,
    run(inp, add) {
      const p = plan(inp), { max, kids } = p, n = inp.taps, s = { i: -1, end: false }, one = kids.length === 1, seen = {}; let asked = 0;
      add(null, s, "No child is here yet, so there's no painter either, and you pay nothing. As soon as a child wants to be a tiger, the agency sends a painter.",
        "No call, no instance, and you pay for no computing time. As soon as a call comes, the platform starts an instance of your function.");
      add([5], s, `Every painter puts a table at a water tap and keeps this place until they go home. There are ${w(n)} taps. ${max ? `And you've told the agency: at most ${w(max)} painters at the same time.` : "And you've set no limit: the agency may send as many painters as it likes."}`,
        `Each instance opens a database connection and keeps it until it's gone. The database allows ${co("connections")} = ${n}. ${max ? `And ${co("limit")} is ${max}: no more than ${max} instances at the same time.` : `And ${co("limit")} is ${co("None")}: the platform may start as many instances as it likes.`}`);
      const L = { warm: [6, 7, 8, 9, 10, 11, 20, 21], wait: [6, 7, 8, 9, 12, 13, 14, 20, 21], error: [6, 7, 8, 9, 12, 15, 16, 17], cold: [6, 7, 8, 9, 12, 15, 19, 20, 21] };
      for (const k of kids) {
        const { i, now, name: X, live, spare } = k, g = count(inp.calls, now), j = i - inp.calls.indexOf(now), id = i + 1, solo = g === 1, next = nth(live + 1), what = k.kind !== "cold" ? k.kind : live ? "busy" : i ? "gone" : "new", N = seen[what] || 0, fx = solo ? "" : ` for ${X}`, fid = solo ? "" : ` for call ${id}`; s.i = i;
        // the first one at a time says who comes. Then: what happens, and why
        const E = j ? "" : `Minute ${now}: ${g > 2 ? `${seen.bus ? "another" : "a"} bus brings ${w(g)} children.` : g === 2 ? "two children come together." : i ? `${X} comes.` : `${X} comes and wants to be a tiger.`} `, T = j ? "" : `t = ${now}: ${solo ? `call ${id} comes.` : `${g} calls come at the same time.`} `;
        const full = what === "busy" && live + 1 === n ? [` Now ${n === 2 ? "both" : `all ${w(n)}`} taps are taken.`, ` Now ${n === 2 ? "both" : `all ${n}`} connections are taken.`] : ["", ""];
        let e, c, q = null;
        if (!j && g > 2 && !max && live - spare + g > 1 && g - spare > 1) { const rest = spare ? "the others" : "them"; q = { q: { e: `${up(w(g))} children come at the same time${spare ? `, and ${spare === 1 ? "one painter is" : w(spare) + " painters are"} free` : ""}. What does the agency do?`, c: `${g} calls come at the same time${spare ? `, and ${spare} ${spare === 1 ? "instance is" : "instances are"} idle` : ""}. What does the platform do?` },
          opts: opt([`Send a painter for each of ${rest}`, `Start an instance for each of ${rest}`], [`Send one more, who paints all ${spare ? rest : "of them"}`, `Start one more, which handles all ${spare ? rest : "of them"}`], [`Nothing: ${spare ? rest : "they"} have to wait`]), a: 0,
          why: { e: "Nobody can paint two faces at the same time, and you've set no limit. So everybody who finds no free painter gets a new one.", c: "An instance handles one call at a time, and there's no limit. So every call that finds no idle instance gets a new one." } }; }
        if (what === "warm") {
          e = !solo ? j ? `${X} gets another painter who is free, and doesn't have to wait either.` : `${X} gets ${spare > 1 ? "a" : "the"} painter who is free, and can sit down right away.` : N ? "Again a painter is free, so nobody has to unpack first." : `A painter is still here, with everything unpacked, so ${X} can sit down right away.`;
          c = !solo ? j ? `Another instance is idle, so call ${id} is a warm start, too.` : `Call ${id} gets ${spare > 1 ? "an" : "the"} idle instance: a warm start.` : N ? "Again an instance is idle: another warm start." : `An instance is still there and idle, so ${co("start")} = ${co("now")}: a warm start.`;
        } else if (what === "wait") {
          e = !N ? `${up(w(live))} painters are here, and you've allowed no more. So ${X} waits until one of them is free, at minute ${k.start}.` : (solo ? `Again nobody is free, so ${X} waits until minute ${k.start}` : `${X} waits, too, until minute ${k.start}`) + (N !== 1 ? "." : max < n ? `, although ${n - max > 1 ? w(n - max) + " taps are" : "one tap is"} free.` : ". That's better than going home without paint.");
          c = !N ? `${up(w(live))} instances are there, and that's the limit. So no new one starts, and call ${id} waits in the queue until ${k.start}.` : (solo ? `Again no instance is idle, so it waits in the queue until ${k.start}` : `Call ${id} waits in the queue, too, until ${k.start}`) + (N !== 1 ? "." : max < n ? `, although ${n - max > 1 ? w(n - max) + " connections are" : "one connection is"} free.` : ". That's better than an error.");
          if (!N) q = { q: { e: `You've allowed ${w(live)} painters. ${live === 2 ? "Both" : "All of them"} are busy, and ${X} comes. What happens?`, c: `The limit is ${live} instances. ${live === 2 ? "Both" : "All of them"} are busy, and call ${id} comes. What happens?` }, opts: opt([`${X} waits until a painter is free`, "The call waits in the queue until an instance is free"], [`${X} goes home without paint`, "The call ends in an error"], [`A ${next} painter comes all the same`, `A ${next} instance starts all the same`]), a: 0,
            why: { e: `The limit holds back painters, not children. ${X} stands in line, and the next free painter is for ${X}.`, c: "The limit holds back instances, not calls. The calls come from a queue here, so this one waits there. A call that can't wait, such as a web request, would be refused: error 429." } };
        } else if (what === "error") {
          e = !N ? `The agency sends a ${next} painter${fx} right away. But there's no tap left, and without water nobody can paint. So ${X} goes home without paint.` : N === 1 ? `The same ${solo ? "again" : "for " + X}: the agency has enough painters, but the garden doesn't have enough taps.` : solo ? `Again there's no tap, so ${X} goes home without paint.` : `${X} goes home without paint, too: there's still no tap.`;
          c = !N ? `The platform starts a ${next} instance${fid} right away. But the database has no connection left and refuses, so the call ends in an error.` : N === 1 ? `The same ${solo ? "again" : `for call ${id}`}: the function can start more instances, but the database can't take more connections.` : solo ? "Again there's no connection, so it ends in an error." : `Call ${id} fails, too: there's still no connection.`;
          if (!N) q = { q: { e: `${n === 2 ? "Both" : `All ${w(n)}`} taps are taken, and ${X} comes. What happens?`, c: `${n === 2 ? "Both" : `All ${n}`} connections are taken, and call ${id} comes. What happens?` }, opts: opt([`${X} waits until a tap is free`, "The call waits until a connection is free"], [`A painter comes, finds no tap, and ${X} goes home`, "An instance starts, gets no connection, and the call fails"], ["Two painters share a tap", "Two instances share a connection"]), a: 1,
            why: { e: `The agency doesn't know your garden: it only sees a child without a painter. ${max ? `And your limit allows ${w(max)} painters, so nobody has to wait.` : "And you've set no limit, so nobody has to wait."}`, c: `The platform doesn't know your database: it only sees a call without an instance. ${max ? `And the limit allows ${max} instances, so nothing has to wait.` : "And there's no limit, so nothing has to wait."}` } };
        } else if (what === "new") {
          e = `${solo ? "So" : `For ${X},`} the agency sends a painter, who has to unpack the paints first. That takes two minutes.`;
          c = `There's no instance, so the platform sets up a new one${fid} and loads your code into it. That takes ${co("COLD")} = 2: a cold start.`;
        } else if (what === "gone") {
          const all = p.men.filter(m => m.from < now).length > 1, was = Math.max(...kids.slice(0, i).map(x => x.end || 0));
          e = `${all ? "All the painters have" : "The painter has"} gone home, because nobody came for so long. So a new one comes${fx}, and has to unpack all over again.`;
          c = `After ${co("KEEP")} = 3 without a call, ${all ? "all instances are" : "the instance is"} gone. So a new one starts${fid}, and has to load your code all over again.`;
          q = q || { q: { e: `The last child was done at minute ${was}. Now it's minute ${now}. What does ${X} find?`, c: `The last call was done at ${was}. Now it's ${now}. What does the platform have ready for call ${id}?` }, opts: opt(["Nobody", "Nothing"], ["A painter with everything unpacked", "An instance that is still warm"], ["A painter who has packed up again", "An instance that must load the code again"]), a: 0,
            why: { e: "You don't pay for painters who sit around. So the agency calls them back after a while, and the next child has to wait for the unpacking again.", c: "You don't pay for idle instances. So the platform removes them after a while, and the next call has a cold start again." } };
        } else {
          const all = live === 1 ? "The painter is busy" : live === 2 ? "Both painters are busy" : `All ${w(live)} painters are busy`, allc = live === 1 ? "The only instance is busy" : live === 2 ? "Both instances are busy" : `All ${live} instances are busy`;
          e = all + (N ? `, so a ${next} one comes${fx}, and has to unpack first.` : `, and nobody can paint two faces at the same time. So a ${next} painter comes${fx}, and has to unpack first, too.`) + full[0];
          c = allc + (N ? `, so a ${next} one starts${fid}, with a cold start.` : `, and each handles one call at a time. So a ${next} one starts${fid}, with a cold start, too.`) + full[1];
          if (solo && !N) q = { q: { e: `${X} comes, but ${live === 1 ? "the painter isn't free yet" : "no painter is free yet"}. What happens?`, c: `Call ${id} comes, but ${live === 1 ? "the instance isn't free yet" : "no instance is free yet"}. What happens?` }, opts: opt([`A ${next} painter comes`, `A ${next} instance starts`], [`${X} waits until a painter is free`, "The call waits until an instance is free"], ["One painter paints two children at the same time", "One instance handles two calls at the same time"]), a: 0,
            why: { e: `${max ? "Your limit isn't reached yet" : "You've set no limit"}, so the agency doesn't let anybody wait. It sends one more painter.`, c: `${max ? "The limit isn't reached yet" : "There's no limit"}, so the platform doesn't let the call wait. It starts one more instance.` } };
        }
        if (q && asked > 2) q = null; if (q) asked++; seen[what] = N + 1; if (g > 2) seen.bus = true;
        add(L[k.kind], s, E + e, T + c, q);
      }
      s.end = true;
      const lost = and(p.lost.map(k => k.name)), m = p.lost.length, l = p.late.length, most = Math.max(0, ...p.late.map(k => k.start - k.now)), alone = new Set(inp.calls).size === inp.calls.length, slow = plan({ ...inp, takes: 2 * inp.takes });
      // asked only when nothing else would have helped: with faster painters at least one of them must still go home
      const only = m && [0, 1].every(cold => plan(inp, cold).lost.some(k => p.lost.some(x => x.i === k.i)));
      const q = only ? { q: { e: `What would have turned ${lost} into ${m > 1 ? "tigers" : "a tiger"}?`, c: `What would have saved ${m > 1 ? "these calls" : "this call"}?` }, opts: opt(["Painters who unpack faster", "A faster cold start"], [`At most ${w(n)} painters, so that children wait`, `limit = ${n}, so that calls wait`], ["Even more painters", "Even more instances"]), a: 1,
          why: { e: "Then no painter comes who can't find a tap. The children stand in line for a few minutes, and everybody gets a turn.", c: "Then no instance starts that can't get a connection. The calls stay in the queue for a while, and all of them get done." } }
        : !m && alone && !max && slow.peak > p.peak ? { q: { e: "The same children, but each face takes twice as long. How many painters will be here at the same time?", c: "The same calls, but each one takes twice as long. How many instances will there be at the same time?" }, opts: opt(["More than now"], ["As many as now"], ["Fewer than now"]), a: 0,
          why: { e: "A painter who needs longer isn't free yet when the next child comes. So one more has to come.", c: "An instance that needs longer isn't free yet when the next call comes. Little's law puts it into one line: calls per second × seconds per call." } } : null;
      add([22], s, (m ? max ? `You've set a limit, but it's higher than the number of taps. So painters still came who found no tap, and ${lost} went home without paint.` : `${lost} went home without paint, although a painter came for ${m > 1 ? "each of them" : "that child"}. What was missing was a tap.`
        : one ? "Mo is a tiger now. Soon the painter goes home, and again you pay nothing." : l ? `All the children are tigers now. ${l > 2 ? `${up(w(l))} of them had to wait${most > 1 ? `, one even for ${most < 10 ? w(most) : most} minutes` : " for one minute"}` : `${and(p.late.map(k => k.name))} had to wait`}, ${max < n ? `although ${n - max > 1 ? w(n - max) + " taps were" : "one tap was"} never used: your limit is lower than the number of taps.` : "but your limit made sure that every painter had a tap."}`
          : p.men.length === 1 ? "All the children are tigers now, and one painter was enough: nobody came while the painter was busy." : p.peak === 1 ? "All the children are tigers now. A painter came only when one was needed, but each new one had to unpack first." : alone ? `All the children are tigers now. They came one by one, and still ${w(p.peak)} painters worked side by side: they weren't done when the next child came.` : `All the children are tigers now. There were never more than ${w(p.peak)} painters at the same time, so each of them had a tap.`) + TURN[0],
      (m ? max ? `There is a limit, but it's higher than ${co("connections")}. So instances still started that got no connection, and ${m === 1 ? "one call" : w(m) + " calls"} failed.` : `${m === 1 ? "One call" : up(w(m)) + " calls"} failed, although the platform started an instance for ${m > 1 ? "each of them" : "it"}. What was missing was a database connection.`
        : one ? "The call is done. Soon the instance is gone, and again you pay for no computing time." : l ? `Every call got done. ${up(w(l))} had to wait in the queue${l > 2 ? most > 1 ? `, one of them for ${most}` : ", each for 1" : ""}, ${max < n ? `although ${n - max > 1 ? w(n - max) + " connections were" : "one connection was"} never used: ${co("limit")} is lower than ${co("connections")}.` : "but the limit made sure that every instance got a connection."}`
          : p.men.length === 1 ? "Every call got done, and one instance was enough: no call came while it was busy." : p.peak === 1 ? "Every call got done. An instance started only when one was needed, but each new one had a cold start." : alone ? `Every call got done. They came one by one, and still ${w(p.peak)} instances ran side by side: they weren't done when the next call came.` : `Every call got done. There were never more than ${w(p.peak)} instances at the same time, so each of them had a connection.`) + TURN[1], q);
      return kids.map(k => k.end || "error");
    },
    tap(k, s, inp) {
      if (k === "limit") inp.limit = inp.limit > 2 ? inp.limit - 1 : NONE;
      else { const t = +k.slice(1), rest = inp.calls.filter(x => x !== t); inp.calls = count(inp.calls, t) < MANY && inp.calls.length < MOST ? [...inp.calls, t].sort((a, b) => a - b) : rest.length ? rest : [t]; }
      return { inp };
    },
    draw(s, { inp, code: C }) {
      // GO: the room that "gone" or the house needs beside a row
      const p = plan(inp), sh = [], x0 = 60, GO = C ? 32 : 19, U = Math.min(286 / 14, (286 - GO) / (p.last + KEEP)), X = t => x0 + t * U, now = s.end || s.i < 0 ? null : p.kids[s.i].now, top = 76, R = 27, low = top + inp.taps * R;
      const txt = (k, x, y, v) => sh.push({ s: "text", k, x, y, v }), box = (k, a, b, y, z, more) => sh.push({ s: "poly", k, pts: [[a, y], [b, y], [b, z], [a, z]], ...more }), pic = (k, x, y, r, pic, more) => sh.push({ s: "pic", k, x, y, r, pic, ...more });
      // the limit, and the times to press with the children who come then
      pic("limit", 28, 21, 26, "sign", { tap: "limit", lbl: `${C ? "Limit" : "Painters at the same time"}: ${p.max || "no limit"}. Press to change it` }); txt("limt", 28, 49, p.max ? `at most ${p.max}` : "no limit");
      const slot = 2 * U, gap = Math.min(17.6, slot / 2 - .8), rad = Math.min(7.8, gap / 2 - .3), sad = { fill: "var(--badbg)", line: "var(--bad)" }, fine = { fill: "var(--acline)", line: "var(--ac)" };
      for (const t of TIMES) { const n = count(inp.calls, t); box("m" + t, X(t) + 1, X(t + 2) - 1, 2, 56, { fill: "var(--card)", tap: "m" + t, lbl: `${C ? "Time" : "Minute"} ${t}: ${n} ${C ? n === 1 ? "call" : "calls" : n === 1 ? "child" : "children"}. Press for ${n < MANY && inp.calls.length < MOST ? "one more" : "none"}` }); }
      const step = slot < 30 ? 4 : 2, last = step * Math.floor((342 - x0) / U / step); for (let t = 0; t <= last; t += 2) if (t === now) txt("a" + t, X(t), 66, `now ${t}`); else if (t % step === 0 && (now === null || Math.abs(X(t) - X(now)) > 35)) txt("a" + t, X(t), 66, t === last ? C ? "t" : "min" : String(t));
      const face = (k, x, y, r, kid, look) => { sh.push({ s: "circle", k: "c" + k, x, y, r, ...look }); if (r > (C ? 6 : 6.5)) txt("i" + k, x, y + .5, C ? String(kid.i + 1) : kid.name[0]); };
      for (const kid of p.kids) { const j = kid.i - inp.calls.indexOf(kid.now), n = count(inp.calls, kid.now), r = Math.floor(j / 2), row = Math.min(2, n - r * 2), rows = Math.ceil(n / 2), met = kid.i <= s.i;
        face(kid.i, X(kid.now) + slot / 2 + (j % 2 - (row - 1) / 2) * gap, 29 + (r - (rows - 1) / 2) * 17, rad, kid, !met ? {} : kid.kind === "error" ? sad : { ...fine, cls: kid.i === s.i && !s.end ? "on" : "" }); }
      if (now !== null) sh.push({ s: "line", k: "now", a: [X(now), 73], b: [X(now), low], line: "var(--ac)" });
      // one row for each tap: whoever stands there, keeps it until they go home
      const jobs = m => m.jobs.filter(k => k.i <= s.i);
      for (let r = 0; r < inp.taps; r++) { const y = top + r * R + R / 2, here = now === null ? null : p.men.find(m => m.row === r && jobs(m).length && jobs(m)[jobs(m).length - 1].end + KEEP > now);
        sh.push({ s: "line", k: "r" + r, a: [x0, y], b: [346, y], cls: "dim" }); pic("tap" + r, 14, y, 20, C ? "plug" : "tap"); if (here) pic("man" + r, 40, y, 21, C ? "server" : "person"); }
      p.men.forEach((m, q) => { const L = jobs(m); if (!L.length) return; const y = top + m.row * R + 4, z = y + R - 8, mid = (y + z) / 2, free = L[L.length - 1].end, leave = free + KEEP, to = s.end ? leave : Math.min(Math.max(now, free), leave), next = p.men.find(o => o.row === m.row && o.from >= leave && jobs(o).length), spot = now > leave && X(now) - X(leave) < GO ? now : leave;
        box("u" + q, X(m.from), X(m.from + COLD), y, z, { fill: "var(--card)", cls: "wait" }); if (C && slot > 32) txt("ut" + q, X(m.from + COLD / 2), mid, "cold"); else pic("ut" + q, X(m.from + COLD / 2), mid, 16, C ? "snow" : "suitcase");
        L.forEach((k, i) => { const before = i ? L[i - 1].end : 0, x = X((k.start + k.end) / 2), on = k.i === s.i && !s.end ? "on" : ""; if (i && (k.start - before) * U > (C ? 27 : 31)) txt(`f${q}.${i}`, (X(before) + X(k.start)) / 2, mid, C ? "idle" : "free");
          box("j" + k.i, X(k.start), X(k.end), y, z, { ...fine, cls: on }); if (C) sh.push({ s: "circle", k: "jc" + k.i, x, y: mid, r: 7.4, fill: "var(--card)", line: "var(--ac)" }); txt("jt" + k.i, x, mid + (C ? .5 : 0), C ? String(k.i + 1) : (k.end - k.start) * U > 26 ? k.name : k.name[0]); });
        if ((to - free) * U > 27) txt("w" + q, (X(free) + X(to)) / 2, mid, C ? "idle" : "free");
        // gone: beside the line for now, and only if the next one at this place leaves enough room
        if (to === leave && (!next || X(next.from) - X(spot) > GO)) { if (C) txt("h" + q, X(spot) + 17, mid, "gone"); else pic("h" + q, X(spot) + 10, mid, 17, "house"); } });
      // whoever found no painter at once
      const out = p.kids.filter(k => k.kind === "wait" || k.kind === "error"), wide = C ? 130 : 114;
      out.forEach((k, i) => { if (k.i > s.i) return; const x = X(k.now), y = low + 13 + i * 18, bad = k.kind === "error";
        if (bad) { pic("ot" + k.i, 14, y, 16, C ? "plug" : "tap"); sh.push({ s: "line", k: "oc" + k.i, a: [6, y + 7], b: [22, y - 7], cls: "bad" }); if (k.now === now) pic("om" + k.i, 40, y, 17, C ? "server" : "person"); txt("ox" + k.i, x + 12 + wide > 346 ? x - 12 - wide / 2 : x + 12 + wide / 2, y, C ? "no connection: error" : "no tap, goes home"); }
        else { txt("ol" + k.i, 28, y, C ? "queue" : "waits"); sh.push({ s: "arrow", k: "oa" + k.i, a: [x + 9, y], b: [X(k.start), y], line: "var(--ac)" }); }
        face("o" + k.i, x, y, 7.8, k, bad ? sad : { fill: "var(--card)", line: "var(--ac)" }); });
      const h = low + (out.length ? 6 + out.length * 18 : 0);
      return [
        { t: "scene", k: "party", can: C ? "Press a time or the limit" : "Press a time or the sign", h: h + 14, mw: 470, down: true, x: [0, 346], y: [0, h], shapes: sh, cap: C ? "Calls on top, one row per database connection" : "Who comes when, and who is at which water tap", alt: C ? "Which instance handles which call, and which calls fail" : "Which painter paints which child, and who goes home without paint" },
        { t: "table", k: "log", more: true, cap: C ? "Call by call" : "Child by child", cols: C ? ["call", "now", "start", "done", "how"] : ["Child", "Comes", "Starts", "Is done", "How"], rows: p.kids.filter(k => k.i <= s.i).map(k => ({ k: "k" + k.i, cells: [C ? k.i + 1 : k.name, k.now, k.end ? k.start : "never", k.end || (C ? "error" : "never"), C ? { cold: "cold start", warm: "warm start", wait: "queue", error: "no connection" }[k.kind] : { cold: "new painter", warm: "free painter", wait: "waits", error: "no tap" }[k.kind]], cls: k.i === s.i && !s.end ? "on" : "" })), empty: "nobody yet" },
      ];
    },
    goals: [
      { n: { e: "Three taps, five children at the same time, and nobody goes home without paint", c: "3 connections, 5 calls at the same time, and no call fails" }, ok: x => x.end && x.inp.taps === 3 && TIMES.some(t => count(x.inp.calls, t) >= 5) && !plan(x.inp).lost.length, by: { inp: { calls: start, takes: 2, limit: 3, taps: 3 } } },
      { n: { e: "Three taps, seven children, no limit, and nobody goes home without paint", c: "3 connections, 7 calls, limit = None, and no call fails" }, ok: x => x.end && x.inp.taps === 3 && x.inp.limit === NONE && x.inp.calls.length >= 7 && !plan(x.inp).lost.length, by: { inp: { calls: [0, 4, 4, 6, 8, 8, 10], takes: 2, limit: NONE, taps: 3 } } },
      { n: { e: "Five children, but only one painter comes all afternoon", c: "5 calls, but only one instance ever starts" }, ok: x => x.end && x.inp.calls.length >= 5 && plan(x.inp).men.length === 1, by: { inp: { calls: [0, 4, 6, 8, 10], takes: 2, limit: NONE, taps: 3 } } },
    ],
    think: ["When something grows by itself, ask: <b>what do all the new ones have to share?</b>", "How many work at the same time? Multiply how many come per minute by the minutes that each one takes.", "If there isn't enough for everybody at the same time, waiting is better than failing. So decide where the line is, before the rush comes.", "The first one after a break waits longer. So does everybody in a rush who needs somebody new."],
    life: ["A restaurant calls ten more waiters for a wedding. But the kitchen still has only two ovens.", "At home, everybody brings their own laptop. But all of them share one internet connection.", "The big match is over. More buses don't help if all of them have to use the same small road."],
    map: [["The agency that sends painters", "The cloud provider's platform"], ["A child who wants to be a tiger", "A call of your function"], ["A painter", "An instance of your function"], ["Unpacking the paints", "The cold start, <code>COLD</code>"], ["A painter who is free, with everything unpacked", "A warm instance"], ["The painters go home after a while", "Scale to zero, after <code>KEEP</code>"], ["A water tap", "One of the database's <code>connections</code>"], ["The sign: at most three painters", "<code>limit</code>, the concurrency limit"]],
    limit: "The times are invented: real cold starts often take less than a second, sometimes a few seconds, and idle instances usually stay for minutes. Here an instance handles one call at a time, like an ordinary AWS Lambda function. Other platforms can give many calls to one instance. The calls come from a queue, so they can wait. A web request can't: over the limit it's refused with error 429. A failed call from a queue is usually tried again later, which is left out here. If you set no limit, the provider's own limit still counts. And a proxy lets many instances share a few connections.",
    py: ({ calls, takes, limit, taps }) => `serve(${JSON.stringify(calls)}, ${takes}, ${limit < NONE ? limit : "None"}, ${taps})`,
  });
})();
// ==== cloud.sre ====
// Burn rate: an alert that looks at one hour rings for a short blip and sleeps through a slow bug that uses up the error budget. A longer look finds the bug, and a second, short look knows when it's over. Everyday: a bell in a sailing boat at night.
(() => {
  const ALLOWED = 60, HOURS = 12, PACE = ALLOWED / HOURS, WAVE = 15, co = t => `<code>${t}</code>`;
  // the three rules of the bell: how far it looks back, from which pace it rings, and a second look at the last hour or not
  const RULE = { one: { L: 1, M: 3 }, three: { L: 3, M: 2 }, both: { L: 3, M: 2, S: 1 } }, NEXT = { one: "three", three: "both", both: "one" };
  const need = r => RULE[r].M * PACE * RULE[r].L, sum = a => a.reduce((x, y) => x + y, 0), last = (a, n) => sum(a.slice(-n)), one = v => v.toFixed(1);
  const l = n => n === 1 ? "1 litre" : n + " litres", fl = n => n === 1 ? "1 failure" : n + " failures", and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const hrs = (a, b) => a === b ? `Hour ${a}` : b === a + 1 ? `Hours ${a} and ${b}` : `Hours ${a} to ${b}`, times = n => ["never", "once", "twice"][n] || n + " times";
  // the real algorithm: hour by hour, what comes in, does the bell ring, is the leak closed
  const night = ({ rule, leak, since, waves }) => {
    const R = RULE[rule], a = [], out = []; let fixed = 0;
    for (let h = 1; h <= HOURS; h++) {
      const open = leak > 0 && h >= since && !fixed, w = waves.includes(h) ? WAVE : 0, k = open ? leak : 0; a.push(w + k);
      const ring = last(a, R.L) >= R.M * PACE * R.L && (!R.S || last(a, R.S) >= R.M * PACE * R.S); if (ring && open) fixed = h;
      out.push({ h, w, k, open, ring, long: last(a, R.L), total: sum(a) });
    }
    return out;
  };
  PLAY({
    id: "cloud.sre",
    name: { e: "The bell woke you for a wave. Why not for the leak?", c: "Burn rate: which failures should wake somebody up?" },
    story: { e: "Samir sails through the night while you sleep. Up to 60 litres of water may get into the boat. More is dangerous.", c: "99% of 6,000 requests must work. So 60 may fail: the error budget. An alert watches how fast it's used up." },
    task: { e: "Follow the night. Does the bell wake you at the right moment? Then press the bell to give it another rule.", c: "Follow the 12 hours. Does the alert page at the right moment? Then press it to give it another rule." },
    press: { e: "Press the bell to change its rule. Press an hour to send a wave, or to take it away.", c: "Press the alert to change its rule. Press an hour to add a blip, or to take it away." },
    watch: { e: "What makes the bell ring? And how full is the boat in the morning?", c: "What makes the alert page? And how much of the error budget is used up in the end?" },
    got: { e: "One hour alone can't tell a wave from a leak. What counts is how fast the allowed water is used up, over several hours. A little that doesn't stop can be worse than a big splash.", c: "One hour alone can't tell a blip from a bug. What counts is how fast the error budget is used up, over a longer window. A few failures that don't stop can cost more than a big spike." },
    quiz: { q: { e: "A tap drips for a month, 1 litre an hour. One day a hose bursts, and 100 litres run out before you close it. Which one wastes more water?", c: "SLO: 99.9% over 30 days. A: everything fails for 5 minutes. B: 0.5% of the requests fail for 10 days. Which one uses up more of the budget?" },
      opts: [{ e: "The hose", c: "A: nothing works at all" }, { e: "The tap", c: "B: it's small, but it goes on" }, { e: "Both about the same", c: "Both about the same" }], a: 1,
      why: { e: "1 litre an hour is 24 a day, and 720 in 30 days. The hose looks worse only because all of its water comes at once.", c: "30 days allow about 43 minutes of failing. A takes 5 of them. B fails five times as fast as planned (0.5% against 0.1%), so the budget lasts for only 6 days." } },
    start: { rule: "one", waves: [3], leak: 10, since: 6 },
    inputs: [
      { k: "rule", n: { e: "The bell looks at", c: "Alert rule" }, t: "pick", opts: [["one", { e: "the last hour", c: "1 h, limit 3" }], ["three", { e: "the last 3 hours", c: "3 h, limit 2" }], ["both", { e: "3 hours and the last one", c: "3 h and 1 h, limit 2" }]] },
      { k: "leak", n: { e: "The leak lets in, every hour", c: "bug" }, t: "range", min: 0, max: 20, fmt: (v, code) => code ? `${v} an hour` : v ? l(v) : "no leak" },
      { k: "since", n: { e: "The leak begins in", c: "since" }, t: "range", min: 1, max: HOURS, fmt: v => "hour " + v },
      { k: "waves", n: { e: "Hours with a wave", c: "Hours with a blip" }, t: "many", opts: Array.from({ length: HOURS }, (_, i) => [i + 1, String(i + 1)]) },
    ],
    check: ({ leak, waves }) => leak || waves.length ? "" : "Let something happen: add a wave or a leak.",
    tries: [
      { n: { e: "Three waves and no leak", c: "Three blips, no bug" }, inp: { rule: "one", waves: [3, 6, 10], leak: 0, since: 6 } },
      { n: { e: "A big hole: 20 litres an hour", c: "A bad bug: 20 failures an hour" }, inp: { rule: "three", waves: [], leak: 20, since: 4 } },
    ],
    random(r) {
      const of = L => L[Math.floor(r() * L.length)], waves = []; for (let h = 1; h <= HOURS; h++) if (r() < .17) waves.push(h);
      return { rule: of(["one", "three", "both"]), waves: waves.length ? waves : [of([2, 3, 4])], leak: of([0, 6, 8, 10, 10, 12, 16, 20]), since: 3 + Math.floor(r() * 6) };
    },
    hint: { e: "Go to the last step first. Then each press on the bell shows at once what the other rule would have done.", c: "Go to the last step first. Then each press on the alert shows at once what the other rule would have done." },
    code: ({ rule }) => `ALLOWED, HOURS = ${ALLOWED}, ${HOURS}    # error budget, window
PACE = ALLOWED / HOURS     # burn rate 1 = 5 an hour
${rule === "one" ? "LONG, LIMIT = 1, 3" : rule === "three" ? "LONG, LIMIT = 3, 2" : "LONG, SHORT, LIMIT = 3, 1, 2"}

def burn_rate(failed, hours):
    return sum(failed[-hours:]) / (PACE * hours)

def on_call(blips, bug, since):
    failed, pages, fixed = [], [], False
    for hour in range(1, HOURS + 1):
        broken = hour >= since and not fixed
        new = bug if broken else 0
        failed.append(blips.get(hour, 0) + new)
        if ${rule === "both" ? "(burn_rate(failed, LONG) >= LIMIT and\n                burn_rate(failed, SHORT) >= LIMIT)" : "burn_rate(failed, LONG) >= LIMIT"}:
            pages.append(hour)
            fixed = fixed or broken    # find it, roll back
    return pages, sum(failed)`,
    run(inp, add) {
      const { rule, leak, since, waves } = inp, R = RULE[rule], N = night(inp), n = need(rule), two = rule === "both", P = 15 + two, F = P + 1, END = P + 2, asked = {};
      const s = { h: 0, a: [], ring: false, up: false, fixed: 0, pages: [], idle: 0, end: false }, once = (k, q) => asked[k] ? null : (asked[k] = 1, q), BR = v => co(`burn_rate(failed, ${v})`), loop = [10, 11, 12, 13, 14];
      add(9, s,
        rule === "one" ? "60 litres in 12 hours: spread evenly, that's 5 an hour. The bell rings when a single hour brings three times as much: 15 litres." : `60 litres in 12 hours: spread evenly, that's 5 an hour, or 15 in three hours. The bell adds up the last three hours, and rings when they bring twice as much: 30 litres.${two ? " But only if the last hour alone brought twice as much too: 10." : ""}`,
        `60 failures in 12 hours: spread evenly, that's 5 an hour, a <b>burn rate</b> of 1. The alert looks at the last ${R.L === 1 ? "hour" : "3 hours"} and pages from a burn rate of ${R.M}.${two ? " The last hour alone must reach it too." : ""}`);
      let skip = 0, most = 0, nWave = 0, leakN = 0;
      for (let i = 0; i < N.length; i++) {
        const x = N[i], nx = N[i + 1], { h, w, k, open, ring, long, total } = x, inn = w + k, over = total > ALLOWED && total - inn <= ALLOWED, br = one(long / (PACE * R.L)), was = s.fixed;
        s.h = h; s.a.push([w, k]); s.ring = ring; s.up = false; if (open) leakN++; if (w) nWave++;
        const calm = y => y && !y.w && !y.k && !y.ring && y.long < n, same = y => y && y.open && !y.w && !y.ring && y.long < n && !(y.total > ALLOWED && y.total - y.k <= ALLOWED);
        // hours in which nothing new happens are one step
        most = Math.max(most, long); if (calm(x) && calm(nx) || leakN > 2 && same(x) && same(nx)) { skip++; continue; }
        const H = hrs(h - skip, h), m = skip + 1, top = most; skip = most = 0;
        const over3 = was ? { e: "The crack is closed", c: "The bug is rolled back" } : { e: "Both waves are over", c: "Both blips are over" };
        if (!inn) {
          if (ring) {
            // only a long look can ring in a dry hour
            s.pages.push(h);
            add(loop.concat(P), s, `Nothing comes in. But the last three hours still add up to ${l(long)}, so the bell rings again.`, `No failures in this hour. But ${co("failed[-3:]")} still adds up to ${long}, a burn rate of ${br}, so the alert pages again.`,
              once("again", { q: { e: over3.e + ". Will the bell let you sleep now?", c: over3.c + ". Will the alert stay quiet now?" }, opts: [{ e: "Yes: nothing comes in any more", c: "Yes: there are no new failures" }, { e: `No: three hours still add up to ${l(long)}`, c: `No: 3 hours still add up to ${fl(long)}` }], a: 1, why: { e: "This bell only adds up three hours, and the bad ones are still among them. It can't know that it's over.", c: "The long window still holds the bad hours. A second, short window would show that it's over." } }));
            s.up = true; s.idle++; const old = !(N[i - 1].w + N[i - 1].k);
            add(F, s, old ? "Up once more, and all for the same old water: nothing has come in for two hours." : `You get up again, and there's nothing to do: ${was ? "the crack is closed" : "both waves are over"}. After a night like this, who still hurries when a bell rings?`, old ? "One more page for the same old failures: nothing has failed for two hours." : `The engineer gets up again, and there's nothing to do. People who are paged for nothing learn to ignore pages.`);
          } else add(long >= n ? loop.concat(15) : loop, s,
            long >= n ? `The last three hours still add up to ${l(long)}. But the last hour was dry, so this bell knows that it's over and lets you sleep.`
              : was ? `${H}: dry. The crack is closed, so nothing more is used up.` : nWave ? `${H}: dry again. Nobody had to do anything: a wave stops by itself.` : `${H}: no water comes in. The plan allows 5 litres an hour, so these ${5 * m} are saved for later.`,
            long >= n ? `${BR("LONG")} is still ${br}. But ${BR("SHORT")} is 0, so the alert knows that it's over and stays quiet.`
              : was ? `${H}: no failures. The bug is rolled back, so nothing more of the budget is used up.` : nWave ? `${H}: no failures. Nobody had to do anything: a blip stops by itself.` : `${H}: no failures. Spread evenly, 5 an hour are allowed, so ${m === 1 ? "these 5" : `${5 * m}`} are saved for later.`,
            long >= n ? once("again", { q: { e: `${over3.e}. The last three hours still add up to ${l(long)}. Does the bell ring again?`, c: `${over3.c}. The last 3 hours still add up to ${fl(long)}. Does the alert page again?` }, opts: [{ e: `Yes: the bell rings from ${n}`, c: `Yes: over LONG the burn rate is ${br}` }, { e: "No: the last hour was dry", c: "No: the last hour had no failures" }], a: 1, why: { e: "This bell needs both: a lot in three hours, and a lot in the last one too. That's how it knows when it's over.", c: "Both windows must reach the limit. The long one says: it matters. The short one says: it's still going on." } }) : null);
          continue;
        }
        const first = open && leakN === 1, rest = leak * (HOURS - h + 1), Q = first && nWave && leak < WAVE && !w && rest > WAVE && total <= ALLOWED && total - leak + rest > ALLOWED ? once("worse", { q: { e: `Now a leak: ${l(leak)} in this hour. A wave brings ${WAVE}. Which one is more dangerous?`, c: `Now a bug: ${fl(leak)} in this hour. A blip has ${WAVE}. Which one is more dangerous?` }, opts: [{ e: "The wave: it brings more at once", c: "The blip: it has more at once" }, { e: "The leak: it doesn't stop by itself", c: "The bug: it doesn't stop by itself" }, { e: `Neither: that's only ${l(total)} so far`, c: `Neither: that's only ${total} so far` }], a: 1, why: { e: `A wave brings ${WAVE} litres, and then it's over. The leak brings ${l(leak)} every hour until somebody closes it: ${rest} by the morning.`, c: `A blip has ${WAVE} failures, and then it's over. The bug adds ${leak} every hour until somebody acts: ${rest} by the end of the window.` } })
          : leakN === 2 && rule === "one" && !ring && !w && 2 * leak >= n ? once("two", { q: { e: `Another ${l(leak)}. The leak has brought ${2 * leak} by now, and the bell rings from ${n}. Does it ring?`, c: `Another ${leak}. The bug has caused ${2 * leak} failures by now, and the alert needs ${n}. Does it page?` }, opts: [{ e: `Yes: ${2 * leak} is more than ${n}`, c: `Yes: ${2 * leak} is more than ${n}` }, { e: "No: it looks at one hour only", c: "No: it looks at one hour only" }], a: 1, why: { e: "The rule is about a single hour. The hour before is forgotten, so for this bell it's always the first bad hour.", c: "failed[-1:] holds one hour. What happened before isn't in the window, so the burn rate stays the same." } }) : null;
        const who = w ? open ? first ? ["A wave splashes in, and now there's a crack too", "A blip, and a release with a bug"] : ["A wave on top of the leak", "A blip on top of the bug"] : nWave > 1 ? ["Another wave splashes in", "Another blip"] : ["A wave splashes in", "A blip"] : first ? ["The boat has a crack", "A release brings a bug"] : ["The leak goes on", "The bug goes on"];
        if (ring) {
          s.pages.push(h);
          add(loop.concat(two ? [15] : [], P), s,
            `${who[0]}: ${l(inn)} in this hour${R.L > 1 && long !== inn ? `, and ${long} in the last three` : ""}. That's ${long === n ? "enough for the bell" : "more than the bell waits for"}, so it wakes you.`,
            `${who[1]}: ${fl(inn)} in this hour. ${two ? `${BR("LONG")} is ${br}, and ${BR("SHORT")} is ${one(inn / PACE)}. Both reach ${co("LIMIT")}` : `${BR("LONG")} is ${long} / ${PACE * R.L} = ${br}. That reaches ${co("LIMIT")}`}, so the alert pages.`, Q);
          s.up = true; if (open) s.fixed = h; else s.idle++;
          const left = ALLOWED - total;
          add(F, s,
            open ? `You get up, find the crack and close it. ${left < 0 ? `But it's late: there are ${l(total)} in the boat.` : `There are ${l(total)} in the boat, so ${left ? `${left} more may come in` : "nothing more may come in"}.`}`
              : was ? "You get up and look: the crack is still closed, and the wave is over. You were woken for nothing." : s.idle === 1 ? "You get up and look: no crack, and the wave is over already. There's nothing to repair, so you were woken for nothing." : s.idle === 2 ? "Up again, and again there's nothing to repair. The wave was gone before you had your shoes on." : `Up again, for nothing, for the ${["third", "fourth", "fifth", "sixth", "seventh", "eighth"][s.idle - 3] || "next"} time. By now you don't hurry any more when it rings.`,
            open ? `The engineer gets up, finds the bug and rolls back: ${co("fixed = True")}. ${left < 0 ? `But it's late: ${total} failures, and only ${ALLOWED} were allowed.` : `${total} of ${ALLOWED} failures are used up, ${left} are left.`}`
              : was ? `The engineer looks: the bug is still gone, and the blip is over. A page for nothing.` : s.idle === 1 ? `The engineer looks: ${co("broken")} is False, so there's nothing to roll back. The blip was over already: a page for nothing.` : s.idle === 2 ? `Again ${co("broken")} is False, and there's nothing to roll back. The second page for nothing.` : `Page number ${s.idle} for nothing. This is how people learn to ignore alerts.`);
        } else {
          // the bell that needs both: a lot in three hours, but too little in the last one
          const slow = two && long >= n, lg = slow ? `The last three hours add up to ${long}, but the last one brought only ${inn}, and this bell needs ${R.M * PACE} there too` : R.L > 1 ? `${long === inn ? `In three hours that's ${long}` : `The last three hours add up to ${long}`}, and the bell waits for ${n}` : `The bell waits for ${n} in one hour`;
          const lc = slow ? `${BR("LONG")} is ${br}, but ${BR("SHORT")} is only ${one(inn / PACE)}` : `${BR("LONG")} is ${br}, below ${co("LIMIT")}`, like = i && N[i - 1].w + N[i - 1].k === inn;
          add(slow ? loop.concat(15) : loop, s,
            over ? `${w || first ? who[0] + ". " : ""}Now ${l(total)} are in the boat, and it's getting dangerous. You're asleep, because ${R.L === 1 ? `each hour of the leak brings only ${leak}` : slow ? `the last hour brought only ${inn}` : `the last three hours brought only ${long}`}, and the bell waits for ${slow ? R.M * PACE : n}.`
              : w ? `${who[0]}: ${l(inn)} in this hour. ${lg}, so it lets you sleep.`
                : first ? `The boat has a crack: ${l(leak)} come in. ${R.L === 1 ? `That's less than ${n}, so the bell stays quiet.` : lg + "."}`
                  : total > ALLOWED ? `${H}: the water goes on rising, to ${l(total)}. Nobody closes the crack, because nobody knows about it.`
                    : slow ? `${l(leak)} more. ${lg}.`
                      : leakN === 2 ? R.L === 1 ? `Again ${l(leak)}. This bell only knows the last hour, so it can't see that the water doesn't stop.` : `${like ? "Again" : "Now"} ${l(leak)}, so the last three hours add up to ${long}. This bell does see that the water doesn't stop, and it waits for ${n}.`
                        : `${H}: ${m === 1 ? `${l(leak)} more` : `${l(leak)} each time`}, and ${total} are in the boat by now. ${R.L === 1 ? "On its own, every hour looks harmless." : `That's ${m > 1 ? "at most " : ""}${top} in three hours, so the bell stays quiet.`}`,
            over ? `${w || first ? who[1] + ". " : ""}${fl(total)}: the error budget is gone. And nobody is paged, because ${R.L === 1 ? `each hour of the bug has a burn rate of ${br}` : slow ? `${BR("SHORT")} is ${one(inn / PACE)}` : `${BR("LONG")} is ${br}`}, below ${co("LIMIT")}.`
              : w ? `${who[1]}: ${fl(inn)} in this hour. ${BR("LONG")} is ${long} / ${PACE * R.L} = ${br}, below ${co("LIMIT")}, so nobody is paged.`
                : first ? `A release brings a bug: ${leak} ${leak === 1 ? "request an hour fails" : "requests an hour fail"}. ${lc}, so nobody is paged.`
                  : total > ALLOWED ? `${H}: ${co("sum(failed)")} goes on growing, to ${total}. Nobody rolls back, because nobody was paged.`
                    : slow ? `${leak} more, and ${co("sum(failed)")} is ${total}. ${lc}, so nobody is paged.`
                      : leakN === 2 ? R.L === 1 ? `Again ${leak}, and again a burn rate of ${br}. The window holds one hour, so the alert can't see that it goes on.` : `${like ? "Again" : "Now"} ${leak}, so the window holds ${long}. ${BR("LONG")} is ${br}: this alert does see that it goes on.`
                        : `${H}: ${m === 1 ? `${leak} more` : `${leak} each time`}, and ${co("sum(failed)")} is ${total} by now. ${BR("LONG")} is ${m > 1 && R.L > 1 ? "at most " : ""}${one(top / (PACE * R.L))}, below ${co("LIMIT")}.`, Q);
        }
      }
      const total = N[HOURS - 1].total, woke = s.pages.length, ok = total <= ALLOWED, lost = leak > 0 && !s.fixed, late = s.fixed && N[s.fixed - 1].total > ALLOWED; s.ring = false; s.up = false; s.end = true;
      const nothing = !woke ? "" : s.idle === woke ? woke === 1 ? ", for nothing" : ", each time for nothing" : s.idle ? `, ${times(s.idle)} for nothing` : "", rang = woke ? `rang ${times(woke)}` : "never rang", more = rule === "one" ? 0 : rule === "three" && s.idle ? 1 : !ok ? 2 : s.idle ? 3 : 4;
      add(END, s, `The harbour, with ${l(total)} in the boat${ok ? "" : ` instead of ${ALLOWED} at most`}. The bell ${rang}${nothing}${lost ? ok ? ", and the small leak could wait until the morning" : woke ? ", and never for the leak" : ", not even for the leak" : woke && !s.idle ? late ? ", but too late" : ok ? ", and you could stop the leak" : ", and you could stop the leak, but not the waves" : ""}. ${["Press the bell: it can look back further.", "Press the bell: it can also check the last hour.", "Press the bell to try another rule.", "Press some hours: when does this bell get it right?", "Press some hours: can you fool this bell?"][more]}`,
        `The window ends with ${fl(total)}${ok ? `: the goal is met` : `, and ${ALLOWED} were allowed: the goal is missed`}. ${co("pages")} is ${co(`[${s.pages.join(", ")}]`)}${nothing}${lost ? ok ? ", and the budget could pay for the small bug" : woke ? ", and never for the bug" : ", so nobody knew about the bug" : woke && !s.idle ? late ? ", but too late" : ok ? ", and the bug was rolled back in time" : ", but the blips used up the rest" : ""}. ${["Press the alert: it can look back further.", "Press the alert: it can also check the last hour.", "Press the alert to try another rule.", "Press some hours: when does this alert get it right?", "Press some hours: can you fool this alert?"][more]}`,
        rule === "one" && waves.length && leak && leak < WAVE && !s.fixed ? once("low", { q: { e: `What if the bell rang from ${l(leak)} in one hour, and not only from ${n}?`, c: `What if the alert paged from ${fl(leak)} in one hour, and not only from ${n}?` }, opts: [{ e: "It would find the leak and stay quiet for waves", c: "It would find the bug and stay quiet for blips" }, { e: "It would find the leak, but ring for waves too", c: "It would find the bug, but page for blips too" }, { e: "It would still sleep through the leak", c: "It would still miss the bug" }], a: 1, why: { e: "In a single hour, a wave brings more than this leak. So a bell that looks at one hour can't have both. It must look back further.", c: "In a single hour, a blip has more failures than this bug. So a one-hour window can't have both. It must be longer." } }) : null);
      return [s.pages, total];
    },
    draw(s, { inp, code: C }) {
      const R = RULE[inp.rule], N = night(inp), total = sum(s.a.map(x => x[0] + x[1])), n = need(inp.rule), over = total > ALLOWED, A = [], small = (k, x, y, v) => ({ s: "line", k, a: [x, y + 7], b: [x, y + 7], v });
      // the boat (in the code view: the error budget) and the bell
      const top = 52, bot = 110, d = bot - top, lev = bot - d * Math.min(1, total / 75), xl = y => C ? 6 : 6 + 22 * (y - top) / d, xr = y => C ? 214 : 214 - 30 * (y - top) / d, mk = bot - d * ALLOWED / 75, wavy = (a, b) => Array.from({ length: Math.floor((b - a) / 6) + 1 }, (_, i) => [a + i * 6, 88 + [0, -4, 0, 4][i % 4]]);
      if (!C) A.push({ s: "poly", k: "sea", open: true, cls: "seen", pts: wavy(200, 254) }, { s: "line", k: "mast", a: [104, 0], b: [104, top] }, { s: "poly", k: "sail", pts: [[108, 2], [108, 44], [150, 44]] });
      A.push({ s: "poly", k: "hull", pts: [[xl(top), top], [xr(top), top], [xr(bot), bot], [xl(bot), bot]] });
      if (total) A.push({ s: "poly", k: "in", cls: over ? "bad" : "", fill: "var(--acline)", pts: [[xl(lev), lev], [xr(lev), lev], [xr(bot), bot], [xl(bot), bot]] });
      A.push({ s: "line", k: "max", cls: "wait", a: [xl(mk), mk], b: [222, mk] }, small("maxt", 234, mk + 4, "60"), { s: "text", k: "now", x: 109, y: total < 20 ? 82 : 101, v: C ? `error budget: ${total} of ${ALLOWED}` : l(total) });
      if (!C) A.push({ s: "pic", k: "helm", pic: "man", x: 32, y: 34, r: 30 }, small("helmt", 32, 12, "Samir"));
      A.push({ s: "pic", k: "you", pic: s.up ? "person" : "bed", x: C ? 40 : 182, y: 34, r: 30 }, small("yout", C ? 116 : 182, C ? 38 : 12, C ? `on call: ${s.up ? "awake" : "asleep"}` : s.up ? "you, awake" : "you, asleep"));
      const R3 = !!(R.S && !C), by = 27; A.push({ s: "pic", k: "bell", pic: C ? "phone" : "bell", x: 300, y: by, r: 40, cls: s.ring && !s.up ? "on" : "", tap: "bell", lbl: C ? `The alert: looks at ${R.L} h${R.S ? " and 1 h" : ""}, pages from a burn rate of ${R.M}. Press for another rule` : `The bell rings from ${n} litres in ${R.L === 1 ? "1 hour" : "3 hours"}${R.S ? ", if the last hour was bad too" : ""}. Press for another rule` });
      if (s.ring && !s.up) for (const [i, x] of [[0, 266], [1, 334]]) A.push({ s: "poly", k: "ring" + i, open: true, cls: "on", pts: [[x, by - 14], [x + (i ? 5 : -5), by], [x, by + 14]] });
      A.push(small("r1", 300, 76, C ? `pages from ${R.M}x` : `from ${n} litres`), small("r2", 300, 91, C ? `over ${R.L} h${R.S ? " and 1 h" : ""}` : R.L === 1 ? "in 1 hour" : "in 3 hours"));
      if (R3) A.push(small("r3", 300, 106, "and 10 in the last"));
      // the hours: what came in, what is still to come, and how far the bell looks back
      const H = 164, pic = [], plan = h => [inp.waves.includes(h) ? WAVE : 0, inp.leak && h >= inp.since ? inp.leak : 0], mx = Math.max(22, ...N.map(x => sum(plan(x.h)))), hi = mx * 1.32, u = hi / (H - 34);
      const hump = (a, b, y, w) => Array.from({ length: 11 }, (_, i) => [a + (b - a) * i / 10, y + w * Math.sin(Math.PI * i / 10) ** .55]);
      for (let h = 1; h <= HOURS; h++) {
        const [w, k] = plan(h), past = h <= s.h, gone = k > 0 && s.fixed > 0 && h > s.fixed, cls = !past ? "wait" : h === s.h && !s.end ? "on" : "seen", fill = cls === "wait" ? undefined : cls === "on" ? "var(--acline)" : "var(--acsoft)", a = h - .38, b = h + .38, base = gone ? 0 : k;
        if (k) pic.push({ s: "poly", k: "k" + h, cls: gone ? "dim" : cls, fill: gone ? undefined : fill, pts: [[a, 0], [a, k], [b, k], [b, 0]] });
        if (w) pic.push({ s: "poly", k: "w" + h, cls, fill, pts: hump(a, b, base, w) });
        if (past && base + w) pic.push({ s: "line", k: "n" + h, a: [h, base + w - u * 3], b: [h, base + w - u * 3], v: base + w });
      }
      if (s.h && !s.end) {
        const from = Math.max(1, s.h - R.L + 1), got = last(s.a.map(x => x[0] + x[1]), R.L), y = mx * 1.17, x = Math.max(2.9, Math.min(10.1, (from + s.h) / 2));
        pic.push({ s: "poly", k: "look", open: true, cls: s.ring ? "bad" : "on", pts: [[from - .5, 0], [from - .5, y], [s.h + .5, y], [s.h + .5, 0], [from - .5, 0]] }, { s: "line", k: "lookt", a: [x, y], b: [x, y], v: C ? `burn rate ${one(got / PACE / R.L)}` : `${l(got)} in ${R.L === 1 ? "1 hour" : "3 hours"}` });
        // the second look: the last hour is a part of its own
        if (R.S) pic.push({ s: "line", k: "look1", cls: s.ring ? "bad" : "on", a: [s.h - .5, 0], b: [s.h - .5, y] });
      }
      for (let h = 1; h <= HOURS; h++) pic.push({ s: "poly", k: "t" + h, tap: "h" + h, fill: "transparent", line: "transparent", pts: [[h - .5, 0], [h - .5, hi], [h + .5, hi], [h + .5, 0]], lbl: `Hour ${h}: ${inp.waves.includes(h) ? C ? "take the blip away" : "take the wave away" : C ? "add a blip" : "send a wave"}` });
      return [
        { t: "scene", k: "boat", h: 126, mw: 480, x: [0, 346], y: [0, 112], down: true, shapes: A, alt: C ? `Error budget: ${total} of ${ALLOWED} failures used` : `${l(total)} of water in the boat` },
        { t: "scene", k: "hours", h: H, mw: 480, x: [.5, 12.5], y: [0, hi], axes: true, xt: Array.from({ length: HOURS }, (_, i) => i + 1), yt: [PACE], shapes: pic, can: C ? "Press an hour: a blip comes or goes" : "Press an hour: a wave comes or goes", cap: (s.h ? C ? "Failures in each hour" : "Litres in each hour" : C ? "The 12 hours ahead" : "The night ahead") + (C ? ". Round: blip. Flat: bug" : ". Round: wave. Flat: leak"), alt: C ? "Failed requests in each hour" : "Litres in each hour" },
        { t: "vars", k: "more", more: true, items: C ? [["sum(failed)", total], ["pages", `[${s.pages.join(", ")}]`], ["for nothing", s.idle], ["fixed", s.fixed ? "True" : "False"]] : [["Woken up", times(s.pages.length)], ["For nothing", times(s.idle)], ["Leak closed", s.fixed ? "in hour " + s.fixed : inp.leak ? "not yet" : "no leak"]] },
      ];
    },
    tap(k, s, inp) { if (k === "bell") inp.rule = NEXT[inp.rule]; else { const h = +k.slice(1); inp.waves = inp.waves.includes(h) ? inp.waves.filter(x => x !== h) : inp.waves.concat(h).sort((a, b) => a - b); } return { inp }; },
    goals: [
      { n: { e: "Send two waves or more into the night with the leak. Be woken only for the leak, with 60 litres at most", c: "Add a second blip to the night with the bug. Page only for the bug, and keep the goal" }, ok: x => x.end && x.inp.waves.length > 1 && x.s.fixed > 0 && x.s.idle === 0 && x.result[1] <= ALLOWED, by: { inp: { rule: "three", waves: [1, 4], leak: 10, since: 6 } } },
      { n: { e: "A wave, and a hole of 20 litres an hour: be woken exactly once", c: "A blip, and a bug of 20 an hour: get exactly one page" }, ok: x => x.end && x.inp.waves.length > 0 && x.inp.leak === 20 && x.s.fixed > 0 && x.s.pages.length === 1, by: { inp: { rule: "both", waves: [3], leak: 20, since: 6 } } },
      { n: { e: "Let the bell look back three hours. Find a leak that it never notices, although the boat gets too full", c: "Use the 3 h alert. Find a bug that it never notices, although the budget runs out" }, ok: x => x.end && x.inp.rule !== "one" && x.inp.leak > 0 && !x.s.pages.length && x.result[1] > ALLOWED, by: { inp: { rule: "three", waves: [], leak: 8, since: 3 } } },
    ],
    think: ["Something is always a little broken. So don't ask \"is anything wrong?\" Ask: <b>at this pace, when is our budget gone?</b>", "A short look rings for every blip. A long look is surer, but it goes on ringing when all is over. Good alerts use both: <b>does it matter, and is it still going on?</b>", "Very slow leaks use up the budget too. For them there is one more rule: look back for days, and write a note for the morning (a ticket). A call at night (a page) is only for what can't wait.", "Count the calls that were for nothing. Whoever is woken for nothing too often won't hurry when it's serious."],
    life: ["Your phone's battery: one long call is quickly over. An app that uses a little all day long leaves you without power in the evening.", "Pocket money: everybody remembers the one expensive ticket. The small snack every day can cost more by the end of the month.", "A bike tyre: you hear every bump, and most of them do no harm. The tiny hole makes no noise, and in the morning the tyre is flat."],
    map: [["60 litres may come in until the harbour", "The error budget: <code>ALLOWED</code> failures in the window"], ["A wave", "A blip: failures that stop by themselves"], ["The leak", "<code>bug</code>: failures that go on until somebody acts"], ["5 litres an hour", "<code>PACE</code>, a burn rate of 1: the budget lasts exactly to the end"], ["How far the bell looks back", "<code>LONG</code>, the window of the alert"], ["\"And was the last hour bad too?\"", "<code>SHORT</code>, the second window"], ["The bell wakes you", "A page for the engineer on call"], ["You close the crack", "Mitigation, for example a rollback"]],
    limit: "The litres and failures are invented, and so is a goal for 12 hours. Real goals often run over about 30 days, and real alerts often look at the last hour and at the last six hours. So they ring when only a few percent of the budget is gone. Real traffic also changes during the day, so real alerts divide the failed requests by all requests. And whoever is woken up can't always find the cause within the hour.",
    // no leak: a bug that begins after the window
    py: ({ waves, leak, since }) => `on_call({${waves.map(h => `${h}: ${WAVE}`).join(", ")}}, ${leak}, ${leak ? since : HOURS + 1})`,
  });
})();
// ==== cloud.cost ====
// Commitments: a discount for every machine doesn't make the bill smaller, because each machine must be busy often enough to earn its own fixed price. Neither the peak nor the average nor the quietest hour says how many. Everyday: bikes for ten days by the sea, by the day or for all ten days.
(() => {
  const DAYS = 10, DAY = 10, MOST = 6, RH = 29.6, Y0 = 22, X0 = 50, CW = 24.6, YB = Y0 + MOST * RH, co = t => `<code>${t}</code>`, W = ["nobody", "one", "two", "three", "four", "five", "six"];
  const sum = a => a.reduce((x, y) => x + y, 0), out = (w, k) => w.filter(n => n >= k).length, top = ({ wanted, commit }) => Math.max(commit, ...wanted);
  const day = n => n === 1 ? "1 day" : n + " days", hour = n => n === 1 ? "1 hour" : n + " hours", less = n => n < 0 ? "−" : n > 0 ? "+" : "";
  const some = (a, b, one, many) => a === b ? `${one} ${a}` : b === a + 1 ? `${many} ${a} and ${b}` : `${many} ${a} to ${b}`, bikes = (a, b) => some(a, b, "bike", "bikes"), machines = (a, b) => some(a, b, "machine", "machines"), Up = t => t[0].toUpperCase() + t.slice(1);
  // the real calculation: bike by bike, what it would cost by the day, and what it costs in this plan
  const rows = inp => Array.from({ length: top(inp) }, (_, i) => { const d = out(inp.wanted, i + 1), D = d * DAY, paid = i < inp.commit, cost = paid ? inp.price : D; return { k: i + 1, d, D, paid, cost, gain: D - cost }; });
  const bill = inp => sum(rows(inp).map(r => r.cost)), plans = inp => Array.from({ length: MOST + 1 }, (_, c) => bill({ ...inp, commit: c }));
  PLAY({
    id: "cloud.cost",
    name: { e: "Each bike gets a discount. Why do you pay more?", c: "How many machines should you commit to?" },
    story: ({ price }) => ({ e: `Six of you spend ten days by the sea. A bike costs £${DAY} a day, or £${price} for all ten days, whether somebody rides it or not.`, c: `A machine costs $${DAY} an hour on demand. Or you commit to it for all ten hours, for $${price}, whether it's busy or not.` }),
    task: { e: "Go through the bikes. Which ones are worth the ten-day price? Then press a bike to change your plan.", c: "Go through the machines. Which ones are worth a commitment? Then press a machine to change your plan." },
    press: { e: "Press a bike to take it for all ten days, or by the day. Press a square to change how many ride.", c: "Press a machine to commit to it, or not. Press a square to change how many are needed." },
    watch: { e: "On how many days is each bike out? And which bikes save money?", c: "In how many hours is each machine busy? And which ones save money?" },
    got: ({ price }) => ({ e: `The discount is the same for every bike. But a bike is only worth it when it's out often enough: at £${price} for ten days, on more than ${price / DAY} of them. So look at each single bike, not at the whole group.`, c: `The discount is the same for every machine. But a commitment is only worth it when the machine is busy often enough: with ${100 - price}% off, in more than ${price}% of the hours. So look at each single machine.` }),
    quiz: { q: { e: "On five of ten days, six friends want a bike each. On the other days nobody does. £10 a day, or £60 for all ten: how many bikes for all ten days?", c: "A service needs 6 machines for 12 hours a day, and none in the other 12. A commitment is 40% cheaper. How many machines should it commit to?" },
      opts: [{ e: "None", c: "None" }, { e: "Three, the average", c: "3, the average" }, { e: "All six, because of the discount", c: "All 6, because of the discount" }], a: 0,
      why: { e: "Each bike is out on five days, and that's £50 by the day. So £60 is too much for every single one of them. The average doesn't tell you that.", c: "Each machine is busy for half of the time. 60% of the price for all hours is more than the full price for half of them. The average doesn't tell you that." } },
    start: { wanted: [4, 4, 1, 4, 6, 4, 2, 4, 1, 4], commit: 6, price: 60 },
    inputs: [
      { k: "commit", n: { e: "Bikes for all ten days", c: "commit" }, t: "range", min: 0, max: MOST },
      { k: "price", n: { e: "Price for all ten days", c: "FIXED" }, t: "range", min: 30, max: 90, step: 10, fmt: (v, code) => `${code ? "$" : "£"}${v}, ${100 - v}% off` },
      { k: "wanted", n: { e: "Riders each day", c: "needed" }, t: "list" },
    ],
    check: ({ wanted }) => wanted.length !== DAYS || wanted.some(n => !Number.isInteger(n) || n < 0 || n > MOST) ? "Write ten whole numbers from 0 to 6, one for each column." : wanted.some(n => n) ? "" : "At least one column needs a number above 0.",
    tries: [
      { n: { e: "Everybody rides, or nobody. You take three bikes, the average", c: "All or nothing. You commit to 3, the average" }, inp: { wanted: [6, 6, 0, 6, 0, 0, 6, 0, 6, 0], commit: 3, price: 60 } },
      { n: { e: "The same four people ride every day", c: "4 machines, in every hour" }, inp: { wanted: Array(10).fill(4), commit: 4, price: 60 } },
      { n: { e: "Six bikes, and even 70% off", c: "6 machines, and even 70% off" }, inp: { wanted: [4, 4, 1, 4, 6, 4, 2, 4, 1, 4], commit: 6, price: 30 } },
    ],
    random(r) {
      const n = a => Math.floor(r() * a), base = 1 + n(4), wanted = Array.from({ length: DAYS }, () => { const x = r(); return Math.min(MOST, x < .55 ? base : x < .75 ? base + 1 + n(3) : n(base + 1)); });
      if (!wanted.some(v => v)) wanted[0] = base; return { wanted, commit: n(7), price: [40, 50, 60, 60, 70, 80][n(6)] };
    },
    hint: { e: "Go to the last step first. Then every press shows at once what the new plan costs.", c: "Go to the last step first. Then every press shows at once what the new plan costs." },
    code: ({ price }) => `HOUR, FIXED = ${DAY}, ${price}    # 1 hour on demand, all 10 hours

def bill(needed, commit):
    total, saved = 0, []
    for machine in range(1, max(commit, max(needed)) + 1):
        hours = sum(n >= machine for n in needed)    # busy
        on_demand = hours * HOUR
        price = FIXED if machine <= commit else on_demand
        total += price
        saved.append(on_demand - price)
    return total, saved`,
    run(inp, add) {
      const { wanted: w, commit: c, price: p } = inp, R = rows(inp), hi = Math.max(...w), lo = Math.min(...w), asked = {}, off = 100 - p;
      const s = { k: 0, took: false, total: 0, od: 0, saved: [], end: false }, once = (k, q) => asked[k] ? null : (asked[k] = 1, q), od = co("on_demand"), loop = [5, 6, 7, 8, 9, 10];
      const ride = n => n === MOST ? "all six of you ride" : n === 1 ? "one of you rides" : n ? W[n] + " of you ride" : "nobody rides";
      add(null, s,
        `Each column is a day. You always take bike 1 first, then bike 2, and so on. ${hi === lo ? `Every day ${ride(hi)}.` : `On day ${w.indexOf(hi) + 1} ${ride(hi)}, on day ${w.indexOf(lo) + 1} ${lo ? "only " + W[lo] : W[0]}.`}`,
        `Each column is an hour. Machine 1 gets work first, then machine 2, and so on. ${hi === lo ? `Every hour needs ${hi}.` : `Hour ${w.indexOf(hi) + 1} is the peak: it needs ${hi}. Hour ${w.indexOf(lo) + 1} needs ${lo ? "only " + lo : "none"}.`}`);
      s.took = true;
      add([4], s,
        c ? `You take ${bikes(1, c)} for all ten days, for £${p}${c > 1 ? " each" : ""}. By the day, that would be £${DAYS * DAY}. So it's ${off}% off, but you pay the whole price, even if the bike stays in the shed.` : `You take no bike for all ten days. So each bike costs £${DAY} for every day on which one of you needs it.`,
        c ? `You commit to ${machines(1, c)} for all ten hours, for $${p}${c > 1 ? " each" : ""}. On demand, that would be $${DAYS * DAY}. So it's ${off}% off, but you pay for all the hours, even if the machine has nothing to do.` : `You commit to nothing. So each machine costs $${DAY} for every hour in which it's needed.`);
      for (const [i, { k, d, D, paid, cost, gain }] of R.entries()) {
        const was = s.od - s.total, prev = R[i - 1], same = prev && prev.d === d && prev.paid === paid, idle = DAYS - d, lost = -gain, miss = D - p; let e, m, q = null;
        s.k = k; s.total += cost; s.od += D; s.saved.push(gain);
        const now = s.od - s.total;
        if (paid && d === DAYS) { e = same ? `Bike ${k} is out every day too, and saves £${gain} again.` : `Bike ${k} is out every day. By the day, that would cost £${D}. You pay £${p}, so this bike saves £${gain}.`; m = same ? `Machine ${k} is busy in every hour too, and saves $${gain} again.` : `Machine ${k} is busy in every hour. ${od} would be $${D}. You pay $${p}, so this commitment saves $${gain}.`; }
        else if (paid && gain > 0) { e = same ? `Bike ${k} is out just as often, and saves £${gain} again.` : `Bike ${k} is out on ${day(d)}. By the day, that would cost £${D}. You pay £${p}, so it saves £${gain}, although it's in the shed on ${day(idle)}.`; m = same ? `Machine ${k} is busy just as often, and saves $${gain} again.` : `Machine ${k} is busy in ${hour(d)}. ${od} would be $${D}. You pay $${p}, so it saves $${gain}, although it's idle for ${hour(idle)}.`; }
        else if (paid && !gain) { e = same ? `Bike ${k} is out just as often: no gain and no loss again.` : `Bike ${k} is out on ${day(d)}. By the day, that would cost £${D}, and you pay £${p}. No gain and no loss.`; m = same ? `Machine ${k} is busy just as often: no gain and no loss again.` : `Machine ${k} is busy in ${hour(d)}. ${od} would be $${D}, and you pay $${p}. No gain and no loss.`; }
        else if (paid && d) { e = same ? `Bike ${k} is out just as rarely, and loses £${lost} again.` : `Bike ${k} is out on only ${day(d)}. By the day, that would cost £${D}. You pay £${p} all the same, so this bike loses £${lost}.`; m = same ? `Machine ${k} is busy just as rarely, and loses $${lost} again.` : `Machine ${k} is busy in only ${hour(d)}. ${od} would be $${D}. You pay $${p} all the same, so this commitment loses $${lost}.`; }
        else if (paid) { e = same ? `Nobody needs bike ${k} either. That's another £${p} for nothing.` : `Nobody ever needs bike ${k}. It's in the shed for all ten days, and you pay £${p} for it.`; m = same ? `Nothing needs machine ${k} either. That's another $${p} for nothing.` : `Nothing ever needs machine ${k}. It's idle for all ten hours, and you pay $${p} for it.`; }
        else if (miss > 0) { e = same ? `Bike ${k} is out just as often. Here, too, you pay £${miss} more than you have to.` : `You rent bike ${k} by the day: ${day(d)}, £${D}. The ten-day price is £${p}. So you pay £${miss} more than you have to.`; m = same ? `Machine ${k} is busy just as often. Here, too, you pay $${miss} more than you have to.` : `Machine ${k} runs on demand: ${hour(d)}, $${D}. A commitment costs $${p}. So you pay $${miss} more than you have to.`; }
        else if (!miss) { e = same ? `Bike ${k} is out just as often: the same price both ways again.` : `You rent bike ${k} by the day: ${day(d)}, £${D}. The ten-day price is £${p} too, so it makes no difference.`; m = same ? `Machine ${k} is busy just as often: the same price both ways again.` : `Machine ${k} runs on demand: ${hour(d)}, $${D}. A commitment costs $${p} too, so it makes no difference.`; }
        else { e = same ? `Bike ${k} is out just as rarely: £${D} again, and not £${p}.` : `You rent bike ${k} by the day: ${day(d)}, £${D}. That's the full price without a discount, and still less than £${p}.`; m = same ? `Machine ${k} is busy just as rarely: $${D} again, and not $${p}.` : `Machine ${k} runs on demand: ${hour(d)}, $${D}. That's the full price without a discount, and still less than $${p}.`; }
        // how the whole plan stands, where it is news
        if (was > 0 && now < 0) { e += ` Now your plan costs £${-now} more than renting by the day.`; m += ` Now your plan costs $${-now} more than running all on demand.`; }
        else if (was && !now) { e += " Now your plan costs exactly as much as renting by the day."; m += " Now your plan costs exactly as much as running all on demand."; }
        else if (same && paid && now) { e += ` So far, your plan costs £${Math.abs(now)} ${now > 0 ? "less" : "more"} than renting by the day.`; m += ` So far, your plan costs $${Math.abs(now)} ${now > 0 ? "less" : "more"} than running all on demand.`; }
        if (paid && gain > 0 && idle) q = once("idle", { q: { e: `Bike ${k} is paid for all ten days, but it's in the shed on ${day(idle)}. Was it a mistake to take it?`, c: `You pay for machine ${k} in all ten hours, but it's idle for ${hour(idle)}. Was it a mistake to commit to it?` },
          opts: [{ e: `Yes, ${day(idle)} ${idle === 1 ? "is" : "are"} paid for nothing`, c: `Yes, ${hour(idle)} ${idle === 1 ? "is" : "are"} paid for nothing` }, { e: "It costs the same both ways", c: "It costs the same both ways" }, { e: "No, it's still cheaper than by the day", c: "No, it's still cheaper than on demand" }], a: 2,
          why: { e: `${Up(day(d))} would cost £${D} by the day, and you pay £${p}. A few empty days are fine, as long as the discount is worth more.`, c: `${Up(hour(d))} would cost $${D} on demand, and you pay $${p}. A few idle hours are fine, as long as the discount is worth more.` } });
        else if (was > 0 && now < 0 && asked.loss) q = once("flip", { q: { e: `So far, your plan is £${was} cheaper than renting by the day. Now comes bike ${k}. Which one is cheaper after that?`, c: `So far, your plan is $${was} cheaper than running all on demand. Now comes machine ${k}. Which one is cheaper after that?` },
          opts: [{ e: "Renting by the day", c: "All on demand" }, { e: "Still your plan", c: "Still your plan" }, { e: "Both cost the same", c: "Both cost the same" }], a: 0,
          why: { e: `Bike ${k} costs £${p}, and by the day only £${D}. That's £${lost} more, and you were only £${was} ahead.`, c: `Machine ${k} costs $${p}, and on demand only $${D}. That's $${lost} more, and you were only $${was} ahead.` } });
        else if (paid && gain < 0 && d) q = once("loss", { q: { e: `Bike ${k} gets the same discount as every other bike: ${off}%. Does it save money${k > 1 ? " too" : ""}?`, c: `Machine ${k} gets the same discount as every other machine: ${off}%. Does it save money${k > 1 ? " too" : ""}?` },
          opts: [{ e: "Yes, as much as the others", c: "Yes, as much as the others" }, { e: "No, it makes the bill higher", c: "No, it makes the bill higher" }, { e: "It makes no difference", c: "It makes no difference" }], a: 1,
          why: { e: `It's out on ${day(d)}, and that's £${D} by the day. A discount can't help when you also pay for ${day(idle)} without a rider.`, c: `It's busy in ${hour(d)}, and that's $${D} on demand. A discount can't help when you also pay for ${hour(idle)} without work.` } });
        else if (!paid && miss > 0) q = once("miss", { q: { e: `You rent bike ${k} by the day. It's out on ${day(d)}. Would the ten-day price of £${p} be better?`, c: `Machine ${k} runs on demand and is busy in ${hour(d)}. Would a commitment for $${p} be better?` },
          opts: [{ e: idle ? `No, it's in the shed on ${day(idle)}` : "No, by the day is always cheaper", c: idle ? `No, it's idle for ${hour(idle)}` : "No, on demand is always cheaper" }, { e: "It's the same", c: "It's the same" }, { e: `Yes, £${miss} cheaper`, c: `Yes, $${miss} cheaper` }], a: 2,
          why: { e: `${Up(day(d))} cost £${D} by the day. £${p} is less${idle ? `, even with ${day(idle)} in the shed` : ""}.`, c: `${Up(hour(d))} cost $${D} on demand. $${p} is less${idle ? `, even with ${hour(idle)} without work` : ""}.` } });
        else if (!paid && miss < 0 && c) q = once("full", { q: { e: `Bike ${k} gets no discount: you rent it by the day, for £${DAY}. Would the ten-day price be better?`, c: `Machine ${k} gets no discount: it runs on demand, for $${DAY} an hour. Would a commitment be better?` },
          opts: [{ e: "Yes, a discount is always better", c: "Yes, a discount is always better" }, { e: `No, for ${day(d)} the full price is less`, c: `No, for ${hour(d)} the full price is less` }, { e: "It's the same", c: "It's the same" }], a: 1,
          why: { e: `${Up(day(d))} at the full price: £${D}. With the discount you pay £${p}, because you pay for all ten days.`, c: `${Up(hour(d))} at the full price: $${D}. With the discount you pay $${p}, because you pay for all ten hours.` } });
        add(loop, s, e, m, q);
      }
      s.k = 0; s.end = true;
      const good = R.filter(r => r.gain > 0), bad = R.filter(r => r.gain < 0), miss = R.filter(r => !r.paid && r.D > p), S = sum(good.map(r => r.gain)), L = -sum(bad.map(r => r.gain)), M = sum(miss.map(r => r.D - p)), names = (A, f) => f(A[0].k, A[A.length - 1].k), n = p / DAY;
      const why = bad.length
        ? good.length ? [`${Up(names(good, bikes))} ${good.length > 1 ? "save" : "saves"} £${S}, but ${names(bad, bikes)} ${bad.length > 1 ? "lose" : "loses"} £${L}.`, `${Up(names(good, machines))} ${good.length > 1 ? "save" : "saves"} $${S}, but ${names(bad, machines)} ${bad.length > 1 ? "lose" : "loses"} $${L}.`]
          : [`No bike is out on more than ${day(n)}, so none of them saves anything with the ten-day price.`, `No machine is busy in more than ${hour(n)}, so no commitment saves anything.`]
        : miss.length ? [`${Up(names(miss, bikes))} could save £${M} more: ${miss.length > 1 ? "they're" : "it's"} out on more than ${day(n)}.`, `${Up(names(miss, machines))} could save $${M} more: ${miss.length > 1 ? "they're" : "it's"} busy in more than ${hour(n)}.`]
        : c ? ["No other plan is cheaper: only bikes that are out often enough have the ten-day price.", "No other plan is cheaper: you commit only to machines that are busy often enough."]
        : [`No other plan is cheaper: no bike is out on more than ${day(n)}.`, `No other plan is cheaper: no machine is busy in more than ${hour(n)}.`];
      const next = bad.length || miss.length ? ["Press a bike to change your plan.", "Press a machine to change your plan."] : ["Press some squares: when is this plan wrong?", "Press some squares: when is this plan wrong?"];
      add([11], s, `${c ? `Your plan costs £${s.total}. By the day, everything would cost £${s.od}.` : `Everything by the day costs £${s.total}.`} ${why[0]} ${next[0]}`, `${c ? `Your plan costs $${s.total}. All on demand would cost $${s.od}.` : `All on demand costs $${s.total}.`} ${why[1]} ${next[1]}`);
      return [s.total, s.saved];
    },
    draw(s, { inp, code: C }) {
      const { wanted: w, commit: c, price: p } = inp, A = [], m = C ? "$" : "£", P = plans(inp), small = (k, x, y, v, cls) => ({ s: "line", k, cls, a: [x, y + 7], b: [x, y + 7], v });
      const box = (a, b, l, r) => [[l, a], [r, a], [r, b], [l, b]], done = sum(rows(inp).map(r => r.D)), mx = Math.max(done, P[c]);
      A.push(small("save", 322, 15, "saved"));
      for (let k = 1; k <= MOST; k++) {
        const y = YB - k * RH, paid = s.took && k <= c, on = s.k === k, g = s.saved[k - 1];
        if (paid) A.push({ s: "poly", k: "band" + k, cls: on ? "on" : "", fill: "var(--acsoft)", line: on ? undefined : "var(--acline)", pts: box(y + 1, y + RH - 1, X0 - 6, X0 + DAYS * CW + 2) });
        for (let d = 0; d < DAYS; d++) { const used = w[d] >= k; A.push({ s: "poly", k: `q${k}-${d}`, cls: used ? on ? "on" : "" : paid ? "wait" : "", fill: used ? paid ? "var(--acline)" : "var(--card)" : "transparent", line: used ? on ? undefined : "var(--ac)" : paid ? on ? undefined : "var(--inbd)" : "var(--pbd)", pts: box(y + 4, y + RH - 4, X0 + d * CW + 2, X0 + (d + 1) * CW - 2) }); }
        A.push({ s: "poly", k: "card" + k, tap: "b" + k, cls: on ? "on" : "", pts: box(y + .5, y + RH - .5, 0, X0 - 6), lbl: paid ? C ? `Machine ${k}: committed. Press to run it on demand` : `Bike ${k}: for all ten days. Press to rent it by the day` : C ? `Machine ${k}: on demand. Press to commit to it` : `Bike ${k}: by the day. Press to take it for all ten days` });
        A.push({ s: "pic", k: "pic" + k, pic: C ? "server" : "bike", x: 14, y: y + RH / 2, r: 20 }, { s: "text", k: "no" + k, x: 33, y: y + RH / 2, v: k });
        if (g !== undefined) A.push({ s: "text", k: "g" + k, x: 322, y: y + RH / 2, v: `${less(g)}${m}${Math.abs(g)}` });
      }
      A.push(small("day", 24, YB + 12, C ? "hour" : "day")); for (let d = 0; d < DAYS; d++) A.push(small("d" + d, X0 + (d + .5) * CW, YB + 12, d + 1));
      const r = rows(inp)[s.saved.length - 1], now = [["commit", c]].concat(r ? [["machine", r.k], ["hours", r.d], ["on_demand", r.D], ["price", r.cost]] : [], s.took ? [["total", s.total], ["saved", `[${s.saved.join(", ")}]`]] : []);
      return [
        { t: "scene", k: "plan", h: YB + 18 + 14, mw: 480, x: [0, 346], y: [0, YB + 18], down: true, tap: true, shapes: A, can: C ? "Press a machine or a square" : "Press a bike or a square", cap: s.took && c ? c < Math.max(...w) ? C ? "Full: committed. Empty: on demand. Dashed: idle" : "Full: ten days. Empty: by the day. Dashed: unused" : C ? "Full: it's busy. Dashed: you pay, but it's idle" : "Full: it's out. Dashed: you pay, but it's in the shed" : C ? "How many machines are needed in each hour" : "How many of you want a bike on each day", alt: C ? "Machines needed in each hour" : "Bikes needed on each day" },
        { t: "bars", k: "race", max: mx, items: [{ k: "plan", n: "Your plan", v: s.total, show: m + s.total, cls: "on" }, { k: "od", n: C ? "On demand" : "By the day", v: s.od, show: m + s.od }] },
        C ? { t: "vars", k: "now", more: true, items: now } : null,
        { t: "bars", k: "all", more: true, max: Math.max(...P), cap: C ? "The bill for every value of commit" : "What each plan costs in the end", items: P.map((v, k) => ({ k, n: C ? `commit = ${k}` : k === 1 ? "1 bike" : k + " bikes", v, show: m + v, cls: k === c ? "on" : "" })) },
      ];
    },
    tap(k, s, inp, xy) {
      if (k[0] === "b") { const n = +k.slice(1); inp.commit = n <= inp.commit ? n - 1 : n; return { inp }; }
      const d = Math.floor((xy[0] - X0) / CW), n = Math.ceil((YB - xy[1]) / RH); if (d < 0 || d >= DAYS || n < 1 || n > MOST) return null;
      inp.wanted[d] = inp.wanted[d] === n ? n - 1 : n; return { inp };
    },
    goals: [
      { n: { e: "Find the plan with the lowest bill", c: "Find the commitment with the lowest bill" }, ok: x => x.end && x.inp.commit > 0 && x.result[0] === Math.min(...plans(x.inp)) && x.result[0] < plans(x.inp)[0], by: { inp: { wanted: [4, 4, 1, 4, 6, 4, 2, 4, 1, 4], commit: 4, price: 60 } } },
      { n: { e: "On average, three or more of you ride. And still no bike is worth £60 for all ten days", c: "On average, 3 or more machines are needed. And still none is worth a commitment for $60" }, ok: x => x.end && x.inp.price === 60 && sum(x.inp.wanted) >= 3 * DAYS && out(x.inp.wanted, 1) * DAY <= 60, by: { inp: { wanted: [6, 6, 0, 6, 0, 0, 6, 0, 6, 0], commit: 0, price: 60 } } },
      { n: { e: "On one day nobody rides. And still all six bikes are worth the ten-day price", c: "In one hour no machine is needed. And still all 6 are worth a commitment" }, ok: x => x.end && x.inp.wanted.includes(0) && out(x.inp.wanted, MOST) * DAY > x.inp.price, by: { inp: { wanted: [6, 6, 0, 6, 6, 6, 2, 6, 6, 6], commit: 6, price: 60 } } },
    ],
    think: ["First give back what nobody uses. A discount on something useless is still money for nothing.", "Then ask for each single machine: <b>in how many of a hundred hours is it busy?</b> With 40% off, it must be more than 60. The average of the whole group doesn't answer that.", "Stay a bit below the cheapest number. A commitment lasts for a year or longer, and nobody knows how much you'll need next year. You can always add more."],
    life: ["A monthly ticket for the bus: it's cheaper only if you travel often enough. In a month with two weeks of holiday, single tickets may win.", "A card for the swimming pool costs as much as ten visits. Great if you go every week. After three visits, each one was expensive.", "The big pack of yoghurt is cheaper for each cup, until half of it goes off in the fridge."],
    map: [["A bike", "A machine"], [`£${DAY} for one day`, "The on-demand price, <code>HOUR</code>"], ["One price for all ten days, used or not", "A commitment: a savings plan or a reserved instance, <code>FIXED</code>"], ["The bikes that you take for all ten days", "<code>commit</code>"], ["The days on which a bike is out", "<code>hours</code>: how often this machine is busy"], ["A paid bike in the shed", "An unused commitment"], ["What a bike saves or loses", "<code>on_demand - price</code>"]],
    limit: "The prices are invented, and here you know in advance what every day brings. A company has to guess, and it usually commits for one or three years, not for ten hours. \"Machine 5\" only means the fifth one that's needed at the same moment, not a certain computer. And a savings plan is a promise to spend a certain amount per hour, not to use a number of machines. The question stays the same: is each part of it used often enough?",
    py: ({ wanted, commit }) => `bill([${wanted.join(", ")}], ${commit})`,
  });
})();
// ==== cloud.terraform ====
// What a plan says about one edit: some values can be changed in place, others mean "destroy it and create a new one", also for what depends on it, and the data is lost. Everyday: a garden made from a list, a pond with frogs and a gardener who leaves a note before she starts.
(() => {
  const N = 4, G = 98, CX = [74, 272], DEEP = [26, 48];
  const co = t => `<code>${t}</code>`, opt = (...L) => L.map(([e, c]) => ({ e, c }));
  const PE = ["in the shade", "in the sun"], PC = ["north", "south"], DE = ["40 cm", "80 cm"], DC = ["small", "large"];
  // what is done in the demonstration: lines are changed, "go" is the yes. With the protected pond there is no yes to a new one
  const STORY = { deeper: ["depth", "go", "place", "go", "wait"], back: ["place", "go", "place", "go", "wait"], both: ["both", "go", "wait"] }, STOPPED = { deeper: ["depth", "go", "place"], back: ["place", "place"], both: ["both"] };
  const script = inp => (inp.keep === "yes" ? STOPPED : STORY)[inp.edits];
  const once = (s, k, q) => s.asked[k] ? null : (s.asked[k] = 1, q), idle = s => !!s.todo && s.todo.pond === "no change";

  // the real thing: compare the list with the garden, line by line
  function plan(s) {
    const P = s.have.pond, np = s.want.p !== P.p, nd = s.want.d !== P.d;
    s.stop = np && s.keep; s.todo = s.stop ? null : { pond: np ? "replace" : nd ? "update" : "no change", bridge: np ? "replace" : "no change" }; s.shown = 2;
  }
  const DB = { "no change": [4, 5, 6, 7, 8, 10, 11], update: [4, 5, 6, 7, 8, 10, 12, 13], replace: [4, 5, 6, 7, 8, 10, 12, 14, 17], stop: [4, 5, 6, 7, 8, 10, 12, 14, 15] };
  const LINK = { "no change": [5, 6, 7, 8, 10, 11, 5, 18], replace: [5, 6, 7, 8, 9, 10, 12, 14, 17, 5, 18] }, linesOf = s => s.stop ? DB.stop : [...DB[s.todo.pond], ...LINK[s.todo.bridge]];

  // a line of the list is changed, and Hanna writes a new note
  function edit(s, k, add) {
    const demo = !s.own, both = k === "both", key = k === "keep"; s.now = null; s.hop = 0;
    if (key) s.keep = !s.keep; else { if (k !== "depth") s.want.p = 1 - s.want.p; if (k !== "place") s.want.d = 1 - s.want.d; s.edits++; }
    plan(s); s.out.push(s.stop ? "error: db must not be destroyed" : { db: s.todo.pond, link: s.todo.bridge });
    const { p, d } = s.want, H = s.have.pond, L = linesOf(s), deeper = d > H.d;
    if (s.stop) return add(L, s, `To have the pond ${PE[p]}, Hanna would have to remove the old one. But your list says: never. So her note says: stop, I'm doing nothing at all.`,
      `For another region, ${co("db")} would have to be destroyed. But it's in ${co("protected")}, so ${co("plan")} ends with an error, and nothing at all is changed.`,
      demo ? once(s, "stop", { q: { e: `You'd like the pond in the sun${both ? ", and twice as deep" : ""}. But there's also the line: never remove it. What will be on Hanna's note?`, c: `${co("region")} is ${both ? `new, ${co("size")} is new` : "new"}, and ${co("db")} is in ${co("protected")}. What does ${co("plan")} say?` },
        opts: opt(["Stop: I'm not doing anything", "An error, and nothing is changed"], both ? ["I dig deeper, and it stays in the shade", "update: only size is changed"] : ["I dig a second pond, and the old one stays", "create: a second database next to it"], ["I dig a new pond: your newest wish counts", "replace: the newest value counts"]), a: 0,
        why: { e: "Hanna would have to break one line to follow the other. So she does nothing, and lets you decide.", c: "One line asks for a new database, the other one forbids it. The error leaves the decision to you, before anything has happened." } }) : null);
    if (idle(s)) return key ? add(L, s, s.keep ? "The line is on your list again: never remove the pond. Hanna has nothing to do today, but from now on she'll stick to it." : "You cross out the line. Nothing happens today, but from now on Hanna may remove the pond, if your list asks for a new one.",
      s.keep ? `${co("db")} is in ${co("protected")} again. In Terraform, that's a line in the resource's ${co("lifecycle")} block: ${co("prevent_destroy = true")}. It changes nothing today.` : `${co("db")} isn't in ${co("protected")} any more. Nothing happens today, but from now on a plan may destroy it.`)
      : add(L, s, `Your list is just like the garden again, so there's nothing to do. ${demo ? "And without a yes from you, nothing had happened yet." : "It doesn't matter how often you've changed your mind: only the difference counts."}`,
        `${co("files")} and ${co("real")} agree again, so there's nothing to do. ${demo ? "And before an apply, nothing had happened yet." : "It doesn't matter how often you've edited: only the difference counts."}`);
    if (s.todo.pond === "update") return add(L, s, `A pond can be made ${deeper ? "deeper" : "less deep"} where it is. So Hanna's note says: ${deeper ? "dig deeper" : "make it less deep"}. ${demo ? "The bridge stays as it is, and nothing is removed." : "Nothing is removed, however much work it is."}`,
      `${co("plan")} finds one difference: ${co("size")}. That isn't in ${co("FORCES_REPLACEMENT")}, so ${co("db")} is changed in place. ${demo ? `${co("link")} stays as it is.` : "Nothing is destroyed."}`,
      demo ? once(s, "deep", { q: { e: "You cross out 40 cm and write 80 cm. Twice as deep: that's a lot of digging. What will be on Hanna's note?", c: `${co("size")} was ${co('"small"')}, and now it's ${co('"large"')}. That's a big step. What does ${co("plan")} say?` },
        opts: opt(["I fill it with earth, and dig a new one", "replace: destroy it, and create a new one"], ["I dig the pond deeper", "update: change it in place"], ["That's too much work for one day", "error: that's too big a step"]), a: 1,
        why: { e: "How much work it is doesn't matter. A pond can get deeper where it is, so it stays, and the frogs can stay, too.", c: "How big the step is doesn't matter. The same database can run on a bigger machine, so it stays, and its data stays, too." } }) : null);
    // from here on, there has to be a new pond
    if (!demo) return add(L, s, `${key ? "Without that line, the note says" : "The note says"}: a new pond ${PE[p]}, and a new bridge. ${H.n && !s.bucket ? "So far, it's only a note: the frogs are still in the old pond." : s.bucket ? "This time, the frogs are safe in the bucket." : "There are no frogs in the pond now."}`,
      `${key ? `Now that ${co("db")} isn't protected any more, ${co("region")}` : co("region")} forces a replacement, and ${co("link")} goes with it. ${H.n && !s.bucket ? `Nothing has happened yet: it's only a plan, and the ${N} orders are still in the old database.` : s.bucket ? "This time, you have a backup." : "There's no data in the database now."}`);
    const back = s.moves > 0; s.shown = 1;
    add(DB.replace, s, back ? "You want the old place again. But the old pond isn't there any more, so the note says once more: fill this one with earth, and dig a new one." : `Nobody can push a hole through a garden. So the note says: fill the pond with earth, and dig a new one in the sun. ${both ? "Deeper alone would have done no harm." : "One new word, and a whole new pond."}`,
      back ? `${co("region")} is ${co(`"${PC[p]}"`)} again. For ${co("plan")}, that's a change like any other: ${co("replace")}. It doesn't know what was in that region before.` : `${co("region")} is in ${co("FORCES_REPLACEMENT")}: a database can't move to another region. ${both ? `So ${co("plan")} says ${co("replace")}, although ${co("size")} alone could change in place.` : `So one new word is enough, and ${co("plan")} says ${co("replace")}.`}`,
      once(s, "place", { q: { e: `${both ? "You change two lines at once: in the sun, and 80 cm deep." : `${s.goes ? "Next, you'd like" : "You'd like"} the pond in the sun. That's only one new word.`} What will be on Hanna's note?`, c: `${both ? `Two values are new: ${co("region")} is ${co('"south"')}, and ${co("size")} is ${co('"large"')}.` : `${co("region")} was ${co('"north"')}, and now it's ${co('"south"')}. That's only one new word.`} What does ${co("plan")} say?` },
        opts: opt(["I push the pond over into the sun", "update: move it to the other region"], ["I dig a second pond, and the old one stays", "create: a second database in the south"], ["I fill it with earth, and dig a new one", "replace: destroy it, and create a new one"]), a: 2,
        why: { e: "Nobody can move a hole. And there's only one pond on your list, so the old one can't stay.", c: "A database can't move to another region. And there's only one db in the files, so the old one can't stay." } }));
    s.shown = 2;
    add(LINK.replace, s, back ? "And the bridge is removed once more, because it stands over the pond that is removed." : `The bridge was built over the old pond, so it's removed, too. Look at the last line of the note: two things are removed${both ? "." : ", for one new word."}`,
      back ? `And ${co("link")} is replaced once more, because it's tied to the database that is destroyed.` : `${co("link")} is tied to the id of the old database, so it's replaced, too. Look at the last line of the plan: 2 to destroy${both ? "." : ", for one new word."}`,
      once(s, "bridge", { q: { e: "Your line about the stone bridge is still the same. What does the note say about the bridge?", c: `${co("link.to")} is the id of ${co("db")}, and ${co("to")} is in ${co("FORCES_REPLACEMENT")}. In ${co("files")}, nothing has changed for ${co("link")}. What does ${co("plan")} say about it?` },
        opts: opt(["Nothing, because its line hasn't changed", "no change: its values are the same"], ["I remove it, and build a new one", "replace: destroy it, and create a new one"], ["I carry it over to the new pond", "update: it gets the new id in place"]), a: 1,
        why: { e: "The line says \"over the pond\", and that pond is removed. The bridge is made of stone, so nobody can carry it over.", c: `${co("to")} stands for the id of the database. A new database has a new id, and ${co("to")} can't change in place either.` } }));
  }

  // "Yes, do it"
  function go(s, add) {
    const P = s.have.pond, { p, d } = s.want, n = P.n, first = !s.own && !s.moves, demo = !s.own, lost = n > 0 && !s.bucket; s.goes++; s.edits = 0;
    const done = now => { plan(s); s.now = now; s.out.push([PC[p], DC[d], s.have.pond.n]); };
    if (s.todo.pond === "update") {
      const deeper = d > P.d; P.d = d; done("pond");
      return add([21, 22, 21, 22, 21, 24, 25, 27, 24, 25, 27], s, `${demo ? "You say yes. " : ""}Hanna ${deeper ? "digs all day" : "puts some earth back into the pond"}${lost ? ", and the frogs wait in the grass. In the evening, all four are back in the water." : s.bucket ? ", and the frogs are safe in the bucket." : ". There are no frogs that could mind."}`,
        `${co("apply")} changes the size of the database that is there. It may have to restart${n ? `, but its ${n} orders stay in it.` : ". There's no data in it now."}`);
    }
    // what is removed comes first, the bridge before the pond. Then the new pond, and the bridge last
    s.now = "bridge"; s.have.bridge = null;
    if (first) add([21, 22, 23], s, "You don't read the note to the end, and say yes. The bridge is removed first, because it stands on the edge of the pond.", `You don't read the plan to the end, and say yes. ${co("apply")} goes through the names backwards: ${co("link")} needs ${co("db")}, so it's destroyed first.`);
    s.now = "pond"; s.have.pond = null; s.hop = lost ? P.p + 1 : 0;
    add(first ? [21, 22, 23] : [21, 22, 23, 21, 22, 23], s,
      first ? "Then Hanna fills the pond with earth, and the frogs hop away. Nobody has thought of them, because they aren't on your list." : `First the bridge is removed. Then Hanna fills the pond with earth${lost ? ", and all four frogs hop away." : s.bucket ? ". There's nobody in it: the frogs are in the bucket." : ". There was nobody in it."}`,
      first ? `${co('del real["db"]')} destroys the database, and its ${n} orders with it. The plan didn't say a word about them, because they aren't in your files.` : `First ${co("link")} is destroyed, then ${co("db")}${lost ? `, and all ${n} orders with it.` : s.bucket ? ", and its orders with it. But there's a backup." : ". There was no data in it."}`);
    s.hop = 0; s.have.pond = { p, d, n: 0 }; s.moved = s.moved || s.bucket > 0; s.moves++;
    if (first) add([21, 24, 25, 26, 27], s, `Now Hanna digs the new pond, exactly like your list: ${PE[p]}, ${DE[d]} deep. There's water in it, and nothing else.`, `Then ${co("db")} is created, exactly as in ${co("files")}: ${PC[p]}, ${DC[d]}. ${co("data")} is 0, because a new database is empty.`);
    s.have.bridge = { p }; done(first ? "bridge" : "pond");
    add(first ? [24, 25, 26, 27] : [21, 24, 25, 26, 27, 24, 25, 26, 27], s,
      first ? "The bridge comes last, because it needs the pond. Everything is just like your list now, and the frogs are gone." : demo ? "Everything is as it was at the start: the same list, the same place, the same depth. Only the frogs aren't back. Your list can't bring back what was never on it."
        : `Then she digs the new pond ${PE[p]}, and the bridge comes last. ${lost ? "Everything is just like your list, and the frogs are gone." : s.bucket ? "The pond is empty, but you still have the bucket." : "Everything is just like your list."}`,
      first ? `${co("link")} comes last, because it needs the new id. Now ${co("real")} is just like ${co("files")}, there was no error, and the orders are gone.` : demo ? "Everything is as it was at the start: the same files, the same region, the same size. Only the orders aren't back. Your files can't bring back what was never in them."
        : `Then ${co("db")} is created in the ${PC[p]}, and ${co("link")} comes last. ${lost ? `${co("real")} is just like ${co("files")}, and the orders are gone.` : s.bucket ? "The database is empty, but you still have the backup." : `${co("real")} is just like ${co("files")}.`}`);
  }

  // what Hanna doesn't do: catch the frogs, let them out again, wait for new ones
  function frogs(s, k, add) {
    const P = s.have.pond, demo = !s.own; s.now = null; s.hop = 0; s.out.push(k);
    if (k === "bucket") { s.bucket = P.n; s.moved = false; return add(null, s, "You catch all four frogs and put them into a bucket of water. Hanna wouldn't do that for you, because there are no frogs on your list.", `You make a backup: a copy of the ${P.n} orders, kept in another place. The tool wouldn't do that for you, because there are no orders in your files.`); }
    if (k === "back") {
      const m = s.moved; P.n = s.bucket; s.bucket = 0; s.kept = s.kept || m; s.moved = false;
      return add(null, s, m ? "You tip the bucket into the new pond, and all four frogs swim out. A new pond, and the same old frogs." : "You let all four frogs swim again. It's still the same pond, so this time they didn't need the bucket.", m ? `You load the backup into the new database, and all ${P.n} orders are there. A new database, with the old data.` : `It's still the same database, and all ${P.n} orders are in it. So this time you didn't need the backup.`);
    }
    P.n = N;
    add(null, s, demo ? `Two years later, four new frogs are in the pond. ${P.p ? "But the water has turned green. Your turn: move it back into the shade" : "Your turn: move it into the sun"}, and this time keep the frogs.` : "Two years go by. One frog after the other finds the pond, and now there are four again.",
      demo ? `After a while, there are ${N} new orders in the database. Your turn: move it ${P.p ? "back to the north" : "to the south"}, and this time keep the data.` : `The shop goes on, and after a while there are ${N} orders in the database again. The old ones are still lost.`);
  }
  const press = (s, k, add) => k === "go" ? go(s, add) : k === "bucket" || k === "back" || k === "wait" ? frogs(s, k, add) : edit(s, k, add);

  // ---------- drawing ----------
  // the outline of several ellipses [x, y, rx, ry] that overlap, seen from the middle
  const outline = (L, n) => Array.from({ length: n }, (_, i) => { const t = i / n * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t); let r = 0; for (const [x, y, a, b] of L) { const A = c * c / a / a + s * s / b / b, B = x * c / a / a + y * s / b / b, D = B * B - A * (x * x / a / a + y * y / b / b - 1); if (D >= 0) r = Math.max(r, (B + Math.sqrt(D)) / A); } return [r * c, r * s]; });
  const CROWN = outline([[-38, 6, 22, 17], [-16, -7, 24, 18], [14, -8, 24, 18], [38, 3, 22, 18], [10, 9, 30, 15], [-16, 10, 26, 14]], 72);
  // a frog's face in one line: head and eyes, a dot in each eye, and a mouth from cheek to cheek
  const MOUTH = [[11.4, 3], [6, 6.4], [0, 7.4], [-6, 6.4], [-11.4, 3]], FROG = outline([[0, 3, 12, 8.6], [-6.8, -5, 4.6, 4.6], [6.8, -5, 4.6, 4.6]], 40).flatMap((p, i, L) => { const near = x => L.reduce((m, q, j) => q[1] < 0 && Math.abs(q[0] - x) < Math.abs(L[m][0] - x) ? j : m, 0); return i === near(6.8) || i === near(-6.8) ? [p, [p[0], -5.4], p] : [p]; }).concat([[12, 2]], MOUTH, MOUTH.slice().reverse());
  const HALF = 54, arch = (t, up) => G - up - 25 * (1 - (t / 64) ** 2), span = Array.from({ length: 13 }, (_, i) => -64 + i * 128 / 12), deck = c => [...span.map(t => [c + t, arch(t, 0)]), ...span.slice().reverse().map(t => [c + t, arch(t, 7)])], hole = (c, d, y = 0, w = 0) => [[c - HALF + w, G + y], [c - HALF + 13, G + DEEP[d]], [c + HALF - 13, G + DEEP[d]], [c + HALF - w, G + y]];
  function scene(s, C) {
    const sh = [], poly = (k, pts, o = {}) => sh.push({ s: "poly", k, pts, ...o }), word = (k, x, y, v) => sh.push({ s: "text", k, x, y, v }), P = s.have.pond, B = s.have.bridge, T = s.todo || {}, W = s.want, n = P ? s.bucket && !C ? 0 : P.n : 0;
    // what the note says: this one is removed, and there a new one comes
    const anew = s.shown > 0 && T.pond === "replace", goes = anew && P && P.p !== W.p, comes = anew && !P || goes, bnew = s.shown > 1 && T.bridge === "replace", bgoes = bnew && B && B.p !== W.p, bcomes = bnew && (!B || bgoes);
    if (C) {
      const Z = [2, 212], M = [68, 278];
      for (const i of [0, 1]) { poly("z" + i, [[Z[i], 42], [Z[i] + 132, 42], [Z[i] + 132, 152], [Z[i], 152]], { fill: "var(--card)", line: "var(--inbd)" }); word("zt" + i, M[i], 52, PC[i]); }
      if (B) sh.push({ s: "line", k: "link", a: [173, 38], b: [M[B.p], 68], cls: bgoes ? "bad" : s.now === "bridge" ? "on" : "" });
      if (bcomes) sh.push({ s: "line", k: "link2", a: [173, 38], b: [M[W.p], 68], cls: "wait" });
      if (P) { sh.push({ s: "pic", k: "db" + P.p, x: M[P.p], y: 99, r: P.d ? 58 : 40, pic: "database", cls: goes ? "bad" : s.now === "pond" ? "on" : "" }); word("dbn", M[P.p], 141, `${DC[P.d]}, ${n} orders`); }
      if (comes) { const z = W.d ? 34 : 25; poly("new", [[M[W.p] - z, 99 - z], [M[W.p] + z, 99 - z], [M[W.p] + z, 99 + z], [M[W.p] - z, 99 + z]], { cls: "wait", fill: "transparent" }); word("newt", M[W.p], 99, "new"); }
      sh.push({ s: "pic", k: "shop", x: 173, y: 19, r: 36, pic: "server" }); word("shopt", 214, 19, "shop"); word("linkt", 173, 60, "link");
      if (s.bucket) { sh.push({ s: "pic", k: "bucket", x: 173, y: 99, r: 32, pic: "disk", cls: "ok" }); word("bt", 173, 129, "backup"); word("bn", 173, 142, `${s.bucket} orders`); }
      return { sh, h: 166 };
    }
    // the garden: a tree on the left, the sun on the right, and a cut through the ground
    poly("trunk", [[6, G], [11, 34], [21, 34], [24, G]], { fill: "var(--acline)", line: "var(--mute)" });
    poly("crown", CROWN.map(([x, y]) => [66 + x, 26 + y]), { fill: "var(--okbg)", line: "var(--ok)" });
    [[34, 28], [54, 38], [66, 16], [82, 32], [102, 24]].forEach(([x, y], i) => sh.push({ s: "dot", k: "leaf" + i, x, y, r: 3.2, fill: "var(--ok)", line: "transparent" }));
    sh.push({ s: "pic", k: "sun", x: 312, y: 24, r: 48, pic: "sun" });
    poly("earth", [[0, G], ...(P ? hole(CX[P.p], P.d) : []), [346, G], [346, G + 63], [0, G + 63]], { fill: "var(--plane)", line: "transparent" });
    if (P) poly("water" + P.p, hole(CX[P.p], P.d, 3, 1.5), { fill: "var(--acline)", cls: goes ? "bad" : s.now === "pond" ? "on" : "", ...(goes || s.now === "pond" ? {} : { line: "var(--ac)" }) });
    (P ? [[0, CX[P.p] - HALF], [CX[P.p] + HALF, 346]] : [[0, 173], [173, 346]]).forEach(([a, b], i) => sh.push({ s: "line", k: "grass" + i, a: [a, G], b: [b, G], line: "var(--ok)" }));
    if (comes) { poly("newpond", hole(CX[W.p], W.d), { cls: "wait", fill: "transparent" }); word("newt", CX[W.p], G + 15, "new pond"); }
    if (P && T.pond === "update" && s.shown) poly("deeper", hole(CX[P.p], W.d, 3, 1.5), { cls: "wait", open: true });
    if (B) poly("bridge" + B.p, deck(CX[B.p]), { fill: "var(--card)", cls: bgoes ? "bad" : s.now === "bridge" ? "on" : "", ...(bgoes || s.now === "bridge" ? {} : { line: "var(--mute)" }) });
    if (bcomes) poly("newbridge", deck(CX[W.p]), { cls: "wait", fill: "transparent" });
    sh.push({ s: "pic", k: "hanna", x: 159, y: G - 19, r: 38, pic: "worker" }); word("hn", 159, G - 47, "Hanna");
    const frog = (i, x, y) => poly("f" + i, FROG.map(([a, b]) => [x + a, y + b]), { fill: "color-mix(in srgb,var(--ok) 55%,var(--card))", line: "var(--ink)" });
    if (s.hop) for (let i = 0; i < N; i++) frog(i, s.hop === 1 ? 16 + i * 27 : 330 - i * 27, G - 14 - (i % 2 ? 17 : 0));
    else for (let i = 0; i < n; i++) frog(i, CX[P.p] + (i - 1.5) * 24.5, G + (i % 3 ? 12 : 8));
    if (s.bucket) { for (let i = 0; i < s.bucket; i++) frog(i, 194, G - 31); sh.push({ s: "pic", k: "bucket", x: 194, y: G - 14, r: 31, pic: "bucket" }); word("bn", 192, G + 12, "4 frogs"); }
    word("in0", CX[0], G + 56, "shade"); word("in1", CX[1], G + 56, "sun");
    return { sh, h: G + 63 + 14 };
  }
  const end = s => { const P = s.have.pond; return [{ region: PC[P.p], size: DC[P.d], data: P.n }, s.bucket]; };

  PLAY({
    id: "cloud.terraform",
    name: ({ edits, keep }) => ({ e: keep === "yes" ? "One line on the list. Why does it save the pond?" : edits === "both" ? "Two words have changed. Which one costs you the frogs?" : "Only one word has changed. Why are the frogs gone?", c: "The plan: change it in place, or destroy and create?" }),
    story: { e: "Hanna makes your garden exactly like the list in the shed. Before she starts, she leaves a note: what she's going to do.", c: "Files say how the cloud should be. A tool compares them with what is there, and makes a plan before it changes anything." },
    task: ({ edits, keep }) => keep === "yes" ? { e: "See how one line on the list saves the pond. Then move it all the same, and keep the frogs.", c: "See how one line saves the database. Then move it all the same, and keep its orders." }
      : edits === "back" ? { e: "See what comes back with the old list, and what doesn't. Then move the pond, and keep the frogs.", c: "See what comes back with the old files, and what doesn't. Then move the database, and keep its orders." }
      : edits === "both" ? { e: "Find out which of the two words costs you the frogs. Then move the pond back, and keep them all.", c: "Find out which of the two values forces a replacement. Then move the database back, and keep its orders." }
        : { e: "See what one new word does to the garden. Then move the pond back, and keep all the frogs.", c: "See what one new word does. Then move the database back, and keep all its orders." },
    press: { e: "Press a line to change your list. Hanna writes a new note, but she only starts when you say yes.", c: "Press a line to change your files. You get a new plan, but nothing happens before you apply it." },
    watch: { e: "Hanna's note. What can she change where it is, and what does she have to remove?", c: "The plan. What is changed in place, and what is destroyed?" },
    got: ({ keep }) => keep === "yes" ? { e: "One line on the list has saved the pond: the note said stop, and nothing happened. Without it, one new word would have been enough. A pond can't be moved, so the old one would have been removed.", c: "One line has saved the database: the plan ended with an error, and nothing was changed. Without it, one new word would have been enough. A region can't change in place, so the database would be gone." }
      : { e: "A small edit can be a big job. What can't be changed where it is, is removed, and so is what's built on it. A new one is made from the list. But nobody had written the frogs on it.", c: "A small edit can be a big change. What can't be changed in place is destroyed, and so is what depends on it. A new one is created from your files. But the data was never in them." },
    quiz: { q: { e: "A friend didn't read the note, and now his frogs are gone. He finds his old list, and has the whole garden made like that again. What does he get?", c: "A database was replaced, and its data is gone. You apply the old version of your files. What do you get?" },
      opts: [{ e: "The old garden, with all the frogs", c: "The old setup, with all the data" }, { e: "The old garden, with an empty pond", c: "The old setup, with an empty database" }, { e: "The old garden, next to the new one", c: "The old setup, next to the new one" }], a: 1,
      why: { e: "The list says where the pond is, and how deep. It never said who lives in it. So the pond can be made again, but not the frogs.", c: "The files say how things are set up. What was in the database was never part of them. For that you need a backup, made before the apply." } },
    start: { edits: "deeper", keep: "no" },
    inputs: [
      { k: "edits", n: { e: "What you change", c: "Your changes" }, t: "pick", opts: [["deeper", { e: "deeper, then into the sun", c: "size, then region" }], ["back", { e: "into the sun, then back", c: "region, then back" }], ["both", { e: "both at once", c: "both at once" }]] },
      { k: "keep", n: { e: "The line: never remove the pond", c: "protected" }, t: "pick", opts: [["no", { e: "not on the list", c: "nothing" }], ["yes", { e: "on the list", c: "db" }]] },
    ],
    restart: true,
    tries: [
      { n: { e: "Into the sun, and back again", c: "To the south, and back again" }, inp: { edits: "back", keep: "no" } },
      { n: { e: "One more line: never remove the pond", c: "With a protected database" }, inp: { edits: "deeper", keep: "yes" } },
      { n: { e: "Both changes on one note", c: "Both changes in one plan" }, inp: { edits: "both", keep: "no" } },
    ],
    random: r => ({ edits: ["deeper", "back", "both"][Math.floor(r() * 3)], keep: r() < .6 ? "no" : "yes" }),
    hint: { e: "Each choice tells the story from the beginning. Afterwards, go on by yourself: press a line of the list.", c: "Each choice starts from the beginning. Afterwards, go on by yourself: press a line of the files." },
    code: `FORCES_REPLACEMENT = {"region", "to"}

def plan(files, real, protected):
    todo = {}
    for name, want in files.items():  # db, then link
        have = real[name]
        changed = {k for k in want if want[k] != have[k]}
        if todo.get(want.get("to")) == "replace":
            changed.add("to")         # a new db has a new id
        if not changed:
            todo[name] = "no change"
        elif not changed & FORCES_REPLACEMENT:
            todo[name] = "update"
        elif name in protected:
            return f"error: {name} must not be destroyed"
        else:
            todo[name] = "replace"
    return todo

def apply(files, real, todo):
    for name in reversed(files):      # link, then db
        if todo[name] == "replace":
            del real[name]            # and all its data
    for name, want in files.items():
        if name not in real:
            real[name] = {"data": 0}  # new, and empty
        real[name].update(want)`,
    run(inp, add) {
      const s = { want: { p: 0, d: 0 }, have: { pond: { p: 0, d: 0, n: N }, bridge: { p: 0 } }, line: inp.keep === "yes", keep: inp.keep === "yes", stop: false, todo: null, shown: 2, bucket: 0, hop: 0, now: null, moves: 0, goes: 0, edits: 0, moved: false, kept: false, own: false, mine: false, asked: {}, out: [] };
      plan(s);
      add(null, s, s.keep ? "The garden is just like your list, and one line says: never remove the pond. The four frogs aren't on the list. They came by themselves, over two years." : "The garden is just like your list. Only the four frogs aren't on it. They came by themselves, one after the other, over two years.",
        `${co("files")} says how things should be, and ${co("real")} is what's there: they agree${s.keep ? `, and ${co("db")} is protected` : ""}. Only ${co("data")} isn't in the files: the ${N} orders came later, from customers.`);
      for (const k of script(inp)) press(s, k, add);
      s.own = true; s.edits = 0;
      if (s.line) add(null, s, `All four frogs are still there, thanks to one line. Your turn: ${s.stop ? "cross it out, and find a way to move the pond without losing them" : "move the pond into the sun all the same, without losing them"}.`, `All ${N} orders are still there, thanks to one line. Your turn: ${s.stop ? "take db out of protected, and find a way to move it without losing them" : "move the database to the south all the same, without losing them"}.`);
      return [s.out, ...end(s)];
    },
    acts: s => [
      { k: "go", n: { e: "Yes, do it", c: "apply" }, ic: "check", off: s.stop || idle(s) },
      s.bucket ? { k: "back", n: { e: "Let them out", c: "Load backup" }, ic: "upload" } : s.have.pond.n ? { k: "bucket", n: { e: "Catch the frogs", c: "Make backup" }, ic: "download" } : { k: "wait", n: { e: "Wait two years", c: "Wait for orders" }, ic: "clock" },
    ],
    act(s, k, add, inp, { skipped }) {
      // pressed before the last run had finished playing: it was played to its end first, and the first sentence says so
      let pre = !skipped ? ["", ""] : s.mine ? ["First, Hanna finished her work. ", "First, the apply was finished. "] : ["The story was told to its end first. ", "The example was played to its end first. "]; s.own = s.mine = true;
      press(s, k, (l, st, e, c, q) => { add(l, st, pre[0] + e, pre[1] + c, q); pre = ["", ""]; });
    },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const { sh, h } = scene(s, C), T = s.todo || {}, W = s.want, H = s.have.pond, wait = s.shown < 2, new1 = T.pond === "replace", same = C ? "no change" : "as it is", anew = C ? "-/+ replace" : "make a new one";
      const row = (k, v, sub, cls, tap, lbl, pic) => ({ k, v, sub, cls, ...(C ? {} : { pic }), ...(tap ? { tap: k, lbl: `${v}${sub ? ", " + sub : ""}. ${lbl}` } : {}) });
      const items = [
        row("place", C ? `db.region = "${PC[W.p]}"` : `Pond: ${PE[W.p]}`, s.stop ? C ? "not allowed" : "not allowed" : new1 ? anew : same, s.stop || new1 ? "bad" : "", true, C ? `Change it to ${PC[1 - W.p]}` : `Change it to: ${PE[1 - W.p]}`, "lake"),
        row("depth", C ? `db.size = "${DC[W.d]}"` : `Pond: ${DE[W.d]} deep`, s.stop ? H.d !== W.d ? "not done" : same : T.pond === "update" ? C ? "~ update" : W.d ? "dig deeper" : "make it less deep" : new1 ? "in the new one" : same, T.pond === "update" ? "ok" : "", true, C ? `Change it to ${DC[1 - W.d]}` : `Change it to: ${DE[1 - W.d]}`, "ruler"),
        ...(s.line ? [row("keep", C ? `protected = ${s.keep ? '{"db"}' : "set()"}` : "Pond: never remove it", s.stop ? "stop" : s.keep ? undefined : C ? undefined : "crossed out", s.stop ? "bad" : s.keep ? "" : "dim", true, s.keep ? C ? "Take db out" : "Cross it out" : C ? "Put db in" : "Write it again", "lock")] : []),
        row("over", C ? "link.to = db" : "Bridge: over the pond", wait ? "?" : T.bridge === "replace" ? anew : same, !wait && T.bridge === "replace" ? "bad" : "", false, "", "bridge"),
      ];
      if (s.now && new1) for (const x of items) if (x.k === (s.now === "pond" ? "place" : "over")) x.cls = "on";
      const [e, c] = wait ? ["not finished yet", "not finished yet"] : s.stop ? ["stop! Nothing is done", "error, db is protected"] : new1 ? ["2 removed, 2 new", "2 to add, 0 to change, 2 to destroy"] : T.pond === "update" ? ["1 changed, nothing removed", "0 to add, 1 to change, 0 to destroy"] : ["nothing to do", "no changes"];
      items.push({ k: "sum", v: C ? `Plan: ${c}` : `Note: ${e}`, ...(C ? {} : { pic: "paper" }), cls: wait ? "" : s.stop || new1 ? "bad" : T.pond === "update" ? "ok" : "seen" });
      return [
        { t: "scene", k: "garden", h, mw: 440, down: true, x: [0, 346], y: [0, h - 14], shapes: sh, alt: C ? `A shop, two regions, and ${H ? `a database in the ${PC[H.p]}, ${DC[H.d]}, with ${H.n} orders` : "no database at the moment"}${s.bucket ? ". There is a backup" : ""}` : `Your garden, with a tree on the left and the sun on the right. ${H ? `The pond is ${PE[H.p]}, ${DE[H.d]} deep, with ${s.bucket ? 0 : H.n} frogs` : "There's no pond at the moment"}${s.bucket ? ". The frogs are in a bucket" : ""}` },
        { t: "lines", k: "list", prose: true, can: C ? "Press a line to change your files" : "Press a line to change your list", cap: C ? "Your files, and the plan" : "Your list, and Hanna's note", items },
        { t: "table", k: "both", more: true, cap: C ? "files and real" : "The list and the garden", cols: C ? ["", "files", "real"] : ["", "Your list", "The garden"], rows: [[C ? "region" : "Place", C ? PC[W.p] : PE[W.p], H ? C ? PC[H.p] : PE[H.p] : "gone"], [C ? "size" : "Depth", C ? DC[W.d] : DE[W.d], H ? C ? DC[H.d] : DE[H.d] : "gone"], [C ? "data" : "Frogs", C ? "not in it" : "not on it", H ? String(s.bucket && !C ? 0 : H.n) : "gone"]].map((cells, i) => ({ k: "r" + i, cells })) },
      ];
    },
    goals: [
      { n: { e: "Move the pond, and lose none of the frogs", c: "Move the database to the other region, and lose none of its orders" }, ok: x => x.end && x.s.kept && !x.s.bucket && x.acts.length > 0, by: { inp: { edits: "deeper", keep: "no" }, acts: ["bucket", "place", "go", "back"] } },
      { n: { e: "Change the list four times without saying yes, and end with a note that says: nothing to do", c: "Edit the files four times without an apply, and end with a plan that has no changes" }, ok: x => x.end && x.s.edits >= 4 && idle(x.s), by: { inp: { edits: "deeper", keep: "no" }, acts: ["place", "depth", "place", "depth"] } },
      { n: { e: "Put \"never remove the pond\" on the list. Move it all the same, lose no frog, and end with that line on the list", c: "Protect the database. Move it all the same, lose no order, and end with a protected database" }, ok: x => x.end && x.s.kept && !x.s.bucket && x.s.keep && !x.s.stop && x.acts.length > 0, by: { inp: { edits: "deeper", keep: "yes" }, acts: ["keep", "bucket", "go", "back", "keep"] } },
    ],
    think: ["Read the last line of a plan first. Does it say \"0 to destroy\"? If not, find out what is destroyed, <b>and what is in it</b>.", "Ask of every value: can this be changed on the thing while it stands there? Where it is, and what kind it is, usually can't.", "Then ask what's tied to it. A thing that you never touched can be the one that is removed.", "A list of how things should be brings back the setup, not the contents. For the contents you need a copy, made before."],
    life: ["Your phone gets a new case in a second. But a bigger screen means another phone, and your photos are only on it if you've copied them.", "The date on your birthday invitations is wrong. If they're printed already, all of them have to be made again.", "You can paint your room in another colour. But if you want it one metre longer, a wall has to come down."],
    map: [["Your list in the shed", "The files: how things should be"], ["The garden as it is", "The real resources"], ["Hanna's note", "<code>terraform plan</code>: nothing has happened yet"], ["\"Yes, do it\"", "<code>terraform apply</code>"], ["Dig deeper", "An update in place, <code>~</code>"], ["Fill it with earth, and dig a new one", "A replacement, <code>-/+</code>: this value forces it"], ["The bridge over the pond", "A resource that refers to the id of another one"], ["The frogs, and the bucket", "The data, and a backup"]],
    limit: "A real gardener would ask you about the frogs. A plan only says \"must be replaced\". Which values force that depends on the kind of thing and on the provider. The tool can also be told to create the new one before it destroys the old one. The code leaves out the state, the tool's own list of which real thing belongs to which name. The protecting line is part of the resource: if you take the whole resource out of the files, the protection is gone as well. Some databases make a last copy before they're deleted, or refuse to be deleted, if they are set up that way. And a backup is a copy, so the orders stay in the database as well. Frogs can't do that.",
    py: (inp, acts) => `files = {"db": {"region": "north", "size": "small"}, "link": {"to": "db"}}
real = {"db": {"region": "north", "size": "small", "data": ${N}}, "link": {"to": "db", "data": 0}}
protected, out, copy, todo = ${inp.keep === "yes" ? '{"db"}' : "set()"}, [], 0, None
for k in ${JSON.stringify(script(inp).concat(acts))}:
    db = files["db"]
    if k in ("place", "both"): db["region"] = "south" if db["region"] == "north" else "north"
    if k in ("depth", "both"): db["size"] = "large" if db["size"] == "small" else "small"
    if k == "keep": protected ^= {"db"}
    if k in ("place", "depth", "both", "keep"):
        todo = plan(files, real, protected)
        out.append(todo)
    elif k == "go":
        apply(files, real, todo)
        out.append([real["db"][x] for x in ("region", "size", "data")])
    else:
        if k == "bucket": copy = real["db"]["data"]
        if k == "back": real["db"]["data"], copy = copy, 0
        if k == "wait": real["db"]["data"] = ${N}
        out.append(k)
RESULT = [out, real["db"], copy]`,
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.out, ...end(s)]; },
  });
})();
// ==== cloud.observability ====
// A trace of one request: everybody who waits for others has a long span, so what counts is a service's own time. And a service that gets no trace id is missing in the trace, so its time is counted for somebody else. Everyday: a skateboard repair that goes through four places, with a number on a tag.
(() => {
  const K = ["web", "orders", "stock", "payment"], KIDS = { web: ["orders"], orders: ["stock", "payment"], stock: [], payment: [] }, USUAL = 5;
  const WHO = { web: "the shop", orders: "the workshop", stock: "the wheel maker", payment: "the painter" }, PIC = { web: ["shop", "browser"], orders: ["tool", "checklist"], stock: ["plate", "box"], payment: ["brush", "card"] };
  // the reason that a slow one writes next to its line
  const WHY = { web: ["forgot it in the back room", "all workers were busy"], orders: ["a screw was lost", "no free db connection"], stock: ["the first ones didn't fit", "no index, read every row"], payment: ["ran out of red paint", "bank was silent, tried again"] };
  const co = t => `<code>${t}</code>`, Cap = t => t[0].toUpperCase() + t.slice(1), days = n => n === 1 ? "1 day" : n + " days", ms = n => (n > 9 ? "1," + String(n * 100).slice(1) : n * 100) + " ms", num = n => n ? "77" : "31";
  const opt = (...L) => L.map(([e, c]) => ({ e, c }));

  // how long each one works before it asks the others, and after they have answered (1 = one day, or 100 ms)
  const work = inp => Object.fromEntries(K.map(k => [k, [(k === "payment" ? 2 : 1) + (inp.slow === k ? inp.extra : 0), k === "orders" ? 1 : 0]]));
  function model(inp) {
    const W = work(inp), spans = []; let ids = 0;
    const serve = (k, at, ctx) => { const [trace, parent] = ctx || [ids++, null], [b, a] = W[k], ends = [at + b]; for (const o of KIDS[k]) ends.push(serve(o, at + b, o === inp.lost ? null : [trace, k])); const end = Math.max(...ends) + a; spans.push({ k, trace, parent, a: at, b: end }); return end; };
    const total = serve("web", 0, null), at = Object.fromEntries(spans.map(s => [s.k, s])), found = K.filter(k => at[k].trace === 0), own = {}, d = W.stock[0] - W.payment[0];
    // the days on which none of those that it waits for was at work, as far as the lines with the same number tell
    for (const k of found) { own[k] = []; for (let t = at[k].a; t < at[k].b; t++) if (!found.some(o => at[o].parent === k && at[o].a <= t && t < at[o].b)) own[k].push(t); }
    const most = Math.max(...found.map(k => own[k].length)), best = found.filter(k => own[k].length === most);
    const says = k => inp.slow === k && inp.extra ? WHY[k] : k === "web" ? ["waited for the workshop", "waited for orders"] : k === "orders" ? d ? d > 0 ? ["waited for the wheels", "waited for stock"] : ["waited for the painter", "waited for payment"] : ["waited for both parts", "waited for both answers"] : k === "stock" ? ["fitted at once", "reserved"] : ["painted it red", "paid"];
    return { W, spans, total, at, found, own, top: best[0], alone: best.length < 2, most, note: Object.fromEntries(K.map(k => [k, says(k)])) };
  }

  // ---------- drawing ----------
  const ROW = 56, Y0 = 18, DX = 131, DW = 21.2, X = t => DX + DW * t, H = Y0 + 4 * ROW;
  const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  function picture(s, inp, C) {
    const sh = [], poly = (k, pts, o = {}) => sh.push({ s: "poly", k, pts, ...o }), word = (k, x, y, v, o = {}) => sh.push({ s: "text", k, x, y, v, ...o }), M = model(inp), chart = s.phase > 1;
    if (chart) {
      for (let t = 1; t < 10; t += 2) poly("z" + t, box(X(t), Y0 - 2, X(t + 1), H - 3), { fill: "var(--plane)", line: "transparent" });
      if (C) { for (let t = 0; t < 10; t += 2) word("h" + t, X(t) + (t ? 0 : 4), 7, String(t * 100)); word("h10", X(10) - 9, 7, "ms"); }
      else { word("hd", 105, 7, "day"); for (let t = 0; t < 10; t++) word("h" + t, X(t + .5), 7, String(t + 1)); }
    }
    K.forEach((k, i) => {
      const y = Y0 + ROW * i, m = y + 19, p = M.at[k], here = s.at[k], other = p.trace, gone = chart && other, top = s.phase > 3 && s.top === k, cur = s.cur.includes(k), slow = inp.slow === k && inp.extra > 0;
      if (cur) poly("c" + i, box(0, y - 2, 346, y + ROW - 5), { fill: "var(--acsoft)", line: "transparent" });
      sh.push({ s: "pic", k: "p" + k, x: 36, y: m, r: 28, pic: PIC[k][+C], cls: top ? "bad" : gone ? "dim" : cur ? "on" : "", tap: "p-" + k, lbl: C ? `${k}. ${slow ? "Make it as quick as usual" : "Make it the slow one"}` : `${Cap(WHO[k])}. ${slow ? "As quick as usual again" : "Now this one is slow"}` });
      word("n" + k, 36, y + 45, C ? k : WHO[k].slice(4), gone ? { cls: "dim" } : {});
      if (!here) return;
      // the tag with the number, and a hole for the string
      poly("t" + k, [[80, m], [89, m - 16], [123, m - 16], [123, m + 16], [89, m + 16]], { cls: gone ? "dim" : other ? "wait" : "", fill: "var(--card)", ...(i ? { tap: "n-" + k, lbl: C ? `Trace id t${num(other)}. ${inp.lost === k ? `Pass t31 on to ${k}` : `Don't pass it on to ${k}`}` : `Number ${num(other)}. ${inp.lost === k ? "The number gets there again" : `It gets lost on the way to ${WHO[k]}`}` } : {}) });
      word("v" + k, 105, m, (C ? "t" : "") + num(other), gone ? { cls: "dim" } : {});
      if (!chart) {
        // a line in the book, and who has the skateboard now
        const done = here === "done";
        poly("b" + k, box(X(0), m - 16, X(10), m + 16), { fill: "var(--card)", ...(cur ? { cls: "on" } : {}) });
        word("e" + k, X(0) + (C ? 63 : 60), m, C ? `start ${p.a * 100}${done ? `, end ${p.b * 100}` : ""}` : done ? p.b - p.a > 1 ? `day ${p.a + 1} to day ${p.b}` : `day ${p.b}` : `came on day ${p.a + 1}`);
        const part = s.has[k] || "", loose = part.includes("+"), xb = X(10) - (loose ? 72 : 28), xw = X(10) - (loose ? 24 : 28), low = part.includes("b") && !loose;
        if (C || here === "waits") word("w" + k, X(10) - (C || !part ? 30 : 80), m, here);
        // the board, and two of its wheels: together, or one beside the other
        if (!C && part.includes("b")) poly("d" + k, [[-19, -7], [-12, -2.5], [12, -2.5], [19, -7], [20.5, -4], [13, 1.5], [-13, 1.5], [-20.5, -4]].map(([a, b]) => [xb + a, m + b + (low ? 0 : 3)]), { fill: part.includes("r") ? "var(--bad)" : "var(--card)", line: "var(--ink)" });
        if (!C && part.includes("w")) for (const z of [-10, 10]) sh.push({ s: "circle", k: "w" + k + z, x: xw + z, y: m + (low ? 6.5 : 0), r: low ? 4 : 6.5, fill: part.includes("n") ? "var(--ac)" : "var(--card)", line: "var(--ink)" }, ...(low ? [] : [{ s: "dot", k: "h" + k + z, x: xw + z, y: m, r: 1.6, fill: "var(--ink)", line: "transparent" }]));
        return;
      }
      // the line from the first to the last day: a box at first. Then thin while it waits, and thick on its own days
      const a = X(p.a) + 2, b = X(p.b) - 2, own = s.own[k], n = p.b - p.a;
      if (gone) sh.push({ s: "line", k: "l" + k, a: [a, m], b: [b, m], cls: "dim", line: "var(--mute)" });
      else if (!own) { poly("l" + k, box(a, m - 11, b, m + 11), { fill: "var(--card)", line: "var(--mute)" }); word("m" + k, n > 2 ? (a + b) / 2 : b + 24, m, C ? ms(n) : days(n)); }
      else poly("l" + k, [[a, m - 9], [a + 2, m - 9], [a + 2, m - 2], [b - 2, m - 2], [b - 2, m - 9], [b, m - 9], [b, m + 9], [b - 2, m + 9], [b - 2, m + 2], [a + 2, m + 2], [a + 2, m + 9], [a, m + 9]], { fill: "var(--mute)", line: "var(--mute)" });
      if (own) own.forEach(t => poly("o" + k + t, box(X(t) + 2.5, m - 12, X(t + 1) - 2.5, m + 12), { fill: top ? "var(--bad)" : "var(--ac)", line: top ? "var(--bad)" : "var(--ac)" }));
      if (own) word("c" + k, 102, y + 46, C ? ms(own.length) : days(own.length));
      if (s.phase > 4 && (!gone || k === inp.slow || k === inp.lost)) word("s" + k, X(5), y + 45, M.note[k][+C], gone ? { cls: "dim" } : {});
    });
    return sh;
  }
  const alt = (s, inp, C) => { const M = model(inp); return K.filter(k => s.at[k]).map(k => { const p = M.at[k], own = s.own[k], gone = s.phase > 1 && p.trace; return `${C ? k : Cap(WHO[k])}: ${C ? "t" : "number "}${num(p.trace)}, ${gone ? "not found" : s.at[k] !== "done" && s.phase < 2 ? s.at[k] : C ? `${p.a * 100} to ${p.b * 100} ms` : `day ${p.a + 1} to ${p.b}`}${own ? `, ${C ? ms(own.length) : days(own.length)} of its own` : ""}`; }).join(". "); };

  PLAY({
    id: "cloud.observability",
    name: inp => { const n = model(inp).total; return { e: `${n} days without your skateboard. Who was slow?`, c: `${ms(n)} for one request. Which service was slow?` }; },
    story: { e: "Your skateboard needs new wheels and fresh paint. The shop asks a workshop, and the workshop asks two others.", c: "One request goes through four services. Each of them writes down when it began, and when it ended." },
    task: { e: "Find out who was slow. Then press a place or a number, and see who gets the blame.", c: "Find the slow service. Then press a service or a trace id, and see which one gets the blame." },
    press: { e: "Press a place to make it the slow one, or a number to lose it on the way. Press again to undo that.", c: "Press a service to make it the slow one, or a trace id to lose it on the way. Press again to undo that." },
    watch: { e: "Who is at work, and who only waits for the others?", c: "Which part of a span is own work, and which part is only waiting?" },
    got: { e: "If you wait for others, your line gets long, too. What counts are your own days: those on which you didn't wait for anybody. And you only see them if every line has the same number.", c: "A span also contains the time of everything it waits for. What counts is its own time, often called self time. And a trace is only complete if every service passes the trace id on." },
    quiz: { q: { e: "Your pizza comes after 60 minutes. For 55 of them, the waiter waited for the cook. For 10 of those, the cook waited for the oven. Who took the most time?", c: "The gateway's span takes 600 ms. Inside it is search with 550 ms, and inside that is the database with 100 ms. Where should you look first?" },
      opts: [{ e: "The waiter", c: "The gateway" }, { e: "The cook", c: "search" }, { e: "The oven", c: "The database" }], a: 1,
      why: { e: "The waiter's own time is 60 minus 55: 5 minutes. The cook's own time is 55 minus 10: 45 minutes. The oven took 10.", c: "Own time is 600 minus 550 for the gateway: 50 ms. For search it's 550 minus 100: 450 ms. The database took 100 ms." } },
    start: { slow: "payment", extra: 4, lost: "none" },
    inputs: [
      { k: "slow", n: { e: "Who is slow", c: "The slow service" }, t: "pick", opts: K.map(k => [k, { e: WHO[k], c: k }]) },
      { k: "extra", n: { e: "How much longer it takes", c: "Extra time" }, t: "range", min: 0, max: 5, step: 1, fmt: (v, code) => code ? v * 100 + " ms" : days(+v) },
      { k: "lost", n: { e: "Where the number gets lost", c: "LOST" }, t: "pick", opts: [["none", { e: "nowhere", c: "None" }], ...K.slice(1).map(k => [k, { e: `on the way to ${WHO[k]}`, c: `"${k}"` }])] },
    ],
    tries: [
      { n: { e: "The number gets lost on the way to the painter", c: "payment gets no trace id" }, inp: { slow: "payment", extra: 4, lost: "payment" } },
      { n: { e: "The number gets lost on the way to the workshop", c: "orders gets no trace id" }, inp: { slow: "payment", extra: 4, lost: "orders" } },
      { n: { e: "The wheel maker needs 4 days more", c: "stock needs 400 ms more" }, inp: { slow: "stock", extra: 4, lost: "none" } },
    ],
    random: r => ({ slow: K[Math.floor(r() * 4)], extra: 2 + Math.floor(r() * 4), lost: r() < .5 ? "none" : K[1 + Math.floor(r() * 3)] }),
    hint: { e: "The quickest way to see what changes: go to the end first, and then press a place or a number.", c: "The quickest way to see what changes: go to the end first, and then press a service or a trace id." },
    code: inp => { const w = work(inp), t = k => `"${k}": (${w[k][0] * 100}, ${w[k][1] * 100})`; return `WORK = {${t("web")}, ${t("orders")},
        ${t("stock")}, ${t("payment")}}  # ms
CALLS = {"web": ["orders"], "orders": ["stock", "payment"]}

def serve(name, start, context=None):
    trace, parent = context or (next(new_ids), None)
    before, after = WORK[name]
    ends = [start + before]
    for other in CALLS.get(name, []):  # at the same time
        sent = None if other == LOST else (trace, name)
        ends.append(serve(other, start + before, sent))
    end = max(ends) + after
    spans.append(Span(trace, parent, name, start, end))
    log.append((trace, name, NOTES[name]))
    return end

def own_time(span, trace):
    kids = [s for s in trace if s.parent == span.name]
    return sum(100 for t in range(span.start, span.end, 100)
               if not any(k.start <= t < k.end for k in kids))

def find(wanted):
    trace = [s for s in spans if s.trace == wanted]
    trace.sort(key=lambda s: s.start)
    own = {s.name: own_time(s, trace) for s in trace}
    top = max(own, key=own.get)
    why = [x for x in log if x[:2] == (wanted, top)]
    return own, top, why`; },
    run(inp, add) {
      const M = model(inp), { W, total: T, at, found, top, most, alone, note } = M, { slow, extra, lost } = inp, L = lost !== "none", deep = lost === "orders", s = { phase: 1, at: { web: "works" }, has: { web: "bw" }, own: {}, cur: ["web"], top: null };
      const b0 = W.web[0], b1 = W.orders[0], S = W.stock[0], P = W.payment[0], n1 = at.orders.b - at.orders.a, gap = Math.max(S, P), other = lost === "stock" ? "payment" : "stock";
      const go = o => Object.assign(s, o);

      // ---------- the journey ----------
      add([6], s, "The shop ties a tag to your skateboard, with a number: 31. Everybody who gets it writes a line into their own book: this number, the day it came, and the day it was ready.",
        `A request reaches ${co("web")}. It has no trace id yet, so ${co("web")} gives it one: ${co("t31")}. Every service writes down a span: this id, who called it, its start and its end.`);
      go({ at: { web: "waits", orders: "works" }, has: { orders: "bw" }, cur: ["orders"] });
      add([7, 8, 9, 10, 11, 6], s, `${b0 > 1 ? `It lies in the shop for ${days(b0)}. Then` : "The shop can't repair it. After a day,"} the skateboard goes on to the workshop${deep ? ". But the tag falls off on the way, so the workshop ties on a new one: 77." : ", together with its tag. From now on, the shop only waits."}`,
        `${co("web")} works for ${ms(b0)}. Then it calls ${co("orders")}, ${deep ? `but it doesn't pass the trace id on. So ${co("orders")} starts a new trace: ${co("t77")}.` : `and sends the context along: the trace id, and its own name as the parent. From now on, ${co("web")} only waits.`}`);
      go({ at: { web: "waits", orders: "waits", stock: "works", payment: "works" }, has: { stock: "w", payment: "b" }, cur: ["stock", "payment"] });
      add([7, 8, 9, 10, 11], s, `The workshop needs ${b1 > 1 ? days(b1) : "a day"} to take it apart. The wheels go to the wheel maker, and the board goes to the painter. ${!L || deep ? `Both get a tag with the number ${deep ? 77 : 31}.` : `But the tag on the ${lost === "stock" ? "wheels" : "board"} falls off, so ${WHO[lost]} ties on a new one: 77.`}`,
        `${co("orders")} works for ${ms(b1)}. Then it calls ${co("stock")} and ${co("payment")} at the same time. ${!L || deep ? `Both get the trace id ${co(deep ? "t77" : "t31")}.` : `Only ${co(other)} gets the trace id, so ${co(lost)} starts a new trace: ${co("t77")}.`}`);
      const back = { stock: "wn", payment: "br" }, first = S < P ? "stock" : "payment", last = S < P ? "payment" : "stock", A = [6, 7, 8, 9, 12, 13, 14, 15], Z = [9, 10, 11, 6, 7, 8, 9, 12, 13, 14, 15];
      if (S === P) {
        go({ at: { web: "waits", orders: "works", stock: "done", payment: "done" }, has: { orders: "b+wnr" }, cur: ["orders"] });
        add([...A, ...Z], s, `The wheel maker and the painter are both done on day ${at.stock.b}, so the workshop can go on.`, `${co("stock")} and ${co("payment")} both answer after ${ms(S)}, so ${co("orders")} can go on.`);
      } else {
        go({ at: { ...s.at, [first]: "done" }, has: { orders: back[first], [last]: s.has[last] }, cur: [first] });
        add(A, s, `${first === "stock" ? `The new wheels are back first, after ${days(S)}` : `The board is back first, after ${days(P)}`}. But the workshop needs both parts, so it goes on waiting.`,
          `${co(first)} answers after ${ms(W[first][0])}. But ${co("orders")} needs both answers, so it goes on waiting.`);
        go({ at: { web: "waits", orders: "works", stock: "done", payment: "done" }, has: { orders: "b+wnr" }, cur: [last] });
        add(Z, s, last === "payment" ? `The painter is done on day ${at.payment.b}, and the board comes back. The new wheels have been lying there for ${days(P - S)}.` : `The wheel maker is done on day ${at.stock.b}, and the new wheels come back. The board has been lying there for ${days(S - P)}.`,
          `${co(last)} answers after ${ms(W[last][0])}. For the last ${ms(Math.abs(P - S))}, ${co("orders")} was only waiting for this answer.`);
      }
      go({ at: { web: "done", orders: "done", stock: "done", payment: "done" }, has: { web: "bwnr" }, cur: ["web"] });
      add([12, 13, 14, 15, 12, 13, 14, 15], s, `On day ${T}, the workshop puts it together, and you get your skateboard back. ${T === USUAL ? "That's how long it always takes." : `Normally that takes ${USUAL} days, so who was slow?`}`,
        `${co("orders")} works for another 100 ms, and ${co("web")} sends the answer after ${ms(T)}. ${T === USUAL ? "That's how long it always takes." : `Normally that takes ${ms(USUAL)}, so which service was slow?`}`);

      // ---------- all lines with the same number ----------
      go({ phase: 2, cur: [], has: {} });
      add([23, 24], s, !L ? "You look for the number 31 in all four books, and put the lines under each other, day by day. The shop's line is the longest. So was it the shop?" : deep ? "You look for the number 31 in all four books, and find one line: the shop's. The workshop didn't know that number, so it passed on its own: 77." : `You look for the number 31 in all four books, and find three lines. ${Cap(WHO[lost])} has written one, too, but with the number 77, and nobody has told you that.`,
        !L ? `${co("find")} collects all spans with the trace id ${co("t31")}, and sorts them by their start. The span of ${co("web")} is the longest. So was it ${co("web")}?` : deep ? `${co("find")} looks for ${co("t31")}, and gets one span: ${co("web")}. ${co("orders")} didn't know that id, so it passed on its own: ${co("t77")}.` : `${co("find")} looks for ${co("t31")}, and gets three spans. ${co(lost)} has written one, too, but with the id ${co("t77")}.`,
        L ? { q: { e: "Now you look for the number 31 in all four books. How many lines do you find?", c: `Now ${co("find")} looks for ${co("t31")} in the spans of all four services. How many does it get?` },
          opts: opt(["4: everybody has written a line", "4: every service has written a span"], ["3: one line has another number", "3: one span has another id"], ["1: only the shop's own line", "1: only the span of web"]), a: deep ? 2 : 1,
          why: deep ? { e: "The workshop had no 31, so it took a new number. And everybody behind it got the new one.", c: "orders had no t31, so it took a new id. And every service that it called got the new one." } : { e: `${Cap(WHO[lost])} has written a line as well. But nobody had told ${WHO[lost]} about the 31.`, c: `${lost} has written a span as well. But no context came with the call, so it couldn't know about t31.` } } : null);

      // ---------- whose days are they? ----------
      const O = k => M.own[k].length;
      go({ phase: 3, cur: ["web"], own: { web: M.own.web } });
      add([25, 18, 19, 20], s, deep ? `The shop's line is ${days(T)} long, and no other line has the number 31. So all ${days(T)} count for the shop, although it did nothing but wait on ${T - b0} of them.` : `From day ${b0 + 1} on, the shop only waited for the workshop. So of its ${T} days, only ${b0} ${b0 > 1 ? "are" : "is"} its own.`,
        deep ? `The span of ${co("web")} is ${ms(T)} long, and the trace has nothing else. So all of it counts as own time (self time), although ${co("web")} did nothing but wait for ${ms(T - b0)} of it.` : `After the first ${ms(b0)}, ${co("web")} only waited for ${co("orders")}. So of its ${ms(T)}, only ${ms(b0)} are its own time, often called self time.`,
        deep ? { q: { e: `The shop's line is ${days(T)} long. It has worked on ${b0} of them. How many days will you count for the shop?`, c: `The span of ${co("web")} is ${ms(T)} long. It has worked for ${ms(b0)}. What is its own time in this trace?` },
          opts: opt([`${b0}: on the others, it only waited`, `${ms(b0)}: then it only waited`], [`${T}: no other line has the 31`, `${ms(T)}: no other span has t31`]), a: 1,
          why: { e: "You can only take away the days of others if you can see their lines. And there are no others with the number 31.", c: "Only the time of calls in the same trace can be taken away. And in this trace, there are none." } } : null);
      if (!deep) {
        const n = O("orders"), real = b1 + 1, pool = [n1, real, n1 - S - P, 1, n1 - 1].filter((v, i, a) => v > 0 && v !== n && a.indexOf(v) === i).slice(0, 2), pick = [n, ...pool].sort((x, y) => x - y);
        go({ cur: ["orders"], own: { ...s.own, orders: M.own.orders } });
        add([18, 19, 20], s, n > real ? `${n} of its ${n1} days count for the workshop, although it only worked on ${real}. On the other ${n - real > 1 ? n - real : "one"}, it waited for ${WHO[lost]}. But no line with the number 31 says so.` : L ? `The workshop has worked on ${n} of its ${n1} days. One line is missing, but ${WHO[other]}'s line covers the same days. So here, it does no harm.` : `The workshop has worked on ${n} of its ${n1} days: ${b1} to take it apart, and 1 to put it together. On the ${gap} days in between, it only waited.`,
          n > real ? `${ms(n)} count as own time of ${co("orders")}, although it only worked for ${ms(real)}. For the other ${ms(n - real)}, it waited for ${co(lost)}. But no span in this trace says so.` : L ? `${co("orders")} has worked for ${ms(n)} of its ${ms(n1)}. One span is missing, but ${co(other)} covers the same time. So here, it does no harm.` : `${co("orders")} has worked for ${ms(n)} of its ${ms(n1)}: ${ms(b1)} before the calls, and 100 ms after them. In between, it only waited.`,
          { q: { e: `The workshop's line is ${days(n1)} long. How many of them count for the workshop${L ? " now" : " itself"}?`, c: `The span of ${co("orders")} is ${ms(n1)} long. How much of it is its own time${L ? " now" : ""}?` },
            opts: pick.map(v => ({ e: days(v), c: ms(v) })), a: pick.indexOf(n),
            why: n > real ? { e: `You can only take away the days of others if you can see their lines. And ${WHO[lost]}'s line has another number.`, c: `Only the time of calls in the same trace can be taken away. And the span of ${lost} has another id.` } : L ? { e: `${Cap(WHO[other])}'s line covers ${days(gap)}. The missing line covers no other days, so it makes no difference here.`, c: `The span of ${other} covers ${ms(gap)}. The missing span covers no other time, so it makes no difference here.` } : { e: `Take away the ${gap} days on which it waited for others. The wheels and the board were away at the same time, so those days count only once.`, c: `Take away the ${ms(gap)} in which a call was running. Both calls ran at the same time, so that time counts only once.` } });
        const F = ["stock", "payment"].filter(k => found.includes(k));
        go({ cur: F, own: { ...s.own, ...Object.fromEntries(F.map(k => [k, M.own[k]])) } });
        add(F.flatMap(() => [18, 19, 20]), s, F.length > 1 ? `The wheel maker and the painter didn't send anything on to anybody else. So all their days count: ${S} for the wheels, and ${P} for the board.` : `${Cap(WHO[F[0]])} didn't send anything on to anybody else, so the whole line counts: ${days(O(F[0]))}.`,
          F.length > 1 ? `The spans of ${co("stock")} and ${co("payment")} have no other spans inside. So all of their time counts: ${ms(S)} and ${ms(P)}.` : `The span of ${co(F[0])} has no other span inside, so all of its time counts: ${ms(O(F[0]))}.`);
      }

      // ---------- who had the most? ----------
      const right = alone && top === slow && extra > 0, quick = S < P ? "stock" : "payment", half = Math.min(S, P) / 2;
      go({ phase: 4, cur: [], top: alone ? top : null });
      if (!alone) go({ phase: 5 });
      const same = found.filter(k => O(k) === most), list = same.map(k => WHO[k]).join(", ").replace(/, ([^,]*)$/, " and $1"), listC = same.map(k => co(k)).join(", ").replace(/, ([^,]*)$/, " and $1");
      const faster = !L ? { q: { e: `Next time, ${WHO[quick]} wants to be twice as fast. When will you get your skateboard back then?`, c: `Next time, ${co(quick)} takes only half as long. How long will the request take then?` },
        opts: opt(["In half the time", `Half as long: ${ms(T / 2)}`], [`${half === 1 ? "1 day" : "Half a day"} earlier`, `${half * 100} ms less`], ["On the same day as now", "As long as now"]), a: 2,
        why: { e: "The workshop needs both parts, and it waits for the other one anyway. It only helps if the one they all wait for gets faster.", c: "orders needs both answers, and it waits for the other one anyway. It only helps if the one that everything waits for gets faster." } } : null;
      if (!alone) {
        add([26, 27, 28], s, !L && T === USUAL && extra ? "Nobody stands out, and you haven't noticed a thing. The wheels took a day longer than usual, but the workshop had to wait for the painter anyway."
          : `${Cap(list)} each have ${most} days of their own. So nobody stands out. ${L ? extra ? "One line is missing, and it could have told you more." : "One line is missing, but it does no harm here." : extra ? "A single extra day is hard to find." : "That's what a normal repair looks like."}`,
          !L && T === USUAL && extra ? `Nothing stands out, and nobody has noticed a thing. ${co("stock")} took 100 ms longer than usual, but ${co("orders")} had to wait for ${co("payment")} anyway.`
            : `${listC} each have ${ms(most)} of own time. So nothing stands out. ${L ? extra ? "One span is missing, and it could have told you more." : "One span is missing, but it does no harm here." : extra ? "A little extra time is hard to find in one trace." : "That's what a normal request looks like."}`, faster);
        return result();
      }
      add([26], s, right ? most === T ? `All ${T} days count for ${WHO[top]}.` : `${L ? "By this count," : "Without the waiting,"} ${WHO[top]} needed the most time: ${most} of the ${T} days.${L ? "" : " If you want your skateboard back sooner next time, this is where to begin."}` : `So it looks as if ${WHO[top]} had needed ${most < T ? `the most time: ${most} of the ${T} days` : `all ${T} days`}. But is that true?`,
        right ? most === T ? `All ${ms(T)} count as own time of ${co(top)}.` : `${L ? "By this count, " : ""}${co(top)} has the most own time: ${ms(most)} of ${ms(T)}.${L ? "" : " If the next request is to be quicker, this is where to begin."}` : `So it looks as if ${co(top)} had needed ${most < T ? `the most time: ${ms(most)} of ${ms(T)}` : `all ${ms(T)}`}. But is that true?`, faster);
      go({ phase: 5 });
      const e = note[top][0], c = note[top][1];
      add([27, 28], s, right ? `Next to the number 31, ${WHO[top]} has written: "${e}". ${!L ? "The lines have shown you where to look, and the book tells you why." : deep ? `So it's the right one. But only ${b0} of the ${T} days were its own.` : "So it's the right one, although a line is missing."}`
        : `Next to the number 31, ${WHO[top]} has written: "${e}". So ${WHO[lost]} must have a line, too. But the number got lost on the way, so days of waiting were counted as work.`,
        right ? `The log of ${co(top)} has a line with ${co("t31")}: "${c}". ${!L ? "The trace has shown where to look, and the log says why." : deep ? `So it's the right one. But only ${ms(b0)} of the ${ms(T)} were its own.` : "So it's the right one, although a span is missing."}`
          : `The log of ${co(top)} has a line with ${co("t31")}: "${c}". So ${co(lost)} must have a span, too. But the id wasn't passed on, so waiting counted as own time.`,
        right && !L ? { q: { e: `${Cap(WHO[top])} needed ${days(most)}. What does that tell you?`, c: `The own time of ${co(top)} is ${ms(most)}. What does that tell you?` },
          opts: opt(["Where the time went, but not why", "Where the time went, but not why"], [`${Cap(WHO[top])} works badly`, `${top} is badly written`], ["It always takes this long there", "It always takes this long there"]), a: 0,
          why: { e: "A line only says from when until when. For the reason, you have to read what is written next to it.", c: "A span only says from when until when. For the reason, look for the same trace id in the log." } } : null);
      return result();

      // what Python works out as well
      function result() { const id = k => "t" + num(at[k].trace); return [T * 100, M.spans.map(x => [id(x.k), x.parent, x.k, x.a * 100, x.b * 100]), Object.fromEntries(found.map(k => [k, O(k) * 100])), top, [["t31", top, note[top][1]]]]; }
    },
    tap(key, s, inp) {
      const [what, k] = key.split("-");
      if (what === "n") return { inp: { ...inp, lost: inp.lost === k ? "none" : k } };
      return { inp: { ...inp, slow: k, extra: inp.slow === k && inp.extra ? 0 : inp.extra || 4 } };
    },
    draw(s, { inp, code: C }) {
      const M = model(inp);
      return [
        { t: "scene", k: "lines", h: H + 14, mw: 460, down: true, x: [0, 346], y: [0, H], can: C ? "Press a service or a trace id" : "Press a place or a number", cap: s.phase < 2 ? C ? "What every service writes down" : "What everybody writes into a book" : s.phase < 3 ? C ? "All spans with the trace id t31" : "All lines with the number 31" : inp.lost === "none" ? C ? "Thick: own time. Thin: waiting" : "Thick: own days. Thin: waiting" : C ? "Thick: own time, or so it seems" : "Thick: own days, or so it seems", shapes: picture(s, inp, C), alt: alt(s, inp, C) },
        { t: "table", k: "spans", more: true, cap: C ? "spans" : "All lines in all four books", cols: C ? ["trace", "parent", "name", "start", "end"] : ["Number", "Place", "Came", "Ready"], empty: C ? "no span yet" : "no finished line yet",
          rows: M.spans.filter(x => s.at[x.k] === "done").map(x => ({ k: x.k, cls: s.phase > 1 && x.trace ? "dim" : s.phase > 3 && s.top === x.k ? "bad" : "", cells: C ? ["t" + num(x.trace), x.parent || "None", x.k, String(x.a * 100), String(x.b * 100)] : [num(x.trace), WHO[x.k].slice(4), "day " + (x.a + 1), "day " + x.b] })) },
      ];
    },
    goals: [
      { n: { e: "Let the workshop get the blame, although nobody is slower than usual", c: "Let orders get the blame, although no service is slower than usual" }, ok: x => { const M = model(x.inp); return x.end && +x.inp.extra === 0 && M.alone && M.top === "orders"; }, by: { inp: { slow: "payment", extra: 0, lost: "payment" } } },
      { n: { e: "Make somebody slower than usual, and still get your skateboard back after 5 days", c: "Make a service slower than usual, and still let the request take only 500 ms" }, ok: x => x.end && x.inp.extra > 0 && model(x.inp).total === USUAL, by: { inp: { slow: "stock", extra: 1, lost: "none" } } },
      { n: { e: "Make the shop slower than usual, and let somebody else get the blame", c: "Make web slower than usual, and let another service get the blame" }, ok: x => { const M = model(x.inp); return x.end && x.inp.slow === "web" && x.inp.extra > 0 && M.alone && M.top !== "web"; }, by: { inp: { slow: "web", extra: 1, lost: "payment" } } },
    ],
    think: ["Don't ask who had it longest. Ask who had it longest <b>without waiting for somebody else</b>.", "When two are at work at the same time, everybody waits for the slower one. Only that one is worth making faster.", "Give a thing its number at the very beginning, and pass it on with every part. Whoever forgets that gets the blame.", "First find the place, then the reason. A long line doesn't prove that somebody has worked badly."],
    life: ["A parcel is scanned at every stop. One number, many places: that's how you can see where it's stuck.", "In a hospital, your blood sample carries a number to the laboratory. Without it, nobody knows whose result it is.", "Your group's poster is late. Before you blame somebody, ask who was waiting for whom.", "Between real services, the trace id often travels in an HTTP header called <code>traceparent</code>. At a queue, it has to be put into the message."],
    map: [["Your skateboard", "One request"], ["Shop, workshop, wheel maker, painter", "The services <code>web</code>, <code>orders</code>, <code>stock</code> and <code>payment</code>"], ["The number on the tag", "The trace id"], ["The tag goes along with every part", "Context propagation, for example in an HTTP header"], ["A line in a book", "A span: one start and one end"], ["All lines with the same number", "A trace"], ["The days without waiting for others", "The own time of a span (often called self time)"], ["What is written next to the line", "A log line with the same trace id"]],
    limit: "The days, the milliseconds and the reasons are invented. In real traces, every span has an id of its own, and a child notes the id of its parent, not the name. The clocks of two servers never agree exactly, so the lines can be a little off. A real service can also work while it waits, and this count doesn't show that. And to save money, many systems keep only some of the traces.",
    pre: `from collections import namedtuple
Span = namedtuple("Span", "trace parent name start end")
spans, log, new_ids = [], [], iter(["t31", "t77"])`,
    py: inp => `LOST = ${inp.lost === "none" ? "None" : JSON.stringify(inp.lost)}
NOTES = ${JSON.stringify(Object.fromEntries(Object.entries(model(inp).note).map(([k, v]) => [k, v[1]])))}
total = serve("web", 0)
own, top, why = find("t31")
RESULT = [total, [list(s) for s in spans], own, top, [list(x) for x in why]]`,
  });
})();
// ==== cloud.gitops ====
// GitOps: an agent compares the cluster with Git, again and again. So a change by hand works at once, but only until the next round, and a commit lasts, but only works from the next round on. Everyday: a hotel room that Matti makes look like the book at reception, every morning.
(() => {
  const T = ["bed", "window", "lamp"], NAME = { bed: "worker", window: "web", lamp: "cache" }, NEXT = { bed: 0, window: 0, lamp: 0 };
  // two states for each thing: 0 as on the first page, 1 as somebody wished
  const VE = { bed: ["at the wall", "at the window"], window: ["closed", "open"], lamp: ["by the bed", "on the table"] }, VS = { bed: ["wall", "window"], window: ["closed", "open"], lamp: ["bed", "table"] }, VC = { bed: ["2.0", "2.1"], window: ["1.4", "1.5"], lamp: ["1 GB", "2 GB"] };
  const DO = { bed: ["push the bed to the wall", "push the bed to the window"], window: ["close the window", "open the window"], lamp: ["put the lamp next to the bed", "put the lamp on the table"] }, he = t => t.replace("push", "pushes").replace("close", "closes").replace("open the", "opens the").replace("put", "puts");
  const WHO = { first: "First page", you: "You", dad: "Dad", romy: "Romy", old: "First page again" }, DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], PART = ["morning", "evening", "night"], SHOWN = 4;
  const co = t => `<code>${t}</code>`, Cap = t => t[0].toUpperCase() + t.slice(1), and = L => L.join(", ").replace(/, ([^,]*)$/, " and $1"), opt = (...L) => L.map(([e, c]) => ({ e, c }));
  const times = (n, a, b) => n === 1 ? `1 ${a}` : `${n} ${b}`, num = (k, v) => VC[k][v].replace(" ", "\u00a0"), cv = (k, v) => `${co(NAME[k])}\u00a0${num(k, v)}`, SAME = co("in\u00a0sync");

  // ---------- the real thing ----------
  const book = (s, n = s.lines.length) => { const now = {}; for (const l of s.lines.slice(0, n)) for (const k in l.ch) now[k] = l.ch[k][1]; return now; };
  // a line counts if no later line that counts itself has taken it back, and if at least one thing is still as it said
  const works = (s, i) => { const now = book(s), gone = new Set(); for (let j = s.lines.length - 1; j > i; j--) if (s.lines[j].undo && !gone.has(j)) gone.add(s.lines[j].undo - 1); return i > 0 && !gone.has(i) && Object.keys(s.lines[i].ch).some(k => now[k] === s.lines[i].ch[k][1]); };
  function write(s, who, ch, undo) { const before = book(s); s.lines.push({ who, ch, undo }); s.part = 1; s.me = s.at = null; s.wetNow = false; if (s.own && before.window && !book(s).window) s.fixed = true; }
  function undo(s, i) { const now = book(s), ch = {}; for (const k in s.lines[i].ch) { const [o, n] = s.lines[i].ch[k]; if (now[k] === n) ch[k] = [n, o]; } if (Object.keys(ch).length) write(s, "you", ch, i + 1); return ch; }
  function old(s) { const now = book(s), ch = {}; for (const k of T) if (now[k]) ch[k] = [1, 0]; write(s, "old", ch); return ch; }
  function hand(s, k) { s.room[k] = 1 - s.room[k]; s.me = k; s.at = null; s.wetNow = false; return s.room[k]; }
  function night(s) { s.part = 2; s.me = s.at = null; s.wetNow = s.room.window === 1; if (s.wetNow) s.wet++; else s.dry++; }
  function round(s) {
    const lines = s.lines.length - s.seen, git = book(s), last = book(s, s.seen); s.day++; s.part = 0; s.me = null; s.wetNow = false;
    const comes = s.heal || lines > 0, did = comes ? T.filter(k => s.room[k] !== git[k]) : [], open = git.window && !s.room.window;
    for (const k of did) s.room[k] = git[k];
    s.kept = !comes && open ? s.kept + 1 : 0; s.at = comes ? did.includes("window") ? "window" : did[0] || "door" : null; s.did = did; s.seen = s.lines.length;
    s.out.push(comes ? did.length ? Object.fromEntries(did.map(k => [NAME[k], VC[k][git[k]]])) : "in sync" : "no new commit");
    s.lastRound = { lines, did: did.length }; return { comes, did, lines, by: did.filter(k => last[k] === git[k]), git };
  }
  const page = C => T.map(k => C ? `${NAME[k]}\u00a0${num(k, 0)}` : `${k} ${VE[k][0]}`).join(", ");   // the first page says something about everything
  const line = (l, C) => { const K = Object.keys(l.ch); return K.length > 1 ? C ? `${K.length} changes` : l.ch[K[0]][1] ? `${K.length} wishes again` : "like the first page" : C ? `${NAME[K[0]]} ${VC[K[0]][l.ch[K[0]][1]]}` : `${K[0]} ${VE[K[0]][l.ch[K[0]][1]]}`; };

  // ---------- drawing ----------
  const H = 154, HC = 160, box = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  const pen = () => { const sh = []; return { sh, poly: (k, pts, o = {}) => sh.push({ s: "poly", k, pts, ...o }), word: (k, x, y, v) => sh.push({ s: "text", k, x, y, v }), pic: (k, x, y, r, p, o = {}) => sh.push({ s: "pic", k, x, y, r, pic: p, ...o }) }; };
  const look = (s, k, bad) => bad ? "bad" : s.me === k || s.part === 0 && s.did.includes(k) ? "on" : s.tell && s.room[k] !== book(s)[k] ? "wait" : "";
  function cluster(s) {
    const { sh, poly, word, pic } = pen(), R = s.room, git = book(s), X = { window: 136, bed: 218, lamp: 300 }, P = { window: "browser", bed: "gear", lamp: "memory" };
    // the agent runs in the cluster as well, next to the programs that it looks after
    poly("cluster", box(1, 2, 345, HC - 16), { fill: "var(--plane)", line: "var(--inbd)" }); word("clustern", 44, HC - 30, "the cluster"); poly("apps", box(92, 7, 340, HC - 21), { fill: "var(--card)", line: "var(--inbd)" });
    pic("agent", 44, 34, 40, "robot", s.at ? { cls: "on" } : {}); word("agentn", 44, 72, "agent"); if (s.at && s.did.length) sh.push({ s: "arrow", k: "go", a: [68, 34], b: [90, 34], cls: "on" });
    word("time", 44, HC - 6, s.part === 0 ? `round ${s.day}` : `${s.part === 1 ? "before" : "until"} round ${s.day + 1}`); word("wet", 272, HC - 6, `orders lost in ${times(s.wet, "round", "rounds")}`);
    for (const k of T) {
      pic(k, X[k], 34, 40, P[k], { cls: look(s, k, k === "window" && s.wetNow), tap: k, lbl: `${NAME[k]} ${VC[k][R[k]]}. Set it to ${VC[k][1 - R[k]]} by hand` }); word(k + "n", X[k], 72, `${NAME[k]} ${VC[k][R[k]]}`);
      if (s.tell && R[k] !== git[k]) word(k + "b", X[k], 88, `Git: ${VC[k][git[k]]}`);
      if (s.me === k) { pic("me", X[k], 122, 28, "person"); word("men", X[k] + (k === "lamp" ? -38 : 38), 126, "by hand"); }
    }
    if (R.window) word("loses", X.window, 104, "loses orders");
    return sh;
  }
  function room(s) {
    const { sh, poly, word, pic } = pen(), R = s.room, git = book(s), night = s.part === 2, off = k => s.tell && R[k] !== git[k];
    const bx = R.bed ? 240 : 50, lx = R.lamp ? 146 : R.bed ? 186 : 104, ly = R.lamp ? 74 : 104, tap = k => ({ tap: k, lbl: `${Cap(k)}: ${VE[k][R[k]]}. ${Cap(DO[k][1 - R[k]])} yourself` });
    // a free place next to what somebody has just changed
    const spot = k => k === "bed" ? R.bed ? 296 : R.lamp ? 104 : 196 : k === "lamp" ? R.lamp ? 104 : R.bed ? 296 : 196 : 296;
    poly("wall", box(0, 0, 346, 122), { fill: "var(--card)", line: "transparent" }); poly("floor", box(0, 122, 346, H), { fill: "var(--plane)", line: "transparent" });
    // the window with the sea outside: a cross when it's closed, two wings when it's open
    poly("sky", box(196, 20, 284, 68), { fill: night ? "var(--acline)" : "var(--acsoft)", line: "transparent" }); poly("sea", box(196, 56, 284, 68), { fill: night ? "var(--mute)" : "var(--acline)", line: "transparent" });
    if (night) pic("rain", 240, 40, 36, "rain"); else pic("moonsun", 240, 38, 28, s.part ? "moon" : "sun");
    if (R.window) { poly("w1", [[196, 20], [172, 26], [172, 76], [196, 68]], { fill: "var(--acsoft)", line: "var(--mute)" }); poly("w2", [[284, 20], [308, 26], [308, 76], [284, 68]], { fill: "var(--acsoft)", line: "var(--mute)" }); }
    else sh.push({ s: "line", k: "x1", a: [240, 20], b: [240, 68], line: "var(--mute)" }, { s: "line", k: "x2", a: [196, 44], b: [284, 44], line: "var(--mute)" });
    // what can be pressed lies on top. The hand sits in the middle of the points: many of them in one corner keep it off the moon
    const wl = look(s, "window"); poly("window", [[196, 20], [284, 20], ...Array(12).fill([284, 68]), [196, 68]], { fill: "transparent", cls: wl, ...(wl ? {} : { line: "var(--ac)" }), ...tap("window") });
    pic("table", 146, 108, 46, "table"); pic("door", 328, 97, 50, "door");
    if (s.wetNow && !R.bed) poly("puddle", [[210, 130], [226, 126], [256, 126], [272, 130], [256, 135], [226, 135]], { fill: "var(--acline)", line: "transparent" });
    pic("bed", bx, 104, 50, "bed", { cls: look(s, "bed", s.wetNow && R.bed), ...tap("bed") }); pic("lamp", lx, ly, 26, "lamp", { cls: look(s, "lamp"), ...tap("lamp") });
    if (s.wetNow) for (let i = 0; i < 5; i++) sh.push({ s: "circle", k: "d" + i, x: 216 + i * 12, y: R.bed ? 78 + (i % 2) * 8 : 80 + (i * 17) % 40, r: 2.6, fill: "var(--ac)", line: "transparent" });
    word("time", 66, 12, `${DAYS[s.day % 7]} ${PART[s.part]}`); word("wet", 66, 28, `wet nights: ${s.wet}`);
    if (s.at) { const x = spot(s.at); pic("matti", x, 101, 38, "worker"); word("mattin", x, 131, "Matti"); }
    if (s.me) { const x = spot(s.me); pic("me", x, 101, 38, "child"); word("men", x, 131, "you"); }
    const says = k => `book: ${VS[k][git[k]]}`;
    if (off("window")) word("windowb", 240, 11, says("window")); if (off("bed")) word("bedb", bx - 2, 147, says("bed"));
    if (off("lamp")) word("lampb", ...(R.lamp ? [138, 47] : R.bed ? [158, 138] : [120, 77]), says("lamp"));
    return sh;
  }
  const alt = (s, C) => { const git = book(s); return C ? `${T.map(k => `${NAME[k]} ${VC[k][s.room[k]]}, Git says ${VC[k][git[k]]}`).join(". ")}. ${s.room.window ? "Orders are being lost" : "Orders are safe"}` : `${DAYS[s.day % 7]} ${PART[s.part]}. ${T.map(k => `${Cap(k)} ${VE[k][s.room[k]]}, the book says ${VE[k][git[k]]}`).join(". ")}${s.wetNow ? ". It rains in" : ""}`; };

  // ---------- what the learner presses ----------
  const SYNC = [16, 18, 2, 3, 4, 5, 6, 19, 20, 21, 22, 23], NONE = [16, 17], UNDO = [9, 2, 3, 4, 5, 6, 10, 11, 12, 13];
  const say = ch => ({ e: and(Object.keys(ch).map(k => `${k} ${VE[k][ch[k][1]]}`)), c: and(Object.keys(ch).map(k => cv(k, ch[k][1]))) });
  function press(s, k, add) {
    if (k.startsWith("line")) {
      const i = +k.slice(4) - 1, L = undo(s, i), w = say(L), done = Object.keys(L).every(x => s.room[x] === L[x][1]);
      if (!Object.keys(L).length) return add(null, s, `Line ${i + 1} doesn't count any more, because a later line says something else. So there's nothing to take back.`, `${co("c" + (i + 1))} has no effect any more, because a later commit has changed the same thing. So there's nothing to revert.`);
      return add(UNDO, s, `A new line takes back line ${i + 1}: ${w.e}. Line ${i + 1} stays in the book, and ${done ? "the room is already as the new line says" : "in the room, nothing has changed yet"}.`,
        `${co("revert")} adds a new commit: ${w.c}. ${co("c" + (i + 1))} stays in the history, and ${done ? "the cluster already runs what the new commit says" : "in the cluster, nothing has changed yet"}.`);
    }
    if (k === "old") {
      const w = say(old(s)), n = Object.keys(s.lines[s.lines.length - 1].ch).length;
      return add(null, s, `The first page is written again, as the newest entry: ${w.e}. ${n > 1 ? "So the wishes don't" : "So that wish doesn't"} count any more, but in the room, nothing has changed yet.`,
        `You take the first file and commit it again: ${w.c}. ${n > 1 ? `That's one commit, but it takes back ${n} changes. ` : ""}In the cluster, nothing has changed yet.`);
    }
    if (k === "next") {
      const git = book(s); night(s);
      add(null, s, s.wetNow ? `It rains in${s.room.bed ? ", right onto your bed" : ", and the floor gets wet"}. ${git.window ? "The window is open, just as the book says." : "The book says window closed, but Matti only comes in the morning."}` : `It rains all night, but the window is closed. ${git.window ? "Everything stays dry, although the book says: window open." : "Everything stays dry."}`,
        s.wetNow ? `Until the next round, ${co("web")} 1.5 loses orders. ${git.window ? "Git says 1.5, too." : "Git says 1.4, but the agent hasn't acted yet."}` : `Until the next round, ${co("web")} 1.4 is running, and no orders are lost.${git.window ? " But Git says 1.5." : ""}`);
      return morning(s, add);
    }
    const v = hand(s, k), same = book(s)[k] === v; if (s.part === 0) s.part = 1;
    add(null, s, `You ${DO[k][v]} yourself, and that works at once. ${same ? "And the book says the same." : `But the book still says: ${k} ${VE[k][1 - v]}.`}`,
      `You set ${co(NAME[k])} to ${num(k, v)} by hand, directly in the cluster, and that works at once. ${same ? "And Git says the same." : `But Git still says ${num(k, 1 - v)}.`}`);
  }
  function morning(s, add) {
    const { comes, did, lines, by, git } = round(s), many = lines > 1 && did.length < lines;
    if (!comes) { const open = T.filter(k => s.room[k] !== git[k]); return add(NONE, s, `There's no new line in the book, so Matti doesn't come. ${open.length ? `What you did by hand stays, although the book says: ${and(open.map(k => `${k} ${VE[k][git[k]]}`))}.` : "The room is like the book anyway."}`,
      `There's no new commit, and ${co("self_heal")} is off. So the agent does nothing. ${open.length ? `The change by hand stays, although Git says: ${and(open.map(k => cv(k, git[k])))}.` : "The cluster is like Git anyway."}`); }
    if (!did.length) return add(SYNC, s, lines ? "Matti compares, and has nothing to do: the room is already like the book." : "Matti compares, and has nothing to do: the room is like the book. So it stays as it is.",
      `The agent compares, and has nothing to do: ${SAME}. ${lines ? `The cluster already runs what the new ${lines === 1 ? "commit says" : "commits say"}.` : "So everything stays as it is."}`);
    const e = and(did.map(k => he(DO[k][git[k]]))), c = and(did.map(k => `${co(NAME[k])} to ${num(k, git[k])}`));
    add(SYNC, s, `Matti ${e}. ${many ? `He doesn't carry out ${times(lines, "line", "lines")} one by one: he only looks at what the book says in the end.` : by.length === did.length ? "The book still says so. What you do by hand only lasts until he comes." : by.length ? `He makes the whole room like the book, including what you had changed by hand.` : `That's what the new ${lines === 1 ? "line says" : "lines say"}, and nothing else is different.`}`,
      `The agent sets ${c}. ${many ? `It doesn't carry out ${times(lines, "commit", "commits")} one by one: it only looks at what Git says in the end.` : by.length === did.length ? "Git still says so. A change by hand only lasts until the agent acts." : by.length ? "It makes the whole cluster like Git, including what was changed by hand." : `That's what the new ${lines === 1 ? "commit says" : "commits say"}, and nothing else is different.`}`);
  }

  // what happens in the demonstration, as keys: the Python program does the same
  const script = inp => ({ line: ["you", "next", "dad", "romy", "next", "next", "line3", "next", "next"], page: ["you", "next", "dad", "romy", "next", "next", "old", "next", "next"], hand: inp.heal === "yes" ? ["you", "next", "dad", "romy", "next", "window", "next", "next"] : ["you", "next", "dad", "next", "window", "next", "next", "next", "romy", "next", "next"] })[inp.way];
  const by = (e, c) => ({ e, c });

  PLAY({
    id: "cloud.gitops",
    name: ({ way, heal }) => way === "hand" ? by("You close the window at night. Why is it open again?", heal === "yes" ? "A change by hand. Why is it gone a few minutes later?" : "A change by hand. Why is it gone after the next commit?") : way === "line" ? by("One new line in the book. When does the window close?", "One commit is reverted. When does the cluster change?") : by("The first page is back. Why has your bed moved, too?", "The first file is back. Why is more than web different?"),
    story: ({ heal }) => heal === "yes" ? by("Every morning, Matti makes your hotel room look just as the book at reception says. Every wish is a new line in it.", "Git says what should run. Every few minutes, an agent in the cluster compares it with Git, and corrects what is different.")
      : by("When there's a new line in the book at reception, Matti makes your hotel room look just as the book says.", "Git says what should run. When there's a new commit, an agent in the cluster makes everything there look exactly like Git."),
    task: ({ way }) => way === "hand" ? by("See why the window is open again. Then keep it closed, without one more wet night.", "See why web 1.5 comes back. Then keep web at 1.4, without losing one more order.")
      : way === "line" ? by("See when a new line begins to work. Then take back other lines, and see what Matti does.", "See when a revert begins to work. Then revert other commits, and see what the agent does.")
        : by("See what comes back with the first page. Then get the other two wishes back, but not Dad's.", "See what comes back with the first file. Then get worker and cache back, but not web 1.5."),
    press: by("Press a thing in the room to change it yourself. Press a line in the book to take it back.", "Press a thing in the cluster to change it by hand. Press a commit to revert it."),
    watch: ({ way }) => way === "hand" ? by("What does Matti follow: what you have done, or what the book says?", "What does the agent follow: what somebody has done by hand, or what Git says?")
      : way === "line" ? by("When does the window close? And what happens to the wishes that came later?", "When does web go back to 1.4? And what happens to the commits that came later?")
        : by("What does Matti change when the first page is back? Only the window?", "What does the agent change when the first file is back? Only web?"),
    got: ({ way }) => way === "hand" ? by("Matti only follows the book. What you change by hand works at once, but only until he comes. A new line only works when he comes, but then it lasts.", "The agent only follows Git. A change by hand works at once, but only until the agent acts. A commit only works when the agent acts, but then it lasts.")
      : way === "line" ? by("The book says how the room should be, and Matti makes it so when he comes. To take a wish back, nobody rubs it out: a new line says the opposite. All the other wishes stay.", "Git says how the cluster should be, and the agent makes it so in the next round. A revert deletes nothing: it adds a commit with the opposite. All the other changes stay.")
        : by("The first page says something about everything. So it didn't only take back the mistake, it took back two good wishes as well. To undo one change, have just that one line taken back.", "The first file says something about everything. So it didn't only take back the bug, it took back two good changes as well. To undo one change, revert just that one commit."),
    quiz: { q: by("In the morning, Matti looks around and says: everything is as it should be. What do you really know now?", "The agent reports: in sync. What do you really know now?"),
      opts: opt(["Nobody has changed anything", "Nobody has changed anything by hand"], ["The room looks like the book", "The cluster looks like Git"], ["The night was dry", "Customers can use the shop"]), a: 1,
      why: by("He only compares the room with the book. If there's a mistake in the book, he makes that mistake again and again, very carefully.", "It only compares the cluster with Git. A wrong version in Git is rolled out like a right one, and then the agent reports: in sync.") },
    start: { way: "hand", heal: "yes" },
    inputs: [
      { k: "way", n: by("What you try first", "What you try first"), t: "pick", opts: [["hand", by("close the window yourself", "change it by hand")], ["line", by("have Dad's line taken back", "revert the commit")], ["page", by("bring back the first page", "commit the first file")]] },
      { k: "heal", n: by("When Matti comes", "self_heal"), t: "pick", opts: [["yes", by("every morning", "True")], ["no", by("only when there's a new line", "False")]] },
    ],
    restart: true,
    tries: [
      { n: by("Have Dad's line taken back", "Revert the commit"), inp: { way: "line", heal: "yes" } },
      { n: by("Bring back the first page", "Commit the first file again"), inp: { way: "page", heal: "yes" } },
      { n: by("Matti only comes when there's a new line", "By hand, with self_heal off"), inp: { way: "hand", heal: "no" } },
    ],
    random: r => ({ way: ["hand", "line", "page"][Math.floor(r() * 3)], heal: r() < .5 ? "yes" : "no" }),
    hint: by("Each choice tells the story from the beginning. Afterwards, go on by yourself.", "Each choice starts from the beginning. Afterwards, go on by yourself."),
    code: `def wanted(commits):  # what Git says
    state = {}
    for commit in commits:
        for name, (old, new) in commit.items():
            state[name] = new  # newest wins
    return state

def revert(commits, i):  # a new commit
    now = wanted(commits)
    undo = {name: (new, old)
            for name, (old, new) in commits[i].items()
            if now[name] == new}
    commits.append(undo)

def sync(commits, cluster, seen, self_heal):
    if len(commits) == seen and not self_heal:
        return "no new commit"
    git = wanted(commits)
    diff = {name: value
            for name, value in git.items()
            if cluster[name] != value}
    cluster.update(diff)
    return diff or "in sync"`,
    run(inp, add) {
      const { way } = inp, heal = inp.heal === "yes", s = { lines: [{ who: "first", ch: { bed: [null, 0], window: [null, 0], lamp: [null, 0] } }], room: { ...NEXT }, heal, day: 0, part: 1, at: null, me: null, did: [], wet: 0, dry: 0, wetNow: false, seen: 1, fixed: false, from: 0, kept: 0, tell: false, own: false, lastRound: null, out: [] };
      const you = () => write(s, "you", { bed: [0, 1] }), dad = () => write(s, "dad", { window: [0, 1] }), romy = () => write(s, "romy", { lamp: [0, 1] });
      add(null, s, `The room is just as the first page of the book says. ${heal ? "Every morning, Matti compares the two." : "Matti only comes when there's a new line."}`,
        `The cluster runs exactly what the first file in Git says. ${heal ? "The agent runs there, too, and compares the two every few minutes." : "The agent runs there, too, but it only acts when there's a new commit."}`);
      you();
      add(null, s, "You'd like to see the sea from your bed, so reception writes a new line. In the room, nothing has changed yet.", `You commit a change: ${co("worker")} 2.1 instead of 2.0. In the cluster, nothing has changed yet.`);
      round(s);
      add(SYNC, s, "In the morning, Matti compares the room with the book. One thing is different, so he pushes the bed to the window.", `In the next round, the agent compares the cluster with Git. One thing is different, so it updates ${co("worker")}.`);
      const calm = heal || way !== "hand";
      if (calm) { dad(); romy(); round(s); add(SYNC, s, "Dad wants fresh air, and your sister Romy wants light for drawing at the table. That makes two new lines, and in the morning, Matti does both.", `Two more commits: ${co("web")} 1.5, and more memory for ${co("cache")}. In the next round, the agent does both.`); }
      else { dad(); round(s); add(SYNC, s, "Dad wants fresh air. That makes one more line, and in the morning, Matti opens the window.", `One more commit: ${co("web")} 1.5. The agent sees it, and updates ${co("web")}.`); }
      night(s);
      add(null, s, "At night, it rains in, right onto your bed. Matti has done exactly what the book says: the mistake is in Dad's line.", `${co("web")} 1.5 has a bug: it loses orders. The agent has done exactly what Git says: the mistake is in that commit.`);

      if (way === "hand") {
        hand(s, "window");
        add(null, s, "You get up and close the window yourself. That works at once: for the rest of the night, it stays dry.", `You set ${co("web")} back to 1.4 by hand, directly in the cluster. That works at once: no more orders are lost.`);
        if (heal) {
          round(s);
          add(SYNC, s, "Matti opens the window again, because the book says: window open. He doesn't know who closed it, or why.", `The agent sets ${co("web")} to 1.5 again, because Git says so. This is called self-healing. It doesn't know who changed it, or why.`,
            { q: by("In the morning, Matti comes in, as always. The window is closed. What does he do?", `${co("web")} 1.4 is running now, but Git says 1.5. What does the agent do in the next round?`),
              opts: opt(["He leaves it closed: somebody wanted that", "It leaves 1.4: the newest change counts"], ["He asks you why it's closed", "It asks you which one is right"], ["He opens it again", "It sets web to 1.5 again"]), a: 2,
              why: by("He makes the room like the book, and the book says: window open. Who changed something, and when, doesn't matter to him.", "It makes the cluster like Git, and Git says 1.5. Who changed something, and when, doesn't matter to the agent.") });
          night(s);
          add(null, s, "The next night, it rains in again. What you do by hand only lasts until Matti comes.", `${co("web")} 1.5 is running again, and loses orders. A change by hand only lasts until the next round.`);
          round(s); s.part = 1; s.at = null;
          add(SYNC, s, "On Friday, Matti has nothing to do: the room is just like the book. But tonight, it will rain in again. Can you stop that?", `In the next round, the agent has nothing to do: ${SAME}. But orders are still being lost. Can you stop that?`,
            { q: by("What keeps the window closed from now on, and leaves the other wishes as they are?", `What keeps ${co("web")} at 1.4 from now on, and leaves the other changes as they are?`),
              opts: opt(["Close it yourself once more", "Set it to 1.4 by hand once more"], ["Have Dad's line taken back", "Revert the commit with web 1.5"], ["Have the first page written again", "Commit the first file once more"]), a: 1,
              why: by("Matti follows the book, so the book has to change. With the first page, your bed and Romy's lamp would go back as well.", "The agent follows Git, so Git has to change. With the first file, worker and cache would go back as well.") });
        } else {
          round(s); night(s); round(s); night(s); round(s); s.part = 1;
          add(NONE, s, "Nobody has written anything new, so Matti doesn't come. It rains two more nights, but the window stays closed.", `There's no new commit, and ${co("self_heal")} is off. So for some rounds, nothing happens, and ${co("web")} stays at 1.4.`,
            { q: by("In the morning, there's nothing new in the book. What happens to the closed window?", `${co("web")} 1.4 is running now, but Git says 1.5. There's no new commit. What does the agent do?`),
              opts: opt(["It stays closed: Matti doesn't come", "Nothing: it only acts when there's a new commit"], ["Matti opens it again", "It sets web to 1.5 again"], ["Matti writes it into the book", "It writes 1.4 into Git"]), a: 0,
              why: by("Matti only comes when there's a new line. So nobody notices that the room isn't like the book any more.", "With self_heal off, a change in the cluster doesn't start anything. Some tools show that the two differ, but they don't correct it.") });
          romy();
          add(null, s, "On Saturday, your sister Romy wants light for drawing at the table. That makes a new line about the lamp. It has nothing to do with the window.", `Somebody commits a change: more memory for ${co("cache")}. It has nothing to do with ${co("web")}.`);
          round(s);
          add(SYNC, s, "Matti puts the lamp on the table, and opens the window. When he comes, he makes the whole room like the book.", `The agent updates ${co("cache")}, and sets ${co("web")} to 1.5 again. When it acts, it makes the whole cluster like Git.`,
            { q: by("What does Matti do on Sunday morning?", "What does the agent do now?"),
              opts: opt(["He only does what the new line says", "It only does what the new commit says"], ["He moves the lamp, and opens the window", "It updates cache, and sets web to 1.5"], ["He sees the closed window, and asks you", "It sees the difference, and asks you"]), a: 1,
              why: by("He doesn't carry out single lines. He compares the whole room with the book, and there, two things are different.", "It doesn't carry out single commits. It compares the whole cluster with Git, and there, two things are different.") });
          night(s); add(null, s, "And it rains in again, four nights after you closed the window.", `And ${co("web")} 1.5 loses orders again, long after you had changed it by hand.`);
          round(s); s.part = 1;
          add(NONE, s, "On Monday, there's nothing new in the book, so Matti doesn't come. But tonight, it will rain in again. Can you stop that?", "There's no new commit, so the agent does nothing. But orders are still being lost. Can you stop that?");
        }
      } else {
        round(s);
        const page = way === "page", ch = page ? old(s) : undo(s, 2);
        add(page ? null : UNDO, s, page ? "On the first page, the window was still closed. So on Thursday, reception writes that whole page into the book again, as the newest entry." : "On Thursday, you tell reception. They write a new line: window closed. Dad's line stays in the book, but it doesn't count any more.",
          page ? `In the first file, ${co("web")} was still 1.4. So you commit that whole file once more, as the newest commit.` : `You revert the commit. That adds a new one: ${co("web")} 1.4. The old commit stays in the history, but it doesn't count any more.`);
        night(s);
        add(null, s, "It rains in once more. The book says closed, but nobody has closed the window yet: Matti only comes in the morning.", `Until the next round, ${co("web")} 1.5 still loses orders. Git says 1.4, but nobody has changed the cluster yet.`,
          { q: by("The book now says: window closed. Tonight, it will rain again. Does your bed stay dry?", `Git now says ${co("web")} 1.4. Are the orders safe from this moment on?`),
            opts: opt(["Yes: the book says closed", "Yes: Git says 1.4"], ["No: Matti only comes in the morning", "No: the agent hasn't acted yet"], ["No: Dad's line is still in the book", "No: 1.5 is still in the history"]), a: 1,
            why: by("A line only says how the room should be. The window is closed when Matti has done it.", "A commit only says what should run. It runs when the agent has done it.") });
        round(s);
        add(SYNC, s, page ? "Matti closes the window. But he also pushes your bed to the wall, and takes the lamp from the table: that's what the first page says." : "Matti only closes the window, because nothing else is different. Your bed and Romy's lamp stay where they are.",
          page ? `The agent sets ${co("web")} to 1.4. But ${co("worker")} and ${co("cache")} go back as well: that's what the first file says.` : `The agent only updates ${co("web")}, because nothing else is different. ${co("worker")} and ${co("cache")} stay as they are.`,
          page ? { q: by("In the morning, Matti compares the room with the book. What does he do?", "The agent compares the cluster with Git. What does it do?"),
            opts: opt(["He only closes the window", "It only updates web"], ["He puts all three things back", "It sets all three things back"], ["Nothing: the first page is too old", "Nothing: the first file is out of date"]), a: 1,
            why: by("The first page says something about all three things. So the wishes that came later don't count any more.", "The first file says something about all three things. So the changes that came later don't count any more.") }
            : { q: by("Romy's line about the lamp was written after Dad's line. What does Matti do in the morning?", `The commit for ${co("cache")} came after the one for ${co("web")}. What does the agent do now?`),
              opts: opt(["He closes the window, and nothing else", "It updates web, and nothing else"], ["He closes the window, and moves the lamp back", "It sets web and cache back"], ["Nothing: two lines contradict each other", "Nothing: two commits contradict each other"]), a: 0,
              why: by("For each thing, the newest line counts. There's a new one about the window, but none about the lamp.", "For each name, the newest commit counts. There's a new one about web, but none about cache.") });
        night(s); round(s); s.part = 1; s.at = null;
        add(s.heal ? SYNC : NONE, s, page ? "The next night is dry. But you can't see the sea any more, and Romy has no light at the table. Can you get these two wishes back?" : `The next night is dry, and in the morning, ${heal ? "Matti has nothing to do" : "Matti doesn't come: there's nothing new"}. It stays like this until there's another line.`,
          page ? `No more orders are lost. But ${co("worker")} and ${co("cache")} are old now, too. Can you get these two changes back?` : `No more orders are lost, and ${heal ? `the agent has nothing to do: ${SAME}` : "without a new commit, the agent does nothing"}. It stays like this until there's another commit.`);
      }
      return end(s);
    },
    acts: (s, { code }) => [
      { k: "next", n: by("Next day", "Next round"), ic: code ? "sync" : "moon" },
      { k: "old", n: by("First page again", "First file again"), ic: "history", off: T.every(k => !book(s)[k]) },
    ],
    act(s, k, add, inp, { skipped }) {
      if (!s.own) { s.own = s.tell = true; s.kept = s.dry = 0; s.from = s.wet; s.lastRound = null; }
      // pressed in the middle of the story: it goes on to its end first, and the first sentence says so
      const pre = skipped ? [`The story first goes on to ${DAYS[s.day % 7]} ${PART[s.part]}. `, `The run first goes on to round ${s.day}. `] : ["", ""]; let first = true;
      press(s, k, (l, st, e, c) => { add(l, st, first ? pre[0] + e : e, first ? pre[1] + c : c); first = false; });
    },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const n = s.lines.length, from = Math.max(0, n - SHOWN), git = book(s);
      return [
        { t: "scene", k: "room", h: (C ? HC : H) + 14, mw: 460, down: true, x: [0, 346], y: [0, C ? HC : H], shapes: C ? cluster(s) : room(s), alt: alt(s, C) },
        { t: "lines", k: "book", prose: !C, can: C ? "Press a commit to revert it" : "Press a line to take it back", cap: `${C ? "Git: the commits" : "The book at reception"}${from ? ` (the last ${SHOWN} of ${n})` : ""}`,
          items: s.lines.slice(from).map((l, j) => { const i = from + j, on = !i || works(s, i), full = l.who === "first" || l.who === "old"; return { k: "l" + i, cls: !on ? "dim" : i >= s.seen ? "on" : "",
            v: (C ? `c${i + 1} ${l.undo ? `Revert c${l.undo}: ` : full ? `first file${i ? " again" : ""}: ` : ""}` : `${i + 1}. ${WHO[l.who]}: `).replace(full && !on ? /: $/ : /$/, "") + (full ? on ? page(C) : "" : line(l, C)),
            sub: l.undo && !C ? `takes back ${l.undo}` : !on ? C ? "undone" : "doesn't count" : undefined, ...(i && on ? { tap: "line" + (i + 1), lbl: C ? `Commit c${i + 1}: ${full ? page(true) : line(l, true)}. Revert it` : `Line ${i + 1}, ${WHO[l.who]}: ${full ? page(false) : line(l, false)}. Take it back` } : {}) }; }) },
        { t: "table", k: "both", more: true, cap: C ? "Git and the cluster" : "The book and the room", cols: C ? ["", "Git", "cluster", "same?"] : ["", "The book", "The room", "same?"], rows: T.map(k => ({ k, cls: git[k] !== s.room[k] ? "bad" : "", cells: [C ? NAME[k] : Cap(k), C ? VC[k][git[k]] : VE[k][git[k]], C ? VC[k][s.room[k]] : VE[k][s.room[k]], git[k] === s.room[k] ? "yes" : "no"] })) },
      ];
    },
    goals: [
      { n: by("No more wet nights: after two nights, the window is still closed, and you and Romy keep your wishes", "No more lost orders: after two rounds, web is still at 1.4, and worker 2.1 and cache 2 GB stay"), ok: x => { const s = x.s, g = book(s); return x.end && s.fixed && s.wet === s.from && s.dry > 1 && s.part === 0 && T.every(k => s.room[k] === g[k] && g[k] === (k === "window" ? 0 : 1)); }, by: { inp: { way: "hand", heal: "yes" }, acts: ["window", "line3", "next", "next"] } },
      { n: by("Write three lines in one evening, and leave Matti only one thing to do", "Make three commits between two rounds, and leave the agent only one thing to change"), ok: x => x.end && !!x.s.lastRound && x.s.lastRound.lines >= 3 && x.s.lastRound.did === 1, by: { inp: { way: "hand", heal: "yes" }, acts: ["line3", "line5", "line6", "next"] } },
      { n: by("Close the window only by hand, and find it closed after three mornings", "Set web to 1.4 only by hand, and find it unchanged after three rounds"), ok: x => x.end && x.s.kept >= 3, by: { inp: { way: "hand", heal: "no" }, acts: ["window", "next", "next", "next"] } },
    ],
    think: ["Ask two things about every change: does it work now, and will it still be there tomorrow? By hand gives you the first, the book gives you the second.", "Don't look for the last good page. Look for the <b>one line</b> that was wrong, and have only that taken back.", "If something keeps coming back, find out where it's written down. That's the place to change.", "When it's urgent, you need both: a change by hand alone doesn't last, and a new line alone works too late."],
    life: ["You turn up the heating by hand. At ten, it goes down again by itself, because the timer says so.", "You take a song off your phone. After the next sync, it's back, because it's still in the playlist on your computer.", "You correct a wrong price on the menu with a pen. But tomorrow's menus are printed from the file, and there it's still wrong."],
    map: [["The book at reception", "The Git repository: the desired state"], ["A new line", "A commit, usually a merged pull request"], ["The room", "The cluster: the live state"], ["Matti, every morning", "The agent (Argo CD, Flux), every few minutes"], ["You close the window yourself", "A change by hand in the cluster: drift"], ["Matti opens it again", "Self-heal"], ["Have one line taken back", "<code>git revert</code>: a new commit with the opposite"], ["The first page again", "Committing an old version of the file"]],
    limit: "Invented: the versions, and that it rains every night. A real agent often puts back a change by hand within seconds or minutes. So in an emergency, a team can pause the agent, repair the cluster by hand, and write the repair into Git before the agent goes on. Whether an agent puts back such changes at all is a setting. With the setting off, a real agent often still shows the difference, while Matti doesn't even come. Taking back a commit always works here; in a real project, it can end in a conflict if later commits have changed the same line. And a real update takes a while, because the copies are replaced step by step.",
    py: (inp, acts) => `first = {"worker": "2.0", "web": "1.4", "cache": "1 GB"}
new = {"worker": "2.1", "web": "1.5", "cache": "2 GB"}
names = {"bed": "worker", "window": "web", "lamp": "cache", "you": "worker", "dad": "web", "romy": "cache"}
commits, cluster, seen, out = [{n: (None, v) for n, v in first.items()}], dict(first), 1, []
for k in ${JSON.stringify(script(inp).concat(acts))}:
    if k == "next":
        out.append(sync(commits, cluster, seen, ${inp.heal === "yes" ? "True" : "False"}))
        seen = len(commits)
    elif k == "old":
        now = wanted(commits)
        commits.append({n: (now[n], v) for n, v in first.items() if now[n] != v})
    elif k.startswith("line"):
        i, now = int(k[4:]) - 1, wanted(commits)
        if any(now[n] == v for n, (_, v) in commits[i].items()):
            revert(commits, i)
    elif k in ("you", "dad", "romy"):
        n = names[k]
        commits.append({n: (first[n], new[n])})
    else:
        n = names[k]
        cluster[n] = new[n] if cluster[n] == first[n] else first[n]
RESULT = [out, cluster, wanted(commits), len(commits)]`,
    out: R => end(R.steps[R.steps.length - 1].s),
  });
  function end(s) { const g = book(s), f = o => Object.fromEntries(T.map(k => [NAME[k], VC[k][o[k]]])); return [s.out, f(s.room), f(g), s.lines.length]; }
})();
