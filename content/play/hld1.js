// ==== hld.lb ====
{
// Load balancing: who is sent to which till, what happens behind a slow one, and what a health check is for.
(() => {
  const T = ["A", "B", "C"], SLOW = 4;
  const crowd = ["Ana", "Ben", "Cho", "Dev", "Eli", "Fay", "Gus", "Hal", "Ivy", "Jon", "Kai", "Leo", "Mia", "Nia", "Oli", "Pia", "Raj", "Sue", "Tia", "Uma", "Vic", "Wes", "Yan", "Zoe"];
  const regulars = ["Ana", "Ben", "Cho", "Dev", "Ana", "Eli", "Gus", "Ana", "Fay", "Dev", "Ana", "Hal", "Cho"];   // for the third rule: some come back
  const who = (rule, k) => { const L = rule === "hash" ? regulars : crowd; return L[k % L.length]; };
  const crc = t => { let c = -1; for (const ch of t) { c ^= ch.charCodeAt(0); for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 0xEDB88320 : c >>> 1; } return (c ^ -1) >>> 0; };
  const PICK = {
    rr: R`        # round robin: everyone in turn
        server = self.healthy[self.turn % len(self.healthy)]
        self.turn += 1
        return server`,
    least: R`        # least connections; on a tie, the first server
        return min(self.healthy, key=lambda s: s.active)`,
    hash: R`        # the same user always gets the same number
        i = crc32(user.encode()) % len(self.healthy)
        return self.healthy[i]`,
  };
  const src = rule => R`# a server has: name, active (requests in progress),
# accept(user), which is False when it is down, is_up()
class LoadBalancer:
    def __init__(self, servers):
        self.servers = servers
        self.healthy = list(servers)
        self.turn = 0

    def pick(self, user):
` + PICK[rule] + R`

    def send(self, user):
        if not self.healthy:
            return "no server"
        server = self.pick(user)
        if not server.accept(user):
            return "failed"
        return server.name

    def health_check(self):
        self.healthy = [s for s in self.servers if s.is_up()]`;
  // line numbers, found by what is written there
  const at = (rule, ...L) => { const S = src(rule).split("\n"); return L.map(t => S.findIndex(l => l.includes(t)) + 1); };
  const LINES = { rr: ["self.turn %", "self.turn +=", "return server"], least: ["return min("], hash: ["crc32(", "healthy[i]"] };
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const code = t => `<code>${t}</code>`, people = n => n === 1 ? "1 person" : n + " people", times = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const waiting = s => s.srv.reduce((a, q) => a + q.q.length, 0), lost = s => s.away + s.srv.reduce((a, q) => a + q.lost, 0), paid = s => s.srv.reduce((a, q) => a + q.served, 0);

  function choose(s, rule, user) {
    if (rule === "rr") return s.ok[s.turn % s.ok.length];
    if (rule === "least") return s.ok.reduce((b, i) => s.srv[i].q.length < s.srv[b].q.length ? i : b);
    return s.ok[crc(user) % s.ok.length];
  }
  function send(s, inp, add, front) {
    const { rule } = inp, user = who(rule, s.n), id = s.n, again = rule === "hash" && s.seen.includes(user);
    const once = (k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
    s.gone = [];
    if (!s.ok.length) {
      s.n++; s.away++; s.went.push("no server"); s.after = 0; s.pick = null; s.gone = [{ id, n: user, at: -1 }];
      return add(at(rule, "if not self.healthy", '"no server"'), s, `As far as Sam knows, every till is broken, so ${user} is sent home. That's one more lost.`, `${code("healthy")} is empty, so there's nowhere to send ${code(user)}. A real load balancer usually answers with error 503.`);
    }
    const i = choose(s, rule, user), q = s.srv[i], len = q.q.length, free = s.ok.filter(k => k !== i && s.srv[k].up && !s.srv[k].q.length), dead = !q.up;
    const Q = { opts: T.map(t => ({ e: "Till " + t, c: "server " + t })), a: i }, qe = `${user} is next. Where does Sam send them?`, qc = `Request from ${user}. Which server does pick() return?`;
    let ask = null;
    if (dead) ask = once("dead", { q: { e: `Till ${T[i]} is broken, but Sam hasn't walked past it yet. Where does Sam send ${user}?`, c: `Server ${T[i]} is down, and no health check has run since. Which server does pick() return for ${user}?` }, ...Q, why: rule === "least" ? { e: `A broken till has nobody in line, so to Sam it looks like the best one of all.`, c: `A dead server has active = 0, so least connections likes it best. Until the check runs, it swallows request after request.` } : { e: "Sam only knows what they saw on the last round. Until the next one, the rule goes on as if nothing had happened.", c: "pick() only looks at self.healthy, and that list is as old as the last health check." } });
    else if (rule === "rr" && len && free.length) ask = once("busy", { q: { e: qe, c: qc }, ...Q, why: { e: `Taking turns only asks who is next in turn. Nobody looks at the lines, so a slow till gets as many people as a fast one.`, c: `Round robin only counts: turn % ${s.ok.length}. It never looks at how busy a server is.` } });
    else if (rule === "least" && s.n > 3 && s.ok.every(k => k === i || s.srv[k].q.length > len)) ask = once("busy", { q: { e: qe, c: qc }, ...Q, why: { e: `Till ${T[i]} has ${len ? people(len) : "nobody"} in line, fewer than any other. Whose turn it would be doesn't matter here.`, c: `active is ${len} there, less than anywhere else. Least connections doesn't count turns.` } });
    else if (again) ask = once("again", { q: { e: `${user} is back with another basket. Where does Sam send them?`, c: `Another request from ${user}. Which server does pick() return?` }, ...Q, why: { e: `Same name, same till. That till may still remember them, and Sam needs no list of who went where.`, c: `The same text always gives the same crc32, so the same user gets the same server, without a table.` } });
    if (front && ask) s.pick = null, add(null, s, `${user} walks up to Sam, who has to choose a till.`, `A request from ${code(user)} arrives. ${code("pick")} has to choose a server.`);
    const l0 = at(rule, "if not self.healthy", "self.pick(user)").concat(at(rule, ...LINES[rule]), at(rule, "if not server.accept"));
    const nr = s.ok.length, tie = s.ok.filter(k => s.srv[k].q.length === len);
    const E = rule === "rr" ? nr > 1 && s.prev === i ? `Sam keeps counting, now with ${nr} tills, and lands on till ${T[i]} again` : `It's till ${T[i]}'s turn` : rule === "least" ? tie.length > 1 ? `Tills ${and(tie.map(k => T[k]))} ${len ? "share the shortest line" : "have nobody in line"}, and ${T[i]} comes first` : `Till ${T[i]} has ${len ? "the shortest line" : "nobody in line"}` : again && s.last[user] !== i ? `With ${nr === 1 ? "only 1 till" : nr + " tills"} to choose from, the name ${user} now means till ${T[i]}` : again ? `The name ${user} means till ${T[i]}, like last time` : `Sam turns the name ${user} into a number, and that number means till ${T[i]}`;
    const C = rule === "rr" ? `${code(`${s.turn} % ${nr} = ${s.turn % nr}`)}, so ${code("pick")} returns server ${T[i]}.` : rule === "least" ? `Active: ${s.ok.map(k => `${T[k]} ${s.srv[k].q.length}`).join(", ")}. ${code("min")} picks ${T[i]}.` : `${code(`crc32("${user}") % ${nr} = ${crc(user) % nr}`)}, so it's server ${T[i]}${again && s.last[user] !== i ? `. Before, it was ${T[s.last[user]]}: when ${code("healthy")} changes, users move` : again ? ", as before" : ""}.`;
    s.n++; s.turn++; s.pick = s.prev = i; s.seen.push(user); s.last[user] = i;
    if (dead) {
      q.lost++; s.went.push("failed"); s.after = 0; s.gone = [{ id, n: user, at: i }];
      add(l0.concat(at(rule, '"failed"')), s, `${E}, so ${user} goes there. But the till is broken, and ${user} leaves without paying. Sam can't see it from the front.`, `${C} It's down, but still in ${code("healthy")}, so ${code("accept")} returns False: this request fails.`, ask);
    } else {
      q.q.push({ id, n: user }); s.went.push(T[i]); s.max = Math.max(s.max, q.q.length); if (s.srv.some((x, k) => !x.up && !s.ok.includes(k))) s.after++;
      const note = !len ? "" : free.length ? ` ${people(len)[0] === "1" ? "Someone is" : people(len) + " are"} already there, while till${free.length > 1 ? "s" : ""} ${and(free.map(k => T[k]))} ${free.length > 1 ? "are" : "is"} free.` : ` Now ${people(len + 1)} are in that line.`;
      add(l0.concat(at(rule, "return server.name")), s, `${E}, so ${user} goes there.${note}`, `${C} It now has ${times(len + 1, "active request")}.${rule === "rr" && len && free.length ? ` ${and(free.map(k => T[k]))} ${free.length > 1 ? "are" : "is"} idle, but round robin doesn't look.` : ""}`, ask);
    }
  }
  function minute(s, inp, add) {
    const { rule, every } = inp, once = (k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
    s.gone = []; s.pick = null;
    const heads = s.srv.map((q, i) => q.up && q.q.length ? { i, n: q.q[0].n } : null).filter(Boolean), done = [], busy = [];
    s.t++;
    for (const [i, q] of s.srv.entries()) if (q.up && q.q.length) { q.spent++; if (q.spent >= (q.slow ? SLOW : 1)) { q.spent = 0; q.served++; done.push([q.q.shift().n, i]); } else busy.push([q.q[0].n, i, (q.slow ? SLOW : 1) - q.spent]); }
    const ask = s.t === 1 && heads.length === 2 ? once("slow", { q: { e: "One minute goes by. Who has paid and can go?", c: "One second goes by. Whose request is finished?" }, opts: [`Only ${heads[0].n}`, `Only ${heads[1].n}`, `Both, ${heads[0].n} and ${heads[1].n}`], a: done.length === 2 ? 2 : done.length ? heads.findIndex(h => h.i === done[0][1]) : 0, why: { e: busy.length ? `Till ${T[busy[0][1]]} is slow: it needs ${SLOW} minutes for each person. The others need 1.` : "Both tills are fast: one minute for each person.", c: busy.length ? `Server ${T[busy[0][1]]} is slow: ${SLOW} s for each request. The others need 1 s.` : "Both servers are fast: 1 s for each request." } }) : null;
    const E = done.length ? `${and(done.map(d => `${d[0]} (till ${T[d[1]]})`))} ${done.length > 1 ? "have" : "has"} paid.` : heads.length ? "Nobody is finished yet." : "The tills have nothing to do.", E2 = busy.map(b => `${b[0]} needs ${times(b[2], "more minute")} at the slow till ${T[b[1]]}.`).join(" ");
    const C = done.length ? `Finished: ${done.map(d => `${d[0]} on ${T[d[1]]}`).join(", ")}.` : heads.length ? "No request finished." : "All servers are idle.", C2 = busy.map(b => `${T[b[1]]} needs ${b[2]} s more for ${b[0]}.`).join(" ");
    add(null, s, `A minute goes by. ${E} ${E2}`, `One second passes: ${code(`now = ${s.t}`)}. ${C} ${C2}`, ask && done.length ? ask : null);
    if (s.t % every) return;
    const was = s.ok, now = [0, 1, 2].filter(i => s.srv[i].up), out = was.filter(i => !now.includes(i)), back = now.filter(i => !was.includes(i));
    const q = out.length ? once("check", { q: { e: "Now Sam walks along the tills. What does that change?", c: "Now health_check() runs. What does it change?" }, opts: [{ e: "The people who left come back", c: "The failed requests are sent again" }, { e: `Sam stops sending people to till ${T[out[0]]}`, c: `${T[out[0]]} is taken out of healthy` }, { e: `Till ${T[out[0]]} gets repaired`, c: `Server ${T[out[0]]} is restarted` }], a: 1, why: { e: "Looking doesn't repair anything. But from now on, Sam works with the tills that really work.", c: "The check only updates a list. That's enough: pick() chooses from healthy, so nothing goes to a dead server any more." } }) : null;
    s.ok = now; if (out.length) s.after = 0;
    add(at(rule, "is_up()]"), s, `${every === 1 ? "Every minute" : `Every ${every} minutes`}, Sam walks along the tills. ${out.length ? `Till${out.length > 1 ? "s" : ""} ${and(out.map(i => T[i]))} ${out.length > 1 ? "are" : "is"} broken, so nobody is sent there from now on.` : ""}${back.length ? ` Till${back.length > 1 ? "s" : ""} ${and(back.map(i => T[i]))} ${back.length > 1 ? "work" : "works"} again and will get people again.` : ""}${out.length || back.length ? "" : now.length === 3 ? "All three work, so nothing changes." : "Nothing is different from the last round."}`,
      `${code("health_check")} asks every server ${code("is_up()")}. ${out.length ? `${and(out.map(i => T[i]))} didn't answer and ${out.length > 1 ? "are" : "is"} left out.` : ""}${back.length ? ` ${and(back.map(i => T[i]))} ${back.length > 1 ? "are" : "is"} back.` : ""} ${code(`healthy = [${now.map(i => T[i]).join(", ")}]`)}`, q);
  }

  PLAY({
    id: "hld.lb",
    name: { e: "Which till should the next shopper go to?", c: "A load balancer with health checks" },
    story: { e: "Sam stands in front of three tills and sends every shopper to one of them. A till can be slow, and a till can break. Try different rules and see where the lines grow.", c: "Shoppers are <b>requests</b>, tills are <b>servers</b>, Sam is the <b>load balancer</b>. The rule is in <code>pick</code>, and <code>health_check</code> finds dead servers." },
    start: { rule: "rr", slow: "B", every: 3 },
    inputs: [
      { k: "rule", n: { e: "Sam's rule", c: "pick()" }, t: "pick", opts: [["rr", { e: "In turn", c: "Round robin" }], ["least", { e: "Shortest line", c: "Least connections" }], ["hash", { e: "By name", c: "Hash" }]] },
      { k: "slow", n: { e: "Slow till", c: "Slow server" }, t: "pick", opts: [["none", { e: "None", c: "None" }], ["A", "A"], ["B", "B"], ["C", "C"]] },
      { k: "every", n: { e: "Sam checks every", c: "Health check every" }, t: "range", min: 1, max: 6, fmt: (v, c) => v + (c ? " s" : " min") },
    ],
    tries: [
      { n: { e: "Shortest line instead", c: "Least connections instead" }, inp: { rule: "least", slow: "B", every: 3 } },
      { n: { e: "Three equal tills", c: "Equal servers" }, inp: { rule: "rr", slow: "none", every: 3 } },
      { n: { e: "Always the same till for a name", c: "The same server for a user" }, inp: { rule: "hash", slow: "none", every: 3 } },
    ],
    random: r => ({ rule: ["rr", "least", "hash"][Math.floor(r() * 3)], slow: ["none", "A", "B", "C"][Math.floor(r() * 4)], every: 1 + Math.floor(r() * 6) }),
    hint: { e: "Press a till to make it slow, again to break it, and once more to repair it. A new rule replays the first 8 shoppers.", c: "Press a server to make it slow, again to kill it, and once more to bring it back. A new rule replays the first 8 requests." },
    code: ({ rule }) => src(rule),
    run(inp, add) {
      const s = { t: 0, n: 0, turn: 0, ok: [0, 1, 2], srv: T.map(t => ({ q: [], spent: 0, up: true, slow: inp.slow === t, served: 0, lost: 0 })), away: 0, went: [], pick: null, gone: [], asked: {}, seen: [], last: {}, max: 0, after: 0, steady: inp.slow !== "none", prev: null };
      const sl = inp.slow === "none" ? "All three need 1 minute for each person." : `Till ${inp.slow} is slow: ${SLOW} minutes for each person instead of 1.`;
      const how = { rr: "Sam's rule: everyone in turn, A, B, C, A, B, C.", least: "Sam's rule: always the shortest line.", hash: "Sam's rule: the name decides, so the same person always gets the same till." }[inp.rule];
      add(at(inp.rule, "self.servers = servers", "self.healthy = list", "self.turn = 0"), s, `Three tills are open. ${sl} ${how} Two shoppers come every minute.`, `Three servers, all in ${code("healthy")}. ${inp.slow === "none" ? "Each request takes 1 s." : `A request takes 1 s, but ${SLOW} s on server ${inp.slow}.`} Two requests arrive every second.`);
      for (let k = 0; k < 4; k++) { send(s, inp, add); send(s, inp, add); minute(s, inp, add); }
      return s.went;
    },
    acts: s => {
      const [, b, c] = s.srv;
      return [
        { k: "one", n: { e: "1 shopper", c: "1 request" }, ic: "plus" },
        { k: "five", n: { e: "5 at once", c: "5 at once" }, ic: "plus", off: waiting(s) > 20 },
        { k: "min", n: { e: "1 minute", c: "Wait 1 s" }, ic: "clock" },
        !b.up ? { k: "open1", n: { e: "Repair till B", c: "Restart B" }, ic: "tool" } : b.slow ? { k: "fast1", n: { e: "Till B: faster", c: "B: fast again" }, ic: "quick" } : { k: "slow1", n: { e: "Till B: slower", c: "B: slow" }, ic: "slow" },
        c.up ? { k: "kill2", n: { e: "Break till C", c: "Kill C" }, ic: "close" } : { k: "open2", n: { e: "Repair till C", c: "Restart C" }, ic: "tool" },
      ];
    },
    act(s, key, add, inp) {
      if (key === "one") return send(s, inp, add, true);
      if (key === "five") { for (let k = 0; k < 5; k++) send(s, inp, add, !k); return; }
      if (key === "min") return minute(s, inp, add);
      const i = +key.slice(-1), q = s.srv[i], kind = key.slice(0, -1), next = inp.every - s.t % inp.every, listed = s.ok.includes(i), when = `${inp.every === 1 ? "every minute" : `only every ${inp.every} minutes`}, next time in ${times(next, "minute")}`;
      s.gone = []; s.pick = null;
      if (kind === "slow") { q.slow = true; return add(null, s, `Till ${T[i]} gets slow: a new person is at the desk and needs ${SLOW} minutes for each shopper.`, `Server ${T[i]} gets slow: ${SLOW} s for each request. ${listed ? `It still answers health checks, so it stays in ${code("healthy")}.` : `It isn't in ${code("healthy")} yet, but the next check will put it back: slow servers answer too.`}`); }
      if (kind === "fast") { q.slow = false; s.steady = s.srv.some(x => x.slow); return add(null, s, `Till ${T[i]} is fast again: 1 minute for each shopper.`, `Server ${T[i]} is fast again: 1 s for each request.`); }
      if (kind === "kill") {
        const L = q.q; q.up = false; s.steady = s.srv.some(x => x.up && x.slow); q.lost += L.length; q.q = []; q.spent = 0; s.after = 0; s.gone = L.slice(0, 5).map(p => ({ id: p.id, n: p.n, at: i }));
        return add(null, s, `Till ${T[i]} breaks down. ${L.length ? `The ${L.length === 1 ? "one person" : people(L.length)} in its line ${L.length === 1 ? "leaves" : "leave"} without paying. ` : ""}${listed ? `Sam is at the front and can't see it. They walk along the tills ${when}.` : "Sam wasn't sending anyone there yet, so nobody is lost."}`, `Server ${T[i]} dies${L.length ? ` and takes ${times(L.length, "active request")} with it` : ""}. ${listed ? `It's still in ${code("healthy")}: the next check runs in ${next} s.` : `No check had put it back into ${code("healthy")} yet, so no request fails.`}`);
      }
      q.up = true; q.slow = false; s.steady = s.steady && s.srv.some(x => x.slow); if (!s.srv.some(x => !x.up)) s.after = 0;
      add(null, s, `Till ${T[i]} is repaired. ${listed ? "Sam never noticed that it was broken." : `But Sam doesn't know yet, so nobody is sent there until the next round, in ${times(next, "minute")}.`}`, `Server ${T[i]} is up again. ${listed ? `It never left ${code("healthy")}, because no check ran in between.` : `It gets no requests until the next check puts it back into ${code("healthy")}, in ${next} s.`}`);
    },
    tap(k, s) { const i = +k.slice(1), q = s.srv[i]; return { act: (!q.up ? "open" : q.slow ? "kill" : "slow") + i }; },
    draw(s, { inp, code: C }) {
      const Y = [30, 96, 162], N = [{ k: "lb", x: 36, y: 96, box: true, v: C ? "LB" : "Sam", cls: "on" }], known = i => s.ok.includes(i);
      const p = (q, x, y, cls, sub) => ({ k: "p" + q.id, x, y, r: 15, v: q.n, cls, sub });
      s.srv.forEach((q, i) => {
        const sub = !q.up ? (known(i) ? (C ? "down, unnoticed" : "broken, unseen") : C ? "down, taken out" : "broken, left out") : !known(i) ? (q.slow ? "slow, left out" : C ? "up, left out" : "fixed, unseen") : q.slow ? (C ? `slow: ${SLOW} s each` : `slow: ${SLOW} min each`) : "";
        N.push({ k: "t" + i, x: 150, y: Y[i], box: true, v: (C ? "server " : "Till ") + T[i], sub, cls: !q.up ? "bad" : i === s.pick ? "seen" : "", tap: "t" + i, lbl: `${C ? "Server" : "Till"} ${T[i]}, ${sub || "normal"}. Press to ${!q.up ? "repair it" : q.slow ? "break it" : "make it slow"}` });
        const room = q.q.length > 5 ? 4 : 5; q.q.slice(0, room).forEach((x, j) => N.push(p(x, 210 + j * 32, Y[i], j ? "" : "seen")));
        if (q.q.length > 5) N.push({ k: "more" + i, x: 338, y: Y[i], r: 15, v: "+" + (q.q.length - 4), cls: "wait" });
        s.gone.filter(x => x.at === i).forEach((x, j) => N.push(p(x, 210 + j * 32, Y[i], "bad")));
      });
      s.gone.filter(x => x.at < 0).forEach(x => N.push(p(x, 36, 30, "bad")));
      N.push(p({ id: s.n, n: who(inp.rule, s.n) }, 36, 146, "wait", "next"));
      const next = inp.every - s.t % inp.every;
      return [
        { t: "graph", h: 206, mw: 540, alt: C ? "The load balancer and three servers with their requests" : "Sam, three tills and their lines", nodes: N, edges: T.map((_, i) => ({ a: "lb", b: "t" + i, dir: true, cls: i === s.pick ? (s.srv[i].up ? "on" : "bad") : known(i) ? "" : "dim" })) },
        { t: "vars", half: true, items: C ? [["now", s.t], ["healthy", s.ok.map(i => T[i]).join(" ") || "none"], ...(inp.rule === "rr" ? [["turn", s.turn]] : []), ["next check in", next + " s"]] : [["Minute", s.t], ["Sam uses", s.ok.map(i => T[i]).join(" ") || "none"], ["Sam checks in", next + " min"]] },
        { t: "table", half: true, cols: C ? ["server", "active", "served", "failed"] : ["Till", "In line", "Paid", "Lost"], rows: s.srv.map((q, i) => ({ k: i, cells: [T[i], q.q.length, q.served, q.lost], cls: i === s.pick ? "seen" : "" })).concat({ k: "all", cells: [C ? "all" : "All", waiting(s), paid(s), lost(s)] }) },
      ];
    },
    goals: [
      { n: { e: "In turn: get 5 people into one line while another working till has nobody", c: "Round robin: 5 active requests on one server while another healthy one is idle" }, ok: x => x.inp.rule === "rr" && x.s.srv.some(q => q.q.length >= 5) && x.s.ok.some(i => x.s.srv[i].up && !x.s.srv[i].q.length), by: { acts: ["five", "five", "min", "min", "min"] } },
      { n: { e: "One till slow all the time: 15 people in all by minute 8, and never more than 2 in a line", c: "One server slow all the time: 15 requests in all by now = 8, never more than 2 active on one" }, ok: x => x.s.steady && x.s.n >= 15 && x.s.t <= 8 && x.s.max <= 2 && !lost(x.s), by: { inp: { rule: "least", slow: "B", every: 3 }, acts: ["one", "one", "min", "one", "one", "min", "one", "one", "min", "one"] } },
      { n: { e: "Lose 2 people or more to a broken till. Then send 5 more and lose nobody, without repairing it", c: "Fail 2 requests or more on a dead server. Then send 5 without a failure, while it is still down" }, ok: x => lost(x.s) >= 2 && x.s.after >= 5, by: { acts: ["kill2", "five", "min", "min", "five"] } },
    ],
    think: ["First ask: <b>are all jobs the same size, and all workers equally fast?</b> If yes, taking turns is enough. If not, look at how much each one still has to do.", "Ask what the one who decides <b>really knows, and how old that knowledge is</b>. Between two checks, they act on old news.", "The one who hands out the work can break too. Real systems have a second one ready."],
    life: ["Many shops and airports have one line for all desks: the next person goes to whoever is free, so nobody is stuck behind a slow one.", "Big websites run on many servers. A load balancer in front of them picks one for each request.", "Call centres spread calls over the people at work, for example to whoever has been free the longest."],
    map: [["A shopper", "A request, with its <code>user</code>"], ["A till", "A server"], ["Sam at the front", "The <code>LoadBalancer</code>"], ["The people in one line", "<code>active</code>: requests in progress"], ["In turn", "Round robin"], ["Shortest line", "Least connections"], ["By name", "Hashing the user"], ["Sam's round past the tills", "<code>health_check()</code>"]],
    limit: "Shoppers can see a long line and walk to another till. Requests can't: they stay where they were sent, although some load balancers quickly try another server when one fails. And a server works on many requests at the same time, while a till serves one person after another. Real checks also wait for a few failures in a row before they take a server out.",
    pre: R`from zlib import crc32
class Server:
    def __init__(self, name, slow):
        self.name, self.slow, self.up = name, slow, True
        self.queue, self.spent, self.served, self.lost = [], 0, 0, 0
    @property
    def active(self): return len(self.queue)
    def is_up(self): return self.up
    def accept(self, user):
        if self.up: self.queue.append(user)
        else: self.lost += 1
        return self.up
    def work(self):
        if self.up and self.queue:
            self.spent += 1
            if self.spent >= (4 if self.slow else 1): self.queue.pop(0); self.spent = 0; self.served += 1
class World:
    def __init__(self, make, names, slow, every):
        self.S = [Server(n, n == slow) for n in "ABC"]
        self.lb, self.names, self.every, self.now, self.went = make(self.S), names, every, 0, []
    def one(self): self.went.append(self.lb.send(self.names[len(self.went) % len(self.names)]))
    def five(self):
        for _ in range(5): self.one()
    def min(self):
        for s in self.S: s.work()
        self.now += 1
        if self.now % self.every == 0: self.lb.health_check()
    def slow(self, i): self.S[i].slow = True
    def fast(self, i): self.S[i].slow = False
    def kill(self, i):
        s = self.S[i]; s.up = False; s.lost += len(s.queue); s.queue, s.spent = [], 0
    def open(self, i): self.S[i].up, self.S[i].slow = True, False
    def report(self): return [self.went, [[s.active, s.served, s.lost] for s in self.S]]`,
    py: ({ rule, slow, every }, acts) => [`w = World(LoadBalancer, ${JSON.stringify(rule === "hash" ? regulars : crowd)}, "${slow}", ${every})`, "for _ in range(4): w.one(); w.one(); w.min()", ...acts.map(a => /\d$/.test(a) ? `w.${a.slice(0, -1)}(${a.slice(-1)})` : `w.${a}()`), "RESULT = w.report()"].join("\n"),
    out: r => { const s = r.steps[r.steps.length - 1].s; return [s.went, s.srv.map(q => [q.q.length, q.served, q.lost])]; },
  });
})();
}
// ==== hld.intro ====
// The design interview as a conversation with a clock: ask, count, draw, go deep. What you draw before asking is a guess and has to be redrawn.
(() => {
  const TOTAL = 45, tx = (e, c) => ({ e, c });
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const ST = {
    what: { m: 4, lane: 0, n: tx("What for?", "Features") }, how: { m: 3, lane: 0, n: tx("How good?", "Qualities") },
    count: { m: 3, lane: 0, n: tx("How many?", "Numbers") }, api: { m: 5, lane: 0, n: tx("Food?", "API, data") },
    draw: { m: 5, lane: 1, n: tx("Draw", "Draw") }, deep: { m: 5, lane: 2, n: tx("Hard part", "Deep dive") }, wrap: { m: 3, lane: 3, n: tx("What if?", "Wrap-up") },
  };
  // need: the question that gives this box its reason. g: what you draw when you haven't asked. Round 1 and 2 of drawing
  const BOX = {
    main: { need: "what", r: 1, x: 296, y: 24, g: tx("Kitchen for 2", "Microservices"), n: tx("Big kitchen", "App servers"), w: tx("all cook", "4 features") },
    store: { need: "api", r: 1, x: 66, y: 112, g: tx("Cupboard", "Cassandra"), n: tx("Food room", "Posts database"), w: tx("food for a week", "posts by author") },
    work: { need: "what", r: 1, x: 296, y: 112, g: tx("Garage", "Local disk"), n: tx("Workshop", "Photo store"), w: tx("they fix bikes", "millions of photos") },
    door: { need: "how", r: 2, x: 164, y: 24, g: tx("3 steps", "1 gateway"), n: tx("Ramp", "Load balancer"), w: tx("wheelchair", "always reachable") },
    wash: { need: "count", r: 2, x: 186, y: 112, g: tx("1 bath", "Kafka"), n: tx("2 baths", "Feed cache"), w: tx("7 before eight", "600K reads/s") },
  };
  const SAY = {   // the same names inside a sentence: guessed, then with a reason
    main: [tx("a kitchen for 2", "microservices"), tx("a big kitchen", "app servers")], store: [tx("a cupboard", "Cassandra"), tx("a food room", "a posts database")], work: [tx("a garage", "a local disk"), tx("a workshop", "a photo store")],
    door: [tx("3 steps", "1 gateway"), tx("a ramp", "a load balancer")], wash: [tx("1 bath", "Kafka"), tx("2 baths", "a feed cache")],
  };
  const B = Object.keys(BOX);
  const ASK = {   // [the answer, what it means when you had guessed, what it means when you hadn't]
    what: [tx("They cook together every evening, and they fix bikes.", "<b>Functional requirements</b>: upload photos, follow people, see a feed, like and comment."), tx("The kitchen for 2 and the garage on your plan don't fit.", "Now you can test the boxes you guessed: which of these four needs microservices?"), tx("That's what the house is for, and it decides the rooms.", "Stories and ads stay out, and you say so. Otherwise they eat your time.")],
    how: [tx("Grandma uses a wheelchair, and the baby sleeps at noon.", "<b>Non-functional requirements</b>: always reachable, no photo ever lost, but a post may show up a few seconds late."), tx("The 3 steps at your front door would keep her out.", "If the 1 gateway on your board fails, nobody gets in."), tx("They didn't say it before, because for them it's normal. That's why you ask.", "Same features, other qualities: that would be a different design.")],
    count: [tx("7 people, 10 minutes each in the bathroom, and all of them leave at eight.", "50 billion feed reads a day are about 600,000 per second, against 1,200 uploads per second."), tx("With the 1 bath on your plan, that takes 70 minutes.", "The feed must come from a cache. The Kafka on your board doesn't solve that."), tx("One bath would take 70 minutes. The number asks for two.", "That number makes a decision for you: the feed must come from a cache.")],
    api: [tx("They shop once a week, for 7 people.", "<code>POST /photos</code>, <code>GET /feed</code>, and three kinds of data: users, posts, follows."), tx("All that won't fit into the cupboard on your plan.", "Feeds ask for the newest posts of certain people. That should choose the database, not a famous name."), tx("So the food needs a room of its own, next to the kitchen.", "Feeds ask for the newest posts of certain people, and that question chooses the database.")],
  };
  const DEEP = [   // the box, the answer it depends on, the decision and its price
    ["wash", "count", tx("Two small baths, not one big one, because 7 people leave at the same time. Each is a bit tight, and that's fine with them.", "You prepare each feed when someone posts, not when someone reads, because there are far more reads. The price: a star with millions of followers causes millions of writes.")],
    ["work", "how", tx("The workshop goes to the far end of the house, because the baby sleeps at noon. The walk is longer, and that's fine with them.", "An upload only counts as done when several copies exist, because no photo may be lost. The price: uploading takes a little longer.")],
    ["store", "api", tx("The food room goes to the cold north side, because food for a week must stay fresh. It gets no sun, and that's fine with them.", "You split the posts over several databases by author, because feeds ask by author. The price: one feed has to ask several of them.")],
  ];
  const CHECK = [tx("You asked what and how good before drawing", "Requirements before boxes"), tx("The plan is complete", "The design is complete"), tx("Every room has a reason", "Every box has a reason"), tx("Two hard parts are decided", "Two deep dives with a trade-off"), tx("You thought about what could go wrong", "Bottlenecks and failures named")];
  const PLANS = { draw: ["draw", "draw", "what", "how", "count"], ask: ["what", "what", "how", "what", "count", "count"], empty: [] };
  const fresh = () => ({ t: 0, known: [], box: {}, hard: [], log: [], first: null, wrap: false, end: false });
  const judge = s => [s.first === true, B.every(b => s.box[b]), B.every(b => s.box[b] === "ok"), s.hard.length > 1, s.wrap];
  const out = s => [s.t, B.map(b => s.box[b] || "-"), s.hard, judge(s)];
  const knows = (s, k) => s.known.includes(k), nm = (L, f, v) => and(L.map(b => SAY[b][f === "g" ? 0 : 1][v]));

  function verdict(s, add) {
    s.end = true; const J = judge(s), n = J.filter(Boolean).length, i = J.findIndex(x => !x), none = !B.some(b => s.box[b]);
    const E = ["Next time, ask before you draw. Then nothing has to be rubbed out.", "The plan has gaps, so they can't tell what they would get.", "Some rooms are still guesses. Would you pay for a house like that?", "They would like to see at least two hard parts decided, with a reason.", "You never said what could go wrong, and that worries them."];
    const C = ["Next time, start with requirements, then draw.", "The design has gaps: you can't walk a request through it.", "Some boxes are only names. \"Why this one?\" has no answer.", "Go deep into at least two parts. That's where most points are.", "Keep three minutes for what can fail."];
    const last = s.log[s.log.length - 1].k === "wrap" ? "" : s.t < TOTAL ? "There's no time for anything more. " : "Time is up. ";
    add(null, s, i < 0 ? "They get on the train and talk about their new house all the way home. You asked first, and every room has a reason." : `${last}${n} of 5 things went well. ${none ? "They leave without a plan, so nobody knows what the house would be." : E[i]}`, i < 0 ? "All five are there. It isn't the only right design, but you can defend every box in it." : `${last}${n} of 5 signs ${n === 1 ? "is" : "are"} there. ${none ? "There is no design on the board to talk about." : C[i]}`);
  }
  function stage(s, k, add, ask) {
    const S = ST[k], left = TOTAL - s.t, was = s.log.length, a = s.t;
    const done = (E, C, good = true) => { s.log.push({ k, a, b: s.t, good }); add(null, s, E, C, ask); if (k === "wrap" || TOTAL - s.t < 3) verdict(s, add); };
    s.t = Math.min(TOTAL, s.t + S.m);
    if (S.m > left) return done(`You begin with "${S.n.e}", but in the middle of it they have to run for their train.`, `You begin with "${S.n.c}", but there are only ${left} minutes left. It stays half finished.`, false);
    if (ASK[k]) {
      if (knows(s, k)) return done(k === "what" ? "They go on about curtains and colours. Nice to hear, but no room changes because of it." : "You ask the same thing again. The answer is the same, and the clock goes on.", k === "what" ? "Dark mode, stickers, stories: the list grows, the board doesn't. Three or four features are enough." : "You go over it once more, in more detail. No decision changes, so the minutes are lost.", false);
      s.known.push(k); const [x, bad, ok] = ASK[k], y = B.some(b => BOX[b].need === k && s.box[b] === "guess") ? bad : ok;
      return done(`${x.e} ${y.e}`, `${x.c} ${y.c}`);
    }
    if (k === "draw") {
      if (s.first === null) s.first = knows(s, "what") && knows(s, "how");
      const fix = B.filter(b => s.box[b] === "guess" && knows(s, BOX[b].need));
      if (fix.length) { fix.forEach(b => { s.box[b] = "ok"; }); return done(`You rub out ${and(fix.map(b => "the " + SAY[b][0].e.replace(/^an? /, "").replace("1 bath", "single bath")))} and draw what they need: ${nm(fix, "n", "e")}. Asking first would have saved you these 5 minutes.`, `Out: ${nm(fix, "g", "c")}. In: ${nm(fix, "n", "c")}, ${fix.length > 1 ? "each " : ""}with a reason. Asking first would have saved 5 minutes.`); }
      const r = [1, 2].find(r => B.some(b => BOX[b].r === r && !s.box[b])), L = B.filter(b => BOX[b].r === r);
      if (!r) { const g = B.filter(b => s.box[b] === "guess"); return done(g.length ? `Everything is drawn, but some of it is still a guess: ${nm(g, "g", "e")}. Drawing it again doesn't help. Ask.` : "The plan was already finished. A nicer drawing helps nobody.", g.length ? `The board is full, but nothing explains ${nm(g, "g", "c")}. More drawing doesn't help. Ask.` : "Every box is already there with its reason. A sixth one would only need a reason too.", false); }
      L.forEach(b => { s.box[b] = knows(s, BOX[b].need) ? "ok" : "guess"; });
      const g = L.filter(b => s.box[b] === "guess"), o = L.filter(b => s.box[b] === "ok");
      const more = B.some(b => s.box[b] === "guess" && !L.includes(b));
      return done(g.length ? o.length ? `You draw ${nm(o, "n", "e")}, as they told you. But ${nm(g, "g", "e")}? That's a guess, because you haven't asked about it yet.` : more ? `You add ${nm(g, "g", "e")}. The plan looks finished, but nobody has told you if any of it is right.` : `You draw ${nm(g, "g", "e")}. It looks like progress, but it's a guess: nobody has told you what they need there.` : `You draw ${nm(o, "n", "e")}. Everything here answers something they told you.`,
        g.length ? o.length ? `You draw ${nm(o, "n", "c")}, with a reason. But ${nm(g, "g", "c")}? "Why?" asks the interviewer, and no answer of theirs led you there.` : more ? `You add ${nm(g, "g", "c")}. The board looks impressive, but the next "why?" has no answer either.` : `You draw ${nm(g, "g", "c")}. "Why?" asks the interviewer, and you can't say: no requirement led you there.` : `You draw ${nm(o, "n", "c")}. Each box answers a requirement or a number, so you can say "because" for each.`);
    }
    if (k === "deep") {
      const d = DEEP.find(([b, need]) => !s.hard.includes(b) && s.box[b] === "ok" && knows(s, need)), any = B.some(b => s.box[b]);
      if (d) { s.hard.push(d[0]); return done(d[2].e, d[2].c); }
      return done(!any ? "There's no plan yet, so you talk about door handles. First draw something, then look for the hardest part of it." : s.hard.length > 2 ? "All three hard parts are decided already. Now you're choosing door handles." : "You talk about door handles for five minutes. You can't see the next hard part yet: something hasn't been asked or drawn.", !any ? "Deep into what? There's no design on the board yet. A detail means nothing before the overview." : s.hard.length > 2 ? "All three hard parts are decided already. Better keep the time for the wrap-up." : "You go deep into something nobody asked about. Without the right requirement, number or box, you can't see which part is hard.", false);
    }
    s.wrap = B.some(b => s.box[b]);
    done(s.wrap ? "What if the power fails? What if one more child comes? They see that you thought further than the drawing." : "What could go wrong? Everything: nothing has been drawn yet.", s.wrap ? "You name the weak spots yourself: what happens when a part fails, what you would measure, and what you would improve next." : "There's no design, so there are no bottlenecks to talk about.", s.wrap);
  }

  PLAY({
    id: "hld.intro",
    name: { e: "\"Build us a house.\" What do you do first?", c: "\"Design Instagram\" in 45 minutes" },
    story: { e: "A family wants a house from you. Their train leaves in 45 minutes, so every question and every drawing costs time. What do you do first, and what next?", c: "The interviewer says two words and waits. You choose how to spend the 45 minutes: each card is a stage, and each box you draw needs a reason." },
    second: ["Interview", "speak"],
    start: { plan: "draw" }, restart: true,
    inputs: [{ k: "plan", n: { e: "How it starts", c: "How it starts" }, t: "pick", opts: [["draw", { e: "Draw at once", c: "Draw at once" }], ["ask", { e: "Ask too long", c: "Ask too long" }], ["empty", { e: "You decide", c: "You decide" }]] }],
    random: r => ({ plan: Object.keys(PLANS)[Math.floor(r() * 3)] }),
    hint: { e: "Press a card to spend minutes on it. \"New family\" starts again with an empty sheet and 45 minutes.", c: "Press a card to spend minutes on it. \"New interview\" starts again with an empty board and 45 minutes." },
    run({ plan }, add) {
      const s = fresh(), P = PLANS[plan];
      add(null, s, plan === "empty" ? "The sheet is empty, and the family looks at you. Press a card: what do you do first?" : plan === "draw" ? "You have a pencil and can't wait to draw. See how that goes, then press the cards yourself." : "You want to know everything before you draw. See how that goes, then press the cards yourself.",
        plan === "empty" ? "The board is empty, and the interviewer waits for you to lead. Press a card: how do you start?" : plan === "draw" ? "You know many tools and want to show it. See how that goes, then press the cards yourself." : "You want a complete list of features first. See how that goes, then press the cards yourself.");
      const Q = plan === "draw" ? [
        { q: tx("You draw a kitchen, a cupboard and a garage. What do you know about the family so far?", "You draw microservices, Cassandra and a disk. What do you know about the task so far?"), opts: [tx("Enough: every house has these", "Enough: every big app has these"), tx("Nothing. It's all guessed", "Nothing. It's all guessed"), tx("How many people live there", "How many users there are")], a: 1, why: tx("Every house has a kitchen, but for 2 people or for 7? Without asking, you only find out later, when it hurts.", "Big apps look alike from far away. Which boxes you need depends on what this one must do, and nobody has said that yet.") }, null, null,
        { q: tx("Next you ask how good the house must be. Why ask, when the rooms are already clear?", "The features are clear. Why ask about qualities too?"), opts: [tx("The same rooms can still be wrong for them", "The same features can need another design"), tx("It's only polite", "It's only polite"), tx("To add more rooms", "To collect more features")], a: 0, why: tx("A house with all the right rooms is useless to somebody who can't get in.", "\"See a feed\" says nothing about speed, failures or lost photos. Those decide how it must be built.") },
        { q: tx("Seven people live there, and all of them leave at eight. What is that number good for?", "About 600,000 feed reads per second. What is such a number good for?"), opts: [tx("It shows that you are good at sums", "It shows that you are good at sums"), tx("Nothing until the house is built", "Nothing until the system runs"), tx("It decides something on the plan", "It decides something on the board")], a: 2, why: tx("Seven times ten minutes is more than an hour. So one bath isn't enough, and you know it before anything is built.", "One database can't answer that many reads. So a cache is needed, and now you can say why. A number that decides nothing isn't worth the time.") },
      ] : plan === "ask" ? [null, { q: tx("You ask once more what the house is for. What does the plan get from it?", "Another round of features. What does the design get from it?"), opts: [tx("Nothing that changes a room", "Nothing that changes a box"), tx("A better kitchen", "A better database"), tx("A finished plan", "A finished design")], a: 0, why: tx("The first answers decide the rooms. After that you get details, and details can wait.", "Three or four core features shape the design. The twentieth one changes nothing, but it costs minutes.") }, null, null, null, { q: tx("The sum was fine. Now you work it out again, more exactly. Is that worth 3 minutes?", "The estimate was fine. Now you calculate it again, more exactly. Is that worth 3 minutes?"), opts: [tx("Yes, exact is always better", "Yes, exact is always better"), tx("No, the decision stays the same", "No, the decision stays the same")], a: 1, why: tx("70 minutes or 68: one bath is too few either way.", "600,000 or 579,000: a cache is needed either way.") }] : [];
      P.forEach((k, i) => stage(s, k, add, Q[i]));
      if (P.length) { const l = TOTAL - s.t; add(null, s, plan === "draw" ? `${s.t} minutes are gone, and the drawing is still full of guesses. You have ${l} minutes: press a card and save the plan.` : `${s.t} minutes are gone, and the sheet is empty. You have ${l} minutes: press a card and go on.`, plan === "draw" ? `${s.t} minutes are gone, and no box has a reason yet. ${l} minutes are left: press a card and save the design.` : `${s.t} minutes are gone, and there's no box on the board. ${l} minutes are left: press a card and go on.`); }
      return out(s);
    },
    acts: () => [{ k: "new", n: { e: "New family", c: "New interview" }, ic: "reset" }],
    act(s, key, put, inp, o) {
      let pre = o && o.skipped && !s.end && inp.plan !== "empty" && s.log.length === PLANS[inp.plan].length ? `The example went on to minute ${s.t} first. ` : "";   // pressed before the example had finished
      const add = (l, st, e, c, q) => { put(l, st, pre + e, pre + c, q); pre = ""; };
      if (key === "new") { Object.assign(s, fresh()); return add(null, s, "A new sheet and 45 new minutes. What do you do first?", "An empty board and 45 new minutes. How do you start?"); }
      if (s.end) return add(null, s, "This meeting is over. Press \"New family\" to try another way.", "This interview is over. Press \"New interview\" to try another way.");
      stage(s, key, add);
    },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const v = C ? "c" : "e", J = judge(s), last = s.log.length - 1;
      const N = [{ k: "in", x: 36, y: 24, v: C ? "Phones" : "Street", cls: "dim", box: true }], E = [], on = b => s.box[b];
      B.forEach(b => { if (on(b)) { const x = BOX[b], g = on(b) === "guess", h = s.hard.includes(b); N.push({ k: b, x: x.x, y: x.y, box: true, v: x[g ? "g" : "n"][v], sub: g ? "why?" : x.w[v], cls: g ? "bad" : h ? "ok" : "seen" }); } });
      if (on("door")) E.push({ a: "in", b: "door", dir: true }, { a: "door", b: "main", dir: true }); else if (on("main")) E.push({ a: "in", b: "main", dir: true });
      ["store", "work", "wash"].forEach(b => { if (on(b)) E.push({ a: "main", b, dir: true }); });
      const LN = C ? ["Ask", "Draw", "Deep", "Wrap up"] : ["Ask", "Draw", "Hard", "What if?"];
      return [
        s.end ? { t: "lines", k: "check", prose: true, cap: C ? "What the interviewer can write down" : "What the family says", items: CHECK.map((c, i) => ({ k: "c" + i, v: `${J[i] ? "Yes" : "No"}: ${c[v]}`, cls: J[i] ? "ok" : "bad" })) }
          : { t: "cells", k: "cards", cap: C ? "Your next stage (press one)" : "What do you do next? (press one)", items: Object.keys(ST).map(k => ({ k, v: ST[k].n[v], sub: ST[k].m + (k === "wrap" ? " min, ends" : " min"), tap: k, lbl: `${ST[k].n[v]}, ${ST[k].m} minutes${k === "wrap" ? ", then it ends" : ""}`, cls: last >= 0 && s.log[last].k === k ? "on" : "" })) },
        { t: "graph", k: "plan", half: true, h: 152, mw: 440, cap: C ? "The board" : "The plan of the house", alt: C ? "Boxes of the design with their reasons" : "Rooms with their reasons", nodes: N, edges: E },
        { t: "time", k: "clock", half: true, cap: `Minute ${s.t} of 45${s.log.some(x => !x.good) ? " (× = nothing gained)" : ""}`, max: TOTAL, now: s.t, tick: 15, lanes: LN.map((n, i) => ({ n, bars: s.log.map((x, j) => ST[x.k].lane === i ? { a: x.a, b: x.b, v: x.good ? "" : "×", cls: !x.good ? "bad" : j === last ? "on" : "seen" } : null).filter(Boolean) })) },
      ];
    },
    goals: [
      { n: { e: "Get a \"yes\" for all five things", c: "Get all five signs of a good interview" }, ok: x => x.s.end && judge(x.s).every(Boolean), by: { inp: { plan: "empty" }, acts: ["what", "how", "count", "api", "draw", "draw", "deep", "deep", "wrap"] } },
      { n: { e: "Start with \"Draw at once\", and still get a \"yes\" for four", c: "Start with \"Draw at once\", and still get four signs" }, ok: x => x.inp.plan === "draw" && x.s.end && x.s.first === false && judge(x.s).filter(Boolean).length === 4, by: { inp: { plan: "draw" }, acts: ["api", "draw", "deep", "deep", "wrap"] } },
      { n: { e: "All five, and decide all three hard parts in the 45 minutes", c: "All five signs, and three deep dives in 45 minutes" }, ok: x => x.s.end && judge(x.s).every(Boolean) && x.s.hard.length === 3, by: { inp: { plan: "empty" }, acts: ["what", "how", "count", "api", "draw", "draw", "deep", "deep", "deep", "wrap"] } },
    ],
    think: ["When a task is vague, ask two things first: <b>what must it do, and how well?</b>", "Finish the sentence \"I choose this <b>because</b>...\" for every part. If you can't, you are guessing.", "Get the whole thing down roughly, then spend most of your time on the part that could fail.", "Look at the clock at every change of stage, and say aloud what you will do next."],
    life: ["Architects talk with the people who will live there before they draw.", "A doctor asks and examines first, then chooses a treatment.", "Planning a trip: who comes, how many days, how much money. Only then you book."],
    map: [["What the house is for", "Functional requirements"], ["How good it must be", "Non-functional requirements"], ["7 people before eight", "Estimates that decide something"], ["What comes in and where it's kept", "API and data model"], ["The rough plan", "High-level design"], ["The hardest rooms", "Deep dives, with trade-offs"], ["What if the power fails?", "Wrap-up: bottlenecks and failures"]],
    limit: "This is a model with simple rules: a box counts as a guess until its question was asked. Real interviewers follow no such list, and minutes and order can shift: follow their hints. There are also many good designs for the same task. And a house is hard to change later, while software can grow step by step.",
    pre: `BOX = ${JSON.stringify(Object.fromEntries(B.map(b => [b, [BOX[b].need, BOX[b].r]])))}
MIN = ${JSON.stringify(Object.fromEntries(Object.keys(ST).map(k => [k, ST[k].m])))}
DEEP = ${JSON.stringify(DEEP.map(d => d.slice(0, 2)))}
def meeting(stages):
    def new(): return {"t": 0, "known": set(), "box": {}, "hard": [], "first": None, "wrap": False, "end": False}
    s = new()
    for k in stages:
        if k == "new": s = new(); continue
        if s["end"]: continue
        left = 45 - s["t"]; s["t"] = min(45, s["t"] + MIN[k]); box = s["box"]; known = s["known"]
        if MIN[k] > left: pass
        elif k == "draw":
            if s["first"] is None: s["first"] = {"what", "how"} <= known
            redo = [b for b in box if box[b] == "guess" and BOX[b][0] in known]
            if redo:
                for b in redo: box[b] = "ok"
            else:
                r = min((v[1] for b, v in BOX.items() if b not in box), default=0)
                for b, v in BOX.items():
                    if v[1] == r: box[b] = "ok" if v[0] in known else "guess"
        elif k == "deep":
            can = [b for b, need in DEEP if b not in s["hard"] and box.get(b) == "ok" and need in known]
            s["hard"] += can[:1]
        elif k == "wrap": s["wrap"] = bool(box)
        else: known.add(k)
        s["end"] = k == "wrap" or s["t"] > 42
    marks = [s["box"].get(b, "-") for b in BOX]
    return [s["t"], marks, s["hard"], [s["first"] is True, "-" not in marks, set(marks) == {"ok"}, len(s["hard"]) > 1, s["wrap"]]]`,
    py: ({ plan }, acts) => `meeting(${JSON.stringify(PLANS[plan].concat(acts || []))})`,
    out: r => out(r.steps[r.steps.length - 1].s),
  });
})();
// ==== hld.scaling ====
{
// Scaling: one bigger desk or more desks, and why more desks only work when none of them keeps its own notebook.
(() => {
  const WHO = ["Ana", "Ben", "Cho", "Dev", "Eli", "Fay", "Gus", "Hal"], MAX = 6, code = t => `<code>${t}</code>`;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], num = (n, w, p = w + "s") => `${n} ${n === 1 ? w : p}`, ppl = n => num(n, "person", "people");
  const up = s => s.srv.filter(x => x.up), room = s => up(s).reduce((a, x) => a + x.size, 0);
  // the balancer: first place on every working server, then the second place ...
  const plan = s => {
    const U = WHO.slice(0, s.crowd), k = s.t % s.crowd, order = U.slice(k).concat(U.slice(0, k)), places = [];
    for (let j = 0; j < MAX; j++) for (const x of up(s)) if (j < x.size) places.push(x.id);
    return { served: order.slice(0, places.length).map((n, i) => ({ n, at: places[i] })), out: order.slice(places.length) };
  };
  const mine = (s, id) => s.shared ? "wall" + s.wall : id + "." + s.srv[id - 1].gen;   // whose notebook a card belongs to; a new, empty notebook gets a new number
  const knows = (s, id) => WHO.filter(n => s.card[n] === mine(s, id));
  const L = { init: 4, at: 7, ok: 8, id: 9, save: 10, places: 15, ans: 17, ret: 19 };
  function second(s, add, ask) {
    const { served, out } = plan(s), r = { ok: [], fresh: [], other: [], gone: [], out }, log = {}; s.now = [];
    const was = Object.assign({}, s.card);
    for (const { n, at } of served) {
      const c = s.card[n], ok = c === mine(s, at), kind = ok ? "ok" : !c ? "fresh" : s.shared || c.split(".")[0] === String(at) || c.startsWith("wall") || +c.split(".")[1] !== s.srv[c.split(".")[0] - 1].gen ? "gone" : "other";
      r[kind].push(n); s.card[n] = mine(s, at); s.now.push({ n, at, kind }); log[n] = ok ? "ok" : "log in";
    }
    out.forEach(n => { log[n] = "timeout"; });
    s.log.push(served.map(x => log[x.n]).concat(out.map(() => "timeout"))); s.out = out; s.t++;
    const again = r.other.length + r.gone.length; s.last = { ok: r.ok.length, again, fresh: r.fresh.length, out: out.length };
    const moved = r.ok.some(n => s.was[n] && s.was[n] !== s.now.find(x => x.n === n).at), many = up(s).length > 1; served.forEach(x => { s.was[x.n] = x.at; });
    const E = [], C = [], one = L => L.length === 1, cap = room(s);
    if (!cap) { E.push(`${s.srv.length === 1 ? "The desk" : "Every desk"} is broken, so all ${ppl(out.length)} leave.${s.srv.length === 1 ? " With only one desk, one breakdown stops everything." : ""}`); C.push(`No server is up, so every request fails.${s.srv.length === 1 ? " One machine is a <b>single point of failure</b>, however big it is." : ""}`); }
    else if (out.length) { E.push(`${ppl(s.crowd)} come, but there is only time for ${cap}. ${and(out)} ${one(out) ? "gives" : "give"} up and ${one(out) ? "leaves" : "leave"}.`); C.push(`${s.crowd} requests, but only room for ${cap} a second: ${num(out.length, "timeout")}.`); }
    if (r.other.length) { const o = one(r.other), all = r.other.length > 3; E.push(`${all ? `${r.other.length} people` : and(r.other)} ${o ? "stands" : "stand"} at a desk that doesn't know them: ${o ? "the line is" : "their lines are"} in another notebook. Papers again!`); C.push(`${o ? "1 user is" : r.other.length + " users are"} logged out: the ${code("session_id")} is in another server's ${code("sessions")}.`); }
    if (r.gone.length) { E.push(`${and(r.gone)} must show papers again, because the old notebook is gone.`); C.push(`${one(r.gone) ? "1 user is" : r.gone.length + " users are"} logged out: the ${code("sessions")} that knew them are gone.`); }
    if (cap && !again && !out.length && r.ok.length) {
      const all = r.fresh.length ? "Everyone with a card" : "Everyone";
      E.push(s.shared && many ? `${moved ? "People land at other desks than before, and nobody notices" : `${all} is known`}: all desks read the same notebook.` : many ? `${all} is known this time.` : `${all} is known: one desk, one notebook.`);
      C.push(s.shared && many ? `${moved ? "Users land on other servers than before and stay logged in" : "Every session is found"}: any server can handle any request.` : many ? `Every ${code("session_id")} is found this time.` : `Every ${code("session_id")} is found: there is only one place to look.`);
    }
    if (r.fresh.length && E.length < 2) { const o = one(r.fresh), first = s.t === 1; E.push(`${and(r.fresh)} ${o ? "is" : "are"} new${first ? ": papers once, a line in the notebook, and a card to show next time." : `, so ${o ? "one more line goes" : "more lines go"} into the notebook${s.shared || !many ? "" : "s"}.`}`); C.push(`${o ? "1 user logs" : r.fresh.length + " users log"} in for the first time.${first ? ` ${code("handle")} saves the session and sends the id back as a cookie.` : ""}`); }
    const rel = again + r.fresh.length;
    add(cap ? [L.places, L.ans, L.at].concat(rel ? [L.id, L.save] : [L.ok], L.ret) : [L.places, L.ret], s, E.slice(0, 2).join(" "), C.slice(0, 2).join(" "), ask);
  }
  const quiet = s => { s.now = []; s.out = []; };
  const wipe = s => { s.srv.forEach(x => { x.gen++; }); };
  function grow(s, add, x, size) {
    x.size = size; x.gen++; quiet(s);
    add(L.init, s, `Desk ${x.id} is swapped for a ${size === MAX ? "desk of the biggest size there is" : "bigger one"}: ${size} people in ten minutes. ${s.shared ? "It reads the notebook on the wall, like before." : "It starts with an empty notebook."}`,
      `<b>Vertical scaling</b>: server ${x.id} is replaced by ${size === MAX ? "the biggest machine you can buy" : "a bigger machine"}, ${size} requests a second. ${s.shared ? "The sessions aren't on it, so nothing is lost." : "Its memory starts empty."}`);
  }
  function more(s, add, n) {
    for (let k = 0; k < n; k++) s.srv.push({ id: s.srv.length + 1, size: 2, up: true, gen: 0 }); quiet(s);
    add(L.init, s, `${n === 1 ? "One more desk opens" : `${n} more desks open`}. Whoever comes in is sent to the next free one. ${s.shared ? "All of them read the notebook on the wall." : "Each desk has a notebook of its own."}`,
      `<b>Horizontal scaling</b>: ${num(n, "more server")} behind the load balancer. ${s.shared ? `All get the same ${code("store")}.` : `Each has its own ${code("sessions")} in memory.`}`);
  }
  const askCard = s => {
    const x = plan(s).served.find(p => s.card[p.n] && (s.shared ? s.was[p.n] !== p.at : s.card[p.n].split(".")[0] !== String(p.at))); if (!x) return null;
    return { q: { e: `${x.n} was written down at desk 1, and is now sent to desk ${x.at}. What happens?`, c: `${x.n} logged in on server 1. Now the balancer sends them to server ${x.at}. What happens?` },
      opts: [{ e: "The card is good at this desk too", c: "They are still logged in" }, { e: `${x.n} must show papers again`, c: "They must log in again" }, { e: `Desk ${x.at} asks desk 1 about ${x.n}`, c: `Server ${x.at} asks server 1` }], a: s.shared ? 0 : 1,
      why: s.shared ? { e: "The line isn't in desk 1's drawer. It's on the wall, where every desk can read it.", c: "The session isn't in server 1's memory. It's in the shared store, where every server looks." } : { e: "The card is only a number. It means something at the desk where the line was written, and nowhere else.", c: "The cookie is only an id. The session itself sits in the memory of server 1, and servers don't look into each other's memory." } };
  };

  PLAY({
    id: "hld.scaling",
    name: { e: "One bigger desk, or more desks?", c: "Vertical scaling, horizontal scaling, sessions" },
    story: { e: "A bike rental by the lake. On your first visit you show your papers, are written down in a notebook and get a card. After that, the card is enough. Then the sun comes out, and so does everyone.", c: "Desks are <b>servers</b>, the notebook holds the <b>sessions</b>, the card is a <b>cookie</b>. Traffic jumps: scale up or out, and see who stays logged in." },
    start: { grow: "out", book: "own", crowd: 6 },
    inputs: [
      { k: "grow", n: { e: "When it gets busy", c: "Scale" }, t: "pick", opts: [["out", { e: "2 more desks", c: "Out: 2 more servers" }], ["up", { e: "The biggest desk", c: "Up: biggest server" }]] },
      { k: "book", n: { e: "Notebook", c: "Sessions" }, t: "pick", opts: [["own", { e: "One at each desk", c: "In each server" }], ["one", { e: "One on the wall", c: "Shared store" }]] },
      { k: "crowd", n: { e: "People on a sunny day", c: "Requests per second" }, t: "range", min: 4, max: 8, step: 2 },
    ],
    tries: [
      { n: { e: "The biggest desk", c: "Scale up" }, inp: { grow: "up", book: "own", crowd: 6 } },
      { n: { e: "More desks, one notebook", c: "Scale out, shared store" }, inp: { grow: "out", book: "one", crowd: 6 } },
    ],
    random: r => ({ grow: r() < .6 ? "out" : "up", book: r() < .6 ? "own" : "one", crowd: 4 + 2 * Math.floor(r() * 3) }),
    hint: { e: "Press a broken desk again to repair it. The buttons under the picture change the shop, and then ten more minutes go by.", c: "Press a dead server again to restart it. The buttons change the system, and then one more second runs." },
    code: R`class Server:
    def __init__(self, capacity, store=None):
        self.capacity = capacity     # requests per second
        self.sessions = {} if store is None else store

    def handle(self, user, cookies):
        if cookies.get(user) in self.sessions:
            return "ok"
        cookies[user] = session_id = next(new_id)
        self.sessions[session_id] = user
        return "log in"

def one_second(servers, users, cookies):
    # round robin: one place on every server, then the next
    places = sorted((k, i) for i, s in enumerate(servers)
                    for k in range(s.capacity))
    answers = [servers[i].handle(user, cookies)
               for user, (_, i) in zip(users, places)]
    return answers + ["timeout"] * (len(users) - len(answers))`,
    run(inp, add) {
      const s = { t: 0, crowd: 2, srv: [{ id: 1, size: 2, up: true, gen: 0 }], shared: inp.book === "one", wall: 0, card: {}, was: {}, now: [], out: [], log: [], last: { ok: 0, again: 0, fresh: 0, out: 0 }, asked: 0, n: 0, hit: false };
      add(L.init, s, `A quiet morning with one desk. It can help 2 people in ten minutes.`, `A quiet morning with one server. It can answer 2 requests per second.`);
      second(s, add); second(s, add);
      s.crowd = inp.crowd; quiet(s);
      add(null, s, `The sun comes out. Now ${inp.crowd} people come every ten minutes, and there's still one desk.`, `A popular newsletter links to the site: ${inp.crowd} requests per second, still one server.`);
      second(s, add, { q: { e: `${inp.crowd} people want something, and the desk can help 2 in ten minutes. What happens?`, c: `${inp.crowd} requests per second for a server that can do 2. What do users see?` }, opts: [{ e: "Everyone is helped, only a bit later", c: "All pages load, a bit slower" }, { e: "2 are helped, the others give up", c: "2 pages load, the others time out" }, { e: "Nobody is helped", c: "No page loads" }], a: 1, why: { e: "The line grows faster than the desk can work, every ten minutes again. Waiting doesn't help if the next crowd is already coming.", c: "More comes in than goes out, second after second. A queue can hide a short spike, not a lasting one." } });
      if (inp.grow === "up") {
        grow(s, add, s.srv[0], MAX);
        second(s, add, inp.book === "own" ? { q: { e: "The new desk starts with an empty notebook. Who has to show papers again?", c: "The new machine starts with empty memory. Who has to log in again?" }, opts: [{ e: "Everyone who had a card, once", c: "Everyone with a session, once" }, { e: "Everyone, on every visit", c: "Everyone, on every request" }, { e: "Nobody, the cards are still good", c: "Nobody, they still have their cookies" }], a: 0, why: { e: "A card without its line in a notebook is worth nothing. But there's only one desk, so once is enough.", c: "A cookie is only an id. The session behind it was in the old machine's memory. With one server, one new login is enough." } } : null);
        second(s, add);
      } else {
        more(s, add, 2); second(s, add, askCard(s));
        const p = plan(s), all = !s.shared && p.served.every(x => s.card[x.n] && s.card[x.n].split(".")[0] !== String(x.at));
        second(s, add, all ? { q: { e: "Now everyone is in some notebook. How will the next ten minutes go?", c: "Now everyone has a session on some server. How will the next second go?" }, opts: [{ e: "Everyone is known from now on", c: "Everyone stays logged in" }, { e: "Only new people need papers", c: "Only new users must log in" }, { e: "They need papers once more", c: "They must log in once more" }], a: 2, why: { e: "People are sent to the next free desk, which is a different one again. And a new card replaces the old one.", c: "Round robin sends them to yet another server. And each new login replaces the cookie of the last one." } } : null);
      }
      const x = s.last;
      add(null, s, inp.grow === "up" ? `${x.out ? `Even the biggest desk isn't enough for ${inp.crowd} people, and there's no bigger one to buy.` : "One big desk is simple and it's enough, for now."} Press the desk in the picture and see what one breakdown does.` : s.shared ? `Any desk can help anyone now${x.out ? ", but there are still too few. Press \"One more desk\"." : ". Press a desk to break it, and see if anybody notices."}` : `${x.out ? "Still too few desks, and" : "Enough desks at last, but"} people show their papers all day. Press "One notebook" under the picture.`,
        inp.grow === "up" ? `${x.out ? `The biggest machine can't take ${inp.crowd} requests per second. Scaling up has a ceiling.` : "Scaling up is simple, and here it's enough for now."} Press the server to see what one failure does.` : s.shared ? `The servers are <b>stateless</b>: they keep nothing of their own between requests. ${x.out ? "But there are still too few: press \"Add a server\"." : "Press one to kill it, and see who notices."}` : `${x.out ? "Still not enough capacity, and" : "Capacity is fine, but"} users are logged out all the time: the servers keep <b>state</b>. Press "Shared sessions".`);
      return s.log;
    },
    acts: s => [
      { k: "sec", n: { e: "10 minutes", c: "1 second" }, ic: "clock" },
      { k: "add", n: { e: "One more desk", c: "Add a server" }, ic: "plus", off: s.srv.length > 3 },
      { k: "big", n: { e: "Bigger desk", c: "Bigger server" }, ic: "expand", off: !s.srv.some(x => x.up && x.size < MAX) },
      { k: "book", n: s.shared ? { e: "Own notebooks", c: "Local sessions" } : { e: "One notebook", c: "Shared sessions" }, ic: "note" },
      s.crowd < 8 ? { k: "more", n: { e: "More people", c: "More traffic" }, ic: "sun" } : { k: "less", n: { e: "Fewer people", c: "Less traffic" }, ic: "minus" },
    ],
    act(s, key, put, inp, o) {
      let ask = null, pre = o && o.skipped && !s.n ? "The example was played to its end first. " : "";   // pressed before the example had finished
      const add = (l, st, e, c, q) => { put(l, st, pre + e, pre + c, q); pre = ""; };
      s.n = 1; s.hit = false;
      if (key === "add") { if (s.srv.length > 3) return add(null, s, "There's no room for a fifth desk here.", "Four servers are the most that fit in this picture."); more(s, add, 1); }
      else if (key === "big") { const x = up(s).sort((a, b) => a.size - b.size)[0]; if (!x || x.size === MAX) return add(null, s, "There is no bigger desk to buy.", "There is no bigger machine to buy: that's the ceiling."); grow(s, add, x, x.size + 2); }
      else if (key === "book") {
        s.shared = !s.shared; s.wall++; wipe(s); quiet(s);
        add(L.init, s, s.shared ? `${s.srv.length === 1 ? "The desk gives up its own notebook" : "The desks give up their own notebooks"}. One big notebook hangs on the wall now, and every desk reads and writes in it. It starts empty.` : "The notebook on the wall is gone. Every desk starts one of its own again.", s.shared ? `Every server gets the same ${code("store")}, for example Redis. It starts empty, so everyone logs in one last time.` : `Every server goes back to its own ${code("sessions")} in memory.`);
      }
      else if (key === "more" || key === "less") { s.crowd = key === "more" ? Math.min(8, s.crowd + 2) : 4; quiet(s); add(null, s, `Now ${s.crowd} people come every ten minutes.`, `Now ${s.crowd} requests arrive every second.`); }
      else if (key !== "sec") {
        const x = s.srv[key.slice(1) - 1]; quiet(s);
        if (!x) return add(null, s, "That desk isn't there yet. Open one more desk first.", "That server doesn't exist yet. Add one first.");
        x.up = !x.up; x.gen++; s.hit = !x.up;
        if (x.up) add(L.init, s, `Desk ${x.id} is repaired and opens again.${s.shared ? "" : " Its notebook is new and empty."}`, `Server ${x.id} starts again${s.shared ? "." : `, with empty ${code("sessions")}.`}`);
        else {
          add(null, s, `Desk ${x.id} breaks down${s.shared ? ". The notebook on the wall is still there." : ", and its notebook is lost with it."}`, `Server ${x.id} dies${s.shared ? ". The shared store is somewhere else and still works." : `, and the ${code("sessions")} in its memory are lost.`}`);
          const p = plan(s);
          if (s.shared && !s.asked && !p.out.length && p.served.every(q => s.card[q.n] === "wall" + s.wall)) { s.asked = 1; ask = { q: { e: `Desk ${x.id} is broken. Who has to show papers again?`, c: `Server ${x.id} is dead. Who has to log in again?` }, opts: [{ e: `Those who were last at desk ${x.id}`, c: `Those who were last on server ${x.id}` }, { e: "Everyone", c: "Everyone" }, { e: "Nobody", c: "Nobody" }], a: 2, why: { e: "The desk knew nothing that isn't also on the wall. The other desks simply go on.", c: "A stateless server holds nothing that would be missed. The others have enough room, so nobody notices." } }; }
        }
      }
      second(s, add, ask);
    },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const n = s.srv.length, Y = i => 27 + i * 53, mid = (Y(0) + Y(n - 1)) / 2, many = n > 1;
      const N = [{ k: "door", x: 32, y: mid, box: true, v: C ? (many ? "LB" : "Users") : "Door", cls: "" }];
      s.srv.forEach((x, i) => N.push({ k: "d" + x.id, x: 124, y: Y(i), box: true, v: (C ? "Server " : "Desk ") + x.id, sub: x.up ? (C ? `${x.size} per s` : `${x.size} people`) : C ? "down" : "broken", cls: x.up ? "" : "bad", tap: "s" + x.id, lbl: `${C ? "Server" : "Desk"} ${x.id}, ${x.up ? "working. Press to break it" : "broken. Press to repair it"}` }));
      const seat = {}, wide = s.srv.every(x => s.now.filter(p => p.at === x.id).length < 5); for (const p of s.now) { const j = seat[p.at] = (seat[p.at] || 0) + 1; N.push({ k: p.n, x: (wide ? 190 : 185) + (j - 1) * (wide ? 45 : 31.5), y: Y(p.at - 1), r: 15, v: p.n, cls: p.kind === "ok" ? "seen" : p.kind === "fresh" ? "wait" : "bad", sub: p.kind === "fresh" ? "new" : undefined }); }
      if (s.out.length) { N.push({ k: "out", x: 44, y: Y(n) - 4, box: true, v: C ? "Timeouts" : "Gave up", cls: "dim" }); s.out.forEach((p, j) => N.push({ k: p, x: 98 + j * 32, y: Y(n) - 4, r: 15, v: p, cls: "dim" })); }
      const names = L => (L.length > 5 ? L.slice(0, 4).join(" ") + ` + ${L.length - 4}` : L.join(" ")) || "nobody", sh = WHO.filter(p => s.card[p] === "wall" + s.wall), busy = s.now.length + s.out.length;
      return [
        { t: "graph", h: Y(n - 1) + 36 + (s.out.length ? 36 : 0), mw: 480, cap: C ? "Press a server to kill it. × = must log in again" : "Press a desk to break it. × = papers again", alt: C ? "Servers and the users they answer" : "Desks and the people they help", nodes: N, edges: s.srv.map(x => ({ a: "door", b: "d" + x.id, dir: true, cls: x.up ? "" : "dim" })) },
        { t: "vars", half: true, items: [[C ? "requests" : "Come", s.crowd], [C ? "capacity" : "Room for", room(s)]].concat(busy ? [[C ? "logged out" : "Papers again", s.last.again, s.last.again ? "bad" : "ok"], [C ? "timeouts" : "Gave up", s.last.out, s.last.out ? "bad" : "ok"]] : []) },
        s.shared ? { t: "list", kind: "plain", k: "wall", half: true, cap: C ? "Shared store: sessions" : "The notebook on the wall knows", items: sh.map(v => ({ v })), empty: "nobody yet" }
          : { t: "table", k: "books", half: true, cols: C ? ["server", "its sessions"] : ["Desk", "Its notebook knows"], rows: s.srv.map(x => ({ k: x.id, cells: [x.id, x.up ? names(knows(s, x.id)) : "lost"], cls: x.up ? "" : "bad" })) },
      ];
    },
    goals: [
      { n: { e: "Help 8 people in ten minutes: nobody gives up, nobody shows papers again", c: "Answer 8 requests in one second: no timeouts, nobody logged out" }, ok: x => x.s.last.ok === 8 && x.s.now.length === 8, by: { acts: ["book", "add", "more", "sec"] } },
      { n: { e: "Break a desk, and 6 people or more don't notice anything", c: "Kill a server while 6 users or more stay logged in, without a timeout" }, ok: x => x.s.hit && x.s.now.length >= 6 && x.s.last.ok === x.s.crowd, by: { acts: ["book", "add", "s2"] } },
      { n: { e: "Show that even the biggest desk alone can be too small", c: "Show the ceiling: the biggest server alone, and still timeouts" }, ok: x => x.s.srv.length === 1 && x.s.srv[0].up && x.s.srv[0].size === MAX && x.s.out.length > 0, by: { inp: { grow: "up", book: "own", crowd: 8 }, acts: ["sec"] } },
    ],
    think: ["Ask of every helper: <b>what do they know that nobody else knows?</b> If one of them went home now, that is what you would lose.", "Bigger is simpler, more is safer. Start with one that's big enough, and make sure early that a second one could join.", "After each fix, look where the crowd stands now. With enough servers, it's often the one database behind them."],
    life: ["Websites that sell tickets add servers before a big sale, and take them away afterwards.", "In a hospital, your file isn't in one doctor's head. Any doctor on duty can read it and go on.", "You can log in on one phone and find your cart on another: the shop keeps it in a shared place."],
    map: [["A desk", "A <code>Server</code>"], ["A bigger desk", "Vertical scaling"], ["More desks", "Horizontal scaling"], ["The card with a number", "The cookie with the <code>session_id</code>"], ["A notebook at each desk", "<code>sessions</code> in each server's memory"], ["The notebook on the wall", "A shared <code>store</code>, for example Redis"], ["The door that sends you to a desk", "The load balancer"], ["People who give up", "Timeouts"]],
    limit: "The numbers are tiny so that you can count along: real servers answer thousands of requests per second. The notebook on the wall never breaks here and is never too slow. A real shared store needs copies of its own, and it can become the next bottleneck. Some systems put the session itself, signed, into the cookie, so no notebook is needed.",
    pre: R`from itertools import count
new_id = count(1)
class World:
    def __init__(self, shared):
        self.crowd, self.t, self.cookies, self.log = 2, 0, {}, []
        self.store = {} if shared else None
        self.size, self.up, self.S = [2], [True], [Server(2, self.store)]
    def make(self, i, size):
        self.size[i] = size; self.S[i] = Server(size, self.store)
    def add(self):
        if len(self.S) < 4: self.size.append(2); self.up.append(True); self.S.append(Server(2, self.store))
        self.sec()
    def big(self, to=None):
        ok = [i for i in range(len(self.S)) if self.up[i]]
        i = min(ok, key=lambda i: self.size[i]); self.make(i, to or self.size[i] + 2)
        if not to: self.sec()
    def book(self):
        self.store = {} if self.store is None else None
        for i in range(len(self.S)): self.make(i, self.size[i])
        self.sec()
    def more(self): self.crowd = min(8, self.crowd + 2); self.sec()
    def less(self): self.crowd = 4; self.sec()
    def s(self, n):
        self.up[n - 1] = not self.up[n - 1]
        if self.up[n - 1]: self.make(n - 1, self.size[n - 1])
        self.sec()
    def sec(self):
        U = ["Ana", "Ben", "Cho", "Dev", "Eli", "Fay", "Gus", "Hal"][:self.crowd]; k = self.t % self.crowd
        self.log.append(one_second([s for s, u in zip(self.S, self.up) if u], U[k:] + U[:k], self.cookies)); self.t += 1`,
    py: ({ grow, book, crowd }, acts) => [`w = World(${book === "one" ? "True" : "False"})`, "w.sec(); w.sec()", `w.crowd = ${crowd}`, "w.sec()", grow === "up" ? "w.big(6)" : "for _ in range(2): w.size.append(2); w.up.append(True); w.S.append(Server(2, w.store))", "w.sec(); w.sec()", ...acts.map(a => /\d$/.test(a) ? `w.s(${a.slice(1)})` : `w.${a}()`), "RESULT = w.log"].join("\n"),
    out: r => r.steps[r.steps.length - 1].s.log,
  });
})();
}
// ==== hld.estimation ====
// Estimation: five assumptions, a few multiplications, and which decision each result points to. Press an assumption to change it.
(() => {
  const U = [1e6, 1e7, 1e8, 5e8, 1e9], A = [2, 10, 20, 50], P = [2, 3, 5], DAY = 1e5;
  const SIZE = [300, 2e5, 2e6], DAYS = [30, 365, 1825, 3650], LITRES = [2, 10, 50], LORRY = [1, 3, 7, 14];   // second view, everyday view
  const two = v => +v.toPrecision(2), num = v => two(v) >= 1e6 ? two(v / 1e6).toLocaleString("en-US") + " million" : two(v).toLocaleString("en-US");
  const short = v => num(v).replace(" million", "M");
  const big = v => { v = two(v); return v >= 1e12 ? v / 1e12 + "T" : v >= 1e9 ? v / 1e9 + "B" : v >= 1e6 ? v / 1e6 + "M" : v >= 1e5 ? v / 1e3 + "K" : v.toLocaleString("en-US"); };
  const unit = (v, u) => { v = two(v); const L = ["", "K", "M", "G", "T", "P", "E"]; let k = 0; while (v >= 1000 && k < 6) { v = two(v / 1000); k++; } return v + " " + L[k] + u; };
  const bytes = v => unit(v, "B"), bits = v => unit(v, "b/s");
  const keepC = i => ["30 days", "1 year", "5 years", "10 years"][i], keepE = i => LORRY[i] === 1 ? "1 day" : LORRY[i] + " days";
  const calc = ({ users, acts, peak, size, keep }) => {
    const c = { u: U[users], a: A[acts], p: P[peak], z: SIZE[size], d: DAYS[keep] }, e = { u: U[users] / 1e4, a: A[acts], p: P[peak], z: LITRES[size], d: LORRY[keep] };
    for (const [x, day] of [[c, DAY], [e, 1000]]) { x.req = x.u * x.a; x.avg = x.req / day; x.top = x.avg * x.p; x.items = x.req / 10; x.store = x.items * x.z * x.d; x.flow = x.top * x.z; x.line = x === c ? x.flow * 8 : x.flow / 60; }
    return { c, e };
  };
  // [largest value, what the range is called, the decision]
  const LAD = {
    top: { cap: { e: "What to build for that many people at the same moment", c: "What to build for that many requests per second" },
      e: [[10, "up to 10", "One wash house"], [100, "up to 100", "A few wash houses"], [1000, "up to 1,000", "One in every field"], [Infinity, "more", "A small town of its own"]],
      c: [[1e3, "up to 1,000/s", "One server, and a spare"], [1e4, "up to 10,000/s", "A handful of servers"], [1e5, "up to 100,000/s", "Dozens of servers, a cache"], [Infinity, "more", "Many servers, caches, shards"]] },
    store: { cap: { e: "What to build for that much dirty water", c: "Where to keep that much data" },
      e: [[1e3, "up to 1,000 l", "A few barrels"], [3e4, "up to 30,000 l", "One tank lorry"], [2.5e6, "up to 2.5M l", "A tank like a swimming pool"], [Infinity, "more", "Better: a pipe to the town"]],
      c: [[1e12, "up to 1 TB", "One database, one disk"], [1e14, "up to 100 TB", "Several database servers"], [1e16, "up to 10 PB", "Object storage"], [Infinity, "more", "Object storage, delete old data"]] },
    line: { cap: { e: "Which pipe brings that much water", c: "Which network line can carry that" },
      e: [[1, "up to 1 l/s", "A few garden hoses"], [10, "up to 10 l/s", "A fire hose"], [100, "up to 100 l/s", "A pipe as wide as a football"], [Infinity, "more", "Several big pipes"]],
      c: [[1e9, "up to 1 Gb/s", "One ordinary line"], [1e10, "up to 10 Gb/s", "One fast line"], [1e11, "up to 100 Gb/s", "Many servers, or a CDN"], [Infinity, "more", "A CDN in many places"]] },
  };
  const rung = (k, v, view) => LAD[k][view].findIndex(r => v <= r[0]), pick = (k, v, view) => LAD[k][view][rung(k, v, view)][2];
  const three = (v, f, a, tail = "") => (a ? [v / 100, v, v * 100] : [v, v * 100, v / 100]).map(x => "About " + f(x) + tail);
  const mix = (a, E, C) => ({ opts: E.map((o, i) => ({ e: o, c: C[i] })), a });
  const low = t => t[0].toLowerCase() + t.slice(1);
  const NAMES = ["users", "acts", "peak", "size", "keep"], LEN = { users: 5, acts: 4, peak: 3, size: 3, keep: 4 };
  const show = (k, i, code) => k === "users" ? (code ? big(U[i]) : num(U[i] / 1e4)) : k === "acts" ? String(A[i]) : k === "peak" ? "× " + P[i] : k === "size" ? (code ? bytes(SIZE[i]) : LITRES[i] + " l") : code ? keepC(i) : keepE(i);
  const WHAT = { users: { e: "campers", c: "users a day" }, acts: { e: "washes each", c: "actions each" }, peak: { e: "morning rush", c: "peak" }, size: { e: "each wash", c: "each request" }, keep: { e: "until emptied", c: "kept for" } };
  PLAY({
    id: "hld.estimation",
    name: { e: "How much water does a festival need?", c: "From users to servers, storage and bandwidth" },
    story: { e: "People will camp at a music festival. How many taps, how big a tank, how wide a pipe? You have two minutes and no calculator. Press one of the five guesses at the top to change it.", c: "Five assumptions are enough to choose an architecture. Press one to change it: each line of the working is a line of <code>estimate</code>." },
    start: { users: 2, acts: 1, peak: 1, size: 1, keep: 2 },
    keep: true,
    inputs: NAMES.map(k => ({ k, n: { users: { e: "Campers", c: "users" }, acts: { e: "Washes a day", c: "actions" }, peak: { e: "Morning rush", c: "peak" }, size: { e: "Water per wash", c: "size" }, keep: { e: "Tank emptied after", c: "days" } }[k], t: "range", min: 0, max: LEN[k] - 1, fmt: (i, c) => show(k, i, c) })),
    tries: [
      { n: { e: "50,000 campers", c: "500M users" }, inp: { users: 3, acts: 1, peak: 1, size: 1, keep: 2 } },
      { n: { e: "Only washing hands", c: "Short texts only" }, inp: { users: 2, acts: 3, peak: 2, size: 0, keep: 1 } },
      { n: { e: "A small festival", c: "A small app" }, inp: { users: 0, acts: 1, peak: 1, size: 1, keep: 1 } },
    ],
    random: r => Object.fromEntries(NAMES.map(k => [k, Math.floor(r() * LEN[k])])),
    hint: { e: "Press a guess to take the next bigger one. After the biggest comes the smallest again. You stay on the same step, so you see at once what it changes.", c: "Press an assumption for the next bigger value, after the biggest comes the smallest. You stay on the same step." },
    code: R`DAY = 100_000     # seconds in a day: 86,400, rounded

def estimate(users, actions, peak, size, days):
    requests = users * actions       # in one day
    average = requests / DAY         # per second
    busiest = average * peak

    new_items = requests / 10        # 1 in 10 saves something
    storage = new_items * size * days

    flow = busiest * size            # bytes per second
    bandwidth = flow * 8             # bits per second
    return [busiest, storage, bandwidth]`,
    run(inp, add) {
      const { c, e } = calc(inp), s = { at: 0 }, st = (l, E, C, q) => { add(l, s, E, C, q); s.at++; }, day = "a day";
      st(null, "Nobody knows the exact numbers yet, and nobody needs them. Five honest guesses are enough. Only a wrong number of zeros would hurt.", "Say your assumptions out loud first. The interviewer can correct them, and you only need the right number of zeros.");
      st(4, `${num(e.u)} campers wash ${e.a} times each. That's ${num(e.req)} washes in one day.`, `Start with one person and one day, because that's easy to picture. All of them together send ${big(c.req)} requests ${day}.`);
      s.at = 2;
      st(5, `People are awake for about 1,000 minutes. ${num(e.req)} washes spread over them make ${e.avg < 1 ? "less than 1" : num(e.avg)} a minute.`, `A day has 86,400 seconds. Rounded to 100,000, dividing only takes away five zeros, and the answer is off by just 14%.`,
        { q: { e: `${num(e.req)} washes in one day. People are awake for about 1,000 minutes. How many is that in one minute?`, c: `${big(c.req)} requests a day. About how many is that per second?` }, ...mix(1, three(e.avg, num, 1), three(c.avg, big, 1)), why: { e: "Dividing by 1,000 takes away three zeros. That's why it pays to round the minutes to 1,000.", c: "A day is about 100,000 seconds: take away five zeros. One million a day is only about 10 per second." } });
      const ra = rung("top", c.avg, "c"), rt = rung("top", c.top, "c");
      st(6, `In the morning, everyone wants to wash at once${e.top < 1 ? ", but that's still less than 1" : `: ${num(e.top)}`} a minute. If one wash takes a minute, you need ${e.top <= 1 ? "1 tap" : num(Math.ceil(e.top)) + " taps"}. ${ra === rt ? `The choice is still "${low(LAD.top.e[rt][2])}", like in a calm hour.` : `For the average, "${low(LAD.top.e[ra][2])}" looked like enough.`}`,
        `Servers must survive the evening, not the average: ${big(c.top)}/s. ${ra === rt ? "Here the average leads to the same choice, but you only know that after checking." : `The average alone pointed to "${low(LAD.top.c[ra][2])}", which is too small.`}`,
        ra === rt ? null : { q: { e: `You build taps for ${num(e.avg)} washes a minute. What happens at eight in the morning?`, c: `You buy servers for the average of ${big(c.avg)}/s. What happens in the busiest hour?` }, opts: [{ e: "There are enough taps, that was the number", c: "They are enough, that was the number" }, { e: "Long lines: far more people come then", c: "They are too few: requests pile up" }, { e: "Half of the taps are never used", c: "Most of them have nothing to do" }], a: 1, why: { e: "An average mixes the rush with the quiet night. Taps are needed in the rush.", c: "The average mixes the evening rush with the quiet night. Plan for 2 to 5 times as much." } });
      st(8, `Most of the water may run into the grass. But 1 wash in 10 is with soap, and that dirty water must be collected: ${num(e.items)} times ${day}.`, `Reading stores nothing. Only new things need room, here 1 request in 10: ${big(c.items)} new items ${day}.`);
      st(9, `${num(e.items * e.z)} litres go into the tank every day. It's emptied ${e.d === 1 ? "every evening" : `only after ${keepE(inp.keep)}`}, so it must hold ${num(e.store)} litres.`, `${big(c.items)} items of ${bytes(c.z)} are ${bytes(c.items * c.z)} a day, and nothing is deleted for ${keepC(inp.keep)}. That makes ${bytes(c.store)}: time is the factor people forget.`,
        { q: { e: `Each time, ${e.z} litres go into the tank, ${num(e.items)} times a day. ${e.d === 1 ? "It's emptied every day" : `It's emptied after ${e.d} days`}. How big must it be?`, c: `${big(c.items)} items a day, ${bytes(c.z)} each, kept for ${keepC(inp.keep)}${inp.keep ? ` (${c.d.toLocaleString("en-US")} days)` : ""}. How much is that?` }, ...mix(0, three(e.store, num, 0, " litres"), three(c.store, bytes, 0)), why: { e: "Times a day, times litres, times days. Count the zeros first, then the rest.", c: "Items per day, times size, times days. Add up the zeros first, then multiply what is left." } });
      st(11, `Now the pipe. It must bring enough for the rush: ${num(e.top)} washes a minute, ${e.z} litres each.`, `The line must carry the busiest moment too: ${big(c.top)} answers a second, ${bytes(c.z)} each. That's ${bytes(c.flow)} every second.`);
      st(12, `Shops sell pipes by litres per second, so divide by 60. Forget that, and you buy a pipe 60 times too big.`, `Network lines are sold in bits, files are measured in bytes. ${bytes(c.flow)} per second need a line of ${bits(c.line)}.`,
        { q: { e: `You need ${num(e.flow)} litres a minute. The shop sells pipes by litres per second. What do you do?`, c: `You must send ${bytes(c.flow)} per second. Lines are sold in bits per second. What do you do?` }, opts: [{ e: "Take the same number", c: "Take the same number" }, { e: "Multiply by 60", c: "Divide by 8" }, { e: "Divide by 60", c: "Multiply by 8" }], a: 2, why: { e: "In one second, only a small part of a minute's water flows. Always check the unit before you compare.", c: "One byte is 8 bits. A \"1 gigabit\" line carries only about 125 megabytes per second." } });
      st(13, `Three rough numbers, three decisions. Now press a guess at the top, and see which decision changes and which stays the same.`, `An estimate is only worth doing if it decides something. Press an assumption at the top: which decision changes, and which doesn't care?`);
      return [c.top, c.store, c.line];
    },
    draw(s, { inp, code }) {
      const v = code ? "c" : "e", x = calc(inp)[v], n = code ? w => two(w) >= 1e3 && two(w) < 1e6 ? two(w) / 1e3 + "K" : big(w) : short, used = [[], ["users", "acts"], [], ["peak"], [], ["size", "keep"], ["size"], [], []][s.at] || [];
      const W = code ? [["requests", `${n(x.u)} × ${x.a}`, n(x.req)], ["average", `${n(x.req)} ÷ DAY`, n(x.avg) + "/s"], ["busiest", `${n(x.avg)} × ${x.p}`, n(x.top) + "/s"], ["new_items", `${n(x.req)} ÷ 10`, n(x.items)], ["storage", `${bytes(x.items * x.z)}×${x.d}`, bytes(x.store)], [s.at === 6 ? "flow" : "bandwidth", s.at === 6 ? `${n(x.top)}×${bytes(x.z)}` : `${bytes(x.flow)} × 8`, s.at === 6 ? bytes(x.flow) + "/s" : bits(x.line)]]
        : [["A day", `${n(x.u)} × ${x.a}`, n(x.req)], ["A minute", `${n(x.req)} ÷ 1000`, n(x.avg)], ["The rush", `${n(x.avg)} × ${x.p}`, n(x.top)], ["Dirty", `${n(x.req)} ÷ 10`, n(x.items)], ["Tank (l)", `${n(x.items * x.z)} l × ${x.d}`, n(x.store)], [s.at === 6 ? "Pipe (l)" : "Pipe", s.at === 6 ? `${n(x.top)} × ${x.z} l` : `${n(x.flow)} ÷ 60`, s.at === 6 ? n(x.flow) : n(x.line) + " l/s"]];
      const now = [-1, 0, 1, 2, 3, 4, 5, 5, -1][s.at], rows = s.at === 8 ? 6 : now + 1, kind = s.at < 4 ? "top" : s.at < 6 ? "store" : "line";
      const lad = () => { const L = LAD[kind], val = x[kind], ready = { top: 3, store: 5, line: 7 }[kind], r = rung(kind, val, v), a = kind === "top" && s.at >= 2 ? rung("top", x.avg, v) : -1;
        return { t: "lines", k: "lad", prose: true, cap: L.cap[v], items: L[v].map(([, range, what], i) => { const here = s.at >= ready && i === r, tag = here && a === i ? "average and rush" : here ? (kind === "top" ? (code ? "busiest" : "rush") : "here") : a === i ? "average" : ""; return { k: kind + i, v: what, sub: range + (tag ? `: ${code ? tag.replace("rush", "busiest") : tag}` : ""), cls: here ? "on" : a === i ? "seen" : "" }; }) }; };
      return [
        { t: "cells", cap: code ? "Assumptions (press to change)" : "Your guesses (press to change)", items: NAMES.map(k => ({ k, v: show(k, inp[k], code), sub: WHAT[k][v], tap: k, lbl: `${WHAT[k][v]}: ${show(k, inp[k], code)}. Press for the next value`, cls: used.includes(k) ? "on" : "" })) },
        { t: "table", k: "w", half: true, cols: code ? ["name", "working", "result"] : ["What", "How", "About"], rows: W.slice(0, rows).map((c, i) => ({ k: c[0], cells: c, cls: i === now ? "on" : "" })), empty: "nothing worked out yet" },
        s.at === 8 ? { t: "lines", k: "lad", half: true, prose: true, cap: code ? "What the numbers decide" : "What you will build", items: ["top", "store", "line"].map(k => ({ k: "d" + k, v: pick(k, x[k], v), sub: k === "top" ? code ? n(x.top) + "/s" : n(Math.ceil(x.top)) + (x.top > 1 ? " taps" : " tap") : k === "store" ? (code ? bytes(x.store) : n(x.store) + " l") : code ? bits(x.line) : n(x.line) + " l/s", cls: "seen" })) } : Object.assign(lad(), { half: true }),
      ];
    },
    tap(k, s, inp) { inp[k] = (inp[k] + 1) % LEN[k]; return { inp }; },
    goals: [
      { n: { e: "Find a festival where one wash house is enough on average, but not in the rush", c: "One server is enough for the average, but not for the busiest moment" }, ok: x => { const { c } = calc(x.inp); return x.s.at >= 3 && c.avg <= 1e3 && c.top > 1e3; }, by: { inp: { users: 0, acts: 3, peak: 1, size: 1, keep: 2 } } },
      { n: { e: "One wash house is enough, even in the rush, and yet the tank must hold over 100,000 litres", c: "One server is enough, even at the peak, and yet you must store more than 10 PB" }, ok: x => { const { c, e } = calc(x.inp); return x.s.at >= 5 && c.top <= 1e3 && c.store > 1e16 && e.store > 1e5; }, by: { inp: { users: 0, acts: 2, peak: 1, size: 2, keep: 3 } } },
      { n: { e: "Over 1,000 people wash at once, and yet they need less than 150 litres a second", c: "More than 100,000 requests a second that fit on a 1 Gb/s line" }, ok: x => { const { c, e } = calc(x.inp); return x.s.at >= 7 && c.top > 1e5 && c.line <= 1e9 && e.line < 150; }, by: { inp: { users: 3, acts: 2, peak: 1, size: 0, keep: 2 } } },
    ],
    think: ["Start with something you can picture: <b>one person, one day</b>. Then multiply by the people and divide by the time.", "Round hard: 1, 2 or 5 and a row of zeros. You want to know <b>how many zeros</b>, not the exact number.", "Write the unit next to every number: a day or a second, bits or bytes, kilo or mega. Most big mistakes are unit mistakes.", "End with a decision: \"6,000 a second, so a handful of servers.\" If no decision depends on it, skip the calculation."],
    life: ["How much food for a party: guests, times portions, and a bit more for the hungry ones.", "Electricity companies plan for the evening when everyone cooks, not for the average hour.", "Will the photos fit on the phone? Photos a day, times size, times days."],
    map: [["Campers", "<code>users</code> a day"], ["Washes each", "<code>actions</code> per user"], ["1,000 minutes awake", "<code>DAY</code>: 100,000 seconds"], ["The morning rush", "<code>peak</code>: 2 to 5 times the average"], ["Dirty water until the tank is emptied", "<code>storage</code>: size and days kept"], ["The water pipe", "<code>bandwidth</code>"], ["Litres per minute or per second", "Bytes or bits"]],
    limit: "The limits between two choices are rough rules of thumb, in both views. What one server can do depends on the work: measure it when you can. Real systems also keep about three copies of all data, so storage grows once more. And the numbers at the camp are far smaller than those of an app: only the way of working them out is the same.",
    py: inp => { const { c } = calc(inp); return `estimate(${c.u}, ${c.a}, ${c.p}, ${c.z}, ${c.d})`; },
  });
})();
// ==== hld.caching ====
{
// Cache-aside: prices noted on the fridge. Fast, but a note can be wrong, too old, or pushed out by another one.
(() => {
  const KEYS = ["milk", "eggs", "tea", "jam"], FIRST = { milk: 120, eggs: 260, tea: 340, jam: 310 }, CAP = { milk: "Milk", eggs: "Eggs", tea: "Tea", jam: "Jam" };
  const src = rule => R`# db is the real database: slow, always right
class Prices:
    def __init__(self, db, size, ttl):
        self.db, self.size, self.ttl = db, size, ttl
        self.cache = OrderedDict()    # key: value, expires_at

    def get(self, key, now):
        if key in self.cache:
            value, expires_at = self.cache[key]
            if now < expires_at:
                self.cache.move_to_end(key)
                return value, "hit"
            del self.cache[key]
        value = self.db[key]
        if len(self.cache) >= self.size:
            self.cache.popitem(last=False)    # oldest use
        self.cache[key] = (value, now + self.ttl)
        return value, "miss"

    def put(self, key, value):
        self.db[key] = value
` + (rule === "delete" ? "        self.cache.pop(key, None)    # the next get reads the db" : "        # and the cache? nobody told it");
  const SRC = src("delete").split("\n"), at = (...L) => L.map(t => SRC.findIndex(l => l.includes(t)) + 1);
  const code = t => `<code>${t}</code>`, money = v => (v / 100).toFixed(2), n = (k, w) => `${k} ${w}${k === 1 ? "" : "s"}`;
  // what the opening does: ask, change a price, wait
  const OPEN = [["ask", "milk"], ["ask", "milk"], ["ask", "eggs"], ["set", "milk"], ["ask", "milk"], ["ask", "tea"], ["wait", 24], ["ask", "milk"]];

  function ask(s, k, inp, add) {
    const once = (q, x) => s.asked[q] ? null : (s.asked[q] = 1, x), real = s.db[k], i = s.c.findIndex(x => x.k === k), note = s.c[i], left = note ? note.exp - s.t - 1 : 0;
    s.t++; s.asks++; s.now = k; s.gone = null; s.fresh = null; s.heard[k] = null;
    if (note && left > 0) {
      const old = note.v !== real, l = at("if key in self.cache", "expires_at = self", "if now <", "move_to_end", '"hit"');
      const q = old ? once("old", { q: { e: `${CAP[k]} ${k === "eggs" ? "cost" : "costs"} ${money(real)} in the shop now. The note on the fridge says ${money(note.v)}. What does Gran hear?`, c: `The database says ${k} = ${real}, the cache still has ${note.v}, for ${n(left + 1, "more minute")}. What does get("${k}") return?` }, opts: [{ e: money(real), c: String(real) }, { e: money(note.v), c: String(note.v) }, { e: "You walk to the shop to check", c: "It compares both and returns the newer one" }], a: 1, why: { e: "You trust a note that isn't too old. If you checked every note at the shop, you wouldn't need notes.", c: "A hit never looks at the database: that's why it's fast, and why it can be stale." } })
        : s.changed.includes(k) ? null : once("hit", { q: { e: `Gran asks about ${k} again. Do you have to walk?`, c: `get("${k}") again. Does it read the database?` }, opts: [{ e: "Yes, the shop knows best", c: "Yes, the database has the truth" }, { e: "No, there's a note", c: "No, the key is in the cache" }], a: 1, why: { e: "The note answers in a second. That saves a walk of 20 minutes.", c: "It's there and hasn't expired, so the database has nothing to do." } });
      s.c.splice(i, 1); s.c.push(note); s.hits++; s.walks = 0; if (old) s.stale++; s.heard[k] = { v: note.v, old }; s.out.push([note.v, "hit"]);
      return add(l, s, old ? `You read the note: ${money(note.v)}. Quick, but wrong! The shop asks ${money(real)} by now, and your fridge doesn't know.` : `The note on the fridge says ${money(note.v)}. Gran has her answer at once, and you stay at home.`,
        old ? `A <b>stale</b> hit: ${note.v} instead of ${real}. The cache keeps giving the old value until it expires or is deleted.` : `A <b>hit</b>. ${code("move_to_end")} marks ${code(k)} as just used, so it will be the last to be pushed out.`, q);
    }
    s.walks++;
    if (note) {
      s.c.splice(i, 1); s.gone = k;
      add(at("if key in self.cache", "expires_at = self", "if now <", "del self"), s, `There is a note about ${k}, but it's ${inp.ttl} hours old or more. You don't trust it any more and throw it away.`, `${code(k)} expired ${left === 0 ? "just now" : `${n(-left, "minute")} ago`}, so ${code("now < expires_at")} is false. The old entry is deleted.`,
        once("exp", { q: { e: `You wrote the note about ${k} ${inp.ttl} hours ago or earlier. What happens now?`, c: `The TTL of ${k} has run out. What does get("${k}") do?` }, opts: [{ e: "You read it out anyway", c: "It returns the old value once more" }, { e: "You throw it away and go to the shop", c: "It reads the database again" }, { e: "Gran gets no answer", c: "It returns nothing" }], a: 1, why: { e: "Throwing old notes away costs a walk now and then. In return, no wrong price can live longer than that.", c: "Expired counts as a miss. The TTL is a promise: nothing stays stale for longer than this." } }));
    } else add(at("if key in self.cache"), s, `No note about ${k} on the fridge. You have to walk to the shop, 20 minutes there and back.`, `${code(k)} isn't in the cache: a <b>miss</b>. Now the slow database has to answer.`,
      s.torn === k ? once("gone", { q: { e: `The price of ${k} has changed, and you took the old note down. What does Gran hear?`, c: `${k} was updated and its cache key deleted. What does get("${k}") return?` }, opts: [{ e: "The new price, after a walk", c: "The new value, from the database" }, { e: "The old price", c: "The old value" }, { e: "Nothing at all", c: "Nothing: the key is gone" }], a: 0, why: { e: "One walk is the price for a right answer. After that, a new note hangs there.", c: "Deleting only costs one miss. The next get reads the new value and fills the cache again." } }) : null);
    const full = s.c.length >= inp.size, out = full ? s.c[0].k : null;
    const q = full && s.c.length > 1 ? once("full", { q: { e: `The fridge is full. Which note comes down for ${k}?`, c: `The cache is full. Which key does popitem(last=False) remove?` }, opts: s.c.map(x => x.k).sort(), a: s.c.map(x => x.k).sort().indexOf(out), why: { e: `Nobody has asked about ${out} for the longest time, so it will be missed the least.`, c: `${code(out)} was used least recently. When it was written doesn't matter: every hit moves a key to the safe end.` } }) : null;
    if (full) s.c.shift();
    s.c.push({ k, v: real, exp: s.t + inp.ttl }); if (s.torn === k) s.torn = null; s.gone = out; s.fresh = k; s.heard[k] = { v: real, old: false }; s.out.push([real, "miss"]);
    add(at("value = self.db", "if len(").concat(full ? at("popitem") : [], at("(value, now +", '"miss"')), s,
      `The shop says ${money(real)}, so that's right. ${full ? `There was no room left, so the note about ${out} came down: nobody had asked about it for longest.` : "You write it down, and if Gran asks again soon, you can stay at home."}`,
      `The database says ${real}. ${full ? `The cache was full, so ${code(out)}, the least recently used key, was <b>evicted</b>.` : `It's stored for ${inp.ttl} minutes, so another ${code("get")} soon can be a hit.`}`, q);
  }
  function set(s, k, inp, add) {
    const i = s.c.findIndex(x => x.k === k), del = inp.rule === "delete", good = i >= 0 && s.c[i].exp > s.t;
    s.db[k] += 10; s.now = null; s.fresh = null; s.gone = del && i >= 0 ? k : null; s.heard[k] = null; if (!s.changed.includes(k)) s.changed.push(k);
    if (del && i >= 0) { s.c.splice(i, 1); s.torn = k; }
    add(at("self.db[key] = value").concat(del ? at("cache.pop(key") : []), s,
      `The shop raises the price of ${k} to ${money(s.db[k])}. ${del ? `They ring you, ${i >= 0 ? "and you take the old note down" : "but there's no note to take down"}.` : i < 0 ? "There's no note about it, so nothing at home is wrong." : `Nobody tells you, and the ${good ? "" : "old "}note still hangs there.`}`,
      `${code(`put("${k}", ${s.db[k]})`)} updates the database${del ? i >= 0 ? " and <b>deletes</b> the cached key. It doesn't write the new value there: two writers at once could leave the older one behind" : `. ${code(k)} wasn't cached, so there's nothing to delete` : i < 0 ? `. ${code(k)} isn't cached, so nothing can be stale` : ", and only the database. The cached copy is wrong from now on"}.`);
  }
  function wait(s, h, inp, add) {
    s.t += h; s.now = null; s.fresh = null; s.gone = null; const old = s.c.filter(x => x.exp <= s.t).length;
    add(null, s, `${h === 24 ? "A day" : n(h, "hour")} later. ${old ? `${old === 1 ? "One note is" : old + " notes are"} too old to trust by now.` : s.c.length ? "All notes are still young enough to trust." : "The fridge is still empty."}`, `${n(h, "minute")} later: ${code(`now = ${s.t}`)}. ${old ? `${n(old, "entry").replace("entrys", "entries")} ${old === 1 ? "has" : "have"} expired, but nobody notices before the next ${code("get")}.` : s.c.length ? "No entry has expired yet." : "The cache is empty."}`);
  }
  const go = (s, [op, x], inp, add) => op === "ask" ? ask(s, x, inp, add) : op === "set" ? set(s, x, inp, add) : wait(s, x, inp, add);

  PLAY({
    id: "hld.caching",
    name: { e: "Can you trust the note on the fridge?", c: "Cache-aside with a TTL" },
    story: { e: "Gran keeps asking what things cost, and the shop is a long walk away. So you write each price on a note and put it on the fridge. It's quick, but what if the shop changes a price?", c: "The fridge is the <b>cache</b>, the shop is the <b>database</b>. Read the cache first, go to the database on a miss, and keep the answer for a while." },
    start: { rule: "forget", size: 2, ttl: 24 },
    inputs: [
      { k: "rule", n: { e: "When a price changes", c: "put() updates" }, t: "pick", opts: [["forget", { e: "Nobody tells you", c: "Only the db" }], ["delete", { e: "The shop rings you", c: "db, deletes the key" }]] },
      { k: "size", n: { e: "Room for notes", c: "size" }, t: "range", min: 1, max: 4, fmt: v => v },
      { k: "ttl", n: { e: "Trust a note for", c: "ttl" }, t: "range", min: 6, max: 48, step: 6, fmt: (v, c) => v + (c ? " min" : " hours") },
    ],
    tries: [
      { n: { e: "The shop rings you", c: "Delete the key on put" }, inp: { rule: "delete", size: 2, ttl: 24 } },
      { n: { e: "Room for one note only", c: "size = 1" }, inp: { rule: "forget", size: 1, ttl: 24 } },
      { n: { e: "Trust notes for two days", c: "ttl = 48" }, inp: { rule: "forget", size: 4, ttl: 48 } },
    ],
    random: r => ({ rule: r() < .5 ? "forget" : "delete", size: 1 + Math.floor(r() * 4), ttl: 6 * (1 + Math.floor(r() * 8)) }),
    hint: { e: "Press a price in the shop to raise it, then press the same thing in Gran's row. It only goes wrong if there's a note about it.", c: "Press a row of the database to change it, then press the same key in the top row to read it. Only a cached key can be stale." },
    code: ({ rule }) => src(rule),
    run(inp, add) {
      const s = { t: 0, db: { ...FIRST }, c: [], now: null, heard: {}, asks: 0, hits: 0, stale: 0, walks: 0, out: [], gone: null, fresh: null, asked: {}, changed: [], torn: null };
      add(at("self.db, self.size", "OrderedDict()"), s, `The fridge is empty. It has room for ${n(inp.size, "note")}, and you trust a note for ${inp.ttl} hours. Gran asks a new question every hour.`, `An empty cache with room for ${n(inp.size, "key")}, each kept for ${inp.ttl} minutes. One ${code("get")} arrives every minute.`);
      for (const o of OPEN) go(s, o, inp, add);
      s.now = null; s.fresh = null; s.gone = null;
      add(null, s, `${s.stale ? `Gran heard ${n(s.stale, "wrong price")}` : "Gran heard no wrong price"}, and you saved ${n(s.hits, "walk")}. Your turn: raise the price of milk again, then ask about milk.`, `${n(s.hits, "hit")} out of ${s.asks} reads, ${n(s.stale, "stale answer")}. Your turn: press ${code("milk")} in the database, then read ${code("milk")}.`);
      return s.out;
    },
    acts: () => [{ k: "wait:6", n: { e: "6 hours later", c: "Wait 6 min" }, ic: "clock" }, { k: "wait:24", n: { e: "1 day later", c: "Wait 24 min" }, ic: "clock" }],
    act(s, key, add, inp) { const [op, x] = key.split(":"); go(s, [op, op === "wait" ? +x : x], inp, add); },
    tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const p = v => C ? String(v) : money(v), nm = k => C ? k : CAP[k], notes = s.c.map((x, i) => {
        const left = x.exp - s.t, wrong = x.v !== s.db[x.k];
        return { k: x.k, v: `${nm(x.k)} ${p(x.v)}`, sub: left <= 0 ? (C ? "expired" : "too old to trust") : `${wrong ? (C ? "stale, " : "wrong, ") : ""}${C ? `ttl ${left} min` : `${left} h left`}`, cls: left <= 0 ? "dim" : wrong ? "bad" : x.k === s.fresh ? "on" : "seen" };
      });
      for (let i = s.c.length; i < inp.size; i++) notes.push({ k: "free" + i, v: C ? "free" : "Free place", cls: "dim" });
      return [
        { t: "cells", cap: C ? "get(key): press a key to read it" : "Gran asks: what does it cost? (press one)", items: KEYS.map(k => { const h = s.heard[k]; return { k, v: nm(k), sub: h ? (C ? "got " : "heard ") + p(h.v) : k === s.now ? (C ? "miss" : "you walk") : "?", cls: h && h.old ? "bad" : k === s.now ? "on" : "", tap: "ask:" + k, lbl: C ? `Read ${k}` : `Ask what ${k} ${k === "eggs" ? "cost" : "costs"}` }; }) },
        { t: "buckets", cols: [
          { n: C ? "Cache" : "On your fridge", items: notes },
          { n: C ? "db: press to put" : "Shop: press to raise", items: KEYS.map(k => ({ k: "db" + k, v: `${nm(k)} ${p(s.db[k])}`, cls: k === s.fresh ? "on" : "", tap: "set:" + k, lbl: `${C ? "put a new value for" : "Raise the price of"} ${k}, now ${p(s.db[k])}` })) }] },
        { t: "vars", items: C ? [["now", s.t], ["hits", `${s.hits} of ${s.asks}`], ["db reads", s.asks - s.hits], ["stale", s.stale, s.stale ? "bad" : ""]] : [["Time", `day ${Math.floor((s.t + 8) / 24) + 1}, ${(s.t + 8) % 24}:00`], ["From notes", `${s.hits} of ${s.asks}`], ["Walks", s.asks - s.hits], ["Wrong", s.stale, s.stale ? "bad" : ""]] },
      ];
    },
    goals: [
      { n: { e: "Play the opening so that Gran never hears a wrong price", c: "Get through the opening without a stale answer" }, ok: x => x.end && !x.s.stale, by: { inp: { rule: "delete", size: 2, ttl: 24 } } },
      { n: { e: "Walk for 6 questions in a row, without waiting for notes to get old", c: "Get 6 misses in a row without waiting" }, ok: x => x.s.walks >= 6 && !x.acts.some(a => a.startsWith("wait")), by: { inp: { rule: "forget", size: 1, ttl: 24 }, acts: ["ask:eggs", "ask:tea", "ask:jam", "ask:milk"] } },
      { n: { e: "Answer 3 out of 4 questions from the fridge, over at least 12 questions", c: "Reach a hit rate of 75% over at least 12 reads" }, ok: x => x.s.asks >= 12 && x.s.hits / x.s.asks >= .75, by: { inp: { rule: "delete", size: 4, ttl: 48 }, acts: ["ask:milk", "ask:tea", "ask:eggs", "ask:milk", "ask:tea", "ask:milk", "ask:eggs", "ask:milk", "ask:tea", "ask:milk", "ask:milk"] } },
    ],
    think: ["Before you keep a copy, ask: <b>how wrong may it be, and for how long?</b> A profile picture can be an hour old. A bank balance can't.", "When the original changes, delete the copy, don't correct it. The next reader fetches the new one.", "A copy only pays if it's asked for again. If everybody asks for something different, you get the cost and no gain.", "Ask what happens when a very popular copy gets too old and a thousand people want it in the same second. Let one of them fetch it, and the others wait."],
    life: ["Your browser keeps pictures and style files, so a page opens faster the second time.", "A website still shows the old price for a few minutes after the shop changed it.", "Computers keep the address of a site for a while, so that they don't have to ask for it on every visit."],
    map: [["The notes on the fridge", "The cache, for example Redis"], ["The shop, always right but far away", "The database"], ["Gran's question", `${code("get(key, now)")}`], ["The note is there, or not", "A hit, or a miss"], ["How long you trust a note", "The TTL: <code>expires_at</code>"], ["No room: the longest unused note comes down", "LRU eviction: <code>popitem(last=False)</code>"], ["The shop rings and you take the note down", "Invalidation: <code>self.cache.pop(key, None)</code>"]],
    limit: "This is a small model: one question at a time, four things to ask for, and minutes made up to fit. A real cache serves thousands of requests at once, and many of them can miss the same key in the same moment (a stampede).",
    pre: "from collections import OrderedDict",
    out: R => R.steps[R.steps.length - 1].s.out,
    py(inp, acts) {
      const ops = OPEN.concat(acts.map(a => { const [o, x] = a.split(":"); return [o, o === "wait" ? +x : x]; }));
      return `p, now, RESULT = Prices(${JSON.stringify(FIRST)}, ${inp.size}, ${inp.ttl}), 0, []
for op, x in ${JSON.stringify(ops)}:
    if op == "wait": now += x
    elif op == "set": p.put(x, p.db[x] + 10)
    else:
        now += 1
        RESULT.append(p.get(x, now))`;
    },
  });
})();
}
// ==== hld.cdn ====
{
// A pull CDN: each shop keeps its own copy of a sheet. Quick for the next customer, and hard to correct under the same title.
(() => {
  const N = 3, TOWN = ["Ashby", "Milford", "Seaton"], CITY = ["London", "Tokyo", "Sydney"], TRIP = [80, 160, 240], EDGE = 10;   // ms there and back, made up
  const SRC = R`# origin: the real server, a dict of file name -> content
class Edge:
    def __init__(self, origin, trip, max_age):
        self.origin, self.trip = origin, trip
        self.max_age = max_age
        self.cache = {}    # name: (content, expires_at)

    def get(self, name, now):
        if name in self.cache:
            content, expires_at = self.cache[name]
            if now < expires_at:
                return content, 10   # ms, from this edge
        content = self.origin[name]
        self.cache[name] = (content, now + self.max_age)
        return content, 10 + self.trip

    def purge(self, name):
        self.cache.pop(name, None)

def visit(edge, now):                # the page names the file
    name = edge.origin["index.html"]
    return edge.get(name, now)

def deploy(origin, name, content):
    origin[name] = content
    origin["index.html"] = name`;
  const L = SRC.split("\n"), at = (...T) => T.map(t => L.findIndex(l => l.includes(t)) + 1);
  const code = t => `<code>${t}</code>`, many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, and = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const crc = t => { let c = -1; for (const ch of t) { c ^= ch.charCodeAt(0); for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 0xEDB88320 : c >>> 1; } return (c ^ -1) >>> 0; };
  const fileFor = v => `style.${(crc("v" + v) & 0xffff).toString(16).padStart(4, "0")}.css`;   // a name worked out from the content
  const sheet = s => "Robot " + "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[s.titles.length - 1], hrs = i => many(i + 1, "hour");
  const OPEN = fix => ["v0", "v0", "v2", fix, "v0", "v1"];

  function visit(s, i, inp, add) {
    const once = (k, q) => s.asked[k] ? null : (s.asked[k] = 1, q), name = s.page, T = sheet(s), have = s.shelf[i][name], good = have && s.t < have.exp, newest = s.files[name];
    s.at = i; s.msg = null; s.visits++;
    const l0 = at('name = edge.origin["index', "return edge.get(");
    const renamed = !have && Object.keys(s.shelf[i]).length > 0;
    if (good) {
      const old = have.v !== newest;
      const q = old ? once("old", { q: { e: `Someone in ${TOWN[i]} asks for sheet ${T}. The factory has print ${newest} now. What do they get?`, c: `A visitor in ${CITY[i]} needs ${name}. The origin has v${newest} now. What does the edge return?` }, opts: [{ e: `Print ${newest}, the corrected one`, c: `v${newest}, the new content` }, { e: `Print ${have.v}, with the mistake`, c: `v${have.v}, the old content` }, { e: "Nothing: the shop has to throw its copy away first", c: "An error, because the copies differ" }], a: 1, why: { e: "The shop looks for the title on its shelf, and there it is. Nobody told the shop that the sheet has changed.", c: "The cache key is the name, and the name hasn't changed. Until max-age runs out, the edge doesn't ask the origin." } }) : null;
      s.last[i] = { v: have.v, ms: EDGE, old, src: "edge" }; if (old) s.stale++; s.msg = { a: "e" + i, b: "u" + i, v: have.v, old, k: ++s.sent }; s.out.push(["v" + have.v, EDGE]);
      return add(l0.concat(at("if name in", "content, expires_at =", "if now <", "return content, 10  ")), s,
        old ? `${TOWN[i]} hands out print ${have.v}, with the mistake. Quick, but wrong: the title on the shelf is the one the customer asked for.` : `The sheet is on the shelf, so it takes one minute. Nobody has to ride to the factory.`,
        old ? `A hit, but <b>stale</b>: v${have.v}. The key ${code(name)} is in the cache and not expired, so the edge has no reason to ask.` : `A <b>hit</b>: ${EDGE} ms. The request never leaves ${CITY[i]}, and the origin has nothing to do.`, q);
    }
    const other = s.shelf.some((x, k) => k !== i && x[name] && s.t < x[name].exp);
    const q = renamed ? once("new", { q: { e: `The catalogue now says ${T}. ${TOWN[i]} still has the old sheet on the shelf. What does the next customer get?`, c: `The page now names ${name}. ${CITY[i]} still has the old file. What does the next visitor get?` }, opts: [{ e: "The old sheet: it's on the shelf", c: "The old file: it hasn't expired" }, { e: "The corrected sheet, from the factory", c: "The new file, from the origin" }, { e: "Both sheets", c: "Both files" }], a: 1, why: { e: "The customer asks for a title the shop has never seen, so the shop has to get it. The old copy can stay: nobody asks for it.", c: "A new name is a new cache key, so it's a miss everywhere. The old file is still cached, but no page names it any more." } })
      : !have && other && s.visits > 2 && !Object.keys(s.shelf[i]).length ? once("own", { q: { e: `Another shop already has sheet ${T}. Now the first customer in ${TOWN[i]} asks for it. How long do they wait?`, c: `Another edge has ${name}. Now the first visitor in ${CITY[i]} needs it. How long does it take?` }, opts: [{ e: "One minute", c: `${EDGE} ms` }, { e: hrs(i), c: `${EDGE + TRIP[i]} ms` }, { e: "It isn't sold there", c: "They get an error" }], a: 1, why: { e: `Every shop has its own shelf. The first customer in each town waits for the ride, and the next ones don't.`, c: `Every edge has its own cache. The first request at each edge is a miss and pays for the trip to the origin.` } }) : null;
    s.msg = { a: "u" + i, b: "e" + i, v: "?", k: ++s.sent };
    add(l0.concat(have ? at("if name in", "content, expires_at =", "if now <") : at("if name in")), s, have ? `${TOWN[i]} has ${T}, but the copy is too old. The shop doesn't trust it and sends a rider to the factory.` : `The catalogue says ${T}, but the shelf in ${TOWN[i]} doesn't have it. The shop sends a rider to the factory.`,
      have ? `${code(name)} is past its max-age, so it's a miss. The edge asks the origin again.` : `${code(name)} isn't in this edge's cache: a <b>miss</b>. The edge has to ask the origin, far away.`, q);
    s.shelf[i][name] = { v: newest, exp: s.t + inp.keep }; s.trips++; s.last[i] = { v: newest, ms: EDGE + TRIP[i], old: false, src: "origin" }; s.msg = { a: "o", b: "e" + i, v: newest, k: ++s.sent }; s.out.push(["v" + newest, EDGE + TRIP[i]]);
    add(at("content = self.origin", "now + self.max_age", "10 + self.trip"), s, `After ${hrs(i)} the customer has print ${newest}. The shop keeps a copy for ${inp.keep} days, so the next customer won't have to wait.`,
      `${EDGE + TRIP[i]} ms, most of it on the way. The edge keeps v${newest} for ${inp.keep} hours: a pull CDN fills itself, one first visitor at a time.`);
  }
  function deploy(s, how, inp, add) {
    s.v++; s.at = null; s.msg = null; s.stale = 0; s.last = s.last.map(() => null); s.how = how; s.purged = false; s.waited = false;
    const before = s.page; if (how === "new") { s.page = fileFor(s.v); s.titles.push(s.page); } s.files[s.page] = s.v;
    const holds = [0, 1, 2].filter(i => s.shelf[i][before] && s.t < s.shelf[i][before].exp);
    add(at("origin[name] = content", 'origin["index.html"] = name'), s,
      how === "new" ? `The factory finds a mistake. It prints the corrected sheet under a new title, ${sheet(s)}, and the catalogue now tells customers to ask for that one.` : `The factory finds a mistake and prints the sheet again, under the same title. ${holds.length ? `But ${and(holds.map(i => TOWN[i]))} still ${holds.length > 1 ? "have" : "has"} the old print on the shelf.` : "No shop has an old print, so this time nothing goes wrong."}`,
      how === "new" ? `The new style sheet gets a new name, ${code(s.page)}, and ${code("index.html")} points to it. ${code("index.html")} itself is never kept by the edges here.` : `The origin's ${code(s.page)} is overwritten in place with v${s.v}. ${holds.length ? `The ${holds.length > 1 ? "copies" : "copy"} in ${and(holds.map(i => CITY[i]))} ${holds.length > 1 ? "don't" : "doesn't"} change.` : "No edge holds an old copy at the moment."}`);
  }
  function other(s, key, inp, add) {
    s.at = null; s.msg = null;
    if (key === "purge") {
      const L = [0, 1, 2].filter(i => s.shelf[i][s.page]); L.forEach(i => delete s.shelf[i][s.page]); s.purged = true;
      return add(at("self.cache.pop"), s, L.length ? `The factory rings every shop: throw away ${sheet(s)}! ${and(L.map(i => TOWN[i]))} ${L.length > 1 ? "do" : "does"}. The next customer in every town waits for a rider again.` : `The factory rings every shop, but nobody has ${sheet(s)} on the shelf. Nothing to throw away.`,
        L.length ? `${code("purge")} removes ${code(s.page)} from every edge. The next request in each city is a miss, and all of them go to the origin.` : `${code("purge")} runs on every edge, but none of them has ${code(s.page)}.`);
    }
    s.t += 4; s.waited = true; const gone = [0, 1, 2].filter(i => s.shelf[i][s.page] && s.shelf[i][s.page].exp <= s.t);
    add(null, s, `Four days go by. ${gone.length ? `The ${gone.length > 1 ? "copies" : "copy"} in ${and(gone.map(i => TOWN[i]))} ${gone.length > 1 ? "are" : "is"} too old now, so the next customer there means a new ride to the factory.` : "No copy that people ask for is too old yet."}`, `4 hours later: ${code(`now = ${s.t}`)}. ${gone.length ? `Expired in ${and(gone.map(i => CITY[i]))}. The next request there goes to the origin.` : "Nothing that the page names has expired."}`);
  }
  const go = (s, k, inp, add) => k[0] === "v" ? visit(s, +k[1], inp, add) : k === "same" || k === "new" ? deploy(s, k, inp, add) : other(s, k, inp, add);
  const allNew = s => s.v > 1 && s.last.every(x => x && x.v === s.v) && !s.stale;

  PLAY({
    id: "hld.cdn",
    name: { e: "Who still gets the sheet with the mistake?", c: "Edges, cache keys and new versions" },
    story: { e: "A toy factory makes building sheets for a robot. Shops in three towns keep copies, so that customers don't wait for a rider. Then the factory finds a mistake in the sheet.", c: "Edge servers in three cities keep copies of <code>style.css</code>, so that visitors don't wait for the <b>origin</b>. Then you release a new version." },
    start: { fix: "same", keep: 12 },
    inputs: [
      { k: "fix", n: { e: "First correction", c: "First deploy" }, t: "pick", opts: [["same", { e: "Same title", c: "Same file name" }], ["new", { e: "New title", c: "New file name" }]] },
      { k: "keep", n: { e: "Shops keep a copy", c: "max_age" }, t: "range", min: 4, max: 24, step: 4, fmt: (v, c) => v + (c ? " h" : " days") },
    ],
    tries: [{ n: { e: "Correct it with a new title", c: "Deploy under a new name" }, inp: { fix: "new", keep: 12 } }, { n: { e: "Keep copies for 4 days only", c: "max_age = 4" }, inp: { fix: "same", keep: 4 } }],
    random: r => ({ fix: r() < .5 ? "same" : "new", keep: 4 * (1 + Math.floor(r() * 6)) }),
    hint: { e: "Press a town: a customer walks into its shop. The buttons correct the sheet, ring the shops, or let days go by.", c: "Press a city to send a visitor there. The buttons deploy a version, purge the edges, or let time pass." },
    code: SRC,
    run(inp, add) {
      const s = { t: 0, v: 1, page: "style.css", titles: ["style.css"], files: { "style.css": 1 }, shelf: [{}, {}, {}], last: [null, null, null], at: null, msg: null, sent: 0, visits: 0, trips: 0, stale: 0, how: "", purged: false, waited: false, out: [], asked: {} };
      add([4, 5, 6], s, `All shelves are empty. The catalogue tells customers which sheet to ask for, and it's always up to date.`, `Three edges with empty caches. The page ${code("index.html")} says which style file to load, and it's always fetched fresh.`);
      for (const k of OPEN(inp.fix)) go(s, k, inp, add);
      s.at = null; s.msg = null;
      const o = s.last[0].old;
      add(null, s, o ? `Ashby hands out print 1 while Milford has print 2. Your turn: correct the sheet again, so that every town gets it right.` : `Every town gives out the corrected sheet at once. Your turn: correct it again, this time under the same title, and see who gets the old one.`,
        o ? `London serves v1 while Tokyo serves v2. Your turn: get the next version to all three cities.` : `Every edge serves v2 at once. Your turn: deploy again under the same name and see who gets the old file.`);
      return s.out;
    },
    acts: () => [{ k: "same", n: { e: "Fix, same title", c: "Same name" }, ic: "write" }, { k: "new", n: { e: "Fix, new title", c: "New name" }, ic: "plus" }, { k: "purge", n: { e: "Ring the shops", c: "Purge" }, ic: "phone" }, { k: "wait", n: { e: "4 days later", c: "4 hours later" }, ic: "clock" }],
    act(s, key, add, inp) { go(s, key, inp, add); },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const Y = [34, 100, 166], E = C ? CITY : TOWN, cur = s.page, nodes = [{ k: "o", x: 50, y: 100, box: true, bw: 88, v: C ? "Origin" : "Factory", sub: C ? "has v" + s.files[cur] : "has print " + s.files[cur], cls: s.msg && s.msg.a === "o" ? "on" : "" }], edges = [];
      E.forEach((n, i) => {
        const h = s.shelf[i][cur], late = h && h.exp <= s.t, old = h && h.v !== s.files[cur], extra = !h && Object.keys(s.shelf[i]).length;
        nodes.push({ k: "e" + i, x: 200, y: Y[i], box: true, bw: 96, v: n, tap: "v" + i, lbl: C ? `Send a visitor to ${n}` : `Send a customer to the shop in ${n}`, cls: old && !late ? "bad" : i === s.at ? "on" : h && !late ? "seen" : "",
          sub: h ? `${C ? "v" : "print "}${h.v}, ${late ? (C ? "expired" : "too old") : C ? `${h.exp - s.t} h left` : many(h.exp - s.t, "day") + " left"}` : extra ? (C ? "only the old name" : "only the old title") : C ? "empty cache" : "empty shelf" });
        const l = s.last[i]; nodes.push({ k: "u" + i, x: 322, y: Y[i], r: 17, v: l ? (C ? "v" : "") + l.v : "?", sub: l ? (l.old ? (C ? "stale" : "old print") : C ? "current" : "right") : "", cls: l ? l.old ? "bad" : l.v === s.v ? "ok" : "" : i === s.at ? "wait" : "" });
        edges.push({ a: "o", b: "e" + i, cls: s.msg && s.msg.a === "o" && s.msg.b === "e" + i ? "on" : "" }, { a: "e" + i, b: "u" + i, cls: i === s.at ? "on" : "" });
      });
      return [
        { t: "graph", h: 206, mw: 520, cap: C ? "Press a city: a visitor loads the page there" : "Press a town: a customer asks for the sheet", alt: C ? "The origin, three edges and their last visitors" : "The factory, three shops and their last customers", nodes, edges, msgs: s.msg && s.msg.a !== "u" + s.at ? [{ k: s.msg.k, a: s.msg.a, b: s.msg.b, v: (C ? "v" : "print ") + s.msg.v, cls: s.msg.old ? "bad" : "" }] : [] },
        { t: "bars", cap: C ? "How long the last visitor waited" : "How long the last customer waited", max: EDGE + TRIP[2], items: E.map((n, i) => { const l = s.last[i], far = l && l.src === "origin"; return { k: i, n, v: l ? l.ms : 0, show: !l ? "-" : C ? l.ms + " ms" : far ? hrs(i) : "1 minute", cls: i === s.at && l ? "on" : "" }; }) },
        { t: "vars", items: C ? [["index.html", cur], ["newest", "v" + s.v], ["now", s.t + " h"], ["origin requests", s.trips]] : [["Catalogue says", sheet(s)], ["Newest", "print " + s.v], ["Day", s.t + 1], ["Rides", s.trips]] },
      ];
    },
    goals: [
      { n: { e: "Correct the sheet so that all three towns give out the new one, without ringing or waiting", c: "Get a new version to all three cities without a purge and without waiting" }, ok: x => allNew(x.s) && x.s.how === "new" && !x.s.purged && !x.s.waited && x.acts.length > 0, by: { acts: ["new", "v0", "v1", "v2"] } },
      { n: { e: "Do it again with the same title, and let nobody get the old print", c: "Do it under the same file name, with no stale answer" }, ok: x => allNew(x.s) && x.s.how === "same" && !x.s.waited && x.acts.includes("purge"), by: { acts: ["same", "purge", "v0", "v1", "v2"] } },
      { n: { e: "Same title and no phone call: get the right print to all towns anyway", c: "Same name, no purge: get the new version everywhere anyway" }, ok: x => allNew(x.s) && x.s.how === "same" && !x.s.purged && x.s.waited, by: { acts: ["same", "wait", "wait", "wait", "v0", "v1", "v2"] } },
    ],
    think: ["When you copy something to many places, ask first: <b>how will a correction reach every copy?</b>", "Don't change a thing that others have copied. Make a new one with a new name, and change the one place that says which name to use.", "Only share copies of things that are the same for everybody. A page with somebody's own data must never be handed to the next visitor.", "Look at the first visitor, not only the average: after a release, every place has to fetch the new file once."],
    life: ["Big websites send pictures and videos from a server near you.", "Page files with odd letters in their names, like app.3f9a1c.js: a new version gets a new name.", "A printed timetable at a bus stop stays wrong until somebody comes and changes it."],
    map: [["The factory", "The origin server"], ["A shop in a town", "An edge server in a city"], ["The title of a sheet", "The file name: the cache key"], ["How long a shop keeps a copy", "<code>max_age</code>, set with Cache-Control"], ["The catalogue, always up to date", "<code>index.html</code>, checked on every visit"], ["Ringing every shop", "A <code>purge</code>"], ["A corrected sheet with a new title", "A versioned file name"]],
    limit: "This is a model. The milliseconds are made up to show the pattern, and the short trip to check index.html on every visit isn't counted. Real edges can also be filled in advance (a push CDN), and your own browser keeps copies too, which a purge can't reach.",
    out: R => R.steps[R.steps.length - 1].s.out,
    py({ fix, keep }, acts) {
      // the names each deploy uses, worked out like in the picture
      let page = "style.css", v = 1; const ops = OPEN(fix).concat(acts).map(k => { if (k === "same" || k === "new") { v++; if (k === "new") page = fileFor(v); return ["deploy", page, "v" + v]; } return k[0] === "v" ? ["visit", +k[1], 0] : [k, page, 0]; });
      return `origin, now, RESULT = {"index.html": "style.css", "style.css": "v1"}, 0, []
edges = [Edge(origin, trip, ${keep}) for trip in ${JSON.stringify(TRIP)}]
for op, a, b in ${JSON.stringify(ops)}:
    if op == "visit": RESULT.append(visit(edges[a], now))
    elif op == "deploy": deploy(origin, a, b)
    elif op == "purge": [e.purge(a) for e in edges]
    else: now += 4`;
    },
  });
})();
}
// ==== hld.sqlnosql ====
// SQL vs NoSQL: five jobs, four ways to keep things. Choose a place for every job and see which jobs fit, wait, or go wrong.
(() => {
  const JOBS = ["bag", "pay", "buy", "log", "know"], ST = ["sql", "kv", "wide", "graph"];
  const KIDS = ["Ana", "Ben", "Dev", "Fay"], CABIN = { Ana: "Blue", Ben: "Red", Dev: "Red", Fay: "Blue" }, ITEM = { Ana: "juice", Ben: "ball", Dev: "cap", Fay: "comic" }, KNOWS = [["Ana", "Ben"], ["Ben", "Dev"], ["Dev", "Fay"]], BAGS = [[41, "Fay"], [42, "Ana"], [43, "Ben"], [44, "Dev"]];
  const NOTES = [["lake", "9:00", "19.0"], ["hall", "9:00", "22.1"], ["lake", "9:10", "19.2"], ["lake", "9:20", "19.3"]];
  const LOAD = { bag: 3, pay: 1, buy: 1, log: 40, know: 1 }, DESK = 100;              // for one camp, an hour
  const CAREFUL = { sql: true, graph: true };                                          // one desk, both changes or none
  const JOB = { bag: ["Hand back bag 42", "Get a bag by id"], pay: ["Ana pays Ben 5", "Move 5 coins"], buy: ["What did Blue cabin buy?", "Purchases by cabin"], log: ["Newest lake readings", "Newest 2 of a sensor"], know: ["Can Ana reach Fay?", "Friends of friends"] };
  const ROW = { bag: ["Bag 42", "Bag by id"], pay: ["Pay back", "Move 5"], buy: ["Shopping", "By cabin"], log: ["Readings", "Sensor"], know: ["Friends", "Friends"] };
  const NAME = { sql: ["Cabinet", "SQL"], kv: ["Lockers", "Key-val"], wide: ["Diaries", "Wide"], graph: ["Map", "Graph"] }, FULL = { sql: ["the filing cabinet", "SQL tables"], kv: ["the lockers", "a key-value store"], wide: ["the diaries", "a wide-column store"], graph: ["the map", "a graph database"] };
  const WORD = { fits: ["fits", "ok"], slow: ["slow", "slow"], wrong: ["wrong", "wrong"] };
  const RULES = [["sql", "Cabinet: lists that fit together. One careful clerk", "SQL: tables, joins, transactions. One machine"], ["kv", "Lockers: open them by number. Many desks", "Key-value: get by key. Many machines"], ["wide", "Diaries: one per thing, newest line on top. Many desks", "Wide-column: sorted rows per key. Many machines"], ["graph", "Map: pins and strings to follow. One careful clerk", "Graph: nodes, edges, transactions. One machine"]];

  // the queries of the app, for the chosen places
  const Q = {
    bag: { sql: ["SELECT * FROM bags WHERE id = 42;"], kv: ["GET bag:42"], wide: ["SELECT * FROM bags_by_id WHERE id = 42;"], graph: ["MATCH (b:Bag {id: 42}) RETURN b;"] },
    pay: {
      sql: ["BEGIN;", "UPDATE wallets SET coins = coins - 5 WHERE kid = 'Ana';", "UPDATE wallets SET coins = coins + 5 WHERE kid = 'Ben';", "COMMIT;"],
      kv: ["DECRBY coins:Ana 5", "INCRBY coins:Ben 5"],
      wide: ["UPDATE wallets SET coins = coins - 5 WHERE kid = 'Ana';", "UPDATE wallets SET coins = coins + 5 WHERE kid = 'Ben';"],
      graph: ["MATCH (a:Kid {name: 'Ana'}), (b:Kid {name: 'Ben'})", "SET a.coins = a.coins - 5, b.coins = b.coins + 5;"],
    },
    buy: {
      sql: ["SELECT p.item FROM purchases p", "JOIN kids k ON k.name = p.kid WHERE k.cabin = 'Blue';"],
      kv: ["SCAN 0 MATCH kid:*        -- every key, page by page", "GET kid:Ana               -- then each kid, one by one", "-- your own code keeps the ones from cabin Blue"],
      wide: ["SELECT item FROM purchases_by_kid", "WHERE cabin = 'Blue' ALLOW FILTERING;  -- reads it all"],
      graph: ["MATCH (:Cabin {name: 'Blue'})<-[:IN]-(:Kid)-[:BOUGHT]->(p)", "RETURN p.item;"],
    },
    log: {
      sql: ["INSERT INTO readings VALUES ('lake', '9:20', 19.3);", "SELECT temp FROM readings WHERE sensor = 'lake'", "ORDER BY at DESC LIMIT 2;"],
      kv: ["SET reading:c81f 'lake 9:20 19.3'", "SCAN 0 MATCH reading:*    -- no order: look at all"],
      wide: ["INSERT INTO readings_by_sensor (sensor, at, temp)", "VALUES ('lake', '9:20', 19.3);   -- kept newest first", "SELECT temp FROM readings_by_sensor", "WHERE sensor = 'lake' LIMIT 2;"],
      graph: ["CREATE (:Reading {sensor: 'lake', at: '9:20', temp: 19.3});", "MATCH (r:Reading {sensor: 'lake'}) RETURN r.temp", "ORDER BY r.at DESC LIMIT 2;"],
    },
    know: {
      sql: ["WITH RECURSIVE chain(kid) AS (SELECT 'Ana' UNION", "  SELECT f.b FROM chain c JOIN friends f ON f.a = c.kid)", "SELECT * FROM chain WHERE kid = 'Fay';"],
      kv: ["SMEMBERS friends:Ana", "SMEMBERS friends:Ben      -- and so on, a trip per kid"],
      wide: ["SELECT friend FROM friends_by_kid WHERE kid = 'Ana';", "SELECT friend FROM friends_by_kid WHERE kid = 'Ben';", "-- and so on, a trip per kid"],
      graph: ["MATCH p = shortestPath((:Kid {name: 'Ana'})", "  -[:KNOWS*]-(:Kid {name: 'Fay'})) RETURN p;"],
    },
  };
  const build = inp => { const L = [], at = {}; JOBS.forEach((j, n) => { L.push(`-- ${n + 1}. ${JOB[j][1]}: ${FULL[inp[j]][1]}`); at[j] = Q[j][inp[j]].map(q => L.push(q)); }); return { text: L.join("\n"), at }; };

  const UNIT = { sql: ["line", "row"], kv: ["locker", "key"], wide: ["diary", "partition"], graph: ["pin", "node"] };
  const count = (st, n, c) => `${n} ${n > 1 ? UNIT[st][c].replace(/y$/, UNIT[st][c] === "diary" ? "ie" : "y") + "s" : UNIT[st][c]} ${c ? "read" : "looked at"}`;
  // which things get opened, worked out on the little example
  const opened = {
    bag: () => BAGS.filter(b => b[0] === 42).map(b => b[0]),
    pay: () => ["Ana", "Ben"],
    buy: st => st === "kv" || st === "wide" ? KIDS : KIDS.filter(k => CABIN[k] === "Blue"),
    log(st) { const L = NOTES.map((x, i) => [x, i]).filter(([x]) => x[0] === "lake").slice(-2).map(x => x[1]); return st === "kv" ? NOTES.map((_, i) => i) : L; },
    know() { const seen = ["Ana"], out = []; for (const k of seen) { if (k === "Fay") break; out.push(k); for (const [a, b] of KNOWS) for (const [x, y] of [[a, b], [b, a]]) if (x === k && !seen.includes(y)) seen.push(y); } return out; },
  };
  const loadOf = (inp, st) => JOBS.filter(j => inp[j] === st).reduce((a, j) => a + LOAD[j] * inp.camps, 0);
  function judge(inp, j) {
    const st = inp[j], big = inp.camps > 1;
    if (j === "pay" && !CAREFUL[st]) return ["wrong", "half"];
    if (CAREFUL[st] && loadOf(inp, st) > DESK) return ["slow", "queue"];
    if (big && (j === "buy" || j === "log") && opened[j](st).length === 4) return ["slow", "all"];
    if (big && j === "know" && st !== "graph") return ["slow", "hops"];
    return ["fits", ""];
  }
  const WHY = { half: ["5 coins are gone", "half a payment"], queue: ["long queue", "overloaded"], all: ["opens them all", "scans everything"], hops: ["one by one", "one lookup per hop"], "": ["fits", "ok"] };
  // what happens for each job in each place
  const TELL = {
    bag: {
      sql: ["The clerk finds 42 in the list of bags. One line, and Ana has her bag.", "The primary key index leads straight to the row. SQL is good at simple lookups too."],
      kv: ["You know the number, so you open locker 42 and that's it. This is what lockers are for.", "One key, one value. As long as you know the key, nothing is simpler or easier to spread over machines."],
      wide: ["Every bag has its own thin book. A bit odd, but you find it by its number at once.", "The id is the partition key, so one lookup is enough. It works like a key-value store here."],
      graph: ["You find the pin of bag 42 by its number. You don't need the strings for that.", "An index finds the node. It works, but no edge is followed, so a graph gives you nothing extra."],
    },
    buy: {
      sql: ["The clerk lays two lists side by side: who sleeps where, and who bought what. Nobody had to plan for this question.", "A <b>join</b> on the fly. You never had to plan for this question: that's why SQL is the usual first choice."],
      kv: ["Nothing on the outside says who sleeps in Blue cabin, so you open every locker.", "The keys know nothing about cabins, so your code reads every kid. There is no join."],
      wide: ["The diaries are sorted by kid, not by cabin, so you have to open every one.", "The table is made for \"purchases of one kid\", so a question about a cabin reads all of it. A second table sorted by cabin would help, but both must be kept right."],
      graph: ["Start at the pin of Blue cabin and follow its strings to the kids, and on to what they bought.", "From the cabin node, the edges lead to its kids and their purchases. Only the matching nodes are touched."],
    },
    log: {
      sql: ["The note becomes one more line in the long list. The list is kept in order, so the newest two are easy to find.", "One insert, and an index on sensor and time makes the read easy. All writes go through one machine."],
      kv: ["Each note goes into a new locker, but the lockers have no order: to find the newest two, you open them all.", "Writing is easy to spread, but the keys have no order: reading the last two means scanning all readings."],
      wide: ["The lake has its own diary, newest line on top. Other diaries can lie on other desks, so many people can write at once.", "The sensor is the partition key and rows are sorted by time: one short read, and writes spread over many machines."],
      graph: ["Each note becomes a loose pin on the map. No string leads anywhere, so the map is of no use here.", "Every reading becomes a node with no edges worth following. And all writes go through one machine."],
    },
    know: {
      sql: ["The clerk searches the list of friends for Ana, then for Ben, then for Dev. Every step is one more search.", "Each hop joins the friends table once more. Two hops are fine, long chains get heavy."],
      kv: ["Ana's locker names Ben, so you go to Ben's locker, then to Dev's. One walk for each kid on the way.", "One request per kid, one after another, because each answer tells you the next key."],
      wide: ["Ana's diary names Ben, so you fetch Ben's diary, then Dev's. One walk for each kid on the way.", "One query per kid, one after another, because each answer tells you the next partition."],
      graph: ["Put a finger on Ana and follow the strings to Fay. That's what a map is for.", "The database walks along the edges itself, in one query. That's what a graph database is for."],
    },
  };
  const first = t => t.match(/^.*?[.?!](?= [A-Z]|$)/)[0];    // keep it to two sentences when a "but" follows
  const all = (inp, st) => inp ? JOBS.reduce((o, j) => (o[j] = st, o), { camps: inp }) : null;

  PLAY({
    id: "hld.sqlnosql",
    name: { e: "Cabinet, lockers, diaries or a map?", c: "SQL or NoSQL? Ask the queries" },
    story: { e: "A summer camp has five jobs to do every day. Somebody said \"lockers are the fastest\", so everything is in lockers. Was that a good idea?", c: "An app has five kinds of requests. Somebody chose a key-value store for all of them, \"because it scales\". Choose a database for each request and see what it costs." },
    start: all(10, "kv"), keep: true,
    inputs: [{ k: "camps", n: { e: "How big", c: "Traffic" }, t: "pick", num: true, opts: [[1, { e: "One camp", c: "4,600 a second" }], [10, { e: "Ten camps", c: "46,000 a second" }]] }],
    tries: [{ n: { e: "One camp, only lockers", c: "Small app, key-value" }, inp: all(1, "kv") }, { n: { e: "Ten camps, only the map", c: "Big app, graph" }, inp: all(10, "graph") }],
    random(r) { const o = { camps: r() < .5 ? 1 : 10 }; JOBS.forEach(j => o[j] = ST[Math.floor(r() * 4)]); return o; },
    hint: { e: "Press a box in the grid to keep that job somewhere else. Do it while the job is on screen, and you see at once what changes.", c: "Press a box in the grid to move that request to another database. Its queries change too, and you see at once what that costs." },
    code: inp => build(inp).text, lang: "text", pane: "The app's queries",
    run(inp, add) {
      const s = { j: null, done: {}, coins: { Ana: 15, Ben: 10 }, cut: false, end: false }, code = build(inp).at, V = {}; let asked = false;
      const big = inp.camps > 1, kinds = ST.filter(st => JOBS.some(j => inp[j] === st)).length, told = new Set();
      add(null, s, "Each job has a place where its things are kept. Go through the day job by job, or press a box to move a job first.", "Each request has one database. Step through the five requests, or press a box to move one first.");
      for (const j of JOBS) {
        const st = inp[j], n = opened[j](st), [v, why] = V[j] = judge(inp, j), L = loadOf(inp, st); s.j = j;
        let q = null, line = code[j];
        if (why === "queue" && !asked) { asked = true; q = { q: { e: `The desk at ${FULL[st][0]} can do ${DESK} jobs an hour. In all, ${L} arrive. What does that mean for this one?`, c: `One machine handles 10,000 requests a second here. ${(L * 100).toLocaleString("en-US")} arrive, for all its jobs together. What about this one?` }, opts: [{ e: "Small jobs are still quick", c: "Simple queries stay fast" }, { e: "It waits in the queue with all the others", c: "It waits like all the others" }, { e: "It gets lost", c: "It is thrown away" }], a: 1, why: { e: "One desk has one queue. The many notes from the thermometers hold up everybody.", c: "They share one machine. The flood of sensor writes slows down every other query on it." } }; }
        if (j === "pay") {
          s.coins.Ana -= 5; s.cut = true;
          add(st === "graph" ? line : st === "sql" ? line.slice(0, 2) : line.slice(0, 1), s, "Two numbers have to change. Ana's is done, and just now the lights go out.", "Two values have to change. The first one is written, and then the machine crashes.", q);
          const ok = CAREFUL[st]; if (ok) s.coins.Ana += 5; s.done.pay = v;
          add(st === "graph" ? line : st === "sql" ? line.slice(0, 1).concat(line.slice(3)) : line.slice(1), s,
            ok ? `The clerk never keeps half a change, so Ana's old number counts again. ${why === "queue" ? "But there's a long queue at this desk." : "No coin is lost, and they can simply pay again."}` : `Ana paid, but Ben got nothing: 5 coins are gone. The two ${st === "kv" ? "lockers" : "diaries"} know nothing about each other.`,
            ok ? `The ${st === "sql" ? "<b>transaction</b> never reached <code>COMMIT</code>, so it's rolled back" : "statement is one <b>transaction</b>, so it's rolled back"}: both changes or none.${why === "queue" ? " But this machine is overloaded." : ""}` : "These were two separate writes, so the first one stays and the second never happens. Money needs a <b>transaction</b>.",
            { q: { e: "Ana had 15 coins and Ben 10. When the lights are back on, how many do they have together?", c: "Ana had 15 and Ben 10. The machine starts again. What do the two wallets add up to?" }, opts: ["30", "25", "20"], a: ok ? 1 : 2, why: ok ? { e: "Both changes belong together at this desk. If one is missing, neither counts.", c: "A transaction is all or nothing. Half of it is undone." } : { e: "Nobody here watches over both changes. The first one stays, although the second is missing.", c: "Each write stands alone. Nothing undoes the first when the second is missing." } });
          s.cut = false; s.coins = ok ? { Ana: 10, Ben: 15 } : s.coins; continue;
        }
        if (!q && n.length === 4 && j === "buy") q = { q: { e: `You have 4 ${st === "kv" ? "lockers" : "diaries"}, one for each kid. How many do you open to find out what Blue cabin bought?`, c: `The data is stored per kid, and there are 4. How many do you read to find what cabin Blue bought?` }, opts: [{ e: "1, the one for Blue", c: "1: the key cabin:Blue" }, { e: "2, for the kids in Blue", c: "2: only the kids in Blue" }, { e: "All 4", c: "All 4" }], a: 2, why: { e: "You only see who sleeps where after you've opened it. Things are easy to find in one way only: the way they were sorted.", c: "The cabin isn't part of the key. These stores are fast for the queries you planned, and slow for the others." } };
        if (!q && j === "log" && st === "kv") q = { q: { e: "All notes are in lockers with random numbers. How do you find the lake's newest two?", c: "Every reading has a random key. How do you find the newest two of the lake?" }, opts: [{ e: "Look into all of them", c: "Scan all readings" }, { e: "Open the last two lockers", c: "Get the last two keys" }], a: 0, why: { e: "The number on a locker doesn't tell you which place or what time is inside.", c: "Random keys have no order, so there is no \"last\". A store sorted by time would know." } };
        const [e, c] = TELL[j][st]; s.done[j] = v;
        const tail = why === "queue" ? told.has(st) ? [" But it waits in the same long queue.", " But it runs on the same overloaded machine."] : [` But ${L} jobs an hour are too many for this desk.`, ` But this machine gets ${(L * 100).toLocaleString("en-US")} requests a second: too many.`] : why === "all" ? [" With ten camps, that's far too slow.", " With this much data, that's too slow."] : why === "hops" ? [" With ten camps the chains get long, and so does the walk.", " With this many people the chains get long, and that's slow."] : n.length === 4 ? [" For one small camp, that's still all right.", " With so little data, that's still fine."] : ["", ""];
        if (why === "queue") told.add(st);
        add(line, s, tail[0] ? first(e) + tail[0] : e, tail[1] ? first(c) + tail[1] : c, q);
      }
      s.j = null; s.end = true;
      const good = JOBS.filter(j => V[j][0] === "fits").length;
      add(null, s, good < 5 ? `${good || "None"} of the 5 jobs ${good === 1 ? "fits" : "fit"}. Your turn: press another box in a row that is slow or wrong.` : `All five jobs fit, with ${kinds} ${kinds === 1 ? "kind" : "kinds"} of storage. ${big ? kinds > 3 ? "Every kind is one more thing to look after. Can you do it with fewer?" : "The size and the questions decided, not what's in fashion." : kinds === 1 ? inp.bag === "sql" ? "One kind is plenty for a small camp. Now try ten camps." : "It works, but only the friends need a map. Most people would start with the cabinet." : "For one camp, could a single kind do it all?"}`,
        good < 5 ? `${good || "None"} of the 5 requests ${good === 1 ? "is" : "are"} fine. Your turn: press another box in a row that is slow or wrong.` : `All five are fine, with ${kinds} ${kinds === 1 ? "database" : "databases"}. ${big ? kinds > 3 ? "Every extra one must be run and kept in step. Can you do it with fewer?" : "Queries, consistency and scale decided, not fashion." : kinds === 1 ? inp.bag === "sql" ? "One database is plenty for a small app. Now try the big one." : "It works, but only the friends need a graph. SQL is the usual first choice." : "For a small app, could a single database do it all?"}`);
      return JOBS.map(j => [V[j][0], opened[j](inp[j]).length]);
    },
    draw(s, { inp, code: C }) {
      const c = C ? 1 : 0, j = s.j, st = j && inp[j], hit = j ? s.cut && !s.done[j] ? ["Ana"] : opened[j](st) : [], on = k => hit.includes(k) ? (s.done[j] && ["half", "all", "hops"].includes(judge(inp, j)[1]) ? "bad" : "on") : "";
      const grid = { t: "grid", cap: C ? "Press a box to move a request" : "Where is it kept? Press a box to move a job", cols: ST.map(x => NAME[x][c]), rows: JOBS.map(x => ROW[x][c]), cells: JOBS.map(x => ST.map(y => { const me = inp[x] === y, v = s.done[x]; return { v: me ? v ? WORD[v][c] : "here" : "", tap: x + ":" + y, lbl: `${JOB[x][c]}: ${me ? "kept in" : "move to"} ${FULL[y][c]}${me && v ? ", " + WORD[v][c] : ""}`, cls: !me ? "" : v ? v === "fits" ? "ok" : v === "slow" ? "wait" : "bad" : x === j ? "on" : "seen" }; })) };
      const cap = j && `${JOB[j][c]}${j === "pay" ? "" : `${/\?$/.test(JOB[j][c]) ? "" : ":"} ${count(st, j === "log" && st === "wide" ? 1 : hit.length + (st === "graph" && (j === "buy" || j === "know")), c)}`}`;
      let b;
      if (s.end) b = { t: "lines", k: "end", prose: true, cap: "How it went", items: JOBS.map(x => { const [v, w] = judge(inp, x); return { k: "r" + x, v: `${JOB[x][c]}${/\?$/.test(JOB[x][c]) ? "" : ":"} ${WHY[w][c]}`, cls: v === "fits" ? "ok" : v === "slow" ? "wait" : "bad" }; }) };
      else if (!j) b = { t: "lines", k: "rules", prose: true, cap: C ? "Four kinds of database" : "Four ways to keep things", items: RULES.map(r => ({ k: r[0], v: r[c + 1] })) };
      else if (st === "sql") b = { t: "table", cap, ...(j === "bag" ? { cols: ["bag", "kid"], rows: BAGS.map(x => ({ k: x[0], cells: x, cls: on(x[0]) })) }
        : j === "pay" ? { cols: ["kid", "coins"], rows: ["Ana", "Ben"].map(k => ({ k, cells: [k, s.coins[k]], cls: on(k) })) }
        : j === "buy" ? { cols: ["kid", "cabin", "kid", "bought"], rows: KIDS.map(k => ({ k, cells: [k, CABIN[k], k, ITEM[k]], cls: on(k) })) }
        : j === "log" ? { cols: ["place", "time", "temp"], rows: NOTES.map((x, i) => ({ k: i, cells: x, cls: on(i) })) }
        : { cols: ["kid", "knows"], rows: KNOWS.map(x => ({ k: x[0], cells: x, cls: on(x[0]) })) }) };
      else if (st === "kv") b = { t: "cells", cap, items: j === "bag" ? BAGS.map(x => ({ k: x[0], v: x[1], sub: "no. " + x[0], cls: on(x[0]) }))
        : j === "log" ? NOTES.map((x, i) => ({ k: i, v: `${x[0]} ${x[2]}`, sub: "no. " + ["3b0e", "91d4", "07aa", "c81f"][i], cls: on(i) }))
        : (j === "pay" ? ["Ana", "Ben"] : KIDS).map(k => ({ k, v: j === "pay" ? s.coins[k] : j === "buy" ? CABIN[k] : KNOWS.filter(x => x.includes(k)).map(x => x[0] === k ? x[1] : x[0]).join(", "), sub: j === "buy" ? `${k}: ${ITEM[k]}` : k, cls: on(k) })) };
      else if (st === "wide") {
        const col = (k, items) => ({ n: k, items: items.map((v, i) => ({ k: k + "-" + i, v, cls: on(k) })) });
        b = { t: "buckets", cap, cols: j === "bag" ? BAGS.map(x => ({ n: "Bag " + x[0], items: [{ k: x[0], v: x[1], cls: on(x[0]) }] })) : j === "log" ? ["lake", "hall"].map(p => ({ n: p, items: NOTES.map((x, i) => ({ k: i, v: `${x[1]}  ${x[2]}`, cls: on(i), p: x[0] })).filter(x => x.p === p).reverse() }))
          : (j === "pay" ? ["Ana", "Ben"] : KIDS).map(k => col(k, j === "pay" ? [s.coins[k]] : j === "buy" ? [`${CABIN[k]}, ${ITEM[k]}`] : [KNOWS.filter(x => x.includes(k)).map(x => x[0] === k ? x[1] : x[0]).join(", ")])) };
      } else {
        const X = { Ana: 45, Ben: 135, Dev: 225, Fay: 315 }, way = j === "know";
        const nodes = j === "log" ? NOTES.map((x, i) => ({ k: "n" + i, x: 45 + i * 90, y: 50, box: true, v: x[2], sub: `${x[0]} ${x[1]}`, cls: on(i) })) : KIDS.map(k => ({ k, x: X[k], y: 38, r: 20, v: k, sub: j === "pay" && s.coins[k] !== undefined ? s.coins[k] + " coins" : j === "buy" ? ITEM[k] : "", cls: way ? "on" : on(k) }));
        const edges = j === "log" ? [] : KNOWS.map(([a, z]) => ({ a, b: z, cls: way ? "on" : "" }));
        if (j === "bag") BAGS.forEach(([n, k]) => { nodes.push({ k: "b" + n, x: X[k], y: 112, box: true, v: "Bag " + n, cls: on(n) }); edges.push({ a: k, b: "b" + n }); });
        if (j === "buy") ["Blue", "Red"].forEach((n, i) => { nodes.push({ k: n, x: i ? 180 : 180, y: i ? 108 : 160, box: true, v: n + " cabin", cls: i ? "" : "on" }); KIDS.filter(k => CABIN[k] === n).forEach(k => edges.push({ a: n, b: k, cls: i ? "" : "on" })); });
        b = { t: "graph", cap, h: j === "buy" ? 190 : j === "bag" ? 140 : 90, mw: 460, alt: "Pins and strings", nodes, edges };
      }
      const busy = ["sql", "graph"].filter(x => loadOf(inp, x)).map(x => { const L = loadOf(inp, x); return [C ? `${NAME[x][1]} load` : `${NAME[x][0]} desk`, C ? `${L / 10}k of ${DESK / 10}k/s` : `${L} of ${DESK}`, L > DESK ? "bad" : ""]; });
      return [grid, b, ...(!s.end ? [] : [{ t: "vars", items: [[C ? "kinds" : "Kinds used", ST.filter(x => JOBS.some(y => inp[y] === x)).length], ...busy] }])];
    },
    tap(k, s, inp) { const [j, st] = k.split(":"); inp[j] = st; return { inp }; },
    goals: [
      { n: { e: "One camp: find one kind of storage that fits all five jobs", c: "Small app: serve all five requests from one database" }, ok: x => x.end && x.inp.camps === 1 && x.result.every(r => r[0] === "fits") && new Set(JOBS.map(j => x.inp[j])).size === 1, by: { inp: all(1, "sql") } },
      { n: { e: "Ten camps, bags in the cabinet: move ONE other job so that bags become slow", c: "Big app: overload SQL so that even the lookup by id is slow, with only 2 requests on it" }, ok: x => x.end && x.inp.bag === "sql" && x.result[0][0] === "slow" && JOBS.filter(j => x.inp[j] === "sql").length === 2, by: { inp: { ...all(10, "kv"), bag: "sql", log: "sql" } } },
      { n: { e: "Ten camps: make all five fit, with no more than 3 kinds of storage", c: "Big app: get all five right with at most 3 databases" }, ok: x => x.end && x.inp.camps === 10 && x.result.every(r => r[0] === "fits") && new Set(JOBS.map(j => x.inp[j])).size <= 3, by: { inp: { camps: 10, bag: "sql", pay: "sql", buy: "sql", log: "wide", know: "graph" } } },
    ],
    think: ["Write down the <b>questions</b> first: what will be asked, how often, and how much is written. Then choose where to keep things.", "Ask of every change: what if only half of it happens? If that would be bad, both halves need one careful place.", "Start with tables. Add a second kind of storage only when you can name the job that doesn't fit.", "If you sort things for one question, that question is quick and the others are slow. A second copy sorted differently helps, but then two copies must stay right."],
    life: ["Banks and shops keep orders and payments in tables, because the numbers must always add up.", "Many websites remember who is logged in with a key-value store such as Redis.", "Long lists of measurements, messages or clicks often live in wide-column stores such as Cassandra."],
    map: [["The filing cabinet", "A relational database (PostgreSQL, MySQL)"], ["Laying two lists side by side", "A join"], ["Both changes, or none", "A transaction"], ["The numbered lockers", "A key-value store (Redis, DynamoDB)"], ["One diary per thing, newest on top", "A wide-column store (Cassandra): partition key and sort order"], ["The map with pins and strings", "A graph database (Neo4j)"], ["How much one desk can do", "The writes one machine can take"]],
    limit: "This is a model with made-up loads. Real products mix the families: Redis has sorted lists, DynamoDB offers transactions, and SQL can be split over many machines with more work. Document databases (MongoDB) aren't shown: think of a locker that holds a whole folder, and that you can also search by its labels.",
    pre: `JOBS = ["bag", "pay", "buy", "log", "know"]
LOAD = dict(zip(JOBS, [3, 1, 1, 40, 1]))
OPENED = {"bag": [1, 1, 1, 1], "pay": [2, 2, 2, 2], "buy": [2, 4, 4, 2], "log": [2, 4, 2, 2], "know": [3, 3, 3, 3]}
def day(inp):
    big, out = inp["camps"] > 1, []
    for j in JOBS:
        st = inp[j]
        n = OPENED[j][["sql", "kv", "wide", "graph"].index(st)]
        one = st in ("sql", "graph")    # one machine, with transactions
        load = inp["camps"] * sum(LOAD[k] for k in JOBS if inp[k] == st)
        if j == "pay" and not one: v = "wrong"
        elif one and load > 100: v = "slow"
        elif big and (n == 4 or (j == "know" and st != "graph")): v = "slow"
        else: v = "fits"
        out.append([v, n])
    return out`,
    py: inp => `day(${JSON.stringify(inp)})`,
  });
})();
// ==== hld.api ====
// API design: a retry that must not pay twice (idempotency key), and "load more" on a list that changes (offset or cursor).
(() => {
  const FILM = ["", "Red Kite", "Moon Bus", "Night Train", "Blue Door", "Last Island", "Paper Boat", "Snow Day", "Green Light", "Old Clock"], PRICE = 9, LIMIT = 2;
  const PAY = R`# POST /payments, header Idempotency-Key
payments = []
done = {}          # key -> its answer

def post_payment(amount, key=None):
    if key in done:
        return done[key]
    payment = {"id": len(payments) + 1, "amount": amount}
    payments.append(payment)
    answer = 201, payment
    if key:
        done[key] = answer
    return answer`;
  const LIST = R`films = [6, 5, 4, 3, 2, 1]      # ids, newest first

# GET /films?offset=2&limit=2
def page_offset(offset, limit):
    return films[offset:offset + limit]

# GET /films?after_id=5&limit=2
def page_cursor(after_id, limit):
    rest = [i for i in films
            if after_id is None or i < after_id]
    page = rest[:limit]
    more = len(page) == limit
    next_cursor = page[-1] if more else None
    return page, next_cursor`;
  const code = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], isPay = w => w === "pay" || w === "key";
  const once = (s, k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);

  // one call: you ask for a ticket (again), and the clerk answers, if the line lets them
  function call(s, add, again, lead) {
    const key = s.way === "key" ? "k" + s.n : null, name = key ? `order ${s.n}` : "one ticket", req = key ? `POST, ${key}` : "POST", dup = s.pays.some(p => p.n === s.n);
    const E = lead ? lead.e : "", C = lead ? lead.c : "";
    s.calls++; s.got = null; s.step++;
    if (s.cut === "req") {
      s.lostReq++; s.went.push(null); s.msg = { d: "req", v: { e: name, c: req }, lost: true };
      return add(null, s, `${E}The line goes dead before the clerk hears a word. You only hear silence, so you can't tell if you have a ticket.`, `${C}The request is lost, so ${code("post_payment")} never runs. The client only sees a timeout, the same as when an answer gets lost.`);
    }
    const old = key && s.done[key], q = again && dup ? once(s, "dup", { q: { e: `You call again${key ? ` and say "order ${s.n}"` : ""}. What does the clerk do?`, c: `The same POST arrives again${key ? ` with key ${key}` : ", without a key"}. What happens?` },
      opts: [{ e: "Sells you a second ticket", c: "It makes a second payment" }, { e: "Tells you the seat you already have", c: "It returns the first answer again" }, { e: "Says the ticket is sold out", c: "It answers with an error" }], a: key ? 1 : 0,
      why: key ? { e: `The notebook says order ${s.n} is done, so the clerk only repeats the answer.`, c: `${key} is already in done, so nothing new is created. The retry gets the answer that was lost.` } : { e: "To the clerk it's just a person who wants a ticket. Nothing in the call says \"this is the same one\".", c: "Two equal POSTs may be two real purchases. Without a key, the server can't tell a retry from a new order." } }) : null;
    let id = old;
    if (!old) { id = s.pays.length + 1; s.pays.push({ id, n: s.n }); if (key) s.done[key] = id; }
    s.went.push(id); s.msg = { d: "req", v: { e: name, c: req } }; s.now = id;
    const twice = s.pays.filter(p => p.n === s.n).length;
    add(old ? [6, 7] : key ? [6, 8, 9, 10, 11, 12, 13] : [6, 8, 9, 10, 11, 13], s,
      old ? `${E}The clerk finds order ${s.n} in the notebook: it's done. So nothing is sold, and they just look up the seat.` : twice > 1 ? `${E}The clerk hears someone who wants a ticket, and sells one: seat ${id}. You have now paid ${twice * PRICE} euros for one ticket.` : `${E}The clerk sells seat ${id} and takes ${PRICE} from your card.${key ? ` They write "order ${s.n}: seat ${id}" in the notebook.` : ""}`,
      old ? `${C}${code(key)} is in ${code("done")}, so the function returns the stored answer. No second payment.` : twice > 1 ? `${C}Nothing links this POST to the first one, so ${code("payments")} grows again: ${twice} payments for one purchase.` : `${C}Payment ${id} is created.${key ? ` The answer is stored under ${code(key)}, in case the same request comes again.` : ` There is no key, so ${code("done")} stays empty.`}`, q);
    s.now = null; s.step++;
    if (s.cut === "res") {
      s.lostRes++; s.msg = { d: "res", v: { e: `seat ${id}`, c: `201, id ${id}` }, lost: true };
      return add(null, s, "The clerk says the seat number, but the line is dead. You only hear silence.", "The answer 201 is lost on the way back. The client sees a timeout.",
        once(s, "silent", { q: { e: "You will hear only silence. What does silence tell you?", c: "The client will see only a timeout. What does a timeout tell it?" }, opts: [{ e: "No ticket was sold", c: "The payment failed" }, { e: "The clerk didn't hear you", c: "The request never arrived" }, { e: "Nothing: sold or not, it sounds the same", c: "Nothing: paid or not, it looks the same" }], a: 2, why: { e: "This time the ticket is sold, and only the answer gets lost. If your own words had been lost, you would hear the same silence.", c: "This time the payment is made, and only the answer gets lost. A lost request would look exactly the same to the client." } }));
    }
    s.got = id; s.msg = { d: "res", v: { e: `seat ${id}`, c: `201, id ${id}` } };
    add(null, s, `Now you know your seat: number ${id}.${twice > 1 ? ` But you have paid ${twice === 2 ? "twice" : twice + " times"} for one ticket.` : again && key ? " You could call ten more times and still pay once." : ""}`, `The client gets 201 and payment ${id}.${twice > 1 ? ` It doesn't know about the other ${twice - 1 === 1 ? "one" : twice - 1}.` : again && key ? " However often it retries, there is one payment." : ""}`);
  }
  // the clerk reads out the next two films
  function next(s, add, ask) {
    const off = s.way === "offset", from = off ? s.offset : s.cursor, L = off ? s.films.slice(s.offset, s.offset + LIMIT) : s.films.filter(i => from === null || i < from).slice(0, LIMIT);
    const rep = L.filter(i => s.heard.includes(i)), skipped = s.films.filter(i => s.was.includes(i) && !s.heard.includes(i) && !s.gap.includes(i) && (!L.length || i > L[0]));
    s.gap.push(...skipped);
    s.page = L; s.pages.push(L); s.heard.push(...L);
    if (off) s.offset += LIMIT; else s.cursor = L.length === LIMIT ? L[LIMIT - 1] : null;
    s.over = L.length < LIMIT; s.miss = s.films.filter(i => s.was.includes(i) && !s.heard.includes(i));
    const names = and(L.map(i => FILM[i])), saidE = off ? from ? `"Skip ${from}, then read me 2."` : `"Read me the first 2."` : from === null ? `"Read me the first 2."` : `"Go on after number ${from}."`;
    const pl = skipped.length > 1, them = pl ? "them" : "it";
    const e = !L.length ? `Nothing is left to read.${skipped.length ? ` But nobody told you about ${and(skipped.map(i => FILM[i]))}, because the list moved up.` : ""}` : rep.length ? `You hear ${and(rep.map(i => FILM[i]))} a second time, because the list has moved down since your last question.` : skipped.length ? `Nobody told you about ${and(skipped.map(i => FILM[i]))}: the list moved up, and the clerk skipped ${them}.` : from === null || !from ? "They start at the top, with the newest." : off ? "The clerk counts from the top again, every time." : !s.changed ? "One look at the number is enough to find the place." : `The clerk finds the place by its number, so it doesn't matter what happened further up.`;
    s.changed = false;
    const c = !L.length ? `An empty page: this is the end.${skipped.length ? ` But ${and(skipped.map(String))} ${pl ? "were" : "was"} never sent.` : ""}` : rep.length ? `Position ${from} isn't where it was: ${rep.length > 1 ? `${rep.join(" and ")} come` : `${rep[0]} comes`} a second time.` : skipped.length ? `The rows moved up, so ${and(skipped.map(String))} ${pl ? "were" : "was"} never sent.` : off ? from ? `The database walks past ${from} rows before it can start.` : "The first page starts at position 0." : from === null ? `The last id becomes ${code("next_cursor")}.` : `Only ids below ${from} count, so changes above them can't move the page.`;
    const E = `${saidE} ${e}`, C = `${code(off ? `page_offset(${from}, 2)` : `page_cursor(${from === null ? "None" : from}, 2)`)} gives ${code(`[${L.join(", ")}]`)}. ${c}`;
    add(off ? [5] : [9, 11, 12, 13, 14], s, E, C + (!off && L.length && L.length < LIMIT ? " A short page means the end." : ""), ask ? ask(L) : null);
  }
  const finish = (s, add) => {
    s.page = [];
    const rep = [...new Set(s.heard.filter((x, i) => s.heard.indexOf(x) !== i))], fresh = s.films.filter(i => !s.was.includes(i) && !s.heard.includes(i));
    add(null, s, `${rep.length ? `You heard ${and(rep.map(i => FILM[i]))} twice` : "You heard every film once"}${fresh.length ? `, and you'll hear about ${and(fresh.map(i => FILM[i]))} the next time you ask from the top` : ""}. Start from the top again, and change the list between two questions.`,
      `${rep.length ? `Sent twice: ${rep.join(", ")}` : "Every film was sent once"}.${fresh.length ? ` New rows on top only show up in a fresh first page.` : ""} Start again, and add or remove films between two pages.`,
      fresh.length ? { q: { e: `Nobody told you about the new film, ${FILM[fresh[0]]}. How can you hear of it?`, c: `The new film ${fresh[0]} was in no page. How can the client get it?` }, opts: [{ e: "Ask to go on once more", c: "Ask for one more page" }, { e: "Ask from the top again", c: "Load the first page again" }, { e: "Not at all, it came too late", c: "Not at all, it came too late" }], a: 1, why: { e: "New films go on top, and you were already further down. Going on only leads you away from them.", c: "Rows that arrive above the current page are in no later page, whichever way you use. Many apps show \"new posts\" and then load page one again." } } : null);
  };
  const addFilm = (s, add) => { const id = s.top + 1; s.top = id; s.changed = true; s.films.unshift(id); s.page = []; s.added++;
    add(null, s, `A new film, ${FILM[id]}, is written at the top of the list. Every other film moves one line down.`, `Film ${id} is inserted. The list is sorted newest first, so every other film is now one position further down.`); };

  PLAY({
    id: "hld.api",
    name: { e: "A bad phone line to the cinema", c: "Safe retries and pages that don't slip" },
    story: { e: "You phone a small cinema on a very bad line, to buy a ticket or to hear which films are on. What must you say, so that nothing goes wrong?", c: "Your phone is the <b>client</b>, the clerk is the <b>server</b>. Try a <b>POST</b> that gets repeated, with and without an <b>idempotency key</b>, and two ways to page through a list." },
    start: { way: "pay" }, restart: true,
    inputs: [{ k: "way", n: { e: "You call to", c: "Request" }, t: "pick", opts: [["pay", { e: "Buy", c: "POST, no key" }], ["key", { e: "Buy, with order number", c: "POST with key" }], ["offset", { e: "Hear films: \"skip 2\"", c: "Pages by offset" }], ["cursor", { e: "Hear films: \"after no. 5\"", c: "Pages by cursor" }]] }],
    random: r => ({ way: ["pay", "key", "offset", "cursor"][Math.floor(r() * 4)] }),
    hint: { e: "Buying: press one of the two lines to break it or repair it. Films: press a film on the clerk's list to take it off.", c: "Payments: press the request or the answer line to cut or repair it. Pages: press a film to delete it." },
    code: ({ way }) => isPay(way) ? PAY : LIST,
    run({ way }, add) {
      if (isPay(way)) {
        const s = { way, n: 1, cut: "res", pays: [], done: {}, got: null, msg: null, now: null, calls: 0, step: 0, went: [], lostReq: 0, lostRes: 0, asked: {} };
        add(null, s, `You want one ticket for ${PRICE} euros. ${way === "key" ? "You give your order a number first: order 1." : "You just say \"one ticket, please\"."} The line from the clerk back to you is broken, but nobody knows yet.`, `The client will POST a payment of ${PRICE}${way === "key" ? ` with the key ${code("k1")}, which it made up itself` : " without a key"}. The way back is broken: the answer will get lost.`);
        call(s, add, false);
        s.cut = "";
        call(s, add, true, { e: "The line works again, so you call once more. ", c: "The network is back, and the client retries. " });
        s.msg = null; s.step++;
        add(null, s, way === "key" ? "One ticket, one payment, although you called twice. Now press a line to break it, and buy another ticket." : `Two payments for one ticket, and nobody made a mistake. Try it with an order number, or break the other line and buy again.`, way === "key" ? "Two requests, one payment. Cut a line yourself, then buy and retry as often as you like." : `Two requests, two payments. Switch to "POST with key", or cut the other line and pay again.`);
        return s.went;
      }
      const off = way === "offset", s = { way, films: [6, 5, 4, 3, 2, 1], was: [6, 5, 4, 3, 2, 1], top: 6, offset: 0, cursor: null, heard: [], page: [], pages: [], over: false, miss: [], gap: [], added: 0, taken: 0, asked: {} };
      add(null, s, `Six films, the newest on top. You can write down two at a time, so you ask in small steps. ${off ? "You count how many you have heard." : "You keep the number of the last film you heard."}`, `Six films, newest first, 2 per page. ${off ? "The client sends how many rows to skip." : "The client sends the last id it has seen, the cursor."}`);
      next(s, add); addFilm(s, add);
      next(s, add, L => ({ q: { e: off ? "\"Skip 2, then read me 2.\" What do you hear?" : "\"Go on after number 5.\" What do you hear?", c: off ? "What does page_offset(2, 2) return now?" : "What does page_cursor(5, 2) return now?" }, opts: [[4, 3], [5, 4], [7, 6]].map(p => ({ e: and(p.map(i => FILM[i])), c: `[${p.join(", ")}]` })), a: off ? 1 : 0, why: off ? { e: "The first two are now Snow Day and Paper Boat. So Last Island moved to place three, and you hear it again.", c: "Offset counts positions, and the insert moved every row by one. So 5 sits at position 2 now." } : { e: "Number 5 is still number 5, wherever it stands on the list. The next ones after it are 4 and 3.", c: "The cursor is a value, not a position. i < 5 gives the same rows before and after the insert." } }));
      while (!s.over) next(s, add);
      finish(s, add);
      return s.pages;
    },
    acts: (s) => isPay(s.way) ? [
      { k: "again", n: { e: "Call again", c: "Retry" }, ic: "repeat" }, { k: "buy", n: { e: "New ticket", c: "New payment" }, ic: "plus", off: s.n >= 4 || s.pays.length >= 6 },
      { k: "req", n: s.cut === "req" ? { e: "Fix the call", c: "Fix requests" } : { e: "Cut the call", c: "Lose requests" }, ic: s.cut === "req" ? "tool" : "close" }, { k: "res", n: s.cut === "res" ? { e: "Fix the answer", c: "Fix answers" } : { e: "Cut the answer", c: "Lose answers" }, ic: s.cut === "res" ? "tool" : "close" },
    ] : [
      s.over ? { k: "top", n: { e: "From the top", c: "First page" }, ic: "first" } : { k: "next", n: { e: "Next 2", c: "Next page" }, ic: "fwd" },
      { k: "film", n: { e: "New film", c: "Insert a film" }, ic: "plus", off: s.films.length > 7 || s.top >= 9 },
    ],
    act(s, key, add) {
      if (isPay(s.way)) {
        s.msg = null; s.now = null;
        if (key === "again") return s.pays.length >= 6 ? add(null, s, "Six payments are enough for one evening. Press Start over to try something else.", "Six payments are enough. Press Start over to try something else.") : call(s, add, true);
        if (key === "buy") { s.n++; s.got = null; return call(s, add, false, { e: "You want one more ticket, for a friend. ", c: `A new purchase${s.way === "key" ? `, so the client makes a new key, ${code("k" + s.n)}` : ""}. ` }); }
        const fix = s.cut === key; s.cut = fix ? "" : key;
        return add(null, s, fix ? "The line works again." : key === "req" ? "From now on, the clerk can't hear you. To you, it will sound the same as a lost answer." : "From now on, you can't hear the clerk. But the clerk hears you very well.", fix ? "The network works again in both directions." : key === "req" ? "From now on, requests get lost before they reach the server." : "From now on, the server gets every request, but its answers get lost.");
      }
      if (key === "next") return next(s, add);
      if (key === "film") return addFilm(s, add);
      if (key === "top") { Object.assign(s, { was: s.films.slice(), heard: [], page: [], offset: 0, cursor: null, over: false, miss: [], gap: [], added: 0, taken: 0 }); return next(s, add); }
      const id = +key.slice(3), i = s.films.indexOf(id);
      if (i < 0) return add(null, s, `${FILM[id]} is already off the list. Press a film that's still there.`, `Film ${id} is already deleted. Press one that's still there.`);
      if (s.films.length < 3) return add(null, s, "A cinema needs a few films. Leave the last two on the list.", "Leave at least two films in the list.");
      const had = s.heard.includes(id); s.films.splice(i, 1); s.changed = true; s.taken++; s.page = []; s.miss = s.miss.filter(x => x !== id);
      add(null, s, `${FILM[id]} is taken off the list. Every film below it moves one line up.`, `Film ${id} is deleted, so every film below it is one position further up.${had && s.way === "offset" && !s.over ? " What does that do to the next offset?" : ""}`);
    },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const v = x => typeof x === "object" ? C ? x.c : x.e : x;
      if (isPay(s.way)) {
        const m = s.msg, wire = d => ({ a: d === "req" ? "a1" : "b2", b: d === "req" ? "b1" : "a2", k: d, dir: true, v: m && m.d === d ? undefined : s.cut === d ? "broken" : d === "req" ? (C ? "request" : "you speak") : C ? "answer" : "clerk speaks", cls: s.cut === d ? "bad" : m && m.d === d ? "on" : "", tap: d, lbl: `${d === "req" ? "Line to the clerk" : "Line back to you"}: ${s.cut === d ? "broken, press to repair" : "works, press to break"}` });
        const rows = s.pays.map(p => ({ k: p.id, cells: C ? [p.id, PRICE, s.way === "key" ? "k" + p.n : "none"] : [p.id, PRICE, "ticket " + p.n], cls: s.now === p.id ? "on" : s.pays.find(x => x.n === p.n) !== p ? "bad" : "" }));
        return [
          { t: "graph", h: 106, mw: 520, alt: C ? "Client and server, with a line in each direction" : "You and the clerk, with a line in each direction", nodes: [
            { k: "mia", x: 40, y: 48, box: true, bw: 70, ic: "phone", v: C ? "client" : "you", sub: s.got ? (C ? `got id ${s.got}` : `seat ${s.got}`) : s.msg && s.msg.d === "req" && !s.msg.lost ? "waiting" : s.calls ? (C ? "no answer" : "silence") : "" }, { k: "clerk", x: 320, y: 48, box: true, bw: 70, ic: C ? "data" : "speak", v: C ? "server" : "clerk" },
            { k: "a1", x: 77, y: 28, v: "", hide: true }, { k: "b1", x: 283, y: 28, v: "", hide: true }, { k: "a2", x: 77, y: 68, v: "", hide: true }, { k: "b2", x: 283, y: 68, v: "", hide: true }],
            edges: [wire("req"), wire("res")], msgs: m ? [{ k: s.step, a: m.d === "req" ? "a1" : "b2", b: m.d === "req" ? "b1" : "a2", v: v(m.v), cls: m.lost ? "bad" : "", stop: m.lost ? .2 : undefined }] : [] },
          { t: "table", half: true, cap: C ? "payments" : "Taken from your card", cols: C ? ["id", "amount", "key"] : ["Seat", "Euros", "For"], rows, empty: C ? "[]" : "nothing yet" },
          { t: "vars", half: true, items: [[C ? "requests" : "Calls", s.calls], [C ? "wanted" : "Tickets you want", s.n], [C ? "paid" : "Paid", `${s.pays.length} x ${PRICE}`, s.pays.length > s.n ? "bad" : ""], ...(s.way === "key" ? [[C ? "done" : "Notebook", Object.entries(s.done).map(([k, i]) => C ? `${k}: id ${i}` : `order ${k.slice(1)}: seat ${i}`).join(", ") || (C ? "{}" : "empty")]] : [])] },
        ];
      }
      const card = i => C ? "id " + i : `${i} ${FILM[i]}`, off = s.way === "offset";
      return [
        { t: "buckets", cols: [
          { n: C ? "films (server)" : "The clerk's list", items: s.films.map(i => ({ k: "f" + i, v: card(i), tap: "off" + i, lbl: `${FILM[i]}: press to take it off the list`, cls: s.page.includes(i) ? "on" : s.miss.includes(i) && s.over ? "bad" : s.heard.includes(i) ? "seen" : "" })) },
          { n: C ? "The client got" : "You have heard", items: s.heard.map((i, j) => { const rep = s.heard.indexOf(i) < j; return { k: "h" + j, v: card(i) + (rep ? ", again" : ""), cls: rep ? "bad" : j >= s.heard.length - s.page.length ? "on" : "" }; }), empty: C ? "[]" : "nothing yet" }] },
        { t: "vars", items: [off ? [C ? "next offset" : "You will say", C ? s.offset : s.over ? "nothing more" : `skip ${s.offset}`] : [C ? "next_cursor" : "You will say", s.over ? (C ? "None" : "nothing more") : s.cursor === null ? (C ? "None" : "the first 2") : C ? s.cursor : `after number ${s.cursor}`], ...(s.over && s.miss.length ? [[C ? "never sent" : "Never heard", s.miss.map(i => C ? i : FILM[i]).join(", "), "bad"]] : [])] },
      ];
    },
    goals: [
      { n: { e: "With order numbers: lose one of your calls and one answer, and still get 2 tickets for 2 payments", c: "With a key: lose a request and an answer, and end with 2 purchases, 2 payments, both confirmed" }, ok: x => x.s.way === "key" && x.s.lostReq > 0 && x.s.lostRes > 0 && x.s.n === 2 && x.s.pays.length === 2 && x.s.got === 2, by: { inp: { way: "key" }, acts: ["req", "buy", "req", "again"] } },
      { n: { e: "\"Skip 2\": miss a film that was on the list all the time", c: "Offset: read all pages, but never send a film that was there all the time" }, ok: x => x.s.way === "offset" && x.s.over && x.s.miss.length > 0, by: { inp: { way: "offset" }, acts: ["top", "off7", "next", "next", "next"] } },
      { n: { e: "\"After no. 5\": from the top, add a film and take one off on the way, and still hear all once", c: "Cursor: from page one, insert and delete on the way, and still send everything once" }, ok: x => x.s.way === "cursor" && x.acts.includes("top") && x.s.over && x.s.added > 0 && x.s.taken > 0 && !x.s.miss.length && new Set(x.s.heard).size === x.s.heard.length, by: { inp: { way: "cursor" }, acts: ["top", "off7", "film", "next", "next", "next"] } },
    ],
    think: ["Silence doesn't mean \"it failed\". Ask: <b>what happens if this message arrives twice?</b> Reading twice is harmless. Paying twice isn't.", "The <b>sender</b> makes the key, once for each purchase, and sends the same key with every retry. A new key means a new purchase.", "For a list that changes, remember <b>the last item you saw</b>, not how many you have seen.", "Then pick the style for the caller: REST for a public API, GraphQL when many front ends need different fields, gRPC between your own services."],
    life: ["Payment services such as Stripe accept an idempotency key, so that a shop can safely send a payment again.", "Social feeds use cursors for \"load more\", because new posts arrive all the time.", "A bookmark in a printed book marks a place. \"I've read 40 pages\" goes wrong when someone adds pages at the front."],
    map: [["Your call", "A request, for example <code>POST /payments</code>"], ["The line goes dead", "A timeout: request or answer lost"], ["\"Order 1\"", "The <code>Idempotency-Key</code>"], ["The clerk's notebook", "<code>done</code>"], ["\"Skip 2, read me 2\"", "<code>offset=2&amp;limit=2</code>"], ["\"Go on after number 5\"", "The cursor, <code>after_id</code>"]],
    limit: "A real server keeps the payments and the keys in a database, and saves both in one step, or two retries at the same moment could still pay twice. It also refuses a known key that comes with a different amount. And a real database finds a cursor with an index, while this small list checks every film.",
    pre: R`class World:
    def __init__(self, way):
        self.way, self.n, self.cut, self.went, self.pages = way, 1, "", [], []
        self.top()
        if way in ("pay", "key"):
            self.pages = []
            self.cut = "res"; self.again(); self.cut = ""; self.again()
        else:
            self.pages = []
            self.next(); self.film()
            while not self.over: self.next()
    def again(self):
        if len(payments) >= 6: return
        if self.cut == "req": return self.went.append(None)
        self.went.append(post_payment(9, f"k{self.n}" if self.way == "key" else None)[1]["id"])
    def buy(self): self.n += 1; self.again()
    def req(self): self.cut = "" if self.cut == "req" else "req"
    def res(self): self.cut = "" if self.cut == "res" else "res"
    def top(self):
        self.offset, self.cursor, self.over = 0, None, False
    def next(self):
        if self.way == "offset": page = page_offset(self.offset, 2); self.offset += 2
        else: page, self.cursor = page_cursor(self.cursor, 2)
        self.pages.append(page); self.over = len(page) < 2
    def film(self): self.new = getattr(self, "new", 6) + 1; films.insert(0, self.new)
    def off(self, i):
        if i in films and len(films) > 2: films.remove(i)
    def report(self): return [self.went, [p["id"] for p in payments]] if self.way in ("pay", "key") else [self.pages, films]`,
    py: ({ way }, acts) => [`w = World("${way}")`, ...acts.map(a => a.startsWith("off") ? `w.off(${a.slice(3)})` : a === "top" ? "w.top(); w.next()" : `w.${a}()`), "RESULT = w.report()"].join("\n"),
    out: r => { const s = r.steps[r.steps.length - 1].s; return isPay(s.way) ? [s.went, s.pays.map(p => p.id)] : [s.pages, s.films]; },
  });
})();
