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
  // the outline of a heart, about 32 wide and 29 high, around 0, 0
  const HEART = Array.from({ length: 30 }, (_, k) => { const a = k / 15 * Math.PI, c = n => Math.cos(n * a); return [16 * Math.sin(a) ** 3, 5 * c(2) + 2 * c(3) + c(4) - 13 * c(1) - 2.5]; });
  const word = n => ["No", "One", "Two", "Three", "Four", "Five", "Six"][n], code = t => `<code>${t}</code>`, num = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, tok = i => i.rule === "token", win = i => i.cap * i.every;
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
    const near = s.hist.filter(x => x.t >= s.t - 1).reduce((a, x) => a + x.ok, 0), dbl = !tok(i) && good > 0 && near > i.cap;
    // the lines of the first call, and of the last one when it ended differently
    const L = tok(i) ? { in: [14, 9, 10, 11, 15, 16, 17], out: [14, 9, 10, 11, 15, 18] } : { in: [9, 10, ...(fresh ? [11, 12] : []), 13, 14, 15], out: [9, 10, ...(fresh && !good ? [11, 12] : []), 13, 16] };
    add([...(good ? L.in : []), ...(no ? L.out : [])], s,
      `${n === 1 ? no ? "You want to start a round." : "You start a round." : `You want to start ${n} rounds, one right after the other.`} ${!no ? `${good === 1 ? "It costs a heart" : `They cost ${good} hearts`}, and ${have(s, i) ? num(have(s, i), "heart") + (have(s, i) === 1 ? " is" : " are") : "no heart is"} left.` : `${good ? `${good} ${good === 1 ? "works" : "work"}, then the hearts are gone.` : "No heart, no round."} The game says: "Come back in ${num(wait, "minute")}."`}${dbl ? ` That makes ${near} rounds within two minutes, although the rule says ${i.cap}.` : ""}`,
      `${n === 1 ? "One request." : `${n} requests at the same second.`} ${good ? `${good} × ${code("200")}${no ? ` and ${no} × ${code("429")}` : ""}.` : `${no === 1 ? "" : no + " × "}${code("429")}.`} ${no ? `${code("Retry-After: " + wait)} tells the client when ${tok(i) ? "the next token drops in" : "the next window starts"}.` : tok(i) ? `${n === 1 ? "It" : "Each one"} took a token: ${was} before, ${s.tokens} now.` : `${code("count")} is ${s.count} of ${i.cap} in this window.`}${dbl ? ` ${near} got in within two seconds, with a limit of ${i.cap} for ${win(i)} s.` : ""}`, q);
  }
  function wait(s, i, n, add, q) {
    const was = have(s, i), w0 = Math.floor(s.t / win(i)), drops = tok(i) ? Math.floor((s.t + n - s.last) / i.every) - Math.floor((s.t - s.last) / i.every) : 0;
    s.t += n; s.retry = null;
    const now = have(s, i), edge = Math.floor(s.t / win(i)) !== w0, lost = drops - (now - was);
    add(null, s, `${num(n, "minute")} later. ${tok(i) ? !drops ? `No new heart yet: the next one comes in ${num(nextIn(s, i), "minute")}.` : lost > 0 ? `${now - was ? `${num(now - was, "heart")} came in. ` : ""}${now - was ? `The other${lost > 1 ? "s" : " one"} found` : lost > 1 ? "New hearts came, but they found" : "A new heart came, but it found"} no free place: ${i.cap} is the most you can have.` : `${num(drops, "new heart")} came in. ${i.every === 1 ? "One comes every minute" : `One is due every ${i.every} minutes, at ${[0, 1, 2].map(k => (Math.floor(s.t / i.every) + k) * i.every).join(", ")} and so on`}, whether you play or not.` : edge ? `The bell rings, and all ${i.cap} hearts are back at once.` : `The bell hasn't rung, so there are no new hearts. The next ${i.cap} come in ${num(nextIn(s, i), "minute")}.`}`,
      `${code("now = " + s.t)}. ${tok(i) ? `Nothing runs while time passes. The next ${code("allow")} works out from ${code("last")} that ${drops ? `the bucket ${now === i.cap ? "is full" : `holds ${now}`}` : "no token came in"}.` : edge ? `This is window number ${Math.floor(s.t / win(i))}. The next request will set ${code("count")} back to 0.` : `Still window number ${w0}, so ${code("count")} stays.`}`, q);
  }

  PLAY({
    id: "hld.ratelimit",
    name: ({ cap }) => ({ e: `${word(cap)} hearts, and then you wait`, c: "Token bucket and fixed window" }),
    aim: { e: "See how a game allows a short rush, but stops you from playing too much over a long time.", c: "See how a token bucket lets a short burst through, but caps the rate over a long time." },
    link: { e: "A heart is a token, a round is a request. The number of places limits how much goes at once, the pace of new hearts limits how much goes over a long time.", c: "The bucket is the capacity: it limits how much goes at once. The refill rate limits how much goes over a long time. A request without a token gets a 429." },
    story: i => tok(i) ? { e: "In a phone game, every round costs a heart. New hearts come one at a time, and only while there is a free place.", c: "Each request takes a <b>token</b> out of a bucket. New tokens drop in one at a time, until the bucket is full." }
      : { e: "In a phone game, every round costs a heart. When the bell rings, all your hearts are back at once.", c: "A counter lets some requests through in each <b>window</b> of time. When a new window starts, it counts from 0 again." },
    task: i => tok(i) ? { e: "Find out how many rounds work when you want them all at once.", c: "Find out how many requests of a burst get through." }
      : { e: "Find out how many rounds work right before and right after the bell.", c: "Find out how many requests get through at the edge of a window." },
    press: i => ({ e: "Press a heart, or its empty place, to start a round.", c: `Press a ${tok(i) ? "token" : "circle"}, or its empty place, to send a request.` }),
    watch: i => tok(i) ? { e: "The rounds in the row \"Played\". How many are there in one minute, at first and later on?", c: "The requests in the row <code>200</code>. How many are there in one second, at first and later on?" }
      : { e: "The rounds in the row \"Played\", just before and just after the bell. How many is that together?", c: "The requests in the row <code>200</code>, just before and just after the edge. How many is that together?" },
    got: i => tok(i) ? { e: "Saved hearts let you play a few rounds in a row. When they are gone, only the pace of the new ones counts. So a short rush is fine, but over a long time nobody plays more than the pace allows.", c: "A <b>token bucket</b> lets a burst through, as big as its <code>capacity</code>. When it's empty, only the refill rate counts. So short bursts are fine, but the average over a long time is capped." }
      : { e: "When the bell rings, the game forgets what you did before. So you can use all your hearts just before the bell, and all of them again just after it. That's double, in almost no time.", c: "At each edge, a <b>fixed window</b> forgets what came before. So the whole <code>limit</code> fits in just before the edge, and once more just after it. That's double, in almost no time." },
    quiz: i => tok(i) ? { q: { e: "Another game has short rounds, 20 places, and one new heart every 10 minutes. You play whenever you can. How many rounds do you get in the second hour?", c: "A bucket has capacity 20 and gets one token every 10 s. A client sends all it can. How many requests get through in the second minute?" },
      opts: ["6", "20", "26"], a: 0,
      why: { e: "The 20 saved hearts are gone in the first hour. After that you only get the new ones, and that's 6 in an hour. The places decide how long a rush can be, the pace decides all the rest.", c: "The 20 saved tokens are gone in the first minute. After that only new ones count, and that's 6 in a minute. The capacity sets the burst, the refill rate sets everything after it." } }
      : { q: { e: "A cash machine gives you at most 300 euros per calendar day. You need 600 euros, as fast as possible. When do you go there?", c: "A login page allows 5 tries in each hour of the clock. When can somebody make 10 tries in the shortest time?" },
        opts: [{ e: "In the morning, and again 24 hours later", c: "At a full hour, and again one hour later" }, { e: "Shortly before and after midnight", c: "Shortly before and after a full hour" }, { e: "At noon, and again in the evening", c: "In the middle of an hour, all in a row" }], a: 1,
        why: { e: "300 euros at 23:55, and 300 more at 0:05. The machine only looks at the date, and not at the last ten minutes.", c: "5 tries at 10:59, and 5 more at 11:00. The counter only looks at the hour. A sliding window looks at the last 60 minutes instead, so it has no such edge." } },
    start: { rule: "token", cap: 5, every: 2 }, restart: true,
    turn: { inp: { rule: "fixed", cap: 5, every: 2 }, e: "The pace is the same on average, but now a bell fills up all hearts at once. Is that as strict as before?", c: "The same average rate, but now a count starts again with each fixed window. Is that as strict as before?" },
    inputs: [
      { k: "rule", n: { e: "New hearts come", c: "Algorithm" }, t: "pick", opts: [["token", { e: "One at a time", c: "Token bucket" }], ["fixed", { e: "All at once", c: "Fixed window" }]] },
      { k: "cap", n: { e: "Places for hearts", c: "Capacity or limit" }, t: "range", min: 2, max: 6 },
      { k: "every", n: { e: "Minutes per heart", c: "Seconds per token" }, t: "range", min: 1, max: 3 },
    ],
    tries: [
      { n: { e: "A heart every minute", c: "A faster refill" }, inp: { rule: "token", cap: 5, every: 1 } },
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
      add(null, s, T ? `Around minute ${W}, ${top} rounds got through, and from then on only one every ${i.every === 1 ? "minute" : i.every + " minutes"}. Saved hearts allow a rush, the pace decides the rest.` : `${top} rounds in two minutes, with a rule that says ${i.cap} in ${W} minutes. The game counts from bell to bell and forgets the rest.`, T ? `${top} requests got through around ${code("now = " + W)}, then only the refill rate counts. The capacity limits a burst, the rate limits the average.` : `${top} requests in 2 s, with a limit of ${i.cap} in ${W} s. The end of one window and the start of the next lie side by side, and the limiter never adds them up.`);
      return s.got;
    },
    acts: s => [
      { k: "one", n: { e: "1 round", c: "1 request" }, ic: "play", more: true },
      { k: "five", n: { e: "5 rounds", c: "Burst of 5" }, ic: "quick" },
      { k: "w1", n: { e: "Wait 1 min", c: "Wait 1 s" }, ic: "clock" },
      { k: "w5", n: { e: "Wait 5 min", c: "Wait 5 s" }, ic: "clock" },
    ],
    act(s, key, add, i) {
      if (s.got.length > 120) return add(null, s, "That's a lot of playing. The day is full, and no more rounds fit in.", "The picture is full, and no more requests fit in.");
      if (key[0] === "w" && s.t + +key[1] > END) return add(null, s, `The day ends at minute ${END}${s.t < END ? ", so wait for less" : ""}. You can still play in this minute.`, `The picture ends at ${code("now = " + END)}${s.t < END ? ", so wait for less" : ""}. You can still send requests in this second.`);
      if (key[0] === "w") return wait(s, i, +key[1], add);
      ask(s, i, key === "five" ? 5 : 1, add);
    },
    tap: () => ({ act: "one" }),
    draw(s, { inp: i, code: C }) {
      const T = tok(i), h = have(s, i), W = win(i), unit = C ? " s" : " min", next = nextIn(s, i), full = T && h === i.cap;
      const from = Math.max(0, s.t - 18), ticks = Array.from({ length: 21 }, (_, k) => from + k).filter(t => t % (T ? Math.max(2, i.every) : W) === 0), bar = (t, n, y, cls) => n ? [{ s: "poly", k: `b${t}-${y}`, pts: [[t + .08, y - 10], [t + .92, y - 10], [t + .92, y + 10], [t + .08, y + 10]], cls }, { s: "text", k: `n${t}-${y}`, x: t + .5, y, v: n }] : [];
      // a round place for each heart, and the hearts that are there now. In the code view the tokens lie in their bucket
      const x = k => 173 + (k - (i.cap - 1) / 2) * 54, L = x(0), Z = x(i.cap - 1), shapes = [...(C && T ? [{ s: "poly", k: "bucket", open: true, pts: [[L - 36, 0], [L - 27, 52], [Z + 27, 52], [Z + 36, 0]] }] : []),
        ...Array.from({ length: i.cap }, (_, k) => ({ s: "circle", k: "c" + k, x: x(k), y: 26, r: 22, cls: k < h ? "" : "wait", ...(C && k < h ? { fill: "var(--acline)" } : {}), tap: "h" + k, lbl: C ? "Send a request" : "Start a round" })),
        ...Array.from({ length: C ? 0 : h }, (_, k) => ({ s: "poly", k: "h" + k, pts: HEART.map(([a, b]) => [x(k) + a * .8, 26 + b * .8]), fill: "var(--ac)", line: "var(--ac)" }))];
      return [
        { t: "scene", x: [0, 346], y: [0, 54], h: 68, mw: 520, down: true, shapes, alt: C ? `${h} of ${i.cap} requests can go through now` : `${h} of ${i.cap} hearts`,
          cap: `${C ? "now =" : "Minute"} ${s.t}. ${full ? (C ? "The bucket is full" : "All places are full") : C ? `Next ${T ? "token" : "window"} in ${next} s` : `${T ? "Next heart" : "The bell rings"} in ${next} min`}` },
        { t: "scene", k: "time", x: [from - 2.8, from + 20], y: [0, 48], down: true, axes: true, xt: ticks, yt: [], h: 82, mw: 620, cap: C ? "Requests in each second" : "Rounds in each minute", alt: C ? "Answers 200 and 429, second by second" : "Rounds played and refused, minute by minute", shapes: [
          { s: "text", k: "yes", x: from - 2.8, y: 12, v: C ? "200" : "Played" }, { s: "text", k: "no", x: from - 2.8, y: 36, v: C ? "429" : "Refused" }, ...(T || C ? [] : ticks.map(t => ({ s: "pic", k: "bell" + t, pic: "bell", x: t + 1.1, y: 58, r: 15 }))),
          { s: "line", k: "now", a: [s.t, 0], b: [s.t, 48], cls: "on" }, ...s.hist.filter(x => x.t >= from).flatMap(x => [...bar(x.t, x.ok, 12, x.t === s.t ? "on" : "seen"), ...bar(x.t, x.no, 36, "bad")])] },
        { t: "vars", more: true, items: [[C ? "now" : "Minute", s.t], ...(C ? T ? [["tokens", s.tokens], ["last", s.last]] : [["number", s.number], ["count", s.count]] : []), [C ? (T ? "next token" : "next window") : T ? "Next heart in" : "Bell in", T && h === i.cap ? (C ? "bucket is full" : "no free place") : next + unit], ...(s.retry === null ? [] : [[C ? "Retry-After" : "Come back in", s.retry + unit, "bad"]])] },
      ];
    },
    goals: [
      { n: { e: "One at a time: after the example, get 5 more rounds without being refused once", c: "Token bucket: after the example, get 5 more requests through without a single 429" }, hint: { e: "How many minutes does it take until 5 free places are full again?", c: "How many seconds does it take until 5 tokens have dropped in again?" }, how: { e: "It waits 10 minutes first. By then 5 new hearts have come in, one every 2 minutes, so 5 rounds in a row work.", c: "It waits 10 s first. By then 5 tokens have dropped in, one every 2 s, so a burst of 5 passes without a 429." }, ok: x => { const L = x.s.mine === null ? [] : x.s.got.slice(x.s.mine); return tok(x.inp) && L.length >= 5 && !L.includes(429); }, by: { acts: ["w5", "w5", "five"] } },
      { n: { e: "All at once: at a later bell, play 10 rounds within two minutes yourself", c: "Fixed window: at a later edge, get 10 requests through within two seconds yourself" }, hint: { e: "Your hearts must be full just before a bell rings. What happens to them at the bell?", c: "The limit must be unused just before an edge. What happens to count at the edge?" }, how: { e: "It saves all 5 hearts until a minute before the bell and plays them. The bell fills them up again, and a minute later 5 more rounds work.", c: "It sends nothing until one second before the edge, and then a burst of 5. At the edge, count is 0 again, so 5 more pass." }, ok: x => !tok(x.inp) && x.s.mine !== null && x.s.hist.some(a => a.t > win(x.inp) && a.ok + (x.s.hist.find(b => b.t === a.t + 1) || { ok: 0 }).ok >= 10), by: { inp: { rule: "fixed", cap: 5, every: 2 }, acts: ["w5", "w5", "w5", "w1", "w1", "w1", "w1", "five", "w1", "five"] } },
      { n: { e: "Choose the rules: 5 rounds in a row must work, but later at most 1 every 3 minutes, at any time", c: "Choose settings: a burst of 5 passes, then at most 1 request every 3 s, with no double burst" }, hint: { e: "One setting decides how long a rush can be, the other one decides the pace after it.", c: "One setting is the biggest burst, the other one is the rate after it." }, how: { e: "It takes 5 places for the rush and one new heart every 3 minutes. Hearts come one at a time, so there's no bell that gives a second rush.", c: "It takes a token bucket with capacity 5 and one token every 3 s. Tokens drop in one at a time, so there's no edge for a double burst." }, ok: x => x.end && tok(x.inp) && x.inp.cap >= 5 && x.inp.every === 3, by: { inp: { rule: "token", cap: 5, every: 3 } } },
    ],
    think: ["Two numbers, two questions: <b>how big may a burst be</b> (capacity), and <b>how much is fine over time</b> (refill rate).", "When something is counted per hour or per day, look at <b>the moment the counter goes back to zero</b>.", "Between the two: a sliding window looks at the last 60 seconds from now, so it has no edge.", "A clear \"no\" helps both sides: 429 with Retry-After, not 500. And decide who is counted: a user or key, not only an IP, because a whole office can share one."],
    life: ["Many phone games give you a new life every few minutes, up to a fixed number.", "Public APIs, for example GitHub's, limit how many requests each user can make in an hour.", "Banks limit how much cash you can take out per day. The next day, the full amount is there again."],
    map: [["A round", "A request"], ["A heart", "A token"], ["Places for hearts", "<code>capacity</code>, the biggest burst"], ["Minutes per heart", "<code>every</code>, the refill rate"], ["The bell", "The start of a new window"], ["\"Come back in 2 minutes\"", "<code>429</code> with <code>Retry-After: 2</code>"]],
    limit: "The seconds are whole numbers here, and there is only one player. A real limiter keeps one bucket for each user or key, usually in a shared store such as Redis, so that all servers count together. A real window often follows the clock, and not your first request, so you may meet its edge by accident.",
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
    aim: { e: "See how Ana hears about a goal at once, without ringing again and again.", c: "See how a client gets each event at once, without asking again and again." },
    link: { e: "Ana's phone is the client, Sam is the server, a goal is an event. Ringing again and again is polling, staying on the line is an open connection.", c: "Polling asks again and again. Long polling holds each request. Server-sent events (SSE) keep one response open. A WebSocket stays open in both directions." },
    story: { e: "Sam is at a football match, with a phone that can only take calls. Ana wants to hear about every goal quickly, with few calls.", c: "Ana's phone is the <b>client</b>, Sam is the <b>server</b>, a goal is an <b>event</b>. Only the client can start. How does it get an event?" },
    task: { e: "Find out when Ana hears about each goal, and how many calls that takes.", c: "Find out when the client gets each event, and how many requests that takes." },
    press: { e: "Press Sam's line to add or take away a goal. Press Ana's line to let Ana say something.", c: "Press the server's line to add or remove an event, the client's line to let the client send something." },
    watch: inp => ({
      poll: sum("poll", inp)[2] ? { e: "After a goal, how long does it take until Ana knows? If the news has to wait, a red line shows it.", c: "After an event, how long does it take until the client knows? A red line shows a delay." }
        : { e: "Each line between Sam and Ana is a call. How many of them bring something new?", c: "Each line between server and client is a request. How many of them bring something new?" },
      long: { e: "The shaded area is a call that stays open. What starts it, and what ends it?", c: "The shaded area is a request that is held open. What starts it, and what ends it?" },
      sse: inp.events.length ? { e: "The arrows are words on the open line. Which way do they point?", c: "The arrows are messages on the open stream. Which way do they point?" }
        : { e: "The shaded area is one long call. Who can speak on it?", c: "The shaded area is one open response. Who can send on it?" },
      ws: inp.events.length + inp.says.length ? { e: "The arrows are words on the open line. Which way do they point?", c: "The arrows are messages on the open connection. Which way do they point?" }
        : { e: "The shaded area is one long call. Who can speak on it?", c: "The shaded area is one open connection. Who can send on it?" },
    })[inp.way],
    got: ({ way }) => ({
      poll: { e: "Sam can't ring, so a goal has to wait until Ana asks again. Ring more often, and the wait gets shorter, but more calls bring nothing. The other three ways keep a line open instead.", c: "With <b>polling</b>, the server can only answer, so an event waits for the next request. A shorter interval cuts the delay, but more requests come back empty. The other three techniques hold a request or a connection open." },
      long: { e: "Ana still has to ring first, but Sam stays on the line until there's a goal. So the news comes at once. The price: each goal ends the call, and Ana has to ring again.", c: "With <b>long polling</b>, the client still asks first, but the server holds the request until there's an event. So the news arrives at once. The price: each answer ends a request, and the next event needs a new one." },
      sse: { e: "One call stays open, and Sam can speak at any moment. So every goal arrives at once, and nobody has to ring for it. But it goes one way only: when Ana wants to speak, that takes an extra call.", c: "With <b>server-sent events</b>, one response stays open and the server writes each event into it. So nobody has to ask. But it goes one way only: what the client sends needs its own request." },
      ws: { e: "One call stays open, and both can speak at any moment. So every goal arrives at once, and Ana needs no extra call. The price: the line is busy all the time, also when nobody speaks.", c: "With a <b>WebSocket</b>, one connection stays open and both sides can send at any moment. The price: the server has to keep it open all the time, also when nothing is sent." },
    })[way],
    quiz: ({ way }) => ({
      poll: { q: { e: "A thousand friends ring Sam every minute. For one hour, nobody scores. How many calls does Sam have to answer?", c: "1,000 clients poll every second. For one minute, there is no event. How many requests does the server have to answer?" },
        opts: [{ e: "None, as there's no news", c: "None, as nothing happens" }, { e: "1,000, one for each friend", c: "1,000, one for each client" }, "60,000"], a: 2,
        why: { e: "Each of the 1,000 friends rings 60 times. The work comes from the asking, not from the news: an hour without goals costs as much as an hour full of them.", c: "Each of the 1,000 clients sends 60 requests. The load comes from the number of clients and the interval, not from the events. Here every single answer is empty." } },
      long: { q: { e: "A thousand friends use this trick with Sam. For one hour, nobody scores. What does Sam have to do all the time?", c: "1,000 clients wait with long polling, and there's no event for a while. What does the server have to do all the time?" },
        opts: [{ e: "Hold 1,000 lines open", c: "Keep 1,000 requests open" }, { e: "Nothing, as there's no news", c: "Nothing, as nothing happens" }, { e: "Answer 1,000 calls every minute", c: "Answer 1,000 requests every second" }], a: 0,
        why: { e: "Far fewer calls are for nothing now. But every friend waits on an open line, and Sam has to hold them all. Waiting has a price too.", c: "There are far fewer empty answers. But every waiting client has an open connection, and each one takes memory on the server. So the server must be built for many open requests." } },
      sse: { q: { e: "For which of these would such a line be a bad choice?", c: "For which of these would such a stream be a bad choice?" },
        opts: [{ e: "Hearing at once when it starts to rain", c: "Live scores on a web page" }, { e: "Playing a quick word game together", c: "A fast game between two players" }, { e: "Listening to the whole match live", c: "A chatbot's answer, word by word" }], a: 1,
        why: { e: "A game needs both voices, again and again. Here, each word from Ana would be an extra call. For a game or a chat, take a line on which both can speak.", c: "The stream goes only from the server to the client, so each move would be a separate request. When both sides send often, a WebSocket fits better." } },
      ws: { q: { e: "Ana only wants to know tomorrow who has won. Which way fits best?", c: "A page shows a number that changes once a day. Which way fits best?" },
        opts: [{ e: "An open line for both: it's the quickest", c: "A WebSocket: it has the shortest delay" }, { e: "An open line to listen on: only Sam has news", c: "SSE: only the server has something to say" }, { e: "One call tomorrow", c: "A normal request when the page opens" }], a: 2,
        why: { e: "An open line is worth it when news comes often or can't wait. Here, one call at the right time does the job, and nobody has to hold a line until tomorrow.", c: "An open connection is worth it when events come often or can't wait. Here the server would hold it all day for one message. One request does the same job." } },
    })[way],
    start: { way: "sse", every: 5, events: [6, 8, 13], says: [9] },
    turn: { inp: { way: "poll", every: 5, events: [6, 8, 13], says: [9] }, e: "The same match, but now Ana hangs up each time and rings again every 5 minutes. When does the news arrive?", c: "The same events, but now the client polls every 5 s. When does each event arrive?" },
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
          add(null, s, way === "long" ? `Minute ${t}: Ana wants to say something and has to make a separate call for it. The waiting call is only for Sam's news.` : `Minute ${t}: Ana wants to say something else, so that's one more call. Sam only answers what Ana asks, and this time Ana doesn't ask about goals.`, `Second ${t}: the client has something to send. That's one more request${way === "long" ? ", because the held one only waits for an answer" : ". Its answer says nothing about events, because the client didn't ask for them"}.`);
        }
      };
      if (way === "poll") {
        for (let now = 0; now <= END; now += every) {
          extra(now); const L = []; while (k < events.length && events[k] <= now) { s.got.push([events[k], now]); L.push(events[k++]); }
          const late = L.length ? now - L[0] : 0;
          s.t = now; s.req++; s.calls.push({ a: now, b: now, kind: L.length ? "news" : "empty" });
          add(at("poll", "requests += 1", "new = [", "got += ["), s,
            !now ? `Ana rings at the start and asks: any goals? No. They hang up, and Ana will ring again in ${n(every, "minute")}.` : L.length ? `Minute ${now}: now Ana hears about ${goals(L)}. ${late ? `The news waited ${n(late, "minute")}, because only Ana can call.` : every > 1 ? "By luck, the goal came exactly now." : "With a call every minute, no goal waits."}` : `Minute ${now}: any goals? Nothing new. The call was for nothing, but Ana can't know that before asking.`,
            !now ? `The first request, answered at once: nothing new. The next one comes in ${every} s.` : L.length ? `Second ${now}: the answer holds ${evs(L)}. ${late ? `Delay: ${late} s. The server knew it all along, but it can only answer, never start.` : every > 1 ? "No delay, by luck." : "No delay, because the client asks every second."}` : `Second ${now}: an empty answer. It still cost a request, with all its headers and work.`,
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
            once("hold", { q: { e: "Ana calls. There's no goal yet. What does Sam do?", c: "A long poll arrives and there's no event yet. What does the server do?" }, opts: [{ e: "Says \"no\" and hangs up", c: "Sends an empty answer" }, { e: "Calls back later", c: "Sends a request to the client" }, { e: "Stays on the line and waits", c: "Holds the request open" }], a: 2, why: { e: "That's the whole trick: the answer comes later. So there's always a call open when a goal comes.", c: "The answer is delayed until there is something to say. To the client it's just a slow request." } }) || (hit && k === 2 ? once("again", { q: { e: "Sam has told the first goal and hung up. How does Ana hear the second one?", c: "The first event is answered. How does the client get the second one?" }, opts: [{ e: "Over the same call", c: "In the same response" }, { e: "With a new call", c: "With a new request" }, { e: "Sam calls Ana", c: "The server connects to it" }], a: 1, why: { e: "Each call carries one answer. With many goals, that means many calls.", c: "One request, one answer. With frequent events, long polling needs a request for each of them." } }) : null));
        }
      } else {
        const two = way === "ws", T = [...new Set(events.concat(says))].sort((a, b) => a - b);
        s.req = 1; const line = { a: 0, b: 0, kind: "open" }; s.calls.push(line);
        add(at(way, "requests, got"), s, two ? "Ana calls once, and nobody hangs up. Both can speak whenever they like." : "Ana calls once and never hangs up, but this line works like a radio: Sam speaks, Ana can only listen.", two ? "One HTTP request asks to switch to WebSocket. From then on, both sides can send at any time." : "One ordinary HTTP request. The server never finishes its answer: it keeps writing new events into it.");
        for (const t of T) {
          s.t = line.b = t;
          if (events.includes(t)) { s.got.push([t, t]); add(at(way, "if now in events", "got.append"), s, `Goal in minute ${t}, and Sam says it into the phone at once. Nobody has to ring for it.`, `The server pushes the event at second ${t} down the open connection. No request, no waiting for one.`, once("push", { q: { e: `Goal in minute ${t}! What does Ana have to do to hear about it?`, c: `An event at second ${t}. What does the client do to get it?` }, opts: [{ e: "Ring Sam", c: "Send a new request" }, { e: "Nothing", c: "Nothing" }, { e: "Hang up and ring again", c: "Close and reconnect" }], a: 1, why: { e: "The line is still open, so Sam can speak first. If Ana had hung up, Sam could only wait for the next call.", c: "The connection is open, so the server can start. With polling, only the client can." } })); }
          if (says.includes(t)) {
            if (!two) s.req++; s.calls.push({ a: t, b: t, kind: two ? "back" : "say" });
            add(at(way, "if now in says", two ? "sent.append" : "requests += 1"), s, two ? `Minute ${t}: Ana speaks into the same phone. The line carries words in both directions.` : `Minute ${t}: Ana wants to say something. This line only carries Sam's voice, so Ana makes an extra call.`, two ? `Second ${t}: the client sends over the same connection. That's why chats and games use WebSockets.` : `Second ${t}: the stream only goes from server to client, so the client sends an ordinary request beside it.`,
              once("back", { q: { e: `Minute ${t}: Ana wants to say something to Sam. How?`, c: `Second ${t}: the client wants to send something. How?` }, opts: [{ e: "Over the line that's open", c: "Over the open connection" }, { e: "With an extra call", c: "With an extra request" }], a: two ? 0 : 1, why: two ? { e: "An open line in both directions: nobody has to ask first, and nobody has to call again.", c: "A WebSocket is full-duplex: both sides send whenever they want." } : { e: "A radio can't hear you. If Ana seldom speaks, an extra call now and then is fine.", c: "SSE is one-way. For a news feed that's enough, for a fast chat or a game it isn't." } }));
          }
        }
        line.b = END;
      }
      s.t = END; s.end = true; const me = sum(way, inp), missed = events.length - s.got.length, calm = events.length ? "no goal had to wait" : "no goal came";
      const E = { poll: `${n(me[0], "call")}, ${me[1]} of them for nothing${me[2] ? `, and the longest wait ${missed ? "so far is" : "was"} ${n(me[2], "minute")}` : ""}. ${missed ? `${missed === 1 ? "The last goal" : `The last ${missed} goals`} came after the last call, so Ana still doesn't know.` : every === 1 ? "The news is quick, but Ana did little else than ring." : !events.length ? "No goal came, but Ana had to ask again and again to know that." : me[2] ? "Ring more often and Ana knows sooner, but makes even more calls." : "No goal had to wait, but only by luck: each one came exactly when Ana rang."}`, long: `${n(me[0], "call")}, and ${calm}. Every goal costs a new call, so this gets worse the more goals there are.`, sse: `${n(me[0], "call")}, and ${calm}. Perfect while Sam does the talking.`, ws: `${me[0]} call for everything, in both directions. But the line is busy the whole time, also when nobody speaks.` }[way];
      const C = { poll: `${n(me[0], "request")}, ${me[1]} empty${me[2] ? `, longest delay ${missed ? "so far " : ""}${me[2]} s` : ""}. ${missed ? `${n(missed, "event")} came after the last poll and ${missed === 1 ? "is" : "are"} still unknown.` : every === 1 ? "Quick, but most of the work brings nothing." : me[2] || !events.length ? "A shorter interval cuts the delay and adds requests." : "No delay, but only by luck."} Polling is fine for a page that changes once a minute.`, long: `${n(me[0], "request")} and no delay. It works everywhere, but each event costs a full request.`, sse: `${n(me[0], "request")} and no delay. A good fit for feeds, notifications and text that a language model streams.`, ws: `${me[0]} connection for both directions. The price: the server must keep it open, and know which server holds which user.` }[way];
      add(at(way, ...(way === "poll" || way === "long" ? ["requests += len(says)"] : []), "return requests"), s, `${E} The table compares all four ways.`, `${C} The table compares all four.`,
        way === "poll" && every > 1 ? { q: { e: "What if Ana rings every minute instead?", c: "What if the client polls every second instead?" }, opts: [{ e: "Better in every way", c: "Better in every way" }, { e: "Sooner news, but far more calls", c: "Less delay, far more requests" }, { e: "Fewer calls for nothing", c: "Fewer empty answers" }], a: 1, why: { e: "Quick news or few calls: when Ana only asks again and again, you can't have both. The other three ways get around that.", c: "Polling trades delay against requests. With millions of clients, every second is a flood of mostly empty requests." } } : null);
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
      S.push({ s: "line", a: [0, up], b: [END, up], k: "up" }, { s: "line", a: [0, low], b: [END, low], k: "low" }, { s: "pic", pic: C ? "server" : "person", x: -2.5, y: up, r: 32, v: C ? "server" : "Sam", k: "nu" }, { s: "pic", pic: C ? "phone" : "woman", x: -2.5, y: low, r: 32, v: C ? "client" : "Ana", k: "nl" });
      for (const t of events) { const g = s.got.find(x => x[0] === t), to = g ? g[1] : t <= s.t ? s.t : t; if (to > t) S.push({ s: "line", a: [t, up], b: [to, up], cls: "bad", k: "w" + t }); }
      let word = -9;   // the word stands over a goal only where the last one leaves room for it
      for (const t of events) S.push({ s: "dot", x: t, y: up, r: 7, v: t - word < 3 ? undefined : (word = t, C ? "event" : "goal"), cls: s.got.some(x => x[0] === t) ? "ok" : t <= s.t ? "bad" : "wait", k: "e" + t });
      for (const t of says) S.push({ s: "dot", x: t, y: low, r: 7, cls: t <= s.t ? "on" : "wait", k: "s" + t });
      s.got.forEach(g => { if (!says.includes(g[1])) S.push({ s: "dot", x: g[1], y: low, r: 4, cls: "ok", k: "a" + g[0] }); });
      S.push({ s: "text", x: END / 2, y: 1.3, v: C ? "press here: client sends" : "press here: Ana speaks", k: "t2", cls: "dim" }, { s: "text", x: END / 2, y: -.38, v: C ? "press here: event on the server" : "press here: goal", k: "t1", cls: "dim" });
      const unit = C ? " s" : " min";
      return [
        { t: "scene", x: [-4, 20.8], y: [-.55, 1.45], h: 224, mw: 620, down: true, axes: true, yt: [], xt: [0, 5, 10, 15, 20], tap: true, can: C ? "Press the server's or the client's line" : "Press Sam's line or Ana's line", cap: C ? "Requests between client and server, in seconds" : "Calls between Ana and Sam, in minutes", alt: C ? "Timeline of requests" : "Timeline of calls", shapes: S },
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
      { n: { e: "Place the goals so that \"Hold on\" needs more calls than ringing every 5 minutes", c: "Place the events so that long polling needs more requests than polling every 5 s" }, hint: { e: "With \"Hold on\", what ends a call? Ana's ringing every 5 minutes doesn't depend on that at all.", c: "What ends a request in long polling? And does the number of polls depend on it at all?" }, how: { e: "It spreads six goals over the match. With \"Hold on\", each goal ends a call and needs a new one. Ringing every 5 minutes stays at the same number of calls.", c: "It spreads six events over the time. In long polling, each event ends a request and needs a new one. Polling sends the same number either way." }, ok: x => x.end && x.inp.way === "long" && x.inp.every === 5 && sum("long", x.inp)[0] > sum("poll", x.inp)[0], by: { inp: { way: "long", every: 5, events: [3, 6, 8, 11, 13, 16], says: [9] } } },
      { n: { e: "Ana speaks at least twice, and the whole match costs only 1 call", c: "The client sends at least twice, with only 1 request in all" }, hint: { e: "On which kind of line can both of them speak?", c: "Which technique lets both sides send over the same connection?" }, how: { e: "It picks the line that carries words both ways. So when Ana wants to speak, no extra call is needed, and one call lasts for the whole match.", c: "It picks the WebSocket. Both sides send over the one open connection, so what the client sends needs no request of its own." }, ok: x => x.end && x.inp.says.length >= 2 && x.s.req === 1, by: { inp: { way: "ws", every: 5, events: [6, 8, 13], says: [9, 15] } } },
      { n: { e: "Ring often: 3 goals or more, 6 calls at most, and no goal waits at all", c: "Polling: 3 events or more, 6 requests at most, and no delay" }, hint: { e: "Goals can be placed anywhere. When does a goal have no time to wait?", c: "Events can be placed anywhere. When does an event have no time to wait?" }, how: { e: "It puts the goals in minutes 5, 10 and 15. Ana rings in exactly these minutes, so the news is fresh. In a real match, that would be pure luck.", c: "It puts the events at seconds 5, 10 and 15, exactly when a poll is sent. So there's no delay, but in real life that would be pure luck." }, ok: x => x.end && x.inp.way === "poll" && x.inp.events.length > 2 && x.s.req <= 6 && x.s.got.length === x.inp.events.length && x.s.got.every(g => g[0] === g[1]), by: { inp: { way: "poll", every: 5, events: [5, 10, 15], says: [9] } } },
    ],
    think: ["Ask <b>who knows first that something happened</b>. If it's the server, asking again and again is a guess.", "Then ask <b>who needs to speak</b>. Only the server: SSE. Both, and often: WebSocket. A page that changes once a minute: polling is fine.", "An open line isn't free. Somebody has to hold it, notice when it's dead, and catch up on what was missed."],
    life: ["Chat apps and online games keep a connection open, so a message can arrive without your phone asking for it.", "When a chatbot's answer appears word by word, the words are often sent as server-sent events.", "Looking out of the window every five minutes to see if the bus is coming: that's polling."],
    map: [["Ana at home", "The client"], ["Sam at the match, whose phone can only take calls", "The server: it can't open a connection to a browser, so the client has to start"], ["A goal", "An event, one entry of <code>events</code>"], ["A call", "A request"], ["A call for nothing", "An empty answer"], ["Sam stays silent until there's a goal", "Long polling: the server holds the request"], ["A line on which Ana only listens", "Server-sent events"], ["A line on which both speak", "A WebSocket"]],
    limit: "In this model a message takes no time at all. Real ones need some milliseconds, and real lines break: then the client must reconnect and ask for what it missed. Between two long polls there is a short gap too, so the server has to keep what happens in it. Here Sam is one person, while a big service has many servers, so it also needs a list that says which server holds which user's connection.",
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
    aim: { e: "See how copies of a board can take over when the main one is gone, and what waiting for them costs.", c: "See how followers take over when the leader crashes, and what waiting for them costs." },
    link: { e: "The main board is the leader, the other two are followers. Every change goes to the leader first. If Noa waits until a copy has it, that copy can take over.", c: "Writes go to the leader, reads can go to any follower. A follower that has the whole log can take over, one that lags gives old values." },
    story: { e: "Coach Noa often changes the training time and forgets it. The main board hangs in the hall, copies hang in the pool and the gym.", c: "Noa's writes go to the <b>leader</b>, and two <b>followers</b> copy its log. A read can go to any of the three." },
    task: { e: "Find out which time Noa reads, and what happens when the main room closes.", c: "Find out what each read returns, and what happens when the leader crashes." },
    press: { e: "Press a room to read its board. Press a missing change to have it copied.", c: "Press a database to read from it. Press a missing entry to copy it over." },
    watch: { e: "Each new change: how many boards have it at the moment when Noa leaves?", c: "Each new entry: how many logs have it at the moment when <code>write()</code> returns?" },
    got: ({ mode, own }) => mode === "sync" ? { e: "When Noa waits for both copies, every board is right by the time Noa leaves, and nothing is lost when the main room closes. The price: every new time takes longer, because Noa waits for the slowest copy.", c: "Synchronous: a write returns when every follower has it. So no later read is stale here, and a crash of the leader loses no confirmed write. The price: each write takes as long as the slowest follower." }
      : mode === "semi" ? own === "yes" ? { e: "Waiting for one copy is enough to lose nothing when the main room closes: that copy takes over. The other copy can still be late, but the note tells Noa to walk on to the main board.", c: "Semi-synchronous: one follower has every confirmed write, so it can take over without a loss. The other one can lag, but <code>my_last</code> sends such a read to the leader." }
        : { e: "Waiting for one copy is enough to lose nothing when the main room closes: that copy takes over. But the other copy can still be late, and whoever reads there gets an old time.", c: "Semi-synchronous: one follower has every confirmed write, so it can take over without a loss. The other one can still lag, and then a read there is stale." }
      : own === "yes" ? { e: "The note tells Noa when a board is too old, and then Noa walks on to the main board. But a note can't save a change: if the main room closes before it's copied, the change is lost.", c: "With <code>my_last</code>, a read that meets a late follower goes to the leader, so you read your own writes. But it can't save a write: what wasn't copied yet is lost when a follower takes over." }
      : { e: "Not waiting is quick, but then only one board has the new time. Until it's copied, the others show an old time that looks just as right. And if the main room closes first, the change is lost.", c: "Asynchronous: a write returns without waiting for a follower. Until it's copied, followers give old values and no error. If the leader crashes first, a follower takes over, and the confirmed write is lost." },
    quiz: { q: { e: "Another club has a main board and 4 copies. Whoever writes a change waits for 1 copy. How many rooms can close at once without any risk of losing a change?", c: "A leader has 4 followers. A write returns when 1 of them has it. How many of the 5 machines can crash at once without any risk of losing a confirmed write?" }, opts: ["1", "2", "4"], a: 0,
      why: { e: "Only two boards surely have the newest change: the main one and the copy that was waited for. If exactly those two rooms close, it's gone, because the other three copies can still be late.", c: "Only two machines surely have the newest write: the leader and the follower that confirmed it. If exactly those two crash, it's gone, because the other three can still lag." } },
    start: { mode: "sync", own: "no" },
    turn: { inp: { mode: "async", own: "no" }, e: "The same story, but now Noa is in a hurry and waits for no copy. Does Noa still read the right time?", c: "The same run, but now the writes wait for no follower. Are the reads still right?" },
    restart: true,
    inputs: [
      { k: "mode", n: { e: "After writing, Noa", c: "write() waits for" }, t: "pick", opts: [["async", { e: "Leaves at once", c: "None (async)" }], ["semi", { e: "Waits for 1 copy", c: "One (semi)" }], ["sync", { e: "Waits for both", c: "All (sync)" }]] },
      { k: "own", n: { e: "When reading, Noa", c: "Read your own writes" }, t: "pick", opts: [["no", { e: "Trusts the board", c: "Off" }], ["yes", { e: "Checks a note", c: "On" }]] },
    ],
    tries: [
      { n: { e: "Wait for one copy", c: "Semi-synchronous" }, inp: { mode: "semi", own: "no" } },
      { n: { e: "Don't wait, but check a note", c: "Async + read your writes" }, inp: { mode: "async", own: "yes" } },
    ],
    random: r => ({ mode: ["async", "semi", "sync"][Math.floor(r() * 3)], own: r() < .5 ? "no" : "yes" }),
    hint: { e: "Change what Noa does after writing and play it again. Does Noa still read an old time, and does a change still get lost?", c: "Change what write() waits for and run it again. Is there still a stale read, and is a write still lost?" },
    code: ({ mode, own }) => src(mode, own === "yes"),
    run(inp, add) {
      const s = { log: [["5:00"], ["5:00"], ["5:00"]], lead: 0, fol: [1, 2], down: null, broken: false, fresh: [], read: null, made: 1, mine: 0, waits: 0, stale: 0, lost: 0, lostNow: 0, max: 0, safe: 0, since: 0, out: [] };
      const wait = { async: ["Noa doesn't wait for the copies.", "Writes don't wait: <b>asynchronous</b>."], semi: ["Noa always waits for one copy.", "Each write waits for one follower: <b>semi-synchronous</b>."], sync: ["Noa always waits for both copies.", "Each write waits for all followers: <b>synchronous</b>."] }[inp.mode];
      add(at(inp, "self.log = log", "self.followers = followers"), s, `All three boards say the same: training is at 5:00. New times are written in the hall first. ${wait[0]}${inp.own === "yes" ? " Noa also keeps a note with the number of the last change." : ""}`, `One leader, two followers, one entry in every log. ${wait[1]}${inp.own === "yes" ? ` Each read gets ${code("my_last")}, the number of Noa's last write.` : ""}`);
      const own = inp.own === "yes", Q = k => { const [op, x] = OPEN[k].split(":"), L = s.log[s.lead];
        if (op === "read" && (k === 1 || k === 4)) {
          const i = +x, n = s.log[i].length, back = n < L.length, a = !back ? 1 : own ? 2 : 0;
          return { q: { e: `The main board says ${last(L)}. Noa looks at the board in ${the(i)}${k !== 4 ? " right away" : back ? ", where no copy was made yet" : ""}. What time does Noa end up with?`, c: `The leader has "${last(L)}". Noa's next read goes to ${DB[i]}. What happens?` }, opts: [{ e: "5:00, the old time", c: "It returns 5:00" }, { e: `${last(L)}, straight from that board`, c: `${DB[i]} returns ${last(L)}` }, { e: `${last(L)}, after one more walk`, c: `The leader answers with ${last(L)}` }], a,
            why: !back ? { e: "Noa waited until this copy was made. Now the waiting pays off.", c: "The write only returned when this follower had it, so it can't be behind." } : own ? { e: "Noa keeps a note with the number of the last change. A board with fewer changes must be old.", c: "The follower's log is shorter than my_last, so read() turns to the leader." } : { e: "A board only knows what somebody has pinned on it, and it looks just as right as the others.", c: "The follower hasn't got the entry yet. It can't know that it's behind, so it answers with the old value." } };
        }
        if (op === "back" && s.lostNow) return { q: { e: `The hall is open again, and change ${s.log[0].length} still hangs there. But the pool is the main board now. What happens next?`, c: `db1 is back with an entry that the new leader ${DB[s.lead]} doesn't have. What happens next?` }, opts: [{ e: `Change ${s.log[0].length} is copied to the other boards`, c: "The entry is merged into the other logs" }, { e: `Change ${s.log[0].length} is taken down`, c: "The entry is thrown away" }, { e: "The hall becomes the main board again", c: "db1 becomes the leader again" }], a: 1, why: { e: "Since then, new changes may hang at the pool. If two boards could both decide, nobody would know which one is right.", c: "The new leader may already have other writes at the same position. With one leader, its log is the only truth." } };
        return null; };
      OPEN.forEach((o, k) => {
        if (o !== "crash") return go(s, o, inp, add, Q(k));
        const L = s.fol.map(i => s.log[i].length), n = s.log[0].length;
        go(s, o, inp, add, L[0] === L[1] && L[0] === n ? { q: { e: "The hall is closed right after change 3, main board and all. How many of the 3 changes are lost?", c: "The leader dies right after write 3 returned. How many writes are lost?" }, opts: ["All 3", { e: "Only the last one", c: "Only the last one" }, "None"], a: 2, why: { e: "Noa never left before both copies were made. That's what the waiting was for.", c: "A write only counts as saved when every follower has it, so any follower can take over." } }
          : { q: { e: `The pool has ${num(L[0], "change")}, the gym has ${L[1]}. Which one should become the main board?`, c: `db2 has ${num(L[0], "entry").replace("entrys", "entries")}, db3 has ${L[1]}. Which one should failover() promote?` }, opts: [{ e: "The gym", c: "db3" }, { e: "The pool", c: "db2" }, { e: "Neither, wait for the hall", c: "Neither, wait for db1" }], a: 1, why: { e: "The new main board decides what counts. Whatever it lacks is gone for everybody, so take the one with the most.", c: `The new leader's log becomes the truth. Promoting db3 would throw away ${num(L[0] - L[1], "more write")}.` } });
      });
      clear(s);
      add(null, s, `${s.stale ? `Noa read an old time ${s.stale === 1 ? "once" : s.stale === 2 ? "twice" : s.stale + " times"}` : "Noa never read an old time"}, ${s.lost ? `${num(s.lost, "change")} got lost` : "nothing got lost"}, and Noa waited for ${s.waits ? num(s.waits, "copy").replace("copys", "copies") : "no copies"}. ${{ async: "That's quick, but a change that isn't copied yet hangs on one board only.", semi: "One copy is always up to date, so it can take over.", sync: "That takes time, but every board is always right." }[inp.mode]}`,
        `${s.stale ? num(s.stale, "stale read") : "No stale reads"}, ${s.lost ? num(s.lost, "lost write") : "no lost writes"}, and writes waited for ${s.waits ? num(s.waits, "copy").replace("copys", "copies") : "no copies"}. ${{ async: "That's fast, but an entry that isn't copied yet is in one log only.", semi: "One follower always has every entry, so it can take over.", sync: "That's slow, but any follower can take over." }[inp.mode]}`);
      return s.out;
    },
    acts: s => [
      { k: "write", n: { e: "New time", c: "Write" }, ic: "write" }, { k: "copy", n: { e: "Make copies", c: "Copy to all" }, ic: "copy" }, { k: "look", more: true, n: { e: "Read a copy", c: "Read a follower" }, ic: "eye" },
      s.down === null ? { k: "crash", n: { e: "Close main room", c: "Crash leader" }, ic: "close" } : { k: "back", n: { e: "Reopen it", c: "Bring it back" }, ic: "tool" },
    ],
    act(s, key, add, inp, o) { let E = o && o.skipped ? s.you ? "First the last move was finished. " : "The example was played to its end first. " : ""; s.you = true; go(s, key, inp, (l, st, e, c, q) => { add(l, st, E + e, E + c, q); E = ""; }); },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const N = s.log[s.lead].length, cut = Math.max(0, Math.max(N, ...s.log.map(l => l.length)) - SHOW);
      const nodes = [], edges = [], y = i => 28 + i * 58;
      s.log.forEach((log, i) => {
        const off = i === s.down || (s.broken && i === s.lead), main = i === s.lead && !off, here = s.read && s.read.from === i, end = log.length - 1;
        const put = (j, v, sub, cls, tap, lbl) => nodes.push({ k: `${i}-${j}`, x: 128 + (j - cut) * 66, y: y(i), box: true, v, sub, cls, tap, lbl });
        nodes.push({ k: "b" + i, x: 22, y: y(i), pic: C ? "database" : ["door", "water", "ball"][i], pw: 38, lab: "right", v: C ? DB[i] : P[i], sub: off ? (C ? "down" : "closed") : main ? (C ? "leader" : "main") : C ? "follower" : "copy", cls: off ? "bad" : here ? "on" : main ? "seen" : "", tap: "read:" + i, lbl: C ? `Read from ${DB[i]}` : `Read the board in ${the(i)}` }, { k: "a" + i, x: 96, y: y(i), hide: true }, { k: "e" + i, x: 358, y: y(i), hide: true });
        edges.push({ a: "a" + i, b: "e" + i, cls: off ? "dim" : "" });
        log.forEach((v, j) => { const lost = i === s.down && j > end - s.lostNow; if (j >= cut) put(j, v, lost ? "lost" : `${C ? "entry" : "change"} ${j + 1}`, lost ? "bad" : off ? "dim" : here && j === end ? (s.read.old ? "bad" : "ok") : s.fresh.includes(i) && j === end ? "on" : ""); });
        if (!off && i !== s.lead) for (let j = Math.max(cut, log.length); j < N; j++) put(j, "...", "missing", "wait", "copy:" + i, `${C ? "Entry" : "Change"} ${j + 1} isn't ${C ? "on " + DB[i] : "in " + the(i)} yet. Press to copy it`);
      });
      return [
        { t: "graph", h: 174, mw: 540, can: C ? "Press a database or a missing entry" : "Press a room or a missing change", alt: C ? "Three databases, each with its log" : "Three boards, each with its changes", nodes, edges },
        { t: "vars", more: true, items: [[C ? "stale reads" : "Old times read", s.stale], [C ? "writes lost" : "Changes lost", s.lost, s.lostNow ? "bad" : ""], [C ? "waited for" : "Waited for", num(s.waits, "copy").replace("copys", "copies")]] },
      ];
    },
    goals: [
      { n: { e: "Change how Noa works, so that the story ends with no old time read, nothing lost and at most 2 copies waited for", c: "Change the settings, so that the run ends with no stale read, no lost write and at most 2 copies waited for" }, hint: { e: "If Noa waits for one copy, which board can still be old? What could show Noa that it's old?", c: "If one follower is waited for, the other can still lag. How can a read notice that?" }, how: { e: "Noa waits for one copy per change, so one board can always take over. The note shows when the other board is too old, and Noa walks on to the main one.", c: "Semi-synchronous: one follower has every write, so nothing is lost. my_last shows when the other one lags, and the read goes to the leader." }, ok: x => x.end && !x.acts.length && !x.s.stale && !x.s.lost && x.s.waits <= 2, by: { inp: { mode: "semi", own: "yes" } } },
      { n: { e: "Lose 3 changes at once", c: "Lose 3 writes in one crash" }, hint: { e: "Which changes are gone when the main room closes? Collect three of that kind first.", c: "Which writes are gone when the leader crashes? Collect three of that kind first." }, how: { e: "Noa writes three new times, and nobody copies them. Then the main room closes, and the only board that had them is out of reach.", c: "It writes three times without copying. Then the leader crashes, and it was the only one with these entries." }, ok: x => x.s.max >= 3, by: { inp: { mode: "async", own: "no" }, acts: ["write", "write", "write", "crash"] } },
      { n: { e: "Noa never waits: write a new time, close the main room, and lose nothing", c: "Async: write, crash the leader, and lose nothing" }, hint: { e: "What must happen between writing and closing the room?", c: "What must happen between the write and the crash?" }, how: { e: "It writes a new time, and then has all copies made before the main room closes. So the copy that takes over has everything.", c: "It writes, then copies the log to all followers, and only then crashes the leader. So the follower that takes over has every entry." }, ok: x => x.inp.mode === "async" && x.s.safe > 0, by: { inp: { mode: "async", own: "no" }, acts: ["write", "copy", "crash"] } },
    ],
    think: ["Ask of every write: <b>who has it at the moment you say \"saved\"?</b> If it's only one machine, it can still get lost.", "Ask of every read: how old may the answer be? A like count can be a little late. What you just saved yourself can't.", "Copies help with many <b>readers</b>. They don't help with many writes, because every copy has to take every write.", "Before you replace a leader, make sure the old one has stopped. Two leaders are worse than a short break."],
    life: ["You change a profile picture, reload the page, and the old one is back for a moment: you have read from a copy that is behind.", "Databases such as PostgreSQL and MySQL can stream their changes to followers, without waiting or with waiting.", "Phones and computers keep copies of your contacts. After a change on one, the other shows the old number until they have synced."],
    map: [["The main board", "The leader"], ["The other boards", "Followers (replicas)"], ["Change 1, 2, 3", `The replication log, ${code("self.log")}`], ["A change that is still missing", "Replication lag"], ["Noa leaves, or waits for the copies", "Asynchronous, or synchronous"], ["Noa checks the note and walks on", "Reading your own writes"], ["A copy becomes the main board", `Failover: ${code("failover()")}`]],
    limit: "Here you decide when copies are made. Real followers get changes all the time and are often only a moment behind. Some confirm a change a moment before they show it, so a read can be old even when every write waits. If a follower breaks while every write waits for all of them, writes stop, and this model leaves that out. Many real systems also let a majority of machines decide that a leader is dead.",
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
  const and = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1], code = t => `<code>${t}</code>`, boxes = L => `${L.length > 1 ? "boxes" : "box"} ${and(L)}`, typed = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;"), py = L => code(`[${L.join(", ")}]`);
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
    aim: { e: "See how a notebook finds the right boxes without reading a single label again.", c: "See how an inverted index finds the right documents without reading a single text again." },
    link: { e: "The notebook is an inverted index: for each word, the numbers of its boxes. Labels and questions are tidied by the same rule, or words that belong together don't meet.", c: "For each term, the index keeps the ids of its documents, in order. A search intersects these lists. Documents and queries go through the same terms()." },
    story: { e: "Robin keeps lost things in boxes. Reading all the labels for every question takes too long, so Robin fills a notebook first.", c: "An <b>inverted index</b> maps each term to a <b>posting list</b>: the ids of its documents. A query intersects these lists." },
    task: { e: "Find out which words get the number of each box, and which boxes fit the question.", c: "Find out which terms get the id of each document, and which documents the query finds." },
    press: { e: "Press a word to ask for it, again to drop it. Press a box when its owner takes it, again to bring it back.", c: "Press a term to put it into the query or to drop it. Press a document to delete it or to restore it." },
    watch: { e: "How often each label is read, from the first step to the last. The box that is being read is marked.", c: "How often each document is read, from the first step to the last. The one that is being read is marked." },
    got: ({ tidy }) => tidy === "yes" ? { e: "Every label was read once, before anybody asked. The notebook turns the labels around: for each word, its boxes. So a question needs only the lines of its own words, and no label is read again.", c: "<code>build_index</code> reads each text once and turns the data around: for each term, the ids of its documents. A search then reads only the posting lists of its own terms, never the texts." }
      : { e: "The notebook only finds words that are written exactly the same way. A capital letter or an extra s is enough to miss a box that fits. So labels and questions have to be tidied by the same rule.", c: "Without normalising, <code>Red</code> and <code>red</code> are two different terms, so a document that fits can be missed. That's why <code>terms</code> should normalise the documents and the queries, both in the same way." },
    quiz: { q: { e: "Somebody wants every box with the word umbrella, but without the word black. Can Robin answer that from the notebook alone?", c: "A query wants <code>umbrella</code> but not <code>black</code>. Can the index alone answer it?" },
      opts: [{ e: "No, it only knows which words a box has", c: "No, it only knows which terms a text has" }, { e: "Yes, the line of umbrella alone is enough", c: "Yes, the list of umbrella alone is enough" }, { e: "Yes, with the lines of umbrella and black", c: "Yes, with the lists of umbrella and black" }], a: 2,
      why: { e: "Take the numbers on the line of umbrella, and leave out those that are on the line of black too. A number that isn't on a line also tells you something: that box doesn't have the word.", c: "Keep the ids in umbrella that aren't in black: one walk along both sorted lists. An id that is missing from a posting list tells you that the document doesn't have the term." } },
    start,
    turn: { inp: { ...start, tidy: "no" }, e: "The same question, but now Robin copies every word as it's written. Will the same boxes be found?", c: "The same query, but now the terms aren't normalised. Will the same documents be found?" },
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
      { n: { e: "A question with one word", c: "A query with one term" }, inp: { ...start, q: "umbrella" } },
      { n: { e: "Two words, never together", c: "No document has both" }, inp: { ...start, q: "red bag" } },
      { n: { e: "A word no box has", c: "An unknown term" }, inp: { ...start, q: "green umbrella" } },
    ],
    random(r) {
      const W = ["red", "Blue", "black", "umbrella", "Umbrellas", "bag", "scarf", "wet", "green"], w = () => W[Math.floor(r() * W.length)], up = ALL.filter(() => r() < .85), q = Array.from({ length: 1 + Math.floor(r() * 3) }, w).join(" "), L = [w(), w(), w()];
      while (L.join(" ").length > 24) L.pop();
      return { q, mine: L.join(" "), tidy: r() < .75 ? "yes" : "no", up: up.length ? up : [1] };
    },
    hint: { e: "Press a word in the notebook to ask for it, or to stop asking for it. Press a box when its owner takes it, and again to bring it back.", c: "Press a term to put it into the query or take it out. Press a document to delete it, and again to put it back." },
    code: ({ tidy }) => src(tidy === "yes"),
    run(inp, add) {
      const tidy = inp.tidy === "yes", D = docs(inp), ids = Object.keys(D).map(Number), index = {}, s = { index, now: null, fresh: [], ask: [], a: null, b: null, i: 0, j: 0, hits: [], an: "", bn: "", res: null, again: false, fin: false };
      const get = t => Object.prototype.hasOwnProperty.call(index, t) ? index[t] : [];
      add([6], s, !ids.length ? "Every box has been collected, so the notebook stays empty." : `The notebook is empty. Robin goes along the boxes once and writes down every word. ${tidy ? "Capitals become small letters, and an s at the end is dropped." : "Every word is copied exactly as it is written."}`, `${code("index")} starts empty. ${tidy ? `${code("terms")} makes lower-case words and drops a final s.` : `${code("terms")} takes the words exactly as they are written.`}`);
      let told = 0, fresh = 0;
      for (const n of ids) {
        const T = terms(D[n], tidy), old = T.filter(t => get(t).length), raw = terms(D[n], false), low = terms(D[n], true);
        for (const t of T) { if (!Object.prototype.hasOwnProperty.call(index, t)) index[t] = []; index[t].push(n); }
        s.now = n; s.fresh = T;
        const ask = n === 6 && raw.join() !== low.join() ? { q: { e: `Box 6 says "${typed(inp.mine)}". Which words get the number 6?`, c: `Document 6 is "${typed(inp.mine)}". Which terms get a 6?` }, opts: [raw.join(", "), low.join(", ")], a: tidy ? 1 : 0, why: tidy ? { e: "Robin tidies every word first. Otherwise somebody asking for an umbrella would never find a box that says umbrellas.", c: "The text goes through terms() first. Without that, a query for umbrella would miss a document that says umbrellas." } : { e: "Robin copies every word as it is, so one thing can end up under several different words.", c: "Without normalising, each spelling is a term of its own." } } : null;
        const twin = tidy && raw.find(w => /s$/i.test(w) && old.includes(terms(w, true)[0]));
        const why = twin ? [`"${twin}" goes on the same line as "${terms(twin, true)[0]}". Whoever asks for one of them now finds both.`, `${code("terms")} turns ${code(twin)} into ${code(terms(twin, true)[0])}, which has a list already. One term now finds both spellings.`] : !T.length ? ["Box 6 has no words on it, so nobody will ever find it through the notebook.", "No terms, so no posting list ever mentions it."] : old.length && !told++ ? [`${and(old.map(w => `"${w}"`))} ${old.length > 1 ? "have" : "has"} a line already, so the ${n} goes at ${old.length > 1 ? "the end of each" : "its end"}. That way the numbers on every line stay in order.`, `The ids arrive in order, so ${code("append")} keeps every posting list sorted. The search will need that.`] : old.length ? [old.length < T.length ? "Known words get one more number, new words get a line of their own." : `Nothing new here, only one more number for each word. The more boxes there are, the more often this happens.`, `${and(old.map(code))} ${old.length > 1 ? "have lists" : "has a list"} already${old.length < T.length ? `, ${and(T.filter(t => !old.includes(t)).map(code))} ${T.length - old.length > 1 ? "start new ones" : "starts a new one"}` : ""}.`] : fresh++ ? ["New words again. From now on, these words lead to this box, and nobody has to read it a second time.", "New terms again. The document is read once, now, and not once for every search."] : ["Every word here is new, so each one gets a line of its own.", "New terms: each one starts its own posting list."];
        add(T.length ? [7, 2, 3, 8, 9] : [7, 2, 3, 8], s, why[0], `Document ${n}. ${why[1]}`, ask);
      }
      const Q = terms(inp.q, tidy), byLen = Q.map(t => [t, get(t)]).sort((x, y) => x[1].length - y[1].length), gone = Q.filter(t => !get(t).length), same = t => terms(t, true)[0];
      const pairs = tidy ? [] : gone.map(t => [t, Object.keys(index).find(x => same(x) === same(t))]), near = pairs.length && pairs.every(x => x[1]) ? pairs[0] : null, lost = (pairs.find(x => !x[1]) || gone)[0];
      s.now = null; s.fresh = []; s.ask = Q;
      add([10, 25, 2, 3], s, `Somebody asks: "${typed(inp.q)}". Robin only looks up ${Q.length > 1 ? `the lines of ${and(Q)}` : `the line of ${Q[0]}`}. No label has to be read again.`, `${code("search")} fetches ${Q.length > 1 ? Q.length + " posting lists" : "one posting list"}. The query goes through the same ${code("terms")} as the documents, or the words might not match.`,
        ids.length < 2 ? null : { q: { e: `"${typed(inp.q)}", please. How many labels does Robin have to read now?`, c: `query = "${typed(inp.q)}". How many documents does search() read?` }, opts: [{ e: `All ${ids.length}`, c: `All ${ids.length}` }, { e: "Only the ones that fit", c: "Only the matching ones" }, { e: "None at all", c: "None" }], a: 2, why: { e: "All the reading was done before. Now the notebook has the answer, also when there are thousands of boxes.", c: "The work was done while indexing. A search only reads the posting lists of its own terms." } });
      const lone = L => `${code("reduce")} has nothing to combine, so the list ${py(L)} is the answer.`;
      let hits = byLen[0][1].slice(), looks = 0, asked = 0, name = byLen[0][0];
      for (const [t, list] of byLen.slice(1)) {
        const again = name !== byLen[0][0]; Object.assign(s, { a: hits, b: list, an: name, bn: t, i: 0, j: 0, hits: [], again, fin: t === byLen[byLen.length - 1][0] });
        add([26, 13], s, `${hits.length ? `One finger on ${again ? "the numbers that still fit" : `the line of ${name}`}, one on the line of ${t}. Only a number that ${again ? "both have" : "is on both lines"} fits.` : again ? "No number fits any more, so there is nothing to compare." : `There is no number for ${name}, so there is nothing to compare.`}`, hits.length ? again ? `${code("intersect")} runs again: ${code("a")} is the result so far, ${code("b")} is the list of ${code(t)}. ${code("i")} and ${code("j")} start at 0.` : `${code("intersect")} starts with the shortest list, because the result can't be longer than that. ${code("i")} and ${code("j")} start at 0.` : `${code("a")} is empty, so the loop won't run even once. That's one more reason to put the shortest list first.`);
        while (s.i < s.a.length && s.j < s.b.length) {
          const x = s.a[s.i], y = s.b[s.j], ask = x !== y && asked++ < 1 ? { q: { e: `${x} and ${y} are different. Which finger moves on?`, c: `a[i] is ${x}, b[j] is ${y}. What moves on?` }, opts: [{ e: "Both", c: "i and j" }, { e: `The one on ${Math.max(x, y)}`, c: x > y ? "Only i" : "Only j" }, { e: `The one on ${Math.min(x, y)}`, c: x < y ? "Only i" : "Only j" }], a: 2, why: { e: `The numbers are in order. The other finger is already past ${Math.min(x, y)}, so ${Math.min(x, y)} can't be on that line any more.`, c: `Both lists are sorted. The other one is already past ${Math.min(x, y)}, so it can't hold a match for it.` } } : null;
          looks++;
          if (x === y) { s.hits.push(x); s.i++; s.j++; add([14, 15, 16, 17], s, `${x} is ${again ? "in both, so box " + x + " has all three" : "on both lines, so box " + x + " has both"} words. Both fingers move on.`, `${code(`a[i] == b[j]`)}, both ${x}: a hit. Both pointers move on.`); }
          else if (x < y) { s.i++; add([14, 15, 18, 19], s, `${x} is smaller than ${y}, so ${x} can't come later on the other line. The finger on ${x} moves on.`, `${x} &lt; ${y}: ${x} isn't in ${code("b")}, so ${code("i")} moves on.`, ask); }
          else { s.j++; add([14, 15, 18, 20, 21], s, `${y} is smaller than ${x}, so ${y} can't come later on the other line. The finger on ${y} moves on.`, `${y} &lt; ${x}: ${y} isn't in ${code("a")}, so ${code("j")} moves on.`, ask); }
        }
        hits = s.hits.slice(); name = `${name} + ${t}`;
        if (hits.length && t !== byLen[byLen.length - 1][0]) add([14, 22], s, "A line has ended, so this walk is over. The numbers that still fit are compared with the line of the next word.", `Returns ${py(hits)}. ${code("reduce")} passes it on, together with the next list.`);
      }
      s.res = hits;
      const miss = near ? [`Nothing found. The notebook knows "${near[1]}", but not "${near[0]}", and to Robin those are different words.`, `No hits: ${code(near[1])} is a term, ${code(near[0])} isn't. Without normalising, a capital letter or a plural is enough to miss a document.`] : gone.length ? [`Nothing found: no box has the word "${lost}". The notebook shows that at one glance.`, `No hits: ${code(lost)} has no posting list, and ${Q.length > 1 ? "a match needs every term" : "it's the only term"}.`] : ["Every word is somewhere, but never all on the same box.", "Each term has documents, but no document has all of them."];
      add(Q.length > 1 ? [14, 22, 26] : [26], s, hits.length ? `${boxes(hits)[0].toUpperCase() + boxes(hits).slice(1)} ${hits.length > 1 ? "fit" : "fits"}. ${looks ? `${looks} ${looks === 1 ? "comparison" : "comparisons"}, and no label was read again.` : "One line in the notebook was enough."}` : miss[0],
        hits.length ? `${Q.length > 1 ? `Returns ${py(hits)} after ${looks} ${looks === 1 ? "comparison" : "comparisons"}.` : lone(hits)} The cost depends on the length of these lists, not on all the text. A real engine now ranks the hits.` : miss[1]);
      return hits;
    },
    draw(s, { inp, code }) {
      const D = { ...BOX, 6: inp.mine || "(empty)" }, words = Object.keys(s.index);
      const walk = s.a && !s.res, short = t => t.length > 11 ? t.slice(0, 10) + "\u2026" : t, hit = n => s.res ? s.res.includes(n) : s.fin && s.hits.includes(n);
      // two lines, one under the other: the word, then its numbers on a string, with a finger under the one it points at
      const nodes = [], edges = [];
      if (s.a) [[s.an, s.a, s.i, "i", "a"], [s.bn, s.b, s.j, "j", "b"]].forEach(([n, L, p, pc, v], r) => {
        const y = 21 + r * 60;
        nodes.push({ k: v, x: 44, y, box: true, bw: 86, v: code ? v : !r && s.again ? "still fit" : short(n), ...(code && { sub: short(n) }) }, { k: v + "z", x: 356, y, hide: true }); edges.push({ a: v, b: v + "z", cls: "dim" });
        if (!L.length) nodes.push({ k: v + "0", x: 156, y, box: true, bw: 96, v: code ? "[]" : "no numbers", cls: "wait" });
        L.forEach((x, q) => { const at = q === p && !s.res; nodes.push({ k: v + x, x: 116 + q * 43, y, r: 16, v: x, cls: s.hits.includes(x) ? "ok" : at ? "on" : q < p ? "dim" : "", ...(at && { sub: code ? pc : "finger" }) }); });
      });
      // box 6 has room to its left and right: its label is the learner's own
      return [
        { t: "graph", k: "docs", h: 158, mw: 460, cap: code ? "docs: text and id" : "The boxes", nodes: ALL.map(n => { const up = inp.up.includes(n); return { k: n, x: [44, 133, 213, 303, 50, 218][n - 1], y: n < 5 ? 22 : 104, pic: code ? "file" : "box", pw: 40, v: D[n], sub: up ? (code ? "id " : "box ") + n : code ? "deleted" : "collected", tap: "d" + n, lbl: `${code ? "Document" : "Box"} ${n}, ${D[n]}: ${up ? "take it away" : "bring it back"}`, cls: !up ? "dim" : n === s.now ? "on" : hit(n) ? "ok" : "" }; }), edges: [] },
        { t: "cells", k: "idx", more: !!walk, can: code ? "Press a term to search for it" : "Press a word to ask for it", cap: code ? "index: term and posting list" : "The notebook: a word, and its boxes", items: words.map(w => ({ k: w, v: w, sub: s.index[w].join(", "), tap: "w" + w, lbl: `${w}, in ${code ? (s.index[w].length > 1 ? "documents " : "document ") + and(s.index[w]) : boxes(s.index[w])}: ${s.ask.includes(w) ? "stop asking for it" : "ask for it"}`, cls: s.fresh.includes(w) ? "on" : s.ask.includes(w) ? "seen" : "" })), empty: code ? "{}" : "still empty" },
        s.a && { t: "graph", k: "walk", more: !walk, h: 118, mw: 460, cap: code ? "intersect(a, b)" : "Which numbers are on both lines?", nodes, edges },
      ];
    },
    tap(k, s, inp) {
      const x = k.slice(1);
      if (k[0] === "d") inp.up = inp.up.includes(+x) ? inp.up.filter(n => n !== +x) : ALL.filter(n => n === +x || inp.up.includes(n));
      else { const tidy = inp.tidy === "yes", W = inp.q.match(/[A-Za-z]+/g) || []; inp.q = (terms(inp.q, tidy).includes(x) ? W.filter(w => terms(w, tidy)[0] !== x) : W.concat(x)).join(" "); }
      return { inp };
    },
    goals: [
      { n: { e: "Change the label of box 6 so that \"black bag\" finds two boxes", c: "Change document 6 so that \"black bag\" has two hits" }, hint: { e: "Box 2 has both words already. What must the label of box 6 say?", c: "Document 2 has both terms already. What must document 6 say?" }, how: { e: "It writes \"Old black bags\" on box 6. Capitals and the s at the end are tidied away, so box 6 gets on both lines, next to box 2.", c: "Document 6 becomes \"Old black bags\". terms() turns bags into bag, so 6 gets into both lists, next to 2." }, ok: x => x.end && x.result.join() === "2,6" && terms(x.inp.q, true).sort().join() === "bag,black", by: { inp: { ...start, q: "black bag", mine: "Old black bags" } } },
      { n: { e: "Ask for a blue umbrella and get nothing, though box 4 is there", c: "Search for a blue umbrella and miss document 4" }, hint: { e: "How is the word written on box 4? And how is it written in the question?", c: "How is the term written in document 4? And how is it written in the query?" }, how: { e: "It copies the words without tidying. The label says \"Blue\" with a capital, the question says \"blue\", so for Robin these are different words.", c: "It doesn't normalise. Document 4 says Blue, the query says blue. These are two different terms, so the query finds no list." }, ok: x => x.end && !x.result.length && x.inp.up.includes(4) && terms(x.inp.q, true).sort().join() === "blue,umbrella", by: { inp: { ...start, q: "blue umbrella", tidy: "no" } } },
      { n: { e: "Ask for three words and find exactly one box", c: "Get exactly one hit with three terms" }, hint: { e: "Find a box whose label has three different words, and ask for all of them.", c: "Find a document with three different terms, and use them all in the query." }, how: { e: "It asks for the three words of box 6. Every other box lacks one of them, so only one number is on all three lines.", c: "It uses the three terms of document 6. Every other document lacks at least one of them, so only 6 is in all three lists." }, ok: x => x.end && x.result.length === 1 && terms(x.inp.q, x.inp.tidy === "yes").length === 3, by: { inp: { ...start, q: "wet red umbrella" } } },
    ],
    think: ["When many questions are asked about the same texts, do the reading <b>once, before</b>, and write down what is where, sorted by what people will ask for.", "Sorted lists can be compared with one walk along both. No jumping back.", "The notebook is a <b>copy</b>. The boxes are the truth, so every new or changed box must reach the notebook too.", "Finding is half of it. Next comes the order: rare words count more than common ones, and so do words that appear often in a document."],
    life: ["The index at the back of a textbook: a word, and its pages.", "The search box of an online shop or a mail program.", "Elasticsearch, OpenSearch and Lucene are built around posting lists like these."],
    map: [["A box with its label", "A document in <code>docs</code>"], ["The notebook", "<code>index</code>, the inverted index"], ["The numbers of one word", "A posting list"], ["Small letters, no s at the end", "<code>terms</code>: normalising"], ["Two fingers on two lines", "<code>i</code> and <code>j</code> in <code>intersect</code>"]],
    limit: "Dropping a final s is a very rough rule. It turns \"dress\" into \"dres\", which does no harm, because question and label get the same treatment. But \"dresses\" becomes \"dresse\", so somebody who asks for a dress misses it. Real engines have better rules, also store how often and where a word appears, and rank what they find with a formula such as BM25. After a change they don't write everything again: new texts are added, deleted ones only marked.",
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
        : `Parcel ${id} is for ${u}, and all of ${u}'s parcels go to shelf ${to}. ${run > 2 ? `That's ${run} in a row for one helper.` : "The number on it plays no part."}`;
    const C = rule === "range" ? `${code(`shard_of(${id}, ${n})`)} is ${i}. ${run === 1 ? "The last range is open at the top." : run === 2 ? "Again, because ids only grow." : run === 3 ? `Shard ${i} is a <b>hot shard</b>: with growing ids, the newest range takes every insert.` : `That's ${run} writes in a row on the same shard.`}`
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
      range: rule === "range" ? [`The van driver asks about parcels 5 to 8. Numbers that follow each other lie together, so only ${names} is searched.`, `${code(`for_range(5, 8, ${n})`)} needs shard ${w.join(", ")} only. Range sharding keeps neighbouring ids together.`]
        : [`The van driver asks about parcels 5 to 8. ${rule === "hash" ? "Dealing the numbers out has torn them apart" : "They are for different people"}, so ${A} must be searched.${wasted}`, `${code(`for_range(5, 8, ${n})`)} asks ${B} and merges the answers, a <b>fan-out</b>. ${rule === "hash" ? "Hashing scatters neighbouring ids." : "The range says nothing about users."}${wastedC}`],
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
      n === 4 ? rule === "range" ? `A fourth shelf opens and takes the numbers from 13 on, so ${many}. But from now on, every new parcel goes there.` : rule === "hash" ? `A fourth shelf opens, so you now divide by 4 instead of 3. Most numbers leave something else now, and ${many} to another shelf.` : `A fourth shelf opens, so every name gets its shelf worked out again. ${many[0].toUpperCase() + many.slice(1)} to another one.`
        : `Shelf D closes, and the rule is used again with three shelves. ${many[0].toUpperCase() + many.slice(1)}${m ? " to another shelf" : ": D was still empty"}.`,
      n === 4 ? rule === "range" ? `Shard 3 takes the ids from 13 on, so ${manyC}. The hot spot isn't gone, it's just on shard 3 now.` : `${code("% 3")} has become ${code("% 4")}, so ${manyC}. That's the price of ${code("hash % n")}: consistent hashing or many small logical shards move far less.`
        : `Back to three shards: ${manyC}. ${rule === "range" ? m ? "Only the last range has to find a new home." : "Shard 3 was still empty." : `A new ${code("n")} changes most of the shard numbers.`}`, ask);
  }
  const go = (s, [op, x], inp, add, ask) => op === "new" ? put(s, USERS[s.next - 1] || "Ana", inp, add, ask) : op === "forana" ? put(s, "Ana", inp, add, ask) : op === "grow" ? resize(s, inp, add, ask) : look(s, op, x, inp, add, ask);
  const RIGHT = { range: 0, hash: 1, user: 2 };
  const count = (n, a) => ({ opts: every(n).map(i => ({ e: i ? num(i + 1, "shelf").replace("shelfs", "shelves") : "1 shelf", c: num(i + 1, "shard") })), a: a - 1 });

  PLAY({
    id: "hld.sharding",
    name: { e: "Which parcel goes on which shelf?", c: "Shard keys: range or hash, id or user" },
    aim: { e: "See how one rule spreads parcels over the shelves, and which questions it makes easy or hard.", c: "See how the shard key spreads the data, and which queries it makes cheap or expensive." },
    link: { e: "A shelf is a shard: a machine with a part of the data. What the rule looks at is the shard key. A question that contains it goes to one shelf, others can go to all.", c: "shard_of turns the shard key into a shard. A query that contains the key asks one shard. A query without it has to ask them all." },
    story: { e: "A parcel shop is too busy for one helper. Now there are three shelves, each with a helper. One rule says where a parcel goes.", c: "Orders are split over three <b>shards</b>. <code>shard_of</code> decides where an order is stored, and so which shards a query must ask." },
    task: { e: "Find out which helpers have work with each new parcel and each question.", c: "Find out which shards have work with each write and each query." },
    press: { e: "Press a parcel to look for it. The helpers who have to search are marked.", c: "Press an order to look it up by its id. The shards that have to search are marked." },
    watch: { e: "The marked helpers: they have work. When is it only one of them, and when is it everybody?", c: "The marked shards: they have work. When is it only one of them, and when is it all?" },
    got: ({ rule }) => ({
      range: { e: "With blocks of numbers, neighbours lie together and are quick to find. But whatever is new has the highest number, so one helper gets all the new work. The parcels are split, but not the new work.", c: "Range sharding keeps neighbouring ids together, so a range query asks few shards. But when ids only grow, the last shard takes every insert: a <b>hot shard</b>. The data is split, the inserts are not." },
      hash: { e: "Dealing out the numbers shares new work fairly. The price: what belongs together lies apart, so a question about a person or a row of numbers keeps everybody busy. And with one more shelf, most parcels move.", c: "Hashing the id spreads the writes evenly. The price: a query for one user or for a range of ids asks every shard, and with <code>hash % n</code>, most orders move when you add one shard." },
      user: { e: "The name picks the shelf. So a question with a name needs one helper, and a question without one needs them all. And a person who gets very many parcels keeps one helper busy.", c: "A query that contains the shard key goes to one shard, and most others have to ask them all. So shard by what your most common query contains. The risk is a <b>hot key</b>: one very big user on one shard." },
    })[rule],
    quiz: { q: { e: "For most questions, a shop has to search all its 4 shelves. It grows to 8 shelves with 8 helpers. How many of these questions does each helper get now?", c: "Most of your queries don't contain the shard key. You go from 4 shards to 8. How many of these queries does each shard get now?" },
      opts: [{ e: "Half as many as before", c: "Half as many as before" }, { e: "As many as before", c: "As many as before" }, { e: "Twice as many as before", c: "Twice as many as before" }], a: 1,
      why: { e: "Such a question goes to everybody, the new helpers too. Each of them has fewer parcels to look through, but nobody gets fewer questions. Only questions that one shelf can answer are shared out among the helpers.", c: "Each of these queries fans out to all the shards, old and new. A shard holds less data now, but it still gets every one of them. Only queries that one shard can answer are shared out among the shards." } },
    start: { rule: "user" },
    turn: { inp: { rule: "range" }, e: "The same parcels, but now each shelf takes a block of numbers. Who gets the new work?", c: "The same orders, but now each shard owns a range of ids. Which shard gets the writes?" },
    restart: true,
    inputs: [{ k: "rule", n: { e: "What decides the shelf?", c: "Shard by" }, t: "pick", opts: [["range", { e: "Blocks of numbers", c: "Range of id" }], ["hash", { e: "Number, dealt out", c: "Hash of id" }], ["user", { e: "The person's name", c: "Hash of user" }]] }],
    tries: [{ n: { e: "Deal the numbers out", c: "Hash of the id" }, inp: { rule: "hash" } }],
    random: r => ({ rule: ["range", "hash", "user"][Math.floor(r() * 3)] }),
    hint: { e: "Press any parcel to see which shelves must be searched for it. Then change the rule and ask the same thing again.", c: "Press any order to look it up by id. Then change the shard key and run the same queries again." },
    code: ({ rule }) => src(rule),
    run(inp, add) {
      const { rule } = inp, s = { S: [[], [], []], next: 9, fresh: null, q: null, moved: [], lastMove: null, went: [], out: [] };
      for (let id = 1; id <= 8; id++) s.S[place(rule, id, USERS[id - 1], 3)].push({ id, u: USERS[id - 1] });
      add(null, s, { range: "Eight parcels are already here. The rule: A takes numbers 1 to 4, B takes 5 to 8, and C takes everything from 9 on.", hash: "Eight parcels are already here. The rule: divide the number by 3 and look at what's left over. 0 means shelf A, 1 means B, 2 means C.", user: "Eight parcels are already here. The rule: the name is turned into a number, and that picks the shelf. The same name gives the same shelf." }[rule],
        { range: `Three shards, eight orders. Each shard owns a range of four ids, and the last one is open at the top: ${code("min(..., n - 1)")}.`, hash: `Three shards, eight orders. ${code("hash(order_id) % n")} picks the shard. In Python, the hash of a small whole number is the number itself.`, user: `Three shards, eight orders. ${code("crc32")} turns the user into a number that never changes, and ${code("% n")} picks the shard.` }[rule]);
      const Q = [
        { q: { e: "Parcels 9, 10, 11 and 12 come next. Who gets the work?", c: "Orders 9 to 12 are inserted next. Which shards get the writes?" }, opts: [{ e: "Shelf C gets all of them", c: "Shard 2 gets all of them" }, { e: "The shelves take turns", c: "The shards take turns" }, { e: "It depends on who they are for", c: "It depends on the users" }], a: RIGHT[rule],
          why: { range: { e: "C owns everything from 9 on. Splitting the shelves didn't split the new work, because new numbers are always the highest.", c: "Ids only go up, so new ones always fall into the last range. The data is split, but the writes are not." }, hash: { e: "Each next number leaves 1 more when you divide, and after 2 it starts again at 0. So the shelves take turns.", c: "hash % n sends ids that follow each other to different shards, so writes spread evenly." }, user: { e: "The number doesn't count here. If one person gets very many parcels, their shelf gets very full.", c: "The key is the user, not the id. The writes are even only when no user is much bigger than the others." } }[rule] },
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
      add(null, s, { range: "Easy to find by number, and nothing had to move. But all new work lands on one shelf.", hash: "The work was shared fairly. But Ana's question and the van's question kept everybody busy, and the new shelf was a lot of carrying.", user: "Ana is served from one shelf. But a number alone means searching everywhere. So the rule should fit the question that comes most often." }[rule],
        { range: "Cheap range queries and cheap growth, but a hot shard.", hash: "Even writes and fast lookups by id. But users and ranges fan out, and resharding was expensive.", user: "\"Show my orders\" asks one shard. A lookup by id asks them all. So the shard key should be in your most common query." }[rule]);
      return s.out;
    },
    acts: (s, { inp }) => [
      { k: "new", more: inp.rule === "user", n: { e: "New parcel", c: "New order" }, ic: "plus", off: s.next > MAX }, { k: "forana", more: inp.rule !== "user", n: { e: "One for Ana", c: "Order by Ana" }, ic: "plus", off: s.next > MAX },
      { k: "range", n: { e: "Find 5 to 8", c: "Ids 5 to 8" }, ic: "search" }, { k: "ana", n: { e: "Find Ana's", c: "Ana's orders" }, ic: "search" },
      { k: "grow", more: true, n: { e: "3 or 4 shelves", c: "3 or 4 shards" }, ic: "blocks" },
    ],
    act(s, key, add, inp, o) { const [op, x] = key.split(":"), E = o && o.skipped ? "The example was played to its end first. " : ""; go(s, [op, x && +x], inp, (l, st, e, c, q) => add(l, st, E + e, E + c, q)); },
    tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const n = s.S.length, w = s.q ? s.q.w : [], y = i => 20 + i * 72, N = [], E = [];
      s.S.forEach((sh, i) => {
        const on = s.q ? w.includes(i) : sh.some(o => o.id === s.fresh), block = i === n - 1 ? `from ${i * 4 + 1}` : `${i * 4 + 1} to ${i * 4 + 4}`;
        N.push({ k: "s" + i, x: 32, y: y(i), pic: C ? "database" : ["woman", "man", "person", "worker"][i], pw: 35, v: C ? "shard " + i : "Shelf " + L[i], sub: inp.rule === "range" ? block : inp.rule === "hash" ? (C ? `% ${n} = ${i}` : `leaves ${i}`) : num(sh.length, C ? "order" : "parcel"), cls: on ? "on" : "" }, { k: "e" + i, x: 356, y: y(i), hide: true });
        E.push({ a: "s" + i, b: "e" + i, cls: on ? "on" : "dim" });
        [...sh].sort((a, b) => a.id - b.id).forEach((o, j) => N.push({ k: "o" + o.id, x: 88 + j * 31.5, y: y(i), ...(C ? { r: 15 } : { pic: "parcel", pw: 29 }), v: String(o.id), sub: o.u, cls: s.q ? s.q.found.includes(o.id) ? "ok" : on ? "" : "dim" : o.id === s.fresh ? "on" : s.moved.includes(o.id) ? "wait" : "", tap: "one:" + o.id, lbl: C ? `Look up order ${o.id}, by ${o.u}` : `Look for parcel ${o.id}, for ${o.u}` }));
      });
      return [
        { t: "graph", h: n * 72, mw: 540, can: C ? "Press an order to look it up by id" : "Press a parcel to look for it", alt: C ? "The shards and the orders stored on each" : "The shelves and the parcels on each", nodes: N, edges: E },
        { t: "vars", more: true, items: [[C ? "writes to" : "New ones to", s.went.slice(-4).map(i => C ? i : L[i]).join(" ") || "none yet"], [C ? "asked" : "Searched", s.q ? `${w.length} of ${n}` : "none"], [C ? "moved" : "Carried", s.lastMove ? `${s.lastMove[0]} of ${s.lastMove[1]}` : "0"]] },
      ];
    },
    goals: [
      { n: { e: "Exactly 4 parcels on each of 4 shelves, and then find 5 to 8 by searching one shelf", c: "Exactly 4 orders on each of 4 shards, then answer ids 5 to 8 from one shard" }, hint: { e: "Under which rule do 5, 6, 7 and 8 lie together? And who gets the next four numbers?", c: "Which shard key keeps ids 5 to 8 together? And which shard gets the next four ids?" }, how: { e: "It uses blocks of numbers. Shelf D takes everything from 13 on, so four new parcels fill it. And 5 to 8 lie together on shelf B.", c: "It uses ranges. Shard 3 takes all ids from 13 on, so four new orders fill it. And ids 5 to 8 all live on shard 1." }, ok: x => x.s.S.length === 4 && x.s.S.every(b => b.length === 4) && !!x.s.q && x.s.q.op === "range" && x.s.q.w.length === 1, by: { inp: { rule: "range" }, acts: ["new", "new", "new", "new", "range"] } },
      { n: { e: "Bring Ana all her parcels, at least 4, from a single shelf", c: "Answer Ana's orders, at least 4, from a single shard" }, hint: { e: "Under which rule do all of Ana's parcels lie together? And how many does Ana have now?", c: "Which shard key keeps all of Ana's orders together? And how many does she have now?" }, how: { e: "It sorts by person and adds one parcel for Ana. All of Ana's parcels lie on the shelf that the name picks, so one search is enough.", c: "It shards by user and inserts one order by Ana. The query contains the shard key, so it goes to a single shard." }, ok: x => !!x.s.q && x.s.q.op === "ana" && x.s.q.w.length === 1 && x.s.q.found.length >= 4, by: { inp: { rule: "user" }, acts: ["forana", "ana"] } },
      { n: { e: "Sorted by person: get more than half of all parcels onto one shelf", c: "Shard by user: get more than half of all orders onto one shard" }, hint: { e: "The name picks the shelf. What happens if many parcels are for the same person?", c: "The user picks the shard. What happens if many orders come from the same user?" }, how: { e: "It adds three more parcels for Ana. They all go to the same shelf, because the name is the same. So one helper has most of the work.", c: "It inserts three more orders by Ana. The same user gives the same shard, so most of the data ends up there: a hot key." }, ok: x => x.inp.rule === "user" && x.s.S.some(b => b.length * 2 > total(x.s)), by: { inp: { rule: "user" }, acts: ["forana", "forana", "forana"] } },
    ],
    think: ["Write down <b>the most common question first</b>, then split by what that question always contains. For \"show my orders\" that's the user.", "Ask where the <b>newest</b> things go. If it's always the same place, you've split the storage, but not the work.", "Ask what happens when one more is added. If the rule divides by the number of places, most things move.", "Split only when you must. A bigger machine, copies for reading, or a cache are simpler."],
    life: ["Long encyclopedias are split into volumes by first letters: you take one volume off the shelf, not all of them.", "In many countries, your address decides where you vote, so each station needs only its own list of voters.", "Databases such as MongoDB and Cassandra can spread data over many machines. The people who design the tables choose the key."],
    map: [["A shelf with its helper", "A shard: a database with part of the data"], ["The rule", `The shard key and ${code("shard_of")}`], ["Blocks of numbers", "Range partitioning"], ["Dealt out, or by name", "Hash partitioning"], ["One helper has all the work", "A hot shard"], ["All shelves must be searched", "A fan-out query across shards"], ["Carrying parcels to another shelf", `${code("reshard")}: moving data`]],
    limit: "This is a small model: 16 parcels instead of millions of rows. Real hash functions mix the bits, so shards don't take turns this neatly, but with many keys the load is about as even. Real systems move data in the background, and often use many small logical shards so that little has to move.",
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
    const Q = asks === "too" ? { q: { e: `${who} visits the stall too. What will the desk have counted then?`, c: `${who} clicks the link too. What will clicks say then?` }, opts: ["1", "2", "3"], a: s.real - 1 - (kind === 301 ? 1 : 0), why: kind === 301 ? { e: "Three visits, but Ana didn't ask the second time. The desk can only count who comes to the desk.", c: "Three clicks, but Ana's second one stayed in the browser. With 301, the server misses clicks." } : { e: "Everybody has to ask each time, so the desk sees every visit.", c: "302 is temporary, so browsers normally don't keep it. Every click reaches the server and is counted." } } : asks ? { q: { e: `${who} looks at the same poster ${asks}. Who looks up the way now?`, c: `${who} clicks the same link ${asks}. Which parts are used?` }, opts: [{ e: "The helper walks to the big book", c: "Server, cache and database" }, { e: "The helper reads the note on the desk", c: "Server and cache" }, { e: `Nobody: ${who} still knows the way`, c: `None: ${who}'s browser knows it` }], a: me.includes(c) ? 2 : s.cache.includes(c) ? 1 : 0,
      why: me.includes(c) ? { e: `"This will never change", said the helper. So ${who} doesn't ask any more, and the desk can't count the visit.`, c: `301 means "moved permanently", so the browser may keep the answer. The server never hears about this click and can't count it.` } : s.cache.includes(c) ? { e: kind === 302 ? "The way was written on a note the first time. Each visitor still has to ask, so each one is counted." : `${who} never asked before, so they come to the desk. The note from the first visitor is still there.`, c: kind === 302 ? "The first click filled the cache. 302 is temporary, so the browser asks again each time, and each click is counted." : `${who}'s browser hasn't seen this code. But the first click has filled the cache.` } : { e: "There is no note for this code yet.", c: "The code isn't in the cache." } } : null;
    if (me.includes(c)) { s.path = ["me"]; s.log.push("browser"); return add([22, 23], s, `${who} remembers the way and walks straight there. The desk doesn't notice, so the count stays at ${L.n}.`, `The code is in ${who}'s ${code("browser")}, which opens the long URL itself. ${L.real} clicks so far, but ${code("clicks")} says ${L.n}.`, Q); }
    L.n++;
    const hit = s.cache.includes(c), end = kind === 301 ? [24, 16, 17, ...(hit ? [] : [18]), 19, 25, 26, 27] : [24, 16, 17, ...(hit ? [] : [18]), 19, 25, 27];
    if (!hit) { s.cache.push(c); s.asks++; } if (kind === 301) me.push(c);
    s.path = hit ? ["app", "cache"] : ["app", "cache", "db"]; s.log.push(hit ? "cache" : "db");
    add([22, ...end], s, `${who} shows the code ${c}. ${hit ? "The note is on the desk, so the answer comes at once." : "There's no note, so the helper walks to the big book, and writes one for later."} ${kind === 301 ? `"That's the way, and it will never change."` : `"That's the way today. Ask again next time."`}`,
      `${who} sends ${code("GET /" + c)}: ${hit ? "a cache hit, the database isn't asked." : "not in the cache, so the database is asked, and the cache keeps a copy."} The answer is ${code(kind)} with the long URL. ${kind === 301 ? `${who}'s browser keeps it.` : "The browser keeps nothing."}`, Q);
  }
  function make(s, add, full) {
    const id = s.next, c = enc(id), k = s.links.length; s.next++; s.path = []; s.who = "";
    if (full) {
      let n = id, out = "", first = true; s.conv = [];
      while (n || !out) {
        const q = Math.floor(n / 62), r = n % 62, was = n; out = ABC[r] + out; s.conv.push([was, q, r, ABC[r]]); s.out = out; n = q;
        add([...(first ? [11, 4] : []), 5, 6, 7], s, `Put ${big(was)} into bags of 62: ${q ? big(q) : "no"} full ${q === 1 ? "bag" : "bags"}, and ${r} left over. Sign number ${r} is "${ABC[r]}"${first ? `, and that's the ${q ? "last sign of the" : "whole"} code.` : `. It goes in front.${q ? "" : " No full bag is left, so the code is ready."}`}`,
          `${code(`divmod(${was}, 62) = (${q}, ${r})`)}, and ${code(`ALPHABET[${r}]`)} is "${ABC[r]}". ${first ? `The rest gives ${q ? "the last sign" : "the whole code"}.` : q ? "It goes in front of the others." : `${code("n")} is 0 now, so the loop ends.`}`,
          first ? null : !s.asked.sign && r > 9 ? once(s, "sign", { q: { e: `${r} left over. Sign number ${r > 35 ? `35 is "z", then come the capital` : `9 is "9", then come the small`} letters. Which sign is number ${r}?`, c: `The rest is ${r}. What is ALPHABET[${r}]?` }, opts: [ABC[r - 1], ABC[r], String(r)], a: 1, why: { e: `Number ${r > 35 ? `36 is "A", 37 is "B"` : `10 is "a", 11 is "b"`}, and so on. One sign has to be enough, so "${r}" itself won't do.`, c: `Index 10 is "a", 36 is "A". One place of the code holds one of 62 signs.` } }) : null);
        first = false;
      }
    }
    s.links.push({ c, id, u: k % 3, n: 0, real: 0 }); s.pick = k; s.out = c; s.path = ["db"];
    const next = enc(id + 1);
    add(full ? [8, 12, 13] : [11, 4, 5, 6, 7, 8, 12, 13], s, full ? `The code ${c} goes into the big book, next to the long way. No two codes can be the same, because no two numbers are the same.` : `The next number is ${big(id)}, so the code is ${c}. Again, nobody had to check if it was taken.`, full ? `${code(`db["${c}"]`)} holds the long URL. Every ${code("id")} is used once, so two links never get the same code, and nothing has to be checked.` : `${code(`base62(${id})`)} is ${code(c)}. The id is new, so the code is new. Nothing to check.`,
      full ? null : once(s, "next", { q: { e: `The last code was ${enc(id - 1)}. Which code comes next?`, c: `The last code was ${enc(id - 1)}. What does shorten return now?` }, opts: [{ e: "Nobody can know, it's random", c: "Nobody can know, it's random" }, { e: c, c }, { e: "The same one again", c: "The same one again" }], a: 1, why: { e: "The numbers go up by one, so the codes are neighbours too. That's handy, but anyone can guess the next one.", c: "The ids are consecutive, so anyone can walk through all links. If that matters, use random codes, and check that they are free." } }));
  }

  PLAY({
    id: "hld.url",
    name: { e: "A short code for a long way", c: "A URL shortener, from id to redirect" },
    aim: { e: "See how a number becomes a short code, and who has to look up the way at each visit.", c: "See how an id becomes a short code, and which parts of the system answer each click." },
    link: { e: "The code is a short link, the big book is the database, the note on the desk is the cache. The code only holds a number: the way is in the book.", c: "The code is the id in base 62. The database maps it to the long URL, the cache keeps a copy, and the redirect sends the browser on." },
    story: { e: "In a huge market, each stall has a short code on its poster. Show the code at the info desk, and a helper tells you the way.", c: "A long URL gets a number, and <b>base 62</b> writes it as a short code. Whoever clicks the code is sent on to the long URL." },
    task: ({ kind }) => kind === 302 ? { e: "Find out who looks up the way at each visit.", c: "Find out which parts answer each click." }
      : { e: "Find out which visits the desk doesn't count any more.", c: "Find out which clicks the server doesn't count any more." },
    press: { e: "Press Ana or Ben to send them to the stall. With two stalls or more, press the stall to choose another one.", c: "Press Ana or Ben to click the link. With two links or more, press the website to choose another one." },
    watch: { e: "Ana comes twice. Which arrows light up the first time, and which ones the second time?", c: "Ana clicks twice. Which arrows light up the first time, and which ones the second time?" },
    got: ({ kind }) => kind === 302 ? { e: "Every stall gets a new number, so no two codes are the same. The big book is opened once, then a note is enough. And because everybody has to ask each time, the desk can count them all.", c: "Every id is new, so no two codes are the same. After the first click, the cache answers instead of the database. And with <code>302</code>, each click reaches the server, so it can be counted." }
      : { e: "Every stall gets a new number, so no two codes are the same. After \"It never changes\", nobody asks twice. That saves work, but the desk can't count those visits, or send people to a new place.", c: "Every id is new, so no two codes are the same. With <code>301</code>, a browser may keep the answer. That saves requests, but those clicks aren't counted, and you can't send them to a new URL." },
    quiz: ({ kind }) => kind === 302 ? { q: { e: "A fire destroys the big book and all the notes. The posters are still there. Can the helper work out the way from a code?", c: "The database is lost, and the cache too. People still have their short links. Can you work out the long URLs from the codes?" },
      opts: [{ e: "Yes, by doing the sums backwards", c: "Yes, by decoding the base 62" }, { e: "No, a code only holds its number", c: "No, a code only holds its id" }, { e: "Yes, if the code has enough signs", c: "Yes, if the codes are long enough" }], a: 1,
      why: { e: "Backwards, a code gives you its number, and nothing else. The way was only in the book. So the desk needs a second copy of the book, in another place.", c: "Decoding gives back the <code>id</code>, and nothing else. The long URL was only in <code>db</code>. So the table needs backups: without it, every short link is dead." } }
      : { q: { e: "Ana has heard \"It never changes\". Then the stall moves, and the desk writes down the new way. Where does Ana go next time?", c: "Ana's browser has kept a 301. Then you change the long URL in the database. Where does her next click on the short link go?" },
        opts: [{ e: "Straight to the new place", c: "Straight to the new URL" }, { e: "To the desk first, to ask", c: "To your server first, to ask" }, { e: "Straight to the old place", c: "Straight to the old URL" }], a: 2,
        why: { e: "She doesn't ask any more, so nobody can tell her. You can't take back a \"never\". So the desk should only say it when the way is sure to stay the same.", c: "While the browser keeps the 301, it doesn't ask you, so it never hears about the new URL. You can't take the answer back. Use 302 if the target may change." } },
    start: { id: 1000000, kind: 302 }, restart: true,
    turn: { inp: { id: 4000, kind: 301 }, e: "Another stall, and now the desk says \"It never changes\". How many visits does the desk still count?", c: "Another link, and now the answer is 301. How many clicks still reach the server?" },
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
    hint: { e: "Send Ana or Ben with the buttons, or press them in the picture. Change the number and see how the code grows.", c: "Let Ana or Ben click with the buttons, or press them in the picture. Change the id and see how the code grows." },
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
      add(null, s, `Three visits, and the desk counted ${n}. The number ${big(id)} became ${len} ${len === 1 ? "sign" : "signs"}. ${kind === 302 ? "Everybody asks at the desk, so it can count them all." : "Whoever remembers the way doesn't ask again, so that visit isn't counted."}`, `3 clicks, ${code("clicks")} says ${n}, and the database was asked ${s.asks === 1 ? "once" : s.asks + " times"}. ${kind === 302 ? "With 302, every click reaches the server." : "With 301, a browser that knows the answer doesn't ask again."}`);
      return s.links.map(l => l.c);
    },
    acts: s => [
      { k: "a", n: { e: "Send Ana", c: "Ana clicks" }, ic: "fwd" }, { k: "b", n: { e: "Send Ben", c: "Ben clicks" }, ic: "fwd" },
      { k: "new", n: { e: "New stall", c: "Shorten a URL" }, ic: "plus", off: s.links.length >= 3 }, { k: "clear", n: { e: "Lose the notes", c: "Empty cache" }, ic: "trash", more: true },
    ],
    act(s, key, add, { kind }) {
      if (key === "a" || key === "b") return s.real >= 60 ? add(null, s, "That's enough visitors for today. The desk closes.", "That's enough clicks. The picture is full.") : click(s, key, add, kind);
      s.path = []; s.who = "";
      if (key === "new") return make(s, add, false);
      if (key === "clear") { const n = s.cache.length; s.cache = []; return add(null, s, n ? "The wind takes all the notes from the desk. Nothing is lost for good, because the big book is still there. But whoever asks next waits longer." : "There are no notes on the desk to lose.", n ? "The cache restarts empty. No link is lost, because the database has them all. The next request for each code is slower." : "The cache is empty already."); }
      const i = +key.slice(1), l = s.links[i]; if (!l) return add(null, s, "That stall isn't in the book yet.", "That link doesn't exist yet.");
      s.pick = i; add(null, s, `The next visitors will show the code ${l.c}.`, `The next clicks go to ${code(l.c)}.`);
    },
    tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const p = s.path, cur = s.links[s.pick], started = s.links.length > 0, many = s.links.length > 1, top = s.real > 0, via = (a, b, on) => ({ a, b, dir: true, cls: on ? "on" : "" });
      const n = (k, x, y, e, c, v, sub, on, more) => ({ k, x, y, pw: 44, pic: C ? c : e, v, sub, cls: on ? "on" : "", ...more });
      const know = w => cur && s.mem[w].includes(cur.c) ? (C ? "remembers it" : "knows the way") : "";
      // making a code: the number, its bags of 62, what is left over, and the sign for that. The full bags glide to the left: they are packed next
      const z = s.conv.length - 1, [was, q, r, sign] = z < 0 ? [s.next] : s.conv[z], bags = (k, x, v, cls) => ({ k: "n" + k, x, y: 42, ...(C || !k ? { box: true, bw: Math.max(60, v.length * 7 + 10) } : { pic: "bag", pw: 44, lab: "top" }), v, cls });
      const box = (k, x, v, bw, sub, cls) => ({ k, x, y: 112, box: true, bw, v, sub, cls: z < 0 ? "wait" : cls });
      return [
        top ? { t: "graph", k: "g", w: 310, h: 168, alt: C ? "Two browsers, the server with its cache and database, and the website they want to open" : "Two visitors, the info desk with its notes and the big book, and the stall they want to go to", nodes: [
          n("to", 36, 71, "shop", "world", (C ? "website" : "Stall") + (many ? " " + (s.pick + 1) : ""), C ? `opened ${cur.real}x` : `${cur.real} visit${cur.real === 1 ? "" : "s"}`, s.who, many ? { tap: "l" + (s.pick + 1) % s.links.length, lbl: C ? "Choose another link" : "Choose another stall" } : {}),
          ...["a", "b"].map((w, i) => n(w, 116, 30 + 82 * i, i ? "man" : "woman", "browser", WHO[w], know(w), s.who === w, { tap: w, lbl: C ? `${WHO[w]} clicks` : `Send ${WHO[w]} to the stall` })),
          n("app", 204, 71, "counter", "server", C ? "server" : "Desk", C ? `clicks: ${cur.n}` : `counted ${cur.n}`, p[0] === "app"), n("cache", 280, 30, "paper", "memory", C ? "cache" : "Notes", s.cache.length ? s.cache.length + (C ? " stored" : s.cache.length === 1 ? " note" : " notes") : "empty", p.includes("cache")), n("db", 280, 112, "book", "database", C ? "database" : "Big book", `${C ? "asked" : "opened"} ${s.asks}x`, p.includes("db"))],
          edges: [...["a", "b"].flatMap(w => [via(w, "to", s.who === w), via(w, "app", s.who === w && p[0] === "app")]), via("app", "cache", p.includes("cache")), via("app", "db", p.includes("db"))] }
        : started ? null : { t: "graph", k: "b", w: 310, h: 150, cap: C ? "n, r = divmod(n, 62)" : "Bags of 62", alt: C ? "A number divided by 62, the rest, and the sign for it" : "A number packed into bags of 62, what is left over, and the sign for it", nodes: [
          bags(Math.max(z, 0), 80, C ? `n = ${was}` : z > 0 ? `${big(was)} ${was === 1 ? "bag" : "bags"}` : big(was), z < 0 ? "on" : "seen"), bags(Math.max(z, 0) + 1, 235, z < 0 ? (C ? "n" : "full bags") : C ? `n = ${q}` : q ? `${big(q)} full ${q === 1 ? "bag" : "bags"}` : "no full bag", z < 0 || !q ? "wait" : ""),
          box("r", 80, z < 0 ? (C ? "r" : "left over") : C ? `r = ${r}` : `${r} left over`, 106, "", ""), box("s", 235, z < 0 ? "?" : sign, 44, z < 0 ? "sign" : C ? `ALPHABET[${r}]` : `sign number ${r}`, "on")],
          edges: [via("n" + Math.max(z, 0), "n" + (Math.max(z, 0) + 1)), via("n" + Math.max(z, 0), "r"), via("r", "s")] },
        top || started ? null : { t: "table", k: "c", more: true, cap: C ? "All rounds of the loop" : "All rounds so far", cols: C ? ["n", "r", "sign"] : ["Number", "Left over", "Sign"], rows: s.conv.map((r, i) => ({ k: i, cells: [big(r[0]), r[2], r[3]], cls: i === s.conv.length - 1 && !started ? "on" : "" })), empty: C ? `n = ${big(s.next)}` : `Next number: ${big(s.next)}` },
        top ? null : s.out && enc(inp.id).length > 6 ? { t: "grid", cap: C ? "code" : "The short code", cells: [[...(cur ? cur.c : s.out)].map((v, i) => ({ v, cls: !started && !i ? "on" : "" }))] } : { t: "cells", k: "o", join: true, cap: C ? "code" : "The short code", items: [...(cur ? cur.c : s.out)].map((v, i, L) => ({ k: L.length - i, v, cls: !started && !i ? "on" : "" })), empty: C ? "\"\"" : "not made yet" },
        !started ? null : { t: "table", k: "l", cap: C ? "db and clicks" : "The big book", cols: C ? ["code", "long URL", "clicks"] : ["Code", "The way", "Counted"], rows: s.links.map((l, i) => ({ k: i, cells: [l.c, URLS[l.u][C ? 0 : 1], l.n], cls: i === s.pick ? "on" : "" })), empty: C ? "{}" : "nothing for this stall yet" },
      ];
    },
    goals: [
      { n: { e: "Find the smallest number that needs a code with 5 signs", c: "Find the smallest id whose code has 5 signs" }, hint: { e: "With 4 signs, you can write 62 × 62 × 62 × 62 numbers, starting from 0.", c: "With 4 signs, there are 62 × 62 × 62 × 62 codes, starting from id 0." }, how: { e: "It takes 62 × 62 × 62 × 62 = 14,776,336. All smaller numbers fit into 4 signs or fewer, so this is the first one that needs 5.", c: "It takes 62 ** 4 = 14,776,336. All smaller ids fit into 4 signs or fewer, so this is the first one that needs 5." }, ok: x => x.inp.id === 62 ** 4 && x.s.links.length > 0, by: { inp: { id: 62 ** 4, kind: 302 } } },
      { n: { e: "Send 5 visitors or more to one stall, but let the desk count only 2 of them", c: "Click one link 5 times or more, with only 2 in clicks" }, hint: { e: "When does a visitor no longer need the desk?", c: "When does a browser no longer need the server?" }, how: { e: "The desk says \"It never changes\". Ana and Ben each ask once, and that's 2. After that, they remember the way, and the desk doesn't see them.", c: "It answers with 301. Ana and Ben each ask once, and that's 2. After that, their browsers go straight to the long URL." }, ok: x => x.s.links.some(l => l.real >= 5 && l.n === 2), by: { inp: { id: 1000000, kind: 301 }, acts: ["a", "b"] } },
      { n: { e: "Add two more stalls, and let the helper open the big book exactly 3 times in all", c: "Shorten two more URLs, and click so that the database is asked exactly 3 times" }, hint: { e: "The helper opens the book only if there's no note yet. Which visits are like that?", c: "The database is asked only if the cache has no copy yet. Which clicks are like that?" }, how: { e: "After each new stall, one visitor goes there. The first visit to a stall has no note yet, so the book is opened once for each of the three.", c: "After each new link, it gets one click. The first click on a link misses the cache, so the database is asked once for each of the three." }, ok: x => x.s.links.length === 3 && x.s.asks === 3, by: { acts: ["new", "b", "new", "b"] } },
    ],
    think: ["Ask how often something is <b>written</b> and how often it's <b>read</b>. Here it's about 100 reads for each new link, so make reading fast.", "A number that is used only once gives a code that is used only once. A shortened hash can give two URLs the same code, so you'd have to check.", "7 signs are enough: 62 × 62 × ... seven times is about 3.5 trillion codes.", "Do you want to count clicks? Then use 302, and count through a queue, so that nobody has to wait for it."],
    life: ["The short links and QR codes on posters often lead to a shortener, which counts the visits and sends you on.", "A YouTube link has a code of 11 signs that stands for one video.", "A cloakroom ticket: a small number stands in for your coat, and someone fetches the right one."],
    map: [["The stall", "The website"], ["The way to a stall", "The long URL"], ["The code on the poster", "The short code, <code>sho.rt/4c92</code>"], ["Bags of 62 and what is left over", "<code>divmod(n, 62)</code>"], ["The note on the desk", "<code>cache</code>"], ["The big book in the back room", "<code>db</code>, the database"], ["\"Ask again next time\"", "<code>302</code>: every click reaches you"], ["\"It never changes\"", "<code>301</code>: the browser may keep it"]],
    limit: "One desk with one book is the small version. A big shortener has many servers, and each one gets its own range of numbers, so they never hand out the same one. Real caches forget old entries, and a browser may forget a 301 too, for example when somebody empties its cache.",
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
// ==== hld.cqrs ====
{
// CQRS and event sourcing: a juice cellar. Every change is a line in a book, and signs are made from the lines. The other way keeps only today's numbers.
(() => {
  const J = ["apple", "cherry"], FIRST = 6, BEN = 3, SELL = 3, CRATE = 6, FULL = 12;   // lines on the page
  const co = t => `<code>${t}</code>`, bottles = (n, j) => `${n} ${n === 1 ? "bottle" : "bottles"} of ${j}`, nLines = n => n === 1 ? "1 new line" : n + " new lines", theNew = (n, w) => n === 1 ? "new " + w : `${n} new ${w}s`, evs = n => n === 1 ? "1 event" : n + " events";
  const both = v => J.map(j => `${v[j] || 0} ${j}`).join(" and "), dict = v => `{${Object.keys(v).map(j => `'${j}': ${v[j]}`).join(", ")}}`;
  const SRC = {
    lines: R`log = []                          # events: only ever added

def stock(view, kind, juice, n):  # bottles left
    change = n if kind == "delivered" else -n
    view[juice] = view.get(juice, 0) + change

def sales(view, kind, juice, n):  # bottles sold
    if kind == "sold":
        view[juice] = view.get(juice, 0) + n

def replay(project, upto=None):
    view = {}
    for event in log[:upto]:
        project(view, *event)
    return view

def sell(juice, n):               # a command: can be refused
    if replay(stock).get(juice, 0) < n:
        return "refused"
    log.append(("sold", juice, n))  # an event: a fact
    return "ok"

def deliver(juice, n):            # a command without a rule
    log.append(("delivered", juice, n))
    return "ok"

class ReadModel:
    def __init__(self, project):
        self.project = project
        self.view, self.position = {}, 0
    def catch_up(self):
        for event in log[self.position:]:
            self.project(self.view, *event)
            self.position += 1`,
    numbers: R`shelf = {}                        # one row for each juice

def sell(juice, n):               # a command: can be refused
    left = shelf.get(juice, 0)
    if left < n:
        return "refused"
    shelf[juice] = left - n       # the old number is gone
    return "ok"

def deliver(juice, n):            # a command without a rule
    shelf[juice] = shelf.get(juice, 0) + n
    return "ok"

class ReadModel:
    def __init__(self):
        self.view = {}
    def catch_up(self):
        self.view = dict(shelf)   # today's rows, nothing else`,
  };
  // the numbers of these lines inside one function
  const find = (k, fn, ...T) => { const L = SRC[k].split("\n"), from = L.findIndex(l => l.includes(fn)); return T.map(t => L.findIndex((l, i) => i > from && l.includes(t)) + 1); };
  const loop = ["for event in log[:upto]", "project(view, *event)"];
  const A = { check: [...find("lines", "def sell", "if replay(stock)"), ...find("lines", "def replay", ...loop)], no: find("lines", "def sell", 'return "refused"'), sell: find("lines", "def sell", "log.append", 'return "ok"'), deliver: find("lines", "def deliver", "log.append", 'return "ok"'), next: find("lines", "def catch_up", "for event in log[self", "self.project(self.view", "self.position += 1"), born: find("lines", "class ReadModel", "self.project = project", "self.view, self.position ="), sold: find("lines", "def sales", 'if kind == "sold"', "view[juice] ="), back: find("lines", "def replay", "view = {}", ...loop, "return view") };
  const B = { check: find("numbers", "def sell", "left = shelf.get", "if left < n"), no: find("numbers", "def sell", 'return "refused"'), sell: find("numbers", "def sell", "shelf[juice] = left", 'return "ok"'), deliver: find("numbers", "def deliver", "shelf[juice] =", 'return "ok"'), copy: find("numbers", "def catch_up", "self.view = dict(shelf)"), born: find("numbers", "class ReadModel", "self.view = {}") };

  const project = (view, [kind, j, n]) => { view[j] = (view[j] || 0) + (kind === "delivered" ? n : -n); };
  const count = (view, [kind, j, n]) => { if (kind === "sold") view[j] = (view[j] || 0) + n; };
  const replay = (log, f, upto = log.length) => { const v = {}; for (const e of log.slice(0, upto)) f(v, e); return v; };
  const catchUp = (m, log, f) => { const from = m.pos; for (const e of log.slice(from)) { f(m.view, e); m.pos++; } return m.pos - from; };
  // "the lines for apple add up to 6 − 4 = 2", as long as that is short
  const sum = (log, j) => { const p = log.filter(e => e[1] === j).map(e => e[0] === "delivered" ? e[2] : -e[2]), t = p.reduce((a, b) => a + b, 0); return p.length === 1 ? `the line for ${j} says ${t}` : `the lines for ${j} add up to ${p.length < 5 ? p.map((v, i) => i ? (v < 0 ? "−\u00a0" : "+\u00a0") + Math.abs(v) : v).join("\u00a0") + "\u00a0=\u00a0" + t : t}`; };
  const copy = v => Object.assign({}, v), clean = s => { s.msgs = []; s.hi = {}; s.look = null; s.was = null; };
  const PEOPLE = [["Dina", "woman"], ["Eli", "man"], ["Fay", "woman"], ["Gus", "oldman"]];

  // somebody wants bottles, or a van brings some
  function change(s, kind, j, n, who, add, inp) {
    const L = inp.keep === "lines", left = L ? replay(s.log, project)[j] : s.shelf[j], sale = kind === "sell", sign = s.sign.view[j] || 0, P = who[0], ask = s.ask; s.ask = null; clean(s); s.who = who;
    const words = sum(s.log, j); if (sale && L) s.log.forEach((e, i) => { if (e[1] === j) s.hi[i] = "seen"; });
    if (sale && left < n) {
      s.no++; s.out.push("refused"); s.last = { refused: true, promised: sign >= n }; s.msgs = [{ k: "m" + s.n++, a: "book", b: "who", stop: .5, v: "no", c: "refused", cls: "bad" }];
      return add(L ? [...A.check, ...A.no] : [...B.check, ...B.no], s,
        `${P} wants ${bottles(n, j)}${sign >= n ? `: the sign says ${sign}` : ""}. But ${L ? words : `the book says ${left}`}, and Yara trusts only her book, so nothing is sold and ${L ? "no line is written" : "no number changes"}.`,
        L ? `${co("replay(stock)")} gives ${left}, which is less than ${n}, so the command is refused. ${sign >= n ? "The read model was behind: that's why no rule relies on it." : `A refused command adds no event: ${co("log")} stays as it is.`}` : `The row says ${left}, which is less than ${n}, so the command is refused.${sign >= n ? " The read model still said " + sign + ": that's why no rule relies on it." : ""}`, ask);
    }
    const now = left + (sale ? -n : n); s.shelf[j] = now; s.log.push([sale ? "sold" : "delivered", j, n]); s.out.push("ok"); s.last = { refused: false }; s.changes++;
    s.msgs = [{ k: "m" + s.n++, a: "who", b: "book", v: (sale ? "-" : "+") + n, c: kind + " " + n, cls: "ok" }];
    if (L) s.hi[s.log.length - 1] = "on"; else s.was = [j, left];
    const full = L && s.log.length >= FULL;
    if (L) return add(sale ? [...A.check, ...A.sell] : A.deliver, s,
      sale ? `${P} wants ${bottles(n, j)}, and ${words}, so that's fine. ${s.log.length === 3 ? "Yara writes a new line at the end, and the old ones stay as they are." : full ? "The sale gets its own line, and now the page is full." : "The sale gets its own line, like every change."}` : `A van brings ${bottles(n, j)}. That's a change too, so it gets a line at the end of the book${full ? ", and now the page is full" : ""}.`,
      sale ? `${co("sell")} replays the log and gets ${left}, so the command is accepted. ${s.log.length === 3 ? `A new event goes to the end of ${co("log")}, and older events never change.` : `What happened is stored as one more event${full ? `, and this example stops at ${FULL}` : ""}.`}` : `A delivery is an event as well. ${co("deliver")} has no rule to check, so the event goes straight to the end of ${co("log")}${full ? `, and this example stops at ${FULL} events` : ""}.`, ask);
    return add(sale ? [...B.check, ...B.sell] : B.deliver, s,
      `${sale ? `${P} wants ${bottles(n, j)}, and the book says ${left}, so that's fine.` : `A van brings ${bottles(n, j)}.`} Yara rubs out the ${left} and writes ${now}.`,
      `${co(`shelf["${j}"]`)} goes from ${left} to ${now}. The row is overwritten: the ${left} is gone, and so is the reason for the change.`, ask);
  }
  // Leo brings the signs up to date
  function sync(s, add, inp) {
    const L = inp.keep === "lines", from = s.sign.pos; clean(s); s.who = null;
    if (!L) {
      const same = J.every(j => s.sign.view[j] === s.shelf[j]); s.sign.view = copy(s.shelf); s.sign.pos = s.log.length; s.out.push([copy(s.sign.view)]); if (!same) s.msgs = [{ k: "m" + s.n++, a: "book", b: "sign", stop: .66, v: "copy" }];
      return add(B.copy, s, same ? `Leo compares the sign with the book. It's right already: ${both(s.sign.view)}.` : `Leo copies the numbers onto the sign: ${both(s.sign.view)}. ${s.told++ ? "Until now it was out of date." : "He comes by only now and then, so the sign can be out of date for a while."}`, same ? `${co("catch_up")} copies the rows, but nothing has changed since the last time.` : `${co("catch_up")} copies the rows of ${co("shelf")}. Between two runs the read model can be behind, and later it catches up: it's <b>eventually consistent</b>.`);
    }
    const k = catchUp(s.sign, s.log, project), was = s.list ? s.list.pos : 0, m = s.list ? catchUp(s.list, s.log, count) : 0; s.out.push([copy(s.sign.view)].concat(s.list ? [copy(s.list.view)] : []));
    const chip = a => ({ v: s.log.length - a === 1 ? "line " + s.log.length : `lines ${a + 1}-${s.log.length}`, c: evs(s.log.length - a) }); for (let i = Math.min(from, s.list ? was : from); i < s.log.length; i++) s.hi[i] = "on";
    if (k) s.msgs.push({ k: "m" + s.n++, a: "book", b: "sign", stop: .66, ...chip(from) }); if (m) s.msgs.push({ k: "m" + s.n++, a: "book", b: "list", stop: .66, ...chip(was) });
    if (!k && !m) return add(A.next.slice(0, 1), s, "Leo opens the book, but there is no new line. Everything is up to date.", `${co("position")} is already at the end of ${co("log")}, so ${co("catch_up")} has nothing to apply.`);
    const some = k === m || !s.list, what = k && m ? "the sign and the list" : k ? "the sign" : "the list", first = !s.told++;
    return add(A.next, s, first ? `Leo reads the ${theNew(k, "line")} and changes the sign: ${both(s.sign.view)}. He comes by only now and then, so the sign can be out of date for a while.` : `Leo reads only the ${some ? theNew(k, "line") : "new lines"}, because the others are already on ${what}. ${k ? `Now the sign says ${both(s.sign.view)}.` : `Now the list says ${both(s.list.view)}.`}`,
      first ? `${co("catch_up")} applies the ${theNew(k, "event")}, from ${co("position")} on. Between two runs a read model can be behind, and later it catches up: it's <b>eventually consistent</b>.` : `${co("catch_up")} starts at ${co("position")}, so it applies only the ${some ? theNew(k, "event") : "new events"}. That way no event is counted twice.`);
  }
  // the sign is lost, and made again
  function rain(s, add, inp) {
    const L = inp.keep === "lines", N = s.log.length, ask = s.ask, old = s.sign.view; s.ask = null; clean(s); s.who = null; s.sign = { view: {}, pos: 0 };
    if (L) { catchUp(s.sign, s.log, project); s.log.forEach((_, i) => { s.hi[i] = "on"; }); s.msgs = [{ k: "m" + s.n++, a: "book", b: "sign", stop: .66, v: "lines 1-" + N, c: evs(N) }]; } else { s.sign = { view: copy(s.shelf), pos: N }; s.msgs = [{ k: "m" + s.n++, a: "book", b: "sign", stop: .66, v: "copy" }]; }
    s.out.push(copy(s.sign.view)); const same = J.every(j => old[j] === s.sign.view[j]);
    return add(L ? [...A.born, ...A.next] : [...B.born, ...B.copy], s,
      L ? `Rain has washed the sign clean, but the book is safe. Leo reads it again from line 1 to ${N}, and ${same ? "the same numbers come out" : "the newest numbers come out"}: ${both(s.sign.view)}.` : `Rain has washed the sign clean, so Leo copies the two numbers again: ${both(s.sign.view)}. For today's numbers this kind of book is enough, and it's less work.`,
      L ? `The read model was deleted, so a new ${co("ReadModel(stock)")} starts at position 0 and applies all ${N} events. One with a bug is repaired like this too: correct the function, then replay.` : `The read model was deleted, so a new ${co("ReadModel()")} copies the rows again. Separate read models work without a log too: that's CQRS without event sourcing.`, ask);
  }
  // a question that nobody had planned for
  function boss(s, add, inp) {
    const L = inp.keep === "lines", ask = s.ask, v = replay(s.log, count), [a, c] = J.map(j => v[j] || 0), few = s.sign.view.apple < s.sign.view.cherry ? "apple" : "cherry", best = a > c ? "apple" : c > a ? "cherry" : ""; s.ask = null; clean(s); s.who = ["The boss", "boss"];
    if (!L) { s.unknown = true; s.out.push(null); return add(null, s, `What sells best? You saw ${both(v)} go, but the book doesn't know that any more, and the sign ${best === few ? "only shows what is left" : `makes it look as if ${few} sold best`}.`, `What sells best? ${co("shelf")} only says what is left, and many different days could end like that: a new read model can only count from now on.`, ask); }
    s.list = { view: {}, pos: 0 }; catchUp(s.list, s.log, count); s.log.forEach((e, i) => { if (e[0] === "sold") s.hi[i] = "on"; }); s.out.push(copy(s.list.view)); s.msgs = [{ k: "m" + s.n++, a: "book", b: "list", stop: .66, v: "lines 1-" + s.log.length, c: evs(s.log.length) }];
    return add([...A.born, ...A.next.slice(0, 2), ...A.sold, A.next[2]], s,
      `To find the best seller, Leo counts only the sales in the same lines: ${both(v)}. ${!best ? "It's a draw, though the sign shows very different numbers." : best === few ? "The sign couldn't prove that: it only shows what is left." : `From the sign you'd have guessed ${few}: less of it is left.`}`,
      `To find the best seller, ${co("ReadModel(sales)")} replays the same events with another function: ${co(dict(v))}. It covers the past too, although nobody had planned it.`, ask);
  }
  // how many were there after line k?
  function look(s, k, add, inp, demo) {
    const L = inp.keep === "lines"; clean(s); const cross = demo && s.benNo, sign = FIRST; s.who = !demo ? null : cross ? ["Ben", "man"] : ["Ana", "woman"];
    if (!L) { const j = J[k] || J[0], v = s.shelf[j]; s.out.push(null); s.hi[j] = "on"; return add(null, s, cross ? `Ben complains: "Your sign said ${sign} apple!" Yara can't check whether that was ever true: the ${sign} was rubbed out when Ana paid.` : demo ? `Ana asks: "How many were there before I came?" Yara can't say: that number was rubbed out when Ana paid.` : `The book says ${v} for ${j}, and that is today's number. What was there before is rubbed out, so nobody can look back.`, demo ? `An overwritten row has no past. Without a log, the question "what was it before?" has no answer.` : `${co(`shelf["${j}"]`)} is ${v}. The values before it were overwritten, so there is nothing to replay.`); }
    const v = replay(s.log, project, k); s.out.push(copy(v)); s.look = k; s.log.forEach((_, i) => { s.hi[i] = i < k ? "seen" : "dim"; });
    return add(A.back, s, cross ? `Ben complains: "Your sign said ${sign} apple!" Yara adds up only the lines before Ana came and gets ${v.apple}: the sign had been right once, it was just out of date.` : demo ? `Ana asks: "How many were there before I came?" Yara adds up the book only as far as line ${k}: ${both(v)}.` : `${k === 1 ? "Only line 1 counts now" : `Only the lines up to line ${k} count now`}: at that moment there ${v.apple + v.cherry === 1 ? "was" : "were"} ${both(v)}. The book can answer this for every moment.`,
      `${co(`replay(stock, upto=${k})`)} uses only the first ${k === 1 ? "event" : evs(k)}: ${co(dict(v))}. The log can give the state at any moment in the past.`);
  }

  const script = inp => [["sell", "apple", inp.ana], ["sell", "apple", BEN], ["sync"], ["sell", "cherry", inp.cho], ["deliver", "cherry", CRATE], ["sync"], ["rain"], ["boss"], ["look", 2]];
  const ACT = { s0: ["sell", "apple", SELL], s1: ["sell", "cherry", SELL], d0: ["deliver", "apple", CRATE], d1: ["deliver", "cherry", CRATE], sync: ["sync"], rain: ["rain"] }, order = k => ACT[k] || ["look", +k.slice(1)];
  const outOf = (s, inp) => [s.out, inp.keep === "lines" ? s.log : s.shelf, [s.sign].concat(s.list ? [s.list] : []).map(m => [m.view, inp.keep === "lines" ? m.pos : null])];

  PLAY({
    id: "hld.cqrs",
    name: ({ keep }) => ({ e: "The sign is wrong. Is anything lost?", c: keep === "lines" ? "Event sourcing and CQRS: one log, many read models" : "CQRS without a log: rows that are overwritten" }),
    aim: { e: "See what a book with every change in it can do that today's numbers alone can't.", c: "See what a log of every event can do that the current rows alone can't." },
    link: { e: "The lines in the book are the event log, the sign is a read model made from it. Yara decides with the book, the sign is only for reading: that split is CQRS.", c: "Commands are checked against the log and append events. Read models are built from the events, so they can lag and can always be built again." },
    story: ({ keep }) => ({ e: "Yara sells juice from a dark cellar. Her book says what is down there, and a sign at the door tells the customers.", c: keep === "lines" ? "Commands add events to a log. Read models are built from that log, each in the shape that one kind of reader needs." : "Commands change the rows of a table. The read model is a copy of those rows, refreshed now and then." }),
    task: ({ keep }) => keep === "lines" ? { e: "Find out what Yara and Leo can still answer with the old lines.", c: "Find out what the log of old events is good for." } : { e: "Find out what is lost when old numbers are rubbed out.", c: "Find out what an overwritten row can't tell." },
    press: ({ keep }) => keep === "lines" ? { e: "Press a line to see what was in the cellar at that moment. Press a sign to bring it up to date.", c: "Press an event to replay the log up to there. Press a read model to let it catch up." } : { e: "Press a number to ask what was there before. Press the sign to bring it up to date.", c: "Press a row to ask for its past. Press the read model to let it catch up." },
    watch: ({ keep }) => keep === "lines" ? { e: "Where each number comes from, and what can be made again when it is lost.", c: "What is stored, what is only computed from it, and what can be computed again." } : { e: "What disappears with every change, and which questions nobody can answer later.", c: "What each update overwrites, and which questions have no answer afterwards." },
    got: ({ keep }) => keep === "lines" ? { e: "Nothing in the book is ever rubbed out, so all the rest can be made from it: today's numbers, an earlier moment, a lost sign, even a list nobody had planned. A sign can be out of date. The book can't.", c: "The log is the truth, and state is computed from it: now, at an earlier moment, or in a new shape. Read models may lag behind and may be thrown away. Commands are checked against the log." } : { e: "With today's numbers alone, Yara can sell, and Leo can make the sign again. But each new number replaces the old one, so a question about the past has no answer. That's fine if nobody ever asks.", c: "Overwritten rows are enough for the current state and for copies of it. They can't give history, earlier states or read models over the past. Choose by asking who needs those." },
    quiz: { q: { e: "A shop wants a new list: which weekday sells best, for the whole last year. When is that possible?", c: "You add a read model today: sales for each weekday. When can it cover last year too?" },
      opts: [{ e: "If every sale was written down with its day", c: "If the log has last year's events, with dates" }, { e: "If the sign at the door was always up to date", c: "If the other read models were always up to date" }, { e: "Never, you have to start counting now", c: "Never: a new read model starts empty" }], a: 0,
      why: { e: "From the single sales you can make any list, even one that nobody had thought of then. From today's numbers you can't.", c: "It starts at position 0 and replays the log, so it covers everything the events contain. A copy of the current rows couldn't do that." } },
    start: { keep: "lines", ana: 4, cho: 5 },
    turn: { inp: { keep: "numbers", ana: 4, cho: 5 }, e: "Now Yara keeps only today's numbers and rubs out the old ones. Which questions still have an answer?", c: "The same commands, but now each change overwrites a row. Which questions still have an answer?" },
    inputs: [
      { k: "keep", n: { e: "Yara writes down", c: "What is stored" }, t: "pick", opts: [["lines", { e: "every change", c: "events (log)" }], ["numbers", { e: "only today's numbers", c: "current rows (shelf)" }]] },
      { k: "ana", n: { e: "Ana buys apple", c: "First sale, apple" }, t: "range", min: 1, max: FIRST },
      { k: "cho", n: { e: "Cho buys cherry", c: "Second sale, cherry" }, t: "range", min: 1, max: FIRST },
    ],
    restart: true,
    tries: [
      { n: { e: "Ana takes all the apple", c: "Apple is sold out" }, inp: { keep: "lines", ana: 6, cho: 2 } },
      { n: { e: "Ana takes only 2", c: "A stale read that does no harm" }, inp: { keep: "lines", ana: 2, cho: 5 } },
      { n: { e: "Both sell the same", c: "Equal sales" }, inp: { keep: "lines", ana: 6, cho: 6 } },
    ],
    random: r => ({ keep: r() < .65 ? "lines" : "numbers", ana: 1 + Math.floor(r() * 6), cho: 1 + Math.floor(r() * 6) }),
    hint: { e: "The same day can be played with both kinds of books. Compare what Yara can answer at the end.", c: "Both ways of storing get the same commands. Compare which questions they can answer at the end." },
    code: ({ keep }) => SRC[keep],
    run(inp, add) {
      const L = inp.keep === "lines", s = { log: J.map(j => ["delivered", j, FIRST]), shelf: { apple: FIRST, cherry: FIRST }, sign: { view: { apple: FIRST, cherry: FIRST }, pos: 2 }, list: null, unknown: false, who: null, msgs: [], hi: {}, look: null, was: null, n: 1, no: 0, told: 0, changes: 0, turn: 0, out: [], last: {}, ask: null, benNo: false, base: null };
      add(null, s, L ? "The cellar is dark, so Yara writes a line in her book for everything that comes or goes. From these lines, Leo makes the sign at the door." : "The cellar is dark, so Yara's book has one number for each juice, and she rubs it out when it changes. Leo copies the numbers onto the sign.",
        L ? `${co("log")} holds two events so far. The read model has applied both of them, so its ${co("position")} is 2.` : `${co("shelf")} has one row for each juice, and every change overwrites a row. The read model is a copy of the rows.`);
      const left = FIRST - inp.ana, S = script(inp), few = !left ? "nothing is" : `only ${left} ${left === 1 ? "is" : "are"}`;
      change(s, ...S[0], ["Ana", "woman"], add, inp);
      s.ask = { q: { e: `Ben looks at the sign: ${FIRST} apple. He asks Yara for ${BEN} bottles. What happens?`, c: `The read model says ${FIRST} apple. What does sell("apple", ${BEN}) return?` }, opts: [{ e: `He gets ${BEN} bottles`, c: "ok" }, { e: "Yara says no", c: "refused" }, { e: "He has to wait until Leo has changed the sign", c: "Nothing yet: it waits for catch_up()" }], a: left < BEN ? 1 : 0,
        why: left < BEN ? { e: `Yara never decides with the sign. Her book knows about Ana, and ${few} left.`, c: `The rule is checked against ${L ? "the log" : "the row"}, where ${few} left. A read model can be behind.` } : { e: `The sign is out of date, but Yara asks her book anyway: ${left} are left, and that's enough.`, c: `The rule is checked against ${L ? "the log" : "the row"}: ${left} are left, and that's enough. The old number in the read model does no harm here.` } };
      change(s, ...S[1], ["Ben", "man"], add, inp); s.benNo = s.last.refused;
      sync(s, add, inp); change(s, ...S[3], ["Cho", "person"], add, inp); change(s, ...S[4], ["Van", "truck"], add, inp); sync(s, add, inp);
      s.ask = { q: { e: "Rain washes everything off the sign. What is lost?", c: "Somebody deletes the read model by mistake. What is lost?" }, opts: [{ e: "The numbers: someone has to count the bottles", c: "The stock: it has to be counted again" }, { e: "Everything since Leo's last visit", c: "All events since the last catch_up()" }, { e: "Nothing: the book still has it all", c: `Nothing: ${L ? "log" : "shelf"} still has it all` }], a: 2, why: { e: "The sign is made from the book. As long as the book is safe, a new sign can be made at any time.", c: `The read model is only derived data. As long as ${L ? "log" : "shelf"} is safe, it can be built again.` } };
      rain(s, add, inp);
      s.ask = { q: { e: "The boss asks which juice sells best. Nobody has ever counted that. How do you find out?", c: "A new question: how many were sold of each? No read model has that. How do you get it?" }, opts: [{ e: "Read the sign: the one with fewer left sells best", c: "From the stock: fewer left means more sold" }, { e: "Go through the book again and count the sales", c: `Go through ${L ? "log" : "shelf"} again and count the sales` }, { e: "You can't. Start counting today", c: "You can't: count from now on" }], a: L ? 1 : 2,
        why: L ? { e: "Every sale still has its line, so even a question that nobody expected can be answered. The sign shows only what is left, and vans change that.", c: "Every sale is still an event, so a new question can be answered for the past as well. The stock also depends on deliveries." } : { e: "The sales were rubbed out one by one. What is left tells you nothing, because vans bring new bottles too.", c: "The rows only hold what is left, and that also depends on deliveries. The single sales are gone." } };
      boss(s, add, inp); s.base = copy(s.shelf); s.changes = 0; look(s, L ? S[8][1] : 0, add, inp, true);
      return outOf(s, inp);
    },
    acts: (s, { inp }) => [
      ...J.map((j, i) => ({ k: "s" + i, n: { e: `Sell ${SELL} ${j}`, c: `sell("${j}", ${SELL})` }, ic: "minus", off: inp.keep === "lines" && s.log.length >= FULL })),
      { k: "sync", n: { e: s.list ? "Leo reads the new lines" : "Leo copies the numbers", c: "catch_up()" }, ic: "sync" },
      ...J.map((j, i) => ({ k: "d" + i, more: true, n: { e: `A van brings ${CRATE} ${j}`, c: `deliver("${j}", ${CRATE})` }, ic: "plus", off: inp.keep === "lines" && s.log.length >= FULL })),
      { k: "rain", more: true, n: { e: "Rain on the sign", c: inp.keep === "lines" ? "ReadModel(stock) again" : "ReadModel() again" }, ic: "reset" },
    ],
    act(s, k, add, inp) {
      const o = order(k), kind = o[0]; s.ask = null;
      if (kind === "sync") sync(s, add, inp); else if (kind === "rain") rain(s, add, inp); else if (kind === "look") look(s, o[1], add, inp, false);
      else change(s, ...o, kind === "sell" ? PEOPLE[s.turn++ % PEOPLE.length] : ["Van", "truck"], add, inp);
    },
    tap: k => ({ act: k }),
    draw(s, { inp, code: C }) {
      const L = inp.keep === "lines", N = s.log.length, show = v => J.map(j => `${j} ${v[j] || 0}`).join(", "), W = s.who, on = k => s.msgs.some(m => m.b === k || m.a === k), two = s.list || s.unknown, late = m => L ? N - m.pos : J.some(j => m.view[j] !== s.shelf[j]) ? 1 : 0;
      const news = (m, k) => on(k) ? undefined : L ? C ? late(m) ? `position ${m.pos} of ${N}` : "position " + m.pos : late(m) ? nLines(late(m)) : "Leo" : late(m) ? C ? "copy is old" : "not copied yet" : C ? "copy" : "Leo";
      const nodes = [
        { k: "who", x: 58, y: 28, pic: C ? "laptop" : W ? W[1] : "people", v: C ? "client" : W ? W[0] : "Customers", cls: W ? "on" : "" },
        { k: "book", x: 58, y: 147, pic: C ? (L ? "log" : "database") : "notebook", pw: 56, v: C ? (L ? "log" : "shelf") : "Yara's book", sub: L ? C ? evs(N) : N + " lines" : C ? "2 rows" : "2 numbers", cls: Object.keys(s.hi).length || s.was ? "on" : "" },
        { k: "sign", x: 292, y: two ? 28 : 84, pic: C ? "database" : "sign", v: C ? `ReadModel(${L ? "stock" : ""})` : "The sign", sub: show(s.sign.view), cls: on("sign") ? "on" : "", tap: "sync", lbl: `${C ? "Read model of the stock" : "The sign at the door"}: ${show(s.sign.view)}. ${C ? "Let it catch up" : "Bring it up to date"}` },
      ], edges = [{ a: "who", b: "book", k: "ask", v: on("who") ? undefined : C ? "command" : "asks" }, { a: "who", b: "sign", k: "read", v: C ? "query" : "reads", cls: W && s.last.promised && s.msgs.some(m => m.v === "no") ? "on" : "dim" }, { a: "book", b: "sign", k: "news", v: news(s.sign, "sign"), cls: late(s.sign) ? "wait" : "" }];
      if (s.list) { nodes.push({ k: "list", x: 292, y: 147, pic: C ? "chart" : "podium", v: C ? "ReadModel(sales)" : "Best sellers", sub: show(s.list.view), cls: on("list") ? "on" : "", tap: "sync", lbl: `${C ? "Read model of the sales" : "The list of best sellers"}: ${show(s.list.view)}. ${C ? "Let it catch up" : "Bring it up to date"}` }); edges.push({ a: "book", b: "list", k: "news2", v: news(s.list, "list"), cls: late(s.list) ? "wait" : "" }); }
      if (s.unknown) { nodes.push({ k: "list", x: 292, y: 147, pic: C ? "chart" : "podium", v: C ? "sales?" : "Best sellers", sub: C ? "can't be computed" : "nobody knows", cls: "bad" }); edges.push({ a: "book", b: "list", k: "news2", cls: "bad" }); }
      const real = L ? replay(s.log, project) : s.shelf;
      return [
        { t: "graph", k: "way", h: 207, mw: 480, alt: C ? "Commands go to the log, queries go to read models" : "Customers, Yara's book, and the signs made from it", nodes, edges, msgs: s.msgs.map(m => Object.assign({}, m, { v: C && m.c || m.v })) },
        L ? { t: "cells", k: "book", can: C ? "log: press an event to look back" : "Yara's book: press a line to look back", idx: C ? true : s.log.map((_, i) => i + 1), items: s.log.map(([kind, j, n], i) => ({ k: i, v: C ? kind : (kind === "sold" ? "-" : "+") + n, sub: C ? `${j}, ${n}` : j, cls: s.hi[i] || "", tap: "l" + (i + 1), lbl: `${C ? "Event" : "Line"} ${C ? i : i + 1}: ${kind === "sold" ? "sold" : "delivered"} ${n} ${j}. Look back to this moment` })) }
          : { t: "cells", k: "book", cap: C ? "shelf" : "Yara's book: only today's numbers", can: C ? "Press a row to look back" : "Press a number to look back", items: J.map((j, i) => ({ k: j, v: s.was && s.was[0] === j ? `${s.was[1]} → ${s.shelf[j]}` : s.shelf[j], sub: j, cls: s.was && s.was[0] === j || s.hi[j] ? "on" : "", tap: "n" + i, lbl: `${j}: ${s.shelf[j]}. What was it before?` })) },
        { t: "table", k: "cmp", more: true, cap: C ? "The same question to both sides" : "What do the book and the sign say?", cols: ["", C ? (L ? "replay(stock)" : "shelf") : "The book", C ? "read model" : "The sign", ""], rows: J.map(j => ({ k: j, cells: [j, real[j], s.sign.view[j], real[j] === s.sign.view[j] ? "the same" : "out of date"] })) },
        { t: "vars", k: "no", more: true, items: [[C ? "refused" : "Turned away", s.no]] },
      ];
    },
    goals: [
      { n: { e: "Turn a customer away although the sign promises enough bottles", c: "Get a command refused although the read model shows enough bottles" }, hint: { e: "The sign only changes when Leo comes by. What can happen before that?", c: "The read model only changes with catch_up(). What can happen before that?" }, how: { e: "It sells cherry while Leo is away. The sign keeps its old number, but the lines add up to less. In the end Yara must refuse.", c: "It sells without catch_up(). The read model keeps its old number, but the log adds up to less. In the end the command is refused." }, ok: x => x.acts.length > 0 && !!x.s.last.refused && x.s.last.promised, by: { acts: ["s1", "s1", "s1"] } },
      { n: { e: "Make apple the best seller, and still have more apple than cherry left. Both signs must show it", c: "Both read models show more apple than cherry: more sold and more left" }, hint: { e: "More sold means less left, unless something else comes in.", c: "More sold means less left, unless there are deliveries too." }, how: { e: "It sells more apple, and two vans bring new apple. Then Leo reads the new lines, so the sign and the list both show it.", c: "It sells more apple and adds two deliveries of apple. Then catch_up() applies the new events to both read models." }, ok: x => !!x.s.list && x.s.list.view.apple > (x.s.list.view.cherry || 0) && x.s.sign.view.apple > x.s.sign.view.cherry, by: { acts: ["d0", "s0", "d0", "sync"] } },
      { n: { e: "Keep only today's numbers. Then make 3 or more changes that leave no trace in the book", c: "Without a log, make 3 or more changes after which shelf looks as if nothing had happened" }, hint: { e: "Which changes together bring a number back to what it was before?", c: "Which commands together bring a row back to what it was before?" }, how: { e: "Two customers take 3 cherry each, and a van brings 6. The number is the same as before, and nothing in the book tells that anything happened.", c: "It sells 3 cherry twice and delivers 6. The row holds the same number as before, and the three changes can't be seen any more." }, ok: x => x.inp.keep === "numbers" && !!x.s.base && x.s.changes >= 3 && J.every(j => x.s.base[j] === x.s.shelf[j]), by: { inp: { keep: "numbers", ana: 4, cho: 5 }, acts: ["s1", "d1", "s1"] } },
    ],
    think: ["Ask what people will want to know later. \"How many now?\" needs one number. <b>\"How did it get there?\" needs every change.</b>", "Decide with the book, show with the signs. A rule like \"never sell what isn't there\" must not depend on a copy that may be behind.", "A mistake gets a new line that puts it right. If you change an old line, everything that was made from it is suddenly wrong.", "If nobody asks about the past and everybody needs the same few numbers, keep only those. It's less work, and less can go wrong."],
    life: ["A bank statement lists every payment. You can add them up yourself and check the balance at the bottom.", "The written moves of a chess game: you can set up the board as it was after any move.", "A phone says \"updated 5 minutes ago\": you're looking at a copy that may be a little behind."],
    map: [["A line in the book", "An event in <code>log</code>"], ["A customer's wish: Yara checks her book, then writes", "The write side: a command. <code>sell</code> checks the rule, then adds an event"], ["The sign, the list of best sellers", "Read models (projections), each with its own shape: <code>stock</code>, <code>sales</code>"], ["Leo reads the new lines", "The projector: <code>catch_up</code>, from <code>position</code> on"], ["The sign is out of date until Leo comes", "Eventual consistency"], ["A new sign or list, made from line 1", "Replaying the log into a new <code>ReadModel</code>"], ["Adding up only the first lines", "<code>replay(stock, upto)</code>: the state at an earlier moment"], ["Rubbing out a number", "Overwriting a row: <code>shelf[juice] = …</code>"]],
    limit: "In a real cellar, a bottle can break without a line in the book, and then the book is wrong. A program has no cellar to compare with: its state is what the events add up to, and nothing else. Real logs get very long, so the state is saved now and then (a snapshot), and only the events after it are replayed. And here one customer comes after the other. When two commands arrive at once, the program must make sure that no new event came in between checking the rule and adding its own.",
    py: (inp, acts) => { const L = inp.keep === "lines"; return `models, out = [ReadModel(${L ? "stock" : ""})], []
for juice in ${JSON.stringify(J)}: deliver(juice, ${FIRST})
models[0].catch_up()
for kind, *a in ${JSON.stringify(script(inp).concat(acts.map(order)))}:
    if kind == "sync":
        for m in models: m.catch_up()
        out.append([dict(m.view) for m in models])
    elif kind == "rain":
        models[0] = ReadModel(${L ? "stock" : ""}); models[0].catch_up(); out.append(dict(models[0].view))
${L ? `    elif kind == "boss":
        models.append(ReadModel(sales)); models[1].catch_up(); out.append(dict(models[1].view))
    elif kind == "look": out.append(replay(stock, upto=a[0]))` : `    elif kind in ("boss", "look"): out.append(None)`}
    else: out.append({"sell": sell, "deliver": deliver}[kind](*a))
RESULT = [out, ${L ? "log" : "shelf"}, [[m.view, ${L ? "m.position" : "None"}] for m in models]]`; },
    out: R => outOf(R.steps[R.steps.length - 1].s, R.inp),
  });
})();
}
// ==== hld.availability ====
// Availability of a chain: the bad days of everything that is needed add up, a spare catches them, but not when both fail for the same reason.
(() => {
  const DAYS = 10, ALL = Array.from({ length: DAYS }, (_, i) => i + 1), KEYS = ["lb", "app", "db"], co = t => `<code>${t}</code>`, cap = t => t[0].toUpperCase() + t.slice(1);
  const list = (a, w = "and") => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + ` ${w} ` + a[a.length - 1], dayN = a => `${a.length === 1 ? "day" : "days"} ${list(a)}`, setOf = a => a.length ? `{${a.join(", ")}}` : "set()", nDays = n => n === 1 ? "1 day" : n + " days";
  // what can go wrong with each thing: alone, with a spare of its own, and with a spare that shares something with it
  const T = [
    { one: "clock", many: "clocks", pic: ["alarm", "signpost"],
      why: { e: d => `There's no power on day ${d}, so the clock doesn't ring and Ella wakes up too late.`, c: d => `On day ${d} the power supply of ${co("lb")} fails.` },
      two: { e: d => `The second clock runs on a battery, which is empty on day ${d}.`, c: d => `A second ${co("lb")} on another power supply is out on day ${d}.` }, works: "rings",
      ask: { e: "The battery clock breaks. The new one has a plug, and now both clocks use the same socket.", c: `Now both copies of ${co("lb")} use the same power supply.` }, hits: { e: "the power cut hits both", c: "both lose power" }, shares: { e: "the socket", c: "The power supply" },
      same: { e: d => `The new second clock uses the same socket as the first. There's no power on day ${d}, so both are silent.`, c: d => `Both copies of ${co("lb")} use one power supply, so both are out on day ${d}.` },
      back: { e: "The second clock has a battery again.", c: `The copies of ${co("lb")} have separate power again.` }, helps: { e: "A second clock with a battery rings when the power is out.", c: `A second ${co("lb")} on another power supply is up when the first one is out.` } },
    { one: "bike", many: "bikes", pic: ["bike", "server"],
      why: { e: d => `On day ${d} the shed door is stuck, so Ella can't get her bike out.`, c: d => `On day ${d} a faulty config takes ${co("app")} down.` },
      two: { e: d => `The second bike stands at the neighbour's and has a flat tyre on day ${d}.`, c: d => `A second ${co("app")}, which gets new config later than the first, is out on day ${d}.` }, works: "is ready",
      ask: { e: "The neighbour needs the space, so the second bike moves into the same shed as the first.", c: `Now both copies of ${co("app")} get every new config at the same moment.` }, hits: { e: "the door blocks both", c: "the config breaks both" }, shares: { e: "the shed", c: "The config" },
      same: { e: d => `Now the second bike stands in the same shed. The door is stuck on day ${d}, so Ella can't get either of them out.`, c: d => `Both copies of ${co("app")} get new config at the same moment, so the faulty one takes both down on day ${d}.` },
      back: { e: "The second bike is back at the neighbour's.", c: `The copies of ${co("app")} get new config one after the other again.` }, helps: { e: "A second bike at the neighbour's is ready when the shed door is stuck.", c: `A second ${co("app")}, which gets new config later, is up when the first one is out.` } },
    { one: "ferry", many: "ferries", pic: ["ship", "database"],
      why: { e: d => `On day ${d} there's ice in the harbour, so the ferry can't leave.`, c: d => `On day ${d} the data centre of ${co("db")} is out.` },
      two: { e: d => `The second ferry starts from another harbour, and its engine fails on day ${d}.`, c: d => `A second ${co("db")} in another data centre is out on day ${d}.` }, works: "runs",
      ask: { e: "The second ferry moves to the same harbour as the first.", c: `Now both copies of ${co("db")} are in the same data centre.` }, hits: { e: "the ice stops both", c: "the outage hits both" }, shares: { e: "the harbour", c: "The data centre" },
      same: { e: d => `Now the second ferry starts from the same harbour. There's ice on day ${d}, so neither of them can leave.`, c: d => `Both copies of ${co("db")} are in one data centre, so both are out on day ${d}.` },
      back: { e: "The second ferry is back in its own harbour.", c: `The copies of ${co("db")} are in two data centres again.` }, helps: { e: "A second ferry from another harbour runs when there's ice in the first.", c: `A second ${co("db")} in another data centre is up when the first one is out.` } },
  ];
  const later = d => (d + DAYS / 2 - 1) % DAYS + 1;   // the bad day of a spare: 5 days after the first thing's

  const code = ({ d }) => R`from math import prod

DAYS = 10
service = {         # for each copy: the days it was out
    "lb":  [{${d[0]}}],
    "app": [{${d[1]}}],
    "db":  [{${d[2]}}],
}

def days_lost(chain):
    lost = set()
    for copies in chain.values():
        all_out = set.intersection(*copies)  # one is enough
        lost |= all_out                      # all are needed
    return lost

def promise(chain):
    whole = 1
    for copies in chain.values():
        down = prod(len(days) / DAYS for days in copies)
        whole *= 1 - down   # right only if they fail
    return whole            # independently of each other`;
  const SRC = code({ d: [1, 1, 1] }).split("\n"), at = (t, from = 0) => SRC.findIndex((l, i) => i >= from && l.includes(t)) + 1, FN = at("def promise");
  const LINK = [at("for copies in"), at("all_out = set"), at("lost |= all_out")], DONE = at("return lost"), FORMULA = [at("whole = 1"), at("for copies in", FN), at("down = prod"), at("whole *= 1"), at("return whole")];

  const days = inp => [inp.d0, inp.d1, inp.d2], bothOut = L => ALL.filter(d => L.every(c => c.includes(d))), lostBy = out => ALL.filter(d => out.some(L => bothOut([...L]).includes(d)));
  const factors = out => out.map(L => 1 - L.reduce((p, c) => p * (c.length / DAYS), 1)), promise = out => factors(out).reduce((a, b) => a * b, 1), num = v => String(+v.toFixed(3)), product = out => { const v = promise(out); return factors(out).map(num).join(" × ") + (Math.abs(v - num(v)) < 1e-9 ? " = " : " ≈ ") + num(v); };
  // one more run of the program on what there is now
  const work = s => { s.lost = lostBy(s.out); s.p = promise(s.out); s.hist.push([s.lost.slice(), s.p]); s.done = true; return DAYS - s.lost.length; };
  const show = (s, i, hot, fixed = "") => { s.cur = i; s.hot = hot; s.fixed = fixed; };

  PLAY({
    id: "hld.availability",
    name: { e: "Why is Ella late so often?", c: "Availability: parts in a chain, and copies of a part" },
    aim: { e: "See why a chain of good things fails more often than each one, and when a spare helps.", c: "See why a chain of parts is out more often than each part, and when a copy helps." },
    link: { e: "The clock, the bike and the ferry are the parts of a service, a spare is a second copy. A day is lost when all copies of one thing fail on it.", c: "A day is lost when all copies of one part are out on it. So copies help only if they fail on different days, each for its own reason." },
    story: { e: "Ella lives on an island. To be at school on time, she needs her alarm clock, her bike and the ferry, every single day.", c: "A service is up only when its load balancer, its app and its database are all up. Each of them is out now and then." },
    task: { e: "Find out on how many days Ella is late, and when a spare helps.", c: "Find out how many days the service loses, and when a copy helps." },
    press: { e: "Press a day to let a thing fail on it, or to mend it. Press a row with \"no spare\" to get one.", c: "Press a day to take a copy down, or to repair it. Press a row with \"no spare\" to add a copy." },
    watch: { e: "Which crosses fall through to the bottom row, and which ones are caught.", c: "Which outages reach the service, and which ones a second copy hides." },
    got: { e: "Ella needs every single thing, so a thing without a spare passes its bad days on to her. A spare catches them, but not if it fails for the same reason as the first one.", c: "Parts that are all needed add up their outages: a chain is never better than its weakest part. Copies lose only the days on which all of them are out, and a shared cause brings exactly those days." },
    quiz: { q: { e: "Now Ella also needs a bus on the other side of the water. It works on 9 of 10 days. What does that do to her good days in the long run?", c: "Every request now also needs a payment service, which is up 99% of the time. What does that do to your availability in the long run?" },
      opts: [{ e: "They get fewer", c: "It goes down" }, { e: "Nothing: the bus is as good as the other things", c: "Nothing: 99% is a good value" }, { e: "They get more: one more thing helps", c: "It goes up: one more part to rely on" }], a: 0,
      why: { e: "One more thing that must work brings its own bad days. Even a very good bus can't make the chain better, only a little worse.", c: "In a chain you multiply, and one more factor below 1 makes the result smaller. So you can't promise more than the services you depend on can give." } },
    start: { first: 0, d0: 3, d1: 6, d2: 9 },
    turn: { inp: { first: 0, d0: 2, d1: 7, d2: 7 }, e: "Now the bike and the ferry fail on the same day. How many days are lost, and what does a spare save?", c: "Now app and db are out on the same day. How many days are left, and what does a copy save?" },
    inputs: [
      { k: "first", n: { e: "The first spare is for", c: "First extra copy of" }, t: "pick", num: true, opts: T.map((t, i) => [i, { e: "the " + t.one, c: KEYS[i] }]) },
      { k: "d0", n: { e: "No power on day", c: "lb is out on day" }, t: "range", min: 1, max: DAYS },
      { k: "d1", n: { e: "Shed door stuck on day", c: "app is out on day" }, t: "range", min: 1, max: DAYS },
      { k: "d2", n: { e: "Ice in the harbour on day", c: "db is out on day" }, t: "range", min: 1, max: DAYS },
    ],
    keep: true,
    tries: [
      { n: { e: "First a second ferry", c: "First a second db" }, inp: { first: 2, d0: 3, d1: 6, d2: 9 } },
      { n: { e: "First a second bike", c: "First a second app" }, inp: { first: 1, d0: 3, d1: 6, d2: 9 } },
      { n: { e: "Clock and bike fail on one day", c: "lb and app out on one day" }, inp: { first: 0, d0: 5, d1: 5, d2: 9 } },
    ],
    random: r => { const d = () => 1 + Math.floor(r() * DAYS), first = Math.floor(r() * 3), k = r(), a = d(); let b = d(), c = d(); while (b === a) b = b % DAYS + 1; while (c === a || c === b) c = c % DAYS + 1; if (k < .15) b = c = a; else if (k < .35) c = b; else if (k < .45) b = a; return { first, d0: a, d1: b, d2: c }; },
    hint: { e: "Go to step 5 and move the three bad days. When do they cost Ella three days, and when only one?", c: "Go to step 5 and move the three outages. When do they cost three days, and when only one?" },
    code: inp => code({ d: days(inp) }),
    run(inp, add) {
      const D = days(inp), a = +inp.first, [b, z] = [0, 1, 2].filter(i => i !== a), x = T[a], y = T[b], w = T[z], s = { out: D.map(d => [[d]]), base: D, lost: [], done: false, p: null, cur: null, hot: [], fixed: "", hist: [], ask: null };
      const same = d => [0, 1, 2].filter(i => D[i] === d).length, A = co(KEYS[a]), B = co(KEYS[b]), Z = co(KEYS[z]);
      add(null, s, "To be at school on time, Ella needs the clock, the bike and the ferry, all three on the same day. A cross is a day on which one of them fails.", `Every request needs all three parts: ${co("lb")}, ${co("app")} and ${co("db")}. A cross is a day on which a part is out: 1 day of 10, so each part is 90% available.`);
      const n0 = DAYS - lostBy(s.out).length;
      const ask1 = { q: { e: "Each thing works on 9 of the 10 days. On how many days is Ella on time?", c: "Each part is up on 9 of the 10 days. On how many days is the whole service up?" }, opts: ["On 9 days", "On 8 days", "On 7 days"], a: 9 - n0, why: [
        { e: "She needs all three things, so every cross costs her a day. But all three crosses share one day, so only that one is lost.", c: "A request needs every part, so every cross costs a day. But all three outages share one day, so only that one is lost." },
        { e: "She needs all three things, so every cross costs her a day. But two crosses share a day, so only 2 days are lost.", c: "A request needs every part, so every cross costs a day. But two outages share a day, so only 2 days are lost." },
        { e: "She needs all three things, so every cross costs her a day. Three crosses on three different days leave 7.", c: "A request needs every part, so every cross costs a day. Three outages on three different days leave 7." }][9 - n0] };
      T.forEach((t, i) => {
        const d = D[i], had = s.lost.includes(d), last = i === 2; show(s, i, [d]); if (!had) s.lost = s.lost.concat(d).sort((p, q) => p - q); if (last) work(s);
        add(last ? [...LINK, DONE] : LINK, s, t.why.e(d) + " " + (had ? `That day was lost anyway${last ? ", and on all the other days everything works" : ", so nothing changes"}.` : i === 0 ? (same(d) === 1 ? "The bike and the ferry would have worked, but the day is lost." : "One missing thing is enough: the day is lost.") : last ? "That day is lost too, and on all the other days everything works." : "The clock rang, but that doesn't help: this day is lost too."),
          t.why.c(d) + " " + (had ? `${co("lost")} has that day already${last ? ", and on all the other days every part is up" : ", and a set keeps it only once"}.` : i === 0 ? `There is only one copy, so ${co("all_out")} is ${co(setOf([d]))}, and that goes into ${co("lost")}.` : last ? "That day is lost too, and on all the other days every part is up." : `${co("lost |= all_out")} adds that day, because every part is needed.`), i === 0 ? ask1 : null);
      });
      show(s, "end", []);
      add(FORMULA, s, `Ella is on time on ${n0} of 10 days${n0 === 9 ? ". That's luck: all three things fail on the same day, so only one day is lost." : `, although each thing alone works on 9. ${n0 === 8 ? "It's even a bit of luck that two of them fail on the same day." : "Everything she needs brings its own bad days."}`}`,
        `The service is up on ${n0} of 10 days${n0 === 7 ? "" : `, because ${n0 === 9 ? "all three" : "two"} outages share a day`}. ${n0 === 7 ? `${co("promise")} says nearly the same: ${product(s.out)}, so a chain is weaker than each of its parts.` : `In the long run ${co("promise")} expects less: ${product(s.out)}.`}`);

      // the first spare, with a trouble of its own
      const d = D[a], e = later(d), others = i => T.filter((_, k) => k !== a && D[k] === i).map(t => "the " + t.one), partsOut = i => KEYS.filter((_, k) => k !== a && D[k] === i).map(co);
      s.out[a].push([e]); const n1 = work(s); show(s, a, [d, e].sort((p, q) => p - q));
      add(LINK, s, `${x.two.e(e)} At least one of the two ${x.works} every day, so the ${x.many} don't cost a day any more.`, `${x.two.c(e)} When one copy is out, the other takes over (failover): no day is in both sets, so ${co("all_out")} is empty.`,
        { q: { e: `Ella gets a second ${x.one}, which fails on day ${e}. One of the two is enough. How many days do the ${x.many} cost her now?`, c: `${A} gets a second copy, which is out on day ${e}. One of the two is enough. How many days does this pair cost now?` }, opts: [{ e: "None", c: "None" }, { e: "1, as before", c: "1, as before" }, { e: `2: now two ${x.many} can fail`, c: "2: now two copies can fail" }], a: 0,
          why: { e: `On day ${d} the second ${x.one} steps in, and on day ${e} the first one is there. A day is lost only when both fail on it.`, c: `On day ${d} the second copy takes over, and on day ${e} the first one is up. A day is lost only when both copies are out on it.` } });
      show(s, "end", []);
      add(FORMULA, s, n1 > n0 ? `Now she's on time on ${n1} of 10 days. The ${y.one} and the ${w.one} still have no spare, so their bad days still count.` : `It's still ${n1} of 10 days. On day ${d} ${list(others(d))} ${others(d).length > 1 ? "fail" : "fails"} too, and a second ${x.one} can't help with that.`,
        `${n1 > n0 ? "Now it's" : "It's still"} ${n1} of 10 days${n1 > n0 ? "" : `, because ${list(partsOut(d))} ${partsOut(d).length > 1 ? "are" : "is"} out on day ${d} too`}. In ${co("promise")} the pair counts 1 − 0.1 × 0.1 = 0.99, so the whole is ${product(s.out)}.`);

      // the spare shares something with the first
      s.out[a][1] = [d]; const n2 = work(s); show(s, a, [d]);
      add(LINK, s, x.same.e(d), `${x.same.c(d)} ${co("all_out")} is ${co(setOf([d]))}, as if there were only one copy.`,
        { q: { e: `${x.ask.e} What is the second ${x.one} worth now?`, c: `${x.ask.c} What is the second copy worth?` }, opts: [{ e: "As much as before: there are still two", c: "As much as before: there are still two" }, { e: `Nothing on day ${d}: ${x.hits.e}`, c: `Nothing on day ${d}: ${x.hits.c}` }, { e: "Half as much: it still helps on some days", c: "Half as much: it still helps on some days" }], a: 1,
          why: { e: `A spare helps only on days when the first one fails alone. What both of them need can stop both: here it's ${x.shares.e}.`, c: `Copies help only when they fail at different times. ${x.shares.c} is something both depend on, so it's a new single point of failure.` } });
      show(s, "end", []);
      add(FORMULA, s, `Ella is on time on ${n2} of 10 days, exactly as many as without a spare. Two things that fail for the same reason count as one.`, `${n2} of 10 days, exactly as many as with one copy. ${co("promise")} still counts the pair as 0.99, but that's right only if copies fail independently, and these two don't.`);

      // back, and a spare for the next thing
      s.out[a][1] = [e]; const f = later(D[b]); s.out[b].push([f]); const wins = D[b] !== D[z]; work(s); show(s, b, [D[b], f].sort((p, q) => p - q));
      add(LINK, s, `${x.back.e} ${y.helps.e}`, `${x.back.c} ${y.helps.c}`,
        wins ? { q: { e: `${x.back.e} Ella can have one more thing. What helps her more?`, c: `${x.back.c} You can pay for one more copy. Which one helps more?` }, opts: [{ e: `A third ${x.one}, to be really sure`, c: `A third ${KEYS[a]}, to be really sure` }, { e: `A second ${y.one}`, c: `A second ${KEYS[b]}` }, { e: "Both help the same", c: "Both help the same" }], a: 1, why: { e: `The ${x.many} don't cost a day any more, so a third one can't save a day. The ${y.one} has no spare yet, so each of its bad days counts.`, c: `The two copies of ${A} don't cost a day any more. ${B} is a single point of failure: when it's out, the whole service is out.` } }
          : { q: { e: `${x.back.e} Does a second ${y.one} save day ${D[b]}?`, c: `${x.back.c} Does a second ${B} save day ${D[b]}?` }, opts: [{ e: `Yes: then one of the ${y.many} ${y.works}`, c: `Yes: then one copy of ${KEYS[b]} is up` }, { e: `No: the ${w.one} fails on that day too`, c: `No: ${KEYS[z]} is out on that day too` }], a: 1, why: { e: `She needs all three on the same day. Two ${y.many} don't help when the ${w.one} is missing.`, c: `Every request needs all three parts. Two copies of ${B} don't help while ${Z} is out.` } });
      show(s, "end", []); const n3 = DAYS - s.lost.length;
      add(FORMULA, s, wins ? `Now it's ${n3} of 10 days. Only the ${w.one} has no spare, so every day on which it fails is still a lost day.` : `It's still ${n3} of 10 days, because the ${w.one} fails on day ${D[z]} too. It's the last thing without a spare.`,
        wins ? `Now it's ${n3} of 10 days, and ${co("promise")} says ${product(s.out)}. ${Z} is the last single point of failure: when it's out, everything is out.` : `It's still ${n3} of 10 days, because ${Z} is out on day ${D[z]} too. It's the last single point of failure: when it's out, everything is out.`);
      return [s.hist, s.out];
    },
    acts: s => T.map((t, i) => { const two = s.out[i].length > 1; return { k: "a" + i, n: { e: two ? `Give ${t.one} 2 away` : `Get a second ${t.one}`, c: two ? `Remove ${KEYS[i]} 2` : `Add a second ${KEYS[i]}` }, ic: two ? "minus" : "plus" }; }),
    act(s, key, add) {
      const was = s.lost, blame = (d, i) => [0, 1, 2].filter(k => k !== i && bothOut(s.out[k]).includes(d)), who = (d, i) => list(blame(d, i).map(k => s.out[k].length > 1 ? "both " + T[k].many : "the " + T[k].one)), fail = (d, i) => { const B = blame(d, i); return B.length > 1 || B.length && s.out[B[0]].length > 1 ? "fail" : "fails"; }, what = (d, i) => list(blame(d, i).map(k => co(KEYS[k])));
      if (key[0] === "a" || key[0] === "g") {   // a: the button (get one or give it away), g: the empty row (only get one)
        const i = +key[1], t = T[i], L = s.out[i], K = co(KEYS[i]), first = L[0];
        if (L.length > 1 && key[0] === "g") { show(s, i, []); return add(null, s, `Ella has a second ${t.one} already, so nothing changes.`, `There is a second copy of ${K} already, so nothing changes.`); }
        if (L.length > 1) {
          L.pop(); work(s); const gone = s.lost.filter(d => !was.includes(d)); show(s, i, first.slice());
          return add(LINK, s, `The second ${t.one} is gone. ${gone.length ? `Nothing steps in any more, so ${dayN(gone)} ${gone.length === 1 ? "is" : "are"} lost.` : "At the moment that doesn't cost a day."}`, `The second copy of ${K} is gone. ${gone.length ? `Nothing takes over any more, so ${dayN(gone)} ${gone.length === 1 ? "goes" : "go"} into ${co("lost")}.` : `At the moment ${co("lost")} stays the same.`}`);
        }
        const e = later(first.length ? first[0] : s.base[i]); L.push([e]); work(s); const won = was.filter(d => !s.lost.includes(d)), d = first[0]; show(s, i, ALL.filter(q => first.includes(q) || q === e));
        return add(LINK, s, `${t.two.e(e)} ${won.length ? `On the other days it can step in, so ${dayN(won)} ${won.length === 1 ? "is" : "are"} saved.` : !first.length ? "The first one never fails at the moment, so nothing changes." : bothOut(L).includes(d) ? `On day ${d} both fail, so that day is still lost.` : `Day ${d} is still lost, because ${who(d, i)} ${fail(d, i)} too.`}`,
          `${t.two.c(e)} ${won.length ? `On the other days it can take over, so ${dayN(won)} ${won.length === 1 ? "leaves" : "leave"} ${co("lost")}.` : !first.length ? "The first copy is never out at the moment, so nothing changes." : bothOut(L).includes(d) ? `On day ${d} both are out, so ${co("lost")} still has that day.` : `${co("lost")} still has day ${d}, because of ${what(d, i)}.`}`);
      }
      const [i, c, d] = key.split(".").map(Number), t = T[i], L = s.out[i], two = L.length > 1;
      if (!L[c]) { show(s, i, []); return add(null, s, `There is no second ${t.one} at the moment, so nothing changes.`, `There is no second copy of ${co(KEYS[i])} at the moment, so nothing changes.`); }
      const broke = !L[c].includes(d), nameE = two ? `${cap(t.one)} ${c + 1}` : `The ${t.one}`, nameC = co(KEYS[i]) + (two ? " " + (c + 1) : ""), covered = two && !L[1 - c].includes(d);
      L[c] = broke ? L[c].concat(d).sort((p, q) => p - q) : L[c].filter(q => q !== d); work(s); show(s, i, [d], broke ? "" : `${i}.${c}.${d}`); const why = blame(d, i), verb = fail(d, i), isare = why.length > 1 ? "are" : "is";
      if (broke) return add(LINK, s, `${nameE} fails on day ${d} now. ${covered ? (why.length ? `The other one steps in, but ${who(d, i)} ${verb} too, so the day stays lost.` : "The other one steps in, so nothing is lost.") : why.length ? `That day was lost anyway, because ${who(d, i)} ${verb} too.` : two ? `Both ${t.many} fail on that day, so the spare doesn't help: the day is lost.` : "There's no spare, so the day is lost."}`,
        `${nameC} is out on day ${d} now. ${covered ? (why.length ? `The other copy takes over, but ${co("lost")} has the day anyway, because of ${what(d, i)}.` : `The other copy takes over, so ${co("all_out")} doesn't have that day.`) : why.length ? `${co("lost")} had that day already, because of ${what(d, i)}.` : two ? `Both copies of ${co(KEYS[i])} are out on that day, so it goes into ${co("lost")}.` : `There is no other copy, so the day goes into ${co("lost")}.`}`);
      return add(LINK, s, `${nameE} works on day ${d} now. ${why.length ? `The day is still lost, because ${who(d, i)} ${verb} on it.` : covered ? "The other one had stepped in anyway, so nothing changes." : "Nothing else is missing on that day, so Ella is on time."}`,
        `${nameC} is up on day ${d} now. ${why.length ? `${co("lost")} still has the day, because ${what(d, i)} ${isare} out on it.` : covered ? "The other copy had taken over anyway, so nothing changes." : `Every part is up on that day, so it leaves ${co("lost")}.`}`);
    },
    tap: k => ({ act: k }),
    draw(s, { code: C }) {
      const S = [], X = d => 76 + (d - .5) * 27.6, Y = (i, c) => 14 + i * 69 + c * 32, END = 227, W = 25.6, H = 30, name = i => C ? KEYS[i] : cap(T[i].one);
      const box = (x, y, w = W, h = H) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]], sign = (k, x, y, ok, white) => S.push({ s: "poly", open: true, k, cls: ok ? "ok" : "bad", line: white ? "var(--card)" : undefined, pts: (ok ? [[-5, 0], [-1.5, 4], [5, -5]] : [[-5, -5], [0, 0], [5, -5], [0, 0], [-5, 5], [0, 0], [5, 5]]).map(p => [x + p[0], y + H / 2 + p[1]]) });
      const band = s.cur === "end" ? box(174, END - 4, 357, H + 8) : s.cur === null ? null : box(174, Y(s.cur, 0) - 3, 357, 68);
      if (band) S.push({ s: "poly", k: "band", pts: band, fill: "var(--acsoft)", line: "transparent" });
      for (const d of ALL) S.push({ s: "text", k: "d" + d, x: X(d), y: 2, v: d });
      s.out.forEach((L, i) => {
        S.push({ s: "pic", k: "p" + i, pic: T[i].pic[+C], x: 7, y: Y(i, 0) + H / 2, r: 25 });
        for (const c of [0, 1]) {
          const y = Y(i, c), on = L[c]; S.push({ s: "text", k: `n${i}.${c}`, x: 47, y: y + H / 2, v: !on ? "no spare" : L.length > 1 ? `${name(i)} ${c + 1}` : name(i) });
          if (!on) { S.push({ s: "poly", k: "g" + i, pts: box(214, y, 274, H), cls: "dim wait", tap: "g" + i, lbl: C ? `Add a second ${KEYS[i]}` : `Get a second ${T[i].one}` }); continue; }
          for (const d of ALL) {
            const no = on.includes(d), hot = s.cur === i && s.hot.includes(d), key = `${i}.${c}.${d}`, steps = hot && !no && (L.length > 1 && L[1 - c].includes(d) || s.fixed === key), who = L.length > 1 ? `${name(i)} ${c + 1}` : name(i);
            S.push({ s: "poly", k: key, pts: box(X(d), y), cls: no ? "bad" : steps ? "ok" : "", fill: no ? (hot ? "var(--bad)" : "var(--badbg)") : steps ? "var(--okbg)" : undefined, tap: key, lbl: C ? `${who}, day ${d}: ${no ? "out. Repair it" : "up. Take it down"}` : `${who}, day ${d}: ${no ? "fails. Mend it" : "works. Let it fail"}` });
            if (no || steps) sign("x" + key, X(d), y, !no, no && hot);
          }
        }
      });
      S.push({ s: "line", k: "sum", a: [-4, 221], b: [352, 221] }, { s: "pic", k: "pe", pic: C ? "cloud" : "school", x: 7, y: END + H / 2, r: 25 }, { s: "text", k: "ne", x: 47, y: END + H / 2, v: C ? "service" : "On time" });
      for (const d of ALL) { const no = s.lost.includes(d); S.push({ s: "poly", k: "e" + d, pts: box(X(d), END), cls: no ? "bad" : s.done ? "ok" : "dim", fill: no ? "var(--bad)" : s.done ? "var(--okbg)" : undefined }); if (no || s.done) sign("m" + d, X(d), END, !no, no); }
      if (typeof s.cur === "number") for (const d of s.hot) if (bothOut(s.out[s.cur]).includes(d)) S.push({ s: "arrow", k: "f" + d, a: [X(d), Y(s.cur, s.out[s.cur].length - 1) + H + 1], b: [X(d), END - 3], cls: "bad" });
      const n = DAYS - s.lost.length;
      return [
        { t: "scene", k: "days", x: [0, 346], y: [0, 254], h: 268, down: true, mw: 560, can: C ? "Press a day to break or repair a copy" : "Press a day to break or mend a thing", alt: C ? "Ten days for each copy of each part, and below: was the service up?" : "Ten days for each thing, and below: was Ella on time?", shapes: S },
        { t: "vars", k: "sum", items: C ? [["lost", setOf(s.lost)]].concat(s.done ? [["up", `${n * 100 / DAYS}%`]] : []) : [s.done ? ["On time", `${n} of 10 days`] : ["Lost so far", nDays(s.lost.length)]] },
        s.p !== null && { t: "vars", k: "p", more: true, cap: C ? "What the formula expects" : "If each thing has its bad days by chance", items: [C ? ["promise(service)", num(s.p)] : ["Out of 100 days, on time on", "about " + Math.round(s.p * 100)]] },
      ];
    },
    goals: [
      { n: { e: "Get Ella to school on time on all 10 days, although every thing still has a bad day", c: "Keep the service up on all 10 days, although every copy still has an outage" }, hint: { e: "Which thing still has no spare at the end of the example?", c: "Which part is still a single point of failure after the example?" }, how: { e: "It gets a second ferry. Now everything has a spare, and no two of a kind fail on the same day, so there's always one that works.", c: "It adds a second db. Now every part has two copies that are out on different days, so one of them is always up." }, ok: x => x.s.done && !x.s.lost.length && x.s.out.every(L => L.every(c => c.length > 0)), by: { acts: ["a2"] } },
      { n: { e: "Give Ella two of everything, and still let her be late on 2 days or more", c: "Run two copies of every part, and still lose 2 days or more" }, hint: { e: "A spare helps only if it works when the first one fails. When does it not?", c: "A copy helps only if it's up when the other one is out. When is it not?" }, how: { e: "It gets a second ferry, and then lets both clocks fail on day 8 and both bikes on day 1. On these days there's nothing to step in.", c: "It adds a second db, and then takes both lbs down on day 8 and both apps on day 1. On these days, no copy can take over." }, ok: x => x.s.out.every(L => L.length > 1) && x.s.lost.length >= 2, by: { acts: ["a2", "0.0.8", "1.0.1"] } },
      { n: { e: "Without any spare, let every thing fail on a day, but let Ella be late only once", c: "With one copy of each part, let each be out on a day, but lose only 1 day" }, hint: { e: "Every cross costs a day. When do three crosses cost only one?", c: "Every outage costs a day. When do three outages cost only one?" }, how: { e: "It gives the spares away and moves the bad days of the clock and the bike to day 9. The ferry fails then anyway, so only that day is lost.", c: "It removes the copies and moves the outages of lb and app to day 9. db is out then anyway, so only that day is lost." }, ok: x => x.acts.length > 0 && x.s.out.every(L => L.length === 1 && L[0].length > 0) && x.s.lost.length === 1, by: { acts: ["a0", "a1", "1.0.9", "1.0.6", "0.0.9", "0.0.3"] } },
    ],
    think: ["Ask of everything you need: what happens on the day it fails? If everything stops, get a spare, or find a way to do without it.", "Look for what a thing and its spare have in common: a socket, a shed, a harbour. <b>What both of them need can stop both.</b>", "Put the next spare where there is none yet. A third clock doesn't open a stuck door.", "Some repairs stop a thing for a day. Do them on one day for all things in the chain, but never on the same day for a thing and its spare."],
    life: ["A spare key on the same ring as the first one gets lost together with it.", "A trip with ten friends starts when the last one is there: the more people it needs, the later it starts.", "A copy of your photos helps only if it isn't on the same phone."],
    map: [["Clock, bike and ferry, all needed", "Parts in series: <code>lb</code>, <code>app</code>, <code>db</code>"], ["A cross", "An outage: the day is in the set of that copy"], ["A second clock, and one has to ring", "Redundancy, copies in parallel: <code>set.intersection</code>"], ["The second one steps in", "Failover"], ["A thing without a spare", "A single point of failure"], ["The same socket, shed or harbour", "A shared cause: one power supply, one config, one data centre"], ["On time on 7 of 10 days", "Availability: 70%"]],
    limit: "Real parts are much better than these. One that is 99.9% available is out for about 9 hours in a whole year, and you couldn't see that in ten squares. Here the spare also steps in at once. A real failover takes time and can fail itself, so it has to be tested before it's needed.",
    py: (inp, acts) => { const D = days(inp), a = +inp.first, b = [0, 1, 2].find(i => i !== a), K = JSON.stringify(KEYS); return `out, K, base = [], ${K}, ${JSON.stringify(D)}
def later(d): return (d + 4) % 10 + 1
def work(): out.append([sorted(days_lost(service)), promise(service)])
work()
a, b = service[K[${a}]], service[K[${b}]]
a.append({later(${D[a]})}); work()
a[1] = {${D[a]}}; work()
a[1] = {later(${D[a]})}; b.append({later(${D[b]})}); work()
for act in ${JSON.stringify(acts)}:
    if act[0] in "ag":
        i = int(act[1]); copies = service[K[i]]
        if len(copies) > 1 and act[0] == "g": continue
        if len(copies) > 1: copies.pop()
        else: copies.append({later(min(copies[0], default=base[i]))})
    else:
        i, c, d = map(int, act.split("."))
        if c >= len(service[K[i]]): continue
        service[K[i]][c] = service[K[i]][c] ^ {d}
    work()
RESULT = [out, [[sorted(c) for c in service[k]] for k in K]]`; },
    out: R => { const s = R.steps[R.steps.length - 1].s; return [s.hist, s.out]; },
  });
})();
