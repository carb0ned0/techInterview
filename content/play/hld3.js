// ==== hld.ratelimit ====
// Rate limiting: hearts in a game. A token bucket lets a burst in and then keeps a steady pace; a fixed window can let double through at its edge.
(() => {
  const BURST = 5, END = 36;
  const TOKEN = R`class TokenBucket:
    def __init__(self, capacity, every):
        self.capacity = capacity
        self.every = every         # seconds for one token
        self.tokens = capacity
        self.last = 0              # last time one dropped in

    def refill(self, now):
        new = (now - self.last) // self.every
        self.tokens = min(self.capacity, self.tokens + new)
        self.last += new * self.every

    def allow(self, now):
        self.refill(now)
        if self.tokens >= 1:
            self.tokens -= 1
            return 200, 0
        return 429, self.last + self.every - now`;
  const FIXED = R`class FixedWindow:
    def __init__(self, limit, window):
        self.limit = limit
        self.window = window       # length in seconds
        self.number = 0            # which window we are in
        self.count = 0

    def allow(self, now):
        number = now // self.window
        if number != self.number:
            self.number = number
            self.count = 0
        if self.count < self.limit:
            self.count += 1
            return 200, 0
        return 429, (number + 1) * self.window - now`;
  const code = t => `<code>${t}</code>`, num = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, tok = i => i.rule === "token", win = i => i.cap * i.every;
  const once = (s, k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);
  // what is in the bucket now, or how much of this window is left
  const have = (s, i, t = s.t) => tok(i) ? Math.min(i.cap, s.tokens + Math.floor((t - s.last) / i.every)) : Math.floor(t / win(i)) === s.number ? i.cap - s.count : i.cap;
  const nextIn = (s, i) => tok(i) ? i.every - (s.t - s.last) % i.every : win(i) - s.t % win(i);
  function allow(s, i) {
    if (tok(i)) {
      const n = Math.floor((s.t - s.last) / i.every); s.tokens = Math.min(i.cap, s.tokens + n); s.last += n * i.every;
      if (s.tokens >= 1) { s.tokens--; return [200, 0]; }
      return [429, s.last + i.every - s.t];
    }
    const n = Math.floor(s.t / win(i)); if (n !== s.number) { s.number = n; s.count = 0; }
    if (s.count < i.cap) { s.count++; return [200, 0]; }
    return [429, (n + 1) * win(i) - s.t];
  }
  function ask(s, i, n, add, q) {
    const was = have(s, i), fresh = !tok(i) && Math.floor(s.t / win(i)) !== s.number, R0 = Array.from({ length: n }, () => allow(s, i)), good = R0.filter(r => r[0] === 200).length, no = n - good, wait = no ? R0[n - 1][1] : 0;
    s.got.push(...R0.map(r => r[0])); s.waits.push(...R0.map(r => r[1]));
    const h = s.hist.find(x => x.t === s.t); if (h) { h.ok += good; h.no += no; } else s.hist.push({ t: s.t, ok: good, no });
    s.retry = no ? wait : null;
    const near = s.hist.filter(x => x.t >= s.t - 1).reduce((a, x) => a + x.ok, 0), dbl = !tok(i) && near > i.cap;
    // the lines of the first call, and of the last one when it ended differently
    const L = tok(i) ? { in: [14, 9, 10, 11, 15, 16, 17], out: [14, 9, 10, 11, 15, 18] } : { in: [9, 10, ...(fresh ? [11, 12] : []), 13, 14, 15], out: [9, 10, ...(fresh && !good ? [11, 12] : []), 13, 16] };
    add([...(good ? L.in : []), ...(no ? L.out : [])], s,
      `${n === 1 ? "You start a round." : `You want to start ${n} rounds, one right after the other.`} ${!no ? `${good === 1 ? "It costs a heart" : `They cost ${good} hearts`}, and ${have(s, i) ? num(have(s, i), "heart") + (have(s, i) === 1 ? " is" : " are") : "no heart is"} left.` : `${good ? `${good} ${good === 1 ? "works" : "work"}, then the hearts are gone.` : "No heart, no round."} The game says: "Come back in ${num(wait, "minute")}."`}${dbl ? ` That makes ${near} rounds within two minutes, although the rule says ${i.cap}.` : ""}`,
      `${n === 1 ? "One request." : `${n} requests at the same second.`} ${good ? `${good} × ${code("200")}${no ? ` and ${no} × ${code("429")}` : ""}.` : `${no === 1 ? "" : no + " × "}${code("429")}.`} ${no ? `${code("Retry-After: " + wait)} tells the client when ${tok(i) ? "the next token drops in" : "the next window starts"}.` : tok(i) ? `${n === 1 ? "It" : "Each one"} took a token: ${was} before, ${s.tokens} now.` : `${code("count")} is ${s.count} of ${i.cap} in this window.`}${dbl ? ` ${near} got in within two seconds, with a limit of ${i.cap} for ${win(i)} s.` : ""}`, q);
  }
  function wait(s, i, n, add, q) {
    const was = have(s, i), w0 = Math.floor(s.t / win(i)), drops = tok(i) ? Math.floor((s.t + n - s.last) / i.every) - Math.floor((s.t - s.last) / i.every) : 0;
    s.t += n; s.retry = null;
    const now = have(s, i), edge = Math.floor(s.t / win(i)) !== w0, lost = drops - (now - was);
    add(null, s, `${num(n, "minute")} later. ${tok(i) ? !drops ? `No new heart yet: the next one comes in ${num(nextIn(s, i), "minute")}.` : lost > 0 ? `${now - was ? `${num(now - was, "heart")} came in. ` : ""}${now - was ? "The others found" : "New hearts came, but they found"} no free place: ${i.cap} is the most you can have.` : `${num(drops, "new heart")} came in. ${i.every === 1 ? "One comes every minute" : `One is due every ${i.every} minutes, at ${[0, 1, 2].map(k => (Math.floor(s.t / i.every) + k) * i.every).join(", ")} and so on`}, whether you play or not.` : edge ? `The bell rings, and all ${i.cap} hearts are back at once.` : `The bell hasn't rung, so there are no new hearts. The next ${i.cap} come in ${num(nextIn(s, i), "minute")}.`}`,
      `${code("now = " + s.t)}. ${tok(i) ? `Nothing runs while time passes. The next ${code("allow")} works out from ${code("last")} that ${drops ? `the bucket ${now === i.cap ? "is full" : `holds ${now}`}` : "no token came in"}.` : edge ? `This is window number ${Math.floor(s.t / win(i))}. The next request will set ${code("count")} back to 0.` : `Still window number ${w0}, so ${code("count")} stays.`}`, q);
  }

  PLAY({
    id: "hld.ratelimit",
    name: { e: "Five hearts, and then you wait", c: "Token bucket and fixed window" },
    story: { e: "In a phone game, every round costs a heart. When the hearts are gone, you have to wait for new ones. There are two ways to hand out hearts, and only one of them really slows you down.", c: "A round is a <b>request</b>, a heart is a <b>token</b>. The limiter answers <code>200</code> or <code>429</code>. Send bursts at two algorithms and look at what gets through." },
    start: { rule: "token", cap: 5, every: 2 }, restart: true,
    inputs: [
      { k: "rule", n: { e: "New hearts come", c: "Algorithm" }, t: "pick", opts: [["token", { e: "One at a time", c: "Token bucket" }], ["fixed", { e: "All at once", c: "Fixed window" }]] },
      { k: "cap", n: { e: "Places for hearts", c: "Capacity or limit" }, t: "range", min: 2, max: 6 },
      { k: "every", n: { e: "Minutes per heart", c: "Seconds per token" }, t: "range", min: 1, max: 3 },
    ],
    tries: [
      { n: { e: "All hearts at once", c: "Burst at a window edge" }, inp: { rule: "fixed", cap: 5, every: 2 } },
      { n: { e: "Only 2 places", c: "A tiny bucket" }, inp: { rule: "token", cap: 2, every: 1 } },
    ],
    random: r => ({ rule: r() < .6 ? "token" : "fixed", cap: 2 + Math.floor(r() * 5), every: 1 + Math.floor(r() * 3) }),
    hint: { e: "Press a heart to start a round. Change how many places there are and how fast new hearts come.", c: "Press a token to send a request. Change the size and the refill rate, then send bursts." },
    code: i => tok(i) ? TOKEN : FIXED,
    run(i, add) {
      const s = { t: 0, tokens: i.cap, last: 0, number: 0, count: 0, hist: [], got: [], waits: [], retry: null, asked: {}, mine: null }, T = tok(i), W = win(i);
      const g2 = T ? Math.min(BURST, Math.max(0, i.cap - BURST) + 1) : Math.min(BURST, i.cap);
      add(null, s, T ? `You have ${i.cap} hearts. A new one comes every ${i.every === 1 ? "minute" : i.every + " minutes"}, but there are only ${i.cap} places.` : `You have ${i.cap} hearts. Every ${W} minutes, when the bell rings, the game fills them all up again. On average that's one every ${i.every === 1 ? "minute" : i.every + " minutes"}.`, T ? `The bucket is full: ${i.cap} tokens. One drops in every ${i.every} s, and a full bucket takes no more.` : `At most ${i.cap} requests in each window of ${W} s. That's the same average as a bucket with one token every ${i.every} s.`);
      const most = i.cap + Math.floor((W - 1) / i.every);
      wait(s, i, W - 1, add, { q: { e: `You don't play for ${num(W - 1, "minute")}. How many hearts do you have then?`, c: `No request for ${W - 1} s. How many requests could go through then?` }, opts: [`${most}`, `${i.cap}`, `${i.cap - 1}`], a: 1, why: T ? { e: "There are only so many places. Hearts that come while all places are full are gone, so you can't save them up for weeks.", c: "min(capacity, ...) stops the bucket from overflowing. So the capacity is the biggest burst there can ever be." } : { e: "The number only goes back to full when the bell rings. Nothing is saved up.", c: "The count belongs to one window. What wasn't used isn't carried over." } });
      ask(s, i, BURST, add);
      wait(s, i, 1, add);
      const a = [...new Set([g2, 0, 2, BURST])].slice(0, 3).sort((x, y) => x - y);
      ask(s, i, BURST, add, { q: { e: `Again you want ${BURST} rounds, one minute later. How many work?`, c: `One second later, another burst of ${BURST}. How many get 200?` }, opts: a.map(String), a: a.indexOf(g2), why: T ? { e: i.cap > BURST ? "One heart was left, and one new heart has come in." : "The first burst took everything, and only one new heart came in since then.", c: i.cap > BURST ? "One token was left, and one dropped in." : `The burst emptied the bucket. Since then, one token has dropped in.` } : { e: `The bell has just rung, so all hearts are back. The game doesn't look at what you did a minute ago.`, c: `A new window starts at ${W}, so count is 0 again. The limiter has forgotten the burst one second earlier.` } });
      if (s.retry) { wait(s, i, T ? s.retry : 1, add); ask(s, i, 1, add); }
      const top = s.hist.filter(x => x.t === W - 1 || x.t === W).reduce((x, y) => x + y.ok, 0);
      s.retry = null; s.mine = s.got.length;
      add(null, s, T ? `Around minute ${W}, ${top} rounds got through, and from then on only one every ${i.every === 1 ? "minute" : i.every + " minutes"}. Now it's your turn: press the hearts, or let new ones come all at once.` : `${top} rounds in two minutes, with a rule that says ${i.cap} in ${W} minutes. Now it's your turn: can you do it again at the next bell?`, T ? `${top} requests got through around ${code("now = " + W)}, then only the refill rate counts. Your turn: send your own bursts, or try the fixed window.` : `${top} requests in 2 s, with a limit of ${i.cap} in ${W} s. The end of one window and the start of the next lie side by side, and the limiter never adds them up. Your turn: do it again at the next edge.`);
      return s.got;
    },
    acts: s => [
      { k: "one", n: { e: "1 round", c: "1 request" }, ic: "play" },
      { k: "five", n: { e: "5 rounds", c: "Burst of 5" }, ic: "quick" },
      { k: "w1", n: { e: "Wait 1 min", c: "Wait 1 s" }, ic: "clock" },
      { k: "w5", n: { e: "Wait 5 min", c: "Wait 5 s" }, ic: "clock" },
    ],
    act(s, key, add, i) {
      if (s.got.length > 120) return add(null, s, "That's a lot of playing for one day. Press Start over.", "That's enough requests for one picture. Press Start over.");
      if (key[0] === "w" && s.t + +key[1] > END) return add(null, s, `The day ends at minute ${END}${s.t < END ? ", so wait for less" : ""}. You can still play, or press Start over.`, `The picture ends at ${code("now = " + END)}${s.t < END ? ", so wait for less" : ""}. You can still send requests, or press Start over.`);
      if (key[0] === "w") return wait(s, i, +key[1], add);
      ask(s, i, key === "five" ? 5 : 1, add);
    },
    tap: () => ({ act: "one" }),
    draw(s, { inp: i, code: C }) {
      const T = tok(i), h = have(s, i), W = win(i), unit = C ? " s" : " min", mx = Math.max(2 * W, s.t + 1), next = nextIn(s, i);
      return [
        { t: "cells", big: true, cap: C ? (T ? "Tokens in the bucket" : "Left in this window") : "Your hearts", items: Array.from({ length: i.cap }, (_, k) => ({ k, v: k < h ? k + 1 : "-", cls: k < h ? "seen" : "dim", tap: "h" + k, lbl: C ? "Send a request" : "Start a round" })) },
        { t: "time", cap: C ? "Requests in each second" : "Rounds in each minute", left: 54, max: mx, tick: T ? Math.max(2, Math.ceil(mx / 12)) : W, now: s.t, lanes: [{ n: C ? "200" : "Played", bars: s.hist.filter(x => x.ok).map(x => ({ k: x.t, a: x.t, b: x.t + 1, v: x.ok, cls: x.t === s.t ? "on" : "seen" })) }, { n: C ? "429" : "Refused", bars: s.hist.filter(x => x.no).map(x => ({ k: x.t, a: x.t, b: x.t + 1, v: x.no, cls: "bad" })) }] },
        { t: "vars", items: [[C ? "now" : "Minute", s.t], ...(C ? T ? [["tokens", s.tokens], ["last", s.last]] : [["number", s.number], ["count", s.count]] : []), [C ? (T ? "next token" : "next window") : T ? "Next heart in" : "Bell in", T && h === i.cap ? (C ? "bucket is full" : "no free place") : next + unit], ...(s.retry === null ? [] : [[C ? "Retry-After" : "Come back in", s.retry + unit, "bad"]])] },
      ];
    },
    goals: [
      { n: { e: "One at a time: after the example, get 5 more rounds without being refused once", c: "Token bucket: after the example, get 5 more requests through without a single 429" }, ok: x => { const L = x.s.mine === null ? [] : x.s.got.slice(x.s.mine); return tok(x.inp) && L.length >= 5 && !L.includes(429); }, by: { acts: ["w5", "w5", "five"] } },
      { n: { e: "All at once: at a later bell, play 10 rounds within two minutes yourself", c: "Fixed window: at a later edge, get 10 requests through within two seconds yourself" }, ok: x => !tok(x.inp) && x.s.mine !== null && x.s.hist.some(a => a.t > win(x.inp) && a.ok + (x.s.hist.find(b => b.t === a.t + 1) || { ok: 0 }).ok >= 10), by: { inp: { rule: "fixed", cap: 5, every: 2 }, acts: ["w5", "w5", "w5", "w1", "w1", "w1", "w1", "five", "w1", "five"] } },
      { n: { e: "Choose the rules: 5 rounds in a row must work, but later at most 1 every 3 minutes, at any time", c: "Choose settings: a burst of 5 passes, then at most 1 request every 3 s, with no double burst" }, ok: x => x.end && tok(x.inp) && x.inp.cap >= 5 && x.inp.every === 3, by: { inp: { rule: "token", cap: 5, every: 3 } } },
    ],
    think: ["Two numbers, two questions: <b>how big may a burst be</b> (capacity), and <b>how much is fine over time</b> (refill rate).", "When something is counted per hour or per day, look at <b>the moment the counter goes back to zero</b>.", "Between the two: a sliding window looks at the last 60 seconds from now, so it has no edge.", "A clear \"no\" helps both sides: 429 with Retry-After, not 500. And decide who is counted: a user or key, not only an IP, because a whole office can share one."],
    life: ["Many phone games give you a new life every few minutes, up to a fixed number.", "Public APIs, for example GitHub's, limit how many requests each user can make in an hour.", "Banks limit how much cash you can take out per day. The next day, the full amount is there again."],
    map: [["A round", "A request"], ["A heart", "A token"], ["Places for hearts", "<code>capacity</code>, the biggest burst"], ["Minutes per heart", "<code>every</code>, the refill rate"], ["The bell", "The start of a new window"], ["\"Come back in 2 minutes\"", "<code>429</code> with <code>Retry-After: 2</code>"]],
    limit: "The seconds are whole numbers here, and there is only one player. A real limiter keeps one bucket for each user or key, usually in a shared store such as Redis, so that all servers count together. The clock of a real window also doesn't start with you, so you may meet its edge by accident.",
    py: (i, acts) => [`x = ${tok(i) ? `TokenBucket(${i.cap}, ${i.every})` : `FixedWindow(${i.cap}, ${win(i)})`}`, "t, got = 0, []", "def ask(n):", "    for _ in range(n): got.append(x.allow(t))",
      `t += ${win(i) - 1}`, "ask(5)", "t += 1", "ask(5)", "if got[-1][0] == 429:", `    t += ${tok(i) ? "got[-1][1]" : 1}`, "    ask(1)", ...acts.map(a => a === "one" || a[0] === "h" ? "ask(1)" : a === "five" ? "ask(5)" : `t += ${a[1]} if t + ${a[1]} <= ${END} else 0`), "RESULT = [[list(g) for g in got], t]"].join("\n"),
    out: r => { const s = r.steps[r.steps.length - 1].s; return [s.got.map((g, k) => [g, s.waits[k]]), s.t]; },
  });
})();
// ==== hld.realtime ====
// Four ways to hear news: ring again and again, hold the line, just listen, or keep a line open in both directions.
(() => {
  const END = 20, HOLD = 10;
  const WAYS = ["poll", "long", "sse", "ws"], NAME = { poll: { e: "Ring often", c: "Polling" }, long: { e: "Hold on", c: "Long polling" }, sse: { e: "Listen", c: "SSE" }, ws: { e: "Open line", c: "WebSocket" } };
  const SRC = {
    poll: R`# events: times of news on the server
# says: times when the client sends
def polling(events, says, end, every):
    requests, got = 0, []
    for now in range(0, end + 1, every):
        requests += 1  # "anything new?"
        new = [t for t in events if t <= now][len(got):]
        got += [(t, now) for t in new]
    requests += len(says)  # one request each
    return requests, got`,
    long: R`# events: times of news on the server
# says: times when the client sends
def long_polling(events, says, end, timeout):
    requests, got, now = 0, [], 0
    while now < end:
        requests += 1  # "tell me when..."
        # the server holds it until there is news
        answer = min(now + timeout, end)
        if len(got) < len(events):
            answer = min(answer, events[len(got)])
        now = answer
        new = [t for t in events if t <= now][len(got):]
        got += [(t, now) for t in new]
    requests += len(says)  # one request each
    return requests, got`,
    sse: R`# events: times of news on the server
# says: times when the client sends
def server_sent_events(events, says, end):
    requests, got = 1, []  # it stays open
    for now in range(end + 1):
        if now in events:
            got.append((now, now))  # server just sends
        if now in says:
            requests += 1  # a separate request
    return requests, got`,
    ws: R`# events: times of news on the server
# says: times when the client sends
def websocket(events, says, end):
    requests, got, sent = 1, [], []  # it stays open
    for now in range(end + 1):
        if now in events:
            got.append((now, now))  # server just sends
        if now in says:
            sent.append((now, now))  # so does the client
    return requests, got`,
  };
  const at = (w, ...T) => T.map(t => SRC[w].split("\n").findIndex(l => l.includes(t)) + 1);
  const code = t => `<code>${t}</code>`, and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], n = (k, w) => `${k} ${w}${k === 1 ? "" : "s"}`;
  // the numbers for the table: requests, how many brought nothing, the longest wait
  function sum(w, { every, events, says }) {
    if (w === "sse" || w === "ws") return [1 + (w === "sse" ? says.length : 0), 0, 0];
    let req = 0, empty = 0, wait = 0, k = 0, now = 0;
    if (w === "poll") for (; now <= END; now += every) { req++; const was = k; while (k < events.length && events[k] <= now) wait = Math.max(wait, now - events[k++]); if (k === was) empty++; }
    else while (now < END) { req++; const to = Math.min(now + HOLD, END); if (k < events.length && events[k] <= to) now = events[k++]; else { now = to; empty++; } }
    while (k < events.length) wait = Math.max(wait, END - events[k++]);     // still not heard at the end
    return [req + says.length, empty, wait];
  }

  PLAY({
    id: "hld.realtime",
    name: { e: "How does Ana hear about the goals?", c: "Polling, long polling, SSE, WebSocket" },
    story: { e: "Sam is at a football match, Ana is at home and has only a phone. Ana wants to hear about every goal quickly, without calling all the time. There are four ways to do it.", c: "Ana's phone is the <b>client</b>, Sam is the <b>server</b>, a goal is an <b>event</b>. Compare how many requests each way needs, and how long an event waits before the client knows." },
    start: { way: "poll", every: 5, events: [6, 8, 13], says: [9] },
    inputs: [
      { k: "way", n: { e: "The way", c: "Technique" }, t: "pick", opts: WAYS.map(w => [w, NAME[w]]) },
      { k: "every", n: { e: "Ring often: every", c: "Polling: every" }, t: "range", min: 1, max: 10, fmt: (v, c) => v + (c ? " s" : " min") },
      { k: "events", n: { e: "Goals at minute", c: "events" }, t: "list" },
      { k: "says", n: { e: "Ana speaks at minute", c: "says" }, t: "list" },
    ],
    hint: { e: "Press Sam's line in the picture to add or take away a goal. Press Ana's line to let Ana say something.", c: "Press the server's line to add or remove an event. Press the client's line to let the client send something." },
    fix(inp) { for (const k of ["events", "says"]) if (inp[k].every(x => typeof x === "number")) inp[k] = [...new Set(inp[k].map(Math.round))].sort((a, b) => a - b); return inp; },
    check: ({ events, says }) => events.concat(says).some(x => typeof x !== "number" || x < 1 || x > END) ? `Use numbers from 1 to ${END}, with commas between them.` : events.length > 8 ? "At most 8 on the upper line. Take one away first." : says.length > 4 ? "At most 4 on the lower line. Take one away first." : "",
    tries: [
      { n: { e: "Hold on", c: "Long polling" }, inp: { way: "long", every: 5, events: [6, 8, 13], says: [9] } },
      { n: { e: "Ana talks a lot", c: "A busy client" }, inp: { way: "sse", every: 5, events: [6, 13], says: [4, 7, 11, 15] } },
      { n: { e: "No goals at all", c: "No events" }, inp: { way: "poll", every: 2, events: [], says: [] } },
    ],
    random(r) { const L = (m, p) => Array.from({ length: END }, (_, i) => i + 1).filter(() => r() < p).slice(0, m); return { way: WAYS[Math.floor(r() * 4)], every: 2 + Math.floor(r() * 7), events: L(6, .2), says: L(3, .1) }; },
    code: ({ way }) => SRC[way],
    run(inp, add) {
      const { way, every, events, says } = inp, s = { t: 0, calls: [], got: [], req: 0, end: false }, asked = {};
      const once = (k, q) => asked[k] ? null : (asked[k] = 1, q), goals = L => L.length === 1 ? `the goal of minute ${L[0]}` : `the goals of minutes ${and(L)}`, evs = L => L.length === 1 ? `the event of second ${L[0]}` : `the events of seconds ${and(L)}`;
      let k = 0, told = 0;
      const extra = upto => {          // what Ana says costs a call of its own, unless a two-way line is open
        while (told < says.length && says[told] <= upto) {
          const t = says[told++]; s.t = Math.max(s.t, t); s.req++; s.calls.push({ a: t, b: t, kind: "say" });
          add(null, s, `Minute ${t}: Ana wants to say something and has to make a separate call for it. ${way === "long" ? "The waiting call is only for Sam's news." : "Nobody is on the line right now."}`, `Second ${t}: the client has something to send. That's one more request, because ${way === "long" ? "the held one only waits for an answer" : "there's no open connection"}.`);
        }
      };
      if (way === "poll") {
        for (let now = 0; now <= END; now += every) {
          extra(now); const L = []; while (k < events.length && events[k] <= now) { s.got.push([events[k], now]); L.push(events[k++]); }
          const late = L.length ? now - L[0] : 0;
          s.t = now; s.req++; s.calls.push({ a: now, b: now, kind: L.length ? "news" : "empty" });
          add(at("poll", "requests += 1", "new = [", "got += ["), s,
            !now ? `Ana rings at the start and asks: any goals? No. They hang up, and Ana will ring again in ${n(every, "minute")}.` : L.length ? `Minute ${now}: now Ana hears about ${goals(L)}. ${late ? `The news waited ${n(late, "minute")}, because Sam can't call. Only Ana does.` : "By luck, the goal fell exactly now."}` : `Minute ${now}: any goals? Nothing new. The call was for nothing, but Ana can't know that before asking.`,
            !now ? `The first request, answered at once: nothing new. The next one comes in ${every} s.` : L.length ? `Second ${now}: the answer holds ${evs(L)}. ${late ? `Delay: ${late} s. The server knew it all along, but it can only answer, never start.` : "No delay, by luck."}` : `Second ${now}: an empty answer. It still cost a request, with all its headers and work.`,
            late ? once("late", { q: { e: `A goal in minute ${L[0]}! Ana rings every ${every} minutes. When does Ana know?`, c: `An event at second ${L[0]}, polling every ${every} s. When does the client know?` }, opts: [{ e: `At once, in minute ${L[0]}`, c: `At once, at ${L[0]}` }, { e: `In minute ${now}`, c: `At ${now}` }, { e: `In minute ${now + every}`, c: `At ${now + every}` }], a: 1, why: { e: "The news waits for the next call. It can wait nearly as long as the time between two calls.", c: "The event waits for the next poll, in the worst case almost a whole interval." } }) : null);
        }
        extra(END);
      } else if (way === "long") {
        let now = 0;
        add(at("long", "requests, got, now"), s, "Ringing again and again means many calls for nothing. So before the match, Ana and Sam agree on a trick. Ana still has to call first.", "As with polling, the client has to ask first. The difference is in what the server does with the request.");
        while (now < END) {
          const a = now, to = Math.min(now + HOLD, END), hit = k < events.length && events[k] <= to; now = hit ? events[k] : to;
          const before = says[told] !== undefined && says[told] <= now;
          s.req++; const call = { a, b: a, kind: "held" }; s.calls.push(call);
          if (before) { call.b = says[told]; extra(now); }
          call.b = now; s.t = now; if (hit) { call.kind = "news"; s.got.push([events[k++], now]); } else call.kind = "empty";
          add(at("long", "requests += 1", "answer = min(now").concat(hit ? at("long", "answer = min(answer", "now = answer") : at("long", "now = answer"), at("long", "got += [")), s,
            hit ? `${before ? `The call from minute ${a} is still open` : `Ana calls in minute ${a}, and nobody speaks`}. Goal in minute ${now}: Sam tells it at once and hangs up${now < END && k !== 1 ? ". Ana has to call again for the next one" : ""}.` : now === END ? `${before ? `The call from minute ${a} stays open` : `Ana calls in minute ${a} and holds the line`}. The match ends without ${k ? "another" : "a"} goal.` : `${HOLD} minutes of silence. Sam says "nothing yet" and hangs up, so that no dead line stays open. Ana calls again.`,
            hit ? `The request from second ${a} is held until the event at ${now}. Delay 0, but the answer ends the request${now < END && k !== 1 ? ", so the client sends the next one" : ""}.` : now === END ? `The request from second ${a} is held until the end. Nothing happened.` : `The ${code("timeout")} of ${HOLD} s is over: an empty answer, and a new request. Without it, a dead connection could go unnoticed.`,
            once("hold", { q: { e: "Ana calls. There's no goal yet. What does Sam do?", c: "A long poll arrives and there's no event yet. What does the server do?" }, opts: [{ e: "Says \"no\" and hangs up", c: "Sends an empty answer" }, { e: "Calls back later", c: "Sends a request to the client" }, { e: "Stays on the line and waits", c: "Holds the request open" }], a: 2, why: { e: "That's the whole trick: the answer simply comes later. So there's always a call open when the goal falls.", c: "The answer is delayed until there is something to say. To the client it's just a slow request." } }) || (hit && k === 2 ? once("again", { q: { e: "Sam has told the first goal and hung up. How does Ana hear the second one?", c: "The first event is answered. How does the client get the second one?" }, opts: [{ e: "Over the same call", c: "In the same response" }, { e: "With a new call", c: "With a new request" }, { e: "Sam calls Ana", c: "The server connects to it" }], a: 1, why: { e: "Each call carries one answer. With many goals, that means many calls.", c: "One request, one answer. With frequent events, long polling needs a request for each of them." } }) : null));
        }
      } else {
        const two = way === "ws", T = [...new Set(events.concat(says))].sort((a, b) => a - b);
        s.req = 1; const line = { a: 0, b: 0, kind: "open" }; s.calls.push(line);
        add(at(way, "requests, got"), s, two ? "Ana calls once, and nobody hangs up. Both can speak whenever they like." : "Ana calls once and never hangs up, but this line works like a radio: Sam speaks, Ana can only listen.", two ? "One HTTP request asks to switch to WebSocket. From then on, both sides can send at any time." : "One ordinary HTTP request. The server never finishes its answer: it keeps writing new events into it.");
        for (const t of T) {
          s.t = line.b = t;
          if (events.includes(t)) { s.got.push([t, t]); add(at(way, "if now in events", "got.append"), s, `Goal in minute ${t}, and Sam says it into the phone at once. Nobody has to ring for it.`, `The server pushes the event at second ${t} down the open connection. No request, no waiting for one.`, once("push", { q: { e: `Goal in minute ${t}! What does Ana have to do to hear about it?`, c: `An event at second ${t}. What does the client do to get it?` }, opts: [{ e: "Ring Sam", c: "Send a new request" }, { e: "Nothing", c: "Nothing" }, { e: "Hang up and ring again", c: "Close and reconnect" }], a: 1, why: { e: "The line is still open, so Sam can speak first. That was impossible when Ana had to ask.", c: "The connection is open, so the server can start. With polling, only the client can." } })); }
          if (says.includes(t)) {
            if (!two) s.req++; s.calls.push({ a: t, b: t, kind: two ? "back" : "say" });
            add(at(way, "if now in says", two ? "sent.append" : "requests += 1"), s, two ? `Minute ${t}: Ana speaks into the same phone. The line carries words in both directions.` : `Minute ${t}: Ana wants to say something. This line only carries Sam's voice, so Ana makes a second call.`, two ? `Second ${t}: the client sends over the same connection. That's why chats and games use WebSockets.` : `Second ${t}: the stream only goes from server to client, so the client sends an ordinary request beside it.`,
              once("back", { q: { e: `Minute ${t}: Ana wants to say something to Sam. How?`, c: `Second ${t}: the client wants to send something. How?` }, opts: [{ e: "Over the line that's open", c: "Over the open connection" }, { e: "With an extra call", c: "With an extra request" }], a: two ? 0 : 1, why: two ? { e: "An open line in both directions: nobody has to ask first, and nobody has to call again.", c: "A WebSocket is full-duplex: both sides send whenever they want." } : { e: "A radio can't hear you. If Ana seldom speaks, an extra call now and then is fine.", c: "SSE is one-way. For a news feed that's enough, for a fast chat or a game it isn't." } }));
          }
        }
        line.b = END;
      }
      s.t = END; s.end = true; const me = sum(way, inp), missed = events.length - s.got.length;
      const E = { poll: `${n(me[0], "call")}, ${me[1]} of them for nothing${me[2] ? `, and the longest wait ${missed ? "so far is" : "was"} ${n(me[2], "minute")}` : ""}. ${missed ? `${missed === 1 ? "The last goal" : `The last ${missed} goals`} fell after the last call, so Ana still doesn't know.` : every > 1 ? "Ring more often and Ana knows sooner, but makes even more calls." : "The news is quick, but Ana did little else than ring."}`, long: `${n(me[0], "call")}, and no goal had to wait. Every goal costs a new call, so this gets worse the more goals there are.`, sse: `${n(me[0], "call")}, and no goal had to wait. Perfect while Sam does the talking.`, ws: `${me[0]} call for everything, in both directions. But the line is busy the whole time, also when nobody speaks.` }[way];
      const C = { poll: `${n(me[0], "request")}, ${me[1]} empty${me[2] ? `, longest delay ${missed ? "so far " : ""}${me[2]} s` : ""}. ${missed ? `${n(missed, "event")} came after the last poll and ${missed === 1 ? "is" : "are"} still unknown.` : every > 1 ? "A shorter interval cuts the delay and adds requests." : "Quick, but most of the work brings nothing."} Fine for a page that changes once a minute.`, long: `${n(me[0], "request")} and no delay. It works everywhere, but each event costs a full request.`, sse: `${n(me[0], "request")} and no delay. A good fit for feeds, notifications and text that a language model streams.`, ws: `${me[0]} connection for both directions. The price: the server must keep it open, and know which server holds which user.` }[way];
      add(at(way, ...(way === "poll" || way === "long" ? ["requests += len(says)"] : []), "return requests"), s, `${E} Compare all four in the table, then press the picture.`, `${C} Now change the technique or press the picture.`,
        way === "poll" && every > 1 ? { q: { e: "What if Ana rings every minute instead?", c: "What if the client polls every second instead?" }, opts: [{ e: "Better in every way", c: "Better in every way" }, { e: "Sooner news, but far more calls", c: "Less delay, far more requests" }, { e: "Fewer calls for nothing", c: "Fewer empty answers" }], a: 1, why: { e: "Quick news or few calls: when only Ana can ring, you can't have both. The other three ways get around that.", c: "Polling trades delay against requests. With millions of clients, every second is a flood of mostly empty requests." } } : null);
      return [s.req, s.got];
    },
    draw(s, { inp, code: C }) {
      const { way, events, says } = inp, S = [], up = 0, low = 1, V = (x, cls, k, v) => S.push({ s: "line", a: [x, up], b: [x, low], cls, k, v });
      for (const c of s.calls) if (c.b > c.a) S.push({ s: "poly", k: "h" + c.a, pts: [[c.a, up], [c.b, up], [c.b, low], [c.a, low]], cls: "seen" });
      if (way === "long") s.calls.forEach((c, i) => { if (c.kind !== "say" && !s.got.some(g => g[1] === c.a)) V(c.a, "seen", "q" + i); });
      s.calls.forEach((c, i) => {
        if (c.kind === "say") V(c.a, "on", "c" + i);
        else if (c.kind === "back") S.push({ s: "arrow", a: [c.a, low - .06], b: [c.a, up + .1], cls: "on", k: "c" + i });
        else if (c.kind === "news") V(c.b, "ok", "c" + i); else if (c.kind === "empty") V(c.b, "", "c" + i, inp.every > 2 || way === "long" ? "no" : undefined);
      });
      if (way === "sse" || way === "ws") s.got.forEach(g => S.push({ s: "arrow", a: [g[0], up + .06], b: [g[0], low - .1], cls: "ok", k: "g" + g[0] }));
      S.push({ s: "line", a: [0, up], b: [END, up], k: "up" }, { s: "line", a: [0, low], b: [END, low], k: "low" }, { s: "text", x: -2.1, y: up, v: C ? "server" : "Sam", k: "nu" }, { s: "text", x: -2.1, y: low, v: C ? "client" : "Ana", k: "nl" });
      for (const t of events) { const g = s.got.find(x => x[0] === t), to = g ? g[1] : t <= s.t ? s.t : t; if (to > t) S.push({ s: "line", a: [t, up], b: [to, up], cls: "bad", k: "w" + t }); }
      for (const t of events) S.push({ s: "dot", x: t, y: up, r: 7, v: C ? "event" : "goal", cls: s.got.some(x => x[0] === t) ? "ok" : t <= s.t ? "bad" : "wait", k: "e" + t });
      if (events.some((t, i) => events[i + 1] - t < 3)) S.forEach(q => { if (q.s === "dot" && q.v) delete q.v; });
      for (const t of says) S.push({ s: "dot", x: t, y: low, r: 7, cls: t <= s.t ? "on" : "wait", k: "s" + t });
      s.got.forEach(g => { if (!says.includes(g[1])) S.push({ s: "dot", x: g[1], y: low, r: 4, cls: "ok", k: "a" + g[0] }); });
      S.push({ s: "text", x: END / 2, y: 1.3, v: C ? "press here: client sends" : "press here: Ana speaks", k: "t2", cls: "dim" }, { s: "text", x: END / 2, y: -.38, v: C ? "press here: event on the server" : "press here: goal", k: "t1", cls: "dim" });
      const unit = C ? " s" : " min";
      return [
        { t: "scene", x: [-4, 20.8], y: [-.55, 1.45], h: 224, mw: 620, down: true, axes: true, yt: [], xt: [0, 5, 10, 15, 20], tap: true, cap: C ? "Requests between client and server, in seconds" : "Calls between Ana and Sam, in minutes", alt: C ? "Timeline of requests" : "Timeline of calls", shapes: S },
        { t: "table", cols: C ? ["", "requests", "empty", "max delay"] : ["", "Calls", "For nothing", "Longest wait"], rows: WAYS.map(w => { const r = sum(w, inp), me = w === way, now = me && !s.end; return { k: w, cls: me ? "on" : "", cells: [NAME[w][C ? "c" : "e"], now ? s.req : s.end ? r[0] : "?", now ? s.calls.filter(c => c.kind === "empty").length : s.end ? r[1] : "?", now ? Math.max(0, ...s.got.map(g => g[1] - g[0])) + unit : s.end ? r[2] + unit : "?"] }; }) },
      ];
    },
    tap(k, s, inp, xy) {
      if (!xy) return null;
      const t = Math.max(1, Math.min(END, Math.round(xy[0]))), f = xy[1] < .5 ? "events" : "says";
      inp[f] = inp[f].includes(t) ? inp[f].filter(x => x !== t) : inp[f].concat(t).sort((a, b) => a - b);
      return { inp };
    },
    goals: [
      { n: { e: "Place the goals so that \"Hold on\" needs more calls than ringing every 5 minutes", c: "Place the events so that long polling needs more requests than polling every 5 s" }, ok: x => x.end && x.inp.way === "long" && x.inp.every === 5 && sum("long", x.inp)[0] > sum("poll", x.inp)[0], by: { inp: { way: "long", every: 5, events: [3, 6, 8, 11, 13, 16], says: [9] } } },
      { n: { e: "Ana speaks at least twice, and the whole match costs only 1 call", c: "The client sends at least twice, with only 1 request in all" }, ok: x => x.end && x.inp.says.length >= 2 && x.s.req === 1, by: { inp: { way: "ws", every: 5, events: [6, 8, 13], says: [9, 15] } } },
      { n: { e: "Ring often: 3 goals or more, 6 calls at most, and no goal waits at all", c: "Polling: 3 events or more, 6 requests at most, and no delay" }, ok: x => x.end && x.inp.way === "poll" && x.inp.events.length > 2 && x.s.req <= 6 && x.s.got.length === x.inp.events.length && x.s.got.every(g => g[0] === g[1]), by: { inp: { way: "poll", every: 5, events: [5, 10, 15], says: [9] } } },
    ],
    think: ["Ask <b>who knows first that something happened</b>. If it's the server, asking again and again is a guess.", "Then ask <b>who needs to speak</b>. Only the server: SSE. Both, and often: WebSocket. A page that changes once a minute: polling is fine.", "An open line isn't free. Somebody has to hold it, notice when it's dead, and catch up on what was missed."],
    life: ["Chat apps and online games keep a connection open, so a message can arrive without your phone asking for it.", "When a chatbot's answer appears word by word, the words are often sent as server-sent events.", "Looking out of the window every five minutes to see if the bus is coming: that's polling."],
    map: [["Ana at home", "The client"], ["Sam at the match", "The server"], ["A goal", "An event, one entry of <code>events</code>"], ["A call", "A request"], ["A call for nothing", "An empty answer"], ["Sam stays silent until there's a goal", "Long polling: the server holds the request"], ["A line on which Ana only listens", "Server-sent events"], ["A line on which both speak", "A WebSocket"]],
    limit: "In this model a message takes no time at all. Real ones need some milliseconds, and real lines break: then the client must reconnect and ask for what it missed. Here Sam is one person, while a big service has many servers, so it also needs a list that says which server holds which user's connection.",
    py: ({ way, every, events, says }) => `${{ poll: "polling", long: "long_polling", sse: "server_sent_events", ws: "websocket" }[way]}(${JSON.stringify(events)}, ${JSON.stringify(says)}, ${END}${way === "poll" ? ", " + every : way === "long" ? ", " + HOLD : ""})`,
  });
})();
// ==== hld.replication ====
{
// Replication: one main notice board, two copies. Writes go to the leader, copies lag, and a crash shows what was never copied.
(() => {
  const P = ["Hall", "Pool", "Gym"], DB = ["db1", "db2", "db3"], TIMES = ["5:00", "5:30", "6:00", "4:30", "7:00", "3:30", "6:30", "4:00", "7:30"], SHOW = 4;
  const src = (mode, own) => `# a follower has its own log
class Leader:
    def __init__(self, log, followers):
        self.log = log
        self.followers = followers

    def write(self, value):
        self.log.append(value)
${{ async: "        # async: copy_to runs later", semi: "        for f in self.followers[:1]:  # wait for one\n            self.copy_to(f)", sync: "        for f in self.followers:  # wait for all\n            self.copy_to(f)" }[mode]}
        return len(self.log)  # "saved"

    def copy_to(self, f):
        f.log += self.log[len(f.log):]

    def read(self, f, my_last=0):
${own ? "        if len(f.log) < my_last:  # misses my write\n            f = self\n" : ""}        return f.log[-1]

def failover(followers):
    best = max(followers, key=lambda f: len(f.log))
    rest = [f for f in followers if f is not best]
    return Leader(best.log, rest)`;
  const at = (inp, ...T) => { const S = src(inp.mode, inp.own === "yes").split("\n"); return T.map(t => S.findIndex(l => l.includes(t)) + 1); };
  const code = t => `<code>${t}</code>`, num = (k, w) => `${k} ${w}${k === 1 ? "" : "s"}`, last = a => a[a.length - 1], and = A => A.length < 2 ? A.join("") : A.slice(0, -1).join(", ") + " and " + last(A);
  const the = i => ["the hall", "the pool", "the gym"][i], The = i => ["The hall", "The pool", "The gym"][i], cap = t => t[0].toUpperCase() + t.slice(1);
  const clear = s => { s.fresh = []; s.read = null; };
  const OPEN = ["write", "read:1", "copy:1", "read:1", "read:2", "write", "crash", "back"];

  function write(s, inp, add) {
    clear(s);
    const v = TIMES[s.made % TIMES.length], w = inp.mode === "async" ? [] : inp.mode === "semi" ? s.fol.slice(0, 1) : s.fol.slice(); s.made++;
    s.log[s.lead].push(v); const n = s.mine = s.log[s.lead].length; s.since++; s.waits += w.length; s.fresh = [s.lead];
    for (const i of w) { s.log[i] = s.log[s.lead].slice(); s.fresh.push(i); }
    s.out.push(n);
    add(at(inp, "self.log.append").concat(w.length ? at(inp, "self.copy_to(f)", "f.log += ") : [], at(inp, "return len(self.log)")), s,
      `Noa moves training to ${v} and writes change ${n} on the main board. ${w.length ? `Noa waits until ${and(w.map(the))} ${w.length > 1 ? "have" : "has"} it too, and only then leaves.` : "Then Noa leaves at once: the copies will be made later."}`,
      `${code(`write("${v}")`)} is entry ${n}. ${w.length ? `It returns only when ${and(w.map(i => code(DB[i])))} ${w.length > 1 ? "have" : "has"} it, so every write takes longer.` : `It returns at once, before any follower has it. Fast, but ${code(DB[s.lead])} is the only one that knows.`}`);
  }
  function copy(s, i, inp, add) {
    clear(s);
    if (s.down !== null && i === s.down) return add(null, s, `${The(i)} is closed, so nobody can pin anything up there. Reopen it first.`, `${code(DB[i])} is down and can't receive anything. Bring it back first.`);
    const to = (i === null ? s.fol : [i]).filter(k => s.log[k].length < s.log[s.lead].length), k = to.reduce((a, x) => a + s.log[s.lead].length - s.log[x].length, 0), tried = i === null ? s.fol : [i];
    for (const x of to) s.log[x] = s.log[s.lead].slice(); s.fresh = to;
    add(i === s.lead ? null : at(inp, "f.log += "), s, to.length ? `A helper walks to ${and(to.map(the))} and pins up what is missing, ${num(k, "change")}${to.length > 1 ? " in all" : ""}. The order stays the same as on the main board.` : i === s.lead ? `${The(i)} has the main board, so there's nothing to bring.` : `${cap(and(tried.map(the)))} ${tried.length > 1 ? "have" : "has"} every change already. Nothing to carry.`,
      to.length ? `${and(to.map(x => code(DB[x])))} ${to.length > 1 ? "catch" : "catches"} up on ${num(k, "missing entry").replace("entrys", "entries")}. Followers apply the log in the leader's order, so they end up with the same data.` : i === s.lead ? `${code(DB[i])} is the leader, there's nothing to copy.` : `Nothing is missing on ${and(tried.map(x => code(DB[x])))}, so ${code("copy_to")} adds nothing.`);
  }
  function read(s, i, inp, add, ask) {
    clear(s);
    if (i === s.down) return add(null, s, `${The(i)} is closed, so nobody can read the board in there. Look at another one.`, `${code(DB[i])} is down, so this read goes nowhere. Read from another one.`);
    const L = s.log[s.lead], n = s.log[i].length, turned = inp.own === "yes" && n < s.mine, from = turned ? s.lead : i, v = last(s.log[from]), old = !turned && n < L.length, gone = s.mine > L.length;
    s.read = { i, from, v, old }; if (old) s.stale++; s.out.push(v);
    add(at(inp, ...(inp.own === "yes" ? ["if len(f.log) <"] : []), ...(turned ? ["f = self"] : []), "return f.log[-1]"), s,
      turned ? gone ? `Noa's note says change ${s.mine}, but ${the(i)} has only ${n}. ${i === s.lead ? "This is the main board now, so that change is lost" : "So Noa walks to the main board, and it isn't there either: that change is lost"}.` : `Noa's note says change ${s.mine}, but ${the(i)} has only ${n}. So Noa walks on to the main board, which has the right time: ${v}.`
        : old ? `Noa looks at the board in ${the(i)}: training is at ${v}. That's wrong, but the board can't know that ${num(L.length - n, "change")} ${L.length - n === 1 ? "is" : "are"} still missing.` : gone ? `Noa looks at the board in ${the(i)}: ${v}. It's the newest time there is, because Noa's last change got lost when a room was closed.` : i === s.lead ? `Noa looks at the main board: ${v}. Every change is written here first.` : `Noa looks at the board in ${the(i)}: training is at ${v}. That's right, because this copy has every change.`,
      turned ? gone ? `Noa's last write was entry ${s.mine}, and ${code(DB[i])} has ${n}. ${i === s.lead ? "This is the leader, so the write is lost" : "So the read goes to the leader, but it's lost there too"}.` : `${code(`len(f.log)`)} is ${n}, and Noa's last write was entry ${s.mine}. So the read goes to the leader and returns ${v}: <b>read your own writes</b>.`
        : old ? `A <b>stale read</b>: ${code(DB[i])} returns ${v}, but the leader has ${last(L)}. The follower is ${L.length - n === 1 ? "1 entry" : `${L.length - n} entries`} behind and gives no error.` : gone ? `${code(DB[i])} returns ${v}. Noa's last write was entry ${s.mine}, but it was lost in the failover, and nothing says so.` : i === s.lead ? `The leader returns ${v}. It's never behind, but if everybody reads here, the followers are no help.` : `${code(DB[i])} has every entry and returns ${v}. A read like this takes work off the leader.`, ask);
  }
  function crash(s, inp, add, ask) {
    clear(s);
    const was = s.lead, F = s.fol, best = F.reduce((b, i) => s.log[i].length > s.log[b].length ? i : b), had = s.log[was], keep = s.log[best].length, lost = had.length - keep, rest = F.filter(i => i !== best);
    add(null, Object.assign(s, { broken: true }), `A pipe bursts, and ${the(was)} is closed. Nobody can get to the main board any more, neither to read nor to write.`, `The leader ${code(DB[was])} crashes. Nobody can write until there's a new leader.`);
    s.broken = false; s.down = was; s.lead = best; s.fol = rest; s.lostNow = lost; s.lost += lost; s.max = Math.max(s.max, lost); if (!lost && s.since) s.safe++; s.since = 0; s.fresh = [best]; s.out.push(best);
    const tie = rest.length && s.log[rest[0]].length === keep;
    add(at(inp, "best = max", "rest = [", "return Leader"), s,
      `${The(best)} becomes the new main board, because ${tie ? "no other copy has more" : `it has ${num(keep, "change")} and ${the(rest[0])} only ${s.log[rest[0]].length}`}. ${lost ? `${lost === 1 ? `Change ${had.length} was never copied, so it's` : `Changes ${keep + 1} to ${had.length} were never copied, so they're`} lost, although Noa thought all was done.` : "Every change had been copied, so nothing is lost."}`,
      `${code("failover")} promotes ${code(DB[best])}, the follower with the longest log. ${lost ? `${lost === 1 ? "One write was" : `${lost} writes were`} confirmed but never copied, so ${lost === 1 ? "it is" : "they are"} lost: the risk of not waiting.` : "It has every confirmed write, so nothing is lost."}`, ask);
  }
  function back(s, inp, add, ask) {
    clear(s);
    const i = s.down, L = s.log[s.lead], d = s.log[i].length, extra = s.lostNow, base = d - extra; s.down = null; s.lostNow = 0; s.log[i] = L.slice(); s.fol = s.fol.concat(i); s.fresh = [i];
    add(null, s, `${The(i)} is open again and becomes a copy of the board in ${the(s.lead)}. ${extra ? `Its own ${extra === 1 ? `change ${d}` : `changes ${base + 1} to ${d}`} must go: there can be only one main board.` : "It gets everything it missed and is useful for reading again."}`,
      `${code(DB[i])} comes back as a <b>follower</b> of ${code(DB[s.lead])}. ${extra ? `Its ${extra === 1 ? "extra entry is" : "extra entries are"} thrown away. If it still acted as leader, there would be two truths: <b>split brain</b>.` : `It takes over the leader's log. It must not act as leader any more.`}`, ask);
  }
  const go = (s, key, inp, add, ask) => { const [op, x] = key.split(":"); return op === "write" ? write(s, inp, add) : op === "copy" ? copy(s, x === undefined ? null : +x, inp, add) : op === "read" ? read(s, +x, inp, add, ask) : op === "look" ? read(s, s.fol.reduce((b, i) => s.log[i].length < s.log[b].length ? i : b), inp, add) : s.down === null ? crash(s, inp, add, ask) : back(s, inp, add, ask); };

  PLAY({
    id: "hld.replication",
    name: { e: "One main board and two copies", c: "Leader, followers, lag and failover" },
    story: { e: "Noa coaches a sports club and changes the training time so often that Noa has to look it up too. New times go on the main board, and helpers copy them to two others. What if a copy is late, or the main room is closed?", c: "The main board is the <b>leader</b>, the copies are <b>followers</b>. Writes go to the leader. Reads can go to any of them, if you can live with an old value." },
    start: { mode: "async", own: "no" },
    restart: true,
    inputs: [
      { k: "mode", n: { e: "After writing, Noa", c: "write() waits for" }, t: "pick", opts: [["async", { e: "Leaves at once", c: "None (async)" }], ["semi", { e: "Waits for 1 copy", c: "One (semi)" }], ["sync", { e: "Waits for both", c: "All (sync)" }]] },
      { k: "own", n: { e: "When reading, Noa", c: "Read your own writes" }, t: "pick", opts: [["no", { e: "Trusts the board", c: "Off" }], ["yes", { e: "Checks a note", c: "On" }]] },
    ],
    tries: [
      { n: { e: "Wait for both copies", c: "Synchronous" }, inp: { mode: "sync", own: "no" } },
      { n: { e: "Don't wait, but check a note", c: "Async + read your writes" }, inp: { mode: "async", own: "yes" } },
    ],
    random: r => ({ mode: ["async", "semi", "sync"][Math.floor(r() * 3)], own: r() < .5 ? "no" : "yes" }),
    hint: { e: "Press the name of a board to read it. Press a missing change to have it copied.", c: "Press the name of a database to read from it. Press a missing entry to copy it over." },
    code: ({ mode, own }) => src(mode, own === "yes"),
    run(inp, add) {
      const s = { log: [["5:00"], ["5:00"], ["5:00"]], lead: 0, fol: [1, 2], down: null, broken: false, fresh: [], read: null, made: 1, mine: 0, waits: 0, stale: 0, lost: 0, lostNow: 0, max: 0, safe: 0, since: 0, out: [] };
      const wait = { async: ["Noa doesn't wait for the copies.", "Writes don't wait: <b>asynchronous</b>."], semi: ["Noa always waits for one copy.", "Each write waits for one follower: <b>semi-synchronous</b>."], sync: ["Noa always waits for both copies.", "Each write waits for all followers: <b>synchronous</b>."] }[inp.mode];
      add(at(inp, "self.log = log", "self.followers = followers"), s, `All three boards say the same: training is at 5:00. New times are written in the hall first. ${wait[0]}`, `One leader, two followers, one entry in every log. ${wait[1]}`);
      const own = inp.own === "yes", Q = k => { const [op, x] = OPEN[k].split(":"), L = s.log[s.lead];
        if (op === "read" && (k === 1 || k === 4)) {
          const i = +x, n = s.log[i].length, back = n < L.length, a = !back ? 1 : own ? 2 : 0;
          return { q: { e: `The main board says ${last(L)}. Noa looks at the board in ${the(i)}${k !== 4 ? " right away" : back ? ", where no copy was made yet" : ""}. What time does Noa end up with?`, c: `The leader has "${last(L)}". Noa's next read goes to ${DB[i]}. What happens?` }, opts: [{ e: "5:00, the old time", c: "It returns 5:00" }, { e: `${last(L)}, straight from that board`, c: `${DB[i]} returns ${last(L)}` }, { e: `${last(L)}, after one more walk`, c: `The leader answers with ${last(L)}` }], a,
            why: !back ? { e: "Noa waited until this copy was made. The waiting then pays off now.", c: "The write only returned when this follower had it, so it can't be behind." } : own ? { e: "Noa keeps a note with the number of the last change. A board with fewer changes must be old.", c: "The follower's log is shorter than my_last, so read() turns to the leader." } : { e: "A board only knows what somebody has pinned on it, and it looks just as right as the others.", c: "The follower hasn't got the entry yet. It can't know that it's behind, so it answers with the old value." } };
        }
        if (op === "back" && s.lostNow) return { q: { e: `The hall is open again, and change ${s.log[0].length} still hangs there. The pool is the main board now. What happens to it?`, c: `db1 is back with an entry that the new leader ${DB[s.lead]} doesn't have. What happens to it?` }, opts: [{ e: "It's copied to the other boards", c: "It's merged into the other logs" }, { e: "It's taken down", c: "It's thrown away" }, { e: "The hall is the main board again", c: "db1 is the leader again" }], a: 1, why: { e: "Since then, new changes may hang at the pool. If two boards could both decide, nobody would know which one is right.", c: "The new leader may already have other writes at the same position. With one leader, its log is the only truth." } };
        return null; };
      OPEN.forEach((o, k) => {
        if (o !== "crash") return go(s, o, inp, add, Q(k));
        const L = s.fol.map(i => s.log[i].length), n = s.log[0].length;
        go(s, o, inp, add, L[0] === L[1] && L[0] === n ? { q: { e: "The hall is closed right after change 3, main board and all. How many of the 3 changes are lost?", c: "The leader dies right after write 3 returned. How many writes are lost?" }, opts: ["All 3", { e: "Only the last one", c: "Only the last one" }, "None"], a: 2, why: { e: "Noa never left before both copies were made. That's what the waiting was for.", c: "A write only counts as saved when every follower has it, so any follower can take over." } }
          : { q: { e: `The pool has ${num(L[0], "change")}, the gym has ${L[1]}. Which one should become the main board?`, c: `db2 has ${num(L[0], "entry").replace("entrys", "entries")}, db3 has ${L[1]}. Which one should failover() promote?` }, opts: [{ e: "The gym", c: "db3" }, { e: "The pool", c: "db2" }, { e: "Neither, wait for the hall", c: "Neither, wait for db1" }], a: 1, why: { e: "The new main board decides what counts. Whatever it lacks is gone for everybody, so take the one with the most.", c: `The new leader's log becomes the truth. Promoting db3 would throw away ${num(L[0] - L[1], "more write")}.` } });
      });
      clear(s);
      add(null, s, `${s.stale ? `Noa read an old time ${s.stale === 1 ? "once" : s.stale === 2 ? "twice" : s.stale + " times"}` : "Noa never read an old time"}, ${s.lost ? `${num(s.lost, "change")} got lost` : "nothing got lost"}, and Noa waited for ${s.waits ? num(s.waits, "copy").replace("copys", "copies") : "no copies"}. Your turn: ${inp.mode === "async" ? "write some new times, then close the main room before the copies are made" : "write new times and close the main room whenever you like. Can anything get lost"}${inp.mode === "async" ? "." : "?"}`,
        `${s.stale ? num(s.stale, "stale read") : "No stale reads"}, ${s.lost ? num(s.lost, "lost write") : "no lost writes"}, and writes waited for ${s.waits ? num(s.waits, "copy").replace("copys", "copies") : "no copies"}. Your turn: ${inp.mode === "async" ? "write a few times, then crash the leader before you copy." : "write, and crash the leader whenever you like. Can anything get lost?"}`);
      return s.out;
    },
    acts: s => [
      { k: "write", n: { e: "New time", c: "Write" }, ic: "write" }, { k: "copy", n: { e: "Make copies", c: "Copy to all" }, ic: "copy" }, { k: "look", n: { e: "Read a copy", c: "Read a follower" }, ic: "eye" },
      s.down === null ? { k: "crash", n: { e: "Close main room", c: "Crash leader" }, ic: "close" } : { k: "back", n: { e: "Reopen it", c: "Bring it back" }, ic: "tool" },
    ],
    act(s, key, add, inp, o) { let E = o && o.skipped ? s.you ? "First the last move was finished. " : "The example was played to its end first. " : ""; s.you = true; go(s, key, inp, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; }); },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const N = s.log[s.lead].length, cut = Math.max(0, Math.max(N, ...s.log.map(l => l.length)) - SHOW);
      const nodes = [], edges = [], y = i => 28 + i * 58;
      s.log.forEach((log, i) => {
        const off = i === s.down || (s.broken && i === s.lead), main = i === s.lead && !off, here = s.read && s.read.from === i, end = log.length - 1;
        const put = (j, v, sub, cls, tap, lbl) => nodes.push({ k: `${i}-${j}`, x: 122 + (j - cut) * 66, y: y(i), box: true, v, sub, cls, tap, lbl });
        nodes.push({ k: "b" + i, x: 40, y: y(i), box: true, v: C ? DB[i] : P[i], sub: off ? (C ? "down" : "closed") : main ? (C ? "leader" : "main") : C ? "follower" : "copy", cls: off ? "bad" : here ? "on" : main ? "seen" : "", tap: "read:" + i, lbl: C ? `Read from ${DB[i]}` : `Read the board in ${the(i)}` }, { k: "e" + i, x: 358, y: y(i), hide: true });
        edges.push({ a: "b" + i, b: "e" + i, cls: off ? "dim" : "" });
        log.forEach((v, j) => { const lost = i === s.down && j > end - s.lostNow; if (j >= cut) put(j, v, lost ? "lost" : `${C ? "entry" : "change"} ${j + 1}`, lost ? "bad" : off ? "dim" : here && j === end ? (s.read.old ? "bad" : "ok") : s.fresh.includes(i) && j === end ? "on" : ""); });
        if (!off && i !== s.lead) for (let j = Math.max(cut, log.length); j < N; j++) put(j, "...", "missing", "wait", "copy:" + i, `${C ? "Entry" : "Change"} ${j + 1} isn't ${C ? "on " + DB[i] : "in " + the(i)} yet. Press to copy it`);
      });
      return [
        { t: "graph", h: 174, mw: 540, cap: C ? "Databases and logs (press a name to read)" : "The three boards (press a name to read one)", alt: C ? "Three databases, each with its log" : "Three boards, each with its changes", nodes, edges },
        { t: "vars", items: [[C ? "stale reads" : "Old times read", s.stale], [C ? "writes lost" : "Changes lost", s.lost, s.lostNow ? "bad" : ""], [C ? "waited for" : "Waited for", num(s.waits, "copy").replace("copys", "copies")]] },
      ];
    },
    goals: [
      { n: { e: "Play the opening with no old time read, nothing lost and at most 2 copies waited for", c: "Run the opening with no stale read, no lost write and at most 2 copies waited for" }, ok: x => x.end && !x.acts.length && !x.s.stale && !x.s.lost && x.s.waits <= 2, by: { inp: { mode: "semi", own: "yes" } } },
      { n: { e: "Lose 3 changes at once", c: "Lose 3 writes in one crash" }, ok: x => x.s.max >= 3, by: { acts: ["write", "write", "write", "crash"] } },
      { n: { e: "Noa never waits: write a new time, close the main room, and lose nothing", c: "Async: write, crash the leader, and lose nothing" }, ok: x => x.inp.mode === "async" && x.s.safe > 0, by: { acts: ["write", "copy", "crash"] } },
    ],
    think: ["Ask of every write: <b>who has it at the moment you say \"saved\"?</b> If it's only one machine, it can still get lost.", "Ask of every read: how old may the answer be? A like count can be a little late. What you just saved yourself can't.", "Copies help with many <b>readers</b>. They don't help with many writes, because every copy has to take every write.", "Before you replace a leader, make sure the old one has stopped. Two leaders are worse than a short break."],
    life: ["You change a profile picture, reload the page, and the old one is back for a moment: you have read from a copy that is behind.", "Databases such as PostgreSQL and MySQL can stream their changes to followers, without waiting or with waiting.", "Phones and computers keep copies of your contacts. After a change on one, the other shows the old number until they have synced."],
    map: [["The main board", "The leader"], ["The other boards", "Followers (replicas)"], ["Change 1, 2, 3", `The replication log, ${code("self.log")}`], ["A change that is still missing", "Replication lag"], ["Noa leaves, or waits for the copies", "Asynchronous, or synchronous"], ["Noa checks the note and walks on", "Reading your own writes"], ["A copy becomes the main board", `Failover: ${code("failover()")}`]],
    limit: "Here you decide when copies are made. Real followers get changes all the time and are often only a moment behind. If a follower breaks while every write waits for all of them, writes stop, and this model leaves that out. Many real systems also let a majority of machines decide that a leader is dead.",
    pre: "from types import SimpleNamespace as NS",
    py(inp, acts) {
      return `A = [NS(log=["5:00"], i=i) for i in range(3)]
TIMES, RESULT, made, mine, down = ${JSON.stringify(TIMES)}, [], 1, 0, None
lead, who = Leader(A[0].log, [A[1], A[2]]), 0
for key in ${JSON.stringify(OPEN.concat(acts))}:
    op, _, x = key.partition(":")
    if op == "look": op, x = "read", min(lead.followers, key=lambda f: len(f.log)).i
    if op == "write":
        mine = lead.write(TIMES[made % len(TIMES)]); made += 1; RESULT.append(mine)
    elif op == "copy":
        for f in lead.followers:
            if x == "" or f.i == int(x): lead.copy_to(f)
    elif op == "read":
        if int(x) != down: RESULT.append(lead.read(A[int(x)]${inp.own === "yes" ? ", mine" : ""}))
    elif down is None:
        down, lead = who, failover(lead.followers)
        who = next(f.i for f in A if f.log is lead.log); RESULT.append(who)
    else:
        A[down].log = list(lead.log); lead.followers.append(A[down]); down = None`;
    },
    out: R => R.steps[R.steps.length - 1].s.out,
  });
})();
}
// ==== hld.search ====
// Search: a notebook that lists the boxes for every word (inverted index), and two fingers that walk along two lists.
(() => {
  const BOX = { 1: "Red umbrella", 2: "Black bag", 3: "Red scarf", 4: "Blue umbrella", 5: "Black umbrella" }, ALL = [1, 2, 3, 4, 5, 6];
  const terms = (text, tidy) => [...new Set(tidy ? (text.toLowerCase().match(/[a-z]{2,}/g) || []).map(w => w.replace(/s$/, "")) : text.match(/[A-Za-z]{2,}/g) || [])].sort();
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], code = t => `<code>${t}</code>`, boxes = L => `${L.length > 1 ? "boxes" : "box"} ${and(L)}`, py = L => code(`[${L.join(", ")}]`);
  const docs = inp => Object.fromEntries(ALL.filter(n => inp.up.includes(n)).map(n => [n, BOX[n] || inp.mine]));
  const src = tidy => R`def terms(text):
` + (tidy ? R`    words = re.findall(r"[a-z]{2,}", text.lower())
    return sorted({w.removesuffix("s") for w in words})` : R`    words = re.findall(r"[A-Za-z]{2,}", text)
    return sorted(set(words))`) + R`

def build_index(docs):
    index = defaultdict(list)
    for doc_id, text in docs.items():
        for term in terms(text):
            index[term].append(doc_id)
    return index

def intersect(a, b):
    i, j, hits = 0, 0, []
    while i < len(a) and j < len(b):
        if a[i] == b[j]:
            hits.append(a[i])
            i, j = i + 1, j + 1
        elif a[i] < b[j]:
            i += 1
        else:
            j += 1
    return hits

def search(index, query):
    lists = [index.get(t, []) for t in terms(query)]
    return reduce(intersect, sorted(lists, key=len))`;
  const start = { q: "red umbrella", mine: "Red umbrellas, wet", tidy: "yes", up: ALL };
  PLAY({
    id: "hld.search",
    name: { e: "Which box has the red umbrella?", c: "An inverted index, and a search with it" },
    story: { e: "Robin works at the lost and found of a train station. Nobody wants to look into every box for every question. So Robin keeps a notebook: for each word, the numbers of the boxes that have it.", c: "Boxes are <b>documents</b>, the notebook is the <b>inverted index</b>: for each term, a <b>posting list</b> of document ids. A query looks up its terms and intersects their lists." },
    start,
    inputs: [
      { k: "q", n: { e: "Somebody asks for", c: "query" }, t: "text" },
      { k: "mine", n: { e: "Label on box 6", c: "Text of document 6" }, t: "text" },
      { k: "tidy", n: { e: "Words go into the notebook", c: "terms()" }, t: "pick", opts: [["yes", { e: "Tidied", c: "Normalised" }], ["no", { e: "As written", c: "As written" }]] },
    ],
    fix(inp) { inp.q = inp.q.slice(0, 40); inp.mine = inp.mine.slice(0, 24); return inp; },
    check(inp) {
      const n = terms(inp.q, inp.tidy === "yes").length;
      return /[^\x00-\x7f]/.test(inp.q + inp.mine) ? "Plain letters from a to z only, please." : !n ? "Ask for at least one word, with two letters or more." : n > 3 ? "Three words at most. Take one out first." : terms(inp.mine, false).length > 4 ? "Four words are enough for box 6." : "";
    },
    tries: [
      { n: { e: "Words as they are written", c: "No normalising" }, inp: { ...start, tidy: "no" } },
      { n: { e: "Two words, never together", c: "No document has both" }, inp: { ...start, q: "red bag" } },
      { n: { e: "A word no box has", c: "An unknown term" }, inp: { ...start, q: "green umbrella" } },
    ],
    random(r) {
      const W = ["red", "Blue", "black", "umbrella", "Umbrellas", "bag", "scarf", "wet", "green"], w = () => W[Math.floor(r() * W.length)], up = ALL.filter(() => r() < .85);
      return { q: Array.from({ length: 1 + Math.floor(r() * 3) }, w).join(" "), mine: [w(), w(), w()].join(" "), tidy: r() < .75 ? "yes" : "no", up: up.length ? up : [1] };
    },
    hint: { e: "Press a word in the notebook to ask for it, or to stop asking for it. Press a box when its owner takes it, and again to bring it back.", c: "Press a term to put it into the query or take it out. Press a document to delete it, and again to put it back." },
    code: ({ tidy }) => src(tidy === "yes"),
    run(inp, add) {
      const tidy = inp.tidy === "yes", D = docs(inp), ids = Object.keys(D).map(Number), index = {}, s = { index, now: null, fresh: [], ask: [], a: null, b: null, i: 0, j: 0, hits: [], an: "", bn: "", res: null };
      const get = t => Object.prototype.hasOwnProperty.call(index, t) ? index[t] : [];
      add([6], s, !ids.length ? "Every box has been collected, so the notebook stays empty. Press a box to bring it back." : `The notebook is empty. Robin goes along the boxes once and writes down every word. ${tidy ? "Capitals become small letters, and an s at the end is dropped." : "Every word is copied exactly as it is written."}`, `${code("index")} starts empty. ${tidy ? `${code("terms")} makes lower-case words and drops a final s.` : `${code("terms")} takes the words exactly as they are written.`}`);
      let told = 0, fresh = 0;
      for (const n of ids) {
        const T = terms(D[n], tidy), old = T.filter(t => get(t).length), raw = terms(D[n], false), low = terms(D[n], true);
        for (const t of T) { if (!Object.prototype.hasOwnProperty.call(index, t)) index[t] = []; index[t].push(n); }
        s.now = n; s.fresh = T;
        const ask = n === 6 && raw.join() !== low.join() ? { q: { e: `Box 6 says "${inp.mine}". Behind which words does Robin write the 6?`, c: `Document 6 is "${inp.mine}". Which terms get a 6?` }, opts: [raw.join(", "), low.join(", ")], a: tidy ? 1 : 0, why: tidy ? { e: "Robin tidies every word first. Otherwise somebody asking for an umbrella would never find the box that says umbrellas.", c: "The text goes through terms() first. Without that, a query for umbrella would miss a document with umbrellas." } : { e: "Robin copies every word as it is, so one thing can end up under several different words.", c: "Without normalising, each spelling is a term of its own." } } : null;
        const twin = tidy && raw.find(w => /s$/i.test(w) && old.includes(terms(w, true)[0]));
        const why = twin ? [`"${twin}" goes on the same line as "${terms(twin, true)[0]}". Whoever asks for one of them now finds both.`, `${code("terms")} turns ${code(twin)} into ${code(terms(twin, true)[0])}, which has a list already. One term now finds both spellings.`] : !T.length ? ["Box 6 has no words on it, so nobody will ever find it through the notebook.", "No terms, so no posting list ever mentions it."] : old.length && !told++ ? [`${and(old.map(w => `"${w}"`))} ${old.length > 1 ? "have" : "has"} a line already, so the ${n} goes at its end. That way the numbers on every line stay in order.`, `The ids arrive in order, so ${code("append")} keeps every posting list sorted. The search will need that.`] : old.length ? [old.length < T.length ? "Known words get one more number, new words get a line of their own." : `Nothing new here, only one more number for each word. The more boxes there are, the more often this happens.`, `${and(old.map(code))} ${old.length > 1 ? "have lists" : "has a list"} already${old.length < T.length ? `, ${and(T.filter(t => !old.includes(t)).map(code))} ${T.length - old.length > 1 ? "start new ones" : "starts a new one"}` : ""}.`] : fresh++ ? ["New words again. From now on, these words lead to this box, and nobody has to read it a second time.", "New terms again. The document is read once, now, and not once for every search."] : ["Every word here is new, so each one gets a line of its own.", "New terms: each one starts its own posting list."];
        add(T.length ? [7, 2, 3, 8, 9] : [7, 2, 3, 8], s, why[0], `Document ${n}. ${why[1]}`, ask);
      }
      const Q = terms(inp.q, tidy), byLen = Q.map(t => [t, get(t)]).sort((x, y) => x[1].length - y[1].length), gone = Q.filter(t => !get(t).length), same = t => terms(t, true)[0];
      const pairs = tidy ? [] : gone.map(t => [t, Object.keys(index).find(x => same(x) === same(t))]), near = pairs.length && pairs.every(x => x[1]) ? pairs[0] : null, lost = (pairs.find(x => !x[1]) || gone)[0];
      s.now = null; s.fresh = []; s.ask = Q;
      add([10, 25, 2, 3], s, `Somebody asks: "${inp.q}". Robin only looks up ${Q.length > 1 ? `the lines of ${and(Q)}` : `the line of ${Q[0]}`}. The boxes stay closed.`, `${code("search")} fetches ${Q.length > 1 ? Q.length + " posting lists" : "one posting list"}. The query goes through the same ${code("terms")} as the documents, or the words wouldn't match.`,
        ids.length < 2 ? null : { q: { e: `"${inp.q}", please. How many boxes does Robin have to open now?`, c: `query = "${inp.q}". How many documents does search() read?` }, opts: [{ e: `All ${ids.length}`, c: `All ${ids.length}` }, { e: "Only the ones that fit", c: "Only the matching ones" }, { e: "None at all", c: "None" }], a: 2, why: { e: "All the reading was done before. Now the notebook has the answer, also when there are thousands of boxes.", c: "The work was done while indexing. A search only reads the posting lists of its own terms." } });
      const lone = L => `${code("reduce")} has nothing to combine, so the list ${py(L)} is the answer.`;
      let hits = byLen[0][1].slice(), looks = 0, asked = 0, name = byLen[0][0];
      for (const [t, list] of byLen.slice(1)) {
        Object.assign(s, { a: hits, b: list, an: name, bn: t, i: 0, j: 0, hits: [] });
        add([26, 13], s, `${hits.length ? `One finger on the line of ${name}, one on the line of ${t}. Only a number that is on both lines fits.` : `There is no number for ${name}, so there is nothing to compare.`}`, hits.length ? `${code("intersect")} starts with the shortest list, because the result can't be longer than that. ${code("i")} and ${code("j")} start at 0.` : `${code("a")} is empty, so the loop won't run even once. That's one more reason to put the shortest list first.`);
        while (s.i < s.a.length && s.j < s.b.length) {
          const x = s.a[s.i], y = s.b[s.j], ask = x !== y && asked++ < 1 ? { q: { e: `${x} and ${y} are different. Which finger moves on?`, c: `a[i] is ${x}, b[j] is ${y}. What moves on?` }, opts: [{ e: "Both", c: "i and j" }, { e: `The one on ${Math.max(x, y)}`, c: x > y ? "Only i" : "Only j" }, { e: `The one on ${Math.min(x, y)}`, c: x < y ? "Only i" : "Only j" }], a: 2, why: { e: `The numbers are in order. The other finger is already past ${Math.min(x, y)}, so ${Math.min(x, y)} can't be on that line any more.`, c: `Both lists are sorted. The other one is already past ${Math.min(x, y)}, so it can't hold a match for it.` } } : null;
          looks++;
          if (x === y) { s.hits.push(x); s.i++; s.j++; add([14, 15, 16, 17], s, `${x} is on both lines, so box ${x} has both words. Both fingers move on.`, `${code(`a[i] == b[j]`)}, both ${x}: a hit. Both pointers move on.`); }
          else if (x < y) { s.i++; add([14, 15, 18, 19], s, `${x} is smaller than ${y}, so ${x} can't come later on the other line. That finger moves on.`, `${x} &lt; ${y}: ${x} isn't in ${code("b")}, so ${code("i")} moves on.`, ask); }
          else { s.j++; add([14, 15, 18, 20, 21], s, `${y} is smaller than ${x}, so ${y} can't come later on the other line. That finger moves on.`, `${y} &lt; ${x}: ${y} isn't in ${code("a")}, so ${code("j")} moves on.`, ask); }
        }
        hits = s.hits.slice(); name = `${name} + ${t}`;
        if (hits.length && t !== byLen[byLen.length - 1][0]) add([14, 22], s, "One line is finished. The numbers that are left are compared with the line of the next word.", `Returns ${py(hits)}. ${code("reduce")} passes it on, together with the next list.`);
      }
      s.res = hits;
      const miss = near ? [`Nothing found. The notebook knows "${near[1]}", but not "${near[0]}", and to Robin those are different words. Choose "Tidied" above and ask again.`, `No hits: ${code(near[1])} is a term, ${code(near[0])} isn't. Without normalising, a capital letter or a plural is enough to miss a document.`] : gone.length ? [`Nothing found: no box has the word "${lost}". The notebook shows that at one glance.`, `No hits: ${code(lost)} has no posting list, and ${Q.length > 1 ? "a match needs every term" : "it's the only term"}.`] : ["Every word is somewhere, but never all on the same box.", "Each term has documents, but no document has all of them."];
      add(Q.length > 1 ? [14, 22, 26] : [26], s, hits.length ? `${boxes(hits)[0].toUpperCase() + boxes(hits).slice(1)} ${hits.length > 1 ? "fit" : "fits"}. ${looks ? `${looks} ${looks === 1 ? "comparison" : "comparisons"}, and no box was opened.` : "One line in the notebook was enough."} Press other words in the notebook and see what fits.` : miss[0],
        hits.length ? `${Q.length > 1 ? `Returns ${py(hits)} after ${looks} ${looks === 1 ? "comparison" : "comparisons"}.` : lone(hits)} The cost depends on the length of these lists, not on all the text. A real engine now ranks the hits.` : miss[1]);
      return hits;
    },
    draw(s, { inp, code }) {
      const D = { ...BOX, 6: inp.mine || "(empty)" }, words = Object.keys(s.index);
      const two = s.a && [[s.an, s.a, s.i, "i", "a"], [s.bn, s.b, s.j, "j", "b"]].map(([n, L, p, pc, v]) => ({ t: "cells", k: v, half: true, cap: code ? `${v}: ${n}` : `Line of ${n}`, items: L.map((x, q) => ({ v: x, k: x, cls: s.hits.includes(x) ? "ok" : q < p ? "dim" : q === p && !s.res ? "on" : "" })), ptr: s.res ? {} : { [code ? pc : "finger"]: p < L.length ? p : null }, empty: code ? "[]" : "no numbers" }));
      return [
        { t: "cells", k: "docs", cap: code ? "docs" : "The boxes", items: ALL.map(n => { const up = inp.up.includes(n); return { k: n, v: D[n], sub: up ? (code ? "id " : "box ") + n : code ? "deleted" : "collected", tap: "d" + n, lbl: `${code ? "Document" : "Box"} ${n}, ${D[n]}: ${up ? "take it away" : "bring it back"}`, cls: !up ? "dim" : n === s.now ? "on" : s.res && s.res.includes(n) ? "ok" : "" }; }) },
        { t: "cells", k: "idx", cap: code ? "index: term and posting list" : "The notebook: a word, and its boxes", items: words.map(w => ({ k: w, v: w, sub: s.index[w].join(", "), tap: "w" + w, lbl: `${w}, in ${boxes(s.index[w])}: ${s.ask.includes(w) ? "stop asking for it" : "ask for it"}`, cls: s.fresh.includes(w) ? "on" : s.ask.includes(w) ? "seen" : "" })), empty: code ? "{}" : "still empty" },
        ...(two || []),
      ];
    },
    tap(k, s, inp) {
      const x = k.slice(1);
      if (k[0] === "d") inp.up = inp.up.includes(+x) ? inp.up.filter(n => n !== +x) : ALL.filter(n => n === +x || inp.up.includes(n));
      else { const tidy = inp.tidy === "yes", W = inp.q.match(/[A-Za-z]+/g) || []; inp.q = (terms(inp.q, tidy).includes(x) ? W.filter(w => terms(w, tidy)[0] !== x) : W.concat(x)).join(" "); }
      return { inp };
    },
    goals: [
      { n: { e: "Change the label of box 6 so that \"black bag\" finds two boxes", c: "Change document 6 so that \"black bag\" has two hits" }, ok: x => x.end && x.result.join() === "2,6" && terms(x.inp.q, true).sort().join() === "bag,black", by: { inp: { ...start, q: "black bag", mine: "Old black bags" } } },
      { n: { e: "Ask for a blue umbrella and get nothing, though box 4 is there", c: "Search for a blue umbrella and miss document 4" }, ok: x => x.end && !x.result.length && x.inp.up.includes(4) && terms(x.inp.q, true).sort().join() === "blue,umbrella", by: { inp: { ...start, q: "blue umbrella", tidy: "no" } } },
      { n: { e: "Ask for three words and find exactly one box", c: "Get exactly one hit with three terms" }, ok: x => x.end && x.result.length === 1 && terms(x.inp.q, x.inp.tidy === "yes").length === 3, by: { inp: { ...start, q: "wet red umbrella" } } },
    ],
    think: ["When the same question is asked again and again, do the reading <b>once, before</b>, and write the answers down by what people will ask for.", "Sorted lists can be compared with one walk along both. No jumping back.", "The notebook is a <b>copy</b>. The boxes are the truth, so every new or changed box must reach the notebook too.", "Finding is half of it. Next comes the order: rare words count more than common ones, and so do words that appear often in a document."],
    life: ["The index at the back of a textbook: a word, and its pages.", "The search box of an online shop or a mail program.", "Elasticsearch, OpenSearch and Lucene are built around posting lists like these."],
    map: [["A box with its label", "A document in <code>docs</code>"], ["The notebook", "<code>index</code>, the inverted index"], ["The numbers behind one word", "A posting list"], ["Small letters, no s at the end", "<code>terms</code>: normalising"], ["Two fingers on two lines", "<code>i</code> and <code>j</code> in <code>intersect</code>"]],
    limit: "Dropping a final s is a very rough rule: it even turns \"dress\" into \"dres\". It still works, because question and label get the same treatment. Real engines have better rules, also store how often and where a word appears, and rank what they find with a formula such as BM25.",
    pre: "import re\nfrom collections import defaultdict\nfrom functools import reduce",
    py: inp => `search(build_index({${Object.entries(docs(inp)).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(", ")}}), ${JSON.stringify(inp.q)})`,
  });
})();
// ==== hld.sharding ====
// Sharding: parcels on shelves. The rule decides which shelf gets the work, who must be asked, and how much moves when a shelf is added.
(() => {
  const L = "ABCD", MAX = 16, W = ["no", "one", "two", "three", "four"];
  const USERS = ["Ben", "Ana", "Fay", "Zoe", "Ana", "Raj", "Ben", "Fay", "Ana", "Zoe", "Raj", "Ben", "Fay", "Ana", "Zoe", "Raj"];   // who parcel 1, 2, 3, ... is for
  const src = rule => { const u = rule === "user", all = "list(range(n))", one = rule === "range" ? "    return min((order_id - 1) // 4, n - 1)" : u ? "    return crc32(user.encode()) % n" : "    return hash(order_id) % n"; return `# order: id, user. n: how many shards
def shard_of(${u ? "user" : "order_id"}, n):
${one}

def insert(shards, order):
    i = shard_of(order.${u ? "user" : "id"}, len(shards))
    shards[i].append(order)

# which shards must each query ask?
def for_order(order_id, n):
    return ${u ? all + "  # ask all" : "[shard_of(order_id, n)]"}

def for_range(lo, hi, n):
${rule === "range" ? "    a, b = shard_of(lo, n), shard_of(hi, n)\n    return list(range(a, b + 1))" : "    # neighbours can be on any shard\n    return " + all}

def for_user(user, n):
    return ${u ? "[shard_of(user, n)]" : all + "  # ask all"}

def reshard(shards, n):
    new = [[] for _ in range(n)]
    for shard in shards:
        for order in shard:
            insert(new, order)
    return new`; };
  const SRC = src("hash").split("\n"), at = (...T) => T.map(t => SRC.findIndex(l => l.includes(t)) + 1), after = t => at(t)[0] + 1;
  const crc = t => { let c = -1; for (const ch of t) { c ^= ch.charCodeAt(0); for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 0xEDB88320 : c >>> 1; } return (c ^ -1) >>> 0; };
  const and = A => A.length < 2 ? A.join("") : A.slice(0, -1).join(", ") + " and " + A[A.length - 1], code = t => `<code>${t}</code>`, num = (k, w) => `${k} ${w}${k === 1 ? "" : "s"}`;
  const place = (rule, id, u, n) => rule === "range" ? Math.min(Math.floor((id - 1) / 4), n - 1) : rule === "hash" ? id % n : crc(u) % n;
  const every = n => [...Array(n).keys()], total = s => s.S.reduce((a, x) => a + x.length, 0);
  // which shelves each question has to look at
  const where = (rule, op, x, n) => op === "one" ? (rule === "user" ? every(n) : [place(rule, x, "", n)]) : op === "ana" ? (rule === "user" ? [place(rule, 0, "Ana", n)] : every(n)) : rule === "range" ? every(n).filter(i => i >= place(rule, 5, "", n) && i <= place(rule, 8, "", n)) : every(n);
  const clear = s => { s.fresh = null; s.q = null; s.moved = []; };
  const OPEN = [["new"], ["new"], ["new"], ["new"], ["one", 6], ["range"], ["ana"], ["grow"]];

  function put(s, u, { rule }, add, ask) {
    clear(s);
    if (s.next > MAX) return add(null, s, `The room is full: ${MAX} parcels are enough to see it. Press a parcel to look for it, or change the rule to start again.`, `${MAX} orders are the limit of this picture. Press an order to look it up, or change the rule to start again.`);
    const id = s.next++, n = s.S.length, i = place(rule, id, u, n), to = L[i];
    s.S[i].push({ id, u }); s.fresh = id; s.went.push(i); s.out.push(i);
    let run = 0; while (run < s.went.length && s.went[s.went.length - 1 - run] === i) run++;
    const E = rule === "range" ? `Number ${id} belongs to shelf ${to}. ${run === 1 ? "That shelf takes all the highest numbers." : run === 2 ? "Again, because the count only goes up." : run === 3 ? "New parcels always have the highest numbers, so one helper runs and the others stand around." : `That's ${run} in a row for the same helper.`}`
      : rule === "hash" ? `${id} divided by ${n} leaves ${id % n}, and that means shelf ${to}. ${["The next number leaves something else, so another helper gets it.", "Nobody has to decide or remember anything.", "To find it later, you do the same sum again."][id % 3]}`
        : `Parcel ${id} is for ${u}, and ${u}'s parcels always go to shelf ${to}. ${run > 2 ? `That's ${run} in a row for one helper.` : "The number on it plays no part."}`;
    const C = rule === "range" ? `${code(`shard_of(${id}, ${n})`)} is ${i}. ${run === 1 ? "The last range is open at the top." : run === 2 ? "Again, because ids only grow." : run === 3 ? `Shard ${i} is a <b>hot shard</b>: with growing ids, the newest range takes every write.` : `That's ${run} writes in a row on the same shard.`}`
      : rule === "hash" ? `${code(`hash(${id}) % ${n} = ${i}`)}. ${["Ids that follow each other go to different shards, so writes spread out.", "No table of who is where is needed.", "A later lookup does the same sum and finds the same shard."][id % 3]}`
        : `${code(`crc32("${u}") % ${n} = ${i}`)}, whatever the id is. ${run > 2 ? `${run} writes in a row on shard ${i}.` : `All orders of ${u} stay together.`}`;
    add([at("i = shard_of(")[0], after("def shard_of"), at("shards[i].append")[0]], s, E, C, ask);
  }
  function look(s, op, x, { rule }, add, ask) {
    clear(s);
    const n = s.S.length, w = where(rule, op, x, n), hit = o => op === "one" ? o.id === x : op === "ana" ? o.u === "Ana" : o.id >= 5 && o.id <= 8;
    const found = w.flatMap(i => s.S[i].filter(hit).map(o => o.id)).sort((a, b) => a - b), none = w.filter(i => !s.S[i].some(hit)), all = w.length === n;
    s.q = { op, w, found }; s.out.push([w, found]);
    const names = and(w.map(i => L[i])), A = `all ${W[n]} shelves`, B = `all ${W[n]} shards`, wasted = none.length ? ` On ${and(none.map(i => L[i]))} there was nothing, but nobody could know that before.` : "", wastedC = none.length ? ` ${none.length > 1 ? "Shards" : "Shard"} ${and(none)} had no match and did the work anyway.` : "";
    const T = {
      one: rule === "user" ? [`Someone wants parcel ${x} and doesn't say whose it is. The shelves are sorted by name, so the number is no help: ${A} must be searched.`, `The query has an id but no user, and user is the shard key. So ${code("for_order")} returns ${B}.`]
        : [`Someone wants parcel ${x}. The number alone tells you the shelf, so only ${names} is searched.`, `${code("for_order")} works out shard ${w[0]} from the id. The other shards never hear about this query.`],
      range: rule === "range" ? [`The van driver asks about parcels 5 to 8. Numbers that follow each other lie together, so only ${names} is searched.`, `${code("for_range(5, 8)")} needs shard ${w.join(", ")} only. Range sharding keeps neighbouring ids together.`]
        : [`The van driver asks about parcels 5 to 8. ${rule === "hash" ? "Dealing the numbers out has torn them apart" : "They are for different people"}, so ${A} must be searched.${wasted}`, `${code("for_range(5, 8)")} asks ${B} and merges the answers, a <b>fan-out</b>. ${rule === "hash" ? "Hashing scatters neighbouring ids." : "The range says nothing about users."}${wastedC}`],
      ana: rule === "user" ? [`Ana wants everything that came for her. It's all on shelf ${names}, so one helper can bring it.`, `The user is the shard key, so ${code("for_user")} asks only shard ${w[0]}. That's why "show my orders" is fast here.`]
        : [`Ana wants everything that came for her. The shelves know numbers, not names, so ${A} must be searched.${wasted}`, `"Show my orders" doesn't contain the shard key, so ${code("for_user")} fans out to ${B}.${wastedC}`],
    }[op];
    add(op === "range" ? rule === "range" ? [after("def for_range"), after("def shard_of"), after("def for_range") + 1] : [after("def for_range") + 1] : [after(op === "one" ? "def for_order" : "def for_user")].concat(all ? [] : [after("def shard_of")]), s, T[0], T[1], ask);
  }
  const plan = (s, rule, n) => { const N = every(n).map(() => []), moved = []; s.S.forEach((sh, i) => sh.forEach(o => { const j = place(rule, o.id, o.u, n); N[j].push(o); if (i !== j) moved.push(o.id); })); return { N, moved }; };
  function resize(s, { rule }, add, ask) {
    const was = s.S.length, n = was === 3 ? 4 : 3, { N, moved } = plan(s, rule, n), all = total(s), m = moved.length; clear(s);
    s.S = N; s.moved = moved; s.lastMove = [m, all]; s.went = []; s.out.push(m);
    const many = m === 0 ? "nothing has to move" : `${m} of ${all} parcels ${m === 1 ? "has" : "have"} to be carried`, manyC = m === 0 ? "no order moves" : `${m} of ${all} orders ${m === 1 ? "moves" : "move"}`;
    add([at("new = [[]")[0], at("insert(new")[0], at("return new")[0]], s,
      n === 4 ? rule === "range" ? `A fourth shelf opens and takes the numbers from 13 on, so ${many}. But from now on, every new parcel goes there.` : rule === "hash" ? `A fourth shelf opens, so you now divide by 4 instead of 3. Almost every number leaves something else, and ${many} to another shelf.` : `A fourth shelf opens, so every name gets its shelf worked out again. ${many[0].toUpperCase() + many.slice(1)} to another one.`
        : `Shelf D closes, and the rule is used again with three shelves. ${many[0].toUpperCase() + many.slice(1)}${m ? " to another shelf" : ": D was still empty"}.`,
      n === 4 ? rule === "range" ? `Shard 3 takes the ids from 13 on, so ${manyC}. The hot spot isn't gone, it's just on shard 3 now.` : `${code("% 3")} has become ${code("% 4")}, so ${manyC}. That's the price of ${code("hash % n")}: consistent hashing or many small logical shards move far less.`
        : `Back to three shards: ${manyC}. ${rule === "range" ? m ? "Only the last range has to find a new home." : "Shard 3 was still empty." : `A new ${code("n")} changes almost every ${code("% n")}.`}`, ask);
  }
  const go = (s, [op, x], inp, add, ask) => op === "new" ? put(s, USERS[s.next - 1] || "Ana", inp, add, ask) : op === "forana" ? put(s, "Ana", inp, add, ask) : op === "grow" ? resize(s, inp, add, ask) : look(s, op, x, inp, add, ask);
  const RIGHT = { range: 0, hash: 1, user: 2 };
  const count = (n, a) => ({ opts: every(n).map(i => ({ e: i ? num(i + 1, "shelf").replace("shelfs", "shelves") : "1 shelf", c: num(i + 1, "shard") })), a: a - 1 });

  PLAY({
    id: "hld.sharding",
    name: { e: "Which parcel goes on which shelf?", c: "Shard keys: range or hash, id or user" },
    story: { e: "A parcel shop has become too busy for one helper. Now there are three shelves, each with its own helper. One rule decides where each parcel goes, and no rule is good at everything.", c: "Shelves are <b>shards</b>, parcels are orders. <code>shard_of</code> decides where an order is stored. It also decides which shards each query has to ask." },
    start: { rule: "range" },
    restart: true,
    inputs: [{ k: "rule", n: { e: "What decides the shelf?", c: "Shard by" }, t: "pick", opts: [["range", { e: "Blocks of numbers", c: "Range of id" }], ["hash", { e: "Number, dealt out", c: "Hash of id" }], ["user", { e: "The person's name", c: "Hash of user" }]] }],
    tries: [{ n: { e: "Deal the numbers out", c: "Hash of the id" }, inp: { rule: "hash" } }, { n: { e: "Sort by person", c: "Hash of the user" }, inp: { rule: "user" } }],
    random: r => ({ rule: ["range", "hash", "user"][Math.floor(r() * 3)] }),
    hint: { e: "Press any parcel to see which shelves must be searched for it. Then change the rule and ask the same thing again.", c: "Press any order to look it up by id. Then change the shard key and run the same queries again." },
    code: ({ rule }) => src(rule),
    run(inp, add) {
      const { rule } = inp, s = { S: [[], [], []], next: 9, fresh: null, q: null, moved: [], lastMove: null, went: [], out: [] };
      for (let id = 1; id <= 8; id++) s.S[place(rule, id, USERS[id - 1], 3)].push({ id, u: USERS[id - 1] });
      add(null, s, { range: "Eight parcels are already here. The rule: A takes numbers 1 to 4, B takes 5 to 8, and C takes everything from 9 on.", hash: "Eight parcels are already here. The rule: divide the number by 3 and look at what's left over. 0 means shelf A, 1 means B, 2 means C.", user: "Eight parcels are already here. The rule: the name is turned into a number, and that picks the shelf. The same name always gives the same shelf." }[rule],
        { range: `Three shards, eight orders. Each shard owns a range of four ids, and the last one is open at the top: ${code("min(..., n - 1)")}.`, hash: `Three shards, eight orders. ${code("hash(order_id) % n")} picks the shard. In Python, the hash of a small whole number is the number itself.`, user: `Three shards, eight orders. ${code("crc32")} turns the user into a number that never changes, and ${code("% n")} picks the shard.` }[rule]);
      const Q = [
        { q: { e: "Parcels 9, 10, 11 and 12 come next. Who gets the work?", c: "Orders 9 to 12 are inserted next. Which shards get the writes?" }, opts: [{ e: "Shelf C gets all of them", c: "Shard 2 gets all of them" }, { e: "The shelves take turns", c: "The shards take turns" }, { e: "It depends on who they are for", c: "It depends on the users" }], a: RIGHT[rule],
          why: { range: { e: "C owns everything from 9 on. Splitting the shelves didn't split the new work, because new numbers are always the highest.", c: "Ids only go up, so new ones always fall into the last range. The data is split, but the writes are not." }, hash: { e: "Each next number leaves 1 more when you divide, so it moves on to the next shelf. No helper gets all the work.", c: "hash % n sends ids that follow each other to different shards, so writes spread evenly." }, user: { e: "The number doesn't count here. If one person gets very many parcels, their shelf gets very full.", c: "The key is the user, not the id. That's even only if no user is much bigger than the others." } }[rule] },
        null, null, null, null,
        { q: { e: "Parcels 5, 6, 7 and 8 came on one van. How many shelves must be searched to find them?", c: "for_range(5, 8, 3): how many shards does it have to ask?" }, ...count(3, where(rule, "range", 0, 3).length), why: rule === "range" ? { e: "Blocks keep neighbours together. The same thing that overloads one shelf makes this question cheap.", c: "Neighbouring ids share a shard. That's the good side of range sharding." } : rule === "hash" ? { e: "Dealing out is fair, but it tears neighbours apart. Fair work and easy ranges don't come together here.", c: "Hashing spreads writes because it scatters neighbours. For the same reason, a range query has to ask everybody." } : { e: "The shelves are sorted by name. A row of numbers can be anywhere.", c: "A query without the shard key has to ask every shard." } },
        { q: { e: "Ana wants all her parcels. How many shelves must be searched?", c: 'for_user("Ana", 3): how many shards does it have to ask?' }, ...count(3, where(rule, "ana", 0, 3).length), why: rule === "user" ? { e: "Her name decides the shelf, so there's only one place where her parcels can be.", c: "The query contains the shard key, so it goes straight to one shard." } : { e: "Hers could be anywhere. Even a shelf with nothing for her has to be searched, because you can't know before you look.", c: "The shard key is the id, and this query doesn't have one. Every shard must check, also those without a match." } },
      ];
      OPEN.forEach((o, k) => {
        let ask = Q[k];
        if (o[0] === "grow") { const m = plan(s, rule, 4).moved.length, O = [...new Set([0, 3, m, 12])].sort((a, b) => a - b); ask = { q: { e: "A fourth shelf opens, and the rule stays the same. How many of the 12 parcels must be carried to another shelf?", c: "n goes from 3 to 4 and shard_of stays the same. How many of the 12 orders move?" }, opts: O.map(x => x ? x === 12 ? "All 12" : x === 3 ? "3, a quarter" : String(x) : "None"), a: O.indexOf(m), why: rule === "range" ? { e: "The blocks 1 to 4, 5 to 8 and 9 to 12 stay as they are. Only new numbers go to the new shelf.", c: "The old ranges don't change. The new shard only gets ids from 13 on." } : { e: `A quarter would be enough to fill the new shelf fairly. But the rule sends most ${rule === "hash" ? "numbers" : "people"} somewhere else as soon as it counts to 4.`, c: "A quarter would be enough for an even split. But % 4 has little to do with % 3, so most keys land somewhere else." } }; }
        go(s, o, inp, add, ask);
      });
      clear(s);
      add(null, s, { range: "Easy to find by number, and nothing had to move. But all new work lands on one shelf. Your turn: add parcels and watch D, or change the rule.", hash: "The work was shared fairly. But Ana's question and the van's question kept everybody busy, and the new shelf was a lot of carrying. Your turn: press a parcel, or change the rule.", user: "Ana is served from one shelf. But a number alone means searching everywhere. Your turn: send a lot of parcels for Ana and see what happens to her shelf." }[rule],
        { range: "Cheap range queries and cheap growth, but a hot shard. Your turn: insert orders and watch shard 3, or change the shard key.", hash: "Even writes and fast lookups by id. But users and ranges fan out, and resharding was expensive. Your turn: press an order, or change the shard key.", user: "\"Show my orders\" asks one shard. A lookup by id asks them all. Your turn: insert many orders by Ana, a <b>hot key</b>, and watch her shard." }[rule]);
      return s.out;
    },
    acts: s => [
      { k: "new", n: { e: "New parcel", c: "New order" }, ic: "plus", off: s.next > MAX }, { k: "forana", n: { e: "One for Ana", c: "Order by Ana" }, ic: "plus", off: s.next > MAX },
      { k: "range", n: { e: "Find 5 to 8", c: "Ids 5 to 8" }, ic: "search" }, { k: "ana", n: { e: "Find Ana's", c: "Ana's orders" }, ic: "search" },
      { k: "grow", n: { e: "3 or 4 shelves", c: "3 or 4 shards" }, ic: "blocks" },
    ],
    act(s, key, add, inp, o) { const [op, x] = key.split(":"), E = o && o.skipped ? "The example was played to its end first. " : ""; go(s, [op, x && +x], inp, (l, st, e, c, q) => add(l, st, E + e, E + c, q)); },
    tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const n = s.S.length, w = s.q ? s.q.w : [], y = i => 24 + i * 58, N = [], E = [];
      s.S.forEach((sh, i) => {
        const on = w.includes(i), block = i === n - 1 ? `from ${i * 4 + 1}` : `${i * 4 + 1} to ${i * 4 + 4}`;
        N.push({ k: "s" + i, x: 34, y: y(i), box: true, v: C ? "shard " + i : L[i], sub: inp.rule === "range" ? block : inp.rule === "hash" ? (C ? `% ${n} = ${i}` : `leaves ${i}`) : num(sh.length, C ? "order" : "parcel"), cls: on ? "on" : "" }, { k: "e" + i, x: 356, y: y(i), hide: true });
        E.push({ a: "s" + i, b: "e" + i, cls: on ? "on" : "dim" });
        [...sh].sort((a, b) => a.id - b.id).forEach((o, j) => N.push({ k: "o" + o.id, x: 90 + j * 31.5, y: y(i), r: 15, v: String(o.id), sub: o.u, cls: s.q ? s.q.found.includes(o.id) ? "ok" : on ? "" : "dim" : o.id === s.fresh ? "on" : s.moved.includes(o.id) ? "wait" : "", tap: "one:" + o.id, lbl: C ? `Look up order ${o.id}, by ${o.u}` : `Look for parcel ${o.id}, for ${o.u}` }));
      });
      return [
        { t: "graph", h: n * 58, mw: 540, cap: C ? "Shards (press an order to look it up by id)" : "Shelves (press a parcel to look for it)", alt: C ? "The shards and the orders stored on each" : "The shelves and the parcels on each", nodes: N, edges: E },
        { t: "vars", items: [[C ? "writes to" : "New ones to", s.went.slice(-4).map(i => C ? i : L[i]).join(" ") || "none yet"], [C ? "asked" : "Searched", s.q ? `${w.length} of ${n}` : "none"], [C ? "moved" : "Carried", s.lastMove ? `${s.lastMove[0]} of ${s.lastMove[1]}` : "0"]] },
      ];
    },
    goals: [
      { n: { e: "Exactly 4 parcels on each of 4 shelves, and then find 5 to 8 by searching one shelf", c: "Exactly 4 orders on each of 4 shards, then answer ids 5 to 8 from one shard" }, ok: x => x.s.S.length === 4 && x.s.S.every(b => b.length === 4) && !!x.s.q && x.s.q.op === "range" && x.s.q.w.length === 1, by: { inp: { rule: "range" }, acts: ["new", "new", "new", "new", "range"] } },
      { n: { e: "Bring Ana all her parcels, at least 4, from a single shelf", c: "Answer Ana's orders, at least 4, from a single shard" }, ok: x => !!x.s.q && x.s.q.op === "ana" && x.s.q.w.length === 1 && x.s.q.found.length >= 4, by: { inp: { rule: "user" }, acts: ["forana", "ana"] } },
      { n: { e: "Sorted by person: get more than half of all parcels onto one shelf", c: "Shard by user: get more than half of all orders onto one shard" }, ok: x => x.inp.rule === "user" && x.s.S.some(b => b.length * 2 > total(x.s)), by: { inp: { rule: "user" }, acts: ["forana", "forana", "forana"] } },
    ],
    think: ["Write down <b>the most common question first</b>, then split by what that question always contains. For \"show my orders\" that's the user.", "Ask where the <b>newest</b> things go. If it's always the same place, you've split the storage, but not the work.", "Ask what happens when one more is added. If the rule contains the number of places, almost everything moves.", "Split only when you must. A bigger machine, copies for reading, or a cache are simpler."],
    life: ["Long encyclopedias are split into volumes by first letters: you take one volume off the shelf, not all of them.", "In many countries, your address decides where you vote, so each station needs only its own list of voters.", "Databases such as MongoDB and Cassandra can spread data over many machines. The people who design the tables choose the key."],
    map: [["A shelf with its helper", "A shard: a database with part of the data"], ["The rule", `The shard key and ${code("shard_of")}`], ["Blocks of numbers", "Range partitioning"], ["Dealt out, or by name", "Hash partitioning"], ["One helper has all the work", "A hot shard"], ["All shelves must be searched", "A fan-out query across shards"], ["Carrying parcels to another shelf", `${code("reshard")}: moving data`]],
    limit: "This is a small model: 16 parcels instead of millions of rows. Real hash functions mix the bits, so shards don't take turns this neatly, but with many keys the load is about as even. Real systems move data in the background, and mostly use many small logical shards so that little has to move.",
    pre: "from zlib import crc32\nfrom types import SimpleNamespace as NS",
    py(inp, acts) {
      const ops = OPEN.concat(acts.map(a => { const [o, x] = a.split(":"); return x ? [o, +x] : [o]; }));
      return `USERS, RESULT = ${JSON.stringify(USERS)}, []
shards, nxt = [[] for _ in range(3)], 1
def add(u):
    global nxt
    insert(shards, NS(id=nxt, user=u)); nxt += 1
    return next(i for i, s in enumerate(shards) if any(o.id == nxt - 1 for o in s))
def find(where, match): return [where, sorted(o.id for i in where for o in shards[i] if match(o))]
for u in USERS[:8]: add(u)
for op, *x in ${JSON.stringify(ops)}:
    n = len(shards)
    if op in ("new", "forana"):
        if nxt <= ${MAX}: RESULT.append(add("Ana" if op == "forana" else USERS[nxt - 1]))
    elif op == "one": RESULT.append(find(for_order(x[0], n), lambda o: o.id == x[0]))
    elif op == "range": RESULT.append(find(for_range(5, 8, n), lambda o: 5 <= o.id <= 8))
    elif op == "ana": RESULT.append(find(for_user("Ana", n), lambda o: o.user == "Ana"))
    else:
        was = {o.id: i for i, s in enumerate(shards) for o in s}
        shards = reshard(shards, 7 - n)
        RESULT.append(sum(was[o.id] != i for i, s in enumerate(shards) for o in s))`;
    },
    out: R => R.steps[R.steps.length - 1].s.out,
  });
})();
// ==== hld.url ====
{
// URL shortener: a running number written with 62 signs becomes the code; a click asks the cache, then the database; 301 or 302 decides who comes back.
(() => {
  const ABC = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ", MAX = 62 ** 7 - 1;
  const URLS = [["example.com/sa…", "Gate 4, up, left"], ["example.com/bi…", "Gate 1, hut 9"], ["example.com/sh…", "Gate 7, 3rd floor"]];
  const src = kind => R`ALPHABET = digits + ascii_lowercase + ascii_uppercase

def base62(n):
    code = ""
    while n or not code:
        n, r = divmod(n, 62)
        code = ALPHABET[r] + code
    return code

def shorten(url):
    code = base62(next(ids))       # 1 more than the last one
    db[code] = url
    return code

def visit(code):                   # GET /{code}
    clicks[code] += 1              # really: through a queue
    if code not in cache:
        cache[code] = db[code]
    return ${kind}, cache[code]

def click(browser, code):          # what a browser does
    if code in browser:
        return browser[code]
    status, url = visit(code)
    if status == 301:              # moved for good: remember
        browser[code] = url
    return url`.replace("${kind}", kind);
  const code = t => `<code>${t}</code>`, big = n => String(n).replace(/\B(?=(\d{3})+$)/g, ","), WHO = { a: "Ana", b: "Ben" };
  const enc = n => { let c = ""; while (n || !c) { c = ABC[n % 62] + c; n = Math.floor(n / 62); } return c; };
  const once = (s, k, q) => s.asked[k] ? null : (s.asked[k] = 1, q);

  function click(s, w, add, kind, asks) {
    const L = s.links[s.pick], c = L.c, me = s.mem[w], who = WHO[w]; s.real++; L.real++; s.who = w; s.path = [];
    const Q = asks === "too" ? { q: { e: `${who} visits the stall too. What will the desk have counted then?`, c: `${who} clicks the link too. What will clicks say then?` }, opts: ["1", "2", "3"], a: s.real - 1 - (kind === 301 ? 1 : 0), why: kind === 301 ? { e: "Three visits, but Ana didn't ask the second time. The desk can only count who comes to the desk.", c: "Three clicks, but Ana's second one stayed in the browser. With 301, the server misses clicks." } : { e: "Everybody has to ask each time, so the desk sees every visit.", c: "302 is temporary, so no browser keeps it. Every click reaches the server and is counted." } } : asks ? { q: { e: `${who} looks at the same poster ${asks}. Who has to look the way up?`, c: `${who} clicks the same link ${asks}. Which parts are used?` }, opts: [{ e: "The helper walks to the big book", c: "Server, cache and database" }, { e: "The helper reads the note on the desk", c: "Server and cache" }, { e: `Nobody: ${who} still knows the way`, c: `None: ${who}'s browser knows it` }], a: me.includes(c) ? 2 : s.cache.includes(c) ? 1 : 0,
      why: me.includes(c) ? { e: `"This will never change", said the helper. So ${who} doesn't ask any more, and the desk can't count them.`, c: `301 means "moved permanently", so the browser may keep the answer. The server never hears about this click and can't count it.` } : s.cache.includes(c) ? { e: kind === 302 ? "The way was written on a note the first time. Each visitor still has to ask, so each one is counted." : `${who} never asked before, so they come to the desk. The note from the first visitor is still there.`, c: kind === 302 ? "The first click filled the cache. 302 is temporary, so the browser asks again each time, and each click is counted." : `${who}'s browser hasn't seen this code. But the first click has filled the cache.` } : { e: "There is no note for this code yet.", c: "The code isn't in the cache." } } : null;
    if (me.includes(c)) { s.path = ["me"]; s.log.push("browser"); return add([22, 23], s, `${who} remembers the way and walks straight there. The desk doesn't notice, so the count stays at ${L.n}.`, `The code is in ${who}'s ${code("browser")}, which opens the long URL itself. ${L.real} clicks so far, but ${code("clicks")} says ${L.n}.`, Q); }
    L.n++;
    const hit = s.cache.includes(c), end = kind === 301 ? [24, 16, 17, ...(hit ? [] : [18]), 19, 25, 26, 27] : [24, 16, 17, ...(hit ? [] : [18]), 19, 25, 27];
    if (!hit) { s.cache.push(c); s.asks++; } if (kind === 301) me.push(c);
    s.path = hit ? ["app", "cache"] : ["app", "cache", "db"]; s.log.push(hit ? "cache" : "db");
    add([22, ...end], s, `${who} shows the code ${c}. ${hit ? "The note is on the desk, so the answer comes at once." : "There is no note on the desk, so the helper goes to the big book in the back room, and writes a note for the next time."} ${kind === 301 ? `"That's the way, and it will never change."` : `"That's the way today. Ask again next time."`}`,
      `${code("GET /" + c)}: ${hit ? "a cache hit, the database isn't asked." : "not in the cache, so the database is asked, and the answer is kept in the cache."} The answer is ${code(kind)} with the long URL. ${kind === 301 ? `${who}'s browser keeps it.` : "The browser keeps nothing."}`, Q);
  }
  function make(s, add, full) {
    const id = s.next, c = enc(id), k = s.links.length; s.next++; s.path = []; s.who = "";
    if (full) {
      let n = id, out = "", first = true; s.conv = [];
      while (n || !out) {
        const q = Math.floor(n / 62), r = n % 62, was = n; out = ABC[r] + out; s.conv.push([was, q, r, ABC[r]]); s.out = out; n = q;
        add([...(first ? [11, 4] : []), 5, 6, 7], s, `Put ${big(was)} into bags of 62: ${q ? big(q) : "no"} full ${q === 1 ? "bag" : "bags"}, and ${r} left over. ${first && !q ? `Sign number ${r} is "${ABC[r]}", and that's the whole code.` : first ? `Sign number ${r} is "${ABC[r]}", and that's the last sign of the code.` : q ? `The left over ${r} is "${ABC[r]}". It goes in front.` : `No full bag any more, so "${ABC[r]}" is the first sign, and the code is ready.`}`,
          `${code(`divmod(${was}, 62) = (${q}, ${r})`)}, and ${code(`ALPHABET[${r}]`)} is "${ABC[r]}". ${first ? `The rest gives ${q ? "the last sign" : "the whole code"}.` : q ? "It goes in front of the others." : `${code("n")} is 0 now, so the loop ends.`}`,
          first ? null : !s.asked.sign && r > 9 ? once(s, "sign", { q: { e: `${r} left over. Signs 0 to 9 are digits, then comes a, b, c. Which sign is number ${r}?`, c: `The rest is ${r}. What is ALPHABET[${r}]?` }, opts: [ABC[r - 1], ABC[r], String(r)], a: 1, why: { e: `Number 10 is "a", 11 is "b", and so on. One sign has to be enough, so "${r}" itself won't do.`, c: `Index 10 is "a", 36 is "A". One place of the code holds one of 62 signs.` } }) : null);
        first = false;
      }
    }
    s.links.push({ c, id, u: k % 3, n: 0, real: 0 }); s.pick = k; s.out = c; s.path = ["db"];
    const next = enc(id + 1);
    add(full ? [8, 12, 13] : [11, 4, 5, 6, 7, 8, 12, 13], s, full ? `The code ${c} goes into the big book, next to the long way. No two codes can be the same, because no two numbers are the same.` : `The next number is ${big(id)}, so the code is ${c}. Again, nobody had to check if it was taken.`, full ? `${code(`db["${c}"]`)} holds the long URL. Every ${code("id")} is used once, so two links never get the same code, and nothing has to be checked.` : `${code(`base62(${id})`)} is ${code(c)}. The id is new, so the code is new. Nothing to check.`,
      full ? null : once(s, "next", { q: { e: `The last code was ${enc(id - 1)}. Which code comes next?`, c: `The last code was ${enc(id - 1)}. What does shorten return now?` }, opts: [{ e: "Nobody can know, it's random", c: "Nobody can know, it's random" }, { e: c, c }, { e: "The same one again", c: "The same one again" }], a: 1, why: { e: "The number goes up by one, so the code moves on by one sign. That's handy, but anyone can guess the neighbours.", c: "The ids are consecutive, so anyone can walk through all links. If that matters, use random codes, and check that they are free." } }));
  }

  PLAY({
    id: "hld.url",
    name: { e: "A short code for a long way", c: "A URL shortener, from id to redirect" },
    story: { e: "In a huge market, the way to a stall is long. The info desk gives each stall a short code to print on its poster. Visitors show the code, and the desk tells them the way.", c: "The way is the <b>long URL</b>, the poster has the <b>short link</b>. Watch a number become a code in <b>base 62</b>, then click it and see who has to answer." },
    start: { id: 1000000, kind: 302 }, restart: true,
    inputs: [
      { k: "id", n: { e: "Next number in the book", c: "Next id" }, t: "text", max: 17 },
      { k: "kind", n: { e: "The desk says", c: "Redirect" }, t: "pick", num: true, opts: [[302, { e: "\"Ask again next time\"", c: "302 (temporary)" }], [301, { e: "\"It never changes\"", c: "301 (permanent)" }]] },
    ],
    tries: [
      { n: { e: "The very last number with 7 signs", c: "The last id with 7 signs" }, inp: { id: MAX, kind: 302 } },
      { n: { e: "A small number: 125", c: "Id 125" }, inp: { id: 125, kind: 302 } },
    ],
    random: r => ({ id: Math.floor(62 ** (1 + r() * 5.9)), kind: r() < .5 ? 301 : 302 }),
    fix: v => { const t = String(v.id).replace(/[\s,.]/g, ""); v.id = /^\d+$/.test(t) ? +t : -1; return v; },
    check: v => Number.isInteger(v.id) && v.id >= 0 && v.id <= MAX ? "" : "Type a whole number, at most 3,521,614,606,207.",
    hint: { e: "Send Ana or Ben to the desk with the buttons, or press them in the picture. Change the number and see how the code grows.", c: "Let Ana or Ben click with the buttons, or press them in the picture. Change the id and see how the code grows." },
    code: ({ kind }) => src(kind),
    run({ id, kind }, add) {
      const s = { next: id, conv: [], out: "", links: [], pick: 0, cache: [], mem: { a: [], b: [] }, asks: 0, real: 0, path: [], who: "", log: [], asked: {} }, len = enc(id).length;
      add(null, s, `A new stall wants a code. The next free number in the book is ${big(id)}. The desk writes it with 62 signs instead of 10: 0 to 9, a to z and A to Z.`, `${code("shorten")} takes the next unique id, ${big(id)}, and writes it with 62 signs: 0 to 9, a to z, A to Z.`);
      make(s, add, true);
      click(s, "a", add, kind);
      click(s, "a", add, kind, "a day later");
      click(s, "b", add, kind, "too");
      s.path = []; s.who = "";
      const n = s.links[0].n;
      add(null, s, `Three visits, and the desk counted ${n}. The code has ${len} ${len === 1 ? "sign" : "signs"} for the number ${big(id)}. Now it's your turn: send more visitors, or ${kind === 302 ? "let the desk say \"it never changes\"" : "let the desk say \"ask again\""}.`, `3 clicks, ${code("clicks")} says ${n}, and the database was asked ${s.asks === 1 ? "once" : s.asks + " times"}. Your turn: click more, empty the cache, or ${kind === 302 ? "try 301" : "go back to 302"}.`);
      return s.links.map(l => l.c);
    },
    acts: s => [
      { k: "a", n: { e: "Ana asks", c: "Ana clicks" }, ic: "find" }, { k: "b", n: { e: "Ben asks", c: "Ben clicks" }, ic: "find" },
      { k: "new", n: { e: "New stall", c: "Shorten a URL" }, ic: "plus", off: s.links.length >= 3 }, { k: "clear", n: { e: "Lose the notes", c: "Empty cache" }, ic: "trash" },
    ],
    act(s, key, add, { kind }) {
      if (key === "a" || key === "b") return s.real >= 60 ? add(null, s, "That's enough visitors for today. Press Start over.", "That's enough clicks. Press Start over.") : click(s, key, add, kind);
      s.path = []; s.who = "";
      if (key === "new") return make(s, add, false);
      if (key === "clear") { const n = s.cache.length; s.cache = []; return add(null, s, n ? "The wind takes all the notes from the desk. Nothing is lost for good, because the big book is still there. But the next visitor waits longer." : "There are no notes on the desk to lose.", n ? "The cache restarts empty. No link is lost, because the database has them all. The next click on each code is slower." : "The cache is empty already."); }
      const i = +key.slice(1), l = s.links[i]; if (!l) return add(null, s, "That stall isn't in the book yet.", "That link doesn't exist yet.");
      s.pick = i; add(null, s, `The next visitors will show the code ${l.c}.`, `The next clicks go to ${code(l.c)}.`);
    },
    tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const p = s.path, me = p[0] === "me", n = (k, x, y, v, sub, on, more) => ({ k, x, y, box: true, bw: 84, v, sub, cls: on ? "on" : "", ...more }), cur = s.links[s.pick], started = s.links.length > 0;
      const via = (w, b) => ({ a: w, b, dir: true, cls: s.who === w && p[0] === "app" ? "on" : "" });
      const know = w => cur && s.mem[w].includes(cur.c) ? (C ? "remembers it" : "knows the way") : "";
      const top = s.real > 0;
      return [
        top ? { t: "graph", k: "g", h: 142, mw: 520, alt: C ? "Two browsers, the server, the cache and the database" : "Two visitors, the info desk, its notes and the big book", nodes: [
          n("a", 48, 30, "Ana", know("a"), s.who === "a", { tap: "a", lbl: C ? "Ana clicks" : "Ana asks" }), n("b", 48, 100, "Ben", know("b"), s.who === "b", { tap: "b", lbl: C ? "Ben clicks" : "Ben asks" }),
          n("app", 184, 65, C ? "server" : "Desk", "", p[0] === "app"), n("cache", 312, 30, C ? "cache" : "Notes", s.cache.length ? s.cache.length + (C ? " stored" : s.cache.length === 1 ? " note" : " notes") : "empty", p.includes("cache")), n("db", 312, 100, C ? "database" : "Big book", `asked ${s.asks}x`, p.includes("db"))],
          edges: [via("a", "app"), via("b", "app"), { a: "app", b: "cache", dir: true, cls: p.includes("cache") ? "on" : "" }, { a: "app", b: "db", dir: true, cls: p.includes("db") ? "on" : "" }] }
        : started ? null : { t: "table", k: "c", cap: C ? "n, r = divmod(n, 62)" : "Bags of 62", cols: C ? ["n", "r", "sign"] : ["Number", "Left over", "Sign"], rows: s.conv.map((r, i) => ({ k: i, cells: [big(r[0]), r[2], r[3]], cls: i === s.conv.length - 1 && !started ? "on" : "" })), empty: C ? `n = ${big(s.next)}` : `Next number: ${big(s.next)}` },
        top ? null : (cur ? cur.c : s.out).length > 6 ? { t: "grid", cap: C ? "code" : "The short code", cells: [[...(cur ? cur.c : s.out)].map((v, i) => ({ v, cls: !started && !i ? "on" : "" }))] } : { t: "cells", k: "o", join: true, cap: C ? "code" : "The short code", items: [...(cur ? cur.c : s.out)].map((v, i, L) => ({ k: L.length - i, v, cls: !started && !i ? "on" : "" })), empty: C ? "\"\"" : "not made yet" },
        !started ? null : { t: "table", k: "l", cap: C ? "db and clicks" : "The big book", cols: C ? ["code", "long URL", "clicks"] : ["Code", "The way", "Count"], rows: s.links.map((l, i) => ({ k: i, cells: [l.c, URLS[l.u][C ? 0 : 1], l.n], cls: i === s.pick ? "on" : "", ...(s.links.length > 1 ? { tap: "l" + i, ic: "target", lbl: `Use ${l.c} for the next visit` } : {}) })), empty: C ? "{}" : "nothing for this stall yet" },
      ];
    },
    goals: [
      { n: { e: "Find the smallest number that needs a code with 5 signs", c: "Find the smallest id whose code has 5 signs" }, ok: x => x.inp.id === 62 ** 4 && x.s.links.length > 0, by: { inp: { id: 62 ** 4, kind: 302 } } },
      { n: { e: "Send 5 visitors or more to one stall, but let the desk count only 2 of them", c: "Click one link 5 times or more, with only 2 in clicks" }, ok: x => x.s.links.some(l => l.real >= 5 && l.n === 2), by: { inp: { id: 1000000, kind: 301 }, acts: ["a", "b"] } },
      { n: { e: "Add two more stalls, and let the helper open the big book exactly 3 times in all", c: "Shorten two more URLs, and click so that the database is asked exactly 3 times" }, ok: x => x.s.links.length === 3 && x.s.asks === 3, by: { acts: ["new", "b", "new", "b"] } },
    ],
    think: ["Ask how often something is <b>written</b> and how often it's <b>read</b>. Here it's about 100 reads for each new link, so make reading fast.", "A number that is used only once gives a code that is used only once. A shortened hash can give two URLs the same code, so you'd have to check.", "7 signs are enough: 62 × 62 × ... seven times is about 3.5 trillion codes.", "Do you want to count clicks? Then use 302, and count through a queue, so that nobody has to wait for it."],
    life: ["The short links and QR codes on posters often lead to a shortener, which counts the visits and sends you on.", "A YouTube link has a code of 11 signs that stands for one video.", "A cloakroom ticket: a small number stands in for your coat, and someone fetches the right one."],
    map: [["The way to a stall", "The long URL"], ["The code on the poster", "The short code, <code>sho.rt/4c92</code>"], ["Bags of 62 and what is left over", "<code>divmod(n, 62)</code>"], ["The note on the desk", "<code>cache</code>"], ["The big book in the back room", "<code>db</code>, the database"], ["\"Ask again next time\"", "<code>302</code>: every click reaches you"], ["\"It never changes\"", "<code>301</code>: the browser may keep it"]],
    limit: "One desk with one book is the small version. A big shortener has many servers, and each one gets its own range of numbers, so they never hand out the same one. Real caches forget old entries, and a browser may forget a 301 too, for example when its history is cleared.",
    pre: R`from string import digits, ascii_lowercase, ascii_uppercase
from itertools import count
from collections import Counter
class Watched(dict):
    asked = 0
    def __getitem__(self, k): self.asked += 1; return super().__getitem__(k)
URLS = ["example.com/sale", "example.com/bike", "example.com/show"]
class World:
    def __init__(self, first):
        global ids, db, cache, clicks
        ids, db, cache, clicks = count(first), Watched(), {}, Counter()
        self.browser, self.codes, self.pick, self.steps = {"a": {}, "b": {}}, [], 0, []
        self.new()
        for w in "aab": self.go(w)
    def new(self): self.pick = len(self.codes); self.codes.append(shorten(URLS[self.pick]))
    def go(self, w):
        c = self.codes[self.pick]; n, d = clicks[c], db.asked; click(self.browser[w], c)
        self.steps.append("browser" if clicks[c] == n else "db" if db.asked > d else "cache")
    def use(self, i):
        if i < len(self.codes): self.pick = i
    def report(self): return [self.codes, self.steps, [clicks[c] for c in self.codes], db.asked]`,
    py: ({ id }, acts) => [`w = World(${id})`, ...acts.map(a => a === "a" || a === "b" ? `w.go("${a}")` : a === "new" ? "w.new()" : a === "clear" ? "cache.clear()" : `w.use(${a.slice(1)})`), "RESULT = w.report()"].join("\n"),
    out: r => { const s = r.steps[r.steps.length - 1].s; return [s.links.map(l => l.c), s.log, s.links.map(l => l.n), s.asks]; },
  });
})();
}
