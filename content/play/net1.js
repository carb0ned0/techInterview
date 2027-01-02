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
  const NODE = { dev: [38, 40], res: [150, 118], root: [320, 40], com: [38, 190], org: [320, 190], "example.com": [112, 240], "example.org": [248, 240] };
  const PIC = { dev: ["person", "laptop"], res: ["counter", "server"], root: ["office", "server"], com: ["bowl", "server"], org: ["books", "server"], "example.com": ["truck", "server"], "example.org": ["truck", "server"] }, SIDE = { dev: "top", root: "top", res: "left" };
  const cap1 = t => t[0].toUpperCase() + t.slice(1), many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const time = s => many(s / 60, "minute");
  const good = (s, k) => k in s.cache && s.now < s.cache[k].exp;
  const code = t => `<code>${t}</code>`;

  // one whole lookup, following Resolver.lookup() line by line
  function look(s, x, ttl, add, again) {
    const { n, v, own, top } = X[x], mk = OWNER[own], desk = DESK[top], where = k => SPOTS[x][k], real = s.moved[x];
    const names = { root: "The head office", [top]: "The " + desk, [own]: mk }, srv = { root: "root", [top]: top + " server", [own]: "ns." + own };
    const say = (a, b, e, c, cls) => { s.msg = { a, b, e, c, cls, k: ++s.sent }; };
    const once = (k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
    Object.assign(s, { x, calls: 0, done: [], got: null, at: "res" });
    say("dev", "res", "Where is it?", n + "?");
    add([17], s, again ? `One minute later, you ask the same thing again. Each time, the desk first looks for a note that is still good.` : `You ask the info desk: "Where is the ${v} of ${mk}?" The desk goes through its notes.`, again ? `60 seconds later, your device asks for ${code(n)} again. ${code("lookup")} tries the cache first, as always.` : `Your device asks the resolver for ${code(n)}. ${code("lookup")} tries the cache first.`);
    const finish = (lines, e, c, src, k, ask) => {
      const old = k !== real; s.log.push({ t: s.now, x, ip: ip(x, k), src, calls: s.calls, old, ver: real, soon: !old && !!s.mv && s.mv.x === x && s.mv.held && s.now - s.mv.t <= 60 });
      s.got = { k, old }; s.at = "dev"; say("res", "dev", where(k), ip(x, k), old ? "bad" : "ok"); add(lines, s, e, c, ask);
    };
    if (good(s, n)) {
      const c = s.cache[n], left = c.exp - s.now, old = c.k !== real, W = where(c.k), wrong = [where(real), W].sort();
      const ask = old ? once("old", { q: { e: `The ${v} is at ${where(real)} now, but the desk's note says ${W}, good for another ${time(left)}. What does the desk tell you?`, c: `The A record now says ${ip(x, real)}. The cache says ${ip(x, c.k)}, for ${left} s more. What does lookup return?` }, opts: wrong.map(w => ({ e: w, c: w === W ? ip(x, c.k) : ip(x, real) })).concat({ e: "Nothing yet: it rings the owner first", c: "Nothing yet: it asks the server first" }), a: wrong.indexOf(W), why: { e: "A note that is still good is trusted without a check. That saves calls, and the price is a wrong answer now and then.", c: "While now &lt; expires_at, the cache is used without asking anyone. That is what makes it fast, and sometimes stale." } })
        : once("hit", { q: { e: "How many calls does the desk need for this one?", c: "How many servers are asked this time?" }, opts: [{ e: "None", c: "0" }, { e: `One, to ${mk}`, c: `1, only ns.${own}` }, { e: "All three again", c: "3, from the root down" }], a: 0, why: { e: "Its own note about this van is still good, so nobody has to be asked.", c: "The A record itself is cached and hasn't expired, so no server is asked." } });
      return finish([8, 9, 18, 19],
        old ? `The note is good for another ${time(left)}, so the desk trusts it: ${W}. You go there, and the van is gone. Nobody told the desk that it moved to ${where(real)}.` : `Its note is good for another ${time(left)}: ${W}. No calls needed${again ? ", and the first time it took 3" : ""}. You go there and find the van.`,
        `${code(`now = ${s.now} &lt; ${c.exp}`)}, so the cached ${code(ip(x, c.k))} is returned and nobody is asked.${old ? ` It's <b>stale</b>: the A record says ${ip(x, real)} now.` : ""}`, "cache", c.k, ask);
    }
    const out = n in s.cache, from = good(s, own) ? own : good(s, top) ? top : "root";
    s.msg = null;
    add([8, 9, 18, 20, 12, 13, 14], s, `${out ? `The note about the ${v} has run out, so the desk may not use it.` : `There's no note about the ${v}.`} But maybe it has the number of someone who can help.`, `${out ? `The entry for ${code(n)} has expired, so ${code("get")} returns None.` : `${code(n)} isn't in the cache.`} ${code("closest_server")} looks for a server for ${code(own)}, then for ${code(top)}.`);
    const T = {
      root: [`It has no good number in its notes, so it rings the head office. Every info desk knows that number by heart.`, `There is no valid entry for ${own} or ${top}, so it starts at the root. Every resolver has the root's addresses built in.`, `No number is noted, so only the head office is left. Every desk knows that one by heart.`, `Neither ${own} nor ${top} has a valid entry, so only the root is left. Its addresses are built in.`],
      [top]: [`The number of ${mk} has run out, but the ${desk}'s number is still good. So it skips the head office.`, `${code(own)} has expired but ${code(top)} hasn't, so it goes straight to the ${top} server. The root isn't asked.`, `Its best good number is the ${desk}'s. Start with the one closest to the answer.`, `The closest entry that hasn't expired is ${top}, so the root can be skipped.`],
      [own]: [`It kept the number of ${mk} from an earlier call, so it rings them directly. That saves two calls.`, `The server for ${code(own)} is still cached, so the root and the ${top} server are both skipped.`, `It wrote that number down earlier, and it's still good. ${mk} knows where all of its vans are.`, `${srv[own]} is cached from an earlier lookup, and it's responsible for the names that end in ${own}.`],
    }[from];
    const chain = ["root", top, own], start = chain.indexOf(from);
    for (let i = start; i < 3; i++) {
      const at = chain[i]; s.calls++; s.at = at; say("res", at, "Where is it?", n + "?");
      add([22], s, i === start ? T[0] : i === 2 ? `Now the info desk rings ${mk}, the owner of the van. Same question.` : `So the info desk rings the ${desk} and asks the same thing.`,
        i === start ? T[1] : `The same question goes to ${i === 1 ? "the " : ""}${code(srv[at])}, as the last answer said.`,
        i === start ? once("from " + (from === own ? "own" : from === top ? "top" : "root"), { q: { e: "Who does the desk ring first?", c: "Which server is asked first?" }, opts: chain.map(k => ({ e: names[k], c: srv[k] })), a: i, why: { e: T[2], c: T[3] } }) : null);
      s.done.push(at); s.at = "res";
      if (i < 2) {
        const to = chain[i + 1]; s.cache[to] = { v: srv[to], exp: s.now + (i ? DAY : 2 * DAY) }; s.fresh = [to]; say(at, "res", i ? `Ring ${mk}` : `Ring the ${desk}`, `ask ${srv[to]}`);
        add([23, 24, 26], s, i ? `The ${desk} doesn't know where the van is, only who owns it. It gives the number of ${mk}. That goes in the notes for 1 day.` : `The head office doesn't know the van, only who looks after ${KIND[top]}. It gives the number of the ${desk}. The info desk notes it for 2 days.`,
          i ? `A second referral: ${code(srv[to])} is responsible for the names that end in ${code(own)}. Cached for ${DAY} seconds.` : `The root answers with a <b>referral</b>, not an address: ask the ${code(srv[to])}. It's cached for ${2 * DAY} seconds.`,
          i ? null : once("root says", { q: { e: "The head office picks up. What does it say?", c: "What does the root server answer?" }, opts: [{ e: `The van is at ${where(real)}`, c: `The address, ${ip(x, real)}` }, { e: `Ring the ${desk}`, c: `Ask the ${srv[top]}` }, { e: "Wait, I'll ask someone and ring you back", c: "It asks the other servers itself" }], a: 1, why: { e: `The head office only knows which desk looks after which kind of van. The info desk does all the ringing.`, c: `The root only knows who is responsible for each ending. The resolver does the asking, one server after another.` } }));
      } else {
        s.cache[n] = { v: ip(x, real), k: real, exp: s.now + ttl * 60 }; s.fresh = [n]; say(at, "res", where(real), ip(x, real));
        add([23, 24], s, `${mk} knows: "It's at ${where(real)}. Ask again after ${many(ttl, "minute")}, it may have moved." The info desk writes both things down.`, `The A record at last: ${code(ip(x, real))} with a TTL of ${ttl * 60}. The cache keeps it until ${code(`now = ${s.now + ttl * 60}`)}.`);
      }
    }
    finish([25], `You hear "${where(real)}", go there and find the van. That took ${many(s.calls, "call")}. For the next ${ttl === 1 ? "minute" : ttl + " minutes"}, the desk can answer from its note.`, `Returns ${code(ip(x, real))} after asking ${many(s.calls, "server")}. Until ${code(`now = ${s.cache[n].exp}`)} the same name costs nothing.`, srv[own], real);
  }
  const DO = { min: 60, day: DAY };

  PLAY({
    id: "net.dns",
    name: { e: "Where is the pancake van right now?", c: "A DNS resolver with a cache" },
    aim: { e: "See how DNS finds an address step by step, and why the next answer comes at once.", c: "See how a resolver finds an address, and why the next lookup is free." },
    link: { e: "You ask for a name and get a place: the IP address. The info desk is the resolver, its notes are the cache. How long a note is good is the TTL.", c: "No server knows all names, so the resolver asks down the chain: root, com or org, then the domain's own server. Each answer stays in the cache for its TTL." },
    story: { e: "Some shops are vans, and vans move. The info desk rings around until someone knows where one is, and keeps a note for later.", c: "A <b>resolver</b> turns a name into an address. It asks one server after another, and caches each answer for its TTL (time to live)." },
    task: { e: "Find out who the info desk has to ring before it can tell you the place.", c: "Find out which servers the resolver has to ask before it has the address." },
    press: { e: "Press Mill Kitchen or Owl Books, and their van drives to another place.", c: "Press ns.example.com or ns.example.org to change the address of its www record." },
    watch: { e: "What does each one answer: the place of the van, or only who to ask next?", c: "What does each server answer: the address, or only which server to ask next?" },
    got: { e: "Nobody knows every van. Each one only knows who to ask next, and only the owner knows the place. The desk's note saves calls for a while. But if the van moves in that time, the note is wrong.", c: "No server knows every name. Each one only names the next, and the domain's own server has the address. The cache saves questions until the TTL runs out. But if the address changes before that, the answer is old." },
    quiz: {
      q: { e: "Today nobody picks up at the head office. Which vans can the info desk still find?", c: "The root servers can't be reached for an hour. Which names can a resolver still look up?" },
      opts: [{ e: "Not one: every search starts at the head office", c: "Not a single one: every lookup starts at the root" }, { e: "Those that it has a good note or number for", c: "Names with an address or a server in its cache" }, { e: "Every van: the head office is only for new vans", c: "Every name: the root is only for new websites" }], a: 1,
      why: { e: "The head office is only asked when the desk has nothing better in its notes. With the number of the food desk, it can start there. It's stuck only when its notes and numbers have run out, or with a kind of van that nobody has asked for yet.", c: "The root is asked only when nothing closer is cached. With the com server in the cache, a lookup of a .com name can start there. Only an ending that isn't cached, or whose entry runs out in that hour, has to wait." },
    },
    start: { ttl: 5 },
    turn: { inp: { ttl: 1, first: "c" }, e: "Now you want books, and a note is good for only 1 minute. Who gets a call this time?", c: "Now it's www.example.org, with a TTL of only 60 s. Which servers are asked this time?" },
    inputs: [{ k: "ttl", n: { e: "A van's note is good for", c: "TTL of the A records" }, t: "range", min: 1, max: 10, fmt: (v, c) => c ? v * 60 + " s" : v + " min" }],
    tries: [
      { n: { e: "Notes good for 1 minute", c: "TTL of 60 s" }, inp: { ttl: 1 } },
      { n: { e: "Notes good for 10 minutes", c: "TTL of 600 s" }, inp: { ttl: 10 } },
    ],
    hint: { e: "Press Mill Kitchen or Owl Books in the picture and their van drives somewhere else. Under their name you see where it really is.", c: "Press ns.example.com or ns.example.org to change the address of its www record. The real address is under its name." },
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
    run({ ttl, first = "a" }, add) {
      const s = { now: 0, cache: {}, moved: { a: 0, b: 0, c: 0 }, log: [], sent: 0, asked: {}, x: "a", calls: 0, done: [], got: null, at: null, msg: null, mv: null, fresh: [] };
      add([4, 5], s, `You want ${X[first].s.toLowerCase()}, but the van could be anywhere. The info desk has just opened, so it has no notes yet.`, `A new resolver: the clock is at 0 and the cache is empty. You want the address of <code>${X[first].n}</code>.`);
      look(s, first, ttl, add); s.now += DO.min; look(s, first, ttl, add, true);
      return s.log;
    },
    acts: s => [
      { k: "a", n: { e: "Find pancakes", c: "Look up www.\u200bexample.com" }, ic: "search" },
      { k: "b", n: { e: "Find soup", c: "Look up shop.\u200bexample.com" }, ic: "search", more: true },
      { k: "c", n: { e: "Find books", c: "Look up www.\u200bexample.org" }, ic: "search", more: true },
      { k: "min", n: { e: "Wait 1 minute", c: "Wait 60 s" }, ic: "clock" },
      { k: "day", n: { e: "Wait 1 day", c: "Wait 1 day" }, ic: "moon", more: true },
      { k: "mva", n: { e: "Pancake van moves", c: "Change www.\u200bexample.com" }, ic: "shuffle", off: s.moved.a >= 5 },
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
      const held = good(s, q.n); s.moved[x]++; s.mv = { x, t: s.now, held }; s.at = q.own; s.x = x;
      const to = SPOTS[x][s.moved[x]];
      add(null, s, `The ${q.v} drives to ${to}. ${OWNER[q.own]} knows, because it's their van. Nobody rings the info desk about it.`, `The A record of ${code(q.n)} is now ${code(ip(x, s.moved[x]))} on ${code("ns." + q.own)}. No message goes to any resolver.`);
    },
    tap: (k, s) => s.moved[k.slice(2)] < 5 ? { act: k } : null,
    draw(s, { code: C }) {
      const L = { dev: ["You", "your device"], res: ["Info desk", "resolver"], root: ["Head office", "root"], com: ["Food desk", "com server"], org: ["Book desk", "org server"], "example.com": ["Mill Kitchen", "ns.example.com"], "example.org": ["Owl Books", "ns.example.org"] };
      const talk = s.msg ? [s.msg.a, s.msg.b] : [], left = k => { const t = s.cache[k].exp - s.now; return (C ? String(Math.max(0, t)) : t <= 0 ? "run out" : t < 3600 ? t / 60 + " min" : t % DAY ? Math.floor(t / 3600) + " h" : many(t / DAY, "day")).replace(/ /g, "\u00a0"); };
      const item = (k, v, ip) => ({ v, k, sub: (ip ? ip + ", " : "") + left(k), cls: !good(s, k) ? "dim" : s.fresh.includes(k) ? "seen" : "" });
      const vans = Object.values(X).filter(q => q.n in s.cache), nums = ["com", "example.com", "org", "example.org"].filter(k => k in s.cache);
      const d = Math.floor(s.now / DAY), m = Math.floor(s.now % DAY / 60), q = X[s.x], note = s.cache[q.n], ok = good(s, q.n);
      return [
        { t: "graph", h: 294, mw: 500, alt: C ? "The resolver and the servers it can ask" : "The info desk and everyone it can ring",
          nodes: Object.entries(NODE).map(([k, [x, y]]) => { const y0 = k === "example.com" ? "a" : k === "example.org" ? "c" : ""; return { k, x, y, pic: PIC[k][C ? 1 : 0], pw: 38, lab: SIDE[k], v: L[k][C ? 1 : 0], cls: k === "dev" && s.got ? (s.got.old ? "bad" : "ok") : k === s.at ? "on" : s.done.includes(k) ? "seen" : "", sub: y0 ? (C ? "www is " + ip(y0, s.moved[y0]) : `${X[y0].s.toLowerCase()}: ${SPOTS[y0][s.moved[y0]]}`) : undefined, tap: y0 && s.moved[y0] < 5 ? "mv" + y0 : undefined, lbl: C ? `Change the address of ${X[y0 || "a"].n}` : `${OWNER[k]}: move the ${X[y0 || "a"].v}` }; }).concat({ k: "note", x: 208, y: 118, pic: C ? "memory" : "notebook", pw: 30, lab: "right", v: note ? C ? note.v : SPOTS[s.x][note.k] : C ? "not cached" : "no note", sub: note ? ok ? left(q.n) + (C ? " s left" : " left") : C ? "expired" : "run out" : "", cls: !ok ? "dim" : s.got && !s.calls ? s.got.old ? "bad" : "on" : s.fresh.includes(q.n) ? "on" : "seen" }),
          edges: Object.keys(NODE).filter(k => k !== "res").map(k => ({ a: "res", b: k, cls: talk.includes(k) ? "on" : s.done.includes(k) ? "seen" : "" })).concat({ a: "res", b: "note", cls: ok ? "seen" : "" }),
          msgs: s.msg ? [{ k: s.msg.k, a: s.msg.a, b: s.msg.b, v: C ? s.msg.c : s.msg.e, cls: s.msg.cls, stop: s.msg.b in OWNER ? .75 : s.msg.a in OWNER ? .33 : .5 }] : [] },
        { t: "vars", items: C ? [["now", s.now], ["servers asked", s.calls]] : [["Day " + (d + 1), `${9 + Math.floor(m / 60) }:${String(m % 60).padStart(2, "0")}`], ["Calls for this question", s.calls]] },
        { t: "list", more: true, kind: "plain", half: true, cap: C ? "Cache: addresses, seconds left" : "Notes about vans, and time left", items: vans.map(q => item(q.n, C ? q.n : `${q.s}: ${SPOTS[Object.keys(X).find(z => X[z] === q)][s.cache[q.n].k]}`, C && s.cache[q.n].v)), empty: C ? "nothing yet" : "no notes yet" },
        { t: "list", more: true, kind: "plain", half: true, cap: C ? "Cache: servers to ask, seconds left" : "Phone numbers noted, and time left", items: nums.map(k => item(k, C ? s.cache[k].v : OWNER[k] || cap1(DESK[k]))), empty: C ? "nothing yet" : "no numbers yet" },
      ];
    },
    goals: [
      { n: { e: "Get sent to an old place. Then get the right one for the same van, without it moving again", c: "Get a stale answer. Then get the right one for the same name, with no other change" }, ok: x => { const L = x.s.log, z = L[L.length - 1]; return !!z && !z.old && L.some(o => o.old && o.x === z.x && o.ver === z.ver); }, by: { inp: { ttl: 2 }, acts: ["mva", "a", "min", "min", "a"] },
        hint: { e: "The desk trusts a note that is still good, and it can't know that the van has moved.", c: "An entry is trusted until it expires, even if the address has changed." }, how: { e: "It moves the van while the note is still good, so you're sent to the old place. After 2 minutes the note has run out, so the desk asks Mill Kitchen again.", c: "It changes the address while the old one is cached, so the answer is stale. After 120 s the entry has expired, so the resolver asks again." } },
      { n: { e: "Get an answer for which the desk makes exactly 2 calls", c: "Get an answer for which exactly 2 servers are asked" }, ok: x => x.s.log.some(o => o.calls === 2), by: { acts: ["day", "a"] },
        hint: { e: "The numbers run out too: Mill Kitchen's after 1 day, the food desk's after 2 days.", c: "The cached servers expire too: ns.example.com after 1 day, the com server after 2." }, how: { e: "It waits 1 day. Mill Kitchen's number has run out, but the food desk's hasn't. So the desk rings the food desk and then Mill Kitchen: 2 calls.", c: "It waits 1 day. ns.example.com has expired, but the com server hasn't. So two servers are asked: com, then ns.example.com." } },
      { n: { e: "Let a van move while its note is still good, and hear its new place within 1 minute", c: "Change an address while it is cached, and get the new one within 60 s" }, ok: x => x.s.log.some(o => o.soon), by: { inp: { ttl: 1 }, acts: ["mva", "min", "a"] },
        hint: { e: "How long is the desk sent to the old place? Look at \"A van's note is good for\".", c: "How long can the old address stay in the cache? Look at the TTL." }, how: { e: "It makes notes good for only 1 minute. The van moves, 1 minute later the old note has run out, and the desk asks Mill Kitchen again.", c: "It sets the TTL to 60 s. The address changes, 60 s later the old entry has expired, and the resolver asks again." } },
    ],
    think: ["When nobody can know everything, let each one know <b>who to ask next</b>. Head office, desk, owner: each keeps a short list.", "Any saved copy raises one question: <b>how long may it be wrong?</b> The time you give it is the answer.", "A long time means fewer questions but slow changes, a short time the opposite. Before a planned move, shorten it early: old copies still run on the old time."],
    life: ["Every time you open a website, your device needs its address first. Most of the time the answer comes from a cache.", "A website moves to a new server, and some people still reach the old one for a while: their resolver holds the old address.", "Many big websites give different people different addresses for the same name, to send each to a server near them."],
    map: [["You", "Your device (its stub resolver)"], ["The info desk", "The <code>Resolver</code>: your provider's, or a public one"], ["The head office", "A root server"], ["The food desk", "The top-level server for <code>.com</code>"], ["Mill Kitchen, the owner", "The domain's own (authoritative) server"], ["\"Ring them, they know more\"", "A referral (NS record)"], ["The place of the van", "The IP address (A record)"], ["How long a note is good", "TTL, from which <code>expires_at</code> is worked out"]],
    limit: "There is more than one set of notes: browsers, phones and thousands of resolvers each keep their own, so a change reaches people at different moments. How long the next servers are kept, here 2 days and 1 day, is an example: each level sets its own times, and for <code>.com</code> it is often 2 days for both. Real root and top-level servers are also many machines, not one.",
    pre: R`TTL = 300
IPS = {"www.example.com": "192.0.2.10", "shop.example.com": "192.0.2.20", "www.example.org": "192.0.2.30"}
def ask(server, name):
    domain = name.split(".", 1)[1]
    top = domain.split(".")[1]
    if server == "root": return "NS", top, top + " server", 172800
    if server == top + " server": return "NS", domain, "ns." + domain, 86400
    assert server == "ns." + domain
    return "A", name, IPS[name], TTL`,
    py({ ttl, first = "a" }, acts) {
      const mv = { a: 0, c: 0 }, L = [`TTL = ${ttl * 60}`, "r = Resolver()", "RESULT = []"];
      for (const k of [first, "min", first, ...acts]) L.push(X[k] ? `RESULT.append([r.now, "${X[k].n}", *r.lookup("${X[k].n}")])` : DO[k] ? `r.now += ${DO[k]}` : `IPS["${X[k.slice(2)].n}"] = "${ip(k.slice(2), ++mv[k.slice(2)])}"`);
      return L.join("\n");
    },
    out: R => R.steps[R.steps.length - 1].s.log.map(o => [o.t, X[o.x].n, o.ip, o.src]),
  });
})();
}
// ==== net.internet ====
// The internet: a message cut into numbered packets, routers that only know the next stop, and links that fail on the way.
(() => {
  const POS = { you: [24, 118], A: [94, 118], B: [146, 52], C: [146, 184], D: [214, 52], E: [214, 184], G: [266, 118], ben: [336, 118] };
  const TOWN = { you: "You", A: "Ash", B: "Bay", C: "Cole", D: "Dale", E: "Elm", G: "Glen", ben: "Ben" };
  const ROADS = ["you-A", "A-B", "A-C", "B-C", "B-D", "C-E", "D-G", "E-G", "G-ben"], ORDER = Object.keys(POS);
  const near = (open, n) => open.map(e => e.split("-")).filter(e => e.includes(n)).map(e => e[0] === n ? e[1] : e[0]).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  const far = open => { const d = { ben: 0 }, q = ["ben"]; while (q.length) { const n = q.shift(); for (const m of near(open, n)) if (!(m in d)) { d[m] = d[n] + 1; q.push(m); } } return d; };
  const nextHop = (open, here) => { const d = far(open), L = near(open, here).filter(n => n in d); return L.length ? L.reduce((a, b) => d[b] < d[a] ? b : a) : null; };
  const isOpen = (open, a, b) => open.includes(a + "-" + b) || open.includes(b + "-" + a);
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), C = t => `<code>${t}</code>`;
  const cardsOf = msg => { const L = [...msg], P = []; for (let i = 0; i < L.length; i += 4) P.push(L.slice(i, i + 4).join("")); return P; };
  const SRC = R`# next_hop(links, here): the neighbour that is fewest links
# away from "ben", or None if there is no way at all
def send(msg, links, cut, when):
    parts = [msg[i:i + 4] for i in range(0, len(msg), 4)]
    n, known, clock, tries = len(parts), links, 0, 0
    to_send, on_way, got = list(range(n)), {}, {}
    while len(got) < n and tries < 3:
        clock += 1
        if clock == when:
            links = links - cut
        if to_send:
            on_way[to_send.pop(0)] = "you"
        for seq, here in list(on_way.items()):
            there = next_hop(known, here)
            if (here, there) not in links:
                del on_way[seq]    # lost
            elif there == "ben":
                got[seq] = parts[seq]
                del on_way[seq]
            else:
                on_way[seq] = there
        known = links    # the routers tell each other
        if not to_send and not on_way:    # no reply for some
            to_send = [s for s in range(n) if s not in got]
            tries += 1
    return list(got), "".join(got[s] for s in sorted(got))`;
  const LN = SRC.split("\n"), at = t => LN.findIndex(l => l.includes(t)) + 1;
  const L = { parts: at("parts = ["), known: at("known, clock"), start: at("to_send, on_way"), clock: at("clock += 1"), cut: at("links = links - cut"), post: at("on_way[to_send"), hop: at("there = next_hop"), lost: at("# lost"), got: at("got[seq] = parts"), move: at("on_way[seq] = there"), tell: at("known = links "), again: at("to_send = [s"), tries: at("tries += 1"), ret: at("return list") };

  PLAY({
    id: "net.internet",
    name: { e: "How does a letter find its way when nobody is in charge?", c: "Packets, routers and a broken link" },
    aim: { e: "See how data gets through a network that nobody is in charge of, even when a road closes.", c: "See how packets reach their goal when a link fails and no router knows the whole path." },
    link: { e: "The cards are packets, the offices are routers, and Ben's address is the IP address. Offices only pass cards on. That all of it arrives is up to you and Ben: the two ends.", c: "Routers only look up the next hop and pass packets on. The two ends do the rest: TCP sends again what's lost and sorts by sequence number." },
    story: { e: "You write to Ben, but the post only takes small cards. So your letter is cut into numbered cards, and offices pass them on.", c: "A message is cut into numbered <b>packets</b>. Every router only looks up the next hop. What if a link fails on the way?" },
    task: { e: "Find out how each card gets to Ben, and what happens when one gets lost.", c: "Find out how each packet gets to <code>ben</code>, and what happens when one is lost." },
    press: { e: "Press a road to close it while your cards are on their way. Press it again to leave it open.", c: "Press a link to make it fail while packets are on their way. Press it again to repair it." },
    watch: { e: "The next stop at each office. What happens to it when a road closes?", c: "The next hop at each router. What happens to it when a link fails?" },
    got: { e: "Nobody plans the whole way: each office only picks the next stop. So cards can go round a closed road, as long as another way is open. The numbers tell you which card to send again, and tell Ben the order.", c: "Every router only looks up the next hop, so packets can go round a broken link while another path is open. The two ends do the rest: TCP sends again what is missing, and <code>seq</code> gives back the order." },
    quiz: {
      q: { e: "A new road opens, and it makes the way to Ben shorter. What has to change so that your next cards use it?", c: "A new link makes the path to <code>ben</code> shorter. What has to change so that the next packets use it?" },
      opts: [{ e: "The route that you write on each card", c: "The path in the header of each packet" }, { e: "The lists in the offices", c: "The routing tables in the routers" }, { e: "The plan of the head office", c: "The plan of the central computer" }], a: 1,
      why: { e: "A card says where it has to go, not how to get there. Every office picks the next stop from its own list. As soon as the lists change, the next card takes the new road.", c: "A packet carries an address, not a path. Every router picks the next hop from its own table. As soon as the tables change, the next packet takes the new link, and the sender doesn't have to know." },
    },
    start: { msg: "Lunch at 1?", cuts: ["D-G"], when: 4 },
    restart: true,
    turn: { inp: { msg: "Happy birthday!", cuts: ["B-D"], when: 3 }, e: "Another letter, and now the road from Bay to Dale closes. Which card gets lost? Where do the others go?", c: "Another message, and this time the link B-D fails. Which packet is lost, and how do the others get through?" },
    inputs: [
      { k: "msg", n: { e: "Your letter", c: "msg" }, t: "text", max: 24 },
      { k: "when", n: { e: "The road closes in hour", c: "The link fails at clock" }, t: "range", min: 1, max: 9 },
    ],
    check: ({ msg }) => !msg.trim() ? "Write at least one word to Ben." : [...msg].length > 24 ? "24 letters at most, please." : "",
    tries: [
      { n: { e: "No road closes", c: "No link fails" }, inp: { msg: "Meet me at the lake!", cuts: [], when: 4 } },
      { n: { e: "Your only road closes", c: "The only link home fails" }, inp: { msg: "Meet me at the lake!", cuts: ["you-A"], when: 3 } },
    ],
    random(r) { const M = ["Meet me at the lake!", "The key is under the pot", "Bring the blue tent", "Happy birthday, Ben", "Lunch at one?"], n = Math.floor(r() * 3), p = ROADS.slice(), cuts = []; while (cuts.length < n) cuts.push(p.splice(Math.floor(r() * p.length), 1)[0]); return { msg: M[Math.floor(r() * M.length)], cuts: ROADS.filter(x => cuts.includes(x)), when: 1 + Math.floor(r() * 8) }; },
    hint: { e: "Press a road to close it in that hour, and again to leave it open. You can close more than one.", c: "Press a link to make it fail at that time, and again to repair it. More than one can fail." },
    code: SRC,
    run({ msg, cuts, when }, add) {
      const parts = cardsOf(msg), n = parts.length, no = q => q + 1, cards = X => `card${X.length > 1 ? "s" : ""} ${and(X.map(no))}`, seqs = X => and(X.map(q => C(q)));
      let open = ROADS.slice(), known = open, clock = 0, tries = 0, toSend = parts.map((_, i) => i), way = [], calm = 0;
      let again0 = 0; const got = [], was = [], asked = {}, turned = [], all = ROADS.slice();
      const once = (k, q) => asked[k] ? null : (asked[k] = 1, q);
      const S = (moves, x) => ({ clock, moves, way: way.map(w => w[0]), got, lost: was, table: Object.fromEntries(ORDER.slice(1, 7).map(k => [k, nextHop(known, k)])), closed: ROADS.filter(e => !open.includes(e)), sorted: false, ...x });
      add([L.parts, L.known, L.start], S([]), `Your letter needs ${n} ${n === 1 ? "card" : "cards"}. At each office you see its own list: just the next stop towards Ben.${cuts.length ? ` The dashed road${cuts.length > 1 ? "s" : ""} will close in ${when >= n + far(all).you ? `hour ${when}` : when === 1 ? "the next step" : `${when} steps`}.` : ""}`, `${n} ${n === 1 ? "packet" : "packets"}. Each router has a small routing table: the next hop towards ${C("ben")}. No router knows the whole way.${cuts.length ? ` The dashed link${cuts.length > 1 ? "s" : ""} will fail at clock ${when}.` : ""}`);
      while (got.length < n && tries < 3) {
        clock++; const lines = [L.clock], hit = l => { if (!lines.includes(l)) lines.push(l); }, before = known, moves = [], lost = [], noWay = [], turn = [], came = [];
        const falls = clock === when && cuts.length > 0; if (falls) open = open.filter(e => !cuts.includes(e)); if (clock === when) hit(L.cut);
        const posted = toSend.length ? toSend[0] : null; if (toSend.length) { way.push([toSend.shift(), "you"]); hit(L.post); }
        for (const w of way.slice()) {
          const [q, here] = w, to = nextHop(known, here); hit(L.hop);
          if (to && to !== nextHop(all, here) && !turned.includes(here)) { turn.push([q, here, to]); turned.push(here); }
          if (!to || !isOpen(open, here, to)) { way.splice(way.indexOf(w), 1); was.push(q); hit(L.lost); (to ? lost : noWay).push([q, here, to]); if (to) moves.push([q, here, to, 1]); }
          else if (to === "ben") { way.splice(way.indexOf(w), 1); got.push(q); if (was.includes(q)) was.splice(was.indexOf(q), 1); came.push(q); hit(L.got); moves.push([q, here, to, 0]); }
          else { way[way.indexOf(w)] = [q, to]; hit(L.move); moves.push([q, here, to, 0]); }
        }
        const changed = falls ? ORDER.slice(1, 7).filter(k => nextHop(open, k) !== nextHop(before, k)) : [];
        known = open; hit(L.tell);
        const roads = cuts.map(e => "from " + e.split("-").map(k => k === "you" ? "your house" : TOWN[k]).join(" to ")), links = cuts.map(e => C(e));
        let e, c, ask = null;
        if (falls) {
          const l = lost.map(x => x[0]), many = roads.length > 1, home = lost.every(x => x[1] === "you");
          e = `${roads.length > 3 ? `${roads.length} roads` : `The road${many ? "s" : ""} ${and(roads)}`} close${many ? "" : "s"}${l.length ? ` while ${cards(l)} ${l.length > 1 ? "are" : "is"} still on ${!many ? "it" : l.length > 1 ? "them" : "one of them"}, so the card${l.length > 1 ? "s are" : " is"} lost.` : "."} ${!changed.length ? `The offices tell each other, but no list changes: no office was sending cards to Ben that way.` : `Each office passes the news to the next, and ${changed.length === 1 ? `the list of ${TOWN[changed[0]]} changes` : "lists change"}.`}`;
          c = `${links.length > 1 ? "Links" : "Link"} ${and(links)} fail${many ? "" : "s"}.${l.length ? ` ${home ? "Your computer" : "The routers"} didn't know yet and used ${many ? "them" : "it"}: packet${l.length > 1 ? "s" : ""} ${seqs(l)} ${l.length > 1 ? "are" : "is"} lost.` : ` No packet was on ${many ? "them" : "it"}.`} ${home ? "The routers" : "They"} exchange routes now${changed.length ? `, and the next hop of ${and(changed.map(C))} changes` : ", but every next hop stays the same"}.`;
        } else if (lost.length || noWay.length) {
          const l = lost.concat(noWay), x = l[0], from = and([...new Set(l.map(y => y[1] === "you" ? "your house" : TOWN[y[1]]))]).replace(" and ", " or ");
          e = `There is no way left from ${from} to Ben, so ${cards(l.map(y => y[0]))} can't go on. ${x[1] === "you" ? `As long as the ${cuts.length > 1 ? "roads are" : "road is"} closed, nothing you post gets through.` : "The office throws a card away when its list is empty."}`;
          c = `${C("next_hop")} gives ${C("None")}: no route to host. ${[l.filter(y => y[1] !== "you"), l.filter(y => y[1] === "you")].map((X, i) => X.length ? `${i ? "P" : `The router${new Set(X.map(y => y[1])).size > 1 ? "s drop" : " drops"} p`}acket${X.length > 1 ? "s" : ""} ${seqs(X.map(y => y[0]))}${i ? " can't even leave" : ""}.` : "").filter(Boolean).join(" ")} Nobody repairs it on the way; that is left to the two ends.`;
        } else if (turn.length) {
          const [q, here, to] = turn[0], b = far(all)[to] > far(all)[here];
          e = `Card ${no(q)} takes another way. The list of ${TOWN[here]} now says ${TOWN[to]}, ${b ? "even though the card came from there: going back is the shortest way that is still open" : "so the card doesn't need to know that a road is closed"}.`;
          c = `Packet ${C(q)} is rerouted: ${C(`next_hop(known, "${here}")`)} is now ${C(to)}. The packet itself didn't change, only the table did.`;
          ask = once("turn", { q: { e: `Card ${no(q)} is at ${TOWN[here]}, and the way it was on is blocked further ahead. What happens to it?`, c: `Packet ${q} is at router ${here}, and the path it was on is broken. What happens to it?` }, opts: [{ e: "It waits there until the way is free again", c: "It waits until the link is back" }, { e: `${TOWN[here]} sends it to ${TOWN[to]}`, c: `${here} forwards it to ${to}` }, { e: "It goes home and you choose a new way", c: "The sender works out a new route for it" }], a: 1, why: { e: `A card has no fixed way. Every office decides again, with the list it has right now.`, c: `A packet has no fixed path. Each router decides hop by hop, with the table it has at that moment.` } });
        } else if (came.length) {
          const early = parts.map((_, i) => i).filter(i => i < Math.min(...came) && !got.includes(i)), left = n - got.length;
          e = `${came.length > 1 ? "Cards" : "Card"} ${and(came.map(no))} ${came.length > 1 ? "arrive" : "arrives"}, and Ben sends back a short "got it". ${early.length ? `But ${cards(early)} ${early.length > 1 ? "were" : "was"} posted earlier and ${early.length > 1 ? "aren't" : "isn't"} here yet.` : left ? "Ben can't read the whole letter yet." : came.length > 1 ? "Those were the last ones missing." : "That was the last one missing."}`;
          c = `${came.length > 1 ? "Packets" : "Packet"} ${seqs(came)} ${came.length > 1 ? "reach" : "reaches"} ${C("ben")}, who confirms (an ACK). ${early.length ? `${early.length > 1 ? "Packets" : "Packet"} ${seqs(early)} ${early.length > 1 ? "were" : "was"} sent first and ${early.length > 1 ? "are" : "is"} still missing, so TCP holds later data back.` : left ? `${left} packet${left > 1 ? "s are" : " is"} still missing. The program can already have the part that is in order.` : `Now ${C("got")} is complete.`}`;
        } else if (tries && posted !== null) {
          e = `You post card ${no(posted)} again. The offices don't know that it's a second one: to them it's just a card for Ben.`; c = `Packet ${C(posted)} is sent once more. Routers don't remember packets, so to them it's nothing special.`;
        } else if (tries) {
          const [q, here, to] = moves[0];
          e = here === "A" ? `${TOWN[here]}'s list knows about the closed road by now, so card ${no(q)} goes to ${TOWN[to]} at once.` : to === "G" ? `Card ${no(q)} is at ${TOWN[here]} by now, and ${TOWN[here]} sends it on to Glen. From there, only one stop is left: Ben.` : `At ${TOWN[here]}, the same small question: who is next? The list says ${TOWN[to]}, so card ${no(q)} goes there.`;
          c = here === "A" ? `The table of ${C(here)} is up to date now, so packet ${C(q)} takes the working path from the start.` : `Packet ${C(q)}: ${C(`next_hop(known, "${here}")`)} is ${C(to)}. Every router repeats the same small lookup.`;
        } else {
          const T = [
            [`You post card 1. It carries Ben's address and its number. Ash is the only office near you, so it goes there.`, `Packet ${C(0)} leaves with the address of ${C("ben")} and its sequence number. Home has one link, so it goes to router ${C("A")}, your provider.`],
            [`Ash looks at the address and at its list: next stop ${TOWN[nextHop(before, "A")] || "none"}. The list doesn't say what comes after that, and it doesn't have to.`, `${C("A")} looks up the destination: next hop ${C(nextHop(before, "A"))}. It forwards the packet and forgets it.`],
            [`Each card travels on its own. You don't wait for card 1 to arrive before you post the next one.`, `Several packets share the network at once. No line is reserved for you, as it was in old phone calls: this is <b>packet switching</b>.`],
            [`Every card on its way moves one stop closer. No office plans ahead, and it works because each list points towards Ben.`, `Each packet moves one hop, decided by the router it is in. Hop by hop is enough, because every table points towards ${C("ben")}.`],
            [`The cards go on, one stop in every hour. Nobody on the way follows them: only you and Ben can notice that one is missing.`, `One hop for each packet. Routers don't check if a packet arrives. Only the two ends care about that.`],
          ][clock === 1 ? 0 : clock === 2 ? 1 : clock === 3 && n > 1 ? 2 : calm++ ? 4 : 3]; [e, c] = T;
          if (clock === 2 && way.length) ask = once("who", { q: { e: "Card 1 is at Ash. Who has worked out its whole way to Ben?", c: "Packet 0 is at router A. Who has worked out its whole path?" }, opts: [{ e: "You did, before posting it", c: "Your computer, before sending" }, { e: "A head office that sees all roads", c: "A central computer of the internet" }, { e: "Nobody has", c: "Nobody has" }], a: 2, why: { e: "Every office only picks the next stop. There is no head office that could break down or be asked.", c: "Each router only knows a next hop. The internet has no central control, which is why it survives broken parts." } });
        }
        const stuck = noWay.length && noWay[0][1] === "you" && !turn.length;
        const quiet = tries && posted === null && !falls && !lost.length && !noWay.length && !turn.length && !came.length && moves.every(m => m[1] !== "A" && m[2] !== "G");   // nothing new: one more stop on the way
        if (!quiet && (!stuck || once("stuck", 1))) add(lines, S(moves), e, c, ask);
        if (!toSend.length && !way.length) {
          toSend = parts.map((_, i) => i).filter(i => !got.includes(i)); tries++; again0 = again0 || toSend.length;
          const deaf = got.length > 0 && !("you" in far(open)), them = toSend.length > 1;   // no way is left: no answer gets back either
          if (toSend.length && tries < 3) add([L.again, L.tries], S([], { again: toSend }), deaf ? `${tries > 1 ? "You tried again, but still nothing gets through" : "Nothing gets through now"}, not even a "got it" from Ben. C${cards(toSend).slice(1)} never arrived, so ${them ? "they have" : "it has"} to go again.` : `${tries > 1 ? "You tried again, but still" : "You've waited long enough:"} ${tries > 1 ? "you have no" : "no"} "got it" for ${cards(toSend)}. So you write ${toSend.length > 1 ? "them" : "it"} again${got.length ? `, and only ${toSend.length > 1 ? "those" : "that one"}` : ""}.`, deaf ? `Packet${them ? "s" : ""} ${seqs(toSend)} ${them ? "aren't" : "isn't"} in ${C("got")}, so ${them ? "they go" : "it goes"} back into ${C("to_send")}. No path is left, so no ACK gets back now either. A real sender repeats whatever isn't confirmed.` : `No confirmation for packet${toSend.length > 1 ? "s" : ""} ${seqs(toSend)}, so ${toSend.length > 1 ? "they go" : "it goes"} back into ${C("to_send")}. This is what <b>TCP</b> adds: the sender keeps a copy and sends again.`,
            got.length && !deaf ? once("again", { q: { e: `Everything has had time to arrive, but Ben has only ${got.length} of ${n} cards. What do you do?`, c: `Time is up and ${got.length} of ${n} packets are confirmed. What does TCP send?` }, opts: [{ e: `Write ${cards(toSend)} again`, c: `Only packet${toSend.length > 1 ? "s" : ""} ${and(toSend)}` }, { e: "Write the whole letter again", c: "The whole message again" }, { e: "Nothing, a lost card stays lost", c: "Nothing, lost data stays lost" }], a: 0, why: { e: "Every card has a number, so you know exactly which one is missing. That's one good reason to cut a letter into cards.", c: "Sequence numbers show exactly what is missing. A small packet is cheap to repeat, a whole film would not be." } }) : null);
        }
      }
      const right = got.slice().sort((a, b) => a - b), whole = got.length === n, late = cuts.length && clock < when, mixed = got.some((q, i) => q !== right[i]), text = right.map(q => parts[q]).join(""), raw = got.map(q => parts[q]).join("");
      add(L.ret, S([], { sorted: true }), whole ? `Ben ${mixed ? "puts the cards in order by their numbers" : "has every card, already in the right order,"} and reads "${esc(text)}". ${late ? `Every card was there before hour ${when}, so the closed road${cuts.length > 1 ? "s" : ""} came too late to matter.` : cuts.length ? again0 ? `A road was closed and ${again0 > 1 ? `${again0} cards were` : "a card was"} lost, but the letter is complete.` : turned.length ? "A road was closed, but the cards found another way." : "A road was closed, but no card needed it." : "No office knew the whole way, and it still worked."}` : `After three tries you give up. ${got.length ? `Ben has ${got.length} of ${n} cards, which isn't the whole letter.` : "Ben never hears from you."} With no open way left, sending again doesn't help.`,
        whole ? `${C("sorted(got)")} puts the packets in order: "${esc(text)}". ${mixed ? "The network mixed them up, the numbers repaired it." : "They were already in order this time, but nobody promised that."} ${late ? `Everything was there before clock ${when}, so the failed link didn't matter.` : again0 ? "The lost data was sent again, so nothing is missing." : "No router knew the whole path."}` : `Three tries without success: a real program gets an error such as "connection timed out".${got.length ? " What arrived isn't passed off as the whole message." : ""} Without a path, sending again doesn't help.`,
        whole && mixed && raw !== text ? { q: { e: `The cards came as ${got.map(no).join(", ")}. What does Ben end up reading?`, c: `The packets arrived as ${got.join(", ")}. What does the program at Ben's end get?` }, opts: [`"${raw}"`, `"${text}"`], a: 1, why: { e: "The numbers on the cards say where each piece belongs. When it arrived doesn't matter.", c: "TCP sorts by sequence number before it hands anything over. Different paths can't scramble the message." } } : null);
      return [got, text];
    },
    draw(s, { inp, code }) {
      const parts = cardsOf(inp.msg), lab = q => code ? q : q + 1, on = s.moves.filter(m => !m[3]).map(m => m[2]), G = {};
      for (const [q, a, b, x] of s.moves) { const k = a + "-" + b; (G[k] = G[k] || { a, b, x, L: [] }).L.push(lab(q)); }
      const st = q => s.got.includes(q) ? "seen" : s.way.includes(q) ? "wait" : s.lost.includes(q) ? "bad" : "";
      return [
        { t: "graph", h: 238, mw: 480, can: code ? "Press a link to make it fail" : "Press a road to close it", alt: code ? "Your computer, six routers and Ben's computer" : "Your house, six sorting offices and Ben's house",
          nodes: ORDER.map(k => { const [x, y] = POS[k], end = k === "you" || k === "ben"; return { k, x, y, pw: end ? 40 : 36, pic: code ? end ? "laptop" : "router" : end ? "house" : "post", lab: k === "B" || k === "D" ? "top" : k === "G" ? "left" : undefined, v: code ? k : TOWN[k], cls: k === "ben" && s.sorted ? (s.got.length === parts.length ? "ok" : "bad") : on.includes(k) ? "on" : "", sub: end ? undefined : s.table[k] ? "to " + (code ? s.table[k] : TOWN[s.table[k]]) : code ? "no route" : "no way" }; }),
          edges: ROADS.map(e => { const [a, b] = e.split("-"), shut = s.closed.includes(e), plan = inp.cuts.includes(e); return { a, b, tap: e, v: shut ? "x" : undefined, cls: shut ? "bad" : plan ? "wait" : "", lbl: `${TOWN[a]} to ${TOWN[b]}: ${plan ? "will close, press to leave it open" : "open, press to close it"}` }; }),
          msgs: Object.values(G).map(g => ({ k: `${s.clock}-${g.a}-${g.b}`, a: g.a, b: g.b, v: g.L.join(", "), cls: g.x ? "bad" : g.b === "ben" ? "ok" : "", stop: g.x ? .5 : g.a === "A" && g.b === "C" ? .3 : .66 })) },
        { t: "vars", more: true, items: [[code ? "clock" : "Hour", s.clock], [code ? "links fail" : inp.cuts.length > 1 ? "Roads close" : "Road closes", inp.cuts.length ? (code ? "at clock " : "in hour ") + inp.when : "never"]] },
        { t: "cells", more: s.got.length > 0, cap: code ? "The packets: data and seq" : "Your letter, cut into numbered cards", items: parts.map((v, q) => ({ k: q, v, sub: st(q) === "bad" ? "lost" : lab(q), cls: st(q) })) },
        { t: "cells", more: !s.got.length, cap: s.sorted ? (code ? "sorted(got): put in order by seq" : "Ben puts them in order by number") : code ? "got, in the order they arrive" : "Ben's cards, in the order they come", items: (s.sorted ? s.got.slice().sort((a, b) => a - b) : s.got).map(q => ({ k: q, v: parts[q], sub: lab(q), cls: s.sorted ? "ok" : "" })), empty: code ? "{}" : "nothing yet" },
      ];
    },
    tap(k, s, inp) { inp.cuts = ROADS.filter(e => e === k ? !inp.cuts.includes(e) : inp.cuts.includes(e)); return { inp }; },
    goals: [
      { n: { e: "Close 2 roads so that no card at all reaches Ben, but leave your own road and Ben's open", c: "Let 2 links fail so that nothing arrives. Not the link at you or at ben" }, ok: x => x.end && x.inp.cuts.length === 2 && !x.inp.cuts.some(e => e === "you-A" || e === "G-ben") && !x.result[0].length, by: { inp: { msg: "Meet me at the lake!", cuts: ["D-G", "E-G"], when: 3 } },
        hint: { e: "Every card has to pass through Glen at the end. Which two roads lead there?", c: "Every packet passes G at the end. Which two links lead there?" }, how: { e: "It closes both roads that lead to Glen. Every way to Ben goes through Glen, so the lists are empty and no card gets there, however often you post it.", c: "It cuts D-G and E-G. Every path to ben goes through G, so next_hop gives None and no packet gets there, however often it's sent." } },
      { n: { e: "Get the cards to Ben in a mixed order without losing a single one", c: "Get packets out of order without losing a single one" }, ok: x => x.end && !x.steps.some(s => s.s.lost.length) && x.result[0].some((q, i) => q !== i), by: { inp: { msg: "Meet me at the lake!", cuts: ["D-G"], when: 3 } },
        hint: { e: "If a road closes ahead of a card, that card has to go back and round. The next ones don't.", c: "If a link fails ahead of a packet, it has to go back and round. The next ones don't." }, how: { e: "It closes the road from Dale to Glen in hour 3, before any card is on it. Card 1 has to turn back at Dale, so cards 2 and 3, which go by Cole, get to Ben first.", c: "It cuts D-G at clock 3, before any packet is on it. Packet 0 has to turn back at D, so packets 1 and 2, which go by C, arrive first." } },
      { n: { e: "Close a road and still get every card there in order, with nothing lost", c: "Let a link fail that this message never notices" }, ok: x => x.end && x.inp.cuts.length > 0 && x.s.clock >= x.inp.when && !x.steps.some(s => s.s.lost.length) && x.result[0].length === cardsOf(x.inp.msg).length && x.result[0].every((q, i) => q === i), by: { inp: { msg: "Meet me at the lake!", cuts: ["C-E"], when: 2 } },
        hint: { e: "Your cards only use one of the two ways. Which road do they never take?", c: "The packets only use one of the two paths. Which link do they never take?" }, how: { e: "It closes the road from Cole to Elm. All your cards go by Bay and Dale, so none is on that road and none has to take another way.", c: "It cuts C-E. All packets go by B and D, so none is lost on it and none has to take another path." } },
    ],
    think: ["When something is too big or the way is unsafe, <b>cut it into numbered pieces</b>. A lost piece is cheap to repeat, and the numbers give back the order.", "Big systems often work because each part knows only its <b>next step</b>. Ask what each part really has to know.", "Let the network be simple and forgetful, and let the <b>two ends</b> check that everything arrived."],
    life: ["A photo you send crosses your Wi-Fi, your provider and several other networks as many small packets, up to about 1,500 bytes each.", "Sea cables between countries do get damaged. Traffic then goes round over other cables, often a little slower.", "In a video call, a late packet is often left out instead of sent again: an old picture is no use any more."],
    map: [["A numbered card", "A packet with its <code>seq</code>"], ["Ben's address on it", "The destination IP address"], ["A sorting office", "A router"], ["A road", "A link: copper, fibre or radio"], ["The office's list", "The routing table: <code>next_hop</code>"], ["Offices passing on the news", "Networks exchanging routes (BGP between them)"], ["\"Got it\"", "An acknowledgement (ACK)"], ["Writing a lost card again", "TCP sending again"]],
    limit: "This is a small model. Real packets take thousandths of a second, not hours, and news of a broken link can take seconds or minutes to spread. When nothing breaks, the packets of one connection usually do follow the same way. Real TCP sends a missing packet again as soon as it suspects a loss, not at the very end. Your own computer only knows its router, so it would still send a packet when the way is blocked further on. Ben's \"got it\" isn't drawn: it travels back in packets of its own, and those can get lost too.",
    pre: `ORDER = ${JSON.stringify(ORDER)}
ROADS = ${JSON.stringify(ROADS)}
def both(roads): return {p for r in roads for a, b in [r.split("-")] for p in ((a, b), (b, a))}
def next_hop(links, here):
    dist, queue = {"ben": 0}, ["ben"]
    for n in queue:
        for m in ORDER:
            if (n, m) in links and m not in dist: dist[m] = dist[n] + 1; queue.append(m)
    near = [m for m in ORDER if (here, m) in links and m in dist]
    return min(near, key=dist.get) if near else None`,
    py: ({ msg, cuts, when }) => `send(${JSON.stringify(msg)}, both(ROADS), both(${JSON.stringify(cuts)}), ${when})`,
  });
})();
// ==== net.url ====
{
// Pressing Enter: number, call, pass, order. Break a stage to see its error, come again to see what the caches save.
(() => {
  const HOST = "shop.example.com", K = ["dns", "tcp", "tls", "http"], C = t => `<code>${t}</code>`;
  const X = {   // the four stages, and what goes wrong in each
    dns: { e: "Number", c: "DNS", pic: "book", bad: ["not listed", "name gone"], brk: "The shop's name disappears from the number service.", brkc: `The DNS record of ${C(HOST)} is deleted.`, fix: "The shop is listed again.", fixc: "The DNS record is back.", h: ["The number can't be found", "This site can't be reached"], err: ["", "DNS_PROBE_FINISHED_NXDOMAIN"] },
    tcp: { e: "Call", c: "TCP", pic: "call", bad: ["nobody there", "server off"], fix: "Someone is at the shop's phone again.", fixc: "The server is running again.", h: ["It rings and rings. Nobody picks up", "This site can't be reached"], err: ["", "ERR_CONNECTION_TIMED_OUT"] },
    tls: { e: "Pass", c: "TLS", pic: "idcard", bad: ["too old", "cert expired"], brk: "The shop forgets to renew its pass, so it's out of date now.", brkc: "The server's certificate expires.", fix: "The shop has a new pass.", fixc: "The server has a new certificate.", h: ["The pass is out of date. Is it really them?", "Your connection is not private"], err: ["", "NET::ERR_CERT_DATE_INVALID"] },
    http: { e: "Order", c: "HTTP", pic: "cook", bad: ["cook is ill", "crashes"], brk: "The cook falls ill. The phone still works.", brkc: "The program on the server has a bug now. The connection part still works.", fix: "The cook is back.", fixc: "The bug is fixed.", h: ["\"Sorry, we can't cook today\"", "This page isn't working"], err: ["", "HTTP ERROR 500"] },
  };
  const DISH = { a: { e: "soup", p: "/soup", html: "soup.html", img: "soup.jpg", x: "bread" }, b: { e: "pie", p: "/pie", html: "pie.html", img: "pie.jpg", x: "cream" } };
  const SRC = R`# each call marked (*) is one round trip: there and back
class Browser:
    def __init__(self):
        self.ips, self.open, self.files = {}, set(), {}

    def connect(self, host):
        if host not in self.ips:
            self.ips[host] = dns_lookup(host)    # (*)
        tcp_connect(self.ips[host], 443)    # (*)
        tls_handshake(host)    # (*) checks certificate
        self.open.add(host)

    def get(self, host, paths):
        new = [p for p in paths if p not in self.files]
        if new and host not in self.open:
            self.connect(host)
        if new:
            self.files.update(http_get(host, new))    # (*)
        return [self.files[p] for p in paths]

    def load(self, url):
        u = urlsplit(url)    # scheme, host, path, fragment
        html = self.get(u.hostname, [u.path])[0]
        self.get(u.hostname, links_in(html))
        return html    # now it can be drawn`;
  const LN = SRC.split("\n"), at = (...t) => t.map(x => LN.findIndex(l => l.includes(x)) + 1);
  const times = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const L = { split: "u = urlsplit", new: "new = [", if: "if new and", con: "self.connect(host)", known: "if host not in self.ips", dns: "dns_lookup(host)", tcp: "tcp_connect(", tls: "tls_handshake(", open: "self.open.add", if2: "if new:", http: "http_get(host", ret: "return [self", html: "html = self.get", links: "links_in(html)", done: "return html" };
  const ln = (...k) => at(...k.map(x => L[x]));

  // one page, following Browser.load() line by line
  function load(s, w, inp, add, first) {
    const D = DISH[w], url = `https://${HOST}${D.p}`, once = (k, q) => s.asked[k] ? null : (s.asked[k] = 1, q), ms = () => s.trips * inp.rtt;
    const need = p => !s.files.includes(p), ip = s.ip, line = s.open, full = !need(D.p) && !need(D.img);
    const stop = full ? null : [!line && !ip && !s.up.dns && "dns", !line && !s.up.tcp && "tcp", !line && !s.up.tls && "tls", !s.up.http && "http"].find(Boolean) || null, down = K.filter(k => !s.up[k]);
    const last = (s.log.filter(l => l[2]).pop() || [])[2]; Object.assign(s, { w, trips: 0, now: null, done: [], skip: [], msgs: [], out: null });
    let ask = null;
    if (!first && down.length) ask = once("down " + down.join() + (full ? "full" : line ? "line" : ip ? "ip" : ""), { q: { e: `${down.map(k => X[k].e).join(" and ")}: something is broken there. You want ${D.e} now. How far do you get?`, c: `${down.map(k => X[k].c).join(" and ")} ${down.length > 1 ? "are" : "is"} broken. You open ${D.p}. How far does it get?` },
      opts: down.map(k => ({ e: `It stops at: ${X[k].e}`, c: `It stops at ${X[k].c}` })).concat({ e: "All the way", c: "The page loads" }), a: stop ? down.indexOf(stop) : down.length,
      why: stop ? { e: `${X[stop].e} is the first broken thing you really need. ${full ? "" : line ? "The line is still open, so everything before that is skipped." : ip && stop !== "dns" ? "You already have the number, so that part is skipped." : stop === "http" ? "Everything before it still works." : "Nothing after it can start."}`, c: `${X[stop].c} is the first broken stage this load needs. ${line ? "The open connection skips all stages before it." : ip && stop !== "dns" ? "The IP address is cached, so DNS is skipped." : stop === "http" ? "The stages before it still work." : "Later stages never start."}` }
        : { e: full ? "It's all in your fridge. You don't need the shop at all." : line ? "The line is still open and already checked, so the broken part isn't needed." : "You wrote the number down last time, so you don't need the number service.", c: full ? "Every file is in the HTTP cache, so nothing goes over the network." : line ? "The open connection is used again. The broken stage isn't needed." : "The IP address is still in the cache, so DNS isn't asked." } });
    else if (!first && !full) ask = once(line ? "line" : ip ? "ip" : "none", line ? { q: { e: `Now you want ${D.e}. Last time you had to ask ${times(last, "time")} and wait. How often this time?`, c: `The next page of the same site: ${D.p}. The last one took ${times(last, "round trip")}. And this one?` }, opts: [last > 2 ? String(last) : "5", "2", "0"], a: 1, why: { e: "The number is known, the line is open and the pass is checked. Only the order is left: the dish, then what goes with it.", c: "DNS, TCP and TLS are all skipped, because the connection is still open. Left are the HTML and its files." } }
      : ip ? { q: { e: "Your last call is over. Which part can you still skip?", c: "The connection is closed. Which stage can the browser still skip?" }, opts: [{ e: "Asking for the number", c: "DNS" }, { e: "Checking the pass", c: "TLS" }, { e: "None, it all starts again", c: "None of them" }], a: 0, why: { e: "The number is in your notes. But it's a new call, so you check again who picks up.", c: "The IP address is still cached. TCP and TLS belong to one connection, so a new one needs both again." } } : null);
    add(ln("split", "new"), s, first ? `First you look at home: no ${D.e} in the fridge, no open call and no number. So you need all four steps.` : full ? `You want ${D.e}. You look in the fridge first, and it's all there.` : `You want ${D.e}. You look at home first: ${!need(D.p) ? `the ${D.e} is there but the ${D.x} is missing` : "not in the fridge"}${line ? ". But the line to the shop is still open." : ip ? ". But the number is in your notes." : ", and no number either."}`,
      `${first ? `The URL is cut into parts: scheme ${C("https")}, host ${C(HOST)}, path ${C(D.p)}. A part after # would stay in the browser.` : `Host ${C(HOST)}, path ${C(D.p)}.`} Then the browser looks in its own caches: ${full ? "every file is there." : `${!need(D.p) ? "the HTML is there, but not the picture" : "the page isn't there"}${line ? ", but a connection is open" : ip ? ", but the IP address is" : first ? ", and no address either" : ", nor is the address"}.`}`, ask);
    const go = (k, q, a, aCls) => { s.now = k; s.msgs.push({ a: 0, b: k === "dns" ? 1 : 2, ...q, st: k, k: s.sent++ }); if (a) { s.msgs.push({ a: k === "dns" ? 1 : 2, b: 0, ...a, st: k, cls: aCls, k: s.sent++ }); s.trips++; } };
    const fail = (k, lines, e, c) => { s.out = k; s.now = null; s.log.push([w, k, s.trips]); if (!s.errs.includes(k)) s.errs.push(k); add(lines, s, e, c); };
    const got = k => { s.done.push(k); };
    if (need(D.p) || need(D.img)) {
      if (!line) {
        const pre = need(D.p) ? ["split", "new", "if", "con", "known"] : ["new", "if", "con", "known"];
        if (ip) { s.skip.push("dns"); }
        else {
          if (!s.up.dns) { go("dns", { v: HOST + "?" }, { v: "no such name" }, "bad"); return fail("dns", ln("known", "dns"), "The number service has never heard of this shop. Without a number you can't even try to call, so it's over at the first step.", `${C("dns_lookup")} fails: the name doesn't exist (NXDOMAIN). Without an IP address no packet can be sent to the server at all.`); }
          go("dns", { v: HOST + "?" }, { v: "192.0.2.10" }); s.ip = true; got("dns");
          add(ln("known", "dns"), s, "You only know the shop's name, and a phone needs a number. The number service tells you, and you write it down.", `Computers are reached by IP address, not by name. ${C("dns_lookup")} asks a resolver, and the answer goes into ${C("self.ips")}.`,
            first ? once("first", { q: { e: "You know the shop's name. What do you need before you can call?", c: `The browser knows ${HOST}. What must it do before it can connect?` }, opts: [{ e: "To see the shop's pass", c: "Check the certificate" }, { e: "To say what you want", c: "Send GET " + D.p }, { e: "The shop's number", c: "Find the IP address" }], a: 2, why: { e: "You can't call a name. Everything else needs a call, and a call needs a number.", c: "A packet needs a destination address. The other steps all need a connection to that address." } }) : null);
        }
        if (!s.up.tcp) { go("tcp", { v: "SYN", ve: "ring, ring", stop: .7 }); return fail("tcp", s.skip.includes("dns") ? ln("known", "tcp") : ln("tcp"), "The number is right, but nobody picks up. Silence tells you nothing, so you wait a while and then give up.", `No answer to the SYN. ${C("tcp_connect")} waits, tries again and ends with a timeout. DNS was fine: a name can exist while its server is off.`); }
        go("tcp", { v: "SYN", ve: "ring, ring" }, { v: "SYN-ACK", ve: "Hello?" }); got("tcp");
        add(s.skip.includes("dns") ? ln("known", "tcp") : ln("tcp"), s, `${s.skip.includes("dns") ? "The number is in your notes, so you call at once. " : "You make a video call, and somebody says hello. "}Now both sides know that the line works. But who is that at the other end?`, `${s.skip.includes("dns") ? "The address comes from the cache, so DNS is skipped. " : ""}The TCP handshake: SYN there, SYN-ACK back, and the browser's ACK goes out together with what follows. Port 443 is the one for HTTPS.`);
        if (!s.up.tls) { go("tls", { v: "ClientHello", ve: "Show me your pass" }, { v: "expired certificate", ve: "a pass from last year" }, "bad"); return fail("tls", ln("tls"), "The pass is out of date. It may be the real shop or someone pretending, and you can't tell. So you don't order anything.", `The certificate has expired, so ${C("tls_handshake")} fails. The browser stops <b>before</b> it sends the path, your cookies or a password.`); }
        go("tls", { v: "ClientHello", ve: "Show me your pass" }, { v: "certificate, keys", ve: "a pass with a stamp" }); got("tls"); s.open = true;
        add(ln("tls", "open"), s, "They hold up a pass with an official stamp, and it's still valid. Now you also agree on a secret code, so nobody on the line can listen in.", `The certificate is signed by an authority the browser trusts, and it's valid for this name. Both sides agree on keys, and from here on all requests and answers are encrypted. TLS 1.3 needs one round trip.`,
          first ? once("tls", { q: { e: "Somebody picked up. Do you order right away?", c: "The TCP connection is open. Is GET sent now?" }, opts: [{ e: "Yes, the line is open", c: "Yes, the connection is ready" }, { e: "No, first they prove who they are", c: "No, the TLS handshake comes first" }], a: 1, why: { e: "Anyone could have picked up. You wouldn't give your card number to a stranger.", c: "https means TLS before HTTP. Otherwise a stranger in between could read and change everything." } }) : null);
      } else s.skip.push("dns", "tcp", "tls");
      if (!s.up.http) { go("http", { v: "GET " + (need(D.p) ? D.p : D.img), ve: `one ${need(D.p) ? D.e : D.x}, please` }, { v: "500 Server Error", ve: "Sorry, we can't" }, "bad"); return fail("http", line ? ln("new", "if2", "http") : ln("if2", "http"), "The shop picked up, showed its pass and understood you. But it can't make the food today. This time the answer itself is bad news.", `The server answers with status 500. So DNS, TCP and TLS all worked: a status code always means that you reached a server.`); }
      if (need(D.p)) {
        go("http", { v: "GET " + D.p, ve: `one ${D.e}, please` }, { v: "200 OK, HTML", ve: `the ${D.e}, and a note` }); s.files.push(D.p);
        add((line ? ln("new", "if2", "http") : ln("if2", "http")).concat(ln("ret")), s, `${line ? "You're still on the phone, so you just say what you want. " : "Only now do you order. "}The ${D.e} comes with a note: "It's best with ${D.x}. Ask us for that too."`, `${line ? "The connection is open already, so the request goes out at once. " : "Only now the request goes out, already encrypted. "}The answer: status 200 and the HTML. On a big site, a load balancer, programs and a database may have worked on it.`);
      }
      go("http", { v: "GET " + D.img, ve: `and the ${D.x}, please` }, { v: "200 OK, picture", ve: `the ${D.x}` }); s.files.push(D.img); got("http");
      add(ln("links", "new", "if2", "http", "ret"), s, `So you order the ${D.x} as well, on the same call. No new number, call or pass this time. There's plenty of both, so the rest goes in the fridge.`, `The HTML names a file it needs, so the browser sends another GET on the <b>same</b> connection. Real pages often need dozens, many of them asked for at the same time. All are kept in ${C("self.files")}.`,
        first ? once("html", { q: { e: `The ${D.e} is here. Is the meal complete?`, c: "The HTML has arrived. Is the page complete?" }, opts: [{ e: "No, the note asks for something more", c: "No, the HTML names more files" }, { e: "Yes, that was the order", c: "Yes, the server has sent the page" }], a: 0, why: { e: `The note only says that ${D.x} belongs to it. You have to ask for it yourself.`, c: "The HTML holds the text and names other files, such as pictures, CSS and JavaScript. The browser has to ask for each of them." } }) : null);
    }
    s.now = null; s.out = "ok"; s.log.push([w, "ok", s.trips]); if (down.length) s.lucky = { down, trips: s.trips, w };
        add(s.trips ? ln("done") : ln("html", "links", "done"), s, s.trips ? `You asked ${times(s.trips, "time")} and waited for each answer: ${ms() / 10} seconds.${s.trips < 5 ? " What you had kept saved the rest." : first ? " Next time you need less: you still have the number, the open call and some food." : ""}` : `You eat ${D.e} without calling anyone. ${down.length ? "You didn't even notice that something is broken." : "The fastest question is the one you don't ask."}`,
      s.trips ? `${times(s.trips, "round trip")} × ${inp.rtt} ms = ${ms()} ms of waiting for the network. The browser turns HTML and CSS into a layout and paints it.${first ? " The address, the connection and the files are kept for the next page." : ""}` : `0 round trips: every file came from the HTTP cache. ${down.length ? "The broken stage was never needed." : "That's why sites let browsers keep files."}`);
  }

  PLAY({
    id: "net.url",
    name: { e: "What has to happen before a new shop brings you soup?", c: "From Enter to the finished page" },
    aim: { e: "See what happens between Enter and the finished page, and why each step needs the one before.", c: "See the four stages of loading a page, and why each needs the one before." },
    link: { e: "The shop is the website. Getting its number is DNS, the call is TCP, the pass and secret code are TLS, the order is HTTP. What you keep at home is the browser's cache.", c: "DNS finds the address, TCP opens the connection, TLS checks who it is and encrypts, HTTP fetches the files. An error belongs to one of these stages." },
    story: { e: "You want soup from a shop you've never called. That takes four steps, and each one needs the step before it.", c: "You type <code>https://shop.example.com/soup</code> and press Enter. Four stages follow, and each one needs the stage before it." },
    task: { e: "Find out what has to happen before the soup is on your table, and in which order.", c: "Find out which stages a page needs, in which order, and what each one costs." },
    press: { e: "Press one of the four steps to break it, and again to repair it. Then order something.", c: "Press one of the four stages to break it, and again to repair it. Then open a page." },
    watch: { e: "What you have at home after each step. What could it save you next time?", c: "What the browser keeps after each stage. What could it save next time?" },
    got: { e: "Each step needs the one before it: no call without the number, no order before you've seen the pass. What you keep, such as the number, the open line and the food, saves you steps next time.", c: "DNS gives the address, TCP the connection, TLS the proof and the keys, HTTP the page. Each stage needs the one before it. A cached address, an open connection and kept files let the next page skip stages." },
    quiz: {
      q: { e: "The number service gives you a wrong number, and a stranger picks up. At which step do you find out?", c: "A false DNS answer sends the browser to a stranger's server. Which stage finds out?" },
      opts: [{ e: "At the number: it doesn't look right", c: "DNS: the address doesn't look right" }, { e: "At the order: they bring the wrong food", c: "HTTP: the wrong page comes back" }, { e: "At the pass: it isn't the shop's", c: "TLS: the certificate doesn't fit" }], a: 2,
      why: { e: "A number doesn't tell you who will pick up, and a stranger can say hello too. But they can't show this shop's pass with the official stamp. That's why you check it before you order.", c: "An address doesn't tell you who is there, and any server can answer a SYN. But the stranger has no valid certificate for this name, so the browser stops before it sends the request." },
    },
    start: { rtt: 80 },
    turn: { inp: { rtt: 80, noted: true }, e: "Now you want pie, and the number is in your notes already. Then you order soup too. Which steps can you skip?", c: "Now /pie, and the IP address is cached. Then you open /soup. Which stages are skipped each time?" },
    inputs: [{ k: "rtt", n: { e: "Each question and its answer take", c: "One round trip" }, t: "range", min: 10, max: 300, step: 10, fmt: (v, c) => c ? v + " ms" : v / 10 + " s" }],
    tries: [
      { n: { e: "Quick answers", c: "A server nearby" }, inp: { rtt: 10 } },
      { n: { e: "Slow answers", c: "A server far away" }, inp: { rtt: 250 } },
    ],
    hint: { e: "Press Number, Call, Pass or Order to break that step, and again to repair it. Then order something.", c: "Press DNS, TCP, TLS or HTTP to break that stage, and again to repair it. Then open a page." },
    code: SRC,
    run(inp, add) {
      const s = { up: { dns: true, tcp: true, tls: true, http: true }, ip: false, open: false, files: [], w: "a", trips: 0, now: null, done: [], skip: [], msgs: [], out: null, sent: 0, asked: {}, log: [], errs: [], lucky: null };
      if (inp.noted) { s.ip = true; add(null, s, `You have called this shop before. That call is over and the fridge is empty, but the number is still in your notes.`, `You were on this site before. The connection is closed and no file is kept, but ${C("self.ips")} still has the address.`); load(s, "b", inp, add); load(s, "a", inp, add); } else load(s, "a", inp, add, true); return s.log;
    },
    acts: s => [
      { k: "a", n: { e: "Order soup", c: "Open /soup" }, ic: "search" },
      { k: "b", n: { e: "Order pie", c: "Open /pie" }, ic: "search" },
      { k: "hang", n: { e: "Hang up", c: "Close TCP" }, ic: "phone", off: !s.open },
      { k: "eat", n: { e: "Empty fridge", c: "Clear files" }, ic: "trash", off: !s.files.length, more: true },
      { k: "new", n: { e: "Forget all", c: "Clear all" }, ic: "reset", off: !s.ip && !s.open && !s.files.length, more: true },
    ],
    act(s, key, add, inp) {
      if (DISH[key]) return load(s, key, inp, add);
      Object.assign(s, { trips: 0, now: null, done: [], skip: [], msgs: [], out: null });
      if (key === "hang") { s.open = false; return add(null, s, "You hang up. The number stays in your notes, but the next call starts with \"Hello?\" and a pass again.", `The connection is closed, as happens after a while without traffic. ${C("self.open")} is empty, ${C("self.ips")} still has the address.`); }
      if (key === "eat") { s.files = []; return add(null, s, "The fridge is empty. Next time you have to order again, but you still know the number.", `${C("self.files")} is empty, as if you had cleared the browser's cached files. The address${s.open ? " and the open connection are" : " is"} still there.`); }
      if (key === "new") { Object.assign(s, { ip: false, open: false, files: [] }); return add(null, s, "Fridge empty, line closed, note with the number gone. You're a complete stranger again.", "All caches are empty and no connection is open, as on a new device. The next load needs every stage."); }
      const x = X[key]; s.up[key] = !s.up[key];
      if (s.up[key]) return add(null, s, `${x.fix} The next order will tell.`, `${x.fixc} Open a page to see it.`);
      if (key === "tcp") { const cut = s.open; s.open = false; return add(null, s, `Everyone leaves the shop, so nobody answers the phone${cut ? ", and your open call is cut off" : ""}. Will you notice? Order something.`, `The server is switched off${cut ? ", which also ends the open connection" : ""}. Open a page and see if you notice.`); }
      const saves = key === "dns" ? s.ip || s.open : key === "tls" && s.open;
      add(null, s, `${x.brk} ${saves ? "Do you still need that step? Order something to find out." : "Order something to see what happens."}`, `${x.brkc} ${saves ? "Does the browser still need that stage? Open a page." : "Open a page to see the error."}`);
    },
    tap: k => ({ act: k }),
    draw(s, { inp, code }) {
      const msgs = s.msgs.map(m => ({ ...m, cls: m.cls || (m.st === s.now ? "on" : ""), v: !code && m.ve ? m.ve : !code && m.v === HOST + "?" ? "number of the shop?" : !code && m.v === "192.0.2.10" ? "it's 555 0142" : !code && m.v === "no such name" ? "never heard of it" : m.v }));
      msgs.length = 10;   // always room for the longest exchange, so that the buttons below stay where they are
      const D = DISH[s.w], all = s.files.includes(D.img), half = s.files.includes(D.p) && s.msgs.length ? (code ? all ? "The text and the picture, not drawn yet" : "The text, but no picture yet" : `${D.e === "soup" ? "Soup" : "Pie"}${all ? " and " + D.x : `, but no ${D.x} yet`}`) : "Nothing yet", v = code ? 1 : 0, err = s.out && s.out !== "ok" ? X[s.out] : null;
      const mood = s.out === "ok" ? "ok" : err ? "bad" : "", shown = s.out === "ok" ? (code ? `${HOST}${D.p}: the page with its picture` : `${D.e === "soup" ? "Soup" : "Pie"} with ${D.x}. Enjoy!`) : err ? err.h[v] + (code ? `: ${err.err[1]}` : "") : s.done.includes("tls") || s.skip.includes("tls") ? half : "Nothing yet";
      const food = s.files.filter(f => f !== D.p || s.files.includes(D.img)).map(f => Object.values(DISH).map(d => d.p === f ? d.e : d.img === f ? d.x : "").join(""));   // the dish is still on the table until you have all of it
      const state = k => s.out === k ? X[k].bad[v] : s.now === k ? "now" : s.skip.includes(k) ? "skip" : s.done.includes(k) ? "done" : s.up[k] ? "works" : X[k].bad[v];
      return [
        { t: "cells", cap: code ? "Four stages, one after the other" : "Four steps, one after the other", items: K.map(k => ({ k, pic: code ? undefined : X[k].pic, v: X[k][code ? "c" : "e"], sub: state(k), tap: k, lbl: `${X[k][code ? "c" : "e"]}: ${s.up[k] ? "press to break it" : "broken, press to repair it"}`, cls: !s.up[k] ? "bad" : s.now === k ? "on" : s.done.includes(k) ? "seen" : s.skip.includes(k) ? "dim" : "" })) },
        code ? { t: "text", more: !err, cap: "The browser shows", cls: mood, v: shown } : { t: "lines", more: !err, prose: true, cap: err ? "What you get instead of food" : "On your table", items: [{ k: "t", pic: err ? err.pic : "plate", v: shown, cls: mood }] },
        code ? { t: "vars", more: !!err, items: [["round trips", `${s.trips} × ${inp.rtt} ms`], ["IP cached", s.ip ? "yes" : "no"], ["connection", s.open ? "open" : s.now === "tcp" ? "TCP only" : "none"], ["files", s.files.length]] }
          : { t: "cells", more: !!err, cap: "What you have at home", items: [["notebook", "Notes", s.ip ? "555 0142" : "no number", s.ip], ["phone", "Line", s.open ? "open" : s.now === "tcp" ? "who is it?" : "closed", s.open], ["fridge", "Fridge", food.join(", ") || "empty", food.length]].map(([pic, v, sub, have]) => ({ k: v, pic, v, sub, cls: have ? "seen" : "" })) },
        { t: "seq", more: true, rh: 23, mw: 500, cap: code ? undefined : `What you say and hear: ${times(s.trips, "question")} so far`, alt: code ? "Requests and answers of this page" : "What you say and what you hear", who: code ? ["browser", "resolver", "server"] : ["You", "Numbers", "Shop"], msgs },
      ];
    },
    goals: [
      { n: { e: "Get a dish while nobody is at the shop", c: "Load a page while the server is off" }, ok: x => !!x.s.lucky && x.s.lucky.down.includes("tcp") && x.s.out === "ok", by: { acts: ["tcp", "a"] },
        hint: { e: "Look in your fridge. What can you eat without calling anyone?", c: "Which page can be shown from the cache alone?" }, how: { e: "Everybody leaves the shop, but soup and bread are still in your fridge. So you can eat them without a call, and you don't even notice.", c: "The server goes off, but /soup and its picture are in the HTTP cache. So no request is needed, and the browser doesn't even notice." } },
      { n: { e: "Make a new call and get a dish while the shop's name is missing from the number service", c: "Open a new connection and load a page while DNS is broken" }, ok: x => !!x.s.lucky && x.s.lucky.down.includes("dns") && x.s.lucky.trips >= 3 && x.s.out === "ok", by: { acts: ["dns", "hang", "b"] },
        hint: { e: "You ask the number service only if the number isn't in your notes.", c: "DNS is only asked if the address isn't cached." }, how: { e: "The shop's name disappears, then you hang up and order pie. You wrote the number down the first time, so you can call again without the service.", c: "It deletes the DNS record, closes the connection and opens /pie. The address is still cached, so only TCP, TLS and HTTP are needed." } },
      { n: { e: "Collect all four kinds of bad news", c: "See all four kinds of error" }, ok: x => x.s.errs.length === 4, by: { acts: ["new", "dns", "a", "dns", "tcp", "a", "tcp", "tls", "a", "tls", "http", "a"] },
        hint: { e: "Something you still have at home hides a broken step. So begin with nothing: \"Forget all\".", c: "Caches hide a broken stage. So begin with empty ones: \"Clear all\"." }, how: { e: "It forgets everything first. Then it breaks one step at a time, orders soup and repairs it. With nothing at home you need all four steps, so each one shows its bad news.", c: "It clears all caches first. Then it breaks one stage at a time, opens /soup and repairs it. Without caches every stage is needed, so each error shows up." } },
    ],
    think: ["An error tells you <b>how far it got</b>. A page that says 500 means that name, connection and certificate all worked.", "Ask at every step: <b>do I have this already?</b> Kept files, an open connection and a noted address each save a trip.", "In an interview, first give the whole chain in one breath. Then go deeper into the step they ask about."],
    life: ["The first page of a website is often the slowest. The next ones reuse the connection and the files.", "Some websites open without internet: your browser kept the files from last time.", "A phone abroad may need longer for every page, even with fast internet, because each round trip is longer.", "\"Your connection is not private\" often means that somebody forgot to renew a certificate. It's still right not to type a password there."],
    map: [["The number service", "DNS: name to IP address"], ["Ringing until someone says hello", "The TCP handshake, on port 443"], ["The pass with a stamp and a date", "The certificate, checked in the TLS handshake"], ["The order and the dish", "The HTTP request and the HTML"], ["Bread or cream, named in the note", "Pictures, CSS and JavaScript named in the HTML"], ["Notes, open line, fridge", "DNS cache, open connection, HTTP cache"], ["One question and its answer", "One round trip"]],
    limit: "This is a model with one resolver, one server and the same time for every round trip. A real browser also checks other things, such as how long a kept file may be used, and a server needs time to think. HTTP/3 works without TCP: it opens the connection and checks the certificate in one step. The error names are the ones Chrome uses; other browsers word them differently.",
    pre: `from urllib.parse import urlsplit
PAGES = {"/soup": "soup.jpg", "/pie": "pie.jpg"}
UP, TRIPS = {k: True for k in ("dns", "tcp", "tls", "http")}, [0]
def trip(k):
    if k == "tcp" and not UP[k]: raise OSError(k)
    TRIPS[0] += 1
    if not UP[k]: raise OSError(k)
def dns_lookup(host): trip("dns"); return "192.0.2.10"
def tcp_connect(ip, port): trip("tcp")
def tls_handshake(host): trip("tls")
def http_get(host, paths): trip("http"); return {p: PAGES.get(p, "") for p in paths}
def links_in(html): return [html]`,
    py(inp, acts) {
      const Q = ["b = Browser()", "RESULT = []", `HOST = "${HOST}"`, "def visit(w, url):", "    TRIPS[0] = 0", "    try: b.load(url); r = 'ok'", "    except OSError as e: r = str(e)", "    RESULT.append([w, r, TRIPS[0]])", "UP.update({k: True for k in UP})"];
      if (inp.noted) Q.push(`b.ips[HOST] = "192.0.2.10"`);
      for (const k of [...(inp.noted ? ["b", "a"] : ["a"]), ...acts]) Q.push(DISH[k] ? `visit("${k}", "https://${HOST}${DISH[k].p}")` : k === "hang" ? "b.open.clear()" : k === "eat" ? "b.files.clear()" : k === "new" ? "b.open.clear(); b.files.clear(); b.ips.clear()" : `UP["${k}"] = not UP["${k}"]` + (k === "tcp" ? `\nif not UP["tcp"]: b.open.clear()` : ""));
      return Q.join("\n");
    },
    out: R => R.steps[R.steps.length - 1].s.log,
  });
})();
}
// ==== net.osi ====
// Layers: a message gets one wrapping per layer, and every device on the way opens only as many as it needs.
(() => {
  const C = t => `<code>${t}</code>`, GOOD = { mac: "02:00:00:00:00:01", ip: "203.0.113.10", port: 443 }, BAD = { mac: "02:00:00:00:00:99", ip: "203.0.113.99", port: 444 }, NEXT = "02:00:00:00:00:02";
  const ASK = { cart: { c: "GET /cart", e: "Where is my order?" }, photo: { c: "GET /img/cat", e: "A photo of the kite, please" }, none: { c: "GET /nope", e: "A trip to the moon" } };
  const W = {   // the four labels, from the outside in
    mac: { e: "Bag tag", c: "MAC", stop: 1, who: ["The loader", "The switch"] }, ip: { e: "Street", c: "IP", stop: 2, who: ["The depot", "The router"] },
    port: { e: "Room", c: "Port", stop: 3, who: ["The front desk", "The balancer"] }, req: { e: "Question", c: "Request", stop: 4, who: ["Ben or Cleo", "The server"] },
  }, LAYERS = Object.keys(W);
  const SRC = R`def send(request, port, ip, mac):
    segment = {"src": 51514, "port": port, "data": request}
    packet = {"ip": ip, "ttl": 64, "data": segment}
    return {"mac": mac, "data": packet}    # a frame

def switch(frame):
    return frame["mac"] in CABLES    # layer 2

def router(frame):
    packet = frame["data"]    # the old frame is gone
    next_mac = ROUTES.get(packet["ip"])    # layer 3
    if next_mac:
        packet["ttl"] -= 1
        return {"mac": next_mac, "data": packet}

def balancer(frame, level):
    segment = frame["data"]["data"]
    if segment["port"] != 443:    # layer 4
        return None    # nobody listens there
    if level == 7 and segment["data"].startswith("GET /img"):
        return "srv 2"
    return ["srv 1", "srv 2"][segment["src"] % 2]

def server(frame):
    request = frame["data"]["data"]["data"]    # layer 7
    return PAGES.get(request, "404 Not Found")`;
  const LN = SRC.split("\n"), at = (...t) => t.map(x => LN.findIndex(l => l.includes(x)) + 1);
  const size = n => n + " bytes", POS = { you: [32, 60], sw: [106, 60], ro: [180, 60], lb: [250, 60], s1: [326, 26], s2: [326, 94] }, SPOT = { you: [26, 60], sw: [97, 60], ro: [168, 60], lb: [242, 60], s1: [324, 24], s2: [324, 94] };

  PLAY({
    id: "net.osi",
    name: { e: "Who reads what on a letter's way to the toy shop?", c: "Layers: wrapping, reading, unwrapping" },
    aim: { e: "See why a message is wrapped in layers, and who reads which one on the way.", c: "See how each layer adds its header, and which device reads which one." },
    link: { e: "Each wrapping is a layer. The letter is HTTP (layer 7), the envelope with the room is TCP (4), the one with the street is IP (3), and the bag for the next stop is layer 2.", c: "Layer 7 is the request, 4 adds ports, 3 IP addresses, 2 MAC addresses. Each layer wraps what comes from above, and a device looks only as deep as it has to." },
    story: { e: "Your question goes into an envelope, that into a bigger one, and that into a bag. Each has a label for somebody else.", c: "Each layer puts its header around the data from the layer above. Each device reads only the headers that it needs." },
    task: { e: "Find out who reads which label, and who leaves the rest closed.", c: "Find out which device reads which header on the way to the server." },
    press: { e: "Press the bag, an envelope or the letter to write it wrong, and again to correct it.", c: "Press a header or the request to make it wrong, and again to correct it." },
    watch: { e: "What is read at each stop, and what stays closed?", c: "Which header does each device read, and what does it leave alone?" },
    got: { e: "Each wrapping has its own job and its own reader. Everyone on the way reads only what they need and leaves the rest closed. That's why a wrong label is noticed only by the first one who needs it.", c: "Each layer adds its own header and doesn't look at what's inside. A switch needs the MAC address, a router the IP address, a balancer at least the port. So a wrong value shows up only at the layer that uses it." },
    quiz: {
      q: { e: "You write your question in a secret language that only Ben and Cleo know. Who can't do their job any more?", c: "HTTPS encrypts the request, and only the servers have the key. Which device can't do its job any more?" },
      opts: [{ e: "The loader, who has to choose a van", c: "A layer 4 balancer: it can't see the port" }, { e: "A front desk that sorts by question", c: "A layer 7 balancer: it can't see the path" }, { e: "The depot, which has to send it on", c: "The router: it can't see the IP address" }], a: 1,
      why: { e: "The loader needs only the tag, and the depot only the street. Both can still be read. But nobody can sort by a question that they can't read, so this desk would have to know the secret language too.", c: "HTTPS hides only what is inside the TCP segment. IP addresses and ports stay readable, so routers and layer 4 balancers work as before. To choose by path, a balancer needs the certificate and its key, and has to decrypt first." },
    },
    start: { ask: "photo", level: 4, wrong: [] },
    restart: true,
    turn: { inp: { ask: "cart", level: 4, wrong: ["port"] }, e: "Another question, and by mistake you write the wrong room on the envelope. Who notices it?", c: "Another request, and this time the port is wrong. Which device is the first to notice?" },
    inputs: [
      { k: "level", n: { e: "The front desk reads", c: "Load balancer" }, t: "pick", num: true, opts: [[4, { e: "The room number", c: "Layer 4" }], [7, { e: "The question too", c: "Layer 7" }]] },
      { k: "ask", n: { e: "Your question", c: "Request" }, t: "pick", opts: [["cart", { e: "About an order", c: "GET /cart" }], ["photo", { e: "About a photo", c: "GET /img/cat" }]] },
      { k: "wrong", n: { e: "Write it wrong", c: "Wrong value in" }, t: "many", opts: LAYERS.map(k => [k, { e: W[k].e, c: W[k].c }]) },
    ],
    tries: [
      { n: { e: "Wrong street", c: "Wrong IP address" }, inp: { ask: "photo", level: 4, wrong: ["ip"] } },
      { n: { e: "Wrong bag tag", c: "Wrong MAC address" }, inp: { ask: "cart", level: 4, wrong: ["mac"] } },
    ],
    random: r => ({ ask: r() < .5 ? "cart" : "photo", level: r() < .5 ? 4 : 7, wrong: LAYERS.filter(() => r() < .25) }),
    hint: { e: "Press the bag, an envelope or the letter to write it wrong, and again to correct it.", c: "Press a header to give it a wrong value, and again to correct it." },
    code: SRC,
    run({ ask, level, wrong }, add) {
      const bad = k => wrong.includes(k), Q = ASK[bad("req") ? "none" : ask], photo = Q === ASK.photo, who = { "srv 1": "Ben", "srv 2": "Cleo" };
      const s = { on: ["req"], at: "you", been: [], read: [], mac: bad("mac") ? BAD.mac : GOOD.mac, ip: bad("ip") ? BAD.ip : GOOD.ip, port: bad("port") ? BAD.port : GOOD.port, q: Q, ttl: 64, hop: 0, srv: null, end: null };
      const go = (to, x) => { s.been.push(s.at); s.at = to; Object.assign(s, x); }, first = LAYERS.find(bad);
      const fail = (lines, e, c, q) => { s.end = "bad"; add(lines, s, e, c, q); };
      add(null, s, `You write your question to Fern Toys. On its own it can't travel: nobody on the way would know where to take it.`, `The browser has a request, ${C(Q.c)}. That's layer 7, the application: it says <b>what</b> you want, and nothing about how to get there.`);
      s.on.unshift("port"); s.read = ["port"];
      add(at("segment = {"), s, `The first envelope says which room, because a big building has many. It's a label for the people inside, not for the driver.`, `Layer 4, transport: TCP adds port numbers, so the data reaches the right <b>program</b> on the machine. The result is a segment.`);
      s.on.unshift("ip"); s.read = ["ip"];
      add(at("packet = {"), s, `The second envelope says which house. It will stay on for the whole journey, however many stops there are.`, `Layer 3, network: IP adds the address of the <b>machine</b> at the far end. The result is a packet. ${C("ttl")} limits how many routers it may pass.`);
      s.on.unshift("mac"); s.read = ["mac"];
      add(at('return {"mac": mac'), s, `Last comes a bag with a tag. The tag names only the next stop, because the driver of the first van needs nothing more.`, `Layer 2, data link: Ethernet adds the MAC address of the <b>next hop</b>, your router. The result is a frame. Layer 1 turns it into signals on a cable.`);
      const names = { sw: { e: "The loader", c: "The switch" }, ro: { e: "The depot", c: "The router" }, lb: { e: "The front desk", c: "The balancer" }, s1: { e: "Ben or Cleo", c: "The server" } };
      const kinds = { mac: ["tag on the bag", "MAC address"], ip: ["street", "IP address"], port: ["room number", "port"], req: ["question", "request"] };
      const lab = v => { const L = wrong.slice().sort((a, b) => LAYERS.indexOf(a) - LAYERS.indexOf(b)).map(k => kinds[k][v]), the = v ? "" : "the "; return L.length > 1 ? L.slice(0, -1).join(", " + the) + " and " + the + L[L.length - 1] : L[0]; };
      const Q1 = first ? { q: { e: `The ${lab(0)} ${wrong.length > 1 ? "are" : "is"} wrong. Who gives up first?`, c: `Wrong: ${lab(1)}. Which device stops the message?` }, opts: Object.values(names), a: LAYERS.indexOf(first), why: first === "req" && level === 7 ? { e: "This front desk reads the question too, but only to see if it's about a photo. Ben and Cleo are the ones who have to answer it.", c: "This balancer reads the request too, but only to see if the path starts with /img. Which pages exist is something only the server knows." }
        : { e: `${first === "req" ? "Ben and Cleo are the first who need" : W[first].who[0] + " is the first who needs"} the ${kinds[first][0]}. ${first === "mac" ? "Every other label is still hidden inside the bag." : "Everyone before that can't see the mistake, and doesn't look."}`, c: `${W[first].who[1]} is the first to use the ${kinds[first][1]}. ${first === "mac" ? "The other layers aren't even opened." : "Devices below that layer pass it on without a complaint."}` } }
        : { q: { e: "The loader has to choose a van. How much of all this does the loader read?", c: "The switch has to choose a cable. What does it read?" }, opts: [{ e: "Everything, to be safe", c: "All four layers" }, { e: "The street", c: "The IP address" }, { e: "Only the tag on the bag", c: "Only the MAC address" }], a: 2, why: { e: "The tag names the next stop, and that is all it takes to choose a van. The bag stays closed.", c: "A switch works on layer 2: it forwards frames inside one local network by MAC address." } };
      go("sw", { read: ["mac"] });
      if (bad("mac")) { fail(at("in CABLES"), `No van goes to a stop with that name, so the bag stays here. The street would have been ${bad("ip") ? "wrong too, but nobody got to see it" : "right, but nobody opened the bag to look"}.`, `No device on this network has that MAC address, so ${C("switch")} can't deliver the frame. A layer 2 problem: nothing above it gets a chance.`, Q1); return ["dropped", "switch"]; }
      add(at("in CABLES"), s, `The loader reads the tag and puts the bag into the right van. The loader has no idea where the letter ends up, and doesn't need to know.`, `${C("switch")} finds the MAC address in its table and sends the frame out on that cable. IP address, port and request are just data to it.`, Q1);
      go("ro", { read: ["ip"], on: ["ip", "port", "req"] });
      if (bad("ip")) { fail(at('packet = frame["data"]', "ROUTES.get"), `The depot opens the bag and reads the street. No such place, so the letter stops here. The loader passed it on happily, because the tag was fine.`, `${C("ROUTES")} has no entry for this address, so ${C("router")} drops the packet. A real router may send back "destination unreachable" (ICMP). Layer 2 was fine, layer 3 isn't.`); return ["dropped", "router"]; }
      add(at('packet = frame["data"]', "ROUTES.get"), s, `The van's trip is over, so its bag has done its job. The depot takes it off and reads the street, to decide where the letter goes next.`, `A frame lives for one hop only. ${C("router")} takes it off and looks up the IP address, layer 3, to find the next hop. It doesn't look at the port or the request.`);
      Object.assign(s, { on: LAYERS.slice(), mac: NEXT, hop: 1, ttl: 63, read: ["mac"] });
      add(at('packet["ttl"] -= 1', '"mac": next_mac'), s, `New bag, new tag: next stop Fern Toys. The envelopes inside are the ones you wrote.`, `New frame, new MAC address. The destination IP stays the same all the way; only ${C("ttl")} went down to 63, so that a lost packet can't go round for ever.`,
        { q: { e: "Which label is different when the letter leaves the depot?", c: "Which address is different when the packet leaves the router?" }, opts: [{ e: "The street", c: "The destination IP address" }, { e: "The tag on the bag", c: "The destination MAC address" }, { e: "None of them", c: "None of them" }], a: 1, why: { e: "The tag only ever names the next stop, and that is a new one now. The street names the end of the journey.", c: "MAC addresses are for one hop, IP addresses for the whole way. That's why both exist." } });
      const deep = level === 7;
      go("lb", { read: ["port"] });
      if (bad("port")) { fail(at('segment = frame["data"]', "!= 443", "return None"), `Right house, so the bag and the big envelope come off. But that room doesn't exist. The front desk sends the letter back, whatever the question was.`, `Machine found, but nobody listens on port 444: "connection refused". A layer 4 problem. It tells you that layers 1 to 3 work.`); return ["dropped", "balancer"]; }
      const srv = deep && photo ? "srv 2" : "srv 1"; s.srv = srv; if (deep) s.read = ["port", "req"];
      const Q2 = first ? null : photo && !deep ? { q: { e: "Cleo is the one for photos. The front desk reads only the room number. Will it send this letter to Cleo because of the photo?", c: "srv 2 is the one for images. Can a layer 4 balancer send this request there because of its path?" }, opts: [{ e: "Yes, it's about a photo", c: "Yes, the path starts with /img" }, { e: "No, it can't know what's inside", c: "No, it doesn't read the path" }], a: 1, why: { e: "The question is inside the closed envelope. From outside, all letters for this room look alike.", c: "Layer 4 means addresses and ports. The path is HTTP, layer 7, and stays unread." } }
        : { q: { e: "The front desk opens the letter this time. Photos go to Cleo, and for all the rest it's Ben's turn. Who gets it?", c: "This layer 7 balancer has a rule: /img goes to srv 2. Without it, the source port would pick srv 1. Who gets this request?" }, opts: ["Ben", "Cleo"].map((n, i) => ({ e: n, c: "srv " + (i + 1) })), a: srv === "srv 2" ? 1 : 0, why: photo ? { e: "It has read the word photo, so it can pick the right person.", c: "It has read the path, so it can choose by what is asked for." } : { e: "This one is about an order. The rule for photos doesn't count here, so it goes to the one whose turn it is.", c: "The path doesn't start with /img, so the normal choice by connection applies." } };
      add(at('segment = frame["data"]', "!= 443", "if level == 7").concat(deep && photo ? at('return "srv 2"') : at('["srv 1", "srv 2"]')), s,
        deep ? `The front desk reads the room, then opens the envelope and reads the question. ${photo ? "It's about a photo, so Cleo gets it." : "It isn't about a photo, so it goes to Ben, whose turn it is."} Reading takes longer, but now the desk can choose by what is asked.` : `The bag and the big envelope have done their job and come off. Room 4 is right. Ben and Cleo take turns there, and now it's Ben's turn. The small envelope stays closed.`,
        deep ? `Layer 7: the balancer reads the HTTP request. ${photo ? `The path starts with ${C("/img")}, so it picks ${C("srv 2")}.` : `The path isn't ${C("/img")}, so it picks by connection: ${C("51514 % 2 = 0")}.`} With HTTPS it has to decrypt first, which costs work.` : `Layer 4: the port is right, and the source port picks a server: ${C("51514 % 2 = 0")}, so ${C("srv 1")}. HTTP isn't read. Balancing web traffic doesn't make it layer 7.`,
        !photo && !deep ? null : Q2);
      go(srv === "srv 1" ? "s1" : "s2", { on: ["req"], read: ["req"] });
      add(at("request = frame"), s, deep ? `${who[srv]} gets the open letter. It says exactly what you wrote.` : `${who[srv]} opens the last envelope. What comes out is exactly what you wrote.`, `Unwrapping goes the other way round: frame, packet, segment. Each layer on ${C(srv)} takes off its own header and hands the rest up to the next.`);
      const ans = bad("req") ? "404 Not Found" : photo ? "200 image" : "200 cart"; s.end = bad("req") ? "bad" : "ok";
      add(at("return PAGES"), s, bad("req") ? `${who[srv]} got the letter in perfect shape, but the shop doesn't sell trips to the moon. Everyone on the way did a good job: only the question was wrong.` : `${who[srv]} reads it and answers. The answer is wrapped in the same way and travels back. So every label had its own reader, and only ${who[srv]} needed to know the question.`,
        bad("req") ? `${C(ans)}: layers 1 to 4 all worked, since the request arrived and an answer comes back. The problem is on layer 7.` : `${C(ans)}. ${Q.c.length} bytes of request needed at least 58 bytes of headers, on every packet. Each header had its own reader, and ${deep ? "only the balancer and the server" : "only the server"} read the path.`);
      return [ans, srv];
    },
    draw(s, { inp, code }) {
      const bad = k => inp.wrong.includes(k), H = { mac: 0, ip: 27, port: 54, req: 81 }, wr = k => bad(k) && !(k === "mac" && s.hop) ? " (wrong)" : "";
      const T = code ? { mac: `Ethernet: to ${s.mac}`, ip: `IP: to ${s.ip}, ttl ${s.ttl}`, port: `TCP: from port 51514 to ${s.port}`, req: `HTTP: ${s.q.c}` }
        : { mac: `Bag, next stop: ${s.hop ? "Fern Toys" : bad("mac") ? "Nowhere" : "Depot"}`, ip: `Envelope: ${bad("ip") ? 910 : 10} Hill Road`, port: `Envelope: room ${bad("port") ? 99 : 4}`, req: s.q.e };
      const O = code ? { mac: "Ethernet header", ip: "IP header", port: "TCP header" } : { mac: "Bag", ip: "Big envelope", port: "Small envelope" }, there = k => s.on.includes(k) && (code || s.at !== "lb" || k === "port" || k === "req");
      // grip: the same box for pressing. The small hand stands at the average of its points, so forty of them pull it to the right, off the words
      const shapes = LAYERS.flatMap(k => { const i = LAYERS.indexOf(k), x = 2 + i * 13, y = H[k], r = 346 - x, b = 137 - i * 9, pts = [[x, y], [r, y], [r, b], [x, b]], grip = [[x, y], [r, y], ...Array(40).fill([r, y + 14.85 - (b - y) / 20]), [r, b], [x, b]], cls = !there(k) ? "dim" : wr(k) ? "bad" : s.read.includes(k) ? "on" : "";
        return [{ s: "poly", k: "p" + k, pts, cls }, !code && there(k) && { s: "pic", k: "i" + k, pic: { mac: "bag", ip: "letter", port: "letter", req: "paper" }[k], x: x + 17, y: y + 14, r: 21 }, { s: "text", k: "t" + k, x: 173, y: y + 14, v: there(k) ? T[k] + wr(k) : `${O[k]}: ${s.at === "you" ? "not yet" : "taken off"}`, cls }, { s: "poly", k: "o" + k, pts: grip, fill: "transparent", line: "transparent", tap: k, lbl: `${W[k][code ? "c" : "e"]}: ${there(k) ? T[k] : s.at === "you" ? "not added yet" : "taken off"}. Press to make it ${bad(k) ? "right" : "wrong"}` }]; });
      const N = code ? { you: "laptop", sw: "switch", ro: "router", lb: "LB", s1: "srv 1", s2: "srv 2" } : { you: "You", sw: "Loader", ro: "Depot", lb: "Front desk", s1: "Ben", s2: "Cleo" }, PIC = code ? {} : { you: "person", sw: "worker", ro: "warehouse", lb: "counter", s1: "man", s2: "woman" };
      const sub = code ? { sw: "layer 2", ro: "layer 3", lb: "layer " + inp.level, s1: "", s2: "images" } : { sw: "reads tag", ro: "reads street", lb: inp.level === 7 ? "reads all" : "reads room", s1: "", s2: "photos" };
      const heads = (s.on.includes("port") ? 20 : 0) + (s.on.includes("ip") ? 20 : 0) + (s.on.includes("mac") ? 18 : 0), path = ["you", "sw", "ro", "lb", s.srv === "srv 2" ? "s2" : "s1"], step = path.indexOf(s.at);
      return [
        { t: "graph", h: code ? 132 : 146, mw: 480, alt: code ? "The devices between the laptop and the servers" : "The people between you and the toy shop", nodes: Object.entries(code ? POS : SPOT).map(([k, [x, y]]) => ({ k, x, y, pic: PIC[k], pw: 40, box: true, bw: k === "you" || k === "sw" || k === "ro" ? 60 : 54, v: N[k], sub: k === "s2" || k === s.at || s.been.includes(k) ? sub[k] : "", cls: k === s.at ? (s.end || "on") : s.been.includes(k) ? "seen" : "" })),
          edges: [["you", "sw"], ["sw", "ro"], ["ro", "lb"], ["lb", "s1"], ["lb", "s2"]].map(([a, b]) => ({ a, b, cls: path.indexOf(b) > 0 && path.indexOf(b) <= step && path[path.indexOf(b) - 1] === a ? "seen" : "" })) },
        { t: "scene", x: [0, 346], y: [0, 138], h: 152, down: true, mw: 480, cap: code ? (s.at === "you" ? "The data, layer by layer" : "What this device has in front of it") : s.at === "you" ? "Your letter so far" : "The letter now, with what is being read", alt: code ? "Headers wrapped around each other" : "A letter in two envelopes in a bag", shapes },
        { t: "vars", more: true, items: code ? [["request", size(s.q.c.length)], ["headers", size(heads)], ["called", { req: "data", port: "segment", ip: "packet", mac: "frame" }[s.on[0]]]] : [["Wrappings on it now", LAYERS.filter(there).length - 1]] },
      ];
    },
    tap(k, s, inp) { inp.wrong = LAYERS.filter(x => x === k ? !inp.wrong.includes(x) : inp.wrong.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Get the question about the photo to Cleo", c: "Get the image request to srv 2" }, ok: x => x.end && x.result[1] === "srv 2", by: { inp: { ask: "photo", level: 7, wrong: [] } },
        hint: { e: "Ben and Cleo take turns. Who could see that it's about a photo, and choose Cleo?", c: "Which device picks the server? It can only use what it reads." }, how: { e: "It lets the front desk read the question too. Now the desk sees that it's about a photo, so it doesn't go by turns: it picks Cleo.", c: "It makes the load balancer work on layer 7. Now it reads the path, sees /img and picks srv 2 instead of going by the source port." } },
      { n: { e: "Write 2 things wrong, and let the depot be the one who gives up", c: "Break 2 headers so that the router is the one to stop it" }, ok: x => x.end && x.inp.wrong.length === 2 && x.result[1] === "router", by: { inp: { ask: "photo", level: 4, wrong: ["ip", "port"] } },
        hint: { e: "The depot reads the street. One mistake must be there, the other must be read later.", c: "The router reads the IP address. One mistake must be there, the other further in." }, how: { e: "The street and the room are wrong. The loader reads only the tag, so the depot is the first to meet a mistake. Nobody gets as far as the room.", c: "The IP address and the port are wrong. The switch reads only the MAC address, so the router is the first to fail. Nobody gets as far as the port." } },
      { n: { e: "Let the letter arrive in perfect shape and still get no help", c: "Get an error that proves that layers 1 to 4 work" }, ok: x => x.end && x.result[0].startsWith("404"), by: { inp: { ask: "photo", level: 4, wrong: ["req"] } },
        hint: { e: "All labels must be right. What else could be wrong?", c: "All headers must be right. What else could be wrong?" }, how: { e: "It changes only the question: a trip to the moon. All labels are right, so the letter arrives. But a toy shop can't help with that.", c: "It changes only the request. MAC, IP and port are right, so it reaches the server. But that path doesn't exist, so the answer is 404: a layer 7 problem." } },
    ],
    think: ["Ask of any device: <b>what does it have to read</b> to do its job? That is its layer.", "When something doesn't arrive, check from the bottom up. If a layer works, every layer below it works too.", "Split a job so that each part trusts the one below and hides its details. Then a cable can be replaced by Wi-Fi, and no website has to change."],
    life: ["The same website opens over Wi-Fi, a cable or a phone network: only the lowest layers change.", "\"It works with the address but not with the name\" points at DNS, not at the cable.", "Companies block or allow traffic by address and port (layers 3 and 4), or by reading the web request itself (layer 7)."],
    map: [["The question", "The HTTP request (layer 7; OSI's 5 and 6 are part of it in TCP/IP)"], ["Envelope with the room", "TCP header with ports: a segment (layer 4)"], ["Envelope with the street", "IP header: a packet (layer 3)"], ["Bag with a tag", "Ethernet header with MAC addresses: a frame (layer 2)"], ["The road", "Cable, fibre or radio: bits (layer 1)"], ["The loader", "A switch"], ["The depot", "A router"], ["The front desk", "A load balancer, layer 4 or layer 7"]],
    limit: "Headers hold more than shown here: sender addresses, checksums and more. A router at home usually changes the sender's address and port as well (NAT). A real switch that doesn't know a MAC address sends the frame out everywhere, and nobody accepts it. With HTTPS the request is encrypted, so only the server can read it, or a balancer that has the certificate and its key. After the balancer, the message travels in a new frame again.",
    pre: `CABLES = {"${GOOD.mac}"}
ROUTES = {"${GOOD.ip}": "${NEXT}"}
PAGES = {"GET /cart": "200 cart", "GET /img/cat": "200 image"}
def travel(request, port, ip, mac, level):
    f = send(request, port, ip, mac)
    if not switch(f): return ["dropped", "switch"]
    f = router(f)
    if not f: return ["dropped", "router"]
    s = balancer(f, level)
    return [server(f), s] if s else ["dropped", "balancer"]`,
    py({ ask, level, wrong }) { const v = k => JSON.stringify((wrong.includes(k) ? BAD : GOOD)[k]); return `travel("${ASK[wrong.includes("req") ? "none" : ask].c}", ${v("port")}, ${v("ip")}, ${v("mac")}, ${level})`; },
  });
})();
// ==== net.ip ====
// IP addresses: turns at forks are bits, the gate stands where the prefix ends. Same turns before the gate = same network.
(() => {
  const NET = "192.168.1.", W = [128, 64, 32, 16, 8, 4, 2, 1], bits = n => W.map(w => n & w ? 1 : 0);
  const X = i => 58 + 41 * i, size = p => 2 ** (32 - p), base = (n, p) => n - n % size(p), last = (n, p) => base(n, p) + size(p) - 1;
  const sum = n => { const L = W.filter(w => n & w); return L.length > 1 ? L.join(" + ") + " = " + n : n ? String(n) : "0, because every turn is a left"; };
  const sumc = n => { const L = W.filter(w => n & w); return L.length > 1 ? L.join(" + ") + " = " + n : "that makes " + n; };
  const code = t => `<code>${t}</code>`, many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const inside = (n, p) => n > base(n, p) && n < last(n, p);
  PLAY({
    id: "net.ip",
    name: { e: "Do Ada and Bo live behind the same gate?", c: "Are two addresses in the same subnet?" },
    aim: { e: "Find out if two IP addresses are in the same network, and how big that network is.", c: "Tell from two addresses and a prefix if they are in the same subnet." },
    link: { e: "A house number is an IP address, and each turn is one bit. The turns before the gate name the network, the ones after it the device. The number of turns before it is the prefix.", c: "The prefix length says how many bits at the front name the network. Same front part: A sends directly to B. Different: the packet goes through the router." },
    story: { e: "Ada and Bo live in a village. Every way splits in two, eight times: left (L) or right (R). On each way there is a gate.", c: "An IPv4 address has 32 bits. A prefix length like <b>/25</b> says how many bits at the front name the network. The rest name a device." },
    task: { e: "Find out if Ada can walk over to Bo, or if they live behind different gates.", c: "Find out if A can send straight to B, or if the packet needs the router." },
    press: { e: "Press a circle to turn the other way at that point.", c: "Press a bit to flip it." },
    watch: { e: "Where do the two ways part for the first time: before the gate or after it?", c: "Where is the first bit that is different: before the line or after it?" },
    got: { e: "Only the turns before the gate decide. If they are all the same, both live behind one gate, however far apart their houses are. One different turn there, and even neighbours live behind different gates.", c: "The prefix says how many bits at the front count. If they are all the same, A and B are in one network, and A sends straight to B. If one is different, the packet goes through the router, however alike the numbers look." },
    quiz: {
      q: { e: "Two friends live behind different gates, but they want to share one. What helps?", c: "Two laptops are in different /25 networks, but the first 24 bits of their addresses are the same. What puts both into one network?" },
      opts: [{ e: "Gates nearer to the start of the road", c: "A shorter prefix: /24" }, { e: "Gates further along the road", c: "A longer prefix: /26" }, { e: "Only a move: one of them needs a new house", c: "Nothing: one of them needs a new address" }], a: 0,
      why: { e: "The nearer the gates are to the start, the fewer turns have to be the same, and the more houses lie behind each gate. Right at the start there is only one gate, for everybody.", c: "With /24, only the first 24 bits have to be the same, and they are. A shorter prefix means a bigger network. A longer one, such as /26, cuts every network in half, so two addresses that are apart stay apart." },
    },
    start: { a: 40, b: 140, p: 25 },
    turn: { inp: { a: 70, b: 100, p: 26 }, e: "Ada and Bo have moved, and now every gate stands after 2 turns. Do they share one this time?", c: "Two other addresses, and a /26 this time. Are they in the same subnet?" },
    inputs: [{ k: "p", n: { e: "The gates stand after", c: "Prefix length" }, t: "range", min: 24, max: 30, fmt: (v, c) => c ? "/" + v : many(v - 24, "turn") }],
    tries: [
      { n: { e: "Almost neighbours", c: ".126 and .129 in a /25" }, inp: { a: 126, b: 129, p: 25 } },
      { n: { e: "Far apart, one gate", c: ".1 and .254 in a /24" }, inp: { a: 1, b: 254, p: 24 } },
      { n: { e: "Tiny gardens", c: "A /30" }, inp: { a: 41, b: 42, p: 30 } },
    ],
    random(r) { const n = () => 1 + Math.floor(r() * 254), a = n(); let b = n(); if (b === a) b = a > 1 ? a - 1 : 2; return { a, b, p: 24 + Math.floor(r() * 7) }; },
    check: ({ a, b }) => a === b ? "Then both would have the same number, and nobody could tell them apart. Press a different circle first." : "",
    keep: true,
    hint: { e: "Press a circle to turn the other way at that point. Move the slider to put the gates further along the road.", c: "Press a bit to flip it. Move the slider to make the prefix longer or shorter." },
    code: R`def to_int(text):
    n = 0
    for part in text.split("."):
        n = n * 256 + int(part)
    return n

def to_text(n):
    parts = [n >> 24, n >> 16, n >> 8, n]
    return ".".join(str(p & 255) for p in parts)

def compare(a, b, prefix):
    size = 2 ** (32 - prefix)
    mask = 2 ** 32 - size        # ones, then zeros
    net_a = to_int(a) & mask
    net_b = to_int(b) & mask
    last = net_a + size - 1
    usable = size - 2
    same = net_a == net_b
    return same, to_text(net_a), to_text(last), usable`,
    run({ a, b, p }, add) {
      const g = p - 24, h = 8 - g, S = size(p), na = base(a, p), nb = base(b, p), same = na === nb, ip = n => code(NET + n);
      const turns = n => bits(n).slice(0, g).map(x => x ? "right" : "left").join(", ");
      add(null, { ph: 0 }, `The turns on the way make the house number. A right turn adds the number under its circle, a left turn adds nothing. For Ada that is ${sum(a)}.`, `A is ${ip(a)}. Both addresses begin with ${code("192.168.1")}, so only the last 8 of the 32 bits are drawn. Add the numbers under the ones: ${sumc(a)}.`);
      const o = [h, S, g ? 2 * S : S / 2].sort((x, y) => x - y);
      add([12], { ph: 1 }, `${g ? `On every way, the gate stands after ${many(g, "turn")}` : "The only gate stands before the first turn"}. Behind it ${h === 1 ? "is" : "are"} ${many(h, "more turn")}, and each one doubles the number of houses you can reach: ${S}.`, `${p} bits name the network, so ${h} are left: ${code(`2 ** ${h} = ${S}`)} addresses. A <b>longer</b> prefix means a <b>smaller</b> network.`,
        { q: { e: `${g ? `The gates stand after ${many(g, "turn")}` : "The only gate stands before the first turn"}. How many houses are behind one gate?`, c: `How many addresses are in a /${p} network?` }, opts: o.map(String), a: o.indexOf(S), why: { e: `${h} turns are left, and every turn has two ways: 2 multiplied by itself ${h} times.`, c: `32 - ${p} = ${h} bits are free, and every free bit doubles the count. ${h} is only the number of bits.` } });
      add([13], { ph: 2 }, g ? `To find someone's gate, look only at the turns before it. The turns after it lead around inside.` : `To find someone's gate, look only at the turns before it. Here there are none: all eight turns lead around inside.`, `${code("mask")} is ${p} ones and then ${h} zeros, written ${code("255.255.255." + (256 - S))}. With ${code("&")} the first ${p} bits stay, and the last ${h} become 0.`);
      add([3, 4, 5, 14], { ph: 3 }, g ? `Up to the gate, Ada's way is: ${turns(a)}. Everyone who starts like that comes through the same gate.` : `There is only one gate, at the entrance of the village. Ada comes through it, like everyone.`, `${code("a & mask")} gives ${ip(na)}, the network address. Every address with the same first ${p} bits gives the same result.`);
      const diff = bits(a).findIndex((x, i) => x !== bits(b)[i]);
      add([15], { ph: 4 }, g ? `Up to a gate, Bo's way is: ${turns(b)}. ${same ? "Ada starts in the same way, so it's the same gate." : "Ada starts in another way, so Bo has another gate."} How close the house numbers look doesn't count.` : `Bo comes through the only gate too.`, `${code("b & mask")} gives ${ip(nb)}. Only the first ${p} bits matter, and they are ${same ? "the same as A's" : "different from A's"}. How alike the numbers look doesn't count.`,
        { q: { e: "Does Bo come through the same gate as Ada?", c: "Is B in the same network as A?" }, opts: [{ e: "Yes, the same gate", c: "Yes, the same network" }, { e: "No, another gate", c: "No, another network" }], a: same ? 0 : 1, why: same ? { e: g ? "All their turns before the gate are the same." : "There is only one gate, so nobody can be behind another one.", c: `The first ${p} bits are equal. What comes after the line doesn't count.` } : { e: `They already part ways at turn ${diff + 1}, and that is before the gate.`, c: `Bit ${25 + diff} is different, and it is one of the first ${p}.` } });
      const odd = [["Ada", "A", a], ["Bo", "B", b]].filter(([, , n]) => !inside(n, p));
      add([16, 17], { ph: 5 }, `Behind every gate, two numbers aren't homes. The first one names the gate, the last one means "everybody in here". ${odd.length ? `So ${odd.map(x => `${x[0]} can't live in house ${x[2]}`).join(", and ")}.` : `That leaves ${S - 2}.`}`, `${ip(na)} is the network address and ${ip(last(a, p))} the broadcast address: ${S} - 2 = ${S - 2} usable.${odd.length ? ` So ${odd.map(x => `${x[1]} can't use ${ip(x[2])}`).join(", and ")}.` : ""}`,
        { q: { e: `There are ${S} numbers behind Ada's gate. How many can be homes?`, c: `How many of the ${S} addresses can devices use?` }, opts: [String(S), String(S - 2), String(S - 1)], a: 1, why: { e: "The first number is the name of the gate itself. The last is for calling everybody at once.", c: "The first address names the network, the last one reaches every device in it (broadcast)." } });
      const bad = odd.map(x => x[0]).join(" and "), badc = odd.map(x => x[1]).join(" and "), one = odd.length === 1;
      if (odd.length) add([18, 19], { ph: 6 }, `${same ? "They share a gate, so Ada could walk over to Bo." : "Two different gates, so a parcel would go through the post office."} But first ${bad} ${one ? "needs" : "need"} a number that is a real house.`, `${same ? "Same network, so A could send straight to B." : "Different networks, so a packet would go through the router."} But first ${badc} ${one ? "needs" : "need"} a usable address.`);
      else add([18, 19], { ph: 6 }, same ? `${g ? "All turns before the gate are the same" : "There is only one gate"}, so Ada and Bo live behind the same gate. Ada can walk over to Bo with a parcel.` : `Ada and Bo part at turn ${diff + 1}, before the gate, so they live behind two different gates. Ada can't walk over: a parcel for Bo goes through the post office.`,
        same ? `Same network: A sends straight to B, and a <b>port</b> then picks the program on it.` : `Different networks: A hands the packet to its router, even if the numbers look alike.`);
      return [same, NET + na, NET + last(a, p), S - 2];
    },
    draw({ ph }, { inp: { a, b, p }, code: C }) {
      const g = p - 24, S = size(p), x = X(g) - 20.5, na = base(a, p), nb = base(b, p), same = na === nb;
      const row = (who, n, y) => bits(n).map((v, i) => ({ k: who + i, x: X(i), y, r: 16, v: C ? v : v ? "R" : "L", sub: who === "a" ? "+" + W[i] : undefined, tap: who + i, lbl: C ? `${who.toUpperCase()}: bit ${25 + i} is ${v}, flip it` : `${who === "a" ? "Ada" : "Bo"}, turn ${i + 1}: ${v ? "right" : "left"}, turn the other way`, cls: i >= g ? (ph >= 2 ? "dim" : "") : ph === 3 && who === "a" || ph === 4 && who === "b" ? "on" : "seen" }));
      const pts = []; for (let v = S; v < 256; v += S) pts.push([v, 4], [v, 6.6], [v, 4]);
      const block = (n, cls, k) => ({ s: "poly", k, cls, pts: [[n, 4], [n + S, 4], [n + S, 6.6], [n, 6.6]] }), on = (v, k) => ph >= k ? v : "?";
      const rng = n => `houses ${n} to ${n + S - 1}`;
      return [
        { t: "graph", h: C ? 138 : 152, mw: 520, can: C ? "Press a bit to flip it" : "Press L or R to turn the other way", cap: C ? "The last 8 bits of both addresses" : "The way to each house", alt: C ? "The last 8 bits of both addresses, and where the prefix ends" : "The eight turns to Ada's and to Bo's house, and where the gates stand",
          nodes: [{ k: "t", x, y: 34, hide: true }, { k: "u", x, y: 136, hide: true }, { k: "g", x: Math.max(27, x), y: 17, box: true, bw: 42, pic: C ? undefined : "gate", pw: 34, lab: "right", v: C ? "/" + p : g ? "gates" : "gate", cls: C ? "on" : "seen" },
            { k: "A", x: 17, y: 58, r: 13, pic: C ? undefined : "woman", pw: 30, v: C ? "A" : "Ada" }, { k: "B", x: 17, y: 116, r: 13, pic: C ? undefined : "man", pw: 30, v: C ? "B" : "Bo" }, ...row("a", a, 58), ...row("b", b, 116)],
          edges: [{ a: "t", b: "u", k: "line", cls: "on" }] },
        { t: "scene", h: 84, mw: 520, x: [-20, 282], y: [0, 10], down: true, cap: C ? "The last byte: 0 to 255, cut into networks" : "All 256 houses: one block for each gate", alt: "Where both of them are",
          shapes: [{ s: "poly", k: "all", pts: [[0, 4], [256, 4], [256, 6.6], [0, 6.6]] }, ph >= 3 && block(na, "on", "na"), ph >= 4 && !same && block(nb, "seen", "nb"), pts.length ? { s: "poly", open: true, k: "cuts", pts } : null,
            { s: "text", x: -11, y: 5.3, v: "0" }, { s: "text", x: 271, y: 5.3, v: "255" }, { s: "dot", k: "da", x: a + .5, y: 2.9, r: 5 }, { s: "text", k: "ta", x: a + .5, y: .9, v: C ? "A: ." + a : "Ada: " + a }, { s: "dot", k: "db", x: b + .5, y: 7.7, r: 5 }, { s: "text", k: "tb", x: b + .5, y: 9.7, v: C ? "B: ." + b : "Bo: " + b }].filter(Boolean) },
        { t: "vars", more: true, items: C ? [["a", NET + a], ["b", NET + b], ["size", on(S, 1)], ["mask", on("255.255.255." + (256 - S), 2)], ["net_a", on(NET + na, 3), ph === 3 ? "on" : ""], ["net_b", on(NET + nb, 4), ph === 4 ? "on" : ""], ["usable", on(S - 2, 5)]]
          : [["Ada", "house " + a], ["Bo", "house " + b], ["Behind Ada's gate", on(rng(na), 3), ph === 3 ? "on" : ""], ["Behind Bo's gate", on(rng(nb), 4), ph === 4 ? "on" : ""]] },
        { t: "list", more: true, kind: "plain", cap: C ? "How a packet gets from A to B" : "The way of Ada's parcel", items: [{ v: C ? "A" : "Ada", k: "x" }, ...(ph < 6 ? [{ v: "?", k: "m" }] : same ? [{ v: "straight to", k: "s", cls: "ok" }] : [{ v: C ? "router" : "post office", k: "r", cls: "on" }]), { v: C ? "B" : "Bo", k: "y" }] },
      ];
    },
    tap(k, s, inp) { inp[k[0]] ^= W[+k[1]]; return { inp }; },
    goals: [
      { n: { e: "Leave the gates where they are. Bring Bo behind Ada's gate with a single press", c: "Keep the /25. Put B in A's network by flipping one bit" }, ok: x => x.end && x.inp.p === 25 && x.inp.a === 40 && x.inp.b === 12, by: { inp: { a: 40, b: 12, p: 25 } },
        hint: { e: "Look only at the turns before the gate. Where are Ada's and Bo's different?", c: "Look only at the bits before the line. Which one is different?" }, how: { e: "It changes Bo's first turn to left, like Ada's. That's the only turn before the gate, so now they share one. Bo's house is now 140 - 128 = 12.", c: "It flips B's first drawn bit, the one worth 128, to 0. That's the only drawn bit that counts in a /25. 140 - 128 = 12, and both are in 192.168.1.0/25." } },
      { n: { e: "Put Bo in house 36. Then move the gates as far as you can with both still behind one", c: "Give B .36. Then find the longest prefix that still holds both" }, ok: x => x.end && x.inp.a === 40 && x.inp.b === 36 && x.inp.p === 28, by: { inp: { a: 40, b: 36, p: 28 } },
        hint: { e: "36 = 32 + 4. At which turn do Ada and Bo part? The gate must stand before that.", c: "36 = 32 + 4. Which is the first bit that differs? The prefix must end before it." }, how: { e: "Ada and Bo take the same first 4 turns and part at the fifth. So the gates can stand after 4 turns, but no further.", c: "40 is 00101000 and 36 is 00100100. Their first 4 drawn bits are the same, the fifth isn't. So 24 + 4 = 28 is the longest prefix that holds both." } },
      { n: { e: "Make a garden with exactly 30 homes behind its gate, and both of them living in it", c: "Make a network with 30 usable addresses, and A and B both using one of them" }, ok: x => x.end && x.inp.p === 27 && x.result[0] && inside(x.inp.a, 27) && inside(x.inp.b, 27), by: { inp: { a: 40, b: 50, p: 27 } },
        hint: { e: "30 homes and 2 numbers that aren't homes make 32. How many turns is that behind the gate?", c: "30 usable and 2 reserved make 32 addresses. How many free bits is that?" }, how: { e: "It puts the gates after 3 turns. The 5 turns left lead to 32 numbers, and 2 of them aren't homes: 30. Ada's garden goes from 32 to 63, so house 50 is in it.", c: "A /27 leaves 5 free bits: 32 addresses, 30 usable. A's network goes from .32 to .63, so B gets .50, which is in it." } },
    ],
    think: ["Never judge by how close two numbers look. Ask where the line is, and compare only what stands <b>before</b> it.", "Every bit you add to the prefix cuts the network in half: /24 has 256 addresses, /25 has 128, /26 has 64. /16 is far bigger: 65,536.", "Need room for 20 devices? Take the smallest power of two that still fits after losing two: 32, so a /27.", "Address and port answer two questions: <b>which machine</b>, and <b>which program</b> on it."],
    life: ["Home routers usually give every phone and laptop an address in one private /24, such as 192.168.1.x.", "In a cloud network you choose a block like 10.0.0.0/16 and cut it into smaller subnets, one for each kind of server.", "Firewall rules use the same notation: one line with a /24 covers 256 addresses at once."],
    map: [["One turn, left or right", "One bit, 0 or 1"], ["The eight turns to a house", "The last byte of the address"], ["The place of the gates", "The prefix length, like <code>/25</code>"], ["All houses behind one gate", "A subnet"], ["The number that names the gate", "The network address, <code>net_a</code>"], ["The number for \"everybody in here\"", "The broadcast address, <code>last</code>"], ["The post office", "The router"], ["The right name on the doorbell", "The port, which picks the program"]],
    limit: "Real addresses have 32 turns, not 8: here the first 24 are the same for both. IPv6 has 128, and no broadcast address. And a /31 or /32 follows special rules, so the slider stops at /30. Cloud networks often keep a few more addresses for themselves.",
    py: ({ a, b, p }) => `compare("${NET}${a}", "${NET}${b}", ${p})`,
  });
})();
// ==== net.tcpudp ====
// TCP and UDP: the same six packets, sent the careful way or the quick way. The learner chooses which ones get lost.
(() => {
  const N = 6, range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), code = t => `<code>${t}</code>`;
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], many = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  // both programs, tick by tick, exactly as in the Python: what happened at every tick, and what everybody knows after it
  const tcp = (lost, d) => {
    const app = [], buf = [], data = {}, acks = {}, timer = {}, tries = [], fl = [], heard = [], hold = [], T = []; let exp = 1, need = 1, neu = 1, t = 0;
    while (need <= N) {
      t++; const e = { t, got: null, out: [], ack: null, heard: null, sent: null, gone: false, re: false };
      if (data[t]) { e.got = data[t]; buf.push(e.got); hold.push({ q: e.got, a: t, b: null }); while (buf.includes(exp)) { buf.splice(buf.indexOf(exp), 1); app.push([exp, t]); hold.find(h => h.q === exp).b = t; e.out.push(exp); exp++; } acks[t + d] = e.ack = exp; }
      if (acks[t]) { need = acks[t]; heard.push([t, need]); e.heard = need; }
      let q = null; if (timer[need] <= t) { q = need; e.re = true; } else if (neu <= N) q = neu++;
      if (q) { timer[q] = t + 2 * d + 2; e.sent = q; e.gone = lost.includes(q) && !tries.includes(q); if (!e.gone) data[t + d] = q; fl.push({ q, a: t, b: t + d, gone: e.gone, re: e.re }); tries.push(q); }
      T.push(PLAYER.copy(Object.assign(e, { app, buf, fl, heardAll: heard, hold, exp, need })));
    }
    return T;
  };
  const udp = (lost, d) => {
    const app = [], data = {}, fl = [], hold = [], T = []; let t = 0;
    while (t < N + d) {
      t++; const e = { t, got: null, out: [], sent: null, gone: false };
      if (data[t]) { e.got = data[t]; app.push([e.got, t]); hold.push({ q: e.got, a: t, b: t }); }
      if (t <= N) { e.sent = t; e.gone = lost.includes(t); if (!e.gone) data[t + d] = t; fl.push({ q: t, a: t, b: t + d, gone: e.gone }); }
      T.push(PLAYER.copy(Object.assign(e, { app, buf: [], fl, heardAll: [], hold })));
    }
    return T;
  };
  const sim = (way, lost, d) => way === "tcp" ? tcp(lost, d) : udp(lost, d);
  const pause = (app, d) => app.reduce((m, x, i) => Math.max(m, x[1] - (i ? app[i - 1][1] : d)), 0);   // from one page to the next; the first is due at d + 1
  const pages = L => (L.length > 1 ? "Pages " : "Page ") + and(L), span = (a, b) => b - a > 1 ? `${a} to ${b}` : `${a} and ${b}`;
  PLAY({
    id: "net.tcpudp",
    name: { e: "Paper planes: throw again, or let it go?", c: "TCP and UDP on a line that loses packets" },
    aim: { e: "See how TCP repairs what gets lost, what that costs, and when UDP is the better choice.", c: "See how TCP notices and repairs a loss, and what UDP leaves out." },
    link: { e: "The planes are packets, Finn's calls are ACKs. Careful Rosa is TCP: all of it, in order, but later. Quick Rosa is UDP: no calls, no second flight, and no waiting.", c: "TCP numbers the packets, waits for ACKs, resends what's lost and hands over in order. UDP sends once and forgets. Ask what a late packet is still worth." },
    story: { e: "Rosa throws a story across the yard to Finn, one page on each paper plane. The wind takes some of them.", c: "Six packets cross a network that loses some. <b>TCP</b> finds out and sends them again, <b>UDP</b> sends each one only once." },
    task: ({ way }) => way === "tcp" ? { e: "Find out what Finn does when a page is missing, and how Rosa notices it.", c: "Find out how a lost packet is noticed, and what the others do until it comes." }
      : { e: "Find out which pages Finn gets to read, and if Rosa knows about it.", c: "Find out which packets get through, and if the sender knows about it." },
    press: { e: "Press a page, and the wind takes its first plane. Press Rosa to make her careful or quick.", c: "Press a packet to lose it the first time. Press the sender to switch between TCP and UDP." },
    watch: ({ way, lost }) => way === "udp" ? { e: "The way back to Rosa. Does she ever hear what became of her pages?", c: "The way back to the sender. Does anything tell it what has arrived?" }
      : range(lost[0] || N, N).some(q => !lost.includes(q)) && lost.length ? { e: "The pages that land after a lost one. What does Finn do with them, and for how long?", c: "The packets that arrive after a lost one. Where do they go, and for how long?" }
      : { e: "What Finn calls back each time a page lands. What does it tell Rosa?", c: "The number in each ACK. What does it tell the sender?" },
    got: ({ way, lost }) => way === "udp" ? { e: "No calls back and no waiting for the right order. But what the wind takes is gone for good, and Rosa never finds out. That's fine for news that is worth nothing when it's late, but not for a story.", c: "No ACKs and no waiting for the right order. But a lost packet is gone for good, and the sender never finds out. That's fine for data that is worthless when it's late, but not for a file." }
      : lost.length ? { e: "Thanks to the page numbers and Finn's calls, a lost page is noticed and thrown again. So the story is complete and in order. The price: until that page is there, every page after it has to wait.", c: "Thanks to sequence numbers, ACKs and a timer, a lost packet is noticed and sent again. So the data is complete and in order. The price: until that packet is there, everything after it has to wait." }
      : { e: "When nothing gets lost, each page is read as soon as it lands. The numbers and the calls are there for the day when one goes missing: then they show which page has to fly again.", c: "When nothing gets lost, each packet goes straight to the program. Sequence numbers and ACKs are there for the day when one goes missing: then they show which one has to be sent again." },
    quiz: { q: { e: "Rosa watches a match. Every second she throws a note that says where the ball is, the careful way. The wind takes one. What happens to the newer notes?", c: "A game sends a player's position 30 times a second over TCP. One packet is lost. What happens to the newer positions?" },
      opts: [{ e: "Finn reads them at once, and the lost one later", c: "The game gets them at once, and the lost one later" }, { e: "They have to wait until the lost one is there", c: "They have to wait until the lost one is there" }, { e: "They replace the lost one, so it isn't thrown again", c: "They replace the lost one, so it isn't sent again" }], a: 1,
      why: { e: "The careful way promises every note, in the right order. So fresh news has to wait for an old note that nobody needs any more. For news like this, the quick way fits better.", c: "TCP promises every byte in order, and it can't know that an old position is worthless. So fresh data waits for stale data. That's why many fast games send positions over UDP." } },
    start: { way: "tcp", lost: [3], delay: 2 },
    turn: { inp: { way: "tcp", lost: [2], delay: 1 }, e: "The wind takes another page, and the planes are faster now. What does Finn call, and what does Finn read?", c: "Another packet is lost, and the delay is shorter. Which ACKs come back, and what waits in the buffer?" },
    inputs: [
      { k: "way", n: { e: "Rosa is", c: "Protocol" }, t: "pick", opts: [["tcp", { e: "Careful", c: "TCP" }], ["udp", { e: "Quick", c: "UDP" }]] },
      { k: "delay", n: { e: "A plane flies for", c: "Delay, one way" }, t: "range", min: 1, max: 3, fmt: (v, c) => many(v, c ? "tick" : "second") },
    ],
    tries: [
      { n: { e: "The first page is lost", c: "Lose the first packet" }, inp: { way: "tcp", lost: [1], delay: 2 } },
      { n: { e: "Quick, two pages lost", c: "UDP loses two" }, inp: { way: "udp", lost: [2, 3], delay: 2 } },
      { n: { e: "Careful, no wind", c: "TCP, nothing lost" }, inp: { way: "tcp", lost: [], delay: 2 } },
    ],
    random(r) { return { way: r() < .6 ? "tcp" : "udp", lost: range(1, N).filter(() => r() < .3).slice(0, 3), delay: 1 + Math.floor(r() * 3) }; },
    check: ({ lost }) => lost.length > 3 ? "At most 3 can be lost here, or it gets very long. Press a lost one first to save it." : "",
    hint: { e: "Press a page at the top and the wind takes it on its first flight. Press it again and it flies safely.", c: "Press a packet at the top to lose it the first time. Press it again to let it through." },
    code: ({ way }) => way === "tcp" ? R`def tcp(count, lost, delay):
    app, buffer, expected = [], set(), 1     # receiver
    timer, need, new = {}, 1, 1              # sender
    data, acks, tried, clock = {}, {}, [], 0
    while need <= count:
        clock += 1
        if clock in data:                    # one arrives
            buffer.add(data[clock])
            while expected in buffer:
                app.append((expected, clock))
                expected += 1
            acks[clock + delay] = expected
        need = acks.get(clock, need)         # ACK comes in
        if timer.get(need, clock + 1) <= clock:
            seq = need                       # send it again
        elif new <= count:
            seq, new = new, new + 1
        else:
            continue
        timer[seq] = clock + 2 * delay + 2
        if seq not in lost or seq in tried:
            data[clock + delay] = seq
        tried.append(seq)
    return app` : R`def udp(count, lost, delay):
    app, data, clock = [], {}, 0
    while clock < count + delay:
        clock += 1
        if clock in data:
            app.append((data[clock], clock))
        if clock <= count:
            seq = clock
            if seq not in lost:
                data[clock + delay] = seq
    return app`,
    run({ way, lost, delay }, add) {
      const careful = way === "tcp", T = sim(way, lost, delay), end = T[T.length - 1], A = pause(tcp(lost, delay).pop().app, delay), U = pause(udp(lost, delay).pop().app, delay), did = {}, once = k => did[k] ? false : (did[k] = true);
      add(careful ? [2, 3, 4] : [2], { t: 0, app: [], buf: [], fl: [], heardAll: [], hold: [], exp: 1, need: 1 }, careful ? "Every plane carries a page number, and Finn will call back which page is needed next. So Rosa will know what has arrived." : "Rosa throws each page once and doesn't listen for calls. What the wind takes is lost.",
        careful ? "Every packet has a sequence number, and the receiver answers with the number it needs next (an ACK). So the sender will know what has arrived." : "No connection, no ACKs, no timers: look how short the code is.");
      for (const x of T) {
        const parts = [], n = x.got; let m = 0;
        const say = (l, e, c, q) => { if (m >= 2) return; m++; parts.push([l, e, c, q]); };
        if (careful) {
          const late = x.out.length ? x.out.length > 1 || did["h" + n] : false, more = x.out.slice(1), one = more.length === 1, others = one ? more[0] : more.length ? span(more[0], more[more.length - 1]) : "";
          if (n && !x.out.length) {
            did["h" + x.exp] = true;
            if (once("hold")) say([7, 8, 9, 12], `Page ${n} lands, but page ${x.exp} is missing. Finn puts ${n} aside, because a story only makes sense in order.`, `${code(n)} waits in ${code("buffer")}: ${code(x.exp)} is missing, and TCP hands over bytes only in order. This is <b>head-of-line blocking</b>.`,
              { q: { e: `Page ${n} lands, but page ${x.exp} never came. What does Finn do with page ${n}?`, c: `Packet ${n} arrives, but ${x.exp} is missing. What does TCP do with ${n}?` }, opts: [{ e: "Reads it now", c: "Gives it to the program" }, { e: "Throws it away", c: "Drops it" }, { e: "Keeps it for later", c: "Keeps it in a buffer" }], a: 2, why: { e: `Reading ${n} before ${x.exp} would spoil the story. Throwing it away would mean one more flight.`, c: `The program was promised the right order. Keeping it saves sending it twice.` } });
            else if (once("dup")) say([7, 8, 9, 12], `Page ${n} lands too, and Finn calls the same thing again: "I need page ${x.exp}!"`, `The ACK is ${code(x.exp)} once more. Its number says what is needed next, not what came, so equal ACKs are a sign of a loss.`,
              { q: { e: `Now page ${n} lands. What does Finn call back to Rosa?`, c: `Now ${n} arrives. Which number is in the ACK?` }, opts: [{ e: `"I need page ${x.exp}!"`, c: `${x.exp}, the one still missing` }, { e: `"I have page ${n}!"`, c: `${n}, the one that came` }, { e: `"I need page ${n + 1}!"`, c: `${n + 1}, the one after it` }], a: 0, why: { e: "The call always names the first page that is missing. So Rosa knows exactly where the hole is.", c: `${code("expected")} hasn't moved. An ACK means: I have everything before this number.` } });
          } else if (n && (x.out.length > 1 || late || did["h" + n])) {
            say([7, 8, 9, 10, 11, 12], `Page ${n} is here at last. ${x.out.length > 1 ? `Finn reads pages ${span(x.out[0], x.out[x.out.length - 1])} in one go, because ${one ? `page ${others} was` : "the others were"} waiting only for it.` : "Finn can go on reading."}`, `${code(n)} fills the hole. ${x.out.length > 1 ? `The ${code("while")} loop hands over ${span(x.out[0], x.out[x.out.length - 1])} at once.` : "The program can go on."}`,
              x.out.length > 1 && once("rel") ? { q: { e: `Page ${n} comes at last. What can Finn read now?`, c: `${n} arrives at last. What goes to the program now?` }, opts: [{ e: `Only page ${n}`, c: `Only ${n}` }, { e: `Pages ${span(x.out[0], x.out[x.out.length - 1])}`, c: `${span(x.out[0], x.out[x.out.length - 1])}, all at once` }, { e: "Nothing yet", c: `Nothing until the ACK is back` }], a: 1, why: { e: `${one ? `Page ${others} has` : `Pages ${others} have`} already landed. ${one ? "It was" : "They were"} waiting for this one.`, c: `${others} ${one ? "is" : "are"} already in ${code("buffer")}. That is why a stalled download jumps forward again.` } } : null);
          } else if (n && x.exp <= N && !did.rel && once("first")) say([7, 8, 9, 10, 11, 12], `Page ${n} lands. Finn reads it and calls back: "I need page ${x.exp}!"`, `${code(n)} arrives in order and goes straight to the program. The ACK carries ${code(x.exp)}, the number needed next.`,
            range(lost[0] || N, N).some(q => !lost.includes(q)) && lost.length ? null : { q: { e: `Page ${n} lands, and Finn reads it. What does Finn call back?`, c: `${n} arrives. Which number is in the ACK?` }, opts: [{ e: `"I have page ${n}!"`, c: `${n}, the one that came` }, { e: `"I need page ${x.exp}!"`, c: `${x.exp}, the one needed next` }, { e: "Nothing, all is well", c: "None, nothing was lost" }], a: 1, why: { e: "Silence could also mean that the plane was lost. So Finn always calls, and names the page that is needed next.", c: "The sender can't see what arrives, so the receiver answers even when nothing is lost. The ACK names the first number that isn't there yet." } });
          if (x.re) say([14, 15], `Finn still hasn't asked for anything after page ${x.sent}, and Rosa has waited long enough. So page ${x.sent} flies again.`, `No ACK for ${code(x.sent)} before its timer ran out, so it is sent again. That costs more than a full trip there and back.`);
          else if (x.gone) say([16, 17, 20, 21, 23], once("lost") ? `The wind takes page ${x.sent}. Rosa doesn't see it, and can only wait for Finn's calls.` : `Page ${x.sent} is gone as well.`, did.l2 ? `${code(x.sent)} is lost as well. Its timer runs, like the others.` : `${code(x.sent)} is lost on the way, and nobody tells the sender. All it has is a timer.`), did.l2 = true;
          else if (x.sent === 1) say([16, 17, 20, 21, 22, 23], `Rosa throws page 1 and keeps a copy, in case it has to fly again.`, `${code("1")} is on its way, and its timer starts. The sender keeps a copy until the ACK is back.`);
          else if (x.heard > 1 && x.heard <= N && x.heardAll.length === 1 && !m && once("ack")) say([13], `Rosa hears Finn's first call. Everything before page ${x.heard} is safe now, and needs no copy any more.`, `The first ACK is back: ${code("need = " + x.heard)}. Everything before ${x.heard} has arrived for certain.`);
        } else {
          const miss = range(1, n - 1).filter(q => lost.includes(q) && !did["m" + q]);
          if (n && miss.length) {
            miss.forEach(q => did["m" + q] = true);
            say([5, 6], `${pages(miss)} never came, and Finn reads page ${n} straight away. There is a hole in the story, but no waiting.`, `${code(n)} goes straight to the program although ${and(miss)} ${miss.length > 1 ? "are" : "is"} missing. Nothing is held back.`,
              once("skip") ? { q: { e: `${pages(miss)} never came. What does Finn do when page ${n} lands?`, c: `${and(miss)} never came. What does UDP do when ${n} arrives?` }, opts: [{ e: `Calls for page ${miss[0]}`, c: `Asks for ${miss[0]} again` }, { e: "Reads it straight away", c: "Hands it over straight away" }, { e: `Waits for page ${miss[0]}`, c: `Keeps it until ${miss[0]} comes` }], a: 1, why: { e: "Rosa isn't listening, so calling or waiting would bring nothing.", c: "UDP doesn't put packets in order, sends no ACK and repeats nothing. If the program wants more, it must do it itself." } } : null);
          } else if (n && once("first")) say([5, 6], `Page ${n} lands and Finn reads it. Nobody calls back.`, `${code(n)} arrives and goes straight to the program. There is no ACK.`);
          if (x.gone) say([7, 8, 9], once("lost") ? `The wind takes page ${x.sent}. Rosa has no idea, and just throws the next one.` : `Page ${x.sent} is gone too.`, did.l2 ? `${code(x.sent)} is lost too, and again nobody notices.` : `${code(x.sent)} is lost. There is no timer and no ACK, so the sender never finds out.`), did.l2 = true;
          else if (x.sent === 1) say([7, 8, 9, 10], "Rosa throws page 1 and forgets about it at once.", `${code("1")} is sent. The sender keeps no copy.`);
        }
        // one lands and another starts in the same second: two steps, and the first one doesn't show the new flight yet
        parts.forEach(([l, e, c, q], i) => add(l, i < parts.length - 1 ? Object.assign({}, x, { fl: x.fl.filter(f => f.a !== x.t) }) : x, e, c, q));
      }
      const all = lost.length === 0;
      add(careful ? [5, 24] : [3, 11], Object.assign({}, end, { fin: true }), careful ? `Every page is there, in the right order. ${all ? "With no wind, the calls back were only for safety." : `The price: Finn had to wait up to ${many(A, "second")} for the next page. For a story that's worth it.`}` : all ? "All pages arrived, but only by luck: nobody promised it." : `${many(lost.length, "page")} ${lost.length > 1 ? "are" : "is"} missing for ever, but Finn never waited longer than ${many(U, "second")} for the next one. That spoils a story, but it's fine for shouting what happens in a match right now.`,
        careful ? `All ${N} in order. ${all ? "Without loss, TCP and UDP deliver at the same pace here." : `The longest pause was ${many(A, "tick")}. A file can wait for that, a live call can't.`}` : `${end.app.length} of ${N} arrived, longest pause ${many(U, "tick")}. ${all ? "Nothing promised it." : "A call plays on over such a gap; a file would be broken."}`,
        !careful ? { q: all ? { e: "Does Rosa know that every page arrived?", c: "Does the sender know that everything arrived?" } : { e: "Does Rosa know that something was lost?", c: "Does the sender know that something was lost?" }, opts: [all ? { e: "Yes, Rosa threw them all", c: "Yes, it sent them all" } : { e: "Yes, Rosa sees the gap", c: "Yes, UDP reports it" }, { e: "No, Rosa never finds out", c: "No, nothing tells it" }], a: 1, why: { e: "Nobody calls back, so to Rosa a page that landed and a page that was lost look the same.", c: "UDP adds only ports, a length and a checksum. Programs that care add their own numbers and answers, as QUIC does." } } : null);
      return end.app;
    },
    draw(s, { inp: { way, lost, delay }, code: C }) {
      const careful = way === "tcp", max = tcp(lost, delay).length + 1, t = s.t;
      const lanes = range(1, N).map(q => ({ n: C ? (careful ? "seq " : "no. ") + q : "Page " + q, bars: [
        ...s.fl.filter(f => f.q === q).map((f, i) => ({ k: "f" + i, a: f.a, b: f.gone ? f.a + delay * .6 : f.b, v: f.gone ? "x" : f.re ? "2nd" : "", cls: f.gone ? "bad" : f.b > t ? "on" : "" })),
        ...s.hold.filter(h => h.q === q).flatMap(h => { const b = h.b === null ? t + .5 : h.b; return [b > h.a && { k: "h", a: h.a, b, v: "waits", cls: "dim" }, h.b !== null && { k: "o", a: h.b, b: h.b + .6, cls: "ok" }].filter(Boolean); })] }));
      if (careful) lanes.push({ n: C ? "ACKs" : "Calls", bars: s.heardAll.map(([a, v], i) => ({ k: "a" + i, a, b: a + .95, v: v > N && !C ? "ok" : v })) });
      const row = w => { const e = sim(w, lost, delay), a = e[e.length - 1].app; return { k: w, cells: [w === "tcp" ? (C ? "TCP" : "Careful") : C ? "UDP" : "Quick", `${a.length} of ${N}`, pause(a, delay) + (C ? "" : " s")], cls: w === way ? "seen" : "" }; };
      // the yard: what is in the air at this moment, the calls on their way back, and below it what has landed
      const X = f => 84 + 192 * f, slot = q => 130 + 40 * (q - 1), shelf = careful ? 128 : null, desk = careful ? 170 : 128, has = f => s.hold.filter(h => (h.b === null) === f).map(h => h.q), read = has(false), aside = has(true);
      const air = s.fl.filter(f => f.gone ? f.a === t : f.a <= t && t < f.b), thing = C ? "parcel" : "plane", card = (q, y, cls) => ({ k: "p" + q, x: slot(q), y, box: true, bw: 30, v: q, cls: q === s.got && !s.fin ? "on" : cls });
      const calls = careful ? sim(way, lost, delay).filter(e => e.ack && e.t <= t && t <= e.t + delay) : [];
      const yard = { t: "graph", k: "yard", h: desk + 24, cap: t ? `After ${many(t, C ? "tick" : "second")}` : C ? "Before the first packet" : "Before the first throw", alt: C ? `On the way: ${and(air.map(f => f.q + (f.gone ? ", lost" : ""))) || "nothing"}. In app: ${and(read) || "nothing"}. In buffer: ${and(aside) || "nothing"}` : `In the air: ${and(air.map(f => "page " + f.q + (f.gone ? ", taken by the wind" : ""))) || "nothing"}. Read: ${and(read) || "nothing"}. Put aside: ${and(aside) || "nothing"}`,
        nodes: [
          { k: "A", x: 36, y: 40, pic: C ? "laptop" : "woman", v: C ? "sender" : "Rosa", sub: C ? way.toUpperCase() : careful ? "careful" : "quick", tap: "way", lbl: C ? `The sender uses ${way.toUpperCase()}: switch to ${careful ? "UDP" : "TCP"}` : `Rosa is ${careful ? "careful" : "quick"}: make her ${careful ? "quick" : "careful"}` },
          { k: "B", x: 324, y: 40, pic: C ? "desktop" : "man", v: C ? "receiver" : "Finn" }, { k: "r0", x: 88, y: 94, hide: true }, { k: "r1", x: 290, y: 94, hide: true },
          careful && { k: "shelf", x: 22, y: shelf, pic: C ? "memory" : "basket", pw: 30, lab: "right", v: C ? "buffer" : "put aside" }, { k: "desk", x: 22, y: desk, pic: C ? "code" : "book", pw: 30, lab: "right", v: C ? "app" : "read" },
          ...range(1, N).filter(q => !read.includes(q)).map(q => ({ k: "s" + q, x: slot(q), y: desk, box: true, bw: 30, v: q, cls: s.fin ? "bad" : "dim" })), ...read.map(q => card(q, desk, "seen")), ...aside.map(q => card(q, shelf, "wait")),
          ...air.map(f => f.gone ? { k: "x" + f.q, x: X(.5), y: 18, pic: thing, pw: 30, lab: "right", v: f.q, cls: "bad" } : { k: "p" + f.q, x: X((t - f.a + .5) / (delay + .5)), y: 54, pic: thing, pw: 30, lab: "right", v: f.q }),
        ].filter(Boolean),
        msgs: calls.map(e => ({ k: "c" + e.t, a: "r1", b: "r0", v: C ? "ACK " + e.ack : e.ack > N ? "All here" : `Need ${e.ack}`, stop: Math.max(.001, (t - e.t) / delay) })) };
      return [
        { t: "cells", cap: C ? "The six packets" : "The six pages", can: C ? "Press a packet to lose it the first time" : "Press a page: the wind takes its first plane", items: range(1, N).map(q => ({ k: q, pic: C ? undefined : lost.includes(q) ? "wind" : "plane", v: q, sub: lost.includes(q) ? "lost" : C ? "ok" : "safe", cls: lost.includes(q) ? "bad" : "", tap: "p" + q, lbl: `${C ? "Packet" : "Page"} ${q}: ${lost.includes(q) ? "is lost, let it through" : "gets through, lose it"}` })) },
        yard,
        { t: "time", more: true, left: 50, rh: 21, mw: 560, max, now: t, cap: C ? "Ticks: on its way, handed over (green)" : "Seconds: a plane flies, then Finn reads (green)", alt: "When each one was sent, arrived and was read", lanes },
        s.fin ? { t: "table", k: "cmp", more: true, cap: C ? "The same losses, both ways" : "The same wind, both ways", cols: C ? ["", "arrived", "longest pause"] : ["Rosa", "pages", "longest wait"], rows: [row("tcp"), row("udp")] } : null,
      ];
    },
    tap(k, s, inp) { if (k === "way") { inp.way = inp.way === "tcp" ? "udp" : "tcp"; return { inp }; } const q = +k.slice(1); inp.lost = range(1, N).filter(x => x === q ? !inp.lost.includes(q) : inp.lost.includes(x)); return { inp }; },
    goals: [
      { n: { e: "Let Finn read the whole story although two planes are lost", c: "Lose two packets and still hand over all six" }, ok: x => x.end && x.inp.lost.length === 2 && x.result.length === N, by: { inp: { way: "tcp", lost: [2, 5], delay: 2 } },
        hint: { e: "Choose the two planes at the top. Which Rosa throws a lost page again?", c: "Choose two packets at the top. Which protocol sends a lost one again?" }, how: { e: "The wind takes pages 2 and 5. Rosa is careful: she hears which page Finn still needs and throws it again. So in the end, all 6 pages are there.", c: "It loses 2 and 5 with TCP. Neither gets an ACK, so their timers run out and both are sent again. In the end, all six are handed over in order." } },
      { n: { e: "Lose one page on the careful way so that no other page has to wait for it", c: "With TCP, lose one packet without any other one having to wait in the buffer" }, ok: x => x.end && x.inp.way === "tcp" && x.inp.lost.length === 1 && x.s.hold.every(h => h.a === h.b), by: { inp: { way: "tcp", lost: [6], delay: 2 } },
        hint: { e: "A page waits only if it lands after the lost one. Which page has none after it?", c: "Only packets after the lost one wait. Which packet has none after it?" }, how: { e: "The wind takes page 6, the last one. All the others are read already, so nobody waits for it in Finn's pile. Only Finn waits, until page 6 flies again.", c: "It loses packet 6, the last one. All the others are handed over already, so the buffer stays empty. Only the end comes later." } },
      { n: { e: "With one page lost, make Finn wait 9 seconds or more", c: "With one packet lost, get a pause of 9 ticks or more" }, ok: x => x.end && x.inp.lost.length === 1 && pause(x.result, x.inp.delay) >= 9, by: { inp: { way: "tcp", lost: [3], delay: 3 } },
        hint: { e: "Rosa throws a page again only after a flight there and a call back. What makes that longer?", c: "The timer is a bit longer than a round trip. What makes a round trip longer?" }, how: { e: "It makes every plane fly for 3 seconds. The call back takes 3 as well, so Rosa waits longer before she throws page 3 again: Finn waits 9 seconds.", c: "It sets the delay to 3 ticks. The timer is then 2 × 3 + 2 = 8 ticks, so packet 3 comes much later and the pause is 9 ticks." } },
    ],
    think: ["Ask one question: <b>is late still useful?</b> A missing piece of a file is needed whenever it comes. A missing moment of a call is worthless a second later.", "Every promise has a price. \"Complete and in order\" is paid for with waiting, and the wait grows with the distance.", "UDP doesn't mean careless. It means the program decides itself what to repeat and what to drop."],
    life: ["Files, email and most API calls go over TCP: one wrong byte would spoil them.", "Calls and online games often use UDP: a short glitch is better than everybody standing still.", "Many DNS questions are a single UDP packet. If no answer comes, your device just asks again.", "HTTP/3 runs on QUIC, which builds its own numbers, ACKs and resending on top of UDP."],
    map: [["A page on a paper plane", "A packet"], ["The page number", "The sequence number, <code>seq</code>"], ["\"I need page 3!\"", "The ACK, <code>expected</code>"], ["Pages put aside", "<code>buffer</code>"], ["Rosa has waited long enough", "The <code>timer</code> runs out"], ["Finn reads a page", "The program gets the data, <code>app</code>"], ["Careful", "TCP"], ["Quick", "UDP"]],
    limit: "This is a model: the ticks and the waiting time are invented, and no ACK gets lost. Real TCP first opens a connection and counts bytes instead of packets. It usually has one resend timer, not one per packet, and often answers two packets with one ACK. It resends sooner when the same ACK has come back three more times, and it slows down when packets get lost. UDP puts no number on its packets (the ones here are only for you), and they can also arrive in a different order.",
    py: ({ way, lost, delay }) => `${way}(${N}, ${JSON.stringify(lost)}, ${delay})`,
  });
})();
// ==== net.http ====
// HTTP: a tiny server that really applies any request. Send it, send it again, and see which methods change something twice.
(() => {
  const code = t => `<code>${t}</code>`, copy = o => JSON.parse(JSON.stringify(o)), MAX = 8, NEWB = "3 rolls";
  const REASON = { 200: "OK", 201: "Created", 204: "No Content", 401: "Unauthorized", 404: "Not Found" };
  const M = {
    GET: { e: "Show", y: "A question changes nothing, so you may ask as often as you like.", c: `${code("GET")} only reads. It is <b>safe</b>: browsers, caches and search engines may send it at any time.` },
    POST: { e: "New", y: "The baker picks the number of a new order. Before you send it, guess what a second note like this will do.", c: `${code("POST")} goes to ${code("/orders")}, because the server picks the new number. It makes no promise about being sent twice.` },
    PUT: { e: "Set to", y: "This note says how the order should look afterwards, not what to add.", c: `${code("PUT")} sends the whole new version of the thing at this path. The path already says which one.` },
    DELETE: { e: "Remove", y: "This note names one order that should be gone afterwards.", c: `${code("DELETE")} names one thing that should be gone afterwards.` },
  };
  const fresh = s => { s.sent = 0; s.changed = 0; s.first = null; s.reply = null; s.hit = null; s.note++; };
  // the same rules as handle() in the Python, with the lines it runs
  const handle = s => {
    const r = s.req;
    if (!r.auth) return [401, "Who are you?", [6, 7]];
    if (r.m === "POST") {
      if (r.key && s.done[s.note]) return [...s.done[s.note], [6, 8, 9, 10, 11]];
      while (s.next in s.orders) s.next++;
      const n = s.next++; s.orders[n] = NEWB; s.hit = n; const re = [201, "/orders/" + n]; if (r.key) s.done[s.note] = re;
      return [...re, [6, 8, 9, 10, 12, 13, 14, 15, ...(r.key ? [16] : []), 17]];
    }
    const n = r.n, has = n in s.orders;
    if (r.m === "PUT") { s.orders[n] = NEWB; s.hit = n; return [has ? 200 : 201, NEWB, [6, 8, 18, 19, 20, 21]]; }
    if (!has) return [404, "No such order", [6, 8, 18, 22, 23]];
    if (r.m === "DELETE") { delete s.orders[n]; return [204, "", [6, 8, 18, 22, 24, 25, 26]]; }
    s.hit = n; return [200, s.orders[n], [6, 8, 18, 22, 24, 27]];
  };
  const NEXT = { DELETE: "POST", POST: "PUT", PUT: "GET", GET: "DELETE" };   // which method a press on the note chooses
  // one request there and one reply back
  function send(s, add, lose) {
    const r = s.req, was = JSON.stringify(s.orders), again = s.sent > 0, n = r.n, old = s.orders[n], known = r.m === "POST" && r.key && s.done[s.note];
    s.hit = null; const [st, body, L] = handle(s), ch = JSON.stringify(s.orders) !== was;
    if (!s.sent++) s.first = st; if (ch) s.changed++; s.log.push({ m: r.m, n: r.m === "POST" ? null : n, auth: r.auth, key: r.key && r.m === "POST" ? s.note : null, st, body });
    s.reply = null; s.at = "srv";
    const ask = again && !s.asked[r.m] && st !== 401 ? { q: { e: "The very same note arrives again. Will it change the order book?", c: "The very same request arrives again. Will it change the data?" }, opts: [{ e: "Yes, it changes again", c: "Yes, it changes again" }, { e: "No, it stays as it is", c: "No, it stays as it is" }], a: ch ? 0 : 1,
      why: ch ? { e: "\"New\" means one more, every time. The baker can't know that you meant the same order.", c: "POST means \"create one\". Without a key, the server can't tell a retry from a second order." }
        : r.m === "POST" ? { e: "The note number is already on the baker's list, so this must be the same order.", c: "The server has seen this Idempotency-Key and only repeats its first reply." }
        : r.m === "GET" ? { e: "Reading something out doesn't change it.", c: "GET only reads, so repeating it is always fine." }
        : r.m === "PUT" ? { e: "The order already looks the way the note wants it.", c: "PUT describes the final state. Reaching it twice is the same as reaching it once." }
        : s.changed ? { e: "Gone is gone. It can't be removed twice.", c: "After the first DELETE it is gone. The second one has nothing left to change." } : { e: "That order isn't in the book, however often you ask.", c: "Nothing exists at this path, so there is nothing to delete." } } : null;
    if (again && st !== 401) s.asked[r.m] = 1;
    const T = st === 401 ? ["There is no name on the note, and the baker remembers no faces. The book stays closed.", `No ${code("Authorization")} header, so nothing else is even looked at. HTTP is <b>stateless</b>: every request must say again who it is from.`]
      : r.m === "POST" ? known ? [`Note number ${s.note} is already on the baker's list. Nothing new is baked, and the answer is the same as the first time.`, `${code(`a${s.note}`)} is in ${code("done")}, so the first reply is returned and no order is made.`]
        : [again ? "The baker takes it as one more order. Nothing on the note says that it's the same one." : "A new order goes into the book, and the baker gives it the next free number.", again ? `One more order, because every ${code("POST")} creates one. Nothing in the request says "I'm a retry".` : `The server picks the next free number and stores the order.${r.key ? ` The reply is kept in ${code("done")} under the key.` : ""}`]
      : st === 404 ? [`There is no order ${n} in the book, so there is nothing to ${r.m === "GET" ? "read out" : "cross out"}.`, `${code(n)} isn't in ${code("orders")}. The data stays as it was.`]
      : r.m === "GET" ? [`The baker reads order ${n} to you. The book stays exactly as it was.`, `${code(`orders[${n}]`)} is read and nothing is written.`]
      : r.m === "PUT" ? !ch ? [`Order ${n} already says "${NEWB}". Writing the same words again changes nothing.`, `${code(`orders[${n}]`)} gets the value it already has. That is what <b>idempotent</b> means: sending it again has no further effect.`] : old === undefined ? [`There was no order ${n}, so the baker writes it in under the number you gave.`, `${code(n)} didn't exist, so ${code("PUT")} creates it at exactly this path.`] : [`Order ${n} is replaced by what the note says. The old text is gone.`, `The whole value is replaced. To change only one part of a thing there is ${code("PATCH")}.`]
      : [`The baker crosses out order ${n}.`, `${code(`orders[${n}]`)} is deleted.`];
    add(L, s, T[0], T[1], ask);
    s.at = "you"; s.reply = { st, body, lost: !!lose };
    if (lose) s.missed = s.note;
    if (lose) return add(null, s, "The messenger slips, and the baker's answer lands in a puddle. All you know is that nobody answered.", `The reply gets lost on a bad connection. The app only sees a timeout: it can't tell "never arrived" from "done, but the reply is lost".`);
    const go = s.sent === 1 ? 1 : 0, tail = !s.own ? go ? ["And if this note arrives twice as well?", "And if this request arrives twice as well?"] : ["The second note did no harm.", "The second request did no harm."] : go ? ["Now send the same note once more.", "Now send the same request again."] : ["Try another kind of note.", "Try another method."];
    const U = st === 401 ? ["\"Who are you?\" You can fix that yourself: write your name on the note.", `${code("401")}: the server doesn't know who asks. (${code("403")} would mean: I know you, but you may not.) The 4xx family means: the problem is on the client's side.`]
      : st === 404 ? [r.m === "DELETE" && s.first === 204 ? `"No such order." A different answer, but the same book, and that is what counts.` : `"No such order." The baker understood your note, but the number was wrong.`, r.m === "DELETE" && s.first === 204 ? `${code("404")} this time instead of 204. Still idempotent: the promise is about the data, not about the reply.` : `${code("404")}: nothing at this path. 4xx: the problem is on the client's side. 5xx would mean that the server failed.`]
      : r.m === "POST" ? known ? [`${s.missed === s.note ? "The answer you missed the first time, and nothing new in the book. With a number on it, you can repeat a note without fear." : "The same answer as the first time, and nothing new in the book. You can repeat this note without fear."}`, `${code("201")} with the same ${code("Location")} as the first time. With a key, even a ${code("POST")} can be retried safely.`]
        : again && !s.own ? [`"Done, it's order ${s.hit}." This time the answer arrives. But the first note counted as well, so now there are two orders${s.set ? "" : " for you"}.`, `${code("201 Created")} again, and this time the reply arrives. But the first request was done as well, so now there are two orders.`]
        : [again ? `You sent it ${s.sent === 2 ? "twice" : s.sent + " times"} and got ${s.changed} new orders. Now add a number to the note, send it twice and compare.` : `"Done, it's order ${s.hit}." ${tail[0]}`, again ? `${code("201 Created")} again: ${s.sent} requests, ${s.changed} orders. Now add an ${code("Idempotency-Key")}, send it twice and compare.` : `${code("201 Created")}, and ${code("Location")} says where the new order lives. ${tail[1]}`]
      : r.m === "GET" ? [`You know what you wanted to know. ${tail[0]}`, `${code("200 OK")} with the order as the body. ${tail[1]}`]
      : r.m === "PUT" ? [`"Order ${n} is ${NEWB}." ${tail[0]}`, `${code(st + " " + REASON[st])}. ${st === 201 ? "It was new." : "It was there already."} ${tail[1]}`]
      : [`"It's crossed out." ${tail[0]}`, `${code("204 No Content")}: it worked, and there is nothing to send back. ${tail[1]}`];
    add(null, s, U[0], U[1]);
  }
  const START = key => ({ orders: { 1: "2 rolls", 2: "1 cake" }, next: 3, done: {}, req: { m: "POST", n: 2, auth: true, key }, note: 1, sent: 0, changed: 0, first: null, missed: 0, reply: null, hit: null, at: "you", log: [], asked: {} });
  const story = (key, add) => {
    const s = START(key === "yes");
    if (key === "set") {   // the second example: first a note that sets something, then one that adds something
      s.req.m = "PUT"; s.set = true;
      add(null, s, `You want to change your order, number 2. You write how it should be now: ${NEWB}. A messenger carries the note over.`, `The app sends ${code("PUT /orders/2")} with the whole new order as the body.`);
      send(s, add, true); s.at = "you"; s.reply = null;
      add(null, s, "You don't know if the baker got your note, so you write the very same one again.", "The app can't know if the order was changed, so it sends the same request again.");
      send(s, add); s.req = { m: "POST", n: 2, auth: true, key: false }; fresh(s);
      add(null, s, "Your friend wants rolls too. So you write another kind of note: a new order.", `Another order is needed, so the app sends ${code("POST /orders")}.`);
      send(s, add); send(s, add); return s;
    }
    add(null, s, "You want 3 rolls, so you write a note to the baker: a new order, with your name on it. A messenger carries it over.", `The app sends ${code("POST /orders")}: a line with method and path, then headers, an empty line and the body.`);
    send(s, add, true);
    s.at = "you"; s.reply = null;
    add(null, s, "You still want your rolls, so you write the very same note again. That is a natural thing to do.", "The app does what many apps do after a timeout: it sends the same request again.");
    send(s, add);
    if (key === "yes") return s;
    s.req = { m: "DELETE", n: 4, auth: true, key: false }; fresh(s);
    add(null, s, "Two orders, and you wanted one. You write a note to remove order 4.", `One wish, two orders. The app repairs it with ${code("DELETE /orders/4")}.`);
    send(s, add); send(s, add);
    return s;
  };
  function act(s, key, add) {
    const r = s.req, [w, v] = key.split(":");
    if (w === "send") {
      if (r.m === "POST" && Object.keys(s.orders).length >= MAX && r.auth && !(r.key && s.done[s.note])) return add(null, s, "The page in the order book is full. Remove an order first, then send this note.", `This small server holds only ${MAX} orders, so the request wasn't sent. ${code("DELETE")} one first.`);
      return send(s, add);
    }
    s.at = "you";
    if (w === "m") { if (v === r.m) return add(null, s, `Your note already says "${M[v].e.toLowerCase()}". Press Send, or choose another kind.`, `The method is already ${code(v)}. Press Send, or choose another one.`); r.m = v; fresh(s); return add(null, s, M[v].y, M[v].c); }
    if (w === "n") {
      if (r.m === "POST") return add(null, s, "On a note for a new order you can't choose the number: the baker does that. Choose another kind of note first.", `${code("POST")} goes to ${code("/orders")}, and the server picks the number. Choose another method to aim at one order.`);
      if (+v === r.n) return add(null, s, `The note is already about order ${v}. Press Send, or choose another one.`, `The path is already ${code("/orders/" + v)}. Press Send, or choose another one.`);
      r.n = +v; fresh(s); return add(null, s, `The note is now about order ${v}. ${v in s.orders ? "" : "There is no such order in the book at the moment."}`.trim(), `The path is now ${code("/orders/" + v)}. ${v in s.orders ? "" : "Nothing exists there at the moment."}`.trim());
    }
    if (w === "auth") { r.auth = !r.auth; fresh(s); return add(null, s, r.auth ? "Your name is on the note again." : "Now there is no name on the note. See what the baker says to that.", r.auth ? `The ${code("Authorization")} header is back.` : `The ${code("Authorization")} header is gone. See which status comes back.`); }
    if (r.m !== "POST") return add(null, s, `This kind of note needs no number: sending it twice does no harm anyway. Choose "New" to try the number.`, `${code(r.m)} is idempotent, so it can be repeated without a key. Choose ${code("POST")} to see what the key does.`);
    r.key = !r.key; fresh(s); add(null, s, r.key ? "The note now has its own number. If the baker sees that number again, it must be the same note." : "The number is gone. Two equal notes are now two orders.", r.key ? `The request now carries an ${code("Idempotency-Key")}. A retry sends the same key, a new order gets a new one.` : `No ${code("Idempotency-Key")} any more, so a retry looks like a new order.`);
  }
  const replay = (inp, acts) => { const s = story(inp.key, () => {}); for (const a of acts) act(s, a, () => {}); return s; };
  PLAY({
    id: "net.http",
    name: { e: "What if you send the same note twice?", c: "HTTP requests, sent once and sent again" },
    aim: { e: "See what a request asks for, and why some requests are safe to send twice and others aren't.", c: "See why repeating a DELETE does no harm, and repeating a POST does." },
    link: { e: "Your note is the request: its kind is the method, such as POST for new. What comes back is the response. The baker remembers nobody, so your name is on every note.", c: "One request, one response. The method is a promise: GET only reads, PUT and DELETE may be repeated, POST may do something each time. Each request says who you are." },
    story: { e: "You are Noor. A messenger carries your notes to the baker, and the baker keeps all orders in a book.", c: "A small server keeps orders in a dict. An app sends it requests: a method, a path, headers and sometimes a body." },
    task: { e: "Find out what happens to the order book when the same note arrives twice.", c: "Find out what happens to the data when the same request arrives twice." },
    press: { e: "Press the note to change what it asks for. If it names an order, press another one in the book to change that.", c: "Press the request line to change the method. If the path has a number, press another order to change that." },
    watch: { e: "The order book, each time the same note arrives again. Does it change once more?", c: "What is in <code>orders</code>, each time the same request arrives again. Does it change once more?" },
    got: ({ key }) => key === "yes" ? { e: "An answer can get lost, so any note may arrive twice. If a note has its own number, the baker sees that it's the same one. You get the first answer again, and nothing is baked twice.", c: "A reply can get lost, so any request may arrive twice. With an <code>Idempotency-Key</code>, the server sees that it's a retry. It returns its first reply again and creates nothing, so even a POST is safe to repeat." }
      : { e: "An answer can get lost, so any note may arrive twice. \"Remove this order\" does no harm the second time. \"One more order\" counts twice, because the baker can't tell a repeat from a new wish.", c: "A reply can get lost, so any request may arrive twice. A second DELETE does no harm: it's <b>idempotent</b>. A second POST makes one more order, because the server can't tell a retry from a new order." },
    quiz: { q: { e: "You send messages to the heating at home, and any message may arrive twice. Which one does no harm then?", c: "The connection is bad, so your app may send any request twice. Which one does no harm then?" },
      opts: [{ e: "Turn it up by 2 degrees", c: "POST /heating/warmer, body: 2" }, { e: "Switch it over: from on to off, or from off to on", c: "POST /heating/toggle" }, { e: "Set it to 20 degrees", c: "PUT /heating, body: 20" }], a: 2,
      why: { e: "\"Set it to 20\" says how it should be in the end, so a second copy changes nothing. The other two start from how it is right now, so each copy changes it once more.", c: "PUT says what the value should be afterwards, so a second copy changes nothing. The other two start from the current state, so each copy changes it once more." } },
    start: { key: "no" },
    turn: { inp: { key: "set" }, e: "You write two other kinds of notes, and again each one arrives twice. When does the book change again?", c: "Now a PUT and then a POST, and each one is sent twice. When does the data change again?" },
    inputs: [{ k: "key", n: { e: "The first note has", c: "The first POST has" }, t: "pick", opts: [["no", { e: "No number", c: "No key" }], ["yes", { e: "Its own number", c: "Idempotency-Key" }]] }],
    restart: true,
    hint: { e: "Press the note to change its kind, then send it twice: that's where the kinds differ. \"Name\" takes your name off the note.", c: "Press the request line to change the method, then send it twice: that's where they differ. \"Auth\" takes the Authorization header out." },
    code: R`orders = {1: "2 rolls", 2: "1 cake"}
new_id, done = count(3), {}   # done: key -> first reply

# n is the number in /orders/n
def handle(method, n, headers, body):
    if "Authorization" not in headers:
        return 401, "Who are you?"
    if method == "POST":
        key = headers.get("Idempotency-Key")
        if key in done:
            return done[key]
        n = next(i for i in new_id if i not in orders)
        orders[n] = body
        reply = 201, f"/orders/{n}"
        if key:
            done[key] = reply
        return reply
    if method == "PUT":
        status = 200 if n in orders else 201
        orders[n] = body
        return status, body
    if n not in orders:
        return 404, "No such order"
    if method == "DELETE":
        del orders[n]
        return 204, ""
    return 200, orders[n]`,
    run: ({ key }, add) => { const s = story(key, add); return s.log.map(x => x.st); },
    acts: s => [{ k: "send", n: { e: "Send this note", c: "Send request" }, ic: "fwd" }, s.req.m === "POST" && { k: "key", n: s.req.key ? { e: "Remove number", c: "Remove the key" } : { e: "Add a number", c: "Add the key" }, ic: s.req.key ? "minus" : "plus" }].filter(Boolean),
    act(s, key, add, inp, how) {
      let n = 0; const pre = how && how.skipped && !s.own; s.own = 1;   // pressed while the example was still playing
      act(s, key, (l, st, e, c, q) => add(l, st, (pre && !n ? "First the example ran to its end. " : "") + e, (pre && !n++ ? "First the example ran to its end. " : "") + c, q));
    },
    tap: (k, s) => ({ act: k === "kind" ? "m:" + NEXT[s.req.m] : k }),   // a press on the note itself: the next kind
    draw(s, { code: C }) {
      const r = s.req, post = r.m === "POST", body = post || r.m === "PUT", R0 = s.reply;
      const T = [...new Set([r.n, 7])].sort((a, b) => a - b), auth = "Authorization: Bearer ...", EMPTY = "(empty line)";
      const note = { GET: `Please read order ${r.n} to me.`, POST: `A new order, please: ${NEWB}.`, PUT: `Order ${r.n} should be: ${NEWB}.`, DELETE: `Please remove order ${r.n}.` }[r.m];
      const req = C ? [`${r.m} /orders${post ? "" : "/" + r.n} HTTP/1.1`, r.auth && auth, post && r.key && `Idempotency-Key: a${s.note}`, EMPTY, body && NEWB].filter(Boolean) : [note + (r.auth ? " From Noor." : "") + (post && r.key ? ` (Note number ${s.note})` : "")];
      const say = R0 && (C ? `${R0.st} ${REASON[R0.st]}${R0.st === 201 && post ? `, Location: ${R0.body}` : R0.body ? `, ${R0.body}` : ""}` : { 200: `Order ${r.n}: ${R0.body}.`, 201: post ? `Done. It's order ${R0.body.split("/")[2]}.` : `Done. Order ${r.n} is new: ${NEWB}.`, 204: "Done, it's crossed out.", 401: "Who are you?", 404: "There is no such order." }[R0.st]);
      return [
        { t: "cells", more: true, cap: C ? "The request: method" : "Your note: what should happen?", items: Object.keys(M).map(k => ({ k, v: C ? k : M[k].e, tap: "m:" + k, lbl: C ? "Method " + k : "Note: " + M[k].e, cls: k === r.m ? "on" : "" })) },
        { t: "cells", more: true, cap: C ? "Path and headers" : "Which order, and what else is on the note?", items: [...T.map(n => ({ k: "n" + n, v: C ? "/" + n : "No. " + n, tap: "n:" + n, lbl: "Order " + n, cls: post ? "dim" : n === r.n ? "on" : "" })),
          { k: "auth", v: C ? "Auth" : "Name", sub: r.auth ? "on" : "off", tap: "auth", lbl: C ? "Authorization header" : "Your name on the note", cls: r.auth ? "seen" : "" }, { k: "key", v: C ? "Key" : "Note no.", sub: post && r.key ? "on" : "off", tap: "key", lbl: C ? "Idempotency-Key header" : "A number for the note", cls: !post ? "dim" : r.key ? "seen" : "" }] },
        { t: "lines", prose: !C, cap: C ? "On the wire" : "The note, and the baker's answer", items: [...req.map((v, i) => ({ k: "q" + i, pic: C ? undefined : "woman", v, sub: i ? undefined : C ? "request" : "you", cls: v === EMPTY ? "dim" : s.at === "srv" ? "on" : "", tap: i ? undefined : "kind", lbl: C ? `${v}. Change the method` : `Your note: ${v} Change what it asks for` })),
          R0 ? { k: "re" + s.log.length, pic: C ? undefined : R0.lost ? "water" : "cook", v: R0.lost ? (C ? "the reply is lost" : "...the answer is lost") : say, sub: C ? "reply" : "baker", cls: R0.lost || R0.st >= 400 ? "bad" : "ok" } : { k: "no", pic: C ? undefined : "cook", v: "...", sub: C ? "reply" : "baker", cls: "dim" }] },
        { t: "cells", cap: C ? "orders, on the server" : "The baker's order book", can: C ? "Press an order to put it in the path" : "Press an order to write about it", items: Object.entries(s.orders).map(([k, v]) => ({ k, pic: C ? undefined : v.includes("cake") ? "cake" : "bread", v: C ? k : "No. " + k, sub: v, tap: post ? undefined : "n:" + k, lbl: `Order ${k}, ${v}. Choose it`, cls: +k === s.hit ? "on" : "" })), empty: C ? "{}" : "no orders" },
        { t: "vars", more: true, items: [[C ? "this request sent" : "This note sent", s.sent], [C ? "data changed" : "Book changed", s.changed, s.changed > 1 ? "bad" : s.sent > 1 ? "ok" : ""]] },
      ];
    },
    goals: [
      { n: { e: "Change the note, then send it three times so that the book changes only once", c: "Change the request, then send it three times so that the data changes only once" }, ok: x => x.acts.some(a => a !== "send") && x.s.sent >= 3 && x.s.changed === 1, by: { acts: ["m:PUT", "send", "send", "send"] },
        hint: { e: "Choose a note that says how things should be at the end, not what to add.", c: "Choose a method that describes the final state." }, how: { e: "It writes \"order 4 should be 3 rolls\" and sends it three times. The first one changes the book. After that, the order already says it, so nothing changes.", c: "It sends PUT three times. The first one writes order 4. After that, the order already has this value, so nothing changes: PUT is idempotent." } },
      { n: { e: "Ask for a new order, send that note twice, and get only one new order", c: "Send a POST twice yourself and get only one new order" }, ok: x => { const L = x.s.log.slice(-2), a = x.acts.filter(k => k === "send").length; return a >= 2 && x.s.req.m === "POST" && x.s.sent >= 2 && x.s.changed === 1 && L.every(z => z.key); }, by: { acts: ["m:POST", "key", "send", "send"] },
        hint: { e: "How could the baker see that it's the same note and not a new wish?", c: "How can the server tell a retry from a new order?" }, how: { e: "It adds a number to the note and sends it twice. The baker finds that number on the list, so it's the same note. You get the first answer again.", c: "It adds an Idempotency-Key. The second time, the server finds the key in done, returns the first reply and creates nothing." } },
      { n: { e: "Make the baker ask who you are", c: "Get a 401 from the server" }, ok: x => x.s.log.some(z => z.st === 401) && x.s.at === "you", by: { acts: ["auth", "send"] },
        hint: { e: "The baker remembers no faces. What on the note says who you are? Press \"Name\".", c: "The server remembers nobody. Which header says who you are? Press \"Auth\"." }, how: { e: "It takes your name off the note and sends it. The baker remembers no faces, so without a name there's only one answer: \"Who are you?\"", c: "It removes the Authorization header. HTTP is stateless, so the server can't know you from earlier and answers 401." } },
    ],
    think: ["For anything that can be repeated, ask: <b>what if it arrives twice?</b> On a network that will happen.", "\"Set it to 3\" is safe to repeat, \"add 3\" isn't. Whenever you can, say how it should be, not what to add.", "No answer doesn't mean nothing happened. Work may have been done, and only the reply got lost.", "Read a status by its first digit: 2 it worked, 3 look elsewhere, 4 the problem is on your side, 5 the server failed."],
    life: ["Some shops warn you not to press \"Pay\" twice. Good ones send a key with the payment, so a second press does no harm.", "Reload a page that is the answer to a POST, and the browser asks first: it would have to send the POST again.", "A link must never delete anything: programs that follow links send GET to all of them."],
    map: [["The note", "A request"], ["What should happen: show, new, set to, remove", "The method: GET, POST, PUT, DELETE"], ["The number of the order", "The path, <code>/orders/2</code>"], ["Your name on the note", "The <code>Authorization</code> header"], ["The number of the note", "The <code>Idempotency-Key</code> header"], ["The baker's order book", "The data on the server, <code>orders</code>"], ["The baker's answer", "The reply with its status code"], ["The baker remembers no faces", "HTTP is stateless"]],
    limit: "Real requests carry more headers, such as Host and Content-Type. The key is a common custom, not a part of HTTP that every server knows. And a real server would check the login, not only look whether the header is there.",
    pre: "from itertools import count",
    py: (inp, acts) => ["RESULT = []", ...replay(inp, acts).log.map(x => `RESULT.append(handle("${x.m}", ${x.n === null ? "None" : x.n}, {${[x.auth && `"Authorization": "Bearer ..."`, x.key !== null && `"Idempotency-Key": "a${x.key}"`].filter(Boolean).join(", ")}}, "${NEWB}"))`), "RESULT.append({str(k): v for k, v in orders.items()})"].join("\n"),
    out: R => { const s = R.steps[R.steps.length - 1].s; return [...s.log.map(x => [x.st, x.body]), s.orders]; },
  });
})();
// ==== net.httpcodes ====
// HTTP status codes: the learner answers for the server, and a client that believes every word acts on it.
(() => {
  // heals: what makes the same request work after all. at: who notices it, the counter (gateway) or the store room (app)
  const CASES = {
    missing: { code: 404, pic: "magnifier", heals: null, e: "There is no parcel 7", c: "Order 7 doesn't exist", le: "The store room looks on every shelf. There is no parcel 7, and there never was.", lc: "The app looks for order 7 in the database and finds no row.", f: ["no parcel 7", "no row"], we: "However often she comes, parcel 7 won't appear.", wc: "The same request finds the same empty place every time.", te: "Mia checks the number on her receipt. That is the one thing that helps.", tc: "The caller has to fix the order number." },
    closed: { code: 503, pic: "clock", heals: "wait", at: 1, e: "The office is closed for an hour", c: "The service is down for maintenance", le: "The counter doesn't even ask the store room: everyone is out until later.", lc: "The gateway knows that the app is down for maintenance, so it doesn't pass the request on.", we: "Nothing is wrong with the form. The office will open again.", wc: "Nothing is wrong with the request. The service comes back.", te: "\"Closed now\" told her to wait, and waiting was enough.", tc: "503 means: the request is fine, come back later. <code>Retry-After</code> can say when." },
    noid: { code: 401, pic: "idcard", heals: "token", e: "Mia showed no ID", c: "No token was sent", le: "The form is good, but nobody knows who hands it in.", lc: "The app finds no token, so it can't tell who is asking.", f: ["who is it?", "no token"], we: "It only works once she shows her ID.", wc: "Without a token it fails every time. With one it works.", te: "\"Show ID\" told her the one thing that was missing.", tc: "401 means: log in and send it again." },
    other: { code: 403, pic: "person", heals: null, e: "Parcel 7 is someone else's", c: "Order 7 belongs to another user", le: "Mia showed her ID. The store room knows who she is, but parcel 7 isn't hers.", lc: "The token is valid, so the app knows the user. This user has no right to change order 7.", f: ["not hers", "no right"], we: "They know who she is. The answer stays no.", wc: "The user is known. Asking again doesn't give them the right.", te: "She doesn't need to show her ID again: that was never the problem.", tc: "403 means: I know you, and no. Logging in again won't help." },
    torn: { code: 400, pic: "paper", heals: null, e: "Half of the form is torn off", c: "The JSON is cut off in the middle", le: "The store room tries to read the form, but the new address is missing.", lc: "The app can't parse the body: the JSON ends in the middle.", f: ["can't read it", "can't parse"], we: "The same torn form can't be read tomorrow either.", wc: "The same broken body fails the same way every time.", te: "Mia writes a new form. Handing in the torn one again is useless.", tc: "400 means: fix the request before you send another one." },
    moved: { code: 301, pic: "signpost", heals: "base", at: 1, e: "The office moved to Mill Lane for good", c: "The API moved to /v2 for good", le: "This is the old counter. Parcels are now handled in Mill Lane.", lc: "The gateway knows that orders now live under <code>/v2</code>, for good.", we: "It only works at the new address.", wc: "It only works at the new URL.", te: "She also writes the new place down, so next time she goes there at once.", tc: "The new URL is in the <code>Location</code> header. 301 is permanent, so it may be remembered. 308 also keeps the method for sure." },
    late: { code: 409, pic: "truck", heals: null, e: "The van left with parcel 7", c: "Order 7 has already shipped", le: "Parcel 7 is on its way. A new address can't reach the van any more.", lc: "The row says <code>shipped</code>. That state doesn't allow a new address.", f: ["on the van", "shipped"], we: "The van won't turn round, however often she asks.", wc: "The order stays shipped, so the conflict stays.", te: "The form is fine and so is Mia. It just doesn't fit what has happened since.", tc: "409 means: the request conflicts with the current state. Look at the order again, then decide." },
    often: { code: 429, pic: "queue", heals: "wait", at: 1, e: "Mia asked ten times in a row", c: "Too many requests in a short time", le: "The counter doesn't ask the store room. Mia has to let other people in first.", lc: "The gateway counts requests per user. This one is over the limit.", we: "After a pause she may ask again.", wc: "After a pause the client is under the limit again.", te: "A pause was all it took.", tc: "429 means: slow down. <code>Retry-After</code> can say for how long." },
    bug: { code: 500, pic: "bug", heals: null, e: "The office's computer crashes on 7", c: "The app has a bug: order 7 crashes it", le: "The computer in the store room crashes each time someone types in a 7.", lc: "The app throws an exception that nobody catches, always for order 7.", f: ["crash", "exception"], we: "It crashes each time, until somebody repairs the computer.", wc: "The same input meets the same bug, until somebody fixes the code.", te: "Now the office knows that it has to repair something. Mia did nothing wrong.", tc: "A 500 shows up in the server's error counts, so the team hears about it. This client doesn't repeat it." },
    noise: { code: 502, pic: "call", heals: "wait", e: "The store room's phone only crackles", c: "The app sends back a broken answer", le: "The counter rings the store room and hears only noise. It will be better in a while.", lc: "The gateway asks the app, but the answer breaks off in the middle. The app is just restarting.", f: ["krrk", "???"], we: "The line comes back after a while.", wc: "The app has restarted a moment later.", te: "She waited, and the office knows to look at the phone, not at the counter.", tc: "502 comes from the gateway. It says: look at the app behind me." },
    silent: { code: 504, pic: "bell", heals: "wait", lost: 1, e: "Nobody in the store room answers", c: "The app is too slow to answer", le: "The counter rings and rings. Everybody in the store room is busy.", lc: "The gateway asks the app and waits. The time runs out before an answer comes.", we: "Later somebody picks up.", wc: "A moment later the app is fast enough again.", te: "She waited, and the office knows that the store room was the slow part.", tc: "504 comes from the gateway. It says: the app behind me didn't answer in time." },
  };
  const A = {
    200: ["Done!", "OK", "It worked.", "success"], 301: ["We moved", "Moved Permanently", "Go to our new place.", "it's over there now"], 400: ["Can't read", "Bad Request", "Something is wrong with your form.", "the request is malformed"],
    401: ["Show ID", "Unauthorized", "Show us who you are.", "nobody is logged in"], 403: ["Forbidden", "Forbidden", "We know you, and the answer is no.", "I know you, and no"], 404: ["Not here", "Not Found", "We don't have that.", "no such resource"],
    409: ["Too late", "Conflict", "It doesn't fit what has happened since.", "it clashes with the current state"], 429: ["Too often", "Too Many Requests", "Slow down and come back later.", "slow down"], 500: ["Our fault", "Internal Server Error", "A mistake on our side.", "a bug on the server"],
    502: ["Bad line", "Bad Gateway", "The store room talks nonsense just now.", "a broken answer from behind the gateway"], 503: ["Closed now", "Service Unavailable", "Come back later.", "overloaded or in maintenance"], 504: ["No reply", "Gateway Timeout", "The store room doesn't pick up just now.", "no answer from behind the gateway in time"],
  };
  const CODES = Object.keys(A).map(Number), RETRY = [429, 502, 503, 504], K = Object.keys(CASES);
  const MOVE = {
    done: ["She goes home happy", "It returns \"done\""], base: ["She goes to the other office", "It asks at the new URL"], token: ["She shows her ID and asks again", "It logs in and asks again"], wait: ["She waits, then asks again", "It waits, then asks again"], stop: ["She stops asking", "It returns \"stop\""] };
  // what the picture shows for each move: drawing and word, first in the everyday view, then in the code view
  const DO = { done: ["house", "goes home", "terminal", "\"done\""], base: ["signpost", "moves on", "signpost", "new URL"], token: ["idcard", "shows ID", "key", "logs in"], wait: ["hourglass", "waits", "hourglass", ""], stop: ["door", "gives up", "terminal", "\"stop\""] };
  const code = t => `<code>${t}</code>`, name = n => `${n} ${A[n][1]}`;
  const calls = n => `${n} request${n === 1 ? "" : "s"}`;

  PLAY({
    id: "net.httpcodes",
    name: { e: "What should the counter say?", c: "The status code decides what the client does" },
    aim: { e: "See how an answer decides what somebody does next, and why a wrong one costs so much.", c: "See how the status code alone decides what a client does next: stop, fix something or try again." },
    link: { e: "Mia is the program that asks, the counter is the server. \"Not here\" is 404: something must change on her side. \"Closed now\" is 503: the trouble is theirs, so waiting helps.", c: "2xx: it worked. 3xx: ask elsewhere. 4xx: something must change on the client's side. 5xx: the server has the problem. The client sees only this number and acts on it." },
    story: { e: "Mia has moved. She hands in a form: send parcel 7 to my new home. She believes what the counter says, and you choose the words.", c: "A client sends <code>PUT /orders/7/address</code> and acts on the status code alone. You choose which code the server sends." },
    task: { e: "Find out what Mia does when she hears the answer, and if that helps her.", c: "Find out what the client does with the status code, and if that helps." },
    press: { e: "Press an answer, and the counter says that instead. Press the truth to get the next case.", c: "Press a status code to send that one instead. Press the truth to get the next case." },
    watch: { e: "What Mia does after she hears the answer. Would she do the same if she knew the truth?", c: "What the client does after the status code. Would it do the same if it knew the truth?" },
    got: { e: "Mia can only act on what she hears. So the answer must say who has to change something, and whether the same form can work later. A wrong \"Done!\" is the worst: then nobody looks for the mistake.", c: "The client can only act on the status code. So the code must say who has to change something, and whether the same request can work later. A 200 for an error is the worst: then nobody looks for the mistake." },
    quiz: { q: { e: "A parcel can't be delivered today. When does it make sense to try the same address again tomorrow?", c: "When does it make sense to send exactly the same request again a little later?" },
      opts: [{ e: "When the road is closed only today", c: "When the server is too busy just now" }, { e: "When the house number doesn't exist", c: "When a required field is missing" }, { e: "When the person has moved to another town", c: "When the user has no right to do it" }], a: 0,
      why: { e: "The road opens again by itself. The other two stay wrong until somebody changes the address. So the sender has to hear \"wrong address\" and not \"try again later\".", c: "A rush passes, and a 503 says so. The other two stay wrong until somebody changes the request or the rights. That's why they get a 400 (or 422) and a 403." } },
    start: { fact: "closed", say: 503 }, restart: true,
    turn: { inp: { fact: "missing", say: 404 }, e: "Another day, another truth: there is no parcel 7, and the counter says so. What does Mia do this time?", c: "Another case: order 7 doesn't exist, and the server says so. What does the client do this time?" },
    inputs: [],
    tries: [
      { n: { e: "No such parcel, \"Closed now\"", c: "503 instead of 404" }, inp: { fact: "missing", say: 503 } },
      { n: { e: "Someone else's, \"Show ID\"", c: "401 instead of 403" }, inp: { fact: "other", say: 401 } },
      { n: { e: "New office, \"We moved\"", c: "301 to a new URL" }, inp: { fact: "moved", say: 301 } },
    ],
    random(r) { const fact = K[Math.floor(r() * K.length)]; return { fact, say: r() < .35 ? CASES[fact].code : CODES[Math.floor(r() * CODES.length)] }; },
    hint: { e: "Press another answer and watch what Mia does with it. Press the truth for a new case.", c: "Press another status code and watch the client. Press the truth for a new case." },
    code: ({ say }) => R`RETRYABLE = {429, 502, 503, 504}

def answer(req):
    if works(req):
        return 200
    return ${say}    # your choice

def call(req, max_tries=3):
    log = []
    for attempt in range(max_tries):
        status = answer(req)
        log.append(status)
        if status < 300:
            return "done", log
        if status == 301:
            req["base"] = NEW_BASE
        elif status == 401 and not req["token"]:
            req["token"] = log_in()
        elif status in RETRYABLE:
            wait(2 ** attempt)
        else:
            return "stop", log
    return "gave up", log`,
    run({ fact, say }, add) {
      const F = CASES[fact], hide = fact === "other" && say === 404, right = say === F.code || hide, log = [], s = { msg: null, n: 0, log, token: fact !== "noid", base: false, waited: 0, thinks: "?", changed: false, end: "", on: "" };
      let sent = 0; const msg = (a, b, e, c, cls, stop) => { s.msg = { a, b, e, c, cls, stop, k: ++sent }; };
      const works = () => F.heals === "wait" ? s.waited > 0 : F.heals ? !!s[F.heals] : false;
      const yes = (q, a, why) => ({ q, opts: a ? [{ e: "No, the same answer again", c: "No, the same code again" }, { e: "Yes, now it works", c: "Yes, now it returns 200" }] : [{ e: "Yes, now it works", c: "Yes, now it returns 200" }, { e: "No, the same answer again", c: "No, the same code again" }], a: 1, why });
      add(null, s, `At the top you see the truth. Mia doesn't. She only hears what you let the counter say, and right now that's "${A[say][0]}".`, `At the top you see the truth. The client doesn't. It only gets the status code from ${code("answer")}, and right now that's ${code(say)}.`);
      let end = "";
      for (let t = 0; t < 3 && !end; t++) {
        s.n = t + 1; s.on = "gate"; s.act = ""; msg("me", "gate", "form for 7", "PUT order 7", "");
        const ok = works(), first = !t;
        if (first) add([10, 11], s, `Mia hands in her form. Handing it in twice does no harm: the parcel still gets one new address.`, `${code("call")} sends the request. It's a PUT, so repeating it does no harm: the address ends up the same.`);
        const early = !ok && F.heals === "wait";   // sent to another place, but it was the time that was wrong
        const ask = t === 1 ? yes({ e: "Mia asks a second time. Does it work now?", c: "The second request goes out. Does it work now?" }, ok, early ? { e: "She went to another place at once. Only time would have helped.", c: "It asked elsewhere at once. Only waiting would have helped." } : { e: F.we, c: F.wc }) : null;
        if (ok) { s.changed = true; msg("app", "gate", "changed", "saved", "ok"); }
        else if (F.at) s.msg = null; else if (F.lost) msg("gate", "app", "hello?", "PUT", "bad", .5); else msg("app", "gate", F.f[0], F.f[1], "bad");
        const pre = first ? [4] : [10, 11, 4];
        if (ok) add(pre, s, `This time nothing is in the way, so the store room writes the new address on parcel 7.`, `${code("works(req)")} is true now. The app saves the new address.`, ask);
        else if (first) add(pre, s, F.le, F.lc);
        else add(pre, s, s.base ? `Visit ${t + 1}, at the other office. They can't help her there either.` : t > 1 ? `Visit 3 with the same form. Nothing has changed since last time.` : `Visit 2 with the same form. Asking again only helps if something has changed, and nothing has.`, `Request ${t + 1}: ${code("works(req)")} is still false. ${t > 1 ? "The request is the same, and so is the problem." : "A retry only helps if something has changed in between."}`, ask);
        const st = ok ? 200 : say; log.push(st); s.on = "me"; msg("gate", "me", A[st][0], String(st), st === 200 ? "ok" : "bad");
        add(ok ? [5, 12] : [6, 12], s, ok ? `So the counter says "Done!", and it's true.` : t ? `Again Mia hears "${A[say][0]}". She still can't know what the real trouble is.` : `The counter says "${A[say][0]}". That means: ${A[say][2].charAt(0).toLowerCase() + A[say][2].slice(1)}`, ok ? `So ${code("answer")} returns 200, and it's true.` : t ? `Again ${code(say)}. The real reason still doesn't reach the client.` : `It returns ${code(name(say))}: ${A[say][3]}. The client has nothing else to go by.`);
        const mv = st < 300 ? "done" : st === 301 ? "base" : st === 401 && !s.token ? "token" : RETRY.includes(st) ? "wait" : "stop";
        const L = { done: [13, 14], base: [13, 15, 16], token: [13, 15, 17, 18], wait: [13, 15, 17, 19, 20], stop: [13, 15, 17, 19, 22] }[mv];
        const others = ["wait", "stop", "done", "base", "token"].filter(x => x !== mv).slice(0, 2), O = (say + t) % 2 ? [others[0], mv, others[1]] : [others[0], others[1], mv], shown = st === 401 && s.token;
        const q = first ? { q: shown ? { e: `Mia hears "${A[st][0]}", but she has shown it already. What does she do now?`, c: `The client gets ${st}, although it sent a valid token. What does it do now?` } : { e: `Mia hears "${A[st][0]}". What does she do now?`, c: `The client gets ${st}. What does it do now?` }, opts: O.map(x => ({ e: MOVE[x][0], c: MOVE[x][1] })), a: O.indexOf(mv), why: { done: { e: "A yes is a yes. She has no reason to doubt it.", c: "Everything below 300 counts as success. The client doesn't read the body to check." }, base: { e: "The answer names a new place, so she takes her form there.", c: "301 means: look elsewhere. The Location header says where." }, token: { e: "The answer asks who she is, and she can fix that.", c: "401 means not logged in, and that is something the client can fix." }, wait: { e: "The answer blames the moment, not the form. So the same form may work later.", c: "Codes in RETRYABLE say that the moment is bad, not the request." }, stop: { e: say === 401 ? "She has already shown her ID. She has nothing else to show." : "The answer doesn't say that waiting helps. The same form would get the same answer.", c: say === 401 ? "It already sent a valid token. Logging in again would change nothing." : "This code isn't in RETRYABLE: repeating the same request won't help." } }[mv] } : null;
        s.on = "me";
        if (mv === "done") { s.thinks = "changed"; end = "done"; }
        if (mv === "stop") { s.thinks = "not changed"; end = "stop"; }
        if (mv === "base") { s.base = true; } if (mv === "token") s.token = true; if (mv === "wait") s.waited += 2 ** t;
        s.msg = null; s.act = mv;
        const E = { done: `Mia goes home and tells everyone the new address.`, base: s.base && t ? `So she is sent on once more. Nobody tells her that she is going round in circles.` : `Mia takes her form to the other office. The answer said that this is the place.`, token: `Mia shows her ID. Now they know who is asking.`, wait: t === 2 ? "Mia has waited again and again. Three visits are her limit." : `Mia waits a while before she comes back${t ? ", longer than last time. If they are busy in there, that gives them time" : ". Running back at once wouldn't help"}.`, stop: `Mia puts the form away. By what she was told, asking again is useless.` }[mv];
        const C = { done: `${code("status &lt; 300")}, so the client is finished and reports success.`, base: t ? "Another 301, so it changes the URL again. That's a redirect loop: clients count and stop at some point." : `It takes the new URL from the answer and will ask there.`, token: `It logs in and keeps the token for the next request.`, wait: t === 2 ? "It waits once more, but that was the last of <code>max_tries</code>." : `It waits ${code(`2 ** ${t}`)} = ${2 ** t} s${t ? ", twice as long as before" : ""}. Waiting longer each time lets a busy server recover.`, stop: say === 401 ? "It has a token already, so 401 leaves nothing to try." : `${code(st)} isn't in ${code("RETRYABLE")}. The same request would get the same answer.` }[mv];
        add(L, s, E, C, q);
      }
      if (!end) { end = "gave up"; s.thinks = "not changed"; s.act = "stop"; }
      s.end = end; s.right = right; s.on = "";
      const lie = end === "done" && !s.changed, miss = end === "stop" && F.heals, how = { wait: ["after a break", "after a pause"], token: ["with her ID", "with a token"], base: ["in Mill Lane", "at the new URL"] }[F.heals];
      const [e, c] = hide ? ["Some offices say this on purpose, so that Mia doesn't even learn that somebody else has a parcel 7. The price: she can't tell it from a wrong number.", `403 fits, but many APIs send 404 here on purpose. A stranger then can't find out that order 7 exists.`]
        : right ? [`The answer fits the truth. ${F.te}`, F.tc]
        : lie ? ["Mia is sure that all is well, but the address was never changed. A nice yes is the worst answer here: nobody will ever look into it.", "The client reports success and nothing was saved. The monitoring trusts the 200 too, so the error stays hidden."]
        : miss ? [`Mia gives up, although it would have worked ${how[0]}. The wrong answer cost her the change.`, `The client stops, although the request would have worked ${how[1]}. The wrong code turned a small problem into a failure.`]
        : end === "done" ? ["It worked, because this answer also means \"later\". But the office will look for the mistake in the wrong place.", `It worked: ${say} and ${F.code} are both retried. But the code blames the wrong thing, so the team looks in the wrong place.`]
        : end === "stop" ? [`Stopping is right, but Mia now looks for the wrong mistake. She heard "${A[say][0]}", and that isn't the problem.`, `Stopping is right, but ${code(name(say))} names the wrong reason. Whoever reads it fixes the wrong thing.`]
        : [`Three visits for nothing. "${A[say][0]}" sounded as if ${say === 301 ? "the other office" : "one more try"} could help, and ${F.heals ? "it hid what would really have helped" : "it couldn't"}.`, `${calls(3)} for nothing. The code promised that ${say === 301 ? "the new URL" : "trying again"} helps. If thousands of clients do this, they can bring a server down.`];
      const q = log.length > 1 ? null : lie ? { q: { e: "Does parcel 7 have the new address now?", c: "Is the new address saved?" }, opts: [{ e: "Yes, the counter said so", c: "Yes, the code was 200" }, { e: "No, nothing was changed", c: "No, nothing was saved" }], a: 1, why: { e: "What the counter says and what really happened are two things.", c: "The code is what the server says, not what it did. They must agree." } }
        : { q: { e: `Mia is gone. ${F.heals ? `Could her wish still have come true ${how[0]}` : "Would the same form have worked after a break"}?`, c: `The client stopped. Would the ${F.heals ? `request have worked ${how[1]}` : "same request have worked after a pause"}?` }, opts: [{ e: "Yes", c: "Yes" }, { e: "No", c: "No" }], a: F.heals ? 0 : 1, why: { e: F.we, c: F.wc } };
      add(end === "gave up" ? [10, 23] : null, s, e, c, q);
      return [end, log];
    },
    draw(s, { inp, code: C, end }) {
      const F = CASES[inp.fact], per = C ? 6 : 3, rows = []; for (let i = 0; i < 12; i += per) rows.push(CODES.slice(i, i + per));
      // Mia stands at the counter from the form until the answer. Then she walks back and does what she was told
      const me = !C && s.n && !s.act ? 94 : 34, uses = k => s.msg && (s.msg.a === k || s.msg.b === k) ? "on" : "", act = DO[s.act];
      return [
        { t: "graph", w: 300, h: 168, mw: 400, alt: C ? "The truth, the client, the gateway and the app" : "The truth, Mia, the counter and the store room",
          nodes: [
            { k: "truth", x: 24, y: 22, pic: F.pic, pw: 34, lab: "right", v: C ? F.c : F.e, sub: `the truth, case ${K.indexOf(inp.fact) + 1} of ${K.length}`, tap: "case", lbl: `The truth: ${C ? F.c : F.e}. Press for the next case` },
            { k: "me", x: me, y: 106, pic: C ? "laptop" : "woman", v: C ? "client" : "Mia", sub: s.n ? (C ? "try " : "visit ") + s.n : "", cls: s.on === "me" ? "on" : "" },
            act && { k: "do", x: 92, y: 114, pic: act[C ? 2 : 0], pw: 34, v: !C ? act[1] : s.act === "wait" ? `wait ${2 ** (s.n - 1)} s` : s.end ? `"${s.end}"` : act[3] },
            { k: "gate", x: 158, y: 106, pic: C ? "server" : "counter", v: C ? "gateway" : s.base ? "Mill Lane" : "Counter", sub: C ? (s.base ? "/v2/orders" : "/orders") : "", cls: s.on === "gate" ? "on" : "" },
            { k: "app", x: 264, y: 106, pic: C ? "code" : "warehouse", v: C ? "app" : "Store room", sub: !s.end ? "" : C ? (s.changed ? "saved" : "not saved") : s.changed ? "new address" : inp.fact === "missing" ? "no parcel 7" : "old address", cls: s.end ? (s.changed ? "ok" : s.thinks === "changed" ? "bad" : "") : uses("app") },
            { k: "hme", x: me, y: 62, hide: true }, { k: "hgate", x: 158, y: 62, hide: true }, { k: "happ", x: 264, y: 62, hide: true },
          ].filter(Boolean),
          edges: [{ a: "me", b: "gate", cls: uses("me") }, { a: "gate", b: "app", cls: uses("app") }],
          msgs: s.msg ? [{ k: s.msg.k, a: "h" + s.msg.a, b: "h" + s.msg.b, v: C ? s.msg.c : s.msg.e, cls: s.msg.cls, stop: s.msg.stop }] : [] },
        { t: "vars", more: true, items: [[C ? "client's log" : "Mia heard", s.log.length ? C ? s.log.join(", ") : s.log.map((x, i) => s.log[i - 1] === x ? null : A[x][0] + (s.log.filter(y => y === x).length > 1 ? `, ${s.log.filter(y => y === x).length} times` : "")).filter(Boolean).join(", then ") : C ? "[ ]" : "nothing yet"], ...(end ? [[C ? "client thinks" : "Mia thinks", s.thinks, ""], [C ? "really" : "Really", s.changed ? "changed" : "not changed", (s.thinks === "changed") === s.changed ? "ok" : "bad"]] : [])] },
        { t: "grid", cap: C ? `Your status code: ${name(inp.say)}` : undefined, can: C ? "Press the status code to send" : "Press what the counter says", cells: rows.map(r => r.map(n => ({ v: C ? n : A[n][0], tap: "s" + n, lbl: C ? `Send ${name(n)}` : `Let the counter say: ${A[n][0]}`, cls: n === inp.say ? (end ? (s.right ? "ok" : "bad") : "on") : "" }))) },
      ];
    },
    tap(k, s, inp) { if (k === "case") inp.fact = K[(K.indexOf(inp.fact) + 1) % K.length]; else inp.say = +k.slice(1); return { inp }; },
    goals: [
      { n: { e: "Mia showed no ID. Choose the answer that gets her what she wants on her second visit", c: "No token was sent. Choose the code that makes the second request work" }, ok: x => x.end && x.inp.fact === "noid" && x.s.changed && x.result[1].length === 2 && x.s.right, by: { inp: { fact: "noid", say: 401 } },
        hint: { e: "Press the truth until Mia has shown no ID. What does she have to hear, so that she does the right thing?", c: "Press the truth until no token was sent. Which code tells the client to log in?" }, how: { e: "The counter says \"Show ID\". That names the one thing that is missing, so Mia shows it, and her second visit works.", c: "It sends 401. That means \"log in first\", so the client gets a token and sends the request again. The log is 401, 200." } },
      { n: { e: "Send Mia home happy, although nothing was changed", c: "Make the client report \"done\" although nothing was saved" }, ok: x => x.end && x.result[0] === "done" && !x.s.changed, by: { inp: { fact: "missing", say: 200 } },
        hint: { e: "Mia believes every word. What would she like to hear?", c: "The client believes the code. Which one means that all is well?" }, how: { e: "There is no parcel 7, but the counter says \"Done!\". Mia believes it and goes home, so nobody ever looks for the mistake.", c: "Order 7 doesn't exist, but the server sends 200. The client checks nothing else, so it reports \"done\" and the error stays hidden." } },
      { n: { e: "Make Mia give up, although waiting would have been enough", c: "Make the client return \"stop\" although a retry would have worked" }, ok: x => x.end && x.result[0] === "stop" && CASES[x.inp.fact].heals === "wait", by: { inp: { fact: "closed", say: 404 } },
        hint: { e: "Choose a truth that gets better by itself. Then look for an answer that doesn't speak of \"later\".", c: "Choose a case that heals with time, and a code that isn't in RETRYABLE." }, how: { e: "The office is only closed for an hour, but the counter says \"Not here\". That sounds as if there were no parcel 7, so Mia stops asking.", c: "The service is down for a moment, but the server sends 404. That code isn't in RETRYABLE, so the client stops, although waiting would have helped." } },
    ],
    think: ["Ask <b>whose turn is it now?</b> 4xx: the one who asked has to do something. 5xx: the server's side has to. 3xx: what you want is somewhere else.", "Then ask <b>could the same request work later?</b> If yes, say so with 503 or 429. If no, never tell anyone to come back.", "An answer is read by programs, not only by people. Say what went wrong in the code itself, not only in the text under it."],
    life: ["A web page shows 404 when you follow an old link: the page isn't there, and pressing reload won't bring it back.", "Apps ask you to log in again when the server answers 401.", "Many services answer 429 when a program asks too often, and tell it how long to wait.", "Teams get an alarm when the share of 5xx answers goes up. An API that says 200 for everything never sets it off."],
    map: [["Mia", "The client"], ["The counter", "A gateway (proxy) in front of the app"], ["The store room", "The app behind it"], ["The form for parcel 7", "<code>PUT /orders/7/address</code>"], ["What the counter says", "The status code"], ["Coming back later", "A retry, waiting longer each time"], ["\"Show ID\" and \"Forbidden\"", "401 and 403"]],
    limit: "This client and its world are a small model: a problem that passes is always over after one wait. After a real 502 or 504, the app may have done the work all the same. Good clients also add some chance to the waiting time, so that they don't all come back in the same second, and they repeat a POST only with an idempotency key.",
    pre: R`NEW_BASE = "/v2"
NOW = 0
HEALS = None
def wait(seconds):
    global NOW
    NOW += seconds
def log_in(): return "token"
def works(req):
    return NOW > 0 if HEALS == "wait" else bool(req[HEALS]) if HEALS else False`,
    py: ({ fact }) => `HEALS = ${CASES[fact].heals ? `"${CASES[fact].heals}"` : "None"}\nNOW = 0\nRESULT = call({"base": None, "token": ${fact === "noid" ? "None" : '"token"'}})`,
  });
})();
