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
