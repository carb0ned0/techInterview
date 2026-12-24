// ==== net.dns ====
{
// DNS: a resolver that asks from the top down, keeps every answer for its TTL, and can be out of date.
(() => {
  const DAY = 86400, SPOTS = { a: ["Park Road", "High Street", "Church Lane", "River Street", "Bridge Lane", "Hill Road"], b: ["Market Square"], c: ["Station Road", "School Lane", "Garden Street", "Harbour Road", "Castle Street", "Forest Road"] };
  // the three things one can look up; own: the last server to ask, top: the one before it
  const X = {
    a: { n: "www.example.com", v: "pancake van", s: "Pancakes", own: "example.com", top: "com" },
    b: { n: "shop.example.com", v: "soup van", s: "Soup", own: "example.com", top: "com" },
    c: { n: "www.example.org", v: "book van", s: "Books", own: "example.org", top: "org" },
  };
  const OWNER = { "example.com": "Mill Kitchen", "example.org": "Owl Books" }, DESK = { com: "food desk", org: "book desk" }, KIND = { com: "food vans", org: "book vans" };
  const ip = (x, k) => k ? `198.51.100.${{ a: 10, b: 20, c: 30 }[x] + k}` : `192.0.2.${{ a: 10, b: 20, c: 30 }[x]}`;
  const NODE = { dev: [66, 28], res: [180, 122], root: [292, 28], com: [54, 186], org: [306, 186], "example.com": [104, 268], "example.org": [256, 268] };
  const cap1 = t => t[0].toUpperCase() + t.slice(1), many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const time = s => many(s / 60, "minute");
  const good = (s, k) => k in s.cache && s.now < s.cache[k].exp;
  const code = t => `<code>${t}</code>`;

  // one whole lookup, following Resolver.lookup() line by line
  function look(s, x, ttl, add) {
    const { n, v, own, top } = X[x], mk = OWNER[own], desk = DESK[top], where = k => SPOTS[x][k], real = s.moved[x];
    const names = { root: "The head office", [top]: "The " + desk, [own]: mk }, srv = { root: "root", [top]: top + " server", [own]: "ns." + own };
    const say = (a, b, e, c, cls) => { s.msg = { a, b, e, c, cls, k: ++s.sent }; };
    const once = (k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
    Object.assign(s, { x, calls: 0, done: [], got: null, at: "res" });
    say("dev", "res", "Where is it?", n + "?");
    add([17], s, `You ask the info desk: "Where is the ${v} of ${mk}?" The desk goes through its notes.`, `Your device asks the resolver for ${code(n)}. ${code("lookup")} tries the cache first.`);
    const finish = (lines, e, c, src, k, ask) => {
      const old = k !== real; s.log.push({ t: s.now, x, ip: ip(x, k), src, calls: s.calls, old, ver: real, soon: !old && !!s.mv && s.mv.x === x && s.mv.held && s.now - s.mv.t <= 60 });
      s.got = { k, old }; s.at = "dev"; say("res", "dev", where(k), ip(x, k), old ? "bad" : "ok"); add(lines, s, e, c, ask);
    };
    if (good(s, n)) {
      const c = s.cache[n], left = c.exp - s.now, old = c.k !== real, W = where(c.k), wrong = [where(real), W].sort();
      const ask = old ? once("old", { q: { e: `The ${v} is at ${where(real)} now, but the desk's note says ${W}, good for another ${time(left)}. What does the desk tell you?`, c: `The A record now says ${ip(x, real)}. The cache says ${ip(x, c.k)}, for ${left} s more. What does lookup return?` }, opts: wrong.map(w => ({ e: w, c: w === W ? ip(x, c.k) : ip(x, real) })).concat({ e: "It rings the owner to be sure", c: "It asks the server first, to be sure" }), a: wrong.indexOf(W), why: { e: "A note that is still good is trusted without a check. That saves calls, and the price is a wrong answer now and then.", c: "While now &lt; expires_at, the cache is used without asking anyone. That is what makes it fast, and sometimes stale." } })
        : once("hit", { q: { e: "How many calls does the desk need for this one?", c: "How many servers are asked this time?" }, opts: [{ e: "None", c: "0" }, { e: `One, to ${mk}`, c: `1, only ns.${own}` }, { e: "All three again", c: "3, from the root down" }], a: 0, why: { e: "Its own note about this van is still good, so nobody has to be asked.", c: "The A record itself is cached and hasn't expired, so no server is asked." } });
      return finish([8, 9, 18, 19],
        old ? `The note is good for another ${time(left)}, so the desk trusts it: ${W}. You go there, and the van is gone. Nobody told the desk that it moved to ${where(real)}.` : `Its note is good for another ${time(left)}: ${W}. No calls needed. You go there and find the van.`,
        `${code(`now = ${s.now} &lt; ${c.exp}`)}, so the cached ${code(ip(x, c.k))} is returned and nobody is asked. ${old ? `It's <b>stale</b>: the A record says ${ip(x, real)} now.` : ""}`, "cache", c.k, ask);
    }
    const out = n in s.cache, from = good(s, own) ? own : good(s, top) ? top : "root";
    s.msg = null;
    add([8, 9, 18, 20, 12, 13, 14], s, `${out ? `The note about the ${v} has run out, so the desk may not use it.` : `There's no note about the ${v}.`} But maybe it has the number of someone who can help.`, `${out ? `The entry for ${code(n)} has expired, so ${code("get")} returns None.` : `${code(n)} isn't in the cache.`} ${code("closest_server")} looks for a server for ${code(own)}, then for ${code(top)}.`);
    const T = {
      root: [`It has no good number in its notes, so it rings the head office. Every info desk knows that number by heart.`, `No server is cached for ${own} or ${top}, so it starts at the root. Every resolver has the root's addresses built in.`, `No number is noted, so only the head office is left. Every desk knows that one by heart.`, `Nothing is cached for ${own} or ${top}, so only the root is left. Its addresses are built in.`],
      [top]: [`The number of ${mk} is no use any more, but the ${desk}'s number still is. So it skips the head office.`, `${code(own)} has expired but ${code(top)} hasn't, so it goes straight to the ${top} server. The root isn't asked.`, `Its best good number is the ${desk}'s. Start with the one closest to the answer.`, `The closest entry that hasn't expired is ${top}, so the root can be skipped.`],
      [own]: [`It kept the number of ${mk} from an earlier call, so it rings them directly. That saves two calls.`, `The server for ${code(own)} is still cached, so the root and the ${top} server are both skipped.`, `It wrote that number down earlier, and it's still good. ${mk} knows where all of its vans are.`, `${srv[own]} is cached from an earlier lookup, and it answers for every name that ends in ${own}.`],
    }[from];
    const chain = ["root", top, own], start = chain.indexOf(from);
    for (let i = start; i < 3; i++) {
      const at = chain[i]; s.calls++; s.at = at; say("res", at, "Where is it?", n + "?");
      add([22], s, i === start ? T[0] : i === 2 ? `Now the desk rings ${mk}, the owner of the van. Same question.` : `So the desk rings the ${desk} and asks the same thing.`,
        i === start ? T[1] : `The same question goes to ${i === 1 ? "the " : ""}${code(srv[at])}, as the last answer said.`,
        i === start ? once("from " + (from === own ? "own" : from === top ? "top" : "root"), { q: { e: "Who does the desk ring first?", c: "Which server is asked first?" }, opts: chain.map(k => ({ e: names[k], c: srv[k] })), a: i, why: { e: T[2], c: T[3] } }) : null);
      s.done.push(at); s.at = "res";
      if (i < 2) {
        const to = chain[i + 1]; s.cache[to] = { v: srv[to], exp: s.now + (i ? DAY : 2 * DAY) }; s.fresh = [to]; say(at, "res", i ? `Ring ${mk}` : `Ring the ${desk}`, `ask ${srv[to]}`);
        add([23, 24, 26], s, i ? `The ${desk} doesn't know where the van is, only who owns it. It gives the number of ${mk}. That goes in the notes for 1 day.` : `The head office doesn't know the van, only who looks after ${KIND[top]}. It gives the number of the ${desk}. The desk notes it for 2 days.`,
          i ? `A second referral: ${code(srv[to])} knows everything that ends in ${code(own)}. Cached for ${DAY} seconds.` : `The root answers with a <b>referral</b>, not an address: ask the ${code(srv[to])}. It's cached for ${2 * DAY} seconds.`,
          i ? null : once("root says", { q: { e: "The head office picks up. What does it say?", c: "What does the root server answer?" }, opts: [{ e: `The van is at ${where(real)}`, c: `The address, ${ip(x, real)}` }, { e: `Ring the ${desk}`, c: `Ask the ${srv[top]}` }, { e: "Wait, I'll ask someone and ring you back", c: "It asks the other servers itself" }], a: 1, why: { e: `The head office only knows which desk looks after which kind of van. The info desk does all the ringing.`, c: `The root only knows who is responsible for each ending. The resolver does the asking, one server after another.` } }));
      } else {
        s.cache[n] = { v: ip(x, real), k: real, exp: s.now + ttl * 60 }; s.fresh = [n]; say(at, "res", where(real), ip(x, real));
        add([23, 24], s, `${mk} knows: "It's at ${where(real)}. Ask again after ${many(ttl, "minute")}, it may have moved." The desk writes both things down.`, `The A record at last: ${code(ip(x, real))} with a TTL of ${ttl * 60}. The cache keeps it until ${code(`now = ${s.now + ttl * 60}`)}.`);
      }
    }
    finish([25], `You hear "${where(real)}", go there and find the van. That took ${many(s.calls, "call")}. For the next ${ttl === 1 ? "minute" : ttl + " minutes"}, the desk can answer from its note.`, `Returns ${code(ip(x, real))} after asking ${many(s.calls, "server")}. Until ${code(`now = ${s.cache[n].exp}`)} the same name costs nothing.`, srv[own], real);
  }
  const DO = { min: 60, day: DAY };

  PLAY({
    id: "net.dns",
    name: { e: "Where is the pancake van right now?", c: "A DNS resolver with a cache" },
    story: { e: "Some shops are vans, and vans move. You ask an info desk where one is. The desk rings around until someone knows, tells you, and keeps a note for next time.", c: "Your device asks a <b>resolver</b>. It asks the root, the top-level server and the domain's own server, and caches every answer for its TTL (time to live)." },
    start: { ttl: 5 },
    inputs: [{ k: "ttl", n: { e: "A van's note is good for", c: "TTL of the A records" }, t: "range", min: 1, max: 10, fmt: (v, c) => c ? v * 60 + " s" : v + " min" }],
    tries: [
      { n: { e: "Notes good for 1 minute", c: "TTL of 60 s" }, inp: { ttl: 1 } },
      { n: { e: "Notes good for 10 minutes", c: "TTL of 600 s" }, inp: { ttl: 10 } },
    ],
    hint: { e: "Press Mill Kitchen or Owl Books in the picture and their van drives somewhere else. Under their name you see where it really is.", c: "Press ns.example.com or ns.example.org to change the address of its www record. The real address is under the box." },
    code: R`# ask(server, name) sends one question over the network
class Resolver:
    def __init__(self):
        self.now = 0       # the clock, in seconds
        self.cache = {}    # key: (value, expires_at)

    def get(self, key):
        value, expires_at = self.cache.get(key, (None, 0))
        return value if self.now < expires_at else None

    def closest_server(self, name):
        domain = name.split(".", 1)[1]    # example.com
        top = domain.split(".")[1]        # com
        return self.get(domain) or self.get(top) or "root"

    def lookup(self, name):
        ip = self.get(name)
        if ip:
            return ip, "cache"
        server = self.closest_server(name)
        while True:
            kind, key, value, ttl = ask(server, name)
            self.cache[key] = (value, self.now + ttl)
            if kind == "A":
                return value, server
            server = value    # sent on: ask that one next`,
    run({ ttl }, add) {
      const s = { now: 0, cache: {}, moved: { a: 0, b: 0, c: 0 }, log: [], sent: 0, asked: {}, x: "a", calls: 0, done: [], got: null, at: null, msg: null, mv: null, fresh: [] };
      add([4, 5], s, "You want pancakes, but the van could be anywhere. The info desk has just opened, so it has no notes yet.", "A new resolver: the clock is at 0 and the cache is empty. You want the address of <code>www.example.com</code>.");
      look(s, "a", ttl, add);
      return s.log;
    },
    acts: s => [
      { k: "a", n: { e: "Find pancakes", c: "www.example.com" }, ic: "search" },
      { k: "b", n: { e: "Find soup", c: "shop.example.com" }, ic: "search" },
      { k: "c", n: { e: "Find books", c: "www.example.org" }, ic: "search" },
      { k: "min", n: { e: "1 minute", c: "Wait 60 s" }, ic: "clock" },
      { k: "day", n: { e: "1 day", c: "Wait 1 day" }, ic: "moon" },
      { k: "mva", n: { e: "Pancake van moves", c: "Change www.example.com" }, ic: "shuffle", off: s.moved.a >= 5 },
    ],
    act(s, key, add, { ttl }) {
      s.fresh = [];
      if (X[key]) return look(s, key, ttl, add);
      Object.assign(s, { msg: null, got: null, done: [], at: null, calls: 0 });
      if (DO[key]) {
        const was = Object.keys(s.cache).filter(k => good(s, k)), some = was.length < Object.keys(s.cache).length; s.now += DO[key];
        const gone = was.filter(k => !good(s, k)), left = was.length - gone.length, by = k => Object.values(X).find(q => q.n === k);
        const vans = gone.filter(by).map(k => by(k).v), nums = gone.filter(k => !by(k)).map(k => OWNER[k] || "the " + DESK[k]), list = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
        const L = gone, and = [vans.length ? `the note${vans.length > 1 ? "s" : ""} about the ${list(vans)}` : "", nums.length ? `the number${nums.length > 1 ? "s" : ""} of ${list(nums)}` : ""].filter(Boolean).join(" and "), told = L.length > 3 ? `${L.length} of the notes and numbers` : L.length ? cap1(and) : "";
        const T = key === "min" ? "A minute goes by." : "A whole day goes by.";
        return add(null, s, gone.length ? `${T} ${told} ${L.length > 1 ? "have" : "has"} run out. The desk won't use ${L.length > 1 ? "them" : "it"} again without asking.` : left ? some ? `${T} What was still good has ${key === "min" ? "a minute" : "a day"} less to go. Nothing more has run out.` : `${T} Everything in the notes has ${key === "min" ? "a minute" : "a day"} less to go, but nothing has run out yet.` : `${T} There is no good note left that could run out.`,
          `The clock moves on: ${code(`now = ${s.now}`)}. ${gone.length ? `Expired: ${gone.map(code).join(", ")}. ${gone.length > 1 ? "They stay" : "It stays"} in the dict, but ${code("get")} returns None from now on.` : left ? some ? `No other entry expires: the rest still has ${code("now &lt; expires_at")}.` : `Every entry still has ${code("now &lt; expires_at")}.` : "Nothing in the cache is valid."}`);
      }
      const x = key.slice(2), q = X[x]; if (s.moved[x] >= 5) return;
      const held = good(s, q.n); s.moved[x]++; s.mv = { x, t: s.now, held }; s.at = q.own;
      const to = SPOTS[x][s.moved[x]];
      add(null, s, `The ${q.v} drives to ${to}. ${OWNER[q.own]} knows, because it's their van. Nobody rings the info desk about it.`, `The A record of ${code(q.n)} is now ${code(ip(x, s.moved[x]))} on ${code("ns." + q.own)}. No message goes to any resolver.`);
    },
    tap: (k, s) => s.moved[k.slice(2)] < 5 ? { act: k } : null,
    draw(s, { code: C }) {
      const L = { dev: ["You", "your device"], res: ["Info desk", "resolver"], root: ["Head office", "root"], com: ["Food desk", "com server"], org: ["Book desk", "org server"], "example.com": ["Mill Kitchen", "ns.example.com"], "example.org": ["Owl Books", "ns.example.org"] };
      const talk = s.msg ? [s.msg.a, s.msg.b] : [], left = k => { const t = s.cache[k].exp - s.now; return (C ? String(Math.max(0, t)) : t <= 0 ? "run out" : t < 3600 ? t / 60 + " min" : t % DAY ? Math.floor(t / 3600) + " h" : many(t / DAY, "day")).replace(/ /g, "\u00a0"); };
      const item = (k, v, ip) => ({ v, k, sub: (ip ? ip + ", " : "") + left(k), cls: !good(s, k) ? "dim" : s.fresh.includes(k) ? "seen" : "" });
      const vans = Object.values(X).filter(q => q.n in s.cache), nums = ["com", "example.com", "org", "example.org"].filter(k => k in s.cache);
      const d = Math.floor(s.now / DAY), m = Math.floor(s.now % DAY / 60);
      return [
        { t: "graph", h: 306, mw: 500, alt: C ? "The resolver and the servers it can ask" : "The info desk and everyone it can ring",
          nodes: Object.entries(NODE).map(([k, [x, y]]) => { const y0 = k === "example.com" ? "a" : k === "example.org" ? "c" : ""; return { k, x, y, box: true, v: L[k][C ? 1 : 0], cls: k === "dev" && s.got ? (s.got.old ? "bad" : "ok") : k === s.at ? "on" : s.done.includes(k) ? "seen" : "", sub: y0 ? (C ? "www is " + ip(y0, s.moved[y0]) : `${X[y0].s.toLowerCase()}: ${SPOTS[y0][s.moved[y0]]}`) : undefined, tap: y0 && s.moved[y0] < 5 ? "mv" + y0 : undefined, lbl: C ? `Change the address of ${X[y0 || "a"].n}` : `${OWNER[k]}: move the ${X[y0 || "a"].v}` }; }),
          edges: Object.keys(NODE).filter(k => k !== "res").map(k => ({ a: "res", b: k, cls: talk.includes(k) ? "on" : s.done.includes(k) ? "seen" : "" })),
          msgs: s.msg ? [{ k: s.msg.k, a: s.msg.a, b: s.msg.b, v: C ? s.msg.c : s.msg.e, cls: s.msg.cls, stop: s.msg.b in OWNER ? .75 : s.msg.a in OWNER ? .33 : .5 }] : [] },
        { t: "vars", items: C ? [["now", s.now], ["servers asked", s.calls]] : [["Day " + (d + 1), `${9 + Math.floor(m / 60) }:${String(m % 60).padStart(2, "0")}`], ["Calls for this question", s.calls]] },
        { t: "list", kind: "plain", half: true, cap: C ? "Cache: addresses, seconds left" : "Notes about vans, and time left", items: vans.map(q => item(q.n, C ? q.n : `${q.s}: ${SPOTS[Object.keys(X).find(z => X[z] === q)][s.cache[q.n].k]}`, C && s.cache[q.n].v)), empty: C ? "nothing yet" : "no notes yet" },
        { t: "list", kind: "plain", half: true, cap: C ? "Cache: servers to ask, seconds left" : "Phone numbers noted, and time left", items: nums.map(k => item(k, C ? s.cache[k].v : OWNER[k] || cap1(DESK[k]))), empty: C ? "nothing yet" : "no numbers yet" },
      ];
    },
    goals: [
      { n: { e: "Get sent to an old place. Then get the right one for the same van, without it moving again", c: "Get a stale answer. Then get the right one for the same name, with no other change" }, ok: x => { const L = x.s.log, z = L[L.length - 1]; return !!z && !z.old && L.some(o => o.old && o.x === z.x && o.ver === z.ver); }, by: { inp: { ttl: 2 }, acts: ["mva", "a", "min", "min", "a"] } },
      { n: { e: "Get an answer for which the desk makes exactly 2 calls", c: "Get an answer for which exactly 2 servers are asked" }, ok: x => x.s.log.some(o => o.calls === 2), by: { acts: ["day", "a"] } },
      { n: { e: "Let a van move while its note is still good, and hear the new place 1 minute later at most", c: "Change an address while it is cached, and get the new one within 60 s" }, ok: x => x.s.log.some(o => o.soon), by: { inp: { ttl: 1 }, acts: ["mva", "min", "a"] } },
    ],
    think: ["When nobody can know everything, let each one know <b>who to ask next</b>. Head office, desk, owner: each keeps a short list.", "Any saved copy raises one question: <b>how long may it be wrong?</b> The time you give it is the answer.", "A long time means fewer questions but slow changes, a short time the opposite. Before a planned move, shorten it early: old copies still run on the old time."],
    life: ["Every time you open a website, your device needs its address first. Most of the time the answer comes from a cache.", "A website moves to a new server, and some people still reach the old one for a while: their resolver holds the old address.", "Big websites give different people different addresses for the same name, to send each to a server near them."],
    map: [["You", "Your device (its stub resolver)"], ["The info desk", "The <code>Resolver</code>: your provider's, or a public one"], ["The head office", "A root server"], ["The food desk", "The top-level server for <code>.com</code>"], ["Mill Kitchen, the owner", "The domain's own (authoritative) server"], ["\"Ring them, they know more\"", "A referral (NS record)"], ["The place of the van", "The IP address (A record)"], ["How long a note is good", "TTL, from which <code>expires_at</code> is worked out"]],
    limit: "There is more than one set of notes: browsers, phones and thousands of resolvers each keep their own, so a change reaches people at different moments. Real root and top-level servers are also many machines, not one.",
    pre: R`TTL = 300
IPS = {"www.example.com": "192.0.2.10", "shop.example.com": "192.0.2.20", "www.example.org": "192.0.2.30"}
def ask(server, name):
    domain = name.split(".", 1)[1]
    top = domain.split(".")[1]
    if server == "root": return "NS", top, top + " server", 172800
    if server == top + " server": return "NS", domain, "ns." + domain, 86400
    assert server == "ns." + domain
    return "A", name, IPS[name], TTL`,
    py({ ttl }, acts) {
      const mv = { a: 0, c: 0 }, L = [`TTL = ${ttl * 60}`, "r = Resolver()", "RESULT = []"];
      for (const k of ["a", ...acts]) L.push(X[k] ? `RESULT.append([r.now, "${X[k].n}", *r.lookup("${X[k].n}")])` : DO[k] ? `r.now += ${DO[k]}` : `IPS["${X[k.slice(2)].n}"] = "${ip(k.slice(2), ++mv[k.slice(2)])}"`);
      return L.join("\n");
    },
    out: R => R.steps[R.steps.length - 1].s.log.map(o => [o.t, X[o.x].n, o.ip, o.src]),
  });
})();
}
